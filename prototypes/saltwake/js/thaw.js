/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake: the tenth day. A boat nine days fast in the ice off Hollowpine, a woman with forty feet of chain who is one person short,
   three wolves who can count, and three lamps that were lit too early. She teaches Ground Tackle: when to haul, and when to let go.
   The haul is an entry in FEAT.KIND (js/feats.js), the people and their story one in SCHOOL (js/school.js). */
'use strict';

const THAW = (() => {
  const { F, dim, glow, shape, wire, clad } = ARCH,
    { th, oval } = THING._,
    { word, KIND } = FEAT,
    { stage, tell, chat, person, cast, restage, spar, busy, hand, arm, raise, meet, advice, put, together, along } = SCHOOL,
    K = 'anchor';
  /* Everything here is measured from the middle of Hollowpine. */
  const LINE = -132, // how far up the coast the chain runs
    CAP = -338, // where the captain stands and hauls,
    ODA_ = -312, // where she does,
    BITT = [-290, -130], // and what it is made fast to
    START = -530, // her bow on the ninth day
    PART = 45, // three hauls of this
    SHORE = -372, // her bow when she is up on the ice,
    BERTH = [-338, -166]; // and where she is laid up afterwards
  const town = () => WORLD.info.hollowpine.spots.town;
  const TACKLE = WEAPONS[STYLE[K].first].look,
    IRON = TACKLE.cc || '#9aa3b2';

  /* ================================================ the Small Mercy ================================================ */
  /* Side on, her bow to the right; in art pixels, from the middle of her waterline. */
  const along_ = x => clamp((x + 104) / 212, 0, 1),
    /** The near rail. */
    rail = x => {
      const u = along_(x);
      return -24 - 22 * u * u * u - 6 * (1 - u) ** 3;
    },
    /** How much deck there is to see behind it. */
    deep = x => {
      const u = along_(x);
      return u > 0.45 ? 17 * Math.sqrt(Math.max(0, 1 - ((u - 0.45) / 0.55) ** 2)) : 12 + 5 * Math.sin((u / 0.45) * 1.571);
    };
  const sweep = (x0, x1, f, n = 18) => {
    const L = [];
    for (let i = 0; i <= n; i++) {
      const x = lerp(x0, x1, i / n);
      L.push(x, f(x));
    }
    return L;
  };
  const back = L => {
    const o = [];
    for (let i = L.length - 2; i >= 0; i -= 2) o.push(L[i], L[i + 1]);
    return o;
  };
  /** Snow lying along an edge: uneven, thicker here and there. */
  const drift = (g, x0, x1, f, h, seed = 0, c = 0xf4f8fd) => {
    for (let x = x0; x < x1; x += 2) {
      const k = h * (0.45 + 0.55 * hash2((x / 7) | 0, seed) + 0.25 * Math.sin(x * 0.23 + seed));
      if (k < 1) continue;
      F(g, c, x, Math.round(f(x) - k), 2, Math.ceil(k) + 1);
      F(g, 0xc4d6ea, x, Math.round(f(x)), 2, 1);
    }
  };
  /** What hangs from an edge after nine days. */
  const icicles = (g, x0, x1, f, h, seed) => {
    for (let x = x0; x < x1; x += 4) {
      const k = hash2((x + 977) | 0, seed);
      if (k < 0.42) continue;
      const l = Math.round(h * (k - 0.2)),
        y = Math.round(f(x));
      F(g, 0xdff2ff, x, y, 2, l);
      F(g, 0xa9cbe8, x + 1, y, 1, Math.max(1, l - 2));
      F(g, 0xffffff, x, y, 1, 1);
    }
  };
  const FONT = { S: '111100111001111', M: '1000111011101011000110001', A: '010101111101101', L: '100100100100111', E: '111100110100111', R: '110101110101101', C: '011100100100011', Y: '101101010010010' };
  function lettering(g, s, x, y, c, z) {
    for (const ch of s) {
      const m = FONT[ch],
        w = m ? m.length / 5 : 2;
      if (m) for (let i = 0; i < m.length; i++) if (m[i] === '1') F(g, c, x + (i % w) * z, y + ((i / w) | 0) * z, z, z);
      x += (w + 1) * z;
    }
  }
  const HULL_ = 0x9c4038,
    CREAM = 0xe8dcc0,
    RAIL_ = 0x6a4630;
  /** Everything on the far side of whoever is on deck. `open`: is the hatch? */
  const farSide = open =>
    th('mercy|b' + (open ? 1 : 0), 122, 102, 12, g => {
      const far = x => rail(x) - deep(x),
        in_ = x => far(x) + 8;
      // the inside of the far bulwark, the deck, and what has fallen on it
      shape(g, 0x8a5c3c, [...sweep(-102, 106, far), ...back(sweep(-102, 106, x => Math.min(in_(x), rail(x))))]);
      for (let x = -96; x < 96; x += 14) F(g, 0x6e4830, x, Math.round(far(x)), 2, 8);
      shape(g, 0xa47c50, [...sweep(-102, 100, x => Math.min(in_(x), rail(x))), ...back(sweep(-102, 100, x => rail(x) + 3))]);
      for (let k = 0.3; k < 1; k += 0.24) {
        g.strokeStyle = css(0x86633e);
        g.lineWidth = 1;
        g.beginPath();
        for (let x = -100; x <= 96; x += 6) g[x > -100 ? 'lineTo' : 'moveTo'](x, lerp(Math.min(in_(x), rail(x)), rail(x), k));
        g.stroke();
      }
      for (const [x, w, k] of [[-96, 12, 0.7], [12, 26, 0.35], [46, 34, 0.6], [84, 18, 0.3]]) for (let i = 0; i < w; i += 2) F(g, 0xf4f8fd, x + i, Math.round(lerp(in_(x + i), rail(x + i), k) - 2 - 2 * Math.sin((i / w) * 3.14)), 2, Math.round(2 + 4 * Math.sin((i / w) * 3.14)));
      g.strokeStyle = css(0x3a2418);
      g.lineWidth = 5;
      g.beginPath();
      sweep(-103, 108, far, 30).forEach((v, i, L) => i % 2 || g[i ? 'lineTo' : 'moveTo'](v, L[i + 1]));
      g.stroke();
      g.strokeStyle = css(RAIL_);
      g.lineWidth = 3;
      g.stroke();
      drift(g, -98, 100, x => far(x) - 1, 4, 3);

      const stay = (a, b, c, d) => wire(g, 0x4a3a30, 1.6, a, b, c, d);
      stay(7, -166, -100, -46);
      // the cabin: somebody has a stove going in there
      F(g, 0x2a1a18, -88, -76, 52, 50);
      clad(g, 'plank', CREAM, -86, -74, 48, 45);
      dim(g, 0.16, -48, -74, 10, 45);
      F(g, HULL_, -86, -74, 48, 4);
      F(g, HULL_, -86, -33, 48, 4);
      F(g, 0x5a3a28, -86, -74, 3, 45);
      F(g, 0x5a3a28, -41, -74, 3, 45);
      oval(g, 0x3a2418, -62, -54, 10, 10);
      oval(g, 0xb88a4a, -62, -54, 9, 9);
      oval(g, 0xffd27a, -62, -54, 6.6, 6.6);
      oval(g, 0xfff2c8, -63, -55, 3.4, 3.4);
      F(g, 0xb88a4a, -63, -61, 2, 14);
      F(g, 0xb88a4a, -69, -55, 14, 2);
      // frost in the corners of it
      shape(g, 0xeef8ff, [-70, -49, -66, -47, -68, -52]);
      shape(g, 0xeef8ff, [-55, -60, -54, -55, -58, -60]);
      shape(g, 0x3a2418, [-93, -72, -86, -88, -38, -88, -31, -72]);
      shape(g, 0x7a4a34, [-90, -74, -84, -86, -40, -86, -34, -74]);
      shape(g, 0xb8cce2, [-92, -76, -86, -92, -80, -97, -46, -97, -38, -92, -32, -76, -38, -78, -44, -76, -56, -79, -66, -76, -80, -79]);
      shape(g, 0xf6fafe, [-89, -80, -84, -92, -78, -96, -46, -96, -40, -92, -36, -80, -46, -83, -58, -80, -72, -84]);
      icicles(g, -90, -34, () => -75, 13, 5);
      // the stove pipe, with its hat on
      F(g, 0x1b1830, -82, -112, 8, 20);
      F(g, 0x4a4a5c, -81, -111, 6, 19);
      F(g, 0x74748a, -80, -111, 2, 19);
      shape(g, 0x1b1830, [-86, -112, -78, -118, -70, -112]);
      shape(g, 0xf4f8fd, [-84, -114, -78, -119, -72, -114]);

      // the mast, and what is left of the rigging
      stay(7, -168, 104, -50);
      stay(7, -120, 40, -40);
      F(g, 0x2a1a18, 2, -182, 9, 150);
      F(g, 0x9a6e46, 4, -180, 5, 147);
      F(g, 0xc09060, 4, -180, 2, 147);
      F(g, 0x6e4a2e, 8, -180, 1, 147);
      F(g, 0xf4f8fd, 3, -183, 7, 4);
      for (const y of [-150, -104, -58]) F(g, 0x3a2418, 3, y, 7, 3);
      // the sail, rolled up in a hurry and frozen that way
      wire(g, 0x2a1a18, 7, 8, -92, -92, -108);
      wire(g, 0x8a6040, 4, 8, -92, -92, -108);
      shape(g, 0x2a2230, [4, -97, -16, -110, -48, -116, -80, -118, -94, -111, -92, -102, -60, -100, -28, -93, 4, -88]);
      shape(g, 0xd8cfc0, [2, -97, -16, -108, -48, -114, -80, -116, -92, -110, -90, -104, -60, -102, -28, -95, 2, -90]);
      shape(g, 0xf2ece0, [2, -97, -16, -108, -48, -114, -80, -116, -90, -111, -70, -111, -40, -108, -14, -101]);
      for (const [x, y] of [[-10, -105], [-30, -110], [-50, -114], [-70, -116]]) wire(g, 0x7a5436, 3, x, y - 1, x - 3, y + 14);
      const TOP = [[-90, -111], [-80, -116], [-48, -114], [-16, -108], [2, -97]];
      drift(g, -88, -2, x => {
        const i = Math.max(1, TOP.findIndex(q => q[0] > x));
        return lerp(TOP[i - 1][1], TOP[i][1], (x - TOP[i - 1][0]) / (TOP[i][0] - TOP[i - 1][0]));
      }, 4, 9);
      icicles(g, -86, 0, x => -90 + x * 0.13, 11, 12);
      // a flag that stopped in the middle of a gust
      shape(g, 0x1b2a34, [11, -181, 40, -178, 36, -168, 42, -160, 11, -162]);
      shape(g, 0x2f9c98, [11, -179, 37, -176, 33, -168, 38, -162, 11, -164]);
      shape(g, 0xdff2ff, [11, -179, 37, -176, 36, -173, 11, -176]);
      icicles(g, 13, 37, () => -163, 9, 21);

      // the hatch, with its lid off or on
      if (open) {
        shape(g, 0x2a1a18, [-38, -44, -34, -66, -14, -64, -13, -44]);
        shape(g, 0x8a6040, [-36, -45, -32, -64, -16, -62, -15, -45]);
        for (const x of [-30, -23]) wire(g, 0x5a3b28, 1.5, x - 4, -46, x, -62);
        F(g, 0x120c18, -36, -44, 23, 12);
      } else {
        F(g, 0x2a1a18, -39, -47, 28, 14);
        F(g, 0x8a6040, -37, -45, 24, 9);
        F(g, 0xb08050, -37, -45, 24, 2);
        for (const x of [-30, -22]) F(g, 0x5a3b28, x, -44, 1, 8);
        F(g, 0xf4f8fd, -35, -47, 16, 3);
      }
    });
  /** The near side of her, name and all. */
  const nearSide = () =>
    th('mercy|f', 122, 32, 12, g => {
      const keel = [100, -2, 86, 12, 60, 19, -78, 19, -98, 4];
      shape(g, 0x2a1218, [...sweep(-106, 111, x => rail(x) - 2), 103, -2, 88, 14, 60, 22, -80, 22, -101, 6]);
      shape(g, HULL_, [...sweep(-104, 108, rail), ...keel]);
      // planks, each a little darker than the one over it
      for (let i = 0; i < 5; i++) {
        g.strokeStyle = css(shade(HULL_, -0.26 - i * 0.04));
        g.lineWidth = 1.3;
        g.beginPath();
        for (let x = -101 + i; x <= 106 - i * 2.6; x += 5) g[x > -101 + i ? 'lineTo' : 'moveTo'](x, rail(x) * (0.72 - i * 0.2) + (i > 3 ? 4 : 0));
        g.stroke();
      }
      dim(g, 0.2, -104, -4, 214, 26);
      shape(g, shade(HULL_, 0.14), [...sweep(-104, 108, x => rail(x) + 6), ...back(sweep(-104, 108, x => rail(x) + 8))]);
      // where the ice has been at her
      for (const [x, y, w] of [[52, -8, 16], [70, -14, 12], [-70, -7, 20], [-30, -4, 13], [24, -5, 10]]) {
        F(g, 0xc87a64, x, y, w, 1);
        F(g, 0x7a3230, x + 2, y + 2, w - 5, 1);
      }
      shape(g, CREAM, [...sweep(-104, 108, rail), ...back(sweep(-104, 107, x => rail(x) + 5))]);
      shape(g, shade(CREAM, -0.24), [...sweep(-104, 107, x => rail(x) + 4), ...back(sweep(-104, 107, x => rail(x) + 5.4))]);
      lettering(g, 'SMALL MERCY', -50, -19, 0x4a1a1c, 2);
      lettering(g, 'SMALL MERCY', -50, -20, 0xf6ead0, 2);
      g.strokeStyle = css(0x2a1a18);
      g.lineWidth = 6;
      g.beginPath();
      sweep(-105, 110, x => rail(x) - 1, 30).forEach((v, i, L) => i % 2 || g[i ? 'lineTo' : 'moveTo'](v, L[i + 1]));
      g.stroke();
      g.strokeStyle = css(RAIL_);
      g.lineWidth = 3.4;
      g.stroke();
      // the stem, shod with iron
      wire(g, 0x1b1830, 6, 110, -50, 101, -1);
      wire(g, 0x6a6a80, 3, 110, -50, 101, -1);
      drift(g, -100, 104, x => rail(x) - 2, 5, 31);
      icicles(g, -96, -54, x => rail(x) + 5, 12, 40);
      icicles(g, 46, 100, x => rail(x) + 5, 12, 41);
      // the near lip of the hatch
      F(g, 0x2a1a18, -39, -35, 28, 7);
      F(g, 0xa87848, -37, -33, 24, 4);
      F(g, 0xf4f8fd, -37, -34, 9, 2);
    });
  /** Where the middle of the deck is on the screen, `x` world units from amidships: that far above her waterline. */
  const deckAt = x => rail(x * 2) / 2 + 1.5;

  /* ================================================ the ice ================================================ */
  const FROST = 0xffa8784a; // the outline of anything made of ice: blue, not black
  /** A plate of it, afloat: eight shapes, each `w` wide. */
  const floe = i => {
    const w = [15, 20, 25, 30, 34, 18, 23, 28][i],
      h = w * [0.42, 0.46, 0.4, 0.38, 0.36, 0.5, 0.44, 0.42][i];
    return pic('floe|' + i, w + 4, h * 0.5 + 3, h * 0.5 + 5, B => {
      const g = B.g,
        n = 7 + (i % 3),
        P = [];
      for (let j = 0; j < n; j++) {
        const a = (j / n) * TAU + hash2(i, j) * 0.5,
          r = 0.82 + hash2(j, i + 9) * 0.22;
        P.push(Math.cos(a) * (w / 2) * r, Math.sin(a) * (h / 2) * r);
      }
      shape(g, 0x5f97bd, P.map((v, j) => (j % 2 ? v + 3.4 : v)));
      shape(g, 0x86b9d8, P.map((v, j) => (j % 2 ? v + 1.8 : v)));
      shape(g, 0xd6e8f4, P);
      shape(g, 0xf4f9fd, P.map((v, j) => (j % 2 ? v * 0.78 - 0.5 : v * 0.86 - 0.4)));
      // a crack, and a drift
      wire(g, 0xb4d2e6, 0.5, -w * 0.2, -h * 0.3, w * 0.02, 0, -w * 0.06, h * 0.34);
      oval(g, 0xffffff, w * 0.12, -h * 0.1, w * 0.16, h * 0.13);
    }, FROST);
  };
  /** The pack: where every plate lies, once and for all. */
  const PACK = (() => {
    const L = [],
      r = RNG(strHash('the ninth day'));
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < 11; i++) {
        const x = -648 + i * 23 + (j % 2) * 11 + r.r(-7, 7),
          y = -192 + j * 19 + r.r(-5, 5);
        // it thins out toward the open sea
        if (r.r(0, 1) < 0.5 - i * 0.045 || x > -408) continue;
        L.push({ x, y, i: r.i(0, 7), p: r.r(0, TAU) });
      }
    return L.sort((a, b) => a.y - b.y);
  })();

  /** Things the sea has kept. Each day there is another, in the same line, and somebody has to bring it in. */
  const KEPT = {
    piano: ['A piano', 'Somebody out there is without a piano. We will find out in the spring who.', g => {
      F(g, 0x3a2030, -22, -38, 44, 34);
      F(g, 0x5a3246, -20, -36, 40, 14);
      F(g, 0xf6efdc, -20, -20, 40, 5);
      for (let i = -18; i < 20; i += 5) F(g, 0x1b1024, i, -20, 2, 3);
      F(g, 0x2a1622, -22, -14, 5, 11);
      F(g, 0x2a1622, 17, -14, 5, 11);
      F(g, 0x7a4a5e, -20, -36, 40, 2);
    }],
    bell: ['A ship’s bell', 'It still rings. It says four. It is always a little behind, after the ice.', g => {
      shape(g, 0x8a6a2a, [-15, -8, -11, -26, -6, -36, 6, -36, 11, -26, 15, -8]);
      shape(g, 0xe9b44a, [-13, -9, -9, -26, -5, -34, 3, -34, 6, -26, 8, -9]);
      F(g, 0xffe08a, -8, -28, 3, 17);
      F(g, 0x6a4e1e, -17, -9, 34, 4);
      F(g, 0x3a2a3a, -2, -5, 5, 4);
    }],
    door: ['A door', 'It is locked. That is the puzzling part.', g => {
      F(g, 0x5a2a28, -13, -42, 26, 38);
      F(g, 0xb0483c, -11, -40, 22, 34);
      for (const y of [-37, -20]) (F(g, 0x7a302a, -8, y, 7, 13), F(g, 0x7a302a, 2, y, 7, 13));
      F(g, 0xf0c23a, 6, -24, 3, 3);
      F(g, 0xf6efdc, -4, -30, 8, 3);
    }],
    snowman: ['A snowman', 'He was quite all right where he was. He has been put back.', g => {
      oval(g, 0xf4f8fd, 0, -12, 12, 10);
      oval(g, 0xf4f8fd, 0, -27, 9, 8);
      F(g, 0x1b1330, -4, -30, 2, 3);
      F(g, 0x1b1330, 3, -30, 2, 3);
      shape(g, 0xf2893a, [0, -27, 8, -25, 0, -24]);
      F(g, 0xc0304a, -8, -21, 16, 4);
      F(g, 0x2a2434, -8, -37, 16, 3);
      F(g, 0x2a2434, -5, -43, 10, 7);
    }],
    herring: ['A cask of herring', 'It was herring when it went in.', g => {
      THING._.barrel(g, 0, -4, 28, 36, 0x9a6a3e);
      shape(g, 0x9fc0d8, [-7, -20, 0, -25, 8, -20, 12, -24, 12, -16, 8, -20, 0, -15]);
    }],
    wardrobe: ['A wardrobe', 'There are nine coats in it. We have nine cold people. I do not ask.', g => {
      F(g, 0x4a2e1e, -17, -44, 34, 40);
      F(g, 0x8a5c38, -15, -42, 14, 36);
      F(g, 0x8a5c38, 1, -42, 14, 36);
      F(g, 0xb07c50, -15, -42, 30, 2);
      F(g, 0xe9b44a, -4, -25, 2, 4);
      F(g, 0xe9b44a, 2, -25, 2, 4);
      shape(g, 0xb0383e, [9, -6, 15, -6, 17, -1, 10, -1]);
    }],
    chair: ['An armchair', 'Somebody had just got up. The cushion is warm. It is not. But it LOOKS it.', g => {
      shape(g, 0x2f5f66, [-15, -40, -10, -44, 10, -44, 15, -40, 15, -14, -15, -14]);
      F(g, 0x4a8f94, -10, -40, 20, 20);
      F(g, 0x2f5f66, -19, -26, 9, 20);
      F(g, 0x2f5f66, 10, -26, 9, 20);
      F(g, 0xd9776a, -9, -22, 18, 7);
      F(g, 0x3a2418, -15, -6, 4, 4);
      F(g, 0x3a2418, 11, -6, 4, 4);
    }],
    tower: ['A lady, from the front of a ship', 'She was not looking where she was going. They never are. It is not their job.', g => {
      shape(g, 0xd9b04a, [-6, -4, -9, -20, -4, -28, 5, -28, 9, -18, 6, -4]);
      shape(g, 0xe8c98a, [-5, -28, -5, -38, 5, -38, 5, -28]);
      shape(g, 0xb5452c, [-8, -26, -8, -40, 0, -45, 8, -40, 7, -34, 4, -40, -4, -40]);
      F(g, 0x3a2418, 0, -35, 2, 2);
      shape(g, 0xe8c98a, [5, -24, 17, -31, 19, -28, 7, -19]);
      F(g, 0x9a7a2a, -8, -15, 15, 3);
    }],
  };
  /** One of them, in its block. `up` once it stands on the shelf: then there is no water round its foot. */
  const block = k =>
    th('kept|' + k, 48, 33, 6, g => {
      const box = [-40, -10, -36, -52, -24, -60, 26, -58, 38, -48, 42, -8, 34, 6, -30, 8];
      shape(g, 0x4f8ab4, box.map((v, i) => v + (i % 2 ? 1 : 2)));
      shape(g, 0x7fb4d6, box);
      g.save();
      g.translate(0, 2);
      g.globalAlpha = 0.94;
      KEPT[k][2](g);
      g.restore();
      // seen through a hand's breadth of ice
      shape(g, 'rgba(158,205,232,.36)', box);
      shape(g, 'rgba(236,248,255,.62)', [-36, -52, -24, -60, 26, -58, 38, -48, 20, -50, -18, -51]);
      shape(g, 'rgba(255,255,255,.5)', [-33, -14, -30, -46, -22, -47, -26, -12]);
      shape(g, 'rgba(255,255,255,.34)', [24, -8, 28, -44, 32, -43, 30, -9]);
      wire(g, 0xd8eefa, 1.4, 10, -56, 14, -40, 8, -28, 16, -14);
      wire(g, 0x5f9cc4, 1, -30, 2, 32, 0);
      drift(g, -34, 34, x => -53 + Math.abs(x) * 0.12, 5, 77);
    });

  Object.assign(THING, {
    /** What the chain is made fast to: two oak posts as thick as a cook, let into the ice when it was thinner, and a beam across them. */
    icebitt: {
      hw: 11,
      dep: 7,
      art: () =>
        th('icebitt', 46, 25, 6, g => {
          oval(g, 0xb8cce2, 0, 0, 30, 8);
          oval(g, 0xeaf2fa, -2, -2, 27, 6.6);
          for (const x of [-13, 13]) {
            F(g, 0x2a1a18, x - 7, -42, 14, 43);
            F(g, 0x8a6040, x - 5, -40, 10, 40);
            F(g, 0xb08050, x - 5, -40, 3, 40);
            F(g, 0x5f4028, x + 2, -40, 3, 40);
            F(g, 0x5a4a50, x - 6, -14, 12, 4);
            F(g, 0xf4f8fd, x - 6, -45, 12, 5);
          }
          F(g, 0x2a1a18, -25, -33, 50, 12);
          F(g, 0x8a6040, -23, -31, 46, 8);
          F(g, 0xb08050, -23, -31, 46, 2);
          for (const x of [-22, 18]) F(g, 0xf4f8fd, x, -33, 5, 2);
          // turns of chain on it, and the rest of it on the ground
          for (const x of [-5, 0, 5]) (wire(g, 0x2a2434, 5, x - 1, -36, x + 1, -19), wire(g, 0x8f98a8, 2.6, x - 1, -35, x + 1, -20));
          for (const [x, y, r] of [[9, 3, 11], [9, 0, 9]]) {
            g.strokeStyle = css(0x2a2434);
            g.lineWidth = 5;
            g.beginPath();
            g.ellipse(x, y, r, r * 0.42, 0, 0, TAU);
            g.stroke();
            g.strokeStyle = css(0x8f98a8);
            g.lineWidth = 2.4;
            g.stroke();
          }
        }),
    },
    /** Somebody has to stand somewhere to knock: she takes up room, and is drawn elsewhere. */
    mercyhull: { hw: 50, dep: 13, noShade: 1, art: () => th('mercyhull', 4, 2, 1, () => {}) },
    /** What was brought in today, on the shelf until tomorrow. */
    keptice: { hw: 19, dep: 9, art: q => block(q.v || 'piano') },
  });
  const STAND = [-374, -101];

  /** Something to sit on by the fire. He has brought his own. */
  THING.fishbox = {
    r: 0,
    art: () =>
      th('fishbox', 24, 14, 5, g => {
        clad(g, 'plank', 0xa87a4a, -17, -13, 34, 14);
        F(g, 0xc99c66, -17, -17, 34, 5);
        F(g, 0x7a5432, -17, -12, 34, 1);
        // what was in it
        shape(g, 0x33506a, [-8, -5, -3, -9, 4, -8, 7, -5, 11, -8, 11, -2, 7, -5, 4, -2, -3, -1]);
        F(g, 0xf6efdc, -4, -6, 1, 1);
        F(g, 0xf4f8fd, -17, -18, 9, 2);
        F(g, 0xf4f8fd, 11, -18, 6, 2);
      }),
  };

  /* ---------- the three that were lit too early ---------- */
  /** Across and up from the foot of the tree: his, hers, and the small one, which hangs where another one hung. */
  const LAMPS = [[-38, 19.5, 1], [-23, 47, 1], [29.1, 24.5, 0.85]];
  const lamp = (g, x, y, z, lit, now, i) => {
    const s = Math.sin(now * 1.3 + i * 2) * 0.5;
    g.fillStyle = '#1b1024';
    g.fillRect(x - 0.5, y - 9 * z, 1, 3);
    x += s * 0.5;
    if (lit) {
      const k = 1 + Math.sin(now * 7 + i * 3) * 0.05;
      for (const [r, a] of [[11, 0.16], [7, 0.26]]) {
        g.fillStyle = `rgba(255,205,120,${a})`;
        g.beginPath();
        g.arc(x, y - 2.6 * z, r * z * k, 0, TAU);
        g.fill();
      }
    }
    g.fillStyle = '#1b1024';
    g.fillRect(x - 3 * z, y - 7 * z, 6 * z, 9 * z);
    g.fillStyle = lit ? '#ffd27a' : '#5a6478';
    g.fillRect(x - 2.1 * z, y - 5.4 * z, 4.2 * z, 6 * z);
    g.fillStyle = lit ? '#fff6d8' : '#74809a';
    g.fillRect(x - 0.8 * z, y - 4.2 * z, 1.7 * z, 4 * z);
    g.fillStyle = '#c0304a';
    g.fillRect(x - 3 * z, y - 7 * z, 6 * z, 1.4 * z);
    // each has a name on it, on a bit of card
    g.fillStyle = '#f6efdc';
    g.fillRect(x + 2 * z, y + 0.5, 4 * z, 2.6 * z);
    g.fillStyle = '#6a5a5a';
    g.fillRect(x + 2.7 * z, y + 1.3, 2.4 * z, 0.6);
  };

  /* ================================================ what is out there ================================================ */
  /** The swell under her: 0 she lies in the trough, 1 she is up, 2 she is down again. It never stops. */
  const SEA = { q: 0 },
    BEAT = 0.65,
    lift = q => (1 - Math.cos(Math.PI * q)) / 2;
  /** What is on the end of the chain (`k`: the boat, one of the things the sea has kept, or nothing): where its bow is and its waterline, how far it is out of the water, how taut the chain, how fast it comes. */
  const B = { k: 'boat', x: START, y: LINE, up: 0, open: 0, taut: 0, v: 0 },
    /** Where she lies when it is all over, and something else is on the chain. */
    BERTHED = { k: 'boat', x: BERTH[0], y: BERTH[1], up: 1, open: 1, taut: 0, v: 0 };
  /** Who has hold of the chain, from the sea inward. */
  let HOLD = [];
  const half = b => (b.k === 'boat' ? 55 : 21),
    amid = b => (b.k ? b.x - half(b) : START - 55),
    rise = b => Math.round((lift(SEA.q) * (b.k === 'boat' ? 5 : 3.4) * (1 - b.up) + b.up * 2) * 2) / 2,
    tilt = b => (Math.sin(Math.PI * SEA.q) * 0.03 * (1 - b.up) - 0.05 * b.up) * (b.k === 'boat' ? 1 : 1.6),
    /** Where the anchor sits on it, from the middle of its waterline. */
    seat = b => (b.k === 'boat' ? [48, -24] : [9, -29]);
  /** The ring of that anchor, on the screen, from the same place. */
  const ringAt = b => {
    const r = ringOf(TACKLE, Math.PI),
      [x, y] = seat(b);
    return [x + r[0], y + r[1] - rise(b) + tilt(b) * x];
  };
  /** The edge of the shelf at a height. */
  const SHELF = [-352, -138, 54, 48],
    edge = y => {
      const v = Math.abs((y - SHELF[1]) / SHELF[3]);
      return v >= 1 ? 1e3 : SHELF[0] - SHELF[2] * (1 - v ** 3) ** (1 / 3);
    };

  const SWELL = [[-26, 34, 'rgba(8,30,58,.12)'], [-2, 30, 'rgba(190,232,240,.1)'], [2, 17, 'rgba(214,244,248,.14)']],
    crest = y => Math.sin((y + 200) * 0.028) * 13 - 9;
  /** Water and ice. `near` is the half of the pack in front of her. */
  function drawPack(g, ox, oy, near) {
    const mx = amid(B),
      s = G.ship,
      t = town(),
      sx = R.sail && Math.abs(s.x - t.x + 500) < 260 ? s.x - t.x : 1e6,
      sy = s.y - t.y;
    if (!near) {
      // the swell itself, on its way in: a long back of light, and a dark hollow behind it
      for (let n = -2; n < 3; n++) {
        const cx = mx + (SEA.q - 1) * 117 + n * 234,
          a = clamp((cx + 700) / 70, 0, 1);
        if (!a || cx > -380) continue;
        for (const [d, w, c] of SWELL) {
          g.fillStyle = c;
          g.globalAlpha = a;
          g.beginPath();
          for (let k = 0; k <= 36; k++) {
            const i = k > 18 ? 36 - k : k,
              y = -200 + i * 6.2,
              h = (w / 2) * Math.sqrt(Math.sin((i / 18) * Math.PI)),
              x = Math.min(cx + d + crest(y) + (k > 18 ? h : -h), edge(y) - 1);
            g[k ? 'lineTo' : 'moveTo'](Math.round((ox + x) * 2) / 2, oy + y);
          }
          g.fill();
        }
        g.fillStyle = 'rgba(244,252,252,.8)';
        for (let y = -188; y < -98; y += 3) {
          const x = cx + crest(y) + 8 * Math.sqrt(Math.sin(((y + 200) / 112) * Math.PI)) - 3;
          if (x < edge(y) - 3 && hash2(y, n + 50 + ((R.t * 1.2) | 0)) > 0.5) g.fillRect(ox + x, oy + y, 1, 2);
        }
        g.globalAlpha = 1;
      }
    }
    const laid = stage(K) === 'done';
    for (const p of PACK) {
      if (p.y >= B.y !== near || (laid && p.x > -466 && p.y < -150)) continue;
      // she shoulders them aside, and so does anybody else who comes this way
      const a = B.k ? clamp((B.x + 10 - p.x) / 22, 0, 1) * clamp((p.x - mx + half(B) + 26) / 26, 0, 1) * (1 - B.up) : 0,
        b = Math.abs(p.x - sx) < 44 ? 1 : 0,
        d = p.y - (b ? sy : B.y),
        y = p.y + (d < 0 ? -1 : 1) * Math.max(0, (b ? 30 : B.k === 'boat' ? 17 : 14) - Math.abs(d)) * Math.max(a, b),
        q = SEA.q - (p.x - mx) / 117,
        u = lift(((q % 2) + 2) % 2);
      putPic(g, floe(p.i), Math.round((ox + p.x + Math.sin(R.t * 0.5 + p.p) * 0.8) * 2) / 2, Math.round((oy + y - u * 2.4) * 2) / 2);
    }
  }
  /** A picture afloat: rising, nodding, and with its lower part under water. */
  function afloat(g, b, s, X, Y) {
    g.save();
    g.beginPath();
    g.rect(X - 70, Y - 124, 140, 125.5);
    g.clip();
    g.translate(X, Y - rise(b));
    g.transform(1, tilt(b), 0, 1, 0, 0);
    putPic(g, s, 0, 0);
    g.restore();
  }
  /** Foam, and the ice she has broken, along whatever is in the water. */
  function collar(g, b, X, Y) {
    const w = half(b) - 4,
      n = b.k === 'boat' ? 9 : 4;
    g.fillStyle = 'rgba(236,250,252,.85)';
    for (let x = -w; x < w; x += 3) {
      const h = hash2(x + 400, ((R.t * 3) | 0) & 7);
      if (h > 0.3) g.fillRect(X + x, Y + 0.5 + Math.sin(x * 0.2 + R.t * 2) * 0.6, 2.5, 0.8 + (h > 0.8 ? 0.7 : 0));
    }
    if (b.up > 0.02) {
      // up on the ice: what she came through is all round her
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1);
        putPic(g, floe([1, 0, 5, 1, 6, 0, 5, 2, 1][i]), Math.round((X + lerp(-w, w + 5, u)) * 2) / 2, Math.round((Y + 2.5 + Math.sin(i * 2.4) * 1.6 + (1 - b.up) * 9) * 2) / 2);
      }
    } else if (Math.abs(b.v) > 2) {
      g.fillStyle = 'rgba(240,252,252,.9)';
      for (let i = 0; i < 5; i++) g.fillRect(X + w + 2 + i * 2 - 4, Y - 2 + i * 0.4 + Math.sin(R.t * 20 + i) * 0.8, 3, 1.5);
    }
  }
  /** Both hands of somebody, on the screen and the world at once, whichever is nearer the sea first. */
  const grips = e => {
    const J = PUP.solveNow(e);
    return [J.haR, J.haL].map(h => [e.x + h[0], e.y + h[1] * 0.5 - h[2] - e.z, e.y]).sort((a, b) => a[0] - b[0]);
  };
  function drawLine(g, ox, oy) {
    const t = town(),
      r = ringAt(B),
      T0 = B.taut,
      by = t.y + B.y;
    // a chain does not lie on water: from where it goes in to where it comes out, on the ice, there is none to be seen
    const w0 = t.x + B.x - 2 + ox,
      w1 = t.x + edge(B.y) - 1 + ox,
      dip = w1 > w0 + 4;
    let a = [t.x + amid(B) + r[0], by + r[1], by];
    const seg = (b, sag) => {
      drawChain(g, a[0] + ox, a[1] + oy, b[0] + ox, b[1] + oy, IRON, { sag, g0: a[2] + oy, g1: b[2] + oy, wave: T0 > 0.9 ? 0.25 : 0 });
      a = b;
    };
    const fists = [];
    const out = (b, sag) => {
      if (!dip) return seg(b, sag);
      g.save();
      g.beginPath();
      g.rect(w0 - 400, by + oy - 300, 900, 600);
      g.rect(w0, by + oy - 2, w1 - w0, 8);
      g.clip('evenodd');
      const x0 = a[0],
        y0 = a[1];
      seg(b, sag);
      g.restore();
      // a ring on the water at either end of what is missing
      let on = 0;
      for (let i = 1; i < 60; i++) {
        const u = i / 60,
          x = lerp(x0, b[0], u) + ox,
          under = x < w1 - 3 && lerp(y0, b[1], u) + sag * 4 * u * (1 - u) > by - 3;
        if (under !== !!on) {
          on = under ? 1 : 0;
          const k = (R.t * 0.9 + on * 0.5) % 1;
          g.strokeStyle = `rgba(226,248,250,${0.7 * (1 - k)})`;
          g.lineWidth = 0.8;
          g.beginPath();
          g.ellipse(x, by + oy - 0.5, 1.5 + k * 5, 0.6 + k * 2, 0, 0, TAU);
          g.stroke();
        }
      }
    };
    for (const e of HOLD) {
      const h = grips(e);
      if (a[2] === by) out(h[0], lerp(19, 1.2, T0));
      else seg(h[0], 3);
      seg(h[1], 0.4);
      fists.push([h, e]);
    }
    if (HOLD.length) seg([t.x + BITT[0] - 2, t.y + BITT[1] - 14, t.y + BITT[1]], 9);
    else if (B.up < 0.5) out([t.x + BITT[0] - 2, t.y + BITT[1] - 14, t.y + BITT[1]], 60);
    for (const [h, e] of fists)
      for (const q of h) {
        g.fillStyle = '#30131b';
        g.beginPath();
        g.arc(q[0] + ox, q[1] + oy, 2.1, 0, TAU);
        g.fill();
        g.fillStyle = e.look.gloves || e.look.skin;
        g.beginPath();
        g.arc(q[0] + ox, q[1] + oy - 0.2, 1.4, 0, TAU);
        g.fill();
      }
  }

  /** Something to be drawn out there, by where it is from the middle of town. */
  const paint = (what, x, y, draw, step, o) => {
    const t = town();
    return mkThing(Object.assign({ what, school: K, noShade: 1, x: t.x + x, y: t.y + y, rad: 0, ours: false, hp: 1e9, inv: 1e9, draw: (g, X, Y, q) => draw(g, X + t.x - q.x, Y + t.y - q.y), step }, o));
  };
  /** Whatever `b` is, in three layers: the far side of it, the light in its window, and the near side. Whoever is aboard stands in between. */
  function float(b) {
    const t = town(),
      bob = (q, dy) => {
        q.x = t.x + amid(b);
        q.y = t.y + b.y + dy;
      };
    paint('mercy', b.x, b.y - 30, (g, ox, oy) => {
      if (b.k === 'boat') afloat(g, b, farSide(b.open), Math.round((ox + amid(b)) * 2) / 2, oy + b.y);
    }, (q, dt) => {
      bob(q, -30);
      // there is a stove going, and that is how they are still there
      if (b.k === 'boat' && dt > 0 && often(5, dt)) part(q.x - 39 + rnd.r(-1, 1), q.y + 28, 59 + rise(b), { k: 2, vx: rnd.r(3, 9), vz: rnd.r(12, 20), c: rnd.pick(['#cfd6e0', '#e6ebf2', '#aab4c4']), l: rnd.r(1.4, 2.4), s: rnd.r(1.6, 3) });
    });
    paint('window', b.x, b.y - 13, () => {}, q => {
      q.x = t.x + amid(b) - 31;
      q.y = t.y + b.y - 13 - rise(b);
      q.glow = b.k === 'boat' ? 58 : 0;
    });
    paint('mercy1', b.x, b.y + 1, (g, ox, oy) => {
      if (!b.k) return;
      const X = Math.round((ox + amid(b)) * 2) / 2,
        Y = oy + b.y;
      afloat(g, b, b.k === 'boat' ? nearSide() : block(b.k), X, Y);
      if (b.ring) {
        // the anchor she has been given, over the rail
        const [x, y] = seat(b);
        PUP.put(g, hookArt(TACKLE, Math.PI), X + x, Y + y - rise(b) + tilt(b) * x);
      }
      collar(g, b, X, Y);
    }, q => bob(q, 1));
  }
  /** Put all of it there: water, ice, her, and the chain. */
  function launch() {
    const t = town();
    const wide = q => (q.x = clamp(R.cam.x, t.x - 640, t.x - 410));
    paint('pack', -520, LINE - 32, (g, ox, oy) => drawPack(g, ox, oy, false), (q, dt) => {
      wide(q);
      if (!R.feat || R.feat.k !== 'thaw') SEA.q = (SEA.q + dt / (BEAT * 2)) % 2;
      // whoever sails into her is turned aside
      const s = G.ship,
        dx = s.x - t.x - amid(B),
        dy = s.y - t.y - B.y;
      if (R.sail && B.k && Math.abs(dx) < half(B) + 20 && Math.abs(dy) < 32) {
        s.y += (dy < 0 ? -1 : 1) * Math.min(1.6, 32 - Math.abs(dy));
        s.v *= 0.96;
      }
    });
    float(B);
    paint('pack1', -520, LINE + 2, (g, ox, oy) => drawPack(g, ox, oy, true), wide);
    paint('chain', CAP - 20, LINE + 3, (g, ox, oy) => B.ring && drawLine(g, ox - t.x, oy - t.y));
  }

  /* ================================================ who is there ================================================ */
  const ODA = {
      id: 'oda', n: 'Oda Bitt', t2: 'She pulls things out of the sea',
      look: OF({ skin: '#d9a986', hair: 'braids', hairC: '#c4bfca', hat: 'beanie', hatC: '#46566e', outfit: 'long coat', topC: '#4b4a3e', top2: '#c2a878', pants: '#33313d', boots: '#2a2228', face: 'calm', acc: 'scarf', accC: '#7a2e3a', build: 1.28, scale: 1.06, gloves: '#7a5a3e', wpn: null }),
    },
    GUNNAR = {
      id: 'gunnar', n: 'Gunnar Ottery', t2: 'He went out for an hour',
      look: OF({ skin: '#e2ab88', hair: 'shaggy', hairC: '#e8eef4', beard: 'full', hat: 'souwester', hatC: '#e6b43a', outfit: 'long coat', topC: '#e6b43a', top2: '#fbe9b0', pants: '#3b4a5a', boots: '#2a2a30', face: 'calm', build: 1.08, wpn: null }),
    },
    MAUD = {
      id: 'maud', n: 'Maud Ottery', t2: 'She said Thursday',
      look: OF({ skin: '#dca184', hair: 'bob', hairC: '#6e4030', hat: 'hood', hatC: '#a8323a', outfit: 'long coat', topC: '#a8323a', top2: '#f0e6d8', pants: '#4a3648', boots: '#3a2a2a', face: 'fierce', build: 1, wpn: null }),
    },
    LIV = {
      id: 'liv', n: 'Liv Ottery', t2: 'She is seven',
      look: OF({ skin: '#e8b494', hair: 'braids', hairC: '#c98a4a', hat: 'beanie', hatC: '#2fa39a', outfit: 'long coat', topC: '#e2783c', top2: '#fbe9d0', pants: '#4a4660', boots: '#5a3a2a', acc: 'scarf', accC: '#f0c23a', scale: 0.72, headS: 1.16, wpn: null }),
    },
    HEDDA = {
      id: 'hedda', n: 'Hedda Wick', t2: 'She lights the lamps',
      look: OF({ skin: '#b98060', hair: 'bun', hairC: '#7a7484', outfit: 'long coat', topC: '#3f6a58', top2: '#e8dcc0', skirt: 1, pants: '#33413f', boots: '#2a2622', acc: 'spectacles', face: 'calm', build: 0.96, wpn: { k: 'broom', snuff: 1, h: '#8a6040', g: '#e9b44a' } }),
    };
  const pick = L => rnd.pick(L);
  /** Aboard, somebody goes where she goes. */
  const ride = (e, dt) => {
    const t = town(),
      s = e.goal === undefined ? e.dx : e.goal;
    if (e.dx !== s) {
      e.dx += clamp(s - e.dx, -26 * dt, 26 * dt);
      e.walk = 1;
      e.f = s > e.dx ? 1 : -1;
    } else e.walk = 0;
    if (e.sinkTo !== undefined && e.sink !== e.sinkTo) e.sink += clamp(e.sinkTo - e.sink, -44 * dt, 44 * dt);
    e.x = t.x + amid(B) + e.dx;
    e.y = t.y + B.y + deckAt(e.dx) - rise(B) + tilt(B) * e.dx;
  };
  const aboard = (w, dx, o) => {
    const e = person(K, w, 0, 0, Object.assign({ aboard: 1, dx, sink: 0, step: ride, f: 1 }, o));
    ride(e, 0);
    return e;
  };

  /* ---------- the ones who can count ---------- */
  /** On the rise behind the Lit Window, three in a row. The one in the middle is the one who counts. */
  const SEATS = [[-212, -206], [-186, -216], [-160, -207]],
    PELT = [{ c: '#8d9bb0', d: '#5f6c84' }, { c: '#e6ebf2', d: '#aab6c8' }, { c: '#7b879c', d: '#4e5a72' }];
  function sitter(i, x, y) {
    const t = town(),
      s = SEATS[i],
      e = mkEnt({ kind: 'npc', team: 'neutral', post: 1, brave: 1, school: K, wolf: i + 1, cre: 'wolf', n: i === 1 ? 'Nine' : 'wolf', petT: 1e9, x: x === undefined ? t.x + s[0] : x, y: y === undefined ? t.y + s[1] : y, hx: t.x + s[0], hy: t.y + s[1], spd: 92, rad: 9, big: i === 1 ? 1.24 : 1, f: -1, bo: Object.assign({ rest: x === undefined ? 1 : 0, howl: 0 }, PELT[i]) });
    let howl = i === 1 ? rnd.r(6, 12) : 1e9;
    e.step = (e, dt) => {
      if (dt <= 0) return;
      const p = R.p,
        d = dist(e, p),
        far = hypot(e.hx - e.x, e.hy - e.y),
        shy = d < 92 && !R.cine;
      e.howlT = Math.max(0, (e.howlT || 0) - dt);
      if (shy || (e.off > 0 && (e.off -= dt) > 0)) {
        // a little further off, without any hurry
        if (shy) e.off = 1.4;
        e.bo.rest = Math.max(0, e.bo.rest - dt * 4);
        const a = angTo(p, e);
        if (d < 150) walkTo(e, e.x + Math.cos(a) * 40, e.y + Math.sin(a) * 40, 84, dt);
        e.th = undefined;
      } else if (far > 6) {
        e.bo.rest = Math.max(0, e.bo.rest - dt * 4);
        e.th = undefined;
        goTo(e, e.hx, e.hy, e.hurry ? 128 : 60, dt);
      } else {
        e.hurry = 0;
        e.bo.rest = Math.min(1, e.bo.rest + dt * 1.8);
        // it looks at whoever is on the chain
        e.th = PUP.ground(p.x - e.x, p.y - e.y);
        if ((howl -= dt) <= 0 && !R.cine && !R.brawl) {
          howl = rnd.r(17, 30);
          if (d < 420) {
            Snd.play('howl', clamp(1.2 - d / 420, 0.25, 0.9));
            for (const w of R.ents) if (w.wolf && w.kind === 'npc') later(w.wolf === 2 ? 0 : 0.5 + w.wolf * 0.2, () => (w.howlT = 1.9));
          }
        }
      }
      e.bo.howl += ((e.howlT > 0 && e.bo.rest > 0.9 ? 1 : 0) - e.bo.howl) * Math.min(1, dt * 5);
    };
    R.ents.push(e);
    return e;
  }
  const pack = () => R.ents.filter(e => e.wolf && !e.gone);

  /** Which of the places where one can bump into her is the one she is in; and what stands on the shelf today. */
  function moor(b) {
    const t = town(),
      m = t.x + amid(b);
    let q = null;
    propsIn(WORLD, t.x - 660, t.y - 210, t.x - 300, t.y - 80, p => {
      if (p.k === 'mercyhull') {
        p.gone = true;
        if (!q || hypot(p.x - m, p.y - t.y - b.y) < hypot(q.x - m, q.y - t.y - b.y)) q = p;
      } else if (p.k === 'keptice') {
        const k = kept();
        p.gone = !k;
        if (k && p.v !== k) {
          p.v = k;
          p.pic = null;
        }
      }
    });
    if (q) q.gone = false;
    propsIn(WORLD, t.x - 130, t.y - 30, t.x - 80, t.y + 10, p => {
      if (p.k === 'fishbox') p.gone = stage(K) !== 'done';
    });
  }
  /** What was brought in today, if anything was; and what is out there now. There is always something out there. */
  const KEYS = Object.keys(KEPT),
    kept = () => (G.flags.kept && G.flags.kept.d === dayOf() ? G.flags.kept.k : ''),
    out = () => KEYS[(G.flags.hauls | 0) % KEYS.length],
    FAR = SHORE - 23 - 2 * PART;
  /** Everything back where it is when nobody is pulling. */
  function settle_(at) {
    const early = at === 'new' || at === 'met' || at === 'feat',
      done = at === 'done';
    HOLD = [];
    Object.assign(B, { k: done ? out() : 'boat', x: done ? FAR : early ? START + (G.flags.mercy | 0) * PART : SHORE, y: LINE, up: early || done ? 0 : 1, open: early ? 0 : 1, taut: 0, v: 0, ring: early || done ? 1 : 0 });
    moor(done ? BERTHED : B);
  }

  function gather() {
    const at = stage(K),
      t = town(),
      P = (w, x, y, o) => person(K, w, t.x + x, t.y + y, o);
    settle_(at);
    launch();
    if (at === 'done') float(BERTHED);
    // they go on counting. It is something to do
    for (let i = 0; i < 3; i++) sitter(i);
    if (at === 'tree' || at === 'spar') {
      P(LIV, 17, 38, { th: -1.9, act: at === 'tree' ? 'icPoint' : 'look' });
      P(GUNNAR, -26, 44, { th: -1.2, act: 'icHands' });
      P(MAUD, -9, 52, { th: -1.4, act: 'arms' });
      P(HEDDA, -52, 32, { f: 1, act: 'icWring' });
      P(ODA, 44, 50, { th: at === 'tree' ? -2.2 : FACING, act: 'icWatch' });
      return;
    }
    P(ODA, -308, -119, { th: Math.PI, act: 'icWatch' });
    if (at !== 'done') return;
    // round the fire in the square, where it is warm, and never more than a yard from each other
    P(GUNNAR, -106, -2, { f: 1, act: 'sit' });
    P(MAUD, -64, -2, { f: -1, act: 'icHands' });
    P(LIV, 24, 30, { th: -2.2, act: 'look' });
    P(HEDDA, 40, 36, { f: -1, act: 'arms' });
  }

  Object.assign(SFX, {
    /** Nine, from the rise behind the Lit Window. */
    howl: S => [[1, 0], [1.26, 0.55], [0.84, 0.8]].forEach(([k, t], i) => {
      const g = i ? 0.05 : 0.11;
      S.tone(270 * k, 500 * k, 0.6, 'sine', g, t);
      S.tone(500 * k, 486 * k, 1.5, 'sine', g * 1.3, t + 0.42);
      S.tone(1000 * k, 972 * k, 1.1, 'triangle', g * 0.16, t + 0.42);
      S.tone(486 * k, 300 * k, 0.8, 'sine', g * 0.5, t + 1.5);
    }),
    yelp: S => (S.tone(980, 470, 0.13, 'triangle', 0.26), S.tone(820, 380, 0.12, 'triangle', 0.2, 0.15)),
    /** The ice, thinking about it. */
    creak: S => (S.noise(0.6, 190, 0.34, 2.4, 'bandpass', 84), S.tone(74, 46, 0.7, 'sawtooth', 0.05), S.noise(0.04, 2700, 0.14, 1, 'highpass', 2200, 0.2)),
    /** The ice, having thought. */
    split: S => (S.noise(0.05, 3400, 0.4, 0.8, 'highpass', 2400), S.noise(0.5, 700, 0.3, 0.7, 'lowpass', 90), S.tone(120, 40, 0.4, 'sine', 0.3), S.noise(0.2, 1900, 0.14, 1.4, 'bandpass', 700, 0.09)),
  });

  /* ================================================ two on a chain ================================================ */
  const FALL = 2 * BEAT,
    rises = i => (i % 7 === 6 ? 4 : 2) * BEAT, // every seventh one is a long one: ask anybody
    SPEED = 6.6,
    SLIP = 7,
    GRACE = 0.35;
  /** Half beat by half beat, in steps of a semitone over A: up while she rises, and down while she falls. */
  const SONG = [
    [0, null, 3, 5, 7, null, 5, 3],
    [0, null, 5, 7, 10, null, 7, 5],
    [3, null, 5, 7, 12, null, 10, 7],
    [0, 3, 5, 7, 5, 3, 0, null],
    [0, null, 3, 5, 7, null, 5, 3],
    [5, null, 7, 10, 12, 10, 7, 5],
    [5, null, 7, null, 10, null, 12, 15, 19, null, 12, null],
  ];
  /** The more of it goes right, the more of them join in. The ones on the boat are not dead: they are not in tune. */
  function sing(S, h) {
    const n = SONG[S.i % 7][h],
      k = Math.min(S.streak, 6),
      rising = h < rises(S.i) / (BEAT / 2),
      on = h % 2 === 0;
    if (on && rising && B.taut > 0.4) {
      // both heels, on the beat
      Snd.noise(0.07, 250, 0.24, 0.8, 'lowpass', 80);
      Snd.tone(82, 50, 0.1, 'sine', 0.2);
      for (const e of HOLD) VFX.dust(e.x - 4, e.y + 1, 2, 26, '#f4f8fd', 1.6);
    }
    if (h === 0) Snd.tone(55, 54.7, 1.1, 'triangle', 0.07);
    if (on && k > 1) {
      Snd.noise(0.05, 180, 0.2 + k * 0.02, 0.9, 'lowpass', 70);
      if (!rising) Snd.noise(0.03, 5200, 0.05, 1, 'highpass', 4600);
    }
    if (n === null || n === undefined) return;
    const f = 220 * 2 ** (n / 12),
      long = SONG[S.i % 7][h + 1] === null ? 0.62 : 0.34;
    Snd.tone(f / 2, f * 0.499, long * 1.5, 'triangle', 0.075 + k * 0.008);
    if (k > 0) Snd.tone(f, f * 0.996, long * 1.3, 'triangle', 0.045 + k * 0.007);
    if (k > 2) Snd.tone(f * 0.75, f * 0.748, long, 'sine', 0.05);
    if (k > 3 && !S.again) {
      Snd.tone(f * 1.024, f * 1.016, long * 1.2, 'triangle', 0.028, 0.03);
      Snd.tone(f * 2.05, f * 2.02, long, 'sine', 0.016, 0.06);
    }
  }

  const SAY = {
    haul: ['And... HAUL.', 'HAUL.', 'Up she comes. HAUL.', 'Now. HAUL.'],
    drop: ['Let her drop.', 'Off. Breathe.', 'Let go.', 'She is going down. Let her.'],
    slip: ['Do not fight it. It is the SEA.', 'You cannot pull a boat downhill out of the sea.', 'She is heavier than you, on the way down.', 'Let GO when she drops.'],
    short: ['All the way up. She will tell you when.', 'You do not pull the boat. You help the wave.'],
    good: ['Yes.', 'That is it.', 'Again.', 'Now you have it.'],
  };
  /** What they have to say about it on board, by how far she has come. */
  const ABOARD = [
    [13, S => {
      B.open = 1;
      Snd.play('door');
      S.gun = aboard(GUNNAR, -12, { sink: 34, sinkTo: 13, act: 'icPeek' });
      return [S.gun, 'Is something MOVING?'];
    }],
    [19, S => {
      S.maud = aboard(MAUD, -12.4, { sink: 36 });
      return [S.maud, 'Sit DOWN, Gunnar.'];
    }],
    [33, S => [S.gun, 'Maud. Is that ODA?']],
    [44, S => {
      Object.assign(S.gun, { sinkTo: 0, goal: 24, act: 'icWave' });
      S.maud.sinkTo = 13;
      S.maud.act = 'icPeek';
      return [S.maud, 'I SAID she would come. I said it on Thursday!'];
    }],
    [64, S => {
      Object.assign(S.maud, { sinkTo: 0, goal: 9, act: 'icHands' });
      S.liv = aboard(LIV, -12, { sink: 26, sinkTo: 6, act: 'icPeek' });
      return [S.liv, 'We have eaten the CANDLES!'];
    }],
    [73, S => [S.maud, 'Only the short ones.']],
    [96, S => {
      Object.assign(S.liv, { sinkTo: 0, goal: 39, act: 'icWave' });
      return [S.liv, 'I can see our HOUSE!'];
    }],
    [108, S => [S.gun, 'There is smoke. Somebody is IN our house!']],
    [116, S => [S.maud, 'Somebody is keeping it WARM, Gunnar.']],
  ];

  /** Into a pose, unless they are in it already; `skip` seconds of it have gone by. */
  const into = (e, n, skip = 0) => {
    if (e.pose === n) return;
    act(e, n);
    e.skip = skip;
  };
  /** Take hold. */
  function grab(S) {
    const p = R.p,
      t = town();
    S.K = KIND.thaw;
    S.mode = 'haul';
    S.to = null;
    S.judged = 1; // it counts from the next one
    S.used = 0;
    S.over = -9;
    S.slip = 0;
    HOLD = [p, S.oda];
    R.combo = R.comboT = 0;
    Object.assign(p, { x: t.x + CAP, y: t.y + LINE, z: 0, vx: 0, vy: 0, mx: 0, my: 0, st: 'idle', t: 0, mv: null, th: Math.PI, f: -1, bareW: 1 });
    into(p, 'icEase');
    In.clear();
    PAD.sync();
  }
  /** Hands free, with something else to do. */
  function loose(S) {
    const p = R.p;
    S.K = OTHER;
    S.mode = 'fight';
    S.cue = '';
    HOLD = [S.oda];
    Object.assign(p, { pose: null, th: undefined, bareW: 0 });
    into(S.oda, 'icHold');
    B.taut = 0.6;
    In.clear();
    PAD.sync();
  }

  /** One moment of the sea, and what the two of them do with it. */
  function haul(S, dt) {
    const p = R.p,
      m = S.oda,
      up = rises(S.i),
      on = In.down('light') && S.slip <= 0,
      rising = S.sw < up;
    S.cue = '';
    S.word = '';
    // the first swells wait until they have been understood
    if (S.known < 2 && S.slip <= 0 && S.i > 0) {
      const wait = rising ? !on && S.sw > 0.1 : on && S.over > 0.06;
      if (rising ? !on : on) S.word = rising ? 'Haul!' : 'Let go!';
      if (rising && !on) S.cue = 'light';
      if (wait && S.hang < 14) {
        S.hang += S.real;
        S.held = 1;
        R.slow = 0.02;
        R.slowT = 0.2;
      }
    }
    // and whoever has lost the beat gets told it again, for as long as it takes
    else if (S.help && S.slip <= 0 && (rising ? !on && S.sw > 0.15 && S.sw < up - 0.3 : on)) S.word = rising ? 'Haul!' : 'Let go!';
    if (S.held && R.slowT > 0 && !(S.word && S.hang < 14)) {
      S.held = 0;
      R.slow = 1;
      R.slowT = 0;
    }
    S.sw += dt;
    let v = 0;
    if (S.slip > 0) {
      // she takes it back, and the captain with it
      S.slip -= dt;
      if (S.slip > 0.25) S.d = Math.max(S.floor, S.d - ((SLIP - 1.7 * S.help) / 0.45) * dt);
      if (S.slip <= 0) into(p, 'icEase');
    } else if (S.sw < up) {
      if (on) {
        S.used += dt;
        v = SPEED * (1 + 0.08 * Math.min(S.streak, 5));
        into(p, 'icHaul', S.sw % (2 * BEAT));
      } else into(p, 'icEase');
    } else if (on && S.over > -1) {
      S.over += dt;
      if (S.over > GRACE + S.help * 0.18) {
        S.slip = 0.7;
        S.slips++;
        S.streak = 0;
        S.judged = 1;
        S.note = 'Too long';
        S.noteT = R.t;
        S.noteC = '#ff9a7a';
        into(p, 'icSlip');
        Snd.play('cable');
        Snd.play('creak');
        shake(2.5);
        VFX.dust(p.x - 12, p.y + 1, 7, 60, '#f4f8fd', 2);
        const was = S.help;
        S.help = clamp(((++S.bad - 1) / 3) | 0, 0, 3);
        say(m, S.help > was ? ['I will hold her on the way down. You PULL, on the way up.', 'Never mind down. Down is mine. You do UP.', 'Do not let go, then. I will do the letting go.'][was] : pick(SAY.slip), 2.8);
      }
    } else if (!on) into(p, 'icEase');
    // she is always in time
    if (S.sw < up) into(m, 'icHaul', S.sw % (2 * BEAT));
    else into(m, 'icEase');
    B.taut += ((on && S.sw < up ? 1 : S.sw < up ? 0.55 : 0) - B.taut) * Math.min(1, dt * 11);
    B.v += (v - B.v) * Math.min(1, dt * 9);
    S.d += B.v * dt;
    if (B.taut > 0.8 && often(16, dt)) {
      // the water comes off the chain
      const u = rnd();
      part(lerp(town().x + B.x, p.x - 10, u), p.y, 12, { vz: 4, g: 200, c: '#dff6ff', l: 0.5, s: 1.2 });
    }
    if (S.sw >= up && !S.judged && !on) {
      S.judged = 1;
      if (S.used >= up * 0.6) {
        S.streak++;
        if (S.streak > 2) S.bad = Math.max(0, S.bad - 1);
        S.top = Math.max(S.top, S.streak);
        S.note = S.streak > 1 ? `In time ×${S.streak}` : 'In time';
        S.noteC = '#a8f08a';
        S.noteT = R.t;
        if (S.known < 2 && S.i > 0) S.known++;
        if (S.streak % 3 === 1 && S.i % 7 !== 5) say(m, pick(SAY.good), 1.2);
      } else {
        if (S.used > 0.1 && !S.told) {
          S.told = 1;
          say(m, pick(SAY.short), 2.4);
        }
        S.streak = 0;
      }
      // and out goes the breath
      for (const e of [p, m]) for (let i = 0; i < 3; i++) part(e.x - 7, e.y + 1, 23 + rnd.r(-1, 1), { k: 2, vx: rnd.r(-22, -10), vz: rnd.r(3, 9), c: '#f2f8fc', l: rnd.r(0.5, 0.9), s: rnd.r(1.2, 2.2) });
    }
    if (S.sw >= up + FALL) {
      S.sw -= up + FALL;
      S.i++;
      S.used = 0;
      S.judged = 0;
      S.over = 0;
      if (S.i % 7 === 6) say(m, S.sev++ ? 'The seventh. Stay with it.' : 'Here comes the SEVENTH. It is a long one.', 2.2);
      else if (S.known > 1 && (S.i < 4 || S.i % 3 === 0)) say(m, SAY.haul[S.i % 4], 1.1);
    }
    const h = Math.floor(S.sw / (BEAT / 2));
    if (h !== S.half) {
      S.half = h;
      sing(S, h);
      if (h === rises(S.i) / (BEAT / 2) && S.i < 4 && S.slip <= 0 && S.known > 1) say(m, SAY.drop[S.i % 4], 1.1);
    }
  }
  const phase = S => {
    const up = rises(S.i);
    return S.sw < up ? S.sw / up : 1 + (S.sw - up) / FALL;
  };

  /* ---------- company ---------- */
  /** One of them gets up, and means it. */
  function loosed(S, w) {
    const nine = w.wolf === 2,
      k = nine ? 1.25 : 0.55;
    w.gone = true;
    const e = spawnFoe('wolf', w.x, w.y, G.lvl, { name: w.n });
    Object.assign(e, { n: nine ? 'Nine' : 'Frost Wolf', x: w.x, y: w.y, team: 'spar', fac: 'spar', sparring: 1, noxp: 1, alert: 1, wolf: w.wolf, school: K, big: w.big, bo: Object.assign({}, PELT[w.wolf - 1]), haste: 1.05 - Math.min(S.ease, 4) * 0.07 });
    e.hp = e.max = Math.round(R.p.atk * 8.5 * k);
    e.atk = TUNE.eAtk(G.lvl) * (nine ? 0.8 : 0.62) * (1 - Math.min(S.ease, 4) * 0.12);
    e.poMax = 22 * k;
    e.onDown = () => seenOff(S, e);
    e.step = (e, dt) => {
      if (dt > 0 && !e.peace && !e.dead) e.alert = 1;
    };
    S.men.push(e);
  }
  /** That one has had enough, and goes back to counting. */
  function seenOff(S, e) {
    Object.assign(e, { peace: 1, alert: 0, tgt: null, next: null, st: 'knock', t: 0, vz: 95, inv: 99, mv: null });
    Snd.play('yelp');
    slowmo(0.45, 0.2);
    S.left--;
    later(0.8, () => home(e));
  }
  function home(e) {
    if (e.gone || e.kind === 'npc') return;
    e.gone = true;
    if (R.z === WORLD && R.isl === 'hollowpine') sitter(e.wolf - 1, e.x, e.y).hurry = 1;
  }
  /** Nobody is eaten: whoever goes down stays out of reach there until somebody has seen to it. */
  function guardrail(S) {
    const p = R.p,
      down = () => {
        S.fail = 1;
        p.inv = Math.max(p.inv || 0, 3);
        p.onDown = down;
      };
    p.onDown = down;
  }
  function* company(S) {
    const p = R.p,
      m = S.oda,
      t = town(),
      n = S.again ? Math.min(3, 2 + (S.best > 2 ? 1 : 0)) : S.part + 2;
    S.floor = S.d - 12;
    yield 0.35;
    Snd.play('howl');
    loose(S);
    say(m, S.again ? 'Company. I have got it. Go on.' : S.part ? 'That one in the middle is Nine. He is the one who COUNTS.' : 'I have got her. See to THEM!', S.part ? 3.6 : 2);
    for (;;) {
      S.men = [];
      S.fail = 0;
      const L = pack().filter(w => w.kind === 'npc').sort((a, b) => a.wolf - b.wolf),
        W = n < 3 ? L.filter(w => w.wolf !== 2) : L;
      S.left = W.length;
      for (const w of W) {
        loosed(S, w);
        yield 0.35;
      }
      while (S.left > 0 && !S.fail) yield;
      if (!S.fail) break;
      // on the ground, among them. It is not the first time she has seen that
      for (const e of S.men) if (e.kind === 'foe' && !e.gone && !e.peace) home(e);
      into(p, 'kneel');
      say(m, 'OFF! Off with you! THAT is not for you!', 2.2);
      Snd.play('iron');
      kick(0, 5);
      yield 2;
      S.ease++;
      p.pose = null;
      heal(p, p.max * 0.75);
      p.inv = Math.min(p.inv || 0, 1);
      if (S.ease > 1) {
        say(m, 'They have had enough out of you. So have I. Come here and pull.', 3);
        break;
      }
      say(m, 'Up. It is only a wolf. It is only several.', 2.6);
      yield 1.6;
    }
    S.men = S.men.filter(e => !e.gone && e.kind === 'foe' && !e.peace);
    yield 0.4;
    S.to = { x: t.x + CAP, y: t.y + LINE };
    say(m, pick(['Now TAKE it. She is going back!', 'Leave them. TAKE it. She is slipping!']), 2.6);
    while (hypot(p.x - S.to.x, (p.y - S.to.y) * 1.2) > 15 || p.z > 0 || p.st !== 'idle') yield;
    if (!S.again) G.flags.mercy = S.part + 1;
    grab(S);
  }
  /** The last of it: there is ice under her, and she comes the rest of the way by herself. */
  function* ashore(S) {
    const p = R.p,
      m = S.oda,
      x0 = B.x;
    S.mode = 'land';
    S.cue = S.word = '';
    say(m, 'And... OUT!', 1.6);
    into(p, 'icHaul');
    into(m, 'icHaul');
    B.taut = 1;
    Snd.play('split');
    yield* during(0.95, u => {
      const k = u * u;
      B.x = lerp(x0, SHORE, k);
      B.up = smooth(clamp((u - 0.3) / 0.7, 0, 1));
      if (often(26, FR)) burst(town().x + B.x - 4, town().y + LINE + rnd.r(-8, 8), 3, ['#f4f9fd', '#c4dff0', '#86b9d8'], 2, 90, { g: 300 });
    });
    B.up = 1;
    B.v = 0;
    B.taut = 0;
    quake(town().x + B.x - 8, town().y + LINE + 2, 30, '#dff2ff', 9);
    burst(town().x + B.x - 2, town().y + LINE, 6, ['#ffffff', '#c4dff0', '#86b9d8'], 26, 190, { g: 360 });
    Snd.play('split');
    Snd.play('crash');
    // nobody was ready for there to be nothing on the end of it
    act(p, 'icSeat');
    act(m, 'icSeat');
    later(0.34, () => {
      Snd.play('thud');
      for (const e of [p, m]) VFX.dust(e.x + 6, e.y + 1, 7, 60, '#f4f8fd', 2.4);
    });
    HOLD = [];
    yield 1.25;
  }

  /** While it lasts nobody goes swimming: there is ice on it. */
  function shut(on) {
    const t = town();
    WORLD.shut = on ? [t.x - 664, t.y - 206, t.x - 330, t.y - 82] : null;
    WORLD.nav = null;
  }
  KIND.thaw = {
    away: 'Give Oda the chain',
    quiet: 1,
    only: ['light'],
    btn: { light: ['ahaul', 'Haul. Hold it while the swell lifts her'] },
    get view() {
      return innerHeight > innerWidth ? 262 : 214;
    },
    start(S) {
      Object.assign(S, { parts: S.again ? 2 : 3, part: S.again ? 0 : G.flags.mercy | 0, i: 0, sw: 0, half: -1, used: 0, over: 0, judged: 1, streak: 0, top: 0, sev: 0, slip: 0, slips: 0, bad: 0, help: 0, known: S.again ? 2 : 0, hang: 0, held: 0, sec: 0, men: [], left: 0, fail: 0, note: '', noteT: -9, said: 0, sayT: 1.5, to: null, base: S.again ? FAR : START });
      S.d = S.floor = S.part * PART;
      B.x = S.base + S.d;
      B.ring = 1;
      // as if it had been going on all the time: she is on her way down
      S.sw = rises(0) + Math.max(0, SEA.q - 1) * FALL * 0.4;
      guardrail(S);
      shut(1);
      grab(S);
      into(S.oda, 'icEase');
    },
    *run(S) {
      say(S.oda, S.again ? pick(['It is heavier than it looks. They always are.', 'Whatever it is, it is ours until noon.']) : S.part ? 'Where were we? When she lifts.' : 'Wait for it. When she LIFTS.', 2);
      for (; S.part < S.parts; S.part++) {
        while (S.d < (S.part + 1) * PART) yield;
        if (S.part + 1 < S.parts) yield* company(S);
      }
      yield* ashore(S);
    },
    every(S, dt) {
      const t = town(),
        tall = innerHeight > innerWidth;
      if (S.mode !== 'land') S.sec += dt;
      if (S.mode === 'haul') haul(S, dt);
      else {
        // the sea does not stop for it
        S.sw += dt;
        if (S.sw >= rises(S.i) + FALL) {
          S.sw -= rises(S.i) + FALL;
          S.i++;
        }
        if (S.mode === 'fight' && !S.fail) {
          S.d = Math.max(S.floor, S.d - 0.9 * dt);
          if (G.wk() !== K) {
            arm(K);
            say(S.oda, 'The CHAIN. What do you want with that?', 2);
          }
        }
      }
      SEA.q = phase(S);
      if (S.mode !== 'land') B.x = S.base + S.d;
      R.focus = S.mode === 'fight' ? null : { x: t.x + (tall ? CAP - 91 : CAP - 116), y: t.y + LINE - (tall ? 4 : 1), art: 1 };
      // what they think of it on board
      if (!S.again && S.t > S.sayT && S.said < ABOARD.length && S.d > ABOARD[S.said][0] && S.mode === 'haul') {
        const [e, s] = ABOARD[S.said++][1](S);
        S.sayT = S.t + 2.9;
        later(0.35, () => !e.gone && R.feat && say(e, s, 2.7));
      }
    },
    hold: S => S.mode !== 'fight',
    stop(S, ok) {
      const p = R.p;
      p.onDown = null;
      p.bareW = 0;
      shut(0);
      HOLD = [];
      for (const e of S.men) if (!e.gone && e.kind === 'foe') home(e);
      if (!ok && S.oda) S.oda.pose = null;
      R.slow = 1;
    },
    track(S) {
      const n = S.again ? 'What the Sea Has Kept' : 'The Tenth Day',
        ft = Math.max(1, Math.ceil((S.parts * PART - S.d) / 5.8));
      if (S.mode === 'fight') return [n, S.to ? 'Oda cannot hold it alone' : `${S.left} ${S.left === 1 ? 'wolf' : 'wolves'} left`, S.to ? 'Take the chain again' : 'Keep them at the end of the chain'];
      if (S.mode === 'land') return [n, 'There is ice under her', 'Hold on'];
      return [n, `${ft} feet of water left`, S.i % 7 === 6 && S.sw < rises(S.i) ? 'The seventh: a long one' : 'Thick line: hold. Thin line: let go.'];
    },
    draw(S, show, sx, sy, txt, d, sign) {
      const p = R.p,
        now = performance.now() / 1000,
        t = town(),
        // whatever is written over the captain's head stays inside the picture
        over = (c, y, k, a) => show(c, clamp(sx(p.x), c.width / 2 + 9 * d, innerWidth * d - c.width / 2 - 9 * d), y, k, a);
      if (S.to) {
        const X = sx(S.to.x),
          Y = sy(S.to.y);
        FEAT.closing(show, sx, X, Y, 0, 0.75 + Math.sin(now * 7) * 0.25);
        show(sign('ahaul', 26, '#ffe08a'), X, sy(S.to.y - 34 - Math.abs(Math.sin(now * 4)) * 3));
      }
      if (S.mode !== 'haul') return;
      if (S.word) over(txt(S.word === 'Haul!' ? word('Haul!', 'J') : S.word, 27, S.word === 'Haul!' ? '#ffe08a' : '#9fe0ff'), sy(p.y - 54), 1 + Math.sin(now * 11) * 0.06);
      else if (R.t - S.noteT < 1.1) {
        const u = R.t - S.noteT;
        over(txt(S.note, 21, S.noteC), sy(p.y - 50 - u * 8), 1 + Math.max(0, 0.16 - u) * 2.4, clamp((1.1 - u) * 4, 0, 1));
      }
      const f = R.focus || p;
      show(tide(S, d), sx(f.x), sy(t.y + LINE + 41));
    },
  };
  /** The same water, with her taken care of and three wolves to see to: every button, and the ordinary picture. */
  const OTHER = Object.assign({}, KIND.thaw, { only: null, btn: null, quiet: 0, view: 225 });

  /** The swell as it is going to be: thick and gold while she lifts, thin and blue while she drops. */
  let slate = null;
  const ahead = (S, a) => {
    let i = S.i,
      s = S.sw + a;
    while (s < 0) s += rises(--i < 0 ? 0 : i) + FALL;
    while (s >= rises(i < 0 ? 0 : i) + FALL) s -= rises(i++ < 0 ? 0 : i - 1) + FALL;
    const up = rises(i < 0 ? 0 : i);
    return s < up ? [lift(s / up), 1, i] : [lift(1 + (s - up) / FALL), 0, i];
  };
  function tide(S, d) {
    const W = 228,
      H = 52,
      SEC = 58, // of its width to a second
      X0 = 64;
    if (!slate || slate.d !== d) {
      slate = mkCanvas(Math.ceil(W * d), Math.ceil(H * d));
      slate.d = d;
    }
    const g = slate.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, slate.width, slate.height);
    g.setTransform(d, 0, 0, d, 0, 0);
    g.beginPath();
    g.roundRect ? g.roundRect(1, 1, W - 2, H - 2, 13) : g.rect(1, 1, W - 2, H - 2);
    g.fillStyle = 'rgba(10,24,34,.78)';
    g.fill();
    g.save();
    g.clip();
    const Y = u => H - 13 - u * (H - 27),
      L = [];
    for (let x = -4; x <= W + 4; x += 3) L.push([x, ...ahead(S, (x - X0) / SEC)]);
    // the water under the line
    g.fillStyle = 'rgba(47,140,160,.42)';
    g.beginPath();
    g.moveTo(-4, H);
    for (const q of L) g.lineTo(q[0], Y(q[1]));
    g.lineTo(W + 4, H);
    g.fill();
    g.lineCap = g.lineJoin = 'round';
    for (const up of [0, 1])
      for (const [w, c] of up ? [[11, '#0d2230'], [7, '#ffc94a'], [2.4, '#fff0b8']] : [[2.6, '#8fd0e6']]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        let on = 0;
        for (const q of L) {
          if (q[2] !== up) {
            on = 0;
            continue;
          }
          g[on ? 'lineTo' : 'moveTo'](q[0], Y(q[1]));
          on = 1;
        }
        g.stroke();
      }
    // where she is now
    const [u, up] = ahead(S, 0),
      on = In.down('light') && S.slip <= 0,
      y = Y(u),
      c = S.slip > 0 ? '#ff7a5a' : on ? (up ? '#a8f08a' : '#ff9a7a') : '#fbf6e6';
    g.strokeStyle = 'rgba(251,246,230,.35)';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(X0, 5);
    g.lineTo(X0, H - 5);
    g.stroke();
    g.fillStyle = '#0a1822';
    g.beginPath();
    g.arc(X0, y, on ? 10 : 8.5, 0, TAU);
    g.fill();
    g.fillStyle = c;
    g.beginPath();
    g.arc(X0, y, on ? 7.4 : 6, 0, TAU);
    g.fill();
    g.restore();
    return slate;
  }

  /* ================================================ what comes of it ================================================ */
  /** The other end of the chain. */
  function take(again) {
    const p = R.p,
      m = cast('oda'),
      t = town();
    if (!m || busy(m) || R.cine || !arm(K)) return;
    runCine(
      function* () {
        UI.bars(true);
        R.ents = R.ents.filter(c => c.kind !== 'crew');
        R.focus = { x: t.x + CAP - 44, y: t.y + LINE - 4, art: 1 };
        m.act = null;
        m.th = undefined;
        yield* together([along(p, [[t.x + CAP, t.y + LINE]], 110), along(m, [[t.x + ODA_, t.y + LINE]], 74)]);
        Snd.play('iron');
        for (const e of [p, m]) {
          Object.assign(e, { th: Math.PI, f: -1 });
          act(e, 'icEase');
        }
        p.bareW = 1;
        HOLD = [p, m];
        yield* speak(m, again ? 'Whatever it is, it wants two.' : 'There. Now it is two.', 1.2);
        FEAT.begin('thaw', {
          oda: m, again, thing: again ? B.k : '', best: G.flags.haul | 0,
          win: again ? tally : landfall,
          lose() {
            restage(K);
            say(cast('oda'), again ? `Leave it, then. It is only ${KEPT[out()][0].toLowerCase()}. It is not cold.` : 'I have made her fast where she is. She will wait. She has had the practice.', 3.8);
          },
        });
      },
      { can: 1 },
    );
  }

  /** Over the rail and down, to a place on the snow. */
  function* over(e, x, y) {
    const x0 = e.x,
      z0 = y - e.y,
      v = 96,
      T_ = (v + Math.sqrt(v * v + 2 * TUNE.gravity * z0)) / TUNE.gravity;
    // what was so far up the picture was a deck, and from now on it is height
    Object.assign(e, { step: null, aboard: 0, walk: 0, act: null, th: undefined, sink: 0, f: x > x0 ? 1 : -1, y, z: z0, vz: v });
    Snd.play('jump');
    yield* during(T_, u => (e.x = lerp(x0, x, u)));
    e.z = e.vz = 0;
    Snd.play('land');
    VFX.dust(x, y + 1, 8, 62, '#f4f8fd', 2.4);
  }
  const EVENING = 18.7;
  /** She is up. They come over the side as if it were any old Thursday. */
  function landfall(S) {
    const p = R.p,
      t = town(),
      X = t.x,
      Y = t.y + LINE,
      m = S.oda,
      on = (w, dx) => {
        const e = cast(w.id) || aboard(w, dx);
        return Object.assign(e, { goal: dx, sinkTo: 0, act: null });
      },
      gun = on(GUNNAR, 43),
      maud = on(MAUD, 21),
      liv = on(LIV, 33);
    delete G.flags.mercy;
    tell(K, 'feat');
    R.ents = R.ents.filter(c => c.kind !== 'crew');
    for (const e of [p, m]) {
      Object.assign(e, { th: Math.PI, f: -1 });
      act(e, 'icSeat');
      e.skip = 1.4;
    }
    p.bareW = 1;
    runCine(
      function* () {
        UI.bars(true);
        R.focus = { x: X + SHORE - 2, y: Y - 12, art: 1 };
        R.zoomT = 1.18;
        yield 1.7;
        yield* speak(gun, 'Is it the tenth day?', 1.9);
        yield* speak(m, 'It is still the ninth.', 1.9);
        yield* speak(maud, 'At THIS hour?', 1.5);
        yield* speak(m, 'It has been a long one.', 2);
        act(m, 'icUp');
        yield 0.3;
        act(p, 'icUp');
        yield 1.15;
        for (const e of [p, m]) e.pose = null;
        p.bareW = 0;
        p.th = undefined;
        R.focus = { x: X + CAP - 6, y: Y + 4, art: 1 };
        R.zoomT = 1.35;
        // one after the other, the way they went aboard
        yield* together([along(p, [[X + CAP + 14, Y + 25]], 60), over(gun, X + SHORE + 11, Y + 13)]);
        p.f = -1;
        yield* walkIn(gun, X + SHORE + 19, Y + 19, 46);
        gun.f = 1;
        yield* speak(gun, 'An hour, I said. I said it on the DOORSTEP.', 2);
        gun.f = -1;
        yield* over(maud, X + SHORE + 13, Y + 8);
        // and straight past him
        yield* walkIn(maud, X + ODA_ - 9, Y + 1.5, 88);
        maud.act = 'icHug';
        m.act = 'icPost';
        yield 2;
        yield* speak(m, '...Yes. Well.', 1.8);
        yield 0.7;
        R.focus = { x: X + SHORE + 8, y: Y - 2, art: 1 };
        gun.act = 'icReach';
        yield* speak(liv, 'I can do it MYSELF.', 1.4);
        yield* over(liv, X + SHORE + 30, Y + 24);
        gun.act = null;
        // and she does, very nearly
        act(liv, 'icSeat');
        liv.skip = 0.2;
        later(0.12, () => (Snd.play('land'), VFX.dust(liv.x, liv.y + 1, 9, 70, '#f4f8fd', 2.6)));
        yield 1.3;
        yield* speak(liv, 'I was not frightened. I was only LOUD.', 2);
        act(liv, 'icUp');
        yield 1.1;
        liv.pose = null;
        liv.f = 1;
        R.focus = { x: X + CAP + 24, y: Y + 6, art: 1 };
        yield* along(liv, [[X + CAP + 10, Y + 14], [X + CAP + 34, Y + 22]], 46);
        liv.f = 1;
        liv.act = 'look';
        R.focus = { x: liv.x + 6, y: liv.y - 4, art: 1 };
        R.zoomT = 1.8;
        yield 0.5;
        yield* speak(liv, 'Who are the three new lamps for?', 2.3);
        // nobody says anything for some time
        maud.act = null;
        m.act = 'icWatch';
        R.zoomT = 1.3;
        R.focus = { x: X + CAP + 10, y: Y + 4, art: 1 };
        yield 2.4;
        UI.fade(1);
        yield 0.9;
        // so they go and look
        const h = G.time % 24;
        if (h > 5 && h < EVENING) G.time += EVENING - h;
        restage(K);
        R.ents = R.ents.filter(c => c.kind !== 'crew');
        const L = cast('liv'),
          H = cast('hedda');
        Object.assign(p, { x: X - 4, y: t.y + 74, z: 0, vx: 0, vy: 0, f: 1, th: undefined, pose: null, bareW: 0 });
        Object.assign(L, { x: X - 26, y: t.y + 70, act: null, th: undefined, f: 1 });
        H.act = null;
        R.focus = { x: X, y: t.y + 12, art: 1 };
        R.zoomT = 1.05;
        yield 0.3;
        UI.fade(0);
        yield 1.1;
        yield* walkIn(L, X + 17, t.y + 38, 66);
        L.th = -1.9;
        L.act = 'look';
        yield 0.9;
        yield* speak(L, 'Which ones are OURS?', 2);
        H.act = 'icWring';
        yield 1.3;
        yield* speak(H, 'Oh.', 1.6);
        L.act = 'icPoint';
        placeCrew();
        later(0.05, () => say(cast('liv'), 'THAT one. That one has my NAME on it.', 4.4));
      },
      { can: 1 },
    );
  }

  /** The three of them, and one after the other they are not dead any more. */
  let OUT = null;
  const lit = i => (OUT ? OUT[i] : stage(K) !== 'spar' && stage(K) !== 'done');
  const FOOT = 6.4; // the foot of the tree, below the middle of town
  function snuff(i) {
    const t = town(),
      [x, up] = LAMPS[i];
    OUT[i] = 0;
    Snd.noise(0.16, 2400, 0.12, 0.7, 'highpass', 900);
    // a note for each, and they make a chord: the only one of the evening
    [[220, 330], [262, 392], [330, 523]][i].forEach(f => Snd.tone(f, f * 0.998, 2.4, 'sine', 0.09));
    for (let n = 0; n < 6; n++) part(t.x + x + rnd.r(-1, 1), t.y + FOOT + 12, up + 14, { k: 2, vx: rnd.r(-3, 3), vz: rnd.r(9, 18), c: rnd.pick(['#d8dce8', '#b8bed0']), l: rnd.r(0.9, 1.6), s: rnd.r(1.2, 2.2) });
  }
  function blow() {
    const p = R.p,
      t = town(),
      X = t.x,
      Y = t.y,
      [liv, gun, maud, hedda, oda] = ['liv', 'gunnar', 'maud', 'hedda', 'oda'].map(cast);
    if (!liv || !hedda || R.cine) return;
    OUT = [1, 1, 1];
    runCine(
      function* () {
        UI.bars(true);
        R.ents = R.ents.filter(c => c.kind !== 'crew');
        R.focus = { x: X, y: Y + 14, art: 1 };
        R.zoomT = 1.3;
        liv.act = 'look';
        // hers is the high one, and wants a pole
        yield* together([along(hedda, [[X - 40, Y + 10]], 40), along(p, [[X + 34, Y + 40]], 70)]);
        p.f = -1;
        hedda.f = 1;
        hedda.th = 0;
        hedda.holdW = 1;
        hedda.act = 'icSnuff';
        yield 1.05;
        snuff(1);
        yield 1.2;
        yield* speak(maud, 'It was a very good lamp.', 1.8);
        hedda.act = null;
        hedda.th = undefined;
        hedda.holdW = 0;
        yield* together([along(hedda, [[X - 66, Y + 28]], 40), along(gun, [[X + LAMPS[0][0] - 11, Y + 10.5]], 40)]);
        gun.th = -0.3;
        gun.act = 'icBlow';
        yield 0.95;
        snuff(0);
        yield 1.1;
        gun.act = null;
        yield* speak(gun, 'I feel better already.', 1.7);
        // and the small one
        R.focus = { x: X + 18, y: Y + 8, art: 1 };
        R.zoomT = 1.95;
        const px = X + LAMPS[2][0] - 19,
          cx = px + 10.5;
        liv.act = null;
        yield* together([along(liv, [[cx, Y + 14.6]], 44), along(p, [[X + 24, Y + 34], [px, Y + 15]], 66)]);
        for (const e of [p, liv]) Object.assign(e, { f: 1, th: 0 });
        yield 0.3;
        p.bareW = 1;
        act(p, 'icLift');
        act(liv, 'icHeld');
        liv.cl = 1; // she is not falling: somebody has got her
        Snd.play('jump');
        yield* during(0.75, u => (liv.z = HELD * smooth(u)));
        yield* speak(liv, 'Higher.', 1);
        yield* during(0.3, u => (liv.z = HELD + 2.2 * smooth(u)));
        yield 0.35;
        act(liv, 'icPuff');
        yield 0.72;
        snuff(2);
        yield 1.9;
        yield* speak(liv, 'There.', 1.5);
        act(p, 'icSetDown');
        yield* during(0.7, u => (liv.z = (HELD + 2.2) * (1 - smooth(u))));
        Object.assign(liv, { z: 0, cl: 0, pose: null, th: undefined, f: 1 });
        p.pose = null;
        p.bareW = 0;
        yield 0.5;
        R.focus = { x: X - 2, y: Y + 14, art: 1 };
        R.zoomT = 1.3;
        yield* speak(hedda, 'We were early.', 1.8);
        yield* speak(oda, 'You were.', 1.8);
        yield 0.9;
        // the rest of them
        R.focus = { x: X, y: Y - 42, art: 1 };
        R.zoomT = 1.1;
        yield 1.4;
        yield* speak(oda, 'There is one up there that I will never take down. I was a person short that day as well.', 4.4);
        yield 1;
        tell(K, 'tree');
        OUT = null;
        p.th = undefined;
        restage(K);
        placeCrew();
        later(0.05, () => say(cast('oda'), 'You. When you have a moment.', 3.6));
      },
      { can: 1 },
    );
  }
  /** How high she has to be held. */
  const HELD = 15;

  /** What it came to. Every day there is something, and she likes to have it in before the evening. */
  function tally(S) {
    const sec = Math.round(S.sec),
      best = G.flags.haul | 0,
      day = 's_anchor@' + dayOf(),
      k = S.thing,
      n = KEPT[k][0];
    G.flags.hauls = (G.flags.hauls | 0) + 1;
    G.flags.kept = { d: dayOf(), k };
    R.p.pose = null;
    restage(K);
    const m = cast('oda');
    if (!best || sec < best) {
      G.flags.haul = sec;
      toast(`${n}, in ${sec} seconds, and that is a new best`, 'big');
      Snd.play('level');
    } else toast(`${n}, in ${sec} seconds. The best is ${best}`);
    useXp(K, clamp(Math.round(42 - sec * 0.35), 6, 28));
    if (!G.done[day]) {
      G.done[day] = 1;
      giveCoin(clamp(Math.round(38 - sec * 0.35), 6, 24) * (4 + G.lvl));
    }
    say(m, KEPT[k][1], 4.4);
  }
  /** She would like to know what the other one can do. */
  function dance(again) {
    const m = cast('oda'),
      t = town(),
      p = R.p;
    if (!m || busy(m) || R.cine) return;
    runCine(function* () {
      UI.fade(1);
      yield 0.4;
      R.ents = R.ents.filter(c => c.kind !== 'crew');
      const x = t.x + RING_[0],
        y = t.y + RING_[1];
      Object.assign(m, { x: x + 44, y, hx: x + 44, hy: y, f: -1, th: undefined, act: null, look: CHAINED });
      Object.assign(p, { x: x - 44, y, f: 1, vx: 0, vy: 0, th: undefined });
      SCHOOL.clearFor({ x, y });
      PLAY.gather({ x, y });
      R.focus = { x, y: y - 4 };
      yield 0.15;
      UI.fade(0);
      yield 0.5;
      yield* speak(m, again ? 'Mind the lamps.' : 'Mind the lamps. I have only just got three of them out.', 1.4);
      yield* speak(m, 'And... HAUL.', 0.8);
      later(0.05, () => match(again));
    });
  }
  /** Where there is room for forty feet of it, twice. */
  const RING_ = [92, 24],
    CHAINED = Object.assign({}, ODA.look, { wpn: WEAPONS.kedge.look });
  function match(again) {
    const m = cast('oda');
    if (!m) return;
    spar(
      K,
      ODA.n,
      [{ e: m, n: ODA.n, look: CHAINED, type: 'chainhand', k: 4.6, sit: 'Oof. ...Good.' }],
      {
        dmg: 0.8,
        wake: 'You come round on the ice with a coat over you. It is a very heavy coat, and there is a herring in the pocket.',
        lose: () => say(cast('oda'), 'You held on. It was going down, and you held on.', 3.4),
        win() {
          if (again) return void say(cast('oda'), pick(['Yes. That is it. I shall feel that on Tuesday.', 'Good. Now help me up. When I LIFT.']), 3.2);
          chat(
            [
              [ODA, 'That will do. You ARE heavy.', 'Here is your chain back'],
              [ODA, 'Keep it. It wants two. Now there is one here, and one wherever you are.', 'And if that is a long way off?'],
              [ODA, 'Then haul when it lifts.', 'And let go when it drops'],
            ],
            () => {
              raise(K, 2);
              tell(K, 'spar');
              restage(K);
            },
          );
        },
      },
    );
  }

  /* ================================================ what they say ================================================ */
  /** She points, and there it is; and they are being looked at. */
  function outThere() {
    const p = R.p,
      t = town(),
      m = cast('oda');
    runCine(
      function* () {
        UI.bars(true);
        m.act = null;
        m.th = Math.PI;
        m.act = 'icPointFar';
        R.focus = { x: t.x + CAP - 20, y: t.y + LINE, art: 1 };
        yield 0.5;
        R.focus = { x: t.x + amid(B) + 10, y: t.y + LINE - 8, art: 1 };
        yield 0.9;
        yield* speak(m, 'The Small Mercy. Ottery, Ottery, and the little one.', 2.6);
        yield* speak(m, 'Nine days she has been fast in that. I can read the name on her from here.', 3.2);
        R.zoomT = 1.5;
        yield 0.8;
        yield* speak(m, 'There is a stove going. Can you see it? NOBODY can see it.', 2.8);
        // the other three who come and look every day
        const w = pack().find(e => e.wolf === 2);
        R.zoomT = 1.3;
        R.focus = { x: t.x + SEATS[1][0], y: t.y + SEATS[1][1] + 6, art: 1 };
        yield 1.2;
        if (w) w.howlT = 2;
        Snd.play('howl');
        yield* speak(m, 'And those have been up there since the third day. They can count as well.', 3.2);
        R.focus = { x: (p.x + m.x) / 2, y: p.y, art: 1 };
        R.zoomT = 1;
        yield 0.9;
        m.act = 'icWatch';
        later(0.05, asked);
      },
      { can: 1 },
    );
  }
  function asked() {
    chat(
      [
        [ODA, 'On this island you get nine days. On the tenth they light a lamp for you, up on the tree. Last night they lit three.', 'But today is only the ninth'],
        [ODA, 'They were EARLY. And this morning there was singing, out there. It was terrible. Dead people are in tune.', 'Did you tell them that, in the town?'],
        [ODA, 'They have lit their lamps. A lamp is a very hard thing to argue with.', 'What do you need?'],
        [ODA, 'I have put an anchor in her bow, with forty feet of chain on it. When the swell comes under her she lifts, and then she can be pulled. But it wants two. I have been one person short of it since Tuesday.', 'Now there are two', 'I am quite heavy'],
      ],
      () => {
        meet(K);
        hand(K, () => say(cast('oda'), 'A captain with nothing on the other end of the chain is only somebody holding a chain. Come and take it.', 4.6));
      },
    );
  }
  const says = (e, L) => void say(e, pick(L), 4);
  function talk(e) {
    const s = stage(K),
      m = cast('oda');
    if (e.go || e.aboard) return;
    if (e.who === 'liv') {
      if (s === 'tree')
        return chat(
          [
            [LIV, 'That one is Father. That one is Mother. And the little one is me.', 'They were a bit early'],
            [LIV, '...It is a NICE one. It is nicer than my real one.', 'You can put it out, if you like'],
            [LIV, 'Can I? ...I cannot reach.', 'Come here, then', 'We will all do it'],
          ],
          blow,
        );
      return says(e, s === 'spar' ? ['She is going to ask you if you are heavy. She asked me. I said NO.', 'I blew it out in ONE.'] : ['I have my own lamp now. It is for reading.', 'If you ever get stuck, sing. It does not matter what.', 'I am helping with the lamps. I know what it is like from the other side.', 'We could all hear you, you know. You breathe like a WALRUS.']);
    }
    if (e.who === 'gunnar') return says(e, s === 'done' ? ['I have been told not to go out in a boat again until Tuesday.', 'She is a good boat. She sat still for nine days. How many boats can do that?', 'I still dream about the candles. They were not bad. They wanted salt.'] : ['I went out for an hour. I said so on the doorstep.', 'It is a strange thing to look at. They have given me a very good place, though.']);
    if (e.who === 'maud') return says(e, s === 'done' ? ['I said she would come. I said it on Thursday. I have said that I said it every day since.', 'He wanted to walk home over the ice. I sat on him. Three days I sat on him.', 'It was tidy when we went out. I want that understood.'] : ['There is nothing the matter with that lamp. It is only that I am standing HERE.', 'I said she would come. I said it on Thursday.']);
    if (e.who === 'hedda') return says(e, s === 'done' ? ['We count to TEN now. I have asked for eleven. It is going before the elder.', 'She has asked for the job, when I am done with it. She is seven. I have promised to be slow.', 'Forty-one. It is a good number. I should like to keep it.'] : ['I count to ten. I have always counted to ten. I must have counted the Thursday twice.', 'I did it myself. I trimmed them, and I wrote the names, and I went home and slept WELL.']);
    if (e !== m) return;
    if (s === 'new' || s === 'met')
      return chat(
        [
          [ODA, 'You. Are you heavy?', 'I beg your pardon?', 'Heavy enough'],
          [ODA, 'It is a plain question. There is a boat out there.', 'Where?'],
        ],
        outThere,
      );
    if (s === 'feat')
      return UI.talk({
        n: ODA.n, t: ODA.t2, look: ODA.look,
        s: `When she lifts, haul. When she drops, let go. You cannot pull a boat downhill out of the sea. It has been tried. That is how we got the short pier.${G.flags.mercy ? ' She has come a good way already. I have made her fast where she is.' : ''}`,
        o: [{ ic: K, t: 'Take the chain', f: () => take() }, { t: 'Not yet' }],
      });
    if (s === 'tree') return says(m, ['Not me. Talk to HER. She has found her lamp.', 'I pull things out. The rest of it I leave to other people.']);
    if (s === 'spar')
      return chat(
        [
          [ODA, 'You let go in the right places.', 'And in the other places?'],
          [ODA, 'There you held on. Most people have only the one of those. They pull until it breaks, or they stand there and say that it is a pity.', 'And you?'],
          [ODA, 'I have never had anything on the other end of this that was not a boat. I should like to know what it is like when it pulls BACK.', 'Is that an invitation?'],
          [ODA, 'It is a plain question. Are you heavy?', 'Let us find out', 'Not today'],
        ],
        j => !j && dance(),
      );
    const best = G.flags.haul | 0,
      k = out();
    UI.talk({
      n: ODA.n, t: 'There is always something out there', look: ODA.look,
      s: pick([
        `It goes on freezing, and things go on getting stuck in it. Today it is ${KEPT[k][0].toLowerCase()}. I do not ask.`,
        `They have given me a key to the town. It is the size of a key. I had expected something heavier. There is ${KEPT[k][0].toLowerCase()} out there, if you have a moment.`,
        `The little one comes down after breakfast and asks if anybody needs pulling. I say: only ${KEPT[k][0].toLowerCase()}. She says: are you SURE.`,
      ]),
      o: [
        { ic: 'ahaul', t: best ? `Bring it in (best: ${best} seconds)` : 'Bring it in', f: () => take(1) },
        { ic: 'fists', t: 'Spar, chains out', f: () => dance(1) },
        { ic: 'eye', t: 'Any advice?', f: () => advice(e, K, 'liv') },
        ...LAST.offer(e, K),
        { t: 'Goodbye' },
      ],
    });
  }

  SCHOOL.add(K, {
    isl: 'hollowpine',
    n: 'The Tenth Day',
    d: 'On Hollowpine they give the sea nine days, and then they light a lamp. A woman at the edge of the ice says that somebody has miscounted.',
    r: { xp: 1400, coin: 480 },
    steps: [['met', 'Find the woman with the chain, on the ice at Hollowpine'], ['feat', 'Help Oda pull the Small Mercy out of the ice'], ['tree', 'Go to the lamp tree with the Otterys', 1, 'lamps'], ['spar', 'Find out what Oda Bitt can do with the other end of a chain', 1, 'lamps']],
    hint: 'Chain, is it? There is a woman on Hollowpine who pulls things out of the sea with one. Boats, mostly. She will ask you if you are heavy. Do not be hurt.',
    rumour: 'There is a woman on Hollowpine who stands at the edge of the ice with forty feet of chain and looks at the sea as if it owed her something. They say that it does.',
    shun: ['Not on the ICE. She is out there.', 'Leave it. She pulled me out, once.', 'I am not going within forty feet of that.'],
    tips: [
      ['It is at the very end that it hurts. The first few feet of a chain never did anything to anybody.', 'It is the same with Uncle Birger’s stories.'],
      ['Begin before they arrive. It takes its time coming round, and it is a pity to waste it on a place where nobody is.', 'I ALWAYS begin early.'],
      ['Somebody on your toes? Get off your toes. Give yourself room first, and swing after that.', 'Or bite. You can also bite.'],
      ['Put the anchor down and stay beside it. Then it is they who have to come to you, and the chain has them by the ankles.', 'That is how she got the PIANO.'],
    ],
    /** A shelf of ice on the north side of the harbour, and open water in front of it, whatever coast that voyage was given. */
    sow(z, id) {
      const t = z.info[id].spots.town,
        num = ISL.indexOf(id) + 1,
        OPEN = new Set([T.DEEP, T.SHAL, T.SAND, T.GND, T.ROCK, T.ICE]),
        [cx, cy, rx, ry] = SHELF,
        on = [],
        at = (x, y) => ((t.y + y) >> 4) * z.w + ((t.x + x) >> 4);
      for (let y = cy - ry - 24; y < cy + ry + 24; y += 16)
        for (let x = -600; x < cx + rx + 24; x += 16) {
          const k = at(x, y),
            X = (((t.x + x) >> 4) << 4) + 8 - t.x,
            Y = (((t.y + y) >> 4) << 4) + 8 - t.y,
            d = (Math.abs((X - cx) / rx) ** 3 + Math.abs((Y - cy) / ry) ** 3) ** (1 / 3) + (hash2(X >> 4, Y >> 4) - 0.5) * 0.1;
          if (!OPEN.has(z.t[k])) continue;
          if (d < 1) {
            z.t[k] = T.GND;
            z.is[k] = num;
            on.push(k);
          } else if (X < cx - rx + 2 && Y > -180 && z.t[k] > T.SHAL) z.t[k] = T.SHAL; // the way in for her
        }
      // where it meets the water it is bare, and as slippery as it looks
      for (const k of on) if ([k - 1, k - z.w, k + z.w].some(q => z.t[q] <= T.SHAL)) z.t[k] = T.ICE;
      propsIn(z, t.x - 640, t.y + cy - ry - 26, t.x + cx + rx + 8, t.y + cy + ry + 6, p => {
        if (!p.act && (p.k === 'tree' || p.k === 'brush' || p.k === 'rock' || p.k === 'bones')) p.gone = true;
      });
      put(z, id, 'icebitt', t.x + BITT[0], t.y + BITT[1], { act: 'school' });
      put(z, id, 'campfire', t.x - 256, t.y - 110);
      put(z, id, 'crates', t.x - 238, t.y - 122);
      put(z, id, 'fishbox', t.x - 107, t.y - 5, { gone: true });
      put(z, id, 'keptice', t.x + STAND[0], t.y + STAND[1], { act: 'school', gone: true });
      for (const [x, y] of [[START, LINE], [START + PART, LINE], [START + 2 * PART, LINE], [SHORE, LINE], BERTH]) put(z, id, 'mercyhull', t.x + x - 55, t.y + y + 2, { act: 'school', gone: true });
      z.sol.clear();
      z.nav = null;
      z.info[id].spots.school = { x: t.x - 322, y: t.y - 104, bx: t.x + CAP, by: t.y + LINE };
      z.info[id].spots.lamps = { x: t.x + 4, y: t.y + 44 };
    },
    cast: gather,
    wants: e => e.who === (stage(K) === 'tree' ? 'liv' : 'oda'),
    prop: ['icebitt', 'mercyhull', 'keptice'],
    label: q => (q.k === 'icebitt' ? 'Look at the chain' : q.k === 'keptice' ? 'Look into the ice' : 'Knock on the hull'),
    use(q) {
      const s = stage(K);
      if (q.k === 'keptice') {
        const k = KEPT[kept()];
        return k && UI.talk({ n: k[0], t: 'In a block of ice', s: k[1], o: [{ t: 'Step back' }] });
      }
      if (q.k === 'mercyhull') {
        Snd.play('thunk');
        return UI.talk({
          n: 'The Small Mercy',
          s: s === 'done' ? 'She is laid up until the spring. There is a list of things to be mended, nailed to the door, in two hands that do not agree about the order.' : s === 'tree' || s === 'spar' ? 'There is nobody at home. They have left the stove on, and a note for each other about it.' : 'Somebody inside knocks back. Then there is a short argument about whose turn it was to answer.',
          o: [{ t: 'Step back' }],
        });
      }
      UI.talk({
        n: 'The bitt',
        s: s === 'done' ? 'Two oak posts, let into the ice, and forty feet of chain with the frost knocked off it. Somebody has carved a small L into the beam, quite low down.' : 'Two oak posts, let into the ice when it was thinner, and forty feet of chain. One end is made fast here. The other goes out over the edge, and into the bow of a boat.',
        o: [{ t: 'Step back' }],
      });
    },
    talk,
  });

  /** The three that were lit too early, hung on the tree by js/towns.js: his, hers, and the small one. Out they go, and there they stay. */
  function lamps(g, x, y, now) {
    if (!G || !G.quests) return;
    LAMPS.forEach(([a, up, z], i) => lamp(g, x + a, y - up, z, lit(i), now, i));
  }

  /* Two feet on the ice and a long way to lean; and then everything that is not hauling. */
  Object.assign(ANIM, {
    /* hand over hand, one to each beat: reach along it, and then sit down on nothing */
    icHaul: { d: 1.3, loop: 1, k: [
      [0, { r: [0.8, 0, -2.4], t: [-6, 0, -14], h: [6, 4], R: [-4, -14, 0.98], L: [30, -34, 0.6], a: [5, 1.9, 0, 0], b: [0.4, -2, 0, 0], ex: 2 }],
      [0.13, { r: [-1.2, 0, -3], t: [-18, 0, -4], h: [2, -4], R: [4, -20, 0.74], L: [32, -30, 0.7], a: [5, 1.9, 0, 0], b: [0.4, -2, 0, 0], ex: 1 }, 2],
      [0.34, { r: [-3, 0, -3.5], t: [-27, 0, 8], h: [-4, -12], R: [12, -30, 0.48], L: [22, -24, 0.86], a: [5, 1.9, 0, 0], b: [0.4, -2, 0, 0], ex: 1 }],
      [0.5, { r: [0.6, 0, -2.6], t: [-8, 0, 16], h: [-6, 4], R: [12, -34, 0.56], L: [18, -14, 0.98], a: [5, 1.9, 0, 0], b: [0.4, -2, 0, 0], ex: 2 }, 1],
      [0.63, { r: [-1.3, 0, -3.1], t: [-19, 0, 4], h: [-2, -4], R: [2, -30, 0.68], L: [22, -20, 0.74], a: [5, 1.9, 0, 0], b: [0.4, -2, 0, 0], ex: 1 }, 2],
      [0.84, { r: [-3.1, 0, -3.6], t: [-28, 0, -8], h: [4, -12], R: [-4, -20, 0.84], L: [32, -30, 0.5], a: [5, 1.9, 0, 0], b: [0.4, -2, 0, 0], ex: 1 }],
      [1, { r: [0.8, 0, -2.4], t: [-6, 0, -14], h: [6, 4], R: [-4, -14, 0.98], L: [30, -34, 0.6], a: [5, 1.9, 0, 0], b: [0.4, -2, 0, 0], ex: 2 }, 1],
    ] },
    /* it goes slack, and there is time to breathe */
    icEase: { d: 1.5, loop: 1, k: [
      [0, { r: [0.4, 0, -0.9], t: [10, 0, -3], h: [2, 6], R: [8, -50, 0.8], L: [26, -48, 0.76], a: [3.8, 2, 0, 0], b: [-1.6, -2.1, 0, 0] }],
      [0.45, { r: [0.4, 0, -0.4], t: [5, 0, -3], h: [2, -4], R: [8, -47, 0.78], L: [26, -45, 0.74], a: [3.8, 2, 0, 0], b: [-1.6, -2.1, 0, 0], ex: 1 }],
      [1, { r: [0.4, 0, -0.9], t: [10, 0, -3], h: [2, 6], R: [8, -50, 0.8], L: [26, -48, 0.76], a: [3.8, 2, 0, 0], b: [-1.6, -2.1, 0, 0] }],
    ] },
    /* one person on it, who is not going to let go, and is not going to win either */
    icHold: { d: 0.62, loop: 1, k: [
      [0, { r: [-3, 0, -3.6], t: [-26, 0, -4], h: [0, -8], R: [2, -20, 0.7], L: [26, -24, 0.66], a: [5, 2, 0, 0], b: [1, -2, 0, 0], ex: 2 }],
      [0.35, { r: [-2.5, 0, -3.3], t: [-24, 0, -6], h: [3, -6], R: [0, -19, 0.76], L: [25, -23, 0.72], a: [5, 2, 0, 0], b: [1, -2, 0, 0], ex: 2 }],
      [0.6, { r: [-3.1, 0, -3.8], t: [-28, 0, -2], h: [-3, -10], R: [3, -21, 0.66], L: [27, -24, 0.62], a: [5, 2, 0, 0], b: [1, -2, 0, 0], ex: 1 }],
      [1, { r: [-3, 0, -3.6], t: [-26, 0, -4], h: [0, -8], R: [2, -20, 0.7], L: [26, -24, 0.66], a: [5, 2, 0, 0], b: [1, -2, 0, 0], ex: 2 }],
    ] },
    /* held on to too long: the arms go first, and the feet after them */
    icSlip: { d: 0.7, k: [
      [0, { r: [-1.6, 0, -3], t: [-18, 0, 0], h: [0, 0], R: [4, -20, 0.7], L: [24, -24, 0.66], a: [5, 1.9, 0, 0], b: [0.4, -2, 0, 0], ex: 2 }],
      [0.2, { r: [3.6, 0, -2.2], t: [32, 0, -8], h: [0, -22], R: [0, 6, 1], L: [12, 0, 1], a: [4.4, 2, 0, 0], b: [-5.2, -2, 0, 40], ex: 1 }, 2],
      [0.42, { r: [2.4, 0, -4.2], t: [38, 0, 6], h: [0, -14], R: [2, -8, 0.98], L: [14, -12, 0.98], a: [6.6, 2.2, 0, -18], b: [-3.4, -2.2, 0, 30], ex: 2 }],
      [0.66, { r: [0.6, 0, -3.6], t: [22, 0, 0], h: [0, 0], R: [6, -30, 0.8], L: [22, -32, 0.78], a: [4.4, 2.1, 0, 0], b: [-2.6, -2.1, 0, 10], ex: 2 }],
      [1, { r: [0.4, 0, -1], t: [10, 0, -3], h: [2, 4], R: [8, -50, 0.8], L: [26, -48, 0.76], a: [3.8, 2, 0, 0], b: [-1.6, -2.1, 0, 0] }],
    ] },
    /* and then there is nothing on the end of it any more */
    icSeat: { d: 1.7, k: [
      [0, { r: [-3, 0, -3.5], t: [-27, 0, 8], h: [-4, -10], R: [10, -28, 0.5], L: [24, -24, 0.7], a: [5, 1.9, 0, 0], b: [0.4, -2, 0, 0], ex: 1 }],
      [0.1, { r: [-4.6, 0, -5.4], t: [-34, 0, 4], h: [0, 18], R: [46, 44, 0.9], L: [-46, 50, 0.9], a: [4.6, 2.4, 5, -30], b: [4.2, -2.4, 6.4, -30], ex: 1 }, 2],
      [0.19, { r: [-5.6, 0, -10.6], t: [-20, 0, 0], h: [0, 22], R: [78, -8, 0.96], L: [-78, -4, 0.96], a: [5.4, 2.8, 3.4, -34], b: [5.2, -2.8, 4.6, -34], ex: 2 }, 2],
      [0.27, { r: [-5.6, 0, -9.7], t: [-13, 0, 0], h: [0, 10], R: [98, -40, 0.96], L: [-98, -40, 0.96], a: [5.8, 2.8, 1.6, -34], b: [5.6, -2.8, 1.4, -34], ex: 2 }],
      [0.36, { r: [-5.6, 0, -10.6], t: [-17, 0, 0], h: [0, 6], R: [112, -52, 0.98], L: [-112, -52, 0.98], a: [5.8, 3, 0.2, -36], b: [5.6, -3, 0.2, -36], ex: 3 }],
      [0.6, { r: [-5.6, 0, -10.6], t: [-14, 0, 0], h: [0, -4], R: [112, -54, 0.98], L: [-112, -54, 0.98], a: [5.8, 3, 0.2, -36], b: [5.6, -3, 0.2, -36] }],
      [1, { r: [-5.6, 0, -10.6], t: [-15, 0, 0], h: [0, -10], R: [112, -53, 0.98], L: [-112, -53, 0.98], a: [5.8, 3, 0.2, -36], b: [5.6, -3, 0.2, -36] }],
    ] },
    icUp: { d: 1.2, k: [
      [0, { r: [-5.6, 0, -10.6], t: [-15, 0, 0], h: [0, -10], R: [112, -53, 0.98], L: [-112, -53, 0.98], a: [5.8, 3, 0.2, -36], b: [5.6, -3, 0.2, -36] }],
      [0.26, { r: [-4.2, 0, -9.6], t: [18, 6, 24], h: [0, 0], R: [96, -62, 0.98], L: [-30, -44, 0.8], a: [1.6, 2.6, 0, 0], b: [2.6, -2.8, 0, 0], ex: 3 }],
      [0.5, { r: [-1.4, 0, -6.4], t: [44, 0, 12], h: [0, -8], R: [40, -70, 0.94], L: [-8, -56, 0.72], a: [1, 2.4, 0, 0], b: [0.6, -2.6, 0, 20], ex: 2 }],
      [0.76, { r: [0, 0, -1], t: [18, 0, 0], h: [0, -4], R: [40, -64, 0.8], L: [-40, -64, 0.8], a: [0.6, 2.2, 0, 0], b: [0, -2.2, 0, 0] }],
      [1, { r: [0, 0, 0.5], t: [2, 0, 0], h: [0, 0], R: [60, -74, 0.94], L: [-60, -74, 0.94], a: [0, 2.2, 0, 0], b: [0, -2.2, 0, 0] }],
    ] },
    /* arms folded over a coat, a look at the sea, and now and then a foot to see if it is still there */
    icWatch: { d: 5.2, loop: 1, k: [
      [0, { r: [0, 0, 0.2], t: [0, 0, 0], h: [0, 0], R: [-24, -20, 0.5], L: [24, -30, 0.5], a: [0.6, 2.6, 0, 0], b: [-0.6, -2.6, 0, 0] }],
      [0.18, { r: [0, 0, 0.4], t: [-2, 0, 0], h: [16, -2], R: [-24, -18, 0.5], L: [24, -28, 0.5], a: [0.6, 2.6, 0, 0], b: [-0.6, -2.6, 0, 0] }],
      [0.4, { r: [0, 0, 0.2], t: [0, 0, 0], h: [18, 0], R: [-24, -20, 0.5], L: [24, -30, 0.5], a: [0.6, 2.6, 0, 0], b: [-0.6, -2.6, 0, 0] }],
      [0.5, { r: [0, -1.2, 0.1], t: [1, -3, 0], h: [-6, 2], R: [-24, -20, 0.5], L: [24, -30, 0.5], a: [2, 2.6, 2.6, 0], b: [-0.6, -2.4, 0, 0] }, 1],
      [0.54, { r: [0, -0.8, -0.3], t: [3, 0, 0], h: [-6, 6], R: [-24, -20, 0.5], L: [24, -30, 0.5], a: [0.8, 2.6, 0, 0], b: [-0.6, -2.5, 0, 0] }, 2],
      [0.62, { r: [0, -1.2, 0.1], t: [1, -3, 0], h: [-6, 2], R: [-24, -20, 0.5], L: [24, -30, 0.5], a: [2, 2.6, 2.6, 0], b: [-0.6, -2.4, 0, 0] }, 1],
      [0.66, { r: [0, -0.8, -0.3], t: [3, 0, 0], h: [-6, 6], R: [-24, -20, 0.5], L: [24, -30, 0.5], a: [0.8, 2.6, 0, 0], b: [-0.6, -2.5, 0, 0], ex: 3 }, 2],
      [0.76, { r: [0, 0, 0.2], t: [0, 0, 0], h: [0, 0], R: [-24, -20, 0.5], L: [24, -30, 0.5], a: [0.6, 2.6, 0, 0], b: [-0.6, -2.6, 0, 0] }],
      [1, { r: [0, 0, 0.2], t: [0, 0, 0], h: [0, 0], R: [-24, -20, 0.5], L: [24, -30, 0.5], a: [0.6, 2.6, 0, 0], b: [-0.6, -2.6, 0, 0] }],
    ] },
    /* that way: no, further */
    icPointFar: { d: 2.4, loop: 1, k: [
      [0, { r: [0.4, 0, 0.2], t: [4, 0, -12], h: [6, 0], R: [4, 2, 1], L: [-30, -56, 0.6], a: [2.2, 2.2, 0, 0], b: [-1.6, -2.2, 0, 0] }],
      [0.5, { r: [0.6, 0, 0.3], t: [6, 0, -14], h: [6, -4], R: [2, 6, 1], L: [-30, -56, 0.6], a: [2.2, 2.2, 0, 0], b: [-1.6, -2.2, 0, 10], ex: 1 }],
      [1, { r: [0.4, 0, 0.2], t: [4, 0, -12], h: [6, 0], R: [4, 2, 1], L: [-30, -56, 0.6], a: [2.2, 2.2, 0, 0], b: [-1.6, -2.2, 0, 0] }],
    ] },
    /* up there: on tiptoe, and still not near enough */
    icPoint: { d: 1.6, loop: 1, k: [
      [0, { r: [0, 0, 0.2], t: [-6, 0, -8], h: [0, -24], R: [14, 40, 1], L: [-60, -64, 0.8], a: [0.4, 2, 0, 0], b: [-0.4, -2, 0, 0] }],
      [0.3, { r: [0.4, 0, 1.8], t: [-8, 0, -14], h: [0, -26], R: [12, 50, 1], L: [-66, -50, 0.8], a: [0.4, 2, 0, 52], b: [-0.4, -2, 0, 52], ex: 1 }, 1],
      [0.5, { r: [0.4, 0, 1.7], t: [-8, 0, -12], h: [0, -26], R: [16, 52, 1], L: [-66, -52, 0.8], a: [0.4, 2, 0, 50], b: [-0.4, -2, 0, 50], ex: 4 }],
      [0.7, { r: [0, 0, -0.2], t: [-4, 0, -6], h: [0, -22], R: [16, 38, 1], L: [-60, -62, 0.8], a: [0.4, 2, 0, 0], b: [-0.4, -2, 0, 0] }],
      [1, { r: [0, 0, 0.2], t: [-6, 0, -8], h: [0, -24], R: [14, 40, 1], L: [-60, -64, 0.8], a: [0.4, 2, 0, 0], b: [-0.4, -2, 0, 0] }],
    ] },
    /* breath into both of them, then rubbed together, then under the arms with them */
    icHands: { d: 4, loop: 1, k: [
      [0, { r: [0, 0, 0], t: [8, 0, 0], h: [0, 16], R: [-16, 16, 0.42], L: [16, 16, 0.42], ex: 1 }],
      [0.14, { r: [0, 0, -0.3], t: [12, 0, 0], h: [0, 20], R: [-16, 18, 0.4], L: [16, 18, 0.4], ex: 1 }],
      [0.24, { r: [0, 0, 0.1], t: [6, 0, 0], h: [0, 8], R: [-10, -14, 0.56], L: [10, -20, 0.52] }],
      [0.31, { r: [0, 0, 0.1], t: [6, 0, 5], h: [0, 8], R: [-10, -14, 0.46], L: [10, -20, 0.62] }],
      [0.38, { r: [0, 0, 0.1], t: [6, 0, -5], h: [0, 8], R: [-10, -14, 0.62], L: [10, -20, 0.46] }],
      [0.45, { r: [0, 0, 0.1], t: [6, 0, 5], h: [0, 6], R: [-10, -14, 0.46], L: [10, -20, 0.62] }],
      [0.52, { r: [0, 0, 0.1], t: [6, 0, -5], h: [0, 4], R: [-10, -14, 0.62], L: [10, -20, 0.46] }],
      [0.62, { r: [0, 0, 0.3], t: [2, 0, 0], h: [10, -4], R: [-26, -20, 0.48], L: [26, -26, 0.48] }],
      [0.88, { r: [0, 0, 0.1], t: [4, 0, 0], h: [-8, 0], R: [-26, -20, 0.48], L: [26, -26, 0.48] }],
      [1, { r: [0, 0, 0], t: [8, 0, 0], h: [0, 16], R: [-16, 16, 0.42], L: [16, 16, 0.42], ex: 1 }],
    ] },
    /* out of the hatch as far as the chin, both hands on the edge of it */
    icPeek: { d: 3.4, loop: 1, k: [
      [0, { r: [0, 0, 0], t: [10, 0, 0], h: [0, -8], R: [24, -14, 0.72], L: [-24, -14, 0.72] }],
      [0.2, { r: [0, 0, 0.6], t: [12, 0, -4], h: [-34, -10], R: [24, -16, 0.72], L: [-24, -16, 0.72] }],
      [0.42, { r: [0, 0, 0.6], t: [12, 0, -4], h: [-36, -8], R: [24, -16, 0.72], L: [-24, -16, 0.72], ex: 1 }],
      [0.6, { r: [0, 0, 0.8], t: [12, 0, 4], h: [30, -10], R: [24, -16, 0.72], L: [-24, -16, 0.72] }],
      [0.82, { r: [0, 0, 0.8], t: [12, 0, 4], h: [32, -8], R: [24, -16, 0.72], L: [-24, -16, 0.72], ex: 1 }],
      [1, { r: [0, 0, 0], t: [10, 0, 0], h: [0, -8], R: [24, -14, 0.72], L: [-24, -14, 0.72] }],
    ] },
    /* both arms, as if there were anybody who had not seen them */
    icWave: { d: 0.9, loop: 1, k: [
      [0, { r: [0, 0, 0.2], t: [-4, 0, 4], h: [0, -8], R: [66, 62, 0.98], L: [-66, 62, 0.98], a: [0.4, 2.2, 0, 0], b: [-0.4, -2.2, 0, 0], ex: 1 }],
      [0.28, { r: [0, 0, 1.2], t: [-5, 4, -4], h: [0, -8], R: [96, 40, 1], L: [-60, 80, 0.98], a: [0.4, 2.2, 0, 34], b: [-0.4, -2.2, 0, 34], ex: 1 }],
      [0.5, { r: [0, 0, 0], t: [-3, 0, 0], h: [0, -6], R: [66, 64, 0.98], L: [-66, 64, 0.98], a: [0.4, 2.2, 0, 0], b: [-0.4, -2.2, 0, 0], ex: 4 }],
      [0.78, { r: [0, 0, 1.2], t: [-5, -4, 4], h: [0, -8], R: [60, 80, 0.98], L: [-96, 40, 1], a: [0.4, 2.2, 0, 34], b: [-0.4, -2.2, 0, 34], ex: 1 }],
      [1, { r: [0, 0, 0.2], t: [-4, 0, 4], h: [0, -8], R: [66, 62, 0.98], L: [-66, 62, 0.98], a: [0.4, 2.2, 0, 0], b: [-0.4, -2.2, 0, 0], ex: 1 }],
    ] },
    /* arms out, just in case */
    icReach: { d: 1.4, loop: 1, k: [
      [0, { r: [0, 0, -1.4], t: [6, 0, 0], h: [0, -14], R: [26, 16, 0.94], L: [-26, 16, 0.94], a: [1.2, 2.6, 0, 0], b: [-0.8, -2.6, 0, 0] }],
      [0.5, { r: [0.4, 0, -2.2], t: [8, 0, 0], h: [0, -16], R: [30, 22, 0.98], L: [-30, 22, 0.98], a: [1.2, 2.6, 0, 0], b: [-0.8, -2.6, 0, 0], ex: 2 }],
      [1, { r: [0, 0, -1.4], t: [6, 0, 0], h: [0, -14], R: [26, 16, 0.94], L: [-26, 16, 0.94], a: [1.2, 2.6, 0, 0], b: [-0.8, -2.6, 0, 0] }],
    ] },
    /* all the way round, which with that coat is not quite far enough */
    icHug: { d: 3, loop: 1, k: [
      [0, { r: [1.2, 0, -0.3], t: [12, 0, 0], h: [34, 6], R: [-16, 6, 0.86], L: [16, -4, 0.86], a: [0.6, 2, 0, 0], b: [-1.4, -2, 0, 20], ex: 3 }],
      [0.5, { r: [1.4, 0, -0.5], t: [14, 3, 0], h: [36, 10], R: [-18, 4, 0.82], L: [18, -6, 0.82], a: [0.6, 2, 0, 0], b: [-1.4, -2, 0, 20], ex: 3 }],
      [1, { r: [1.2, 0, -0.3], t: [12, 0, 0], h: [34, 6], R: [-16, 6, 0.86], L: [16, -4, 0.86], a: [0.6, 2, 0, 0], b: [-1.4, -2, 0, 20], ex: 3 }],
    ] },
    /* what one does about it: stand quite still, and presently one hand goes up and down, twice */
    icPost: { d: 3.6, loop: 1, k: [
      [0, { r: [-0.4, 0, 0.5], t: [-6, 0, 0], h: [-16, -10], R: [70, -44, 0.9], L: [-70, -44, 0.9], a: [0, 2.2, 0, 0], b: [0, -2.2, 0, 0] }],
      [0.4, { r: [-0.4, 0, 0.6], t: [-7, 0, 0], h: [-18, -12], R: [68, -40, 0.9], L: [-68, -42, 0.9], a: [0, 2.2, 0, 0], b: [0, -2.2, 0, 0], ex: 3 }],
      [0.54, { r: [-0.3, 0, 0.5], t: [-5, 0, 4], h: [-14, -8], R: [70, -44, 0.9], L: [-30, 2, 0.6], a: [0, 2.2, 0, 0], b: [0, -2.2, 0, 0] }],
      [0.6, { r: [-0.3, 0, 0.4], t: [-5, 0, 6], h: [-14, -8], R: [70, -44, 0.9], L: [-14, -6, 0.5], a: [0, 2.2, 0, 0], b: [0, -2.2, 0, 0] }],
      [0.67, { r: [-0.3, 0, 0.5], t: [-5, 0, 4], h: [-14, -8], R: [70, -44, 0.9], L: [-30, 2, 0.6], a: [0, 2.2, 0, 0], b: [0, -2.2, 0, 0] }],
      [0.73, { r: [-0.3, 0, 0.4], t: [-5, 0, 6], h: [-14, -8], R: [70, -44, 0.9], L: [-14, -6, 0.5], a: [0, 2.2, 0, 0], b: [0, -2.2, 0, 0], ex: 3 }],
      [1, { r: [-0.4, 0, 0.5], t: [-6, 0, 0], h: [-16, -10], R: [70, -44, 0.9], L: [-70, -44, 0.9], a: [0, 2.2, 0, 0], b: [0, -2.2, 0, 0] }],
    ] },
    /* there is nothing to be done with the hands */
    icWring: { d: 3.2, loop: 1, k: [
      [0, { r: [0, 0, 0.1], t: [7, 0, 0], h: [0, 12], R: [-12, -34, 0.52], L: [14, -38, 0.54] }],
      [0.2, { r: [0, 0, 0], t: [8, 0, 3], h: [4, 14], R: [-6, -30, 0.56], L: [20, -42, 0.5] }],
      [0.42, { r: [0, 0, 0.1], t: [7, 0, -3], h: [-4, 12], R: [-18, -40, 0.5], L: [8, -32, 0.57], ex: 3 }],
      [0.6, { r: [0, 0, 0.2], t: [3, 0, 0], h: [0, -14], R: [-10, -36, 0.54], L: [12, -38, 0.54] }],
      [0.8, { r: [0, 0, 0.2], t: [3, 0, 0], h: [2, -16], R: [-8, -34, 0.54], L: [14, -40, 0.54] }],
      [1, { r: [0, 0, 0.1], t: [7, 0, 0], h: [0, 12], R: [-12, -34, 0.52], L: [14, -38, 0.54] }],
    ] },
    /* the long pole up to the lamp, and the little brass hat on the end of it over the flame */
    icSnuff: { d: 2.6, k: [
      [0, { r: [0, 0, 0.3], t: [2, 0, 0], h: [0, -6], R: [30, -40, 0.7], W: [6, 80], L: [-6, -24, 0.6] }],
      [0.22, { r: [0.4, 0, 0.9], t: [-7, 0, -8], h: [0, -30], R: [14, 28, 0.76], W: [4, 72], L: [6, 2, 0.66], a: [0.8, 2.2, 0, 20], b: [-1, -2.2, 0, 26] }],
      [0.36, { r: [0.8, 0, 1.3], t: [-8, 0, -10], h: [0, -34], R: [12, 42, 0.86], W: [2, 70], L: [6, 14, 0.74], a: [0.8, 2.2, 0, 34], b: [-1, -2.2, 0, 40], ex: 3 }],
      [0.44, { r: [0.8, 0, 0.9], t: [-7, 0, -10], h: [0, -32], R: [12, 36, 0.8], W: [2, 68], L: [6, 10, 0.7], a: [0.8, 2.2, 0, 26], b: [-1, -2.2, 0, 32] }, 2],
      [0.66, { r: [0.8, 0, 0.9], t: [-7, 0, -10], h: [0, -32], R: [12, 36, 0.8], W: [2, 68], L: [6, 10, 0.7], a: [0.8, 2.2, 0, 26], b: [-1, -2.2, 0, 32] }],
      [1, { r: [0, 0, 0.3], t: [4, 0, 0], h: [0, 10], R: [30, -40, 0.7], W: [6, 80], L: [-6, -24, 0.6] }],
    ] },
    /* in, and in, and then out */
    icBlow: { d: 1.7, k: [
      [0, { r: [0, 0, 0.3], t: [2, 0, 0], h: [0, -4], R: [24, -20, 0.7], L: [-24, -20, 0.7] }],
      [0.34, { r: [-1, 0, 0.8], t: [-12, 0, 0], h: [0, -14], R: [10, 8, 0.64], L: [-10, 8, 0.64], ex: 1 }],
      [0.5, { r: [1.2, 0, 0], t: [16, 0, 0], h: [0, -14], R: [8, 14, 0.7], L: [-8, 14, 0.7], ex: 3 }, 2],
      [0.74, { r: [1.4, 0, -0.1], t: [18, 0, 0], h: [0, -14], R: [8, 14, 0.7], L: [-8, 14, 0.7], ex: 3 }],
      [1, { r: [0, 0, 0.3], t: [3, 0, 0], h: [0, 0], R: [40, -50, 0.8], L: [-40, -50, 0.8] }],
    ] },
    /* under the arms, and up: she is heavier than she looks, but then so is a lamp */
    icLift: { d: 0.78, k: [
      [0, { r: [0.8, 0, -5], t: [22, 0, 0], h: [0, 0], R: [14, -20, 0.84], L: [-14, -20, 0.84], a: [1, 2.6, 0, 0], b: [-0.8, -2.6, 0, 0] }],
      [0.24, { r: [0.8, 0, -5.4], t: [20, 0, 0], h: [0, -4], R: [14, -18, 0.86], L: [-14, -18, 0.86], a: [1, 2.6, 0, 0], b: [-0.8, -2.6, 0, 0], ex: 2 }],
      [0.7, { r: [-0.4, 0, 0.5], t: [-7, 0, 0], h: [0, -20], R: [14, 30, 0.94], L: [-14, 30, 0.94], a: [1, 2.6, 0, 0], b: [-0.8, -2.6, 0, 0] }, 1],
      [1, { r: [-0.4, 0, 0.4], t: [-6, 0, 0], h: [0, -20], R: [14, 28, 0.94], L: [-14, 28, 0.94], a: [1, 2.6, 0, 0], b: [-0.8, -2.6, 0, 0], ex: 4 }],
    ] },
    icSetDown: { d: 0.72, k: [
      [0, { r: [-0.4, 0, 0.9], t: [-6, 0, 0], h: [0, -20], R: [14, 34, 0.96], L: [-14, 34, 0.96], a: [1, 2.6, 0, 20], b: [-0.8, -2.6, 0, 20], ex: 4 }],
      [0.8, { r: [0.8, 0, -5], t: [22, 0, 0], h: [0, 4], R: [14, -20, 0.84], L: [-14, -20, 0.84], a: [1, 2.6, 0, 0], b: [-0.8, -2.6, 0, 0], ex: 4 }],
      [1, { r: [0.6, 0, -4], t: [18, 0, 0], h: [0, 4], R: [30, -40, 0.8], L: [-30, -40, 0.8], a: [1, 2.6, 0, 0], b: [-0.8, -2.6, 0, 0], ex: 4 }],
    ] },
    /* held: there is nothing to do with the legs but let them */
    icHeld: { d: 1.5, loop: 1, k: [
      [0, { r: [0, 0, 0.6], t: [2, 0, 0], h: [0, -4], R: [64, -6, 0.86], L: [-64, -6, 0.86], a: [1.8, 1.8, 0.6, 46], b: [-1.2, -1.8, 1, 60], ex: 4 }],
      [0.5, { r: [0, 0, 0.6], t: [2, 0, 0], h: [0, -6], R: [62, 0, 0.86], L: [-62, 0, 0.86], a: [-1.2, 1.8, 1, 60], b: [1.8, -1.8, 0.6, 46], ex: 4 }],
      [1, { r: [0, 0, 0.6], t: [2, 0, 0], h: [0, -4], R: [64, -6, 0.86], L: [-64, -6, 0.86], a: [1.8, 1.8, 0.6, 46], b: [-1.2, -1.8, 1, 60], ex: 4 }],
    ] },
    icPuff: { d: 2.4, k: [
      [0, { r: [0, 0, 0.6], t: [2, 0, 0], h: [0, -6], R: [62, 0, 0.86], L: [-62, 0, 0.86], a: [0.6, 1.8, 0.8, 50], b: [0.2, -1.8, 0.8, 54] }],
      [0.2, { r: [-0.4, 0, 0.8], t: [-10, 0, 0], h: [0, -12], R: [70, 10, 0.86], L: [-70, 10, 0.86], a: [1.6, 1.8, 0.8, 40], b: [1.2, -1.8, 0.9, 44], ex: 1 }],
      [0.3, { r: [0.6, 0, 0.6], t: [18, 0, 0], h: [0, -14], R: [50, -20, 0.8], L: [-50, -20, 0.8], a: [-1.6, 1.8, 1.4, 60], b: [-2, -1.8, 1.6, 64], ex: 3 }, 2],
      [0.46, { r: [0.6, 0, 0.6], t: [19, 0, 0], h: [0, -14], R: [50, -20, 0.8], L: [-50, -20, 0.8], a: [-1.6, 1.8, 1.4, 60], b: [-2, -1.8, 1.6, 64], ex: 3 }],
      [0.62, { r: [0, 0, 0.6], t: [3, 0, 0], h: [0, 0], R: [62, -4, 0.86], L: [-62, -4, 0.86], a: [0.6, 1.8, 0.8, 50], b: [0.2, -1.8, 0.8, 54] }],
      [1, { r: [0, 0, 0.6], t: [2, 0, 0], h: [0, 2], R: [62, -4, 0.86], L: [-62, -4, 0.86], a: [0.6, 1.8, 0.8, 50], b: [0.2, -1.8, 0.8, 54], ex: 4 }],
    ] },
  });

  return { lamps, ODA, GUNNAR, MAUD, LIV, HEDDA, PELT, floe, lamp };
})();
