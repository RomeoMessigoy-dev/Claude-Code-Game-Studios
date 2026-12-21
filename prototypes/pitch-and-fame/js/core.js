// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does living the week feel like a living football world that keeps producing stories?
// Date: 2026-12-21
// Core helpers: seeded randomness, dates, formatting, ids, and the shared game state S.
'use strict';

/** The live game state. Everything saved lives under S. */
var S = null;
/** Tuning values from config.js, read live. */
var T = new Proxy({}, { get: (_, k) => CONFIG[k].value });

const Core = (() => {
  let s = 1;
  /** Seed the generator (mulberry32). */
  function seed(n) { s = (n | 0) || 1; }
  /** Current generator state, for saving. */
  function getSeed() { return s; }
  /** A float in [0,1). Every gameplay random call goes through here. */
  function rng() {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const r = (a, b) => a + rng() * (b - a);
  const ri = (a, b) => Math.floor(a + rng() * (b - a + 1));
  const pick = arr => arr[Math.floor(rng() * arr.length)];
  const chance = p => rng() < p;
  /** Weighted pick: items with a weight function. */
  function wpick(items, wf) {
    let tot = 0; const ws = items.map(i => { const w = Math.max(0, wf(i)); tot += w; return w; });
    if (tot <= 0) return items[Math.floor(rng() * items.length)];
    let x = rng() * tot;
    for (let i = 0; i < items.length; i++) { x -= ws[i]; if (x <= 0) return items[i]; }
    return items[items.length - 1];
  }
  /** Normal-ish sample (sum of uniforms). */
  const gauss = (m = 0, sd = 1) => m + sd * ((rng() + rng() + rng() + rng() - 2) / 0.8165);
  /** Poisson sample. */
  function poisson(l) { const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= rng(); } while (p > L && k < 20); return k - 1; }
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, t) => a + (b - a) * t;

  // ---- Dates: a day number counts days from 2026-07-01 ----
  const EPOCH = Date.UTC(2026, 6, 1);
  const DAYMS = 86400000;
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function dateOf(day) { const d = new Date(EPOCH + day * DAYMS); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), wd: d.getUTCDay() }; }
  function dayOf(y, m, d) { return Math.round((Date.UTC(y, m - 1, d) - EPOCH) / DAYMS); }
  function fmtDate(day, withWd = true) { const t = dateOf(day); return (withWd ? WD[t.wd] + ' ' : '') + t.d + ' ' + MONTHS[t.m - 1] + ' ' + t.y; }
  function shortDate(day) { const t = dateOf(day); return t.d + ' ' + MONTHS[t.m - 1]; }
  /** First day >= start with weekday wd. */
  function nextWd(start, wd) { let d = start; while (dateOf(d).wd !== wd) d++; return d; }
  /** Season year that contains a day (season runs 1 Jul - 30 Jun). */
  function seasonOf(day) { const t = dateOf(day); return t.m >= 7 ? t.y : t.y - 1; }
  const seasonLabel = y => y + '/' + String((y + 1) % 100).padStart(2, '0');
  function ageOn(dob, day) { const a = dateOf(dob), b = dateOf(day); let age = b.y - a.y; if (b.m < a.m || (b.m === a.m && b.d < a.d)) age--; return age; }

  // ---- Formatting ----
  function money(v, cur) {
    const c = cur || (S && S.user ? S.user.cur : '£');
    const a = Math.abs(v), sgn = v < 0 ? '-' : '';
    if (a >= 1e9) return sgn + c + (a / 1e9).toFixed(2) + 'bn';
    if (a >= 1e6) return sgn + c + (a / 1e6).toFixed(a >= 1e8 ? 0 : 1) + 'm';
    if (a >= 1e4) return sgn + c + Math.round(a / 1e3) + 'k';
    return sgn + c + Math.round(a).toLocaleString('en-GB');
  }
  function num(v) {
    const a = Math.abs(v);
    if (a >= 1e6) return (v / 1e6).toFixed(a >= 1e8 ? 0 : 1) + 'M';
    if (a >= 1e4) return Math.round(v / 1e3) + 'K';
    return Math.round(v).toLocaleString('en-GB');
  }
  const pct = v => Math.round(v) + '%';
  const sgn = v => (v > 0 ? '+' : '') + (Math.round(v * 10) / 10);
  function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  /** Fill {placeholders} in a template string from an object. */
  function fill(tpl, o) { return tpl.replace(/\{(\w+)\}/g, (m, k) => (o[k] !== undefined ? o[k] : m)); }
  function uid(p) { S.nextId = (S.nextId || 1) + 1; return p + S.nextId.toString(36); }
  function ordinal(n) { const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }

  // ---- Tiny event bus so systems can talk without importing each other ----
  const subs = {};
  function on(ev, fn) { (subs[ev] = subs[ev] || []).push(fn); }
  function emit(ev, data) { (subs[ev] || []).forEach(fn => fn(data)); }

  return { seed, getSeed, rng, r, ri, pick, chance, wpick, gauss, poisson, shuffle, clamp, lerp,
    dateOf, dayOf, fmtDate, shortDate, nextWd, seasonOf, seasonLabel, ageOn, MONTHS, WD,
    money, num, pct, sgn, esc, fill, uid, ordinal, on, emit };
})();
