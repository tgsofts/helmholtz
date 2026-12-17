const SIM_PRESETS = {
  sim1: [
    { en: "Square (9)", he: "מרובע (9)", params: { shape: "square", freq: 220, harmonics: 9 } },
    { en: "Sawtooth (12)", he: "שן-מסור (12)", params: { shape: "sawtooth", freq: 165, harmonics: 12 } },
    { en: "Triangle (7)", he: "משולש (7)", params: { shape: "triangle", freq: 262, harmonics: 7 } }
  ],
  sim2: [
    { en: "Slow 2 Hz", he: "איטי 2 Hz", params: { f1: 440, f2: 442 } },
    { en: "Alpha 10 Hz", he: "אלפא 10 Hz", params: { f1: 220, f2: 230 } },
    { en: "Fast 18 Hz", he: "מהיר 18 Hz", params: { f1: 330, f2: 348 } }
  ],
  sim3: [
    { en: "Octave 1:2", he: "אוקטבה 1:2", params: { a: 1, b: 2, phase: 90 } },
    { en: "Fifth 2:3", he: "קווינטה 2:3", params: { a: 2, b: 3, phase: 45 } },
    { en: "Fourth 3:4", he: "קוורטה 3:4", params: { a: 3, b: 4, phase: 90 } }
  ],
  sim4: [
    { en: "8 kHz", he: "8 kHz", params: { freq: 8000, age: 60, mode: "manual" } },
    { en: "14 kHz", he: "14 kHz", params: { freq: 14000, age: 30, mode: "manual" } },
    { en: "17.5 kHz", he: "17.5 kHz", params: { freq: 17500, age: 18, mode: "manual" } }
  ],
  sim5: [
    { en: "City Car", he: "רכב עירוני", params: { f0: 420, speed: 18, offset: 36 } },
    { en: "Fast Train", he: "רכבת מהירה", params: { f0: 520, speed: 55, offset: 32 } },
    { en: "Jet Pass", he: "מטוס סילון", params: { f0: 660, speed: 120, offset: 48 } }
  ],
  sim6: [
    { en: "Fundamental", he: "תדר יסוד", params: { length: 0.65, tension: 70, mode: 1 } },
    { en: "3rd Harmonic", he: "הרמוניה 3", params: { length: 0.65, tension: 70, mode: 3 } },
    { en: "6th Harmonic", he: "הרמוניה 6", params: { length: 0.8, tension: 95, mode: 6 } }
  ],
  sim7: [
    { en: "Cross (1,3)", he: "צלב (1,3)", params: { n: 1, m: 3, sign: "minus" } },
    { en: "Star (2,5)", he: "כוכב (2,5)", params: { n: 2, m: 5, sign: "plus" } },
    { en: "Lattice (3,7)", he: "סריג (3,7)", params: { n: 3, m: 7, sign: "minus" } }
  ],
  sim8: [
    { en: "Tight 0.6 m", he: "צמוד 0.6 מ׳", params: { spacing: 0.6, freq: 680, angle: 0 } },
    { en: "Wide 1.8 m", he: "רחב 1.8 מ׳", params: { spacing: 1.8, freq: 850, angle: 18 } },
    { en: "Cancel Node", he: "נקודת ביטול", params: { spacing: 1.2, freq: 572, angle: 14 } }
  ],
  sim9: [
    { en: "Rising Slow", he: "עולה לאט", params: { dir: "up", rate: 0.14, center: 440 } },
    { en: "Rising Fast", he: "עולה מהר", params: { dir: "up", rate: 0.35, center: 520 } },
    { en: "Endless Fall", he: "יורד ברצף", params: { dir: "down", rate: 0.18, center: 392 } }
  ],
  sim10: [
    { en: "Vocal Booth", he: "תא הקלטה", params: { surface: "studio", volume: 45, alpha: 0.58 } },
    { en: "Living Room", he: "סלון ביתי", params: { surface: "living", volume: 120, alpha: 0.24 } },
    { en: "Cathedral", he: "אולם אבן", params: { surface: "hall", volume: 1800, alpha: 0.06 } }
  ]
};
