const Sim8 = (() => {
  const cSound = 343;
  const state = {
    spacing: 1.2,
    freq: 680,
    angle: 0,
    phase: 0,
    running: false
  };

  let audioCtx = null;
  let osc = null;
  let gainNode = null;

  function calcPathDiff() {
    const rad = (state.angle * Math.PI) / 180;
    const probeR = 3.2;
    const px = probeR * Math.sin(rad);
    const py = probeR * Math.cos(rad);
    const r1 = Math.hypot(px + state.spacing / 2, py);
    const r2 = Math.hypot(px - state.spacing / 2, py);
    return Math.abs(r1 - r2);
  }

  function listenerGain() {
    const lambda = cSound / state.freq;
    const dr = calcPathDiff();
    const factor = Math.abs(Math.cos((Math.PI * dr) / lambda));
    return 0.015 + 0.1 * factor;
  }

  function stopAudio() {
    if (osc) {
      try { osc.stop(); osc.disconnect(); } catch (e) {}
      osc = null;
    }
    if (gainNode) {
      try { gainNode.disconnect(); } catch (e) {}
      gainNode = null;
    }
  }

  function startAudio() {
    stopAudio();
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    if (!audioCtx) audioCtx = new AudioCtor();
    if (audioCtx.state === "suspended") audioCtx.resume();

    gainNode = audioCtx.createGain();
    gainNode.gain.setValueAtTime(listenerGain(), audioCtx.currentTime);
    gainNode.connect(audioCtx.destination);

    osc = audioCtx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(state.freq, audioCtx.currentTime);
    osc.connect(gainNode);
    osc.start();
  }

  function getControls(t) {
    return [
      { key: "spacing", label: t.speakerGap, min: 0.3, max: 2.5, step: 0.1, unit: "m", val: state.spacing },
      { key: "freq", label: t.waveFreq, min: 200, max: 1400, step: 20, unit: "Hz", val: state.freq },
      { key: "angle", label: t.listenAngle, min: -45, max: 45, step: 1, unit: "°", val: state.angle }
    ];
  }

  function setParam(key, val) {
    state[key] = parseFloat(val);
    if (osc && audioCtx) {
      osc.frequency.setTargetAtTime(state.freq, audioCtx.currentTime, 0.02);
    }
    if (gainNode && audioCtx) {
      gainNode.gain.setTargetAtTime(listenerGain(), audioCtx.currentTime, 0.02);
    }
  }

  function reset(playSound = true) {
    stopAudio();
    state.spacing = 1.2;
    state.freq = 680;
    state.angle = 0;
    state.phase = 0;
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
    const lambda = cSound / state.freq;
    const dr = calcPathDiff();
    const strength = Math.abs(Math.cos((Math.PI * dr) / lambda));
    return [
      { label: t.pathDiff, value: `${dr.toFixed(2)} m` },
      { label: t.phaseState, value: strength >= 0.5 ? t.stateConstructive : t.stateDestructive },
      { label: t.waveFreq, value: `${Math.round(state.freq)} Hz` }
    ];
  }

  function update(dt) {
    if (!state.running) return false;
    state.phase += dt * 7;
    return false;
  }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    const sx = 95;
    const midY = h / 2;
    const pxPerMeter = 92;
    const halfSep = (state.spacing * pxPerMeter) / 2;
    const s1y = midY - halfSep;
    const s2y = midY + halfSep;

    // Interference field cells
    const k = (2 * Math.PI * state.freq) / cSound;
    const step = 12;
    for (let y = 24; y < h - 24; y += step) {
      for (let x = sx + 14; x < w - 24; x += step) {
        const d1 = Math.hypot(x - sx, y - s1y) / pxPerMeter;
        const d2 = Math.hypot(x - sx, y - s2y) / pxPerMeter;
        const amp = 0.5 * (Math.cos(k * d1 - state.phase) + Math.cos(k * d2 - state.phase));
        if (amp > 0) {
          ctx.fillStyle = `rgba(226, 68, 92, ${(amp * 0.42).toFixed(2)})`;
        } else {
          ctx.fillStyle = `rgba(0, 115, 234, ${(-amp * 0.25).toFixed(2)})`;
        }
        ctx.fillRect(x, y, step - 1, step - 1);
      }
    }

    // Listener probe position
    const rad = (state.angle * Math.PI) / 180;
    const pr = 3.2 * pxPerMeter;
    const lx = sx + pr * Math.cos(rad);
    const ly = midY + pr * Math.sin(rad);

    ctx.strokeStyle = "rgba(50, 51, 56, 0.55)";
    ctx.setLineDash(new Array(5, 4));
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(sx, s1y);
    ctx.lineTo(lx, ly);
    ctx.moveTo(sx, s2y);
    ctx.lineTo(lx, ly);
    ctx.stroke();
    ctx.setLineDash(new Array());

    // Two speakers
    const spkYs = new Array(s1y, s2y);
    for (let i = 0; i < spkYs.length; i++) {
      ctx.fillStyle = "#e2445c";
      ctx.beginPath();
      ctx.arc(sx, spkYs[i], 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    // Listener dot
    ctx.fillStyle = "#00ca72";
    ctx.beginPath();
    ctx.arc(lx, ly, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  return { state, getControls, setParam, reset, togglePlay, getMetrics, update, draw };
})();
