/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake moves: how the captain gets about. Walking, sprinting, squaring up to a foe, braking, sliding,
   dodging in every direction, jumping twice, landing, swimming and diving. What the body looks like while
   doing it is in motion.js and anims.js; what it does to anybody else is in combat.js. */
'use strict';
/** Every number that decides how moving feels. Speeds are world units a second (a person is 34 tall), times are seconds. */
const MOVE = {
  back: 0.82, // walking backward from a foe, against walking toward one
  side: 0.95,
  square: 108, // how close a foe must be before you square up to it, and how far before you stop
  unsquare: 156,
  turnBack: 0.3, // walk away for this long and you turn your back and run
  skid: 0.24,
  skidK: 9,
  pivot: 0.16,
  slideV: 236,
  slideT: 0.52,
  slideStam: 14,
  slideCd: 0.5,
  downhill: { v: 1.17, t: 1.42 }, // the same for somebody who has learned to use a slope that is not there
  jump2: 192,
  roll: { t: 0.34, v: 262, stam: 21 },
  spring: { t: 0.34, v: 238, stam: 18 },
  step: { t: 0.27, v: 250, stam: 16 },
  hard: -262, // speed of a fall that puts you on one knee, or into a roll if you keep moving
  firm: -214,
  tumbleV: 168,
  diveK: 1.3,
  diveStam: 9,
  fidget: 6,
};

/** Who the captain is squared up to. Near a foe that means it, feet circle and eyes stay on them; walking away for a moment turns the back. */
function squareUp(p, dt, mvv, near, nd) {
  const ok = v => v && !v.dead && !v.gone && v.st !== 'held' && !v.peace && (v.alert || v.kind === 'boss') && v.kind !== 'thing';
  let t = p.lock;
  if (!ok(t) || dist(p, t) > MOVE.unsquare || p.z > 40) t = null;
  if (R.tgt && R.tgt !== t && ok(R.tgt) && dist(p, R.tgt) < MOVE.square) t = R.tgt;
  else if (!t && ok(near) && nd < MOVE.square) t = near;
  if (t && mvv.m > 0.35 && Math.abs(angDiff(angTo(p, t), Math.atan2(mvv.y, mvv.x))) > 2) p.flee = (p.flee || 0) + dt;
  else p.flee = Math.max(0, (p.flee || 0) - dt * (mvv.m > 0.35 ? 4 : 1.4));
  p.flee = Math.min(p.flee, MOVE.turnBack + 0.3);
  p.lock = t;
  p.square = !!t && p.flee < MOVE.turnBack && !(p.run > 0.45); // whoever arrives at a run keeps running until they strike or stop
  if (!t) p.flee = 0;
  else p.hotT = R.t; // steel out
}

/* ---------- dodging ---------- */
/** Out of the way: a roll the way the stick points, a side step round a foe you are squared up to, or a spring back from it. */
function startDodge(p, mvv) {
  const st = mvv.m > 0.2,
    t = p.square ? p.lock : null,
    b = t || (st ? null : nearestFoe(p, 150)),
    a = st ? Math.atan2(mvv.y, mvv.x) : b ? angTo(b, p) : p.aim + Math.PI,
    off = st && t ? Math.abs(angDiff(angTo(p, t), a)) : st ? 0 : Math.PI,
    way = off > 2.3 ? 1 : off > 0.8 ? 2 : 0, // 0 roll, 1 spring back, 2 step aside
    M = way === 1 ? MOVE.spring : way === 2 ? MOVE.step : MOVE.roll;
  p.st = 'dodge';
  p.t = 0;
  p.mv = null;
  p.pd = 0;
  p.dgX = p.x;
  p.dgY = p.y;
  p.hold = 0;
  p.hld = 0;
  p.slip = way;
  p.dgT = M.t;
  if (way && b) {
    p.aim = angTo(p, b);
    p.f = b.x > p.x ? 1 : -1;
  } else if (!way) {
    p.aim = a;
    p.f = Math.cos(a) >= -0.01 ? 1 : -1;
  }
  const v = M.v * (p.z > 0 ? 1.15 : 1) * (p.form === 'heron' ? 1.2 : 1);
  p.vx = Math.cos(a) * v;
  p.vy = Math.sin(a) * v * 0.85;
  p.mx = p.my = 0;
  p.skT = p.pvT = 0;
  p.dashT = R.t + p.dgT + 0.14;
  p.hotT = R.t;
  spend(p, M.stam * (kn(p, 'body.r') ? 2 / 3 : 1));
  R.habit.dodge++;
  Snd.play('dodge');
  VFX.dust(p.x, p.y, way === 2 ? 3 : 5, 46);
  if (gift('mirror'))
    R.haz.push({ k: 'blast', own: p, m: { k: 'rain', d: 0.8, kb: 80, el: 'glass' }, x: p.x, y: p.y, t: 0, dur: 0.9, delay: 0.6, rad: 30, el: EL.glass });
}

/* ---------- sliding ---------- */
MV.trip = { an: 'slide', el: 'fist', k: 'circle', w: 0, r: 0, d: 0.7, rg: 15, kb: 60, lift: 190, po: 1.2 };
/** Out of a sprint and onto the ground, feet first: under shots, and through anyone's ankles. */
function startSlide(p, mvv) {
  const a = mvv.m > 0.2 ? Math.atan2(mvv.y, mvv.x) : p.aim;
  p.st = 'slide';
  p.t = 0;
  p.mv = null;
  p.hits = new Set();
  p.aim = a;
  p.f = Math.cos(a) >= -0.01 ? 1 : -1;
  const far = kn(p, 'body.c1'),
    v = MOVE.slideV * (far ? MOVE.downhill.v : 1);
  p.slT = MOVE.slideT * (far ? MOVE.downhill.t : 1);
  p.vx = Math.cos(a) * v;
  p.vy = Math.sin(a) * v * 0.85;
  p.mx = p.my = 0;
  p.run = 0;
  p.skT = p.pvT = 0;
  p.slCd = R.t + p.slT + MOVE.slideCd;
  spend(p, MOVE.slideStam * (kn(p, 'body.r') ? 2 / 3 : 1));
  Snd.play('slide');
  VFX.dust(p.x, p.y, far ? 12 : 7, far ? 90 : 60);
  quest('move', { k: 'slide' });
}
/** One moment of a slide. Returns true while it lasts. */
function updSlide(p, dt, mvv) {
  const v = hypot(p.vx, p.vy),
    M = kn(p, 'body.c1') ? MV.skTrip : MV.trip;
  if (mvv.m > 0.3) {
    // a little steering, no more
    const a = Math.atan2(p.vy, p.vx),
      q = clamp(angDiff(a, Math.atan2(mvv.y, mvv.x)), -1.6 * dt, 1.6 * dt),
      c = Math.cos(q),
      s = Math.sin(q),
      x = p.vx;
    p.vx = x * c - p.vy * s;
    p.vy = x * s + p.vy * c;
    p.aim = Math.atan2(p.vy, p.vx);
  }
  if (often(30, dt)) VFX.slip(p, v);
  if (v > 110) {
    let n = 0;
    const x = p.x + Math.cos(p.aim) * 7,
      y = p.y + Math.sin(p.aim) * 6;
    inShape(p, M, x, y, 0, q => {
      if (p.hits.has(q)) return;
      p.hits.add(q);
      if (strike(p, q, M)) n++;
    });
    breakProps(x, y, 8);
    if (n) onPlayerHit(M, n);
  }
  if (p.t < p.slT && v > 60) return true;
  p.st = 'idle';
  p.t = 0;
  // up on the feet again without losing the way on
  if (mvv.m > 0.3) {
    p.mx = p.vx;
    p.my = p.vy / 0.85;
    p.run = 0.4;
  }
  p.vx = p.vy = 0;
  return false;
}

/* ---------- jumping and landing ---------- */
const jumpsOf = () => 2 + (gift('heron') ? 1 : 0) + (STYLE[artKey(R.p)].hop ? 1 : 0);
/** Off the ground, or a second time off nothing at all. */
function leap(p, mvv, roll, slide) {
  const air = p.z > 0,
    v = hypot(p.mx || 0, p.my || 0) + (slide ? 100 : 0);
  p.jumps = air ? Math.max(1, p.jumps | 0) + 1 : 1;
  p.air2 = 0;
  p.skT = p.pvT = 0;
  if (air) {
    p.vz = MOVE.jump2;
    // over the shoulder the way you are going; straight up is a turn on the spot
    const t = p.square && p.lock,
      a = mvv.m > 0.3 ? Math.atan2(mvv.y, mvv.x) : null,
      q = a === null ? 1.5 : t ? Math.abs(angDiff(angTo(p, t), a)) : 0;
    p.flip = q > 2.2 ? 'flipb' : q > 0.9 ? 'twirl' : 'flip';
    p.flipT = R.t;
    if (a !== null) {
      // and it may change direction
      const s = Math.max(TUNE.walk, v) * mvv.m;
      p.mx = Math.cos(a) * s;
      p.my = Math.sin(a) * s;
    }
    VFX.add({ k: 'ring', x: p.x, y: p.y, z: p.z, r: 20, dur: 0.26, c: '#eafff2' });
    for (let i = 0; i < 6; i++) part(p.x + rnd.r(-7, 7), p.y, p.z + 1, { k: 2, vx: rnd.r(-40, 40), vy: rnd.r(-20, 20), vz: rnd.r(-60, -20), c: '#eafff2', l: 0.3, s: 2.6, dr: 3 });
    Snd.play('jump2');
  } else {
    p.vz = TUNE.jumpV;
    p.z = 0.1;
    p.flip = null;
    // off whichever foot is on the ground
    p.leg = v > 56 && !(p.square && Math.abs(angDiff(p.aim, Math.atan2(p.my, p.mx))) > 1) ? ((p.an ? p.an.ph : 0) < 0.5 ? 'R' : 'L') : '';
    VFX.dust(p.x, p.y, 4, 36);
    Snd.play('jump');
  }
  p.st = 'idle';
  if (slide) {
    p.vx *= 0.8;
    p.vy *= 0.8;
    p.mx = p.my = 0;
  } else if (roll) {
    // out of a roll the jump keeps its speed
    p.vx *= 0.55;
    p.vy *= 0.55;
  }
}
/** Feet on the ground again. `v` is how fast: a hop is nothing, a long fall puts you on one knee, or into a roll if you keep going. */
function touchDown(p, v) {
  const mvv = In.move(),
    go = mvv.m > 0.3,
    k = v < MOVE.hard ? 2 : v < MOVE.firm ? 1 : 0;
  p.jumps = 0;
  p.flip = null;
  if (typeAt(R.z, p.x, p.y) <= T.SHAL && R.z.kind === 'world') {
    VFX.splash(p.x, p.y, k + 1);
    Snd.play('splash');
    p.lnd = 0;
    return;
  }
  if (v > -110) return;
  Snd.play(k > 1 ? 'landh' : 'land');
  Snd.foot(VFX.under(p.x, p.y), 1.5 + k * 0.5);
  VFX.dust(p.x, p.y, 4 + k * 4, 40 + k * 30);
  if (p.st !== 'idle') return;
  p.t = 0;
  p.lnd = k;
  if (k > 1) {
    kick(Math.PI / 2, go ? 2 : 4);
    if (go) {
      const a = Math.atan2(mvv.y, mvv.x);
      p.st = 'tumble';
      p.aim = p.square ? p.aim : a;
      p.dgT = 0.36;
      p.vx = Math.cos(a) * MOVE.tumbleV;
      p.vy = Math.sin(a) * MOVE.tumbleV * 0.85;
      p.mx = p.my = 0;
      return;
    }
    VFX.add({ k: 'ring', x: p.x, y: p.y, r: 26, dur: 0.3, c: '#f3e3bd' });
    shake(2);
  }
  p.st = 'land';
}
const LAND_T = [0.12, 0.2, 0.42];

/* ---------- walking ---------- */
/** Travel. Speed builds and fades instead of switching, a little on sand and stone, a lot on ice and under water. */
function movePlayer(p, dt, mvv, o) {
  if (p.st === 'atk' && mvv.m > 0.3 && o.since > p.rc * 0.66) {
    p.st = 'idle';
    p.t = 0;
    p.hold = 0;
  }
  // down on one knee after a long fall: a moment before the legs answer
  const knee = p.st === 'land' && p.lnd > 1 && p.t < 0.15,
    can = (p.st === 'idle' || p.st === 'land' || p.st === 'plunge' || p.st === 'guard' || p.st === 'parry') && !knee,
    go = can && mvv.m > 0.12 && !(p.fx.root > 0);
  p.mx = p.mx || 0;
  p.my = p.my || 0;
  if (!can) {
    p.mx = p.my = 0;
    p.run = p.still = 0;
    return;
  }
  if (go && p.st === 'land' && p.t > 0.06) {
    p.st = 'idle';
    p.t = 0;
  }
  const a = go ? Math.atan2(mvv.y, mvv.x) : 0,
    face = p.square && p.st !== 'guard',
    q = face && go ? Math.cos(angDiff(angTo(p, p.lock), a)) : 1,
    v0 = hypot(p.mx, p.my),
    slow = o.foe && !(p.run > 0.45) && !(p.lock && !p.square), // turn your back on them and you may run
    // and so you may straight at them, with the stick all the way over; round them it stays footwork
    at = slow && go && mvv.m > 0.8 && (!p.lock || (Math.abs(angDiff(angTo(p, p.lock), a)) < 0.62 && dist(p, p.lock) > 46));
  p.run = go && (!slow || at) && p.st !== 'guard' && !p.carry ? (p.run || 0) + dt : 0;
  const top = p.run > 0.45,
    sp = go
      ? (slow ? TUNE.engaged * (q < 0 ? lerp(MOVE.side, MOVE.back, -q) : lerp(MOVE.side, 1, q)) : top ? TUNE.sprint : TUNE.walk) *
        (p.st === 'guard' ? 0.45 : 1) *
        (o.deep ? (p.under ? 0.6 * MOVE.diveK : 0.6) : o.water ? 0.85 : o.tile === T.SHAL && p.z <= 0 ? 0.8 : 1) *
        (p.fx.slow > 0 ? 0.6 : 1) *
        (p.form === 'heron' ? 1.35 : 1) *
        (STYLE[artKey(p)].fleet || 1) *
        (fed('tombola') ? 1.07 : 1) *
        (R.set && R.set.slow !== undefined ? R.set.slow : 1) *
        mvv.m
      : 0;
  const slick = (o.tile === T.ICE || (R.set && R.set.ice > 0 && hypot(p.x - R.set.x, (p.y - R.set.y) * 1.2) < R.set.ice)) && p.z <= 0 && !(R.set && R.set.dry && R.set.dry(p)),
    land = p.z <= 0 && !slick && !o.water && !o.deep && p.st === 'idle';
  // from a sprint nobody stops dead: heels in, then still; and a turn right round is made on the braking foot
  if (land && v0 > 112 && !(p.skT > R.t) && !(p.pvT > R.t)) {
    if (!go) {
      p.skT = R.t + MOVE.skid;
      p.skX = p.mx;
      p.skY = p.my;
      Snd.play('skid');
    } else if ((p.mx * mvv.x + p.my * mvv.y) / (v0 * mvv.m) < -0.5) {
      p.pvT = R.t + MOVE.pivot;
      VFX.dust(p.x, p.y, 4, 46);
      Snd.play('skid');
    }
  }
  if (go || !land) p.skT = 0;
  const brake = p.skT > R.t,
    turn = p.pvT > R.t,
    k = slick ? (go ? 2.6 : 1.1) : o.water || o.deep ? (go ? 5 : 3) : p.z > 0 ? (go ? 6 : 1.6) : brake ? MOVE.skidK : turn ? 12 : go ? 17 : 22,
    u = 1 - Math.exp(-k * dt);
  p.mx += (mvv.x / (mvv.m || 1) * sp - p.mx) * u;
  p.my += (mvv.y / (mvv.m || 1) * sp - p.my) * u;
  const v = hypot(p.mx, p.my);
  if (v > 2) moveIn(R.z, p, p.mx * dt, p.my * 0.85 * dt, 'swim');
  else p.mx = p.my = 0;
  if (brake && often(26, dt)) VFX.slip(p, v);
  if (go) {
    p.still = 0;
    if (p.st !== 'guard') {
      p.aim = face ? angTo(p, p.lock) : a;
      const x = face ? p.lock.x - p.x : mvv.x;
      if (Math.abs(x) > (face ? 6 : 0.15)) p.f = x > 0 ? 1 : -1;
    }
    p.mvA = R.t;
    p.mvS = sp;
  } else {
    if (v > 14 && !slick && !brake) p.mvA = R.t; // the last step still gets walked
    fidget(p, dt, o);
  }
}
const FIDGETS = ['stretch', 'crack', 'scuff', 'shade'];
/** Left alone, people stretch, crack their knuckles, kick at the ground and look about. Out of breath, they lean on their knees. */
function fidget(p, dt, o) {
  if (p.st !== 'idle' || p.z > 0 || o.deep || o.water || p.carry || p.lock || R.brawl || p.formT > 0) return void (p.still = 0);
  p.still = (p.still || 0) + dt;
  if (p.stam < 34 && p.still > 0.35) p.act = 'pant';
  else if (p.act === 'pant') p.act = null;
  else if (p.act && FIDGETS.includes(p.act)) {
    if (p.still > p.fdT + ANIM[p.act].d) {
      p.act = null;
      p.still = 0;
    }
  } else if (!p.act && p.still > MOVE.fidget + ((p.fdN | 0) % 4) * 1.7) {
    p.fdN = (p.fdN | 0) + 1;
    p.act = FIDGETS[(p.fdN * 3 + (G.seed & 3)) % 4];
    p.fdT = p.still;
  }
}

/* ---------- under the surface ---------- */
/** Down or up. Below, nothing on the surface can touch you and you move faster, for as long as your breath lasts. */
function dive(p, on) {
  if (!!p.under === !!on) return;
  p.under = on ? 1 : 0;
  p.dvT = R.t;
  VFX.splash(p.x, p.y, on ? 2 : 1);
  Snd.play(on ? 'dive' : 'splash');
  if (on) quest('move', { k: 'dive' });
}
function updDive(p, dt, deep) {
  if (!p.under) return;
  if (!deep || p.stam < 6 || p.dead) return dive(p, 0);
  p.inv = Math.max(p.inv, 0.12);
  p.stam -= MOVE.diveStam * (gift('undertow') ? 0.5 : 1) * (1 - 0.2 * (G.flags.lungs || 0)) * dt;
  if (often(9, dt)) part(p.x + rnd.r(-4, 4), p.y + rnd.r(-2, 2), 1, { vz: 12, g: -10, c: '#d8f6f2', l: 0.5, s: 1.3 });
  if (often(2.2, dt)) VFX.add({ k: 'ring', x: p.x, y: p.y, r: 10, dur: 0.6, c: '#bfe9f5' });
}
