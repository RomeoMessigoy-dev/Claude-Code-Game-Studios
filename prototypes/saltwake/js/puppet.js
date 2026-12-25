/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake puppets: decides what pose every living thing is in right now, blends between poses,
   and turns the result into a sprite. The only file that knows both the game's states and the rig. */
'use strict';
const PUP = (() => {
  const { N, begin, solve, J, A } = RIG,
    DEG = 180 / Math.PI;

  /* ---------- buffer to sprite ---------- */
  const img = new ImageData(N, N),
    out = new Int32Array(img.data.buffer),
    SIZES = [80, 112, 144, 192, 256, N],
    idle = SIZES.map(() => []);
  let made = 0;
  /** A sprite owns one small canvas for as long as something wears it. */
  const mkSlot = () => ({ c: null, g: null, k: -1, w: 0, h: 0, ox: 0, oy: 0, K: 2 });
  function drop(s) {
    if (!s || s.k < 0) return;
    if (idle[s.k].length < 10) idle[s.k].push(s.c);
    s.c = s.g = null;
    s.k = -1;
  }
  function room(s, n) {
    let k = 0;
    while (SIZES[k] < n && k < SIZES.length - 1) k++;
    if (s.k >= k) return;
    drop(s);
    s.k = k;
    s.c = idle[k].pop() || (made++, mkCanvas(SIZES[k], SIZES[k]));
    s.g = s.c.getContext('2d');
  }
  /** Outline the drawing, darken the line where one part passes in front of another, and store it. */
  function bake(s, fl = 0, sil = 0) {
    const b = RIG.box,
      K = RIG.K,
      { col, dep, pid } = RIG,
      x0 = Math.max(1, b[0] - 1),
      y0 = Math.max(1, b[1] - 1),
      x1 = Math.min(N - 2, b[2] + 1),
      y1 = Math.min(N - 2, b[3] + 1),
      w = x1 - x0 + 1,
      h = y1 - y0 + 1,
      T = 1.15 * K;
    if (w < 2 || h < 2) {
      s.w = 0;
      return s;
    }
    room(s, Math.max(w, h));
    for (let j = y0; j <= y1; j++)
      for (let i = x0, q = j * N + x0; i <= x1; i++, q++) {
        const id = pid[q];
        if (id) {
          let c = col[q];
          if (sil) {
            out[q] = sil;
            continue;
          }
          const d = dep[q] + T,
            l = pid[q - 1],
            r = pid[q + 1],
            u = pid[q - N],
            o = pid[q + N];
          if ((l && l !== id && dep[q - 1] > d) || (r && r !== id && dep[q + 1] > d) || (u && u !== id && dep[q - N] > d) || (o && o !== id && dep[q + N] > d))
            c = (((c >>> 1) & 0x7f7f7f) + 0x100408) | 0xff000000;
          if (fl) {
            const R0 = c & 255,
              G0 = (c >> 8) & 255,
              B0 = (c >> 16) & 255,
              fr = fl === 1 ? 255 : (fl >> 16) & 255,
              fg = fl === 1 ? 252 : (fl >> 8) & 255,
              fb = fl === 1 ? 240 : fl & 255,
              m = fl === 1 ? 0.7 : 0.3;
            c = 0xff000000 | ((B0 + (fb - B0) * m) << 16) | ((G0 + (fg - G0) * m) << 8) | (R0 + (fr - R0) * m);
          }
          out[q] = c;
        } else {
          let n = 0,
            d = -1e9;
          if (pid[q - 1] && dep[q - 1] > d) (n = q - 1), (d = dep[n]);
          if (pid[q + 1] && dep[q + 1] > d) (n = q + 1), (d = dep[n]);
          if (pid[q - N] && dep[q - N] > d) (n = q - N), (d = dep[n]);
          if (pid[q + N] && dep[q + N] > d) n = q + N;
          out[q] = n && !sil ? (((col[n] >>> 2) & 0x3f3f3f) + 0x1c0a14) | 0xff000000 : 0;
        }
      }
    s.g.putImageData(img, -x0, -y0, x0, y0, w, h);
    s.w = w;
    s.h = h;
    s.ox = b[4] - x0;
    s.oy = b[5] - y0;
    s.K = K;
    return s;
  }
  /** Draw a sprite with its feet at x, y (world units). `cut` hides everything lower than that far above the feet: legs under water. */
  function put(g, s, x, y, sc = 1, cut) {
    if (!s || !s.w) return;
    const k = sc / s.K,
      h = cut === undefined ? s.h : Math.min(s.h, Math.round(s.oy - cut / k));
    if (h > 0) g.drawImage(s.c, 0, 0, s.w, h, Math.round((x - s.ox * k) * 2) / 2, Math.round((y - s.oy * k) * 2) / 2, s.w * k, h * k);
  }

  /* ---------- guards and bearing ---------- */
  const over = (sty, o) => pose3(STANCE[sty], o);
  const GUARD = {
    none: over('none', { r: [-1, 0, -2.2], t: [14, 0, 0], h: [0, 6], R: [-8, 26, 0.5], L: [8, 20, 0.5], a: [-3, 2, 0, 6], b: [2.4, -2, 0, 0] }),
    blade: over('blade', { r: [-1, 0, -2], t: [8, 0, 10], h: [0, 4], R: [34, 8, 0.7], W: [-74, 50], L: [-10, 20, 0.72], a: [-3, 2, 0, 6], b: [2.8, -2, 0, 0] }),
    heavy: over('heavy', { r: [-1, 0, -2.6], t: [12, 0, 8], h: [0, 6], R: [48, -14, 0.7], W: [-72, 46], g: 1, go: 9, a: [-3.4, 2.4, 0, 0], b: [3, -2.2, 0, 0] }),
    spear: over('spear', { r: [-1, 0, -2.4], t: [10, 0, 6], h: [0, 4], R: [44, -24, 0.7], W: [-72, 52], g: 1, go: 8, a: [-3.4, 2.2, 0, 0], b: [3, -2, 0, 0] }),
    fists: over('fists', { r: [-1, 0, -2.6], t: [18, 0, 0], h: [0, 8], R: [-6, 30, 0.5], L: [6, 24, 0.5], a: [-3, 2.1, 0, 8], b: [2.6, -2, 0, 0] }),
    gun: over('gun', { r: [-1, 0, -2.2], t: [14, 0, 0], R: [-4, 28, 0.55], L: [4, 18, 0.6], W: [-60, 60], O: [60, 40], a: [-3, 2, 0, 6], b: [2.6, -2, 0, 0] }),
  };
  GUARD.staff = GUARD.hook = over('staff', { r: [-1, 0, -2], t: [10, 0, 6], R: [44, -20, 0.7], W: [-70, 54], g: 1, go: 8 });
  GUARD.quill = GUARD.sticks = GUARD.whip = GUARD.none;
  /** The guard for a stance. A captain without one of their own covers up the way their weapon is held. */
  function guardOf(sty) {
    if (GUARD[sty]) return GUARD[sty];
    const D = DUEL[sty];
    return (GUARD[sty] = D && D.guard ? over(sty, D.guard) : GUARD[KIN[sty]] || GUARD.none);
  }
  /** How a person carries themselves: guessed from the body unless the look says otherwise. */
  function bearing(L) {
    const h = lookId(L) % 7,
      D = L.sta && DUEL[L.sta];
    return Object.assign({
      lift: (L.build || 1) > 1.15 ? 0.8 : 1 + h * 0.03,
      wide: (L.build || 1) > 1.15 ? 1.5 : L.skirt ? 0.7 : 1,
      bob: (L.build || 1) > 1.15 ? 1.4 : 1,
      sway: L.stance === 'idle_proud' ? 1.7 : (L.build || 1) > 1.15 ? 1.9 : 1,
      arms: L.stance === 'idle_proud' ? 0.8 : L.stance === 'idle_low' ? 1.15 : 1,
      lean: L.stance === 'idle_low' ? 8 : L.stance === 'idle_proud' ? -3 : 0,
      nod: 0,
      len: 1,
    }, D && D.gait);
  }

  /* ---------- the mover ---------- */
  const tp = new Float32Array(PL),
    ga = new Float32Array(PL),
    ra = new Float32Array(PL);
  const wrap = a => a - 360 * Math.round(a / 360);
  /** Things on the ground plane are seen from above: a step down the screen covers more ground than it looks. */
  const ground = (x, y) => Math.atan2(y * 1.35, x);
  function state(e) {
    return (
      e.an ||
      (e.an = {
        p: new Float32Array(PL),
        from: new Float32Array(PL),
        key: '',
        t0: 0,
        bl: 0,
        bd: 1,
        ph: rnd() * 1,
        th: e.f < 0 ? Math.PI : 0,
        mir: e.f < 0 ? -1 : 1,
        mv: 0,
        v: 0,
        way: 0,
        rdy: 0,
        g: [0, 0, 0],
        x: e.x,
        y: e.y,
        z: e.z || 0,
        t: -1,
        slot: mkSlot(),
        seen: 0,
        sway: rnd() * 6,
        o: { g: null, tm: 0, stow: true, ex: 0, crack: 0, flap: 0 },
      })
    );
  }
  /** Is this fighter on guard, or at ease with the weapon put away? */
  function onGuard(e) {
    if (e.kind === 'npc' || e.peace) return false;
    if (e.st !== 'idle' && e.st !== 'land' && e.st !== 'dodge') return true;
    if (e.kind === 'boss') return true;
    if (e.kind === 'foe') return !!e.alert;
    return R.t - (e.hotT || -99) < 3.5;
  }
  const HURT = ['hurt', 'hurt2', 'hurt', 'hurt3'];
  /** Name, time and base stance of what the body is doing, apart from walking. */
  function doing(e, an, sty) {
    const zk = R.z && R.z.kind,
      D = e.D;
    if (e.pose) return [e.pose, 'cine'];
    if (e.dead) return ['dead', 'st'];
    switch (e.st) {
      case 'atk':
        return [e.mv.an, 'atk'];
      case 'leaping':
        return ['leap', 'st'];
      case 'charging':
        return [e.mv.rn || (e.mv.an === 'swim' ? 'swim' : 'charge'), 'st'];
      case 'plunge':
        return ['plunge', 'plunge'];
      case 'dodge':
        return [e.slip ? (D && D.hop) || 'slip' : 'roll', 'st'];
      case 'guard':
        return [e.blk > 0 ? 'block' : 'guard', 'st'];
      case 'parry':
        return ['parry', 'st'];
      case 'hurt':
        return [HURT[(e.hurtN || 0) & 3], 'st'];
      case 'stagger':
        return [(D && D.stag) || 'stagger', 'st'];
      case 'broken':
      case 'down':
        return [(D && D.knee) || 'kneel', 'st'];
      case 'knock':
        return ['knock', 'st'];
      case 'air':
        return ['juggle', 'st'];
      case 'getup':
        return ['getup', 'st'];
      case 'land':
        return ['land', 'st'];
    }
    if ((zk === 'reef' && e.look) || (e.kind === 'player' && e.z <= 0 && zk && typeAt(R.z, e.x, e.y) === T.DEEP)) return ['swim', 'mv'];
    if (e.z > 1) return e.vz > 0 ? ['jump', 'rise'] : ['fall', 'st'];
    if (e.act && ANIM[e.act]) return [e.act, 'act'];
    return ['', ''];
  }
  const BLEND = { atk: 0.05, st: 0.06, cine: 0.12, plunge: 0.05, rise: 0.03, act: 0.22, mv: 0.16, '': 0.13 };
  /** Work out the pose for this moment. `now` is game time. */
  function pose(e, now) {
    const an = state(e),
      L = e.look,
      dt = an.t < 0 ? 0.016 : clamp(now - an.t, 0, 0.25),
      sty = (an.sty = styleOf(L));
    if (!an.G || an.id !== lookId(L)) {
      an.G = bearing(L);
      an.id = lookId(L);
    }
    an.t = now;
    // how fast and which way the feet are really going
    let dx = e.x - an.x,
      dy = e.y - an.y;
    if (Math.abs(dx) + Math.abs(dy) > 60) dx = dy = 0;
    const dz = e.z - an.z,
      d = Math.hypot(dx, dy * 1.3),
      v = dt > 0.001 ? d / dt : an.v,
      walking = R.t - (e.mvA || -9) < 0.09 || e.walk;
    an.x = e.x;
    an.y = e.y;
    an.z = e.z;
    an.v += (v - an.v) * Math.min(1, dt * 22);
    an.dt = dt;
    an.dx = dx;
    an.dy = dy;
    const [name, how] = doing(e, an, sty);
    // facing
    let want = an.th,
      rate = 12;
    if (e.th !== undefined) want = e.th;
    else if (how === 'atk' || e.st === 'charging' || e.st === 'leaping' || e.st === 'guard' || e.st === 'parry' || e.st === 'plunge') {
      want = ground(Math.cos(e.aim), Math.sin(e.aim));
      rate = 34;
    } else if (e.st === 'dodge') {
      if (d > 0.4) want = ground(dx, dy) + (e.slip ? Math.PI : 0);
      rate = 60;
    } else if (e.st === 'knock' || e.st === 'air') {
      if (Math.abs(e.vx) > 12) want = e.vx > 0 ? Math.PI : 0;
      rate = 30;
    } else if (e.st === 'hurt' || e.st === 'stagger' || e.dead || e.st === 'getup') want = an.th;
    else {
      const foe = e.kind !== 'player' && (e.alert || e.kind === 'boss') && !e.peace && (e.tgt || (e.kind === 'boss' ? R.p : null));
      if (foe && !foe.dead && !e.pose) want = R.t - (e.glide || -9) < 0.1 && v > 50 ? ground(dx, dy) : ground(foe.x - e.x, foe.y - e.y);
      else if (walking && v > 8) {
        want = ground(dx, dy);
        rate = e.kind === 'player' ? 16 : 9;
      } else if (e.kind === 'npc' || e.pose || e.kind === 'boss') want = e.f < 0 ? Math.PI - 0.72 : 0.72;
      else if (Math.cos(an.th) * e.f < -0.2) want = e.f < 0 ? Math.PI - 0.4 : 0.4;
      else if (an.rdy < 0.1 && Math.abs(Math.sin(an.th)) < 0.5) {
        // at ease: turn a little toward the viewer, so there is a face to see
        want = Math.cos(an.th) < 0 ? Math.PI - 0.62 : 0.62;
        rate = 2.4;
      }
    }
    let q = want - an.th;
    q -= Math.PI * 2 * Math.round(q / (Math.PI * 2));
    an.th += clamp(q, -rate * dt, rate * dt);
    const cs = Math.cos(an.th);
    if (cs * an.mir < -0.12) {
      an.mir = -an.mir;
      // the other hand holds the weapon now, so mirror what we are blending from
      an.g[0] *= 1;
    }
    // on guard or at ease
    const hot = onGuard(e);
    an.rdy = clamp(an.rdy + (hot ? 7 : -3.2) * dt, 0, 1);
    an.o.stow = an.rdy < 0.5 && !e.pose && !e.holdW;
    const rel = RELAX[e.idle || L.stance] || REST,
      base = STANCE[sty];
    lerpP(tp, rel, base, an.rdy);
    // what the body is doing
    const key = name + how + (how === 'atk' || how === 'cine' ? e.mvN || 0 : '');
    if (key !== an.key) {
      an.from.set(an.p);
      an.from[31] = wrap(an.from[31]);
      an.from[32] = wrap(an.from[32]);
      an.from[33] = wrap(an.from[33]);
      an.bd = an.key === '' && name === '' ? 0.001 : (BLEND[how] || 0.1) * (e.kind === 'player' ? 0.85 : 1);
      if (name === 'hurt' || name === 'hurt2' || name === 'hurt3' || name === 'roll' || name === 'knock') an.bd = 0.035;
      an.bl = an.t0 === 0 && an.key === '' ? 0 : an.bd;
      an.key = key;
      an.t0 = now - (e.skip || 0); // skip: begin a scripted pose part of the way in
      e.skip = 0;
    }
    const since = now - an.t0;
    an.o.crack = 0;
    an.phase = -1;
    if (!name || how === 'act') {
      // standing, walking, running
      const m = walking && v > 6 ? 1 : 0;
      an.mv = clamp(an.mv + (m ? 9 : -7) * dt, 0, 1);
      if (d > 0.01) {
        let w = ground(dx, dy) - an.th;
        w -= Math.PI * 2 * Math.round(w / (Math.PI * 2));
        let k = (w - an.way) * 1;
        k -= Math.PI * 2 * Math.round(k / (Math.PI * 2));
        an.way += k * Math.min(1, dt * 14);
      }
      const vv = Math.max(24, an.v / (L.scale || 1)),
        f0 = Math.floor(an.ph * 2);
      an.ph += d / (L.scale || 1) / strideLen(vv) / an.G.len;
      if (m && Math.floor(an.ph * 2) !== f0 && e.z <= 0) {
        if (vv > 84 || e.kind === 'player') VFX.footfall(e, vv > 130);
        if (e.D && e.D.foot && !R.cine) e.D.foot(e);
      }
      an.ph -= Math.floor(an.ph);
      if (an.rdy > 0.6) readyLoop(tp, sty, now, an.sway);
      else breathe(tp, now, 1, an.sway);
      if (how === 'act' && an.mv < 0.3) {
        const a = ANIM[name],
          u = a.loop ? (since / a.d + an.sway) % 1 : Math.min(1, since / a.d);
        readAnim(tp, name, 'r' + (e.idle || L.stance || ''), rel, u);
        breathe(tp, now, 0.5, an.sway);
      }
      if (an.mv > 0) {
        lerpP(ga, rel, base, an.rdy);
        gait(ga, an.ph, vv, an.way, an.rdy, an.G);
        const k = an.mv * an.mv * (3 - 2 * an.mv);
        lerpP(tp, tp, ga, k);
      }
    } else {
      an.mv = Math.max(0, an.mv - dt * 8);
      pick(e, an, name, how, sty, base, rel, now, since);
    }
    // ease out of whatever came before
    if (an.bl > 0) {
      an.bl -= dt;
      if (an.bl > 0) {
        const u = 1 - an.bl / an.bd;
        lerpP(an.p, an.from, tp, u * (2 - u));
        an.p[36] = tp[36];
      } else an.p.set(tp);
    } else an.p.set(tp);
    // something heavy held to the chest: arms round it, leaning away from the weight
    if (e.carry && !e.pose) {
      if (!an.car) an.car = pose3(REST, { t: [-9, 0, 0], h: [0, 2], R: [20, -6, 0.62], L: [-20, -6, 0.62] });
      for (let i = 4; i < 17; i++) an.p[i] = i === 6 ? an.p[i] * 0.4 : an.car[i];
    }
    // struck, but not stopped: the body still gives
    if (e.jar > 0.02) {
      const k = e.jar;
      an.p[4] -= 15 * k;
      an.p[6] += 22 * k * (e.jarS || 1);
      an.p[7] += 26 * k * (e.jarS || 1);
      an.p[8] -= 12 * k;
      an.p[0] -= 1.6 * k;
    }
    // cloth and hair lag behind the body
    const lag = 0.052,
      sp = Math.hypot(an.v),
      wv = Math.sin(now * (6 + sp * 0.05) + an.sway) * (0.35 + sp * 0.008),
      ix = dt > 0.001 ? clamp((-dx / dt) * lag, -8, 8) : 0,
      iy = dt > 0.001 ? clamp((-dy / dt) * lag * 1.4, -8, 8) : 0,
      iz = dt > 0.001 ? clamp((-dz / dt) * 0.022, -3, 6) : 0,
      s_ = Math.min(1, dt * 13);
    an.g[0] += (ix + wv * (Math.abs(cs) > 0.5 ? 1 : 0.4) + (R.wind || 0) - an.g[0]) * s_;
    an.g[1] += (iy + wv * 0.4 - an.g[1]) * s_;
    an.g[2] += (iz - an.g[2]) * s_;
    an.o.g = an.g;
    an.o.tm = now;
    an.o.ex = an.p[36] || (e.ex | 0);
    an.o.flap = e.z > 1 || e.st === 'charging' ? 16 : 0;
    an.o.flying = e.z > 1;
    an.o.empty = name === 'swim';
    return an;
  }
  /** Poses for everything that is not walking about. */
  function pick(e, an, name, how, sty, base, rel, now, since) {
    if (name === 'guard') {
      tp.set((e.autoParry && e.D && e.D.turn && (e.D.turnP || (e.D.turnP = over(sty, e.D.turn)))) || guardOf(sty));
      const s = Math.sin(now * 5 + an.sway);
      tp[2] += s * 0.15;
      // behind a guard the feet still walk
      const m = an.v > 5 && R.t - (e.mvA || -9) < 0.09 ? 1 : 0;
      an.gw = clamp((an.gw || 0) + (m ? 9 : -9) * (an.dt || 0.016), 0, 1);
      if (an.gw > 0) {
        let w = ground(an.dx, an.dy) - an.th;
        w -= Math.PI * 2 * Math.round(w / (Math.PI * 2));
        if (m) an.way = w;
        an.ph += Math.hypot(an.dx, an.dy * 1.3) / (e.look.scale || 1) / strideLen(Math.max(24, an.v));
        an.ph -= Math.floor(an.ph);
        ga.set(tp);
        gait(ga, an.ph, Math.max(24, an.v), an.way, 1, an.G);
        for (let i = 23; i < 31; i++) tp[i] = lerp(tp[i], ga[i], an.gw);
        tp[2] = lerp(tp[2], Math.min(tp[2], ga[2]), an.gw * 0.6);
      }
      return;
    }
    if (name === 'charge') {
      gait(tp, ((now * 3.4) / an.G.len + an.sway) % 1, 170, 0, 1, an.G);
      tp[4] += 14;
      POSE(tp, (e.D && e.D.runp) || (sty === 'fists' || sty === 'none' ? { R: [20, -30, 0.5], L: [-20, -20, 0.4], ex: 1 } : { W: [0, 0], R: [40, -20, 0.8], ex: 1 }));
      return;
    }
    if (/^idle/.test(name)) {
      tp.set(RELAX[name] || rel);
      breathe(tp, now, 1, an.sway);
      return;
    }
    if (name === 'walk' || name === 'run' || name === 'sprint') {
      const v = name === 'walk' ? 60 : name === 'run' ? 100 : 150;
      tp.set(rel);
      gait(tp, (since * v) / strideLen(v), v, 0, 0, an.G);
      return;
    }
    const nm = animName(name, sty),
      a = ANIM[nm];
    if (!a) return;
    if (a.hit) {
      let ph;
      if (how === 'atk') {
        const t = e.fired ? Math.max(e.t, e.wd) : Math.min(e.t, e.wd - 0.001);
        // a charged blow trembles at the top of the swing
        if (e.chg > 0 && !e.fired) ph = 1 + Math.sin(now * 46) * 0.02 * Math.min(1, e.chg * 2);
        else ph = strikePhase(t, e.wd, Math.max(0.1, e.rc), e.hold || 0, a.cyc && e.mv.mt ? (e.mv.mt[1] * a.cyc) / (e.hs || 1) : 0);
      } else if (how === 'plunge') ph = 1 + Math.min(0.55, since * 3);
      else ph = strikePhase(since, 0.2, 0.42);
      readAnim(tp, nm, sty, base, ph);
      an.phase = ph;
      an.nm = nm;
      an.o.crack = ph > 1.5 && ph < 3 ? 1 - Math.abs(ph - 2.2) / 0.9 : 0;
      return;
    }
    let u;
    if (how === 'rise') u = clamp(1 - e.vz / 205, 0, 1);
    else if (how === 'mv') u = ((an.ph += Math.max(0.006, an.v * 0.00026)) % 1 + 1) % 1;
    else if (name === 'leap' && e.lp) u = clamp(e.t / e.lp.d, 0, 1);
    else if (name === 'knock') u = Math.min(1, e.t / 0.4);
    else {
      const t = how === 'st' ? e.t : since;
      u = a.loop ? (t / a.d) % 1 : Math.min(1, t / (name === 'roll' ? e.dgT || a.d : a.d));
    }
    readAnim(tp, nm, (how === 'cine' || how === 'act' ? 'r' + (e.idle || e.look.stance || '') : '') + sty, how === 'cine' || how === 'act' ? rel : base, u);
  }

  /* ---------- sprites for the world ---------- */
  let frame = 0,
    spent = 0;
  const worn = new Set();
  /** Call once per drawn frame: gives back the canvases of anything that has not been seen for a while. */
  function tick() {
    frame++;
    spent = 0;
    if (frame % 40) return;
    for (const e of worn)
      if (frame - e.an.seen > 80 || e.gone) {
        drop(e.an.slot);
        e.an.slot = mkSlot();
        if (e.an.gh) for (const q of e.an.gh) drop(q.s);
        e.an.gh = null;
        worn.delete(e);
      }
  }
  /** The sprite of a person as they are now. Busy bodies are redrawn every frame, idle ones less often. */
  function sprite(e, fl = 0) {
    const an = state(e),
      now = e.clock !== undefined ? e.clock : R.t,
      s = an.slot,
      busy = e.kind === 'player' || e.kind === 'boss' || e.st !== 'idle' || e.pose,
      moving = an.mv > 0 || R.t - (e.mvA || -9) < 0.09;
    wear(e);
    if (s.w && fl === an.fl) {
      if (now === an.t) return s;
      const gap = busy ? 0 : moving ? 0.03 : 0.085;
      if (now - an.t < gap || (!busy && spent > 5 && now - an.t < 0.2)) return s;
    }
    const t = performance.now();
    pose(e, now);
    an.fl = fl;
    begin(2, 176, 236);
    FIG.draw(e.look, an.p, an.th, an.mir, an.o);
    bake(s, fl);
    spent += performance.now() - t;
    return s;
  }
  /** Mark a sprite as in use this frame. */
  function wear(e) {
    e.an.seen = frame;
    worn.add(e);
  }
  /** Where something on the body is, in world units from the feet. Call after `solveNow`. */
  function solveNow(e) {
    const an = state(e);
    solve(e.look, an.p, an.th, an.mir);
    return J;
  }
  /** A silhouette of the current sprite, for afterimages. */
  function ghost(e, colour) {
    const an = e.an;
    begin(2, 176, 236);
    FIG.draw(e.look, an.p, an.th, an.mir, an.o);
    return bake(mkSlot(), 0, RIG.abgr(rgb(colour)));
  }

  /* ---------- still pictures ---------- */
  const st = { g: [0, 0, 0], tm: 0, stow: true, ex: 0, crack: 0, flap: 0 },
    sp_ = new Float32Array(PL);
  /** Draw a look in a named pose at any size. o: k pixels per unit, th facing, t time, ex face, armed, ph walk phase, v speed, wind. */
  function still(slot, L, name, o = {}) {
    const sty = styleOf(L),
      rel = RELAX[L.stance] || RELAX['idle_' + L.sta] || REST,
      t = o.t || 0,
      nm = animName(name, sty),
      a = ANIM[nm];
    if (name === 'ready') {
      sp_.set(STANCE[sty]);
      readyLoop(sp_, sty, t, 0);
    } else if (name === 'guard') sp_.set(guardOf(sty));
    else if (name === 'walk' || name === 'run' || name === 'sprint') {
      const v = name === 'walk' ? 60 : name === 'run' ? 100 : 150;
      sp_.set(o.armed ? STANCE[sty] : rel);
      gait(sp_, (t * v) / strideLen(v), v, 0, o.armed ? 1 : 0, bearing(L));
    } else if (/^idle/.test(name) || !a) {
      sp_.set(RELAX[name] || rel);
      breathe(sp_, t, 1, 0);
    } else if (a.hit) readAnim(sp_, nm, sty, STANCE[sty], o.phase !== undefined ? o.phase : strikePhase(t, 0.24, 0.42));
    else readAnim(sp_, nm, 'r' + (L.stance || '') + sty, rel, a.loop ? (t / a.d) % 1 : Math.min(1, t / a.d));
    if (o.mod) POSE(sp_, o.mod);
    const w = o.wind || 0;
    st.g[0] = w * -1 + Math.sin(t * 2.4) * 0.4;
    st.g[1] = Math.sin(t * 1.7) * 0.2;
    st.tm = t;
    st.stow = !o.armed && !(a && a.hit);
    st.empty = nm === 'swim';
    st.ex = o.ex !== undefined ? o.ex : sp_[36];
    begin(o.k || 2, o.ox || 176, o.oy || 236);
    const th = o.th === undefined ? 0.5 : o.th;
    FIG.draw(L, sp_, th, Math.cos(th) < 0 ? -1 : 1, st);
    return bake(slot || mkSlot(), o.fl || 0);
  }
  return {
    mkSlot,
    drop,
    bake,
    put,
    sprite,
    pose,
    state,
    solveNow,
    wear,
    ghost,
    still,
    tick,
    GUARD,
    ground,
    get made() {
      return made;
    },
    get worn() {
      return worn.size;
    },
  };
})();
