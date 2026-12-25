/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake indoors: walls, floors and windows of each island's houses, and everything that stands inside them.
   Art pixels again, two to a world unit. Furniture joins THING, so it is drawn, lit and bumped into like anything in the street. */
'use strict';
const INDOORS = (() => {
  const { F, dim, glow, shape, wire, clad, icon, beams, SIGN } = ARCH,
    { th, oval, cyl, barrel, crate, sack, post, bush, GOODS, flagOf, R_ } = THING._;

  /* ---------- how each island lives ---------- */
  /** w wall [material, colour], l panelling, f floor [pattern, colours], t woodwork, s and s2 cloth, beam, pap a papered wall. */
  const INSIDE = {
    brinehook: { w: ['plank', '#c9dcd6'], l: '#3f7f8a', f: ['board', '#a8764a'], t: '#7a5436', s: '#2f7f80', s2: '#f3ead6', art: ['anchor', 'fish', 'net'] },
    thistledown: { w: ['plaster', '#f3e4bf'], beam: '#7a5436', l: '#a8784a', f: ['board', '#c49a60'], t: '#8a5a34', s: '#a85a3a', s2: '#f3ead6', art: ['wreath', 'leaf', 'horn'] },
    tombola: { w: ['stripe', '#d9566a'], l: '#2f8f9a', f: ['check', '#e3734f', '#f3dfb4'], t: '#a8622c', s: '#e9a13a', s2: '#c0304a', art: ['mask', 'star', 'mask'] },
    lanternfen: { w: ['reed', '#b8b08a'], l: '#6b5a42', f: ['mat', '#b8ac74', '#5a4a6a'], t: '#6b5a42', s: '#7a5fa0', s2: '#3f9a90', art: ['fish', 'net', 'lamp'] },
    cinderquay: { w: ['brick', '#8a5248'], l: '#4b4452', f: ['metal', '#5a5668'], t: '#5a4a4a', s: '#a8442c', s2: '#c9862c', art: ['gauge', 'wheel', 'gauge'] },
    orchardback: { w: ['plaster', '#f0dfb4'], l: '#9a6a3a', f: ['board', '#b8824a'], t: '#8a5a34', s: '#d9773a', s2: '#6f8a4a', art: ['wreath', 'shell', 'leaf'] },
    vireglass: { w: ['plaster', '#fbeee0'], l: '#e8b8cc', f: ['diamond', '#f3dfe6', '#a9c6e0'], t: '#c9a24a', s: '#d97aa6', s2: '#8fb8d8', art: ['glass', 'portrait', 'glass'] },
    hollowpine: { w: ['log', '#96705a'], f: ['board', '#7a5640'], t: '#6b4a33', s: '#7a2e3a', s2: '#e3ebf2', art: ['horn', 'axe', 'horn'] },
    paperwick: { w: ['plaster', '#4a6a64'], pap: 1, l: '#6b4632', f: ['parquet', '#8a5c3a'], t: '#6b4632', s: '#26315a', s2: '#c9a24a', art: ['portrait', 'map', 'portrait'] },
    kettledrum: { w: ['plaster', '#e4b87a'], l: '#b5413a', f: ['slab', '#c98a5a'], t: '#6b3a24', s: '#b5413a', s2: '#e4a23a', art: ['mask', 'drumhead', 'mask'] },
    gloamharbour: { w: ['plaster', '#6b5478'], beam: '#33264a', l: '#3a2a4a', f: ['board', '#5a4252'], t: '#4a3040', s: '#8a2f3a', s2: '#c9a24a', art: ['skull', 'map', 'wheel'] },
    toll: { w: ['stone', '#b8c8b8'], l: '#7a9088', f: ['slab', '#9ab0a4'], t: '#7d6a4a', s: '#c9a23c', s2: '#3f8f88', art: ['bell', 'sun', 'bell'] },
  };
  const of = q => INSIDE[q.v] || INSIDE.brinehook;
  const WH = 56, // the back wall, in units
    TOP = 64; // where the floor begins

  /* ---------- floors ---------- */
  function floor(g, I, x, y, w, h, r) {
    const [k, c1, c2] = I.f,
      a = rgb(c1),
      b = rgb(c2 || c1);
    if (k === 'check') {
      for (let j = 0; j < h; j += 32)
        for (let i = 0; i < w; i += 32) {
          const q = shade(((i + j) / 32) & 1 ? b : a, r.pick([-0.05, 0, 0, 0.04]));
          F(g, q, x + i, y + j, 32, 32);
          F(g, shade(q, 0.14), x + i, y + j, 32, 1);
          F(g, shade(q, -0.16), x + i, y + j + 31, 32, 1);
          F(g, shade(q, -0.1), x + i + 31, y + j, 1, 32);
        }
    } else if (k === 'diamond') {
      F(g, a, x, y, w, h);
      for (let j = -24; j < h + 24; j += 24)
        for (let i = -48; i < w + 48; i += 48) {
          const o = (j / 24) & 1 ? 24 : 0,
            q = shade(b, r.pick([-0.06, 0, 0.06]));
          shape(g, shade(q, -0.12), [x + i + o, y + j + 24, x + i + o + 24, y + j + 12, x + i + o + 48, y + j + 24, x + i + o + 24, y + j + 36]);
          shape(g, q, [x + i + o + 2, y + j + 24, x + i + o + 24, y + j + 13, x + i + o + 46, y + j + 24, x + i + o + 24, y + j + 35]);
          shape(g, shade(q, 0.2), [x + i + o + 5, y + j + 23, x + i + o + 24, y + j + 14, x + i + o + 24, y + j + 17]);
          F(g, 0xe2b866, x + i + o - 2, y + j + 22, 4, 4);
        }
    } else if (k === 'mat') {
      F(g, shade(a, -0.3), x, y, w, h);
      for (let j = 0; j < h; j += 32)
        for (let i = -32; i < w; i += 64) {
          const o = (j / 32) & 1 ? 32 : 0,
            q = shade(a, r.pick([-0.06, 0, 0.05]));
          F(g, q, x + i + o, y + j, 64, 32);
          for (let s = 3; s < 30; s += 3) F(g, shade(q, s % 2 ? -0.08 : 0.06), x + i + o, y + j + s, 64, 1);
          F(g, b, x + i + o, y + j, 64, 3);
          F(g, shade(b, 0.2), x + i + o, y + j + 1, 64, 1);
          F(g, shade(q, -0.3), x + i + o + 63, y + j, 1, 32);
        }
    } else if (k === 'parquet') {
      F(g, shade(a, -0.35), x, y, w, h);
      for (let j = -24; j < h + 24; j += 24)
        for (let i = -24; i < w + 24; i += 24)
          for (let n = 0; n < 4; n++) {
            const q = shade(a, r.pick([-0.14, -0.06, 0, 0.06, 0.1]));
            if (((i + j) / 24) & 1) (F(g, q, x + i, y + j + n * 6, 23, 5), F(g, shade(q, 0.16), x + i, y + j + n * 6, 23, 1));
            else (F(g, q, x + i + n * 6, y + j, 5, 23), F(g, shade(q, 0.12), x + i + n * 6, y + j, 1, 23));
          }
    } else if (k === 'slab') {
      F(g, shade(a, -0.36), x, y, w, h);
      for (let j = 0; j < h; j += 26)
        for (let i = (j / 26) & 1 ? -22 : 0; i < w; i += 44) {
          const q = shade(a, r.pick([-0.09, -0.03, 0, 0.05, 0.09]));
          F(g, q, x + i + 1, y + j + 1, 42, 24);
          F(g, shade(q, 0.18), x + i + 1, y + j + 1, 42, 1);
          F(g, shade(q, -0.14), x + i + 1, y + j + 24, 42, 1);
          for (let n = 0; n < 3; n++) F(g, shade(q, r.pick([-0.1, 0.08])), x + i + r.i(4, 34), y + j + r.i(4, 20), r.i(2, 7), 1);
        }
    } else clad(g, k, a, x, y, w, h);
  }

  /* ---------- pictures for the wall ---------- */
  const frame = (g, x, y, w, h, c, in_) => {
    F(g, shade(rgb(c), -0.5), x - w / 2 - 4, y - 4, w + 8, h + 8);
    F(g, c, x - w / 2 - 3, y - 3, w + 6, h + 6);
    F(g, shade(rgb(c), 0.3), x - w / 2 - 3, y - 3, w + 6, 1);
    F(g, in_, x - w / 2, y, w, h);
  };
  const HANG = {
    anchor: (g, I, y) => (wire(g, 0x3a3444, 7, 0, y + 6, 0, y + 34), wire(g, 0x8a8698, 4, 0, y + 6, 0, y + 34), wire(g, 0x3a3444, 7, -14, y + 24, -10, y + 33, 0, y + 37, 10, y + 33, 14, y + 24), wire(g, 0x8a8698, 4, -14, y + 24, -10, y + 33, 0, y + 37, 10, y + 33, 14, y + 24), wire(g, 0x6a6678, 4, -8, y + 12, 8, y + 12), oval(g, 0x8a8698, 0, y + 3, 5, 5), oval(g, 0x2a2434, 0, y + 3, 2, 2)),
    fish: (g, I, y) => {
      oval(g, 0x5a3b28, 0, y + 18, 27, 13);
      oval(g, 0x8a5a34, 0, y + 17, 25, 11);
      shape(g, 0x3f6f8a, [-20, y + 16, -8, y + 9, 8, y + 11, 13, y + 16, 21, y + 8, 19, y + 18, 22, y + 25, 13, y + 19, 6, y + 23, -8, y + 24]);
      shape(g, 0xa8d0d8, [-18, y + 18, 12, y + 18, 5, y + 22, -8, y + 23]);
      F(g, 0x1b1330, -14, y + 14, 2, 2);
    },
    net: (g, I, y) => {
      g.strokeStyle = '#cdbb8c';
      g.lineWidth = 1;
      g.beginPath();
      for (let i = -26; i < 27; i += 7) (g.moveTo(i, y), g.lineTo(i + 10, y + 30 - Math.abs(i) * 0.5), g.moveTo(i, y), g.lineTo(i - 10, y + 30 - Math.abs(i) * 0.5));
      g.stroke();
      F(g, 0x8a5a34, -30, y - 2, 60, 3);
      for (const a of [-16, 0, 15]) (oval(g, 0xd9402f, a, y + 25 - Math.abs(a) * 0.4, 4, 4), oval(g, 0xff9a7a, a - 1, y + 24 - Math.abs(a) * 0.4, 2, 2));
    },
    wreath: (g, I, y) => {
      const r = R_('wr');
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * TAU;
        F(g, r.pick([0x5a8a3a, 0x7aa84a, 0x3f6a30, 0xd9b45a]), Math.cos(a) * 14 - 2 + r.i(-2, 2), y + 17 + Math.sin(a) * 14 - 2 + r.i(-2, 2), 5, 4);
      }
      for (const a of [0.4, 2, 3.4, 5]) F(g, 0xd9402f, Math.cos(a) * 14, y + 17 + Math.sin(a) * 14, 4, 4);
      shape(g, I.s, [0, y + 30, -8, y + 40, -2, y + 38, 0, y + 33, 3, y + 38, 9, y + 40]);
    },
    leaf: (g, I, y) => (frame(g, 0, y + 2, 24, 30, 0x8a5a34, 0xf3ead6), wire(g, 0x4a6a30, 2, 0, y + 28, 0, y + 8), [[-6, 14], [6, 12], [-6, 21], [6, 20], [0, 7]].forEach(([a, b]) => oval(g, 0x7aa84a, a, y + b, 5, 3))),
    horn: (g, I, y) => {
      shape(g, 0x5a3b28, [-9, y + 14, 9, y + 14, 6, y + 32, 0, y + 37, -6, y + 32]);
      shape(g, 0x8a5a34, [-7, y + 16, 7, y + 16, 4, y + 31, 0, y + 34, -4, y + 31]);
      for (const s of [-1, 1]) (wire(g, 0x8a7a5a, 5, s * 4, y + 18, s * 14, y + 12, s * 22, y), wire(g, 0xf0e4c4, 3, s * 4, y + 18, s * 14, y + 12, s * 22, y), wire(g, 0xf0e4c4, 3, s * 14, y + 12, s * 24, y + 11), wire(g, 0xf0e4c4, 2, s * 18, y + 7, s * 28, y + 3));
    },
    mask: (g, I, y) => (shape(g, 0x3a1c22, [-15, y + 4, 15, y + 4, 12, y + 28, 0, y + 38, -12, y + 28]), shape(g, I.s, [-13, y + 6, 13, y + 6, 10, y + 27, 0, y + 35, -10, y + 27]), shape(g, I.s2, [-13, y + 6, 0, y + 6, 0, y + 35, -10, y + 27]), F(g, 0x1b1330, -9, y + 13, 6, 5), F(g, 0x1b1330, 3, y + 13, 6, 5), F(g, 0xf8f0dc, -6, y + 25, 12, 3), F(g, 0xf2c14e, -3, y + 1, 6, 5)),
    star: (g, I, y) => (frame(g, 0, y + 2, 26, 30, 0xd9a02c, 0xc0304a), VFX_star(g, 0, y + 17, 11, 0xffe08a)),
    lamp: (g, I, y) => (F(g, 0x3a3444, -1, y - 2, 2, 8), shape(g, 0x7a5fa0, [-13, y + 12, 0, y + 4, 13, y + 12]), F(g, 0xffd98a, -9, y + 12, 18, 16), F(g, 0xfffbe0, -4, y + 14, 8, 12), F(g, 0x5a4a6a, -10, y + 28, 20, 4)),
    gauge: (g, I, y) => (wire(g, 0x6a4a3a, 5, -26, y + 4, -26, y + 40, 0, y + 40), wire(g, 0xb8764a, 3, -26, y + 4, -26, y + 40, 0, y + 40), oval(g, 0x3a3444, 0, y + 20, 17, 17), oval(g, 0xc9a24a, 0, y + 20, 15, 15), oval(g, 0xf3ead6, 0, y + 20, 12, 12), wire(g, 0xd9402f, 2, 0, y + 20, 7, y + 13), F(g, 0x2a2434, -1, y + 10, 2, 3), F(g, 0x2a2434, -9, y + 19, 3, 2), F(g, 0x2a2434, 7, y + 19, 3, 2)),
    wheel: (g, I, y) => {
      for (let i = 0; i < 8; i++) wire(g, 0x5a3b28, 5, 0, y + 19, Math.cos((i / 8) * TAU) * 21, y + 19 + Math.sin((i / 8) * TAU) * 21);
      g.lineWidth = 5;
      g.strokeStyle = '#8a5a34';
      g.beginPath();
      g.ellipse(0, y + 19, 14, 14, 0, 0, TAU);
      g.stroke();
      oval(g, 0xc9a24a, 0, y + 19, 5, 5);
    },
    shell: (g, I, y) => (oval(g, 0x7a4a24, 0, y + 20, 22, 17), oval(g, 0xd9773a, 0, y + 19, 20, 15), shape(g, 0xa8522a, [-7, y + 11, 7, y + 11, 11, y + 20, 7, y + 28, -7, y + 28, -11, y + 20]), shape(g, 0xf2a45a, [-5, y + 13, 5, y + 13, 8, y + 20, 5, y + 26, -5, y + 26, -8, y + 20])),
    glass: (g, I, y) => {
      frame(g, 0, y, 26, 38, 0xe2b866, 0x9fd0e4);
      const c = [0xd97aa6, 0x8fb8d8, 0xf2c14e, 0x9ad0a4, 0xb07ad0, 0xfbeee0];
      for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) shape(g, c[(i * 2 + j * 3) % 6], [-13 + i * 9, y + j * 10, -4 + i * 9, y + j * 10, -6 + i * 9, y + 9 + j * 10, -13 + i * 9, y + 8 + j * 10]);
    },
    portrait: (g, I, y) => (frame(g, 0, y, 26, 36, 0xc9a24a, 0x3a4a44), shape(g, 0x26315a, [-11, y + 36, -6, y + 25, 6, y + 25, 11, y + 36]), oval(g, 0xe0b088, 0, y + 17, 6, 8), F(g, 0xcfd6e0, -7, y + 8, 14, 5), F(g, 0x1b1330, -3, y + 16, 2, 2), F(g, 0x1b1330, 2, y + 16, 2, 2), F(g, 0xcfd6e0, -4, y + 21, 8, 2)),
    map: (g, I, y) => (F(g, 0x5a3b28, -27, y, 54, 3), F(g, 0x5a3b28, -27, y + 33, 54, 3), F(g, 0xe8d4a0, -24, y + 3, 48, 30), oval(g, 0xa8b878, -9, y + 14, 8, 6), oval(g, 0xa8b878, 11, y + 23, 7, 5), F(g, 0xa8b878, 5, y + 8, 6, 4), wire(g, 0xb5452c, 1.5, -8, y + 15, 2, y + 20, 10, y + 22), F(g, 0xb5452c, 9, y + 20, 5, 5)),
    axe: (g, I, y) => (wire(g, 0x5a3b28, 5, -20, y + 36, 16, y + 4), wire(g, 0x9a6a3e, 3, -20, y + 36, 16, y + 4), wire(g, 0x5a3b28, 5, 20, y + 36, -16, y + 4), wire(g, 0x9a6a3e, 3, 20, y + 36, -16, y + 4), shape(g, 0xb8c4d4, [10, y + 2, 24, y, 22, y + 16, 14, y + 12]), shape(g, 0xb8c4d4, [-10, y + 2, -24, y, -22, y + 16, -14, y + 12])),
    drumhead: (g, I, y) => (oval(g, 0x6b3a24, 0, y + 19, 21, 21), oval(g, 0xf2dcae, 0, y + 19, 18, 18), oval(g, 0xb5413a, 0, y + 19, 10, 10), oval(g, 0xf2dcae, 0, y + 19, 6, 6), F(g, 0x3f6f80, -1, y + 3, 3, 8), F(g, 0x3f6f80, -1, y + 28, 3, 8)),
    skull: (g, I, y) => (F(g, 0x5a3b28, -24, y, 48, 3), F(g, 0x1f1a28, -22, y + 3, 44, 32), F(g, 0x3a3348, -22, y + 3, 2, 32), icon(g, 'skull', -10, y + 9, 2.6)),
    bell: (g, I, y) => (wire(g, 0x5a4a2a, 3, 0, y - 2, 0, y + 8), shape(g, 0x7d6327, [-5, y + 6, 5, y + 6, 9, y + 24, 14, y + 30, -14, y + 30, -9, y + 24]), shape(g, 0xe8c860, [-4, y + 8, 2, y + 8, 3, y + 24, 5, y + 28, -11, y + 28, -7, y + 23]), oval(g, 0x5a4a2a, 0, y + 32, 3, 3)),
    sun: (g, I, y) => {
      for (let i = 0; i < 12; i++) wire(g, 0xc9a23c, 3, Math.cos((i / 12) * TAU) * 11, y + 19 + Math.sin((i / 12) * TAU) * 11, Math.cos((i / 12) * TAU) * (i % 2 ? 17 : 21), y + 19 + Math.sin((i / 12) * TAU) * (i % 2 ? 17 : 21));
      oval(g, 0x7d6327, 0, y + 19, 11, 11);
      oval(g, 0xf2dc8a, 0, y + 18, 9, 9);
    },
    target: (g, I, y) => (oval(g, 0x2a2034, 0, y + 19, 19, 19), oval(g, 0xf3ead6, 0, y + 19, 17, 17), oval(g, 0xc0402c, 0, y + 19, 13, 13), oval(g, 0xf3ead6, 0, y + 19, 9, 9), oval(g, 0xc0402c, 0, y + 19, 5, 5), wire(g, 0x3a3444, 2, 3, y + 16, 12, y + 8), F(g, 0x2f8f9a, 11, y + 5, 5, 4)),
    notices: (g, I, y) => {
      F(g, 0x5a3b28, -28, y, 56, 38);
      F(g, 0xa8764a, -26, y + 2, 52, 34);
      for (const [a, b, w, h] of [[-23, 5, 15, 18], [-5, 4, 13, 13], [10, 6, 14, 20], [-6, 20, 13, 14], [-22, 25, 13, 9]]) (F(g, 0xf3ead6, a, y + b, w, h), F(g, 0xc0402c, a + w / 2 - 1, y + b, 2, 2), [4, 7, 10].forEach(q => q < h - 2 && F(g, 0xa89a88, a + 2, y + b + q, w - 5, 1)));
    },
  };
  const VFX_star = (g, x, y, r, c) => {
    const p = [];
    for (let i = 0; i < 10; i++) p.push(x + Math.sin((i / 10) * TAU) * (i % 2 ? r * 0.45 : r), y - Math.cos((i / 10) * TAU) * (i % 2 ? r * 0.45 : r));
    shape(g, c, p);
  };

  /* ---------- the shell of a room ---------- */
  /**
   * Paint the walls and floor of a room once. `o`: isl, W and D tiles of floor, door (left tile of the gap), win window middles
   * in units, wart [x, kind] pictures, stairs, arch (openings). Panes are left clear so that the sky can show through them.
   */
  function shell(z, o) {
    const I = INSIDE[o.isl] || INSIDE.brinehook,
      W = o.W * 32,
      D = o.D * 32,
      X = 32,
      Y = TOP * 2,
      H = WH * 2,
      r = RNG(strHash(o.isl + o.kind)),
      c = mkCanvas(z.w * 32, z.h * 32),
      g = c.getContext('2d'),
      t = rgb(I.t);
    g.imageSmoothingEnabled = false;
    z.panes = [];
    // the floor, darker where the walls lean over it
    g.save();
    g.beginPath();
    g.rect(X, Y, W, D);
    g.clip();
    floor(g, I, X, Y, W, D, r);
    g.restore();
    for (let i = 0; i < 10; i++) dim(g, 0.05, X, Y, W, 20 - i * 2);
    for (let i = 0; i < 6; i++) (dim(g, 0.035, X, Y, 14 - i * 2, D), dim(g, 0.045, X + W - 16 + i * 2, Y, 16 - i * 2, D));
    for (let i = 0; i < 5; i++) dim(g, 0.03, X, Y + D - 10 + i * 2, W, 10 - i * 2);
    // the back wall
    const y = Y - H;
    clad(g, I.w[0], I.w[1], X, y, W, H);
    if (I.pap)
      for (let i = 0; i < W; i += 16) {
        F(g, shade(rgb(I.w[1]), i % 32 ? -0.1 : 0.08), X + i, y, 8, H);
        for (let j = i % 32 ? 6 : 16; j < H - 30; j += 20) (F(g, shade(rgb(I.w[1]), 0.3), X + i + 3, y + j, 2, 5), F(g, shade(rgb(I.w[1]), 0.3), X + i + 1, y + j + 1, 6, 2));
      }
    if (I.beam) beams(g, X, y, W, H - 6, rgb(I.beam), r, 0);
    if (I.l) {
      clad(g, 'board', I.l, X, Y - 36, W, 36);
      F(g, shade(rgb(I.l), -0.5), X, Y - 40, W, 5);
      F(g, shade(rgb(I.l), 0.24), X, Y - 39, W, 2);
    }
    F(g, shade(t, -0.55), X, y, W, 9);
    F(g, t, X, y, W, 7);
    F(g, shade(t, 0.24), X, y + 5, W, 1);
    F(g, shade(t, -0.4), X, Y - 6, W, 6);
    F(g, shade(t, 0.1), X, Y - 6, W, 2);
    for (let i = 0; i < 6; i++) dim(g, 0.05, X, y + 7, W, 14 - i * 2);
    dim(g, 0.12, X + W - 10, y, 10, H);
    dim(g, 0.1, X, y, 5, H);
    // windows
    const fr = I.beam ? rgb(I.beam) : shade(t, 0.06);
    for (const u of o.win || []) {
      const w = 30,
        h = 40,
        a = Math.round(X + u * 2 - w / 2),
        b = y + 17,
        cl = rgb(I.s);
      F(g, shade(fr, -0.55), a - 5, b - 5, w + 10, h + 10);
      F(g, fr, a - 4, b - 4, w + 8, h + 8);
      F(g, shade(fr, 0.3), a - 4, b - 4, w + 8, 1);
      g.clearRect(a, b, w, h);
      F(g, fr, a + w / 2 - 1, b, 2, h);
      F(g, fr, a, b + 13, w, 2);
      F(g, shade(fr, -0.5), a - 8, b + h + 3, w + 16, 5);
      F(g, shade(fr, 0.24), a - 7, b + h + 3, w + 14, 2);
      // curtains, tied back
      F(g, 0xc9a24a, a - 12, b - 8, w + 24, 2);
      for (const s of [-1, 1]) {
        const e = s < 0 ? a - 9 : a + w + 9;
        shape(g, shade(cl, -0.24), [e, b - 6, e - s * 15, b - 6, e - s * 11, b + 14, e - s * 3, b + 28, e - s * 5, b + h + 6, e - s * -2, b + h + 6]);
        shape(g, cl, [e, b - 6, e - s * 12, b - 6, e - s * 8, b + 14, e - s * 2, b + 28, e, b + 26]);
        F(g, 0xf2c14e, s < 0 ? e - 2 : e - 4, b + 27, 6, 3);
      }
      z.panes.push(a / 2, b / 2, w / 2, h / 2);
    }
    for (const [u, k] of o.wart || []) {
      g.save();
      g.translate(Math.round(X + u * 2), 0);
      (HANG[k] || HANG.map)(g, I, y + 18);
      g.restore();
    }
    // side walls and the low front wall are cut away so that we can look in
    const cut = shade(t, -0.42);
    for (const a of [0, X + W]) {
      F(g, 0x120d1c, a, y, 32, H + D + 32);
      F(g, cut, a ? a : 20, y, 12, H + D + 12);
      F(g, shade(cut, 0.24), a ? a : 20, y, 1, H + D + 12);
      F(g, shade(cut, -0.4), a ? a + 11 : 31, y, 1, H + D + 12);
    }
    F(g, 0x120d1c, 0, Y + D, z.w * 32, 32);
    F(g, cut, 20, Y + D, W + 24, 12);
    F(g, shade(cut, 0.3), 20, Y + D, W + 24, 2);
    F(g, shade(cut, -0.4), 20, Y + D + 11, W + 24, 1);
    // the way out: a worn step and a mat
    const dx = X + o.door * 32;
    F(g, 0x120d1c, dx, Y + D, 64, 32);
    F(g, shade(t, -0.1), dx, Y + D, 64, 12);
    F(g, shade(t, 0.3), dx, Y + D, 64, 1);
    for (const a of [dx - 4, dx + 60]) (F(g, shade(t, -0.6), a - 1, Y + D - 3, 10, 17), F(g, t, a, Y + D - 2, 8, 14));
    const m = rgb(I.s);
    F(g, shade(m, -0.4), dx + 8, Y + D - 23, 48, 20);
    F(g, m, dx + 9, Y + D - 22, 46, 18);
    F(g, shade(m, 0.24), dx + 11, Y + D - 20, 42, 1);
    F(g, shade(m, 0.24), dx + 11, Y + D - 7, 42, 1);
    for (let i = 0; i < 46; i += 3) (F(g, shade(m, -0.2), dx + 9 + i, Y + D - 24, 1, 2), F(g, shade(m, -0.2), dx + 9 + i, Y + D - 4, 1, 2));
    z.bg = c;
    return c;
  }
  /** What the hour and weather look like through a window. */
  function sky(h, k) {
    const S = [[0, 0x141a3a], [5, 0x1f2a54], [6.4, 0xe89a78], [8, 0x8fc8e8], [16, 0x86c0e4], [18.4, 0xf0a060], [19.8, 0x5a4a88], [21.5, 0x182046], [24, 0x141a3a]];
    let i = 0;
    while (i < S.length - 2 && S[i + 1][0] < h) i++;
    let c = mixC(S[i][1], S[i + 1][1], clamp((h - S[i][0]) / (S[i + 1][0] - S[i][0]), 0, 1));
    if (/rain|storm/.test(k)) c = mixC(c, 0x3a4458, 0.55);
    else if (/fog|snow|ash/.test(k)) c = mixC(c, k === 'ash' ? 0x5a4a50 : 0xb8c4d0, 0.45);
    return c;
  }
  /** Draw the room behind everybody: sky in the panes, the shell, then daylight falling across the floor. */
  function draw(g, z, x0, y0, w, h) {
    g.fillStyle = '#120d1c';
    g.fillRect(0, 0, w, h);
    const P_ = z.panes,
      hr = hourOf(),
      k = wxK(),
      c = css(z.dusk ? sky(19, k) : sky(hr, k)),
      sun = z.dusk ? 0.2 : clamp(1 - Math.abs(hr - 12.5) / 6.4, 0, 1) * (/clear|wind|heat/.test(k) ? 1 : 0.35);
    for (let i = 0; i < P_.length; i += 4) {
      const a = P_[i] - x0,
        b = P_[i + 1] - y0;
      g.fillStyle = c;
      g.fillRect(a, b, P_[i + 2], P_[i + 3]);
      if (sun < 0.02)
        for (let s = 0; s < 4; s++) {
          g.fillStyle = (R.t * 0.7 + s * 0.37 + i) % 1 < 0.86 ? '#f4f0dc' : '#8fa0d0';
          g.fillRect(a + ((s * 5.3 + i) % (P_[i + 2] - 1)), b + ((s * 7.7 + i * 3) % (P_[i + 3] - 3)), 0.5, 0.5);
        }
      if (/rain|storm|snow/.test(k)) {
        g.fillStyle = k === 'snow' ? '#f4f8fd' : '#a9c6dc';
        for (let s = 0; s < 7; s++) {
          const u = (R.t * (k === 'snow' ? 0.34 : 2.4) + s * 0.143 + i * 0.05) % 1;
          g.fillRect(a + ((s * 4.1 + i) % P_[i + 2]), b + u * (P_[i + 3] - 2), 0.5, k === 'snow' ? 0.5 : 2.5);
        }
      }
    }
    g.drawImage(z.bg, -x0, -y0, z.bg.width / 2, z.bg.height / 2);
    if (sun > 0.02) {
      // the light leans as the day goes
      const lean = clamp((hr - 12.5) * 5, -26, 26);
      g.save();
      g.globalCompositeOperation = 'lighter';
      g.fillStyle = 'rgba(255,226,160,.14)';
      g.globalAlpha = sun;
      for (let i = 0; i < P_.length; i += 4) {
        const a = P_[i] - x0,
          b = TOP - y0;
        for (const [u, v] of [[0, 0.46], [0.54, 1]]) {
          g.beginPath();
          g.moveTo(a + P_[i + 2] * u - lean * 0.3, b + 6);
          g.lineTo(a + P_[i + 2] * v - lean * 0.3, b + 6);
          g.lineTo(a + P_[i + 2] * v * 1.24 - lean, b + 46);
          g.lineTo(a + P_[i + 2] * u * 1.24 - lean - 2, b + 46);
          g.fill();
        }
      }
      g.restore();
    }
  }

  /* ---------- furniture ---------- */
  /** A front face of wood with light on its top edge. */
  const face = (g, c, x, y, w, h, k = 'plank') => {
    clad(g, k, c, x, y, w, h);
    F(g, shade(rgb(c), 0.22), x, y, w, 2);
    F(g, shade(rgb(c), -0.4), x, y + h - 2, w, 2);
    dim(g, 0.14, x + w * 0.82, y, w * 0.18, h);
  };
  /** The top of something flat, seen from in front and above, with its thickness. */
  const slab = (g, c, x, y, w, h, t = 5) => {
    c = rgb(c);
    F(g, shade(c, -0.55), x - 1, y - 1, w + 2, h + t + 2);
    F(g, c, x, y, w, h);
    for (let i = 3; i < h - 1; i += 4) F(g, shade(c, -0.08), x + ((i * 7) % 11), y + i, w - 14, 1);
    F(g, shade(c, 0.26), x, y, w, 2);
    F(g, shade(c, -0.26), x, y + h, w, t);
    F(g, shade(c, -0.08), x, y + h, w, 1);
  };
  const mug = (g, x, y, c = 0xa5764a) => (F(g, shade(c, -0.4), x - 4, y - 8, 8, 8), F(g, c, x - 3, y - 8, 5, 7), F(g, 0xfff6dc, x - 4, y - 10, 8, 3), F(g, shade(c, -0.4), x + 4, y - 6, 2, 4));
  const bottle = (g, x, y, c, h = 13) => (F(g, shade(rgb(c), -0.3), x - 2, y - h + 4, 6, h - 4), F(g, c, x - 2, y - h + 4, 4, h - 4), F(g, shade(rgb(c), 0.45), x - 1, y - h + 5, 1, h - 7), F(g, shade(rgb(c), -0.3), x, y - h, 2, 5), F(g, 0xc9a24a, x, y - h - 1, 2, 2));
  const candle = (g, x, y) => (F(g, 0xc9a24a, x - 4, y - 2, 8, 2), F(g, 0xf6eedc, x - 2, y - 10, 4, 8), F(g, 0xff9a3c, x - 1, y - 15, 2, 5), F(g, 0xffe9a0, x - 1, y - 13, 2, 2));
  const paper = (g, x, y, w = 12, h = 9) => (F(g, 0xb8a888, x + 1, y + 1, w, h), F(g, 0xf6eedc, x, y, w, h), F(g, 0xa89a88, x + 2, y + 2, w - 4, 1), F(g, 0xa89a88, x + 2, y + 5, w - 6, 1));
  const GLASS = [0x4a8a5a, 0xc0503a, 0xc9862c, 0x3f7fa0, 0x8a5a9a, 0xd8d0b8];
  /** Fire in a grate, moving. x, y is the bottom middle in units. */
  function flames(g, x, y, w, h, now, k = 0) {
    for (const [c, u] of [['#c8401c', 1], ['#ff8a2c', 0.74], ['#ffd45a', 0.46], ['#fff3b8', 0.22]]) {
      g.fillStyle = c;
      const n = Math.round(w * 2 * u);
      for (let i = 0; i < n; i++) {
        const q = (i + 0.5) / n - 0.5,
          a = Math.cos(q * Math.PI) * h * u * (0.72 + 0.28 * Math.sin(now * 11 + i * 1.7 + k) + 0.16 * Math.sin(now * 23 + i * 0.9));
        g.fillRect(x + q * w * u, y - a, 0.5 + (u < 0.3 ? 0 : 0.5), a);
      }
    }
  }
  const POTION = [0x5fd0a0, 0xe06a8a, 0xf2c14e, 0x7a8ae0, 0xb07ad9];

  const T_ = {
    /* ----- the tavern ----- */
    bar: {
      dep: 11,
      art: q =>
        th(`bar|${q.v}|${q.w}|${q.k2 || ''}`, q.w + 8, 38, 4, g => {
          const I = of(q),
            w = q.w * 2,
            L = -w / 2,
            c = rgb(I.t);
          face(g, c, L, -36, w, 36, 'board');
          for (let x = L + 7; x < L + w - 26; x += 32) {
            F(g, shade(c, -0.36), x, -28, 25, 20);
            F(g, shade(c, 0.06), x + 2, -26, 21, 16);
            F(g, shade(c, 0.24), x + 2, -26, 21, 1);
          }
          F(g, 0x7d5a1c, L + 2, -6, w - 4, 3);
          F(g, 0xe0b85a, L + 2, -6, w - 4, 1);
          slab(g, shade(c, 0.26), L - 5, -54, w + 10, 16);
          const r = R_('bar' + q.v);
          if (q.k2 === 'shop') {
            // scales, a till and a pane of glass over the good things
            F(g, 0x3a2c30, L + 10, -56, 34, 14);
            F(g, 0x8fc4d8, L + 12, -54, 30, 10);
            GOODS.odds(g, L + 13, -44, 28, r);
            F(g, 0xd8f4fa, L + 14, -53, 8, 1);
            wire(g, 0x7d5a1c, 3, L + w - 22, -44, L + w - 22, -66);
            wire(g, 0xf2c14e, 2, L + w - 36, -62, L + w - 8, -66);
            for (const [a, b] of [[-36, -52], [-8, -56]]) (wire(g, 0xd8b45a, 1, L + w + a, b, L + w + a, b - 10), oval(g, 0xf2c14e, L + w + a, b, 8, 2.5));
            paper(g, L + 52, -52);
          } else {
            for (const u of [0.42, 0.52]) (F(g, 0x8a8698, L + w * u, -68, 5, 18), F(g, 0xd8d4e4, L + w * u, -68, 1, 18), F(g, rgb(I.s), L + w * u - 1, -74, 7, 8), F(g, 0x8a8698, L + w * u - 4, -62, 6, 3));
            mug(g, L + 14, -44, rgb(q.v === 'vireglass' ? '#d8c4e0' : '#a5764a'));
            mug(g, L + w * 0.76, -42);
            mug(g, L + w * 0.76 + 13, -45);
            oval(g, 0xd8d0c0, L + w * 0.24, -45, 10, 3);
            oval(g, 0xd9903f, L + w * 0.24, -48, 6, 3);
            candle(g, L + w - 12, -44);
          }
        }),
      light: 30,
      lz: 26,
    },
    backbar: {
      dep: 5,
      art: q =>
        th(`backbar|${q.v}|${q.w}`, q.w + 4, 54, 2, g => {
          const I = of(q),
            w = q.w * 2,
            L = -w / 2,
            c = rgb(I.t),
            r = R_('bb' + q.v);
          F(g, shade(c, -0.55), L, -100, w, 100);
          F(g, shade(c, -0.36), L + 4, -96, w - 8, 94);
          for (const y of [-68, -40]) {
            for (let x = L + 8; x < L + w - 8; x += r.i(7, 10)) if (r.chance(0.86)) bottle(g, x, y, r.pick(GLASS), r.i(12, 20));
            F(g, c, L + 2, y, w - 4, 4);
            F(g, shade(c, 0.24), L + 2, y, w - 4, 1);
          }
          for (let x = L + 16; x < L + w - 10; x += 26) {
            oval(g, 0x5a3b28, x, -18, 12, 12);
            oval(g, 0xa8764a, x, -18, 10, 10);
            oval(g, 0x8a5a34, x, -18, 5, 5);
            F(g, 0xc9a24a, x - 1, -10, 3, 6);
          }
          F(g, shade(c, 0.1), L - 2, -104, w + 4, 7);
          F(g, shade(c, 0.34), L - 2, -104, w + 4, 1);
        }),
    },
    kegs: {
      hw: 17,
      dep: 9,
      art: () =>
        th('kegs', 40, 38, 3, g => {
          for (const [x, y] of [[-17, -14], [17, -14], [0, -42]]) {
            oval(g, 0x3a2418, x, y, 17, 16);
            oval(g, 0x9a6a3e, x, y, 15, 14);
            oval(g, 0x4a4656, x, y, 15, 14);
            oval(g, 0xb8834e, x, y, 12, 11);
            for (const a of [-6, 0, 6]) F(g, 0x8a5a34, x + a, y - 10, 1, 20);
            F(g, 0xe0b85a, x - 2, y + 3, 4, 5);
          }
          F(g, 0x5a3b28, -36, -5, 72, 5);
        }),
    },
    table: {
      r: 11,
      light: 34,
      lz: 14,
      art: q =>
        th(`table|${q.v}|${q.n || 0}`, 40, 24, 8, g => {
          const I = of(q),
            c = shade(rgb(I.t), 0.14);
          F(g, shade(c, -0.5), -4, -18, 8, 22);
          oval(g, shade(c, -0.5), 0, 4, 12, 4);
          oval(g, shade(c, -0.55), 0, -15, 31, 16);
          oval(g, shade(c, -0.24), 0, -18, 30, 15);
          oval(g, c, 0, -21, 30, 15);
          oval(g, shade(c, 0.1), -4, -23, 22, 10);
          if ((q.n || 0) % 2) {
            oval(g, rgb(I.s2), 0, -21, 19, 10);
            oval(g, shade(rgb(I.s2), -0.16), 0, -21, 16, 8);
            oval(g, rgb(I.s2), 0, -21, 14, 7);
          }
          candle(g, 0, -20);
          const n = (q.n || 0) % 3;
          mug(g, -14, -18);
          if (n !== 1) mug(g, 15, -22);
          if (n) (oval(g, 0xe8e0d0, 10, -14, 9, 4), oval(g, n === 1 ? 0xd9903f : 0x7aa84a, 10, -16, 5, 3));
          else for (const [x, y] of [[-6, -13], [1, -11], [6, -14]]) (F(g, 0xf6eedc, x, y, 5, 7), F(g, 0xc0402c, x + 2, y + 2, 1, 2));
        }),
    },
    ltable: {
      dep: 14,
      light: 40,
      lz: 16,
      art: q =>
        th(`ltable|${q.v}|${q.w}|${q.feast ? 1 : 0}`, q.w + 6, 26, 4, g => {
          const I = of(q),
            w = q.w * 2,
            L = -w / 2,
            c = shade(rgb(I.t), 0.12),
            r = R_('lt' + q.v);
          for (const x of [L + 5, L + w - 13]) (F(g, shade(c, -0.5), x, -14, 8, 14), F(g, shade(c, -0.24), x, -14, 5, 13));
          slab(g, c, L, -42, w, 26);
          F(g, rgb(I.s), L + 8, -34, w - 16, 9);
          F(g, shade(rgb(I.s), 0.2), L + 8, -34, w - 16, 1);
          for (let x = L + 18; x < L + w - 8; x += 30) candle(g, x, -30);
          if (q.feast) {
            for (let x = L + 12; x < L + w - 14; x += 34) (oval(g, 0xe8e0d0, x + 16, -24, 12, 5), oval(g, r.pick([0x9a4a20, 0xb5652c]), x + 16, -28, 9, 6), oval(g, 0xd9903f, x + 14, -30, 5, 3), F(g, 0xf0e4c4, x + 25, -31, 4, 2));
            GOODS.fruit(g, L + w / 2 - 24, -29, 24, r);
          }
          for (let x = L + 12; x < L + w - 10; x += 26) (mug(g, x, -18), oval(g, 0xd8d0c0, x + 12, -20, 6, 2.5));
        }),
    },
    stool2: {
      noShade: 1,
      art: q =>
        th('stool2|' + q.v, 18, 9, 6, g => {
          const c = shade(rgb(of(q).t), 0.06);
          for (const x of [-9, 6]) F(g, shade(c, -0.5), x, -8, 3, 10);
          oval(g, shade(c, -0.45), 0, -7, 13, 6);
          oval(g, rgb(of(q).s), 0, -10, 12, 6);
          oval(g, shade(rgb(of(q).s), 0.2), -2, -11, 7, 3);
        }),
    },
    chair2: {
      noShade: 1,
      art: q =>
        th(`chair2|${q.v}|${q.f < 0 ? 0 : 1}`, 22, 24, 5, g => {
          const c = shade(rgb(of(q).t), 0.02),
            s = q.f < 0 ? -1 : 1;
          if (s < 0) g.scale(-1, 1);
          for (const x of [-11, 8]) F(g, shade(c, -0.5), x, -9, 3, 12);
          F(g, shade(c, -0.5), -14, -42, 5, 40);
          F(g, c, -13, -42, 3, 38);
          for (const y of [-38, -28]) F(g, shade(c, -0.24), -13, y, 6, 5);
          oval(g, shade(c, -0.45), 0, -9, 13, 6);
          oval(g, rgb(of(q).s), 0, -11, 11, 5);
        }),
    },
    dicetable: {
      hw: 17,
      dep: 14,
      act: 'dice',
      light: 46,
      lz: 20,
      art: q =>
        th('dicetable|' + q.v, 44, 24, 4, g => {
          const c = rgb(of(q).t);
          for (const x of [-26, 20]) (F(g, shade(c, -0.5), x, -12, 7, 12), F(g, shade(c, -0.2), x, -12, 4, 11));
          shape(g, shade(c, -0.55), [-38, -26, -26, -44, 26, -44, 38, -26, 26, -8, -26, -8]);
          shape(g, shade(c, 0.1), [-36, -27, -25, -43, 25, -43, 36, -27, 25, -13, -25, -13]);
          shape(g, 0x1f5a44, [-30, -27, -21, -39, 21, -39, 30, -27, 21, -17, -21, -17]);
          shape(g, 0x2f7a5a, [-28, -28, -20, -38, 20, -38, 26, -30, -20, -20]);
          for (const [x, y, n] of [[-8, -30, 3], [4, -25, 5]]) {
            F(g, 0xb8a888, x, y, 9, 9);
            F(g, 0xfaf4e6, x, y, 8, 8);
            for (const [a, b] of n === 3 ? [[1, 1], [3, 3], [5, 5]] : [[1, 1], [5, 1], [3, 3], [1, 5], [5, 5]]) F(g, 0xc0302c, x + a, y + b, 2, 2);
          }
          for (const [x, y] of [[18, -32], [20, -24], [-19, -27]]) for (let i = 0; i < 3; i++) (oval(g, 0x7d5a1c, x, y - i * 2, 4, 2), oval(g, 0xf2c14e, x, y - i * 2 - 1, 4, 1.6));
        }),
    },
    stairs: {
      hw: 21,
      dep: 7,
      act: 'stairs',
      art: q =>
        th('stairs|' + q.v, 48, 56, 3, g => {
          const c = shade(rgb(of(q).t), 0.04);
          for (let i = 0; i < 8; i++) {
            const x = -42 + i * 10.5,
              h = 12 + i * 12;
            F(g, shade(c, -0.45), x, -h, 11, h);
            F(g, shade(c, -0.2), x + 1, -h + 4, 9, h - 4);
            F(g, shade(c, 0.2), x, -h, 12, 4);
            F(g, shade(c, 0.4), x, -h, 12, 1);
          }
          wire(g, shade(c, -0.5), 6, -40, -32, 40, -108);
          wire(g, shade(c, 0.1), 3, -40, -33, 40, -109);
          for (let i = 0; i < 5; i++) F(g, shade(c, -0.5), -38 + i * 18, -34 - i * 17, 3, 24);
          F(g, shade(c, -0.5), -44, -42, 8, 42);
          F(g, shade(c, 0.1), -43, -42, 5, 40);
          oval(g, 0xc9a24a, -40, -44, 5, 5);
        }),
    },
    /* ----- warmth and light ----- */
    hearth: {
      hw: 23,
      dep: 9,
      light: 104,
      lz: 8,
      art: q =>
        th('hearth|' + q.v, 56, 58, 5, g => {
          const I = of(q),
            m = I.w[0] === 'brick' ? 'brick' : 'stone',
            c = m === 'brick' ? 0x7a4a44 : { hollowpine: 0x7486a0, vireglass: 0xe8c9c0, gloamharbour: 0x5a5468, toll: 0xc9a86a }[q.v] || 0x9a9690;
          clad(g, m, c, -34, -112, 68, 50);
          dim(g, 0.18, 20, -112, 14, 50);
          clad(g, m, shade(rgb(c), 0.06), -46, -64, 92, 64);
          dim(g, 0.18, 34, -64, 12, 64);
          F(g, 0x120d1c, -27, -46, 54, 44);
          F(g, 0x3a1c1c, -23, -40, 46, 36);
          oval(g, 0x120d1c, 0, -46, 27, 9);
          F(g, shade(rgb(I.t), -0.4), -52, -72, 104, 11);
          F(g, I.t, -51, -72, 102, 8);
          F(g, shade(rgb(I.t), 0.3), -51, -72, 102, 2);
          clad(g, 'stone', shade(rgb(c), -0.2), -40, -3, 80, 10);
          for (const [a, b] of [[-18, 14], [16, -12]]) (wire(g, 0x3a2418, 8, a, -5, b, -10), wire(g, 0x8a5a34, 4, a, -6, b, -11));
          candle(g, -40, -72);
          bottle(g, 36, -72, 0x4a8a5a, 14);
          oval(g, 0xc9a24a, 0, -82, 10, 10);
          oval(g, 0xf6f0dc, 0, -82, 7, 7);
          wire(g, 0x2a2034, 1.5, 0, -82, 0, -87);
          wire(g, 0x2a2034, 1.5, 0, -82, 4, -81);
        }),
      over: (g, x, y, now, q) => flames(g, x, y - 3, 19, 15, now, q.x),
    },
    stove: {
      hw: 11,
      dep: 9,
      light: 52,
      lz: 10,
      steam: [4, 34],
      art: () =>
        th('stove', 28, 58, 3, g => {
          F(g, 0x2a2434, 6, -112, 9, 78);
          F(g, 0x5a5668, 7, -112, 3, 78);
          F(g, 0x1b1626, -20, -42, 40, 36);
          F(g, 0x3a3444, -19, -42, 38, 34);
          F(g, 0x5a5668, -21, -46, 42, 5);
          F(g, 0x120d1c, -12, -30, 24, 17);
          for (const x of [-18, 12]) F(g, 0x1b1626, x, -8, 6, 8);
          F(g, 0x6a4a3a, -12, -58, 18, 12);
          F(g, 0xb8764a, -12, -58, 14, 11);
          F(g, 0xe8a878, -11, -57, 3, 9);
          wire(g, 0x6a4a3a, 2, -12, -58, -3, -66, 6, -58);
        }),
      over(g, x, y, now, q) {
        flames(g, x, y - 7.5, 10, 6, now, q.x);
        g.fillStyle = '#1b1626';
        for (let i = -4; i <= 4; i += 2) g.fillRect(x + i, y - 15, 0.5, 8);
      },
    },
    chande: {
      up1: 1,
      noShade: 1,
      light: 120,
      lz: 52,
      art: q =>
        th('chande|' + q.v, 46, 84, 0, g => {
          const c = rgb(of(q).t);
          wire(g, 0x2a2434, 2, 0, -168, 0, -132);
          oval(g, 0x2a2034, 0, -112, 38, 11);
          oval(g, shade(c, 0.1), 0, -115, 37, 10);
          oval(g, 0x120d1c, 0, -115, 30, 6);
          for (const s of [-34, 0, 34]) wire(g, 0x2a2434, 1.5, 0, -134, s, -116);
          for (const [x, y] of [[-34, -114], [-19, -107], [0, -105], [19, -107], [34, -114]]) (F(g, 0xf6eedc, x - 2, y - 10, 5, 8), F(g, 0xff9a3c, x - 1, y - 16, 3, 6), F(g, 0xffefa8, x, y - 14, 1, 3));
        }),
    },
    floorlamp: {
      r: 4,
      light: 74,
      lz: 30,
      art: q =>
        th('floorlamp|' + q.v, 24, 40, 3, g => {
          oval(g, 0x5a3f12, 0, -1, 10, 4);
          F(g, 0xc9a24a, -2, -62, 3, 60);
          shape(g, shade(rgb(of(q).s), -0.3), [-17, -54, -10, -78, 10, -78, 17, -54]);
          shape(g, 0xffd98a, [-14, -56, -8, -76, 6, -76, 11, -56]);
          shape(g, shade(rgb(of(q).s), 0.2), [-15, -55, -9, -77, -5, -77, -8, -55]);
          F(g, 0xf2c14e, -17, -55, 34, 2);
        }),
    },
    /* ----- living ----- */
    bed: {
      hw: 14,
      dep: 34,
      act: 'bed',
      art: q =>
        th(`bed|${q.v}|${q.c || ''}`, 34, 50, 4, g => {
          const I = of(q),
            c = rgb(q.c || I.s),
            t = rgb(I.t);
          F(g, shade(t, -0.5), -28, -98, 56, 30);
          F(g, t, -27, -98, 54, 27);
          F(g, shade(t, 0.28), -27, -98, 54, 2);
          for (const x of [-18, 0, 14]) F(g, shade(t, -0.24), x, -94, 1, 20);
          for (const x of [-28, 24]) oval(g, shade(t, 0.2), x + 2, -99, 4, 4);
          F(g, shade(t, -0.5), -27, -74, 54, 74);
          F(g, 0xf6eedc, -25, -78, 50, 66);
          F(g, 0xd8ccb8, -25, -78, 50, 3);
          oval(g, 0xd8ccb8, 0, -70, 19, 8);
          oval(g, 0xffffff, 0, -72, 18, 7);
          F(g, shade(c, -0.3), -26, -56, 52, 46);
          F(g, c, -26, -56, 50, 44);
          F(g, 0xf6eedc, -26, -56, 52, 8);
          F(g, 0xd8ccb8, -26, -49, 52, 1);
          for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) F(g, shade(c, (i + j) % 2 ? 0.16 : -0.12), -24 + i * 12, -44 + j * 10, 11, 9);
          F(g, shade(t, -0.5), -28, -14, 56, 14);
          F(g, t, -27, -14, 54, 11);
          F(g, shade(t, 0.28), -27, -14, 54, 2);
        }),
      /** Somebody is in it: a head on the pillow and the blanket going up and down. */
      over(g, x, y, now, q) {
        if (!q.who) return;
        const L = q.who.look,
          b = Math.sin(now * 1.6 + q.x) * 0.5;
        g.fillStyle = '#2a1d24';
        g.fillRect(x - 5, y - 41, 10, 9);
        g.fillStyle = L.hair === 'bald' ? L.skin : L.hairC;
        g.fillRect(x - 4.5, y - 41, 9, 5);
        g.fillStyle = L.skin;
        g.fillRect(x - 4, y - 38, 8, 6);
        g.fillStyle = '#2a1d24';
        g.fillRect(x - 2.5, y - 35.5, 2, 0.5);
        g.fillRect(x + 1, y - 35.5, 2, 0.5);
        g.fillStyle = '#f6eedc';
        g.fillRect(x - 12, y - 32 - b, 24, 4);
        const u = (now * 0.5 + q.x) % 3;
        if (u < 2) {
          g.fillStyle = `rgba(230,238,250,${0.8 - u * 0.4})`;
          const s = 1.5 + u;
          g.fillRect(x + 7 + u * 4, y - 44 - u * 8, s * 1.6, 0.5);
          g.fillRect(x + 7 + u * 4, y - 44 - u * 8 + s * 1.6, s * 1.6, 0.5);
          for (let i = 0; i < 4; i++) g.fillRect(x + 7 + u * 4 + s * 1.2 - (i * s * 1.2) / 4, y - 44 - u * 8 + (i * s * 1.6) / 4, 0.5, 0.5);
        }
      },
    },
    cot: {
      hw: 13,
      dep: 30,
      art: () =>
        th('cot', 32, 44, 4, g => {
          for (const x of [-26, 23]) (F(g, 0x6a6678, x, -84, 3, 84), F(g, 0xd8d4e4, x, -84, 1, 84));
          F(g, 0x8a8698, -26, -84, 52, 3);
          F(g, 0x8a8698, -26, -76, 52, 2);
          F(g, 0xd8dce4, -24, -70, 48, 60);
          F(g, 0xffffff, -24, -70, 46, 57);
          oval(g, 0xc4ccd8, 0, -62, 18, 7);
          oval(g, 0xffffff, 0, -64, 17, 6);
          F(g, 0x9fc4cc, -24, -46, 48, 34);
          F(g, 0xc4e0e4, -24, -46, 46, 5);
          F(g, 0x7aa4ac, -24, -14, 48, 2);
          F(g, 0x8a8698, -26, -14, 52, 3);
        }),
      /** The patient: a bandage, one open eye, and a sheet that goes up and down. */
      over(g, x, y, now, q) {
        const L = q.who && (q.who.look || q.who);
        if (!L) return;
        const b = Math.sin(now * 1.9 + q.x) * 0.5,
          up = Math.sin(now * 0.7 + q.x) > -0.4;
        g.fillStyle = '#2a1d24';
        g.fillRect(x - 5, y - 37, 10, 9);
        g.fillStyle = L.skin;
        g.fillRect(x - 4, y - 35, 8, 7);
        g.fillStyle = L.hair === 'bald' ? L.skin : L.hairC;
        g.fillRect(x - 4.5, y - 37, 9, 2.5);
        g.fillStyle = '#f6f1e6';
        g.fillRect(x - 4.5, y - 34.5, 9, 2);
        g.fillStyle = '#c0304a';
        g.fillRect(x + 1.5, y - 34.5, 1.5, 1);
        g.fillStyle = '#2a1d24';
        if (up) {
          g.fillRect(x - 2.5, y - 32, 1, 1.5);
          g.fillRect(x + 1.5, y - 32, 1, 1.5);
        } else {
          g.fillRect(x - 3, y - 31, 2, 0.5);
          g.fillRect(x + 1, y - 31, 2, 0.5);
        }
        g.fillStyle = '#c4e0e4';
        g.fillRect(x - 11.5, y - 27 - b, 23, 3.5);
      },
    },
    screen2: {
      hw: 16,
      dep: 4,
      art: q =>
        th('screen2|' + q.v, 38, 42, 2, g => {
          const c = rgb(of(q).s2);
          for (let i = 0; i < 3; i++) {
            const x = -34 + i * 23,
              o = i % 2 ? 3 : 0;
            F(g, 0x5a3b28, x, -80 + o, 22, 78 - o);
            F(g, i % 2 ? shade(c, -0.12) : c, x + 2, -77 + o, 18, 66 - o);
            for (let j = 0; j < 4; j++) F(g, shade(c, -0.24), x + 5 + ((j * 5) % 11), -70 + j * 15, 3, 6);
          }
        }),
    },
    dresser: {
      hw: 13,
      dep: 8,
      act: 'drawer',
      art: q =>
        th(`dresser|${q.v}|${q.open ? 1 : 0}`, 34, 32, 4, g => {
          const c = shade(rgb(of(q).t), 0.08);
          face(g, c, -25, -44, 50, 42);
          for (let j = 0; j < 3; j++) {
            const y = -40 + j * 13,
              o = q.open && j === 1;
            if (o) {
              F(g, 0x120d1c, -21, y, 42, 11);
              F(g, shade(c, -0.4), -23, y + 5, 46, 13);
              F(g, shade(c, 0.14), -22, y + 7, 44, 10);
              F(g, 0xc9a24a, -3, y + 11, 6, 2);
              continue;
            }
            F(g, shade(c, -0.4), -22, y, 44, 11);
            F(g, shade(c, 0.1), -21, y + 1, 42, 9);
            F(g, 0xc9a24a, -3, y + 4, 6, 2);
          }
          slab(g, shade(c, 0.14), -27, -54, 54, 9, 3);
          bottle(g, -18, -47, 0x3f7fa0, 13);
          oval(g, rgb(of(q).s), 12, -52, 7, 4);
          F(g, 0xf6eedc, 6, -60, 3, 8);
        }),
    },
    shelf2: {
      hw: 21,
      dep: 6,
      art: q =>
        th(`shelf2|${q.v}|${q.g}`, 48, 54, 2, g => {
          const c = rgb(of(q).t),
            r = R_('sh' + q.v + q.g + (q.n || 0));
          F(g, shade(c, -0.55), -42, -100, 84, 100);
          F(g, shade(c, -0.4), -38, -96, 76, 94);
          for (const y of [-70, -40, -9]) {
            if (q.g === 'books')
              for (let x = -36; x < 32; ) {
                const w = r.i(4, 7),
                  h = r.i(15, 21),
                  b = r.pick([0x7a2236, 0x26315a, 0x1f5a4a, 0x8a5a34, 0xc9a24a, 0x5a4a6a]);
                if (r.chance(0.9)) (F(g, shade(b, -0.3), x, y - h, w, h), F(g, b, x, y - h, w - 1, h), F(g, 0xe8d4a0, x + 1, y - h + 4, w - 3, 1), F(g, shade(b, 0.3), x, y - h, 1, h));
                x += w;
              }
            else if (q.g === 'potions') for (let x = -32; x < 32; x += 10) (oval(g, shade(r.pick(POTION), -0.3), x + 2, y - 6, 5, 5), oval(g, r.pick(POTION), x + 1, y - 6, 4, 4), F(g, 0xd8f4fa, x + 1, y - 15, 3, 6), F(g, 0x8a5a34, x + 1, y - 17, 3, 3));
            else if (q.g === 'files') for (let x = -36; x < 30; x += 17) (F(g, 0x8a7a5a, x, y - 20, 16, 20), F(g, 0xd8c494, x + 1, y - 19, 14, 18), F(g, 0xf6eedc, x + 4, y - 14, 8, 5), F(g, 0x5a3f12, x + 5, y - 6, 6, 2));
            else GOODS[q.g](g, -36, y, 72, r);
            F(g, c, -40, y, 80, 5);
            F(g, shade(c, 0.24), -40, y, 80, 1);
          }
          F(g, shade(c, 0.1), -44, -104, 88, 7);
          F(g, shade(c, 0.34), -44, -104, 88, 1);
        }),
    },
    desk2: {
      hw: 21,
      dep: 11,
      light: 48,
      lz: 24,
      art: q =>
        th('desk2|' + q.v, 50, 36, 4, g => {
          const c = rgb(of(q).t);
          face(g, c, -40, -34, 80, 34);
          for (const x of [-37, 13]) for (const y of [-29, -17]) (F(g, shade(c, -0.36), x, y, 24, 10), F(g, shade(c, 0.1), x + 1, y + 1, 22, 8), F(g, 0xc9a24a, x + 9, y + 4, 6, 2));
          slab(g, shade(c, 0.16), -44, -50, 88, 14);
          F(g, 0x1f5a44, -20, -48, 34, 10);
          paper(g, -16, -48, 13, 9);
          paper(g, 0, -46, 13, 8);
          F(g, 0x7a2236, -38, -52, 14, 6);
          F(g, 0x26315a, -37, -57, 13, 5);
          F(g, 0x1b1330, 20, -48, 7, 7);
          wire(g, 0xf6eedc, 2, 24, -48, 31, -66);
          F(g, 0xc9a24a, 35, -62, 3, 18);
          shape(g, 0x2f7a5a, [28, -60, 32, -70, 41, -70, 45, -60]);
          F(g, 0xffefa8, 30, -60, 14, 2);
        }),
    },
    rug: {
      flat: 1,
      art: q =>
        th(`rug|${q.v}|${q.w || 60}|${q.h || 36}|${q.fur ? 1 : 0}`, (q.w || 60) + 6, (q.h || 36) / 2 + 4, (q.h || 36) / 2 + 4, g => {
          const I = of(q),
            w = q.w || 60,
            h = q.h || 36,
            c = rgb(I.s),
            d = rgb(I.s2);
          if (q.fur) {
            shape(g, 0xb8a890, [-w * 0.9, -h * 0.5, -w * 0.4, -h * 0.7, w * 0.5, -h * 0.72, w * 0.94, -h * 0.4, w * 0.7, 0, w * 0.9, h * 0.6, w * 0.2, h * 0.6, -w * 0.5, h * 0.74, -w * 0.86, h * 0.4, -w * 0.7, 0]);
            shape(g, 0xe8dcc8, [-w * 0.84, -h * 0.44, -w * 0.4, -h * 0.62, w * 0.48, -h * 0.64, w * 0.86, -h * 0.36, w * 0.62, 0, w * 0.8, h * 0.52, w * 0.2, h * 0.52, -w * 0.48, h * 0.66, -w * 0.78, h * 0.34, -w * 0.62, 0]);
            const r = R_('fur');
            for (let i = 0; i < 90; i++) F(g, r.pick([0xd0c0a8, 0xf6eedc]), r.r(-0.7, 0.7) * w, r.r(-0.5, 0.5) * h, 1, 4);
            return;
          }
          oval(g, shade(c, -0.4), 0, 1, w, h);
          oval(g, c, 0, 0, w - 1, h - 1);
          oval(g, d, 0, 0, w - 8, h - 6);
          oval(g, c, 0, 0, w - 12, h - 9);
          for (let i = 0; i < 16; i++) {
            const a = (i / 16) * TAU;
            oval(g, i % 2 ? d : shade(c, 0.24), Math.cos(a) * (w - 22), Math.sin(a) * (h - 17), 4, 3);
          }
          oval(g, d, 0, 0, w * 0.36, h * 0.34);
          oval(g, shade(c, -0.12), 0, 0, w * 0.28, h * 0.25);
        }),
    },
    plant2: {
      r: 5,
      art: q =>
        th('plant2|' + q.v, 28, 36, 3, g => {
          const r = R_('p2' + q.v),
            c = { hollowpine: 0x3f6a4a, vireglass: 0x7ab08a, cinderquay: 0x8a8a4a }[q.v] || 0x4a8a4a;
          for (let i = 0; i < 9; i++) {
            const a = -Math.PI / 2 + (i - 4) * 0.33,
              l = r.i(24, 40);
            wire(g, shade(c, -0.36), 5, 0, -20, Math.cos(a) * l * 0.6, -20 + Math.sin(a) * l * 0.8, Math.cos(a) * l * 0.85, -22 + Math.sin(a) * l);
            wire(g, i % 2 ? c : shade(c, 0.2), 3, 0, -20, Math.cos(a) * l * 0.6, -21 + Math.sin(a) * l * 0.8, Math.cos(a) * l * 0.85, -23 + Math.sin(a) * l);
          }
          shape(g, 0x7a3f24, [-13, -22, 13, -22, 9, 0, -9, 0]);
          shape(g, 0xc9703a, [-12, -22, 7, -22, 4, -1, -8, -1]);
          F(g, 0xe08a50, -14, -25, 28, 5);
        }),
    },
    clock2: {
      hw: 7,
      dep: 5,
      art: q =>
        th('clock2|' + q.v, 22, 52, 2, g => {
          const c = rgb(of(q).t);
          face(g, c, -14, -92, 28, 92, 'board');
          F(g, shade(c, -0.5), -9, -56, 18, 40);
          F(g, 0x2a2034, -7, -54, 14, 36);
          shape(g, shade(c, 0.14), [-17, -92, 0, -102, 17, -92]);
          oval(g, 0xc9a24a, 0, -74, 11, 11);
          oval(g, 0xf6f0dc, 0, -74, 9, 9);
        }),
      over(g, x, y, now) {
        const h = hourOf(),
          s = Math.sin(now * 3.1) * 2;
        g.strokeStyle = '#1b1330';
        g.lineWidth = 0.75;
        for (const [a, l] of [[(h / 12) * TAU, 2.2], [(h % 1) * TAU, 3.6]]) {
          g.beginPath();
          g.moveTo(x, y - 37);
          g.lineTo(x + Math.sin(a) * l, y - 37 - Math.cos(a) * l);
          g.stroke();
        }
        g.fillStyle = '#c9a24a';
        g.fillRect(x + s * 0.5, y - 26, 0.5, 10);
        g.fillRect(x - 1.5 + s, y - 16, 3.5, 3);
      },
    },
    tank: {
      hw: 15,
      dep: 7,
      light: 44,
      art: () =>
        th('tank', 36, 38, 2, g => {
          face(g, 0x6b4a33, -28, -20, 56, 20);
          F(g, 0x3a3444, -28, -62, 56, 43);
          F(g, 0x2f86a3, -25, -58, 50, 36);
          F(g, 0x5fc0d0, -25, -58, 50, 4);
          F(g, 0xe0cc94, -25, -26, 50, 5);
          wire(g, 0x3f8a5a, 2, -16, -26, -19, -36, -14, -46);
          wire(g, 0x3f8a5a, 2, 16, -26, 19, -34, 15, -42);
          F(g, 0xd97aa6, 2, -32, 8, 7);
          F(g, 0x8a8698, -29, -65, 58, 4);
        }),
      over(g, x, y, now) {
        for (let i = 0; i < 4; i++) {
          const u = now * (0.6 + i * 0.13) + i * 2,
            fx = x + Math.sin(u) * 9,
            fy = y - 24 + Math.sin(u * 1.7 + i) * 4 + i * 1.2 - 2,
            d = Math.cos(u) > 0 ? 1 : -1;
          g.fillStyle = ['#ff9a4a', '#f2d04e', '#e06a8a', '#d8f4fa'][i];
          g.fillRect(fx - 1.5, fy, 3, 1.5);
          g.fillRect(fx - d * 2.5, fy - 0.5, 1, 2.5);
        }
        g.fillStyle = 'rgba(255,255,255,.4)';
        g.fillRect(x - 11, y - 28, 1, 14);
      },
    },
    /* ----- trades ----- */
    wrack: {
      hw: 20,
      dep: 5,
      art: q =>
        th(`wrack|${q.v}|${q.n || 0}`, 46, 50, 2, g => {
          const c = rgb(of(q).t),
            r = R_('wr' + (q.n || 0));
          F(g, shade(c, -0.4), -40, -90, 80, 6);
          F(g, c, -40, -90, 80, 3);
          F(g, shade(c, -0.4), -40, -34, 80, 6);
          F(g, c, -40, -34, 80, 3);
          for (const x of [-40, 36]) post(g, x + 2, 0, 92, c, 6);
          for (let i = 0; i < 5; i++) {
            const x = -28 + i * 14,
              k = (i + (q.n || 0)) % 4;
            if (k === 0) (F(g, 0x8a94a8, x - 2, -82, 5, 54), F(g, 0xe8eef8, x - 2, -82, 2, 54), F(g, 0xc9a24a, x - 6, -28, 13, 3), F(g, 0x5a3b28, x - 1, -25, 4, 10));
            else if (k === 1) (F(g, 0x6b4a33, x - 1, -88, 3, 80), shape(g, 0xb8c4d4, [x - 5, -84, x + 0.5, -98, x + 6, -84, x + 0.5, -78]));
            else if (k === 2) (F(g, 0x6b4a33, x - 1, -80, 4, 62), F(g, 0x4a4656, x - 8, -84, 18, 12), F(g, 0x9a96a8, x - 8, -84, 18, 3));
            else (wire(g, 0x5a3b28, 5, x, -22, x, -60), wire(g, 0x8a8698, 4, x, -60, x, -80), F(g, 0xc9a24a, x - 3, -60, 6, 3));
          }
        }),
    },
    forge2: {
      hw: 27,
      dep: 14,
      act: 'smith',
      light: 130,
      lz: 14,
      art: q =>
        th('forge2|' + q.v, 66, 58, 4, g => {
          clad(g, 'brick', 0x6a4a4a, -36, -114, 72, 54);
          shape(g, 0x3a3444, [-50, -56, -30, -84, 30, -84, 50, -56]);
          shape(g, 0x5a5668, [-46, -58, -29, -81, 8, -81, 14, -58]);
          clad(g, 'brick', 0x7a524c, -54, -36, 108, 36);
          dim(g, 0.2, 36, -36, 18, 36);
          F(g, 0x2a2034, -46, -46, 92, 13);
          oval(g, 0x5a1c14, 0, -38, 40, 8);
          oval(g, 0xe0501c, 0, -38, 33, 6);
          oval(g, 0xffb03c, 0, -39, 22, 4);
          F(g, 0x8a8698, -56, -38, 112, 3);
          wire(g, 0x3a3444, 5, 30, -40, 48, -58);
          wire(g, 0xffa03c, 5, 26, -39, 34, -45);
          face(g, 0x6b4a33, -53, -26, 22, 18);
        }),
      over: (g, x, y, now, q) => flames(g, x, y - 18, 24, 12, now, q.x),
    },
    anvil3: {
      r: 7,
      art: () =>
        th('anvil3', 32, 26, 4, g => {
          cyl(g, 0, 0, 26, 20, 0x7a5436, 6);
          oval(g, 0x9a744a, 0, -20, 13, 6);
          shape(g, 0x2a2434, [-20, -42, 14, -42, 26, -37, 14, -32, 8, -26, 10, -20, -12, -20, -9, -26, -14, -32]);
          shape(g, 0x5a5668, [-18, -40, 13, -40, 22, -37, 12, -34, -12, -34]);
          F(g, 0xb8b4c4, -18, -41, 32, 2);
        }),
    },
    quench: {
      hw: 12,
      dep: 8,
      steam: [0, 16],
      art: () =>
        th('quench', 30, 20, 3, g => {
          face(g, 0x6b4a33, -24, -24, 48, 24);
          for (const y of [-20, -8]) F(g, 0x8a8698, -25, y, 50, 3);
          slab(g, 0x8a6a4a, -26, -34, 52, 10, 3);
          F(g, 0x1f4a64, -22, -32, 44, 7);
          F(g, 0x5fa0b8, -18, -31, 20, 2);
        }),
    },
    mannequin: {
      r: 6,
      art: q =>
        th(`mannequin|${q.c}|${q.d}`, 28, 44, 3, g => {
          const c = rgb(q.c || '#7a2e3a'),
            d = rgb(q.d || '#f2c14e');
          for (const x of [-8, 0, 8]) wire(g, 0x5a3b28, 3, 0, -20, x, 0);
          F(g, 0x5a3b28, -2, -30, 4, 20);
          shape(g, shade(c, -0.34), [-15, -66, 15, -66, 12, -42, 19, -14, -19, -14, -12, -42]);
          shape(g, c, [-13, -65, 9, -65, 7, -42, 12, -15, -17, -15, -10, -42]);
          shape(g, shade(c, 0.2), [-12, -64, -5, -64, -6, -42, -10, -16, -16, -16, -9, -42]);
          F(g, d, -1, -64, 3, 48);
          F(g, d, -12, -43, 25, 4);
          for (const y of [-58, -51, -34, -26]) F(g, shade(d, 0.3), -4, y, 2, 2);
          F(g, 0xd8c4a0, -4, -74, 8, 9);
          oval(g, 0x8a5a34, 0, -76, 5, 4);
        }),
    },
    loom: {
      hw: 19,
      dep: 10,
      art: q =>
        th('loom|' + q.v, 46, 46, 3, g => {
          const c = rgb('#9a6a3e'),
            s = rgb(of(q).s);
          for (const x of [-38, 32]) (F(g, shade(c, -0.4), x, -84, 7, 84), F(g, c, x, -84, 4, 82));
          F(g, shade(c, -0.3), -40, -86, 80, 7);
          F(g, shade(c, 0.2), -40, -86, 80, 2);
          for (let x = -28; x < 30; x += 3) F(g, 0xf0e4c4, x, -79, 1, 40);
          F(g, s, -29, -46, 59, 26);
          for (let j = 0; j < 4; j++) F(g, j % 2 ? rgb(of(q).s2) : shade(s, 0.2), -29, -44 + j * 6, 59, 2);
          F(g, shade(c, -0.4), -38, -22, 76, 9);
          F(g, c, -38, -22, 76, 5);
          F(g, shade(c, -0.3), -33, -58, 66, 5);
          F(g, 0xd9b45a, 4, -50, 14, 4);
        }),
    },
    bales: {
      hw: 17,
      dep: 9,
      art: () =>
        th('bales', 40, 32, 3, g => {
          const r = R_('bales');
          for (const [x, y, c] of [[-17, -11, 0xf3ead6], [17, -11, 0xe6d8bc], [0, -33, 0xfaf4e6]]) {
            oval(g, shade(c, -0.24), x, y, 18, 13);
            oval(g, c, x - 1, y - 2, 16, 11);
            for (let i = 0; i < 14; i++) oval(g, shade(c, r.pick([-0.1, 0.1, 0.2])), x + r.r(-12, 12), y - 2 + r.r(-7, 7), 3, 2);
            F(g, 0xa8764a, x - 2, y - 13, 3, 25);
          }
        }),
    },
    cabinet: {
      hw: 14,
      dep: 6,
      light: 26,
      art: q =>
        th('cabinet|' + q.v, 34, 52, 2, g => {
          const c = 0xe8e4dc,
            r = R_('cab');
          face(g, c, -27, -98, 54, 98, 'board');
          for (const x of [-24, 2]) {
            F(g, 0x5a6a78, x, -92, 22, 52);
            F(g, 0x9fc4cc, x + 1, -91, 20, 50);
            for (const y of [-74, -58, -42]) {
              for (let i = 2; i < 18; i += 6) (F(g, r.pick(POTION), x + i, y - 8, 4, 8), F(g, 0xffffff, x + i, y - 8, 1, 6));
              F(g, 0xd8dce4, x + 1, y, 20, 2);
            }
            F(g, 0xd8f4fa, x + 3, -89, 2, 30);
          }
          for (const x of [-24, 2]) (F(g, shade(c, -0.24), x, -34, 22, 28), F(g, c, x + 1, -33, 20, 26));
          F(g, 0xc0302c, -4, -108, 8, 3);
          F(g, 0xf6f4ee, -8, -112, 16, 13);
          F(g, 0xc0302c, -2, -110, 4, 9);
          F(g, 0xc0302c, -5, -107, 10, 3);
        }),
    },
    tall: {
      hw: 9,
      dep: 5,
      act: 'mirror',
      art: q =>
        th('tall|' + q.v, 28, 46, 3, g => {
          const c = rgb(of(q).t);
          for (const x of [-14, 11]) wire(g, shade(c, -0.4), 4, x + 1, 0, x > 0 ? 9 : -8, -20);
          F(g, shade(c, -0.5), -16, -86, 32, 78);
          F(g, 0xc9a24a, -15, -85, 30, 76);
          F(g, 0x8fb8c8, -12, -81, 24, 68);
          shape(g, 0xc4e4ec, [-10, -20, -10, -50, 6, -80, 11, -80]);
          oval(g, 0xc9a24a, 0, -88, 7, 5);
        }),
    },
    chest3: {
      hw: 13,
      dep: 9,
      act: 'strong',
      art: q =>
        th('chest3|' + (q.open ? 1 : 0), 34, 30, 3, g => {
          const c = 0x6b4a33;
          if (q.open) {
            F(g, 0x3a2418, -26, -56, 52, 26);
            clad(g, 'plank', shade(c, -0.24), -24, -54, 48, 22);
            for (const x of [-26, -2, 22]) F(g, 0x8a8698, x, -56, 5, 26);
            F(g, 0x120d1c, -24, -32, 48, 9);
            oval(g, 0xf2c14e, -8, -27, 10, 5);
            oval(g, 0xffe9a0, 6, -28, 9, 4);
          } else {
            F(g, 0x3a2418, -26, -42, 52, 18);
            clad(g, 'plank', shade(c, 0.1), -24, -41, 48, 16);
          }
          face(g, c, -25, -25, 50, 25);
          for (const x of [-26, -3, 20]) (F(g, 0x4a4656, x, q.open ? -25 : -42, 6, q.open ? 25 : 42), F(g, 0xa8a4b8, x, q.open ? -25 : -42, 2, q.open ? 25 : 42));
          if (!q.open) (F(g, 0x5a3f12, -5, -27, 10, 12), F(g, 0xf2c14e, -4, -26, 8, 10), F(g, 0x2a2034, -1, -22, 2, 4));
        }),
    },
    cell: {
      hw: 25,
      dep: 24,
      act: 'cell',
      art: q =>
        th('cell|' + (q.open ? 1 : 0), 58, 56, 2, g => {
          // a straw bed and the shadows at the back
          F(g, 0x1b1626, -52, -104, 104, 104);
          clad(g, 'stone', 0x4a4656, -50, -102, 100, 56);
          F(g, 0x2a2434, -50, -48, 100, 48);
          F(g, 0x8fb0c8, 20, -92, 14, 12);
          for (const x of [24, 29]) F(g, 0x2a2434, x, -92, 2, 12);
          oval(g, 0xa88a4a, -22, -36, 24, 8);
          oval(g, 0xd9b45a, -24, -38, 20, 6);
        }),
      over(g, x, y, now, q) {
        if (q.who && !q.open) {
          const s = q.whoS || (q.whoS = { s: null, t: -9 });
          if (now - s.t > 0.1 || now < s.t) {
            s.t = now;
            s.s = PUP.still(s.s, q.who, 'sit', { t: now, th: 1.2 });
          }
          PUP.put(g, s.s, x + 3, y - 9, 1);
        }
        for (let i = -25; i <= 24; i += 5) {
          if (q.open && i > 2) continue;
          g.fillStyle = '#17131f';
          g.fillRect(x + i, y - 52, 2, 52);
          g.fillStyle = '#7a7688';
          g.fillRect(x + i, y - 52, 1, 52);
        }
        g.fillStyle = '#3a3444';
        g.fillRect(x - 26, y - 53, 52, 3);
        g.fillRect(x - 26, y - 24, q.open ? 28 : 52, 2.5);
        if (!q.open) {
          g.fillStyle = '#c9a24a';
          g.fillRect(x + 11, y - 27, 5, 7);
          g.fillStyle = '#17131f';
          g.fillRect(x + 13, y - 24.5, 1, 2.5);
        }
      },
    },
    maptable: {
      hw: 24,
      dep: 16,
      act: 'war',
      light: 50,
      lz: 22,
      art: q =>
        th('maptable|' + q.v, 56, 28, 4, g => {
          const c = rgb(of(q).t);
          for (const x of [-40, 32]) F(g, shade(c, -0.5), x, -14, 9, 14);
          slab(g, c, -46, -48, 92, 32);
          F(g, 0xe8d4a0, -39, -45, 78, 26);
          F(g, 0x9fc0c4, -37, -43, 74, 22);
          for (const [x, y, rx, ry] of [[-20, -36, 10, 5], [6, -28, 12, 4], [24, -38, 7, 4], [-24, -25, 6, 3]]) (oval(g, 0x8a9a5a, x, y, rx, ry), oval(g, 0xb8c478, x - 1, y - 1, rx - 2, ry - 1));
          for (const [x, y, k] of [[-20, -38, 0xc0302c], [8, -30, 0x26315a], [25, -40, 0x2f7f80]]) (F(g, 0x3a2418, x, y - 9, 1, 10), F(g, k, x + 1, y - 9, 6, 4));
          candle(g, 40, -38);
          wire(g, 0xb5452c, 1, -20, -34, 6, -28, 24, -36);
        }),
    },
    throne: {
      hw: 11,
      dep: 8,
      art: q =>
        th('throne|' + q.v, 32, 50, 3, g => {
          const c = rgb(of(q).t),
            s = rgb(of(q).s);
          F(g, shade(c, -0.5), -20, -84, 40, 82);
          F(g, c, -19, -84, 36, 80);
          F(g, s, -14, -78, 28, 50);
          F(g, shade(s, 0.2), -14, -78, 4, 50);
          for (const [x, y] of [[-7, -68], [5, -68], [-1, -56], [-7, -44], [5, -44]]) F(g, 0xf2c14e, x, y, 3, 3);
          for (const x of [-18, 15]) (oval(g, 0xf2c14e, x + 2, -88, 6, 6), oval(g, 0xffe9a0, x, -90, 2, 2));
          slab(g, s, -17, -30, 34, 12, 14);
          for (const x of [-22, 16]) (F(g, shade(c, -0.4), x, -40, 7, 40), F(g, shade(c, 0.1), x, -40, 7, 5));
        }),
    },
    cask: {
      hw: 20,
      dep: 12,
      act: 'cask',
      art: () =>
        th('cask', 46, 54, 3, g => {
          for (const x of [-30, 24]) F(g, 0x4a3226, x, -12, 8, 12);
          oval(g, 0x3a2418, 0, -56, 41, 48);
          oval(g, 0xa8683a, 0, -57, 39, 46);
          oval(g, 0x4a4656, 0, -57, 36, 43);
          oval(g, 0xb87c46, 0, -57, 33, 40);
          for (let i = -26; i <= 26; i += 9) F(g, 0x8a5a34, i, -57 - Math.sqrt(1 - (i / 33) ** 2) * 38, 1, Math.sqrt(1 - (i / 33) ** 2) * 76);
          F(g, 0x8a5a34, -33, -52, 66, 8);
          F(g, 0xc98a50, -33, -52, 66, 2);
          F(g, 0xe0b85a, -3, -32, 7, 9);
          F(g, 0xf6e0a0, -2, -32, 2, 9);
          icon(g, 'loaf', -9, -86, 2);
        }),
    },
    /* ----- one to an island ----- */
    bigscale: {
      hw: 34,
      dep: 12,
      act: 'weigh',
      light: 40,
      art: () =>
        th('bigscale', 92, 62, 4, g => {
          clad(g, 'stone', 0x9a96a0, -34, -12, 68, 12);
          F(g, 0xd8d4dc, -34, -12, 68, 2);
          cyl(g, 0, -10, 12, 96, 0xc9a24a, 4);
          oval(g, 0x7d5a1c, 0, -110, 10, 10);
          oval(g, 0xffe9a0, -1, -111, 7, 7);
        }),
      /** The beam leans toward whatever was last weighed. */
      over(g, x, y, now, q) {
        const a = (q.lean = lerp(q.lean || 0, q.tilt || Math.sin(now * 0.6) * 0.04, 0.08));
        g.lineCap = 'round';
        for (const [c, w] of [['#5a3f12', 3], ['#f2c14e', 1.5]]) {
          g.strokeStyle = c;
          g.lineWidth = w;
          g.beginPath();
          g.moveTo(x - Math.cos(a) * 36, y - 50 - Math.sin(a) * 36);
          g.lineTo(x + Math.cos(a) * 36, y - 50 + Math.sin(a) * 36);
          g.stroke();
        }
        for (const s of [-1, 1]) {
          const px = x + s * Math.cos(a) * 36,
            py = y - 50 + s * Math.sin(a) * 36;
          g.strokeStyle = '#d8b45a';
          g.lineWidth = 0.5;
          for (const d of [-9, 0, 9]) {
            g.beginPath();
            g.moveTo(px, py);
            g.lineTo(px + d, py + 28);
            g.stroke();
          }
          g.fillStyle = '#5a3f12';
          g.beginPath();
          g.ellipse(px, py + 29, 11, 4, 0, 0, TAU);
          g.fill();
          g.fillStyle = '#f2c14e';
          g.beginPath();
          g.ellipse(px, py + 28, 10, 3, 0, 0, TAU);
          g.fill();
          if (s < 0 && q.load) {
            g.drawImage(q.load.c, px + q.load.ox * 0.8, py + 28 + q.load.oy * 0.8, q.load.w * 0.8, q.load.h * 0.8);
          } else if (s > 0) {
            g.fillStyle = '#3a3444';
            g.fillRect(px - 4, py + 19, 8, 9);
            g.fillStyle = '#7d7a8a';
            g.fillRect(px - 4, py + 19, 8, 1.5);
          }
        }
      },
    },
    ring2: {
      flat: 1,
      art: () =>
        th('ring2', 150, 44, 44, g => {
          oval(g, 0x7a1f2c, 0, 2, 146, 84);
          oval(g, 0xc0304a, 0, 0, 145, 82);
          oval(g, 0xf6ead0, 0, 0, 137, 76);
          oval(g, 0xd9b478, 0, 0, 131, 72);
          const r = R_('ring2');
          for (let i = 0; i < 260; i++) {
            const a = r() * TAU,
              d = Math.sqrt(r()) * 0.96;
            F(g, r.pick([0xc9a060, 0xe8cc94, 0xb88a4a]), Math.cos(a) * d * 129, Math.sin(a) * d * 70, r.i(2, 6), 1);
          }
          for (let i = 0; i < 24; i++) {
            const a = (i / 24) * TAU;
            oval(g, i % 2 ? 0xf2c14e : 0xfffbe0, Math.cos(a) * 141, Math.sin(a) * 79, 3, 3);
          }
        }),
    },
    lampwall: {
      hw: 26,
      dep: 6,
      act: 'flame',
      light: 110,
      lz: 24,
      art: () =>
        th('lampwall', 60, 54, 2, g => {
          const r = R_('lw');
          F(g, 0x3a3228, -54, -102, 108, 102);
          F(g, 0x5a4a3a, -50, -98, 100, 96);
          for (const y of [-68, -36, -5])
            for (let x = -46; x < 44; x += 18) {
              const c = r.pick([0xffd98a, 0x8ff0d8, 0xff9a7a, 0xc9a8ff, 0xa8e8a0]);
              F(g, 0x2a2034, x, y - 24, 14, 4);
              F(g, shade(c, -0.2), x + 1, y - 20, 12, 16);
              F(g, c, x + 2, y - 18, 10, 13);
              F(g, 0xfffbe0, x + 5, y - 16, 4, 9);
              F(g, 0x2a2034, x, y - 4, 14, 4);
            }
          for (const y of [-68, -36, -5]) (F(g, 0x8a744a, -52, y, 104, 5), F(g, 0xb89a64, -52, y, 104, 1));
        }),
    },
    crucible: {
      hw: 40,
      dep: 14,
      act: 'temper',
      light: 170,
      lz: 20,
      art: () =>
        th('crucible', 94, 60, 4, g => {
          clad(g, 'brick', 0x6a3f38, -90, -118, 180, 118);
          for (const y of [-112, -66, -10]) (F(g, 0x3a3444, -92, y, 184, 9), F(g, 0x7d7a8a, -92, y, 184, 2));
          oval(g, 0x120d1c, 0, -40, 46, 44);
          F(g, 0x120d1c, -46, -40, 92, 38);
          oval(g, 0x5a1c14, 0, -36, 40, 38);
          F(g, 0x5a1c14, -40, -36, 80, 32);
          oval(g, 0xd8481c, 0, -22, 34, 24);
          for (let i = 0; i < 9; i++) {
            const a = Math.PI + (i / 8) * Math.PI;
            F(g, 0x9a96a8, Math.cos(a) * 51 - 2, -40 + Math.sin(a) * 49 - 2, 5, 5);
          }
          for (const x of [-70, 68]) (oval(g, 0x2a2434, x, -88, 13, 13), oval(g, 0xc9a24a, x, -88, 11, 11), oval(g, 0xf6eedc, x, -88, 9, 9), wire(g, 0xc0302c, 2, x, -88, x + 5, -94));
        }),
      over: (g, x, y, now, q) => flames(g, x, y - 2, 34, 27, now, q.x),
    },
    glassme: {
      hw: 26,
      dep: 6,
      act: 'reflect',
      light: 60,
      art: () =>
        th('glassme', 62, 62, 3, g => {
          clad(g, 'stone', 0xf0d8c8, -46, -9, 92, 9);
          oval(g, 0x8a5a4a, 0, -62, 47, 58);
          oval(g, 0xf0c25e, 0, -63, 45, 56);
          oval(g, 0xffe9a0, -3, -66, 42, 53);
          oval(g, 0x8a5a4a, 0, -63, 38, 49);
          oval(g, 0x6f9ec0, 0, -63, 36, 47);
          oval(g, 0x9fd0e4, -4, -70, 26, 36);
          for (const [a, b] of [[-46, -62], [46, -62], [0, -120], [-33, -106], [33, -106]]) (oval(g, 0xd97aa6, a, b, 6, 6), oval(g, 0xffd0e4, a - 1, b - 2, 3, 3));
        }),
      /** It shows whoever stands before it, half a beat late. */
      over(g, x, y, now, q) {
        const p = R.p;
        if (!p || hypot(p.x - x - R.vx, 0) > 40) return;
        const L = q.lag || (q.lag = []);
        L.push({ x: p.x - R.vx - x, d: p.y - R.vy - y });
        if (L.length > 14) L.shift();
        const o = L[0],
          s = p.an && p.an.slot;
        if (!s || !s.w || o.d > 90) return;
        g.save();
        g.beginPath();
        g.ellipse(x, y - 31.5, 18, 23.5, 0, 0, TAU);
        g.clip();
        g.globalAlpha = 0.72;
        PUP.put(g, s, x + o.x * 0.7, y - 10 + Math.min(6, o.d * 0.05), 0.92);
        g.globalAlpha = 0.2;
        g.fillStyle = '#c9ecff';
        g.fillRect(x - 20, y - 60, 40, 60);
        g.restore();
      },
    },
    bigbook: {
      hw: 20,
      dep: 10,
      act: 'file',
      light: 54,
      lz: 24,
      art: () =>
        th('bigbook', 52, 36, 4, g => {
          shape(g, 0x4a3024, [-22, 0, 22, 0, 14, -28, -14, -28]);
          shape(g, 0x7a5236, [-19, -1, 12, -1, 8, -27, -12, -27]);
          shape(g, 0x3a1c22, [-44, -52, 44, -52, 48, -26, -48, -26]);
          shape(g, 0xb8a888, [-42, -52, 0, -48, 42, -52, 45, -29, 0, -26, -45, -29]);
          shape(g, 0xf8f0dc, [-40, -54, -1, -50, -1, -29, -43, -32]);
          shape(g, 0xf0e4c8, [40, -54, 1, -50, 1, -29, 43, -32]);
          for (let j = 0; j < 5; j++) (F(g, 0x8a7a68, -36 - j * 0.6, -48 + j * 4, 30, 1), F(g, 0x8a7a68, 6, -48 + j * 4, 30 + j * 0.6, 1));
          F(g, 0xc0302c, 30, -42, 6, 6);
          candle(g, 40, -52);
        }),
    },
    greatdrum2: {
      hw: 26,
      dep: 14,
      act: 'beat',
      art: () =>
        th('greatdrum2', 66, 54, 5, g => {
          for (const x of [-50, 42]) (wire(g, 0x4a2a1a, 9, x + 4, 2, x > 0 ? 24 : -20, -60), wire(g, 0x8a5a34, 5, x + 4, 1, x > 0 ? 24 : -20, -60));
          oval(g, 0x4a1c18, 0, -56, 50, 48);
          oval(g, 0xb5413a, 0, -57, 48, 46);
          oval(g, 0x6b3a24, 0, -57, 42, 40);
          oval(g, 0xf2dcae, 0, -58, 39, 37);
          oval(g, 0xfaf0d0, -5, -63, 26, 23);
          for (let i = 0; i < 16; i++) oval(g, 0xf2c14e, Math.cos((i / 16) * TAU) * 45, -57 + Math.sin((i / 16) * TAU) * 43, 3, 3);
          wire(g, 0xb5413a, 3, -12, -58, 0, -72, 12, -58, 0, -44, -12, -58);
          oval(g, 0x3f6f80, 0, -58, 5, 5);
        }),
      over(g, x, y, now, q) {
        const u = clamp((q.hitT || -9) - now + 0.25, 0, 0.25) * 4;
        if (!(u > 0)) return;
        g.strokeStyle = `rgba(255,240,190,${u})`;
        g.lineWidth = 1.5;
        g.beginPath();
        g.ellipse(x, y - 29, 20 + (1 - u) * 14, 19 + (1 - u) * 13, 0, 0, TAU);
        g.stroke();
      },
    },
    vigilbell: {
      hw: 24,
      dep: 12,
      act: 'vigil',
      light: 80,
      lz: 30,
      art: () =>
        th('vigilbell', 64, 62, 4, g => {
          for (const x of [-46, 38]) cyl(g, x + 4, 0, 14, 110, 0xc9d6c0, 4);
          clad(g, 'stone', 0x9ab0a4, -56, -122, 112, 14);
          F(g, 0xe6ecd8, -56, -122, 112, 2);
        }),
      over(g, x, y, now, q) {
        const u = Math.max(0, (q.rung || 0) - now),
          a = Math.sin(now * 5) * Math.min(0.3, u * 0.12);
        g.save();
        g.translate(x, y - 53);
        g.rotate(a);
        for (const [c, k] of [['#4a3a1a', 1.5], ['#a88430', 0]]) {
          g.fillStyle = c;
          g.beginPath();
          g.moveTo(-6 - k, 3);
          g.quadraticCurveTo(-7 - k, -1 - k, 0, -1 - k);
          g.quadraticCurveTo(7 + k, -1 - k, 6 + k, 3);
          g.quadraticCurveTo(9 + k, 22, 15 + k, 28 + k);
          g.lineTo(-15 - k, 28 + k);
          g.quadraticCurveTo(-9 - k, 22, -6 - k, 3);
          g.fill();
        }
        g.fillStyle = '#e8c860';
        g.beginPath();
        g.moveTo(-4, 3);
        g.quadraticCurveTo(-7, 20, -12, 27);
        g.lineTo(-6, 27);
        g.quadraticCurveTo(-3, 16, -1, 3);
        g.fill();
        g.fillStyle = '#6a5020';
        g.fillRect(-13, 23, 26, 1);
        g.fillStyle = '#4a3a1a';
        g.fillRect(-2 - a * 30, 27, 4, 5);
        g.restore();
      },
    },
    feastfire: {
      hw: 34,
      dep: 14,
      light: 150,
      lz: 6,
      art: () =>
        th('feastfire', 78, 16, 6, g => {
          clad(g, 'stone', 0x7486a0, -70, -26, 140, 26);
          F(g, 0xa8b8d0, -70, -26, 140, 2);
          F(g, 0x120d1c, -62, -22, 124, 16);
          for (let x = -50; x < 50; x += 22) (wire(g, 0x3a2418, 8, x, -9, x + 24, -16), wire(g, 0x8a5a34, 4, x, -10, x + 24, -17));
        }),
      over(g, x, y, now, q) {
        for (let i = -2; i <= 2; i++) flames(g, x + i * 11, y - 4, 13, 13 + (i & 1) * 4, now, i * 3 + q.x);
        g.fillStyle = '#3a2418';
        g.fillRect(x - 32, y - 28, 64, 1.5);
        g.fillStyle = '#9a4a20';
        g.beginPath();
        g.ellipse(x, y - 27, 15, 5.5 + Math.sin(now * 1.4) * 0.8, 0, 0, TAU);
        g.fill();
        g.fillStyle = '#d98a44';
        g.fillRect(x - 11, y - 31, 18, 1.5);
      },
    },
    spinwheel: {
      hw: 14,
      dep: 8,
      art: () =>
        th('spinwheel', 36, 34, 3, g => {
          F(g, 0x6b4a33, -26, -22, 50, 5);
          for (const x of [-22, 18, 4]) wire(g, 0x5a3b28, 4, x, -20, x * 1.1, 0);
          post(g, -18, -20, 26, 0x8a5a34, 5);
          oval(g, 0xf6eedc, -18, -48, 6, 8);
        }),
      over(g, x, y, now) {
        g.strokeStyle = '#8a5a34';
        g.lineWidth = 1.5;
        g.beginPath();
        g.ellipse(x + 5, y - 20, 10, 10, 0, 0, TAU);
        g.stroke();
        g.lineWidth = 0.6;
        for (let i = 0; i < 6; i++) {
          const a = now * 2.4 + (i / 6) * TAU;
          g.beginPath();
          g.moveTo(x + 5, y - 20);
          g.lineTo(x + 5 + Math.cos(a) * 9, y - 20 + Math.sin(a) * 9);
          g.stroke();
        }
      },
    },
    stash: {
      flat: 1,
      act: 'stash',
      art: q =>
        th('stash|' + (q.open ? 1 : 0), 26, 10, 8, g => {
          F(g, 0x2a1c14, -20, -14, 40, 26);
          if (q.open) (F(g, 0x120d1c, -18, -12, 36, 22), oval(g, 0xf2c14e, 0, 2, 9, 4));
          else (clad(g, 'plank', 0x7a5236, -18, -12, 36, 22), F(g, 0x4a4656, 6, -4, 8, 6), F(g, 0x120d1c, 8, -2, 4, 2));
        }),
    },
    /** Two great stones, turned by the sails overhead. */
    millstone: {
      hw: 25,
      dep: 20,
      art: () =>
        th('millstone', 62, 60, 6, g => {
          clad(g, 'plank', 0x8a5a34, -50, -20, 100, 22);
          F(g, 0x4a2f1c, -50, 0, 100, 3);
          for (const x of [-50, 42]) (F(g, 0x5a3b28, x, -112, 8, 114), F(g, 0x8a5a34, x, -112, 4, 112));
          F(g, 0x5a3b28, -52, -118, 104, 10);
          F(g, 0x9a6a3e, -52, -118, 104, 3);
          oval(g, 0x5a5660, 0, -19, 42, 17);
          oval(g, 0x9a96a0, 0, -25, 42, 17);
          oval(g, 0xf3ead6, 0, -26, 39, 14);
          F(g, 0x7a7680, -33, -39, 66, 12);
          oval(g, 0x7a7680, 0, -27, 33, 12);
          oval(g, 0xc4c0c8, 0, -39, 33, 12);
          oval(g, 0x4a4650, 0, -39, 8, 4);
          shape(g, 0x6b4a33, [-16, -96, 16, -96, 7, -62, -7, -62]);
          shape(g, 0xa8764a, [-14, -94, 6, -94, 1, -64, -5, -64]);
          oval(g, 0xe0c070, 0, -96, 15, 4);
          for (const [x, s] of [[-40, 7], [38, 9], [30, 6]]) oval(g, 0xf3ead6, x, -2, s, 3);
        }),
      over(g, x, y, now) {
        const a = now * 1.4;
        g.strokeStyle = '#5a5660';
        g.lineWidth = 0.8;
        g.beginPath();
        for (let i = 0; i < 6; i++) {
          const q = a + (i / 6) * TAU;
          g.moveTo(x + Math.cos(q) * 4, y - 19.5 + Math.sin(q) * 2);
          g.lineTo(x + Math.cos(q + 0.35) * 15.5, y - 19.5 + Math.sin(q + 0.35) * 5.4);
        }
        g.stroke();
        g.fillStyle = '#e8d08a';
        for (let i = 0; i < 4; i++) g.fillRect(x - 1 + (i % 3), y - 30 + ((now * 30 + i * 3) % 10), 0.5, 1);
      },
    },
    /** Something is always cooking. It is better not to ask. */
    kettle: {
      r: 9,
      light: 60,
      lz: 6,
      steam: [0, 20],
      art: () =>
        th('kettle', 32, 40, 4, g => {
          for (const [a, b] of [[-24, -12], [24, 12], [0, 0]]) wire(g, 0x2a2434, 4, a, 1, b * 0.2, -74);
          wire(g, 0x5a5668, 2, 0, -74, 0, -44);
          for (const x of [-12, 0, 12]) (wire(g, 0x3a2418, 6, x - 8, 2, x + 8, -4), wire(g, 0x8a5a34, 3, x - 8, 1, x + 8, -5));
          oval(g, 0x1b1626, 0, -28, 20, 16);
          oval(g, 0x3a3444, -2, -30, 17, 13);
          oval(g, 0x5a5668, -7, -34, 5, 6);
          oval(g, 0x1b1626, 0, -40, 18, 5);
          oval(g, 0x6fa85a, 0, -40, 15, 3.5);
          oval(g, 0xb8d88a, -4, -41, 4, 1.5);
        }),
      over(g, x, y, now, q) {
        flames(g, x, y - 1, 13, 7, now, q.x);
        g.fillStyle = '#d8f0a8';
        for (let i = 0; i < 3; i++) {
          const u = (now * 1.3 + i * 0.33) % 1;
          g.fillRect(x - 5 + i * 4, y - 20 - Math.sin(u * Math.PI) * 1.5, 1, 1);
        }
      },
    },
    /** The story cloth: the island adds a hand's width a year, and nobody has started a second one. */
    bigloom: {
      hw: 33,
      dep: 10,
      act: 'wool',
      art: () =>
        th('bigloom', 74, 56, 3, g => {
          const c = 0x8a5a34;
          for (const x of [-68, 60]) (F(g, shade(c, -0.45), x, -106, 9, 106), F(g, c, x, -106, 6, 104), oval(g, 0xc9a24a, x + 4, -107, 6, 6));
          F(g, shade(c, -0.45), -70, -102, 140, 10);
          F(g, shade(c, 0.12), -70, -102, 140, 4);
          for (let x = -56; x < 57; x += 3) F(g, 0xf0e4c4, x, -92, 1, 36);
          // so far: hills, sheep, a mill, the sea, a bell going down into it
          F(g, 0x2a3f5a, -58, -74, 116, 48);
          F(g, 0xe8c070, -58, -74, 116, 3);
          F(g, 0x7fb0c0, -56, -70, 112, 14);
          shape(g, 0x6f9a4a, [-56, -48, -56, -60, -40, -66, -20, -58, -6, -52, -2, -40, -56, -40]);
          F(g, 0x3f7f8a, -2, -56, 58, 26);
          for (let i = 0; i < 6; i++) F(g, 0xa8dce0, 2 + ((i * 17) % 48), -53 + i * 4, 9, 1);
          for (const [x, y] of [[-48, -52], [-36, -49], [-24, -46]]) (oval(g, 0xf6f0e0, x, y, 4, 3), F(g, 0x3b3140, x + 3, y - 1, 2, 2));
          F(g, 0xf3ead6, -13, -64, 5, 12);
          wire(g, 0xc0402c, 2, -19, -71, -2, -57);
          wire(g, 0xc0402c, 2, -19, -57, -2, -71);
          shape(g, 0xf2c14e, [25, -50, 31, -50, 34, -38, 38, -34, 18, -34, 22, -38]);
          F(g, 0x2a2434, 27, -33, 3, 2);
          for (let i = 0; i < 5; i++) F(g, 0xf3ead6, 42 - i * 3, -30 - i * 4, 4, 1);
          F(g, 0xe8c070, -58, -29, 116, 3);
          for (let x = -56; x < 57; x += 6) F(g, 0xb5452c, x, -29, 3, 3);
          F(g, shade(c, -0.45), -68, -24, 136, 10);
          F(g, c, -68, -24, 136, 6);
          F(g, shade(c, 0.24), -68, -24, 136, 1);
          F(g, shade(c, -0.3), -60, -80, 120, 5);
          F(g, 0xd9b45a, 8, -58, 16, 4);
        }),
    },
    dish: {
      noShade: 1,
      art: q =>
        th('dish|' + q.n, 24, 14, 5, g => {
          oval(g, 0x8a8698, 0, 0, 16, 5);
          oval(g, 0xe8e4dc, 0, -1, 15, 4);
          GOODS[['bread', 'fruit', 'fish'][q.n | 0]](g, -9, -1, 18, R_('dish' + q.n));
        }),
    },
  };
  for (const k in T_) if (THING[k]) throw new Error('two things are called ' + k);
  Object.assign(THING, T_);

  return { INSIDE, WH, TOP, shell, draw, flames };
})();
