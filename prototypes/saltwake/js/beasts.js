/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake beasts: animals and monsters, built from the same shaded solids as the people so they
   turn, walk and strike in any direction. */
'use strict';
const BEAST = (() => {
  const { ball, cap, ell, ramp, begin } = RIG;
  const F = [1, 0, 0],
    S = [0, 1, 0],
    U = [0, 0, 1];
  let k = 1,
    lift = 0;
  /** A point of the animal: forward, right, up. */
  const B = (f, s, u) => [(F[0] * f + S[0] * s + U[0] * u) * k, (F[1] * f + S[1] * s + U[1] * u) * k, (F[2] * f + S[2] * s + U[2] * u) * k + lift];
  const C = (a, b, r0, r1, m, id) => cap(B(...a), B(...b), r0 * k, r1 * k, m, id);
  const O = (a, r, m, id) => ball(B(...a), r * k, m, id);
  const E = (a, rf, rs, ru, m, id, fn) => ell(B(...a), F, S, U, rf * k, rs * k, ru * k, m, id, fn);
  const INK = ramp('#15101f'),
    WHT = ramp('#f7f1e4');
  /** Where a foot is at step phase q: planted while it moves back, lifted while it swings forward. */
  function step(q, len, up, duty = 0.55) {
    q -= Math.floor(q);
    if (q < duty) return [len * (0.5 - q / duty), 0];
    const t = (q - duty) / (1 - duty);
    return [len * (-0.5 + t * t * (3 - 2 * t)), Math.sin(t * Math.PI) * up];
  }
  const eye = (a, r, c) => {
    O(a, r, INK, 12);
    if (c) O([a[0] + r * 0.7, a[1], a[2] + r * 0.2], r * 0.6, ramp(c, 'glow'), 12);
  };
  const KIND = {
    /* a: 0..1 gathers to strike, 1..2 strikes; m: 0..1 how much it is moving */
    wolf(q) {
      const c = ramp(q.c || '#8d94a8'),
        d = ramp(q.d || '#59607a'),
        l = ramp('#c8cddb'),
        w = Math.min(1, q.a),
        z = Math.max(0, q.a - 1),
        run = q.m,
        bob = Math.cos(q.ph * TAU * 2) * 0.7 * run,
        cr = w * (1 - z) * 2.4,
        ex = z * 4,
        // sitting: haunches down, chest up, front legs straight, the tail laid round (0..1, so that it sits down and gets up)
        r = q.rest * (1 - run),
        hw = q.howl * (1 - run),
        to = r ? (a, b) => a.map((v, i) => v + (b[i] - v) * r) : a => a;
      const legs = [
        [6, 2.1, 0],
        [6, -2.1, 0.5],
        [-6.4, 2.1, 0.55],
        [-6.4, -2.1, 0.05],
      ];
      legs.forEach(([f, s, o], i) => {
        const [x, u] = step(q.ph + o, 9 * run, 4 * run),
          fr = i < 2,
          fx = f + x + (z ? (fr ? 5 : -5) * z : 0),
          up = u + (z ? 3 * z : 0),
          hip = to([f * (fr ? 1 : 0.95), s, 8.4 - cr], fr ? [4.2, s * 0.86, 9.6] : [-3, s * 1.3, 4.4]),
          kn = to([f + x * 0.4 + (fr ? 1.1 : -1.6), s, 4.4 - cr * 0.5 + up * 0.7], fr ? [5, s * 0.86, 5] : [1.4, s * 1.75, 4.5]),
          ft = to([fx - 0.4, s, 0.9 + up], fr ? [5.1, s * 0.86, 0.9] : [-1.2, s * 1.7, 0.9]);
        C(hip, kn, fr ? 1.7 : 2.2, 1.2, i % 2 ? d : c, 1 + i);
        C(kn, ft, 1.15, 0.85, d, 1 + i);
        O(to([fx + 0.5, s, 0.8 + up], fr ? [6, s * 0.86, 0.8] : [1.4, s * 1.7, 0.8]), 1.05, d, 1 + i);
      });
      if (r) C(to([-3.6, 0, 9.4], [-2.4, 0, 6.6]), to([4.4, 0, 9.6], [2.4, 0, 11.4]), 2.8 + r * 0.7, 2.8 + r * 0.6, c, 5);
      E(to([4.4 + ex * 0.4, 0, 9.6 - cr + bob], [3, 0, 11.4]), 4.6 - r * 0.9, 3.3, 3.9 + r * 0.6, c, 5, (f, s, u) => (u < -0.45 || (r > 0.5 && f > 0.5) ? l : u > 0.55 ? d : c));
      E(to([-3.6, 0, 9.4 - cr * 0.6 - bob], [-3.6, 0, 4.9]), 5.4 - r, 2.8 + r * 0.8, 3.2 + r, c, 5, (f, s, u) => (u < -0.55 ? l : u > 0.6 ? d : c));
      for (let i = 0; i < 4; i++) O(to([5.4 - i * 2.2, 0, 12.6 - cr - i * 0.4 + bob], [1.2 - i * 2.2, 0, 14.4 - i * 2.4]), 1.5 - i * 0.12, d, 5);
      const wag = Math.sin(q.t * (run ? 9 : 3)) * 1.4,
        t1 = to([-13, wag, 11.5 + w * 2], [-10, 3.6 + wag * 0.4, 1.9]);
      C(to([-8, 0, 10 - cr], [-6.8, 0, 2.8]), t1, 1.5, 1.9, d, 6);
      C(t1, to([-16.6, wag * 1.6, 10.4 + w * 3], [-6.6, 7 + wag * 0.7, 1.4]), 1.8, 0.4, d, 6);
      const hx = lerp(10 + ex, 6.2, r) - hw * 1.4,
        hz = lerp(13.4 - cr * 1.5 + bob * 0.6, 18.4, r) + hw * 0.8;
      C(to([6, 0, 11.4 - cr], [3.4, 0, 13]), [hx - 1, 0, hz], 2.8, 2.6, c, 5);
      E([hx, 0, hz], 3.1, 2.8, 2.7, c, 7, (f, s, u) => (u < -0.5 ? l : c));
      C([hx + 1.6 - hw * 0.6, 0, hz - 0.7 + hw * 1.7], [hx + 5.4 - hw * 2.4, 0, hz - 1.2 + z * 0.6 + hw * 6], 1.6, 1.05, l, 7);
      if (w > 0.3 || z) {
        C([hx + 1.4, 0, hz - 2], [hx + 4.6, 0, hz - 3.2 - w], 1, 0.6, ramp('#8a2f3a'), 7);
        O([hx + 4.6, 0.6, hz - 2], 0.4, WHT, 12);
      }
      O([hx + 5.8 - hw * 2.9, 0, hz - 0.8 + hw * 6.4], 0.75, INK, 12);
      for (const s of [1, -1]) {
        C([hx - 1, s * 1.7, hz + 1.8], [hx - 1.8 - w, s * 2.1, hz + 4.6 - w], 1.1, 0.3, d, 8);
        eye([hx + 2.1, s * 1.5, hz + 0.6], 0.62, '#ffd23f');
      }
    },
    crab(q) {
      const c = ramp(q.c || '#d9583f'),
        d = ramp('#8f2f34'),
        l = ramp('#f0a070'),
        w = Math.min(1, q.a),
        z = Math.max(0, q.a - 1),
        b = Math.sin(q.t * 9) * 0.4 * (0.3 + q.m);
      for (const s of [1, -1])
        for (let i = 0; i < 3; i++) {
          const [x, u] = step(q.ph * 1.6 + i / 3 + (s > 0 ? 0 : 0.5), 5 * q.m, 2.4 * q.m),
            f = -3.6 + i * 2.8;
          const kn = [f - 0.8, s * (8.6 + i * 0.3), 6 + u * 0.8];
          C([f, s * 5, 5], kn, 1.15, 0.95, c, 1);
          C(kn, [f - 1.2, s * (11.4 + i * 0.4 + x * 0.5), 0.5 + u], 0.95, 0.35, d, 1);
        }
      E([0, 0, 6.2 + b], 5.4, 7.6, 3.9, c, 3, (f, s, u) => (u < -0.35 ? l : (Math.abs(s) - 0.45) ** 2 + (f + 0.1) ** 2 < 0.03 ? d : u > 0.78 ? l : c));
      for (const s of [1, -1]) {
        const big = s > 0 ? 1.25 : 0.95,
          up = 9 + w * 6 - z * 8,
          fw = 7.6 - w * 3 + z * 8.6,
          sd = s * (7.4 - z * 4);
        C([2.6, s * 6, 6.4], [5 - w * 2 + z * 3, s * 9.4, up * 0.8], 1.5, 1.4, c, 5);
        C([5 - w * 2 + z * 3, s * 9.4, up * 0.8], [fw, sd, up], 1.5, 1.9 * big, c, 5);
        O([fw + 1.6, sd, up + 0.6], 2.7 * big, c, 6);
        const gap = 0.6 + w * 1.6 - z * 1.8;
        C([fw + 2.4, sd, up + 1.6], [fw + 6.4 * big, sd, up + 2 + gap], 1.6 * big, 0.45, l, 6);
        C([fw + 2.4, sd, up - 0.2], [fw + 5.8 * big, sd, up - gap], 1.2 * big, 0.35, d, 6);
        C([3.6, s * 1.9, 8.4 + b], [4.6, s * 2.3, 11.6 + b], 0.5, 0.45, d, 7);
        O([4.8, s * 2.3, 12 + b], 1.05, WHT, 7);
        O([5.6, s * 2.3, 12.1 + b], 0.55, INK, 12);
      }
    },
    jelly(q) {
      const c = ramp(q.c || '#c98be0', 'glow'),
        d = ramp('#8a56b0'),
        l = ramp('#f2c6f0', 'glow'),
        p = Math.sin(q.t * 3.4),
        w = Math.min(1, q.a),
        z = Math.max(0, q.a - 1),
        h = 13 + p * 1.2 + w * 2 - z * 3,
        r = 7.4 - p * 0.7 + w * -1.2 + z * 3.4;
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * TAU;
        let o = [Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, h];
        for (let j = 1; j < 6; j++) {
          const n = [
            Math.cos(a) * (r * 0.6 + j * z * 2) + Math.sin(q.t * 4 + j * 0.8 + i) * 0.9 - q.m * j * 0.7,
            Math.sin(a) * (r * 0.6 + j * z * 2) + Math.cos(q.t * 3.4 + j * 0.9 + i) * 0.9,
            h - j * 2.3 + z * j,
          ];
          C(o, n, 0.95 - j * 0.12, 0.85 - j * 0.12, i % 2 ? l : d, 1);
          o = n;
        }
      }
      E([0, 0, h], r, r, 7.2 + p * 0.6, c, 3, (f, s, u) => (u < -0.16 ? null : u < 0.06 ? l : (f * f * 3 + s * s * 3) % 0.55 < 0.12 && u > 0.35 ? l : c));
      for (const s of [1, -1]) eye([r * 0.86, s * 2.3, h + 1.6], 0.9);
      if (w > 0.4)
        for (let i = 0; i < 5; i++) O([rnd.r(-r, r), rnd.r(-r, r), h + rnd.r(-6, 6)], 0.8, ramp('#fff6b0', 'glow'), 9);
    },
    shark(q) {
      const c = ramp(q.c || '#5f7d9c'),
        l = ramp('#dfe8ee'),
        d = ramp('#3f566f'),
        z = Math.max(0, q.a - 1),
        w = Math.min(1, q.a),
        sw = Math.sin(q.t * (6 + q.m * 5 + z * 8)) * (1.4 + z),
        h = 8.6 + Math.sin(q.t * 2) * 0.8;
      const at = f => [f, f < 2 ? sw * ((2 - f) / 14) ** 1.6 * 3 : 0, h];
      const skin = (f, s, u) => (u < -0.28 ? l : c);
      E(at(4), 7.4, 3.9, 3.9, c, 3, skin);
      E(at(-2), 7, 3.4, 3.5, c, 3, skin);
      E(at(-8), 5.6, 2.2, 2.4, c, 3, skin);
      const t = at(-13);
      C(at(-9), t, 1.7, 1, c, 3);
      C(t, [-18, t[1] * 1.5, h + 5.6], 1.1, 0.3, d, 4);
      C(t, [-16.4, t[1] * 1.4, h - 3], 1, 0.3, d, 4);
      C([1, 0, h + 3.2], [-3, 0, h + 8.6], 1.7, 0.3, d, 4);
      for (const s of [1, -1]) {
        C([3, s * 3, h - 1.6], [-1.6, s * (8.4 + sw * 0.4), h - 3.4], 1.5, 0.35, d, 5);
        eye([9, s * 2.6, h + 1], 0.62);
        for (let i = 0; i < 3; i++) C([5 - i * 1.3, s * 3.75, h + 1], [4.6 - i * 1.3, s * 3.85, h - 1], 0.28, 0.28, d, 3);
      }
      C([9, 0, h + 0.7], [13.6, 0, h + 0.4 + w * 1.2], 2.6, 1.2, c, 3);
      if (w > 0.1 || z) {
        const o = w * 2.2;
        C([8, 0, h - 1.4], [11.6, 0, h - 1.8 - o], 2, 1.2, l, 6);
        C([9, 0, h - 0.7], [12, 0, h - 0.8 - o * 0.4], 1.6, 1, ramp('#8a2f3a'), 6);
        for (let i = 0; i < 4; i++) O([12 - i * 0.6, (i - 1.5) * 1, h - 0.4], 0.42, WHT, 12);
      }
    },
    gull(q) {
      const w = ramp('#f4f1ea'),
        g = ramp('#aeb8c6'),
        d = ramp('#3a3f52'),
        fl = q.rest ? 0 : Math.sin(q.t * (q.glide ? 2 : 10)) * (q.glide ? 0.25 : 1),
        h = q.rest ? 4.4 : 6;
      E([0, 0, h], 4.4, 2.1, 2, w, 3);
      C([-3, 0, h], [-6.6, 0, h - 0.2], 1.3, 1, g, 3);
      O([4, 0, h + 1.8], 1.75, w, 4);
      C([5.4, 0, h + 1.7], [7.6, 0, h + 1.2], 0.7, 0.35, ramp('#f2a541'), 5);
      for (const s of [1, -1]) {
        O([4.9, s * 1, h + 2.4], 0.42, INK, 12);
        if (q.rest) {
          C([1.4, s * 1.9, h + 0.6], [-5, s * 1.2, h + 0.2], 1.3, 0.5, g, 6);
          C([0.4, s * 0.8, h - 1.6], [0.6, s * 0.8, 0.3], 0.4, 0.4, ramp('#f2a541'), 1);
        } else {
          C([0.8, s * 1.4, h + 0.8], [0.4, s * 6.4, h + 1.6 + fl * 4], 1.25, 1.05, w, 6);
          C([0.4, s * 6.4, h + 1.6 + fl * 4], [-2.4, s * 12, h + 0.8 + fl * 2.2], 1.05, 0.45, g, 6);
          O([-2.6, s * 12.2, h + 0.8 + fl * 2.2], 0.6, d, 6);
        }
      }
    },
    sheep(q) {
      const wool = ramp(q.c || '#f3ead6'),
        d = ramp('#3b3140'),
        k = 1 - 0.46 * (q.sq || 0),
        w = 1 + 0.2 * (q.sq || 0),
        bob = Math.sin(q.ph * TAU * 2) * 0.6 * q.m;
      [
        [3.6, 1.8, 0],
        [3.6, -1.8, 0.5],
        [-3.6, 1.8, 0.5],
        [-3.6, -1.8, 0],
      ].forEach(([f, s, o]) => {
        const [x, u] = step(q.ph + o, 5 * q.m, 2 * q.m);
        C([f, s, 4.6 * k], [f + x, s, 0.8 + u], 0.95, 0.75, d, 1);
      });
      const n = 11;
      for (let i = 0; i < n; i++) {
        const a = i * 2.4,
          u = 1 - (i / n) * 1.7,
          r = Math.sqrt(Math.max(0, 1 - u * u));
        O([Math.cos(a) * r * 4.4 * w - 0.6, Math.sin(a) * r * 2.9 * w, (7.6 + u * 2.6 + bob) * k], 2.7, wool, 3);
      }
      E([-0.6, 0, (7.4 + bob) * k], 5.6 * w, 4 * w, 3.8 * k, wool, 3);
      const hz = (8.6 + bob * 1.4) * (1 - 0.3 * (q.sq || 0)) - (q.graze ? 5 : 0),
        hf = 6.4 + (q.graze ? 1 : 0);
      E([hf, 0, hz], 2.7, 1.8, 2, d, 5);
      O([hf - 1.8, 0, hz + 1.8], 1.7, wool, 3);
      for (const s of [1, -1]) {
        C([hf - 1, s * 1.6, hz + 0.6], [hf - 1.8, s * 3.6, hz], 0.75, 0.4, d, 6);
        O([hf + 1.4, s * 1.25, hz + 0.6], 0.55, WHT, 12);
        O([hf + 1.9, s * 1.35, hz + 0.6], 0.3, INK, 12);
      }
    },
    wisp(q) {
      const c = ramp(q.c || '#8fe3c0', 'glow'),
        d = ramp('#4fa88a', 'glow'),
        l = ramp('#f4ffe0', 'glow'),
        w = Math.min(1, q.a),
        h = 13 + Math.sin(q.t * 3) * 1.6,
        r = 4.8 + w * 1.6;
      for (let i = 0; i < 7; i++)
        O([-i * 0.5 * (0.4 + q.m * 2.4) + Math.sin(q.t * 7 + i) * 0.7, Math.cos(q.t * 6 + i * 1.3) * 0.8, h + 1.5 + i * 1.9], Math.max(0.5, r * 0.8 - i * 0.55), i % 2 ? d : c, 2);
      O([0, 0, h], r, c, 3);
      O([1.4, 0, h - 0.4], r * 0.66, l, 3);
      for (const s of [1, -1]) {
        O([r * 0.86, s * 1.5, h + 0.4], 0.85, INK, 12);
        const a = q.t * 2.6 + (s > 0 ? 0 : Math.PI);
        O([Math.cos(a) * (8 - w * 3), Math.sin(a) * (8 - w * 3), h + Math.sin(a * 2) * 2], 1.2 + w * 0.5, l, 4);
      }
    },
    golem(q) {
      const c = ramp(q.c || '#8a7f78'),
        d = ramp('#5f5660'),
        g = ramp('#ff8a3c', 'glow'),
        w = Math.min(1, q.a),
        z = Math.max(0, q.a - 1),
        bob = Math.abs(Math.sin(q.ph * TAU)) * 1.2 * q.m,
        ln = z * 5 - w * (1 - z) * 2;
      for (const s of [1, -1]) {
        const [x, u] = step(q.ph + (s > 0 ? 0 : 0.5), 9 * q.m, 3.4 * q.m, 0.62);
        C([-0.6, s * 4, 11], [x * 0.5 + 1, s * 4.6, 6 + u * 0.6], 3, 2.9, d, 1 + (s > 0));
        C([x * 0.5 + 1, s * 4.6, 6 + u * 0.6], [x, s * 4.8, 2.4 + u], 2.9, 3.1, c, 1 + (s > 0));
        C([x - 1.4, s * 4.8, 1.6 + u], [x + 3, s * 4.8, 1.5 + u], 2.2, 1.7, d, 1 + (s > 0));
      }
      const by = 19 + bob - z * 5;
      E([ln * 0.3, 0, 13 + bob - z * 2], 4.6, 5.6, 4.6, d, 3);
      E([ln, 0, by], 6.2, 8.6, 6.6, c, 4, (f, s, u) =>
        f > 0.2 && (Math.abs(s - u * 0.5) < 0.07 || Math.abs(s + 0.4 + u * 0.8) < 0.06) ? g : (((s * 7 + 20) | 0) + ((u * 5 + 20) | 0)) % 5 === 0 ? d : c,
      );
      for (const [f, s, u, r] of [
        [-3, 5, 25, 2.6],
        [-3.4, -4, 25.6, 2.9],
        [-4, 0, 26, 2.4],
      ])
        O([ln + f, s, u + bob - z * 5], r, ramp('#5f7a4a'), 5);
      E([ln + 4.6, 0, by + 5.4], 3.5, 3.4, 3.2, c, 6, (f, s, u) => (f > 0.3 && Math.abs(u) < 0.22 && Math.abs(s) < 0.72 ? (Math.abs(Math.abs(s) - 0.4) < 0.2 ? g : ramp('#2a2030')) : c));
      for (const s of [1, -1]) {
        const sh = [ln, s * 8.8, by + 3.6],
          up = w * 14 * (1 - z),
          sg = Math.sin(q.ph * TAU + (s > 0 ? Math.PI : 0)) * 3 * q.m,
          el = [ln + 2 + sg * 0.5 - up * 0.1 + z * 5, s * (11.4 - z * 3), by - 3.4 + up * 0.9 - z * 3],
          ha = [ln + 4 + sg + z * 11 - up * 0.2, s * (10.8 - z * 6), Math.max(3.4, by - 11 + up * 1.7 - z * 12)];
        O(sh, 3.7, d, 7);
        C(sh, el, 2.7, 2.6, c, 7);
        C(el, ha, 2.8, 3.6, d, 8);
        O(ha, 3.9, c, 8);
        O([ha[0] + 2, ha[1], ha[2] + 1], 1.2, g, 8);
      }
    },
    parrot(q) {
      const c = ramp(q.c || '#e4472e'),
        b = ramp('#2f7ac0'),
        y = ramp('#f2c14e'),
        fl = q.rest ? 0 : Math.sin(q.t * 13),
        h = q.rest ? 3.6 : 6,
        nod = q.rest ? Math.max(0, Math.sin(q.t * 3.1)) * 0.7 : 0;
      E([0, 0, h], 2.4, 1.9, 3, c, 3);
      C([-1, 0, h - 1.6], [-5, 0, h - 6 + (q.rest ? 1.4 : 4)], 1.1, 0.4, b, 2);
      O([1.6 + nod, 0, h + 3.6 - nod], 1.9, c, 4);
      C([3 + nod, 0, h + 3.7 - nod], [3.9 + nod, 0, h + 2.4 - nod], 0.95, 0.4, ramp('#2a2030'), 5);
      for (const s of [1, -1]) {
        O([2.4 + nod, s * 1.4, h + 4.1 - nod], 0.75, WHT, 4);
        O([2.8 + nod, s * 1.6, h + 4.1 - nod], 0.36, INK, 12);
        if (q.rest) C([0.4, s * 1.7, h + 1.4], [-2.6, s * 1.4, h - 2.6], 1.2, 0.5, b, 6);
        else {
          C([0.4, s * 1.2, h + 1], [0, s * 5, h + 1.4 + fl * 3.4], 1.2, 1, y, 6);
          C([0, s * 5, h + 1.4 + fl * 3.4], [-1.6, s * 9, h + 0.6 + fl * 2], 1, 0.4, b, 6);
        }
      }
    },
    cat(q) {
      const c = ramp(q.c || '#d98a4a'),
        l = ramp('#f7e6cc');
      [
        [2.4, 1, 0],
        [2.4, -1, 0.5],
        [-2.6, 1, 0.5],
        [-2.6, -1, 0],
      ].forEach(([f, s, o]) => {
        const [x, u] = step(q.ph + o, 4 * q.m, 1.6 * q.m);
        C([f, s, q.rest ? 1.6 : 3.4], [f + x + (q.rest ? 1.4 : 0), s, 0.6 + u], 0.75, 0.6, c, 1);
      });
      const z = q.rest ? 2.6 : 4.4;
      E([0, 0, z], 3.8, 1.8, 1.8, c, 3, (f, s, u) => (u < -0.4 ? l : Math.abs((f * 3 + 9) % 1) < 0.3 && u > 0.2 ? ramp(shade(q.c || '#d98a4a', -0.25)) : c));
      const tw = Math.sin(q.t * 2) * 1.4;
      C([-3.4, 0, z], [-5.4, tw * 0.6, z + 3], 0.7, 0.6, c, 2);
      C([-5.4, tw * 0.6, z + 3], [-5, tw * 1.4, z + 6], 0.6, 0.5, c, 2);
      E([4, 0, z + 2.2], 1.9, 1.9, 1.7, c, 4, (f, s, u) => (f > 0.4 && u < -0.1 ? l : c));
      for (const s of [1, -1]) {
        C([3.8, s * 1.1, z + 3.4], [3.7, s * 1.4, z + 4.8], 0.7, 0.15, c, 5);
        O([5.5, s * 0.75, z + 2.5], 0.36, INK, 12);
      }
    },
    hen(q) {
      const c = ramp(q.c || '#f3ead6'),
        r = ramp('#d9402f'),
        y = ramp('#f2a541'),
        pk = q.graze ? Math.max(0, Math.sin(q.t * 6)) : 0;
      for (const s of [1, -1]) {
        const [x, u] = step(q.ph * 1.5 + (s > 0 ? 0 : 0.5), 3 * q.m, 1.4 * q.m);
        C([0, s * 0.8, 2.6], [x, s * 0.8, 0.4 + u], 0.35, 0.35, y, 1);
      }
      E([0, 0, 4], 3.1, 2.2, 2.3, c, 3);
      C([-2.2, 0, 4.8], [-4.4, 0, 7.4], 1.2, 0.6, c, 3);
      const h = [2.8 + pk * 1.6, 0, 7 - pk * 5];
      C([1.8, 0, 5], h, 1.2, 1, c, 3);
      O(h, 1.25, c, 4);
      O([h[0] - 0.2, 0, h[2] + 1.4], 0.65, r, 5);
      C([h[0] + 1, 0, h[2]], [h[0] + 2.2, 0, h[2] - 0.2], 0.45, 0.2, y, 5);
      for (const s of [1, -1]) {
        O([h[0] + 0.7, s * 0.8, h[2] + 0.3], 0.3, INK, 12);
        E([-0.4, s * 1.9, 4.2], 1.9, 0.6, 1.3, ramp(shade(q.c || '#f3ead6', -0.16)), 4);
      }
    },
  };
  /* ---------- posing ---------- */
  const q = { ph: 0, t: 0, m: 0, a: 0, c: 0, d: 0, rest: 0, graze: 0, glide: 0, howl: 0 };
  /** Draw a beast facing `th` into the buffer. */
  function draw(kind, th, o, sc = 1, roll = 0, up = 0) {
    k = sc;
    lift = up;
    const c = Math.cos(th),
      s = Math.sin(th),
      cr = Math.cos(roll),
      sr = Math.sin(roll);
    F[0] = c;
    F[1] = s;
    F[2] = 0;
    S[0] = -s * cr;
    S[1] = c * cr;
    S[2] = sr;
    U[0] = s * sr;
    U[1] = -c * sr;
    U[2] = cr;
    KIND[kind](o);
  }
  /** The sprite of a beast in the world. `e` is anything with x, y and (optionally) fighter states. */
  function sprite(e, kind, fl = 0, o = {}) {
    const an = PUP.state(e),
      now = R.t,
      s = an.slot,
      busy = e.st && e.st !== 'idle';
    PUP.wear(e);
    if (s.w && an.fl === fl && (now === an.t || (!busy && now - an.t < (an.mv > 0.1 ? 0.03 : 0.07)))) return s;
    const dt = an.t < 0 ? 0.016 : clamp(now - an.t, 0, 0.25),
      dx = Math.abs(e.x - an.x) > 60 ? 0 : e.x - an.x,
      dy = Math.abs(e.y - an.y) > 60 ? 0 : e.y - an.y,
      d = Math.hypot(dx, dy * 1.3);
    an.t = now;
    an.x = e.x;
    an.y = e.y;
    an.fl = fl;
    const v = dt > 0.001 ? d / dt : 0,
      mv = v > 6 && e.st !== 'knock' && e.st !== 'hurt' && !e.dead;
    an.mv = clamp(an.mv + (mv ? 8 : -6) * dt, 0, 1);
    an.ph += d / (14 * (o.sc || 1));
    let want = an.th;
    const tg = e.alert && e.tgt && !e.tgt.dead ? e.tgt : null;
    if (e.st === 'atk' || e.st === 'charging') want = PUP.ground(Math.cos(e.aim), Math.sin(e.aim));
    else if (tg) want = PUP.ground(tg.x - e.x, tg.y - e.y);
    else if (mv) want = PUP.ground(dx, dy);
    else if (e.th !== undefined) want = e.th; // it is looking at something
    else if (e.f && Math.cos(an.th) * e.f < -0.2) want = e.f < 0 ? Math.PI - 0.4 : 0.4;
    let w = want - an.th;
    w -= TAU * Math.round(w / TAU);
    an.th += clamp(w, -11 * dt, 11 * dt);
    let a = 0;
    if (e.st === 'guard') a = 0.72;
    else if (e.st === 'atk') a = e.fired ? 1 + Math.max(0, 1 - (e.t - e.wd) / Math.max(0.12, e.rc * 0.8)) : (e.t / e.wd) ** 0.6;
    else if (e.st === 'charging') a = 2;
    an.a = (an.a || 0) + (a - (an.a || 0)) * Math.min(1, dt * 26);
    q.ph = an.ph;
    q.t = now + an.sway;
    q.m = an.mv;
    q.a = an.a;
    q.c = o.c || e.col || 0;
    q.d = o.d || 0;
    q.rest = o.rest || 0;
    q.graze = o.graze || 0;
    q.glide = o.glide || 0;
    q.howl = o.howl || 0;
    const sq = now - (e.sqT || -9); // since somebody landed on it
    q.sq = sq < 0.7 ? Math.exp(-6 * sq) * Math.cos(19 * sq) : 0;
    const roll = e.dead ? Math.min(1, e.t * 4) * 1.5 : e.st === 'knock' || e.st === 'air' ? Math.sin(e.t * 9) * 0.6 : e.st === 'stagger' ? Math.sin(now * 9) * 0.16 : e.st === 'hurt' ? 0.22 : 0;
    begin(2, 176, 236);
    draw(kind, an.th, q, o.sc || 1, roll, e.dead ? Math.min(1, e.t * 4) * 3 : 0);
    return PUP.bake(s, fl);
  }
  /** A beast that is not in the world (title screen, bestiary). */
  function still(slot, kind, o = {}) {
    q.ph = o.ph || 0;
    q.t = o.t || 0;
    q.m = o.m || 0;
    q.a = o.a || 0;
    q.c = o.c || 0;
    q.d = o.d || 0;
    q.rest = o.rest || 0;
    q.graze = o.graze || 0;
    q.glide = o.glide || 0;
    q.howl = o.howl || 0;
    q.sq = o.sq || 0;
    begin(o.k || 2, 176, 236);
    draw(kind, o.th || 0, q, o.sc || 1);
    return PUP.bake(slot || PUP.mkSlot(), o.fl || 0);
  }
  return { sprite, still, draw, KIND };
})();
