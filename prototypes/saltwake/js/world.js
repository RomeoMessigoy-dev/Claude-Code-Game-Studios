'use strict';
/* Saltwake world: seeded islands on one seamless sea, plus caves, reefs and ship decks. */
const TS = 16,
  WW = 640,
  WH = 480,
  CH = 128;
const T = {
  DEEP: 0,
  SHAL: 1,
  SAND: 2,
  GND: 3,
  PATH: 4,
  ROCK: 5,
  DOCK: 6,
  FLOOR: 7,
  WALL: 8,
  LAVA: 9,
  ICE: 10,
  PLAZA: 11,
  BED: 12,
  CORAL: 13,
  RAIL: 14,
  VOID: 15,
};
const RIGID = [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1];
const BLOCK = [0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 1, 1];
const ISL = Object.keys(ISLES);

/* periodic value noise tables: one for wobbly edges, one for colour drift */
const NS = 256,
  mkNoise = (cell, seed) => {
    const n = NS / cell,
      g = [],
      o = new Float32Array(NS * NS),
      r = RNG(seed);
    for (let i = 0; i < n * n; i++) g.push(r() * 2 - 1);
    for (let y = 0; y < NS; y++)
      for (let x = 0; x < NS; x++) {
        const gx = x / cell,
          gy = y / cell,
          ix = gx | 0,
          iy = gy | 0,
          fx = gx - ix,
          fy = gy - iy,
          u = fx * fx * (3 - 2 * fx),
          v = fy * fy * (3 - 2 * fy),
          q = (a, b) => g[(b % n) * n + (a % n)];
        o[y * NS + x] = lerp(lerp(q(ix, iy), q(ix + 1, iy), u), lerp(q(ix, iy + 1), q(ix + 1, iy + 1), u), v);
      }
    return o;
  };
const N1 = mkNoise(16, 11),
  N2 = mkNoise(16, 23),
  N3 = mkNoise(32, 31),
  nz = (N, x, y) => N[(y & 255) * NS + (x & 255)];

/** Tile type at a pixel. Natural tiles get wobbled edges; collision uses this too, so what you see is what blocks you. */
function typeAt(z, x, y) {
  x |= 0;
  y |= 0;
  const tx = x >> 4,
    ty = y >> 4;
  if (tx < 0 || ty < 0 || tx >= z.w || ty >= z.h) return z.edge;
  const raw = z.t[ty * z.w + tx];
  if (RIGID[raw]) return raw;
  const jx = (x + nz(N1, x, y) * 7) >> 4,
    jy = (y + nz(N2, x, y) * 7) >> 4;
  if (jx < 0 || jy < 0 || jx >= z.w || jy >= z.h) return z.edge;
  const k = z.t[jy * z.w + jx];
  return RIGID[k] ? raw : k;
}
const islAt = (z, x, y) => {
  const tx = x >> 4,
    ty = y >> 4;
  return tx < 0 || ty < 0 || tx >= z.w || ty >= z.h ? 0 : z.is[ty * z.w + tx];
};

function mkZone(id, w, h, kind, edge) {
  return {
    id,
    w,
    h,
    kind,
    edge,
    t: new Uint8Array(w * h).fill(edge),
    is: new Uint8Array(w * h),
    props: [],
    grid: new Map(),
    chunks: new Map(),
    pal: null,
  };
}
function addProp(z, p) {
  p.r = p.r || 0;
  z.props.push(p);
  const k = (p.x >> 7) + (p.y >> 7) * 1000;
  if (!z.grid.has(k)) z.grid.set(k, []);
  z.grid.get(k).push(p);
  return p;
}
/** Props whose anchor is within reach of a rectangle. */
function propsIn(z, x0, y0, x1, y1, fn) {
  for (let cy = y0 >> 7; cy <= y1 >> 7; cy++)
    for (let cx = x0 >> 7; cx <= x1 >> 7; cx++) {
      const a = z.grid.get(cx + cy * 1000);
      if (a) for (const p of a) if (p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1) fn(p);
    }
}

/** Can something of radius r stand here? `mode`: walk (no deep water), swim (deep allowed), ship (water only), fly. */
function solid(z, x, y, mode) {
  const t = typeAt(z, x, y);
  if (mode === 'fly') return t === T.VOID || t === T.WALL;
  if (mode === 'ship') return !(t === T.DEEP || t === T.SHAL) || (t === T.SHAL && typeAt(z, x + 14, y) > 1 && typeAt(z, x - 14, y) > 1);
  if (BLOCK[t]) return true;
  if (mode === 'walk' && t === T.DEEP) return true;
  let hit = false;
  propsIn(z, x - 40, y - 20, x + 40, y + 24, p => {
    if (hit || !p.r || p.gone) return;
    if (p.hw) {
      if (Math.abs(x - p.x) < p.hw && y > p.y - 15 && y < p.y + 2) hit = true;
    } else if (hypot(x - p.x, (y - p.y) * 1.4) < p.r) hit = true;
  });
  return hit;
}
/** Slide movement; returns true if something was struck. */
function moveIn(z, e, dx, dy, mode) {
  let hit = false;
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 5));
  dx /= n;
  dy /= n;
  if (solid(z, e.x, e.y, mode)) {
    // inside something solid: ease out toward the nearest open ground instead of walking through walls
    const s = freeSpot(z, e.x, e.y, mode, 96),
      l = hypot(s.x - e.x, s.y - e.y);
    if (l > 0) {
      const k = Math.min(1, 3 / l);
      e.x += (s.x - e.x) * k;
      e.y += (s.y - e.y) * k;
      return false;
    }
    e.x += dx * n;
    e.y += dy * n;
    return false;
  }
  for (let i = 0; i < n; i++) {
    if (!solid(z, e.x + dx + Math.sign(dx) * 4, e.y, mode)) e.x += dx;
    else hit = true;
    if (!solid(z, e.x, e.y + dy + Math.sign(dy) * 2, mode)) e.y += dy;
    else hit = true;
  }
  e.x = clamp(e.x, 8, z.w * TS - 8);
  e.y = clamp(e.y, 12, z.h * TS - 6);
  return hit;
}
/** Nearest walkable pixel to a point, searched outward. */
function freeSpot(z, x, y, mode = 'walk', max = 160) {
  for (let r = 0; r < max; r += 8)
    for (let a = 0; a < 12; a++) {
      const px = x + Math.cos((a / 12) * TAU) * r,
        py = y + Math.sin((a / 12) * TAU) * r;
      if (!solid(z, px, py, mode) && !solid(z, px + 6, py, mode) && !solid(z, px - 6, py, mode)) return { x: px, y: py };
    }
  return { x, y };
}

/* ---------- finding a way ---------- */
/** Can a body stand on this tile? Worked out once per tile and remembered on the zone. */
function navFree(z, tx, ty, mode) {
  if (tx < 0 || ty < 0 || tx >= z.w || ty >= z.h) return false;
  const N = (z.nav = z.nav || {}),
    a = N[mode] || (N[mode] = new Uint8Array(z.w * z.h)),
    k = ty * z.w + tx;
  if (!a[k]) {
    const x = tx * TS + 8,
      y = ty * TS + 8;
    a[k] = solid(z, x, y, mode) || solid(z, x + 6, y, mode) || solid(z, x - 6, y, mode) || solid(z, x, y + 5, mode) || solid(z, x, y - 5, mode) ? 2 : 1;
  }
  return a[k] === 1;
}
/** Is the straight line between two points open? */
function lineFree(z, x0, y0, x1, y1, mode) {
  const n = Math.ceil(hypot(x1 - x0, y1 - y0) / 9);
  for (let i = 1; i < n; i++) if (solid(z, lerp(x0, x1, i / n), lerp(y0, y1, i / n), mode)) return false;
  return true;
}
/** A* over tiles. Returns waypoints, or null when there is no way within a sensible search. */
function findPath(z, x0, y0, x1, y1, mode, max = 900) {
  const W = z.w,
    sx = x0 >> 4,
    sy = y0 >> 4;
  let gx = x1 >> 4,
    gy = y1 >> 4;
  if (!navFree(z, gx, gy, mode)) {
    let b = null,
      bd = 99;
    for (let j = -3; j <= 3; j++)
      for (let i = -3; i <= 3; i++) {
        const d = hypot(i, j) + hypot(gx + i - sx, gy + j - sy) * 0.05;
        if (d < bd && navFree(z, gx + i, gy + j, mode)) {
          bd = d;
          b = [gx + i, gy + j];
        }
      }
    if (!b) return null;
    [gx, gy] = b;
  }
  const S = sy * W + sx,
    E = gy * W + gx,
    g = new Map([[S, 0]]),
    from = new Map(),
    done = new Set(),
    heap = [[0, S]],
    push = v => {
      let i = heap.push(v) - 1;
      while (i) {
        const p = (i - 1) >> 1;
        if (heap[p][0] <= v[0]) break;
        heap[i] = heap[p];
        i = p;
      }
      heap[i] = v;
    },
    pop = () => {
      const r = heap[0],
        v = heap.pop();
      if (heap.length) {
        let i = 0;
        for (;;) {
          let c = i * 2 + 1;
          if (c >= heap.length) break;
          if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++;
          if (heap[c][0] >= v[0]) break;
          heap[i] = heap[c];
          i = c;
        }
        heap[i] = v;
      }
      return r;
    };
  let n = 0;
  while (heap.length && n++ < max) {
    const k = pop()[1];
    if (k === E) {
      const out = [];
      for (let q = E; q !== S && q !== undefined; q = from.get(q)) out.push({ x: (q % W) * TS + 8, y: ((q / W) | 0) * TS + 8 });
      out.reverse();
      // pull the string tight: drop corners that can be cut
      const r = [];
      let cx = x0,
        cy = y0;
      for (let i = 0; i < out.length; ) {
        let j = Math.min(out.length - 1, i + 6);
        while (j > i && !lineFree(z, cx, cy, out[j].x, out[j].y, mode)) j--;
        r.push(out[j]);
        cx = out[j].x;
        cy = out[j].y;
        i = j + 1;
      }
      return r;
    }
    if (done.has(k)) continue;
    done.add(k);
    const x = k % W,
      y = (k / W) | 0,
      c = g.get(k);
    for (let j = -1; j <= 1; j++)
      for (let i = -1; i <= 1; i++) {
        if (!i && !j) continue;
        if (!navFree(z, x + i, y + j, mode)) continue;
        if (i && j && !(navFree(z, x + i, y, mode) && navFree(z, x, y + j, mode))) continue;
        const q = (y + j) * W + x + i,
          nc = c + (i && j ? 1.41 : 1);
        if (g.has(q) && g.get(q) <= nc) continue;
        g.set(q, nc);
        from.set(q, k);
        push([nc + hypot(x + i - gx, y + j - gy), q]);
      }
  }
  return null;
}

/* ---------- islands ---------- */
let WORLD = null;
/** Build the whole archipelago for a seed. Same seed, same world. */
function genWorld(seed) {
  const z = mkZone('world', WW, WH, 'world', T.DEEP),
    R = RNG(seed);
  z.info = {};
  z.pal = {};
  ISL.forEach((id, i) => {
    const D = ISLES[id],
      cx = Math.round(D.x * WW + R.r(-9, 9)),
      cy = Math.round(D.y * WH + R.r(-9, 9)),
      r = D.r,
      rr = RNG(seed ^ strHash(id)),
      num = i + 1,
      info = (z.info[id] = { id, num, cx: cx * TS, cy: cy * TS, r: r * TS, houses: [], spots: {}, camps: [], digs: [] });
    z.pal[num] = { g1: rgb(D.g[0]), g2: rgb(D.g[1]), sand: rgb(D.sand), path: rgb(D.path), rock: rgb(D.rock), id };
    const o1 = rr.i(0, 255),
      o2 = rr.i(0, 255),
      at = (x, y) => (y >= 0 && y < WH && x >= 0 && x < WW ? y * WW + x : 0);
    const coast = (x, y) => {
      const d = hypot(x - cx, (y - cy) * 1.12);
      return d + nz(N3, (x - cx) * 5 + o1, (y - cy) * 5 + o2) * r * 0.3 + nz(N1, (x - cx) * 3 + o2, (y - cy) * 3) * r * 0.1;
    };
    for (let y = cy - r - 14; y <= cy + r + 14; y++)
      for (let x = cx - r - 14; x <= cx + r + 14; x++) {
        if (x < 1 || y < 1 || x >= WW - 1 || y >= WH - 1) continue;
        const d = coast(x, y),
          k = at(x, y);
        if (d < r + 11) z.is[k] = num;
        if (d < r - 3.4) z.t[k] = T.GND;
        else if (d < r) z.t[k] = T.SAND;
        else if (d < r + 4.5) z.t[k] = Math.max(z.t[k], T.SHAL);
      }
    // features: town near the dock, captain's ground opposite, cave and camps on the flanks
    const dir = D.small
        ? [0, 1]
        : rr.pick([
            [0, 1],
            [1, 0],
            [-1, 0],
          ]),
      per = [-dir[1], dir[0]],
      sg = rr.chance(0.5) ? 1 : -1,
      f = (a, b) => ({
        x: Math.round(cx + dir[0] * a * r + per[0] * b * r * sg),
        y: Math.round(cy + dir[1] * a * r * 0.9 + per[1] * b * r * sg * 0.9),
      });
    const town = f(0.36, 0),
      arena = D.small ? f(-0.3, 0) : f(-0.46, 0.16),
      cave = f(-0.1, 0.64),
      c1 = f(-0.06, -0.5),
      c2 = f(-0.6, -0.38),
      hide = f(0.1, -0.76),
      look = f(-0.78, 0.3);
    const res = new Set(),
      paint = (x, y, rad, t, sq = 1) => {
        for (let j = -rad; j <= rad; j++)
          for (let i2 = -rad; i2 <= rad; i2++)
            if (i2 * i2 + j * j * sq <= rad * rad + 1) {
              const k = at(x + i2, y + j);
              if ((z.t[k] !== T.DEEP && z.t[k] !== T.SHAL) || t === T.GND) {
                z.t[k] = t;
                z.is[k] = num;
              }
              res.add(k);
            }
      };
    const lane = (a, b, w, t) => {
      const n = Math.ceil(hypot(b.x - a.x, b.y - a.y) * 2),
        bend = rr.r(-4, 4);
      for (let i2 = 0; i2 <= n; i2++) {
        const u = i2 / n,
          s = Math.sin(u * Math.PI) * bend,
          L = hypot(b.x - a.x, b.y - a.y) || 1,
          x = Math.round(lerp(a.x, b.x, u) - ((b.y - a.y) / L) * s),
          y = Math.round(lerp(a.y, b.y, u) + ((b.x - a.x) / L) * s);
        for (let j = -w; j <= w; j++)
          for (let q = -w; q <= w; q++) {
            const k = at(x + q, y + j);
            if (hypot(q, j) <= w && z.t[k] !== T.PLAZA) {
              z.t[k] = t;
              z.is[k] = num;
            }
            res.add(k);
          }
      }
    };
    for (let y = cy - r; y <= cy + r; y++)
      for (let x = cx - r; x <= cx + r; x++) {
        const k = at(x, y);
        if (z.t[k] !== T.GND) continue;
        const v = nz(N3, x * 7 + o2, y * 7 + o1);
        if (v > 0.5 && coast(x, y) < r - 6) z.t[k] = T.ROCK;
        else if (v < -0.52 && D.pools) z.t[k] = T.SHAL;
        else if (v < -0.58 && D.lava) z.t[k] = T.LAVA;
        else if (v < -0.5 && D.ice) z.t[k] = T.ICE;
      }
    if (!D.small) {
      paint(town.x, town.y, 14, T.GND, 1.35);
      paint(town.x, town.y, 6, T.PLAZA, 1.3);
    }
    paint(arena.x, arena.y, D.small ? 7 : 11, T.GND, 1.2);
    paint(arena.x, arena.y, D.small ? 6 : 9, T.PLAZA, 1.25);
    for (const c of [cave, c1, c2, hide]) paint(c.x, c.y, 4, T.GND);
    const w = D.small ? 1 : 1.5;
    lane(town, arena, w, T.PATH);
    if (!D.small) {
      lane(town, c1, 1, T.PATH);
      lane(town, cave, 1, T.PATH);
      lane(c1, c2, 1, T.PATH);
      lane(c1, hide, 0.5, T.GND);
    }
    let dx = town.x,
      dy = town.y,
      n = 0;
    while (n++ < 60 && z.t[at(dx, dy)] !== T.DEEP) {
      dx += dir[0];
      dy += dir[1];
    }
    const end = { x: dx + dir[0] * 4, y: dy + dir[1] * 4 };
    let on = false;
    for (let k = 0, x = town.x, y = town.y; k < 70 && (x !== end.x || y !== end.y); k++, x += dir[0], y += dir[1])
      for (let j = -1; j <= 1; j++) {
        const q = at(x + per[0] * j, y + per[1] * j),
          tt = z.t[q];
        if (tt === T.SHAL || tt === T.DEEP) {
          on = true;
          z.t[q] = T.DOCK;
          z.is[q] = num;
        } else if (tt !== T.PLAZA) z.t[q] = on ? T.DOCK : T.PATH;
        res.add(q);
      }
    const S = info.spots,
      px = p => ({ x: p.x * TS + 8, y: p.y * TS + 8 });
    S.town = px(town);
    S.arena = px(arena);
    S.cave = px(cave);
    S.dock = px({ x: end.x - dir[0] * 2, y: end.y - dir[1] * 2 });
    S.ship = px({ x: end.x + dir[0] * 4, y: end.y + dir[1] * 4 });
    S.hide = px(hide);
    S.look = px(look);
    info.camps = [px(c1), px(c2)];
    info.dir = dir;
    // houses around the plaza
    if (!D.small) {
      const nH = 9;
      for (let h = 0; h < nH; h++) {
        const a = (h / nH) * TAU + 0.35,
          hx = S.town.x + Math.cos(a) * 172,
          hy = S.town.y + Math.sin(a) * 128 - 4,
          hw = rr.pick([40, 46, 54]);
        const tx = hx / TS,
          ty = hy / TS;
        let ok = true;
        for (const q of [S.dock, S.arena, S.cave, info.camps[0]]) {
          const aa = Math.atan2(q.y - S.town.y, q.x - S.town.x),
            b = Math.atan2(hy - S.town.y, hx - S.town.x);
          if (Math.abs(angDiff(aa, b)) < 0.2) ok = false;
        }
        if (!ok) continue;
        const k = at(tx | 0, ty | 0);
        if (z.t[k] < 2) continue;
        for (let j = -3; j < 2; j++)
          for (let i2 = -3; i2 <= 3; i2++) {
            const q = at((tx | 0) + i2, (ty | 0) + j);
            res.add(q);
            if (z.t[q] === T.ROCK || z.t[q] === T.LAVA) z.t[q] = T.GND;
          }
        info.houses.push(addProp(z, { k: 'house', x: Math.round(hx), y: Math.round(hy), hw: hw / 2 + 4, r: 1, w: hw, seed: rr.i(1, 5), isl: id }));
      }
      const P0 = S.town,
        pl = (k, x, y, o) => addProp(z, Object.assign({ k, x: P0.x + x, y: P0.y + y, r: 9, isl: id }, o));
      S.shop = { x: P0.x - 62, y: P0.y - 38 };
      S.smith = { x: P0.x + 62, y: P0.y - 38 };
      pl('stall', -62, -40, { act: 'shop', c: D.st.roofC });
      pl('anvil', 62, -40, { act: 'smith' });
      pl('board', 0, -56, { act: 'board' });
      pl('lamp', -34, 40, { light: 58, r: 3 });
      pl('lamp', 34, 40, { light: 58, r: 3 });
      pl('lamp', -96, 0, { light: 58, r: 3 });
      pl('lamp', 96, 0, { light: 58, r: 3 });
      pl('dummy', 88, 40, { act: 'dummy', r: 6 });
      pl('barrel', -84, -34, {});
      pl('crate', -90, -26, {});
      pl('barrel', 80, -46, {});
    }
    const mk = (k, p, o) => addProp(z, Object.assign({ k, x: p.x, y: p.y, isl: id, id: id + '.' + k + ((o && o.i) || '') }, o));
    if (!D.small) {
      mk('cave', { x: S.cave.x, y: S.cave.y - 8 }, { act: 'cave', r: 14, c: rgb(D.rock) });
      mk('chest', { x: S.hide.x, y: S.hide.y }, { act: 'chest', r: 7, tier: 2 });
      info.camps.forEach((c, i2) => {
        mk('fire', c, { r: 5, light: 70, i: i2 });
        mk('chest', { x: c.x + 26, y: c.y - 14 }, { act: 'chest', r: 7, tier: 1, i: 'c' + i2 });
      });
    } else mk('chest', { x: S.arena.x + 30, y: S.arena.y - 40 }, { act: 'chest', r: 7, tier: 3 });
    // dig marks, one verse stone, arena pillars
    for (let q = 0; q < 3; q++)
      for (let tr = 0; tr < 40; tr++) {
        const a = rr() * TAU,
          d = rr.r(0.3, 0.85) * r,
          x = Math.round(cx + Math.cos(a) * d),
          y = Math.round(cy + Math.sin(a) * d),
          k = at(x, y);
        if ((z.t[k] === T.GND || z.t[k] === T.SAND) && !res.has(k)) {
          info.digs.push(mk('dig', { x: x * TS + 8, y: y * TS + 8 }, { act: 'dig', hidden: 1, i: q }));
          res.add(k);
          break;
        }
      }
    if (i < 12)
      for (let tr = 0; tr < 80; tr++) {
        const a = rr() * TAU,
          d = rr.r(0.45, 0.88) * r,
          x = Math.round(cx + Math.cos(a) * d),
          y = Math.round(cy + Math.sin(a) * d),
          k = at(x, y);
        if (z.t[k] === T.GND && !res.has(k)) {
          S.verse = { x: x * TS + 8, y: y * TS + 8 };
          mk('tablet', S.verse, { act: 'verse', v: i, r: 9, light: 40 });
          for (let j = -1; j <= 1; j++) for (let q = -1; q <= 1; q++) res.add(at(x + q, y + j));
          break;
        }
      }
    for (let q = 0; q < 8; q++) {
      const a = (q / 8) * TAU + 0.2,
        R2 = D.small ? 86 : 132;
      mk('pillar', { x: S.arena.x + Math.cos(a) * R2, y: S.arena.y + Math.sin(a) * R2 * 0.82 }, { r: 8, c: rgb(D.rock), v: q % 3, brk: 1, i: q });
    }
    if (id === 'toll') mk('bellp', { x: S.arena.x, y: S.arena.y - 92 }, { r: 22, light: 120 });
    if (D.trainer) S.trainer = { x: S.town.x, y: S.town.y };
    if (D.wrecks)
      for (let q = 0; q < 11; q++) {
        const a = (q / 11) * TAU;
        mk('wreck', { x: cx * TS + Math.cos(a) * r * 11, y: cy * TS + Math.sin(a) * r * 9 }, { r: 16, i: q });
      }
    // plants
    const den = D.small ? 0.05 : 0.085;
    for (let y = cy - r; y <= cy + r; y++)
      for (let x = cx - r; x <= cx + r; x++) {
        const k = at(x, y);
        if (z.is[k] !== num || res.has(k)) continue;
        const q = rr(),
          th = den * (1 + nz(N3, x * 6, y * 6 + 40) * 1.4);
        if (z.t[k] === T.GND && q < th)
          addProp(z, {
            k: 'tree',
            tt: rr.pick(D.trees),
            v: rr.i(-1, 1),
            c: rgb(D.tc),
            x: x * TS + rr.i(2, 14),
            y: y * TS + rr.i(4, 15),
            r: 5,
            isl: id,
          });
        else if (z.t[k] === T.GND && q > 0.987) addProp(z, { k: 'rock', c: rgb(D.rock), x: x * TS + 8, y: y * TS + 10, r: 9, isl: id });
        else if (z.t[k] === T.SAND && q < 0.03)
          addProp(z, {
            k: q < 0.012 ? 'bones' : D.trees.includes('palm') ? 'tree' : 'rock',
            tt: 'palm',
            v: 0,
            c: q < 0.012 || D.trees.includes('palm') ? rgb(D.tc) : rgb(D.rock),
            x: x * TS + 8,
            y: y * TS + 10,
            r: q < 0.012 ? 0 : 5,
            isl: id,
          });
      }
  });
  WORLD = z;
  return z;
}

/* ---------- instanced places ---------- */
/** Carve a cave: rooms joined by tunnels, guard camp at the end. */
function genCave(id, seed, D, deep) {
  const r = RNG(seed),
    z = mkZone('cave:' + id, 72, 54, 'cave', T.WALL),
    rooms = [];
  z.pal = {
    0: { g1: shade(D.rock, -0.25), g2: shade(D.rock, -0.32), sand: shade(D.rock, -0.1), path: shade(D.rock, -0.1), rock: shade(D.rock, -0.45), id },
  };
  z.isle = id;
  const n = 7;
  for (let i = 0; i < n; i++)
    rooms.push({ x: 9 + i * 9 + r.i(-1, 1), y: i === 0 ? 27 : clamp(rooms[i - 1].y + r.i(-14, 14), 10, 44), r: i === n - 1 ? 7 : r.i(4, 6) });
  const dig = (x, y, q) => {
    for (let j = -q; j <= q; j++)
      for (let i = -q; i <= q; i++)
        if (hypot(i, j) <= q + 0.3) {
          const a = clamp(x + i, 2, 69),
            b = clamp(y + j, 2, 51);
          z.t[b * 72 + a] = T.FLOOR;
        }
  };
  rooms.forEach((a, i) => {
    dig(a.x, a.y, a.r);
    if (i) {
      const p = rooms[i - 1],
        m = 30;
      for (let k = 0; k <= m; k++) dig(Math.round(lerp(p.x, a.x, k / m)), Math.round(lerp(p.y, a.y, Math.pow(k / m, 1.6))), 1.6 | 0 || 1);
    }
  });
  const side = rooms[r.i(2, 4)],
    sy = side.y > 27 ? side.y - 13 : side.y + 13;
  for (let k = 0; k <= 13; k++) dig(side.x, Math.round(lerp(side.y, clamp(sy, 7, 47), k / 13)), 1);
  dig(side.x, clamp(sy, 7, 47), 3);
  const at = q => ({ x: q.x * TS + 8, y: q.y * TS + 8 });
  z.spawn = at(rooms[0]);
  z.rooms = rooms.map(at);
  z.lvl = D.lvl + 2;
  z.foes = deep || D.foes;
  addProp(z, { k: 'cave', act: 'exit', x: z.spawn.x - 26, y: z.spawn.y - 34, r: 12, c: rgb(D.rock), light: 90 });
  const E = at(rooms[n - 1]);
  addProp(z, { k: 'chest', act: 'chest', id: id + '.cave', x: E.x + 50, y: E.y, r: 7, tier: 3, isl: id });
  addProp(z, { k: 'chest', act: 'chest', id: id + '.side', x: side.x * TS + 8, y: clamp(sy, 7, 47) * TS, r: 7, tier: 2, isl: id });
  for (const q of rooms.slice(1)) {
    const p = at(q);
    addProp(z, { k: r.chance(0.5) ? 'fire' : 'lamp', x: p.x + r.i(-30, 30), y: p.y - q.r * 9, r: 4, light: 78 });
    for (let i = 0; i < 2; i++)
      addProp(z, { k: 'tree', tt: 'crystal', c: rgb(D.tc), v: 0, x: p.x + r.i(-50, 50), y: p.y + r.i(-30, 40), r: 6, light: 26 });
  }
  z.end = E;
  return z;
}
/** Reef dive: sunken ship, ruins and drowned treasure. Everything here swims. */
function genReef(id, seed, lvl) {
  const r = RNG(seed),
    z = mkZone('reef:' + id, 84, 58, 'reef', T.CORAL);
  z.pal = { 0: { g1: 0x2f6f8a, g2: 0x2a6580, sand: 0xbfae86, path: 0x8fa39a, rock: 0x1f4a63, id: null } };
  z.isle = id;
  z.lvl = lvl;
  for (let y = 3; y < 55; y++)
    for (let x = 3; x < 81; x++)
      z.t[y * 84 + x] =
        nz(N3, x * 9 + (seed % 200), y * 9) > 0.42 && hypot(x - 12, y - 12) > 7 && hypot(x - 62, y - 38) > 12
          ? T.CORAL
          : nz(N1, x * 5, y * 5 + 9) > 0.25
            ? T.SAND
            : T.BED;
  z.spawn = { x: 12 * TS, y: 12 * TS };
  addProp(z, { k: 'lamp', act: 'exit', x: z.spawn.x - 20, y: z.spawn.y - 14, r: 0, light: 110, rope: 1 });
  const E = { x: 62 * TS, y: 38 * TS };
  z.end = E;
  addProp(z, { k: 'wreck', x: E.x, y: E.y - 30, r: 22 });
  for (let i = 0; i < 7; i++)
    addProp(z, { k: 'pillar', c: 0x8fb0a8, v: i % 3, x: E.x + Math.cos((i / 7) * TAU) * 120, y: E.y + Math.sin((i / 7) * TAU) * 90, r: 8 });
  addProp(z, { k: 'chest', act: 'chest', id: 'reef.' + id, x: E.x + 40, y: E.y + 10, r: 7, tier: 3, deep: 1 });
  z.rooms = [];
  for (let i = 0; i < 8; i++) {
    const x = r.i(18, 76),
      y = r.i(8, 50);
    if (z.t[y * 84 + x] === T.CORAL) continue;
    z.rooms.push({ x: x * TS, y: y * TS });
    if (i < 3) addProp(z, { k: 'chest', act: 'chest', id: 'reef.' + id + i, x: x * TS + 20, y: y * TS, r: 7, tier: 1, deep: 1 });
  }
  for (let i = 0; i < 90; i++) {
    const x = r.i(4, 79),
      y = r.i(4, 53);
    if (z.t[y * 84 + x] !== T.CORAL)
      addProp(z, {
        k: r.chance(0.6) ? 'weed' : 'tree',
        tt: 'coral',
        c: rgb(r.pick(['#e4728a', '#f2a65a', '#b07ad9'])),
        v: r.i(0, 3),
        x: x * TS,
        y: y * TS,
        r: 0,
      });
  }
  z.foes = lvl > 14 ? ['shark', 'jelly', 'drowned'] : ['jelly', 'shark'];
  return z;
}
/** Enemy ship's deck for boarding actions. */
function genDeck(big) {
  const w = big ? 46 : 34,
    h = 22,
    z = mkZone('deck', w, h, 'deck', T.VOID),
    cy = 11,
    H = big ? 6 : 5;
  z.pal = { 0: { g1: 0xa67c52, g2: 0x9a7048, sand: 0xc09468, path: 0xc09468, rock: 0x5a3b28, id: null } };
  for (let x = 3; x < w - 3; x++) {
    const u = (x - 3) / (w - 7),
      hh = u > 0.75 ? Math.round(H * Math.sqrt(1 - Math.pow((u - 0.75) / 0.3, 2))) : H;
    for (let y = cy - hh; y <= cy + hh; y++) z.t[y * w + x] = Math.abs(y - cy) === hh || x === 3 ? T.RAIL : T.FLOOR;
  }
  z.spawn = { x: 6 * TS, y: cy * TS + 8 };
  z.end = { x: (w - 12) * TS, y: cy * TS + 8 };
  for (const u of big ? [0.3, 0.6] : [0.45]) addProp(z, { k: 'mast', x: w * u * TS, y: cy * TS, r: 8 });
  for (let i = 0; i < 6; i++)
    addProp(z, { k: i % 2 ? 'barrel' : 'crate', x: (8 + i * 3.6) * TS, y: (cy + (i % 2 ? -1 : 1) * (H - 1.6)) * TS, r: 8, brk: 1 });
  addProp(z, { k: 'lamp', x: w * 0.3 * TS, y: (cy - H + 1.4) * TS, r: 3, light: 80 });
  addProp(z, { k: 'lamp', x: w * 0.7 * TS, y: (cy - H + 1.4) * TS, r: 3, light: 80 });
  return z;
}

/* ---------- terrain painting ---------- */
const packC = c => 0xff000000 | ((c & 255) << 16) | (c & 0xff00) | ((c >> 16) & 255);
const WATER = { deep: 0x1d5a86, deep2: 0x1a5079, sh: 0x3b9fb5, sh2: 0x48b0bf, foam: 0xe4f6f2 };
/** Paint one 128px chunk pixel by pixel; cached until evicted. */
function paintChunk(z, cx, cy) {
  const c = mkCanvas(CH, CH),
    g = c.getContext('2d'),
    im = g.createImageData(CH, CH),
    D = new Uint32Array(im.data.buffer),
    X0 = cx * CH,
    Y0 = cy * CH,
    W = z.kind === 'world',
    deflt = z.pal[0] || z.pal[1],
    reef = z.kind === 'reef';
  for (let j = 0; j < CH; j++)
    for (let i = 0; i < CH; i++) {
      const x = X0 + i,
        y = Y0 + j,
        t = typeAt(z, x, y),
        p = W ? z.pal[islAt(z, x, y)] || deflt : deflt,
        n = nz(N3, x >> 1, y >> 1),
        h = hash2(x, y);
      let k;
      switch (t) {
        case T.DEEP: {
          const v = n + nz(N1, x, y) * 0.3;
          k = v > 0.25 ? WATER.deep2 : v < -0.4 ? 0x20618e : WATER.deep;
          break;
        }
        case T.SHAL: {
          const l = (a, b) => {
            const q = typeAt(z, x + a, y + b);
            return q > 1 && q !== T.DOCK;
          };
          k =
            l(0, -3) || l(3, 0) || l(-3, 0) || l(0, 2)
              ? WATER.foam
              : typeAt(z, x, y - 9) === T.DEEP || typeAt(z, x, y + 9) === T.DEEP || typeAt(z, x + 9, y) === T.DEEP || typeAt(z, x - 9, y) === T.DEEP
                ? 0x2f86a3
                : n > 0
                  ? WATER.sh2
                  : WATER.sh;
          if (p.id === 'lanternfen') k = mixC(k, 0x3f5f4a, 0.45);
          break;
        }
        case T.SAND:
          k = h > 0.96 ? shade(p.sand, -0.14) : h < 0.02 ? shade(p.sand, 0.3) : n > 0.2 ? shade(p.sand, 0.06) : p.sand;
          if (!reef && typeAt(z, x, y + 3) === T.SHAL) k = shade(p.sand, -0.16);
          break;
        case T.GND: {
          const v = n + (h - 0.5) * 0.16;
          k = v > 0.05 ? p.g1 : p.g2;
          if (h > 0.985) k = shade(k, 0.2);
          else if ((x * 7 + y * 13) % 31 === 0 && h > 0.4) k = shade(k, -0.16);
          else if (h < 0.0016) k = [0xf6e7a0, 0xf3a6b8, 0xffffff][(x + y) % 3];
          if (typeAt(z, x, y - 5) === T.ROCK) k = shade(k, -0.3);
          break;
        }
        case T.PATH:
          k = h > 0.94 ? shade(p.path, -0.14) : h < 0.04 ? shade(p.path, 0.16) : p.path;
          if (typeAt(z, x, y - 2) === T.GND) k = shade(p.path, -0.22);
          break;
        case T.PLAZA: {
          const r = (y >> 3) & 1,
            bx = (x + r * 6) % 12,
            by = y & 7;
          k = bx === 0 || by === 0 ? shade(p.path, -0.2) : hash2(((x + r * 6) / 12) | 0, y >> 3) > 0.6 ? shade(p.path, 0.14) : shade(p.path, 0.04);
          break;
        }
        case T.ROCK: {
          const f = typeAt(z, x, y + 13) !== T.ROCK;
          if (f)
            k =
              typeAt(z, x, y + 12) === T.ROCK && typeAt(z, x, y + 13) !== T.ROCK
                ? shade(p.rock, 0.35)
                : shade(p.rock, -0.25 - ((x + ((nz(N1, x, y) * 4) | 0)) % 9 < 2 ? 0.18 : 0));
          else k = n > 0 ? shade(p.rock, 0.12) : shade(p.rock, 0.04);
          if (h > 0.97) k = shade(k, 0.15);
          break;
        }
        case T.DOCK: {
          const v = (y >> 2) % 2;
          k = (y & 3) === 0 ? 0x5f4432 : (x & 31) === 0 ? 0x6b4f3a : v ? 0xa57d55 : 0xb08860;
          if (typeAt(z, x, y + 2) !== T.DOCK) k = 0x4a3428;
          break;
        }
        case T.FLOOR:
          if (z.kind === 'deck') {
            k = (y & 7) === 0 ? 0x7c5a3c : (x + ((y >> 3) % 3) * 21) % 64 === 0 ? 0x7c5a3c : h > 0.95 ? 0x9a7048 : 0xb98d60;
          } else {
            k = n > 0.1 ? p.g1 : p.g2;
            if (h > 0.97) k = shade(k, 0.14);
            if (typeAt(z, x, y - 6) === T.WALL) k = shade(k, -0.35);
          }
          break;
        case T.WALL: {
          const f = typeAt(z, x, y + 15) !== T.WALL;
          k = f ? shade(p.rock, (y + ((nz(N1, x, y) * 6) | 0)) % 9 < 2 ? -0.1 : 0.1) : shade(p.rock, -0.55);
          break;
        }
        case T.LAVA: {
          const v = nz(N1, x, y) + n * 0.5;
          k = v > 0.3 ? 0xffd166 : v > -0.1 ? 0xff7b2e : 0xc93a22;
          if (typeAt(z, x, y - 3) !== T.LAVA) k = 0x5a2226;
          break;
        }
        case T.ICE:
          k = (x + y * 2) % 37 < 2 && n > -0.2 ? 0xffffff : n > 0.1 ? 0xb8def0 : 0xa8d2e8;
          break;
        case T.BED:
          k = h > 0.97 ? 0x3f86a0 : n > 0.1 ? p.g1 : p.g2;
          if (typeAt(z, x, y - 6) === T.CORAL) k = shade(k, -0.3);
          break;
        case T.CORAL: {
          const f = typeAt(z, x, y + 12) !== T.CORAL;
          k = f ? (h > 0.9 ? 0x4f8fa8 : shade(p.rock, 0.12)) : shade(p.rock, n > 0 ? -0.2 : -0.3);
          break;
        }
        case T.RAIL:
          k = (y & 15) < 4 || (x & 7) === 0 ? 0x4a2f20 : 0x7a4f34;
          break;
        default: {
          const v = nz(N3, x >> 1, y >> 1);
          k = v > 0.1 ? 0x17486e : 0x1a5079;
        }
      }
      D[j * CH + i] = packC(k);
    }
  g.putImageData(im, 0, 0);
  return c;
}
let chunkBudget = 0;
/** Draw visible ground; new chunks are budgeted per frame so scrolling stays smooth. */
function drawGround(g, z, x0, y0, w, h) {
  chunkBudget = z.warm ? 2 : 999;
  z.warm = true;
  const drawn = [];
  for (let cy = Math.floor(y0 / CH); cy <= (y0 + h) / CH; cy++)
    for (let cx = Math.floor(x0 / CH); cx <= (x0 + w) / CH; cx++) {
      const k = cx + cy * 1000;
      let c = z.chunks.get(k);
      if (!c) {
        if (chunkBudget-- <= 0) {
          g.fillStyle = z.kind === 'world' ? css(WATER.deep) : '#1b1330';
          g.fillRect(cx * CH - x0, cy * CH - y0, CH, CH);
          continue;
        }
        c = paintChunk(z, cx, cy);
        if (z.chunks.size > 130) {
          const f = z.chunks.keys().next().value;
          z.chunks.delete(f);
        }
      } else z.chunks.delete(k);
      z.chunks.set(k, c);
      g.drawImage(c, cx * CH - x0, cy * CH - y0);
    }
}
/** Moving glints and shoreline shimmer. */
function drawWaterFx(g, z, x0, y0, w, h, t, rough) {
  const wind = G ? G.wind : 0;
  for (let ty = Math.floor(y0 / 16); ty <= (y0 + h) / 16; ty++)
    for (let tx = Math.floor(x0 / 16); tx <= (x0 + w) / 16; tx++) {
      const q = hash2(tx, ty);
      if (q > 0.3 + rough * 0.3) continue;
      const k = z.t[ty * z.w + tx];
      if (k > 1 || tx < 0 || ty < 0 || tx >= z.w) {
        if (k !== T.LAVA || q > 0.16) continue;
      }
      const ph = (t * (0.35 + q) + q * 40) % 1,
        a = Math.sin(ph * Math.PI),
        dx = Math.cos(wind) * ph * 7,
        x = tx * 16 - x0 + ((q * 50) % 12) + dx,
        y = ty * 16 - y0 + ((q * 170) % 12);
      g.globalAlpha = a * (k === 1 ? 0.7 : 0.42);
      g.fillStyle = k === T.LAVA ? '#ffe9a0' : k === 1 ? '#d8f6f2' : '#7fc4dc';
      const L = 3 + (((q * 30) | 0) % 5) + rough * 4;
      g.fillRect(x | 0, y | 0, L, 1);
      if (rough > 0.4 && q < 0.1) {
        g.fillStyle = '#e4f6f2';
        g.fillRect((x | 0) + 2, (y | 0) - 1, L * 0.6, 1);
      }
    }
  g.globalAlpha = 1;
}
/** Sprite for a prop, honouring raid damage on houses. */
function propSprite(p) {
  if (p.k === 'house')
    return houseSprite(ISLES[p.isl].st, p.w, p.seed, G ? clamp(Math.ceil((G.isl[p.isl].dmg || 0) * 2.4 - (p.seed % 3) * 0.4), 0, 2) : 0);
  if (p.k === 'tree') return prop('t' + p.tt + p.v + '|' + p.c, () => TREE[p.tt](p.v, p.c));
  if (p.k === 'mast')
    return prop('mast', () => {
      P.limb(FX, FY, FX, FY - 92, 8, 5, 0x6b4a33);
      P.limb(FX - 40, FY - 70, FX + 40, FY - 70, 4, 4, 0x5a3b28);
      for (let i = 0; i < 16; i++) P.limb(FX - 38, FY - 68 + i, FX + 38, FY - 68 + i, 1, 1, i % 6 ? 0xf0e6cc : 0xd9cba8);
    });
  if (p.k === 'dig') return prop('dig', PROP.mound);
  if (p.k === 'chest' && G && G.done[p.id]) return prop('chestO', PROP.chestO);
  return prop(p.k + '|' + (p.v || 0) + '|' + (p.c || 0), () => (PROP[p.k] || PROP.rock)(p.v || 0, p.c === undefined ? 0x7d7f8c : rgb(p.c)));
}
