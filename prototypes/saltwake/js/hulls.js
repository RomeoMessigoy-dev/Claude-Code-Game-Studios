/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake, ships at sea: every hull is a small solid model (planked sides, bulwarks, decks, cabins, guns, masts and
   canvas) turned to one of 32 headings and drawn as pixels. The same class looks like the same ship on the title page,
   in the yard and on the water. Ship space: u forward, v to starboard, z up, all in world units. */
'use strict';
const HULL = (() => {
  const K = 2, // pixels to a unit
    F = 1 / 1.45, // how much a step toward the viewer counts on the screen
    W = 440,
    H = 460,
    OX = 220,
    OY = 300, // the middle of the waterline on the board
    HEADS = 32,
    INK = 0x1b1330,
    DEEP = -1e9;
  const col = new Int32Array(W * H),
    dep = new Float32Array(W * H).fill(DEEP),
    part = new Uint8Array(W * H), // which piece a pixel belongs to, for the ink between pieces
    lay = new Uint8Array(W * H); // 1: hangs or stands in front of people on the deck
  let ca = 1,
    sa = 0,
    id = 1,
    front = 0,
    bx0 = W,
    by0 = H,
    bx1 = -1,
    by1 = -1;

  /* ---------- drawing solids ---------- */
  function begin(dir) {
    for (let y = Math.max(0, by0 - 1); y <= Math.min(H - 1, by1 + 1); y++) dep.fill(DEEP, y * W + Math.max(0, bx0 - 1), y * W + Math.min(W, bx1 + 2));
    bx0 = W;
    by0 = H;
    bx1 = by1 = -1;
    ca = Math.cos(dir);
    sa = Math.sin(dir);
    id = 1;
    front = 0;
  }
  const seen = (x0, y0, x1, y1) => {
    if (x0 < bx0) bx0 = x0;
    if (y0 < by0) by0 = y0;
    if (x1 > bx1) bx1 = x1;
    if (y1 > by1) by1 = y1;
  };
  /** Ship space to the board: x, y, and how near it is to the viewer. */
  const at = ([u, v, z]) => {
    const Y = u * sa + v * ca;
    return [OX + (u * ca - v * sa) * K, OY + (Y * F - z) * K, Y + z * F];
  };
  /** A material: a few base colours, and a pattern that says which one a spot has (-1: nothing there). */
  const mat = (pal, fn) => ({ pal, fn, tones: new Map() });
  const LIGHT = [-0.5, 0.36, 0.79];
  /** Brightness in five steps, as a painter would mix them. */
  const step = l => (l < 0.12 ? -0.4 : l < 0.34 ? -0.24 : l < 0.56 ? -0.1 : l < 0.82 ? 0 : 0.1);
  function tones(m, k) {
    let t = m.tones.get(k);
    if (!t) m.tones.set(k, (t = m.pal.map(c => shade(c, k))));
    return t;
  }
  function tri(a, b, c, ta, tb, tc, m, T, bias) {
    const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))),
      x1 = Math.min(W - 1, Math.ceil(Math.max(a[0], b[0], c[0]))),
      y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))),
      y1 = Math.min(H - 1, Math.ceil(Math.max(a[1], b[1], c[1]))),
      det = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
    if (Math.abs(det) < 1e-6 || x1 < x0 || y1 < y0) return;
    seen(x0, y0, x1, y1);
    const i1x = (c[1] - a[1]) / det,
      i1y = -(c[0] - a[0]) / det,
      i2x = -(b[1] - a[1]) / det,
      i2y = (b[0] - a[0]) / det,
      fn = m.fn;
    for (let y = y0; y <= y1; y++) {
      const py = y + 0.5 - a[1];
      for (let x = x0, i = y * W + x0; x <= x1; x++, i++) {
        const px = x + 0.5 - a[0],
          s = px * i1x + py * i1y,
          t = px * i2x + py * i2y;
        if (s < -0.002 || t < -0.002 || s + t > 1.002) continue;
        const d = a[2] + (b[2] - a[2]) * s + (c[2] - a[2]) * t + bias;
        if (d <= dep[i]) continue;
        const q = fn ? fn(ta[0] + (tb[0] - ta[0]) * s + (tc[0] - ta[0]) * t, ta[1] + (tb[1] - ta[1]) * s + (tc[1] - ta[1]) * t) : 0;
        if (q < 0) continue;
        dep[i] = d;
        col[i] = T[q];
        part[i] = id;
        lay[i] = front;
      }
    }
  }
  /** A curved surface: pos(a, b) gives ship space for a and b from 0 to 1. The material sees [a, b] or what tex makes of them. */
  function sheet(n, m, pos, stuff, o = {}) {
    const P = [],
      Q = [],
      A = [];
    for (let j = 0; j <= m; j++)
      for (let i = 0; i <= n; i++) {
        const a = i / n,
          b = j / m,
          p = pos(a, b);
        P.push(p);
        Q.push(at(p));
        A.push(o.tex ? o.tex(a, b, p) : [a, b]);
      }
    for (let j = 0; j < m; j++)
      for (let i = 0; i < n; i++) {
        const k = j * (n + 1) + i,
          p = P[k],
          q = P[k + 1],
          r = P[k + n + 1],
          e = P[k + n + 2],
          // the diagonals give the way the piece faces, also where one side has no length
          x1 = e[0] - p[0],
          y1 = e[1] - p[1],
          z1 = e[2] - p[2],
          x2 = r[0] - q[0],
          y2 = r[1] - q[1],
          z2 = r[2] - q[2];
        let nu = y1 * z2 - z1 * y2,
          nv = z1 * x2 - x1 * z2,
          nz = x1 * y2 - y1 * x2;
        const l = Math.hypot(nu, nv, nz) || 1;
        nu /= l;
        nv /= l;
        nz /= l;
        let X = nu * ca - nv * sa,
          Y = nu * sa + nv * ca;
        const away = Y + nz * F < 0;
        if (away) {
          X = -X;
          Y = -Y;
          nz = -nz;
        }
        let lum = X * LIGHT[0] + Y * LIGHT[1] + nz * LIGHT[2];
        if (o.lit) lum = o.lit(lum, away);
        const T = tones(stuff, step(lum) + (o.dim || 0));
        tri(Q[k], Q[k + 1], Q[k + n + 2], A[k], A[k + 1], A[k + n + 2], stuff, T, o.bias || 0);
        tri(Q[k], Q[k + n + 2], Q[k + n + 1], A[k], A[k + n + 2], A[k + n + 1], stuff, T, o.bias || 0);
      }
  }
  /** A flat piece with four corners. */
  const flat = (a, b, c, d, stuff, o) =>
    sheet(1, 1, (s, t) => (t ? (s ? c : d) : s ? b : a), stuff, o);
  /** A round spar from p to q. */
  function spar(p, q, r0, r1, c, bias = 0) {
    const a = at(p),
      b = at(q),
      dx = b[0] - a[0],
      dy = b[1] - a[1],
      L = dx * dx + dy * dy || 1e-6,
      R = Math.max(r0, r1) * K + 1,
      x0 = Math.max(0, Math.floor(Math.min(a[0], b[0]) - R)),
      x1 = Math.min(W - 1, Math.ceil(Math.max(a[0], b[0]) + R)),
      y0 = Math.max(0, Math.floor(Math.min(a[1], b[1]) - R)),
      y1 = Math.min(H - 1, Math.ceil(Math.max(a[1], b[1]) + R)),
      T = [shade(c, -0.36), shade(c, -0.12), c, shade(c, 0.16)];
    seen(x0, y0, x1, y1);
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const px = x + 0.5 - a[0],
          py = y + 0.5 - a[1],
          t = clamp((px * dx + py * dy) / L, 0, 1),
          ex = px - dx * t,
          ey = py - dy * t,
          r = Math.max(0.55, lerp(r0, r1, t) * K);
        if (ex * ex + ey * ey > r * r) continue;
        const i = y * W + x,
          d = lerp(a[2], b[2], t) + r0 + bias;
        if (d <= dep[i]) continue;
        const l = (-ex * 0.72 - ey * 0.6) / r;
        dep[i] = d;
        col[i] = T[l < -0.45 ? 0 : l < 0.05 ? 1 : l < 0.6 ? 2 : 3];
        part[i] = id;
        lay[i] = front;
      }
  }
  /** A round thing: a lantern, a head of gold. */
  const knob = (p, r, c, bias) => spar(p, [p[0], p[1], p[2] + 0.01], r, r, c, bias);
  /** Ropes come last, thin, over the ink. */
  function rope(p, q, c, bias = 0.6) {
    const a = at(p),
      b = at(q),
      n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))) || 1;
    for (let k = 0; k <= n; k++) {
      const t = k / n,
        x = Math.floor(lerp(a[0], b[0], t)),
        y = Math.floor(lerp(a[1], b[1], t)),
        i = y * W + x;
      if (x < 0 || y < 0 || x >= W || y >= H || lerp(a[2], b[2], t) + bias <= dep[i]) continue;
      seen(x, y, x, y);
      col[i] = c;
      if (dep[i] === DEEP) dep[i] = DEEP / 2;
      part[i] = 255;
      lay[i] = 1;
    }
  }
  /** One dark line around the whole, and a softer one where a piece stands in front of another. */
  function ink() {
    const x0 = Math.max(1, bx0 - 1),
      x1 = Math.min(W - 2, bx1 + 1),
      y0 = Math.max(1, by0 - 1),
      y1 = Math.min(H - 2, by1 + 1),
      mark = [];
    for (let y = y0; y <= y1; y++)
      for (let x = x0, i = y * W + x0; x <= x1; x++, i++) {
        const d = dep[i];
        if (d === DEEP) {
          let j = -1;
          if (dep[i - 1] !== DEEP) j = i - 1;
          else if (dep[i + 1] !== DEEP) j = i + 1;
          else if (dep[i - W] !== DEEP) j = i - W;
          else if (dep[i + W] !== DEEP) j = i + W;
          if (j >= 0) mark.push(i, INK, lay[j]);
          continue;
        }
        for (const o of [-1, 1, -W, W]) {
          const e = dep[i + o];
          if (e - d > 2.2 && part[i + o] !== part[i]) {
            mark.push(i, shade(col[i], -0.46), lay[i]);
            break;
          }
        }
      }
    for (let k = 0; k < mark.length; k += 3) {
      const i = mark[k];
      if (dep[i] === DEEP) {
        dep[i] = DEEP / 2;
        lay[i] = mark[k + 2];
      }
      col[i] = mark[k + 1];
    }
    seen(x0, y0, x1, y1);
  }
  /** Cut out what was drawn. With `split`, what hangs in front of the people on deck comes as a second picture. */
  function finish(split) {
    const w = bx1 - bx0 + 1,
      h = by1 - by0 + 1,
      cut = want => {
        const c = mkCanvas(w, h),
          g = c.getContext('2d'),
          im = g.createImageData(w, h),
          D = new Uint32Array(im.data.buffer);
        for (let y = 0; y < h; y++)
          for (let x = 0, i = (y + by0) * W + bx0, o = y * w; x < w; x++, i++, o++)
            if (dep[i] !== DEEP && (want < 0 || lay[i] === want)) {
              const q = col[i];
              D[o] = 0xff000000 | ((q & 255) << 16) | (q & 0xff00) | (q >> 16);
            }
        g.putImageData(im, 0, 0);
        return c;
      },
      s = { c: cut(split ? 0 : -1), ox: (bx0 - OX) / K, oy: (by0 - OY) / K, w: w / K, h: h / K };
    if (split) s.top = cut(1);
    return s;
  }

  /* ---------- the classes ----------
     rail: height of the bulwark; aft and fore: how far the castles rise; sq: square sails per mast; gaff: masts with a
     fore-and-aft sail; jib: triangles at the bow; rows: rows of gun ports */
  const PLAN = {
    skiff: { rail: 2, aft: 0, fore: 0, sq: [0], gaff: [0], jib: 0, rows: 0, w: 1.4 },
    sloop: { rail: 2.4, aft: 0, fore: 0, sq: [1], gaff: [0], jib: 1, rows: 1, w: 1.5, cabin: 1 },
    brig: { rail: 2.8, aft: 4.5, fore: 0, sq: [2, 2], gaff: [1], jib: 2, rows: 1, w: 1.42 },
    galleon: { rail: 3.2, aft: 9, fore: 4, sq: [2, 2, 1], gaff: [2], jib: 1, rows: 1, w: 1.34 },
    cutter: { rail: 2.6, aft: 4, fore: 0, sq: [2, 2], gaff: [], jib: 2, rows: 1, w: 1.5 },
    warship: { rail: 3.2, aft: 9, fore: 4, sq: [2, 3, 2], gaff: [2], jib: 2, rows: 2, w: 1.34 },
    lullaby: { rail: 2.8, aft: 5, fore: 0, sq: [2, 2], gaff: [1], jib: 2, rows: 1, w: 1.45, ghost: 1 },
  };
  const AFT = -0.5, // where the castles begin
    FORE = 0.6;
  /** Half the breadth at the rail, as a share of the whole, from stern (-1) to bow (1). */
  const beam = u => (u > 0.3 ? Math.pow(Math.max(0, 1 - Math.pow((u - 0.3) / 0.7, 2.1)), 0.62) : u < -0.45 ? 1 - Math.pow((-u - 0.45) / 0.55, 2) * 0.24 : 1);
  /** The line of the deck without its castles. */
  const line = (S, u) => S.hgt * (0.84 + 0.1 * u * u + (u > 0.35 ? 0.3 * Math.pow((u - 0.35) / 0.65, 2) : 0));
  /** Height of whatever you would stand on at u. */
  function floor(cls, u) {
    const S = SHIPS[cls],
      P = PLAN[cls];
    return line(S, u) + (u < AFT ? P.aft : u > FORE ? P.fore : 0);
  }
  /** A spot on the ship as seen on the screen, in units from the middle of the waterline. */
  function spot(cls, dir, u, v, z) {
    const S = SHIPS[cls],
      a = u * S.len,
      b = v * S.wid * beam(u),
      c = Math.cos(dir),
      s = Math.sin(dir);
    return { x: a * c - b * s, y: (a * s + b * c) * F - (z === undefined ? floor(cls, u) : z) };
  }
  /** Points along the waterline, for foam. */
  const WET = 18;
  function waterline(cls, dir) {
    const S = SHIPS[cls],
      c = Math.cos(dir),
      s = Math.sin(dir),
      L = [];
    for (const side of [1, -1])
      for (let i = 0; i <= WET; i++) {
        const q = side > 0 ? i / WET : 1 - i / WET,
          u = -1 + 2 * q,
          p = skin(S, line(S, u) + 1, u, side, 0),
          Y = p[0] * s + p[1] * c;
        L.push({ x: p[0] * c - p[1] * s, y: Y * F, u, side });
      }
    return L;
  }
  /** The planked side: u along it, t from the water (0) to the rail (1). The bow flares and rakes, the stern tucks in. */
  function skin(S, top, u, side, t) {
    const b = beam(u),
      low = b * (u > 0.2 ? 0.84 - 0.42 * Math.pow((u - 0.2) / 0.8, 1.4) : u < -0.5 ? 0.84 - 0.26 * ((-u - 0.5) / 0.5) : 0.84),
      k = Math.pow(t, 0.72);
    return [S.len * u * (u > 0 ? 0.9 + 0.1 * t : 0.95 + 0.05 * t), side * S.wid * (low + (b - low) * k), top * t];
  }

  /** Which way the yards are braced, and the booms swung, so that the canvas shows from every side. */
  function trim(dir) {
    const a = ((((dir + Math.PI) % TAU) + TAU) % TAU) - Math.PI, // -PI..PI, 0 = right, down is positive
      c = Math.cos(a),
      up = a < -0.28 && a > -Math.PI + 0.28; // sailing away from the viewer
    // booms swing out on the far side, so that whoever stands at the wheel is always in front of the sail
    return { yard: (up ? -1 : 1) * 0.68 * c, boom: (c >= 0 ? -1 : 1) * (0.2 + 0.36 * Math.abs(Math.sin(a))) };
  }

  const WOOD = 0xc09468;
  /** Paint one ship, a piece at a time. fill: 0 furled, 1 half set, 2 full; hurt: 0 to 2. */
  function* build(look, dir, fill, hurt, split) {
    const cls = look.cls,
      S = SHIPS[cls],
      P = PLAN[cls],
      { len: L, wid: B } = S,
      hull = rgb(look.hullC),
      sail = rgb(look.sailC),
      flag = rgb(look.flagC || '#1b1330'),
      emblem = FLAG[(look.flagS || 0) % FLAG.length],
      bright = ((hull >> 16) & 255) + ((hull >> 8) & 255) + (hull & 255) > 480,
      band = bright ? mixC(sail, 0x26315a, 0.55) : shade(hull, 0.42),
      gold = P.ghost ? 0x9fe6d0 : 0xe0b24e,
      R = RNG(strHash(cls) ^ (hurt * 77)),
      pocks = [];
    if (hurt) for (let i = 0; i < hurt * 7; i++) pocks.push([R.r(-0.92, 0.9), R.r(0.2, 1), R.r(1.4, 3.4), R() < 0.5 ? 1 : -1]);
    begin(dir);

    /* --- the hull --- */
    const deck = u => floor(cls, u),
      rail = u => deck(u) + P.rail,
      cuts = [-1, ...(P.aft ? [AFT] : []), ...(P.fore ? [FORE] : []), 1],
      portZ = S.hgt * (P.rows > 1 ? 0.62 : 0.5),
      guns = [];
    for (let r = 0; r < P.rows; r++) {
      const n = P.rows > 1 ? (r ? S.guns - 3 : S.guns - 2) : S.guns;
      for (let i = 0; i < n; i++) guns.push({ u: n === 1 ? 0.12 : lerp(r ? -0.4 : -0.44, r ? 0.4 : 0.5, i / (n - 1)), z: portZ + (r ? S.hgt * 0.44 : 0) });
    }
    const planks = side =>
      mat([hull, shade(hull, -0.2), shade(hull, -0.44), band, shade(band, -0.2), shade(hull, 0.34), 0x120c18, gold, 0x2a2030], (u, z) => {
        const top = rail(u);
        for (const g of guns) if (Math.abs(u - g.u) * L < 1.7 && Math.abs(z - g.z) < 1.5) return 6;
        for (const p of pocks) if (p[3] === side && Math.hypot((u - p[0]) * L, z - p[1] * top) < p[2] * (0.7 + 0.3 * Math.sin(u * 60 + z * 3))) return z > top - 1 ? -1 : 8;
        if (z < 1.3) return 2;
        if (z > top - 0.9) return 5;
        if (z > top - 1.5) return 2;
        if (P.aft > 6 && u < AFT && z > top - P.rail - 0.7 && z < top - P.rail + 0.2) return 7;
        const w = P.rows ? Math.abs(z - portZ) : 99;
        if (w < S.hgt * 0.24) return w > S.hgt * 0.2 ? 4 : 3;
        return (z + 40) % 2.4 < 0.62 ? 1 : 0;
      });
    for (const side of [1, -1]) {
      const M = planks(side);
      for (let c = 1; c < cuts.length; c++) {
        const u0 = cuts[c - 1],
          u1 = cuts[c],
          n = Math.max(3, Math.round((u1 - u0) * 9)),
          up = u => rail(clamp(u, u0 + 1e-4, u1 - 1e-4));
        // the side nearer the viewer hides the feet of the people behind it
        const near = side * ca > 0.05;
        front = near ? 1 : 0;
        id = 1;
        sheet(n, 5, (a, b) => skin(S, up(lerp(u0, u1, a)), lerp(u0, u1, a), side, b), M, { tex: (a, b, p) => [lerp(u0, u1, a), p[2]] });
        front = 0;
        // the inside of the bulwark
        id = 2;
        sheet(
          n,
          1,
          (a, b) => {
            const u = lerp(u0, u1, a),
              q = skin(S, up(u), u, side, 1);
            return [q[0] * 0.985, q[1] - side * 0.9, lerp(deck(clamp(u, u0 + 1e-4, u1 - 1e-4)), up(u), b)];
          },
          INSIDE(hull),
          { dim: -0.08 },
        );
      }
      yield;
    }
    // the stern, with its windows
    {
      const top = rail(-1),
        half = t => skin(S, top, -1, 1, t),
        lit = P.ghost ? 0xbff5dc : 0xffd98a,
        M = mat([hull, shade(hull, -0.2), shade(hull, -0.44), band, gold, lit, 0xfff3c8, shade(hull, 0.34), 0x5a3a22], (v, z) => {
          if (z < 1.3) return 2;
          if (z > top - 0.9) return 7;
          const wide = half(z / top)[1];
          if (P.aft)
            for (let r = 0; r < (P.aft > 6 ? 2 : 1); r++) {
              const zz = line(S, -1) + (P.aft > 6 ? 1.1 + r * 4.6 : 0.6),
                n = P.aft > 6 ? 5 : 3,
                w = wide * 1.5;
              if (z > zz - 0.5 && z < zz + 3.4) {
                const q = ((v + w / 2) / w) * n;
                if (q > 0 && q < n) {
                  const f = q % 1;
                  return f < 0.16 || f > 0.84 || z < zz || z > zz + 2.9 ? 4 : z > zz + 1.8 && f < 0.5 ? 6 : 5;
                }
              }
            }
          else if (Math.abs(v) < 2.2 && z > 1.8 && z < 3) return 4;
          if (Math.abs(z - portZ) < S.hgt * 0.16) return 3;
          return (z + 40) % 2.4 < 0.62 ? 1 : 0;
        });
      id = 1;
      front = sa < -0.05 ? 1 : 0;
      sheet(4, 5, (a, b) => {
        const p = half(b);
        return [p[0], (a * 2 - 1) * p[1], p[2]];
      }, M, { tex: (a, b, p) => [p[1], p[2]] });
      front = 0;
      // a rudder, for whoever looks from behind
      flat([-L - 0.4, -0.5, 0], [-L - 0.4, 0.5, 0], [-L - 0.4, 0.5, S.hgt * 0.7], [-L - 0.4, -0.5, S.hgt * 0.7], mat([shade(hull, -0.3)]), { bias: 0.3 });
    }

    /* --- the decks --- */
    const scars = pocks.map(p => [p[0], (p[1] * 2 - 1) * B * 0.7, p[2]]),
      boards = mat([WOOD, shade(WOOD, -0.16), shade(WOOD, 0.08), 0x6a4a34, 0x3a2a24, 0x241a20], (u, v) => {
        for (const p of scars) if (Math.hypot((u - p[0]) * L, v - p[1]) < p[2] * (0.6 + 0.3 * Math.sin(u * 50 + v * 3))) return 5;
        const x = u * L,
          r = Math.floor((v + 60) / 1.9),
          f = (v + 60) / 1.9 - r;
        if (f < 0.26) return 1;
        if ((((x + r * 7.3) % 13) + 13) % 13 < 0.5) return 1;
        return (r * 5) % 7 < 2 ? 2 : 0;
      });
    id = 3;
    for (let c = 1; c < cuts.length; c++) {
      const u0 = cuts[c - 1],
        u1 = cuts[c],
        n = Math.max(3, Math.round((u1 - u0) * 8));
      sheet(
        n,
        2,
        (a, b) => {
          const u = lerp(u0, u1, a),
            q = skin(S, 1, u, 1, 1);
          return [q[0] * 0.985, (b * 2 - 1) * Math.max(0.1, q[1] - 0.8), deck(clamp(u, u0 + 1e-4, u1 - 1e-4))];
        },
        boards,
        { tex: (a, b, p) => [lerp(u0, u1, a), p[1]], bias: -0.4 },
      );
    }
    yield;
    // the walls of the castles that face the waist
    const wall = (u, h) => {
      const z = line(S, u),
        w = B * beam(u) - 0.8,
        M = mat([shade(hull, 0.12), shade(hull, -0.12), 0x4a2f20, gold, 0xffd98a, shade(hull, 0.4)], (v, t) => {
          if (t > h - 0.8) return 5;
          if (Math.abs(v) < 1.7 && t < h - 1.4 && t < 6.4) return Math.abs(v) > 1.3 || t > Math.min(h - 1.8, 6) ? 3 : 2;
          const k = Math.abs(Math.abs(v) - w * 0.56);
          if (h > 3.4 && k < 1.3 && t > h * 0.36 && t < h * 0.36 + 2.4) return k > 0.95 ? 3 : 4;
          return (v + 60) % 2.2 < 0.5 ? 1 : 0;
        });
      flat([u * L, -w, z], [u * L, w, z], [u * L, w, z + h], [u * L, -w, z + h], M, { tex: (a, b, p) => [p[1], p[2] - z], bias: 0.1 });
      // a rail along the edge, with posts
      for (let v = -w + 0.6; v <= w - 0.4; v += 2.6) spar([u * L, v, z + h], [u * L, v, z + h + 2.2], 0.3, 0.3, shade(hull, 0.16), 0.2);
      spar([u * L, -w, z + h + 2.4], [u * L, w, z + h + 2.4], 0.42, 0.42, shade(hull, 0.4), 0.3);
    };
    if (P.aft) wall(AFT, P.aft);
    if (P.fore) wall(FORE, P.fore);

    /* --- what stands on them --- */
    id = 4;
    const box = (u, v, z, du, dv, dz, c, top) => {
      const M = mat([c, shade(c, -0.2)], (a, b) => ((a + 60) % 1.8 < 0.4 ? 1 : 0)),
        N = top || M,
        a = u * L;
      flat([a - du, v - dv, z + dz], [a + du, v - dv, z + dz], [a + du, v + dv, z + dz], [a - du, v + dv, z + dz], N, { tex: (s, t, p) => [p[0] - a + 9, p[1] - v + 9] });
      for (const s of [-1, 1]) {
        flat([a - du, v + s * dv, z], [a + du, v + s * dv, z], [a + du, v + s * dv, z + dz], [a - du, v + s * dv, z + dz], M, { tex: (q, t, p) => [p[0] + 60, p[2]] });
        flat([a + s * du, v - dv, z], [a + s * du, v + dv, z], [a + s * du, v + dv, z + dz], [a + s * du, v - dv, z + dz], M, { tex: (q, t, p) => [p[1] + 60, p[2]] });
      }
    };
    const grate = mat([0x3a2a24, 0x8a6240], (a, b) => (a % 1.4 < 0.55 || b % 1.4 < 0.55 ? 1 : 0));
    if (cls === 'skiff') {
      for (const u of [-0.45, 0.4]) box(u, 0, line(S, u) - 0.2, 1.1, B * beam(u) - 1.4, 1.1, 0xa87a50);
      spar([-L * 0.96, 0, line(S, -1) + 2.6], [-L * 0.66, 0, line(S, -0.7) + 3.6], 0.4, 0.35, 0x8a6240);
    } else {
      box(P.fore ? 0.3 : 0.16, 0, line(S, 0.2), B * 0.32, B * 0.32, 0.8, 0x7a5436, grate);
      if (P.cabin) {
        const c = shade(hull, 0.1);
        box(-0.34, 0, line(S, -0.34), L * 0.17, B * 0.5, 3.6, c, mat([shade(hull, 0.3), shade(hull, 0.16)], (a, b) => ((a + 60) % 2.2 < 0.5 ? 1 : 0)));
        for (const s of [-1, 1]) for (const k of [-1, 1]) knob([-0.34 * L + k * L * 0.07, s * B * 0.5, line(S, -0.34) + 2], 0.75, 0xffd98a, 0.4);
      } else if (L > 32) {
        // a capstan
        const u = P.fore ? 0.42 : 0.62;
        spar([u * L, 0, deck(u)], [u * L, 0, deck(u) + 2.6], 1.1, 1.3, 0x7a5436);
        spar([u * L, -2.6, deck(u) + 2.4], [u * L, 2.6, deck(u) + 2.4], 0.3, 0.3, 0xa87848);
      }
      // the wheel, and guns behind the rail
      const hu = P.cabin ? -0.72 : -0.72,
        hz = deck(hu);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI;
        spar([hu * L, Math.cos(a) * 1.9, hz + 3 + Math.sin(a) * 1.9], [hu * L, -Math.cos(a) * 1.9, hz + 3 - Math.sin(a) * 1.9], 0.28, 0.28, 0x6a4428);
      }
      spar([hu * L, 0, hz], [hu * L, 0, hz + 3], 0.5, 0.4, 0x8a6240);
      if (L > 32)
        for (const s of [-1, 1])
          for (let i = 0; i < Math.min(4, S.guns); i++) {
            const u = lerp(-0.32, P.fore ? 0.5 : 0.46, i / Math.max(1, Math.min(4, S.guns) - 1)),
              v = s * (B * beam(u) - 2.6);
            spar([u * L, v - s * 1.2, line(S, u) + 1.1], [u * L, v + s * 1.4, line(S, u) + 1.5], 0.95, 0.7, 0x4a4658);
          }
    }
    // guns run out through the ports
    id = 5;
    for (const g of guns)
      for (const s of [1, -1]) {
        const p = skin(S, rail(g.u), g.u, s, g.z / rail(g.u));
        front = s * ca > 0.05 ? 1 : 0;
        spar([p[0], p[1] - s * 0.4, g.z], [p[0], p[1] + s * 1.9, g.z + 0.1], 0.72, 0.62, 0x565266, 0.4);
      }
    front = 0;
    // stem, figurehead, bowsprit
    id = 6;
    const bz = rail(0.97);
    if (cls !== 'skiff') {
      const tip = [L * 1.3, 0, bz + 5.5];
      front = 1;
      spar([L * 0.82, 0, bz - 1.4], tip, 0.75, 0.4, 0x8a6240, 0.4);
      if (P.ghost) {
        // the Lullaby carries a bell
        spar([L * 1.0, 0, bz - 4.4], [L * 1.0, 0, bz - 2.2], 1.7, 0.8, gold, 1);
      } else {
        spar([L * 0.96, 0, bz - 2.2], [L * 1.07, 0, bz - 0.4], 1.05, 0.8, gold, 1);
        knob([L * 1.09, 0, bz + 0.4], 0.95, gold, 1.1);
      }
      front = 0;
    } else spar([L * 0.97, 0, bz - 0.6], [L * 1.02, 0, bz + 1.2], 0.6, 0.45, shade(hull, 0.3), 0.6);
    // lanterns on the stern
    if (P.aft)
      for (const s of P.aft > 6 ? [-1, 0, 1] : [0]) {
        const y = s * B * 0.5,
          z = rail(-1);
        spar([-L * 0.99, y, z], [-L * 1.02, y, z + 2.6], 0.3, 0.3, 0x3a2a30, 0.4);
        knob([-L * 1.02, y, z + 3.6], 1.15, P.ghost ? 0xbff5dc : 0xffd98a, 0.6);
      }

    yield;
    /* --- masts and canvas --- */
    front = 1;
    const T = trim(dir),
      ny = [Math.cos(T.yard), Math.sin(T.yard)], // the way the square sails belly
      wy = [-ny[1], ny[0]], // along the yard
      rags = P.ghost ? 0.5 : 0,
      torn = hurt * 0.34 + rags,
      holes = [];
    for (let i = 0; i < Math.round(torn * 9); i++) holes.push([R.r(-0.85, 0.85), R.r(0.12, 0.95), R.r(0.07, 0.17)]);
    /** Cloth: seams, reef bands, a mark, and whatever has been shot through it. */
    const cloth = (mark, asp, k0) =>
      mat([sail, shade(sail, -0.13), shade(sail, -0.3), mixC(flag, sail, 0.08), shade(sail, 0.1)], (a, b) => {
        const x = a * 2 - 1;
        for (let i = k0 % 3; i < holes.length; i += 2) {
          const h = holes[i],
            d = Math.hypot((x - h[0]) * asp, b - h[1]);
          if (d < h[2]) return d > h[2] * 0.72 ? 2 : -1;
        }
        if (torn && b > 0.94 - torn * 0.24 * Math.abs(Math.sin(x * 9 + k0))) return -1;
        if (mark) {
          const q = emblem((x * asp) / 0.36, (b - 0.5) / 0.3);
          if (q && Math.abs(x * asp) < 0.4 && Math.abs(b - 0.5) < 0.34) return 3;
        }
        if (Math.abs(x) > 0.955 || b < 0.03 || b > 0.965) return 2;
        if (Math.abs(b - 0.27) < 0.018) return 1;
        const s = Math.abs(((x * 2.5 + 20.5) % 1) - 0.5);
        return s > 0.45 ? 1 : 0;
      });
    const canvas = (l, away) => (away ? 0.3 + l * 0.3 : 0.42 + l * 0.52);
    /** A bundle of canvas lashed to a spar. */
    const furl = (p, q, r) => {
      const n = 9;
      for (let i = 0; i < n; i++) {
        const a = i / n,
          b = (i + 0.86) / n,
          m = (a + b) / 2,
          s = r * (0.7 + 0.5 * Math.sin(Math.PI * m)),
          P_ = t => [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)];
        spar(P_(a), P_(b), s, s, i % 2 ? sail : shade(sail, -0.07), 0.5);
      }
    };
    const N = S.masts.length,
      main = N > 2 ? 1 : 0,
      ropes = [];
    for (const [i, m] of S.masts.entries()) {
      const x = m * L,
        z0 = deck(m),
        rank = i === main ? 1 : N > 2 && i === 2 ? 0.78 : 0.9,
        snapped = hurt > 1 && i === N - 1,
        tall = S.mast * rank * (snapped ? 0.66 : 1),
        top = z0 + tall,
        n = P.sq[i] || 0,
        gaff = P.gaff.includes(i);
      id = 10 + i * 20;
      spar([x, 0, z0 - 1], [x, 0, z0 + tall * 0.6], 1.15 + L * 0.006, 0.95, 0x8a6240);
      spar([x, 0, z0 + tall * 0.55], [x, 0, top], 0.8, 0.45, 0xa07850);
      if (snapped) spar([x, 0, top], [x + 5, 3, top - 3.4], 0.6, 0.3, 0xc09468);
      // a place to look out from
      if (L > 38 && i === main) {
        spar([x, 0, z0 + tall * 0.6], [x, 0, z0 + tall * 0.6 + 1.6], 2.6, 3, 0x7a5436);
        id++;
      }
      // square sails, the lowest and widest last
      const foot = gaff && n === 1 ? 0.62 : 0.27,
        share = n === 3 ? [0.24, 0.33, 0.43] : n === 2 ? [0.42, 0.58] : [1];
      let zt = z0 + S.mast * rank * 0.95;
      const room = S.mast * rank * (0.95 - foot);
      for (let q = 0; q < n; q++) {
        const hh = room * share[q],
          wide = B * P.w * rank * (n === 1 ? (gaff ? 0.86 : 1) : lerp(0.66, 1, q / (n - 1))),
          narrow = wide * (n === 1 ? 0.8 : 0.82),
          gone = snapped && zt - 1 > top;
        id += 2;
        if (!gone) {
          const Y = zt - 0.6,
            end = s => [x + wy[0] * s * (narrow + 1.6) + ny[0] * 1.3, wy[1] * s * (narrow + 1.6) + ny[1] * 1.3, Y];
          if (fill) {
            const deep = (fill > 1 ? 0.3 : 0.12) * hh + (fill > 1 ? 1.6 : 0.6),
              drop = hh * (fill > 1 ? 0.94 : 0.7);
            sheet(
              8,
              7,
              (a, b) => {
                const s = a * 2 - 1,
                  w = lerp(narrow, wide, b),
                  d = 1.4 + deep * (1 - s * s * 0.86) * Math.sin(Math.PI * (0.1 + 0.78 * b)),
                  z = Y - b * drop + Math.pow(b, 3) * (1 - s * s) * hh * 0.13;
                return [x + ny[0] * d + wy[0] * s * w, ny[1] * d + wy[1] * s * w, z];
              },
              cloth(i === main && q === n - 1, wide / (hh * 0.5) / 2, i * 5 + q),
              { lit: canvas },
            );
          } else furl(end(-0.94).map((c, k) => (k === 2 ? c - 0.9 : c)), end(0.94).map((c, k) => (k === 2 ? c - 0.9 : c)), 1.25 + L * 0.008);
          id++;
          spar(end(-1), end(1), 0.62, 0.62, 0x6a4a34, 0.4);
          ropes.push([[x, 0, Math.min(top, Y + 4)], end(-1)], [[x, 0, Math.min(top, Y + 4)], end(1)]);
        }
        zt -= hh;
      }
      // a sail along the ship, on its gaff and boom
      if (gaff) {
        const lone = cls === 'skiff',
          far = lone ? L * 0.98 : N === 1 ? L * 1.0 : L * 0.56,
          g0 = lone ? 0.94 : n && N === 1 ? 0.64 : 0.66,
          c = Math.cos(T.boom),
          s = Math.sin(T.boom),
          aft = (d, z) => [x - 0.8 - c * d, s * d, z],
          zb = deck(clamp(m - (far / L) * 0.6, -0.98, 1)) + (lone ? 5 : 15.5), // clear of the helmsman's head
          zg = z0 + tall * g0;
        id += 2;
        front = 0;
        if (fill) {
          const belly = (fill > 1 ? 0.15 : 0.05) * far,
            tack = aft(0, zb + 0.6),
            clew = aft(far, zb + 1),
            peak = aft(far * 0.7, zg + tall * (lone ? 0.02 : 0.2)),
            throat = aft(0, zg - (lone ? tall * 0.22 : 0));
          sheet(
            7,
            7,
            (a, b) => {
              const k = Math.sin(Math.PI * clamp(a * 0.9 + 0.06, 0, 1)) * Math.sin(Math.PI * (0.12 + b * 0.76)) * belly * (T.boom > 0 ? 1 : -1),
                p = [0, 1, 2].map(j => lerp(lerp(throat[j], peak[j], a), lerp(tack[j], clew[j], a), b));
              return [p[0] + s * k, p[1] + c * k, p[2]];
            },
            cloth(N === 1 && !lone ? 0 : lone, lone ? 0.62 : 0.8, i + 2),
            { lit: canvas },
          );
          id++;
          spar(throat, aft(far * 0.74, zg + tall * (lone ? 0.03 : 0.21)), 0.55, 0.45, 0x6a4a34, 0.3);
        } else furl(aft(1, zb + 1.6), aft(far * 0.96, zb + 1.6), 1.3 + L * 0.006);
        spar(aft(0, zb), aft(far + 1.4, zb + 0.4), 0.6, 0.5, 0x6a4a34, 0.3);
        front = 1;
        ropes.push([[x, 0, top], aft(far, zb + 1)]);
      }
      // shrouds
      if (cls !== 'skiff')
        for (const s of [-1, 1])
          for (const k of L > 32 ? [-3.4, -0.6, 2.2] : [-2.2, 1]) {
            const u = clamp((x + k) / L - 0.02, -0.98, 0.9);
            ropes.push([[x, 0, z0 + tall * 0.66], [u * L, s * (B * beam(u) - 0.3), rail(u)]]);
          }
      else ropes.push([[x, 0, top], [L * 0.94, 0, bz]]);
      if (i) ropes.push([[S.masts[i - 1] * L, 0, deck(S.masts[i - 1]) + S.mast * 0.8], [x, 0, z0 + tall * 0.62]]);
      yield;
    }
    // the triangles forward
    if (P.jib) {
      const fm = S.masts.reduce((a, b) => Math.max(a, b)),
        x = fm * L,
        i = S.masts.indexOf(fm),
        z0 = deck(fm),
        tall = S.mast * (i === main ? 1 : N > 2 && i === 2 ? 0.78 : 0.9),
        side = T.boom > 0 ? 1 : -1;
      for (let q = 0; q < P.jib; q++) {
        const head = [x + 1.4 + q * 1.5, 0, z0 + tall * (0.86 - q * 0.26)],
          tack = [L * (1.27 - q * 0.17), 0, bz + 5.2 - q * 2.6],
          clew = [x + 3.4 + q * 1.4, side * B * 0.42, bz + 6.5];
        id += 2;
        ropes.push([head, tack]);
        if (fill)
          sheet(
            6,
            6,
            (a, b) => {
              const k = Math.sin(Math.PI * clamp(a * 0.86 + 0.08, 0, 1)) * Math.sin(Math.PI * (0.2 + b * 0.62)) * (fill > 1 ? 3.4 : 1.2) * side,
                e = [0, 1, 2].map(j => lerp(head[j], lerp(clew[j], tack[j], a), b));
              return [e[0], e[1] + k, e[2]];
            },
            mat([sail, shade(sail, -0.13), shade(sail, -0.3)], (a, b) => (a > 0.94 || a < 0.05 || b > 0.95 ? 2 : (b * 5) % 1 < 0.12 ? 1 : 0)),
            { lit: canvas, dim: -0.05 },
          );
        else if (!q) furl([L * 0.98, 0, bz + 2.2], [L * 1.22, 0, bz + 5.6], 0.9);
      }
    }
    yield;
    ink();
    for (const [a, b] of ropes) rope(a, b, 0x4a3a3e);
    yield;
    return finish(split);
  }
  const inside = new Map();
  /** The inner side of the bulwark. */
  function INSIDE(hull) {
    let m = inside.get(hull);
    if (!m) inside.set(hull, (m = mat([shade(hull, 0.18), shade(hull, 0.02), shade(hull, 0.4)], (a, b) => (b > 0.72 ? 2 : (a * 14) % 1 < 0.14 ? 1 : 0))));
    return m;
  }

  /* ---------- pictures ---------- */
  const heading = dir => ((Math.round((dir / TAU) * HEADS) % HEADS) + HEADS) % HEADS,
    keyOf = (l, d, fill, hurt, split) => `hull|${l.cls}|${l.hullC}|${l.sailC}|${l.flagS || 0}|${l.flagC}|${d}|${fill}|${hurt}|${split ? 1 : 0}`;
  let job = null; // there is one drawing board, so one ship at a time
  function done(until) {
    for (;;) {
      const r = job.it.next();
      if (r.done) {
        r.value.seen = PICS.now;
        propCache.set(job.key, r.value);
        job = null;
        return true;
      }
      if (performance.now() >= until) return false;
    }
  }
  /** The picture of a ship. look {cls, hullC, sailC, flagS, flagC}; fill 0 furled, 1 half set, 2 full; hurt 0 to 2. */
  function sprite(look, dir, fill = 2, hurt = 0, split) {
    const d = heading(dir),
      key = keyOf(look, d, fill, hurt, split),
      s = propCache.get(key);
    if (s) {
      s.seen = PICS.now;
      return s;
    }
    if (!job || job.key !== key) job = { key, it: build(look, (d / HEADS) * TAU, fill, hurt, split) };
    done(Infinity);
    return propCache.get(key);
  }
  const NEXT = [
    [0, 0],
    [1, 0],
    [-1, 0],
    [0, 1],
    [2, 0],
    [-2, 0],
    [0, -1],
  ];
  /** Work on the pictures a ship on this heading will need next, until the time is up. True while there is more to do. */
  function ahead(look, dir, fill, hurt, split, until) {
    if (job && !done(until)) return true;
    const d = heading(dir);
    for (const [k, f] of NEXT) {
      if (fill + f < 0 || fill + f > 2) continue;
      const e = (d + k + HEADS) % HEADS,
        key = keyOf(look, e, fill + f, hurt, split);
      if (propCache.has(key)) continue;
      job = { key, it: build(look, (e / HEADS) * TAU, fill + f, hurt, split) };
      if (!done(until)) return true;
    }
    return false;
  }
  /** Top of the mast that flies the flag, in units from the middle of the waterline. */
  function truck(cls, dir) {
    const S = SHIPS[cls],
      m = S.masts[S.masts.length > 2 ? 1 : 0];
    return spot(cls, dir, m, 0, floor(cls, m) + S.mast);
  }
  const WAVES = 8;
  /** A flag, one of eight moments of its flutter, flying to the left or the right. */
  function pennant(look, f, left) {
    const w = look.cls === 'skiff' ? 9 : SHIPS[look.cls].len > 38 ? 15 : 12,
      h = w * 0.62;
    return prop(`pen|${look.cls}|${look.flagS || 0}|${look.flagC}|${f}|${left ? 1 : 0}`, () => {
      const W_ = Math.ceil((w + 2) * K),
        H_ = Math.ceil((h + 7) * K),
        c = mkCanvas(W_, H_),
        g = c.getContext('2d'),
        field = rgb(look.flagC || '#1b1330'),
        pale = ((field >> 16) & 255) + ((field >> 8) & 255) + (field & 255) > 420 ? 0x2a2038 : 0xf3ead6,
        E = FLAG[(look.flagS || 0) % FLAG.length],
        a = (f / WAVES) * TAU,
        put = (x, y, q) => {
          g.fillStyle = css(q);
          g.fillRect(left ? W_ - 1 - x : x, y, 1, 1);
        };
      for (let i = 0; i < w * K; i++) {
        const u = i / (w * K),
          dy = Math.sin(a - u * 5) * 2.4 * u + u * 2,
          sl = Math.cos(a - u * 5) * u,
          tail = u > 0.8 ? (u - 0.8) * h * 0.9 * K : 0;
        for (let j = -1; j <= h * K; j++) {
          const v = j / (h * K),
            y = Math.round(3 * K + j + dy * K);
          if (tail && Math.abs(v - 0.5) < (tail / (h * K)) * 0.9) continue;
          const rim = j < 0 || j >= h * K - 0.5 || i === 0 || i >= w * K - 1;
          put(i + 1, y, rim ? INK : E((u - 0.46) / 0.27, (v - 0.5) / 0.36) ? pale : shade(field, sl > 0.35 ? 0.12 : sl < -0.35 ? -0.18 : 0));
        }
      }
      return { c, ox: left ? -W_ / K : 0, oy: -3, w: W_ / K, h: H_ / K };
    });
  }
  return { sprite, ahead, spot, floor, beam, line, truck, pennant, waterline, heading, PLAN, WAVES, F };
})();
