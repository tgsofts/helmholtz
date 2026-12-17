const Sim10 = (() => {
  const state = {
    surface: "living",
    volume: 120,
    alpha: 0.24,
    pulseT: 0,
    running: false
  };

  let audioCtx = null;

  function approxSurfaceArea(vol) {
    // Approximate rectangular room area S ~ 6.2 * V^(2/3)
    return 6.2 * Math.pow(vol, 2 / 3);
  }

  function calcRT60() {
    const s = approxSurfaceArea(state.volume);
    return (0.161 * state.volume) / Math.max(0.02, state.alpha * s);
  }

  function triggerImpulseAudio() {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    if (!audioCtx) audioCtx = new AudioCtor();
    if (audioCtx.state === "suspended") audioCtx.resume();

    const rt60 = Math.min(4.5, Math.max(0.12, calcRT60()));
    const sampleCount = Math.floor(audioCtx.sampleRate * rt60);
    const buffer = audioCtx.createBuffer(1, sampleCount, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < sampleCount; i++) {
      const t = i / audioCtx.sampleRate;
      const env = Math.exp((-6.907 * t) / rt60);
      data[i] = (Math.random() * 2 - 1) * env * 0.45;
    }

    const src = audioCtx.createBufferSource();
    src.buffer = buffer;
    src.connect(audioCtx.destination);
    src.start();
  }

  function getControls(t) {
    return [
      {
        key: "surface",
        label: t.roomPreset,
        type: "toggle",
        val: state.surface,
        options: [
          { value: "studio", label: t.surfStudio },
          { value: "living", label: t.surfLiving },
          { value: "hall", label: t.surfHall }
        ]
      },
      { key: "volume", label: t.roomVol, min: 25, max: 2000, step: 15, unit: "m³", val: state.volume },
      { key: "alpha", label: t.absorption, min: 0.04, max: 0.85, step: 0.02, unit: "", val: state.alpha }
    ];
  }

  function setParam(key, val) {
    if (key === "surface") {
      state.surface = val;
      if (val === "studio") {
        state.volume = 45;
        state.alpha = 0.58;
      } else if (val === "living") {
        state.volume = 120;
        state.alpha = 0.24;
      } else {
        state.volume = 1800;
        state.alpha = 0.06;
      }
      return;
    }
    state[key] = parseFloat(val);
  }

  function reset(playSound = true) {
    state.surface = "living";
    state.volume = 120;
    state.alpha = 0.24;
    state.pulseT = 0;
    state.running = false;
    if (playSound && typeof SoundFX !== "undefined") SoundFX.pop(460);
  }

  function togglePlay() {
    state.pulseT = 0;
    state.running = true;
    triggerImpulseAudio();
    return state.running;
  }

  function getMetrics(t) {
    const rt60 = calcRT60();
    const s = approxSurfaceArea(state.volume);
    const roomConst = (s * state.alpha) / Math.max(0.05, 1 - state.alpha);
    const dc = 0.057 * Math.sqrt(roomConst);
    return [
      { label: t.rt60Metric, value: `${rt60.toFixed(2)} s` },
      { label: t.critDist, value: `${dc.toFixed(2)} m` },
      { label: t.absorption, value: `${state.alpha.toFixed(2)}` }
    ];
  }

  function update(dt) {
    if (!state.running) return false;
    state.pulseT += dt;
    const maxTime = Math.max(0.5, Math.min(4.5, calcRT60()));
    if (state.pulseT >= maxTime) {
      state.pulseT = maxTime;
      state.running = false;
      return true;
    }
    return false;
  }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    const left = 56;
    const right = w - 44;
    const top = 42;
    const bottom = h - 54;
    const spanX = right - left;
    const spanY = bottom - top;
    const maxAxisSec = 4.0;
    const rt60 = calcRT60();

    // Horizontal dB grid (0 dB down to -60 dB)
    ctx.font = "11px sans-serif";
    ctx.textAlign = "right";
    for (let db = 0; db <= 60; db += 15) {
      const y = top + (db / 60) * spanY;
      ctx.strokeStyle = db === 60 ? "#cfd4e2" : "#edf0f7";
      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(right, y);
      ctx.stroke();
      ctx.fillStyle = "#676879";
      ctx.fillText(`-${db} dB`, left - 8, y + 4);
    }

    // Vertical time ticks
    ctx.textAlign = "center";
    for (let sec = 0; sec <= maxAxisSec; sec += 1) {
      const x = left + (sec / maxAxisSec) * spanX;
      ctx.strokeStyle = "#edf0f7";
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x, bottom);
      ctx.stroke();
      ctx.fillStyle = "#676879";
      ctx.fillText(`${sec}s`, x, bottom + 18);
    }

    // Schroeder decay line (0 dB -> -60 dB at RT60)
    const endSec = Math.min(maxAxisSec, rt60);
    const endDb = (endSec / rt60) * 60;
    const ex = left + (endSec / maxAxisSec) * spanX;
    const ey = top + (endDb / 60) * spanY;

    ctx.strokeStyle = "#e0a800";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(left, top);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    // RT60 marker dot
    ctx.fillStyle = "#e0a800";
    ctx.beginPath();
    ctx.arc(ex, ey, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Active impulse cursor
    if (state.running || state.pulseT > 0) {
      const curSec = Math.min(maxAxisSec, state.pulseT);
      const cx = left + (curSec / maxAxisSec) * spanX;
      ctx.strokeStyle = "#0073ea";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, top);
      ctx.lineTo(cx, bottom);
      ctx.stroke();
    }
    ctx.textAlign = "start";
  }

  return { state, getControls, setParam, reset, togglePlay, getMetrics, update, draw };
})();
