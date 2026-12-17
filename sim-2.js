const Sim2 = (() => {
  const state = {
    f1: 440,
    f2: 442,
    t: 0,
    running: false
  };

  let audioCtx = null;
  let osc1 = null;
  let osc2 = null;
  let gainNode = null;

  function stopAudio() {
    if (osc1) {
      try { osc1.stop(); osc1.disconnect(); } catch (e) {}
      osc1 = null;
    }
    if (osc2) {
      try { osc2.stop(); osc2.disconnect(); } catch (e) {}
      osc2 = null;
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

    osc1 = audioCtx.createOscillator();
    osc2 = audioCtx.createOscillator();
    osc1.type = "sine";
    osc2.type = "sine";
    osc1.frequency.setValueAtTime(state.f1, audioCtx.currentTime);
    osc2.frequency.setValueAtTime(state.f2, audioCtx.currentTime);
    osc1.connect(gainNode);
    osc2.connect(gainNode);
    osc1.start();
    osc2.start();
  }

  function getControls(t) {
    return [
      { key: "f1", label: t.freq1, min: 150, max: 660, step: 1, unit: "Hz", val: state.f1 },
      { key: "f2", label: t.freq2, min: 150, max: 660, step: 1, unit: "Hz", val: state.f2 }
    ];
  }

  function setParam(key, val) {
    state[key] = parseFloat(val);
    if (osc1 && audioCtx) osc1.frequency.setTargetAtTime(state.f1, audioCtx.currentTime, 0.015);
    if (osc2 && audioCtx) osc2.frequency.setTargetAtTime(state.f2, audioCtx.currentTime, 0.015);
  }

  function reset(playSound = true) {
    stopAudio();
    state.f1 = 440;
    state.f2 = 442;
    state.t = 0;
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
    const df = Math.abs(state.f1 - state.f2);
    const favg = 0.5 * (state.f1 + state.f2);
    const periodText = df > 0.01 ? `${(1 / df).toFixed(2)} s` : "∞";
    return [
      { label: t.beatFreq, value: `${df.toFixed(1)} Hz` },
      { label: t.carrierFreq, value: `${favg.toFixed(1)} Hz` },
      { label: t.beatPeriod, value: periodText }
    ];
  }

  function update(dt) {
    if (!state.running) return false;
    state.t += dt;
    return false;
  }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    const left = 40;
    const right = w - 40;
    const span = right - left;

    // Top row: individual waves f1 and f2
    const topY = 105;
    ctx.strokeStyle = "#edf0f7";
    ctx.beginPath();
    ctx.moveTo(left, topY);
    ctx.lineTo(right, topY);
    ctx.stroke();

    const windowSec = 0.5;
    const visualRatio1 = 14 + (state.f1 - 150) * 0.03;
    const visualRatio2 = visualRatio1 + (state.f2 - state.f1) * 0.5;

    ctx.strokeStyle = "rgba(0, 115, 234, 0.65)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 260; i++) {
      const s = (i / 260) * windowSec + state.t * 0.25;
      const px = left + (i / 260) * span;
      const py = topY - Math.sin(2 * Math.PI * visualRatio1 * s) * 42;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    ctx.strokeStyle = "rgba(0, 202, 114, 0.75)";
    ctx.beginPath();
    for (let i = 0; i <= 260; i++) {
      const s = (i / 260) * windowSec + state.t * 0.25;
      const px = left + (i / 260) * span;
      const py = topY - Math.sin(2 * Math.PI * visualRatio2 * s) * 42;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Bottom row: combined beat wave and envelope
    const botY = 300;
    const amp = 88;
    ctx.strokeStyle = "#cfd4e2";
    ctx.beginPath();
    ctx.moveTo(left, botY);
    ctx.lineTo(right, botY);
    ctx.stroke();

    const df = Math.abs(state.f1 - state.f2);
    const visBeat = Math.max(df * 0.5, 0);

    // Combined signal
    ctx.strokeStyle = "#00ca72";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i <= 380; i++) {
      const s = (i / 380) * windowSec + state.t * 0.25;
      const env = Math.cos(Math.PI * visBeat * s);
      const car = Math.cos(2 * Math.PI * 0.5 * (visualRatio1 + visualRatio2) * s);
      const px = left + (i / 380) * span;
      const py = botY - env * car * amp;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Dashed envelope
    ctx.strokeStyle = "#323338";
    ctx.setLineDash(new Array(5, 5));
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i <= 200; i++) {
      const s = (i / 200) * windowSec + state.t * 0.25;
      const env = Math.abs(Math.cos(Math.PI * visBeat * s));
      const px = left + (i / 200) * span;
      const py = botY - env * amp;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.setLineDash(new Array());
  }

  return { state, getControls, setParam, reset, togglePlay, getMetrics, update, draw };
})();
