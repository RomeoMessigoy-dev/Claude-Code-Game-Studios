/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake lessons: a master-at-arms teaching one thing at a time. The first blow hangs in the air until it is answered,
   the second comes with a ring that closes as it lands, and the third comes the way it would from a stranger. */
'use strict';

const LESSON = (() => {
  /** b: the button being taught. The rest is what the master says about how it went. */
  const TEACH = {
    iron: {
      t: 'Parry three blows',
      how: 'Press Block as each blow lands',
      n: 3,
      ev: 'parry',
      b: 'guard',
      word: 'Block!',
      open: 'I swing, you block. Not before it lands. As it lands.',
      good: ['There! You felt that? That was me, stopping.', 'Again. Watch my hands, not the ring.'],
      early: ['Too soon. That is hiding. Let go, and press again as it lands.', 'You flinched. Wait for it.'],
      late: ['Late. A breath sooner.', 'That was the bruise you blocked, not the blow.'],
      none: ['Block. That is the one thing I am asking for.', 'Do not run from it. Meet it.'],
      hit: ['Later! First you learn to stay whole.', 'Very fierce. Now stand there and be hit.'],
      away: 'Closer. I cannot teach you from here.',
      done: 'Iron. It was in there all along. Now breathe with it.',
    },
    still: {
      t: 'Slip three blows at the last instant',
      how: 'Press Dodge as each blow lands',
      n: 3,
      ev: 'perfect',
      b: 'dodge',
      word: 'Dodge!',
      open: 'I swing, and you are not there. But only just not there.',
      good: ['Good. The world goes quiet when you get it right.', 'Once more. Later than you want to.'],
      early: ['Early. Anybody can leave early.', 'You were gone before I started. Wait.'],
      late: ['Late. A breath sooner.', 'You dodged beautifully, afterwards.'],
      none: ['Dodge. As it lands. Any way you like.', 'Standing there is brave. It is not the lesson.'],
      hit: ['Later! Feet first, then hands.', 'Put it away and watch mine.'],
      away: 'Closer. You cannot slip a blow that never reaches you.',
      done: 'There. That quiet is yours now.',
    },
    loud: {
      t: 'Land eighteen hits without letting up',
      how: 'Jump in the middle of a string and carry on up there',
      n: 18,
      ev: 'hit',
      open: 'Hit me. Do not stop to look at it. Eighteen, and I will be impressed.',
      done: 'LOUD! Now you may shout.',
    },
    spar: { t: 'Beat the master', n: 1, ev: 'beat', open: 'No lesson today. Just the two of us and the bruises.' },
  };
  /** What a master of each weapon swings at a pupil: one plain blow that can be seen coming. */
  const BLOW = { blade: 'cut', heavy: 'sweep', spear: 'poke', fists: 'jab', twin: 'nick', buckler: 'clout', kicks: 'swat', anchor: 'fling' };
  const PACE = [1.05, 0.9, 0.72];

  /** Take a lesson from the person you are talking to. */
  function begin(k, e) {
    const L = TEACH[k],
      sty = G.wk() === 'gun' ? 'blade' : G.wk(),
      q = spawnFoe('cutter', e.x, e.y, G.lvl + (k === 'spar' ? 1 : 0), { elite: 1, name: e.n });
    q.look = Object.assign({}, e.look, { wpn: WEAPONS[wepOf(sty, sty === 'blade' && G.wk() !== 'gun' ? 2 : 1)].look });
    q.sty = sty;
    q.sparring = 1;
    q.alert = 1;
    q.team = q.fac = 'spar';
    q.atk *= 0.55;
    q.hx = e.x;
    q.hy = e.y;
    q.f = e.f;
    q.think = 1;
    if (k === 'loud') {
      q.hp = q.max = 1e6;
      q.poMax = 1e5;
    }
    R.ents = R.ents.filter(c => c.kind !== 'crew');
    const T_ = (R.trial = { k, L, got: 0, q, t: k === 'spar' ? 90 : Infinity, p0: G.st.perfect, p1: G.st.parry, e, rest: 1.5, hang: 0, cue: 0, idle: 0, miss: 0, n0: null });
    T_.od = q.onDown = () => {
      if (k === 'spar') {
        q.gone = q.dead = true;
        if (R.trial) {
          T_.got = 1;
          end(true);
        }
      } else {
        // a master who is knocked flat gets up again, dusts themselves off and goes on
        q.hp = q.max;
        q.onDown = T_.od;
      }
    };
    if (L.b) {
      q.step = teach;
      q.teach = 1;
      q.poMax = 1e5;
      q.atk *= 0.45;
    }
    e.hidden = true;
    say(q, L.open, 4.2);
    toast(L.t);
    UI.hud(1);
    return T_;
  }

  /** One frame of a master teaching a parry or a dodge. */
  function teach(e, dt) {
    const T_ = R.trial,
      L = T_ && T_.L,
      p = R.p;
    if (!L || T_.q !== e || e.dead || p.dead || dt <= 0 || R.cine) return;
    const real = R.slowT > 0 && R.slow > 0 ? dt / R.slow : dt,
      d = dist(e, p);
    // nobody is beaten senseless by a teacher
    p.hp = Math.max(p.hp, p.max * 0.4);
    e.tgt = p;
    e.alert = 1;
    // planted: only a blow of their own, turned aside, moves them
    if (e.st !== 'stagger') e.vx = e.vy = 0;
    if (T_.n0 !== null && (e.fired || e.st !== 'atk')) judge(e, T_, L, p, d);
    if (e.st === 'atk') return swing(e, T_, L, p, real);
    T_.cue = 0;
    if (T_.late > 0) {
      T_.late -= dt;
      if (p.st === L.b) {
        T_.late = 0;
        say(e, rnd.pick(L.late), 2.6);
      } else if (T_.late <= 0 && e.st === 'idle') say(e, rnd.pick(L.none), 2.8);
    }
    if (e.st === 'guard') {
      e.aim = angTo(e, p);
      e.f = Math.cos(e.aim) >= 0 ? 1 : -1;
      e.gd = 1000;
      if ((T_.push = (T_.push || 0) + dt) > 0.75) {
        // hammering at the teacher ends in being put firmly back where you were, or, from further off than an arm is long, in a teacher who walks through it
        T_.push = 0;
        if (d < 44) {
          T_.bash = 1;
          startMove(e, foeMv(e, 'bash'), p);
        } else {
          e.st = 'idle';
          T_.firm = 1;
        }
      } else if (p.st !== 'atk' && p.st !== 'art' && e.t > 0.35) e.st = 'idle';
      return;
    }
    if (e.st !== 'idle') return;
    e.f = p.x > e.x ? 1 : -1;
    const inc = incoming(p);
    if (!T_.firm && inc && d < 74 && e.saw !== inc) {
      e.saw = inc;
      if (!(T_.told > R.t)) say(e, rnd.pick(L.hit), 2.6);
      T_.told = R.t + 5;
      return raiseGuard(e, p, 0.8);
    }
    const m = foeMv(e, BLOW[e.sty] || 'cut'),
      far = reach(m) - 4;
    e.lockF = 1;
    if (d > far) {
      walkTo(e, p.x, p.y, d > 120 ? 110 : 58, dt);
      T_.idle += dt;
      if (T_.idle > 5 && d < 300) {
        T_.idle = 0;
        say(e, L.away, 2.6);
      }
      if (d > 340) end(false, 'You walked out on the lesson. The master will be on the square.');
    } else if (d < 21) walkTo(e, e.x - (p.x - e.x) * 2 - e.f * 4, e.y - (p.y - e.y) * 2, 44, dt);
    e.lockF = 0;
    T_.rest -= dt;
    if (T_.rest > 0 || d > far + 5 || p.st === 'hurt' || p.st === 'knock' || p.st === 'getup') return;
    T_.idle = T_.firm = 0;
    T_.n0 = G.st[L.ev];
    T_.hang = T_.held = T_.was = 0;
    startMove(e, Object.assign({}, m, { w: PACE[Math.min(2, T_.got)], r: 0.55, then: null, d: 0.8, kb: 70, rim: 0 }), p);
  }

  /** The first two, and any that keep going wrong, come with help: the ring, the lit button, and a teacher who meets you halfway. */
  const helped = T_ => T_.got < 2 || T_.miss > 1;
  /** While the master's weapon is on its way. */
  function swing(e, T_, L, p, real) {
    if (T_.bash) {
      if (e.fired) {
        // put back where they were, and straight on with the lesson
        T_.bash = 0;
        T_.rest = 0;
        T_.firm = 1;
      }
      return;
    }
    if (e.fired) return;
    const left = e.wd - e.t,
      at = p.st === L.b,
      fresh = at && p.t < 0.1;
    if (at && !T_.was) T_.was = left;
    T_.cue = helped(T_) && left < 0.32 && !at ? 1 : 0;
    if (T_.cue && (p.st === 'atk' || p.st === 'art')) {
      // while the button is lit it is the only one that does anything
      if (p.art) dropArt(p);
      p.st = 'idle';
      p.t = 0;
      p.mv = null;
    }
    // pressed while the button is lit is pressed in time: the blow comes down to meet it
    if (helped(T_) && fresh && left < 0.34) {
      e.t = Math.max(e.t, e.wd - 0.05);
      if (T_.hang) {
        T_.hang = 0;
        R.slow = 1;
        R.slowT = 0;
      }
      T_.held = 1;
    } else if (!T_.got && !T_.held && left < 0.08) {
      // the first one waits, a hand's breadth away, for as long as it takes
      T_.hang += real;
      if (T_.hang > 9) {
        T_.held = 1;
        R.slow = 1;
        R.slowT = 0;
      } else {
        R.slow = 0.02;
        R.slowT = 0.2;
      }
    }
  }
  /** What came of it. */
  function judge(e, T_, L, p, d) {
    const ok = G.st[L.ev] > T_.n0;
    T_.n0 = null;
    T_.cue = 0;
    T_.rest = ok ? 0.8 : 1.15;
    if (ok) {
      T_.got = Math.min(L.n, T_.got + 1);
      T_.miss = 0;
      if (L.ev === 'parry') setStagger(e, 1.6);
      if (T_.got < L.n) say(e, L.good[T_.got - 1], 2.6);
      return;
    }
    T_.miss++;
    if (p.st === L.b || T_.was > 0) say(e, rnd.pick(L.early), 3);
    else if (d > reach(foeMv(e, BLOW[e.sty] || 'cut')) + 8) say(e, L.away, 2.4);
    else T_.late = 0.45;
  }

  function tick(dt) {
    const T_ = R.trial;
    T_.t -= dt;
    if (T_.L.ev === 'hit') T_.got = Math.max(T_.got, R.combo);
    if (T_.got >= T_.L.n) end(true);
    else if (T_.t <= 0 || R.p.dead) end(false);
  }
  function end(ok, why) {
    const T_ = R.trial;
    if (!T_) return;
    R.trial = null;
    const q = T_.q,
      e = T_.e;
    q.gone = q.dead = true;
    if (R.slowT > 0 && T_.L.b) {
      R.slow = 1;
      R.slowT = 0;
    }
    if (e) {
      // the same person, standing where the lesson left them
      e.hidden = false;
      e.x = q.x;
      e.y = q.y;
      e.f = q.f;
      if (ok && T_.L.done) say(e, T_.L.done, 3.4);
    }
    if (!R.p.dead) placeCrew();
    if (ok) {
      Snd.play('level');
      giveXp(60 + G.lvl * 20);
      useXp(G.wk(), 26);
      shardXp(10);
      G.st.trials++;
      if (BREATH[T_.k] && !G.breaths[T_.k]) {
        G.breaths[T_.k] = { lv: 1 };
        G.breath = T_.k;
        toast(`Learned ${BREATH[T_.k].n}`, 'big');
      } else toast('Lesson learned');
      quest('trial', { k: T_.k });
    } else toast(why || 'Not yet. Come back and try again.');
    UI.hud(1);
  }

  /** The button that ought to be pressed this instant, if any. */
  const cue = () => (R.trial && R.trial.cue ? R.trial.L.b : '');
  let ring = null;
  /** The ring that closes on the pupil as the blow comes down. */
  function draw(show, sx, sy, txt, d) {
    const T_ = R.trial;
    if (!T_ || !T_.L.b) return;
    const e = T_.q,
      p = R.p;
    if (e.st !== 'atk' || e.fired || T_.bash) return;
    const x = sx(p.x),
      y = sy(p.y - p.z - 15);
    if (helped(T_)) {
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
      const k = clamp((e.wd - e.t) / Math.min(e.wd, 0.85), 0, 1),
        z = (sx(1) - sx(0)) / 74;
      show(ring[1], x, y, z * 17, 0.9);
      if (k < 1) show(ring[0], x, y, z * (17 + k * 40), 1 - k * 0.6);
    }
    if (T_.cue) show(txt(In.touch ? T_.L.word : `${T_.L.word} (${{ guard: 'I', dodge: 'L' }[T_.L.b]})`, 24, '#ffe08a'), x, sy(p.y - p.z - 52), 1 + Math.sin(performance.now() / 90) * 0.06);
  }
  return { begin, tick, end, cue, draw, TEACH };
})();
