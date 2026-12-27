/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake figure: dresses the rig. Skin, faces, hair, hats, clothes, capes and weapons, all
   built from a look (see data.js) so one figure can be anybody. */
'use strict';
const FIG = (() => {
  const { J, A, HR, ball, cap, ell, bar, dot, ramp, solve, at, abgr } = RIG;
  /* body parts: a dark line is drawn where a nearer part crosses a farther one */
  const LEG_L = 1,
    LEG_R = 2,
    BODY = 3,
    ARM_L = 4,
    ARM_R = 5,
    HEAD = 6,
    HAIR = 7,
    HAT = 8,
    WPN = 9,
    CLOTH = 10,
    CAPE = 11,
    ACC = 12,
    OFF = 13,
    FUR = 14;
  // a ring of scratch points, so drawing makes no garbage
  const pool = Array.from({ length: 512 }, () => [0, 0, 0]);
  let pn = 0;
  const v3 = (x, y, z) => {
    const o = pool[pn++ & 511];
    o[0] = x;
    o[1] = y;
    o[2] = z;
    return o;
  };
  /** b + F*f + S*s + U*u */
  const pt = (b, F, f, S, s, U, u) => v3(b[0] + F[0] * f + S[0] * s + U[0] * u, b[1] + F[1] * f + S[1] * s + U[1] * u, b[2] + F[2] * f + S[2] * s + U[2] * u);
  const mix3 = (a, b, t) => v3(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t);
  const add = (a, b, k) => v3(a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k);

  const GOLD = 0xf2c14e,
    INK = abgr(0x1a1220),
    WHITE = abgr(0xf7f1e4);
  /** Colours and switches worked out once per look. */
  function dress(L) {
    const id = lookId(L);
    if (L._m && L._m.id === id) return L._m;
    const top = L.topC || '#c0563f',
      top2 = L.top2 || '#f0e2c0',
      sk = L.skin || '#d9a066',
      hc = L.hairC || '#3a2418',
      hat = L.hatC || '#7a2e3a',
      O = L.outfit || 'shirt',
      m = {
        id,
        sk: ramp(sk, 'skin'),
        hair: ramp(hc, 'hair'),
        stub: ramp(mixC(sk, hc, 0.5), 'skin'),
        top: ramp(top, O === 'armour' ? 'metal' : 'cloth'),
        topL: ramp(shade(top, 0.16)),
        topD: ramp(shade(top, -0.3)),
        top2: ramp(top2),
        pants: ramp(L.pants || '#3b4262'),
        boots: ramp(L.boots || '#4a3226'),
        bootL: ramp(shade(L.boots || '#4a3226', 0.18)),
        gloves: L.gloves ? ramp(L.gloves) : null,
        sash: ramp(L.sash || shade(L.boots || '#4a3226', -0.15)),
        gold: ramp(GOLD, 'metal'),
        hat: ramp(hat),
        hatD: ramp(shade(hat, -0.32)),
        hatL: ramp(shade(hat, 0.22)),
        acc: ramp(L.accC || '#e9c46a'),
        hatName: L.hat && L.hat !== 'none' ? L.hat : null,
        O,
        bare: O === 'vest' || O === 'wrap' || O === 'bare',
        glow: L.glowEye ? abgr(rgb(L.glowEye)) : 0,
        eye: abgr(rgb(L.eye || '#2a1c30')),
        eyeL: abgr(mixC(L.eye || '#4a3a52', 0xffffff, 0.3)),
        lid: abgr(mixC(sk, 0x4a1734, 0.5)),
        brow: abgr(mixC(hc, 0x120a26, 0.35)),
        mouth: abgr(mixC(sk, 0x6a1a2c, 0.62)),
        blush: abgr(mixC(sk, 0xe05a4a, 0.3)),
        scar: abgr(0xb4524a),
        tat: ramp(0x2e4a5e),
      };
    m.sleeve = m.bare ? m.sk : m.top;
    m.covers = /tricorn|souwester|beanie|hood|feather|officer|bell|helm|lamp|captain|wide/.test(m.hatName || '');
    m.hidden = /helm|bell/.test(m.hatName || '');
    if (Object.prototype.hasOwnProperty.call(L, '_m')) L._m = m;
    else Object.defineProperty(L, '_m', { value: m, writable: true, enumerable: false, configurable: true });
    return m;
  }

  /* ---------- weapons ---------- */
  /** Draw weapon `w` held at H, pointing along W, with its edge toward E. */
  function weapon(w, H, W, E, s, id, stowed) {
    const c = ramp((id === OFF && w.c2) || w.c || '#cfd6e0', 'metal'),
      h = ramp(w.h || '#5a3b28'),
      g = ramp(w.g || '#d8a94a', 'metal'),
      P = (t, e = 0) => v3(H[0] + (W[0] * t + E[0] * e) * s, H[1] + (W[1] * t + E[1] * e) * s, H[2] + (W[2] * t + E[2] * e) * s),
      e3 = v3(E[0] * s, E[1] * s, E[2] * s),
      l = w.l || (w.k === 'twin' ? 15 : 17);
    if (w.k === 'buckler' && (id === OFF || w.two)) {
      // `two`: one on either arm, and either of them may be somewhere else at the moment
      if (id === OFF ? w.noL : w.noR) return;
      return plate(w, add(H, W, 1.3 * s), W, A.Ut, s, id);
    }
    switch (w.k) {
      case 'twin':
      case 'buckler':
      case 'blade': {
        cap(P(-2.2), P(1.2), 0.62 * s, 0.62 * s, h, id);
        ball(P(-2.6), 0.8 * s, g, id);
        if (w.lad) {
          cap(P(0), P(13), 0.6 * s, 0.5 * s, c, id);
          if (!stowed) ball(P(14.8, -0.5), 2.3 * s, c, id);
          break;
        }
        cap(P(1.6, -1.9), P(1.6, 1.9), 0.62 * s, 0.62 * s, g, id);
        if (w.cv) cap(P(1.6, 1.9), P(-1.6, 1.5), 0.36 * s, 0.36 * s, g, id);
        if (stowed) {
          const k = ramp('#33242a');
          cap(P(2), P(l), 1.15 * s, 0.8 * s, k, id);
          ball(P(l), 0.85 * s, g, id);
          break;
        }
        const n = 6,
          cv = (w.cv || 0) * 2.4,
          wd = w.w || 1.15;
        let a = P(2);
        for (let i = 1; i <= n; i++) {
          const t = i / n,
            q = P(2 + (l - 2) * t, -cv * t * t + cv * 0.25 * t),
            f = x => (x < 0.72 ? 1 + x * 0.25 * (w.cv ? 1 : 0) : (1 - x) * 3.6);
          bar(a, q, wd * f(t - 1 / n), Math.max(0.12, wd * f(t)), e3, c, id);
          a = q;
        }
        break;
      }
      case 'heavy':
        if (w.hammer) {
          cap(P(-6), P(16), 0.72 * s, 0.72 * s, h, id);
          cap(P(17, -4.6), P(17, 4.6), 3.3 * s, 3.3 * s, c, id);
          cap(P(17, -3), P(17, -2.4), 3.6 * s, 3.6 * s, g, id);
          cap(P(17, 2.4), P(17, 3), 3.6 * s, 3.6 * s, g, id);
        } else {
          cap(P(-6), P(4), 0.75 * s, 0.75 * s, h, id);
          ball(P(-6.4), 1 * s, g, id);
          cap(P(4.4, -2.6), P(4.4, 2.6), 0.8 * s, 0.8 * s, g, id);
          bar(P(5), P(20), 2.3, 2.7, e3, c, id);
          bar(P(20), P(25), 2.7, 0.3, e3, c, id);
          cap(P(6), P(19), 0.4 * s, 0.4 * s, ramp(shade(w.c || '#cfd6e0', -0.4), 'metal'), id);
        }
        break;
      case 'spear':
        cap(P(-14), P(18), 0.58 * s, 0.58 * s, h, id);
        ball(P(-14), 0.8 * s, g, id);
        if (w.harp) {
          bar(P(17.5), P(25), 0.9, 0.1, e3, c, id);
          cap(P(22), P(18.4, 2.6), 0.5 * s, 0.3 * s, c, id);
          cap(P(22), P(18.4, -2.6), 0.5 * s, 0.3 * s, c, id);
        } else {
          cap(P(17), P(18), 1.2 * s, 1 * s, g, id);
          bar(P(18), P(21), 0.7, 1.7, e3, c, id);
          bar(P(21), P(27), 1.7, 0.1, e3, c, id);
        }
        break;
      case 'gun':
        cap(P(0.4, -0.2), P(-1.4, -2.4), 0.85 * s, 0.7 * s, h, id);
        cap(P(0, 0.5), P(4, 0.5), 1.05 * s, 0.95 * s, h, id);
        cap(P(1, 0.9), P(w.l || 9, 0.9), 0.72 * s, 0.66 * s, c, id);
        cap(P((w.l || 9) - 0.6, 0.9), P((w.l || 9) + 0.2, 0.9), 1 * s, 1 * s, g, id);
        ball(P(1, 1.7), 0.55 * s, g, id);
        break;
      case 'staff':
        cap(P(-13), P(17), 0.6 * s, 0.6 * s, h, id);
        cap(P(16), P(18.5, 2.2), 0.6 * s, 0.4 * s, g, id);
        cap(P(16), P(18.5, -2.2), 0.6 * s, 0.4 * s, g, id);
        ball(P(20), 2.3 * s, ramp(w.c || '#7df9e9', 'glow'), id);
        break;
      case 'hook': {
        cap(P(-3), P(13), 0.75 * s, 0.75 * s, h, id);
        cap(P(12), P(14), 1.1 * s, 1.1 * s, g, id);
        let a = P(14);
        for (let i = 1; i <= 7; i++) {
          const q = i * 0.55,
            b = P(18 - Math.cos(q) * 4 + 0.2, -Math.sin(q) * 4.6);
          cap(a, b, lerp(1.15, 0.5, i / 7) * s, lerp(1.1, 0.35, i / 7) * s, c, id);
          a = b;
        }
        break;
      }
      case 'quill': {
        cap(P(-3), P(24), 0.45 * s, 0.35 * s, h, id);
        bar(P(8), P(14), 0.5, 2.7, e3, c, id);
        bar(P(14), P(22), 2.7, 2.1, e3, c, id);
        bar(P(22), P(27, 0.8), 2.1, 0.2, e3, c, id);
        break;
      }
      case 'rod':
        cap(P(-4), P(7), 0.62 * s, 0.55 * s, h, id);
        cap(P(7), P(32, 1.2), 0.42 * s, 0.22 * s, h, id);
        break;
      case 'mug':
        cap(P(-1.4), P(1.8), 1.7 * s, 1.7 * s, ramp(w.c || '#a5764a'), id);
        ball(P(2.4), 1.45 * s, ramp('#fff6dc'), id);
        break;
      case 'ladle':
        cap(P(-4.4), P(11), 0.5 * s, 0.42 * s, h, id);
        ball(P(12.6, -0.5), 2.05 * s, c, id);
        ball(P(12.9, 0.75), 1.45 * s, ramp(w.c2 || '#c9783a'), id);
        break;
      case 'letter': {
        // held by the bottom, with the flat of it toward whoever is reading
        const k = A.St[0] * W[0] + A.St[1] * W[1] + A.St[2] * W[2],
          S = RIG.nrm(v3(A.St[0] - W[0] * k, A.St[1] - W[1] * k, A.St[2] - W[2] * k));
        bar(P(0.4), P(5.6), 2.1, 2.1, v3(S[0] * s, S[1] * s, S[2] * s), ramp(w.c || '#fbf6e6'), id);
        ball(P(3.2), 0.7 * s, ramp(w.g || '#c0304a'), id);
        break;
      }
      case 'watch':
        cap(P(-1.6), P(-4.6, -0.8), 0.28 * s, 0.2 * s, g, id);
        ball(P(1.2), 1.75 * s, g, id);
        ball(P(2, 0.55), 1.25 * s, ramp('#fff6dc'), id);
        break;
      case 'hat': {
        // taken off, and held by the brim
        const S = v3(W[1] * E[2] - W[2] * E[1], W[2] * E[0] - W[0] * E[2], W[0] * E[1] - W[1] * E[0]);
        ell(P(1), W, E, S, 0.55 * s, 4.3 * s, 4.3 * s, ramp(w.c), id);
        ball(P(2.1), 2.5 * s, ramp(w.c), id);
        ell(P(1.5), W, E, S, 0.6 * s, 2.75 * s, 2.75 * s, ramp(w.g || '#d8a94a'), id);
        break;
      }
      case 'fiddle':
        // the bow; what it is drawn across is in the other hand, and under the chin
        cap(P(-2), P(15), 0.34 * s, 0.26 * s, h, id);
        cap(P(-0.6, -0.9), P(14.4, -0.6), 0.2 * s, 0.2 * s, ramp('#f6efdc'), id);
        break;
      case 'tool':
        cap(P(-2.6), P(7), 0.55 * s, 0.55 * s, h, id);
        cap(P(7, -2.6), P(7, 2.2), 1.35 * s, 1.35 * s, c, id);
        break;
      case 'axe':
        cap(P(-5), P(11), 0.6 * s, 0.6 * s, h, id);
        bar(P(9.6, 0.4), P(9.6, 4), 1, 2.6, v3(W[0] * s, W[1] * s, W[2] * s), c, id);
        break;
      case 'broom':
        if (w.snuff) {
          // a long pole with a small brass hat on the end of it, to put over a flame
          cap(P(-12), P(20), 0.5 * s, 0.42 * s, h, id);
          const T_ = P(20),
            d = hypot(W[0], W[1]) || 1,
            q = v3(T_[0] + (W[0] / d) * 2.6 * s, T_[1] + (W[1] / d) * 2.6 * s, T_[2] + 0.4 * s);
          cap(T_, q, 0.42 * s, 0.42 * s, g, id);
          cap(q, v3(q[0], q[1], q[2] - 2.6 * s), 0.5 * s, 1.7 * s, g, id);
          break;
        }
        cap(P(-10), P(10), 0.55 * s, 0.55 * s, h, id);
        bar(P(9), P(14.5), 1, 2.6, e3, ramp(w.c || '#d9b45a'), id);
        break;
      case 'sticks':
        cap(P(-2), P(13), 0.6 * s, 0.5 * s, h, id);
        ball(P(14), 1.45 * s, c, id);
        break;
    }
  }
  /** A round shield around C with its face turned along N; `up` is which way its picture stands. Look: s face, s2 the other colour, sg metal of the rim, sr radius, sp pattern. */
  function plate(w, C, N, up, s, id) {
    const r = (w.sr || 5.2) * s,
      k = up[0] * N[0] + up[1] * N[1] + up[2] * N[2],
      flat = Math.abs(k) > 0.94,
      a = flat ? v3(1, 0, 0) : up,
      q = flat ? N[0] : k,
      U = RIG.nrm(v3(a[0] - N[0] * q, a[1] - N[1] * q, a[2] - N[2] * q)),
      S = v3(U[1] * N[2] - U[2] * N[1], U[2] * N[0] - U[0] * N[2], U[0] * N[1] - U[1] * N[0]),
      m = ramp(w.s || '#8a5a34', w.sm ? 'metal' : undefined),
      m2 = ramp(w.s2 || css(shade(w.s || '#8a5a34', -0.16)), w.sm ? 'metal' : undefined),
      rim = ramp(w.sg || w.g || '#b9bfca', 'metal'),
      back = ramp('#8a6238'),
      p = w.sp;
    ell(C, N, S, U, 1.5 * s, r, r, m, id, (f, x, y) => {
      if (f < -0.12) return back;
      const d = x * x + y * y;
      if (d > 0.7) return rim;
      if (p === 'cask') return ((x + 1) * 3) % 1 < 0.16 ? m2 : Math.abs(y) > 0.4 && Math.abs(y) < 0.56 ? rim : m;
      if (p === 'half') return x > 0 ? m2 : m;
      if (p === 'star') return Math.sqrt(d) < 0.3 + 0.42 * Math.abs(Math.cos(2 * Math.atan2(y, x))) ** 5 ? m2 : m;
      if (p === 'lamp') return ((Math.atan2(y, x) * 8) / Math.PI + 16) % 2 < 1 ? m2 : m;
      return d > 0.3 && d < 0.42 ? m2 : m;
    });
    ball(add(C, N, 1.15 * s), (p === 'lamp' ? 2 : 1.4) * s, p === 'lamp' ? ramp(w.s2, 'glow') : rim, id);
  }
  const NO = ['#..#..##.', '##.#.#..#', '#.##.#..#', '#..#.#..#', '#..#..##.'];
  /** The shutter of a pay window, held by the bars on the back of it: C between the hands, its face along the left hand's direction and its top
   *  along the right's. Look: s boards, s2 what is painted on them, sg iron; `tal` how many scratches it has; `open` 0..1 the hatch. */
  function shutter(w, H, s) {
    const N = A.O,
      k = A.W[0] * N[0] + A.W[1] * N[1] + A.W[2] * N[2],
      U = RIG.nrm(v3(A.W[0] - N[0] * k, A.W[1] - N[1] * k, A.W[2] - N[2] * k)),
      S = v3(U[1] * N[2] - U[2] * N[1], U[2] * N[0] - U[0] * N[2], U[0] * N[1] - U[1] * N[0]),
      b = ramp(w.s),
      b2 = ramp(css(shade(w.s, 0.14))),
      gap = ramp(css(shade(w.s, -0.5))),
      iron = ramp(w.sg, 'metal'),
      paint = ramp(w.s2),
      chalk = ramp('#fbf6e6', 'glow'),
      hole = ramp('#0a0610', 'glow'),
      back = ramp('#7a5a3c'),
      n = w.tal | 0,
      wide = 7.4,
      high = 11.6,
      // swung down flat it is held by the near edge, and the rest of it is out in front
      far = clamp(-N[2] * 1.2 - 0.2, 0, 1) * high * 0.8,
      C = v3(H[0] + (N[0] * 1.7 + U[0] * far) * s, H[1] + (N[1] * 1.7 + U[1] * far) * s, Math.max(0.7 * s, H[2] + (N[2] * 1.7 + U[2] * far) * s));
    ell(C, N, S, U, 1.5 * s, (wide / 0.707) * s, (high / 0.707) * s, b, OFF, (f, x, y) => {
      x /= 0.707;
      y /= 0.707;
      if (x > 1 || x < -1 || y > 1 || y < -1) return null;
      if (f < 0) return Math.abs(y) > 0.5 && Math.abs(y) < 0.66 ? iron : back;
      const X = -x * wide, // read from the front
        Y = y * high;
      if (Math.abs(X) > wide - 0.7 || Math.abs(Y) > high - 0.7) return iron;
      // the hatch, where the money came out of, some weeks
      if (Math.abs(X) < 3.7 && Y > 4.1 && Y < 9) {
        if (Math.abs(X) > 3.1 || Y < 4.7 || Y > 8.4) return iron;
        if (w.open) return hole;
        return Y > 6.3 && Y < 6.9 ? iron : b2;
      }
      if (Y > 1.7 && Y < 2.9) return Math.abs(((X + 100) % 2.6) - 1.3) < 0.36 && Y > 2 && Y < 2.6 ? gap : iron;
      if (Y < -9.1 && Y > -10.2) return iron;
      // nine at the most: four, and one across, and four
      if (n && Y < -5 && Y > -8.6) {
        const i = Math.floor((X + 5.6) / 1.24),
          q = (((X + 5.6) % 1.24) + 1.24) % 1.24;
        if (i >= 0 && i < 9 && (i < 4 ? i < n : i > 4 ? i < n : 0) && q > 0.3 && q < 0.86) return chalk;
        if (n > 4 && X < 0.2 && Math.abs((X + 5.6) * 0.62 - 1.8 - (Y + 6.8) * 1) < 0.42) return chalk;
      }
      const l = NO[Math.floor((1.1 - Y) / 1.12)];
      if (l && l[Math.floor((X + 5.05) / 1.12)] === '#') return paint;
      return Math.abs(((X + 100) % 3.7) - 1.85) < 0.24 ? gap : ((X + 100) / 3.7) & 1 ? b : b2;
    });
  }
  /** A boot to fight in, on the leg between the knee and the ankle. Look: c the boot, g trim, so sole, wr cloth round the calf, bs how big,
   *  rb ribbons at the knee, wg little wings at the ankle, hl a heel, wd it is made of wood, gl it shines. `off`: nobody is standing in it. */
  function ironBoot(w, kn, an, he, to, s, id, pull, tm, off) {
    const f = RIG.nrm(v3(to[0] - he[0], to[1] - he[1], to[2] - he[2])),
      l = v3(kn[0] - an[0], kn[1] - an[1], kn[2] - an[2]),
      k = l[0] * f[0] + l[1] * f[1] + l[2] * f[2],
      u = RIG.nrm(v3(l[0] - f[0] * k, l[1] - f[1] * k, l[2] - f[2] * k)),
      z = (w.bs || 1) * s,
      m = ramp(w.c, w.wd ? undefined : w.gl ? 'glow' : 'metal'),
      g = ramp(w.g, 'metal'),
      sole = ramp(w.so || css(shade(w.c, -0.42)), 'metal'),
      a = pt(he, f, -0.35 * z, u, 0.1 * z, u, 0),
      b = pt(to, f, 0.75 * z, u, 0.12 * z, u, 0);
    if (w.wr && off) cap(an, pt(an, u, 1.1 * z, f, -0.2 * z, u, 0), 1.7 * z, 1.75 * z, m, id);
    else if (w.wr) {
      // strips of cloth, and the leg of whoever could not afford the rest of the boot
      const c = ramp(w.wr),
        d = ramp(css(shade(w.wr, -0.2)));
      for (let i = 0; i < 4; i++) cap(mix3(kn, an, 0.36 + i * 0.16), mix3(kn, an, 0.48 + i * 0.16), (1.86 - i * 0.07) * s, (1.8 - i * 0.07) * s, i & 1 ? d : c, id);
    } else {
      const q = mix3(kn, an, off ? 0.42 : 0.2);
      cap(q, an, 1.98 * z, 1.7 * z, m, id);
      if (!off) cap(q, mix3(kn, an, 0.24), 2.22 * z, 2.18 * z, g, id);
      if (w.st) cap(mix3(kn, an, 0.72), mix3(kn, an, 0.76), 1.94 * z, 1.94 * z, ramp(w.st), id);
    }
    cap(a, b, 1.6 * z, 1.52 * z, m, id);
    cap(pt(a, f, -0.1 * z, u, -0.95 * z, u, 0), pt(b, f, 0.15 * z, u, -0.95 * z, u, 0), 1.02 * z, 0.98 * z, sole, id);
    ball(pt(b, f, 0.72 * z, u, 0.02 * z, u, 0), 1.16 * z, g, id);
    if (off) {
      // the way in
      const S = v3(f[1] * u[2] - f[2] * u[1], f[2] * u[0] - f[0] * u[2], f[0] * u[1] - f[1] * u[0]),
        dark = ramp('#0a0610', 'glow');
      ell(w.wr ? pt(an, u, 2.3 * z, f, -0.2 * z, u, 0) : pt(kn, u, -0.7 * z, u, 0, u, 0), f, S, u, 2.4 * z, 2.2 * z, 0.9 * z, w.wr ? m : g, id, (x, y) => (x * x + y * y < 0.62 ? dark : w.wr ? m : g));
    }
    if (w.hl) cap(pt(a, f, -0.3 * z, u, -0.8 * z, u, 0), pt(a, f, -0.3 * z, u, -2 * z, u, 0), 0.85 * z, 0.62 * z, g, id);
    if (w.rb) {
      const r = ramp(w.rb),
        q = pt(mix3(kn, an, 0.3), f, -1.8 * z, u, 0, u, 0),
        wv = Math.sin((tm || 0) * 6 + id);
      for (const [n, sd] of [[4.6, 1], [3.6, -1]]) {
        const e = v3(q[0] - f[0] * 1.2 * s + pull[0] * 0.9, q[1] - f[1] * 1.2 * s + pull[1] * 0.9 + sd * 0.7 * s, q[2] + (pull[2] || 0) * 0.6 - n * s + (Math.abs(pull[0]) + Math.abs(pull[1])) * 0.5 + wv * 0.4 * sd * s);
        cap(q, e, 0.72 * s, 0.42 * s, r, id);
      }
    }
    if (w.wg) {
      const r = ramp(w.wg, 'glow'),
        fl = 0.5 + 0.5 * Math.sin((tm || 0) * 9 + id);
      for (let i = 0; i < 3; i++) cap(pt(an, f, -1.5 * z, u, (0.9 + i * 0.5) * z, u, 0), pt(an, f, (-3.7 - i * 0.7) * z, u, (1.2 + i * (1 + fl * 0.9)) * z, u, 0), 0.62 * z, 0.3 * z, r, id);
    }
  }
  /* ---------- chain and anchor ---------- */
  const PITCH = 2.15; // from one link to the next
  const side = (T, k) => {
    // two directions across a line: k 0 the level one, 1 the other
    const f = Math.abs(T[2]) > 0.94,
      l = f ? Math.hypot(T[0], T[2]) || 1 : Math.hypot(T[0], T[1]) || 1,
      X = f ? v3(T[2] / l, 0, -T[0] / l) : v3(-T[1] / l, T[0] / l, 0);
    return k ? v3(T[1] * X[2] - T[2] * X[1], T[2] * X[0] - T[0] * X[2], T[0] * X[1] - T[1] * X[0]) : X;
  };
  /** Links along `f(t)`, `len` long. They are counted from the far end, so that they come out of the hand one after the other. */
  function links(f, len, s, m, id) {
    const st = (PITCH * s) / Math.max(0.1, len),
      gap = (x, y) => (x * x * 1.5 + y * y < 0.3 ? null : m);
    let b = f(1);
    for (let i = 0, t = 1; t > 0.02 && i < 64; i++) {
      t = Math.max(0, t - st);
      const a = f(t),
        T = v3(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
        l = Math.hypot(T[0], T[1], T[2]) || 0.01;
      T[0] /= l;
      T[1] /= l;
      T[2] /= l;
      ell(mix3(a, b, 0.5), T, side(T, i & 1), side(T, 1 - (i & 1)), l * 0.5 + 0.6 * s, 0.98 * s, 0.4 * s, m, id, gap);
      b = a;
    }
  }
  /** The anchor: its ring at P, pointing along W, arms spread toward E. Look: v killick (a stone in a wooden fork), claw (four hooks), or an anchor as everybody draws it. */
  function anchor(w, P, W, E, s, id) {
    const z = (w.z || 1) * s,
      S = v3(W[1] * E[2] - W[2] * E[1], W[2] * E[0] - W[0] * E[2], W[0] * E[1] - W[1] * E[0]),
      at = (t, e, q = 0) => pt(P, W, t * z, E, e * z, S, q * z),
      c = ramp(w.c || '#8b95a6', 'metal'),
      g = ramp(w.g || '#b9bfca', 'metal'),
      h = ramp(w.h || '#6b4a30');
    ell(at(0.5, 0), W, E, S, 1.7 * z, 1.6 * z, 0.5 * z, g, id, (x, y) => (x * x + y * y < 0.34 ? null : g));
    if (w.v === 'killick') {
      const r = ramp(w.c || '#8f929c');
      for (const q of [-1, 1]) {
        cap(at(1.6, 0.4 * q), at(5.4, 2.7 * q), 0.72 * z, 0.72 * z, h, id);
        cap(at(5.4, 2.7 * q), at(10, 2 * q), 0.72 * z, 0.62 * z, h, id);
      }
      ell(at(6, 0), W, E, S, 3.7 * z, 2.5 * z, 2.3 * z, r, id, (x, y, u) => (Math.abs(x - 0.26) < 0.1 || Math.abs(x + 0.4) < 0.1 ? g : r));
      cap(at(9.5, -5.2), at(9.5, 5.2), 0.8 * z, 0.8 * z, h, id);
      for (const q of [-1, 1]) cap(at(9.5, 5.2 * q), at(8.2, 6.6 * q), 0.76 * z, 0.3 * z, h, id);
      cap(at(9.5, 0, -3.6), at(9.5, 0, 3.6), 0.7 * z, 0.7 * z, h, id);
      return;
    }
    const claw = w.v === 'claw',
      R = claw ? 3.9 : 5.3, // the arms are part of a circle, and this is how large it is
      top = 10 - R,
      p = (a, q, u) => at(top + R * Math.cos(a), claw && u ? 0 : R * Math.sin(a) * q, claw && u ? R * Math.sin(a) * q : 0);
    cap(at(1.4, 0), at(9.8, 0), 0.82 * z, 1.1 * z, c, id);
    if (!claw) {
      cap(at(2.9, 0, -4.4), at(2.9, 0, 4.4), 0.82 * z, 0.82 * z, h, id);
      for (const q of [-1, 1]) ball(at(2.9, 0, 4.6 * q), 1.05 * z, g, id);
    } else cap(at(3, 0), at(4, 0), 1.3 * z, 1.3 * z, g, id);
    for (let u = 0; u <= (claw ? 1 : 0); u++)
      for (const q of [-1, 1]) {
        const n = 4,
          far = claw ? 1.95 : 1.28;
        for (let i = 0; i < n; i++) cap(p((i / n) * far, q, u), p(((i + 1) / n) * far, q, u), lerp(claw ? 0.92 : 1.2, claw ? 0.5 : 0.8, i / n) * z, lerp(claw ? 0.92 : 1.2, claw ? 0.32 : 0.8, (i + 1) / n) * z, c, id);
        if (claw) continue;
        // the palm of it, and the bill beyond
        const a = 1.12,
          C = p(a, q),
          T = v3(W[0] * -Math.sin(a) + E[0] * Math.cos(a) * q, W[1] * -Math.sin(a) + E[1] * Math.cos(a) * q, W[2] * -Math.sin(a) + E[2] * Math.cos(a) * q),
          N = v3(W[0] * Math.cos(a) + E[0] * Math.sin(a) * q, W[1] * Math.cos(a) + E[1] * Math.sin(a) * q, W[2] * Math.cos(a) + E[2] * Math.sin(a) * q);
        ell(add(C, N, -0.5 * z), T, S, N, 2.5 * z, 2 * z, 0.75 * z, c, id);
        cap(p(1.28, q), p(1.72, q), 0.95 * z, 0.16 * z, w.tip ? ramp(w.tip, 'glow') : c, id);
      }
    if (w.co) {
      // what has grown on it down there
      const r = [ramp(w.co), ramp(shade(w.co, 0.28)), ramp('#f1ead6')];
      for (const [t, e, q, k] of [[4.6, 0.8, 0.5, 0], [5.6, -0.9, 0.4, 1], [7.4, 0.9, 0.7, 2], [8.9, 1.8, 0.9, 0], [9.2, -2.4, 0.8, 1], [3.1, 0.3, 3, 0], [3.2, 0.5, -2.6, 2], [8.4, -0.4, 1.2, 0]]) ball(at(t, e, q), (0.85 - k * 0.12) * z, r[k], id);
      for (const q of [-1, 1]) cap(at(8.8, 2.6 * q, 0.6), at(7, 3.6 * q, 1.4), 0.5 * z, 0.3 * z, r[0], id);
    }
    if (w.bd) for (const t of [4.8, 6.4, 8]) ell(at(t, 0), W, E, S, 0.55 * z, 1.5 * z, 1.5 * z, ramp(w.bd, 'metal'), id);
  }
  const YON = [0, 0, 0, 1];
  /** The end of a long chain has to be where the game says it is, and the game measures the ground in its own way: which way it is drawn, and (the fourth number) how much longer. */
  function yonder(W) {
    const h = Math.hypot(W[0], W[1]),
      y = W[1] * 1.48,
      q = h < 0.01 ? 1 : h / Math.hypot(W[0], y);
    YON[0] = W[0] * q;
    YON[1] = y * q;
    YON[2] = W[2];
    YON[3] = 1 / Math.sqrt(1 - 0.61 * YON[1] * YON[1]);
    return YON;
  }
  /** What the hands have hold of: so much chain, with the weight of the thing at the end of it. `o.lone` the anchor is somewhere else, `o.cast` so is most of the chain. */
  function tackle(w, s, o) {
    const m = ramp(w.cc || '#9aa3b2', 'metal'),
      H = J.haR,
      Y = yonder(A.W),
      W = v3(Y[0], Y[1], Y[2]),
      len = Math.max(0.4, o.ch || 0) * s * Y[3],
      dt = o.tm - (o.ct || 0);
    // how fast it goes round, and how fast it is being pulled in
    if (!o.cw) (o.cw = [W[0], W[1], W[2]]), (o.cv = [0, 0, 0]), (o.cr = 0), (o.cl = len);
    if (dt > 0.0005 && dt < 0.12) {
      const k = Math.min(1, dt * 34);
      for (let i = 0; i < 3; i++) o.cv[i] += ((W[i] - o.cw[i]) / dt - o.cv[i]) * k;
      o.cr += (clamp((o.cl - len) / dt / 260, 0, 1) - o.cr) * Math.min(1, dt * 16);
    } else if (Math.abs(dt) > 0.0005) (o.cv[0] = o.cv[1] = o.cv[2] = 0), (o.cr = 0);
    for (let i = 0; i < 3; i++) o.cw[i] = W[i];
    o.cl = len;
    o.ct = o.tm;
    const v = Math.hypot(o.cv[0], o.cv[1], o.cv[2]) || 0.001,
      bow = (clamp(v * 0.012, 0, 0.2) * len) / v,
      hang = 1 - W[2] * W[2],
      sag = Math.min(9 * s, len * 0.13) * (1 - Math.min(1, v / 5)) * hang,
      low = 0.95 * s,
      f = t => {
        const k = 4 * t * (1 - t),
          r = Math.sin(t * 13 - o.tm * 31) * 2.4 * o.cr * k * s;
        return v3(
          H[0] + W[0] * len * t + o.cv[0] * bow * k + A.E[0] * r + o.g[0] * k * 0.16,
          H[1] + W[1] * len * t + o.cv[1] * bow * k + A.E[1] * r + o.g[1] * k * 0.16,
          Math.max(o.flying ? -99 : low, H[2] + W[2] * len * t + o.cv[2] * bow * k - sag * k + A.E[2] * r),
        );
      };
    if (o.cast) return cuffs(s, o, m, H, low);
    links(f, len, s, m, WPN);
    const P = f(1),
      Q = f(0.8),
      D = RIG.nrm(v3(W[0] * 0.4 * len + (P[0] - Q[0]) * 3, W[1] * 0.4 * len + (P[1] - Q[1]) * 3, W[2] * 0.4 * len + (P[2] - Q[2]) * 3));
    if (W[2] < -0.5) {
      // nobody is swinging it: whatever way the chain comes, the anchor hangs straight down
      const k = (1 - Math.min(1, v / 5)) * Math.min(1, (-0.5 - W[2]) * 6);
      D[0] *= 1 - k;
      D[1] *= 1 - k;
      D[2] -= k;
      RIG.nrm(D);
    }
    if (o.lone) ball(add(P, D, 0.8 * s), 1.7 * s, ramp(w.g || '#b9bfca', 'metal'), WPN);
    else {
      // flat on the ground it lies on one of its arms; in the air they stand upright
      const e = D[2],
        E = Math.abs(e) > 0.97 ? side(D, 0) : RIG.nrm(v3(-D[0] * e, -D[1] * e, 1 - e * e));
      if (!w.lay && Math.abs(e) > 0.9) anchor(w, P, D, RIG.nrm(add(side(D, 0), A.S, 0.2)), s, WPN);
      else anchor(w, P, D, E, s, WPN);
    }
    cuffs(s, o, m, H, low);
  }
  /** The rest of the chain: over to the other hand, and round that arm. */
  function cuffs(s, o, m, H, low) {
    const L = J.haL,
      gap = Math.hypot(H[0] - L[0], H[1] - L[1], H[2] - L[2]);
    if ((o.gr || 0) < 0.5) {
      const all = 15 * s,
        drop = Math.sqrt(Math.max(0, all * all - gap * gap)) * 0.5;
      links(t => {
        const k = 4 * t * (1 - t);
        return v3(lerp(H[0], L[0], t) + o.g[0] * k * 0.5, lerp(H[1], L[1], t) + o.g[1] * k * 0.5, Math.max(low, lerp(H[2], L[2], t) - drop * k + o.g[2] * k * 0.4));
      }, Math.max(gap, all * 0.92), s * 0.86, m, OFF);
    } else {
      const tail = 8 * s;
      links(t => v3(H[0] + o.g[0] * t * 0.9 - A.F[0] * 2 * s * t, H[1] + o.g[1] * t * 0.9 - A.F[1] * 2 * s * t, Math.max(low, H[2] - tail * t + Math.hypot(o.g[0], o.g[1]) * t * 0.4)), tail, s * 0.86, m, OFF);
    }
    const X = RIG.nrm(v3(L[0] - J.elL[0], L[1] - J.elL[1], L[2] - J.elL[2]));
    for (const q of [0.28, 0.52, 0.76]) ell(mix3(J.elL, L, q), side(X, 0), side(X, 1), X, 1.72 * s, 1.72 * s, 0.5 * s, m, OFF);
  }
  /** Put away: the anchor across the back, its chain over one shoulder and under the other arm. */
  function slung(w, s, b) {
    const m = ramp(w.cc || '#9aa3b2', 'metal'),
      C = pt(J.N, A.Ut, -3.6 * s, A.Ft, 0, A.St, 0);
    links(t => {
      const a = t * TAU,
        x = Math.sin(a),
        y = Math.cos(a);
      return pt(C, A.Ft, y * 3.5 * b * s, A.St, x * 4.1 * b * s, A.Ut, (x * 4 + 0.5) * s);
    }, 29 * s, s * 0.9, m, OFF);
    const W = RIG.nrm(v3(A.St[0] * -0.5 - A.Ut[0] * 0.8, A.St[1] * -0.5 - A.Ut[1] * 0.8, A.St[2] * -0.5 - A.Ut[2] * 0.8)),
      E = v3(A.Ft[1] * W[2] - A.Ft[2] * W[1], A.Ft[2] * W[0] - A.Ft[0] * W[2], A.Ft[0] * W[1] - A.Ft[1] * W[0]);
    anchor(w, pt(C, A.Ft, (-4.6 * b - 0.4) * s, A.St, 3 * s, A.Ut, 5 * s), W, RIG.nrm(E), s * 0.94, WPN);
  }
  /** A whip has no fixed shape: it trails behind the hand that swings it. */
  function whip(w, H, W, E, s, o, id) {
    const c = ramp(w.c || '#6f9a45'),
      g = ramp(w.g || '#e4572e'),
      h = ramp(w.h || '#5a3b28');
    cap(H, add(H, W, 3 * s), 0.7 * s, 0.7 * s, h, id);
    let a = add(H, W, 3 * s);
    const n = 13,
      cr = o.crack || 0;
    for (let i = 1; i <= n; i++) {
      const t = i / n,
        r = 3 + t * 27 * (0.55 + cr * 0.45),
        wv = Math.sin(t * 7 - o.tm * 9) * t * 2.6 * (1 - cr * 0.7),
        b = v3(
          H[0] + (W[0] * r + E[0] * wv) * s + o.g[0] * t * 2,
          H[1] + (W[1] * r + E[1] * wv) * s + o.g[1] * t * 2,
          Math.max(0.6, H[2] + (W[2] * r + E[2] * wv) * s - t * t * 9 * (1 - cr) * s),
        );
      cap(a, b, lerp(0.75, 0.35, t) * s, lerp(0.7, 0.3, t) * s, i % 3 === 0 ? g : c, id);
      a = b;
    }
  }
  /** Two gauntlets; anything else is drawn in the hand. */
  function arms(L, M, s, o, w) {
    if (!w || w.k === 'none') return;
    if (w.k === 'fists' || w.k === 'kicks') return;
    if (o.stow) {
      const { Fp, Sp } = A,
        U = A.U,
        B = J.N;
      if (/tool|mug|ladle|bowl|hat|letter|watch|fiddle/.test(w.k)) return;
      if (w.k === 'anchor') return o.lone ? undefined : slung(w, s, L.build || 1);
      if (w.k === 'twin') {
        // one over each shoulder, crossed
        for (const sd of [1, -1])
          weapon(w, pt(B, A.Ft, -3.4 * s, A.St, 3.3 * sd * s, A.Ut, 1.6 * s), RIG.nrm(v3(A.St[0] * -0.62 * sd - A.Ut[0] * 0.78, A.St[1] * -0.62 * sd - A.Ut[1] * 0.78, A.St[2] * -0.62 * sd - A.Ut[2] * 0.78)), A.St, s, sd > 0 ? WPN : OFF, true);
        return;
      }
      if (/heavy|spear|staff|hook|rod|axe|broom/.test(w.k)) {
        const k = w.k === 'heavy' ? 0.62 : 0.74,
          W = RIG.nrm(v3(A.St[0] * -0.52 + A.Ut[0] * -k, A.St[1] * -0.52 + A.Ut[1] * -k, A.St[2] * -0.52 + A.Ut[2] * -k)),
          r = w.k === 'heavy' ? 6 : 2,
          H = pt(B, A.Ft, -3.5 * s, A.St, (w.k === 'heavy' ? 4 : 1.4) * s, A.Ut, (w.k === 'heavy' ? 3.4 : -4) * s);
        weapon(w, w.k === 'heavy' ? H : add(H, W, -r * s), W, A.St, s, WPN, true);
      } else {
        const sd = w.k === 'gun' || w.k === 'whip' ? 1 : -1,
          H = pt(J.H, Fp, 1.1 * s, Sp, 3.1 * (L.build || 1) * sd * s, U, 1.2 * s),
          W = RIG.nrm(w.k === 'gun' ? v3(Fp[0] * -0.25 - U[0], Fp[1] * -0.25 - U[1], Fp[2] * -0.25 - U[2]) : v3(Fp[0] * -0.55 + Sp[0] * sd * 0.12 - U[0] * 0.8, Fp[1] * -0.55 + Sp[1] * sd * 0.12 - U[1] * 0.8, Fp[2] * -0.55 + Sp[2] * sd * 0.12 - U[2] * 0.8));
        if (w.k === 'whip') {
          for (let i = 0; i < 9; i++)
            ball(pt(H, Fp, Math.cos(i * 0.7) * 1.6 * s, Sp, 0.5 * s, U, (Math.sin(i * 0.7) * 1.8 - 1.4) * s), 0.6 * s, ramp(i % 3 ? w.c : w.g || '#e4572e'), WPN);
        } else weapon(w, H, W, U, s, WPN, true);
      }
      if (w.k === 'buckler' && !o.lone) plate(w, pt(B, A.Ft, -3.5 * s, A.Ut, -2.4 * s, A.St, 0), v3(-A.Ft[0], -A.Ft[1], -A.Ft[2]), A.Ut, s, OFF);
      return;
    }
    if (o.empty) return;
    if (!o.flying) RIG.ground(1);
    if (w.gate) return shutter(w, v3((J.haL[0] + J.haR[0]) / 2, (J.haL[1] + J.haR[1]) / 2, (J.haL[2] + J.haR[2]) / 2), s), void RIG.ground(0);
    if (w.k === 'anchor') return tackle(w, s, o), void RIG.ground(0);
    if (w.k === 'bowl') {
      // something hot in the left hand, and a spoon in the right
      const H = J.haL,
        C = v3(H[0] + A.F[0] * 0.8 * s, H[1] + A.F[1] * 0.8 * s, H[2] + 1.9 * s),
        wood = ramp(w.c || '#b08250');
      ell(C, A.F, A.S, A.U, 3 * s, 3 * s, 2.5 * s, wood, OFF, (f, x, u) => (u > 0.12 ? null : wood));
      ell(v3(C[0], C[1], C[2] + 0.2 * s), A.F, A.S, A.U, 2.7 * s, 2.7 * s, 0.4 * s, ramp(w.c2 || '#d98a3a'), OFF);
      cap(J.haR, add(J.haR, A.W, 3.4 * s), 0.36 * s, 0.3 * s, ramp('#d8c49a'), WPN);
      ball(add(J.haR, A.W, 4 * s), 0.75 * s, ramp('#d8c49a'), WPN);
      return void RIG.ground(0);
    }
    if (w.k === 'fiddle') {
      const H = J.haL,
        N = pt(J.N, A.Ft, 2.3 * s, A.St, -2.2 * s, A.Ut, -0.2 * s),
        D = RIG.nrm(v3(N[0] - H[0], N[1] - H[1], N[2] - H[2])),
        q = t => add(H, D, t * s),
        S_ = RIG.nrm(v3(D[1], -D[0], 0)),
        U_ = v3(D[1] * S_[2] - D[2] * S_[1], D[2] * S_[0] - D[0] * S_[2], D[0] * S_[1] - D[1] * S_[0]),
        up = U_[2] < 0 ? v3(-U_[0], -U_[1], -U_[2]) : U_,
        L = hypot(N[0] - H[0], N[1] - H[1], N[2] - H[2]) / s,
        wood = ramp(w.c || '#a8542c'),
        dark = ramp('#2a1c20');
      cap(q(-1.2), q(L - 4), 0.42 * s, 0.42 * s, dark, OFF);
      ell(q(L - 4.4), D, S_, up, 1.9 * s, 1.75 * s, 0.75 * s, wood, OFF);
      ell(q(L - 1.7), D, S_, up, 2.1 * s, 2.25 * s, 0.8 * s, wood, OFF);
    }
    if (w.k === 'whip') whip(w, J.haR, A.W, A.E, s, o, WPN);
    else weapon(w, J.haR, A.W, A.E, s, WPN);
    if (w.book) {
      // an open ledger, resting on the left hand
      const H = J.haL,
        F = v3(A.Ft[0] * s, A.Ft[1] * s, A.Ft[2] * s),
        q = (a, b) => pt(H, A.St, a * s, A.Ut, b * s, A.Ft, 1.2 * s);
      for (const sd of [-1, 1]) {
        bar(q(0, 0.2), q(3.9 * sd, 1.3), 3.3, 3.3, F, ramp(w.book), OFF);
        bar(q(0, 0.9), q(3.5 * sd, 2), 2.8, 2.8, F, ramp('#f3ead6'), OFF);
      }
    } else if (w.k === 'buckler') {
      if (o.lone) return void RIG.ground(0); // it is out there somewhere, on its way back
      if (A.O[2] < -0.85) {
        // face down and stood upon
        const F = [J.toR, J.toL, J.heR, J.heL],
          m = i => (F[0][i] + F[1][i] + F[2][i] + F[3][i]) / 4;
        plate(w, v3(m(0), m(1), Math.max(1.1 * s, Math.min(J.toR[2], J.toL[2], J.heR[2], J.heL[2]) - 0.7 * s)), A.O, A.F, s, OFF);
      } else weapon(w, J.haL, A.O, A.E, s, OFF);
    } else if (w.dual || w.k === 'twin') weapon(w, J.haL, A.O, A.E, s, OFF);
    else if (w.k === 'gun') weapon({ k: 'blade', c: '#cfd6e0', h: w.h, g: w.g, l: 9, w: 0.8 }, J.haL, A.O, A.E, s, OFF);
    RIG.ground(0);
  }

  /* ---------- head ---------- */
  let hr = 4.5; // head radius of the figure being drawn, in world units
  const hp = (f, s, u) => pt(J.C, A.Fh, f * hr, A.Sh, s * hr, A.Uh, u * hr);
  const HAIRLINE = {
    cropped: [0.44, 0.13, 5, -0.08, -0.5],
    swept: [0.52, 0.03, 3, -0.08, -0.5],
    long: [0.4, 0.09, 4, -0.38, -0.95],
    tail: [0.46, 0.08, 4, 0.02, -0.4],
    curls: [0.42, 0.13, 4, -0.12, -0.6],
    spikes: [0.46, 0.2, 5, 0, -0.42],
    bun: [0.54, 0.02, 2, 0.06, -0.3],
    braids: [0.5, 0.05, 2, 0, -0.55],
    mohawk: [0.42, 0, 1, 0.04, -0.4],
    bob: [0.34, 0.06, 5, -0.62, -0.8],
    undercut: [0.5, 0.06, 3, 0.04, -0.4],
    dreads: [0.46, 0.08, 4, -0.1, -0.6],
    shaggy: [0.34, 0.2, 5, -0.4, -0.75],
    topknot: [0.52, 0.02, 2, 0.04, -0.36],
  };
  function hairline(h) {
    const [f0, amp, n, side, back] = h;
    return (f, s, u) => {
      const a = Math.abs(Math.atan2(s, f)),
        z = a < 0.85 ? f0 : a < 1.45 ? lerp(f0, side, (a - 0.85) / 0.6) : lerp(side, back, Math.min(1, (a - 1.45) / 1.1)),
        q = ((a * n) / 1.6) % 1;
      return u > z - amp * (1 - Math.abs(q * 2 - 1));
    };
  }
  function hair(L, M, o) {
    const H = L.hair || 'cropped';
    if (H === 'bald' || M.hidden) return;
    const m = M.hair,
      G = o.g,
      line = hairline(HAIRLINE[H] || HAIRLINE.cropped),
      cov = M.covers,
      b = (f, s, u, r) => !(cov && u > 0.42) && ball(hp(f, s, u), r * hr, m, HAIR),
      // a lock from one point of the head to another; w is how freely its tip swings
      l = (a, c, r0, r1, w = 0) => {
        if (cov && a[2] > 0.5) return;
        const e = hp(...c);
        e[0] += G[0] * w;
        e[1] += G[1] * w;
        e[2] += G[2] * w;
        cap(hp(...a), e, r0 * hr, r1 * hr, m, HAIR);
        return e;
      },
      chain = (a, segs, r0, r1, w, len) => {
        // hangs from point a of the head, falling with gravity
        let q = hp(...a);
        for (let i = 1; i <= segs; i++) {
          const t = i / segs,
            e = v3(q[0] + G[0] * w * t, q[1] + G[1] * w * t, q[2] - (len / segs) * hr + G[2] * w * t);
          const k = (e[0] - q[0]) ** 2 + (e[1] - q[1]) ** 2 + (e[2] - q[2]) ** 2,
            f = ((len / segs) * hr) / Math.sqrt(k);
          e[0] = q[0] + (e[0] - q[0]) * f;
          e[1] = q[1] + (e[1] - q[1]) * f;
          e[2] = q[2] + (e[2] - q[2]) * f;
          cap(q, e, lerp(r0, r1, (i - 1) / segs) * hr, lerp(r0, r1, t) * hr, m, HAIR);
          q = e;
        }
        return q;
      };
    if (H === 'mohawk' || H === 'undercut' || H === 'topknot') {
      const top = H !== 'mohawk';
      ell(J.C, A.Fh, A.Sh, A.Uh, 1.04 * hr, 1.03 * hr, 1.05 * hr, M.stub, HEAD, (f, s, u) => (line(f, s, u) ? (top && u > 0.42 ? m : M.stub) : null));
    } else ell(J.C, A.Fh, A.Sh, A.Uh, 1.1 * hr, 1.09 * hr, 1.12 * hr, m, HAIR, (f, s, u) => (line(f, s, u) ? m : null));
    switch (H) {
      case 'cropped':
        l([0.7, 0.1, 0.78], [1.04, 0.42, 0.52], 0.3, 0.1);
        l([0.7, -0.2, 0.8], [1.06, -0.12, 0.5], 0.3, 0.08);
        l([0.6, -0.4, 0.8], [0.92, -0.6, 0.46], 0.28, 0.08);
        break;
      case 'swept':
        l([0.35, -0.5, 0.86], [1.02, 0.35, 0.74], 0.46, 0.2);
        l([0.6, 0.1, 0.92], [0.9, 0.86, 0.36], 0.36, 0.08, 0.05);
        l([-0.2, 0, 1.02], [-1.05, 0.1, 0.9], 0.5, 0.14, 0.08);
        l([-0.5, 0.2, 0.7], [-1.35, 0.2, 0.42], 0.44, 0.1, 0.1);
        l([-0.6, -0.3, 0.4], [-1.25, -0.25, -0.05], 0.4, 0.1, 0.1);
        break;
      case 'long':
        for (let i = 0; i < 6; i++) {
          const a = 1.75 + (i / 5) * (Math.PI * 2 - 3.5);
          chain([Math.cos(a) * 0.86, Math.sin(a) * 0.86, 0], 3, 0.42, 0.2, 0.34, 2.5);
        }
        l([0.62, 0.6, 0.55], [0.62, 0.98, -0.55], 0.22, 0.08, 0.06);
        l([0.62, -0.6, 0.55], [0.62, -0.98, -0.55], 0.22, 0.08, 0.06);
        l([0.7, 0.15, 0.8], [1.03, 0.4, 0.42], 0.28, 0.08);
        l([0.7, -0.15, 0.8], [1.03, -0.4, 0.42], 0.28, 0.08);
        break;
      case 'tail':
        l([0.7, 0.1, 0.78], [0.98, 0.62, 0.3], 0.24, 0.07);
        ball(hp(-1.12, 0, 0.42), 0.26 * hr, M.sash, HAIR);
        chain([-1.25, 0, 0.42], 4, 0.4, 0.12, 0.5, 2.2);
        break;
      case 'curls':
        for (let i = 0; i < 15; i++) {
          const a = i * 2.4,
            u = 0.95 - (i / 15) * 1.25,
            r = Math.sqrt(Math.max(0, 1 - u * u)),
            f = Math.cos(a) * r;
          if (f > 0.35 && u < 0.5) continue;
          b(f * 1.12, Math.sin(a) * r * 1.12, u * 1.1, 0.36);
        }
        b(0.86, 0.3, 0.66, 0.28);
        b(0.86, -0.3, 0.68, 0.28);
        break;
      case 'spikes':
        for (const [f, s, u, k] of [
          [0.75, 0, 0.72, 0.62],
          [0.62, 0.5, 0.7, 0.6],
          [0.62, -0.5, 0.7, 0.6],
          [0.1, 0.35, 1, 0.8],
          [0.1, -0.35, 1, 0.8],
          [-0.4, 0, 1, 0.9],
          [-0.75, 0.5, 0.6, 0.85],
          [-0.75, -0.5, 0.6, 0.85],
          [-0.95, 0, 0.2, 0.8],
          [-0.8, 0.45, -0.1, 0.55],
          [-0.8, -0.45, -0.1, 0.55],
        ])
          l([f * 0.8, s * 0.8, u * 0.8], [f * (1 + k * 0.75), s * (1 + k * 0.7), u * (1 + k * 0.62) + 0.06], 0.42, 0.04, 0.05);
        break;
      case 'bun':
        ball(hp(-0.72, 0, 0.98), 0.5 * hr, m, HAIR);
        cap(hp(-0.6, -0.25, 0.8), hp(-0.6, 0.25, 0.8), 0.14 * hr, 0.14 * hr, M.sash, HAIR);
        l([0.7, 0.3, 0.7], [0.86, 0.86, -0.1], 0.14, 0.05, 0.05);
        break;
      case 'topknot':
        l([-0.1, 0, 1], [-0.35, 0, 1.5], 0.3, 0.24, 0.02);
        l([-0.35, 0, 1.5], [-0.95, 0, 1.3], 0.32, 0.08, 0.14);
        break;
      case 'braids':
        for (const sg of [1, -1]) {
          let q = hp(-0.35, sg * 0.95, -0.35);
          for (let i = 0; i < 6; i++) {
            const e = v3(q[0] + G[0] * 0.08 * i, q[1] + G[1] * 0.08 * i, q[2] - 0.36 * hr);
            ball(e, (0.27 - i * 0.02) * hr, m, HAIR);
            q = e;
          }
          ball(q, 0.18 * hr, M.gold, HAIR);
        }
        l([0.7, 0.3, 0.72], [0.8, 0.8, 0.2], 0.24, 0.08);
        l([0.7, -0.3, 0.72], [0.8, -0.8, 0.2], 0.24, 0.08);
        break;
      case 'mohawk':
        if (cov) break;
        for (let i = 0; i < 8; i++) {
          const a = 0.35 + i * 0.36,
            f = Math.cos(a),
            u = Math.sin(a),
            k = 1.5 + Math.sin((i / 7) * Math.PI) * 0.35;
          cap(hp(f * 0.95, 0, u * 0.95), add(hp(f * k - 0.12, 0, u * k), G, 0.05), 0.24 * hr, 0.08 * hr, m, HAIR);
        }
        break;
      case 'bob':
        for (let i = 0; i < 7; i++) {
          const a = 1.25 + (i / 6) * (Math.PI * 2 - 2.5);
          chain([Math.cos(a) * 0.95, Math.sin(a) * 0.95, 0.1], 2, 0.36, 0.3, 0.12, 1.05);
        }
        break;
      case 'undercut':
        l([0.5, -0.4, 0.86], [1, 0.5, 0.62], 0.42, 0.14);
        l([0.2, -0.1, 1], [0.5, 0.95, 0.5], 0.42, 0.08, 0.06);
        l([-0.3, 0, 1], [-0.9, 0.3, 0.72], 0.42, 0.1, 0.05);
        break;
      case 'dreads':
        for (let i = 0; i < 9; i++) {
          const a = 1.3 + (i / 8) * (Math.PI * 2 - 2.6);
          chain([Math.cos(a) * 0.95, Math.sin(a) * 0.95, 0.35 - (i % 2) * 0.3], 3, 0.2, 0.15, 0.4, 1.9 + (i % 3) * 0.25);
        }
        break;
      case 'shaggy':
        for (const [f, s, u, q] of [
          [0.7, 0.3, 0.7, 0.35],
          [0.75, -0.1, 0.7, 0.25],
          [0.65, -0.5, 0.65, 0.2],
          [0.2, 0.85, 0.4, -0.5],
          [0.2, -0.85, 0.4, -0.5],
          [-0.7, 0.5, 0.1, -0.85],
          [-0.7, -0.5, 0.1, -0.85],
          [-0.9, 0, 0.1, -0.95],
        ])
          l([f, s, u], [f * 1.4, s * 1.35, q], 0.36, 0.07, 0.08);
        break;
    }
  }
  /** Horns, ears and muzzles for people who are not entirely people. */
  function beastly(L, M) {
    if (L.animal === 'ram') {
      const h = ramp('#d9c49a'),
        h2 = ramp('#b79b6a');
      for (const sg of [1, -1]) {
        let q = hp(0.1, sg * 0.8, 0.55);
        for (let i = 1; i <= 9; i++) {
          const a = 1.9 - i * 0.62,
            r = 0.95 - i * 0.055,
            e = hp(-0.35 + Math.cos(a) * r, sg * (0.95 + i * 0.075), 0.1 + Math.sin(a) * r);
          cap(q, e, (0.42 - i * 0.034) * hr, (0.4 - i * 0.034) * hr, i % 2 ? h : h2, ACC);
          q = e;
        }
      }
    }
    if (L.animal === 'bear') {
      for (const sg of [1, -1]) {
        ball(hp(-0.05, sg * 0.78, 0.9), 0.36 * hr, M.sk, HAIR);
        ball(hp(0.12, sg * 0.8, 0.88), 0.2 * hr, M.top2, HAIR);
      }
      ell(hp(0.82, 0, -0.32), A.Fh, A.Sh, A.Uh, 0.6 * hr, 0.46 * hr, 0.36 * hr, M.top2, HEAD);
      ball(hp(1.36, 0, -0.16), 0.17 * hr, ramp('#1a1220'), ACC);
    }
  }
  /** Where the branches of a coral crown stand, and how far they got. */
  const CORAL = [[0.28, 0.62], [1.02, 0.92], [1.78, 0.66], [2.62, 0.95], [3.46, 0.7], [4.3, 0.96], [5.1, 0.68], [5.86, 0.86]];
  function hat(L, M, o) {
    const n = M.hatName;
    if (!n) return;
    const c = M.hat,
      d = M.hatD,
      li = M.hatL,
      F = A.Fh,
      S = A.Sh,
      U = A.Uh,
      G = o.g,
      e = (f, s, u, rf, rs, ru, m, fn) => ell(hp(f, s, u), F, S, U, rf * hr, rs * hr, ru * hr, m, HAT, fn),
      k = (a, b, r0, r1, m, w = 0) => {
        const q = hp(...b);
        cap(hp(...a), w ? add(q, G, w) : q, r0 * hr, r1 * hr, m, HAT);
      };
    switch (n) {
      case 'bandana':
        e(0, 0, 0.02, 1.18, 1.15, 1.17, c, (f, s, u) => (u > 0.3 + f * 0.1 ? (u < 0.42 + f * 0.1 ? d : c) : null));
        ball(hp(-1.16, 0, 0.2), 0.2 * hr, d, HAT);
        k([-1.16, 0.05, 0.2], [-1.75, 0.3, -0.25], 0.17, 0.09, c, 0.3);
        k([-1.16, -0.05, 0.2], [-1.6, -0.25, -0.5], 0.17, 0.09, c, 0.26);
        break;
      case 'tricorn':
      case 'captain': {
        const big = n === 'captain' ? 1.18 : 1;
        e(-0.05, 0, 0.62, 0.86, 0.84, 0.66 * big, c);
        e(-0.05, 0, 0.5, 1.45 * big, 1.5 * big, 0.17, d);
        const C3 = [
          [1.62 * big, 0, 0.6],
          [-0.95 * big, 1.5 * big, 0.78],
          [-0.95 * big, -1.5 * big, 0.78],
        ];
        for (let i = 0; i < 3; i++) {
          const a = C3[i],
            b = C3[(i + 1) % 3],
            m = [(a[0] + b[0]) * 0.36, (a[1] + b[1]) * 0.36, 1.08];
          k(a, m, 0.2, 0.36, c);
          k(m, b, 0.36, 0.2, c);
          k([a[0], a[1], a[2] + 0.12], [m[0], m[1], m[2] + 0.3], 0.09, 0.09, M.gold);
          k([m[0], m[1], m[2] + 0.3], [b[0], b[1], b[2] + 0.12], 0.09, 0.09, M.gold);
        }
        if (n === 'captain') {
          k([-0.4, -1.1, 1.1], [-1.5, -1.3, 1.9], 0.2, 0.3, li, 0.12);
          k([-1.5, -1.3, 1.9], [-2.3, -1.2, 1.5], 0.3, 0.08, li, 0.3);
        }
        break;
      }
      case 'wide':
        e(-0.02, 0, 0.6, 0.92, 0.9, 0.62, c, (f, s, u) => (u < -0.25 ? d : c));
        e(0, 0, 0.42, 1.85, 1.8, 0.14, c);
        break;
      case 'souwester':
        e(-0.05, 0, 0.32, 1.2, 1.16, 0.95, c, (f, s, u) => (u > -0.1 ? c : null));
        {
          const F2 = RIG.nrm(v3(F[0] + U[0] * 0.28, F[1] + U[1] * 0.28, F[2] + U[2] * 0.28)),
            U2 = RIG.nrm(v3(U[0] - F[0] * 0.28, U[1] - F[1] * 0.28, U[2] - F[2] * 0.28));
          ell(hp(-0.4, 0, 0.18), F2, S, U2, 1.75 * hr, 1.42 * hr, 0.16 * hr, c, HAT);
        }
        break;
      case 'beanie':
        e(0, 0, 0.06, 1.2, 1.18, 1.22, c, (f, s, u) => (u > 0.26 ? (u < 0.5 ? d : Math.abs(((Math.atan2(s, f) * 3.2) % 1) + 0) < 0.22 ? li : c) : null));
        ball(hp(-0.05, 0, 1.38), 0.27 * hr, li, HAT);
        break;
      case 'goggles':
        e(0, 0, 0, 1.17, 1.15, 1.16, d, (f, s, u) => (Math.abs(u - 0.44) < 0.1 ? d : null));
        for (const s of [0.42, -0.42]) {
          ball(hp(0.98, s, 0.46), 0.31 * hr, M.gold, HAT);
          ball(hp(1.12, s, 0.48), 0.21 * hr, ramp(L.hatC || '#7df9e9', 'glow'), HAT);
        }
        break;
      case 'hood':
        e(-0.05, 0, 0.02, 1.32, 1.24, 1.3, c, (f, s, u) => {
          // open from just in front of the ears, closing over the brow and under the chin
          const q = 0.36 + u * u * 0.45 - Math.abs(s) * 0.2;
          return f > q ? null : f > q - 0.17 ? li : c;
        });
        k([-0.8, 0, 0.75], [-1.75, 0, 0.55], 0.55, 0.14, c, 0.1);
        break;
      case 'feather cap':
        e(-0.08, 0.05, 0.62, 1.22, 1.26, 0.5, c);
        e(0.1, 0, 0.42, 1.32, 1.2, 0.13, d);
        k([-0.1, -1.05, 0.62], [-1.1, -1.4, 1.5], 0.14, 0.26, M.top2, 0.1);
        k([-1.1, -1.4, 1.5], [-2.2, -1.3, 1.25], 0.26, 0.05, M.top2, 0.35);
        break;
      case 'crown':
        e(0, 0, 0.04, 1.17, 1.15, 1.17, M.gold, (f, s, u) => (u > 0.42 && u < 0.68 ? M.gold : null));
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * TAU;
          k([Math.cos(a) * 0.98, Math.sin(a) * 0.98, 0.72], [Math.cos(a) * 1.12, Math.sin(a) * 1.12, 1.25], 0.16, 0.05, M.gold);
        }
        break;
      case 'officer':
        e(0, 0, 0.05, 1.17, 1.15, 1.17, d, (f, s, u) => (u > 0.3 ? (u < 0.52 ? d : c) : null));
        e(0.08, 0, 0.82, 1.32, 1.3, 0.34, c);
        e(0.95, 0, 0.36, 0.62, 0.86, 0.11, d);
        ball(hp(1.22, 0, 0.72), 0.17 * hr, M.gold, HAT);
        break;
      case 'bell':
        e(0, 0, 0.12, 1.45, 1.45, 1.5, c, (f, s, u) => (u < -0.62 ? null : f > 0.5 && Math.abs(u + 0.08) < 0.09 && Math.abs(s) < 0.62 ? ramp(L.glowEye || '#7df9e9', 'glow') : Math.abs(u - 0.42) < 0.05 ? d : c));
        e(0, 0, -0.78, 1.72, 1.72, 0.3, c);
        ball(hp(0, 0, 1.75), 0.32 * hr, M.gold, HAT);
        break;
      case 'helm':
        e(0, 0, 0.02, 1.2, 1.17, 1.22, ramp(L.hatC === '#26315a' ? L.topC || '#aeb6cf' : L.hatC || '#aeb6cf', 'metal'), (f, s, u) => {
          const m = ramp(L.topC || '#aeb6cf', 'metal');
          if (f > 0.25 && Math.abs(u + 0.04) < 0.1) return ramp('#140e1e');
          if (f > 0.4 && Math.abs(s) < 0.09 && u < -0.1) return ramp('#140e1e');
          return Math.abs(s) < 0.1 && u > 0.3 ? M.gold : m;
        });
        k([0, 0, 1.15], [-0.7, 0, 1.55], 0.2, 0.3, M.top2 === M.hat ? li : M.top2, 0.04);
        k([-0.7, 0, 1.55], [-1.6, 0, 0.9], 0.3, 0.1, M.top2 === M.hat ? li : M.top2, 0.2);
        break;
      case 'lampshade': {
        const g = ramp(L.hatC || '#f0b84a', 'glow');
        for (let i = 0; i <= 7; i++) e(0, 0, 0.2 + i * 0.19, lerp(1.72, 0.78, i / 7), lerp(1.72, 0.78, i / 7), 0.17, i === 0 || i === 7 ? M.gold : g);
        break;
      }
      case 'horns': {
        // on a band: nobody here was born with them
        e(0, 0, 0.03, 1.16, 1.14, 1.16, d, (f, s, u) => (Math.abs(u - 0.5) < 0.1 ? M.boots : null));
        for (const sg of [1, -1]) {
          let q = hp(0.12, sg * 0.82, 0.6);
          for (let i = 1; i <= 9; i++) {
            const a = 1.9 - i * 0.62,
              r = 0.95 - i * 0.055,
              t = hp(-0.33 + Math.cos(a) * r, sg * (0.98 + i * 0.075), 0.16 + Math.sin(a) * r);
            cap(q, t, (0.4 - i * 0.034) * hr, (0.38 - i * 0.034) * hr, i % 2 ? c : d, HAT);
            q = t;
          }
        }
        break;
      }
      case 'coral': {
        // grown rather than made, with a pearl where a jewel would go
        e(0, 0, 0.04, 1.17, 1.15, 1.17, d, (f, s, u) => {
          const w = Math.sin(Math.atan2(s, f) * 6) * 0.05;
          return u > 0.4 + w && u < 0.62 + w ? d : null;
        });
        for (const [a, h] of CORAL) {
          const x = Math.cos(a),
            y = Math.sin(a),
            p1 = [x * 1.14, y * 1.14, 0.58 + h * 0.62],
            p2 = [x * 1.06 - y * 0.22, y * 1.06 + x * 0.22, 0.58 + h * 1.2],
            p3 = [x * 1.42 + y * 0.26, y * 1.42 - x * 0.26, 0.58 + h * 0.98];
          k([x * 0.98, y * 0.98, 0.52], p1, 0.19, 0.15, c);
          k(p1, p2, 0.15, 0.1, c);
          k(p1, p3, 0.14, 0.09, c);
          ball(hp(...p2), 0.14 * hr, li, HAT);
          ball(hp(...p3), 0.13 * hr, li, HAT);
        }
        ball(hp(1.2, 0, 0.56), 0.21 * hr, ramp('#fbf3e6', 'metal'), HAT);
        break;
      }
      case 'laurel':
        for (let i = 0; i < 8; i++)
          for (const sg of [1, -1]) {
            const a = 0.5 + i * 0.34,
              at_ = (b, r, u) => [Math.cos(b) * r, Math.sin(b) * r * sg, u];
            k(at_(a, 1.1, 0.46), at_(a - 0.3, 1.3, 0.8), 0.16, 0.05, i % 2 ? c : li);
            k(at_(a, 1.1, 0.46), at_(a - 0.34, 1.32, 0.34), 0.15, 0.05, d);
            if (i % 3 === 1) ball(hp(...at_(a - 0.1, 1.24, 0.56)), 0.1 * hr, M.gold, HAT);
          }
        break;
      case 'daisies': {
        const st = ramp('#5f9a4a');
        for (let i = 0; i < 9; i++) {
          const a = 0.35 + (i / 9) * TAU,
            x = Math.cos(a),
            y = Math.sin(a),
            b = a + TAU / 9,
            z = 0.52 + (i % 2) * 0.1;
          k([x * 1.1, y * 1.1, z - 0.04], [Math.cos(b) * 1.1, Math.sin(b) * 1.1, 0.48 + ((i + 1) % 2) * 0.1], 0.07, 0.07, st);
          for (let j = 0; j < 5; j++) {
            const t = (j / 5) * TAU + i,
              o1 = Math.cos(t) * 0.17,
              o2 = Math.sin(t) * 0.17;
            ball(hp(x * 1.17 - y * o1, y * 1.17 + x * o1, z + o2), 0.13 * hr, c, HAT);
          }
          ball(hp(x * 1.27, y * 1.27, z), 0.11 * hr, M.gold, HAT);
        }
        break;
      }
      case 'lamp': {
        // a leather cap for low ceilings, and a brass lamp that is really lit
        e(-0.03, 0, 0.1, 1.24, 1.2, 1.2, c, (f, s, u) => (u > 0.26 ? (u < 0.4 ? d : Math.abs(s) < 0.09 ? li : c) : null));
        e(0.35, 0, 0.4, 1.02, 1.08, 0.12, d);
        k([1.08, 0, 0.66], [1.32, 0, 0.72], 0.3, 0.36, M.gold);
        ball(hp(1.5, 0, 0.74), 0.27 * hr, ramp('#fff2bf', 'glow'), HAT);
        k([1.2, 0, 0.98], [1.2, 0, 1.2], 0.1, 0.07, M.gold);
        break;
      }
      case 'mask':
        e(0.06, 0, 0, 1.08, 1.04, 1.06, c, (f, s, u) => (f > 0.2 && u > -0.75 && u < 0.5 ? (Math.abs(Math.abs(s) - 0.36) < 0.13 && Math.abs(u + 0.06) < 0.12 ? ramp('#140e1e') : Math.abs(s) < 0.05 ? li : c) : null));
        break;
    }
  }

  /* ---------- faces ----------
     Small figures get hand-placed pixels; large portraits get a drawn face. */
  const sp = [0, 0];
  /** Pixel position of a point on the face, or null when it is turned away. */
  function facePt(s, u) {
    const f = Math.sqrt(Math.max(0, 1 - s * s - u * u)),
      n1 = A.Fh[1] * f + A.Sh[1] * s + A.Uh[1] * u,
      n2 = A.Fh[2] * f + A.Sh[2] * s + A.Uh[2] * u,
      v = n1 * 0.866 + n2 * 0.5;
    if (v < 0.12) return null;
    at(hp(f, s, u), sp);
    sp[2] = v;
    return sp;
  }
  function faceSmall(L, M, ex) {
    const K = RIG.K,
      put = (x, y, c) => dot(x, y, c, HEAD),
      dir = A.Fh[0] >= 0 ? 1 : -1;
    for (const sg of [1, -1]) {
      const q = facePt(0.4 * sg, -0.1);
      if (!q || q[2] < 0.2) continue;
      const w = q[2] > 0.8 ? 3 : q[2] > 0.42 ? 2 : 1,
        x = Math.round(q[0] - w / 2),
        y = Math.round(q[1] - 1),
        out = q[0] > ox0() ? 1 : -1;
      if (K < 1.6) {
        put(x, y, M.glow || INK);
        continue;
      }
      if (ex === 2 || ex === 3 || ex === 4 || L.face === 'sleepy') {
        // shut: a line, curved up when happy, pinched when hurt
        for (let i = 0; i < w; i++) put(x + i, y + 1 + (ex === 4 && i === (w >> 1) ? -1 : 0), INK);
        if (ex === 2 && w > 1) put(out > 0 ? x : x + w - 1, y, INK);
        continue;
      }
      for (let i = 0; i < w; i++) {
        const inner = out > 0 ? i : w - 1 - i; // 0 is nearest the nose
        put(x + i, y - 1, M.glow ? M.glow : INK);
        put(x + i, y, M.glow || (w === 3 && inner === 2 ? WHITE : M.eye));
        put(x + i, y + 1, M.glow || (w === 3 && inner === 2 ? WHITE : inner === 0 || w < 3 ? M.eyeL : M.eye));
      }
      // brows carry the mood
      const fierce = L.face === 'fierce' || ex === 1;
      for (let i = 0; i < w; i++) {
        const inner = out > 0 ? i : w - 1 - i;
        put(x + i, y - 3 + (fierce && inner === 0 ? 1 : 0), M.brow);
      }
    }
    if (K < 1.6) return;
    const m = facePt(0, -0.52);
    if (m && m[2] > 0.2 && L.beard !== 'full') {
      const x = Math.round(m[0]),
        y = Math.round(m[1]) - 1,
        w = m[2] > 0.7 ? 1 : 0;
      if (ex === 1) {
        for (let i = -w; i <= w; i++) {
          put(x + i, y - 1, WHITE);
          put(x + i, y, abgr(0x6a1a2c));
          put(x + i, y + 1, abgr(0x6a1a2c));
        }
      } else if (L.face === 'grin' || ex === 4) {
        for (let i = -w - 1; i <= w + 1; i++) put(x + i, y, Math.abs(i) === w + 1 ? M.mouth : WHITE);
        for (let i = -w; i <= w; i++) put(x + i, y + 1, M.mouth);
      } else for (let i = -w; i <= w; i++) put(x + i, y, M.mouth);
    }
    const n = facePt(0, -0.24);
    if (n && n[2] > 0.3) put(Math.round(n[0]) + (n[2] > 0.8 ? 0 : -dir), Math.round(n[1]), M.sk[1]);
    marks(L, M, put);
  }
  const ox0 = () => {
    at(J.C, sq);
    return sq[0];
  };
  const sq = [0, 0];
  function marks(L, M, put) {
    if (L.scar === 'brow') {
      const q = facePt(0.4, 0.14);
      if (q) for (let i = -2; i < 4; i++) put(q[0], q[1] + i, M.scar);
    }
    if (L.scar === 'cheek' || L.scar === 'cross') {
      const q = facePt(0.52, -0.42);
      if (q) for (let i = -2; i < 3; i++) put(q[0] + i, q[1] - i * 0.5, M.scar);
      if (q && L.scar === 'cross') for (let i = -2; i < 3; i++) put(q[0] + i * 0.7, q[1] + i, M.scar);
    }
    if (hasAcc(L, 'eyepatch')) {
      const q = facePt(0.4, -0.08);
      if (q) for (let j = -2; j < 3; j++) for (let i = -2; i < 2; i++) put(q[0] + i, q[1] + j, INK);
    }
    if (hasAcc(L, 'spectacles'))
      for (const sg of [1, -1]) {
        const q = facePt(0.4 * sg, -0.08);
        if (!q) continue;
        const w = q[2] > 0.7 ? 2 : 1,
          g = M.gold[3];
        for (let i = -w; i <= w; i++) {
          put(q[0] + i, q[1] - 2, g);
          put(q[0] + i, q[1] + 2, g);
        }
        for (let j = -1; j < 2; j++) {
          put(q[0] - w - 1, q[1] + j, g);
          put(q[0] + w + 1, q[1] + j, g);
        }
      }
    if (L.beard === 'stubble') for (let i = 0; i < 9; i++) {
      const q = facePt((i / 8 - 0.5) * 1.1, -0.66 - (i % 2) * 0.12);
      if (q) put(q[0], q[1], M.stub[1]);
    }
  }
  /** The drawn face of a large portrait: a colour for each point of the head. */
  function faceLarge(L, M, ex) {
    const dk = ramp('#1f1420'),
      wh = ramp('#f7f1e4'),
      wh2 = ramp('#cfc6d2'),
      ec = ramp(L.glowEye || L.eye || '#4a3a52', L.glowEye ? 'glow' : 'cloth'),
      ed = ramp(shade(L.eye || '#4a3a52', -0.35)),
      br = ramp(mixC(L.hairC || '#3a2418', 0x120a26, 0.3)),
      mo = ramp(mixC(L.skin || '#d9a066', 0x5a1a2c, 0.66)),
      red = ramp('#8a2a3a'),
      bl = ramp(mixC(L.skin || '#d9a066', 0xe05a4a, 0.22), 'skin'),
      nz = ramp(mixC(L.skin || '#d9a066', 0x8a3040, 0.3), 'skin'),
      sc = ramp('#b4524a'),
      gd = M.gold,
      fierce = L.face === 'fierce' || ex === 1,
      sleepy = L.face === 'sleepy',
      patch = hasAcc(L, 'eyepatch'),
      specs = hasAcc(L, 'spectacles'),
      shut = ex === 2 || ex === 3 || ex === 4,
      grin = L.face === 'grin' || ex === 4;
    return (f, s, u) => {
      if (f < 0.05) return M.sk;
      const sg = s < 0 ? -1 : 1,
        a = Math.abs(s),
        x = (a - 0.38) / 0.165,
        y = (u + 0.1) / 0.2;
      if (patch && sg > 0) {
        if (x * x * 0.55 + y * y * 0.5 < 1) return dk;
        if (Math.abs(u - 0.18 - (s - 0.38) * 0.75) < 0.03 || (s < 0.3 && Math.abs(u - 0.12 - (0.3 - s) * 0.55) < 0.03)) return dk;
      }
      if (specs) {
        const r = Math.hypot(x * 0.78, y * 0.95);
        if (r > 1.12 && r < 1.34) return gd;
        if (a < 0.17 && Math.abs(u + 0.04) < 0.028) return gd;
        if (a > 0.6 && Math.abs(u + 0.04) < 0.028) return gd;
      }
      if (L.scar === 'brow' && sg > 0 && Math.abs(s - 0.44 - u * 0.12) < 0.028 && u > -0.4 && u < 0.36) return sc;
      if ((L.scar === 'cheek' || L.scar === 'cross') && sg > 0 && Math.abs(u + 0.44 - (s - 0.5) * 0.5) < 0.026 && a > 0.34 && a < 0.68) return sc;
      if (L.scar === 'cross' && sg > 0 && Math.abs(s - 0.51 + (u + 0.44) * 0.35) < 0.026 && u < -0.3 && u > -0.6) return sc;
      // brows
      const by = 0.24 + (fierce ? x * 0.055 : -x * x * 0.03) - (sleepy ? 0.03 : 0);
      if (Math.abs(x) < 1.25 && Math.abs(u - by) < 0.036 - Math.abs(x + 0.3) * 0.008) return br;
      if (shut) {
        const cv = ex === 4 ? 0.18 - x * x * 0.5 : ex === 2 ? -0.05 + x * 0.25 * -1 : -0.35 + x * x * 0.35;
        if (Math.abs(x) < 1.05 && Math.abs(y - cv) < 0.2) return dk;
      } else {
        const lid = sleepy ? 0.1 : fierce ? 0.72 + x * 0.22 : 0.95 - x * x * 0.32;
        if (Math.abs(x) < 1.12 && y > lid - 0.04 && y < lid + 0.3) return dk;
        if (x > 0.9 && x < 1.3 && y > lid - 0.35 && y < lid + 0.1) return dk;
        if (x * x + y * y * 0.92 < 1 && y < lid) {
          const ix = x + 0.08;
          if (L.glowEye) return ec;
          if ((ix + 0.24) ** 2 / 0.05 + (y - 0.42) ** 2 / 0.045 < 1) return wh;
          if (ix * ix / 0.09 + y * y / 0.2 < 1) return dk;
          if (ix * ix / 0.4 + y * y / 0.78 < 1) return y > 0.15 ? ed : ec;
          return y > 0.45 ? wh2 : wh;
        }
      }
      // nose, mouth, cheeks
      if (s > -0.02 && s < 0.1 && u < -0.2 && u > -0.36 && s < 0.02 + (-0.2 - u) * 0.6) return nz;
      if (ex === 1) {
        const q = (s / 0.17) ** 2 + ((u + 0.56) / 0.14) ** 2;
        if (q < 1) return u > -0.5 ? wh : red;
        if (q < 1.3) return dk;
      } else if (grin) {
        const cu = -0.54 + (s * s) * 1.7;
        if (a < 0.24 && u > cu - 0.075 && u < cu + 0.05) return u > cu + 0.02 || u < cu - 0.05 ? mo : wh;
      } else {
        const cu = -0.55 + (ex === 2 ? -s * s * 1.6 : fierce ? -s * s * 0.9 : s * s * 0.9);
        if (a < 0.17 && Math.abs(u - cu) < 0.024) return mo;
      }
      if (a > 0.44 && a < 0.7 && u < -0.32 && u > -0.46) return bl;
      if (L.beard === 'stubble' && u < -0.38 && (Math.sin(s * 91) * Math.cos(u * 83) > 0.35)) return M.stub;
      return M.sk;
    };
  }
  function beard(L, M, o) {
    const b = L.beard;
    if (!b || b === 'none' || b === 'stubble' || M.hidden) return;
    const m = M.hair;
    if (b === 'full' || b === 'long') {
      ell(hp(0.08, 0, -0.1), A.Fh, A.Sh, A.Uh, 1.08 * hr, 1.03 * hr, 1.1 * hr, m, HAIR, (f, s, u) =>
        f > -0.1 && u < -0.32 + Math.max(0, Math.abs(s) - 0.55) * 1.5 && !(f > 0.6 && Math.abs(s) < 0.2 && u > -0.52 && u < -0.36) ? m : null,
      );
      cap(hp(0.7, 0, -0.85), add(hp(0.72, 0, b === 'long' ? -1.75 : -1.18), o.g, 0.06), 0.46 * hr, 0.16 * hr, m, HAIR);
    }
    if (b === 'goatee') cap(hp(0.86, 0, -0.72), hp(0.95, 0, -1.12), 0.24 * hr, 0.08 * hr, m, HAIR);
    if (b === 'moustache' || b === 'full' || b === 'long')
      for (const sg of [1, -1]) cap(hp(0.99, sg * 0.1, -0.4), hp(0.86, sg * 0.5, b === 'moustache' ? -0.42 : -0.5), 0.15 * hr, 0.07 * hr, m, HAIR);
  }

  /* ---------- the whole figure ---------- */
  const PAT = {
    shirt: M => [
      (f, s, u) => (f > 0.3 && u > 0.4 && Math.abs(s) < (u - 0.32) * 0.62 ? M.sk : f > 0.6 && u < 0.4 && Math.abs(s) < 0.055 ? M.topD : M.top),
      (f, s) => (f > 0.6 && Math.abs(s) < 0.06 ? M.topD : M.top),
    ],
    'long coat': M => [
      (f, s, u) => {
        const a = Math.abs(s);
        if (f > 0.15 && a < 0.26 + u * 0.05) return u > 0.62 && a < 0.16 ? M.sk : M.top2;
        return f > 0.05 && a < 0.44 + u * 0.12 ? M.topL : M.top;
      },
      (f, s) => (f > 0.15 && Math.abs(s) < 0.24 ? M.top2 : M.top),
    ],
    vest: M => [
      (f, s, u) => (f > 0.1 && Math.abs(s) < 0.3 ? (u > 0.5 && Math.abs(s) < 0.2 ? M.sk : M.top2) : f > 0.05 && Math.abs(s) < 0.38 ? M.topD : M.top),
      (f, s) => (f > 0.1 && Math.abs(s) < 0.26 ? M.top2 : M.top),
    ],
    wrap: M => [
      (f, s, u) => (u > 0.42 && s < -0.1 && f > -0.2 ? M.sk : Math.abs(s * 0.72 + u * 0.68 * (f > 0 ? 1 : -1)) < 0.2 ? M.top2 : M.top),
      (f, s, u) => (Math.abs(u - 0.5) < 0.12 ? M.top2 : M.top),
    ],
    stripes: M => [
      (f, s, u) => (f > 0.35 && u > 0.55 && Math.abs(s) < 0.2 ? M.sk : Math.floor((5.2 + u * 4.6) / 1.5) & 1 ? M.top2 : M.top),
      (f, s, u) => (Math.floor((2.2 + u * 3.4) / 1.5) & 1 ? M.top2 : M.top),
    ],
    armour: M => [
      (f, s, u) => (f > 0.2 && Math.abs(s) < 0.05 ? M.topD : u < -0.62 ? M.top2 : u > 0.72 ? M.gold : M.top),
      (f, s, u) => (Math.floor(u * 3.2 + 9) & 1 ? M.topD : M.top2),
    ],
    // two rows of buttons and white facings
    admiral: M => [
      (f, s, u) => {
        const a = Math.abs(s);
        if (f > 0.1 && u > 0.7 && a < 0.2) return M.top2;
        if (f > 0.1 && a < 0.36 + u * 0.1) return Math.abs(a - 0.27 - u * 0.08) < 0.055 && ((u * 4.4 + 9) % 1) < 0.5 ? M.gold : a < 0.17 ? M.top : M.top2;
        return f > 0 && a < 0.45 + u * 0.1 ? M.gold : M.top;
      },
      (f, s) => (f > 0.15 && Math.abs(s) < 0.3 ? M.top2 : M.top),
    ],
    bare: M => [(f, s, u) => (f > 0.5 && Math.abs(s) < 0.05 && u < 0.4 ? ramp(0) && M.sk : M.sk), () => M.sk],
  };
  /** Draw a look in a pose into the buffer. o: g cloth pull, tm time, stow weapon away, ex expression. */
  function draw(L, p, th, mir, o) {
    const M = dress(L),
      s = L.scale || 1,
      b = L.build || 1,
      G = o.g,
      big = RIG.K >= 3.6;
    o.gr = p[35];
    o.ch = p[39];
    solve(L, p, th, mir);
    hr = HR * (L.headS || 1) * s;
    const { H, N, C } = J,
      { Ut, Ft, St, Fp, Sp, Fh, Sh, Uh } = A,
      U = A.U,
      coat = M.O === 'long coat' || M.O === 'admiral';
    // legs and boots
    const shod = L.wpn && L.wpn.k === 'kicks' ? L.wpn : null;
    const leg = (hpt, kn, an, to, he, id) => {
      const c = L.fur ? M.sk : M.pants;
      cap(hpt, kn, 2.0 * b * s, 1.62 * s, c, id);
      cap(kn, an, 1.62 * s, 1.3 * s, c, id);
      if (shod) return ironBoot(shod, kn, an, he, to, s, id, G, o.tm);
      const q = mix3(kn, an, 0.36);
      if (L.fur) {
        cap(he, to, 1.5 * s, 1.5 * s, M.sk, id);
        return;
      }
      cap(q, an, 1.78 * s, 1.5 * s, M.boots, id);
      cap(q, mix3(kn, an, 0.46), 2.02 * s, 1.95 * s, M.bootL, id);
      cap(he, to, 1.28 * s, 1.12 * s, M.boots, id);
    };
    leg(J.hpL, J.knL, J.anL, J.toL, J.heL, LEG_L);
    leg(J.hpR, J.knR, J.anR, J.toR, J.heR, LEG_R);
    // body
    const P = (PAT[M.O] || PAT.shirt)(M),
      hs = add(H, Ut, -0.3 * s);
    ell(hs, Fp, Sp, Ut, 2.45 * b * s, 3.0 * b * s, 2.35 * s, L.fur ? M.sk : M.pants, BODY);
    ell(add(H, Ut, 2.3 * s), Ft, St, Ut, 2.35 * b * s, 2.9 * b * s, 3.4 * s, M.top, BODY, L.fur ? null : P[1]);
    ell(add(N, Ut, -3.3 * s), Ft, St, Ut, 2.75 * b * s, 3.85 * b * s, 4.5 * s, M.top, BODY, L.fur ? (f, q, u) => (f > 0.45 && Math.abs(q) < 0.6 ? M.top2 : M.sk) : P[0]);
    if (L.belly) ell(pt(H, Ft, 1.5 * s, St, 0, Ut, 2.8 * s), Ft, St, Ut, 3.3 * b * s, 3.5 * b * s, 3.5 * s, M.top, BODY, P[1]);
    if (!L.fur) {
      // belt, buckle, and the tail of a sash
      ell(add(H, Ut, 0.95 * s), Ft, St, Ut, (L.belly ? 3.6 : 2.62) * b * s, (L.belly ? 3.6 : 3.2) * b * s, 0.95 * s, M.sash, BODY);
      const bk = pt(H, Ft, (L.belly ? 3.7 : 2.7) * b * s, St, 0, Ut, 1 * s);
      if (L.sash) {
        const q = pt(H, Ft, 1.4 * s, St, -2.8 * b * s, Ut, 0.8 * s);
        ball(q, 1 * s, M.sash, CLOTH);
        cap(q, add(v3(q[0], q[1], q[2] - 5 * s), G, 0.55), 0.85 * s, 0.7 * s, M.sash, CLOTH);
        cap(q, add(v3(q[0], q[1], q[2] - 3.6 * s), G, 0.4), 0.7 * s, 0.55 * s, M.sash, CLOTH);
      } else ball(bk, 0.72 * s, M.gold, BODY);
      if (hasAcc(L, 'bandolier')) {
        const lt = ramp('#5a3b28');
        ell(add(N, Ut, -3.3 * s), Ft, St, Ut, 2.95 * b * s, 4.02 * b * s, 4.6 * s, lt, BODY, (f, q, u) => {
          const k = q * 0.74 - u * 0.66 * (f > 0 ? 1 : -1);
          return Math.abs(k) < 0.13 ? lt : null;
        });
        for (let i = 0; i < 4; i++) ball(pt(N, Ft, 2.8 * b * s, St, (i - 1.5) * 1.15 * s, Ut, (-3.2 + (i - 1.5) * 1.3) * s), 0.5 * s, M.gold, BODY);
      }
      if (L.bag) {
        // a mailbag: a strap from one shoulder, and other people's news on the opposite hip, the one toward the picture
        const lt = ramp('#8a5430'),
          fl = ramp('#c07c48'),
          pa = ramp('#fbf6e6');
        ell(add(N, Ut, -3.3 * s), Ft, St, Ut, 2.98 * b * s, 4.05 * b * s, 4.6 * s, lt, BODY, (f, q, u) => (Math.abs(q * 0.74 + u * 0.66) < 0.15 ? lt : null));
        const c = add(pt(H, Ft, -1.3 * s, St, 4.5 * b * s, Ut, -1.1 * s), G, 0.2);
        const F1 = v3(Ft[0] * s, Ft[1] * s, Ft[2] * s);
        for (const [f, u, m] of [[1.2, 4.9, pa], [-1.1, 4.1, ramp('#b9d4f0')]]) bar(pt(c, Ft, f * s, St, 0.1, Ut, s), pt(c, Ft, f * s, St, 0.1, Ut, u * s), 1.5, 1.5, F1, m, CLOTH);
        ell(c, Ft, St, Ut, 3.5 * s, 1.7 * s, 3 * s, lt, CLOTH, (f, q, u) => (u > 0.05 - 0.5 * (1 - f * f) ? fl : lt));
        ball(pt(c, Ft, 0, St, 1.7 * s, Ut, -1.1 * s), 0.62 * s, M.gold, CLOTH);
      }
      if (L.emblem) ball(pt(N, Ft, 2.5 * b * s, St, -1.7 * b * s, Ut, -2.4 * s), 0.8 * s, ramp(L.emblem), BODY);
    }
    // cloth hangs from the body and is pulled by how it moves
    const kn = [J.knL, J.knR];
    const strip = (az, y0, rf, rs, len, flare, r0, r1, m, trim, id, pull) => {
      const c = Math.cos(az),
        q = Math.sin(az),
        a = pt(H, Fp, c * rf * b * s, Sp, q * rs * b * s, Ut, y0 * s),
        ox_ = Fp[0] * c + Sp[0] * q,
        oy_ = Fp[1] * c + Sp[1] * q;
      // a leg stepping forward carries the cloth in front of it
      let push = 0;
      if (c > -0.3) {
        const k = q > 0 ? kn[1] : kn[0],
          fw = ((k[0] - H[0]) * Fp[0] + (k[1] - H[1]) * Fp[1]) / s;
        push = Math.max(0, fw - 2) * 0.7 * (c + 0.3);
      }
      const e = v3(
        a[0] + (ox_ * flare + Fp[0] * push) * s + G[0] * pull,
        a[1] + (oy_ * flare + Fp[1] * push) * s + G[1] * pull,
        a[2] - len * s + Math.hypot(G[0], G[1]) * pull * 0.42 + G[2] * pull,
      );
      if (e[2] < 1.2 * s) e[2] = 1.2 * s;
      const mi = v3((a[0] + e[0]) / 2 + ox_ * 0.5 * s, (a[1] + e[1]) / 2 + oy_ * 0.5 * s, (a[2] + e[2]) / 2);
      cap(a, mi, r0 * s, ((r0 + r1) / 2) * s, m, id);
      cap(mi, e, ((r0 + r1) / 2) * s, r1 * s, m, id);
      if (trim) cap(mix3(mi, e, 0.82), e, (r1 + 0.06) * s, (r1 + 0.06) * s, trim, id);
    };
    if (coat && !L.fur) for (let i = 0; i < 9; i++) strip(0.55 + (i / 8) * (TAU - 1.1), 1.2, 2.3, 2.8, M.O === 'admiral' ? 8.2 + Math.abs(i - 4) * 0.2 : 8.6, 1.7, 1.25, 1.5, M.top, M.O === 'admiral' ? M.gold : M.topL, CLOTH, 0.5);
    if (L.skirt) for (let i = 0; i < 11; i++) strip((i / 11) * TAU, 1.2, 2.3, 2.8, 9.4, 2.1, 1.25, 1.65, M.top, M.top2, CLOTH, 0.42);
    if (M.O === 'armour') for (const a of [0.7, -0.7, 2.2, -2.2]) strip(a, 0.6, 2.4, 2.9, 4.4, 0.7, 1.5, 1.6, M.top, M.gold, CLOTH, 0.1);
    if (L.cape) {
      const cc = ramp(L.cape),
        cl = ramp(shade(L.cape, 0.2)),
        st = L.capeK === 'storm';
      if (st) stormCape(L, s, b, o);
      else for (let i = 0; i < 7; i++) {
        const q = (i - 3) / 3,
          a = pt(N, Ft, (-2.1 + Math.abs(q) * 1.2) * s, St, q * 3.6 * b * s, Ut, (0.2 - Math.abs(q) * 0.9) * s),
          e = v3(
            a[0] + (Ft[0] * -2.6 + St[0] * q * 2.2) * s + G[0] * 1.05,
            a[1] + (Ft[1] * -2.6 + St[1] * q * 2.2) * s + G[1] * 1.05,
            Math.max(1.4 * s, a[2] - 17 * s + Math.hypot(G[0], G[1]) * 0.7 + G[2] + Math.sin(o.tm * 2.6 + i) * 0.4),
          ),
          mi = v3(lerp(a[0], e[0], 0.42) - Ft[0] * 0.8 * s, lerp(a[1], e[1], 0.42) - Ft[1] * 0.8 * s, lerp(a[2], e[2], 0.5));
        cap(a, mi, 1.15 * s, 1.45 * s, cc, CAPE);
        cap(mi, e, 1.45 * s, 1.7 * s, cc, CAPE);
        cap(mix3(mi, e, 0.86), e, 1.74 * s, 1.74 * s, cl, CAPE);
      }
      cap(pt(N, Ft, 1.2 * s, St, 2.9 * b * s, Ut, 0.1 * s), pt(N, Ft, 1.2 * s, St, -2.9 * b * s, Ut, 0.1 * s), 0.55 * s, 0.55 * s, cl, CAPE);
    }
    if (L.wings) {
      const w1 = ramp(L.wings),
        w2 = ramp(shade(L.wings, -0.22)),
        fl = Math.sin(o.tm * (o.flap || 5)) * (o.flap ? 0.7 : 0.16);
      for (const sg of [1, -1])
        for (let i = 0; i < 7; i++) {
          const a = pt(N, Ft, -2 * s, St, sg * 1.6 * s, Ut, -1.4 * s),
            r = 0.95 - i * 0.24 + fl,
            m = pt(a, Ft, (-3 - i * 0.25) * s, St, sg * (5 - i * 0.25) * s, Ut, (4 * r + 1.4) * s),
            e = pt(m, Ft, (-3.5 - i * 0.3) * s, St, sg * (9.5 - i * 0.95) * s, Ut, (8.5 * r - 3.4) * s);
          cap(a, m, 1 * s, 1.25 * s, i % 2 ? w1 : w2, CAPE);
          cap(m, e, 1.25 * s, 0.4 * s, i % 2 ? w1 : w2, CAPE);
        }
    }
    if (L.tailC) {
      const m = ramp(L.tailC);
      let q = pt(H, Fp, -2.3 * s, Sp, 0, U, 0);
      for (let i = 1; i <= 7; i++) {
        const e = v3(q[0] - Fp[0] * 1.5 * s + G[0] * 0.12, q[1] - Fp[1] * 1.5 * s + G[1] * 0.12 + Math.sin(o.tm * 3 + i * 0.6) * 0.35, q[2] + (-1.2 + i * 0.32) * s);
        cap(q, e, (1.35 - i * 0.12) * s, (1.25 - i * 0.12) * s, m, FUR);
        q = e;
      }
    }
    // arms
    const lng = !M.bare && !L.fur,
      armf = (sh, el, ha, id) => {
        const c = L.fur ? M.sk : M.sleeve;
        cap(sh, el, 1.72 * b * s, 1.38 * s, c, id);
        cap(el, ha, 1.36 * s, 1.1 * s, c, id);
        if (M.O === 'stripes') {
          cap(mix3(sh, el, 0.3), mix3(sh, el, 0.5), 1.72 * s, 1.66 * s, M.top2, id);
          cap(mix3(el, ha, 0.12), mix3(el, ha, 0.34), 1.46 * s, 1.4 * s, M.top2, id);
        }
        if (lng) cap(mix3(el, ha, coat ? 0.6 : 0.74), mix3(el, ha, 0.84), (coat ? 1.7 : 1.4) * s, (coat ? 1.75 : 1.4) * s, M.O === 'long coat' ? M.topL : M.O === 'armour' ? M.topD : M.top2, id);
        if (M.O === 'admiral') {
          cap(mix3(el, ha, 0.56), mix3(el, ha, 0.61), 1.78 * s, 1.78 * s, M.gold, id);
          // epaulettes, with a fringe that swings
          const sg = id === ARM_R ? 1 : -1,
            q = pt(sh, Ut, 1.25 * s, St, sg * 0.5 * s, Ft, 0);
          ell(q, Ft, St, Ut, 2.1 * b * s, 2.3 * b * s, 0.75 * s, M.gold, id);
          for (let i = -2; i <= 2; i++) {
            const e0 = pt(q, Ft, i * 0.85 * s, St, sg * (2 - Math.abs(i) * 0.3) * b * s, Ut, -0.1 * s);
            cap(e0, add(v3(e0[0], e0[1], e0[2] - 1.5 * s), G, 0.12), 0.42 * s, 0.3 * s, M.gold, id);
          }
        }
        if (M.O === 'armour') ell(add(sh, Ut, 0.5 * s), Ft, St, Ut, 2.35 * b * s, 2.35 * b * s, 1.9 * s, M.top, id, (f, q, u) => (u < -0.55 ? M.gold : M.top));
        if (M.bare && !L.fur && L.tattoo && L.tattoo !== 'none') {
          if (L.tattoo !== 'wave') {
            cap(mix3(sh, el, 0.42), mix3(sh, el, 0.52), 1.62 * s, 1.6 * s, M.tat, id);
            cap(mix3(sh, el, 0.66), mix3(sh, el, 0.72), 1.54 * s, 1.52 * s, M.tat, id);
          }
          if (L.tattoo !== 'bands') cap(mix3(el, ha, 0.2), mix3(el, ha, 0.62), 1.3 * s, 1.2 * s, M.tat, id);
        }
        if (M.O === 'wrap' && L.tattoo !== 'sleeve') cap(mix3(el, ha, 0.4), mix3(el, ha, 0.86), 1.4 * s, 1.3 * s, M.top2, id);
        const w = L.wpn;
        if (w && w.k === 'fists' && w.c) {
          const g = ramp(w.c, 'metal');
          cap(mix3(el, ha, 0.55), ha, 1.6 * s, 1.75 * s, g, id);
          ball(ha, 1.95 * s, g, id);
          if (w.g) ball(add(ha, Ut, 0.4 * s), 0.8 * s, ramp(w.g, 'metal'), id);
        } else ball(ha, 1.42 * s, M.gloves || M.sk, id);
        if (L.gloves && !(w && w.k === 'fists')) cap(mix3(el, ha, 0.66), ha, 1.4 * s, 1.36 * s, M.gloves, id);
      };
    armf(J.shL, J.elL, J.haL, ARM_L);
    armf(J.shR, J.elR, J.haR, ARM_R);
    arms(L, M, s, o, L.wpn);
    // neck and head
    cap(add(N, Ut, -0.6 * s), add(C, Uh, -hr * 0.6), 1.55 * s, 1.5 * s, M.sk, HEAD);
    const tex = big && !M.hidden ? faceLarge(L, M, o.ex | 0) : null;
    if (!M.hidden) {
      ell(C, Fh, Sh, Uh, 0.98 * hr, 0.95 * hr, 1.0 * hr, M.sk, HEAD, tex);
      ell(hp(0.2, 0, -0.36), Fh, Sh, Uh, 0.72 * hr, 0.66 * hr, 0.68 * hr, M.sk, HEAD, tex ? (f, q, u) => tex(Math.max(0.06, f), q * 0.66, u * 0.68 - 0.36) : null, -0.02);
      if (!tex) ball(hp(0.93, 0, -0.26), 0.13 * hr, M.sk, HEAD);
      if (!/hood|long|bob/.test((M.hatName || '') + (L.hair || '')))
        for (const sg of [1, -1]) ell(hp(-0.05, sg * 0.96, -0.12), Fh, Sh, Uh, 0.2 * hr, 0.14 * hr, 0.26 * hr, M.sk, HEAD);
      if (!big && o.ex !== undefined && RIG.K >= 0.9) faceSmall(L, M, o.ex | 0);
    }
    hair(L, M, o);
    beastly(L, M);
    if (!L.fur) beard(L, M, o);
    hat(L, M, o);
    if (hasAcc(L, 'earring')) for (const sg of [1, -1]) ball(hp(-0.02, sg * 1.06, -0.44), 0.13 * hr, M.gold, ACC);
    if (hasAcc(L, 'scarf')) {
      ell(add(N, Ut, 0.7 * s), Ft, St, Ut, 2.5 * s, 2.7 * s, 1.35 * s, M.acc, ACC);
      const q = pt(N, Ft, -1.8 * s, St, -1.2 * s, Ut, 0.8 * s),
        e = add(v3(q[0], q[1], q[2] - 5.4 * s + Math.hypot(G[0], G[1]) * 0.5), G, 0.95);
      cap(q, e, 1.05 * s, 0.75 * s, M.acc, ACC);
    }
    if (hasAcc(L, 'gull')) gull(s, b, o);
    if (hasAcc(L, 'mote')) mote(s, o);
    if (coat && !L.cape)
      for (const q of [-1, 1]) cap(pt(N, Ft, 1.5 * s, St, q * 1.7 * s, Ut, 0.2 * s), pt(N, Ft, -1.7 * s, St, q * 1.4 * s, Ut, 1.1 * s), 0.55 * s, 0.75 * s, M.O === 'admiral' ? M.gold : M.topL, BODY);
  }
  /** A cape with its own weather: it is always blowing somewhere, the hem is in rags, and now and then something runs down it. */
  function stormCape(L, s, b, o) {
    const { Ut, Ft, St } = A,
      N = J.N,
      G = o.g,
      t = o.tm || 0,
      c1 = ramp(L.cape),
      c2 = ramp(shade(L.cape, -0.24)),
      li = ramp(mixC(rgb(L.cape), 0x9fd8ff, 0.62)),
      gu = 0.55 + 0.45 * Math.sin(t * 1.1) * Math.sin(t * 0.43 + 1),
      fl = (t * 0.41) % 1,
      hit = fl < 0.07 || (fl > 0.1 && fl < 0.13) ? Math.floor(t * 0.41) % 7 : -1;
    for (let i = 0; i < 9; i++) {
      const q = (i - 4) / 4,
        w = Math.sin(t * 4.6 + i * 0.85) * 0.9 + Math.sin(t * 2.3 - i * 0.6) * 0.8,
        // it blows out to both sides, so there is something of it to see from the front
        out = q * (6.6 + gu * 1.6) + w * 0.7,
        back = -4 - gu * 2.4 + Math.abs(q) * 2.2,
        a = pt(N, Ft, (-2.1 + Math.abs(q) * 1.7) * s, St, q * 3.9 * b * s, Ut, (0.4 - Math.abs(q) * 0.9) * s),
        e = v3(
          a[0] + (Ft[0] * back + St[0] * out) * s + G[0] * 1.15,
          a[1] + (Ft[1] * back + St[1] * out) * s + G[1] * 1.15,
          Math.max(1.2 * s, a[2] - (17.4 + ((i * 5) % 3) * 0.9 - gu * 2.2 - Math.abs(q) * 1.6) * s + Math.hypot(G[0], G[1]) * 0.8 + G[2] + w * 0.5 * s),
        ),
        m = v3(lerp(a[0], e[0], 0.4) - Ft[0] * 0.9 * s, lerp(a[1], e[1], 0.4) - Ft[1] * 0.9 * s, lerp(a[2], e[2], 0.48)),
        c = i & 1 ? c2 : c1;
      cap(a, m, 1.05 * s, 1.5 * s, c, CAPE);
      cap(m, e, 1.5 * s, 1.25 * s, c, CAPE);
      cap(e, v3(e[0] - Ft[0] * 0.8 * s, e[1] - Ft[1] * 0.8 * s, Math.max(0.8 * s, e[2] - (1.5 + (i % 3) * 0.7) * s)), 1.1 * s, 0.3 * s, li, CAPE);
      if (i === hit + 1) {
        // down one fold, from the collar to the hem
        const g = ramp('#e9f6ff', 'glow');
        let z = a;
        for (let j = 1; j <= 5; j++) {
          const u = j / 5,
            y = u < 0.5 ? mix3(a, m, u * 2) : mix3(m, e, u * 2 - 1),
            x = pt(y, St, (j % 2 ? 1.1 : -1.1) * s, Ft, -1.5 * s, Ut, 0);
          cap(z, x, 0.42 * s, 0.36 * s, g, CAPE);
          z = x;
        }
      }
    }
    // a high collar, open at the throat
    for (let i = 0; i < 7; i++) {
      const a = 1.1 + (i / 6) * (TAU - 2.2),
        x = Math.cos(a),
        y = Math.sin(a);
      cap(pt(N, Ft, x * 2.1 * s, St, y * 2.8 * b * s, Ut, 0.1 * s), pt(N, Ft, x * 2.7 * s, St, y * 3.3 * b * s, Ut, 2.3 * s), 0.85 * s, 0.62 * s, i & 1 ? c2 : c1, CAPE);
    }
    ball(pt(N, Ft, 2.2 * s, St, 0, Ut, -0.5 * s), 0.75 * s, ramp('#e9f6ff', 'metal'), CAPE);
  }
  /** A gull that has decided it lives here. It sits on the shoulder nearer to you, looks about, and opens its wings when the ride gets rough. */
  function gull(s, b, o) {
    const { Ut, Ft, St } = A,
      G = o.g,
      t = o.tm || 0,
      n = Math.floor(t * 0.7),
      f = Math.min(1, ((t * 0.7) % 1) * 7), // it turns its head all at once, the way they do
      look = lerp(GAZE[(n + 5) % 6], GAZE[n % 6], f),
      ro = clamp((Math.hypot(G[0], G[1]) + Math.abs(G[2]) - 2.2) / 3.4, 0, 1),
      w = ramp('#fbf8f0'),
      gr = ramp('#9fb0c4'),
      bl = ramp('#2a2636'),
      or = ramp('#f0a030'),
      B = pt(J.shR, Ut, (3.5 + ro * 0.5) * s, St, 0.5 * b * s, Ft, -0.3 * s),
      F = RIG.nrm(v3(Ft[0] + Ut[0] * 0.34, Ft[1] + Ut[1] * 0.34, Ft[2] + Ut[2] * 0.34)),
      U_ = RIG.nrm(v3(Ut[0] - Ft[0] * 0.34, Ut[1] - Ft[1] * 0.34, Ut[2] - Ft[2] * 0.34));
    for (const sg of [1, -1]) cap(pt(B, Ft, 0.2 * s, St, sg * 0.5 * s, Ut, -0.8 * s), pt(B, Ft, 0.4 * s, St, sg * 0.5 * s, Ut, -2 * s), 0.26 * s, 0.3 * s, or, ACC);
    ell(B, F, St, U_, 2.5 * s, 1.45 * s, 1.45 * s, w, ACC);
    cap(pt(B, F, -1.9 * s, St, 0, U_, 0.2 * s), pt(B, F, -3.9 * s, St, 0, U_, 0.1 * s), 0.75 * s, 0.4 * s, w, ACC);
    for (const sg of [1, -1]) {
      const a = pt(B, F, 0.9 * s, St, sg * 1.1 * s, U_, 0.6 * s);
      if (ro > 0.08) {
        const be = Math.sin(t * 15) * 0.6 * ro,
          m = pt(a, F, -0.6 * s, St, sg * 3 * ro * s, U_, (2.2 + be) * ro * s),
          e = pt(m, F, (-2.6 + ro * 1.4) * s, St, sg * 3 * ro * s, U_, (0.4 + be * 2.4) * ro * s);
        cap(a, m, 0.85 * s, 0.75 * s, gr, ACC);
        cap(m, e, 0.75 * s, 0.35 * s, gr, ACC);
        cap(mix3(m, e, 0.8), pt(e, F, -0.8 * s, St, sg * 0.5 * s, U_, 0), 0.4 * s, 0.2 * s, bl, ACC);
      } else {
        ell(pt(B, F, -0.55 * s, St, sg * 0.85 * s, U_, 0.4 * s), F, St, U_, 2.5 * s, 0.75 * s, 1.05 * s, gr, ACC);
        cap(pt(B, F, -2.4 * s, St, sg * 0.75 * s, U_, 0.2 * s), pt(B, F, -4.1 * s, St, sg * 0.4 * s, U_, 0.2 * s), 0.5 * s, 0.25 * s, bl, ACC);
      }
    }
    const c = Math.cos(look),
      q = Math.sin(look),
      D = v3(Ft[0] * c + St[0] * q, Ft[1] * c + St[1] * q, Ft[2] * c + St[2] * q),
      X = v3(St[0] * c - Ft[0] * q, St[1] * c - Ft[1] * q, St[2] * c - Ft[2] * q),
      H = pt(B, F, 1.9 * s, St, 0, U_, 1.75 * s);
    cap(pt(B, F, 1.4 * s, St, 0, U_, 0.6 * s), H, 1.1 * s, 1.15 * s, w, ACC);
    ball(H, 1.28 * s, w, ACC);
    cap(add(H, D, 1 * s), pt(H, D, 2.5 * s, X, 0, Ut, -0.35 * s), 0.46 * s, 0.24 * s, or, ACC);
    for (const sg of [1, -1]) ball(pt(H, D, 0.78 * s, X, sg * 0.86 * s, Ut, 0.35 * s), 0.34 * s, bl, ACC);
  }
  const GAZE = [0, 0.9, 0.2, -0.8, 1.5, -0.3];
  /** What the stones hummed, or a piece of it: a small light that goes round whoever listened. */
  function mote(s, o) {
    const t = (o.tm || 0) * 1.5,
      m = ramp('#c9fff4', 'glow'),
      C = J.C;
    for (let i = 5; i >= 0; i--) {
      const a = t - i * 0.13;
      ball(v3(C[0] + Math.cos(a) * 8.6 * s, C[1] + Math.sin(a) * 8.6 * s, C[2] + (1.2 + Math.sin(a * 1.7) * 2.4) * s), (i ? 0.62 - i * 0.09 : 1.05) * s, m, OFF);
    }
  }
  /** A weapon by itself, drawn slantwise into a sprite about 64 pixels across. */
  function lying(slot, w, f) {
    const W = v3(0.74, 0, 0.67),
      E = v3(-0.67, 0, 0.74);
    if (w.k === 'fists') {
      const g = ramp(w.c || '#d8b48a', 'metal'),
        t = ramp(w.g || w.c || '#d8b48a', 'metal'),
        h = ramp(w.h || '#5a3b28');
      RIG.begin(6 * f, 176, 176);
      for (const [x, z, i] of [
        [-2.6, 1.6, ARM_L],
        [2.4, -1.4, ARM_R],
      ]) {
        cap(v3(x - 3.4, 0, z - 3), v3(x - 0.6, 0, z - 0.4), 1.5, 1.75, h, i);
        cap(v3(x - 1.8, -0.1, z - 1.5), v3(x + 0.3, -0.1, z + 0.5), 1.85, 2.1, g, i);
        ball(v3(x + 0.6, 0, z + 0.8), 2.2, g, i);
        for (let q = -1; q <= 1; q++) ball(v3(x + 1.5 - q * 1.1, -1.4, z + 1.6 + q * 1.1), 0.75, t, i);
      }
      return PUP.bake(slot);
    }
    if (w.k === 'kicks') {
      // the pair of them, standing by the door
      RIG.begin(5 * f, 176, 176);
      const none = v3(0, 0, 0);
      for (const [x, y, z, id] of [
        [-1.9, 1.4, -4.2, LEG_L],
        [1.5, -0.4, -3.2, LEG_R],
      ])
        ironBoot(w, v3(x - 1, y, z + 8), v3(x - 0.6, y, z + 1.4), v3(x - 1.4, y, z + 0.9), v3(x + 1.7, y, z + 0.8), 1, id, none, 0, 1);
      return PUP.bake(slot);
    }
    if (w.k === 'twin') {
      const l = w.l || 15;
      RIG.begin(Math.min(4.2, 62 / ((l + 5) * 0.8)) * f, 176, 176);
      for (const sd of [-1, 1]) weapon(w, v3(sd * l * 0.36, sd * 0.6, -l * 0.34), v3(-0.66 * sd, 0, 0.75), v3(0.75 * sd, 0, 0.66), 1, sd > 0 ? WPN : OFF);
      return PUP.bake(slot);
    }
    if (w.k === 'buckler') {
      RIG.begin(3.5 * f, 176, 176);
      weapon(w, v3(-6.4, -2, -6.4), v3(0.72, 0, 0.69), v3(-0.69, 0, 0.72), 1, WPN);
      plate(w, v3(1.6, 3, -1.8), RIG.nrm(v3(0.2, 0.94, 0.3)), v3(0.16, 0, 1), 1.12, OFF);
      return PUP.bake(slot);
    }
    if (w.k === 'anchor') {
      // hung up by its chain, with the rest of it in a heap behind
      RIG.begin(3.9 * f, 176, 176);
      const m = ramp(w.cc || '#9aa3b2', 'metal'),
        D = RIG.nrm(v3(0.62, 0.1, -0.78)),
        E = RIG.nrm(v3(0.78, 0.2, 0.62)),
        P = v3(-3.2, 0, 4.4);
      links(t => v3(-2.6 + Math.cos(t * 13 + 2.2) * (5.6 - t * 1.8), -4 + t * 3, -3 + Math.sin(t * 13 + 2.2) * (5 - t * 1.8) + t * 2), 62, 1.02, m, OFF);
      links(t => v3(P[0] - 1.4 * t * t, P[1], P[2] + 5.4 * t), 5.6, 1.02, m, OFF);
      anchor(w, P, D, E, 1, WPN);
      return PUP.bake(slot);
    }
    const l = w.k === 'spear' || w.k === 'staff' ? 34 : (w.l || 17) + 6,
      K = Math.min(4.2, 62 / (l * 0.74));
    RIG.begin(K * f, 176, 176);
    weapon(w, v3(0, 0, 0), W, E, 1, WPN);
    return PUP.bake(slot);
  }
  /** A weapon by itself, no larger than `fit` pixels either way: whatever is longer is drawn smaller, not cut off. */
  function alone(slot, w, fit) {
    const s = lying(slot, w, 1),
      m = Math.max(slot.w, slot.h);
    return fit && m > fit ? lying(slot, w, (fit / m) * 0.985) : s;
  }
  /** A shield the size of a gate, standing on its rim and facing `a`; `tilt` degrees further forward, 90 is flat on its face. */
  function giant(slot, w, a, tilt) {
    const s = 4.4,
      r = (w.sr || 5.2) * s,
      ca = Math.cos(a),
      sa = Math.sin(a),
      c = Math.cos((tilt * Math.PI) / 180),
      q = Math.sin((tilt * Math.PI) / 180);
    RIG.begin(2, 176, 236);
    plate(w, v3(ca * r * q, sa * r * q, r * c + 3 * q), v3(ca * c, sa * c, -q), v3(ca * q, sa * q, c), s, OFF);
    return PUP.bake(slot);
  }
  /** `n` links of chain running along W, `sc` times as thick as a hand could hold; the middle of the picture is the middle of it. */
  function chain(slot, c, W, n = 2, sc = 1) {
    const l = n * PITCH * sc;
    RIG.begin(2, 176, 176);
    links(t => v3(W[0] * l * (t - 0.5), W[1] * l * (t - 0.5), W[2] * l * (t - 0.5)), l, sc, ramp(c, 'metal'), WPN);
    return PUP.bake(slot);
  }
  /** Only the anchor, `sc` times as large as somebody could lift, pointing along W; the middle of the picture is its crown, `dip` units under the ground. */
  function hook(slot, w, W, sc = 1, dip = 0) {
    const e = W[2],
      E = Math.abs(e) > 0.9 ? RIG.nrm(v3(1, 0.24, 0)) : RIG.nrm(v3(-W[0] * e, -W[1] * e, 1 - e * e)),
      l = 10.4 * (w.z || 1) * sc;
    RIG.begin(2, 176, sc > 3 ? 316 : 176);
    if (dip) RIG.ground(1);
    anchor(w, v3(-W[0] * l, -W[1] * l, -W[2] * l - dip), W, E, sc, WPN);
    RIG.ground(0);
    return PUP.bake(slot);
  }
  return { draw, dress, weapon, alone, giant, hook, chain, yonder, HAIRLINE };
})();
