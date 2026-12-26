/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake townsfolk: who lives where, what they wear, where they are at every hour, and what they say to each other. */
'use strict';
/* The order matters: a resident is remembered by their place in this list, so new trades go at the end. */
const JOBS = ['merchant', 'smith', 'fisher', 'porter', 'tailor', 'doctor', 'gossip', 'child', 'elder', 'sailor', 'master', 'barkeep', 'shipwright', 'keeper', 'local'];
const TRAIT = ['cheery', 'gruff', 'timid', 'nosy', 'proud'];
/** The trade that each island has and nobody else does. */
const LOCAL = {
  brinehook: { n: 'crane hand', l: ['Up is easy. Down is a matter of opinion.', 'If you hear me shout, do not look up. Move.'] },
  thistledown: { n: 'farmer', l: ['Three hundred sheep. Do not count them, it makes them nervous.', 'Rain by evening. My knee says so, and my knee has never bought a drink on credit.'] },
  tombola: { n: 'busker', l: ['Requests are a coin. Silence is two.', 'I know one song, but I know it LOUDLY.'] },
  lanternfen: { n: 'lamplighter', l: ['Light them softly and they stay lit.', 'One of these is not a lamp. I have stopped asking which.'] },
  cinderquay: { n: 'stoker', l: ['She eats eleven tons a day. So do I, nearly.', 'If the furnace ever goes quiet, run. Then come back and light it, please.'] },
  orchardback: { n: 'picker', l: ['Step soft. It is a light sleeper.', 'We felt it swallow on Tuesday. Best harvest in years.'] },
  vireglass: { n: 'courtier', l: ['One does not arrive. One is reflected.', 'I have been told that I look well. By me.'] },
  hollowpine: { n: 'woodcutter', l: ['Birch for heat, pine for light, and never the tree in the square.', 'My brother has a lamp up there. Third branch.'] },
  paperwick: { n: 'clerk', l: ['Form nine. No, NINE. That is a six holding its breath.', 'Your file is very thick. We had to buy it a chair.'] },
  kettledrum: { n: 'drummer', l: ['Count it in or stay out of it.', 'Thunder is late today. I have written to complain.'] },
  gloamharbour: { n: 'fence', l: ['It fell off a boat. The boat fell off another boat.', 'I never saw you. I am very good at it.'] },
  toll: { n: 'acolyte', l: ['We keep the hours. Somebody has to, now.', 'Listen. No? Neither can we. That is what frightens us.'] },
};
const jobName = (job, isl) => (job === 'local' ? (LOCAL[isl] || { n: 'local' }).n : job === 'master' ? 'master-at-arms' : job === 'keeper' ? 'shopkeeper' : job === 'barkeep' ? 'innkeeper' : job);
/** What people wear, island by island: tops, second colour, hats, hat colours, cuts, extras. */
const WEAR = {
  brinehook: { t: ['#2f7f80', '#c98a4a', '#8a4a3a', '#d9c7a0', '#3f5f7a'], u: ['#f3ead6', '#4a3a34'], h: ['none', 'none', 'bandana', 'souwester', 'beanie'], c: ['#d9a02c', '#c0563f', '#2f7f80'], o: ['shirt', 'vest', 'stripes', 'long coat'], a: ['none', 'none', 'scarf', 'earring'] },
  thistledown: { t: ['#7a9a4a', '#e9d6a8', '#b5803a', '#a85a4a', '#5f7f9a'], u: ['#f3ead6', '#6b4a33'], h: ['none', 'wide', 'wide', 'feather cap'], c: ['#d9b45a', '#b5803a', '#8a6a3a'], o: ['shirt', 'vest', 'wrap'], a: ['none', 'none', 'scarf'], sk: 0.5 },
  tombola: { t: ['#c0304a', '#2f8f9a', '#e9a13a', '#7a5fa0', '#f3ead6'], u: ['#f2c14e', '#f3ead6'], h: ['none', 'feather cap', 'bandana', 'beanie'], c: ['#c0304a', '#2f8f9a', '#e9a13a'], o: ['stripes', 'stripes', 'vest', 'long coat'], a: ['none', 'earring', 'scarf'] },
  lanternfen: { t: ['#7a5fa0', '#3f9a90', '#5a7a5a', '#8a745c', '#4a4a7a'], u: ['#cdbf9a', '#2f3f3a'], h: ['none', 'wide', 'hood', 'wide'], c: ['#cdbf9a', '#7a5fa0', '#5a7a5a'], o: ['wrap', 'wrap', 'long coat'], a: ['none', 'scarf'], sk: 0.4 },
  cinderquay: { t: ['#6a4a40', '#8a3a2a', '#4b4452', '#a8623a', '#5a5460'], u: ['#c9b48a', '#2f2a34'], h: ['goggles', 'none', 'bandana', 'goggles'], c: ['#4b4452', '#8a3a2a', '#c9862c'], o: ['vest', 'vest', 'shirt'], a: ['none', 'bandolier', 'scarf'] },
  orchardback: { t: ['#d9773a', '#6f8a4a', '#c0402c', '#e9d6a8', '#8a5a7a'], u: ['#f3ead6', '#6b4a33'], h: ['wide', 'none', 'bandana', 'feather cap'], c: ['#e0b85a', '#d9773a', '#c0402c'], o: ['shirt', 'vest', 'wrap'], a: ['none', 'none', 'scarf'], sk: 0.5 },
  vireglass: { t: ['#e88ab4', '#8fb8d8', '#fbeee0', '#b07ad0', '#f2c9a0'], u: ['#fbeee0', '#c9a24a'], h: ['none', 'none', 'feather cap', 'wide'], c: ['#fbeee0', '#d97aa6', '#8fb8d8'], o: ['wrap', 'long coat', 'wrap'], a: ['earring', 'none', 'spectacles'], sk: 0.55 },
  hollowpine: { t: ['#4a5f88', '#7a2e3a', '#5a4a6a', '#8a6a4a', '#3f6f62'], u: ['#e3ebf2', '#8a6248'], h: ['hood', 'beanie', 'beanie', 'hood'], c: ['#cfd9e2', '#7a2e3a', '#4a5f88'], o: ['long coat', 'long coat', 'wrap'], a: ['scarf', 'scarf', 'none'] },
  paperwick: { t: ['#26315a', '#f0ece0', '#7a2236', '#6a7080', '#4a5a8a'], u: ['#f0ece0', '#c9a24a'], h: ['none', 'officer', 'none', 'none'], c: ['#26315a', '#7a2236'], o: ['long coat', 'vest', 'shirt'], a: ['spectacles', 'none', 'scarf'], sk: 0.3 },
  kettledrum: { t: ['#b5413a', '#e4a23a', '#3f6f80', '#6a8a3e', '#d9773a'], u: ['#f2d9a0', '#5a3a2a'], h: ['none', 'bandana', 'bandana', 'feather cap'], c: ['#e4a23a', '#3f6f80', '#b5413a'], o: ['wrap', 'wrap', 'vest'], a: ['earring', 'none'], sk: 0.4 },
  gloamharbour: { t: ['#3a2a4a', '#8a2f3a', '#2f3f5a', '#5a4252', '#1f1a28'], u: ['#c9b48a', '#6b5478'], h: ['bandana', 'tricorn', 'hood', 'none'], c: ['#8a2f3a', '#1f1a28', '#4a3a6a'], o: ['long coat', 'vest', 'stripes'], a: ['eyepatch', 'earring', 'scarf', 'none'] },
  toll: { t: ['#c9d6c0', '#3f8f88', '#c9a23c', '#4f6f7a', '#e6e0c8'], u: ['#c9a23c', '#2f4f55'], h: ['hood', 'none', 'hood'], c: ['#c9d6c0', '#3f8f88', '#c9a23c'], o: ['wrap', 'long coat', 'wrap'], a: ['none', 'none', 'scarf'], sk: 0.7 },
};
/** The mark of a trade, over whatever the island wears. */
const GARB = {
  merchant: { build: 1.12 },
  smith: { outfit: 'vest', build: 1.22, wpn: { k: 'tool', c: '#8a8698' }, gloves: '#5a4034' },
  fisher: { hat: 'souwester', hatC: '#d9a02c', wpn: { k: 'rod', h: '#8a6a4a' } },
  porter: { build: 1.18, outfit: 'vest', hat: 'bandana' },
  tailor: { acc: 'scarf' },
  doctor: { outfit: 'long coat', topC: '#f3ead6', acc: 'spectacles' },
  barkeep: { outfit: 'vest', top2: '#f3ead6', hat: 'none', build: 1.16 },
  shipwright: { outfit: 'vest', wpn: { k: 'tool', c: '#cfd6e0' } },
  child: { hat: 'none', beard: 'none', skirt: 0 },
  elder: { hairC: '#e6e6ea' },
};
const LOCALGARB = {
  brinehook: { build: 1.2 },
  thistledown: { hat: 'wide', hatC: '#d9b45a' },
  tombola: { hat: 'feather cap', outfit: 'stripes', wpn: { k: 'sticks', c: '#f2c14e', dual: 1 } },
  lanternfen: { hat: 'hood', wpn: { k: 'staff', c: '#ffd98a' } },
  cinderquay: { build: 1.25, hat: 'goggles', wpn: { k: 'broom', c: '#5a5668' } },
  orchardback: { hat: 'wide' },
  vireglass: { outfit: 'long coat', cape: '#d97aa6', hat: 'feather cap', stance: 2 },
  hollowpine: { build: 1.18, beard: 'full', wpn: { k: 'axe', c: '#cfd6e0' } },
  paperwick: { outfit: 'long coat', topC: '#26315a', hat: 'officer', hatC: '#26315a', acc: 'spectacles' },
  kettledrum: { hat: 'bandana', wpn: { k: 'sticks', c: '#f2d9a0', dual: 1 } },
  gloamharbour: { outfit: 'long coat', topC: '#1f1a28', hat: 'hood', hatC: '#1f1a28' },
  toll: { outfit: 'wrap', hat: 'hood', hatC: '#c9a23c' },
};
const npcDefs = new Map();
/** Resident i of an island, always the same person; memory of them lives in G.npc under the same key. */
function npcDef(id, i) {
  const k = id + '.' + i;
  let d = npcDefs.get(k);
  if (d) return d;
  const D = ISLES[id],
    W = WEAR[id] || WEAR.brinehook,
    r = RNG(strHash(id + i) ^ 99),
    job = JOBS[i] || 'home',
    skin = r.pick(['#f0c9a4', '#c98d5e', '#8a5636', '#5a3524', '#e0b088']),
    trait = r.pick(TRAIT);
  d = {
    k,
    i,
    isl: id,
    n: D.names[i % D.names.length] + (i >= D.names.length ? ' ' + r.pick(['Senior', 'the Younger', 'Two']) : ''),
    job,
    trait,
    friend: (i + 1 + r.i(0, 3)) % JOBS.length,
    foe: (i + 5 + r.i(0, 3)) % JOBS.length,
    look: OF(
      Object.assign(
        {
          skin,
          hair: r.pick(HAIRS),
          hairC: r.pick(['#1f1a28', '#6b3f2a', '#b5452c', '#e0c070', '#cfd6e0', '#4a2f24']),
          outfit: r.pick(W.o),
          topC: r.pick(W.t),
          top2: r.pick(W.u),
          pants: r.pick(['#4a4458', '#5a4a3a', '#3a4a5a', '#6a5a4a']),
          hat: r.pick(W.h),
          hatC: r.pick(W.c),
          beard: r.chance(0.25) ? r.pick(BEARDS) : 'none',
          face: r.pick(FACES),
          skirt: r.chance(W.sk || 0.3),
          build: r.r(0.92, 1.1),
          scale: job === 'child' ? 0.74 : r.r(0.96, 1.05),
          headS: job === 'child' ? 1.15 : 1,
          acc: r.pick(W.a),
          accC: r.pick(W.c),
        },
        GARB[job],
        job === 'local' ? LOCALGARB[id] : null,
      ),
    ),
  };
  npcDefs.set(k, d);
  return d;
}
const npcMem = k => G.npc[k] || (G.npc[k] = { met: 0, rel: 0 });
const FACING = Math.PI / 2; // toward the viewer
/** Is the weather bad enough to send people indoors? */
const foulWx = () => R.wxAmt > 0.5 && /rain|storm|ash/.test(wxK());
/** A place on the square to stand and talk; each resident keeps their own. */
function socialSpot(d, S) {
  const M = S.soc || (S.soc = {});
  if (!M[d.i]) {
    const a = d.i * 2.4,
      q = freeSpot(WORLD, S.town.x + Math.cos(a) * (62 + (d.i % 3) * 16), S.town.y + 14 + Math.sin(a) * (42 + (d.i % 3) * 10), 'dry');
    M[d.i] = { x: q.x, y: q.y };
  }
  return M[d.i];
}
/**
 * Where a resident should be at a given hour: x, y, what they are doing (a) and which way they face (th).
 * `in` names the room they are inside; then x, y is its door.
 */
function npcPlace(d, S, houses, h) {
  const T_ = S.town,
    Rm = S.rooms || {},
    W = S.work || {},
    ho = houses[d.i % houses.length],
    inside = (k, a) => {
      const q = Rm[k];
      return q ? { x: q.x, y: q.y, a: a || 'idle', in: k, hide: 1 } : home();
    },
    home = () => (ho ? { x: ho.x, y: ho.y, in: 'home', at: ho.b, hide: 1 } : { x: T_.x, y: T_.y + 50, a: 'talk' }),
    work = (a, th) => {
      const w = W[d.job];
      return w ? { x: w.x, y: w.y, a: a || w.a, f: w.f, th: th === undefined ? (w.a === 'sit' || d.job === 'merchant' ? FACING : undefined) : th } : home();
    },
    plaza = () => Object.assign({ a: 'talk' }, socialSpot(d, S)),
    eve = () => (d.i % 3 === 0 && h < 20 ? plaza() : inside('tavern', 'drink')),
    wet = foulWx();
  // an exercise that needs the square for itself sends people indoors, as fast as they can go
  if (R.feat && R.feat.K.scatter) return Object.assign(home(), { run: 1 });
  switch (d.job) {
    case 'merchant':
      return h >= 7.5 && h < 18.5 ? work('talk') : h >= 18.5 && h < 22 ? eve() : home();
    case 'smith':
      return h >= 7 && h < 18.5 ? work('work') : h >= 18.5 && h < 22 ? eve() : inside('smith');
    case 'fisher':
      return h >= 5 && h < 17 ? work('fishing') : h >= 17 && h < 22.5 ? inside('tavern', 'drink') : home();
    case 'porter': {
      if (h < 6.5 || h >= 21.5) return home();
      if (h >= 18) return inside('tavern', 'drink');
      // back and forth between the ship and the shop, loaded one way and light the other
      const A = Rm.shop || T_,
        t = (G.time * 2.1 + d.i) % 2,
        B = { x: lerp(T_.x, S.dock.x, 0.86), y: lerp(T_.y, S.dock.y, 0.86) },
        q = t < 1 ? B : A;
      return { x: q.x, y: q.y + (q === A ? 6 : 0), a: 'idle', load: t < 1 ? 0 : 1 };
    }
    case 'tailor':
      return h >= 8 && h < 19 ? inside('tailor') : h >= 19 && h < 21 ? eve() : inside('tailor');
    case 'doctor':
      return h >= 12 && h < 13.2 && !wet ? plaza() : inside('clinic');
    case 'gossip':
      return h >= 7.5 && h < 18 && !wet ? work('sit') : (h >= 18 && h < 23.5) || (wet && h >= 7.5) ? inside('tavern', 'talk') : home();
    case 'elder':
      return h >= 7 && h < 17.5 && !wet ? work('sit') : h >= 7 || h < 1 ? inside('tavern', 'talk') : home();
    case 'child':
      if (h < 7.5 || h >= 19.5 || wet) return home();
      return { x: T_.x + Math.cos(R.t * 0.3 + d.i) * 74, y: T_.y + 10 + Math.sin(R.t * 0.3 + d.i) * 54, a: 'idle', run: 1 };
    case 'sailor':
      return W.sailor ? work(h > 18 || h < 6 ? 'look' : 'idle') : { x: S.dock.x - 8, y: S.dock.y, a: 'idle' };
    case 'master':
      return h >= 6 && h < 20 ? { x: T_.x + 70, y: T_.y + 44, a: 'guard2' } : h >= 20 && h < 23 ? inside('tavern', 'drink') : home();
    case 'barkeep':
      return inside('tavern', 'wipe');
    case 'shipwright':
      return h >= 7 && h < 18.5 ? work('work') : h >= 18.5 && h < 22 ? inside('tavern', 'drink') : home();
    case 'keeper':
      return inside('shop');
    case 'local':
      if (d.isl === 'lanternfen' && (h >= 17 || h < 5)) {
        // the lamplighter goes round after dark
        const L = S.lampRound || (S.lampRound = WORLD.props.filter(p => p.isl === d.isl && p.k === 'lamp2').map(p => freeSpot(WORLD, p.x + 9, p.y + 5, 'dry', 60))),
          p = L[Math.floor(G.time * 6) % L.length];
        if (p) return { x: p.x, y: p.y, a: 'look' };
      }
      return h >= 7 && h < 18.5 ? work() : h >= 18.5 && h < 23 ? eve() : home();
    default:
      return h >= 8 && h < 18 && !wet ? plaza() : home();
  }
}
/** Someone who is finished here walks off and is gone. */
function leaveScene(e) {
  e.kind = 'npc';
  e.team = 'neutral';
  e.job = 'leaving';
  e.st = 'idle';
  e.pose = null;
  e.act = null;
  e.th = undefined;
  e.life = 7;
}
/* ---------- animals ---------- */
/** The animals of a town. `sh` how easily they take fright, `gz` how much of the day goes on eating. */
const CRITTER = {
  sheep: { cre: 'sheep', n: 'sheep', spd: 15, sh: 0.12, gz: 0.6, rad: 7, c: ['#f3ead6', '#f3ead6', '#e0d2bc', '#5a4e58'] },
  hen: { cre: 'hen', n: 'hen', spd: 24, sh: 0.7, gz: 0.7, rad: 4, shade: 5, c: ['#f3ead6', '#b5653a', '#4a3d48', '#d9a05a'] },
  cat: { cre: 'cat', n: 'cat', spd: 26, sh: 0, gz: 0.7, rad: 4, shade: 6, c: ['#d98a4a', '#5a5264', '#e8dcc8', '#2f2a38'] },
  gull: { cre: 'gull', n: 'gull', spd: 20, sh: 0.9, gz: 0, rad: 4, shade: 5, c: [0] },
  wolfhound: { cre: 'wolf', n: 'wolfhound', pet: 'hound', spd: 30, sh: 0, gz: 0, rad: 7, big: 1.05, c: ['#9a8a78'], d: '#6a5c50' },
};
/** Put a town's animals where the plan says they live. */
function spawnCritters(id) {
  const r = RNG(strHash(id + 'pets') ^ G.seed);
  let nth = 0;
  for (const b of WORLD.info[id].beasts) {
    const C = CRITTER[b.k];
    for (let i = 0; C && i < b.n; i++) {
      const a = r() * TAU,
        s = freeSpot(WORLD, b.x + Math.cos(a) * b.r * r.r(0.2, 0.9), b.y + Math.sin(a) * b.r * r.r(0.2, 0.8), 'dry', 90);
      R.ents.push(
        mkEnt({
          kind: 'npc', team: 'neutral', pet: C.pet || b.k, nth: nth++, n: C.n, cre: C.cre, isl: id, x: s.x, y: s.y, hx: b.x, hy: b.y, home: b.r,
          spd: C.spd, rad: C.rad, shade: C.shade, big: (C.big || 1) * r.r(0.94, 1.08), f: r.chance(0.5) ? 1 : -1, C, bo: { c: r.pick(C.c), d: C.d },
        }),
      );
    }
  }
}
/** Wander, eat, look round, and get out of the way of anybody in a hurry. */
function aiPet(e, dt) {
  const p = R.p,
    C = e.C,
    o = e.bo,
    d = dist(e, p);
  if (e.led) return; // it has somewhere to be, and somebody else is seeing to that
  if (e.fly > 0) {
    // up, round, and down again somewhere quieter
    e.fly -= dt;
    o.rest = 0;
    o.glide = e.fly < 2 ? 1 : 0;
    e.z = Math.min(46, Math.max(0, Math.min(e.z + 60 * dt, e.fly * 26)));
    const a = Math.atan2(e.wy - e.y, e.wx - e.x);
    if (hypot(e.wx - e.x, e.wy - e.y) > 8) {
      e.x += Math.cos(a) * 70 * dt;
      e.y += Math.sin(a) * 52 * dt;
    }
    if (e.fly <= 0) {
      e.z = 0;
      const s = freeSpot(R.z, e.x, e.y, 'dry');
      e.x = s.x;
      e.y = s.y;
    }
    return;
  }
  if (e.pet === 'gull') o.rest = 1;
  if (e.petT > R.t) {
    o.graze = 0;
    e.f = p.x > e.x ? 1 : -1;
    return;
  }
  const fast = !R.sail && p.run > 0.35 && d < 42,
    foe = R.ents.find(q => q.kind === 'foe' && q.alert && !q.peace && !q.dead && dist(q, e) < 90);
  if ((foe || (fast && !(e.bold > R.t))) && !(e.flee > 0)) {
    e.bold = R.t + 5;
    if (foe || rnd() < C.sh) {
      e.flee = rnd.r(0.8, 1.6);
      e.wx = e.x + (e.x - (foe || p).x) * 1.6 + rnd.r(-30, 30);
      e.wy = e.y + (e.y - (foe || p).y) * 1.6 + rnd.r(-24, 24);
      if (d < 120) Snd.play({ sheep: 'baa', hen: 'cluck', gull: 'cry' }[e.pet] || 'click');
      if (e.pet === 'gull') {
        e.fly = 5;
        e.wx = e.hx + rnd.r(-1, 1) * e.home;
        e.wy = e.hy + rnd.r(-0.7, 0.7) * e.home;
        return;
      }
    }
  }
  if (e.flee > 0) {
    e.flee -= dt;
    o.graze = 0;
    walkTo(e, e.wx, e.wy, C.spd * 3.2, dt);
    return;
  }
  // a dog that likes you comes along for a while
  if (e.fond > R.t && d > 26 && d < 260) {
    o.rest = o.graze = 0;
    walkTo(e, p.x, p.y, d > 60 ? 104 : 52, dt);
    return;
  }
  if ((e.wt = (e.wt || 0) - dt) < 0) {
    const walk = rnd() > C.gz;
    e.wt = walk ? rnd.r(2, 4) : rnd.r(3, 8);
    e.wx = walk ? e.hx + rnd.r(-0.9, 0.9) * e.home : null;
    e.wy = e.hy + rnd.r(-0.8, 0.8) * e.home;
    o.graze = !walk && e.pet !== 'cat' ? 1 : 0;
    if (e.pet === 'cat') o.rest = walk ? 0 : 1;
  }
  if (e.wx !== null && hypot(e.wx - e.x, e.wy - e.y) > 6) walkTo(e, e.wx, e.wy, C.spd, dt);
  else if (e.pet === 'cat') o.rest = 1;
}
function aiNpc(e, dt) {
  if (e.st === 'down') return;
  if (e.pet) return aiPet(e, dt);
  if (e.job === 'leaving') {
    const a = angTo(R.p, e);
    walkTo(e, e.x + Math.cos(a) * 60, e.y + Math.sin(a) * 60, 70, dt);
    return;
  }
  if (e.ringAt && R.brawl) return PLAY.onlooker(e, dt);
  if (e.post) return; // sitting or standing where the room put them
  if (!e.d) {
    idleWander(e, dt);
    return;
  }
  const foe = R.ents.find(q => q.kind === 'foe' && !q.peace && !q.dead && dist(q, e) < 120 && q.team !== 'neutral' && q.team !== 'spar');
  if (foe && !e.brave) {
    e.scare = 3;
    if (often(1.2, dt)) say(e, rnd.pick(['Help!', 'Not again!', 'Run!', 'My roof!']));
  }
  if (e.scare > 0) {
    e.scare -= dt;
    e.th = undefined;
    e.carry = 0;
    const a = foe ? angTo(foe, e) : angTo(R.p, e);
    walkTo(e, e.x + Math.cos(a) * 60, e.y + Math.sin(a) * 60, 92, dt);
    return;
  }
  if (e.talk > R.t) return;
  const h = G.time % 24,
    S = WORLD.info[e.isl].spots,
    w = npcPlace(e.d, S, WORLD.info[e.isl].houses, h),
    d = hypot(w.x - e.x, w.y - e.y),
    gone = !!w.hide && (d < 14 || e.hidden);
  if (gone && !e.hidden && dist(e, R.p) < 200) Snd.play('door');
  if (gone) {
    e.x = w.x;
    e.y = w.y;
  }
  e.hidden = gone;
  e.carry = w.load ? 1 : 0;
  e.act = d < 9 ? w.a : null;
  e.holdW = e.act === 'work' || e.act === 'fishing' || e.act === 'drum';
  if (gone) return;
  // close enough counts as there: two people bound for the same spot must not shove each other over it
  if (d > (e.there ? 22 : 8)) {
    e.there = false;
    e.th = undefined;
    goTo(e, w.x, w.y, w.run ? 78 : 46, dt);
  } else {
    e.there = true;
    e.act = w.a;
    e.holdW = w.a === 'work' || w.a === 'fishing' || w.a === 'drum';
    if (w.f) e.f = w.f;
    e.th = w.th;
    const o = R.ents.find(q => q.kind === 'npc' && q.d && q !== e && !q.hidden && dist(q, e) < 40);
    if (o && w.th === undefined && !w.f) e.f = o.x > e.x ? 1 : -1;
    if (o && dist(e, R.p) < 190 && often(0.054, dt)) townChat(e, o);
  }
  const dp = dist(e, R.p);
  if (dp < 60 && !e.saw && !e.hidden) {
    e.saw = 1;
    greet(e);
  }
}
/** Two residents have a word. Half of what they say is the news. */
function townChat(a, b) {
  const news = heardNews(a.isl)[0],
    p = news && rnd() < 0.3 ? [`Did you hear? ${news.h}`, rnd.pick(['No!', 'I never trust the Gull.', 'Good.', 'My cousin was THERE.'])] : TALK.pair(a, b);
  say(a, p[0], 3);
  later(2.1, () => {
    if (R.ents.includes(b)) say(b, p[1], 2.4);
  });
}
/** First glance: recognition depends on bounty, reputation, memory and temperament. */
function greet(e) {
  const m = npcMem(e.d.k),
    b = G.bounty,
    r = (G.rep.free || 0) + m.rel * 4,
    T_ = e.d.trait,
    st = G.isl[e.isl];
  let s = null;
  if (st.own === 'player') s = rnd.pick(['Captain!', 'Our captain is back!', 'Under your flag we sleep better.']);
  else if (r < -25) s = rnd.pick(['Get out of our town.', 'You have done enough here.']);
  else if (b > 50000 && T_ === 'timid') {
    s = 'Please do not hurt us...';
    if (!e.post) e.scare = 2.5;
  } else if (b > 25000)
    s = {
      cheery: `It is ${G.name}! From the POSTER!`,
      gruff: 'Trouble. With legs.',
      nosy: `${fmt(b)}? Is that what you are worth?`,
      proud: 'Your likeness flatters you.',
      timid: 'Eep.',
    }[T_];
  else if (m.rel > 4) s = `Good to see you, ${G.name}.`;
  else if (m.rel < -2) s = 'Oh. You.';
  else if (b > 1000 && rnd() < 0.6) s = 'Have I seen your face somewhere?';
  else if (rnd() < 0.3) s = rnd.pick(['Fair tide.', 'Mind the ropes.', 'New here?']);
  if (s) say(e, s);
  if (G.title && G.bounty > 5000 && rnd() < 0.2) say(e, `${titleName(G.title)}, they call that one.`);
}
