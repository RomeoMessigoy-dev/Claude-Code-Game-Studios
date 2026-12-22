// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does living the week feel like a living football world that keeps producing stories?
// Date: 2026-12-21
// IsoArt: everything in the town and its rooms, drawn in code with the Iso pen: street props (trees, lamps,
// benches, bins, bollards, planters, bus shelters, traffic lights), vehicles, the buildings (each one its own
// place: apartment block, café, trattoria, gym, cinema, mall, nightclub, family house, stadium, clubhouse,
// and the shops in between) and room furniture. Each builder returns {spr, w, d, h, lights}: the sprite, its
// footprint in tiles and the spots that glow at night.
'use strict';

const IsoArt = (() => {
  const { pen, sprite, shade, H } = Iso;
  const pack = (E, w, d, h, extra) => Object.assign({ spr: { cv: E.cv, ox: E.ox, oy: E.oy }, w, d, h }, extra || {});
  const lit = (o) => !!(o && o.lit);

  // ======================= street props =======================
  /** A tree: kind 0 round, 1 tall, 2 blossom, 3 conifer. */
  function tree(seed, kind) {
    return sprite('tree' + seed + kind, () => {
      const E = pen(1, 1, 78, 10), r = s => H(seed, s);
      E.box(0.44, 0.44, 0, 0.12, 0.12, kind === 3 ? 10 : 18, '#6b4a2e', { edge: '#3a2716' });
      const pal = kind === 2 ? ['#3e7a3a', '#4f9244', '#6aac52', '#9bd06c'] : kind === 3 ? ['#1f4d32', '#2b6640', '#3a7f4c', '#5c9e62'] : kind === 1 ? ['#2d5f30', '#3c7a38', '#55993f', '#86c45a'] : ['#2f6b32', '#3f8a3a', '#5aa84a', '#8ccf6a'];
      const [cx, cy] = E.P(0.5, 0.5, 0);
      const c = E.c;
      if (kind === 3) {
        for (let i = 0; i < 5; i++) { const y = cy - 12 - i * 9, w = 12 - i * 2; for (let j = 0; j < 10; j++) { const ww = Math.round(w * (j + 2) / 11); c.fillStyle = j < 2 ? pal[3] : j < 5 ? pal[2] : j < 8 ? pal[1] : pal[0]; c.fillRect(cx - ww, y - 10 + j, ww * 2 + 1, 1); } }
        c.fillStyle = '#e8eef0'; if (r('snow') < 0) c.fillRect(cx - 2, cy - 56, 4, 1);
      } else {
        const top = kind === 1 ? 50 : 40, rad = kind === 1 ? 10 : 13;
        const blobs = [[0, 0, rad], [-7, 4, rad - 3], [7, 4, rad - 3], [-4, -7, rad - 4], [5, -6, rad - 4], [0, 8, rad - 4]];
        if (kind === 1) blobs.push([0, -13, rad - 3], [-5, -18, rad - 5]);
        blobs.forEach(([dx, dy, rr]) => Iso.disc(c, cx + dx + 1, cy - top + dy + 2, rr, '#1b3a20'));
        blobs.forEach(([dx, dy, rr]) => Iso.disc(c, cx + dx, cy - top + dy, rr, pal[0]));
        blobs.forEach(([dx, dy, rr]) => Iso.disc(c, cx + dx - 1, cy - top + dy - 2, rr - 2, pal[1]));
        blobs.forEach(([dx, dy, rr]) => Iso.disc(c, cx + dx - 3, cy - top + dy - 4, Math.max(2, rr - 6), pal[2]));
        for (let i = 0; i < 60; i++) { const a = r('a' + i) * 6.28, d = Math.sqrt(r('d' + i)) * rad * 1.3; const x = Math.round(cx + Math.cos(a) * d * 1.1), y = Math.round(cy - top + Math.sin(a) * d * 0.9); c.fillStyle = r('c' + i) < 0.5 ? pal[3] : pal[0]; c.fillRect(x, y, 1, 1); }
        if (kind === 2) for (let i = 0; i < 46; i++) { const a = r('b' + i) * 6.28, d = Math.sqrt(r('e' + i)) * rad * 1.25; c.fillStyle = ['#f7d6e6', '#ffffff', '#f19cc0'][i % 3]; c.fillRect(Math.round(cx + Math.cos(a) * d), Math.round(cy - top + Math.sin(a) * d * 0.8), 1, 1); }
      }
      return E;
    });
  }
  const TREE = (seed, kind) => { const E = tree(seed, kind); return { spr: { cv: E.cv, ox: E.ox, oy: E.oy }, w: 1, d: 1, h: 70, r: 0.22 }; };

  function lamp() { const E = sprite('lamp', () => { const E = pen(1, 1, 52); const pc = '#36505a'; E.box(0.4, 0.4, 0, 0.2, 0.2, 3, pc); E.box(0.46, 0.46, 3, 0.08, 0.08, 34, pc, { edge: '#1d2b31' }); E.box(0.36, 0.36, 37, 0.28, 0.28, 2, pc); E.box(0.4, 0.4, 39, 0.2, 0.2, 6, '#f2e2a0', { edge: '#36505a' }); E.box(0.34, 0.34, 45, 0.32, 0.32, 2, pc); E.px(0.5, 0.5, 49, pc, 1, 2); return E; }); return { spr: E, w: 1, d: 1, h: 50, r: 0.15, lights: [{ x: 0.5, y: 0.5, z: 42, r: 46, col: '#ffd98a', lamp: 1 }] }; }
  function bench(axis) { const E = sprite('bench' + axis, () => { const E = pen(1, 1, 18); const wood = '#a8743a', metal = '#2f4650'; if (axis === 'x') { E.box(0.1, 0.55, 0, 0.06, 0.3, 6, metal); E.box(0.84, 0.55, 0, 0.06, 0.3, 6, metal); E.box(0.05, 0.5, 6, 0.9, 0.36, 2, wood); E.box(0.05, 0.45, 8, 0.9, 0.08, 6, wood); E.box(0.1, 0.43, 6, 0.06, 0.06, 9, metal); E.box(0.84, 0.43, 6, 0.06, 0.06, 9, metal); } else { E.box(0.55, 0.1, 0, 0.3, 0.06, 6, metal); E.box(0.55, 0.84, 0, 0.3, 0.06, 6, metal); E.box(0.5, 0.05, 6, 0.36, 0.9, 2, wood); E.box(0.45, 0.05, 8, 0.08, 0.9, 6, wood); } return E; }); return { spr: E, w: 1, d: 1, h: 14, r: 0.35, seat: axis === 'x' ? { x: 0.5, y: 0.66, z: 7, face: 'S' } : { x: 0.66, y: 0.5, z: 7, face: 'E' } }; }
  function bin() { const E = sprite('bin', () => { const E = pen(1, 1, 16); E.box(0.38, 0.38, 0, 0.24, 0.24, 10, '#2f5d3a'); E.box(0.35, 0.35, 10, 0.3, 0.3, 2, '#244a2e'); E.qy(0.42, 0.58, 0.62, 4, 6, '#e8e4da'); return E; }); return { spr: E, w: 1, d: 1, h: 12, r: 0.15 }; }
  function bollard() { const E = sprite('bollard', () => { const E = pen(1, 1, 14); E.box(0.44, 0.44, 0, 0.12, 0.12, 10, '#24272d'); E.box(0.43, 0.43, 7, 0.14, 0.14, 1, '#c9a227'); return E; }); return { spr: E, w: 1, d: 1, h: 10, r: 0.08 }; }
  function hydrant() { const E = sprite('hydrant', () => { const E = pen(1, 1, 12); E.box(0.42, 0.42, 0, 0.16, 0.16, 7, '#c0392b'); E.box(0.4, 0.4, 7, 0.2, 0.2, 2, '#a93226'); E.box(0.46, 0.46, 9, 0.08, 0.08, 1, '#d9534f'); return E; }); return { spr: E, w: 1, d: 1, h: 9, r: 0.1 }; }
  function planter(seed) { const E = sprite('planter' + seed, () => { const E = pen(1, 1, 22); E.box(0.12, 0.12, 0, 0.76, 0.76, 7, '#a0573a', { top: '#5a3d22' }); const c = E.c, [cx, cy] = E.P(0.5, 0.5, 9); Iso.disc(c, cx, cy - 2, 8, '#2f6b32'); Iso.disc(c, cx - 1, cy - 4, 6, '#4a8f3c'); for (let i = 0; i < 16; i++) { c.fillStyle = ['#e74c3c', '#f1c40f', '#9b59b6', '#ffffff', '#ff8fb1'][Math.floor(H(seed, i) * 5)]; c.fillRect(cx - 9 + Math.floor(H(seed, 'x' + i) * 18), cy - 9 + Math.floor(H(seed, 'y' + i) * 9), 1, 1); } return E; }); return { spr: E, w: 1, d: 1, h: 16, r: 0.4 }; }
  function sign(text, col) { const E = sprite('sign' + text + col, () => { const E = pen(1, 1, 30); E.box(0.47, 0.47, 0, 0.06, 0.06, 18, '#36505a'); E.box(0.3, 0.46, 18, 0.5, 0.06, 9, col || '#1f4d7a'); E.ty(text.slice(0, 5), 0.32, 0.52, 25, '#ffffff'); return E; }); return { spr: E, w: 1, d: 1, h: 27, r: 0.08 }; }
  function aboard(text) { const E = sprite('aboard' + text, () => { const E = pen(1, 1, 16); E.poly([[0.3, 0.45, 0], [0.7, 0.45, 0], [0.7, 0.5, 13], [0.3, 0.5, 13]], '#5a3d22'); E.poly([[0.33, 0.48, 1], [0.67, 0.48, 1], [0.67, 0.52, 12], [0.33, 0.52, 12]], '#26302c'); E.ty(text, 0.34, 0.55, 10, '#f4f1ea'); E.px(0.4, 0.55, 5, '#e2c541', 3, 1); E.px(0.4, 0.55, 3, '#9fe6a0', 4, 1); return E; }); return { spr: E, w: 1, d: 1, h: 13, r: 0.2 }; }
  function hedge(len, axis) { const E = sprite('hedge' + len + axis, () => { const E = axis === 'x' ? pen(len, 1, 14) : pen(1, len, 14); if (axis === 'x') E.box(0, 0.25, 0, len, 0.5, 9, '#3a7a38', { top: '#4f9a44', right: '#2c5e2b' }); else E.box(0.25, 0, 0, 0.5, len, 9, '#3a7a38', { top: '#4f9a44', right: '#2c5e2b' }); for (let i = 0; i < len * 14; i++) E.px(axis === 'x' ? H('hx' + len, i) * len : 0.25 + H('hy' + len, i) * 0.5, axis === 'x' ? 0.25 + H('hz' + len, i) * 0.5 : H('hw' + len, i) * len, 9, '#6ab554'); return E; }); return { spr: E, w: axis === 'x' ? len : 1, d: axis === 'x' ? 1 : len, h: 9, wall: 1 }; }
  /** A fence run: axis x or y, len tiles. kind: 'rail' (park), 'mesh' (pitch), 'picket' (garden). */
  function fence(len, axis, kind) {
    const E = sprite('fence' + len + axis + kind, () => {
      const hh = kind === 'mesh' ? 22 : kind === 'picket' ? 9 : 10;
      const E = axis === 'x' ? pen(len, 1, hh + 4) : pen(1, len, hh + 4);
      const col = kind === 'mesh' ? '#5f6b73' : kind === 'picket' ? '#f1ede4' : '#2f4650';
      const along = (t, z) => axis === 'x' ? [t, 0.5, z] : [0.5, t, z];
      for (let t = 0; t <= len + 0.01; t += kind === 'picket' ? 0.25 : 1) { const [x, y] = along(Math.min(t, len - 0.06)); E.box(x, y, 0, 0.06, 0.06, hh, col, { edge: shade(col, -0.4) }); }
      if (kind === 'mesh') { for (let t = 0; t < len; t += 0.125) { E.ln(along(t, 0), along(Math.min(len, t + 0.5), hh), 'rgba(160,172,180,.55)'); E.ln(along(Math.min(len, t + 0.5), 0), along(t, hh), 'rgba(160,172,180,.55)'); } E.ln(along(0, hh), along(len, hh), col); }
      else { E.ln(along(0, hh - 2), along(len, hh - 2), col); E.ln(along(0, hh - 6), along(len, hh - 6), col); }
      return E;
    });
    return { spr: E, w: axis === 'x' ? len : 1, d: axis === 'x' ? 1 : len, h: 20, wall: 1 };
  }
  function busStop(name) {
    const E = sprite('bus' + name, () => {
      const E = pen(2, 1, 40); const fr = '#2f4650';
      E.box(0.1, 0.15, 0, 0.06, 0.06, 26, fr); E.box(1.84, 0.15, 0, 0.06, 0.06, 26, fr);
      E.qy(0.12, 1.88, 0.18, 2, 25, 'rgba(170,210,230,.45)'); E.qx(1.86, 0.18, 0.75, 2, 25, 'rgba(170,210,230,.35)');
      E.box(0.3, 0.25, 6, 1.4, 0.3, 2, '#a8743a');
      E.box(0.05, 0.05, 26, 1.9, 0.85, 2, fr, { top: '#4c6b78' });
      E.box(1.9, 0.75, 0, 0.06, 0.06, 34, fr); E.box(1.78, 0.78, 34, 0.3, 0.04, 8, '#2a7d4f'); E.ty('BUS', 1.82, 0.84, 40, '#ffffff');
      E.qy(0.3, 0.75, 0.2, 8, 22, '#e9e1c4'); E.ty('MAP', 0.36, 0.22, 20, '#2f4650');
      return E;
    });
    return { spr: E, w: 2, d: 1, h: 36, r: 0.3, seat: { x: 1, y: 0.5, z: 7, face: 'S' } };
  }
  /** A traffic light on a pole; facing 'y' (seen from +y) or 'x'. state 0 red, 1 amber, 2 green. */
  function tlight(facing, state) {
    const E = sprite('tl' + facing + state, () => {
      const E = pen(1, 1, 46), pc = '#24272d';
      E.box(0.46, 0.46, 0, 0.08, 0.08, 30, pc);
      E.box(0.38, 0.4, 30, 0.24, 0.2, 14, '#1b1d22');
      const on = ['#ff3b30', '#ffb020', '#34e07a'], off = ['#4a1a18', '#4a3a12', '#123d24'];
      [0, 1, 2].forEach(i => { const z = 41 - i * 4; if (facing === 'y') E.qy(0.44, 0.56, 0.6, z - 2, z, i === state ? on[i] : off[i]); else E.qx(0.62, 0.44, 0.56, z - 2, z, i === state ? on[i] : off[i]); });
      return E;
    });
    return { spr: E, w: 1, d: 1, h: 44, r: 0.08 };
  }
  function umbrellaTable(col, col2) {
    const E = sprite('umb' + col, () => {
      const E = pen(1, 1, 40); const w = '#5a3d22';
      E.box(0.3, 0.3, 0, 0.06, 0.06, 7, w); E.box(0.64, 0.64, 0, 0.06, 0.06, 7, w); E.box(0.64, 0.3, 0, 0.06, 0.06, 7, w); E.box(0.3, 0.64, 0, 0.06, 0.06, 7, w);
      E.box(0.25, 0.25, 7, 0.5, 0.5, 2, '#a8743a');
      E.box(0.48, 0.48, 9, 0.04, 0.04, 20, '#e8e4da');
      const c = E.c, [cx, cy] = E.P(0.5, 0.5, 30);
      for (let j = 0; j < 8; j++) { const w2 = Math.round(4 + j * 2.4); for (let i = -w2; i <= w2; i++) { c.fillStyle = (Math.floor((i + 40) / 4) % 2 ? col2 : col); c.fillRect(cx + i, cy - 6 + j, 1, 1); } }
      c.fillStyle = shade(col, -0.3); c.fillRect(cx - 21, cy + 2, 43, 1);
      E.box(0.47, 0.47, 30, 0.06, 0.06, 3, '#e8e4da');
      return E;
    });
    return { spr: E, w: 1, d: 1, h: 32, r: 0.32 };
  }
  function crate(kind) { const E = sprite('crate' + kind, () => { const E = pen(1, 1, 14); E.box(0.15, 0.2, 0, 0.7, 0.6, 7, '#8a6a3a'); const f = ['#e74c3c', '#f39c12', '#7bc043', '#f1c40f'][kind % 4]; for (let i = 0; i < 9; i++) E.px(0.2 + (i % 3) * 0.2, 0.25 + Math.floor(i / 3) * 0.17, 8, f, 2, 2); return E; }); return { spr: E, w: 1, d: 1, h: 9, r: 0.35 }; }

  // ======================= vehicles =======================
  const CARC = ['#d9534f', '#3a6ea5', '#e2c541', '#f4f4f4', '#2b2b2b', '#5fb3a1', '#8e44ad', '#e67e22', '#7f8c8d', '#1f4d7a'];
  /** A car: axis 'x' or 'y', dir +1/-1 (which end is the front). */
  function car(col, axis, dir) {
    return sprite('car' + col + axis + dir, () => {
      const L = 1.7, Wd = 0.8;
      const E = axis === 'x' ? pen(2, 1, 20, 2) : pen(1, 2, 20, 2);
      const bx = axis === 'x' ? [0.15, 0.1, L, Wd] : [0.1, 0.15, Wd, L];
      const [x, y, w, d] = bx;
      E.box(x, y, 2, w, d, 6, col, { top: shade(col, 0.15), right: shade(col, -0.25) });
      // cabin
      const cab = axis === 'x' ? [x + 0.42, y + 0.06, 0.85, d - 0.12] : [x + 0.06, y + 0.42, w - 0.12, 0.85];
      E.box(cab[0], cab[1], 8, cab[2], cab[3], 5, '#9cc7e8', { top: shade(col, 0.05), right: '#6d93b3', left: '#8ab6d8' });
      if (axis === 'x') { E.qy(cab[0] + 0.38, cab[0] + 0.42, cab[1] + cab[3], 8, 13, shade(col, -0.1)); }
      else { E.qx(cab[0] + cab[2], cab[1] + 0.38, cab[1] + 0.42, 8, 13, shade(col, -0.1)); }
      // wheels
      const wh = '#16181c';
      if (axis === 'x') { [x + 0.3, x + w - 0.42].forEach(a => { E.qy(a, a + 0.22, y + d + 0.01, 0, 4, wh); E.qy(a + 0.06, a + 0.16, y + d + 0.01, 1, 3, '#8a9099'); }); }
      else { [y + 0.3, y + d - 0.42].forEach(a => { E.qx(x + w + 0.01, a, a + 0.22, 0, 4, wh); E.qx(x + w + 0.01, a + 0.06, a + 0.16, 1, 3, '#8a9099'); }); }
      // lights on the visible end (+x or +y face)
      const front = dir > 0;
      if (axis === 'x') { E.qx(x + w + 0.005, y + 0.08, y + 0.22, 4, 6, front ? '#fff7c2' : '#ff3b30'); E.qx(x + w + 0.005, y + d - 0.22, y + d - 0.08, 4, 6, front ? '#fff7c2' : '#ff3b30'); }
      else { E.qy(x + 0.08, x + 0.22, y + d + 0.005, 4, 6, front ? '#fff7c2' : '#ff3b30'); E.qy(x + w - 0.22, x + w - 0.08, y + d + 0.005, 4, 6, front ? '#fff7c2' : '#ff3b30'); }
      return E;
    });
  }
  function bus(axis, dir) {
    return sprite('bus' + axis + dir, () => {
      const L = 3.6, Wd = 0.95, body = '#2f7d6d', cream = '#f2dfb0';
      const E = axis === 'x' ? pen(4, 1, 32, 2) : pen(1, 4, 32, 2);
      const [x, y, w, d] = axis === 'x' ? [0.2, 0.03, L, Wd] : [0.03, 0.2, Wd, L];
      E.box(x, y, 2, w, d, 8, body, { top: body });
      E.box(x, y, 10, w, d, 10, cream, { top: '#e9e1c4', right: shade(cream, -0.2) });
      E.box(x + (axis === 'x' ? 0.1 : 0.06), y + (axis === 'x' ? 0.06 : 0.1), 20, axis === 'x' ? w - 0.2 : d - 0.12, axis === 'x' ? d - 0.12 : w - 0.2, 2, '#e9e1c4', { top: '#c9c1a4' });
      const wh = '#16181c';
      if (axis === 'x') { for (let i = 0; i < 6; i++) E.qy(x + 0.2 + i * 0.55, x + 0.62 + i * 0.55, y + d + 0.01, 11, 18, '#6d93b3'); [x + 0.5, x + w - 0.8].forEach(a => E.qy(a, a + 0.3, y + d + 0.01, 0, 5, wh)); E.qx(x + w + 0.01, y + 0.1, y + d - 0.1, 11, 18, '#9cc7e8'); E.qx(x + w + 0.01, y + 0.1, y + 0.25, 4, 6, dir > 0 ? '#fff7c2' : '#ff3b30'); }
      else { for (let i = 0; i < 6; i++) E.qx(x + w + 0.01, y + 0.2 + i * 0.55, y + 0.62 + i * 0.55, 11, 18, '#6d93b3'); [y + 0.5, y + d - 0.8].forEach(a => E.qx(x + w + 0.01, a, a + 0.3, 0, 5, wh)); E.qy(x + 0.1, x + w - 0.1, y + d + 0.01, 11, 18, '#9cc7e8'); E.qy(x + 0.1, x + 0.25, y + d + 0.01, 4, 6, dir > 0 ? '#fff7c2' : '#ff3b30'); }
      return E;
    });
  }

  // ======================= buildings =======================
  /** Generic storeys of windows on the two visible faces. */
  function windows(E, b, o) {
    const fl = o.floors, fh = o.fh || 22, z0 = o.z0 || 0, seed = b.key;
    for (let f = o.from || 0; f < fl; f++) {
      const z = z0 + f * fh + 6;
      for (let x = 0.5; x + 0.7 <= b.w - 0.3; x += o.stepx || 1.2) { if (o.skipX && o.skipX(x, f)) continue; E.winY(x, x + 0.7, b.d, z, z + fh - 9, { lit: lit(o) && H(seed, 'w' + f + x) < 0.55, frame: o.frame, glass: o.glass }); if (lit(o) && H(seed, 'w' + f + x) < 0.55) o.L.push({ face: 'y', x0: x, x1: x + 0.7, z0: z, z1: z + fh - 9 }); }
      for (let y = 0.5; y + 0.7 <= b.d - 0.3; y += o.stepy || 1.2) { if (o.skipY && o.skipY(y, f)) continue; E.winX(b.w, y, y + 0.7, z, z + fh - 9, { lit: lit(o) && H(seed, 'v' + f + y) < 0.5, frame: o.frame, glass: o.glass }); if (lit(o) && H(seed, 'v' + f + y) < 0.5) o.L.push({ face: 'x', y0: y, y1: y + 0.7, z0: z, z1: z + fh - 9 }); }
    }
  }
  function brick(E, b, z0, z1, col) { for (let z = z0 + 3; z < z1; z += 4) for (let x = 0; x < b.w; x += 0.5) E.qy(x + ((z / 4) % 2 ? 0.25 : 0), x + ((z / 4) % 2 ? 0.25 : 0) + 0.04, b.d, z, z + 1, shade(col, -0.12)); }
  function flatRoof(E, b, h, col, o) {
    o = o || {};
    E.box(0, 0, h, b.w, b.d, 3, col, { top: shade(col, -0.1) });
    E.qz(0.25, 0.25, b.w - 0.25, b.d - 0.25, h + 3, shade(col, -0.25));
    if (o.ac !== false) { E.box(b.w * 0.25, b.d * 0.3, h + 3, 0.9, 0.7, 6, '#b8bec6'); E.px(b.w * 0.25 + 0.45, b.d * 0.3 + 0.35, h + 9, '#555', 2, 1); }
    if (o.tank) E.box(b.w * 0.6, b.d * 0.2, h + 3, 0.8, 0.8, 14, '#8a6a4a', { top: '#6b4a2e' });
    if (o.vent) E.box(b.w * 0.7, b.d * 0.6, h + 3, 0.3, 0.3, 5, '#8a9099');
  }
  function pitchedRoof(E, b, h, rh, col) {
    const { w, d } = b;
    E.poly([[0, d / 2, h + rh], [w, d / 2, h + rh], [w, 0, h], [0, 0, h]], shade(col, -0.25));
    E.poly([[-0.15, d + 0.15, h - 2], [w + 0.15, d + 0.15, h - 2], [w + 0.15, d / 2, h + rh], [-0.15, d / 2, h + rh]], col);
    for (let i = 1; i < 6; i++) { const t = i / 6; E.ln([-0.15, d + 0.15 - (d / 2 + 0.15) * t, h - 2 + (rh + 2) * t], [w + 0.15, d + 0.15 - (d / 2 + 0.15) * t, h - 2 + (rh + 2) * t], shade(col, -0.18)); }
    E.poly([[w, 0, h], [w, d, h], [w, d / 2, h + rh]], b.gable || '#e2d2b0');
    E.ln([w + 0.15, d + 0.15, h - 2], [w + 0.15, d / 2, h + rh], shade(col, -0.4)); E.ln([-0.15, d / 2, h + rh], [w + 0.15, d / 2, h + rh], shade(col, -0.4));
    E.ln([-0.15, d + 0.15, h - 2], [w + 0.15, d + 0.15, h - 2], shade(col, -0.45));
  }

  /** Buildings by kind. b: {key, kind, w, d, h, door:{face, at, w}, name, col}. o: {lit, club:[c1,c2], open}. */
  function building(b, o) {
    o = o || {};
    const key = 'B' + b.key + (lit(o) ? 'L' : '') + (o.club ? o.club.join('') : '') + (o.v || '');
    return sprite(key, () => {
      const L = [];
      const E = pen(b.w, b.d, (b.h || 60) + 60, 6);
      const oo = Object.assign({ L }, o);
      (KIND[b.kind] || KIND.shop)(E, b, oo);
      const s = { cv: E.cv, ox: E.ox, oy: E.oy, lights: L };
      return s;
    });
  }
  const doorOn = (E, b, col, h) => { const dd = b.door; if (!dd) return; if (dd.face === 'y') E.doorY(dd.at - (dd.w || 0.8) / 2, dd.at + (dd.w || 0.8) / 2, b.d, h || 16, col); else E.doorX(b.w, dd.at - (dd.w || 0.8) / 2, dd.at + (dd.w || 0.8) / 2, h || 16, col); };
  const KIND = {
    apartment(E, b, o) {
      const wall = b.col || '#d9c7a7', h = b.h, fl = Math.floor(h / 22);
      E.box(0, 0, 0, b.w, b.d, h, wall, { top: shade(wall, -0.1) });
      E.box(0, 0, 0, b.w, b.d, 8, '#8a7a66', { top: '#8a7a66' });
      for (let f = 1; f < fl; f++) E.qy(0, b.w, b.d, f * 22 + 2, f * 22 + 3, shade(wall, -0.15));
      windows(E, b, { floors: fl, from: 1, fh: 22, L: o.L, lit: o.lit, frame: '#f1ede4', skipX: () => false });
      // ground floor: door with a canopy, letterboxes, a nameplate
      doorOn(E, b, '#3b2a1c', 17);
      const dd = b.door; E.box(dd.at - 0.7, b.d, 18, 1.4, 0.4, 2, '#36505a');
      E.winY(0.4, 1.2, b.d, 5, 15, { lit: o.lit, frame: '#f1ede4' }); E.winY(b.w - 1.2, b.w - 0.4, b.d, 5, 15, { lit: o.lit, frame: '#f1ede4' });
      // balconies with railings and plants
      for (let f = 1; f < fl; f++) for (let x = 0.4; x + 1.4 <= b.w; x += 2.6) { E.box(x, b.d, f * 22 + 2, 1.4, 0.35, 2, '#c9c1b0'); for (let t = 0; t <= 1.4; t += 0.2) E.qy(x + t, x + t + 0.03, b.d + 0.35, f * 22 + 4, f * 22 + 10, '#36505a'); E.qy(x, x + 1.4, b.d + 0.35, f * 22 + 10, f * 22 + 11, '#36505a'); if (H(b.key, 'pl' + f + x) < 0.5) { E.px(x + 0.2, b.d + 0.2, f * 22 + 7, '#3f8a3a', 4, 3); E.px(x + 0.25, b.d + 0.2, f * 22 + 9, '#e74c3c', 1, 1); } }
      flatRoof(E, b, h, '#8a8f98', { tank: 1, vent: 1 });
      E.ty('HOME', dd.at - 0.4, b.d, 26 + 0 * 1, '#ffd98a', 1, null);
    },
    house(E, b, o) {
      const wall = b.col || '#e2d2b0', h = b.h || 36;
      E.box(0, 0, 0, b.w, b.d, h, wall, { top: wall });
      E.box(0, 0, 0, b.w, b.d, 4, '#8a7a66');
      brick(E, b, 4, h, wall);
      doorOn(E, b, b.doorc || '#2a6df4', 16);
      const dd = b.door;
      for (let x = 0.4; x + 0.8 <= b.w - 0.3; x += 1.5) { if (Math.abs(x + 0.4 - dd.at) < 0.9) continue; E.winY(x, x + 0.8, b.d, 6, 15, { lit: o.lit && H(b.key, x) < 0.7, frame: '#ffffff' }); if (o.lit && H(b.key, x) < 0.7) o.L.push({ face: 'y', x0: x, x1: x + 0.8, z0: 6, z1: 15 }); E.winY(x, x + 0.8, b.d, 22, 31, { lit: o.lit && H(b.key, 'u' + x) < 0.5, frame: '#ffffff' }); E.qy(x - 0.1, x, b.d, 22, 31, '#2f6b32'); E.qy(x + 0.8, x + 0.9, b.d, 22, 31, '#2f6b32'); }
      for (let y = 0.5; y + 0.8 <= b.d - 0.3; y += 1.6) { E.winX(b.w, y, y + 0.8, 6, 15, { lit: o.lit, frame: '#ffffff' }); E.winX(b.w, y, y + 0.8, 22, 31, { frame: '#ffffff' }); }
      pitchedRoof(E, b, h, Math.round(b.d * 5), b.roof || '#8a4b3a');
      E.box(b.w * 0.7, b.d * 0.25, h + 6, 0.5, 0.5, 18, '#8a4b3a', { top: '#5a3226' });
      E.box(dd.at - 0.6, b.d, 18, 1.2, 0.5, 2, b.roof || '#8a4b3a');
    },
    villa(E, b, o) {
      const wall = '#f1ede4', h = b.h || 40;
      E.box(0, 0, 0, b.w, b.d, h, wall, { top: '#e8e4da' });
      E.box(b.w * 0.55, 0, h, b.w * 0.45, b.d, 20, wall, { top: '#e8e4da' });
      for (let x = 0.4; x < b.w - 0.6; x += 1.1) { E.winY(x, x + 0.9, b.d, 4, 30, { lit: o.lit && H(b.key, x) < 0.8, frame: '#2b2b2b', glass: '#7fa9c9' }); if (o.lit && H(b.key, x) < 0.8) o.L.push({ face: 'y', x0: x, x1: x + 0.9, z0: 4, z1: 30 }); }
      for (let y = 0.4; y < b.d - 0.6; y += 1.1) E.winX(b.w, y, y + 0.9, 4, 30, { frame: '#2b2b2b', glass: '#7fa9c9' });
      for (let y = 0.4; y < b.d - 0.6; y += 1.1) E.winX(b.w, y, y + 0.9, h + 4, h + 17, { frame: '#2b2b2b', glass: '#7fa9c9', lit: o.lit });
      doorOn(E, b, '#2b2b2b', 22);
      E.box(-0.2, -0.2, h, b.w * 0.55 + 0.2, b.d + 0.4, 2, '#d8d2c4');
      E.box(b.w * 0.55 - 0.2, -0.2, h + 20, b.w * 0.45 + 0.4, b.d + 0.4, 2, '#d8d2c4');
    },
    cafe(E, b, o) {
      const wall = '#efe2c8', h = b.h || 44;
      E.box(0, 0, 0, b.w, b.d, h, wall);
      E.box(0, 0, 0, b.w, b.d, 22, '#2e6b5e', { top: '#2e6b5e' });
      // big shop window with the inside showing
      E.qy(0.3, b.w - 1.4, b.d, 3, 18, '#f1ede4'); E.qy(0.38, b.w - 1.48, b.d, 4, 17, o.lit ? '#ffd98a' : '#6f8f8a');
      E.qy(0.6, 1.6, b.d, 4, 8, '#6b4a2e'); E.qy(2, 2.4, b.d, 4, 10, '#c0392b'); E.qy(0.5, 0.9, b.d, 11, 15, shade(o.lit ? '#ffd98a' : '#6f8f8a', 0.3));
      if (o.lit) o.L.push({ face: 'y', x0: 0.38, x1: b.w - 1.48, z0: 4, z1: 17 });
      doorOn(E, b, '#1f4d42', 17);
      E.awnY(0.2, b.w - 0.2, b.d, 22, '#c0392b', '#f4f1ea', 0.6);
      windows(E, b, { floors: 1, z0: 22, fh: 22, L: o.L, lit: o.lit, frame: '#f1ede4' });
      E.box(b.w * 0.2, b.d, 33, b.w * 0.6, 0.15, 9, '#1f3a34', { top: '#1f3a34' }); E.ty('CAFE', b.w * 0.5 - 0.5, b.d + 0.15, 40, '#ffd98a');
      if (o.lit) o.L.push({ face: 'y', x0: b.w * 0.2, x1: b.w * 0.8, z0: 33, z1: 42, col: '#ffcc66' });
      flatRoof(E, b, h, '#6b6f78');
      E.winX(b.w, 0.6, 1.6, 4, 17, { lit: o.lit }); E.winX(b.w, 2.2, 3.2, 4, 17, { lit: o.lit });
    },
    restaurant(E, b, o) {
      const wall = '#8a3b2e', h = b.h || 50;
      E.box(0, 0, 0, b.w, b.d, h, wall);
      brick(E, b, 0, h, wall);
      for (let x = 0.4; x + 0.9 <= b.w - 0.3; x += 1.3) { if (Math.abs(x + 0.45 - b.door.at) < 0.9) continue; E.winY(x, x + 0.9, b.d, 4, 18, { lit: o.lit || o.open, frame: '#f1ede4', litc: '#ffbf66' }); E.qy(x, x + 0.9, b.d, 18, 21, '#f1ede4'); if (o.lit || o.open) o.L.push({ face: 'y', x0: x, x1: x + 0.9, z0: 4, z1: 18, col: '#ffb060' }); }
      doorOn(E, b, '#3b1f14', 18);
      E.awnY(0.3, b.w - 0.3, b.d, 26, '#1f4d3a', '#1f4d3a', 0.5);
      E.box(0.6, b.d, 30, b.w - 1.2, 0.12, 10, '#f1ede4', { top: '#d8d2c4' }); E.ty('TRATTORIA', b.w / 2 - 1.15, b.d + 0.12, 37, '#1f4d3a');
      windows(E, b, { floors: 1, z0: 28, fh: 22, L: o.L, lit: o.lit, frame: '#f1ede4', skipY: () => false, stepx: 1.3, skipX: () => true });
      for (let y = 0.4; y + 0.9 <= b.d - 0.3; y += 1.3) E.winX(b.w, y, y + 0.9, 4, 18, { lit: o.lit || o.open, frame: '#f1ede4', litc: '#ffbf66' });
      flatRoof(E, b, h, '#5a4a44', { vent: 1 });
      E.box(b.w * 0.15, b.d * 0.4, h + 3, 0.4, 0.4, 12, '#8a8f98');
    },
    gym(E, b, o) {
      const wall = '#3a4250', h = b.h || 46;
      E.box(0, 0, 0, b.w, b.d, h, wall, { top: '#2e3440' });
      E.qy(0.2, b.w - 0.2, b.d, 2, 30, '#1b2530'); E.qy(0.25, b.w - 0.25, b.d, 3, 29, o.lit || o.open ? '#9fd4ff' : '#3c6a8a');
      for (let x = 0.9; x < b.w - 0.5; x += 1.4) { E.qy(x, x + 0.04, b.d, 3, 29, '#1b2530'); E.qy(x - 0.6, x - 0.2, b.d, 4, 9, '#2a2d33'); E.qy(x - 0.5, x - 0.42, b.d, 9, 15, '#2a2d33'); }
      if (o.lit || o.open) o.L.push({ face: 'y', x0: 0.25, x1: b.w - 0.25, z0: 3, z1: 29, col: '#bfe6ff' });
      doorOn(E, b, '#1b2530', 18);
      E.qy(0, b.w, b.d, 31, 33, '#c6ff3d'); if (o.lit) o.L.push({ face: 'y', x0: 0, x1: b.w, z0: 31, z1: 33, col: '#c6ff3d' });
      E.ty('PULSE GYM', 0.6, b.d, 43, '#ffffff', 2, null);
      for (let y = 0.5; y < b.d - 0.6; y += 1.2) E.winX(b.w, y, y + 0.8, 8, 26, { lit: o.lit, glass: '#3c6a8a' });
      flatRoof(E, b, h, '#5a6270', { vent: 1 });
    },
    cinema(E, b, o) {
      const wall = '#4b2e6b', h = b.h || 64;
      E.box(0, 0, 0, b.w, b.d, h, wall, { top: '#3b2455' });
      for (let x = 0.5; x < b.w; x += 1) E.qy(x, x + 0.1, b.d, 20, h - 4, shade(wall, 0.12));
      E.qy(0.4, b.w - 0.4, b.d, 2, 17, '#1b1424'); E.qy(0.5, b.w - 0.5, b.d, 3, 16, o.open ? '#ffcf8a' : '#5a3a4a');
      // posters
      [[0.7, '#e74c3c'], [b.w - 1.5, '#2a6df4']].forEach(([x, cc]) => { E.qy(x, x + 0.8, b.d, 4, 15, '#e8e4da'); E.qy(x + 0.06, x + 0.74, b.d, 5, 14, cc); E.qy(x + 0.2, x + 0.6, b.d, 8, 12, shade(cc, 0.4)); });
      doorOn(E, b, '#2b1a14', 16);
      // marquee: the bulbs chase at night (drawn live)
      E.box(0.2, b.d, 18, b.w - 0.4, 0.6, 9, '#f1ede4', { top: '#d8d2c4' });
      E.ty('NOW SHOWING', 0.7, b.d + 0.6, 26, '#c0392b');
      E.box(b.w / 2 - 0.4, b.d, 30, 0.8, 0.3, h - 30, '#c9a227', { top: '#a8841c' });
      'CINEMA'.split('').forEach((ch, i) => E.ty(ch, b.w / 2 - 0.12, b.d + 0.3, h - 6 - i * 7, '#7a1f1f'));
      if (o.lit) { o.L.push({ face: 'y', x0: 0.2, x1: b.w - 0.2, z0: 18, z1: 27, col: '#fff1b0' }); o.L.push({ face: 'y', x0: b.w / 2 - 0.4, x1: b.w / 2 + 0.4, z0: 30, z1: h, col: '#ffd060' }); }
      flatRoof(E, b, h, '#3b2455', { ac: false });
    },
    mall(E, b, o) {
      const wall = '#dfe6ee', h = b.h || 54;
      E.box(0, 0, 0, b.w, b.d, h, wall, { top: '#c9d1db' });
      E.qy(0.3, b.w - 0.3, b.d, 2, 40, '#c9d6e2');
      for (let x = 0.3; x < b.w - 0.3; x += 0.9) E.qy(x, x + 0.86, b.d, 3, 39, o.lit || o.open ? '#cfe8ff' : '#7fa3c2');
      for (let z = 14; z < 40; z += 12) E.qy(0.3, b.w - 0.3, b.d, z, z + 1, '#9aa7b4');
      if (o.lit || o.open) o.L.push({ face: 'y', x0: 0.3, x1: b.w - 0.3, z0: 3, z1: 39, col: '#e8f4ff' });
      // shop signs inside the glass
      [['CLOTHES', '#e0592f'], ['HOME', '#2a9d8f'], ['TECH', '#2a6df4'], ['LUXE', '#c9a227']].forEach(([t, cc], i) => { const x = 0.8 + i * (b.w - 1.6) / 4; E.qy(x, x + 1.4, b.d, 30, 36, cc); E.ty(t, x + 0.1, b.d, 35, '#ffffff'); });
      doorOn(E, b, '#2a3a4a', 18);
      E.box(b.door.at - 1.4, b.d, 20, 2.8, 0.8, 3, '#2a3a4a', { top: '#3c5066' });
      E.qy(0.6, b.w - 0.6, b.d, 42, 51, '#2a3a4a'); E.ty('CITY SHOPPING CENTRE', 0.9, b.d, 49, '#ffffff');
      for (let y = 0.4; y < b.d - 0.6; y += 1.0) E.winX(b.w, y, y + 0.8, 4, 38, { glass: '#7fa3c2', lit: o.lit, mull: false });
      flatRoof(E, b, h, '#9aa7b4', { vent: 1 });
      E.box(b.w * 0.3, b.d * 0.3, h + 3, b.w * 0.4, b.d * 0.4, 10, '#bfe3f2', { top: '#d9f0fa', right: '#9cc7e8' });
      [0.5, b.w - 0.5].forEach(x => { E.box(x, b.d - 0.3, h, 0.05, 0.05, 22, '#8a9099'); E.qy(x + 0.05, x + 0.65, b.d - 0.28, h + 14, h + 21, x < 1 ? '#c0392b' : '#2a6df4'); });
    },
    club(E, b, o) {
      const wall = '#1d1a24', h = b.h || 40;
      E.box(0, 0, 0, b.w, b.d, h, wall, { top: '#141218' });
      for (let z = 4; z < h; z += 5) E.qy(0, b.w, b.d, z, z + 1, '#26222e');
      doorOn(E, b, '#2a0f2a', 18);
      E.qy(0.4, b.w - 0.4, b.d, 24, 34, '#0e0c12');
      E.ty('NOVA', b.w / 2 - 1.05, b.d, 33, '#ff5ad1', 2, null);
      E.qy(0.4, b.w - 0.4, b.d, 22, 23, '#38e1ff');
      if (o.lit) { o.L.push({ face: 'y', x0: 0.4, x1: b.w - 0.4, z0: 22, z1: 34, col: '#ff5ad1', neon: 1 }); }
      // the queue rope
      E.box(b.door.at + 0.6, b.d + 0.4, 0, 0.06, 0.06, 7, '#c9a227'); E.box(b.door.at + 1.6, b.d + 0.4, 0, 0.06, 0.06, 7, '#c9a227'); E.ln([b.door.at + 0.63, b.d + 0.43, 6], [b.door.at + 1.63, b.d + 0.43, 6], '#a01e4a');
      flatRoof(E, b, h, '#2a2533', { ac: false });
    },
    stadium(E, b, o) {
      const wall = '#9aa3b0', h = b.h || 56, [c1, c2] = o.club || ['#2a6df4', '#ffffff'];
      E.box(0, 0, 0, b.w, b.d, h, wall, { top: '#7d8592' });
      // arches at ground level and the club band
      for (let x = 0.4; x < b.w - 0.6; x += 1.1) { if (b.door.face === 'y' && Math.abs(x + 0.35 - b.door.at) < 1) continue; E.qy(x, x + 0.7, b.d, 0, 12, '#454a56'); }
      for (let y = 0.4; y < b.d - 0.6; y += 1.1) { if (b.door.face === 'x' && Math.abs(y + 0.35 - b.door.at) < 1) continue; E.qx(b.w, y, y + 0.7, 0, 12, '#454a56'); }
      E.qy(0, b.w, b.d, 16, 24, c1); E.qx(b.w, 0, b.d, 16, 24, shade(c1, -0.2));
      E.qy(0, b.w, b.d, 24, 26, c2); E.qx(b.w, 0, b.d, 24, 26, shade(c2, -0.2));
      for (let x = 0.3; x < b.w; x += 0.6) E.qy(x, x + 0.3, b.d, 30, 44, '#c9ced8');
      for (let y = 0.3; y < b.d; y += 0.6) E.qx(b.w, y, y + 0.3, 30, 44, '#b0b7c2');
      // the bowl: stands and pitch seen over the top
      E.qz(0.6, 0.6, b.w - 0.6, b.d - 0.6, h, '#5d6570');
      for (let i = 0; i < 4; i++) E.qz(0.6 + i * 0.35, 0.6 + i * 0.35, b.w - 0.6 - i * 0.35, b.d - 0.6 - i * 0.35, h - 2 - i * 3, i % 2 ? shade(c1, -0.15) : '#4a515c');
      E.qz(2.2, 2.2, b.w - 2.2, b.d - 2.2, h - 14, '#3d8c45');
      for (let x = 2.2; x < b.w - 2.2; x += 1) E.qz(x, 2.2, Math.min(x + 0.5, b.w - 2.2), b.d - 2.2, h - 14, '#47994f');
      E.ln([b.w / 2, 2.2, h - 14], [b.w / 2, b.d - 2.2, h - 14], '#e8f2e8');
      // roof canopy edge
      E.box(0, 0, h, b.w, 0.6, 6, '#e8e4da'); E.box(0, 0, h, 0.6, b.d, 6, '#e8e4da');
      // floodlights
      [[0.2, 0.2], [b.w - 0.6, 0.2], [0.2, b.d - 0.6], [b.w - 0.6, b.d - 0.6]].forEach(([x, y]) => { E.box(x, y, h, 0.25, 0.25, 34, '#6b7280'); E.box(x - 0.2, y - 0.2, h + 34, 0.65, 0.3, 8, '#2a2d33', { top: '#3a3d44' }); if (b.door.face) E.qy(x - 0.18, x + 0.43, y + 0.1, h + 35, h + 41, o.lit ? '#fffbe0' : '#9aa3b0'); if (o.lit) o.L.push({ face: 'y', x0: x - 0.18, x1: x + 0.43, y: y + 0.1, z0: h + 35, z1: h + 41, col: '#fffbe0', flood: 1 }); });
      doorOn(E, b, '#2a2d33', 20);
      const nm = (b.name || 'STADIUM').toUpperCase().slice(0, 18);
      if (b.door.face === 'x') { E.qx(b.w, b.door.at - 2.2, b.door.at + 2.2, 26, 30, '#1b1d22'); E.tx(nm, b.w, b.door.at + 2.1, 29.5, '#ffffff'); }
      else { E.qy(b.door.at - 2.2, b.door.at + 2.2, b.d, 26, 30, '#1b1d22'); E.ty(nm, b.door.at - 2.1, b.d, 29.5, '#ffffff'); }
    },
    clubhouse(E, b, o) {
      const wall = '#e8ecf0', h = b.h || 40, [c1] = o.club || ['#2a6df4'];
      E.box(0, 0, 0, b.w, b.d, h, wall, { top: '#d0d6dd' });
      E.qy(0, b.w, b.d, 18, 22, c1); E.qx(b.w, 0, b.d, 18, 22, shade(c1, -0.2));
      for (let x = 0.3; x < b.w - 0.5; x += 1.0) { E.winY(x, x + 0.8, b.d, 3, 15, { lit: o.lit, glass: '#5f87a8' }); E.winY(x, x + 0.8, b.d, 25, 36, { lit: o.lit && H(b.key, x) < 0.4, glass: '#5f87a8' }); }
      for (let y = 0.3; y < b.d - 0.5; y += 1.0) E.winX(b.w, y, y + 0.8, 25, 36, { glass: '#5f87a8' });
      doorOn(E, b, '#2a3a4a', 16);
      E.ty('TRAINING CENTRE', 0.4, b.d, h - 1, shade(c1, -0.4));
      flatRoof(E, b, h, '#9aa3b0', { vent: 1 });
    },
    /** A shop in between: name, colours, an awning, a window display. */
    shop(E, b, o) {
      const wall = b.col || '#e9d9bd', h = b.h || 46, a = b.awn || '#1f4d7a';
      E.box(0, 0, 0, b.w, b.d, h, wall);
      if (b.brick) brick(E, b, 0, h, wall);
      E.qy(0, b.w, b.d, 0, 22, shade(a, -0.2));
      E.qy(0.25, b.w - 1.3, b.d, 3, 17, '#f1ede4'); E.qy(0.32, b.w - 1.37, b.d, 4, 16, o.lit ? '#ffe2a8' : '#6b8aa3');
      (b.goods || ['#e74c3c', '#f1c40f', '#2ecc71']).forEach((g, i) => E.qy(0.5 + i * 0.45, 0.8 + i * 0.45, b.d, 4, 7 + (i % 2) * 3, g));
      if (o.lit) o.L.push({ face: 'y', x0: 0.32, x1: b.w - 1.37, z0: 4, z1: 16, col: '#ffd98a' });
      doorOn(E, b, shade(a, -0.4), 17);
      E.awnY(0.15, b.w - 0.15, b.d, 22, a, b.awn2 || '#f4f1ea', 0.55);
      windows(E, b, { floors: Math.max(1, Math.floor((h - 22) / 22)), z0: 22, fh: 22, L: o.L, lit: o.lit, frame: '#f1ede4' });
      const nm = (b.name || 'SHOP').toUpperCase();
      const tw = PitchView._parts.tw(nm) / 32 + 0.3;
      E.box(Math.max(0.2, b.w / 2 - tw / 2), b.d, 27, Math.min(b.w - 0.4, tw), 0.1, 8, a, { top: a });
      E.ty(nm, Math.max(0.3, b.w / 2 - tw / 2 + 0.12), b.d + 0.1, 33, '#ffffff');
      if (b.cross) { E.box(b.w - 0.9, b.d, 30, 0.6, 0.15, 9, '#2ecc71'); E.qy(b.w - 0.65, b.w - 0.55, b.d + 0.15, 31, 38, '#ffffff'); E.qy(b.w - 0.8, b.w - 0.4, b.d + 0.15, 33.5, 35.5, '#ffffff'); if (o.lit) o.L.push({ face: 'y', x0: b.w - 0.9, x1: b.w - 0.3, y: b.d + 0.15, z0: 30, z1: 39, col: '#40ff90', neon: 1 }); }
      if (b.pole) { E.box(b.w - 0.25, b.d, 4, 0.15, 0.15, 14, '#ffffff'); for (let z = 5; z < 18; z += 3) E.qy(b.w - 0.25, b.w - 0.1, b.d + 0.15, z, z + 1, '#c0392b'); }
      for (let y = 0.5; y + 0.8 <= b.d - 0.3; y += 1.4) E.winX(b.w, y, y + 0.8, 25, 35, { lit: o.lit && H(b.key, y) < 0.5 });
      if (b.roof) pitchedRoof(E, b, h, Math.round(b.d * 4.5), b.roof); else flatRoof(E, b, h, '#7d838c', { ac: H(b.key, 'ac') < 0.6 });
    },
    gate(E, b, o) {
      // a park gate: two brick pillars and an iron arch with the name
      const c = '#8a4b3a';
      E.box(0, 0, 0, 0.5, 0.5, 26, c, { top: '#6b3a2c' }); E.box(b.w - 0.5, b.d - 0.5, 0, 0.5, 0.5, 26, c, { top: '#6b3a2c' });
      if (b.axis === 'x') { E.box(0.2, 0.1, 26, b.w - 0.4, 0.2, 5, '#2f4650'); E.ty(b.name || 'PARK', b.w / 2 - 0.5, 0.3, 30, '#e8e4da'); }
      else { E.box(0.1, 0.2, 26, 0.2, b.d - 0.4, 5, '#2f4650'); E.tx(b.name || 'PARK', 0.3, b.d / 2 + 0.5, 30, '#e8e4da'); }
    },
  };

  // ======================= furniture =======================
  /** Furniture and room things: type, options. Footprint w x d. */
  function furn(type, o) {
    o = o || {};
    const k = 'F' + type + JSON.stringify(o);
    const f = FURN[type]; if (!f) return null;
    const sz = f.size ? f.size(o) : [1, 1, 30];
    const E = sprite(k, () => { const E = pen(sz[0], sz[1], sz[2] + 20, 4); f.draw(E, o, sz); return E; });
    return { spr: E, w: sz[0], d: sz[1], h: sz[2], seat: f.seat ? f.seat(o, sz) : null };
  }
  const wood = '#8a5a34', wood2 = '#a8743a', metal = '#8a9099';
  const FURN = {
    bed: { size: o => [2, 3, 16], draw(E, o) { const q = o.q || 0; const sheet = ['#6b7fa6', '#3b5b8a', '#1e2b4a'][q]; E.box(0.1, 0.1, 0, 1.8, 2.8, 6, q === 2 ? '#2b2b2b' : wood, {}); E.box(0.1, 0.1, 6, 1.8, 0.25, 16, q === 2 ? '#2b2b2b' : wood); E.box(0.18, 0.35, 6, 1.64, 2.45, 4, '#f4f1ea'); E.box(0.18, 1.05, 10, 1.64, 1.75, 1, sheet, { top: sheet }); E.box(0.3, 0.45, 10, 0.6, 0.45, 2, '#ffffff'); E.box(1.1, 0.45, 10, 0.6, 0.45, 2, '#ffffff'); E.box(0.18, 1.05, 10, 1.64, 0.2, 1, shade(sheet, 0.2)); } },
    nightstand: { size: () => [1, 1, 10], draw(E) { E.box(0.2, 0.2, 0, 0.6, 0.6, 8, wood2); E.qy(0.3, 0.7, 0.8, 4, 5, shade(wood2, -0.3)); E.box(0.38, 0.38, 8, 0.24, 0.24, 6, '#e8d9a8'); E.box(0.42, 0.42, 8, 0.16, 0.16, 2, '#555'); } },
    wardrobe: { size: () => [2, 1, 40], draw(E) { E.box(0.05, 0.1, 0, 1.9, 0.75, 38, '#6b4a2e'); E.qy(1.0, 1.02, 0.85, 2, 36, '#3a2716'); E.px(0.9, 0.85, 20, '#e2c541', 1, 3); E.px(1.12, 0.85, 20, '#e2c541', 1, 3); E.qy(0.15, 0.95, 0.85, 3, 35, shade('#6b4a2e', 0.08)); E.qy(1.05, 1.85, 0.85, 3, 35, shade('#6b4a2e', 0.08)); } },
    mirror: { size: () => [1, 1, 34], draw(E) { E.box(0.4, 0.1, 0, 0.2, 0.2, 2, '#c9a227'); E.qy(0.25, 0.75, 0.3, 2, 32, '#c9a227'); E.qy(0.3, 0.7, 0.31, 4, 30, '#bfe3f2'); E.qy(0.35, 0.45, 0.32, 18, 28, '#e8f6fc'); } },
    desk: { size: () => [2, 1, 22], draw(E, o) { E.box(0.1, 0.15, 0, 0.08, 0.6, 12, '#2a2d33'); E.box(1.82, 0.15, 0, 0.08, 0.6, 12, '#2a2d33'); E.box(0.05, 0.1, 12, 1.9, 0.7, 2, '#e8e4da'); E.box(0.7, 0.2, 14, 0.6, 0.06, 10, '#1b1d22'); E.qy(0.74, 1.26, 0.27, 16, 23, '#4fa3e0'); E.box(0.75, 0.45, 14, 0.5, 0.2, 1, '#333'); if (o.cam) E.box(1.5, 0.4, 14, 0.25, 0.2, 3, '#222'); } },
    chair: { size: () => [1, 1, 18], seat: o => ({ x: 0.5, y: 0.5, z: 7, face: o.face || 'S' }), draw(E, o) { const c = o.col || '#2a2d33'; E.box(0.25, 0.25, 0, 0.5, 0.5, 6, shade(c, -0.2)); E.box(0.22, 0.22, 6, 0.56, 0.56, 2, c); if (o.face === 'N') E.box(0.22, 0.7, 8, 0.56, 0.08, 9, c); else if (o.face === 'W') E.box(0.7, 0.22, 8, 0.08, 0.56, 9, c); else if (o.face === 'E') E.box(0.22, 0.22, 8, 0.08, 0.56, 9, c); else E.box(0.22, 0.22, 8, 0.56, 0.08, 9, c); } },
    stool: { size: () => [1, 1, 12], seat: () => ({ x: 0.5, y: 0.5, z: 11, face: 'N' }), draw(E, o) { E.box(0.46, 0.46, 0, 0.08, 0.08, 10, '#2a2d33'); E.box(0.3, 0.3, 10, 0.4, 0.4, 2, o.col || '#c0392b'); } },
    sofa: { size: o => o.axis === 'y' ? [1, 3, 16] : [3, 1, 16], seat: o => o.axis === 'y' ? { x: o.flip ? 0.45 : 0.55, y: 1.5, z: 8, face: o.flip ? 'W' : 'E' } : { x: 1.5, y: 0.55, z: 8, face: 'S' }, draw(E, o) { const c = o.col || '#7a3b3b'; if (o.axis === 'y' && o.flip) { E.box(0.1, 0.1, 0, 0.8, 2.8, 7, c); E.box(0.1, 0.1, 7, 0.8, 0.25, 5, c); E.box(0.12, 0.4, 7, 0.5, 1.0, 2, shade(c, 0.12)); E.box(0.12, 1.5, 7, 0.5, 1.0, 2, shade(c, 0.12)); E.box(0.65, 0.1, 7, 0.25, 2.8, 9, shade(c, -0.1)); E.box(0.1, 2.65, 7, 0.8, 0.25, 5, c); } else if (o.axis === 'y') { E.box(0.1, 0.1, 0, 0.8, 2.8, 7, c); E.box(0.1, 0.1, 7, 0.25, 2.8, 9, shade(c, -0.1)); E.box(0.1, 0.1, 7, 0.8, 0.25, 5, c); E.box(0.1, 2.65, 7, 0.8, 0.25, 5, c); E.box(0.38, 0.4, 7, 0.5, 1.0, 2, shade(c, 0.12)); E.box(0.38, 1.5, 7, 0.5, 1.0, 2, shade(c, 0.12)); } else { E.box(0.1, 0.1, 0, 2.8, 0.8, 7, c); E.box(0.1, 0.1, 7, 2.8, 0.25, 9, shade(c, -0.1)); E.box(0.1, 0.1, 7, 0.25, 0.8, 5, c); E.box(2.65, 0.1, 7, 0.25, 0.8, 5, c); E.box(0.4, 0.38, 7, 1.0, 0.5, 2, shade(c, 0.12)); E.box(1.5, 0.38, 7, 1.0, 0.5, 2, shade(c, 0.12)); E.box(0.5, 0.2, 9, 0.4, 0.2, 5, '#e2c541'); } } },
    tv: { size: () => [2, 1, 30], draw(E, o) { E.box(0.1, 0.25, 0, 1.8, 0.5, 8, '#2a2d33'); E.qy(0.3, 1.0, 0.75, 2, 6, '#1b1d22'); if (o.console) E.box(1.2, 0.35, 8, 0.4, 0.3, 2, '#111'); E.box(0.25, 0.4, 8, 1.5, 0.08, 20, '#111'); E.qy(0.3, 1.7, 0.48, 10, 27, o.on ? '#3a6ea5' : '#1b2a3a'); if (o.on) { E.qy(0.5, 1.0, 0.49, 12, 18, '#3d8c45'); E.qy(1.1, 1.5, 0.49, 20, 25, '#e8e4da'); } } },
    coffeetable: { size: () => [2, 1, 8], draw(E) { E.box(0.2, 0.2, 0, 1.6, 0.6, 6, wood2); E.box(0.5, 0.35, 6, 0.3, 0.2, 2, '#c0392b'); E.box(1.1, 0.35, 6, 0.4, 0.25, 1, '#e8e4da'); } },
    rug: { size: o => [o.w || 3, o.d || 2, 1], draw(E, o, s) { const c = o.col || '#8a3b5b'; E.qz(0, 0, s[0], s[1], 0, shade(c, -0.15)); E.qz(0.15, 0.15, s[0] - 0.15, s[1] - 0.15, 0, c); E.qz(0.35, 0.35, s[0] - 0.35, s[1] - 0.35, 0, shade(c, 0.15)); } },
    plant: { size: () => [1, 1, 28], draw(E, o) { const big = o.big; E.box(0.32, 0.32, 0, 0.36, 0.36, 8, o.pot || '#d8d2c4'); const c = E.c, [cx, cy] = E.P(0.5, 0.5, 8); const n = big ? 9 : 6; for (let i = 0; i < n; i++) { const a = -1.4 + i * (2.8 / (n - 1)); Iso.line(c, cx, cy, cx + Math.round(Math.sin(a) * (big ? 10 : 7)), cy - Math.round(Math.cos(a) * (big ? 18 : 12)), i % 2 ? '#3f8a3a' : '#5aa84a'); } Iso.disc(c, cx, cy - (big ? 12 : 8), big ? 5 : 3, '#4a943f'); } },
    trophies: { size: () => [2, 1, 36], draw(E, o) { E.box(0.1, 0.15, 0, 1.8, 0.6, 34, '#3a2716'); E.qy(0.2, 1.8, 0.75, 2, 32, '#bfe3f2'); E.qy(0.24, 1.76, 0.76, 3, 31, 'rgba(40,30,22,.85)'); for (let s = 0; s < 3; s++) E.qy(0.24, 1.76, 0.76, 3 + s * 10, 4 + s * 10, '#6b4a2e'); const n = Math.min(9, o.n || 0); for (let i = 0; i < n; i++) { const x = 0.35 + (i % 3) * 0.48, z = 5 + Math.floor(i / 3) * 10; E.qy(x, x + 0.18, 0.77, z, z + 6, i % 4 === 3 ? '#c0c6cc' : '#e2c541'); E.qy(x + 0.04, x + 0.14, 0.77, z + 6, z + 7, '#e2c541'); } } },
    shelf: { size: o => [o.w || 2, 1, o.h || 32], draw(E, o, s) { const c = o.col || '#6b4a2e'; E.box(0.05, 0.1, 0, s[0] - 0.1, 0.6, s[2], c); E.qy(0.12, s[0] - 0.12, 0.7, 2, s[2] - 2, shade(c, -0.35)); for (let z = 3; z < s[2] - 4; z += 8) { E.qy(0.12, s[0] - 0.12, 0.71, z, z + 1, c); for (let x = 0.15; x < s[0] - 0.2; x += 0.1) { const hh = 4 + Math.floor(H(o.seed || 'sh', x + z) * 3); E.qy(x, x + 0.08, 0.72, z + 1, z + 1 + hh, (o.items || ['#c0392b', '#2a6df4', '#e2c541', '#2ecc71', '#e8e4da', '#8e44ad'])[Math.floor(H(o.seed || 'sc', x * 7 + z) * (o.items || [0, 0, 0, 0, 0, 0]).length)]); } } } },
    counter: { size: o => o.axis === 'y' ? [1, o.len || 3, 14] : [o.len || 3, 1, 14], draw(E, o, s) { const c = o.col || '#6b4a2e', top = o.top || '#d8d2c4'; if (o.axis === 'y') { E.box(0.1, 0, 0, 0.8, s[1], 12, c); E.box(0.05, 0, 12, 0.9, s[1], 2, top, { top }); } else { E.box(0, 0.1, 0, s[0], 0.8, 12, c); E.box(0, 0.05, 12, s[0], 0.9, 2, top, { top }); for (let x = 0.5; x < s[0]; x += 1) E.qy(x - 0.3, x + 0.3, 0.9, 3, 10, shade(c, 0.1)); } (o.on || []).forEach(([t, at]) => ITEM[t] && ITEM[t](E, o.axis === 'y' ? 0.5 : at, o.axis === 'y' ? at : 0.5, 14)); } },
    fridge: { size: () => [1, 1, 40], draw(E) { E.box(0.1, 0.15, 0, 0.8, 0.75, 38, '#e8ecf0'); E.qy(0.1, 0.9, 0.9, 24, 25, '#b8bec6'); E.qy(0.75, 0.8, 0.91, 27, 34, '#8a9099'); E.qy(0.75, 0.8, 0.91, 12, 20, '#8a9099'); E.px(0.3, 0.91, 30, '#e74c3c', 2, 2); E.px(0.5, 0.91, 32, '#2a6df4', 2, 2); } },
    stove: { size: () => [1, 1, 16], draw(E, o) { E.box(0.05, 0.1, 0, 0.9, 0.8, 14, '#d8dde4'); E.qy(0.15, 0.85, 0.9, 3, 10, '#2a2d33'); E.box(0.05, 0.1, 14, 0.9, 0.8, 1, '#2a2d33', { top: '#2a2d33' }); E.px(0.35, 0.35, 15, o.hot ? '#ff6b3d' : '#555', 3, 1); E.px(0.65, 0.6, 15, o.hot ? '#ff6b3d' : '#555', 3, 1); if (o.pan) E.box(0.25, 0.25, 15, 0.3, 0.3, 3, '#333'); } },
    sinkunit: { size: () => [1, 1, 16], draw(E) { E.box(0.05, 0.1, 0, 0.9, 0.8, 12, '#d8dde4'); E.box(0.05, 0.05, 12, 0.9, 0.9, 2, '#e8ecf0'); E.qz(0.25, 0.25, 0.75, 0.6, 14, '#9fb3c2'); E.box(0.45, 0.12, 14, 0.08, 0.08, 6, metal); } },
    island: { size: () => [3, 1, 14], draw(E) { E.box(0.05, 0.1, 0, 2.9, 0.8, 12, '#2f4650'); E.box(0, 0.05, 12, 3, 0.9, 2, '#e8ecf0', { top: '#f4f6f8' }); E.box(0.4, 0.3, 14, 0.4, 0.3, 2, '#e2c541'); E.box(1.6, 0.25, 14, 0.5, 0.4, 3, '#c0392b'); E.px(2.4, 0.5, 15, '#7bc043', 3, 2); } },
    shower: { size: () => [1, 1, 40], draw(E) { E.qz(0.05, 0.05, 0.95, 0.95, 1, '#d8e8f0'); E.box(0.05, 0.05, 0, 0.9, 0.9, 2, '#e8ecf0'); E.box(0.1, 0.1, 30, 0.08, 0.08, 6, metal); E.box(0.1, 0.1, 34, 0.35, 0.12, 2, metal); E.qy(0.05, 0.95, 0.95, 2, 36, 'rgba(190,225,240,.45)'); E.qx(0.95, 0.05, 0.95, 2, 36, 'rgba(170,210,230,.4)'); E.qy(0.1, 0.2, 0.96, 4, 34, 'rgba(255,255,255,.5)'); } },
    bathtub: { size: () => [2, 1, 12], draw(E) { E.box(0.05, 0.1, 0, 1.9, 0.8, 10, '#f4f6f8'); E.qz(0.2, 0.25, 1.8, 0.75, 10, '#bfe3f2'); E.box(1.7, 0.4, 10, 0.08, 0.08, 4, metal); } },
    toilet: { size: () => [1, 1, 18], draw(E) { E.box(0.3, 0.1, 0, 0.4, 0.2, 18, '#f4f6f8'); E.box(0.3, 0.25, 0, 0.4, 0.5, 8, '#f4f6f8'); E.box(0.28, 0.3, 8, 0.44, 0.48, 1, '#e8ecf0'); } },
    washbasin: { size: () => [1, 1, 30], draw(E) { E.box(0.2, 0.1, 0, 0.6, 0.5, 12, '#2f4650'); E.box(0.15, 0.08, 12, 0.7, 0.55, 2, '#f4f6f8'); E.qy(0.25, 0.75, 0.1, 16, 30, '#bfe3f2'); E.qy(0.3, 0.4, 0.11, 22, 29, '#e8f6fc'); } },
    lockers: { size: o => [o.n || 3, 1, 34], draw(E, o, s) { for (let i = 0; i < s[0]; i++) { const c = o.col || '#2a6df4'; E.box(i + 0.02, 0.15, 0, 0.96, 0.7, 32, c, { top: shade(c, -0.2) }); for (let z = 22; z < 30; z += 2) E.qy(i + 0.3, i + 0.7, 0.85, z, z + 1, shade(c, -0.35)); E.px(i + 0.8, 0.85, 14, '#ddd', 1, 3); if (o.names) { E.qy(i + 0.25, i + 0.75, 0.85, 4, 8, '#f4f1ea'); } } } },
    benchin: { size: o => o.axis === 'y' ? [1, o.len || 3, 8] : [o.len || 3, 1, 8], seat: (o, s) => o.axis === 'y' ? { x: 0.5, y: s[1] / 2, z: 7, face: 'E' } : { x: s[0] / 2, y: 0.5, z: 7, face: 'S' }, draw(E, o, s) { const c = o.col || '#a8743a'; if (o.axis === 'y') { E.box(0.3, 0.1, 0, 0.4, s[1] - 0.2, 5, '#2a2d33'); E.box(0.2, 0.05, 5, 0.6, s[1] - 0.1, 2, c); } else { E.box(0.1, 0.3, 0, s[0] - 0.2, 0.4, 5, '#2a2d33'); E.box(0.05, 0.2, 5, s[0] - 0.1, 0.6, 2, c); } } },
    treadmill: { size: () => [1, 2, 24], draw(E) { E.box(0.15, 0.1, 0, 0.7, 1.8, 4, '#2a2d33'); E.qz(0.25, 0.2, 0.75, 1.8, 4, '#3a3d44'); E.box(0.15, 0.1, 4, 0.06, 0.06, 18, '#555'); E.box(0.79, 0.1, 4, 0.06, 0.06, 18, '#555'); E.box(0.15, 0.05, 22, 0.7, 0.2, 3, '#1b1d22', { top: '#2f4650' }); E.qy(0.3, 0.7, 0.25, 22, 24, '#7fd1ff'); } },
    bike: { size: () => [1, 1, 20], draw(E) { E.box(0.2, 0.42, 0, 0.6, 0.16, 2, '#2a2d33'); E.box(0.3, 0.46, 2, 0.08, 0.08, 10, '#c0392b'); E.box(0.62, 0.46, 2, 0.08, 0.08, 14, '#555'); E.box(0.25, 0.4, 12, 0.22, 0.2, 2, '#111'); E.box(0.55, 0.38, 16, 0.25, 0.24, 2, '#333'); E.qy(0.35, 0.55, 0.58, 2, 7, '#444'); } },
    rack: { size: () => [2, 1, 26], draw(E) { E.box(0.1, 0.2, 0, 0.1, 0.1, 26, '#333'); E.box(1.8, 0.2, 0, 0.1, 0.1, 26, '#333'); E.box(0.1, 0.2, 24, 1.8, 0.1, 2, '#333'); E.box(-0.1, 0.22, 18, 2.2, 0.05, 1, '#c0c6cc'); [-0.05, 0.08, 1.85, 1.98].forEach(x => E.box(x, 0.12, 14, 0.06, 0.3, 9, '#111')); E.box(0.3, 0.6, 0, 1.4, 0.3, 4, '#1b1d22'); for (let i = 0; i < 5; i++) E.box(0.4 + i * 0.26, 0.62, 4, 0.12, 0.22, 2 + i, '#2a2d33'); } },
    weightbench: { size: () => [1, 2, 10], seat: () => ({ x: 0.5, y: 1, z: 8, face: 'S' }), draw(E) { E.box(0.42, 0.2, 0, 0.16, 1.6, 5, '#333'); E.box(0.3, 0.2, 5, 0.4, 1.6, 3, '#1b1d22', { top: '#2f2f35' }); E.box(0.2, 0.1, 8, 0.08, 0.08, 10, '#555'); E.box(0.72, 0.1, 8, 0.08, 0.08, 10, '#555'); E.box(0.0, 0.12, 17, 1, 0.04, 1, '#c0c6cc'); } },
    massage: { size: () => [1, 2, 12], draw(E) { E.box(0.15, 0.1, 0, 0.7, 1.8, 10, '#e8ecf0'); E.box(0.15, 0.1, 10, 0.7, 1.8, 2, '#5fb3a1', { top: '#7fd0bd' }); E.box(0.3, 0.2, 12, 0.4, 0.3, 2, '#ffffff'); } },
    officedesk: { size: () => [2, 1, 22], draw(E, o) { E.box(0.05, 0.1, 0, 1.9, 0.8, 12, '#4a3a2e'); E.box(0, 0.05, 12, 2, 0.9, 2, '#6b4a2e'); E.box(0.3, 0.3, 14, 0.5, 0.06, 8, '#1b1d22'); E.qy(0.33, 0.77, 0.37, 15, 21, '#4fa3e0'); E.box(1.1, 0.3, 14, 0.5, 0.35, 1, '#f4f1ea'); E.box(1.15, 0.33, 15, 0.4, 0.3, 1, '#ffffff'); if (o.flag) E.box(1.75, 0.2, 14, 0.04, 0.04, 8, '#888'); } },
    whiteboard: { size: () => [2, 1, 32], draw(E) { E.box(0.2, 0.3, 0, 0.06, 0.06, 14, '#555'); E.box(1.74, 0.3, 0, 0.06, 0.06, 14, '#555'); E.qy(0.1, 1.9, 0.38, 12, 30, '#2a2d33'); E.qy(0.14, 1.86, 0.39, 13, 29, '#f4f6f8'); [[0.4, 22], [0.9, 18], [1.3, 24], [0.6, 16], [1.5, 17]].forEach(([x, z], i) => E.px(x, 0.4, z, i % 2 ? '#c0392b' : '#2a6df4', 2, 2)); E.ln([0.5, 0.4, 21], [1.2, 0.4, 19], '#2a6df4'); } },
    rail: { size: () => [2, 1, 24], draw(E, o) { E.box(0.1, 0.45, 0, 0.06, 0.06, 22, metal); E.box(1.84, 0.45, 0, 0.06, 0.06, 22, metal); E.box(0.1, 0.45, 22, 1.8, 0.06, 1, metal); for (let i = 0; i < 6; i++) { const c = (o.cols || ['#e0592f', '#2a6df4', '#e8e4da', '#2b2b2b', '#c9a227', '#7c3aed'])[i % 6]; E.qy(0.25 + i * 0.27, 0.45 + i * 0.27, 0.55, 8, 21, c); } } },
    display: { size: o => [o.w || 2, 1, 18], draw(E, o, s) { E.box(0.05, 0.1, 0, s[0] - 0.1, 0.8, 10, o.col || '#2b2b2b'); E.box(0.05, 0.1, 10, s[0] - 0.1, 0.8, 8, 'rgba(190,225,240,.35)', { top: 'rgba(210,235,250,.45)', edge: '#9aa3b0' }); for (let x = 0.3; x < s[0] - 0.2; x += 0.4) E.box(x, 0.4, 10, 0.18, 0.18, 3, (o.items || ['#e2c541', '#c0c6cc'])[Math.floor(x * 3) % (o.items || [0, 0]).length]); } },
    fountain: { size: () => [3, 3, 22], draw(E) { E.box(0.1, 0.1, 0, 2.8, 2.8, 5, '#c9c1b0', { top: '#d8d2c4' }); E.qz(0.35, 0.35, 2.65, 2.65, 5, '#4a8fc8'); E.box(1.25, 1.25, 5, 0.5, 0.5, 9, '#c9c1b0'); E.box(1.05, 1.05, 14, 0.9, 0.9, 2, '#c9c1b0'); E.box(1.4, 1.4, 16, 0.2, 0.2, 5, '#c9c1b0'); } },
    popcorn: { size: () => [1, 1, 26], draw(E) { E.box(0.15, 0.15, 0, 0.7, 0.7, 12, '#c0392b'); E.box(0.15, 0.15, 12, 0.7, 0.7, 12, 'rgba(255,240,190,.55)', { top: '#c0392b', edge: '#7a1f1f' }); for (let i = 0; i < 12; i++) E.px(0.25 + H('pc', i) * 0.5, 0.25 + H('pd', i) * 0.5, 13 + H('pe', i) * 5, '#fff3c4', 2, 1); } },
    poster: { size: () => [1, 1, 34], draw(E, o) { E.qy(0.1, 0.9, 0.05, 8, 32, '#1b1d22'); E.qy(0.14, 0.86, 0.06, 9, 31, o.col || '#c0392b'); E.qy(0.3, 0.7, 0.07, 16, 26, shade(o.col || '#c0392b', 0.4)); E.ty((o.t || 'FILM').slice(0, 4), 0.18, 0.07, 14, '#ffffff'); } },
    dj: { size: () => [2, 1, 18], draw(E) { E.box(0.05, 0.1, 0, 1.9, 0.8, 14, '#1b1d22'); E.qy(0.1, 1.9, 0.9, 4, 10, '#38e1ff'); E.box(0.3, 0.3, 14, 0.5, 0.4, 1, '#333'); E.box(1.2, 0.3, 14, 0.5, 0.4, 1, '#333'); E.px(0.55, 0.5, 15, '#ff5ad1', 1, 1); E.px(1.45, 0.5, 15, '#ff5ad1', 1, 1); } },
    goal: { size: o => o.axis === 'y' ? [2, 4, 22] : [4, 2, 22], draw(E, o, s) { const W = '#f4f6f8'; if (o.axis === 'y') { const x = o.face === 'W' ? 1.8 : 0.2; E.box(x, 0.1, 0, 0.1, 0.1, 18, W); E.box(x, 3.8, 0, 0.1, 0.1, 18, W); E.box(x, 0.1, 18, 0.1, 3.8, 2, W); const bx = o.face === 'W' ? 0.4 : 1.6; E.ln([x, 0.15, 19], [bx, 0.15, 6], '#c9ced6'); E.ln([x, 3.85, 19], [bx, 3.85, 6], '#c9ced6'); for (let y = 0.15; y < 3.9; y += 0.25) E.ln([x, y, 18], [bx, y, 2], 'rgba(220,225,230,.5)'); E.ln([bx, 0.15, 2], [bx, 3.85, 2], 'rgba(220,225,230,.7)'); } else { const y = o.face === 'N' ? 1.8 : 0.2; E.box(0.1, y, 0, 0.1, 0.1, 18, W); E.box(3.8, y, 0, 0.1, 0.1, 18, W); E.box(0.1, y, 18, 3.8, 0.1, 2, W); const by = o.face === 'N' ? 0.4 : 1.6; for (let x = 0.15; x < 3.9; x += 0.25) E.ln([x, y, 18], [x, by, 2], 'rgba(220,225,230,.5)'); } } },
    cone: { size: () => [1, 1, 6], draw(E, o) { E.box(0.38, 0.38, 0, 0.24, 0.24, 1, o.col || '#ff7a1a'); E.box(0.44, 0.44, 1, 0.12, 0.12, 4, o.col || '#ff7a1a'); E.box(0.44, 0.44, 3, 0.12, 0.12, 1, '#ffffff'); } },
    ladder: { size: () => [1, 4, 2], draw(E) { for (let y = 0; y < 4; y += 0.5) E.qz(0.15, y + 0.05, 0.85, y + 0.12, 1, '#f2d024'); E.qz(0.15, 0, 0.22, 4, 1, '#f2d024'); E.qz(0.78, 0, 0.85, 4, 1, '#f2d024'); } },
    hurdle: { size: () => [1, 1, 8], draw(E) { E.box(0.15, 0.45, 0, 0.05, 0.05, 6, '#e74c3c'); E.box(0.8, 0.45, 0, 0.05, 0.05, 6, '#e74c3c'); E.box(0.15, 0.45, 6, 0.7, 0.05, 1, '#f4f6f8'); } },
    ballbag: { size: () => [1, 1, 10], draw(E) { E.box(0.25, 0.25, 0, 0.5, 0.5, 6, '#2a2d33'); for (let i = 0; i < 5; i++) E.px(0.3 + (i % 3) * 0.15, 0.3 + Math.floor(i / 3) * 0.2, 7, '#f4f6f8', 3, 3); } },
    shirtpegs: { size: o => [o.n || 4, 1, 34], draw(E, o, s) { E.qy(0, s[0], 0.1, 26, 28, '#6b4a2e'); for (let i = 0; i < s[0]; i++) { const c = o.col || '#2a6df4'; E.qy(i + 0.2, i + 0.8, 0.12, 12, 26, c); E.qy(i + 0.05, i + 0.2, 0.12, 20, 26, c); E.qy(i + 0.8, i + 0.95, 0.12, 20, 26, c); E.ty(String(i + 2 + (o.off || 0)), i + 0.38, 0.13, 22, o.num || '#ffffff'); } } },
    bar: { size: o => [o.len || 4, 1, 16], draw(E, o, s) { E.box(0, 0.1, 0, s[0], 0.8, 14, '#3a2a1c'); E.box(0, 0.05, 14, s[0], 0.9, 2, '#1b1d22', { top: '#2a2d33' }); E.qy(0, s[0], 0.9, 2, 3, o.neon || '#38e1ff'); for (let x = 0.3; x < s[0]; x += 0.6) E.box(x, 0.35, 16, 0.08, 0.08, 4, ['#7bc043', '#c9a227', '#e74c3c'][Math.floor(x * 3) % 3]); } },
    bottles: { size: o => [o.len || 4, 1, 30], draw(E, o, s) { E.qy(0, s[0], 0.1, 10, 30, '#14121a'); for (let z = 12; z < 28; z += 6) { E.qy(0, s[0], 0.11, z, z + 1, '#38e1ff'); for (let x = 0.15; x < s[0] - 0.1; x += 0.18) E.qy(x, x + 0.08, 0.12, z + 1, z + 5, ['#7bc043', '#c9a227', '#e74c3c', '#f4f6f8', '#5fb3a1'][Math.floor(H('bt', x * 11 + z) * 5)]); } } },
    piano: { size: () => [2, 1, 22], draw(E) { E.box(0.1, 0.2, 0, 1.8, 0.6, 20, '#14121a'); E.box(0.1, 0.7, 10, 1.8, 0.3, 2, '#14121a'); for (let x = 0.15; x < 1.85; x += 0.12) E.qz(x, 0.72, x + 0.1, 0.95, 12, '#f4f6f8'); } },
    guitar: { size: () => [1, 1, 24], draw(E) { E.box(0.45, 0.4, 0, 0.1, 0.1, 6, '#333'); E.qy(0.35, 0.65, 0.5, 4, 12, '#c0712f'); E.qy(0.38, 0.62, 0.5, 12, 15, '#d08a45'); E.qy(0.47, 0.53, 0.5, 15, 26, '#5a3d22'); E.px(0.47, 0.5, 9, '#3a2716', 2, 2); } },
    cage: { size: o => [o.w || 6, o.d || 4, 22], draw(E, o, s) { E.qz(0, 0, s[0], s[1], 0, '#3a8f45'); for (let x = 0; x < s[0]; x += 1) E.qz(x, 0, x + 0.5, s[1], 0, '#45a050'); E.ln([s[0] / 2, 0, 0], [s[0] / 2, s[1], 0], '#e8f2e8'); for (let x = 0; x <= s[0] + 0.01; x += 1) { E.box(Math.min(x, s[0] - 0.06), 0, 0, 0.06, 0.06, 18, '#5f6b73'); } for (let y = 0; y <= s[1] + 0.01; y += 1) E.box(0, Math.min(y, s[1] - 0.06), 0, 0.06, 0.06, 18, '#5f6b73'); E.ln([0, 0, 18], [s[0], 0, 18], '#5f6b73'); E.ln([0, 0, 18], [0, s[1], 18], '#5f6b73'); for (let x = 0; x < s[0]; x += 0.25) E.ln([x, 0, 0], [x, 0, 18], 'rgba(120,132,140,.4)'); for (let y = 0; y < s[1]; y += 0.25) E.ln([0, y, 0], [0, y, 18], 'rgba(120,132,140,.4)'); [[0.2, s[1] / 2 - 0.6], [s[0] - 0.3, s[1] / 2 - 0.6]].forEach(([x, y]) => { E.box(x, y, 0, 0.05, 0.05, 9, '#f4f6f8'); E.box(x, y + 1.2, 0, 0.05, 0.05, 9, '#f4f6f8'); E.box(x, y, 9, 0.05, 1.25, 1, '#f4f6f8'); }); } },
    frontrail: { size: o => o.axis === 'y' ? [1, o.len || 4, 12] : [o.len || 4, 1, 12], draw(E, o, s) { const c = '#5f6b73'; if (o.axis === 'y') { for (let y = 0; y <= s[1]; y += 1) E.box(0.45, Math.min(y, s[1] - 0.06), 0, 0.06, 0.06, 12, c); E.ln([0.48, 0, 12], [0.48, s[1], 12], c); for (let y = 0; y < s[1]; y += 0.25) E.ln([0.48, y, 0], [0.48, y, 12], 'rgba(120,132,140,.4)'); } else { for (let x = 0; x <= s[0]; x += 1) E.box(Math.min(x, s[0] - 0.06), 0.45, 0, 0.06, 0.06, 12, c); E.ln([0, 0.48, 12], [s[0], 0.48, 12], c); for (let x = 0; x < s[0]; x += 0.25) E.ln([x, 0.48, 0], [x, 0.48, 12], 'rgba(120,132,140,.4)'); } } },
    lowwall: { size: o => o.axis === 'y' ? [1, o.len || 3, o.h || 14] : [o.len || 3, 1, o.h || 14], draw(E, o, s) { const c = o.col || '#d8d2c4'; if (o.axis === 'y') E.box(0.4, 0, 0, 0.2, s[1], s[2], c, { top: shade(c, -0.3) }); else E.box(0, 0.4, 0, s[0], 0.2, s[2], c, { top: shade(c, -0.3) }); } },
    table: { size: o => [o.w || 1, o.d || 1, 12], draw(E, o, s) { const top = o.cloth ? '#f4f6f8' : (o.col || wood2); const leg = o.col ? shade(o.col, -0.3) : wood; if (o.round) { E.box(s[0] / 2 - 0.05, s[1] / 2 - 0.05, 0, 0.1, 0.1, 10, '#2a2d33'); E.box(s[0] / 2 - 0.35, s[1] / 2 - 0.35, 10, 0.7, 0.7, 2, top); } else { [[0.15, 0.15], [s[0] - 0.22, 0.15], [0.15, s[1] - 0.22], [s[0] - 0.22, s[1] - 0.22]].forEach(([x, y]) => E.box(x, y, 0, 0.07, 0.07, 10, leg)); E.box(0.08, 0.08, 10, s[0] - 0.16, s[1] - 0.16, 2, top); if (o.cloth) { E.qy(0.08, s[0] - 0.08, s[1] - 0.08, 6, 10, '#e8ecf0'); E.qx(s[0] - 0.08, 0.08, s[1] - 0.08, 6, 10, '#d8dde4'); } } (o.on || []).forEach(([t, x, y]) => ITEM[t] && ITEM[t](E, x, y, 12)); } },
    lamp: { size: () => [1, 1, 34], draw(E) { E.box(0.4, 0.4, 0, 0.2, 0.2, 2, '#2a2d33'); E.box(0.47, 0.47, 2, 0.06, 0.06, 24, '#2a2d33'); E.box(0.3, 0.3, 26, 0.4, 0.4, 7, '#f2e2a0', { edge: '#c9b070' }); } },
    pendant: { size: () => [1, 1, 70], draw(E) { E.box(0.48, 0.48, 46, 0.04, 0.04, 22, '#2a2d33'); E.box(0.36, 0.36, 40, 0.28, 0.28, 6, '#c9a227', { top: '#e2c541' }); E.px(0.5, 0.5, 39, '#fff3c4', 2, 1); } },
    window: { size: () => [1, 1, 40], draw() {} },
    bball: { size: () => [1, 1, 8], draw(E) { E.disc(0.5, 0.5, 3, 3, '#f4f6f8'); E.px(0.5, 0.5, 4, '#222', 2, 2); } },
    dogbed: { size: () => [1, 1, 6], draw(E) { E.box(0.15, 0.15, 0, 0.7, 0.7, 4, '#8a3b5b'); E.qz(0.3, 0.3, 0.7, 0.7, 4, '#c26a8a'); } },
    radiator: { size: () => [1, 1, 16], draw(E) { E.qy(0.1, 0.9, 0.1, 3, 14, '#e8ecf0'); for (let x = 0.15; x < 0.9; x += 0.12) E.qy(x, x + 0.03, 0.11, 3, 14, '#c9ced6'); } },
    photo: { size: () => [1, 1, 32], draw(E, o) { E.qy(0.25, 0.75, 0.05, 18, 30, '#3a2716'); E.qy(0.3, 0.7, 0.06, 19, 29, o.col || '#7fa9c9'); E.px(0.45, 0.07, 23, '#e8b896', 3, 3); E.px(0.55, 0.07, 24, '#a26a45', 3, 3); } },
    photoX: { size: () => [1, 1, 32], draw(E, o) { E.qx(0.05, 0.25, 0.75, 18, 30, '#3a2716'); E.qx(0.06, 0.3, 0.7, 19, 29, o.col || '#7fa9c9'); E.px(0.07, 0.45, 23, '#e8b896', 3, 3); } },
    tvwall: { size: () => [1, 2, 40], draw(E, o) { E.qx(0.08, 0.1, 1.9, 18, 34, '#111'); E.qx(0.09, 0.15, 1.85, 19, 33, o.on ? '#3a6ea5' : '#1b2a3a'); if (o.on) E.qx(0.1, 0.5, 1.2, 21, 28, '#3d8c45'); } },
    massagebench: { size: () => [1, 2, 12], draw(E) { FURN.massage.draw(E); } },
    crate: { size: () => [1, 1, 10], draw(E, o) { E.box(0.1, 0.15, 0, 0.8, 0.7, 8, '#8a6a3a'); for (let i = 0; i < 6; i++) E.px(0.2 + (i % 3) * 0.22, 0.25 + Math.floor(i / 3) * 0.25, 9, o.col || '#e74c3c', 3, 2); } },
    cakes: { size: () => [2, 1, 18], draw(E) { FURN.display.draw(E, { items: ['#f19cc0', '#e2c541', '#8a5a34', '#f4f1ea'] }, [2, 1, 18]); } },
    espresso: { size: () => [1, 1, 24], draw(E) { E.box(0.15, 0.2, 0, 0.7, 0.6, 14, '#c0c6cc'); E.box(0.15, 0.2, 14, 0.7, 0.6, 4, '#2a2d33'); E.qy(0.3, 0.7, 0.8, 4, 9, '#1b1d22'); E.px(0.4, 0.81, 7, '#f4f1ea', 2, 2); } },
    register: { size: () => [1, 1, 18], draw(E) { E.box(0.25, 0.3, 0, 0.5, 0.4, 6, '#2a2d33'); E.box(0.3, 0.3, 6, 0.4, 0.08, 6, '#1b1d22'); E.qy(0.33, 0.67, 0.38, 7, 11, '#7bc043'); } },
    menuboard: { size: () => [2, 1, 40], draw(E) { E.qy(0.1, 1.9, 0.05, 24, 38, '#3a2716'); E.qy(0.15, 1.85, 0.06, 25, 37, '#26302c'); E.ty('MENU', 0.75, 0.07, 36, '#f4f1ea'); for (let z = 27; z < 33; z += 2) E.qy(0.25, 1.75, 0.07, z, z + 1, 'rgba(244,241,234,.6)'); } },
    menuboardX: { size: () => [1, 2, 40], draw(E) { E.qx(0.05, 0.1, 1.9, 24, 38, '#3a2716'); E.qx(0.06, 0.15, 1.85, 25, 37, '#26302c'); E.tx('MENU', 0.07, 1.25, 36, '#f4f1ea'); } },
    screen: { size: () => [1, 3, 44], draw(E, o) { E.qx(0.05, 0.2, 2.8, 4, 40, '#111'); E.qx(0.06, 0.3, 2.7, 6, 38, '#1b1424'); E.tx(o.t || 'SCREEN 1', 0.07, 2.4, 36, '#e2c541'); E.qx(0.07, 0.9, 2.1, 6, 28, '#0b0910'); } },
    tunnel: { size: () => [1, 3, 44], draw(E) { E.qx(0.05, 0.2, 2.8, 0, 34, '#454a56'); E.qx(0.06, 0.4, 2.6, 0, 30, '#3d8c45'); for (let y = 0.4; y < 2.6; y += 0.4) E.qx(0.07, y, y + 0.2, 0, 30, '#47994f'); E.qx(0.07, 0.4, 2.6, 22, 30, '#9aa3b0'); for (let y = 0.5; y < 2.5; y += 0.2) E.px(0.07, y, 27, ['#e74c3c', '#f4f6f8', '#2a6df4'][Math.floor(y * 10) % 3], 1, 2); E.tx('TO THE PITCH', 0.08, 2.4, 40, '#ffffff'); } },
  };
  /** Small things on tables and counters. */
  const ITEM = {
    cup(E, x, y, z) { E.box(x - 0.06, y - 0.06, z, 0.12, 0.12, 3, '#f4f1ea'); E.px(x, y, z + 3, '#6b4a2e', 1, 1); },
    plate(E, x, y, z) { E.qz(x - 0.18, y - 0.18, x + 0.18, y + 0.18, z, '#f4f6f8'); E.px(x, y, z + 1, ['#e2c541', '#c0392b', '#7bc043'][Math.floor((x + y) * 7) % 3], 3, 2); },
    candle(E, x, y, z) { E.box(x - 0.03, y - 0.03, z, 0.06, 0.06, 4, '#f4f1ea'); E.px(x, y, z + 6, '#ffb020', 1, 2); },
    laptop(E, x, y, z) { E.qz(x - 0.2, y - 0.12, x + 0.2, y + 0.12, z, '#8a9099'); E.qy(x - 0.2, x + 0.2, y - 0.12, z, z + 6, '#c0c6cc'); E.qy(x - 0.17, x + 0.17, y - 0.11, z + 1, z + 5, '#4fa3e0'); },
    vase(E, x, y, z) { E.box(x - 0.05, y - 0.05, z, 0.1, 0.1, 5, '#2a6df4'); E.px(x - 0.05, y, z + 8, '#e74c3c', 2, 2); E.px(x + 0.05, y, z + 7, '#f1c40f', 2, 2); },
    pan(E, x, y, z) { E.box(x - 0.15, y - 0.15, z, 0.3, 0.3, 2, '#333'); },
    fruit(E, x, y, z) { E.qz(x - 0.2, y - 0.15, x + 0.2, y + 0.15, z, '#c9a227'); ['#e74c3c', '#f39c12', '#7bc043'].forEach((c, i) => E.px(x - 0.1 + i * 0.1, y, z + 2, c, 2, 2)); },
    books(E, x, y, z) { ['#c0392b', '#2a6df4', '#e2c541'].forEach((c, i) => E.box(x - 0.15, y - 0.12, z + i * 1.5, 0.3, 0.24, 1.5, c)); },
    till(E, x, y, z) { E.box(x - 0.15, y - 0.12, z, 0.3, 0.24, 4, '#2a2d33'); E.px(x, y, z + 5, '#7bc043', 2, 1); },
    machine(E, x, y, z) { E.box(x - 0.2, y - 0.2, z, 0.4, 0.35, 10, '#c0c6cc'); E.box(x - 0.2, y - 0.2, z + 10, 0.4, 0.35, 2, '#2a2d33'); },
    jar(E, x, y, z) { E.box(x - 0.07, y - 0.07, z, 0.14, 0.14, 5, 'rgba(200,230,240,.7)'); E.px(x, y, z + 2, '#e2c541', 1, 2); },
  };

  /** A small dog (for dog walkers and the family). */
  function dog(col, view, fr) {
    return sprite('dog' + col + view + fr, () => {
      const [cv, c] = Iso.canvas(16, 12); c.imageSmoothingEnabled = false;
      const R = (x, y, w, h, cc) => { c.fillStyle = cc; c.fillRect(x, y, w, h); };
      const dk = shade(col, -0.35), ol = '#0e1117';
      const leg = fr % 2;
      if (view === 'E' || view === 'W') {
        R(3, 4, 9, 4, ol); R(4, 5, 7, 2, col); R(10, 2, 4, 4, ol); R(11, 3, 2, 2, col); R(13, 4, 1, 1, ol); R(2, 3, 2, 2, ol);
        R(4, 8, 1, 3 - leg, dk); R(6, 8, 1, 2 + leg, dk); R(9, 8, 1, 3 - leg, dk); R(10, 8, 1, 2 + leg, dk); R(11, 3, 1, 1, dk);
      } else {
        R(5, 2, 6, 9, ol); R(6, 3, 4, 7, col); R(6, 3, 1, 2, dk); R(9, 3, 1, 2, dk); if (view === 'S') { R(7, 5, 1, 1, ol); R(8, 5, 1, 1, ol); R(7, 7, 2, 1, '#222'); } R(6, 10, 1, 1 + leg, dk); R(9, 10, 1, 2 - leg, dk);
      }
      if (view === 'W') { const [cv2, c2] = Iso.canvas(16, 12); c2.translate(16, 0); c2.scale(-1, 1); c2.drawImage(cv, 0, 0); return { cv: cv2, ox: 8, oy: 11 }; }
      return { cv, ox: 8, oy: 11 };
    });
  }
  /** A pigeon: frame 0 stand, 1 peck, 2 flap. */
  function bird(fr) { return sprite('bird' + fr, () => { const [cv, c] = Iso.canvas(8, 8); const R = (x, y, w, h, cc) => { c.fillStyle = cc; c.fillRect(x, y, w, h); }; if (fr === 2) { R(1, 2, 6, 2, '#8a9099'); R(0, 1, 2, 1, '#6b7280'); R(6, 1, 2, 1, '#6b7280'); R(3, 3, 2, 2, '#5d6570'); } else { R(2, 3, 4, 3, '#8a9099'); R(fr ? 5 : 4, fr ? 4 : 1, 2, 2, '#5d6570'); R(fr ? 7 : 6, fr ? 5 : 2, 1, 1, '#c9a227'); R(3, 6, 1, 1, '#c0392b'); R(5, 6, 1, 1, '#c0392b'); R(3, 4, 2, 1, '#7a8a9a'); } return { cv, ox: 4, oy: 7 }; }); }
  /** A football. */
  function ball() { return sprite('ball', () => { const [cv, c] = Iso.canvas(5, 5); c.fillStyle = '#0e1117'; c.fillRect(1, 0, 3, 5); c.fillRect(0, 1, 5, 3); c.fillStyle = '#f4f6f8'; c.fillRect(1, 1, 3, 3); c.fillStyle = '#333'; c.fillRect(2, 2, 1, 1); return { cv, ox: 2, oy: 4 }; }); }

  return { tree: TREE, lamp, bench, bin, bollard, hydrant, planter, sign, aboard, hedge, fence, busStop, tlight, umbrellaTable, crate, car, bus, CARC, building, furn, FURN, dog, bird, ball };
})();
