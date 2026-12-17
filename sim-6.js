const Sim6 = (() => {
  const mu = 0.0012; // kg/m linear density
  const state = {
    length: 0.65,
    tension: 70,
    mode: 3,
    phase: 0,
    running: false
  };

  let audioCtx = null;
  let osc = null;
  let gainNode = null;

  function modeFreq() {
    const c = Math.sqrt(state.tension / mu);
    return (state.mode * c) / (2 * state.length);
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
    gainNode.gain.setValueAtTime(0.11, audioCtx.currentTime);
    gainNode.connect(audioCtx.destination);

    osc = audioCtx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(Math.min(4000, modeFreq()), audioCtx.currentTime);
    osc.connect(gainNode);
    osc.start();
  }

  function getControls(t) {
    return [
      { key: "length", label: t.stringLen, min: 0.3, max: 1.2, step: 0.05, unit: "m", val: state.length },
      { key: "tension", label: t.tensionN, min: 20, max: 140, step: 5, unit: "N", val: state.tension },
      { key: "mode", label: t.modeN, min: 1, max: 8, step: 1, unit: "", val: state.mode }
    ];
  }

  function setParam(key, val) {
    state[key] = parseFloat(val);
    if (osc && audioCtx) {
      osc.frequency.setTargetAtTime(Math.min(4000, modeFreq()), audioCtx.currentTime, 0.015);
    }
  }

  function reset(playSound = true) {
    stopAudio();
    state.length = 0.65;
    state.tension = 70;
    state.mode = 3;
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
    const c = Math.sqrt(state.tension / mu);
    const fn = modeFreq();
    return [
      { label: t.baseFreq, value: `${fn.toFixed(1)} Hz` },
      { label: t.waveSpeed, value: `${c.toFixed(0)} m/s` },
      { label: t.nodeCount, value: `${state.mode + 1}` }
    ];
  }

  function update(dt) {
    if (!state.running) return false;
    state.phase += dt * (4 + state.mode * 2.2);
    return false;
  }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    const left = 70;
    const right = w - 70;
    const span = right - left;
    const midY = h / 2;
    const amp = 115;

    // Equilibrium axis
    ctx.strokeStyle = "#e6e9ef";
    ctx.setLineDash(new Array(6, 5));
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(left, midY);
    ctx.lineTo(right, midY);
    ctx.stroke();
    ctx.setLineDash(new Array());

    // Envelope (upper and lower)
    ctx.strokeStyle = "rgba(0, 184, 217, 0.28)";
    ctx.lineWidth = 2;
    for (let s = -1; s <= 1; s += 2) {
      ctx.beginPath();
      for (let i = 0; i <= 220; i++) {
        const u = i / 220;
        const x = left + u * span;
        const y = midY + s * Math.sin(state.mode * Math.PI * u) * amp;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Active vibrating string
    const envScale = state.running ? Math.cos(state.phase) : 1;
    ctx.strokeStyle = "#00b8d9";
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i <= 240; i++) {
      const u = i / 240;
      const x = left + u * span;
      const y = midY - Math.sin(state.mode * Math.PI * u) * amp * envScale;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Fixed bridges & nodes
    for (let k = 0; k <= state.mode; k++) {
      const nx = left + (k / state.mode) * span;
      ctx.fillStyle = k === 0 || k === state.mode ? "#323338" : "#ff642e";
      ctx.beginPath();
      ctx.arc(nx, midY, k === 0 || k === state.mode ? 8 : 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  return { state, getControls, setParam, reset, togglePlay, getMetrics, update, draw };
})();

