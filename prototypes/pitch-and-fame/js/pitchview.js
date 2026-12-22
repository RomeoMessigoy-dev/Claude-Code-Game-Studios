// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does living the week feel like a living football world that keeps producing stories?
// Date: 2026-12-21
// The playable match on screen: a pixel-art stadium and players drawn on a canvas, the camera,
// keyboard and touch controls, the HUD, the changing room and walk-out, the pause menu and the
// half-time and full-time panels. PitchEngine (pitch.js) runs the football; this file only draws
// it and reads the player's input. Cosmetic randomness (crowd, flashes) uses its own generator so
// it never changes what happens in the match.
'use strict';

const PitchView = (() => {
  const PE = PitchEngine;
  const { LEN, WID, CY, POST, GOAL_H } = PE;
  const PPM = 8, MX = 12, MY = 10;                    // pixels per metre; world margin (stands) in metres
  const WW = (LEN + MX * 2) * PPM, WH = (WID + MY * 2) * PPM;
  const wx = x => Math.round((x + MX) * PPM), wy = y => Math.round((y + MY) * PPM);
  const ZH = 0.75 * PPM;                               // screen pixels per metre of height
  const SW = 28, SH = 28, CX = 14, FOOT = 25;          // sprite cell, centre column, ground row
  const OUT = '#0e1117';
  let V = null;                                        // the open match view

  // ---------- small helpers ----------
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const hex2 = h => { h = (h || '#888').replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const rgb = (a) => '#' + a.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
  const shade = (h, f) => { const c = hex2(h); return rgb(c.map(v => f >= 0 ? v + (255 - v) * f : v * (1 + f))); };
  const cdist = (a, b) => { const x = hex2(a), y = hex2(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };
  const lum = h => { const c = hex2(h); return (c[0] * 0.299 + c[1] * 0.587 + c[2] * 0.114) / 255; };
  /** Cosmetic random numbers (crowd, flashes): a private generator, never the game's rng. */
  function lcg(seed) { let s = (Math.floor(seed * 2147483646) || 1) >>> 0; return () => { s = (s * 48271) % 2147483647; return s / 2147483647; }; }

  // ---------- 3x5 pixel font ----------
  const FONT = { '0': [7, 5, 5, 5, 7], '1': [2, 6, 2, 2, 7], '2': [7, 1, 7, 4, 7], '3': [7, 1, 3, 1, 7], '4': [5, 5, 7, 1, 1], '5': [7, 4, 7, 1, 7], '6': [7, 4, 7, 5, 7], '7': [7, 1, 1, 2, 2], '8': [7, 5, 7, 5, 7], '9': [7, 5, 7, 1, 7],
    A: [2, 5, 7, 5, 5], B: [6, 5, 6, 5, 6], C: [3, 4, 4, 4, 3], D: [6, 5, 5, 5, 6], E: [7, 4, 6, 4, 7], F: [7, 4, 6, 4, 4], G: [3, 4, 5, 5, 3], H: [5, 5, 7, 5, 5], I: [7, 2, 2, 2, 7], J: [1, 1, 1, 5, 2], K: [5, 5, 6, 5, 5], L: [4, 4, 4, 4, 7], M: [5, 7, 7, 5, 5],
    N: [6, 5, 5, 5, 5], O: [2, 5, 5, 5, 2], P: [6, 5, 6, 4, 4], Q: [2, 5, 5, 6, 3], R: [6, 5, 6, 5, 5], S: [3, 4, 2, 1, 6], T: [7, 2, 2, 2, 2], U: [5, 5, 5, 5, 7], V: [5, 5, 5, 5, 2], W: [5, 5, 7, 7, 5], X: [5, 5, 2, 5, 5], Y: [5, 5, 2, 2, 2], Z: [7, 1, 2, 4, 7],
    ' ': [0, 0, 0, 0, 0], '!': [2, 2, 2, 0, 2], '?': [6, 1, 2, 0, 2], '.': [0, 0, 0, 0, 2], ',': [0, 0, 0, 2, 4], '-': [0, 0, 7, 0, 0], '+': [0, 2, 7, 2, 0], ':': [0, 2, 0, 2, 0], "'": [2, 2, 0, 0, 0], '/': [1, 1, 2, 4, 4], '(': [1, 2, 2, 2, 1], ')': [4, 2, 2, 2, 4], '%': [5, 1, 2, 4, 5], '&': [2, 5, 2, 5, 3], '#': [5, 7, 5, 7, 5], '>': [4, 2, 1, 2, 4], '<': [1, 2, 4, 2, 1], '=': [0, 7, 0, 7, 0] };
  const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u2019\u2018]/g, "'").replace(/[\u2013\u2014]/g, '-').toUpperCase();
  const tw = (s, k) => Math.max(0, norm(s).length * 4 - 1) * (k || 1);
  /** Pixel text. k: scale; sh: shadow colour (null for none). */
  function text(c, s, x, y, col, k, sh) {
    k = k || 1; s = norm(s); x = Math.round(x); y = Math.round(y);
    const pass = (dx, cl) => { c.fillStyle = cl; for (let i = 0; i < s.length; i++) { const g = FONT[s[i]] || FONT['?']; for (let r = 0; r < 5; r++) { const row = g[r]; if (!row) continue; for (let b = 0; b < 3; b++) if (row & (4 >> b)) c.fillRect(x + (i * 4 + b) * k + dx, y + r * k + dx, k, k); } } };
    if (sh !== null) pass(k > 1 ? k : 1, sh || 'rgba(0,0,0,.7)');
    pass(0, col || '#fff');
  }
  const code3 = s => { const w = norm(s).replace(/[^A-Z ]/g, '').trim().split(/\s+/); const pick = w.length > 1 && w[0].length <= 3 && /^(FC|AC|AS|SC|CF|CD|RC|SS|US|VFB|VFL|TSG|RB|SL|SV|OGC|AFC|SK|FK|NK|IF|BK|CA|UD|SD|RCD)$/.test(w[0]) ? w[1] : w[0]; return (pick || 'XXX').slice(0, 3).padEnd(3, 'X'); };

  // ---------- kits ----------
  const GK_COLS = ['#2fbf4a', '#f2d024', '#ff7a1a', '#8a3ffc', '#00b5c8', '#ec4f9a', '#a3e635', '#e8e8e8'];
  function kitOf(side) {
    const club = side.kind === 'club' && S.clubs[side.id];
    const a = (side.col && side.col[0]) || '#c8102e', b = (side.col && side.col[1]) || '#ffffff';
    const pat = club ? (club.pat || 0) % 5 : 0;
    return { shirt: a, sec: b, shorts: pat === 4 ? a : b, socks: a, pat, num: lum(a) > 0.55 ? '#14161c' : '#ffffff' };
  }
  function kits(H, A) {
    const h = kitOf(H); let a = kitOf(A);
    if (cdist(h.shirt, a.shirt) < 120) {
      const alt = cdist(a.sec, h.shirt) >= 120 ? a.sec : lum(h.shirt) > 0.5 ? '#1c2230' : '#f2f2f2';
      a = { shirt: alt, sec: a.shirt, shorts: alt === '#f2f2f2' ? a.shirt : alt, socks: alt, pat: 0, num: lum(alt) > 0.55 ? '#14161c' : '#ffffff', alt: true };
    }
    const used = [h.shirt, a.shirt];
    const gks = [];
    [0, 1].forEach(i => { const c = GK_COLS.find(g => used.every(u => cdist(u, g) > 120) && gks.every(x => cdist(x, g) > 100)) || GK_COLS[i]; gks.push(c); used.push(c); });
    const ref = [h.shirt, a.shirt].some(c => lum(c) < 0.2) ? (used.some(c => cdist(c, '#f2e14b') < 120) ? '#e0457b' : '#f2e14b') : '#16181e';
    const gk = c => ({ shirt: c, sec: shade(c, -0.35), shorts: shade(c, -0.35), socks: c, pat: 0, num: lum(c) > 0.55 ? '#14161c' : '#ffffff', gk: true });
    return { kit: [h, a], gk: [gk(gks[0]), gk(gks[1])], ref: { shirt: ref, sec: '#000', shorts: '#111', socks: '#111', pat: 0, num: '#fff' } };
  }

  // ---------- sprites ----------
  // A footballer is drawn from joints (shoulders, hands, hips, feet) into a 28x28 grid, outlined,
  // and cached per look + pose + frame + view. Views: S (towards camera), N (away), E (side; W mirrors E).
  const cache = new Map();
  function grid() { return new Array(SW * SH).fill(null); }
  function put(g, x, y, c) { x = Math.round(x) + CX; y = Math.round(y); if (x >= 0 && x < SW && y >= 0 && y < SH) g[y * SW + x] = c; }
  function rect(g, x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(g, x + i, y + j, c); }
  function line(g, x0, y0, x1, y1, cf) { // cf(i, n) gives the colour of step i of n
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(g, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, cf(i, n));
  }
  const DIG = n => String(n).split('').map(d => FONT[d]);
  function toCanvas(g) {
    const c = document.createElement('canvas'); c.width = SW; c.height = SH;
    const x = c.getContext('2d');
    const o = g.slice();
    for (let y = 0; y < SH; y++) for (let i = 0; i < SW; i++) { if (g[y * SW + i]) continue; const n = (i > 0 && g[y * SW + i - 1]) || (i < SW - 1 && g[y * SW + i + 1]) || (y > 0 && g[(y - 1) * SW + i]) || (y < SH - 1 && g[(y + 1) * SW + i]); if (n) o[y * SW + i] = OUT; }
    for (let y = 0; y < SH; y++) for (let i = 0; i < SW; i++) { const v = o[y * SW + i]; if (v) { x.fillStyle = v; x.fillRect(i, y, 1, 1); } }
    return c;
  }

  /** Joint positions for a pose. Returns body offset, arms [[shoulder, hand]x2], legs [[hipX, footX, lift]x2]. */
  function joints(pose, fr, view, style) {
    const side = view === 'E';
    const J = { oy: 0, hy: 0, arms: side ? [[0, 12, -1, 16], [0, 12, 1, 16]] : [[-5, 12, -5, 16], [4, 12, 4, 16]], legs: side ? [[0, 0, 0], [0, 0, 0]] : [[-2, -2, 0], [2, 2, 0]], lean: 0 };
    const cyc = fr % 4, u = fr % 2;
    // each player runs his own way: 0 standard, 1 upright with high arms, 2 long raking stride, 3 short choppy steps
    const st = style || 0;
    if (pose === 'walk' || pose === 'run' || pose === 'sprint' || pose === 'limp' || pose === 'accel' || pose === 'backpedal') {
      // an 8-frame stride: contact, load, push, toe-off, heel kick, recovery, knee drive, reach (leg B half a cycle behind)
      let k = pose === 'walk' || pose === 'limp' ? 0.5 : pose === 'run' ? 0.8 : pose === 'backpedal' ? 0.6 : 1;
      if (k >= 0.8) k *= st === 2 ? 1.18 : st === 3 ? 0.82 : 1;
      const g = fr % 8, gb = (g + 4) % 8;
      const FX = [3, 1, -1, -3, -3, -1, 1, 3], LF = [0, 0, 0, 1, 3, 3, 2, 1], KX = [2, 1, 0, -1, -1, 1, 3, 3];
      const lfk = st === 3 ? 0.7 : st === 1 ? 1.15 : 1;
      const leg = (i, hx) => [hx, Math.round(FX[i] * k), Math.round(LF[i] * (k < 0.6 ? 0.5 : k) * lfk), Math.round(KX[i] * k)];
      if (side) {
        J.legs = [leg(gb, 0), leg(g, 0)];
        // arms swing against the legs; sprinting pumps them high
        const ah = (pose === 'sprint' || pose === 'accel' ? 13 : 15) - (st === 1 ? 1 : 0) + (st === 3 ? 1 : 0);
        const aw = st === 3 ? 0.5 : st === 2 ? 1 : 0.8;
        J.arms = [[0, 12, Math.round(FX[g] * k * aw), ah + (FX[g] > 0 ? -1 : 0)], [0, 12, Math.round(FX[gb] * k * aw), ah + (FX[gb] > 0 ? -1 : 0)]];
        J.lean = pose === 'accel' ? 2 : pose === 'backpedal' ? -1 : pose === 'sprint' ? (st === 1 ? 0 : 1) : 0;
      } else {
        const LS = [0, 0, 0, 1, 2, 2, 1, 0];
        const la = Math.round(LS[g] * k * 1.4), lb = Math.round(LS[gb] * k * 1.4);
        J.legs = [[-2, -2, la, 0], [2, 2, lb, 0]];
        J.arms = [[-5, 12, -5 - (lb ? 1 : 0), 15 - lb], [4, 12, 4 + (la ? 1 : 0), 15 - la]];
      }
      J.oy = k >= 0.8 && (g % 4 === 2 || g % 4 === 3) ? -1 : 0;
      if (pose === 'limp') { J.oy = g < 4 ? 1 : 0; J.lean = 1; }
    } else if (pose === 'kick') { J.legs = [[0, -1, 0, 0], [0, 4, 3, 3]]; J.arms = side ? [[0, 12, -4, 12], [0, 12, 3, 14]] : [[-5, 12, -8, 12], [4, 12, 7, 12]]; J.lean = -1; }
    else if (pose === 'follow') { J.legs = [[0, -1, 0, 0], [0, 3, 5, 3]]; J.arms = side ? [[0, 12, -4, 11], [0, 12, 4, 13]] : [[-5, 12, -8, 11], [4, 12, 7, 11]]; J.lean = -1; J.oy = -1; }
    else if (pose === 'windup') { J.legs = [[0, 1, 0, 1], [0, -4, 3, -1]]; J.arms = side ? [[0, 12, 4, 12], [0, 12, -3, 12]] : [[-5, 12, -8, 13], [4, 12, 7, 13]]; J.lean = 1; }
    else if (pose === 'slide') { J.oy = 3; J.legs = [[0, 1, 0, 3], [0, 6, 2, 3]]; J.arms = [[0, 12, -4, 17], [0, 12, 1, 9]]; J.lean = -2; }
    else if (pose === 'divefly') { J.arms = side ? [[0, 12, 1, 3], [0, 12, 2, 3]] : [[-5, 12, -5, 3], [4, 12, 4, 3]]; J.legs = side ? [[0, -1, 0, 0], [0, 1, 1, 0]] : [[-1, -1, 0, 0], [1, 1, 0, 0]]; }
    else if (pose === 'punch') { J.oy = -3; J.arms = side ? [[0, 12, -1, 12], [0, 12, 3, 3]] : [[-5, 12, -5, 13], [4, 12, 4, 2]]; J.legs = side ? [[0, -1, 1, 0], [0, 1, 2, 1]] : [[-2, -2, 1, 0], [2, 2, 1, 0]]; }
    else if (pose === 'stumble') { J.lean = -1; J.arms = side ? [[0, 12, -4, 10], [0, 12, 4, 10]] : [[-5, 12, -9, 10], [4, 12, 8, 10]]; J.legs = side ? [[0, -2, 0, 0], [0, 2, 1, 1]] : [[-2, -3, 0, 0], [2, 3, 1, 0]]; }
    else if (pose === 'dance') { const u = cyc % 2; J.arms = side ? [[0, 12, -2, u ? 7 : 15], [0, 12, 3, u ? 15 : 7]] : [[-5, 12, -7, u ? 7 : 14], [4, 12, 6, u ? 14 : 7]]; J.legs = side ? [[0, -1, u, 0], [0, 1, 1 - u, 0]] : [[-2, -3, u, 0], [2, 3, 1 - u, 0]]; J.oy = cyc === 1 ? -1 : 0; }
    else if (pose === 'shush') { J.arms = side ? [[0, 12, -1, 16], [0, 12, 3, 8]] : [[-5, 12, -5, 16], [4, 12, 0, 8]]; }
    else if (pose === 'kneeslide') { J.arms = side ? [[0, 12, -4, 8], [0, 12, 4, 8]] : [[-5, 12, -9, 9], [4, 12, 8, 9]]; J.oy = 4; J.lean = -1; J.legs = side ? [[0, -4, 0, -1], [0, -2, 0, 1]] : [[-2, -3, 0, 0], [2, 3, 0, 0]]; }
    else if (pose === 'tackle') { J.legs = [[0, -2, 0], [0, 5, 1]]; J.arms = [[0, 12, -3, 13], [0, 12, 2, 15]]; J.lean = 1; J.oy = 1; }
    else if (pose === 'celebrate') { J.arms = side ? [[0, 12, -1, 7], [0, 12, 2, 7]] : [[-5, 12, -6, 7], [4, 12, 5, 7]]; J.oy = cyc < 2 ? -2 : 0; if (!side) J.legs = [[-2, -3, cyc < 2 ? 1 : 0], [2, 3, cyc < 2 ? 1 : 0]]; }
    else if (pose === 'plane') { J.arms = side ? [[0, 12, -4, 12], [0, 12, 4, 12]] : [[-5, 12, -9, 12], [4, 12, 8, 12]]; J.legs = side ? [[0, -2, 0], [0, 2, 1]] : [[-2, -2, cyc % 2], [2, 2, 1 - cyc % 2]]; J.oy = cyc % 2 ? -1 : 0; }
    else if (pose === 'knee') { J.arms = side ? [[0, 12, -1, 7], [0, 12, 2, 7]] : [[-5, 12, -6, 7], [4, 12, 5, 7]]; J.oy = 4; J.legs = side ? [[0, -3, 0], [0, 2, 0]] : [[-2, -3, 0], [2, 3, 0]]; }
    else if (pose === 'headhands') { J.arms = side ? [[0, 12, 1, 6], [0, 12, 2, 6]] : [[-5, 12, -3, 5], [4, 12, 2, 5]]; }
    else if (pose === 'sad') { J.hy = 1; J.oy = 1; J.arms = side ? [[0, 12, 1, 17], [0, 12, 2, 17]] : [[-5, 12, -4, 18], [4, 12, 3, 18]]; }
    else if (pose === 'shrug') { J.arms = side ? [[0, 12, -2, 11], [0, 12, 3, 11]] : [[-5, 12, -8, 11], [4, 12, 7, 11]]; }
    else if (pose === 'header') { J.oy = -4; J.hy = side ? 0 : 0; J.arms = side ? [[0, 12, -3, 11], [0, 12, 3, 11]] : [[-5, 12, -7, 12], [4, 12, 6, 12]]; J.legs = side ? [[0, -1, 2], [0, 1, 1]] : [[-2, -2, 2], [2, 2, 2]]; }
    else if (pose === 'reach') { J.arms = side ? [[0, 12, -1, 4], [0, 12, 2, 4]] : [[-5, 12, -5, 4], [4, 12, 4, 4]]; J.oy = -2; }
    else if (pose === 'hold') { J.arms = side ? [[0, 12, 3, 14], [0, 12, 3, 14]] : [[-5, 12, -1, 15], [4, 12, 0, 15]]; }
    else if (pose === 'throw') { J.arms = side ? [[0, 12, -2, 6], [0, 12, -1, 6]] : [[-5, 12, -2, 6], [4, 12, 1, 6]]; J.lean = -1; }
    else if (pose === 'flagup') { J.arms = side ? [[0, 12, 0, 16], [0, 12, 1, 5]] : [[-5, 12, -5, 16], [4, 12, 5, 5]]; }
    else if (pose === 'sit') { J.oy = 5; J.legs = side ? [[0, 3, 0], [0, 3, 0]] : [[-2, -2, 0], [2, 2, 0]]; }
    else if (pose === 'clap') { J.arms = side ? [[0, 12, 3, 13], [0, 12, 3, 13]] : [[-5, 12, -1, 13 + (cyc % 2)], [4, 12, 0, 13 + (cyc % 2)]]; }
    else if (pose === 'point') { J.arms = side ? [[0, 12, -1, 16], [0, 12, 5, 10]] : [[-5, 12, -5, 16], [4, 12, 8, 9]]; }
    else if (pose === 'photo') { J.oy = 5; J.arms = side ? [[0, 12, 3, 10], [0, 12, 3, 10]] : [[-5, 12, -1, 9], [4, 12, 0, 9]]; J.legs = side ? [[0, 2, 0], [0, -2, 0]] : [[-2, -3, 0], [2, 3, 0]]; }
    // movement transitions
    else if (pose === 'skid') { J.oy = 1; J.lean = -2; J.legs = side ? [[0, -1, 0, 0], [0, 5, 0, 3]] : [[-2, -4, 0, 0], [2, 4, 0, 0]]; J.arms = side ? [[0, 12, 4, 12], [0, 12, -3, 12]] : [[-5, 12, -9, 12], [4, 12, 8, 12]]; }
    else if (pose === 'plant') { J.lean = 1; J.legs = side ? [[0, -2, 0, 0], [0, 3, 1, 2]] : [[-2, -4, 0, 0], [2, 3, 1, 0]]; J.arms = side ? [[0, 12, -4, 12], [0, 12, 4, 13]] : [[-5, 12, -9, 12], [4, 12, 6, 14]]; }
    else if (pose === 'jockey' || pose === 'gkready') { const gk = pose === 'gkready'; J.oy = (gk ? 2 : 1) + (u && !gk ? 1 : 0); J.lean = 1; J.legs = side ? [[0, -3, 0, -1], [0, 3, 0, 2]] : [[-2, -4, 0, 0], [2, 4, 0, 0]]; J.arms = side ? (gk ? [[0, 12, 4, 13], [0, 12, 5, 14]] : [[0, 12, -3, 15], [0, 12, 3, 15]]) : (gk ? [[-5, 12, -9, 14], [4, 12, 8, 14]] : [[-5, 12, -8, 15], [4, 12, 7, 15]]); }
    else if (pose === 'shuffle' || pose === 'gkshuffle') { const w = cyc < 2 ? 4 : 2; J.oy = pose === 'gkshuffle' ? 2 : 1; J.legs = side ? [[0, -w + 1, cyc === 1 ? 1 : 0, 0], [0, w - 1, cyc === 3 ? 1 : 0, 1]] : [[-2, -w, cyc === 1 ? 1 : 0, 0], [2, w, cyc === 3 ? 1 : 0, 0]]; J.arms = side ? [[0, 12, -3, 14], [0, 12, 4, 14]] : [[-5, 12, -8, 14], [4, 12, 7, 14]]; }
    else if (pose === 'shield') { J.oy = 1; J.lean = -1; J.legs = side ? [[0, -3, 0, -1], [0, 2, 0, 1]] : [[-2, -4, 0, 0], [2, 4, 0, 0]]; J.arms = side ? [[0, 12, -6, 13], [0, 12, 2, 15]] : [[-5, 12, -10, 13], [4, 12, 9, 13]]; }
    else if (pose === 'kneel') { J.oy = 4; J.hy = 1; J.legs = side ? [[0, -3, 0, -1], [0, 2, 0, 2]] : [[-2, -3, 0, 0], [2, 3, 0, 0]]; J.arms = side ? [[0, 12, 3, 19], [0, 12, -1, 17]] : [[-5, 12, -4, 19], [4, 12, 3, 19]]; }
    else if (pose === 'rise') { J.oy = 2; J.lean = 1; J.legs = side ? [[0, -2, 0, -1], [0, 2, 0, 2]] : [[-2, -3, 0, 0], [2, 3, 0, 0]]; J.arms = side ? [[0, 12, 2, 17], [0, 12, 1, 17]] : [[-5, 12, -3, 17], [4, 12, 2, 17]]; }
    else if (pose === 'land') { J.oy = 1; J.legs = side ? [[0, -2, 0, -1], [0, 2, 0, 1]] : [[-2, -3, 0, 0], [2, 3, 0, 0]]; J.arms = side ? [[0, 12, -4, 13], [0, 12, 4, 13]] : [[-5, 12, -8, 13], [4, 12, 7, 13]]; }
    // tempers
    else if (pose === 'square') { J.oy = -1; J.lean = 1; J.legs = side ? [[0, -2, 0, 0], [0, 2, 0, 1]] : [[-2, -3, 0, 0], [2, 3, 0, 0]]; J.arms = side ? [[0, 12, -3, 17], [0, 12, -2, 17]] : [[-5, 12, -8, 17], [4, 12, 7, 17]]; }
    else if (pose === 'shove') { J.lean = 2; J.legs = side ? [[0, -3, 0, -1], [0, 3, 0, 2]] : [[-2, -3, 0, 0], [2, 3, 0, 0]]; J.arms = side ? [[0, 12, 6, 12], [0, 12, 7, 11]] : [[-5, 12, -3, 10], [4, 12, 2, 10]]; }
    else if (pose === 'stagger') { J.lean = -2; J.legs = side ? [[0, -4, 0, -2], [0, 1, 1, 0]] : [[-2, -4, 1, 0], [2, 3, 0, 0]]; J.arms = side ? [[0, 12, -4, 8], [0, 12, 3, 7]] : [[-5, 12, -9, 8], [4, 12, 8, 7]]; }
    else if (pose === 'argue') { J.arms = side ? [[0, 12, -4, 12], [0, 12, 5, 11 - u]] : [[-5, 12, -9, 11 + u], [4, 12, 8, 12 - u]]; J.lean = side ? 1 : 0; }
    else if (pose === 'restrain') { J.lean = 1; J.legs = side ? [[0, -3, 0, -1], [0, 1, 0, 1]] : [[-2, -3, 0, 0], [2, 3, 0, 0]]; J.arms = side ? [[0, 12, 5, 13], [0, 12, 6, 12]] : [[-5, 12, -2, 12], [4, 12, 1, 12]]; }
    else if (pose === 'helpup') { J.oy = 1; J.lean = 2; J.legs = side ? [[0, -2, 0, 0], [0, 2, 0, 1]] : [[-2, -2, 0, 0], [2, 2, 0, 0]]; J.arms = side ? [[0, 12, -2, 15], [0, 12, 5, 18]] : [[-5, 12, -5, 16], [4, 12, 3, 19]]; }
    else if (pose === 'bump') { J.lean = 2; J.arms = side ? [[0, 12, -2, 15], [0, 12, 0, 15]] : [[-5, 12, -4, 15], [4, 12, 3, 15]]; J.legs = side ? [[0, -3, 0, -1], [0, 2, 1, 1]] : [[-2, -3, 0, 0], [2, 3, 1, 0]]; }
    else if (pose === 'fooled') { J.lean = -2; J.legs = side ? [[0, 2, 0, 1], [0, -3, 1, -1]] : [[-2, 1, 0, 0], [2, -1, 1, 0]]; J.arms = side ? [[0, 12, -5, 10], [0, 12, 4, 9]] : [[-5, 12, -9, 10], [4, 12, 8, 9]]; }
    else if (pose === 'block') { J.legs = side ? [[0, -2, 0, 0], [0, 4, 2, 3]] : [[-2, -4, 0, 0], [2, 4, 1, 0]]; J.arms = side ? [[0, 12, -3, 16], [0, 12, -3, 15]] : [[-5, 12, -3, 17], [4, 12, 2, 17]]; }
    else if (pose === 'frustrate') { J.lean = -1; J.legs = side ? [[0, -1, 0, 0], [0, 4, 2, 2]] : [[-2, -2, 0, 0], [2, 4, 2, 0]]; J.arms = side ? [[0, 12, -2, 17], [0, 12, 2, 17]] : [[-5, 12, -6, 18], [4, 12, 5, 18]]; }
    else if (pose === 'hips') { J.arms = side ? [[0, 12, -3, 15], [0, 12, 3, 15]] : [[-5, 12, -8, 14], [4, 12, 7, 14]]; J.hy = 1; }
    // celebrations
    else if (pose === 'hug') { J.lean = 1; J.arms = side ? [[0, 12, 6, 12], [0, 12, 5, 13]] : [[-5, 12, -1, 12], [4, 12, 0, 13]]; J.oy = u ? -1 : 0; }
    else if (pose === 'pointup') { J.arms = side ? [[0, 12, -1, 16], [0, 12, 4, 4]] : [[-5, 12, -9, 4], [4, 12, 4, 16]]; J.oy = cyc === 1 ? -1 : 0; }
    else if (pose === 'badge') { J.arms = side ? [[0, 12, -1, 16], [0, 12, 2, 12]] : [[-5, 12, -5, 16], [4, 12, -1, 12]]; J.hy = -1; }
    else if (pose === 'calm') { J.arms = side ? [[0, 12, -4, 14], [0, 12, 4, 14]] : [[-5, 12, -10, 14], [4, 12, 9, 14]]; }
    // strikes: each kind has its own swing and follow-through
    else if (pose === 'followhi') { J.oy = -1; J.lean = -2; J.legs = [[0, -1, 0, 0], [0, 4, 7, 4]]; J.arms = side ? [[0, 12, -5, 10], [0, 12, 5, 10]] : [[-5, 12, -9, 10], [4, 12, 8, 10]]; }
    else if (pose === 'wrap') { J.lean = 1; J.legs = [[0, 0, 0, 0], [0, 3, 3, 3]]; J.arms = side ? [[0, 12, -4, 11], [0, 12, 3, 13]] : [[-5, 12, -9, 11], [4, 12, 6, 13]]; }
    else if (pose === 'chipstab') { J.lean = -2; J.legs = [[0, -1, 0, 0], [0, 3, 2, 2]]; J.arms = side ? [[0, 12, -4, 11], [0, 12, 4, 11]] : [[-5, 12, -8, 11], [4, 12, 7, 11]]; }
    else if (pose === 'volley') { J.oy = -2; J.lean = -2; J.legs = [[0, -2, 1, -1], [0, 6, 6, 4]]; J.arms = side ? [[0, 12, -5, 9], [0, 12, 4, 12]] : [[-5, 12, -9, 9], [4, 12, 7, 12]]; }
    else if (pose === 'backheel') { J.lean = 1; J.legs = [[0, 0, 0, 0], [0, -4, 3, -2]]; J.arms = side ? [[0, 12, 3, 14], [0, 12, -2, 14]] : [[-5, 12, -7, 14], [4, 12, 6, 14]]; }
    else if (pose === 'bowl') { J.lean = 2; J.oy = 1; J.legs = side ? [[0, -3, 0, -1], [0, 3, 0, 2]] : [[-2, -3, 0, 0], [2, 3, 0, 0]]; J.arms = side ? [[0, 12, -3, 13], [0, 12, 6, 18]] : [[-5, 12, -6, 14], [4, 12, 4, 19]]; }
    // skills
    else if (pose === 'stepover') { J.legs = side ? [[0, -1, 0, 0], [0, u ? 3 : -1, 2, u ? 2 : 1]] : [[-2, u ? -1 : -2, 0, 0], [2, u ? 4 : 1, 2, 0]]; J.arms = side ? [[0, 12, -4, 12], [0, 12, 4, 13]] : [[-5, 12, -9, 12], [4, 12, 8, 13]]; J.lean = u ? 1 : -1; }
    else if (pose === 'sole') { J.lean = -1; J.legs = side ? [[0, -2, 0, 0], [0, 3, 2, 2]] : [[-2, -2, 0, 0], [2, 2, 2, 0]]; J.arms = side ? [[0, 12, -4, 12], [0, 12, 4, 12]] : [[-5, 12, -9, 12], [4, 12, 8, 12]]; }
    else if (pose === 'flick') { J.legs = side ? [[0, -1, 0, 0], [0, u ? 4 : 2, 1, u ? 3 : 1]] : [[-2, -2, 0, 0], [2, u ? 5 : 1, 1, 0]]; J.arms = side ? [[0, 12, -5, 11], [0, 12, 4, 12]] : [[-5, 12, -9, 11], [4, 12, 8, 12]]; J.lean = u ? -1 : 2; }
    else if (pose === 'cruyff') { J.legs = side ? [[0, 0, 0, 0], [0, -3, 1, 1]] : [[-2, -1, 0, 0], [2, -1, 1, 0]]; J.arms = side ? [[0, 12, -5, 11], [0, 12, 5, 11]] : [[-5, 12, -9, 11], [4, 12, 8, 11]]; }
    else if (pose === 'lean') { J.lean = u ? 2 : -2; J.legs = side ? [[0, -3, 0, -1], [0, 3, 0, 2]] : [[-2, -4, 0, 0], [2, 4, 0, 0]]; J.arms = side ? [[0, 12, -5, 12], [0, 12, 5, 12]] : [[-5, 12, -10, 12], [4, 12, 9, 12]]; }
    // town life (civilians): phone, stretch, carry a tray, wave, talk with the hands, curl a weight, sweep
    else if (pose === 'phone') { J.arms = side ? [[0, 12, -1, 16], [0, 12, 3, 10]] : [[-5, 12, -5, 16], [4, 12, 1, 10]]; J.hy = 1; }
    else if (pose === 'stretch') { J.arms = side ? [[0, 12, u ? 1 : -1, 4], [0, 12, u ? 2 : 0, 4]] : [[-5, 12, u ? -3 : -7, 4], [4, 12, u ? 6 : 2, 4]]; J.lean = side ? (u ? 1 : -1) : 0; }
    else if (pose === 'carry') { J.arms = side ? [[0, 12, 4, 13], [0, 12, 5, 13]] : [[-5, 12, -3, 13], [4, 12, 3, 13]]; }
    else if (pose === 'wave') { J.arms = side ? [[0, 12, -1, 16], [0, 12, 3 + u, 4]] : [[-5, 12, -5, 16], [4, 12, 6 + u, 5]]; }
    else if (pose === 'talk') { J.arms = side ? [[0, 12, -2, 15], [0, 12, 4, 12 + u]] : [[-5, 12, -7, 14 + u], [4, 12, 6, 15 - u]]; }
    else if (pose === 'curl') { J.arms = side ? [[0, 12, 1, u ? 11 : 16], [0, 12, 2, u ? 11 : 16]] : [[-5, 12, -5, u ? 11 : 16], [4, 12, 4, u ? 11 : 16]]; }
    else if (pose === 'sweep') { J.lean = 1; J.arms = side ? [[0, 12, 3 + u, 15], [0, 12, 5 + u, 17]] : [[-5, 12, -3 + u, 16], [4, 12, 2 + u, 17]]; }
    else if (pose === 'idle') { J.oy = 0; }
    return J;
  }

  function hairPx(g, P, view, hy) {
    const st = P.hair % 18, c = P.hc, d = shade(c, -0.3), l = shade(c, 0.28);
    if (st === 6) { if (view !== 'E') put(g, view === 'S' ? -1 : 0, hy, shade(P.skin, 0.35)); return; }
    const E = view === 'E', N = view === 'N';
    const x0 = E ? -2 : -3, x1 = E ? 3 : 2, w = x1 - x0 + 1;
    const tex = (x, y) => (st === 2 || st === 13) ? ((x + y) % 2 ? d : c) : st === 11 ? (x % 2 ? d : c) : st === 12 ? (y % 2 ? d : c) : st === 17 ? ((x + y * 2) % 3 ? c : l) : c;
    const R = (x, y, ww, hh) => { for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) put(g, x + i, y + j, tex(x + i, y + j)); };
    if (st === 4) { // afro
      R(x0 - 1, hy - 3, w + 2, 2); R(x0 - 2, hy - 1, w + 4, 3); R(x0 - 2, hy + 2, 2, 3); R(x1 + 1, hy + 2, 2, 3); if (N) R(x0, hy + 2, w, 3); else if (E) R(x0, hy + 2, 2, 3);
      return;
    }
    if (st === 5) { // mohawk
      if (E) R(x0 + 1, hy - 2, w - 2, 2); else R(-1, hy - 3, 2, 3);
      put(g, x0, hy + 1, shade(P.skin, -0.18)); put(g, x1, hy + 1, shade(P.skin, -0.18));
      return;
    }
    if (st === 0) { // buzz
      const bz = shade(c, 0.12); for (let i = x0; i <= x1; i++) put(g, i, hy, bz); put(g, x0, hy + 1, bz); put(g, x1, hy + 1, bz); if (N) rect(g, x0, hy + 1, w, 2, bz);
      return;
    }
    // the cap of hair
    const tall = st === 2 || st === 13 ? 2 : st === 15 ? 1 : 1;
    R(x0 + 1, hy - tall, w - 2, tall); R(x0, hy, w, 1);
    if (st === 2 || st === 13) { for (let i = x0 + 1; i < x1; i += 2) put(g, i, hy - tall - 1, c); }
    if (st === 15) put(g, x0 + 2, hy - 1, l);
    // sides / back
    const len = { 1: 1, 2: 2, 3: 2, 7: 2, 8: 6, 9: 8, 10: 2, 11: 7, 12: 3, 13: 7, 14: 2, 15: 1, 16: 2, 17: 6 }[st] || 1;
    if (N) { R(x0, hy + 1, w, Math.min(4, len + 1)); if (len > 3) R(x0 - 1, hy + 2, w + 2, len - 1); }
    else if (E) { R(x0, hy + 1, 2, Math.min(4, len + 1)); if (len > 3) R(x0 - 1, hy + 2, 2, len - 1); }
    else { R(x0, hy + 1, 1, Math.min(3, len)); R(x1, hy + 1, 1, Math.min(3, len)); if (len > 3) { R(x0 - 1, hy + 2, 1, len - 1); R(x1 + 1, hy + 2, 1, len - 1); } }
    if (st === 11 && !E) { for (let i = x0 - 1; i <= x1 + 1; i += 2) put(g, i, hy + len + 1, d); }
    // fringes
    if (view === 'S' && (st === 16 || st === 7)) { if (st === 16) { for (let i = x0; i <= x1; i += 2) put(g, i, hy + 1, c); } else { put(g, x0, hy + 1, c); put(g, x0 + 1, hy + 1, c); } }
    if (E && (st === 16)) put(g, x1, hy + 1, c);
    // tails, buns, mullets, braids
    if (st === 3) { if (N) rect(g, -1, hy + 4, 2, 5, c); else if (E) rect(g, x0 - 1, hy + 2, 1, 5, c); }
    if (st === 10) { if (E) rect(g, x0, hy - 2, 2, 2, d); else rect(g, -1, hy - 2, 2, 2, d); }
    if (st === 14) { if (N) rect(g, x0, hy + 4, w, 3, c); else if (E) rect(g, x0 - 1, hy + 2, 2, 5, c); }
    if (st === 12) { if (N) { rect(g, -2, hy + 4, 1, 6, d); rect(g, 1, hy + 4, 1, 6, d); } else if (E) rect(g, x0 - 1, hy + 2, 1, 6, d); }
  }

  /** Draw one figure into a grid. P: look and kit. */
  function figure(P, pose, fr, view) {
    const g = grid(), J = joints(pose, fr, view, P.style), E = view === 'E', N = view === 'N';
    const B = P.build ? 1 : 0, oy = J.oy, kit = P.kit;
    const skin = P.skin, sockC = kit.socks, bootC = P.boot || '#151515';
    const sleeve = kit.pat === 4 ? kit.sec : kit.shirt, longSleeve = !!P.longSleeve;
    const armC = (i, n) => i === n ? (P.glove || skin) : i < 2 || longSleeve ? sleeve : skin;
    // legs (back one first in side view)
    J.legs.forEach(([hx, fx, lift, kx], k) => {
      const top = 19 + oy, foot = 22 + Math.min(oy, 2) - lift, back = E && k === 0;
      const lc = P.legs || sockC, sc = back ? shade(lc, -0.25) : lc, sk = P.legs ? sc : back ? shade(skin, -0.2) : skin;
      // thigh to the knee, shin to the foot: a lifted foot bends the knee
      const ky = Math.min(foot, top + (lift >= 2 ? 1 : 2)), kxx = hx + (kx != null ? kx : Math.round((fx - hx) / 2));
      const col = (i, n, first) => first && i === 0 ? sk : sc;
      const seg = (x0, y0, x1, y1, first) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n, c = col(i, n, first); put(g, x, y, c); if (!E) put(g, x - 1, y, c); } };
      seg(hx, top, kxx, ky, true); seg(kxx, ky, fx, foot, false);
      const bc = back ? shade(bootC, -0.2) : bootC;
      if (E && lift >= 3 && fx < 0) rect(g, fx - 1, foot, 2, 2, bc); // heel kicked up behind: sole to the sky
      else rect(g, fx - (E ? 0 : 1), foot + 1, E ? 3 : 2, 2, bc);
    });
    // back arm in side view
    if (E) { const [sx, sy, hx2, hy2] = J.arms[0]; line(g, sx - 1 + J.lean, sy + oy, hx2 - 1 + J.lean, hy2 + oy, (i, n) => shade(armC(i, n), -0.25)); }
    // shorts (or trousers, or a skirt)
    rect(g, E ? -2 : -3, 17 + oy, E ? 5 : 6, 2, P.legs || kit.shorts);
    if (P.skirt) { rect(g, E ? -3 : -4, 17 + oy, E ? 6 : 8, 3, P.skirt); rect(g, E ? -3 : -4, 20 + oy, E ? 6 : 8, 1, shade(P.skirt, -0.2)); }
    if (!E) put(g, -1, 18 + oy, shade(kit.shorts, -0.2));
    // torso
    const tx0 = E ? -2 + J.lean : -4 - B, tw2 = E ? 5 + B : 8 + 2 * B;
    for (let y = 11; y <= 16; y++) for (let i = 0; i < tw2; i++) {
      const x = tx0 + i; let c = kit.shirt;
      if (kit.pat === 1 && (x % 2 === 0)) c = kit.sec;
      else if (kit.pat === 2 && (y === 12 || y === 14)) c = kit.sec;
      else if (kit.pat === 3 && (x - (y - 11)) === (E ? 0 : -2)) c = kit.sec;
      put(g, x, y + oy, c);
    }
    if (!E && !N) { put(g, -1, 11 + oy, kit.sec); put(g, 0, 11 + oy, kit.sec); put(g, 2 + B, 12 + oy, kit.sec); }
    if (N && P.num != null) { // the number on the back
      const ds = DIG(P.num), x0 = ds.length > 1 ? -3 : -1;
      ds.forEach((dg, di) => { for (let r = 0; r < 5; r++) for (let b = 0; b < 3; b++) if (dg[r] & (4 >> b)) put(g, x0 + di * 4 + b, 12 + r + oy, kit.num); });
    }
    if (E && P.num != null) put(g, J.lean, 13 + oy, kit.num);
    // front arm(s)
    const arms = E ? [J.arms[1]] : J.arms;
    arms.forEach(([sx, sy, hx2, hy2], k) => {
      const shx = E ? sx + J.lean : sx + (k === 0 ? -B : B), hhx = E ? hx2 + J.lean : hx2 + (k === 0 ? -B : B);
      line(g, shx, sy + oy, hhx, hy2 + oy, armC);
      if (P.cap && (E || k === (N ? 1 : 0))) put(g, shx, sy + 1 + oy, '#ffd23f');
    });
    // head
    const hy = 5 + oy + J.hy, hx0 = E ? -2 + J.lean : -3;
    rect(g, hx0, hy, 6, 6, skin);
    rect(g, E ? hx0 + 1 : -1, hy + 6, 2, 1, shade(skin, -0.15));
    if (view === 'S') { put(g, -2, hy + 3, '#1a1a1a'); put(g, 1, hy + 3, '#1a1a1a'); put(g, -1, hy + 5, shade(skin, -0.3)); put(g, 0, hy + 5, shade(skin, -0.3)); }
    if (E) { put(g, hx0 + 4, hy + 3, '#1a1a1a'); put(g, hx0 + 6, hy + 4, skin); put(g, hx0 + 1, hy + 3, shade(skin, -0.2)); }
    if (P.beard && !N) {
      const bc = P.beard === 1 ? shade(skin, -0.32) : P.hc;
      if (P.beard === 3) { if (E) put(g, hx0 + 4, hy + 5, bc); else { put(g, -1, hy + 5, bc); put(g, 0, hy + 5, bc); } }
      else if (E) { rect(g, hx0 + 2, hy + 4, 4, 2, bc); put(g, hx0 + 4, hy + 4, skin); }
      else { rect(g, -3, hy + 4, 6, 2, bc); put(g, -1, hy + 4, skin); put(g, 0, hy + 4, skin); if (P.beard === 1) { put(g, -2, hy + 4, skin); put(g, 1, hy + 4, skin); } }
    }
    if (E) { const save = P.hair; hairPx(g, P, 'E', hy); P.hair = save; }
    else hairPx(g, P, view, hy);
    // hats, aprons and things in the hand
    if (P.hat) { const hc2 = P.hat; rect(g, hx0, hy - 1, 6, 2, hc2); if (view === 'S') rect(g, hx0, hy + 1, 6, 1, shade(hc2, -0.25)); else if (E) rect(g, hx0 + 4, hy + 1, 3, 1, shade(hc2, -0.25)); }
    if (P.apron && !N) rect(g, E ? -1 + J.lean : -3, 13 + oy, E ? 3 : 6, 6, P.apron);
    const hand = () => { const a = E ? J.arms[1] : J.arms[1]; return [(E ? a[2] + J.lean : a[2] + B), a[3] + oy]; };
    if (P.prop === 'phone' || pose === 'phone') { const [x, y] = hand(); rect(g, x - 1, y - 1, 2, 3, '#1b1d22'); if (!N) put(g, x - 1, y - 1, '#7fd1ff'); }
    if (P.prop === 'cup') { const [x, y] = hand(); rect(g, x, y - 2, 2, 2, '#f4f1ea'); put(g, x, y - 2, '#7a4a2a'); }
    if (P.prop === 'bag') { const [x, y] = hand(); rect(g, x - 1, y + 1, 3, 3, P.bagC || '#d9534f'); put(g, x, y, '#ddd'); }
    if (P.prop === 'tray' || pose === 'carry') { const [x, y] = hand(); rect(g, x - 2, y - 1, 5, 1, '#d9d9d9'); put(g, x - 1, y - 2, '#e2c541'); put(g, x + 1, y - 2, '#d9534f'); }
    if (P.prop === 'dumbbell' || pose === 'curl') { [J.arms[0], J.arms[1]].forEach(a => { if (E && a === J.arms[0]) return; rect(g, a[2] - 1 + (E ? J.lean : 0), a[3] + oy, 3, 1, '#333'); }); }
    if (P.prop === 'broom' || pose === 'sweep') { const [x, y] = hand(); line(g, x, y - 4, x + 2, y + 6, () => '#8a6a3a'); rect(g, x + 1, y + 6, 4, 2, '#c9a24a'); }
    if (P.prop === 'flag') { const [, , fx, fy] = J.arms[1]; rect(g, fx + 1, fy + oy - 3, 3, 2, P.flagC || '#f2d024'); put(g, fx, fy + oy - 2, '#ddd'); }
    if (P.prop === 'camera') { rect(g, -2, 9 + oy, 4, 3, '#222'); put(g, 0, 10 + oy, '#7aa7ff'); }
    if (P.prop === 'bib') { for (let y = 11; y <= 15; y++) for (let i = tx0; i < tx0 + tw2; i++) if ((i + y) % 3 === 0) put(g, i, y + oy, P.bibC || '#ff8a1e'); }
    return g;
  }
  function spriteFor(P, pose, fr, view) {
    const k = P.key + '|' + pose + '|' + fr + '|' + view;
    let c = cache.get(k);
    if (!c) { c = toCanvas(figure(P, pose, fr, view)); cache.set(k, c); if (cache.size > 6000) cache.clear(); }
    return c;
  }

  // ---------- appearance per player ----------
  function lookP(p, K) {
    const L = p.look || {}, side = p.side, kit = p.gk ? K.gk[side] : K.kit[side];
    const boot = Art.BOOTS[(+L.boots || 0) % Art.BOOTS.length][1];
    return { key: p.id + (p.captain ? 'c' : '') + (p.gk ? 'g' : '') + side, skin: Art.SKIN[(L.skin || 0) % 6], hair: L.hair || 0, hc: Art.HAIRC[(L.hairColor || 0) % Art.HAIRC.length], beard: L.beard || 0,
      build: L.build || 0, kit, boot, num: p.num, cap: p.captain, longSleeve: p.gk, glove: p.gk ? '#f4f4f4' : null, style: Math.floor(PE.hash(p.id + 'sty') * 4) };
  }
  function staffP(id, kit, extra) {
    const h = k => PE.hash(id + k);
    return Object.assign({ key: id, skin: Art.SKIN[Math.floor(h('s') * 6)], hair: [1, 7, 15, 0, 6, 16][Math.floor(h('h') * 6)], hc: Art.HAIRC[Math.floor(h('c') * 6)], beard: h('b') < 0.3 ? 1 : 0, build: h('u') < 0.4 ? 1 : 0, kit, boot: '#151515', num: null }, extra || {});
  }

  // ---------- the stadium ----------
  function buildStadium(prep, K, rnd) {
    const H = prep.H, A = prep.A, seed = PE.hash(H.id + 'stadium');
    const cv = document.createElement('canvas'); cv.width = WW; cv.height = WH;
    const c = cv.getContext('2d');
    const W = (prep.info.W && prep.info.W.k) || 'clear';
    const small = (prep.info.CR ? prep.info.CR.n : 20000) < 12000 || prep.info.kind === 'youth' || prep.info.kind === 'friendly';
    // surroundings
    c.fillStyle = '#2b2f38'; c.fillRect(0, 0, WW, WH);
    // grass and mowing
    const g1 = W === 'snow' ? '#cfd8d3' : W === 'rain' || W === 'storm' ? '#2f7d3a' : W === 'heat' ? '#4a9a3c' : '#3a8f40';
    const g2 = W === 'snow' ? '#e2e9e4' : shade(g1, 0.1);
    const pat = Math.floor(seed * 3);
    c.fillStyle = g1; c.fillRect(wx(-4.6), wy(-3.4), (LEN + 9.2) * PPM, (WID + 6.8) * PPM);
    c.fillStyle = g2;
    for (let i = 0; i < 20; i++) {
      if (pat === 1) { for (let j = 0; j < 13; j++) if ((i + j) % 2 === 0) c.fillRect(wx(i * 5.25), wy(j * 5.23), Math.ceil(5.25 * PPM), Math.ceil(5.23 * PPM)); }
      else if (pat === 0 ? i % 2 === 0 : Math.floor(i / 2) % 2 === 0) c.fillRect(wx(i * 5.25), wy(-3.4), Math.ceil(5.25 * PPM), (WID + 6.8) * PPM);
    }
    // grass texture and weather marks
    for (let i = 0; i < 2600; i++) { const x = rnd() * (LEN + 9) - 4.5, y = rnd() * (WID + 6.6) - 3.3; c.fillStyle = W === 'snow' ? (rnd() < 0.5 ? '#ffffff' : '#b9c6c0') : rnd() < 0.5 ? shade(g1, -0.12) : shade(g1, 0.16); c.fillRect(wx(x), wy(y), 1, 1); }
    if (W === 'rain' || W === 'storm') for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(160,200,230,.18)'; c.fillRect(wx(rnd() * LEN), wy(rnd() * WID), 6 + rnd() * 10, 2); }
    // worn goalmouths
    [0, LEN].forEach(x => { c.fillStyle = W === 'snow' ? 'rgba(120,110,90,.25)' : 'rgba(120,96,52,.35)'; c.fillRect(wx(x === 0 ? 0 : x - 5), wy(CY - 4), 5 * PPM, 8 * PPM); });
    // lines
    c.fillStyle = W === 'snow' ? '#e0592f' : '#f4f6f0';
    const L = (x, y, w, h) => c.fillRect(wx(x), wy(y), Math.max(1, Math.round(w * PPM)), Math.max(1, Math.round(h * PPM)));
    L(0, 0, LEN, 0.13); L(0, WID - 0.13, LEN, 0.13); L(0, 0, 0.13, WID); L(LEN - 0.13, 0, 0.13, WID); L(LEN / 2 - 0.06, 0, 0.13, WID);
    [[0, 1], [LEN, -1]].forEach(([gx, d]) => {
      const bx = d > 0 ? gx : gx - 16.5, sx = d > 0 ? gx : gx - 5.5;
      L(bx, CY - 20.16, 16.5, 0.13); L(bx, CY + 20.16 - 0.13, 16.5, 0.13); L(gx + d * 16.5 - (d > 0 ? 0 : 0.13), CY - 20.16, 0.13, 40.32);
      L(sx, CY - 9.16, 5.5, 0.13); L(sx, CY + 9.16 - 0.13, 5.5, 0.13); L(gx + d * 5.5 - (d > 0 ? 0 : 0.13), CY - 9.16, 0.13, 18.32);
      L(gx + d * 11 - 0.12, CY - 0.12, 0.25, 0.25);
      // the arc
      for (let a = -0.93; a <= 0.93; a += 0.02) { const x = gx + d * (11 + Math.cos(a) * 9.15), y = CY + Math.sin(a) * 9.15; if ((x - gx) * d > 16.5) c.fillRect(wx(x), wy(y), 1, 1); }
    });
    for (let a = 0; a < Math.PI * 2; a += 0.01) c.fillRect(wx(LEN / 2 + Math.cos(a) * 9.15), wy(CY + Math.sin(a) * 9.15), 1, 1);
    L(LEN / 2 - 0.15, CY - 0.15, 0.3, 0.3);
    [[0, 0], [LEN, 0], [0, WID], [LEN, WID]].forEach(([x, y]) => { for (let a = 0; a < Math.PI / 2; a += 0.08) c.fillRect(wx(x + (x ? -1 : 1) * Math.cos(a)), wy(y + (y ? -1 : 1) * Math.sin(a)), 1, 1); });
    // technical areas and the fourth official
    c.fillStyle = 'rgba(255,255,255,.7)';
    [-1, 1].forEach(s => { const x0 = LEN / 2 + s * 6.5, x1 = LEN / 2 + s * 17.5; for (let x = Math.min(x0, x1); x < Math.max(x0, x1); x += 0.6) { c.fillRect(wx(x), wy(WID + 0.7), 2, 1); c.fillRect(wx(x), wy(WID + 2.4), 2, 1); } for (let y = WID + 0.7; y < WID + 2.4; y += 0.6) { c.fillRect(wx(x0), wy(y), 1, 2); c.fillRect(wx(x1), wy(y), 1, 2); } });
    // goal nets (the part on the ground)
    [0, LEN].forEach(gx => {
      const d = gx ? 1 : -1, x0 = wx(gx), x1 = wx(gx + d * 2);
      c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(Math.min(x0, x1), wy(CY - POST), Math.abs(x1 - x0), POST * 2 * PPM);
    });
    // advertising boards
    const brands = (Data.BRANDS || []).map(b => b.name).filter(Boolean);
    const pal = [[H.col[0], '#ffffff'], ['#101624', '#f2d024'], ['#ffffff', '#101624'], [A.col[0], '#ffffff'], ['#0b3d91', '#ffffff'], ['#c8102e', '#ffffff'], ['#1b1b1b', '#9be22d']];
    function board(x, y, w, h, vert, k) {
      const [bg, fg] = pal[k % pal.length]; const nm = brands.length ? brands[(k * 7 + Math.floor(seed * 50)) % brands.length] : 'PITCH & FAME';
      c.fillStyle = bg; c.fillRect(x, y, w, h); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x, y + h - 1, w, 1); c.fillRect(x + w - 1, y, 1, h);
      if (!vert) { const t = nm.length * 4 > w - 4 ? nm.split(' ')[0] : nm; text(c, t, x + Math.max(2, (w - tw(t)) / 2), y + Math.max(0, (h - 5) / 2), fg, 1, null); }
      else { c.fillStyle = fg; for (let yy = y + 3; yy < y + h - 3; yy += 6) c.fillRect(x + 2, yy, w - 4, 3); }
    }
    const bw = 10 * PPM;
    let k = 0;
    for (let x = -4.4; x < LEN + 4.4; x += 10) { const w = Math.min(bw, wx(LEN + 4.4) - wx(x)); board(wx(x), wy(-3.3), w, 7, false, k++); }
    for (let x = -4.4; x < LEN + 4.4; x += 10) { if (Math.abs(x + 5 - LEN / 2) < 19) { k++; continue; } const w = Math.min(bw, wx(LEN + 4.4) - wx(x)); board(wx(x), wy(WID + 2.6), w, 7, false, k++); }
    for (let y = -3.3; y < WID + 3.3; y += 8) { const h = Math.min(8 * PPM, wy(WID + 3.4) - wy(y)); board(wx(-4.4), wy(y), 6, h, true, k++); board(wx(LEN + 3.65), wy(y), 6, h, true, k++); }
    // stands: seats in rows (fans are drawn on the crowd layers)
    const seat = small ? '#5a6170' : pal[Math.floor(seed * 4) % 3 === 0 ? 0 : 1][0];
    const seatA = shade(seat, -0.35), seatB = shade(seat, -0.15);
    const standRect = (x, y, w, h) => { for (let yy = y; yy < y + h; yy += 3) { c.fillStyle = seatA; c.fillRect(x, yy, w, 1); c.fillStyle = seatB; c.fillRect(x, yy + 1, w, 2); } };
    const stands = [[0, 0, WW, wy(-4.2)], [0, wy(WID + 4.2), WW, WH - wy(WID + 4.2)], [0, wy(-4.2), wx(-5), wy(WID + 4.2) - wy(-4.2)], [wx(LEN + 5), wy(-4.2), WW - wx(LEN + 5), wy(WID + 4.2) - wy(-4.2)]];
    stands.forEach(s => standRect(...s));
    if (small) { c.fillStyle = '#2b2f38'; c.fillRect(0, wy(WID + 7.5), WW, WH); c.fillRect(0, 0, WW, wy(-7.5)); c.fillStyle = '#3d6b35'; c.fillRect(0, 0, WW, wy(-8)); c.fillRect(0, wy(WID + 8), WW, WH); }
    // roof edges
    c.fillStyle = '#1a1d24'; c.fillRect(0, 0, WW, 6); c.fillRect(0, WH - 6, WW, 6); c.fillStyle = shade(H.col[0], -0.2); c.fillRect(0, 6, WW, 2); c.fillRect(0, WH - 8, WW, 2);
    // dugouts and the tunnel in the main stand
    [-1, 1].forEach(s => {
      const x0 = wx(LEN / 2 + s * 7 - (s < 0 ? 10 : 0)), w = 10 * PPM, y0 = wy(WID + 3.6), h = 2 * PPM;
      c.fillStyle = '#1c2330'; c.fillRect(x0, y0, w, h);
      c.fillStyle = s < 0 ? shade(H.col[0], -0.2) : shade(A.col[0], -0.2); for (let i = 3; i < w - 3; i += 4) c.fillRect(x0 + i, y0 + 8, 3, 4);
      c.fillStyle = 'rgba(170,200,230,.45)'; c.fillRect(x0, y0, w, 5); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(x0, y0, w, 1);
      text(c, s < 0 ? code3(H.short || H.name) : code3(A.short || A.name), x0 + 3, y0 + 1, '#fff', 1, null);
    });
    const tx0 = wx(LEN / 2 - 2.2), tw0 = 4.4 * PPM;
    const grd = c.createLinearGradient(0, wy(WID + 3.3), 0, WH); grd.addColorStop(0, '#05070b'); grd.addColorStop(1, '#151a24');
    c.fillStyle = grd; c.fillRect(tx0, wy(WID + 3.3), tw0, WH - wy(WID + 3.3));
    for (let i = 0; i < tw0; i += 4) { c.fillStyle = i % 8 ? H.col[0] : (H.col[1] || '#fff'); c.fillRect(tx0 + i, wy(WID + 3.3), 4, 3); }
    c.fillStyle = '#d9dde6'; c.fillRect(wx(LEN / 2 - 0.6), wy(WID + 1.2), 1.2 * PPM, 0.7 * PPM); // the fourth official's table
    // floodlight towers
    [[-MX + 2, -MY + 1.4], [LEN + MX - 5.5, -MY + 1.4], [-MX + 2, WID + MY - 2.6], [LEN + MX - 5.5, WID + MY - 2.6]].forEach(([x, y]) => {
      c.fillStyle = '#5b6170'; c.fillRect(wx(x) + 13, wy(y) + 10, 3, 12);
      c.fillStyle = '#2c313c'; c.fillRect(wx(x), wy(y), 30, 11);
      for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { c.fillStyle = prep.night ? '#fffbe0' : '#c9ccd4'; c.fillRect(wx(x) + 2 + i * 5, wy(y) + 2 + j * 5, 3, 3); }
    });
    // stadium name across the far stand roof
    const sname = (S.clubs[H.id] && S.clubs[H.id].stadium && S.clubs[H.id].stadium.name) || (prep.info.venue || '');
    if (sname) { c.fillStyle = '#1a1d24'; c.fillRect(WW / 2 - tw(sname) / 2 - 4, 1, tw(sname) + 8, 9); text(c, sname, WW / 2 - tw(sname) / 2, 3, '#f1c84b', 1, null); }
    return cv;
  }

  /** Crowd layers: 0 and 1 idle shuffles, 2 home fans up, 3 away fans up. */
  function buildCrowd(prep, K, rnd) {
    const H = prep.H, A = prep.A;
    const fill = clamp(prep.info.CR ? prep.info.CR.n / Math.max(1000, H.cap || 30000) : 0.7, 0.08, 1);
    const small = (prep.info.CR ? prep.info.CR.n : 20000) < 12000 || prep.info.kind === 'youth' || prep.info.kind === 'friendly';
    const fans = [];
    const zone = (x0, y0, x1, y1, away) => {
      for (let y = y0; y < y1 - 2; y += 3) for (let x = x0; x < x1 - 1; x += 3) {
        if (rnd() > fill) continue;
        const col = away ? (rnd() < 0.55 ? A.col[0] : rnd() < 0.5 ? (A.col[1] || '#fff') : '#2a2d35') : (rnd() < 0.5 ? H.col[0] : rnd() < 0.35 ? (H.col[1] || '#fff') : ['#2a2d35', '#4b5263', '#d7d9de', '#6b4423'][Math.floor(rnd() * 4)]);
        fans.push({ x: x + (Math.floor(y / 3) % 2), y, col, skin: Art.SKIN[Math.floor(rnd() * 6)], away, arm: rnd() < 0.12, scarf: rnd() < 0.08 });
      }
    };
    const top = small ? wy(-7.5) : 8, bot = small ? wy(WID + 7.5) : WH - 8;
    zone(0, top, WW, wy(-4.2), false);
    zone(0, wy(WID + 4.2), wx(LEN / 2 - 2.4), bot, false); zone(wx(LEN / 2 + 2.4), wy(WID + 4.2), WW, bot, false);
    if (!small) { zone(0, wy(-4.2), wx(-5), wy(WID + 4.2), false); const mid = wy(CY + 4); zone(wx(LEN + 5), wy(-4.2), WW, mid, true); zone(wx(LEN + 5), mid, WW, wy(WID + 4.2), false); }
    // the dugouts are not seats
    const dug = f => f.y > wy(WID + 3.4) && f.y < wy(WID + 5.8) && Math.abs(f.x - wx(LEN / 2)) < 17.5 * PPM;
    const list = fans.filter(f => !dug(f));
    return [0, 1, 2, 3].map(fr => {
      const cv = document.createElement('canvas'); cv.width = WW; cv.height = WH; const c = cv.getContext('2d');
      list.forEach((f, i) => {
        const up = (fr === 2 && !f.away && (i % 5 < 3)) || (fr === 3 && f.away && (i % 5 < 3)) || (fr === 1 && i % 9 === 0) ? 1 : 0;
        const armUp = f.arm && (fr === 1 || fr >= 2) || (fr === 2 && !f.away && i % 3 === 0) || (fr === 3 && f.away && i % 3 === 0);
        c.fillStyle = f.col; c.fillRect(f.x, f.y + 1 - up, 2, 2);
        c.fillStyle = f.skin; c.fillRect(f.x, f.y - up, 2, 1);
        if (armUp) { c.fillStyle = f.scarf ? (f.away ? A.col[1] || '#fff' : H.col[1] || '#fff') : f.skin; c.fillRect(f.x + (i % 2 ? 2 : -1), f.y - 1 - up, 1, 2); }
      });
      // flags and banners in the home end
      if (!small) for (let i = 0; i < 8; i++) { const x = 30 + (i * 137) % (WW - 60); c.fillStyle = i % 2 ? H.col[0] : (H.col[1] || '#fff'); c.fillRect(x + (fr % 2), 10 + (i % 3) * 4, 10, 6); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x + (fr % 2), 15 + (i % 3) * 4, 10, 1); }
      return cv;
    });
  }

  // ---------- referees ----------
  const REF_NAMES = ['Anton Brehme', 'Luca Ferrandi', 'Paul Ashworth', 'Javier Solano', 'Henrik Dahl', 'Marc Delorme', 'Tomas Vranek', 'Rui Calado', 'Sam Okoro', 'Dmitri Lenko', 'Kees van Aart', 'Owen Pryce', 'Mateo Ibarra', 'Jonas Feld'];
  /** The referee for a fixture: a name and a personality that sets how quickly he books players. */
  function referee(f) {
    const h = PE.hash(f.id + 'ref'), t = PE.hash(f.id + 'rs');
    const kind = t < 0.3 ? 'lenient' : t < 0.75 ? 'fair' : 'strict';
    return { name: REF_NAMES[Math.floor(h * REF_NAMES.length)], kind, strict: { lenient: 0.82, fair: 1, strict: 1.2 }[kind] };
  }
  const settings = () => { S.settings = S.settings || {}; return S.settings; };

  // ---------- the team talk ----------
  function talk(prep) {
    const u = S.user, mine = prep.H.xi.concat(prep.H.bench).some(c => c.user) ? prep.H : prep.A, opp = mine === prep.H ? prep.A : prep.H;
    const ot = opp.tac || {}, tac = mine.tac || {};
    const best = opp.xi.slice().sort((a, b) => (b.ca || 0) - (a.ca || 0))[0];
    const L = [];
    L.push(`${opp.short || opp.name} ${ot.press === 'High' ? 'will press us high. Move it quickly.' : ot.line === 'Deep' ? 'will sit deep. Be patient and stretch them.' : ot.tempo === 'Fast' ? 'break fast. Stay switched on.' : 'like the ball. Make them run.'}`);
    L.push(`${mine.form}. Pressing ${(tac.press || 'mid').toLowerCase()}, line ${(tac.line || 'mid').toLowerCase()}, tempo ${(tac.tempo || 'normal').toLowerCase()}.`);
    if (best) L.push(`Watch ${best.name}. Don't give him a yard.`);
    if (prep.sel.role === 'start') L.push(`${u.fn}, you start${prep.sel.slotPos ? ' at ' + prep.sel.slotPos : ''}. ${prep.sel.why || 'Show me why.'}`);
    else if (prep.sel.role === 'bench') L.push(`${u.fn}, you're on the bench. Stay warm, be ready.`);
    if (prep.info.derby) L.push(`It's a derby. Win your duels, keep your head.`);
    if (prep.info.knockout) L.push(`Knockout football. There's no second chance.`);
    return L;
  }

  // ---------- open / close ----------
  /** Open a playable match. prep: Time.prepare(f). opts: { subMin }. onEnd(record) when the final whistle is confirmed. */
  function open(prep, opts, onEnd) {
    close();
    opts = opts || {};
    const st = settings();
    const ref = referee(prep.f);
    const role = prep.sel.role;
    const m = PE.create(prep.H, prep.A, prep.info, { minutes: st.matchMin || T.matchRealMinutes, weather: prep.info.W, night: prep.night, sound: sfx, subMin: role === 'bench' ? (opts.subMin || 0) : 0, strict: ref.strict, refName: ref.name, assist: st.assist !== false, beef: typeof Beefs !== 'undefined' ? Beefs.matchIds() : {} });
    const K = kits(prep.H, prep.A);
    const rnd = lcg(PE.hash(prep.f.id + 'view'));
    const root = document.createElement('div');
    root.id = 'pv'; root.className = 'pv';
    root.innerHTML = `<canvas class="pv-cv"></canvas>
      <div class="pv-top"><button data-pv="pause" title="Pause (Esc)">II</button><button data-pv="speed" hidden>1x</button><button data-pv="skip" hidden>Skip</button><button data-pv="rep" hidden>Skip replay</button><button data-pv="intro">Skip intro</button><button data-pv="fs" title="Full screen (F)">Full screen</button><button data-pv="cam" title="Camera closer or wider">Zoom</button></div>
      <div class="pv-touch" hidden><div class="pv-zone"></div><div class="pv-stick" hidden><div class="pv-knob"></div></div>
        <div class="pv-btns"><button data-k="switch">SWITCH</button><button data-k="sprint">SPRINT</button><button data-k="tackle">TACKLE</button><button data-k="through">THRU</button><button data-k="pass">PASS</button><button data-k="shoot" class="big">SHOOT</button><button data-k="skill">SKILL</button><button data-k="dive">DIVE</button><button data-k="foul">FOUL</button></div></div>
      <div class="pv-panel" hidden></div>`;
    document.body.appendChild(root);
    const cv = root.querySelector('canvas');
    V = { m, prep, onEnd, ref, K, rnd, root, cv, ctx: cv.getContext('2d'), scene: 'room', t: 0, sceneT: 0, fade: 0, cam: { x: LEN / 2, y: WID + 2 }, acc: 0,
      speed: role === 'bench' ? 2 : 1, paused: false, panel: null, keys: new Set(), stick: { x: 0, y: 0, on: false }, once: {}, shootHeld: false, chargeT: 0, shotRelease: null, sprintHeld: false,
      excite: { side: -1, t: 0 }, evN: 0, lastShot: null, wasUser: !!m.user, flashes: [], parts: [], ambT: 0, talk: talk(prep), mgrSay: [null, null], subMin: opts.subMin || 0,
      dust: [], shake: 0, hitstop: 0, trail: [], net: null, rec: [], recT: 0, replay: null, repAt: 0, repGoalT: 0, ballRot: 0, bz: 0, squash: 0,
      refPos: { x: LEN / 2 + 6, y: CY - 8, vx: 0, vy: 0, face: 0, ph: 0 }, lin: [{ x: LEN * 0.75, y: -1.1, ph: 0 }, { x: LEN * 0.25, y: WID + 1.1, ph: 0 }], last: 0 };
    V.bg = buildStadium(prep, K, lcg(PE.hash(prep.H.id + 'bg')));
    V.crowd = buildCrowd(prep, K, lcg(PE.hash(prep.H.id + 'crowd')));
    V.refP = staffP('ref' + prep.f.id, K.ref);
    V.physP = [staffP('ph1' + prep.f.id, '#1f7a4d', { prop: 'bag', bagC: '#e8e8e8' }), staffP('ph2' + prep.f.id, '#1f7a4d')];
    V.linP = [staffP('l1' + prep.f.id, K.ref, { prop: 'flag', flagC: '#f2d024' }), staffP('l2' + prep.f.id, K.ref, { prop: 'flag', flagC: '#e0457b' })];
    const suit = { shirt: '#262b36', sec: '#ffffff', shorts: '#262b36', socks: '#111', pat: 0, num: '#fff' };
    V.mgrP = [0, 1].map(s => staffP('mgr' + s + [prep.H, prep.A][s].mgr, suit));
    V.photo = [];
    [0, LEN].forEach(gx => [-1, 1].forEach(sg => [0, 1].forEach(i => V.photo.push({ x: gx + (gx ? 1.6 : -1.6), y: CY + sg * (6.5 + i * 3.2 + rnd() * 1.5), P: staffP('ph' + gx + sg + i, { shirt: '#ff8a1e', sec: '#222', shorts: '#2a2d35', socks: '#111', pat: 0, num: '#000' }, { prop: 'camera' }), face: gx ? -1 : 1 }))));
    V.walk = walkers();
    // a beef on the other side: the two of you stop in the tunnel and go nose to nose
    { const u = V.walk.find(w => w.p && w.p.card.user), f = V.walk.filter(w => w.p && w.p.beef && u && w.p.side !== u.side).sort((a, b) => b.p.beef - a.p.beef)[0];
      V.stare = u && f ? { u, f, lines: [['Remember me?', 'Not today.', 'You\u2019re done.', 'Watch yourself.'][Math.floor(PE.hash(f.p.id + 'st') * 4)], ['We\u2019ll see.', 'Scoreboard later.', 'Keep talking.', 'Is that it?'][Math.floor(PE.hash(u.p.id + f.p.id) * 4)]] } : null; }
    // input
    V.onKey = e => keyEvent(e, true); V.onKeyUp = e => keyEvent(e, false); V.onResize = () => resize();
    addEventListener('keydown', V.onKey); addEventListener('keyup', V.onKeyUp); addEventListener('resize', V.onResize);
    root.addEventListener('click', onClick);
    cv.addEventListener('pointerdown', () => { if (V && (V.scene === 'room' || V.scene === 'tunnel')) skipIntro(); });
    bindTouch();
    touchVisible();
    resize();
    // weather particles
    const wk = prep.info.W && prep.info.W.k;
    const np = wk === 'storm' ? 220 : wk === 'rain' ? 140 : wk === 'snow' ? 110 : 0;
    for (let i = 0; i < np; i++) V.parts.push({ x: rnd() * 700, y: rnd() * 400, s: 0.6 + rnd() * 0.8 });
    V.raf = requestAnimationFrame(frame);
    if (window.noise) noise(5, 0.08, 500);
    return V;
  }
  function close() {
    if (!V) return;
    cancelAnimationFrame(V.raf);
    removeEventListener('keydown', V.onKey); removeEventListener('keyup', V.onKeyUp); removeEventListener('resize', V.onResize);
    V.root.remove(); V = null;
  }
  const active = () => !!V;

  /** Camera levels: game pixels of screen height. Closer means bigger players. */
  const CAMS = [150, 180, 220, 270], CAM_NAMES = ['very close', 'close', 'normal', 'wide'];
  function camIx() { const st = settings(); return st.cam == null ? T.pitchCamera : st.cam; }
  function resize() {
    if (!V) return;
    const z = CAMS[camIx()] || 180;
    const sw = innerWidth, sh = innerHeight;
    // the canvas fills the screen; a fractional scale so a small window never drops to tiny 1x pixels.
    // On a phone held upright the height alone would show only a sliver of the pitch, so the width counts too.
    let ki = sh / z;
    if (sw < sh) ki = Math.min(ki, sw / (z * 1.15));
    ki = Math.max(1.5, ki);
    V.vh = Math.ceil(sh / ki); V.vw = Math.min(900, Math.ceil(sw / ki));
    V.cv.width = V.vw; V.cv.height = V.vh;
    V.cv.style.width = Math.round(V.vw * ki) + 'px'; V.cv.style.height = Math.round(V.vh * ki) + 'px';
    V.ctx.imageSmoothingEnabled = false;
  }
  function toastCam() { if (V && V.m) V.m.banner = { text: 'CAMERA', sub: CAM_NAMES[camIx()], t: 1 }; }
  function fullscreen() {
    const d = document, el = d.documentElement;
    try { if (d.fullscreenElement) d.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen().catch(() => {}); } catch (e) { /* the browser said no */ }
    setTimeout(resize, 200);
  }
  function touchVisible() {
    const st = settings(); const on = st.touch != null ? st.touch : (window.matchMedia && matchMedia('(pointer: coarse)').matches);
    V.touch = !!on; V.root.querySelector('.pv-touch').hidden = !on || V.scene !== 'match';
  }

  // ---------- input ----------
  const MOVE = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
  const ACT = { KeyG: 'dive', KeyR: 'foul', KeyJ: 'pass', KeyZ: 'pass', KeyL: 'through', KeyC: 'through', KeyV: 'tackle', Space: 'tackle', KeyQ: 'switch', Tab: 'switch', KeyE: 'skill', KeyB: 'skill' };
  function keyEvent(e, down) {
    if (!V) return;
    const k = e.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].includes(k)) e.preventDefault();
    if (V.panel) { if (down && !e.repeat) { if (k === 'Escape' && V.panel === 'pause') return togglePause(); if (k === 'Enter' || k === 'Space') { const b = V.root.querySelector('.pv-panel button.primary'); if (b) b.click(); } } return; }
    if (V.scene !== 'match') { if (down && !e.repeat && ['Space', 'Enter', 'KeyJ', 'KeyK', 'KeyZ', 'KeyX', 'Escape'].includes(k)) skipIntro(); return; }
    if (down && !e.repeat && (k === 'Escape' || k === 'KeyP')) return togglePause();
    if (down && !e.repeat && k === 'KeyF') return fullscreen();
    if (down && !e.repeat && (k === 'Equal' || k === 'Minus' || k === 'NumpadAdd' || k === 'NumpadSubtract')) { const st = settings(); st.cam = clamp(camIx() + (k === 'Minus' || k === 'NumpadSubtract' ? 1 : -1), 0, CAMS.length - 1); resize(); toastCam(); return; }
    if (V.replay) { if (down && !e.repeat && ['Space', 'Enter', 'KeyJ', 'KeyK', 'KeyZ', 'KeyX'].includes(k)) endReplay(); return; }
    if (down) V.keys.add(k); else V.keys.delete(k);
    if (e.repeat) return;
    if (ACT[k] && down) action(ACT[k]);
    if (k === 'KeyK' || k === 'KeyX') { if (down) { V.shootHeld = true; V.chargeT = 0; } else if (V.shootHeld) releaseShot(); }
  }
  /** A button press. While Shoot is held: Through turns the shot into a chip, Skill into a fake shot. */
  function action(k) {
    if (k === 'switch') return doSwitch();
    if (V.shootHeld && k === 'through') { V.chip = true; releaseShot(); return; }
    if (V.shootHeld && k === 'skill') { V.shootHeld = false; V.chargeT = 0; V.fake = true; V.once.skill = true; return; }
    V.once[k] = true;
  }
  function releaseShot() { V.shootHeld = false; V.shotRelease = clamp(0.22 + V.chargeT / 0.85 * 0.78, 0.22, 1); }
  function doSwitch() { if (V && V.scene === 'match' && V.m.userSide >= 0) { PE.switchCtrl(V.m); if (window.tone) tone(660, 0.05, 'square', 0.05); } }
  function bindTouch() {
    const zone = V.root.querySelector('.pv-zone'), stick = V.root.querySelector('.pv-stick'), knob = V.root.querySelector('.pv-knob');
    let id = null, ox = 0, oy = 0;
    zone.addEventListener('pointerdown', e => { id = e.pointerId; ox = e.clientX; oy = e.clientY; zone.setPointerCapture(id); stick.hidden = false; stick.style.left = ox + 'px'; stick.style.top = oy + 'px'; knob.style.transform = ''; V.stick.on = true; });
    zone.addEventListener('pointermove', e => { if (e.pointerId !== id) return; let dx = (e.clientX - ox) / 46, dy = (e.clientY - oy) / 46; const d = Math.hypot(dx, dy); if (d > 1) { dx /= d; dy /= d; } V.stick.x = dx; V.stick.y = dy; knob.style.transform = `translate(${dx * 34}px,${dy * 34}px)`; });
    const end = e => { if (e.pointerId !== id) return; id = null; V.stick.x = V.stick.y = 0; V.stick.on = false; stick.hidden = true; };
    zone.addEventListener('pointerup', end); zone.addEventListener('pointercancel', end);
    V.root.querySelectorAll('.pv-btns button').forEach(b => {
      const k = b.dataset.k;
      b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add('on');
        if (k === 'shoot') { V.shootHeld = true; V.chargeT = 0; } else if (k === 'sprint') V.sprintHeld = true; else action(k); });
      const up = () => { b.classList.remove('on'); if (k === 'shoot' && V && V.shootHeld) releaseShot(); if (k === 'sprint' && V) V.sprintHeld = false; };
      b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
    });
  }
  function input() {
    let mx = 0, my = 0;
    for (const k of V.keys) if (MOVE[k]) { mx += MOVE[k][0]; my += MOVE[k][1]; }
    const d = Math.hypot(mx, my); if (d > 1) { mx /= d; my /= d; }
    if (V.stick.on && Math.hypot(V.stick.x, V.stick.y) > 0.15) { mx = V.stick.x; my = V.stick.y; }
    return { mx, my, sprint: V.keys.has('ShiftLeft') || V.keys.has('ShiftRight') || V.sprintHeld, pass: !!V.once.pass, through: !!V.once.through, tackle: !!V.once.tackle, dive: !!V.once.dive, foul: !!V.once.foul, shotRelease: V.shotRelease, shotHeld: V.shootHeld, skill: !!V.once.skill, fake: !!V.fake, chip: !!V.chip };
  }
  function onClick(e) {
    const b = e.target.closest('button'); if (!b || !V) return;
    const a = b.dataset.pv;
    if (!a) return;
    if (a === 'pause') togglePause();
    else if (a === 'intro') skipIntro(true);
    else if (a === 'speed') { V.speed = V.speed === 1 ? 2 : V.speed === 2 ? 4 : 1; }
    else if (a === 'skip') skipAhead();
    else if (a === 'rep') { if (V.replay) endReplay(); }
    else if (a === 'replays') { const st = settings(); st.replays = st.replays === false; showPanel('pause'); }
    else if (a === 'resume') { hidePanel(); V.paused = false; }
    else if (a === 'sim') { hidePanel(); simRest(); }
    else if (a === 'half') { hidePanel(); PE.resume(V.m); }
    else if (a === 'end') finish();
    else if (a === 'ctrl') { PE.switchCtrl(V.m, V.m.mode === 'me' ? null : 'me'); if (V.m.mode === 'me' || !V.m.ctrl) PE.switchCtrl(V.m, 'me'); showPanel('pause'); }
    else if (a === 'touch') { const st = settings(); st.touch = !V.touch; touchVisible(); showPanel('pause'); }
    else if (a === 'sound') { if (window.toggleMute) toggleMute(); showPanel('pause'); }
    else if (a === 'zoom') { const st = settings(); st.cam = (camIx() + 1) % CAMS.length; resize(); showPanel('pause'); }
    else if (a === 'cam') { const st = settings(); st.cam = (camIx() + 1) % CAMS.length; resize(); toastCam(); }
    else if (a === 'fs') fullscreen();
    else if (a === 'len') { const st = settings(), L = [3, 4, 6, 8, 10, 15]; const cur = st.matchMin || T.matchRealMinutes; st.matchMin = L[(L.indexOf(cur) + 1) % L.length] || 6; showPanel('pause'); }
    else if (a === 'assist') { const st = settings(); st.assist = st.assist === false; V.m.assist = st.assist; showPanel('pause'); }
  }

  // ---------- intro: the dressing room and the walk-out ----------
  function walkers() {
    const m = V.m, out = [];
    [0, 1].forEach(s => {
      const ps = m.players.filter(p => p.side === s).sort((a, b) => (b.captain - a.captain));
      ps.forEach((p, i) => out.push({ p, side: s, i, x: LEN / 2 + (s ? 0.7 : -0.7), y: WID + 4.5, tx: LEN / 2 + (s ? 1 : -1) * (1.6 + i * 1.15), ty: WID - 7, delay: 0.5 + i * 0.25, ph: 0, done: false }));
    });
    out.push({ ref: 0, x: LEN / 2, y: WID + 4.5, tx: LEN / 2, ty: WID - 7, delay: 0, ph: 0 });
    out.push({ ref: 1, x: LEN / 2, y: WID + 4.5, tx: LEN / 2 - 0.8, ty: WID - 6.4, delay: 0.2, ph: 0 });
    out.push({ ref: 2, x: LEN / 2, y: WID + 4.5, tx: LEN / 2 + 0.8, ty: WID - 6.4, delay: 0.3, ph: 0 });
    return out;
  }
  function skipIntro(all) {
    if (!V) return;
    if (V.scene === 'room' && !all) { V.scene = 'tunnel'; V.sceneT = 0; if (window.noise) noise(6, 0.22, 700); return; }
    if (V.scene === 'room' || V.scene === 'tunnel') { V.fade = 1; startMatch(); }
  }
  function startMatch() {
    V.scene = 'match'; V.sceneT = 0;
    V.root.querySelector('[data-pv="intro"]').hidden = true;
    touchVisible();
    V.cam.x = LEN / 2; V.cam.y = CY;
    sfx('whistleLong');
  }

  // ---------- update ----------
  const STEP = 1 / 60;
  function frame(ts) {
    if (!V) return;
    V.raf = requestAnimationFrame(frame);
    const now = ts / 1000, dt = V.last ? Math.min(0.1, Math.max(0, now - V.last)) : 1 / 60; V.last = now;
    update(dt); draw(dt);
  }
  function update(dt) {
    V.t += dt; V.sceneT += dt; V.fade = Math.max(0, V.fade - dt * 2);
    V.excite.t = Math.max(0, V.excite.t - dt);
    V.flashes.forEach(f => f.t -= dt); V.flashes = V.flashes.filter(f => f.t > 0);
    if (V.scene === 'room') return;
    if (V.scene === 'tunnel') {
      const SD = V.stare;
      if (SD) { const on = V.sceneT > 4.6 && V.sceneT < 9.6, mx = (SD.u.tx + SD.f.tx) / 2, l = SD.u.tx < SD.f.tx ? -1 : 1; SD.u.gx = on ? mx + l * 0.42 : null; SD.f.gx = on ? mx - l * 0.42 : null; SD.u.gy = SD.f.gy = WID - 8.3; SD.on = on && Math.abs(SD.u.x - SD.f.x) < 1.2; }
      V.walk.forEach(w => { if (V.sceneT < w.delay) return; const mid = { x: w.x, y: WID - 1 }; const tgt = w.y > WID - 0.9 && !w.mid ? mid : w.gx != null ? { x: w.gx, y: w.gy } : { x: w.tx, y: w.ty }; if (!w.mid && Math.abs(w.y - (WID - 1)) < 0.2) w.mid = true; const dx = tgt.x - w.x, dy = tgt.y - w.y, d = Math.hypot(dx, dy); if (d > 0.05) { const sp = Math.min(d, 3.4 * dt); w.x += dx / d * sp; w.y += dy / d * sp; w.ph += sp * 1.5; w.moving = true; w.face = Math.atan2(dy, dx); } else w.moving = false; });
      V.cam.y += (WID - 1 - V.cam.y) * Math.min(1, dt * 1.2); V.cam.x = LEN / 2;
      if (V.sceneT > 3 && V.t % 0.4 < dt) V.flashes.push({ x: V.rnd() * LEN, y: V.rnd() < 0.5 ? -6 - V.rnd() * 3 : WID + 5 + V.rnd() * 3, t: 0.08 });
      if (V.sceneT > 10) { V.fade = 1; startMatch(); }
      clampCam();
      return;
    }
    const m = V.m;
    V.shake *= Math.exp(-dt * 9); if (V.shake < 0.2) V.shake = 0;
    V.root.querySelector('[data-pv="rep"]').hidden = !V.replay;
    if (V.replay) { if (!V.panel) { replayStep(dt); fxStep(dt); } camera(dt); return; }
    if (V.repAt && V.t >= V.repAt && !V.panel) { V.repAt = 0; if (m.phase === 'goal') startReplay(); }
    if (V.shootHeld) V.chargeT += dt;
    if (!V.paused && !V.panel && !m.over && V.hitstop > 0) { V.hitstop -= dt; fxStep(dt); }
    else if (!V.paused && !V.panel && !m.over) {
      V.acc += dt * V.speed;
      let n = 0;
      while (V.acc >= STEP && n < 10 * V.speed) {
        PE.step(m, STEP, input());
        V.once = {}; V.shotRelease = null; V.fake = false; V.chip = false;
        V.acc -= STEP; n++;
        if (m.phase === 'break' || m.over) break;
      }
      if (V.acc > STEP * 4) V.acc = 0;
      cosmetic(dt); recordSnap(); fxStep(dt);
    }
    if (!m.user && V.wasUser === false && m.players.some(p => p.card.user)) {}
    if (m.user && !V.wasUser) { V.wasUser = true; V.speed = 1; PE.switchCtrl(m, 'me'); }
    if (m.phase === 'break' && !V.panel) showPanel(m.half >= 3 && m.et ? 'et' : 'ht');
    if (m.over && V.panel !== 'ft') showPanel('ft');
    // top buttons
    const absent = !m.ctrl || m.ctrl.off;
    const sp = V.root.querySelector('[data-pv="speed"]'), sk = V.root.querySelector('[data-pv="skip"]');
    sp.hidden = !absent; sp.textContent = V.speed + 'x';
    sk.hidden = !absent || m.over; sk.textContent = !m.user && V.subMin && m.clock < V.subMin ? 'Skip to my entry' : 'Skip to the end';
    camera(dt);
  }
  /** Referee, linesmen, managers, crowd: the parts of the scene the engine does not move. */
  function cosmetic(dt) {
    const m = V.m, b = m.ball;
    // events since last frame: crowd and sound
    for (; V.evN < m.events.length; V.evN++) {
      const e = m.events[V.evN];
      if (e.t === 'goal') {
        V.shake = 6; V.hitstop = 0.16; V.net = { gx: b.x < LEN / 2 ? 0 : LEN, y: b.y, t: 1.3 };
        if (!V.fast && V.speed === 1 && settings().replays !== false) { V.repAt = V.t + 2.7; V.repGoalT = m.t; }
      }
      if (e.post) V.shake = Math.max(V.shake, 3);
      if (e.t === 'goal') { V.excite = { side: e.side, t: 4.5 }; for (let i = 0; i < 14; i++) V.flashes.push({ x: b.x + (V.rnd() - 0.5) * 6, y: CY + (V.rnd() - 0.5) * 30, t: 0.05 + V.rnd() * 0.5, cam: true }); }
      if (e.t === 'yellow' || e.t === 'red') { if (window.noise) noise(1.4, 0.1, 300); }
      if (e.t === 'save' || e.t === 'miss' || e.t === 'block') { if (window.noise) noise(1.1, 0.13, 620); }
      if (e.t === 'foul' && e.side === 0 && window.noise) noise(1, 0.06, 260);
    }
    if (b.shot && b.shot !== V.lastShot) { const pw = Math.hypot(b.vx, b.vy); V.shake = Math.max(V.shake, pw > 22 ? 2.5 : 1.2); if (b.shot.by && b.shot.by.card.user && pw > 18) V.hitstop = 0.06; }
    if (b.shot && b.shot !== V.lastShot) { V.lastShot = b.shot; for (let i = 0; i < 5; i++) V.flashes.push({ x: (m.dir[b.shot.side] > 0 ? LEN + 1.6 : -1.6), y: CY + (V.rnd() - 0.5) * 22, t: 0.04 + V.rnd() * 0.25, cam: true }); }
    V.ambT -= dt; if (V.ambT <= 0) { V.ambT = 2.4; const at = (V.prep.info.CR && V.prep.info.CR.atmos) || 50; if (window.noise) noise(2.8, 0.015 + at / 100 * 0.04, 480); }
    // the referee keeps up with play, a few metres off the ball
    const r = V.refPos, ds = m.dir[Math.max(0, PE.possSide(m))] || 1, F = m.fight;
    let tx = clamp(b.x - ds * 7, 2, LEN - 2), ty = clamp(b.y + (b.y > CY ? -9 : 9), 3, WID - 3);
    if (F) { tx = Math.max(F.a.x, F.b.x) + 1.5; ty = (F.a.y + F.b.y) / 2 + 0.5; }
    const dx = tx - r.x, dy = ty - r.y, d = Math.hypot(dx, dy), sp = Math.min(d, (F || d > 8 ? 7 : 4) * dt);
    m.ref.x = r.x; m.ref.y = r.y;
    if (d > (F ? 0.3 : 1.5)) { r.x += dx / d * sp; r.y += dy / d * sp; r.ph += sp * 1.5; r.mv = sp / dt; r.face = Math.atan2(dy, dx); } else { r.mv = 0; if (F) r.face = Math.atan2(F.a.y - r.y, F.a.x - r.x); }
    // a face-off: the crowd reacts, the referee points them apart
    if (F && !V.fightSeen) { V.fightSeen = true; V.shake = Math.max(V.shake, 1.5); }
    if (!F) V.fightSeen = false;
    if (m.lastOle && m.lastOle !== V.oleT) { V.oleT = m.lastOle; if (window.noise) noise(1.8, 0.16, 520); }
    // linesmen: level with the second-last defender in their half
    const lineOf = (defSide, right) => { const xs = PE.team(m, defSide).map(p => p.x).sort((a, c) => right ? c - a : a - c); const x2 = xs[1] != null ? xs[1] : (right ? LEN : 0); return right ? clamp(Math.max(x2, b.x), LEN / 2, LEN) : clamp(Math.min(x2, b.x), 0, LEN / 2); };
    const rightDef = m.dir[0] < 0 ? 0 : 1, leftDef = 1 - rightDef;
    [[0, lineOf(rightDef, true)], [1, lineOf(leftDef, false)]].forEach(([i, x]) => { const L = V.lin[i], dd = x - L.x, s2 = Math.min(Math.abs(dd), 6 * dt); L.x += Math.sign(dd) * s2; L.ph += s2 * 1.5; L.mv = s2 / dt; L.face = dd >= 0 ? 0 : Math.PI; });
    // managers shout now and then
    [0, 1].forEach(s => { if (V.rnd() < dt / 20) { const tac = m.sides[s].tac || {}; V.mgrSay[s] = { t: 2.2, text: [tac.press === 'High' ? 'Press! Press!' : 'Stay compact!', 'Push up!', 'Keep the ball!', 'Talk to each other!', 'Good! Keep going!', m.score[s] < m.score[1 - s] ? 'We need a goal!' : 'Concentrate!'][Math.floor(V.rnd() * 6)] }; } if (V.mgrSay[s]) { V.mgrSay[s].t -= dt; if (V.mgrSay[s].t <= 0) V.mgrSay[s] = null; } });
  }
  function camera(dt) {
    const m = V.m, b = m.ball;
    let tx = b.x + b.vx * 0.35, ty = b.y + b.vy * 0.25;
    const c = m.ctrl && !m.ctrl.off ? m.ctrl : null;
    if (c && Math.hypot(c.x - b.x, c.y - b.y) < 28) { tx = tx * 0.78 + c.x * 0.22; ty = ty * 0.78 + c.y * 0.22; }
    if (m.phase === 'goal' && m.celebrate && m.celebrate.p && !V.replay) { tx = m.celebrate.p.x; ty = m.celebrate.p.y; }
    if (m.fight && !V.replay) { tx = (m.fight.a.x + m.fight.b.x) / 2; ty = (m.fight.a.y + m.fight.b.y) / 2 - 2; }
    const k = 1 - Math.exp(-dt * 3.2);
    V.cam.x += (tx - V.cam.x) * k; V.cam.y += (ty - V.cam.y) * k;
    clampCam();
  }
  function clampCam() {
    const hw = V.vw / 2 / PPM, hh = V.vh / 2 / PPM;
    V.cam.x = clamp(V.cam.x, -MX + hw, LEN + MX - hw); V.cam.y = clamp(V.cam.y, -MY + hh, WID + MY - hh);
  }
  function skipAhead() {
    if (V.replay) endReplay();
    const m = V.m; V.fast = true;
    let n = 0;
    if (!m.user && V.subMin && m.clock < V.subMin) { while (!m.user && !m.over && m.phase !== 'break' && n++ < 200000) PE.step(m, 1 / 30, {}); }
    else PE.simulateRest(m);
    V.fast = false; V.evN = m.events.length;
  }
  function simRest() { if (V.replay) endReplay(); V.repAt = 0; V.fast = true; PE.simulateRest(V.m); V.fast = false; V.evN = V.m.events.length; showPanel('ft'); }
  function finish() { const rec = PE.record(V.m), cb = V.onEnd; close(); if (cb) cb(rec); }

  // ---------- replays and effects ----------
  /** A light copy of what the camera needs to redraw a moment: positions, animations, the ball. */
  function snap() {
    const m = V.m, b = m.ball;
    return { t: m.t, clock: m.clock, gk: m.gkHold, phase: m.phase, b: [b.x, b.y, b.z, b.vx, b.vy, b.vz, b.owner, b.last, b.kickT, b.shot],
      ps: m.players.map(p => [p.x, p.y, p.anim, p.animT, p.animPh, p.face, p.vx, p.vy, p.diveDir, p.off, p.leaving, p.kickKind, p.kickDur, p.diveZ]) };
  }
  function applySnap(a, c, f) {
    const m = V.m, b = m.ball, L = (u, v) => u + (v - u) * f;
    m.t = a.t; m.clock = a.clock; m.gkHold = a.gk; m.phase = a.phase;
    [b.x, b.y, b.z, b.vx, b.vy, b.vz, b.owner, b.last, b.kickT, b.shot] = a.b;
    if (c && c !== a) { b.x = L(a.b[0], c.b[0]); b.y = L(a.b[1], c.b[1]); b.z = L(a.b[2], c.b[2]); }
    m.players.forEach((p, i) => { const s = a.ps[i]; if (!s) return; [p.x, p.y, p.anim, p.animT, p.animPh, p.face, p.vx, p.vy, p.diveDir, p.off, p.leaving, p.kickKind, p.kickDur, p.diveZ] = s;
      const n = c && c.ps[i]; if (n && c !== a) { p.x = L(s[0], n[0]); p.y = L(s[1], n[1]); p.animPh = L(s[4], n[4]); } });
  }
  function recordSnap() {
    const m = V.m; if (V.fast || m.t - V.recT < 1 / 30) return;
    V.recT = m.t; V.rec.push(snap()); if (V.rec.length > 200) V.rec.shift();
  }
  function startReplay() {
    const R = V.rec; if (R.length < 20) return;
    let i0 = R.findIndex(s => s.t >= V.repGoalT - 3.2); if (i0 < 0) i0 = 0;
    let i1 = R.length - 1; while (i1 > i0 && R[i1].t > V.repGoalT + 0.6) i1--;
    if (i1 - i0 < 10) return;
    const m = V.m;
    V.replay = { k: i0, end: i1, save: snap(), banner: m.banner, bubbles: m.bubbles, cel: m.celebrate, cardShow: m.cardShow };
    m.banner = null; m.bubbles = []; m.cardShow = null; V.trail = []; V.fade = 0.5;
    if (window.tone) tone(880, 0.06, 'square', 0.04);
  }
  function replayStep(dt) {
    const R = V.rec, r = V.replay;
    r.k += dt * 30 * T.replaySpeed;
    if (r.k >= r.end) { endReplay(); return; }
    const i = Math.floor(r.k); applySnap(R[i], R[i + 1] || R[i], r.k - i);
  }
  function endReplay() {
    const r = V.replay; if (!r) return;
    applySnap(r.save, null, 0);
    const m = V.m; m.banner = r.banner; m.bubbles = r.bubbles; m.celebrate = r.cel; m.cardShow = r.cardShow;
    V.replay = null; V.trail = []; V.fade = 0.5; V.acc = 0;
  }
  /** Dust and grass: puffs that rise, drift and fade. Positions in metres, z in metres. */
  function puff(x, y, n, kind, vx, vy) {
    if (V.fast || V.dust.length > 160) return;
    for (let i = 0; i < n; i++) {
      const r = V.rnd, grass = kind === 'grass';
      V.dust.push({ x: x + (r() - 0.5) * 0.6, y: y + (r() - 0.5) * 0.4, z: grass ? 0.1 : 0.05, vx: (vx || 0) + (r() - 0.5) * (grass ? 3 : 1.2), vy: (vy || 0) + (r() - 0.5) * (grass ? 2 : 0.8), vz: grass ? 1.5 + r() * 2.5 : 0.3 + r() * 0.6,
        t: 0, life: grass ? 0.5 + r() * 0.3 : 0.45 + r() * 0.35, grass, c: grass ? (r() < 0.5 ? '#3f8f3a' : '#6cbf55') : null });
    }
  }
  function fxStep(dt) {
    V.dust.forEach(d => { d.t += dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z = Math.max(0, d.z + d.vz * dt); d.vz -= (d.grass ? 9 : 0.6) * dt; d.vx *= 0.94; d.vy *= 0.94; });
    V.dust = V.dust.filter(d => d.t < d.life);
    if (V.net) { V.net.t -= dt; if (V.net.t <= 0) V.net = null; }
    V.squash = Math.max(0, V.squash - dt);
    const b = V.m.ball, spd = Math.hypot(b.vx, b.vy);
    V.ballRot += spd * dt * 3.2;
    if (!b.owner && spd > 15 && V.m.phase === 'play') { V.trail.unshift([b.x, b.y, b.z]); if (V.trail.length > 7) V.trail.length = 7; } else if (V.trail.length) V.trail.pop();
    if (V.bz > 0.45 && b.z < 0.08 && !b.owner) { puff(b.x, b.y, 3, 'dust'); V.squash = 0.08; if (window.tone && !V.fast && V.bz > 1.2) tone(120, 0.04, 'triangle', 0.05); }
    V.bz = b.z;
  }
  function drawDust(c) {
    V.dust.forEach(d => {
      const k = 1 - d.t / d.life, X = Math.round(wx(d.x)), Y = Math.round(wy(d.y) - d.z * ZH);
      if (d.grass) { c.fillStyle = d.c; c.fillRect(X, Y, 1, 1 + (k > 0.5 ? 1 : 0)); return; }
      const r = Math.round(1 + (1 - k) * 2.5);
      c.fillStyle = `rgba(232,222,190,${(0.7 * k).toFixed(2)})`; c.fillRect(X - r, Y - r + 1, r * 2, r * 2 - 1); c.fillRect(X - r + 1, Y - r, r * 2 - 2, r * 2 + 1);
    });
  }
  function drawTrail(c) {
    V.trail.forEach(([x, y, z], i) => { if (!i) return; const a = 0.42 * (1 - i / V.trail.length); c.fillStyle = `rgba(255,255,255,${a.toFixed(2)})`; const s = i < 3 ? 3 : 2; c.fillRect(Math.round(wx(x) - s / 2), Math.round(wy(y) - z * ZH - 3), s, s); });
  }
  function drawReplay(c) {
    const VW = V.vw, VH = V.vh;
    c.fillStyle = '#000'; c.fillRect(0, 0, VW, 16); c.fillRect(0, VH - 16, VW, 16);
    if (Math.floor(V.t * 2) % 2) { c.fillStyle = '#e5383b'; c.fillRect(8, 5, 6, 6); }
    text(c, 'REPLAY', 18, 5, '#ffffff');
    const t = 'TAP SKIP REPLAY OR PRESS SPACE'; text(c, t, VW - tw(t) - 8, VH - 11, '#9aa4b2', 1);
  }

  // ---------- sound ----------
  function sfx(k) {
    if (!window.tone || (V && V.fast)) return;
    if (k === 'kick') tone(150, 0.05, 'square', 0.06);
    else if (k === 'whistle') { tone(2750, 0.22, 'sine', 0.1); tone(2900, 0.22, 'sine', 0.06); }
    else if (k === 'whistleShort') tone(2800, 0.09, 'sine', 0.08);
    else if (k === 'whistleLong') { [0, 0.3, 0.6].forEach((d, i) => setTimeout(() => window.tone && tone(2800, i === 2 ? 0.6 : 0.2, 'sine', 0.1), d * 1000)); }
    else if (k === 'goal') { if (window.noise) noise(4.5, 0.32, 850); [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => window.tone && tone(f, 0.18, 'square', 0.07), i * 110)); }
    else if (k === 'post') tone(1250, 0.25, 'triangle', 0.14);
    else if (k === 'slide') { if (window.noise) noise(0.3, 0.06, 300); }
    else if (k === 'catch') tone(220, 0.08, 'triangle', 0.12);
    else if (k === 'crowdOoh') { if (window.noise) noise(1.6, 0.12, 380); }
  }

  // ---------- drawing ----------
  function viewOf(a) { const c = Math.cos(a), s = Math.sin(a); if (Math.abs(c) >= 0.6) return [c < 0 ? 'W' : 'E']; return [s < 0 ? 'N' : 'S']; }
  function drawFig(c, P, pose, fr, view, x, y, rot, lift) {
    const mirror = view === 'W';
    const spr = spriteFor(P, pose, fr, mirror ? 'E' : view);
    const sx = Math.round(x), sy = Math.round(y - (lift || 0));
    if (!rot && !mirror) { c.drawImage(spr, sx - CX, sy - FOOT); return; }
    c.save(); c.translate(sx, sy - (rot ? 4 : 0)); if (rot) c.rotate(rot); if (mirror) c.scale(-1, 1); c.drawImage(spr, -CX, rot ? -15 : -FOOT); c.restore();
  }
  function shadow(c, x, y, w) { c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(Math.round(x - w / 2), Math.round(y - 1), w, 2); c.fillRect(Math.round(x - w / 2 + 1), Math.round(y - 2), w - 2, 4); }
  /** Pose, frame, view, rotation and lift for a player from the engine's state: a small state machine over the engine's
   *  animation, its progress and what the body is doing (strike kind, skill, dive height, stance). */
  const STRIKE = { pass: ['kick', 'follow'], onetouch: ['kick', 'follow'], driven: ['kick', 'followhi'], outside: ['wrap', 'follow'], backheel: ['backheel', 'backheel'], long: ['kick', 'followhi'], cross: ['wrap', 'followhi'],
    switch: ['kick', 'followhi'], power: ['kick', 'followhi'], finesse: ['wrap', 'wrap'], placed: ['wrap', 'follow'], chip: ['chipstab', 'chipstab'], volley: ['volley', 'followhi'], halfvolley: ['kick', 'followhi'],
    clear: ['kick', 'followhi'], punt: ['kick', 'followhi'], pen: ['kick', 'followhi'], fk: ['wrap', 'followhi'], knock: ['kick', 'follow'], nutmeg: ['kick', 'follow'] };
  const SKILLPOSE = { stepover: 'stepover', feint: 'lean', elastico: 'flick', dragback: 'sole', cruyff: 'cruyff', roulette: 'shield', fakeshot: 'windup', nutmeg: 'kick' };
  function poseOf(p, m) {
    const a = p.anim, b = m.ball;
    let pose = 'idle', fr = 0, rot = 0, lift = 0, view = null;
    const ph = Math.floor((p.animPh || 0) * 2), sp = Math.hypot(p.vx || 0, p.vy || 0);
    const side = () => Math.cos(p.face) >= 0 ? 'E' : 'W';
    const e = (dur) => clamp(1 - (p.animT || 0) / dur, 0, 1); // progress of a timed animation
    if (a === 'walk' || a === 'run' || a === 'sprint' || a === 'accel') { pose = p.limp ? 'limp' : a; fr = ph % 8; }
    else if (a === 'backpedal') { pose = 'backpedal'; fr = 7 - (ph % 8); }
    else if (a === 'sidestep') { pose = 'shuffle'; fr = Math.floor((p.animPh || 0) * 3) % 4; const mv = Math.atan2(p.vy, p.vx); view = Math.abs(Math.cos(mv)) > 0.6 ? 'S' : side(); }
    else if (a === 'jockey') { pose = p.gk ? 'gkready' : 'jockey'; fr = Math.floor(V.t * 4) % 2; }
    else if (a === 'shield') { pose = 'shield'; view = side(); }
    else if (a === 'skid') { pose = 'skid'; view = side(); }
    else if (a === 'turn') { pose = 'plant'; view = side(); }
    else if (a === 'idle') pose = 'idle';
    else if (a === 'kick') { const k = STRIKE[p.kickKind] || STRIKE.pass; pose = e(p.kickDur || 0.28) < 0.3 ? k[0] : k[1]; if (p.kickKind === 'volley') lift = 2; }
    else if (a === 'windup') pose = 'windup';
    else if (a === 'skill' && p.skill) { pose = SKILLPOSE[p.skill.k] || 'stepover'; fr = Math.floor(V.t * 8) % 2; if (p.skill.k === 'roulette' && p.spinA != null) { view = viewOf(p.spinA)[0]; } else if (p.skill.k === 'fakeshot' && p.skill.t / p.skill.d > 0.4) pose = 'sole'; else view = viewOf(p.skill.a0)[0]; if (view === 'N' || view === 'S') view = side(); }
    else if (a === 'skill') pose = 'stepover';
    else if (a === 'tackle') pose = 'tackle';
    else if (a === 'stumble' || a === 'fooled') { pose = a; view = side(); }
    else if (a === 'getup') { pose = e(0.45) < 0.5 ? 'kneel' : 'rise'; }
    else if (a === 'land') pose = 'land';
    else if (a === 'storm') { pose = 'sprint'; fr = ph % 8; }
    else if (a === 'square' || a === 'shove' || a === 'stagger' || a === 'restrain' || a === 'helpup' || a === 'bump' || a === 'block' || a === 'frustrate' || a === 'hug') { pose = a; }
    else if (a === 'argue') { pose = 'argue'; fr = Math.floor(V.t * 5) % 2; }
    else if (a === 'hips' || a === 'kneel') { pose = a; view = 'S'; }
    else if (a === 'claim') { pose = 'reach'; lift = Math.round(Math.sin(e(0.6) * Math.PI) * 6) + 2; }
    else if (a === 'celebrate') {
      const cel = m.celebrate, me = cel && cel.p === p;
      if (me) {
        const kind = ['plane', 'kneeslide', 'flip', 'dance', 'shush', 'celebrate', 'pointup', 'badge', 'calm'][Math.floor(PE.hash(p.id + 'cel' + m.score.join()) * 9)];
        const corner = Math.hypot((p.x < LEN / 2 ? 2 : LEN - 2) - p.x, (p.y < CY ? 2 : WID - 2) - p.y);
        if (sp > 2.2) {
          if (kind === 'kneeslide' && corner < 7) { pose = 'kneeslide'; view = side(); }
          else if (kind === 'plane') { pose = 'plane'; fr = ph % 4; }
          else if (kind === 'calm') { pose = 'walk'; fr = ph % 8; }
          else if (kind === 'pointup' || kind === 'badge') { pose = kind; fr = ph % 4; }
          else { pose = 'celebrate'; fr = ph % 4; }
        } else {
          const t = V.t;
          if (kind === 'flip') { const k = (t % 1.4) / 0.6; if (k < 1) { pose = 'divefly'; view = 'E'; rot = k * Math.PI * 2; lift = Math.sin(k * Math.PI) * 9; } else { pose = 'celebrate'; view = 'S'; fr = Math.floor(t * 6) % 4; } }
          else if (kind === 'dance') { pose = 'dance'; view = 'S'; fr = Math.floor(t * 5) % 4; }
          else if (kind === 'shush') { pose = 'shush'; view = 'S'; }
          else if (kind === 'kneeslide') { pose = 'knee'; view = 'S'; fr = Math.floor(t * 6) % 4; }
          else if (kind === 'pointup' || kind === 'badge' || kind === 'calm') { pose = kind; view = 'S'; fr = Math.floor(t * 4) % 4; }
          else { pose = kind === 'plane' ? 'plane' : 'celebrate'; view = 'S'; fr = Math.floor(t * 6) % 4; }
        }
      } else if (cel && cel.p && Math.hypot(cel.p.x - p.x, cel.p.y - p.y) < 1.5) { pose = 'hug'; fr = Math.floor(V.t * 4) % 2; p.faceTo0 = Math.atan2(cel.p.y - p.y, cel.p.x - p.x); view = viewOf(p.faceTo0)[0]; }
      else if (sp > 2.2) { pose = sp > 5.5 ? 'sprint' : 'run'; fr = ph % 8; }
      else { pose = PE.hash(p.id + 'mate') < 0.6 ? 'celebrate' : 'clap'; fr = Math.floor(V.t * 6) % 4; view = 'S'; }
    }
    else if (a === 'headhands' || a === 'sad' || a === 'shrug') { pose = a; view = 'S'; }
    else if (a === 'header') { pose = 'header'; const k = clamp(0.5 - (p.animT || 0), 0, 0.5); lift = Math.round(Math.sin(k / 0.5 * Math.PI) * 6); }
    else if (a === 'catch') { pose = 'hold'; }
    else if (a === 'throw') { pose = p.gk && m.ball.z < 0.3 && e(0.45) > 0.3 ? 'bowl' : 'throw'; }
    else if (a === 'punch') { pose = 'punch'; lift = 3; }
    else if (a === 'dive') {
      // launch, flight, landing: high balls are tipped at full stretch, low ones smothered along the grass
      const dd = p.diveDir || 1, k = 0.8 - (p.animT || 0), fw = Math.cos(p.face) > 0 ? 1 : -1, hi = (p.diveZ || 0) > 1.5, lo = (p.diveZ || 0) < 0.45;
      const fly = dd < 0 ? -(hi ? 0.15 : lo ? 0.55 : 0.3) * fw : Math.PI + (hi ? 0.15 : lo ? 0.55 : 0.3) * fw;
      view = 'S';
      if (k < 0.12) { pose = hi ? 'reach' : 'gkready'; rot = fly * (k / 0.12) * 0.5; lift = hi ? 3 : 1; }
      else if (k < 0.55) { pose = 'divefly'; rot = fly; lift = Math.round((hi ? 6 : lo ? 1 : 3) + Math.sin((k - 0.12) / 0.43 * Math.PI) * (hi ? 7 : lo ? 2 : 5)); }
      else { pose = 'divefly'; rot = dd < 0 ? -Math.PI / 2 * fw : Math.PI / 2 * fw; lift = 0; }
    }
    else if (a === 'slide') { pose = 'slide'; view = side(); }
    else if (a === 'down' || a === 'fall') {
      if (a === 'fall' && (p.animT || 0) > 0.8) { pose = 'stumble'; view = side(); }
      else { pose = 'shrug'; view = 'S'; rot = PE.hash(p.id + Math.floor(m.t)) < 0.5 ? Math.PI / 2 : -Math.PI / 2; }
    }
    if (b.owner === p && p.gk && m.gkHold > 0) pose = 'hold';
    if (b.last === p && m.t - b.kickT < 0.08 && !b.owner && !['throw', 'header', 'follow', 'followhi', 'wrap', 'chipstab', 'volley', 'backheel', 'bowl', 'slide'].includes(pose) && !rot) pose = 'kick';
    if (p === m.ctrl && V.shootHeld && b.owner === p && !p.gk) pose = 'windup';
    if (p.limp && pose === 'idle') pose = 'sad';
    // keepers: set and ready when the opposition has the ball near his goal, shuffling across
    if (p.gk && p.ready && (pose === 'idle' || pose === 'walk')) { pose = sp > 0.5 ? 'gkshuffle' : 'gkready'; fr = Math.floor((p.animPh || 0) * 3) % 4; view = view || (sp > 0.5 && Math.abs(Math.cos(Math.atan2(p.vy, p.vx))) < 0.6 ? 'S' : null); }
    if (!view) {
      let ang = p.face;
      if ((pose === 'idle' || pose === 'hold' || pose === 'gkready') && !(b.owner === p)) ang = Math.atan2(b.y - p.y, b.x - p.x);
      view = viewOf(ang)[0];
      if (['kick', 'follow', 'followhi', 'wrap', 'chipstab', 'volley', 'backheel', 'windup', 'tackle', 'slide', 'stumble', 'skid', 'plant', 'shove', 'stagger', 'restrain', 'helpup', 'bump', 'frustrate', 'sole', 'flick', 'cruyff', 'stepover', 'lean', 'bowl', 'fooled'].includes(pose) && (view === 'N' || view === 'S')) view = side();
    }
    return { pose, fr, view, rot, lift };
  }
  // a 5-pixel ball with a rolling pattern, a highlight, a shadow that shrinks with height and a squash on landing
  const BALL = [[0, 1, 1, 1, 0], [1, 1, 1, 1, 1], [1, 1, 1, 1, 1], [1, 1, 1, 1, 1], [0, 1, 1, 1, 0]];
  const PATCH = [[[1, 1], [3, 3]], [[2, 1], [1, 3]], [[3, 1], [1, 2]], [[3, 2], [2, 3]]];
  function drawBall(c, b, m) {
    let x = wx(b.x), y = wy(b.y), z = b.z * ZH;
    const o = b.owner;
    if (o && o.gk && m.gkHold > 0) { x = wx(o.x) + (Math.cos(o.face) >= 0 ? 2 : -2); z = 11; }
    const sw = Math.max(3, Math.round(6 - b.z * 0.9));
    c.fillStyle = `rgba(0,0,0,${Math.max(0.12, 0.32 - b.z * 0.04).toFixed(2)})`; c.fillRect(Math.round(x - sw / 2), Math.round(y - 1), sw, 2); c.fillRect(Math.round(x - sw / 2 + 1), Math.round(y - 2), Math.max(1, sw - 2), 3);
    const xx = Math.round(x - 2), yy = Math.round(y - z - 4);
    if (V.squash > 0) { c.fillStyle = OUT; c.fillRect(xx - 2, yy + 1, 9, 5); c.fillStyle = '#ffffff'; c.fillRect(xx - 1, yy + 2, 7, 3); c.fillStyle = '#3a3f4a'; c.fillRect(xx + 1, yy + 3, 1, 1); c.fillRect(xx + 4, yy + 3, 1, 1); return; }
    c.fillStyle = OUT; c.fillRect(xx, yy - 1, 5, 7); c.fillRect(xx - 1, yy, 7, 5);
    BALL.forEach((row, j) => row.forEach((v, i) => { if (v) { c.fillStyle = j >= 3 && i >= 2 ? '#d6dbe4' : '#ffffff'; c.fillRect(xx + i, yy + j, 1, 1); } }));
    c.fillStyle = '#2b2f38'; PATCH[Math.floor(V.ballRot) & 3].forEach(([i, j]) => c.fillRect(xx + i, yy + j, 1, 1));
    c.fillStyle = '#ffffff'; c.fillRect(xx + 1, yy, 1, 1);
  }
  function drawGoal(c, gx, part) {
    const d = gx ? 1 : -1, X = wx(gx), Xb = wx(gx + d * 2), Hh = Math.round(GOAL_H * ZH), Hb = Math.round(GOAL_H * 0.7 * ZH);
    const y0 = wy(CY - POST), y1 = wy(CY + POST);
    if (part === 'back') {
      // net: roof and back
      c.fillStyle = 'rgba(235,240,245,.33)';
      for (let y = y0 - Hh; y <= y1 - Hb; y += 3) c.fillRect(Math.min(X, Xb), y, Math.abs(Xb - X), 1);
      for (let x = Math.min(X, Xb); x <= Math.max(X, Xb); x += 3) c.fillRect(x, y0 - Hh, 1, y1 - y0 + Hh - Hb + (y1 - y0 > 0 ? 0 : 0));
      const N = V.net && V.net.gx === gx ? V.net : null;
      c.fillStyle = 'rgba(255,255,255,.5)';
      for (let yy = y0 - Hb; yy < y1 - Hb; yy++) { const k = N ? Math.max(0, 1 - Math.abs(yy + Hb - wy(N.y)) / 16) * Math.sin(N.t * 14) * N.t * 3 : 0; c.fillRect(Xb + Math.round(d * Math.abs(k)), yy, 1, 1); if (k) { c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(Math.min(X, Xb + Math.round(d * Math.abs(k))), yy, Math.abs(Xb + Math.round(d * Math.abs(k)) - X), 1); c.fillStyle = 'rgba(255,255,255,.5)'; } } // the back bar, bulging after a goal
      // far post and the crossbar
      c.fillStyle = OUT; c.fillRect(X - 2, y0 - Hh - 1, 4, Hh + 2); c.fillRect(X - 2, y0 - Hh - 1, 4, y1 - y0 + 2);
      c.fillStyle = '#ffffff'; c.fillRect(X - 1, y0 - Hh, 2, Hh); c.fillRect(X - 1, y0 - Hh, 2, y1 - y0);
    } else {
      c.fillStyle = 'rgba(235,240,245,.3)';
      for (let i = 0; i <= Hh; i += 3) c.fillRect(Math.min(X, Xb), y1 - i, Math.abs(Xb - X), 1);
      c.fillStyle = OUT; c.fillRect(X - 2, y1 - Hh - 1, 4, Hh + 2);
      c.fillStyle = '#ffffff'; c.fillRect(X - 1, y1 - Hh, 2, Hh);
    }
  }
  function draw() {
    const c = V.ctx, VW = V.vw, VH = V.vh;
    c.imageSmoothingEnabled = false;
    if (V.scene === 'room') { drawRoom(c); return; }
    const sk = V.shake * T.screenShake, sh = sk ? [Math.round((V.rnd() - 0.5) * 2 * sk), Math.round((V.rnd() - 0.5) * 2 * sk)] : [0, 0];
    const ox = Math.round(wx(V.cam.x) - VW / 2) + sh[0], oy = Math.round(wy(V.cam.y) - VH / 2) + sh[1];
    c.fillStyle = '#000'; c.fillRect(0, 0, VW, VH);
    c.drawImage(V.bg, ox, oy, VW, VH, 0, 0, VW, VH);
    const cf = V.excite.t > 0 ? (Math.floor(V.t * 5) % 2 ? (V.excite.side === 0 ? 2 : 3) : 1) : V.scene === 'tunnel' && V.sceneT > 3 ? (Math.floor(V.t * 3) % 2 ? 1 : 2) : Math.floor(V.t * 1.2) % 2;
    c.drawImage(V.crowd[cf], ox, oy, VW, VH, 0, 0, VW, VH);
    c.save(); c.translate(-ox, -oy);
    const m = V.m, items = [];
    const add = (y, f) => items.push([y, f]);
    // the goals
    [0, LEN].forEach(gx => { add(CY - POST - 0.05, () => drawGoal(c, gx, 'back')); add(CY + POST + 0.05, () => drawGoal(c, gx, 'near')); });
    // corner flags
    [[0, 0], [LEN, 0], [0, WID], [LEN, WID]].forEach(([x, y]) => add(y, () => { const X = wx(x), Y = wy(y); c.fillStyle = OUT; c.fillRect(X - 1, Y - 10, 3, 11); c.fillStyle = '#eee'; c.fillRect(X, Y - 9, 1, 9); c.fillStyle = V.prep.H.col[0]; const fl = Math.floor(V.t * 4) % 2; c.fillRect(X + 1, Y - 9 + fl, 4 - fl, 3); }));
    // photographers
    V.photo.forEach(ph => add(ph.y, () => { shadow(c, wx(ph.x), wy(ph.y), 8); drawFig(c, ph.P, 'photo', 0, ph.face > 0 ? 'E' : 'W', wx(ph.x), wy(ph.y)); }));
    // managers in their technical areas, subs warming up
    if (V.scene === 'match') {
      [0, 1].forEach(s => {
        const bx = LEN / 2 + (s ? 12 : -12), x = bx + Math.sin(V.t * 0.35 + s * 2) * 2.5, y = WID + 1.6;
        let pose = 'idle', view = Math.cos(V.t * 0.35 + s * 2) > 0 ? 'E' : 'W', fr = Math.floor(V.t * 6) % 8;
        if (Math.abs(Math.cos(V.t * 0.35 + s * 2)) > 0.3) pose = 'walk';
        if (m.phase === 'goal' && m.celebrate) { pose = m.celebrate.side === s ? 'celebrate' : 'headhands'; view = 'S'; }
        else if (V.mgrSay[s]) { pose = 'point'; view = 'N'; }
        add(y, () => { shadow(c, wx(x), wy(y), 8); drawFig(c, V.mgrP[s], pose, fr, view, wx(x), wy(y)); if (V.mgrSay[s]) bubble(c, wx(x), wy(y) - 30, V.mgrSay[s].text); });
        const warm = m.bench[s].slice(0, 3);
        warm.forEach((card, i) => {
          const wxm = (s ? LEN - 6 - i * 3 : 6 + i * 3) + Math.sin(V.t * 0.6 + i * 1.7 + s) * 3, wyv = WID + 1.9 + (i % 2) * 0.5;
          const P = V.warmP = V.warmP || {}; const key = card.id;
          if (!P[key]) P[key] = Object.assign(lookP({ id: card.id + 'w', look: PE_look(card), side: s, gk: card.pos === 'GK', num: null, captain: false }, V.K), { prop: 'bib', bibC: s ? '#3dd6ff' : '#ff8a1e' });
          const facing = Math.cos(V.t * 0.6 + i * 1.7 + s) > 0 ? 'E' : 'W', cheer = m.phase === 'goal' && m.celebrate && m.celebrate.side === s;
          add(wyv, () => { shadow(c, wx(wxm), wy(wyv), 8); if (cheer) drawFig(c, P[key], 'celebrate', Math.floor(V.t * 6 + i) % 4, 'N', wx(wxm), wy(wyv)); else drawFig(c, P[key], 'run', Math.floor(V.t * 14 + i) % 8, facing, wx(wxm), wy(wyv)); if (card.user) { text(c, 'YOU', wx(wxm) - 5, wy(wyv) - 34, '#ffd23f', 1); } });
        });
      });
    }
    // officials
    if (V.scene === 'match') {
      const r = V.refPos; const rp = r.mv > 0.3 ? (r.mv > 5 ? 'run' : 'walk') : 'idle';
      const rq = m.fight && r.mv <= 0.3 ? 'argue' : rp;
      add(r.y, () => { shadow(c, wx(r.x), wy(r.y), 8); drawFig(c, V.refP, m.cardShow ? 'flagup' : rq, Math.floor(r.ph * 2) % 8, m.cardShow ? 'S' : viewOf(r.mv > 0.3 ? r.face : Math.atan2(m.ball.y - r.y, m.ball.x - r.x))[0], wx(r.x), wy(r.y)); if (m.cardShow) { const cc = m.cardShow.c === 'red' ? '#e5383b' : '#f2d024'; c.fillStyle = OUT; c.fillRect(wx(r.x) + 4, wy(r.y) - 30, 6, 8); c.fillStyle = cc; c.fillRect(wx(r.x) + 5, wy(r.y) - 29, 4, 6); } });
      V.lin.forEach((L, i) => { const flag = m.flag && ((m.dir[m.flag.side] > 0) === (i === 0)); add(L.y, () => { drawFig(c, V.linP[i], flag ? 'flagup' : L.mv > 0.3 ? 'run' : 'idle', Math.floor(L.ph * 2) % 8, flag ? 'S' : L.mv > 0.3 ? (Math.cos(L.face) > 0 ? 'E' : 'W') : (i ? 'N' : 'S'), wx(L.x), wy(L.y)); }); });
      // physios treating an injured player
      if (m.treat) m.treat.forEach(x => { if (!x.phys || x.done) return; x.phys.forEach((q, i) => add(q.y, () => { shadow(c, wx(q.x), wy(q.y), 8); drawFig(c, V.physP[i], q.mv ? 'run' : 'kneel', Math.floor(V.t * 12) % 8, q.mv ? 'S' : (q.x < x.p.x ? 'E' : 'W'), wx(q.x), wy(q.y)); })); });
      // the players
      m.players.forEach(p => {
        if (p.off && (!p.leaving || p.y > WID + 2.8)) return;
        const P = p.view || (p.view = lookP(p, V.K));
        const ps = poseOf(p, m);
        if (V.scene === 'match' && !V.paused && !V.panel) {
          if (ps.pose === 'sprint' && (ps.fr === 0 || ps.fr === 4) && p._lf !== ps.fr) puff(p.x - Math.cos(p.face) * 0.4, p.y, 1, 'dust');
          if (ps.pose === 'slide' || ps.pose === 'kneeslide') { if (V.rnd() < 0.7) puff(p.x + Math.cos(p.face) * 0.6, p.y, 1, 'grass', Math.cos(p.face) * 2, Math.sin(p.face) * 2); if (V.rnd() < 0.4) puff(p.x, p.y, 1, 'dust'); }
          if (ps.pose === 'skid' && V.rnd() < 0.5) puff(p.x + Math.cos(p.face) * 0.3, p.y, 1, 'dust', Math.cos(p.face) * 1.5, Math.sin(p.face) * 1.5);
          if (ps.pose === 'bump' && p._lp !== 'bump') puff(p.x, p.y, 2, 'dust');
          if (ps.pose === 'stagger' && V.rnd() < 0.3) puff(p.x, p.y, 1, 'dust');
          p._lp = ps.pose;
          if (ps.pose === 'divefly' && ps.lift === 0 && !p._landed) { p._landed = true; puff(p.x, p.y, 6, 'dust'); puff(p.x, p.y, 3, 'grass'); }
          if (p.anim !== 'dive') p._landed = false;
          p._lf = ps.fr;
        }
        add(p.y, () => {
          const X = wx(p.x), Y = wy(p.y);
          shadow(c, X, Y, ps.rot ? 14 : 8);
          if (p.beef && !p.off) { c.fillStyle = '#e5383b'; c.fillRect(X - 6, Y + 1, 12, 1); c.fillRect(X - 6, Y - 3, 12, 1); c.fillRect(X - 7, Y - 2, 1, 3); c.fillRect(X + 6, Y - 2, 1, 3); }
          if (p.stretcher) { // carried off: a stretcher with a bearer at each end
            c.fillStyle = '#d9d4c7'; c.fillRect(X - 9, Y - 4, 18, 5); c.fillStyle = '#6b6457'; c.fillRect(X - 11, Y - 2, 22, 1);
            [-12, 12].forEach((o, i) => drawFig(c, V.physP[i], 'walk', Math.floor(V.t * 8) % 8, 'S', X + o, Y + 1));
          }
          drawFig(c, P, ps.pose, ps.fr, ps.view, X, Y - (p.stretcher ? 5 : 0), ps.rot, ps.lift);
          if (p.hurt && !p.off) { const t = p.hurt.kind === 'head' ? 'HEAD' : 'INJURED'; box(c, X - tw(t) / 2 - 2, Y - 26, tw(t) + 4, 9, 'rgba(20,110,70,.9)'); text(c, t, X - tw(t) / 2, Y - 24, '#fff', 1); }
          if (p === m.ctrl && !p.off) marker(c, X, Y - 32, p);
          if (p.beef && !p.off && p !== m.ctrl) { const t = p.side === m.userSide ? 'BEEF (MATE)' : 'BEEF'; box(c, X - tw(t) / 2 - 2, Y - 36, tw(t) + 4, 9, 'rgba(160,20,30,.88)'); text(c, t, X - tw(t) / 2, Y - 34, '#fff', 1); }
        });
      });
      add(m.ball.y + 0.02, () => drawBall(c, m.ball, m));
    } else {
      // the walk-out
      V.walk.forEach(w => {
        if (V.sceneT < w.delay - 0.2) return;
        add(w.y, () => {
          const P = w.ref === 0 ? V.refP : w.ref != null ? V.linP[w.ref - 1] : (w.p.view || (w.p.view = lookP(w.p, V.K)));
          const SD = V.stare, star = SD && (w === SD.u || w === SD.f) && SD.on, o = star ? (w === SD.u ? SD.f : SD.u) : null;
          const pose = w.moving ? 'walk' : star ? (Math.floor(V.t * 3) % 4 === 0 ? 'shove' : 'square') : (w.p && V.sceneT > 7 ? 'clap' : 'idle');
          const view = w.moving ? viewOf(w.face)[0] : star ? (o.x > w.x ? 'E' : 'W') : 'S';
          shadow(c, wx(w.x), wy(w.y), 8); drawFig(c, P, pose, w.moving ? Math.floor(w.ph * 2) % 8 : Math.floor(V.t * 5) % 4, view, wx(w.x), wy(w.y));
          if (w.p && w.p.card.user) text(c, 'YOU', wx(w.x) - 5, wy(w.y) - 33, '#ffd23f', 1);
          if (star) { anger(c, wx(w.x), wy(w.y) - 30, V.t); if (V.sceneT > 6.6 && V.sceneT < 9.4) bubble(c, wx(w.x), wy(w.y) - 44 - (w === SD.u ? 0 : 11), SD.lines[w === SD.u ? 1 : 0]); }
        });
      });
    }
    if (V.scene === 'match') drawDust(c);
    items.sort((a, b) => a[0] - b[0]).forEach(it => it[1]());
    if (V.scene === 'match') drawTrail(c);
    // high ball over everything, speech bubbles, flashes
    if (V.scene === 'match') {
      if (m.ball.z > 2.2) drawBall(c, m.ball, m);
      // speech bubbles stack instead of overlapping when players stand close
      const placed = [];
      m.bubbles.filter(bb => !bb.p.off).sort((a, c2) => a.p.y - c2.p.y).forEach(bb => { const X = wx(bb.p.x), w2 = tw(bb.text) + 8; let Y = wy(bb.p.y) - 33; for (let k = 0; k < 6; k++) { const hit = placed.find(r => Math.abs(r.x - X) < (r.w + w2) / 2 && Math.abs(r.y - Y) < 12); if (!hit) break; Y = hit.y - 12; } placed.push({ x: X, y: Y, w: w2 }); bubble(c, X, Y, bb.text); });
      m.fx.forEach(f => {
        if (f.k === 'anger' && f.p && !f.p.off) anger(c, wx(f.p.x) + 2, wy(f.p.y) - 27, V.t);
        if (f.k === 'pop' && f.p && !f.p.off) { const up = Math.round((1.1 - f.t) * 10), X = wx(f.p.x), Y = wy(f.p.y) - 40 - up, t = f.text; box(c, X - tw(t) / 2 - 2, Y - 2, tw(t) + 4, 9, f.good ? 'rgba(180,120,0,.9)' : 'rgba(40,46,60,.85)'); text(c, t, X - tw(t) / 2, Y, '#fff', 1); }
      });
      if (m.fight) { const F = m.fight; if (F.stage === 'face' || F.stage === 'shove') { const X = wx((F.a.x + F.b.x) / 2), Y = wy((F.a.y + F.b.y) / 2) - 24; if (Math.floor(V.t * 8) % 2) { c.fillStyle = '#ffd23f'; c.fillRect(X - 1, Y - 3, 2, 2); c.fillRect(X - 3, Y - 1, 2, 2); c.fillRect(X + 1, Y + 1, 2, 2); c.fillRect(X - 1, Y + 3, 2, 2); } } }
      m.fx.forEach(f => { if (f.k === 'post') { c.fillStyle = '#fff'; for (let i = 0; i < 4; i++) c.fillRect(wx(f.x) + [-3, 3, 0, 0][i], wy(f.y) - 10 + [0, 0, -3, 3][i], 1, 1); } });
    }
    V.flashes.forEach(f => { c.fillStyle = '#ffffff'; c.fillRect(wx(f.x), wy(f.y) - 6, 2, 2); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(wx(f.x) - 2, wy(f.y) - 8, 6, 6); });
    c.restore();
    // weather, night, fade
    weather(c);
    if (V.prep.night) {
      c.fillStyle = 'rgba(4,8,30,.5)'; c.fillRect(0, 0, VW, VH);
      c.globalCompositeOperation = 'lighter';
      [[-MX + 3.5, -MY + 2], [LEN + MX - 4, -MY + 2], [-MX + 3.5, WID + MY - 2], [LEN + MX - 4, WID + MY - 2]].forEach(([x, y]) => {
        const sx = wx(x) - ox, sy = wy(y) - oy, g = c.createRadialGradient(sx, sy, 10, sx, sy, 520);
        g.addColorStop(0, 'rgba(255,248,210,.16)'); g.addColorStop(1, 'rgba(255,248,210,0)'); c.fillStyle = g; c.fillRect(0, 0, VW, VH);
      });
      c.globalCompositeOperation = 'source-over';
    }
    if (V.scene === 'match') { if (V.replay) drawReplay(c); else hud(c); }
    else { const t1 = V.prep.H.name + ' v ' + V.prep.A.name; box(c, VW / 2 - tw(t1) / 2 - 6, 6, tw(t1) + 12, 24);
      if (V.stare && V.stare.on) { const t2 = 'STARE-DOWN: YOU AND ' + V.stare.f.p.short.toUpperCase(); box(c, VW / 2 - tw(t2) / 2 - 6, 34, tw(t2) + 12, 13, 'rgba(160,20,30,.9)'); text(c, t2, VW / 2 - tw(t2) / 2, 37, '#fff'); } text(c, t1, VW / 2 - tw(t1) / 2, 10, '#fff'); text(c, 'SPACE / TAP: KICK OFF', VW / 2 - tw('SPACE / TAP: KICK OFF') / 2, 20, '#ffd23f', 1); }
    if (V.fade > 0) { c.fillStyle = `rgba(0,0,0,${V.fade})`; c.fillRect(0, 0, VW, VH); }
  }
  const PE_look = card => { const h = k => PE.hash(card.id + k); if (card.user) { const l = S.user.look || {}; return { skin: l.skin || 0, hair: l.hair || 0, hairColor: l.hairColor || 0, beard: l.beard || 0, boots: l.boots || 0, build: 0 }; } return { skin: Math.floor(h('s') * 6), hair: Math.floor(h('h') * 18), hairColor: Math.floor(h('c') * 6), beard: h('b') < 0.3 ? Math.floor(h('d') * 4) : 0, boots: Math.floor(h('o') * 6), build: h('u') < 0.35 ? 1 : 0 }; };
  function weather(c) {
    const k = V.prep.info.W && V.prep.info.W.k, VW = V.vw, VH = V.vh, dt = 1 / 60;
    if (k === 'rain' || k === 'storm') {
      c.fillStyle = k === 'storm' ? 'rgba(20,30,45,.22)' : 'rgba(30,40,55,.12)'; c.fillRect(0, 0, VW, VH);
      c.fillStyle = 'rgba(190,215,240,.55)';
      V.parts.forEach(p => { p.y += 300 * p.s * dt; p.x -= 70 * p.s * dt; if (p.y > VH) { p.y -= VH + 10; } if (p.x < 0) p.x += VW; c.fillRect(Math.round(p.x % VW), Math.round(p.y), 1, 4); });
    } else if (k === 'snow') {
      c.fillStyle = '#ffffff';
      V.parts.forEach(p => { p.y += 26 * p.s * dt; p.x += Math.sin(V.t + p.s * 9) * 12 * dt; if (p.y > VH) p.y -= VH + 5; c.fillRect(Math.round(((p.x % VW) + VW) % VW), Math.round(p.y), p.s > 1 ? 2 : 1, p.s > 1 ? 2 : 1); });
    } else if (k === 'heat') { c.fillStyle = 'rgba(255,170,60,.06)'; c.fillRect(0, 0, VW, VH); }
    else if (k === 'cloud' || k === 'cold') { c.fillStyle = 'rgba(40,50,70,.09)'; c.fillRect(0, 0, VW, VH); }
  }
  function box(c, x, y, w, h, col) { c.fillStyle = col || 'rgba(8,12,24,.82)'; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(Math.round(x), Math.round(y), Math.round(w), 1); }
  /** An angry vein above the head, pulsing. */
  function anger(c, x, y, t) {
    const big = Math.floor(t * 6) % 2, X = Math.round(x) + 5, Y = Math.round(y);
    const P = [[0, 1], [1, 0], [1, 1], [3, 0], [3, 1], [4, 1], [0, 3], [1, 3], [1, 4], [3, 3], [4, 3], [3, 4]];
    c.fillStyle = OUT; P.forEach(([i, j]) => c.fillRect(X + i * (1 + big) - 1, Y + j * (1 + big) - 1, 3 + big, 3 + big));
    c.fillStyle = '#ff3b3b'; P.forEach(([i, j]) => c.fillRect(X + i * (1 + big), Y + j * (1 + big), 1 + big, 1 + big));
  }
  function bubble(c, x, y, s) {
    const w = tw(s) + 6; x = Math.round(x - w / 2); y = Math.round(y);
    c.fillStyle = OUT; c.fillRect(x - 1, y - 1, w + 2, 11); c.fillStyle = '#fff'; c.fillRect(x, y, w, 9); c.fillRect(x + w / 2 - 1, y + 9, 3, 2); c.fillRect(x + w / 2, y + 11, 1, 1);
    text(c, s, x + 3, y + 2, '#111', 1, null);
  }
  function marker(c, x, y, p) {
    c.fillStyle = OUT; c.fillRect(x - 3, y - 1, 7, 4); c.fillStyle = '#ffd23f'; c.fillRect(x - 2, y, 5, 1); c.fillRect(x - 1, y + 1, 3, 1); c.fillRect(x, y + 2, 1, 1);
    c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(x - 6, y + 35, 12, 2); c.fillStyle = p.stam > 0.5 ? '#2fd67b' : p.stam > 0.25 ? '#f2d024' : '#e5383b'; c.fillRect(x - 6, y + 35, Math.round(12 * p.stam), 2);
    if (V.shootHeld && V.m.ball.owner === p) { const f = clamp(0.22 + V.chargeT / 0.85 * 0.78, 0.22, 1); c.fillStyle = OUT; c.fillRect(x - 9, y - 6, 18, 4); c.fillStyle = f > 0.85 ? '#e5383b' : '#ffd23f'; c.fillRect(x - 8, y - 5, Math.round(16 * f), 2); }
  }
  function clockStr(m) {
    const hEnd = [45, 90, 105, 120][m.half - 1] || 90, c = Math.min(m.clock, hEnd);
    const mm = Math.floor(c), ss = Math.floor((c - mm) * 60);
    return String(mm).padStart(2, '0') + ':' + String(ss).padStart(2, '0');
  }
  function hud(c) {
    const m = V.m, VW = V.vw, VH = V.vh, H = V.prep.H, A = V.prep.A;
    // scoreboard
    const h3 = code3(H.short || H.name), a3 = code3(A.short || A.name), sc = m.score[0] + '-' + m.score[1], clk = clockStr(m);
    const w = 4 + 3 + 14 + 4 + tw(sc) + 4 + 14 + 3 + 6 + tw(clk) + 4;
    box(c, 4, 4, w, 13);
    let x = 7;
    c.fillStyle = V.K.kit[0].shirt; c.fillRect(x, 6, 2, 9); x += 4; text(c, h3, x, 8, '#fff'); x += 14;
    box(c, x, 5, tw(sc) + 6, 11, '#f1c84b'); text(c, sc, x + 3, 8, '#111', 1, null); x += tw(sc) + 8;
    text(c, a3, x, 8, '#fff'); x += 13; c.fillStyle = V.K.kit[1].shirt; c.fillRect(x, 6, 2, 9); x += 6;
    text(c, clk, x, 8, '#9fe8ff');
    const hEnd = [45, 90, 105, 120][m.half - 1] || 90;
    const add = m.half <= 2 ? m.added[m.half - 1] : 0;
    if (add && m.clock >= hEnd - 0.5) { box(c, 4 + w + 2, 4, 14, 13, '#2fd67b'); text(c, '+' + add, 4 + w + 4, 8, '#111', 1, null); }
    // radar
    const rw = 63, rh = 41, rx = VW - rw - 4, ry = 4;
    box(c, rx, ry, rw, rh, 'rgba(10,40,20,.65)'); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(rx + rw / 2, ry, 1, rh);
    m.players.forEach(p => { if (p.off) return; c.fillStyle = p === m.ctrl ? '#ffd23f' : p.gk ? V.K.gk[p.side].shirt : V.K.kit[p.side].shirt; c.fillRect(rx + Math.round(p.x / LEN * (rw - 2)), ry + Math.round(p.y / WID * (rh - 2)), 2, 2); });
    c.fillStyle = '#fff'; c.fillRect(rx + Math.round(clamp(m.ball.x, 0, LEN) / LEN * (rw - 2)), ry + Math.round(clamp(m.ball.y, 0, WID) / WID * (rh - 2)), 1, 1);
    // who you control
    const p = m.ctrl && !m.ctrl.off ? m.ctrl : null;
    if (p) { const s = '#' + p.num + ' ' + p.short + (m.mode === 'team' && !p.card.user ? '' : ''); box(c, 4, VH - 18, tw(s) + 34, 14); text(c, s, 7, VH - 14, '#fff'); text(c, m.mode === 'team' ? 'TEAM' : 'YOU', 10 + tw(s), VH - 14, '#ffd23f'); }
    else { const s = m.U.red ? 'SENT OFF - WATCHING' : m.U.off < 999 && m.U.on >= 0 ? (m.U.injured ? 'INJURED - WATCHING' : 'SUBBED OFF') : !m.user ? (V.subMin ? 'ON THE BENCH - WARMING UP' : 'ON THE BENCH') : ''; if (s) { box(c, 4, VH - 18, tw(s) + 6, 14); text(c, s, 7, VH - 14, '#ffd23f'); } }
    // banners and boards
    if (m.banner) {
      const bw = Math.max(tw(m.banner.text, 2), tw(m.banner.sub)) + 16, by = Math.round(VH * 0.28);
      box(c, VW / 2 - bw / 2, by, bw, m.banner.sub ? 26 : 18, 'rgba(8,12,24,.88)');
      c.fillStyle = '#f1c84b'; c.fillRect(Math.round(VW / 2 - bw / 2), by, 2, m.banner.sub ? 26 : 18);
      text(c, m.banner.text, VW / 2 - tw(m.banner.text, 2) / 2, by + 4, '#fff', 2);
      if (m.banner.sub) text(c, m.banner.sub, VW / 2 - tw(m.banner.sub) / 2, by + 17, '#cfd6e6');
    }
    if (m.cardShow) { const s = (m.cardShow.c === 'red' ? 'RED CARD: ' : 'YELLOW CARD: ') + m.cardShow.p.name; box(c, VW / 2 - tw(s) / 2 - 12, VH - 40, tw(s) + 20, 13); c.fillStyle = m.cardShow.c === 'red' ? '#e5383b' : '#f2d024'; c.fillRect(Math.round(VW / 2 - tw(s) / 2 - 9), VH - 38, 5, 8); text(c, s, VW / 2 - tw(s) / 2 - 1, VH - 36, '#fff'); }
    if (m.subBoard) { const sb = m.subBoard, bx = Math.round(VW / 2 - 30), byy = VH - 58; box(c, bx, byy, 60, 16, '#111'); text(c, String(sb.outN), bx + 6, byy + 4, '#e5383b', 2, null); text(c, '>', bx + 27, byy + 6, '#fff', 1, null); text(c, String(sb.inN), bx + 36, byy + 4, '#2fd67b', 2, null); text(c, code3(m.sides[sb.side].short || m.sides[sb.side].name), bx + 22, byy - 7, '#fff'); }
    if (m.varCheck) { const on = Math.floor(V.t * 3) % 2; box(c, VW / 2 - 40, 22, 80, 16, '#26185c'); text(c, 'VAR', VW / 2 - 36, 27, on ? '#ffd23f' : '#fff'); text(c, m.varCheck.text.replace('VAR check: ', 'CHECK: '), VW / 2 - 20, 27, '#fff'); }
    // restart prompt when it is yours to take
    const R = m.restart;
    if (m.phase === 'dead' && R && R.taker && R.taker === m.ctrl && m.phaseT <= 0) {
      const can = R.type === 'freekick' || R.type === 'penalty';
      const s = V.touch ? (can ? 'PASS / THRU / HOLD SHOOT' : 'PASS / THRU') : (can ? 'J PASS  L THROUGH  HOLD K SHOOT' : 'J PASS  L THROUGH');
      const lbl = R.type === 'freekick' && R.indirect ? 'INDIRECT FREE KICK' : { drop: 'DROPPED BALL', throw: 'THROW-IN', corner: 'CORNER', freekick: 'FREE KICK', penalty: 'PENALTY', goalkick: 'GOAL KICK', kickoff: 'KICK-OFF' }[R.type] || '';
      box(c, VW / 2 - tw(s) / 2 - 5, VH - 24, tw(s) + 10, 20); text(c, lbl, VW / 2 - tw(lbl) / 2, VH - 21, '#ffd23f'); text(c, s, VW / 2 - tw(s) / 2, VH - 13, '#fff');
    } else if (V.sceneT < 9 && p && !V.touch) {
      const s = 'WASD MOVE  SHIFT SPRINT  J PASS  L THROUGH  K SHOOT  SPACE TACKLE  Q SWITCH  ESC PAUSE';
      if (tw(s) < VW - 8) { box(c, VW / 2 - tw(s) / 2 - 4, VH - 34, tw(s) + 8, 11); text(c, s, VW / 2 - tw(s) / 2, VH - 31, '#cfd6e6'); }
    }
  }
  // the dressing room before the match
  function drawRoom(c) {
    const VW = V.vw, VH = V.vh, H = V.prep.H, A = V.prep.A, mineS = V.m.userSide >= 0 ? V.m.userSide : 0, mine = [H, A][mineS], kit = V.K.kit[mineS];
    const wall = shade(mine.col[0], -0.62);
    c.fillStyle = wall; c.fillRect(0, 0, VW, VH);
    for (let x = 0; x < VW; x += 16) { c.fillStyle = shade(wall, 0.05); c.fillRect(x, 0, 1, VH * 0.62); }
    c.fillStyle = shade(mine.col[0], -0.3); c.fillRect(0, Math.round(VH * 0.2), VW, 3);
    // lockers with shirts hanging
    const xi = V.m.players.filter(p => p.side === mineS);
    const n = Math.min(14, Math.floor((VW - 20) / 26));
    for (let i = 0; i < n; i++) {
      const x = 12 + i * 26, y = Math.round(VH * 0.24);
      c.fillStyle = shade(wall, 0.12); c.fillRect(x, y, 22, 64); c.fillStyle = shade(wall, -0.2); c.fillRect(x, y, 22, 2);
      const p = xi[i]; if (!p) continue;
      const k2 = p.gk ? V.K.gk[mineS] : kit;
      c.fillStyle = OUT; c.fillRect(x + 3, y + 7, 16, 16); c.fillStyle = k2.shirt; c.fillRect(x + 4, y + 8, 14, 14); c.fillRect(x + 1, y + 8, 3, 6); c.fillRect(x + 18, y + 8, 3, 6);
      if (k2.pat === 1) { c.fillStyle = k2.sec; for (let j = 0; j < 14; j += 4) c.fillRect(x + 4 + j, y + 8, 2, 14); }
      text(c, String(p.num), x + 11 - tw(String(p.num)) / 2, y + 12, k2.num, 1, null);
      c.fillStyle = Art.BOOTS[(p.look.boots || 0) % 6][1]; c.fillRect(x + 5, y + 54, 5, 3); c.fillRect(x + 12, y + 54, 5, 3);
      if (p.card.user) text(c, 'YOU', x + 5, y + 30, '#ffd23f', 1);
    }
    // bench and floor
    c.fillStyle = '#6b4a2b'; c.fillRect(0, Math.round(VH * 0.56), VW, 7); c.fillStyle = '#4a3220'; c.fillRect(0, Math.round(VH * 0.56) + 7, VW, 3);
    c.fillStyle = '#2a2f3a'; c.fillRect(0, Math.round(VH * 0.62), VW, VH);
    for (let x = 0; x < VW; x += 12) for (let y = Math.round(VH * 0.62); y < VH; y += 12) { c.fillStyle = (x + y) % 24 ? '#2f3542' : '#262b36'; c.fillRect(x, y, 12, 12); }
    // the tactics board
    const bx = VW - 112, by = 8; box(c, bx, by, 104, 42, '#e9edf2'); c.fillStyle = '#2f7d3a'; c.fillRect(bx + 3, by + 3, 98, 36); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(bx + 52, by + 3, 1, 36);
    xi.forEach(p => { const d = p.depth, l = p.lat; c.fillStyle = p.card.user ? '#ffd23f' : kit.shirt; c.fillRect(bx + 4 + Math.round(d * 92), by + 20 + Math.round(l * 15), 3, 3); });
    text(c, mine.form || '', bx + 4, by + 34, '#fff', 1);
    // the players on the bench and the manager
    const sitY = Math.round(VH * 0.62);
    xi.slice(0, 7).forEach((p, i) => { const P = p.view || (p.view = lookP(p, V.K)); drawFig(c, P, 'sit', 0, 'S', 30 + i * 22, sitY + 2); });
    const me = V.m.user || null;
    if (me) { const P = me.view || (me.view = lookP(me, V.K)); drawFig(c, P, 'sit', 0, 'S', 30 + 7 * 22 + 6, sitY + 2); text(c, 'YOU', 30 + 7 * 22, sitY - 32, '#ffd23f'); }
    const mx2 = VW - 60, my2 = Math.round(VH * 0.8);
    drawFig(c, V.mgrP[mineS], Math.floor(V.t * 1.5) % 3 === 0 ? 'point' : 'idle', 0, 'S', mx2, my2);
    // the talk
    const lines = V.talk, shown = Math.min(lines.length, 1 + Math.floor(V.sceneT / 2.2));
    const tb = Math.round(VH * 0.66);
    box(c, 8, tb, VW - 90, 12 + shown * 9, 'rgba(8,12,24,.86)');
    text(c, (mine.mgr || 'The manager').toUpperCase() + ':', 13, tb + 3, '#f1c84b');
    lines.slice(0, shown).forEach((l, i) => text(c, l.length * 4 > VW - 100 ? l.slice(0, Math.floor((VW - 100) / 4) - 1) + '.' : l, 13, tb + 12 + i * 9, '#fff', 1, null));
    // match card
    const W = V.prep.info.W || {}, CR = V.prep.info.CR || {};
    const t1 = `${H.name} v ${A.name}`, t2 = `${V.prep.info.name || ''}${V.prep.info.round ? ' - ' + V.prep.info.round : ''}`, t3 = `REF: ${V.ref.name} (${V.ref.kind})  ${W.label || ''} ${W.temp != null ? W.temp + 'C' : ''}  ${CR.n ? CR.n.toLocaleString('en-GB') + ' FANS' : ''}  ${V.prep.night ? 'NIGHT' : 'DAY'}`;
    box(c, 8, 4, Math.max(tw(t1), tw(t2), tw(t3)) + 10, 31);
    text(c, t1, 13, 8, '#fff'); text(c, t2, 13, 17, '#9fe8ff'); text(c, t3, 13, 26, '#cfd6e6');
    const hint = 'SPACE / TAP: WALK OUT'; box(c, VW / 2 - tw(hint) / 2 - 5, VH - 15, tw(hint) + 10, 12); text(c, hint, VW / 2 - tw(hint) / 2, VH - 12, Math.floor(V.t * 2) % 2 ? '#ffd23f' : '#fff');
  }

  // ---------- panels ----------
  function stats(m) {
    const cnt = (t, s) => m.events.filter(e => e.t === t && e.side === s).length;
    const pt = m.rec.poss[0] + m.rec.poss[1] || 1;
    return [['Possession', Math.round(m.rec.poss[0] / pt * 100) + '%', Math.round(m.rec.poss[1] / pt * 100) + '%'], ['Shots', m.rec.shots[0], m.rec.shots[1]], ['Saves', cnt('save', 1), cnt('save', 0)],
      ['Passes', m.rec.passes[0], m.rec.passes[1]], ['Pass accuracy', Math.round(m.rec.passOk[0] / Math.max(1, m.rec.passes[0]) * 100) + '%', Math.round(m.rec.passOk[1] / Math.max(1, m.rec.passes[1]) * 100) + '%'],
      ['Corners', cnt('corner', 0), cnt('corner', 1)], ['Fouls', cnt('foul', 0), cnt('foul', 1)], ['Offsides', cnt('offside', 0), cnt('offside', 1)], ['Yellow cards', cnt('yellow', 0), cnt('yellow', 1)], ['Red cards', cnt('red', 0), cnt('red', 1)]];
  }
  const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  function nameOf(m, id) { const p = m.players.find(q => q.id === id); return p ? p.name : (id === 'U' ? S.user.fn + ' ' + S.user.ln : '?'); }
  function showPanel(kind) {
    const m = V.m, el = V.root.querySelector('.pv-panel'), H = V.prep.H, A = V.prep.A, st = settings();
    V.panel = kind; el.hidden = false;
    V.keys.clear(); V.shootHeld = false; V.sprintHeld = false;
    const score = `<div class="pv-score"><span>${esc(H.name)}</span><b>${m.score[0]} - ${m.score[1]}</b><span>${esc(A.name)}</span></div>`;
    const goals = m.events.filter(e => e.t === 'goal').map(e => `<li>${e.m}' ${esc(e.own ? e.own + ' (og)' : nameOf(m, e.pid))} <i>${esc(m.sides[e.side].short || m.sides[e.side].name)}</i></li>`).join('');
    const tbl = `<table class="pv-st">${stats(m).map(r => `<tr><td>${r[1]}</td><th>${r[0]}</th><td>${r[2]}</td></tr>`).join('')}</table>`;
    const U = m.U, mine = m.userSide >= 0;
    const you = mine && (U.on >= 0) ? `<p class="pv-you"><b>You:</b> ${U.goals} goal${U.goals === 1 ? '' : 's'}, ${U.assists} assist${U.assists === 1 ? '' : 's'}, ${U.shots} shot${U.shots === 1 ? '' : 's'}, ${U.passOk}/${U.passes} passes, ${U.tackles} tackles${U.yellow ? ', booked' : ''}${U.red ? ', sent off' : ''}${U.injured ? ', injured' : ''}</p>` : mine ? '<p class="pv-you">You did not get on.</p>' : '';
    let body = '';
    if (kind === 'pause') {
      const mm = st.matchMin || T.matchRealMinutes;
      body = `<h2>Paused</h2>${score}
        <div class="pv-grid">
          <button class="primary" data-pv="resume">Resume</button>
          <button data-pv="sim">Simulate the rest</button>
          <button data-pv="ctrl">Control: ${m.mode === 'team' ? 'whole team' : 'your player'}</button>
          <button data-pv="assist">Auto-positioning: ${st.assist === false ? 'off' : 'on'}</button>
          <button data-pv="touch">Touch controls: ${V.touch ? 'on' : 'off'}</button>
          <button data-pv="sound">Sound: ${window.isMuted && isMuted() ? 'off' : 'on'}</button>
          <button data-pv="zoom">Camera: ${CAM_NAMES[camIx()]}</button>
          <button data-pv="fs">Full screen</button>
          <button data-pv="replays">Goal replays: ${st.replays === false ? 'off' : 'on'}</button>
          <button data-pv="len">Match length: ${mm} min${mm !== Math.round(m.len / 60) ? ' (next match)' : ''}</button>
        </div>
        <p class="pv-help"><b>Keys:</b> WASD or arrows move · Shift sprint · G dive (go down near a defender: the referee may book you) · R deliberate foul (shirt pull or trip; stops a counter, costs a card) · F full screen · + and - zoom · J/Z pass · L/C through ball · K/X shoot (hold for power, aim with up/down) · Space/V tackle (hold a direction and sprint to slide) · E/B skill move (no direction: stepover or fake shot near goal; forward: elastico, or a nutmeg through a defender in front; back: drag back, with sprint a Cruyff turn; sideways: roulette or body feint) · hold Shoot and tap Through to chip, tap Skill to fake the shot · Q/Tab switch player · Esc/P pause. Off the ball, Pass calls for it and Through asks for the run in behind; when defending, Pass sends a team-mate to press.</p>`;
    } else if (kind === 'ht' || kind === 'et') {
      const diff = m.score[mine ? m.userSide : 0] - m.score[mine ? 1 - m.userSide : 1];
      const talk = diff > 0 ? 'Good half. Same again, don\u2019t sit back.' : diff < 0 ? 'Not good enough. Win your duels and move the ball quicker.' : 'It\u2019s there for us. Be braver in the final third.';
      body = `<h2>${kind === 'et' ? 'Extra time' : 'Half-time'}</h2>${score}<ul class="pv-goals">${goals}</ul>${tbl}${you}<p class="pv-talk"><b>${esc((m.sides[mine ? m.userSide : 0].mgr) || 'Manager')}:</b> ${talk}</p>
        <div class="pv-grid"><button class="primary" data-pv="half">${kind === 'et' ? 'Play on' : 'Second half'}</button><button data-pv="sim">Simulate the rest</button></div>`;
    } else if (kind === 'ft') {
      const level = m.needWinner && m.score[0] === m.score[1] && !m.agg;
      body = `<h2>Full time</h2>${score}<ul class="pv-goals">${goals}</ul>${level ? '<p class="pv-talk">Level after extra time: a penalty shoot-out decides it. The kicks are in the match report.</p>' : ''}${tbl}${you}
        <div class="pv-grid"><button class="primary" data-pv="end">Continue to the match report</button></div>`;
    }
    el.innerHTML = `<div class="pv-card">${body}</div>`;
  }
  function hidePanel() { V.panel = null; V.root.querySelector('.pv-panel').hidden = true; }
  function togglePause() { if (!V || V.scene !== 'match') return; if (V.panel === 'pause') { hidePanel(); V.paused = false; } else if (!V.panel) { V.paused = true; showPanel('pause'); } }

  return { open, close, active, referee, kits, _v: () => V, _parts: { text, tw, spriteFor, lookP, code3, figure, poseOf, drawFig } };
})();
