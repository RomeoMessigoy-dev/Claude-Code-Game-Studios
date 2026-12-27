/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake world: seeded islands on one seamless sea, plus caves, reefs and ship decks. */
'use strict';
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
  BLD: 16, // under a building
  FIELD: 17,
  TILE: 18, // laid paving, each island with its own pattern
  STEP: 19,
};
const RIGID = [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1];
const BLOCK = [0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0];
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

/** What there is underfoot. A floe laid over the sea (`z.over(x, y)`, undefined where there is none of it) counts before the map does. */
function typeAt(z, x, y) {
  if (z.over) {
    const o = z.over(x, y);
    if (o !== undefined) return o;
  }
  return tileAt(z, x, y);
}
/** Tile type of the map at a pixel. Natural tiles get wobbled edges; collision uses this too, so what you see is what blocks you. */
function tileAt(z, x, y) {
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
    sol: new Map(),
    pal: null,
  };
}
function addProp(z, p) {
  p.r = p.r || 0;
  z.props.push(p);
  if (z.sol.size) {
    z.sol.clear();
    z.nav = null;
  }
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

/** The solid things that touch a tile, gathered the first time somebody asks. */
function solidsAt(z, tx, ty) {
  const k = ty * z.w + tx;
  let a = z.sol.get(k);
  if (a === undefined) {
    const x0 = tx * TS,
      y0 = ty * TS;
    a = null;
    propsIn(z, x0 - 90, y0 - 24, x0 + 106, y0 + 60, p => {
      if (!p.r) return;
      const w = p.hw || p.r,
        up = p.hw ? p.dep || 15 : p.r / 1.4,
        dn = p.hw ? 2 : up;
      if (p.x + w > x0 && p.x - w < x0 + TS && p.y + dn > y0 && p.y - up < y0 + TS) (a || (a = [])).push(p);
    });
    z.sol.set(k, a);
  }
  return a;
}
/** Can something of radius r stand here? `mode`: walk (no deep water), swim (deep allowed), ship (water only), fly. */
function solid(z, x, y, mode) {
  const t = typeAt(z, x, y);
  if (mode === 'fly') return t === T.VOID || t === T.WALL;
  if (mode === 'ship') return !(t === T.DEEP || t === T.SHAL) || (t === T.SHAL && typeAt(z, x + 14, y) > 1 && typeAt(z, x - 14, y) > 1);
  if (BLOCK[t]) return true;
  // water that is shut for the moment: too thick to swim in, and too thin to walk on
  if (z.shut && t <= T.SHAL && x > z.shut[0] && x < z.shut[2] && y > z.shut[1] && y < z.shut[3]) return true;
  if ((mode === 'walk' && t === T.DEEP) || (mode === 'dry' && t <= 1)) return true;
  const a = solidsAt(z, x >> 4, y >> 4);
  if (a)
    for (const p of a) {
      if (p.gone) continue;
      if (p.hw) {
        if (Math.abs(x - p.x) < p.hw && y > p.y - (p.dep || 15) && y < p.y + 2) return true;
      } else if (hypot(x - p.x, (y - p.y) * 1.4) < p.r) return true;
    }
  return false;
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
/** Smallest first. */
class Heap {
  constructor() {
    this.a = [];
  }
  push(c, k) {
    const a = this.a;
    let i = a.push(null) - 1;
    while (i) {
      const p = (i - 1) >> 1;
      if (a[p][0] <= c) break;
      a[i] = a[p];
      i = p;
    }
    a[i] = [c, k];
  }
  pop() {
    const a = this.a,
      r = a[0],
      v = a.pop();
    if (a.length) {
      let i = 0;
      for (;;) {
        let c = i * 2 + 1;
        if (c >= a.length) break;
        if (c + 1 < a.length && a[c + 1][0] < a[c][0]) c++;
        if (a[c][0] >= v[0]) break;
        a[i] = a[c];
        i = c;
      }
      a[i] = v;
    }
    return r && r[1];
  }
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
    heap = new Heap();
  heap.push(0, S);
  let n = 0;
  while (heap.a.length && n++ < max) {
    const k = heap.pop();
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
        heap.push(nc + hypot(x + i - gx, y + j - gy), q);
      }
  }
  return null;
}

/* ---------- islands ---------- */
let WORLD = null;
/** Build the whole archipelago for a seed. Same seed, same world. */
function genWorld(seed) {
  const it = raising(seed);
  for (;;) {
    const r = it.next();
    if (r.done) return r.value;
  }
}
/** The same, one island at a time, for a screen that wants to go on moving meanwhile. */
function* raising(seed) {
  const z = mkZone('world', WW, WH, 'world', T.DEEP),
    R = RNG(seed);
  z.info = {};
  z.pal = {};
  const raise = (id, i) => {
    const D = ISLES[id],
      cx = Math.round(D.x * WW + R.r(-9, 9)),
      cy = Math.round(D.y * WH + R.r(-9, 9)),
      r = D.r,
      rr = RNG(seed ^ strHash(id)),
      num = i + 1,
      plan = TOWNS.PLAN[id],
      info = (z.info[id] = { id, num, cx: cx * TS, cy: cy * TS, r: r * TS, houses: [], blds: [], beasts: [], spots: { rooms: {}, work: {} }, camps: [], digs: [] });
    z.pal[num] = { g1: rgb(D.g[0]), g2: rgb(D.g[1]), sand: rgb(D.sand), path: rgb(D.path), rock: rgb(D.rock), roof: rgb(D.st.roofC), tile: D.tile, id };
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
    const dir = (plan && plan.dir) || [0, 1],
      per = [-dir[1], dir[0]],
      sg = rr.chance(0.5) ? 1 : -1,
      f = (a, b) => ({
        x: Math.round(cx + dir[0] * a * r + per[0] * b * r * sg),
        y: Math.round(cy + dir[1] * a * r * 0.9 + per[1] * b * r * sg * 0.9),
      });
    const town = f(0.36, 0),
      arena = D.small ? f(-0.3, 0) : f(-0.52, 0.16),
      cave = f(-0.12, 0.7),
      c1 = f(-0.26, -0.64),
      c2 = f(-0.64, -0.42),
      hide = f(0.1, -0.8),
      look = f(-0.78, 0.3);
    // a ragged coast can leave a chosen place in the sea: walk it back toward the middle until it is dry
    const dry = (x, y) => {
      let c = 0;
      for (let j = -2; j <= 2; j++) for (let i2 = -2; i2 <= 2; i2++) if (z.t[at(x + i2, y + j)] > T.SHAL) c++;
      return c;
    };
    for (const q of [cave, c1, c2, hide, look])
      for (let n = 0; n < 24 && dry(q.x, q.y) < 21; n++) {
        q.x += Math.sign(cx - q.x);
        q.y += Math.sign(cy - q.y);
      }
    info.dir = dir;
    // the landmark stands wherever there is most room for it: well clear of the town, the captain and the camps
    if (WILD.LAND[id]) {
      let best = -1e9;
      for (let y = cy - r; y <= cy + r; y++)
        for (let x = cx - r; x <= cx + r; x++) {
          const a = (x - town.x) * dir[0] + (y - town.y) * dir[1],
            b = Math.abs((x - town.x) * per[0] + (y - town.y) * per[1]);
          if (a > 0 && b < 20) continue;
          let d = Math.min(Math.max(Math.abs(x - town.x) - 23, Math.abs(y - town.y) - 18), hypot(x - arena.x, (y - arena.y) * 1.1) - 11, 9);
          for (const q of [cave, c1, c2, hide]) d = Math.min(d, hypot(x - q.x, y - q.y) - 6);
          d -= hypot(x - cx, y - cy) * 0.04;
          if (d <= best) continue;
          let wet = 0;
          for (let j = -5; j <= 4; j++) for (let i2 = -5; i2 <= 5; i2++) if (z.t[at(x + i2, y + j)] <= T.SHAL) wet++;
          d -= wet * 0.5;
          if (d > best) {
            best = d;
            look.x = x;
            look.y = y;
          }
        }
    }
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
    /** Wear a road between two places: along streets where there are any, over open ground where there are not, through rock if it must. */
    const road = (a, b, w, faint) => {
      const n0 = WW * WH,
        cost = t => (t === T.PATH || t === T.PLAZA || t === T.TILE || t === T.STEP || t === T.DOCK ? 0.55 : t === T.GND ? 1 : t === T.SAND ? 1.3 : t === T.ICE ? 1.6 : t === T.ROCK ? 4 : t === T.SHAL ? 5 : t === T.LAVA ? 9 : 0),
        S0 = at(a.x, a.y),
        E0 = at(b.x, b.y),
        g = new Map([[S0, 0]]),
        from = new Map(),
        done = new Set(),
        heap = new Heap();
      heap.push(0, S0);
      let k;
      while ((k = heap.pop()) !== undefined && k !== E0) {
        if (done.has(k)) continue;
        done.add(k);
        const x = k % WW,
          y = (k / WW) | 0,
          c0 = g.get(k);
        for (let j = -1; j <= 1; j++)
          for (let i2 = -1; i2 <= 1; i2++) {
            if (!i2 && !j) continue;
            const q = k + j * WW + i2;
            if (q < 0 || q >= n0) continue;
            const c = cost(z.t[q]);
            if (!c || (i2 && j && (!cost(z.t[k + i2]) || !cost(z.t[k + j * WW])))) continue;
            const v = c0 + (i2 && j ? 1.41 : 1) * (c + (c === 1 ? 0.35 + nz(N1, (x + i2) * 9 + o1, (y + j) * 9 + o2) * 0.7 : 0));
            if (g.has(q) && g.get(q) <= v) continue;
            g.set(q, v);
            from.set(q, k);
            heap.push(v + hypot(x + i2 - b.x, y + j - b.y) * 0.55, q);
          }
      }
      if (k !== E0) return;
      const R0 = Math.ceil(w),
        line = [];
      for (; k !== undefined; k = from.get(k)) line.push([k, z.t[k]]);
      for (const [c, on] of line)
        for (let j = -R0; j <= R0; j++)
          for (let i2 = -R0; i2 <= R0; i2++) {
            if (hypot(i2, j) > w) continue;
            const q = c + j * WW + i2,
              t = z.t[q];
            if (t === T.GND || t === T.SAND || t === T.ROCK || t === T.ICE) z.t[q] = faint ? T.GND : T.PATH;
            else if ((t === T.SHAL || t === T.LAVA) && (on === T.SHAL || on === T.LAVA)) z.t[q] = T.DOCK;
            else continue;
            z.is[q] = num;
            res.add(q);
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
    const S = info.spots,
      px = p => ({ x: p.x * TS + 8, y: p.y * TS + 8 });
    S.town = px(town);
    S.arena = px(arena);
    S.cave = px(cave);
    S.hide = px(hide);
    S.look = px(look);
    info.camps = [px(c1), px(c2)];
    paint(arena.x, arena.y, D.small ? 7 : 11, T.GND, 1.2);
    paint(arena.x, arena.y, D.small ? 6 : 9, T.PLAZA, 1.25);
    if (!D.small) for (const c of [cave, c1, c2, hide]) paint(c.x, c.y, 4, T.GND);
    if (WILD.LAND[id]) paint(look.x, look.y, 5, T.GND);
    if (D.small) lane(town, arena, 1, T.PATH);
    if (plan) TOWNS.lay(z, info, { id, num, town, res, at, rr });
    if (!D.small) {
      // roads find their own way out of town, round whatever has been built there
      road(town, arena, 1.5);
      road(town, cave, 1);
      road(town, c1, 1);
      road(c1, c2, 1);
      road(c1, hide, 1, 1);
      // a narrow trail from whichever of them is nearest, for people who follow narrow trails
      const from = [c1, c2, cave, arena, town].sort((a, b) => hypot(a.x - look.x, a.y - look.y) - hypot(b.x - look.x, b.y - look.y))[0];
      road(from, look, 0.6);
    } else for (const c of [c1, c2]) (paint(c.x, c.y, 3, T.GND), road(town, c, 1, 1));
    if (!S.dock) {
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
      S.dock = px({ x: end.x - dir[0] * 2, y: end.y - dir[1] * 2 });
      S.ship = px({ x: end.x + dir[0] * 4, y: end.y + dir[1] * 4 });
    }
    // ground that was pushed out into deep water gets a shallow edge, so the sea breaks on it like anywhere else
    const edge = [];
    for (let y = cy - r - 14; y <= cy + r + 14; y++)
      for (let x = cx - r - 14; x <= cx + r + 14; x++) {
        const k = at(x, y);
        if (z.t[k] !== T.DEEP) continue;
        let land = 0;
        for (let j = -1; j <= 1; j++)
          for (let i2 = -1; i2 <= 1; i2++) {
            const t = z.t[at(x + i2, y + j)];
            if (t === T.GND || t === T.SAND || t === T.ROCK) land = 1;
          }
        if (land) edge.push(k);
      }
    for (const k of edge) {
      z.t[k] = T.SHAL;
      z.is[k] = num;
    }
    const mk = (k, p, o) => addProp(z, Object.assign({ k, x: p.x, y: p.y, isl: id, id: id + '.' + k + ((o && o.i) || '') }, o));
    if (!D.small) {
      mk('cave', { x: S.cave.x, y: S.cave.y - 8 }, Object.assign(WILD.base('cave'), { act: 'cave', r: 1, c: rgb(D.rock) }));
      mk('chest', { x: S.hide.x, y: S.hide.y }, { act: 'chest', r: 7, tier: 2 });
      WILD.hideout(z, S.hide, { isl: id });
      info.camps.forEach((c, i2) => {
        mk('fire', c, Object.assign(WILD.base('fire'), { i: i2 }));
        mk('chest', { x: c.x + 27 * WILD.side(c), y: c.y - 16 }, { act: 'chest', r: 7, tier: 1, i: 'c' + i2 });
        WILD.camp(z, c, { isl: id, fac: D.foes.includes('clerk') ? 'ledger' : D.foes.includes('chorister') ? 'choir' : 'pirate' });
      });
      if (WILD.LAND[id]) addProp(z, Object.assign(WILD.landmark(id), S.look));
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
    if (S.work.merchant) S.shop = S.work.merchant;
    if (S.work.smith) S.smith = S.work.smith;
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
        if (z.t[k] === T.GND && q < th && res.add(k))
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
        else if (z.t[k] === T.GND && q > 0.987 && res.add(k)) addProp(z, { k: 'rock', c: rgb(D.rock), x: x * TS + 8, y: y * TS + 10, r: 9, isl: id });
        else if (z.t[k] === T.SAND && q < 0.03 && res.add(k))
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
    WILD.undergrow(z, id, info, seed, (x, y, t) => {
      const k = at(x, y);
      return z.is[k] === num && z.t[k] === (t || T.GND) && !res.has(k);
    });
  };
  for (let i = 0; i < ISL.length; i++) {
    raise(ISL[i], i);
    yield;
  }
  ALOFT.sow(z, seed);
  SCHOOL.sow(z);
  LAST.sow(z);
  WORLD = z;
  return z;
}

/**
 * Where the sea puts somebody down: open sand at the water's edge, as near the dock as there is room, with a way into town.
 * Worked out from the map alone, so a voyage finds the same place every time it is loaded.
 */
function washSpot(z, id) {
  const S = z.info[id].spots,
    // people who would not be pleased to see you
    rough = [...z.info[id].camps, S.arena, S.cave, S.hide].filter(Boolean),
    num = ISL.indexOf(id) + 1,
    cx = S.dock.x >> 4,
    cy = S.dock.y >> 4,
    good = [];
  for (let y = Math.max(5, cy - 46); y <= Math.min(z.h - 6, cy + 46); y++)
    for (let x = Math.max(5, cx - 46); x <= Math.min(z.w - 6, cx + 46); x++) {
      const k = y * z.w + x;
      if (z.is[k] !== num || z.t[k] !== T.SAND) continue;
      let wet = 9,
        sand = 0;
      for (let j = -4; j <= 4; j++)
        for (let i = -4; i <= 4; i++) {
          const t = z.t[k + j * z.w + i];
          if (t === T.SHAL || t === T.DEEP) wet = Math.min(wet, hypot(i, j));
          else if (t === T.SAND) sand++;
        }
      if (wet > 2.9 || wet < 1.4) continue;
      // a real beach, with an island behind it, and not a sandbar
      let land = 0;
      for (let j = -9; j <= 9; j += 3) for (let i = -9; i <= 9; i += 3) land += z.t[k + clamp(y + j, 0, z.h - 1) * z.w - y * z.w + i] === T.GND ? 1 : 0;
      if (land < 9) continue;
      const X = x * TS + 8,
        Y = y * TS + 8;
      let crowd = 0;
      for (const q of rough) crowd += Math.max(0, 420 - hypot(q.x - X, q.y - Y)) * 0.6;
      // nothing underfoot, and nothing tall between them and whoever is looking
      propsIn(z, X - 230, Y - 75, X + 230, Y + 230, p => {
        const w = p.hw ? p.hw * 1.4 : p.r ? 26 : 8,
          up = p.hw ? p.hw * 2.7 : p.r ? 74 : 8;
        if (Math.abs(p.x - X) < w + 74 && p.y - up < Y + 26 && p.y > Y - 96) crowd += p.hw ? 40 : p.id ? 26 : p.r ? 5 : 0.2;
      });
      // somebody's yard is no place for a wreck
      for (let j = -7; j <= 2; j++)
        for (let i = -6; i <= 6; i += 2) {
          const t = z.t[k + j * z.w + i];
          if (t !== T.SAND && t !== T.GND && t !== T.SHAL && t !== T.DEEP) crowd += 5;
        }
      good.push([hypot(x - cx, y - cy) + crowd - sand * 0.6, X, Y]);
    }
  good.sort((a, b) => a[0] - b[0]);
  for (const g of good.slice(0, 10))
    if (findPath(z, g[1], g[2], S.town.x, S.town.y, 'walk', 9000)) {
      // which way the sea is from there
      let sx = 0,
        sy = 0;
      for (let j = -5; j <= 5; j++)
        for (let i = -5; i <= 5; i++) {
          const t = z.t[((g[2] >> 4) + j) * z.w + (g[1] >> 4) + i];
          if (t === T.SHAL || t === T.DEEP) {
            sx += i;
            sy += j;
          }
        }
      const d = hypot(sx, sy) || 1;
      return { x: g[1], y: g[2], sx: sx / d, sy: sy / d };
    }
  return null;
}
/** What is left of the ship you came on. It stays on that beach for the whole voyage. */
function layWreck(z, id) {
  const w = washSpot(z, id);
  if (!w) return null;
  // the same storm took whatever was growing there
  const gone = [];
  propsIn(z, w.x - 90, w.y - 60, w.x + 90, w.y + 86, p => {
    if (!p.id && !p.act && !p.hw && (p.y < w.y + 14 ? Math.abs(p.x - w.x) < 84 : Math.abs(p.x - w.x) < 52)) gone.push(p);
  });
  for (const p of gone) {
    z.props.splice(z.props.indexOf(p), 1);
    const c = z.grid.get((p.x >> 7) + (p.y >> 7) * 1000);
    c.splice(c.indexOf(p), 1);
  }
  // on the landward side of them, and behind, where it hides nobody
  const side = w.sx > 0.25 ? -1 : 1;
  addProp(z, { k: 'wreck', x: w.x + side * 36, y: w.y - 34, r: 13, isl: id, id: id + '.home', i: 'home' });
  addProp(z, { k: 'barrel', x: w.x + side * 58, y: w.y - 10, r: 5, isl: id, id: id + '.homeb' });
  z.sol.clear();
  z.nav = null;
  return w;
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
  addProp(z, Object.assign(WILD.base('cave'), { act: 'exit', x: z.spawn.x, y: z.spawn.y - rooms[0].r * TS + 20, r: 1, c: rgb(D.rock), light: 120, lz: 24, isl: id }));
  const E = at(rooms[n - 1]);
  addProp(z, { k: 'chest', act: 'chest', id: id + '.cave', x: E.x + 50, y: E.y, r: 7, tier: 3, isl: id });
  addProp(z, { k: 'chest', act: 'chest', id: id + '.side', x: side.x * TS + 8, y: clamp(sy, 7, 47) * TS, r: 7, tier: 2, isl: id });
  for (const q of rooms.slice(1)) {
    const p = at(q);
    addProp(z, Object.assign(WILD.base(r.chance(0.5) ? 'fire' : 'lamp'), { x: p.x + r.i(-30, 30), y: p.y - q.r * 9 }));
    for (let i = 0; i < 2; i++)
      addProp(z, { k: 'tree', tt: 'crystal', c: rgb(D.tc), v: 0, x: p.x + r.i(-50, 50), y: p.y + r.i(-30, 40), r: 6, light: 26 });
  }
  z.end = E;
  WILD.delve(z, rooms, seed, id);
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
  addProp(z, Object.assign(WILD.base('diveline'), { act: 'exit', x: z.spawn.x - 22, y: z.spawn.y - 16 }));
  const E = { x: 62 * TS, y: 38 * TS };
  z.end = E;
  addProp(z, { k: 'wreck', x: E.x, y: E.y - 30, r: 22 });
  for (let i = 0; i < 7; i++)
    addProp(z, { k: 'pillar', c: 0x8fb0a8, v: i % 3, x: E.x + Math.cos((i / 7) * TAU) * 120, y: E.y + Math.sin((i / 7) * TAU) * 90, r: 8 });
  addProp(z, { k: 'chest', act: 'chest', id: 'reef.' + id, x: E.x + 40, y: E.y + 10, r: 7, tier: 3, deep: 1 });
  z.rooms = [];
  // what can be swum to from the rope; the wreck always can, if need be through a channel somebody has cut
  let open;
  const flood = () => {
      open = new Uint8Array(84 * 58);
      const L = [12 * 84 + 12];
      open[L[0]] = 1;
      for (const k of L)
        for (const d of [1, -1, 84, -84])
          if (!open[k + d] && z.t[k + d] !== T.CORAL) {
            open[k + d] = 1;
            L.push(k + d);
          }
    },
    // room for a chest and somebody beside it, and nothing else standing there
    room = (a, b) => [0, 1, -1, 84, -84, 85, -83].every(d => open[b * 84 + a + d]) && z.props.every(p => !p.r || hypot(p.x - a * TS - 8, p.y - b * TS - 8) > p.r + 24);
  flood();
  if (!open[38 * 84 + 62]) {
    for (let k = 0; k <= 60; k++) {
      const x = Math.round(lerp(12, 62, k / 60) + Math.sin(k * 0.21) * 3),
        y = Math.round(lerp(12, 38, k / 60) + Math.sin(k * 0.13) * 4);
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (hypot(i, j) < 2.4 && z.t[(y + j) * 84 + x + i] === T.CORAL) z.t[(y + j) * 84 + x + i] = T.SAND;
    }
    flood();
  }
  /** The nearest place to a tile where a chest can stand and somebody beside it. */
  const beside = (x, y) => {
    for (let n = 0; n < 60; n++)
      for (let j = -n; j <= n; j++)
        for (let i = -n; i <= n; i++) {
          const a = x + i,
            b = y + j;
          if (Math.max(Math.abs(i), Math.abs(j)) === n && a > 4 && a < 79 && b > 4 && b < 52 && room(a, b)) return { x: a * TS + 8, y: b * TS + 8 };
        }
    return { x: z.spawn.x + 60, y: z.spawn.y + 30 };
  };
  for (let i = 0; i < 8; i++) {
    const x = r.i(18, 76),
      y = r.i(8, 50),
      reef = z.t[y * 84 + x] === T.CORAL;
    if (!reef) z.rooms.push({ x: x * TS, y: y * TS });
    // three small chests to every reef, none of them inside the coral
    if (i < 3) addProp(z, Object.assign({ k: 'chest', act: 'chest', id: 'reef.' + id + i, r: 7, tier: 1, deep: 1 }, room(x + 1, y) && room(x + 1, y - 1) ? { x: x * TS + 20, y: y * TS } : beside(x + 1, y)));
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
  const put = (k, x, y, o) => addProp(z, Object.assign(WILD.base(k), { x: x * TS, y: y * TS }, o));
  const masts = big ? [0.3, 0.6] : [0.45];
  for (const u of masts) put('mast', w * u, cy);
  put('hatch', w * (big ? 0.45 : 0.63), cy + 0.6);
  put('helm', 4.9, cy - 1.6);
  // guns run out on both sides, with what goes in them, and between them what has not been put away
  let n = 0;
  for (let x = 9; x < w - 11; x += 4.6) {
    const clear = masts.every(u => Math.abs(x - w * u) > 1.6);
    if (clear) put('deckgun', x, cy - H + 2.1, { v: 1 });
    put('deckgun', x + 0.6, cy + H - 0.2, { v: 0 });
    if (n % 2) put(n % 4 > 2 ? 'barrel' : 'crate', x + 2.9, cy + H - 1.7, { brk: 1 });
    else if (masts.every(u => Math.abs(x + 2.3 - w * u) > 1.6)) put(n % 4 ? 'barrel' : 'shotrack', x + 2.3, cy - H + 2, n % 4 ? { brk: 1 } : null);
    n++;
  }
  put('coil', 6.4, cy + H - 1.6);
  put('coil', w - 7.6, cy + 1.6);
  put('lamp', w * 0.3 + 1.6, cy - H + 1.5);
  put('lamp', w * 0.7, cy - H + 1.5);
  return z;
}
