/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake art: colours, canvases, ships and flags. Trees and wild things are in wild.js, houses in arch.js and towns.js.
   All art is drawn at two pixels per world unit. People live in rig.js, figure.js and anims.js. */
'use strict';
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

/* what a person can be made of (the creator and the crew both read these) */
const HAIRS = ['cropped', 'swept', 'shaggy', 'bob', 'long', 'tail', 'curls', 'dreads', 'braids', 'bun', 'topknot', 'spikes', 'undercut', 'mohawk', 'bald'];
const HATS = ['none', 'bandana', 'tricorn', 'captain', 'wide', 'souwester', 'beanie', 'goggles', 'hood', 'feather cap'];
const OUTFITS = ['shirt', 'long coat', 'vest', 'wrap', 'stripes', 'armour'];
const FACES = ['calm', 'fierce', 'sleepy', 'grin'];
const BEARDS = ['none', 'stubble', 'moustache', 'goatee', 'full', 'long'];
const SCARS = ['none', 'brow', 'cheek', 'cross'];
const ACCS = ['none', 'earring', 'scarf', 'eyepatch', 'spectacles', 'bandolier'];
/** Is a person wearing this extra? They may have two. */
const hasAcc = (L, k) => L.acc === k || L.acc2 === k;
const TATTOOS = ['none', 'bands', 'wave', 'sleeve'];
const STANCES = ['idle', 'idle_low', 'idle_proud'];
let lookSeq = 1;
/** A number that changes whenever a look does. */
const lookId = L => L._id || (Object.defineProperty(L, '_id', { value: lookSeq++, writable: true, enumerable: false }), L._id);
/** Call after changing a look so everything worked out from it is worked out again. */
const touchLook = L => {
  if (L._id) L._id = lookSeq++;
};
/* ---------- props ---------- */
const propCache = new Map();
/* Pictures are kept for as long as somebody looks at them. When together they need more room than this, the ones
   nobody has looked at for longest are let go, and drawn again if they are ever wanted. */
const PICS = {
  room: 40e6, // bytes
  now: 0, // seconds, counted by AHEAD
  held: 0,
  weigh(s) {
    const n = c => (c ? c.width * c.height * 4 : 0);
    return n(s.c) + n(s.lit) + (s.glow ? n(s.glow.c) : 0);
  },
  tidy() {
    let sum = 0;
    for (const s of propCache.values()) sum += this.weigh(s);
    if (sum > this.room) {
      const old = [...propCache].filter(q => this.now - (q[1].seen || 0) > 15).sort((a, b) => (a[1].seen || 0) - (b[1].seen || 0));
      for (const [k, s] of old) {
        if (sum < this.room * 0.75) break;
        sum -= this.weigh(s);
        s.old = 1; // whoever still holds on to it should ask for a new one
        propCache.delete(k);
      }
      // the things in the world remember their pictures too
      if (WORLD) for (const q of WORLD.props) if (q.pic && q.pic.old) q.pic = null;
    }
    this.held = sum;
  },
};
/** Something drawn once and kept: fn() makes the picture the first time it is asked for. */
function prop(key, fn) {
  let s = propCache.get(key);
  if (!s) propCache.set(key, (s = fn()));
  s.seen = PICS.now;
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
  if (s) {
    s.seen = PICS.now;
    return s;
  }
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
  s = { c, ox: -w / 2, oy: -up, w, h: up + down, seen: PICS.now };
  propCache.set(key, s);
  return s;
}
/** Put a picture down with its feet at x, y. */
const putPic = (g, s, x, y) => g.drawImage(s.c, x + s.ox, y + s.oy, s.w, s.h);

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
