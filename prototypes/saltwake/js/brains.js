/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake brains: how ordinary foes, companions and summoned help choose, move and attack.
   Every kind of foe has its own blows, its own distance and its own bad habit to exploit. */
'use strict';

/* ---------- who to fight ---------- */
const nearestFoe = (e, r) => {
  let b = null,
    bd = r;
  for (const v of R.ents)
    if (hostile(e, v) && v.st !== 'down' && v.st !== 'held' && v.kind !== 'thing') {
      const d = dist(e, v);
      if (d < bd) {
        bd = d;
        b = v;
      }
    }
  return b;
};

/** A light hand among the knives: a few coins change owner. Whoever floors the thief before they are away gets them back, and more. */
function pickpocket(e, v) {
  if (v.kind !== 'player' || e.team === 'player' || e.sparring || !G.coin) return;
  const n = Math.min(G.coin, Math.max(1, Math.round(2 + e.lvl * 0.7)));
  G.coin -= n;
  e.purse = (e.purse || 0) + n;
  num(v.x, v.y, 52, `-${n} coin`, '#f2c14e', 1);
  Snd.play('coin');
  toast(`${e.n} has your coin. Catch them.`, '', 'purse');
}

/* ---------- what foes can do ----------
   Timed to be read and answered: a wind-up with a glint, then the blow. `then` is the next blow of a string,
   `maybe` how often it follows. rc is how close they come before trying it. */
const FM = {
  /* bare hands */
  jab: { an: 'fi1', k: 'arc', w: 0.46, r: 0.24, d: 0.75, rg: 29, a: 110, st: 130, kb: 40, then: 'cross' },
  cross: { an: 'fi2', k: 'arc', w: 0.27, r: 0.5, d: 0.85, rg: 30, a: 110, st: 130, kb: 90 },
  hook: { an: 'fi3', k: 'arc', w: 0.68, r: 0.62, d: 1.55, rg: 36, a: 130, st: 170, kb: 210, big: 1 },
  barrel: { an: 'hvd', k: 'charge', w: 0.64, r: 0.6, dur: 0.42, sp: 250, d: 1.2, kb: 200, big: 1 },
  /* a sword */
  cut: { an: 'bl1', k: 'arc', w: 0.44, r: 0.22, d: 0.85, rg: 36, a: 130, st: 110, kb: 50, then: 'back' },
  back: { an: 'bl2', k: 'arc', w: 0.25, r: 0.42, d: 0.9, rg: 36, a: 140, st: 110, kb: 60, then: 'over', maybe: 0.5 },
  over: { an: 'bl3', k: 'arc', w: 0.42, r: 0.55, d: 1.5, rg: 40, a: 100, st: 190, kb: 180, big: 1 },
  dart: { an: 'bld', k: 'line', w: 0.54, r: 0.5, d: 1.25, rg: 46, wd: 18, st: 400, kb: 130, rc: 104 },
  /* a knife in either hand: nothing much on its own, and it does not come on its own */
  nick: { an: 'tw1', k: 'arc', w: 0.44, r: 0.13, d: 0.55, rg: 31, a: 140, st: 130, kb: 30, then: 'nick2', got: pickpocket },
  nick2: { an: 'tw2', k: 'arc', w: 0.2, r: 0.16, d: 0.55, rg: 31, a: 140, st: 140, kb: 36, then: 'nick3', maybe: 0.75, got: pickpocket },
  nick3: { an: 'twh', k: 'arc', w: 0.36, r: 0.62, d: 1.2, rg: 35, a: 130, st: 220, kb: 130, big: 1 },
  slipby: { an: 'twq', k: 'through', w: 0.56, r: 0.5, d: 0.95, rg: 96, wd: 20, kb: 40, rc: 92, got: pickpocket },
  /* thrown, and there is always another one */
  knife: { an: 'throw', k: 'proj', w: 0.5, r: 0.4, d: 0.75, n: 1, sp: 235, rad: 4.5, rg: 220, wd: 5, kb: 50, el: 'steel', shp: 'knife', life: 1.2, rc: 210, on: e => ((e.bareW = 1), later(0.42, () => (e.bareW = 0))) },
  /* sword and shield */
  clout: { an: 'bk1', k: 'arc', w: 0.48, r: 0.22, d: 0.85, rg: 35, a: 130, st: 120, kb: 60, then: 'clout2', maybe: 0.7 },
  clout2: { an: 'bk2', k: 'arc', w: 0.26, r: 0.3, d: 0.85, rg: 35, a: 140, st: 120, kb: 60, then: 'prod', maybe: 0.5 },
  prod: { an: 'bk4', k: 'line', w: 0.5, r: 0.6, d: 1.4, rg: 54, wd: 16, st: 240, kb: 160, big: 1, hk: 'pierce' },
  shove: { an: 'fbkh', k: 'arc', w: 0.66, r: 0.72, d: 0.95, rg: 34, a: 130, st: 420, le: 0.14, kb: 290, big: 1, gb: 1, cov: 1, hk: 'blunt', rc: 78 },
  /* boots */
  swat: { an: 'fk1', k: 'arc', w: 0.46, r: 0.2, d: 0.8, rg: 38, a: 150, st: 120, kb: 60, then: 'swat2', maybe: 0.7 },
  swat2: { an: 'fk3', k: 'arc', w: 0.36, r: 0.52, d: 1.15, rg: 42, a: 220, st: 160, kb: 170, big: 1 },
  axe: { an: 'fkh', k: 'circle', w: 0.78, r: 0.62, d: 1.7, rg: 27, off: 27, st: 170, kb: 170, big: 1, crack: 27 },
  hornpipe: { an: 'fke', k: 'circle', w: 0.6, r: 0.66, d: 0.42, rg: 40, kb: 40, mt: [5, 0.14], run: 96, rc: 70, plain: 1, end: { d: 1, kb: 200, big: 1 }, on: e => (Snd.play('whirl'), VFX.dust(e.x, e.y, 2, 70)) },
  flyer: { an: 'fkr', rn: 'flyer', k: 'charge', w: 0.56, r: 0.56, dur: 0.34, sp: 330, d: 1.3, kb: 230, big: 1, rc: 118 },
  /* forty feet of chain. The trouble is all at the far end of it: rim 2 means that inside there is none */
  fling: { an: 'an1', k: 'arc', w: 0.6, r: 0.28, d: 0.75, rg: 62, a: 180, st: 40, kb: 70, rim: 2, rc: 60, then: 'fling2', maybe: 0.65 },
  fling2: { an: 'an2', k: 'arc', w: 0.42, r: 0.62, d: 0.8, rg: 66, a: 190, st: 50, kb: 110, rim: 2 },
  ankles: { an: 'an3', k: 'circle', w: 0.74, r: 0.7, d: 0.9, rg: 70, st: 30, kb: 120, rim: 2, big: 1, rc: 66 },
  letgo: { an: 'an4', k: 'line', w: 0.86, r: 0.85, d: 1.6, rg: 84, wd: 24, st: 40, kb: 190, big: 1, plain: 1, crack: 66, rc: 82, on: () => Snd.play('iron') },
  /* thrown out straight; whoever is on the end of it when it comes back gets the rest of him as well */
  reel: { an: 'anh', k: 'line', w: 0.8, r: 0.26, d: 0.6, rg: 94, wd: 20, st: 20, kb: -310, rc: 94, on: () => Snd.play('links'), got: e => (e.reelT = R.t), then: 'gutter', when: e => R.t - e.reelT < 1 },
  gutter: { an: 'anj', k: 'arc', w: 0.46, r: 0.75, d: 1.2, rg: 36, a: 160, st: 60, kb: 170, big: 1 },
  clear: { an: 'anc', k: 'circle', w: 0.66, r: 0.62, d: 0.95, rg: 42, kb: 220, big: 1 },
  /* powder */
  shoot: { an: 'gu1', k: 'proj', w: 0.78, r: 0.4, d: 1, n: 1, sp: 285, rad: 5, rg: 200, wd: 5, kb: 70, el: 'shot', shp: 'ball', life: 1.1, rc: 178 },
  scatter: { an: 'guh', k: 'proj', w: 0.62, r: 0.6, d: 0.6, n: 5, spread: 50, sp: 250, rad: 4, rg: 60, kb: 120, el: 'shot', shp: 'ball', life: 0.34, recoil: 150, rc: 66 },
  volley: { an: 'gue', k: 'proj', w: 0.85, r: 0.5, d: 0.6, n: 1, sp: 300, rad: 4, rg: 210, wd: 5, kb: 40, el: 'shot', shp: 'ball', life: 1.1, mt: [3, 0.19], rc: 190 },
  seal: { an: 'gu3', k: 'proj', w: 1.05, r: 0.6, d: 1.6, n: 1, sp: 420, rad: 7, rg: 230, wd: 10, kb: 200, big: 1, el: 'shot', shp: 'ball', pierce: 1, life: 0.9, rc: 200 },
  /* great weapons */
  sweep: { an: 'hv1', k: 'arc', w: 0.72, r: 0.3, d: 1.35, rg: 46, a: 150, st: 120, kb: 170, big: 1, then: 'turn', maybe: 0.6 },
  turn: { an: 'hv2', k: 'circle', w: 0.44, r: 0.7, d: 1.4, rg: 46, st: 110, kb: 190, big: 1 },
  pound: { an: 'hvh', k: 'circle', w: 0.95, r: 0.8, d: 1.9, rg: 40, off: 27, st: 130, kb: 230, big: 1, quake: 1 },
  mill: { an: 'hve', k: 'circle', w: 0.72, r: 0.8, d: 0.75, rg: 46, kb: 90, mt: [5, 0.2], run: 86, rc: 74 },
  rush: { an: 'hvd', k: 'charge', w: 0.74, r: 0.8, dur: 0.55, sp: 300, d: 1.6, kb: 250, big: 1 },
  bash: { an: 'hvd', k: 'arc', w: 0.34, r: 0.5, d: 0.7, rg: 32, a: 150, st: 230, kb: 240 },
  /* a spear */
  poke: { an: 'sp1', k: 'line', w: 0.46, r: 0.2, d: 0.85, rg: 58, wd: 14, st: 70, kb: 60, then: 'poke2', maybe: 0.65 },
  poke2: { an: 'sp1', k: 'line', w: 0.24, r: 0.5, d: 0.85, rg: 58, wd: 14, st: 110, kb: 80 },
  reap: { an: 'spd', k: 'arc', w: 0.52, r: 0.5, d: 1, rg: 48, a: 210, kb: 60, lift: 90 },
  skewer: { an: 'sp3', k: 'line', w: 0.66, r: 0.6, d: 1.5, rg: 66, wd: 16, st: 330, kb: 200, big: 1, rc: 96 },
  /* the choir */
  pirouette: { an: 'blh', k: 'circle', w: 0.36, r: 0.5, d: 1.2, rg: 42, st: 90, kb: 150 },
  step1: { an: 'bl2', k: 'arc', w: 0.42, r: 0.2, d: 0.85, rg: 36, a: 140, st: 120, kb: 40, then: 'pirouette' },
  peal: { an: 'cast', k: 'proj', w: 0.75, r: 0.6, n: 3, spread: 36, sp: 135, rad: 7, d: 0.9, rg: 120, kb: 60, life: 2, rc: 170 },
  toll: { an: 'raise', k: 'ring', w: 0.9, r: 0.7, n: 1, sp: 130, rg: 90, d: 1.1, kb: 120, rc: 74 },
  mend: { an: 'raise', k: 'mend', w: 1.25, r: 0.5, rg: 170, d: 0, kb: 0, rc: 260 },
  /* the drowned and the made */
  grasp: { an: 'bl3', k: 'arc', w: 0.66, r: 0.7, d: 1.35, rg: 38, a: 110, st: 260, kb: 130, big: 1, rc: 70 },
  flail: { an: 'bl1', k: 'arc', w: 0.52, r: 0.3, d: 0.8, rg: 34, a: 150, st: 80, kb: 50, then: 'flail2' },
  flail2: { an: 'bl2', k: 'arc', w: 0.4, r: 0.6, d: 0.9, rg: 34, a: 150, st: 100, kb: 70 },
  drumming: { an: 'fie', k: 'arc', w: 0.56, r: 0.6, d: 0.32, rg: 30, a: 120, st: 90, kb: 20, mt: [6, 0.09], run: 70 },
  topple: { an: 'fih', k: 'line', w: 0.62, r: 0.7, d: 1.2, rg: 34, wd: 22, st: 380, kb: 150, big: 1, rc: 92 },
  /* beasts */
  pinch: { an: 'bl1', k: 'arc', w: 0.5, r: 0.24, d: 0.8, rg: 27, a: 160, kb: 60, st: 90, then: 'snap', maybe: 0.6 },
  snap: { an: 'bl1', k: 'arc', w: 0.3, r: 0.6, d: 1, rg: 30, a: 170, kb: 110, st: 130 },
  pounce: { an: 'charge', k: 'charge', w: 0.48, r: 0.36, dur: 0.36, sp: 330, d: 1.05, kb: 110 },
  bite: { an: 'bl1', k: 'arc', w: 0.38, r: 0.45, d: 0.85, rg: 25, a: 120, st: 130, kb: 60 },
  motes: { an: 'cast', k: 'proj', w: 0.65, r: 0.6, n: 3, spread: 40, sp: 125, rad: 6, d: 0.75, rg: 110, kb: 40, home: 1, life: 1.9, rc: 160 },
  flare: { an: 'cast', k: 'circle', w: 0.7, r: 0.6, d: 0.9, rg: 42, kb: 150, nopar: 1 },
  slab: { an: 'slam', k: 'circle', w: 0.88, r: 0.85, d: 1.8, rg: 42, off: 22, kb: 220, big: 1, quake: 1 },
  hurl: { an: 'throw', k: 'proj', w: 0.95, r: 0.7, d: 1.5, n: 1, sp: 215, rad: 10, rg: 150, wd: 18, kb: 200, big: 1, life: 1.2, rc: 190 },
  tremor: { an: 'slam', k: 'ring', w: 1, r: 0.8, n: 1, sp: 150, rg: 92, d: 1.2, kb: 160, quake: 1, rc: 70 },
  shock: { an: 'cast', k: 'circle', w: 0.75, r: 0.7, d: 1, rg: 46, kb: 90, nopar: 1 },
  ram: { an: 'charge', k: 'charge', w: 0.5, r: 0.4, dur: 0.5, sp: 335, d: 1.15, kb: 140 },
};
/**
 * How each kind fights. mv lists [blow, weight, from distance, to distance]; gap is where they wait their turn,
 * rest how long they wait, hop / guard how often they answer a swing by stepping back or covering up,
 * shy how close is too close, flee what they do after attacking.
 */
const BRAIN = {
  bruiser: { gap: 50, rest: [0.6, 1.3], mv: [['jab', 5], ['hook', 2], ['barrel', 4, 70, 160]], guard: 0.18 },
  cutter: { gap: 60, rest: [0.6, 1.3], mv: [['cut', 5], ['dart', 3, 62, 130]], hop: 0.2, away: 0.45 },
  gunner: { gap: 122, rest: [1.3, 2.2], mv: [['shoot', 5, 60, 230], ['scatter', 5, 0, 62]], shy: 64, load: 1 },
  cutpurse: { gap: 76, rest: [0.5, 1.1], mv: [['nick', 5], ['slipby', 4, 44, 140]], hop: 0.42, away: 0.85, prowl: 1 },
  gannet: { gap: 92, rest: [0.7, 1.3], mv: [['knife', 5, 52, 230], ['nick', 4, 0, 60], ['slipby', 3, 40, 120]], shy: 34, hop: 0.45, away: 0.6 },
  hornpiper: { gap: 72, rest: [0.6, 1.3], mv: [['swat', 5], ['flyer', 4, 66, 170], ['axe', 2, 24, 80], ['hornpipe', 2, 0, 80]], hop: 0.36, away: 0.3, wake: 'hornpipe' },
  chainhand: { gap: 62, rest: [0.8, 1.6], mv: [['fling', 5, 26, 400], ['ankles', 2.5, 30, 90], ['letgo', 3, 44, 110], ['reel', 3, 60, 140], ['clear', 5, 0, 32]], shy: 28, away: 0.4 },
  reaver: { gap: 62, rest: [0.8, 1.7], mv: [['sweep', 4], ['pound', 2], ['mill', 2]] },
  clerk: { gap: 78, rest: [0.6, 1.4], mv: [['poke', 5], ['skewer', 2, 60, 120], ['reap', 3, 0, 36]], shy: 40, away: 0.7 },
  bailiff: { gap: 52, rest: [0.5, 1.2], mv: [['cut', 4], ['over', 2]], guard: 0.7, wall: 1 },
  warden: { gap: 48, rest: [0.6, 1.3], mv: [['clout', 5], ['shove', 4, 0, 90], ['prod', 2, 40, 90]], guard: 0.92, wall: 1, turn: 1.7, bash: 'shove' },
  assessor: { gap: 140, rest: [1.2, 2.1], mv: [['volley', 5, 50, 240], ['seal', 2, 90, 240]], shy: 74, hop: 0.35, load: 1 },
  hound: { gap: 70, rest: [0.8, 1.6], mv: [['rush', 4, 74, 220], ['turn', 3], ['pound', 3]] },
  chorister: { gap: 60, rest: [0.5, 1.3], mv: [['step1', 5], ['dart', 3, 60, 130]], hop: 0.32 },
  tidesinger: { gap: 128, rest: [1, 1.9], mv: [['peal', 5, 60, 240], ['toll', 5, 0, 70], ['mend', 4]], blink: 1, shy: 58 },
  drowned: { gap: 46, rest: [0.4, 1.1], mv: [['flail', 4], ['grasp', 3]] },
  puppet: { gap: 48, rest: [0.4, 1.2], mv: [['drumming', 4], ['topple', 3, 40, 110]] },
  crab: { gap: 44, rest: [0.7, 1.5], mv: [['pinch', 1]], guard: 0.4, side: 1 },
  wolf: { gap: 92, rest: [0.6, 1.5], mv: [['pounce', 5, 50, 150], ['bite', 3, 0, 44]], prowl: 1, away: 0.8 },
  wisp: { gap: 104, rest: [1, 1.8], mv: [['motes', 5, 40, 220], ['flare', 5, 0, 44]], shy: 46 },
  golem: { gap: 60, rest: [0.8, 1.6], mv: [['slab', 5], ['hurl', 4, 90, 230], ['tremor', 2]] },
  jelly: { gap: 60, rest: [0.6, 1.4], mv: [['shock', 1]] },
  shark: { gap: 110, rest: [0.6, 1.4], mv: [['ram', 1, 40, 200]], prowl: 1, away: 0.7 },
};
const foeMvC = new Map();
/** The version of a blow this fighter uses: foes have their own, friends use the player's at full speed. */
function foeMv(e, k) {
  const pal = e.team === 'player',
    el = e.el || (STYLE[e.sty] && STYLE[e.sty].el) || 'steel',
    key = k + el + (pal ? '+' : '');
  let m = foeMvC.get(key);
  if (m) return m;
  const q = FM[k] || MV[k],
    b = q.show ? Object.assign({ an: q.an }, q.show) : q; // a scripted blow is the captain's alone: everybody else does it plainly
  m = Object.assign({}, b, { el: b.el || el, chg: 0, tele: pal ? 0 : 1 });
  if (pal && MV[k]) m.r += 0.08;
  else if (!FM[k]) Object.assign(m, { w: b.w * 1.7 + 0.24, r: b.r + 0.3, d: Math.min(b.d, 1.9), kb: Math.min(b.kb, 180), sp: b.sp ? b.sp * 0.6 : undefined });
  foeMvC.set(key, m);
  return m;
}
/** What a companion does next: a string of light blows, then something heavier. */
function pickMove(e, d) {
  if (e.cre) return foeMv(e, (BRAIN[e.cre] || BRAIN.wisp).mv[0][0]);
  if (e.sty === 'cast') return foeMv(e, d < 60 ? 'toll' : 'peal');
  const S = STYLE[e.sty] || STYLE.blade,
    n = S.l.length;
  e.cstep = ((e.cstep || 0) + 1) % (n + 1);
  if (e.rng && d > 50) return foeMv(e, e.cstep === n ? S.e : S.l[0]);
  return foeMv(e, e.cstep < n ? S.l[e.cstep] : rnd() < 0.5 ? S.h : S.e);
}
/** How close to be before starting a move. */
const reach = m =>
  m.rc || (m.k === 'charge' ? m.sp * m.dur * 0.8 : m.k === 'through' ? 80 : m.k === 'proj' ? 150 : m.k === 'ring' ? 70 : (m.rg || 40) + (m.off || 0) * 0.5 - 5 + (m.st || 0) * 0.09);

/* ---------- getting about ---------- */
/** Walk straight at a point; sidestep for a moment if something is in the way. */
function walkTo(e, x, y, sp, dt) {
  if (e.fx.root > 0) return;
  const dx = x - e.x,
    dy = y - e.y,
    far = hypot(dx, dy);
  if (far < 2.5) return;
  const a = Math.atan2(dy, dx) + (e.side || 0),
    s = Math.min(sp * (e.fx.slow > 0 ? 0.55 : 1) * (e.haste || 1), far / dt),
    x0 = e.x,
    y0 = e.y;
  moveIn(R.z, e, Math.cos(a) * s * dt, Math.sin(a) * s * 0.85 * dt, e.mode);
  if (hypot(e.x - x0, e.y - y0) < s * dt * 0.3) {
    e.stuck = (e.stuck || 0) + dt;
    if (e.stuck > 0.25) {
      e.side = e.side || 0 ? -e.side : rnd() < 0.5 ? 1.2 : -1.2;
      e.stuck = 0;
      e.sideT = 0.7;
    }
  }
  if (e.sideT > 0 && (e.sideT -= dt) <= 0) e.side = 0;
  e.mvA = R.t;
  e.mvS = sp;
  if (Math.abs(Math.cos(a)) > 0.15 && !e.lockF) e.f = Math.cos(a) > 0 ? 1 : -1;
}
/** Step back out of reach, facing the threat. */
function hop(e, t, v = 250) {
  const a = angTo(t, e) + rnd.r(-0.35, 0.35);
  e.vx = Math.cos(a) * v;
  e.vy = Math.sin(a) * v * 0.8;
  e.st = 'dodge';
  e.t = 0;
  e.slip = 1;
  e.dgT = 0.32;
  e.mv = null;
  VFX.dust(e.x, e.y, 4, 40);
}
/** Keep a place in the ring around somebody, away from everyone else who is waiting there. */
function hover(e, t, gap, sp, dt) {
  const a0 = angTo(t, e);
  let push = 0;
  for (const v of R.ents) {
    if (v === e || v.team !== e.team || v.dead || !v.alert || v.tgt !== t) continue;
    const q = angDiff(a0, angTo(t, v));
    if (Math.abs(q) < 0.8) push -= (Math.abs(q) < 0.02 ? (e.id < v.id ? 1 : -1) : Math.sign(q)) * (0.8 - Math.abs(q));
  }
  if ((e.turnT = (e.turnT || 0) - dt) <= 0) {
    e.turnT = rnd.r(1.2, 3);
    e.turn = rnd() < 0.3 ? 0 : rnd() < 0.5 ? 1 : -1;
  }
  const d = dist(e, t),
    a = a0 + clamp(push, -0.7, 0.7) + (e.turn || 0) * 0.34;
  if (Math.abs(d - gap) < 12 && !e.turn && Math.abs(push) < 0.12) return;
  const x = t.x + Math.cos(a) * gap,
    y = t.y + Math.sin(a) * gap * 0.85;
  if (d > gap + 50) goTo(e, x, y, sp * 1.5, dt);
  else walkTo(e, x, y, sp * (d < gap - 14 ? 1.1 : 0.62), dt);
}
function idleWander(e, dt) {
  e.wt = (e.wt || 0) - dt;
  if (e.wt <= 0) {
    e.wt = rnd.r(1.5, 5);
    e.wx = rnd() < 0.5 ? null : (e.hx || e.x) + rnd.r(-40, 40);
    e.wy = (e.hy || e.y) + rnd.r(-28, 28);
  }
  if (e.wx && hypot(e.wx - e.x, e.wy - e.y) > 6) walkTo(e, e.wx, e.wy, e.spd * 0.4, dt);
}
/** Is this fighter standing on something that is about to go off? */
const underFire = e => {
  for (const h of R.haz) if (h.own && h.own.team !== e.team && h.rad && (h.k === 'blast' ? !h.done : h.k === 'zone') && dist(h, e) < h.rad + 5) return h;
  return null;
};

/* ---------- foes ---------- */
/** How many are swinging at the player right now: the rest wait their turn. */
let tokens = 0;
const maxTokens = () => [1, 2, 3][G.opt.diff] + (G.lvl > 12 && G.opt.diff ? 1 : 0) - (R.boss && !R.boss.peace ? 1 : 0);
/** Choose a blow by weight, leaving out what makes no sense from here. */
function pickFoeMove(e, B, d) {
  let sum = 0;
  const L = [];
  for (const q of B.mv) {
    let w = q[1];
    if (q[2] !== undefined && (d < q[2] || d > q[3])) w = 0;
    if (q[0] === e.lastMv) w *= 0.5;
    if (q[0] === 'mend' && !hurtFriend(e)) w = 0;
    if (w > 0) L.push([q[0], (sum += w)]);
  }
  if (!L.length) return B.mv.find(q => q[2] === undefined || q[2] <= 0) || B.mv[0];
  const r = rnd() * sum;
  return L.find(q => q[1] >= r) || L[0];
}
const hurtFriend = e => {
  let b = null;
  for (const v of R.ents) if (v !== e && v.team === e.team && !v.dead && v.kind === 'foe' && v.hp < v.max * 0.6 && dist(v, e) < 170 && (!b || v.hp / v.max < b.hp / b.max)) b = v;
  return b;
};
function foeAlert(e, t) {
  e.alert = 1;
  e.think = rnd.r(0.25, 0.8);
  if (t.kind !== 'player') return;
  num(e.x, e.y, 40, '!', '#ffe08a', 1);
  if (e.look && rnd() < 0.35) say(e, foeBark(e));
  for (const q of R.ents) if (q.kind === 'foe' && q.team === e.team && !q.alert && dist(q, e) < 110) (q.alert = 1), (q.think = rnd.r(0.4, 1.2));
}
function aiFoe(e, dt) {
  if (e.teach) return; // js/lessons.js has them
  if (e.fx.stun > 0 || (R.hush > 0 && e.team !== 'player')) return;
  // a whirl or a flurry chases its target
  if (e.st === 'atk' && e.fired && e.mv && e.mv.run && e.mtN < e.mv.mt[0] && e.mTgt) {
    const a = angTo(e, e.mTgt);
    moveIn(R.z, e, Math.cos(a) * e.mv.run * dt, Math.sin(a) * e.mv.run * 0.85 * dt, e.mode);
    return;
  }
  if (e.st === 'guard') return foeGuard(e, dt);
  if (e.st !== 'idle' || e.straw) return;
  if (e.peace) return e.ringAt && R.brawl ? PLAY.onlooker(e, dt) : idleWander(e, dt);
  if (e.blind > R.t) {
    // not a hand in front of their face, and it stings
    if (!e.cre) e.act = 'cough';
    e.next = null;
    e.think = Math.max(e.think, 0.35);
    return;
  }
  if (e.act === 'cough') e.act = null;
  if (e.tgt && e.tgt.veil > R.t && dist(e, e.tgt) > 46) {
    // they were here a moment ago
    e.f = e.tgt.x > e.x ? 1 : -1;
    e.act = 'look';
    return;
  }
  if (e.act === 'look' && e.alert) e.act = null;
  const B = BRAIN[e.type] || BRAIN[e.cre] || BRAIN.cutter,
    lit = toll('lantern') ? 60 : toll('drumskin') ? 45 : 0; // some are seen from further off, and some are heard
  let t = e.tgt;
  if (!t || t.dead || t.gone || !hostile(e, t) || t.st === 'down' || dist(e, t) > 330) t = e.tgt = nearestFoe(e, e.alert ? 300 : 135 + lit);
  if (t && t.kind === 'player' && (e.camp !== undefined || e.cache) && SCHOOL.here(170) && !(R.t - (e.lastHit || -99) < 6)) {
    // there are people nobody follows you to
    if (e.alert && !(e.shunT > R.t)) {
      e.shunT = R.t + 12;
      if (e.look) say(e, SCHOOL.shun());
    }
    t = e.tgt = null;
  }
  if (!t) {
    e.alert = 0;
    e.next = null;
    const far = dist(e, { x: e.hx, y: e.hy });
    if (e.rest && far > 5) {
      // back to where they were sitting; if there is no way round the furniture they step over it
      e.act = null;
      e.homeT = (e.homeT || 0) + dt;
      if (e.homeT < (far < 16 ? 1.5 : 8)) goTo(e, e.hx, e.hy, e.spd * 0.6, dt);
      else {
        const a = angTo(e, { x: e.hx, y: e.hy });
        e.x += (e.mx = Math.cos(a) * e.spd * 0.6) * dt;
        e.y += (e.my = Math.sin(a) * e.spd * 0.6) * dt;
      }
    } else if (e.rest) {
      e.homeT = 0;
      e.act = e.rest === 'none' ? null : e.rest;
      e.f = e.restF;
    }
    else if (far > 60) goTo(e, e.hx, e.hy, e.spd * 0.6, dt);
    else idleWander(e, dt);
    return;
  }
  if (e.rest) e.act = null;
  if (!e.alert) foeAlert(e, t);
  const d = dist(e, t),
    pl = t.kind === 'player';
  e.f = t.x > e.x ? 1 : -1;
  e.lockF = 1;
  e.think -= dt;
  foeThink(e, t, d, pl, B, dt);
  e.lockF = 0;
}
/** The blow or technique somebody has begun and not yet landed, to be compared with the last one seen. 0 when there is none. */
const incoming = t => (t.st === 'atk' ? (!t.fired && t.mv ? t.mvN : 0) : t.st === 'art' && t.art && !t.art.soft ? t.art : 0);
function foeThink(e, t, d, pl, B, dt) {
  // answer a swing once: step back, cover up, or take it
  const inc = incoming(t);
  if (inc && d < 74 && e.saw !== inc && e.hp > e.max * 0.12) {
    e.saw = inc;
    const r = rnd() / [0.6, 1, 1.4][G.opt.diff];
    if (B.guard && r < B.guard) return raiseGuard(e, t, rnd.r(0.7, 1.4));
    if (B.hop && r < B.hop) return hop(e, t);
  }
  const hz = underFire(e);
  if (hz && (e.dodgeT || 0) < R.t && rnd() < 0.5) {
    e.dodgeT = R.t + 1.2;
    return hop(e, hz, 230);
  }
  // give ground after a string
  if (e.backT > 0) {
    e.backT -= dt;
    const a = angTo(t, e);
    return walkTo(e, e.x + Math.cos(a) * 40, e.y + Math.sin(a) * 34, e.spd * 1.15, dt);
  }
  // too close for comfort
  if (B.shy && d < B.shy && e.think > 0.15 && (e.dodgeT || 0) < R.t) {
    e.dodgeT = R.t + rnd.r(1.6, 2.8);
    if (B.blink) return blinkAway(e);
    return hop(e, t, 290);
  }
  if (!e.next) {
    e.nextN = pickFoeMove(e, B, d)[0];
    e.next = foeMv(e, e.nextN);
  }
  const m = e.next,
    rc = reach(m),
    free = !pl || tokens < maxTokens();
  if (e.think <= 0 && free) {
    if (d < rc && (m.k !== 'proj' || lineFree(R.z, e.x, e.y, t.x, t.y, 'swim'))) {
      // a shield walks in first
      startMove(e, m, t);
      e.lastMv = e.nextN;
      e.next = null;
      e.think = rnd.r(B.rest[0], B.rest[1]) * [1.35, 1, 0.75][G.opt.diff] * (e.elite ? 0.8 : 1);
      if (B.away && rnd() < 0.7) e.backT = B.away;
      if (pl) tokens++;
      return;
    }
    // changed their mind: too far for this one
    if ((e.chaseT = (e.chaseT || 0) + dt) > 1.6) {
      e.chaseT = 0;
      e.next = null;
    }
    if (B.wall && d < 120 && d > 44 && rnd() < 0.5) return raiseGuard(e, t, rnd.r(1.1, 1.9));
    return goTo(e, t.x, t.y, e.spd * (d > 120 ? 1.45 : 1.12), dt);
  }
  e.chaseT = 0;
  hover(e, t, B.gap, e.spd * (B.prowl ? 0.95 : 0.8), dt);
}
function raiseGuard(e, t, s) {
  e.st = 'guard';
  e.t = 0;
  e.guardFor = s;
  e.aim = angTo(e, t);
  e.mv = null;
}
/** Behind a guard: turn with the target, edge closer, and shove when they are near enough. */
function foeGuard(e, dt) {
  const t = e.tgt;
  if (!t || t.dead || !e.guardFor) {
    e.st = 'idle';
    return;
  }
  const B = BRAIN[e.type] || {},
    q = B.turn || 3; // how quickly the shield comes round after somebody who will not stand in front of it
  e.aim += clamp(angDiff(e.aim, angTo(e, t)), -q * dt, q * dt);
  e.f = Math.cos(e.aim) >= 0 ? 1 : -1;
  const d = dist(e, t);
  e.lockF = 1;
  if (d > 38) walkTo(e, t.x, t.y, e.spd * 0.5, dt);
  e.lockF = 0;
  if (d < 42 && e.t > 0.45 && e.look && (t.kind !== 'player' || tokens < maxTokens())) {
    if (t.kind === 'player') tokens++;
    e.guardFor = 0;
    startMove(e, foeMv(e, B.bash || 'bash'), t);
    e.think = rnd.r(0.3, 0.9);
  }
}
function blinkAway(e) {
  const E = elOf(e);
  puff(e.x, e.y, E.c);
  for (let i = 0; i < 6; i++) {
    const a = rnd() * TAU,
      x = e.hx + Math.cos(a) * rnd.r(30, 110),
      y = e.hy + Math.sin(a) * rnd.r(24, 80);
    if (solid(R.z, x, y, e.mode) || (e.tgt && hypot(x - e.tgt.x, y - e.tgt.y) < 80)) continue;
    e.x = x;
    e.y = y;
    break;
  }
  puff(e.x, e.y, E.c);
  Snd.play('hush');
}
const foeBark = e =>
  rnd.pick(
    {
      pirate: [G.bounty > 20000 ? 'That is ' + G.name + '! Think of the MONEY!' : 'Fresh coat! Mind the blood!', 'Wrong beach, friend.', 'Oi!'],
      ledger: ['Halt. Form 12. Halt.', G.bounty > 5000 ? 'Subject matches the poster!' : 'Papers!', 'You are in arrears!'],
      choir: ['The hour comes.', 'Listen...', 'You carry it. We can hear it.'],
      beast: ['...'],
    }[e.fac] || ['Hm.'],
  );
