/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake: the four o'clock. A postwoman on Orchard-on-the-Back who has never been late, seven boxes hung out of the reach of a
   sheep, an eighth letter that no box will take, and who it was for. She teaches Ironshod: how to be up there.
   The round is an entry in FEAT.KIND (js/feats.js), the people and their story one in SCHOOL (js/school.js). */
'use strict';

const POST = (() => {
  const { F, dim, glow, shape, wire, clad } = ARCH,
    { th, oval, crate, post } = THING._,
    { word, KIND } = FEAT,
    { stage, tell, chat, person, cast, restage, spar, busy, hand, arm, raise, meet, advice, put, spot, along } = SCHOOL,
    K = 'kicks',
    BLUE = 0x2f62b4,
    GOLD = 0xf0c23a,
    PAPER = 0xf6efdc,
    BODY = '"Atkinson Hyperlegible"';

  /* ================================================ what stands there ================================================ */
  /** How high a box hangs, by how many jumps it takes. */
  const HIGH = [0, 56, 84, 112];
  /** The boxes in the order of the round: where, from the middle of town; how many jumps; who it is for, and what it is. */
  const BOX = [
    [-96, 124, 1, 'Old Pell', 'Seeds, and a question about the seeds.'],
    [-208, -40, 2, 'The shell wardens', '“It MOVED.” Signed by nine people.'],
    [100, -96, 3, 'The Press House', 'An apology, with a chair in the post.'],
    [152, 40, 2, 'Number two', 'A bill, and a drawing of whoever sends the bills.'],
    [92, 126, 1, 'The mill', 'Addressed to the sheep.'],
    [4, 240, 3, 'Honey & Bandages', '“It has come up again, but bigger.”'],
    [-116, 206, 2, 'The house with the chimney', 'A birthday card, four days early, to be safe.'],
  ];
  /** A post horn, by its middle. */
  const horn = (g, x, y, k = 1, c = GOLD) => {
    g.strokeStyle = css(c);
    g.lineWidth = 2 * k;
    g.beginPath();
    g.arc(x - k, y, 4 * k, 0, TAU);
    g.stroke();
    shape(g, c, [x + 1 * k, y + 3 * k, x + 9 * k, y + 1 * k, x + 9 * k, y + 8 * k, x + 1 * k, y + 5 * k]);
    F(g, c, Math.round(x - 9 * k), Math.round(y - 4.5 * k), Math.round(6 * k), Math.max(1, Math.round(2 * k)));
  };
  /** A letter, seen from the front, half out of something. */
  const envelope = (g, x, y, c) => {
    F(g, 0x2a1a18, x - 1, y - 1, 14, 16);
    F(g, c, x, y, 12, 15);
    wire(g, shade(c, -0.3), 1, x, y + 0.5, x + 6, y + 6, x + 12, y + 0.5);
  };
  Object.assign(THING, {
    /** A letter box on a greased pole. White bands say how often you have to leave the ground; the flag goes up when it has been fed. */
    highbox: {
      r: 3,
      art: q =>
        th('highbox|' + q.n, 40, HIGH[q.n] + 19, 4, g => {
          const H = HIGH[q.n] * 2;
          oval(g, 0x5c5866, 0, 0, 11, 4.6);
          oval(g, 0x8a8694, -1, -2, 9, 3.6);
          post(g, 0, 0, H - 10, 0x7a5436, 6);
          // greased, all the way up
          for (let y = 14; y < H - 24; y += 17) glow(g, 0.34, -1, -y - 7, 2, 7);
          for (let i = 0; i < q.n; i++) {
            const y = -42 - i * 11;
            F(g, 0x241a2a, -5, y - 1, 10, 8);
            F(g, PAPER, -4, y, 8, 6);
            dim(g, 0.18, 1, y, 3, 6);
          }
          for (const s of [-1, 1]) (wire(g, 0x3a2418, 6, 0, -H + 32, s * 12, -H + 12), wire(g, 0x8a6240, 3, 0, -H + 31, s * 12, -H + 11));
          // the box, with a roof like everybody else's
          F(g, 0x16233c, -17, -H - 13, 34, 28);
          F(g, BLUE, -15, -H - 11, 30, 24);
          glow(g, 0.16, -15, -H - 11, 4, 24);
          dim(g, 0.2, 9, -H - 11, 6, 24);
          F(g, 0x0e1626, -10, -H - 6, 20, 4);
          glow(g, 0.4, -10, -H - 2, 20, 1);
          horn(g, 0, -H + 5, 0.8);
          shape(g, 0x16233c, [-22, -H - 11, -17, -H - 21, -8, -H - 28, 8, -H - 28, 17, -H - 21, 22, -H - 11]);
          shape(g, 0xd9773a, [-19, -H - 13, -15, -H - 20, -7, -H - 26, 7, -H - 26, 15, -H - 20, 19, -H - 13]);
          shape(g, 0xf09a56, [-15, -H - 16, -12, -H - 20, -6, -H - 24, 0, -H - 24, -5, -H - 19, -8, -H - 16]);
          F(g, 0x9a4a22, -19, -H - 14, 38, 2);
          // and a lamp under it, for November
          F(g, 0x241a2a, -16, -H + 15, 8, 9);
          F(g, 0xffd27a, -15, -H + 16, 6, 6);
          F(g, 0xfff2c8, -13, -H + 17, 2, 4);
        }),
      over(g, x, y, now, q) {
        const top = y - HIGH[q.n],
          u = q.upT === undefined ? 0 : clamp((now - q.upT) / 0.5, 0, 1),
          a = -Math.PI / 2 * (u >= 1 ? 1 : 1 - Math.cos(u * 11) * Math.exp(-u * 4));
        if (q.upT !== undefined) {
          g.fillStyle = '#f6efdc';
          g.fillRect(x - 3, top - 3.5, 5, 1.5);
        }
        const i = q.inT === undefined ? 9 : (now - q.inT) / 0.11;
        if (i >= 0 && i < 1.2) {
          // on its way in, from whichever hand it was in
          const l = Math.max(0, 1 - i) * 7 * q.inS;
          g.fillStyle = '#1b1024';
          g.fillRect(x - 3.5 + l, top - 4.5 - Math.abs(l) * 0.2, 6, 4.5);
          g.fillStyle = '#fbf6e6';
          g.fillRect(x - 3 + l, top - 4 - Math.abs(l) * 0.2, 5, 3.5);
        }
        // the flag, on its little arm
        g.save();
        g.translate(x + 8.6, top + 1);
        g.rotate(q.upT === undefined ? 0.25 : a);
        g.fillStyle = '#1b1024';
        g.fillRect(-1, -1, 11, 2);
        g.fillRect(4.5, -2.5, 6.5, 5.5);
        g.fillStyle = '#e2503c';
        g.fillRect(5, -2, 5.5, 4.5);
        g.fillStyle = '#ff8a6a';
        g.fillRect(5, -2, 5.5, 1);
        g.restore();
        if (q.next) {
          // this one: four corners, breathing
          const o = 1.5 + Math.sin(now * 5) * 1.1,
            [l, t, r, b] = [x - 12 - o, top - 16 - o, x + 12 + o, top + 10 + o];
          for (const [w, c] of [[1.5, '#1b1024'], [0, '#ffe08a']])
            for (const [X, Y, i, j] of [[l, t, 1, 1], [r, t, -1, 1], [l, b, 1, -1], [r, b, -1, -1]]) {
              g.fillStyle = c;
              g.fillRect(Math.min(X, X + i * 5) - w / 2, Y - 0.75 - w / 2, 5 + w, 1.5 + w);
              g.fillRect(X - 0.75 - w / 2, Math.min(Y, Y + j * 5) - w / 2, 1.5 + w, 5 + w);
            }
        }
      },
    },
    /** The post office: a bench, a sign, and a bag. */
    postbench: {
      hw: 24,
      dep: 7,
      art: q =>
        th('postbench|' + (q.bag === 0 ? 0 : 1), 68, 46, 3, g => {
          const c = 0x9ccbe6;
          post(g, 50, 0, 84, 0x7a5436, 5);
          F(g, 0x16233c, 38, -88, 25, 24);
          F(g, BLUE, 40, -86, 21, 20);
          glow(g, 0.18, 40, -86, 21, 2);
          horn(g, 51, -77, 0.9);
          for (const x of [-31, 17]) F(g, 0x2a2430, x, -12, 6, 12);
          clad(g, 'plank', shade(c, -0.16), -36, -32, 64, 10);
          F(g, shade(c, 0.2), -36, -32, 64, 1);
          for (const x of [-30, 18]) F(g, 0x2a2430, x, -24, 4, 10);
          clad(g, 'plank', c, -38, -17, 68, 9);
          F(g, shade(c, 0.34), -38, -17, 68, 2);
          F(g, shade(c, -0.45), -38, -9, 68, 2);
          if (q.bag !== 0) {
            // leather, older than the harbour, hung from the sign by its strap, with the round in it
            wire(g, 0x3a2016, 5, 38, -20, 50, -46, 62, -20);
            wire(g, 0x8a5430, 2.6, 38, -20, 50, -46, 62, -20);
            envelope(g, 40, -32, PAPER);
            envelope(g, 50, -29, 0xcfe0f4);
            shape(g, 0x2a1810, [34, -22, 66, -22, 68, -5, 62, 1, 38, 1, 32, -5]);
            shape(g, 0x8a5430, [36, -20, 64, -20, 66, -6, 60, -1, 40, -1, 34, -6]);
            shape(g, 0xb0744a, [36, -20, 64, -20, 65, -13, 57, -8, 43, -8, 35, -13]);
            glow(g, 0.22, 37, -20, 26, 2);
            dim(g, 0.22, 57, -7, 7, 6);
            F(g, 0x5a3420, 48, -12, 4, 8);
            F(g, 0xe9b44a, 47, -8, 6, 3);
          }
        }),
    },
    /** What there is to sit on, on the other side of the tree: a crate that had apples in it. */
    appleseat: {
      hw: 8,
      dep: 7,
      art: () =>
        th('appleseat', 24, 14, 3, g => {
          crate(g, 0, 0, 32, 16, 0xa8743f, 9);
          F(g, 0x6a8a4a, -13, -18, 26, 3);
          F(g, 0x8fb060, -13, -18, 26, 1);
        }),
    },
  });
  /** The boxes are tuned: seven notes going up, and the eighth is home. */
  const TUNE_ = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5];
  const ding = (i, v = 0.2) => {
    const f = TUNE_[i];
    Snd.tone(f, f * 0.998, 1.1, 'triangle', v);
    Snd.tone(f * 2.76, f * 2.75, 0.36, 'sine', v * 0.4);
    Snd.tone(f * 2, f * 2, 0.7, 'sine', v * 0.35);
    Snd.noise(0.02, 5200, 0.2, 0.9, 'highpass', 4200);
  };
  Object.assign(SFX, {
    /** Four of them, from the top of the Press House. */
    four: S => [0, 0.62, 1.24, 1.86].forEach(t => (S.tone(392, 390, 1.8, 'sine', 0.2, t), S.tone(784, 780, 1.1, 'triangle', 0.07, t), S.tone(1081, 1078, 0.7, 'sine', 0.05, t))),
  });

  /* ================================================ who is there ================================================ */
  const WATCH = { k: 'watch', g: '#e9b44a' },
    LETTER = { k: 'letter', c: '#fbf6e6', g: '#c0304a' },
    BOOTS = WEAPONS[STYLE[K].first].look;
  const QUICK = { skin: '#dba47c', hair: 'bob', hairC: '#dcd8e2', outfit: 'long coat', topC: '#2f62b4', top2: '#f3ead6', pants: '#2a3350', boots: '#2a2228', hat: 'officer', hatC: '#2f62b4', face: 'calm', acc: 'spectacles', build: 0.94, scale: 0.98 };
  const PERP = { id: 'perp', n: 'Perpetua Wend', t2: 'The post', look: OF(Object.assign({ wpn: null }, QUICK)) },
    KEEPS = OF(Object.assign({ wpn: WATCH }, QUICK)),
    SHOD = OF(Object.assign({ wpn: BOOTS, bag: 1 }, QUICK));
  const THOLE = { skin: '#b57a52', hair: 'bald', hairC: '#ece8ee', beard: 'full', outfit: 'vest', topC: '#7a8a4a', top2: '#b5573a', pants: '#6a5a46', boots: '#4a3a2c', face: 'sleepy', build: 1.1, scale: 1.03 };
  const EBEN = { id: 'eben', n: 'Eben Thole', t2: 'He mends gates', look: OF(Object.assign({ hat: 'wide', hatC: '#d9bf84', wpn: null }, THOLE)) },
    READS = OF(Object.assign({ hat: 'wide', hatC: '#d9bf84', wpn: LETTER }, THOLE)),
    BARE = OF(Object.assign({ wpn: { k: 'hat', c: '#d9bf84', g: '#7a8a4a' } }, THOLE)),
    HOME_ = OF(Object.assign({ wpn: LETTER }, THOLE));
  const pick = L => rnd.pick(L);
  /** Where he sits, measured from her bench: forty paces off, with a tree in between. */
  const FAR = [84, -20];
  const boxes = () => R.z.props.filter(p => p.k === 'highbox').sort((a, b) => a.i - b.i);
  const bench = () => R.z.props.find(p => p.k === 'postbench');
  /** Hang the bag up, or take it down. */
  const bagged = on => {
    const q = bench();
    if (q && q.bag !== on) {
      q.bag = on;
      q.pic = null;
    }
  };

  function gather(s) {
    const at = stage(K),
      X = s.bx,
      Y = s.by;
    bagged(1);
    for (const b of boxes()) {
      b.next = 0;
      b.upT = undefined;
    }
    if (at === 'spar') {
      person(K, Object.assign({}, PERP, { look: SHOD }), X + 34, Y + 34, { f: -1, act: 'poSwing' });
      person(K, EBEN, X + 8, Y + 6.4, { th: FACING, act: 'poRead', look: HOME_, holdW: 1 });
      return;
    }
    const m = person(K, PERP, X - 8, Y + 6.4, { th: FACING, act: at === 'done' ? 'poSitL' : 'poKnee' });
    if (at === 'done') person(K, EBEN, X + 8, Y + 6.4, { th: FACING, act: 'poRead', look: HOME_, holdW: 1 });
    else person(K, EBEN, X + FAR[0], Y + FAR[1] + 6.4, { th: FACING, act: 'sit' });
    return m;
  }

  /* ================================================ the round ================================================ */
  const LEN = 48, // seconds from a quarter to four until four
    HANG = 0.25, // how long it takes to post a letter up there
    MIN = LEN / 15;
  /** She turns the watch back, twice, and after that she holds the hands. */
  const FAST = [
    '“My watch is fast,” says Perpetua. “It has always been fast.”',
    '“It is not four on the OTHER side of the shell,” says Perpetua. “We have a minute or two.”',
    '“I am holding the hands,” says Perpetua. “It cannot be four while I am holding the hands.”',
  ];
  const HOW = ['', 'One band on the pole: one jump', 'Two bands: jump, and again at the top', 'Three bands: jump, again, and again'];

  /** Turn to the next box. */
  function aim(S) {
    const b = S.boxes[S.n];
    S.to = b ? { x: b.x, y: b.y + 5 } : null;
    if (b) b.next = 1;
  }
  /** The watch, as people say it. */
  function clock(S) {
    const m = Math.floor(45 + S.sec / MIN - S.back);
    return `${m >= 60 ? 4 + Math.floor(m / 60) - 1 : 3}:${String(m % 60).padStart(2, '0')}`;
  }
  /** Somebody who was not expecting the post from above. */
  function remark(S, b) {
    const L = R.ents.filter(e => e.kind === 'npc' && !e.pet && !e.hidden && !e.gone && !e.school && dist(e, b) < 105);
    if (!L.length || rnd() < 0.3) return;
    say(pick(L), pick(['Is that the POST?', 'She never did THAT.', 'Mind the washing!', 'That is for next door!', 'It is not even four!', 'Up THERE? In THOSE?', 'I could have come down for it.', 'Somebody is doing the round!']), 2.2);
  }
  /** Into the slot. */
  function posted(S) {
    const b = S.at.b,
      i = S.n++;
    S.know[b.n] = 1;
    b.next = 0;
    b.upT = R.t;
    S.lab = { t: 0, n: BOX[i][3], s: BOX[i][4] };
    ding(i);
    Snd.play('page');
    later(0.07, () => Snd.play('click'));
    hitstop(0.05);
    shake(1.2);
    VFX.add({ k: 'ring', x: b.x, y: b.y + 2, z: HIGH[b.n], r: 26, dur: 0.3, c: '#ffe08a' });
    burst(b.x, b.y + 3, HIGH[b.n] + 2, ['#f6efdc', '#ffe08a', '#7fa8e8'], 9, 70, { g: 190 });
    aim(S);
    remark(S, b);
  }
  /** The sheep that owned the mill. It has never got over the post, and it is a good deal quicker than it looks. */
  function miller(S, dt) {
    const e = S.mill,
      p = R.p;
    if (!e || e.gone || dt <= 0) return;
    const d = dist(e, p);
    if (e.chew > 0) {
      e.chew -= dt;
      e.bo.graze = 1;
      return;
    }
    e.bo.graze = 0;
    if (S.n >= BOX.length || S.t < 2.5) return;
    if (d > 13) walkTo(e, p.x, p.y, d < 60 ? 62 : 80, dt);
    else if (p.z < 4 && p.st === 'idle' && !S.at && S.t > (e.full || 0)) {
      // it has had a corner of somebody's news
      e.chew = 2.8;
      e.full = S.t + 7;
      S.sec += MIN;
      Snd.play('baa');
      Snd.play('page');
      burst(p.x, p.y + 1, 12, ['#f6efdc', '#e8dcc0'], 8, 60, { g: 160 });
      num(p.x, p.y, 46, 'A minute!', '#ff9a7a');
      if (!S.ate) toast('It has eaten a corner. That will be a minute, while you find the end of the sentence.');
      S.ate = 1;
    }
  }
  /** Learning to be up there: the first time a pole needs another jump, the moment for it waits. */
  function lesson(S, b) {
    const p = R.p;
    S.cue = '';
    if (S.know[b.n] || hypot(p.x - b.x, (p.y - b.y) * 1.2) > 30) {
      if (S.held) S.held = R.slowT = 0;
      return;
    }
    if (p.z <= 0) S.cue = 'jump';
    else if ((p.jumps | 0) < b.n && p.vz < 46) {
      S.cue = 'jump';
      if (S.hang < 8 && p.vz > -140) {
        S.hang += S.real;
        S.held = 1;
        R.slow = 0.02;
        R.slowT = 0.2;
      }
    }
    if (!S.cue && S.held) {
      S.held = 0;
      R.slow = 1;
      R.slowT = 0;
    }
  }

  KIND.post = {
    away: 'Put the bag down',
    view: 240,
    only: ['stick', 'jump', 'dodge', 'guard'],
    start(S) {
      const p = R.p,
        z = S.again ? 1 : 0;
      Object.assign(S, { boxes: boxes(), n: 0, sec: 0, back: 0, late: 0, at: null, know: [0, z, z, z], hang: 0, held: 0, touch: 0, up: 0, lab: null, ate: 0, seen: 0, to: null });
      for (const b of S.boxes) {
        b.next = 0;
        b.upT = undefined;
      }
      const t = R.z.info.orchardback.spots.town;
      S.mill = R.ents.find(e => e.pet === 'sheep' && !e.gone);
      if (!S.mill) {
        const C = CRITTER.sheep;
        S.mill = mkEnt({ kind: 'npc', team: 'neutral', pet: 'sheep', n: C.n, cre: C.cre, isl: 'orchardback', x: t.x + 144, y: t.y + 176, hx: t.x + 144, hy: t.y + 157, home: 32, spd: C.spd, rad: C.rad, shade: C.shade, big: 1, f: -1, C, bo: { c: C.c[0] } });
        R.ents.push(S.mill);
      }
      S.mill.led = 1;
      S.mill.chew = S.mill.full = 0;
      p.look = Object.assign({}, G.look, { bag: 1 });
      aim(S);
    },
    *run(S) {
      const p = R.p;
      while (S.n < BOX.length) yield;
      // the last flag is up: down first, and then it can be four o'clock
      for (const t0 = S.t; p.z > 0 && S.t - t0 < 3; ) yield;
      yield 0.35;
      ding(7, 0.24);
      later(0.12, () => ding(4, 0.12));
      p.pose = 'cheer';
      p.at = 0;
      yield 1.1;
      p.pose = null;
    },
    every(S, dt) {
      const p = R.p,
        b = S.boxes[S.n];
      if (S.lab) S.lab.t += S.real;
      if (!p.look.bag) p.look = Object.assign({}, G.look, { bag: 1 });
      // how often the ground has been touched since the first letter
      if (p.z > 0) S.up = 1;
      else if (S.up) {
        S.up = 0;
        if (S.n && b) S.touch++;
      }
      miller(S, dt);
      // the taller poles are looked up at from their foot
      S.tall = b && hypot(p.x - b.x, p.y - b.y) < 84 ? HIGH[b.n] + 40 : 0;
      if (!b) return void (S.cue = '');
      S.sec += dt;
      if (!S.again && S.late < 3 && 45 + S.sec / MIN - S.back >= 60) {
        // she has never been late, and is not going to start now
        S.back += S.late < 2 ? 6 : 1e3;
        toast(FAST[S.late++]);
        Snd.play('click');
      }
      if (S.back > 500) S.back = 45 + S.sec / MIN - 59.5; // held
      const m = S.eben;
      if (m && !S.seen && !S.again && S.n && dist(m, p) < 130) {
        S.seen = 1;
        say(m, 'That is the bag. That is not Perpetua.', 3);
      }
      if (G.wk() !== K) {
        arm(K);
        say(S.perp, 'The BOOTS. You cannot do it in anything else.', 2.4);
      }
      if (S.at) return;
      lesson(S, b);
      if ((p.st === 'idle' || p.st === 'dodge') && p.z > HIGH[b.n] - 40 && p.z < HIGH[b.n] - 3 && hypot(p.x - b.x, (p.y - b.y - 3) * 1.2) < 21) {
        // arrived
        const s = p.x < b.x ? -1 : 1;
        S.at = { b, t: 0, s, x0: p.x, y0: p.y, z0: p.z, x: b.x + s * 8.5, y: b.y + 3, z: HIGH[b.n] - 25, up: 0 };
        b.inT = R.t;
        b.inS = s;
        S.cue = '';
        S.held = 0;
        R.slow = 1;
        R.slowT = 0;
        Object.assign(p, { st: 'idle', t: 0, mv: null, vx: 0, vy: 0, mx: 0, my: 0, f: -s, th: s > 0 ? Math.PI + 0.35 : -0.35, pose: 'poPost', at: 0, mvN: (p.mvN || 0) + 1, flip: null });
        Snd.play('dash');
      }
    },
    /** For a quarter of a second there is nothing under you, and it does not matter. */
    hold(S, p, dt, mvv) {
      const a = S.at;
      if (!a) return false;
      a.t += dt;
      const u = smooth(Math.min(1, a.t / 0.09));
      p.x = lerp(a.x0, a.x, u);
      p.y = lerp(a.y0, a.y, u);
      p.z = lerp(a.z0, a.z, u);
      p.vz = 0;
      if (!a.up && a.t >= 0.11) {
        a.up = 1;
        posted(S);
      }
      if (a.t < HANG) return true;
      // and off it again, wherever the stick points
      S.at = null;
      p.pose = null;
      p.th = undefined;
      p.vz = 186;
      p.jumps = 1;
      p.leg = '';
      p.flip = mvv.m > 0.3 && mvv.x * a.s < 0 ? 'flip' : 'flipb';
      p.flipT = R.t;
      p.mx = mvv.x * TUNE.sprint;
      p.my = mvv.y * TUNE.sprint;
      p.run = mvv.m > 0.7 ? 1 : 0;
      VFX.dust(p.x, p.y, 2, 40);
      Snd.play('jump2');
      return false;
    },
    stop(S) {
      const p = R.p;
      p.look = G.look;
      if (S.mill) {
        S.mill.led = 0;
        S.mill.chew = 0;
      }
      for (const b of S.boxes) b.next = 0;
      R.slow = 1;
    },
    track(S) {
      const b = S.boxes[S.n];
      return ['The Four O’Clock', `${S.n} of ${BOX.length} posted. ${clock(S)} by her watch`, b ? HOW[b.n] : 'That is the round'];
    },
    draw(S, show, sx, sy, txt, d, sign) {
      const p = R.p,
        b = S.boxes[S.n],
        now = performance.now() / 1000,
        W = innerWidth * d,
        H = innerHeight * d;
      if (b && !S.at) {
        const x = sx(b.x),
          y = sy(b.y - HIGH[b.n] - 20 - Math.abs(Math.sin(now * 4)) * 3),
          in_ = x > 20 * d && x < W - 20 * d && y > -10 * d && y < H - 40 * d;
        // one hook for every jump it takes
        if (in_) for (let i = 0; i < b.n; i++) show(sign('jump', 20, i < (hypot(p.x - b.x, p.y - b.y) < 34 ? p.jumps | 0 : 0) ? '#8fd86a' : '#ffe08a'), x + (i - (b.n - 1) / 2) * 19 * d, y);
        if (hypot(p.x - b.x, p.y - b.y) > 70) {
          const a = Math.atan2(b.y - p.y, b.x - p.x);
          show(arrow(a, d), sx(p.x + Math.cos(a) * 36), sy(p.y - p.z * 0.9 - 14 + Math.sin(a) * 30), 1, 0.92);
        }
      }
      if (S.cue) show(txt(word(p.z <= 0 ? 'Jump!' : (p.jumps | 0) > 1 ? 'And again!' : 'Again!', 'Space'), 26, '#ffe08a'), sx(p.x), b ? sy(b.y - HIGH[b.n] - 34) : sy(p.y - p.z - 50), 1 + Math.sin(now * 11) * 0.06);
      const L = S.lab;
      if (L && L.t < 3) {
        // who it was for, and what it was
        const tall = H > W,
          a = clamp(L.t * 9, 0, 1) * clamp((3 - L.t) * 4, 0, 1) * (S.cue ? 0.25 : 1),
          y = (tall ? 0.6 : 0.755) * H + (1 - clamp(L.t * 9, 0, 1)) * 10 * d,
          n = txt(L.n, 19, '#ffe08a'),
          s = txt(L.s, tall ? 14 : 15, '#f6efdc', BODY);
        show(n, W / 2, y, 1, a);
        show(s, W / 2, y + 21 * d, Math.min(1, (W - 12 * d) / s.width), a);
      }
    },
  };
  const arrows = new Map();
  /** An arrow, one for each of 32 ways. */
  function arrow(a, d) {
    const k = ((Math.round((a / TAU) * 32) % 32) + 32) % 32,
      key = k + '|' + d;
    let c = arrows.get(key);
    if (c) return c;
    c = mkCanvas(Math.ceil(30 * d), Math.ceil(30 * d));
    const g = c.getContext('2d');
    g.translate(15 * d, 15 * d);
    g.rotate((k / 32) * TAU);
    g.scale(d, d);
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(10, 0);
    g.lineTo(-6, 8);
    g.lineTo(-2.4, 0);
    g.lineTo(-6, -8);
    g.closePath();
    g.lineWidth = 5;
    g.strokeStyle = '#0a1822';
    g.stroke();
    g.fillStyle = '#ffe08a';
    g.fill();
    if (arrows.size > 64) arrows.clear();
    arrows.set(key, c);
    return c;
  }

  /** Take the bag. */
  function round(again) {
    const m = cast('perp'),
      s = spot(K),
      p = R.p;
    if (!m || busy(m) || R.cine || !arm(K)) return;
    runCine(
      function* () {
        UI.bars(true);
        R.ents = R.ents.filter(c => c.kind !== 'crew');
        R.focus = { x: s.bx + 6, y: s.by, art: 1 };
        yield* walkIn(p, s.bx + 26, s.by + 20, 110);
        p.f = -1;
        p.act = 'raise';
        bagged(0);
        p.look = Object.assign({}, G.look, { bag: 1 });
        Snd.play('sheath');
        m.look = KEEPS;
        m.holdW = 1;
        m.act = 'poWatch';
        yield 0.5;
        p.act = null;
        yield* speak(m, again ? 'A quarter to. I have my eye on the hands.' : 'It is a quarter to four. I do not care what the sun says.', again ? 1.2 : 2);
        p.pose = 'ready';
        p.at = 0;
        yield 0.3;
        p.pose = null;
        ding(0, 0.12);
        FEAT.begin('post', {
          perp: m, eben: cast('eben'), again,
          win: again ? tally : aftermath,
          lose() {
            restage(K);
            say(cast('perp'), 'It will keep until a quarter to. It is always a quarter to, sooner or later.', 3.4);
          },
        });
      },
      { can: 1 },
    );
  }

  /* ================================================ what comes of it ================================================ */
  const LET = 's_kicks.b';
  /** Seven are up. There is something left at the bottom of the bag. */
  function aftermath(S) {
    const p = R.p;
    if (!G.flags.round || S.sec < G.flags.round) G.flags.round = Math.round(S.sec);
    tell(K, 'feat');
    restage(K);
    bagged(0);
    for (const b of boxes()) b.upT = -9;
    const last = S.boxes[BOX.length - 1],
      at = freeSpot(R.z, last.x + 14, last.y - 46);
    runCine(
      function* () {
        UI.bars(true);
        UI.fade(1);
        yield 0.35;
        // out from between the houses, where there is light to read by
        Object.assign(p, { x: at.x, y: at.y, z: 0, vx: 0, vy: 0, th: 1.05, f: 1 });
        R.focus = p;
        R.zoomT = 1.35;
        p.look = Object.assign({}, G.look, { bag: 1 });
        yield 0.1;
        UI.fade(0);
        yield 0.5;
        // the hand goes in, and stops
        p.act = 'poFind';
        yield 0.9;
        Snd.play('page');
        p.look = Object.assign({}, G.look, { bag: 1, wpn: LETTER });
        p.holdW = 1;
        R.zoomT = 1.9;
        p.act = 'poLook';
        yield 1.7;
        UI.bars(false);
        later(0.05, () =>
          UI.talk({
            n: 'The eighth letter',
            t: 'At the bottom of the bag',
            s: '“E. THOLE.” No house, and no box. Across one corner somebody has written NOT KNOWN, and under it NOT KNOWN again, and again, in smaller and smaller letters, until the corner is quite black. It is the same neat hand as the address.',
            o: [
              {
                t: 'Ask Perpetua about it',
                f() {
                  p.holdW = 0;
                  p.th = undefined;
                  p.act = null;
                  p.look = G.look;
                  toast('A letter for E. Thole, not known');
                },
              },
            ],
          }),
        );
      },
      { can: 1 },
    );
  }
  /** He goes round the tree. It has taken him nineteen years, and it takes him ten seconds. */
  function meeting() {
    const e = cast('eben'),
      m = cast('perp'),
      s = spot(K),
      X = s.bx,
      Y = s.by,
      p = R.p;
    G.done[LET] = 0;
    runCine(
      function* () {
        UI.bars(true);
        R.focus = e;
        R.zoomT = 1.7;
        if (dist(p, e) < 40) yield* walkIn(p, X + FAR[0] + 34, Y + FAR[1] + 26, 80);
        p.f = -1;
        e.look = READS;
        e.holdW = 1;
        e.act = 'poRead';
        yield 2.6;
        e.look = EBEN.look;
        e.act = 'poRise';
        yield 1.45;
        e.act = null;
        e.th = undefined;
        e.f = 1;
        yield* speak(e, 'Is my collar straight?', 1.6);
        R.zoomT = 1.15;
        yield* along(e, [[X + FAR[0] - 16, Y + 22], [X + 40, Y + 36], [X + 27, Y + 18]], 44);
        e.f = -1;
        R.focus = { x: X + 4, y: Y + 2 };
        R.zoomT = 1.95;
        yield 0.5;
        e.act = 'soHat';
        yield 0.86;
        e.look = BARE;
        e.holdW = 1;
        yield 1.3;
        e.act = 'soHum';
        yield* speak(e, 'I have had a letter.', 1.8);
        m.act = 'poSitL';
        yield 0.5;
        yield* speak(m, '...Have you.', 1.5);
        yield* speak(e, 'It says it will be fine until Thursday.', 2.1);
        yield* speak(m, 'It generally is.', 1.7);
        yield 0.9;
        yield* speak(e, 'Is anybody sitting there?', 1.8);
        yield 0.7;
        yield* speak(m, 'Not for nineteen years.', 2.2);
        e.act = null;
        yield* walkIn(e, X + 8, Y + 9, 22);
        e.y = Y + 6.4;
        e.th = FACING;
        e.act = 'poSitR';
        yield 1.9;
        Snd.play('four');
        yield 2.9;
        yield* speak(m, 'Four o’clock.', 1.6);
        yield* speak(e, 'So it is.', 1.7);
        yield 1.5;
        UI.fade(1);
        yield 0.7;
        tell(K, 'word');
        restage(K);
        p.x = X + 14;
        p.y = Y + 62;
        p.th = undefined;
        yield 0.2;
        UI.fade(0);
        yield 0.5;
        later(0.05, () => say(cast('perp'), 'You. In my boots. Come here a moment.', 4));
      },
      { can: 1 },
    );
  }
  function tally(S) {
    const sec = Math.round(S.sec),
      best = G.flags.round | 0,
      day = 's_kicks@' + dayOf(),
      T_ = `${S.touch} ${S.touch === 1 ? 'time' : 'times'}`;
    restage(K);
    const m = cast('perp');
    if (!best || sec < best) {
      G.flags.round = sec;
      toast(`The round in ${sec} seconds, and that is a new best`, 'big');
      Snd.play('level');
    } else toast(`The round in ${sec} seconds. The best is ${best}`);
    useXp(K, clamp(Math.round(36 - sec * 0.5), 6, 28));
    if (!G.done[day]) {
      G.done[day] = 1;
      giveCoin(clamp(Math.round(32 - sec * 0.45), 5, 24) * (4 + G.lvl));
      say(m, 'From the postage. Nobody has ever asked me what becomes of the postage.', 3.4);
    } else say(m, S.touch < 4 ? `You came down ${T_}. I counted. I have never had fewer than three, and one of those was a goose.` : `You came down ${T_}. I counted. The ground is for people with nothing to deliver.`, 4);
  }
  /** It was never the knee. */
  function dance(again) {
    const m = cast('perp'),
      s = spot(K),
      p = R.p;
    if (!m || busy(m) || R.cine) return;
    // on the open side of the square, out of reach of the furniture
    runCine(function* () {
      UI.fade(1);
      yield 0.4;
      R.ents = R.ents.filter(c => c.kind !== 'crew');
      const x = s.bx + 62,
        y = s.by + 32;
      Object.assign(m, { x: x + 30, y, hx: x + 30, hy: y, f: -1, th: undefined, act: null, look: SHOD });
      Object.assign(p, { x: x - 30, y, f: 1, vx: 0, vy: 0, th: undefined });
      SCHOOL.clearFor({ x, y });
      PLAY.gather({ x, y });
      R.focus = { x, y: y - 4 };
      yield 0.15;
      UI.fade(0);
      yield 0.5;
      yield* speak(m, again ? 'Hold my watch, Eben.' : 'Eben, hold my watch.', 1);
      yield* speak(m, again ? 'Mind the left.' : 'Fifty-one years of dogs. Mind the left.', again ? 0.8 : 1.4);
      later(0.05, () => match(again));
    });
  }
  function match(again) {
    const m = cast('perp');
    if (!m) return;
    spar(
      K,
      PERP.n,
      [{ e: m, n: PERP.n, look: SHOD, type: 'hornpiper', k: 4.7, sit: 'Oh, that was LOVELY.' }],
      {
        dmg: 0.8,
        wake: 'You come round on a blue bench, with a stamp on your forehead. It has been cancelled.',
        lose: () => say(cast('perp'), 'You were standing on the ground. I cannot think why.', 3.2),
        win() {
          if (again) return void say(cast('perp'), pick(['Same time on Monday. I shall write it down. I shall post it to you.', 'Now I really do have a knee.']), 3.2);
          chat(
            [
              [PERP, 'There. I felt that in both knees, and they are both mine.', 'Here are your boots back'],
              [PERP, 'Keep them. I have somewhere to sit.', 'And the four o’clock?'],
              [EBEN, 'It went by at one minute to. I was watching. I am always watching.', 'You never said'],
              [EBEN, 'Nobody writes to me. I thought: well, she would know.'],
            ],
            () => {
              raise(K, 2);
              tell(K, 'spar');
              restage(K);
            },
          );
        },
      },
    );
  }

  /* ---------- and post for the captain ---------- */
  /** Has that story been told, and did it end that way? */
  const did = (id, i) => () => {
    const q = G.quests[id];
    return !!q && !!q.done && (i === undefined || q.pick === i);
  };
  const MAIL = {
    gannets: [() => stage('twin') === 'done', 'Gill and Finn Gannet, Tombola', '“The act is back. We miss somebody twice a night. He would like me to say that he misses NEARER. He does not. Yours, G.” And, in another hand: “I do. F.”'],
    soup: [() => stage('buckler') === 'done', 'Marjoram Stock, Cinderquay', '“There was one over on Tuesday. I have put it in a jar, with your name on it. Harl did the lid. Nobody can open it now.”'],
    brine0: [did('i_brinehook', 0), 'The dockers, Brinehook', '“We have weighed the harbour master. He came out short.”'],
    brine1: [did('i_brinehook', 1), 'The harbour office, Brinehook', '“Our thumb is well, and sends its regards.”'],
    sheep0: [did('i_thistledown', 0), 'A shepherd, Thistledown', '“They let me do the counting now. I always get four hundred and one. I have not told them which one I am.”'],
    sheep1: [did('i_thistledown', 1), 'Number 401, care of the Ledger', '“Baa.”'],
    house0: [did('i_tombola', 0), 'The house, Tombola', '“We have found an IOU that you missed. It says ONE APPLE. Everybody is very worried.”'],
    house1: [did('i_tombola', 1), 'The house, Tombola', '“You have won again. We did not play. You just have.”'],
    light0: [did('i_lanternfen', 0), 'The marsh folk, Lanternfen', '“Your star is out tonight. We have corrected the spelling. It is now wrong in a different way.”'],
    light1: [did('i_lanternfen', 1), 'The marsh folk, Lanternfen', '“There is a dark place over the marsh, about the size of your coat. No hurry.”'],
    whistle0: [did('i_cinderquay', 0), 'The furnace floor, Cinderquay', '“It is very quiet at six o’clock. Eleven of us have taken up fishing. None of us can do it.”'],
    whistle1: [did('i_cinderquay', 1), 'The furnace floor, Cinderquay', '“We are warm, and we are paid. Now and then somebody looks at the whistle, and then somebody gives him a biscuit.”'],
    turtle: [did('i_orchardback'), 'No name, and no stamp', 'A leaf the size of a tablecloth. There is nothing written on it, but somebody has bitten the corner off, very neatly. The bite is as wide as a door.'],
    duke0: [did('i_vireglass', 0), 'The other Duke, Vireglass', '“.erus eb ot ,yadseuT no kcab emac I .llits mraw si tI” You hold it up to the window. “It is warm still. I came back on Tuesday, to be sure.”'],
    duke1: [did('i_vireglass', 1), 'The Duke of Vireglass', '“I looked in the glass today and there was nobody there. I find I miss being disagreed with.”'],
    lamp0: [did('i_hollowpine', 0), 'A house on Hollowpine', '“I have moved the lamp to the kitchen window. It is a better light to sew by, and he would have wanted the use of it.”'],
    lamp1: [did('i_hollowpine', 1), 'A house on Hollowpine', '“The eleventh is still lit. She trims it herself. She asked me who you were, and I said: somebody passing.”'],
    form0: [did('i_paperwick', 0), 'The Gull’s Word, Paperwick', '“We sold out twice. They have issued a Form Thirteen, for apologies. We are told there is a queue to sign it.”'],
    form1: [did('i_paperwick', 1), 'The Office of Forms, Paperwick', '“The enclosed form was to be returned by yesterday. If there is no form enclosed, please return that instead.”'],
    drum0: [did('i_kettledrum', 0), 'The old drummers, Kettledrum', '“We leave the fifth one out every night. The children run through it.”'],
    drum1: [did('i_kettledrum', 1), 'The old drummers, Kettledrum', '“The door is still open. We have put down a mat.”'],
    debt0: [did('i_gloamharbour', 0), 'Mother Farthing, Gloamharbour', '“You owe me. No. I owe you. I have lost the paper. Come and have soup.”'],
    debt1: [did('i_gloamharbour', 1), 'Mother Farthing, Gloamharbour', '“We are even. I have not slept for a week. Owe me SOMETHING.”'],
  };
  const today = () => 's_kicks.m@' + dayOf();
  /** Anything for me? One a day, from somebody you have met; and when they have all written, one from nearer home. */
  function mail(m) {
    const got = G.flags.mail || (G.flags.mail = {});
    if (G.done[today()]) return void say(m, 'It is once a day. That is what makes it post.', 3);
    const k = Object.keys(MAIL).find(k => !got[k] && MAIL[k][0]()) || (got.wend ? '' : 'wend');
    if (!k) return void say(m, 'Nothing today. That is news as well, in its way.', 3);
    got[k] = 1;
    G.done[today()] = 1;
    Snd.play('page');
    const L = MAIL[k] || [0, 'P. Wend, the blue bench', '“Dear Captain. It is fine here. There may be some rain on Thursday. Yours, P. W.”'];
    UI.talk({
      n: L[1],
      t: 'A letter for you',
      s: L[2],
      o: [
        {
          t: 'Keep it',
          f() {
            if (k === 'wend') return void say(m, 'I thought you ought to have one from here.', 3.4);
            say(cast('eben') || m, pick(['She does not read them. She says she can tell from the corners.', 'It is a good thing, a letter. I have nine hundred.', 'You should answer it. I am told it is better if one answers.']), 3.4);
          },
        },
      ],
    });
  }

  /* ================================================ what they say ================================================ */
  function talk(e) {
    const s = stage(K),
      has = G.done[LET],
      m = cast('perp'),
      b = cast('eben');
    if (e.go) return;
    if (e === b) {
      if (s === 'word' && has)
        return chat(
          [
            [EBEN, 'It went by, but it was not HER. She has not been late in fifty-one years. Is she ill?', 'It is her knee', 'There is a letter for you'],
            [EBEN, 'For ME? No, no. There is some mistake. Nobody writes to me.', '“E. Thole”'],
            [EBEN, 'That is... yes. That is how it is spelled.', 'What does it say?'],
            [EBEN, 'That there was a little rain on Thursday. And that the gate is holding up very well.', 'There are nine hundred and eighty-seven more of them'],
            [EBEN, '...ALL about the weather?', 'All about the weather'],
            [EBEN, 'It was blowing the day I did that gate. She stood there and held the nails. She said, it will be fine by Thursday. I come and sit here at four o’clock, to see if she was right.', 'For nineteen years?'],
            [EBEN, 'Well. It goes by at four. I like to see it go by.', 'She is on the other side of this tree'],
            [EBEN, 'I KNOW where she is. I did not know there was a LETTER.'],
          ],
          meeting,
        );
      if (s === 'done' || s === 'spar')
        return UI.talk({
          n: EBEN.n, t: s === 'done' ? 'He is on the four hundredth' : EBEN.t2, look: EBEN.look,
          s: pick([
            'I have answered the first one. I said: yes, it did rain.',
            'I am up to the spring of the ninth year. It was a wet one. She put a drawing of a puddle.',
            'I said she should have knocked. She said I should have. We are agreed about the gate.',
            'It is a good bench, this. I do not know why I never tried it.',
          ]),
          o: [{ t: 'How is the gate?', f: () => say(e, 'Holding up very well. It says so here, every week.', 3.4) }, { t: 'Goodbye' }],
        });
      return void say(e, s === 'word' ? 'It has gone four. She has not come by. She ALWAYS comes by.' : pick(['You are standing where the four o’clock goes by. Would you mind? ...Thank you.', 'Me? No. Nobody writes to me. I only like to see it go past.', 'It is a good place to sit. It is on the way to everywhere.']), 4);
    }
    if (e !== m) return;
    if (s === 'new' || s === 'met')
      return chat(
        [
          [PERP, 'I am not late. I have never been late. I am sitting down.', 'Late for what?', 'Are you all right?'],
          [PERP, 'For the four o’clock. Fifty-one years I have taken the post round this town, and at four it is round. Today it is in that bag, and I am on this bench. It is the KNEE.', 'Is it far, the round?'],
          [PERP, 'It is not far. It is UP. Seven letters, seven boxes, and you will have seen where they keep the boxes.', 'Why are they so high?'],
          [PERP, 'A sheep ate a will. It owned the mill for a fortnight before anybody could prove otherwise. It was very well run. But people felt there was a principle in it, and up they went, and they greased the poles.', 'Then how do you climb them?'],
          [PERP, 'You do not CLIMB to a box. You arrive at it. Once off the ground, and once off nothing at all. In these, once more for luck.', 'In what?'],
          [PERP, 'In the boots. Fifty-one years of iron, and never one blister. That is a lie, but it is an official one.', 'Let me take it round', 'Put the boots on'],
        ],
        () => {
          meet(K);
          hand(K, () => say(cast('perp'), 'Well, they fit. Pick up the bag when you are ready, and mind the sheep.', 4));
        },
      );
    if (s === 'feat')
      return UI.talk({
        n: PERP.n, t: PERP.t2, look: PERP.look,
        s: 'Look at the bands on the pole: one, two or three, and that is how often you leave the ground. Take the second at the top of the first, when you have stopped going up and have not thought about coming down. And mind the sheep. He has never got over the mill.',
        o: [{ ic: K, t: 'Take the bag', f: () => round() }, { t: 'Not yet' }],
      });
    if (s === 'word') {
      if (has) return void say(m, 'Just round the tree. Do not RUN. ...You could run a little.', 3.6);
      return chat(
        [
          [PERP, 'I heard the bell. Seven, and not a minute late. ...What is that you have there?', 'There was an eighth letter'],
          [PERP, 'That one comes back. It says so on the corner. Not known.', 'That is your handwriting'],
          [PERP, '...It is a very common hand.', 'On the address as well', 'Who is E. Thole?'],
          [PERP, 'He mended my gate, and he would not take anything for it. One ought to write and say thank you. And then it was the next week, and one ought to write and say why one had not.', 'And after that?'],
          [PERP, 'After that it was mostly the weather. I write it on the Sunday, on the Monday I take it round, and on the Tuesday it comes back. I am always a little relieved. The rest of them are under the string.', 'How many are there?'],
          [PERP, 'It is nineteen years. I have not counted. There are nine hundred and eighty-eight.', 'Where does he live?'],
          [PERP, 'He is on the other side of that tree.', '...THAT tree?'],
          [PERP, 'He sits there at four o’clock. I can get a letter to the top of a three-band pole in a gale. I cannot do that one. It is the knee.', 'Give it to me', 'I know where the tree is'],
        ],
        () => {
          G.done[LET] = 1;
          Snd.play('page');
          toast('Nine hundred and eighty-eight letters for Eben Thole');
          say(cast('perp'), 'Do not say it is from me. ...It says it is from me.', 4);
        },
      );
    }
    if (s === 'spar')
      return chat(
        [
          [PERP, 'It was never the knee.', 'I had wondered'],
          [PERP, 'Every Monday for nineteen years I have stood behind that tree with a letter in my hand, and my legs would not go. Today they went. I should like to see what else they will do, before they change their minds.', 'Is that a challenge?'],
          [PERP, 'It is a STRETCH. I have another pair of boots. One always has another pair, in the post.', 'Show me, then', 'Let me get my breath'],
        ],
        j => !j && dance(),
      );
    const best = G.flags.round | 0;
    UI.talk({
      n: PERP.n, t: 'The post, mostly sitting down', look: PERP.look,
      s: pick([
        'There is a boy who does it on Tuesdays now. He uses a LADDER. I have said nothing. I have said nothing very loudly.',
        'We sat here all yesterday afternoon, and nobody needed anything delivered.',
        'He writes back now. He lives forty paces away and he puts a stamp on it. I had to stand up to fetch it.',
      ]),
      o: [
        { ic: K, t: best ? `Take the round (best: ${best} seconds)` : 'Take the round', f: () => round(1) },
        { ic: 'fists', t: 'Spar, boots on', f: () => dance(1) },
        { ic: 'news', t: 'Any post for me?', f: () => mail(cast('perp')) },
        { ic: 'eye', t: 'Any advice?', f: () => advice(e, K, 'eben') },
        ...LAST.offer(e, K),
        { t: 'Goodbye' },
      ],
    });
  }

  SCHOOL.add(K, {
    isl: 'orchardback',
    n: 'The Four O’Clock',
    d: 'The postwoman of Orchard-on-the-Back has not been late in fifty-one years. It is nearly four, and she is sitting down.',
    r: { xp: 800, coin: 320 },
    steps: [['met', 'Find the postwoman of Orchard-on-the-Back'], ['feat', 'Take the post round before four o’clock'], ['word', 'There is an eighth letter. Find out who it is for'], ['spar', 'Find out what was the matter with Perpetua’s knee']],
    hint: 'Boots, is it? There is a postwoman on Orchard-on-the-Back whose boxes hang three men high. Fifty-one years, and nobody has ever seen her with a ladder. Ask HER.',
    rumour: 'The letter boxes on Orchard-on-the-Back are hung three men high, on account of a sheep. And still the four o’clock is round by four. You want to ask yourself how.',
    shun: ['That is the POST. You do not touch the post.', 'Leave it. My mother writes to me through her.', 'Not there. She knows where I live.'],
    tips: [
      ['The second jump belongs to the first. Take it at the top, when you have stopped going up and have not yet thought about coming down.', 'She says the same about gates.'],
      ['Heads are as good as stairs. Come down on one with both heels, and you are up again before he has taken his hat off.', 'I always take mine off in good time.'],
      ['Do not kick at a door that somebody is holding shut. Go over it, and deliver at the back.', 'It is a very good back door. I hung it.'],
      ['Knock, knock, and then the heel, and up they go; and then you go up after them. It is only manners to see a thing delivered.', 'I was sent for by post. I went at once. It took nineteen years.'],
    ],
    /** On the grass beside the great tree, with the boxes all round the town. */
    sow(z, id) {
      const t = z.info[id].spots.town,
        x = t.x - 50,
        y = t.y + 30;
      put(z, id, 'postbench', x, y, { act: 'school' });
      put(z, id, 'appleseat', x + FAR[0], y + FAR[1]);
      BOX.forEach(([a, b, n], i) => put(z, id, 'highbox', t.x + a, t.y + b, { n, i, light: 34, lz: HIGH[n] - 9 }));
      z.info[id].spots.school = { x: x + 4, y: y + 30, bx: x, by: y };
    },
    cast: gather,
    wants: e => e.who === (stage(K) === 'word' && G.done[LET] ? 'eben' : 'perp'),
    prop: 'postbench',
    label: () => 'Look in the bag',
    use() {
      const s = stage(K);
      UI.talk({
        n: 'The mailbag',
        s:
          s === 'done' || s === 'spar'
            ? 'It smells of leather, and rain, and other people’s kitchens. There is a long piece of string at the bottom of it, with nothing tied up in it any more.'
            : s === 'word'
              ? 'There is nothing in it now but a long, flat bundle, tied up with string. It looks as if it had been there for years.'
              : 'Seven letters, in the order of the round. Under them is something long and flat, tied up with string, that has been there for so long that the leather has gone round it.',
        o: [{ t: 'Step back' }],
      });
    },
    talk,
  });

  const SEAT = { r: [-2, 0, -6], a: [5, 2, 0, 0], b: [5, -2, 0, 0] },
    seat = o => Object.assign({}, SEAT, o);
  Object.assign(ANIM, {
    /* there is nothing the matter with it, and she rubs it all the same; and then she looks along the road */
    poKnee: { d: 7, loop: 1, k: [
      [0, seat({ t: [17, 0, 6], h: [4, 20], R: [-10, -50, 0.84], L: [44, -46, 0.86] })],
      [0.07, seat({ t: [19, 0, 8], h: [4, 22], R: [-4, -54, 0.88], L: [50, -50, 0.88] })],
      [0.14, seat({ t: [17, 0, 5], h: [4, 20], R: [-14, -47, 0.82], L: [42, -44, 0.86] })],
      [0.21, seat({ t: [19, 0, 8], h: [4, 22], R: [-4, -54, 0.88], L: [50, -50, 0.88] })],
      [0.28, seat({ t: [17, 0, 5], h: [4, 18], R: [-14, -47, 0.82], L: [42, -44, 0.86], ex: 3 })],
      [0.4, seat({ t: [2, 0, 0], h: [0, -4], R: [16, -46, 0.8], L: [-16, -46, 0.8] })],
      [0.5, seat({ t: [3, 0, -8], h: [-46, 0], R: [16, -46, 0.8], L: [-16, -46, 0.8] })],
      [0.66, seat({ t: [3, 0, -8], h: [-50, 0], R: [16, -46, 0.8], L: [-16, -46, 0.8] })],
      [0.76, seat({ t: [5, 0, 0], h: [6, 8], R: [16, -46, 0.8], L: [-16, -46, 0.8], ex: 3 })],
      [0.88, seat({ t: [5, 0, 0], h: [0, 10], R: [16, -46, 0.8], L: [-16, -46, 0.8] })],
      [1, seat({ t: [17, 0, 6], h: [4, 20], R: [-10, -50, 0.84], L: [44, -46, 0.86] })],
    ] },
    /* the watch in one hand, and a foot that is counting */
    poWatch: { d: 2, loop: 1, k: [
      [0, seat({ t: [7, 0, 4], h: [8, 18], R: [-20, -4, 0.56], W: [0, 40], L: [-16, -46, 0.8] })],
      [0.12, seat({ t: [7, 0, 4], h: [8, 19], R: [-20, -4, 0.56], W: [0, 40], L: [-16, -46, 0.8], a: [5, 2, 0, -22] })],
      [0.25, seat({ t: [7, 0, 4], h: [8, 18], R: [-20, -4, 0.56], W: [0, 40], L: [-16, -46, 0.8] })],
      [0.37, seat({ t: [7, 0, 4], h: [8, 19], R: [-20, -4, 0.56], W: [0, 40], L: [-16, -46, 0.8], a: [5, 2, 0, -22] })],
      [0.5, seat({ t: [7, 0, 4], h: [8, 18], R: [-20, -4, 0.56], W: [0, 40], L: [-16, -46, 0.8] })],
      [0.62, seat({ t: [4, 0, -4], h: [-30, -2], R: [-14, -6, 0.6], W: [0, 40], L: [-16, -46, 0.8], a: [5, 2, 0, -22] })],
      [0.8, seat({ t: [4, 0, -4], h: [-34, -2], R: [-14, -6, 0.6], W: [0, 40], L: [-16, -46, 0.8] })],
      [1, seat({ t: [7, 0, 4], h: [8, 18], R: [-20, -4, 0.56], W: [0, 40], L: [-16, -46, 0.8] })],
    ] },
    /* two people on a bench, being careful to look at the road */
    poSitL: { d: 8, loop: 1, k: [
      [0, seat({ t: [3, 0, 0], h: [0, 0], R: [4, -52, 0.72], L: [-4, -52, 0.72] })],
      [0.2, seat({ t: [4, 1, 0], h: [4, 2], R: [4, -52, 0.72], L: [-4, -52, 0.72] })],
      [0.3, seat({ t: [4, 0, -6], h: [-50, 2], R: [4, -52, 0.72], L: [-4, -52, 0.72], ex: 4 })],
      [0.46, seat({ t: [4, -1, -6], h: [-52, 2], R: [4, -52, 0.72], L: [-4, -52, 0.72], ex: 4 })],
      [0.55, seat({ t: [3, 0, 0], h: [0, -2], R: [4, -52, 0.72], L: [-4, -52, 0.72], ex: 4 })],
      [0.78, seat({ t: [5, 0, 0], h: [6, 10], R: [4, -52, 0.72], L: [-4, -52, 0.72] })],
      [1, seat({ t: [3, 0, 0], h: [0, 0], R: [4, -52, 0.72], L: [-4, -52, 0.72] })],
    ] },
    poSitR: { d: 8, loop: 1, k: [
      [0, seat({ t: [4, 0, 0], h: [0, 8], R: [2, -44, 0.62], W: [0, 20], L: [-2, -46, 0.62] })],
      [0.24, seat({ t: [4, 0, 0], h: [-4, 0], R: [2, -44, 0.62], W: [12, 20], L: [-2, -46, 0.62] })],
      [0.46, seat({ t: [4, 0, 0], h: [0, 4], R: [2, -44, 0.62], W: [-8, 20], L: [-2, -46, 0.62] })],
      [0.6, seat({ t: [4, 0, 6], h: [50, 2], R: [2, -44, 0.62], W: [0, 20], L: [-2, -46, 0.62], ex: 4 })],
      [0.8, seat({ t: [4, 0, 6], h: [52, 2], R: [2, -44, 0.62], W: [0, 20], L: [-2, -46, 0.62], ex: 4 })],
      [0.9, seat({ t: [4, 0, 0], h: [0, 6], R: [2, -44, 0.62], W: [0, 20], L: [-2, -46, 0.62] })],
      [1, seat({ t: [4, 0, 0], h: [0, 8], R: [2, -44, 0.62], W: [0, 20], L: [-2, -46, 0.62] })],
    ] },
    /* along the line, back, and along the next one */
    poRead: { d: 6.4, loop: 1, k: [
      [0, seat({ t: [8, 0, 0], h: [10, 16], R: [-22, -34, 0.66], W: [-8, 54], L: [14, -40, 0.62] })],
      [0.16, seat({ t: [8, 0, 0], h: [-10, 16], R: [-22, -34, 0.66], W: [-8, 54], L: [14, -40, 0.62] })],
      [0.2, seat({ t: [8, 0, 0], h: [10, 18], R: [-22, -34, 0.66], W: [-8, 54], L: [14, -40, 0.62] })],
      [0.38, seat({ t: [8, 0, 0], h: [-10, 18], R: [-22, -34, 0.66], W: [-8, 54], L: [14, -40, 0.62] })],
      [0.42, seat({ t: [8, 0, 0], h: [10, 20], R: [-22, -34, 0.66], W: [-8, 54], L: [14, -40, 0.62] })],
      [0.6, seat({ t: [8, 0, 0], h: [-6, 20], R: [-22, -34, 0.66], W: [-8, 54], L: [14, -40, 0.62], ex: 4 })],
      [0.72, seat({ t: [2, 0, 0], h: [0, -6], R: [-14, -46, 0.7], W: [-8, 40], L: [10, -46, 0.66], ex: 4 })],
      [0.9, seat({ t: [2, 0, 0], h: [4, -6], R: [-14, -46, 0.7], W: [-8, 40], L: [10, -46, 0.66], ex: 4 })],
      [1, seat({ t: [8, 0, 0], h: [10, 16], R: [-22, -34, 0.66], W: [-8, 54], L: [14, -40, 0.62] })],
    ] },
    /* hands on the thighs, forward, a push, and a moment to see whether it holds */
    poRise: { d: 1.5, k: [
      [0, seat({ t: [4, 0, 0], h: [0, 0], R: [10, -46, 0.8], L: [-10, -46, 0.8] })],
      [0.26, seat({ r: [0, 0, -6], t: [34, 0, 0], h: [0, -10], R: [4, -56, 0.78], L: [-4, -56, 0.78], a: [2.4, 2.2, 0, 0], b: [2.4, -2.2, 0, 0] })],
      [0.52, { r: [0.6, 0, -2.6], t: [28, 0, 0], h: [0, -8], R: [8, -60, 0.72], L: [-8, -60, 0.72], a: [1.4, 2.2, 0, 0], b: [1.4, -2.2, 0, 0], ex: 3 }],
      [0.78, { r: [0, 0, 0.4], t: [-3, 0, 0], h: [0, -4], R: [40, -62, 0.86], L: [-40, -62, 0.86], a: [0.4, 2.2, 0, 0], b: [0, -2.2, 0, 0] }],
      [1, { r: [0, 0, 0.5], t: [2, 0, 0], h: [0, 0], R: [58, -70, 0.92], L: [-58, -70, 0.92], a: [0, 2.2, 0, 0], b: [0, -2.2, 0, 0] }],
    ] },
    /* one leg swung to and fro from the hip, hands on the belt: it goes perfectly well */
    poSwing: { d: 1.5, loop: 1, k: [
      [0, { r: [0, -1.4, 0.5], t: [-7, -4, 4], h: [0, 2], R: [64, -44, 0.58], L: [-64, -44, 0.58], a: [8.6, 1.8, 6.4, 0], b: [-0.4, -1.8, 0, 0] }],
      [0.25, { r: [0, -1.5, 0.2], t: [0, -4, 0], h: [0, 6], R: [64, -44, 0.58], L: [-64, -44, 0.58], a: [0.6, 1.9, 1.4, 6], b: [-0.2, -1.8, 0, 0] }],
      [0.5, { r: [0, -1.4, 0.5], t: [13, -4, -4], h: [0, -4], R: [64, -44, 0.58], L: [-64, -44, 0.58], a: [-7.4, 1.8, 4.8, 46], b: [0.2, -1.8, 0, 0], ex: 4 }],
      [0.75, { r: [0, -1.5, 0.2], t: [0, -4, 0], h: [0, 4], R: [64, -44, 0.58], L: [-64, -44, 0.58], a: [0.6, 1.9, 1.4, 6], b: [-0.2, -1.8, 0, 0] }],
      [1, { r: [0, -1.4, 0.5], t: [-7, -4, 4], h: [0, 2], R: [64, -44, 0.58], L: [-64, -44, 0.58], a: [8.6, 1.8, 6.4, 0], b: [-0.4, -1.8, 0, 0] }],
    ] },
    /* the hand goes down into the bag, all the way, and finds something it was not looking for */
    poFind: { d: 0.9, k: [
      [0, { r: [0, 0, 0.3], t: [4, 0, 0], h: [0, 6], R: [50, -66, 0.9], L: [-50, -60, 0.7] }],
      [0.35, { r: [0, 0, 0], t: [9, 4, 22], h: [30, 22], R: [74, -40, 0.56], L: [-30, -46, 0.6] }],
      [0.7, { r: [0, 0, -0.2], t: [11, 6, 24], h: [32, 26], R: [76, -62, 0.7], L: [-30, -46, 0.6], ex: 3 }],
      [1, { r: [0, 0, 0.1], t: [6, 0, 8], h: [6, 18], R: [10, -16, 0.6], W: [-16, 62], L: [-20, -30, 0.6] }],
    ] },
    /* held in both hands, tilted to the light, turned over, and turned back */
    poLook: { d: 4, loop: 1, k: [
      [0, { r: [0, 0, 0.2], t: [6, 0, 0], h: [0, 18], R: [-12, -8, 0.6], W: [-16, 62], L: [16, -14, 0.56], a: [-0.4, 2.2, 0, 0], b: [0.6, -2.2, 0, 0] }],
      [0.3, { r: [0, 0, 0.2], t: [7, 0, 2], h: [8, 19], R: [-12, -6, 0.58], W: [-16, 62], L: [16, -14, 0.56], a: [-0.4, 2.2, 0, 0], b: [0.6, -2.2, 0, 0] }],
      [0.42, { r: [0, 0, 0.3], t: [4, 0, 6], h: [4, 14], R: [2, 4, 0.66], W: [80, 40], L: [4, -30, 0.5], a: [-0.4, 2.2, 0, 0], b: [0.6, -2.2, 0, 0] }],
      [0.56, { r: [0, 0, 0.2], t: [7, 0, 2], h: [6, 20], R: [-6, -4, 0.6], W: [150, 50], L: [16, -14, 0.56], a: [-0.4, 2.2, 0, 0], b: [0.6, -2.2, 0, 0], ex: 3 }],
      [0.8, { r: [0, 0, 0.2], t: [7, 0, 2], h: [-4, 20], R: [-6, -4, 0.6], W: [150, 50], L: [16, -14, 0.56], a: [-0.4, 2.2, 0, 0], b: [0.6, -2.2, 0, 0] }],
      [1, { r: [0, 0, 0.2], t: [6, 0, 0], h: [0, 18], R: [-12, -8, 0.6], W: [-16, 62], L: [16, -14, 0.56], a: [-0.4, 2.2, 0, 0], b: [0.6, -2.2, 0, 0] }],
    ] },
    /* nothing underfoot: one arm as long as it goes, a letter gone, and both knees up to push away */
    poPost: { d: 0.26, k: [
      [0, { r: [0, 0, 1], t: [-4, 0, -18], h: [6, -12], R: [6, 34, 1], L: [-64, -10, 0.86], a: [3.4, 1.6, 7.6, 20], b: [-4.4, -1.7, 1.6, 54] }],
      [0.4, { r: [0.8, 0, 1.2], t: [6, 0, -26], h: [10, -8], R: [4, 30, 1], L: [-80, 4, 0.9], a: [3.8, 1.6, 8.2, 10], b: [-5, -1.7, 1, 60], ex: 4 }],
      [0.7, { r: [-0.4, 0, 0.6], t: [20, 0, -6], h: [4, -6], R: [16, 24, 0.8], L: [-50, 10, 0.8], a: [4.4, 1.7, 7, 0], b: [2.4, -1.7, 5.4, 10], ex: 4 }],
      [1, { r: [-1.4, 0, 0], t: [26, 0, 0], h: [0, -8], R: [24, 30, 0.8], L: [-24, 30, 0.8], a: [4.8, 1.8, 5.6, 0], b: [4.6, -1.8, 5, 0] }],
    ] },
  });

  return { round, dance, mail, BOX, HIGH, PERP, EBEN, SHOD, HOME_ };
})();
