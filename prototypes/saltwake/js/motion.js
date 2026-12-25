/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake motion: what gives a body weight. Speed carries over from one pose into the next, hips lean into
   starts, stops and bends, cloth and hair swing past and settle, heads turn to what matters; and the poses
   for getting about: second jump, slide, side step, springs, landings, braking, climbing, diving. */
'use strict';
const MOTION = (() => {
  const DEG = Math.PI / 180,
    DIRS = [9, 13, 17, 20], // hands and weapons: directions, three numbers each
    PLAIN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 12, 16, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 37, 38, 39];
  // how much speed a part may keep when it is already where it should be: enough to follow through, never to flail
  const LOOSE = new Float32Array(PL).fill(26);
  for (const i of [3, 4, 5, 6, 7, 8, 26, 30, 31, 32, 33, 38]) LOOSE[i] = 150;
  for (const i of [12, 16, 35, 37]) LOOSE[i] = 1.6;
  const turnOf = a => a - 360 * Math.round(a / 360),
    A = [0, 0, 0],
    B = [0, 0, 0],
    C = [0, 0, 0];
  const unit = (o, p, i) => {
    const l = Math.hypot(p[i], p[i + 1], p[i + 2]) || 1;
    o[0] = p[i] / l;
    o[1] = p[i + 1] / l;
    o[2] = p[i + 2] / l;
    return o;
  };
  const between = (a, b) => Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1));
  /** Offset left after t seconds of a curve that starts x away moving at v and comes to rest after T. */
  function rest(x, v, T, t) {
    if (t >= T) return 0;
    const T2 = T * T,
      a = (-8 * v * T - 20 * x) / T2,
      A5 = -(a * T2 + 6 * v * T + 12 * x) / (2 * T2 * T2 * T),
      A4 = (3 * a * T2 + 16 * v * T + 30 * x) / (2 * T2 * T2),
      A3 = -(3 * a * T2 + 12 * v * T + 20 * x) / (2 * T2 * T);
    return ((((A5 * t + A4) * t + A3) * t + a / 2) * t + v) * t + x;
  }
  const tame = (c, k, x, v, T, loose) => {
    if (x * v < 0) T = Math.max(0.03, Math.min(T, (5 * Math.abs(x)) / Math.abs(v)));
    else v = Math.sign(v) * Math.min(Math.abs(v), (2.2 * Math.abs(x)) / T + loose);
    c.x[k] = x;
    c.v[k] = v;
    c.T[k] = T;
  };
  /** A new pose begins. Remember how far the body still is from it, and how fast every part was moving. */
  function carry(an, to, T) {
    const c = an.c || (an.c = { x: new Float32Array(PL), v: new Float32Array(PL), T: new Float32Array(PL), ax: new Float32Array(12), t: 0, len: 0 });
    const p = an.p,
      q = an.q,
      dt = Math.max(0.008, an.qd);
    c.t = 0;
    c.len = T;
    for (const i of PLAIN) {
      let x = p[i] - to[i],
        v = p[i] - q[i];
      if ((i > 30 && i < 34) || i === 38) (x = turnOf(x)), (v = turnOf(v));
      tame(c, i, x, v / dt, T, LOOSE[i]);
    }
    for (let j = 0; j < 4; j++) {
      const i = DIRS[j],
        n = unit(A, to, i),
        o = unit(B, p, i),
        x = between(n, o);
      // the axis that swings the new direction back onto the old one
      let k0 = n[1] * o[2] - n[2] * o[1],
        k1 = n[2] * o[0] - n[0] * o[2],
        k2 = n[0] * o[1] - n[1] * o[0],
        l = Math.hypot(k0, k1, k2);
      if (l < 0.001) (k0 = 0), (k1 = 0), (k2 = l = 1);
      c.ax[j * 3] = k0 / l;
      c.ax[j * 3 + 1] = k1 / l;
      c.ax[j * 3 + 2] = k2 / l;
      tame(c, i, x, (x - between(n, unit(C, q, i))) / dt, T, 3);
    }
  }
  /** Write this moment's pose: the target, plus whatever is left of where the body was coming from. */
  function settle(an, to, dt) {
    const p = an.p,
      c = an.c;
    if (dt > 0) {
      an.q.set(p);
      an.qd = dt;
    }
    p.set(to);
    if (!c || c.len <= 0) return;
    c.t += dt;
    if (c.t >= c.len) return void (c.len = 0);
    for (const i of PLAIN) if (c.x[i] || c.v[i]) p[i] += rest(c.x[i], c.v[i], c.T[i], c.t);
    for (let j = 0; j < 4; j++) {
      const i = DIRS[j],
        a = rest(c.x[i], c.v[i], c.T[i], c.t);
      if (!a) continue;
      const n = unit(A, to, i),
        x = c.ax[j * 3],
        y = c.ax[j * 3 + 1],
        z = c.ax[j * 3 + 2],
        s = Math.sin(a),
        k = Math.cos(a),
        d = (n[0] * x + n[1] * y + n[2] * z) * (1 - k);
      p[i] = n[0] * k + (y * n[2] - z * n[1]) * s + x * d;
      p[i + 1] = n[1] * k + (z * n[0] - x * n[2]) * s + y * d;
      p[i + 2] = n[2] * k + (x * n[1] - y * n[0]) * s + z * d;
    }
  }
  /** The body turned past the viewer and the weapon goes to the other hand: the same body, described from the other side.
      Whoever has one in each hand (`pair`) keeps them there. */
  function mirror(p, pair) {
    p[1] = -p[1];
    p[3] = -p[3];
    p[5] = -p[5];
    p[6] = -p[6];
    p[7] = -p[7];
    p[18] = -p[18];
    p[21] = -p[21];
    p[31] = -p[31];
    p[33] = -p[33];
    p[38] = -p[38];
    if (pair)
      for (let i = 17; i < 20; i++) {
        const t = p[i];
        p[i] = p[i + 3];
        p[i + 3] = t;
      }
    for (let i = 0; i < 4; i++) {
      let t = p[9 + i];
      p[9 + i] = p[13 + i];
      p[13 + i] = t;
      t = p[23 + i];
      p[23 + i] = p[27 + i];
      p[27 + i] = t;
    }
    p[10] = -p[10];
    p[14] = -p[14];
    p[24] = -p[24];
    p[28] = -p[28];
  }

  /* ---------- weight ---------- */
  /** Lean the way the body is being pushed: forward into a start, back from a stop, inward on a bend. `w` is how much it applies. */
  function lean(an, p, dt, w, big) {
    if (dt <= 0.0005) return;
    const k = Math.min(1, dt * 22),
      ox = an.ux || 0,
      oy = an.uy || 0;
    an.ux = ox + (clamp(an.dx / dt, -420, 420) - ox) * k;
    an.uy = oy + (clamp((an.dy * 1.35) / dt, -420, 420) - oy) * k;
    const j = Math.min(1, dt * 11);
    an.ax = (an.ax || 0) + ((an.ux - ox) / dt - (an.ax || 0)) * j;
    an.ay = (an.ay || 0) + ((an.uy - oy) / dt - (an.ay || 0)) * j;
    an.lw = (an.lw || 0) + (w - (an.lw || 0)) * Math.min(1, dt * 12);
    if (an.lw < 0.02) return;
    const c = Math.cos(an.th),
      s = Math.sin(an.th),
      f = (an.ax * c + an.ay * s) * an.lw * big,
      r = (an.ay * c - an.ax * s) * an.mir * an.lw * big;
    p[4] += clamp(f * 0.0155, -15, 13);
    p[5] += clamp(r * 0.019, -17, 17);
    p[0] += clamp(f * 0.0011, -1.3, 0.9);
    p[1] += clamp(r * 0.0016, -1.4, 1.4);
    p[2] -= Math.min(1.5, (Math.abs(r) + Math.abs(f) * 0.6) * 0.0012);
    p[8] -= clamp(f * 0.006, -5, 6);
  }
  /** Cloth and hair are on springs: they lag, swing past, and settle. */
  function swing(an, tx, ty, tz, dt) {
    const g = an.g,
      v = an.gv || (an.gv = [0, 0, 0]),
      n = Math.max(1, Math.ceil(dt / 0.024)),
      h = Math.min(dt, 0.12) / n;
    for (let k = 0; k < n; k++) {
      v[0] += ((tx - g[0]) * 190 - v[0] * 13) * h;
      v[1] += ((ty - g[1]) * 190 - v[1] * 13) * h;
      v[2] += ((tz - g[2]) * 190 - v[2] * 15) * h;
      g[0] += v[0] * h;
      g[1] += v[1] * h;
      g[2] += v[2] * h;
    }
  }

  /* ---------- eyes ---------- */
  /** What somebody would be looking at. Chosen now and then, not every frame. */
  function watch(an, e) {
    if (R.t < (an.wt || 0) && !(an.wo && (an.wo.dead || an.wo.gone))) return an.wo;
    const p = R.p;
    an.wt = R.t + 0.25;
    an.wo = null;
    if (!p) return null;
    if (e.kind === 'player') {
      if (e.lock) return (an.wo = e.lock);
      const t = R.tgt && !R.tgt.dead && !R.tgt.gone && dist(e, R.tgt) < 190 ? R.tgt : R.foeC;
      if (t && !t.dead && !t.gone) return (an.wo = t);
      const n = R.near && (R.near.e || R.near.q);
      if (n && isFinite(n.x) && isFinite(n.y)) an.wo = n;
      return an.wo;
    }
    if (e.kind === 'boss' || e.alert) return (an.wo = e.tgt && !e.tgt.dead ? e.tgt : p);
    // people notice you, hold your eye for a moment, and go back to what they were doing
    const d = dist(e, p),
      h = ((e.id || 0) * 0.37) % 1;
    if (d < 74 && !p.dead) {
      an.wt = R.t + 1.4 + h * 2.4;
      if ((an.wn = (an.wn | 0) + 1) % 3) an.wo = p;
    }
    return an.wo;
  }
  /** The head leads: it is already looking round the corner while the hips are still coming. `q` is the turn still to make. */
  function gaze(an, e, p, dt, q, w) {
    let a = 0;
    if (w > 0) {
      const t = watch(an, e);
      if (t) {
        let d = PUP.ground(t.x - e.x, t.y - e.y) - an.th;
        d -= Math.PI * 2 * Math.round(d / (Math.PI * 2));
        if (Math.abs(d) < 2 && Math.hypot(t.x - e.x, t.y - e.y) > 9) a = clamp((d * an.mir) / DEG, -62, 62) * 0.86;
      }
      a = clamp(a + clamp(((q * an.mir) / DEG) * 0.5, -36, 36), -66, 66);
    }
    an.hd = (an.hd || 0) + (a * w - (an.hd || 0)) * Math.min(1, dt * 9);
    if (Math.abs(an.hd) > 0.3) {
      p[7] = clamp(p[7] * (1 - Math.min(0.7, Math.abs(an.hd) / 60)) + an.hd, -74, 74);
      p[6] += an.hd * 0.16; // the shoulders follow a little
    }
  }
  /* ---------- carrying steel ---------- */
  /** How each fighter goes about with the weapon out, against an easy walk. */
  const PACE = {
    blade: { lift: 1.1, lean: 3, bob: 0.95, sway: 0.9, wide: 1 },
    heavy: { lift: 0.86, lean: 6, bob: 1.5, sway: 1.9, wide: 1.28 },
    spear: { lift: 0.94, lean: 8, bob: 0.55, sway: 0.7, wide: 1 },
    fists: { lift: 1.3, lean: 4, bob: 1.25, sway: 1, wide: 1.14 },
    gun: { lift: 1.04, lean: -2, bob: 1, sway: 1.7, wide: 0.95 },
  };
  /** Where the weapon goes at a run: trailing, over the shoulder, levelled at the hip, muzzle to the sky. */
  const RUN_UP = {
    blade: { R: [150, -30, 0.86], W: [166, 0], g: 0 },
    heavy: { R: [36, -4, 0.52], W: [168, 38], g: 0 },
    spear: { R: [108, -54, 0.6], W: [-2, 6], g: 1, go: 7 },
    fists: { g: 0 },
    gun: { R: [20, 2, 0.52], W: [6, 64], O: [-160, -14], g: 0 },
  };
  /** The bearing of this body with its weapon as far out as it is. */
  function paced(an, sty) {
    const P = PACE[sty],
      G = an.G;
    if (!P || an.rdy < 0.02) return G;
    const o = an.gp || (an.gp = Object.assign({}, G)),
      k = an.rdy;
    o.arms = G.arms;
    o.nod = G.nod;
    o.len = G.len;
    o.fn = G.fn;
    o.lift = G.lift * lerp(1, P.lift, k);
    o.bob = G.bob * lerp(1, P.bob, k);
    o.sway = G.sway * lerp(1, P.sway, k);
    o.wide = G.wide * lerp(1, P.wide, k);
    o.lean = G.lean + P.lean * k;
    return o;
  }
  const gb = new Float32Array(PL);
  /** Running with steel in hand is not running on guard: blend `p` toward the running carry. */
  function runArms(an, p, rel, sty, v, w, dt, G) {
    const t = RUN_UP[sty] ? an.rdy * w * clamp((v - 74) / 34, 0, 1) : 0;
    an.ra = (an.ra || 0) + (t - (an.ra || 0)) * Math.min(1, dt * 9);
    if (an.ra < 0.02) return;
    gb.set(rel);
    gait(gb, an.ph, v, an.way, 0, G);
    const c = Math.cos(an.ph * Math.PI * 2);
    POSE(gb, RUN_UP[sty]);
    if (sty !== 'fists' && sty !== 'kicks') {
      gb[11] += c * 0.12;
      gb[19] += c * 0.07;
    }
    lerpP(p, p, gb, an.ra);
  }
  return { carry, settle, mirror, lean, swing, gaze, rest, paced, runArms, PACE, RUN_UP };
})();

/* ---------- poses for getting about ---------- */
{
  /** The same keys with left and right changed over: legs and empty arms, not the weapon. */
  const other = k =>
    k.map(([t, o, e]) => {
      const q = Object.assign({}, o),
        fl = v => v && [v[0], -v[1], ...v.slice(2)],
        ar = v => v && [-v[0], ...v.slice(1)];
      if (o.a || o.b) (q.a = fl(o.b)), (q.b = fl(o.a));
      if (o.R || o.L) (q.R = ar(o.L)), (q.L = ar(o.R));
      if (o.t) q.t = [o.t[0], -(o.t[1] || 0), -(o.t[2] || 0)];
      if (o.r) q.r = [o.r[0], -o.r[1], o.r[2]];
      for (const s of ['a', 'b', 'R', 'L']) if (!q[s]) delete q[s];
      return e === undefined ? [t, q] : [t, q, e];
    });
  const TUCK = { r: [0, 0, 0], t: [58, 0, 0], h: [0, 46], R: [16, -44, 0.6], L: [-16, -44, 0.6], W: [150, -10], g: 0, a: [3.4, 1.8, 7, 20], b: [4.2, -1.8, 7.6, 20] };
  // off the right foot at a run: left knee drives up, the other leg trails
  const LEAP = [
    [0, { r: [0.4, 0, -3.2], t: [26, 0, -10], h: [0, -4], R: [26, 0, 0.7], L: [-150, -30, 0.7], a: [-1, 1.6, 0, 44], b: [0, -1.7, 3, 30] }],
    [0.24, { r: [1, 0, 1.8], t: [10, 0, -14], h: [0, -8], R: [16, 40, 0.86], L: [-158, -24, 0.86], a: [-6.6, 1.6, 0.6, 82], b: [5.4, -1.6, 7.6, 6] }, 2],
    [1, { r: [1, 0, 1.2], t: [12, 0, -8], h: [0, 0], R: [34, 22, 0.86], L: [-124, 0, 0.86], a: [-6, 1.6, 3.6, 70], b: [5.6, -1.6, 6.2, -6] }],
  ];
  // coming down out of it: the legs change over and reach for the ground
  const COME = [
    [0, { r: [0.6, 0, 1], t: [14, 0, -6], h: [0, 8], R: [40, 20, 0.88], L: [-118, 8, 0.88], a: [-5.4, 1.6, 3.4, 66], b: [5.4, -1.6, 5.4, -4] }],
    [0.6, { r: [0.4, 0, 0.8], t: [16, 0, 4], h: [0, 14], R: [78, 26, 0.9], L: [-84, 24, 0.9], a: [-1.4, 1.8, 3.8, 40], b: [3.4, -1.8, 2.6, -10] }],
    [1, { r: [0.4, 0, 0.8], t: [18, 0, 6], h: [0, 16], R: [84, 32, 0.9], L: [-80, 30, 0.9], a: [1.6, 1.8, 3.4, 20], b: [3, -1.8, 1.4, -12] }],
  ];
  const STEP = [
    [0, { r: [0, -0.8, -2.8], t: [12, -10, 0], h: [0, 0], a: [0.4, 3.4, 0.4, 0], b: [0, -1.8, 0, 36] }],
    [0.3, { r: [0.4, 1.4, -0.6], t: [10, 20, 0], h: [0, 0], R: [96, -6, 0.86], L: [-70, 24, 0.86], a: [0.6, 5.6, 2.6, -8], b: [-1, -0.8, 1.6, 52] }],
    [0.68, { r: [0.2, 1, -3.6], t: [18, 8, 0], h: [0, 4], R: [70, -30, 0.8], L: [-50, -8, 0.8], a: [0.8, 4.4, 0, 0], b: [-0.8, -2.4, 0.4, 30] }],
    [1, {}],
  ];
  Object.assign(ANIM, {
    jumpR: { d: 0.3, k: LEAP },
    jumpL: { d: 0.3, k: other(LEAP) },
    fallR: { d: 0.4, k: COME },
    fallL: { d: 0.4, k: other(COME) },
    /* the second jump: a somersault the way you are going, or a turn on the spot */
    flip: { d: 0.44, k: [
      [0, { r: [0, 0, 1], t: [18, 0, 0], R: [30, 50, 0.9], L: [-30, 50, 0.9], a: [-3, 1.8, 1, 60], b: [2, -1.8, 5, 10], fl: 0 }],
      [0.2, Object.assign({ fl: 74 }, TUCK), 2],
      [0.66, Object.assign({ fl: 268 }, TUCK)],
      [0.86, { r: [0, 0, 0.6], t: [18, 0, 0], h: [0, 14], R: [72, 20, 0.88], L: [-72, 20, 0.88], a: [-2, 1.9, 3, 40], b: [3, -1.9, 5, 0], fl: 346 }],
      [1, { r: [0, 0, 0.8], t: [12, 0, 0], h: [0, 10], R: [80, 34, 0.9], L: [-80, 34, 0.9], a: [-2.4, 2, 2, 40], b: [2.4, -2, 4, 10], fl: 360 }],
    ] },
    flipb: { d: 0.46, k: [
      [0, { r: [0, 0, 1], t: [-16, 0, 0], h: [0, -16], R: [14, 80, 0.95], L: [-14, 80, 0.95], a: [1, 1.8, 1, 60], b: [2, -1.8, 4, 30], fl: 0 }],
      [0.22, Object.assign({}, TUCK, { t: [36, 0, 0], h: [0, -20], fl: -84 }), 2],
      [0.66, Object.assign({}, TUCK, { t: [40, 0, 0], h: [0, -10], fl: -262 })],
      [0.86, { r: [0, 0, 0.6], t: [16, 0, 0], h: [0, 12], R: [72, 20, 0.88], L: [-72, 20, 0.88], a: [2, 1.9, 4, -6], b: [3, -1.9, 5, 0], fl: -342 }],
      [1, { r: [0, 0, 0.8], t: [12, 0, 0], h: [0, 10], R: [80, 34, 0.9], L: [-80, 34, 0.9], a: [-2.4, 2, 2, 40], b: [2.4, -2, 4, 10], fl: -360 }],
    ] },
    twirl: { d: 0.42, k: [
      [0, { r: [0, 0, 1], t: [4, 0, -30], R: [90, 20, 0.9], L: [-30, 30, 0.6], a: [-1, 1.4, 1, 60], b: [1, -1.4, 3, 40], sp: 0 }],
      [0.25, { r: [0, 0, 1.4], t: [0, 0, 24], h: [30, -6], R: [20, 10, 0.44], L: [-20, 10, 0.44], a: [-0.6, 1, 1.4, 70], b: [0.8, -1, 4.6, 40], sp: 110 }, 2],
      [0.7, { r: [0, 0, 1.4], t: [0, 0, 10], h: [10, 0], R: [20, 10, 0.44], L: [-20, 10, 0.44], a: [-0.6, 1, 1.4, 70], b: [0.8, -1, 4.6, 40], sp: 310 }],
      [1, { r: [0, 0, 0.8], t: [12, 0, 0], h: [0, 10], R: [80, 34, 0.9], L: [-80, 34, 0.9], a: [-2.4, 2, 2, 40], b: [2.4, -2, 4, 10], sp: 360 }],
    ] },
    /* landings: the higher the fall, the deeper they go */
    landm: { d: 0.26, k: [
      [0, { r: [0.8, 0, -4], t: [26, 0, 0], h: [0, 6], R: [80, -20, 0.9], L: [-80, -20, 0.9], a: [-2, 2.3, 0, 10], b: [2.2, -2.3, 0, 0] }],
      [0.28, { r: [0.8, 0, -6.8], t: [40, 0, 0], h: [0, 8], R: [60, -62, 0.92], L: [-60, -62, 0.92], a: [-2, 2.4, 0, 28], b: [2.4, -2.4, 0, 0] }, 2],
      [1, {}],
    ] },
    landh: { d: 0.5, k: [
      [0, { r: [0.4, 0, -5], t: [30, 0, 0], h: [0, 10], R: [70, -10, 0.94], L: [-90, 10, 0.94], a: [-3, 2.3, 0, 30], b: [3.4, -2.4, 0, 0], W: [130, 0], g: 0 }],
      [0.16, { r: [0.4, 0, -8.6], t: [50, 0, 10], h: [0, 0], R: [20, -72, 1], L: [-122, 24, 0.94], a: [-5.4, 2.2, 0, 76], b: [4.4, -2.5, 0, 0], W: [120, 4], g: 0, ex: 1 }, 2],
      [0.52, { r: [0.4, 0, -8], t: [44, 0, 8], h: [0, -14], R: [20, -70, 1], L: [-116, 12, 0.92], a: [-5.4, 2.2, 0, 74], b: [4.4, -2.5, 0, 0], W: [120, 4], g: 0 }],
      [1, {}],
    ] },
    /* braking out of a sprint, and turning on the braking foot */
    skid: { d: 0.3, k: [
      [0, { r: [-1.6, 0, -2.6], t: [-14, 0, 16], h: [0, 8], R: [60, 6, 0.86], L: [-104, 16, 0.86], a: [5.4, 2, 0, -18], b: [-0.6, -2.2, 0, 0] }],
      [0.55, { r: [-1.4, 0, -3.4], t: [-10, 0, 12], h: [0, 6], R: [66, -10, 0.86], L: [-96, 0, 0.84], a: [5, 2, 0, -8], b: [-0.8, -2.2, 0, 0] }],
      [1, {}],
    ] },
    pivot: { d: 0.2, k: [
      [0, { r: [-0.6, 0.8, -3.8], t: [6, 16, 30], h: [20, 4], R: [70, -14, 0.84], L: [-40, -10, 0.7], a: [3.4, 3, 0, 0], b: [-2.8, -2.2, 0, 40] }],
      [0.6, { r: [0.8, 0.4, -3.8], t: [22, 8, 0], h: [0, 0], R: [120, -20, 0.8], L: [-20, -10, 0.7], a: [3, 2.4, 0, 10], b: [-3.4, -2, 0, 56] }],
      [1, { r: [1.4, 0, -2.2], t: [26, 0, 0], a: [3.4, 1.8, 1, 0], b: [-3.6, -1.8, 0, 60] }],
    ] },
    /* feet first along the ground, one hand trailing */
    slide: { d: 0.5, k: [
      [0, { r: [-1, 0, -5], t: [10, 0, 10], h: [0, 10], R: [70, -20, 0.8], L: [-60, 10, 0.8], a: [5, 1.8, 1, -20], b: [0, -2, 0, 40] }],
      [0.18, { r: [-3.4, 0, -10.4], t: [-34, 0, 22], h: [6, 8], R: [140, -56, 1], L: [-40, 26, 0.78], W: [158, 17], g: 0, a: [8.4, 1.4, 0.8, -26], b: [2.6, -3, 0.6, 20] }, 2],
      [0.8, { r: [-3.4, 0, -10.4], t: [-30, 0, 20], h: [6, 6], R: [140, -58, 1], L: [-44, 20, 0.78], W: [158, 17], g: 0, a: [8.6, 1.4, 0.8, -24], b: [2.8, -3, 0.6, 20] }],
      [1, { r: [-0.6, 0, -6], t: [16, 0, 6], h: [0, 6], R: [90, -50, 0.9], L: [-40, -10, 0.7], a: [3.4, 2, 0, 0], b: [-2.6, -2.2, 0, 40] }],
    ] },
    stepR: { d: 0.32, k: STEP },
    stepL: { d: 0.32, k: other(STEP) },
    /* light-footed fighters spring away over their own hands */
    bflip: { d: 0.4, k: [
      [0, { r: [0, 0, -4], t: [24, 0, 0], h: [0, -6], R: [30, -30, 0.9], L: [-30, -30, 0.9], a: [-1.4, 2, 0, 20], b: [1.6, -2, 0, 10], fl: 0 }],
      [0.18, { r: [0, 0, 1.4], t: [-22, 0, 0], h: [0, -24], R: [8, 84, 1], L: [-8, 84, 1], W: [176, 20], g: 0, a: [2, 1.8, 1, 60], b: [3.4, -1.8, 3, 20], fl: -26, al: 1.4 }, 2],
      [0.44, { r: [0, 0, 0.6], t: [-26, 0, 0], h: [0, -30], R: [6, 88, 1], L: [-6, 88, 1], W: [176, 30], g: 0, a: [-1, 1.8, 0.4, 60], b: [1.6, -1.8, 1.4, 50], fl: -172, al: 5.4 }],
      [0.72, { r: [0, 0, -0.6], t: [30, 0, 0], h: [0, -6], R: [20, 40, 0.9], L: [-20, 40, 0.9], W: [150, 20], g: 0, a: [2.4, 1.8, 3, 0], b: [3.4, -1.8, 3.6, 0], fl: -306, al: 2.6 }],
      [0.86, { r: [0, 0, -5], t: [30, 0, 0], h: [0, 0], R: [50, -30, 0.9], L: [-50, -30, 0.9], a: [-1.6, 2.2, 0, 20], b: [2, -2.2, 0, 0], fl: -358 }],
      [1, { fl: -360 }],
    ] },
    /* in the water */
    float: { d: 1.8, loop: 1, k: [
      [0, { r: [0, 0, 0], t: [10, 0, 0], h: [0, -10], R: [64, -22, 0.92], L: [-64, -22, 0.92], g: 0, a: [1.4, 1.8, 1, 10], b: [-1.8, -1.8, 0, 40], al: -17.4 }],
      [0.5, { r: [0, 0, 0.8], t: [12, 0, 0], h: [0, -12], R: [104, -34, 0.9], L: [-104, -34, 0.9], g: 0, a: [-1.8, 1.8, 0, 40], b: [1.4, -1.8, 1, 10], al: -16.4 }],
      [1, { r: [0, 0, 0], t: [10, 0, 0], h: [0, -10], R: [64, -22, 0.92], L: [-64, -22, 0.92], g: 0, a: [1.4, 1.8, 1, 10], b: [-1.8, -1.8, 0, 40], al: -17.4 }],
    ] },
    hang: { d: 2.4, loop: 1, k: [
      [0, { r: [0, 0, 0], t: [16, 0, 0], h: [0, -6], R: [70, -6, 0.9], L: [-70, -6, 0.9], g: 0, a: [-2.6, 1.8, 1, 50], b: [0.6, -1.8, 2.6, 30], al: 2 }],
      [0.5, { r: [0, 0, 0], t: [22, 0, 0], h: [0, -10], R: [100, -30, 0.86], L: [-100, -30, 0.86], g: 0, a: [0.4, 1.8, 2.6, 30], b: [-2.6, -1.8, 1, 50], al: 3.4 }],
      [1, { r: [0, 0, 0], t: [16, 0, 0], h: [0, -6], R: [70, -6, 0.9], L: [-70, -6, 0.9], g: 0, a: [-2.6, 1.8, 1, 50], b: [0.6, -1.8, 2.6, 30], al: 2 }],
    ] },
    frog: { d: 1.05, loop: 1, k: [
      [0, { r: [0, 0, 0], t: [6, 0, 0], h: [0, -46], R: [8, 84, 1], L: [-8, 84, 1], g: 0, a: [-0.6, 1.2, 0, 70], b: [-0.6, -1.2, 0, 70], fl: 74, al: -2 }],
      [0.34, { r: [0, 0, 0], t: [4, 0, 0], h: [0, -40], R: [96, 20, 1], L: [-96, 20, 1], g: 0, a: [-0.4, 1.4, 0.4, 66], b: [-0.4, -1.4, 0.4, 66], fl: 72, al: -2 }],
      [0.6, { r: [0, 0, 0], t: [12, 0, 0], h: [0, -36], R: [40, -20, 0.5], L: [-40, -20, 0.5], g: 0, a: [2.4, 3.4, 4.6, 20], b: [2.4, -3.4, 4.6, 20], fl: 66, al: -2 }],
      [0.8, { r: [0, 0, 0], t: [10, 0, 0], h: [0, -42], R: [10, 50, 0.8], L: [-10, 50, 0.8], g: 0, a: [0, 4.2, 1.4, 40], b: [0, -4.2, 1.4, 40], fl: 70, al: -2 }],
      [1, { r: [0, 0, 0], t: [6, 0, 0], h: [0, -46], R: [8, 84, 1], L: [-8, 84, 1], g: 0, a: [-0.6, 1.2, 0, 70], b: [-0.6, -1.2, 0, 70], fl: 74, al: -2 }],
    ] },
    /* one hand over the other */
    climb: { d: 1, loop: 1, k: [
      [0, { r: [1, 0, -1], t: [4, 0, 4], h: [0, -22], R: [8, 74, 0.98], L: [-8, 34, 0.66], g: 0, a: [2.2, 1.7, 0.4, 14], b: [2.6, -1.7, 4.8, 0] }],
      [0.25, { r: [1, 0, 0.2], t: [4, 0, 0], h: [0, -20], R: [8, 56, 0.8], L: [-8, 60, 0.7], g: 0, a: [2.2, 1.7, 0, 30], b: [2.6, -1.7, 3.6, 0] }],
      [0.5, { r: [1, 0, -1], t: [4, 0, -4], h: [0, -22], R: [8, 34, 0.66], L: [-8, 74, 0.98], g: 0, a: [2.6, 1.7, 4.8, 0], b: [2.2, -1.7, 0.4, 14] }],
      [0.75, { r: [1, 0, 0.2], t: [4, 0, 0], h: [0, -20], R: [8, 60, 0.7], L: [-8, 56, 0.8], g: 0, a: [2.6, 1.7, 3.6, 0], b: [2.2, -1.7, 0, 30] }],
      [1, { r: [1, 0, -1], t: [4, 0, 4], h: [0, -22], R: [8, 74, 0.98], L: [-8, 34, 0.66], g: 0, a: [2.2, 1.7, 0.4, 14], b: [2.6, -1.7, 4.8, 0] }],
    ] },
    /* out of breath */
    pant: { d: 0.9, loop: 1, k: [
      [0, { r: [-1.4, 0, -2.6], t: [40, 0, 0], h: [0, -14], R: [26, -58, 0.82], L: [-26, -58, 0.82], a: [-1.4, 2.4, 0, 0], b: [2, -2.4, 0, 0] }],
      [0.4, { r: [-1.2, 0, -2], t: [30, 0, 0], h: [0, -22], R: [26, -60, 0.86], L: [-26, -60, 0.86], a: [-1.4, 2.4, 0, 0], b: [2, -2.4, 0, 0], ex: 2 }],
      [1, { r: [-1.4, 0, -2.6], t: [40, 0, 0], h: [0, -14], R: [26, -58, 0.82], L: [-26, -58, 0.82], a: [-1.4, 2.4, 0, 0], b: [2, -2.4, 0, 0] }],
    ] },
    /* nothing to do for a moment */
    stretch: { d: 2.6, k: [
      [0, {}],
      [0.2, { r: [0, 0, 0.6], t: [-6, 0, 0], h: [0, -14], R: [20, 60, 0.8], L: [-20, 60, 0.8], ex: 3 }],
      [0.42, { r: [0, 0, 1.4], t: [-14, 0, 0], h: [0, -26], R: [10, 88, 1], L: [-10, 88, 1], a: [-0.5, 2.1, 0, 26], b: [0.5, -2.1, 0, 26], ex: 3 }],
      [0.6, { r: [0, 0, 1.2], t: [-10, 14, 0], h: [0, -20], R: [20, 84, 1], L: [0, 86, 1], a: [-0.5, 2.1, 0, 20], b: [0.5, -2.1, 0, 20], ex: 3 }],
      [0.8, { t: [4, 0, 0], R: [80, -10, 0.9], L: [-80, -10, 0.9] }],
      [1, {}],
    ] },
    crack: { d: 1.7, k: [
      [0, {}],
      [0.2, { t: [8, 0, 0], h: [0, 14], R: [10, 2, 0.5], L: [-10, 2, 0.5] }],
      [0.34, { t: [10, 0, 0], h: [14, 12], R: [4, 6, 0.46], L: [-16, -2, 0.5] }],
      [0.5, { t: [10, 0, 0], h: [-14, 12], R: [16, -2, 0.5], L: [-4, 6, 0.46] }],
      [0.68, { r: [0, 0, 0.6], t: [-4, 0, 0], h: [26, -4], R: [60, -50, 0.8], L: [-60, -50, 0.8] }],
      [0.82, { r: [0, 0, 0.6], t: [-4, 0, 0], h: [-26, -4], R: [60, -54, 0.84], L: [-60, -54, 0.84] }],
      [1, {}],
    ] },
    scuff: { d: 1.5, k: [
      [0, {}],
      [0.24, { t: [6, 0, 0], h: [0, 20], R: [104, -54, 0.62], L: [-104, -54, 0.62], a: [-3, 2, 0.6, 30], b: [0.4, -2.1, 0, 0] }],
      [0.4, { t: [2, 0, 0], h: [0, 16], R: [104, -54, 0.62], L: [-104, -54, 0.62], a: [4.4, 1.8, 1.4, -14], b: [0.4, -2.1, 0, 0] }, 2],
      [0.6, { t: [2, 0, 0], h: [0, -4], R: [104, -54, 0.62], L: [-104, -54, 0.62], a: [2.8, 1.8, 0.6, 0], b: [0.4, -2.1, 0, 0] }],
      [1, {}],
    ] },
    shade: { d: 2.8, k: [
      [0, {}],
      [0.18, { R: [2, 80, 0.8], t: [6, 0, 0], h: [-24, -6] }],
      [0.5, { R: [8, 80, 0.8], t: [6, 0, 14], h: [26, -6] }],
      [0.8, { R: [2, 80, 0.8], t: [6, 0, 0], h: [0, -6] }],
      [1, {}],
    ] },
  });
}
