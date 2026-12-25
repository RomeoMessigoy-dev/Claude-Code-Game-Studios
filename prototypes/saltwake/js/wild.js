/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake wilds: everything that grows, stands or lies about outside the towns, in art pixels, two to a world unit.
   WILD.TREE[kind](g, colour, shape, random, prop) paints a tree standing at 0,0. The rest joins THING under its own name. */
'use strict';
const WILD = (() => {
  const { F, dim, glow, shape, wire, clad } = ARCH;
  const { th, oval, cyl, bush, flutter, flagOf, R_ } = THING._;

  /* ---------- shared strokes ---------- */
  /** A round branch from one point to another, w0 wide at the start and w1 at the end, lit from the left. */
  function limb(g, c, x0, y0, x1, y1, w0, w1, bend = 0) {
    c = rgb(c);
    const n = Math.max(2, Math.ceil(hypot(x1 - x0, y1 - y0) + Math.abs(bend))),
      flat = Math.abs(x1 - x0) > Math.abs(y1 - y0) * 1.3;
    for (const [k, b] of [
      [-0.36, 1],
      [0, 0.7],
      [0.2, 0.24],
    ])
      for (let i = 0; i <= n; i++) {
        const u = i / n,
          x = lerp(x0, x1, u) + Math.sin(u * Math.PI) * bend,
          y = lerp(y0, y1, u),
          w = Math.max(1.5, lerp(w0, w1, u));
        if (flat) F(g, shade(c, k), x, y - w / 2, 1.8, w * b);
        else F(g, shade(c, k), x - w / 2, y - 1, w * b, 1.8);
      }
  }
  /** Where a trunk meets the ground. */
  function root(g, c, w, x = 0) {
    c = rgb(c);
    shape(g, shade(c, -0.36), [x - w * 1.3, 1, x - w * 0.3, -w * 1.1, x + w * 0.4, -w * 1.1, x + w * 1.4, 1]);
    shape(g, c, [x - w * 1.3, 1, x - w * 0.4, -w * 1.1, x + w * 0.1, -w, x + w * 0.1, 1]);
    shape(g, shade(c, -0.5), [x - w * 0.2, 1, x + w * 0.05, -w * 0.5, x + w * 0.3, 1]);
  }
  const bark = (g, c, x, w, h, r, lean = 0) => {
    for (let i = 0; i < h / 6; i++) {
      const u = r();
      F(g, shade(rgb(c), -0.46), x + lean * u + r.r(-0.34, 0.24) * w, -u * h, 1, r.i(2, 5));
    }
  };
  /** Leaves in clumps: the low ones in shade, the high ones in the light. */
  function leaves(g, c, L, r, dots) {
    c = rgb(c);
    const lo = Math.min(...L.map(q => q[1])),
      hi = Math.max(...L.map(q => q[1]));
    for (const [x, y, rx, ry] of L) bush(g, x + r.i(-2, 2), y + r.i(-1, 1), rx, ry, shade(c, lerp(0.09, -0.13, (y - lo) / (hi - lo || 1))), r, dots);
  }
  /** Bare branches that keep dividing. */
  function fork(g, c, x, y, a, len, w, n, r, tip) {
    const x1 = x + Math.cos(a) * len,
      y1 = y + Math.sin(a) * len;
    limb(g, c, x, y, x1, y1, w, w * 0.62, r.r(-0.1, 0.1) * len);
    if (n <= 0) {
      if (tip) tip(x1, y1);
      return;
    }
    fork(g, c, x1, y1, a - r.r(0.3, 0.62), len * r.r(0.62, 0.8), w * 0.62, n - 1, r, tip);
    fork(g, c, x1, y1, a + r.r(0.3, 0.62), len * r.r(0.6, 0.78), w * 0.62, n - 1, r, tip);
  }
  /** A stone with a lit top, a shaded side and a crack or two. */
  function boulder(g, x, w, h, c, r, o = {}) {
    c = rgb(c);
    const y = o.y || 0,
      j = k => r.r(-0.07, 0.07) * k,
      A = [x - w, y, x - w * 0.9 + j(w), y - h * 0.46, x - w * 0.46 + j(w), y - h * 0.92, x + w * 0.16 + j(w), y - h, x + w * 0.74 + j(w), y - h * 0.68, x + w, y - h * 0.16, x + w * 0.9, y],
      R1 = [x - w * 0.62, y - h * 0.5, x + w * 0.1, y - h * 0.56, x + w * 0.4, y - h * 0.3];
    shape(g, c, A);
    shape(g, shade(c, 0.2), [A[2], A[3], A[4], A[5], A[6], A[7], A[8], A[9], R1[4], R1[5], R1[2], R1[3], R1[0], R1[1]]);
    shape(g, shade(c, 0.34), [A[2], A[3], A[4], A[5], A[6], A[7], A[6] - w * 0.2, A[7] + h * 0.16, R1[0], R1[1]]);
    shape(g, shade(c, -0.26), [A[8], A[9], A[10], A[11], A[12], A[13], x + w * 0.26, y, R1[4], R1[5]]);
    wire(g, shade(c, -0.42), 1.4, R1[2], R1[3], R1[2] - w * 0.06, y - h * 0.24, x + w * 0.02, y);
    for (let i = 0; i < w * h * 0.012; i++) F(g, shade(c, r.pick([-0.16, 0.12, -0.3])), x + r.r(-0.7, 0.7) * w, y - r.r(0.08, 0.6) * h, r.i(2, 4), 1.5);
    dim(g, 0.2, x - w * 0.94, y - 3, w * 1.84, 3);
    if (o.top !== undefined)
      for (let i = 0; i < w; i += 2) {
        const u = i / w,
          yy = y - h * (0.92 + 0.08 * Math.sin(u * 3)) + (u > 0.6 ? (u - 0.6) * h * 0.7 : 0) + 1;
        F(g, shade(rgb(o.top), r.r(-0.14, 0.1)), x - w * 0.46 + i * 1.12, yy, 3, r.i(2, 6) * (o.deep || 1));
      }
  }
  /** A splinter of crystal with one bright face. */
  function shard(g, x, w, h, lean, c) {
    c = rgb(c);
    const t = x + lean;
    shape(g, shade(c, -0.24), [x - w, 0, t - w * 0.7, -h * 0.78, t, -h, t + w * 0.7, -h * 0.72, x + w, 0]);
    shape(g, shade(c, 0.24), [x - w, 0, t - w * 0.7, -h * 0.78, t, -h, x - w * 0.1, 0]);
    shape(g, shade(c, 0.6), [x - w * 0.82, -4, t - w * 0.54, -h * 0.76, t - w * 0.3, -h * 0.8, x - w * 0.5, -4]);
    wire(g, shade(c, 0.76), 1.2, t, -h + 2, x - w * 0.1, -2);
  }
  const petals = (g, cs, w, n, r) => {
    for (let i = 0; i < n; i++) F(g, r.pick(cs), r.r(-w, w), r.r(-3, 5), 2, 1.5);
  };

  /* ---------- trees ---------- */
  const OAK = 0x6b4a33;
  /** [half the width, height] in world units: what the picture needs, not what blocks the way. */
  const SIZE = { broad: [28, 60], birch: [22, 64], pine: [20, 75], palm: [36, 62], acacia: [34, 50], cypress: [13, 68], willow: [32, 62], shroom: [24, 56], char: [24, 58], dead: [27, 58], twist: [30, 60], blossom: [30, 58], lolly: [20, 58], apple: [27, 54], crystal: [21, 46], coral: [22, 40], lily: [24, 56], reed: [19, 32] };
  const TREE = {
    broad(g, c, v, r) {
      const k = v * 4;
      root(g, OAK, 9);
      limb(g, OAK, 0, 0, k, -56, 13, 8);
      bark(g, OAK, 0, 11, 44, r, k);
      limb(g, OAK, k * 0.5, -34, k - 26, -62, 7, 3);
      limb(g, OAK, k * 0.6, -38, k + 26, -64, 7, 3);
      leaves(g, c, [[k - 31, -61, 18, 13], [k + 31, -62, 17, 13], [k, -57, 23, 12], [k - 20, -78, 22, 16], [k + 20, -80, 22, 16], [k, -95, 24, 17]], r);
    },
    birch(g, c, v, r) {
      const W = 0xe6e2da;
      for (const [x, h, k, w] of [[7, 84, 8 + v * 3, 6], [-3, 108, -4 + v * 4, 8]]) {
        limb(g, W, x, 0, x + k, -h, w, 3);
        for (let i = 0; i < h / 7; i++) {
          const u = r.r(0.04, 0.9);
          F(g, 0x3a3440, x + k * u - w * 0.4 + r.i(0, 2), -u * h, r.i(2, 5), 1.5);
        }
      }
      limb(g, W, -2, -56, -20, -78, 3, 2);
      limb(g, W, 0, -64, 22, -86, 3, 2);
      leaves(g, shade(rgb(c), 0.12), [[-22, -74, 13, 9], [14, -70, 12, 8], [24, -88, 13, 9], [-18, -92, 13, 10], [6, -94, 15, 10], [-4 + v * 3, -112, 15, 11]], r, [0xf2dc6a, 0xd8e88a]);
    },
    pine(g, c, v, r, q) {
      const snow = q.isl === 'hollowpine';
      c = rgb(c);
      root(g, 0x5a4034, 6);
      limb(g, 0x5a4034, 0, 0, 0, -26, 10, 8);
      const n = 6;
      for (let i = 0; i < n; i++) {
        const y = -15 - i * 20,
          w = 36 - i * 5.2,
          t = y - 34,
          A = [v * i * 0.6, t],
          tips = [];
        for (let k = 0; k <= 8; k++) tips.push(v * i * 0.6 - w + (k * w) / 4 + r.r(-1.5, 1.5), y - (k % 2 ? 7 : 0) - Math.abs(k - 4) * -0.8);
        shape(g, shade(c, -0.34), A.concat(tips));
        shape(g, shade(c, -0.04), A.concat([tips[0], tips[1] - 1, tips[2], tips[3] - 3, tips[4], tips[5] - 2, tips[6], tips[7] - 4, tips[8], tips[9] - 3, tips[10] - w * 0.1, tips[11] - 6]));
        shape(g, shade(c, 0.16), [A[0], A[1], tips[0], tips[1] - 1, tips[2], tips[3] - 5, tips[4] - w * 0.1, tips[5] - 6]);
        for (let k = 0; k < 16; k++) {
          const u = r.r(0.3, 0.98),
            x = A[0] + r.r(-1, 0.9) * w * u;
          F(g, shade(c, x < A[0] ? r.pick([0.26, -0.16]) : r.pick([-0.44, -0.12])), x, lerp(t, y - 4, u), 2, 3);
        }
        if (snow) {
          shape(g, 0xf3f8fd, [A[0], t - 1, A[0] - w * 0.6, t + 21, A[0] - w * 0.34, t + 19, A[0] - w * 0.14, t + 24, A[0] + w * 0.08, t + 18, A[0] + w * 0.36, t + 20]);
          shape(g, 0xc6d6ea, [A[0] + w * 0.02, t + 4, A[0] + w * 0.08, t + 18, A[0] + w * 0.36, t + 20]);
          for (const k of [0, 2, 6]) oval(g, 0xf3f8fd, tips[k * 2] + (k < 4 ? 4 : -4), tips[k * 2 + 1] - 5, 5, 2.5);
        }
      }
    },
    palm(g, c, v, r) {
      c = rgb(c);
      const h = 88,
        k = 13 + v * 8,
        at = u => Math.sin(u * 1.45) * k;
      root(g, 0xa67c52, 7);
      for (let j = 0; j < h; j++) {
        const u = j / h,
          w = lerp(11, 7, u) + (j % 7 < 2 ? 2 : 0),
          b = j % 7 < 2 ? 0x8a6240 : 0xb08a5c;
        F(g, shade(b, -0.3), at(u) - w / 2, -j - 1, w, 1.6);
        F(g, b, at(u) - w / 2, -j - 1, w * 0.68, 1.6);
        F(g, shade(b, 0.26), at(u) - w / 2, -j - 1, w * 0.26, 1.6);
      }
      const X = at(1),
        Y = -h;
      const frond = (dx, up, drop, s) => {
        const L = [];
        for (let i = 0; i <= 26; i++) {
          const t = i / 26,
            x = X + dx * t,
            y = Y - Math.sin(t * Math.PI * 0.72) * up + t * t * drop,
            len = Math.sin(Math.min(1, t * 1.16 + 0.12) * Math.PI) * 13 + 2;
          L.push(x, y);
          for (const [o, q] of [[0, s - 0.24], [1.5, s]]) wire(g, shade(c, q), 2.2, x, y, x + Math.sign(dx) * (4 + o), y + len - o);
        }
        wire(g, shade(c, s + 0.3), 1.6, ...L);
      };
      for (const f of [[-46, 24, 30, -0.26], [45, 25, 32, -0.28], [-22, 34, 6, -0.18], [24, 34, 8, -0.2]]) frond(...f);
      for (const [a, b] of [[-5, 4], [5, 5], [0, 7]]) (oval(g, 0x4a2c1a, X + a, Y + b, 5, 5), oval(g, 0x8a5a34, X + a - 1, Y + b - 1, 3.4, 3.4));
      for (const f of [[-42, 10, 44, 0], [43, 11, 45, -0.04], [-49, 19, 20, 0.1], [50, 20, 22, 0.04], [r.i(-12, 12) || 6, 18, 30, 0.12]]) frond(...f);
    },
    acacia(g, c, v, r) {
      const b = 0x7a5640;
      root(g, b, 8);
      limb(g, b, 0, 0, -4 + v * 3, -34, 11, 8);
      limb(g, b, -4 + v * 3, -32, -34, -66, 7, 3, -4);
      limb(g, b, -4 + v * 3, -32, 32, -68, 7, 3, 4);
      limb(g, b, -2 + v * 3, -34, 4, -70, 6, 3);
      bark(g, b, -2, 9, 34, r);
      leaves(g, c, [[-42, -69, 22, 8], [42, -70, 21, 8], [0, -67, 27, 8], [-24, -78, 25, 9], [24, -79, 25, 9], [0, -87, 24, 8]], r);
    },
    cypress(g, c, v, r) {
      c = rgb(c);
      root(g, OAK, 5);
      limb(g, OAK, 0, 0, 0, -16, 8, 7);
      const h = 122,
        w = u => 19 * Math.pow(Math.sin(Math.PI * Math.pow(1 - u, 0.72)), 0.7);
      for (let j = 0; j < h; j++) {
        const u = j / h,
          q = w(u) + (j % 5 < 2 ? 1.5 : 0);
        F(g, shade(c, -0.34), -q, -10 - j, q * 2, 1.6);
        F(g, shade(c, -0.06), -q, -10 - j, q * 1.36, 1.6);
        F(g, shade(c, 0.12), -q + 1, -10 - j, q * 0.6, 1.6);
      }
      for (let i = 0; i < 190; i++) {
        const u = r(),
          q = w(u),
          x = r.r(-0.95, 0.95) * q;
        F(g, shade(c, x < -q * 0.1 ? r.pick([0.24, 0.3, -0.14]) : r.pick([-0.44, -0.2, 0.04])), x, -10 - u * h, 2, 4);
      }
    },
    willow(g, c, v, r, q) {
      const b = 0x5f4a3e,
        k = v * 4;
      c = rgb(c);
      root(g, b, 10);
      limb(g, b, 0, 0, k, -66, 15, 9, 4);
      bark(g, b, 2, 12, 60, r, k);
      limb(g, b, k, -48, k - 30, -78, 7, 3);
      limb(g, b, k, -50, k + 30, -80, 7, 3);
      const strands = (n, s, y0) => {
        for (let i = 0; i < n; i++) {
          const x = k - 54 + (i * 108) / (n - 1) + r.r(-2, 2),
            e = 1 - Math.pow((x - k) / 60, 2),
            y = y0 - e * 22,
            len = r.i(34, 62) * (0.7 + (1 - e) * 0.5);
          for (let j = 0; j < len; j += 2) F(g, shade(c, s + (j % 6 < 2 ? 0.1 : -0.06)), x + Math.sin(j * 0.07 + i) * 2, y + j, 3, 2.4);
          if (r.chance(0.3)) F(g, q.isl === 'lanternfen' ? 0xffe9a0 : shade(c, 0.4), x, y + len, 3, 3);
        }
      };
      strands(22, -0.3, -74);
      leaves(g, c, [[k - 32, -84, 24, 14], [k + 32, -85, 24, 14], [k, -84, 26, 15], [k - 16, -98, 25, 15], [k + 18, -100, 24, 15], [k, -110, 20, 10]], r);
      strands(17, 0.02, -72);
    },
    shroom(g, c, v, r) {
      c = rgb(c);
      const one = (x, h, w, d, k) => {
        limb(g, 0xe7dcc4, x, 0, x + k, -h, w * 0.36, w * 0.24, k * 0.5);
        shape(g, 0xcabfa4, [x + k * 0.7 - w * 0.24, -h * 0.68, x + k * 0.7 + w * 0.24, -h * 0.68, x + k * 0.7 + w * 0.36, -h * 0.56, x + k * 0.7 - w * 0.36, -h * 0.56]);
        const X = x + k,
          Y = -h;
        oval(g, shade(c, -0.5), X, Y, w * 0.98, w * 0.24);
        for (let i = -6; i < 7; i++) wire(g, 0xd9c8b0, 1.2, X + i * w * 0.05, Y + 1, X + i * w * 0.145, Y + w * 0.18 * Math.cos(i * 0.2));
        g.save();
        g.beginPath();
        g.ellipse(X, Y, w, d, 0, Math.PI, TAU);
        g.ellipse(X, Y, w, w * 0.12, 0, 0, Math.PI);
        g.clip();
        F(g, shade(c, -0.24), X - w, Y - d, w * 2, d + w * 0.2);
        oval(g, c, X - w * 0.14, Y - d * 0.12, w * 0.92, d * 0.92);
        oval(g, shade(c, 0.16), X - w * 0.3, Y - d * 0.36, w * 0.56, d * 0.56);
        for (let i = 0; i < w * 0.34; i++) {
          const a = r.r(-0.9, 0.86) * w,
            b = -r.r(0.06, 0.86) * d * Math.sqrt(1 - (a / w) ** 2),
            s = r.r(1.6, w * 0.12);
          oval(g, 0xb9f2e4, X + a, Y + b, s * 1.2, s * 0.86);
          oval(g, 0xf0fffb, X + a - 1, Y + b - 1, s * 0.6, s * 0.4);
        }
        g.restore();
      };
      one(-30, 22, 13, 11, -3);
      one(30, 32, 16, 14, 4);
      if (v < 0) one(2, 66, 28, 38, -4);
      else if (v > 0) one(0, 74, 42, 20, 5);
      else one(0, 70, 36, 28, 2);
    },
    char(g, c, v, r) {
      const b = 0x2c242c;
      oval(g, 0x4a4248, 0, 0, 26, 6);
      root(g, b, 9);
      limb(g, b, 0, 0, v * 6, -70, 14, 7, 3);
      shape(g, b, [v * 6 - 5, -66, v * 6 - 3, -84, v * 6, -72, v * 6 + 3, -78, v * 6 + 5, -64]);
      fork(g, b, v * 3, -46, -2.4, 26, 6, 1, r);
      fork(g, b, v * 4, -54, -0.7, 28, 6, 1, r);
      for (let i = 0; i < 5; i++) {
        const y = -r.i(4, 58),
          x = v * 6 * (-y / 70) + r.r(-4, 3);
        wire(g, 0xc8401c, 2.6, x, y, x + r.r(-3, 3), y - 7, x + r.r(-3, 3), y - 13);
        wire(g, 0xffb04a, 1.2, x, y - 1, x + 1, y - 7, x, y - 12);
      }
      for (let i = 0; i < 9; i++) F(g, r.pick([0xff8a3c, 0x8a7a80, 0x6a6068]), r.r(-24, 24), r.r(-3, 3), 2, 1.5);
    },
    dead(g, c, v, r) {
      c = shade(rgb(c), 0.06);
      root(g, c, 8);
      limb(g, c, 0, 0, v * 5, -44, 12, 8, v * 3);
      bark(g, c, 0, 10, 42, r, v * 5);
      fork(g, c, v * 5, -42, -1.9 - v * 0.1, 30, 7, 2, r);
      fork(g, c, v * 5, -42, -1.05 - v * 0.1, 28, 6.4, 2, r);
      fork(g, c, v * 3, -28, v > 0 ? -2.8 : -0.36, 22, 4.6, 1, r);
      oval(g, shade(c, -0.6), v * 3, -26, 3, 5);
    },
    twist(g, c, v, r) {
      const b = 0x4a3a56,
        s = v < 0 ? -1 : 1;
      root(g, b, 10);
      limb(g, b, 0, 0, 10 * s, -30, 15, 11, -8 * s);
      limb(g, b, 10 * s, -28, -12 * s, -62, 11, 7, 12 * s);
      limb(g, b, 6 * s, -38, 36 * s, -58, 6, 3, 3);
      limb(g, b, -10 * s, -58, -34 * s, -78, 6, 3);
      limb(g, b, -12 * s, -60, 12 * s, -88, 6, 3);
      oval(g, 0x1b1330, 5 * s, -26, 4, 6);
      leaves(g, c, [[40 * s, -60, 17, 9], [-36 * s, -78, 20, 11], [8 * s, -76, 18, 9], [-10 * s, -96, 22, 12], [18 * s, -94, 19, 11]], r);
      for (const [x, y] of [[38, -48], [-30, -64], [16, -64]]) {
        F(g, 0x2a1c34, x * s, y, 1.4, 9);
        oval(g, 0x7a4a1c, x * s, y + 13, 4.4, 5.6);
        oval(g, 0xffd98a, x * s, y + 13, 3, 4.2);
      }
    },
    blossom(g, c, v, r) {
      const b = 0x5a3a42;
      root(g, b, 8);
      limb(g, b, 0, 0, v * 5, -40, 11, 8, 4);
      bark(g, b, 0, 9, 36, r);
      limb(g, b, v * 5, -38, -30, -66, 7, 3, -3);
      limb(g, b, v * 5, -38, 30, -70, 7, 3, 3);
      limb(g, b, v * 5, -40, 2, -78, 6, 3);
      leaves(g, c, [[-36, -64, 18, 12], [36, -68, 18, 12], [0, -64, 22, 11], [-20, -80, 22, 14], [20, -83, 21, 14], [0, -96, 22, 14]], r, [0xfff4f8, 0xffe0ec, 0xffffff]);
      petals(g, [0xffd0e2, 0xfff4f8, 0xf2a6cc], 46, 34, r);
    },
    lolly(g, c, v, r) {
      const ballAt = (y, s) => {
        bush(g, 0, y, s, s * 0.94, c, r);
        for (let i = 0; i < s * 0.9; i++) {
          const a = r() * TAU,
            d = Math.sqrt(r()) * 0.86,
            x = Math.cos(a) * d * s,
            yy = y + Math.sin(a) * d * s * 0.9,
            q = r.pick([0xffd45a, 0xff6a7a, 0x6ad8e8, 0xfff4d8]);
          oval(g, shade(q, -0.34), x, yy + 1, 2.4, 2.4);
          oval(g, q, x, yy, 1.8, 1.8);
        }
      };
      oval(g, 0x6b4a33, 0, 0, 14, 5);
      for (let j = 0; j < 56; j++) F(g, (j + 60) % 14 < 7 ? 0xc0304a : 0xf6ead0, -4, -j - 1, 8, 1.6);
      for (let j = 0; j < 56; j++) (F(g, 'rgba(22,12,44,.28)', 1.5, -j - 1, 2.5, 1.6), F(g, 'rgba(255,255,255,.3)', -4, -j - 1, 1.5, 1.6));
      if (v < 0) ballAt(-76, 27);
      else if (v === 0) (ballAt(-62, 24), ballAt(-96, 16));
      else for (const [y, s] of [[-54, 25], [-75, 20], [-94, 14], [-108, 8]]) ballAt(y, s);
      const y = v < 0 ? -48 : v === 0 ? -40 : -30;
      shape(g, 0xf2c14e, [0, y, -15, y - 8, -15, y + 7]);
      shape(g, 0xd99a2c, [0, y, 15, y - 8, 15, y + 7]);
      oval(g, 0xffe08a, 0, y, 4, 4);
    },
    apple(g, c, v, r) {
      const k = v * 3;
      root(g, OAK, 9);
      limb(g, OAK, 0, 0, k, -44, 13, 8, 3);
      bark(g, OAK, 0, 11, 38, r);
      limb(g, OAK, k, -30, k - 24, -52, 6, 3);
      limb(g, OAK, k, -32, k + 24, -54, 6, 3);
      const L = [[k - 30, -52, 18, 12], [k + 30, -53, 17, 12], [k, -48, 22, 11], [k - 17, -68, 22, 14], [k + 18, -70, 21, 14], [k, -83, 22, 14]];
      leaves(g, c, L, r);
      for (let i = 0; i < 15; i++) {
        const [x, y, rx, ry] = r.pick(L),
          a = x + r.r(-0.8, 0.8) * rx,
          b = y + r.r(-0.6, 0.8) * ry;
        oval(g, 0x7a1c1c, a, b + 1, 3.4, 3.4);
        oval(g, 0xe0402e, a - 0.4, b, 2.8, 2.8);
        F(g, 0xffb09a, a - 2, b - 2, 1.4, 1.4);
      }
      for (const x of [-26, 22, 32]) (oval(g, 0x7a1c1c, x, 1, 3, 2.6), oval(g, 0xe0402e, x, 0, 2.6, 2.2));
    },
    crystal(g, c, v, r) {
      const L = [[-20, 6, 34, -9], [22, 7, 44, 9], [-8, 9, 70, -7 + v * 4], [9, 10, 88, 4 + v * 5], [-28, 4, 18, -5], [31, 4, 20, 5], [0, 6, 30, 0]];
      oval(g, shade(rgb(c), -0.5), 0, 0, 36, 7);
      for (const [x, w, h, k] of L) shard(g, x + r.i(-1, 1), w, h + r.i(-5, 5), k, c);
      for (const x of [-34, -14, 16, 36]) shard(g, x, 2.6, r.i(6, 11), r.i(-2, 2), shade(rgb(c), 0.14));
    },
    coral(g, c, v, r) {
      c = rgb(c);
      const k = ((v % 4) + 4) % 4;
      oval(g, 0x6a6a70, 0, 0, 20, 6);
      oval(g, 0x8a8a90, -2, -2, 16, 4);
      if (k === 0) {
        for (const a of [-2.3, -1.75, -1.2, -0.7]) fork(g, c, a * 4 + 6, -4, a, 24, 8, 1, r, (x, y) => (oval(g, shade(c, -0.2), x, y, 5, 5), oval(g, shade(c, 0.34), x - 1, y - 1, 3.6, 3.6)));
      } else if (k === 1) {
        for (let i = 0; i <= 14; i++) {
          const a = Math.PI + (i / 14) * Math.PI,
            R1 = 58 + Math.sin(i * 2.1) * 5;
          wire(g, shade(c, i < 7 ? 0.06 : -0.2), 3, 0, -6, Math.cos(a) * R1 * 0.46, -12 + Math.sin(a) * R1 * 0.5, Math.cos(a) * R1 * 0.72, -12 + Math.sin(a) * R1);
        }
        for (const q of [0.4, 0.62, 0.84]) {
          const L = [];
          for (let i = 0; i <= 14; i++) {
            const a = Math.PI + (i / 14) * Math.PI;
            L.push(Math.cos(a) * 58 * 0.72 * q, -12 + Math.sin(a) * 58 * q);
          }
          wire(g, shade(c, 0.2), 2, ...L);
        }
        limb(g, c, 0, 0, 0, -14, 8, 5);
      } else if (k === 2) {
        for (const [x, w, h] of [[-18, 13, 34], [16, 14, 44], [-3, 15, 60], [28, 10, 22], [-29, 9, 18], [6, 12, 26]]) {
          cyl(g, x, 0, w, h, shade(c, r.r(-0.12, 0.1)), 3);
          oval(g, shade(c, 0.24), x, -h, w / 2 + 1, 4.4);
          oval(g, shade(c, -0.6), x, -h, w / 2 - 1.6, 2.8);
        }
      } else {
        g.save();
        g.beginPath();
        g.ellipse(0, 0, 34, 38, 0, Math.PI, TAU);
        g.clip();
        F(g, shade(c, -0.22), -34, -40, 68, 42);
        oval(g, c, -6, -6, 30, 32);
        for (let i = 0; i < 9; i++) {
          const L = [];
          for (let j = -36; j <= 36; j += 6) L.push(j, -4 - i * 5 + Math.sin(j * 0.26 + i * 1.7) * 3);
          wire(g, shade(c, i % 2 ? 0.28 : -0.42), 2, ...L);
        }
        g.restore();
      }
    },
    lily(g, c, v, r) {
      c = rgb(c);
      for (const [x, h, k, s] of [[-14, 46, -12, 0.6], [15, 60, 13, 0.76], [0, 84, v * 6, 1]]) {
        limb(g, shade(c, -0.44), x * 0.4, 0, x + k, -h, 5 * s + 1, 3, k * 0.6);
        const X = x + k,
          Y = -h;
        for (const [n, q, e] of [[7, -0.2, 1], [5, 0.14, 0.8]])
          for (let i = 0; i < n; i++) {
            const a = -Math.PI / 2 + (i / (n - 1) - 0.5) * 2.5 * e,
              x1 = X + Math.cos(a) * 21 * s,
              y1 = Y + Math.sin(a) * 22 * s;
            wire(g, shade(c, q - 0.12), 4.6 * s, X, Y, (X + x1) / 2 + Math.cos(a) * 4, (Y + y1) / 2 - 1, x1, y1 - 3 * s);
            wire(g, shade(c, q + 0.22), 2, X, Y, (X + x1) / 2 + Math.cos(a) * 4, (Y + y1) / 2 - 2, x1, y1 - 4 * s);
          }
        oval(g, 0xfff3b8, X, Y - 4 * s, 5 * s, 4 * s);
        oval(g, 0xffffff, X - 1, Y - 5 * s, 2 * s, 2 * s);
      }
    },
    reed(g, c, v, r) {
      c = rgb(c);
      oval(g, shade(c, -0.5), 0, 0, 30, 5);
      for (let i = 0; i < 21; i++) {
        const x = -28 + i * 2.8,
          h = r.i(26, 48),
          k = (x / 28) * 12 + r.r(-5, 5);
        wire(g, shade(c, r.pick([-0.3, -0.12, 0.06, 0.2])), 2.4, x, 0, x + k * 0.4, -h * 0.6, x + k, -h);
      }
      for (const x of [-20, -7, 6, 19]) {
        const h = r.i(38, 54);
        wire(g, shade(c, -0.2), 1.8, x, 0, x + v * 2, -h);
        F(g, 0x4a2c1c, x + v * 2 - 2.5, -h - 1, 6, 13);
        F(g, 0x8a5a34, x + v * 2 - 2, -h, 3, 11);
        F(g, 0xd8c08a, x + v * 2, -h - 5, 1.4, 5);
      }
    },
  };
  /** The same kind of tree is a different green on every island. */
  const HUE = {
    brinehook: { palm: '#5c9a4e', broad: '#4f8f4c', reed: '#8a9a5a' },
    thistledown: { broad: '#7faa48', birch: '#a8bc4a' },
    tombola: { palm: '#6aa84a', lolly: '#3f8a4c' },
    lanternfen: { shroom: '#8d6bb8', willow: '#4f8a62', reed: '#7a9a62', dead: '#54465a' },
    orchardback: { apple: '#5f9a4c', broad: '#74ac52' },
    vireglass: { crystal: '#f2a6cc', blossom: '#f4b2d0' },
    hollowpine: { pine: '#3f6f62', birch: '#c4c27a' },
    paperwick: { cypress: '#4f7a52', broad: '#7a9460' },
    kettledrum: { acacia: '#a6963e', dead: '#8a6e5c', broad: '#a6963e' },
    gloamharbour: { twist: '#6a5a9a', dead: '#5a4a66' },
    toll: { crystal: '#4fd0c0', lily: '#62d8d0' },
    nowhere: { dead: '#463c54' },
    wreckchoir: { dead: '#7a6656', reed: '#93a06c' },
    hermit: { broad: '#5f9a5c', palm: '#5fa04e' },
  };
  /** The picture of a tree prop. */
  function tree(q) {
    const S = SIZE[q.tt],
      c = (HUE[q.isl] && HUE[q.isl][q.tt]) || q.c;
    return th(`tree|${q.tt}|${q.v || 0}|${c}|${q.isl === 'hollowpine' || q.isl === 'lanternfen' ? q.isl : ''}`, S[0] * 2 + 4, S[1] + 2, 6, g => TREE[q.tt](g, c, q.v || 0, R_(q.tt + (q.v || 0)), q));
  }

  /* ---------- things that lie about ---------- */
  /** Which of n shapes this one is: decided by where it stands. */
  const nth = (q, n) => (strHash(`${Math.round(q.x)},${Math.round(q.y)}`) >>> 3) % n;
  const TOP = { hollowpine: 0xf3f8fd, cinderquay: 0x5a3a34, vireglass: 0xf6dcc0, toll: 0x3f9a90, gloamharbour: 0x5a6a8a, lanternfen: 0x5f8a4a, thistledown: 0x7aa84a, orchardback: 0x7aa84a, brinehook: 0x6a9a4a, paperwick: 0x8a9a6a, hermit: 0x7aa86a };
  const chestArt = q => {
    const open = !!(G && G.done[q.id]),
      t = q.tier || 1,
      W = [0x8a4f2d, 0x7a4430, 0x6a2c3a][t - 1],
      M = [0x8a8698, 0xb8bcc8, 0xf2c14e][t - 1];
    return th(`chest2|${t}|${open ? 1 : 0}`, 28, 30, 3, g => {
      const w = 20 + t * 2,
        h = 20;
      if (open) {
        shape(g, shade(W, -0.36), [-w, -h, w, -h, w - 3, -h - 24, -w + 3, -h - 24]);
        shape(g, shade(W, -0.06), [-w + 3, -h - 4, w - 3, -h - 4, w - 6, -h - 21, -w + 6, -h - 21]);
        F(g, M, -w, -h - 3, w * 2, 3);
        F(g, 0x1a1024, -w + 2, -h - 2, w * 2 - 4, 7);
        for (let i = 0; i < 5; i++) F(g, i % 2 ? 0xf2c14e : 0xffe9a0, -w + 6 + i * 7, -h + 2, 3, 2);
      } else {
        for (let j = 0; j < 14; j++) {
          const k = Math.sin((j / 14) * Math.PI * 0.5);
          F(g, shade(W, 0.24 - j * 0.018), -w + (1 - k) * 3, -h - 15 + j, (w - (1 - k) * 3) * 2, 1.6);
        }
        for (const x of [-w + 5, w - 9]) F(g, M, x, -h - 14, 4, 14);
        F(g, shade(rgb(M), -0.24), -w, -h - 2, w * 2, 3);
      }
      clad(g, 'plank', W, -w, -h + 1, w * 2, h - 1);
      dim(g, 0.24, w - 9, -h, 9, h);
      for (const x of [-w, w - 5]) (F(g, M, x, -h + 1, 5, h - 1), F(g, shade(rgb(M), 0.3), x, -h + 1, 1, h - 1));
      F(g, shade(rgb(M), -0.2), -w, -3, w * 2, 3);
      if (!open) {
        F(g, shade(rgb(M), -0.4), -6, -h - 5, 12, 13);
        F(g, M, -5, -h - 5, 10, 11);
        F(g, 0x1a1024, -1, -h - 1, 2.6, 5);
      }
      if (t === 3) for (const x of [-14, 13]) (oval(g, 0x7a1c3a, x, -10, 3.4, 3.4), oval(g, 0xff6a8a, x - 0.6, -10.6, 2, 2));
    });
  };
  /** What a place in the hills looks like depends on the hills. */
  function mouth(q) {
    const isl = q.isl || (R.z && R.z.isle);
    return th(`cave2|${q.c}|${isl}|${q.act}`, 84, 66, 7, g => {
      const c = rgb(q.c),
        r = R_('mouth' + isl),
        top = TOP[isl];
      if (q.act === 'exit') {
        // daylight, from the inside: a slope up and out
        boulder(g, -46, 26, 66, shade(c, -0.1), r);
        boulder(g, 48, 24, 60, shade(c, -0.16), r);
        shape(g, shade(c, -0.3), [-52, 0, -48, -92, -24, -118, 20, -120, 48, -96, 52, 0]);
        shape(g, 0xf6efcf, [-26, 0, -30, -56, -16, -86, 12, -90, 28, -62, 28, 0]);
        shape(g, 0xffffff, [-16, -18, -18, -56, -8, -76, 8, -78, 17, -58, 17, -18]);
        for (let i = 0; i < 4; i++) F(g, shade(c, 0.28 - i * 0.1), -27 + i * 2, -6 - i * 7, 54 - i * 4, 4);
        return;
      }
      boulder(g, -60, 21, 34, shade(c, -0.06), r, { top });
      boulder(g, 61, 20, 40, shade(c, -0.1), r, { top });
      // the hill itself
      const H = [-58, 0, -62, -36, -50, -74, -30, -100, 0, -114, 32, -104, 52, -78, 61, -40, 58, 0];
      shape(g, c, H);
      shape(g, shade(c, 0.18), [-62, -36, -50, -74, -30, -100, 0, -114, 32, -104, 14, -88, -16, -80, -34, -60, -44, -34]);
      shape(g, shade(c, 0.34), [-50, -74, -30, -100, 0, -114, 10, -106, -20, -92, -40, -66]);
      shape(g, shade(c, -0.26), [32, -104, 52, -78, 61, -40, 58, 0, 36, 0, 40, -44, 24, -74, 14, -88]);
      for (const p of [[-44, -34, -52, -10], [40, -44, 48, -20], [14, -88, 8, -98], [-34, -60, -26, -68]]) wire(g, shade(c, -0.44), 1.6, ...p);
      for (let i = 0; i < 70; i++) {
        const x = r.r(-54, 54),
          y = -r.r(2, 100 * (1 - (x / 70) ** 2));
        F(g, shade(c, r.pick([-0.3, -0.14, 0.14, 0.26])), x, y, r.i(2, 5), 1.6);
      }
      // the way in
      shape(g, shade(c, -0.46), [-33, 0, -35, -38, -22, -62, 6, -67, 28, -50, 35, 0]);
      shape(g, 0x0f0a18, [-27, 0, -29, -36, -18, -55, 6, -60, 23, -45, 29, 0]);
      shape(g, 0x241a30, [-27, 0, -29, -36, -18, -55, -12, -52, -20, -34, -17, 0]);
      for (let i = 0; i < 3; i++) F(g, shade(c, -0.3 - i * 0.16), -24 + i * 3, -4 - i * 6, 48 - i * 6, 3);
      if (top !== undefined)
        for (let x = -50; x < 50; x += 2) {
          const y = -112 * Math.pow(Math.cos((x / 60) * 1.18), 0.62) + 2;
          F(g, shade(rgb(top), r.r(-0.12, 0.12)), x, y, 3, isl === 'hollowpine' ? r.i(5, 13) : r.i(2, 8));
        }
      // each island hangs something of its own over the door
      if (isl === 'hollowpine') for (let i = 0; i < 9; i++) shape(g, i % 2 ? 0xe4f2fc : 0xa8cce8, [-25 + i * 6, -50 + Math.abs(i - 4) * 3, -20 + i * 6, -50 + Math.abs(i - 4) * 3, -22.5 + i * 6, -34 + Math.abs(i - 4) * 3 + r.i(0, 8)]);
      else if (isl === 'cinderquay') {
        oval(g, 'rgba(255,110,40,.5)', 0, -8, 24, 14);
        oval(g, 'rgba(255,190,90,.6)', 0, -4, 16, 7);
        for (const p of [[-46, -20, -38, -40, -44, -58], [44, -30, 36, -52, 42, -66]]) (wire(g, 0xc8401c, 3, ...p), wire(g, 0xffb04a, 1.4, ...p));
      } else if (isl === 'vireglass' || isl === 'toll') {
        const k = isl === 'toll' ? 0x4fd0c0 : 0xf2a6cc;
        for (const [x, w, h, l] of [[-44, 5, 26, -6], [-36, 4, 16, 3], [42, 6, 32, 7], [50, 4, 18, 4]]) shard(g, x, w, h, l, k);
      } else if (isl === 'lanternfen') {
        for (const [x, y] of [[-20, -46], [2, -52], [20, -40]]) {
          F(g, 0x2a1c34, x, y - 8, 1.4, 9);
          F(g, 0x4a3226, x - 4, y, 9, 12);
          F(g, 0xffd98a, x - 2.5, y + 2, 6, 8);
        }
      } else if (isl === 'gloamharbour') {
        oval(g, 0xd8cfb8, 0, -78, 13, 12);
        F(g, 0xd8cfb8, -8, -70, 16, 9);
        for (const x of [-5, 5]) oval(g, 0x1b1330, x, -78, 3.6, 4.4);
        for (const x of [-5, -1, 3]) F(g, 0x1b1330, x, -65, 1.6, 4);
      } else if (isl === 'tombola') {
        for (let i = 0; i < 9; i++) shape(g, [0xc0304a, 0xf2c14e, 0x2f8f9a][i % 3], [-32 + i * 7, -56 + Math.abs(i - 4) * 4, -25 + i * 7, -56 + Math.abs(i - 4) * 4, -28.5 + i * 7, -44 + Math.abs(i - 4) * 4]);
      } else if (isl === 'paperwick') {
        F(g, 0xf0ece0, -22, -82, 44, 14);
        F(g, 0x26315a, -19, -79, 30, 2);
        F(g, 0x26315a, -19, -75, 38, 2);
        F(g, 0xc0304a, 10, -80, 8, 8);
      } else
        for (const x of [-30, -20, 18, 28]) {
          const n = r.i(8, 18);
          for (let j = 0; j < n; j += 3) (F(g, 0x4a7a3a, x + Math.sin(j) * 1.5, -54 + Math.abs(x) * 0.5 + j, 2, 3), F(g, 0x7ab04a, x + (j % 2 ? 2 : -2), -54 + Math.abs(x) * 0.5 + j, 2.4, 2));
        }
      // somebody has tried to help
      F(g, 0x5a3b28, -52, -28, 4, 28);
      shape(g, 0xa87848, [-68, -34, -36, -38, -35, -25, -67, -21]);
      for (const [x, y, w] of [[-63, -31, 9], [-51, -33, 11], [-61, -26, 14], [-45, -28, 6]]) F(g, 0x3a2418, x, y, w, 2);
    });
  }
  /** Two eyes, now and then, a long way in. */
  const eyes = (g, x, y, now, q) => {
    if (q.act === 'exit') return;
    const k = (now * 0.13 + (q.x % 7) * 0.1) % 1;
    if (k > 0.24 || (k > 0.1 && k < 0.115)) return;
    g.fillStyle = '#ffe08a';
    g.fillRect(x - 3, y - 13, 1.5, 1.5);
    g.fillRect(x + 1, y - 13, 1.5, 1.5);
  };
  const FACC = { ledger: 0x33427a, pirate: 0x8a2f3a, choir: 0x3f8f88, free: 0x2f7f80, beast: 0x7a6a50 };

  /* ---------- lookouts ---------- */
  /** What each island makes its lookout of: timber, floor, roof (kind and colour), flag, and one thing nobody else has up there. */
  const WATCH = {
    brinehook: { c: 0x7a5436, d: 0x9a7448, roof: 'sail', rc: 0x2f7f80, f: ['#c8452f', '#f0e6d0'] },
    thistledown: { c: 0x8a6a44, d: 0xa8845a, roof: 'thatch', rc: 0xc9974a, f: ['#b5803a', '#e8c878'] },
    tombola: { c: 0xb8453a, d: 0xe0c090, roof: 'stripe', rc: 0xc0304a, f: ['#2f7f80', '#f2c14e'],
      x(g) {
        for (let i = 0; i < 8; i++) oval(g, [0xf2c14e, 0x3f9a96, 0xe06a8a][i % 3], -30 + i * 8.6, -112 + Math.sin((i / 7) * Math.PI) * 6, 3, 3.4);
      } },
    lanternfen: { c: 0x5a4a3a, d: 0x7a6448, roof: 'cap', rc: 0xa0463c, f: ['#4f7050', '#8ab85a'],
      over(g, x, y, now) {
        lamp(g, x - 14, y - 92 + Math.sin(now * 1.3), 2.4, '#c9ffb0', 0.6 + 0.2 * Math.sin(now * 2.1));
        lamp(g, x + 12, y - 94 + Math.sin(now * 1.1 + 2), 1.8, '#ffe08a', 0.55 + 0.2 * Math.sin(now * 1.7));
      } },
    cinderquay: { c: 0x4a4656, d: 0x5f5a68, m: 'metal', roof: 'metal', rc: 0x6b5f63, f: ['#8a3a22', '#e4572e'],
      x(g) {
        for (const x of [-32, 29]) for (let y = -110; y < -10; y += 25) F(g, 0x9a93a4, x, y, 3, 3);
      } },
    orchardback: { c: 0x7d5a3a, d: 0xa8845a, roof: 'leaf', rc: 0x6f9a4a, f: ['#c0304a', '#f0e6cc'],
      x(g, r) {
        for (const x of [-24, 18]) (F(g, 0x5a3b28, x, -138, 12, 8), oval(g, 0xc8452f, x + 3, -140, 3, 3), oval(g, 0xe06a4a, x + 8, -140, 3, 3));
      } },
    vireglass: { c: 0x9a7a5a, d: 0xc8a880, roof: 'glass', rc: 0x7fc8c0, f: ['#d890a8', '#f6d0dc'] },
    hollowpine: { c: 0x6a4a34, d: 0x8a6a4a, roof: 'shingle', rc: 0x5a6a7a, snow: 1, f: ['#33547a', '#9fc8e0'],
      over(g, x, y, now) {
        lamp(g, x - 11, y - 93, 2.2, '#ffc46a', 0.62 + 0.08 * Math.sin(now * 7));
        flutter(g, x + 16.5, y - 118, 15, 9, ['#33547a', '#9fc8e0'], now, 2, x);
      } },
    paperwick: { c: 0xd8cfb8, d: 0xb8ac90, roof: 'slate', rc: 0x4a5f8a, f: ['#1f2a4f', '#33427a'],
      x(g) {
        F(g, 0x26315a, -10, -112, 20, 14);
        F(g, 0xf6f0dc, -8, -110, 16, 10);
        for (let i = 0; i < 3; i++) F(g, 0x4a4a5a, -6, -108 + i * 3, 12, 1);
      } },
    kettledrum: { c: 0x8a6a44, d: 0xa8845a, roof: 'drum', rc: 0xd8b98a, f: ['#c98a2c', '#f2c14e'],
      over(g, x, y, now) {
        F(g, 0xc87a3c, x - 0.75, y - 126, 1.5, 12);
        F(g, 0xf0a868, x - 0.75, y - 126, 0.5, 12);
        if (hash2(Math.floor(now * 3), 7) > 0.86) VFX.star(g, x, y - 126, 6, 5, now * 9, 0.2, '#dff6ff');
      } },
    gloamharbour: { c: 0x3a3448, d: 0x4f4a5e, roof: 'torn', rc: 0x6a2f52, f: ['#1f1a28', '#4a3f6a'],
      over(g, x, y, now) {
        lamp(g, x + 12, y - 92 + Math.sin(now * 1.6) * 0.6, 2.2, '#c890ff', 0.55 + 0.15 * Math.sin(now * 3));
        flutter(g, x + 16.5, y - 118, 15, 9, ['#1f1a28', '#4a3f6a'], now, 2, x);
      } },
    toll: { c: 0x2f6a68, d: 0x4f8f8a, roof: 'slate', rc: 0x3f9a90, f: ['#b08a2c', '#e0bc50'],
      x(g) {
        F(g, 0x2a2034, -1, -204, 2, 10);
        shape(g, 0x9a7428, [-9, -178, -6, -194, 6, -194, 9, -178]);
        F(g, 0xf2c14e, -6, -193, 3, 14);
      } },
  };
  /** The roof over a lookout: eaves 101 units up, where a tall captain clears them. */
  function top(g, K, r) {
    const c = K.rc,
      L = -204,
      cut = (pts, f) => {
        g.save();
        g.beginPath();
        pts.forEach((v, i) => i % 2 || g[i ? 'lineTo' : 'moveTo'](v, pts[i + 1]));
        g.clip();
        f();
        g.restore();
      };
    if (K.roof === 'sail' || K.roof === 'torn') {
      const P = [-46, L + 2, 0, L - 30, 46, L + 2, 36, L + 6, 21, L + 2, 6, L + 7, -8, L + 2, -22, L + 7, -35, L + 2];
      shape(g, shade(c, -0.42), P.map((v, i) => (i % 2 ? v + 3 : v * 1.02)));
      cut(P, () => {
        F(g, c, -48, L - 32, 96, 42);
        glow(g, 0.16, -48, L - 32, 44, 42);
        dim(g, 0.2, 14, L - 32, 40, 42);
        for (const x of [-30, -14, 14, 30]) wire(g, shade(c, -0.24), 1.6, 0, L - 30, x * 1.5, L + 8);
        if (K.roof === 'torn') for (const [x, y] of [[-20, -8], [16, -4], [26, 2]]) oval(g, shade(c, -0.6), x, L + y, 5, 3);
      });
    } else if (K.roof === 'cap') {
      oval(g, shade(c, -0.5), 0, L - 4, 46, 20);
      cut([-60, L - 40, 60, L - 40, 60, L + 3, -60, L + 3], () => {
        oval(g, c, 0, L, 45, 27);
        oval(g, shade(c, 0.2), -12, L - 10, 24, 11);
        for (const [x, y, q] of [[-28, -6, 5], [-8, -18, 4], [14, -9, 6], [31, -3, 4], [-15, -4, 3]]) oval(g, 0xf0e0c0, x, L + y, q, q * 0.66);
      });
      F(g, 0xe0c8a0, -40, L + 1, 80, 4);
      for (let x = -38; x < 40; x += 5) F(g, 0xb89a74, x, L + 1, 1.4, 4);
    } else if (K.roof === 'drum') {
      F(g, 0x5a3f24, -40, L - 12, 80, 18);
      F(g, 0x8a6238, -40, L - 12, 60, 18);
      F(g, 0xb58a50, -38, L - 12, 14, 18);
      for (let i = 0; i < 8; i++) wire(g, 0xf0e0c0, 1.6, -38 + i * 10, L - 11, -33 + i * 10, L + 5, -28 + i * 10, L - 11);
      oval(g, 0x8a6238, 0, L - 13, 41, 10);
      oval(g, c, 0, L - 14, 39, 8.6);
      oval(g, shade(c, 0.16), -6, L - 16, 24, 4.6);
    } else {
      // a hipped roof in whatever they roof things with
      const P = [-46, L + 3, -26, L - 27, 26, L - 27, 46, L + 3],
        mat = { leaf: 'thatch' }[K.roof] || K.roof;
      shape(g, shade(c, -0.55), P.map((v, i) => (i % 2 ? v + (v > L ? 3 : -2) : v * 1.03)));
      cut(P, () => {
        clad(g, mat, c, -50, L - 30, 100, 36);
        glow(g, 0.12, -50, L - 30, 40, 36);
        dim(g, 0.24, 18, L - 30, 34, 36);
      });
      if (K.roof === 'leaf') for (let i = 0; i < 26; i++) oval(g, shade(c, r.pick([-0.2, 0, 0.16, 0.26])), r.r(-42, 42), L + r.r(-24, 4), r.r(3, 7), r.r(2, 4));
      F(g, shade(c, 0.26), -26, L - 28, 52, 2.4);
      F(g, shade(K.c, -0.3), -45, L + 3, 90, 3);
      if (K.snow) {
        shape(g, 0xf4f9ff, [-40, L - 6, -27, L - 30, 27, L - 30, 40, L - 6, 30, L - 10, 20, L - 5, 8, L - 11, -6, L - 6, -18, L - 11, -30, L - 5]);
        shape(g, 0xcfdfee, [8, L - 11, 20, L - 5, 30, L - 10, 40, L - 6, 27, L - 30, 14, L - 30]);
        for (let i = 0; i < 9; i++) F(g, 0xdff0ff, -42 + i * 10, L + 5, 1.6, 4 + ((i * 7) % 5));
      }
    }
  }

  const T_ = {
    rock: {
      r: 9,
      art: q => {
        const k = nth(q, 4);
        return th(`rock2|${q.c}|${k}|${q.isl || ''}`, 40, 28, 4, g => {
          const r = R_('rock' + k),
            c = rgb(q.c === undefined ? 0x7d7f8c : q.c),
            o = { top: TOP[q.isl], deep: q.isl === 'hollowpine' ? 1.6 : 0.8 };
          if (k === 0) (boulder(g, 14, 18, 22, shade(c, -0.08), r, o), boulder(g, -8, 24, 40, c, r, o));
          else if (k === 1) (boulder(g, 2, 32, 30, c, r, o), boulder(g, -27, 9, 11, shade(c, 0.06), r));
          else if (k === 2) (boulder(g, -10, 16, 48, shade(c, -0.04), r, o), boulder(g, 12, 20, 28, c, r, o), boulder(g, 31, 7, 9, shade(c, 0.08), r));
          else (boulder(g, 10, 22, 34, shade(c, -0.05), r, o), boulder(g, -16, 17, 22, c, r, o), boulder(g, 33, 6, 8, c, r));
          if (q.isl === 'cinderquay') (wire(g, 0xc8401c, 2.6, -14, -4, -8, -16, -13, -26), wire(g, 0xffb04a, 1.2, -14, -5, -8, -16, -12, -25));
          if (q.isl === 'vireglass' || q.isl === 'toll') (shard(g, 24, 4, 20, 4, q.isl === 'toll' ? 0x4fd0c0 : 0xf2a6cc), shard(g, 30, 3, 13, 4, q.isl === 'toll' ? 0x4fd0c0 : 0xf2a6cc));
        });
      },
    },
    cave: { hw: 34, dep: 20, light: 0, art: mouth, over: eyes },
    chest: {
      r: 7,
      art: chestArt,
      over(g, x, y, now, q) {
        // a glint, so it is noticed
        if (G.done[q.id]) return;
        const k = (now * 0.45 + (q.x % 5) * 0.2) % 1;
        if (k > 0.2) return;
        const s = Math.sin((k / 0.2) * Math.PI) * 4;
        g.fillStyle = '#fff6cf';
        g.fillRect(x + 6 - s, y - 17, s * 2, 0.8);
        g.fillRect(x + 5.6, y - 16.6 - s, 0.8, s * 2);
      },
    },
    dig: {
      noShade: 1,
      art: () =>
        th('dig2', 30, 18, 6, g => {
          oval(g, 0x5a3f28, 0, 2, 26, 8);
          oval(g, 0x8a6440, -2, -3, 21, 8);
          oval(g, 0xb58e5a, -5, -6, 13, 4);
          for (const [x, y] of [[-20, 3], [16, 4], [8, -8], [-11, 5], [21, 0]]) oval(g, 0x7a5836, x, y, 3, 2);
          wire(g, 0x5a1c1c, 7, -11, -26, 11, -6);
          wire(g, 0x5a1c1c, 7, 11, -26, -11, -6);
          wire(g, 0xc0392b, 4.4, -11, -27, 11, -7);
          wire(g, 0xc0392b, 4.4, 11, -27, -11, -7);
        }),
    },
    tablet: {
      r: 9,
      art: q => {
        const v = q.v || 0;
        return th('tablet2|' + v, 34, 50, 5, g => {
          const r = R_('tab' + v),
            c = 0x4f6a86;
          boulder(g, -20, 11, 13, shade(c, -0.1), r);
          boulder(g, 21, 9, 10, shade(c, -0.16), r);
          shape(g, shade(c, -0.36), [-21, 0, -23, -62, -15, -84, 3, -94, 18, -84, 23, -58, 21, 0]);
          shape(g, c, [-21, 0, -23, -62, -15, -84, 3, -94, 12, -86, 15, -58, 13, 0]);
          shape(g, shade(c, 0.24), [-21, -2, -23, -62, -15, -84, 3, -94, 5, -90, -12, -80, -18, -60, -16, -2]);
          wire(g, 0x1f3046, 3, -9, -72, -2, -80, 6, -72, -2, -64, -9, -72);
          wire(g, 0x7df9e9, 1.6, -9, -72, -2, -80, 6, -72, -2, -64, -9, -72);
          for (let i = 0; i < 5; i++) {
            const x = -13 + r.i(0, 4),
              w = r.i(9, 19);
            F(g, 0x1f3046, x, -54 + i * 10, w, 3);
            F(g, 0x7df9e9, x, -54 + i * 10, w * r.r(0.4, 1), 1.6);
          }
          for (let i = 0; i < 14; i++) F(g, r.pick([0x5f9a5a, 0x7ab86a, 0x4a7a4a]), r.r(-21, 14), -r.r(0, 16), r.i(3, 7), 3);
        });
      },
      over(g, x, y, now, q) {
        const on = q.act === 'hum' || (G && !G.verses.includes(q.v));
        if (!on) return;
        g.save();
        g.globalCompositeOperation = 'lighter';
        g.globalAlpha = 0.1 + Math.sin(now * 2.4 + q.x) * 0.06;
        g.fillStyle = '#4fe8d8';
        g.beginPath();
        g.ellipse(x - 1, y - 24, 16, 24, 0, 0, TAU);
        g.fill();
        g.restore();
      },
    },
    fire: Object.assign({}, THING.campfire, {
      art: () =>
        th('campfire2', 46, 40, 10, g => {
          for (let i = 0; i < 9; i++) {
            const a = (i / 9) * TAU;
            oval(g, 0x5a5664, Math.cos(a) * 26, -4 + Math.sin(a) * 11, 7, 5.4);
            oval(g, 0x9a96a0, Math.cos(a) * 26 - 1, -6 + Math.sin(a) * 11, 5, 3.6);
          }
          for (const [a, b, c, d] of [[-15, 2, 12, -12], [15, 2, -12, -12], [-3, 5, 3, -16]]) (wire(g, 0x3a2418, 8, a, b, c, d), wire(g, 0x7a4a2e, 5, a, b - 1, c, d - 1));
          oval(g, 0xff8a3c, 0, -7, 10, 4);
          // a pot on a tripod, and supper in it
          for (const p of [[-34, 2, 0, -70], [34, 2, 0, -70]]) (wire(g, 0x2a2030, 5, ...p), wire(g, 0x6a5a5a, 2.4, ...p));
          F(g, 0x2a2030, -1, -70, 2, 26);
          oval(g, 0x1f1a26, 0, -36, 14, 11);
          oval(g, 0x3a3444, -3, -38, 9, 8);
          oval(g, 0x1f1a26, 0, -45, 13, 4);
          oval(g, 0xb8843c, 0, -45, 10, 2.6);
        }),
      steam: [0, 24],
    }),
    /* ----- where people sleep who are not welcome in town ----- */
    camptent: {
      hw: 21,
      dep: 16,
      art: q =>
        th(`ctent|${q.c}|${q.v || 0}`, 60, 48, 4, g => {
          const c = rgb(q.c === undefined ? 0xb8a888 : q.c),
            r = R_('ctent' + (q.v || 0));
          shape(g, shade(c, -0.34), [0, -84, 44, -2, 50, 0, 20, 0]);
          shape(g, c, [0, -84, -50, 0, 34, 0]);
          shape(g, shade(c, 0.16), [0, -84, -50, 0, -26, 0]);
          shape(g, 0x1f1626, [1, -58, -14, 0, 17, 0]);
          shape(g, shade(c, -0.18), [1, -60, 17, 0, 27, 0]);
          shape(g, shade(c, 0.24), [1, -60, -14, 0, -21, 0]);
          for (const p of [[0, -84, -50, 0], [0, -84, 50, 0]]) wire(g, shade(c, -0.44), 1.6, ...p);
          wire(g, 0x5a3b28, 4, -6, -92, 3, -78);
          wire(g, 0x5a3b28, 4, 8, -92, -2, -78);
          for (const [x, y] of [[-30, -14], [-22, -36], [33, -16]]) {
            const k = shade(c, r.pick([-0.24, 0.3, -0.4]));
            F(g, k, x, y, 12, 10);
            for (let i = 0; i < 12; i += 3) (F(g, 0x2a2030, x + i, y - 1, 1.4, 1.6), F(g, 0x2a2030, x + i, y + 9, 1.4, 1.6));
          }
          for (const s of [-1, 1]) (wire(g, 0xd8cba8, 1.2, s * 44, -8, s * 56, 1), F(g, 0x5a3b28, s * 56 - 1, -4, 3, 6));
        }),
    },
    logseat: {
      hw: 13,
      dep: 5,
      art: () =>
        th('logseat', 34, 13, 4, g => {
          F(g, shade(OAK, -0.36), -26, -15, 52, 15);
          F(g, OAK, -26, -16, 52, 10);
          F(g, shade(OAK, 0.2), -26, -16, 52, 3);
          for (const x of [-18, -4, 9]) F(g, shade(OAK, -0.5), x, -9, 9, 1.4);
          oval(g, shade(OAK, -0.4), 26, -8, 5, 8);
          oval(g, 0xc9a06a, 26, -8, 4, 6.4);
          oval(g, 0x8a6240, 26, -8, 2, 3.4);
          for (const x of [-20, -13]) F(g, 0x6a9a4a, x, -17, 6, 3);
        }),
    },
    arms: {
      hw: 14,
      dep: 5,
      art: q =>
        th('arms' + (q.v || 0), 38, 34, 3, g => {
          for (const x of [-26, 26]) limb(g, 0x7a5436, x, 0, x * 0.8, -46, 6, 5);
          F(g, 0x5a3b28, -28, -42, 56, 5);
          F(g, 0x7a5436, -28, -43, 56, 3);
          F(g, 0x5a3b28, -28, -14, 56, 4);
          for (const [x, k] of [[-18, 0], [-7, 1], [5, 0], [17, 2]]) {
            if (k === 0) (wire(g, 0x5a5664, 5, x, -2, x + 2, -50), wire(g, 0xc8ccd8, 2.6, x, -2, x + 2, -49), F(g, 0xb98a3c, x - 4, -14, 9, 3), F(g, 0x5a3b28, x - 1.5, -12, 4, 9));
            else if (k === 1) (wire(g, 0x7a5436, 3.4, x, 0, x + 1, -62), shape(g, 0xd8dce4, [x - 3, -58, x + 1, -70, x + 5, -58]));
            else (wire(g, 0x7a5436, 4, x, 0, x, -50), shape(g, 0xb8bcc8, [x, -52, x + 11, -56, x + 12, -38, x, -42]));
          }
        }),
    },
    campflag: {
      r: 3,
      noShade: 1,
      art: () =>
        th('campflag', 8, 58, 3, g => {
          F(g, 0x4a3226, -3, -112, 6, 112);
          F(g, 0x8a6240, -3, -112, 2, 112);
          oval(g, 0xd8cfb8, 0, -112, 5, 5);
          oval(g, 0x8a6240, 0, 0, 8, 3);
        }),
      over(g, x, y, now, q) {
        const c = FACC[q.fac] || FACC.pirate;
        flutter(g, x + 1.5, y - 52, 27, 17, [css(shade(c, -0.24)), css(shade(c, 0.1))], now, 2, q.x);
      },
    },
    /** Somebody up a ladder with a spyglass, most of the time. */
    /** A tower with a ladder that can be climbed. Every island builds its own. */
    lookout: {
      hw: 17,
      dep: 12,
      act: 'climb',
      h: 64, // how high the floor is, in world units
      art: q =>
        th('lookout|' + (WATCH[q.isl] ? q.isl : ''), 56, 126, 4, g => {
          const K = WATCH[q.isl] || WATCH.brinehook,
            c = K.c,
            r = R_('watch' + q.isl),
            far = shade(c, -0.3);
          for (const [a, b] of [[-26, -20], [26, 20]]) limb(g, far, a * 0.8, -12, b * 0.8, -126, 6, 5);
          for (const w of [[-22, -20, 19, -66], [22, -20, -19, -66]]) wire(g, shade(c, -0.44), 3, ...w);
          for (const [a, b] of [[-32, -25], [32, 25]]) limb(g, c, a, 0, b, -122, 7, 6);
          for (const w of [[-30, -18, 27, -64], [30, -18, -27, -64], [-28, -66, 25, -112], [28, -66, -25, -112]]) (wire(g, shade(c, -0.5), 5, ...w), wire(g, shade(c, 0.12), 2.6, ...w));
          // the floor, seen a little from above, and the rail at the back of it
          for (const x of [-34, -18, -2, 14, 31]) F(g, shade(c, -0.36), x, -156, 4, 26);
          F(g, shade(c, -0.2), -36, -158, 72, 4);
          F(g, shade(c, -0.3), -36, -145, 72, 2);
          clad(g, K.m || 'plank', K.d, -36, -134, 72, 17);
          dim(g, 0.2, -36, -134, 72, 3);
          F(g, shade(K.d, 0.24), -36, -128, 72, 1.6);
          F(g, shade(K.d, -0.5), -36, -118, 72, 2);
          for (const x of [-33, 30]) (F(g, far, x, -206, 4, 76), F(g, shade(c, 0.1), x, -206, 1.4, 76));
          if (K.x) K.x(g, r, c);
          top(g, K, r);
          // the ladder
          for (const x of [-9, 6]) (F(g, shade(c, -0.44), x, -128, 3.4, 129), F(g, shade(c, 0.26), x, -128, 1.2, 129));
          for (let y = -122; y < 0; y += 11) (F(g, shade(c, 0.26), -8, y, 16, 2), F(g, shade(c, -0.4), -8, y + 2, 16, 1.4));
        }),
      /** The near rail: whoever is up there stands behind it. */
      front(g, x, y, q) {
        const s = th('lookrail|' + (WATCH[q.isl] ? q.isl : ''), 40, 82, -56, h => {
          const c = (WATCH[q.isl] || WATCH.brinehook).c;
          for (const w of [[-36, -10], [10, 36]]) {
            F(h, shade(c, -0.2), w[0], -147, w[1] - w[0], 4);
            F(h, shade(c, 0.24), w[0], -147, w[1] - w[0], 1.4);
            F(h, shade(c, -0.3), w[0], -135, w[1] - w[0], 2);
          }
          for (const a of [-36, -12, 9, 32]) (F(h, shade(c, -0.36), a, -146, 4, 26), F(h, shade(c, 0.14), a, -146, 1.4, 26));
        });
        g.drawImage(s.c, x + s.ox, y + s.oy, s.w, s.h);
      },
      over(g, x, y, now, q) {
        const K = WATCH[q.isl] || WATCH.brinehook;
        if (K.over) K.over(g, x, y, now, q);
        else flutter(g, x + (K.fx || 16.5), y - (K.fy || 118), 15, 9, K.f || ['#1f1a28', '#3a3448'], now, 2, x);
      },
    },
    lamp: {
      r: 3,
      light: 78,
      lz: 28,
      art: () =>
        th('postlamp', 26, 42, 3, g => {
          oval(g, 0x4a4656, 0, 0, 9, 4);
          for (const x of [-6, 3]) oval(g, 0x7d7f8c, x, -2, 4, 3);
          limb(g, 0x6b4a33, 0, 0, -1, -72, 6, 5);
          limb(g, 0x6b4a33, -2, -70, 17, -74, 4, 3);
          wire(g, 0x5a3b28, 2.4, 0, -56, 11, -72);
          F(g, 0x2a2436, 14, -73, 1.6, 7);
          F(g, 0x2a2436, 8, -67, 14, 4);
          F(g, 0x8a5a1c, 9, -64, 12, 15);
          F(g, 0xffd98a, 10.5, -63, 9, 13);
          F(g, 0xfff6d0, 12.5, -60, 5, 8);
          F(g, 0x2a2436, 14.4, -64, 1.4, 15);
          F(g, 0x2a2436, 8, -50, 14, 3);
        }),
      over(g, x, y, now, q) {
        lamp(g, x + 7.4, y - 28.6, 3.4, '#ffc46a', 0.5 + Math.sin(now * 6 + q.x) * 0.07);
      },
    },
    /* ----- in the dark ----- */
    stalag: {
      r: 7,
      art: q => {
        const v = (q.v || 0) % 4;
        return th(`stalag|${q.c}|${v}`, 38, 46, 3, g => {
          const r = R_('stalag' + v),
            c = rgb(q.c);
          oval(g, shade(c, -0.4), 0, 0, 30, 6);
          for (const [x, w, h] of [[[-14, 9, 44], [6, 13, 76], [22, 7, 26]], [[-18, 11, 60], [3, 10, 38], [18, 12, 52]], [[-6, 15, 82], [16, 9, 34], [-24, 6, 20]], [[-16, 8, 26], [2, 12, 48], [20, 9, 66]]][v]) {
            shape(g, shade(c, -0.3), [x - w, 0, x - w * 0.5, -h * 0.5, x, -h, x + w * 0.4, -h * 0.5, x + w, 0]);
            shape(g, shade(c, 0.06), [x - w, 0, x - w * 0.5, -h * 0.5, x, -h, x + w * 0.06, -h * 0.4, x + w * 0.1, 0]);
            shape(g, shade(c, 0.3), [x - w * 0.9, 0, x - w * 0.5, -h * 0.5, x, -h, x - w * 0.24, -h * 0.4, x - w * 0.5, 0]);
            for (let i = 1; i < h / 9; i++) F(g, shade(c, -0.44), x - w * (1 - (i * 9) / h) + 1, -i * 9 + r.i(-1, 1), w * (1 - (i * 9) / h) * 1.2, 1.3);
          }
        });
      },
    },
    glowcap: {
      noShade: 1,
      light: 40,
      lz: 6,
      art: q => {
        const v = (q.v || 0) % 3,
          c = [0x4fd0c0, 0xb07ad9, 0xf2a65a][v];
        return th('glowcap|' + v, 32, 22, 3, g => {
          for (const [x, h, w] of [[-20, 12, 8], [-7, 26, 11], [8, 17, 9], [20, 9, 6]]) {
            F(g, 0xd8d0e0, x - 2, -h, 4, h);
            shape(g, shade(c, -0.3), [x - w, -h + 1, x - w * 0.7, -h - w * 0.7, x, -h - w, x + w * 0.7, -h - w * 0.7, x + w, -h + 1]);
            shape(g, shade(c, 0.24), [x - w, -h, x - w * 0.7, -h - w * 0.7, x, -h - w, x + w * 0.2, -h - w * 0.8, x + w * 0.2, -h]);
            oval(g, 0xffffff, x - w * 0.3, -h - w * 0.5, 1.8, 1.4);
          }
        });
      },
      over(g, x, y, now, q) {
        lamp(g, x - 2, y - 15, 5, ['#4fd0c0', '#b07ad9', '#f2a65a'][(q.v || 0) % 3], 0.24 + Math.sin(now * 1.6 + q.x) * 0.08);
      },
    },
    minecart: {
      hw: 17,
      dep: 9,
      art: () =>
        th('minecart', 50, 30, 5, g => {
          for (let x = -44; x < 44; x += 13) F(g, 0x5a4030, x, 0, 7, 7);
          F(g, 0x4a4656, -48, 0, 96, 2.4);
          F(g, 0x4a4656, -48, 5, 96, 2.4);
          F(g, 0x9a96a8, -48, 0, 96, 1);
          for (let i = 0; i < 12; i++) boulder(g, -21 + i * 3.9, 7, 9 + ((i * 7) % 6), [0x7a7688, 0x8a6a4a, 0xd9b45a][i % 3], THING._.R_('cart' + i), { y: -32 });
          shape(g, 0x3f3a48, [-32, -36, 32, -36, 25, -8, -25, -8]);
          shape(g, 0x6a6478, [-30, -34, 10, -34, 7, -10, -23, -10]);
          F(g, 0x8a8698, -33, -38, 66, 4);
          for (const x of [-22, -6, 10, 24]) (F(g, 0x2a2436, x, -30, 3, 3), F(g, 0xb8b4c4, x, -30, 1.4, 1.4));
          for (const x of [-16, 16]) (oval(g, 0x2a2436, x, -4, 8, 8), oval(g, 0x7a7688, x, -4, 5, 5), oval(g, 0x2a2436, x, -4, 2, 2));
        }),
    },
    /** The way back up from a dive: an anchor, a lamp, and a rope with somebody on the other end of it. */
    diveline: {
      light: 120,
      lz: 40,
      noShade: 1,
      art: () =>
        th('diveline', 40, 34, 5, g => {
          oval(g, 0x3f6f8a, 0, 2, 30, 6);
          wire(g, 0x1f1a28, 10, 0, -52, 0, -2);
          wire(g, 0x6a6478, 6, -1, -52, -1, -3);
          wire(g, 0x1f1a28, 10, -26, -16, -18, -2, 0, 3, 18, -2, 26, -16);
          wire(g, 0x6a6478, 6, -26, -17, -18, -3, 0, 2, 18, -3, 26, -17);
          for (const s of [-1, 1]) shape(g, 0x6a6478, [s * 34, -14, s * 26, -28, s * 19, -13]);
          wire(g, 0x1f1a28, 8, -15, -44, 15, -44);
          wire(g, 0x8a6240, 5, -15, -45, 15, -45);
          oval(g, 0x1f1a28, 0, -58, 7, 7);
          oval(g, 0x3f86a8, 0, -58, 3.4, 3.4);
          F(g, 0x8a5a1c, 9, -40, 12, 15);
          F(g, 0xffe9a0, 11, -38, 8, 11);
        }),
      over(g, x, y, now) {
        g.save();
        g.globalCompositeOperation = 'lighter';
        const G_ = g.createLinearGradient(0, y - 190, 0, y);
        G_.addColorStop(0, 'rgba(190,240,255,.3)');
        G_.addColorStop(1, 'rgba(190,240,255,0)');
        g.fillStyle = G_;
        g.beginPath();
        g.moveTo(x - 9, y - 190);
        g.lineTo(x + 13, y - 190);
        g.lineTo(x + 32, y + 2);
        g.lineTo(x - 28, y + 2);
        g.fill();
        g.restore();
        for (let j = 0; j < 80; j++) {
          const Y = y - 31 - j * 2,
            X = x + Math.sin(now * 0.9 + j * 0.07) * j * 0.05;
          g.fillStyle = j % 2 ? '#e8d8b0' : '#b5a07a';
          g.fillRect(X - 0.8, Y, 1.7, 2.2);
        }
        for (let i = 0; i < 5; i++) {
          const u = (now * 0.24 + i / 5) % 1;
          g.globalAlpha = 0.7 * (1 - u);
          g.strokeStyle = '#d8f6ff';
          g.lineWidth = 0.6;
          g.beginPath();
          g.arc(x + 8 + Math.sin(u * 9 + i * 3) * 4, y - 22 - u * 80, 1 + (i % 3) * 0.7, 0, TAU);
          g.stroke();
        }
        g.globalAlpha = 1;
      },
    },
    /* ----- on the deck of somebody else's ship ----- */
    mast: {
      r: 8,
      art: q =>
        th('mast2|' + (q.c || ''), 122, 142, 6, g => {
          const c = 0x7a5436,
            sail = rgb(q.c || 0xe6dcc0);
          // shrouds down to either side, with the rungs people climb by
          for (const s of [-1, 1]) {
            for (const k of [54, 66, 78]) wire(g, 0x3a2c24, 2, s * 7, -210, s * k, -2);
            for (let i = 1; i < 11; i++) {
              const u = i / 11,
                y = lerp(-206, -8, u);
              wire(g, 0x5a463a, 1.4, s * lerp(7, 54, u), y, s * lerp(7, 78, u), y + 2);
            }
          }
          oval(g, 0x3a2418, 0, 0, 19, 7);
          oval(g, 0x5a4a58, 0, -3, 17, 6);
          limb(g, c, 0, 0, 0, -270, 19, 11);
          for (const y of [-26, -92, -158, -206]) (F(g, 0x3a3444, -10, y, 20, 6), F(g, 0x8a8698, -10, y, 12, 2));
          for (let i = 0; i < 7; i++) F(g, i % 2 ? 0xb5a07a : 0xd8c8a0, -10, -60 - i * 3, 20, 2.4);
          // the yard, and a sail with its sleeves rolled up
          limb(g, shade(c, -0.1), -112, -176, 112, -176, 9, 9);
          for (let i = 0; i < 9; i++) {
            const x = -96 + i * 24,
              w = 14;
            shape(g, shade(sail, -0.24), [x - w, -172, x + w, -172, x + w - 2, -152, x, -146, x - w + 2, -152]);
            shape(g, sail, [x - w, -172, x + w * 0.5, -172, x + w * 0.3, -153, x - w + 3, -154]);
            shape(g, shade(sail, 0.3), [x - w, -172, x - 2, -172, x - 5, -158, x - w + 2, -160]);
            F(g, 0x6b4a33, x + w - 2, -178, 3, 30);
          }
          // somewhere to be sick from
          F(g, 0x5a3b28, -22, -236, 44, 5);
          clad(g, 'plank', 0x8a6240, -20, -256, 40, 21);
          F(g, 0xb58a5a, -22, -258, 44, 4);
          dim(g, 0.24, 6, -254, 14, 19);
        }),
    },
    crate: { r: 8, art: () => th('crate2', 24, 24, 3, g => THING._.crate(g, 0, 0, 34, 28)) },
    barrel: { r: 7, art: () => th('barrel3', 22, 24, 3, g => THING._.barrel(g, 0, 0, 28, 35)) },
    hatch: {
      flat: 1,
      noShade: 1,
      art: () =>
        th('hatch', 62, 26, 24, g => {
          F(g, 0x3a2418, -52, -38, 104, 76);
          F(g, 0x8a6240, -52, -40, 104, 76);
          F(g, 0xb58a5a, -52, -40, 104, 4);
          F(g, 0x1a1018, -44, -32, 88, 60);
          for (let i = 0; i < 10; i++) (F(g, 0x7a5436, -44 + i * 9, -32, 4, 60), F(g, 0xa87848, -44 + i * 9, -32, 1.4, 60));
          for (let i = 0; i < 7; i++) (F(g, 0x7a5436, -44, -32 + i * 9, 88, 4), F(g, 0xa87848, -44, -32 + i * 9, 88, 1.4));
          for (const [x, y] of [[-48, -36], [45, -36], [-48, 31], [45, 31]]) oval(g, 0x3a3444, x, y, 2.4, 2.4);
        }),
    },
    /** A ship's gun, run out: v 1 points up the screen, 0 down it. */
    deckgun: {
      hw: 10,
      dep: 12,
      art: q =>
        th('deckgun' + (q.v ? 1 : 0), 30, 30, 6, g => {
          const m = 0x3f3b4a;
          for (const x of [-15, 10]) (oval(g, 0x2a1c18, x + 2, -4, 6, 7), oval(g, 0x7a5436, x + 2, -5, 5, 6), oval(g, 0x3a2418, x + 2, -5, 2, 2.4));
          clad(g, 'plank', 0x8a5a38, -13, -22, 26, 18);
          F(g, 0xb58a5a, -13, -22, 26, 2);
          if (q.v) {
            // the business end is over the rail
            for (let j = 0; j < 40; j++) {
              const w = lerp(17, 12, j / 40);
              F(g, shade(m, -0.3), -w / 2, -14 - j, w, 1.6);
              F(g, m, -w / 2, -14 - j, w * 0.7, 1.6);
              F(g, shade(m, 0.4), -w / 2 + 2, -14 - j, w * 0.2, 1.6);
            }
            for (const y of [-20, -36]) F(g, shade(m, 0.24), -9, y, 18, 3);
            oval(g, m, 0, -12, 8, 6);
            oval(g, shade(m, 0.4), -2, -14, 3, 2);
            oval(g, 0x8a8698, 0, -5, 3.4, 3.4);
          } else {
            oval(g, m, 0, -38, 8, 6);
            for (let j = 0; j < 26; j++) {
              const w = lerp(12, 18, j / 26);
              F(g, shade(m, -0.3), -w / 2, -38 + j, w, 1.6);
              F(g, m, -w / 2, -38 + j, w * 0.7, 1.6);
              F(g, shade(m, 0.4), -w / 2 + 2, -38 + j, w * 0.2, 1.6);
            }
            oval(g, shade(m, 0.24), 0, -12, 10, 9);
            oval(g, 0x120e18, 0, -11, 6, 5.6);
          }
        }),
    },
    shotrack: {
      hw: 11,
      dep: 5,
      art: () =>
        th('shotrack', 30, 16, 3, g => {
          F(g, 0x5a3b28, -22, -7, 44, 8);
          F(g, 0x8a6240, -22, -8, 44, 3);
          for (const [x, y] of [[-16, -11], [-7, -11], [2, -11], [11, -11], [18, -11], [-11, -18], [-2, -18], [7, -18], [14, -18], [-6, -25], [3, -25]]) (oval(g, 0x1f1a28, x, y, 5, 5), oval(g, 0x4a4656, x - 1, y - 1, 3.4, 3.4), oval(g, 0x8a8698, x - 2, y - 2, 1.4, 1.2));
        }),
    },
    helm: {
      hw: 9,
      dep: 6,
      art: () =>
        th('helm', 34, 42, 4, g => {
          oval(g, 0x3a2418, 0, 0, 13, 5);
          limb(g, 0x7a5436, 0, 0, 0, -34, 12, 9);
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * TAU + 0.2;
            wire(g, 0x3a2418, 5, 0, -48, Math.cos(a) * 28, -48 + Math.sin(a) * 28);
            wire(g, 0xa87848, 3, 0, -48, Math.cos(a) * 28, -48 + Math.sin(a) * 28);
          }
          g.lineWidth = 7;
          g.strokeStyle = '#4a2c1c';
          g.beginPath();
          g.arc(0, -48, 19, 0, TAU);
          g.stroke();
          g.lineWidth = 4;
          g.strokeStyle = '#a8703c';
          g.beginPath();
          g.arc(0, -48, 19, 0, TAU);
          g.stroke();
          oval(g, 0x8a5a1c, 0, -48, 6, 6);
          oval(g, 0xf2c14e, 0, -49, 4, 4);
        }),
    },
    coil: {
      noShade: 1,
      art: () =>
        th('coil', 24, 12, 4, g => {
          for (let i = 0; i < 4; i++) (oval(g, 0x7a6240, 0, 1 - i * 4, 19 - i, 8), oval(g, 0xcfb888, 0, 0 - i * 4, 18 - i, 7));
          oval(g, 0x5a4630, 0, -13, 8, 3.4);
          wire(g, 0x7a6240, 4, 15, -8, 22, 2, 27, 4);
          wire(g, 0xcfb888, 2.4, 15, -9, 22, 1, 27, 3);
        }),
    },
    /* ----- to practise on, to hammer on, and the bell that fell ----- */
    dummy: {
      r: 6,
      art: () =>
        th('straw', 36, 46, 4, g => {
          oval(g, 0x3a2418, 0, 0, 15, 5);
          oval(g, 0x7a5436, 0, -2, 14, 4.6);
          limb(g, 0x7a5436, 0, -2, 0, -58, 5, 4);
          limb(g, 0x7a5436, -25, -47, 25, -47, 4, 4);
          // straw at the cuffs
          for (const s of [-1, 1]) for (let i = -3; i < 4; i++) wire(g, i % 2 ? 0xe6cb7a : 0xc9a24e, 1.6, s * 21, -47 + i * 0.6, s * 31, -47 + i * 2.6);
          // a cut-down frock, patched, with an apron
          shape(g, 0x33566e, [-9, -56, 9, -56, 13, -30, 19, -10, -19, -10, -13, -30]);
          shape(g, 0x4a7694, [-9, -56, 5, -56, 6, -30, 8, -10, -19, -10, -13, -30]);
          shape(g, 0x4a7694, [-8, -55, -22, -52, -22, -42, -9, -44]);
          shape(g, 0x33566e, [8, -55, 22, -52, 22, -42, 9, -44]);
          shape(g, 0xe9dfc6, [-6, -46, 6, -46, 10, -14, -10, -14]);
          shape(g, 0xc9bc9c, [2, -46, 6, -46, 10, -14, 4, -14]);
          F(g, 0x8a6a3c, -10, -40, 20, 3);
          F(g, 0xc0563f, -8, -30, 6, 6);
          for (let i = 0; i < 9; i++) wire(g, i % 2 ? 0xe6cb7a : 0xc9a24e, 1.6, -16 + i * 4, -11, -18 + i * 4.5, -4);
          // where people hit her most
          for (const [x, y, w] of [[-4, -52, 9], [1, -25, 8], [-12, -20, 6]]) wire(g, 0x2a3c4c, 1.6, x, y, x + w, y + 4);
          // sack face: two buttons and a smile someone was careful about
          oval(g, 0xb8935a, 0, -66, 11, 11.5);
          oval(g, 0xe0c68e, -1.4, -67, 9.6, 10);
          for (const [x, c] of [[-5, 0x2a2438], [3, 0x5a3040]]) (oval(g, c, x, -68, 2.4, 2.4), F(g, 0xe9dfc6, x - 0.6, -69, 1.2, 1.2));
          wire(g, 0x7a3a3a, 1.6, -7, -62, -4, -60, 1, -59.6, 5, -62);
          for (const x of [-5, -1.6, 2]) wire(g, 0x7a3a3a, 1.2, x, -62.4, x, -58.6);
          oval(g, 0xd88a7a, -8, -64, 2, 1.4);
          // plaits, and a hat with a bite out of it
          for (const s of [-1, 1]) for (let i = 0; i < 4; i++) oval(g, i % 2 ? 0xc9a24e : 0xe6cb7a, s * (11 + i * 0.7), -62 + i * 4.4, 2.6, 2.8);
          oval(g, 0x9a7430, 0, -74, 19, 5.4);
          oval(g, 0xd6b05a, 0, -75, 18, 4.6);
          shape(g, 0xc9a24e, [-9, -75, -7, -86, 7, -86, 9, -75]);
          shape(g, 0xe6cb7a, [-9, -75, -7, -86, 1, -86, 1, -75]);
          F(g, 0xa8433c, -9, -78, 18, 3);
        }),
    },
    anvil: {
      r: 8,
      art: () =>
        th('anvil2', 28, 26, 4, g => {
          oval(g, 0x3a2418, 0, 0, 16, 6);
          THING._.cyl(g, 0, -1, 27, 13, 0x7a5436, 5);
          oval(g, 0xb58a5a, 0, -14, 13, 5);
          for (const k of [9, 5]) (g.strokeStyle = '#8a6240', (g.lineWidth = 1), g.beginPath(), g.ellipse(0, -14, k, k * 0.4, 0, 0, TAU), g.stroke());
          F(g, 0x4a4656, -14, -8, 28, 3);
          const m = 0x565a6c;
          shape(g, shade(m, -0.2), [-10, -15, 10, -15, 6, -20, 5, -25, -5, -25, -6, -20]);
          shape(g, m, [-10, -15, 2, -15, 0, -20, 0, -25, -5, -25, -6, -20]);
          shape(g, m, [-14, -34, 13, -34, 13, -25, -9, -25, -14, -29, -25, -31, -25, -33]);
          F(g, shade(m, 0.45), -24, -34, 37, 2.6);
          F(g, shade(m, -0.3), -9, -27, 22, 2);
          // hammer, left where it can be found
          wire(g, 0x8a5a38, 3, -4, -36, 15, -41);
          shape(g, 0x3f3b4a, [-10, -40, -2, -42, 0, -34, -8, -32]);
          F(g, 0x8a8698, -9, -40, 6, 2);
        }),
    },
    bellp: {
      r: 22,
      light: 110,
      lz: 14,
      art: () =>
        th('greatbell', 78, 68, 12, g => {
          const r = R_('greatbell'),
            W = [[0, 58], [0.035, 58], [0.06, 52], [0.13, 45], [0.24, 40], [0.45, 36.5], [0.64, 34], [0.78, 30], [0.88, 23], [0.95, 13], [1, 4]],
            H = 108,
            half = u => {
              for (let i = 1; i < W.length; i++) if (u <= W[i][0]) return lerp(W[i - 1][1], W[i][1], (u - W[i - 1][0]) / (W[i][0] - W[i - 1][0]));
              return 0;
            },
            lean = y => y * -0.055;
          // the paving it came down on
          for (let i = 0; i < 17; i++) {
            const a = (i / 17) * TAU + r.r(-0.1, 0.1),
              q = r.r(0.96, 1.16),
              x = Math.cos(a) * 62 * q,
              y = Math.sin(a) * 19 * q;
            shape(g, 0x5f5a3a, [x - 9, y + 3, x + 8, y + 4, x + 10, y - 2, x - 7, y - 4]);
            shape(g, i % 3 ? 0xb09c50 : 0x9a8848, [x - 9, y, x + 8, y + 1, x + 9, y - 5, x - 7, y - 6]);
          }
          oval(g, 0x4e4326, 0, 1, 60, 17);
          // bronze, a row at a time, with the light on its left
          for (let j = 0; j <= H; j++) {
            const u = j / H,
              w = half(u),
              x = lean(-j),
              y = 6 - j + 9 * Math.sqrt(Math.max(0, 1 - Math.pow(u * 7, 2))) * (u < 0.14 ? 1 : 0);
            const c = 0xa87f38;
            F(g, shade(c, -0.52), x - w, y, w * 2, 1.4);
            F(g, shade(c, -0.26), x - w, y, w * 1.62, 1.4);
            F(g, c, x - w, y, w * 1.28, 1.4);
            F(g, shade(c, 0.2), x - w * 0.88, y, w * 0.62, 1.4);
            F(g, shade(c, 0.5), x - w * 0.72, y, w * 0.2, 1.4);
            F(g, shade(c, -0.14), x - w, y, w * 0.08, 1.4);
          }
          // raised bands
          for (const [u, h, c] of [[0.115, 4, 0xc99c4a], [0.17, 2, 0xc99c4a], [0.6, 2, 0xc99c4a], [0.74, 4, 0xc99c4a]]) {
            const w = half(u) + 1.4,
              y = 6 - u * H,
              x = lean(-u * H);
            for (let i = -w; i < w; i += 1) {
              const s = Math.sqrt(1 - (i / w) * (i / w)) * 3.4;
              F(g, shade(c, i > w * 0.3 ? -0.5 : i > -w * 0.1 ? -0.2 : 0.16), x + i, y + s - h, 1.2, h);
              F(g, shade(c, i > w * 0.3 ? -0.3 : 0.5), x + i, y + s - h, 1.2, 1);
            }
          }
          // writing nobody has finished reading
          for (let i = -27; i < 28; i += 5) {
            const s = Math.sqrt(1 - (i / 34) * (i / 34)) * 3.4,
              x = i + lean(-72),
              y = -64 + s;
            const c = i > 10 ? 0x3a2a14 : 0x5a4220;
            F(g, c, x, y - 5, 1.4, 6);
            F(g, c, x + 1.2, y - 5 + r.i(0, 4), 2, 1.4);
            if (r.chance(0.5)) F(g, c, x - 1.4, y - 3 + r.i(-2, 3), 2, 1.4);
          }
          // green where the sea has been at it
          for (let i = 0; i < 26; i++) {
            const u = r.pick([0.13, 0.2, 0.62, 0.76]),
              w = half(u),
              x = r.r(-w * 0.94, w * 0.94),
              n = r.i(3, 15);
            for (let k = 0; k < n; k++) F(g, k > n * 0.6 ? 0x4c8a7c : 0x6fb39e, x + lean(-u * H), 6 - u * H + 3 + k, k < n * 0.4 ? 3 : 1.6, 1.2);
          }
          // the loops it used to hang by
          const cx = lean(-H);
          for (const [x, w] of [[-9, 7], [9, 7], [0, 9]]) {
            g.lineWidth = 6;
            g.strokeStyle = '#4e3a18';
            g.beginPath();
            g.ellipse(cx + x, 6 - H - 2, w, 11, 0, Math.PI, TAU);
            g.stroke();
            g.lineWidth = 3;
            g.strokeStyle = '#c99c4a';
            g.beginPath();
            g.ellipse(cx + x - 1, 6 - H - 2, w, 11, 0, Math.PI, TAU);
            g.stroke();
          }
          // the crack, from the lip to where the note stopped
          const C = [[25, 14], [21, 4], [27, -8], [20, -20], [25, -31], [18, -42], [21, -53], [16, -62]];
          for (let i = 1; i < C.length; i++) {
            const k = 1 - i / C.length;
            shape(g, 0x120c10, [C[i - 1][0] - 3 - k * 5, C[i - 1][1], C[i - 1][0] + 2 + k * 5, C[i - 1][1], C[i][0] + 1 + k * 4, C[i][1], C[i][0] - 2 - k * 4, C[i][1]]);
          }
          wire(g, 0xdcb868, 1.2, ...C.flatMap(([x, y], i) => [x - 4 - (1 - i / 8) * 5, y]));
        }),
      over(g, x, y, now) {
        // something in there is still ringing, very low
        const a = 0.5 + 0.5 * Math.sin(now * 1.3),
          C = [[12.5, 7], [10.5, 2], [13.5, -4], [10, -10], [12.5, -15.5], [9, -21], [10.5, -26.5], [8, -31]];
        g.save();
        g.lineCap = g.lineJoin = 'round';
        for (const [w, c, k] of [[4.4, '#2fb8b0', 0.22], [2, '#7df9e9', 0.55], [0.8, '#eafffb', 0.9]]) {
          g.globalAlpha = k * (0.45 + 0.55 * a);
          g.strokeStyle = c;
          g.lineWidth = w;
          g.beginPath();
          for (const [u, v] of C) g.lineTo(x + u, y + v);
          g.stroke();
        }
        g.restore();
      },
    },
    /* ----- what is left of things ----- */
    pillar: {
      r: 8,
      art: q => {
        const v = (q.v || 0) % 3,
          moss = TOP[q.isl];
        return th(`pillar2|${q.c}|${v}|${moss}`, 34, 60, 5, g => {
          const c = shade(rgb(q.c), 0.14),
            r = R_('pil' + v),
            h = [86, 52, 26][v];
          clad(g, 'stone', shade(c, -0.12), -21, -11, 42, 12);
          glow(g, 0.2, -21, -11, 42, 2);
          for (let j = 0; j < h; j++) {
            const w = 28;
            F(g, shade(c, -0.36), -w / 2, -12 - j, w, 1.6);
            F(g, c, -w / 2, -12 - j, w * 0.74, 1.6);
            F(g, shade(c, 0.22), -w / 2 + 2, -12 - j, 5, 1.6);
          }
          for (const x of [-9, -2, 5]) dim(g, 0.26, x, -12 - h, 2, h);
          // broken off, some time ago
          shape(g, shade(c, 0.3), [-14, -12 - h, -9, -20 - h, -3, -14 - h, 4, -23 - h, 9, -15 - h, 14, -17 - h, 14, -10 - h, -14, -9 - h]);
          if (v === 0) {
            F(g, shade(c, -0.24), -16, -60, 32, 7);
            F(g, shade(c, 0.1), -16, -60, 24, 3);
          }
          if (v === 2) (oval(g, shade(c, -0.36), 24, -7, 9, 11), oval(g, c, 22, -8, 8, 10), oval(g, shade(c, 0.2), 20, -9, 4, 6));
          if (moss !== undefined) for (let i = 0; i < 20; i++) F(g, shade(rgb(moss), r.r(-0.2, 0.1)), r.r(-20, 14), -r.r(0, 24), r.i(3, 6), 3);
        });
      },
    },
    wreck: {
      r: 16,
      art: q => {
        const k = nth(q, 3);
        return th('wreck2|' + k, 96, 70, 6, g => {
          const c = 0x6b4f42,
            r = R_('wreck' + k);
          // ribs behind, the near side of the hull in front
          for (let i = 0; i < 8; i++) {
            const x = -70 + i * 18,
              h = 44 + Math.sin(i * 0.9 + k) * 12;
            wire(g, 0x3a2a26, 8, x, 0, x - 5, -h * 0.6, x + 6, -h);
            wire(g, c, 5, x - 1, 0, x - 6, -h * 0.6, x + 5, -h);
            wire(g, shade(c, 0.24), 1.6, x - 3, -2, x - 8, -h * 0.6, x + 3, -h + 1);
          }
          if (k !== 1) {
            limb(g, 0x7a5a48, 10, -6, -16, -122, 9, 5);
            limb(g, 0x7a5a48, -34, -92, 26, -104, 5, 4);
            shape(g, 0x9a9484, [-32, -90, 22, -101, 17, -66, 6, -52, 0, -70, -9, -48, -16, -62, -26, -50]);
            shape(g, 0xc9c2ac, [-32, -90, 6, -98, 3, -72, -9, -56, -16, -66, -26, -54]);
            for (const p of [[-24, -84, -22, -60], [-8, -88, -7, -60]]) wire(g, 0x8a8474, 1.4, ...p);
          }
          shape(g, 0x3a2a26, [-84, -20, -60, 2, 58, 2, 84, -30, 74, -22, 52, -14, -56, -12]);
          shape(g, 0x59413a, [-84, -20, -60, 0, 56, 0, 80, -26, 52, -8, -56, -6]);
          for (let i = 0; i < 6; i++) F(g, 0x7a5a4c, -54 + i * 18, -8, 14, 2);
          for (let i = 0; i < 16; i++) oval(g, r.pick([0xd8d0c0, 0xb0a898, 0x5f8a7a]), r.r(-60, 56), r.r(-6, 0), 2, 1.6);
          for (const x of [-46, 14, 40]) for (let j = 0; j < 12; j += 3) F(g, 0x4a7a5a, x + Math.sin(j) * 2, -8 + j * 0.8, 3, 3);
        });
      },
    },
    /** Whatever the sea left on the sand this time. */
    bones: {
      noShade: 1,
      art: q => {
        const k = nth(q, 6);
        return th('beach|' + k, 40, 22, 4, g => {
          const r = R_('beach' + k);
          if (k === 0) {
            wire(g, 0x8a7a68, 9, -28, -2, -8, -9, 12, -5, 30, -11);
            wire(g, 0xc4b49c, 5.6, -28, -3, -8, -10, 12, -6, 30, -12);
            wire(g, 0x8a7a68, 5, 4, -8, 13, -22);
            wire(g, 0xc4b49c, 3, 4, -9, 12, -22);
          } else if (k === 1) {
            for (const [x, y, c, s] of [[-14, -3, 0xf2894a, 11], [13, -1, 0xe4728a, 8]])
              for (let i = 0; i < 5; i++) {
                const a = (i / 5) * TAU - 1.3;
                wire(g, shade(c, -0.36), 6, x, y, x + Math.cos(a) * s, y + Math.sin(a) * s * 0.7);
                wire(g, c, 3.6, x, y - 0.6, x + Math.cos(a) * s, y - 0.6 + Math.sin(a) * s * 0.7);
                F(g, shade(c, 0.5), x + Math.cos(a) * s * 0.5, y + Math.sin(a) * s * 0.35 - 1, 1.6, 1.4);
              }
          } else if (k === 2) {
            for (const [x, s, c] of [[-10, 13, 0xf6dcc8], [12, 9, 0xe8b0b8]]) {
              shape(g, shade(c, -0.34), [x - s, -3, x - s * 0.7, -s * 1.1, x, -s * 1.44, x + s * 0.7, -s * 1.1, x + s, -3, x, 2]);
              for (let i = -3; i < 4; i++) wire(g, i % 2 ? c : shade(c, 0.4), 2.6, x, 0, x + i * s * 0.27, -s * (1.24 - Math.abs(i) * 0.1));
            }
          } else if (k === 3) {
            for (let i = 0; i < 5; i++) (wire(g, 0x9a9080, 5, -18 + i * 9, 0, -21 + i * 9, -13, -12 + i * 9, -22), wire(g, 0xe9e2cf, 3, -18 + i * 9, 0, -21 + i * 9, -13, -12 + i * 9, -21));
            wire(g, 0xe9e2cf, 4, -22, -1, 26, -2);
            oval(g, 0x9a9080, 31, -5, 7, 6);
            oval(g, 0xe9e2cf, 30, -6, 6, 5);
            F(g, 0x2a2030, 31, -7, 2.4, 2.4);
          } else if (k === 4) {
            wire(g, 0x3a3444, 7, -22, -3, 0, -14, 20, -24);
            wire(g, 0x7a5a4a, 4, -22, -4, 0, -15, 20, -25);
            wire(g, 0x3a3444, 7, -26, -14, -22, -3, -8, 2);
            wire(g, 0x8a6a54, 4, -26, -15, -22, -4, -8, 1);
            oval(g, 0x3a3444, 22, -26, 5, 5);
            oval(g, 0xd8c494, 22, -26, 2.4, 2.4);
          } else {
            for (let i = 0; i < 9; i++) wire(g, r.pick([0x3f6f4a, 0x5a8a4a, 0x2e5a4a]), 3, -26 + i * 6, r.i(-3, 1), -18 + i * 5, r.i(-7, 0), -10 + i * 4, r.i(-3, 2));
            for (const x of [-14, 2, 15]) oval(g, 0x7aa85a, x, -3, 3, 2.4);
          }
        });
      },
    },
    /* ----- under the sea ----- */
    weed: {
      noShade: 1,
      sway: 1,
      art: q => {
        const v = (q.v || 0) % 4;
        return th(`weed2|${v}`, 42, 58, 3, g => {
          const r = R_('weed' + v);
          for (let i = 0; i < 6; i++) {
            const x = -24 + i * 10,
              h = r.i(48, 106),
              c = r.pick([0x2e6f5e, 0x3f8f6a, 0x5a8a3e, 0x2a5a6a]),
              L = [];
            for (let j = 0; j <= h; j += 5) L.push(x + Math.sin(j * 0.09 + i * 1.3 + v) * 5, -j);
            wire(g, shade(c, -0.34), 5, ...L);
            wire(g, c, 3, ...L);
            for (let j = 2; j < L.length - 2; j += 2) {
              const s = (j / 2) % 2 ? 1 : -1;
              shape(g, shade(c, s < 0 ? 0.18 : -0.12), [L[j], L[j + 1], L[j] + s * 11, L[j + 1] - 8, L[j] + s * 3, L[j + 1] - 7]);
            }
          }
        });
      },
    },
    /* ----- undergrowth: walked through, not round ----- */
    brush: {
      noShade: 1,
      sway: 1,
      art: q =>
        th(`brush|${q.v}|${q.c}|${q.w || 0}`, 34, 26, 4, g => {
          const c = rgb(q.c),
            r = R_('brush' + q.v + (q.w || 0));
          BRUSH[q.v](g, c, r);
        }),
    },
  };
  const tuft = (g, c, r, n, h, w) => {
    for (let i = 0; i < n; i++) {
      const x = r.r(-w, w),
        k = r.r(-7, 7) + (x / w) * 6;
      wire(g, shade(c, r.pick([-0.34, -0.16, 0.02, 0.18])), 2.2, x, 1, x + k * 0.4, -h * 0.6, x + k, -h * r.r(0.7, 1.1));
    }
  };
  const BRUSH = {
    grass: (g, c, r) => tuft(g, c, r, 17, 24, 17),
    fern(g, c, r) {
      for (let i = 0; i < 8; i++) {
        const a = -Math.PI + 0.24 + (i / 7) * (Math.PI - 0.48);
        for (let t = 0.16; t <= 1; t += 0.09) {
          const x = Math.cos(a) * 28 * t,
            y = Math.sin(a) * 26 * t + t * t * 11;
          for (const s of [-1, 1]) wire(g, shade(c, a < -Math.PI / 2 ? 0.1 : -0.2), 2, x, y, x + Math.cos(a) * 3 - s * Math.sin(a) * 7 * (1 - t), y + Math.sin(a) * 3 + s * Math.cos(a) * 7 * (1 - t) + 2);
        }
      }
    },
    berry(g, c, r) {
      bush(g, 0, -13, 23, 14, c, r);
      for (let i = 0; i < 11; i++) {
        const x = r.r(-17, 17),
          y = -13 + r.r(-9, 9);
        oval(g, 0x5a1430, x, y + 1, 2.8, 2.8);
        oval(g, 0xe0406a, x - 0.4, y, 2.2, 2.2);
      }
    },
    bloom(g, c, r) {
      tuft(g, 0x5a8a4a, r, 9, 18, 16);
      for (let i = 0; i < 6; i++) {
        const x = -17 + i * 7,
          y = -r.i(13, 25);
        wire(g, 0x4a7a3a, 1.6, x, 0, x, y);
        for (let k = 0; k < 5; k++) oval(g, shade(c, k % 2 ? 0.12 : -0.06), x + Math.cos((k / 5) * TAU) * 3.4, y + Math.sin((k / 5) * TAU) * 3, 2.6, 2.4);
        oval(g, 0xffe08a, x, y, 1.8, 1.8);
      }
    },
    thistle(g, c, r) {
      for (const [x, h] of [[-12, 26], [2, 38], [14, 30]]) {
        wire(g, 0x5a7a4a, 2.6, x, 0, x + r.i(-2, 2), -h);
        for (const [s, y] of [[-1, 0.3], [1, 0.5], [-1, 0.7]]) shape(g, 0x7a9a5a, [x, -h * y, x + s * 11, -h * y - 5, x + s * 4, -h * y - 7]);
        oval(g, 0x4a6a3a, x, -h, 4.4, 4.4);
        shape(g, 0xa05ac0, [x - 5, -h - 2, x - 7, -h - 10, x - 2, -h - 7, x, -h - 12, x + 2, -h - 7, x + 7, -h - 10, x + 5, -h - 2]);
      }
    },
    stump(g, c, r) {
      root(g, OAK, 14);
      cyl(g, 0, 0, 30, 18, OAK, 5);
      oval(g, 0x8a6240, 0, -18, 15, 6);
      oval(g, 0xc9a06a, 0, -18, 13, 5);
      oval(g, 0x8a6240, 0, -18, 8, 3);
      oval(g, 0xc9a06a, 0, -18, 6, 2);
      for (const x of [15, 20]) (F(g, 0xe7dcc4, x, -7, 2.4, 7), oval(g, 0xd9542f, x + 1, -8, 5, 3));
    },
    log(g, c, r) {
      F(g, shade(OAK, -0.36), -28, -15, 56, 15);
      F(g, OAK, -28, -16, 56, 10);
      F(g, shade(OAK, 0.2), -28, -16, 56, 3);
      oval(g, 0x3a2418, 28, -8, 5, 8);
      oval(g, 0x1f1626, 28, -8, 3.6, 6);
      for (let x = -24; x < 16; x += 5) F(g, shade(c, r.r(-0.2, 0.1)), x, -17, 6, r.i(2, 5));
    },
    toadstool(g, c, r) {
      for (const [x, h, w] of [[-14, 11, 8], [3, 20, 12], [16, 9, 7]]) {
        F(g, 0xe7dcc4, x - w * 0.24, -h, w * 0.48, h);
        shape(g, 0x7a1c1c, [x - w, -h + 1, x - w * 0.7, -h - w * 0.7, x, -h - w, x + w * 0.7, -h - w * 0.7, x + w, -h + 1]);
        shape(g, 0xe0402e, [x - w, -h, x - w * 0.7, -h - w * 0.7, x, -h - w, x + w * 0.4, -h - w * 0.8, x + w * 0.5, -h]);
        for (const k of [-0.4, 0.1]) oval(g, 0xfff4e4, x + k * w, -h - w * 0.4, 1.8, 1.4);
      }
    },
    drift(g, c, r) {
      oval(g, 0xb8cbe0, 0, 0, 27, 7);
      oval(g, 0xe8f0f8, -2, -4, 23, 9);
      oval(g, 0xffffff, -7, -8, 12, 5);
      for (const x of [9, 13, 16]) wire(g, 0x7a6a50, 1.6, x, -4, x + 2, -19);
    },
    embers(g, c, r) {
      for (const [x, w, h] of [[-12, 9, 17], [5, 11, 24], [17, 7, 12]]) {
        shape(g, 0x2a2028, [x - w, 0, x - w * 0.3, -h, x + w * 0.4, -h * 0.8, x + w, 0]);
        shape(g, 0x5a4a50, [x - w, 0, x - w * 0.3, -h, x - w * 0.1, 0]);
        wire(g, 0xff8a3c, 1.6, x, -1, x + 1, -h * 0.5);
      }
    },
    glass(g, c, r) {
      for (const [x, w, h, k] of [[-15, 4, 17, -4], [-4, 5, 28, -2], [7, 4, 20, 4], [16, 3, 12, 4]]) shard(g, x, w, h, k, c);
    },
    pod(g, c, r) {
      for (const [x, h] of [[-13, 19], [1, 31], [14, 23]]) {
        wire(g, shade(c, -0.44), 2.6, x * 0.5, 0, x, -h);
        oval(g, shade(c, -0.24), x, -h - 4, 6, 7);
        oval(g, c, x - 1, -h - 5, 4, 5);
        oval(g, 0xfff3b8, x, -h - 8, 2.4, 2);
      }
    },
    skull(g, c, r) {
      oval(g, 0x8a8270, 0, -7, 11, 9);
      oval(g, 0xe0d8c4, -1, -8, 10, 8);
      for (const x of [-5, 3]) oval(g, 0x1b1330, x, -8, 2.8, 3.2);
      F(g, 0xe0d8c4, -6, -3, 11, 5);
      for (const x of [-4, -1, 2]) F(g, 0x8a8270, x, -2, 1.2, 4);
      F(g, 0xf4ecd8, -2, -24, 5, 9);
      F(g, 0xffb04a, -1, -29, 3, 5);
      tuft(g, c, r, 6, 13, 20);
    },
    paper(g, c, r) {
      for (const [x, y, a] of [[-14, -2, -0.3], [3, -4, 0.2], [15, 0, 0.6], [-2, -9, -0.1]]) {
        const k = Math.sin(a) * 6;
        shape(g, 0xb8b4a4, [x - 9, y + k + 1, x + 7, y - k + 1, x + 9, y - k + 7, x - 7, y + k + 7]);
        shape(g, 0xf6f2e4, [x - 9, y + k, x + 7, y - k, x + 9, y - k + 6, x - 7, y + k + 6]);
        F(g, 0x6a6a80, x - 4, y + 2, 8, 1);
      }
    },
  };
  /** What grows between the trees, island by island: [kind, colour]. */
  const UNDER = {
    brinehook: [['grass', '#6aa04e'], ['fern', '#4f8a4a'], ['bloom', '#f2f0e4'], ['log', '#6a9a4a'], ['berry', '#5a8a4a']],
    thistledown: [['thistle', '#a05ac0'], ['grass', '#8fbf4e'], ['bloom', '#f2d04e'], ['berry', '#7faa48'], ['stump', '#7faa48']],
    tombola: [['bloom', '#e8506a'], ['grass', '#8fb052'], ['bloom', '#6ab8e8'], ['fern', '#79a94a']],
    lanternfen: [['fern', '#4f8a5a'], ['toadstool', '#e0402e'], ['pod', '#8fd0a8'], ['log', '#5f8a4a'], ['grass', '#5a8a5a']],
    cinderquay: [['embers', '#443a44'], ['stump', '#4a3b42'], ['embers', '#443a44']],
    orchardback: [['bloom', '#fff4f0'], ['berry', '#5f9a4c'], ['grass', '#8fbf6a'], ['toadstool', '#e0402e'], ['stump', '#5f9a4c']],
    vireglass: [['glass', '#f2a6cc'], ['bloom', '#e87aa8'], ['glass', '#b8d8f0']],
    hollowpine: [['drift', '#ffffff'], ['log', '#eef4fa'], ['drift', '#ffffff'], ['stump', '#eef4fa']],
    paperwick: [['paper', '#ffffff'], ['berry', '#6f8a5a'], ['bloom', '#8a9ae0'], ['grass', '#8a9a6a']],
    kettledrum: [['grass', '#b8a04a'], ['stump', '#a6963e'], ['bloom', '#f2894a'], ['grass', '#a08a3a']],
    gloamharbour: [['skull', '#6a5a8a'], ['bloom', '#c07ae8'], ['grass', '#6a6a9a'], ['toadstool', '#e0402e'], ['berry', '#5a4a7a']],
    toll: [['pod', '#4fd0c0'], ['glass', '#4fd0c0'], ['grass', '#5f9a90'], ['pod', '#8fe8d8']],
    nowhere: [['skull', '#40394e'], ['grass', '#4a4358']],
    wreckchoir: [['grass', '#8a9a6a'], ['log', '#7f8a6a'], ['skull', '#7f8a6a']],
    hermit: [['bloom', '#f2c14e'], ['fern', '#5f9a5c'], ['berry', '#5f9a5c'], ['toadstool', '#e0402e'], ['grass', '#8fb07a']],
  };

  /* ---------- one thing on every island that is worth the walk ---------- */
  /** A slab of stone standing at an angle. */
  function slab(g, x, w, h, lean, c, r) {
    c = rgb(c);
    const X = x + lean;
    shape(g, shade(c, -0.3), [x - w, 1, X - w * 0.84, -h * 0.94, X - w * 0.2, -h, X + w * 0.8, -h * 0.95, x + w, 1]);
    shape(g, c, [x - w, 1, X - w * 0.84, -h * 0.94, X - w * 0.2, -h, X + w * 0.3, -h * 0.97, x + w * 0.4, 1]);
    shape(g, shade(c, 0.2), [x - w, 0, X - w * 0.84, -h * 0.94, X - w * 0.5, -h * 0.96, x - w * 0.5, 0]);
    for (let i = 0; i < h * 0.3; i++) {
      const u = r();
      F(g, shade(c, r.pick([-0.36, -0.2, 0.26])), x + lean * u + r.r(-0.8, 0.7) * w, -u * h * 0.92, r.i(2, 5), 1.6);
    }
    for (let i = 0; i < w * 0.7; i++) F(g, r.pick([0x7aa84a, 0x5f8f3f, 0x9ac05a]), x + r.r(-1, 0.9) * w, -r.r(0, 11), r.i(3, 6), 3);
  }
  const night = () => (typeof isNight === 'function' && G ? isNight() : false);
  const near = (q, d) => !!(R.p && q.x && dist(R.p, q) < d);
  /** A light bulb, or an eye: lit from inside, in world units, for things that move. */
  const lamp = (g, x, y, r, c, a = 1) => {
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.fillStyle = c;
    for (const [k, o] of [[2.8, 0.1], [2.1, 0.13], [1.5, 0.2]]) {
      g.globalAlpha = o * a;
      g.beginPath();
      g.arc(x, y, r * k, 0, TAU);
      g.fill();
    }
    g.globalAlpha = 0.9 * a;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
    g.restore();
  };
  const LAND = {
    brinehook: {
      n: 'The Long Lamp',
      go: 'Climb the lighthouse',
      w: 74,
      up: 142,
      hw: 23,
      dep: 14,
      light: 170,
      lz: 112,
      art(g, r) {
        boulder(g, -44, 24, 26, 0x7d7f8c, r, { top: 0x6a9a4a });
        boulder(g, 48, 22, 20, 0x7d7f8c, r, { top: 0x6a9a4a });
        clad(g, 'stone', 0x8a8c98, -44, -16, 88, 17);
        glow(g, 0.2, -44, -16, 88, 2);
        dim(g, 0.26, 20, -16, 24, 17);
        const H = 200;
        for (let j = 0; j < H; j++) {
          const u = j / H,
            w = lerp(68, 44, Math.pow(u, 0.8)),
            red = Math.floor(u * 5) % 2 === 1,
            c = red ? 0xc8452f : 0xf0e6d0;
          F(g, shade(c, -0.36), -w / 2, -17 - j, w, 1.6);
          F(g, shade(c, -0.12), -w / 2, -17 - j, w * 0.8, 1.6);
          F(g, c, -w / 2, -17 - j, w * 0.58, 1.6);
          F(g, shade(c, 0.24), -w / 2 + 2, -17 - j, w * 0.14, 1.6);
          if (j % 9 === 0) dim(g, 0.13, -w / 2, -17 - j, w, 1);
        }
        for (let i = 0; i < 40; i++) {
          const u = r();
          F(g, 'rgba(70,50,40,.2)', r.r(-0.44, 0.4) * lerp(66, 44, u), -20 - u * 190, r.i(3, 8), 1.4);
        }
        // the way up, and what light there is on the stairs
        for (const [x, y] of [[-7, -78], [9, -122], [-6, -164]]) {
          F(g, 0x4a4656, x - 5, y - 9, 12, 19);
          F(g, 0x22304a, x - 3, y - 7, 8, 15);
          F(g, 0x5a7a9a, x - 3, y - 7, 3, 15);
          F(g, 0xd8d0c0, x - 7, y + 10, 16, 3);
        }
        F(g, 0x4a4656, -15, -57, 30, 42);
        oval(g, 0x4a4656, 0, -57, 15, 9);
        F(g, 0x2f5f70, -11, -54, 22, 39);
        oval(g, 0x2f5f70, 0, -54, 11, 7);
        for (const x of [-6, -1, 4]) dim(g, 0.3, x, -58, 1.4, 42);
        F(g, 0xf2c14e, 6, -34, 3, 4);
        for (let i = 0; i < 3; i++) F(g, [0xb8bac4, 0x9a9ca8, 0x7a7c88][i], -20 - i * 3, -14 + i * 5, 40 + i * 6, 5);
        // the gallery
        F(g, 0x2a2436, -37, -222, 74, 7);
        F(g, 0x6a6478, -37, -222, 74, 3);
        for (let x = -32; x < 33; x += 8) (F(g, 0x3a3448, x, -217, 4, 6), F(g, 0x2a2436, x, -236, 2, 15));
        F(g, 0x2a2436, -36, -238, 72, 3);
        F(g, 0x8a8698, -36, -238, 72, 1);
        // the lamp room
        F(g, 0x8a5a1c, -18, -258, 36, 36);
        F(g, 0xffd98a, -16, -258, 32, 34);
        oval(g, 0xfff6d0, 0, -241, 10, 13);
        for (const x of [-18, -7, 5, 16]) F(g, 0x2a2436, x, -258, 2.4, 36);
        F(g, 0x2a2436, -22, -261, 44, 5);
        shape(g, 0x8a2f24, [-24, -260, -17, -272, 0, -278, 17, -272, 24, -260]);
        shape(g, 0xc8452f, [-24, -260, -17, -272, 0, -278, 4, -270, 5, -260]);
        F(g, 0x2a2436, -1.5, -284, 3, 8);
        shape(g, 0xf2c14e, [0, -281, 13, -281, 9, -277, 0, -278]);
      },
      over(g, x, y, now) {
        if (!night() && !/fog|storm|rain/.test(R.wx ? R.wx.k : '')) return;
        const a = now * 0.8;
        g.save();
        g.globalCompositeOperation = 'lighter';
        for (const k of [0, Math.PI]) {
          const c = Math.cos(a + k),
            s = Math.sin(a + k),
            X = x + c * 190,
            Y = y - 121 + s * 52,
            w = 26 + 12 * s,
            G_ = g.createLinearGradient(x, y - 121, X, Y);
          G_.addColorStop(0, 'rgba(255,240,190,.42)');
          G_.addColorStop(1, 'rgba(255,240,190,0)');
          g.fillStyle = G_;
          g.beginPath();
          g.moveTo(x, y - 123);
          g.lineTo(X - s * w, Y - Math.abs(c) * w);
          g.lineTo(X + s * w, Y + Math.abs(c) * w);
          g.lineTo(x, y - 119);
          g.fill();
        }
        g.restore();
        lamp(g, x, y - 121, 6, '#ffe9a8', 0.8 + Math.sin(a * 2) * 0.2);
      },
    },
    thistledown: {
      n: 'The Leaning Stones',
      go: 'Stand between the stones',
      w: 92,
      up: 66,
      hw: 38,
      dep: 10,
      light: 60,
      lz: 24,
      art(g, r) {
        const c = 0x9a968a;
        oval(g, 'rgba(90,120,50,.5)', 0, 2, 86, 10);
        slab(g, -70, 10, 62, -9, c, r);
        slab(g, 72, 11, 54, 10, c, r);
        slab(g, -36, 13, 99, 3, c, r);
        slab(g, 30, 13, 101, -3, c, r);
        // the one across the top, which nobody can explain
        shape(g, shade(c, -0.3), [-52, -90, 48, -96, 50, -116, 40, -122, -46, -112, -54, -104]);
        shape(g, c, [-52, -92, 26, -97, 28, -119, -46, -112, -54, -104]);
        shape(g, shade(c, 0.24), [-54, -104, -46, -112, 40, -122, 30, -114, -44, -106]);
        for (let i = 0; i < 26; i++) F(g, r.pick([0x7aa84a, 0x9ac05a, 0x5f8f3f]), r.r(-48, 36), -112 - r.r(-2, 4) - 0.1 * 36, r.i(4, 9), 3);
        for (const [x, y] of [[-34, -52], [30, -56], [-70, -34], [70, -28]]) {
          const L = [];
          for (let i = 0; i < 15; i++) L.push(x + Math.cos(i * 0.72) * i * 0.6, y + Math.sin(i * 0.72) * i * 0.6);
          wire(g, shade(c, -0.5), 3, ...L);
          wire(g, 0xffe9a0, 1.3, ...L);
        }
        for (const [x, k] of [[-14, 0xf2d04e], [-4, 0xffffff], [8, 0xf2d04e], [-54, 0xffffff], [52, 0xf2d04e]]) (F(g, 0x5a8a3a, x, -7, 1.6, 8), oval(g, k, x + 1, -8, 3, 3));
      },
      over(g, x, y, now) {
        const k = 0.35 + 0.3 * Math.sin(now * 1.1) + (night() ? 0.3 : 0);
        for (const [a, b] of [[-17, -26], [15, -28], [-35, -17], [35, -14]]) lamp(g, x + a, y + b, 1.7, '#ffe08a', k);
        // seeds going up between them, against the wind
        for (let i = 0; i < 6; i++) {
          const u = (now * 0.12 + i / 6) % 1;
          g.globalAlpha = Math.sin(u * Math.PI) * 0.9;
          g.fillStyle = '#fffbe0';
          g.fillRect(x + Math.sin(i * 7 + now * 0.7) * 11, y - 4 - u * 62, 1.2, 1.2);
        }
        g.globalAlpha = 1;
      },
    },
    tombola: {
      n: 'The Clown’s Head',
      go: 'Put a coin in the mouth',
      w: 84,
      up: 86,
      hw: 34,
      dep: 14,
      light: 110,
      lz: 40,
      art(g, r) {
        // hair, in two arguments
        for (const s of [-1, 1]) for (const [x, y, k] of [[56, -92, 20], [66, -72, 17], [48, -110, 15], [62, -52, 13]]) bush(g, s * x, y, k, k * 0.9, s < 0 ? 0xf2894a : 0xd9652a, r);
        F(g, 0x5a2a3a, -56, -8, 112, 9);
        F(g, 0x8a3a4a, -56, -8, 112, 3);
        oval(g, 0xb8a090, 0, -66, 56, 60);
        oval(g, 0xf6ead8, -4, -68, 51, 57);
        oval(g, 0xffffff, -18, -88, 22, 24);
        // cheeks, brows, the diamond over each eye
        for (const s of [-1, 1]) {
          oval(g, 0xf2a0a0, s * 34, -52, 11, 9);
          shape(g, 0x2f8f9a, [s * 21, -112, s * 21 + 9, -90, s * 21, -66, s * 21 - 9, -90]);
          oval(g, 0x1b1330, s * 21, -90, 12, 13);
          oval(g, 0xffffff, s * 21, -90, 10, 11);
          wire(g, 0x5a2a3a, 4, s * 34, -112, s * 21, -118, s * 9, -110);
        }
        oval(g, 0x8a1c1c, 1, -65, 13, 12);
        oval(g, 0xe0402e, 0, -67, 12, 11);
        oval(g, 0xffb09a, -4, -71, 4, 3);
        // a mouth you could walk into
        shape(g, 0x8a1c2c, [-42, -50, -20, -44, 0, -42, 20, -44, 42, -50, 36, -22, 24, 0, -24, 0, -36, -22]);
        shape(g, 0xe0402e, [-42, -50, -20, -44, 0, -42, 20, -44, 42, -50, 39, -40, 20, -38, 0, -36, -20, -38, -39, -40]);
        shape(g, 0x1b0f1c, [-34, -36, 0, -32, 34, -36, 29, -18, 19, 0, -19, 0, -29, -18]);
        for (let i = -3; i < 4; i++) F(g, 0xfff8ec, i * 9 - 4, -36 + Math.abs(i) * -0.6, 7.6, 9);
        shape(g, 0xc05a6a, [-15, 0, -8, -9, 8, -9, 15, 0]);
        // the hat is a very small hat
        F(g, 0x26315a, 3, -124, 34, 6);
        F(g, 0x33427a, 9, -146, 22, 23);
        F(g, 0x5f7fd0, 9, -146, 7, 23);
        F(g, 0xf2c14e, 9, -129, 22, 4);
        oval(g, 0xe0402e, 20, -148, 4, 4);
        F(g, 0xf2c14e, -26, -8, 52, 5);
      },
      over(g, x, y, now, q) {
        const p = R.p || q,
          a = Math.atan2(p.y - 20 - (q.y - 45), p.x - q.x);
        g.fillStyle = '#1b1330';
        for (const s of [-1, 1]) g.fillRect(x + s * 10.5 + Math.cos(a) * 2.6 - 1.7, y - 45 + Math.sin(a) * 2.8 - 1.7, 3.6, 3.6);
        const on = Math.floor(now * 5);
        for (let i = 0; i < 13; i++) {
          const u = Math.PI + (i / 12) * Math.PI,
            lit = (i + on) % 3 === 0;
          g.fillStyle = lit ? '#fff2b0' : '#b5602a';
          g.beginPath();
          g.arc(x + Math.cos(u) * 28, y - 32 + Math.sin(u) * 30, 1.6, 0, TAU);
          g.fill();
          if (lit) lamp(g, x + Math.cos(u) * 28, y - 32 + Math.sin(u) * 30, 1.4, '#ffd98a', 0.7);
        }
      },
    },
    lanternfen: {
      n: 'The Big Frog',
      go: 'Tickle the frog',
      w: 92,
      up: 66,
      hw: 38,
      dep: 15,
      light: 74,
      lz: 40,
      art(g, r) {
        const c = 0x4f7a4e;
        // haunches, body, belly
        for (const s of [-1, 1]) {
          oval(g, shade(c, s < 0 ? -0.1 : -0.34), s * 58, -22, 27, 24);
          oval(g, shade(c, s < 0 ? 0.1 : -0.2), s * 58 - 3, -26, 21, 18);
        }
        oval(g, shade(c, -0.36), 0, -46, 66, 46);
        oval(g, c, -5, -49, 59, 42);
        oval(g, shade(c, 0.16), -20, -66, 34, 22);
        oval(g, 0xc9c890, 0, -22, 40, 24);
        oval(g, 0xe2dfae, -5, -26, 32, 19);
        for (const [x, y, k] of [[-44, -58, 5], [-30, -78, 4], [36, -66, 5], [48, -48, 4], [18, -80, 4], [-52, -38, 4], [30, -46, 3]]) (oval(g, shade(c, -0.4), x + 1, y + 1, k + 1, k), oval(g, shade(c, 0.3), x, y, k, k * 0.8));
        // the mouth goes all the way round
        wire(g, shade(c, -0.6), 5, -56, -50, -34, -41, 0, -37, 34, -41, 56, -50);
        wire(g, shade(c, 0.24), 1.6, -54, -53, -34, -44, 0, -40, 34, -44, 54, -53);
        for (const s of [-1, 1]) oval(g, shade(c, -0.5), s * 7, -58, 2, 1.6);
        // eyes, half shut, as they have been for some centuries
        for (const s of [-1, 1]) {
          oval(g, shade(c, -0.3), s * 32, -92, 18, 17);
          oval(g, c, s * 32 - 2, -94, 16, 15);
          oval(g, 0xf2c14e, s * 32, -92, 11, 10);
          F(g, 0x1b1330, s * 32 - 7, -93, 14, 4);
        }
        for (const s of [-1, 1]) {
          limb(g, shade(c, s < 0 ? 0 : -0.2), s * 44, -30, s * 38, -2, 17, 13);
          for (const k of [-10, 0, 10]) oval(g, shade(c, s < 0 ? 0.12 : -0.14), s * 38 + k, -1, 6, 4);
        }
        // things have been growing on it
        for (let i = 0; i < 44; i++) F(g, r.pick([0x6f9a4a, 0x8ab85a, 0x5a7a3a]), r.r(-46, 40), -88 + Math.abs(r.r(-14, 14)), r.i(4, 9), 3);
        for (const [x, y, k] of [[-10, -90, 7], [4, -92, 5], [-18, -86, 5]]) {
          F(g, 0xe7dcc4, x - 1.5, y - k, 3, k + 2);
          shape(g, 0x8d6bb8, [x - k, y - k, x - k * 0.6, y - k * 1.8, x, y - k * 2.1, x + k * 0.6, y - k * 1.8, x + k, y - k]);
          oval(g, 0xc9f2e4, x - 1, y - k * 1.5, 1.4, 1.2);
        }
      },
      over(g, x, y, now, q) {
        const b = (now * 0.21 + (q.x % 3)) % 1;
        // it blinks. It has always blinked. People agree not to mention it
        if (b < 0.035) {
          g.fillStyle = '#5a8a58';
          for (const s of [-1, 1]) g.fillRect(x + s * 16 - 6, y - 51, 12, 10);
        }
        const k = Math.max(0, Math.sin(now * 1.3)) * 3;
        g.fillStyle = 'rgba(240,238,190,.55)';
        g.beginPath();
        g.ellipse(x - 2, y - 14, 14 + k, 9 + k * 0.8, 0, 0, TAU);
        g.fill();
        for (const [a, c] of [[-5, -51], [2, -52], [-9, -48]]) lamp(g, x + a, y + c, 2, '#b99af0', 0.5 + Math.sin(now * 2 + a) * 0.2);
      },
    },
    cinderquay: {
      n: 'The Iron Giant’s Hand',
      go: 'Take the iron hand',
      w: 86,
      up: 96,
      hw: 30,
      dep: 14,
      light: 80,
      lz: 20,
      art(g, r) {
        const c = 0x7a4a3a,
          seg = (x0, y0, x1, y1, w, k) => {
            limb(g, shade(c, k), x0, y0, x1, y1, w, w * 0.92);
            oval(g, shade(c, k - 0.4), x1, y1, w * 0.52, w * 0.4);
            oval(g, shade(c, k + 0.2), x1 - w * 0.12, y1 - 1, w * 0.3, w * 0.24);
          };
        oval(g, 0x2c242c, 0, 0, 74, 12);
        for (let i = 0; i < 9; i++) boulder(g, -66 + i * 16.5, r.i(8, 14), r.i(9, 19), 0x443a44, r);
        // a wrist, going a long way down
        limb(g, shade(c, -0.12), 2, 2, 0, -44, 54, 50);
        for (const y of [-12, -30]) (F(g, shade(c, -0.44), -26, y, 53, 7), F(g, shade(c, 0.16), -26, y, 34, 2));
        shape(g, shade(c, -0.3), [-34, -42, 34, -42, 42, -92, 30, -104, -32, -104, -42, -88]);
        shape(g, c, [-34, -42, 12, -42, 18, -104, -32, -104, -42, -88]);
        shape(g, shade(c, 0.18), [-34, -44, -22, -44, -24, -102, -32, -104, -42, -88]);
        for (let i = 0; i < 50; i++) F(g, r.pick([0xb5602a, 0x5a3028, 0x9a5236, 0x3f6f6a]), r.r(-34, 32), r.r(-102, -46), r.i(3, 7), 2);
        for (const [x, y] of [[-28, -50], [26, -50], [-32, -92], [30, -94], [0, -96], [-8, -52]]) (oval(g, shade(c, -0.5), x + 0.6, y + 0.8, 3.2, 3.2), oval(g, shade(c, 0.34), x, y, 2.2, 2.2));
        // four fingers and a thumb, open, as if somebody had been about to put something in it
        for (const [x, a, L, w] of [[-31, -8, 34, 15], [-11, -3, 42, 16], [10, 3, 40, 16], [30, 9, 31, 14]]) {
          seg(x, -100, x + a, -100 - L, w, -0.02);
          seg(x + a, -100 - L, x + a * 1.5, -100 - L * 1.72, w * 0.9, 0.04);
        }
        seg(36, -62, 60, -84, 17, -0.08);
        seg(60, -84, 68, -112, 15, -0.02);
        // still hot, in there
        for (const p of [[-20, -72, -8, -80, 6, -72, 18, -80], [-12, -58, 2, -64, 16, -58]]) (wire(g, 0x8a2a14, 6, ...p), wire(g, 0xff7a2c, 3, ...p), wire(g, 0xffd98a, 1.2, ...p));
      },
      over(g, x, y, now) {
        const k = 0.6 + Math.sin(now * 2.2) * 0.25;
        for (const [a, b] of [[-5, -38], [4, -37], [1, -31]]) lamp(g, x + a, y + b, 3, '#ff8a3c', k * 0.6);
        for (let i = 0; i < 5; i++) {
          const u = (now * 0.3 + i / 5) % 1;
          g.globalAlpha = (1 - u) * 0.9;
          g.fillStyle = i % 2 ? '#ffb04a' : '#ff6a2c';
          g.fillRect(x + Math.sin(i * 5 + now) * 10, y - 38 - u * 46, 1.1, 1.1);
        }
        g.globalAlpha = 1;
      },
    },
    orchardback: {
      n: 'The Turtle’s Head',
      go: 'Whisper to the turtle',
      w: 112,
      up: 66,
      hw: 46,
      dep: 16,
      art(g, r) {
        const c = 0x7a8a62;
        // the neck comes out of the hill
        boulder(g, 78, 32, 74, 0x6f7a5a, r, { top: 0x7aa84a, deep: 1.6 });
        shape(g, shade(c, -0.34), [100, 0, 96, -66, 54, -78, 24, -62, 16, 0]);
        shape(g, shade(c, -0.12), [92, -30, 88, -70, 54, -78, 24, -62, 18, -26]);
        for (let i = 0; i < 6; i++) wire(g, shade(c, -0.46), 2, 34 + i * 10, -74 + Math.abs(i - 2) * 2, 27 + i * 11, -40, 32 + i * 11, -2);
        // a head the size of a barn
        shape(g, shade(c, -0.26), [-96, -12, -92, -38, -68, -62, -30, -74, 14, -72, 38, -52, 40, -20, 30, 0, -78, 0]);
        shape(g, c, [-96, -14, -92, -38, -68, -62, -30, -74, 14, -72, 34, -54, 30, -34, -20, -24, -70, -20]);
        shape(g, shade(c, 0.2), [-90, -36, -68, -62, -30, -74, 14, -72, 4, -64, -34, -62, -62, -50]);
        // the beak, and a mouth that has not opened since there were people
        shape(g, 0x5a5a48, [-100, -18, -92, -38, -78, -44, -76, -22, -84, -6, -96, -4]);
        shape(g, 0x8a8668, [-98, -20, -92, -38, -80, -43, -82, -26, -92, -16]);
        wire(g, shade(c, -0.6), 4, -96, -14, -70, -18, -30, -18, 10, -26, 30, -34);
        for (let i = 0; i < 30; i++) {
          const x = r.r(-70, 26),
            y = r.r(-66, -26);
          shape(g, shade(c, r.pick([-0.18, 0.1, -0.08])), [x, y, x + 6, y - 3, x + 11, y, x + 9, y + 5, x + 2, y + 5]);
        }
        // the lid
        oval(g, shade(c, -0.4), -34, -47, 17, 13);
        oval(g, shade(c, 0.06), -34, -48, 14, 10.5);
        for (const k of [-3, 2]) wire(g, shade(c, -0.36), 1.6, -47, -48 + k, -34, -45 + k, -21, -48 + k);
        for (let i = 0; i < 46; i++) F(g, r.pick([0x7aa84a, 0x8fbf5a, 0x5f8a3f]), r.r(-54, 26), -74 + r.r(-3, 8) + Math.abs(r.r(-3, 3)), r.i(4, 9), 3.4);
        for (const [x, k] of [[-10, 15], [6, 20], [16, 13]]) (F(g, 0x6b4a33, x - 1.5, -74 - k, 3, k), bush(g, x, -78 - k, 11, 9, 0x5f9a4c, r));
      },
      over(g, x, y, now, q) {
        q.eye = lerp(q.eye || 0, near(q, 84) ? 1 : 0, 0.05);
        if (q.eye < 0.03) return;
        const h = 5.4 * q.eye,
          p = R.p || q,
          a = Math.atan2(p.y - q.y + 24, p.x - q.x + 17);
        g.save();
        g.beginPath();
        g.ellipse(x - 17, y - 23.6, 7.4, h, 0, 0, TAU);
        g.clip();
        g.fillStyle = '#c9782a';
        g.fillRect(x - 25, y - 31, 16, 16);
        g.fillStyle = '#ffd98a';
        g.beginPath();
        g.arc(x - 17 + Math.cos(a) * 1.4, y - 23.6 + Math.sin(a), 4.4, 0, TAU);
        g.fill();
        g.fillStyle = '#1b1330';
        g.fillRect(x - 18 + Math.cos(a) * 2.4, y - 28 + Math.sin(a) * 1.4, 2.2, 9);
        g.fillStyle = '#fff';
        g.fillRect(x - 20, y - 27, 1.6, 1.6);
        g.restore();
      },
    },
    vireglass: {
      n: 'The Fallen Mirror',
      go: 'Look into the mirror',
      w: 84,
      up: 84,
      hw: 32,
      dep: 13,
      light: 60,
      lz: 36,
      art(g, r) {
        const gd = 0xd9a23c,
          A = [-58, -4, -44, -138, 34, -152, 62, -20];
        for (const [x, w, h, k] of [[-66, 5, 30, -4], [66, 6, 36, 6], [74, 4, 20, 4]]) shard(g, x, w, h, k, 0xf2a6cc);
        shape(g, shade(gd, -0.44), [A[0] - 8, A[1] + 4, A[2] - 8, A[3] - 8, A[4] + 8, A[5] - 8, A[6] + 8, A[7] + 8]);
        shape(g, gd, [A[0] - 6, A[1] + 2, A[2] - 6, A[3] - 6, A[4] + 6, A[5] - 6, A[6] + 5, A[7] + 6]);
        shape(g, shade(gd, 0.34), [A[0] - 6, A[1] + 2, A[2] - 6, A[3] - 6, A[4] + 6, A[5] - 6, A[4] + 3, A[5] - 2, A[2] - 2, A[3] - 2, A[0] - 1, A[1]]);
        shape(g, 0x5a4a7a, [A[0] + 4, A[1] - 4, A[2] + 3, A[3] + 4, A[4] - 3, A[5] + 4, A[6] - 4, A[7] - 3]);
        shape(g, 0x8f8fd0, [-51, -12, -40, -130, 30, -143, 40, -96, -6, -40]);
        shape(g, 0xb8c8f2, [-50, -20, -40, -130, 6, -138, -8, -80]);
        shape(g, 0xe4ecff, [-48, -40, -40, -128, -26, -131, -36, -52]);
        // it broke, and the sky in it broke too
        for (const p of [[8, -78, -30, -118], [8, -78, 26, -138], [8, -78, 50, -52], [8, -78, 4, -30], [8, -78, -46, -50], [-14, -98, -38, -84], [26, -66, 34, -34]]) (wire(g, 0x2f2850, 2.6, ...p), wire(g, 0xffffff, 1, p[0] - 1, p[1], p[2] - 1, p[3]));
        // the frame had flowers on it
        for (let i = 0; i < 9; i++) {
          const u = i / 8,
            x = lerp(A[2] - 5, A[4] + 5, u),
            y = lerp(A[3] - 6, A[5] - 6, u);
          oval(g, shade(gd, -0.3), x, y, 7, 6);
          oval(g, shade(gd, 0.2), x - 1, y - 1, 5, 4);
          oval(g, shade(gd, 0.6), x - 1, y - 1, 2, 1.6);
        }
        for (const [x0, y0, x1, y1] of [[A[0] - 6, A[1], A[2] - 6, A[3]], [A[6] + 6, A[7], A[4] + 6, A[5]]]) for (let i = 1; i < 7; i++) oval(g, shade(gd, i % 2 ? 0.24 : -0.2), lerp(x0, x1, i / 7), lerp(y0, y1, i / 7), 5, 6);
        shape(g, 0xe8c898, [-80, 2, -60, -12, -30, -4, 0, -13, 34, -4, 66, -15, 86, 2]);
        shape(g, 0xd4b080, [-80, 2, -40, 0, 0, -3, 40, 0, 86, 2]);
      },
      over(g, x, y, now, q) {
        // somebody walks past in it, a little after you do
        g.save();
        g.beginPath();
        g.moveTo(x - 27, y - 5);
        g.lineTo(x - 20, y - 67);
        g.lineTo(x + 15, y - 73);
        g.lineTo(x + 28, y - 12);
        g.clip();
        g.globalAlpha = 0.22;
        g.fillStyle = '#ffffff';
        const s = ((now * 16) % 150) - 60;
        g.beginPath();
        g.moveTo(x + s, y);
        g.lineTo(x + s + 9, y);
        g.lineTo(x + s - 11, y - 78);
        g.lineTo(x + s - 20, y - 78);
        g.fill();
        const p = R.p;
        if (p && near(q, 120)) {
          q.lagX = lerp(q.lagX === undefined ? p.x : q.lagX, p.x, 0.03);
          const X = x + clamp((q.lagX - q.x) * 0.5, -20, 20);
          g.globalAlpha = 0.42;
          g.fillStyle = '#1f1a3a';
          g.beginPath();
          g.ellipse(X, y - 33, 3.4, 4, 0, 0, TAU);
          g.fill();
          g.fillRect(X - 4, y - 29, 8, 14);
          g.fillRect(X - 3, y - 15, 2.4, 9);
          g.fillRect(X + 0.8, y - 15, 2.4, 9);
        }
        g.restore();
      },
    },
    hollowpine: {
      n: 'The Ice Whale',
      go: 'Listen to the ice',
      w: 124,
      up: 80,
      hw: 52,
      dep: 16,
      light: 80,
      lz: 40,
      art(g, r) {
        const I = [-112, 2, -118, -34, -98, -78, -52, -96, 8, -90, 56, -100, 98, -70, 114, -28, 108, 2];
        oval(g, 0xdfeaf6, 0, 1, 118, 10);
        shape(g, 0x6f9ac0, I);
        shape(g, 0x8fbbdc, [-112, 0, -118, -34, -98, -78, -52, -96, 8, -90, 56, -100, 62, -70, 20, -62, -40, -70, -84, -50, -92, 0]);
        // it is looking at you. It has been looking for a while
        g.save();
        g.beginPath();
        for (let i = 0; i < I.length; i += 2) i ? g.lineTo(I[i], I[i + 1]) : g.moveTo(I[0], I[1]);
        g.clip();
        shape(g, 0x2c4866, [-104, -20, -96, -46, -66, -64, -20, -68, 30, -62, 70, -52, 104, -60, 120, -78, 116, -48, 122, -30, 96, -36, 60, -22, 10, -10, -60, -6]);
        shape(g, 0x3f6286, [-100, -28, -92, -46, -66, -62, -20, -66, 30, -60, 66, -52, 20, -48, -40, -46, -84, -34]);
        shape(g, 0xa8c4d8, [-102, -18, -70, -22, -20, -20, 10, -14, -58, -6]);
        for (let i = 0; i < 8; i++) wire(g, 0x5f86a4, 1.4, -92 + i * 11, -20, -84 + i * 11, -8);
        shape(g, 0x24405c, [-26, -22, -8, -4, 10, -2, -4, -24]);
        oval(g, 0x16263a, -72, -36, 5, 5);
        oval(g, 0xfff2c0, -73, -37, 2, 2);
        g.globalAlpha = 0.36;
        F(g, 0xbfe0f6, -120, -104, 240, 108);
        g.globalAlpha = 1;
        g.restore();
        for (const p of [[-98, -78, -84, -50, -92, 0], [-84, -50, -40, -70, 20, -62, 62, -70, 56, -100], [62, -70, 84, -40, 78, 0], [-40, -70, -52, -96], [20, -62, 30, -20, 22, 0], [-20, -66, -30, -30]]) wire(g, 0xe8f6ff, 1.6, ...p);
        shape(g, 0xd8eefc, [-98, -78, -52, -96, -40, -70, -84, -50]);
        shape(g, 0xf4fbff, [-96, -76, -52, -94, -50, -88, -88, -68]);
        shape(g, 0xb8dcf4, [8, -90, 56, -100, 62, -70, 20, -62]);
        // the tail did not fit
        limb(g, 0x3f6286, 92, -66, 104, -112, 20, 12, 5);
        shape(g, 0x2c4866, [103, -108, 78, -134, 66, -130, 72, -146, 100, -134, 108, -122]);
        shape(g, 0x3f6286, [103, -108, 118, -134, 122, -146, 112, -140, 104, -124]);
        for (let i = 0; i < 80; i++) {
          const x = r.r(-108, 100);
          F(g, r.pick([0xffffff, 0xeaf4fc, 0xd4e4f4]), x, -96 + Math.pow(Math.abs(x) / 100, 3) * 50 + r.r(-4, 6), r.i(4, 10), r.i(3, 5));
        }
        for (let i = 0; i < 9; i++) boulder(g, -104 + i * 26, r.i(8, 13), r.i(6, 13), 0xc6dcf0, r);
      },
      over(g, x, y, now) {
        // breath, about once a minute, where the ice is thin
        const u = (now % 9) / 3.4;
        if (u < 1) {
          g.fillStyle = '#eaf6ff';
          for (let i = 0; i < 7; i++) {
            g.globalAlpha = (1 - u) * 0.5;
            g.beginPath();
            g.arc(x - 24 + Math.sin(i * 2.1) * 7 * u, y - 46 - u * 24 - i * 2.4, 2 + u * 4, 0, TAU);
            g.fill();
          }
          g.globalAlpha = 1;
        }
        lamp(g, x - 36.5, y - 18.5, 1.4, '#fff2c0', 0.5 + Math.sin(now * 0.7) * 0.3);
      },
    },
    paperwick: {
      n: 'The Complaints Tower',
      go: 'File a complaint',
      w: 74,
      up: 116,
      hw: 24,
      dep: 13,
      art(g, r) {
        const box = (x, y, w, h, c, open) => {
          F(g, shade(c, -0.3), x - w / 2, y - h, w, h);
          F(g, c, x - w / 2, y - h, w * 0.8, h);
          F(g, shade(c, 0.24), x - w / 2, y - h, w, 3);
          const n = Math.max(1, Math.round(h / 22));
          for (let i = 0; i < n; i++) {
            const Y = y - h + 4 + (i * (h - 4)) / n,
              H = (h - 4) / n - 3,
              out = open === i;
            if (out) {
              F(g, shade(c, -0.5), x - w / 2 + 3, Y, w - 6, H);
              for (let k = 0; k < 9; k++) F(g, r.pick([0xf6f2e4, 0xe0dac4, 0xfbf8ee]), x - w / 2 + 5 + k * (w - 14) * 0.11, Y - r.i(4, 13), 6, 16);
              F(g, shade(c, 0.12), x - w / 2 + 1, Y + 6, w - 2, H);
            } else {
              F(g, shade(c, -0.2), x - w / 2 + 3, Y, w - 6, H);
              F(g, shade(c, 0.1), x - w / 2 + 3, Y, w - 10, H - 2);
            }
            const y2 = Y + (out ? 6 : 0);
            F(g, 0xf0ece0, x - 9, y2 + 3, 15, 5);
            F(g, 0x4a4656, x - 7, y2 + 5, 9, 1.4);
            F(g, 0xd9b45a, x - 6, y2 + H - 6, 10, 3);
          }
        };
        const c = [0x5a6a7a, 0x7a6a58, 0x4f6a62, 0x6a5a72, 0x7a5a4a];
        for (let i = 0; i < 34; i++) shape(g, r.pick([0xf6f2e4, 0xe0dac4, 0xd4ceb8]), ((x, y) => [x, y, x + 11, y - 3, x + 13, y + 3, x + 2, y + 6])(r.r(-66, 54), r.r(-9, 1)));
        box(-26, 0, 46, 48, c[0], 1);
        box(24, 0, 48, 48, c[1]);
        box(-2, -47, 60, 46, c[2], 0);
        box(5, -92, 48, 44, c[3], 1);
        box(-3, -135, 40, 42, c[4]);
        box(4, -176, 30, 24, c[0], 0);
        // the slot
        F(g, 0x26315a, -25, -73, 46, 17);
        F(g, 0xf0ece0, -23, -71, 42, 13);
        F(g, 0x26315a, -19, -68, 34, 2);
        F(g, 0x26315a, -19, -64, 24, 2);
        F(g, 0x1b1330, -17, -55, 30, 4);
        shape(g, 0x5f7fd0, [6, -224, 6, -201, 9, -201, 9, -224]);
        shape(g, 0x33427a, [9, -224, 34, -218, 9, -211]);
        // a stamp, on a chain, so that nobody takes it
        wire(g, 0x8a8698, 1.6, 30, -48, 36, -36, 33, -26);
        F(g, 0xb5302a, 28, -27, 10, 8);
      },
      over(g, x, y, now) {
        for (let i = 0; i < 5; i++) {
          const u = (now * 0.11 + i / 5) % 1,
            X = x + Math.sin(now * 1.1 + i * 9) * 17 + (i - 2) * 7,
            Y = y - 100 + u * 98,
            w = Math.cos(now * 3 + i * 4);
          g.globalAlpha = Math.min(1, Math.sin(u * Math.PI) * 3);
          g.fillStyle = w > 0 ? '#fbf8ee' : '#cfc9b4';
          g.fillRect(X - Math.abs(w) * 3, Y, Math.abs(w) * 6 + 0.6, 4);
        }
        g.globalAlpha = 1;
      },
    },
    kettledrum: {
      n: 'The Lightning Rod',
      go: 'Hold the lightning rod',
      w: 70,
      up: 134,
      hw: 25,
      dep: 13,
      light: 90,
      lz: 90,
      art(g, r) {
        const c = 0x6a5a62,
          cu = 0xc07a4a;
        for (let i = 0; i < 6; i++) boulder(g, -54 + i * 22, r.i(9, 15), r.i(9, 18), c, r);
        // the drum the whole thing stands on
        cyl(g, 0, -4, 92, 34, 0x8a3a34, 9);
        for (let i = 0; i < 8; i++) wire(g, 0xf2d9a0, 1.8, -44 + i * 11.6, -36, -38 + i * 11.6, -4, -32 + i * 11.6, -36);
        oval(g, 0x5a2a28, 0, -38, 47, 12);
        oval(g, 0xf2e2bc, 0, -40, 44, 10);
        oval(g, 0xd9c08a, 0, -40, 30, 6.5);
        // the rod, and everything tied to it since
        for (const s of [-1, 1]) (wire(g, 0x3a3448, 5, s * 34, -38, 0, -104), wire(g, 0x8a8698, 2, s * 34 - 1, -38, -1, -104));
        for (let j = 0; j < 214; j++) {
          const w = lerp(9, 3, j / 214);
          F(g, 0x3a3448, -w / 2, -40 - j, w, 1.6);
          F(g, 0xa8aab8, -w / 2 + 1, -40 - j, w * 0.36, 1.6);
        }
        for (let i = 0; i < 15; i++) {
          const y = -112 - i * 5.4;
          wire(g, shade(cu, -0.44), 4, -10, y + 2, 0, y + 5, 10, y - 1);
          wire(g, cu, 2.4, -10, y + 1, 0, y + 4, 10, y - 2);
          F(g, shade(cu, 0.5), -6, y + 2, 4, 1.4);
        }
        for (const [y, k] of [[-198, 8], [-218, 6], [-236, 5]]) (oval(g, 0x4a2c1c, 0, y, k + 1.4, k + 1), oval(g, cu, 0, y, k, k), oval(g, shade(cu, 0.5), -k * 0.3, y - k * 0.3, k * 0.4, k * 0.34));
        shape(g, 0xe8eaf2, [-2, -250, 0, -266, 2, -250]);
        for (const [x, y, k] of [[-22, -62, 0xe4a23a], [-12, -84, 0x3fa7a0], [14, -80, 0xd9542f], [24, -58, 0xf2d9a0]]) (F(g, k, x, y, 5, 15), F(g, shade(k, -0.34), x + 3, y, 2, 15));
      },
      over(g, x, y, now) {
        const hard = R.wx && R.wx.k === 'storm',
          f = Math.floor(now * 11),
          h = hash2(f, 77);
        lamp(g, x, y - 128, 3, '#cfe8ff', hard ? 1 : 0.4 + Math.sin(now * 3) * 0.2);
        if (h > (hard ? 0.45 : 0.86)) {
          g.strokeStyle = '#eaf6ff';
          g.lineWidth = 0.9;
          g.beginPath();
          let X = x,
            Y = y - 130;
          g.moveTo(X, Y);
          for (let i = 1; i < 9; i++) {
            X = x + (hash2(f, i) - 0.5) * (8 + i * 4);
            Y = y - 130 + i * 13;
            g.lineTo(X, Y);
          }
          g.stroke();
          lamp(g, X, Y, 3, '#cfe8ff', 0.8);
        }
      },
    },
    gloamharbour: {
      n: 'The Upside-Down Ship',
      go: 'Knock three times',
      w: 124,
      up: 76,
      hw: 52,
      dep: 16,
      light: 100,
      lz: 26,
      art(g, r) {
        const c = 0x4f4058;
        // props under it, and what they keep out of the wet
        for (const x of [-92, -58, 56, 88]) limb(g, 0x6a5040, x, 0, x + 2, -30, 7, 6);
        F(g, 0x17101f, -90, -34, 178, 32);
        for (let i = 0; i < 9; i++) {
          const x = -84 + i * 20;
          if (Math.abs(x) > 22) (F(g, 0x2f2438, x, -30, 17, 30), F(g, 0x3c2f46, x, -30, 11, 30), dim(g, 0.3, x + 8, -30, 1.4, 30));
        }
        const H = [-118, -34, -110, -56, -84, -84, -40, -104, 10, -110, 60, -102, 96, -78, 116, -50, 122, -32, 96, -26, -96, -26];
        shape(g, shade(c, -0.3), H);
        shape(g, c, [-118, -34, -110, -56, -84, -84, -40, -104, 10, -110, 40, -106, 34, -60, 20, -28, -96, -28]);
        shape(g, shade(c, 0.18), [-110, -56, -84, -84, -40, -104, 10, -110, 4, -100, -42, -92, -80, -72, -104, -50]);
        for (let i = 0; i < 6; i++) wire(g, shade(c, -0.46), 1.6, -114 + i * 7, -36 - i * 11, -50 + i * 6, -42 - i * 12, 30, -44 - i * 12.6, 116 - i * 10, -38 - i * 10);
        for (let i = 0; i < 70; i++) F(g, r.pick([0xa8a0a8, 0x7a7088, 0x5f8a7a, 0xc9c0c0]), r.r(-96, 94), -r.r(34, 92), r.i(2, 4), 2);
        // the keel, which is now the roof
        wire(g, 0x2a1f30, 9, -106, -62, -80, -90, -40, -110, 10, -116, 60, -108, 98, -84);
        wire(g, 0x7a6480, 4, -106, -64, -80, -92, -40, -112, 10, -118, 60, -110, 96, -86);
        limb(g, 0x5a4a50, 40, -108, 42, -134, 13, 12);
        F(g, 0x3a2f3c, 33, -138, 19, 6);
        // a door, a very small window in it, and the name upside down
        F(g, 0x2a1f30, -20, -46, 40, 47);
        F(g, 0x6a3a4a, -16, -42, 32, 43);
        for (const x of [-6, 4]) dim(g, 0.34, x, -42, 1.6, 43);
        F(g, 0x1b1330, -7, -34, 14, 5);
        F(g, 0xffd98a, -5, -33, 10, 3);
        F(g, 0xd9b45a, 9, -20, 4, 4);
        F(g, 0xd8c8a0, 44, -58, 44, 13);
        for (let i = 0; i < 7; i++) F(g, 0x3a2f3c, 48 + i * 5.4, -55, 3, r.i(4, 8));
        for (const x of [-32, 32]) (F(g, 0x2a1f30, x - 1, -50, 2, 8), F(g, 0x4a3226, x - 6, -42, 12, 16), F(g, 0xffc46a, x - 4, -39, 8, 10), F(g, 0xfff2c0, x - 2, -37, 4, 5));
        for (const [x, k] of [[-68, 0], [66, 1]]) k ? THING._.crate(g, x, 2, 28, 22, 0x7a6050, 7) : THING._.barrel(g, x, 2, 24, 28, 0x7a5a48);
      },
      over(g, x, y, now) {
        for (const a of [-16, 16]) lamp(g, x + a, y - 17, 4.4, '#ffb85a', 0.6 + Math.sin(now * 5 + a) * 0.1);
        // smoke from a stove nobody will admit to
        g.fillStyle = '#8a8098';
        for (let i = 0; i < 6; i++) {
          const u = (now * 0.16 + i / 6) % 1;
          g.globalAlpha = (1 - u) * 0.34;
          g.beginPath();
          g.arc(x + 21 + Math.sin(u * 5 + i) * 4 + u * 9, y - 70 - u * 34, 2.4 + u * 5, 0, TAU);
          g.fill();
        }
        g.globalAlpha = 1;
      },
    },
    toll: {
      n: 'The Stair Without a Tower',
      go: 'Climb the stair',
      w: 96,
      up: 126,
      hw: 34,
      dep: 14,
      light: 110,
      lz: 60,
      art(g, r) {
        const c = 0x6a8a90,
          step = (x, y, w, k) => {
            F(g, shade(c, -0.44 + k), x - w / 2, y - 3, w, 12);
            F(g, shade(c, -0.1 + k), x - w / 2, y - 3, w * 0.7, 9);
            F(g, shade(c, 0.3 + k), x - w / 2, y - 6, w, 4);
          };
        oval(g, 'rgba(60,190,180,.3)', 0, 0, 78, 11);
        for (const [x, w, h] of [[-62, 13, 20], [58, 15, 26], [72, 9, 13]]) boulder(g, x, w, h, c, r, { top: 0x3f9a90 });
        // the drum of a tower that was never built, one course high
        clad(g, 'stone', shade(c, -0.14), -48, -24, 96, 25);
        glow(g, 0.24, -48, -24, 96, 2);
        dim(g, 0.24, 22, -24, 26, 25);
        for (let i = 0; i < 17; i++) {
          const a = i * 0.52 - 1.9,
            x = Math.sin(a) * 38,
            z = Math.cos(a),
            y = -26 - i * 9;
          if (z < 0) (step(x, y, 34, -0.2), F(g, shade(c, -0.56), x - 3, y + 8, 6, 20));
        }
        limb(g, shade(c, -0.1), 0, -22, 0, -182, 13, 8);
        for (let i = 0; i < 17; i++) {
          const a = i * 0.52 - 1.9,
            x = Math.sin(a) * 38,
            z = Math.cos(a),
            y = -26 - i * 9;
          if (z >= 0) {
            step(x, y, 40, 0.04);
            F(g, 0x7df9e9, x - 4, y + 1, 8, 1.6);
          }
        }
        for (const y of [-40, -90, -140]) (oval(g, 0xf2c14e, 0, y, 6, 2.6), oval(g, 0xffe9a0, -2, y - 1, 3, 1));
        for (let i = 0; i < 30; i++) F(g, r.pick([0x3f9a90, 0x5fc0b0, 0x2f7a78]), r.r(-46, 42), -r.r(-1, 22), r.i(3, 7), 3);
      },
      over(g, x, y, now) {
        // it goes on after it stops
        for (let i = 0; i < 6; i++) {
          const a = (17 + i) * 0.52 - 1.9,
            X = x + Math.sin(a) * 19,
            Y = y - 13 - (17 + i) * 4.5 + Math.sin(now * 1.2 + i) * 1.2;
          g.globalAlpha = (1 - i / 6.5) * (0.62 + 0.2 * Math.sin(now * 2 + i));
          g.fillStyle = '#8fe8dc';
          g.fillRect(X - 9 + i, Y - 3, 18 - i * 2, 2);
          g.fillStyle = '#4f8f94';
          g.fillRect(X - 9 + i, Y - 1, 18 - i * 2, 3);
        }
        g.globalAlpha = 1;
        const u = (now * 0.12) % 1;
        lamp(g, x + Math.sin(u * 22 * 0.52 - 1.9) * 19, y - 16 - u * 22 * 4.5, 1.8, '#c9fff4', Math.sin(u * Math.PI));
      },
    },
  };
  T_.land = {
    r: 1,
    art: q => {
      const D = LAND[q.isl];
      return th('land|' + q.isl, D.w, D.up, 7, g => D.art(g, R_('land' + q.isl)));
    },
    over(g, x, y, now, q) {
      const D = LAND[q.isl];
      if (D.over) D.over(g, x, y, now, q);
    },
  };
  /** The landmark of an island, ready to be put down. */
  const landmark = id => {
    const D = LAND[id];
    return D && { k: 'land', act: 'land', isl: id, id: 'land.' + id, n: D.n, r: 1, hw: D.hw, dep: D.dep, light: D.light, lz: D.lz };
  };
  Object.assign(THING, T_);
  THING._.limb = limb;
  THING._.boulder = boulder;
  THING._.shard = shard;
  THING._.root = root;
  THING._.fork = fork;
  /** Kinds that do not move in the wind. */
  const STIFF = { crystal: 1, coral: 1, shroom: 1, char: 1 };
  /** The settings a thing brings with it, for whoever puts it in the world. */
  const base = k => {
    const H = THING[k] || {};
    return { k, r: H.r || (H.hw ? 1 : 0), hw: H.hw, dep: H.dep, light: H.light || undefined, lz: H.lz, act: H.act };
  };
  /** Which way round a camp is laid out. */
  const side = c => (strHash(`camp${Math.round(c.x)},${Math.round(c.y)}`) & 8 ? 1 : -1);
  /** Make a clearing look slept in: tents, somewhere to sit, a flag, and other people's belongings. */
  function camp(z, c, o) {
    const r = RNG(strHash(`camp${Math.round(c.x)},${Math.round(c.y)}`)),
      s = side(c),
      add = (k, x, y, e) => addProp(z, Object.assign(base(k), { x: c.x + x * s, y: c.y + y, isl: o.isl }, e));
    add('camptent', -42, -20, { c: r.pick(['#b8a888', '#a89070', '#9aa088', '#b09a9a']), v: 0 });
    add('camptent', 2, -44, { c: r.pick(['#a89070', '#8a9a90', '#b8a888']), v: 1 });
    add('campflag', -20, -40, { fac: o.fac });
    add('logseat', -24, 13);
    add('logseat', 22, 20);
    add('arms', 48, 6, { v: r.i(0, 1) });
    add(r.pick(['crates', 'barrels']), -50, 26, { v: r.i(0, 1) });
  }
  /** Where the people sit who live there: [x, y, what they do, which way they look]. */
  const SEATS = [
    [-24, 16, 'sitdrink', 1],
    [22, 23, 'sittalk', -1],
    [38, -8, 'arms', -1],
    [-4, -32, 'look', 1],
  ];
  /** A cache out of sight of the town, with a tower to see who is coming. */
  function hideout(z, c, o) {
    const s = side(c),
      add = (k, x, y, e) => addProp(z, Object.assign(base(k), { x: c.x + x * s, y: c.y + y, isl: o.isl }, e));
    add('lookout', -38, -18);
    add('camptent', 34, -26, { c: '#6a5a62', v: 2 });
    add('campflag', 6, -30, { fac: 'pirate' });
    add('barrels', -44, 22);
    add('crates', 46, 14, { v: 1 });
    add('lamp', 18, 2, { act: undefined });
  }
  /** Fill the empty ground between the trees. free(tx, ty) says whether a tile is spare. */
  function undergrow(z, id, info, seed, free) {
    const L = UNDER[id];
    if (!L) return;
    const r = RNG(seed ^ strHash('under' + id)),
      n = Math.round((info.r / TS) * 3.4);
    for (let i = 0; i < n; i++) {
      // in patches, the way things grow
      const a = r() * TAU,
        d = Math.sqrt(r.r(0.05, 0.86)) * (info.r / TS),
        X = info.cx / TS + Math.cos(a) * d,
        Y = info.cy / TS + Math.sin(a) * d * 0.9,
        [v, c] = r.pick(L);
      for (let k = r.i(1, 4); k > 0; k--) {
        const x = Math.round(X + r.r(-2.4, 2.4)),
          y = Math.round(Y + r.r(-1.8, 1.8)),
          big = v === 'log' || v === 'stump' || v === 'skull';
        if (free(x, y) && !(big && k > 1)) addProp(z, { k: 'brush', v, c, w: r.i(0, 2), x: x * TS + r.i(3, 13), y: y * TS + r.i(5, 14), r: 0, isl: id, still: big ? 1 : 0 });
      }
    }
    // and what the last tide left
    for (let i = 0, t = 0; i < 14 && t < 900; t++) {
      const a = r() * TAU,
        d = r.r(0.7, 1.1) * (info.r / TS),
        x = Math.round(info.cx / TS + Math.cos(a) * d),
        y = Math.round(info.cy / TS + Math.sin(a) * d * 0.9);
      if (!free(x, y, T.SAND)) continue;
      addProp(z, { k: 'bones', x: x * TS + r.i(2, 14), y: y * TS + r.i(4, 14), r: 0, isl: id });
      i++;
    }
  }
  /** Dress a cave: teeth on the floor, things that glow, and whatever the last people were doing. */
  function delve(z, rooms, seed, id) {
    const r = RNG(seed ^ 0x5a17),
      c = z.pal[0].rock,
      far = (x, y) => !z.props.some(p => Math.abs(p.x - x) < 30 && Math.abs(p.y - y) < 24) && dist(z.spawn, { x, y }) > 46,
      put = (k, x, y, e) => addProp(z, Object.assign(base(k), { x, y, isl: id }, e));
    rooms.forEach((q, i) => {
      for (let n = 0, t = 0; n < 5 && t < 30; t++) {
        const a = r() * TAU,
          d = (q.r - (n < 3 ? 0.9 : 1.6)) * TS,
          x = q.x * TS + 8 + Math.cos(a) * d,
          y = q.y * TS + 8 + Math.sin(a) * d * 0.9;
        if (z.t[((y / TS) | 0) * z.w + ((x / TS) | 0)] !== T.FLOOR || !far(x, y)) continue;
        if (n < 3) put('stalag', x, y, { v: r.i(0, 3), c: shade(c, 0.24) });
        else put('glowcap', x, y, { v: id === 'cinderquay' ? 2 : id === 'gloamharbour' || id === 'lanternfen' ? 1 : r.i(0, 2) });
        n++;
      }
      if (i === 2 || i === 4) {
        const x = q.x * TS + r.i(-30, 30),
          y = q.y * TS + r.i(-34, -14);
        if (far(x, y)) put('minecart', x, y);
      }
    });
  }
  return { TREE, SIZE, STIFF, UNDER, BRUSH, LAND, SEATS, landmark, tree, base, camp, side, hideout, undergrow, delve };
})();
