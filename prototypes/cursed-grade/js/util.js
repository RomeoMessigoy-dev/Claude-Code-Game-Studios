// PROTOTYPE - NOT FOR PRODUCTION
// Question: does moving and fighting as a sorcerer feel fluid and powerful enough that you want to keep going from Grade 4 toward Special Grade?
// Date: 2026-12-19
// util.js — math helpers, the 5x7 bitmap font, and pixel-exact drawing primitives.
'use strict';

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const dist2 = (ax, ay, bx, by) => (ax - bx) * (ax - bx) + (ay - by) * (ay - by);
const dist = (ax, ay, bx, by) => Math.sqrt(dist2(ax, ay, bx, by));
const rand = (a, b) => a + (b - a) * rng();
const randi = (a, b) => Math.floor(a + (b - a + 1) * rng());
const pick = arr => arr[Math.floor(rng() * arr.length)];
const sign = v => (v < 0 ? -1 : 1);
const approach = (v, t, d) => (v < t ? Math.min(v + d, t) : Math.max(v - d, t));
const angleDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
/** Deterministic hash for decoration that must not touch the gameplay rng. */
function hash2(x, y, s = 0) {
  let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function hexToRgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function rgbToHex(r, g, b) { return '#' + ((1 << 24) | (clamp(r | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(b | 0, 0, 255)).toString(16).slice(1); }
/** Lighten (k>0) or darken (k<0) a hex colour. */
function shade(h, k) {
  const [r, g, b] = hexToRgb(h);
  return k >= 0 ? rgbToHex(r + (255 - r) * k, g + (255 - g) * k, b + (255 - b) * k) : rgbToHex(r * (1 + k), g * (1 + k), b * (1 + k));
}
function mix(a, b, t) { const A = hexToRgb(a), B = hexToRgb(b); return rgbToHex(lerp(A[0], B[0], t), lerp(A[1], B[1], t), lerp(A[2], B[2], t)); }
function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; }

// ---- Pixel primitives (whole pixels only, so upscaling stays crisp) -----------------------
/** Thick pixel line from (x0,y0) to (x1,y1) with a square brush of size w. */
function pxLine(g, x0, y0, x1, y1, w, col) {
  g.fillStyle = col;
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  if (!isFinite(x0 + y0 + x1 + y1)) return;
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy, o = Math.floor(w / 2), n = 0;
  for (;;) {
    g.fillRect(x0 - o, y0 - o, w, w);
    if ((x0 === x1 && y0 === y1) || ++n > 400) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}
/** Scanline fill of a polygon given as [x,y,x,y,...]. */
function pxPoly(g, pts, col) {
  g.fillStyle = col;
  let minY = 1e9, maxY = -1e9;
  for (let i = 1; i < pts.length; i += 2) { minY = Math.min(minY, pts[i]); maxY = Math.max(maxY, pts[i]); }
  if (!isFinite(minY) || !isFinite(maxY)) return;
  minY = Math.max(-200, Math.floor(minY)); maxY = Math.min(1200, Math.ceil(maxY));
  const n = pts.length / 2, xs = [];
  for (let y = minY; y < maxY; y++) {
    const yc = y + 0.5; xs.length = 0;
    for (let i = 0; i < n; i++) {
      const ax = pts[i * 2], ay = pts[i * 2 + 1], bx = pts[((i + 1) % n) * 2], by = pts[((i + 1) % n) * 2 + 1];
      if ((ay <= yc && by > yc) || (by <= yc && ay > yc)) xs.push(ax + (yc - ay) / (by - ay) * (bx - ax));
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const a = Math.round(xs[k]), b = Math.round(xs[k + 1]);
      if (b > a) g.fillRect(a, y, b - a, 1);
    }
  }
}
/** Filled pixel ellipse. */
function pxEllipse(g, cx, cy, rx, ry, col) {
  g.fillStyle = col; cx = Math.round(cx); cy = Math.round(cy);
  if (!(rx >= 0.5 && ry >= 0.5) || !isFinite(cx + cy)) return;
  rx = Math.min(rx, 1500); ry = Math.min(ry, 1500);
  for (let y = -Math.floor(ry); y <= Math.floor(ry); y++) {
    const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry))));
    g.fillRect(cx - w, cy + y, w * 2 + 1, 1);
  }
}
/** Pixel ellipse outline (ring), thickness t. */
function pxRing(g, cx, cy, rx, ry, col, t = 1) {
  g.fillStyle = col; cx = Math.round(cx); cy = Math.round(cy);
  if (!isFinite(rx + ry + cx + cy)) return;
  const steps = Math.min(2400, Math.max(12, Math.floor((rx + ry) * 1.6)));
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * TAU;
    g.fillRect(Math.round(cx + Math.cos(a) * rx) - (t >> 1), Math.round(cy + Math.sin(a) * ry) - (t >> 1), t, t);
  }
}
/** Pixel rectangle outline. */
function pxRect(g, x, y, w, h, col) { g.fillStyle = col; g.fillRect(x, y, w, 1); g.fillRect(x, y + h - 1, w, 1); g.fillRect(x, y, 1, h); g.fillRect(x + w - 1, y, 1, h); }
/** Jagged lightning bolt, used by Crimson Spark and electric techniques. */
function pxBolt(g, x0, y0, x1, y1, col, w = 1, jag = 4, seed = 0) {
  const n = Math.min(120, Math.max(3, Math.floor(dist(x0, y0, x1, y1) / 5) || 3));
  let px = x0, py = y0;
  for (let i = 1; i <= n; i++) {
    const t = i / n, j = i === n ? 0 : (hash2(i, seed, 7) - 0.5) * jag * 2;
    const nx = lerp(x0, x1, t) + j, ny = lerp(y0, y1, t) + (hash2(seed, i, 3) - 0.5) * jag;
    pxLine(g, px, py, nx, ny, w, col); px = nx; py = ny;
  }
}

// ---- 5x7 bitmap font: every word in the game is drawn in it -------------------------------
const FONT_SRC = {
  A: '.###.,#...#,#...#,#####,#...#,#...#,#...#', B: '####.,#...#,#...#,####.,#...#,#...#,####.',
  C: '.###.,#...#,#....,#....,#....,#...#,.###.', D: '####.,#...#,#...#,#...#,#...#,#...#,####.',
  E: '#####,#....,#....,####.,#....,#....,#####', F: '#####,#....,#....,####.,#....,#....,#....',
  G: '.###.,#...#,#....,#.###,#...#,#...#,.####', H: '#...#,#...#,#...#,#####,#...#,#...#,#...#',
  I: '.###.,..#..,..#..,..#..,..#..,..#..,.###.', J: '..###,...#.,...#.,...#.,#..#.,#..#.,.##..',
  K: '#...#,#..#.,#.#..,##...,#.#..,#..#.,#...#', L: '#....,#....,#....,#....,#....,#....,#####',
  M: '#...#,##.##,#.#.#,#.#.#,#...#,#...#,#...#', N: '#...#,#...#,##..#,#.#.#,#..##,#...#,#...#',
  O: '.###.,#...#,#...#,#...#,#...#,#...#,.###.', P: '####.,#...#,#...#,####.,#....,#....,#....',
  Q: '.###.,#...#,#...#,#...#,#.#.#,#..#.,.##.#', R: '####.,#...#,#...#,####.,#.#..,#..#.,#...#',
  S: '.####,#....,#....,.###.,....#,....#,####.', T: '#####,..#..,..#..,..#..,..#..,..#..,..#..',
  U: '#...#,#...#,#...#,#...#,#...#,#...#,.###.', V: '#...#,#...#,#...#,#...#,#...#,.#.#.,..#..',
  W: '#...#,#...#,#...#,#.#.#,#.#.#,#.#.#,.#.#.', X: '#...#,#...#,.#.#.,..#..,.#.#.,#...#,#...#',
  Y: '#...#,#...#,.#.#.,..#..,..#..,..#..,..#..', Z: '#####,....#,...#.,..#..,.#...,#....,#####',
  0: '.###.,#...#,#..##,#.#.#,##..#,#...#,.###.', 1: '..#..,.##..,..#..,..#..,..#..,..#..,.###.',
  2: '.###.,#...#,....#,...#.,..#..,.#...,#####', 3: '####.,....#,....#,.###.,....#,....#,####.',
  4: '...#.,..##.,.#.#.,#..#.,#####,...#.,...#.', 5: '#####,#....,####.,....#,....#,#...#,.###.',
  6: '.###.,#....,#....,####.,#...#,#...#,.###.', 7: '#####,....#,...#.,..#..,.#...,.#...,.#...',
  8: '.###.,#...#,#...#,.###.,#...#,#...#,.###.', 9: '.###.,#...#,#...#,.####,....#,....#,.###.',
  '.': '.....,.....,.....,.....,.....,.....,..#..', ',': '.....,.....,.....,.....,.....,..#..,.#...',
  '!': '..#..,..#..,..#..,..#..,..#..,.....,..#..', '?': '.###.,#...#,....#,...#.,..#..,.....,..#..',
  ':': '.....,..#..,.....,.....,.....,..#..,.....', '-': '.....,.....,.....,.###.,.....,.....,.....',
  '+': '.....,..#..,..#..,#####,..#..,..#..,.....', '/': '....#,....#,...#.,..#..,.#...,#....,#....',
  "'": '..#..,..#..,.....,.....,.....,.....,.....', '"': '.#.#.,.#.#.,.....,.....,.....,.....,.....',
  '(': '...#.,..#..,.#...,.#...,.#...,..#..,...#.', ')': '.#...,..#..,...#.,...#.,...#.,..#..,.#...',
  '%': '##..#,##..#,...#.,..#..,.#...,#..##,#..##', '<': '...#.,..#..,.#...,#....,.#...,..#..,...#.',
  '>': '.#...,..#..,...#.,....#,...#.,..#..,.#...', '[': '.###.,.#...,.#...,.#...,.#...,.#...,.###.',
  ']': '.###.,...#.,...#.,...#.,...#.,...#.,.###.', '=': '.....,.....,#####,.....,#####,.....,.....',
  '*': '.....,#.#.#,.###.,#####,.###.,#.#.#,.....', '_': '.....,.....,.....,.....,.....,.....,#####',
  '#': '.#.#.,#####,.#.#.,.#.#.,.#.#.,#####,.#.#.', '&': '.##..,#..#.,#.#..,.#...,#.#.#,#..#.,.##.#',
  '^': '..#..,.###.,#.#.#,..#..,..#..,..#..,..#..', '~': '.....,.....,.#...,#.#.#,...#.,.....,.....',
  '|': '..#..,..#..,..#..,..#..,..#..,..#..,..#..', '$': '#...#,.#.#.,#####,..#..,#####,..#..,..#..', // $ draws a yen sign
};
const GLYPH = {};
for (const k in FONT_SRC) GLYPH[k] = FONT_SRC[k].split(',');
const fontAtlas = new Map();
/** A per-colour atlas of all glyphs at 1px scale, built on first use. */
function glyphAtlas(col) {
  let a = fontAtlas.get(col);
  if (a) return a;
  const keys = Object.keys(GLYPH);
  const [c, g] = makeCanvas(keys.length * 6, 7);
  g.fillStyle = col;
  const idx = {};
  keys.forEach((k, i) => { idx[k] = i; GLYPH[k].forEach((row, y) => { for (let x = 0; x < 5; x++) if (row[x] === '#') g.fillRect(i * 6 + x, y, 1, 1); }); });
  a = { c, idx }; fontAtlas.set(col, a); return a;
}
/** Width in pixels of a string at scale s. */
function textWidth(str, s = 2) { return String(str).length * 6 * s - s; }
/**
 * Draw text in the bitmap font. align: 'left' | 'center' | 'right'. shadow: colour of a
 * 1-unit drop outline, or null.
 */
function ptext(g, str, x, y, s = 2, col = '#fff', align = 'left', shadow = '#000') {
  str = String(str).toUpperCase();
  const w = textWidth(str, s);
  let x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  x0 = Math.round(x0); y = Math.round(y);
  const prev = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false;
  const pass = (c, ox, oy) => {
    const a = glyphAtlas(c);
    for (let i = 0; i < str.length; i++) {
      const ch = str[i], k = a.idx[ch];
      if (k === undefined) continue;
      g.drawImage(a.c, k * 6, 0, 5, 7, x0 + i * 6 * s + ox, y + oy, 5 * s, 7 * s);
    }
  };
  if (shadow) { pass(shadow, s, s); pass(shadow, -Math.max(1, s >> 1), 0); pass(shadow, 0, -Math.max(1, s >> 1)); }
  pass(col, 0, 0);
  g.imageSmoothingEnabled = prev;
  return w;
}
/** Word-wrap a string to lines of at most n characters. */
function wrap(str, n) {
  const out = []; let line = '';
  for (const w of String(str).split(' ')) {
    if ((line + ' ' + w).trim().length > n) { if (line) out.push(line); line = w; } else line = (line + ' ' + w).trim();
  }
  if (line) out.push(line);
  return out;
}
/** Framed UI panel in the game's pixel style. */
function panel(g, x, y, w, h, fill = 'rgba(12,10,22,0.86)', edge = '#5a4f86', s = 2) {
  x = Math.round(x); y = Math.round(y);
  g.fillStyle = fill; g.fillRect(x, y, w, h);
  g.fillStyle = edge; g.fillRect(x, y, w, s); g.fillRect(x, y + h - s, w, s); g.fillRect(x, y, s, h); g.fillRect(x + w - s, y, s, h);
  g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(x + s, y + s, w - 2 * s, s);
}
/** Horizontal resource bar with a trailing "recent damage" segment. */
function bar(g, x, y, w, h, frac, col, trail = 0, back = '#1a1424') {
  g.fillStyle = '#000'; g.fillRect(x - 2, y - 2, w + 4, h + 4);
  g.fillStyle = back; g.fillRect(x, y, w, h);
  if (trail > frac) { g.fillStyle = '#f4f0e0'; g.fillRect(x, y, Math.round(w * clamp(trail, 0, 1)), h); }
  g.fillStyle = col; g.fillRect(x, y, Math.round(w * clamp(frac, 0, 1)), h);
  g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(x, y, Math.round(w * clamp(frac, 0, 1)), Math.max(1, h >> 2));
}
