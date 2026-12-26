/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake feats: what the four teachers want done before they teach anything. Somebody stands at a knife board and is missed,
   a pot of soup is held against all comers, seven letters are posted at a run, and a boat comes out of the ice.
   R.feat is the one going on. Each is a script (a generator that yields seconds, or nothing for "the next frame") and a few hooks. */
'use strict';

const FEAT = (() => {
  const { F, dim, glow, shape, wire } = ARCH,
    { th, oval } = THING._;
  const KIND = {};

  /* ---------- the frame they all hang in ---------- */
  /** Start one. `o` is added to its state: who is in it and where, win(S) when it is done, lose(S) when it is given up. */
  function begin(k, o) {
    const K = KIND[k];
    R.ents = R.ents.filter(c => c.kind !== 'crew');
    const S = (R.feat = Object.assign({ k, K, z: R.z, t: 0, dt: 0, real: 0, wait: 0, got: 0, ease: 0, cue: '', own: [], rng: RNG((G.seed ^ strHash(k)) + dayOf()) }, o));
    In.clear();
    // nobody is hit while they stand still for somebody else’s knives
    if (K.safe) R.p.peace = true;
    if (K.quiet) Snd.music(null, 0);
    if (K.start) K.start(S);
    S.g = K.run(S);
    UI.hud(1);
    return S;
  }
  /** Over, one way or the other. Whatever was only there for it goes, and the captain has their feet back. */
  function end(ok) {
    const S = R.feat,
      p = R.p;
    if (!S) return;
    R.feat = null;
    R.focus = null;
    if (S.K.safe) p.peace = false;
    if (S.K.stop) S.K.stop(S, ok);
    for (const q of S.own) if (!q.stay) q.gone = true;
    if (R.slowT > 0) {
      R.slow = 1;
      R.slowT = 0;
    }
    p.th = undefined;
    p.pose = p.act = null;
    if (!p.dead) p.st = 'idle';
    In.clear();
    if (!p.dead && !R.sail && R.z === S.z) placeCrew();
    PAD.sync();
    UI.hud(1);
    if (ok) S.win && S.win(S);
    else S.lose && !p.dead && R.z === S.z && S.lose(S);
  }
  function tick(dt) {
    const S = R.feat;
    if (R.z !== S.z || R.sail || R.raid || R.p.dead || (R.boss && !R.boss.peace)) return end(false);
    S.dt = dt;
    // real seconds, for the moments when the game's own clock is held back
    S.real = R.slowT > 0 && R.slow > 0 ? dt / R.slow : dt;
    S.t += dt;
    if (S.K.every) S.K.every(S, dt);
    S.wait -= dt;
    while (R.feat === S && S.wait <= 0) {
      const r = S.g.next();
      if (r.done) return void (R.feat === S && end(true));
      if (r.value === undefined) {
        S.wait = 0;
        break;
      }
      S.wait += r.value;
    }
  }
  /** Has the feat taken over the captain's hands and feet? Called instead of the ordinary controls when it says so. */
  function hold(p, dt, mvv) {
    const S = R.feat;
    if (!S.K.hold || !S.K.hold(S, p, dt, mvv)) return false;
    if (In.hit('use')) interact();
    return true;
  }
  const near = () => [{ label: R.feat.K.away || 'Step away', ic: 'back', f: () => end(false) }];
  const cue = () => (R.feat && R.feat.cue) || '';
  const track = () => R.feat.K.track(R.feat);
  const draw = (...a) => R.feat.K.draw && R.feat.K.draw(R.feat, ...a);

  /* ---------- the ring that says when ---------- */
  let ring = null;
  /** A ring closing on a point of the screen: `k` 1 far open, 0 shut. */
  function closing(show, sx, x, y, k, a = 1) {
    if (!ring) {
      ring = [mkCanvas(168, 168), mkCanvas(168, 168)];
      ring.forEach((c, i) => {
        const g = c.getContext('2d');
        for (const [w, s] of [[i ? 12 : 15, '#0a1822'], [i ? 6 : 8, i ? '#ffe08a' : '#f3e8cf']]) {
          g.lineWidth = w;
          g.strokeStyle = s;
          g.beginPath();
          g.arc(84, 84, 74, 0, TAU);
          g.stroke();
        }
      });
    }
    const z = (sx(1) - sx(0)) / 74;
    show(ring[1], x, y, z * 17, 0.9 * a);
    if (k > 0) show(ring[0], x, y, z * (17 + k * 40), (1 - k * 0.6) * a);
  }
  const word = (s, key) => (In.touch ? s : `${s} (${key})`);
  /** People who stop to watch: they walk in from the side, and go home when it is over. */
  function watcher(S, x, y) {
    const side = x < S.x ? -1 : 1,
      q = freeSpot(R.z, S.x + side * S.rng.r(150, 190), y + S.rng.r(-16, 16), 'dry'),
      e = mkEnt({ kind: 'npc', team: 'neutral', post: 1, brave: 1, n: '', look: ROOMS.someone(S.rng, R.isl), x: q.x, y: q.y, spd: 50 });
    e.go = { x, y };
    e.step = (e, dt) => {
      if (!e.go || dt <= 0) return;
      if (hypot(e.go.x - e.x, e.go.y - e.y) < 5 || (e.go.t = (e.go.t || 0) + dt) > 7) {
        e.go = null;
        e.f = -side;
        e.act = e.was0 = S.rng.pick(['arms', 'look', 'guard2', 'arms']);
      } else walkTo(e, e.go.x, e.go.y, 50, dt);
    };
    R.ents.push(e);
    return e;
  }
  /** Everybody watching has an opinion. */
  function crowd(S, L, loud) {
    const C = S.crowd.filter(e => !e.go && !e.gone);
    C.forEach(e => {
      if (!loud && rnd() < 0.5) return;
      e.act = 'cheer';
      later(rnd.r(1.1, 1.9), () => !e.gone && e.act === 'cheer' && (e.act = e.was0));
    });
    if (C.length && L) say(rnd.pick(C), rnd.pick(L), 1.8);
  }

  /* ================================================ standing at the knife board ================================================ */
  /** Half of the white outline: somebody with their hands on their hips. Across and up, from the feet of whoever stands there. */
  const SHE = [5.8, 0, 6.8, 8, 7.4, 13.4, 14.4, 18.6, 9.2, 25, 5.4, 26.8, 6.4, 31, 4.4, 35.6, 0, 37.6];
  /** Where the ones that miss end up, and nowhere else. */
  const ROUND = [[11, 29], [-11, 29], [0, 42], [17, 19.5], [-17, 19.5], [10.6, 8], [-10.6, 8], [8, 38], [-8, 38], [14, 25], [-14, 25], [12, 13.6], [-12, 13.6], [6.4, 41.6], [-6.4, 41.6]];
  const FEET = 4; // how far in front of the board the captain stands

  /** A throwing knife about its middle, pointing along `a`. */
  function knife(g, x, y, a, s = 1, tip = 1) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.scale(s, s);
    g.fillStyle = '#1b1024';
    g.beginPath();
    g.moveTo(-6.6, -1.7);
    g.lineTo(-1.2, -1.7);
    g.lineTo(-1, -2.4);
    g.lineTo(0.6, -2.4);
    g.lineTo(5, -2);
    g.lineTo(tip ? 8.4 : 4.4, 0.4);
    g.lineTo(4, 2);
    g.lineTo(0.6, 2.4);
    g.lineTo(-1, 2.4);
    g.lineTo(-1.2, 1.7);
    g.lineTo(-6.6, 1.7);
    g.fill();
    g.fillStyle = '#8a3b4a';
    g.fillRect(-6, -1, 5, 2);
    g.fillStyle = '#c96a72';
    g.fillRect(-6, -1, 5, 0.7);
    g.fillStyle = '#e9b44a';
    g.fillRect(-1.2, -1.8, 1.2, 3.6);
    g.fillStyle = '#8f9db3';
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(tip ? 7.4 : 4, 0.4);
    g.lineTo(3.8, 1.4);
    g.lineTo(0, 1.5);
    g.fill();
    g.fillStyle = '#eef4fb';
    g.beginPath();
    g.moveTo(0, -1.5);
    g.lineTo(4.8, -1.3);
    g.lineTo(tip ? 7.4 : 4, 0.4);
    g.lineTo(0, 0.2);
    g.fill();
    g.restore();
  }
  /** One standing in the sand, blade down. */
  function planted(S, x, y, a) {
    const q = mkThing({
      what: 'knife', x, y, rad: 0, ours: false, hp: 1e9, inv: 1e9, a, born: R.t,
      draw(g, X, Y, q) {
        g.fillStyle = 'rgba(16,12,34,.26)';
        g.beginPath();
        g.ellipse(X + 2, Y + 0.5, 5, 1.6, 0, 0, TAU);
        g.fill();
        knife(g, X, Y - 4.4, q.a + Math.sin((R.t - q.born) * 62) * Math.exp(-(R.t - q.born) * 8) * 0.4, 0.8, 0);
      },
    });
    S.own.push(q);
    return q;
  }

  /** The three rounds: who throws, how far apart, how long in the air. p is meant to miss, g is meant for you, 2 is one from each. */
  const ACT = [
    { by: [0], beat: 1.05, fl: 0.64, s: 'pgpgg' },
    { by: [1], beat: 0.88, fl: 0.55, s: 'gpggpg' },
    { by: [0, 1], beat: 0.74, fl: 0.47, s: 'gpgg2pg2' },
  ];
  const WIND = 0.34, // how long an arm takes to come over
    EARLY = 0.27,
    LATE = 0.11,
    SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28];
  /** Two buttons on the coat for show, three that matter. */
  const buttons = n => (n === 1 ? 'one button left' : `${n} buttons left`);

  /** Every time the buttons run out it goes a little slower, up to a point. */
  const pace = S => 1 + Math.min(S.ease, 5) * 0.08;
  /** The knives of one round, each with the moment it arrives. */
  function deal(S, B) {
    const k = pace(S),
      L = [];
    let t = B.beat * 2 * k,
      n = 0;
    while (t < B.fl * k + WIND + 0.3) t += B.beat * k;
    for (const c of B.s) {
      for (let i = 0; i < (c === '2' ? 2 : 1); i++) L.push({ by: c === '2' ? i : B.by[n % B.by.length], gold: c !== 'p', at: t + i * 0.25 * k, fl: B.fl * k, st: 0 });
      n++;
      t += B.beat * k;
    }
    return L;
  }
  /** An arm comes over, and there is a knife where a hand was. */
  function throwing(S, q) {
    const e = S.who[q.by];
    e.th = undefined;
    e.act = null;
    e.bareW = 0;
    e.holdW = 1;
    startMove(e, { an: 'throw', k: 'do', el: 'steel', w: WIND, r: 0.36, d: 0, fn() {} }, R.p);
    q.st = 1;
  }
  function away(S, q) {
    const e = S.who[q.by],
      H = handAt(e);
    q.st = 2;
    q.x0 = e.x + H[0];
    q.y0 = e.y;
    q.z0 = -H[1];
    e.bareW = 1;
    later(0.42, () => (e.bareW = 0));
    if (!q.gold || S.K.spots(S)) q.to = ROUND[S.pin++ % ROUND.length];
    Snd.play('dash');
  }
  /** Where a knife is at the moment `c`: [x, y, z, how far along]. */
  function flight(S, q, c) {
    const u = (c - q.at) / q.fl + 1,
      cx_ = S.x + (q.by ? 3 : -3),
      cy_ = S.y + 9;
    if (q.gold && (u <= 1 || q.res)) {
      const v = Math.min(1, u);
      return [lerp(q.x0, cx_, v), lerp(q.y0, cy_, v), lerp(q.z0, 16, v) + Math.sin(v * Math.PI) * 5, v];
    }
    const bx = S.x + q.to[0],
      by = S.y - FEET + 1,
      bz = q.to[1];
    if (q.gold) {
      const v = Math.min(1, (c - q.at) / LATE);
      return [lerp(cx_, bx, v), lerp(cy_, by, v), lerp(16, bz, v), 1 + v];
    }
    const v = Math.min(1, u);
    return [lerp(q.x0, bx, v), lerp(q.y0, by, v), lerp(q.z0, bz, v) + Math.sin(v * Math.PI) * 5, v];
  }
  /** Into the board, a finger's width from somebody. */
  function thunk(S, q) {
    q.st = 9;
    S.stuck.push({ x: q.to[0], z: q.to[1], t: R.t, set: S.set });
    Snd.play('thunk');
    Snd.noise(0.05, 900, 0.4, 0.8, 'lowpass', 240);
    shake(1);
    burst(S.x + q.to[0], S.y - FEET + 2, q.to[1], ['#e8d3a0', '#b58e5a'], 5, 50, { g: 200 });
  }
  /** A knife knocked out of the air goes up, turns over, and comes down in the sand. */
  function struck(S, q) {
    const p = R.p,
      e = S.who[q.by],
      dir = Math.atan2(p.y - e.y, p.x - e.x),
      clean = q.err < 0.07,
      n = Math.min(SCALE.length - 1, S.run++),
      f = 523 * Math.pow(2, SCALE[n] / 12);
    q.st = 9;
    S.got++;
    if (clean) S.clean++;
    VFX.parry(p, dir, clean ? 0.55 : 0.42);
    if (clean) VFX.add({ k: 'pop', x: S.x, y: S.y + 9, z: 16, r: 24, dur: 0.18, c: '#ffe08a' });
    hitstop(clean ? 0.06 : 0.04);
    S.debt += clean ? 0.06 : 0.04; // the drum catches up with what the pause took
    kick(dir, 3);
    shake(1.4);
    Snd.play('ting');
    Snd.noise(0.04, 5200, 0.4, 0.8, 'highpass', 3000);
    Snd.tone(f, f * 0.995, 0.5, 'triangle', 0.17);
    Snd.tone(f / 2, f / 2, 0.3, 'sine', 0.12);
    if (clean) num(S.x, S.y, 44, 'Clean', '#ffe08a');
    const side = q.by ? 1 : -1,
      T_ = S.cross && S.cross[q.by],
      vz = rnd.r(190, 230),
      tm = (vz + Math.sqrt(vz * vz + 2 * 460 * 16)) / 460,
      tx = T_ ? T_[0] : side * rnd.r(22, 60),
      ty = T_ ? T_[1] : rnd.r(6, 50);
    S.air.push({ x: S.x, y: S.y + 9, z: 16, vx: tx / tm, vy: (ty - 9) / tm, vz, a: rnd() * 6, w: rnd.r(16, 24) * -side, end: T_ ? T_[2] : Math.PI / 2 + rnd.r(-0.5, 0.5) });
    if (S.run % 5 === 0) crowd(S, ['Ooh!', 'Did you SEE that?', 'Again!', 'I had my eyes shut!'], 0);
  }
  /** Something went wrong, and it cost a button. */
  function fault(S, why) {
    const p = R.p;
    S.faults++;
    S.run = 0;
    p.st = 'hurt';
    p.t = 0;
    p.hurtT = 0.3;
    p.hurtN = (p.hurtN || 0) + 1;
    p.mv = null;
    p.flash = 0.06;
    S.lock = 0.2;
    Snd.play('click');
    part(S.x, S.y + 6, 16, { k: 0, vx: rnd.r(-50, 50), vy: 40, vz: 120, g: 380, c: '#e9b44a', l: 1.1, s: 2.2 });
    const by = S.who[S.last ? S.last.by : 0];
    if (S.faults < S.lim || why === 'flinch')
      say(
        by,
        rnd.pick(
          why === 'flinch'
            ? ['That one was going to MISS.', 'Leave the pale ones. They are ours.', 'You flinched. It is only polite to stand still.']
            : ['That was a button.', 'You were meant to meet that one.', 'Watch the ring. When it shuts, swing.'],
        ),
        2,
      );
  }
  /** The captain swings. What at depends on what is on its way. */
  function swat(S, p) {
    if (S.lock > 0 || p.st === 'hurt' || !S.L) return;
    const c = S.clock,
      q = S.L.find(q => q.gold && q.st === 2 && !q.res && q.at - c < EARLY),
      pale = !q && S.L.find(q => !q.gold && q.st === 2 && q.at - c < 0.4),
      left = q ? Math.max(0.045, q.at - c) : 0.09;
    p.st = 'idle';
    p.aim = q ? Math.atan2(S.who[q.by].y - p.y, S.who[q.by].x - p.x) : Math.PI / 2;
    startMove(p, { an: ['tw1', 'tw2', 'tw3'][S.nth++ % 3], k: 'do', el: 'steel', w: left, r: 0.24, d: 0, rg: 33, fn() {} });
    p.wd = left;
    if (q) {
      q.res = 1;
      q.err = Math.abs(q.at - c);
      q.con = Math.max(q.at, c + 0.045);
      if (S.hang) {
        S.hang = 0;
        R.slow = 1;
        R.slowT = 0;
      }
      return;
    }
    S.lock = 0.28;
    S.last = pale || S.last;
    if (pale) {
      pale.flin = 1;
      fault(S, 'flinch');
    }
  }
  function* round(S, B) {
    const L = (S.L = deal(S, B)),
      half = (B.beat * pace(S)) / 2;
    S.clock = 0;
    let drum = -1;
    for (;;) {
      const extra = Math.min(S.debt, S.dt * 0.12);
      S.debt -= extra;
      S.clock += S.dt + extra;
      const c = S.clock,
        n = Math.floor(c / half),
        end_ = L.reduce((a, q) => Math.max(a, q.at), 0);
      if (n !== drum && c < end_ + 0.1) {
        // the drum keeps the count: they always arrive on it
        drum = n;
        if (n % 2 === 0) Snd.play('drum');
        else Snd.play('click');
      }
      S.cue = '';
      for (const q of L) {
        if (q.st === 0 && c >= q.at - q.fl - WIND) throwing(S, q);
        if (q.st === 1 && c >= q.at - q.fl) away(S, q);
        if (q.st !== 2) continue;
        const left = q.at - c;
        if (q.gold && !q.res) {
          if (left < 0.36 && S.got + S.faults * 2 < 4) S.cue = 'light';
          // the very first one waits, a hand's breadth away, for as long as it takes
          if (!S.met && left < 0.07) {
            S.hang += S.real;
            if (S.hang > 8) S.met = 1;
            R.slow = S.hang > 8 ? 1 : 0.02;
            R.slowT = S.hang > 8 ? 0 : 0.2;
          }
          // and for somebody who has run out of buttons three times, they all hang for a moment
          if (S.met && S.ease > 2 && left < 0.24 && left > -LATE) {
            R.slow = 0.4;
            R.slowT = 0.05;
          }
          if (left < -LATE) {
            S.last = q;
            thunk(S, q);
            fault(S, 'late');
          }
        } else if (q.res) {
          S.met = 1;
          if (c >= q.con) struck(S, q);
        } else if (left <= 0) thunk(S, q);
      }
      if (S.faults >= S.lim) for (const q of L) if (q.st < 2) q.st = 9;
      if (L.every(q => q.st === 9)) break;
      yield;
    }
    S.cue = '';
    yield 0.5;
  }

  KIND.knives = {
    quiet: 1, // the drum is the music
    safe: 1,
    only: ['light'],
    /** Does one that is meant for you need a place in the board too? Only if you let it by, but nobody knows that yet. */
    spots: () => true,
    start(S) {
      const p = R.p;
      Object.assign(S, { set: 0, faults: 0, lim: 3, debt: 0, clean: 0, run: 0, nth: 0, pin: 0, lock: 0, hang: 0, met: S.again ? 1 : 0, L: null, clock: 0, stuck: [], air: [], crowd: [], cross: null, last: null });
      S.y = S.by + FEET;
      p.x = S.x;
      p.y = S.y;
      for (const [x, y] of [[-84, 14], [-104, 40], [-76, 58], [82, 10], [102, 36], [78, 60]]) S.crowd.push(watcher(S, S.x + x, S.y + y));
      // what sticks in the board hangs just in front of it, behind whoever stands there
      S.own.push(
        mkThing({
          what: 'stuck', x: S.x, y: S.by + 1, rad: 0, ours: false, hp: 1e9, inv: 1e9,
          draw(g, X, Y) {
            const y0 = Y + FEET - 1;
            for (const k of S.stuck) {
              const u = R.t - k.t;
              knife(g, X + k.x * 1.18, y0 - k.z - (k.z - 19) * 0.12, Math.atan2(k.z - 18, -k.x) + Math.sin(u * 60) * Math.exp(-u * 8) * 0.35, 0.8, 0);
            }
            // where the next one is going to land, for as long as it is on its way
            for (const q of S.L || [])
              if (!q.gold && q.st === 2) {
                const u = clamp((q.at - S.clock) / q.fl, 0, 1);
                g.globalAlpha = 0.9 - u * 0.5;
                g.strokeStyle = '#e8f6ff';
                g.lineWidth = 1;
                g.beginPath();
                g.arc(X + q.to[0], y0 - q.to[1], 2.5 + u * 5, 0, TAU);
                g.stroke();
                g.globalAlpha = 1;
              }
          },
        }),
      );
      // and what is in the air is in front of everybody
      R.haz.push({
        k: 'fn', own: p, el: EL.steel, x: S.x, y: S.y, z: 0, t: 0, dur: 999,
        fn(h, dt) {
          for (const a of S.air) {
            a.vz -= 460 * dt;
            a.x += a.vx * dt;
            a.y += a.vy * dt;
            a.z += a.vz * dt;
            a.a += a.w * dt;
            if (a.z <= 0 && !a.down) {
              a.down = 1;
              planted(S, a.x, a.y, a.end);
              Snd.play('step');
              Snd.noise(0.06, 700, 0.3, 0.8, 'lowpass', 200);
              VFX.dust(a.x, a.y, 3, 26);
            }
          }
          S.air = S.air.filter(a => !a.down);
          return R.feat === S;
        },
        draw(g, x, y) {
          const ox = x - S.x,
            oy = y - S.y;
          for (const a of S.air) knife(g, a.x + ox, a.y + oy - a.z, a.a, 0.85);
          for (const q of S.L || []) {
            if (q.st === 1) {
              // still in the hand: a gleam says which kind it is
              const e = S.who[q.by],
                H = handAt(e),
                u = clamp((S.clock - (q.at - q.fl - WIND)) / WIND, 0, 1);
              VFX.star(g, e.x + ox + H[0], e.y + oy + H[1] - 4, (q.gold ? 9 : 5) * Math.sin(u * Math.PI), 4, S.clock * 5, 0.24, q.gold ? '#ffd75e' : '#e8f6ff');
            }
            if (q.st !== 2) continue;
            const [fx, fy, fz, v] = flight(S, q, S.clock),
              [bx, by, bz] = flight(S, q, S.clock - 0.075),
              c = q.gold ? '#ffd75e' : '#dff0ff',
              turn = v >= 1 ? 0 : (1 - v) * q.fl * 24 * (q.by ? 1 : -1),
              dir = Math.atan2(fy - fz - (by - bz), fx - bx);
            g.fillStyle = 'rgba(16,12,34,.24)';
            g.beginPath();
            g.ellipse(fx + ox, fy + oy, 4, 1.6, 0, 0, TAU);
            g.fill();
            VFX.lens(g, bx + ox, by + oy - bz, fx + ox, fy + oy - fz, q.gold ? 5 : 3.4, c, q.gold ? 0.6 : 0.45, 0.8);
            if (q.gold) VFX.dot(g, fx + ox, fy + oy - fz, 4.4, 'rgba(255,215,94,.35)');
            knife(g, fx + ox, fy + oy - fz, dir + turn, 0.95);
          }
        },
      });
    },
    *run(S) {
      const p = R.p,
        [a, b] = S.who;
      yield 0.6;
      if (S.again) {
        // the long way round: faster and faster until the coat gives out
        say(a, 'Until the buttons run out, then.', 2);
        yield 1.6;
        for (S.set = 0; S.faults < S.lim; S.set++) {
          const n = S.set,
            B = n < 3 ? ACT[n] : { by: [0, 1], beat: Math.max(0.52, 0.74 - (n - 2) * 0.035), fl: Math.max(0.35, 0.47 - (n - 2) * 0.018), s: Array.from({ length: 7 }, () => S.rng.pick('gggpp22')).join('') };
          yield* round(S, B);
          if (S.faults < S.lim) crowd(S, ['FASTER!', 'One more!', 'I cannot look. I am looking.'], 1);
          S.stuck.length = 0;
          yield 0.7;
        }
        crowd(S, ['Well STOOD!', 'What a night!'], 1);
        yield 1.4;
        return;
      }
      const LINES = [
        [[a, 'The pale ones are going to miss. Let them.', 2.3], [b, 'The gold ones are not. That is where you come in.', 2.6]],
        [[b, 'My turn. She was rushing.', 1.9], [a, 'He drags. You will see.', 1.9]],
        [[b, 'Both, then. On three.', 1.7], [a, 'YOUR three or mine?', 1.7], [b, '...Hers.', 1.7]],
      ];
      for (S.set = 0; S.set < 3; S.set++) {
        for (const [e, s, w] of LINES[S.set]) {
          say(e, s, w + 0.5);
          yield w;
        }
        if (S.set === 2) S.cross = null;
        for (;;) {
          const from = S.stuck.length;
          S.faults = 0;
          yield* round(S, ACT[S.set]);
          if (S.faults < S.lim) break;
          // out of buttons: from the top, a little slower, and nobody minds
          S.ease++;
          S.lim = Math.min(5, S.lim + 1);
          say(S.who[ACT[S.set].by[0]], ['From the top. A little slower.', 'Again. We have pins.', 'Mother lost forty buttons her first year. Again.'][S.ease % 3], 2.4);
          yield 1.6;
          S.stuck.length = from;
          Snd.play('scrape');
          yield 1;
        }
        crowd(S, ['Bravo!', 'Not a scratch!', 'More!', 'They are not even bleeding!'], 1);
        Snd.play('level');
        yield 1.5;
      }
      // the last two come together, and land that way
      say(a, 'And Mother’s.', 1.7);
      yield 1.3;
      S.set = 2;
      S.cross = [[-5, 26, Math.PI / 2 - 0.5], [5, 26, Math.PI / 2 + 0.5]];
      S.lim = 99;
      yield* round(S, { by: [0, 1], beat: 1, fl: 0.6, s: '2' });
      S.L = null;
      yield 0.9;
      for (let i = 0; i < 46; i++) part(S.x + rnd.r(-90, 90), S.y + rnd.r(0, 60), rnd.r(70, 120), { k: 0, vx: rnd.r(-20, 20), vz: rnd.r(-46, -24), g: 0, c: rnd.pick(['#ffe08a', '#ee6a4c', '#2fc2b2', '#f3e8cf']), l: rnd.r(1.4, 2.4), s: rnd.r(1.4, 2.4) });
      p.pose = 'winT';
      p.at = 0;
      p.mvN = (p.mvN || 0) + 1;
      Snd.play('level');
      crowd(S, ['ENCORE!'], 1);
      yield 2.6;
    },
    every(S, dt) {
      const p = R.p;
      if (S.lock > 0) S.lock -= dt;
      R.focus = { x: S.x, y: S.y + 25, art: 1 };
      for (const e of S.who)
        if (e.st === 'idle') {
          e.x = lerp(e.x, e.mk.x, Math.min(1, dt * 6));
          e.y = lerp(e.y, e.mk.y, Math.min(1, dt * 6));
          if (!e.act) e.th = -Math.PI / 2 + (e === S.who[0] ? 0.5 : -0.5);
        }
    },
    hold(S, p) {
      p.x = S.x;
      p.y = S.y;
      p.vx = p.vy = p.z = 0;
      p.th = Math.PI / 2;
      p.hotT = R.t;
      p.run = 0;
      if (In.hit('light', 160)) swat(S, p);
      for (const b of ['heavy', 'dodge', 'jump', 'guard', 's1', 's2', 's3', 'ult', 'breath', 'swap', 'swapb', 'flip']) In.eat(b);
      return true;
    },
    stop(S) {
      for (const e of S.crowd) leaveScene(e);
      for (const e of S.who) {
        e.bareW = 0;
        e.th = undefined;
      }
    },
    track: S => [
      'The Near Misses',
      S.again ? `${S.got} met, ${buttons(Math.max(0, S.lim - S.faults))}` : `Round ${Math.min(3, S.set + 1)} of 3, ${buttons(Math.max(0, S.lim - S.faults))}`,
      'Attack as a gold ring shuts. Stand still for the pale ones',
    ],
    draw(S, show, sx, sy, txt) {
      if (!S.L) return;
      const x = sx(S.x),
        y = sy(S.y - 14);
      for (const q of S.L) {
        if (!q.gold || q.st < 1 || q.st > 2 || q.res) continue;
        const left = q.at - S.clock;
        closing(show, sx, x, y, clamp(left / (q.fl + WIND), 0, 1), clamp((q.fl + WIND - left) * 5, 0, 1));
      }
      if (S.cue) show(txt(word('Swing!', 'J'), 24, '#ffe08a'), x, sy(S.y - 52), 1 + Math.sin(performance.now() / 90) * 0.06);
    },
  };

  VFX.BITS.knife = (g, x, y, r, a, E, n, h) => {
    const c = h.own.kind === 'player' ? '#ffd75e' : '#dff0ff';
    VFX.lens(g, x - Math.cos(h.dir) * 26, y - Math.sin(h.dir) * 26, x, y, r, c, 0.6, 0.8);
    knife(g, x, y, a * 2.4, 0.92);
  };

  /* ---------- the board itself ---------- */
  THING.knifeboard = {
    hw: 19,
    dep: 5,
    light: 74,
    lz: 26,
    art: () =>
      th('knifeboard', 50, 64, 3, g => {
        // two stout legs behind, a foot across the bottom
        for (const x of [-34, 30]) (F(g, 0x4a3226, x, -104, 7, 106), F(g, 0x7a5436, x, -104, 5, 106));
        F(g, 0x4a3226, -46, -4, 92, 6);
        F(g, 0x8a5f3e, -46, -4, 92, 3);
        g.save();
        g.beginPath();
        g.rect(-38, -98, 76, 96);
        g.clip();
        F(g, 0xe6d2a2, -38, -98, 76, 96);
        // a faded sunburst, from the heart of whoever stands there
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * TAU + 0.11,
            b = a + TAU / 28;
          shape(g, i % 2 ? 0xc4523f : 0xb9483a, [0, -36, Math.cos(a) * 160, -36 + Math.sin(a) * 160, Math.cos(b) * 160, -36 + Math.sin(b) * 160]);
        }
        // boards, and what thirty years of knives have done to them
        for (let x = -38; x < 38; x += 15) (F(g, 'rgba(58,30,24,.55)', x, -98, 1, 96), F(g, 'rgba(255,240,206,.25)', x + 1, -98, 1, 96));
        dim(g, 0.14, -38, -20, 76, 18);
        dim(g, 0.1, 26, -98, 12, 96);
        const r = RNG(81);
        for (let i = 0; i < 74; i++) {
          const [a, u] = r.pick(ROUND),
            x = (a + r.r(-3, 3)) * 2,
            y = (FEET - u + r.r(-3, 3)) * 2,
            v = r.i(2, 4);
          if (y > -4 || Math.abs(x) > 36) continue;
          F(g, 'rgba(52,28,24,.8)', x, y - v, 1, v);
          F(g, 'rgba(255,238,200,.5)', x + 1, y - v, 1, v);
        }
        // her outline, painted over every spring: nothing has ever landed inside it
        const line = (c, w, dx) => {
          g.strokeStyle = c;
          g.lineWidth = w;
          g.lineJoin = 'round';
          for (const s of [-1, 1]) {
            g.beginPath();
            for (let i = 0; i < SHE.length; i += 2) g.lineTo(s * SHE[i] * 2 + dx, (FEET - SHE[i + 1]) * 2);
            g.stroke();
          }
          for (const s of [-1, 1]) {
            g.beginPath();
            g.moveTo(s * 16 + dx, (FEET - 15) * 2);
            g.lineTo(s * 24 + dx, (FEET - 18.6) * 2);
            g.lineTo(s * 16.6 + dx, (FEET - 22.4) * 2);
            g.closePath();
            g.stroke();
          }
        };
        line('rgba(120,90,80,.35)', 7, 1);
        line('#cfc8c0', 5, 0);
        line('#fffaf0', 3, 0);
        g.restore();
        F(g, 0x5a2a2c, -40, -100, 80, 3);
        F(g, 0x5a2a2c, -40, -100, 3, 98);
        F(g, 0x5a2a2c, 37, -100, 3, 98);
        // a scalloped cloth along the top, and two knives crossed on it
        F(g, 0x1f6f78, -44, -112, 88, 13);
        F(g, 0x2f8f9a, -44, -112, 88, 9);
        for (let x = -44; x < 44; x += 11) (oval(g, 0x1f6f78, x + 5.5, -99, 5.5, 5), oval(g, 0x2f8f9a, x + 5.5, -101, 5, 5), F(g, 0xe9b44a, x + 4, -96, 3, 2));
        F(g, 0xe9b44a, -44, -113, 88, 2);
        for (const s of [-1, 1]) (wire(g, 0x1b1024, 5, s * 11, -119, s * -9, -103), wire(g, 0xeef4fb, 3, s * 1, -111, s * -9, -103), wire(g, 0x8a3b4a, 3, s * 11, -119, s * 3, -112.6));
        // a lamp on either shoulder
        for (const x of [-42, 42]) (F(g, 0x2b2030, x - 4, -122, 8, 11), F(g, 0xffd98a, x - 2, -120, 4, 7), F(g, 0x2b2030, x - 1, -126, 2, 4), glow(g, 0.3, x - 2, -120, 4, 7));
      }),
  };

  return { begin, end, tick, hold, near, cue, track, draw, knife, KIND, closing, watcher, crowd, word };
})();
