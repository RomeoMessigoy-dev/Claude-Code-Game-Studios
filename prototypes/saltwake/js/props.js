/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake street furniture: everything that stands about in a town, in art pixels, two to a world unit.
   THING[k] says how a thing looks (art), what of it blocks the way (r, or hw and dep), how it glows, and what moves on it (over). */
'use strict';
const THING = (() => {
  const { F, dim, glow, shape, wire, clad, icon, lantern, awning } = ARCH;
  const th = (key, w, up, down, draw) =>
    pic('th|' + key, w, up, down, B => {
      B.g.scale(0.5, 0.5);
      B.g.imageSmoothingEnabled = false;
      draw(B.g);
    });
  const oval = (g, c, x, y, rx, ry = rx, a = 0) => {
    g.fillStyle = typeof c === 'number' ? css(c) : c;
    g.beginPath();
    g.ellipse(x, y, rx, ry, a, 0, TAU);
    g.fill();
  };

  /* ---------- small shapes that many things share ---------- */
  /** An upright round body: light on the left, shade on the right. */
  function cyl(g, x, y, w, h, c, ry = 4) {
    c = rgb(c);
    const L = x - w / 2;
    F(g, c, L, y - h, w, h);
    oval(g, c, x, y, w / 2, ry);
    glow(g, 0.2, L + 2, y - h, Math.max(2, w * 0.16), h);
    dim(g, 0.2, x + w * 0.2, y - h, w * 0.3, h + 1);
    dim(g, 0.2, x + w * 0.36, y - h, w * 0.14, h + 1);
  }
  function barrel(g, x, y, w = 26, h = 32, c = 0x9a6a3e, open) {
    c = rgb(c);
    const L = x - w / 2;
    for (let j = 0; j < h; j++) {
      const b = Math.sin((j / h) * Math.PI) * 3;
      F(g, shade(c, -0.1), L - b, y - h + j, w + b * 2, 1);
      F(g, c, L - b + 3, y - h + j, w * 0.62, 1);
      F(g, shade(c, 0.2), L - b + 5, y - h + j, w * 0.2, 1);
      F(g, shade(c, -0.3), L + w + b - 5, y - h + j, 5, 1);
    }
    for (let i = 1; i < 4; i++) dim(g, 0.22, L + (i * w) / 4, y - h + 3, 1, h - 4);
    for (const q of [0.14, 0.78]) {
      const b = Math.sin(q * Math.PI) * 3;
      F(g, 0x4a4656, L - b - 1, y - h + h * q, w + b * 2 + 2, 4);
      F(g, 0x8a8698, L - b, y - h + h * q, w * 0.7, 1);
    }
    oval(g, shade(c, -0.45), x, y - h, w / 2, 4.5);
    oval(g, open === undefined ? shade(c, 0.12) : open, x, y - h, w / 2 - 3, 3);
  }
  function crate(g, x, y, w = 30, h = 26, c = 0xb08250, t = 9) {
    c = rgb(c);
    const L = x - w / 2;
    F(g, shade(c, 0.2), L, y - h - t, w, t);
    for (let i = 1; i < 4; i++) dim(g, 0.2, L + (i * w) / 4, y - h - t, 1, t);
    clad(g, 'plank', c, L, y - h, w, h);
    F(g, shade(c, -0.24), L, y - h, 4, h);
    F(g, shade(c, -0.24), L + w - 4, y - h, 4, h);
    F(g, shade(c, 0.12), L, y - h, w, 3);
    F(g, shade(c, -0.3), L, y - 4, w, 4);
    wire(g, shade(c, -0.34), 4, L + 5, y - 5, L + w - 5, y - h + 5);
    wire(g, shade(c, -0.06), 2, L + 5, y - 6, L + w - 5, y - h + 4);
    dim(g, 0.12, L + w * 0.7, y - h, w * 0.3, h);
  }
  function sack(g, x, y, w = 24, h = 22, c = 0xcdb68a, top) {
    c = rgb(c);
    oval(g, shade(c, -0.24), x, y - h * 0.42, w / 2, h * 0.46);
    oval(g, c, x - 1, y - h * 0.46, w / 2 - 2, h * 0.42);
    oval(g, shade(c, 0.2), x - w * 0.16, y - h * 0.6, w * 0.2, h * 0.2);
    if (top !== undefined) {
      oval(g, shade(c, -0.4), x, y - h * 0.82, w * 0.36, 4);
      oval(g, top, x, y - h * 0.86, w * 0.3, 4);
    } else {
      F(g, shade(c, -0.1), x - 4, y - h - 2, 8, 8);
      F(g, 0x6b4a33, x - 4, y - h + 3, 8, 2);
    }
  }
  const post = (g, x, y, h, c = 0x7a5436, w = 6) => {
    F(g, shade(rgb(c), -0.24), x - w / 2, y - h, w, h);
    F(g, c, x - w / 2, y - h, w - 2, h);
    F(g, shade(rgb(c), 0.24), x - w / 2, y - h, 1, h);
  };
  /** A clump of leaves with light on its shoulder. */
  function bush(g, x, y, rx, ry, c, r, dots) {
    c = rgb(c);
    oval(g, shade(c, -0.36), x, y, rx, ry);
    oval(g, shade(c, -0.12), x - 1, y - ry * 0.1, rx * 0.94, ry * 0.88);
    oval(g, c, x - rx * 0.12, y - ry * 0.24, rx * 0.8, ry * 0.68);
    oval(g, shade(c, 0.14), x - rx * 0.24, y - ry * 0.42, rx * 0.5, ry * 0.4);
    for (let i = 0; i < rx * ry * 0.2; i++) {
      const a = r() * TAU,
        d = Math.sqrt(r()),
        px = x + Math.cos(a) * d * rx,
        py = y + Math.sin(a) * d * ry,
        u = -(Math.cos(a) * 0.5 + Math.sin(a)) * d;
      F(g, shade(c, u > 0.2 ? r.pick([0.1, 0.24, 0.3]) : r.pick([-0.3, -0.16, -0.04])), px, py, r.i(2, 4), 2);
    }
    if (dots) for (let i = 0; i < rx * 0.7; i++) F(g, r.pick(dots), x + r.r(-0.8, 0.8) * rx, y + r.r(-0.8, 0.6) * ry, 3, 3);
  }
  /** Heaps of goods for stalls and shelves. */
  const GOODS = {
    fish(g, x, y, w, r) {
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < w - 12; i += 11) {
          const c = r.pick([0x8fb8d0, 0xd8a8a0, 0x9ad0c4, 0xb8c4d4]);
          oval(g, shade(c, -0.3), x + i + 7 + j * 4, y - 3 - j * 5, 6, 3);
          oval(g, c, x + i + 7 + j * 4, y - 4 - j * 5, 5, 2);
          F(g, c, x + i + j * 4, y - 6 - j * 5, 3, 5);
          F(g, 0x1b1330, x + i + 10 + j * 4, y - 5 - j * 5, 1, 1);
        }
    },
    fruit(g, x, y, w, r) {
      const cs = [0xd9402f, 0xf2a541, 0x9ac04a, 0xf2d04e];
      let k = 0;
      for (let i = 0; i < w; i += w / 3) {
        const c = cs[(k++ + r.i(0, 1)) % 4];
        for (const [a, b] of [[4, 0], [10, 0], [16, 0], [7, -5], [13, -5], [10, -10]]) {
          if (a > w / 3 - 1) continue;
          oval(g, shade(c, -0.3), x + i + a, y - 3 + b, 4, 4);
          oval(g, c, x + i + a, y - 4 + b, 3, 3);
          F(g, shade(c, 0.5), x + i + a - 2, y - 6 + b, 1, 1);
        }
      }
    },
    cloth(g, x, y, w, r) {
      for (let i = 0; i < w - 4; i += 9) {
        const c = r.pick([0xc0304a, 0x2f7f80, 0xe9a13a, 0x7a5fa0, 0xf3ead6, 0x5a8a4a]),
          h = r.i(9, 15);
        F(g, shade(c, -0.24), x + i, y - h, 8, h);
        F(g, c, x + i, y - h, 6, h);
        oval(g, shade(c, 0.24), x + i + 4, y - h, 4, 2);
      }
    },
    pots(g, x, y, w, r) {
      for (let i = 4; i < w - 6; i += 13) {
        const c = r.pick([0xb5653a, 0x3f7f8a, 0xd8c4a0, 0x8a5a9a]);
        oval(g, shade(c, -0.2), x + i + 2, y - 6, 6, 6);
        oval(g, c, x + i + 1, y - 7, 4, 4);
        F(g, shade(c, -0.1), x + i - 1, y - 15, 6, 4);
        F(g, shade(c, 0.3), x + i - 2, y - 16, 8, 2);
      }
    },
    bread(g, x, y, w, r) {
      for (let i = 0; i < w - 12; i += 14) {
        oval(g, 0x8a4a20, x + i + 7, y - 4, 7, 5);
        oval(g, 0xd9903f, x + i + 7, y - 5, 6, 4);
        for (const q of [3, 7, 11]) F(g, 0xf6cf86, x + i + q, y - 8, 1, 5);
      }
    },
    arms(g, x, y, w, r) {
      for (let i = 3; i < w - 8; i += 12) {
        const k = r.i(0, 2);
        if (k) (F(g, 0xb8c4d4, x + i, y - 20, 3, 16), F(g, 0xf4f8ff, x + i, y - 20, 1, 16), F(g, 0xc9a24a, x + i - 3, y - 5, 9, 2), F(g, 0x5a3b28, x + i, y - 3, 3, 4));
        else (oval(g, 0x5a3b28, x + i + 2, y - 7, 7, 7), oval(g, 0xa8683a, x + i + 2, y - 7, 5, 5), oval(g, 0xf2c14e, x + i + 2, y - 7, 2, 2));
      }
    },
    odds(g, x, y, w, r) {
      for (let i = 2; i < w - 8; i += 11) {
        const k = r.i(0, 3),
          c = r.pick([0xf2c14e, 0xc0304a, 0x7fd8e0, 0xb07ad9]);
        if (k === 0) (oval(g, shade(c, -0.3), x + i + 4, y - 5, 5, 5), oval(g, c, x + i + 4, y - 6, 4, 4), F(g, 0xffffff, x + i + 2, y - 8, 2, 2));
        else if (k === 1) (F(g, 0x4a7a5a, x + i + 2, y - 10, 6, 10), F(g, 0x8ad0a0, x + i + 2, y - 10, 2, 10), F(g, 0x4a7a5a, x + i + 4, y - 14, 2, 4));
        else if (k === 2) (F(g, shade(c, -0.4), x + i, y - 9, 10, 9), F(g, c, x + i, y - 9, 10, 4), F(g, 0xf2c14e, x + i + 4, y - 6, 2, 3));
        else (F(g, 0x5a3b28, x + i, y - 6, 9, 6), F(g, c, x + i + 1, y - 8, 7, 3));
      }
    },
    rolls(g, x, y, w, r) {
      for (let i = 2; i < w - 6; i += 8) (oval(g, 0xb8a888, x + i + 3, y - 4, 4, 4), oval(g, 0xf4ecd8, x + i + 3, y - 4, 3, 3), oval(g, 0xb8a888, x + i + 3, y - 4, 1, 1));
      for (let i = 6; i < w - 10; i += 8) (oval(g, 0xb8a888, x + i + 3, y - 10, 4, 4), oval(g, 0xf4ecd8, x + i + 3, y - 10, 3, 3));
    },
  };
  /** Seeded so that the same thing always looks the same. */
  const R_ = k => RNG(strHash(String(k)));

  /* ---------- lamps, one kind to an island ---------- */
  const LAMPS = {
    brinehook(g, S) {
      post(g, 0, 0, 74, 0x6b4a33, 7);
      F(g, 0x4a3226, 0, -74, 20, 4);
      wire(g, 0x4a3226, 3, 2, -58, 14, -71);
      lantern(g, S, 16, -64);
    },
    thistledown(g, S) {
      post(g, 0, 0, 62, 0x9a7448, 7);
      for (let i = 0; i < 3; i++) wire(g, 0xd9b45a, 2, -4, -30 - i * 3, 4, -28 - i * 3);
      lantern(g, S, 0, -76);
      bush(g, 0, -4, 12, 7, 0x6f9a48, R_('tl'), [0xb07ad9, 0xfaf4e6]);
    },
    tombola(g, S) {
      for (let y = -78; y < 0; y += 12) (F(g, 0xc0304a, -4, y, 8, 6), F(g, 0xf6ead0, -4, y + 6, 8, 6));
      dim(g, 0.2, 2, -78, 2, 78);
      oval(g, 0xb87a1c, 0, -84, 9, 9);
      oval(g, 0xffe08a, 0, -85, 7, 7);
      oval(g, 0xfffbe0, -2, -87, 3, 3);
      S.lamps.push(0, 42);
    },
    lanternfen(g, S) {
      wire(g, 0xcdbf9a, 7, 0, 0, -2, -30, 3, -56);
      wire(g, 0xf0e6c8, 2, -2, 0, -4, -30, 1, -56);
      ARCH.cap(g, S, 3, -50, 20, 26, 0x5fb0a0, R_('lf'), 4);
    },
    cinderquay(g, S) {
      post(g, 0, 0, 70, 0x4a4656, 8);
      for (const y of [-66, -36, -8]) F(g, 0x8a8698, -5, y, 10, 3);
      F(g, 0x2a2434, -11, -88, 22, 18);
      F(g, 0xff8a3c, -8, -85, 16, 12);
      F(g, 0xffe08a, -4, -83, 7, 9);
      for (const x of [-8, -1, 6]) F(g, 0x2a2434, x, -86, 2, 14);
      F(g, 0x4a4656, -13, -92, 26, 5);
      S.lamps.push(0, 39);
    },
    orchardback(g, S) {
      post(g, 0, 0, 60, 0x8a5a34, 7);
      wire(g, 0x8a5a34, 4, 0, -56, 12, -66, 20, -62);
      F(g, 0x5a3b28, 19, -62, 2, 6);
      oval(g, 0x9a2f20, 20, -48, 9, 9);
      oval(g, 0xf27a3a, 19, -49, 7, 7);
      oval(g, 0xffe08a, 18, -50, 4, 4);
      F(g, 0x5a9a48, 20, -60, 6, 3);
      S.lamps.push(10, 24);
    },
    vireglass(g, S) {
      cyl(g, 0, 0, 16, 6, 0xe8c9a0, 4);
      cyl(g, 0, -4, 6, 62, 0xf3dfb8, 2);
      F(g, 0xd97aa6, -5, -40, 10, 3);
      oval(g, 0xc07a9a, 0, -76, 11, 11);
      oval(g, 0xf8d0e2, 0, -77, 9, 9);
      oval(g, 0xffffff, -3, -80, 4, 4);
      S.lamps.push(0, 38);
    },
    hollowpine(g, S) {
      post(g, 0, 0, 58, 0x5a3b28, 8);
      F(g, 0x3a4a6a, -11, -80, 22, 22);
      F(g, 0xffd98a, -8, -76, 16, 15);
      F(g, 0xfffbe0, -3, -73, 6, 9);
      F(g, 0x3a4a6a, -1, -78, 2, 18);
      shape(g, 0x4a5f88, [-15, -79, 0, -93, 15, -79]);
      F(g, 0xf4f8fd, -14, -82, 28, 4);
      F(g, 0xf4f8fd, -7, -90, 14, 8);
      oval(g, 0xf4f8fd, 0, 0, 12, 5);
      S.lamps.push(0, 34);
    },
    paperwick(g, S) {
      F(g, 0x26315a, -8, -8, 16, 8);
      F(g, 0x4a5a8a, -8, -8, 16, 2);
      cyl(g, 0, -6, 7, 62, 0x26315a, 2);
      F(g, 0xf2c14e, -5, -30, 10, 3);
      F(g, 0x26315a, -14, -70, 28, 3);
      shape(g, 0x26315a, [-10, -86, 10, -86, 7, -68, -7, -68]);
      shape(g, 0xffe9a0, [-7, -84, 7, -84, 5, -70, -5, -70]);
      F(g, 0xfffbe0, -3, -82, 3, 10);
      shape(g, 0x26315a, [-13, -86, 0, -97, 13, -86]);
      F(g, 0xf2c14e, -1, -102, 2, 6);
      S.lamps.push(0, 39);
    },
    kettledrum(g, S) {
      wire(g, 0x6b4a33, 5, -12, 0, 2, -60);
      wire(g, 0x7a5436, 5, 12, 0, -2, -60);
      wire(g, 0x5a3b28, 5, 0, 2, 0, -58);
      F(g, 0xb5413a, -7, -46, 14, 6);
      shape(g, 0x3a3444, [-14, -70, 14, -70, 9, -56, -9, -56]);
      F(g, 0x8a8698, -14, -71, 28, 2);
      S.lamps.push(0, 38);
    },
    gloamharbour(g, S) {
      post(g, 0, 0, 78, 0x2a2348, 6);
      wire(g, 0x2a2348, 4, 0, -76, 10, -82, 18, -78);
      F(g, 0x1b1330, 17, -78, 2, 6);
      oval(g, 0x7a1f2c, 18, -60, 11, 13);
      oval(g, 0xe0444a, 17, -61, 9, 11);
      oval(g, 0xff9a7a, 15, -63, 5, 7);
      for (const y of [-68, -61, -54]) dim(g, 0.24, 8, y, 20, 1);
      F(g, 0xf2c14e, 12, -74, 12, 3);
      F(g, 0xf2c14e, 13, -48, 10, 3);
      F(g, 0xf2c14e, 17, -45, 2, 9);
      S.lamps.push(9, 30);
    },
    toll(g, S) {
      cyl(g, 0, 0, 20, 8, 0x8fa8a0, 5);
      cyl(g, 0, -7, 9, 52, 0xc9d6c0, 3);
      oval(g, 0x7d6327, 0, -62, 12, 5);
      oval(g, 0xf2dc8a, 0, -64, 10, 3);
      shape(g, 0x3fb8b0, [-6, -64, 0, -88, 6, -64]);
      shape(g, 0xc9fff4, [-3, -64, 0, -80, 3, -64]);
      S.lamps.push(0, 37);
    },
  };
  const lampArt = v => {
    const S = { lamps: [], panes: [], smoke: [] },
      s = th('lamp|' + v, 44, 54, 6, g => (LAMPS[v] || LAMPS.brinehook)(g, S));
    if (!s.lamps) s.lamps = S.lamps;
    return s;
  };

  /* ---------- things that move ---------- */
  /** Cloth on a line or a pole, cut into strips that follow one another. */
  function flutter(g, x, y, w, h, c, now, amp = 1.4, k = 0) {
    const n = Math.max(3, Math.round(w / 2)),
      s = w / n;
    for (let i = 0; i < n; i++) {
      const q = Math.sin(now * 5.4 - i * 0.62 + k) * amp * (i / n);
      g.fillStyle = Math.cos(now * 5.4 - i * 0.62 + k) > 0.2 ? c[1] : c[0];
      g.fillRect(x + i * s, y + q, s + 0.5, h);
    }
  }
  const flagOf = id => {
    const o = G && G.isl[id] ? G.isl[id].own : 'free';
    return {
      free: ['#2a6f70', '#3f9a96', 'anchor'],
      ledger: ['#1f2a4f', '#33427a', 'scroll'],
      pirate: ['#1f1a28', '#3a3348', 'skull'],
      choir: ['#b08a2c', '#e0bc50', 'bell'],
      rival: ['#a83a9a', '#e06ad0', 'star'],
      player: G ? [css(shade(rgb(G.flag.c), -0.2)), css(shade(rgb(G.flag.c), 0.14)), null] : ['#333', '#555', null],
      none: ['#4a4458', '#6b6478', null],
    }[o];
  };

  const T_ = {
    /* ----- everywhere ----- */
    lamp2: { r: 4, light: 62, art: q => lampArt(q.v) },
    bench: {
      hw: 16,
      dep: 7,
      art: q =>
        th('bench|' + (q.c || ''), 38, 22, 3, g => {
          const c = rgb(q.c || 0x9a6a3e);
          for (const x of [-27, 21]) F(g, 0x3a2c30, x, -12, 6, 12);
          clad(g, 'plank', shade(c, -0.1), -32, -32, 64, 10);
          F(g, shade(c, 0.2), -32, -32, 64, 1);
          for (const x of [-26, 22]) F(g, 0x3a2c30, x, -24, 4, 10);
          clad(g, 'plank', c, -34, -17, 68, 9);
          F(g, shade(c, 0.3), -34, -17, 68, 2);
          F(g, shade(c, -0.4), -34, -9, 68, 2);
        }),
    },
    planter: {
      hw: 11,
      dep: 8,
      art: q =>
        th('planter|' + (q.v || 0) + '|' + (q.c || ''), 28, 24, 3, g => {
          const r = R_('pl' + q.v);
          bush(g, 0, -26, 22, 13, 0x5a8a48, r, [[0xe4728a, 0xffe08a], [0xfaf4e6, 0xb07ad9], [0xf2a541, 0xd9402f], [0x7fd8e0, 0xf3a6b8]][(q.v | 0) % 4]);
          clad(g, 'plank', q.c || 0x8a5a34, -20, -18, 40, 18);
          F(g, shade(rgb(q.c || 0x8a5a34), 0.2), -21, -19, 42, 3);
          dim(g, 0.2, 12, -18, 8, 18);
        }),
    },
    barrels: {
      hw: 15,
      dep: 12,
      art: () =>
        th('barrels', 38, 38, 4, g => {
          barrel(g, -10, -14, 26, 32);
          barrel(g, 14, -12, 26, 32, 0x8a5c34);
          barrel(g, 1, 0, 26, 32, 0xa8764a);
        }),
    },
    barrel2: { r: 7, art: q => th('barrel2|' + (q.v || 0), 20, 24, 3, g => barrel(g, 0, 0, 27, 34, 0x9a6a3e, [undefined, 0x3f86a8, 0xd9402f, 0x6a9a48][q.v | 0])) },
    crates: {
      hw: 17,
      dep: 13,
      art: q =>
        th('crates|' + (q.v || 0), 44, 42, 4, g => {
          crate(g, -14, -10, 32, 28);
          if (q.v !== 1) crate(g, -10, -42, 28, 22, 0x9a7044);
          crate(g, 18, -2, 30, 26, 0xc09468);
          if (q.v === 1) sack(g, -14, -44, 24, 20);
        }),
    },
    sacks: {
      hw: 14,
      dep: 9,
      art: q =>
        th('sacks|' + (q.v || 0), 36, 24, 4, g => {
          sack(g, -13, -4, 26, 24, 0xc4ae80);
          sack(g, 13, -4, 26, 24, 0xd8c498, q.v ? [0, 0xd9b45a, 0x6b3a20, 0xf4ecd8][q.v] : undefined);
          sack(g, 0, 2, 28, 24, 0xcdb68a, q.v ? [0, 0xe8cf7a, 0x7a4428, 0xffffff][q.v] : undefined);
        }),
    },
    cart: {
      hw: 24,
      dep: 14,
      art: q =>
        th('cart|' + (q.v || 'hay'), 68, 44, 5, g => {
          const r = R_('cart' + q.v);
          wire(g, 0x6b4a33, 6, 34, -20, 62, -6);
          if (q.v === 'hay' || !q.v)
            {
              shape(g, 0xb8923a, [-40, -40, -30, -64, -8, -76, 14, -72, 30, -58, 36, -40]);
              for (let i = 0; i < 90; i++) {
                const u = r.r(-1, 1);
                F(g, r.pick([0xd9b45a, 0xe8cf7a, 0xa88030]), u * 32 - 4, -42 - r() * (30 - Math.abs(u) * 16), r.i(4, 8), 2);
              }
            }
          else if (q.v === 'coal') for (let i = 0; i < 40; i++) oval(g, r.pick([0x2a2434, 0x3a3444, 0x1f1a28]), r.r(-32, 30), -40 - r() * 14, 6, 5);
          else if (q.v === 'melon') for (let i = 0; i < 9; i++) (oval(g, 0x2f5a34, -28 + (i % 5) * 14, -42 - ((i / 5) | 0) * 9, 8, 7), oval(g, 0x6aa04a, -30 + (i % 5) * 14, -44 - ((i / 5) | 0) * 9, 5, 4));
          else (crate(g, -18, -38, 28, 18), barrel(g, 14, -36, 22, 26));
          clad(g, 'plank', 0x9a6a3e, -40, -42, 76, 20);
          F(g, 0xc09468, -41, -43, 78, 3);
          F(g, 0x5a3b28, -40, -24, 76, 4);
          for (const x of [-22, 20]) {
            oval(g, 0x3a2418, x, -13, 15, 14);
            oval(g, 0x8a5a34, x, -13, 12, 11);
            oval(g, 0x3a2418, x, -13, 9, 8);
            for (let i = 0; i < 4; i++) wire(g, 0xa8764a, 3, x + Math.cos((i / 4) * Math.PI) * 10, -13 + Math.sin((i / 4) * Math.PI) * 9, x - Math.cos((i / 4) * Math.PI) * 10, -13 - Math.sin((i / 4) * Math.PI) * 9);
            oval(g, 0xf2c14e, x, -13, 3, 3);
          }
        }),
    },
    well: {
      r: 15,
      art: q =>
        th('well|' + (q.c || ''), 50, 62, 8, g => {
          oval(g, 0x4a4458, 0, -4, 34, 15);
          clad(g, 'stone', 0x9a96a0, -32, -24, 64, 22);
          oval(g, 0x8a8690, 0, -2, 32, 12);
          clad(g, 'stone', 0x9a96a0, -30, -24, 60, 26);
          dim(g, 0.2, 14, -24, 18, 28);
          oval(g, 0xc8c4c0, 0, -26, 33, 13);
          oval(g, 0x241c30, 0, -26, 26, 9);
          oval(g, 0x2f6f93, 0, -23, 21, 5);
          for (const x of [-28, 28]) post(g, x, -24, 64, 0x7a5436, 6);
          F(g, 0x5a3b28, -28, -62, 56, 5);
          F(g, 0x8a8698, 30, -64, 8, 3);
          F(g, 0xd8c498, -1, -58, 2, 24);
          F(g, 0x6b4a33, -7, -38, 14, 11);
          F(g, 0xa8764a, -7, -38, 14, 2);
          const c = rgb(q.c || 0xa8483a);
          shape(g, shade(c, -0.4), [-42, -82, 0, -118, 42, -82]);
          g.save();
          g.beginPath();
          g.moveTo(-39, -84);
          g.lineTo(0, -115);
          g.lineTo(39, -84);
          g.clip();
          clad(g, 'shingle', c, -42, -116, 84, 34);
          dim(g, 0.2, 0, -116, 42, 34);
          g.restore();
        }),
    },
    signpost: {
      r: 4,
      act: 'sign',
      art: q =>
        th('signpost|' + (q.v || 0), 40, 46, 4, g => {
          post(g, 0, 0, 78, 0x7a5436, 7);
          for (const [y, d, c] of [[-74, 1, 0xc09468], [-54, -1, 0xb08250], [-35, 1, 0xa8764a]]) {
            const p = [-6 * d, y, 26 * d, y, 34 * d, y + 7, 26 * d, y + 14, -6 * d, y + 14];
            shape(g, shade(c, -0.4), p.map((v, i) => (i & 1 ? v + 1 : v)));
            shape(g, c, p.map((v, i) => (i & 1 ? v - 1 : v)));
            for (let i = 0; i < 5; i++) F(g, 0x4a3226, Math.min(2 * d, 2 * d + i * 5 * d), y + 5 + (i % 2) * 2, 3, 2);
          }
        }),
    },
    board2: {
      hw: 18,
      dep: 7,
      art: q =>
        th('board2|' + (q.c || ''), 56, 50, 4, g => {
          for (const x of [-34, 28]) post(g, x + 3, 0, 62, 0x6b4a33, 7);
          F(g, 0x3a2418, -40, -66, 80, 44);
          clad(g, 'plank', 0xa8764a, -37, -63, 74, 38);
          const r = R_('notes');
          for (const [x, y, w, h] of [[-32, -58, 16, 20], [-12, -60, 20, 15], [12, -57, 20, 24], [-10, -42, 14, 14], [-32, -36, 14, 9]]) {
            dim(g, 0.3, x + 1, y + 2, w, h);
            F(g, r.pick([0xf4ecd8, 0xe8dcb8, 0xfaf4e6]), x, y, w, h);
            for (let j = 4; j < h - 2; j += 3) F(g, 0x8a7a68, x + 2, y + j, w - r.i(4, 8), 1);
            F(g, r.pick([0xd9402f, 0x2f7f80]), x + w / 2 - 1, y - 1, 3, 3);
          }
          const c = rgb(q.c || 0x2f7f80);
          shape(g, shade(c, -0.5), [-48, -64, -38, -82, 38, -82, 48, -64]);
          g.save();
          g.beginPath();
          g.moveTo(-46, -66);
          g.lineTo(-37, -80);
          g.lineTo(37, -80);
          g.lineTo(46, -66);
          g.clip();
          clad(g, 'shingle', c, -48, -82, 96, 18);
          g.restore();
        }),
    },
    stall2: {
      hw: 30,
      dep: 17,
      art: q =>
        th(`stall2|${q.v}|${q.c}`, 80, 78, 5, g => {
          const r = R_('stall' + q.v),
            c = rgb(q.c || 0xc0304a);
          for (const x of [-60, 56]) post(g, x + 2, -10, 118, 0x7a5436, 5);
          // counter, seen from above and in front
          clad(g, 'plank', 0xb08250, -60, -42, 120, 14);
          F(g, 0xd8b078, -60, -42, 120, 2);
          for (let i = 0; i < 3; i++) {
            F(g, 0x5a3b28, -56 + i * 38, -44, 36, 12);
            F(g, 0x8a5a34, -54 + i * 38, -42, 32, 9);
            GOODS[q.v || 'fruit'](g, -53 + i * 38, -33, 30, r);
          }
          clad(g, 'board', 0x9a6a3e, -60, -28, 120, 28);
          dim(g, 0.34, -60, -28, 120, 6);
          for (let x = -60; x < 60; x += 24) {
            shape(g, x % 48 ? 0xf6ead0 : c, [x, -28, x + 24, -28, x + 12, -14]);
            shape(g, 'rgba(22,12,44,.2)', [x + 12, -28, x + 24, -28, x + 12, -14]);
          }
          for (const x of [-66, 60]) post(g, x + 3, 0, 124, 0x8a5a34, 6);
          awning(g, -70, -146, 140, c, 28);
        }),
    },
    fence: {
      hw: 17,
      dep: 5,
      art: q =>
        th('fence|' + (q.v || 0), 38, 22, 3, g => {
          const c = [0xb08a5c, 0xf0ece0, 0x5a4a5e][q.v | 0];
          for (const y of [-26, -13]) (F(g, shade(c, -0.24), -34, y, 68, 5), F(g, c, -34, y, 68, 3), F(g, shade(c, 0.24), -34, y, 68, 1));
          for (const x of [-32, 0, 32]) (post(g, x, 0, 34, c, 7), F(g, shade(c, 0.3), x - 4, -36, 8, 3));
        }),
    },
    fencev: {
      hw: 4,
      dep: 34,
      art: q =>
        th('fencev|' + (q.v || 0), 12, 54, 3, g => {
          const c = [0xb08a5c, 0xf0ece0, 0x5a4a5e][q.v | 0];
          for (const y of [0, -34, -68]) (post(g, 0, y, 34, c, 7), F(g, shade(c, 0.3), -4, y - 36, 8, 3));
          for (const y of [0, -34]) (F(g, shade(c, -0.12), -2, y - 62, 4, 34), F(g, shade(c, 0.16), -2, y - 62, 1, 34));
        }),
    },
    hedge: {
      hw: 17,
      dep: 11,
      art: q =>
        th('hedge|' + (q.v || 0), 38, 32, 3, g => {
          const r = R_('hedge' + q.v);
          F(g, 0x35583a, -33, -46, 66, 46);
          F(g, 0x5a8a48, -33, -46, 66, 20);
          F(g, 0x6f9f54, -33, -46, 66, 2);
          for (let i = 0; i < 130; i++) {
            const y = r.r(-46, -2);
            F(g, y < -27 ? r.pick([0x6f9f54, 0x4c7a40, 0x86b464]) : r.pick([0x2c4a34, 0x416a40, 0x4c7a40]), r.r(-33, 29), y, r.i(3, 5), 2);
          }
          if (q.v === 1) for (let i = 0; i < 9; i++) F(g, 0xfaf4e6, r.r(-30, 28), r.r(-44, -8), 3, 3);
          dim(g, 0.2, -33, -5, 66, 5);
        }),
    },
    bushes: { r: 8, art: q => th(`bushes|${q.v || 0}|${q.c || ''}`, 34, 26, 4, g => bush(g, 0, -20, 27, 20, q.c || 0x5a8a48, R_('bu' + q.v), [null, [0xe4728a], [0x5a6ad0, 0x8a9af0], [0xffe08a]][q.v | 0])) },
    statue: {
      r: 15,
      art: q =>
        th('statue|' + (q.v || 0), 44, 78, 6, g => {
          clad(g, 'stone', 0xb0aeb8, -30, -14, 60, 16);
          F(g, 0xd8d6dc, -31, -18, 62, 6);
          clad(g, 'stone', 0xc4c2cc, -20, -52, 40, 36);
          dim(g, 0.2, 8, -52, 12, 36);
          F(g, 0xe4e2e8, -23, -56, 46, 6);
          F(g, 0xf2c14e, -12, -40, 24, 12);
          for (const y of [-37, -33]) F(g, 0x7d5a1c, -9, y, 18, 1);
          const c = 0xa8b0b8; // a figure in a long coat, holding a book
          shape(g, shade(c, -0.24), [-14, -56, -10, -104, 10, -104, 15, -56]);
          shape(g, c, [-14, -56, -10, -104, 4, -104, 4, -56]);
          shape(g, shade(c, 0.2), [-12, -58, -9, -102, -4, -102, -5, -58]);
          oval(g, c, 0, -114, 9, 10);
          oval(g, shade(c, 0.24), -3, -117, 4, 5);
          F(g, shade(c, -0.2), -13, -124, 26, 5);
          F(g, c, -8, -132, 16, 10);
          wire(g, shade(c, -0.1), 7, 8, -98, 18, -84, 6, -80);
          F(g, shade(c, 0.3), 0, -90, 16, 14);
          F(g, shade(c, -0.3), 7, -90, 1, 14);
        }),
    },
    fountain: {
      r: 26,
      art: q =>
        th('fountain|' + (q.v || 0), 78, 60, 16, g => {
          const c = [0xc4c2cc, 0xf6dfe6, 0xb8c8b8][q.v | 0];
          oval(g, shade(c, -0.44), 0, -2, 70, 27);
          oval(g, shade(c, -0.12), 0, -8, 70, 26);
          oval(g, shade(c, 0.22), 0, -14, 70, 26);
          oval(g, shade(c, -0.36), 0, -13, 62, 21);
          oval(g, 0x3b9fb5, 0, -10, 61, 19);
          oval(g, 0x7fd8e0, -10, -12, 34, 9);
          cyl(g, 0, -10, 16, 44, c, 5);
          oval(g, shade(c, -0.3), 0, -52, 32, 11);
          oval(g, shade(c, 0.16), 0, -56, 32, 11);
          oval(g, 0x3b9fb5, 0, -56, 26, 7);
          cyl(g, 0, -56, 8, 26, c, 3);
          oval(g, shade(c, 0.24), 0, -84, 11, 5);
        }),
      over(g, x, y, now) {
        g.fillStyle = '#d8f6f2';
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * TAU,
            u = (now * 1.1 + i * 0.37) % 1,
            up = i % 2,
            R1 = up ? 13 : 25,
            y0 = up ? -42 : -28;
          g.fillRect(x + Math.cos(a) * R1 * u, y + y0 + Math.sin(a) * R1 * 0.36 * u - Math.sin(u * Math.PI) * 6 + u * u * (up ? 15 : 22), 0.5 + (i % 3 ? 0 : 0.5), 1.5);
        }
      },
    },
    flagpole: {
      r: 4,
      art: () =>
        th('flagpole', 16, 104, 4, g => {
          clad(g, 'stone', 0x8a8690, -11, -9, 22, 10);
          post(g, 0, -6, 196, 0x8a6a4a, 6);
          oval(g, 0xf2c14e, 0, -202, 5, 5);
        }),
      over(g, x, y, now, q) {
        const c = flagOf(q.isl);
        flutter(g, x + 1.5, y - 98, 34, 21, c, now, 2.2, q.x);
        if (c[2] && ARCH.SIGN[c[2]]) {
          const a = ARCH.SIGN[c[2]],
            s = Math.sin(now * 5.4 - 8 * 0.62 + q.x) * 1.1;
          g.fillStyle = '#f6ead0';
          for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) if (a[j][i] !== '.' && a[j][i] !== 'd') g.fillRect(x + 12 + i * 1.5, y - 94 + j * 1.5 + s, 1.5, 1.5);
        } else if (q.isl && G && G.isl[q.isl].own === 'player') {
          // the player's own device: a little function of x and y
          const m = FLAG[(G.flag.s || 0) % FLAG.length],
            s = Math.sin(now * 5.4 - 8 * 0.62 + q.x) * 1.1;
          g.fillStyle = '#f6ead0';
          for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (m(i / 4, j / 4)) g.fillRect(x + 18 + i * 1.5, y - 88 + j * 1.5 + s, 1.5, 1.5);
        }
      },
    },
    laundry: {
      hw: 0,
      art: () =>
        th('laundry', 78, 42, 3, g => {
          for (const x of [-70, 70]) post(g, x, 0, 72, 0x8a6a4a, 6);
          wire(g, 0xe8dcb8, 1.5, -70, -68, -30, -62, 0, -60, 30, -62, 70, -68);
        }),
      over(g, x, y, now, q) {
        [[-28, '#c0563f', '#d9775a', 9, 12], [-15, '#f3ead6', '#ffffff', 12, 15], [1, '#2f6f80', '#3f8f9a', 8, 10], [12, '#e9d08a', '#f6e4b0', 10, 14], [25, '#7a5fa0', '#9a80c0', 7, 9]].forEach(([a, c, d, w, h], i) => {
          const s = Math.sin(now * 1.8 + i * 1.3 + q.x) * 1.4;
          for (let j = 0; j < h; j++) {
            g.fillStyle = (j + i) % 5 ? c : d;
            g.fillRect(x + a + s * (j / h) * (j / h), y - 31 + j + Math.abs(a) * 0.04 * -1, w, 1);
          }
          g.fillStyle = '#8a5a34';
          g.fillRect(x + a + 1, y - 32.5, 1, 2);
          g.fillRect(x + a + w - 2, y - 32.5, 1, 2);
        });
      },
    },
    /** Bunting or lanterns strung between two points overhead. */
    string: {
      noShade: 1,
      art: () => th('string', 4, 2, 2, () => {}),
      over(g, x, y, now, q) {
        const n = Math.max(4, Math.round(q.len / 11)),
          lit = q.v === 'lamps';
        g.strokeStyle = '#3a2c30';
        g.lineWidth = 0.6;
        g.beginPath();
        for (let i = 0; i <= n; i++) {
          const u = i / n;
          g.lineTo(x + u * q.len, y - q.up + Math.sin(u * Math.PI) * q.len * 0.13 + (q.dy || 0) * u);
        }
        g.stroke();
        for (let i = 0; i < n; i++) {
          const u = (i + 0.5) / n,
            a = x + u * q.len,
            b = y - q.up + Math.sin(u * Math.PI) * q.len * 0.13 + (q.dy || 0) * u,
            c = (q.cs || ['#c0304a', '#f2c14e', '#2fc2b2', '#f6ead0', '#b07ad9'])[i % (q.cs ? q.cs.length : 5)],
            s = Math.sin(now * 2.2 + i * 0.8 + x * 0.01) * 0.8;
          g.fillStyle = c;
          if (lit) {
            g.fillRect(a - 1.5 + s, b + 1, 3, 4);
            g.fillStyle = '#fffbe0';
            g.fillRect(a - 0.5 + s, b + 2, 1, 2);
          } else
            for (let j = 0; j < 6; j++) g.fillRect(a - 3 + j * 0.5 + s * (j / 6), b + j, 6 - j, 1);
        }
      },
    },
    campfire: {
      r: 10,
      light: 96,
      art: () =>
        th('campfire', 40, 14, 10, g => {
          for (let i = 0; i < 9; i++) {
            const a = (i / 9) * TAU;
            oval(g, 0x5a5664, Math.cos(a) * 30, -4 + Math.sin(a) * 13, 8, 6);
            oval(g, 0x9a96a0, Math.cos(a) * 30 - 1, -6 + Math.sin(a) * 13, 6, 4);
          }
          for (const [a, b, c, d] of [[-18, 2, 14, -14], [18, 2, -14, -14], [-4, 6, 4, -20]]) (wire(g, 0x3a2418, 9, a, b, c, d), wire(g, 0x7a4a2e, 6, a, b - 1, c, d - 1));
          oval(g, 0xff8a3c, 0, -8, 12, 5);
          oval(g, 0xffe08a, 0, -9, 7, 3);
        }),
      fire: 1.6,
    },
    /* ----- harbours ----- */
    nets: {
      hw: 0,
      r: 0,
      art: () =>
        th('nets', 66, 44, 3, g => {
          for (const x of [-52, 0, 52]) (wire(g, 0x6b4a33, 5, x - 7, 0, x, -66), wire(g, 0x7a5436, 5, x + 7, 0, x, -66));
          F(g, 0x8a5a34, -58, -68, 116, 5);
          g.strokeStyle = '#b8a888';
          g.lineWidth = 1;
          g.beginPath();
          for (let i = -56; i < 56; i += 8) (g.moveTo(i, -64), g.lineTo(i + 16, -22 + Math.sin(i * 0.12) * 6), g.moveTo(i + 16, -64), g.lineTo(i, -22 + Math.sin(i * 0.12) * 6));
          g.stroke();
          for (let i = -50; i < 56; i += 16) (oval(g, 0xd9402f, i, -20 + Math.sin(i * 0.12) * 6, 4, 4), oval(g, 0xff9a7a, i - 1, -22 + Math.sin(i * 0.12) * 6, 2, 2));
        }),
    },
    fishrack: {
      hw: 18,
      dep: 5,
      art: () =>
        th('fishrack', 48, 40, 3, g => {
          for (const x of [-38, 38]) post(g, x, 0, 66, 0x7a5436, 6);
          for (const y of [-64, -38]) {
            F(g, 0x5a3b28, -42, y, 84, 4);
            for (let i = -32; i < 36; i += 13) {
              F(g, 0xd8c498, i + 3, y + 3, 1, 4);
              shape(g, 0x7a93a8, [i, y + 7, i + 8, y + 7, i + 6, y + 21, i + 9, y + 26, i - 1, y + 26, i + 2, y + 21]);
              F(g, 0xb8ccd8, i + 2, y + 9, 2, 11);
              F(g, 0x1b1330, i + 5, y + 9, 1, 1);
            }
          }
        }),
    },
    pots: {
      hw: 13,
      dep: 9,
      art: () =>
        th('lpots', 34, 30, 4, g => {
          for (const [x, y] of [[-13, -4], [13, -4], [0, -24]]) {
            F(g, 0x5a3b28, x - 14, y - 20, 28, 22);
            F(g, 0x2a1c26, x - 11, y - 17, 22, 16);
            for (let i = -10; i < 12; i += 5) F(g, 0xb08250, x + i, y - 19, 2, 20);
            for (const j of [-19, -10, -1]) F(g, 0xc09468, x - 13, y + j, 26, 2);
          }
          wire(g, 0xd8c498, 2, 12, -30, 24, -12, 20, 0);
          oval(g, 0xd9402f, 22, 0, 5, 5);
        }),
    },
    rope: {
      r: 5,
      art: () =>
        th('rope', 22, 12, 4, g => {
          for (let i = 0; i < 3; i++) (oval(g, 0x7a6040, 0, -3 - i * 4, 16 - i * 2, 7), oval(g, 0xc4ae80, 0, -5 - i * 4, 15 - i * 2, 6));
          oval(g, 0x7a6040, 0, -14, 7, 3);
        }),
    },
    bollard: {
      r: 5,
      art: () =>
        th('bollard', 14, 18, 3, g => {
          cyl(g, 0, 0, 13, 22, 0x4a4656, 4);
          oval(g, 0x6a6678, 0, -23, 9, 5);
          oval(g, 0x9a96a8, -2, -25, 5, 2);
          F(g, 0xc4ae80, -7, -12, 14, 4);
        }),
    },
    bigAnchor: {
      r: 9,
      art: () =>
        th('banchor', 48, 58, 5, g => {
          clad(g, 'stone', 0x8a8690, -24, -10, 48, 12);
          wire(g, 0x241c30, 13, 0, -92, 0, -18);
          wire(g, 0x4a4a5e, 9, 0, -92, 0, -18);
          wire(g, 0x8a8aa0, 2, -3, -90, -3, -20);
          wire(g, 0x241c30, 11, -22, -76, 22, -76);
          wire(g, 0x5a5a70, 7, -22, -76, 22, -76);
          wire(g, 0x241c30, 13, -36, -40, -26, -20, 0, -12, 26, -20, 36, -40);
          wire(g, 0x4a4a5e, 9, -36, -40, -26, -20, 0, -12, 26, -20, 36, -40);
          shape(g, 0x5a5a70, [-44, -36, -34, -56, -28, -34]);
          shape(g, 0x5a5a70, [44, -36, 34, -56, 28, -34]);
          g.strokeStyle = '#5a5a70';
          g.lineWidth = 6;
          g.beginPath();
          g.arc(0, -102, 9, 0, TAU);
          g.stroke();
        }),
    },
    rowboat: {
      r: 13,
      art: q =>
        th('rowboat|' + (q.c || ''), 74, 22, 12, g => {
          const c = rgb(q.c || 0x2f7f80);
          shape(g, shade(c, -0.44), [-66, -22, -50, 10, 46, 10, 70, -26, 40, -8, -40, -8]);
          shape(g, c, [-68, -26, -54, 4, 44, 4, 70, -30, 46, -10, -44, -10]);
          shape(g, shade(c, 0.22), [-67, -26, -61, -13, 59, -14, 69, -29, 46, -12, -44, -12]);
          oval(g, 0x3a2418, 0, -18, 54, 11);
          oval(g, 0xa8764a, 0, -16, 48, 8);
          for (const x of [-24, 14]) (F(g, 0x6b4a33, x, -25, 9, 17), F(g, 0xc09468, x, -25, 9, 3));
          wire(g, 0xd8b078, 3, -40, -28, 34, -6);
        }),
      bob: 1,
    },
    crane: {
      hw: 13,
      dep: 14,
      art: () =>
        th('crane', 132, 112, 6, g => {
          clad(g, 'plank', 0x7a5436, -28, -16, 56, 18);
          F(g, 0xa8764a, -28, -16, 56, 2);
          // the post, its braces and the arm over the water
          wire(g, 0x3a2418, 17, 0, -12, 0, -178);
          wire(g, 0x8a5a34, 13, 0, -12, 0, -178);
          wire(g, 0xb08250, 3, -4, -12, -4, -178);
          wire(g, 0x3a2418, 11, -22, -16, 0, -76, 22, -16);
          wire(g, 0x7a4a2e, 7, -22, -16, 0, -76, 22, -16);
          wire(g, 0x3a2418, 14, -34, -150, 118, -206);
          wire(g, 0x8a5a34, 10, -34, -150, 118, -206);
          wire(g, 0xc09468, 2, -34, -154, 118, -210);
          wire(g, 0x3a2418, 10, 0, -112, 62, -184);
          wire(g, 0x7a4a2e, 6, 0, -112, 62, -184);
          clad(g, 'stone', 0x7a7686, -52, -160, 26, 30);
          oval(g, 0x3a2418, 2, -50, 22, 22);
          oval(g, 0x9a6a3e, 2, -50, 18, 18);
          for (let i = 0; i < 4; i++) wire(g, 0x5a3b28, 4, 2 + Math.cos((i / 4) * Math.PI) * 17, -50 + Math.sin((i / 4) * Math.PI) * 17, 2 - Math.cos((i / 4) * Math.PI) * 17, -50 - Math.sin((i / 4) * Math.PI) * 17);
          oval(g, 0xf2c14e, 2, -50, 4, 4);
          oval(g, 0x4a4656, 116, -204, 8, 8);
          for (let y = -170; y < -20; y += 26) F(g, 0x4a4656, -8, y, 16, 4);
        }),
      over(g, x, y, now, q) {
        const s = Math.sin(now * 0.9 + q.x) * 0.09,
          l = 44 + Math.sin(now * 0.22 + q.x) * 14,
          x0 = x + 58,
          y0 = y - 101,
          x1 = x0 + Math.sin(s) * l,
          y1 = y0 + Math.cos(s) * l;
        g.strokeStyle = '#d8c498';
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(x0, y0);
        g.lineTo(x1, y1);
        g.moveTo(x1, y1);
        g.lineTo(x1 - 8, y1 + 9);
        g.moveTo(x1, y1);
        g.lineTo(x1 + 8, y1 + 9);
        g.stroke();
        const c = th('load', 24, 22, 2, g2 => crate(g2, 0, 0, 38, 28));
        putPic(g, c, Math.round(x1 * 2) / 2, Math.round((y1 + 30) * 2) / 2);
      },
    },
    /* ----- farms ----- */
    hay: {
      r: 12,
      art: () =>
        th('hay', 40, 30, 4, g => {
          const r = R_('hay');
          oval(g, 0x9a7a30, 10, -20, 24, 21);
          F(g, 0xc9a548, -16, -42, 28, 43);
          oval(g, 0x8a6a28, -15, -20, 22, 22);
          oval(g, 0xe0c060, -15, -20, 20, 20);
          for (let i = 1; i < 5; i++) {
            g.strokeStyle = i % 2 ? '#c09a40' : '#f0d884';
            g.lineWidth = 2;
            g.beginPath();
            g.ellipse(-15, -20, i * 4, i * 4, 0, 0, TAU);
            g.stroke();
          }
          for (let i = 0; i < 30; i++) F(g, r.pick([0xe8cf7a, 0xa88838, 0xd9b45a]), r.r(4, 30), r.r(-40, -2), r.i(3, 8), 1);
        }),
    },
    trough: {
      hw: 15,
      dep: 8,
      art: () =>
        th('trough', 40, 16, 4, g => {
          F(g, 0x5a3b28, -34, -24, 68, 10);
          F(g, 0x3b9fb5, -30, -22, 60, 7);
          F(g, 0x9fe8dc, -24, -20, 26, 2);
          clad(g, 'plank', 0x9a6a3e, -36, -15, 72, 15);
          for (const x of [-34, 28]) F(g, 0x5a3b28, x, -18, 6, 20);
        }),
    },
    scarecrow: {
      r: 4,
      art: () =>
        th('scarecrow', 46, 48, 3, g => {
          post(g, 0, 0, 40, 0x7a5436, 6);
          wire(g, 0x7a5436, 5, -36, -58, 36, -58);
          shape(g, 0x7a3a34, [-26, -64, 26, -64, 16, -34, 20, -22, -20, -22, -16, -34]);
          shape(g, 0xa85a4a, [-26, -64, 4, -64, 2, -24, -20, -22, -16, -34]);
          for (const x of [-36, 30]) for (let i = 0; i < 4; i++) wire(g, 0xe8cf7a, 1.5, x + 3, -58, x + (x < 0 ? -6 : 10), -54 + i * 3);
          oval(g, 0xd6b373, 0, -74, 11, 11);
          F(g, 0x2a1c26, -5, -76, 3, 3);
          F(g, 0x2a1c26, 3, -76, 3, 3);
          wire(g, 0x2a1c26, 1.5, -5, -69, 0, -67, 5, -69);
          oval(g, 0x8a6a34, 0, -82, 19, 5);
          shape(g, 0xa8843f, [-10, -83, -4, -98, 8, -95, 11, -83]);
          F(g, 0xc0304a, -10, -87, 21, 3);
        }),
    },
    crop: {
      r: 0,
      noShade: 1,
      art: q =>
        th('crop|' + (q.v || 'wheat'), 18, 20, 3, g => {
          const r = R_('crop' + q.v);
          if (q.v === 'cabbage') {
            oval(g, 0x3f6f3a, 0, -7, 13, 8);
            oval(g, 0x7fb052, -1, -9, 10, 7);
            oval(g, 0xb4d884, -2, -10, 6, 4);
            wire(g, 0xe0f0c0, 1, -8, -6, -2, -12, 6, -8);
          } else if (q.v === 'pumpkin') {
            oval(g, 0x3f6f3a, -6, -3, 10, 4);
            for (const x of [-6, 6, 0]) (oval(g, 0xb5581c, x, -9, 7, 8), oval(g, 0xf2933a, x - 1, -10, 5, 7));
            F(g, 0x4a7a3a, -1, -20, 3, 5);
          } else
            for (let i = 0; i < 9; i++) {
              const x = r.r(-13, 13),
                h = r.r(20, 34);
              wire(g, 0xb8923a, 1.5, x, 0, x + r.r(-3, 3), -h);
              oval(g, 0xf0d070, x + r.r(-2, 2), -h - 1, 2.5, 5);
            }
        }),
      sway: 1,
    },
    beehive: {
      r: 7,
      art: () =>
        th('beehive', 26, 30, 3, g => {
          F(g, 0x6b4a33, -18, -8, 36, 8);
          F(g, 0xa8764a, -18, -8, 36, 2);
          [[17, 0], [18, 8], [17, 16], [14, 24], [9, 32]].forEach(([w, y]) => (oval(g, 0x9a7430, 0, -14 - y, w, 7), oval(g, 0xd9ac50, -1, -16 - y, w - 2, 6), oval(g, 0xf0d084, -4, -18 - y, w * 0.5, 3)));
          oval(g, 0x2a1c26, 0, -14, 5, 5);
        }),
    },
    maypole: {
      r: 5,
      art: () =>
        th('maypole', 20, 116, 4, g => {
          for (let y = -222; y < 0; y += 16) (F(g, 0xf6ead0, -4, y, 8, 8), F(g, 0xc0563f, -4, y + 8, 8, 8));
          dim(g, 0.2, 2, -222, 2, 222);
          const r = R_('may');
          bush(g, 0, -222, 18, 9, 0x5a8a48, r, [0xe4728a, 0xffe08a, 0xfaf4e6]);
          oval(g, 0x6b5a48, 0, 0, 14, 6);
        }),
      over(g, x, y, now) {
        const cs = ['#c0304a', '#f2c14e', '#2f8f9a', '#f6ead0', '#7a5fa0', '#5a9a48'];
        g.lineWidth = 1.5;
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * TAU + now * 0.14,
            x1 = x + Math.cos(a) * 46,
            y1 = y - 6 + Math.sin(a) * 19;
          g.strokeStyle = cs[i];
          g.beginPath();
          g.moveTo(x, y - 107);
          g.quadraticCurveTo(x + Math.cos(a) * 34, y - 66 + Math.sin(now * 1.3 + i) * 3, x1, y1);
          g.stroke();
        }
      },
    },
    /* ----- the carnival ----- */
    tent: {
      hw: 27,
      dep: 24,
      art: q =>
        th(`tent|${q.c}|${q.v || 0}`, 78, 88, 6, g => {
          const c = rgb(q.c || 0xc0304a),
            W = 60,
            e = -58;
          const wall = (x0, x1, y0, y1) => {
            const n = 10;
            for (let i = 0; i < n; i++) F(g, i % 2 ? 0xf6ead0 : c, x0 + (i * (x1 - x0)) / n, y0, (x1 - x0) / n + 1, y1 - y0);
          };
          wall(-W, W, e, 0);
          dim(g, 0.3, -W, e, W * 2, 9);
          dim(g, 0.18, W * 0.5, e, W * 0.5, -e);
          shape(g, 0x241424, [-17, 0, -10, -46, 10, -46, 17, 0]);
          shape(g, shade(c, -0.24), [-24, 0, -11, -48, -8, -48, -14, 0]);
          shape(g, 0xe0cfae, [24, 0, 11, -48, 8, -48, 14, 0]);
          const n = 10;
          for (let i = 0; i < n; i++) {
            const a = -W - 10 + (i * (W * 2 + 20)) / n,
              b = -W - 10 + ((i + 1) * (W * 2 + 20)) / n;
            shape(g, i % 2 ? 0xf6ead0 : c, [a, e, 0, -158, b, e]);
          }
          shape(g, 'rgba(22,12,44,.22)', [18, e, 0, -158, W + 10, e]);
          shape(g, 'rgba(255,244,214,.24)', [-W, e, 0, -158, -W * 0.5, e]);
          for (let i = 0; i < n; i++) {
            const a = -W - 10 + ((i + 0.5) * (W * 2 + 20)) / n;
            oval(g, i % 2 ? 0xd8c498 : shade(c, -0.24), a, e + 3, 7, 6);
          }
          F(g, 0x7a5436, -2, -168, 4, 14);
        }),
      over(g, x, y, now, q) {
        flutter(g, x + 1, y - 84, 14, 7, ['#d9a02c', '#f2c14e'], now, 1.6, q.x);
      },
    },
    caravan: {
      hw: 30,
      dep: 22,
      art: q =>
        th('caravan|' + (q.c || ''), 82, 74, 6, g => {
          const c = rgb(q.c || 0x7a5fa0);
          for (const x of [-36, 34]) {
            oval(g, 0x3a2418, x, -14, 16, 16);
            oval(g, 0xf2c14e, x, -14, 13, 13);
            oval(g, 0x3a2418, x, -14, 10, 10);
            for (let i = 0; i < 4; i++) wire(g, 0xd9a02c, 3, x + Math.cos((i / 4) * Math.PI) * 11, -14 + Math.sin((i / 4) * Math.PI) * 11, x - Math.cos((i / 4) * Math.PI) * 11, -14 - Math.sin((i / 4) * Math.PI) * 11);
          }
          clad(g, 'board', c, -58, -92, 116, 72);
          dim(g, 0.18, 30, -92, 28, 72);
          F(g, 0xf2c14e, -60, -30, 120, 5);
          F(g, 0xf2c14e, -60, -92, 120, 4);
          shape(g, shade(0xc0563f, -0.4), [-68, -90, -52, -126, 52, -126, 68, -90]);
          g.save();
          g.beginPath();
          g.moveTo(-65, -92);
          g.quadraticCurveTo(-60, -122, -40, -124);
          g.lineTo(40, -124);
          g.quadraticCurveTo(60, -122, 65, -92);
          g.clip();
          clad(g, 'board', 0xc0563f, -66, -126, 132, 36);
          glow(g, 0.2, -66, -124, 132, 8);
          g.restore();
          F(g, 0x4a2a1a, -14, -76, 28, 56);
          F(g, 0x9a5a34, -11, -73, 22, 53);
          F(g, 0x4f6f8f, -7, -68, 14, 16);
          F(g, 0xf2c14e, 6, -44, 3, 4);
          for (const x of [-46, 26]) (F(g, 0xf2c14e, x - 3, -74, 26, 28), F(g, 0x4f6f8f, x, -71, 20, 22), F(g, 0xf2c14e, x + 9, -71, 2, 22), F(g, 0xb8d8e8, x + 2, -69, 3, 8));
          for (let i = 0; i < 3; i++) F(g, 0x8a5a34, -15 - i * 2, -20 + i * 7, 30 + i * 4, 6);
          F(g, 0x4a4656, 34, -140, 8, 18);
        }),
    },
    booth: {
      hw: 18,
      dep: 14,
      art: () =>
        th('booth', 58, 68, 5, g => {
          clad(g, 'board', 0xc0304a, -36, -84, 72, 84);
          dim(g, 0.18, 18, -84, 18, 84);
          F(g, 0x2a1424, -26, -72, 52, 34);
          F(g, 0x5a2a3a, -26, -72, 52, 5);
          for (const x of [-16, 0, 14]) F(g, 0xf2c14e, x, -70, 1, 32);
          F(g, 0xf6ead0, -32, -38, 64, 6);
          F(g, 0xc9b892, -32, -33, 64, 2);
          F(g, 0xf6ead0, -24, -26, 48, 16);
          for (let i = 0; i < 5; i++) F(g, 0xc0304a, -20 + i * 9, -22, 5, 8);
          shape(g, 0xd9a02c, [-46, -84, 0, -122, 46, -84]);
          shape(g, 0xf2c14e, [-42, -86, 0, -118, 4, -114, -30, -86]);
          icon(g, 'star', -8, -106, 2);
          for (let i = -40; i <= 40; i += 10) (oval(g, 0xb87a1c, i, -84, 4, 4), oval(g, 0xfffbe0, i, -85, 2, 2));
        }),
    },
    balloons: {
      r: 5,
      art: () =>
        th('balloons', 18, 26, 3, g => {
          crate(g, 0, 0, 24, 20, 0xc0304a);
          F(g, 0xf6ead0, -10, -14, 20, 6);
        }),
      over(g, x, y, now, q) {
        [[-9, 48, '#d9402f'], [0, 56, '#f2c14e'], [9, 47, '#2f8f9a'], [-4, 40, '#b07ad9'], [6, 60, '#7fb052']].forEach(([a, h, c], i) => {
          const s = Math.sin(now * 1.1 + i * 1.7 + q.x) * 2,
            bx = x + a + s,
            by = y - h + Math.sin(now * 1.6 + i) * 1;
          g.strokeStyle = 'rgba(60,44,48,.8)';
          g.lineWidth = 0.5;
          g.beginPath();
          g.moveTo(x, y - 13);
          g.lineTo(bx, by + 7);
          g.stroke();
          g.fillStyle = '#30131b';
          g.beginPath();
          g.ellipse(bx, by, 6, 7.5, 0, 0, TAU);
          g.fill();
          g.fillStyle = c;
          g.beginPath();
          g.ellipse(bx, by, 5.5, 7, 0, 0, TAU);
          g.fill();
          g.fillStyle = 'rgba(255,255,255,.6)';
          g.fillRect(bx - 3, by - 4, 1.5, 3);
        });
      },
    },
    /* ----- the marsh ----- */
    lily: {
      r: 0,
      flat: 1,
      noShade: 1,
      art: q =>
        th('lily|' + (q.v || 0), 34, 10, 10, g => {
          for (const [x, y, s] of [[-12, -4, 13], [13, 5, 10], [6, -9, 8]]) {
            oval(g, 0x2f5a40, x, y + 2, s, s * 0.44);
            oval(g, 0x5f9a5a, x, y, s, s * 0.44);
            oval(g, 0x86ba74, x - 2, y - 1, s * 0.6, s * 0.22);
            shape(g, '#2a5a66', [x, y, x + s, y - 3, x + s, y + 2]);
          }
          if (q.v) for (const a of [0, 1, 2, 3, 4]) oval(g, a % 2 ? 0xf6b8d0 : 0xfde4ee, -12 + (a - 2) * 3, -10 - (a % 2) * 2, 3, 5, (a - 2) * 0.4);
        }),
      bob: 0.6,
    },
    floatlamp: {
      r: 0,
      light: 40,
      noShade: 1,
      art: () =>
        th('floatlamp', 22, 18, 4, g => {
          oval(g, 0x5a3b28, 0, -2, 14, 5);
          shape(g, 0xd98a3a, [-10, -4, -8, -24, 8, -24, 10, -4]);
          shape(g, 0xffd98a, [-7, -5, -6, -23, 4, -23, 5, -5]);
          F(g, 0xfffbe0, -3, -18, 5, 11);
          F(g, 0x8a5a34, -9, -26, 18, 3);
        }),
      bob: 1.2,
    },
    bigshroom: {
      r: 9,
      light: 90,
      art: q => {
        const S = { lamps: [] },
          c = [0x7a5fa0, 0x3f9a90, 0xc0607a][q.v | 0],
          s = th('bigshroom|' + (q.v || 0), 108, 116, 6, g => {
            wire(g, 0x8a745c, 26, 4, -4, -6, -70, 4, -140);
            wire(g, 0xd8c8a4, 22, 4, -5, -6, -70, 4, -140);
            wire(g, 0xf4ead0, 7, -3, -6, -13, -70, -2, -138);
            for (const y of [-40, -86]) oval(g, 0xb8a47e, -3, y, 13, 5);
            ARCH.cap(g, S, 4, -128, 96, 96, c, R_('bs' + q.v), 9);
            const r = R_('sm' + q.v);
            for (const [x, h] of [[-26, 26], [24, 18], [34, 30]]) {
              wire(g, 0xd8c8a4, 5, x, 0, x, -h);
              oval(g, shade(c, -0.3), x, -h, 11, 6);
              oval(g, shade(c, 0.1), x, -h - 2, 10, 6);
            }
          });
        if (!s.lamps) s.lamps = S.lamps;
        return s;
      },
    },
    /* ----- the foundry ----- */
    rails: {
      flat: 1,
      noShade: 1,
      art: () =>
        th('rails', 36, 10, 10, g => {
          for (let x = -32; x < 32; x += 11) (F(g, 0x2a1c20, x, -10, 6, 22), F(g, 0x5a3f34, x, -11, 6, 21));
          for (const y of [-7, 5]) (F(g, 0x2a2434, -33, y, 66, 4), F(g, 0x9a96a8, -33, y, 66, 2));
        }),
    },
    orecart: {
      hw: 17,
      dep: 12,
      art: q =>
        th('orecart|' + (q.v || 0), 46, 34, 5, g => {
          const r = R_('ore');
          for (const x of [-18, 18]) (oval(g, 0x241c30, x, -7, 9, 9), oval(g, 0x8a8698, x, -7, 6, 6), oval(g, 0x3a3444, x, -7, 2, 2));
          for (let i = 0; i < 34; i++) oval(g, q.v ? r.pick([0xff8a3c, 0xe4572e, 0x5a2226, 0xffc05a]) : r.pick([0x4a4458, 0x6a6478, 0x8a6a5a]), r.r(-26, 26), -44 - r() * 12, 6, 5);
          shape(g, 0x2a2434, [-36, -46, 36, -46, 28, -10, -28, -10]);
          shape(g, 0x5a5668, [-33, -43, 33, -43, 26, -12, -26, -12]);
          shape(g, 0x7a7688, [-33, -43, -18, -43, -15, -12, -26, -12]);
          F(g, 0x9a96a8, -37, -47, 74, 4);
          for (const x of [-20, 0, 20]) F(g, 0x9a96a8, x - 1, -34, 3, 3);
        }),
    },
    pipes: {
      hw: 26,
      dep: 8,
      art: () =>
        th('pipes', 64, 50, 4, g => {
          const run = (...p) => (wire(g, 0x241c30, 17, ...p), wire(g, 0x7a4a3a, 13, ...p), wire(g, 0xb8745a, 4, ...p.map((v, i) => (i & 1 ? v - 3 : v - 2))));
          run(-54, 0, -54, -70, 10, -70, 10, -30, 54, -30, 54, 0);
          for (const [x, y] of [[-54, -36], [-22, -70], [10, -50], [34, -30]]) (F(g, 0x3a2430, x - 9, y - 9, 18, 18), F(g, 0xc98a6a, x - 7, y - 7, 14, 14), F(g, 0x8a5644, x - 4, y - 4, 8, 8));
          oval(g, 0xd9402f, -22, -84, 9, 9);
          oval(g, 0x7a4a3a, -22, -84, 4, 4);
        }),
      steam: [-27, 44],
    },
    slagheap: {
      r: 18,
      art: () =>
        th('slagheap', 70, 34, 6, g => {
          const r = R_('slag');
          shape(g, 0x2a2430, [-60, 2, -34, -36, -8, -56, 16, -46, 44, -20, 62, 2]);
          for (let i = 0; i < 90; i++) {
            const u = r.r(-1, 1),
              h = (1 - Math.abs(u) ** 1.3) * 52;
            oval(g, r.pick([0x3a3444, 0x4a4252, 0x5a4a52, 0x2f2838]), u * 54, -r() * h, r.i(4, 8), r.i(3, 5));
          }
          for (let i = 0; i < 14; i++) (F(g, 0xe4572e, r.r(-36, 32), r.r(-34, -4), 4, 2), F(g, 0xffb347, r.r(-30, 28), r.r(-30, -4), 2, 1));
        }),
    },
    ingots: {
      hw: 15,
      dep: 8,
      art: () =>
        th('ingots', 40, 22, 4, g => {
          for (let j = 0; j < 3; j++)
            for (let i = 0; i < 4 - j; i++) {
              const x = -32 + i * 17 + j * 8,
                y = -j * 10;
              shape(g, 0x6a3a2a, [x, y, x + 3, y - 10, x + 13, y - 10, x + 16, y]);
              shape(g, 0xe08a5a, [x + 2, y - 2, x + 4, y - 9, x + 12, y - 9, x + 14, y - 2]);
              F(g, 0xffd0a0, x + 4, y - 10, 9, 2);
            }
        }),
    },
    gear: {
      r: 10,
      art: () =>
        th('gear', 52, 50, 4, g => {
          g.fillStyle = '#4a4656';
          for (let i = 0; i < 10; i++) {
            g.save();
            g.translate(0, -44);
            g.rotate((i / 10) * TAU);
            g.fillRect(-7, -44, 14, 16);
            g.restore();
          }
          oval(g, 0x4a4656, 0, -44, 34, 34);
          oval(g, 0x7a7688, -2, -46, 29, 29);
          oval(g, 0x9a96a8, -6, -52, 15, 13);
          oval(g, 0x4a4656, 0, -44, 12, 12);
          oval(g, 0x241c30, 0, -44, 8, 8);
          F(g, 0x2a2434, -30, -8, 60, 9);
        }),
    },
    /* ----- the orchard ----- */
    ladder: {
      r: 0,
      art: () =>
        th('ladder', 24, 52, 3, g => {
          for (const [a, b] of [[-12, -4], [12, 8]]) wire(g, 0x8a5a34, 5, a, 0, b, -98);
          for (let i = 1; i < 8; i++) F(g, 0xb08250, -11 + i, -i * 12, 21 - i, 4);
        }),
    },
    applecrate: {
      hw: 12,
      dep: 9,
      art: () =>
        th('applecrate', 32, 24, 4, g => {
          const r = R_('ac');
          for (let i = 0; i < 16; i++) {
            const x = r.r(-21, 21),
              y = -26 - r() * 9;
            oval(g, 0x8a1f1c, x, y, 5, 5);
            oval(g, 0xe0483a, x - 1, y - 1, 4, 4);
            F(g, 0xffd0b0, x - 2, y - 3, 1, 1);
          }
          clad(g, 'plank', 0xb08250, -26, -24, 52, 24);
          for (const x of [-26, 20]) F(g, 0x8a5a34, x, -26, 6, 26);
        }),
    },
    press: {
      r: 17,
      art: () =>
        th('press', 58, 82, 6, g => {
          clad(g, 'stone', 0x9a96a0, -38, -12, 76, 14);
          for (const x of [-34, 34]) post(g, x, -8, 116, 0x7a4a2e, 11);
          F(g, 0x5a3420, -44, -130, 88, 14);
          F(g, 0x9a6a3e, -44, -130, 88, 5);
          cyl(g, 0, -60, 9, 62, 0x8a8698, 3);
          for (let y = -118; y < -62; y += 7) wire(g, 0x4a4656, 2, -5, y + 3, 5, y);
          cyl(g, 0, -120, 7, 24, 0x8a8698, 3);
          wire(g, 0x3a2418, 8, -38, -141, 38, -147);
          wire(g, 0x9a6a3e, 5, -38, -142, 38, -148);
          F(g, 0x6b4a33, -26, -68, 52, 10);
          F(g, 0xb08250, -26, -68, 52, 3);
          barrel(g, 0, -14, 54, 42, 0xa8764a, 0xd9773a);
          F(g, 0x6b4a33, -4, -20, 8, 5);
          shape(g, 0xf2b04e, [-3, -16, 3, -16, 2, -4, -2, -4]);
          oval(g, 0x6b4a33, 0, -2, 14, 5);
          oval(g, 0xf2b04e, 0, -4, 11, 3);
        }),
    },
    grandtree: {
      r: 17,
      art: () =>
        th('grandtree', 172, 150, 8, g => {
          const r = R_('gt');
          for (const [a, b, c, d, w] of [[-34, 2, -10, -30, 14], [30, 4, 10, -28, 14], [-4, 6, 0, -30, 16]]) (wire(g, 0x3a2418, w + 4, a, b, c, d), wire(g, 0x7a4f34, w, a, b - 1, c, d));
          wire(g, 0x3a2418, 46, 0, -20, -4, -110);
          wire(g, 0x7a4f34, 41, 0, -20, -4, -110);
          wire(g, 0x9a6a46, 10, -13, -18, -17, -104);
          wire(g, 0x5a3826, 5, 9, -20, 7, -100);
          oval(g, 0x3a2418, 4, -58, 8, 12);
          oval(g, 0x1f1422, 4, -58, 6, 10);
          for (const [a, b] of [[-86, -150], [84, -156], [-30, -190], [44, -200]]) (wire(g, 0x3a2418, 20, -4, -100, a, b), wire(g, 0x7a4f34, 16, -4, -100, a, b));
          for (const [x, y, rx, ry] of [[-96, -150, 62, 44], [92, -152, 62, 44], [-50, -200, 66, 46], [54, -206, 66, 46], [0, -168, 78, 50], [2, -238, 66, 42]]) bush(g, x, y, rx, ry, 0x5f9a4c, r);
          for (let i = 0; i < 34; i++) {
            const a = r() * TAU,
              d = Math.sqrt(r()),
              x = Math.cos(a) * d * 138,
              y = -186 + Math.sin(a) * d * 72;
            oval(g, 0x8a1f1c, x, y, 6, 6);
            oval(g, 0xe0483a, x - 1, y - 1, 5, 5);
            F(g, 0xffd0b0, x - 3, y - 3, 2, 2);
          }
        }),
    },
    hulk: {
      hw: 78,
      dep: 24,
      art: () =>
        th('hulk', 212, 196, 8, g => {
          const c = 0xc0304a;
          // two masts, one of them leaning, and what is left of the sails
          for (const [x, l, h] of [[-52, -10, 330], [64, 26, 280]]) {
            wire(g, 0x3a2418, 14, x, -90, x + l, -h);
            wire(g, 0x8a5a34, 10, x, -90, x + l, -h);
            for (const [u, w] of [[0.5, 74], [0.78, 52]]) {
              const mx = x + l * u,
                my = -90 - (h - 90) * u;
              wire(g, 0x3a2418, 8, mx - w, my + 5, mx + w, my - 5);
              wire(g, 0xa8764a, 5, mx - w, my + 5, mx + w, my - 5);
              const n = 6;
              for (let i = 0; i < n; i++) {
                const a = mx - w + 4 + (i * (w * 2 - 8)) / n,
                  b = a + (w * 2 - 8) / n;
                shape(g, i % 2 ? 0xf6ead0 : c, [a, my + 6 - i, b, my + 5 - i, b + 4, my + 50 - i * 3 + (i % 3) * 7, a + 3, my + 54 - i * 3]);
              }
              shape(g, 'rgba(22,12,44,.16)', [mx, my, mx + w - 4, my, mx + w, my + 46, mx + 4, my + 50]);
            }
          }
          shape(g, 0x30131b, [-196, -112, -168, -4, 140, 2, 176, -70, 204, -132, 150, -98, -120, -86]);
          g.save();
          g.beginPath();
          for (const [x, y] of [[-190, -108], [-164, -8], [136, -2], [172, -72], [198, -126], [150, -94], [-120, -82]]) g.lineTo(x, y);
          g.clip();
          clad(g, 'plank', c, -200, -134, 410, 140);
          F(g, 0xf6ead0, -200, -72, 410, 9);
          F(g, 0xf2c14e, -200, -74, 410, 2);
          dim(g, 0.2, -200, -40, 410, 50);
          dim(g, 0.18, 90, -134, 120, 140);
          g.restore();
          for (let i = 0; i < 7; i++) (F(g, 0x30131b, -132 + i * 38, -56, 18, 16), F(g, 0xf2c14e, -130 + i * 38, -54, 14, 3), F(g, 0x5a2a3a, -130 + i * 38, -51, 14, 9));
          // a hole people use as a door, and the stern lantern
          oval(g, 0x1f1220, 60, -20, 26, 24);
          wire(g, 0x8a5a34, 5, 34, -40, 84, -30);
          shape(g, 0x7a4f34, [-196, -112, -186, -136, -120, -118, -120, -84]);
          F(g, 0xf2c14e, -192, -134, 60, 4);
          lantern(g, { lamps: [] }, -178, -152);
          oval(g, 0xd9c088, -10, 4, 150, 8);
        }),
    },
    /* ----- glass city ----- */
    mirror: {
      r: 7,
      art: q =>
        th('mirror|' + (q.v || 0), 32, 62, 4, g => {
          cyl(g, 0, 0, 30, 9, 0xe8c9a0, 6);
          cyl(g, 0, -8, 9, 14, 0xd0a878, 2);
          oval(g, 0x8a5a4a, 0, -66, 25, 52);
          oval(g, 0xf0c25e, 0, -67, 23, 50);
          oval(g, 0x8a5a4a, 0, -67, 19, 45);
          oval(g, 0x9fd0e4, 0, -67, 17, 43);
          oval(g, 0xd8f4fa, -5, -76, 9, 28);
          shape(g, 'rgba(255,255,255,.65)', [-10, -58, 4, -100, 9, -98, -5, -50]);
          oval(g, 0xd97aa6, 0, -118, 6, 6);
        }),
    },
    urn: {
      r: 7,
      art: q =>
        th(`urn|${q.v || 0}|${q.c || ''}`, 26, 32, 3, g => {
          const c = rgb(q.c || 0xf3dfb8),
            r = R_('urn' + q.v);
          bush(g, 0, -44, 19, 13, 0x5a8a5a, r, [0xf2a6cc, 0xffffff]);
          oval(g, shade(c, -0.24), 0, -18, 17, 16);
          oval(g, c, -2, -19, 14, 14);
          oval(g, shade(c, 0.3), -6, -24, 5, 6);
          F(g, shade(c, -0.1), -12, -36, 24, 6);
          F(g, shade(c, 0.24), -14, -38, 28, 4);
          F(g, shade(c, -0.24), -10, -4, 20, 4);
          F(g, 0xd97aa6, -15, -20, 30, 3);
        }),
    },
    shards: {
      r: 8,
      light: 34,
      art: q =>
        th('shards|' + (q.v || 0), 40, 52, 5, g => {
          const c = [0xf2a6cc, 0x9fd8f0, 0xc9b0f0][q.v | 0];
          for (const [x, h, w, a] of [[-16, 50, 9, -10], [15, 62, 10, 9], [-2, 92, 13, 1], [6, 40, 8, 16]]) {
            shape(g, shade(c, -0.4), [x - w, 0, x + a - w * 0.7, -h * 0.8, x + a, -h, x + a + w * 0.7, -h * 0.78, x + w, 0]);
            shape(g, c, [x - w + 1, 0, x + a - w * 0.7, -h * 0.78, x + a, -h + 2, x + a * 0.6, 0]);
            shape(g, shade(c, 0.5), [x - w + 2, 0, x + a - w * 0.6, -h * 0.76, x + a - w * 0.2, -h * 0.8, x - w * 0.4, 0]);
          }
        }),
    },
    /* ----- the cold north ----- */
    woodpile: {
      hw: 17,
      dep: 9,
      art: q =>
        th('woodpile|' + (q.v || 0), 46, 32, 4, g => {
          for (let j = 0; j < 4; j++)
            for (let i = 0; i < 6 - (j % 2); i++) {
              const x = -32 + i * 13 + (j % 2) * 6,
                y = -6 - j * 11;
              oval(g, 0x3a2418, x, y, 7, 6.5);
              oval(g, 0xd8b078, x, y, 5, 4.5);
              oval(g, 0xa8764a, x, y, 2.5, 2);
            }
          if (q.v) (F(g, 0xf4f8fd, -37, -52, 70, 7), F(g, 0xc3d2e6, -37, -46, 70, 2));
        }),
    },
    sledge: {
      hw: 17,
      dep: 8,
      art: () =>
        th('sledge', 52, 26, 4, g => {
          wire(g, 0x5a3b28, 5, -40, -2, 34, -2, 46, -14, 40, -20);
          for (const x of [-26, 0, 24]) F(g, 0x7a4a2e, x, -16, 5, 14);
          clad(g, 'plank', 0xa8764a, -40, -22, 72, 9);
          for (let i = 0; i < 4; i++) (oval(g, 0x3a2418, -28 + i * 14, -29, 8, 7), oval(g, 0xd8b078, -28 + i * 14, -29, 5, 4.5));
          for (let i = 0; i < 3; i++) (oval(g, 0x3a2418, -21 + i * 14, -39, 8, 7), oval(g, 0xd8b078, -21 + i * 14, -39, 5, 4.5));
        }),
    },
    snowman: {
      r: 8,
      art: () =>
        th('snowman', 34, 48, 4, g => {
          for (const [y, r] of [[-16, 20], [-46, 15], [-70, 11]]) (oval(g, 0xb4c6dc, 0, y, r, r * 0.92), oval(g, 0xf4f8fd, -2, y - 2, r - 3, r * 0.9 - 3));
          F(g, 0x1b1330, -5, -74, 3, 3);
          F(g, 0x1b1330, 3, -74, 3, 3);
          shape(g, 0xf2893a, [0, -70, 12, -67, 0, -66]);
          F(g, 0xc0304a, -13, -60, 26, 5);
          F(g, 0xc0304a, 6, -58, 6, 15);
          wire(g, 0x5a3b28, 3, -13, -48, -30, -60);
          wire(g, 0x5a3b28, 3, 13, -48, 28, -56);
          F(g, 0x2a2434, -14, -82, 28, 4);
          F(g, 0x3a3444, -9, -96, 18, 15);
        }),
    },
    /* ----- the capital ----- */
    pigeonry: {
      r: 11,
      art: () =>
        th('pigeonry', 44, 92, 5, g => {
          post(g, 0, 0, 92, 0xf0ece0, 11);
          for (const y of [-120, -96]) {
            F(g, 0x26315a, -30, y + 20, 60, 4);
            clad(g, 'board', 0xf0ece0, -26, y - 8, 52, 28);
            for (const x of [-17, 0, 17]) (oval(g, 0x2a2434, x, y + 6, 5, 6), F(g, 0x2a2434, x - 5, y + 7, 10, 6));
            dim(g, 0.18, 12, y - 8, 14, 28);
          }
          shape(g, 0x1a2244, [-36, -126, 0, -166, 36, -126]);
          shape(g, 0x3a4a80, [-32, -128, 0, -162, 2, -128]);
          F(g, 0xf2c14e, -1, -176, 3, 14);
          for (const [x, y] of [[-24, -106], [20, -82], [6, -168]]) (oval(g, 0x8a92a8, x, y, 6, 5), oval(g, 0xb8c0d0, x + 5, y - 4, 3, 3), F(g, 0xf2893a, x + 8, y - 4, 2, 1));
        }),
    },
    postbox: {
      r: 5,
      art: () =>
        th('postbox', 20, 34, 3, g => {
          cyl(g, 0, 0, 24, 44, 0x26315a, 5);
          oval(g, 0x3a4a80, 0, -45, 13, 7);
          oval(g, 0x5a6aa0, -3, -48, 7, 3);
          F(g, 0x120c22, -7, -36, 14, 4);
          F(g, 0xf4ecd8, -8, -26, 16, 11);
          for (const y of [-23, -20]) F(g, 0x8a7a68, -6, y, 12, 1);
          F(g, 0xf2c14e, -12, -42, 24, 2);
        }),
    },
    topiary: { r: 7, art: q => th('topiary|' + (q.v || 0), 30, 52, 3, g => {
      const r = R_('top' + q.v);
      clad(g, 'stone', 0xb0aeb8, -15, -18, 30, 18);
      F(g, 0xd8d6dc, -17, -21, 34, 4);
      F(g, 0x6b4a33, -3, -34, 6, 14);
      if (q.v) for (const [y, s] of [[-42, 19], [-64, 14], [-82, 9]]) bush(g, 0, y, s, s * 0.8, 0x4c7a40, r);
      else {
        shape(g, 0x35583a, [-19, -28, 0, -100, 19, -28]);
        shape(g, 0x4c7a40, [-16, -30, 0, -96, 6, -30]);
        for (let i = 0; i < 50; i++) {
          const u = r();
          F(g, r.pick([0x35583a, 0x5a8a48, 0x6f9f54]), r.r(-15, 11) * u, -98 + u * 68, 4, 2);
        }
      }
    }) },
    /* ----- the storm island ----- */
    drum: {
      r: 11,
      act: 'drum',
      art: q =>
        th(`drum|${q.v || 0}`, 44, 48, 6, g => {
          const big = q.v ? 0.72 : 1,
            w = 60 * big,
            h = 56 * big,
            c = [0xb5413a, 0x3f6f80, 0xc9862c, 0x6a4a80][q.v | 0];
          cyl(g, 0, 0, w, h, c, 11 * big);
          const z = [];
          for (let i = 0; i <= 8; i++) z.push(-w / 2 + (i * w) / 8, (i % 2 ? -h + 10 : -6) + Math.sin((i / 8) * Math.PI) * 8);
          wire(g, 0x3a2418, 4, ...z);
          wire(g, 0xf2dcae, 2, ...z);
          oval(g, 0x4a2a1a, 0, -h, w / 2 + 3, 13 * big);
          oval(g, 0xe0c890, 0, -h - 1, w / 2, 11 * big);
          oval(g, 0xf8ecca, -4, -h - 3, w * 0.34, 6 * big);
          wire(g, 0x8a5a34, 4, 6, -h - 4, 26 * big, -h - 24);
          oval(g, 0xf3ead6, 27 * big, -h - 25, 5, 5);
        }),
    },
    totem: {
      r: 9,
      art: q =>
        th('totem|' + (q.v || 0), 48, 86, 5, g => {
          const cs = [0xb5653a, 0xd99a4a, 0x8a4a34];
          for (let i = 0; i < 3; i++) {
            const y = -i * 46;
            clad(g, 'board', cs[(i + (q.v | 0)) % 3], -18, y - 46, 36, 46);
            dim(g, 0.2, 8, y - 46, 10, 46);
            F(g, 0x3a2418, -20, y - 48, 40, 4);
            for (const x of [-10, 4]) (F(g, 0x2a1424, x, y - 38, 7, 8), F(g, 0xffe08a, x + 1, y - 37, 4, 5));
            F(g, 0x2a1424, -11, y - 20, 22, 8);
            for (let k = -9; k < 10; k += 6) F(g, 0xf6ead0, k, y - 20, 3, 4);
            F(g, 0xf2c14e, -2, y - 30, 4, 7);
          }
          shape(g, 0x3f6f80, [-18, -138, -46, -156, -40, -132, -18, -118]);
          shape(g, 0x3f6f80, [18, -138, 46, -156, 40, -132, 18, -118]);
          shape(g, 0xf2c14e, [-14, -140, -20, -160, -4, -148, 0, -168, 4, -148, 20, -160, 14, -140]);
        }),
    },
    rod: {
      r: 6,
      art: () =>
        th('rod', 40, 116, 5, g => {
          clad(g, 'stone', 0x7a6a76, -18, -14, 36, 16);
          cyl(g, 0, -10, 9, 196, 0x9a6a3e, 3);
          for (let y = -190; y < -20; y += 18) (F(g, 0x5a3420, -8, y, 16, 5), F(g, 0xf2b04e, -8, y, 16, 1));
          for (const s of [-1, 1]) wire(g, 0x8a5a34, 4, 0, -196, s * 16, -210, s * 14, -222);
          wire(g, 0xffe9a0, 3, 0, -200, 0, -228);
        }),
    },
    /* ----- the free city ----- */
    skullpole: {
      r: 4,
      art: () =>
        th('skullpole', 26, 60, 3, g => {
          post(g, 0, 0, 88, 0x3a2c3a, 6);
          wire(g, 0x3a2c3a, 4, -16, -72, 16, -78);
          oval(g, 0xb8ac98, 0, -98, 13, 12);
          oval(g, 0xf0e8d4, -2, -100, 10, 9);
          F(g, 0x1b1330, -7, -101, 5, 6);
          F(g, 0x1b1330, 2, -101, 5, 6);
          F(g, 0xf0e8d4, -6, -90, 12, 5);
          for (const x of [-4, 0, 4]) F(g, 0x1b1330, x, -89, 1, 4);
          F(g, 0xc0304a, -12, -110, 24, 5);
          F(g, 0xc0304a, 9, -107, 9, 4);
        }),
    },
    still: {
      r: 14,
      art: () =>
        th('still', 60, 58, 5, g => {
          clad(g, 'brick', 0x8a5a4a, -40, -16, 44, 18);
          F(g, 0x241424, -28, -12, 20, 12);
          F(g, 0xff8a3c, -25, -8, 14, 7);
          oval(g, 0x7a3f20, -18, -40, 25, 26);
          oval(g, 0xd98a4a, -20, -43, 21, 22);
          oval(g, 0xffd0a0, -28, -52, 8, 9);
          wire(g, 0x7a3f20, 9, -18, -66, -16, -84, 6, -92, 30, -74, 30, -44);
          wire(g, 0xd98a4a, 5, -18, -66, -16, -84, 6, -92, 30, -74, 30, -44);
          barrel(g, 30, 0, 30, 38, 0x8a5c34, 0x3f86a8);
        }),
      steam: [-9, 46],
    },
    posters: {
      hw: 22,
      dep: 5,
      art: () =>
        th('posters', 58, 48, 4, g => {
          clad(g, 'board', 0x5a4a5e, -48, -74, 96, 74);
          F(g, 0x8a7a90, -50, -78, 100, 5);
          const r = R_('posters');
          for (const [x, y, s] of [[-42, -68, 1], [-14, -70, 1.1], [18, -66, 1], [-34, -34, 0.9], [2, -34, 0.95]]) {
            const w = 24 * s,
              h = 30 * s;
            dim(g, 0.34, x + 2, y + 2, w, h);
            F(g, r.pick([0xf0dfb0, 0xe4cf98, 0xf4e8c8]), x, y, w, h);
            F(g, 0x5a3a20, x + 3, y + 2, w - 6, 3);
            F(g, 0xb8a070, x + 4, y + 7, w - 8, 13 * s);
            oval(g, r.pick([0x8a5636, 0xe0b088, 0xc98d5e]), x + w / 2, y + 13 * s, 5, 5);
            F(g, r.pick([0x2a1c30, 0xb5452c, 0xe0c070]), x + w / 2 - 5, y + 8 * s, 10, 3);
            F(g, 0x5a3a20, x + 5, y + h - 7, w - 10, 3);
          }
        }),
    },
    /* ----- the bell's island ----- */
    bellpiece: {
      r: 14,
      light: 44,
      art: q =>
        th('bellpiece|' + (q.v || 0), 66, 46, 6, g => {
          const flip = q.v ? -1 : 1;
          g.scale(flip, 1);
          shape(g, 0x5a441a, [-52, 0, -44, -54, -20, -82, 6, -64, 20, -70, 38, -40, 30, -18, 54, 0]);
          shape(g, 0xb08a34, [-48, -2, -41, -52, -20, -78, 2, -60, -2, -30, 6, -2]);
          shape(g, 0xe8c860, [-46, -4, -40, -50, -24, -70, -26, -30, -30, -4]);
          for (let y = -60; y < -8; y += 17) wire(g, 0x6a5020, 2, -42, y, -12, y + 5, 14, y + 1);
          oval(g, 0x3fb8b0, -8, 0, 40, 6);
          oval(g, 0x8ff0e0, -14, -1, 22, 3);
        }),
    },
    bellrack: {
      hw: 17,
      dep: 6,
      act: 'bells',
      art: () =>
        th('bellrack', 50, 54, 4, g => {
          for (const x of [-38, 38]) post(g, x, 0, 84, 0x8fa8a0, 8);
          F(g, 0x5a7a74, -46, -92, 92, 9);
          F(g, 0xc9d6c0, -46, -92, 92, 3);
        }),
      over(g, x, y, now, q) {
        [[-12, 9], [0, 12], [12, 8]].forEach(([a, h], i) => {
          const s = Math.sin(now * (1.2 + i * 0.3) + i + q.x) * (q.rung > now ? 3 : 0.7),
            bx = x + a + s,
            by = y - 40;
          g.fillStyle = '#4a3a1a';
          g.fillRect(x + a - 0.5, by - 2, 1, 4);
          g.fillStyle = '#6a5020';
          g.fillRect(bx - 4, by + 2, 8, h);
          g.fillRect(bx - 5.5, by + h, 11, 3);
          g.fillStyle = '#e8c860';
          g.fillRect(bx - 3, by + 2.5, 3, h);
          g.fillRect(bx - 4.5, by + h + 0.5, 6, 1.5);
        });
      },
    },
    candles: {
      r: 6,
      light: 46,
      art: () =>
        th('candles', 32, 20, 5, g => {
          oval(g, 0x7a8a80, 0, 0, 25, 9);
          oval(g, 0xb8c8b8, 0, -3, 24, 8);
          for (const [x, y, h] of [[-15, -2, 14], [-6, 2, 20], [4, -5, 24], [12, 1, 13], [-1, 4, 10], [19, -3, 9]]) {
            F(g, 0xd8ccb0, x - 2, y - h, 5, h);
            F(g, 0xfaf4e6, x - 2, y - h, 3, h);
            F(g, 0xff9a3c, x - 1, y - h - 6, 3, 5);
            F(g, 0xfffbd0, x, y - h - 5, 1, 4);
          }
        }),
    },
    obelisk: {
      r: 11,
      light: 40,
      art: q =>
        th('obelisk|' + (q.v || 0), 38, 86, 5, g => {
          clad(g, 'stone', 0xa8bcb0, -26, -12, 52, 14);
          shape(g, 0x8fa8a0, [-19, -12, -13, -138, 0, -158, 13, -138, 19, -12]);
          shape(g, 0xc9d6c0, [-17, -12, -12, -136, 0, -154, 2, -12]);
          for (let i = 0; i < 6; i++) F(g, 0x4fd0c0, -7, -124 + i * 18, [12, 8, 14, 9, 13, 7][i], 3);
        }),
    },
  };
  return Object.assign(T_, { _: { th, oval, cyl, barrel, crate, sack, post, bush, GOODS, flutter, flagOf, R_ } });
})();
