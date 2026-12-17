const Sim3 = (() => {
  const state = {
    a: 2,
    b: 3,
    phase: 45,
    running: false
  };

  let audioCtx = null;
  let oscX = null;
  let oscY = null;
  let gainNode = null;

  function stopAudio() {
    if (oscX) {
      try { oscX.stop(); oscX.disconnect(); } catch (e) {}
      oscX = null;
    }
    if (oscY) {
      try { oscY.stop(); oscY.disconnect(); } catch (e) {}
      oscY = null;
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
    gainNode.gain.setValueAtTime(0.09, audioCtx.currentTime);
    gainNode.connect(audioCtx.destination);

    oscX = audioCtx.createOscillator();
    oscY = audioCtx.createOscillator();
    oscX.type = "sine";
    oscY.type = "sine";
    oscX.frequency.setValueAtTime(165 * state.a, audioCtx.currentTime);
    oscY.frequency.setValueAtTime(165 * state.b, audioCtx.currentTime);
    oscX.connect(gainNode);
    oscY.connect(gainNode);
    oscX.start();
    oscY.start();
  }

  function gcd(x, y) {
    let u = Math.abs(Math.round(x));
    let v = Math.abs(Math.round(y));
    while (v) {
      const tmp = v;
      v = u % v;
      u = tmp;
    }
    return u || 1;
  }

  function intervalName(ra, rb) {
    const key = `${Math.min(ra, rb)}:${Math.max(ra, rb)}`;
    const names = {
      "1:1": "Unison",
      "1:2": "Octave",
      "2:3": "Perfect 5th",
      "3:4": "Perfect 4th",
      "4:5": "Major 3rd",
      "5:6": "Minor 3rd",
      "1:3": "Twelfth"
    };
    return names[key] || "Harmonic";
  }

  function getControls(t) {
    return [
      { key: "a", label: t.ratioX, min: 1, max: 8, step: 1, unit: "", val: state.a },
      { key: "b", label: t.ratioY, min: 1, max: 8, step: 1, unit: "", val: state.b },
      { key: "phase", label: t.phaseDeg, min: 0, max: 360, step: 5, unit: "°", val: state.phase }
    ];
  }

  function setParam(key, val) {
    state[key] = parseFloat(val);
    if (oscX && audioCtx) oscX.frequency.setTargetAtTime(165 * state.a, audioCtx.currentTime, 0.015);
    if (oscY && audioCtx) oscY.frequency.setTargetAtTime(165 * state.b, audioCtx.currentTime, 0.015);
  }

  function reset(playSound = true) {
    stopAudio();
    state.a = 2;
    state.b = 3;
    state.phase = 45;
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
    const d = gcd(state.a, state.b);
    const ra = state.a / d;
    const rb = state.b / d;
    return [
      { label: t.ratioLabel, value: `${ra}:${rb}` },
      { label: t.intervalLabel, value: intervalName(ra, rb) },
      { label: t.phaseDeg, value: `${Math.round(state.phase)}°` }
    ];
  }

  function update(dt) {
    if (!state.running) return false;
    state.phase = (state.phase + dt * 48) % 360;
    return false;
  }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2;
    const cy = h / 2;
    const rx = 250;
    const ry = 175;

    // Crosshair axes
    ctx.strokeStyle = "#e6e9ef";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - rx - 30, cy);
    ctx.lineTo(cx + rx + 30, cy);
    ctx.moveTo(cx, cy - ry - 20);
    ctx.lineTo(cx, cy + ry + 20);
    ctx.stroke();

    const delta = (state.phase * Math.PI) / 180;
    const steps = 600;

    ctx.strokeStyle = "#a25ddc";
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const ang = (i / steps) * Math.PI * 2;
      const x = cx + Math.sin(state.a * ang + delta) * rx;
      const y = cy - Math.sin(state.b * ang) * ry;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Tracer dot
    const dotX = cx + Math.sin(delta) * rx;
    const dotY = cy;
    ctx.fillStyle = "#0073ea";
    ctx.beginPath();
    ctx.arc(dotX, dotY, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  return { state, getControls, setParam, reset, togglePlay, getMetrics, update, draw };
})();
