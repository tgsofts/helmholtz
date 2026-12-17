const SIM_PRESETS = {
  sim1: [
    { label: "Square (9)", params: { shape: "square", freq: 220, harmonics: 9 } },
    { label: "Sawtooth (12)", params: { shape: "sawtooth", freq: 165, harmonics: 12 } },
    { label: "Triangle (7)", params: { shape: "triangle", freq: 262, harmonics: 7 } }
  ],
  sim2: [
    { label: "Slow 2 Hz", params: { f1: 440, f2: 442 } },
    { label: "Alpha 10 Hz", params: { f1: 220, f2: 230 } },
    { label: "Fast 18 Hz", params: { f1: 330, f2: 348 } }
  ],
  sim3: [
    { label: "Octave 1:2", params: { a: 1, b: 2, phase: 90 } },
    { label: "Fifth 2:3", params: { a: 2, b: 3, phase: 45 } },
    { label: "Fourth 3:4", params: { a: 3, b: 4, phase: 90 } }
  ],
  sim4: [
    { label: "8 kHz", params: { freq: 8000, age: 60, mode: "manual" } },
    { label: "14 kHz", params: { freq: 14000, age: 30, mode: "manual" } },
    { label: "17.5 kHz", params: { freq: 17500, age: 18, mode: "manual" } }
  ],
  sim5: [
    { label: "City Car", params: { f0: 420, speed: 18, offset: 36 } },
    { label: "Fast Train", params: { f0: 520, speed: 55, offset: 32 } },
    { label: "Jet Pass", params: { f0: 660, speed: 120, offset: 48 } }
  ],
  sim6: [
    { label: "Fundamental", params: { length: 0.65, tension: 70, mode: 1 } },
    { label: "3rd Harmonic", params: { length: 0.65, tension: 70, mode: 3 } },
    { label: "6th Harmonic", params: { length: 0.8, tension: 95, mode: 6 } }
  ],
  sim7: [
    { label: "Cross (1,3)", params: { n: 1, m: 3, sign: "minus" } },
    { label: "Star (2,5)", params: { n: 2, m: 5, sign: "plus" } },
    { label: "Lattice (3,7)", params: { n: 3, m: 7, sign: "minus" } }
  ],
  sim8: [
    { label: "Tight 0.6 m", params: { spacing: 0.6, freq: 680, angle: 0 } },
    { label: "Wide 1.8 m", params: { spacing: 1.8, freq: 850, angle: 18 } },
    { label: "Cancel Node", params: { spacing: 1.2, freq: 572, angle: 14 } }
  ],
  sim9: [
    { label: "Rising Slow", params: { dir: "up", rate: 0.14, center: 440 } },
    { label: "Rising Fast", params: { dir: "up", rate: 0.35, center: 520 } },
    { label: "Endless Fall", params: { dir: "down", rate: 0.18, center: 392 } }
  ],
  sim10: [
    { label: "Vocal Booth", params: { surface: "studio", volume: 45, alpha: 0.58 } },
    { label: "Living Room", params: { surface: "living", volume: 120, alpha: 0.24 } },
    { label: "Cathedral", params: { surface: "hall", volume: 1800, alpha: 0.06 } }
  ]
};
