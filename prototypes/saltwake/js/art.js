'use strict';
/* Saltwake art: a software rasteriser that poses a skeleton and bakes real pixel frames,
   so any look (skin, coat, hat, weapon) works with every animation. */
const SZ = 128,
  FX = 64,
  FY = 100; // bake canvas and foot anchor
const buf = new Int32Array(SZ * SZ); // -1 empty, else 0xRRGGBB
const rgb = h => (typeof h === 'number' ? h : parseInt(h.slice(1), 16));
const mixC = (a, b, t) => {
  a = rgb(a);
  b = rgb(b);
  const f = s => Math.round(lerp((a >> s) & 255, (b >> s) & 255, t));
  return (f(16) << 16) | (f(8) << 8) | f(0);
};
const css = c => '#' + rgb(c).toString(16).padStart(6, '0');
const shade = (c, t) => (t < 0 ? mixC(c, 0x120c22, -t) : mixC(c, 0xfff2d0, t));
function mkCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, w | 0);
  c.height = Math.max(1, h | 0);
  return c;
}

const P = {
  px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 0 && y >= 0 && x < SZ && y < SZ) buf[y * SZ + x] = c;
  },
  rect(x, y, w, h, c) {
    x = Math.round(x);
    y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P.px(x + i, y + j, c);
  },
  disc(x, y, r, c, sq = 1) {
    for (let j = -Math.ceil(r); j <= r; j++)
      for (let i = -Math.ceil(r / sq); i <= r / sq; i++) if (i * i * sq * sq + j * j <= r * r + 0.3) P.px(x + i, y + j, c);
  },
  /** Tapered capsule. */
  limb(x0, y0, x1, y1, w0, w1, c) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5) + 1;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      P.disc(lerp(x0, x1, t), lerp(y0, y1, t), lerp(w0, w1, t) / 2, c);
    }
  },
};

/* ---------- poses ----------
   [hipX, hipY, lean, head,  frontArm, frontElbow, backArm, backElbow,  frontLeg, frontKnee, backLeg, backKnee,  weapon, spin]
   Angles in degrees: 0 hangs down, + swings toward the facing side. Weapon is absolute: 90 forward, 180 up. */
const B = [0, 0, 5, 0, 18, 45, -14, 30, 10, -8, -10, -10, 125, 0];
const pose = o => {
  const p = B.slice(),
    K = { hx: 0, hy: 1, le: 2, hd: 3, a: 4, b: 6, l: 8, m: 10, w: 12, r: 13 };
  for (const k in o) {
    const v = o[k];
    if (Array.isArray(v)) {
      p[K[k]] = v[0];
      p[K[k] + 1] = v[1];
    } else p[K[k]] = v;
  }
  return p;
};
const A = (d, k, o) => Object.assign({ d, k: k.map(q => [q[0], pose(q[1]), q[2] || 0]) }, o); // ease: 0 smooth, 1 snap-in, 2 settle
const loopWalk = (amp, lean, bob, arm) =>
  [0, 1, 2, 3, 4].map(i => {
    const s = [1, 0, -1, 0, 1][i],
      u = [0, 1, 0, -1, 0][i];
    return [
      i / 4,
      {
        hy: i % 2 ? -bob : bob * 0.4,
        le: lean,
        a: [-s * arm + 8, 40],
        b: [s * arm, 40],
        l: [s * amp, u > 0 ? -58 : -10],
        m: [-s * amp, u < 0 ? -58 : -10],
        w: 120 - s * 10,
      },
    ];
  });
const ANIM = {
  idle: A(
    1.5,
    [
      [0, {}],
      [0.5, { hy: 1, a: [14, 50], b: [-10, 36], w: 129, hd: 1 }],
      [1, {}],
    ],
    { loop: 1 },
  ),
  idle_low: A(
    1.3,
    [
      [0, { hy: 4, le: 18, a: [50, 60], b: [-40, 40], l: [34, -44], m: [-28, -30], w: 95 }],
      [0.5, { hy: 5, le: 20, a: [46, 66], b: [-44, 40], l: [36, -48], m: [-30, -34], w: 100 }],
      [1, { hy: 4, le: 18, a: [50, 60], b: [-40, 40], l: [34, -44], m: [-28, -30], w: 95 }],
    ],
    { loop: 1 },
  ),
  idle_proud: A(
    1.8,
    [
      [0, { le: -4, a: [-6, 14], b: [-34, 88], l: [8, 0], m: [-12, 0], w: 40 }],
      [0.5, { hy: 1, le: -5, a: [-8, 18], b: [-36, 92], l: [9, -2], m: [-13, -2], w: 44, hd: -1 }],
      [1, { le: -4, a: [-6, 14], b: [-34, 88], l: [8, 0], m: [-12, 0], w: 40 }],
    ],
    { loop: 1 },
  ),
  walk: A(0.62, loopWalk(26, 6, 1, 24), { loop: 1 }),
  run: A(0.44, loopWalk(44, 17, 2, 44), { loop: 1 }),
  sprint: A(0.34, loopWalk(56, 30, 3, 60), { loop: 1 }),
  jump: A(0.3, [
    [0, { hy: 5, le: 10, l: [40, -70], m: [-10, -50], a: [-30, 20], b: [-40, 20] }],
    [0.4, { hy: -2, le: 4, a: [120, 20], b: [100, 30], l: [20, -20], m: [-20, -30], w: 160 }],
    [1, { a: [90, 40], b: [-60, 40], l: [42, -70], m: [-6, -60], w: 150 }],
  ]),
  fall: A(
    0.4,
    [
      [0, { a: [110, 20], b: [-90, 20], l: [24, -40], m: [-20, -40], w: 160 }],
      [0.5, { a: [120, 26], b: [-100, 26], l: [28, -46], m: [-24, -36], w: 165 }],
      [1, { a: [110, 20], b: [-90, 20], l: [24, -40], m: [-20, -40], w: 160 }],
    ],
    { loop: 1 },
  ),
  land: A(0.16, [
    [0, { hy: 7, le: 24, a: [30, 20], b: [-40, 20], l: [54, -90], m: [-20, -84] }],
    [1, {}],
  ]),
  dodge: A(0.36, [
    [0, { hy: 5, le: 40, a: [60, 90], b: [40, 90], l: [70, -110], m: [40, -110], r: 0 }],
    [0.15, { hy: 9, le: 60, a: [70, 100], b: [50, 100], l: [100, -130], m: [80, -130], r: 60 }],
    [0.8, { hy: 9, le: 60, a: [70, 100], b: [50, 100], l: [100, -130], m: [80, -130], r: 340 }],
    [1, { hy: 4, le: 20, l: [34, -50], m: [-20, -40], r: 360 }],
  ]),
  guard: A(
    0.5,
    [
      [0, { hy: 3, le: 0, a: [70, 80], b: [50, 90], l: [26, -30], m: [-24, -24], w: 165 }],
      [1, { hy: 3, le: 0, a: [72, 80], b: [52, 90], l: [26, -30], m: [-24, -24], w: 167 }],
    ],
    { loop: 1 },
  ),
  parry: A(0.3, [
    [0, { hy: 3, a: [70, 80], b: [50, 90], w: 165 }],
    [0.25, { hx: 3, le: 14, a: [130, 10], b: [-50, 30], l: [34, -30], m: [-30, -10], w: 200 }, 1],
    [1, { a: [100, 30], w: 170 }],
  ]),
  hurt: A(0.28, [
    [0, { hx: -2, le: -22, hd: -2, a: [60, 20], b: [40, 30], l: [18, -10], m: [-26, -20], w: 70 }],
    [0.4, { hx: -3, le: -28, hd: -3, a: [70, 10], b: [50, 20], l: [24, -14], m: [-34, -26], w: 60 }],
    [1, {}],
  ]),
  stagger: A(
    1,
    [
      [0, { hy: 9, le: 34, hd: 3, a: [10, 10], b: [-4, 10], l: [70, -110], m: [-14, -100], w: 40 }],
      [0.5, { hy: 10, le: 40, hd: 4, a: [14, 8], b: [2, 8], l: [70, -110], m: [-14, -100], w: 36 }],
      [1, { hy: 9, le: 34, hd: 3, a: [10, 10], b: [-4, 10], l: [70, -110], m: [-14, -100], w: 40 }],
    ],
    { loop: 1 },
  ),
  knock: A(0.4, [
    [0, { le: -20, a: [90, 10], b: [80, 10], l: [40, -20], m: [20, -20], r: -30 }],
    [1, { le: -10, a: [120, 10], b: [100, 10], l: [30, -30], m: [10, -30], r: -80 }],
  ]),
  dead: A(0.5, [
    [0, { le: -10, a: [100, 10], b: [90, 10], r: -50 }],
    [0.6, { le: 0, a: [140, 10], b: [80, 20], l: [14, -10], m: [-8, -20], r: -94 }, 1],
    [1, { le: 0, a: [150, 6], b: [90, 10], l: [12, -6], m: [-6, -14], r: -90 }],
  ]),
  win: A(
    1.2,
    [
      [0, { hy: 3, a: [30, 60], w: 90, l: [20, -30], m: [-20, -30] }],
      [0.25, { hy: -2, le: -8, hd: -2, a: [172, 4], b: [-40, 80], l: [10, 0], m: [-14, 0], w: 182 }, 1],
      [0.6, { hy: 0, le: -8, hd: -2, a: [168, 8], b: [-40, 84], l: [10, 0], m: [-14, 0], w: 176 }],
      [1, { hy: -1, le: -8, hd: -2, a: [172, 4], b: [-40, 80], l: [10, 0], m: [-14, 0], w: 182 }],
    ],
    { loop: 1 },
  ),
  talk: A(
    1.2,
    [
      [0, { a: [30, 90], w: 60 }],
      [0.3, { a: [60, 60], hd: 1, w: 60 }],
      [0.6, { a: [40, 100], w: 60 }],
      [1, { a: [30, 90], w: 60 }],
    ],
    { loop: 1 },
  ),
  work: A(
    0.9,
    [
      [0, { hy: 2, le: 20, a: [60, 30], b: [40, 40], w: 70 }],
      [0.45, { le: -4, a: [160, 40], b: [40, 40], w: 210 }],
      [0.6, { hy: 4, le: 34, a: [50, 10], b: [40, 40], w: 60 }, 1],
      [1, { hy: 2, le: 20, a: [60, 30], b: [40, 40], w: 70 }],
    ],
    { loop: 1 },
  ),
  swim: A(
    0.9,
    [
      [0, { hy: 2, le: 66, a: [150, 10], b: [20, 20], l: [-60, -10], m: [-84, -20], w: 90 }],
      [0.5, { hy: 3, le: 70, a: [40, 40], b: [150, 10], l: [-84, -20], m: [-60, -10], w: 90 }],
      [1, { hy: 2, le: 66, a: [150, 10], b: [20, 20], l: [-60, -10], m: [-84, -20], w: 90 }],
    ],
    { loop: 1 },
  ),
  /* blade */
  bl1: A(0.34, [
    [0, { hx: -2, le: -12, a: [150, 60], b: [30, 60], l: [16, -20], m: [-26, -10], w: 235 }],
    [0.3, { hx: -3, le: -18, a: [165, 70], b: [40, 60], l: [14, -26], m: [-30, -14], w: 250 }],
    [0.48, { hx: 5, le: 24, a: [70, 6], b: [-50, 30], l: [44, -40], m: [-38, -6], w: 60 }, 1],
    [0.7, { hx: 5, le: 27, a: [28, 10], b: [-56, 30], l: [44, -42], m: [-40, -6], w: 14 }, 2],
    [1, {}],
  ]),
  bl2: A(0.34, [
    [0, { hx: 2, le: 20, a: [-20, 20], b: [-20, 40], l: [36, -36], m: [-30, -10], w: -30 }],
    [0.28, { hx: 0, le: 26, a: [-50, 20], b: [10, 50], l: [30, -44], m: [-30, -20], w: -60 }],
    [0.48, { hx: 6, le: 4, a: [100, 6], b: [-70, 20], l: [46, -34], m: [-40, -6], w: 120 }, 1],
    [0.72, { hx: 6, le: -8, a: [150, 10], b: [-80, 20], l: [44, -30], m: [-42, -6], w: 190 }, 2],
    [1, {}],
  ]),
  bl3: A(0.52, [
    [0, { le: -10, a: [120, 60], b: [90, 60], w: 210 }],
    [0.34, { hx: -5, hy: 4, le: -28, a: [178, 50], b: [168, 60], l: [30, -50], m: [-34, -30], w: 262 }],
    [0.5, { hx: 9, hy: 5, le: 44, a: [66, 0], b: [58, 4], l: [66, -70], m: [-54, -6], w: 62 }, 1],
    [0.78, { hx: 9, hy: 6, le: 48, a: [34, 4], b: [26, 8], l: [66, -72], m: [-56, -6], w: 26 }, 2],
    [1, {}],
  ]),
  spin: A(0.55, [
    [0, { hy: 3, le: -14, a: [-60, 10], b: [60, 30], w: -90 }],
    [0.25, { hy: 5, le: 20, a: [-80, 0], b: [80, 10], l: [40, -50], m: [-40, -50], w: -90 }],
    [0.4, { hy: 4, le: 10, a: [90, 0], b: [-90, 0], l: [40, -40], m: [-40, -40], w: 90 }, 1],
    [0.55, { hy: 4, le: 10, a: [-90, 0], b: [90, 0], l: [-40, -30], m: [40, -40], w: -90 }, 1],
    [0.7, { hy: 4, le: 14, a: [95, 0], b: [-90, 0], l: [44, -40], m: [-40, -30], w: 95 }, 1],
    [1, {}],
  ]),
  rise: A(0.42, [
    [0, { hy: 7, le: 30, a: [-30, 10], b: [30, 50], l: [50, -90], m: [-10, -80], w: -20 }],
    [0.3, { hy: 8, le: 34, a: [-44, 10], b: [30, 50], l: [54, -96], m: [-10, -84], w: -40 }],
    [0.5, { hy: -3, le: -14, a: [168, 0], b: [-60, 20], l: [20, -6], m: [-30, -40], w: 172 }, 1],
    [1, { hy: -1, le: -8, a: [150, 20], b: [-50, 30], w: 190 }, 2],
  ]),
  slam: A(0.46, [
    [0, { le: -20, a: [175, 40], b: [165, 40], l: [50, -90], m: [-20, -80], w: 240 }],
    [0.4, { le: -26, a: [185, 40], b: [175, 40], l: [60, -100], m: [-10, -90], w: 256 }],
    [0.55, { hy: 6, le: 50, a: [44, 0], b: [38, 0], l: [60, -86], m: [-30, -60], w: 34 }, 1],
    [1, { hy: 6, le: 44, a: [40, 6], b: [34, 6], l: [60, -86], m: [-30, -60], w: 34 }],
  ]),
  /* spear */
  sp1: A(0.36, [
    [0, { hx: -3, le: -6, a: [-10, 80], b: [40, 60], w: 90 }],
    [0.3, { hx: -5, le: -12, a: [-34, 100], b: [30, 70], l: [14, -30], m: [-30, -20], w: 90 }],
    [0.46, { hx: 9, le: 26, a: [86, 2], b: [50, 20], l: [58, -52], m: [-50, -4], w: 90 }, 1],
    [0.7, { hx: 9, le: 24, a: [84, 6], b: [48, 24], l: [56, -52], m: [-48, -4], w: 90 }, 2],
    [1, {}],
  ]),
  sp2: A(0.4, [
    [0, { a: [140, 40], b: [120, 40], w: 200 }],
    [0.32, { hx: -2, le: -20, a: [160, 40], b: [130, 40], w: 236 }],
    [0.5, { hx: 6, le: 28, a: [60, 6], b: [40, 10], l: [50, -46], m: [-40, -8], w: 50 }, 1],
    [0.72, { hx: 6, le: 30, a: [30, 6], b: [20, 10], l: [50, -46], m: [-40, -8], w: 10 }, 2],
    [1, {}],
  ]),
  /* fists */
  fi1: A(0.24, [
    [0, { hx: -1, le: 2, a: [20, 110], b: [60, 100], w: 90 }],
    [0.42, { hx: 5, le: 18, a: [88, 2], b: [20, 110], l: [40, -34], m: [-36, -8], w: 90 }, 1],
    [0.65, { hx: 5, le: 18, a: [86, 6], b: [20, 110], l: [40, -34], m: [-36, -8], w: 90 }],
    [1, {}],
  ]),
  fi2: A(0.24, [
    [0, { hx: 2, le: 6, a: [60, 100], b: [-30, 100], w: 90 }],
    [0.42, { hx: 7, le: 26, a: [20, 120], b: [92, 0], l: [46, -40], m: [-42, -6], w: 90 }, 1],
    [0.65, { hx: 7, le: 26, a: [20, 120], b: [90, 4], l: [46, -40], m: [-42, -6], w: 90 }],
    [1, {}],
  ]),
  fi3: A(0.42, [
    [0, { hy: 3, le: -8, a: [40, 110], b: [30, 110], l: [10, -30], m: [-20, -40] }],
    [0.3, { hy: 2, le: -14, a: [40, 110], b: [30, 110], l: [80, -130], m: [-8, -14] }],
    [0.48, { hx: 5, le: -34, a: [10, 60], b: [-60, 40], l: [106, -2], m: [-6, -10] }, 1],
    [0.68, { hx: 5, le: -32, a: [10, 60], b: [-60, 40], l: [102, -8], m: [-6, -10] }],
    [1, {}],
  ]),
  fih: A(0.52, [
    [0, { hx: -3, hy: 4, le: -20, a: [-60, 90], b: [60, 100], l: [30, -50], m: [-40, -20] }],
    [0.4, { hx: -6, hy: 5, le: -30, a: [-90, 100], b: [70, 100], l: [30, -56], m: [-46, -20] }],
    [0.54, { hx: 11, hy: 3, le: 36, a: [92, 0], b: [-60, 60], l: [66, -60], m: [-60, -4] }, 1],
    [0.8, { hx: 11, hy: 3, le: 34, a: [90, 4], b: [-60, 60], l: [66, -60], m: [-60, -4] }],
    [1, {}],
  ]),
  /* pistol, casting, throwing */
  gun: A(0.34, [
    [0, { a: [60, 40], b: [-30, 60], w: 110 }],
    [0.25, { le: 2, a: [90, 0], b: [-30, 60], w: 92 }, 1],
    [0.36, { hx: -2, le: -8, a: [112, 10], b: [-34, 60], w: 134 }, 1],
    [1, { a: [80, 10], w: 96 }],
  ]),
  cast: A(0.6, [
    [0, { hy: 2, a: [40, 100], b: [40, 100], w: 150 }],
    [0.4, { hy: 3, le: -14, a: [20, 130], b: [20, 130], l: [24, -34], m: [-24, -30], w: 170 }],
    [0.55, { hx: 3, le: 18, a: [92, 0], b: [84, 6], l: [44, -36], m: [-38, -6], w: 130 }, 1],
    [0.8, { hx: 3, le: 16, a: [90, 6], b: [82, 10], l: [44, -36], m: [-38, -6], w: 130 }],
    [1, {}],
  ]),
  raise: A(0.9, [
    [0, { hy: 5, le: 20, a: [20, 30], b: [10, 30], l: [40, -60], m: [-10, -50], w: 30 }],
    [0.4, { hy: 6, le: 24, a: [16, 20], b: [6, 20], l: [44, -66], m: [-10, -54], w: 24 }],
    [0.58, { hy: -3, le: -16, hd: -3, a: [160, 6], b: [-160, -6], l: [18, 0], m: [-22, 0], w: 180 }, 1],
    [0.85, { hy: -2, le: -14, hd: -3, a: [156, 8], b: [-156, -8], l: [18, 0], m: [-22, 0], w: 176 }],
    [1, {}],
  ]),
  throw: A(0.55, [
    [0, { hx: -2, le: -14, a: [-120, 30], b: [70, 20], w: -100 }],
    [0.42, { hx: -5, le: -28, a: [-150, 40], b: [80, 10], l: [30, -30], m: [-34, -20], w: -130 }],
    [0.56, { hx: 7, le: 34, a: [80, 0], b: [-60, 30], l: [54, -46], m: [-48, -6], w: 70 }, 1],
    [1, {}],
  ]),
  stomp: A(0.6, [
    [0, { le: -10, a: [40, 60], b: [-40, 60], l: [70, -100], m: [-8, -6] }],
    [0.45, { hy: -2, le: -18, a: [60, 60], b: [-60, 60], l: [96, -110], m: [-6, 0] }],
    [0.58, { hy: 6, le: 20, a: [30, 20], b: [-50, 20], l: [38, -30], m: [-34, -50] }, 1],
    [1, {}],
  ]),
  charge: A(
    0.4,
    [
      [0, { hy: 4, le: 60, a: [-40, 20], b: [-60, 20], l: [60, -70], m: [-60, -10], w: 90 }],
      [0.5, { hy: 3, le: 62, a: [-46, 20], b: [-56, 20], l: [-60, -10], m: [60, -70], w: 90 }],
      [1, { hy: 4, le: 60, a: [-40, 20], b: [-60, 20], l: [60, -70], m: [-60, -10], w: 90 }],
    ],
    { loop: 1 },
  ),
  leap: A(0.7, [
    [0, { hy: 9, le: 30, a: [-40, 10], b: [-60, 10], l: [66, -116], m: [0, -110], w: -30 }],
    [0.3, { hy: -2, le: 0, a: [170, 10], b: [160, 10], l: [40, -80], m: [-30, -60], w: 220 }],
    [0.8, { le: -20, a: [184, 30], b: [176, 30], l: [60, -100], m: [-10, -90], w: 250 }],
    [1, { hy: 8, le: 46, a: [40, 0], b: [34, 0], l: [66, -96], m: [-30, -70], w: 34 }],
  ]),
  kneel: A(
    1.4,
    [
      [0, { hy: 9, le: 26, hd: 2, a: [30, 6], b: [-10, 16], l: [84, -96], m: [-4, -96], w: 10 }],
      [0.5, { hy: 10, le: 30, hd: 3, a: [32, 6], b: [-8, 16], l: [84, -96], m: [-4, -96], w: 10 }],
      [1, { hy: 9, le: 26, hd: 2, a: [30, 6], b: [-10, 16], l: [84, -96], m: [-4, -96], w: 10 }],
    ],
    { loop: 1 },
  ),
};
const easeF = [t => t * t * (3 - 2 * t), t => 1 - Math.pow(1 - t, 4), t => 1 - (1 - t) * (1 - t)];
/** Interpolated pose of `an` at normalised time t. */
function poseAt(an, t) {
  const k = an.k;
  let i = 0;
  while (i < k.length - 2 && t > k[i + 1][0]) i++;
  const a = k[i],
    b = k[i + 1],
    u = easeF[b[2]](clamp((t - a[0]) / (b[0] - a[0] || 1), 0, 1)),
    o = new Array(14);
  for (let j = 0; j < 14; j++) o[j] = lerp(a[1][j], b[1][j], u);
  return o;
}

/* ---------- weapon silhouettes: [class] draws from hand (x,y) along unit (dx,dy) ---------- */
function drawWeapon(look, x, y, ang, s) {
  const w = look.wpn;
  if (!w || (w.k === 'fists' && !w.c)) return;
  const r = (ang * Math.PI) / 180,
    dx = Math.sin(r),
    dy = Math.cos(r),
    nx = -dy,
    ny = dx,
    c = rgb(w.c || '#cfd6e0'),
    h = rgb(w.h || '#5a3b28'),
    g = rgb(w.g || '#d8a94a');
  const L = (a, b, w0, w1, col, off = 0) =>
    P.limb(x + dx * a * s + nx * off, y + dy * a * s + ny * off, x + dx * b * s + nx * off, y + dy * b * s + ny * off, w0, w1, col);
  switch (w.k) {
    case 'blade':
      L(-3, 2, 2, 2, h);
      L(2, 2.6, 5, 5, g);
      for (let i = 3; i < (w.l || 17); i++) {
        const cv = (w.cv || 0) * Math.pow(i / 17, 2) * 5;
        P.disc(x + dx * i * s + nx * cv, y + dy * i * s + ny * cv, i > (w.l || 17) - 3 ? 0.6 : 1.1 * s, c);
        P.px(x + dx * i * s + nx * (cv + 1), y + dy * i * s + ny * (cv + 1), shade(c, 0.5));
      }
      break;
    case 'heavy':
      if (w.hammer) {
        L(-5, 16, 2, 2, h);
        P.limb(
          x + dx * 17 * s - nx * 5 * s,
          y + dy * 17 * s - ny * 5 * s,
          x + dx * 17 * s + nx * 5 * s,
          y + dy * 17 * s + ny * 5 * s,
          8 * s,
          8 * s,
          c,
        );
        P.limb(x + dx * 17 * s - nx * 2, y + dy * 17 * s - ny * 2, x + dx * 17 * s + nx * 2, y + dy * 17 * s + ny * 2, 8 * s, 8 * s, g);
      } else {
        L(-5, 3, 2, 2, h);
        L(3, 4, 7, 7, g);
        L(5, 23, 5 * s, 4 * s, c);
        L(6, 21, 1.4, 1, shade(c, -0.35));
        L(23, 26, 3, 1, c);
      }
      break;
    case 'spear':
      L(-14, 18, 2, 2, h);
      if (w.harp) {
        L(18, 25, 2, 1, c);
        P.limb(x + dx * 21 * s, y + dy * 21 * s, x + dx * 17 * s + nx * 4, y + dy * 17 * s + ny * 4, 1.6, 1, c);
        P.limb(x + dx * 21 * s, y + dy * 21 * s, x + dx * 17 * s - nx * 4, y + dy * 17 * s - ny * 4, 1.6, 1, c);
      } else {
        L(17, 18, 4, 4, g);
        L(18, 26, 4, 1, c);
      }
      break;
    case 'gun':
      L(-2, 1, 3, 3, h, 1);
      L(0, w.l || 9, 3, 2.4, c);
      L(1, 4, 1.4, 1.4, g, 1);
      break;
    case 'fists':
      P.disc(x, y, 2.9 * s, c);
      P.px(x + dx * 2, y + dy * 2, g);
      break;
    case 'staff':
      L(-12, 18, 2, 2, h);
      P.disc(x + dx * 20 * s, y + dy * 20 * s, 3 * s, c);
      P.disc(x + dx * 20 * s, y + dy * 20 * s, 1.2 * s, shade(c, 0.7));
      break;
    case 'hook':
      L(-2, 12, 2, 2, h);
      for (let i = 0; i < 12; i++) {
        const a = r + i * 0.28;
        P.disc(x + dx * 14 * s + Math.sin(a) * 6 * s - nx * 6 * s * 0, y + dy * 14 * s + Math.cos(a) * 6 * s, 1.6 * s, c);
      }
      break;
    case 'quill':
      L(-2, 14, 1.4, 2, h);
      L(10, 26, 6 * s, 2, c);
      L(8, 25, 1, 1, shade(c, -0.4));
      break;
    case 'sticks':
      L(-1, 14, 2, 2, h);
      P.disc(x + dx * 15 * s, y + dy * 15 * s, 2.4 * s, c);
      break;
    case 'whip':
      for (let i = 0; i < 26; i++) {
        const wv = Math.sin(i * 0.5) * i * 0.16;
        P.disc(x + dx * i * s + nx * wv, y + dy * i * s + ny * wv, lerp(1.5, 0.7, i / 26), i % 6 === 0 ? g : c);
      }
      break;
  }
}

/* ---------- hair, hats and faces ---------- */
const HAIRS = ['cropped', 'swept', 'long', 'tail', 'curls', 'spikes', 'bun', 'braids', 'mohawk', 'bald'];
const HATS = ['none', 'bandana', 'tricorn', 'souwester', 'beanie', 'goggles', 'hood', 'feather cap'];
const OUTFITS = ['shirt', 'long coat', 'vest', 'wrap', 'stripes', 'armour'];
const FACES = ['calm', 'fierce', 'sleepy', 'grin'];
const BEARDS = ['none', 'stubble', 'full', 'moustache'];
const SCARS = ['none', 'brow', 'cheek', 'cross'];
const ACCS = ['none', 'earring', 'scarf', 'eyepatch', 'spectacles', 'bandolier'];
const TATTOOS = ['none', 'bands', 'wave', 'sleeve'];
const STANCES = ['idle', 'idle_low', 'idle_proud'];

function drawHead(L, x, y, s, tilt) {
  const sk = rgb(L.skin),
    hc = rgb(L.hairC || '#3a2418'),
    R = 5.2 * s,
    d = shade(sk, -0.25),
    q = v => v * s;
  const H = L.hair || 'cropped';
  if (H === 'long') {
    P.limb(x - q(3), y - q(1), x - q(5), y + q(9), q(6), q(4), hc);
  }
  if (H === 'tail') {
    P.limb(x - q(4), y - q(3), x - q(9), y + q(3), q(4), q(2), hc);
    P.limb(x - q(9), y + q(3), x - q(8), y + q(8), q(2.4), 1, hc);
  }
  if (H === 'braids') {
    P.limb(x - q(4), y, x - q(5), y + q(10), q(3), q(2), hc);
    P.px(x - q(5), y + q(9), rgb('#e9c46a'));
  }
  if (L.animal === 'ram') {
    for (let i = 0; i < 16; i++) {
      const a = i * 0.38;
      P.disc(x - q(3) - Math.cos(a) * q(5 - i * 0.2), y - q(1) - Math.sin(a) * q(5 - i * 0.2), q(1.5), i % 3 ? 0xd9c49a : 0xb79b6a);
    }
  }
  P.disc(x, y, R, sk);
  P.disc(x + q(1.4), y + q(1.6), R * 0.8, sk);
  P.px(x + q(5), y + q(1), d);
  P.px(x + q(5.4), y + q(1.4), sk);
  if (L.beard === 'full') {
    P.limb(x, y + q(4), x + q(3.6), y + q(4.6), q(4), q(3.4), hc);
  }
  if (L.beard === 'stubble') for (let i = 0; i < 6; i++) P.px(x + q(i - 1), y + q(3.6 + (i % 2)), mixC(sk, hc, 0.45));
  if (L.beard === 'moustache') P.limb(x + q(1.4), y + q(2.6), x + q(5), y + q(2.9), q(1.5), 1, hc);
  // eyes
  const ey = y + q(0.2),
    dk = 0x1a1426,
    wh = 0xf7f1e4,
    ec = rgb(L.eye || '#2a1c30');
  for (const ex of [x + q(0.8), x + q(3.8)]) {
    if (L.face === 'sleepy') {
      P.px(ex, ey + 1, dk);
      P.px(ex + 1, ey + 1, dk);
    } else {
      P.px(ex, ey, L.glowEye ? rgb(L.glowEye) : ec);
      P.px(ex, ey + 1, L.glowEye ? rgb(L.glowEye) : ec);
      if (s > 1.15) P.px(ex - 1, ey, wh);
      if (L.face === 'fierce') {
        P.px(ex, ey - 2, hc);
        P.px(ex - 1, ey - 2, hc);
      }
    }
  }
  if (L.face === 'grin') {
    P.px(x + q(1.6), y + q(3.2), dk);
    P.px(x + q(2.6), y + q(3.6), wh);
    P.px(x + q(3.6), y + q(3.2), dk);
  } else if (L.beard !== 'full') P.px(x + q(2.8), y + q(3.2), d);
  const sc = 0xb4524a;
  if (L.scar === 'brow') {
    P.px(x + q(3.8), ey - 2, sc);
    P.px(x + q(3.8), ey - 1, sc);
    P.px(x + q(4), ey + 2, sc);
  }
  if (L.scar === 'cheek') {
    P.px(x + q(1), y + q(2.4), sc);
    P.px(x + q(2), y + q(2.8), sc);
  }
  if (L.scar === 'cross') {
    P.px(x + q(1), y + q(2), sc);
    P.px(x + q(2), y + q(3), sc);
    P.px(x + q(1), y + q(3), sc);
    P.px(x + q(2), y + q(2), sc);
  }
  if (L.acc === 'eyepatch') {
    P.rect(x + q(3), ey - 1, 2, 3, dk);
    P.limb(x - q(3), y - q(3), x + q(3), ey - 1, 1, 1, dk);
  }
  if (L.acc === 'spectacles') {
    const g = 0xe9c46a;
    P.px(x, ey - 1, g);
    P.px(x + q(1.6), ey - 1, g);
    P.px(x + q(3), ey - 1, g);
    P.px(x + q(4.8), ey - 1, g);
    P.px(x + q(2.3), ey, g);
  }
  if (L.acc === 'earring') P.px(x - q(1.6), y + q(2.6), 0xf2c14e);
  // hair caps
  const cap = (dy, r) => {
    for (let j = -Math.ceil(r); j <= 0; j++)
      for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r && !(i > r * 0.1 && j > -r * 0.42)) P.px(x + i, y + dy + j, hc);
  };
  if (H !== 'bald' && H !== 'mohawk') {
    cap(-q(0.8), R + 0.6);
    P.limb(x - q(4), y - q(2), x - q(4.2), y + q(1.6), q(2.4), q(1.6), hc);
  }
  if (H === 'swept') {
    P.limb(x - q(2), y - q(5.4), x + q(5), y - q(4), q(3.4), 1, hc);
  }
  if (H === 'curls')
    for (let i = 0; i < 8; i++) {
      const a = Math.PI * (1.02 + i * 0.13);
      P.disc(x + Math.cos(a) * R, y - q(1) + Math.sin(a) * R, q(2.2), hc);
    }
  if (H === 'spikes')
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * (0.95 + i * 0.17);
      P.limb(
        x + Math.cos(a) * R * 0.8,
        y - q(1) + Math.sin(a) * R * 0.8,
        x + Math.cos(a - 0.15) * R * 1.75,
        y - q(1) + Math.sin(a - 0.15) * R * 1.7,
        q(2.8),
        0.8,
        hc,
      );
    }
  if (H === 'bun') P.disc(x - q(4), y - q(6), q(2.8), hc);
  if (H === 'mohawk')
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (1.05 + i * 0.11);
      P.disc(x + Math.cos(a) * (R + q(1.6)), y + Math.sin(a) * (R + q(1.6)), q(1.8), hc);
    }
  // hats
  const hatC = rgb(L.hatC || '#7a2e3a'),
    hd = shade(hatC, -0.3),
    gold = 0xf2c14e;
  switch (L.hat) {
    case 'bandana':
      P.limb(x - q(4.6), y - q(3), x + q(4.4), y - q(3.4), q(3), q(3), hatC);
      P.disc(x, y - q(4), q(4), hatC, 0.9);
      P.limb(x - q(5), y - q(2), x - q(9), y + q(1) + tilt, 2, 1, hatC);
      break;
    case 'tricorn':
      P.limb(x - q(8), y - q(5), x + q(8), y - q(4.6), q(2.6), q(2.4), hatC);
      P.limb(x - q(3), y - q(7), x + q(2.6), y - q(7), q(5), q(5), hatC);
      P.limb(x - q(8), y - q(6), x + q(7), y - q(5.6), 1, 1, gold);
      break;
    case 'souwester':
      P.limb(x - q(9), y - q(1), x + q(6), y - q(4), q(2.4), q(1.8), hatC);
      P.disc(x - q(0.6), y - q(4.6), q(4.6), hatC, 0.9);
      P.limb(x - q(5), y - q(3), x + q(4), y - q(4.6), 1, 1, hd);
      break;
    case 'beanie':
      P.disc(x, y - q(3.4), q(5.2), hatC, 0.95);
      P.rect(x - q(5), y - q(3.6), q(10), 2, hd);
      P.disc(x - q(0.5), y - q(9), q(1.4), hd);
      P.rect(x - q(2), y - q(1.6), q(7), q(2.4), sk);
      break;
    case 'goggles':
      P.limb(x - q(5), y - q(3.4), x + q(5), y - q(3.6), 2, 2, hd);
      P.disc(x + q(1), y - q(4), q(1.9), gold);
      P.disc(x + q(4), y - q(4), q(1.8), gold);
      P.disc(x + q(1), y - q(4), q(1), hatC);
      P.disc(x + q(4), y - q(4), q(1), hatC);
      break;
    case 'hood':
      cap(-q(0.6), R + 2.2);
      {
        const h2 = hatC;
        for (let i = 0; i < 11; i++) {
          const a = Math.PI * (0.62 + i * 0.098);
          P.disc(x + Math.cos(a) * (R + 0.6), y + Math.sin(a) * (R + 0.6), q(1.7), h2);
        }
      }
      break;
    case 'feather cap':
      P.limb(x - q(5), y - q(4.4), x + q(7), y - q(3.8), q(3), q(1.6), hatC);
      P.disc(x - q(0.6), y - q(5.6), q(3.8), hatC, 0.8);
      P.limb(x - q(3), y - q(6), x - q(10), y - q(11), q(2), 1, 0xf3ead6);
      break;
    case 'crown':
      P.rect(x - q(4), y - q(7), q(8), q(2.4), gold);
      for (let i = 0; i < 4; i++) P.limb(x - q(3.6) + i * q(2.4), y - q(7), x - q(3.6) + i * q(2.4), y - q(10), 1.6, 0.8, gold);
      break;
    case 'officer':
      P.limb(x - q(5), y - q(4), x + q(7), y - q(3.4), q(2), q(1.4), hd);
      P.limb(x - q(4), y - q(6.4), x + q(4), y - q(6.4), q(4.4), q(4.4), hatC);
      P.px(x + q(2.4), y - q(6), gold);
      P.px(x + q(2.4), y - q(5), gold);
      break;
    case 'bell':
      P.disc(x, y - q(1), q(7), hatC);
      P.limb(x - q(7), y + q(4), x + q(7), y + q(4), q(4), q(4), hd);
      P.rect(x + q(0), y - q(1), q(6), 2, rgb(L.glowEye || '#7df9e9'));
      P.disc(x, y - q(9), q(2), hd);
      break;
    case 'helm':
      P.disc(x, y - q(0.6), q(6.2), hatC);
      P.rect(x - q(0), y - q(0.6), q(6.4), 2, 0x140e1e);
      P.limb(x - q(1), y - q(7), x - q(8), y - q(8), q(3), 1, rgb(L.top2 || '#c33'));
      break;
    case 'lampshade':
      P.limb(x, y - q(11), x, y - q(3), q(3), q(16), hatC);
      P.limb(x - q(7), y - q(1), x + q(7), y - q(1), 1.4, 1.4, gold);
      break;
    case 'mask':
      P.disc(x + q(1.4), y + q(0.4), q(5), hatC);
      P.px(x + q(1), ey, dk);
      P.px(x + q(4), ey, dk);
      P.px(x + q(1), ey + 1, dk);
      P.px(x + q(4), ey + 1, dk);
      break;
  }
}

/** Rasterise one frame of a look into the shared buffer. Returns hand position for trails. */
function rasterChar(L, p) {
  buf.fill(-1);
  const s = L.scale || 1,
    bw = L.build || 1,
    D = Math.PI / 180,
    legU = 6.2 * s,
    legD = 6.4 * s,
    tor = 9.5 * s,
    armU = 5.6 * s,
    armD = 5.4 * s;
  const rot = p[13] * D,
    cr = Math.cos(rot),
    sr = Math.sin(rot);
  const py = -legU - legD + 3 * s,
    R = (x, y) => {
      const yy = y - py;
      return [FX + x * cr - yy * sr, FY + py + x * sr + yy * cr + (Math.abs(p[13]) > 45 ? (1 - Math.abs(Math.cos(rot))) * 7 * s : 0)];
    };
  const hip = [p[0] * s, -legU - legD + p[1] * s],
    le = p[2] * D,
    sh = [hip[0] + Math.sin(le) * tor, hip[1] - Math.cos(le) * tor],
    hd = [sh[0] + Math.sin(le) * 5.4 * s + p[3] * 0.5 * s, sh[1] - Math.cos(le) * 5.6 * s];
  const chain = (o, a, b, l1, l2) => {
    const a1 = a * D,
      k = [o[0] + Math.sin(a1) * l1, o[1] + Math.cos(a1) * l1],
      a2 = (a + b) * D;
    return [k, [k[0] + Math.sin(a2) * l2, k[1] + Math.cos(a2) * l2]];
  };
  const line = (a, b, w0, w1, c) => {
    const u = R(a[0], a[1]),
      v = R(b[0], b[1]);
    P.limb(u[0], u[1], v[0], v[1], w0, w1, c);
  };
  const pants = rgb(L.pants || '#3b4262'),
    boots = rgb(L.boots || '#4a3226'),
    top = rgb(L.topC || '#c0563f'),
    top2 = rgb(L.top2 || '#f0e2c0'),
    skin = rgb(L.skin || '#d9a066'),
    coat = L.outfit === 'long coat',
    arm = L.outfit === 'armour';
  const sleeve = L.outfit === 'vest' || L.outfit === 'wrap' ? skin : top;
  const leg = (o, a, b, dk) => {
    const [k, f] = chain(o, a, b, legU, legD),
      c = dk ? shade(pants, -0.28) : pants,
      bc = dk ? shade(boots, -0.28) : boots;
    if (f[1] > 0) f[1] = 0;
    line(o, k, 4.6 * s * bw, 4 * s, c);
    line(k, [lerp(k[0], f[0], 0.4), lerp(k[1], f[1], 0.4)], 4 * s, 3.6 * s, c);
    line([lerp(k[0], f[0], 0.4), lerp(k[1], f[1], 0.4)], f, 4 * s, 3.6 * s, bc);
    line(f, [f[0] + 2.6 * s, f[1]], 3 * s, 2.4 * s, bc);
  };
  const armf = (o, a, b, dk) => {
    const [k, h] = chain(o, a, b, armU, armD),
      c = dk ? shade(sleeve, -0.28) : sleeve,
      sk = dk ? shade(skin, -0.22) : skin;
    line(o, k, 3.8 * s * bw, 3.2 * s, c);
    const lng = coat || L.outfit === 'shirt' || L.outfit === 'stripes' || arm;
    line(k, h, 3.1 * s, 2.7 * s, lng ? c : sk);
    if (L.outfit === 'stripes') {
      line([lerp(o[0], k[0], 0.5), lerp(o[1], k[1], 0.5)], [lerp(o[0], k[0], 0.6), lerp(o[1], k[1], 0.6)], 3.4 * s, 3.4 * s, top2);
    }
    if (!lng && !dk && L.tattoo && L.tattoo !== 'none') {
      const t = 0x2e4a5e;
      if (L.tattoo !== 'wave') line([lerp(k[0], h[0], 0.3), lerp(k[1], h[1], 0.3)], [lerp(k[0], h[0], 0.4), lerp(k[1], h[1], 0.4)], 3 * s, 3 * s, t);
      if (L.tattoo !== 'bands') {
        const u = R(lerp(o[0], k[0], 0.6), lerp(o[1], k[1], 0.6));
        P.px(u[0], u[1], t);
        P.px(u[0] + 1, u[1] - 1, t);
        P.px(u[0] - 1, u[1] + 1, t);
      }
      if (L.tattoo === 'sleeve') line(o, k, 1.6, 1.4, t);
    }
    const u = R(h[0], h[1]);
    P.disc(u[0], u[1], 1.9 * s, L.gloves ? rgb(L.gloves) : sk);
    return h;
  };
  const shF = [sh[0] + 1 * s, sh[1] + 1.4 * s],
    shB = [sh[0] - 1.4 * s, sh[1] + 1.4 * s];
  const sway = (p[8] - p[10]) * 0.05 - p[0] * 0.7;
  if (L.cape) {
    const c = rgb(L.cape);
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      line(
        [lerp(sh[0] - 2 * s, hip[0] - (5 + t * 3) * s + sway * t, t), lerp(sh[1], hip[1] + 9 * s, t)],
        [lerp(sh[0] + 1 * s, hip[0] - 1 * s + sway * t, t), lerp(sh[1], hip[1] + 9 * s, t)],
        2.4 * s,
        2.4 * s,
        i > 6 ? shade(c, 0.15) : i % 3 ? c : shade(c, -0.15),
      );
    }
  }
  if (L.wings) {
    const c = rgb(L.wings),
      f = Math.sin(p[4] * 0.05) * 6;
    for (let i = 0; i < 7; i++)
      line([sh[0] - 1, sh[1] + 2], [sh[0] - (10 + i * 1.6) * s, sh[1] - (9 - i * 3.4) * s + f], 2.6 * s, 1.2, i % 2 ? c : shade(c, -0.2));
  }
  if (L.tailC) {
    for (let i = 0; i < 9; i++) {
      const u = R(hip[0] - (3 + i * 1.3) * s, hip[1] + (2 + Math.sin(i * 0.5 + p[1]) * 3) * s);
      P.disc(u[0], u[1], (2.4 - i * 0.16) * s, rgb(L.tailC));
    }
  }
  const hB = armf(shB, p[6], p[7], true);
  if (L.wpn && L.wpn.dual) {
    const u = R(hB[0], hB[1]);
    drawWeapon(L, u[0], u[1], p[12] - 40 - p[13], s);
  }
  leg([hip[0] - 1.4 * s, hip[1]], p[10], p[11], true);
  leg([hip[0] + 1.2 * s, hip[1]], p[8], p[9], false);
  if (coat) {
    const c = shade(top, -0.12);
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      line(
        [hip[0] - (3 + t * 1.5) * s + sway * t, hip[1] + t * 8 * s],
        [hip[0] + (0.4 - t * 0.6) * s + sway * t * 0.6, hip[1] + t * 8 * s],
        2.4 * s,
        2.4 * s,
        c,
      );
    }
  }
  if (L.skirt)
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      line(
        [hip[0] - (3 + t * 3) * s + sway * t, hip[1] + t * 10 * s],
        [hip[0] + (3 + t * 3) * s + sway * t * 0.5, hip[1] + t * 10 * s],
        2.4 * s,
        2.4 * s,
        i > 5 ? top2 : shade(top, -0.1),
      );
    }
  // torso
  line(hip, sh, 7 * s * bw, 8.4 * s * bw, top);
  const mid = (t, dx = 0) => [lerp(hip[0], sh[0], t) + dx * s, lerp(hip[1], sh[1], t)];
  if (L.belly) {
    const u = R(...mid(0.35, 1.4));
    P.disc(u[0], u[1], 6 * s, top);
  }
  if (L.outfit === 'stripes') for (const t of [0.15, 0.5, 0.85]) line(mid(t, -3.2), mid(t, 3.4), 1.5, 1.5, top2);
  if (coat || L.outfit === 'vest') {
    line(mid(0.05, 2.4), mid(0.95, 1.8), 2.6 * s, 3 * s, top2);
    line(mid(0.02, 1), mid(0.98, 0.4), 1, 1, shade(top, -0.35));
  }
  if (L.outfit === 'wrap') {
    line(mid(0.95, -3), mid(0.1, 3), 2.4 * s, 2.4 * s, top2);
    line(mid(0.95, 1.4), mid(0.6, 3), 2.4 * s, 2 * s, skin);
  }
  if (arm) {
    line(mid(0.4, 0), mid(0.95, 0.6), 7.4 * s, 9 * s, shade(top, 0.12));
    line(mid(0.66, -3), mid(0.66, 3.6), 1, 1, shade(top, -0.35));
    const u = R(shF[0], shF[1]);
    P.disc(u[0], u[1], 3.6 * s, shade(top, 0.22));
  }
  line(mid(0.02, -3.2), mid(0.02, 3), 1.8 * s, 1.8 * s, L.sash ? rgb(L.sash) : shade(boots, -0.2));
  {
    const u = R(...mid(0.02, 1.8));
    P.px(u[0], u[1], 0xf2c14e);
  }
  if (L.acc === 'bandolier') line(mid(0.95, -2.4), mid(0.1, 2.8), 1.6 * s, 1.6 * s, 0x5a3b28);
  if (L.emblem) {
    const u = R(...mid(0.6, 1.6));
    P.disc(u[0], u[1], 1.6 * s, rgb(L.emblem));
  }
  const hu = R(hd[0], hd[1]);
  drawHead(L, hu[0], hu[1], s * (L.headS || 1), p[1]);
  if (L.acc === 'scarf') {
    const c = rgb(L.accC || '#e9c46a');
    line([sh[0] - 3 * s, sh[1] - 0.6 * s], [sh[0] + 3 * s, sh[1] - 0.2 * s], 3 * s, 3 * s, c);
    line([sh[0] - 3 * s, sh[1]], [sh[0] - 8 * s + sway, sh[1] + 3 * s], 2.4 * s, 1.4, c);
  }
  const [k, h0] = chain(shF, p[4], p[5], armU, armD),
    hw = R(h0[0], h0[1]);
  drawWeapon(L, hw[0], hw[1], p[12] - p[13], s);
  armf(shF, p[4], p[5], false);
}

/** Outline + rim light, then crop to a tight canvas. */
function finishSprite(flash, outline = 0x1b1330) {
  let x0 = SZ,
    y0 = SZ,
    x1 = 0,
    y1 = 0;
  const out = new Uint32Array(SZ * SZ);
  const put = (i, c) => {
    out[i] = 0xff000000 | ((c & 255) << 16) | (c & 0xff00) | (c >> 16);
  };
  for (let y = 1; y < SZ - 1; y++)
    for (let x = 1; x < SZ - 1; x++) {
      const i = y * SZ + x,
        c = buf[i];
      if (c >= 0) {
        let k = c;
        if (!flash) {
          if (buf[i - SZ] < 0) k = shade(c, 0.22);
          else if (buf[i + SZ] < 0 || buf[i - 1] < 0) k = shade(c, -0.2);
        } else k = flash === 1 ? 0xffffff : mixC(c, flash, 0.55);
        put(i, k);
      } else if (buf[i - 1] >= 0 || buf[i + 1] >= 0 || buf[i - SZ] >= 0 || buf[i + SZ] >= 0) put(i, flash === 1 ? 0xffffff : outline);
      else continue;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  if (x1 < x0) {
    x0 = y0 = 0;
    x1 = y1 = 1;
  }
  const w = x1 - x0 + 1,
    h = y1 - y0 + 1,
    c = mkCanvas(w, h),
    g = c.getContext('2d'),
    im = g.createImageData(w, h),
    d = new Uint32Array(im.data.buffer);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d[y * w + x] = out[(y + y0) * SZ + x + x0];
  g.putImageData(im, 0, 0);
  return { c, ox: x0 - FX, oy: y0 - FY };
}
const sprCache = new Map();
let lookSeq = 1;
const lookId = L => L._id || (Object.defineProperty(L, '_id', { value: lookSeq++, writable: true, enumerable: false }), L._id);
/** Call after mutating a look so its frames are baked again. */
const touchLook = L => {
  if (L._id) L._id = lookSeq++;
};
/** Baked frame for look+animation+time (seconds). flash: 0 none, 1 white, else a tint colour. */
function charFrame(L, name, t, flash = 0) {
  const an = ANIM[name] || ANIM.idle,
    n = Math.max(2, Math.round(an.d * (an.loop ? 14 : 30)));
  let u = t / an.d;
  u = an.loop ? u - Math.floor(u) : clamp(u, 0, 1);
  const f = an.loop ? Math.floor(u * n) % n : Math.round(u * (n - 1));
  const key = lookId(L) + '|' + name + '|' + f + '|' + flash;
  let sp = sprCache.get(key);
  if (!sp) {
    rasterChar(L, poseAt(an, an.loop ? f / n : f / (n - 1)));
    sp = finishSprite(flash);
    if (sprCache.size > 2600) {
      let i = 0;
      for (const k of sprCache.keys()) {
        sprCache.delete(k);
        if (++i > 600) break;
      }
    }
    sprCache.set(key, sp);
  }
  return sp;
}
function drawSprite(g, sp, x, y, flip, sc = 1) {
  x = Math.round(x);
  y = Math.round(y);
  if (!flip && sc === 1) {
    g.drawImage(sp.c, x + sp.ox, y + sp.oy);
    return;
  }
  g.save();
  g.translate(x, y);
  g.scale(flip ? -sc : sc, sc);
  g.drawImage(sp.c, sp.ox, sp.oy);
  g.restore();
}

/* ---------- creatures (non-humanoid) ---------- */
const CREATURE = {
  crab(t, a) {
    const b = Math.sin(t * 9) * 1,
      c = 0xd9583f,
      d = 0x8f2f34,
      sw = a * 7;
    for (let i = 0; i < 3; i++) {
      P.limb(FX - 5, FY - 6, FX - 11 - i, FY - 1 + (i % 2 ? b : -b), 2, 1.4, d);
      P.limb(FX + 5, FY - 6, FX + 11 + i, FY - 1 + (i % 2 ? -b : b), 2, 1.4, d);
    }
    P.disc(FX, FY - 8 + b * 0.4, 8, c, 0.8);
    P.disc(FX, FY - 11, 4, 0xe9785a, 0.5);
    P.limb(FX + 8, FY - 10, FX + 12 + sw, FY - 15, 3, 2.6, c);
    P.disc(FX + 14 + sw, FY - 17, 4, c);
    P.disc(FX + 16 + sw, FY - 19, 1.6, -1);
    P.limb(FX - 8, FY - 10, FX - 11, FY - 15, 3, 2, c);
    P.disc(FX - 12, FY - 17, 3, c);
    P.px(FX + 2, FY - 16, 0xffffff);
    P.px(FX + 5, FY - 16, 0xffffff);
    P.px(FX + 2, FY - 15, 0x1a1426);
    P.px(FX + 5, FY - 15, 0x1a1426);
  },
  wolf(t, a) {
    const r = Math.sin(t * 13),
      c = 0x8d94a8,
      d = 0x59607a;
    for (const [x, s] of [
      [-7, r],
      [-4, -r],
      [5, -r],
      [8, r],
    ])
      P.limb(FX + x, FY - 8, FX + x + s * 4, FY, 3, 2, d);
    P.limb(FX - 8, FY - 10, FX + 7 + a * 3, FY - 11, 8, 9, c);
    P.limb(FX - 9, FY - 11, FX - 17, FY - 15 + r, 4, 1.5, d);
    P.disc(FX + 12 + a * 4, FY - 15, 4.4, c);
    P.limb(FX + 14 + a * 4, FY - 14, FX + 19 + a * 5, FY - 13, 3.4, 2, 0xc8cddb);
    P.limb(FX + 10 + a * 4, FY - 18, FX + 9 + a * 4, FY - 22, 2.6, 1, d);
    P.px(FX + 14 + a * 4, FY - 16, 0xffd23f);
  },
  jelly(t, a) {
    const s = Math.sin(t * 4),
      c = 0xc98be0;
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 9; j++) P.px(FX - 6 + i * 3 + Math.sin(t * 5 + j * 0.7 + i) * 1.6, FY - 10 + j * 1.4, i % 2 ? 0xf2c6f0 : 0xa86cc8);
    P.disc(FX, FY - 14 + s, 8 + s * 0.6 + a * 2, c, 1);
    P.rect(FX - 9, FY - 12 + s, 18, 3, -1);
    P.disc(FX - 2, FY - 18 + s, 2.4, 0xf7dcf7);
    P.px(FX + 2, FY - 15 + s, 0x2a1836);
    P.px(FX + 5, FY - 15 + s, 0x2a1836);
  },
  shark(t, a) {
    const w = Math.sin(t * 7) * 2,
      c = 0x5f7d9c;
    P.limb(FX - 12, FY - 10 + w, FX - 20, FY - 16 + w, 4, 1, c);
    P.limb(FX - 12, FY - 10 + w, FX - 19, FY - 4 + w, 4, 1, c);
    P.limb(FX - 12, FY - 10 + w, FX + 4, FY - 10, 4, 12, c);
    P.limb(FX + 4, FY - 10, FX + 18, FY - 10, 12, 5, c);
    P.limb(FX, FY - 6, FX + 15, FY - 6, 5, 3, 0xdfe8ee);
    P.limb(FX, FY - 15, FX - 4, FY - 22, 5, 1, c);
    P.px(FX + 13, FY - 12, 0x10101c);
    P.limb(FX + 12, FY - 7, FX + 18, FY - 7 + a * 3, 1.2, 1.2, 0x8a2f3a);
  },
  gull(t) {
    const f = Math.sin(t * 9) * 5;
    P.limb(FX - 4, FY - 24, FX + 5, FY - 25, 4, 3.4, 0xf4f1ea);
    P.limb(FX, FY - 25, FX - 7, FY - 28 - f, 3, 1.4, 0xcfd6e0);
    P.limb(FX, FY - 25, FX + 3, FY - 30 - f, 3, 1.4, 0xe6e9ef);
    P.px(FX + 8, FY - 25, 0xf2a541);
    P.px(FX + 5, FY - 26, 0x1a1426);
  },
  sheep(t) {
    const b = Math.sin(t * 5);
    for (const x of [-5, -2, 4, 6]) P.limb(FX + x, FY - 5, FX + x, FY, 2, 2, 0x3b3140);
    for (let i = 0; i < 7; i++) P.disc(FX - 6 + i * 2, FY - 9 + (i % 2) * 1.5, 4.4, i % 2 ? 0xf3ead6 : 0xe2d6bd);
    P.disc(FX + 9, FY - 11 + b * 0.6, 3, 0x3b3140);
    P.px(FX + 10, FY - 12 + b * 0.6, 0xffffff);
  },
  wisp(t, a) {
    const s = Math.sin(t * 6) * 2;
    P.disc(FX, FY - 14 + s, 6 + a * 2, 0x8fe3c0);
    P.disc(FX, FY - 14 + s, 3.4, 0xf4ffe0);
    for (let i = 0; i < 5; i++) P.disc(FX - 2 + Math.sin(t * 7 + i) * 2, FY - 20 - i * 2 + s, 2.4 - i * 0.4, 0x5fb89a);
    P.px(FX + 1, FY - 14 + s, 0x173a30);
    P.px(FX + 4, FY - 14 + s, 0x173a30);
  },
  golem(t, a) {
    const s = Math.sin(t * 5),
      c = 0x8a7f78,
      d = 0x5f5660;
    P.limb(FX - 5, FY - 12, FX - 6 + s * 2, FY - 1, 7, 7, d);
    P.limb(FX + 5, FY - 12, FX + 6 - s * 2, FY - 1, 7, 7, d);
    P.limb(FX, FY - 14, FX + 1, FY - 26, 16, 20, c);
    P.limb(FX + 9, FY - 26, FX + 15 + a * 8, FY - 12 - a * 10, 7, 9, c);
    P.limb(FX - 9, FY - 26, FX - 13, FY - 12, 7, 8, d);
    P.disc(FX + 3, FY - 35, 5, c);
    P.rect(FX + 3, FY - 36, 5, 2, 0xff8a3c);
    P.limb(FX - 5, FY - 28, FX + 2, FY - 18, 1.4, 1, 0xff8a3c);
  },
};
const creCache = new Map();
function creatureFrame(kind, t, atk, flash) {
  const f = Math.floor(t * 10) % 13,
    a = Math.round(atk * 3),
    key = kind + f + '|' + a + '|' + flash;
  let s = creCache.get(key);
  if (!s) {
    buf.fill(-1);
    CREATURE[kind](f / 10, a / 3);
    s = finishSprite(flash);
    creCache.set(key, s);
  }
  return s;
}

/* ---------- props ---------- */
const propCache = new Map();
/** Bake a prop through the same rasteriser so everything shares one outline and light. */
function prop(key, fn, big) {
  let s = propCache.get(key);
  if (!s) {
    if (big) s = fn();
    else {
      buf.fill(-1);
      fn();
      s = finishSprite(0);
    }
    propCache.set(key, s);
  }
  return s;
}
const TREE = {
  round: (v, c) => {
    P.limb(FX, FY, FX + 1, FY - 18, 5, 4, 0x6b4a33);
    for (const [x, y, r] of [
      [-8, -22, 8],
      [8, -23, 8],
      [0, -31, 10],
      [0, -22, 9],
    ])
      P.disc(FX + x + v, FY + y, r, shade(c, -0.12));
    for (const [x, y, r] of [
      [-7, -26, 5],
      [5, -27, 5],
      [-1, -35, 6],
    ])
      P.disc(FX + x + v, FY + y, r, shade(c, 0.1));
  },
  palm: (v, c) => {
    for (let i = 0; i < 30; i++) P.disc(FX + Math.sin(i * 0.05) * (5 + v), FY - i, i % 4 ? 1.8 : 2.4, i % 4 ? 0xa67c52 : 0x7c5a3c);
    const tx = FX + Math.sin(1.5) * (5 + v);
    for (let k = 0; k < 7; k++) {
      const a = -Math.PI * (k / 6);
      for (let i = 0; i < 16; i++)
        P.disc(tx + Math.cos(a) * i, FY - 31 + Math.sin(a) * i * 0.55 + i * i * 0.045, 2.2 - i * 0.1, k % 2 ? c : shade(c, -0.2));
    }
    P.disc(tx - 2, FY - 29, 2, 0x7c4a2a);
    P.disc(tx + 2, FY - 28, 2, 0x7c4a2a);
  },
  pine: (v, c) => {
    P.limb(FX, FY, FX, FY - 8, 4, 4, 0x5a4034);
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 12; j++)
        P.limb(
          FX - ((12 - i * 2.4) * j) / 12,
          FY - 16 - i * 8 + j * 1.0,
          FX + ((12 - i * 2.4) * j) / 12,
          FY - 16 - i * 8 + j * 1.0,
          1.4,
          1.4,
          j < 4 ? 0xeef4fa : j > 10 ? shade(c, -0.25) : c,
        );
  },
  shroom: (v, c) => {
    P.limb(FX, FY, FX + v, FY - 20, 6, 4, 0xe7dcc4);
    for (let j = 0; j < 9; j++) P.limb(FX + v - Math.sqrt(j / 9) * 14, FY - 32 + j, FX + v + Math.sqrt(j / 9) * 14, FY - 32 + j, 2, 2, c);
    for (const [x, y] of [
      [-6, -27],
      [3, -29],
      [8, -25],
      [-1, -25],
    ])
      P.disc(FX + v + x, FY + y, 1.6, 0xd6fff0);
  },
  dead: (v, c) => {
    P.limb(FX, FY, FX + 1, FY - 22, 5, 3, c);
    P.limb(FX, FY - 14, FX - 9, FY - 26, 3, 1, c);
    P.limb(FX + 1, FY - 18, FX + 10, FY - 30, 3, 1, c);
    P.limb(FX + 1, FY - 22, FX - 3, FY - 34, 2.6, 1, c);
  },
  crystal: (v, c) => {
    for (const [x, h, w] of [
      [-7, 18, 5],
      [6, 22, 6],
      [0, 32, 7],
    ]) {
      P.limb(FX + x, FY - 1, FX + x * 1.5 + v, FY - h, w, 1.5, c);
      P.limb(FX + x - 1, FY - 3, FX + x * 1.5 - 1 + v, FY - h + 4, 1.4, 1, shade(c, 0.5));
    }
  },
  coral: (v, c) => {
    for (const [x, y, w] of [
      [-10, -18, 4],
      [-4, -28, 5],
      [5, -24, 5],
      [11, -15, 3],
    ]) {
      P.limb(FX, FY, FX + x * 0.6, FY + y * 0.5, 5, w, c);
      P.limb(FX + x * 0.6, FY + y * 0.5, FX + x, FY + y, w, 2.6, c);
      P.disc(FX + x, FY + y, 3.2, shade(c, 0.2));
    }
  },
  apple: (v, c) => {
    TREE.round(v, c);
    for (const [x, y] of [
      [-8, -20],
      [2, -26],
      [8, -21],
      [-2, -34],
      [-5, -29],
    ])
      P.disc(FX + x, FY + y, 1.7, 0xe4572e);
  },
  reed: (v, c) => {
    for (let i = -3; i < 4; i++) {
      P.limb(FX + i * 3, FY, FX + i * 3 + v + i, FY - 14 - ((i * i * 7) % 6), 1.4, 1, c);
      if (i % 2) P.limb(FX + i * 3 + v + i, FY - 14, FX + i * 3 + v + i, FY - 18, 3, 2.4, 0x7c5236);
    }
  },
};
const PROP = {
  rock: (v, c) => {
    P.disc(FX - 3, FY - 5, 7, c, 0.8);
    P.disc(FX + 6, FY - 4, 5, shade(c, -0.12), 0.8);
    P.disc(FX - 4, FY - 9, 3, shade(c, 0.18), 0.6);
  },
  barrel: () => {
    P.limb(FX, FY - 3, FX, FY - 11, 10, 10, 0x9a6a3c);
    P.rect(FX - 5, FY - 5, 11, 1, 0x4b4f5e);
    P.rect(FX - 5, FY - 11, 11, 1, 0x4b4f5e);
    P.disc(FX, FY - 14, 4, 0xb98a54, 0.45);
  },
  crate: () => {
    P.rect(FX - 7, FY - 13, 14, 14, 0xb08250);
    P.rect(FX - 7, FY - 13, 14, 2, 0xd1a46c);
    P.limb(FX - 5, FY - 1, FX + 5, FY - 10, 1.6, 1.6, 0x7d5735);
  },
  chest: () => {
    P.rect(FX - 8, FY - 9, 16, 9, 0x8a4f2d);
    P.rect(FX - 8, FY - 13, 16, 5, 0xa9663a);
    P.rect(FX - 8, FY - 9, 16, 1, 0xf2c14e);
    P.rect(FX - 1, FY - 10, 3, 4, 0xf2c14e);
  },
  chestO: () => {
    P.rect(FX - 8, FY - 9, 16, 9, 0x6b3b24);
    P.rect(FX - 8, FY - 17, 16, 5, 0xa9663a);
    P.rect(FX - 7, FY - 11, 14, 3, 0x2a1836);
  },
  lamp: () => {
    P.limb(FX, FY, FX, FY - 26, 2, 2, 0x3a3348);
    P.rect(FX - 3, FY - 32, 7, 7, 0xffd98a);
    P.limb(FX - 4, FY - 33, FX + 4, FY - 33, 2, 2, 0x3a3348);
  },
  tablet: () => {
    P.limb(FX, FY - 2, FX, FY - 26, 16, 14, 0x55708c);
    for (let i = 0; i < 5; i++) P.limb(FX - 5 + (i % 2), FY - 24 + i * 5, FX + 4 - (i % 3), FY - 24 + i * 5, 1, 1, 0x7df9e9);
  },
  cave: (v, c) => {
    P.disc(FX, FY - 8, 20, c, 0.8);
    P.disc(FX - 9, FY - 18, 8, shade(c, 0.12));
    P.disc(FX, FY - 4, 11, 0x0f0a18, 0.9);
    P.rect(FX - 10, FY - 4, 21, 5, 0x0f0a18);
  },
  board: () => {
    P.limb(FX - 8, FY, FX - 8, FY - 18, 2, 2, 0x6b4a33);
    P.limb(FX + 8, FY, FX + 8, FY - 18, 2, 2, 0x6b4a33);
    P.rect(FX - 11, FY - 21, 23, 13, 0xa37a4c);
    P.rect(FX - 9, FY - 19, 6, 8, 0xf3ead6);
    P.rect(FX - 1, FY - 18, 5, 7, 0xefe0b9);
    P.rect(FX + 6, FY - 19, 4, 6, 0xf3ead6);
    P.rect(FX - 8, FY - 17, 4, 3, 0xc0563f);
  },
  stall: (v, c) => {
    P.rect(FX - 15, FY - 10, 30, 10, 0x8a6240);
    P.rect(FX - 15, FY - 12, 30, 3, 0xb98a54);
    P.limb(FX - 14, FY - 10, FX - 14, FY - 28, 2, 2, 0x6b4a33);
    P.limb(FX + 14, FY - 10, FX + 14, FY - 28, 2, 2, 0x6b4a33);
    for (let i = 0; i < 8; i++) P.rect(FX - 17 + i * 4.4, FY - 33, 5, 8, i % 2 ? 0xf3ead6 : c);
    for (let i = 0; i < 5; i++) P.disc(FX - 10 + i * 5, FY - 14, 2.2, [0xe4572e, 0xf2c14e, 0x6fae5a][i % 3]);
  },
  bones: () => {
    P.disc(FX, FY - 5, 5, 0xe9e2cf);
    P.px(FX - 2, FY - 5, 0x1a1426);
    P.px(FX + 2, FY - 5, 0x1a1426);
    P.limb(FX - 9, FY - 1, FX + 9, FY - 2, 2, 2, 0xd8cfb8);
  },
  mound: () => {
    P.disc(FX, FY - 1, 7, 0xb58e5a, 0.5);
    P.limb(FX - 3, FY - 6, FX + 3, FY - 1, 1.4, 1.4, 0x9c3a34);
    P.limb(FX + 3, FY - 6, FX - 3, FY - 1, 1.4, 1.4, 0x9c3a34);
  },
  anvil: () => {
    P.rect(FX - 6, FY - 4, 12, 4, 0x4b4f5e);
    P.rect(FX - 3, FY - 8, 6, 5, 0x3b3e4c);
    P.limb(FX - 7, FY - 10, FX + 9, FY - 10, 5, 3, 0x6b7086);
  },
  dummy: () => {
    P.limb(FX, FY, FX, FY - 24, 3, 3, 0x7c5a3c);
    P.limb(FX - 9, FY - 17, FX + 9, FY - 17, 3, 3, 0x7c5a3c);
    P.limb(FX, FY - 9, FX, FY - 19, 9, 10, 0xd6b373);
    P.disc(FX, FY - 27, 5, 0xe6cb92);
  },
  fire: () => {
    P.limb(FX - 6, FY - 1, FX + 6, FY - 3, 3, 3, 0x5a3b28);
    P.limb(FX, FY - 3, FX, FY - 13, 7, 2, 0xff7b2e);
    P.limb(FX, FY - 3, FX, FY - 8, 4, 1, 0xffe08a);
  },
  wreck: () => {
    for (let i = 0; i < 7; i++) P.limb(FX - 24 + i * 8, FY, FX - 22 + i * 7, FY - 14 - (i % 3) * 5, 3, 2, 0x6b4f42);
    P.limb(FX - 27, FY - 3, FX + 27, FY - 5, 7, 6, 0x59413a);
    P.limb(FX + 4, FY - 5, FX - 7, FY - 42, 4, 2, 0x7a5a48);
    P.limb(FX - 5, FY - 36, FX + 11, FY - 26, 9, 3, 0xbdb39a);
  },
  weed: v => {
    for (let k = -2; k < 3; k++)
      for (let i = 0; i < 16 + k * 2; i++) P.disc(FX + k * 4 + Math.sin(i * 0.5 + k + v) * 2, FY - i, 1.3, k % 2 ? 0x3f8f6a : 0x2e6f5e);
  },
  pillar: (v, c) => {
    P.rect(FX - 6, FY - 4, 13, 5, shade(c, -0.1));
    P.limb(FX, FY - 4, FX, FY - 26 - v * 4, 9, 9, c);
    P.limb(FX - 2, FY - 6, FX - 2, FY - 24 - v * 4, 1.2, 1.2, shade(c, -0.25));
    if (v < 2) P.rect(FX - 7, FY - 32 - v * 4, 15, 4, shade(c, 0.15));
  },
  bellp: () => {
    P.limb(FX, FY - 24, FX, FY - 6, 8, 26, 0xa98a3c);
    P.limb(FX - 14, FY - 3, FX + 14, FY - 3, 4, 4, 0x7d6327);
    P.limb(FX - 6, FY - 24, FX - 9, FY - 8, 1.6, 1.6, 0xf2dc8a);
    P.limb(FX + 5, FY - 14, FX + 9, FY - 1, 1.4, 1, 0x1b1330);
  },
};

/** Buildings: each culture has its own roof, wall and size. `dmg` 0..2 shows raid damage. */
function houseSprite(st, w, seed, dmg) {
  return prop(
    `house|${st.roof}|${st.wallC}|${st.roofC}|${w}|${seed}|${dmg}`,
    () => {
      const wall = rgb(st.wallC),
        roof = rgb(st.roofC),
        H = st.tall ? 44 : 28,
        rh = st.roof === 'flat' ? 8 : st.roof === 'dome' ? w * 0.42 : 24,
        stl = st.stilt ? 9 : 0,
        W = w + 14,
        T = H + rh + stl + 16,
        c = mkCanvas(W, T),
        g = c.getContext('2d'),
        r = RNG(seed * 77 + 5);
      const R = (x, y, a, b, q) => {
          g.fillStyle = css(q);
          g.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(b));
        },
        X = 7,
        base = T - 1 - stl,
        ty = base - H,
        ol = 0x1b1330;
      if (stl)
        for (let i = 0; i < 4; i++) {
          R(X + 2 + (i * (w - 7)) / 3, base, 4, stl, ol);
          R(X + 3 + (i * (w - 7)) / 3, base, 2, stl, 0x6b4a33);
        }
      R(X - 1, ty, w + 2, H + 1, ol);
      R(X, ty, w, H, wall);
      R(X, ty, w, 5, shade(wall, -0.35));
      R(X + w - 4, ty, 4, H, shade(wall, -0.15));
      R(X, base - 4, w, 4, shade(wall, -0.25));
      if (st.tex === 'plank') for (let y = ty + 8; y < base - 4; y += 5) R(X, y, w, 1, shade(wall, -0.18));
      if (st.tex === 'brick')
        for (let y = ty + 7; y < base - 4; y += 4) for (let x = (((y / 4) | 0) % 2) * 4; x < w - 4; x += 8) R(X + x, y, 5, 1, shade(wall, -0.14));
      if (st.tex === 'beam') {
        R(X, ty + 5, 3, H - 5, 0x5a3b28);
        R(X + w - 3, ty + 5, 3, H - 5, 0x5a3b28);
        R(X, ty + H * 0.5, w, 2, 0x5a3b28);
      }
      const dx = X + Math.round(w / 2) - 5;
      R(dx - 1, base - 17, 12, 17, ol);
      R(dx, base - 16, 10, 16, st.doorC || 0x7a4b30);
      R(dx, base - 16, 10, 2, shade(st.doorC || 0x7a4b30, 0.2));
      R(dx + 7, base - 8, 1, 2, 0xf2c14e);
      const win = (x, y) => {
        R(x - 1, y - 1, 9, 10, ol);
        R(x, y, 7, 8, dmg ? 0x241a30 : 0xf6d78b);
        R(x + 3, y, 1, 8, ol);
        R(x, y + 3, 7, 1, ol);
        R(x - 1, y + 9, 9, 2, st.trim || 0xf3ead6);
      };
      const rows = st.tall ? [ty + 9, ty + 26] : [ty + 10];
      const wins = [];
      for (const y of rows)
        for (const x of [X + 6, X + w - 14]) {
          if (y + 10 < base - 2) {
            win(x, y);
            wins.push([x + 3, y + 4]);
          }
        }
      // roof
      if (st.roof === 'gable')
        for (let y = 0; y < rh; y++) {
          const t = y / rh,
            ins = (1 - t) * w * 0.22;
          R(X - 7 + ins, ty - rh + y + 4, w + 14 - ins * 2, 1, ol);
          R(X - 6 + ins, ty - rh + y + 4, w + 12 - ins * 2, 1, y % 5 === 4 ? shade(roof, -0.25) : y < 3 ? shade(roof, 0.25) : roof);
        }
      if (st.roof === 'gable')
        for (let y = 0; y < rh; y += 5) for (let x = (((y / 5) | 0) % 2) * 4; x < w; x += 8) R(X + x, ty - rh + y + 5, 1, 4, shade(roof, -0.18));
      if (st.roof === 'steep')
        for (let y = 0; y < rh + 10; y++) {
          const hw = (y / (rh + 10)) * (w / 2 + 6);
          R(X + w / 2 - hw - 1, ty - rh - 6 + y, hw * 2 + 2, 1, ol);
          R(X + w / 2 - hw, ty - rh - 6 + y, hw * 2, 1, y < 9 && st.snow ? 0xf2f6fb : y % 4 === 3 ? shade(roof, -0.22) : roof);
        }
      if (st.roof === 'dome')
        for (let y = 0; y < rh; y++) {
          const hw = Math.sqrt(1 - Math.pow(1 - y / rh, 2)) * (w / 2 + 1);
          R(X + w / 2 - hw - 1, ty - rh + y + 3, hw * 2 + 2, 1, ol);
          R(X + w / 2 - hw, ty - rh + y + 3, hw * 2, 1, roof);
          R(X + w / 2 - hw * 0.6, ty - rh + y + 3, hw * 0.3, 1, shade(roof, 0.35));
        }
      if (st.roof === 'flat') {
        R(X - 4, ty - 5, w + 8, 10, ol);
        R(X - 3, ty - 4, w + 6, 8, roof);
        R(X - 3, ty - 4, w + 6, 2, shade(roof, 0.25));
        for (let i = 0; i < w; i += 9) R(X - 3 + i, ty - 9, 5, 5, roof);
      }
      if (st.roof === 'cap')
        for (let y = 0; y < rh; y++) {
          const hw = Math.sqrt(y / rh) * (w / 2 + 7);
          R(X + w / 2 - hw - 1, ty - rh + y + 5, hw * 2 + 2, 1, ol);
          R(X + w / 2 - hw, ty - rh + y + 5, hw * 2, 1, y > rh - 4 ? shade(roof, -0.3) : roof);
          if (y % 7 === 3) for (let k = 0; k < 3; k++) R(X + w / 2 - hw * 0.7 + r() * hw * 1.3, ty - rh + y + 4, 4, 3, 0xe8fff4);
        }
      if (st.roof === 'drum') {
        for (let y = 0; y < 18; y++) {
          const hw = w / 2 + 3 - Math.abs(y - 9) * 0.3;
          R(X + w / 2 - hw - 1, ty - 14 + y, hw * 2 + 2, 1, ol);
          R(X + w / 2 - hw, ty - 14 + y, hw * 2, 1, y < 4 ? 0xf0dfb6 : roof);
        }
        for (let i = 0; i < w; i += 6) {
          R(X + i, ty - 9 + (((i / 6) | 0) % 2) * 4, 3, 5, 0xf2c14e);
        }
      }
      if (st.chim) {
        R(X + w - 14, ty - rh - 2, 7, 14, ol);
        R(X + w - 13, ty - rh - 1, 5, 12, 0x6b5a5a);
      }
      if (dmg) {
        for (let i = 0; i < 6 * dmg; i++) {
          const x = X + r() * (w - 8),
            y = ty - rh * 0.7 + r() * (H + rh * 0.4);
          R(x, y, 4 + r() * 7, 3 + r() * 5, 0x1e1626);
        }
      }
      return { c, ox: -Math.round(W / 2), oy: -T + 1, wins: wins.map(p => [p[0] - W / 2, p[1] - T]), w: W, h: T };
    },
    true,
  );
}

/** Ship seen from above-side; 16 baked headings per hull and livery. */
function shipSprite(sh, dir, full, dmg) {
  const d = ((Math.round((dir / TAU) * 16) % 16) + 16) % 16,
    key = `ship|${sh.cls}|${sh.hullC}|${sh.sailC}|${sh.flagS || 0}|${d}|${full ? 1 : 0}|${dmg}`;
  return prop(
    key,
    () => {
      const S = SHIPS[sh.cls],
        L = S.len,
        w = S.wid,
        c = mkCanvas(L * 2 + 40, L * 2 + 60),
        g = c.getContext('2d'),
        cx = c.width / 2,
        cy = c.height / 2 + 14,
        a = (d / 16) * TAU,
        ca = Math.cos(a),
        sa = Math.sin(a),
        hull = rgb(sh.hullC),
        sail = rgb(sh.sailC);
      const im = g.createImageData(c.width, c.height),
        D = new Uint32Array(im.data.buffer),
        W = c.width,
        put = (x, y, q) => {
          x |= 0;
          y |= 0;
          if (x >= 0 && y >= 0 && x < W && y < c.height) D[y * W + x] = 0xff000000 | ((q & 255) << 16) | (q & 0xff00) | (q >> 16);
        };
      const half = u =>
        u > 0.55 ? w * Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.55) / 0.45, 2))) : u < -0.85 ? w * 0.72 : w * (1 - Math.max(0, -u - 0.3) * 0.3);
      for (let z = 0; z <= S.hgt; z++)
        for (let yy = -L; yy <= L; yy++)
          for (let xx = -L; xx <= L; xx++) {
            const u = (xx * ca + yy * 1.45 * sa) / L,
              v = -xx * sa + yy * 1.45 * ca;
            if (u < -1 || u > 1) continue;
            const h = half(u),
              k = Math.abs(v);
            if (k > h) continue;
            const rim = h - k < 1.8 || u < -0.96;
            let q;
            if (z < S.hgt) q = z === 0 ? 0x1b1330 : z % 3 === 0 ? shade(hull, -0.35) : shade(hull, -0.18);
            else q = rim ? shade(hull, 0.1) : (Math.abs(v) | 0) % 4 === 0 ? 0xa67c52 : 0xc09468;
            if (z === S.hgt && u < -0.55 && !rim) q = 0xd1a878;
            put(cx + xx, cy + yy - z, q);
          }
      if (dmg) {
        const r = RNG(d + 3);
        for (let i = 0; i < dmg * 9; i++) {
          const u = r.r(-0.8, 0.7),
            v = r.r(-0.8, 0.8) * half(u);
          const x = u * L * ca - v * sa,
            y = (u * L * sa + v * ca) / 1.45;
          for (let k = 0; k < 7; k++) put(cx + x + r.r(-2, 2), cy + y - S.hgt + r.r(-2, 2), 0x1e1626);
        }
      }
      for (const m of S.masts) {
        const mx = cx + m * L * ca,
          my = cy + (m * L * sa) / 1.45 - S.hgt,
          mh = S.mast;
        for (let i = 0; i < mh; i++) {
          put(mx, my - i, 0x5a3b28);
          put(mx + 1, my - i, 0x3f2a20);
        }
        const sw = w * 1.75,
          bel = full ? 7 : 1.5,
          sh2 = full ? mh * 0.68 : 5;
        for (let j = 0; j < sh2; j++)
          for (let i = -sw; i <= sw; i += 0.5) {
            const t = j / sh2,
              n = i / sw,
              b = bel * (1 - n * n) * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.1));
            const x = mx - i * sa + b * ca,
              y = my - mh + 4 + j + (i * ca + b * sa) / 1.45;
            const e = Math.abs(n) > 0.95 || j === 0 || j >= sh2 - 1;
            put(x, y, e ? 0x1b1330 : shade(sail, n * sa * 0.15 - (j % 7 === 6 ? 0.12 : 0)));
          }
        if (full && m === S.masts[0]) {
          const col = rgb(sh.flagC || '#1b1330');
          for (let i = -3; i <= 3; i += 0.5)
            for (let j = -3; j <= 3; j++)
              if (FLAG[(sh.flagS || 0) % FLAG.length](i / 3, j / 3))
                put(mx - i * 1.6 * sa + bel * ca, my - mh * 0.62 + j * 1.6 + (i * 1.6 * ca + bel * sa) / 1.45, col);
        }
      }
      g.putImageData(im, 0, 0);
      return { c, ox: -cx, oy: -cy };
    },
    true,
  );
}
/* Flag emblems as shape tests on [-1,1]^2 (used on sails, flags and the editor). */
const FLAG = [
  (x, y) => x * x + y * y < 0.9 && !(Math.abs(Math.abs(x) - 0.4) < 0.2 && Math.abs(y + 0.1) < 0.22) && !(Math.abs(x) < 0.1 && y > 0.4),
  (x, y) => Math.abs(y + Math.sin(x * 4) * 0.3) < 0.3,
  (x, y) => Math.abs(x) + Math.abs(y) < 1 && !(Math.abs(x) + Math.abs(y) < 0.45),
  (x, y) => Math.abs(x) < 0.18 || (y > 0.3 && Math.abs(x * x + (y - 0.1) * (y - 0.1) - 0.6) < 0.3) || (y < -0.6 && Math.abs(x) < 0.5),
  (x, y) => (y < 1 - 0 && Math.abs(x) < 0.3 + (y + 1) * 0.35 && y < 0.7) || (y >= 0.7 && Math.abs(x) < 0.2),
  (x, y) => {
    const a = Math.atan2(y, x),
      r = Math.hypot(x, y);
    return r < 0.55 + 0.4 * Math.cos(a * 5 + (Math.PI / 2) * 5);
  },
  (x, y) => Math.abs(Math.abs(x) - Math.abs(y)) < 0.28,
];
const FLAG_NAMES = ['Grinning skull', 'Wake', 'Hollow diamond', 'Anchor', 'Fallen bell', 'Star', 'Crossed bones'];
