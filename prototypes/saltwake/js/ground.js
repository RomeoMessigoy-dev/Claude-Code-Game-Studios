/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake ground: paints the land, cliffs, docks and floors in tiles that are drawn once and kept,
   and the living water underneath them. */
'use strict';
const packC = c => 0xff000000 | ((c & 255) << 16) | (c & 0xff00) | ((c >> 16) & 255);
const GROUND = (() => {
  const TN = 128,
    B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);
  /* ---------- textures: tiles of tone numbers, 0 dark to 7 light, shared by every island ---------- */
  const tileNoise = (cw, ch, seed) => {
    const nx = TN / cw,
      ny = TN / ch,
      r = RNG(seed),
      g = Array.from({ length: nx * ny }, () => r() * 2 - 1),
      o = new Float32Array(TN * TN),
      q = (a, b) => g[(b % ny) * nx + (a % nx)];
    for (let y = 0; y < TN; y++)
      for (let x = 0; x < TN; x++) {
        const gx = x / cw,
          gy = y / ch,
          ix = gx | 0,
          iy = gy | 0,
          u = (gx - ix) ** 2 * (3 - 2 * (gx - ix)),
          v = (gy - iy) ** 2 * (3 - 2 * (gy - iy));
        o[y * TN + x] = lerp(lerp(q(ix, iy), q(ix + 1, iy), u), lerp(q(ix, iy + 1), q(ix + 1, iy + 1), u), v);
      }
    return o;
  };
  /** Soft blotches with no grain to them: a handful of waves running every which way, made to repeat without a seam. kx and ky set how fine. */
  const waves = (seed, kx, ky, n = 11) => {
    const r = RNG(seed),
      o = new Float32Array(TN * TN),
      w = [];
    while (w.length < n) {
      const a = r() * TAU,
        d = 0.55 + r() * 0.45,
        i = Math.round(Math.cos(a) * kx * d),
        j = Math.round(Math.sin(a) * ky * d);
      if (i || j) w.push([(i * TAU) / TN, (j * TAU) / TN, r() * TAU]);
    }
    const k = 1.3 / Math.sqrt(n);
    for (let y = 0; y < TN; y++)
      for (let x = 0; x < TN; x++) {
        let v = 0;
        for (const q of w) v += Math.cos(q[0] * x + q[1] * y + q[2]);
        o[y * TN + x] = v * k;
      }
    return o;
  };
  const tex = (seed, fn) => {
    const t = new Uint8Array(TN * TN).fill(4),
      put = (x, y, v) => (t[((y & 127) << 7) | (x & 127)] = v);
    fn(put, RNG(seed), t);
    return t;
  };
  const speck = (put, r, n, v) => {
    for (let i = 0; i < n; i++) put(r.i(0, 127), r.i(0, 127), v);
  };
  const mottle = (t, n, a, b) => {
    for (let i = 0; i < t.length; i++) {
      const v = n[i] + B4[((i >> 7) & 3) * 4 + (i & 3)] * 0.5;
      if (v > a) t[i] = 5;
      else if (v < -a) t[i] = 3;
      if (b && v > b) t[i] = 6;
    }
  };
  const TEX = {
    grass: tex(3, (put, r, t) => {
      mottle(t, waves(5, 7, 8, 14), 0.72);
      for (let i = 0; i < 92; i++) {
        const x = r.i(0, 127),
          y = r.i(0, 127);
        if (r.chance(0.5)) {
          put(x, y, 2);
          put(x + 1, y, 2);
          put(x + 2, y, 2);
          put(x, y - 1, 6);
          put(x + 2, y - 1, 6);
          put(x + 1, y - 1, 3);
          put(x - 1, y - 2, 6);
          put(x + 3, y - 2, 6);
          put(x + 1, y - 2, 6);
        } else {
          put(x, y, 2);
          put(x + 1, y, 2);
          put(x, y - 1, 6);
          put(x + 2, y - 1, 5);
        }
      }
      speck(put, r, 120, 5);
      speck(put, r, 60, 3);
    }),
    sand: tex(7, (put, r, t) => {
      mottle(t, waves(9, 4, 9, 12), 0.8);
      for (let i = 0; i < 26; i++) {
        const x = r.i(0, 127),
          y = r.i(0, 127),
          n = r.i(6, 16);
        for (let k = 0; k < n; k++) {
          const q = Math.round(Math.sin((k / n) * 3.1) * 1.6);
          put(x + k, y - q, 3);
          put(x + k, y + 1 - q, 5);
        }
      }
      speck(put, r, 70, 6);
      speck(put, r, 50, 2);
    }),
    dirt: tex(11, (put, r, t) => {
      mottle(t, waves(13, 6, 8, 12), 0.72);
      for (let i = 0; i < 40; i++) {
        const x = r.i(0, 127),
          y = r.i(0, 127),
          w = r.i(2, 4);
        for (let k = 0; k < w; k++) {
          put(x + k, y, 6);
          put(x + k, y + 1, 5);
          put(x + k + 1, y + 2, 2);
        }
      }
      speck(put, r, 90, 3);
      speck(put, r, 40, 2);
    }),
    stones: tex(17, (put, r, t) => {
      // courses of flagstones, each with its own tone and a lit top edge
      for (let row = 0; row < 8; row++) {
        const y0 = row * 16;
        let x = r.i(0, 9);
        const x9 = x + 128;
        while (x < x9) {
          const w = Math.min(x9 - x, r.i(14, 26)),
            ww = x9 - x - w < 10 ? x9 - x : w,
            q = r.pick([4, 4, 5, 3]);
          for (let j = 0; j < 16; j++)
            for (let i = 0; i < ww; i++) {
              const e = i === 0 || j === 0,
                c = (i < 2 && j < 2) || (i > ww - 2 && j < 2) || (i < 2 && j > 14);
              put(x + i, y0 + j, e || c ? 1 : j === 1 || i === 1 ? Math.min(7, q + 2) : j === 15 || i === ww - 1 ? q - 1 : q);
            }
          if (r.chance(0.35)) {
            let a = x + r.i(4, ww - 4),
              b = y0 + 2;
            for (let k = 0; k < 9; k++) {
              put(a, b, 2);
              b++;
              a += r.i(-1, 1);
            }
          }
          for (let k = 0; k < 4; k++) put(x + r.i(3, ww - 3), y0 + r.i(3, 13), q + (r.chance(0.5) ? 1 : -1));
          x += ww;
        }
      }
    }),
    rock: tex(19, (put, r, t) => {
      const P_ = Array.from({ length: 24 }, () => [r.i(0, 127), r.i(0, 127), r.pick([3, 4, 4, 5])]);
      for (let y = 0; y < TN; y++)
        for (let x = 0; x < TN; x++) {
          let a = 1e9,
            b = 1e9,
            k = 0,
            ax = 0,
            ay = 0;
          for (let i = 0; i < P_.length; i++) {
            let dx = x - P_[i][0],
              dy = (y - P_[i][1]) * 1.3;
            dx -= 128 * Math.round(dx / 128);
            dy -= 166 * Math.round(dy / 166);
            const d = Math.hypot(dx, dy);
            if (d < a) {
              b = a;
              a = d;
              k = i;
              ax = dx;
              ay = dy;
            } else if (d < b) b = d;
          }
          const e = b - a;
          put(x, y, e < 1.6 ? 2 : e < 3.4 && ax + ay < 0 ? 6 : P_[k][2]);
        }
      speck(put, r, 90, 5);
      speck(put, r, 60, 3);
    }),
    face: tex(23, (put, r, t) => {
      const n = tileNoise(8, 32, 27),
        m = tileNoise(16, 16, 29);
      for (let y = 0; y < TN; y++)
        for (let x = 0; x < TN; x++) {
          const v = n[y * TN + x] + m[y * TN + x] * 0.4;
          put(x, y, v > 0.5 ? 5 : v < -0.45 ? 2 : v < -0.7 ? 1 : 4);
        }
      for (let i = 0; i < 26; i++) {
        let x = r.i(0, 127),
          y = r.i(0, 127);
        for (let k = 0; k < r.i(8, 22); k++) {
          put(x, y, 1);
          put(x + 1, y, 5);
          y++;
          if (r.chance(0.3)) x += r.i(-1, 1);
        }
      }
    }),
    planks: tex(31, (put, r) => {
      for (let row = 0; row < 16; row++) {
        const q = r.pick([4, 4, 5, 3]),
          s = r.i(0, 127);
        for (let x = 0; x < 128; x++) {
          for (let j = 0; j < 8; j++) put(x, row * 8 + j, j === 0 ? 1 : j === 1 ? q + 1 : j === 7 ? q - 1 : q);
          if ((x + s) % 64 === 0) for (let j = 1; j < 8; j++) put(x, row * 8 + j, 1);
          if ((x + s) % 64 === 3 || (x + s) % 64 === 61) put(x, row * 8 + 4, 1);
        }
        for (let k = 0; k < 5; k++) {
          const x = r.i(0, 127),
            y = row * 8 + r.i(2, 6),
            n = r.i(5, 18);
          for (let i = 0; i < n; i++) put(x + i, y, q - 1);
        }
      }
    }),
    slab: tex(37, (put, r, t) => {
      mottle(t, waves(39, 8, 8, 12), 0.6);
      for (let i = 0; i < 22; i++) {
        let x = r.i(0, 127),
          y = r.i(0, 127);
        for (let k = 0; k < r.i(8, 26); k++) {
          put(x, y, 2);
          put(x, y + 1, 5);
          x++;
          if (r.chance(0.4)) y += r.i(-1, 1);
        }
      }
      for (let i = 0; i < 26; i++) {
        const x = r.i(0, 127),
          y = r.i(0, 127);
        put(x, y, 6);
        put(x + 1, y, 6);
        put(x + 1, y + 1, 2);
        put(x + 2, y + 1, 2);
      }
      speck(put, r, 90, 3);
    }),
    ice: tex(41, (put, r, t) => {
      mottle(t, tileNoise(32, 32, 43), 0.3);
      for (let i = 0; i < 12; i++) {
        const x = r.i(0, 127),
          y = r.i(0, 127),
          n = r.i(5, 14);
        for (let k = 0; k < n; k++) {
          put(x + k, y - k, 7);
          put(x + k + 1, y - k, 6);
        }
      }
      for (let i = 0; i < 6; i++) {
        let x = r.i(0, 127),
          y = r.i(0, 127);
        for (let k = 0; k < 24; k++) {
          put(x, y, 2);
          x += r.i(0, 1);
          y += r.i(-1, 1);
        }
      }
    }),
    bed: tex(47, (put, r, t) => {
      const n = tileNoise(32, 16, 49);
      for (let y = 0; y < TN; y++)
        for (let x = 0; x < TN; x++) {
          const v = Math.sin((y * 0.39 + n[y * TN + x] * 5) * 1);
          put(x, y, v > 0.86 ? 6 : v > 0.6 ? 5 : v < -0.9 ? 3 : 4);
        }
      speck(put, r, 80, 6);
    }),
    lava: tex(53, (put, r, t) => {
      const a = tileNoise(32, 32, 55),
        b = tileNoise(16, 16, 57);
      for (let i = 0; i < t.length; i++) {
        const v = Math.abs(a[i] + b[i] * 0.45);
        t[i] = v < 0.06 ? 7 : v < 0.13 ? 6 : v < 0.24 ? 5 : v < 0.34 ? 3 : b[i] > 0.2 ? 1 : 0;
      }
    }),
  };
  /** Eight tones around a colour: shadows cool, lights warm. */
  const tones = c => Uint32Array.from([-0.5, -0.36, -0.22, -0.08, 0, 0.1, 0.22, 0.42].map(v => packC(v < 0 ? mixC(c, 0x1c1440, -v) : mixC(c, 0xfff0c8, v))));
  const LAVA = Uint32Array.from([0x3a1a26, 0x4a2028, 0x5a2226, 0x7a2c22, 0xb83a20, 0xe4572e, 0xff8f36, 0xffe08a].map(packC));
  /* Laid paving. Each pattern takes a point in art pixels and answers with a tone, plus 8 when the second colour is wanted. */
  const LAID = {
    check(x, y) {
      const a = x & 31,
        b = y & 31,
        c = ((x >> 5) + (y >> 5)) & 1 ? 8 : 0;
      if (!a || !b) return 1 + c;
      if (a === 1 || b === 1) return 5 + c;
      return (hash2(x >> 1, y >> 1) > 0.94 ? 3 : 4) + c;
    },
    slab(x, y) {
      const row = y >> 5,
        o = row & 1 ? 24 : 0,
        a = (x + o) % 48,
        b = y & 31,
        q = hash2(((x + o) / 48) | 0, row),
        c = q > 0.62 ? 8 : 0;
      if (a < 0 || !a || !b) return 1;
      if (a === 1 || b === 1) return 6 + c;
      if (a === 47 || b === 31) return 3 + c;
      return (hash2(x, y >> 1) > 0.965 ? 3 : q < 0.2 ? 5 : 4) + c;
    },
    plate(x, y) {
      const a = x & 31,
        b = y & 31,
        q = hash2(x >> 5, y >> 5);
      if (!a || !b) return 0;
      if (a === 1 || b === 1) return 6;
      if ((a === 5 || a === 27) && (b === 5 || b === 27)) return 7;
      if ((a === 6 || a === 28 || a === 5 || a === 27) && (b === 6 || b === 28)) return 1;
      if (q > 0.55 && ((a + b) & 7) < 2 && a > 7 && a < 25 && b > 7 && b < 25) return 5;
      return q < 0.3 ? 12 : 4;
    },
    diamond(x, y) {
      const u = (x + y) & 31,
        v = (x - y) & 31,
        c = (((x + y) >> 5) + ((x - y) >> 5)) & 1 ? 8 : 0;
      if (u < 1 || v < 1) return 1;
      if (u === 2 || v === 30) return 6 + c;
      return (hash2(x >> 1, y >> 1) > 0.93 ? 5 : 4) + c;
    },
    ring(x, y) {
      const row = y >> 4,
        o = row & 1 ? 12 : 0,
        a = (x + o) % 24,
        b = y & 15,
        q = hash2(((x + o) / 24) | 0, row);
      if (!a || !b) return 1;
      if (a === 1 || b === 1) return 6;
      return q > 0.8 ? 12 : q < 0.25 ? 5 : 4;
    },
  };
  function inks(p) {
    if (p.ink) return p.ink;
    const cobble = mixC(p.path, 0xffffff, 0.06);
    return (p.ink = {
      g1: tones(p.g1),
      g2: tones(p.g2),
      sand: tones(p.sand),
      wet: tones(mixC(p.sand, 0x4a5a78, 0.38)),
      path: tones(p.path),
      stone: tones(cobble),
      rock: tones(p.rock),
      top: tones(mixC(p.rock, 0xfff4dc, 0.12)),
      dock: tones(0xa57d55),
      deck: tones(0xb98d60),
      rail: tones(0x7a4f34),
      ice: tones(0xa8d2e8),
      wall: tones(shade(p.rock, 0.06)),
      dark: tones(shade(p.rock, -0.6)),
      soil: tones(mixC(p.path, 0x5a3b28, 0.62)),
      t1: tones(rgb(p.tile ? p.tile[0] : mixC(p.path, 0xffffff, 0.12))),
      t2: tones(rgb(p.tile ? p.tile[1] : p.path)),
      lay: LAID[(p.tile && p.tile[2]) || 'slab'],
    });
  }

  /* ---------- small things lying about ---------- */
  const DOT = {
    flower: ['.p.', 'pyp', '.p.', '.g.'],
    bloom: ['p.p.', 'pyp.', '.g.p', '.ggy', '.g.g'],
    clover: ['.g.g', 'gGgG', '.gg.', '..g.'],
    fern: ['g...g', '.g.g.', 'gGgGg', '.gGg.', '..g..'],
    stone: ['.ll..', 'lmmd.', 'mmmdd', '.ddd.'],
    pebble: ['ll.', 'mmd', '.d.'],
    shell: ['.ww.', 'wpwp', '.pw.'],
    star: ['..o..', '.ooo.', 'ooooo', '.o.o.'],
    drift: ['b.......', 'bbbbbbb.', '.cccccbb', '......cc'],
    shroom: ['.ppp.', 'pwpwp', '.wwd.', '..w..'],
    glow: ['.c.', 'cwc', '.c.'],
    twig: ['b..b.', '.bb..', '..bbb', '.b...'],
    ember: ['.o.', 'oyo', 'dod'],
    slag: ['.dd..', 'dddo.', 'ddodd', '.ddd.'],
    glass: ['..w.', '.pw.', '.pwp', 'dppp', '.dd.'],
    ticket: ['ppppp', 'pwwwp', 'ppppp'],
    confetti: ['p..y', '..c.', 'y..p', '.c..'],
    apple: ['..g.', '.rr.', 'rwrr', 'rrrd', '.dd.'],
    paper: ['wwww.', 'wddw.', 'wwwww', '.wddw', '.wwww'],
    scorch: ['..d...', '.dddd.', 'dddddd', '..ddd.'],
    snowy: ['.ww..', 'wwwww', '.sss.'],
    note: ['.dd', '.d.', 'dd.', 'dd.'],
    bottle: ['.g..', '.gG.', 'gGg.', 'ggd.'],
    bone: ['w..w.', '.wwww', 'w..w.'],
    puddle: ['.ccccc..', 'cwcccccc', 'cccccwcc', '..cccc..'],
    rope: ['.bbb.', 'b...b', 'bbb.b', '...bb'],
    feather: ['...w', '..wd', '.wd.', 'd...'],
    thistle: ['.p.p', 'ppp.', '.gp.', 'gg..', '.g..'],
  };
  const DOTC = { g: 0x4a7a3a, G: 0x7fb052, y: 0xffe08a, l: 0xc8c4c0, m: 0x9a96a0, d: 0x4a4258, w: 0xfaf4e6, o: 0xf2894a, b: 0x8a6440, c: 0x7fd8e0, r: 0xd9402f, p: 0xf3a6b8, s: 0xa9bccf };
  const LITTER = {
    brinehook: [['flower', 0xffe08a], ['clover'], ['stone'], ['rope'], ['fern']],
    thistledown: [['thistle', 0xb07ad9], ['flower', 0xfaf4e6], ['clover'], ['bloom', 0xf3a6b8], ['clover']],
    tombola: [['confetti', 0xe4478a], ['ticket', 0xe4572e], ['flower', 0xe4478a], ['confetti', 0x7ad0e0]],
    lanternfen: [['shroom', 0x9a7ad0], ['glow'], ['fern'], ['puddle'], ['shroom', 0xd0607a]],
    cinderquay: [['ember'], ['slag'], ['stone'], ['slag']],
    orchardback: [['apple'], ['bloom', 0xf3a6b8], ['clover'], ['flower', 0xfaf4e6], ['fern']],
    vireglass: [['glass', 0xf2a6cc], ['pebble'], ['glass', 0x9fd8f0]],
    hollowpine: [['snowy'], ['twig'], ['stone'], ['snowy']],
    paperwick: [['paper'], ['flower', 0xfaf4e6], ['clover'], ['feather']],
    kettledrum: [['scorch'], ['note'], ['fern'], ['stone'], ['flower', 0xf2894a]],
    gloamharbour: [['bottle'], ['fern'], ['flower', 0x9a7ad0], ['bone']],
    toll: [['glow'], ['shell', 0x7fd8e0], ['fern'], ['stone']],
    nowhere: [['bone'], ['glow']],
    wreckchoir: [['bone'], ['rope'], ['twig'], ['fern']],
    hermit: [['bloom', 0xf2c14e], ['clover'], ['shroom', 0xd9402f], ['fern']],
  };
  const BEACH = [['shell', 0xf3a6b8], ['star'], ['pebble'], ['shell', 0xf2c14e], ['drift'], ['pebble']],
    CAVED = [['pebble'], ['bone'], ['stone'], ['pebble']],
    SEABED = [['star'], ['shell', 0xf3a6b8], ['pebble'], ['shell', 0xb07ad9]];

  /* ---------- painting ---------- */
  const M = 16,
    W = CH + M * 2,
    gt = new Uint8Array(W * W), // tile kind
    gi = new Uint8Array(W * W), // island
    dl = new Uint8Array(W * W), // water: steps to land; land: steps to water (thirds of a unit)
    dd = new Uint8Array(W * W), // shallows: steps to the deep
    dn = new Uint8Array(W * W), // same kind continues this far down
    up = new Uint8Array(W * W);
  const wet = t => t <= 1 || t === T.VOID;
  /** Two-pass distance to the nearest cell where `f` flips. */
  function spread(o, f) {
    for (let y = 0; y < W; y++)
      for (let x = 0; x < W; x++) {
        const q = y * W + x,
          v = f(gt[q]);
        o[q] = (x && f(gt[q - 1]) !== v) || (x < W - 1 && f(gt[q + 1]) !== v) || (y && f(gt[q - W]) !== v) || (y < W - 1 && f(gt[q + W]) !== v) ? 1 : 250;
      }
    for (let y = 1; y < W; y++)
      for (let x = 1; x < W - 1; x++) {
        const q = y * W + x;
        o[q] = Math.min(o[q], o[q - 1] + 3, o[q - W] + 3, o[q - W - 1] + 4, o[q - W + 1] + 4);
      }
    for (let y = W - 2; y >= 0; y--)
      for (let x = W - 2; x > 0; x--) {
        const q = y * W + x;
        o[q] = Math.min(o[q], o[q + 1] + 3, o[q + W] + 3, o[q + W + 1] + 4, o[q + W - 1] + 4);
      }
  }
  const SEA = {
    foam: packC(0xeefbf6),
    near: 0x9fe8dc,
    mid: 0x5fc8c6,
    far: 0x3b9fb5,
    edge: 0x2f7fa3,
  };
  /** Colour with see-through: the moving water shows underneath. */
  const veil = (c, a) => ((packC(c) & 0xffffff) | ((a * 255) << 24)) >>> 0;
  const img = new ImageData(CH * 2, CH * 2),
    D = new Uint32Array(img.data.buffer),
    spare = [],
    OPEN = { open: 1 };
  /**
   * Paint one square of ground, a step at a time: every yield is a chance to stop until the next frame. All squares
   * share one set of work buffers, so only one of these can be under way; see `work`.
   */
  function* painting(z, cx, cy) {
    const X0 = cx * CH,
      Y0 = cy * CH,
      world = z.kind === 'world',
      deflt = z.pal[0] || z.pal[1],
      N = CH * 2;
    let sea = 0,
      dry = 0;
    for (let y = 0; y < W; y += 40) {
      const n = survey(z, X0, Y0, world, y, y + 40);
      sea += n;
      dry += W * 40 - n;
      yield;
    }
    if (!dry && (world || z.kind === 'deck')) return OPEN;
    const toLand = t => wet(t) || t === T.DOCK || t === T.RAIL;
    if (sea) {
      spread(dl, toLand);
      yield;
      spread(dd, t => t === T.DEEP || t === T.VOID);
    } else {
      if (gt.includes(T.SHAL)) spread(dl, toLand);
      else dl.fill(250);
      dd.fill(250);
    }
    yield;
    runs();
    yield;
    for (let j = 0; j < N; j += 16) {
      tint(z, X0, Y0, world, deflt, j, j + 16);
      yield;
    }
    litter(z, X0, Y0, world, deflt);
    yield;
    const c = spare.pop() || mkCanvas(N, N);
    c.getContext('2d').putImageData(img, 0, 0);
    // does any of the moving water show through?
    let wetIn = false;
    for (let i = 0; i < D.length && !wetIn; i += 3) wetIn = D[i] >>> 24 < 255;
    return { c, foam: lace(X0, Y0), wet: wetIn };
  }
  let job = null;
  /** Go on painting this square until it is done or the time is up. Returns it when finished. */
  function work(z, k, cx, cy, until) {
    if (!job || job.z !== z || job.k !== k) job = { z, k, it: painting(z, cx, cy) };
    for (;;) {
      const r = job.it.next();
      if (r.done) {
        job = null;
        return r.value;
      }
      if (performance.now() >= until) return null;
    }
  }
  const paint = (z, cx, cy) => work(z, cx + cy * 1000, cx, cy, Infinity);
  /** Look up what lies under rows y0 to y1. Returns how much of it is deep water. */
  function survey(z, X0, Y0, world, y0, y1) {
    let sea = 0;
    for (let y = y0; y < y1; y++)
      for (let x = 0; x < W; x++) {
        const q = y * W + x,
          t = typeAt(z, X0 + x - M, Y0 + y - M);
        gt[q] = t;
        if (t === T.DEEP || t === T.VOID) sea++;
        gi[q] = world ? islAt(z, X0 + x - M, Y0 + y - M) : 0;
      }
    return sea;
  }
  /** How far each kind of ground goes on, downward and upward. */
  function runs() {
    for (let x = 0; x < W; x++) {
      dn[(W - 1) * W + x] = 40;
      for (let y = W - 2; y >= 0; y--) {
        const q = y * W + x;
        dn[q] = gt[q] === gt[q + W] ? Math.min(250, dn[q + W] + 1) : 0;
      }
      up[x] = 40;
      for (let y = 1; y < W; y++) {
        const q = y * W + x;
        up[q] = gt[q] === gt[q - W] ? Math.min(250, up[q - W] + 1) : 0;
      }
    }
  }
  /** Colour rows j0 to j1 of the picture. */
  function tint(z, X0, Y0, world, deflt, j0, j1) {
    const N = CH * 2,
      veils = z.veils || (z.veils = {});
    const V = id =>
      veils[id] ||
      (veils[id] = (() => {
        const fen = id === 'lanternfen',
          q = (c, a) => veil(fen ? mixC(c, 0x3f5f4a, 0.5) : c, a);
        return {
          a: q(SEA.near, 0.86),
          b: q(SEA.mid, 0.74),
          c: q(SEA.far, 0.66),
          d: q(SEA.edge, 0.5),
          e: q(SEA.edge, 0.24),
          sh: veil(0x0c2a48, 0.42),
          foam: SEA.foam,
        };
      })());
    for (let j = j0; j < j1; j++) {
      const v = (j >> 1) + M,
        y = Y0 + (j >> 1),
        py = Y0 * 2 + j,
        ty = (py & 127) << 7;
      for (let i = 0; i < N; i++) {
        const q = v * W + (i >> 1) + M,
          x = X0 + (i >> 1),
          px = X0 * 2 + i,
          a = gt[q - W],
          b = gt[q + W],
          l = gt[q - 1],
          r = gt[q + 1];
        let t = gt[q];
        if (a !== b && l !== r) {
          // round the corners of the coarse map
          const n = i & 1 ? (j & 1 ? (r === b ? b : t) : r === a ? a : t) : j & 1 ? (l === b ? b : t) : l === a ? a : t;
          if (n !== t && !RIGID[n] && !RIGID[t]) t = n;
        }
        const pal = world ? z.pal[gi[q]] || deflt : deflt,
          I = inks(pal),
          tx = ty | (px & 127),
          by = B4[(j & 3) * 4 + (i & 3)];
        let k;
        switch (t) {
          case T.DEEP:
          case T.VOID: {
            const n = nz(N3, x >> 1, y >> 1) + by * 0.3;
            k = dd[q] < 14 + by * 14 && t === T.DEEP ? V(pal.id).e : 0;
            if (gt[q - W * 5] === T.DOCK || gt[q - W * 9] === T.DOCK || gt[q - W * 6] === T.RAIL) k = V(pal.id).sh;
            break;
          }
          case T.SHAL: {
            const c = V(pal.id),
              d = dl[q] / 3 + by * 5,
              e = dd[q] / 3 + by * 9;
            k = d < 1.2 + by ? c.foam : d < 5 ? c.a : d < 13 ? c.b : e < 7 ? c.d : c.c;
            if (gt[q - W * 5] === T.DOCK || gt[q - W * 9] === T.DOCK) k = c.sh;
            break;
          }
          case T.SAND: {
            const d = dl[q] / 3;
            k = d < 3.4 + by * 1.6 ? I.wet[TEX.sand[tx]] : I.sand[TEX.sand[tx]];
            if (d >= 3.4 && d < 4.4) k = I.sand[6];
            if (gt[q - W * 2] === T.GND || gt[q - W] === T.GND) k = I.sand[2];
            break;
          }
          case T.GND: {
            const n = nz(N3, x >> 1, y >> 1) + by * 0.34;
            let s = TEX.grass[tx];
            const g = n > 0.05 ? I.g1 : I.g2;
            if (b !== T.GND && b !== T.ROCK) s = 1;
            else if (dn[q] < 3 && gt[q + W * 3] !== T.ROCK) s = hash2(px, py >> 2) > 0.5 ? 2 : 3;
            else if (a !== T.GND || l !== T.GND) s = 6;
            k = g[s];
            break;
          }
          case T.BLD:
          case T.PATH:
            k = I.path[TEX.dirt[tx]];
            if (gt[q - W] === T.GND || gt[q - W * 2] === T.GND) k = I.path[2];
            break;
          case T.PLAZA:
            k = I.stone[TEX.stones[tx]];
            if (gt[q - W * 2] !== T.PLAZA && !BLOCK[gt[q - W * 2]]) k = I.stone[1];
            break;
          case T.ROCK: {
            const h = dn[q];
            if (h < 13) {
              const s = TEX.face[tx];
              k = h === 12 ? I.top[7] : h === 11 ? I.top[5] : I.rock[h < 3 ? Math.max(0, s - 2) : h < 7 ? s - 1 : s];
              if (h < 12 && (l !== T.ROCK || r !== T.ROCK)) k = I.rock[1];
            } else {
              k = I.top[TEX.rock[tx]];
              if (a !== T.ROCK || l !== T.ROCK || r !== T.ROCK) k = I.top[2];
              else if (up[q] < 2 || h < 15) k = I.top[6];
            }
            break;
          }
          case T.DOCK:
            k = I.dock[TEX.planks[tx]];
            if (dn[q] < 2) k = I.dock[0];
            else if (dn[q] === 2) k = I.dock[7];
            else if (l !== T.DOCK || r !== T.DOCK) k = I.dock[1];
            break;
          case T.FLOOR:
            if (z.kind === 'deck' || z.wood) k = I.deck[TEX.planks[tx]];
            else {
              const n = nz(N3, x >> 1, y >> 1) + by * 0.3;
              k = (n > 0.1 ? I.g1 : I.g2)[TEX.slab[tx]];
            }
            break;
          case T.WALL: {
            const h = dn[q];
            if (h < 16) k = h === 15 ? I.wall[7] : h === 14 ? I.wall[5] : I.wall[Math.max(0, TEX.face[tx] - (h < 4 ? 2 : h < 9 ? 1 : 0))];
            else k = h < 18 ? I.dark[5] : I.dark[TEX.rock[tx] === 2 ? 2 : 3];
            break;
          }
          case T.LAVA:
            k = LAVA[TEX.lava[tx]];
            if (up[q] < 4) k = LAVA[up[q] < 2 ? 0 : 2];
            break;
          case T.ICE:
            k = I.ice[TEX.ice[tx]];
            if (a !== T.ICE || l !== T.ICE) k = I.ice[7];
            else if (b !== T.ICE) k = I.ice[1];
            break;
          case T.BED: {
            const n = nz(N3, x >> 1, y >> 1) + by * 0.3;
            k = (n > 0.1 ? I.g1 : I.g2)[TEX.bed[tx]];
            break;
          }
          case T.CORAL: {
            const h = dn[q];
            k = h < 12 ? (h === 11 ? I.rock[7] : I.rock[TEX.face[tx] + 1]) : I.rock[Math.max(0, TEX.rock[tx] - 2)];
            break;
          }
          case T.TILE: {
            const s = I.lay(px, py);
            k = (s > 7 ? I.t2 : I.t1)[s & 7];
            // a kerb where the paving stops
            if (b !== T.TILE && b !== T.STEP && b !== T.BLD) k = I.t1[1];
            else if (gt[q + W * 2] !== T.TILE && gt[q + W * 2] !== T.STEP && gt[q + W * 2] !== T.BLD) k = I.t1[6];
            else if (l !== T.TILE || r !== T.TILE) k = I.t1[l === T.BLD || r === T.BLD ? 4 : 2];
            break;
          }
          case T.STEP: {
            const s = py & 7;
            k = I.stone[s === 0 ? 7 : s === 1 ? 6 : s < 5 ? 4 : s < 7 ? 2 : 0];
            if (l !== T.STEP || r !== T.STEP) k = I.stone[1];
            break;
          }
          case T.FIELD: {
            const s = (py + ((nz(N1, x, y) * 2) | 0)) & 15,
              h = hash2(px >> 1, py >> 1);
            k = I.soil[s < 2 ? 1 : s < 4 ? 3 : s < 7 ? 5 : s < 9 ? 6 : s < 12 ? 4 : 2];
            if (h > 0.93) k = I.soil[h > 0.965 ? 6 : 1];
            if (gt[q - W * 2] !== T.FIELD) k = I.soil[1];
            break;
          }
          case T.RAIL:
            k = I.rail[TEX.planks[tx]];
            if (dn[q] < 6) k = I.rail[Math.max(0, TEX.planks[tx] - 2)];
            if (up[q] < 2) k = I.rail[6];
            break;
          default:
            k = 0;
        }
        // cliffs and walls throw a soft shadow on the ground at their feet
        if (!wet(t) && !BLOCK[t]) {
          const s = gt[q - W * 3 - 1],
            s2 = gt[q - W * 6 - 2];
          if (BLOCK[s] || (BLOCK[s2] && by < 0.1)) k = (((k >>> 1) & 0x7f7f7f) + ((k >>> 2) & 0x3f3f3f) - ((k >>> 4) & 0x000f0f)) | 0xff000000;
        }
        D[j * N + i] = k;
      }
    }
  }
  /** Where the sea meets the land, for the lapping foam: x, y, the way to the land, and when it laps. */
  function lace(X0, Y0) {
    const foam = [];
    for (let y = M; y < W - M; y++)
      for (let x = M; x < W - M; x++) {
        const q = y * W + x;
        if (gt[q] !== T.SHAL || dl[q] > 1 || (x + y) & 1 || gt[q - W * 5] === T.DOCK || gt[q - W * 9] === T.DOCK) continue;
        const land = t => !wet(t) && t !== T.DOCK,
          nx = (land(gt[q - 1]) ? 1 : 0) - (land(gt[q + 1]) ? 1 : 0),
          ny = (land(gt[q - W]) ? 1 : 0) - (land(gt[q + W]) ? 1 : 0);
        foam.push(X0 + x - M, Y0 + y - M, nx, ny, nz(N1, X0 + x, Y0 + y) * 4 + (X0 + x) * 0.03);
      }
    return Float32Array.from(foam);
  }
  /** Scatter flowers, shells, bones and other small things over a freshly painted tile. */
  function litter(z, X0, Y0, world, deflt) {
    const N = CH * 2;
    for (let gy = 0; gy < 8; gy++)
      for (let gx = 0; gx < 8; gx++) {
        const wx = (X0 >> 4) + gx,
          wy = (Y0 >> 4) + gy,
          h = hash2(wx * 3 + 1, wy * 5 + 2),
          ux = gx * 16 + ((h * 997) % 10 | 0) + 2,
          uy = gy * 16 + ((h * 613) % 10 | 0) + 2,
          q = (uy + M) * W + ux + M,
          t = gt[q],
          pal = world ? z.pal[gi[q]] || deflt : deflt;
        let set = null,
          rate = 0;
        if (t === T.GND) {
          set = LITTER[pal.id];
          rate = nz(N3, X0 + ux, Y0 + uy) > 0.1 ? 0.62 : 0.26;
        } else if (t === T.SAND) {
          set = z.kind === 'reef' ? SEABED : BEACH;
          rate = 0.24;
        } else if (t === T.FLOOR && z.kind === 'cave') {
          set = CAVED;
          rate = 0.2;
        } else if (t === T.BED) {
          set = SEABED;
          rate = 0.14;
        }
        if (!set || (h * 71) % 1 > rate) continue;
        if (gt[q + 4] !== t || gt[q - 1] !== t || gt[q + W * 3] !== t || gt[q - W] !== t) continue;
        const n = t === T.GND && rate > 0.5 ? 2 : 1;
        for (let m = 0; m < n; m++) {
          const s = set[((h * 389 + m * 7) | 0) % set.length],
            art = DOT[s[0]],
            ax = ux * 2 + m * (7 + ((h * 50) | 0) % 5),
            ay = uy * 2 + m * ((((h * 90) | 0) % 9) - 4);
          for (let j = 0; j < art.length; j++)
            for (let i = 0; i < art[j].length; i++) {
              const ch = art[j][i];
              if (ch === '.') continue;
              const X = ax + i,
                Y = ay + j;
              if (X < 0 || Y < 0 || X >= N || Y >= N) continue;
              D[Y * N + X] = ch === 'g' ? inks(pal).g2[1] : ch === 'G' ? inks(pal).g1[6] : packC(ch === 'p' && s[1] ? s[1] : DOTC[ch]);
            }
        }
      }
  }

  /* ---------- the sea ----------
     Broken crests rolling toward the viewer over soft patches of deeper water. Each frame repeats without a seam, in space and in time. */
  const FR = 12,
    WN = 256,
    seas = {};
  /** Blotches that tile over the sea's own, larger square. */
  function* soft(seed, kx, ky, n) {
    const r = RNG(seed),
      o = new Float32Array(WN * WN),
      C_ = Float32Array.from({ length: WN }, (_, i) => Math.cos((i / WN) * TAU)),
      m = 1.3 / Math.sqrt(n);
    for (let q = 0; q < n; q++) {
      const a = r() * TAU,
        d = 0.5 + r() * 0.5;
      ripple(o, C_, Math.round(Math.cos(a) * kx * d) || 1, Math.round(Math.sin(a) * ky * d), (r() * WN) | 0, m);
      yield;
    }
    return o;
  }
  function ripple(o, C_, i, j, s, m) {
    for (let y = 0; y < WN; y++) for (let x = 0, w = y * WN, v = j * y + s; x < WN; x++, w++, v += i) o[w] += C_[v & 255] * m;
  }
  /** Make what one kind of sea still lacks, a step at a time: the shape of its waves, then its twelve pictures, picture k0 first. */
  function* brew(kind, k0 = 0, only) {
    const rough = kind === 'rough',
      S =
        seas[kind] ||
        (seas[kind] = {
          rough,
          n: rough ? 8 : 10, // crests from top to bottom of a tile
          col: (rough ? [0x133a5c, 0x17456b, 0x1c5179, 0x2a6a92, 0x5fa3bd, 0xe4f6f2] : [0x18507c, 0x1c5985, 0x20628e, 0x2b76a1, 0x4a9abd, 0xb4e2ea]).map(packC),
          m: [],
          p: [],
        });
    if (!S.bend) S.bend = yield* soft(61, 3, 3, 8);
    if (!S.gap) S.gap = yield* soft(67, 7, 9, 12);
    if (!S.deep) S.deep = yield* soft(71, 3, 4, 7);
    for (let q = 0; q < (only ? 1 : FR); q++) {
      const k = (k0 + q) % FR;
      if (S.m[k]) continue;
      const m = mkCanvas(WN, WN),
        g = m.getContext('2d'),
        im = g.createImageData(WN, WN),
        d = new Uint32Array(im.data.buffer);
      for (let y = 0; y < WN; y += 64) {
        water(S, d, k, y, y + 64);
        yield;
      }
      g.putImageData(im, 0, 0);
      S.m[k] = m;
      yield;
    }
  }
  function water(S, d, k, y0, y1) {
    const c = S.col,
      wd = S.rough ? 0.15 : 0.1;
    for (let y = y0, i = y0 * WN; y < y1; y++)
      for (let x = 0; x < WN; x++, i++) {
        const v = (y * S.n) / WN + S.bend[i] * (S.rough ? 0.42 : 0.34) - k / FR,
          u = v - Math.floor(v), // 0 at the crest, rising to 1 as the next one comes
          e = S.gap[i],
          t = S.deep[i] + B4[(y & 3) * 4 + (x & 3)] * 0.28;
        let q = t > 0.62 ? 2 : t < -0.62 ? 0 : 1;
        if (e > 0.1) {
          const w = wd * Math.min(1, (e - 0.1) * 1.5); // crests taper off at their ends
          if (u < w) q = u < w * 0.55 && e > (S.rough ? 0.5 : 0.95) ? 5 : e > 0.45 ? 4 : 3;
          else if (u > 0.93 && e > 0.3) q = Math.max(0, q - 1);
        } else if (e < -0.55 && u < 0.05) q = 3;
        d[i] = c[q];
      }
  }
  const flow = { t: 0, x: 0, y: 0 }; // how far the wind has carried the sea
  /** The moving sea. `box` [x, y, x, y] limits it to the part of the view where there is water. */
  function drawSea(g, x0, y0, w, h, t, rough, box) {
    const kind = rough > 0.45 ? 'rough' : 'calm',
      k = Math.floor(t * (kind === 'rough' ? 12 : 8)) % FR;
    if (!seas[kind] || !seas[kind].m[k]) for (const _ of brew(kind, k, 1)); // not ready yet: make this one now
    const s = seas[kind],
      p = s.p[k] || (s.p[k] = g.createPattern(s.m[k], 'repeat')),
      wd = G ? G.wind : 0,
      dt = clamp(t - flow.t, 0, 0.1);
    flow.t = t;
    flow.x += Math.cos(wd) * dt * (3 + rough * 9);
    flow.y += Math.sin(wd) * dt * (2 + rough * 6);
    if (box && box[2] <= box[0]) return;
    const ox_ = -Math.round(((((x0 - flow.x) * 2) % WN) + WN) % WN),
      oy_ = -Math.round(((((y0 - flow.y) * 2) % WN) + WN) % WN);
    g.save();
    if (box) {
      g.beginPath();
      g.rect(box[0], box[1], box[2] - box[0], box[3] - box[1]);
      g.clip();
    }
    g.save();
    g.scale(0.5, 0.5);
    g.translate(ox_, oy_);
    g.fillStyle = p;
    g.fillRect(0, 0, w * 2 + WN, h * 2 + WN);
    g.restore();
    // broad, slow shadows several screens wide hide the seam in the pattern
    const Q = 9,
      S = 128 * Q,
      b = broad();
    g.imageSmoothingEnabled = true;
    const bx = -((((x0 + t * 3) % S) + S) % S),
      by = -((((y0 - t * 2) % S) + S) % S);
    for (let y = by; y < h; y += S) for (let x = bx; x < w; x += S) g.drawImage(b, x, y, S, S);
    g.restore();
  }
  let broadC = null;
  /** Soft light and dark over open water, painted once at a ninth of its size. */
  function broad() {
    if (broadC) return broadC;
    const n = 128,
      c = mkCanvas(n, n),
      g = c.getContext('2d'),
      im = g.createImageData(n, n),
      r = RNG(83),
      wv = Array.from({ length: 14 }, () => [Math.round(r.r(-4, 4)), Math.round(r.r(-5, 5)), r() * TAU]);
    for (let y = 0, i = 0; y < n; y++)
      for (let x = 0; x < n; x++, i += 4) {
        let v = 0;
        for (const [a, b, s] of wv) v += Math.cos(((a * x + b * y) / n) * TAU + s);
        v /= 3.6;
        const k = v > 0;
        im.data[i] = k ? 70 : 4;
        im.data[i + 1] = k ? 170 : 26;
        im.data[i + 2] = k ? 190 : 60;
        im.data[i + 3] = Math.min(1, Math.abs(v)) * (k ? 34 : 92);
      }
    g.putImageData(im, 0, 0);
    return (broadC = c);
  }
  const see = []; // the squares in view
  /** Draw the ground that is in view. New squares are painted a little at a time, ahead of need. */
  function draw(g, z, x0, y0, w, h) {
    if (z.kind === 'room') return INDOORS.draw(g, z, x0, y0, w, h);
    const wetZone = z.kind === 'world' || z.kind === 'deck',
      t = R.t,
      rough = wetZone ? seaWx() * R.wxAmt : 0,
      X0 = Math.floor(x0 / CH),
      Y0 = Math.floor(y0 / CH),
      X1 = Math.floor((x0 + w) / CH),
      Y1 = Math.floor((y0 + h) / CH),
      box = [w, h, 0, 0];
    see.length = 0;
    for (let cy = Y0; cy <= Y1; cy++)
      for (let cx = X0; cx <= X1; cx++) {
        const k = cx + cy * 1000;
        let c = z.chunks.get(k);
        if (c) {
          // the ones in use go to the back of the queue for clearing away
          z.chunks.delete(k);
          z.chunks.set(k, c);
        } else c = keep(z, k, paint(z, cx, cy)); // never a gap: what is in view is painted at once
        see.push(c);
        if (c.c && !c.wet) continue;
        box[0] = Math.max(0, Math.min(box[0], cx * CH - x0));
        box[1] = Math.max(0, Math.min(box[1], cy * CH - y0));
        box[2] = Math.min(w, Math.max(box[2], cx * CH + CH - x0));
        box[3] = Math.min(h, Math.max(box[3], cy * CH + CH - y0));
      }
    if (wetZone) drawSea(g, x0, y0, w, h, t, rough, box);
    else {
      g.fillStyle = z.kind === 'reef' ? '#12384f' : '#120d1c';
      g.fillRect(0, 0, w, h);
    }
    for (let cy = Y0, i = 0; cy <= Y1; cy++)
      for (let cx = X0; cx <= X1; cx++, i++) if (see[i].c) g.drawImage(see[i].c, cx * CH - x0, cy * CH - y0, CH, CH);
    if (wetZone) shore(g, z, x0, y0, X0, Y0, X1, Y1, t, rough);
    glints(g, z, x0, y0, w, h, t);
  }
  function keep(z, k, c) {
    z.chunks.set(k, c);
    if (z.chunks.size > 96) {
      const [f, o] = z.chunks.entries().next().value;
      z.chunks.delete(f);
      if (o.c && spare.length < 8) spare.push(o.c);
    }
    return c;
  }
  /** Leaving a place for good: hand its painted squares back. */
  function free(z) {
    if (job && job.z === z) job = null;
    for (const c of z.chunks.values())
      if (c.c) {
        if (spare.length < 8) spare.push(c.c);
        else c.c.width = c.c.height = 0; // iPhones only give the memory back when told
      }
    z.chunks.clear();
  }
  /**
   * Paint squares that will soon come into view, the soonest first, until the time is up. vx, vy: how the view is
   * moving, in units a second. Returns false when there is nothing left to do.
   */
  function ahead(z, x0, y0, w, h, vx, vy, until) {
    if (z.kind === 'room') return false;
    const X0 = Math.floor(x0 / CH),
      Y0 = Math.floor(y0 / CH),
      X1 = Math.floor((x0 + w) / CH),
      Y1 = Math.floor((y0 + h) / CH),
      wait = (gap, v) => (gap <= 0 ? 0 : v > 0 ? gap / Math.max(v, 16) : 6 + gap / 16);
    for (;;) {
      let best = 1e9,
        bx = 0,
        by = 0;
      for (let cy = Y0 - 2; cy <= Y1 + 2; cy++)
        for (let cx = X0 - 2; cx <= X1 + 2; cx++) {
          if (z.chunks.has(cx + cy * 1000)) continue;
          const l = x0 - (cx * CH + CH),
            r = cx * CH - (x0 + w),
            u = y0 - (cy * CH + CH),
            d = cy * CH - (y0 + h),
            s = Math.max(l > r ? wait(l, -vx) : wait(r, vx), u > d ? wait(u, -vy) : wait(d, vy));
          if (s < best) (best = s), (bx = cx), (by = cy);
        }
      if (best > 15) return false;
      const k = bx + by * 1000,
        c = work(z, k, bx, by, until);
      if (!c) return true;
      keep(z, k, c);
      if (performance.now() >= until) return true;
    }
  }
  /** Foam that laps up and down the beach. */
  function shore(g, z, x0, y0, X0, Y0, X1, Y1, t, rough) {
    for (let L = 0; L < 2; L++) {
      g.beginPath();
      for (let cy = Y0; cy <= Y1; cy++)
        for (let cx = X0; cx <= X1; cx++) {
          const c = z.chunks.get(cx + cy * 1000);
          if (!c || !c.foam) continue;
          const f = c.foam;
          for (let i = 0; i < f.length; i += L ? 10 : 5) {
            const s = Math.sin(t * (1.1 + rough) + f[i + 4] + (L ? 1.4 : 0)),
              r = L ? 6 + s * 2.6 : 2 + s * 1.8,
              x = f[i] - x0 + f[i + 2] * r,
              y = f[i + 1] - y0 + f[i + 3] * r;
            g.rect(Math.round(x * 2) / 2 - 1, Math.round(y * 2) / 2, L ? 2.5 : 2, f[i + 2] ? (L ? 1.5 : 2) : L ? 0.5 : 1);
          }
        }
      g.globalAlpha = L ? 0.4 : 0.85;
      g.fillStyle = '#eefbf6';
      g.fill();
    }
    g.globalAlpha = 1;
  }
  /** Sparkles on molten rock and ice. */
  function glints(g, z, x0, y0, w, h, t) {
    for (let ty = Math.max(0, y0 >> 4); ty <= Math.min(z.h - 1, (y0 + h) >> 4); ty++)
      for (let tx = Math.max(0, x0 >> 4); tx <= Math.min(z.w - 1, (x0 + w) >> 4); tx++) {
        const k = z.t[ty * z.w + tx];
        if (k !== T.LAVA && k !== T.ICE) continue;
        const q = hash2(tx, ty);
        if (q > 0.4) continue;
        const a = Math.sin(((t * (0.35 + q) + q * 40) % 1) * Math.PI);
        g.globalAlpha = a * 0.9;
        g.fillStyle = k === T.LAVA ? '#ffe9a0' : '#ffffff';
        const x = tx * 16 - x0 + ((q * 500) % 12),
          y = ty * 16 - y0 + ((q * 1700) % 12);
        if (k === T.LAVA) g.fillRect(x, y - a * 2, 1.5, 1.5);
        else {
          g.fillRect(x - 1.5 * a, y, 3 * a, 0.5);
          g.fillRect(x, y - 1.5 * a, 0.5, 3 * a);
        }
      }
    g.globalAlpha = 1;
  }
  return { draw, ahead, free, brew, drawSea, paint, TEX, tones, inks, tileNoise };
})();

/** How badly raiders have left a building: 0 whole, 2 a wreck. */
const dmgOf = p => (G && G.isl[p.isl] ? clamp(Math.ceil((G.isl[p.isl].dmg || 0) * 2.4 - (p.i % 3) * 0.4), 0, 2) : 0);
/** Sprite for a prop, honouring raid damage on houses. */
function propSprite(p) {
  if (p.k === 'bld') return TOWNS.paint(p, p.isl, dmgOf(p));
  if (THING[p.k]) return THING[p.k].art(p);
  if (TOWNS.MARK[p.k]) return TOWNS.MARK[p.k](p, p.isl, 0);
  if (p.k === 'tree') return WILD.tree(p);
  return THING.rock.art(p);
}
