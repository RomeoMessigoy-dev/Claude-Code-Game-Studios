/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake last lessons: what the four teachers keep back until there is nothing else left to teach. Each is a duel in a place
   of its own, by rules of its own, and nobody dies in it: a waltz, two people who never miss, one spoonful of soup, and the end
   of a chain. LAST.add() takes them on; what they have in common is up here. */
'use strict';

const LAST = (() => {
  const { F, dim, glow, shape, wire } = ARCH,
    { th, oval, crate, post } = THING._,
    { closing } = FEAT,
    { person, cast, spot, stage: at, restage, chat, busy } = SCHOOL;
  const BY = {},
    NEED = 6; // mastery of a style before its teacher will talk about it
  const bid = k => 'm_' + k,
    qid = k => 'l_' + k,
    rec = k => bossRec(bid(k)),
    won = k => !!(G.flags.last && G.flags.last[bid(k)] && G.flags.last[bid(k)].beat);
  /** The one going on: { k, o, x, y (the middle), kept (whoever was there and has been asked to step back), z, isl, cue }. */
  let S = null;
  const pick = L => rnd.pick(L);

  /**
   * Take on a last lesson of the style k. who asks for it; lvl; prize the weapon; q its entry in the logbook; ask what you say to
   * them [the first time, after that]; hour the clock is moved on to; where(spot) the middle of the place; from [x, y] where the
   * captain begins and foe where they do; leash how far one can go before it counts as leaving (340); boss, duel, scene as for any captain; crowd(S) who watches; *end(e, first, S) how it
   * is settled; say what they do {soon, lost, left, after}; news; sow(z, isl) what has to be built for it.
   */
  function add(k, o) {
    BY[k] = o;
    const isl = SCHOOL.HOME[k];
    BOSS[bid(k)] = Object.assign({ master: k, lvl: o.lvl, el: 'steel', spd: 74, drop: { w: o.prize } }, o.boss);
    duel(bid(k), o.duel);
    SCENE[bid(k)] = o.scene;
    QUESTS[qid(k)] = { n: o.q.n, k: 'art', sty: k, isl, d: o.q.d, r: { xp: 0, coin: 0 }, s: [st(o.q.t, 'school', { n: 1, m: { k, s: 'last' }, go: isl, spot: 'school' })] };
  }
  /** Built into the finished map, like the places of the schools. */
  function sow(z) {
    for (const k in BY) if (BY[k].sow) BY[k].sow(z, SCHOOL.HOME[k]);
  }

  /* ---------- being asked ---------- */
  /** What there is to ask a teacher about it, for the end of their list. */
  function offer(e, k) {
    const o = BY[k],
      m = G.mast[k] | 0;
    if (!o) return [];
    if (m < NEED)
      return [{ ic: 'finish', t: 'Is there anything left to learn?', f: () => UI.talk({ n: e.n, t: e.t2, look: e.look, s: o.say.soon, html: `<p>${esc(o.say.soon)}</p><p><b>${STYLE[k].n} mastery ${m} of ${NEED}</b></p>`, o: [{ t: 'I will come back' }] }) }];
    return [{ ic: 'finish', t: o.ask[won(k) ? 1 : 0], f: () => begin(k) }];
  }
  /** Is somebody ready to be told about one? Looked at once a second. */
  function check() {
    if (R.cine || R.boss || R.feat || R.brawl || R.sail || UI.blocking()) return;
    for (const k in BY) {
      if (G.quests[qid(k)] || (G.mast[k] | 0) < NEED || at(k) !== 'done') continue;
      const was = G.track && G.quests[G.track] && !G.quests[G.track].done ? G.track : null;
      startQuest(qid(k));
      if (was) G.track = was; // it can wait: they have waited longer
      Snd.play('page');
      return UI.hud(1);
    }
  }

  /* ---------- there and back ---------- */
  /** Clear the place, set it, and let them introduce themselves. */
  function begin(k) {
    const o = BY[k],
      m = cast(o.who),
      p = R.p;
    if (S || !m || R.cine || R.brawl || R.feat || R.trial || R.boss || R.duel || busy(m) || !SCHOOL.arm(k)) return;
    runCine(function* () {
      R.focus = m;
      UI.fade(1);
      yield 0.55;
      const c = o.where(spot(k));
      S = { k, o, x: c.x, y: c.y, z: R.z, isl: R.isl, home: { x: p.x, y: p.y }, kept: R.ents.filter(e => e !== p && e.kind !== 'crew' && !e.school && !e.gone), cue: '', hp: p.hp };
      R.ents = [p];
      R.haz = [];
      R.says = [];
      R.combo = R.comboT = 0;
      R.duel = 'last';
      const h = hourOf();
      if (o.hour && h < o.hour && h > 4) G.time += o.hour - h;
      S.clock = G.time;
      SCHOOL.clearFor(S, 240);
      Object.assign(p, { x: S.x + o.from[0], y: S.y + o.from[1], z: 0, vx: 0, vy: 0, vz: 0, hp: p.max, sta: 100, st: 'idle', mv: null, act: null, pose: null, th: undefined, fx: {}, inv: 0, carry: 0, peace: false });
      p.f = o.from[0] <= 0 ? 1 : -1;
      const e = (S.e = spawnBoss(bid(k), S.x + o.foe[0], S.y + o.foe[1], { hx: S.x, hy: S.y, f: -p.f }));
      R.boss = e;
      if (o.crowd) o.crowd(S);
      R.cam.x = S.x;
      R.cam.y = S.y;
      R.focus = { x: S.x, y: S.y - 10 };
      yield 0.25;
      UI.fade(0);
      yield 0.3;
      later(0.01, () => S && S.e === e && bossIntro(e));
    });
  }
  /** Everybody who was asked to step back comes forward again, and the teacher is where teachers are. */
  function close() {
    const s = S,
      p = R.p;
    if (!s) return;
    S = null;
    if (s.o.stop) s.o.stop(s);
    clearSet();
    R.haz = [];
    R.combo = R.comboT = 0;
    UI.prompt(null);
    if (R.slowT > 0) {
      R.slow = 1;
      R.slowT = 0;
    }
    R.boss = R.duel = null;
    R.ents = R.ents.filter(e => e === p || !(e.last || e.kind === 'thing' || e.kind === 'boss' || e.clone));
    SCHOOL.putBack();
    Object.assign(p, { pose: null, act: null, th: undefined, lu: undefined, bareW: 0, dead: false, vx: 0, vy: 0 });
    p.st = 'idle';
    derive();
    if (R.z !== s.z || R.isl !== s.isl || R.sail) return;
    for (const e of s.kept) if (!e.gone && !R.ents.includes(e)) R.ents.push(e);
    restage(s.k);
    placeCrew();
    PAD.sync();
    UI.hud(1);
  }
  /** Once a step while it goes on: nobody is kept. Whoever walks off the place has changed their mind. */
  function tick(dt) {
    if (!S) return void (R.duel = null);
    // the evening takes its time, and nothing else gets to happen in it
    if (S.clock) G.time = S.clock += dt * 0.008;
    if (R.z !== S.z || R.isl !== S.isl || R.sail || R.boss !== S.e) return close();
    if (S.e.felled || S.e.peace || dist(S, R.p) < (S.o.leash || 340)) return;
    const o = S.o,
      who = cast.bind(null, o.who);
    toast(o.say.left);
    close();
    later(0.6, () => who() && R.p && dist(who(), R.p) < 200 && say(who(), o.say.back || 'Another time, then.', 3));
  }
  /** Down, in a lesson: you wake up next to whoever put you there, and nothing has been lost but the lesson. */
  function lost(b) {
    const s = S,
      p = R.p,
      o = BY[b.B.master];
    rec(b.B.master).lost++;
    if (s && s.o.stop) s.o.stop(s, 1);
    runCine(function* () {
      UI.bars(true);
      slowmo(0.3, 1.1);
      R.focus = p;
      R.zoomT = 1.6;
      yield 1.1;
      R.haz = [];
      for (const q of R.ents)
        if (q.kind === 'boss') Object.assign(q, { peace: true, st: 'idle', mv: null, str: null, z: 0, pose: null, th: undefined, act: q.D.gloat || q.D.wait || null });
      R.focus = b;
      yield 0.4;
      yield* speak(b, pick(o.say.lost), 1.6);
      UI.fade(1);
      yield 0.7;
      const k = b.B.master,
        t = spot(k);
      close();
      const c = o.back ? o.back(t) : { x: t.x + 20, y: t.y + 8 },
        q = freeSpot(R.z, c.x, c.y);
      Object.assign(p, { x: q.x, y: q.y, z: 0, hp: p.max * 0.7, inv: 1 });
      yield 0.3;
      UI.fade(0);
      yield 0.4;
      toast(o.say.wake);
      save();
    });
  }
  /** They have had enough, and say so. What follows belongs to each of them; afterwards the weapon is yours. */
  function finish(e) {
    const s = S,
      k = e.B.master,
      o = BY[k],
      first = !rec(k).beat,
      p = R.p;
    UI.prompt(null);
    clearSet();
    R.haz = [];
    runCine(
      function* () {
        UI.bars(true);
        R.focus = e;
        R.zoomT = 1.5;
        p.st = e.st = 'idle';
        p.mv = e.mv = null;
        for (const q of R.ents) if (q.kind === 'boss') q.aura = 0; // nobody is fighting any more
        p.z = p.vx = p.vy = p.vz = 0;
        p.hp = Math.max(p.hp, p.max * 0.5);
        yield* o.end(e, first, s);
        UI.sub();
        UI.fade(1);
        yield 0.55;
        settle(k, first, e);
        yield 0.25;
        UI.fade(0);
        yield 0.45;
        later(0.05, () => after(k, first, e.lvl));
      },
      { can: 1 },
    );
  }
  function settle(k, first, e) {
    const o = BY[k],
      t = spot(k),
      c = o.back ? o.back(t) : { x: t.x + 20, y: t.y + 8 };
    rec(k).beat++;
    close();
    const q = freeSpot(R.z, c.x, c.y);
    Object.assign(R.p, { x: q.x, y: q.y, z: 0 });
    // back among people: nothing starts on its own for a moment
    R.p.inv = 1.5;
  }
  function after(k, first, lvl) {
    const o = BY[k],
      m = cast(o.who);
    useXp(k, 24);
    giveXp(first ? 400 + 120 * lvl : 120 + 40 * lvl);
    if (first) {
      SCHOOL.tell(k, 'last');
      if (!G.quests[qid(k)]) G.quests[qid(k)] = { s: 1, c: 0, done: 1 };
      giveWeapon(o.prize);
      addNews('story', { isl: R.isl, h: o.news[0], b: o.news[1] });
    } else giveCoin(40 + lvl * 8);
    if (m) later(first ? 0.6 : 0.2, () => say(m, pick(o.say.after), 4));
    save();
  }
  /** The button that is worth a look right now. */
  const cue = () => (S && S.cue) || '';
  /** Somebody who is only here for this. */
  const guest = (x, y, o) => extra(x, y, Object.assign({ scene: 0, keep: 1, last: 1, inv: 1e9 }, o));
  /** A person from round here, whoever they are. */
  const local = r => ROOMS.someone(r, R.isl);

  /* =============================================== The Last Waltz: how she moves =============================================== */
  /** Hands behind the back, where a teacher once told her to keep them. Everything happens below the knee. */
  const HB = { R: [150, -52, 0.7], L: [-150, -52, 0.7], g: 0 };
  const hb = o => Object.assign({}, HB, o);
  Object.assign(ANIM, {
    /* step, and rise, and there it is: straight out of the hip, toe pointed, as high as the lamp */
    fpOne: at4([
      [0.34, hb({ r: [0.6, 0, -1.2], t: [2, 0, 0], h: [0, -2], a: [-1.6, 1.4, 0, 30], b: [2.4, -0.8, 0, 0] })],
      [0.66, hb({ r: [0.2, 0, 0.7], t: [-1, 0, 0], h: [0, -4], a: [-3.4, 1.4, 1, 60], b: [0.8, -0.8, 0, 26] })],
      [1, hb({ r: [-0.2, 0, 0.1], t: [5, 0, 0], h: [0, -4], a: [-6.8, 1.4, 3.6, 66], b: [1, -0.8, 0, 6] })],
      [2, hb({ r: [0.8, 0, 0.8], t: [-17, 0, 0], h: [0, 12], a: [9.8, 0.9, 21.4, 46], b: [0.6, -0.8, 0, 30], ex: 4 })],
      [3, hb({ r: [0.8, 0, 0.5], t: [-11, 0, 0], h: [0, 9], a: [11.6, 1, 14.6, 40], b: [0.6, -0.8, 0, 20], ex: 4 })],
      [3.5, hb({ r: [1, 0, -0.6], t: [2, 0, 0], h: [0, 0], a: [4.6, 1, 2, 40], b: [0, -0.8, 0, 10] })],
    ], { lin: 1 }),
    /* over the other foot, and out to the side of it */
    fpTwo: at4([
      [0.34, hb({ r: [0.4, 0.6, -1.4], t: [2, 0, 0], a: [2.6, 0.4, 0, 0], b: [-1.6, -1.2, 0, 30] })],
      [0.66, hb({ r: [0.4, 0.6, 0.5], y: 20, t: [-1, 6, 0], h: [-16, -2], a: [1.2, 0.6, 0, 26], b: [-0.4, -1.4, 4, 60] })],
      [1, hb({ r: [0.6, 0.8, 0.2], y: 44, t: [0, 12, -8], h: [-34, 0], a: [1, 0.8, 0, 14], b: [1.6, -2.6, 8.4, 40] })],
      [2, hb({ r: [2, 0.8, 0.6], y: 72, t: [-2, 27, -8], h: [-58, 4], a: [1.2, 0.8, 0, 24], b: [15.6, -0.6, 13.6, 10], ex: 4 })],
      [3, hb({ r: [1.8, 0.8, 0.3], y: 70, t: [0, 23, -8], h: [-54, 4], a: [1.2, 0.8, 0, 14], b: [14, -0.8, 10, 14], ex: 4 })],
      [3.5, hb({ r: [1, 0.4, -0.4], y: 34, t: [2, 6, 0], h: [-20, 0], a: [1, 0.8, 0, 4], b: [5, -2, 2.4, 40] })],
    ], { lin: 1 }),
    /* right round on one toe, and the other boot goes with it */
    fpTurn: at4([
      [0.5, hb({ r: [0, 0, -2.4], t: [4, 0, 18], y: 24, h: [-10, 0], a: [-3.2, 2, 0, 36], b: [2, -1.4, 0, 0] })],
      [1, hb({ r: [0.2, 0, -1.6], t: [2, 0, 32], y: 40, h: [-26, 0], a: [-4.6, 3.6, 0.6, 50], b: [1.4, -1, 0, 6], sp: 24 })],
      [2, { r: [0.4, 0, 1], t: [-4, -9, 0], y: 0, h: [24, 2], R: [72, 12, 0.98], L: [-86, 26, 0.98], a: [6, 12.6, 12.4, 40], b: [0.4, -0.6, 0, 40], sp: -150, ex: 4 }],
      [3, { r: [0.4, 0, 0.9], t: [-4, -8, 0], y: 0, h: [16, 2], R: [72, 10, 0.98], L: [-86, 22, 0.98], a: [6, 11, 9, 40], b: [0.4, -0.6, 0, 34], sp: -300, ex: 4 }],
      [3.5, hb({ r: [0.2, 0, -0.4], t: [2, 0, 0], h: [0, 0], a: [2.6, 2.4, 1, 30], b: [-0.6, -1.2, 0, 14], sp: -352 })],
      [4, { sp: -360 }],
    ], { lin: 1 }),
    /* down, and one long leg round the floor: this is what the jump was for */
    fpSweep: at4([
      [0.4, hb({ r: [0, 0, 0.8], t: [-2, 0, 0], h: [0, 0], a: [1, 1, 0, 40], b: [-0.4, -1, 0, 40] })],
      [1, { r: [-1, -0.6, -7.2], t: [16, -8, 30], y: 20, h: [-20, -4], R: [60, -30, 0.94], L: [-30, -40, 0.9], a: [-4.4, 7.4, 0.4, 30], b: [1.4, -1.6, 0, 40] }],
      [2, { r: [-0.4, -1.2, -7.4], t: [18, -16, 0], y: 0, h: [8, -6], R: [100, 4, 0.96], L: [-40, -52, 1], a: [7.4, 10.4, 0.5, 6], b: [0.4, -1.2, 0, 46], sp: -120, ex: 1 }],
      [3, { r: [-0.4, -1.2, -7.2], t: [18, -14, 0], y: 0, h: [8, -6], R: [100, 0, 0.96], L: [-40, -52, 1], a: [7.4, 10, 0.5, 6], b: [0.4, -1.2, 0, 46], sp: -330, ex: 1 }],
      [3.5, hb({ r: [0, 0, -3], t: [8, 0, 0], h: [0, -2], a: [2.6, 3, 0, 10], b: [-0.6, -1.4, 0, 30], sp: -360 })],
      [4, { sp: -360 }],
    ], { lin: 1 }),
    /* both heels: up, and a click, and the whole floor hears it */
    fpStamp: at4([
      [0.5, hb({ r: [0, 0, -3.4], t: [12, 0, 0], h: [0, -8], a: [1.4, 1.4, 0, 24], b: [0, -1.4, 0, 24] })],
      [1, { r: [0, 0, 1], t: [-6, 0, 0], h: [0, 2], R: [66, 34, 0.94], L: [-66, 34, 0.94], a: [1.6, 0.9, 5.4, 46], b: [0.6, -0.9, 5.4, 46], al: 8, ex: 4 }],
      [2, { r: [0, 0, -2.6], t: [12, 0, 0], h: [0, -4], R: [74, -16, 0.96], L: [-74, -16, 0.96], a: [1.6, 2, 0, 0], b: [0, -2, 0, 0], al: 0, ex: 1 }],
      [3, { r: [0, 0, -3.2], t: [14, 0, 0], h: [0, -4], R: [78, -26, 0.96], L: [-78, -26, 0.96], a: [1.6, 2, 0, 0], b: [0, -2, 0, 0], al: 0, ex: 1 }],
    ], { lin: 1 }),
    /* across the whole floor with a leg at either end of her */
    fpLeap: at4([
      [0.5, hb({ r: [-0.4, 0, -1], t: [2, 0, 0], a: [2.6, 1.2, 0, 0], b: [-3, -1.2, 0, 40] })],
      [1, { r: [0.4, 0, -4.4], t: [20, 0, 0], h: [0, -12], R: [140, -30, 0.94], L: [-140, -30, 0.94], a: [-3.4, 1.4, 0, 50], b: [2.6, -1.4, 0, 6] }],
      [2, { r: [0.6, 0, 1.2], t: [-6, 0, 0], h: [0, 4], R: [30, 50, 1], L: [-70, 44, 1], a: [9, 1.2, 8, 30], b: [-4, -1.4, 0, 70], ex: 4 }],
      [3, { r: [1, 0, -4.6], t: [18, 0, 0], h: [0, -8], R: [80, -4, 0.96], L: [-80, -4, 0.96], a: [4, 1.4, 0, 0], b: [-4.6, -1.4, 0, 56] }],
    ], { lin: 1 }),
    fpFly: onceA(0.8,
      [0, { t: [-8, 0, 0], h: [0, 4], R: [30, 50, 1], L: [-80, 40, 1], a: [9, 1.2, 8, 30], b: [-6, -1.4, 3, 70], ex: 4 }],
      [0.35, { t: [-2, 0, 0], h: [0, 6], R: [64, 26, 1], L: [-86, 22, 1], a: [14, 1, 11.6, 50], b: [-14, -1, 9.6, 74], ex: 4 }],
      [0.72, { t: [2, 0, 0], h: [0, 0], R: [74, 16, 1], L: [-86, 16, 1], a: [14, 1, 10, 50], b: [-14, -1, 10, 74], ex: 4 }],
      [1, { t: [14, 0, 0], h: [0, -10], R: [80, 0, 0.98], L: [-80, 0, 0.98], a: [7.6, 1.2, 2.6, 20], b: [-6, -1.4, 4, 60] }]),
    /* one, two, three, and not a breath between them */
    fpBat: at4(
      [
        [1, hb({ r: [0, 0, 0.4], t: [2, 0, 0], h: [0, -2], a: [-3, 1.4, 1.6, 56], b: [0.8, -0.8, 0, 20] })],
        [2, hb({ r: [0.8, 0, 0.8], t: [-12, 0, 0], h: [0, 10], a: [12.8, 0.9, 15, 40], b: [0.6, -0.8, 0, 30], ex: 4 })],
        [2.24, hb({ r: [0.8, 0, 0], y: 26, t: [0, 8, 0], h: [-20, 2], a: [2.4, 0.8, 0, 10], b: [0.6, -2.4, 7, 50] })],
        [2.34, hb({ r: [1.8, 0.6, 0.5], y: 66, t: [-2, 24, -6], h: [-54, 4], a: [1.2, 0.8, 0, 20], b: [15, -0.6, 11.6, 10], ex: 4 })],
        [2.57, hb({ r: [1, 0, 0], y: 0, t: [4, 0, 10], h: [0, 0], a: [-2, 5, 5, 40], b: [1.4, -1, 0, 10] })],
        [2.67, hb({ r: [1.2, -0.4, 0.6], y: -34, t: [-6, -14, 24], h: [10, 6], a: [13, -1.4, 13, 46], b: [0.8, -1, 0, 26], ex: 4 })],
        [3, hb({ r: [1, -0.2, 0.2], y: -44, t: [0, -10, 24], h: [16, 4], a: [9, -5, 9, 44], b: [0.8, -1, 0, 14], ex: 4 })],
      ],
      { cyc: 3, lin: 1 },
    ),
    /* out of the bag and across the floor, second class */
    fpPost: at4([
      [0.5, { r: [0, 0, 0.3], t: [4, 0, 14], y: 10, h: [-8, 6], R: [-14, -40, 0.62], L: [-120, -46, 0.6], a: [-1.4, 1.2, 0, 14], b: [1.4, -1, 0, 0] }],
      [1, { r: [-0.6, 0, -0.4], t: [2, 0, 44], y: 24, h: [-34, 0], R: [-58, 14, 0.7], L: [-130, -40, 0.6], a: [-3, 1.4, 0, 20], b: [2, -1, 0, 0] }],
      [2, { r: [1.8, 0, -0.6], t: [10, 0, -34], y: -14, h: [18, 0], R: [30, 6, 1], L: [-140, -20, 0.8], a: [5, 1.2, 0, 0], b: [-2, -1.2, 0, 40], ex: 4 }],
      [3, { r: [1.8, 0, -0.8], t: [12, 0, -46], y: -18, h: [24, 0], R: [74, 4, 0.98], L: [-146, -14, 0.8], a: [5, 1.2, 0, 0], b: [-2.4, -1.2, 0, 46], ex: 4 }],
    ], { lin: 1 }),
    /* a hand, palm up; it would be rude to push it away */
    fpHand: at4([
      [0.3, hb({ r: [-0.4, 0, -0.4], t: [0, 0, 0], h: [0, 0], a: [-2.4, 1.4, 0, 20], b: [1.8, -1, 0, 0] })],
      [0.7, { r: [-1.2, 0, -2.2], t: [22, 0, 0], h: [0, 10], R: [64, -34, 0.94], L: [-150, -52, 0.7], a: [4.4, 1.2, 0, 0], b: [-3.4, -1.6, 0, 40], ex: 3 }],
      [1, { r: [-0.6, 0, -1.2], t: [12, 0, 10], h: [0, 0], R: [40, -28, 0.7], L: [-150, -52, 0.7], a: [2, 1.2, 0, 0], b: [-3, -1.6, 0, 30], ex: 4 }],
      [2, { r: [3.2, 0, -1.4], t: [13, 0, -14], h: [6, -4], R: [8, 0, 1], L: [-150, -50, 0.7], a: [6.4, 1.2, 0, 0], b: [-2.4, -1.4, 0, 34], ex: 4 }],
      [3, { r: [3, 0, -1.4], t: [12, 0, -14], h: [6, -4], R: [6, 2, 0.98], L: [-150, -50, 0.7], a: [6.4, 1.2, 0, 0], b: [-2.4, -1.4, 0, 34], ex: 4 }],
    ], { lin: 1 }),
    /* the hold. Two bars of it, and `lu` says how far along they are: long on one, up on two, together on three */
    pwLead: { d: 2.6, loop: 1, live: held, k: waltzing({ t: [-2, 0, 0], h: [10, 0], R: [26, -8, 0.74], L: [-58, 8, 0.9], ex: 4 }) },
    pwFollow: { d: 2.6, loop: 1, live: held, k: waltzing({ t: [-5, 0, 0], h: [14, 4], R: [58, 8, 0.9], L: [-20, 8, 0.72], ex: 4 }, 1) },
    /* out under somebody's arm, and out, and out */
    pwOut: { d: 0.5, loop: 1, k: [
      [0, { r: [0, 0, 0.9], t: [-3, 0, 0], h: [0, 2], R: [30, 82, 0.96], L: [-60, -10, 0.8], a: [1, 0.6, 0, 40], b: [-0.6, -0.8, 1.8, 60], sp: 0, ex: 4 }],
      [1, { r: [0, 0, 0.9], t: [-3, 0, 0], h: [0, 2], R: [30, 82, 0.96], L: [-60, -10, 0.8], a: [1, 0.6, 0, 40], b: [-0.6, -0.8, 1.8, 60], sp: -360, ex: 4 }],
    ] },
    /* and the one who does it: an arm up for somebody to go round under */
    pwTurnOut: onceA(0.5, [0, { r: [0, 0, 0], t: [-2, 0, 0], R: [40, 0, 0.8], L: [-40, 40, 0.8] }], [0.5, { r: [0.6, 0, 0.5], t: [-2, 0, 10], h: [0, 10], R: [150, -50, 0.7], L: [-10, 66, 1], a: [2.6, 1.4, 0, 0], b: [-2, -1.6, 0, 30], ex: 4 }], [1, { r: [1.4, 0, -0.6], t: [6, 0, 30], h: [-10, 0], R: [150, -50, 0.7], L: [-6, 10, 1], a: [-2, 1.4, 0, 40], b: [4.6, -1.4, 0, 0], ex: 4 }]),
    /* one ought to */
    pwCurt: onceA(1.5,
      [0, hb({ r: [0, 0, 0.2] })],
      [0.26, { r: [0, 0, 0], t: [0, 0, 0], h: [0, 0], R: [58, -46, 0.94], L: [-58, -46, 0.94], a: [2, 0.8, 0, 0], b: [-2, -1.4, 0, 40] }],
      [0.5, { r: [-0.6, 0, -4.6], t: [15, 0, 0], h: [0, 16], R: [70, -36, 1], L: [-70, -36, 1], a: [3.2, 1.6, 0, 0], b: [-5, -3.2, 0, 62], ex: 3 }],
      [0.68, { r: [-0.6, 0, -4.7], t: [16, 0, 0], h: [0, 16], R: [72, -34, 1], L: [-72, -34, 1], a: [3.2, 1.6, 0, 0], b: [-5, -3.2, 0, 62], ex: 3 }],
      [1, hb({ r: [0, 0, 0.3], h: [0, -2], a: [1.8, 0.6, 0, 14], b: [-1.4, -0.9, 0, 10], ex: 4 })]),
    /* up sideways with both heels together: the way she used to come off the last step of the mill */
    pwClick: { d: 1.1, k: [
      [0, hb({ r: [0, 0, -0.4] })],
      [0.16, hb({ r: [0, 1, -4.4], t: [14, 6, 0], h: [0, -6], a: [0.6, 2, 0, 16], b: [0.2, -2, 0, 16] }), 1],
      [0.34, { r: [0, 0, 0.6], t: [0, -16, 0], h: [0, 6], R: [74, 40, 1], L: [-84, 60, 1], a: [0.6, 6.4, 5, 40], b: [0.4, 3.6, 5, 40], al: 9, ex: 4 }, 2],
      [0.44, { r: [0, 0, 0.6], t: [0, -18, 0], h: [0, 6], R: [74, 46, 1], L: [-84, 66, 1], a: [0.6, 5.8, 5.4, 40], b: [0.4, 4.4, 5.4, 40], al: 9.6, ex: 4 }],
      [0.6, { r: [0, 0, -3], t: [10, 0, 0], h: [0, 0], R: [84, -10, 0.96], L: [-84, -10, 0.96], a: [0.8, 2, 0, 0], b: [0.2, -2, 0, 0], ex: 1 }, 1],
      [0.8, { r: [0, 0, 0.6], t: [-4, 0, 0], h: [0, -6], R: [70, 20, 1], L: [-70, 20, 1], a: [2.2, 0.6, 0, 10], b: [-1.8, -0.8, 0, 20], ex: 4 }],
      [1, { r: [0, 0, 0.6], t: [-4, 0, 0], h: [0, -6], R: [74, 16, 1], L: [-74, 16, 1], a: [2.2, 0.6, 0, 10], b: [-1.8, -0.8, 0, 20], ex: 4 }],
    ] },
    /* one foot, two arms, and no idea what comes after two */
    pwLost: swayA(1.1, { r: [0, 0.6, -0.6], t: [2, 15, 0], h: [-14, 6], R: [84, 34, 0.96], L: [-84, -10, 0.96], a: [0.6, 0.6, 0, 6], b: [2.6, -5.4, 4.6, 40], ex: 2 }, { r: [0, -0.4, -0.2], t: [-6, -17, 0], h: [16, -6], R: [84, -14, 0.96], L: [-84, 38, 0.96], a: [0.2, 0, 0, 24], b: [4.4, -2.6, 6.4, 50] }),
    /* sat down on the boards, all at once, and finding it extremely funny */
    pwKnee: { d: 0.9, loop: 1, k: [
      [0, { r: [-3, 0, -11.2], t: [-17, 0, 0], h: [0, 14], R: [166, -52, 0.98], L: [-26, 6, 0.34], a: [9.4, 3, 0, -18], b: [8.2, -3.4, 0.4, -10], ex: 4 }],
      [0.5, { r: [-3, 0, -11.2], t: [-10, 0, 0], h: [0, -4], R: [166, -52, 0.98], L: [-20, 0, 0.34], a: [9.4, 3, 0, -24], b: [8.2, -3.4, 0.4, -16], ex: 4 }],
      [1, { r: [-3, 0, -11.2], t: [-17, 0, 0], h: [0, 14], R: [166, -52, 0.98], L: [-26, 6, 0.34], a: [9.4, 3, 0, -18], b: [8.2, -3.4, 0.4, -10], ex: 4 }],
    ] },
    /* a hand to the side, and a good deal of laughing */
    pwPuff: swayA(0.8, { r: [0, 0, -1.4], t: [17, 4, 0], h: [0, 0], R: [54, -34, 0.5], L: [-34, -64, 0.8], a: [1.4, 2, 0, 0], b: [-1.4, -2, 0, 0], ex: 4 }, { r: [0, 0, -0.9], t: [10, 0, 0], h: [0, -12] }),
    /* knees on one, hands on two and on three */
    pwClap: { d: 1.3, loop: 1, k: [
      [0, { r: [0, 0, -0.9], t: [5, 0, 0], h: [0, 4], R: [34, -14, 0.6], L: [-34, -14, 0.6], a: [-0.4, 2.2, 0, 0], b: [0.4, -2.2, 0, 0], ex: 4 }],
      [0.24, { r: [0, 0, 0.5], t: [1, 0, 0], h: [0, -4], R: [44, 8, 0.7], L: [-44, 8, 0.7], a: [-0.4, 2.2, 0, 0], b: [0.4, -2.2, 0, 0], ex: 4 }],
      [0.335, { r: [0, 0, 0.3], t: [3, 0, 0], h: [0, -2], R: [-3, 6, 0.66], L: [3, 6, 0.66], a: [-0.4, 2.2, 0, 0], b: [0.4, -2.2, 0, 14], ex: 4 }, 2],
      [0.52, { r: [0, 0, 0.5], t: [1, 0, 0], h: [0, -4], R: [40, 10, 0.68], L: [-40, 10, 0.68], a: [-0.4, 2.2, 0, 0], b: [0.4, -2.2, 0, 14], ex: 4 }],
      [0.667, { r: [0, 0, 0.3], t: [3, 0, 0], h: [0, -2], R: [-3, 8, 0.66], L: [3, 8, 0.66], a: [-0.4, 2.2, 0, 14], b: [0.4, -2.2, 0, 0], ex: 4 }, 2],
      [1, { r: [0, 0, -0.9], t: [5, 0, 0], h: [0, 4], R: [34, -14, 0.6], L: [-34, -14, 0.6], a: [-0.4, 2.2, 0, 0], b: [0.4, -2.2, 0, 0], ex: 4 }],
    ] },
    /* waiting for the fiddle: one toe has already started */
    pwWait: { d: 1.32, loop: 1, k: [
      [0, hb({ r: [0, -0.4, 0.2], t: [-2, 0, 0], h: [-8, -6], a: [3, 1.2, 0, -16], b: [-0.6, -1, 0, 0] })],
      [0.12, hb({ r: [0, -0.4, 0.2], t: [-2, 0, 0], h: [-8, -6], a: [3, 1.2, 0, 0], b: [-0.6, -1, 0, 0] })],
      [0.33, hb({ r: [0, -0.4, 0.5], t: [-2, -2, 0], h: [-2, -8], a: [3, 1.2, 0.6, 24], b: [-0.6, -1, 0, 0] })],
      [0.66, hb({ r: [0, -0.4, 0.5], t: [-2, 2, 0], h: [6, -8], a: [3, 1.2, 0.6, 24], b: [-0.6, -1, 0, 0] })],
      [1, hb({ r: [0, -0.4, 0.2], t: [-2, 0, 0], h: [-8, -6], a: [3, 1.2, 0, -16], b: [-0.6, -1, 0, 0] })],
    ] },
    /* the captain asks: a leg back, an arm behind, and a hand held out */
    pwAsk: onceA(1.1,
      [0, { r: [0, 0, 0], t: [0, 0, 0] }],
      [0.4, { r: [-1.2, 0, -2.4], t: [40, 0, 0], h: [0, -10], R: [70, -30, 0.9], L: [-150, -52, 0.66], a: [4.6, 1.4, 0, -10], b: [-2.2, -1.8, 0, 6] }],
      [0.66, { r: [-1, 0, -2.2], t: [34, 0, 0], h: [0, -28], R: [10, 10, 0.96], L: [-150, -52, 0.66], a: [4.6, 1.4, 0, -6], b: [-2.2, -1.8, 0, 6], ex: 4 }],
      [1, { r: [-1, 0, -1.8], t: [30, 0, 0], h: [0, -26], R: [8, 10, 0.98], L: [-150, -52, 0.66], a: [4.6, 1.4, 0, 0], b: [-2.2, -1.8, 0, 6], ex: 4 }]),
    /* bow and strings: `lu` is how many beats have gone by */
    fiddling: { d: 0.8, loop: 1, k: [
      [0, { r: [0, 0, 0.2], t: [2, -4, -10], h: [-24, 12], R: [30, 2, 0.5], W: [-64, 22], L: [-34, 2, 0.86], a: [-0.6, 2.2, 0, 0], b: [0.8, -2.2, 0, 0] }],
      [0.5, { r: [0, 0, -0.5], t: [6, 4, 2], h: [-24, 16], R: [58, -14, 0.82], W: [-70, 24], L: [-34, 0, 0.84], a: [-0.6, 2.2, 0, 0], b: [0.8, -2.2, 0, 20] }],
      [1, { r: [0, 0, 0.2], t: [2, -4, -10], h: [-24, 12], R: [30, 2, 0.5], W: [-64, 22], L: [-34, 2, 0.86], a: [-0.6, 2.2, 0, 0], b: [0.8, -2.2, 0, 0] }],
    ] },
  });
  /** Both of them turned right round: it is still the same hand in the same hand. */
  function held(p, e, an) {
    if (an.mir < 0) MOTION.mirror(p);
  }
  /** The feet of a waltz, two bars long, with whatever the arms are doing on top. */
  function waltzing(o, back) {
    const s = back ? -1 : 1,
      K = [];
    for (let i = 0; i <= 2; i++) {
      const [x, y] = i & 1 ? ['b', 'a'] : ['a', 'b'],
        side = i & 1 ? -1 : 1,
        f = (k, fwd, rt, up, heel) => ({ [k]: [fwd, rt, up, heel] });
      const at_ = (u, r, f1, f2) => u + i / 2 <= 1.001 && K.push([u + i / 2, Object.assign({}, o, { r }, f1, f2)]);
      at_(0, [0.6 * s, 0, -1.5], f(x, 4 * s, 1.5 * side, 0, 0), f(y, -3 * s, -1.6 * side, 0, 34));
      at_(0.1, [0.4 * s, 0, -0.9], f(x, 1.6 * s, 1.5 * side, 0, 6), f(y, -1 * s, -2.4 * side, 1.4, 46));
      at_(0.2, [0, 0, 0.7], f(x, 0, 1.6 * side, 0, 30), f(y, 0.6 * s, -4.4 * side, 0, 30));
      at_(0.36, [0, 0, 0.9], f(x, 0.2, 1 * side, 0, 36), f(y, 0, -1 * side, 0, 36));
      at_(0.46, [0.2 * s, 0, -0.4], f(x, -1 * s, 1.2 * side, 0, 20), f(y, 1.6 * s, -1.2 * side, 1, 20));
    }
    K[K.length - 1][0] = 1;
    return K;
  }

  /* =============================================== The Last Waltz: the Harvest Floor =============================================== */
  const GOLD = 0xe9b44a,
    PLANK = 0x9a6a3e;
  Object.assign(THING, {
    /** A tall pole wound with ribbon, and a lamp hung off the top of it. */
    dancemast: {
      r: 3,
      light: 78,
      lz: 52,
      art: () =>
        th('dancemast', 34, 70, 4, g => {
          oval(g, 0x3d3a48, 0, 0, 10, 4);
          oval(g, 0x6a6474, -1, -2, 8, 3);
          post(g, 0, 0, 124, 0x7a5436, 6);
          for (let i = 0; i < 8; i++) shape(g, i & 1 ? 0xf3ead6 : 0xc0304a, [-3, -16 - i * 12, 3, -20 - i * 12, 3, -15 - i * 12, -3, -11 - i * 12]);
          oval(g, GOLD, 0, -126, 4, 4);
          // the arm, and what hangs from it
          for (const s of [-1, 1]) {
            wire(g, 0x2a1c26, 5, 0, -110, s * 17, -118);
            wire(g, 0x8a6240, 2.4, 0, -111, s * 17, -119);
            wire(g, 0x2a1c26, 1.4, s * 16, -117, s * 16, -108);
            F(g, 0x241a2a, s * 16 - 6, -109, 12, 15);
            F(g, 0xffcf6a, s * 16 - 4, -107, 8, 10);
            F(g, 0xfff6d0, s * 16 - 2, -105, 4, 6);
            F(g, 0x4a3a34, s * 16 - 5, -111, 10, 3);
          }
        }),
    },
    /** Six planks on two barrels: enough for a fiddle and a drum. */
    bandstand: {
      hw: 47,
      dep: 20,
      art: () =>
        th('bandstand', 104, 26, 4, g => {
          for (const x of [-74, 74]) THING._.barrel(g, x, 2, 26, 14, 0x7a4a2e);
          F(g, 0x241a2a, -96, -40, 192, 40);
          for (let i = 0; i < 5; i++) {
            F(g, shade(PLANK, i & 1 ? 0.1 : 0.02), -94, -38 + i * 5, 188, 5);
            F(g, shade(PLANK, -0.3), -94, -34 + i * 5, 188, 1);
          }
          F(g, shade(PLANK, 0.34), -94, -38, 188, 1);
          F(g, shade(PLANK, -0.36), -94, -13, 188, 11);
          // a swag of cloth along the front of it
          for (let i = 0; i < 6; i++) {
            const x = -94 + i * 31.4;
            shape(g, i & 1 ? 0xf3ead6 : 0xc0304a, [x, -13, x + 31, -13, x + 24, -5, x + 15.5, -2, x + 7, -5]);
            F(g, i & 1 ? 0xffffff : 0xe4576a, x + 4, -12, 22, 1);
            oval(g, GOLD, x, -12, 3, 3);
          }
        }),
    },
    /** What it says is painted on it. */
    dancesign: {
      r: 3,
      act: 'dancesign',
      art: () =>
        th('dancesign', 44, 44, 4, g => {
          for (const x of [-26, 26]) post(g, x, 0, 60, 0x7a5436, 6);
          F(g, 0x241a2a, -38, -80, 76, 44);
          clad(g, 'plank', 0xb98a56, -36, -78, 72, 40);
          F(g, shade(0xb98a56, 0.3), -36, -78, 72, 2);
          // two people, or the best that somebody could do with a big brush
          for (const [x, c, s] of [[-9, 0x2f62b4, 1], [9, 0xc0304a, -1]]) {
            oval(g, c, x, -68, 4, 4);
            shape(g, c, [x - 3, -63, x + 3, -63, x + 7 * s, -46, x - 7 * s, -46]);
            wire(g, c, 2.4, x, -61, 0, -58 + s * 2);
          }
          for (let i = 0; i < 3; i++) F(g, 0x4a3226, -30, -70 + i * 9, 9 - i * 2, 2);
          for (let i = 0; i < 3; i++) F(g, 0x4a3226, 21, -70 + i * 9, 6 + i * 2, 2);
        }),
    },
  });
  const { clad } = ARCH;
  PLAY.LABEL.dancesign = 'Read the sign';
  PLAY.ICON.dancesign = 'eye';
  /** Where the poles stand, from the middle of the floor, and which of them have a string of lamps between them. */
  const MAST = [[-150, -8], [-112, -82], [0, -118], [112, -82], [150, -8]],
    FLOOR = [8.3, 6.2];
  function floorSow(z, id) {
    const q = SCHOOL.clearing(z, id, 9, 7, 4);
    if (!q) return;
    const c = SCHOOL.lay(z, id, q, 9, 7, T.GND, 4),
      put = SCHOOL.put;
    for (let j = -7; j <= 7; j++) for (let i = -9; i <= 9; i++) if ((i / FLOOR[0]) ** 2 + (j / FLOOR[1]) ** 2 < 1) z.t[(q.y + j) * z.w + q.x + i] = T.DOCK;
    // the edge of the wood is not a place for bushes either
    propsIn(z, c.x - 190, c.y - 160, c.x + 190, c.y + 120, p => {
      if (!p.act && /^(tree|brush|rock|bones)$/.test(p.k) && ((p.x - c.x) / 176) ** 2 + ((p.y - c.y) / 140) ** 2 < 1) p.gone = true;
    });
    // nothing that has to stand up stands in the sea
    const num = ISL.indexOf(id) + 1,
      firm = (x, y) => {
        for (let j = -1; j <= 0; j++)
          for (let i = -1; i <= 1; i++) {
            const k = (((y + 4) >> 4) + j) * z.w + ((x >> 4) + i);
            if (z.t[k] <= T.SHAL || z.t[k] === T.ROCK) z.t[k] = T.GND;
            z.is[k] = num;
          }
      };
    for (const [a, b] of [...MAST, [-140, 66], [132, 74], [-84, -106], [-28, -106], [58, -108]]) firm(c.x + a, c.y + b);
    for (const [a, b] of MAST) put(z, id, 'dancemast', c.x + a, c.y + b);
    for (let i = 0; i < 4; i++) {
      const [x0, y0] = MAST[i],
        [x1, y1] = MAST[i + 1],
        y = Math.max(y0, y1);
      put(z, id, 'string', c.x + x0, c.y + y, { len: x1 - x0, dy: y1 - y0, up: 60 + y - y0, r: 0, v: 'lamps', cs: ['#f2c14e', '#ffb36a', '#f6ead0', '#e4728a'] });
    }
    put(z, id, 'bandstand', c.x - 56, c.y - 104);
    put(z, id, 'bench', c.x + 58, c.y - 108, { c: 0x2f62b4 });
    put(z, id, 'dancesign', c.x + 132, c.y + 74);
    put(z, id, 'lamp2', c.x - 140, c.y + 66, { v: id });
    z.nav = null;
    z.sol.clear();
    z.info[id].spots.floor = { x: c.x, y: c.y };
  }
  function floorSign() {
    const b = won('kicks');
    UI.talk({
      n: 'The Harvest Floor',
      s: b
        ? 'It says: THE HARVEST FLOOR. DANCING ON WEDNESDAYS, AND UNTIL SOMEBODY FALLS OFF. Under that, in a very neat, very common hand, somebody has added: EVERY Wednesday.'
        : 'It says: THE HARVEST FLOOR. DANCING ONCE A YEAR, AND UNTIL SOMEBODY FALLS OFF. The boards are the smoothest on the island. In the middle they are worn into a ring.',
      o: [{ t: 'Step back' }],
    });
  }

  /* ---------- the band ---------- */
  /** Sixteen bars in three-four, for one fiddle that has played it every harvest since it was new. */
  const TUNE3 = '74 . 77|76 74 73|74 . 70|69 . .|69 74 77|81 . 79|77 76 73|74 . .|82 . 81|81 79 77|79 . 76|77 . 72|70 74 79|77 . 74|76 73 69|74 . .'.split('|').map(s => s.split(' ').map(Number)),
    HARM = { Dm: [38, 62, 65, 69], Gm: [43, 62, 67, 70], A: [45, 61, 64, 67], F: [41, 60, 65, 69], Bb: [46, 62, 65, 70], C: [36, 60, 64, 67] },
    UNDER = 'Dm Dm Gm A Dm F Gm Dm Bb F C F Gm Dm A Dm'.split(' ').map(k => HARM[k]),
    hz = m => 440 * Math.pow(2, (m - 69) / 12);
  /** One beat of it: n which beat of the bar, b how long a beat lasts, w how much everybody is putting into it. */
  function strikeUp(bar, n, b, w) {
    const B = Snd.mg,
      i = ((bar % 16) + 16) % 16,
      h = UNDER[i],
      L = TUNE3[i],
      t = (m, d, type, g, at = 0) => Snd.tone(hz(m), hz(m), d, type, g, at, B);
    if (n === 0) {
      t(h[0], b * 1.7, 'triangle', 0.5);
      t(h[0] - 12, b * 0.8, 'sine', 0.4);
      Snd.tone(118, 44, 0.15, 'sine', 0.42 * w, 0, B);
    } else {
      for (const m of [h[1], h[2], h[3]]) t(m - (w > 0.7 ? 0 : 12), b * 0.42, 'triangle', 0.13);
      Snd.noise(0.05, 2400, 0.12 * w, 0.8, 'bandpass', 1500, 0, B);
    }
    if (L[n]) {
      // how long it is held: over every rest that follows it
      let d = 1;
      while (n + d < 3 && !L[n + d]) d++;
      const m = L[n];
      Snd.bow(hz(m), b * d * 1.04, 0.24, 0, B);
      // the second time round there are two of them, and somebody hums along at the end
      if (bar >= 16) Snd.bow(hz(m + (h.some(q => (q - m + 3) % 12 === 0) ? -3 : -5)), b * d, 0.1, 0, B);
      if (w > 0.75) Snd.bow(hz(m - 12), b * d, 0.14, 0, B, 'triangle');
      if (w > 0.6 && d > 1) for (const k of [1, 1.5]) t(h[1 + ((k * 2) & 1) + 1] + 12, b * 0.42, 'triangle', 0.1, b * k);
    }
  }
  const beatOf = e => e.beatT || e.D.beat[e.ph],
    /** How far from ONE they are at this moment, in seconds: less than nothing when it is still to come. */
    fromOne = e => (e.beatN === 0 ? e.bt || 0 : e.beatN === 2 ? (e.bt || 0) - beatOf(e) : 9);

  /* ---------- whoever has come ---------- */
  const SPOTS = [-2.72, -2.42, -2.02, -1.12, -0.74, -0.42, 0.34, 0.72, 1.16, 1.98, 2.34, 2.98],
    RIM = [141, 107];
  function harvestCrowd(s) {
    const r = RNG(strHash('harvest') ^ G.seed);
    s.pos = 0;
    s.bar = 0;
    s.folk = SPOTS.map((a, i) => {
      const L = local(r);
      return guest(s.x + Math.cos(a) * RIM[0], s.y + Math.sin(a) * RIM[1], { look: L, ang: a, i, pose: 'pwClap', lazy: 0.08, th: Math.atan2(-Math.sin(a) * 1.3, -Math.cos(a)), go: folkStep, id2: r() });
    });
    // two of them play, and somebody has stood under the same lamp all evening
    const y = s.y - 103.5;
    s.fiddler = guest(s.x - 76, y, { z: 17, look: OF(Object.assign({}, local(r), { wpn: { k: 'fiddle', c: '#a8542c', h: '#4a2f24' }, hat: 'wide', beard: 'full', scale: 1 })), pose: 'fiddling', th: 1.2, go: q => (q.lu = s.pos / 2) });
    guest(s.x - 34, y + 1, { z: 13, draw: (g, X, Y) => putPic(g, THING.drum.art({ v: 1 }), X, Y), at: 0 });
    s.drummer = guest(s.x - 34, y - 0.5, { z: 17, look: OF(Object.assign({}, local(r), { hat: 'none', scale: 0.98 })), pose: 'drum', th: 1.7, go: q => (q.lu = s.pos / 3) });
    s.eben = guest(s.x + 112, s.y - 70, { n: 'Eben Thole', look: Object.assign({}, POST.EBEN.look, { wpn: { k: 'watch', g: '#e9b44a' } }), act: 'poWatch', th: 2.2 });
    s.band = guest(s.x, s.y, { noShade: 1, draw() {}, at: 0, go: bandStep }); // keeps the time, and is nobody
  }
  /** The time everybody is keeping. In a scene nobody else counts it, so the band does. */
  function bandStep(q, dt) {
    const e = S && S.e;
    if (!e || e.gone) return;
    if (dt > 0 && S.play && (R.cine || e.peace || e.felled)) bossBeat(e, e.D, dt);
    S.pos = S.bar * 3 + (e.beatN || 0) + clamp((e.bt || 0) / beatOf(e), 0, 1);
    if (R.p.pose === 'pwClap') R.p.lu = S.pos / 3;
  }
  /** How many couples are on the floor. They keep their distance from each other whenever it was that they joined in. */
  function onFloor(s, n) {
    s.pairs = n;
    if (n && s.pos0 !== undefined) return;
    s.pos0 = n ? s.pos : undefined;
    for (const q of s.folk) {
      q.slot = undefined;
      q.in = 0;
    }
  }
  const THIRD = TAU / 3,
    dancing = (s, q) => !!s.pairs && (s.pairs > 3 || !((q.i >> 1) & 1));
  /** The couples go round the edge of the floor, turning as they go; the rest of them clap on two and three. */
  function folkStep(q, dt) {
    const s = S,
      p = R.p,
      c = q.i >> 1;
    if (!s) return;
    /** Over there, on foot; true once they are. */
    const walk = (x, y, v) => {
      const d = hypot(x - q.x, y - q.y);
      if (d < 3) return true;
      const k = Math.min(d, v * dt) / d;
      q.f = x > q.x ? 1 : -1;
      q.x += (x - q.x) * k;
      q.y += (y - q.y) * k;
      q.th = q.lu = undefined;
      q.pose = null;
      q.mvA = R.t;
      q.mvS = v;
      return false;
    };
    if (q.x0 === undefined) [q.x0, q.y0, q.th0] = [q.x, q.y, q.th];
    q.solid = 0;
    if (dancing(s, q)) {
      const rot = (s.pos - s.pos0) * 0.052,
        n = Math.floor(s.pos / 3);
      if (q.slot === undefined) q.slot = (SPOTS[c * 2] + SPOTS[c * 2 + 1]) / 2 + Math.round(rot / THIRD) * THIRD;
      const a = q.slot - rot,
        th = Math.PI * (n + smooth(s.pos / 3 - n)) + c * 1.7 + (q.i & 1 ? Math.PI : 0),
        x = s.x + Math.cos(a) * 125 - Math.cos(th) * 4.8,
        y = s.y + Math.sin(a) * 91 - Math.sin(th) * 2.4;
      if (!q.in && !walk(x, y, 78)) return;
      q.in = 1;
      q.x = x;
      q.y = y;
      q.th = th;
      q.pose = q.i & 1 ? 'pwFollow' : 'pwLead';
      q.lu = s.pos / 6 + 0.001;
      if (R.cine) return;
      q.solid = 1; // it is their floor as well
      if (q.i & 1 || s.bumpT > R.t || p.dead || hypot(x - p.x, (y - p.y) * 1.35) > 19) return;
      s.bumpT = R.t + 5;
      say(q, pick(['Mind the paint!', 'Room for one more!', 'Evening, captain!', 'Round the EDGE, if you please!']), 1.6);
      return;
    }
    // everybody else, a step further back; and another for anybody who comes flying off the floor
    const d = hypot(q.x0 - p.x, (q.y0 - p.y) * 1.4),
      a = Math.atan2(q.y0 - s.y, q.x0 - s.x);
    q.off = (q.off || 0) + ((s.pairs ? 13 : 0) + (d < 26 && !R.cine ? 26 - d : 0) - (q.off || 0)) * Math.min(1, dt * 7);
    const x = q.x0 + Math.cos(a) * q.off,
      y = q.y0 + Math.sin(a) * q.off * 0.8;
    if (hypot(x - q.x, y - q.y) > 9 && !walk(x, y, 70)) return;
    q.x = x;
    q.y = y;
    q.th = q.th0;
    const hot = s.cheer > R.t;
    q.pose = hot ? 'cheer' : 'pwClap';
    q.lu = hot ? undefined : s.pos / 3;
  }
  /** Something worth shouting about. */
  function applause(s, sec, line) {
    s.cheer = R.t + sec;
    Snd.play('coin');
    const L = s.folk.filter(q => !dancing(s, q));
    if (line) say(rnd.pick(L.length ? L : s.folk), line, 2);
  }

  /* ---------- three lights in the middle of the floor ---------- */
  const shoe = (g, x, y, a, c) => {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(2.2, 0, 4.2, 2.1, 0, 0, TAU);
    g.ellipse(-4.4, 0, 2, 1.7, 0, 0, TAU);
    g.fill();
    g.restore();
  };
  SETS.waltz = {
    wx: 'clear',
    light: [1.2, 1.14, 1],
    enter(s, e) {
      if (!S) return;
      if (S.lit) s.t = 2;
      S.lit = 1;
      if (!S.play) musicOn(S, e, 0);
    },
    draw(g, X, Y, s, now) {
      const e = s.own,
        x = s.x - X,
        y = s.y - Y,
        on = clamp(s.t * 1.4, 0, 1);
      if (!e || !e.D || !e.D.beat) return;
      const b = beatOf(e),
        u = clamp((e.bt || 0) / b, 0, 1),
        n = e.beatN || 0;
      g.save();
      g.translate(x, y);
      g.scale(1, 0.74);
      g.strokeStyle = '#5b3a24';
      g.lineWidth = 2;
      for (const r of [47, 66]) {
        g.globalAlpha = 0.75;
        g.beginPath();
        g.arc(0, 0, r, 0, TAU);
        g.stroke();
      }
      for (let i = 0; i < 3; i++) {
        const a = -Math.PI / 2 + (i * TAU) / 3,
          k = i === n ? (1 - u * u) * on : 0,
          c = i ? '#f6ead0' : '#ffd76a';
        g.globalAlpha = 0.3 + 0.62 * k;
        g.strokeStyle = k > 0.05 ? c : '#c9a06a';
        g.lineWidth = 12 + k * 3;
        g.beginPath();
        g.arc(0, 0, 56.5, a - 0.94, a + 0.94);
        g.stroke();
        // left, right, left; and then the other way about
        const o = Math.floor(S ? S.bar : 0) & 1 ? -1 : 1;
        g.globalAlpha = 0.5 + 0.5 * k;
        for (const [d, sd] of [[-7, -1], [7, 1]]) {
          const q = a + d / 57,
            lead = (sd === o) === (i !== 1);
          shoe(g, Math.cos(q) * 56.5, Math.sin(q) * 56.5, a + Math.PI / 2 + sd * 0.16, k > 0.05 ? (lead ? '#7a2438' : '#b07a4a') : lead ? '#5b3a24' : '#8a5f3a');
        }
      }
      g.restore();
      g.globalAlpha = 1;
      void now;
    },
    over(g, X, Y) {
      // being turned round by somebody: when the ring closes it is ONE, and ONE is yours if you take it
      const h = S && S.hold;
      if (!h || h.out || R.cine) return;
      const left = h.left,
        x = h.x - X,
        y = h.y - Y - 14,
        near = Math.abs(left) < LEAD;
      if (left > 0.95) return;
      g.globalAlpha = clamp((0.95 - left) * 6, 0, 0.95);
      for (const [r, c, w] of [
        [19, '#1b1330', 4],
        [19, near ? '#ffd76a' : '#f6ead0', 2],
        [19 + Math.max(0, left) * 54, '#1b1330', 4],
        [19 + Math.max(0, left) * 54, near ? '#ffd76a' : '#ffffff', 2],
      ]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        g.ellipse(x, y, r, r * 0.92, 0, 0, TAU);
        g.stroke();
      }
      g.globalAlpha = 1;
    },
  };

  /* =============================================== The Last Waltz: the dance itself =============================================== */
  const LEAD = 0.17, // seconds either side of ONE in which the captain can take over
    WALTZ = { k: 'kicks', c: '#2b2138', g: '#e9b44a', so: '#120c1c', st: '#c0304a', rb: '#d8344e', hl: 1 };
  /** Two people as one: a leads, b follows, both about the point h, turned by th. */
  function pairUp(a, b, h, th, D = 5) {
    const c = Math.cos(th),
      s = Math.sin(th);
    a.x = h.x - c * D;
    a.y = h.y - s * D * 0.5;
    b.x = h.x + c * D;
    b.y = h.y + s * D * 0.5;
    a.th = th;
    b.th = th + Math.PI;
    a.lu = b.lu = S.pos / 6 + 0.001;
    a.mvA = b.mvA = -9;
  }
  const unpair = q => {
    if (!q) return;
    q.pose = null;
    q.th = q.lu = undefined;
    q.bareW = 0;
    if (q.st === 'exec') q.st = 'idle';
  };
  /** Let go of each other, whatever was going on. */
  function letGo() {
    if (!S || !S.hold) return;
    R.p.inv = Math.min(R.p.inv, 0.3);
    unpair(S.e);
    unpair(R.p);
    S.hold = null;
    S.cue = '';
  }
  /** Her hand has been taken: called when it lands, and it cannot be refused. */
  function mayI(e, v) {
    if (v.kind !== 'player' || !S || S.hold || v.dead) return false;
    if (v.art) dropArt(v);
    for (const q of [e, v]) Object.assign(q, { st: 'exec', mv: null, t: 0, z: 0, vx: 0, vy: 0, vz: 0, act: null, bareW: 1 });
    e.str = null;
    e.pose = 'pwLead';
    v.pose = 'pwFollow';
    e.mvN = (e.mvN || 0) + 1;
    v.mvN = (v.mvN || 0) + 1;
    v.inv = 9; // nothing else has any business with either of them
    In.clear();
    S.hold = { x: (e.x + v.x) / 2, y: (e.y + v.y) / 2, th0: Math.atan2((v.y - e.y) * 2, v.x - e.x), from: S.pos, one: Math.floor(S.pos / 3 + 0.4) * 3 + 3, u: 0, left: 9 };
    Snd.play('dodge');
    VFX.add({ k: 'pop', x: S.hold.x, y: S.hold.y, z: 16, r: 24, dur: 0.22, c: '#ffd76a' });
    if (!S.told) {
      S.told = 1;
      toast('When the ring closes it is ONE. Press anything, and you lead');
    }
    return true;
  }
  /** Round, and round; and on ONE somebody has to lead. */
  function holding(e, p, dt) {
    const h = S.hold,
      b = beatOf(e);
    if (h.out) {
      // out under the arm, turning, as far as it goes
      h.t += dt;
      if (h.t > 0.26 && p.pose === 'pwTurnOut') unpair(p); // and you have your hands back before she has her feet
      const u = clamp(h.t / 0.44, 0, 1),
        d = 6 + 62 * (1 - (1 - u) * (1 - u));
      const q = h.out;
      moveIn(R.z, q, h.x + Math.cos(h.a) * d - q.x, h.y + Math.sin(h.a) * d * 0.8 - q.y, 'walk');
      if (u < 1) return;
      letGo();
      setStagger(e, 2.5);
      Snd.play('bell');
      return;
    }
    h.u = S.pos - h.from;
    h.left = (h.one - S.pos) * b;
    // toward the middle, with everybody looking
    const k = Math.min(1, dt * 1.6);
    h.x += (S.x - h.x) * k * 0.5;
    h.y += (S.y - h.y) * k * 0.5;
    pairUp(e, p, h, h.th0 - (Math.PI * h.u) / 3);
    S.cue = h.left < 0.42 ? 'light' : '';
    if (often(16, dt)) part(h.x + rnd.r(-12, 12), h.y + rnd.r(-5, 5), 1, { c: '#ffe9b0', l: 0.5, s: 1.2, vz: 34, g: 40 });
    const hit = h.left < 0.62 && ['light', 'heavy', 'dodge', 'jump', 'guard', 's1', 's2', 's3'].some(q => In.hit(q));
    if (hit && Math.abs(h.left) <= LEAD) {
      // you lead
      S.led = (S.led || 0) + 1;
      h.out = e;
      h.t = 0;
      h.a = angTo(p, e);
      S.cue = '';
      e.th = undefined;
      act(e, 'pwOut');
      e.lu = undefined;
      act(p, 'pwTurnOut');
      p.lu = undefined;
      p.t = 0;
      p.f = Math.cos(h.a) >= 0 ? 1 : -1;
      p.aim = h.a;
      p.th = Math.atan2(Math.sin(h.a) * 1.35, Math.cos(h.a));
      num(e.x, e.y, 54, 'You lead!', '#ffd76a', 1);
      Snd.play('level');
      hitstop(0.08);
      punch(0.05);
      ringFx(h.x, h.y, 60, '#ffd76a');
      burst(h.x, h.y, 14, ['#ffd76a', '#fff', '#e4728a'], 26, 150, { gl: 1 });
      gainBreath(14);
      useXp('kicks', 3);
      applause(S, 2.2, pick(['The CAPTAIN has it!', 'Did you SEE that?', 'Now that is a turn!', 'Oh, very NICE.']));
    } else if (hit || h.left < -LEAD) {
      // she leads, and out of the door you go
      const a = angTo(e, p);
      letGo();
      Object.assign(p, { inv: 0, st: 'idle' });
      e.t = 0;
      e.f = Math.cos(a) >= 0 ? 1 : -1;
      e.st = 'exec';
      act(e, 'pwTurnOut');
      later(0.5, () => e.pose === 'pwTurnOut' && unpair(e));
      strike(e, p, Object.assign({}, e.D.mv.hand, { take: null, d: 1.25, kb: 250, lift: 140, big: 1, tele: 0 }), e.x, e.y);
      e.think = 0.9;
      Snd.play('heavy');
      say(e, pick(hit ? ['That was TWO.', 'Early. Eager, but early.', 'You counted. I could hear it.'] : ['That was ONE. It has gone.', 'You have to TAKE it.', 'Late. The post is never late.']), 2);
    }
  }

  /** Long on one, short on two, and three is only to bring the feet together. */
  WAY.waltz = (e, t, d, dt, P, sp) => {
    const u = S ? S.pos % 3 : 0,
      v = u < 1 ? 2.2 - u * 1.1 : u < 2 ? 1.05 : 0.5;
    if (S && e.inBar !== S.bar) {
      e.inBar = S.bar;
      if (rnd() < 0.3) e.turn = -(e.turn || 1);
      e.gapN = P.gap + rnd.r(-14, 16);
    }
    if (d > P.gap + 54) return void walkTo(e, t.x, t.y, sp * 1.5 * v * 0.7, dt);
    const at_ = s => {
      const a = angTo(t, e) + s * 0.72;
      return [t.x + Math.cos(a) * (e.gapN || P.gap), t.y + Math.sin(a) * (e.gapN || P.gap) * 0.85];
    };
    let g = at_(e.turn || 1);
    if (homeward(e, g[0], g[1]) > 112) {
      const o = at_(-(e.turn || 1));
      if (homeward(e, o[0], o[1]) < homeward(e, g[0], g[1])) {
        e.turn = -(e.turn || 1);
        g = o;
      }
    }
    if (hypot(g[0] - e.x, g[1] - e.y) > 5) tread(e, Math.atan2((g[1] - e.y) / 0.85, g[0] - e.x), sp * v, dt);
  };
  /** A blow that lands on beat n of a bar (0 is ONE), and at least `lead` beats from now, so that it can always be seen coming. */
  const W3 = (nm, k, an, n, lead, o = {}) => {
    const pre = o.pre;
    return X(nm, k, Object.assign({ an, wb: 3, cb: 0.5, rb: 1.6, st: 60 }, o, {
      pre(e, m, t) {
        const b = beatOf(e),
          at = (e.beatN || 0) + (e.bt || 0) / b;
        let q = (((n - at) % 3) + 3) % 3;
        while (q < lead) q += 3;
        e.wd = q * b;
        if (m.mt) e.hold = m.mt[0] * m.mt[1] * b;
        if (pre) pre(e, m, t);
      },
    }));
  };
  const stampRing = (e, r = 158) => {
    R.haz.push({ k: 'ring', own: e, m: { k: 'ring', sp: 190, rg: r, d: 0.85, kb: 90, el: 'wind', big: 1 }, x: e.x, y: e.y, t: 0, r: 10, dur: r / 190 + 0.04, el: EL.bell, hits: new Set() });
    quake(e.x, e.y, 22, '#ffe08a', 4);
    Snd.play('heel');
    Snd.play('drum');
  };

  add('kicks', {
    who: 'perp',
    lvl: 14,
    prize: 'waltz',
    hour: 19.2,
    q: { n: 'The Last Waltz', d: 'Perpetua Wend went to one harvest dance in her life, and danced the last one by herself. She would like to have it again.', t: 'Ask Perpetua what is left to learn' },
    ask: ['May I have the last dance?', 'Once more round the floor?'],
    where: t => WORLD.info.orchardback.spots.floor || { x: t.bx, y: t.by + 120 },
    from: [-58, 26],
    foe: [16, -6],
    say: {
      soon: 'There is ONE thing. But it goes in threes, and you are still looking at your boots. Come back when you have forgotten that you are wearing any.',
      left: 'You have left the floor. The band plays on without you',
      back: 'You went out for some air. People do. The floor will still be there.',
      lost: ['You were counting. One does count. One must not be SEEN to.', 'That is what the floor is for. It is a very good floor. I have had it myself.', 'One, two, and down you went. Nearly a waltz.'],
      wake: 'You come round on a blue bench. Somebody has taken off your boots, and polished them',
      after: ['We go on Wednesdays now. All of them.', 'He counts out loud. I have not told him. I can feel it through his waistcoat.', 'There. NOW I have a knee.'],
    },
    news: ['THE LAST WALTZ, NINETEEN YEARS LATE', 'The Harvest Floor on Orchard-on-the-Back was opened on an ordinary evening, and nobody can say who asked for it. The postwoman danced the last one. She did not dance it by herself. There will be no post on Thursday morning before ten.'],
    sow: floorSow,
    crowd: harvestCrowd,
    stop: letGo,

    boss: {
      n: 'Perpetua Wend',
      t: 'Fifty-one years, and never late',
      vit: 0.86,
      hits: 0.92,
      po: 1.1,
      el: 'bell',
      spd: 82,
      touch: 'May I?',
      look: Object.assign({}, POST.SHOD, { scale: 1.04, wpn: WALTZ }),
      idle: 'idle',
      intro: ['They hold the harvest dance here. I have put the invitations through every door on this island, fifty-one times.', 'I went to it once. I had bought the boots.', 'It goes in threes. Most people get as far as two, and then they think about it.'],
      again: ['Mind my feet.', 'They are the same feet. Count.'],
      win: 'Oh dear. Oh, dear me. That was the FLOOR.',
      ph: [
        { hp: 1, spd: 1 },
        { hp: 0.66, spd: 1.12, line: 'Well! That was the walking part. ...You may as well all come in. You are letting the evening in.' },
        { hp: 0.33, spd: 1.24, line: 'Eben! Hold my hat!' },
      ],
    },

    duel: {
      k: 'kicks',
      meter: 3,
      score: 1,
      beat: [0.44, 0.4, 0.365],
      stance: Object.assign({ r: [0, 0, -0.3], t: [-2, 0, 0], y: 12, h: [-8, 0], a: [2.4, 1.1, 0, 0], b: [-1.8, -1.1, 0, 22] }, HB),
      rel: Object.assign({ r: [0, 0, 0.4], t: [-2, 0, 0], a: [1.4, 0.9, 0, 0], b: [-1.2, -1, 0, 10] }, HB),
      ready(p, t, id) {
        // down on one, up on two, and still up on three; the feet are never quite put away
        const q = S ? S.pos : t / 0.42 + id * 3,
          u = ((q % 3) + 3) % 3,
          k = Math.exp(-u * 2.6),
          r = Math.sin(clamp(u - 0.7, 0, 2.3) * 1.366);
        p[2] += r * 0.9 - k * 1.5;
        p[4] += k * 2;
        p[8] += k * 5 - r * 3;
        p[5] += Math.sin(q * 1.047) * 3;
        p[26] = r * 34;
        p[25] = r > 0.6 ? (r - 0.6) * 2 : 0;
        p[30] = 22 + r * 16;
      },
      gait: { lift: 1.3, wide: 0.7, bob: 1.1, sway: 0.7, arms: 0, lean: -3, len: 1.1, nod: 0 },
      guard: { r: [-0.6, 0, 0.3], t: [-5, 0, 0], h: [0, 4], a: [5.6, 0.8, 9, 34], b: [0, -0.9, 0, 12], R: [150, -52, 0.7], L: [-150, -52, 0.7], g: 0 },
      wait: 'pwWait',
      greet: 'pwCurt',
      roar: 'pwClick',
      stag: 'pwLost',
      knee: 'pwKnee',
      gloat: 'pwPuff',
      cry: 'heel',
      tip: 'She goes in threes, and lands on ONE. So can you: a kick on ONE counts half as much again',
      onBeat(e, n) {
        if (!S || S.e !== e) return;
        if (n === 0) S.bar++;
        const b = beatOf(e);
        if (S.play) strikeUp(S.bar, n, b, S.loud || 0.5 + e.ph * 0.2);
        if (R.cine || e.felled || e.peace) return;
        // the count, where you can see it
        VFX.add({ k: 'ring', x: e.x, y: e.y, r: n ? 20 : 36, dur: n ? 0.2 : 0.3, c: n ? '#f6ead0' : '#ffd76a' });
      },
      tick(e, t, d, dt) {
        if (S && S.hold) holding(e, R.p, dt);
      },
      fell: letGo,
      /** On ONE she is in the air, or thinking about it. At any other time she has been doing this for fifty-one years. */
      shell(v, dir, m, a) {
        if (a.kind !== 'player' || !S || v.st === 'stagger') return 1;
        const k = m.el === 'shot' ? 9 : Math.abs(fromOne(v)) < 0.13;
        if (k !== true) return 0.88;
        const bar = Math.round(S.pos / 3);
        if (S.one !== bar) {
          S.one = bar;
          S.ones = (S.ones || 0) + 1;
          VFX.add({ k: 'star', x: v.x, y: v.y, z: 17, a: dir, r: 22, n: 4, dur: 0.2, c: '#ffd76a', c2: '#fff6d0' });
          num(v.x, v.y, 64, 'One!', '#ffd76a', 1);
          const h = UNDER[((S.bar % 16) + 16) % 16];
          Snd.tone(hz(h[1] + 24), hz(h[1] + 24), 0.7, 'triangle', 0.3);
          Snd.tone(hz(h[3] + 24), hz(h[3] + 24), 0.5, 'sine', 0.2, 0.05);
          if (S.ones % 4 === 0) applause(S, 1.1);
        }
        return 1.5;
      },
      mv: {
        /* a whole bar to see it coming in */
        one: W3('One', 'arc', 'fpOne', 0, 2.2, { rg: 54, a: 110, d: 1.1, kb: 130, st: 200 }),
        two: W3('And Two', 'line', 'fpTwo', 0, 1.6, { rg: 66, wd: 26, d: 1.15, kb: 210, st: 170 }),
        turn: W3('Pirouette', 'circle', 'fpTurn', 0, 1.6, { rg: 54, d: 1.2, kb: 190, st: 120 }),
        sweep: W3('Mind the Step', 'circle', 'fpSweep', 0, 2.2, { rg: 66, tall: 12, d: 1.1, kb: 120, st: 110, nopar: 1 }),
        hand: W3('May I?', 'arc', 'fpHand', 0, 2.2, { rg: 52, a: 80, d: 0, kb: 0, st: 240, nopar: 1, hard: 1, take: mayI, rb: 2.2, pre: e => (e.D.mash = ['away']) }),
        /* and on the other beats of it */
        twoQ: W3('Two', 'line', 'fpTwo', 1, 0.45, { rg: 66, wd: 26, d: 0.9, big: 0, kb: 90, st: 170 }),
        turnQ: W3('Three', 'circle', 'fpTurn', 2, 0.45, { rg: 52, d: 1, kb: 150, st: 120 }),
        oneQ: W3('One', 'arc', 'fpOne', 0, 0.45, { rg: 54, a: 110, d: 1, kb: 160, st: 200 }),
        away: W3('Return to Sender', 'circle', 'fpTurn', 0, 0.7, {
          rg: 58, d: 1, kb: 280, st: 0, hard: 1,
          // whoever is in such a hurry gets asked to dance the next time
          pre: e => (e.D.mash = ['hand']),
        }),
        bat: W3('One, Two, Three', 'arc', 'fpBat', 0, 2.2, { rg: 56, a: 120, d: 0.75, big: 0, kb: 60, st: 150, mt: [3, 1], run: 84, trk: 3, rb: 1.2 }),
        stamp: W3('Both Heels', 'do', 'fpStamp', 0, 2.2, { d: 1, hard: 1, rb: 1.8, fn: e => stampRing(e) }),
        stampQ: W3('Both Heels', 'do', 'fpStamp', 2, 0.45, { d: 1, hard: 1, fn: e => stampRing(e, 130) }),
        post: W3('Second Class', 'proj', 'fpPost', 2, 1.2, { n: 3, spread: 38, sp: 185, rad: 9, life: 1.7, d: 0.85, kb: 90, big: 0, shp: 'page', el: 'wind' }),
        post1: W3('First Class', 'proj', 'fpPost', 0, 0.45, { n: 5, spread: 74, sp: 205, rad: 9, life: 1.6, d: 0.85, kb: 90, big: 0, shp: 'page', el: 'wind' }),
        /* off on one, down on three */
        leap: W3('The Long Way Round', 'leap', 'fpLeap', 0, 1.2, {
          lp: 'fpFly', rg: 220, rad: 44, hi: 58, d: 1.35,
          pre(e, m) {
            m.ld = 2 * beatOf(e) * (e.pspd || 1);
          },
        }),
      },
      ans: [['side', 0.16], ['hop', 0.1], ['guard', 0.12]],
      shot: [['side', 0.34]],
      riposte: ['away'],
      mash: ['away'],
      mashN: 9,
      wake: ['away'],
      bark: {
        taunt: ['Do not look at your feet. They know you are looking.', 'Up on the toes! It is only the ground.', 'And ONE. And ONE.'],
        stag: ['Where did ONE go?', 'Two... three... two?', 'Oh, I have lost my place.'],
        hurt: ['On the BEAT, too.', 'Well delivered.'],
      },
      ph: [
        {
          set: 'waltz', way: 'waltz', gap: 66, rest: [0.2, 0.9], taunt: 'pwCurt', far: ['leap'], from: [0],
          str: [
            [['one'], 4, 0, 88],
            [['one', 'two'], 5, 0, 88],
            [['two', 'turn'], 4, 0, 92],
            [['sweep'], 3, 0, 84, 5],
            [['hand'], 4, 0, 80, 10],
            [['leap'], 2, 90, 230, 7],
          ],
        },
        {
          way: 'waltz', gap: 70, rest: [0.1, 0.7], taunt: 'pwCurt', far: ['leap', 'turn'], from: [0],
          str: [
            [['one', 'turnQ', 'two'], 5, 0, 88],
            [['two', 'turnQ', 'oneQ'], 4, 0, 92],
            [['sweep', 'two'], 3, 0, 84, 4],
            [['stamp', 'one'], 3, 0, 120, 6],
            [['post', 'post1'], 4, 74, 300, 4],
            [['leap', 'turn'], 3, 70, 230, 5],
            [['hand'], 4, 0, 80, 9],
          ],
        },
        {
          way: 'waltz', gap: 62, rest: [0, 0.45], taunt: 'pwClick', far: ['leap', 'oneQ'],
          str: [
            [['bat', 'turn'], 5, 0, 92],
            [['one', 'twoQ', 'turnQ', 'oneQ'], 5, 0, 88],
            [['stamp', 'stampQ', 'one'], 3, 0, 130, 5],
            [['leap', 'twoQ', 'turnQ'], 4, 60, 230, 4],
            [['post1', 'post', 'post1'], 3, 80, 300, 6],
            [['sweep', 'sweep'], 3, 0, 84, 5],
            [['hand'], 4, 0, 84, 8],
          ],
        },
      ],
    },

    scene: { intro: waltzIntro, change: waltzChange },
    end: waltzEnd,
  });

  /* ---------- how it begins, changes and ends ---------- */
  /** The band comes in, on ONE. */
  function musicOn(s, e, loud) {
    s.play = 1;
    s.loud = loud;
    s.bar = -1;
    e.beatN = 2;
    e.bt = beatOf(e) - 0.03;
  }
  function* waltzIntro(e, L) {
    const s = S,
      p = R.p;
    // a floor, a lot of lamps, and nobody on it but her
    e.act = 'pwWait';
    e.th = FACING;
    R.focus = { x: s.x, y: s.y - 26 };
    R.zoomT = 0.8;
    yield 1.5;
    R.focus = e;
    R.zoomT = 1.55;
    yield* speak(e, L[0]);
    yield* speak(e, L[1], 2);
    // somebody has been standing under the same lamp since it was lit
    R.focus = s.eben;
    yield 1.3;
    R.focus = e;
    e.act = null;
    turnTo(e, p.x);
    // the fiddler finds his A
    for (const [m, d] of [[69, 0.5], [69.4, 0.24], [69, 0.4], [76, 0.6]]) {
      Snd.tone(hz(m), hz(m), d + 0.2, 'sawtooth', 0.09, 0, Snd.mg);
      yield d * 0.7;
    }
    yield* speak(e, L[2], 2);
    musicOn(s, e, 0.6);
    setPiece('waltz', e);
    R.focus = { x: s.x, y: s.y - 8 };
    R.zoomT = 1;
    nameCard(e);
    yield beatOf(e) * 6;
    R.focus = e;
    R.zoomT = 1.5;
    act(e, 'pwCurt');
    p.bareW = 1;
    act(p, 'pwAsk');
    yield 1.35;
    unpair(p);
    s.loud = 0;
  }
  function* waltzChange(e, n, i) {
    const s = S,
      eb = s.eben;
    letGo();
    if (i === 1) {
      act(e, 'pwPuff');
      yield* speak(e, n.line, 2);
      // in they come
      onFloor(s, 3);
      s.loud = 0.8;
      R.focus = { x: s.x, y: s.y - 4 };
      R.zoomT = 0.86;
      applause(s, 1);
      yield 2;
      R.focus = e;
      R.zoomT = 1.55;
      act(e, 'poFind');
      yield 0.5;
      yield* speak(e, 'There is a second delivery.', 1.2);
      act(e, 'pwClick');
      yield 0.62;
      Snd.play('heel');
      yield 0.3;
    } else {
      yield* speak(e, n.line, 0.8);
      act(e, 'throw');
      e.f = eb.x > e.x ? 1 : -1;
      yield 0.22;
      dress(e, { hat: 'none' });
      Snd.play('dodge');
      const T_ = 0.85,
        h = toss(hatArt('post', '#2f62b4', '#e9b44a'), e.x, e.y, 32, (eb.x - e.x) / T_, (eb.y - e.y) / T_, 160 * T_, { quiet: 1 });
      R.focus = h;
      yield T_;
      h.gone = true;
      // there is only one safe place for it
      toss(hatArt('straw', '#d9bf84', '#7a8a4a'), eb.x + 5, eb.y + 1, 30, 16, 5, 70, { quiet: 1 });
      eb.look = Object.assign({}, eb.look, { hat: 'officer', hatC: '#2f62b4' });
      R.focus = eb;
      Snd.play('coin');
      yield 0.8;
      onFloor(s, 6);
      s.loud = 1;
      R.focus = e;
      act(e, 'pwClick');
      yield 0.62;
      Snd.play('heel');
      yield 0.3;
    }
    s.loud = 0;
  }
  /** Nobody finishes a teacher. She sat down; one asks. */
  function* waltzEnd(e, first, s) {
    const p = R.p,
      eb = s.eben,
      side = p.x < e.x ? -1 : 1,
      skip = () => R.cine && R.cine.skip,
      h = { x: 0, y: 0 },
      f = { x: 0, y: 0 };
    letGo();
    p.bareW = 1;
    setPiece('waltz', e);
    onFloor(s, 0);
    s.play = 1;
    s.loud = 0.35;
    e.beatT = 0.5; // the slow one
    act(e, 'pwKnee');
    yield* speak(e, first ? 'No, no. I am not hurt. It is only that I have not laughed SITTING DOWN since I do not know when.' : pick(['Down again! At my age they usually send somebody.', 'I like it down here. One can see everybody’s boots.']), 1.6);
    yield* walkIn(p, e.x + side * 25, e.y + 3, 84);
    turnTo(p, e.x);
    turnTo(e, p.x);
    act(p, 'pwAsk');
    yield 1;
    act(e, 'poRise');
    yield 1.1;
    /** Both of them, for a while, along `way` (0 to 1), with something said over the top of it. */
    const dance = function* (a, b, sec, line, way) {
      if (a.pose !== 'pwLead') {
        a.pose = 'pwLead';
        b.pose = 'pwFollow';
        a.act = b.act = null;
        h.x = (a.x + b.x) / 2;
        h.y = (a.y + b.y) / 2;
        h.a = Math.atan2((b.y - a.y) * 2, b.x - a.x);
        h.p = s.pos;
        f.x = h.x;
        f.y = h.y;
        R.focus = f;
      }
      if (line) UI.sub(e.n, line);
      for (let t = 0; t <= sec; t += FR) {
        if (skip()) t = sec;
        const [x, y] = way(t / sec),
          k = skip() ? 1 : FR * 1.7,
          u = s.pos - h.p;
        h.x += (x - h.x) * k;
        h.y += (y - h.y) * k;
        f.x = h.x;
        f.y = h.y;
        pairUp(a, b, h, h.a - Math.PI * (Math.floor(u / 3) + smooth((u % 3) / 3)));
        yield FR;
      }
      if (line) UI.sub();
    };
    const round = (a0, da) => u => [s.x + Math.cos(a0 + da * u) * 44, s.y + Math.sin(a0 + da * u) * 30];
    R.zoomT = 1.75;
    if (!first) {
      yield* dance(p, e, 4.2, pick(['You are leading. I should not notice, if I were you.', 'He is watching. He is not even pretending to look at the watch.', 'One. ...There. One need not say the other two.']), round(2, -2));
      act(p, 'pwAsk');
      act(e, 'pwCurt');
      p.th = e.th = undefined;
      turnTo(e, p.x);
      turnTo(p, e.x);
      applause(s, 1.6);
      yield 1.3;
      return;
    }
    yield* dance(p, e, 5.2, 'The first letter did not say thank you for the gate. It asked if he was going to the harvest dance.', round(2.4, -1.5));
    yield* dance(p, e, 4.4, 'It came back on the Tuesday. The dance was on the Wednesday.', round(0.9, -1.2));
    yield* dance(p, e, 5.6, 'I had bought the boots. So I went. I danced the last one by myself, and everybody was very kind about it.', u => [lerp(s.x + 44, eb.x - 54, u), lerp(s.y - 14, eb.y + 26, u)]);
    // and out she goes; and somebody is standing there
    const a = Math.atan2(eb.y + 8 - h.y, eb.x - 17 - h.x),
      d = hypot(eb.x - 17 - h.x, eb.y + 8 - h.y);
    e.th = e.lu = p.lu = undefined;
    act(e, 'pwOut');
    act(p, 'pwTurnOut');
    p.th = a;
    Snd.play('dodge');
    yield* during(0.5, u => {
      const k = 1 - (1 - u) * (1 - u);
      e.x = h.x + Math.cos(a) * (5 + (d - 5) * k);
      e.y = h.y + Math.sin(a) * (5 + (d - 5) * k);
    });
    s.play = 0;
    e.pose = p.pose = null;
    e.th = p.th = eb.th = undefined;
    turnTo(e, eb.x);
    turnTo(eb, e.x);
    turnTo(p, eb.x);
    eb.act = null;
    R.focus = { x: eb.x - 9, y: eb.y + 4 };
    R.zoomT = 1.9;
    yield 0.9;
    yield* speak(eb, 'I was there.', 1.4);
    yield* speak(eb, 'I stood by this lamp all evening. I thought you were waiting for somebody.', 2.4);
    yield 0.5;
    yield* speak(e, 'I was.', 1.6);
    // the watch goes in his pocket, and there it stays; and a hat goes back where it belongs
    eb.look = Object.assign({}, eb.look, { wpn: null });
    act(eb, 'raise');
    yield 0.4;
    eb.look = Object.assign({}, eb.look, { hat: 'none' });
    dress(e, { hat: 'officer', hatC: '#2f62b4' });
    Snd.play('coin');
    yield 0.8;
    act(eb, 'pwAsk');
    yield 1;
    dress(e, { wpn: null, bag: 0 });
    musicOn(s, e, 0.9);
    onFloor(s, 6);
    p.act = null;
    p.pose = 'pwClap';
    R.zoomT = 1.15;
    yield* dance(eb, e, 3.4, null, u => [lerp(eb.x - 9, s.x + 40, u), lerp(eb.y + 4, s.y - 10, u)]);
    R.zoomT = 0.9;
    yield* dance(eb, e, 6, 'I do not think I shall want the iron ones. One does not need to be HEARD coming, when somebody is looking.', round(-0.3, -2.6));
    yield 0.2;
  }

  /* =============================================== Sorrow and Joy: how they move =============================================== */
  Object.assign(ANIM, {
    /* a knife from the right hand, and it has gone before the arm comes down */
    gtR: onceA(0.3,
      [0, { r: [-0.8, 0, -0.3], t: [-3, 0, 36], y: 12, h: [-26, 0], R: [156, 46, 0.86], W: [160, 70], L: [16, 2, 0.94], O: [16, 10], a: [-2.6, 1.6, 0, 10], b: [2.8, -1.6, 0, 0] }],
      [0.36, { r: [1.8, 0, -0.9], t: [15, 0, -30], y: -8, h: [16, 0], R: [8, 14, 1], W: [8, 0], L: [-124, -26, 0.74], O: [-140, -10], a: [4.8, 1.5, 0, 0], b: [-3, -1.5, 0, 38], ex: 1 }, 2],
      [1, { r: [1.8, 0, -1], t: [18, 0, -44], y: -12, h: [24, 0], R: [-24, -34, 0.94], W: [-30, -40], L: [-132, -30, 0.74], O: [-140, -10], a: [4.8, 1.5, 0, 0], b: [-3, -1.5, 0, 42] }]),
    /* and one from the left, because the right was busy */
    gtL: onceA(0.3,
      [0, { r: [-0.8, 0, -0.3], t: [-3, 0, -36], y: -12, h: [26, 0], L: [-156, 46, 0.86], O: [-160, 70], R: [-16, 2, 0.94], W: [-16, 10], a: [2.8, 1.6, 0, 0], b: [-2.6, -1.6, 0, 10] }],
      [0.36, { r: [1.8, 0, -0.9], t: [15, 0, 30], y: 8, h: [-16, 0], L: [-8, 14, 1], O: [-8, 0], R: [124, -26, 0.74], W: [140, -10], a: [-3, 1.5, 0, 38], b: [4.8, -1.5, 0, 0], ex: 1 }, 2],
      [1, { r: [1.8, 0, -1], t: [18, 0, 44], y: 12, h: [-24, 0], L: [24, -34, 0.94], O: [30, -40], R: [132, -30, 0.74], W: [140, -10], a: [-3, 1.5, 0, 42], b: [4.8, -1.5, 0, 0] }]),
    /* hers, over the top of everybody and into the other one's hand */
    gtOver: onceA(1,
      [0, { r: [0, 0, 0], t: [2, 0, 6], R: [40, -30, 0.7], W: [30, 30], L: [-40, -30, 0.7], O: [-30, 20], a: [2, 1.8, 0, 0], b: [-2.2, -1.8, 0, 8] }],
      [0.34, { r: [-1.6, 0, -2.2], t: [10, 8, 52], y: 24, h: [-44, 0], R: [148, -42, 1], W: [160, -20], L: [24, 20, 0.92], O: [20, 30], a: [-4.4, 2.2, 0, 14], b: [3.4, -1.8, 0, 0] }],
      [0.46, { r: [-1.8, 0, -2.4], t: [10, 8, 56], y: 26, h: [-48, 0], R: [152, -40, 1], W: [166, -16], L: [24, 22, 0.92], O: [20, 30], a: [-4.4, 2.2, 0, 16], b: [3.4, -1.8, 0, 0] }],
      [0.56, { r: [2.6, 0, 0.2], t: [2, -4, -26], y: -10, h: [14, 6], R: [6, 34, 1], W: [6, 60], L: [-120, -30, 0.8], O: [-130, -20], a: [5, 1.6, 0, 0], b: [-3.6, -1.6, 0, 46], ex: 1 }, 2],
      [1, { r: [2.6, 0, 0], t: [2, -4, -34], y: -12, h: [20, 8], R: [-10, 40, 0.96], W: [-10, 70], L: [-120, -30, 0.8], O: [-130, -20], a: [5, 1.6, 0, 0], b: [-3.6, -1.6, 0, 48], ex: 4 }]),
    /* out of the air by the handle, and never mind the other end */
    gtCatch: onceA(0.42,
      [0, { r: [0.6, 0, 0.7], t: [-4, 0, -10], h: [0, 10], R: [14, 46, 1], W: [14, 80], L: [-70, -40, 0.8], O: [-70, -20], a: [2.4, 1.6, 0, 0], b: [-2.4, -1.6, 0, 26] }],
      [0.3, { r: [-0.6, 0, -1], t: [2, 0, 20], h: [-10, 4], R: [60, 20, 0.86], W: [80, 60], L: [-60, -40, 0.8], O: [-70, -20], a: [2.4, 1.6, 0, 0], b: [-2.8, -1.6, 0, 10] }, 2],
      [1, { r: [-0.4, 0, -0.8], t: [4, 0, 14], h: [-8, 0], R: [44, -10, 0.8], W: [40, 40], L: [-50, -34, 0.8], O: [-60, -10], a: [2.4, 1.6, 0, 0], b: [-2.8, -1.6, 0, 10] }]),
    /* there was one here a moment ago */
    gtPat: { d: 1.1, loop: 1, k: [
      [0, { r: [0, 0.3, 0.1], t: [6, 3, -8], h: [16, 16], R: [18, -64, 0.62], L: [-14, -30, 0.4], a: [0.2, 2.1, 0, 0], b: [-0.2, -2.1, 0, 0], ex: 2 }],
      [0.2, { r: [0, 0.3, 0.1], t: [4, 3, -6], h: [16, 14], R: [30, -40, 0.62], L: [-10, -54, 0.44], a: [0.2, 2.1, 0, 0], b: [-0.2, -2.1, 0, 0], ex: 2 }],
      [0.4, { r: [0, -0.3, 0.1], t: [6, -3, 8], h: [-18, 16], R: [14, -30, 0.4], L: [-18, -64, 0.62], a: [0.2, 2.1, 0, 0], b: [-0.2, -2.1, 0, 0], ex: 2 }],
      [0.6, { r: [0, -0.3, 0.1], t: [4, -3, 6], h: [-18, 14], R: [10, -54, 0.44], L: [-30, -40, 0.62], a: [0.2, 2.1, 0, 0], b: [-0.2, -2.1, 0, 0], ex: 2 }],
      [0.8, { r: [0, 0, 0.4], t: [-3, 0, 0], h: [0, -8], R: [60, -30, 0.9], L: [-60, -30, 0.9], a: [0.2, 2.1, 0, 0], b: [-0.2, -2.1, 0, 0], ex: 2 }],
      [1, { r: [0, 0.3, 0.1], t: [6, 3, -8], h: [16, 16], R: [18, -64, 0.62], L: [-14, -30, 0.4], a: [0.2, 2.1, 0, 0], b: [-0.2, -2.1, 0, 0], ex: 2 }],
    ] },
    /* back to back, which is how they were taught to stand when somebody was watching */
    gtBack: swayA(2.6, { r: [-0.6, 0, -0.5], t: [-3, 0, -8], y: 14, h: [24, -4], R: [44, -34, 0.82], W: [30, 24], L: [-50, -24, 0.72], O: [-24, 40], a: [2, 1.8, 0, 0], b: [-1.6, -1.6, 0, 10] }, { r: [-0.6, 0, -0.1], t: [-4, 0, -5], h: [28, -7], R: [44, -30, 0.82], W: [30, 32] }),
    /* sat down back to back, because the other one was there to lean on */
    gtKnee: swayA(1.5, { r: [-1.6, 0, -11.2], t: [-10, 3, 0], h: [10, -10], R: [70, -58, 0.9], L: [-26, -20, 0.7], a: [8.6, 3, 0, -14], b: [4.6, -3, 0, 0], ex: 4 }, { r: [-1.6, 0, -11], t: [-13, 3, 0], h: [4, -18], R: [70, -56, 0.9], L: [-26, -14, 0.7], ex: 0 }),
    /* against the board. The trick of it is not to be any wider than you are */
    gtBoard: swayA(2.4, { r: [0, 0, 0.7], t: [-3, 0, 0], h: [0, -5], R: [84, -58, 0.98], L: [-84, -58, 0.98], a: [0, 1.4, 0, 0], b: [0, -1.4, 0, 0], ex: 3 }, { r: [0, 0, 0.8], t: [-4, 0, 0], h: [0, -7] }),
    /* thrown, both of them, and now there is only the looking */
    gtWatch: swayA(3, { r: [0, 0, 0.3], t: [2, 0, 0], h: [0, -3], R: [30, -58, 0.8], L: [-30, -58, 0.8], a: [0.4, 1.8, 0, 0], b: [-0.6, -1.8, 0, 6] }, { r: [0, 0, 0.6], t: [0, 0, 0], h: [0, -5], R: [32, -56, 0.8], L: [-32, -56, 0.8] }),
    /* on the sand, in the front row, knees up and hands round them */
    gtSit: swayA(4.4, { r: [-1, 0, -11.2], t: [9, 0, 0], h: [0, 0], R: [22, -30, 0.9], L: [-22, -30, 0.9], a: [6.4, 2.4, 0, 0], b: [6.6, -2.4, 0, 0] }, { r: [-1, 0, -11], t: [5, 2, 3], h: [6, -4], R: [24, -28, 0.9], L: [-20, -30, 0.9] }),
    /* one hand to the crowd and one leg behind */
    gtBow: onceA(1.5,
      [0, { r: [0, 0, 0], t: [0, 0, 0] }],
      [0.3, { r: [0, 0, 0.6], t: [-6, 0, 0], h: [0, 4], R: [70, 50, 1], W: [70, 60], L: [-70, 50, 1], O: [-70, 60], a: [1.6, 1.4, 0, 0], b: [-1.4, -1.4, 0, 20], ex: 4 }],
      [0.56, { r: [-2.4, 0, -2.4], t: [68, 0, 0], h: [0, -6], R: [96, -10, 1], W: [100, 10], L: [-40, -50, 0.5], O: [-60, -20], a: [4.4, 1.6, 0, 0], b: [-3.4, -1.8, 0, 20], ex: 4 }],
      [0.74, { r: [-2.4, 0, -2.4], t: [70, 0, 0], h: [0, -6], R: [98, -8, 1], W: [100, 10], L: [-40, -50, 0.5], O: [-60, -20], a: [4.4, 1.6, 0, 0], b: [-3.4, -1.8, 0, 20], ex: 4 }],
      [1, { r: [0, 0, 0.3], t: [-2, 0, 0], h: [0, 0], R: [60, -30, 0.8], W: [40, 30], L: [-60, -40, 0.8], O: [-40, 20], a: [1.6, 1.4, 0, 0], b: [-1.4, -1.4, 0, 0], ex: 4 }]),
  });

  /* =============================================== Sorrow and Joy: two people who never miss =============================================== */
  const PAIR = { k: 'twin', c: '#e3eaf3', c2: '#e3eaf3', l: 12.5, cv: 0.4, h: '#8a3b4a', g: '#e9b44a' },
    SORROW = '#1d1a2b',
    JOY = '#fbfaf4',
    HERS = c => ({ k: 'twin', c, c2: '#e3eaf3', l: 17, cv: 1.5, h: '#3a2430', g: '#e9b44a' }),
    MASTER_ = OF({ skin: '#c98d5e', hair: 'cropped', hairC: '#8d8698', beard: 'full', outfit: 'long coat', topC: '#2b3a5c', top2: '#e9b44a', pants: '#2a2735', boots: '#2a2228', hat: 'captain', hatC: '#2b3a5c', belly: 1, build: 1.14, face: 'sleepy' }),
    ROPE = [116, 62],
    GILL_ = 'Gill Gannet',
    FINN_ = 'Finn Gannet';
  /** Somebody says something to nobody in particular. */
  function* line(n, s, min = 1.4) {
    UI.sub(n, s);
    yield Math.max(min, s.length * 0.048);
    UI.sub();
  }
  const other = e => e.mate || e.lead,
    near = e => e.role !== 'far',
    /** As far that way as the rope goes. */
    roped = (x, y, k = 1) => {
      const q = hypot((x - S.x) / (ROPE[0] * k), (y - S.y) / (ROPE[1] * k));
      return q > 1 ? [S.x + (x - S.x) / q, S.y + (y - S.y) / q] : [x, y];
    },
    /** Whatever they were doing, they have stopped. */
    calm = q => q && Object.assign(q, { st: 'idle', mv: null, str: null, act: null, actT: 0, pose: null, th: undefined, z: 0, vx: 0, vy: 0, vz: 0, hold: 0, open: 0, bareW: 0, hidden: false, woozy: 0 });

  /* ---------- the place ---------- */
  /** A long blade about its middle, turned by a. */
  function longBlade(g, x, y, a, c, s = 1) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.scale(s, s);
    for (const [w, col] of [[2.4, '#140d22'], [0, 0]]) {
      g.beginPath();
      g.moveTo(-2, -1.4);
      g.quadraticCurveTo(7, -3.4, 14, 1.6);
      g.quadraticCurveTo(6, 2.6, -2, 1.4);
      g.closePath();
      if (w) {
        g.strokeStyle = c === SORROW ? '#8f86b8' : col;
        g.lineWidth = w;
        g.stroke();
      } else {
        g.fillStyle = c;
        g.fill();
      }
    }
    g.fillStyle = '#e9b44a';
    g.fillRect(-3.4, -2.6, 1.8, 5.2);
    g.fillStyle = '#3a2430';
    g.fillRect(-9, -1.2, 5.6, 2.4);
    g.restore();
  }
  /** Stuck in the ground, still humming. */
  const stuck = (x, y, a, c) =>
    mkThing({
      what: 'stuck', x, y, rad: 0, ours: false, hp: 1e9, inv: 1e9, keep: 1, last: 1, noShade: 1, born: R.t, life: c ? 9 : 4.4,
      draw(g, X, Y, q) {
        const u = R.t - q.born,
          w = Math.sin(u * 60) * Math.exp(-u * 8) * 0.4;
        g.globalAlpha = clamp((q.life - u) * 2, 0, 1);
        if (c) longBlade(g, X, Y - 9, Math.PI / 2 + a * 0.2 + w, c, 1);
        else FEAT.knife(g, X, Y - 4.2, Math.PI / 2 + a + w, 0.8, 0);
        g.globalAlpha = 1;
      },
      step(q) {
        if (R.t - q.born > q.life) q.gone = true;
      },
    });
  SETS.duo = {
    wx: 'clear',
    light: [1.14, 1.1, 1.02],
    enter() {
      if (S && !S.play) S.play = 1;
    },
    draw(g, X, Y, s) {
      // a rope on short stakes, and two knives somebody has scratched in the middle of it
      const x = s.x - X,
        y = s.y - Y,
        a = clamp(s.t * 1.6, 0, 1);
      g.globalAlpha = a;
      for (const [w, c, d] of [[3, '#4a3226', 1], [1.6, '#e6d3a4', 0]]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        g.ellipse(x, y + d, ROPE[0] + 10, ROPE[1] + 8, 0, 0, TAU);
        g.stroke();
      }
      g.setLineDash([3, 5]);
      g.strokeStyle = '#c0304a';
      g.lineWidth = 1.6;
      g.beginPath();
      g.ellipse(x, y, ROPE[0] + 10, ROPE[1] + 8, 0, 0, TAU);
      g.stroke();
      g.setLineDash([]);
      g.globalAlpha = a * 0.26;
      for (const [d, c] of [[-1, '#3a2a3c'], [1, '#fbf4e2']]) {
        g.save();
        g.translate(x, y);
        g.scale(1, 0.62);
        longBlade(g, -d * 9, 6, -Math.PI / 2 + d * 0.72, c, 2.4);
        g.restore();
      }
      g.globalAlpha = 1;
    },
  };
  /** A lamp on the ground with a tin shade behind it: everybody's shadow is twenty feet long and very exciting. */
  const footlight = on =>
    th('footlight' + on, 14, 12, 3, g => {
      F(g, 0x1b1330, -7, -11, 14, 12);
      F(g, 0x8a6a3c, -6, -10, 12, 10);
      F(g, on ? 0xffe7a0 : 0x4a4058, -4, -8, 8, 7);
      F(g, on ? 0xffffff : 0x6a5f7c, -2, -6, 4, 4);
      F(g, 0x5a4230, -7, 0, 14, 2);
    });
  /** Something to do with the hands while it is somebody else's turn. */
  const juggler = e =>
    mkThing({
      what: 'air', x: e.x, y: e.y + 1, rad: 0, ours: false, hp: 1e9, inv: 1e9, keep: 1, last: 1, noShade: 1,
      draw(g, X, Y, q) {
        if (e.act !== 'knToss' || e.st !== 'idle' || e.pose || !e.an || e.an.t0 === undefined) return;
        const u = ((((R.t - e.an.t0) / ANIM.knToss.d + e.an.sway) % 1) + 1) % 1,
          v = (u - 0.2) / 0.6;
        if (v < 0 || v > 1) return;
        const H = handAt(e);
        FEAT.knife(g, X + (e.x - q.x) + H[0], Y - 1 + (e.y + 1 - q.y) + H[1] - 3 - Math.sin(v * Math.PI) * 24, -Math.PI / 2 + v * TAU * 2, 0.75);
      },
      step(q) {
        if (e.gone) return void (q.gone = true);
        q.x = e.x;
        q.y = e.y + 1;
      },
    });
  /** A side drum on three legs, about as much drum as a harbour master can be trusted with. */
  const sidedrum = () =>
    th('sidedrum', 24, 22, 3, g => {
      for (const [x0, x1] of [[-10, -16], [10, 16], [0, 2]]) wire(g, 0x3a2a30, 3, x0, -14, x1, 2);
      F(g, 0x8c2a34, -17, -30, 34, 19);
      F(g, 0xc8404a, -17, -30, 26, 19);
      F(g, 0xe06a5e, -13, -30, 9, 19);
      for (let x = -15; x < 16; x += 8) wire(g, 0xf3e2b4, 2, x, -29, x + 4, -12, x + 8, -29);
      F(g, 0xe9b44a, -18, -13, 36, 3);
      F(g, 0xe9b44a, -18, -32, 36, 3);
      oval(g, 0xf6ecd2, 0, -33, 17, 6);
      oval(g, 0xfffaf0, -3, -34, 11, 3.4);
    });
  /** The rope. Whoever is knocked against it is pushed back in by the front row; whoever wants to go has only to keep walking. */
  function ropes(s, dt) {
    const a = ROPE[0] + 5,
      b = ROPE[1] + 4;
    for (const q of [R.p, s.e, s.f]) {
      // round the drum, not through it: it is on loan
      const X = q.x - (s.board.x + 40),
        Y = (q.y - (s.board.y + 13)) * 1.5,
        r = hypot(X, Y) || 1;
      if (r < 21 && q.z < 20) {
        q.x += (X / r) * (21 - r);
        q.y += ((Y / r) * (21 - r)) / 1.5;
      }
      const dx = (q.x - s.x) / a,
        dy = (q.y - s.y) / b,
        d = hypot(dx, dy),
        me = q === R.p;
      if (d <= 1) {
        if (me) s.out = 0;
        continue;
      }
      if (me) {
        if (s.out > 0.9) continue;
        const m = In.move();
        if (q.st === 'idle' && m.m > 0.4 && m.x * dx + m.y * dy > 0.3) {
          if ((s.out = (s.out || 0) + dt) > 0.9) {
            toast('You step over the rope');
            continue;
          }
        }
        if (q.st !== 'idle' && R.t > (s.backT || 0)) {
          s.backT = R.t + 0.5;
          q.vx = (-dx / d) * 210;
          q.vy = (-dy / d) * 170;
          Snd.play('slide');
          VFX.dust(q.x, q.y, 5, 60);
          const w = s.folk.reduce((o, g) => (dist(g, q) < dist(o, q) ? g : o));
          w.pushT = R.t + 0.5;
          if (R.t > (s.pushSay || 0) && dist(w, q) < 60) {
            s.pushSay = R.t + 7;
            say(w, pick(['Back you GO!', 'Mind my HAT!', 'We paid for the front row!', 'Oh! It is THEM!']), 1.6);
          }
        }
      }
      q.x = s.x + (dx / d) * a;
      q.y = s.y + (dy / d) * b;
    }
  }
  function duoCrowd(s) {
    const e = s.e,
      r = RNG(strHash('eight oclock') ^ G.seed),
      f = (s.f = spawnBoss(bid('twin'), s.x + 34, s.y - 18, { hx: s.x, hy: s.y, f: -1 }));
    // one bar for the two of them: they have never been able to agree on whose it is
    for (const k of ['hp', 'max', 'ph']) Object.defineProperty(f, k, { get: () => e[k], set: v => k !== 'ph' && (e[k] = v), configurable: true });
    Object.assign(f, { lead: e, n: FINN_, role: 'far', act: 'knWhet', look: Object.assign({}, SCHOOL.FINN.look, { wpn: PAIR, sta: f.look.sta, scale: 1.08 }) });
    Object.assign(e, { mate: f, role: 'near' });
    s.callT = 4;
    s.nth = 0;
    s.folk = [0.24, 0.62, 1.02, 1.42, 1.78, 2.16, 2.54, 2.92].map((a, i) => guest(s.x + Math.cos(a) * (ROPE[0] + 26), s.y + Math.sin(a) * (ROPE[1] + 20), { look: local(r), i, th: Math.atan2(-Math.sin(a) * 1.3, -Math.cos(a)), lazy: 0.12, go: watcherStep }));
    s.lamps = [2.73, 2.35, 1.97, 1.6, 1.22, 0.82, 0.42].map(a => guest(s.x + Math.cos(a) * (ROPE[0] + 12), s.y + Math.sin(a) * (ROPE[1] + 11), { glow: 58, glowA: 0.9, noShade: 1, at: 0, draw: (g, X, Y, q) => putPic(g, footlight(q.glow ? 1 : 0), X, Y) }));
    juggler(e);
    juggler(f);
    const t = spot('twin');
    s.board = { x: t.bx, y: t.by };
    guest(t.bx + 40, t.by + 16, { at: 0, draw: (g, X, Y) => putPic(g, sidedrum(), X, Y) });
    s.master = guest(t.bx, t.by + 3, { n: 'The harbour master', look: MASTER_, pose: 'stiff', th: FACING, go: masterStep });
    s.band = guest(s.x, s.y, { noShade: 1, draw() {}, at: 0, go: galop });
  }
  function watcherStep(q) {
    if (!S) return;
    q.pose = q.pushT > R.t ? 'palm' : S.cheer > R.t ? 'cheer' : null;
    if (!q.pose) q.act = 'gtSit';
  }
  /** Still under the impression that somebody is painting him. */
  function masterStep(q, dt) {
    const s = S;
    if (!s) return;
    if (q.walk) {
      const [x, y] = q.walk,
        d = hypot(x - q.x, y - q.y);
      if (d < 2) {
        q.walk = null;
        q.th = FACING;
        q.pose = s.drum ? 'drum' : 'stiff';
        return;
      }
      const v = Math.min(d, 60 * dt) / d;
      q.f = x > q.x ? 1 : -1;
      q.x += (x - q.x) * v;
      q.y += (y - q.y) * v;
      q.pose = null;
      q.th = undefined;
      q.mvA = R.t;
      q.mvS = 60;
      return;
    }
    if (s.drum) q.lu = ((s.mt || 0) / (BEAT2 * 4)) % 1;
    q.sayT = (q.sayT === undefined ? 9 : q.sayT) - dt;
    if (q.sayT > 0 || R.cine) return;
    q.sayT = rnd.r(13, 19);
    say(q, pick(s.drum ? ['Is that too LOUD?', 'I only know the one!', 'My mother wanted a dentist.'] : ['Is it finished?', 'Can I scratch my nose?', 'Nobody TELLS me anything.', 'Is it a good likeness?']), 2.2);
  }

  /* ---------- what is played while they do it ---------- */
  const GALOP = '76 75 76 71|72 71 69 66|67 71 76 79|81 . 76 .|81 80 81 76|79 78 76 71|75 . 78 .|71 . 66 .|76 75 76 71|72 71 69 66|67 71 76 79|84 . 81 .|79 76 72 76|71 76 79 83|78 75 71 75|76 . 64 .'.split('|').map(s => s.split(' ').map(Number)),
    CH2 = { Em: [40, 64, 67, 71], B: [47, 63, 66, 69], Am: [45, 64, 69, 72], C: [48, 64, 67, 72] },
    GAL_H = 'Em B Em Am Am Em B B Em B Em Am C Em B Em'.split(' ').map(k => CH2[k]),
    BEAT2 = 0.185; // half a beat: four of them to a bar
  /** The n-th note of bar `bar`: a squeezebox, and somebody going oom-pah underneath. */
  function galopNote(bar, n, b, w) {
    const B = Snd.mg,
      i = ((bar % 16) + 16) % 16,
      h = GAL_H[i],
      m = GALOP[i][n];
    if (!(n & 1)) Snd.tone(hz(n ? h[0] + 7 - (h[0] > 44 ? 12 : 0) : h[0]), hz(h[0]), b * 1.7, 'triangle', 0.5, 0, B);
    else for (const q of [h[1], h[2], h[3]]) Snd.tone(hz(q), hz(q), b * 0.7, 'triangle', 0.13, 0, B);
    if (m) {
      const d = GALOP[i][n + 1] === undefined || GALOP[i][n + 1] ? 1 : 1.9;
      Snd.bow(hz(m), b * d, 0.17, 0, B, 'square', 2200);
      if (bar % 32 > 15 || w > 0.8) Snd.bow(hz(m + 12), b * d, 0.06, 0, B, 'square', 3400);
    }
    if (w > 0.6) {
      // the harbour master, who only knows the one
      if (n === 0) Snd.tone(150, 62, 0.14, 'sine', 0.42, 0, B);
      Snd.noise(0.035, 2600, n & 1 ? 0.2 : 0.1, 0.8, 'bandpass', 1800, 0, B);
    }
  }
  function galop(q, dt) {
    const s = S;
    if (!s || !s.play || dt <= 0 || (R.cine && !s.loud)) return;
    const b = BEAT2 / [1, 1.07, 1.15][s.e.ph],
      n0 = Math.floor(s.mt / BEAT2 || 0);
    s.mt = (s.mt || 0) + (dt * BEAT2) / b;
    const n = Math.floor(s.mt / BEAT2);
    if (n !== n0 || s.mt <= dt) galopNote(n >> 2, n & 3, b, s.loud || (s.drum ? 0.9 : 0.5));
  }

  /* ---------- where they like to be ---------- */
  WAY.duo = (e, t, d, dt, P, sp) => {
    if (!S || S.run) return;
    const o = other(e),
      gap = P.gap;
    if (near(e)) {
      if (rnd() < dt * 0.6) e.turn = -(e.turn || 1);
      const a = angTo(t, e) + (e.turn || 1) * 0.55,
        [x, y] = roped(t.x + Math.cos(a) * gap, t.y + Math.sin(a) * gap * 0.85);
      e.act = null;
      if (hypot(x - e.x, y - e.y) > 6) tread(e, Math.atan2((y - e.y) / 0.85, x - e.x), sp * (d > gap + 36 ? 1.55 : 0.6), dt);
      return;
    }
    // the far side of you from the other one: so there is always somebody you are not looking at
    const a = angTo(o, t);
    let [x, y] = roped(t.x + Math.cos(a) * 108, t.y + Math.sin(a) * 86);
    if (hypot(x - t.x, y - t.y) < 66) [x, y] = roped(t.x - Math.cos(a) * 108 + Math.sin(a) * 60, t.y - Math.sin(a) * 86 + Math.cos(a) * 60);
    const q = hypot(x - e.x, y - e.y);
    if (q > (e.easy ? 34 : 9)) {
      e.easy = 0;
      e.act = null;
      tread(e, Math.atan2((y - e.y) / 0.85, x - e.x), sp * 1.3, dt);
    } else {
      e.easy = 1;
      e.act = 'knToss';
    }
  };
  /** One at a time to begin with; later the second of them waits for the first about as long as it takes to say so. */
  const myTurn = e => {
    const o = other(e);
    return !S.run && S.callT > 0 && (o.st !== 'atk' || o.t > [9, 0.55, 0.34][e.ph]);
  };
  const call = (e, L) => {
      say(e, pick(L), 1.5);
      Snd.play('whistle');
      VFX.add({ k: 'ring', x: e.x, y: e.y, r: 26, dur: 0.3, c: '#ffd76a' });
    },
    fit = q => /^(idle|atk|guard|dodge|charging)$/.test(q.st) && !q.dead;
  function stopAct() {
    const s = S;
    if (!s) return;
    if (s.run) s.run.return();
    s.run = null;
    s.wait = 0;
    s.cue = '';
    s.gasp = 0;
    for (const q of things('mothers')) q.gone = true;
    for (const q of [s.e, s.f]) if (q) (q.bareW = q.firm = 0), q.st === 'idle' && (q.pose = null), (q.lazy = undefined);
  }
  /** Both of them to where they want to be. */
  function* places(L, sp, max) {
    for (let t = 0; t < max; t += FR) {
      let off = 0;
      for (const [q, x, y] of L) {
        if (q.st !== 'idle' || hypot(x - q.x, (y - q.y) * 1.2) < 6) continue;
        off++;
        q.act = q.pose = null;
        tread(q, Math.atan2((y - q.y) / 0.85, x - q.x), sp, FR);
        q.f = x > q.x ? 1 : -1;
      }
      if (!off) break;
      yield FR;
    }
    for (const [q] of L) q.f = R.p.x > q.x ? 1 : -1;
  }
  const sides = (e, f, p, w) => {
    const [l, r] = e.x < f.x ? [e, f] : [f, e];
    return [[l, ...roped(p.x - w, p.y, 1.06)], [r, ...roped(p.x + w, p.y, 1.06)]];
  };
  /** What they do together. Each of these is written the way they would tell you about it. */
  const TOGETHER = {
    /* "Change!", and they go through you to do it */
    *change(s, e, f, p) {
      const a = near(e) ? e : f,
        b = other(a);
      call(a, ['Change!', 'YOURS!', 'Over to you!']);
      yield 0.14;
      bossMove(a, a.D.mv.past, p);
      bossMove(b, b.D.mv.past2, p);
      a.role = 'far';
      b.role = 'near';
      while (a.st !== 'idle' || b.st !== 'idle') yield FR;
    },
    /* "Hold STILL!" It is very good advice */
    *still(s, e, f, p) {
      const a = s.nth & 1 ? f : e,
        gone = q => hypot(q.x - p.x, (q.y - p.y) * 1.3) > 8.5 || p.z > 4;
      call(a, ['Hold STILL!', 'Do not MOVE!', 'Stand THERE!']);
      yield* places(sides(e, f, p, 98), 250, 0.75);
      const L = e.x < f.x ? [e, f] : [f, e],
        c = { x: p.x, y: p.y },
        M = [];
      for (let i = 0; i < 8; i++) {
        // left, right, left, right, and closer every time to the middle of you
        const sd = i & 1 ? 1 : -1,
          k = i >> 1;
        M.push({ dx: sd * (17 - k * 1.6), dy: [-7, 8, -1, 4][k], q: L[i & 1], t: 0.66 + i * 0.13, sd });
      }
      s.gasp = R.t + 2.2;
      const h = { k: 'fn', own: e, el: EL.steel, x: c.x, y: c.y, z: 0, t: 0, dur: 2.4, moved: 0, set: 0, M,
        fn(h) {
          // it is drawn round you until they have made up their minds, and then it stays where it is
          if (h.t < 0.48) Object.assign(c, { x: p.x, y: p.y });
          else if (!h.set) {
            h.set = 1;
            Snd.play('click');
          }
          for (const m of M) if (!m.in) Object.assign(m, { x: c.x + m.dx, y: c.y + m.dy });
          Object.assign(h, c);
          return s.run !== null;
        },
        under(g, x, y, q) {
          // where not to put your feet
          const u = clamp(q.t / 0.3, 0, 1);
          g.globalAlpha = u * (q.moved ? 0.3 : 1);
          for (const [w, c1, c2] of [[3, '#3a2430', '#3a2430'], [1.4, q.moved ? '#ff5a3c' : '#fffbe8', '#ff5a3c']]) {
            g.lineWidth = w;
            g.strokeStyle = c1;
            g.beginPath();
            g.ellipse(x, y, 10.5, 7, 0, 0, TAU);
            g.stroke();
            g.strokeStyle = c2;
            for (const m of M) {
              if (m.in) continue;
              const X = x + m.x - c.x,
                Y = y + m.y - c.y;
              g.beginPath();
              g.moveTo(X - 2.4, Y - 1.6);
              g.lineTo(X + 2.4, Y + 1.6);
              g.moveTo(X + 2.4, Y - 1.6);
              g.lineTo(X - 2.4, Y + 1.6);
              g.stroke();
            }
          }
          g.globalAlpha = 1;
        },
        draw(g, x, y) {
          for (const m of M) {
            const u = 1 - (m.t - h.t) / 0.15;
            if (m.in || u < 0 || u > 1 || m.at) continue;
            const X = lerp(m.q.x, m.x, u) - c.x + x,
              Y = lerp(m.q.y - 24, m.y - 3, u) - c.y + y;
            FEAT.knife(g, X, Y, m.sd > 0 ? Math.PI + 0.16 : -0.16, 1);
          }
        } };
      R.haz.push(h);
      num(p.x, p.y, 62, 'Hold still!', '#ffe9a8', 1);
      let k = 0,
        thrown = 0;
      while (k < 8) {
        const m = M[k];
        if (h.set && !h.moved && gone(c)) {
          h.moved = 1;
          say(a, pick(['You MOVED!', 'They always move.', 'Well, NOW look.']), 1.6);
        }
        if (h.t >= m.t - 0.2 && !m.up) {
          m.up = 1;
          act(m.q, k % 4 < 2 ? 'gtR' : 'gtL');
          m.q.f = m.sd > 0 ? -1 : 1;
        }
        if (h.t >= m.t - (h.moved ? 0.12 : 0)) {
          k++;
          m.in = 1;
          if (h.moved) {
            // whoever will not be missed can be hit instead
            if (thrown++ < 4) {
              const n = m.q.D.mv.quick;
              shot(m.q, n, angTo(m.q, p), {});
              Snd.play('swing');
            }
          } else {
            stuck(m.x, m.y, m.sd * 0.5);
            Snd.play('thunk');
            VFX.dust(m.x, m.y, 2, 24);
            if (p.st === 'idle' && !p.act) p.act = 'stiff';
          }
        }
        yield FR;
      }
      yield 0.22;
      if (p.act === 'stiff') p.act = null;
      h.t = 9;
      s.gasp = 0;
      for (const q of [e, f]) q.pose = null;
      if (h.moved) return;
      // not a scratch; and there are sixteen knives in the ground, and none in anybody's hands
      s.nears = (s.nears || 0) + 1;
      num(p.x, p.y, 60, 'Near!', '#ffd76a', 1);
      ringFx(p.x, p.y, 34, '#ffd76a');
      Snd.play('level');
      gainBreath(24);
      useXp('twin', 3);
      applause(s, 2.2, pick(['Bravo! BRAVO!', 'I could not look!', 'Again! AGAIN!']));
      for (const q of [e, f]) Object.assign(q, { act: 'gtPat', actT: 2.3, open: R.t + 2.4, bareW: 1 });
      later(2.2, () => {
        for (const q of [e, f]) q.bareW = 0;
      });
    },
    /* one from each side, on the count. It used to be in the act twice nightly */
    *three(s, e, f, p) {
      call(s.nth & 1 ? f : e, ['On three!', 'Mother’s three!', 'Drum!']);
      yield* places(sides(e, f, p, 100), 230, 0.7);
      const n = e.ph > 1 ? 2 : 1;
      for (let j = 0; j < n; j++) {
        for (let i = 1; i < 3; i++) {
          for (const q of [e, f]) VFX.add({ k: 'ring', x: q.x, y: q.y, r: 18, dur: 0.22, c: '#f6ead0' });
          num(p.x, p.y, 60, i === 1 ? 'One' : 'Two', '#f6ead0');
          Snd.play('drum');
          yield j ? 0.24 : 0.36;
        }
        for (const q of [e, f]) if (q.st === 'idle') bossMove(q, q.D.mv.count, p);
        while (e.st !== 'idle' || f.st !== 'idle') yield FR;
        yield 0.08;
      }
    },
    /* hers. They go to and fro over your head, and they are the only two things here that matter */
    *over(s, e, f, p) {
      const n = 2 + (s.nth & 1);
      call(e, ['JOY!', 'Catch!', 'And ACROSS!']);
      yield* places(sides(e, f, p, 104), 230, 0.8);
      for (let j = 0; j < n; j++) {
        s.cue = 'light';
        for (const q of [e, f]) act(q, 'gtOver');
        yield 0.5;
        const B = [[e, f, -5], [f, e, 5]].map(([a, b, dy]) => mothers(a, b, p, dy));
        for (const q of [e, f]) q.bareW = 1;
        Snd.play('whirl');
        while (B.some(q => !q.gone)) yield FR;
        yield 0.34;
      }
      s.cue = '';
      for (const q of [e, f]) q.pose = null;
      for (const q of [e, f]) q.role = q === (dist(e, p) < dist(f, p) ? e : f) ? 'near' : 'far';
    },
  };
  /** One of the two long ones, on its way from a to b by way of you. */
  function mothers(a, b, p, dy) {
    const sp = 176 + (S.nth % 3) * 10,
      x0 = a.x,
      y0 = a.y + 1,
      d = hypot(b.x - x0, b.y - y0),
      col = a === S.e ? S.has : S.has === SORROW ? JOY : SORROW;
    return mkThing({
      what: 'mothers', x: x0, y: y0, z: 22, rad: 10, ours: true, hp: 1e9, max: 1e9, keep: 1, last: 1, shade: 5, a: 0, u: 0, hit_: 0, glow: 26, glowA: 0.5,
      draw(g, X, Y, q) {
        for (const [k, al] of [[0.5, 0.18], [0.25, 0.34], [0, 1]]) {
          g.globalAlpha = al;
          longBlade(g, X - ((b.x - x0) / d) * k * 22, Y, q.a - k * 1.3, col, 1.25);
        }
        g.globalAlpha = 1;
      },
      step(q, dt) {
        if (dt <= 0) return;
        q.u += (sp * dt) / d;
        q.a += dt * 17 * (b.x > x0 ? 1 : -1);
        // a little bend toward wherever you have got to, and never enough to be unkind
        const v = Math.sin(clamp(q.u, 0, 1) * Math.PI);
        q.x = lerp(x0, b.x, q.u);
        q.y = lerp(y0, b.y + 1, q.u) + dy * v + clamp((p.y - lerp(y0, b.y, 0.5)) * 0.9, -22, 22) * v;
        q.z = 15 + (1 - v) * 9;
        if (!q.hit_ && hypot(q.x - p.x, (q.y - p.y) * 1.3) < 13 && p.z < 22) {
          q.hit_ = 1;
          const r = strike(a, p, a.D.mv.mother, q.x, q.y, true);
          if (r === 'drop' || r === 'reflect' || p.st === 'guard') return spill(q);
        }
        if (q.u < 1) return;
        q.gone = true;
        b.bareW = 0;
        if (b.st === 'idle') act(b, 'gtCatch');
        Snd.play('ting');
        if (a === S.e) return;
        // whoever had the black one has the white one now
        S.has = S.has === JOY ? SORROW : JOY;
        dressPair();
      },
      hit: q => spill(q),
    });
    /** Out of the air, and into the sand point first. There is a very short silence. */
    function spill(q) {
      if (q.gone || !S) return;
      const s = S,
        e = s.e,
        f = s.f;
      for (const w of things('mothers')) w.gone = true;
      stuck(q.x, q.y + 2, rnd.r(-0.5, 0.5), col);
      burst(q.x, q.y, q.z, ['#fff', '#ffd76a', '#cfe8ff'], 12, 150, { gl: 1 });
      VFX.parry(R.p, angTo(R.p, q), 1);
      s.airs = (s.airs || 0) + 1;
      num(q.x, q.y, 50, 'Out of the air!', '#ffd76a', 1);
      Snd.play('clang');
      hitstop(0.09);
      punch(0.06);
      s.cue = '';
      if (s.run) s.run.return();
      s.run = null;
      e.firm = f.firm = 0;
      s.callT = 6.5;
      gainBreath(16);
      useXp('twin', 3);
      applause(s, 2);
      for (const w of [e, f]) {
        calm(w);
        w.bareW = 1;
        w.po = 0;
        setStagger(w, 3);
        later(3, () => S === s && (w.bareW = 0));
      }
      e.barkT = f.barkT = 0;
      say(e, 'That is MOTHER’S!', 2.2);
      later(0.7, () => S === s && say(f, 'Mind the EDGE!', 2));
    }
  }
  const dressPair = () => {
    const s = S;
    if (!s) return;
    dress(s.e, { wpn: HERS(s.has) });
    dress(s.f, { wpn: HERS(s.has === SORROW ? JOY : SORROW) });
  };
  const PROGRAMME = [
    ['still', 'change', 'change', 'still', 'change'],
    ['three', 'still', 'change', 'three', 'change', 'still'],
    ['over', 'still', 'over', 'change', 'three', 'over'],
  ];
  function duoRun(e, dt) {
    const s = S,
      f = e.mate,
      p = R.p;
    if (s.run) {
      for (const q of [e, f]) {
        q.think = Math.max(q.think, 0.25);
        q.ansT = q.dodgeT = R.t + 0.3;
        q.mash = 0;
      }
      if (!fit(e) || !fit(f) || p.dead) {
        const was = s.run;
        stopAct();
        s.callT = 3;
        if (was) say(fit(e) ? e : f, pick(['In the middle of the ACT!', 'That is not in the ACT!', 'Oi!']), 1.6);
        return;
      }
      s.wait -= dt;
      for (let i = 0; s.run && s.wait <= 0 && i < 9; i++) {
        const r = s.run.next();
        if (r.done) {
          s.run = null;
          e.firm = f.firm = 0;
          // one that was not in the programme does not use up its place in it
          if (!s.extra) s.nth++;
          s.callT = rnd.r(2.8, 4.2) - e.ph * 0.4;
        } else s.wait += r.value || FR;
      }
      return;
    }
    s.callT -= dt;
    // hit the near one often enough, and the other one remembers an appointment here
    const m = near(e) ? e : f;
    if (m.mash >= 8) {
      m.mash = 0;
      s.next = 'change';
      s.callT = 0;
    }
    if (s.callT > 0) return;
    // somebody is about to say something: whatever is going on is finished, and nothing new is begun
    for (const q of [e, f]) q.ansT = q.dodgeT = R.t + 0.3;
    if (e.st !== 'idle' || f.st !== 'idle' || e.actT > 0 || f.actT > 0 || p.z > 6 || R.exec) return;
    const L = PROGRAMME[e.ph],
      k = s.next || L[s.nth % L.length];
    s.extra = !!s.next;
    s.next = '';
    s.wait = 0;
    s.run = TOGETHER[k](s, e, f, p);
    for (const q of [e, f]) (q.act = null), (q.firm = 1);
  }

  /* =============================================== Sorrow and Joy: the programme =============================================== */
  /** One of their own, sent back. They have never in their lives had to get out of the way of one. */
  const returned = (a, v) => {
    if (a.kind !== 'player' || v.kind !== 'boss' || v.felled) return;
    num(v.x, v.y, 60, 'Returned!', '#ffd76a', 1);
    addPoise(v, v.poMax * 0.4, a);
    if (S && S.folk) applause(S, 1.2);
  };
  VFX.BITS.point = (g, x, y) => FEAT.knife(g, x, y, Math.PI / 2, 0.95);
  const CUT = (nm, k, o) => X(nm, k, Object.assign({ ok: e => near(e) && myTurn(e) }, o)),
    THROW = (nm, o) => X(nm, 'proj', Object.assign({ ok: e => !near(e) && myTurn(e), an: 'gtR', n: 1, sp: 260, rad: 4.5, life: 1.2, w: 0.58, r: 0.36, d: 0.8, kb: 60, big: 0, shp: 'knife', el: 'steel', rg: 230, rc: 260, got: returned }, o));

  add('twin', {
    who: 'gill',
    lvl: 8,
    prize: 'sorrow',
    hour: 19.9,
    q: { n: 'Sorrow and Joy', d: 'There is a box under the knife board on Tombola. The two people who own it have never opened it in front of an audience.', t: 'Ask Gill Gannet about the last number' },
    ask: ['Is there a number you never do?', 'The last number again, please?'],
    where: t => ({ x: t.bx, y: t.by + 40 }),
    from: [0, 38],
    leash: 210,
    back: t => ({ x: t.bx - 4, y: t.by + 66 }),
    foe: [-34, -16],
    say: {
      soon: 'There is one more number. It is not in the programme. It is not in the programme because there is a box, and we do not agree about the box. Come back when your hands have stopped asking you things.',
      left: 'You have walked off in the middle of the act. Somebody claps, politely',
      back: 'Was that the interval? Nobody TOLD me there was an interval.',
      lost: ['Oh. Oh, dear. That one was NEAR.', 'We hit somebody, Finn. We have actually HIT somebody.', 'Is this what it is like? I do not think I care for it.'],
      wake: 'You wake up on the sand. Two people are arguing over you about whose knife it was',
      after: ['They are yours. We only ever had the one number for them, and now we have done it.', 'He throws some nights, and I stand. He says I fidget.', 'Eight o’clock! Come and stand in the middle!'],
    },
    news: ['NEAR', 'The knife act on Tombola was stopped at ten past eight by the performers, who went and stood at their own board while somebody else threw. This paper has asked seven people in the front row where the two knives landed, and has been given the same word seven times.'],
    crowd: duoCrowd,
    stop: stopAct,

    boss: {
      n: 'The Near Misses',
      t: 'Thirty years, and never hit anybody',
      vit: 2.2,
      hits: 1,
      po: 1.45,
      el: 'steel',
      spd: 88,
      touch: 'Your turn',
      look: Object.assign({}, SCHOOL.GILL.look, { scale: 1.03, wpn: PAIR }),
      idle: 'idle',
      intro: ['Good evening! Thirty years, twice a night, and we have never once hit anybody.', 'It is harder than it looks.', 'So tonight, for the first time on ANY stage, we are going to try. ...Finn. How does one AIM?'],
      again: ['Good evening, ladies and gentlemen! And you.', 'On three. WHOSE three, we shall find out.'],
      win: 'Are we sitting down?',
      ph: [
        { hp: 1, spd: 1 },
        { hp: 0.66, spd: 1.08, line: 'And THAT was the matinée!' },
        { hp: 0.33, spd: 1.16, line: 'Gill. Get the box.' },
      ],
    },

    duel: {
      k: 'twin',
      score: 1,
      stance: { r: [-0.4, 0, -1.6], t: [10, 0, 14], y: 20, h: [-4, -2], R: [64, 10, 0.78], W: [10, 34], L: [-24, -16, 0.78], O: [0, 30], a: [-3.4, 2, 0, 16], b: [3.4, -1.8, 0, 0] },
      rel: { r: [0, 0, 0.3], t: [1, 0, 0], h: [0, 0], R: [56, -34, 0.8], W: [30, 20], L: [-56, -34, 0.8], O: [-30, 20], a: [0.8, 1.9, 0, 0], b: [-0.8, -1.9, 0, 0] },
      ready: READY.twin,
      gait: { lift: 1.3, wide: 0.9, bob: 0.9, sway: 0.7, arms: 0.4, lean: 4, len: 1.05, nod: 0 },
      wait: 'knToss',
      greet: 'gtBow',
      roar: 'gtBow',
      stag: 'gtPat',
      knee: 'gtKnee',
      gloat: 'stiff',
      cry: 'whistle',
      tip: 'One cuts, the other throws. A light blow knocks a knife out of the air, and at the very last moment it sends it back',
      /** Their hands are empty for a moment after "Hold still!", if you did. */
      shell: (v, dir, m, a) => (a.kind === 'player' && v.open > R.t && v.st !== 'stagger' ? 1.5 : 1),
      tick(e, t, d, dt) {
        if (!S || !S.f) return;
        if (e === S.e) {
          const f = S.f;
          if (f.peace) {
            calm(f);
            f.peace = false;
            f.alert = 1;
            f.think = 1.1;
          }
          duoRun(e, dt);
          ropes(S, dt);
        }
        // nobody comes any closer only because it is not their turn
        if (S.run || !myTurn(e) || (!near(e) && d > 44 && d < 60)) e.think = Math.max(e.think, 0.08);
      },
      /** When one of them sits down, so does the other. It would be rude not to. */
      fell(e) {
        const s = S,
          f = s && s.f;
        stopAct();
        if (!f) return;
        calm(f);
        Object.assign(f, { st: 'exec', inv: 99, lazy: undefined });
        e.f = -1;
        f.go = 1;
        f.step = (q, dt) => {
          if (!q.go || dt <= 0) return;
          const x = e.x + 11,
            y = e.y + 0.5,
            d = hypot(x - q.x, (y - q.y) * 1.2);
          if (d > 3) {
            const v = Math.min(d, 190 * dt) / d;
            q.f = x > q.x ? 1 : -1;
            q.x += (x - q.x) * v;
            q.y += (y - q.y) * v;
            q.mvA = R.t;
            q.mvS = 170;
            return;
          }
          q.go = 0;
          q.f = 1;
          q.pose = 'gtKnee';
          VFX.dust(q.x, q.y, 5, 50);
          Snd.play('thud');
        };
      },
      mv: {
        /* whoever is close */
        snip: CUT('Paper Dolls', 'arc', { an: 'tw1', rg: 46, a: 140, w: 0.46, r: 0.32, d: 0.8, st: 150, kb: 50, big: 0, dl: [0.25, 0.18] }),
        snap: CUT('Round the Ears', 'arc', { an: 'tw2', rg: 46, a: 140, w: 0.25, r: 0.36, d: 0.8, st: 150, kb: 70, big: 0 }),
        wide: CUT('Curtain Up', 'arc', { an: 'tw3', rg: 50, a: 200, w: 0.42, r: 0.46, d: 1.05, st: 150, kb: 150 }),
        house: CUT('Once Round the House', 'circle', { an: 'tw4', rg: 50, w: 0.52, r: 0.6, d: 0.7, st: 130, kb: 80, big: 0, mt: [2, 0.13] }),
        cross: CUT('Scissors', 'arc', { an: 'twh', rg: 52, a: 120, w: 0.74, r: 0.75, d: 1.5, st: 220, kb: 240, dl: [0.3, 0.24] }),
        knees: CUT('Front Row', 'charge', { an: 'twd', w: 0.5, r: 0.55, dur: 0.28, sp: 440, d: 1.1, kb: 120 }),
        gods: CUT('From the Gods', 'leap', { an: 'plunge', rg: 190, rad: 42, w: 0.46, r: 0.7, hi: 96, ld: 0.55, d: 1.35 }),
        king: CUT('Second House', 'charge', { an: 'twe', w: 0.56, r: 0.62, dur: 0.3, sp: 540, d: 1.4, kb: 170 }),
        /* whoever is not */
        one: THROW('One for You', {}),
        two: THROW('One for the Road', { an: 'gtL', w: 0.32 }),
        three: THROW('And One for Mother', { w: 0.32, sp: 290 }),
        fan: THROW('A Fan of Yours', { n: 5, spread: 66, sp: 215, w: 0.82, r: 0.6, d: 0.75 }),
        up: X('What Goes Up', 'rain', { ok: e => !near(e) && myTurn(e), an: 'raise', n: 5, area: 54, rad: 19, delay: 0.85, w: 0.52, r: 0.6, d: 0.9, kb: 60, big: 0, shp: 'point', nopar: 1 }),
        shove: X('Not ME', 'arc', { ok: e => !near(e), an: 'tw3', rg: 44, a: 200, w: 0.34, r: 0.5, d: 0.7, st: 0, kb: 270, big: 0 }),
        /* the two of them */
        past: X('Change!', 'charge', { an: 'twd', w: 0.5, r: 0.3, dur: 0.42, sp: 430, d: 1, kb: 120 }),
        past2: X('Change!', 'charge', { an: 'twq', w: 0.74, r: 0.35, dur: 0.42, sp: 430, d: 1, kb: 120 }),
        count: THROW('Mother’s Three', { sp: 330, rad: 5, life: 0.9, w: 0.36, r: 0.4, d: 1.1, kb: 130, ok: () => 0 }),
        quick: THROW('Nobody Moved but You', { sp: 330, d: 0.7, kb: 90, tele: 0, ok: () => 0 }),
        mother: X('Sorrow and Joy', 'proj', { d: 1.1, kb: 150, big: 0, el: 'steel', tele: 0, ok: () => 0 }),
      },
      ans: [['side', 0.14], ['hop', 0.14], ['guard', 0.1]],
      shot: [['side', 0.3]],
      riposte: ['snap', 'wide'],
      wake: ['house'],
      bark: {
        taunt: ['Ladies and GENTLEMEN...', 'Mind the lamps!', 'On MY count.'],
        stag: ['That was not in the act!', 'Where is... I had one HERE...', 'Finn! FINN!'],
        hurt: ['Mother never did THAT.', 'Is that what it is like?'],
      },
      ph: [
        {
          set: 'duo', way: 'duo', gap: 50, rest: [0.4, 0.95], far: ['one'],
          str: [
            [['snip', 'snap'], 5, 0, 76],
            [['wide'], 3, 0, 80],
            [['house'], 2, 0, 76, 5],
            [['knees'], 3, 62, 170, 5],
            [['one'], 5, 58, 280],
            [['one', 'two'], 3, 58, 280, 4],
            [['shove'], 4, 0, 46, 3],
          ],
        },
        {
          way: 'duo', gap: 48, rest: [0.3, 0.75], far: ['one', 'two'],
          str: [
            [['snip', 'snap', 'wide'], 5, 0, 76],
            [['cross'], 3, 0, 82, 5],
            [['house', 'snap'], 3, 0, 76, 5],
            [['knees', 'snip'], 4, 62, 170, 4],
            [['one', 'two', 'three'], 5, 58, 280],
            [['fan'], 3, 58, 280, 6],
            [['up'], 2, 58, 280, 7],
            [['shove'], 4, 0, 46, 3],
          ],
        },
        {
          way: 'duo', gap: 46, rest: [0.2, 0.6], far: ['one', 'two', 'three'],
          str: [
            [['snip', 'snap', 'wide', 'cross'], 5, 0, 76],
            [['king', 'snap'], 4, 60, 190, 4],
            [['gods', 'house'], 3, 56, 190, 5],
            [['house', 'cross'], 3, 0, 76, 5],
            [['one', 'two', 'three'], 5, 58, 280],
            [['fan', 'two'], 4, 58, 280, 4],
            [['up', 'one'], 3, 58, 280, 5],
            [['shove', 'one'], 4, 0, 46, 3],
          ],
        },
      ],
    },

    scene: { intro: duoIntro, change: duoChange },
    end: duoEnd,
  });

  /* ---------- how it begins, changes and ends ---------- */
  const HM = 'The harbour master';
  /** A roll on the drum, getting louder or not as the case may be. */
  function* roll(sec, a = 0.12, b = 0.4) {
    for (let t = 0; t < sec; t += 0.055) {
      Snd.noise(0.05, 900 + (t / sec) * 500, lerp(a, b, t / sec), 0.9, 'bandpass', 420);
      if (R.cine && R.cine.skip) return;
      yield 0.055;
    }
  }
  function* duoIntro(e, L) {
    const s = S,
      f = s.f;
    // seven lamps, one after the other, and nobody quite ready
    for (const q of s.lamps) q.glow = 0;
    e.act = 'knWhet';
    e.th = f.th = undefined;
    e.f = 1;
    f.f = -1;
    f.act = 'arms';
    R.focus = { x: s.x, y: s.y - 6 };
    R.zoomT = 0.86;
    yield 0.6;
    for (const q of s.lamps) {
      q.glow = 58;
      Snd.play('click');
      yield 0.12;
    }
    yield 0.5;
    R.focus = s.master;
    R.zoomT = 1.6;
    yield* line(HM, 'Left profile, or right? I am told they are both good.', 1.8);
    R.focus = e;
    e.act = null;
    e.th = f.th = FACING;
    act(e, 'gtBow');
    yield* line(GILL_, L[0], 2.2);
    R.focus = f;
    f.act = 'arms';
    yield* line(FINN_, L[1], 1.4);
    R.focus = e;
    e.pose = null;
    yield* line(GILL_, L[2], 2.4);
    applause(s, 1.4);
    R.focus = { x: s.x, y: s.y - 8 };
    R.zoomT = 1.12;
    nameCard(e);
    e.th = f.th = undefined;
    f.act = null;
    turnTo(e, f.x);
    turnTo(f, e.x);
    yield* roll(1.3);
    s.play = 1;
    s.loud = 0.7;
    turnTo(e, R.p.x);
    turnTo(f, R.p.x);
    act(f, 'gtBow');
    yield 0.5;
    s.loud = 0;
  }
  /** Both of them go and stand where something is about to be said. */
  function* gather(e, f, x, y, w = 15) {
    for (const [q, X_] of [[e, x - w], [f, x + w]]) stroll2(q, X_, y, 170);
    for (let t = 0; t < 1.6 && (e.walk2 || f.walk2); t += FR) {
      if (R.cine && R.cine.skip) break;
      for (const q of [e, f]) if (q.walk2) q.walk2(FR);
      yield FR;
    }
    for (const [q, X_] of [[e, x - w], [f, x + w]]) {
      q.walk2 = null;
      q.x = X_;
      q.y = y;
    }
    turnTo(e, f.x);
    turnTo(f, e.x);
  }
  const stroll2 = (q, x, y, sp) => {
    q.pose = q.act = null;
    q.th = undefined;
    q.walk2 = dt => {
      const d = hypot(x - q.x, (y - q.y) * 1.15);
      if (d < 2) return void (q.walk2 = null);
      const v = Math.min(d, sp * dt) / d;
      q.f = x > q.x ? 1 : -1;
      q.x += (x - q.x) * v;
      q.y += (y - q.y) * v;
      q.mvA = R.t;
      q.mvS = sp;
    };
  };
  function* duoChange(e, n, i) {
    const s = S,
      f = s.f,
      m = s.master;
    stopAct();
    R.haz = [];
    calm(f);
    // the captain is given room, and so is whoever has something to say
    const y = s.y - 14,
      x = clamp(R.p.x + (R.p.x > s.x ? -58 : 58), s.x - 60, s.x + 60);
    f.act = 'gtPat';
    yield 0.5;
    e.pose = null;
    f.act = null;
    R.focus = { x, y: y - 2 };
    R.zoomT = 1.55;
    yield* gather(e, f, x, y);
    if (i === 1) {
      e.th = FACING;
      yield* line(GILL_, n.line, 1.4);
      f.th = Math.atan2(m.y - f.y, m.x - f.x);
      yield* line(FINN_, 'Master! The DRUM, if you would!', 1.4);
      R.focus = m;
      yield* line(HM, 'I have a DRUM?', 1.1);
      m.walk = [s.board.x + 40, s.board.y + 9];
      for (let t = 0; t < 1.4 && m.walk; t += FR) {
        if (R.cine.skip) break;
        yield FR;
      }
      [m.x, m.y] = [s.board.x + 40, s.board.y + 9];
      m.walk = null;
      m.th = FACING;
      s.drum = 1;
      m.pose = 'drum';
      yield* roll(1.1, 0.16, 0.5);
      applause(s, 1.8, 'He is GOOD!');
      R.focus = { x, y: y - 2 };
      yield* line(GILL_, 'From BOTH sides, ladies and gentlemen!', 1.3);
    } else {
      yield* line(FINN_, n.line, 1);
      yield* line(GILL_, 'We do not get the box out for a REHEARSAL.', 1.6);
      yield* line(FINN_, 'I do not think this is one.', 1.3);
      yield 0.5;
      // hers: a black one and a white one, and nobody has thrown them since she stopped
      s.has = SORROW;
      Snd.play('chest');
      for (const [q, c, k, nm, w] of [[e, SORROW, '#8f86b8', 'Sorrow', GILL_], [f, JOY, '#fff6d8', 'Joy', FINN_]]) {
        dress(q, { wpn: HERS(c) });
        q.th = FACING;
        act(q, 'raise');
        R.focus = q;
        R.zoomT = 1.85;
        flash(0.3, k);
        VFX.add({ k: 'star', x: q.x, y: q.y, z: 40, a: 0.4, r: 26, n: 4, dur: 0.4, c: k, c2: '#fff' });
        Snd.play('ting');
        yield* line(w, nm + '.', 0.9);
      }
      R.focus = { x, y: y - 2 };
      R.zoomT = 1.5;
      yield* line(GILL_, 'Mother threw, before she stood.', 1.6);
      applause(s, 1.4);
    }
    s.loud = 1;
    e.th = f.th = undefined;
    for (const q of [e, f]) act(q, 'gtBow');
    turnTo(e, R.p.x);
    turnTo(f, R.p.x);
    yield 0.75;
    s.loud = 0;
    f.pose = null;
    f.role = 'far';
    e.role = 'near';
    s.callT = 2.6;
    s.nth = 0;
  }
  /** Two people who have thrown all their lives, and what it looks like from the board. */
  function* duoEnd(e, first, s) {
    const p = R.p,
      f = s.f,
      b = s.board,
      m = s.master,
      skip = () => R.cine && R.cine.skip,
      side = p.x < e.x + 5 ? -1 : 1;
    s.play = 0;
    s.f.step = null;
    setPiece('duo', e);
    s.play = 0;
    Object.assign(f, { st: 'idle', x: e.x + 11, y: e.y + 0.5, f: 1, th: undefined, z: 0 });
    e.f = -1;
    e.th = undefined;
    act(e, 'gtKnee');
    act(f, 'gtKnee');
    const mid = { x: e.x + 5, y: e.y - 2 };
    R.focus = mid;
    R.zoomT = 1.7;
    yield 0.5;
    if (!first) {
      yield* line(GILL_, pick(['Sitting down again. I blame his count.', 'They did not flinch. They never flinch. It is very annoying.', 'Near! ...No. No, that one was not near at all.']), 1.6);
      yield* line(FINN_, pick(['HER count.', 'I breathed in. I always breathe in.', 'Same time tomorrow?']), 1.2);
      s.play = 1;
      s.loud = 1;
      yield* bows(e, f, s, p);
      return;
    }
    yield* line(GILL_, 'Are we sitting down?', 1.2);
    yield* line(FINN_, 'We are. It is rather nice.', 1.4);
    yield* walkIn(p, mid.x + side * 46, mid.y + 9, 92);
    turnTo(p, mid.x);
    yield* line(GILL_, 'Thirty years we threw at somebody. In all that time nobody has thrown at US.', 2.2);
    yield* line(FINN_, 'Nobody would. They have seen us do it.', 1.5);
    yield 0.5;
    yield* line(GILL_, 'Sorrow goes on the left, she used to say. And Joy goes on the right.', 2);
    yield* line(FINN_, 'And what you love goes in the middle.', 1.8);
    UI.fade(1);
    yield 0.6;
    // at the board, both of them, which it was never built for
    const put_ = (q, x, y, th, pose) => {
      Object.assign(q, { x, y, th, act: null, bareW: 1, z: 0 });
      act(q, pose);
    };
    put_(e, b.x - 6.4, b.y + 6, FACING, 'gtBoard');
    put_(f, b.x + 6.4, b.y + 6.1, FACING, 'gtBoard');
    for (const q of [e, f]) dress(q, { wpn: null });
    const look0 = p.look;
    p.look = Object.assign({}, p.look, { wpn: Object.assign(HERS(SORROW), { c2: JOY }) });
    Object.assign(p, { x: b.x, y: b.y + 82, th: -Math.PI / 2, pose: 'gtBack', holdW: 1, bareW: 0 });
    m.walk = null;
    Object.assign(m, { x: b.x + 62, y: b.y + 22, th: Math.PI * 0.86, pose: 'stiff' });
    s.drum = 0;
    s.gasp = R.t + 60;
    R.focus = { x: b.x, y: b.y + 34, art: 1 };
    R.zoomT = 1.32;
    yield 0.25;
    UI.fade(0);
    yield 0.9;
    for (const [i, c, nm] of [[0, SORROW, GILL_], [1, JOY, FINN_]]) {
      const sd = i ? 1 : -1;
      yield* roll(0.9, 0.05, 0.3);
      yield 0.45;
      act(p, i ? 'gtL' : 'gtR');
      p.th = -Math.PI / 2;
      yield 0.11;
      const x0 = p.x + sd * -4,
        y0 = p.y - 6,
        x1 = b.x + sd * 15.5,
        y1 = b.y + 7,
        q = stage({
          what: 'last', x: x0, y: y0, z: 24, a: 0, shade: 4, stuck: 0, noShade: 0,
          draw(g, X, Y, q) {
            longBlade(g, X, Y, q.stuck ? -Math.PI / 2 + sd * 0.2 + Math.sin((R.t - q.stuck) * 55) * Math.exp(-(R.t - q.stuck) * 6) * 0.34 : q.a, c, q.stuck ? 0.95 : 1.15);
          },
        });
      Snd.play('whirl');
      p.look = Object.assign({}, p.look, { wpn: i ? null : { k: 'blade', c: JOY, l: 17, cv: 1.5, h: '#3a2430', g: '#e9b44a' } });
      yield* during(0.34, u => {
        q.x = lerp(x0, x1, u);
        q.y = lerp(y0, y1, u);
        q.z = 24 + Math.sin(u * Math.PI) * 7;
        q.a = -Math.PI / 2 + u * TAU * 2;
      });
      q.stuck = R.t;
      q.noShade = 1;
      q.shade = 0;
      Snd.play('thunk');
      shake(2);
      VFX.dust(q.x, q.y, 3, 24);
      burst(q.x, q.y, 26, ['#c9a06a', '#8a5f3e', '#fff'], 7, 60);
      yield 0.8;
      yield* line(nm, 'Near.', 0.9);
      p.pose = i ? null : 'gtBack';
    }
    p.th = -Math.PI / 2;
    p.pose = 'gtWatch';
    p.bareW = 1;
    yield 1;
    // and now they are up there anyway
    R.zoomT = 1.75;
    R.focus = { x: b.x, y: b.y + 8, art: 1 };
    yield 0.6;
    yield* line(FINN_, 'You can see everything from here.', 1.8);
    yield* line(GILL_, 'You can see US from here.', 1.9);
    yield 0.4;
    yield* line(FINN_, 'She always said she had the best seat in the house.', 2.1);
    yield 0.9;
    yield* line(GILL_, '...On three?', 1);
    yield* line(FINN_, 'Whose?', 0.8);
    yield* line(GILL_, 'Hers.', 1.1);
    p.look = look0;
    s.gasp = 0;
    s.play = 1;
    s.loud = 1;
    yield* bows(e, f, s, p);
  }
  /** Down to the lamps, all three, and as far over as it goes. */
  function* bows(e, f, s, p) {
    const x = s.x,
      y = s.y + 10;
    p.pose = p.act = null;
    p.th = undefined;
    p.bareW = 1;
    R.focus = { x, y: y - 4 };
    R.zoomT = 1.4;
    for (const [q, X_] of [[e, x - 22], [f, x + 22], [p, x]]) stroll2(q, X_, y, 130);
    for (let t = 0; t < 1.5 && [e, f, p].some(q => q.walk2); t += FR) {
      if (R.cine && R.cine.skip) break;
      for (const q of [e, f, p]) if (q.walk2) q.walk2(FR);
      yield FR;
    }
    for (const q of [e, f, p]) {
      q.walk2 = null;
      q.th = FACING;
      act(q, 'gtBow');
    }
    applause(s, 5, 'BRAVO!');
    s.gasp = 0;
    R.zoomT = 1.1;
    for (let i = 0; i < 5; i++) {
      const q = s.folk[(i * 3) % s.folk.length];
      toss(hatArt('b' + (i % 3), ['#c0304a', '#2f8f9a', '#e9b44a'][i % 3], '#2a2735'), q.x, q.y, 30, (x - q.x) * rnd.r(0.3, 0.7), (y - q.y) * rnd.r(0.2, 0.5), rnd.r(130, 190), { quiet: 1 });
    }
    yield 1.7;
    for (const q of [e, f, p]) act(q, 'gtBow');
    yield 1.6;
  }

  return { add, offer, check, begin, tick, cue, lost, finish, sow, won, sign: floorSign, strikeUp, galopNote, NEED, get on() { return S; } };
})();
