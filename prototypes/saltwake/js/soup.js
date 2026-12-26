/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake: nobody gets past the soup. A strike kitchen on Cinderquay, the cook who has held it for nine days with a cleaver and
   the lid of the pot, the men who are paid to tip it over, and what those had for breakfast. She teaches sabre and buckler.
   The deed is an entry in FEAT.KIND (js/feats.js), the people and their story one in SCHOOL (js/school.js). */
'use strict';

const SOUP = (() => {
  const { F, dim, glow, wire } = ARCH,
    { th, oval, crate, post } = THING._,
    { closing, word, crowd, KIND } = FEAT,
    { stage, tell, chat, person, cast, restage, spar, busy, hand, arm, raise, meet, advice, put, spot, along, together } = SCHOOL,
    K = 'buckler',
    FULL = 12, // bowls in the pot
    WARM = ['#d98a3a', '#b5602a', '#f0c070', '#8a4a24'];

  /* ================================================ what stands there ================================================ */
  /** A bowl with something hot in it, by its foot. */
  const bowl = (g, x, y) =>
    putPic(
      g,
      th('bowl', 12, 9, 2, g => {
        oval(g, 0x7a5230, 0, -5, 9, 5.4);
        oval(g, 0xb08250, -1, -6, 8, 4.6);
        oval(g, 0x5a3a22, 0, -9, 9, 3.6);
        oval(g, 0xd98a3a, 0, -8.6, 7.4, 2.6);
        F(g, 0xf0c070, -4, -10, 3, 1);
      }),
      Math.round(x * 2) / 2,
      Math.round(y * 2) / 2,
    );
  FEAT.bowl = bowl;
  Object.assign(THING, {
    /** An iron pot that would take a grown man, over a ring of stones. `fill` 0..1 is how much is left in it. */
    soup: {
      r: 15,
      light: 84,
      lz: 8,
      fire: 1,
      steam: [0, 24],
      art: () =>
        th('soup', 52, 27, 10, g => {
          for (let i = 0; i < 12; i++) {
            const a = (i / 12) * TAU + 0.2;
            oval(g, 0x45414f, Math.cos(a) * 38, 3 + Math.sin(a) * 11, 8, 6);
            oval(g, 0x85818f, Math.cos(a) * 38 - 1, 1 + Math.sin(a) * 11, 6, 4);
          }
          for (const [a, b, c, d] of [[-30, 8, 10, -3], [30, 8, -10, -3], [-8, 13, 3, -4], [16, 12, -2, -4]]) (wire(g, 0x3a2418, 8, a, b, c, d), wire(g, 0x7a4a2e, 5, a, b - 1, c, d - 1));
          oval(g, 0xff8a3c, 0, 2, 22, 6);
          oval(g, 0xffe08a, 0, 1, 13, 3.4);
          for (const x of [-25, 25]) (wire(g, 0x14121b, 9, x * 0.8, -12, x * 1.08, 4), wire(g, 0x3c3a4a, 4, x * 0.8 - 1, -12, x * 1.08 - 1, 3));
          oval(g, 0x14121b, 0, -21, 36, 18);
          oval(g, 0x2d2b39, -1, -22, 33, 16);
          oval(g, 0x3f3d4e, -6, -24, 25, 12);
          oval(g, 0x5c5a6e, -16, -26, 9, 6);
          oval(g, 'rgba(255,138,60,.42)', 0, -6, 25, 4);
          oval(g, 'rgba(255,200,120,.3)', 0, -5, 15, 2.4);
          oval(g, 0x14121b, 0, -36, 34, 11.4);
          oval(g, 0x55536a, 0, -38, 32.6, 10.6);
          oval(g, 0x8d8ba6, -3, -39, 28, 8.8);
          oval(g, 0x100e16, 0, -37.4, 27.6, 8.2);
          // an ear on either side to lift it by
          for (const s of [-1, 1])
            for (const [c, w] of [['#14121b', 5], ['#6a6880', 2.4]]) {
              g.strokeStyle = c;
              g.lineWidth = w;
              g.beginPath();
              g.ellipse(s * 35.6, -28, 3.6, 6.4, 0, 0, TAU);
              g.stroke();
            }
        }),
      /** What is in it, which moves, and goes down. */
      over(g, x, y, now, q) {
        const f = q.fill === undefined ? 1 : q.fill,
          top = y - 18.7,
          lv = top + 0.3 + (1 - f) * 4.4;
        g.save();
        g.beginPath();
        g.ellipse(x, top, 13.4, 3.9, 0, 0, TAU);
        g.clip();
        oval(g, '#8a4a24', x, lv, 13.3, 3.8);
        oval(g, '#c9742e', x, lv + 0.4, 12.6, 3.3);
        oval(g, '#e09a48', x - 2, lv + 0.2, 7.6, 1.7);
        // carrots go by, and an onion
        for (let i = 0; i < 9; i++) {
          const a = now * (0.55 + (i % 3) * 0.08) + i * 1.9,
            r = 0.3 + ((i * 0.37) % 1) * 0.58;
          g.fillStyle = ['#ff9a3c', '#f6ead0', '#6f9f54'][i % 3];
          g.fillRect(Math.round((x + Math.cos(a) * 12 * r) * 2) / 2, Math.round((lv + 0.4 + Math.sin(a) * 3.1 * r) * 2) / 2, 1.5, 1);
        }
        g.restore();
      },
    },
    /** A crate with everybody's crockery on it. */
    bowls: {
      r: 8,
      art: () =>
        th('bowls', 30, 28, 4, g => {
          crate(g, 0, 0, 38, 17, 0xa8743f, 9);
          for (const [x, n] of [[-11, 5], [1, 3]])
            for (let i = 0; i < n; i++) {
              oval(g, 0x5a3a22, x, -20 - i * 4, 7.4, 3.8);
              oval(g, 0xc79a5e, x, -21.4 - i * 4, 7, 3.2);
              if (i === n - 1) oval(g, 0x7a5230, x, -21.6 - i * 4, 5.2, 2);
            }
          oval(g, 0x7a4a26, 13, -21, 6.4, 4.4);
          oval(g, 0xd9a05a, 12.4, -22.4, 5.4, 3.2);
          F(g, 0xf0c98a, 9, -24, 4, 1);
        }),
    },
    /** What sort of kitchen it is, for anybody who cannot smell it. */
    kitchen: {
      r: 3,
      art: () =>
        th('kitchen', 34, 44, 3, g => {
          post(g, 0, 0, 82, 0x7a5436, 6);
          F(g, 0x3a2418, -29, -84, 58, 38);
          F(g, 0xd0aa72, -27, -82, 54, 34);
          for (const y of [-71, -60]) dim(g, 0.18, -27, y, 54, 1);
          glow(g, 0.2, -27, -82, 54, 2);
          for (const x of [-24, 22]) F(g, 0x6b6474, x, -80, 2, 2);
          // painted by somebody in a hurry
          oval(g, 0x8a2f3a, 0, -62, 15, 9);
          F(g, 0xd0aa72, -16, -72, 32, 9);
          F(g, 0x8a2f3a, -17, -64, 34, 3);
          F(g, 0x8a2f3a, -6, -54, 12, 2);
          for (const x of [-8, 0, 8]) (F(g, 0x8a2f3a, x, -69, 2, 3), F(g, 0x8a2f3a, x + 2, -73, 2, 4), F(g, 0x8a2f3a, x, -77, 2, 4));
        }),
    },
  });
  Object.assign(SFX, {
    /** Something thick going over an edge. */
    slosh: S => {
      S.noise(0.3, 520, 0.5, 0.8, 'lowpass', 150);
      S.tone(210, 120, 0.18, 'sine', 0.2);
      S.noise(0.12, 1500, 0.16, 0.7, 'bandpass', 600, 0.1);
    },
    /** A ladle on the side of an iron pot: supper. */
    supper: S => [0, 0.17, 0.34, 0.6].forEach(t => (S.tone(784, 776, 0.5, 'triangle', 0.16, t), S.tone(1245, 1230, 0.26, 'sine', 0.08, t), S.noise(0.02, 3600, 0.2, 0.9, 'bandpass', 2600, t))),
  });

  /* ================================================ who is there ================================================ */
  const LADLE = { k: 'ladle', c: '#aab2c0', h: '#6a4a34' },
    LID = { k: 'buckler', lad: 1, c: '#aab2c0', h: '#6a4a34', g: '#8d8478', s: '#8f97a8', s2: '#6a7286', sm: 1, sg: '#c3cad6', sr: 5.2 };
  const COOK = { skin: '#8a5636', hair: 'bun', hairC: '#2c2026', outfit: 'wrap', topC: '#a8483a', top2: '#f3ead6', skirt: '#efe6d2', pants: '#3a3440', boots: '#2a2228', hat: 'bandana', hatC: '#f3ead6', face: 'calm', build: 1.14, scale: 1.05 };
  const MARJ = { id: 'marj', n: 'Marjoram Stock', t2: 'Cook to the strike', look: OF(Object.assign({ acc: 'bandolier', accC: '#f3ead6', wpn: LADLE }, COOK)) },
    WOKEN = OF(Object.assign({ wpn: LADLE }, COOK));
  const CLUB = { k: 'blade', c: '#8a6238', l: 13, w: 1.5, h: '#5a3b28', g: '#5a3b28' },
    HAMMER = { k: 'heavy', hammer: 1, c: '#6a6f7d', h: '#7a5436', g: '#3a3f4a' };
  // the company's men wear the company's caps, and can be told from anybody else at any distance
  const CAP = '#f0b820';
  const DRESS = { outfit: 'vest', topC: '#6a5a4c', top2: '#d8cdb8', pants: '#3a3440', boots: '#2a2228', sash: '#e0a820' };
  const GRIST = Object.assign({ skin: '#c98d5e', hair: 'spikes', beard: 'full', hairC: '#7a6450', hat: 'wide', hatC: '#4a4048', build: 1.3, scale: 1.14, face: 'fierce' }, DRESS);
  const HARL = { id: 'harl', n: 'Harl Grist', t2: 'Paid by the head', look: OF(Object.assign({ wpn: HAMMER }, GRIST)) },
    HATLESS = OF(Object.assign({}, GRIST, { hat: 'none', face: 'calm', wpn: { k: 'hat', c: '#4a4048', g: '#2a2228' } })),
    MATES = [
      { id: 'dunt', n: 'Dunt', t2: 'Company man', look: OF(Object.assign({ skin: '#f0c9a4', hair: 'shaggy', hairC: '#b5452c', hat: 'beanie', hatC: CAP, build: 1.1 }, DRESS)) },
      { id: 'moss', n: 'Moss', t2: 'Company man', look: OF(Object.assign({ skin: '#8a5636', hair: 'cropped', hairC: '#1f1a28', hat: 'beanie', hatC: CAP, build: 1.05, beard: 'stubble' }, DRESS)) },
    ];
  /** Those who are out: name, what they say, what they say once it is over, and what they look like out of a boiler suit. */
  const OUT = [
    ['Hinge', 'There is a queue. It is the only thing on this island that moves.', 'He says sorry every time he passes the salt. I have started dropping it.', { skin: '#c98d5e', hair: 'bob', hairC: '#1f1a28', hat: 'goggles', hatC: '#c9862c', outfit: 'vest', topC: '#8a3a2a', top2: '#c9b48a', pants: '#2f2a34', face: 'calm' }],
    ['Damper', 'Nine days. My hands have gone soft. Feel that. It is disgusting.', 'We put Harl at the back. He said he was used to it. So we moved him up one.', { skin: '#f0c9a4', hair: 'braids', hairC: '#b5452c', outfit: 'wrap', topC: '#4b6a5a', top2: '#c9b48a', skirt: '#4b4452', acc: 'scarf', accC: '#c9862c', face: 'fierce', build: 1.12 }],
    ['Fender', 'I was a stoker. Now I am a person in a queue. It is less hot.', 'It turns out he can sing. Nobody knew. HE did not know.', { skin: '#8a5636', hair: 'bald', hairC: '#1f1a28', beard: 'full', outfit: 'shirt', topC: '#5a5460', pants: '#6a4a40', face: 'sleepy', build: 1.24, scale: 1.05 }],
    ['Poke', 'She counts. If you have had two, she knows. She has always known.', 'I had two yesterday. She looked at me. I had to tell her.', { skin: '#e0a878', hair: 'spikes', hairC: '#d8c08a', hat: 'bandana', hatC: '#8a3a2a', outfit: 'stripes', topC: '#c9b48a', top2: '#4b4452', pants: '#4b4452', face: 'grin', scale: 0.92 }],
  ];
  const faces = [];
  const face = i => faces[i] || (faces[i] = OF(Object.assign({ boots: '#2a2228', wpn: null }, OUT[i][3])));
  const withBowl = L => Object.assign({}, L, { wpn: { k: 'bowl' } });
  /** The queue, from the pot outward, and where people go to eat; measured from the pot. */
  const QUEUE = [[-28, 3], [-45, 9], [-62, 14], [-79, 18]],
    EAT = [[-36, 27], [-54, 30], [-72, 28], [-90, 24]];
  /** Across the bridge, from the pot: Harl, and the two who are left of his. */
  const APART = { harl: [198, -34], dunt: [217, -44], moss: [221, -24] },
    BRIDGE = [[92, -42], [122, -42], [168, -42]];

  /** Somebody of the queue starts on their supper. */
  function served(e) {
    e.look = withBowl(e.look);
    e.holdW = 1;
    e.act = 'soSup';
  }
  function gather(s) {
    const at = stage(K),
      X = s.bx,
      Y = s.by,
      late = at === 'spar' || at === 'done',
      q = R.z.props.find(p => p.k === 'soup');
    if (q) q.fill = 1;
    const m = person(K, MARJ, X + 23, Y + 1, { f: -1, act: late ? 'soStirs' : 'soStir', holdW: 1 });
    if (late) m.look = WOKEN;
    OUT.slice(0, late ? 2 : 4).forEach(([n, a, b], i) => {
      const [x, y] = at === 'word' || late ? EAT[i] : QUEUE[i],
        e = person(K, { id: 'out' + i, n, t2: 'Out for nine days', look: face(i) }, X + x, Y + y, { f: 1, act: ['arms', 'look', 'arms', 'guard2'][i], on: () => say(e, late ? b : a, 3.6) });
      if (at === 'word' || late) served(e);
    });
    if (at === 'word') {
      for (const w of [HARL, ...MATES]) person(K, w, X + APART[w.id][0], Y + APART[w.id][1], { f: -1, act: 'slump', noShade: 1 });
      // carried, as long as both arms are free: it goes across the island if it has to
      const own = m.step;
      m.step = (e, dt) => {
        R.p.carry = G.done['s_buckler.b'] && R.p.st === 'idle' && !R.p.lock && !R.feat && !R.brawl ? 'bowl' : 0;
        own(e, dt);
      };
    }
    if (late) {
      const h = person(K, Object.assign({}, HARL, { t2: at === 'done' ? 'Onions' : 'Third in the queue', look: HATLESS }), X + EAT[2][0], Y + EAT[2][1], { f: 1 }),
        d = person(K, MATES[1], X + EAT[3][0], Y + EAT[3][1], { f: 1, on: () => say(d, 'Nobody has asked me what side I am on. They asked if I wanted bread.', 3.6) });
      served(h);
      served(d);
    }
  }

  /* ================================================ the deed ================================================ */
  Object.assign(FOES, {
    breaker: Object.assign({}, FOES.bruiser, { n: 'Company man', spd: 64, look: Object.assign({ hat: 'beanie', hatC: CAP, build: 1.08 }, DRESS) }),
    clubman: Object.assign({}, FOES.cutter, { n: 'Company man', spd: 62, look: Object.assign({ hat: 'beanie', hatC: CAP, build: 1.04, w: CLUB }, DRESS) }),
    ganger: Object.assign({}, FOES.reaver, { n: 'Harl Grist', spd: 54, look: HARL.look }),
  });
  Object.assign(BRAIN, {
    breaker: { gap: 46, rest: [0.6, 1.3], mv: [['jab', 5], ['hook', 3], ['barrel', 2, 90, 170]] },
    clubman: { gap: 50, rest: [0.6, 1.4], mv: [['cut', 5], ['over', 3]] },
    ganger: { gap: 58, rest: [0.8, 1.6], mv: [['sweep', 5], ['pound', 3], ['rush', 2, 90, 220]] },
  });
  /** Ways to the pot, measured from it: over the pier, across the bridge, up the lane, and out of either door of the furnace. */
  const FROM = { w: [-178, -88], e: [198, -44], s: [-4, 134], n: [-57, -192], m: [57, -192] },
    DOOR = { n: 1, m: 1 };
  /** The four rushes: from where, after how long, and what kind. The first man over the bridge has been told about the lid. */
  const RUSH = [
    [['m', 0, 'breaker', { mad: 1 }], ['w', 2.4, 'breaker']],
    [['e', 0, 'breaker'], ['n', 0.8, 'clubman'], ['s', 2.6, 'breaker']],
    [['w', 0, 'clubman'], ['m', 0.7, 'breaker'], ['e', 1.8, 'breaker'], ['s', 3.6, 'clubman']],
    [['e', 0, 'ganger'], ['n', 4, 'breaker'], ['w', 8, 'clubman']],
  ];
  const WORDS = {
    come: ['Company property!', 'Tip it over!', 'It is only SOUP!', 'For the... what is it for?', 'Mind the lid. MIND THE LID.', 'Quick, while she is stirring!'],
    go: ['They did not say there was a LID.', 'Is that... bay leaf?', 'It smells like my mother’s.', 'I have not eaten since— never mind.', 'My ears are ringing.', 'I am not paid for this. I am not paid.', 'What is IN that?'],
    spill: ['Not over the LENTILS!', 'That was Fender’s!', 'Mind the POT!', 'That was somebody’s supper!', 'I am COUNTING those!'],
    lid: ['LID!', 'THAT is a lid!', 'Another onion in!', 'And one more bowl!', 'Did you hear that? Lovely.'],
  };
  const pick = L => rnd.pick(L);

  /** What is on a company man's mind: the pot, unless there is somebody in the way or he has just been hit. */
  function mind(S, e, dt) {
    if (dt <= 0 || e.peace || e.dead || R.feat !== S) return;
    const p = R.p,
      t = e.mad || dist(e, p) < 48 || R.t - (e.lastHit || -99) < 2.6 ? p : S.pot;
    if (e.tgt !== t && e.st === 'idle') {
      e.tgt = t;
      e.next = null;
    }
    e.alert = 1;
  }
  function send(S, [from, , type, o]) {
    const [x, y] = FROM[from],
      head = type === 'ganger',
      k = (head ? 2.4 : 0.55) * (S.again ? 0.9 + S.rush * 0.05 : 1),
      e = spawnFoe(type, S.x + x, S.y + y, G.lvl, { name: head ? HARL.n : undefined });
    if (DOOR[from]) Snd.play('door');
    Object.assign(e, { team: 'spar', fac: 'spar', sparring: 1, noxp: 1, alert: 1, from, tgt: S.pot, haste: 1 - Math.min(S.ease, 4) * 0.07 }, o);
    if (head) {
      e.look = HARL.look;
      S.boss = e;
    }
    e.hp = e.max = Math.round(R.p.atk * 8.5 * k);
    e.atk = TUNE.eAtk(G.lvl) * (head ? 0.85 : 0.62) * (1 - Math.min(S.ease, 4) * 0.12);
    e.poMax = 22 * k;
    e.onDown = () => seenOff(S, e);
    e.step = (e, dt) => mind(S, e, dt);
    S.men.push(e);
    later(0.5, () => !e.gone && !e.peace && say(e, head ? 'It is SOUP. How hard can it BE?' : pick(WORDS.come), 2));
  }
  /** On the way home, with a hand to the ribs. They are gone once they are out of sight. */
  function goHome(e) {
    const [x, y] = FROM[e.from] || FROM.e,
      s = spot(K),
      to = { x: s.bx + x, y: s.by + y };
    Object.assign(e, { kind: 'npc', team: 'neutral', st: 'idle', t: 0, pose: null, act: null, post: 1, peace: 1, alert: 0, tgt: null, next: null, mv: null, onDown: null, limp: 1, vx: 0, vy: 0, z: 0, inv: 99, gt: 0, holdW: 0 });
    e.on = () => say(e, pick(WORDS.go), 2.6);
    e.step = (e, dt) => {
      if (dt <= 0) return;
      e.gt += dt;
      const d = hypot(to.x - e.x, to.y - e.y);
      if (d < 14 || dist(e, R.p) > 250 || e.gt > 24) {
        if (d < 14 && DOOR[e.from]) Snd.play('door');
        e.gone = true;
      } else goTo(e, to.x, to.y, 38, dt);
    };
  }
  /** That is one of them who has had enough. */
  function seenOff(S, e) {
    Object.assign(e, { peace: 1, alert: 0, tgt: null, next: null, st: 'knock', t: 0, vz: 95, inv: 99, mv: null });
    Snd.play('ko');
    slowmo(0.45, 0.22);
    S.left--;
    S.seen++;
    later(0.95, () => {
      if (e.gone || e.kind === 'npc') return;
      if (e === S.boss && !S.again) {
        // and he stays down: there is nobody to report to
        Object.assign(e, { kind: 'npc', team: 'neutral', st: 'idle', post: 1, act: 'slump', noShade: 1, vx: 0, vy: 0, z: 0, step: null, on: null });
        return say(e, '...Oh, let me sit down.', 3);
      }
      goHome(e);
      if (rnd() < 0.75) say(e, pick(WORDS.go), 2.4);
    });
  }
  /** Nobody dies over soup: the captain is on the floor, and stays out of reach there, however many of them are still swinging. */
  function guardrail(S) {
    const p = R.p,
      down = () => {
        S.fail = S.fail || 'you';
        p.inv = Math.max(p.inv || 0, 3);
        p.onDown = down;
      };
    p.onDown = down;
  }
  /** Somebody has got a boot to it. */
  function spill(S, a, dir) {
    const p = R.p;
    if (S.fail || a.potT > R.t) return;
    // whoever stands between them with the lid up takes it instead
    if ((p.st === 'guard' || p.st === 'parry') && dist(a, p) < dist(a, S.pot) + 6 && Math.abs(angDiff(angTo(a, S.pot), angTo(a, p))) < 1) return;
    a.potT = R.t + 1.1 + Math.min(S.ease, 4) * 0.4;
    S.bowls--;
    S.lost++;
    S.popT = R.t;
    S.popK = -1;
    S.prop.jolt = R.t + 0.5;
    Snd.play('slosh');
    Snd.play('clang');
    burst(S.x + Math.cos(dir) * 11, S.y + Math.sin(dir) * 5 + 2, 19, WARM, 16, 95, { g: 330 });
    VFX.dust(S.x + Math.cos(dir) * 16, S.y + 6, 3, 40);
    shake(2);
    if (S.t > S.sayT) {
      S.sayT = S.t + 2.2;
      say(S.cook, pick(WORDS.spill), 1.8);
    }
    if (S.bowls <= 0) S.fail = 'pot';
  }
  /** A blow has come back off the lid: that is a moment with nobody's elbow in the pot. */
  function stretch(S) {
    S.pars++;
    if (S.bowls < FULL) S.bowls++;
    S.popT = R.t;
    S.popK = 1;
    Snd.play('gong');
    say(S.cook, pick(WORDS.lid), 1.6);
    act(S.cook, 'soLid');
    later(0.8, () => S.cook.pose === 'soLid' && (S.cook.pose = null));
    burst(S.x, S.y + 1, 20, WARM, 5, 50, { g: 260 });
    if (S.pars % 3 === 0) crowd(S, ['Ring it again!', 'That is a B flat!', 'HA!', 'Lid! Lid! Lid!'], 0);
  }
  /** The pot is empty, or the captain is on the floor: the same rush again, with a second pot. */
  function* refill(S) {
    const p = R.p,
      why = S.fail;
    for (const e of S.men) if (e.kind === 'foe' && !e.gone) goHome(e);
    if (why === 'you') {
      p.pose = 'kneel';
      p.at = 0;
      say(S.cook, 'Up. UP. You are lying in the queue.', 2.4);
    } else {
      Snd.play('slosh');
      say(S.cook, 'That was Monday’s.', 2);
    }
    yield 1.9;
    S.ease++;
    p.pose = null;
    heal(p, p.max * 0.7);
    say(S.cook, ['And this is Tuesday’s. Again.', 'There are always two pots. Again. Closer to it, this time.', 'You do not have to chase them. They are coming HERE.', 'Wait for it. It is only a man with an arm.'][(S.ease - 1) % 4], 3);
    while (S.bowls < FULL) {
      S.bowls++;
      Snd.play(S.bowls % 3 ? 'click' : 'pour');
      yield 0.09;
    }
    S.fail = '';
    p.inv = Math.min(p.inv || 0, 0.8);
    yield 1.2;
  }
  /** Between two rushes there is time for one bowl. */
  function* serve(S) {
    const e = S.queue[S.fed];
    if (!e) return void (yield 0.8);
    S.fed++;
    e.look = withBowl(e.look);
    e.holdW = 1;
    e.act = 'soHold';
    act(S.cook, 'soServe');
    yield 0.7;
    Snd.play('pour');
    burst(S.x - 9, S.y + 3, 24, WARM, 3, 20, { g: 200 });
    yield 0.6;
    if (S.cook.pose === 'soServe') S.cook.pose = null;
    say(e, ['Nine days, and it is still hot.', 'Is there bread? There is BREAD.', 'You are doing very well. Behind you.', 'I will eat this over here.'][(S.fed - 1) % 4], 2.4);
    const [x, y] = EAT[S.fed - 1];
    e.go = { x: S.x + x, y: S.y + y, f: () => ((e.act = 'soSup'), (e.was0 = 'soSup'), (e.f = 1)) };
    S.queue.forEach((q, i) => {
      if (i >= S.fed) q.go = { x: S.x + QUEUE[i - S.fed][0], y: S.y + QUEUE[i - S.fed][1], f: () => ((q.act = q.was0), (q.f = 1)) };
    });
    yield 0.9;
  }
  /** Later on they come for the exercise, and there are more of them every time. */
  const more = n => {
    const L = [],
      ways = ['m', 'w', 'e', 's', 'n'];
    for (let i = 0; i < Math.min(5, 2 + ((n + 1) >> 1)); i++) L.push([ways[(i + n) % 5], i * 0.9, (i + n) % 2 ? 'clubman' : 'breaker']);
    if (n % 3 === 2) L[0] = ['e', 0, 'ganger'];
    return L;
  };

  KIND.soup = {
    away: 'Leave the pot',
    view: 220,
    scatter: 1,
    start(S) {
      const p = R.p;
      Object.assign(S, { bowls: FULL, rush: 0, men: [], left: 0, seen: 0, lost: 0, pars: 0, fed: 0, par0: G.st.parry, met: S.again ? 1 : 0, hang: 0, popT: -9, popK: 0, sayT: 0, fail: '', boss: null, blow: null });
      S.crowd = S.queue;
      for (const e of S.queue) e.was0 = e.act;
      S.pot = mkThing({ what: 'pot', x: S.x, y: S.y, rad: 13, ours: false, hp: 1e9, mat: 'blunt', draw() {}, hit: (q, a, m, dir) => spill(S, a, dir) });
      S.own.push(S.pot);
      // the watch has been told to look the other way, and goes a little distance off to do it
      S.off = R.ents.filter(e => (e.kind === 'npc' || e.guard) && !e.school && !e.d && !e.post && !e.pet && dist(e, S) < 170);
      S.held = S.off.filter(e => e.kind !== 'npc' && !e.peace);
      for (const e of S.held) e.peace = true;
      const w = S.off.find(e => e.guard);
      if (w && !S.again) later(1.6, () => say(w, pick(['We were told to look at that wall.', 'This is between them and the soup.', 'I see nothing. I see quite a lot of it.']), 3));
      guardrail(S);
    },
    *run(S) {
      const p = R.p;
      say(S.cook, S.again ? 'Places, everybody. Do try to be horrible.' : 'Here they come. It is always just before supper.', 2.8);
      yield 1.3;
      for (; S.again || S.rush < RUSH.length; S.rush++) {
        for (;;) {
          const W = S.again ? more(S.rush) : RUSH[S.rush],
            t0 = S.t;
          let i = 0;
          S.left = W.length;
          S.men = S.men.filter(e => !e.gone);
          while (S.left > 0 && !S.fail) {
            while (i < W.length && S.t - t0 >= W[i][1]) send(S, W[i++]);
            yield;
          }
          if (!S.fail) break;
          if (S.again) {
            for (const e of S.men) if (e.kind === 'foe' && !e.gone) goHome(e);
            p.pose = S.fail === 'you' ? 'kneel' : null;
            p.at = 0;
            say(S.cook, S.fail === 'you' ? 'That will do! Somebody help me lift. Mind the head.' : 'That is the bottom of the pot. I can see my face in it.', 3);
            yield 2.2;
            p.pose = null;
            heal(p, p.max * 0.5);
            return;
          }
          yield* refill(S);
        }
        if (S.again) {
          S.bowls = Math.min(FULL, S.bowls + 2);
          yield 1.4;
        } else if (S.rush < RUSH.length - 1) {
          yield 0.5;
          yield* serve(S);
        }
      }
      // nobody else is coming
      yield 1.1;
      Snd.play('supper');
      S.prop.jolt = R.t + 0.3;
      act(S.cook, 'soLid');
      say(S.cook, 'SUPPER!', 2.4);
      crowd(S, ['SUPPER!', 'Nobody gets past the soup!'], 1);
      for (let i = 0; i < 10; i++) part(S.x + rnd.r(-9, 9), S.y, 22, { k: 2, vz: rnd.r(26, 46), vx: rnd.r(-8, 8), c: '#eef2f4', l: 1.5, s: rnd.r(3, 6) });
      p.pose = 'winK';
      p.at = 0;
      p.mvN = (p.mvN || 0) + 1;
      yield 0.9;
      if (S.cook.pose === 'soLid') S.cook.pose = null;
      yield 1.6;
    },
    every(S, dt) {
      const p = R.p,
        far = clamp(1 - (dist(p, S) - 130) / 120, 0, 1);
      S.prop.fill = Math.max(0, S.bowls / FULL);
      for (const e of S.off)
        if (!e.gone && dist(e, S) < 155) {
          const a = angTo(S, e);
          e.wt = 2;
          e.wx = null;
          walkTo(e, e.x + Math.cos(a) * 50, e.y + Math.sin(a) * 50, 66, dt);
        }
      // the pot and whoever stands before it, both in the picture
      R.focus = { x: lerp(p.x, S.x, 0.42 * far), y: lerp(p.y, S.y, 0.42 * far), art: 1 };
      if (G.wk() !== K) {
        arm(K);
        say(S.cook, 'The LID. Not that. The LID.', 2);
      }
      if (G.st.parry > S.par0) {
        S.par0 = G.st.parry;
        stretch(S);
      }
      // the next blow that is meant for the captain, and how long it still has to come
      S.blow = null;
      let left = 9;
      for (const e of S.men) {
        if (e.kind !== 'foe' || e.gone || e.st !== 'atk' || e.fired || !e.mv || e.mTgt !== p || !/^(arc|circle|line)$/.test(e.mv.k) || dist(e, p) > 78) continue;
        const l = e.wd - e.t;
        if (l < left) {
          left = l;
          S.blow = { e, l, wd: e.wd };
        }
      }
      S.cue = S.blow && S.pars + S.ease * 0 < 3 && left < 0.3 && p.st === 'idle' ? 'guard' : '';
      if (S.met) return;
      if (p.st === 'guard' || p.st === 'parry' || S.hang > 8) {
        if (S.hang > 0) {
          S.met = 1;
          R.slow = 1;
          R.slowT = 0;
        }
      } else if (S.blow && left < 0.12) {
        // the first one waits until the lid is up
        S.hang += S.real;
        S.cue = 'guard';
        R.slow = 0.02;
        R.slowT = 0.2;
      }
    },
    stop(S) {
      for (const e of S.held) e.peace = false;
      R.p.onDown = null;
      S.prop.fill = 1;
      if (S.cook.pose) S.cook.pose = null;
      for (const e of S.men)
        if (!e.gone && e.kind === 'foe') {
          if (R.z === S.z && !R.raid) goHome(e);
          else e.gone = true;
        }
    },
    track: S => [
      'Nobody Gets Past the Soup',
      S.again ? `${S.bowls} bowls left, ${S.seen} sent home` : `${S.bowls} of ${FULL} bowls left. Rush ${Math.min(RUSH.length, S.rush + 1)} of ${RUSH.length}`,
      'Stand in front of it. Guard as the ring shuts: a parry puts a bowl back',
    ],
    draw(S, show, sx, sy, txt, d, sign) {
      const p = R.p,
        x = sx(S.x),
        y = sy(S.y + 15),
        u = clamp((R.t - S.popT) / 0.35, 0, 1),
        c = u >= 1 ? (S.bowls > 3 ? '#ffe9c0' : '#ff9a7a') : S.popK > 0 ? '#9fe88a' : '#ff8a6a',
        k = 1 + (1 - u) * 0.55;
      show(sign('bowl', 22, c), x - 13 * d, y, k);
      show(txt(String(S.bowls), 22, c), x + 13 * d, y, k);
      if (S.blow) closing(show, sx, sx(p.x), sy(p.y - p.z - 15), clamp(S.blow.l / S.blow.wd, 0, 1), clamp((S.blow.wd - S.blow.l) * 7, 0, 1));
      if (S.cue) show(txt(word('Lid up!', 'I'), 24, '#ffe08a'), sx(p.x), sy(p.y - p.z - 52), 1 + Math.sin(performance.now() / 90) * 0.06);
    },
  };

  /** Take up the lid: the first time for the story, and after that for as long as there is soup. */
  function defend(again) {
    const m = cast('marj'),
      s = spot(K),
      p = R.p,
      q = R.z.props.find(p => p.k === 'soup');
    if (!m || !q || busy(m) || !arm(K)) return;
    const queue = R.ents.filter(e => /^out\d/.test(e.who));
    runCine(
      function* () {
        UI.bars(true);
        R.ents = R.ents.filter(c => c.kind !== 'crew');
        R.focus = { x: s.bx, y: s.by - 6, art: 1 };
        // round the pot, and out in front of it
        if (Math.abs(p.x - s.bx) < 20 && p.y < s.by + 14 && p.y > s.by - 40) yield* walkIn(p, s.bx - 34, p.y, 110);
        if (p.y < s.by + 4) yield* walkIn(p, s.bx - 32, s.by - 22, 110);
        else {
          yield* walkIn(p, s.bx - 34, s.by + 16, 110);
          yield* walkIn(p, s.bx - 32, s.by - 18, 110);
        }
        yield* walkIn(p, s.bx + 2, s.by - 30, 110);
        p.th = -Math.PI / 2;
        p.pose = 'ready';
        p.at = 0;
        yield 0.35;
        // boots, a good many, in step
        for (let i = 0; i < 14; i++) later(i * 0.24, () => Snd.noise(0.07, 190 + (i % 2) * 40, 0.1 + i * 0.022, 0.9, 'lowpass', 90));
        for (const e of queue) e.act = 'look';
        yield 1.5;
        p.pose = null;
        p.th = undefined;
        FEAT.begin('soup', {
          x: s.bx, y: s.by, prop: q, cook: m, queue, again,
          win: again ? tally : aftermath,
          lose() {
            restage(K);
            say(cast('marj'), again ? 'Mind the onions on your way.' : 'It will keep. That is the thing about soup.', 3);
          },
        });
      },
      { can: 1 },
    );
  }

  /* ================================================ what comes of it ================================================ */
  /** The one with the hammer gets up, goes back over the bridge, and sits down where nobody has to look at him. */
  function aftermath(S) {
    const at = S.boss ? { x: S.boss.x, y: S.boss.y } : null;
    if (S.boss) S.boss.gone = true;
    tell(K, 'feat');
    restage(K);
    const h = cast('harl'),
      L = [h, cast('dunt'), cast('moss')],
      home = L.map(e => [e.x, e.y]),
      s = spot(K),
      over = BRIDGE.map(([x, y]) => [s.bx + x, s.by + y]),
      m = cast('marj');
    L.forEach((e, i) => {
      if (i) return;
      e.x = at ? at.x : e.x;
      e.y = at ? at.y : e.y;
    });
    runCine(
      function* () {
        UI.bars(true);
        R.focus = h;
        R.zoomT = 1.3;
        yield 0.7;
        h.act = null;
        h.limp = 1;
        yield 0.5;
        // round whatever is in the middle, over the lava, and down
        yield* along(h, [...(h.y > s.by - 30 && h.x < s.bx + 40 ? [[s.bx + 34, s.by - 34]] : []), ...over, home[0]], 62);
        h.limp = 0;
        h.f = -1;
        h.act = 'slump';
        yield 1;
        R.focus = m;
        yield 0.7;
        UI.bars(false);
        later(0.05, () =>
          chat(
            [
              [MARJ, 'Nine. Ten. Eleven. Twelve. And one over.', 'One over?'],
              [MARJ, 'There is never one over. I count people, not bowls. So somebody is not eating.', 'Everybody here has one'],
              [MARJ, 'Everybody HERE.', 'Him? He tried to tip it over'],
              [MARJ, 'He did. He tried very hard, on nothing at all since five this morning. I could hear his stomach from this side. Take it to him, before it gets a skin.', 'Take the bowl', 'What do I say to him?'],
            ],
            j => {
              ladled();
              say(m, j ? 'Say there is a ladle, if he takes his hat off.' : 'Tell him there is a ladle, if he takes his hat off.', 4);
            },
          ),
        );
      },
      { can: 1 },
    );
  }
  function ladled() {
    G.done['s_buckler.b'] = 1;
    Snd.play('pour');
    toast('A bowl of lentil soup, very full');
  }
  /** The hat comes off, and he comes over. */
  function hatOff() {
    const h = cast('harl'),
      d = cast('dunt'),
      o = cast('moss'),
      m = cast('marj'),
      s = spot(K),
      X = s.bx,
      Y = s.by,
      Q = R.ents.filter(e => /^out\d/.test(e.who)),
      back = [...BRIDGE].reverse().map(([x, y]) => [X + x, Y + y]),
      round = [[X + 44, Y - 30], [X - 40, Y - 30]];
    G.done['s_buckler.b'] = 0;
    R.p.carry = 0;
    runCine(
      function* () {
        UI.bars(true);
        R.focus = h;
        R.zoomT = 1.7;
        h.look = withBowl(h.look);
        h.holdW = 1;
        h.act = null;
        yield 0.5;
        h.act = 'soSup';
        yield 2.6;
        h.act = null;
        h.look = HARL.look;
        h.holdW = 0;
        yield 0.35;
        h.act = 'soHat';
        yield 0.86;
        h.look = HATLESS;
        h.holdW = 1;
        Snd.play('wade');
        yield 1.5;
        yield* speak(h, 'Right.', 1.1);
        d.act = o.act = null;
        h.act = null;
        R.zoomT = 1.15;
        for (const e of Q) (e.f = 1), (e.act = 'arms');
        yield* together([
          along(h, [...back, ...round, [X - 45, Y + 9]], 74),
          along(d, [...back, ...round, [X - 64, Y - 4]], 74, 0.5),
          along(o, [...back, ...round, [X - 80, Y - 2]], 74, 1),
        ]);
        h.f = 1;
        h.act = 'soHum';
        d.f = o.f = 1;
        d.act = 'arms';
        o.act = 'look';
        R.focus = { x: X - 8, y: Y - 2 };
        R.zoomT = 1.45;
        m.act = null;
        yield 1;
        yield* speak(m, 'Bowl or trouble?', 1.4);
        yield 0.7;
        yield* speak(h, '...Bowl.', 1.2);
        yield 0.3;
        yield* speak(m, 'Behind Hinge, then. It is a queue, not a picket.', 2);
        const r = Q[0];
        if (r) {
          r.f = -1;
          yield* speak({ n: OUT[0][0] }, 'You can have my spoon.', 1.6);
        }
        yield 0.5;
        UI.fade(1);
        yield 0.6;
        tell(K, 'word');
        restage(K);
        R.p.x = X - 6;
        R.p.y = Y + 40;
        R.p.th = undefined;
        yield 0.2;
        UI.fade(0);
        yield 0.5;
        later(0.05, () => say(cast('marj'), 'You. When you have eaten. I want a word about my lid.', 4));
      },
      { can: 1 },
    );
  }
  function tally(S) {
    const best = G.flags.soup | 0,
      day = 's_buckler@' + dayOf();
    restage(K);
    if (S.seen > best) {
      G.flags.soup = S.seen;
      toast(`${S.seen} sent home, and that is a new best`, 'big');
      Snd.play('level');
    } else toast(`${S.seen} sent home. The best is ${best}`);
    useXp(K, Math.min(30, S.seen * 2));
    if (!G.done[day]) {
      G.done[day] = 1;
      giveCoin(Math.min(24, S.seen) * (4 + G.lvl));
      say(cast('marj'), 'From the hat. Harl’s hat, as it happens.', 3);
    } else say(cast('marj'), pick(['They get a second bowl for that, you know. That is why there were so many.', 'Lovely. My ears are still going.']), 3);
  }
  /** The arm has woken up, and there were always two pots. */
  function lids(again) {
    const m = cast('marj'),
      s = spot(K),
      p = R.p;
    if (!m || busy(m) || R.cine) return;
    // out on the square, where there is room, and nothing to spill
    runCine(function* () {
      UI.fade(1);
      yield 0.4;
      R.ents = R.ents.filter(c => c.kind !== 'crew');
      Object.assign(m, { x: s.bx + 30, y: s.by - 58, f: -1, act: null, look: Object.assign({}, WOKEN, { wpn: LID }) });
      Object.assign(p, { x: s.bx - 30, y: s.by - 58, f: 1, vx: 0, vy: 0, th: undefined });
      SCHOOL.clearFor({ x: s.bx, y: s.by - 58 });
      PLAY.gather({ x: s.bx, y: s.by - 58 });
      const d = R.ents.find(e => e.who === 'out1');
      if (d) Object.assign(d, { x: s.bx + 23, y: s.by + 1, f: -1, act: 'soStirs', look: Object.assign({}, face(1), { wpn: LADLE }), holdW: 1 });
      R.focus = { x: s.bx, y: s.by - 46 };
      yield 0.15;
      UI.fade(0);
      yield 0.5;
      yield* speak(m, 'Damper. Stir.', 0.9);
      later(0.05, () => match(again));
    });
  }
  function match(again) {
    const m = cast('marj');
    if (!m) return;
    spar(
      K,
      MARJ.n,
      [{ e: m, n: MARJ.n, look: Object.assign({}, WOKEN, { wpn: LID }), type: 'warden', k: 4.8, say: 'There were always two lids.', sit: 'I have had worse from a dumpling.' }],
      {
        wake: 'You come round under the crockery. Somebody has put a bowl on your chest, and it is still warm.',
        lose: () => say(cast('marj'), 'You were looking at the ladle. Everybody looks at the ladle.', 3.2),
        win() {
          if (again) return void say(cast('marj'), pick(['That arm is going back to sleep, and it is your fault.', 'Again tomorrow. It saves me beating the onions.']), 3);
          chat(
            [
              [MARJ, 'So that is what it looks like from the front. No wonder they went home.', 'Here is your lid back'],
              [MARJ, 'Keep it. I shall tell people it was stolen. It will be good for the soup.', 'And the company?'],
              [MARJ, 'They have sent eleven men and got back none. At some point somebody up there is going to be on his own with a furnace.', 'What will you do then?'],
              [MARJ, 'Take him a bowl.'],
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
  /** One a day, and she counts. */
  function supper() {
    const k = 's_buckler.d@' + dayOf(),
      m = cast('marj');
    if (G.done[k]) return void say(m, 'You have had yours. I count.', 3);
    G.done[k] = 1;
    G.meal = { k: 'cinderquay', n: 'strike soup', t: G.time + 24 };
    derive();
    heal(R.p, R.p.max);
    Snd.play('pour');
    R.p.act = 'drink';
    toast('Strike soup: ' + MEAL.cinderquay[1], 'big');
    UI.hud(1);
  }

  /* ================================================ what they say ================================================ */
  function talk(e) {
    const s = stage(K),
      won = !!(G.quests.i_cinderquay && G.quests.i_cinderquay.done),
      has = G.done['s_buckler.b'],
      m = cast('marj');
    if (e.go) return;
    if (e.who === 'harl' && s === 'word') {
      if (!has)
        return chat([[HARL, 'If you have come to laugh, there is a man over there who does it better. He has had SOUP.', 'I will be back']], () => say(m, 'Bring him the bowl!', 3));
      return chat(
        [
          [HARL, 'If that is for throwing, throw it. I would.', 'It is for eating'],
          [HARL, '...Is that lentil?', 'It is lentil'],
          [HARL, 'They said breakfast was after. Break the strike, THEN breakfast. That was Tuesday.', 'What did they tell you it was?'],
          [HARL, 'A disturbance. Eleven of us, to a disturbance. Nobody mentioned CARROTS.', 'She says there is a ladle, if you take your hat off'],
          [HARL, 'I have not had this hat off since Tuesday either. I shall need a moment.', 'Take your time'],
        ],
        hatOff,
      );
    }
    if (e.who === 'dunt' || e.who === 'moss') return void say(e, s === 'word' ? pick(['Is it true there is bread?', 'Do not look at it, Moss. It only makes it worse.', 'We were told she was a gang.']) : 'I had two. She KNEW.', 3);
    if (e.who === 'harl')
      return UI.talk({
        n: HARL.n, t: e.t2, look: e.look,
        s: pick(['I do the onions now. I cry the whole way through. It is the onions.', 'I went back for my wages. They asked where the others were. I said: sitting down.', 'She let me hold the ladle on Thursday. I have told everybody.', 'Nobody has ever asked me to pass them anything before.']),
        o: [{ t: 'How is the hat?', f: () => say(e, 'It has a wren in it. I could not put it back on now if I wanted to.', 4) }, { t: 'Goodbye' }],
      });
    if (e !== m) return;
    if (s === 'new' || s === 'met')
      return chat(
        [
          [MARJ, 'Bowl or trouble?', 'Bowl', 'Which do you have more of?'],
          won
            ? [MARJ, 'Then you are behind Poke. The strike is over, they tell me. Nobody has told anybody’s stomach.', 'You are still feeding them?']
            : [MARJ, 'Then you are behind Poke. Nine days they have been out. The company says it will all be over by Friday. It does not say which.', 'You are feeding all of them?'],
          [MARJ, 'People think a strike runs on anger. Anger is gone by the Tuesday. It runs on soup. The company worked that out before we did: they do not send their men to the gate now. They send them HERE.', 'To the soup?'],
          [MARJ, 'To tip it over. Four times. I had the lid in this hand and the cleaver in that one, and one thing led to another.', 'What happened to your arm?'],
          [MARJ, 'Nothing happened to it. It has held up a lid since Monday and it has gone to sleep. I cannot wake it, and they will be back before supper.', 'I have two arms', 'Is that the lid?'],
          [MARJ, 'That is the lid. It is not a door, mind. A door just stands there. This is an ARGUMENT.', 'Take the lid'],
        ],
        () => {
          meet(K);
          hand(K, () => say(cast('marj'), 'Say when, and I will bang on the pot. That usually brings them.', 4));
        },
      );
    if (s === 'feat')
      return UI.talk({
        n: MARJ.n, t: MARJ.t2, look: MARJ.look,
        s: 'Be between them and the pot, that is all it is. If you catch one square on the lid just as it lands, he goes back where he came from, and I get a moment to put another onion in. Twelve bowls. I should like to see twelve bowls.',
        o: [{ ic: 'buckler', t: 'Bang on the pot', f: () => defend() }, { t: 'Not yet' }],
      });
    if (s === 'word') {
      if (has) return void say(m, 'Over the bridge. Before it gets a skin.', 3);
      return UI.talk({
        n: MARJ.n, t: MARJ.t2, look: MARJ.look,
        s: 'There is one over, and there is a man on the wrong side of a bridge. I do not need to draw you a picture.',
        o: [{ ic: 'bowl', t: 'Take him the bowl', f: () => (ladled(), say(m, 'There is a ladle, if he takes his hat off.', 4)) }, { t: 'In a moment' }],
      });
    }
    if (s === 'spar')
      return chat(
        [
          [MARJ, 'It has woken up.', 'Your arm?'],
          [MARJ, 'And it wants to know what it missed. You have been swinging my lid about all day, and I have not once seen it from the front.', 'You have no lid'],
          [MARJ, 'There are two pots. There were always two pots.', 'Show me, then', 'Let me finish my soup'],
        ],
        j => !j && lids(),
      );
    const best = G.flags.soup | 0;
    UI.talk({
      n: MARJ.n, t: MARJ.t2, look: WOKEN,
      s: pick(['Somebody from the company came to ask what was in it. I said, sit down. He is still here.', 'We are up to forty bowls. Nobody can remember who was on which side. I can, but I am busy.', 'Harl’s lot come back of an evening and pretend to be trouble. It keeps everybody warm.']),
      o: [
        { ic: 'buckler', t: best ? `Hold the pot (best: ${best})` : 'Hold the pot', f: () => defend(1) },
        { ic: 'fists', t: 'Spar, lid to lid', f: () => lids(1) },
        { ic: 'bowl', t: 'A bowl, please', f: supper },
        { ic: 'eye', t: 'Any advice?', f: () => advice(e, K, 'harl') },
        ...LAST.offer(e, K),
        { t: 'Goodbye' },
      ],
    });
  }

  SCHOOL.add(K, {
    isl: 'cinderquay',
    n: 'Nobody Gets Past the Soup',
    d: 'A cook on Cinderquay has fed a strike for nine days out of one pot, and there are men who are paid to tip it over.',
    r: { xp: 620, coin: 260 },
    steps: [['met', 'Find the strike kitchen on Cinderquay'], ['feat', 'Keep the company’s men off the soup'], ['word', 'Carry a bowl to Harl Grist, across the bridge'], ['spar', 'Show Marjoram her lid from the front']],
    hint: 'A shield, is it? There is a cook on Cinderquay who has not lost a pot in a nine-day strike. Ask her what she does with the lid.',
    rumour: 'There is a strike kitchen on Cinderquay. The company has sent for it four times. Now the company is short of men, and the kitchen is not short of soup.',
    shun: ['That is the COOK. I am not going near the cook.', 'Leave it. She has the LID.', 'Not there. My ears have only just stopped.'],
    tips: [
      ['From behind the lid, a light blow is a shove with a door. It is not polite, and it is not meant to be.', 'I can confirm the shove.'],
      ['The lid goes up just before it lands. Not when you are frightened: just before it lands. You will be frightened well in advance.', 'I used to aim for the frightened ones.'],
      ['It does not matter how many there are. They still have to come round to the front of it one at a time.', 'There were eleven of us, and we never worked that out.'],
      ['When one has come back off the lid he does not know what day it is. That is when you use the cleaver.', 'It was a Tuesday. I remember it very well.'],
    ],
    /** On the square, between the two benches, where everybody has to walk past it. */
    sow(z, id) {
      const t = z.info[id].spots.town,
        x = t.x,
        y = t.y + 104;
      put(z, id, 'soup', x, y, { act: 'school' });
      put(z, id, 'bowls', x + 42, y + 7);
      put(z, id, 'kitchen', x - 27, y - 13);
      z.info[id].spots.school = { x: x + 2, y: y + 30, bx: x, by: y };
    },
    cast: gather,
    wants: e => e.who === (stage(K) === 'word' && G.done['s_buckler.b'] ? 'harl' : 'marj'),
    prop: 'soup',
    label: () => 'Look into the pot',
    use() {
      UI.talk({
        n: 'The pot',
        s: stage(K) === 'done' ? 'Lentil, still. There are more onions in it than there used to be, and they have been cut very small, by somebody who minds.' : 'Lentil, mostly. A carrot goes by, slowly, like a whale. On the inside, near the rim, somebody has scratched nine short lines.',
        o: [{ t: 'Step back' }],
      });
    },
    talk,
  });

  Object.assign(ANIM, {
    /* one arm asleep across the apron, the other going round and round, and every so often a taste */
    soStir: { d: 5.6, loop: 1, k: [
      [0, { r: [1.2, 0, -0.6], t: [15, 0, 2], h: [0, 16], R: [-16, 12, 0.86], W: [-8, -30], L: [58, -34, 0.46], a: [2.4, 2.6, 0, 0], b: [-1.2, -2.6, 0, 0] }],
      [0.07, { r: [0.9, 0.3, -0.7], t: [13, 2, 8], h: [0, 16], R: [8, 6, 0.74], W: [2, -28], L: [58, -34, 0.46], a: [2.4, 2.6, 0, 0], b: [-1.2, -2.6, 0, 0] }],
      [0.14, { r: [1.2, 0.4, -0.6], t: [15, 2, 6], h: [0, 16], R: [16, 14, 0.84], W: [10, -30], L: [58, -34, 0.46], a: [2.4, 2.6, 0, 0], b: [-1.2, -2.6, 0, 0] }],
      [0.21, { r: [1.6, 0, -0.7], t: [18, 0, -2], h: [0, 17], R: [0, 18, 0.96], W: [0, -32], L: [58, -34, 0.46], a: [2.4, 2.6, 0, 0], b: [-1.2, -2.6, 0, 0] }],
      [0.28, { r: [1.2, 0, -0.6], t: [15, 0, 2], h: [0, 16], R: [-16, 12, 0.86], W: [-8, -30], L: [58, -34, 0.46], a: [2.4, 2.6, 0, 0], b: [-1.2, -2.6, 0, 0] }],
      [0.35, { r: [0.9, 0.3, -0.7], t: [13, 2, 8], h: [0, 16], R: [8, 6, 0.74], W: [2, -28], L: [58, -34, 0.46], a: [2.4, 2.6, 0, 0], b: [-1.2, -2.6, 0, 0] }],
      [0.42, { r: [1.2, 0.4, -0.6], t: [15, 2, 6], h: [0, 16], R: [16, 14, 0.84], W: [10, -30], L: [58, -34, 0.46], a: [2.4, 2.6, 0, 0], b: [-1.2, -2.6, 0, 0] }],
      [0.49, { r: [1.6, 0, -0.7], t: [18, 0, -2], h: [0, 17], R: [0, 18, 0.96], W: [0, -32], L: [58, -34, 0.46], a: [2.4, 2.6, 0, 0], b: [-1.2, -2.6, 0, 0] }],
      [0.58, { r: [0.4, 0, -0.1], t: [6, 0, 4], h: [0, 6], R: [30, 20, 0.86], W: [-30, 14], L: [58, -34, 0.46], a: [2.4, 2.6, 0, 0], b: [-1.2, -2.6, 0, 0] }],
      [0.66, { r: [0, 0, 0.2], t: [2, 0, 4], h: [4, -4], R: [54, 24, 0.94], W: [-88, 6], L: [58, -34, 0.46], a: [2.4, 2.6, 0, 0], b: [-1.2, -2.6, 0, 0], ex: 3 }],
      [0.78, { r: [0, 0, 0.3], t: [-1, 0, 4], h: [4, -10], R: [54, 26, 0.94], W: [-88, 12], L: [58, -34, 0.46], a: [2.4, 2.6, 0, 0], b: [-1.2, -2.6, 0, 0], ex: 3 }],
      [0.86, { r: [0.3, 0, 0], t: [5, 0, 4], h: [0, 12], R: [34, 18, 0.8], W: [-40, 4], L: [58, -34, 0.46], a: [2.4, 2.6, 0, 0], b: [-1.2, -2.6, 0, 0], ex: 4 }],
      [1, { r: [1.2, 0, -0.6], t: [15, 0, 2], h: [0, 16], R: [-16, 12, 0.86], W: [-8, -30], L: [58, -34, 0.46], a: [2.4, 2.6, 0, 0], b: [-1.2, -2.6, 0, 0] }],
    ] },
    /* both arms, and her back in it */
    soStirs: { d: 2.4, loop: 1, k: [
      [0, { r: [1, -0.3, -0.8], t: [16, -2, -10], h: [0, 14], R: [-14, 6, 0.84], W: [-10, -34], g: 1, go: -3.6, a: [2.6, 2.8, 0, 0], b: [-1.6, -2.8, 0, 0] }],
      [0.25, { r: [0.3, 0.4, -1], t: [12, 2, 4], h: [0, 12], R: [6, 0, 0.7], W: [2, -32], g: 1, go: -3.6, a: [2.6, 2.8, 0, 0], b: [-1.6, -2.8, 0, 0] }],
      [0.5, { r: [1, 0.6, -0.8], t: [15, 3, 14], h: [0, 14], R: [16, 6, 0.84], W: [12, -34], g: 1, go: -3.6, a: [2.6, 2.8, 0, 0], b: [-1.6, -2.8, 0, 0], ex: 4 }],
      [0.75, { r: [1.8, 0, -1], t: [20, 0, 2], h: [0, 16], R: [0, 10, 0.98], W: [0, -36], g: 1, go: -3.6, a: [2.6, 2.8, 0, 0], b: [-1.6, -2.8, 0, 0], ex: 4 }],
      [1, { r: [1, -0.3, -0.8], t: [16, -2, -10], h: [0, 14], R: [-14, 6, 0.84], W: [-10, -34], g: 1, go: -3.6, a: [2.6, 2.8, 0, 0], b: [-1.6, -2.8, 0, 0] }],
    ] },
    /* down to the bottom, where the good ones are, up, and right over to whoever is holding out a bowl */
    soServe: { d: 1.5, k: [
      [0, { r: [1.2, 0, -0.6], t: [15, 0, 2], h: [0, 16], R: [-10, 12, 0.86], W: [-4, -30], L: [58, -34, 0.46], a: [2.4, 2.6, 0, 0], b: [-1.2, -2.6, 0, 0] }],
      [0.2, { r: [1.8, 0, -2], t: [26, 0, 8], h: [0, 18], R: [0, -8, 0.96], W: [0, -52], L: [58, -34, 0.46], a: [2.4, 2.6, 0, 0], b: [-1.2, -2.6, 0, 0] }],
      [0.4, { r: [1.4, 0, -0.4], t: [12, 0, 6], h: [0, 8], R: [6, 28, 0.86], W: [4, -8], L: [58, -34, 0.46], a: [2.4, 2.6, 0, 0], b: [-1.2, -2.6, 0, 0] }, 2],
      [0.6, { r: [4.4, 0, -1.4], t: [27, 0, -10], h: [0, 0], R: [8, 14, 1], W: [0, -4], L: [58, -34, 0.46], a: [5.4, 2.4, 0, 0], b: [-1.6, -2.6, 0, 26] }],
      [0.72, { r: [4.6, 0, -1.6], t: [29, 0, -12], h: [0, 4], R: [8, 10, 1], W: [-14, -34], L: [58, -34, 0.46], a: [5.4, 2.4, 0, 0], b: [-1.6, -2.6, 0, 28], ex: 4 }],
      [0.84, { r: [4.6, 0, -1.6], t: [29, 0, -12], h: [0, 0], R: [8, 12, 1], W: [-14, -30], L: [58, -34, 0.46], a: [5.4, 2.4, 0, 0], b: [-1.6, -2.6, 0, 28], ex: 4 }],
      [1, { r: [1.2, 0, -0.6], t: [15, 0, 2], h: [0, 10], R: [-10, 12, 0.86], W: [-4, -30], L: [58, -34, 0.46], a: [2.4, 2.6, 0, 0], b: [-1.2, -2.6, 0, 0], ex: 4 }],
    ] },
    /* the ladle goes up like a flag */
    soLid: { d: 0.8, k: [
      [0, { r: [0.6, 0, -0.8], t: [12, 0, 4], h: [0, 8], R: [0, 6, 0.8], W: [0, -10], L: [58, -34, 0.46], a: [2.2, 2.6, 0, 0], b: [-1.2, -2.6, 0, 0] }],
      [0.22, { r: [0.2, 0, 1.2], t: [-8, 0, 0], h: [0, -14], R: [20, 80, 1], W: [16, 78], L: [58, -30, 0.46], a: [2.2, 2.6, 0, 22], b: [-1.2, -2.6, 0, 22], ex: 1 }, 2],
      [0.62, { r: [0.2, 0, 0.5], t: [-6, 0, 0], h: [0, -12], R: [28, 78, 0.98], W: [26, 74], L: [58, -30, 0.46], a: [2.2, 2.6, 0, 0], b: [-1.2, -2.6, 0, 0], ex: 1 }],
      [1, { r: [0.8, 0, -0.4], t: [10, 0, 2], h: [0, 12], R: [0, 14, 0.8], W: [0, -20], L: [58, -34, 0.46], a: [2.2, 2.6, 0, 0], b: [-1.2, -2.6, 0, 0], ex: 4 }],
    ] },
    /* the bowl held out, both arms, as far as it will go */
    soHold: { d: 1.8, loop: 1, k: [
      [0, { r: [1.4, 0, -0.4], t: [12, 0, 0], h: [0, 8], L: [-10, 4, 0.94], R: [24, -46, 0.5], W: [0, -60], a: [2.4, 2.2, 0, 0], b: [-1.4, -2.2, 0, 8] }],
      [0.5, { r: [1.8, 0, -0.6], t: [14, 0, 0], h: [0, 10], L: [-10, 2, 0.96], R: [24, -46, 0.5], W: [0, -60], a: [2.4, 2.2, 0, 0], b: [-1.4, -2.2, 0, 14], ex: 4 }],
      [1, { r: [1.4, 0, -0.4], t: [12, 0, 0], h: [0, 8], L: [-10, 4, 0.94], R: [24, -46, 0.5], W: [0, -60], a: [2.4, 2.2, 0, 0], b: [-1.4, -2.2, 0, 8] }],
    ] },
    /* standing up to eat: spoon, blow on it, spoon */
    soSup: { d: 3.4, loop: 1, k: [
      [0, { r: [0, 0, 0.1], t: [7, 0, 0], h: [0, 18], L: [26, -10, 0.6], R: [-14, -6, 0.66], W: [-40, -58], a: [-0.6, 2.4, 0, 0], b: [0.8, -2.2, 0, 0] }],
      [0.12, { r: [0, 0, 0], t: [9, 0, -2], h: [0, 22], L: [26, -10, 0.6], R: [-20, -12, 0.64], W: [-50, -66], a: [-0.6, 2.4, 0, 0], b: [0.8, -2.2, 0, 0] }],
      [0.28, { r: [0, 0, 0.2], t: [4, 0, 2], h: [0, 8], L: [26, -12, 0.6], R: [8, 26, 0.62], W: [170, 14], a: [-0.6, 2.4, 0, 0], b: [0.8, -2.2, 0, 0], ex: 3 }],
      [0.42, { r: [0, 0, 0.3], t: [1, 0, 2], h: [0, -2], L: [26, -12, 0.6], R: [10, 28, 0.6], W: [172, 18], a: [-0.6, 2.4, 0, 0], b: [0.8, -2.2, 0, 0], ex: 3 }],
      [0.56, { r: [0, 0, 0.3], t: [2, 0, 0], h: [8, 2], L: [26, -12, 0.6], R: [2, 0, 0.62], W: [-30, -40], a: [-0.6, 2.4, 0, 0], b: [0.8, -2.2, 0, 0], ex: 4 }],
      [0.84, { r: [0, 0, 0.3], t: [3, 1, 0], h: [-10, 2], L: [26, -10, 0.6], R: [0, -6, 0.64], W: [-34, -50], a: [-0.6, 2.4, 0, 0], b: [0.8, -2.2, 0, 0], ex: 4 }],
      [1, { r: [0, 0, 0.1], t: [7, 0, 0], h: [0, 18], L: [26, -10, 0.6], R: [-14, -6, 0.66], W: [-40, -58], a: [-0.6, 2.4, 0, 0], b: [0.8, -2.2, 0, 0] }],
    ] },
    /* a hand up to the brim, which stays there for a moment; and off */
    soHat: { d: 2.3, k: [
      [0, { r: [0, 0, 0.5], t: [2, 0, 0], h: [0, 4], R: [50, -60, 0.9], L: [-62, -76, 0.95] }],
      [0.2, { r: [0, 0, 0.4], t: [2, 2, -4], h: [0, 6], R: [30, 60, 0.82], W: [0, 86], L: [-62, -76, 0.95] }],
      [0.35, { r: [0, 0, 0.3], t: [4, 2, -4], h: [0, 10], R: [28, 62, 0.8], W: [0, 86], L: [-62, -76, 0.95], ex: 3 }],
      [0.44, { r: [0, 0, 0.6], t: [0, 0, 0], h: [0, 2], R: [40, 74, 0.98], W: [10, 84], L: [-62, -76, 0.95] }],
      [0.62, { r: [0, 0, 0.3], t: [6, 0, 0], h: [0, 16], R: [18, 6, 0.8], W: [0, 40], L: [-30, -44, 0.8] }],
      [0.8, { r: [0, 0, 0], t: [11, 0, 0], h: [0, 24], R: [2, -30, 0.6], W: [0, 14], L: [0, -34, 0.6], ex: 3 }],
      [1, { r: [0, 0, 0.1], t: [9, 0, 0], h: [0, 20], R: [2, -32, 0.6], W: [0, 14], L: [0, -36, 0.6] }],
    ] },
    /* and round and round by the brim, waiting to be told */
    soHum: { d: 3.6, loop: 1, k: [
      [0, { r: [0, 0, 0.1], t: [8, 0, 0], h: [0, 18], R: [4, -32, 0.6], W: [-10, 16], L: [-2, -36, 0.6], a: [-0.4, 2.2, 0, 0], b: [0.5, -2.2, 0, 0] }],
      [0.25, { r: [0, 0.5, 0], t: [8, 2, 2], h: [-12, 10], R: [2, -30, 0.62], W: [12, 18], L: [-2, -34, 0.6], a: [-0.4, 2.2, 0, 0], b: [0.5, -2.2, 0, 14] }],
      [0.5, { r: [0, 0.3, 0], t: [9, 1, 0], h: [0, 20], R: [4, -32, 0.6], W: [-12, 14], L: [-2, -36, 0.6], a: [-0.4, 2.2, 0, 0], b: [0.5, -2.2, 0, 0] }],
      [0.75, { r: [0, -0.5, 0], t: [8, -2, -2], h: [10, 12], R: [6, -30, 0.62], W: [10, 18], L: [0, -34, 0.6], a: [-0.4, 2.2, 0, 14], b: [0.5, -2.2, 0, 0] }],
      [1, { r: [0, 0, 0.1], t: [8, 0, 0], h: [0, 18], R: [4, -32, 0.6], W: [-10, 16], L: [-2, -36, 0.6], a: [-0.4, 2.2, 0, 0], b: [0.5, -2.2, 0, 0] }],
    ] },
  });

  return { defend, lids, HARL, MARJ, WOKEN, HATLESS, MATES, LADLE, LID, face, withBowl };
})();
