/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake effects: particles, weapon trails, hit flashes, dust, cracks, ground warnings and everything
   that flies or burns. Nothing in here changes the game; it only shows what the game did. */
'use strict';
const VFX = (() => {
  const { J, A, solve } = RIG;

  /* ---------- particles ----------
     k 0 square chip, 1 streak along its flight, 2 puff of dust or smoke, 3 ember that flickers. */
  const free = [];
  let turn = 0;
  function part(x, y, z, o) {
    const L = R.parts,
      cap = G && (G.opt.fx === 0 || R.lean) ? 90 : 340;
    let q;
    if (L.length >= cap) q = L[(turn = (turn + 1) % L.length)];
    else L.push((q = free.pop() || {}));
    q.x = x;
    q.y = y;
    q.z = z;
    q.vx = q.vy = q.vz = q.t = q.g = q.dr = q.gl = q.k = 0;
    q.l = 0.4;
    q.c = '#fff';
    q.s = 2;
    if (o) for (const k in o) q[k] = o[k];
    return q;
  }
  function burst(x, y, z, c, n, sp, o) {
    for (let i = 0; i < n; i++) {
      const a = rnd() * TAU,
        v = rnd.r(0.3, 1) * sp,
        q = part(x, y, z, o);
      q.vx = Math.cos(a) * v;
      q.vy = Math.sin(a) * v * 0.7;
      q.vz = rnd.r(0, sp);
      if (!o || o.g === undefined) q.g = 260;
      q.c = Array.isArray(c) ? rnd.pick(c) : c;
      if (!o || !o.l) q.l = rnd.r(0.2, 0.55);
      if (!o || !o.s) q.s = rnd.r(1, 2.6);
    }
  }
  /** Rolling dust or smoke. */
  /** The colour of whatever is lying loose there. */
  const grit = (x, y) => (R.z ? GRIT[under(x, y)] || GRIT.stone : GRIT.dirt);
  function dust(x, y, n = 5, sp = 40, c = grit(x, y), s = 5) {
    const t = R.z && typeAt(R.z, x, y);
    if (t <= 1) c = '#e4f6f2';
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + rnd() * 0.8,
        v = rnd.r(0.4, 1) * sp;
      part(x + Math.cos(a) * 3, y + Math.sin(a) * 2, 1, { k: 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, vz: rnd.r(4, 16), c, l: rnd.r(0.3, 0.55), s: rnd.r(0.5, 1) * s, dr: 4 });
    }
  }
  function streaks(x, y, z, dir, n, sp, c, wide = 0.6, l = 0.22) {
    for (let i = 0; i < n; i++) {
      const a = dir + rnd.r(-wide, wide),
        v = sp * rnd.r(0.45, 1.1);
      part(x, y, z, { k: 1, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7, vz: rnd.r(-0.25, 0.5) * v, c: Array.isArray(c) ? rnd.pick(c) : c, l: l * rnd.r(0.6, 1.2), s: rnd.r(0.8, 1.6), dr: 5, g: 90, gl: 1 });
    }
  }
  function stepParts(dt) {
    const L = R.parts;
    for (let i = L.length - 1; i >= 0; i--) {
      const q = L[i];
      q.t += dt;
      if (q.t >= q.l) {
        L[i] = L[L.length - 1];
        L.pop();
        if (free.length < 360) free.push(q);
        continue;
      }
      if (q.dr) {
        const f = Math.max(0, 1 - q.dr * dt);
        q.vx *= f;
        q.vy *= f;
        q.vz *= f;
      }
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.vz -= q.g * dt;
      q.z += q.vz * dt;
      if (q.z < 0) {
        q.z = 0;
        q.vz *= -0.35;
        q.vx *= 0.6;
        q.vy *= 0.6;
      }
    }
  }
  const discs = new Map();
  /** A round blot of one colour with hard pixel edges, r in art pixels. */
  function disc(r, c) {
    const key = r + c;
    let d = discs.get(key);
    if (d) return d;
    d = mkCanvas(r * 2 + 1, r * 2 + 1);
    const g = d.getContext('2d');
    g.fillStyle = c;
    for (let y = -r; y <= r; y++) {
      const w = Math.floor(Math.sqrt((r + 0.35) ** 2 - y * y));
      g.fillRect(r - w, y + r, w * 2 + 1, 1);
    }
    if (discs.size > 260) discs.delete(discs.keys().next().value);
    discs.set(key, d);
    return d;
  }
  /** `glow` 0 draws what the daylight falls on, 1 draws what shines by itself. */
  function drawParts(g, X, Y, glow) {
    for (const q of R.parts) {
      if ((q.gl ? 1 : 0) !== glow) continue;
      const u = q.t / q.l,
        x = q.x - X,
        y = q.y - Y - q.z;
      if (x < -20 || y < -20 || x > VW + 20 || y > VH + 20) continue;
      if (q.k === 1) {
        const n = Math.hypot(q.vx, q.vy * 0.9 - q.vz) || 1,
          l = Math.min(16, n * 0.045) * (1 - u * 0.6) + 1,
          cx0 = (q.vx / n) * l,
          cy0 = ((q.vy - q.vz) / n) * l;
        g.strokeStyle = q.c;
        g.lineWidth = q.s * (1 - u * 0.7);
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x - cx0, y - cy0);
        g.stroke();
      } else if (q.k === 2) {
        const r = Math.max(1, Math.round(q.s * 2 * (0.55 + u * 0.75) * (u > 0.6 ? 1 - (u - 0.6) * 1.9 : 1)));
        g.globalAlpha = u < 0.5 ? 0.8 : 1.6 * (1 - u);
        const d = disc(r, q.c);
        g.drawImage(d, Math.round((x - r / 2) * 2) / 2, Math.round((y - r / 2) * 2) / 2, r + 0.5, r + 0.5);
        g.globalAlpha = 1;
      } else {
        if (q.k === 3 && (((q.t * 24) | 0) + (q.s * 10 | 0)) % 3 === 0) continue;
        const s = Math.max(0.5, Math.round(q.s * (1 - u * 0.6) * 2) / 2);
        g.fillStyle = q.c;
        g.fillRect(Math.round((x - s / 2) * 2) / 2, Math.round((y - s / 2) * 2) / 2, s, s);
      }
    }
  }

  /* ---------- marks on the ground ---------- */
  function decal(x, y, r, k = 'crack') {
    const t = typeAt(R.z, x, y);
    if (t <= 1 || t === T.VOID) return;
    const L = R.decals;
    if (L.length > 18) L.shift();
    const n = 6 + ((r / 12) | 0),
      ln = [];
    for (let i = 0; i < n; i++) {
      let a = (i / n) * TAU + rnd.r(-0.25, 0.25),
        d = r * 0.12;
      const p = [[Math.cos(a) * d, Math.sin(a) * d * 0.62]],
        m = r * rnd.r(0.55, 1);
      while (d < m) {
        d += r * rnd.r(0.16, 0.3);
        a += rnd.r(-0.28, 0.28);
        p.push([Math.cos(a) * d, Math.sin(a) * d * 0.62]);
      }
      ln.push(p);
    }
    L.push({ x, y, r, t: 0, dur: 5, k, ln });
  }
  function drawDecals(g, X, Y) {
    for (const d of R.decals) {
      const x = d.x - X,
        y = d.y - Y;
      if (x < -80 || y < -60 || x > VW + 80 || y > VH + 60) continue;
      const a = clamp((d.dur - d.t) / 1.5, 0, 1);
      if (d.k === 'scorch') {
        g.globalAlpha = 0.4 * a;
        g.fillStyle = '#1b1024';
        g.beginPath();
        g.ellipse(x, y, d.r, d.r * 0.62, 0, 0, TAU);
        g.fill();
      }
      for (let L = 0; L < 2; L++) {
        g.globalAlpha = a * (L ? 0.35 : 0.75);
        g.strokeStyle = L ? '#fff0c8' : '#1b1024';
        g.lineWidth = L ? 0.5 : 1.5;
        g.beginPath();
        for (const p of d.ln) {
          g.moveTo(x + p[0][0], y + p[0][1] + L);
          for (let i = 1; i < p.length; i++) g.lineTo(x + p[i][0], y + p[i][1] + L);
        }
        g.stroke();
      }
    }
    g.globalAlpha = 1;
  }

  /* ---------- short-lived shapes ---------- */
  const add = o => {
    o.t = 0;
    R.fx.push(o);
    if (R.fx.length > 70) R.fx.shift();
    return o;
  };
  const ring = (x, y, r, c, dur = 0.35, z = 0) => add({ k: 'ring', x, y, r, c, dur, z });
  function stepFx(dt) {
    const L = R.fx;
    for (let i = L.length - 1; i >= 0; i--) {
      L[i].t += dt;
      if (L[i].t >= L[i].dur) {
        L[i] = L[L.length - 1];
        L.pop();
      }
    }
    for (let i = R.decals.length - 1; i >= 0; i--) if ((R.decals[i].t += dt) > R.decals[i].dur) R.decals.splice(i, 1);
  }
  /** Pointed star: the shape of an impact. */
  function star(g, x, y, r, n, a, thin, c, sq = 1) {
    g.fillStyle = c;
    g.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const q = a + (i / (n * 2)) * TAU,
        d = i % 2 ? r * thin : r * (0.62 + 0.38 * hash2(i, n * 7 + ((a * 10) | 0)));
      g.lineTo(x + Math.cos(q) * d, y + Math.sin(q) * d * sq);
    }
    g.fill();
  }
  /** Crescent: a sweep with pointed ends. */
  function crescent(g, x, y, r, sq, a0, a1, th, c, alpha) {
    const n = Math.max(6, Math.ceil(Math.abs(a1 - a0) / 0.16));
    g.globalAlpha = alpha;
    g.fillStyle = c;
    g.beginPath();
    for (let i = 0; i <= n; i++) {
      const a = lerp(a0, a1, i / n);
      g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * sq);
    }
    for (let i = n; i >= 0; i--) {
      const u = i / n,
        a = lerp(a0, a1, u),
        q = r - th * Math.sin(Math.PI * Math.pow(u, 0.7));
      g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * sq);
    }
    g.fill();
    g.globalAlpha = 1;
  }
  /** Lens: a thrust, a tracer, a cut across the body. */
  function lens(g, x0, y0, x1, y1, w, c, alpha = 1, peak = 0.7) {
    const dx = x1 - x0,
      dy = y1 - y0,
      n = Math.hypot(dx, dy) || 1,
      px = (-dy / n) * w,
      py = (dx / n) * w,
      mx = x0 + dx * peak,
      my = y0 + dy * peak;
    g.globalAlpha = alpha;
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(x0, y0);
    g.quadraticCurveTo(mx + px * 0.8, my + py * 0.8, x1, y1);
    g.quadraticCurveTo(mx - px * 0.8, my - py * 0.8, x0, y0);
    g.fill();
    g.globalAlpha = 1;
  }
  function bolt(g, x0, y0, x1, y1, E, w = 1) {
    const n = Math.max(5, Math.min(14, (Math.hypot(x1 - x0, y1 - y0) / 14) | 0)),
      f = (R.t * 26) | 0;
    for (let L = 0; L < 3; L++) {
      g.strokeStyle = L === 0 ? E.c2 : L === 1 ? E.c : '#fff';
      g.lineWidth = [5, 2.6, 1][L] * w;
      g.beginPath();
      g.moveTo(x0, y0);
      for (let i = 1; i < n; i++) {
        const t = i / n,
          j = (hash2(i, f) - 0.5) * 20;
        g.lineTo(lerp(x0, x1, t) + j, lerp(y0, y1, t) + j * 0.35);
      }
      g.lineTo(x1, y1);
      g.stroke();
    }
  }

  /* ---------- weapon trails ----------
     The blade's real path through the air, stretched out to where the blow really reaches. SPAN is where the edge
     begins and ends; a third number means there is another one just like it in the left hand. */
  const tmp = new Float32Array(PL),
    SPAN = { blade: [3, 17], heavy: [6, 25], spear: [9, 27], hook: [8, 22], quill: [9, 27], sticks: [3, 15], staff: [11, 22], whip: [6, 30] },
    LIMB = ['haR', 'haL', 'toR', 'toL'],
    limbs = new Map();
  /** Which hand or foot does the hitting: the one that travels furthest during the blow. */
  function limbOf(L, nm, sty) {
    const key = nm + sty;
    let k = limbs.get(key);
    if (k) return k;
    readAnim(tmp, nm, sty, STANCE[sty], 1);
    solve(L, tmp, 0, 1);
    const a = LIMB.map(q => J[q].slice());
    readAnim(tmp, nm, sty, STANCE[sty], 2);
    solve(L, tmp, 0, 1);
    let bd = -1;
    LIMB.forEach((q, i) => {
      const d = Math.hypot(J[q][0] - a[i][0], J[q][1] - a[i][1], J[q][2] - a[i][2]) * (i > 1 ? 1.25 : 1) + J[q][0] * 0.4;
      if (d > bd) {
        bd = d;
        k = q;
      }
    });
    limbs.set(key, k);
    return k;
  }
  function sample(e, ph, at, reach) {
    const an = e.an,
      L = e.look,
      s = L.scale || 1,
      w = L.wpn,
      sty = an.sty,
      sp = w && SPAN[w.k];
    readAnim(tmp, an.nm, sty, STANCE[sty], ph);
    solve(L, tmp, an.th, an.mir);
    if (w && w.k === 'anchor' && an.nm[0] !== 'f') {
      // the way the anchor goes, not the chain
      const Y = FIG.yonder(A.W),
        c = tmp[39] * Y[3];
      if (!an.o || !(an.o.lone || an.o.cast)) edge(e, e.tr.s, J.haR, Y, (c + 1.5) * s, (c + 10.5 * (w.z || 1)) * s, s, at, reach, 1.18);
      else if (an.o.lone) edge(e, e.tr.s, J.haR, Y, (c - 1) * s, (c + 3) * s, s, at, reach, 1.18);
    } else if (sp && !(an.nm[0] === 'f')) {
      const l = (/^(blade|twin|buckler)$/.test(w.k) ? w.l || sp[1] : sp[1]) * s;
      const ed = (sp[2] && ANIM[an.nm] && ANIM[an.nm].ed) || 3; // ed: 1 the right hand cuts, 2 the left, both unless it says so
      if (ed & 1) edge(e, e.tr.s, J.haR, A.W, sp[0] * s, l, s, at, reach, 2.3);
      if (sp[2] && ed & 2) edge(e, e.tr.o, J.haL, A.O, sp[0] * s, l, s, at, reach, 2.3);
    } else {
      const cz = 11 * s,
        p = J[limbOf(L, an.nm, sty)],
        n = Math.hypot(p[0], p[1], p[2] - cz) || 1;
      LD[0] = p[0] / n;
      LD[1] = p[1] / n;
      LD[2] = (p[2] - cz) / n;
      // a leg is a good deal more to swing than a fist
      if (sty === 'kicks') edge(e, e.tr.s, p, LD, -4 * s, 4 * s, s, at, reach, 1.45);
      else edge(e, e.tr.s, p, LD, 0, 3 * s, s, at, reach, 1.12);
    }
  }
  const LD = [0, 0, 0];
  /** One moment of one edge: from `a` to `l` along W out of the hand H, stretched out to `reach` but never more than `mx` times. */
  function edge(e, S, H, W, a, l, s, at, reach, mx) {
    const cz = 11 * s,
      by = H[1] + W[1] * a,
      tx = H[0] + W[0] * l,
      ty = H[1] + W[1] * l,
      tz = H[2] + W[2] * l,
      f = clamp(reach / (Math.hypot(tx, ty, tz - cz) || 1), 1, mx);
    S.push([e.x + H[0] + W[0] * a, e.y - e.z - H[2] - W[2] * a + by * 0.5, e.x + tx * f, e.y - e.z - Math.max(0.5 - e.z, cz + (tz - cz) * f) + ty * 0.5 * (1 + (f - 1) * 1.3), at, by + ty > 0 ? 1 : 0]);
    if (S.length > 46) S.shift();
  }
  /** Follow the weapon. Call after the body was posed for this frame. */
  function follow(e, now) {
    const an = e.an,
      m = e.mv,
      on = m && (e.st === 'atk' || e.st === 'plunge' || e.st === 'art') && an.phase >= 1 && !/proj|beam|rain|zone|ring|cast|summon|buff|ally/.test(m.k);
    let q = e.tr;
    if (on && an.phase < 2.95) {
      if (!q) q = e.tr = { s: [], o: [], key: '', ph: 1, t: now, m: null, x: e.x, y: e.y };
      if (q.key !== an.key) {
        q.key = an.key;
        q.ph = /circle/.test(m.k) ? 1.3 : 1.02; // a spin begins by gathering: that part is not a cut
        q.t = now - 0.016;
        q.s.length = q.o.length = 0;
      }
      q.m = m;
      // gone from one place and there in another: the edge was never dragged across what lies between
      if (Math.abs(e.x - q.x) + Math.abs(e.y - q.y) > 34) q.s.length = q.o.length = 0;
      q.x = e.x;
      q.y = e.y;
      // a flurry runs the same blow again and again: pick the trail up where the arm really is
      if (an.phase < q.ph - 0.3) {
        q.ph = Math.min(an.phase, 2);
        q.s.length = q.o.length = 0;
      }
      const to = Math.min(an.phase, 2.8),
        r = /circle/.test(m.k) && m.off ? 0 : Math.min(m.k === 'through' ? 40 : an.sty === 'anchor' ? 92 : 70, m.rg || 0); // (running somebody through: the reach is the run, not the edge)
      if (to > q.ph) {
        const n = Math.min(16, Math.ceil((to - q.ph) / 0.06)),
          p0 = q.ph,
          t0 = Math.max(q.t, now - 0.05);
        for (let i = 1; i <= n; i++) sample(e, lerp(p0, to, i / n), lerp(t0, now, i / n), r);
        q.ph = to;
      }
      q.t = now;
    } else if (q && (q.s.length || q.o.length)) {
      const S = q.s.length ? q.s : q.o;
      if (now - S[S.length - 1][4] > 0.22) q.s.length = q.o.length = 0;
    }
  }
  const RUN = [];
  /** The sweep of a blow: a sickle along the path of the point, broadest where the edge went fastest. */
  function drawTrail(g, e, X, Y, front, now) {
    const q = e.tr;
    if (!q || !q.m) return;
    sweepOf(g, q.s, q.m, X, Y, front, now);
    if (q.o.length) sweepOf(g, q.o, q.m, X, Y, front, now);
  }
  function sweepOf(g, S, m, X, Y, front, now) {
    if (S.length < 2) return;
    const E = elOf(m),
      life = m.big ? 0.17 : 0.125,
      end = S.length - 1;
    let i = 0;
    while (i < end && now - S[i][4] > life) i++;
    const first = i,
      span = Math.max(1, end - first);
    while (i < end) {
      if (S[i][5] !== front) {
        i++;
        continue;
      }
      RUN.length = 0;
      if (i > first) RUN.push(i - 1);
      while (i <= end && S[i][5] === front) RUN.push(i++);
      if (RUN.length < 2) continue;
      for (let L = 0; L < 3; L++) {
        const k = [0, 0.38, 0.8][L];
        g.globalAlpha = [0.5, 0.8, 0.95][L];
        g.fillStyle = [E.c2, E.c, '#fff'][L];
        g.beginPath();
        for (const j of RUN) g.lineTo(S[j][2] - X, S[j][3] - Y);
        for (let n = RUN.length - 1; n >= 0; n--) {
          const j = RUN[n],
            p = S[j],
            u = clamp((now - p[4]) / life, 0, 1),
            old = Math.min(1, Math.pow(u, 0.75) * (L === 2 ? 1.25 : 1)),
            tail = 1 - Math.min(1, ((j - first) / span) * 1.7),
            lead = 1 - Math.min(1, ((end - j) / span) * 3.4),
            v = lerp(k, 1, Math.max(old, tail * (2 - tail), lead * lead * 0.94));
          g.lineTo(lerp(p[0], p[2], v) - X, lerp(p[1], p[3], v) - Y);
        }
        g.fill();
      }
      g.globalAlpha = 1;
    }
  }

  /* ---------- blows landing ---------- */
  /** Everything seen when a blow connects. `kind`: cut, blunt, pierce, shot. */
  function hit(v, dir, m, E, kind, big) {
    const s = v.look ? v.look.scale || 1 : 1,
      x = v.x - Math.cos(dir) * v.rad * 0.55,
      y = v.y + 1 - Math.sin(dir) * v.rad * 0.35,
      z = v.z + (v.z > 2 || v.st === 'air' ? 19 : 13) * s;
    if (m.ns && !big) {
      // one of very many: a spark, not a firework
      const o = rnd.r(-9, 9);
      add({ k: 'star', x: x - Math.sin(dir) * o, y: y + Math.cos(dir) * o * 0.4, z: z + rnd.r(-7, 9), a: rnd() * 3, r: rnd.r(8, 12), n: 5, dur: 0.09, c: E.c, c2: E.c2 });
      streaks(x, y, z, dir, 2, 260, [E.c, '#fff'], 0.8);
      return;
    }
    add({ k: 'star', x, y, z, a: dir + rnd.r(-0.3, 0.3), r: (big ? 27 : 15) * rnd.r(0.9, 1.1), n: kind === 'blunt' ? 7 : 5, dur: big ? 0.19 : 0.12, c: E.c, c2: E.c2 });
    if (kind === 'cut' || (kind === 'pierce' && big)) {
      const a = kind === 'cut' ? dir + (rnd() < 0.5 ? 1 : -1) * rnd.r(0.7, 1.25) : dir;
      add({ k: 'cut', x: v.x, y: v.y + 1, z, a, r: big ? 58 : 34, w: big ? 4.5 : 2.6, dur: big ? 0.2 : 0.14, c: E.c });
    }
    if (kind === 'blunt') add({ k: 'pop', x, y, z, r: big ? 30 : 17, dur: big ? 0.2 : 0.14, c: E.c });
    streaks(x, y, z, dir, big ? 13 : 6, big ? 420 : 270, [E.c, '#fff', E.c2], big ? 0.9 : 0.55);
    for (let i = 0; i < (big ? 9 : 4); i++)
      part(x, y, z, { vx: Math.cos(dir) * rnd.r(20, 130) + rnd.r(-60, 60), vy: Math.sin(dir) * rnd.r(20, 90) + rnd.r(-40, 40), vz: rnd.r(40, 170), g: 420, c: rnd() < 0.5 ? E.c : E.c2, l: rnd.r(0.3, 0.6), s: rnd.r(1, 2.4), gl: 1 });
    if (big && v.z < 8) {
      ring(v.x, v.y, 40, E.c, 0.28);
      dust(v.x, v.y, 7, 90);
    } else if (big) add({ k: 'pop', x: v.x, y: v.y, z, r: 26, dur: 0.18, c: E.c });
  }
  function block(v, dir, hard) {
    const x = v.x - Math.cos(dir) * 9,
      y = v.y + 1 - Math.sin(dir) * 6,
      z = v.z + 14;
    add({ k: 'guard', x: v.x, y: v.y + 1, z, a: Math.atan2(-Math.sin(dir) * 0.8, -Math.cos(dir)), r: 17, dur: 0.16, c: '#cfe4ff' });
    streaks(x, y, z, dir + Math.PI, hard ? 9 : 5, 220, ['#fff', '#ffe08a', '#cfe4ff'], 1.1, 0.2);
  }
  /** `q` how much of it: 1 for a blow turned aside, less for something small. */
  function parry(v, dir, q = 1) {
    const x = v.x - Math.cos(dir) * 12,
      y = v.y + 1 - Math.sin(dir) * 8,
      z = v.z + 15;
    add({ k: 'star', x, y, z, a: 0, r: 40 * q, n: 4, dur: 0.24, c: '#ffe08a', c2: '#f2a541', cross: 1 });
    add({ k: 'pop', x, y, z, r: 42 * q, dur: 0.26, c: '#fff3c0' });
    streaks(x, y, z, dir + Math.PI, Math.round(18 * q), 420, ['#fff', '#ffe08a', '#ffb13b'], 1.5, 0.3);
    if (q > 0.6) ring(v.x, v.y, 60 * q, '#ffe08a', 0.3);
  }

  function drawFx(g, X, Y) {
    for (const h of R.fx) {
      const u = h.t / h.dur,
        x = h.x - X,
        y = h.y - Y - (h.z || 0),
        q = 1 - u;
      if (x < -180 || y < -180 || x > VW + 180 || y > VH + 180) continue;
      switch (h.k) {
        case 'star': {
          const r = h.r * (0.55 + Math.min(1, u * 4) * 0.45) * (1 - u * 0.25),
            th = 0.34 * q + 0.04;
          star(g, x, y, r, h.n, h.a, th, h.c2);
          star(g, x, y, r * 0.8, h.n, h.a, th * 0.9, h.c);
          star(g, x, y, r * 0.55, h.n, h.a, th * 0.9, '#fff');
          if (h.cross) {
            lens(g, x - r * 1.7 * q, y, x + r * 1.7 * q, y, 3 * q, '#fff', 1, 0.5);
            lens(g, x, y - r * 1.5 * q, x, y + r * 1.5 * q, 3 * q, '#fff', 1, 0.5);
          }
          break;
        }
        case 'cut': {
          const c = Math.cos(h.a),
            s = Math.sin(h.a) * 0.9,
            r = h.r * (0.5 + Math.min(1, u * 3) * 0.5);
          lens(g, x - c * r, y - s * r, x + c * r, y + s * r, h.w * 2 * q, h.c, 0.9, 0.5);
          lens(g, x - c * r * 0.9, y - s * r * 0.9, x + c * r * 0.9, y + s * r * 0.9, h.w * q, '#fff', 1, 0.5);
          break;
        }
        case 'pop':
          g.strokeStyle = h.c;
          g.lineWidth = Math.max(0.5, 5 * q * q);
          g.globalAlpha = q;
          g.beginPath();
          g.arc(x, y, h.r * (1 - q * q * q) + 1, 0, TAU);
          g.stroke();
          g.globalAlpha = 1;
          break;
        case 'guard':
          crescent(g, x, y, h.r * (0.9 + u * 0.35), 0.95, h.a - 1.15, h.a + 1.15, 6 * q, h.c, q);
          crescent(g, x, y, h.r * (0.9 + u * 0.35), 0.95, h.a - 0.9, h.a + 0.9, 2.6 * q, '#fff', q);
          break;
        case 'ring': {
          const r = h.r * (1 - Math.pow(q, 3)) + 1;
          g.globalAlpha = q * 0.9;
          g.strokeStyle = h.c;
          g.lineWidth = Math.max(0.5, (h.r > 60 ? 6 : 4) * q);
          g.beginPath();
          g.ellipse(x, y, r, r * 0.62, 0, 0, TAU);
          g.stroke();
          g.globalAlpha = 1;
          break;
        }
        case 'do': // a picture that belongs to one technique only
          h.draw(g, x, y, u, h);
          g.globalAlpha = 1;
          break;
        case 'flash': {
          // muzzle flash
          const c = Math.cos(h.a),
            s = Math.sin(h.a) * 0.85;
          star(g, x + c * 4, y + s * 4, h.r * (0.7 + u * 0.4), 6, h.a, 0.3 * q, h.c2);
          star(g, x + c * 4, y + s * 4, h.r * 0.6, 6, h.a, 0.35 * q, '#fff');
          lens(g, x, y, x + c * h.r * 2.2, y + s * h.r * 2.2, h.r * 0.42 * q, h.c, 0.9, 0.3);
          break;
        }
        case 'lines':
          // streaks rushing past something fast
          g.strokeStyle = h.c;
          g.lineWidth = 0.8;
          g.globalAlpha = q * 0.8;
          g.beginPath();
          for (let i = 0; i < 6; i++) {
            const a = h.a,
              o = (hash2(i, h.id | 0) - 0.5) * 26,
              b = hash2(i, 9) * 18 + u * 26;
            g.moveTo(x - Math.sin(a) * o * 0.6 - Math.cos(a) * b, y + Math.cos(a) * o * 0.8 - Math.sin(a) * b * 0.8);
            g.lineTo(x - Math.sin(a) * o * 0.6 - Math.cos(a) * (b + 16 * q), y + Math.cos(a) * o * 0.8 - Math.sin(a) * (b + 16 * q) * 0.8);
          }
          g.stroke();
          g.globalAlpha = 1;
          break;
      }
    }
  }

  /* ---------- warnings ----------
     Amber: a blow that a well-timed guard can turn. Red: get out of the way. */
  const AMBER = '255,177,59,',
    RED = '255,66,48,',
    OURS = '143,230,255,';
  const melee = m => canParry(m);
  function fillShape(g, path, col, u, x, y, sq) {
    g.save();
    g.translate(x, y);
    g.scale(1, sq);
    path(1);
    g.fillStyle = `rgba(${col}.16)`;
    g.fill();
    g.lineWidth = 1.2;
    g.strokeStyle = `rgba(${col}.85)`;
    g.stroke();
    path(u);
    g.fillStyle = `rgba(${col}.3)`;
    g.fill();
    g.restore();
  }
  function drawWarn(g, X, Y) {
    if (R.cine) return; // nothing can land while a scene is on
    for (const e of R.ents) {
      if (e.dead || e.gone || e.team === 'player' || e.st !== 'atk' || !e.mv || !e.mv.tele || e.fired) continue;
      const m = e.mv.shown || e.mv, // some of them are not what they look like to the rules
        u = clamp(e.t / e.wd, 0, 1),
        a = e.aim;
      fillShape(
        g,
        f => {
          g.beginPath();
          if (m.k === 'arc' || m.k === 'pull') {
            const w = m.k === 'pull' ? 1 : rad2(m.a);
            // the end of a chain hurts, and right next to its owner there is nothing to be afraid of
            if (m.rim > 1) g.arc(0, 0, m.rg * 0.45, a + w / 2, a - w / 2, true);
            else g.moveTo(0, 0);
            g.arc(0, 0, m.rg * (m.rim > 1 ? 0.45 + 0.55 * f : f), a - w / 2, a + w / 2);
            g.closePath();
          } else if (m.k === 'line' || m.k === 'beam' || m.k === 'charge' || m.k === 'through' || (m.k === 'proj' && (m.n || 1) < 4) || m.k === 'wave') {
            const L = m.k === 'charge' ? m.sp * m.dur : m.rg || 120,
              w = (m.wd || (m.rad || 8) * 2) / 2,
              c = Math.cos(a),
              s = Math.sin(a);
            g.moveTo(-s * w, c * w);
            g.lineTo(-s * w + c * L * f, c * w + s * L * f);
            g.lineTo(s * w + c * L * f, -c * w + s * L * f);
            g.lineTo(s * w, -c * w);
            g.closePath();
          } else if (m.k === 'leap') g.arc((e.mTgt ? e.mTgt.x : e.tx) - e.x, ((e.mTgt ? e.mTgt.y : e.ty) - e.y) / 0.82, (m.rad || 50) * f, 0, TAU);
          else if (m.rim > 1) {
            g.arc(0, 0, m.rg * (0.45 + 0.55 * f), 0, TAU);
            g.moveTo(m.rg * 0.45, 0);
            g.arc(0, 0, m.rg * 0.45, 0, TAU, true);
          } else if (m.k === 'circle' || m.k === 'ring') g.arc(m.off ? Math.cos(a) * m.off : 0, m.off ? Math.sin(a) * m.off : 0, (m.k === 'ring' ? 22 : m.rg) * f, 0, TAU);
        },
        melee(m) ? AMBER : RED,
        u,
        e.x - X,
        e.y - Y - (e.heave || 0),
        0.82,
      );
    }
    for (const h of R.haz) {
      if (h.t < 0) continue;
      const x = h.x - X,
        y = h.y - Y,
        fr = h.own && h.own.team === 'player',
        col = fr ? OURS : RED;
      if (h.under) h.under(g, x, y, h); // whatever of it lies on the ground, under everybody's feet
      else if (h.k === 'blast' && h.t < h.delay && !h.quiet)
        fillShape(
          g,
          f => {
            g.beginPath();
            g.arc(0, 0, h.rad * f, 0, TAU);
          },
          col,
          h.t / h.delay,
          x,
          y,
          0.82,
        );
      else if (h.k === 'smoke') {
        // what the cloud does to the light underneath it
        g.globalAlpha = 0.3 * clamp(h.t * 6, 0, 1) * clamp((h.dur - h.t) * 1.6, 0, 1);
        g.fillStyle = '#3c3450';
        g.beginPath();
        g.ellipse(x, y + 3, h.rad * 1.05, h.rad * 0.72, 0, 0, TAU);
        g.fill();
        g.globalAlpha = 1;
      } else if (h.k === 'zone') {
        const a = (h.t < (h.arm || 0) ? 0.3 : 0.5) * clamp((h.dur - h.t) * 2, 0, 1);
        g.save();
        g.translate(x, y);
        g.scale(1, 0.82);
        g.globalAlpha = a;
        g.fillStyle = h.el.c2;
        g.beginPath();
        g.arc(0, 0, h.rad, 0, TAU);
        g.fill();
        g.globalAlpha = Math.min(1, a * 1.7);
        g.strokeStyle = fr ? h.el.c : '#ff4830';
        g.lineWidth = 1.6;
        g.stroke();
        g.lineWidth = 1;
        g.strokeStyle = h.el.c;
        for (let i = 0; i < 3; i++) {
          g.beginPath();
          g.arc(0, 0, h.rad * (h.m.suck ? 1 - ((h.t * 0.7 + i / 3) % 1) : (h.t * 0.5 + i / 3) % 1), h.t * 3 + i, h.t * 3 + i + 4);
          g.stroke();
        }
        g.restore();
        g.globalAlpha = 1;
      } else if (h.k === 'ring') {
        g.save();
        g.translate(x, y);
        g.scale(1, 0.8);
        g.strokeStyle = fr ? h.el.c2 : '#ff5a3c';
        g.lineWidth = 7;
        g.globalAlpha = 0.85;
        g.beginPath();
        g.arc(0, 0, Math.max(1, h.r), 0, TAU);
        g.stroke();
        g.strokeStyle = h.el.c;
        g.lineWidth = 2.5;
        g.beginPath();
        g.arc(0, -3, Math.max(1, h.r), 0, TAU);
        g.stroke();
        g.strokeStyle = '#fff';
        g.lineWidth = 1;
        g.beginPath();
        g.arc(0, -5, Math.max(1, h.r), 0, TAU);
        g.stroke();
        g.restore();
        g.globalAlpha = 1;
      } else if (h.k === 'bar') {
        const u = clamp(h.t / h.delay, 0, 1),
          on = h.done;
        g.fillStyle = on ? h.el.c : `rgba(${col}${0.14 + u * 0.2})`;
        g.globalAlpha = on ? clamp((h.dur - h.t) * 4, 0, 1) : 1;
        if (h.v) g.fillRect(x - h.wd / 2, 0, h.wd, VH);
        else g.fillRect(0, y - h.wd / 2, VW, h.wd);
        if (on) {
          g.fillStyle = '#fff';
          if (h.v) g.fillRect(x - h.wd / 6, 0, h.wd / 3, VH);
          else g.fillRect(0, y - h.wd / 6, VW, h.wd / 3);
        } else {
          g.fillStyle = `rgba(${col}.45)`;
          if (h.v) g.fillRect(x - (h.wd * u) / 2, 0, h.wd * u, VH);
          else g.fillRect(0, y - (h.wd * u) / 2, VW, h.wd * u);
        }
        g.globalAlpha = 1;
      } else if (h.k === 'lane') {
        // a strip of ground: fills up while it threatens, then burns, runs or bristles
        const c = Math.cos(h.dir),
          s = Math.sin(h.dir),
          strip = (w, a, b) => {
            g.beginPath();
            g.moveTo(x + c * a - s * w, y + (s * a + c * w) * 0.83);
            g.lineTo(x + c * b - s * w, y + (s * b + c * w) * 0.83);
            g.lineTo(x + c * b + s * w, y + (s * b - c * w) * 0.83);
            g.lineTo(x + c * a + s * w, y + (s * a - c * w) * 0.83);
            g.closePath();
          };
        if (h.t < h.delay) {
          const u = h.t / h.delay;
          strip(h.wd / 2, 0, h.len);
          g.fillStyle = `rgba(${col}.14)`;
          g.fill();
          g.lineWidth = 1;
          g.strokeStyle = `rgba(${col}.8)`;
          g.stroke();
          if (h.fill === 'along') strip(h.wd / 2, 0, h.len * u);
          else strip((h.wd / 2) * u, 0, h.len);
          g.fillStyle = `rgba(${col}.32)`;
          g.fill();
        } else {
          const k = clamp((h.dur - h.t) * 4, 0, 1) * clamp((h.t - h.delay) * 14, 0, 1);
          g.globalAlpha = 0.85 * k;
          strip((h.wd / 2) * (0.9 + Math.sin(R.t * 9 + h.x) * 0.06), 0, h.len);
          g.fillStyle = h.el.c2;
          g.fill();
          strip(h.wd * 0.32, 0, h.len);
          g.fillStyle = h.el.c;
          g.fill();
          g.globalAlpha = k;
          g.fillStyle = '#fff';
          for (let i = 0; i < h.len / 14; i++) {
            const a = ((hash2(i, 3) + R.t * 0.5) % 1) * h.len,
              w = (hash2(i, 8) - 0.5) * h.wd * 0.6;
            g.fillRect(x + c * a - s * w, y + (s * a + c * w) * 0.83, 2.5, 1);
          }
          g.globalAlpha = 1;
        }
      } else if (h.k === 'ball' && h.t < h.dur) {
        const u = h.t / h.dur;
        g.strokeStyle = h.my ? 'rgba(255,255,255,.5)' : 'rgba(255,72,52,.8)';
        g.lineWidth = 1;
        g.beginPath();
        g.ellipse(h.x1 - X, h.y1 - Y, 15, 11, 0, 0, TAU);
        g.stroke();
        g.fillStyle = h.my ? 'rgba(255,255,255,.12)' : 'rgba(255,72,52,.25)';
        g.beginPath();
        g.ellipse(h.x1 - X, h.y1 - Y, 15 * u, 11 * u, 0, 0, TAU);
        g.fill();
      }
    }
  }
  /** The glint on a fighter about to strike: amber can be parried, red cannot. */
  function drawGlint(g, X, Y) {
    for (const e of R.ents) {
      if (e.dead || e.gone || e.team === 'player' || e.st !== 'atk' || !e.mv || !e.mv.tele || e.fired) continue;
      const left = e.wd - e.t;
      if (left > 0.26) continue;
      const u = 1 - left / 0.26,
        s = e.look ? e.look.scale || 1 : 1,
        x = e.x - X,
        y = e.y - Y - e.z - 27 * s,
        r = (4 + 12 * Math.sin(u * Math.PI)) * Math.min(1.5, s),
        c = melee(e.mv) ? '#ffb13b' : '#ff4830';
      lens(g, x - r * 1.5, y, x + r * 1.5, y, 2.6, c, 1, 0.5);
      lens(g, x, y - r, x, y + r, 2.6, c, 1, 0.5);
      lens(g, x - r, y, x + r, y, 1.2, '#fff', 1, 0.5);
      lens(g, x, y - r * 0.7, x, y + r * 0.7, 1.2, '#fff', 1, 0.5);
    }
  }

  /* ---------- things in flight ---------- */
  const woolly = { x: 0, y: 0, z: 0, f: 1, st: '', kind: '' };
  function orb(g, x, y, r, dir, E, len) {
    const c = Math.cos(dir),
      s = Math.sin(dir),
      n = 5;
    for (let L = 0; L < 2; L++) {
      g.fillStyle = L ? E.c : E.c2;
      g.beginPath();
      const w = r * (L ? 0.62 : 1),
        l = len * (L ? 0.7 : 1);
      g.moveTo(x - s * w, y + c * w);
      for (let i = 1; i < n; i++) {
        const u = i / n,
          j = Math.sin(R.t * 26 + i * 1.7) * r * 0.22 * u;
        g.lineTo(x - c * l * u - s * (w * (1 - u) + j), y - s * l * u + c * (w * (1 - u) + j));
      }
      g.lineTo(x - c * l, y - s * l);
      for (let i = n - 1; i > 0; i--) {
        const u = i / n,
          j = Math.sin(R.t * 26 + i * 1.7) * r * 0.22 * u;
        g.lineTo(x - c * l * u + s * (w * (1 - u) - j), y - s * l * u - c * (w * (1 - u) - j));
      }
      g.lineTo(x + s * w, y - c * w);
      g.arc(x, y, w, dir - Math.PI / 2, dir + Math.PI / 2);
      g.fill();
    }
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(x + c * r * 0.2, y + s * r * 0.2, r * 0.36, 0, TAU);
    g.fill();
  }
  const dot = (g, x, y, r, c) => {
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
  };
  /** Particular things that are thrown or fall: each is drawn as itself, not as a ball of light. */
  const BITS = {
    glass(g, x, y, r, a, E) {
      const c = Math.cos(a),
        s = Math.sin(a);
      lens(g, x - c * r * 3, y - s * r * 3, x + c * r * 1.6, y + s * r * 1.6, r * 1.5, E.c2, 0.8, 0.7);
      lens(g, x - c * r * 1.6, y - s * r * 1.6, x + c * r * 1.4, y + s * r * 1.4, r * 0.7, '#fff', 1, 0.7);
    },
    die(g, x, y, r, a, E, n = 5) {
      const c = Math.cos(a) * r,
        s = Math.sin(a) * r;
      n = (((n - 1) % 6) + 6) % 6 + 1;
      g.fillStyle = '#1b1330';
      g.beginPath();
      for (const k of [1.25, 1]) {
        if (k === 1) {
          g.fill();
          g.fillStyle = '#fff6e6';
          g.beginPath();
        }
        g.moveTo(x + (c - s) * k, y + (s + c) * k);
        g.lineTo(x + (-s - c) * k, y + (c - s) * k);
        g.lineTo(x + (-c + s) * k, y + (-s - c) * k);
        g.lineTo(x + (s + c) * k, y + (-c + s) * k);
        g.closePath();
      }
      g.fill();
      g.fillStyle = '#c0304a';
      const P = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]] }[n];
      for (const [u, v] of P) g.fillRect(x + (u * c - v * s) * 0.52 - r * 0.13, y + (u * s + v * c) * 0.52 - r * 0.13, r * 0.28, r * 0.28);
    },
    bell(g, x, y, r) {
      g.fillStyle = '#1b1330';
      g.beginPath();
      g.moveTo(x - r * 1.3, y + r);
      g.quadraticCurveTo(x - r * 0.9, y - r * 1.7, x, y - r * 1.5);
      g.quadraticCurveTo(x + r * 0.9, y - r * 1.7, x + r * 1.3, y + r);
      g.fill();
      g.fillStyle = '#c9a23c';
      g.beginPath();
      g.moveTo(x - r * 1.05, y + r * 0.8);
      g.quadraticCurveTo(x - r * 0.7, y - r * 1.4, x, y - r * 1.25);
      g.quadraticCurveTo(x + r * 0.7, y - r * 1.4, x + r * 1.05, y + r * 0.8);
      g.fill();
      g.fillStyle = '#fff0b0';
      g.fillRect(x - r * 0.5, y - r * 0.8, r * 0.25, r * 1.3);
      g.fillStyle = '#5c4d1e';
      g.fillRect(x - r * 1.1, y + r * 0.45, r * 2.2, r * 0.3);
    },
    apple(g, x, y, r, a) {
      dot(g, x, y, r + 1, '#1b1330');
      dot(g, x, y, r, '#d8402c');
      dot(g, x - r * 0.3, y - r * 0.35, r * 0.35, '#ff9d7a');
      g.fillStyle = '#5c7a3a';
      g.fillRect(x, y - r - 2, 2.5, 1.5);
    },
    quill(g, x, y, r, a, E) {
      const c = Math.cos(a),
        s = Math.sin(a);
      lens(g, x - c * 15, y - s * 15, x + c * 8, y + s * 8, 5, '#1b1330', 1, 0.45);
      lens(g, x - c * 14, y - s * 14, x + c * 4, y + s * 4, 3.4, '#f3ead6', 1, 0.45);
      lens(g, x - c * 3, y - s * 3, x + c * 11, y + s * 11, 1.4, E.c2, 1, 0.6);
    },
    slag(g, x, y, r, a, E) {
      dot(g, x, y, r + 1.4, '#5a1c14');
      dot(g, x, y, r, '#ff7b2e');
      dot(g, x - r * 0.2, y - r * 0.25, r * 0.55, '#ffe08a');
    },
    seal(g, x, y, r, a) {
      g.fillStyle = '#1b1330';
      g.fillRect(x - r * 0.45, y - r * 2.4, r * 0.9, r * 1.8);
      g.fillRect(x - r * 1.1, y - r * 0.8, r * 2.2, r * 1.4);
      g.fillStyle = '#8a4f2d';
      g.fillRect(x - r * 0.3, y - r * 2.2, r * 0.6, r * 1.6);
      g.fillStyle = '#c0304a';
      g.fillRect(x - r * 0.95, y - r * 0.65, r * 1.9, r * 1.1);
    },
    shell(g, x, y, r, a) {
      const c = Math.cos(a),
        s = Math.sin(a);
      lens(g, x - c * r * 2.4, y - s * r * 2.4, x + c * r * 2, y + s * r * 2, r * 2, '#1b1330', 1, 0.6);
      lens(g, x - c * r * 1.8, y - s * r * 1.8, x + c * r * 1.6, y + s * r * 1.6, r * 1.3, '#8a93a8', 1, 0.6);
    },
    /** A small barrel, banded, with a fuse. */
    keg(g, x, y, r, a) {
      g.save();
      g.translate(x, y - r * 0.4);
      if (a) g.rotate(a);
      g.fillStyle = '#1b1330';
      g.beginPath();
      g.ellipse(0, 0, r * 1.05 + 0.8, r * 1.3 + 0.8, 0, 0, TAU);
      g.fill();
      g.fillStyle = '#8a5a34';
      g.beginPath();
      g.ellipse(0, 0, r * 1.05, r * 1.3, 0, 0, TAU);
      g.fill();
      g.fillStyle = '#b07a48';
      g.fillRect(-r * 0.55, -r * 1.05, r * 0.4, r * 2.1);
      g.fillStyle = '#3a3444';
      g.fillRect(-r * 1.02, -r * 0.72, r * 2.04, r * 0.3);
      g.fillRect(-r * 1.02, r * 0.42, r * 2.04, r * 0.3);
      g.fillStyle = '#d8402c';
      g.fillRect(-r * 0.28, -r * 0.2, r * 0.56, r * 0.42);
      g.strokeStyle = '#e8dcc0';
      g.lineWidth = 0.8;
      g.beginPath();
      g.moveTo(0, -r * 1.25);
      g.quadraticCurveTo(r * 0.2, -r * 1.9, r * 0.6, -r * 1.9);
      g.stroke();
      g.restore();
    },
    crate(g, x, y) {
      const p = THING.crate.art();
      g.drawImage(p.c, x + p.ox, y + p.oy, p.w, p.h);
    },
    page(g, x, y, r, a) {
      const w = r * (0.4 + Math.abs(Math.cos(a * 2)) * 0.9);
      g.fillStyle = '#1b1330';
      g.fillRect(x - w - 0.7, y - r - 0.7, w * 2 + 1.4, r * 2 + 1.4);
      g.fillStyle = '#f3ead6';
      g.fillRect(x - w, y - r, w * 2, r * 2);
      g.fillStyle = '#6a5a8a';
      for (let i = 0; i < 3; i++) g.fillRect(x - w * 0.7, y - r * 0.6 + i * r * 0.5, w * 1.4, 0.8);
    },
  };
  function drawHaz(g, X, Y) {
    for (const h of R.haz) {
      if (h.t < 0) continue;
      const x = h.x - X,
        y = h.y - Y,
        u = h.t / h.dur;
      switch (h.k) {
        case 'slash': {
          const e = h.e,
            sc = e.look ? e.look.scale || 1 : 1,
            cx0 = e.x - X,
            cy0 = e.y - Y - e.z - 12 * sc,
            d = h.rev ? -1 : 1,
            st0 = h.dir - (d * h.a) / 2,
            k = clamp(u * 2.6, 0, 1),
            tail = clamp(u * 1.7 - 0.55, 0, 1),
            a0 = st0 + d * h.a * tail,
            a1 = st0 + d * h.a * k,
            th = Math.min(20, h.rg * 0.42) * (1 - u * 0.6);
          if (k <= tail) break;
          crescent(g, cx0, cy0, h.rg, 0.74, a0, a1, th, h.el.c2, 0.55 * (1 - u * 0.5));
          crescent(g, cx0, cy0, h.rg, 0.74, a0, a1, th * 0.62, h.el.c, 0.85 * (1 - u * 0.5));
          crescent(g, cx0, cy0, h.rg, 0.74, a0, a1, th * 0.2, '#fff', 1 - u * 0.6);
          break;
        }
        case 'thrust': {
          const c = Math.cos(h.dir),
            s = Math.sin(h.dir) * 0.82,
            z = 14 + (h.z || 0),
            l = h.rg * clamp(0.35 + u * 3, 0, 1),
            t0 = h.rg * clamp(u * 1.5 - 0.3, 0, 0.9),
            w = (h.wd || 12) * (1 - u * u);
          lens(g, x + c * t0, y - z + s * t0, x + c * l, y - z + s * l, w * 0.75, h.el.c2, 0.6, 0.62);
          lens(g, x + c * t0, y - z + s * t0, x + c * l, y - z + s * l, w * 0.45, h.el.c, 0.9, 0.66);
          lens(g, x + c * t0, y - z + s * t0, x + c * l * 0.98, y - z + s * l * 0.98, w * 0.17, '#fff', 1, 0.7);
          break;
        }
        case 'shot': {
          const yy = y - h.z;
          if (h.shp === 'sheep') {
            Object.assign(woolly, { x: h.x, y: h.y, f: h.vx < 0 ? -1 : 1 });
            const s = BEAST.sprite(h.b || (h.b = Object.assign({ at: 0 }, woolly)), 'sheep');
            h.b.x = h.x;
            h.b.y = h.y;
            PUP.put(g, s, x, y);
            break;
          }
          if (h.shp === 'cross') {
            // two cuts, one over the other, flying side by side
            const r = h.rad * 1.35,
              c = Math.cos(h.dir) * 3,
              s = Math.sin(h.dir) * 3,
              q = 1 - Math.max(0, u - 0.6) * 2.5;
            for (const k of [-1, 1])
              for (let L = 0; L < 3; L++) lens(g, x - c * L - r * 0.62, yy + k * r * 0.8 - s * L, x - c * L + r * 0.62, yy - k * r * 0.8 - s * L, [9, 5.5, 2][L] * q, [h.el.c2, h.el.c, '#fff'][L], [0.55, 0.9, 1][L], 0.5);
            break;
          }
          if (h.wave || h.shp === 'wave' || h.m.shp === 'wave') {
            const r = h.rad * 1.5,
              px = x - Math.cos(h.dir) * r * 0.6,
              py = yy + 4 - Math.sin(h.dir) * r * 0.6;
            crescent(g, px, py, r, 0.9, h.dir - 1.2, h.dir + 1.2, r * 0.6, h.el.c2, 0.7);
            crescent(g, px, py, r, 0.9, h.dir - 1.1, h.dir + 1.1, r * 0.38, h.el.c, 0.95);
            crescent(g, px, py, r, 0.9, h.dir - 0.9, h.dir + 0.9, r * 0.14, '#fff', 1);
            break;
          }
          if (BITS[h.m.shp]) {
            const s = Math.cos(h.dir) < 0 ? -1 : 1;
            BITS[h.m.shp](g, x, yy, h.rad * (h.m.bs || 1), /glass|quill|shell/.test(h.m.shp) ? h.dir : h.t * 9 * s, h.el, undefined, h);
            break;
          }
          if (h.m.shp === 'spear') {
            const c = Math.cos(h.dir),
              s = Math.sin(h.dir);
            lens(g, x - c * 34, yy - s * 34, x + c * 16, yy + s * 16, 5, h.el.c, 0.5, 0.8);
            g.strokeStyle = '#1b1330';
            g.lineWidth = 3;
            g.beginPath();
            g.moveTo(x - c * 16, yy - s * 16);
            g.lineTo(x + c * 10, yy + s * 10);
            g.stroke();
            g.strokeStyle = '#8a6240';
            g.lineWidth = 1.6;
            g.stroke();
            lens(g, x + c * 8, yy + s * 8, x + c * 20, yy + s * 20, 4, h.el.c, 1, 0.35);
            lens(g, x + c * 9, yy + s * 9, x + c * 19, yy + s * 19, 1.6, '#fff', 1, 0.35);
            break;
          }
          if (h.m.el === 'shot' || h.m.el === 'steel') {
            const c = Math.cos(h.dir),
              s = Math.sin(h.dir),
              l = 24;
            lens(g, x - c * l, yy - s * l, x + c * 5, yy + s * 5, h.rad * 1.3, h.el.c2, 0.75, 0.86);
            lens(g, x - c * l * 0.6, yy - s * l * 0.6, x + c * 5, yy + s * 5, h.rad * 0.7, '#fff', 1, 0.8);
            break;
          }
          orb(g, x, yy, h.rad + 1, h.dir, h.el, 10 + h.rad * 2.2);
          break;
        }
        case 'smoke': {
          // one cloud in three tones: the same billows, each time smaller, higher and lighter
          const a = clamp(h.t * 7, 0, 1) * clamp((h.dur - h.t) * 1.7, 0, 1),
            grow = 1 - Math.exp(-h.t * 8);
          for (let L = 0; L < 3; L++) {
            g.globalAlpha = a * [0.5, 0.4, 0.34][L];
            g.fillStyle = ['#8d86a0', '#b7b0c6', '#dcd7e6'][L];
            g.beginPath();
            for (let i = 0; i < 13 - L * 2; i++) {
              const w = i * 2.39996 + h.x,
                d = h.rad * 0.78 * Math.sqrt((i + 0.4) / 13) * grow,
                r = h.rad * (0.31 + 0.05 * Math.sin(h.t * 1.9 + i * 1.7)) * [1, 0.72, 0.42][L] * (0.5 + 0.5 * grow),
                bx = x + Math.cos(w) * d + Math.sin(h.t * 0.8 + i) * 3 - L * 2.4,
                by = y + Math.sin(w) * d * 0.7 - 9 - L * 6.5 - h.t * 1.6;
              g.moveTo(bx + r, by);
              g.ellipse(bx, by, r, r * 0.86, 0, 0, TAU);
            }
            g.fill();
          }
          g.globalAlpha = 1;
          break;
        }
        case 'blast':
          if (h.t < h.delay) {
            if (h.lie) {
              // already on the ground with its fuse going, or still rolling there
              const k = h.rt ? Math.pow(1 - clamp(h.t / h.rt, 0, 1), 1.7) : 0,
                bx = x + (h.rx || 0) * k,
                by = y + (h.ry || 0) * k - (k > 0.02 ? Math.abs(Math.sin(k * 11)) * 5 * k : 0),
                f = (h.t * 30) | 0,
                l = Math.min(1, h.t / Math.max(0.6, h.delay));
              BITS[h.lie](g, bx, by - 5, 6, k * (h.rx || 1) * 0.12, h.el);
              star(g, bx + 3, by - 16 + l * 4, 4 + (f % 2) * 2, 5, f, 0.4, '#ffe08a');
              star(g, bx + 3, by - 16 + l * 4, 2, 5, f, 0.5, '#fff');
              break;
            }
            // shells come down in the last moment, everything else takes its time
            const quick = h.m.shp === 'shell',
              fall = quick ? (h.delay - h.t) / 0.3 : 1 - h.t / h.delay;
            if (h.m.shp && fall < 1) {
              const z = fall * (quick ? 210 : 170);
              if (BITS[h.m.shp]) BITS[h.m.shp](g, x, y - z - 6, quick ? 5 : Math.min(11, h.rad * 0.42), /glass|shell/.test(h.m.shp) ? Math.PI / 2 : h.t * 4 + h.x, h.el, 1 + ((h.x | 0) % 6));
              else {
                lens(g, x, y - z - 40, x, y - z + 5, 6, h.el.c2, 0.6, 0.85);
                star(g, x, y - z - 4, 8, 5, h.t * 6, 0.5, h.el.c2);
                star(g, x, y - z - 4, 5, 5, h.t * 6, 0.5, '#fff');
              }
            }
          } else if (h.done) {
            const q = clamp((h.t - h.delay) / 0.3, 0, 1),
              r = h.rad;
            star(g, x, y - 5, r * (0.8 + q * 0.5), 9, h.x, 0.62 * (1 - q), h.el.c2, 0.8);
            star(g, x, y - 6, r * (0.65 + q * 0.4), 9, h.x + 0.3, 0.6 * (1 - q), h.el.c, 0.8);
            star(g, x, y - 7, r * 0.6 * (1 - q), 7, h.x, 0.6, '#fff', 0.8);
            if (h.m.el === 'storm') bolt(g, x + 20, y - 190, x, y, h.el);
          }
          break;
        case 'bolt':
          bolt(g, x, y, h.x1 - X, h.y1 - Y, h.el, 1 - u * 0.6);
          break;
        case 'beam': {
          const o = h.own,
            bx = o.x - X,
            by = o.y - Y - 15 * (o.look ? o.look.scale || 1 : 1),
            L = h.m.rg,
            c = Math.cos(h.dir),
            s = Math.sin(h.dir) * 0.85,
            w = h.m.wd * (0.85 + Math.sin(R.t * 40) * 0.15);
          g.lineCap = 'round';
          for (let i = 0; i < 3; i++) {
            g.strokeStyle = [h.el.c2, h.el.c, '#fff'][i];
            g.globalAlpha = [0.55, 0.9, 1][i];
            g.lineWidth = w * [1.1, 0.65, 0.26][i];
            g.beginPath();
            g.moveTo(bx + c * 14, by + s * 12);
            g.lineTo(bx + c * L, by + s * L);
            g.stroke();
          }
          g.globalAlpha = 1;
          g.lineCap = 'butt';
          star(g, bx + c * 14, by + s * 12, w * 0.95, 7, R.t * 9, 0.55, h.el.c);
          star(g, bx + c * 14, by + s * 12, w * 0.55, 7, -R.t * 7, 0.55, '#fff');
          for (let i = 0; i < 4; i++) {
            const d = ((R.t * 2.4 + i / 4) % 1) * L;
            star(g, bx + c * d, by + s * d + Math.sin(R.t * 20 + i * 2) * w * 0.4, 4, 4, i, 0.4, '#fff');
          }
          break;
        }
        case 'fn':
          if (h.draw) h.draw(g, x, y, u, h);
          break;
        case 'orbit': {
          const a = h.a * 3;
          crescent(g, x, y - 14, 9, 0.8, a, a + 3.6, 6, h.el.c2, 0.9);
          crescent(g, x, y - 14, 8, 0.8, a + 0.2, a + 3.2, 3, h.el.c, 1);
          break;
        }
        case 'pull':
        case 'rope': {
          const e = h.own,
            rp = h.k === 'rope',
            k = rp ? clamp(u * 4, 0, 1) : u < 0.4 ? u / 0.4 : 1 - (u - 0.4) / 0.6,
            tx = rp ? h.x1 - X : x + Math.cos(e.aim) * h.m.rg,
            ty = rp ? h.y1 - Y - 10 : y - 12 + Math.sin(e.aim) * h.m.rg * 0.85,
            ex_ = lerp(x, tx, k),
            ey = lerp(y - 15, ty, k),
            n = 12;
          for (let L = 0; L < 2; L++) {
            g.strokeStyle = L ? (h.el ? h.el.c : '#e0c89a') : '#1b1330';
            g.lineWidth = L ? 1.4 : 3;
            g.beginPath();
            g.moveTo(x, y - 15);
            for (let i = 1; i <= n; i++) g.lineTo(lerp(x, ex_, i / n), lerp(y - 15, ey, i / n) + Math.sin((i / n) * 9 + R.t * 20) * 3 * (1 - k));
            g.stroke();
          }
          if (!rp) star(g, ex_, ey, 6, 4, R.t * 8, 0.5, '#fff');
          break;
        }
        case 'coin': {
          const w = Math.abs(Math.cos(R.t * 7 + h.x)) * 2 + 0.5,
            yy = y - h.z - 3 - (h.z <= 0 ? Math.abs(Math.sin(R.t * 3 + h.x)) * 1.5 : 0);
          g.fillStyle = '#5a3a10';
          g.beginPath();
          g.ellipse(x, yy, w + 0.8, 3.2, 0, 0, TAU);
          g.fill();
          g.fillStyle = '#f2c14e';
          g.beginPath();
          g.ellipse(x, yy, w, 2.5, 0, 0, TAU);
          g.fill();
          g.fillStyle = '#fff3c0';
          g.fillRect(x - w * 0.5, yy - 1.5, 0.5, 2);
          break;
        }
        case 'ball':
          g.fillStyle = 'rgba(16,12,34,.35)';
          g.beginPath();
          g.ellipse(x, y, 3, 1.5, 0, 0, TAU);
          g.fill();
          g.fillStyle = '#17121f';
          g.beginPath();
          g.arc(x, y - h.z, 3, 0, TAU);
          g.fill();
          g.fillStyle = '#8a8a9a';
          g.fillRect(x - 1.5, y - h.z - 1.5, 1, 1);
          break;
        case 'starfall': {
          const x1 = x + 120 * (1 - u),
            y1 = y - 220 * (1 - u);
          lens(g, x1 + 60, y1 - 110, x1, y1, 7, '#8fe3c0', 0.6, 0.85);
          lens(g, x1 + 40, y1 - 74, x1, y1, 3, '#fffbd0', 1, 0.85);
          star(g, x1, y1, 10, 5, R.t * 8, 0.45, '#fffbd0');
          break;
        }
      }
    }
  }

  /* ---------- what the scene gives off by itself ---------- */
  let tick10 = 0;
  /** Smoke, embers, glints from the things in view. Runs on game time, so it never depends on the frame rate. */
  function ambient(dt) {
    if ((tick10 -= dt) > 0) return;
    tick10 += 0.1;
    if (tick10 < 0) tick10 = 0;
    const X = R.vx,
      Y = R.vy;
    propsIn(R.z, X - 90, Y - 10, X + VW + 90, Y + VH + 190, q => {
      if (q.gone || q.hidden) return;
      const H_ = THING[q.k];
      if (H_ && H_.steam && rnd() < 0.34) part(q.x + H_.steam[0] + rnd.r(-2, 2), q.y, H_.steam[1], { k: 2, vz: rnd.r(14, 24), vx: rnd.r(2, 9), c: '#dfe6ea', l: 1.3, s: rnd.r(2, 4) });
      if (q.k === 'fire' || (H_ && H_.fire)) {
        if (rnd() < 0.8) part(q.x + rnd.r(-4, 4), q.y, 6, { k: 3, vz: rnd.r(30, 60), vx: rnd.r(-6, 6), c: rnd.pick(['#ffb347', '#ff7b2e', '#ffe08a']), l: 0.7, s: 1.5, gl: 1 });
        if (rnd() < 0.25) part(q.x, q.y, 14, { k: 2, vz: 22, vx: 6, c: '#6b6474', l: 1.3, s: 3 });
      } else if (q.k === 'bld') {
        const d = G.isl[q.isl] ? G.isl[q.isl].dmg || 0 : 0,
          s = q.pic;
        if (d > 0.3 && rnd() < d * 0.6)
          part(q.x + rnd.r(-0.4, 0.4) * q.w * 16, q.y, rnd.r(24, 60), { k: 2, vz: 26, vx: 8, c: rnd.pick(['#6b6474', '#4a4458', d > 0.6 ? '#ff7b2e' : '#8a8494']), l: 1.2, s: rnd.r(3, 6) });
        else if (d <= 0.3 && s && s.smoke) for (let i = 0; i < s.smoke.length; i += 2) if (rnd() < 0.15) part(q.x + s.smoke[i], q.y, s.smoke[i + 1], { k: 2, vz: rnd.r(11, 17), vx: rnd.r(4, 9), c: rnd() < 0.4 ? '#b4acb8' : '#d2ccd2', l: rnd.r(1.7, 2.6), s: rnd.r(2.4, 3.8) });
      } else if (q.act === 'verse' && !G.verses.includes(q.v) && rnd() < 0.6) part(q.x + rnd.r(-9, 9), q.y, 6, { vz: 26, c: '#7df9e9', l: 1, s: 1, gl: 1 });
    });
    for (const e of R.ents) {
      if (e.dead || e.gone || e.hidden || e.x < X - 20 || e.x > X + VW + 20 || e.y < Y || e.y > Y + VH + 40) continue;
      if (e.aura) {
        const E = EL[e.el],
          s = e.look ? e.look.scale || 1 : 1;
        for (let i = 0; i < e.aura * 2; i++) part(e.x + rnd.r(-12, 12) * s, e.y + 1, rnd.r(0, 26), { k: rnd() < 0.4 ? 1 : 0, vz: rnd.r(50, 110), c: rnd() < 0.5 ? E.c : E.c2, l: 0.45, s: 1.6, gl: 1 });
      }
      if (e.kind === 'player' && e.ult >= 100 && rnd() < 0.5 && ultOpen()) part(e.x + rnd.r(-8, 8), e.y + 1, rnd.r(0, 20), { vz: rnd.r(30, 60), c: powers()[3].c, l: 0.6, s: 1, gl: 1 });
    }
    if (R.star && rnd() < 0.9) part(R.star.x + rnd.r(-6, 6), R.star.y, 4, { vz: 60, c: rnd.pick(['#fffbd0', '#8fe3c0', '#c9f3ff']), l: 0.9, s: 1.5, gl: 1 });
    if (R.sight && R.sight.k === 'reef' && rnd() < 0.8) part(R.sight.x + rnd.r(-14, 14), R.sight.y + rnd.r(-9, 9), 0, { vz: 20, c: '#e4f6f2', l: 0.5 });
  }
  /** Dust from feet that have just been put down. */
  const GRIT = { sand: '#efe0b4', grass: '#b9b58a', dirt: '#d9c8a4', ash: '#8a8088', snow: '#ffffff', ice: '#ffffff', stone: '#cfc4b0', wood: '#d8c4a0', glass: '#f0dcc0', hot: '#ff8f36' };
  /** What the ground is made of here, for the ear and for the dust. */
  function under(x, y) {
    const z = R.z,
      t = typeAt(z, x, y);
    if (z.over && t === T.GND && z.over(x, y) === t) return 'snow';
    if (t <= T.SHAL && z.kind === 'world') return 'water';
    if (t === T.DOCK) return 'wood';
    if (t === T.SAND) return 'sand';
    if (t === T.ICE) return 'ice';
    if (t === T.LAVA) return 'hot';
    if (t === T.FIELD || t === T.PATH) return 'dirt';
    if (t === T.GND) return { hollowpine: 'snow', cinderquay: 'ash', vireglass: 'glass', kettledrum: 'dirt' }[ISL[(z.is && z.is[(y >> 4) * z.w + (x >> 4)]) - 1]] || 'grass';
    return z.kind === 'room' || z.kind === 'deck' ? 'wood' : 'stone';
  }
  /** Heels or a hip dragging along the ground. */
  function slip(e, v) {
    const a = Math.atan2(e.vy || e.my || 0, e.vx || e.mx || 0),
      c = GRIT[under(e.x, e.y)] || GRIT.stone;
    part(e.x + Math.cos(a) * 6 + rnd.r(-2, 2), e.y + Math.sin(a) * 5, 0.6, { k: 2, vx: Math.cos(a) * v * 0.3 + rnd.r(-14, 14), vy: Math.sin(a) * v * 0.2 + rnd.r(-8, 8), vz: rnd.r(10, 34), c, l: 0.4, s: 3, dr: 3.4 });
  }
  /** Water thrown up: n 1 for a step in, 3 for a fall. */
  function splash(x, y, n = 1) {
    for (let i = 0; i < 6 + n * 5; i++) part(x + rnd.r(-5, 5), y + rnd.r(-2, 2), 1, { vx: rnd.r(-34, 34) * (0.6 + n * 0.3), vy: rnd.r(-14, 14), vz: rnd.r(50, 90) * (0.6 + n * 0.26), g: 260, c: i % 3 ? '#e4f6f2' : '#9fd8e6', l: 0.6, s: 1.8 });
    for (let i = 0; i < n; i++) add({ k: 'ring', x, y, r: 14 + i * 9, dur: 0.4 + i * 0.12, c: '#d8f6f2' });
  }
  function footfall(e, hard) {
    const u = under(e.x, e.y);
    if (e.kind === 'player') {
      Snd.foot(u, hard ? 1.25 : 0.85);
      if (e.look && e.look.wpn && e.look.wpn.k === 'kicks' && u !== 'water') Snd.play('heel', (hard ? 0.5 : 0.3) * (u === 'wood' || u === 'stone' ? 1 : 0.35));
    }
    if (u === 'water') {
      for (let i = 0; i < 3; i++) part(e.x + rnd.r(-3, 3), e.y, 1, { vx: rnd.r(-20, 20), vz: rnd.r(20, 55), g: 200, c: '#e4f6f2', l: 0.3, s: 1.5 });
      R.fx.length < 50 && ring(e.x, e.y, 9, '#d8f6f2', 0.4);
      return;
    }
    const c = GRIT[u] || GRIT.stone,
      a = e.an ? e.an.th : e.f > 0 ? 0 : Math.PI,
      bx = -Math.cos(a),
      by = -Math.sin(a) * 0.6;
    // boards and flagstones give up very little dust, loose ground a good deal
    if ((u === 'wood' || u === 'stone' || u === 'ice') && !hard) return;
    part(e.x + bx * 3, e.y + by * 2, 0.5, { k: 2, vx: bx * rnd.r(6, 16), vy: by * rnd.r(6, 16), vz: rnd.r(6, 14), c, l: 0.35, s: hard ? 3.4 : 2.2, dr: 3 });
    if (hard && (u === 'sand' || u === 'snow' || u === 'grass' || u === 'ash')) for (let i = 0; i < 2; i++) part(e.x + bx * 2, e.y, 1, { vx: bx * rnd.r(16, 46) + rnd.r(-8, 8), vy: by * rnd.r(10, 30), vz: rnd.r(26, 58), g: 240, c: u === 'grass' ? '#7f9a56' : c, l: 0.36, s: 1.2 });
  }
  return { BITS, SPAN, dot, part, burst, dust, streaks, stepParts, drawParts, disc, decal, drawDecals, add, ring, stepFx, drawFx, star, crescent, lens, bolt, follow, drawTrail, hit, block, parry, drawWarn, drawGlint, drawHaz, ambient, footfall, melee, slip, splash, under, grit };
})();
