// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does living the week feel like a living football world that keeps producing stories?
// Date: 2026-12-21
// Iso: the isometric pixel drawing kit for the town and its rooms. A tile is 32x16 screen pixels (2:1),
// heights are in screen pixels. Shapes are filled row by row with whole pixels (no smoothing), so edges
// step cleanly like hand-made pixel art. A "pen" draws one object (a building, a tree, a sofa) into its own
// small canvas, built once and cached; the scene then only copies images and sorts them by depth.
'use strict';

const Iso = (() => {
  const HW = 16, HH = 8;
  /** World (tiles x, y; height z in pixels) to screen pixels. */
  const pt = (x, y, z) => [Math.round((x - y) * HW), Math.round((x + y) * HH - (z || 0))];
  const H = (k, s) => PitchEngine.hash(k + '|' + s);
  const hex2 = h => { h = (h || '#888').replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const rgb = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  /** Lighter (f > 0) or darker (f < 0). */
  const shade = (h, f) => { const c = hex2(h); return rgb(c.map(v => f >= 0 ? v + (255 - v) * f : v * (1 + f))); };
  const mix = (a, b, t) => { const x = hex2(a), y = hex2(b); return rgb(x.map((v, i) => v + (y[i] - v) * t)); };

  function canvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; }

  /** A convex polygon, filled a pixel row at a time (no anti-aliasing). */
  function poly(c, P, col) {
    c.fillStyle = col;
    let y0 = Infinity, y1 = -Infinity;
    for (const p of P) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    y0 = Math.floor(y0); y1 = Math.ceil(y1);
    for (let y = y0; y < y1; y++) {
      const yy = y + 0.5; let a = Infinity, b = -Infinity;
      for (let i = 0; i < P.length; i++) {
        const p = P[i], q = P[(i + 1) % P.length];
        if ((p[1] <= yy && q[1] > yy) || (q[1] <= yy && p[1] > yy)) { const x = p[0] + (yy - p[1]) / (q[1] - p[1]) * (q[0] - p[0]); if (x < a) a = x; if (x > b) b = x; }
      }
      if (b > a) { const xa = Math.round(a), xb = Math.round(b); if (xb > xa) c.fillRect(xa, y, xb - xa, 1); }
    }
  }
  /** A one-pixel line. */
  function line(c, x0, y0, x1, y1, col) {
    c.fillStyle = col; x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx - dy;
    for (let i = 0; i < 2000; i++) { c.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 > -dy) { e -= dy; x0 += sx; } if (e2 < dx) { e += dx; y0 += sy; } }
  }
  /** A filled pixel disc. */
  function disc(c, cx, cy, r, col) { c.fillStyle = col; cx = Math.round(cx); cy = Math.round(cy); for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j) * 1.0); c.fillRect(cx - w, cy + Math.round(j * 0.8), w * 2 + 1, 1); } }

  /** Pixel text (the game's 3x5 font) laid flat on a wall: plane 'y' runs down-right, plane 'x' up-right. */
  function wallText(c, s, sx, sy, col, plane, k, sh) {
    const P = PitchView._parts; k = k || 1;
    const w = P.tw(s, k) + 2, h = 6 * k + 2;
    const [t, tc] = canvas(w, h);
    P.text(tc, s, 1, 1, col, k, sh === undefined ? null : sh);
    c.save();
    if (plane === 'y') c.setTransform(1, 0.5, 0, 1, Math.round(sx), Math.round(sy));
    else if (plane === 'x') c.setTransform(1, -0.5, 0, 1, Math.round(sx), Math.round(sy));
    else c.setTransform(1, 0, 0, 1, Math.round(sx), Math.round(sy));
    c.drawImage(t, 0, 0);
    c.restore();
    return w;
  }

  /** A pen for one object: footprint w x d tiles, up to h pixels tall, plus a margin. Origin = the object's (0,0,0). */
  function pen(w, d, h, m) {
    m = m == null ? 4 : m;
    const cw = (w + d) * HW + m * 2, ch = (w + d) * HH + h + m * 2;
    const [cv, c] = canvas(cw, ch);
    const ox = d * HW + m, oy = h + m;
    const P = (x, y, z) => [ox + Math.round((x - y) * HW), oy + Math.round((x + y) * HH - (z || 0))];
    const E = {
      cv, c, ox, oy, P,
      poly: (pts, col) => poly(c, pts.map(p => P(p[0], p[1], p[2])), col),
      /** A box: top, front-left (+y) and front-right (+x) faces, with darker outlines. */
      box(x, y, z, bw, bd, bh, col, o) {
        o = o || {};
        const top = o.top || shade(col, 0.18), left = o.left || col, right = o.right || shade(col, -0.22);
        if (bh > 0) {
          E.poly([[x, y + bd, z], [x + bw, y + bd, z], [x + bw, y + bd, z + bh], [x, y + bd, z + bh]], left);
          E.poly([[x + bw, y, z], [x + bw, y + bd, z], [x + bw, y + bd, z + bh], [x + bw, y, z + bh]], right);
        }
        E.poly([[x, y, z + bh], [x + bw, y, z + bh], [x + bw, y + bd, z + bh], [x, y + bd, z + bh]], top);
        if (o.edge !== false) {
          const ec = o.edge || shade(col, -0.5);
          const L = (a, b) => { const p = P(...a), q = P(...b); line(c, p[0], p[1], q[0], q[1], ec); };
          L([x, y, z + bh], [x + bw, y, z + bh]); L([x, y, z + bh], [x, y + bd, z + bh]);
          L([x, y + bd, z + bh], [x, y + bd, z]); L([x + bw, y, z + bh], [x + bw, y, z]);
          L([x, y + bd, z], [x + bw, y + bd, z]); L([x + bw, y + bd, z], [x + bw, y, z]);
          if (o.hi !== false) { const hc = o.hi || shade(top, 0.25); const p = P(x + bw, y + bd, z + bh), q = P(x + bw, y + bd, z); line(c, p[0], p[1] + 1, q[0], q[1] - 1, shade(right, 0.12)); const a = P(x, y + bd, z + bh), b = P(x + bw, y + bd, z + bh); line(c, a[0] + 1, a[1], b[0] - 1, b[1], hc); }
        }
      },
      /** A rectangle on the plane y = const (the front-left wall): x from x0 to x1, height z0 to z1. */
      qy(x0, x1, y, z0, z1, col) { E.poly([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], col); },
      /** A rectangle on the plane x = const (the front-right wall): y from y0 to y1. */
      qx(x, y0, y1, z0, z1, col) { E.poly([[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]], col); },
      /** A flat rectangle at height z. */
      qz(x0, y0, x1, y1, z, col) { E.poly([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], col); },
      ln(a, b, col) { const p = P(...a), q = P(...b); line(c, p[0], p[1], q[0], q[1], col); },
      px(x, y, z, col, w, h) { const p = P(x, y, z); c.fillStyle = col; c.fillRect(p[0], p[1], w || 1, h || 1); },
      disc(x, y, z, r, col) { const p = P(x, y, z); disc(c, p[0], p[1], r, col); },
      /** Text on the plane y = const starting at x, z is the top of the letters. */
      ty(s, x, y, z, col, k, sh) { const p = P(x, y, z); return wallText(c, s, p[0], p[1], col, 'y', k, sh); },
      tx(s, x, y, z, col, k, sh) { const p = P(x, y, z); return wallText(c, s, p[0], p[1], col, 'x', k, sh); },
      /** A window on a y-plane wall: frame, glass with a glint, sill. lit: the room is lit. */
      winY(x0, x1, y, z0, z1, o) { o = o || {}; const fr = o.frame || '#e8e4da', gl = o.lit ? (o.litc || '#ffd98a') : (o.glass || '#5f87a8'); E.qy(x0, x1, y, z0, z1, fr); E.qy(x0 + 0.05, x1 - 0.05, y, z0 + 1, z1 - 1, gl); if (!o.lit) { E.qy(x0 + 0.08, x0 + (x1 - x0) * 0.35, y, z0 + (z1 - z0) * 0.45, z1 - 2, shade(gl, 0.25)); } if (o.mull !== false && x1 - x0 > 0.45) E.qy((x0 + x1) / 2 - 0.02, (x0 + x1) / 2 + 0.02, y, z0 + 1, z1 - 1, fr); E.qy(x0 - 0.04, x1 + 0.04, y, z0 - 1, z0, shade(fr, -0.25)); },
      winX(x, y0, y1, z0, z1, o) { o = o || {}; const fr = o.frame || '#e8e4da', gl = o.lit ? (o.litc || '#ffd98a') : (o.glass || '#4d7393'); E.qx(x, y0, y1, z0, z1, fr); E.qx(x, y0 + 0.05, y1 - 0.05, z0 + 1, z1 - 1, gl); if (!o.lit) E.qx(x, y1 - (y1 - y0) * 0.35, y1 - 0.08, z0 + (z1 - z0) * 0.45, z1 - 2, shade(gl, 0.2)); if (o.mull !== false && y1 - y0 > 0.45) E.qx(x, (y0 + y1) / 2 - 0.02, (y0 + y1) / 2 + 0.02, z0 + 1, z1 - 1, fr); E.qx(x, y0 - 0.04, y1 + 0.04, z0 - 1, z0, shade(fr, -0.25)); },
      /** A striped awning sticking out of a y-plane wall. */
      awnY(x0, x1, y, z, col, col2, depth) { depth = depth || 0.5; for (let i = 0, n = Math.max(2, Math.round((x1 - x0) * 5)); i < n; i++) { const a = x0 + (x1 - x0) * i / n, b = x0 + (x1 - x0) * (i + 1) / n; E.poly([[a, y, z], [b, y, z], [b, y + depth, z - 6], [a, y + depth, z - 6]], i % 2 ? col2 : col); E.qy(a, b, y + depth, z - 9, z - 6, shade(i % 2 ? col2 : col, -0.15)); } },
      awnX(x, y0, y1, z, col, col2, depth) { depth = depth || 0.5; for (let i = 0, n = Math.max(2, Math.round((y1 - y0) * 5)); i < n; i++) { const a = y0 + (y1 - y0) * i / n, b = y0 + (y1 - y0) * (i + 1) / n; E.poly([[x, a, z], [x, b, z], [x + depth, b, z - 6], [x + depth, a, z - 6]], i % 2 ? col2 : col); E.qx(x + depth, a, b, z - 9, z - 6, shade(i % 2 ? col2 : col, -0.25)); } },
      /** A door on a y-plane wall (open: dark doorway). */
      doorY(x0, x1, y, h, col, open) { E.qy(x0 - 0.05, x1 + 0.05, y, 0, h + 2, shade(col, -0.35)); E.qy(x0, x1, y, 0, h, open ? '#1a1a22' : col); if (!open) { E.qy(x0 + 0.06, x1 - 0.06, y, h * 0.45, h - 3, shade(col, 0.35)); E.px(x1 - 0.12, y, h * 0.45, '#e2c541'); } },
      doorX(x, y0, y1, h, col, open) { E.qx(x, y0 - 0.05, y1 + 0.05, 0, h + 2, shade(col, -0.35)); E.qx(x, y0, y1, 0, h, open ? '#1a1a22' : col); if (!open) { E.qx(x, y0 + 0.06, y1 - 0.06, h * 0.45, h - 3, shade(col, 0.35)); E.px(x, y0 + 0.12, h * 0.45, '#e2c541'); } },
    };
    return E;
  }

  const cache = new Map();
  /** Build once: key -> {cv, ox, oy}. */
  function sprite(key, build) { let s = cache.get(key); if (!s) { s = build(); cache.set(key, s); if (cache.size > 900) { const k0 = cache.keys().next().value; cache.delete(k0); } } return s; }
  function clear() { cache.clear(); }

  return { HW, HH, pt, H, shade, mix, hex2, canvas, poly, line, disc, wallText, pen, sprite, clear };
})();
