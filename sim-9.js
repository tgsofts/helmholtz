const Sim9 = (() => {
  const numLayers = 7;
  const minLogF = Math.log2(55);
  const maxLogF = minLogF + numLayers;

  const state = {
    dir: "up",
    rate: 0.14,
    center: 440,
    shift: 0,
    running: false
  };

  let audioCtx = null;
  let oscList = new Array();
  let gainList = new Array();
  let masterGain = null;

  function envelopeWeight(freq) {
    const dist = Math.log2(freq / state.center);
    return Math.exp(-0.5 * (dist / 1.15) * (dist / 1.15));
  }

  function layerFreq(index) {
    const raw = (index + state.shift) % numLayers;
    const wrapped = raw < 0 ? raw + numLayers : raw;
    return Math.pow(2, minLogF + wrapped);
  }

  function stopAudio() {
    for (let i = 0; i < oscList.length; i++) {
      try {
        oscList[i].stop();
        oscList[i].disconnect();
      } catch (e) {}
    }
    oscList = new Array();
    gainList = new Array();
    if (masterGain) {
      try { masterGain.disconnect(); } catch (e) {}
      masterGain = null;
    }
  }

  function startAudio() {
    stopAudio();
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    if (!audioCtx) audioCtx = new AudioCtor();
    if (audioCtx.state === "suspended") audioCtx.resume();

    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.11, audioCtx.currentTime);
    masterGain.connect(audioCtx.destination);

    for (let i = 0; i < numLayers; i++) {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      const f = layerFreq(i);
      osc.type = "sine";
      osc.frequency.setValueAtTime(f, audioCtx.currentTime);
      g.gain.setValueAtTime(envelopeWeight(f) * 0.45, audioCtx.currentTime);
      osc.connect(g);
      g.connect(masterGain);
      osc.start();
      oscList.push(osc);
      gainList.push(g);
    }
  }

  function getControls(t) {
    return [
      {
        key: "dir",
        label: t.shepardDir,
        type: "toggle",
        val: state.dir,
        options: [
          { value: "up", label: t.dirUp },
          { value: "down", label: t.dirDown }
        ]
      },
      { key: "rate", label: t.shepardRate, min: 0.05, max: 0.5, step: 0.01, unit: "oct/s", val: state.rate },
      { key: "center", label: t.shepardCenter, min: 220, max: 880, step: 10, unit: "Hz", val: state.center }
    ];
  }

  function setParam(key, val) {
    state[key] = key === "dir" ? val : parseFloat(val);
  }

  function reset(playSound = true) {
    stopAudio();
    state.dir = "up";
    state.rate = 0.14;
    state.center = 440;
    state.shift = 0;
    state.running = false;
    if (playSound && typeof SoundFX !== "undefined") SoundFX.pop(460);
  }

  function togglePlay() {
    state.running = !state.running;
    if (state.running) startAudio();
    else stopAudio();
    if (typeof SoundFX !== "undefined") SoundFX.pop(state.running ? 620 : 480);
    return state.running;
  }

  function getMetrics(t) {
    return [
      { label: t.shepardCenter, value: `${Math.round(state.center)} Hz` },
      { label: t.shepardRate, value: `${state.rate.toFixed(2)} oct/s` },
      { label: t.octaveLayers, value: `${numLayers}` }
    ];
  }

  function update(dt) {
    if (!state.running) return false;
    const sign = state.dir === "up" ? 1 : -1;
    state.shift = (state.shift + sign * state.rate * dt) % numLayers;
    if (state.shift < 0) state.shift += numLayers;

    if (audioCtx && oscList.length === numLayers) {
      for (let i = 0; i < numLayers; i++) {
        const f = layerFreq(i);
        oscList[i].frequency.setTargetAtTime(f, audioCtx.currentTime, 0.02);
        gainList[i].gain.setTargetAtTime(envelopeWeight(f) * 0.45, audioCtx.currentTime, 0.02);
      }
    }
    return false;
  }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    const left = 54;
    const right = w - 54;
    const bottom = h - 54;
    const top = 52;
    const spanX = right - left;
    const spanY = bottom - top;

    // Fixed Gaussian spectral envelope curve
    ctx.fillStyle = "rgba(0, 168, 150, 0.12)";
    ctx.strokeStyle = "#00a896";
    ctx.setLineDash(new Array(6, 5));
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(left, bottom);
    for (let i = 0; i <= 180; i++) {
      const logF = minLogF + (i / 180) * (maxLogF - minLogF);
      const env = envelopeWeight(Math.pow(2, logF));
      const x = left + (i / 180) * spanX;
      const y = bottom - env * (spanY * 0.88);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(right, bottom);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash(new Array());

    // Moving octave partials
    ctx.font = "bold 11px sans-serif";
    ctx.textAlign = "center";
    for (let i = 0; i < numLayers; i++) {
      const f = layerFreq(i);
      const normX = (Math.log2(f) - minLogF) / (maxLogF - minLogF);
      const x = left + normX * spanX;
      const env = envelopeWeight(f);
      const barH = env * (spanY * 0.88);

      ctx.fillStyle = "#00a896";
      ctx.fillRect(x - 7, bottom - barH, 14, barH);

      ctx.beginPath();
      ctx.arc(x, bottom - barH, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#676879";
      ctx.fillText(`${Math.round(f)}`, x, bottom + 18);
    }
    ctx.textAlign = "start";
  }

  return { state, getControls, setParam, reset, togglePlay, getMetrics, update, draw };
})();
