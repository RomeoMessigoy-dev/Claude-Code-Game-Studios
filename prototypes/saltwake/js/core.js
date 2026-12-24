'use strict';
/* Saltwake core: maths, seeded randomness, input, synthesised audio, storage. */
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const hypot = Math.hypot;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const angTo = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
/** Signed smallest difference between two angles. */
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => Math.round(n).toLocaleString('en-US');

/** Seeded generator; every world feature derives from one of these. */
function RNG(seed) {
  let s = seed >>> 0;
  const f = () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.r = (a, b) => a + f() * (b - a);
  f.i = (a, b) => Math.floor(f.r(a, b + 1));
  f.pick = a => a[Math.floor(f() * a.length)];
  f.chance = p => f() < p;
  f.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  return f;
}
const rnd = RNG((Date.now() ^ 0x5a17) >>> 0);
const hash2 = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const strHash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };

/* ---------- input ---------- */
const KEYMAP = {
  KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
  KeyJ: 'light', KeyK: 'heavy', KeyL: 'dodge', Space: 'jump', KeyI: 'guard', KeyU: 's1', KeyO: 's2', KeyP: 's3', KeyY: 'ult', KeyH: 'breath', KeyG: 'swapb',
  KeyE: 'use', KeyR: 'swap', KeyM: 'map', Tab: 'menu', Escape: 'menu', KeyQ: 'crew', ShiftLeft: 'dodge', Enter: 'use'
};
const In = {
  held: {}, buf: {}, stick: { x: 0, y: 0 }, touch: false,
  press(a) { if (!this.held[a]) this.buf[a] = performance.now(); this.held[a] = true; },
  release(a) { this.held[a] = false; },
  /** True once per press, within a short buffer so inputs during recovery still count. */
  hit(a, ms = 240) { const t = this.buf[a]; if (t && performance.now() - t < ms) { this.buf[a] = 0; return true; } return false; },
  down(a) { return !!this.held[a]; },
  /** Movement vector, magnitude 0..1. */
  move() {
    let x = (this.held.right ? 1 : 0) - (this.held.left ? 1 : 0), y = (this.held.down ? 1 : 0) - (this.held.up ? 1 : 0);
    if (this.stick.x || this.stick.y) { x = this.stick.x; y = this.stick.y; }
    const m = Math.hypot(x, y); return m > 1 ? { x: x / m, y: y / m, m: 1 } : { x, y, m };
  },
  clear() { this.held = {}; this.buf = {}; this.stick.x = this.stick.y = 0; }
};
addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  const a = KEYMAP[e.code]; if (!a) return;
  if (e.target.tagName === 'BUTTON' && (e.code === 'Enter' || e.code === 'Space' || e.code === 'Tab')) return;
  if (UI.blocking() && e.code === 'Tab') return;
  e.preventDefault(); if (!e.repeat) { Snd.unlock(); In.press(a); UI.key(a, e); }
});
addEventListener('keyup', e => { const a = KEYMAP[e.code]; if (a) In.release(a); });
addEventListener('blur', () => In.clear());

/* ---------- audio: everything is synthesised, nothing is loaded ---------- */
const Snd = {
  ac: null, vol: .6, mus: .5, step: 0, next: 0, mood: null, heat: 0,
  unlock() {
    if (this.ac) { if (this.ac.state === 'suspended') this.ac.resume(); return; }
    try {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      this.ac = new A(); this.out = this.ac.createGain(); this.out.gain.value = this.vol; this.out.connect(this.ac.destination);
      this.mg = this.ac.createGain(); this.mg.gain.value = this.mus * .35; this.mg.connect(this.ac.destination);
      const n = this.ac.sampleRate, b = this.ac.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; this.nb = b;
    } catch (e) { this.ac = null; }
  },
  set(v, m) { this.vol = v; this.mus = m; if (this.ac) { this.out.gain.value = v; this.mg.gain.value = m * .35; } },
  tone(f0, f1, d, type = 'square', g = .2, at = 0, bus) {
    if (!this.ac) return; const t = this.ac.currentTime + at, o = this.ac.createOscillator(), v = this.ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d);
    v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(v); v.connect(bus || this.out); o.start(t); o.stop(t + d + .02);
  },
  noise(d, f, g = .3, q = 1, type = 'bandpass', f1 = f, at = 0, bus) {
    if (!this.ac) return; const t = this.ac.currentTime + at, s = this.ac.createBufferSource(), b = this.ac.createBiquadFilter(), v = this.ac.createGain();
    s.buffer = this.nb; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + d);
    v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(b); b.connect(v); v.connect(bus || this.out); s.start(t, Math.random() * .5, d + .02);
  },
  /** Play a named effect. Elements give each power its own voice. */
  play(k) {
    if (!this.ac || this.vol <= 0) return;
    const T = this.tone.bind(this), N = this.noise.bind(this);
    ({
      swing: () => N(.12, 1800, .16, 1, 'bandpass', 700), heavy: () => N(.22, 900, .3, .8, 'bandpass', 250),
      hit: () => { N(.1, 1400, .4, .7); T(190, 60, .1, 'square', .16); }, big: () => { N(.3, 500, .6, .5, 'lowpass', 90); T(120, 35, .3, 'sine', .5); },
      parry: () => { T(1900, 1400, .25, 'triangle', .28); T(2700, 2500, .3, 'sine', .14); }, block: () => N(.08, 700, .3, 2), dodge: () => N(.16, 2600, .1, .8, 'bandpass', 900),
      hurt: () => { T(260, 110, .16, 'sawtooth', .16); N(.1, 600, .3); }, jump: () => T(260, 470, .1, 'triangle', .1), land: () => N(.07, 260, .22),
      ui: () => T(660, 880, .05, 'triangle', .08), coin: () => { T(990, 990, .06, 'square', .06); T(1320, 1320, .12, 'square', .06, .06); },
      level: () => [523, 659, 784, 1047].forEach((f, i) => T(f, f, .2, 'triangle', .16, i * .09)), news: () => [440, 554].forEach((f, i) => T(f, f, .12, 'triangle', .1, i * .1)),
      bell: () => { [110, 220, 277, 440].forEach((f, i) => T(f, f * .995, 2.4 - i * .4, 'sine', .22 / (i + 1))); }, cannon: () => { N(.5, 300, .8, .4, 'lowpass', 60); T(90, 28, .4, 'sine', .6); }, splash: () => N(.35, 900, .25, .5, 'bandpass', 300),
      thunder: () => N(1.6, 220, .7, .3, 'lowpass', 40), roar: () => { T(140, 50, .7, 'sawtooth', .3); N(.7, 300, .4, .5); }, gun: () => { N(.14, 2200, .45, .5, 'bandpass', 300); T(220, 60, .08, 'square', .2); },
      fire: () => N(.4, 500, .35, .5, 'bandpass', 1400), ice: () => [2100, 2600, 3200].forEach((f, i) => T(f, f * .9, .16, 'sine', .08, i * .03)), storm: () => { N(.2, 3400, .3, 3, 'bandpass', 800); T(900, 90, .15, 'sawtooth', .12); },
      water: () => N(.4, 500, .35, .8, 'lowpass', 1200), stone: () => { N(.3, 260, .6, .7, 'lowpass', 100); T(80, 40, .2, 'square', .16); }, plant: () => { N(.25, 1200, .18, 2, 'bandpass', 2400); T(150, 260, .2, 'triangle', .14); },
      ink: () => { T(300, 70, .3, 'sine', .25); N(.2, 400, .2, 2); }, light: () => [880, 1108, 1318].forEach((f, i) => T(f, f, .2, 'sine', .08, i * .03)), hush: () => { T(500, 80, .6, 'sine', .2); }, metal: () => { T(1300, 900, .3, 'square', .07); T(1730, 1500, .4, 'triangle', .1); },
      beast: () => { T(170, 80, .4, 'sawtooth', .24); N(.3, 400, .3, 1); }, drum: () => { T(130, 45, .28, 'sine', .55); N(.06, 900, .2); }, wind: () => N(.4, 900, .25, .6, 'bandpass', 2400), glass: () => { [3100, 3900].forEach(f => T(f, f * .8, .12, 'triangle', .09)); N(.16, 4200, .2, 2); }
    }[k] || (() => {}))();
  },
  /** Procedural score: `mood` is {root, scale, bpm, lead}; heat 0..1 adds drums and drive. */
  music(mood, heat) { this.mood = mood; this.heat = heat; },
  tick() {
    if (!this.ac || !this.mood || this.mus <= 0 || document.hidden) return;
    const m = this.mood, sp = 60 / (m.bpm * (1 + this.heat * .25)) / 2, now = this.ac.currentTime; if (this.next < now - .5) this.next = now + .05;
    while (this.next < now + .15) {
      const s = this.step++, at = this.next - now, bar = Math.floor(s / 16), n = (d, o = 0) => { const L = m.scale.length, i = ((d % L) + L) % L; return m.root * Math.pow(2, (m.scale[i] + 12 * Math.floor(d / L)) / 12 + o); };
      const ch = m.prog[bar % m.prog.length], h = hash2(s % 64, strHash(m.id) & 1023);
      if (s % 8 === 0) this.tone(n(ch, -1), n(ch, -1), sp * 7, 'triangle', .3, at, this.mg);
      if (this.heat > .3 && s % 2 === 0) this.tone(n(ch, -1), n(ch, -1), sp * 1.4, 'sawtooth', .1 * this.heat, at, this.mg);
      if (s % 16 === 0) [0, 2, 4].forEach(k => this.tone(n(ch + k), n(ch + k), sp * 14, 'sine', .07, at, this.mg));
      if (h < m.dens + this.heat * .2) { const d = ch + [0, 2, 4, 7, 5, 1][Math.floor(h * 97) % 6]; this.tone(n(d, 1), n(d, 1), sp * 1.8, m.lead, .1, at, this.mg); }
      if (this.heat > .15) { if (s % 8 === 0 || (this.heat > .7 && s % 8 === 5)) this.tone(120, 40, .16, 'sine', .55 * this.heat, at, this.mg); if (s % 8 === 4) this.noise(.1, 1700, .35 * this.heat, .7, 'bandpass', 900, at, this.mg); if (this.heat > .5) this.noise(.03, 7000, .13, 1, 'highpass', 7000, at, this.mg); }
      this.next += sp;
    }
  }
};

/* ---------- storage (falls back to memory where the browser refuses) ---------- */
const Store = {
  mem: {},
  get(k) { try { const v = localStorage.getItem('saltwake.' + k); return v ? JSON.parse(v) : this.mem[k] ? JSON.parse(this.mem[k]) : null; } catch (e) { return this.mem[k] ? JSON.parse(this.mem[k]) : null; } },
  set(k, v) { const s = JSON.stringify(v); this.mem[k] = s; try { localStorage.setItem('saltwake.' + k, s); return true; } catch (e) { return false; } },
  del(k) { delete this.mem[k]; try { localStorage.removeItem('saltwake.' + k); } catch (e) {} }
};
