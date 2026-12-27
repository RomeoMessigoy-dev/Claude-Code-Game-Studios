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
  /** One hand to the ribs, for whoever limps. */
  const LIMP = pose3(REST, { L: [46, -36, 0.44] }).slice(13, 17);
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
  /** Things on the ground plane are seen from above: a step down the screen covers more ground than it looks. */
  const ground = (x, y) => Math.atan2(y * 1.35, x);
  function state(e) {
    return (
      e.an ||
      (e.an = {
        p: new Float32Array(PL), // the pose being shown
        q: new Float32Array(PL), // and the one before it: together they say how fast every part moves
        qd: 0.016,
        key: '',
        t0: 0,
        sw: 0, // seconds to ease into a pose that has just begun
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
    if (e.st !== 'idle' && e.st !== 'land' && e.st !== 'dodge' && e.st !== 'tumble' && e.st !== 'slide') return true;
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
      case 'art':
        return e.art && e.art.n ? [e.art.n, 'art'] : ['', ''];
      case 'leaping':
        return ['leap', 'st'];
      case 'charging':
        return [e.mv.rn || (e.mv.an === 'swim' ? 'swim' : 'charge'), 'st'];
      case 'plunge':
        return ['plunge', 'plunge'];
      case 'dodge':
        if (e.slip === 2) return [Math.sin(ground(e.vx, e.vy) - an.th) * an.mir > 0 ? 'stepR' : 'stepL', 'st'];
        return [e.slip ? (D && D.hop) || (e.kind === 'player' && LIGHT.has(sty) ? 'bflip' : 'slip') : 'roll', 'st'];
      case 'tumble':
        return ['roll', 'st'];
      case 'climb':
        return ['climb', 'climb'];
      case 'perch':
        return e.act && ANIM[e.act] ? [e.act, 'act'] : ['', ''];
      case 'slide':
        return ['slide', 'st'];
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
        return [e.lnd > 1 ? 'landh' : e.lnd ? 'landm' : 'land', 'st'];
    }
    if (e.kind === 'player') {
      const go = R.t - (e.mvA || -9) < 0.12;
      if (zk === 'reef') return go ? ['frog', 'mv'] : ['hang', 'act'];
      if (e.z <= 0 && zk && typeAt(R.z, e.x, e.y) === T.DEEP) return e.under ? ['frog', 'mv'] : go ? ['swim', 'mv'] : ['float', 'float'];
      if (e.z > 1) {
        if (e.flip && R.t - e.flipT < ANIM[e.flip].d) return [e.flip, 'flip'];
        if (e.leg && !e.flip) return e.vz > -20 ? ['jump' + e.leg, 'rise'] : ['fall' + e.leg, 'over'];
      }
      if (e.skT > R.t) return ['skid', 'over'];
      if (e.pvT > R.t) return ['pivot', 'over'];
    } else if (zk === 'reef' && e.look) return ['swim', 'mv'];
    if (e.z > 1) return e.vz > 0 ? ['jump', 'rise'] : ['fall', 'st'];
    if (e.act && ANIM[e.act]) return [e.act, 'act'];
    return ['', ''];
  }
  /** Poses that need both hands, or have no use for a weapon. */
  const WET = new Set(['swim', 'float', 'frog', 'hang', 'climb']);
  /** Styles quick enough to spring backward over their own hands. */
  const LIGHT = new Set(['blade', 'fists', 'gun', 'none']);
  /** Seconds to come to rest in a new pose. Blows, hurts and falls come fast; everything else takes its time. */
  const EASE = { atk: 0.14, art: 0.1, st: 0.15, cine: 0.3, plunge: 0.1, rise: 0.09, act: 0.42, mv: 0.3, '': 0.26 },
    EASE_OF = { hurt: 0.07, hurt2: 0.07, hurt3: 0.07, knock: 0.08, juggle: 0.12, block: 0.07, parry: 0.08, roll: 0.09, guard: 0.13, land: 0.1, stagger: 0.24, getup: 0.12, fall: 0.2, slide: 0.12, landm: 0.08, landh: 0.07, stepR: 0.1, stepL: 0.1, bflip: 0.1, slip: 0.1, skid: 0.14, pivot: 0.12, flip: 0.09, flipb: 0.09, twirl: 0.1, fallR: 0.18, fallL: 0.18, jumpR: 0.1, jumpL: 0.1 };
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
    else if (e.st === 'climb') {
      want = -Math.PI / 2;
      rate = 16;
    } else if (e.st === 'perch') {
      want = ground(Math.cos(e.aim), Math.sin(e.aim));
      rate = 7;
    }
    else if (how === 'atk' || how === 'art' || e.st === 'charging' || e.st === 'leaping' || e.st === 'guard' || e.st === 'parry' || e.st === 'plunge') {
      want = ground(Math.cos(e.aim), Math.sin(e.aim));
      rate = 34;
    } else if (e.st === 'dodge' || e.st === 'tumble' || e.st === 'slide') {
      if (e.st === 'dodge' && e.slip === 2 && e.lock) want = ground(e.lock.x - e.x, e.lock.y - e.y);
      else if (d > 0.4) want = ground(dx, dy) + (e.st === 'dodge' && e.slip ? Math.PI : 0);
      rate = e.slip === 2 ? 16 : 60;
    } else if (e.st === 'knock' || e.st === 'air') {
      if (Math.abs(e.vx) > 12) want = e.vx > 0 ? Math.PI : 0;
      rate = 30;
    } else if (e.st === 'hurt' || e.st === 'stagger' || e.dead || e.st === 'getup') want = an.th;
    else {
      const foe = e.kind !== 'player' && (e.alert || e.kind === 'boss') && !e.peace && (e.tgt || (e.kind === 'boss' ? R.p : null));
      if (foe && !foe.dead && !e.pose) want = R.t - (e.glide || -9) < 0.1 && v > 50 ? ground(dx, dy) : ground(foe.x - e.x, foe.y - e.y);
      else if (e.square && e.lock && !e.pose) {
        want = ground(e.lock.x - e.x, e.lock.y - e.y);
        rate = 15;
      } else if (walking && v > 8) {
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
    // turning right round goes past the viewer, so there is a face to see on the way
    if (Math.abs(q) > 2.7) q = Math.abs(q) * (Math.cos(an.th) >= 0 ? 1 : -1);
    const turn = clamp(q, -rate * dt, rate * dt);
    an.th += turn;
    q -= turn;
    const cs = Math.cos(an.th);
    if (cs * an.mir < -0.12) {
      // the other hand holds the weapon now: the same body, described from the other side
      an.mir = -an.mir;
      MOTION.mirror(an.p, sty === 'twin');
      MOTION.mirror(an.q, sty === 'twin');
      an.ph += 0.5;
      an.way = -an.way;
      an.hd = -(an.hd || 0);
      an.sw = Math.max(an.sw, 0.2);
    }
    // on guard or at ease
    const hot = onGuard(e);
    an.rdy = clamp(an.rdy + (hot ? 7 : -3.2) * dt, 0, 1);
    an.o.stow = an.rdy < 0.5 && !e.pose && !e.holdW;
    const rel = RELAX[e.idle || L.stance] || REST,
      base = STANCE[sty];
    lerpP(tp, rel, base, an.rdy);
    // what the body is doing
    const key = name + how + (how === 'atk' || how === 'cine' || how === 'art' ? e.mvN || 0 : '');
    if (key !== an.key) {
      let T = EASE_OF[name] || EASE[how] || 0.15;
      if (how === 'atk') T = clamp(e.wd * 0.85, 0.07, 0.24);
      else if (how === 'art') T = clamp((e.art.pw || 0.18) * 0.85, 0.05, 0.22);
      an.sw = an.t0 === 0 && an.key === '' ? 0 : T;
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
        let w = (ground(dx, dy) - an.th) * an.mir;
        w -= Math.PI * 2 * Math.round(w / (Math.PI * 2));
        let k = w - an.way;
        k -= Math.PI * 2 * Math.round(k / (Math.PI * 2));
        an.way += k * Math.min(1, dt * 14);
      }
      const vv = Math.max(24, an.v / (L.scale || 1)),
        f0 = Math.floor(an.ph * 2);
      an.ph += d / (L.scale || 1) / strideWay(vv, an.way) / an.G.len;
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
        const G = e.D ? an.G : MOTION.paced(an, sty);
        lerpP(ga, rel, base, an.rdy);
        gait(ga, an.ph, vv, an.way, an.rdy, G);
        if (!e.D) MOTION.runArms(an, ga, rel, sty, vv, (e.square && e.lock) || (e.kind !== 'player' && e.alert && e.tgt) ? 0 : 1, dt, G);
        if (e.limp) {
          // off the bad leg as soon as it touches, and a hand on whatever hurts
          const q = Math.max(0, Math.cos((an.ph - 0.18) * TAU));
          ga[2] -= 0.5 + 1.9 * q;
          ga[4] += 13;
          ga[5] += 11 * q;
          ga[8] += 12;
          ga[25] *= 0.45;
          for (let i = 0; i < 4; i++) ga[13 + i] = LIMP[i];
        }
        const k = an.mv * an.mv * (3 - 2 * an.mv);
        lerpP(tp, tp, ga, k);
      }
      // turning on the spot takes little steps
      an.tn = (an.tn || 0) + ((an.mv < 0.2 && Math.abs(turn) > rate * dt * 0.5 && Math.abs(q) > 0.25 ? 1 : 0) - (an.tn || 0)) * Math.min(1, dt * 14);
      if (an.tn > 0.05) {
        const s = Math.sin(now * 21) * an.tn;
        tp[25] += Math.max(0, s) * 2.1;
        tp[26] += Math.max(0, s) * 26;
        tp[29] += Math.max(0, -s) * 2.1;
        tp[30] += Math.max(0, -s) * 26;
        tp[2] -= 0.5 * an.tn;
      }
    } else {
      an.mv = Math.max(0, an.mv - dt * 8);
      pick(e, an, name, how, sty, base, rel, now, since);
    }
    // something heavy held to the chest: arms round it, leaning away from the weight
    if (e.carry && !e.pose) {
      if (!an.car) an.car = pose3(REST, { t: [-9, 0, 0], h: [0, 2], R: [20, -6, 0.62], L: [-20, -6, 0.62] });
      for (let i = 4; i < 17; i++) tp[i] = i === 6 ? tp[i] * 0.4 : an.car[i];
    }
    if (!!e.carry !== !!an.cw) {
      an.cw = !!e.carry;
      an.sw = Math.max(an.sw, 0.3);
    }
    const loose = !name || how === 'act';
    MOTION.lean(an, tp, dt, loose ? 1 : name === 'guard' ? 0.7 : how === 'mv' ? 0.4 : 0, (e.kind === 'player' ? 1 : 0.8) / (L.scale || 1));
    MOTION.gaze(an, e, tp, dt, q, loose || name === 'guard' ? 1 : 0);
    // struck, but not stopped: the body still gives
    if (e.jar > 0.02) {
      const k = e.jar;
      tp[4] -= 15 * k;
      tp[6] += 22 * k * (e.jarS || 1);
      tp[7] += 26 * k * (e.jarS || 1);
      tp[8] -= 12 * k;
      tp[0] -= 1.6 * k;
    }
    // ease out of whatever came before, at the speed it was going
    if (an.sw > 0) {
      MOTION.carry(an, tp, an.sw);
      an.sw = 0;
    }
    MOTION.settle(an, tp, dt);
    // cloth and hair lag behind the body
    const lag = 0.052,
      sp = Math.hypot(an.v),
      wv = Math.sin(now * (6 + sp * 0.05) + an.sway) * (0.35 + sp * 0.008),
      ix = dt > 0.001 ? clamp((-dx / dt) * lag, -8, 8) : 0,
      iy = dt > 0.001 ? clamp((-dy / dt) * lag * 1.4, -8, 8) : 0,
      iz = dt > 0.001 ? clamp((-dz / dt) * 0.022, -3, 6) : 0;
    MOTION.swing(an, ix + wv * (Math.abs(cs) > 0.5 ? 1 : 0.4) + (R.wind || 0), iy + wv * 0.4, iz, dt);
    an.o.g = an.g;
    an.o.tm = now;
    an.o.ex = an.p[36] || (e.ex | 0);
    an.o.flap = e.z > 1 || e.st === 'charging' ? 16 : 0;
    an.o.flying = e.z > 1;
    an.o.empty = WET.has(name) || !!(e.art && e.art.bare === 1) || !!e.bareW; // bareW: it has just been thrown
    if (e.art && e.art.bare === 2) an.o.stow = true; // both hands are needed for something else
    an.o.lone = !!e.plate && R.haz.includes(e.plate); // the shield has been thrown and is not back yet
    an.o.cast = !!e.cast && R.haz.includes(e.cast); // the chain has run out into the world: it is drawn out there
    return an;
  }
  /** Whatever the arms are doing, the feet still walk. `sp` is how far the body is turned on its own axis. */
  function treading(e, an, sp) {
    const m = an.v > 5 && R.t - (e.mvA || -9) < 0.09 ? 1 : 0;
    an.gw = clamp((an.gw || 0) + (m ? 9 : -9) * (an.dt || 0.016), 0, 1);
    if (!(an.gw > 0)) return;
    let w = (ground(an.dx, an.dy) - an.th) * an.mir - sp;
    w -= Math.PI * 2 * Math.round(w / (Math.PI * 2));
    if (m) an.way = w;
    an.ph += Math.hypot(an.dx, an.dy * 1.3) / (e.look.scale || 1) / strideWay(Math.max(24, an.v), an.way);
    an.ph -= Math.floor(an.ph);
    ga.set(tp);
    gait(ga, an.ph, Math.max(24, an.v), an.way, 1, an.G);
    for (let i = 23; i < 31; i++) tp[i] = lerp(tp[i], ga[i], an.gw);
    tp[2] = lerp(tp[2], Math.min(tp[2], ga[2]), an.gw * 0.6);
  }
  /** Poses for everything that is not walking about. */
  function pick(e, an, name, how, sty, base, rel, now, since) {
    if (name === 'guard') {
      tp.set((e.autoParry && e.D && e.D.turn && (e.D.turnP || (e.D.turnP = over(sty, e.D.turn)))) || guardOf(sty));
      const s = Math.sin(now * 5 + an.sway);
      tp[2] += s * 0.15;
      treading(e, an, 0);
      return;
    }
    if (name === 'charge') {
      gait(tp, ((now * 3.4) / an.G.len + an.sway) % 1, 170, 0, 1, an.G);
      tp[4] += 14;
      POSE(tp, (e.D && e.D.runp) || (sty === 'fists' || sty === 'kicks' || sty === 'none' ? { R: [20, -30, 0.5], L: [-20, -20, 0.4], ex: 1 } : { W: [0, 0], R: [40, -20, 0.8], ex: 1 }));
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
        // a charged blow trembles at the top of the swing for as long as it is held back, and then comes down like any other
        if (e.chg > 0 && !e.fired && (e.hld || a.held)) ph = a.held ? 1 : 1 + Math.sin(now * 46) * 0.02 * Math.min(1, e.chg * 2);
        else {
          ph = strikePhase(t, e.wd, Math.max(0.1, e.rc), e.hold || 0, a.cyc && e.mv.mt ? (e.mv.mt[1] * a.cyc * gapOf(e)) / (e.hs || 1) : 0);
          // danced rather than swung: the steps on the way to it are evenly spaced
          if (a.lin && ph < 1) ph = Math.min(1, t / (e.wd - Math.min(0.085, e.wd * 0.46)));
        }
      } else if (how === 'art') ph = strikePhase(e.art.at, e.art.pw || 0.1, Math.max(0.1, e.art.pr), e.art.ph, e.art.pl);
      else if (how === 'plunge') ph = 1 + (e.plg === 2 ? Math.min(0.96, 0.3 + (since - 0.08) * 9) : Math.min(0.55, since * 3)); // through somebody, or saved for the ground
      else ph = strikePhase(since, 0.2, 0.42);
      readAnim(tp, nm, sty, base, ph);
      if (a.held && how === 'atk' && e.chg > 0 && !e.fired) {
        // what the arms do while a heavy blow is held back, and from there to where it lands (the last number: 0 to 1)
        if (!an.hw) an.sw = Math.max(an.sw, 0.14);
        an.hw = 1;
        a.held(tp, now, e.chg, clamp((e.t / e.wd - 0.62) / 0.38, 0, 1));
      } else an.hw = 0;
      if (a.live) a.live(tp, e, an); // the parts of it that depend on what is going on
      if (a.gait) treading(e, an, (tp[31] * Math.PI) / 180);
      an.phase = ph;
      an.nm = nm;
      an.o.crack = ph > 1.5 && ph < 3 ? 1 - Math.abs(ph - 2.2) / 0.9 : 0;
      return;
    }
    let u;
    if (how === 'art') u = a.loop ? (e.art.at / a.d) % 1 : Math.min(1, e.art.at / (e.art.pw || a.d));
    else if (how === 'rise') u = clamp((205 - e.vz) / (e.leg ? 225 : 205), 0, 1);
    else if (how === 'flip') u = Math.min(1, (now - e.flipT) / a.d);
    else if (how === 'climb') u = (((e.z / 15) % 1) + 1) % 1;
    else if (how === 'mv') u = ((an.ph += Math.max(0.006, an.v * 0.00026)) % 1 + 1) % 1;
    else if (name === 'leap' && e.lp) u = clamp(e.t / e.lp.d, 0, 1);
    else if (name === 'knock') u = Math.min(1, e.t / 0.4);
    else {
      const t = how === 'st' ? e.t : since;
      u = a.loop ? (e.lu !== undefined ? ((e.lu % 1) + 1) % 1 : (t / a.d) % 1) : Math.min(1, t / (e.kind === 'player' && (e.st === 'dodge' || e.st === 'tumble') ? e.dgT || a.d : name === 'roll' ? e.dgT || a.d : name === 'slide' ? e.slT || MOVE.slideT : a.d));
    }
    readAnim(tp, nm, (how === 'cine' || how === 'act' ? 'r' + (e.idle || e.look.stance || '') : '') + sty, how === 'cine' || how === 'act' ? rel : base, u);
    if (a.live) a.live(tp, e, an);
    if (a.stow && u > a.stow) an.o.stow = true; // put away in the course of it
    if (a.gait) treading(e, an, (tp[31] * Math.PI) / 180);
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
      busy = e.kind === 'player' || e.kind === 'boss' || e.st !== 'idle' || (e.pose && !e.lazy), // lazy: far at the back, and there are many of them
      moving = an.mv > 0 || R.t - (e.mvA || -9) < 0.09;
    wear(e);
    if (s.w && fl === an.fl) {
      if (now === an.t) return s;
      const gap = busy ? 0 : e.lazy || (moving ? 0.03 : 0.085);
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
  /** Somebody who has not been drawn yet has no pose; anything that copies a body asks here first. */
  function body(e) {
    if (state(e).t < 0) pose(e, e.clock !== undefined ? e.clock : R.t);
    return e.an;
  }
  /** A silhouette of the current sprite, for afterimages. */
  function ghost(e, colour) {
    const an = body(e);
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
    st.stow = (!o.armed && !(a && a.hit)) || !!(a && a.stow && t / a.d > a.stow);
    st.empty = WET.has(nm);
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
    body,
    ghost,
    still,
    tick,
    GUARD,
    LIGHT,
    ground,
    get made() {
      return made;
    },
    get worn() {
      return worn.size;
    },
  };
})();
