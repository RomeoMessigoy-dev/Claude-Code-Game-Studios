/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake art: colours, canvases, and everything that is not alive (trees, props, houses, ships, flags).
   All art is drawn at two pixels per world unit. People live in rig.js, figure.js and anims.js. */
'use strict';
const SZ = 256, // bake canvas, in pixels
  FX = 64,
  FY = 100; // where a prop stands on it, in world units
const buf = new Int32Array(SZ * SZ); // -1 empty, else 0xRRGGBB
const rgb = h => (typeof h === 'number' ? h : parseInt(h.length === 4 ? h[1] + h[1] + h[2] + h[2] + h[3] + h[3] : h.slice(1), 16));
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

/** Pen for props. Coordinates are world units; the drawing is twice as fine. */
const P = {
  dot(i, j, c) {
    if (i >= 0 && j >= 0 && i < SZ && j < SZ) buf[j * SZ + i] = c;
  },
  px(x, y, c) {
    P.rect(x, y, 1, 1, c);
  },
  rect(x, y, w, h, c) {
    const x0 = Math.round(x * 2),
      y0 = Math.round(y * 2),
      x1 = x0 + Math.max(1, Math.round(w * 2)),
      y1 = y0 + Math.max(1, Math.round(h * 2));
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) P.dot(i, j, c);
  },
  disc(x, y, r, c, sq = 1) {
    const X = Math.round(x * 2),
      Y = Math.round(y * 2),
      q = r * 2;
    for (let j = -Math.ceil(q); j <= q; j++)
      for (let i = -Math.ceil(q / sq); i <= q / sq; i++) if (i * i * sq * sq + j * j <= q * q + 0.3) P.dot(X + i, Y + j, c);
  },
  /** Tapered capsule. */
  limb(x0, y0, x1, y1, w0, w1, c) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2.4) + 1;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      P.disc(lerp(x0, x1, t), lerp(y0, y1, t), lerp(w0, w1, t) / 2, c);
    }
  },
};
/* what a person can be made of (the creator and the crew both read these) */
const HAIRS = ['cropped', 'swept', 'long', 'tail', 'curls', 'spikes', 'bun', 'braids', 'mohawk', 'bald'];
const HATS = ['none', 'bandana', 'tricorn', 'souwester', 'beanie', 'goggles', 'hood', 'feather cap'];
const OUTFITS = ['shirt', 'long coat', 'vest', 'wrap', 'stripes', 'armour'];
const FACES = ['calm', 'fierce', 'sleepy', 'grin'];
const BEARDS = ['none', 'stubble', 'full', 'moustache'];
const SCARS = ['none', 'brow', 'cheek', 'cross'];
const ACCS = ['none', 'earring', 'scarf', 'eyepatch', 'spectacles', 'bandolier'];
const TATTOOS = ['none', 'bands', 'wave', 'sleeve'];
const STANCES = ['idle', 'idle_low', 'idle_proud'];
let lookSeq = 1;
/** A number that changes whenever a look does. */
const lookId = L => L._id || (Object.defineProperty(L, '_id', { value: lookSeq++, writable: true, enumerable: false }), L._id);
/** Call after changing a look so everything worked out from it is worked out again. */
const touchLook = L => {
  if (L._id) L._id = lookSeq++;
};
/** Turn the pen's drawing into a sprite with light, shade and an outline. */
function finishSprite(flash = 0, outline = 0x1b1330) {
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
  return { c, ox: x0 / 2 - FX, oy: y0 / 2 - FY, w: w / 2, h: h / 2 };
}
/** Draw a prop sprite standing at x, y (world units). */
function drawSprite(g, sp, x, y, flip, sc = 1) {
  x = Math.round(x * 2) / 2;
  y = Math.round(y * 2) / 2;
  if (!flip && sc === 1) {
    g.drawImage(sp.c, x + sp.ox, y + sp.oy, sp.w, sp.h);
    return;
  }
  g.save();
  g.translate(x, y);
  g.scale(flip ? -sc : sc, sc);
  g.drawImage(sp.c, sp.ox, sp.oy, sp.w, sp.h);
  g.restore();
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
/** A brush on a canvas, in world units: flat shapes, which pic() turns into pixel art. */
const brush = g => {
  const B = {
    g,
    poly(c, ...p) {
      g.fillStyle = c;
      g.beginPath();
      for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
      g.fill();
      return B;
    },
    rect(x, y, w, h, c) {
      g.fillStyle = c;
      g.fillRect(x, y, w, h);
      return B;
    },
    disc(x, y, r, c, ry = r, a0 = 0, a1 = TAU) {
      g.fillStyle = c;
      g.beginPath();
      g.ellipse(x, y, r, ry, 0, a0, a1);
      g.fill();
      return B;
    },
    line(c, w, ...p) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.lineCap = g.lineJoin = 'round';
      g.beginPath();
      for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
      g.stroke();
      return B;
    },
    /** A closed shape from an SVG path. */
    path(c, d) {
      g.fillStyle = c;
      g.fill(new Path2D(d));
      return B;
    },
    /** A ball: dark rim, body, light from the upper left. */
    ball(x, y, r, c, ry = r) {
      return B.disc(x, y, r, css(shade(c, -0.3)), ry)
        .disc(x - r * 0.08, y - ry * 0.1, r * 0.86, css(c), ry * 0.86)
        .disc(x - r * 0.3, y - ry * 0.36, r * 0.42, css(shade(c, 0.24)), ry * 0.36);
    },
  };
  return B;
};
/** A picture drawn with the brush and made into pixel art: hard edges, one dark outline. It stands at 0,0; w wide, `up` above and `down` below. */
function pic(key, w, up, down, draw, ol = 0xff30131b) {
  let s = propCache.get(key);
  if (s) return s;
  const c = mkCanvas(w * 2, (up + down) * 2),
    g = c.getContext('2d', { willReadFrequently: true }),
    W = c.width,
    H = c.height;
  g.setTransform(2, 0, 0, 2, w, up * 2);
  draw(brush(g));
  const im = g.getImageData(0, 0, W, H),
    d = new Uint32Array(im.data.buffer),
    a = new Uint8Array(W * H);
  for (let i = 0; i < d.length; i++) a[i] = d[i] >>> 24 > 118 ? 1 : 0;
  for (let y = 0, i = 0; y < H; y++)
    for (let x = 0; x < W; x++, i++)
      d[i] = a[i]
        ? d[i] | 0xff000000
        : ol && ((x && a[i - 1]) || (x < W - 1 && a[i + 1]) || (y && a[i - W]) || (y < H - 1 && a[i + W]))
          ? ol
          : 0;
  g.putImageData(im, 0, 0);
  s = { c, ox: -w / 2, oy: -up, w, h: up + down };
  propCache.set(key, s);
  return s;
}
/** Put a picture down with its feet at x, y. */
const putPic = (g, s, x, y) => g.drawImage(s.c, x + s.ox, y + s.oy, s.w, s.h);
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
      return { c, ox: -cx, oy: -cy, w: c.width, h: c.height };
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
