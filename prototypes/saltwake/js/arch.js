/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake architecture: walls, roofs, doors and windows, painted from a handful of materials.
   Everything here is measured in art pixels, two to a world unit, with 0,0 at the middle of the doorstep. */
'use strict';
const ARCH = (() => {
  const INK = 0x1b1330,
    F = (g, c, x, y, w, h) => {
      g.fillStyle = typeof c === 'string' ? c : css(c);
      g.fillRect(x, y, w, h);
    },
    dim = (g, a, x, y, w, h) => {
      g.fillStyle = `rgba(22,12,44,${a})`;
      g.fillRect(x, y, w, h);
    },
    glow = (g, a, x, y, w, h) => {
      g.fillStyle = `rgba(255,244,214,${a})`;
      g.fillRect(x, y, w, h);
    },
    shape = (g, c, p) => {
      g.fillStyle = typeof c === 'number' ? css(c) : c;
      g.beginPath();
      for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
      g.closePath();
      g.fill();
    },
    wire = (g, c, w, ...p) => {
      g.strokeStyle = typeof c === 'number' ? css(c) : c;
      g.lineWidth = w;
      g.lineCap = g.lineJoin = 'round';
      g.beginPath();
      for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
      g.stroke();
    };

  /* ---------- materials: tiles that repeat without a seam ---------- */
  const N = 144;
  const MAT = {
    brick(p, c, r) {
      p(0, 0, N, N, shade(c, -0.4));
      for (let y = 0; y < N; y += 6)
        for (let x = 0; x < N; x += 12) {
          const q = shade(c, r.pick([-0.2, -0.1, -0.04, 0, 0, 0.05, 0.1])),
            o = (y / 6) % 2 ? 6 : 0;
          p(x + o, y, 11, 5, q);
          p(x + o, y, 11, 1, shade(q, 0.16));
          p(x + o, y + 4, 11, 1, shade(q, -0.14));
        }
    },
    stone(p, c, r) {
      p(0, 0, N, N, shade(c, -0.42));
      for (let y = 0; y < N; y += 12)
        for (let x = 0; x < N; ) {
          let w = r.i(13, 28);
          if (N - x - w < 13) w = N - x;
          const q = shade(c, r.pick([-0.16, -0.08, 0, 0, 0.06, 0.12]));
          p(x + 1, y + 1, w - 1, 11, q);
          p(x + 1, y + 1, w - 2, 1, shade(q, 0.24));
          p(x + 1, y + 1, 1, 10, shade(q, 0.12));
          p(x + 1, y + 11, w - 1, 1, shade(q, -0.18));
          for (let k = 0; k < 3; k++) p(x + r.i(3, w - 4), y + r.i(3, 9), r.i(1, 3), 1, shade(q, r.pick([-0.12, 0.1])));
          x += w;
        }
    },
    plank(p, c, r) {
      for (let y = 0; y < N; y += 8) {
        const q = shade(c, r.pick([-0.08, -0.03, 0, 0.04, 0.07]));
        p(0, y, N, 8, q);
        p(0, y, N, 1, shade(q, 0.18));
        p(0, y + 7, N, 1, shade(q, -0.36));
        p(0, y + 6, N, 1, shade(q, -0.1));
        for (let k = 0; k < 5; k++) p(r.i(0, N), y + r.i(2, 5), r.i(6, 22), 1, shade(q, -0.09));
        const j = r.i(0, N);
        p(j, y + 1, 1, 6, shade(q, -0.36));
        p(j - 3, y + 3, 1, 1, shade(q, -0.4));
        p(j + 3, y + 3, 1, 1, shade(q, -0.4));
      }
    },
    board(p, c, r) {
      for (let x = 0; x < N; x += 12) {
        const q = shade(c, r.pick([-0.1, -0.04, 0, 0.04, 0.08]));
        p(x, 0, 12, N, q);
        p(x, 0, 1, N, shade(q, 0.18));
        p(x + 11, 0, 1, N, shade(q, -0.36));
        for (let k = 0; k < 7; k++) p(x + r.i(2, 9), r.i(0, N), 1, r.i(6, 24), shade(q, -0.1));
        if (r.chance(0.5)) p(x + 5, r.i(0, N), 2, 3, shade(q, -0.26));
      }
    },
    log(p, c, r) {
      for (let y = 0; y < N; y += 12) {
        const q = shade(c, r.pick([-0.06, 0, 0.05]));
        [-0.44, 0.02, 0.2, 0.12, 0.04, 0, 0, -0.06, -0.1, -0.18, -0.28, -0.4].forEach((t, i) => p(0, y + i, N, 1, shade(q, t)));
        for (let k = 0; k < 7; k++) p(r.i(0, N), y + r.i(3, 8), r.i(8, 26), 1, shade(q, -0.16));
      }
    },
    plaster(p, c, r) {
      p(0, 0, N, N, c);
      for (let k = 0; k < 150; k++) {
        const w = r.i(5, 20),
          q = shade(c, r.pick([-0.045, 0.05]));
        const x = r.i(0, N),
          y = r.i(0, N);
        p(x, y, w, 2, q);
        p(x + 2, y - 1, w - 4, 4, q);
      }
      for (let k = 0; k < 5; k++) {
        let x = r.i(0, N),
          y = r.i(0, N);
        for (let i = 0; i < 9; i++) {
          p(x, y, 1, 2, shade(c, -0.16));
          x += r.i(-1, 1);
          y += 2;
        }
      }
    },
    shingle(p, c, r) {
      for (let y = N - 8; y >= -8; y -= 8)
        for (let x = 0; x < N; x += 12) {
          const o = (y / 8) & 1 ? 6 : 0,
            q = shade(c, r.pick([-0.16, -0.08, -0.03, 0, 0.04, 0.1]));
          p(x + o, y, 12, 8, q);
          p(x + o, y, 12, 2, shade(q, -0.3));
          p(x + o, y + 7, 12, 1, shade(q, 0.2));
          p(x + o + 11, y + 1, 1, 7, shade(q, -0.34));
        }
    },
    slate(p, c, r) {
      for (let y = 0; y < N; y += 6)
        for (let x = 0; x < N; ) {
          let w = r.i(7, 13);
          if (N - x - w < 7) w = N - x;
          const q = shade(c, r.pick([-0.18, -0.09, 0, 0, 0.07, 0.14]));
          p(x, y, w, 6, q);
          p(x, y, w, 1, shade(q, -0.32));
          p(x, y + 5, w - 1, 1, shade(q, 0.16));
          p(x + w - 1, y, 1, 6, shade(q, -0.3));
          x += w;
        }
    },
    pantile(p, c, r) {
      const u = [-0.38, -0.12, 0.1, 0.2, 0.12, 0, -0.12, -0.26];
      for (let y = 0; y < N; y += 12)
        for (let x = 0; x < N; x += 8) {
          const q = shade(c, r.pick([-0.08, 0, 0, 0.05]));
          u.forEach((t, i) => p(x + i, y, 1, 12, shade(q, t)));
          p(x, y, 8, 2, shade(q, -0.32));
          p(x + 2, y + 10, 4, 2, shade(q, 0.28));
        }
    },
    thatch(p, c, r) {
      p(0, 0, N, N, c);
      for (let k = 0; k < 1000; k++) p(r.i(0, N), r.i(0, N), 1, r.i(5, 13), shade(c, r.pick([-0.22, -0.12, 0.1, 0.18, -0.05])));
      for (let y = 0; y < N; y += 36)
        for (let x = 0; x < N; x += 3) {
          const j = r.i(-2, 2);
          p(x, y + j, 3, 2, shade(c, -0.42));
          p(x, y + j - 3, 3, 3, shade(c, 0.22));
        }
    },
    stripe(p, c) {
      for (let x = 0; x < N; x += 24) {
        p(x, 0, 12, N, c);
        p(x, 0, 2, N, shade(c, 0.14));
        p(x + 12, 0, 12, N, 0xf6ead0);
        p(x + 22, 0, 2, N, 0xe0cfae);
      }
    },
    metal(p, c, r) {
      for (let y = 0; y < N; y += 24)
        for (let x = 0; x < N; x += 36) {
          const o = (y / 24) & 1 ? 18 : 0,
            q = shade(c, r.pick([-0.1, -0.04, 0, 0.05]));
          p(x + o, y, 36, 24, q);
          p(x + o, y, 36, 1, shade(q, 0.24));
          p(x + o, y + 23, 36, 1, shade(q, -0.42));
          p(x + o + 35, y, 1, 24, shade(q, -0.42));
          for (const a of [3, 12, 21, 30]) for (const b of [3, 19]) p(x + o + a, y + b, 2, 2, shade(q, 0.3));
          if (r.chance(0.4)) p(x + o + r.i(4, 26), y + r.i(6, 10), 3, r.i(6, 12), mixC(q, 0x9a4a2a, 0.4));
        }
    },
    glass(p, c, r) {
      for (let y = 0; y < N; y += 18)
        for (let x = 0; x < N; x += 18) {
          const a = shade(c, r.pick([-0.12, 0, 0.12, 0.24])),
            b = shade(mixC(c, r.pick([0xffffff, 0xf2a6cc, 0x9fd8f0]), 0.3), r.pick([-0.08, 0.08]));
          for (let i = 0; i < 18; i++) {
            p(x, y + i, 18 - i, 1, a);
            p(x + 18 - i, y + i, i, 1, b);
            p(x + 17 - i, y + i, 1, 1, shade(a, 0.5));
          }
          p(x, y, 18, 1, shade(a, 0.42));
          p(x, y, 1, 18, shade(a, 0.42));
        }
    },
    reed(p, c, r) {
      for (let x = 0; x < N; x += 4) {
        const q = shade(c, r.pick([-0.14, -0.05, 0, 0.06]));
        p(x, 0, 4, N, q);
        p(x, 0, 1, N, shade(q, 0.2));
        p(x + 3, 0, 1, N, shade(q, -0.34));
        p(x, r.i(0, N), 4, 1, shade(q, -0.3));
      }
      for (let y = 0; y < N; y += 48) {
        p(0, y, N, 4, shade(c, -0.36));
        p(0, y, N, 1, shade(c, -0.1));
      }
    },
    scale(p, c, r) {
      // turtle shell and fish skin: rounded plates, each lit at the lip
      p(0, 0, N, N, shade(c, -0.4));
      for (let y = N - 12; y >= -12; y -= 12)
        for (let x = 0; x < N; x += 16) {
          const o = (y / 12) & 1 ? 8 : 0,
            q = shade(c, r.pick([-0.14, -0.05, 0.02, 0.08]));
          for (let i = 0; i < 14; i++) {
            const w = i < 8 ? 15 : [15, 13, 11, 9, 6, 3][i - 8];
            p(x + o + (16 - w) / 2, y + i, w, 1, i < 2 ? shade(q, -0.24) : i > 10 ? shade(q, 0.22) : q);
          }
        }
    },
  };
  const tiles = new Map();
  /** A repeating fill of one material in one colour. */
  function mat(k, c) {
    c = rgb(c);
    const id = k + c;
    let q = tiles.get(id);
    if (!q) {
      const m = mkCanvas(N, N),
        g = m.getContext('2d'),
        p = (x, y, w, h, col) => {
          g.fillStyle = css(col);
          x = ((x % N) + N) % N;
          y = ((y % N) + N) % N;
          g.fillRect(x, y, w, h);
          if (x + w > N) g.fillRect(x - N, y, w, h);
          if (y + h > N) g.fillRect(x, y - N, w, h);
          if (x + w > N && y + h > N) g.fillRect(x - N, y - N, w, h);
        };
      MAT[k](p, c, RNG(strHash(k) ^ c));
      q = g.createPattern(m, 'repeat');
      tiles.set(id, q);
    }
    return q;
  }
  const clad = (g, k, c, x, y, w, h) => {
    g.fillStyle = mat(k, c);
    g.fillRect(x, y, w, h);
  };
  /** Clothe a slanted plane: u runs along U from its corner, v along V. */
  function plane(g, k, c, x, y, ux, uy, vx, vy, lu, lv) {
    g.save();
    g.transform(ux, uy, vx, vy, x, y);
    g.fillStyle = mat(k, c);
    g.fillRect(0, 0, lu, lv);
    g.restore();
  }

  /* ---------- parts of a front ---------- */
  /** The shade a wall is in: under the eaves, down the far side, along the foot. */
  function wallShade(g, x, y, w, h) {
    dim(g, 0.32, x, y, w, 5);
    dim(g, 0.16, x, y + 5, w, 5);
    dim(g, 0.16, x + w - 4, y, 4, h);
    dim(g, 0.08, x + w - 9, y, 5, h);
    glow(g, 0.14, x, y + 8, 2, h - 8);
    dim(g, 0.18, x, y + h - 5, w, 5);
  }
  function beams(g, x, y, w, h, c, r, cross) {
    const L = (a, b, q, s) => {
      F(g, c, a, b, q, s);
      F(g, shade(c, 0.18), a, b, q > s ? q : 1, q > s ? 1 : s);
      F(g, shade(c, -0.34), a, b + s - 1, q, 1);
    };
    const n = Math.max(2, Math.round(w / 40)),
      s = w / n;
    if (cross)
      for (let i = 0; i < n; i++)
        if (i === 0 || i === n - 1) {
          const a = i ? x + w - 2 : x + 2,
            b = i ? x + w - s : x + s;
          wire(g, shade(c, -0.3), 6, a, y + 4, b, y + h - 4);
          wire(g, c, 4, a, y + 3, b, y + h - 5);
        }
    for (let i = 0; i <= n; i++) L(Math.round(x + i * s - (i === n ? 6 : i ? 3 : 0)), y, 6, h);
    L(x, y, w, 6);
    L(x, y + h - 6, w, 6);
  }
  /** A window. Its panes are remembered so that they can be lit after dark. */
  function win(g, S, x, y, w, h, o = {}) {
    const fr = o.fr === undefined ? 0x6b4a33 : rgb(o.fr),
      day = o.glass || 0x4f6f8f;
    x = Math.round(x);
    y = Math.round(y);
    if (o.shut !== undefined && o.shut !== null) {
      const c = rgb(o.shut),
        s = Math.round(w * 0.42);
      for (const q of [x - s - 2, x + w + 2]) {
        F(g, shade(c, -0.55), q - 1, y - 1, s + 2, h + 2);
        F(g, c, q, y, s, h);
        for (let i = 3; i < h - 2; i += 4) F(g, shade(c, -0.24), q + 1, y + i, s - 2, 1);
        F(g, shade(c, 0.22), q, y, s, 1);
      }
    }
    F(g, shade(fr, -0.55), x - 3, y - 3, w + 6, h + 6);
    F(g, fr, x - 2, y - 2, w + 4, h + 4);
    F(g, shade(fr, 0.26), x - 2, y - 2, w + 4, 1);
    const nx = o.nx || (w > 22 ? 3 : 2),
      ny = o.ny || (h > 22 ? 3 : 2),
      pw = (w - (nx - 1) * 2) / nx,
      ph = (h - (ny - 1) * 2) / ny;
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const a = Math.round(x + i * (pw + 2)),
          b = Math.round(y + j * (ph + 2)),
          pq = Math.round(pw),
          pr = Math.round(ph);
        F(g, j ? day : shade(day, -0.2), a, b, pq, pr);
        F(g, shade(day, 0.34), a, b + pr - 2, Math.max(1, pq - 3), 1);
        F(g, shade(day, 0.55), a + 1, b + 1, 1, Math.max(1, (pr / 2) | 0));
        S.panes.push(a, b, pq, pr);
      }
    if (o.round) {
      // corners cut back to an arch
      for (const [a, b] of [
        [x - 3, 1],
        [x + w + 3, -1],
      ])
        for (let i = 0; i < 6; i++) F(g, o.wall || 0x333333, b > 0 ? a : a - (6 - i), y - 3 + i, 6 - i, 1);
    }
    F(g, shade(fr, -0.55), x - 5, y + h + 3, w + 10, 4);
    F(g, shade(fr, 0.2), x - 4, y + h + 3, w + 8, 2);
    if (o.box) {
      F(g, shade(fr, -0.5), x - 4, y + h + 1, w + 8, 8);
      F(g, shade(fr, -0.05), x - 3, y + h + 2, w + 6, 6);
      const r = RNG((x * 31 + y) | 0);
      for (let i = -3; i < w + 2; i += 3) {
        F(g, r.pick([0x4a7a3a, 0x6a9a48]), x + i, y + h - r.i(1, 4), 3, 5);
        if (r.chance(0.6)) F(g, r.pick(o.box === 1 ? [0xe4728a, 0xffe08a, 0xfaf4e6] : o.box), x + i + 1, y + h - r.i(2, 5), 2, 2);
      }
    }
  }
  function door(g, S, x, o = {}) {
    const w = o.w || 36,
      h = o.h || 66,
      c = rgb(o.c === undefined ? 0x7a4b30 : o.c),
      fr = rgb(o.fr === undefined ? 0x5a3b28 : o.fr);
    x = Math.round(x - w / 2);
    F(g, 0x3a3444, x - 8, -4, w + 16, 5);
    F(g, 0x9a96a0, x - 7, -4, w + 14, 3);
    F(g, 0xc8c4c0, x - 7, -4, w + 14, 1);
    F(g, shade(fr, -0.6), x - 6, -h - 6, w + 12, h + 3);
    F(g, fr, x - 5, -h - 5, w + 10, h + 1);
    F(g, shade(fr, 0.24), x - 5, -h - 5, w + 10, 2);
    F(g, shade(fr, 0.12), x - 5, -h - 3, 2, h - 1);
    if (o.open) {
      F(g, 0x17101f, x, -h, w, h - 4);
      F(g, 0x3a2434, x + 3, -h + 18, w - 6, h - 22);
      F(g, 0x7a4a2e, x + 6, -h + 40, w - 12, h - 44);
      S.panes.push(x + 6, -h + 40, w - 12, h - 44);
    } else {
      F(g, c, x, -h, w, h - 4);
      const n = Math.round(w / 9);
      for (let i = 1; i < n; i++) F(g, shade(c, -0.36), Math.round(x + (i * w) / n), -h, 1, h - 4);
      F(g, shade(c, 0.22), x, -h, 1, h - 4);
      dim(g, 0.34, x, -h, w, 4);
      for (const q of [-h + 11, -20]) {
        F(g, 0x2a2434, x, q, w - 8, 3);
        F(g, 0x7d7a8a, x, q, w - 8, 1);
      }
      F(g, 0x5a3f12, x + w - 9, -32, 4, 6);
      F(g, 0xf2c14e, x + w - 8, -31, 2, 3);
    }
    if (o.pane) {
      F(g, shade(c, -0.5), x + w / 2 - 8, -h + 17, 16, 14);
      F(g, 0x4f6f8f, x + w / 2 - 7, -h + 18, 14, 12);
      F(g, shade(c, -0.5), x + w / 2 - 1, -h + 17, 2, 14);
      S.panes.push(x + w / 2 - 7, -h + 18, 6, 12, x + w / 2 + 1, -h + 18, 6, 12);
    }
  }
  /** Cloth over a counter: sloping stripes and a scalloped hem. */
  function awning(g, x, y, w, c, dp = 22) {
    c = rgb(c);
    const n = Math.max(3, Math.round(w / 12)),
      s = w / n;
    dim(g, 0.3, x, y + dp, w, 8);
    for (let i = 0; i < n; i++) {
      const q = i % 2 ? 0xf6ead0 : c,
        a = x + i * s;
      for (let j = 0; j < dp; j++) F(g, shade(q, j < 2 ? 0.2 : -0.02 - (j / dp) * 0.14), Math.round(a - (j / dp) * 3 + ((i / n) * (j / dp) * 6)), y + j, Math.ceil(s) + 1, 1);
      F(g, shade(q, -0.24), Math.round(a - 3 + (i / n) * 6), y + dp, Math.ceil(s) + 1, 3);
      F(g, shade(q, -0.3), Math.round(a - 1 + (i / n) * 6), y + dp + 3, Math.ceil(s) - 3, 2);
    }
  }
  /** Little pictures for hanging signs. */
  const SIGN = {
    mug: ['..www...', '.wwwww..', '.yyyyyb.', '.yYyyybb', '.yYyyy.b', '.yYyyybb', '.yyyyyb.', '.yyyyy..'],
    anvil: ['........', 'mmmmmmm.', '.mmmmmmm', '...mmm..', '...mm...', '..mmmm..', '.mmmmmm.', '........'],
    fish: ['........', '..ccc..c', '.cccccc.', 'cwccccc.', '.cccccc.', '..ccc..c', '........', '........'],
    coin: ['..yyyy..', '.yYYyyy.', 'yYyyyyyy', 'yYyddyyy', 'yYyddyyy', 'yyyyyyyo', '.yyyyoo.', '..yyoo..'],
    leaf: ['.....gg.', '...gggG.', '..gGgGg.', '.gGgggg.', '.gggGg..', '.ggGg...', '.dgg....', 'd.......'],
    shears: ['w.....w.', '.w...w..', '..w.w...', '...w....', '..r.r...', '.r.r.r..', '.r.r.r..', '..r.r...'],
    anchor: ['...ww...', '..w..w..', '...ww...', '.wwwwww.', '...ww...', 'w..ww..w', 'ww.ww.ww', '.wwwwww.'],
    scroll: ['.wwwwww.', 'wwwwwwww', '.wddddw.', '.wwwwww.', '.wdddww.', '.wwwwww.', 'wwwwwwww', '.wwwwww.'],
    dice: ['wwwwwww.', 'wdwwwdw.', 'wwwwwww.', 'wwwdwww.', 'wwwwwww.', 'wdwwwdw.', 'wwwwwww.', '........'],
    skull: ['..wwww..', '.wwwwww.', '.wddwdd.', '.wddwdd.', '.wwwwww.', '..wdwd..', '..wwww..', '........'],
    bed: ['........', 'b.......', 'bww.....', 'bwwrrrrr', 'bbbrrrrr', 'bbbbbbbb', 'b......b', '........'],
    loaf: ['........', '..oooo..', '.oyoyoo.', 'ooyoyooo', 'oooooooo', '.bbbbbb.', '........', '........'],
    star: ['...yy...', '...yy...', 'yyyyyyyy', '.yyyyyy.', '..yyyy..', '.yyyyyy.', '.yy..yy.', 'y......y'],
    wheel: ['..bbbb..', '.b.bb.b.', 'b.bbbb.b', 'bbbyybbb', 'bbbyybbb', 'b.bbbb.b', '.b.bb.b.', '..bbbb..'],
    bell: ['...yy...', '..yyyy..', '..yYyy..', '.yYyyyo.', '.yYyyyo.', '.yyyyyo.', 'yyyyyooo', '...dd...'],
    eye: ['........', '..wwww..', '.wwccww.', 'wwcddcww', 'wwcddcww', '.wwccww.', '..wwww..', '........'],
  };
  const SC_ = { w: 0xfaf4e6, y: 0xf2c14e, Y: 0xffe9a0, b: 0x8a5a34, m: 0x8a8ca0, c: 0x7fd8e0, d: 0x2a2034, o: 0xc98a34, g: 0x5a9a48, G: 0x9ad06a, r: 0xd9483a };
  function icon(g, k, x, y, z = 2) {
    const a = SIGN[k];
    if (a) for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) if (a[j][i] !== '.') F(g, SC_[a[j][i]], x + i * z, y + j * z, z, z);
  }
  /** A painted board on an iron arm. */
  function hang(g, k, x, y, c = 0x4a3226, dir = 1) {
    F(g, 0x241c30, dir > 0 ? x : x - 28, y, 28, 2);
    F(g, 0x8a8a9a, dir > 0 ? x : x - 28, y, 28, 1);
    const a = dir > 0 ? x + 4 : x - 26;
    F(g, 0x241c30, a + 3, y + 2, 1, 5);
    F(g, 0x241c30, a + 18, y + 2, 1, 5);
    F(g, shade(c, -0.5), a, y + 7, 22, 22);
    F(g, c, a + 1, y + 8, 20, 20);
    F(g, shade(c, 0.24), a + 1, y + 8, 20, 1);
    F(g, shade(c, 0.12), a + 1, y + 8, 1, 20);
    icon(g, k, a + 3, y + 10, 2);
  }
  function chimney(g, S, x, y, h = 30, c = 0x7a6a6e, w = 16) {
    clad(g, 'brick', c, x, y - h, w, h);
    glow(g, 0.16, x, y - h, 2, h);
    dim(g, 0.24, x + w - 4, y - h, 4, h);
    F(g, shade(c, -0.55), x - 3, y - h - 5, w + 6, 6);
    F(g, shade(c, 0.12), x - 2, y - h - 4, w + 4, 3);
    F(g, 0x241c30, x + 3, y - h - 8, w - 6, 4);
    S.smoke.push((x + w / 2) / 2, (h + 8 - y) / 2);
  }
  function lantern(g, S, x, y, c = 0xffd98a) {
    F(g, 0x241c30, x - 1, y - 6, 2, 6);
    F(g, 0x241c30, x - 5, y, 10, 14);
    F(g, c, x - 3, y + 2, 6, 10);
    F(g, 0xfffbe0, x - 1, y + 4, 2, 6);
    S.lamps.push(x / 2, -(y + 7) / 2);
  }
  function ivy(g, x, y, w, h, r, c = 0x4a7a3a) {
    for (let i = 0; i < (w * h) / 26; i++) {
      const u = r(),
        a = x + r() * w * (1 - u * 0.4),
        b = y + h - u * h * (0.6 + r() * 0.4);
      F(g, shade(c, r.pick([-0.3, -0.12, 0, 0.16])), Math.round(a), Math.round(b), r.i(3, 5), r.i(2, 4));
    }
  }
  function snow(g, x, y, w, r, d = 7) {
    for (let i = 0; i < w; i += 3) {
      const q = d + Math.round(Math.sin(i * 0.21) * 2 + r() * 2);
      F(g, 0xf4f8fd, x + i, y, 3, q);
      F(g, 0xc3d2e6, x + i, y + q - 2, 3, 2);
      if (r.chance(0.14)) F(g, 0xdceaf6, x + i + 1, y + q, 1, r.i(3, 8));
    }
  }
  function banner(g, x, y, w, h, c, ic) {
    c = rgb(c);
    F(g, 0x3a2c1c, x - 3, y - 3, w + 6, 3);
    F(g, shade(c, -0.5), x - 1, y, w + 2, h + 1);
    F(g, c, x, y, w, h);
    F(g, shade(c, 0.18), x, y, 2, h);
    dim(g, 0.18, x + w - 3, y, 3, h);
    F(g, 0xf2c14e, x, y + h - 5, w, 2);
    if (ic) icon(g, ic, Math.round(x + w / 2 - 8), y + 7, 2);
  }

  /* ---------- whole buildings ---------- */
  /**
   * Paint a building. Sizes in world units: w wide, h to the eaves, d deep. The roof is seen from above and in front,
   * so depth runs straight up the picture.
   */
  function build(key, o) {
    const old = propCache.get(key);
    if (old) {
      old.seen = PICS.now;
      return old;
    }
    const W = o.w * 2,
      H = o.h * 2,
      D = (o.d || 48) * 2,
      X = -W / 2,
      r = RNG(o.seed || 1),
      st = o.st,
      wc = rgb(o.c),
      rc = rgb(o.rc),
      rise = (o.rise || 22) * 2,
      ov = o.over === undefined ? 9 : o.over,
      S = { panes: [], smoke: [], lamps: [], flags: [] },
      up = Math.ceil((H + rise + (o.roof === 'front' ? D : o.roof === 'flat' ? D * 0.9 : D * 0.5) + (o.top || 0) * 2 + 44) / 2),
      tr = rgb(o.trim === undefined ? 0x6b4a33 : o.trim);
    const s = pic(key, o.w + ov + 26, up, 6, B => {
      const g = B.g;
      g.scale(0.5, 0.5);
      g.imageSmoothingEnabled = false;
      if (o.behind) o.behind(g, S, { W, H, D, X, r });
      // the walls
      const foot = o.foot === undefined ? 8 : o.foot;
      clad(g, o.mat, wc, X, -H, W, H);
      if (o.mat2) clad(g, o.mat2, rgb(o.c2 || o.c), X, -H, W, H - o.split * 2);
      if (o.beam) beams(g, X, -H, W, (o.split ? H - o.split * 2 : H - foot) | 0, rgb(o.beam), r, 1);
      if (o.split) {
        F(g, shade(tr, -0.5), X - 3, -o.split * 2 - 3, W + 6, 7);
        F(g, tr, X - 3, -o.split * 2 - 2, W + 6, 5);
        F(g, shade(tr, 0.24), X - 3, -o.split * 2 - 2, W + 6, 1);
      }
      if (foot) {
        clad(g, 'stone', o.footC || 0x8a8690, X - 1, -foot, W + 2, foot);
        F(g, 0xc8c4c0, X - 1, -foot, W + 2, 1);
      }
      if (o.post) for (const x of [X, X + W - 7]) (F(g, tr, x, -H, 7, H), F(g, shade(tr, 0.2), x, -H, 1, H), F(g, shade(tr, -0.35), x + 6, -H, 1, H));
      wallShade(g, X, -H + 2, W, H - 2);
      const geo = { W, H, D, X, r, S, rise, ov, wc, rc, tr };
      if (o.face) o.face(g, S, geo);
      roof(g, S, o, geo);
      if (o.after) o.after(g, S, geo);
      if (o.dmg) scar(g, geo, o.dmg);
    });
    s.panes = S.panes.map(v => v / 2);
    s.smoke = S.smoke;
    s.lamps = S.lamps;
    s.flags = S.flags;
    return s;
  }
  function roof(g, S, o, G_) {
    const { W, H, D, X, r, rise, ov, wc, rc, tr } = G_,
      rm = o.rm || 'shingle',
      x0 = X - ov,
      x1 = X + W + ov;
    if (o.roof === 'gable' || o.roof === 'hip') {
      const t = -H - rise - D * 0.42,
        e = -H + 7,
        k = o.roof === 'hip' ? Math.min(W * 0.24, 44) : 5;
      if (o.chim) for (const q of [].concat(o.chim)) chimney(g, S, X + W * q - 8, t + 26, 42, o.chimC);
      g.save();
      g.beginPath();
      g.moveTo(x0, e);
      g.lineTo(x0 + k, t);
      g.lineTo(x1 - k, t);
      g.lineTo(x1, e);
      g.clip();
      clad(g, rm, rc, x0, t, x1 - x0, e - t);
      glow(g, 0.16, x0, t, x1 - x0, 10);
      glow(g, 0.08, x0, t + 10, x1 - x0, (e - t) * 0.3);
      dim(g, 0.16, x0, e - (e - t) * 0.24, x1 - x0, (e - t) * 0.24);
      if (o.roof === 'hip') {
        shape(g, 'rgba(255,244,214,.12)', [x0, e, x0 + k, t, x0 + k + 10, t, x0 + 22, e]);
        shape(g, 'rgba(22,12,44,.26)', [x1, e, x1 - k, t, x1 - k - 12, t, x1 - 26, e]);
      }
      g.restore();
      // ridge, verges and the board under the eaves
      F(g, shade(rc, -0.5), x0 + k - 2, t - 4, x1 - x0 - k * 2 + 4, 8);
      for (let x = x0 + k; x < x1 - k - 3; x += 10) {
        F(g, shade(rc, 0.1), x, t - 3, 9, 5);
        F(g, shade(rc, 0.36), x, t - 3, 9, 1);
      }
      wire(g, shade(tr, 0.1), 4, x0 + 1, e - 2, x0 + k + 1, t + 3);
      wire(g, shade(tr, -0.3), 4, x1 - 1, e - 2, x1 - k - 1, t + 3);
      F(g, shade(tr, -0.55), x0 - 1, e - 1, x1 - x0 + 2, 6);
      F(g, tr, x0, e - 1, x1 - x0, 4);
      F(g, shade(tr, 0.3), x0, e - 1, x1 - x0, 1);
      if (o.dorm)
        for (let i = 0; i < o.dorm; i++) {
          const x = Math.round(X + (W * (i + 1)) / (o.dorm + 1)),
            y = e - 16;
          clad(g, o.mat2 || o.mat, wc, x - 15, y - 30, 30, 30);
          dim(g, 0.2, x + 11, y - 30, 4, 30);
          win(g, S, x - 7, y - 24, 14, 16, { fr: tr });
          shape(g, shade(rc, -0.5), [x - 24, y - 26, x, y - 52, x + 24, y - 26, x + 19, y - 22, x, y - 43, x - 19, y - 22]);
          shape(g, shade(rc, 0.12), [x - 22, y - 27, x, y - 50, x, y - 44, x - 19, y - 24]);
          shape(g, shade(rc, -0.2), [x + 22, y - 27, x, y - 50, x, y - 44, x + 19, y - 24]);
        }
      if (o.snow) snow(g, x0 + k - 2, t - 5, x1 - x0 - k * 2 + 4, r, 12);
      if (o.snow) snow(g, x0 - 1, e - 6, x1 - x0 + 2, r, 6);
    } else if (o.roof === 'front') {
      const a = -H - rise, // the point of the gable
        e = -H + 8;
      if (o.chim) for (const q of [].concat(o.chim)) chimney(g, S, X + W * q - 8, a - D * 0.45 + 40, 46, o.chimC);
      // the gable wall
      g.save();
      g.beginPath();
      g.moveTo(X, -H + 1);
      g.lineTo(0, a);
      g.lineTo(X + W, -H + 1);
      g.clip();
      clad(g, o.gm || o.mat2 || o.mat, o.gc || o.c2 || wc, X, a, W, rise + 2);
      dim(g, 0.1, 0, a, W / 2, rise + 2);
      g.restore();
      if (o.gable) o.gable(g, S, G_);
      else {
        const y = a + rise * 0.5;
        F(g, shade(tr, -0.5), -9, y - 3, 18, 20);
        win(g, S, -6, y, 12, 13, { fr: tr });
      }
      // two slopes running back
      const L = Math.hypot(W / 2 + ov, e - a),
        vx = (W / 2 + ov) / L,
        vy = (e - a) / L;
      plane(g, rm, rc, 0, a, 0, -1, -vx, vy, D, L);
      plane(g, rm, shade(rc, -0.14), 0, a, 0, -1, vx, vy, D, L);
      shape(g, 'rgba(255,244,214,.12)', [0, a, x0, e, x0, e - D, 0, a - D]);
      shape(g, 'rgba(22,12,44,.2)', [0, a, x1, e, x1, e - D, 0, a - D]);
      F(g, shade(rc, -0.5), -4, a - D, 8, D);
      for (let y = a - D; y < a - 4; y += 9) {
        F(g, shade(rc, 0.12), -3, y, 6, 8);
        F(g, shade(rc, 0.36), -3, y, 2, 8);
      }
      // carved boards along the front edge
      wire(g, shade(tr, -0.55), 9, x0, e, 0, a, x1, e);
      wire(g, shade(tr, 0.06), 6, x0, e - 1, 0, a - 1);
      wire(g, shade(tr, -0.16), 6, 0, a - 1, x1, e - 1);
      wire(g, shade(tr, 0.34), 1.5, x0, e - 3, 0, a - 3, x1, e - 3);
      dim(g, 0.26, X, -H + 6, W, 3);
      if (o.snow) {
        shape(g, '#f4f8fd', [0, a - 6, x0 - 2, e - 8, x0 - 2, e - D * 0.3, 0, a - D * 0.34 - 6]);
        shape(g, '#d4e0ee', [0, a - 6, x1 + 2, e - 8, x1 + 2, e - D * 0.24, 0, a - D * 0.34 - 6]);
        shape(g, '#eaf1f9', [0, a - D * 0.66, x0, e - D * 0.7, x0, e - D, 0, a - D]);
        shape(g, '#c9d7e8', [0, a - D * 0.7, x1, e - D * 0.62, x1, e - D, 0, a - D]);
      }
    } else if (o.roof === 'flat') {
      const t = -H - D * 0.72;
      if (o.chim) for (const q of [].concat(o.chim)) chimney(g, S, X + W * q - 9, t + 40, 58, o.chimC, 20);
      clad(g, o.rm || 'metal', rc, X - 2, t, W + 4, D * 0.72);
      dim(g, 0.22, X - 2, t, W + 4, D * 0.72);
      F(g, shade(tr, -0.55), X - 5, t - 9, W + 10, 10);
      clad(g, o.mat2 || o.mat, wc, X - 4, t - 8, W + 8, 8);
      F(g, shade(tr, 0.3), X - 5, t - 10, W + 10, 3);
      if (o.onRoof) o.onRoof(g, S, { t, W, X, H, D, r });
      // the parapet
      F(g, shade(tr, -0.55), X - 6, -H - 11, W + 12, 17);
      clad(g, o.mat2 || o.mat, wc, X - 5, -H - 10, W + 10, 14);
      F(g, tr, X - 6, -H - 12, W + 12, 5);
      F(g, shade(tr, 0.34), X - 6, -H - 12, W + 12, 1);
      F(g, shade(tr, -0.3), X - 6, -H + 2, W + 12, 3);
      if (o.teeth) for (let x = X - 6; x < X + W; x += 16) (F(g, shade(tr, -0.5), x, -H - 21, 10, 10), F(g, shade(tr, 0.08), x + 1, -H - 20, 8, 9), F(g, shade(tr, 0.36), x + 1, -H - 20, 8, 1));
    } else if (o.roof === 'dome') {
      const R1 = (W / 2 + 3) * (o.dw || 1),
        RY = R1 * (o.dh || 0.82),
        by = -H - 6;
      clad(g, o.mat, shade(wc, -0.05), X - 3, by - 8, W + 6, 12);
      ball(g, 0, by - 6, R1, RY, rc, o.rm, o.ribs);
      F(g, shade(tr, -0.5), X - 7, by - 9, W + 14, 9);
      F(g, tr, X - 6, by - 8, W + 12, 6);
      F(g, shade(tr, 0.36), X - 6, by - 8, W + 12, 1);
      if (o.tip) {
        F(g, 0x7d5a1c, -2, by - 6 - RY - 22, 4, 24);
        F(g, 0xf2c14e, -1, by - 6 - RY - 22, 2, 24);
        F(g, 0xf2c14e, -4, by - 6 - RY - 12, 8, 6);
      }
      if (o.chim) for (const q of [].concat(o.chim)) chimney(g, S, X + W * q - 8, by - RY * 0.6, 34, o.chimC);
    } else if (o.roof === 'cap') cap(g, S, 0, -H + 2, W / 2 + ov + 12, rise + D * 0.36, rc, r);
    else if (o.roof === 'cone') {
      const a = -H - rise - D * 0.5,
        e = -H + 8,
        w = W / 2 + ov;
      g.save();
      g.beginPath();
      g.moveTo(-w, e);
      g.quadraticCurveTo(-w * 0.42, e - (e - a) * 0.4, 0, a);
      g.quadraticCurveTo(w * 0.42, e - (e - a) * 0.4, w, e);
      g.quadraticCurveTo(0, e + 12, -w, e);
      g.clip();
      clad(g, rm, rc, -w, a, w * 2, e - a + 14);
      shape(g, 'rgba(255,244,214,.18)', [-w * 0.7, e + 8, 0, a, -w * 0.2, e + 12]);
      shape(g, 'rgba(22,12,44,.3)', [w * 0.3, e + 12, 0, a, w, a, w, e]);
      shape(g, 'rgba(22,12,44,.2)', [w * 0.66, e + 12, 0, a, w, a, w, e]);
      g.restore();
      if (o.snow) shape(g, '#f4f8fd', [-w * 0.26, a + (e - a) * 0.42, 0, a - 3, w * 0.24, a + (e - a) * 0.36, w * 0.1, a + (e - a) * 0.3, 0, a + (e - a) * 0.44, -w * 0.12, a + (e - a) * 0.34]);
      if (o.tip) (F(g, 0x7d5a1c, -2, a - 20, 4, 24), F(g, 0xf2c14e, -1, a - 20, 2, 24), F(g, 0xf2c14e, -4, a - 8, 8, 5));
      if (o.chim) for (const q of [].concat(o.chim)) chimney(g, S, X + W * q - 8, e - 34, 34, o.chimC);
    } else if (o.roof === 'drum') {
      const t = -H - D * 0.42,
        w = W / 2 + 7,
        ry = 24;
      // skin stretched over the top, laced to a painted barrel
      g.save();
      g.beginPath();
      g.moveTo(-w, t);
      g.lineTo(-w, -H + 4);
      g.quadraticCurveTo(0, -H + 22, w, -H + 4);
      g.lineTo(w, t);
      g.clip();
      clad(g, 'board', rc, -w, t, w * 2, 90);
      for (let i = 0; i < 9; i++) dim(g, 0.05 + i * 0.012, w * 0.2 + i * w * 0.09, t, w, 90);
      glow(g, 0.12, -w * 0.8, t, w * 0.3, 90);
      const zig = [];
      for (let i = 0; i <= 14; i++) zig.push(-w + (i * w * 2) / 14, (i % 2 ? t + 18 : -H - 2) + Math.sin((i / 14) * Math.PI) * 14);
      wire(g, 0x3a2418, 5, ...zig);
      wire(g, 0xf2dcae, 3, ...zig);
      g.restore();
      g.fillStyle = css(shade(tr, -0.5));
      g.beginPath();
      g.ellipse(0, t, w + 3, ry + 3, 0, 0, TAU);
      g.fill();
      g.fillStyle = css(tr);
      g.beginPath();
      g.ellipse(0, t, w + 1, ry + 1, 0, 0, TAU);
      g.fill();
      g.fillStyle = '#e9d6ac';
      g.beginPath();
      g.ellipse(0, t, w - 6, ry - 4, 0, 0, TAU);
      g.fill();
      g.fillStyle = '#f8ecca';
      g.beginPath();
      g.ellipse(-w * 0.14, t - 3, w * 0.66, ry * 0.56, 0, 0, TAU);
      g.fill();
      if (o.chim) for (const q of [].concat(o.chim)) chimney(g, S, X + W * q - 8, t + 4, 30, o.chimC);
    }
  }
  /** A dome with its light on the upper left, in bands. */
  function ball(g, x, y, rx, ry, c, m, ribs) {
    g.save();
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, Math.PI, TAU);
    g.lineTo(x + rx, y + 4);
    g.lineTo(x - rx, y + 4);
    g.clip();
    if (m) clad(g, m, c, x - rx, y - ry, rx * 2, ry + 5);
    else F(g, c, x - rx, y - ry, rx * 2, ry + 5);
    const e = (a, b, r1, r2, col) => {
      g.fillStyle = col;
      g.beginPath();
      g.ellipse(x + a * rx, y + b * ry, r1 * rx, r2 * ry, 0, 0, TAU);
      g.fill();
    };
    // shadow is what the lit discs leave uncovered
    g.fillStyle = 'rgba(22,12,44,.26)';
    g.beginPath();
    g.rect(x - rx, y - ry, rx * 2, ry + 5);
    g.ellipse(x - 0.16 * rx, y - 0.04 * ry, rx * 0.98, ry * 0.94, 0, 0, TAU);
    g.fill('evenodd');
    g.fillStyle = 'rgba(22,12,44,.16)';
    g.beginPath();
    g.rect(x - rx, y - ry, rx * 2, ry + 5);
    g.ellipse(x - 0.3 * rx, y - 0.16 * ry, rx * 0.84, ry * 0.8, 0, 0, TAU);
    g.fill('evenodd');
    e(-0.36, -0.44, 0.44, 0.38, 'rgba(255,244,214,.2)');
    e(-0.42, -0.54, 0.22, 0.2, 'rgba(255,244,214,.36)');
    if (ribs)
      for (let i = 1; i < ribs; i++) {
        const u = -1 + (2 * i) / ribs;
        g.strokeStyle = 'rgba(22,12,44,.3)';
        g.lineWidth = 2;
        g.beginPath();
        g.ellipse(x, y, Math.abs(u) * rx, ry, 0, u < 0 ? Math.PI : -Math.PI / 2, u < 0 ? Math.PI * 1.5 : 0);
        g.stroke();
      }
    g.restore();
  }
  /** The cap of a mushroom, big enough to live under. */
  function cap(g, S, x, y, rx, ry, c, r, spots = 6) {
    g.fillStyle = css(shade(c, -0.55));
    g.beginPath();
    g.ellipse(x, y - 2, rx, ry * 0.26 + 4, 0, 0, TAU);
    g.fill();
    g.fillStyle = '#c9b592';
    g.beginPath();
    g.ellipse(x, y - 4, rx - 4, ry * 0.22 + 2, 0, 0, TAU);
    g.fill();
    for (let i = -12; i <= 12; i++) wire(g, 0x8a745c, 1, x + i * rx * 0.03, y - 4 - ry * 0.1, x + (i * rx) / 13, y + ry * 0.14);
    g.save();
    g.beginPath();
    g.moveTo(x - rx, y - 6);
    g.bezierCurveTo(x - rx * 1.02, y - ry * 0.86, x - rx * 0.4, y - ry, x, y - ry);
    g.bezierCurveTo(x + rx * 0.4, y - ry, x + rx * 1.02, y - ry * 0.86, x + rx, y - 6);
    g.quadraticCurveTo(x, y - ry * 0.34, x - rx, y - 6);
    g.clip();
    F(g, c, x - rx, y - ry, rx * 2, ry);
    const e = (a, b, p, q, col) => {
      g.fillStyle = col;
      g.beginPath();
      g.ellipse(x + a * rx, y - b * ry, p * rx, q * ry, 0, 0, TAU);
      g.fill();
    };
    dim(g, 0.24, x - rx, y - ry, rx * 2, ry);
    e(-0.12, 0.62, 0.92, 0.6, css(c));
    e(-0.24, 0.7, 0.64, 0.36, css(shade(c, 0.14)));
    e(-0.32, 0.78, 0.36, 0.18, css(shade(c, 0.3)));
    for (let i = 0; i < spots; i++) {
      const u = -0.78 + (1.56 * (i + 0.5)) / spots + r.r(-0.06, 0.06),
        v = 0.36 + r() * 0.42 * (1 - u * u),
        q = r.r(0.05, 0.1);
      e(u, v, q + 0.016, q * 0.9 + 0.03, css(shade(c, -0.34)));
      e(u, v, q, q * 0.9, '#d8f6e2');
      e(u - q * 0.24, v + q * 0.3, q * 0.5, q * 0.4, '#ffffff');
      S.lamps.push((x + u * rx) / 2, -(y - v * ry) / 2);
    }
    g.restore();
  }
  /** Raid damage: scorched walls, holes, boards nailed over the windows. */
  function scar(g, { W, H, X, rise }, n) {
    const r = RNG(77 + W);
    for (let i = 0; i < 7 * n; i++) {
      const x = X + r() * (W - 18),
        y = -H - rise * 0.8 + r() * (H + rise * 0.5),
        w = r.i(9, 20),
        h = r.i(6, 14);
      F(g, 0x2a1c26, x, y + 2, w, h - 4);
      F(g, 0x2a1c26, x + 3, y, w - 6, h);
      F(g, 0x120c18, x + 3, y + 3, w - 7, h - 6);
    }
    if (n > 1)
      for (let i = 0; i < 4; i++) {
        const x = X + 10 + r() * (W - 50),
          y = -H + 14 + r() * (H - 50);
        wire(g, 0x3a2418, 7, x, y, x + 30, y + r.i(-8, 8));
        wire(g, 0x9a744a, 5, x, y - 1, x + 30, y - 1 + r.i(-8, 8));
      }
  }
  return { F, dim, glow, shape, wire, mat, clad, plane, wallShade, beams, win, door, awning, icon, SIGN, hang, chimney, lantern, ivy, snow, banner, build, ball, cap, INK };
})();
