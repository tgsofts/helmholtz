const Sim4 = (() => {
  const state = {
    freq: 14000,
    age: 30,
    mode: "manual",
    running: false
  };

  let audioCtx = null;
  let osc = null;
  let gainNode = null;

  function safeGainForFreq(freq) {
    return freq < 5000 ? 0.025 : 0.04;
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

    const now = audioCtx.currentTime;
    gainNode = audioCtx.createGain();
    gainNode.gain.setValueAtTime(0.0001, now);
    gainNode.gain.linearRampToValueAtTime(safeGainForFreq(state.freq), now + 0.08);
    gainNode.connect(audioCtx.destination);

    osc = audioCtx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(state.freq, now);
    osc.connect(gainNode);
    osc.start();
  }

  function estCutoffForAge(age) {
    return Math.max(8000, Math.min(20000, Math.round(20500 - age * 145)));
  }

  function estBandLabel(freq) {
    if (freq >= 17500) return "Under 20";
    if (freq >= 15500) return "20–29";
    if (freq >= 13500) return "30–39";
    if (freq >= 11500) return "40–49";
    if (freq >= 9500) return "50–59";
    return "60+";
  }

  function getControls(t) {
    return [
      {
        key: "mode",
        label: t.sweepMode,
        type: "toggle",
        val: state.mode,
        options: [
          { value: "manual", label: t.modeManual },
          { value: "auto", label: t.modeAuto }
        ]
      },
      { key: "freq", label: t.sweepFreq, min: 2000, max: 20000, step: 100, unit: "Hz", val: state.freq },
      { key: "age", label: t.ageRef, min: 10, max: 80, step: 1, unit: "yr", val: state.age }
    ];
  }

  function setParam(key, val) {
    state[key] = key === "mode" ? val : parseFloat(val);
    if (osc && audioCtx) {
      osc.frequency.setTargetAtTime(state.freq, audioCtx.currentTime, 0.03);
    }
    if (gainNode && audioCtx) {
      gainNode.gain.setTargetAtTime(safeGainForFreq(state.freq), audioCtx.currentTime, 0.03);
    }
  }

  function reset(playSound = true) {
    stopAudio();
    state.freq = 14000;
    state.age = 30;
    state.mode = "manual";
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
    const lambdaMm = (343 / state.freq) * 1000;
    return [
      { label: t.sweepFreq, value: `${Math.round(state.freq)} Hz` },
      { label: t.estAgeBand, value: estBandLabel(state.freq) },
      { label: t.wavelengthMm, value: `${lambdaMm.toFixed(1)} mm` }
    ];
  }

  function update(dt) {
    if (!state.running) return false;
    if (state.mode === "auto") {
      state.freq += dt * 1100;
      if (state.freq > 20000) state.freq = 2000;
      if (osc && audioCtx) {
        osc.frequency.setTargetAtTime(state.freq, audioCtx.currentTime, 0.02);
      }
      if (gainNode && audioCtx) {
        gainNode.gain.setTargetAtTime(safeGainForFreq(state.freq), audioCtx.currentTime, 0.02);
      }
    }
    return false;
  }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    const left = 56;
    const right = w - 44;
    const top = 46;
    const bottom = h - 54;
    const spanX = right - left;
    const spanY = bottom - top;

    ctx.strokeStyle = "#edf0f7";
    ctx.lineWidth = 1;
    for (let f = 2000; f <= 20000; f += 3000) {
      const x = left + ((f - 2000) / 18000) * spanX;
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x, bottom);
      ctx.stroke();
      ctx.fillStyle = "#676879";
      ctx.font = "11px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`${f / 1000}k`, x, bottom + 18);
    }

    const cutoff = estCutoffForAge(state.age);
    ctx.fillStyle = "rgba(255, 100, 46, 0.14)";
    ctx.strokeStyle = "#ff642e";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(left, bottom);
    for (let i = 0; i <= 180; i++) {
      const f = 2000 + (i / 180) * 18000;
      const rolloff = 1 / (1 + Math.exp((f - cutoff) / 900));
      const x = left + (i / 180) * spanX;
      const y = bottom - rolloff * (spanY * 0.86);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(right, bottom);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const px = left + ((state.freq - 2000) / 18000) * spanX;
    const probeSens = 1 / (1 + Math.exp((state.freq - cutoff) / 900));
    const py = bottom - probeSens * (spanY * 0.86);

    ctx.strokeStyle = "#0073ea";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(px, top);
    ctx.lineTo(px, bottom);
    ctx.stroke();

    ctx.fillStyle = "#0073ea";
    ctx.beginPath();
    ctx.arc(px, py, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = "#323338";
    ctx.font = "bold 14px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${Math.round(state.freq)} Hz`, Math.min(right - 42, Math.max(left + 42, px)), top - 12);
    ctx.textAlign = "start";
  }

  return { state, getControls, setParam, reset, togglePlay, getMetrics, update, draw };
})();
