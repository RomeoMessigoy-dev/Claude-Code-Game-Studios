/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake techniques, second part: the greatweapon and the spear. How techniques run is explained in arts.js. */
'use strict';

/* ---------- pictures these techniques bring with them ---------- */
const TEETH = { sand: ['#d9c08a', '#a8895a'], grass: ['#a39a72', '#6d6a4c'], dirt: ['#a98a62', '#74593e'], ash: ['#7b7486', '#4c4658'], snow: ['#eef6ff', '#a9bfd6'], ice: ['#dff3ff', '#8fb8d8'], stone: ['#b8aea4', '#77706e'], wood: ['#b8875a', '#6f4a33'], glass: ['#f0dcc0', '#b08fb0'], hot: ['#6b4a4a', '#ff7b2e'], water: ['#e4f6f2', '#8fc8dc'] };
/** A piece of broken ground on end: foot at (x, b), half as wide as w, h high, leaning by l. Light falls on it from the left. */
function slab(g, x, b, w, h, l, c) {
  const P = (k, e) => {
    g.beginPath();
    for (const [i, j] of k) g.lineTo(x + i * w + j * l + (i < 0 ? -e : i > 0 ? e : 0), b - j * h + (j > 0.9 ? -e : j < 0.1 ? e : 0));
    g.fill();
  };
  g.fillStyle = '#2a1f33';
  P([[-1, 0], [-0.86, 0.42], [-0.34, 1], [0.3, 0.86], [0.8, 0.36], [1, 0]], 0.9);
  g.fillStyle = c[1];
  P([[-1, 0], [-0.86, 0.42], [-0.34, 1], [0.3, 0.86], [0.8, 0.36], [1, 0]], 0);
  g.fillStyle = c[0];
  P([[-1, 0], [-0.86, 0.42], [-0.34, 1], [0.3, 0.86], [-0.02, 0.5], [0.2, 0]], 0);
}
/** Broken ground standing up like teeth, and going down again. */
function teeth(x, y, r, dur = 0.9) {
  const c = TEETH[VFX.under(x, y)] || TEETH.stone,
    n = r > 9 ? 4 : 3,
    L = [];
  for (let i = 0; i < n; i++) {
    const o = n === 3 ? [0.1, -0.72, 0.8][i] : [0.05, -0.62, 0.68, -1.15][i];
    L.push({ o: o * r + rnd.r(-1, 1), w: r * rnd.r(0.26, 0.38) * (i ? 1 : 1.2), h: r * rnd.r(0.9, 1.25) * (i ? 0.95 : 1.6), l: r * (o * 0.62 + rnd.r(-0.16, 0.16)), y: i ? rnd.r(0.5, 2.6) : -1.6, d: rnd() * 0.05 });
  }
  L.sort((p, q) => p.y - q.y);
  VFX.add({
    k: 'do',
    x,
    y: y + 1,
    dur,
    draw(g, X, Y, u) {
      for (const s of L) {
        const v = u - s.d,
          k = v < 0.1 ? Math.max(0, v / 0.1) * 1.12 : v < 0.18 ? 1.12 - (v - 0.1) * 1.5 : v > 0.72 ? 1 - (v - 0.72) / 0.23 : 1;
        if (k > 0.03) slab(g, X + s.o, Y + s.y, s.w * (0.6 + 0.4 * Math.min(1, k)), s.h * k, s.l * k, c);
      }
    },
  });
  for (let i = 0; i < 5; i++) part(x + rnd.r(-r, r) * 0.6, y, 3, { vx: rnd.r(-60, 60), vy: rnd.r(-30, 30), vz: rnd.r(90, 210), g: 600, c: rnd() < 0.6 ? c[0] : c[1], l: rnd.r(0.35, 0.6), s: rnd.r(1.6, 3) });
  VFX.dust(x, y, 4, 60);
}
/** The ground coming apart along a line, in its own time. */
function fissure(x, y, a, len, dur = 0.5) {
  const ca = Math.cos(a),
    sa = Math.sin(a) * 0.85,
    P = [[0, 0]],
    n = Math.max(4, (len / 11) | 0);
  for (let i = 1; i <= n; i++) P.push([(i / n) * len, i === n ? 0 : rnd.r(-1, 1) * (i % 2 ? 7 : 4)]);
  VFX.add({
    k: 'do',
    x,
    y,
    dur: dur + 0.7,
    draw(g, X, Y, u, h) {
      const k = clamp(h.t / dur, 0, 1) * n;
      g.globalAlpha = clamp((h.dur - h.t) * 3, 0, 1);
      for (const [c, w] of [['#2a1f33', 1], ['#ffdf9a', 0.42]]) {
        if (w < 1 && h.t > dur + 0.12) break;
        g.fillStyle = c;
        g.beginPath();
        for (const sd of [1, -1])
          for (let j = 0; j <= n; j++) {
            const i = sd > 0 ? j : n - j;
            if (i > k + 1) continue;
            const q = Math.min(i, k),
              p = P[Math.min(i, P.length - 1)],
              wd = 3.4 * w * Math.max(0, 1 - Math.abs(q / n - 0.25) * 1.1) * clamp((k - q) * 0.5, 0, 1) * sd,
              d = (q / n) * len,
              o = p[1] + wd;
            g.lineTo(X + ca * d - Math.sin(a) * o, Y + sa * d + ca * o * 0.7);
          }
        g.fill();
      }
    },
  });
}
/** A line through the air that was not there a moment ago and will not be in another. */
function tracer(x0, y0, z0, x1, y1, z1, c, w = 3, dur = 0.16) {
  VFX.add({
    k: 'do',
    x: x0,
    y: y0,
    z: z0,
    dur,
    draw(g, X, Y, u) {
      const bx = X + x1 - x0,
        by = Y + y1 - y0 - (z1 - z0),
        k = Math.min(1, u * 2.4),
        a = lerp(0, 0.86, u * u);
      VFX.lens(g, lerp(X, bx, a), lerp(Y, by, a), lerp(X, bx, k), lerp(Y, by, k), w * 2 * (1 - u), c, 0.85, 0.7);
      VFX.lens(g, lerp(X, bx, a), lerp(Y, by, a), lerp(X, bx, k), lerp(Y, by, k), w * 0.8 * (1 - u), '#fff', 1, 0.7);
    },
  });
}
/** A shaft going round so fast that it is a shield. o: h which way it lies, q how far round it is, r its reach, on how solid. */
function drawWheel(g, X, Y, u, o) {
  const c = Math.cos(o.h),
    s = Math.sin(o.h) * 0.7,
    P = (q, r) => g.lineTo(X + Math.cos(q) * c * r, Y + Math.cos(q) * s * r - Math.sin(q) * r * 0.95);
  g.fillStyle = g.strokeStyle = o.c;
  g.globalAlpha = 0.13 * o.on;
  g.beginPath();
  for (let i = 0; i < 24; i++) P((i / 24) * TAU, o.r);
  g.fill();
  g.globalAlpha = 0.5 * o.on;
  g.lineWidth = 1;
  g.stroke();
  for (const end of [0, Math.PI])
    for (let L = 0; L < 3; L++) {
      const span = [2.3, 1.4, 0.7][L];
      g.globalAlpha = o.on * [0.2, 0.32, 0.6][L];
      if (L === 2) g.fillStyle = '#fff';
      else g.fillStyle = o.c;
      g.beginPath();
      for (let i = 0; i <= 8; i++) P(o.q + end - (span * i) / 8, o.r);
      for (let i = 8; i >= 0; i--) P(o.q + end - (span * i) / 8, o.r * (0.5 + (0.5 * i) / 8));
      g.fill();
    }
}
/** A spear, point first along (c, s) on the screen. */
function pike(g, x, y, c, s, n = 1) {
  g.lineCap = 'butt';
  for (const [col, w] of [['#1b1330', 3.2], ['#8a6240', 1.8], ['#b98a5a', 0.6]]) {
    g.strokeStyle = col;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x - c * 34 * n, y - s * 34 * n);
    g.lineTo(x - c * 6, y - s * 6);
    g.stroke();
  }
  VFX.lens(g, x - c * 10, y - s * 10, x + c * 3, y + s * 3, 5.4, '#1b1330', 1, 0.4);
  VFX.lens(g, x - c * 9, y - s * 9, x + c * 2, y + s * 2, 3.8, '#dfe9f5', 1, 0.4);
}

/* ====================================================================================================================
   GREATWEAPON: slow and final. It breaks the ground, walks through people, and does not stop once it has started.
   ==================================================================================================================== */
Object.assign(ANIM, {
  /* once round over the head on one hand, both hands, one knee up, and the whole lot comes down */
  artDrop: at4([
    [0.28, { r: [-0.8, 0, -1.8], t: [8, 0, 40], y: 16, h: [0, -6], R: [80, 58, 0.96], L: [-60, -20, 0.7], W: [130, 18], g: 0, a: [-3.8, 2.4, 0, 8], b: [3.4, -2, 0, 0] }],
    [0.5, { r: [-0.4, 0, -0.8], t: [-4, 0, 6], h: [0, -12], R: [26, 80, 1], L: [-80, -4, 0.84], W: [20, 14], g: 0, a: [-3.6, 2.4, 0, 14], b: [3.4, -2, 0, 0], ex: 1 }],
    [0.72, { r: [-0.6, 0, 0], t: [-12, 0, -16], h: [0, -14], R: [-24, 82, 1], L: [-50, 40, 0.8], W: [-110, 16], g: 0, a: [-3.2, 2.4, 0, 10], b: [3.4, -2, 3, 0], ex: 1 }],
    [1, { r: [-1.6, 0, 1.2], t: [-26, 0, 8], h: [0, -14], R: [8, 84, 0.96], W: [176, 12], g: 1, a: [-2.4, 2.2, 0, 12], b: [3.4, -1.8, 8.4, 8], ex: 1 }],
    [1.5, { r: [2.4, 0, 0.4], t: [8, 0, 0], R: [0, 62, 1], W: [0, 84], g: 1, a: [-3, 2.4, 0, 54], b: [8.4, -2.2, 3, -10], al: 2.4, ex: 1 }],
    [2, { r: [5, 0, -6.6], t: [54, 0, 0], R: [0, -20, 1], W: [0, -26], g: 1, a: [-3.6, 2.8, 0, 62], b: [10, -2.8, 0, 0], ex: 1 }],
    [3, { r: [5, 0, -7], t: [58, 0, 0], R: [0, -28, 0.96], W: [0, -28], g: 1, a: [-3.6, 2.8, 0, 64], b: [10, -2.8, 0, 0], ex: 1 }],
    [3.6, { r: [2, 0, -4.4], t: [28, 0, 16], R: [40, -50, 0.7], W: [40, -30], g: 1, a: [-2.4, 2.6, 0, 40], b: [7, -2.4, 0, 0] }],
  ]),
  /* the weapon goes across the chest and the shoulder behind it */
  artBullS: { d: 0.18, k: [
    [0, {}],
    [1, { r: [-2.6, 0, -4.4], t: [32, 0, 30], y: 26, h: [-20, -12], R: [58, -26, 0.6], W: [104, 16], g: 1, go: -8, a: [-5.6, 2.2, 0, 34], b: [2.4, -2, 0, 0] }, 1],
  ] },
  artBull: { d: 0.36, loop: 1, gait: 1, k: [
    [0, { r: [3, 0, -3.4], t: [42, 0, 34], y: 24, h: [-24, -26], R: [56, -16, 0.62], W: [104, 14], g: 1, go: -8, ex: 1 }],
    [0.25, { r: [3.4, 0, -2.4], t: [40, 3, 28], y: 24, h: [-22, -24], R: [56, -12, 0.62], W: [104, 18], g: 1, go: -8, ex: 1 }],
    [0.5, { r: [3, 0, -3.4], t: [42, 0, 34], y: 24, h: [-24, -26], R: [56, -16, 0.62], W: [104, 14], g: 1, go: -8, ex: 1 }],
    [0.75, { r: [3.4, 0, -2.4], t: [40, -3, 38], y: 24, h: [-22, -24], R: [56, -12, 0.62], W: [104, 18], g: 1, go: -8, ex: 1 }],
    [1, { r: [3, 0, -3.4], t: [42, 0, 34], y: 24, h: [-24, -26], R: [56, -16, 0.62], W: [104, 14], g: 1, go: -8, ex: 1 }],
  ] },
  /* and off the shoulder with all of them */
  artBullE: at4([
    [1, { r: [2.6, 0, -5.6], t: [46, 0, 24], y: 10, h: [0, -20], R: [46, -50, 0.7], W: [100, 4], g: 1, go: -8, a: [-4.4, 2.3, 0, 54], b: [5.4, -2.2, 0, 0], ex: 1 }],
    [2, { r: [6.4, 0, -0.8], t: [6, 0, -4], y: -6, h: [0, -10], R: [30, 34, 1], W: [92, 12], g: 1, go: -8, a: [-2.8, 2.3, 0, 64], b: [9.4, -2.2, 0, 0], ex: 1 }],
    [3, { r: [6, 0, 0.2], t: [-12, 0, -8], y: -8, h: [0, -18], R: [24, 62, 1], W: [90, 24], g: 1, go: -8, a: [-2.4, 2.3, 0, 58], b: [9.4, -2.2, 0, 6], ex: 1 }],
  ]),
  /* hanging on to the far end of it */
  artMill: at4(
    [
      [1, { r: [-0.6, 0, -4.6], t: [22, 0, 78], y: 38, R: [106, -14, 0.92], W: [168, -6], g: 1, a: [-4.2, 2.4, 0, 10], b: [3, -2.2, 0, 0], sp: 40 }],
      [2, { r: [-0.8, 0, -2.6], t: [-18, 0, 0], h: [0, -6], R: [12, 4, 1], W: [10, 2], g: 1, sp: 0, ex: 1 }],
      [2.5, { r: [-0.8, 0, -2], t: [-20, 4, 0], h: [0, -6], R: [12, 8, 1], W: [10, 6], g: 1, sp: 180, ex: 1 }],
      [3, { r: [-0.8, 0, -2.6], t: [-18, 0, 0], h: [0, -6], R: [12, 4, 1], W: [10, 2], g: 1, sp: 360, ex: 1 }],
      [4, { sp: 360 }],
    ],
    { cyc: 1, gait: 1 },
  ),
  /* one more turn than anybody asked for */
  artMillE: at4([
    [1, { r: [0, 0, -4.4], t: [16, 0, 74], y: 30, R: [108, -10, 0.94], W: [170, 0], g: 1, a: [-4, 2.4, 0, 20], b: [4, -2.2, 0, 0], sp: 0 }],
    [1.6, { r: [2.6, 0, -2.6], t: [10, 0, 30], y: 8, R: [60, 0, 1], W: [58, 2], g: 1, a: [0, 2.4, 1.4, 30], b: [4, -2.2, 0, 20], sp: 0, ex: 1 }],
    [2, { r: [5, 0, -2.8], t: [8, -6, -14], y: -18, R: [6, 2, 1], W: [2, 4], g: 1, a: [8.6, 2.3, 0, 0], b: [0, -2.2, 0, 54], sp: 0, ex: 1 }],
    [3, { r: [5.4, 0, -2.4], t: [4, -14, -84], y: -44, h: [20, 0], R: [-58, 16, 0.96], W: [-150, 26], g: 1, a: [8.6, 2.3, 0, 0], b: [0, -2.2, 0, 60], sp: 0 }],
  ]),
  /* the world has not finished turning yet */
  artDizzy: { d: 0.62, k: [
    [0, { r: [1, 0, -1.6], t: [16, 8, -10], h: [16, 14], R: [70, -60, 0.86], W: [30, -40], g: 0, L: [-30, 60, 0.5], a: [3, 2.4, 0, 0], b: [-2.4, -2.4, 0, 20], ro: 6, ex: 2 }],
    [0.35, { r: [0, 1.6, -1.2], t: [10, -12, 8], h: [-14, 10], R: [80, -50, 0.86], W: [40, -36], g: 0, L: [-40, 50, 0.6], a: [1, 4, 0, 0], b: [-1, -1.2, 1.4, 20], ro: -9, ex: 3 }],
    [0.7, { r: [0, -1.2, -1], t: [12, 8, 0], h: [10, 14], R: [70, -60, 0.86], W: [30, -40], g: 0, L: [-24, 40, 0.5], a: [1.6, 1.4, 1, 14], b: [-1.6, -3.6, 0, 0], ro: 6, ex: 3 }],
    [1, { r: [0, 0, -1.4], t: [14, 0, 14], h: [0, 4] }],
  ] },
  /* down for it, up with it, and over */
  artMastC: { d: 0.26, k: [
    [0, { g: 0 }],
    [1, { r: [0, 0, -6.6], t: [42, 0, 0], h: [0, -20], R: [34, -56, 0.9], L: [-34, -56, 0.9], g: 0, a: [-3, 2.6, 0, 26], b: [3, -2.4, 0, 0] }, 1],
  ] },
  artMastU: { d: 0.34, k: [
    [0, { r: [0, 0, 1], t: [10, 0, 0], h: [0, -20], R: [24, 30, 1], L: [-24, 30, 1], g: 0, a: [-1.4, 1.6, 0, 80], b: [0.6, -1.6, 0.6, 76], ex: 1 }],
    [1, { r: [0, 0, 1.2], t: [-26, 0, 0], h: [0, -18], R: [9, 80, 1], L: [-9, 80, 1], g: 0, a: [-3.4, 1.8, 2, 80], b: [2.8, -1.6, 7, 34], ex: 1 }, 1],
  ] },
  artMastD: at4([
    [1, { r: [0, 0, 1.2], t: [-30, 0, 0], h: [0, -16], R: [9, 82, 1], L: [-9, 82, 1], g: 0, a: [-3.8, 1.8, 3, 80], b: [2.4, -1.6, 7, 40], ex: 1 }],
    [1.6, { r: [1, 0, 0.6], t: [10, 0, 0], h: [0, 10], R: [7, 50, 1], L: [-7, 50, 1], g: 0, a: [-1, 2.2, 4, 50], b: [3, -2, 6, 30], ex: 1 }],
    [2, { r: [2, 0, -7], t: [50, 0, 0], h: [0, -6], R: [7, -14, 1], L: [-7, -14, 1], g: 0, a: [6, 3.2, 0, 0], b: [-2, -3.2, 0, 40], ex: 1 }],
    [3, { r: [2, 0, -7.4], t: [54, 0, 0], h: [0, -10], R: [7, -20, 0.98], L: [-7, -20, 0.98], g: 0, a: [6, 3.2, 0, 0], b: [-2, -3.2, 0, 44], ex: 1 }],
    [3.7, { r: [0, 0, -2], t: [10, 0, 10], R: [60, -50, 0.8], L: [-60, -50, 0.8], g: 0, a: [3, 2.6, 0, 0], b: [-2, -2.6, 0, 10] }],
  ]),
});
Object.assign(ICONS, {
  hdrop: ['#M10.2 1h3.6v11h4.4L12 18.6 5.8 12h4.4z', 'M2 21.5l4-2 2.6 2.4L12 20l3.4 1.9L18 19.5l4 2'],
  hbull: ['#M2.5 4.5c.4 3.4 2 5 4.6 5.4A5.4 5.4 0 0 1 12 7.4a5.4 5.4 0 0 1 4.9 2.5c2.6-.4 4.2-2 4.6-5.4 1.6 4.6 0 8-3.7 9L16 20.6l-4 1.9-4-1.9-1.8-7.1c-3.7-1-5.3-4.4-3.7-9zM9 13.2l2 1.4-2.2.8zm6 0-2 1.4 2.2.8z'],
  hmill: ['#M12 10.2 9.4 1.6l6-.4zM13.8 12l8.6-2.6.4 6zM12 13.8l2.6 8.6-6 .4zM10.2 12l-8.6 2.6-.4-6z', 'M12 12h.01'],
  hmast: ['M12 1v22', 'M4 5.5h16', '#M5 6.6h14c1.4 3.4 1.2 6.6-.4 9.8l-3-1.6-3.6 2-3.6-2-3 1.6C3.8 13.2 3.6 10 5 6.6z'],
});
Object.assign(MV, {
  drop1: { an: 'artDrop', k: 'circle', d: 2.7, rg: 40, off: 26, kb: 120, lift: 170, po: 4, big: 1 },
  drop2: { an: 'artDrop', k: 'rain', d: 1.15, kb: 90, lift: 210, po: 1.8, big: 1, el: 'stone' },
  bull1: { an: 'artBullE', k: 'line', d: 0.9, rg: 30, wd: 34, kb: 0, po: 2, hk: 'blunt' },
  bull2: { an: 'artBullE', k: 'line', d: 1.7, rg: 44, wd: 44, kb: 360, po: 3, big: 1, hk: 'blunt' },
  bull3: { an: 'artBullE', k: 'line', d: 2.9, rg: 44, wd: 40, kb: 260, po: 7, big: 1, gb: 1, hk: 'blunt' },
  mill1: { an: 'artMill', k: 'circle', ns: 1, d: 0.6, rg: 50, kb: 36, po: 1 },
  mill2: { an: 'artMillE', k: 'circle', d: 2.3, rg: 58, kb: 400, po: 4, big: 1 },
  mast: { an: 'artMastD', k: 'line', d: 6.4, rg: 196, wd: 50, kb: 260, lift: 210, po: 12, big: 1, el: 'stone', hk: 'blunt', tall: 60 },
});
ARTS.heavy = [
  { nm: 'Anchor Drop', art: 'drop', ic: 'hdrop', cd: 6, far: 150, c: '#ffd08a', d: 'Straight down with all of it. The ground splits away from you and throws up whoever is standing on the crack.' },
  { nm: 'Bull Walk', art: 'bull', ic: 'hbull', cd: 8, far: 200, c: '#ff9a5c', d: 'Shoulder down and walk. Blows only half count while you go, and everybody in the way comes along until something solid turns up.' },
  { nm: 'Millwheel', art: 'mill', ic: 'hmill', cd: 10, far: 90, c: '#ffe2a8', d: 'Round and round, and you say where. Press again to let go early. You will be dizzy.' },
  { nm: 'Bring Down the Mast', art: 'mast', ic: 'hmast', far: 220, c: '#ffc46b', pose: 'guard', d: 'There is always a ship somewhere that will not miss it.' },
];
ART.drop = function* (e, m, t, a) {
  const B1 = blowOf(e, MV.drop1),
    B2 = blowOf(e, MV.drop2);
  play(e, 'artDrop', 0.46, 0.5);
  e.mv = null;
  a.arm = 0.35;
  yield 0.1;
  Snd.swing('heavy', 0);
  yield 0.14;
  Snd.play('charged');
  reaim(e, 150);
  yield 0.14;
  e.mv = B1;
  Snd.swing('heavy', 1);
  e.vx = Math.cos(e.aim) * 170;
  e.vy = Math.sin(e.aim) * 140;
  yield* land(e);
  const c = reachOf(e, B1),
    ca = Math.cos(e.aim),
    sa = Math.sin(e.aim) * 0.85;
  artHit(e, B1);
  quake(c.x, c.y, 34, m.c, 8);
  teeth(c.x, c.y, 11, 0.7);
  kick(Math.PI / 2, 8);
  Snd.play('big');
  Snd.play('stone');
  a.arm = 0;
  // and it goes on from there by itself. A side crack leaves the middle one a step out, and strikes nobody twice.
  const N = kn(e, 'heavy.a1') ? 11 : 6,
    side = new Set(),
    crack = (w, i0) => {
      const cx = Math.cos(w) * 25,
        cy = Math.sin(w) * 0.85 * 25,
        x0 = c.x + ca * 25 * i0,
        y0 = c.y + sa * 25 * i0;
      let far = 0;
      for (let i = i0 + 1; i <= N; i++) {
        const x = x0 + cx * (i - i0),
          y = y0 + cy * (i - i0),
          k = Math.min(i, 7);
        if (solid(R.z, x, y, 'swim')) break;
        far = (i - i0) * 25 + 10;
        R.haz.push({ k: 'blast', quiet: 1, own: e, m: Object.assign({}, B2, { leave: (o, X, Y) => (teeth(X, Y, 8 + k * 1.3), shake(3), Snd.play('crash')) }), x, y, t: 0, dur: 0.36 + i * 0.062, delay: 0.04 + i * 0.062, rad: 15 + k * 1.6, el: EL.stone, hits: i0 ? side : undefined });
      }
      if (far) fissure(x0, y0, w, far, N > 6 ? 0.74 : 0.42);
    };
  crack(e.aim, 0);
  if (kn(e, 'heavy.a2')) for (const q of [-0.52, 0.52]) crack(e.aim + q, 1);
  yield 0.2;
  a.soft = 1;
  yield 0.12;
  a.soft = 2;
  yield 0.18;
};
ART.bull = function* (e, m, t, a) {
  const B1 = blowOf(e, MV.bull1),
    B2 = blowOf(e, MV.bull2),
    B3 = blowOf(e, MV.bull3),
    got = new Map(),
    loose = kn(e, 'heavy.b1');
  play(e, 'artBullS', 0.16);
  a.arm = loose ? 0.65 : 0.5;
  Snd.play('roar');
  yield 0.17;
  play(e, 'artBull');
  e.mv = null;
  a.thru = 1;
  Snd.play('dash');
  VFX.dust(e.x, e.y, 9, 90);
  let big = null,
    wall = 0,
    ft = 0;
  yield* glide(e, loose ? 284 : 178, loose ? 0.94 : 0.62, (u, dt, stop) => {
    e.mvA = R.t;
    e.hotT = R.t;
    const s = e.kind === 'player' ? In.move() : null;
    if (s && s.m > 0.3) e.aim += clamp(angDiff(e.aim, s.a !== undefined ? s.a : Math.atan2(s.y, s.x)), -(loose ? 4.6 : 2.6) * dt, (loose ? 4.6 : 2.6) * dt);
    e.f = Math.cos(e.aim) >= 0 ? 1 : -1;
    const ca = Math.cos(e.aim),
      sa = Math.sin(e.aim);
    for (const v of foesIn(e, 24)) {
      if (got.has(v) || Math.abs(angDiff(e.aim, angTo(e, v))) > 1.35) continue;
      if (strike(e, v, B1) && e.kind === 'player') onPlayerHit(B1, 1);
      if (v.dead) continue;
      if (v.kind === 'boss' || (bulky(v) && !v.soft)) big = v;
      else got.set(v, clamp((v.x - e.x) * -sa + (v.y - e.y) * ca, -15, 15));
    }
    for (const [v, o] of got) {
      if (v.dead || v.gone) continue;
      v.st = 'hurt';
      v.t = 0;
      v.hurtT = 0.4;
      v.vx = v.vy = 0;
      const tx = e.x + ca * 21 - sa * o,
        ty = e.y + sa * 17 + ca * o * 0.8,
        x0 = v.x,
        y0 = v.y;
      moveIn(R.z, v, tx - v.x, ty - v.y, v.mode);
      if (u > 0.12 && hypot(tx - v.x, ty - v.y) > 7 && hypot(v.x - x0, v.y - y0) < 1) wall++;
    }
    if ((ft += dt) > 0.09) {
      ft = 0;
      VFX.dust(e.x - ca * 6, e.y - sa * 5, 3, 46);
      Snd.play('step');
      shake(1.4);
      VFX.add({ k: 'lines', x: e.x + ca * 10, y: e.y + sa * 8, z: 13, a: e.aim, id: (u * 40) | 0, dur: 0.14, c: '#fff' });
    }
    return !(stop || wall > 1 || big || (u > (loose ? 0.17 : 0.25) && pressed()));
  });
  for (const b of ['light', 'heavy', 's1', 's2', 's3']) In.eat(b);
  const stuck = wall > 1;
  play(e, 'artBullE', 0.09, 0.42);
  e.mv = big ? B3 : B2;
  yield* land(e);
  Snd.swing('heavy', 1);
  const x = e.x + Math.cos(e.aim) * 24,
    y = e.y + Math.sin(e.aim) * 19;
  const n = artHit(e, big ? B3 : B2);
  if (stuck)
    for (const v of got.keys())
      if (!v.dead) {
        splat(v);
        v.dizzy = 1.9;
      }
  if (n || stuck) {
    quake(x, y, stuck ? 30 : 20, m.c, stuck ? 9 : 6);
    kick(e.aim, 9);
    Snd.play('big');
    if (stuck) Snd.play('stone');
    R.impact = Math.max(R.impact, stuck || big ? 0.07 : 0);
  }
  if (kn(e, 'heavy.b2')) {
    // both feet down, and the ground does the rest
    groundRing(e, blowOf(e, MV.skDead), e.x, e.y, 'stone');
    quake(e.x, e.y, 40, m.c, 8);
    for (let i = 0; i < 6; i++) teeth(e.x + Math.cos(i * 1.047 + 0.3) * 38, e.y + Math.sin(i * 1.047 + 0.3) * 25, 7, 0.6);
    Snd.play('crash');
  }
  a.arm = 0;
  a.thru = 0;
  yield 0.18;
  a.soft = 1;
  yield 0.12;
  a.soft = 2;
  yield 0.12;
};
ART.mill = function* (e, m, t, a) {
  const B1 = blowOf(e, kn(e, 'heavy.c2') ? MV.skMill : MV.mill1),
    B2 = blowOf(e, MV.mill2),
    legs = kn(e, 'heavy.c1'),
    len = legs ? 2.3 : 1.7;
  play(e, 'artMill', 0.22, 0.3, len + 0.4, 0.34);
  yield* land(e);
  e.mv = B1;
  a.arm = 0.3;
  a.thru = 1;
  const pull = kn(e, 'heavy.c2') ? drawIn(e, e, 128, len + 0.1, m.c, 210, 30) : null;
  let next = 0,
    snd = 0,
    n = 0;
  yield* passing(len, (u, dt) => {
    e.hotT = R.t;
    const s = e.kind === 'player' ? In.move() : null,
      T_ = s ? null : e.mTgt,
      sp = legs ? 156 : 118;
    if (s && s.m > 0.15) {
      moveIn(R.z, e, s.x * sp * dt, s.y * sp * 0.85 * dt, e.mode);
      e.mvA = R.t;
      if (s.m > 0.3) e.aim = Math.atan2(s.y, s.x);
    } else if (T_) {
      const q = angTo(e, T_);
      moveIn(R.z, e, Math.cos(q) * sp * 0.8 * dt, Math.sin(q) * sp * 0.7 * dt, e.mode);
      e.mvA = R.t;
    }
    if ((next -= dt) <= 0) {
      next += 0.17;
      n++;
      artHit(e, B1);
      breakProps(e.x, e.y, 36);
      VFX.add({ k: 'ring', x: e.x, y: e.y, z: 12, r: 52, dur: 0.24, c: n % 2 ? '#fff' : m.c });
      VFX.dust(e.x, e.y, 4, 130);
      shake(1.6);
    }
    if ((snd -= dt) <= 0) {
      snd += 0.17;
      Snd.swing('heavy', n % 2 === 0);
    }
    return !(u > (legs ? 0.13 : 0.18) && pressed());
  });
  if (pull) pull.dur = Math.min(pull.dur, pull.t + 0.1);
  for (const b of ['light', 'heavy', 's1', 's2', 's3']) In.eat(b);
  reaim(e, 120);
  play(e, 'artMillE', 0.14, 0.34);
  e.mv = B2;
  yield 0.1;
  Snd.swing('heavy', 1);
  e.vx = Math.cos(e.aim) * 230;
  e.vy = Math.sin(e.aim) * 190;
  yield* land(e);
  if (artHit(e, B2)) Snd.play('big');
  VFX.add({ k: 'ring', x: e.x, y: e.y, z: 12, r: 70, dur: 0.32, c: m.c });
  VFX.dust(e.x, e.y, 12, 190);
  kick(e.aim, 8);
  a.arm = 0;
  a.thru = 0;
  yield 0.24;
  e.mv = null;
  if (legs) {
    // the world has stopped turning; you never noticed that it had started
    a.soft = 1;
    yield 0.12;
    a.soft = 2;
    yield 0.1;
    return;
  }
  play(e, 'artDizzy', 0.62);
  for (let i = 0; i < 3; i++) later(i * 0.16, () => R.p && part(e.x + rnd.r(-7, 7), e.y, 33, { vz: 9, vx: rnd.r(-8, 8), c: '#ffe08a', l: 0.7, s: 2, gl: 1 }));
  yield 0.3;
  a.soft = 1;
  yield 0.2;
  a.soft = 2;
  yield 0.1;
};
/** A ship's mast with its yard and what is left of the sail. o: x y z the foot, a where it points, up how far it stands (radians), n how much of it there is. */
function drawMast(g, X, Y, u, o) {
  if (o.n <= 0) return;
  const c = Math.cos(o.a),
    s = Math.sin(o.a) * 0.85,
    ce = Math.cos(o.up),
    se = Math.sin(o.up),
    P = (d, side = 0, dn = 0) => [X + c * ce * d - Math.sin(o.a) * side, Y + s * ce * d - se * d + Math.cos(o.a) * side * 0.85 + dn],
    L = 186 * o.n,
    fade = u > 0.8 ? 1 - (u - 0.8) / 0.2 : 1;
  g.globalAlpha = fade;
  g.lineCap = 'butt';
  const pole = (p, q, w0, w1, cols) => {
    const dx = q[0] - p[0],
      dy = q[1] - p[1],
      n = Math.hypot(dx, dy) || 1,
      nx = -dy / n,
      ny = dx / n;
    for (const [col, e, off, k] of [['#1b1330', 1, 0, 1], [cols[0], 0, 0, 1], [cols[1], 0, -0.36, 0.34]]) {
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(p[0] + nx * w0 * (off + k * 0.5) + nx * e, p[1] + ny * w0 * (off + k * 0.5) + ny * e);
      g.lineTo(q[0] + nx * w1 * (off + k * 0.5) + nx * e, q[1] + ny * w1 * (off + k * 0.5) + ny * e);
      g.lineTo(q[0] + nx * w1 * (off - k * 0.5) - nx * e, q[1] + ny * w1 * (off - k * 0.5) - ny * e);
      g.lineTo(p[0] + nx * w0 * (off - k * 0.5) - nx * e, p[1] + ny * w0 * (off - k * 0.5) - ny * e);
      g.fill();
    }
  };
  // the sail hangs from the yard and streams away from the swing
  const yard = 0.72 * L,
    q0 = P(yard, -44),
    q1 = P(yard, 44),
    blow = 26 + Math.sin(R.t * 21) * 5,
    dir = o.up > 0.3 ? 1 : 0.35;
  for (const [col, k] of [['#1b1330', 1.4], ['#e9dcc0', 0]]) {
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(q0[0] - k, q0[1] - k);
    g.lineTo(q1[0] + k, q1[1] - k);
    for (let i = 0; i <= 8; i++) {
      const v = 1 - i / 8,
        x = lerp(q0[0], q1[0], v),
        y = lerp(q0[1], q1[1], v),
        d = (i % 2 ? 0.62 : 1) * (30 + (i * 7) % 11) * dir;
      g.lineTo(x - c * ce * d * 0.5 + Math.sin(R.t * 17 + i) * 2, y + d + k + (se * blow) / 2);
    }
    g.fill();
  }
  g.strokeStyle = '#c0304a';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(lerp(q0[0], q1[0], 0.1), lerp(q0[1], q1[1], 0.1) + 12 * dir);
  g.lineTo(lerp(q0[0], q1[0], 0.9), lerp(q0[1], q1[1], 0.9) + 12 * dir);
  g.stroke();
  pole(q0, q1, 4, 4, ['#7a5232', '#a87848']);
  pole(P(0), P(L), 10, 6, ['#8a5a34', '#c08a54']);
  for (const d of [0.1, 0.32, 0.55, 0.86]) {
    const p = P(L * d, -5),
      q = P(L * d, 5);
    pole(p, q, 3, 3, ['#4a4458', '#8a8494']);
  }
  // stays, broken off
  g.strokeStyle = '#1b1330';
  g.lineWidth = 1;
  g.beginPath();
  for (const k of [-1, 1]) {
    const p = P(L * 0.96),
      q = P(L * 0.72, 44 * k);
    g.moveTo(p[0], p[1]);
    g.lineTo(q[0], q[1]);
  }
  g.stroke();
  g.globalAlpha = 1;
}
ART.mast = function* (e, m, t, a) {
  const net = kn(e, 'heavy.u'),
    B = blowOf(e, net ? MV.skMast : MV.mast);
  t = bestLine(e, B, 230) || t;
  const d = t ? dist(e, t) : 90;
  ultOn(e, a, '#2a1420', 0.46);
  a.bare = 2;
  R.zoomT = 0.66; // there has to be room for it
  let mast = null;
  try {
    play(e, 'artMastC', 0.24);
    Snd.play('charged');
    for (let i = 0; i < 12; i++) part(e.x + rnd.r(-30, 30), e.y + rnd.r(-18, 18), 0, { vz: rnd.r(60, 150), c: rnd() < 0.5 ? m.c : '#fff', l: 0.5, s: 1.6, gl: 1 });
    yield 0.28;
    a.fly = 1;
    play(e, 'artMastU', 0.34);
    Snd.play('jump2');
    Snd.play('wind');
    quake(e.x, e.y, 26, m.c, 7);
    VFX.dust(e.x, e.y, 14, 150);
    R.focus = { x: e.x + Math.cos(e.aim) * 40, y: e.y + Math.sin(e.aim) * 30 - 74, art: 1 };
    mast = VFX.add({ k: 'do', x: e.x, y: e.y, z: 40, dur: 9, a: e.aim, up: 2.2, n: 0, draw: drawMast });
    const x0 = e.x,
      y0 = e.y,
      back = clamp(d - 96, -60, 60),
      s = freeSpot(R.z, x0 + Math.cos(e.aim) * back, y0 + Math.sin(e.aim) * back * 0.85);
    // up, and at the top there is something to take hold of
    yield* passing(0.4, u => {
      const k = 1 - (1 - u) * (1 - u) * (1 - u);
      e.z = k * 74 + 0.1;
      e.x = lerp(x0, s.x, k);
      e.y = lerp(y0, s.y, k);
      Object.assign(mast, { x: e.x, y: e.y, z: e.z + 30, n: clamp((u - 0.25) / 0.6, 0, 1), up: lerp(2.3, 1.95, u) });
      if (u > 0.25 && often(60, 0.016)) part(e.x + rnd.r(-20, 20), e.y, e.z + 30 + rnd() * 170 * mast.n, { c: rnd() < 0.5 ? '#fff' : m.c, l: 0.4, s: 1.8, vz: 20, gl: 1 });
    });
    Snd.play('metal');
    Snd.play('drum');
    yield* passing(0.17, u => {
      mast.up = lerp(1.95, 2.25, u);
      mast.z = e.z + 30;
    });
    // over
    play(e, 'artMastD', 0.2, 0.62);
    Snd.swing('heavy', 1);
    Snd.play('roar');
    const z0 = e.z;
    yield* passing(0.2, u => {
      const k = u * u * u;
      e.z = lerp(z0, 0, k) + 0.1;
      mast.up = lerp(2.25, 0, k);
      mast.z = e.z + lerp(30, 9, k);
      mast.x = e.x + Math.cos(e.aim) * 9 * k;
      mast.y = e.y + Math.sin(e.aim) * 7 * k;
    });
    e.z = e.vz = 0;
    a.fly = 0;
    mast.up = 0;
    R.focus.x = e.x + Math.cos(e.aim) * 78;
    R.focus.y = e.y + Math.sin(e.aim) * 62;
    e.mv = null;
    R.impact = 0.14;
    R.dusk.d = R.dusk.t + 0.3;
    flash(0.7, '#ffe2a8');
    shake(16);
    kick(Math.PI / 2, 14);
    hitstop(0.12);
    Snd.play('cannon');
    Snd.play('big');
    Snd.play('crash');
    artHit(e, B);
    for (let i = 1; i <= 6; i++) {
      const x = e.x + Math.cos(e.aim) * 32 * i,
        y = e.y + Math.sin(e.aim) * 27 * i;
      VFX.dust(x, y, 7, 130);
      if (i % 2) quake(x, y, 30, m.c, 6);
      breakProps(x, y, 30);
    }
    if (net) soon(e, 0.34, () => netOver(e, e.x + Math.cos(e.aim) * 26, e.y + Math.sin(e.aim) * 22, e.aim, 190, 46, 3));
    yield 0.4;
    // it was old wood
    R.zoomT = 1;
    mast.dur = mast.t + 0.001;
    Snd.play('crash');
    for (let i = 0; i < 46; i++) {
      const q = rnd() * 186,
        x = e.x + Math.cos(e.aim) * q,
        y = e.y + Math.sin(e.aim) * q * 0.85;
      part(x + rnd.r(-7, 7), y + rnd.r(-5, 5), rnd.r(4, 14), { vx: rnd.r(-90, 90), vy: rnd.r(-60, 60), vz: rnd.r(70, 230), g: 520, c: rnd.pick(['#8a5a34', '#c08a54', '#5f3c28', '#e9dcc0']), l: rnd.r(0.5, 0.9), s: rnd.r(2, 5) });
    }
    a.soft = 1;
    yield 0.2;
    a.soft = 2;
    yield 0.2;
  } finally {
    if (mast) mast.dur = Math.min(mast.dur, mast.t + 0.1);
    ultOver(e);
  }
};

/* ====================================================================================================================
   SPEAR: distance. One long thrust, a wheel nobody gets through, and a rope for whoever stays too far away.
   ==================================================================================================================== */
Object.assign(ANIM, {
  /* on one leg, quite still; then the other one comes down a long way off */
  artHeron: at4([
    [0.5, { r: [-1.6, 0, -1.2], t: [-2, 0, 54], y: 42, h: [0, 0], R: [136, -14, 0.9], W: [0, 2], g: 1, go: 8, a: [-2.4, 1.6, 3, 24], b: [0.4, -1.1, 0, 0] }],
    [1, { r: [-0.8, 0, 0.7], t: [-6, 0, 70], y: 52, h: [0, 0], R: [142, -4, 0.98], W: [0, 0], g: 1, go: 8.4, a: [2.2, 0.8, 9.6, 30], b: [-0.2, -0.8, 0, 4] }],
    [1.55, { r: [5, 0, -1.6], t: [18, 0, 10], y: 10, R: [84, 10, 0.9], W: [0, -1], g: 0, L: [-70, 20, 0.9], a: [11, 1.4, 3.4, -24], b: [-2.4, -1.6, 0, 44], ex: 1 }],
    [2, { r: [9.4, 0, -5], t: [36, 0, -46], y: -26, h: [0, -6], R: [64, 26, 1], W: [0, -2], L: [-156, 24, 1], g: 0, a: [14.6, 1.6, 0, 0], b: [-4, -2, 0, 68], ex: 1 }],
    [3, { r: [9.8, 0, -5.4], t: [38, 0, -48], y: -26, h: [0, -6], R: [66, 26, 1], W: [0, -3], L: [-156, 20, 1], g: 0, a: [14.6, 1.6, 0, 0], b: [-3.8, -2, 0, 70], ex: 1 }],
    [3.6, { r: [4.4, 0, -2.8], t: [18, 0, -6], y: -4, R: [80, -10, 0.8], W: [0, 4], g: 0.6, go: 5, a: [7, 1.7, 0, 0], b: [-3, -1.9, 0, 40] }],
  ]),
  /* a wheel with one spoke */
  artWheel: at4(
    [
      [1, { r: [-0.6, 0, -1.6], t: [6, 0, 36], y: 18, R: [70, 6, 0.72], W: [100, 40], g: 0.5, go: -4 }],
      [2, { r: [0.8, 0, -1.4], t: [10, 0, -22], y: -12, h: [6, 0], R: [34, 22, 1], L: [-138, -24, 0.86], W: [-50, 0], g: 0, ex: 1 }],
      [2.24, { r: [0.8, 0, -1.4], t: [10, 0, -22], y: -12, h: [6, 0], R: [34, 22, 1], L: [-138, -24, 0.86], W: [-50, 86], g: 0, ex: 1 }],
      [2.26, { r: [0.8, 0, -1.4], t: [10, 0, -22], y: -12, h: [6, 0], R: [34, 22, 1], L: [-138, -24, 0.86], W: [130, 86], g: 0, ex: 1 }],
      [2.5, { r: [0.8, 0, -1.4], t: [10, 0, -22], y: -12, h: [6, 0], R: [34, 22, 1], L: [-138, -24, 0.86], W: [130, 0], g: 0, ex: 1 }],
      [2.74, { r: [0.8, 0, -1.4], t: [10, 0, -22], y: -12, h: [6, 0], R: [34, 22, 1], L: [-138, -24, 0.86], W: [130, -86], g: 0, ex: 1 }],
      [2.76, { r: [0.8, 0, -1.4], t: [10, 0, -22], y: -12, h: [6, 0], R: [34, 22, 1], L: [-138, -24, 0.86], W: [-50, -86], g: 0, ex: 1 }],
      [3, { r: [0.8, 0, -1.4], t: [10, 0, -22], y: -12, h: [6, 0], R: [34, 22, 1], L: [-138, -24, 0.86], W: [-50, 0], g: 0, ex: 1 }],
    ],
    { cyc: 1, gait: 1 },
  ),
  /* and all that turning goes into one long cut */
  artWheelE: at4([
    [1, { r: [-1, 0, -2.6], t: [10, 0, 66], y: 34, R: [120, 6, 0.84], W: [150, 8], g: 0.8, go: -5, a: [-4.6, 2, 0, 6], b: [3, -1.7, 0, 0] }],
    [2, { r: [4.4, 0, -2.8], t: [18, -4, -10], y: -8, R: [16, -2, 1], L: [-130, 0, 0.9], W: [4, 0], g: 0, a: [-2.6, 2, 0, 50], b: [8.4, -1.7, 0, 0], ex: 1 }],
    [3, { r: [4.8, 0, -3], t: [18, -8, -68], y: -34, R: [-56, 2, 0.94], L: [-150, -6, 0.86], W: [-120, 6], g: 0, a: [-2.4, 2, 0, 56], b: [8.4, -1.7, 0, 0] }],
  ]),
  /* two steps' worth of run in one, and it goes */
  artHarp: at4([
    [0.5, { r: [-1.4, 0, -1.4], t: [-6, 0, 54], y: 40, R: [150, 14, 0.94], L: [0, 22, 1], W: [0, 9], g: 0, a: [-5, 2, 0, 0], b: [3, -1.5, 2, -10] }],
    [1, { r: [-2.2, 0, -1.6], t: [-20, 0, 70], y: 44, h: [0, 4], R: [146, 36, 1], L: [4, 28, 1], W: [0, 14], g: 0, a: [-5.2, 2, 0, 0], b: [4.8, -1.5, 5, -14] }],
    [2, { r: [4.6, 0, -2.4], t: [34, 0, -46], y: -24, R: [26, 12, 1], L: [-150, -20, 0.8], W: [0, 2], g: 0, a: [-2, 2, 0, 66], b: [9.4, -1.5, 0, 0], ex: 1 }],
    [3, { r: [5, 0, -3], t: [44, 0, -62], y: -30, R: [-24, -40, 0.94], L: [-150, -8, 0.8], W: [0, -40], g: 0, a: [-1, 2, 2, 72], b: [9.4, -1.5, 0, 0] }],
  ]),
  /* on the end of a rope, boots first */
  artReel: { d: 0.3, k: [
    [0, { r: [0, 0, -1], t: [10, 0, 0], R: [6, 16, 1], L: [-6, 12, 1], g: 0, a: [2, 1.4, 1, 20], b: [3, -1.4, 3, 0], al: 2, fl: -16, ex: 1 }],
    [1, { r: [0, 0, 0.4], t: [30, 0, 0], h: [0, 24], R: [5, 6, 1], L: [-5, 2, 0.94], g: 0, a: [2.6, 1, 0.4, -14], b: [2.2, -1, 1.4, -14], al: 5, fl: -62, ex: 1 }, 1],
  ] },
  /* in with both boots, out with the spear, over backward */
  artHarpL: at4([
    [1, { r: [0, 0, 0], t: [40, 0, 0], h: [0, 24], R: [5, 0, 0.9], L: [-5, 0, 0.8], W: [0, 10], g: 0, a: [3.6, 1.2, 4, 10], b: [3.4, -1.2, 5, 10], al: 7, fl: -70, ex: 1 }],
    [2, { r: [0, 0, 0], t: [16, 0, 0], h: [0, 34], R: [16, 10, 0.9], L: [-40, -10, 0.8], W: [0, 20], g: 0, a: [1.4, 1, 0, -14], b: [1.4, -1, 0, -14], al: 7, fl: -84, ex: 1 }],
    [2.6, { r: [0, 0, 0], t: [30, 0, 0], h: [0, 20], R: [40, 60, 1], L: [-60, 10, 0.8], W: [60, 60], g: 0, a: [2.6, 1.6, 5, 10], b: [3.4, -1.6, 6, 10], al: 13, fl: -190, ex: 1 }],
    [3, { r: [0, 0, -0.6], t: [20, 0, 30], R: [90, 10, 0.9], L: [-60, 0, 0.8], W: [100, 20], g: 0.3, a: [-1, 1.8, 3, 20], b: [3, -1.8, 3.6, 0], al: 5, fl: -320 }],
    [3.4, { r: [-1, 0, -4.4], t: [20, 0, 40], y: 26, R: [96, -30, 0.7], W: [20, 10], g: 1, go: 6, a: [-4.4, 2, 0, 16], b: [3.6, -1.7, 0, 0], fl: -360 }],
    [4, { fl: -360 }],
  ]),
  /* straight up, with everything */
  artSky: at4([
    [1, { r: [-0.6, 0, -5.8], t: [24, 0, 50], y: 26, h: [0, -20], R: [112, -40, 0.9], L: [-20, 30, 0.9], W: [70, 74], g: 0, a: [-4, 2.2, 0, 16], b: [3.4, -2, 0, 0] }],
    [2, { r: [0.6, 0, 1.2], t: [-22, 0, -14], y: -8, h: [0, -34], R: [10, 86, 1], L: [-110, -30, 0.84], W: [0, 88], g: 0, a: [-1.4, 1.8, 0, 66], b: [2, -1.7, 0, 60], al: 3, ex: 1 }],
    [3, { r: [0.4, 0, 0.6], t: [-24, 0, -18], y: -8, h: [0, -36], R: [0, 82, 1], L: [-110, -40, 0.8], W: [0, 88], g: 0, a: [-1.6, 1.9, 0, 20], b: [2, -1.8, 0, 10] }],
    [4, { r: [0, 0, 0], t: [-14, 0, 0], h: [0, -34], R: [40, -40, 0.8], L: [-60, -60, 0.8], g: 0, a: [-1.6, 1.9, 0, 0], b: [1.8, -1.8, 0, 0] }],
  ]),
  /* one hand up, waiting for it; then the hand comes down */
  artCall: { d: 1.7, k: [
    [0, { r: [0, 0, 0.3], t: [-12, 0, 6], h: [0, -34], R: [50, -40, 0.8], L: [-64, -70, 0.9], g: 0, a: [-1.4, 1.9, 0, 0], b: [1.4, -1.9, 0, 0] }],
    [0.14, { r: [0, 0, 0.4], t: [-12, 0, 10], h: [0, -30], R: [14, 80, 1], L: [-64, -70, 0.9], g: 0, a: [-1.4, 1.9, 0, 0], b: [1.4, -1.9, 0, 0] }],
    [0.26, { r: [0.4, 0, -0.6], t: [8, 0, -14], h: [0, -4], R: [6, 4, 1], L: [-70, -60, 0.9], g: 0, a: [-2, 1.9, 0, 10], b: [3, -1.9, 0, 0], ex: 1 }, 1],
    [0.8, { r: [0.4, 0, -0.6], t: [7, 0, -12], h: [0, -4], R: [6, 6, 1], L: [-70, -60, 0.9], g: 0, a: [-2, 1.9, 0, 10], b: [3, -1.9, 0, 0], ex: 4 }],
    [1, { r: [0, 0, -4.6], t: [26, 0, 0], h: [0, -26], R: [40, -40, 0.8], L: [-40, -40, 0.8], g: 0, a: [-2, 2.1, 0, 26], b: [3, -2, 0, 0] }],
  ] },
  /* down the middle, on top of the last one */
  artFall: at4([
    [1, { r: [0, 0, 1], t: [16, 0, 0], h: [0, 20], R: [10, 56, 0.86], W: [4, -84], g: 1, go: 5, a: [-3, 1.8, 6, 70], b: [2.4, -1.8, 8, 40], fl: 4, ex: 1 }],
    [2, { r: [1.6, 0, -6.8], t: [36, 0, 0], h: [0, 0], R: [10, -8, 0.9], W: [3, -78], g: 1, go: 6, a: [5, 2.6, 0, 0], b: [-3, -2.6, 0, 62], fl: 0.1, ex: 1 }],
    [3, { r: [1.6, 0, -7.2], t: [40, 0, 0], h: [0, -6], R: [10, -14, 0.88], W: [3, -78], g: 1, go: 6, a: [5, 2.6, 0, 0], b: [-3, -2.6, 0, 64], fl: 0.1, ex: 1 }],
    [3.6, { r: [0, 0, -3], t: [16, 0, 16], R: [60, -20, 0.7], W: [40, 40], g: 1, go: 5, a: [3, 2.2, 0, 0], b: [-3, -2, 0, 20], fl: 0 }],
  ]),
});
Object.assign(ICONS, {
  sheron: ['#M22.5 11.8 14 8.6v2H2v2.6h12v2z', 'M8.5 14v7.5M8.5 17.8h4.2l1.8 3.7', '#M7 1.6c2.6 0 4 1.7 4 4.6v3H8.4L8 6.4 3.6 5.2z'],
  swheel: ['M12 3.2a8.8 8.8 0 0 1 8.8 8.8M12 20.8A8.8 8.8 0 0 1 3.2 12', '#M22.6 8.4l-1.4 6-4.2-3.4zM1.4 15.6l1.4-6 4.2 3.4z', 'M5 19 19 5', '#M20.8 3.2l-.8 5-4.2-4.2z'],
  sharp: ['#M22 2.2l-1.8 7.4-2.6-1.4-2-2-1-2.4z', 'M16.4 7.6 10 14', 'M10 14c-4-1.6-7.4.6-5.8 3.2 1.4 2.4 5.6.4 4.2-1.8-1.6-2.4-6.4 1-5.4 6.6'],
  sfathom: ['#M6 1.4l1.7 5.8H7V13L6 15.6 5 13V7.2h-.7zM12 6.4l1.7 5.8H13V18l-1 2.6L11 18v-5.8h-.7zM18 1.4l1.7 5.8H19V13l-1 2.6-1-2.6V7.2h-.7z', 'M2.5 22.4c2.4-1.4 4.7-1.4 7 0 2.4-1.4 4.7-1.4 7 0 1.7-1 3.3-1.3 5-.8'],
});
Object.assign(MV, {
  heron: { an: 'artHeron', k: 'line', d: 2.5, rg: 132, wd: 20, kb: 230, po: 3.4, big: 1 },
  wheel1: { an: 'artWheel', k: 'line', ns: 1, d: 0.36, rg: 38, wd: 46, kb: 34, po: 0.7 },
  wheel2: { an: 'artWheelE', k: 'arc', d: 1.8, rg: 66, a: 230, kb: 300, po: 3, big: 1 },
  harp1: { an: 'artHarp', k: 'proj', d: 1.2, kb: 0, po: 1.4 },
  harp2: { an: 'artHarpL', k: 'line', d: 2.1, rg: 40, wd: 34, kb: 300, po: 3.4, big: 1, el: 'fist', hk: 'blunt' },
  fath1: { an: 'artSky', k: 'rain', ns: 1, d: 0.52, kb: 20, po: 0.8 },
  fath2: { an: 'artFall', k: 'circle', d: 4.6, rg: 92, kb: 240, lift: 210, po: 9, big: 1, tall: 60 },
});
ARTS.spear = [
  { nm: "Heron's Bill", art: 'heron', ic: 'sheron', cd: 5, far: 170, c: '#dff3ff', d: 'On one leg, quite still, and then a thrust nearly as long as a boat. Goes through everybody in the line.' },
  { nm: 'Turnstile', art: 'wheel', ic: 'swheel', cd: 8, far: 90, c: '#bfe6ff', d: 'Spin the shaft in front of you and walk. Shots go back where they came from and nothing gets past from ahead. Press again for the closing cut.' },
  { nm: 'Harpoon', art: 'harp', ic: 'sharp', cd: 9, far: 230, c: '#ffd9a0', d: 'A spear, a rope, and somebody who thought they were out of reach. You go to them, boots first.' },
  { nm: 'Thirty Fathoms', art: 'fathom', ic: 'sfathom', far: 220, c: '#bfe6ff', pose: 'guard', d: 'One goes up. Thirty come down.' },
];
ART.heron = function* (e, m, t, a) {
  const more = kn(e, 'spear.a1');
  for (let go = more ? 0 : 1; go < 2; go++) {
    const quick = more && go,
      B = blowOf(e, quick ? MV.skHeron : MV.heron);
    play(e, 'artHeron', quick ? 0.18 : 0.27, 0.44);
    Snd.play('hush');
    e.vx = e.vy = 0;
    for (let i = 0; i < 6; i++) {
      const q = rnd() * TAU;
      part(e.x + Math.cos(q) * 34, e.y + Math.sin(q) * 22, 14, { k: 1, vx: -Math.cos(q) * 120, vy: -Math.sin(q) * 80, c: m.c, l: 0.26, s: 1.2, gl: 1 });
    }
    yield quick ? 0.11 : 0.19;
    bestLine(e, B, 150) || reaim(e, 170);
    yield* land(e);
    Snd.swing('spear', 1);
    Snd.play('dash');
    const ca = Math.cos(e.aim),
      sa = Math.sin(e.aim);
    e.vx = ca * 300;
    e.vy = sa * 250;
    artHit(e, B);
    if (kn(e, 'spear.a2')) pinDown(e, B, 2.2, m.c);
    R.haz.push({ k: 'thrust', e, x: e.x, y: e.y, z: 0, dir: e.aim, rg: 142, wd: 26, t: 0, dur: 0.24, el: elOf(B) });
    VFX.add({ k: 'lines', x: e.x + ca * 60, y: e.y + sa * 50, z: 13, a: e.aim, id: e.mvN, dur: 0.24, c: '#fff' });
    // the air it went through closes again behind it, in rings
    for (let i = 1; i < 4; i++)
      VFX.add({
        k: 'do',
        x: e.x + ca * 38 * i,
        y: e.y + sa * 32 * i,
        z: 14,
        dur: 0.2 + i * 0.05,
        draw(g, X, Y, u) {
          g.strokeStyle = m.c;
          g.lineWidth = 2.4 * (1 - u);
          g.globalAlpha = 1 - u;
          g.beginPath();
          g.ellipse(X, Y, 3 + u * 5, 7 + u * 13, Math.atan2(sa * 0.8, ca), 0, TAU);
          g.stroke();
        },
      });
    VFX.dust(e.x + ca * 14, e.y + sa * 11, 7, 80);
    kick(e.aim, 7);
    if (!go) yield 0.15;
  }
  yield 0.2;
  a.soft = 1;
  yield 0.12;
  a.soft = 2;
  yield 0.12;
};
ART.wheel = function* (e, m, t, a) {
  const B1 = blowOf(e, MV.wheel1),
    B2 = blowOf(e, MV.wheel2),
    len = 1.35,
    round = kn(e, 'spear.b1'),
    owe = kn(e, 'spear.b2'),
    ahead = dir => round || Math.abs(angDiff(e.aim, dir + Math.PI)) < 1.5;
  play(e, 'artWheel', 0.14, 0.24, len + 0.3, 0.2);
  yield 0.12;
  let quiet = 0,
    owed = 0;
  const wheel = VFX.add({ k: 'do', x: e.x, y: e.y, z: 20, dur: 9, h: 0, q: 0, r: 25, on: 0, c: m.c, draw: drawWheel }),
    hub = on => {
      const mir = e.an ? e.an.mir : 1,
        th = e.an ? e.an.th : e.aim;
      Object.assign(wheel, { x: e.x + Math.cos(th) * 11 - Math.sin(th) * 6 * mir, y: e.y + Math.sin(th) * 8 + Math.cos(th) * 4 * mir + 0.5, h: th - 0.87 * mir, q: (((a.at - 0.14) / 0.2) % 1) * TAU, on });
    };
  // the shaft is everywhere at once, but only on this side
  a.on = (by, v, mv, dir, isShot) => {
    if (!ahead(dir)) return undefined;
    if (R.t > quiet) {
      quiet = R.t + 0.12;
      Snd.play(isShot ? 'clang' : 'block');
      VFX.block(v, dir, 1);
      gainBreath(isShot ? 5 : 3);
      if (owe && owed < 6) {
        owed++;
        R.moveNote = null;
        num(v.x, v.y, 44, 'Owed ' + owed, m.c);
        VFX.add({ k: 'pop', x: v.x, y: v.y, z: 14, r: 20 + owed * 4, dur: 0.18, c: m.c });
      }
    }
    if (isShot) return 'reflect';
    if (by.kind === 'foe' && !bulky(by)) {
      by.vx -= Math.cos(dir) * 120;
      by.vy -= Math.sin(dir) * 100;
    }
    return false;
  };
  let next = 0.04,
    snd = 0;
  try {
    yield* passing(len, (u, dt) => {
    hub(Math.min(1, u * 9));
    e.hotT = R.t;
    const s = e.kind === 'player' ? In.move() : null;
    if (s && s.m > 0.15) {
      moveIn(R.z, e, s.x * (round ? 106 : 72) * dt, s.y * (round ? 90 : 61) * dt, e.mode);
      e.mvA = R.t;
      if (!e.lock && s.m > 0.3) e.aim += clamp(angDiff(e.aim, Math.atan2(s.y, s.x)), -5 * dt, 5 * dt);
    }
    const f = foesIn(e, 90)[0];
    if (f) e.aim += clamp(angDiff(e.aim, angTo(e, f)), -4 * dt, 4 * dt);
    e.f = Math.cos(e.aim) >= -0.02 ? 1 : -1;
    if ((next -= dt) <= 0) {
      next += 0.12;
      artHit(e, B1);
    }
    if ((snd -= dt) <= 0) {
      snd += 0.1;
      Snd.swing('spear', 0);
      // a shaft that is on this side and on the other one as well
      if (round) VFX.add({ k: 'ring', x: e.x, y: e.y, z: 12, r: 34, dur: 0.2, c: m.c });
    }
    if (often(26, dt)) {
      const q = rnd() * TAU;
      part(e.x + Math.cos(e.aim) * 14 - Math.sin(e.aim) * Math.cos(q) * 24, e.y + Math.sin(e.aim) * 11 + Math.cos(e.aim) * Math.cos(q) * 18, 17 + Math.sin(q) * 18, { k: 1, vz: Math.cos(q) * 130, vx: Math.sin(e.aim) * Math.sin(q) * 130, vy: -Math.cos(e.aim) * Math.sin(q) * 90, c: rnd() < 0.5 ? '#fff' : m.c, l: 0.16, s: 1.2, gl: 1 });
    }
    return !(u > 0.14 && pressed());
    });
  } finally {
    wheel.dur = 0;
  }
  for (const b of ['light', 'heavy', 's1', 's2', 's3']) In.eat(b);
  a.on = null;
  reaim(e, 110);
  play(e, 'artWheelE', 0.13, 0.4);
  e.mv = B2;
  yield 0.09;
  Snd.swing('spear', 1);
  e.vx = Math.cos(e.aim) * 210;
  e.vy = Math.sin(e.aim) * 175;
  yield* land(e);
  const B3 = owed ? Object.assign({}, B2, { d: B2.d * (1 + 0.22 * owed), rg: B2.rg * (1 + 0.08 * owed), po: (B2.po || 1) * (1 + 0.1 * owed) }) : B2;
  if (owed) {
    slash(e, B3, e.aim);
    shake(2 + owed);
  }
  if (artHit(e, B3)) Snd.play('big');
  VFX.dust(e.x, e.y, 8, 120);
  kick(e.aim, 6);
  yield 0.2;
  a.soft = 1;
  yield 0.12;
  a.soft = 2;
  yield 0.1;
};
ART.harp = function* (e, m, t, a) {
  const rope = kn(e, 'spear.c1'),
    along = kn(e, 'spear.c2'),
    B1 = blowOf(e, MV.harp1),
    B2 = blowOf(e, along ? MV.skHarp2 : MV.harp2);
  play(e, 'artHarp', 0.26, 0.5);
  yield 0.17;
  t = reaim(e, rope ? 330 : 230) || t;
  yield 0.08;
  Snd.swing('spear', 1);
  Snd.play('links');
  a.bare = 1;
  const ca = Math.cos(e.aim),
    sa = Math.sin(e.aim),
    sp = 640,
    x0 = e.x,
    y0 = e.y;
  let x = e.x + ca * 16,
    y = e.y + sa * 13,
    v = null,
    end = 0,
    far = 0;
  const line = VFX.add({
    k: 'do',
    x: e.x,
    y: e.y,
    z: 15,
    dur: 9,
    tx: x,
    ty: y,
    slack: 1,
    spear: 1,
    draw(g, X, Y, u, o) {
      const bx = X + o.tx - o.x,
        by = Y + o.ty - o.y;
      for (const [col, w] of [['#1b1330', 2.6], ['#e0c89a', 1.2]]) {
        g.strokeStyle = col;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(X, Y);
        for (let i = 1; i <= 14; i++) g.lineTo(lerp(X, bx, i / 14), lerp(Y, by, i / 14) + Math.sin((i / 14) * 11 + R.t * 30) * 5 * o.slack * Math.sin((i / 14) * Math.PI));
        g.stroke();
      }
      if (o.spear) pike(g, bx + ca * 8, by + sa * 6.6, ca, sa * 0.85, 0.8);
    },
  });
  try {
    // out
    yield* passing(rope ? 0.51 : 0.34, (u, dt) => {
      const d = sp * dt;
      for (let i = 0; i < 3 && !v && !end; i++) {
        x += (ca * d) / 3;
        y += (sa * d * 0.85) / 3;
        far += d / 3;
        if (solid(R.z, x, y, 'swim')) end = 1;
        for (const w of R.ents)
          if (hostile(e, w) && w.kind !== 'thing' && !w.dead && w.z < 40 && hypot(w.x - x, (w.y - y) * 1.2) < w.rad + 9) {
            v = w;
            break;
          }
      }
      line.x = e.x;
      line.y = e.y;
      line.tx = x;
      line.ty = y;
      if (often(40, dt)) part(x, y, 15, { c: m.c, l: 0.24, s: 1.4, gl: 1 });
      return !(v || end || far > (rope ? 322 : 214));
    });
    if (!v && !end) {
      // nobody home: hand over hand it comes back
      Snd.play('reel');
      yield* passing(0.24, u => {
        line.tx = lerp(x, e.x, u);
        line.ty = lerp(y, e.y, u);
      });
      a.bare = 0;
      a.soft = 1;
      yield 0.12;
      return;
    }
    line.slack = 0;
    if (v) {
      if (strike(e, v, B1, x0, y0) && e.kind === 'player') onPlayerHit(B1, 1);
      if (!v.dead && v.kind !== 'boss') addFx(v, 'root', 0.7);
    } else {
      Snd.play('stone');
      VFX.dust(x, y, 5, 50);
      shake(2);
    }
    yield 0.07;
    // and after it
    a.thru = a.gho = a.fly = 1;
    e.inv = Math.max(e.inv, 0.34);
    play(e, 'artReel', 0.12);
    Snd.play('dash');
    Snd.play('reel');
    VFX.dust(e.x, e.y, 8, 90);
    const tx = () => (v && !v.gone ? v.x : x),
      ty = () => (v && !v.gone ? v.y : y),
      d0 = hypot(tx() - e.x, ty() - e.y),
      T_ = clamp(d0 / 560, 0.12, rope ? 0.52 : 0.34);
    yield* passing(T_, (u, dt) => {
      const dx = tx() - e.x,
        dy = ty() - e.y,
        l = hypot(dx, dy) || 1,
        go = Math.min(l - 15, 640 * dt);
      e.aim = Math.atan2(dy, dx);
      e.f = dx >= 0 ? 1 : -1;
      if (go > 0) moveIn(R.z, e, (dx / l) * go, (dy / l) * go, 'swim');
      e.z = 6 + Math.sin(Math.PI * u) * 9;
      line.x = e.x;
      line.y = e.y;
      line.z = 15 + e.z;
      line.tx = tx();
      line.ty = ty() + e.z - (v ? v.z : 0);
      if (often(50, dt)) part(e.x, e.y, e.z + rnd.r(4, 20), { k: 1, vx: -dx * 0.8, vy: -dy * 0.8, c: '#fff', l: 0.16, s: 1, gl: 1 });
      return l > 18;
    });
    line.dur = 0;
    a.bare = 0;
    a.gho = 0;
    e.z = 0;
    play(e, 'artHarpL', 0.05, 0.42);
    e.mv = null;
    yield* land(e);
    if (v || end) {
      artHit(e, B2);
      VFX.add({ k: 'pop', x: e.x + Math.cos(e.aim) * 18, y: e.y + Math.sin(e.aim) * 14, z: 14, r: 34, dur: 0.22, c: m.c });
      kick(e.aim, 8);
      Snd.play('thud');
    }
    if (along) {
      // up they go, and so do you
      e.vz = 266;
      e.z = Math.max(e.z, 1);
      e.air2 = 0;
      e.jumps = 1;
      a.fly = a.thru = 0;
      bring(e, 54);
      ringFx(e.x, e.y, 40, m.c);
      Snd.play('jump2');
      yield 0.14;
      a.soft = 1;
      yield 0.12;
      return;
    }
    // the kick carries you back out again
    const a0 = e.aim;
    yield* passing(0.2, (u, dt) => {
      moveIn(R.z, e, -Math.cos(a0) * 150 * dt, -Math.sin(a0) * 120 * dt, 'swim');
    });
    a.fly = 0;
    a.thru = 0;
    Snd.play('land');
    VFX.dust(e.x, e.y, 5, 50);
    a.soft = 1;
    yield 0.12;
    a.soft = 2;
    yield 0.1;
  } finally {
    line.dur = 0;
    if (solid(R.z, e.x, e.y, e.mode)) {
      const s = freeSpot(R.z, e.x, e.y);
      e.x = s.x;
      e.y = s.y;
    }
  }
};
ART.fathom = function* (e, m, t, a) {
  const B1 = blowOf(e, MV.fath1),
    B2 = blowOf(e, MV.fath2),
    q = t && dist(e, t) < 210 ? { x: t.x, y: t.y } : { x: e.x + Math.cos(e.aim) * 90, y: e.y + Math.sin(e.aim) * 72 },
    rad = 118,
    stay = kn(e, 'spear.u') ? [] : null;
  ultOn(e, a, '#0c2340', 0.5);
  /** One coming down on a spot, and standing there for a while. */
  const fall = (x, y, big) => {
    const sl = rnd.r(-0.13, 0.13);
    VFX.add({
      k: 'do',
      x,
      y,
      dur: 0.22,
      draw(g, X, Y, u) {
        const h = (1 - u) * 240,
          c = Math.sin(sl),
          s = Math.cos(sl);
        VFX.lens(g, X - c * (h + 90), Y - s * (h + 90), X - c * h, Y - s * h, big ? 13 : 6, m.c, 0.55, 0.9);
        pike(g, X - c * h, Y - s * h, c, s, big ? 1.5 : 0.8);
      },
    });
    later(0.21, () => {
      const s = VFX.add({
        k: 'do',
        x,
        y,
        dur: big ? 0.6 : stay ? 12 : rnd.r(0.8, 1.5),
        draw(g, X, Y, u) {
          g.globalAlpha = u > 0.8 ? (1 - u) * 5 : 1;
          const w = sl + Math.sin(u * 90) * 0.05 * Math.max(0, 0.3 - u);
          pike(g, X + Math.sin(w) * 5, Y + 4, Math.sin(w), Math.cos(w), 0.8);
        },
      });
      if (stay && !big) stay.push(s);
    });
  };
  try {
    play(e, 'artSky', 0.26, 0.6);
    yield 0.24;
    Snd.swing('spear', 1);
    Snd.play('whistle');
    a.bare = 1;
    VFX.dust(e.x, e.y, 10, 120);
    VFX.add({
      k: 'do',
      x: e.x,
      y: e.y,
      z: 40,
      dur: 0.4,
      draw(g, X, Y, u) {
        const h = u * 420;
        VFX.lens(g, X, Y + 40 - u * 30, X, Y - h, 6 * (1 - u), m.c, 0.8, 0.8);
        pike(g, X, Y - h, 0, -1, 0.9);
      },
    });
    kick(-Math.PI / 2, 6);
    R.focus = { x: (e.x + q.x) / 2, y: (e.y + q.y) / 2 - 10, art: 1 };
    yield 0.34;
    // nothing, for exactly long enough
    play(e, 'artCall', 2.1);
    yield 0.36;
    Snd.play('bell');
    ringFx(q.x, q.y, rad, m.c);
    for (let i = 0; i < 30; i++) {
      const an = i * 2.39996,
        d = Math.sqrt((i + 0.5) / 30) * rad,
        near = i % 3 === 0 ? foesIn({ team: e.team, kind: e.kind, x: q.x, y: q.y, rad: 0 }, rad)[(i / 3) % 6 | 0] : null,
        x = near ? near.x + rnd.r(-4, 4) : q.x + Math.cos(an) * d,
        y = near ? near.y + rnd.r(-3, 3) : q.y + Math.sin(an) * d * 0.78;
      fall(x, y, 0);
      R.haz.push({ k: 'blast', own: e, m: Object.assign({}, B1, { el: 'steel', leave: (o, X, Y) => VFX.dust(X, Y, 3, 40) }), quiet: i % 3, x, y, t: 0, dur: 0.3, delay: 0.21, rad: 21, el: EL.steel });
      if (i % 2) Snd.swing('spear', 0);
      if (i % 4 === 0) {
        Snd.play('thud');
        shake(2.5);
      }
      yield Math.max(0.025, 0.066 - i * 0.0014);
    }
    // and the thirty-first has somebody on it
    a.fly = 1;
    const x0 = e.x,
      y0 = e.y,
      s = freeSpot(R.z, q.x, q.y);
    e.aim = Math.atan2(q.y - e.y, q.x - e.x);
    e.f = Math.cos(e.aim) >= 0 ? 1 : -1;
    Snd.play('jump2');
    VFX.dust(e.x, e.y, 9, 110);
    a.bare = 0;
    a.gho = 1;
    play(e, 'artFall', 0.5, 0.6);
    yield* passing(0.44, u => {
      const k = u * u * (3 - 2 * u);
      e.x = lerp(x0, s.x, k);
      e.y = lerp(y0, s.y, k);
      e.z = u < 0.62 ? Math.sin((u / 0.62) * Math.PI * 0.5) * 130 : 130 * (1 - Math.pow((u - 0.62) / 0.38, 2)) + 0.1;
    });
    e.z = e.vz = 0;
    a.fly = 0;
    a.gho = 0;
    e.mv = null;
    a.at = 0.5;
    R.impact = 0.12;
    R.dusk.d = R.dusk.t + 0.3;
    flash(0.6, m.c);
    shake(14);
    hitstop(0.1);
    kick(Math.PI / 2, 12);
    Snd.play('big');
    Snd.play('stone');
    artHit(e, B2);
    quake(e.x, e.y, 60, m.c, 10);
    for (let i = 1; i < 4; i++) ringFx(e.x, e.y, 34 + i * 30, i % 2 ? '#fff' : m.c);
    for (let i = 0; i < 7; i++) {
      const w = (i / 7) * TAU;
      later(i * 0.012, () => teeth(s.x + Math.cos(w) * 46, s.y + Math.sin(w) * 34, 8, 0.6));
    }
    if (stay) burstSpears(e, stay, blowOf(e, MV.skStay), m.c);
    yield 0.34;
    a.soft = 1;
    yield 0.2;
    a.soft = 2;
    yield 0.14;
  } finally {
    ultOver(e);
  }
};
