/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake techniques: what a weapon can do in hands that know it. Every fighting style has three and an ultimate.
   A technique is a little script that plays inside the fight (nobody else stops for it): it moves the body, strikes when
   the pose does, can be interrupted, and tidies up after itself. Their pictures are in the same pose language as anims.js. */
'use strict';
/** The mastery each of a style's four techniques asks for. */
const ART_LV = [0, 2, 4, 5];
/** The four techniques of every style, the last one its ultimate: nm name, ic icon, cd seconds, far aiming distance, c colour, d what it does. */
const ARTS = {};
/** The scripts behind them, by name: function* (fighter, move, target, state). */
const ART = {};
const artKey = p => (p && p.form === 'bear' ? 'fists' : G.wk());
/** The power buttons hold the weapon's techniques, or a shard's powers when one is bound and has been chosen. */
const artsOn = () => !G.shard || G.set === 'w';
/** Is the great gauge good for anything yet? */
const ultOpen = () => (artsOn() ? (G.mast[artKey(R.p)] | 0) >= ART_LV[3] : (G.shards[G.shard] || 0).lv >= 3);
/** From the weapon's techniques to the shard's powers, and back. */
function flipSet() {
  if (!G.shard) return;
  G.set = artsOn() ? 's' : 'w';
  Snd.play('metal');
  if (R.p) VFX.add({ k: 'pop', x: R.p.x, y: R.p.y, z: 14, r: 22, dur: 0.2, c: G.set === 'w' ? '#ffe9c0' : EL[SHARDS[G.shard].el].c });
  UI.hud(1);
  toast(G.set === 'w' ? `Techniques: ${STYLE[G.wk()].n.toLowerCase()}` : `Powers: ${SHARDS[G.shard].n}`, '', 'set');
}

/* ---------- running a technique ----------
   State: m the move, n the pose being played and at its clock, soft may be broken off by a dodge or a jump, arm part of any blow
   it swallows without flinching, thru nobody gets in the way, fly gravity waits, gho leaves afterimages, bare empty hands (2: weapon on the back),
   on(attacker, victim, move, dir, isShot) something else happens to a blow that would have landed. */
function beginArt(e, m, t) {
  if (e.art) dropArt(e);
  if (t) e.aim = angTo(e, t);
  e.f = Math.cos(e.aim) >= -0.01 ? 1 : -1;
  e.st = 'art';
  e.t = 0;
  e.mv = null;
  e.mvN = (e.mvN || 0) + 1;
  e.hold = e.hld = e.chg = 0;
  e.mx = e.my = 0;
  e.run = 0;
  e.hotT = R.t;
  e.mTgt = t || null;
  e.hs = (e.haste || 1) * (e.fx.slow > 0 ? 0.7 : 1) * (e.tired ? 0.8 : 1) * (e.tempo ? 1 + e.tempo * 0.012 : 1);
  const a = (e.art = { m, w: 0, n: '', at: 0, pw: 0, pr: 0, ph: 0, pl: 0, soft: 0, arm: 0, thru: 0, fly: 0, gho: 0, bare: 0, on: null, g: null });
  a.g = ART[m.art](e, m, t, a);
}
/** One step of the technique somebody is in the middle of. */
function stepArt(e, dt) {
  const a = e.art;
  if (!a) {
    e.st = 'idle';
    e.t = 0;
    return;
  }
  if (dt <= 0) return; // the blow that just landed is holding everything still
  dt *= e.hs;
  a.at += dt;
  a.w -= dt;
  for (let i = 0; i < 24 && a.w <= 0; i++) {
    const r = a.g.next(dt);
    if (e.art !== a) {
      // something it did put an end to it
      a.g.return();
      return;
    }
    if (r.done) {
      e.art = null;
      e.mv = null;
      if (e.cn) e.chainT = R.t + 0.4; // a string goes on where the technique leaves off
      if (e.st === 'art') {
        e.st = 'idle';
        e.t = 0;
      }
      return;
    }
    if (!(r.value > 0)) {
      a.w = 0;
      return; // this one looks again every frame
    }
    a.w += r.value;
  }
}
/** Broken off half way: let go of whatever was being held. */
function dropArt(e) {
  const a = e.art;
  e.art = null;
  if (!a) return;
  if (e.mv && e.st !== 'atk') e.mv = null;
  try {
    a.g.return();
  } catch (x) {} // it was the script itself that ended things
}
/** Play an animation from its first frame. Strikes take a wind-up, a recovery and how long the blow keeps going; the rest take a length. */
function play(e, n, w = 0, r = 0.3, hold = 0, loop = 0) {
  const a = e.art;
  a.n = n;
  a.at = 0;
  a.pw = w;
  a.pr = r;
  a.ph = hold;
  a.pl = loop;
  e.mvN++;
}
/** A blow as this fighter's weapon makes it. */
const blowOf = (e, m) => (e.kind === 'player' ? elWep(m) : foeMv(e, m.id || 'bl3'));
/** Strike everybody inside a shape. `seen` keeps anybody from being struck twice. Returns how many felt it. */
function artHit(e, m, sh, x, y, seen) {
  sh = sh || m;
  const c = x === undefined ? reachOf(e, sh) : { x, y };
  let n = 0;
  inShape(e, sh, c.x, c.y, e.aim, v => {
    if (seen && seen.has(v)) return;
    if (seen) seen.add(v);
    if (strike(e, v, m, c.x, c.y)) n++;
  });
  if (n && e.kind === 'player') onPlayerHit(m, n);
  if (m.big) breakProps(c.x, c.y, (sh.rg || 30) * 0.8);
  return n;
}
/** Carry somebody `d` units the way they are facing in `s` seconds; fn(u, dt, stopped) runs every step and may end it by returning false. */
function* glide(e, d, s, fn, ease) {
  let u = 0,
    k0 = 0;
  while (u < 1) {
    const dt = yield;
    u = Math.min(1, u + dt / s);
    const k = ease ? ease(u) : u,
      stop = moveIn(R.z, e, Math.cos(e.aim) * d * (k - k0), Math.sin(e.aim) * d * 0.85 * (k - k0), e.z > 6 ? 'swim' : e.mode);
    k0 = k;
    if (fn && fn(u, dt, stop) === false) return false;
  }
  return true;
}
/** Let `s` seconds pass, with something to do in every one of their frames. */
function* passing(s, fn) {
  let u = 0;
  while (u < s) {
    const dt = yield;
    u += dt;
    if (fn && fn(Math.min(1, u / s), dt) === false) return false;
  }
  return true;
}
/** Everybody worth striking within r, nearest first. */
const foesIn = (e, r) => R.ents.filter(v => hostile(e, v) && v.st !== 'held' && v.kind !== 'thing' && dist(e, v) - v.rad < r).sort((a, b) => dist(e, a) - dist(e, b));
/** Wait until the drawn blow really arrives, so that the pause after it shows the blow and not the swing. */
function* land(e) {
  while (e.art && e.art.at < e.art.pw - 0.002) yield;
}
/** Step up to somebody so that the blow lands at arm's length: at most `max` units, in `s` seconds. */
function* stepIn(e, t, gap, max, s) {
  yield* glide(e, t ? clamp(dist(e, t) - gap, 0, max) : max * 0.55, s, null, u => u * (2 - u));
}
/** Whoever has been thrown up goes along at the same height. */
function bring(e, r) {
  for (const v of foesIn(e, r))
    if (v.st === 'air' && v.z > 0) {
      v.vz = e.vz + 14;
      v.z = lerp(v.z, e.z + 3, 0.6);
    }
}
/** Turn toward the best target there is right now. */
const reaim = (e, r, mvv) => (e.kind === 'player' ? aimAssist(e, mvv || In.move(), r) : (e.mTgt && (e.aim = angTo(e, e.mTgt)), e.mTgt));
/** The direction in which a long blow finds the most people. A pushed stick has its say, and a captain counts for two. */
function bestLine(e, m, r) {
  const s = e.kind === 'player' ? In.move() : null,
    sa = s && s.m > 0.3 ? Math.atan2(s.y, s.x) : null;
  let b = null,
    bn = 0;
  for (const v of foesIn(e, r)) {
    const a = angTo(e, v);
    if (sa !== null && Math.abs(angDiff(sa, a)) > 1) continue;
    let n = 1 - dist(e, v) * 0.002;
    inShape(e, m, e.x, e.y, a, w => (n += w.kind === 'boss' ? 2 : 1));
    if (n > bn) {
      bn = n;
      b = v;
      e.aim = a;
    }
  }
  if (b) {
    e.f = Math.cos(e.aim) >= -0.01 ? 1 : -1;
    if (e.kind === 'player') R.tgt = b;
  }
  return b;
}
/** Pressed again: the player wants the next part now. */
const pressed = () => ['light', 'heavy', 's1', 's2', 's3'].some(b => In.peek(b, 160));

/** Use one of the four. Returns 1 if it began, 0 if the press should wait a moment, -1 if nothing will come of it. */
function castArt(p, i, mvv) {
  const k = artKey(p),
    m = ARTS[k][i],
    M = G.mast[k] | 0,
    cd = p.cd[k + i] || 0;
  if (M < ART_LV[i]) {
    toast(`${m.nm} comes at ${STYLE[k].n.toLowerCase()} mastery ${ART_LV[i]}`, '', 'artlv');
    return -1;
  }
  if (i === 3 && (p.ult || 0) < 100) {
    toast('Not ready: land more hits', '', 'ultno');
    return -1;
  }
  if (i === 2 && p.plate && p.plate.early && kn(p, k + '.c2')) {
    // called in before its time
    if (p.plate.st > 0 || p.z > 0) return -1;
    if (p.plate.t < 0.3) return 0;
    startMove(p, MV.skTug);
    useNote(TREES[k].c2[0], m.c);
    return 1;
  }
  if (p.z > 0 && !m.air) return 0;
  if (cd > 0) return cd < 0.3 ? 0 : -1;
  DEEDS.used('arts', k + i);
  if (i === 3) {
    p.ult = 0;
    artUlt(p, m, mvv);
    return 1;
  }
  const t = aimAssist(p, mvv, (m.far || 140) * SKILL.reach(p, k, i));
  p.cd[k + i] = m.cd * (fed('toll') ? 0.9 : 1);
  useXp(k, 0.8);
  useNote(m.nm, m.c);
  beginArt(p, m, t);
  quest('art', { k, i });
  return 1;
}
/** What the four power buttons hold at the moment. Always the same four objects, filled in again. */
const POW = [0, 1, 2, 3].map(i => ({ i, nm: '', ic: 'circle', c: '#fff', lv: 0, open: false, left: 0, full: 1 }));
function powers() {
  const p = R.p || { cd: {} },
    w = artsOn(),
    k = w ? artKey(p) : G.shard,
    D = w ? ARTS[k] : SHARDS[k],
    lv = w ? G.mast[k] | 0 : (G.shards[k] || 0).lv | 0;
  for (const q of POW) {
    const i = q.i,
      m = w ? D[i] : D.m[i] || D.u;
    q.nm = m.nm;
    q.ic = w ? m.ic : i > 2 ? 'peal' : powerIcon(m);
    q.c = w ? m.c : EL[m.el || D.el].c;
    q.lv = w ? ART_LV[i] : [1, 2, 4, 3][i];
    q.open = lv >= q.lv;
    q.left = i > 2 ? 100 - (p.ult || 0) : p.cd[w ? k + i : 's' + (i + 1)] || 0;
    q.full = i > 2 ? 100 : m.cd;
  }
  return POW;
}
/** An ultimate: one breath of stillness, its name, and then the thing itself. */
function artUlt(p, m, mvv) {
  const t = aimAssist(p, mvv, m.far || 200),
    k = artKey(p);
  runCine(function* () {
    UI.bars(true);
    R.focus = p;
    R.zoomT = 1.8;
    p.st = 'idle';
    p.vx = p.vy = 0;
    p.pose = m.pose || 'ready';
    p.at = 0;
    p.mvN++;
    UI.card({ a: m.nm, b: `${STYLE[k].n}: ${curWep().n}`, fin: 1 });
    Snd.play('bell');
    Snd.play('charged');
    burst(p.x, p.y, 14, [m.c, '#fff'], 34, 150, { g: -40, gl: 1 });
    R.impact = 0.08;
    yield 0.72;
    p.pose = null;
    flash(0.5, m.c);
    shake(7);
    UI.card(null);
    p.inv = 0.6;
    useXp(k, 2);
    beginArt(p, m, t);
    quest('art', { k, i: 3 });
  });
}
/** What an ultimate asks of the world: nobody else moves or gets in the way, and the light goes down. */
function ultOn(e, a, c, dark = 0.5) {
  a.thru = 1;
  a.arm = 1;
  e.inv = 9;
  R.calm = R.hush > 0 && !R.calm ? 0 : 1;
  R.hush = 9;
  R.dusk = { t: 0, d: 14, c, a: dark };
}
/** And how it gives everything back, however it ended. */
function ultOver(e) {
  e.inv = Math.min(e.inv, 0.45);
  e.z = Math.max(0, e.z);
  R.hush = Math.min(R.hush, 0.3);
  if (R.dusk) R.dusk.d = Math.min(R.dusk.d, R.dusk.t + 0.3);
  R.focus = null;
  if (!R.cine) R.zoomT = 1;
}
const NEXT_UP = ['dodge', 'light', 'heavy', 'jump', 'guard', 's1', 's2', 's3', 'ult'];
/** Once a technique has done its work anything else may follow, and a little later simply walking off. */
function artOut(p, mvv) {
  const a = p.art;
  if (a && (!a.soft || !(NEXT_UP.some(b => In.peek(b, TUNE.buffer)) || (a.soft > 1 && mvv.m > 0.3)))) return;
  if (a) dropArt(p);
  p.st = 'idle';
  p.t = 0;
  if (p.cn) p.chainT = R.t + 0.4;
}

/* ====================================================================================================================
   BLADE: balanced. Something for every side: around, ahead, and for whoever strikes first.
   ==================================================================================================================== */
Object.assign(ANIM, {
  /* wound right round, then up and round twice with the blade held out, and the arm goes up at the top */
  artTide: at4(
    [
      [1, { r: [-0.8, 0, -5.4], t: [28, 4, 76], y: 32, h: [-10, 6], R: [112, -8, 0.96], L: [-20, -20, 0.6], W: [150, 8], a: [-2.6, 2.4, 0, 22], b: [3.4, -2, 0, 0] }],
      [1.5, { r: [0, 0, -1.4], t: [8, 0, 30], y: 10, h: [0, 0], R: [84, 4, 1], L: [-70, 0, 0.8], W: [92, 8], a: [-1, 2, 0, 50], b: [2, -1.8, 1, 20], sp: -70, ex: 1 }],
      [2, { r: [0, 0, 0.6], t: [-6, 6, -24], y: -8, h: [0, -10], R: [72, 12, 1], L: [-104, 14, 0.94], W: [66, 10], a: [-1.8, 1.2, 1.4, 74], b: [1, -0.8, 5.4, 30], sp: -190, ex: 1 }],
      [2.5, { r: [0, 0, 0.8], t: [-8, 6, -30], y: -8, h: [0, -12], R: [72, 22, 1], L: [-104, 20, 0.94], W: [66, 20], a: [-2.2, 1, 1.4, 78], b: [0.8, -0.6, 6, 40], sp: -370, ex: 1 }],
      [3, { r: [0, 0, 1], t: [-10, 4, -24], h: [0, -16], R: [60, 48, 1], L: [-96, 26, 0.94], W: [44, 56], a: [-2.4, 1, 1.6, 80], b: [0.8, -0.6, 6.4, 50], sp: -560, ex: 1 }],
      [3.4, { r: [0, 0, 1.2], t: [-12, 0, -10], h: [0, -22], R: [12, 82, 1], L: [-90, 10, 0.9], W: [0, 86], a: [-2, 1, 1, 78], b: [1.6, -0.8, 5, 40], sp: -708 }],
      [4, { sp: -720 }],
    ],
    { cyc: 1 },
  ),
  /* out like a fish: stretched, then folded round the blade, over and over */
  artFish: at4(
    [
      [1, { r: [-0.4, 0, -5], t: [36, 0, 30], h: [0, -14], R: [116, 26, 0.86], L: [-26, 0, 0.7], W: [156, 42], a: [-3.8, 1.9, 0, 40], b: [3, -1.8, 0, 0] }],
      [1.6, { r: [0.6, 0, 0.6], t: [-18, 0, 20], h: [0, -8], R: [24, 82, 1], L: [-40, 60, 0.95], W: [176, 60], a: [-6, 1.2, 2, 86], b: [-2.6, -1.2, 0.6, 84], fl: -22, ex: 1 }],
      [2, { r: [0, 0, 0], t: [52, 0, 8], h: [0, 34], R: [6, 34, 1], L: [-36, -6, 0.6], W: [4, 30], a: [3, 1.6, 7, 20], b: [4, -1.6, 7, 20], fl: 96, ex: 1 }],
      [2.5, { r: [0, 0, 0], t: [54, 0, 0], h: [0, 36], R: [4, 34, 1], L: [-36, -6, 0.6], W: [2, 30], a: [3, 1.6, 7.4, 20], b: [4, -1.6, 7.4, 20], fl: 236, ex: 1 }],
      [3, { r: [0, 0, 0], t: [20, 0, 10], h: [0, 10], R: [20, 80, 1], L: [-40, 30, 0.8], W: [170, 66], a: [1.6, 1.6, 4, 20], b: [4.6, -1.6, 4.6, 6], fl: 372, ex: 1 }],
      [4, { fl: 360 }],
    ],
    { cyc: 1 },
  ),
  /* and down with everything */
  artFishL: at4([
    [1, { r: [0, 0, 0.4], t: [-14, 0, 14], h: [0, 6], R: [16, 84, 1], L: [-60, 44, 0.9], W: [172, 58], a: [-1.4, 1.7, 2, 50], b: [5, -1.7, 5, 0], ex: 1 }],
    [2, { r: [4.4, 0, -6], t: [44, -6, -10], y: -14, h: [0, -6], R: [8, -20, 1], L: [-146, 12, 0.94], W: [2, -14], a: [-4.8, 2, 0, 64], b: [8.6, -2, 0, 0], ex: 1 }],
    [3, { r: [4.6, 0, -6.4], t: [46, -6, -22], y: -18, h: [0, -10], R: [-6, -28, 0.98], L: [-150, 4, 0.9], W: [-14, -18], a: [-4.8, 2, 0, 66], b: [8.6, -2, 0, 0] }],
  ]),
  /* side on, low, blade put away, thumb on the guard */
  artStill: { d: 0.3, k: [
    [0, {}],
    [1, { r: [-1.2, 0, -4.4], t: [24, 0, -40], y: -30, h: [34, 2], R: [-46, -48, 0.72], L: [-66, -58, 0.62], W: [-168, -14], a: [4.4, 1.8, 0, 0], b: [-4.4, -2, 0, 20] }, 1],
  ] },
  /* a hair lower, and then it has already happened */
  artDraw: at4([
    [0.8, { r: [-1.4, 0, -5], t: [28, 0, -48], y: -34, h: [40, 2], R: [-52, -46, 0.68], L: [-66, -58, 0.62], W: [-166, -14], a: [4.4, 1.8, 0, 0], b: [-4.4, -2, 0, 24] }],
    [1, { r: [-1.2, 0, -5], t: [28, 0, -46], y: -34, h: [40, 2], R: [-50, -44, 0.7], L: [-66, -58, 0.62], W: [-164, -12], a: [4.4, 1.8, 0, 0], b: [-4.4, -2, 0, 24] }],
    [1.4, { r: [1.6, 0, -4.6], t: [30, 0, -30], y: -20, h: [20, 0], R: [-24, -12, 0.94], L: [-90, -40, 0.7], W: [-60, 4], a: [7, 1.8, 0, 0], b: [-3.4, -2, 0, 40], ex: 1 }],
    [2, { r: [5, 0, -4.8], t: [30, 0, 26], y: 12, h: [-10, -4], R: [40, 8, 1], L: [-150, -10, 0.92], W: [48, 12], a: [10.6, 1.8, 0, 0], b: [-3, -2, 0, 58], ex: 1 }],
    [3, { r: [5.4, 0, -5], t: [32, 0, 56], y: 20, h: [-26, -2], R: [92, 22, 0.98], L: [-154, -14, 0.9], W: [110, 26], a: [10.6, 1.8, 0, 0], b: [-3, -2, 0, 62] }],
  ]),
  /* the blade is turned, wiped on nothing, and slid home: the click is the last thing anybody hears */
  artSheath: { d: 0.9, k: [
    [0, { r: [0, 0, -0.6], t: [2, 0, 26], y: 16, R: [84, 30, 0.94], L: [-70, -56, 0.6], W: [96, 20], a: [2.8, 1.7, 0, 0], b: [-2.8, -1.8, 0, 6] }],
    [0.32, { r: [0, 0, -0.4], t: [2, 0, 6], h: [0, 6], R: [10, 10, 0.8], L: [-70, -56, 0.6], W: [-96, 16], a: [2.4, 1.7, 0, 0], b: [-2.4, -1.8, 0, 6] }],
    [0.58, { r: [0, 0, -0.6], t: [6, 0, -10], h: [10, 14], R: [-12, -22, 0.86], L: [-76, -58, 0.6], W: [-172, -10], a: [2.4, 1.7, 0, 0], b: [-2.4, -1.8, 0, 6] }],
    [0.8, { r: [0, 0, -0.8], t: [8, 0, -18], h: [14, 16], R: [-56, -54, 0.66], L: [-76, -58, 0.6], W: [-168, -16], a: [2.4, 1.7, 0, 0], b: [-2.4, -1.8, 0, 6], ex: 3 }],
    [1, { r: [0, 0, -0.8], t: [8, 0, -18], h: [14, 16], R: [-58, -54, 0.64], L: [-76, -58, 0.6], W: [-168, -16], a: [2.4, 1.7, 0, 0], b: [-2.4, -1.8, 0, 6], ex: 3 }],
  ] },
});
Object.assign(ICONS, {
  atide: ['M3.5 18.5c5 3.4 14.6 2.6 16.4-2.4 1.4-4.2-3.4-6.6-8.2-5.6-4 .8-5 4-2 4.8', '#M14.6 1.2 20 8.8h-3.4c-.4 1.4-1.4 2.4-3 3.2.6-1.2.7-2.2.5-3.2h-3z'],
  afish: ['M2.5 17C4 7.5 13 3.5 18.6 10.4', '#M21.8 16.6l-6.8-3 6-4.6z', 'M2.5 21.4c2-1.6 4-1.6 6 0s4 1.6 6 0 4-1.6 6 0', 'M9.4 11.6l3.4 2.6'],
  astill: ['#M2 9.6 15.4 5.4l1 3.2L3 12.8z', 'M15.2 3.4l2.4 7M17 6.6l5-1.6', 'M2.5 17c2.2-1.6 4.2-1.6 6.3 0s4.2 1.6 6.3 0 4.2-1.6 6.3 0M6 21.4h12'],
  anine: ['#M1.5 8C8.6 7.4 15.6 5.4 22 1c-4.6 6.6-12.6 9-20.5 7z', '#M1.5 15.4c7.1-.6 14.1-2.6 20.5-7-4.6 6.6-12.6 9-20.5 7z', '#M1.5 22.8c7.1-.6 14.1-2.6 20.5-7-4.6 6.6-12.6 9-20.5 7z'],
});
Object.assign(MV, {
  tide1: { an: 'artTide', k: 'circle', d: 0.85, rg: 46, kb: -24, lift: 236, po: 1.5, tall: 80 },
  tide2: { an: 'artTide', k: 'circle', d: 1.4, rg: 54, kb: -30, lift: 200, po: 2.4, big: 1, tall: 90 },
  fish1: { an: 'artFish', k: 'circle', d: 0.65, rg: 34, kb: 30, po: 1, tall: 70 },
  fish2: { an: 'artFishL', k: 'circle', d: 2.3, rg: 40, off: 20, kb: 230, po: 3, big: 1 },
  draw1: { an: 'artDraw', k: 'line', d: 2.5, rg: 116, wd: 34, kb: 210, po: 3, big: 1 },
  draw2: { an: 'artDraw', k: 'circle', d: 3.6, rg: 124, kb: 170, po: 6, big: 1, tall: 90 },
  nine1: { an: 'bl1', k: 'line', ns: 1, d: 0.5, rg: 60, wd: 30, kb: 0, po: 0.6 },
  nine2: { an: 'bl1', k: 'circle', d: 4.2, rg: 200, kb: 250, po: 8, big: 1, tall: 200 },
});
ARTS.blade = [
  { nm: 'Turn of the Tide', art: 'tide', ic: 'atide', air: 1, cd: 5, far: 90, c: '#8fe6ff', d: 'Round and up, and everybody standing near comes with you. Ends in the air: go on from there.' },
  { nm: 'Flying Fish', art: 'fish', ic: 'afish', cd: 6, far: 170, c: '#b9f3e4', d: 'Over their heads in a somersault with the blade out, and down hard on the other side.' },
  { nm: 'Still Water', art: 'still', ic: 'astill', cd: 9, far: 150, c: '#dff3ff', d: 'Sheathe and wait. Whoever strikes first is answered, and so is everybody with them. Otherwise, a long drawing cut.' },
  { nm: 'Nine Tides', art: 'nine', ic: 'anine', far: 200, c: '#8fe6ff', pose: 'artStill', d: 'Nine cuts before the first of them hurts.' },
];
ART.tide = function* (e, m, t, a) {
  const more = kn(e, 'blade.a1'),
    ebb = kn(e, 'blade.a2'),
    B1 = blowOf(e, more ? MV.skTide1 : MV.tide1),
    B2 = blowOf(e, more ? MV.skTide2 : MV.tide2),
    w = ebb ? 0.42 : 0.17;
  play(e, 'artTide', w, 0.34, more ? 0.44 : 0.3, more ? 0.22 : 0.3);
  e.mv = B1;
  if (ebb) {
    // the water goes out first, and takes everybody's feet with it
    drawIn(e, e, 118, 0.42, m.c, 360);
    Snd.play('wade');
    yield w - 0.17;
  }
  yield 0.13;
  Snd.play('water');
  Snd.swing('blade', 1);
  e.vz = more ? 284 : 236;
  e.z = Math.max(e.z, 0.1);
  VFX.dust(e.x, e.y, 9, 100);
  VFX.splash(e.x, e.y, more ? 3 : 2);
  ringFx(e.x, e.y, 56, m.c);
  let q = 0;
  const wet = (u, dt) => {
    // water thrown off the point of the blade, going round and up
    for (let i = 0; i < 2; i++) {
      q += 0.62;
      const x = Math.cos(q) * 34,
        y = Math.sin(q) * 23;
      part(e.x + x, e.y + y, Math.max(1, e.z - 4 + rnd.r(-3, 8)), { k: 1, vx: -y * 3.4, vy: x * 1.6, vz: rnd.r(40, 110), g: 220, c: rnd() < 0.5 ? '#dff8ff' : m.c, l: rnd.r(0.24, 0.5), s: 1.7, gl: 1 });
    }
  };
  yield* land(e);
  for (let i = 0; i < (more ? 3 : 2); i++) {
    artHit(e, B1);
    bring(e, 60);
    Snd.swing('blade', 0);
    VFX.add({ k: 'ring', x: e.x, y: e.y, z: e.z + 6, r: 48, dur: 0.3, c: i ? '#fff' : m.c });
    yield* passing(0.14, wet);
  }
  artHit(e, B2);
  bring(e, 70);
  kick(-Math.PI / 2, 5);
  VFX.add({ k: 'ring', x: e.x, y: e.y, z: e.z + 10, r: 62, dur: 0.34, c: m.c });
  a.soft = 1;
  yield* passing(0.16, wet);
  // still in the air: the string goes on up here
  e.air2 = 0;
};
ART.fish = function* (e, m, t, a) {
  const B1 = blowOf(e, MV.fish1),
    B2 = blowOf(e, MV.fish2),
    twice = kn(e, 'blade.b1');
  for (let hop = 0; hop < 2; hop++) {
    // pressed again in the air or as it lands, it goes once more
    let more = 0;
    const ask = () => {
      if (!a.again || !onceMore(1)) return;
      more = 1;
      a.again = '';
      Snd.play('ting');
      num(e.x, e.y, e.z + 40, 'Again!', m.c);
    };
    play(e, 'artFish', hop ? 0.09 : 0.14, 0.2, 0.4, 0.4);
    yield hop ? 0.06 : 0.1;
    a.again = twice && !hop ? 's2' : '';
    const d = t ? clamp(dist(e, t) + 4, 60, 150) : 120,
      T_ = 0.44;
    a.thru = a.fly = a.gho = 1;
    e.inv = Math.max(e.inv, 0.3);
    e.mv = B1;
    VFX.dust(e.x, e.y, 9, 90);
    Snd.play('jump2');
    Snd.swing('blade', 1);
    let n = 0;
    yield* glide(e, d, T_, (u, dt) => {
      e.z = Math.sin(Math.PI * u) * 50 + 0.1;
      ask();
      if (u > 0.26 + n * 0.3 && n < 2) {
        n++;
        artHit(e, B1);
        Snd.swing('blade', 0);
      }
      if (often(40, dt)) part(e.x + rnd.r(-8, 8), e.y, e.z + rnd.r(4, 26), { vx: rnd.r(-20, 20), vz: rnd.r(-20, 40), g: 160, c: '#dff8ff', l: 0.4, s: 1.5, gl: 1 });
    });
    e.z = e.vz = 0;
    a.fly = 0;
    a.gho = 0;
    play(e, 'artFishL', 0.05, 0.36);
    e.mv = B2;
    yield* land(e);
    const c = reachOf(e, B2);
    artHit(e, B2);
    if (kn(e, 'blade.b2')) {
      groundRing(e, blowOf(e, MV.skSplash), c.x, c.y, 'tide');
      Snd.play('water');
    }
    quake(c.x, c.y, 26, m.c, 6);
    VFX.splash(c.x, c.y, 3);
    kick(Math.PI / 2, 6);
    Snd.play('big');
    Snd.play('splash');
    a.thru = 0;
    yield* passing(0.16, u => (ask(), !(more && u > 0.55)));
    a.again = '';
    if (!more) break;
    // at somebody who has not had any of it yet, if there is anybody
    t = foesIn(e, 170).find(v => v !== t) || foesIn(e, 170)[0] || null;
    if (t) e.aim = angTo(e, t);
    else reaim(e, 170);
    e.f = Math.cos(e.aim) >= -0.01 ? 1 : -1;
  }
  a.soft = 1;
  yield 0.1;
  a.soft = 2;
  yield 0.12;
};
ART.still = function* (e, m, t, a) {
  const deep = kn(e, 'blade.c1'),
    both = kn(e, 'blade.c2'),
    B1 = blowOf(e, MV.draw1),
    B2 = blowOf(e, deep ? MV.skDraw2 : MV.draw2);
  let hit = null;
  play(e, 'artStill', 0.14);
  Snd.play('sheath');
  e.vx = e.vy = 0;
  a.on = (by, v, mv, dir) => {
    hit = hit || { by, dir };
    return false;
  };
  for (let i = 0; i < 5; i++) part(e.x + rnd.r(-22, 22), e.y + rnd.r(-14, 14), 1, { vz: 16, c: m.c, l: 0.8, s: 1.2, gl: 1 });
  // the ground goes quiet round your feet while you wait
  let q = 0;
  yield* passing(deep ? 1.7 : 0.85, (u, dt) => {
    if ((q -= dt) <= 0) {
      q = 0.24;
      VFX.add({ k: 'ring', x: e.x, y: e.y, r: deep ? 58 : 38, dur: 0.5, c: m.c });
    }
    e.hotT = R.t;
    return !(hit || (u > (deep ? 0.09 : 0.18) && pressed()));
  });
  for (const b of ['light', 'heavy', 's1', 's2', 's3']) In.eat(b);
  a.on = null;
  if (hit) {
    // whoever that was, they were always going to
    e.inv = Math.max(e.inv, 0.7);
    if (hit.by && hit.by.x !== undefined) e.aim = angTo(e, hit.by);
    e.f = Math.cos(e.aim) >= 0 ? 1 : -1;
    play(e, 'artDraw', 0.07, 0.5);
    e.mv = B2;
    R.moveNote = null;
    num(e.x, e.y, 42, 'Answered', m.c, 1);
    Snd.play('parry');
    slowmo(0.18, 0.5);
    flash(0.3, '#dff3ff');
    yield 0.06;
    slash(e, Object.assign({}, B2, { rg: deep ? 132 : 92 }), e.aim);
    Snd.swing('blade', 1);
    for (const v of foesIn(e, B2.rg)) VFX.add({ k: 'cut', x: v.x, y: v.y + 1, z: v.z + 14, a: rnd.r(-0.5, 0.5), r: 74, w: 4, dur: 0.34, c: m.c });
    R.impact = Math.max(R.impact, 0.08);
    yield 0.05;
    artHit(e, B2);
    kick(e.aim, 9);
    shake(8);
    gainBreath(12);
    quest('parry');
  } else {
    reaim(e, 150);
    for (let i = 0; i < (both ? 2 : 1); i++) {
      if (i) {
        // and back again before anybody has turned round
        yield 0.16;
        e.aim += Math.PI;
        e.f = Math.cos(e.aim) >= -0.01 ? 1 : -1;
      }
      play(e, 'artDraw', i ? 0.08 : 0.1, 0.42);
      e.mv = B1;
      yield* land(e);
      Snd.swing('blade', 1);
      Snd.play('dash');
      e.vx = Math.cos(e.aim) * 330;
      e.vy = Math.sin(e.aim) * 280;
      VFX.add({ k: 'cut', x: e.x + Math.cos(e.aim) * 64, y: e.y + Math.sin(e.aim) * 52, z: 13, a: e.aim, r: 72, w: 5, dur: 0.24, c: m.c });
      VFX.add({ k: 'lines', x: e.x + Math.cos(e.aim) * 40, y: e.y + Math.sin(e.aim) * 30, z: 13, a: e.aim, id: e.mvN, dur: 0.24, c: '#fff' });
      artHit(e, B1);
      kick(e.aim, 6);
    }
  }
  yield 0.2;
  a.soft = 1;
  yield 0.1;
  a.soft = 2;
  yield 0.14;
};
ART.nine = function* (e, m, t, a) {
  const B1 = blowOf(e, MV.nine1),
    B2 = blowOf(e, MV.nine2),
    x0 = e.x,
    y0 = e.y,
    aim = e.aim,
    L = foesIn(e, 200).slice(0, 9),
    cuts = [];
  ultOn(e, a, '#0a2036', 0.52);
  a.gho = 1;
  R.focus = { x: x0, y: y0, art: 1 };
  try {
    for (let i = 0; i < 9; i++) {
      const v = L.length ? L[i % L.length] : null,
        q = i * 2.4 + 0.4,
        c = v || { x: x0 + Math.cos(q) * 54, y: y0 + Math.sin(q) * 36, z: 0 },
        s = freeSpot(R.z, c.x - Math.cos(q) * 27, c.y - Math.sin(q) * 17);
      VFX.add({ k: 'lines', x: e.x, y: e.y, z: 13, a: Math.atan2(s.y - e.y, s.x - e.x), id: i, dur: 0.16, c: m.c });
      e.x = s.x;
      e.y = s.y;
      e.aim = Math.atan2(c.y - e.y, c.x - e.x);
      e.f = Math.cos(e.aim) >= 0 ? 1 : -1;
      play(e, ['bl1', 'bl2', 'bld', 'blr', 'bl3'][i % 5], 0.045, 0.1);
      e.mv = B1;
      const cut = { k: 'cut', x: c.x, y: c.y + 1, z: (c.z || 0) + 14, a: q + 0.7, r: 78, w: 3.4, dur: 0.2, c: m.c };
      VFX.add(cut);
      cuts.push(cut);
      Snd.swing('blade', i % 3 === 2);
      Snd.hit('cut', 0, i);
      if (v && !v.dead && strike(e, v, B1) && e.kind === 'player') onPlayerHit(B1, 1);
      shake(2);
      yield Math.max(0.055, 0.12 - i * 0.008);
    }
    // back where it began, with a back turned on all of it
    e.x = x0;
    e.y = y0;
    e.aim = aim + Math.PI;
    e.f = Math.cos(e.aim) >= 0 ? 1 : -1;
    a.gho = 0;
    e.mv = null;
    play(e, 'artSheath', 0.8);
    R.zoomT = 1.35;
    yield 0.62;
    Snd.play('sheath');
    yield 0.06;
    R.zoomT = 1;
    for (const c of cuts) VFX.add(Object.assign({}, c, { t: 0, r: 104, w: 6, dur: 0.4 }));
    R.impact = 0.12;
    R.dusk.d = R.dusk.t + 0.3;
    flash(0.7, '#dff3ff');
    shake(12);
    Snd.play('big');
    Snd.play('water');
    artHit(e, B2, null, x0, y0);
    VFX.splash(x0, y0, 3);
    for (let i = 1; i < 4; i++) ringFx(x0, y0, i * 62, m.c);
    if (kn(e, 'blade.u')) {
      const at = { team: e.team, kind: e.kind, x: x0, y: y0, rad: 0 };
      for (const v of foesIn(at, 260)) v.kind === 'boss' ? addPoise(v, v.poMax * 0.6, e) : addFx(v, 'stun', 2.6, e);
      const v = foesIn(at, 320).sort((p, q) => q.max - p.max)[0];
      if (v) R.focus = { x: (x0 + v.x) / 2, y: (y0 + v.y) / 2, art: 1 };
      yield 0.46;
      if (v && !v.dead && !v.gone) {
        // nobody has drawn anything
        const B3 = blowOf(e, MV.skTenth);
        num(v.x, v.y, v.z + 58, 'Ten.', '#fff', 1);
        for (const q of [0.5, -0.5]) VFX.add({ k: 'cut', x: v.x, y: v.y + 1, z: v.z + 15, a: q, r: 190, w: 8, dur: 0.42, c: m.c });
        VFX.add({ k: 'cut', x: v.x, y: v.y + 2, z: v.z + 15, a: Math.PI / 2 - 0.12, r: 120, w: 5, dur: 0.46, c: '#fff' });
        Snd.swing('blade', 1);
        Snd.play('big');
        R.impact = 0.1;
        shake(9);
        if (strike(e, v, B3, v.x - Math.cos(aim) * 20, v.y)) onPlayerHit(B3, 1);
        VFX.splash(v.x, v.y, 3);
      }
    }
    a.soft = 1;
    yield 0.3;
    a.soft = 2;
    yield 0.2;
  } finally {
    ultOver(e);
  }
};
