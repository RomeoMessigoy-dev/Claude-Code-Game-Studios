'use strict';
/* Saltwake simulation: time, weather, factions, news, price on your head, encounters, conquest. */
R.wx = { k: 'clear' };
const hourOf = () => G.time % 24,
  dayOf = () => Math.floor(G.time / 24) + 1,
  isNight = () => hourOf() < 5.5 || hourOf() > 20;
const rep = (f, v) => {
  G.rep[f] = clamp((G.rep[f] || 0) + v, -100, 100);
};
const standing = v => (v < -50 ? 'Hunted' : v < -15 ? 'Disliked' : v < 15 ? 'Unknown' : v < 50 ? 'Respected' : 'Beloved');
const mainIsl = ISL.filter(i => !ISLES[i].small);
const titleName = id => (TITLES.find(t => t[0] === id) || [])[1] || '';

/** Advance the world. Runs whether or not anyone is watching. */
function tickSim(dt) {
  const h0 = Math.floor(G.time);
  G.time += (dt * 24) / TUNE.daySec;
  G.st.play += dt;
  G.wind += Math.sin(G.time * 0.7) * 0.02 * dt;
  const h1 = Math.floor(G.time);
  if (h1 !== h0) hourly(h1);
  updFleet(dt);
  if (R.trial) updTrial(dt);
  if (!R.cine && !UI.blocking()) encounters(dt);
  if (R.z.kind === 'world' && !R.sail) landWatch(dt);
  offerChoice(dt);
  // what you did a while ago stops shaping how captains fight you
  const fade = Math.exp(-dt / 25);
  R.habit.dodge *= fade;
  R.habit.guard *= fade;
  if ((R.titleT = (R.titleT || 0) - dt) < 0) {
    R.titleT = 1;
    checkTitles();
  }
}
function checkTitles() {
  for (const t of TITLES)
    if (!G.titles.includes(t[0]) && t[3](G)) {
      G.titles.push(t[0]);
      if (t[0] !== 'wash') {
        toast(`Title earned: ${t[1]}`, 'big');
        Snd.play('level');
        addNews('title', { t: t[1] });
      }
      G.title = t[0];
    }
}
function pickWx(id) {
  const w = id ? ISLES[id].wx : { clear: 0.4, wind: 0.22, rain: 0.16, fog: 0.08, storm: 0.14 };
  let r = rnd(),
    s = 0;
  for (const k in w) {
    s += w[k];
    if (r < s) return k;
  }
  return 'clear';
}
function nearestIsl(x, y) {
  let b = null,
    bd = 1e9;
  for (const id in WORLD.info) {
    const I = WORLD.info[id],
      d = hypot(I.cx - x, I.cy - y);
    if (d < bd) {
      bd = d;
      b = id;
    }
  }
  return { id: b, d: bd };
}
function setWeather() {
  const inn = R.z.kind === 'room';
  if (R.z.kind !== 'world' && !inn) {
    R.wx = { k: 'clear' };
    return;
  }
  // the morning after the storm that put you here
  if (newcomer() && G.time < 15) {
    R.wx = { k: 'clear' };
    return;
  }
  const n = inn ? nearestIsl(R.back.x, R.back.y) : nearestIsl(R.p.x, R.p.y);
  R.wx = { k: pickWx(n.d < WORLD.info[n.id].r + 200 ? n.id : null) };
  if (R.sail && R.wx.k === 'storm' && boon('orchardback')) R.wx.k = 'wind';
  if (R.sail && R.wx.k === 'storm') toast('Storm rolling in. Brace on the big ones.');
}

function hourly(h) {
  if (h % 3 === 0) setWeather();
  const hr = h % 24,
    day = Math.floor(h / 24);
  for (const id of ISL) {
    const s = G.isl[id];
    s.dmg = Math.max(0, (s.dmg || 0) - 0.025);
    s.str = Math.min(100, s.str + (s.own === 'player' ? 0.5 : 0.8));
    // a raid the player is standing in is decided by the fight, not the clock
    if (s.raid && s.raid.until < G.time && !(R.raid && R.raid.id === id)) endRaid(id, s.str > s.raid.pow);
  }
  if (hr === 6) {
    // what could be done once a day is forgotten when the day is
    for (const k in G.done) {
      const i = k.lastIndexOf('@');
      if (i > 0 && +k.slice(i + 1) < dayOf()) delete G.done[k];
    }
    let inc = 0;
    for (const id of ISL) if (G.isl[id].own === 'player') inc += 40 + ISLES[id].lvl * 14;
    if (inc) {
      giveCoin(inc);
      toast('Harbour dues from your islands');
    }
    G.edition = dayOf();
    toast("The Gull's Word is out: today's edition is in the menu");
    Snd.play('news');
    for (const c of G.crew) if (!c.away && G.coin < 0) c.loy -= 5;
  }
  if (h % 7 === 0) factionMove();
  if (h % 2 === 0) keepFleet();
  rivalTick(h);
  G.heat = Math.max(0, G.heat - (hasRole('Spy') ? 3 : 1.6));
  if (h % 12 === 0) for (const b of ['marrow', 'dice', 'holt']) if (!bossRec(b).beat || bossRec(b).back < day) G.legend[b] = rnd.pick(mainIsl);
  for (const c of G.crew) if (c.away && c.away.t <= G.time) crewBack(c);
  if (!R.boss && !R.p.dead && (R.z.kind === 'world' || R.z.kind === 'room') && !(R.sail && G.fleet.some(v => v.combat))) save();
}
/** Still finding their feet: until the first chapter is done the sea picks on somebody else. */
const newcomer = () => G.lvl < 3 && !(G.quests.m1 && G.quests.m1.done);
/** Factions raid each other's islands. The player's too. */
function factionMove() {
  const owners = {};
  for (const id of mainIsl) (owners[G.isl[id].own] = owners[G.isl[id].own] || []).push(id);
  const att = rnd.pick(
    ['ledger', 'pirate', 'pirate', 'ledger', 'choir', 'rival'].filter(f => owners[f] || f === 'pirate' || (f === 'rival' && G.rival.lvl > 8)),
  );
  const src = owners[att] ? rnd.pick(owners[att]) : 'gloamharbour';
  if (!src) return;
  const T_ = mainIsl
    .filter(i => G.isl[i].own !== att && i !== 'toll' && !G.isl[i].raid && !(i === G.home && newcomer()))
    .sort((a, b) => dist2(src, a) - dist2(src, b))
    .slice(0, 3);
  if (!T_.length) return;
  const id = rnd.pick(T_),
    s = G.isl[id],
    pow = rnd.r(35, 95) + (owners[att] ? owners[att].length * 4 : 0);
  s.raid = { fac: att, pow, until: G.time + (s.own === 'player' ? 14 : 8) };
  if (s.own === 'player') {
    toast(`${FAC[att].n} are sailing on ${ISLES[id].n}. Your flag is there.`, 'big');
    Snd.play('bell');
    addNews('threat', { isl: id, fac: att });
  } else addNews('raid', { isl: id, fac: att, own: s.own });
  if (R.isl === id && R.z === WORLD && !R.sail && !R.boss) startRaid(id);
}
const dist2 = (a, b) => hypot(WORLD.info[a].cx - WORLD.info[b].cx, WORLD.info[a].cy - WORLD.info[b].cy);
function endRaid(id, held) {
  const s = G.isl[id],
    f = s.raid.fac,
    was = s.own;
  s.raid = null;
  if (R.raid && R.raid.id === id) {
    R.raid = null;
    for (const e of R.ents) if (e.raid && !e.dead) e.gone = true;
  }
  if (held) {
    s.str = clamp(s.str - 12, 20, 100);
    s.dmg = Math.min(1, (s.dmg || 0) + 0.3);
    addNews('held', { isl: id, fac: f, own: was });
  } else {
    s.own = f;
    s.str = 45;
    s.dmg = Math.min(1, (s.dmg || 0) + 0.75);
    addNews('taken', { isl: id, fac: f, own: was });
    if (was === 'player') toast(`${ISLES[id].n} has fallen to ${FAC[f].n}`, 'big');
  }
}
/** An attack you can walk into: waves in the streets, houses burning. */
function startRaid(id) {
  const s = G.isl[id],
    S = WORLD.info[id].spots;
  if (!s.raid || R.raid) return;
  const f = s.raid.fac,
    lv = Math.max(ISLES[id].lvl, G.lvl - 1),
    T_ = f === 'ledger' ? ['clerk', 'bailiff', 'assessor'] : f === 'choir' ? ['chorister', 'tidesinger'] : ['cutter', 'bruiser', 'gunner'];
  R.raid = { id, wave: 1, max: 3, fac: f, T_, lv };
  s.dmg = Math.min(1, (s.dmg || 0) + 0.35);
  toast(`${ISLES[id].n} is under attack!`, 'big');
  Snd.play('bell');
  raidWave();
}
function raidWave() {
  const q = R.raid,
    S = WORLD.info[q.id].spots,
    n = 3 + q.wave;
  for (let i = 0; i < n; i++) {
    const e = spawnFoe(q.T_[i % q.T_.length], lerp(S.town.x, S.dock.x, 0.6) + rnd.r(-60, 60), lerp(S.town.y, S.dock.y, 0.6) + rnd.r(-50, 50), q.lv, {
      elite: q.wave === q.max && i === 0,
    });
    e.alert = 1;
    e.raid = 1;
    e.hx = S.town.x;
    e.hy = S.town.y;
  }
  for (const e of R.ents)
    if (e.guard) {
      e.peace = false;
      e.kind = 'ally';
      e.team = 'player';
    }
}
function landWatch(dt) {
  // people and packs from chance meetings do not pile up behind you
  if ((R.tidyT = (R.tidyT || 0) - dt) < 0) {
    R.tidyT = 1;
    for (const e of R.ents)
      if (e.enc !== undefined && !e.dead) {
        const d = dist(e, R.p),
          age = R.t - e.enc;
        if ((age > 20 && d > 430) || (age > 100 && d > 250)) e.gone = true;
      }
  }
  const q = R.raid;
  if (q && !R.ents.some(e => e.raid && !e.dead)) {
    if (q.wave < q.max) {
      q.wave++;
      toast(`Wave ${q.wave} of ${q.max}`);
      raidWave();
    } else {
      const id = q.id;
      endRaid(id, true);
      G.st.defended++;
      rep('free', 14);
      giveXp(120 + q.lv * 40);
      giveCoin(120 + q.lv * 24);
      toast(`${ISLES[id].n} still stands. They will remember it.`, 'big');
      for (let i = 0; i < JOBS.length; i++) npcMem(id + '.' + i).rel += 2;
      crewReact('mercy', 6);
      quest('defend', { isl: id });
      for (const e of R.ents)
        if (e.guard && G.isl[id].own !== 'player') {
          e.kind = 'foe';
          e.peace = true;
          e.team = e.fac;
        }
    }
  }
  // camps count as cleared only when they were standing today and your side did the clearing
  if (R.isl && R.campUp && R.campKills > 0 && !R.ents.some(e => e.camp !== undefined && !e.dead && !e.gone)) {
    R.campUp = false;
    G.isl[R.isl].clr = Math.floor(G.time / 24);
    giveXp(60 + ISLES[R.isl].lvl * 14);
    toast('Camps cleared for today');
    rep('free', 2);
    quest('camps', { isl: R.isl });
  }
  const b = R.bossWait;
  if (b && !b.dead && b.peace && !R.cine && !R.boss && dist(b, R.p) < 92) {
    R.ents.forEach(e => {
      if (e.kind === 'foe' && dist(e, b) < 160 && e.camp !== undefined) e.gone = true;
    });
    bossIntro(b);
    R.bossWait = null;
  }
  const h = isNight();
  if (R.wx.k === 'storm' || R.wxForce === 'storm') {
    if (rnd() < dt * 0.16 && !inTown()) {
      const p = R.p,
        x = p.x + rnd.r(-110, 110),
        y = p.y + rnd.r(-80, 80);
      blast(mkSky(), { d: 1.2, kb: 90, el: 'storm', big: 1 }, x, y, 1.1, 24);
      later(1.1, () => {
        flash(0.35, '#dff3ff');
        Snd.play('thunder');
      });
    }
  }
}
/** Weather strikes everyone alike. */
const mkSky = () => ({ team: 'sky', kind: 'sky', x: 0, y: 0, z: 0, atk: 10 + G.lvl * 1.6, fx: {}, st: 'x', n: 'The storm' });

/* ---------- fleet ---------- */
/** Too close to the captain for a ship to appear out of nowhere. */
const inSight = id => {
  const q = WORLD.info[id].spots.ship;
  return hypot(q.x - R.p.x, q.y - R.p.y) < 900;
};
/** Keep the sea busy. With `out`, before anybody is looking, ships may already be under way. */
function keepFleet(out) {
  const want = 18,
    f = wantedShip();
  // a story that needs a ship of some flag can always find one within a few minutes' sail
  if (f && !G.fleet.some(v => v.fac === f && !v.gone && !v.sinking && dist(v, G.ship) < 2600)) {
    const L = mainIsl.slice().sort((a, b) => dist(WORLD.info[a].spots.ship, G.ship) - dist(WORLD.info[b].spots.ship, G.ship)),
      from = L.slice(1).find(i => !inSight(i)) || L[1],
      lv = ISLES[from].lvl;
    G.fleet.push(mkVessel(f, f === 'ledger' ? (lv > 11 ? 'warship' : 'cutter') : f === 'free' ? 'sloop' : lv > 11 ? 'brig' : 'sloop', from, L[0]));
  }
  let n = 0;
  while (G.fleet.length < want && n++ < 6) {
    const fac = rnd.pick(['ledger', 'ledger', 'pirate', 'pirate', 'pirate', 'free', 'free', 'free', 'choir']),
      from = rnd.pick(mainIsl),
      to = rnd.pick(mainIsl.filter(i => i !== from));
    if (!out && inSight(from)) continue;
    const lv = ISLES[from].lvl,
      v = mkVessel(
        fac,
        fac === 'ledger'
          ? lv > 11 && rnd() < 0.4
            ? 'warship'
            : 'cutter'
          : fac === 'free'
            ? 'sloop'
            : lv > 11
              ? 'brig'
              : rnd.pick(['sloop', 'skiff', 'brig']),
        from,
        to,
      );
    G.fleet.push(v);
    // when the world begins, everybody is already somewhere on the way, or lying at anchor
    if (!out) v.rest = rnd.r(4, 40);
    else if (rnd() < 0.3) {
      Object.assign(v, berthOf(v));
      v.rest = rnd.r(20, 160);
    } else Object.assign(v, SEAWAY.along(from, to, rnd.r(0.05, 0.9)));
  }
}
function arrive(v) {
  const s = G.isl[v.to];
  if (v.fac === 'free') s.str = Math.min(100, s.str + 3);
  const o = v.to;
  v.to = rnd.pick(mainIsl.filter(i => i !== o));
  v.from = o;
  v.rest = 0;
  v.hp = Math.min(v.max, v.hp + v.max * 0.5);
  v.crew = v.sail = 100;
  v.met = 0;
}

/* ---------- price ---------- */
const RANKS = [1000, 5000, 12000, 25000, 50000, 90000, 150000, 250000, 400000, 700000];
/** Raise the price. Crossing a threshold reprints your poster and brings better hunters. */
function addBounty(v, why) {
  v = Math.round((v * (G.shard === 'inkwell' ? 1.15 : 1)) / 10) * 10;
  const a = G.bounty;
  G.bounty += v;
  G.heat = Math.min(100, G.heat + v / (80 + G.bounty / 60));
  const c = RANKS.filter(r => a < r && G.bounty >= r).length;
  if (c) {
    G.posterAt = G.bounty;
    R.poster = 1;
    addNews('bounty', { v: G.bounty });
  }
}
const HUNT = () => (G.bounty > 90000 ? 3 : G.bounty > 12000 ? 2 : G.bounty > 1000 ? 1 : 0);

/* ---------- news ---------- */
/** Turn an event into a story. News starts where it happened and travels at sailing speed. */
function addNews(k, d = {}) {
  const I = i => (ISLES[i] || ISLES[hereIsl()] || ISLES[G.home] || ISLES.brinehook).n,
    nm = G.name,
    cr = G.crewName,
    me = d.who;
  const S = {
    boss: [
      d.fate === 'claim' ? `${me} taken; price collected by ${nm}` : `${nm} beats ${me}, lets them live`,
      d.fate === 'claim'
        ? `Witnesses on ${I(d.isl)} describe a short speech and a long silence. The Ledger has paid out and asked nobody any questions.`
        : `"It was fair," said a bystander on ${I(d.isl)}, "and then it was over." ${me} was last seen walking, slowly, in a straight line.`,
    ],
    escape: [
      `${me} seen fleeing ${I(d.isl)}`,
      `The legend was bleeding and, by all accounts, delighted. Residents are advised to keep out of the way of whatever comes next.`,
    ],
    bounty: [
      `Price on ${nm}: ${fmt(d.v || 0)}`,
      `The Ledger has reprinted the poster of the ${cr} captain. The drawing has improved. The advice has not: do not approach.`,
    ],
    sunk: [
      `${me} lost with cargo`,
      `Wreckage from the ${d.fac === 'ledger' ? 'Ledger vessel' : 'ship'} came ashore this morning. A ${cr} flag was sighted leaving. Insurance clerks are weeping.`,
    ],
    raid: [
      `${FAC[d.fac || 'pirate'].n} strike at ${I(d.isl)}`,
      `Smoke is visible from two islands away. ${FAC[d.own || 'free'].n} hold the plaza for now.`,
    ],
    threat: [
      `Sails massing off ${I(d.isl)}`,
      `${FAC[d.fac || 'pirate'].n} mean to pull down the ${cr} flag. Residents are boarding windows and looking at the horizon.`,
    ],
    held: [`${I(d.isl)} holds`, `${FAC[d.fac || 'pirate'].n} were turned back at the dock. Roofs are being mended and stories are being improved.`],
    taken: [
      `${I(d.isl)} falls to ${FAC[d.fac || 'pirate'].n}`,
      `The flag over the plaza changed before breakfast. ${FAC[d.own || 'free'].n} have not commented, chiefly because they are running.`,
    ],
    flag: [`${cr} claim ${I(d.isl)}`, `Children are already drawing the new flag. The Ledger calls it "a clerical matter with cannons".`],
    recruit: [`${me} signs with the ${cr}`, `Friends say it was sudden. Creditors say it was typical.`],
    left: [`${me} quits the ${cr}`, `"There are things you do not do," they told this paper, and then ordered another drink.`],
    title: [`They are calling ${nm} "${d.t}"`, `It started in one tavern. By morning it was in four.`],
    awaken: [`Strange light over ${I()}`, `Bell-song was heard for a full minute. Choir pilgrims fell to their knees. Dogs did too.`],
    eel: ['The Long Eel is dead', 'Fishermen hauled up a scale the size of a door. They have made it into a door.'],
    island: [`Chart-makers baffled by ${I(d.isl)}`, `An island nobody drew. ${nm} is said to have landed there, if "there" is the word.`],
    crew: [
      `${me} spotted on errand near ${I(d.isl)}`,
      `A member of the ${cr} was seen haggling, climbing out of a window, and whistling, in that order.`,
    ],
    rivalwin: [`${G.rival.n} defeats ${me}`, `"Tell ${nm} I am ahead," the young captain told this paper, twice, spelling the name.`],
    rivalgrow: [`${G.rival.n} seen training on ${I(d.isl)}`, `Locals report split rocks, broken posts, and a great deal of muttering about ${nm}.`],
    rivaltake: [
      `${G.rival.n} raises a flag over ${I(d.isl)}`,
      `A new banner in magenta. Two paces taller than the ${cr} flag, for reasons nobody asked about.`,
    ],
    spat: [
      `${nm} and ${G.rival.n} settle it, for now`,
      d.won
        ? `${G.rival.n} left without a word, which witnesses call a first.`
        : `${G.rival.n} bought a round for the whole street. ${nm} was carried past it.`,
    ],
    story: [d.h, d.b],
    ending: [d.h, d.b],
    cheat: ['', ''],
  }[k];
  if (!S || !S[0]) return;
  const at = d.isl || hereIsl() || nearestIsl(R.p ? R.p.x : 0, R.p ? R.p.y : 0).id;
  G.news.unshift({ t: G.time, isl: at, h: S[0], b: S[1], k, v: d.v });
  if (G.news.length > 60) G.news.pop();
}
/** What an island has heard so far. */
const heardNews = id => G.news.filter(n => G.time - n.t >= (ISL.includes(n.isl) && WORLD.info[id] ? dist2(n.isl, id) / 900 : 0));
function rumour() {
  const o = [],
    un = ISL.filter(i => ISLES[i].hidden && !G.isl[i].spot);
  if (un.length) {
    const i = rnd.pick(un),
      I = WORLD.info[i],
      n = mainIsl.slice().sort((a, b) => dist2(i, a) - dist2(i, b))[0],
      a = Math.atan2(I.cy - WORLD.info[n].cy, I.cx - WORLD.info[n].cx);
    o.push(
      `Sailors swear there is land ${['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'][(Math.round((a / TAU) * 8) + 8) % 8]} of ${ISLES[n].n}. The chart disagrees.`,
    );
  }
  for (const b in G.legend) if (!bossRec(b).beat) o.push(`${BOSS[b].n} was seen on ${ISLES[G.legend[b]].n}. Go carefully, or do not go.`);
  const V = G.rival;
  if (V.isl) o.push(`${V.n} is on ${ISLES[V.isl].n}, asking about you.`);
  const hv = heardNews(hereIsl() || 'brinehook')[0];
  if (hv) o.push(hv.h + '. ' + hv.b);
  o.push(
    'Bubbles in a ring on calm water mean a wreck below. Take a breath first.',
    'Granny Thumb could breathe a man off his feet. North of the furnace, if she is still alive.',
    'The Ledger pays by the head. Whose head is a separate department.',
  );
  return rnd.pick(o);
}

/* ---------- rival life ---------- */
function rivalTick(h) {
  const V = G.rival;
  V.xp += rnd.r(0.03, 0.085) * (V.mood < -20 ? 1.25 : 1);
  const L = Math.floor(V.xp);
  if (L) {
    V.xp -= L;
    V.lvl = Math.min(V.lvl + L, G.lvl + 5, 42);
  }
  if (V.lvl < G.lvl - 3) V.lvl++;
  if (h >= V.next) {
    V.next = h + rnd.i(10, 20);
    V.isl = rnd() < 0.35 && R.isl === null && G.home ? G.home : rnd.pick(mainIsl.filter(i => ISLES[i].lvl <= V.lvl + 5 && i !== R.isl));
    const r = rnd();
    if (r < 0.3) addNews('rivalgrow', { isl: V.isl });
    else if (r < 0.5) {
      const b = Object.keys(BOSS).find(b => BOSS[b].isl === V.isl);
      if (b && V.lvl >= BOSS[b].lvl) addNews('rivalwin', { who: BOSS[b].n, isl: V.isl });
    } else if (r < 0.6 && V.lvl > 9 && G.isl[V.isl].own !== 'player') {
      G.isl[V.isl].own = 'rival';
      addNews('rivaltake', { isl: V.isl });
    }
    if (V.lvl > 7)
      V.wpn = {
        blade: V.lvl > 16 ? 'glazier' : 'ferryman',
        heavy: V.lvl > 16 ? 'oldpromise' : 'slagheart',
        spear: V.lvl > 16 ? 'longnight' : 'whaletooth',
        fists: V.lvl > 16 ? 'undertaker' : 'hushgloves',
        gun: V.lvl > 16 ? 'corvane' : 'notary',
      }[V.sty];
  }
}

/* ---------- encounters ---------- */
R.enc = 40;
function encounters(dt) {
  if (R.boss || R.raid || R.trial || R.duel) return;
  if (R.poster) {
    R.poster = 0;
    UI.poster();
    return;
  }
  if (R.z.kind !== 'world') return;
  const calm = R.sail ? !G.fleet.some(v => v.combat && dist(v, G.ship) < 400) && !R.eel : !inTown() && !nearestFoe(R.p, 200);
  if (R.sight && !R.sight.fixed && (R.sight.t += dt) > 80) R.sight = null;
  if (R.sail) ringWatch();
  if (!calm) return;
  R.enc -= dt;
  if (R.enc > 0) return;
  R.enc = rnd.r(34, 70);
  R.sail ? seaEvent() : landEvent();
}
/** The bubbling ring off each island: there whenever you sail near enough to see it. */
function ringWatch() {
  if (R.sight) {
    if (R.sight.fixed && dist(R.sight, G.ship) > 560) R.sight = null;
    return;
  }
  const n = nearestIsl(G.ship.x, G.ship.y).id,
    q = diveRing(n);
  if (dist(q, G.ship) < 480) R.sight = { k: 'reef', x: q.x, y: q.y, t: 0, lv: Math.max(2, ISLES[n].lvl), fixed: n };
}
const aheadSpot = d => {
  const a = R.p.aim + rnd.r(-0.8, 0.8);
  return freeSpot(R.z, R.p.x + Math.cos(a) * d, R.p.y + Math.sin(a) * d * 0.8);
};
function weighted(o) {
  let s = 0;
  for (const k in o) s += Math.max(0, o[k]);
  let r = rnd() * s;
  for (const k in o) {
    r -= Math.max(0, o[k]);
    if (r <= 0) return k;
  }
}
/** Something happens to you on land. `force` picks a specific one. */
function landEvent(force) {
  const id = R.isl;
  if (!id || (ISLES[id].small && !force)) return;
  const lv = Math.max(ISLES[id].lvl, G.lvl - 1),
    leg = Object.keys(G.legend).find(b => G.legend[b] === id && !bossRec(b).beat);
  const rough = newcomer() ? 0 : 1; // what comes looking for a fight
  const k =
    force ||
    weighted({
      ambush: HUNT() ? (1.2 + G.heat / 25) * rough : 0,
      merchant: 1.1,
      injured: 1.2,
      brawl: 1.4 * rough,
      legend: leg && G.lvl > 6 ? 0.55 : 0,
      rival: G.rival.isl === id && G.time > (G.rival.cool || 0) ? 1.6 * rough : 0,
      star: Object.keys(G.shards).length < 5 ? 0.3 : 0.12,
      pack: rough,
      map: 0.7,
      lost: 0.7,
      stone: 0.4,
    });
  G.st.enc++;
  const seq0 = entSeq;
  later(0, () => {
    for (const e of R.ents) if (e.id >= seq0 && e.kind !== 'boss' && e.kind !== 'crew' && !e.minion) e.enc = R.t;
  });
  if (k === 'ambush') {
    const s = aheadSpot(120),
      n = 2 + HUNT();
    toast('Ledger ambush!', 'big');
    Snd.play('bell');
    shake(4);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU,
        e = spawnFoe(rnd.pick(['clerk', 'bailiff', 'assessor']), R.p.x + Math.cos(a) * 110, R.p.y + Math.sin(a) * 84, lv + HUNT() - 1);
      e.alert = 1;
      if (!i) say(e, `${G.name}! ${fmt(G.bounty)}, dead or itemised!`);
    }
    if (HUNT() > 1) {
      const c = spawnFoe('hound', s.x, s.y, lv + 2, { elite: 1, name: 'Collector-Sergeant Grub' });
      c.alert = 1;
    }
  } else if (k === 'merchant') {
    const s = aheadSpot(90);
    R.ents.push(
      mkEnt({
        kind: 'npc',
        team: 'neutral',
        wander: 1,
        n: 'Tobble the Peddler',
        x: s.x,
        y: s.y,
        hx: s.x,
        hy: s.y,
        look: OF({
          skin: '#c98d5e',
          beard: 'full',
          hairC: '#8a8a9a',
          hat: 'feather cap',
          hatC: '#7a5fa0',
          topC: '#e9a13a',
          outfit: 'long coat',
          build: 1.25,
          scale: 0.95,
        }),
        spd: 22,
        stock: rnd.i(1, 1e6),
      }),
    );
    toast('A peddler is waving at you');
  } else if (k === 'injured') {
    const s = aheadSpot(100),
      who = rnd.pick(['a pirate', 'a Ledger deserter', 'a courier', 'an old bosun']);
    R.ents.push(
      mkEnt({
        kind: 'npc',
        team: 'neutral',
        hurtE: 1,
        st: 'down',
        pose: 'kneel',
        n: 'Wounded stranger',
        who,
        x: s.x,
        y: s.y,
        look: OF({ skin: rnd.pick(['#f0c9a4', '#8a5636']), hair: rnd.pick(HAIRS), topC: '#7a2e3a' }),
      }),
    );
    toast('Someone is calling out nearby');
  } else if (k === 'brawl') {
    const s = aheadSpot(130);
    toast('Fighting ahead: pirates against the Ledger');
    for (let i = 0; i < 3; i++) {
      spawnFoe(rnd.pick(['cutter', 'bruiser']), s.x - 34 + rnd.r(-10, 10), s.y + i * 22 - 20, lv).alert = 1;
      spawnFoe(rnd.pick(['clerk', 'bailiff']), s.x + 34 + rnd.r(-10, 10), s.y + i * 22 - 20, lv).alert = 1;
    }
  } else if (k === 'legend') {
    legendArrive(leg || rnd.pick(['marrow', 'dice', 'holt']));
  } else if (k === 'rival') rivalMeet();
  else if (k === 'star') {
    const s = aheadSpot(120);
    toast('A light falls out of the sky', 'big');
    Snd.play('bell');
    flash(0.4, '#c9f3ff');
    shake(6);
    R.star = { x: s.x, y: s.y, t: 0, isl: id };
    R.haz.push({ k: 'starfall', x: s.x, y: s.y, t: 0, dur: 0.8 });
  } else if (k === 'pack') {
    const s = aheadSpot(130),
      t = ISLES[id].foes.find(f => FOES[f].fac === 'beast') || 'crab';
    for (let i = 0; i < 4; i++) {
      const e = spawnFoe(t, s.x + rnd.r(-30, 30), s.y + rnd.r(-24, 24), lv, { elite: i === 0 && rnd() < 0.5 });
      e.alert = 1;
    }
    toast('Something is hunting here');
  } else if (k === 'map') {
    const d = WORLD.info[id].digs.find(q => !G.done[q.id]);
    if (d) {
      UI.talk({
        n: 'A scrap of oilcloth',
        s: 'Snagged on a branch: a drawing of this very island, with three crosses on it. One is not far.',
        o: [
          {
            t: 'Keep it',
            f: () => {
              d.hidden = 0;
              R.mark = { x: d.x, y: d.y, n: 'Buried something' };
            },
          },
        ],
      });
    }
  } else if (k === 'lost') {
    const s = aheadSpot(90),
      d = npcDef(id, 7);
    R.ents.push(mkEnt({ kind: 'npc', team: 'neutral', lostK: 1, n: d.n, d: null, x: s.x, y: s.y, hx: s.x, hy: s.y, look: d.look, spd: 30 }));
    toast('A small voice: "Hello?"');
  } else if (k === 'stone') {
    const s = aheadSpot(110);
    toast('A stone hums underfoot');
    const p = addProp(R.z, { k: 'tablet', act: 'hum', x: s.x, y: s.y, r: 8, light: 50, id: 'hum' + rnd.i(1, 1e6) });
  }
}
function legendArrive(b) {
  const s = aheadSpot(120),
    B = BOSS[b];
  R.duel = 'ambush';
  R.enc = 120;
  const e = spawnBoss(b, s.x, s.y);
  R.ents.forEach(q => {
    if (q.kind === 'foe' && !q.guard) q.gone = true;
  });
  Snd.play('thunder');
  e.z = 220;
  e.vz = -60;
  shake(8);
  toast('The birds have stopped.');
  bossIntro(e);
}
function rivalMeet() {
  const V = G.rival,
    s = aheadSpot(110);
  V.cool = G.time + 16;
  R.ents = R.ents.filter(e => !e.rival);
  const e = mkEnt({ kind: 'npc', team: 'neutral', rival: 1, n: V.n, x: s.x, y: s.y, hx: s.x, hy: s.y, look: V.look, spd: 50 });
  R.ents.push(e);
  runCine(function* () {
    UI.bars(true);
    R.focus = e;
    R.zoomT = 1.5;
    Snd.play('metal');
    UI.card({ a: V.n, b: V.met ? `${V.l} to you, ${V.w} to them` : 'Fresh coat. Same tide.', c: `Level ${V.lvl}` });
    yield 1.6;
    UI.card(null);
    rivalTalk(e);
  });
}
/** What you say to a rival changes who they become. */
function rivalTalk(e) {
  const V = G.rival,
    big = V.lvl > G.lvl + 1;
  UI.talk({
    n: V.n,
    t: V.temper,
    s:
      V.mood > 40
        ? `There you are! I beat your record for ${rnd.pick(['holding a breath', 'losing a hat', 'being thrown out of taverns'])}. Fight or dinner?`
        : V.mood < -40
          ? 'I have nothing to say to you. My hands do.'
          : V.met
            ? big
              ? 'I have been busy. Can you tell? You can tell.'
              : 'You got stronger again. I HATE that.'
            : 'So you are the one they fished out of the surf. I washed up the same night. Nobody wrote a song about THAT.',
    o: [
      { t: 'Draw.', f: () => rivalFight(e.x, e.y) },
      {
        t: 'You have got better. Truly.',
        f: () => {
          V.mood += 14;
          if (V.mood > 20 && V.temper === 'jealous') V.temper = 'proud';
          UI.talk({
            n: V.n,
            s:
              V.mood > 30
                ? 'Do not be NICE, I will not know where to put it. ...Here. I had two of these.'
                : 'Hm. Say that again when I am not looking.',
            o: [
              {
                t: V.mood > 30 ? 'Take the gift' : 'Until next time',
                f: () => {
                  if (V.mood > 30) giveCoin(60 + G.lvl * 14);
                },
              },
            ],
          });
        },
      },
      {
        t: 'Out of my way, second place.',
        f: () => {
          V.mood -= 20;
          V.xp += 0.8;
          if (V.temper === 'cheerful' && V.mood < -30) {
            V.temper = 'cold';
            toast(`${V.n} has stopped smiling`);
          }
          rivalFight(e.x, e.y);
        },
      },
    ],
  });
}

function seaEvent(force) {
  const s = G.ship,
    a = s.dir + rnd.r(-0.7, 0.7),
    p = freeSpot(WORLD, s.x + Math.cos(a) * 300, s.y + Math.sin(a) * 240, 'ship', 200),
    n = nearestIsl(s.x, s.y),
    lv = Math.max(ISLES[n.id].lvl, G.lvl - 2),
    k =
      force ||
      weighted({
        flotsam: 1.3,
        derelict: 1,
        reef: 1.5,
        castaway: 0.9,
        bottle: 0.8,
        hunt: HUNT() ? 0.6 + G.heat / 30 : 0,
        battle: 1.1,
        eel: G.lvl > 9 ? 0.28 : 0,
        squall: 0.7,
        whale: 0.5,
      });
  G.st.enc++;
  const T_ = {
    flotsam: 'Flotsam ahead',
    derelict: 'A ship with no lights, drifting',
    reef: 'Bubbles rising in a perfect ring',
    castaway: 'Someone waving from a raft',
    bottle: 'Glass winking on the swell',
  };
  if (T_[k]) {
    R.sight = { k, x: p.x, y: p.y, t: 0, lv };
    toast(T_[k]);
  } else if (k === 'hunt') {
    const c = HUNT();
    for (let i = 0; i < c; i++) {
      const q = freeSpot(WORLD, s.x - Math.cos(s.dir) * 320 + i * 60, s.y - Math.sin(s.dir) * 260 + i * 40, 'ship', 200),
        v = mkVessel(
          'ledger',
          c > 2 && !i ? 'warship' : 'cutter',
          n.id === 'toll' ? 'paperwick' : mainIsl.includes(n.id) ? n.id : 'paperwick',
          'paperwick',
          { x: q.x, y: q.y, lvl: lv + c - 1, hunt: 1, combat: 1, n: ['Final Demand', 'Strongly Worded Letter', 'Bailment'][i] },
        );
      G.fleet.push(v);
    }
    toast(`Pursuit squadron: they have your poster nailed to the mast`, 'big');
    Snd.play('bell');
  } else if (k === 'battle') {
    const f = mainIsl.includes(n.id) ? n.id : 'brinehook',
      o = rnd.pick(mainIsl.filter(i => i !== f));
    for (let i = 0; i < 2; i++) {
      G.fleet.push(
        mkVessel('ledger', lv > 10 ? 'warship' : 'cutter', f, o, { x: p.x + i * 70, y: p.y - 60, lvl: lv }),
        mkVessel('pirate', lv > 10 ? 'brig' : 'sloop', f, o, { x: p.x + i * 70, y: p.y + 70, lvl: lv }),
      );
    }
    toast("Cannon fire: two fleets at each other's throats");
    Snd.play('cannon');
  } else if (k === 'eel') spawnEel();
  else if (k === 'squall') {
    R.wx = { k: 'storm' };
    toast('Squall! The sea stands up.');
    Snd.play('thunder');
  } else if (k === 'whale') {
    R.whale = { x: p.x, y: p.y, t: 0 };
    toast('Something vast breathes out, quite close');
    Snd.play('bell');
    if (!G.flags.whale) {
      G.flags.whale = 1;
      giveXp(200);
      quest('whale');
    }
  }
}
function sightUse(o) {
  const lv = o.lv || G.lvl;
  R.sight = null;
  if (o.k === 'flotsam') {
    giveCoin(30 + lv * 9);
    G.ship.hp = Math.min(myShipStat().hp, G.ship.hp + 25);
    toast('Coin, planks, and one good boot');
    if (rnd() < 0.25) lootWeapon(lv);
  } else if (o.k === 'bottle') {
    UI.talk({
      n: 'Message in a bottle',
      s:
        rnd() < 0.5
          ? rumour()
          : rnd.pick([
              '"If found, please return to the sea."',
              '"Day 41. The gull has started giving orders."',
              '"To whoever: she said yes. I just wanted somebody to know."',
            ]),
      o: [{ t: 'Keep it' }],
    });
    giveXp(30);
  } else if (o.k === 'reef')
    UI.talk({
      n: 'Something sunken',
      s: 'Down there: masts, a glint, long shapes moving. You could hold your breath.',
      o: [
        { t: 'Dive', f: () => enterReef(o.fixed ? 'i_' + o.fixed : 'd' + Math.round(o.x / 90) + '_' + Math.round(o.y / 90), Math.max(2, lv)) },
        { t: 'Leave it', f: () => crewReact('flee', 2) },
      ],
    });
  else if (o.k === 'castaway')
    UI.talk({
      n: 'Castaway',
      s: 'Eleven days! Eleven! I have named every wave!',
      o: [
        {
          t: 'Haul them aboard',
          f: () => {
            rep('free', 5);
            crewReact('mercy', 6);
            const n = genDeckhand({ id: 'c' + o.x });
            if (G.crew.length < 6 + SHIPS[G.ship.cls].hold && rnd() < 0.6)
              UI.talk({
                n: n.def.n,
                s: 'I can work. I can cook a little. I can talk to waves.',
                o: [
                  { t: 'Sign on', f: () => recruit(n.id, n.def) },
                  { t: 'We will drop you at port', f: () => giveCoin(40 + lv * 8) },
                ],
              });
            else {
              giveCoin(50 + lv * 10);
              toast('They pay you with a ring they were saving');
            }
          },
        },
        {
          t: 'Ask what they can pay',
          f: () => {
            giveCoin(90 + lv * 12);
            rep('free', -4);
            crewReact('greed', 5);
            crewReact('cruel', 5);
          },
        },
      ],
    });
  else if (o.k === 'derelict')
    UI.talk({
      n: 'The derelict',
      s: 'Plates still on the table. Somebody has been sweeping.',
      o: [
        {
          t: 'Board her',
          f: () => {
            const v = mkVessel('pirate', 'brig', 'gloamharbour', 'toll', { n: 'Nobody Aboard', lvl: lv });
            R.vessel = v;
            R.back = { sail: 1 };
            const z = genDeck(true);
            R.sail = false;
            enterZone(z, z.spawn.x, z.spawn.y);
            UI.mode();
            z.haunt = 1;
            for (let i = 0; i < 6; i++) {
              const e = spawnFoe('drowned', z.end.x - 40 - i * 34, z.end.y + rnd.r(-50, 50), lv);
              e.deck = 1;
            }
            const c = spawnFoe('drowned', z.end.x, z.end.y, lv + 2, { elite: 1, name: 'The Sweeper' });
            c.deck = 1;
            v.prize = lv + 3; // what she was guarding is yours once the deck is clear
          },
        },
        { t: 'Absolutely not', f: () => crewReact('flee', 3) },
      ],
    });
}

/* ---------- rewards ---------- */
function giveWeapon(id) {
  if (G.weps.find(w => w.id === id)) {
    giveCoin(150 * WEAPONS[id].gr);
    return;
  }
  G.weps.push({ id, up: 0 });
  if (G.eq[1] === null) G.eq[1] = G.weps.length - 1;
  const W = WEAPONS[id];
  UI.item({ n: W.n, s: `${GRADE[W.gr]} ${STYLE[W.k].n.toLowerCase()}. ${W.d}`, w: W });
}
function lootWeapon(lv) {
  const g = lv > 20 ? 4 : lv > 11 ? 3 : 2,
    o = Object.keys(WEAPONS).filter(
      w => WEAPONS[w].gr === g && !G.weps.find(q => q.id === w) && !Object.values(BOSS).some(b => b.drop && b.drop.w === w),
    );
  if (o.length) giveWeapon(rnd.pick(o));
  else giveCoin(80 + lv * 12);
}
function giveShard(id) {
  if (G.shards[id]) {
    shardXp(30);
    return;
  }
  G.shards[id] = { lv: 1, xp: 0 };
  const S = SHARDS[id];
  Snd.play('bell');
  UI.item({ n: S.n, s: `${S.d} ${S.pass}`, toll: S.toll, el: S.el });
  if (!G.shard) {
    G.shard = id;
    derive();
  }
  UI.hud(1);
  quest('shard', { id });
}
function openChest(p) {
  if (G.done[p.id]) return;
  G.done[p.id] = 1;
  Snd.play('coin');
  burst(p.x, p.y, 12, ['#f2c14e', '#fff'], 20, 110);
  const lv = Math.max(G.lvl, R.z.lvl || (R.isl ? ISLES[R.isl].lvl : 1));
  giveCoin((25 + lv * 11) * p.tier);
  giveXp(20 * p.tier + lv * 4);
  if (p.deep) {
    G.st.deep++;
  }
  if (p.tier === 3 || rnd() < 0.22 * p.tier * (boon('tombola') ? 1.6 : 1)) lootWeapon(lv);
  if (p.tier === 3 && !G.done['hp' + p.id]) {
    G.flags.hpUp = (G.flags.hpUp || 0) + 1;
    derive();
    toast('A phial of old seawater: health up');
  }
  quest('chest', { id: p.id, isl: p.isl });
  crewReact('secret', 2);
}
function readVerse(p) {
  if (!G.verses.includes(p.v)) {
    G.verses.push(p.v);
    giveXp(80 + G.lvl * 20);
    Snd.play('bell');
    crewReact('secret', 6);
    quest('verse', { v: p.v, n: G.verses.length });
    fogCheck();
  }
  UI.talk({ n: `Verse ${p.v + 1} of 12`, t: 'Cut into humming stone', s: VERSES[p.v], o: [{ t: 'Remember it' }] });
}
function fogCheck() {
  if (!G.flags.fogOpen && G.verses.length >= 5 && G.st.captains >= 4) {
    G.flags.fogOpen = 1;
    later(1.5, () => {
      toast('Far to the north-east, the fog over Toll lifts.', 'big');
      Snd.play('bell');
    });
    addNews('story', {
      isl: 'toll',
      h: 'The fog has lifted at Toll',
      b: 'For the first time in a hundred years there is an island where the charts say "do not".',
    });
    quest('fog');
  }
}

/** After a captain falls: rewards, then the choice that the world remembers. */
function bossResolve(e) {
  const id = e.bid,
    rec = bossRec(id),
    B = e.B,
    first = !rec.beat,
    day = Math.floor(G.time / 24);
  rec.beat++;
  e.peace = true;
  e.alert = 0;
  e.inv = 1e9;
  R.boss = null;
  R.duel = null;
  clearSet();
  Snd.music(null, 0);
  giveXp(180 + e.lvl * 95);
  if (R.untouched) {
    G.st.flawless++;
    toast('Untouched!', 'big');
  }
  if (id === 'rival') {
    const V = G.rival;
    V.l++;
    V.cool = G.time + 20;
    V.isl = null;
    V.next = Math.floor(G.time) + 14;
    giveCoin(B.drop.coin);
    addNews('spat', { won: 1 });
    UI.talk({
      n: V.n,
      s: B.win,
      o: [
        {
          t: 'Offer a hand up',
          f: () => {
            V.mood += 16;
            crewReact('mercy', 5);
          },
        },
        {
          t: '"You dropped this." Take their purse',
          f: () => {
            V.mood -= 18;
            V.xp += 1;
            giveCoin(100 + G.lvl * 20);
            crewReact('greed', 5);
          },
        },
        {
          t: 'Give them one honest tip',
          f: () => {
            V.mood += 8;
            V.lvl = Math.min(V.lvl + 1, G.lvl + 4);
            toast(`${V.n} will not forget that. Including the tip.`);
          },
        },
      ],
    });
    e.gone = e.dead = true;
    puff(e.x, e.y, '#fff');
    quest('rival');
    save();
    return;
  }
  G.st.captains = Object.keys(G.boss).filter(b => b !== 'rival' && G.boss[b].beat).length;
  rec.back = day + 5;
  rec.up += 2;
  addBounty(1200 + e.lvl * e.lvl * 55, 'boss');
  if (B.fac === 'ledger' || id === 'quill') rep('ledger', -15);
  const isl = B.isl,
    fin = fate => {
      rec.fate = fate;
      if (fate === 'claim') {
        G.st.claimed++;
        giveCoin(e.lvl * 70);
        rep('ledger', 3);
        rep('pirate', -5);
        crewReact('cruel', 6);
        crewReact('greed', 5);
        e.pose = 'dead';
        e.at = 9;
      } else {
        G.st.spared++;
        rep('free', 5);
        rep('pirate', 5);
        crewReact('mercy', 7);
      }
      addNews('boss', { who: e.n, fate, isl: isl || hereIsl() });
      if (B.drop.coin && first) giveCoin(B.drop.coin);
      if (first && B.drop.w) giveWeapon(B.drop.w);
      if (first && B.drop.shard) giveShard(B.drop.shard);
      quest('boss', { id, fate, isl });
      fogCheck();
      later(fate === 'claim' ? 2.5 : 0.9, () => {
        e.gone = e.dead = true;
      });
      if (id === 'ringer' && !G.ending) {
        endingChoice();
        return;
      }
      if (isl && ISLES[isl] && !ISLES[isl].small && isl !== 'toll' && G.isl[isl].own !== 'player') flagChoice(isl);
      save();
    };
  UI.talk({
    n: e.n,
    t: B.t,
    s: 'Beaten, breathing, looking up at you. The whole island is holding its breath.',
    o: [
      { t: 'Let them go', f: () => fin('spare') },
      { t: `Collect the price (${fmt(e.lvl * 70)} coin)`, f: () => fin('claim') },
    ],
  });
}
function flagChoice(isl) {
  UI.talk({
    n: ISLES[isl].n,
    t: 'Nobody holds this island tonight',
    s: 'People are coming out of doors. Someone has already taken the old flag down and is standing there, holding the rope.',
    o: [
      {
        t: 'Raise your flag',
        f: () => {
          takeIsland(isl);
        },
      },
      {
        t: 'Give them the rope: let them choose',
        f: () => {
          G.isl[isl].own = 'free';
          G.isl[isl].str = 80;
          rep('free', 18);
          crewReact('mercy', 6);
          toast(`${ISLES[isl].n} is a free port`);
          G.st.freed++;
          quest('free', { isl });
        },
      },
    ],
  });
}
function takeIsland(isl) {
  G.isl[isl].own = 'player';
  G.isl[isl].str = 60;
  addBounty(2500, 'land');
  addNews('flag', { isl });
  Snd.play('bell');
  toast(`${ISLES[isl].n} flies your flag`, 'big');
  burst(R.p.x, R.p.y, 30, [G.flag.c, '#fff'], 40, 190);
  quest('flag', { isl });
}
function discover(id) {
  G.st.isles++;
  giveXp(40 + ISLES[id].lvl * 10);
}
/** The last decision in the game. */
function endingChoice() {
  const E = (k, h, b, fx) => () => {
    G.ending = k;
    fx();
    addNews('ending', { isl: 'toll', h, b });
    quest('ending', { k });
    runCine(function* () {
      UI.bars(true);
      R.focus = R.p;
      R.zoomT = 1.4;
      for (let i = 0; i < 6; i++) {
        Snd.play('bell');
        ringFx(R.p.x, R.p.y, 60 + i * 40, '#7df9e9');
        flash(0.25, '#fff3b0');
        shake(5);
        yield 0.55;
      }
      UI.card({ a: h, b });
      yield 5.5;
      UI.card({ a: 'Saltwake', b: `${G.name} of the ${G.crewName}. The sea is still there. So are you.` });
      yield 3.5;
      UI.card(null);
      save();
    });
  };
  UI.talk({
    n: 'The Bell of Toll',
    t: 'It fits in your chest. It always did.',
    s: 'The clapper hums. One stroke and the old tide comes back, with somebody to climb the stairs forever. One blow and there is never a bell again. Or you could just start counting, and teach other people how.',
    o: [
      {
        t: 'Ring it. Let the old tide home.',
        f: E(
          'ring',
          'The bell rings. The tide answers.',
          'Low islands drown at noon and rise at dusk, on time, every day. The Choir weeps. Somebody is climbing the stairs.',
          () => {
            rep('choir', 80);
            for (const i of mainIsl) G.isl[i].str = 100;
          },
        ),
      },
      {
        t: 'Break it. No more masters.',
        f: E(
          'break',
          'The bell is broken for good',
          'Every shard went quiet, then sang, louder, for whoever held it. The sea has no clock now. It seems to prefer it.',
          () => {
            rep('choir', -80);
            rep('pirate', 40);
            for (const s in G.shards) G.shards[s].lv = Math.min(10, G.shards[s].lv + 3);
            derive();
          },
        ),
      },
      {
        t: 'Leave it. Teach them to count.',
        f: E(
          'count',
          'Harbours keep their own hours',
          'Every free port has hung a small, ugly bell of its own. They do not agree with one another. The tide, amused, is managing.',
          () => {
            rep('free', 60);
            for (const i of mainIsl)
              if (G.isl[i].own !== 'player') {
                G.isl[i].own = 'free';
                G.isl[i].str = 90;
              }
          },
        ),
      },
    ],
  });
}

/* ---------- training ---------- */
/** A master's lesson: real fighting against a partner with a goal to hit. */
function startTrial(k, e) {
  const L = {
    iron: { t: 'Parry three blows', n: 3, ev: 'parry' },
    still: { t: 'Slip five blows at the last instant', n: 3, ev: 'perfect' },
    loud: { t: 'Build an 18-hit combo', n: 18, ev: 'hit' },
    spar: { t: 'Beat the master', n: 1, ev: 'beat' },
  }[k];
  if (k === 'still') L.t = 'Slip three blows at the last instant';
  const s = freeSpot(R.z, R.p.x + 50, R.p.y),
    q = spawnFoe('cutter', s.x, s.y, G.lvl + (k === 'spar' ? 1 : 0), { elite: 1, name: e.n });
  q.look = Object.assign({}, e.look, {
    scale: 1.15,
    wpn: WEAPONS[{ blade: 'widow', heavy: 'oar', spear: 'boathook', fists: 'wraps', gun: 'cutlass' }[G.wk()]].look,
  });
  q.sty = G.wk() === 'gun' ? 'blade' : G.wk();
  q.sparring = 1;
  q.alert = 1;
  q.team = 'spar';
  q.fac = 'spar';
  q.atk *= 0.55;
  if (k === 'loud') {
    q.hp = q.max = 1e6;
    q.poMax = 1e5;
  }
  R.ents = R.ents.filter(c => c.kind !== 'crew');
  R.trial = { k, L, got: 0, q, t: 75, p0: G.st.perfect, p1: G.st.parry, e };
  q.onDown = () => {
    if (R.trial) {
      R.trial.got = k === 'spar' ? 1 : R.trial.got;
      if (k === 'spar') endTrial(true);
      else {
        q.hp = q.max;
        q.onDown = R.trial.od;
      }
    }
    q.gone = k === 'spar';
    if (k === 'spar') q.dead = true;
  };
  R.trial.od = q.onDown;
  e.hidden = true;
  toast(L.t);
  UI.hud(1);
}
function updTrial(dt) {
  const T_ = R.trial;
  T_.t -= dt;
  if (T_.L.ev === 'perfect') T_.got = G.st.perfect - T_.p0;
  if (T_.L.ev === 'parry') T_.got = G.st.parry - T_.p1;
  if (T_.L.ev === 'hit') T_.got = Math.max(T_.got, R.combo);
  if (T_.got >= T_.L.n) endTrial(true);
  else if (T_.t <= 0 || R.p.dead) endTrial(false);
}
function endTrial(ok) {
  const T_ = R.trial;
  if (!T_) return;
  R.trial = null;
  T_.q.gone = T_.q.dead = true;
  if (T_.e) T_.e.hidden = false;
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
  } else toast('Not yet. Come back and try again.');
  UI.hud(1);
}

/* ---------- crew errands ---------- */
const ERRANDS = {
  trade: { n: 'Run cargo', h: 8, d: 'Coin' },
  scout: { n: 'Scout for secrets', h: 10, d: 'Reveals treasure or a hidden island' },
  raid: { n: 'Harry the Ledger', h: 12, d: 'Coin and price; risky' },
  drum: { n: 'Win hearts ashore', h: 9, d: 'Reputation' },
};
function crewBack(c) {
  const k = c.away.k,
    D = crewDef(c),
    ok = rnd() < 0.55 + c.lv * 0.02 + c.loy * 0.003;
  c.away = null;
  c.loy = clamp(c.loy + (ok ? 5 : -3), 1, 100);
  c.lv++;
  if (!ok) {
    toast(`${D.n} is back, empty-handed and annoyed`);
    return;
  }
  if (k === 'trade') giveCoin(120 + c.lv * 26);
  if (k === 'raid') {
    giveCoin(160 + c.lv * 34);
    addBounty(300 + c.lv * 60, 'crew');
  }
  if (k === 'drum') rep('free', 9);
  if (k === 'scout') {
    const u = ISL.find(i => ISLES[i].hidden && !G.isl[i].spot);
    if (u && rnd() < 0.5) {
      G.isl[u].spot = 1;
      toast(`${D.n} drew a new island on the chart: ${ISLES[u].n}`, 'big');
    } else {
      giveCoin(90 + c.lv * 16);
      lootWeapon(c.lv);
    }
  }
  toast(`${D.n} is back from: ${ERRANDS[k].n.toLowerCase()}`);
  addNews('crew', { who: D.n, isl: rnd.pick(mainIsl) });
}
