const Sim7 = (() => {
  const state = {
    n: 2,
    m: 5,
    sign: "plus",
    pulse: 0,
    running: false
  };

  let audioCtx = null;
  let osc = null;
  let gainNode = null;

  function estFreq() {
    return Math.round(145 * (state.n * state.n + state.m * state.m) * 0.18 + 120);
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
    gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gainNode.connect(audioCtx.destination);

    osc = audioCtx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(Math.min(3500, estFreq()), audioCtx.currentTime);
    osc.connect(gainNode);
    osc.start();
  }

  function getControls(t) {
    return [
      {
        key: "sign",
        label: t.chladniSign,
        type: "toggle",
        val: state.sign,
        options: [
          { value: "plus", label: t.signPlus },
          { value: "minus", label: t.signMinus }
        ]
      },
      { key: "n", label: t.chladniN, min: 1, max: 8, step: 1, unit: "", val: state.n },
      { key: "m", label: t.chladniM, min: 1, max: 8, step: 1, unit: "", val: state.m }
    ];
  }

  function setParam(key, val) {
    state[key] = key === "sign" ? val : parseFloat(val);
    if (osc && audioCtx) {
      osc.frequency.setTargetAtTime(Math.min(3500, estFreq()), audioCtx.currentTime, 0.02);
    }
  }

  function reset(playSound = true) {
    stopAudio();
    state.n = 2;
    state.m = 5;
    state.sign = "plus";
    state.pulse = 0;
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
      { label: t.nodalRatio, value: `${state.n}, ${state.m}` },
      { label: t.plateFreq, value: `${estFreq()} Hz` },
      { label: t.chladniSign, value: state.sign === "plus" ? "+" : "-" }
    ];
  }

  function update(dt) {
    if (!state.running) return false;
    state.pulse += dt * 7;
    return false;
  }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    const size = 356;
    const ox = (w - size) / 2;
    const oy = (h - size) / 2;

    // Plate background
    ctx.fillStyle = "#1f2433";
    ctx.fillRect(ox, oy, size, size);
    ctx.strokeStyle = "#5c6ac4";
    ctx.lineWidth = 3;
    ctx.strokeRect(ox, oy, size, size);

    const grid = 68;
    const cell = size / grid;
    const sgn = state.sign === "plus" ? 1 : -1;
    const tol = 0.14 + (state.running ? Math.sin(state.pulse) * 0.025 : 0);

    for (let iy = 0; iy < grid; iy++) {
      const y = (iy + 0.5) / grid;
      for (let ix = 0; ix < grid; ix++) {
        const x = (ix + 0.5) / grid;
        const val =
          Math.cos(state.n * Math.PI * x) * Math.cos(state.m * Math.PI * y) +
          sgn * Math.cos(state.m * Math.PI * x) * Math.cos(state.n * Math.PI * y);
        const av = Math.abs(val);
        if (av < tol) {
          const alpha = 1 - av / tol;
          ctx.fillStyle = `rgba(248, 241, 214, ${alpha.toFixed(2)})`;
          ctx.fillRect(ox + ix * cell, oy + iy * cell, cell * 0.9, cell * 0.9);
        }
      }
    }

    // Center clamp bolt
    ctx.fillStyle = "#8c96b8";
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  return { state, getControls, setParam, reset, togglePlay, getMetrics, update, draw };
})();
