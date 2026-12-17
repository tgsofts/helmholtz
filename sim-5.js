const Sim5 = (() => {
  const cSound = 343;
  const state = {
    f0: 420,
    speed: 35,
    offset: 40,
    srcX: 80,
    elapsed: 0,
    running: false
  };

  let rings = new Array();
  let emitTimer = 0;
  let audioCtx = null;
  let osc = null;
  let gainNode = null;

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

  function instantaneousFreq() {
    const listenerX = 400;
    const dx = listenerX - state.srcX;
    const dy = state.offset;
    const dist = Math.hypot(dx, dy) || 1;
    const vRadial = state.speed * (dx / dist);
    const denom = Math.max(20, cSound - vRadial);
    return (state.f0 * cSound) / denom;
  }

  function startAudio() {
    stopAudio();
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    if (!audioCtx) audioCtx = new AudioCtor();
    if (audioCtx.state === "suspended") audioCtx.resume();

    gainNode = audioCtx.createGain();
    gainNode.gain.setValueAtTime(0.09, audioCtx.currentTime);
    gainNode.connect(audioCtx.destination);

    osc = audioCtx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(instantaneousFreq(), audioCtx.currentTime);
    osc.connect(gainNode);
    osc.start();
  }

  function getControls(t) {
    return [
      { key: "f0", label: t.sourceFreq, min: 180, max: 880, step: 10, unit: "Hz", val: state.f0 },
      { key: "speed", label: t.sourceSpeed, min: 5, max: 240, step: 5, unit: "m/s", val: state.speed },
      { key: "offset", label: t.passOffset, min: 16, max: 120, step: 4, unit: "m", val: state.offset }
    ];
  }

  function setParam(key, val) {
    state[key] = parseFloat(val);
    if (osc && audioCtx) {
      osc.frequency.setTargetAtTime(instantaneousFreq(), audioCtx.currentTime, 0.02);
    }
  }

  function reset(playSound = true) {
    stopAudio();
    state.f0 = 420;
    state.speed = 35;
    state.offset = 40;
    state.srcX = 80;
    state.elapsed = 0;
    state.running = false;
    rings = new Array();
    emitTimer = 0;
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
    const fApp = (state.f0 * cSound) / (cSound - state.speed);
    const fRec = (state.f0 * cSound) / (cSound + state.speed);
    const mach = state.speed / cSound;
    return [
      { label: t.approachFreq, value: `${fApp.toFixed(0)} Hz` },
      { label: t.recedeFreq, value: `${fRec.toFixed(0)} Hz` },
      { label: t.machRatio, value: `${mach.toFixed(2)} M` }
    ];
  }

  function update(dt) {
    if (!state.running) return false;
    const wavePxPerSec = 190;
    const srcPxPerSec = wavePxPerSec * (state.speed / cSound);

    state.elapsed += dt;
    state.srcX += srcPxPerSec * dt;
    if (state.srcX > 760) {
      state.srcX = 40;
      rings = new Array();
    }

    emitTimer += dt;
    const emitInterval = Math.max(0.09, 0.22 - (state.f0 - 180) * 0.00014);
    if (emitTimer >= emitInterval) {
      emitTimer = 0;
      rings.push({ x: state.srcX, r: 4 });
    }

    const nextRings = new Array();
    for (let i = 0; i < rings.length; i++) {
      rings[i].r += wavePxPerSec * dt;
      if (rings[i].r < 760) nextRings.push(rings[i]);
    }
    rings = nextRings;

    if (osc && audioCtx) {
      osc.frequency.setTargetAtTime(instantaneousFreq(), audioCtx.currentTime, 0.025);
    }
    return false;
  }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    const pathY = h * 0.45;
    const listenerX = w * 0.5;
    const listenerY = pathY + state.offset * 1.1;

    // Source track
    ctx.strokeStyle = "#e6e9ef";
    ctx.setLineDash(new Array(6, 5));
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(20, pathY);
    ctx.lineTo(w - 20, pathY);
    ctx.stroke();
    ctx.setLineDash(new Array());

    // Expanding wavefronts
    for (let i = 0; i < rings.length; i++) {
      const alpha = Math.max(0.06, 1 - rings[i].r / 520);
      ctx.strokeStyle = `rgba(255, 90, 196, ${alpha.toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(rings[i].x, pathY, rings[i].r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Listener marker
    ctx.fillStyle = "#00ca72";
    ctx.beginPath();
    ctx.arc(listenerX, listenerY, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = "#323338";
    ctx.font = "bold 12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${Math.round(instantaneousFreq())} Hz`, listenerX, listenerY + 26);

    // Moving sound source
    ctx.fillStyle = "#ff5ac4";
    ctx.beginPath();
    ctx.arc(state.srcX, pathY, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.textAlign = "start";
  }

  return { state, getControls, setParam, reset, togglePlay, getMetrics, update, draw };
})();

