const SIM_PRESETS = {
  sim1: [
    { label: "Square (9)", name: "Square (9)", title: "Square (9)", labelEn: "Square (9)", labelHe: "מרובע (9)", params: { shape: "square", freq: 220, harmonics: 9 } },
    { label: "Sawtooth (12)", name: "Sawtooth (12)", title: "Sawtooth (12)", labelEn: "Sawtooth (12)", labelHe: "שן-מסור (12)", params: { shape: "sawtooth", freq: 165, harmonics: 12 } },
    { label: "Triangle (7)", name: "Triangle (7)", title: "Triangle (7)", labelEn: "Triangle (7)", labelHe: "משולש (7)", params: { shape: "triangle", freq: 262, harmonics: 7 } }
  ],
  sim2: [
    { label: "Slow 2 Hz", name: "Slow 2 Hz", title: "Slow 2 Hz", labelEn: "Slow 2 Hz", labelHe: "איטי 2 Hz", params: { f1: 440, f2: 442 } },
    { label: "Alpha 10 Hz", name: "Alpha 10 Hz", title: "Alpha 10 Hz", labelEn: "Alpha 10 Hz", labelHe: "אלפא 10 Hz", params: { f1: 220, f2: 230 } },
    { label: "Fast 18 Hz", name: "Fast 18 Hz", title: "Fast 18 Hz", labelEn: "Fast 18 Hz", labelHe: "מהיר 18 Hz", params: { f1: 330, f2: 348 } }
  ],
  sim3: [
    { label: "Octave 1:2", name: "Octave 1:2", title: "Octave 1:2", labelEn: "Octave 1:2", labelHe: "אוקטבה 1:2", params: { a: 1, b: 2, phase: 90 } },
    { label: "Fifth 2:3", name: "Fifth 2:3", title: "Fifth 2:3", labelEn: "Fifth 2:3", labelHe: "קווינטה 2:3", params: { a: 2, b: 3, phase: 45 } },
    { label: "Fourth 3:4", name: "Fourth 3:4", title: "Fourth 3:4", labelEn: "Fourth 3:4", labelHe: "קוורטה 3:4", params: { a: 3, b: 4, phase: 90 } }
  ],
  sim4: [
    { label: "8 kHz", name: "8 kHz", title: "8 kHz", labelEn: "8 kHz", labelHe: "8 kHz", params: { freq: 8000, age: 60, mode: "manual" } },
    { label: "14 kHz", name: "14 kHz", title: "14 kHz", labelEn: "14 kHz", labelHe: "14 kHz", params: { freq: 14000, age: 30, mode: "manual" } },
    { label: "17.5 kHz", name: "17.5 kHz", title: "17.5 kHz", labelEn: "17.5 kHz", labelHe: "17.5 kHz", params: { freq: 17500, age: 18, mode: "manual" } }
  ],
  sim5: [
    { label: "City Car", name: "City Car", title: "City Car", labelEn: "City Car", labelHe: "רכב עירוני", params: { f0: 420, speed: 18, offset: 36 } },
    { label: "Fast Train", name: "Fast Train", title: "Fast Train", labelEn: "Fast Train", labelHe: "רכבת מהירה", params: { f0: 520, speed: 55, offset: 32 } },
    { label: "Jet Pass", name: "Jet Pass", title: "Jet Pass", labelEn: "Jet Pass", labelHe: "מטוס סילון", params: { f0: 660, speed: 120, offset: 48 } }
  ],
  sim6: [
    { label: "Fundamental", name: "Fundamental", title: "Fundamental", labelEn: "Fundamental", labelHe: "תדר יסוד", params: { length: 0.65, tension: 70, mode: 1 } },
    { label: "3rd Harmonic", name: "3rd Harmonic", title: "3rd Harmonic", labelEn: "3rd Harmonic", labelHe: "הרמוניה 3", params: { length: 0.65, tension: 70, mode: 3 } },
    { label: "6th Harmonic", name: "6th Harmonic", title: "6th Harmonic", labelEn: "6th Harmonic", labelHe: "הרמוניה 6", params: { length: 0.8, tension: 95, mode: 6 } }
  ],
  sim7: [
    { label: "Cross (1,3)", name: "Cross (1,3)", title: "Cross (1,3)", labelEn: "Cross (1,3)", labelHe: "צלב (1,3)", params: { n: 1, m: 3, sign: "minus" } },
    { label: "Star (2,5)", name: "Star (2,5)", title: "Star (2,5)", labelEn: "Star (2,5)", labelHe: "כוכב (2,5)", params: { n: 2, m: 5, sign: "plus" } },
    { label: "Lattice (3,7)", name: "Lattice (3,7)", title: "Lattice (3,7)", labelEn: "Lattice (3,7)", labelHe: "סריג (3,7)", params: { n: 3, m: 7, sign: "minus" } }
  ],
  sim8: [
    { label: "Tight 0.6 m", name: "Tight 0.6 m", title: "Tight 0.6 m", labelEn: "Tight 0.6 m", labelHe: "צמוד 0.6 מ׳", params: { spacing: 0.6, freq: 680, angle: 0 } },
    { label: "Wide 1.8 m", name: "Wide 1.8 m", title: "Wide 1.8 m", labelEn: "Wide 1.8 m", labelHe: "רחב 1.8 מ׳", params: { spacing: 1.8, freq: 850, angle: 18 } },
    { label: "Cancel Node", name: "Cancel Node", title: "Cancel Node", labelEn: "Cancel Node", labelHe: "נקודת ביטול", params: { spacing: 1.2, freq: 572, angle: 14 } }
  ],
  sim9: [
    { label: "Rising Slow", name: "Rising Slow", title: "Rising Slow", labelEn: "Rising Slow", labelHe: "עולה לאט", params: { dir: "up", rate: 0.14, center: 440 } },
    { label: "Rising Fast", name: "Rising Fast", title: "Rising Fast", labelEn: "Rising Fast", labelHe: "עולה מהר", params: { dir: "up", rate: 0.35, center: 520 } },
    { label: "Endless Fall", name: "Endless Fall", title: "Endless Fall", labelEn: "Endless Fall", labelHe: "יורד ברצף", params: { dir: "down", rate: 0.18, center: 392 } }
  ],
  sim10: [
    { label: "Vocal Booth", name: "Vocal Booth", title: "Vocal Booth", labelEn: "Vocal Booth", labelHe: "תא הקלטה", params: { surface: "studio", volume: 45, alpha: 0.58 } },
    { label: "Living Room", name: "Living Room", title: "Living Room", labelEn: "Living Room", labelHe: "סלון ביתי", params: { surface: "living", volume: 120, alpha: 0.24 } },
    { label: "Cathedral", name: "Cathedral", title: "Cathedral", labelEn: "Cathedral", labelHe: "אולם אבן", params: { surface: "hall", volume: 1800, alpha: 0.06 } }
  ]
};
