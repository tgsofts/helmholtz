const Sim1 = (() => {
  const state = {
    shape: "square",
    freq: 220,
    harmonics: 9,
    phase: 0,
    running: false
  };

  let audioCtx = null;
  let masterGain = null;
  let oscList = new Array();

  function stopAudio() {
    for (let i = 0; i < oscList.length; i++) {
      try {
        oscList[i].stop();
        oscList[i].disconnect();
      } catch (e) {}
    }
    oscList = new Array();
    if (masterGain) {
      try {
        masterGain.disconnect();
      } catch (e) {}
      masterGain = null;
    }
  }

  function buildHarmonics() {
    const list = new Array();
    for (let k = 1; k <= state.harmonics; k++) {
      let n = k;
      let amp = 0;
      let sign = 1;
      if (state.shape === "square") {
        n = 2 * k - 1;
        amp = 1 / n;
      } else if (state.shape === "sawtooth") {
        n = k;
        amp = (k % 2 === 1 ? 1 : -1) / n;
      } else {
        n = 2 * k - 1;
        sign = (k - 1) % 2 === 0 ? 1 : -1;
        amp = sign / (n * n);
      }
      list.push({ n: n, amp: amp });
    }
    return list;
  }

  function startAudio() {
    stopAudio();
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    if (!audioCtx) audioCtx = new AudioCtor();
    if (audioCtx.state === "suspended") audioCtx.resume();

    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.14, audioCtx.currentTime);
    masterGain.connect(audioCtx.destination);

    const terms = buildHarmonics();
    for (let i = 0; i < terms.length; i++) {
      const f = state.freq * terms[i].n;
      if (f > 16000) continue;
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f, audioCtx.currentTime);
      g.gain.setValueAtTime(Math.abs(terms[i].amp) * 0.7, audioCtx.currentTime);
      osc.connect(g);
      g.connect(masterGain);
      osc.start();
      oscList.push(osc);
    }
  }

  function getControls(t) {
    return [
      {
        key: "shape",
        label: t.waveShape,
        type: "toggle",
        val: state.shape,
        options: [
          { value: "square", label: t.waveSquare },
          { value: "sawtooth", label: t.waveSaw },
          { value: "triangle", label: t.waveTriangle }
        ]
      },
      { key: "freq", label: t.baseFreq, min: 80, max: 660, step: 5, unit: "Hz", val: state.freq },
      { key: "harmonics", label: t.harmonics, min: 1, max: 16, step: 1, unit: "", val: state.harmonics }
    ];
  }

  function setParam(key, val) {
    state[key] = key === "shape" ? val : parseFloat(val);
    if (state.running) startAudio();
  }

  function reset(playSound = true) {
    stopAudio();
    state.shape = "square";
    state.freq = 220;
    state.harmonics = 9;
    state.phase = 0;
    state.running = false;
    if (playSound && typeof SoundFX !== "undefined") SoundFX.pop(460);
  }

  function togglePlay() {
    state.running = !state.running;
    if (state.running) {
      startAudio();
    } else {
      stopAudio();
    }
    if (typeof SoundFX !== "undefined") SoundFX.pop(state.running ? 620 : 480);
    return state.running;
  }

  function getMetrics(t) {
    const terms = buildHarmonics();
    const highestN = terms.length ? terms[terms.length - 1].n : 1;
    const period = 1000 / state.freq;
    return [
      { label: t.topHarmonic, value: `${Math.round(state.freq * highestN)} Hz` },
      { label: t.periodMs, value: `${period.toFixed(2)} ms` },
      { label: t.harmonics, value: `${state.harmonics}` }
    ];
  }

  function update(dt) {
    if (!state.running) return false;
    state.phase += dt * (state.freq / 110) * Math.PI * 1.6;
    return false;
  }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    const waveLeft = 40;
    const waveRight = w - 40;
    const waveWidth = waveRight - waveLeft;
    const midY = 165;
    const scaleY = 92;

    // Subtle grid
    ctx.strokeStyle = "#edf0f7";
    ctx.lineWidth = 1;
    for (let x = waveLeft; x <= waveRight; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 24);
      ctx.lineTo(x, 290);
      ctx.stroke();
    }
    ctx.strokeStyle = "#cfd4e2";
    ctx.beginPath();
    ctx.moveTo(waveLeft, midY);
    ctx.lineTo(waveRight, midY);
    ctx.stroke();

    const terms = buildHarmonics();
    const norm = state.shape === "square" ? 4 / Math.PI : state.shape === "sawtooth" ? 2 / Math.PI : 8 / (Math.PI * Math.PI);

    // Ideal target waveform (dashed)
    ctx.strokeStyle = "#c5d8f7";
    ctx.setLineDash(new Array(6, 5));
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 240; i++) {
      const u = (i / 240) * 2 + state.phase / (Math.PI * 2);
      const frac = u - Math.floor(u);
      let ideal = 0;
      if (state.shape === "square") {
        ideal = frac < 0.5 ? 1 : -1;
      } else if (state.shape === "sawtooth") {
        ideal = 2 * frac - 1;
      } else {
        ideal = frac < 0.25 ? 4 * frac : frac < 0.75 ? 2 - 4 * frac : 4 * frac - 4;
      }
      const px = waveLeft + (i / 240) * waveWidth;
      const py = midY - ideal * scaleY;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.setLineDash(new Array());

    // Fourier partial sum
    ctx.strokeStyle = "#0073ea";
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i <= 260; i++) {
      const theta = (i / 260) * Math.PI * 4 + state.phase;
      let sum = 0;
      for (let j = 0; j < terms.length; j++) {
        sum += terms[j].amp * Math.sin(terms[j].n * theta);
      }
      const px = waveLeft + (i / 260) * waveWidth;
      const py = midY - sum * norm * scaleY;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Harmonic amplitude spectrum bars
    const baseBarY = h - 32;
    const maxBarH = 88;
    const slotW = waveWidth / Math.max(terms.length, 1);
    const barW = Math.min(28, slotW * 0.58);

    ctx.strokeStyle = "#e6e9ef";
    ctx.beginPath();
    ctx.moveTo(waveLeft, baseBarY);
    ctx.lineTo(waveRight, baseBarY);
    ctx.stroke();

    ctx.font = "bold 11px sans-serif";
    ctx.textAlign = "center";
    for (let i = 0; i < terms.length; i++) {
      const bh = Math.max(4, Math.abs(terms[i].amp) * maxBarH);
      const bx = waveLeft + i * slotW + (slotW - barW) / 2;
      ctx.fillStyle = i === 0 ? "#0073ea" : "#579bfc";
      ctx.fillRect(bx, baseBarY - bh, barW, bh);
      ctx.fillStyle = "#676879";
      ctx.fillText(`${terms[i].n}f`, bx + barW / 2, baseBarY + 15);
    }
    ctx.textAlign = "start";
  }

  return { state, getControls, setParam, reset, togglePlay, getMetrics, update, draw };
})();
