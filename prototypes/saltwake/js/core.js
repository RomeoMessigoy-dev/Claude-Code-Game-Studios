'use strict';
/* Saltwake core: maths, seeded randomness, input, synthesised audio, storage. */
const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const hypot = Math.hypot;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const angTo = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
/** Signed smallest difference between two angles. */
const angDiff = (a, b) => {
  let d = (b - a) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
};
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fmt = n => Math.round(n).toLocaleString('en-US');

/** Seeded generator; every world feature derives from one of these. */
function RNG(seed) {
  let s = seed >>> 0;
  const f = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.r = (a, b) => a + f() * (b - a);
  f.i = (a, b) => Math.floor(f.r(a, b + 1));
  f.pick = a => a[Math.floor(f() * a.length)];
  f.chance = p => f() < p;
  f.shuffle = a => {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(f() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  return f;
}
const rnd = RNG((Date.now() ^ 0x5a17) >>> 0);
const hash2 = (x, y) => {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const strHash = s => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
};

/* ---------- input ---------- */
const KEYMAP = {
  KeyW: 'up',
  ArrowUp: 'up',
  KeyS: 'down',
  ArrowDown: 'down',
  KeyA: 'left',
  ArrowLeft: 'left',
  KeyD: 'right',
  ArrowRight: 'right',
  KeyJ: 'light',
  KeyK: 'heavy',
  KeyL: 'dodge',
  Space: 'jump',
  KeyI: 'guard',
  KeyU: 's1',
  KeyO: 's2',
  KeyP: 's3',
  KeyY: 'ult',
  KeyH: 'breath',
  KeyG: 'swapb',
  KeyE: 'use',
  KeyF: 'use2',
  KeyR: 'swap',
  KeyT: 'flip',
  KeyM: 'map',
  Tab: 'menu',
  Escape: 'menu',
  KeyQ: 'crew',
  ShiftLeft: 'dodge',
  Enter: 'use',
};
const In = {
  held: {},
  buf: {},
  stick: { x: 0, y: 0 },
  touch: false,
  /** Clock behind the press buffer; tests replace it with simulated time. */
  now: () => performance.now(),
  press(a) {
    if (!this.held[a]) this.buf[a] = this.now();
    this.held[a] = true;
  },
  release(a) {
    this.held[a] = false;
  },
  /** Is a press waiting? Looks without using it up, so a press made too early is kept until it can happen. */
  peek(a, ms = 300) {
    const t = this.buf[a];
    return !!t && this.now() - t < ms;
  },
  /** Use up a waiting press. */
  eat(a) {
    this.buf[a] = 0;
  },
  /** Look and use up in one step, for things that can always happen. */
  hit(a, ms = 300) {
    if (!this.peek(a, ms)) return false;
    this.buf[a] = 0;
    return true;
  },
  down(a) {
    return !!this.held[a];
  },
  /** Movement vector, magnitude 0..1. */
  move() {
    let x = (this.held.right ? 1 : 0) - (this.held.left ? 1 : 0),
      y = (this.held.down ? 1 : 0) - (this.held.up ? 1 : 0);
    if (this.stick.x || this.stick.y) {
      x = this.stick.x;
      y = this.stick.y;
    }
    const m = Math.hypot(x, y);
    return m > 1 ? { x: x / m, y: y / m, m: 1 } : { x, y, m };
  },
  clear() {
    this.held = {};
    this.buf = {};
    this.stick.x = this.stick.y = 0;
  },
};
addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  const a = KEYMAP[e.code];
  if (!a) return;
  if (e.target.tagName === 'BUTTON' && (e.code === 'Enter' || e.code === 'Space' || e.code === 'Tab')) return;
  if (UI.blocking() && e.code === 'Tab') return;
  e.preventDefault();
  if (!e.repeat) {
    Snd.unlock();
    In.press(a);
    UI.key(a, e);
  }
});
addEventListener('keyup', e => {
  const a = KEYMAP[e.code];
  if (a) In.release(a);
});
addEventListener('blur', () => In.clear());

/* ---------- audio: everything is synthesised, nothing is loaded ---------- */
/** Every named sound, built from tones and noise: S.tone(from, to, seconds, wave, loudness, delay), S.noise(seconds, from, loudness, sharpness, filter, to, delay). */
const SFX = {
  swing: S => S.noise(0.12, 1800, 0.16, 1, 'bandpass', 700),
  heavy: S => S.noise(0.22, 900, 0.3, 0.8, 'bandpass', 250),
  hit: S => {
    S.noise(0.1, 1400, 0.4, 0.7);
    S.tone(190, 60, 0.1, 'square', 0.16);
  },
  big: S => {
    S.noise(0.34, 500, 0.6, 0.5, 'lowpass', 80);
    S.tone(120, 32, 0.36, 'sine', 0.6);
    S.noise(0.06, 2400, 0.3, 0.6);
  },
  parry: S => {
    S.noise(0.05, 5200, 0.5, 0.8, 'highpass', 3000);
    S.tone(2100, 1900, 0.5, 'triangle', 0.26);
    S.tone(3150, 3050, 0.6, 'sine', 0.16);
    S.tone(1390, 1370, 0.7, 'sine', 0.12);
    S.tone(160, 60, 0.14, 'sine', 0.4);
  },
  block: S => {
    S.noise(0.07, 1500, 0.4, 1.4);
    S.tone(520, 300, 0.08, 'square', 0.1);
    S.tone(170, 80, 0.1, 'sine', 0.3);
  },
  clang: S => {
    S.noise(0.05, 3800, 0.4, 0.8);
    S.tone(860, 820, 0.4, 'triangle', 0.2);
    S.tone(1310, 1270, 0.5, 'sine', 0.13);
    S.tone(120, 44, 0.24, 'sine', 0.5);
  },
  dodge: S => S.noise(0.17, 2600, 0.14, 0.8, 'bandpass', 800),
  dash: S => {
    S.noise(0.2, 900, 0.26, 0.7, 'bandpass', 3600);
    S.tone(180, 90, 0.14, 'sine', 0.16);
  },
  hurt: S => {
    S.tone(230, 90, 0.18, 'sawtooth', 0.18);
    S.noise(0.12, 700, 0.4);
    S.tone(110, 40, 0.2, 'sine', 0.5);
  },
  ko: S => {
    S.noise(0.12, 2600, 0.5, 0.6, 'bandpass', 500);
    S.tone(420, 70, 0.3, 'square', 0.1);
    S.tone(90, 28, 0.42, 'sine', 0.6);
  },
  thud: S => {
    S.noise(0.1, 240, 0.4, 0.8, 'lowpass', 90);
    S.tone(90, 40, 0.12, 'sine', 0.34);
  },
  charged: S => {
    S.tone(620, 1240, 0.16, 'triangle', 0.16);
    S.tone(930, 1860, 0.2, 'sine', 0.1, 0.03);
  },
  tired: S => {
    S.noise(0.3, 900, 0.16, 0.8, 'bandpass', 380);
    S.tone(300, 150, 0.3, 'triangle', 0.12);
  },
  jump: S => {
    S.tone(240, 460, 0.1, 'triangle', 0.1);
    S.noise(0.08, 1200, 0.1);
  },
  land: S => S.noise(0.08, 260, 0.26),
  landh: S => {
    S.noise(0.2, 420, 0.5, 0.7, 'lowpass', 90);
    S.tone(96, 34, 0.24, 'sine', 0.42);
    S.noise(0.05, 1700, 0.14, 0.8);
  },
  jump2: S => {
    S.noise(0.2, 700, 0.2, 0.9, 'bandpass', 2900);
    S.tone(330, 720, 0.13, 'triangle', 0.09);
  },
  slide: S => {
    S.noise(0.46, 1500, 0.2, 0.7, 'bandpass', 420);
    S.noise(0.08, 300, 0.24, 0.8, 'lowpass', 120);
  },
  skid: S => S.noise(0.2, 1300, 0.13, 0.8, 'bandpass', 520),
  rung: S => {
    S.noise(0.04, 620, 0.12, 1.4, 'bandpass', 300);
    S.tone(190, 130, 0.05, 'triangle', 0.07);
  },
  dive: S => {
    S.noise(0.4, 1000, 0.26, 0.5, 'bandpass', 220);
    [300, 380, 330].forEach((f, i) => S.tone(f, f * 1.6, 0.07, 'sine', 0.08, 0.14 + i * 0.07));
  },
  step: S => S.noise(0.035, rnd.r(380, 560), 0.05, 0.9, 'lowpass', 160),
  wade: S => S.noise(0.12, 1200, 0.07, 0.6, 'bandpass', 420),
  ui: S => S.tone(660, 880, 0.05, 'triangle', 0.08),
  coin: S => {
    S.tone(990, 990, 0.06, 'square', 0.06);
    S.tone(1320, 1320, 0.12, 'square', 0.06, 0.06);
  },
  level: S => [523, 659, 784, 1047].forEach((f, i) => S.tone(f, f, 0.2, 'triangle', 0.16, i * 0.09)),
  news: S => [440, 554].forEach((f, i) => S.tone(f, f, 0.12, 'triangle', 0.1, i * 0.1)),
  bell: S => [110, 220, 277, 440].forEach((f, i) => S.tone(f, f * 0.995, 2.4 - i * 0.4, 'sine', 0.22 / (i + 1))),
  cannon: S => {
    S.noise(0.5, 300, 0.8, 0.4, 'lowpass', 60);
    S.tone(90, 28, 0.4, 'sine', 0.6);
  },
  splash: S => S.noise(0.35, 900, 0.25, 0.5, 'bandpass', 300),
  thunder: S => S.noise(1.6, 220, 0.7, 0.3, 'lowpass', 40),
  roar: S => {
    S.tone(140, 50, 0.7, 'sawtooth', 0.3);
    S.noise(0.7, 300, 0.4, 0.5);
  },
  gun: S => {
    S.noise(0.05, 5000, 0.4, 0.5, 'highpass', 1800);
    S.noise(0.2, 1500, 0.5, 0.5, 'bandpass', 200);
    S.tone(190, 46, 0.12, 'square', 0.22);
  },
  reload: S => {
    S.tone(1500, 1300, 0.03, 'square', 0.07);
    S.tone(1100, 900, 0.04, 'square', 0.07, 0.09);
  },
  fire: S => S.noise(0.4, 500, 0.35, 0.5, 'bandpass', 1400),
  ice: S => [2100, 2600, 3200].forEach((f, i) => S.tone(f, f * 0.9, 0.16, 'sine', 0.08, i * 0.03)),
  storm: S => {
    S.noise(0.2, 3400, 0.3, 3, 'bandpass', 800);
    S.tone(900, 90, 0.15, 'sawtooth', 0.12);
  },
  water: S => S.noise(0.4, 500, 0.35, 0.8, 'lowpass', 1200),
  stone: S => {
    S.noise(0.3, 260, 0.6, 0.7, 'lowpass', 100);
    S.tone(80, 40, 0.2, 'square', 0.16);
  },
  plant: S => {
    S.noise(0.25, 1200, 0.18, 2, 'bandpass', 2400);
    S.tone(150, 260, 0.2, 'triangle', 0.14);
  },
  ink: S => {
    S.tone(300, 70, 0.3, 'sine', 0.25);
    S.noise(0.2, 400, 0.2, 2);
  },
  light: S => [880, 1108, 1318].forEach((f, i) => S.tone(f, f, 0.2, 'sine', 0.08, i * 0.03)),
  hush: S => S.tone(500, 80, 0.6, 'sine', 0.2),
  metal: S => {
    S.tone(1300, 900, 0.3, 'square', 0.07);
    S.tone(1730, 1500, 0.4, 'triangle', 0.1);
  },
  beast: S => {
    S.tone(170, 80, 0.4, 'sawtooth', 0.24);
    S.noise(0.3, 400, 0.3, 1);
  },
  drum: S => {
    S.tone(130, 45, 0.28, 'sine', 0.55);
    S.noise(0.06, 900, 0.2);
  },
  wind: S => S.noise(0.4, 900, 0.25, 0.6, 'bandpass', 2400),
  whistle: S => {
    S.tone(1500, 2300, 0.14, 'sine', 0.16);
    S.tone(2300, 1700, 0.3, 'sine', 0.18, 0.15);
    S.noise(0.4, 2600, 0.05, 6, 'bandpass', 2000);
  },
  ting: S => {
    S.tone(2700, 2650, 0.5, 'sine', 0.13);
    S.tone(4100, 4050, 0.3, 'sine', 0.06);
  },
  page: S => S.noise(0.14, 3800, 0.16, 0.7, 'bandpass', 1800),
  scrape: S => S.noise(0.34, 2400, 0.22, 1.6, 'bandpass', 5200),
  anvil: S => {
    S.noise(0.03, 5200, 0.4, 0.7, 'highpass', 3000);
    S.tone(1180, 1160, 0.9, 'triangle', 0.2);
    S.tone(1770, 1750, 0.7, 'sine', 0.12);
    S.tone(2950, 2900, 0.4, 'sine', 0.07);
  },
  toll: S => {
    [73, 147, 175, 294, 440].forEach((f, i) => S.tone(f, f * 0.994, 3 - i * 0.4, 'sine', 0.34 / (i * 0.7 + 1)));
    S.noise(0.05, 1400, 0.3, 0.7);
  },
  crash: S => {
    S.noise(0.9, 6200, 0.24, 0.6, 'highpass', 3000);
    S.tone(420, 380, 0.3, 'square', 0.03);
  },
  steam: S => S.noise(0.7, 5200, 0.2, 0.5, 'highpass', 2600),
  bubble: S => [260, 340, 300, 420].forEach((f, i) => S.tone(f, f * 1.7, 0.07, 'sine', 0.12, i * 0.07)),
  fuse: S => {
    S.noise(0.55, 5200, 0.12, 0.8, 'highpass', 7600);
    S.noise(0.04, 3000, 0.2, 2, 'bandpass', 1800);
  },
  /** Steel going home: a long hiss, then a click. */
  sheath: S => {
    S.noise(0.2, 2600, 0.12, 2.4, 'bandpass', 6400);
    S.noise(0.025, 2400, 0.4, 2.4, 'bandpass', 1500, 0.19);
    S.tone(2300, 2250, 0.16, 'triangle', 0.08, 0.19);
  },
  /** Something thin and fast going by. */
  whip: S => {
    S.noise(0.16, 1200, 0.16, 1.2, 'bandpass', 5200);
    S.noise(0.03, 5200, 0.42, 0.8, 'highpass', 2600, 0.15);
  },
  /** Iron links running out. */
  links: S => {
    for (let i = 0; i < 9; i++) {
      S.noise(0.025, 2600 + ((i * 733) % 1500), 0.17, 3, 'bandpass', 1500, i * 0.034);
      if (i % 3 === 0) S.tone(1500 + i * 60, 1420, 0.06, 'triangle', 0.05, i * 0.034);
    }
  },
  glass: S => {
    [3100, 3900].forEach(f => S.tone(f, f * 0.8, 0.12, 'triangle', 0.09));
    S.noise(0.16, 4200, 0.2, 2);
  },
  door: S => {
    S.tone(210, 150, 0.16, 'sawtooth', 0.035);
    S.noise(0.07, 300, 0.4, 0.8, 'lowpass', 90, 0.17);
    S.noise(0.03, 1900, 0.16, 1.4, 'bandpass', 900, 0.17);
  },
  locked: S => {
    S.noise(0.04, 1500, 0.3, 1.2, 'bandpass', 600);
    S.noise(0.05, 700, 0.35, 1, 'bandpass', 260, 0.09);
  },
  click: S => S.noise(0.025, 3400, 0.3, 2, 'bandpass', 1900),
  dice: S => {
    for (let i = 0; i < 6; i++) S.noise(0.03, 1500 + ((i * 577) % 900), 0.26 - i * 0.03, 2.4, 'bandpass', 800, i * 0.055 + (i % 2) * 0.012);
  },
  pour: S => {
    S.noise(0.6, 900, 0.12, 1.2, 'bandpass', 2100);
    S.tone(300, 620, 0.55, 'sine', 0.03);
  },
  cast: S => {
    S.noise(0.24, 2600, 0.14, 1, 'bandpass', 700);
    S.noise(0.12, 900, 0.16, 0.8, 'bandpass', 300, 0.42);
  },
  bite: S => {
    S.noise(0.1, 700, 0.3, 0.9, 'bandpass', 260);
    S.tone(620, 880, 0.09, 'triangle', 0.14, 0.05);
  },
  reel: S => {
    for (let i = 0; i < 5; i++) S.noise(0.018, 3000, 0.16, 3, 'bandpass', 2300, i * 0.04);
  },
  cluck: S => [520, 470, 700].forEach((f, i) => S.tone(f, f * 0.8, 0.05, 'square', 0.035, i * 0.09)),
  meow: S => {
    S.tone(620, 880, 0.14, 'sawtooth', 0.045);
    S.tone(880, 520, 0.26, 'sawtooth', 0.045, 0.14);
  },
  baa: S => {
    for (let i = 0; i < 6; i++) S.tone(330 - i * 6, 300 - i * 6, 0.05, 'sawtooth', 0.05, i * 0.055);
  },
  cry: S => {
    S.tone(1250, 1650, 0.12, 'triangle', 0.05);
    S.tone(1500, 980, 0.24, 'triangle', 0.05, 0.13);
  },
};
/** What a blow sounds like on landing, by what did the hitting. p is pitch. */
const HITS = {
  cut: (S, p) => {
    S.noise(0.04, 5200 * p, 0.42, 0.7, 'highpass', 2600);
    S.noise(0.13, 2600 * p, 0.4, 1.1, 'bandpass', 620);
  },
  blunt: (S, p) => {
    S.noise(0.05, 1500 * p, 0.55, 0.7, 'bandpass', 500);
    S.noise(0.1, 480 * p, 0.5, 0.8, 'lowpass', 140);
  },
  pierce: (S, p) => {
    S.noise(0.03, 6200 * p, 0.4, 0.8, 'highpass', 3800);
    S.noise(0.09, 1700 * p, 0.42, 2.2, 'bandpass', 900);
    S.tone(700 * p, 240, 0.07, 'triangle', 0.14);
  },
  shot: (S, p) => {
    S.noise(0.06, 3200 * p, 0.5, 0.7, 'bandpass', 700);
    S.tone(320 * p, 80, 0.08, 'square', 0.14);
  },
};
/** Footsteps, by the ground. p is pitch. */
const STEPS = {
  dirt: (S, p) => S.noise(0.04, 470 * p, 0.06, 0.9, 'lowpass', 160),
  grass: (S, p) => {
    S.noise(0.05, 2500 * p, 0.03, 0.8, 'bandpass', 1300);
    S.noise(0.04, 300 * p, 0.05, 0.8, 'lowpass', 130);
  },
  sand: (S, p) => S.noise(0.085, 1000 * p, 0.05, 0.7, 'bandpass', 460),
  ash: (S, p) => S.noise(0.07, 700 * p, 0.05, 0.7, 'lowpass', 240),
  snow: (S, p) => {
    S.noise(0.035, 2900 * p, 0.05, 1.6, 'bandpass', 1900);
    S.noise(0.06, 1500 * p, 0.05, 1.2, 'bandpass', 700, 0.03);
  },
  stone: (S, p) => {
    S.noise(0.02, 2100 * p, 0.06, 1.6, 'bandpass', 1500);
    S.noise(0.035, 340 * p, 0.05, 0.9, 'lowpass', 150);
  },
  wood: (S, p) => {
    S.tone(172 * p, 92, 0.055, 'triangle', 0.09);
    S.noise(0.025, 820 * p, 0.05, 1.2, 'bandpass', 420);
  },
  ice: (S, p) => {
    S.noise(0.022, 4200 * p, 0.05, 1.8, 'bandpass', 3000);
    S.tone(980 * p, 760, 0.03, 'sine', 0.025);
  },
  glass: (S, p) => {
    S.noise(0.07, 1200 * p, 0.04, 0.8, 'bandpass', 600);
    S.tone(2500 * p, 2300, 0.03, 'sine', 0.014);
  },
  hot: (S, p) => S.noise(0.09, 1700 * p, 0.07, 0.7, 'bandpass', 500),
  water: (S, p) => S.noise(0.12, 1200 * p, 0.07, 0.6, 'bandpass', 420),
};
const Snd = {
  ac: null,
  vol: 0.6,
  mus: 0.5,
  step: 0,
  next: 0,
  mood: null,
  heat: 0,
  at: {},
  amp: 1,
  /** iPhones only allow sound after a touch, and stop it again after a call or a locked screen ('interrupted'). */
  unlock() {
    if (this.ac) {
      if (this.ac.state !== 'running' && this.ac.state !== 'closed') this.ac.resume().catch(() => {});
      return;
    }
    try {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return;
      this.ac = new A();
      this.out = this.ac.createGain();
      this.out.gain.value = this.vol;
      // many blows at once would crackle: squeeze the loudest moments instead
      const c = this.ac.createDynamicsCompressor();
      c.threshold.value = -14;
      c.ratio.value = 6;
      c.attack.value = 0.002;
      c.release.value = 0.12;
      this.out.connect(c);
      c.connect(this.ac.destination);
      this.mg = this.ac.createGain();
      this.mg.gain.value = this.mus * 0.35;
      this.mg.connect(this.ac.destination);
      const n = this.ac.sampleRate,
        b = this.ac.createBuffer(1, n, n),
        d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      this.nb = b;
    } catch (e) {
      this.ac = null;
    }
  },
  /** Silence while the page is out of sight; pick up again when it comes back. */
  rest(off) {
    if (!this.ac) return;
    if (off) {
      if (this.ac.state === 'running') this.ac.suspend().catch(() => {});
    } else this.unlock();
  },
  /** One more voice, unless too many are sounding already. Tidies up after itself: iPhones keep what is still connected. */
  voice(s, v) {
    this.n = (this.n | 0) + 1;
    s.onended = () => {
      this.n--;
      s.disconnect();
      v.disconnect();
    };
  },
  /** `loud` lets sound play with the iPhone's silent switch on, where Safari supports asking for it. */
  set(v, m, loud) {
    this.vol = v;
    this.mus = m;
    try {
      if (navigator.audioSession) navigator.audioSession.type = loud ? 'playback' : 'ambient';
    } catch (e) {}
    if (this.ac) {
      this.out.gain.value = v;
      this.mg.gain.value = m * 0.35;
    }
  },
  tone(f0, f1, d, type = 'square', g = 0.2, at = 0, bus) {
    if (!this.ac || this.n > 48) return;
    const t = this.ac.currentTime + at,
      o = this.ac.createOscillator(),
      v = this.ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d);
    v.gain.setValueAtTime(g * this.amp, t);
    v.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(v);
    v.connect(bus || this.out);
    this.voice(o, v);
    o.start(t);
    o.stop(t + d + 0.02);
  },
  /** A note that is drawn out instead of struck: it swells, trembles a little and lets go. Fiddles, pipes, anybody who hums. */
  bow(f, d, g = 0.2, at = 0, bus, type = 'sawtooth', cut = 2600) {
    if (!this.ac || this.n > 44) return;
    const t = this.ac.currentTime + at,
      o = this.ac.createOscillator(),
      w = this.ac.createOscillator(),
      k = this.ac.createGain(),
      b = this.ac.createBiquadFilter(),
      v = this.ac.createGain(),
      a = g * this.amp;
    o.type = type;
    o.frequency.setValueAtTime(f * 0.985, t);
    o.frequency.exponentialRampToValueAtTime(f, t + Math.min(0.06, d * 0.3));
    w.frequency.value = 5.6;
    k.gain.setValueAtTime(0, t);
    k.gain.linearRampToValueAtTime(f * 0.006, t + Math.min(0.3, d * 0.6));
    b.type = 'lowpass';
    b.frequency.value = Math.min(cut, f * 6);
    v.gain.setValueAtTime(0, t);
    v.gain.linearRampToValueAtTime(a, t + Math.min(0.05, d * 0.25));
    v.gain.linearRampToValueAtTime(a * 0.8, t + d * 0.7);
    v.gain.linearRampToValueAtTime(0, t + d);
    w.connect(k);
    k.connect(o.frequency);
    o.connect(b);
    b.connect(v);
    v.connect(bus || this.out);
    this.voice(o, v);
    const done = o.onended;
    o.onended = () => {
      done();
      for (const q of [w, k, b]) q.disconnect();
    };
    for (const q of [o, w]) {
      q.start(t);
      q.stop(t + d + 0.02);
    }
  },
  noise(d, f, g = 0.3, q = 1, type = 'bandpass', f1 = f, at = 0, bus) {
    if (!this.ac || this.n > 48) return;
    const t = this.ac.currentTime + at,
      s = this.ac.createBufferSource(),
      b = this.ac.createBiquadFilter(),
      v = this.ac.createGain();
    s.buffer = this.nb;
    b.type = type;
    b.Q.value = q;
    b.frequency.setValueAtTime(f, t);
    b.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + d);
    v.gain.setValueAtTime(g * this.amp, t);
    v.gain.exponentialRampToValueAtTime(0.001, t + d);
    s.connect(b);
    b.connect(v);
    v.connect(bus || this.out);
    this.voice(s, v);
    s.start(t, Math.random() * 0.5, d + 0.02);
  },
  /** Play a named effect from the SFX table. The same one twice within a few hundredths of a second plays once. */
  play(k, v = 1) {
    if (!this.ac || this.vol <= 0) return;
    const f = SFX[k],
      now = this.ac.currentTime;
    if (!f || now - (this.at[k] || -1) < 0.035) return;
    this.at[k] = now;
    this.amp = v;
    f(this);
    this.amp = 1;
  },
  /** A blow landing: what it was struck with, whether it was a heavy one, and how far into a combo it came. */
  hit(kind, big, combo = 0) {
    if (!this.ac || this.vol <= 0) return;
    const now = this.ac.currentTime;
    if (now - (this.at.hit || -1) < 0.02) return;
    this.at.hit = now;
    const p = (1 + Math.min(combo, 24) * 0.014) * rnd.r(0.94, 1.06),
      h = HITS[kind] || HITS.blunt;
    h(this, p, big);
    if (big) {
      this.tone(105 * p, 32, 0.32, 'sine', 0.62);
      this.noise(0.26, 420, 0.42, 0.5, 'lowpass', 80);
    } else this.tone(150 * p, 58, 0.09, 'sine', 0.3);
  },
  /** A foot coming down, by what it comes down on. */
  foot(on, v = 1) {
    if (!this.ac || this.vol <= 0) return;
    const now = this.ac.currentTime;
    if (now - (this.at.foot || -1) < 0.05) return;
    this.at.foot = now;
    this.amp = v * rnd.r(0.8, 1.1);
    (STEPS[on] || STEPS.dirt)(this, rnd.r(0.88, 1.14));
    this.amp = 1;
  },
  PITCH: { heavy: 620, spear: 1500, fists: 1150, blade: 2300 },
  /** Air moving round a weapon: light blades hiss, great ones groan. */
  swing(w, big, near = true) {
    if (!this.ac || this.vol <= 0 || !near) return;
    const f = (this.PITCH[w] || 1700) * rnd.r(0.9, 1.12),
      d = big ? 0.24 : w === 'fists' ? 0.09 : 0.13;
    this.noise(d, f, big ? 0.3 : 0.17, 0.9, 'bandpass', f * 0.36);
    if (w === 'heavy') this.tone(120, 62, 0.2, 'sine', 0.14);
  },
  /** Procedural score: `mood` is {root, scale, bpm, lead}; heat 0..1 adds drums and drive. */
  music(mood, heat) {
    this.mood = mood;
    this.heat = heat;
  },
  tick() {
    if (!this.ac || !this.mood || this.mus <= 0 || document.hidden) return;
    const m = this.mood,
      sp = 60 / (m.bpm * (1 + this.heat * 0.25)) / 2,
      now = this.ac.currentTime;
    if (this.next < now - 0.5) this.next = now + 0.05;
    while (this.next < now + 0.15) {
      const s = this.step++,
        at = this.next - now,
        bar = Math.floor(s / 16),
        n = (d, o = 0) => {
          const L = m.scale.length,
            i = ((d % L) + L) % L;
          return m.root * Math.pow(2, (m.scale[i] + 12 * Math.floor(d / L)) / 12 + o);
        };
      const ch = m.prog[bar % m.prog.length],
        h = hash2(s % 64, strHash(m.id) & 1023);
      if (s % 8 === 0) this.tone(n(ch, -1), n(ch, -1), sp * 7, 'triangle', 0.3, at, this.mg);
      if (this.heat > 0.3 && s % 2 === 0) this.tone(n(ch, -1), n(ch, -1), sp * 1.4, 'sawtooth', 0.1 * this.heat, at, this.mg);
      if (s % 16 === 0) [0, 2, 4].forEach(k => this.tone(n(ch + k), n(ch + k), sp * 14, 'sine', 0.07, at, this.mg));
      if (h < m.dens + this.heat * 0.2) {
        const d = ch + [0, 2, 4, 7, 5, 1][Math.floor(h * 97) % 6];
        this.tone(n(d, 1), n(d, 1), sp * 1.8, m.lead, 0.1, at, this.mg);
      }
      if (this.heat > 0.15) {
        if (s % 8 === 0 || (this.heat > 0.7 && s % 8 === 5)) this.tone(120, 40, 0.16, 'sine', 0.55 * this.heat, at, this.mg);
        if (s % 8 === 4) this.noise(0.1, 1700, 0.35 * this.heat, 0.7, 'bandpass', 900, at, this.mg);
        if (this.heat > 0.5) this.noise(0.03, 7000, 0.13, 1, 'highpass', 7000, at, this.mg);
      }
      this.next += sp;
    }
  },
};

/* ---------- storage (falls back to memory where the browser refuses) ---------- */
const Store = {
  mem: {},
  get(k) {
    let v = null;
    try {
      v = localStorage.getItem('saltwake.' + k);
    } catch (e) {}
    v = v || this.mem[k];
    if (!v) return null;
    try {
      return JSON.parse(v);
    } catch (e) {
      // unreadable: keep the text aside so nothing overwrites it silently
      try {
        localStorage.setItem('saltwake.' + k + '.damaged', v);
      } catch (e2) {}
      return null;
    }
  },
  set(k, v) {
    const s = JSON.stringify(v);
    this.mem[k] = s;
    try {
      localStorage.setItem('saltwake.' + k, s);
      return true;
    } catch (e) {
      return false;
    }
  },
  del(k) {
    delete this.mem[k];
    try {
      localStorage.removeItem('saltwake.' + k);
    } catch (e) {}
  },
};
