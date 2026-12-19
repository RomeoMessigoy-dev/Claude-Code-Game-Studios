// PROTOTYPE - NOT FOR PRODUCTION
// Question: does moving and fighting as a sorcerer feel fluid and powerful enough that you want to keep going from Grade 4 toward Special Grade?
// Date: 2026-12-19
// render.js — the isometric pixel renderer: pre-rendered ground, cached building / tree / prop
// sprites, procedurally posed characters with outlines, curse silhouettes, particles, lighting,
// weather, and the depth sort that keeps them in the right order.
'use strict';

let LW = 427, LH = 240; // the low-resolution world buffer, scaled by PXS (3, more when zoomed) to the screen; fit() sizes it
const Render = (() => {
  const [buf, g] = makeCanvas(LW, LH);
  const [tmp, tg] = makeCanvas(160, 160);
  const [sil, sg] = makeCanvas(160, 160);
  const [lightC, lg] = makeCanvas(LW, LH);
  const cam = { x: 0, y: 0, shake: 0, shakeT: 0, zoom: 1, zoomTo: 1, ox: 0, oy: 0, flash: 0, flashCol: '#fff', invert: 0, tilt: 0 };
  const spriteCache = new Map();

  // ---- projection ----------------------------------------------------------------------
  function proj(x, y, z = 0) { return [Math.round((x - y) * TW / 2 - cam.x + LW / 2 + cam.ox), Math.round((x + y) * TH / 2 - z * ZPX - cam.y + LH / 2 + cam.oy)]; }
  /** Screen (buffer) point back to the ground plane. */
  function unproj(sx, sy) { const a = (sx - LW / 2 + cam.x) / (TW / 2), b = (sy - LH / 2 + cam.y) / (TH / 2); return [(a + b) / 2, (b - a) / 2]; }
  function shake(amount, time = 0.25) { const a = amount * tune.shakeScale; if (a > cam.shake) { cam.shake = a; cam.shakeT = time; } }
  function zoomPunch(z) { cam.zoom = Math.max(cam.zoom, z); }
  function flash(col, amt) { cam.flashCol = col; cam.flash = Math.max(cam.flash, amt); }

  // ---- ground pre-render -----------------------------------------------------------------
  const M = 90; // headroom above the map for interior back walls
  function diamond(gc, px, py, col) { for (let r = 0; r < 16; r++) { const w = r < 8 ? (r + 1) * 2 : (16 - r) * 2; gc.fillStyle = col; gc.fillRect(px - w, py + r, w * 2, 1); } }
  function inDiamond(dx, dy) { return Math.abs(dx) / 16 + Math.abs(dy - 8) / 8 <= 0.95; }
  // The ground is cut into chunks no bigger than CH_W x CH_H: one canvas for the whole bigger map
  // would pass the size a phone browser allows for a single canvas.
  const CH_W = 2048, CH_H = 1024;
  function prerenderGround(z) {
    const W2 = (z.w + z.h) * 16, H2 = (z.w + z.h) * 8 + M + 8;
    z.gox = z.h * 16; z.goy = M; z.groundW = W2; z.groundH = H2; z.chunks = [];
    for (let y0 = 0; y0 < H2; y0 += CH_H) for (let x0 = 0; x0 < W2; x0 += CH_W) {
      const w = Math.min(CH_W, W2 - x0), h = Math.min(CH_H, H2 - y0), [c, gc] = makeCanvas(w, h);
      gc.translate(-x0, -y0); paintGround(z, gc, x0, y0, w, h); z.chunks.push({ c, x0, y0, w, h });
    }
    z.minimap = makeMinimap(z);
  }
  /** Draw the ground of z under the view whose top-left sits at (sx,sy) in ground pixels. */
  function drawGround(z, sx, sy) {
    for (const k of z.chunks) {
      const ax = Math.max(sx, k.x0), ay = Math.max(sy, k.y0), bx = Math.min(sx + LW, k.x0 + k.w), by = Math.min(sy + LH, k.y0 + k.h);
      if (bx <= ax || by <= ay) continue;
      g.drawImage(k.c, ax - k.x0, ay - k.y0, bx - ax, by - ay, ax - sx, ay - sy, bx - ax, by - ay);
    }
  }
  function paintGround(z, gc, x0, y0, cw, chh) {
    const tileAt = (x, y) => World.getT(z, x, y);
    for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) {
      const t = z.tile[y * z.w + x], cols = TILE_COL[t], px = (x - y) * 16 + z.gox, py = (x + y) * 8 + M;
      if (px + 17 < x0 || px - 17 > x0 + cw || py + 17 < y0 || py - 1 > y0 + chh) continue;
      const v = hash2(x, y, 1);
      diamond(gc, px, py, cols[v < 0.6 ? 0 : v < 0.8 ? 1 : 2]);
      // detail pixels inside the diamond
      const det = (n, col, s = 1) => { for (let i = 0; i < n; i++) { const dx = Math.floor((hash2(x, y, 10 + i) - 0.5) * 28), dy = Math.floor(hash2(x, y, 40 + i) * 15); if (inDiamond(dx, dy)) { gc.fillStyle = col; gc.fillRect(px + dx, py + dy, s, 1); } } };
      switch (t) {
        case T.GRASS: case T.FOREST: det(6, shade(cols[0], -0.18), 1); det(4, shade(cols[0], 0.15), 2); if (v > 0.93) det(2, v > 0.965 ? '#f4f0e0' : '#f2c84a'); if (t === T.FOREST && v < 0.2) det(3, '#8a6b43'); break;
        case T.ROAD: {
          det(3, shade(cols[0], -0.15), 2);
          const r = (a, b) => tileAt(a, b) === T.ROAD;
          const hc = r(x, y - 1) && r(x, y + 1) && !r(x, y - 2) && !r(x, y + 2) && r(x - 1, y) && r(x + 1, y);
          const vc = r(x - 1, y) && r(x + 1, y) && !r(x - 2, y) && !r(x + 2, y) && r(x, y - 1) && r(x, y + 1);
          if (hc && !vc && x % 2 === 0) pxLine(gc, px - 5, py + 5, px + 5, py + 10, 1, '#e8e2c0');
          if (vc && !hc && y % 2 === 0) pxLine(gc, px + 5, py + 5, px - 5, py + 10, 1, '#e8e2c0');
          break;
        }
        case T.WALK: case T.TILEF: gc.fillStyle = shade(cols[0], 0.12); for (let r = 1; r < 8; r++) { gc.fillRect(px - r * 2, py + r, 1, 1); } det(2, shade(cols[0], -0.12)); break;
        case T.STONE: det(5, shade(cols[0], -0.2)); pxLine(gc, px - 8, py + 6, px + 2, py + 11, 1, shade(cols[0], -0.12)); break;
        case T.WOOD: for (let k = -2; k <= 2; k++) pxLine(gc, px - 12 + k * 5 + 6, py + 2 + k * 2.5 + 3, px + k * 5 + 6, py + 8 + k * 2.5 + 3, 1, shade(cols[0], -0.2)); break;
        case T.DIRT: case T.SAND: case T.PATH: det(5, shade(cols[0], -0.15)); det(2, shade(cols[0], 0.2)); break;
        case T.WATER: case T.DEEP: case T.SHALLOW: det(3, shade(cols[0], 0.25), 3); break;
        case T.CURSED: det(4, '#5a2a4a'); if (v > 0.7) pxLine(gc, px - 10 + v * 8, py + 4, px + 4, py + 11, 1, '#7a1f3a'); if (v < 0.04) { gc.fillStyle = '#e8d84a'; gc.fillRect(px - 1, py + 7, 3, 2); gc.fillStyle = '#c0392b'; gc.fillRect(px, py + 7, 1, 2); } break;
        case T.LAVA: det(6, '#ffd24a', 2); break;
        case T.ASH: det(5, '#2a201e'); if (v > 0.85) det(2, '#f07a2a'); break;
        case T.RAIL: pxLine(gc, px - 12, py + 5, px + 4, py + 13, 1, '#9a9a9a'); pxLine(gc, px - 4, py + 1, px + 12, py + 9, 1, '#9a9a9a'); det(3, '#3a3530', 2); break;
        case T.TATAMI: pxLine(gc, px - 15, py + 8, px, py + 15, 1, shade(cols[0], -0.2)); break;
        case T.CONC: det(6, shade(cols[0], -0.12)); break;
      }
      // shoreline foam where water meets land
      if ((t === T.SHALLOW) && [tileAt(x - 1, y), tileAt(x, y - 1)].some(n => n === T.SAND)) { gc.fillStyle = 'rgba(255,255,255,0.5)'; gc.fillRect(px - 10, py + 4, 8, 1); }
      if (z.rooftop && (x === 0 || y === 0 || x === z.w - 1 || y === z.h - 1)) { gc.fillStyle = '#6d7078'; gc.fillRect(px - 16, py + 7, 32, 2); }
    }
    if (z.walls) { // interior and tunnel back walls, behind everything
      const wallH = z.id === 'subway' ? 60 : 50, wc = z.id === 'subway' ? '#4a4e5a' : z.interior === 'konbini' ? '#e4e8ec' : z.interior === 'blackmarket' ? '#3a3040' : '#b89a72';
      for (let x = 0; x < z.w; x++) { const px = x * 16 + z.gox, py = x * 8 + M; pxPoly(gc, [px, py - wallH, px + 16, py + 8 - wallH, px + 16, py + 8, px, py], shade(wc, -0.05)); if (x % 3 === 1) pxPoly(gc, [px + 4, py - wallH + 14, px + 12, py - wallH + 18, px + 12, py - wallH + 30, px + 4, py - wallH + 26], z.id === 'subway' ? '#e8d84a' : shade(wc, 0.25)); }
      for (let y = 0; y < z.h; y++) { const px = -y * 16 + z.gox, py = y * 8 + M; pxPoly(gc, [px, py - wallH, px - 16, py + 8 - wallH, px - 16, py + 8, px, py], shade(wc, -0.25)); }
      gc.fillStyle = shade(wc, -0.4); for (let x = 0; x < z.w; x++) gc.fillRect(x * 16 + z.gox, x * 8 + M - wallH, 16, 2);
    }
  }
  function makeMinimap(z) {
    const [c, mc] = makeCanvas(z.w, z.h);
    for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) { mc.fillStyle = TILE_COL[z.tile[y * z.w + x]][0]; mc.fillRect(x, y, 1, 1); }
    mc.fillStyle = '#2a2a34'; for (const b of z.buildings) mc.fillRect(b.x, b.y, b.w, b.h);
    mc.fillStyle = '#2d5a28'; for (const p of z.props) if (p.kind === 'tree' || p.kind === 'pine' || p.kind === 'sakura') mc.fillRect(p.tx, p.ty, 1, 1);
    return c;
  }

  // ---- iso box helper for sprites --------------------------------------------------------
  /** Box with ground footprint w x h tiles and height hz units, drawn with its back corner at (ox,oy). */
  function isoBox(gc, ox, oy, w, h, hz, top, left, right, edge = null) {
    const P = (x, y, z) => [ox + (x - y) * 16, oy + (x + y) * 8 - z * ZPX];
    const A = P(0, 0, hz), B = P(w, 0, hz), C = P(w, h, hz), D = P(0, h, hz), Cg = P(w, h, 0), Bg = P(w, 0, 0), Dg = P(0, h, 0);
    pxPoly(gc, [...D, ...C, ...Cg, ...Dg], left);
    pxPoly(gc, [...C, ...B, ...Bg, ...Cg], right);
    pxPoly(gc, [...A, ...B, ...C, ...D], top);
    if (edge) { pxLine(gc, D[0], D[1], C[0], C[1], 1, edge); pxLine(gc, C[0], C[1], B[0], B[1], 1, edge); pxLine(gc, C[0], C[1], Cg[0], Cg[1], 1, edge); }
    return { A, B, C, D };
  }
  /** A point on the building's front (y+h) face: u along x, v up. */
  function facePt(ox, oy, w, h, face, u, v) { return face === 'L' ? [ox + (u - h) * 16, oy + (u + h) * 8 - v * ZPX] : [ox + (w - u) * 16, oy + (w + u) * 8 - v * ZPX]; }
  function faceRect(gc, ox, oy, w, h, face, u0, v0, du, dv, col) {
    const a = facePt(ox, oy, w, h, face, u0, v0), b = facePt(ox, oy, w, h, face, u0 + du, v0), c = facePt(ox, oy, w, h, face, u0 + du, v0 + dv), d = facePt(ox, oy, w, h, face, u0, v0 + dv);
    pxPoly(gc, [...a, ...b, ...c, ...d], col);
  }

  // ---- building sprites ------------------------------------------------------------------
  function buildingSprite(b, night) {
    const key = 'b' + b.x + ',' + b.y + (night ? 'n' : 'd');
    let s = spriteCache.get(key);
    if (s) return s;
    const roofH = (b.kind === 'temple' || b.kind === 'house' || b.kind === 'shrine') ? Math.min(b.w, b.h) * 0.55 + 0.6 : 0.4;
    const top = Math.ceil((b.hgt + roofH) * ZPX) + 12, W2 = (b.w + b.h) * 16 + 24, H2 = (b.w + b.h) * 8 + top + 4;
    const [c, gc] = makeCanvas(W2, H2);
    const ox = b.h * 16 + 12, oy = top; // back-corner ground point
    const wall = b.wall || '#c9c2b6', L = shade(wall, -0.06), Rt = shade(wall, -0.32), roof = b.roof || '#555';
    const rs = hash2(b.x, b.y, 3);
    if (b.broken) {
      for (let u = 0; u < b.w; u += 1) { const hh = b.hgt * (0.45 + 0.55 * hash2(b.x + u, b.y, 5)); faceRect(gc, ox, oy, b.w, b.h, 'L', u, 0, 1, hh, (u % 2 ? L : shade(L, -0.05))); }
      for (let u = 0; u < b.h; u += 1) { const hh = b.hgt * (0.45 + 0.55 * hash2(b.x, b.y + u, 6)); faceRect(gc, ox, oy, b.w, b.h, 'R', u, 0, 1, hh, (u % 2 ? Rt : shade(Rt, -0.05))); }
      for (let i = 0; i < 6; i++) { const u = hash2(b.x, i, 7) * b.w, v = hash2(i, b.y, 8) * b.hgt * 0.5; faceRect(gc, ox, oy, b.w, b.h, 'L', u, v, 0.3, 0.5, '#1a141c'); }
      for (let i = 0; i < 5; i++) { const p = facePt(ox, oy, b.w, b.h, 'L', hash2(i, 3, b.x) * b.w, hash2(i, 4, b.y) * b.hgt * 0.4); pxLine(gc, p[0], p[1], p[0] + 4, p[1] + 6, 1, '#2a2028'); }
    } else {
      const box = isoBox(gc, ox, oy, b.w, b.h, b.hgt, roof, L, Rt);
      // base strip
      faceRect(gc, ox, oy, b.w, b.h, 'L', 0, 0, b.w, 0.25, shade(wall, -0.3)); faceRect(gc, ox, oy, b.w, b.h, 'R', 0, 0, b.h, 0.25, shade(wall, -0.45));
      if (b.kind === 'city' || b.kind === 'tower' || b.kind === 'station') {
        const floors = Math.max(1, Math.floor((b.hgt - 0.6) / 1.3));
        for (let f = 0; f < floors; f++) for (const face of ['L', 'R']) {
          const len = face === 'L' ? b.w : b.h;
          for (let u = 0; u < len; u++) {
            const lit = night && hash2(b.x + u * 7, b.y + f * 13, face === 'L' ? 1 : 2) < 0.45;
            const wc = lit ? (hash2(u, f, b.x) < 0.5 ? '#ffe08a' : '#ffd0a0') : (face === 'L' ? '#3d5068' : '#2c3a4c');
            faceRect(gc, ox, oy, b.w, b.h, face, u + 0.2, 0.9 + f * 1.3, 0.6, 0.6, wc);
            if (!lit) faceRect(gc, ox, oy, b.w, b.h, face, u + 0.2, 1.3 + f * 1.3, 0.25, 0.2, '#6f8aa8');
          }
        }
        // roof edge and rooftop clutter
        pxLine(gc, box.D[0], box.D[1], box.C[0], box.C[1], 1, shade(roof, 0.25)); pxLine(gc, box.C[0], box.C[1], box.B[0], box.B[1], 1, shade(roof, 0.15));
        if (b.w >= 3 && b.h >= 3) isoBox(gc, ox + 16 * (0.6 - 0.6), oy - b.hgt * ZPX + 16 * 0.6 * 0.5 + 8, 1, 1, 0.6, '#9a9ca4', '#7a7c84', '#5a5c64');
        if (b.kind === 'tower') for (let f = 0; f < b.hgt; f += 2) faceRect(gc, ox, oy, b.w, b.h, 'L', 0, f + 0.2, b.w, 0.08, shade(wall, 0.15));
      } else if (b.kind === 'wall') {
        for (let u = 0; u < b.w; u += 4) faceRect(gc, ox, oy, b.w, b.h, 'L', u + 1, 1.2, 2, 0.8, '#e8d84a');
      } else {
        // temples, houses, shrines: posts, panels, then a pitched roof
        const post = b.trim || shade(wall, -0.5);
        for (let u = 0; u <= b.w; u += 2) faceRect(gc, ox, oy, b.w, b.h, 'L', Math.min(u, b.w - 0.2), 0, 0.2, b.hgt, shade(wall, -0.45));
        for (let u = 0; u <= b.h; u += 2) faceRect(gc, ox, oy, b.w, b.h, 'R', Math.min(u, b.h - 0.2), 0, 0.2, b.hgt, shade(wall, -0.6));
        if (b.kind === 'house') { for (let u = 0.6; u < b.w - 0.5; u += 1.6) { faceRect(gc, ox, oy, b.w, b.h, 'L', u, 0.7, 0.8, 0.7, night && hash2(u * 9, b.x, 2) < 0.6 ? '#ffd890' : '#5a7a9a'); faceRect(gc, ox, oy, b.w, b.h, 'L', u + 0.36, 0.7, 0.08, 0.7, '#efe6d2'); } }
        else { faceRect(gc, ox, oy, b.w, b.h, 'L', 0, b.hgt - 0.35, b.w, 0.12, post); faceRect(gc, ox, oy, b.w, b.h, 'R', 0, b.hgt - 0.35, b.h, 0.12, shade(post, -0.2)); for (let u = 0.5; u < b.w - 0.5; u += 1.5) faceRect(gc, ox, oy, b.w, b.h, 'L', u, 0.6, 0.9, 1.1, night ? '#e8a858' : '#e9dcc0'); }
        pitchedRoof(gc, ox, oy, b, roofH, roof);
      }
    }
    if (b.doorAt && !b.broken) {
      const face = b.doorAt.side === 'right' ? 'R' : 'L';
      faceRect(gc, ox, oy, b.w, b.h, face, b.doorAt.at + 0.15, 0, 0.7, 1.15, b.kind === 'city' || b.kind === 'station' ? '#7fb0d8' : '#3a2418');
      faceRect(gc, ox, oy, b.w, b.h, face, b.doorAt.at + 0.15, 1.15, 0.7, 0.1, '#1a1a1a');
      if (night) faceRect(gc, ox, oy, b.w, b.h, face, b.doorAt.at + 0.25, 0.1, 0.5, 0.9, '#ffe2a0');
    }
    if (b.sign) {
      const p = facePt(ox, oy, b.w, b.h, 'L', b.w * 0.5, Math.min(b.hgt - 0.3, 2.2));
      const tw = textWidth(b.sign, 1) + 6;
      const sc = b.neon ? ['#ff4f8b', '#4fd8ff', '#ffd84f', '#7aff6a'][Math.floor(rs * 4)] : '#e8e2d0';
      gc.fillStyle = '#14121c'; gc.fillRect(Math.round(p[0] - tw / 2), Math.round(p[1] - 6), tw, 11);
      pxRect(gc, Math.round(p[0] - tw / 2), Math.round(p[1] - 6), tw, 11, sc);
      ptext(gc, b.sign, Math.round(p[0]), Math.round(p[1] - 4), 1, sc, 'center', null);
    }
    s = { c, ox, oy }; spriteCache.set(key, s); return s;
  }
  function pitchedRoof(gc, ox, oy, b, rh, roof) {
    const P = (x, y, z) => [ox + (x - y) * 16, oy + (x + y) * 8 - z * ZPX];
    const o = 0.35, H = b.hgt - 0.15, top = b.hgt + rh, dark = shade(roof, -0.35), lite = shade(roof, 0.12);
    if (b.w >= b.h) {
      const ym = b.h / 2;
      pxPoly(gc, [...P(-o, ym, top), ...P(b.w + o, ym, top), ...P(b.w + o, -o, H), ...P(-o, -o, H)], dark);
      pxPoly(gc, [...P(b.w, 0, b.hgt), ...P(b.w, b.h, b.hgt), ...P(b.w, ym, top)], shade(b.wall || '#888', -0.4));
      pxPoly(gc, [...P(-o, ym, top), ...P(b.w + o, ym, top), ...P(b.w + o, b.h + o, H), ...P(-o, b.h + o, H)], roof);
      for (let k = 1; k < 5; k++) { const t = k / 5; const a = P(-o, lerp(ym, b.h + o, t), lerp(top, H, t)), c = P(b.w + o, lerp(ym, b.h + o, t), lerp(top, H, t)); pxLine(gc, a[0], a[1], c[0], c[1], 1, dark); }
      const r1 = P(-o, ym, top), r2 = P(b.w + o, ym, top); pxLine(gc, r1[0], r1[1], r2[0], r2[1], 2, lite);
      const e1 = P(-o, b.h + o, H), e2 = P(b.w + o, b.h + o, H); pxLine(gc, e1[0], e1[1] + 1, e2[0], e2[1] + 1, 1, b.trim || shade(roof, -0.6));
      if (b.kind === 'temple' || b.kind === 'shrine') { pxLine(gc, e1[0] - 3, e1[1] - 3, e1[0], e1[1] + 1, 2, roof); pxLine(gc, r1[0] - 2, r1[1] - 3, r1[0], r1[1], 2, lite); pxLine(gc, r2[0] + 2, r2[1] - 3, r2[0], r2[1], 2, lite); }
    } else {
      const xm = b.w / 2;
      pxPoly(gc, [...P(xm, -o, top), ...P(xm, b.h + o, top), ...P(-o, b.h + o, H), ...P(-o, -o, H)], dark);
      pxPoly(gc, [...P(0, b.h, b.hgt), ...P(b.w, b.h, b.hgt), ...P(xm, b.h, top)], shade(b.wall || '#888', -0.15));
      pxPoly(gc, [...P(xm, -o, top), ...P(xm, b.h + o, top), ...P(b.w + o, b.h + o, H), ...P(b.w + o, -o, H)], shade(roof, -0.12));
      for (let k = 1; k < 5; k++) { const t = k / 5; const a = P(lerp(xm, b.w + o, t), -o, lerp(top, H, t)), c = P(lerp(xm, b.w + o, t), b.h + o, lerp(top, H, t)); pxLine(gc, a[0], a[1], c[0], c[1], 1, dark); }
      const r1 = P(xm, -o, top), r2 = P(xm, b.h + o, top); pxLine(gc, r1[0], r1[1], r2[0], r2[1], 2, lite);
      if (b.kind === 'temple' || b.kind === 'shrine') { pxLine(gc, r1[0], r1[1] - 4, r1[0] - 2, r1[1], 2, lite); pxLine(gc, r2[0], r2[1] - 4, r2[0] + 2, r2[1], 2, lite); }
    }
  }

  // ---- tree and prop sprites -------------------------------------------------------------
  function blob(gc, cx, cy, rx, ry, base, seed) {
    pxEllipse(gc, cx, cy, rx + 1, ry + 1, '#1a2a14');
    pxEllipse(gc, cx, cy, rx, ry, shade(base, -0.15));
    pxEllipse(gc, cx - rx * 0.2, cy - ry * 0.25, rx * 0.8, ry * 0.7, base);
    pxEllipse(gc, cx - rx * 0.35, cy - ry * 0.45, rx * 0.4, ry * 0.35, shade(base, 0.2));
    for (let i = 0; i < 12; i++) { const a = hash2(i, seed, 1) * TAU, r = hash2(seed, i, 2); gc.fillStyle = i % 3 ? shade(base, -0.25) : shade(base, 0.3); gc.fillRect(Math.round(cx + Math.cos(a) * rx * r), Math.round(cy + Math.sin(a) * ry * r), 2, 1); }
  }
  function propSprite(p, night) {
    const v = Math.floor(p.seed * 3);
    const key = p.kind + v + (p.col || '') + (night && (p.kind === 'vending' || p.kind === 'lamp' || p.kind === 'stall' || p.kind === 'stonelamp') ? 'n' : '');
    let s = spriteCache.get(key);
    if (s) return s;
    const [c, gc] = makeCanvas(96, 120);
    const ox = 48, oy = 100; // ground centre of the tile (or of a multi-tile prop's first tile)
    const bx = ox, by = oy - 8; // back corner of tile 0 so that iso boxes line up
    switch (p.kind) {
      case 'tree': case 'sakura': {
        const base = p.kind === 'sakura' ? ['#f2a7c3', '#eb93b5', '#f7bfd3'][v] : ['#4e9a3e', '#5aa848', '#3f8a38'][v];
        pxLine(gc, ox, oy, ox, oy - 18, 4, '#5a3a22'); pxLine(gc, ox + 1, oy, ox + 1, oy - 18, 1, '#7a5432');
        blob(gc, ox, oy - 28 - v * 2, 14 + v, 12, base, v); blob(gc, ox - 7, oy - 22, 8, 7, shade(base, -0.05), v + 5); blob(gc, ox + 7, oy - 23, 8, 7, shade(base, 0.03), v + 9);
        break;
      }
      case 'pine': {
        pxLine(gc, ox, oy, ox, oy - 10, 3, '#4a2e1a');
        for (let k = 0; k < 4; k++) { const w = 15 - k * 3, y0 = oy - 8 - k * 9; pxPoly(gc, [ox, y0 - 14, ox + w + 1, y0 + 1, ox - w - 1, y0 + 1], '#142414'); pxPoly(gc, [ox, y0 - 13, ox + w, y0, ox - w, y0], ['#2f6a3a', '#2a5f34', '#357540'][v]); pxPoly(gc, [ox, y0 - 13, ox - w, y0, ox - w + 4, y0], '#3f8a4a'); }
        break;
      }
      case 'deadtree': {
        const col = '#3a2a30';
        pxLine(gc, ox, oy, ox, oy - 26, 3, col); pxLine(gc, ox, oy - 14, ox - 9, oy - 24, 2, col); pxLine(gc, ox, oy - 20, ox + 8, oy - 31, 2, col); pxLine(gc, ox - 9, oy - 24, ox - 12, oy - 30, 1, col); pxLine(gc, ox, oy - 26, ox + 2, oy - 34, 1, col);
        break;
      }
      case 'bush': blob(gc, ox, oy - 5, 9, 6, ['#4e9a3e', '#3f8a38', '#5aa848'][v], v); break;
      case 'grassTuft': for (let i = 0; i < 4; i++) pxLine(gc, ox - 4 + i * 3, oy, ox - 5 + i * 3 + v, oy - 4 - (i % 2) * 2, 1, '#3f7a34'); break;
      case 'flower': for (let i = 0; i < 4; i++) { gc.fillStyle = ['#f2c84a', '#f4f0e0', '#e86a8a'][(i + v) % 3]; gc.fillRect(ox - 6 + i * 4, oy - 2 - (i % 2) * 2, 2, 2); } break;
      case 'lily': pxEllipse(gc, ox, oy, 4, 2, '#3f8a38'); gc.fillStyle = '#f4b0c8'; gc.fillRect(ox - 1, oy - 1, 2, 1); break;
      case 'crate': isoBox(gc, bx, by, 1, 1, 0.9, '#c08a54', '#a0683a', '#7a4e2a', '#3a2412'); pxLine(gc, bx - 14, by + 1 - 4, bx, by + 8 - 4, 1, '#5a3a1a'); break;
      case 'barrel': isoBox(gc, bx, by, 1, 1, 0.9, '#7a5a3a', '#6a4a2a', '#4a321a', '#2a1a0a'); gc.fillStyle = '#9a9a9a'; gc.fillRect(ox - 10, oy - 13, 20, 1); break;
      case 'car': case 'carv': {
        const w = p.kind === 'car' ? 2 : 1, h = p.kind === 'car' ? 1 : 2, col = p.col || '#c0392b';
        isoBox(gc, bx, by, w, h, 0.55, shade(col, 0.1), col, shade(col, -0.3), '#1a1a1a');
        const P = (x, y, z) => [bx + (x - y) * 16, by + (x + y) * 8 - z * ZPX];
        const q = p.kind === 'car' ? [0.4, 0.15, 1.6, 0.85] : [0.15, 0.4, 0.85, 1.6];
        pxPoly(gc, [...P(q[0], q[3], 0.55), ...P(q[2], q[3], 0.55), ...P(q[2] - (p.kind === 'car' ? 0.2 : 0), q[3] - (p.kind === 'car' ? 0 : 0.2), 0.95), ...P(q[0] + (p.kind === 'car' ? 0.2 : 0), q[3] - (p.kind === 'car' ? 0 : 0.2), 0.95)], '#9ec8e8');
        isoBox(gc, P(q[0] + 0.15, q[1], 0.95)[0] - (q[0] + 0.15 - q[1]) * 16 + (q[0] + 0.15 - q[1]) * 16, P(q[0] + 0.15, q[1], 0.95)[1], q[2] - q[0] - 0.3, q[3] - q[1], 0.0, shade(col, 0.15), col, col);
        for (const [x, y] of p.kind === 'car' ? [[0.4, 1], [1.6, 1]] : [[1, 0.4], [1, 1.6]]) { const w0 = P(x, y, 0.15); pxEllipse(gc, w0[0], w0[1], 3, 2, '#141414'); }
        const hl = P(p.kind === 'car' ? 2 : 0.5, p.kind === 'car' ? 0.5 : 2, 0.35); gc.fillStyle = '#ffe9a0'; gc.fillRect(hl[0] - 1, hl[1] - 1, 2, 2);
        break;
      }
      case 'vending': {
        isoBox(gc, bx, by, 1, 1, 1.6, '#c03838', '#d04040', '#8a2a2a', '#3a1010');
        const P = (x, y, z) => [bx + (x - y) * 16, by + (x + y) * 8 - z * ZPX];
        pxPoly(gc, [...P(0.15, 1, 1.4), ...P(0.85, 1, 1.4), ...P(0.85, 1, 0.7), ...P(0.15, 1, 0.7)], night ? '#c8f0ff' : '#9ec8e8');
        for (let i = 0; i < 3; i++) { const q = P(0.25 + i * 0.22, 1, 1.15); gc.fillStyle = ['#f2c84a', '#4fd8ff', '#7aff6a'][i]; gc.fillRect(q[0], q[1], 2, 3); }
        break;
      }
      case 'lamp': pxLine(gc, ox, oy, ox, oy - 32, 2, '#3a3a44'); pxLine(gc, ox, oy - 32, ox + 6, oy - 34, 2, '#3a3a44'); gc.fillStyle = night ? '#fff4c0' : '#d8d8c8'; gc.fillRect(ox + 4, oy - 33, 5, 3); break;
      case 'bench': isoBox(gc, bx, by, 1, 1, 0.45, '#a8743f', '#8f5b31', '#6a4422'); break;
      case 'sign': pxLine(gc, ox, oy, ox, oy - 14, 1, '#666'); pxPoly(gc, [ox - 5, oy - 22, ox + 5, oy - 22, ox + 5, oy - 14, ox - 5, oy - 14], '#e8b84a'); pxRect(gc, ox - 5, oy - 22, 10, 8, '#3a2a0a'); break;
      case 'fence': for (let i = 0; i < 4; i++) pxLine(gc, ox - 12 + i * 8, oy - 6 + i * 4, ox - 12 + i * 8, oy - 16 + i * 4, 2, '#e8e2d0'); pxLine(gc, ox - 13, oy - 12, ox + 12, oy, 1, '#c8c2b0'); break;
      case 'rock': pxEllipse(gc, ox, oy - 4, 8, 5, '#7a7670'); pxEllipse(gc, ox - 2, oy - 6, 5, 3, '#9a968e'); break;
      case 'boulder': pxEllipse(gc, ox, oy - 9, 13, 10, '#2a2420'); pxEllipse(gc, ox, oy - 9, 12, 9, '#5a504a'); pxEllipse(gc, ox - 3, oy - 12, 6, 4, '#7a6e66'); break;
      case 'rubble': for (let i = 0; i < 5; i++) { const dx = (hash2(i, v, 1) - 0.5) * 18, dy = (hash2(v, i, 2) - 0.5) * 6; isoBox(gc, ox + dx, oy - 8 + dy, 0.3, 0.3, 0.3, '#8a8680', '#6a6660', '#4a4640'); } break;
      case 'torii': {
        const red = '#c8321e';
        pxLine(gc, ox - 14, oy - 7, ox - 14, oy - 46, 4, red); pxLine(gc, ox + 14, oy + 7, ox + 14, oy - 32, 4, red);
        pxLine(gc, ox - 22, oy - 52, ox + 22, oy - 30, 4, '#1a1a1a'); pxLine(gc, ox - 18, oy - 44, ox + 18, oy - 26, 3, red);
        break;
      }
      case 'lantern': isoBox(gc, bx, by + 4, 0.6, 0.6, 0.3, '#b3ab9b', '#a39b8b', '#837b6b'); pxLine(gc, ox, oy - 4, ox, oy - 12, 3, '#a39b8b'); isoBox(gc, bx, by - 6, 0.6, 0.6, 0.45, '#c0b8a8', night ? '#ffc070' : '#d8d0c0', night ? '#e0a050' : '#a39b8b'); break;
      case 'shrine': {
        isoBox(gc, bx, by, 1, 1, 0.9, '#7a4a2a', '#8a5a32', '#5a3a1a');
        const P = (x, y, z) => [bx + (x - y) * 16, by + (x + y) * 8 - z * ZPX];
        pxPoly(gc, [...P(-0.2, 0.5, 1.7), ...P(1.2, 0.5, 1.7), ...P(1.2, 1.2, 0.9), ...P(-0.2, 1.2, 0.9)], '#2b2f3e');
        pxPoly(gc, [...P(-0.2, 0.5, 1.7), ...P(1.2, 0.5, 1.7), ...P(1.2, -0.2, 0.9), ...P(-0.2, -0.2, 0.9)], '#1b1f2a');
        const q = P(0.5, 1, 0.5); gc.fillStyle = '#9ad0ff'; gc.fillRect(q[0] - 2, q[1] - 4, 4, 4); gc.fillStyle = '#e8f6ff'; gc.fillRect(q[0] - 1, q[1] - 3, 2, 2);
        break;
      }
      case 'pillar': isoBox(gc, bx, by, 1, 1, 4.2, '#8a8e9a', '#7a7e8a', '#5a5e6a'); gc.fillStyle = '#e8d84a'; gc.fillRect(ox - 15, oy - 20, 14, 3); break;
      case 'train': {
        const P = (x, y, z) => [bx + (x - y) * 16, by + (x + y) * 8 - z * ZPX];
        isoBox(gc, bx, by, 2.8, 1, 1.9, '#c8ccd4', '#d8dce4', '#9a9ea8', '#2a2a30');
        for (let i = 0; i < 5; i++) pxPoly(gc, [...P(0.2 + i * 0.5, 1, 1.5), ...P(0.5 + i * 0.5, 1, 1.5), ...P(0.5 + i * 0.5, 1, 1.0), ...P(0.2 + i * 0.5, 1, 1.0)], '#2a3a5a');
        pxPoly(gc, [...P(0, 1, 0.6), ...P(2.8, 1, 0.6), ...P(2.8, 1, 0.45), ...P(0, 1, 0.45)], '#3aa04a');
        break;
      }
      case 'ac': isoBox(gc, bx, by, 1, 1, 0.9, '#c8c8c8', '#b0b0b0', '#888', '#444'); pxEllipse(gc, ox - 6, oy - 8, 4, 4, '#555'); break;
      case 'tank': pxLine(gc, ox - 8, oy, ox - 8, oy - 14, 2, '#555'); pxLine(gc, ox + 8, oy, ox + 8, oy - 14, 2, '#555'); pxEllipse(gc, ox, oy - 26, 14, 12, '#3a3a40'); pxEllipse(gc, ox, oy - 26, 13, 11, '#8a9aa8'); pxEllipse(gc, ox, oy - 34, 13, 4, '#a8b8c8'); break;
      case 'counter': isoBox(gc, bx, by, 2, 1, 1, '#c8a878', '#a8885a', '#886a40'); break;
      case 'shelf': isoBox(gc, bx, by, 1, 1, 2.2, '#8a6a4a', '#7a5a3a', '#5a3a1a'); for (let k = 0; k < 4; k++) { gc.fillStyle = ['#e85a5a', '#5ab0ff', '#f2c84a', '#7aff6a'][(k + v) % 4]; gc.fillRect(ox - 13, oy - 10 - k * 7, 10, 3); } break;
      case 'bed': isoBox(gc, bx, by, 1, 2, 0.45, '#f4f0e8', '#d8d0c8', '#b8b0a8'); break;
      case 'vent': pxEllipse(gc, ox, oy - 2, 8, 4, '#2a1a18'); pxEllipse(gc, ox, oy - 2, 5, 2, '#f07a2a'); break;
      case 'stall': {
        isoBox(gc, bx, by, 2, 1, 0.9, '#a0683a', '#8f5b31', '#6a4422');
        const P = (x, y, z) => [bx + (x - y) * 16, by + (x + y) * 8 - z * ZPX];
        for (let i = 0; i < 4; i++) pxPoly(gc, [...P(i * 0.5, 1.2, 1.6), ...P(i * 0.5 + 0.5, 1.2, 1.6), ...P(i * 0.5 + 0.5, 1.5, 1.2), ...P(i * 0.5, 1.5, 1.2)], i % 2 ? '#f4f0e0' : (p.col || '#c0392b'));
        const lp = P(0.3, 1.3, 1.3); gc.fillStyle = '#ff6a4a'; gc.fillRect(lp[0], lp[1], 3, 4); const lp2 = P(1.7, 1.3, 1.3); gc.fillRect(lp2[0], lp2[1], 3, 4);
        break;
      }
      case 'cone': pxPoly(gc, [ox, oy - 10, ox + 4, oy - 1, ox - 4, oy - 1], '#f07a2a'); gc.fillStyle = '#fff'; gc.fillRect(ox - 2, oy - 6, 4, 1); break;
      case 'trash': isoBox(gc, bx + 4, by + 2, 0.7, 0.7, 0.7, '#4a6a4a', '#3a5a3a', '#2a4a2a'); break;
      case 'bike': pxEllipse(gc, ox - 6, oy - 4, 3, 3, '#222'); pxEllipse(gc, ox + 6, oy - 4, 3, 3, '#222'); pxLine(gc, ox - 6, oy - 4, ox + 6, oy - 4, 1, '#c0392b'); pxLine(gc, ox, oy - 4, ox - 2, oy - 9, 1, '#c0392b'); break;
      case 'catbox': {
        pxEllipse(gc, ox, oy - 4, 5, 3, '#d08a3a'); pxEllipse(gc, ox + 5, oy - 7, 3, 3, '#d08a3a');
        gc.fillStyle = '#d08a3a'; gc.fillRect(ox + 3, oy - 11, 1, 2); gc.fillRect(ox + 6, oy - 11, 1, 2); gc.fillStyle = '#1a1a1a'; gc.fillRect(ox + 5, oy - 8, 1, 1); pxLine(gc, ox - 5, oy - 4, ox - 8, oy - 9, 1, '#d08a3a');
        break;
      }
      // ---- iteration 2: props of the bigger map ----
      case 'container': { const col = p.col || ['#2e6fbf', '#c0392b', '#4e9a54'][v]; isoBox(gc, bx, by, 2, 1, 1.6, shade(col, 0.12), col, shade(col, -0.3), '#1a1a1a'); for (let k = 0; k < 6; k++) pxLine(gc, bx - 14 + k * 5, by + 1 + k * 2.5 - 20, bx - 14 + k * 5, by + 1 + k * 2.5 - 2, 1, shade(col, -0.18)); break; }
      case 'crane': { pxLine(gc, ox, oy, ox, oy - 80, 3, '#e8b84a'); for (let k = 0; k < 8; k++) pxLine(gc, ox - 2, oy - k * 10, ox + 2, oy - k * 10 - 10, 1, '#a07a2a'); pxLine(gc, ox - 30, oy - 78, ox + 40, oy - 78, 2, '#e8b84a'); pxLine(gc, ox + 30, oy - 78, ox + 30, oy - 50, 1, '#2a2a30'); gc.fillStyle = '#5a5a64'; gc.fillRect(ox - 34, oy - 80, 8, 6); gc.fillRect(ox + 27, oy - 52, 6, 4); break; }
      case 'gas': { pxEllipse(gc, ox, oy - 8, 9, 10, '#1a1a1a'); pxEllipse(gc, ox, oy - 8, 8, 9, '#c0392b'); pxEllipse(gc, ox - 3, oy - 11, 3, 4, '#e86a5a'); gc.fillStyle = '#f4f0e0'; gc.fillRect(ox - 4, oy - 6, 8, 2); break; }
      case 'pipe': { const P2 = (x, y, z) => [bx + (x - y) * 16, by + (x + y) * 8 - z * ZPX], a = P2(0.5, 0.5, 0.5), b2 = P2(2, 0.5, 0.5); pxLine(gc, a[0], a[1], b2[0], b2[1], 9, '#4a4640'); pxLine(gc, a[0], a[1] - 1, b2[0], b2[1] - 1, 7, '#8a8478'); pxLine(gc, a[0], a[1] - 3, b2[0], b2[1] - 3, 2, '#aaa49a'); break; }
      case 'tomb': { isoBox(gc, bx, by + 4, 1, 1, 0.3, '#a8a498', '#8a8680', '#6a6660', '#2a2a2a'); pxPoly(gc, [ox - 5, oy - 6, ox + 5, oy - 6, ox + 5, oy - 22, ox - 5, oy - 22], '#b8b4a8'); pxPoly(gc, [ox - 5, oy - 22, ox + 5, oy - 22, ox + 3, oy - 24, ox - 3, oy - 24], '#d8d4c8'); gc.fillStyle = '#5a5650'; for (let k = 0; k < 3; k++) gc.fillRect(ox - 1, oy - 19 + k * 4, 2, 2); if (v === 2) { pxLine(gc, ox + 6, oy - 4, ox + 6, oy - 16, 1, '#8a6a3a'); } break; }
      case 'jizo': { pxEllipse(gc, ox, oy - 6, 6, 7, '#a8a498'); pxEllipse(gc, ox, oy - 15, 4, 4, '#b8b4a8'); pxPoly(gc, [ox - 6, oy - 10, ox + 6, oy - 10, ox + 3, oy - 5, ox - 3, oy - 5], '#c0392b'); gc.fillStyle = '#6a6660'; gc.fillRect(ox - 2, oy - 15, 1, 1); gc.fillRect(ox + 1, oy - 15, 1, 1); break; }
      case 'haystack': { pxPoly(gc, [ox - 11, oy, ox + 11, oy, ox + 6, oy - 14, ox, oy - 18, ox - 6, oy - 14], '#c8a850'); pxPoly(gc, [ox, oy - 18, ox + 6, oy - 14, ox + 11, oy, ox + 3, oy], '#a88a3a'); for (let k = 0; k < 5; k++) { gc.fillStyle = '#e8d080'; gc.fillRect(ox - 8 + k * 4, oy - 4 - (k % 2) * 6, 2, 1); } break; }
      case 'scarecrow': { pxLine(gc, ox, oy, ox, oy - 26, 2, '#6a4a2a'); pxLine(gc, ox - 10, oy - 20, ox + 10, oy - 20, 2, '#6a4a2a'); pxPoly(gc, [ox - 5, oy - 22, ox + 5, oy - 22, ox + 4, oy - 10, ox - 4, oy - 10], '#5a6a8a'); pxEllipse(gc, ox, oy - 27, 4, 4, '#d8c890'); pxPoly(gc, [ox - 8, oy - 29, ox + 8, oy - 29, ox, oy - 35], '#c8a850'); break; }
      case 'pole': { pxLine(gc, ox, oy, ox, oy - 52, 3, '#5a4a3a'); pxLine(gc, ox - 10, oy - 46, ox + 10, oy - 46, 2, '#4a3a2a'); pxLine(gc, ox - 10, oy - 46, ox - 44, oy - 40, 1, '#1a1a1a'); pxLine(gc, ox + 10, oy - 46, ox + 44, oy - 52, 1, '#1a1a1a'); gc.fillStyle = '#8a8a9a'; gc.fillRect(ox - 4, oy - 38, 8, 6); break; }
      case 'barrier': isoBox(gc, bx, by, 1, 1, 0.7, '#d8d0c0', '#b8b0a0', '#98907e', '#4a4640'); gc.fillStyle = '#e8b84a'; gc.fillRect(ox - 14, oy - 9, 12, 2); gc.fillStyle = '#2a2a2a'; gc.fillRect(ox - 10, oy - 9, 3, 2); break;
      case 'stonelamp': { pxPoly(gc, [ox - 3, oy, ox + 3, oy, ox + 2, oy - 12, ox - 2, oy - 12], '#9a968c'); pxPoly(gc, [ox - 7, oy - 12, ox + 7, oy - 12, ox + 5, oy - 20, ox - 5, oy - 20], '#a8a498'); gc.fillStyle = night ? '#ffd890' : '#4a4640'; gc.fillRect(ox - 3, oy - 18, 6, 4); pxPoly(gc, [ox - 9, oy - 20, ox + 9, oy - 20, ox, oy - 27], '#8a8680'); break; }
      case 'ore': { pxPoly(gc, [ox - 9, oy, ox + 9, oy, ox + 6, oy - 9, ox - 4, oy - 11], '#6a6660'); pxPoly(gc, [ox - 4, oy - 11, ox + 6, oy - 9, ox + 2, oy - 4, ox - 3, oy - 5], '#8a8680'); gc.fillStyle = '#8ad0ff'; gc.fillRect(ox - 2, oy - 8, 2, 2); gc.fillRect(ox + 3, oy - 5, 2, 1); gc.fillStyle = '#fff'; gc.fillRect(ox - 2, oy - 8, 1, 1); break; }
      default: break;
    }
    s = { c, ox, oy }; spriteCache.set(key, s); return s;
  }

  // ---- characters --------------------------------------------------------------------------
  // Hair maps: 10 wide, the head sits in columns 2..7 and rows 2..7. Facing right.
  const HAIR = {
    spiky: ['.#..#..#..', '.########.', '##########', '#########.', '###.....#.', '##........', '#.........'],
    short: ['..........', '..######..', '.########.', '.#######..', '.##.......', '.#........'],
    long: ['..........', '..######..', '.########.', '.#######..', '.###......', '.###......', '.###......', '.###......', '.##.......', '.##.......'],
    ponytail: ['..........', '..######..', '.########.', '########..', '###.......', '##........', '##........', '#.........', '#.........'],
    bun: ['..##......', '.####.....', '.########.', '.########.', '.#######..', '.##.......'],
    buzz: ['..........', '..........', '..######..', '..######..', '..#.......'],
    undercut: ['..........', '.#######..', '#########.', '.########.', '..##......', '..........'],
    bob: ['..........', '..######..', '.########.', '.#######..', '.##....##.', '.##.......', '.##.......'],
    messy: ['...#..#...', '.#######..', '##########', '.#######..', '.###......', '.#.#......'],
    slick: ['..........', '..........', '.########.', '.#######..', '.##.......', '..........'],
  };
  const EYE_ROW = 4; // within the head, from its top
  /** Compute joint positions for a pose (facing f, scale s), feet at (0,0). */
  function joints(pose, f, s, bulk = 1) {
    const sin = Math.sin, cos = Math.cos, d = DEG;
    const lu = 4 * s, ll = 4 * s, tor = 7 * s, au = 4 * s, al = 4 * s;
    const hip = [0, -(lu + ll) + pose.crouch * s];
    const leg = (h, k) => { const a = h * d, kn = [hip[0] + sin(a) * lu * f, hip[1] + cos(a) * lu], b = (h - k) * d; return [kn, [kn[0] + sin(b) * ll * f, kn[1] + cos(b) * ll]]; };
    const lean = pose.lean * d;
    const neck = [hip[0] + sin(lean) * tor * f, hip[1] - cos(lean) * tor];
    const sh = [hip[0] + sin(lean) * (tor - 1.5 * s) * f, hip[1] - cos(lean) * (tor - 1.5 * s)];
    const arm = (a0, e) => { const a = a0 * d, el = [sh[0] + sin(a) * au * f, sh[1] + cos(a) * au], b = (a0 + e) * d; return [el, [el[0] + sin(b) * al * f, el[1] + cos(b) * al]]; };
    const hd = (pose.lean + pose.head) * d;
    const head = [neck[0] + sin(hd) * 3 * s * f, neck[1] - cos(hd) * 3 * s - 1];
    const J = { hip, neck, sh, head, legF: leg(pose.hF, pose.kF), legB: leg(pose.hB, pose.kB), armF: arm(pose.sF, pose.eF), armB: arm(pose.sB, pose.eB) };
    if (pose.rot) { // spin the whole body about the hips
      const r = pose.rot * d * f, c = cos(r), sn = sin(r), rp = p => { const x = p[0] - hip[0], y = p[1] - hip[1]; p[0] = hip[0] + x * c - y * sn; p[1] = hip[1] + x * sn + y * c; };
      [J.neck, J.sh, J.head, ...J.legF, ...J.legB, ...J.armF, ...J.armB].forEach(rp);
      if (Math.abs(pose.rot) > 60) { const lift = 8 * s * Math.min(1, Math.abs(pose.rot) / 90); [J.hip, J.neck, J.sh, J.head, ...J.legF, ...J.legB, ...J.armF, ...J.armB].forEach(p => { p[1] += lift; }); }
    }
    return J;
  }
  /**
   * Draw a humanoid onto gc with feet at (cx,cy). look: appearance (look.feature gives a boss its
   * own build: ashking, clay, cinder, hunter, switch; look.cape and look.coat add cloth).
   * opts: weapon, glowHand, sway (px, + = drifts right), lift, blink, t, hurt.
   */
  function drawFigure(gc, look, pose, cx, cy, f, s = 1, opts = {}) {
    const J = joints(pose, f, s);
    const T = (p) => [cx + p[0], cy + p[1]];
    const out = look.civCol ? Object.assign({}, OUTFITS[look.outfit] || OUTFITS[6], { top: look.civCol }) : (OUTFITS[look.outfit ?? 0] || OUTFITS[0]);
    const ft = look.feature || null, t = opts.t || 0, sw = opts.sway || 0, lift = opts.lift || 0;
    const top = look.top || out.top, pants = look.pants || out.pants, skin = look.skin || '#f6d4b4';
    const sleeve = top, accent = look.accent || out.accent;
    const build = look.build || 1, lw = Math.max(2, Math.round((build >= 1.3 ? 2.6 : 2) * s)), tw = Math.max(3, Math.round(4 * s * build));
    const shoe = look.shoes || '#141018';
    const limb = (a, b, w, col) => { const A = T(a), B = T(b); pxLine(gc, A[0], A[1], B[0], B[1], w, col); };
    const dk = c => shade(c, -0.28);
    const glowOn = Math.sin(t * 5) > -0.2;
    // cape: hangs from the shoulders and trails behind the movement
    if (look.cape) {
      const S = T(J.sh), H = T(J.hip), L = 11 * s + 2, bx = S[0] - f * 3 + sw * 1.6, by = H[1] + L * 0.55 - lift;
      const wv = Math.sin(t * 7) * (1 + Math.abs(sw) * 0.4);
      pxPoly(gc, [S[0] - 3, S[1], S[0] + 3, S[1], bx + 5 + wv, by, bx - 5 + wv * 0.5, by + 1], look.cape);
      pxPoly(gc, [S[0] - 2, S[1] + 1, S[0] + 1, S[1] + 1, bx + wv * 0.5, by - 2, bx - 4 + wv * 0.5, by], shade(look.cape, -0.25));
      gc.fillStyle = shade(look.cape, -0.45); for (let i = -4; i <= 4; i += 3) gc.fillRect(Math.round(bx + i + wv * 0.7), Math.round(by - 1 + (i & 1)), 1, 2); // tattered hem
    }
    // a long spear slung across the back
    if (ft === 'hunter') { const S = T(J.sh), H = T(J.hip); pxLine(gc, S[0] - f * 6, S[1] - 7 * s, H[0] + f * 5, H[1] + 3 * s, 1, '#5a4a3a'); gc.fillStyle = '#d8e0e8'; gc.fillRect(Math.round(S[0] - f * 6) - 1, Math.round(S[1] - 7 * s) - 2, 2, 3); }
    // back arm and leg
    limb(J.sh, J.armB[0], lw, dk(sleeve)); limb(J.armB[0], J.armB[1], lw, dk(sleeve));
    gc.fillStyle = dk(skin); const hb = T(J.armB[1]); gc.fillRect(hb[0] - 1, hb[1] - 1, lw, lw);
    limb(J.hip, J.legB[0], lw + 1, dk(pants)); limb(J.legB[0], J.legB[1], lw, dk(pants));
    const fb = T(J.legB[1]); gc.fillStyle = shade(shoe, -0.2); gc.fillRect(fb[0] - 1 + f, fb[1] - 1, 3, 2);
    // long coat tails: two flaps from the waist that swing with the stride and the wind
    if (look.coat || ft === 'hunter') {
      const H = T(J.hip), col = look.coat || top, L = 8 * s;
      const kF = T(J.legF[0]), kB = T(J.legB[0]);
      pxPoly(gc, [H[0] - 2, H[1] - 2, H[0] + 2, H[1] - 2, kB[0] + sw * 1.2 + 1, kB[1] + L * 0.5 - lift, kB[0] + sw * 1.4 - 3 * f, kB[1] + L * 0.45 - lift], dk(col));
      pxPoly(gc, [H[0] - 2, H[1] - 2, H[0] + 2, H[1] - 2, kF[0] + sw + 2 * f, kF[1] + L * 0.5 - lift, kF[0] + sw * 1.3 - 2 * f, kF[1] + L * 0.55 - lift], col);
    }
    // torso (robes flare at the hips)
    limb(J.hip, J.neck, tw, top);
    if (out.robe || look.robe) { const H = T(J.hip); pxPoly(gc, [H[0] - 3 * s, H[1] - 2, H[0] + 3 * s, H[1] - 2, H[0] + 5 * s + sw * 0.5, H[1] + 6 * s - lift * 0.5, H[0] - 5 * s + sw * 0.5, H[1] + 6 * s - lift * 0.5], top); }
    { const n = T(J.neck), h = T(J.hip); gc.fillStyle = accent; gc.fillRect(Math.round((n[0] + h[0]) / 2), Math.round((n[1] + h[1]) / 2) - 1, 1, 1); gc.fillRect(Math.round(n[0]), Math.round(n[1]) + 1, 1, 1); if (out.hood || look.hood) { gc.fillStyle = out.hood || accent; gc.fillRect(Math.round(n[0]) - 2 * f - 1, Math.round(n[1]) - 1, 3, 3); } }
    // torso features
    { const n = T(J.neck), h = T(J.hip), mx = Math.round((n[0] + h[0]) / 2), my = Math.round((n[1] + h[1]) / 2);
      if (ft === 'cinder') { // a furnace grate in the chest, and two chimneys on the shoulders
        gc.fillStyle = '#141010'; gc.fillRect(mx - 2, my - 3, 5, 5); gc.fillStyle = glowOn ? '#ffb040' : '#ff6a1a'; for (let i = 0; i < 3; i++) gc.fillRect(mx - 1, my - 2 + i * 1.5 | 0, 3, 1);
        const S = T(J.sh); for (const o of [-3, 3]) { gc.fillStyle = '#2a2220'; gc.fillRect(Math.round(S[0] + o) - 1, Math.round(S[1]) - 5, 3, 5); gc.fillStyle = glowOn ? '#ff8a2a' : '#c0411a'; gc.fillRect(Math.round(S[0] + o) - 1, Math.round(S[1]) - 6, 3, 1); }
      }
      if (ft === 'ashking') { gc.fillStyle = glowOn ? '#ff5a2a' : '#c0211a'; for (let i = 0; i < 5; i++) gc.fillRect(mx - 2 + (i * 3) % 5, my - 4 + i * 2, 1, 2); gc.fillStyle = '#d8c070'; gc.fillRect(Math.round(h[0]) - 3, Math.round(h[1]) - 2, 7, 1); }
      if (ft === 'clay') { gc.fillStyle = '#b8704a'; gc.fillRect(mx - 2, my - 3, 2, 4); gc.fillRect(mx + 1, my + 1, 2, 2); gc.fillStyle = '#e8d8c0'; gc.fillRect(mx - 1, my - 4, 1, 1); }
      if (ft === 'switch') { gc.fillStyle = accent; pxLine(gc, n[0] - 3 * f, n[1] + 1, h[0] + 3 * f, h[1] - 1, 1, accent); const sx2 = Math.round(h[0] - 3 * f), sy2 = Math.round(h[1]); pxLine(gc, sx2, sy2, sx2 - f * 2 + sw, sy2 + 5 - lift, 1, accent); }
      if (ft === 'hunter') { gc.fillStyle = '#5a4a3a'; gc.fillRect(Math.round(h[0]) - 3, Math.round(h[1]) - 2, 7, 1); gc.fillStyle = '#a8a090'; gc.fillRect(Math.round(h[0]) + f * 2, Math.round(h[1]) - 2, 1, 1); }
    }
    // front leg
    limb(J.hip, J.legF[0], lw + 1, pants); limb(J.legF[0], J.legF[1], lw, pants);
    const ff = T(J.legF[1]); gc.fillStyle = shoe; gc.fillRect(ff[0] - 1 + f, ff[1] - 1, 3, 2);
    // head
    const hc = T(J.head), hs = Math.round(6 * s), hx = Math.round(hc[0] - hs / 2), hy = Math.round(hc[1] - hs / 2);
    gc.fillStyle = skin; gc.fillRect(hx, hy + 1, hs, hs - 1); gc.fillRect(hx + 1, hy, hs - 2, hs);
    if (ft === 'cinder') { gc.fillStyle = glowOn ? '#ff7a2a' : '#c0411a'; pxLine(gc, hx + 1, hy + 2, hx + hs - 2, hy + hs - 2, 1, gc.fillStyle); }
    // eyes on the facing side
    const ex = f > 0 ? hx + hs - 3 : hx + 1, ey = hy + Math.round(EYE_ROW * s * 0.8);
    const shut = opts.blink || opts.hurt;
    if (ft !== 'hunter') {
      if (shut) { gc.fillStyle = shade(skin, -0.45); gc.fillRect(ex - (f > 0 ? 0 : 0), ey, 3, 1); }
      else { gc.fillStyle = look.eyes || '#2a2a3a'; gc.fillRect(ex, ey, 1, 1); gc.fillRect(ex + 2 * (f > 0 ? 1 : 0) + (f > 0 ? 0 : 1), ey, 1, 1); if (look.glow) { gc.fillStyle = look.glow; gc.fillRect(ex, ey, 1, 1); } }
      if (ft === 'clay') { // the face is a cracked porcelain mask with one painted eye
        gc.fillStyle = '#f4f0e8'; gc.fillRect(hx, hy + 1, hs, hs - 1); gc.fillStyle = '#2a1a2a'; pxLine(gc, hx + 1, hy + 1, hx + 3, hy + hs - 1, 1, '#4a3a3a'); gc.fillStyle = '#c0213a'; gc.fillRect(ex, ey, 2, 1); gc.fillRect(ex + (f > 0 ? 1 : 0), ey + 1, 1, 2);
      }
      if (look.acc === 'glasses') { gc.fillStyle = '#1a1a1a'; gc.fillRect(ex - 1, ey - 1, 4, 1); }
      if (look.acc === 'monocle') { gc.fillStyle = '#ffd84f'; gc.fillRect(ex + (f > 0 ? 2 : -1), ey - 1, 2, 1); gc.fillRect(ex + (f > 0 ? 3 : -1), ey + 1, 1, 2); }
      if (look.acc === 'mask') { gc.fillStyle = top; gc.fillRect(hx - 1, ey + 2, hs + 1, hs - (ey - hy) - 2); }
      if (look.acc === 'scar') { gc.fillStyle = '#c87a6a'; gc.fillRect(ex + (f > 0 ? 2 : 0), ey + 2, 1, 2); }
      if (look.acc === 'stitches') { gc.fillStyle = '#4a3a4a'; for (let i = 0; i < hs; i += 2) gc.fillRect(hx + i, hy + 2 + (i % 4 ? 1 : 0), 1, 1); }
      if (look.acc === 'freckles') { gc.fillStyle = shade(skin, -0.3); gc.fillRect(ex - 1, ey + 2, 1, 1); gc.fillRect(ex + 1, ey + 2, 1, 1); }
      if (look.acc === 'scarf') { gc.fillStyle = accent; gc.fillRect(hx - 1, hy + hs - 1, hs + 2, 2); const tx2 = f > 0 ? hx - 1 : hx + hs; pxLine(gc, tx2, hy + hs, tx2 - f * 3 + sw * 1.4, hy + hs + 4 - lift, 1, accent); }
      if (look.acc === 'bandage') { gc.fillStyle = '#f4f0e0'; gc.fillRect(ex + (f > 0 ? -1 : 1), ey + 2, 2, 1); }
      if (look.acc === 'earring') { gc.fillStyle = '#ffd84f'; gc.fillRect(f > 0 ? hx : hx + hs - 1, ey + 2 + (Math.abs(sw) > 1.5 ? 1 : 0), 1, 1); }
      if (look.acc === 'eyepatch') { gc.fillStyle = '#141018'; gc.fillRect(ex - (f > 0 ? 0 : 1), ey - 1, 2, 2); gc.fillRect(hx, ey - 2, hs, 1); }
      // face shape: brows, mouth and shading on the facing side
      const face = look.face || 'plain', mx = f > 0 ? hx + hs - 3 : hx + 1, my = hy + hs - 2;
      if (look.acc !== 'mask') {
        if (face === 'sharp') { gc.fillStyle = '#1a141c'; gc.fillRect(ex - (f > 0 ? 1 : 0), ey - 1, 2, 1); }
        if (face === 'stern') { gc.fillStyle = '#1a141c'; gc.fillRect(ex - 1, ey - 1, 3, 1); gc.fillStyle = shade(skin, -0.25); gc.fillRect(mx, my, 2, 1); }
        if (face === 'smile') { gc.fillStyle = '#7a2a2a'; gc.fillRect(mx, my, 2, 1); }
        if (face === 'soft') { gc.fillStyle = '#e89a9a'; gc.fillRect(ex, ey + 1, 1, 1); }
        if (face === 'tired') { gc.fillStyle = shade(skin, -0.3); gc.fillRect(ex, ey + 1, 2, 1); }
        if (opts.hurt) { gc.fillStyle = '#2a0a10'; gc.fillRect(mx, my, 2, 1); }
      }
      // scars
      const sc = look.scar; if (sc && sc !== 'none') {
        gc.fillStyle = '#b8605a';
        if (sc === 'left eye') { gc.fillRect(ex + (f > 0 ? 1 : 0), ey - 2, 1, 4); }
        else if (sc === 'cheek') { gc.fillRect(ex + (f > 0 ? -1 : 1), ey + 2, 2, 1); }
        else if (sc === 'nose') { gc.fillRect(f > 0 ? hx + hs - 2 : hx + 1, ey + 1, 2, 1); }
        else if (sc === 'chin') { gc.fillRect(mx + 1, my + 1, 1, 1); gc.fillRect(mx, my + 1, 1, 1); }
        else if (sc === 'cross') { gc.fillRect(ex - 1, ey + 1, 1, 1); gc.fillRect(ex, ey + 2, 1, 1); gc.fillRect(ex + 1, ey + 3, 1, 1); gc.fillRect(ex + 1, ey + 1, 1, 1); gc.fillRect(ex - 1, ey + 3, 1, 1); }
      }
    }
    // hair: rows below the eyes swing with the movement
    const u = Math.max(1, Math.round(s));
    if (ft === 'hunter') { // a deep hood instead: the face is shadow and one eye glows
      const hood = look.coat || top;
      pxPoly(gc, [hx - 2, hy + hs + 1, hx + hs + 1, hy + hs + 1, hx + hs + 1, hy - 1, hx + hs / 2 - f * 2, hy - 3, hx - 2, hy - 1], hood);
      gc.fillStyle = '#0a080c'; gc.fillRect(f > 0 ? hx + 2 : hx, hy + 1, hs - 2, hs - 1);
      gc.fillStyle = glowOn ? (look.glow || '#ff3a3a') : shade(look.glow || '#ff3a3a', -0.3); gc.fillRect(f > 0 ? hx + hs - 3 : hx + 1, ey, 2, 1);
      pxLine(gc, hx + hs / 2 - f * 2, hy - 3, hx + hs / 2 - f * 5 + sw, hy + 2 - lift * 0.5, 1, shade(hood, -0.25));
    } else {
      const map = HAIR[look.hairStyle] || HAIR.short, hcl = look.hair || '#1b1a22';
      for (let r = 0; r < map.length; r++) for (let c = 0; c < 10; c++) if (map[r][c] === '#') {
        const col = c - 2, drift = r >= 5 ? Math.round(sw * (r - 4) / 3) : 0, xx = (f > 0 ? hx + col * u : hx + (hs - 1 - col * u)) + drift, yy = hy + (r - 2) * u - (r >= 6 ? Math.round(lift * (r - 5) / 4) : 0);
        gc.fillStyle = look.hairStyle === 'undercut' && r >= 3 ? '#3b2a1c' : hcl; gc.fillRect(xx, yy, u, u);
      }
      gc.fillStyle = shade(hcl, 0.25); gc.fillRect(hx + 2, hy - 1, 2, 1);
      if (look.acc === 'headband') { gc.fillStyle = accent; gc.fillRect(hx - 1, hy, hs + 2, 1); const tx2 = f > 0 ? hx - 1 : hx + hs; pxLine(gc, tx2, hy, tx2 - f * 4 + sw * 1.5, hy + 2 - lift, 1, accent); }
    }
    // crowns, crests and knots on top of the hair
    if (ft === 'ashking') { // a crown of ash horns: two curving back, a shard in the middle
      const hcx = hx + hs / 2; gc.fillStyle = '#1a1210';
      pxLine(gc, hcx - 2, hy, hcx - 4 - f, hy - 4, 2, '#2a2220'); pxLine(gc, hcx - 4 - f, hy - 4, hcx - 6 - f * 2, hy - 7, 1, '#d8c8b0');
      pxLine(gc, hcx + 2, hy, hcx + 4 - f, hy - 4, 2, '#2a2220'); pxLine(gc, hcx + 4 - f, hy - 4, hcx + 6 - f * 2, hy - 7, 1, '#d8c8b0');
      pxLine(gc, hcx, hy - 1, hcx, hy - 6, 1, glowOn ? '#ff5a2a' : '#c0211a');
      gc.fillStyle = '#d8c070'; gc.fillRect(hx, hy, hs, 1);
    }
    if (ft === 'cinder') { gc.fillStyle = '#2a2220'; gc.fillRect(hx - 1, hy + hs - 2, hs + 2, 2); gc.fillStyle = glowOn ? '#ff8a2a' : '#c0411a'; for (let i = 0; i < hs; i += 2) gc.fillRect(hx + i, hy + hs - 1, 1, 1); } // an iron jaw guard with vents
    // weapon held in the front hand
    const hf = T(J.armF[1]), ef = T(J.armF[0]);
    if (opts.weapon) {
      const a = Math.atan2(hf[1] - ef[1], hf[0] - ef[0]) + (pose.wpn || 0) * DEG * f;
      const L = { katana: 13, staff: 14, hammer: 8, cleaver: 9, spear: 16, axe: 10, glaive: 17, chain: 12, bell: 9, fan: 7, daggers: 6 }[opts.weapon] || 10;
      const wc = opts.weaponCol;
      const tx = hf[0] + Math.cos(a) * L * s, ty = hf[1] + Math.sin(a) * L * s;
      if (opts.weapon === 'staff') { pxLine(gc, hf[0], hf[1], (hf[0] + tx) / 2, (hf[1] + ty) / 2, 2, wc ? '#6a4a2a' : '#b83a2a'); pxLine(gc, (hf[0] + tx) / 2, (hf[1] + ty) / 2, tx, ty, 2, wc || '#c8a038'); if (wc) { gc.fillStyle = '#ffffff'; gc.fillRect(Math.round(tx) - 1, Math.round(ty) - 1, 2, 2); } }
      else if (opts.weapon === 'glaive') { // long haft, a pale crescent blade
        pxLine(gc, hf[0] - Math.cos(a) * 3, hf[1] - Math.sin(a) * 3, tx, ty, 1, '#4a3a5a');
        const nx = -Math.sin(a), ny = Math.cos(a);
        pxLine(gc, tx, ty, tx + Math.cos(a) * 4 + nx * 3, ty + Math.sin(a) * 4 + ny * 3, 2, wc || '#cfe0ff'); pxLine(gc, tx - nx * 2, ty - ny * 2, tx + Math.cos(a) * 3, ty + Math.sin(a) * 3, 2, wc || '#cfe0ff');
        gc.fillStyle = '#ffffff'; gc.fillRect(Math.round(tx + Math.cos(a) * 2), Math.round(ty + Math.sin(a) * 2), 1, 1);
      }
      else if (opts.weapon === 'chain') { // links swinging out from the fist, a weight at the end
        const sw = Math.sin((opts.t || 0) * 6) * 0.5;
        for (let i = 0; i <= 6; i++) { const k = i / 6, x = hf[0] + Math.cos(a + sw * k) * L * s * k, y = hf[1] + Math.sin(a + sw * k) * L * s * k + k * k * 3; gc.fillStyle = i % 2 ? (wc || '#c8b8a0') : '#5a5048'; gc.fillRect(Math.round(x), Math.round(y), i === 6 ? 3 : 1, i === 6 ? 3 : 1); }
      }
      else if (opts.weapon === 'bell') { // a bell-shaped head on a short haft
        pxLine(gc, hf[0], hf[1], tx, ty, 1, '#5a3a22');
        gc.fillStyle = '#0c0a12'; gc.fillRect(Math.round(tx) - 3, Math.round(ty) - 3, 7, 7); gc.fillStyle = wc || '#c89a4a'; gc.fillRect(Math.round(tx) - 2, Math.round(ty) - 2, 5, 5); gc.fillStyle = '#ffe0a0'; gc.fillRect(Math.round(tx) - 2, Math.round(ty) - 2, 2, 1);
      }
      else if (opts.weapon === 'fan') { // an iron war fan, open
        for (let i = -2; i <= 2; i++) { const b2 = a + i * 0.28; pxLine(gc, hf[0], hf[1], hf[0] + Math.cos(b2) * L * s, hf[1] + Math.sin(b2) * L * s, 1, i % 2 ? '#2a1a1a' : (wc || '#ff8a3a')); }
        if (Math.floor((opts.t || 0) * 8) % 2) { gc.fillStyle = '#ffd24a'; gc.fillRect(Math.round(tx), Math.round(ty) - 1, 1, 1); }
      }
      else if (opts.weapon === 'daggers') { // one in each hand
        pxLine(gc, hf[0], hf[1], tx, ty, 1, wc || '#a8f0ff');
        const hb = T(J.armB[1]); pxLine(gc, hb[0], hb[1], hb[0] + Math.cos(a + 0.6) * L * s, hb[1] + Math.sin(a + 0.6) * L * s, 1, wc || '#a8f0ff');
      }
      else if (opts.weapon === 'hammer') { pxLine(gc, hf[0], hf[1], tx, ty, 1, '#7a5432'); pxLine(gc, tx - Math.sin(a) * 3, ty + Math.cos(a) * 3, tx + Math.sin(a) * 3, ty - Math.cos(a) * 3, 3, '#8a8a9a'); }
      else if (opts.weapon === 'cleaver' || opts.weapon === 'axe') { pxLine(gc, hf[0], hf[1], tx, ty, 3, '#c8c8d4'); pxLine(gc, hf[0], hf[1], hf[0] + Math.cos(a) * 3, hf[1] + Math.sin(a) * 3, 2, '#f4f0e0'); }
      else { pxLine(gc, hf[0], hf[1], tx, ty, 1, wc || (opts.weapon === 'spear' ? '#6a5a8a' : '#e8eef8')); pxLine(gc, hf[0] - Math.cos(a) * 2, hf[1] - Math.sin(a) * 2, hf[0] + Math.cos(a), hf[1] + Math.sin(a), 2, '#2a1a1a'); if (opts.weapon === 'katana') { gc.fillStyle = '#c9a94b'; gc.fillRect(Math.round(hf[0] + Math.cos(a) * 2), Math.round(hf[1] + Math.sin(a) * 2), 1, 1); gc.fillStyle = '#fff'; gc.fillRect(Math.round(hf[0] + Math.cos(a) * L * s * 0.6), Math.round(hf[1] + Math.sin(a) * L * s * 0.6), 1, 1); } }
      J.tip = [tx - cx, ty - cy];
    }
    // front arm last (the clay boss's is swollen, wet clay with sculptor's fingers)
    const big = ft === 'clay';
    limb(J.sh, J.armF[0], lw, sleeve); limb(J.armF[0], J.armF[1], big ? lw + 2 : lw, big ? '#b8704a' : sleeve);
    gc.fillStyle = big ? '#b8704a' : skin; gc.fillRect(hf[0] - 1, hf[1] - 1, lw + (big ? 1 : 0), lw + (big ? 1 : 0));
    if (big) { gc.fillStyle = '#e8e0d0'; const ca = Math.atan2(hf[1] - ef[1], hf[0] - ef[0]); for (let i = -1; i <= 1; i++) gc.fillRect(Math.round(hf[0] + Math.cos(ca + i * 0.5) * 3), Math.round(hf[1] + Math.sin(ca + i * 0.5) * 3), 1, 1); }
    if (ft === 'switch') { gc.fillStyle = glowOn ? '#ffd84f' : '#e8b84a'; gc.fillRect(hf[0] - 1, hf[1] - 1, 2, 1); }
    if (ft === 'cinder') { gc.fillStyle = glowOn ? '#ff7a2a' : '#c0411a'; const e = T(J.armF[0]); gc.fillRect(e[0], e[1], 1, 1); }
    if (ft === 'ashking') { gc.fillStyle = '#1a1210'; const e = T(J.armF[0]); gc.fillRect(e[0] - 1, e[1], 2, 1); gc.fillRect(hf[0] - 1, hf[1] - 2, 2, 1); }
    if (opts.glowHand) { gc.fillStyle = opts.glowHand; gc.fillRect(hf[0] - 2, hf[1] - 2, 4, 4); gc.fillStyle = '#fff'; gc.fillRect(hf[0] - 1, hf[1] - 1, 2, 2); }
    J.hand = [hf[0] - cx, hf[1] - cy];
    return J;
  }

  // ---- curse silhouettes: every kind its own shape ---------------------------------------
  /** An ash relic: a dark shard with a red ember core (the Relic Glutton carries them). */
  function relic(gc, x, y, t) { pxPoly(gc, [x, y - 5, x + 3, y, x, y + 4, x - 3, y], '#1a1012'); gc.fillStyle = Math.sin(t * 5) > 0 ? '#ff2040' : '#a01020'; gc.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2); }
  const CURSE_DRAW = {
    flyhead(gc, a, cx, cy, f, t) { // Gnat Skull: a cracked skull on buzzing insect wings, a stinger tail, a clacking jaw
      const y = cy - 12 + Math.sin(t * 6) * 2, open = a.atk ? 2 : Math.sin(t * 9) > 0.6 ? 1 : 0, wing = Math.sin(t * 34) > 0;
      gc.globalAlpha = 0.75; pxEllipse(gc, cx - 3 * f, y - 6 - (wing ? 2 : 0), 6, wing ? 2 : 3, '#d8e8f0'); pxEllipse(gc, cx + 1 * f, y - 7 - (wing ? 0 : 2), 4, wing ? 3 : 2, '#c0d4e4'); gc.globalAlpha = 1;
      pxLine(gc, cx - 4 * f, y + 2, cx - 8 * f, y + 4 + Math.sin(t * 5), 2, '#5a3a2a'); gc.fillStyle = '#f4e86a'; gc.fillRect(cx - 9 * f, y + 5, 1, 1);
      pxEllipse(gc, cx, y, 5, 5, '#d8d0b8'); pxEllipse(gc, cx - 1 * f, y - 1, 4, 4, '#f4f0e0');
      pxLine(gc, cx - 2 * f, y - 4, cx, y - 1, 1, '#8a7a6a');
      gc.fillStyle = '#1a0a10'; gc.fillRect(cx + 1 * f - (f < 0 ? 1 : 0), y - 1, 2, 2); gc.fillRect(cx + 3 * f - (f < 0 ? 1 : 0), y - 1, 2, 2);
      gc.fillStyle = '#ff3a3a'; gc.fillRect(cx + 1 * f, y, 1, 1); gc.fillRect(cx + 3 * f, y, 1, 1);
      gc.fillStyle = '#c8c0a8'; gc.fillRect(cx - 2 + f, y + 3 + open, 5, 2); gc.fillStyle = '#1a0a10'; for (let i = 0; i < 3; i++) gc.fillRect(cx - 1 + f + i * 2, y + 3 + open, 1, 1);
    },
    crawler(gc, a, cx, cy, f, t) {
      const ph = t * (a.moving ? 18 : 4);
      for (let i = 0; i < 3; i++) for (const side of [-1, 1]) {
        const lx = cx + (i - 1) * 5 * f, k = Math.sin(ph + i * 2 + (side > 0 ? 1.5 : 0)) * 2;
        pxLine(gc, lx, cy - 5, lx + side * 3 + k, cy - 8, 1, '#2a1a2a'); pxLine(gc, lx + side * 3 + k, cy - 8, lx + side * 5 + k, cy, 1, '#2a1a2a');
      }
      pxEllipse(gc, cx - 2 * f, cy - 5, 8, 4, '#4a2a4a'); pxEllipse(gc, cx - 3 * f, cy - 6, 6, 3, '#6a3a5a');
      pxEllipse(gc, cx + 7 * f, cy - 5 - (a.atk ? 2 : 0), 4, 3, '#5a3050');
      gc.fillStyle = '#ff3a3a'; for (let i = 0; i < 3; i++) gc.fillRect(cx + (6 + i) * f, cy - 7 + (i % 2), 1, 1);
      pxLine(gc, cx + 10 * f, cy - 4, cx + 12 * f, cy - 2 + (a.atk ? 2 : 0), 1, '#e8e0c0');
    },
    grinner(gc, a, cx, cy, f, t) {
      const br = Math.sin(t * 3) * 1, up = a.atk ? (a.atkPhase === 0 ? -10 : 6) : 0;
      pxLine(gc, cx - 5 * f, cy - 6, cx - 6 * f, cy, 4, '#6a7a8a'); pxLine(gc, cx + 3 * f, cy - 6, cx + 4 * f, cy, 4, '#6a7a8a');
      pxEllipse(gc, cx - 1 * f, cy - 15 + br, 11, 10, '#8a9aaa'); pxEllipse(gc, cx - 3 * f, cy - 17 + br, 8, 7, '#a0b0c0');
      pxLine(gc, cx + 6 * f, cy - 20, cx + 12 * f, cy - 12 + up, 5, '#8a9aaa'); pxLine(gc, cx + 12 * f, cy - 12 + up, cx + 13 * f, cy - 1 + up * 0.5, 5, '#7a8a9a');
      pxLine(gc, cx - 8 * f, cy - 20, cx - 12 * f, cy - 10 + up * 0.6, 4, '#6a7a8a');
      pxEllipse(gc, cx + 3 * f, cy - 24 + br, 5, 4, '#a0b0c0');
      gc.fillStyle = '#1a1018'; gc.fillRect(cx + (f > 0 ? 0 : -7), cy - 22 + br, 7, 3); gc.fillStyle = '#f4f0e0'; for (let i = 0; i < 4; i++) gc.fillRect(cx + (f > 0 ? 0 : -7) + i * 2, cy - 22 + br, 1, 2);
      gc.fillStyle = '#f4e86a'; for (const [ex, ey] of [[1, -26], [4, -27], [6, -25], [-2, -18]]) gc.fillRect(cx + ex * f, cy + ey + br, 1, 1);
    },
    spitter(gc, a, cx, cy, f, t) {
      const sw = a.atk ? 2 : Math.sin(t * 4);
      pxLine(gc, cx - 4, cy - 3, cx - 5, cy, 2, '#5a6a2a'); pxLine(gc, cx + 4, cy - 3, cx + 5, cy, 2, '#5a6a2a');
      pxEllipse(gc, cx, cy - 10, 9 + sw, 8 + sw, '#7a8a3a'); pxEllipse(gc, cx - 2, cy - 12, 6, 5, '#a8b84a');
      for (let i = 0; i < 4; i++) { gc.fillStyle = '#e8d84a'; gc.fillRect(cx - 6 + i * 4, cy - 6 - (i % 2) * 6, 2, 2); }
      pxLine(gc, cx + 6 * f, cy - 13, cx + 13 * f, cy - 16 - (a.atk ? 2 : 0), 3, '#5a6a2a'); gc.fillStyle = '#2a1a1a'; gc.fillRect(cx + 13 * f - 1, cy - 17 - (a.atk ? 2 : 0), 2, 2);
      gc.fillStyle = '#1a1a1a'; gc.fillRect(cx + 2 * f, cy - 15, 1, 1); gc.fillRect(cx + 4 * f, cy - 15, 1, 1);
    },
    lanky(gc, a, cx, cy, f, t) {
      const ph = t * (a.moving ? 14 : 2), sw = Math.sin(ph) * 6, at = a.atk ? 1 : 0;
      pxLine(gc, cx, cy - 14, cx - 3 + sw * 0.4, cy, 2, '#141018'); pxLine(gc, cx, cy - 14, cx + 3 - sw * 0.4, cy, 2, '#1a1420');
      pxLine(gc, cx, cy - 14, cx + 1 * f, cy - 28, 3, '#1a1420');
      pxLine(gc, cx + 1 * f, cy - 26, cx + (8 + at * 10) * f, cy - 18 + at * 2, 1, '#1a1420'); pxLine(gc, cx + (8 + at * 10) * f, cy - 18 + at * 2, cx + (10 + at * 14) * f, cy - 4 - at * 8, 1, '#1a1420');
      pxLine(gc, cx + 1 * f, cy - 26, cx - 6 * f, cy - 16, 1, '#141018'); pxLine(gc, cx - 6 * f, cy - 16, cx - 7 * f, cy - 3, 1, '#141018');
      pxEllipse(gc, cx + 2 * f, cy - 32, 3, 4, '#f4f0e8'); gc.fillStyle = '#1a1018'; gc.fillRect(cx + 2 * f, cy - 33, 1, 2); gc.fillRect(cx + 1 * f - (f < 0 ? 1 : 0), cy - 30, 3, 1);
    },
    sentry(gc, a, cx, cy, f, t) {
      pxPoly(gc, [cx - 8, cy, cx + 8, cy, cx + 6, cy - 10, cx - 6, cy - 10], '#7a7468');
      pxEllipse(gc, cx + 2 * f, cy - 15, 7, 6, '#8a8478'); pxEllipse(gc, cx + 6 * f, cy - 14 - (a.atk ? 2 : 0), 4, 3, '#9a9488');
      gc.fillStyle = '#c0392b'; gc.fillRect(cx + 4 * f, cy - 17, 2, 1); gc.fillStyle = '#5a564a'; for (let i = 0; i < 4; i++) gc.fillRect(cx - 4 * f + i * 2 * f, cy - 22 + (i % 2), 2, 3);
      gc.fillStyle = '#f4f0e0'; gc.fillRect(cx + 7 * f, cy - 12, 2, 1);
    },
    transfigured(gc, a, cx, cy, f, t) {
      const p = a.pose || POSES.stand;
      drawFigure(gc, { skin: '#b8a0b0', hair: '#4a3a4a', hairStyle: 'messy', outfit: 4, top: '#6a5a6a', pants: '#4a3a4a', acc: 'stitches', eyes: '#f4e86a' }, p, cx, cy, f, 1.05);
      gc.fillStyle = '#8a6a8a'; gc.fillRect(cx - 4 * f, cy - 18, 3, 3); gc.fillRect(cx + 2 * f, cy - 10, 2, 4);
    },
    fingerbearer(gc, a, cx, cy, f, t) { // Relic Glutton: a bloated hulk with a maw in its belly, bone spines down its back and ash relics circling it
      const br = Math.sin(t * 2.5) * 1.5, at = a.atk ? 1 : 0;
      for (let i = 0; i < 3; i++) { const an = t * 1.4 + i * 2.1; if (Math.sin(an) < 0) relic(gc, cx + Math.cos(an) * 26, cy - 30 + Math.sin(an) * 6 + br, t + i); }
      pxLine(gc, cx - 10, cy - 10, cx - 12, cy, 6, '#3a1e24'); pxLine(gc, cx + 10, cy - 10, cx + 12, cy, 6, '#3a1e24');
      for (let i = 0; i < 7; i++) { const an = -2.7 + i * 0.32, bx = cx + Math.cos(an) * 17 * -f * -1, by = cy - 22 + Math.sin(an) * 15 + br, L = 6 + (i % 2) * 5; pxLine(gc, bx, by, bx + Math.cos(an) * L, by + Math.sin(an) * L, 3, '#c8c0b0'); gc.fillStyle = '#f4f0e0'; gc.fillRect(Math.round(bx + Math.cos(an) * L), Math.round(by + Math.sin(an) * L), 1, 1); }
      pxEllipse(gc, cx, cy - 22 + br, 20, 17, '#1e0c12'); pxEllipse(gc, cx, cy - 22 + br, 19, 16, '#5e3440'); pxEllipse(gc, cx - 4 * f, cy - 26 + br, 13, 10, '#7a4a56');
      const mh = 3 + at * 4 + Math.abs(Math.sin(t * 2)), my = cy - 15 + br;
      pxEllipse(gc, cx + 3 * f, my, 11, mh, '#14040a'); pxEllipse(gc, cx + 3 * f, my + mh * 0.4, 6, Math.max(1, mh * 0.4), '#8a1a2a');
      gc.fillStyle = '#e8e0d0'; for (let i = -9; i <= 9; i += 3) { gc.fillRect(cx + 3 * f + i, my - mh, 2, 2); gc.fillRect(cx + 3 * f + i + 1, my + mh - 2, 2, 2); }
      pxLine(gc, cx + 15 * f, cy - 26 + br, cx + 24 * f, cy - 12 - at * 8, 4, '#4e2832'); gc.fillStyle = '#e8e0d0'; for (let i = 0; i < 3; i++) gc.fillRect(cx + (24 + i) * f, cy - 11 - at * 8 + i, 1, 2);
      gc.fillStyle = '#f4e86a'; for (const [ex, ey] of [[-6, -34], [-2, -36], [2, -35], [5, -32], [-9, -31]]) gc.fillRect(cx + ex * f, cy + ey + br, 2, 1);
      gc.fillStyle = '#1a0a10'; for (const [ex, ey] of [[-6, -34], [-2, -36], [2, -35], [5, -32], [-9, -31]]) gc.fillRect(cx + ex * f + (f > 0 ? 1 : 0), cy + ey + br, 1, 1);
      for (let i = 0; i < 3; i++) { const an = t * 1.4 + i * 2.1; if (Math.sin(an) >= 0) relic(gc, cx + Math.cos(an) * 26, cy - 30 + Math.sin(an) * 6 + br, t + i); }
    },
    dummy(gc, a, cx, cy, f, t) {
      const wob = a.flash > 0 ? Math.sin(t * 50) * 2 : 0;
      pxLine(gc, cx, cy, cx, cy - 20, 2, '#6a4a2a'); pxLine(gc, cx - 7 + wob, cy - 14, cx + 7 + wob, cy - 14, 2, '#6a4a2a');
      pxEllipse(gc, cx + wob, cy - 16, 5, 7, '#d8b870'); pxEllipse(gc, cx + wob, cy - 25, 4, 4, '#e8c880');
      gc.fillStyle = '#c0392b'; gc.fillRect(cx - 1 + wob, cy - 17, 3, 3); pxLine(gc, cx - 3 + wob, cy - 12, cx + 3 + wob, cy - 12, 1, '#a08850');
    },
    // summons and shikigami share the actor system
    dog(gc, a, cx, cy, f, t) {
      const ph = t * (a.moving ? 16 : 3), col = a.col || '#1a1a24';
      for (let i = 0; i < 2; i++) { const lx = cx + (i ? 5 : -5) * f, k = Math.sin(ph + i * 3) * 2; pxLine(gc, lx, cy - 6, lx + k, cy, 2, col); }
      pxEllipse(gc, cx, cy - 8, 8, 4, col); pxEllipse(gc, cx + 8 * f, cy - 11, 4, 3, col); pxPoly(gc, [cx + 7 * f, cy - 13, cx + 8 * f, cy - 18, cx + 10 * f, cy - 13], col); pxLine(gc, cx + 10 * f, cy - 10, cx + 13 * f, cy - 9, 2, col);
      pxLine(gc, cx - 8 * f, cy - 9, cx - 12 * f, cy - 13, 2, col);
      gc.fillStyle = a.eye || '#f4f0e0'; gc.fillRect(cx + 9 * f, cy - 12, 1, 1);
    },
    rika(gc, a, cx, cy, f, t) { // the guardian spirit: a hovering, pale-armoured warden with a glowing visor and ribbon tails
      const br = Math.sin(t * 2) * 1.5, at = a.atk ? 1 : 0, base = '#b8c0e8', dark = '#6a72a8', glow = '#8ad0ff';
      for (let k = 0; k < 3; k++) pxLine(gc, cx - 3 + k * 3, cy - 14 + br, cx - 7 * f + k * 3 + Math.sin(t * 4 + k) * 3, cy - 2, 2, dark);
      pxPoly(gc, [cx - 9, cy - 31 + br, cx + 9, cy - 31 + br, cx + 5, cy - 14 + br, cx - 5, cy - 14 + br], base);
      pxPoly(gc, [cx - 3, cy - 28 + br, cx + 3, cy - 28 + br, cx, cy - 20 + br], dark); gc.fillStyle = glow; gc.fillRect(cx - 1, cy - 26 + br, 2, 2);
      pxEllipse(gc, cx - 10, cy - 31 + br, 5, 3, dark); pxEllipse(gc, cx + 10, cy - 31 + br, 5, 3, dark);
      pxPoly(gc, [cx - 4, cy - 32 + br, cx + 4, cy - 32 + br, cx + 4, cy - 41 + br, cx, cy - 45 + br, cx - 4, cy - 41 + br], '#d8dcf4');
      gc.fillStyle = Math.sin(t * 6) > -0.5 ? glow : '#fff'; gc.fillRect(cx - 2 + f, cy - 38 + br, 4, 1);
      pxLine(gc, cx - 9 * f, cy - 30 + br, cx - 12 * f, cy - 18 + br, 3, base);
      pxLine(gc, cx + 9 * f, cy - 30 + br, cx + (16 + at * 8) * f, cy - 22 + at * 5 + br, 3, base); pxEllipse(gc, cx + (17 + at * 8) * f, cy - 21 + at * 5 + br, 3, 3, '#d8dcf4');
    },
    garuda(gc, a, cx, cy, f, t) { const y = cy - 14 + Math.sin(t * 5) * 2; pxEllipse(gc, cx, y, 6, 6, '#2a2a3a'); pxEllipse(gc, cx - 1, y - 1, 5, 5, '#5a5a7a'); pxLine(gc, cx - 6, y, cx - 12, y + 4, 1, '#5a5a7a'); gc.fillStyle = '#ffd84f'; gc.fillRect(cx + 2 * f, y - 2, 2, 1); },
    crow(gc, a, cx, cy, f, t) { const y = cy - 14 + Math.sin(t * 9) * 2, w = Math.sin(t * 25) > 0; pxEllipse(gc, cx, y, 3, 2, '#141018'); pxPoly(gc, [cx - 2, y, cx - 7, y - (w ? 6 : -2), cx + 2, y], '#1a1420'); gc.fillStyle = '#e8b84a'; gc.fillRect(cx + 3 * f, y, 1, 1); },
    dragon(gc, a, cx, cy, f, t) { for (let i = 6; i >= 0; i--) { const x = cx - i * 5 * f, y = cy - 16 + Math.sin(t * 8 - i * 0.8) * 3; pxEllipse(gc, x, y, 5 - i * 0.4, 4 - i * 0.3, i % 2 ? '#3a8a6a' : '#5ab08a'); } gc.fillStyle = '#f4e86a'; gc.fillRect(cx + 2 * f, cy - 18, 1, 1); },
    curseAlly(gc, a, cx, cy, f, t) { CURSE_DRAW[a.allyDraw || 'flyhead'](gc, a, cx, cy, f, t); },
  };

  /** Draw any actor with its outline. Returns the hand/tip offsets for trails. */
  function drawActor(a) {
    const [sx, sy] = proj(a.x, a.y, a.z);
    const big = a.size > 0.7 || (a.scale || 1) > 1.4;
    const SZ = big ? 160 : 72, cx = SZ / 2, cy = SZ - (big ? 12 : 10);
    tg.clearRect(0, 0, SZ, SZ);
    const f = a.facing || 1, t = a.animT || 0;
    // squash on landing and on being hit, stretch while rising or falling fast
    let kx = 1, ky = 1; const sq = tune.squash;
    if (a.landT > 0) { const k = a.landT / 0.12; ky -= sq * k; kx += sq * 0.8 * k; }
    else if (!a.grounded && a.alive && a.state !== 'dodge') { const v = Math.min(1, Math.abs(a.vz) / 12); ky += sq * 0.55 * v; kx -= sq * 0.3 * v; }
    if (a.flash > 0.04 && a.alive) { kx += sq * 0.35; ky -= sq * 0.25; }
    if (a.state === 'attack' && a.phase === 1 && a.move && a.move.hs === 'heavy') { kx += sq * 0.25; ky -= sq * 0.1; }
    let J = null;
    if (a.draw === 'human') {
      const moving = Math.hypot(a.vx, a.vy);
      let pose = a.pose;
      if (a.state === 'move' && moving < 0.4 && a.alive) { pose = Object.assign({}, a.pose); pose.crouch += (Math.sin(t * 2.4) * 0.5 + 0.5) * 0.45; pose.sF += Math.sin(t * 2.4) * 2; pose.sB -= Math.sin(t * 2.4) * 2; }
      // secondary motion: hair, coats and capes trail behind screen-space movement
      const svx = (a.vx - a.vy) * 0.5;
      const sway = clamp(-svx * 0.55 + Math.sin(t * 2.1) * 0.5 + (a.grounded ? 0 : -a.vz * 0.05), -4, 4) * tune.sway;
      const lift = clamp(-a.vz * 0.18, -2, 3) * tune.sway;
      const blink = a.alive && a.state !== 'hit' && ((t + (a.id || 0) * 0.37) % tune.blinkEvery) < 0.11;
      J = drawFigure(tg, a.look, pose, cx, cy, f, a.scale || 1, { weapon: a.weaponDraw, weaponCol: a.weaponCol, glowHand: a.glowHand, sway, lift, blink, t, hurt: a.state === 'hit' || a.state === 'down', speed: moving });
    }
    else (CURSE_DRAW[a.draw] || CURSE_DRAW.flyhead)(tg, a, cx, cy, f, t);
    // silhouette for outline / flash / ghosts
    sg.clearRect(0, 0, SZ, SZ);
    sg.globalCompositeOperation = 'source-over'; sg.drawImage(tmp, 0, 0, SZ, SZ, 0, 0, SZ, SZ);
    sg.globalCompositeOperation = 'source-in'; sg.fillStyle = a.outline || '#0c0a12'; sg.fillRect(0, 0, SZ, SZ); sg.globalCompositeOperation = 'source-over';
    // a swimmer sits low in the water: the sprite drops and is cut off at the waterline
    const sink = a.swimming ? Math.round(SZ * (big ? 0.09 : 0.13) * (a.scale || 1) * tune.swimSink) : 0;
    const W2 = Math.round(SZ * kx), H2 = Math.round(SZ * ky), dx = Math.round(sx - cx * kx), dy = Math.round(sy - cy * ky) + sink;
    if (sink) { g.save(); g.beginPath(); g.rect(sx - SZ * 2, sy - SZ * 3, SZ * 4, SZ * 3 - 1); g.clip(); }
    if (a.alpha !== undefined && a.alpha < 1) g.globalAlpha = Math.max(0, a.alpha);
    // a boss burns with a flickering aura just outside its outline
    if (a.boss && a.alive && tune.bossAura && (a.draw === 'human' || a.draw === 'fingerbearer')) {
      const [c2, g2] = auraCanvas(SZ); g2.clearRect(0, 0, SZ, SZ); g2.drawImage(sil, 0, 0); g2.globalCompositeOperation = 'source-in'; g2.fillStyle = (a.look && a.look.aura) || '#ff2a3a'; g2.fillRect(0, 0, SZ, SZ); g2.globalCompositeOperation = 'source-over';
      const fl = Math.floor(t * 14);
      g.globalAlpha = 0.45 * (a.alpha ?? 1);
      for (let i = 0; i < 4; i++) { const ox = Math.round((hash2(fl, i, 3) - 0.5) * 5), oy = -1 - Math.round(hash2(fl, i, 4) * 4); g.drawImage(c2, 0, 0, SZ, SZ, dx + ox, dy + oy, W2, H2); }
      g.globalAlpha = a.alpha ?? 1;
    }
    g.drawImage(sil, 0, 0, SZ, SZ, dx - 1, dy, W2, H2); g.drawImage(sil, 0, 0, SZ, SZ, dx + 1, dy, W2, H2);
    g.drawImage(sil, 0, 0, SZ, SZ, dx, dy - 1, W2, H2); g.drawImage(sil, 0, 0, SZ, SZ, dx, dy + 1, W2, H2);
    g.drawImage(tmp, 0, 0, SZ, SZ, dx, dy, W2, H2);
    // tints: hit flash, frozen, burning, black flash charge
    const tint = a.flash > 0 ? '#ffffff' : a.status && a.status.frozen > 0 ? '#bfe8ff' : a.status && a.status.burn > 0 && (Math.floor(t * 12) % 2) ? '#ff8a3a' : a.tint || null;
    if (tint) {
      sg.globalCompositeOperation = 'source-in'; sg.fillStyle = tint; sg.fillRect(0, 0, SZ, SZ); sg.globalCompositeOperation = 'source-over';
      g.globalAlpha = (a.flash > 0 ? 0.85 : 0.45) * (a.alpha ?? 1); g.drawImage(sil, 0, 0, SZ, SZ, dx, dy, W2, H2);
    }
    g.globalAlpha = 1;
    if (sink) { // the waterline: a bright ring that bobs with the stroke
      g.restore();
      const bob = Math.sin((a.swimPh || 0) * 1.0) * 1.2;
      g.fillStyle = 'rgba(207,239,255,0.85)';
      for (let i = 0; i < 16; i++) { const an = i / 16 * TAU; g.fillRect(Math.round(sx + Math.cos(an) * (7 + bob)), Math.round(sy - 1 + Math.sin(an) * (2.5 + bob * 0.3)), 1, 1); }
      g.fillStyle = 'rgba(30,70,110,0.35)'; g.fillRect(Math.round(sx - 6), Math.round(sy - 1), 12, 2);
    }
    return { J, sx, sy };
  }
  let auraC = null;
  function auraCanvas(SZ) { if (!auraC || auraC[0].width < SZ) auraC = makeCanvas(160, 160); return auraC; }
  /** Afterimages of a dash or dodge, as tinted silhouettes. */
  function drawGhost(a, gh) {
    const [sx, sy] = proj(gh.x, gh.y, gh.z);
    const SZ = 72, cx = SZ / 2, cy = SZ - 10;
    tg.clearRect(0, 0, SZ, SZ);
    if (a.draw === 'human') drawFigure(tg, a.look, gh.pose, cx, cy, gh.f, a.scale || 1, { weapon: a.weaponDraw }); else (CURSE_DRAW[a.draw] || CURSE_DRAW.flyhead)(tg, a, cx, cy, gh.f, a.animT);
    sg.clearRect(0, 0, SZ, SZ); sg.drawImage(tmp, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = gh.col || '#5ab0ff'; sg.fillRect(0, 0, SZ, SZ); sg.globalCompositeOperation = 'source-over';
    g.globalAlpha = gh.life * 0.5; g.drawImage(sil, 0, 0, SZ, SZ, sx - cx, sy - cy, SZ, SZ); g.globalAlpha = 1;
  }

  // ---- particles ------------------------------------------------------------------------
  const parts = [];
  /** Spawn n particles. kind: spark | dust | debris | blood | ember | shard | smoke | leaf | ring | slash | ce */
  function burst(x, y, z, n, kind, col, speed = 3, life = 0.6, size = 1) {
    for (let i = 0; i < n; i++) {
      if (parts.length > 900) parts.shift();
      const a = rng() * TAU, sp = speed * (0.4 + rng() * 0.8);
      parts.push({ x, y, z, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz: kind === 'debris' || kind === 'blood' ? 3 + rng() * 6 : kind === 'smoke' || kind === 'ember' || kind === 'ce' ? 0.5 + rng() * 2 : (rng() - 0.3) * speed, life: life * (0.6 + rng() * 0.6), max: life, col: Array.isArray(col) ? pick(col) : col, kind, size: size * (kind === 'debris' ? 1 + Math.floor(rng() * 2) : 1) });
    }
  }
  function ring(x, y, z, r0, r1, col, life = 0.35, thick = 1) { parts.push({ x, y, z, kind: 'ring', r0, r1, col, life, max: life, thick, vx: 0, vy: 0, vz: 0 }); }
  function updateParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; }
      if (p.kind === 'ring') continue;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (p.kind === 'debris' || p.kind === 'blood' || p.kind === 'shard') { p.vz -= 26 * dt; if (p.z < 0) { p.z = 0; p.vz *= -0.35; p.vx *= 0.6; p.vy *= 0.6; } }
      else if (p.kind === 'smoke' || p.kind === 'ember' || p.kind === 'ce') { p.vx *= 0.96; p.vy *= 0.96; }
      else if (p.kind === 'rain') { if (p.z <= 0) { p.life = 0; } }
      else { p.vx *= 0.9; p.vy *= 0.9; p.vz -= 8 * dt; if (p.z < 0) p.z = 0; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const [sx, sy] = proj(p.x, p.y, p.z), k = p.life / p.max;
      if (sx < -20 || sy < -20 || sx > LW + 20 || sy > LH + 20) continue;
      if (p.kind === 'ring') { const r = lerp(p.r1, p.r0, k); g.globalAlpha = Math.min(1, k * 1.5); pxRing(g, sx, sy, r * 22, r * 11, p.col, p.thick); g.globalAlpha = 1; continue; }
      g.globalAlpha = p.kind === 'smoke' ? k * 0.5 : Math.min(1, k * 2);
      g.fillStyle = p.col;
      if (p.kind === 'spark' || p.kind === 'slash') { const [ex, ey] = proj(p.x - p.vx * 0.03, p.y - p.vy * 0.03, p.z - p.vz * 0.03); pxLine(g, sx, sy, ex, ey, 1, p.col); }
      else if (p.kind === 'smoke') pxEllipse(g, sx, sy, 2 + (1 - k) * 4, 1 + (1 - k) * 3, p.col);
      else if (p.kind === 'rain') { pxLine(g, sx, sy, sx - 1, sy - 5, 1, p.col); }
      else g.fillRect(sx, sy, p.size + (p.kind === 'debris' ? 1 : 0), p.size);
    }
    g.globalAlpha = 1;
  }

  // ---- depth sort -----------------------------------------------------------------------
  /** Topological sort of boxes {x0,y0,x1,y1,z0,z1,sx0,sy0,sx1,sy1,draw}. */
  function sortDraw(items) {
    const n = items.length, before = new Array(n);
    for (let i = 0; i < n; i++) before[i] = [];
    for (let i = 0; i < n; i++) {
      const a = items[i];
      for (let j = i + 1; j < n; j++) {
        const b = items[j];
        if (a.sx1 < b.sx0 || b.sx1 < a.sx0 || a.sy1 < b.sy0 || b.sy1 < a.sy0) continue;
        let aBehind;
        if (a.x1 <= b.x0 + 0.01 || a.y1 <= b.y0 + 0.01) aBehind = !(b.x1 <= a.x0 + 0.01 || b.y1 <= a.y0 + 0.01) || (a.x0 + a.y0 < b.x0 + b.y0);
        else if (b.x1 <= a.x0 + 0.01 || b.y1 <= a.y0 + 0.01) aBehind = false;
        else if (a.z1 <= b.z0 + 0.01) aBehind = true; else if (b.z1 <= a.z0 + 0.01) aBehind = false;
        else aBehind = (a.x0 + a.x1 + a.y0 + a.y1) < (b.x0 + b.x1 + b.y0 + b.y1);
        if (aBehind) before[j].push(i); else before[i].push(j);
      }
    }
    const state = new Uint8Array(n), out = [];
    const visit = i => { if (state[i] === 2) return; if (state[i] === 1) return; state[i] = 1; for (const k of before[i]) visit(k); state[i] = 2; out.push(items[i]); };
    const order = items.map((_, i) => i).sort((a, b) => (items[a].x0 + items[a].y0) - (items[b].x0 + items[b].y0));
    for (const i of order) visit(i);
    return out;
  }

  // ---- lighting and weather --------------------------------------------------------------
  function drawLighting(z, dark, lights, tint) {
    if (dark <= 0.01) return;
    lg.globalCompositeOperation = 'source-over'; lg.clearRect(0, 0, LW, LH);
    lg.fillStyle = tint || `rgba(14,16,48,${dark})`; lg.fillRect(0, 0, LW, LH);
    lg.globalCompositeOperation = 'destination-out';
    for (const l of lights) {
      const [sx, sy] = proj(l.x, l.y, l.z || 0.8);
      const r = l.r * 22;
      if (sx < -r || sy < -r || sx > LW + r || sy > LH + r) continue;
      const gr = lg.createRadialGradient(sx, sy, 0, sx, sy, r);
      gr.addColorStop(0, `rgba(0,0,0,${l.a ?? 0.95})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
      lg.fillStyle = gr; lg.beginPath(); lg.ellipse(sx, sy, r, r * 0.6, 0, 0, TAU); lg.fill();
    }
    lg.globalCompositeOperation = 'source-over';
    g.drawImage(lightC, 0, 0);
    g.globalCompositeOperation = 'lighter';
    for (const l of lights) {
      if (!l.col) continue;
      const [sx, sy] = proj(l.x, l.y, l.z || 0.8), r = l.r * 12;
      if (sx < -r || sy < -r || sx > LW + r || sy > LH + r) continue;
      const gr = g.createRadialGradient(sx, sy, 0, sx, sy, r);
      gr.addColorStop(0, l.col + '55'); gr.addColorStop(1, l.col + '00');
      g.fillStyle = gr; g.fillRect(sx - r, sy - r, r * 2, r * 2);
    }
    g.globalCompositeOperation = 'source-over';
  }

  /** Resize the world buffer and the light map (the screen's shape or zoom changed). */
  function resize(w, h) {
    if (w === LW && h === LH) return;
    LW = w; LH = h; buf.width = lightC.width = w; buf.height = lightC.height = h;
    g.imageSmoothingEnabled = false; lg.imageSmoothingEnabled = false;
  }
  return { resize, buf, g, cam, proj, unproj, shake, zoomPunch, flash, prerenderGround, drawGround, buildingSprite, propSprite, drawActor, drawGhost, drawFigure, joints, CURSE_DRAW, burst, ring, parts, updateParts, drawParts, sortDraw, drawLighting, isoBox, spriteCache, tmp, tg };
})();
