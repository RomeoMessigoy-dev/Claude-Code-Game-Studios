/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake vista: the sea seen from the side. A painted sky that goes through the whole day, clouds, islands, ships under sail
   with people on them, and the lettering of the title, which is half full of water. Used by the title and the captain maker. */
'use strict';
const VISTA = (() => {
  const { F, shape, wire } = ARCH,
    { th, oval } = THING._,
    N = h => rgb(h),
    BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16),
    abgr = c => 0xff000000 | ((c & 255) << 16) | (c & 0xff00) | (c >> 16);

  /* ---------- what the light does ----------
     sky from the top down to the horizon; sea from the horizon to your feet; cl is cloud from its shadow to its rim. */
  const MOOD = {
    night: {
      sky: ['#050a1c', '#081230', '#0d1c44', '#152b5a', '#20406f', '#33587f', '#4d7690'],
      sea: ['#2a4f74', '#12305a', '#0a1c3e', '#060f26'],
      cl: ['#121f42', '#1e315a', '#30507c', '#6d93b8'],
      hz: ['#12234a', '#1d3560'],
      sun: '#f3f0dc',
      glint: '#cfe3ff',
      crest: '#7fa9cc',
      amb: '#1b2a66',
      a: 0.5,
      star: 1,
      lit: 1,
    },
    dawn: {
      sky: ['#26406f', '#475f94', '#7a7fb2', '#b092bb', '#e3a9ac', '#f9c79a', '#ffe9b8'],
      sea: ['#d9b0b0', '#6b8fb0', '#2f6a90', '#174564'],
      cl: ['#8278aa', '#c396b8', '#f9c3b0', '#fff3d6'],
      hz: ['#7d7cab', '#a48fb4'],
      sun: '#fff6d8',
      glint: '#fff0c4',
      crest: '#ffe3d0',
      amb: '#c78fb0',
      a: 0.16,
      star: 0.15,
      lit: 0.4,
    },
    day: {
      sky: ['#1565ab', '#2379bd', '#3b91cd', '#5dabda', '#86c5e6', '#b2dcee', '#def2f2'],
      sea: ['#7cc9da', '#2b94b8', '#156a94', '#0d4468'],
      cl: ['#8fb6cf', '#c3dce8', '#f3fafb', '#ffffff'],
      hz: ['#5b9ab4', '#7db6c6'],
      sun: '#fffbe0',
      glint: '#ffffff',
      crest: '#eafcff',
      amb: '#ffffff',
      a: 0,
      star: 0,
      lit: 0,
    },
    dusk: {
      sky: ['#182a56', '#363f7c', '#6b4a8c', '#ad567f', '#e06f64', '#f99a57', '#ffd481'],
      sea: ['#e08a66', '#6d4f80', '#2a4470', '#12294a'],
      cl: ['#6b4077', '#b95c7c', '#ff9d6c', '#ffe3a0'],
      hz: ['#5b3f70', '#7d4f7c'],
      sun: '#fff0b0',
      glint: '#ffd98a',
      crest: '#ffc49a',
      amb: '#d9604f',
      a: 0.17,
      star: 0.12,
      lit: 0.75,
    },
  };
  for (const k in MOOD) for (const q in MOOD[k]) MOOD[k][q] = Array.isArray(MOOD[k][q]) ? MOOD[k][q].map(N) : typeof MOOD[k][q] === 'string' ? N(MOOD[k][q]) : MOOD[k][q];
  const DAY = [[0, 'night'], [4.6, 'night'], [6.4, 'dawn'], [7.3, 'dawn'], [9.5, 'day'], [15.8, 'day'], [18, 'dusk'], [19.3, 'dusk'], [21.4, 'night'], [24, 'night']],
    NUM = { a: 1, star: 1, lit: 1 };
  /** The colours of an hour of the day. */
  function light(h) {
    h = ((h % 24) + 24) % 24;
    let i = 1;
    while (h > DAY[i][0]) i++;
    const A = MOOD[DAY[i - 1][1]],
      B = MOOD[DAY[i][1]],
      u = (h - DAY[i - 1][0]) / (DAY[i][0] - DAY[i - 1][0]),
      o = { h };
    for (const k in A) o[k] = Array.isArray(A[k]) ? A[k].map((c, j) => mixC(c, B[k][j], u)) : NUM[k] ? lerp(A[k], B[k], u) : mixC(A[k], B[k], u);
    return o;
  }
  /** Where the sun (or the moon) stands: x and y as parts of the sky, y 0 at the top and 1 at the horizon. */
  function sunAt(h) {
    const day = h > 5.4 && h < 19.7,
      u = day ? (h - 5.4) / 14.3 : ((h + 24 - 19.4) % 24) / 10.2;
    return { day, x: 0.1 + 0.74 * u, y: 1.05 - Math.sin(Math.PI * clamp(u, 0, 1)) * (day ? 0.86 : 0.72) };
  }

  /* ---------- things painted once in numbers and coloured by the hour ---------- */
  /**
   * Draw with draw(g, ink) where ink(1..7) are pens, and the picture can be coloured again and again. g understands the few canvas
   * calls used here but fills whole pixels only: a softened edge between pens 1 and 7 would be pen 4.
   */
  function plate(w, h, draw) {
    const M = new Uint8Array(w * h),
      span = (x0, x1, y, v) => {
        if (y < 0 || y >= h) return;
        for (let x = Math.max(0, x0); x < Math.min(w, x1); x++) M[y * w + x] = v;
      };
    let P = [];
    draw(
      {
        fillStyle: 1,
        rub: 0,
        fillRect(x, y, a, b) {
          const x0 = Math.round(x),
            y0 = Math.round(y);
          for (let j = y0; j < Math.max(y0 + 1, Math.round(y + b)); j++) span(x0, Math.max(x0 + 1, Math.round(x + a)), j, this.fillStyle);
        },
        beginPath() {
          P = [];
        },
        moveTo(x, y) {
          P.push([x, y]);
        },
        lineTo(x, y) {
          P.push([x, y]);
        },
        quadraticCurveTo(a, b, x, y) {
          const [p, q] = P[P.length - 1];
          for (let i = 1; i <= 8; i++) {
            const u = i / 8,
              v = 1 - u;
            P.push([v * v * p + 2 * u * v * a + u * u * x, v * v * q + 2 * u * v * b + u * u * y]);
          }
        },
        ellipse(x, y, a, b) {
          for (let i = 0; i < 24; i++) P.push([x + Math.cos((i / 24) * TAU) * a, y + Math.sin((i / 24) * TAU) * b]);
        },
        fill() {
          for (let y = 0; y < h; y++) {
            const X = [];
            for (let i = 0; i < P.length; i++) {
              const [a, b] = P[i],
                [c, d] = P[(i + 1) % P.length];
              if (b <= y + 0.5 !== d <= y + 0.5) X.push(a + ((y + 0.5 - b) / (d - b)) * (c - a));
            }
            X.sort((a, b) => a - b);
            for (let i = 0; i + 1 < X.length; i += 2) span(Math.round(X[i]), Math.round(X[i + 1]), y, this.rub ? 0 : this.fillStyle);
          }
        },
      },
      i => i,
    );
    const c = mkCanvas(w, h);
    return { w, h, M, c, g: c.getContext('2d') };
  }
  function tint(q, cols) {
    const im = q.g.createImageData(q.w, q.h),
      D = new Uint32Array(im.data.buffer),
      C = cols.map(c => (c === null ? 0 : abgr(c)));
    for (let i = 0; i < D.length; i++) D[i] = C[q.M[i]] || 0;
    q.g.putImageData(im, 0, 0);
  }

  /** A heap of cloud: round heads piled on a level base, lit from the upper right. */
  function cloud(w, h, seed, flat = 0) {
    const r = RNG(seed),
      P = [],
      heads = Math.max(2, Math.round(w / 38)),
      top = [];
    for (let i = 0; i < heads; i++) top.push([lerp(0.2, 0.8, heads === 1 ? 0.5 : i / (heads - 1)) + r.r(-0.05, 0.05), r.r(0.55, 1), r.r(0.13, 0.2)]);
    top[r.i(0, heads - 1)][1] = 1;
    const line = u => {
      let v = 0.2;
      for (const [x, a, s] of top) v = Math.max(v, a * Math.exp(-Math.pow((u - x) / s, 2)));
      return v * Math.min(1, Math.min(u, 1 - u) * 6 + 0.12);
    };
    // big soft bodies inside, small round ones along the outline
    for (let i = 0; i < w / 5; i++) {
      const u = (i + 0.5) / (w / 5),
        t = line(u) * h;
      P.push([u * w, h - t * 0.5, Math.max(3, Math.min(t * 0.52, h * 0.4)), 0]);
      if (t > h * 0.22) {
        const q = r.r(0.12, 0.21) * h;
        P.push([u * w + r.r(-2, 2), h - t + q, q, r.r(2, 6)]);
      }
      if (t > h * 0.5 && r.chance(0.55)) {
        const q = r.r(0.14, 0.24) * h;
        P.push([u * w + r.r(-3, 3), h - t * r.r(0.55, 0.72), q, r.r(5, 9)]);
      }
    }
    const M = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      // the base is level but not cut with a knife
      const near = (h - 1 - y) / (h * 0.16),
        pull = near < 1 ? (1 - near) * (1 - near) * h * 0.62 : 0;
      for (let x = 0; x < w; x++) {
        if (x < pull + 3 * Math.sin(y * 1.9) || x > w - 1 - pull + 3 * Math.sin(y * 2.3 + 1)) continue;
        let bz = -1,
          l = 0;
        for (const p of P) {
          const dx = x - p[0],
            dy = y - p[1],
            d = dx * dx + dy * dy,
            q = p[2] * p[2];
          if (d > q) continue;
          const z = Math.sqrt(q - d) + p[3];
          if (z > bz) {
            bz = z;
            l = (dx * 0.5 - dy * 0.86) / p[2];
          }
        }
        if (bz < 0) continue;
        // mostly where it is in the heap, a little where it is on its own round head
        const v = 1 - y / h,
          b = (BAYER[(y & 3) * 4 + (x & 3)] - 0.5) * 0.17,
          q = v * 1.02 - 0.2 + l * (0.2 + v * 0.26) + (x / w - 0.5) * 0.16 - flat + b;
        M[y * w + x] = q > 0.8 ? 4 : q > 0.42 ? 3 : q > 0.1 ? 2 : 1;
      }
    }
    const c = mkCanvas(w, h);
    return { w, h, M, c, g: c.getContext('2d') };
  }
  /** High thin streaks. */
  const wisp = (w, h, seed) =>
    plate(w, h, (g, ink) => {
      const r = RNG(seed);
      for (let i = 0; i < 9; i++) {
        const y = 2 + i * ((h - 4) / 9),
          x = r.r(0, w * 0.35),
          l = r.r(w * 0.3, w * 0.62);
        g.fillStyle = ink(r.chance(0.5) ? 3 : 2);
        g.fillRect(x, y, l, r.i(1, 2));
        g.fillRect(x + l * 0.2, y - 1, l * 0.5, 1);
      }
    });

  /* the far shores: 1 dark, 2 middle, 3 lit side, 4 windows, 5 whitewash, 6 red paint, 7 snow and smoke */
  const ridge = (g, c, x0, w, y0, h, r, rough = 1) => {
    g.fillStyle = c;
    let v = 0;
    for (let i = 0; i < w; i++) {
      v = v * 0.9 + r.r(-1, 1) * rough;
      const u = i / w,
        q = Math.pow(Math.sin(u * Math.PI), 0.8) * h + v;
      g.fillRect(x0 + i, y0 - q, 1, q + 1);
    }
  };
  const SHORE = {
    /** Cranes, a whitewashed town and the Long Lamp. */
    harbour: () =>
      plate(132, 74, (g, ink) => {
        const r = RNG(3);
        ridge(g, ink(1), 0, 132, 74, 22, r, 0.7);
        ridge(g, ink(2), 24, 90, 74, 14, r, 0.5);
        for (let i = 0; i < 13; i++) {
          const x = 30 + i * 5.4,
            h = r.i(5, 10),
            y = 74 - 6 - Math.sin(((x - 24) / 90) * Math.PI) * 9;
          g.fillStyle = ink(i % 3 ? 5 : 3);
          g.fillRect(x, y - h, 5, h + 3);
          g.fillStyle = ink(1);
          g.fillRect(x - 0.5, y - h - 2, 6, 2);
          g.fillStyle = ink(4);
          if (i % 2) g.fillRect(x + 1.5, y - h + 2, 1.4, 2);
        }
        // the light
        g.fillStyle = ink(1);
        g.beginPath();
        g.moveTo(2, 74);
        g.lineTo(8, 62);
        g.lineTo(26, 60);
        g.lineTo(32, 74);
        g.fill();
        for (let i = 0; i < 38; i++) {
          g.fillStyle = ink(((i / 8) | 0) % 2 ? 6 : 5);
          const w = lerp(4.4, 6.4, i / 38);
          g.fillRect(17 - w / 2, 23 + i, w, 1.2);
          g.fillStyle = ink(1);
          g.fillRect(17 - w / 2, 23 + i, 1.4, 1.2);
        }
        g.fillStyle = ink(1);
        g.fillRect(12.5, 21, 9, 2);
        g.fillRect(14, 13, 6, 3);
        g.fillRect(16.4, 10, 1.4, 4);
        g.fillStyle = ink(4);
        g.fillRect(14.4, 16, 5.2, 5);
        // cranes
        for (const [x, f] of [[104, 1], [117, -1]]) {
          g.fillStyle = ink(1);
          g.fillRect(x, 48, 2, 22);
          for (let i = 0; i < 16; i++) g.fillRect(x + f * i, 48 - i * 0.55, 1.4, 1.4);
          g.fillRect(x + f * 15, 40, 1, 12);
        }
      }),
    /** A mountain that is thinking about it. */
    peak: () =>
      plate(156, 92, (g, ink) => {
        const r = RNG(8),
          P = (c, ...p) => {
            g.fillStyle = ink(c);
            g.beginPath();
            for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
            g.fill();
          };
        // the shaded side, then ribs of rock catching the light, one behind another
        P(1, 2, 92, 22, 80, 38, 66, 52, 46, 62, 30, 70, 19, 86, 18, 93, 30, 102, 48, 116, 64, 134, 80, 154, 92);
        P(2, 80, 19, 86, 18, 93, 30, 102, 48, 116, 64, 134, 80, 154, 92, 112, 92, 100, 74, 92, 52, 86, 36);
        P(3, 88, 22, 93, 30, 101, 47, 98, 50, 91, 36);
        P(3, 103, 51, 116, 65, 126, 76, 118, 74, 106, 60);
        P(3, 98, 66, 108, 78, 122, 92, 110, 92, 101, 78);
        P(2, 52, 48, 62, 31, 58, 48, 48, 62, 40, 70);
        P(2, 40, 68, 46, 66, 36, 80, 22, 88, 26, 80);
        // the mouth, and what has run out of it
        P(4, 71, 19, 85, 18, 82, 20, 74, 21);
        P(6, 76, 20, 80, 20, 79, 30, 82, 42, 78, 50, 77, 38, 74, 30);
        // snow, where it can
        P(7, 62, 30, 70, 19, 74, 21, 73, 29, 70, 27, 68, 36, 65, 32, 60, 40, 58, 37);
        P(7, 83, 20, 86, 18, 93, 30, 97, 38, 93, 36, 91, 41, 87, 32, 85, 34);
        ridge(g, ink(1), 0, 62, 92, 13, r, 0.6);
        ridge(g, ink(1), 100, 56, 92, 11, r, 0.6);
        for (let i = 0; i < 9; i++) {
          g.fillStyle = ink(4);
          if (i % 3) g.fillRect(8 + i * 5, 86 + (i % 2), 1.4, 1.4);
        }
      }),
    /** Two arches and a crooked wood. */
    arch: () =>
      plate(110, 50, (g, ink) => {
        const r = RNG(21);
        ridge(g, ink(1), 0, 74, 50, 17, r, 0.8);
        g.fillStyle = ink(1);
        g.beginPath();
        g.moveTo(66, 50);
        g.lineTo(70, 16);
        g.quadraticCurveTo(84, 4, 98, 15);
        g.lineTo(108, 50);
        g.fill();
        g.fillStyle = ink(2);
        g.beginPath();
        g.moveTo(92, 50);
        g.lineTo(90, 18);
        g.quadraticCurveTo(95, 12, 98, 15);
        g.lineTo(108, 50);
        g.fill();
        g.rub = 1;
        g.beginPath();
        g.ellipse(86, 50, 9, 24);
        g.fill();
        g.rub = 0;
        for (let i = 0; i < 15; i++) {
          const x = 8 + i * 4.2 + r.r(-1, 1),
            y = 50 - Math.pow(Math.sin((x / 74) * Math.PI), 0.8) * 17;
          g.fillStyle = ink(i % 3 ? 1 : 2);
          g.fillRect(x, y - 6, 1.2, 7);
          g.beginPath();
          g.ellipse(x + 0.5, y - 7, r.r(2.6, 4), r.r(2, 3.4), 0, 0, TAU);
          g.fill();
        }
      }),
  };

  /* ---------- ships from the side ---------- */
  /* half length, freeboard, height of the castle aft, masts as [where, height, courses], guns, jibs, gaff sail aft */
  const RIGS = {
    skiff: { L: 46, h: 10, c: 0, m: [[-0.02, 84, 1]], g: 0, j: 1 },
    sloop: { L: 60, h: 14, c: 5, m: [[0.06, 112, 2]], g: 2, j: 2, gaff: 1 },
    brig: { L: 78, h: 18, c: 9, m: [[-0.3, 122, 2], [0.3, 132, 2]], g: 4, j: 2, gaff: 1 },
    galleon: { L: 94, h: 23, c: 15, m: [[-0.5, 118, 2], [-0.04, 150, 3], [0.42, 136, 2]], g: 6, j: 2 },
    cutter: { L: 66, h: 15, c: 6, m: [[-0.24, 112, 2], [0.28, 118, 2]], g: 3, j: 2 },
    warship: { L: 98, h: 25, c: 16, m: [[-0.5, 124, 2], [-0.02, 154, 3], [0.46, 140, 3]], g: 7, j: 2 },
    lullaby: { L: 82, h: 18, c: 10, m: [[-0.3, 124, 2], [0.32, 134, 2]], g: 3, j: 2, gaff: 1 },
  };
  const FR = 8; // pictures in one swing of the sails
  /** The line of the deck: a castle aft, a dip amidships, and a rise at the bow. */
  const deckAt = ({ L, h, c }, x) => {
    const u = x / L;
    return u < -0.62 ? -h - c - (u < -0.98 ? 2 : 0) : u < -0.58 ? -h - c * 0.5 : -h + 2.4 * Math.cos(u * 2.2) - (u > 0.5 ? Math.pow((u - 0.5) / 0.5, 2) * h * 0.55 : 0);
  };
  const yard_ = new Map(); // the last few ships drawn: repainting one makes eight new pictures, and nobody goes back to the old ones
  /** One picture of a ship under sail, bow to the right, standing at the waterline. f is 0..7. */
  function ship(o, f) {
    const id = `${o.cls}|${o.hullC}|${o.sailC}|${o.flagC}|${o.flagS || 0}`;
    let A = yard_.get(id);
    if (!A) {
      if (yard_.size > 3) yard_.delete(yard_.keys().next().value);
      yard_.set(id, (A = []));
    }
    if (!A[f]) {
      A[f] = paintShip(o, f, `side|${id}|${f}`);
      propCache.delete(`th|side|${id}|${f}`);
    }
    return A[f];
  }
  function paintShip(o, f, key) {
    const S = RIGS[o.cls] || RIGS.brig,
      { L, h, c } = S,
      hull = N(o.hullC || '#6b3a30'),
      sail = N(o.sailC || '#f3dfc0'),
      flagC = N(o.flagC || '#1b1330'),
      emb = FLAG[(o.flagS || 0) % FLAG.length],
      a = (f / FR) * TAU,
      top = Math.max(...S.m.map(m => m[1])) + h + 26,
      pale = shade(hull, 0.62);
    return th(key, L + 44, top / 2, 8, g => {
      const deck = x => deckAt(S, x),
        low = 12;
      // yards and canvas go up before the hull, so the rail covers their feet
      const sailAt = (x, y0, w0, w1, hh, bulge, mark, dark) => {
        const b0 = bulge * (0.82 + 0.18 * Math.sin(a + x * 0.02));
        for (let j = 0; j < hh; j++) {
          const u = j / hh,
            w = lerp(w0, w1, u),
            bl = Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.1)) * b0 + Math.sin(a + u * 3.4) * 1.2,
            x0 = x - w / 2 + bl * 0.55,
            x1 = x + w / 2 + bl,
            n = x1 - x0,
            k = 0.05 + 0.1 * u + (dark || 0);
          F(g, shade(sail, -k - 0.1), x0, y0 + j, n, 1.2);
          F(g, shade(sail, -k * 0.35), x0 + n * 0.22, y0 + j, n * 0.7, 1.2);
          F(g, shade(sail, 0.24 - k * 0.5), x0 + n * 0.52, y0 + j, n * 0.34, 1.2);
          if (j % 9 === 8) F(g, shade(sail, -0.24), x0, y0 + j, n, 0.9);
          for (let q = 1; q < 5; q++) F(g, shade(sail, -0.15), x0 + (n * q) / 5, y0 + j, 1, 1.2);
          if (mark && u > 0.16 && u < 0.86)
            for (let i = 0; i < n; i++) {
              const ex = (i / n) * 2 - 1,
                ey = (u - 0.51) * 2.9;
              if (Math.abs(ex) < 0.62 && emb(ex * 1.66, ey)) F(g, mixC(flagC, sail, ex < -0.2 ? 0.16 : 0.05), x0 + i, y0 + j, 1.2, 1.2);
            }
        }
        // the foot is cut in a curve
        const w = w1,
          bl = Math.sin(Math.PI * 0.96) * b0;
        shape(g, shade(sail, -0.3), [x - w / 2 + bl * 0.55, y0 + hh - 1, x + w / 2 + bl, y0 + hh - 1, x + w / 2 + bl, y0 + hh + 1.4, x + bl, y0 + hh - 0.6, x - w / 2 + bl * 0.55, y0 + hh + 1.4]);
      };
      const yard = (x, y, w) => (wire(g, 0x3a2418, 3.4, x - w / 2 - 4, y, x + w / 2 + 5, y - 1), wire(g, 0x8a5f3e, 1.4, x - w / 2 - 3, y - 0.8, x + w / 2 + 4, y - 1.8));
      const M = S.m.map(([u, mh, n]) => ({ x: u * L, y: deck(u * L), t: deck(u * L) - mh, mh, n }));
      const last = M[M.length - 1],
        bow = [L + 4, deck(L - 2) - 1],
        tip = [L + (S.L > 60 ? 34 : 24), deck(L - 2) - (S.L > 60 ? 15 : 9)];
      // stays, shrouds and the triangles forward
      for (const m of M) {
        for (const s of [-1, 1]) for (const k of [9, 15, 21]) wire(g, 0x4a3a34, 1, m.x, m.t + m.mh * 0.34, m.x + s * k, m.y);
        for (let i = 1; i < 9; i++) wire(g, 0x5a463a, 0.8, m.x - 21 * (i / 9), lerp(m.t + m.mh * 0.34, m.y, i / 9), m.x + 21 * (i / 9), lerp(m.t + m.mh * 0.34, m.y, i / 9));
      }
      for (let i = 1; i < M.length; i++) wire(g, 0x4a3a34, 1, M[i - 1].x, M[i - 1].t + 14, M[i].x, M[i].t + M[i].mh * 0.4);
      for (let q = 0; q < S.j; q++) {
        const k = q / 2,
          ax = lerp(last.x + 4, tip[0] - 4, 0.12 + k * 0.1),
          ay = last.t + last.mh * (0.22 + k * 0.34),
          bx = lerp(last.x, tip[0], 0.96 - k * 0.42),
          by = lerp(last.y, tip[1], 0.98 - k * 0.3),
          cx_ = lerp(last.x, bx, 0.24) + 3,
          cy_ = last.y - 13 - q * 3,
          bl = 5 + Math.sin(a + q) * 1.6;
        g.fillStyle = css(shade(sail, -0.16 - q * 0.05));
        g.beginPath();
        g.moveTo(ax, ay);
        g.quadraticCurveTo((ax + bx) / 2 + 2, (ay + by) / 2 + 3, bx, by);
        g.quadraticCurveTo((bx + cx_) / 2, (by + cy_) / 2 + bl * 0.5, cx_, cy_);
        g.quadraticCurveTo((ax + cx_) / 2 + bl, (ay + cy_) / 2, ax, ay);
        g.fill();
        g.fillStyle = css(shade(sail, 0.1 - q * 0.05));
        g.beginPath();
        g.moveTo(ax + 1, ay + 6);
        g.quadraticCurveTo((ax + bx) / 2 + 1, (ay + by) / 2 + 5, bx - 3, by - 1);
        g.lineTo(lerp(cx_, bx, 0.5), lerp(cy_, by, 0.5) - 2);
        g.quadraticCurveTo((ax + cx_) / 2 + bl + 4, (ay + cy_) / 2 + 3, ax + 1, ay + 6);
        g.fill();
        wire(g, 0x4a3a34, 1, last.x, ay - 6, ax, ay, bx, by);
      }
      if (S.gaff) {
        const m = M[0],
          x = m.x - 3,
          bl = Math.sin(a + 1) * 1.8,
          ex = -L - 9;
        g.fillStyle = css(shade(sail, -0.2));
        g.beginPath();
        g.moveTo(x, m.t + m.mh * 0.46);
        g.lineTo(lerp(x, ex, 0.72), m.t + m.mh * 0.38);
        g.quadraticCurveTo(lerp(x, ex, 0.9) - bl, m.y - 34, ex + 6, m.y - c - 10);
        g.lineTo(x, m.y - c - 7);
        g.fill();
        g.fillStyle = css(shade(sail, 0));
        g.beginPath();
        g.moveTo(x, m.t + m.mh * 0.5);
        g.lineTo(lerp(x, ex, 0.5), m.t + m.mh * 0.45);
        g.quadraticCurveTo(lerp(x, ex, 0.6) - bl, m.y - 34, lerp(x, ex, 0.52), m.y - c - 11);
        g.lineTo(x, m.y - c - 9);
        g.fill();
        wire(g, 0x4a3226, 3, x, m.t + m.mh * 0.46, lerp(x, ex, 0.76), m.t + m.mh * 0.36);
        wire(g, 0x4a3226, 3, x, m.y - c - 6, ex, m.y - c - 9);
      }
      for (const [i, m] of M.entries()) {
        wire(g, 0x3a2418, 6, m.x, m.y + 6, m.x, m.t + m.mh * 0.3);
        wire(g, 0x7a5436, 4, m.x, m.y + 6, m.x, m.t + m.mh * 0.3);
        wire(g, 0xa87848, 1.4, m.x - 1, m.y + 4, m.x - 1, m.t + m.mh * 0.32);
        wire(g, 0x3a2418, 4, m.x, m.t + m.mh * 0.34, m.x, m.t);
        wire(g, 0x8a6240, 2, m.x, m.t + m.mh * 0.34, m.x, m.t);
        const span = m.mh - 24,
          n = m.n,
          main = i === (M.length > 2 ? 1 : M.length - 1),
          w = (M.length > 1 ? L * (M.length > 2 ? 0.5 : 0.66) : L * 1.02) * (main ? 1 : 0.92);
        let y = m.t + 12;
        for (let q = 0; q < n; q++) {
          const part = n === 1 ? 1 : n === 2 ? [0.4, 0.6][q] : [0.26, 0.33, 0.41][q],
            hh = span * part - 5,
            w0 = w * (n === 1 ? 0.72 : lerp(0.56, 0.86, q / Math.max(1, n - 1))),
            w1 = w * (n === 1 ? 1 : lerp(0.74, 1.02, q / Math.max(1, n - 1)));
          sailAt(m.x + 1, y, w0, w1, hh, 7 + hh * 0.12, main && q === n - 1, i % 2 ? 0 : 0.05);
          yard(m.x, y - 1, w0);
          y += hh + 5;
        }
        // a place to look out from
        if (S.L > 60 && main) {
          F(g, 0x3a2418, m.x - 7, m.t + 7, 14, 6);
          F(g, 0x8a6240, m.x - 6, m.t + 7, 12, 4);
          F(g, 0xb58a5a, m.x - 6, m.t + 7, 7, 1.4);
        }
      }
      /* the hull, a plank at a time */
      const LB = -L - 2,
        RB = L + 6;
      for (let x = LB; x < RB; x += 1) {
        const u = x / L,
          y0 = deck(clamp(x, -L, L)),
          // how far down it goes before it curves away: the stem rakes forward, the stern tucks in
          y1 = u > 0.72 ? lerp(low, y0 + 4, Math.pow((u - 0.72) / 0.36, 1.7)) : u < -0.9 ? lerp(low, -h * 0.45, (-u - 0.9) / 0.13) : low;
        if (y1 <= y0) continue;
        const H_ = y1 - y0;
        for (let j = 0; j < H_; j += 1) {
          const v = j / (h + c * (u < -0.62 ? 1 : 0) + low),
            yy = y0 + j,
            band = yy > -h * 0.62 && yy < -h * 0.62 + h * 0.34;
          let q = shade(hull, -0.05 - v * 0.42 + (u > 0.5 ? 0.07 : 0));
          if (j < 2) q = shade(hull, 0.3);
          else if (j < 3.6) q = shade(hull, -0.42);
          else if (band && S.L > 50) q = shade(pale, -0.06 - v * 0.24);
          else if ((((yy - y0 * 0.35) | 0) + 60) % 4 === 0) q = shade(q, -0.24);
          if (yy > 2) q = shade(q, -0.25);
          F(g, q, x, yy, 1.2, 1.2);
        }
      }
      // rail with its posts
      for (let x = -L + 2; x < L - 4; x += 5) {
        const y = deck(x);
        F(g, shade(hull, 0.12), x, y - 5, 1.6, 5);
      }
      for (let x = -L; x < L - 2; x += 1) F(g, shade(hull, 0.36), x, deck(x) - 6, 1.3, 1.8);
      // ports, each with its lid up
      for (let i = 0; i < S.g; i++) {
        const x = lerp(-0.46, 0.62, S.g === 1 ? 0.5 : i / (S.g - 1)) * L,
          y = -h * 0.62 + h * 0.05;
        F(g, 0x120c18, x - 3, y, 6, h * 0.25);
        F(g, 0x5a5668, x - 1, y + h * 0.1, 6, 2.6);
        F(g, 0x9a96a8, x - 1, y + h * 0.1, 6, 1);
        F(g, shade(hull, -0.2), x - 3.6, y - 2.4, 7.2, 2.4);
      }
      // stern windows, gilding and a lantern
      if (c) {
        const x = -L * 0.94,
          n = c > 10 ? 4 : 3;
        for (let r = 0; r < (c > 12 ? 2 : 1); r++)
          for (let i = 0; i < n; i++) {
            F(g, 0x8a5a1c, x + i * 7 - 1, -h - c + 5 + r * 9, 6, 7);
            F(g, 0xffd98a, x + i * 7, -h - c + 6 + r * 9, 4, 5);
            F(g, 0xfff3c8, x + i * 7, -h - c + 6 + r * 9, 2, 2.4);
          }
        F(g, 0xd9a441, -L, -h - c + 2, L * 0.36, 1.6);
        F(g, 0xd9a441, -L, -h - c + 14 + (c > 12 ? 9 : 0), L * 0.36, 1.4);
      }
      wire(g, 0x3a2418, 2, -L + 1, deck(-L + 2) - 4, -L - 3, deck(-L + 2) - 15);
      F(g, 0x3a2418, -L - 6, deck(-L + 2) - 23, 7, 9);
      F(g, 0xffe08a, -L - 5, deck(-L + 2) - 21, 5, 6);
      // the spar forward, and somebody's idea of luck under it
      wire(g, 0x3a2418, 5, bow[0] - 14, bow[1] + 4, tip[0], tip[1]);
      wire(g, 0x8a6240, 2.6, bow[0] - 13, bow[1] + 3, tip[0] - 1, tip[1]);
      oval(g, 0x8a5a1c, L + 7, bow[1] + 9, 4.4, 5.2, 0.5);
      oval(g, 0xf2c14e, L + 6, bow[1] + 8, 3, 3.6, 0.5);
      F(g, 0x8a5a1c, L + 4, bow[1] + 14, 8, 1.8);
      if (S.L > 50) {
        // anchor, catted
        const x = L * 0.78,
          y = deck(x) + 7;
        wire(g, 0x2a2734, 2, x, y, x, y + 10);
        wire(g, 0x2a2734, 2, x - 5, y + 7, x, y + 11, x + 5, y + 7);
        F(g, 0x2a2734, x - 3, y + 1, 6, 1.6);
      }
      // the flag at the main top
      const fm = M.length > 2 ? M[1] : last,
        fw = S.L > 60 ? 30 : 23,
        fh = S.L > 60 ? 18 : 14;
      wire(g, 0x3a2418, 2, fm.x, fm.t + 2, fm.x, fm.t - fh - 5);
      for (let i = 0; i < fw; i++) {
        const u = i / fw,
          y = fm.t - fh - 4 + Math.sin(u * 5.2 - a) * 2.6 * u + u * 1.5,
          s = Math.cos(u * 5.2 - a) * u;
        F(g, shade(flagC, s * 0.2), fm.x + 1 + i, y, 1.2, fh);
        for (let j = 0; j < fh; j++) {
          const ex = ((i - fw * 0.5) / (fh * 0.5)) * 1.15,
            ey = (j / fh - 0.5) * 2.5;
          if (Math.abs(ex) < 1.1 && Math.abs(ey) < 1.1 && emb(ex, ey)) F(g, shade(0xf3ead6, s * 0.2 - 0.04), fm.x + 1 + i, y + j, 1.2, 1.2);
        }
      }
    });
  }
  /** Places people can stand on a ship: the bow, the castle, the waist, by the main mast, forward. */
  const POSTS = [0.76, -0.82, 0.06, -0.44, 0.44];

  /* ---------- the title's letters ---------- */
  /* each letter is [width, draw(g)] on a line of 0, 46 pixels tall; thick strokes down, thin ones up, like a sign painter's */
  const P_ = (g, ...p) => {
    g.beginPath();
    for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
    g.fill();
  };
  const foot = (g, x, w, y = 0, s = -1) => P_(g, x - w / 2 - 4, y, x + w / 2 + 4, y, x + w / 2 + 3, y + 2.6 * s, x + w / 2, y + 5.6 * s, x - w / 2, y + 5.6 * s, x - w / 2 - 3, y + 2.6 * s);
  const GLYPH = {
    S: [29, g => {
      g.lineWidth = 8.6;
      g.beginPath();
      g.moveTo(24.6, -34);
      g.bezierCurveTo(22, -46, 5.6, -46, 5.4, -33.6);
      g.bezierCurveTo(5.4, -22.4, 24, -24.4, 24, -12.4);
      g.bezierCurveTo(24, 0.4, 6.6, -0.4, 4, -13);
      g.stroke();
      P_(g, 21.4, -45.6, 28.6, -45.6, 28.6, -30, 25.6, -30, 21, -38);
      P_(g, 0, -17, 3.4, -17, 8.6, -7, 7.4, 0, 0, 0);
    }],
    A: [37, g => {
      P_(g, 15.6, -46, 21.6, -46, 35, 0, 24.6, 0);
      P_(g, 15.6, -46, 19, -40, 7.4, 0, 3, 0);
      foot(g, 5.4, 4);
      foot(g, 30, 10);
      P_(g, 9, -17, 25, -17, 26, -12.4, 7.6, -12.4);
    }],
    L: [28, g => {
      P_(g, 4, -45, 13.6, -45, 13.6, 0, 4, 0);
      foot(g, 8.8, 9.6);
      foot(g, 8.8, 9.6, -45.6, 1);
      P_(g, 9, -5.4, 27, -5.4, 27, 0, 9, 0);
      P_(g, 23, -5, 28, -15, 28, 0, 22, 0);
    }],
    // an anchor, standing in for the T
    T: [36, g => {
      P_(g, 14, -40, 22, -40, 22.6, -2, 13.4, -2);
      P_(g, 1, -41, 35, -41, 35, -35, 1, -35);
      P_(g, 1, -42.6, 6, -42.6, 6, -33.4, 1, -33.4);
      P_(g, 30, -42.6, 35, -42.6, 35, -33.4, 30, -33.4);
      g.lineWidth = 3.6;
      g.beginPath();
      g.arc(18, -46, 4.4, 0, TAU);
      g.stroke();
      g.lineWidth = 6.4;
      g.beginPath();
      g.moveTo(3.6, -13);
      g.quadraticCurveTo(7, -1.6, 18, -1.6);
      g.quadraticCurveTo(29, -1.6, 32.4, -13);
      g.stroke();
      P_(g, -0.6, -10.6, 4, -20, 10, -9.6);
      P_(g, 36.6, -10.6, 32, -20, 26, -9.6);
      P_(g, 14, -3, 22, -3, 18, 2.4);
    }],
    W: [51, g => {
      P_(g, 2, -45, 12.4, -45, 21, -9, 17.6, 1, 14, 1);
      P_(g, 14, 1, 17.6, 1, 28, -38, 24.6, -42);
      P_(g, 20.6, -45, 31, -45, 38.6, -9, 35.4, 1, 31.8, 1);
      P_(g, 31.8, 1, 35.4, 1, 47.6, -45, 43.4, -45);
      foot(g, 7.4, 9, -45.6, 1);
      foot(g, 26, 9, -45.6, 1);
      foot(g, 45.4, 4, -45.6, 1);
    }],
    K: [38, g => {
      P_(g, 4, -45, 13.6, -45, 13.6, 0, 4, 0);
      foot(g, 8.8, 9.6);
      foot(g, 8.8, 9.6, -45.6, 1);
      P_(g, 12, -20, 28, -45, 32.6, -45, 14, -14.6);
      foot(g, 30.4, 3.4, -45.6, 1);
      P_(g, 16, -26, 21, -31, 35, 0, 24.4, 0);
      P_(g, 24, 0, 27, -5.6, 38.6, -3, 39, 0);
    }],
    E: [30, g => {
      P_(g, 4, -45, 13.6, -45, 13.6, 0, 4, 0);
      P_(g, 0, -45.6, 26.6, -45.6, 26.6, -34.6, 23.4, -38.6, 20, -40.4, 0, -40.4);
      P_(g, 0, 0, 28.6, 0, 29.6, -12.6, 24.4, -7.4, 20.6, -5.4, 0, -5.4);
      P_(g, 12, -25.6, 19, -25.6, 22, -29.6, 22, -17, 19, -21, 12, -21);
    }],
  };
  let LOGO = null;
  /** The word, painted twice: once dry, once as it looks under water. */
  function letters() {
    if (LOGO) return LOGO;
    const word = 'SALTWAKE',
      gap = [-1, -3, -2, -3, -7, -1, 0],
      pad = 6;
    let x = pad;
    const at = [...word].map((q, i) => {
      const o = { x, w: GLYPH[q][0] };
      x += GLYPH[q][0] + (gap[i] || 0) + 2;
      return o;
    });
    const w = Math.ceil(x + pad),
      up = 58,
      h = up + 14,
      m = mkCanvas(w, h),
      g = m.getContext('2d', { willReadFrequently: true });
    g.fillStyle = g.strokeStyle = '#fff';
    [...word].forEach((q, i) => {
      g.save();
      g.translate(at[i].x, up);
      GLYPH[q][1](g);
      g.restore();
    });
    const A = g.getImageData(0, 0, w, h).data,
      on = (i, j) => i >= 0 && j >= 0 && i < w && j < h && A[(j * w + i) * 4 + 3] > 118,
      make = f => {
        const c = mkCanvas(w, h),
          k = c.getContext('2d'),
          im = k.createImageData(w, h),
          D = new Uint32Array(im.data.buffer);
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D[j * w + i] = f(i, j);
        k.putImageData(im, 0, 0);
        return c;
      },
      near = (i, j) => on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1) || on(i - 1, j - 1) || on(i + 1, j - 1) || on(i - 1, j + 1) || on(i + 1, j + 1);
    const paint = (T_, edge, drop) =>
      make((i, j) => {
        if (on(i, j)) {
          const u = clamp((j - (up - 47)) / 47, 0, 0.999) * (T_.length - 1),
            k = Math.floor(u),
            c = T_[u - k > BAYER[(j & 3) * 4 + (i & 3)] ? k + 1 : k];
          // cut like wood: light on the upper left, shade on the lower right
          if (!on(i - 1, j - 1) || !on(i, j - 1)) return abgr(shade(c, 0.55));
          if (!on(i + 1, j + 1) || !on(i, j + 1)) return abgr(shade(c, -0.34));
          return abgr(c);
        }
        if (near(i, j)) return abgr(edge);
        // the letters stand off the picture
        for (let d = 1; d < 5; d++) if (on(i, j - d) || on(i - 1, j - d) || on(i + 1, j - d)) return d < 4 || near(i, j - 3) ? abgr(drop) : 0;
        return 0;
      });
    LOGO = {
      w,
      h,
      up,
      at,
      air: paint([0xfffbe8, 0xfff0c4, 0xfadd90, 0xf2c14e, 0xe59a3a, 0xd9743a], 0x2a1430, 0x180c22),
      sea: paint([0x9ff5e4, 0x62dccb, 0x35b8b0, 0x1f8f98, 0x186c80, 0x124e66], 0x0f1f38, 0x0a1428),
    };
    return LOGO;
  }
  /**
   * The word at x, y (its left end and its baseline). t runs the water in it; `rise` 0..1 brings the letters up out of it
   * one after another.
   */
  function logo(g, x, y, t, rise = 1, level = 0.4) {
    const L = letters(),
      surf = i => -46 * level + Math.sin(i * 0.052 - t * 1.9) * 2.6 + Math.sin(i * 0.121 + t * 2.7) * 1.3;
    L.at.forEach((q, n) => {
      const u = clamp(rise * 2.1 - n * 0.14, 0, 1),
        dy = Math.round((1 - (1 - Math.pow(1 - u, 3))) * 46 + (u > 0 && u < 1 ? 0 : Math.sin(t * 1.3 + n * 0.9) * 0.9));
      if (u <= 0) return;
      const x0 = n ? q.x - 1 : 0,
        x1 = n < L.at.length - 1 ? L.at[n + 1].x - 1 : L.w;
      g.globalAlpha = Math.min(1, u * 1.6);
      for (let i = x0; i < x1; i += 2) {
        const s = Math.round(L.up + surf(i)),
          w = Math.min(2, x1 - i);
        g.drawImage(L.air, i, 0, w, s, x + i, y - L.up + dy, w, s);
        g.drawImage(L.sea, i, s, w, L.h - s, x + i, y - L.up + s + dy, w, L.h - s);
      }
      g.globalAlpha = 1;
    });
    if (rise < 1) return;
    // foam along the line, only where there is letter to break on
    const D = L.hit || (L.hit = L.air.getContext('2d').getImageData(0, 0, L.w, L.h).data);
    for (let i = 0; i < L.w; i++) {
      const s = Math.round(L.up + surf(i)),
        k = (s * L.w + i) * 4;
      if (D[k + 3] < 200 || D[k] < 90) continue;
      g.fillStyle = '#fbfffa';
      g.fillRect(x + i, y - L.up + s - 1, 1, 1.6);
      if (Math.sin(i * 0.9 + t * 3) > 0.55) {
        g.fillStyle = '#c9fff2';
        g.fillRect(x + i, y - L.up + s + 1, 1, 1);
      }
    }
  }

  /* ---------- the whole picture ---------- */
  /* two sheets of chop, 256 texels square, that repeat without a seam */
  let CHOP = null;
  function chop() {
    if (CHOP) return CHOP;
    const n = 256,
      sheet = L => {
        const a = new Float32Array(n * n);
        let lo = 1e9,
          hi = -1e9;
        for (let y = 0, i = 0; y < n; y++)
          for (let x = 0; x < n; x++, i++) {
            let v = 0;
            // each wave is sharp at the top and broad in the trough
            for (const [k, m, f, w] of L) v += (1 - 1.7 * Math.pow(Math.abs(Math.sin(((k * x + m * y) / n) * Math.PI + f)), 0.8)) * w;
            a[i] = v;
            lo = Math.min(lo, v);
            hi = Math.max(hi, v);
          }
        return Uint8Array.from(a, v => ((v - lo) / (hi - lo)) * 255);
      };
    return (CHOP = [
      sheet([[1, 4, 0.3, 1], [-2, 7, 1.1, 0.9], [3, 11, 2.2, 0.8], [-4, 13, 0.7, 0.6], [6, 9, 1.9, 0.5], [-1, 17, 2.8, 0.5]]),
      sheet([[4, 19, 0.2, 1], [-7, 23, 1.3, 0.9], [9, 15, 2.1, 0.8], [-12, 29, 0.4, 0.7], [15, 21, 1.8, 0.6], [2, 33, 2.7, 0.6]]),
    ]);
  }
  const RAMP = [-0.42, -0.26, -0.12, 0, 0.1, 0.24, 0.46, 0.8];
  /* the waves nearest you: height, length, speed, and a shorter one running across it */
  const NEAR = [[2.2, 92, 13, 1.1, 37, -9], [3.2, 128, 21, 1.4, 53, -13], [4.4, 176, 31, 1.9, 71, -17], [5.6, 236, 43, 2.4, 93, -23], [6.6, 300, 56, 2.8, 120, -29]];
  const peak = u => 1 - 2 * Math.pow(Math.abs(Math.sin(u * Math.PI)), 0.85);
  /** How far the wave in row k has risen at x. */
  const swell = (k, x, t) => {
    const [a, l, v, b, m, w] = NEAR[k];
    return a * peak((x - v * t) / l + k * 0.37) + b * Math.sin(((x - w * t) / m) * TAU + k);
  };

  /**
   * A view of the sea that goes on by itself. draw(g, W, H, t, o) paints one moment of it; o says what is in it:
   * hour, hz the horizon, wl the waterline of the ship nearest you, and ship {o livery, x, crew [{look, act, th}], flip},
   * bell [x, y], isles [[name, x]], gulls, logo {x, y, rise, level}.
   */
  function scene() {
    let W = 0,
      H = 0,
      hz = 0,
      lit = null,
      stamp = 1e9,
      skyC = null,
      seaI = null,
      seaP = null,
      ramp = null,
      sheet = null;
    const heaps = [],
      isl = {},
      stars = [],
      slots = [],
      gulls = [],
      spray = [],
      glow = plate(96, 96, (g, ink) => {
        for (let y = 0; y < 96; y++)
          for (let x = 0; x < 96; x++) {
            const d = 1 - Math.hypot(x - 47.5, y - 47.5) / 48;
            if (d <= 0) continue;
            const q = Math.pow(d, 1.7) * 3.2,
              n = Math.floor(q + BAYER[(y & 3) * 4 + (x & 3)]);
            if (n > 0) {
              g.fillStyle = ink(Math.min(4, n));
              g.fillRect(x, y, 1, 1);
            }
          }
      }),
      lamp = plate(48, 48, (g, ink) => {
        for (let y = 0; y < 48; y++)
          for (let x = 0; x < 48; x++) {
            const d = 1 - Math.hypot(x - 23.5, y - 23.5) / 24;
            if (d > 0 && Math.pow(d, 1.6) * 2.6 + BAYER[(y & 3) * 4 + (x & 3)] > 1) {
              g.fillStyle = ink(d > 0.62 ? 2 : 1);
              g.fillRect(x, y, 1, 1);
            }
          }
      }),
      bellP = bellPic();
    tint(lamp, [null, 0xffb14a, 0xffdf96]);
    /** Lay the picture out again for a new size. */
    function fit(w, h, z) {
      W = w;
      H = h;
      hz = z;
      stamp = 1e9;
      skyC = mkCanvas(4, hz);
      seaI = new ImageData(W, H - hz);
      seaP = new Uint32Array(seaI.data.buffer);
      ramp = new Uint32Array((H - hz) * 8);
      sheet = null;
      const r = RNG(77);
      stars.length = heaps.length = 0;
      for (let i = 0; i < (W * hz) / 1100; i++) stars.push([r.i(0, W), Math.round(Math.pow(r(), 1.3) * hz * 0.86), r.r(0, 9), r.chance(0.12) ? 2 : 1]);
      // and the band of them that sailors steer by
      for (let i = 0; i < (W * hz) / 900; i++) {
        const u = r();
        stars.push([Math.round(u * W), Math.round(hz * (0.62 - u * 0.5) + (r() + r() + r() - 1.5) * hz * 0.12), r.r(0, 5), 0]);
      }
      // far heaps lie low and hardly move; near ones are high, large and quicker
      for (let i = 0; i < 3 + W / 200; i++) heaps.push({ p: cloud(r.i(46, 78), r.i(13, 20), 20 + i, 0.1), x: (i / (3 + W / 200)) * (W + 90), y: hz - r.i(20, 40), v: 0.9 });
      heaps.push({ p: wisp(150, 20, 5), x: r.i(0, W), y: hz * 0.3, v: 1.4, f: 1 }, { p: wisp(120, 16, 9), x: r.i(0, W), y: hz * 0.14, v: 1.8, f: 1 });
      for (let i = 0; i < 2 + W / 300; i++) heaps.push({ p: cloud(r.i(92, 130), r.i(30, 44), 40 + i, 0), x: (i / (2 + W / 300)) * (W + 150) + 30, y: hz - r.i(62, 92), v: 2.2 });
      for (let i = 0; i < 1 + W / 420; i++) heaps.push({ p: cloud(r.i(150, 190), r.i(50, 66), 60 + i, -0.05), x: i * W * 0.8 - 40, y: hz * r.r(0.2, 0.42), v: 3.6 });
    }
    /** Everything that takes its colour from the hour. */
    function relight(h) {
      const L = (lit = light(h)),
        g = skyC.getContext('2d'),
        im = g.createImageData(4, hz),
        D = new Uint32Array(im.data.buffer),
        n = L.sky.length - 1;
      for (let y = 0; y < hz; y++) {
        const u = Math.pow(y / hz, 0.9) * n,
          k = Math.min(n - 1, Math.floor(u)),
          f = u - k;
        // six steps between two colours, and the steps themselves woven together
        for (let x = 0; x < 4; x++) {
          const q = Math.floor(f * 6 + BAYER[(y & 3) * 4 + x]) / 6;
          D[y * 4 + x] = abgr(mixC(L.sky[k], L.sky[k + 1], Math.min(1, q)));
        }
      }
      g.putImageData(im, 0, 0);
      const sh = H - hz;
      for (let y = 0; y < sh; y++) {
        const u = Math.pow(Math.min(1, y / Math.min(sh, 190)), 0.62) * 2.999,
          k = Math.floor(u),
          c = mixC(L.sea[k], L.sea[k + 1], u - k);
        for (let i = 0; i < 8; i++) {
          const q = RAMP[i];
          ramp[y * 8 + i] = abgr(q < 0 ? mixC(c, L.sea[3], -q * 1.2) : mixC(c, i > 5 ? L.crest : L.sea[0], q));
        }
      }
      for (const q of heaps) tint(q.p, q.f ? [null, L.cl[1], L.cl[2], L.cl[3]] : [null, ...L.cl.map(c => (q.v < 1 ? mixC(c, L.sky[5], 0.34) : c))]);
      for (const k in isl) shore(k);
      const w = 0xffe08a;
      tint(glow, [null, mixC(L.sun, L.sky[4], 0.72), mixC(L.sun, L.sky[4], 0.5), mixC(L.sun, L.sky[4], 0.28), L.sun]);
      tint(bellP, [null, ...[0x3a2f3a, 0x6a4f34, 0x9a7638, 0xc79a48, 0xf0cf82, 0x4f7a6a, w].map(c => mixC(c, L.sky[4], 0.3 + L.a * 0.5))]);
    }
    function shore(k) {
      const L = lit,
        d = L.hz[0],
        m = L.hz[1];
      tint(isl[k], [null, d, m, mixC(m, L.sky[5], 0.4), L.lit > 0.3 ? 0xffd77a : mixC(d, 0x000000, 0.25), mixC(m, L.sky[6], 0.55), mixC(d, 0xc0304a, 0.5), mixC(m, L.sky[6], 0.7)]);
    }
    function water(t, sx, up) {
      const [A, B] = chop(),
        sh = H - hz,
        P = seaP,
        gl = abgr(lit.glint),
        gm = abgr(mixC(lit.glint, lit.sea[0], 0.45));
      let i = 0;
      for (let y = 0; y < sh; y++) {
        const d = 1 / (y + 13),
          za = ((5200 * d + t * 7) & 255) << 8,
          zb = ((9400 * d + t * 11) & 255) << 8,
          sa = (54 * d * 65536) | 0,
          sb = (96 * d * 65536) | 0,
          am = Math.min(1, 0.42 + y / 90),
          r = y * 8,
          b4 = (y & 3) * 4,
          // the light on the water widens as it comes towards you
          gw = 4 + y * 0.32,
          cut = 262 + up * 74;
        let a = ((-W * 27 * d + t * 3) * 65536) | 0,
          b = ((-W * 48 * d - t * 5) * 65536) | 0;
        for (let x = 0; x < W; x++, i++) {
          const v = A[za + ((a >> 16) & 255)] + B[zb + ((b >> 16) & 255)];
          a += sa;
          b += sb;
          const dx = Math.abs(x - sx);
          if (dx < gw && v > cut + (dx / gw) * 110) {
            P[i] = v > cut + 34 + (dx / gw) * 110 ? gl : gm;
            continue;
          }
          let q = ((v - 236) * am) / 40 + 2.5 + BAYER[b4 + (x & 3)];
          P[i] = ramp[r + (q < 0 ? 0 : q > 7 ? 7 : q | 0)];
        }
      }
    }
    /** One of the waves in front, with its lit shoulder and its foam. */
    function wave(g, k, base, t, c, cr, sx, gl) {
      const p = new Path2D();
      p.moveTo(0, H + 9);
      for (let x = 0; x < W; x++) {
        const y = Math.round(base - swell(k, x, t));
        p.lineTo(x, y);
        p.lineTo(x + 1, y);
      }
      p.lineTo(W, H + 9);
      g.fillStyle = css(cr);
      g.fill(p);
      g.translate(0, 1);
      g.fillStyle = css(mixC(c, cr, 0.42));
      g.fill(p);
      g.translate(0, 2 + (k >> 1));
      g.fillStyle = css(mixC(c, cr, 0.16));
      g.fill(p);
      g.translate(0, 4 + k);
      g.fillStyle = css(c);
      g.fill(p);
      g.translate(0, -7 - k - (k >> 1));
      const [a, l, v] = NEAR[k];
      // broken water on the tops, and streaks down the backs
      for (let i = 0; i < 30 + k * 4; i++) {
        const q = hash2(i, k + 3),
          x = Math.round((((q * W * 3.1 + v * t * (0.8 + 0.3 * hash2(i, k))) % (W + 40)) + W + 40) % (W + 40)) - 20,
          y = base - swell(k, x, t),
          w = 4 + ((q * 97) % 9);
        if (i < 12 && base - y > a * 0.35) {
          g.fillStyle = '#ffffff';
          g.globalAlpha = 0.75;
          g.fillRect(x, Math.round(y) - 1, w, 1);
          g.fillRect(x + 2, Math.round(y) - 2, w - 4, 1);
          g.globalAlpha = 1;
        } else {
          g.fillStyle = css(mixC(c, cr, i % 3 ? 0.12 : 0.24));
          g.fillRect(x, Math.round(y + 9 + q * (14 + k * 12)), w + 5, 1);
        }
      }
      // the sun, or the moon, in pieces
      g.fillStyle = css(lit.glint);
      const gw = 24 + k * 12;
      for (let i = 0; i < 44; i++) {
        const q = hash2(i, k * 7 + Math.floor(t * 1.4 + hash2(i, 9))),
          u = q * 2 - 1,
          x = Math.round(sx + u * Math.abs(u) * gw),
          f = hash2(i, k + 40),
          a = gl * (1 - Math.abs(u)) * (0.45 + 0.55 * Math.sin(t * 5 + i * 2.3));
        if (a < 0.12) continue;
        g.globalAlpha = Math.min(1, a);
        g.fillRect(x - 3, Math.round(base - swell(k, x, t) + 2 + f * (13 + k * 13)), 3 + ((q * 53) % (5 + k * 2)), 1);
      }
      g.globalAlpha = 1;
    }
    /** A ship and everybody on it, leaning with the wave under it. */
    function sail(g, q, wl, t, still) {
      const S = RIGS[q.o.cls] || RIGS.brig,
        L = S.L,
        im = ship(q.o, still ? 0 : Math.floor(t * 7) % FR),
        w = im.c.width,
        h = im.c.height,
        x0 = -im.ox * 2,
        y0 = -im.oy * 2;
      if (!sheet || sheet.w !== w + 24 || sheet.h !== h + 8) {
        const mk = () => mkCanvas(w + 24, h + 8).getContext('2d');
        sheet = { w: w + 24, h: h + 8, a: mk(), b: mk() };
      }
      const a = sheet.a,
        cx = x0 + 12,
        cy = y0 + 4;
      a.globalCompositeOperation = 'source-over';
      a.globalAlpha = 1;
      a.clearRect(0, 0, sheet.w, sheet.h);
      a.drawImage(im.c, 12, 4);
      // somebody is drawn afresh each time, in turn; the rest keep the picture they had
      (q.crew || []).forEach((p, i) => {
        const px = Math.round(POSTS[i] * L),
          dy = deckAt(S, px),
          s = slots[i];
        if (!s || Math.floor(t * 30) % q.crew.length === i || s.who !== p.look) {
          slots[i] = PUP.still(s, p.look, p.act || 'idle', { k: 0.98, t: t + i * 1.7, th: p.th === undefined ? 0.35 : p.th, wind: 0.7 });
          slots[i].who = p.look;
        }
        const n = slots[i];
        a.drawImage(n.c, 0, 0, n.w, n.h, Math.round(cx + px - n.ox), Math.round(cy + dy + 1 - n.oy), n.w, n.h);
        // the rail stands in front of their knees
        const ry = Math.round(cy + dy - 6);
        a.drawImage(im.c, Math.round(cx + px - 22 - 12), ry - 4, 44, 16, Math.round(cx + px - 22), ry, 44, 16);
      });
      if (lit.a > 0.02) {
        a.globalCompositeOperation = 'source-atop';
        a.globalAlpha = lit.a;
        a.fillStyle = css(lit.amb);
        a.fillRect(0, 0, sheet.w, sheet.h);
        a.globalAlpha = 1;
      }
      const windows = lit.lit > 0.4;
      if (windows) {
        a.globalCompositeOperation = 'source-atop';
        if (S.c)
          for (let r = 0; r < (S.c > 12 ? 2 : 1); r++)
            for (let i = 0; i < (S.c > 10 ? 4 : 3); i++) {
              a.fillStyle = (i * 7 + r * 3 + Math.floor(t * 1.3)) % 11 ? '#ffd98a' : '#ffc766';
              a.fillRect(Math.round(cx - L * 0.94 + i * 7), Math.round(cy - S.h - S.c + 6 + r * 9), 4, 5);
            }
        a.fillStyle = '#fff0b8';
        a.fillRect(Math.round(cx - L - 5), Math.round(cy + deckAt(S, -L + 2) - 21), 5, 6);
        a.globalCompositeOperation = 'source-over';
      }
      const hl = swell(0, q.x - L * 0.8, t),
        hr = swell(0, q.x + L * 0.8, t),
        k = still ? 0 : clamp(((hr - hl) / (L * 1.6)) * 0.9 + Math.sin(t * 0.8) * 0.012, -0.05, 0.05),
        lift = still ? 0 : (hl + hr + swell(0, q.x, t)) / 3,
        b = sheet.b,
        Y = Math.round(wl - lift);
      // leaning is done by sliding rows and then columns whole pixels, so nothing is ever smeared
      b.clearRect(0, 0, sheet.w, sheet.h);
      for (let y = 0; y < sheet.h; ) {
        const d = Math.round((y - cy) * k);
        let e = y + 1;
        while (e < sheet.h && Math.round((e - cy) * k) === d) e++;
        b.drawImage(a.canvas, 0, y, sheet.w, e - y, d, y, sheet.w, e - y);
        y = e;
      }
      const X = Math.round(q.x);
      for (let x = 0; x < sheet.w; ) {
        const d = Math.round((x - cx) * -k);
        let e = x + 1;
        while (e < sheet.w && Math.round((e - cx) * -k) === d) e++;
        g.drawImage(b.canvas, x, 0, e - x, sheet.h, X - cx + x, Y - cy + d, e - x, sheet.h);
        x = e;
      }
      if (windows) {
        g.globalCompositeOperation = 'lighter';
        g.globalAlpha = 0.34 * lit.lit;
        const ly = Y + deckAt(S, -L + 2) - 18 + L * k,
          n = 1 + Math.sin(t * 7) * 0.04;
        g.drawImage(lamp.c, Math.round(X - L - 3 - 24 * n), Math.round(ly - 24 * n), Math.round(48 * n), Math.round(48 * n));
        if (S.c) g.drawImage(lamp.c, X - L * 0.94 - 14, Y - S.h - S.c - 10);
        g.globalAlpha = 1;
        g.globalCompositeOperation = 'source-over';
      }
      // the bow throws water when it comes down
      const dk = (k - (q.k0 === undefined ? k : q.k0)) * 60;
      q.k0 = k;
      if (!still && dk < -0.012 && spray.length < 40 && hash2((t * 60) | 0, 3) < 0.7)
        for (let i = 0; i < 3; i++) spray.push({ x: X + L * 0.92 + 4 * hash2(i, (t * 60) | 0), y: Y - 2, vx: 6 + 26 * hash2(i + 5, (t * 60) | 0), vy: -20 - 38 * hash2(i + 9, (t * 60) | 0), t: 0 });
      return { X, Y, k, L };
    }
    let last = 0;
    function draw(g, w, h, t, o) {
      if (w !== W || h !== H || o.hz !== hz) fit(w, h, o.hz);
      const dt = clamp(t - last, 0, 0.1);
      last = t;
      if (Math.abs(o.hour - stamp) > 0.12) {
        stamp = o.hour;
        relight(o.hour);
      }
      const L = lit,
        hr = ((o.hour % 24) + 24) % 24;
      g.imageSmoothingEnabled = false;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalAlpha = 1;
      g.fillStyle = g.createPattern(skyC, 'repeat');
      g.fillRect(0, 0, W, hz);
      if (L.star > 0.05)
        for (const [x, y, p, s] of stars) {
          const a = L.star * (s ? 0.45 + 0.55 * Math.sin(t * 1.7 + p * 5) : 0.3) * (1 - (y / hz) * 0.5);
          if (a < 0.08) continue;
          g.globalAlpha = Math.min(1, a);
          g.fillStyle = p > 6 ? '#ffe7c0' : '#dfeaff';
          g.fillRect(x, y, 1, 1);
          if (s > 1) {
            g.globalAlpha *= 0.55;
            g.fillRect(x - 1, y, 3, 1);
            g.fillRect(x, y - 1, 1, 3);
          }
        }
      // now and then one of them falls
      if (L.star > 0.7) {
        const n = Math.floor(t / 7),
          u = (t % 7) / 0.7;
        if (u < 1 && hash2(n, 5) < 0.7) {
          const x = W * (0.25 + 0.7 * hash2(n, 1)) - u * 60,
            y = hz * (0.08 + 0.3 * hash2(n, 2)) + u * 26;
          for (let i = 0; i < 16; i++) {
            g.globalAlpha = (1 - u) * (1 - i / 16);
            g.fillStyle = '#ffffff';
            g.fillRect(Math.round(x + i * 1.6), Math.round(y - i * 0.7), 2, 1);
          }
        }
      }
      g.globalAlpha = 1;
      const sun = sunAt(hr),
        sx = Math.round(W * sun.x),
        sy = Math.round(hz * sun.y),
        R_ = sun.day ? 13 : 10;
      if (sun.day) g.drawImage(glow.c, sx - 48, sy - 48);
      else {
        g.globalAlpha = 0.35;
        g.drawImage(glow.c, sx - 48, sy - 48);
        g.globalAlpha = 1;
      }
      oval(g, L.sun, sx, sy, R_);
      if (!sun.day) {
        const c = css(shade(L.sun, -0.16));
        for (const [x, y, r] of [[-3, -3, 3], [4, 1, 2.2], [-2, 5, 2], [3, -6, 1.6]]) oval(g, c, sx + x, sy + y, r);
      }
      for (const q of heaps) {
        const x = (((q.x + t * q.v) % (W + q.p.w + 40)) + W + q.p.w + 40) % (W + q.p.w + 40);
        g.globalAlpha = q.f ? 0.6 : 1;
        g.drawImage(q.p.c, Math.round(x - q.p.w - 20), Math.round(q.y));
      }
      g.globalAlpha = 1;
      for (const [k, x] of o.isles || []) {
        if (!isl[k]) {
          isl[k] = SHORE[k]();
          shore(k);
        }
        g.drawImage(isl[k].c, Math.round(x), hz - isl[k].h + 1);
      }
      water(t, sx, sun.day ? 1 - sun.y : 0.15);
      g.putImageData(seaI, 0, hz);
      g.fillStyle = css(mixC(L.sea[0], L.sky[6], 0.5));
      g.fillRect(0, hz, W, 1);
      // the Long Lamp turns
      const hb = (o.isles || []).find(q => q[0] === 'harbour');
      if (hb && L.star > 0.3) {
        const lx = Math.round(hb[1]) + 17,
          ly = hz - 74 + 1 + 18,
          a = Math.cos(t * 0.9),
          r = W * 0.7 * a;
        g.globalCompositeOperation = 'lighter';
        g.globalAlpha = 0.26 * L.star;
        const fade = g.createLinearGradient(lx, 0, lx + r, 0);
        fade.addColorStop(0, '#ffe9a8');
        fade.addColorStop(1, '#ffe9a800');
        g.fillStyle = Math.abs(r) < 2 ? '#ffe9a800' : fade;
        g.beginPath();
        g.moveTo(lx, ly - 1);
        g.lineTo(lx + r, ly - 10);
        g.lineTo(lx + r, ly + 9);
        g.lineTo(lx, ly + 2);
        g.fill();
        g.globalAlpha = L.star * (0.5 + 0.5 * Math.max(0, Math.sin(t * 0.9)));
        g.drawImage(lamp.c, lx - 24, ly - 24);
        g.globalAlpha = 1;
        g.globalCompositeOperation = 'source-over';
      }
      if (o.bell) bell(g, o.bell[0], o.bell[1], t);
      const n = o.gulls === undefined ? 4 : o.gulls;
      if (sun.day)
        for (let i = 0; i < n; i++) {
          const x = ((t * (9 + i * 3) + i * 140) % (W + 60)) - 30;
          gulls[i] = BEAST.still(gulls[i], 'gull', { t: t + i * 0.37, m: 1, ph: t * 1.6 + i, glide: i % 2, th: 0.2, k: 1 });
          const q = gulls[i];
          g.drawImage(q.c, 0, 0, q.w, q.h, Math.round(x - q.ox), Math.round(hz * (0.42 + i * 0.12) + Math.sin(t + i) * 5 - q.oy), q.w, q.h);
        }
      const at = o.ship ? sail(g, o.ship, o.wl, t, o.still) : null;
      // the waves in front, each darker than the one behind it
      let y = o.wl + 1;
      for (let k = 0; k < NEAR.length && y - 8 < H; k++) {
        wave(g, k, Math.round(y), t, mixC(L.sea[2], L.sea[3], 0.25 + k * 0.2), mixC(L.crest, L.sea[1], 0.2 + k * 0.1), sx, sun.day ? 1.15 - 0.7 * (1 - sun.y) : 0.7);
        if (k === 0 && at) foam(g, at, t, o.wl);
        y += 15 + k * 13;
      }
      for (let i = spray.length - 1; i >= 0; i--) {
        const p = spray[i];
        p.t += dt;
        p.vy += 120 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.t > 0.7) spray.splice(i, 1);
        else {
          g.fillStyle = p.t < 0.4 ? '#ffffff' : css(L.crest);
          g.fillRect(Math.round(p.x), Math.round(p.y), p.t < 0.3 ? 2 : 1, p.t < 0.3 ? 2 : 1);
        }
      }
      if (o.logo) logo(g, o.logo.x, o.logo.y, t, o.logo.rise, o.logo.level);
    }
    /** White water along the hull: a moustache at the bow, a wake behind. */
    function foam(g, q, t, wl) {
      g.fillStyle = '#ffffff';
      const y = x => Math.round(wl + 1 - swell(0, x, t));
      for (let i = 0; i < 12; i++) {
        const u = i / 12,
          x = Math.round(q.X + q.L * (0.98 - u * 0.5)),
          h = Math.max(1, Math.round((1 - u) * (4.6 + Math.sin(t * 9 + i) * 1.4)));
        g.globalAlpha = 0.95 - u * 0.5;
        g.fillRect(x, y(x) - h + 1, 5, h);
      }
      for (let i = 0; i < 18; i++) {
        const u = i / 18,
          x = Math.round(q.X - q.L * 0.9 - i * 7 - ((t * 30) % 7)),
          w = Math.round(6 - u * 3);
        g.globalAlpha = 0.85 * (1 - u);
        g.fillRect(x, y(x), w, 1);
        if (i % 3 === 0 && u < 0.6) g.fillRect(x + 1, y(x) - 1, w - 2, 1);
      }
      for (let i = 0; i < 9; i++) {
        const x = Math.round(q.X - q.L * 0.8 + (((i * 31 - t * 30) % (q.L * 1.7)) + q.L * 1.7) % (q.L * 1.7));
        g.globalAlpha = 0.5;
        g.fillRect(x, y(x), 6, 1);
      }
      g.globalAlpha = 1;
    }
    function bell(g, x, y, t) {
      const b = Math.round(Math.sin(t * 0.7) * 1.2),
        p = 0.55 + 0.45 * Math.sin(t * 1.6);
      g.drawImage(bellP.c, 0, 0, bellP.w, bellP.h, Math.round(x - bellP.w / 2), Math.round(y - bellP.h + b), bellP.w, bellP.h);
      // what is left inside it
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = 0.2 + 0.3 * p;
      g.fillStyle = '#7df9e9';
      const X = Math.round(x),
        Y = Math.round(y - bellP.h + b);
      for (const [i, j, w, h] of CRACK) g.fillRect(X + i - 1, Y + j, w + 2, h);
      g.globalAlpha = 0.75 + 0.25 * p;
      g.fillStyle = '#c9fff6';
      for (const [i, j, w, h] of CRACK) g.fillRect(X + i, Y + j, w, h);
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = css(mixC(lit.crest, 0xffffff, 0.4));
      for (let i = 0; i < 13; i++) {
        const u = (i / 12) * 2 - 1,
          xx = Math.round(x + u * bellP.w * 0.5);
        g.globalAlpha = 0.5 + 0.5 * Math.sin(t * 2 + i * 2.1);
        g.fillRect(xx - 2, Math.round(y - 1 + Math.sin(t * 1.4 + i) * 0.8), 5, 1);
      }
      g.globalAlpha = 1;
    }
    return { draw, get lit() { return lit; } };
  }
  /* the crack in the great bell, as little boxes from its top middle */
  const CRACK = [[5, 14, 1, 5], [4, 19, 2, 5], [6, 23, 1, 4], [5, 27, 2, 5], [7, 31, 2, 6], [6, 37, 2, 5], [8, 41, 1, 5]];
  /** The great bell, half out of the water and leaning. */
  function bellPic() {
    const W_ = [[0, 26], [0.1, 24], [0.24, 21], [0.45, 18.6], [0.68, 17], [0.82, 14.4], [0.92, 10], [1, 2]],
      h = 48;
    return plate(62, h + 6, (g, ink) => {
      for (let j = 0; j < h; j++) {
        const u = 1 - j / h;
        let w = 2;
        for (let i = 1; i < W_.length; i++)
          if (u <= W_[i][0]) {
            w = lerp(W_[i - 1][1], W_[i][1], (u - W_[i - 1][0]) / (W_[i][0] - W_[i - 1][0]));
            break;
          }
        const x = 31 + (u - 0.4) * 5,
          y = j + 6,
          band = Math.abs(u - 0.2) < 0.025 || Math.abs(u - 0.76) < 0.03;
        for (let i = Math.round(-w); i < w; i++) {
          const v = i / w,
            d = BAYER[(y & 3) * 4 + ((i + 64) & 3)] * 0.3 - 0.15;
          let q = v + d < -0.72 ? 1 : v + d < -0.2 ? 2 : v + d < 0.32 ? 3 : v + d < 0.66 ? 4 : v + d < 0.86 ? 5 : 3;
          if (band) q = Math.min(5, q + 1);
          // green where the sea has been at it
          if (hash2(i >> 1, j >> 1) < 0.05 + (1 - u) * 0.16 && q > 1) q = 6;
          g.fillStyle = ink(q);
          g.fillRect(Math.round(x + i), y, 1, 1);
        }
      }
      // the crown it hung by
      g.fillStyle = ink(2);
      g.fillRect(30, 1, 8, 2);
      g.fillRect(29, 2, 2, 5);
      g.fillRect(37, 2, 2, 5);
      g.fillStyle = ink(4);
      g.fillRect(32, 1, 5, 1);
    });
  }

  return { light, sunAt, plate, tint, cloud, SHORE, RIGS, FR, ship, deckAt, letters, logo, scene, swell, BAYER, abgr };
})();
