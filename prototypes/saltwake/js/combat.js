/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake combat: one move executor shared by the player, crew, foes and captains. */
'use strict';
let G = null; // saved state
const R = {
  z: null,
  ents: [],
  haz: [],
  parts: [],
  fx: [],
  decals: [],
  nums: [],
  says: [],
  t: 0,
  stop: 0,
  slow: 1,
  slowT: 0,
  shake: 0,
  kx: 0,
  ky: 0,
  punch: 0,
  hurtT: 0,
  flash: 0,
  flashC: '#fff',
  cine: null,
  exec: null,
  boss: null,
  p: null,
  zoom: 1,
  zoomT: 1,
  impact: 0,
  combo: 0,
  comboT: 0,
  set: null,
  habit: { dodge: 0, guard: 0 },
  look: { x: 0, y: 0 }, // where the eyes go from the top of something
  wxAmt: 0,
};
/** Do something after `s` seconds of play. Unlike setTimeout it waits while the game is paused. */
R.timers = [];
const later = (s, f) => R.timers.push({ t: s, f });
function stepTimers(dt) {
  if (!R.timers.length) return;
  const due = [];
  R.timers = R.timers.filter(q => {
    q.t -= dt;
    if (q.t > 0) return true;
    due.push(q);
    return false;
  });
  for (const q of due) q.f();
}
/** True about `r` times a second, whatever the frame rate. */
const often = (r, dt) => rnd() < r * dt;
const rad2 = d => (d * Math.PI) / 180;
const elOf = m => EL[m.el] || EL.steel;

/* ---------- what a blow does to the screen ---------- */
const { part, burst } = VFX;
const ringFx = (x, y, r, c) => VFX.ring(x, y, r, c);
const puff = (x, y, c) => {
  burst(x, y, 12, [c, '#ffffff'], 10, 70, { g: -30, gl: 1 });
  VFX.dust(x, y, 5, 40, '#e8e0f0', 6);
};
const shake = v => {
  R.shake = Math.max(R.shake, v * (G ? G.opt.shake : 1));
};
/** Shove the camera along a blow. */
const kick = (dir, v) => {
  v *= G ? G.opt.shake : 1;
  R.kx = clamp(R.kx + Math.cos(dir) * v, -14, 14);
  R.ky = clamp(R.ky + Math.sin(dir) * v * 0.8, -12, 12);
};
/** A quick zoom in that springs back. */
const punch = v => {
  R.punch = Math.max(R.punch, v * (G ? G.opt.shake : 1));
};
const hitstop = s => {
  R.stop = Math.max(R.stop, s);
};
const slowmo = (f, t) => {
  R.slow = f;
  R.slowT = t;
};
const flash = (a, c = '#fff') => {
  if (G && G.opt.flash === 0) a *= 0.25;
  R.flash = Math.max(R.flash, a);
  R.flashC = c;
};
const num = (x, y, z, s, c, big) => {
  // figures that landed in the same place a moment ago make room by rising
  for (const q of R.nums) if (q.t < 0.55 && Math.abs(q.x - x) < 24 && Math.abs(q.y - q.z - (y - z)) < 26) q.up += big ? 13 : 9;
  const n = { x: x + rnd.r(-4, 4), dx: rnd.r(-7, 7), y, z, s: String(s), c, t: 0, big, up: 0, uq: 0 };
  R.nums.push(n);
  if (R.nums.length > 36) R.nums.shift();
  return n;
};
/** What others land adds up into one small figure on each victim, so your own blows stand out. */
const tally = (v, z, d, c = '#cfd6e0', key = 'tly') => {
  let q = v[key];
  if (q && q.t < 0.6 && R.nums.includes(q)) {
    q.n += d;
    q.t = Math.min(q.t, 0.14);
  } else {
    q = v[key] = num(v.x, v.y, z, 0, c);
    q.n = d;
    q.sm = 1;
  }
  q.c = c;
  q.s = String(Math.round(q.n));
};
/** A flurry adds up in one figure that jumps with every blow of it. */
const total = (v, z, d, crit) => {
  let q = v.sum;
  if (q && q.t < 0.5 && R.nums.includes(q)) {
    q.n += d;
    q.t = 0.03;
    q.x = lerp(q.x, v.x, 0.3);
    q.y = lerp(q.y, v.y, 0.3);
    q.z = z;
  } else {
    q = v.sum = num(v.x, v.y, z, 0, '#fff');
    q.dx = 0;
    q.n = d;
  }
  if (crit) q.c = '#ffe08a';
  q.s = String(Math.round(q.n));
};
/** Speech over a head. */
const say = (e, s, l = 2.4) => {
  R.says = R.says.filter(q => q.e !== e);
  R.says.push({ e, s, t: 0, l: UI.hot > 0 ? Math.min(l, 1.6) : l });
};
/** A crescent in the air, for creatures and for blows wider than any weapon. */
const slash = (e, m, a0) =>
  R.haz.push({ k: 'slash', e, t: 0, dur: 0.2, rg: m.rg, a: m.k === 'circle' ? TAU : rad2(m.a || 60), dir: a0, el: elOf(m), rev: /2$|rise/.test(m.an), x: e.x, y: e.y, z: e.z });

/* ---------- fighters ---------- */
let entSeq = 1;
/** Create any living thing. Humanoids carry `look`, creatures carry `cre`. */
function mkEnt(o) {
  return Object.assign(
    {
      id: entSeq++,
      kind: 'foe',
      team: 'pirate',
      x: 0,
      y: 0,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      f: 1,
      aim: 0,
      st: 'idle',
      t: 0,
      at: rnd() * 2,
      hp: 50,
      max: 50,
      atk: 8,
      lvl: 1,
      spd: 60,
      po: 0,
      poMax: 20,
      fx: {},
      cd: {},
      rad: 8,
      flash: 0,
      inv: 0,
      mode: 'walk',
      hist: 0,
    },
    o,
  );
}
/** While a friendly match or somebody's exercise is going on, only those who are in it count: nobody else joins, and nobody else gets hurt. */
const outOfIt = (a, b) => (R.brawl || R.feat) && a.team !== 'spar' && b.team !== 'spar' && a.kind !== 'thing' && b.kind !== 'thing';
const hostile = (a, b) =>
  a !== b &&
  a.team !== b.team &&
  !a.peace &&
  !b.peace &&
  a.kind !== 'npc' &&
  b.kind !== 'npc' &&
  !b.dead &&
  b.st !== 'broken' &&
  !(a.kind === 'boss' && b.kind === 'foe' && a.fac === b.fac) &&
  !outOfIt(a, b);
/** Spawn a foe type at level. */
function spawnFoe(type, x, y, lvl, o = {}) {
  const F = FOES[type],
    s = freeSpot(R.z, x, y, F.swim ? 'swim' : 'walk'),
    el = o.elite ? 2.4 : 1,
    look =
      F.look &&
      Object.assign(
        OF({
          skin: rnd.pick(['#f0c9a4', '#c98d5e', '#8a5636', '#5a3524', '#e0b088']),
          hairC: rnd.pick(['#1f1a28', '#6b3f2a', '#b5452c', '#c9a45a']),
          hair: rnd.pick(HAIRS),
          topC: rnd.pick(['#8a4b3a', '#4a6b5a', '#5d3b5e', '#7a6a3a']),
          hatC: rnd.pick(['#7a2e3a', '#2a2438', '#2f5f66']),
        }),
        F.look,
      );
  if (look) {
    look.wpn = F.look.w || (F.wpn && WEAPONS[F.wpn].look);
    if (o.elite) look.scale = (look.scale || 1) * 1.2;
  }
  const hp = TUNE.eHp(lvl) * F.hp * el,
    e = mkEnt(
      Object.assign(
        {
          kind: 'foe',
          type,
          n: F.n,
          team: F.fac,
          fac: F.fac,
          x: s.x,
          y: s.y,
          hx: s.x,
          hy: s.y,
          look,
          cre: F.cre,
          sty: F.sty,
          hp,
          max: hp,
          atk: TUNE.eAtk(lvl) * F.dmg * (o.elite ? 1.3 : 1),
          lvl,
          spd: F.spd * rnd.r(0.92, 1.08),
          poMax: 25 * (F.po || 1) * el,
          rng: F.rng,
          guardP: F.guard || 0,
          el: F.el,
          rad: F.rad || 8,
          mode: F.swim ? 'swim' : 'walk',
          think: rnd(),
        },
        o,
      ),
    );
  if (o.elite) e.n = o.name || 'Old ' + F.n;
  R.ents.push(e);
  return e;
}
/** What has passed between you and a captain. Teachers are written down somewhere else: they are nobody's captain. */
const bossRec = id => {
  const B = /^m_/.test(id) ? G.flags.last || (G.flags.last = {}) : G.boss;
  return B[id] || (B[id] = { met: 0, beat: 0, lost: 0, esc: 0, up: 0 });
};
/** Bring a captain into the scene at a level that respects past meetings. */
function spawnBoss(id, x, y, o = {}) {
  if (REBOOK[id]) REBOOK[id]();
  const B = BOSS[id],
    rec = bossRec(id),
    lvl = B.master ? Math.max(B.lvl, G.lvl + 1) : Math.max(B.lvl, B.legend || rec.beat ? Math.min(G.lvl + 2, 40) : 0) + rec.up,
    D = DUEL[id],
    dif = [0.75, 1, 1.35][G.opt.diff],
    hp = TUNE.bHp(lvl) * (B.vit || 1) * (0.7 + dif * 0.3),
    look = Object.assign({}, B.look, D && D.sta ? { sta: D.sta } : STANCE[id] ? { sta: id } : null);
  if (B.mirrorPlayer) Object.assign(look, { hair: G.look.hair, hat: G.look.hat, outfit: G.look.outfit, beard: G.look.beard, build: G.look.build, wpn: shadeWep() });
  if (rec.beat && !B.master) look.scar = 'cross';
  const e = mkEnt(
    Object.assign(
      {
        kind: 'boss',
        bid: id,
        B,
        D,
        cds: new Map(),
        n: B.n,
        team: B.fac || 'boss',
        fac: B.fac || 'boss',
        x,
        y,
        hx: x,
        hy: y,
        look,
        hp,
        max: hp,
        atk: TUNE.bAtk(lvl) * dif * (B.hits || 1),
        lvl,
        spd: B.spd,
        el: B.el,
        poMax: (60 + lvl * 5) * (B.po || 1),
        ph: 0,
        idle: RELAX['idle_' + id] ? 'idle_' + id : B.idle,
        act: D.wait,
        holdW: D.hold,
        rad: 9 * B.look.scale,
        think: 0.6,
        peace: true,
        mash: 0,
      },
      o,
    ),
  );
  R.ents.push(e);
  return e;
}
/* ---------- moves ---------- */
/** Begin a move. Speed scales with haste; captains get readable windups. */
function startMove(e, m, tgt) {
  if (tgt) {
    e.aim = angTo(e, tgt);
    e.tx = tgt.x;
    e.ty = tgt.y;
  }
  e.f = Math.cos(e.aim) >= 0 ? 1 : -1;
  e.mv = m;
  e.mvN = (e.mvN || 0) + 1;
  e.hotT = R.t;
  e.st = 'atk';
  e.t = 0;
  e.fired = 0;
  e.lunged = 0;
  e.swung = 0;
  e.mtN = 0;
  e.chg = 0;
  e.hld = 0;
  e.hits = new Set();
  e.hs = (e.haste || 1) * (e.fx.slow > 0 ? 0.7 : 1) * (e.tired ? 0.8 : 1) * (e.tempo ? 1 + e.tempo * 0.022 : 1);
  e.wd = (m.w + (e.feint || 0)) / e.hs;
  e.rc = m.r / e.hs;
  e.hold = m.mt ? (m.mt[0] * m.mt[1]) / e.hs : 0;
  e.feint = 0;
  e.mTgt = tgt;
  if (m.tele && m.d > 0 && e.kind === 'boss' && m.w >= 0.3) burst(e.x, e.y, 30, elOf(m).c, 4, 40, { g: 0, gl: 1 });
}
/** Everyone an attacker's shape touches. */
function inShape(e, m, x, y, dir, fn) {
  for (const v of R.ents) {
    if (!hostile(e, v)) continue;
    const dx = v.x - x,
      dy = (v.y - y) * 1.25,
      d = hypot(dx, dy) - v.rad;
    if (Math.abs(v.z - e.z) > (m.tall || 46)) continue;
    let ok = false;
    if (m.k === 'line' || m.k === 'beam') {
      const c = Math.cos(dir),
        s = Math.sin(dir),
        u = dx * c + dy * s,
        w = Math.abs(-dx * s + dy * c);
      ok = u > -8 && u < m.rg + v.rad && w < (m.wd || 14) / 2 + v.rad;
    } else if (m.k === 'arc') ok = d < m.rg && (Math.abs(angDiff(dir, Math.atan2(dy, dx))) < rad2(m.a) / 2 || d < 5);
    else ok = d < (m.rad || m.rg);
    if (ok && m.rim > 1 && hypot(dx, dy) < m.rg * 0.45) ok = false; // inside the chain
    if (ok) fn(v);
  }
}
/** Someone who has just sprung clear of the place a blow was aimed at has dodged it as surely as one who rolled through it. */
function nearMiss(e, m, x, y, dir) {
  const p = R.p;
  if (!p || p.st !== 'dodge' || p.pd || p.t >= TUNE.perfectWin || !hostile(e, p)) return;
  const gx = p.x,
    gy = p.y;
  let hit = 0;
  p.x = p.dgX;
  p.y = p.dgY;
  inShape(e, m, x, y, dir, v => {
    if (v === p) hit = 1;
  });
  p.x = gx;
  p.y = gy;
  if (hit) perfect(p);
}
const powOf = (e, m) => e.atk * m.d * (e.might || 1) * (e.kind === 'player' && boon('kettledrum') && wxK() === 'storm' ? 1.1 : 1);
const shot = (e, m, a, o) =>
  R.haz.push(
    Object.assign(
      {
        k: 'shot',
        own: e,
        m,
        x: e.x + Math.cos(a) * 20,
        y: e.y + Math.sin(a) * 15,
        z: 14 * (e.look ? e.look.scale || 1 : 1) + e.z * 0.6,
        vx: Math.cos(a) * m.sp,
        vy: Math.sin(a) * m.sp,
        t: 0,
        dur: m.life || 1.5,
        rad: m.rad,
        dir: a,
        hits: new Set(),
        el: elOf(m),
      },
      o,
    ),
  );
const blast = (e, m, x, y, delay, r) => R.haz.push({ k: 'blast', own: e, m, x, y, t: 0, dur: delay + 0.3, delay, rad: r || m.rad, el: elOf(m) });
function strikeArea(e, m, x, y, r) {
  let n = 0;
  const s = { k: 'circle', rg: r };
  inShape(e, s, x, y, 0, v => {
    if (strike(e, v, m, x, y)) n++;
  });
  nearMiss(e, s, x, y, 0);
  breakProps(x, y, r);
  return n;
}
/** Scenery that shatters under heavy blows. */
function breakProps(x, y, r) {
  propsIn(R.z, x - r - 10, y - r - 10, x + r + 10, y + r + 14, p => {
    if (p.brk && !p.gone && hypot(p.x - x, p.y - y) < r + 8) {
      p.gone = true;
      R.broken = R.broken || [];
      R.broken.push(p);
      burst(p.x, p.y, 14, ['#8a7a6a', '#c9b89a', '#5f5348'], 16, 130);
      VFX.dust(p.x, p.y, 6, 60);
      Snd.play('stone');
      if (p.k !== 'pillar' && rnd() < 0.5) dropLoot(p.x, p.y, 1);
    }
  });
}
/** A heavy landing: cracks, dust, a jolt. */
function quake(x, y, r, c, v = 5) {
  VFX.decal(x, y, r);
  VFX.dust(x, y, 9, 110);
  ringFx(x, y, r * 1.2, c);
  shake(v);
  breakProps(x, y, r * 0.9);
}
/** Where a move's shape sits: at the fighter's feet, or thrown forward. */
const reachOf = (e, m) => (m.off ? { x: e.x + Math.cos(e.aim) * m.off, y: e.y + Math.sin(e.aim) * m.off * 0.8 } : e);
/** Strike everyone inside a melee shape who has not been struck by this swing yet. */
function sweep(e, m) {
  const c = reachOf(e, m);
  let any = 0;
  inShape(e, m, c.x, c.y, e.aim, v => {
    if (e.hits.has(v)) return;
    e.hits.add(v);
    if (strike(e, v, m, c.x, c.y)) any++;
  });
  if (any && e.kind === 'player') onPlayerHit(m, any);
  nearMiss(e, m, c.x, c.y, e.aim);
  return any;
}
const muzzle = (e, m, a) => {
  const s = e.look ? e.look.scale || 1 : 1;
  VFX.add({ k: 'flash', x: e.x + Math.cos(a) * 21 * s, y: e.y + Math.sin(a) * 16 * s, z: 15 * s + e.z, a, r: m.big ? 14 : 9, dur: 0.09, c: '#ffe9a8', c2: '#ff9a3c' });
  for (let i = 0; i < (m.big ? 4 : 2); i++)
    part(e.x + Math.cos(a) * 24 * s, e.y + Math.sin(a) * 18 * s, 15 * s + e.z, { k: 2, vx: Math.cos(a) * rnd.r(20, 70), vy: Math.sin(a) * rnd.r(10, 50), vz: rnd.r(6, 22), c: '#d8d2dc', l: rnd.r(0.3, 0.6), s: rnd.r(3, 5), dr: 4 });
};

/** The first shot out of the smoke, taken with all the time in the world. */
function steadied(e, m) {
  if (e.steadyN > 1) e.steadyN--;
  else e.steady = 0;
  if (e.kind === 'player') R.moveNote = null;
  num(e.x, e.y, 42, 'Steady', '#ffe9c0');
  Snd.play('ting');
  return Object.assign({}, m, { d: m.d * 2, big: 1, kb: (m.kb || 60) * 1.6, rad: (m.rad || 5) * 1.4 });
}
/** The active moment of a move. */
function fireMove(e, m) {
  const E = elOf(m),
    n = m.n || 1,
    first = !m.mt || e.mtN <= 1,
    T_ = e.mTgt && !e.mTgt.dead ? e.mTgt : null;
  if (m.on) m.on(e, m, T_); // whatever else happens when this one lands
  if (m.el === 'shot') Snd.play('gun');
  else if ((m.el && m.el !== 'steel' && m.el !== 'fist' && !E.tint) || (m.big && !e.look)) Snd.play(E.s);
  switch (m.k) {
    case 'arc':
    case 'line':
    case 'circle': {
      const c = reachOf(e, m);
      if (m.mt) e.hits = new Set();
      if (m.k === 'line') {
        if (!m.plain && (!e.look || /^sp|bld/.test(m.an) || m.el !== 'fist'))
          R.haz.push({ k: 'thrust', e, x: e.x, y: e.y, z: e.z, dir: e.aim, rg: m.rg, wd: m.wd * (m.mt ? 0.6 : 1), t: 0, dur: m.mt ? 0.1 : 0.18, el: E });
      } else if (!m.plain && (!e.look || (m.k === 'circle' && m.rg > 62))) slash(e, m, e.aim);
      if (m.quake) quake(c.x, c.y, m.rg, E.c, e.kind === 'foe' ? 3 : 6);
      else if (m.crack) {
        const x = e.x + Math.cos(e.aim) * m.crack,
          y = e.y + Math.sin(e.aim) * m.crack * 0.8;
        VFX.decal(x, y, 22);
        VFX.dust(x, y, 7, 80);
        shake(e.kind === 'foe' ? 1.5 : 3.5);
      }
      if (m.big && e.kind !== 'foe') breakProps(c.x, c.y, m.rg * 0.8);
      sweep(e, m);
      if (hostile(e, R.p) && hypot(R.p.x - c.x, R.p.y - c.y) < m.rg + 34) perfect(R.p);
      if (m.heal) heal(e, e.max * m.heal);
      if (m.rg > 120) {
        flash(0.6, E.c);
        ringFx(e.x, e.y, m.rg, E.c);
        shake(9);
        R.impact = Math.max(R.impact, 0.08);
      }
      break;
    }
    case 'through': {
      // gone from one side, there on the other; the cut opens a moment later
      const x0 = e.x,
        y0 = e.y,
        L = T_ && dist(e, T_) < m.rg ? clamp(dist(e, T_) + 36, 50, m.rg) : m.rg * 0.75,
        cut = [];
      for (let i = 0; i < 10; i++) if (moveIn(R.z, e, (Math.cos(e.aim) * L) / 10, (Math.sin(e.aim) * L * 0.9) / 10, e.mode)) break;
      const far = hypot(e.x - x0, e.y - y0);
      inShape(e, { k: 'line', rg: far + 16, wd: m.wd }, x0, y0, e.aim, v => cut.push(v));
      e.inv = Math.max(e.inv, 0.26);
      VFX.add({ k: 'lines', x: e.x, y: e.y, z: 13, a: e.aim, id: e.mvN, dur: 0.26, c: E.c });
      VFX.add({ k: 'cut', x: (x0 + e.x) / 2, y: (y0 + e.y) / 2, z: 13, a: Math.atan2(e.y - y0, e.x - x0), r: far * 0.72 + 10, w: 3.4, dur: 0.24, c: E.c });
      VFX.dust(x0, y0, 6, 50);
      kick(e.aim, 4);
      Snd.play('dash');
      if (cut.length)
        later(0.11, () => {
          let any = 0;
          for (const v of cut) if (strike(e, v, m, x0, y0)) any++;
          if (any && e.kind === 'player') onPlayerHit(m, any);
        });
      break;
    }
    case 'plunge':
      break;
    case 'proj':
      if (e.steady > R.t && m.el === 'shot') m = steadied(e, m);
      if (m.el === 'shot') muzzle(e, m, e.aim);
      for (let v = 0; v < (m.vol || 1); v++)
        for (let i = 0; i < n; i++) {
          const sp = rad2(m.spread || 0),
            a = e.aim + (n > 1 ? (m.spread >= 360 ? (i / n) * TAU + v * 0.2 : (i / (n - 1) - 0.5) * sp) : 0) + (m.wob ? rad2(rnd.r(-m.wob, m.wob)) : 0);
          shot(e, m, a, { t: -v * 0.22 });
        }
      break;
    case 'rain':
      for (let i = 0; i < n; i++) {
        const c = T_ || { x: e.x + Math.cos(e.aim) * 80, y: e.y + Math.sin(e.aim) * 60 },
          a = rnd() * TAU,
          d = i === 0 ? 0 : Math.sqrt(rnd()) * m.area;
        blast(e, m, c.x + Math.cos(a) * d, c.y + Math.sin(a) * d * 0.8, (m.delay || 0.55) + i * 0.07);
      }
      break;
    case 'ring':
      if (m.quake) quake(e.x, e.y, 34, E.c);
      for (let i = 0; i < n; i++)
        R.haz.push({ k: 'ring', own: e, m, x: e.x, y: e.y, t: -i * (m.gap || 0.4), r: 10, dur: m.rg / m.sp, el: E, hits: new Set(), quake: m.quake });
      break;
    case 'zone': {
      const o = m.off === undefined ? 60 : m.off,
        c = m.at && T_ ? T_ : { x: e.x + Math.cos(e.aim) * o, y: e.y + Math.sin(e.aim) * o * 0.8 };
      R.haz.push({ k: 'zone', own: e, m, x: c.x, y: c.y, t: 0, dur: m.dur, rad: m.rg, el: E, tick: 0.35, arm: e.kind === 'player' ? 0 : 0.5 });
      break;
    }
    case 'beam':
      R.haz.push({ k: 'beam', own: e, m, t: 0, dur: m.dur, el: E, dir: e.aim, tick: 0, sw: (m.sweep || 0) * (rnd() < 0.5 ? 1 : -1) });
      e.hold = m.dur;
      break;
    case 'leap': {
      const c = T_ && hypot(T_.x - e.x, T_.y - e.y) < m.rg ? T_ : { x: e.x + Math.cos(e.aim) * m.rg * 0.6, y: e.y + Math.sin(e.aim) * m.rg * 0.5 },
        s = freeSpot(R.z, c.x, c.y);
      e.st = 'leaping';
      e.t = 0;
      e.lp = { x0: e.x, y0: e.y, x1: s.x, y1: s.y, d: (m.ld || 0.62) / (e.kind === 'boss' ? e.pspd || 1 : 1), h: m.hi || 74 };
      e.inv = Math.max(e.inv, 0.3);
      VFX.dust(e.x, e.y, 8, 90);
      Snd.play('jump');
      break;
    }
    case 'charge':
      e.st = 'charging';
      e.t = 0;
      e.hits = new Set();
      if (m.ifr) e.inv = m.dur;
      VFX.dust(e.x, e.y, 6, 70);
      Snd.play('dash');
      break;
    case 'blink': {
      const c = T_ && hypot(T_.x - e.x, T_.y - e.y) < m.rg ? T_ : null;
      puff(e.x, e.y, E.c);
      let s;
      if (m.away) {
        const a = rnd() * TAU;
        s = freeSpot(R.z, e.hx + Math.cos(a) * 90, e.hy + Math.sin(a) * 70);
      } else if (c) {
        const a = angTo(e, c);
        s = freeSpot(R.z, c.x + Math.cos(a) * 22, c.y + Math.sin(a) * 16);
      } else s = freeSpot(R.z, e.x + Math.cos(e.aim) * 80, e.y + Math.sin(e.aim) * 60);
      e.x = s.x;
      e.y = s.y;
      puff(e.x, e.y, E.c);
      if (c) {
        e.aim = angTo(e, c);
        e.f = Math.cos(e.aim) >= 0 ? 1 : -1;
      }
      if (m.d) {
        if (e.kind === 'boss') e.after = { m: Object.assign({}, m, { k: 'arc', rg: 46, a: 200 }), t: 0.24 };
        else {
          const mm = Object.assign({}, m, { k: 'circle', rg: 40 });
          slash(e, mm, e.aim);
          e.hits = new Set();
          sweep(e, mm);
        }
      }
      break;
    }
    case 'clone':
      for (let i = 0; i < n; i++) {
        const s = freeSpot(R.z, e.x + rnd.r(-70, 70), e.y + rnd.r(-50, 50));
        puff(s.x, s.y, E.c);
        R.ents.push(
          mkEnt({
            kind: 'foe',
            type: 'cutter',
            clone: 1,
            n: 'Reflection',
            team: e.team,
            fac: e.fac,
            x: s.x,
            y: s.y,
            hx: s.x,
            hy: s.y,
            look: Object.assign({}, e.look, { scale: Math.min(1.15, e.look.scale || 1) }),
            sty: STYLE[KIN[e.bid]] ? KIN[e.bid] : 'blade',
            hp: e.max * 0.035,
            max: e.max * 0.035,
            atk: e.atk * 0.6,
            lvl: e.lvl,
            spd: 70,
            poMax: 8,
            el: e.el,
            think: 0.5,
            life: 14,
            noxp: 1,
          }),
        );
      }
      break;
    case 'summon': {
      const c = R.ents.filter(q => q.minion === e.id && !q.dead).length;
      for (let i = 0; i < Math.min(n, (m.cap || 4) - c); i++) {
        const a = rnd() * TAU,
          q = spawnFoe(m.foe, e.x + Math.cos(a) * 60, e.y + Math.sin(a) * 45, Math.max(1, e.lvl - 4));
        q.minion = e.id;
        q.team = e.team;
        q.fac = e.fac;
        q.alert = 1;
        q.noxp = 1;
        puff(q.x, q.y, E.c);
      }
      break;
    }
    case 'pull':
      R.haz.push({ k: 'pull', own: e, m, x: e.x, y: e.y, t: 0, dur: 0.3, el: E });
      inShape(e, { k: 'circle', rg: m.rg }, e.x, e.y, 0, v => {
        if (e.kind === 'boss' && Math.abs(angDiff(e.aim, angTo(e, v))) > 0.5) return;
        if (strike(e, v, Object.assign({}, m, { kb: 0 }))) {
          const a = angTo(v, e),
            d = Math.max(0, dist(v, e) - 26);
          v.vx = Math.cos(a) * d * 6.2;
          v.vy = Math.sin(a) * d * 6.2;
        }
      });
      break;
    case 'wall': {
      const c = Math.cos(e.aim),
        s = Math.sin(e.aim);
      for (let i = 0; i < n; i++) {
        const gap = rnd.i(-3, 3);
        for (let j = -5; j <= 5; j++) {
          if (e.kind !== 'player' && Math.abs(j - gap) <= 1) continue;
          R.haz.push({
            k: 'shot',
            wave: 1,
            own: e,
            m: Object.assign({}, m, { rad: 11, pierce: 1 }),
            x: e.x - s * j * 24 - c * 30,
            y: e.y + c * j * 24 - s * 30,
            z: 6,
            vx: c * m.sp,
            vy: s * m.sp,
            t: -i * 0.75,
            dur: m.rg / m.sp,
            rad: 11,
            dir: e.aim,
            hits: new Set(),
            el: E,
            shp: m.shp || 'wave',
          });
        }
      }
      break;
    }
    case 'wave':
      for (let i = 0; i < n; i++) {
        const a = e.aim + (n > 1 ? (i / (n - 1) - 0.5) * 1.5 : 0);
        shot(e, Object.assign({}, m, { pierce: 1 }), a, { shp: m.wave || 'wave', z: m.wave ? 12 : 5, dur: m.rg / m.sp });
      }
      break;
    case 'crawl':
      for (let q = 0; q < (m.fan || 1); q++) {
        const a = e.aim + ((m.fan || 1) > 1 ? (q - (m.fan - 1) / 2) * Math.min(0.55, TAU / m.fan) : 0);
        for (let i = 1; i <= n; i++)
          blast(e, m, e.x + Math.cos(a) * i * m.gap, e.y + Math.sin(a) * i * m.gap * 0.85, (e.kind === 'player' ? 0.04 : 0.25) + i * 0.07);
      }
      break;
    case 'grid': {
      const c = T_ || e,
        go = v => {
          for (let i = 0; i < n; i++) {
            const o = (i - (n - 1) / 2) * 42 + rnd.r(-6, 6);
            R.haz.push({
              k: 'bar',
              own: e,
              m,
              x: c.x + (v ? o : 0),
              y: c.y + (v ? 0 : o * 0.85),
              v,
              t: -(v && m.both ? 0.6 : 0),
              delay: 0.8,
              dur: 1.05,
              wd: m.wd,
              el: E,
              hits: new Set(),
            });
          }
        };
      go(true);
      if (m.both) go(false);
      break;
    }
    case 'chain': {
      let from = e,
        seen = new Set(),
        any = 0;
      for (let i = 0; i < n; i++) {
        let b = null,
          bd = i ? 90 : m.rg;
        for (const v of R.ents) {
          if (!hostile(e, v) || seen.has(v)) continue;
          const d = dist(from, v);
          if (d < bd) {
            bd = d;
            b = v;
          }
        }
        if (!b) break;
        seen.add(b);
        R.haz.push({ k: 'bolt', x: from.x, y: from.y - 14, x1: b.x, y1: b.y - 14, t: 0, dur: 0.22, el: E });
        if (strike(e, b, m)) any++;
        from = b;
      }
      if (any && e.kind === 'player') onPlayerHit(m, any);
      break;
    }
    case 'orbit':
      for (let i = 0; i < n; i++)
        R.haz.push({ k: 'orbit', own: e, m, a: (i / n) * TAU, t: 0, dur: m.dur, rg: m.rg, x: e.x, y: e.y, el: E, tick: {} });
      break;
    case 'buff':
      if (m.heal) heal(e, e.max * m.heal);
      e.buff = { armor: m.armor || 0, t: m.dur || 0 };
      if (m.haste) {
        e.haste = (e.haste0 || 1) + m.haste;
        e.hasteT = m.dur;
      }
      if (m.might) {
        e.might = 1 + m.might;
        e.mightT = m.dur;
      }
      ringFx(e.x, e.y, 34, E.c);
      burst(e.x, e.y, 10, [E.c, E.c2], 20, 60, { g: -80, gl: 1 });
      break;
    case 'ally':
      for (let i = 0; i < n; i++) {
        const s = freeSpot(R.z, e.x + rnd.r(-40, 40), e.y + rnd.r(-30, 30));
        puff(s.x, s.y, E.c);
        R.ents.push(
          mkEnt({
            kind: 'ally',
            team: e.team,
            n: m.nm,
            x: s.x,
            y: s.y,
            look: m.self
              ? Object.assign({}, G.look, { wpn: curWep().look })
              : m.kind === 'ink'
                ? OF({
                    skin: '#2a2148',
                    hairC: '#17121f',
                    topC: '#2a2148',
                    pants: '#17121f',
                    boots: '#17121f',
                    glowEye: '#fff',
                    wpn: { k: 'blade', c: '#8f87b8' },
                  })
                : null,
            cre: m.self || m.kind ? null : 'wisp',
            sty: m.self ? G.wk() : 'blade',
            rng: m.self || m.kind ? 0 : 110,
            el: m.el,
            hp: e.max * 0.3,
            max: e.max * 0.3,
            atk: e.atk * 0.55,
            lvl: e.lvl,
            spd: 95,
            life: m.dur,
            think: 0.2,
          }),
        );
      }
      break;
    case 'mend': {
      const v = hurtFriend(e);
      ringFx(e.x, e.y, 30, E.c);
      if (v) {
        R.haz.push({ k: 'bolt', x: e.x, y: e.y - 18, x1: v.x, y1: v.y - 14, t: 0, dur: 0.3, el: E });
        heal(v, v.max * 0.3);
        ringFx(v.x, v.y, 24, '#9df5a5');
        Snd.play('light');
      }
      break;
    }
    case 'form':
      setForm(e, m.form, m.dur);
      break;
    case 'do': // something only this fighter does
      m.fn(e, m, T_ || R.p);
      break;
    case 'timestop':
      R.hush = m.dur;
      flash(0.6, '#6d52b8');
      ringFx(e.x, e.y, 260, E.c);
      break;
  }
  if (!first) return;
  if (m.recoil) {
    e.vx -= Math.cos(e.aim) * m.recoil;
    e.vy -= Math.sin(e.aim) * m.recoil;
  }
  if (m.self) e.vz = m.self;
  if (m.hover) e.vz = Math.max(e.vz, 60);
}
function heal(e, v) {
  v = Math.round(Math.min(v, e.max - e.hp));
  if (v > 0) {
    e.hp += v;
    num(e.x, e.y, 34, '+' + v, '#9df5a5');
    burst(e.x, e.y, 6, ['#9df5a5', '#e4ffd8'], 6, 30, { g: -60, gl: 1, l: 0.6 });
  }
}

/* ---------- the hit itself ---------- */
/** Use up stamina. Running dry leaves you winded until some of it is back. */
function spend(p, v) {
  p.stam = Math.max(0, (p.stam === undefined ? 100 : p.stam) - v);
  p.stamT = TUNE.stamWait;
  if (p.stam <= 0 && !p.tired) {
    p.tired = 1;
    Snd.play('tired');
  }
}
/** Reward a dodge begun at the last instant. */
function perfect(v) {
  if (v.st !== 'dodge' || v.t >= TUNE.perfectWin || v.pd) return;
  v.pd = 1;
  G.st.perfect++;
  gainBreath(20);
  v.stam = Math.min(100, (v.stam || 0) + TUNE.stamDodge);
  v.counter = 1.1;
  slowmo(0.25, gift('hush') ? 1.1 : 0.55);
  punch(0.05);
  num(v.x, v.y, 40, 'Perfect!', '#c9f3ff', 1);
  Snd.play('hush');
  VFX.add({ k: 'pop', x: v.x, y: v.y, z: 13, r: 46, dur: 0.34, c: '#c9f3ff' });
  burst(v.x, v.y, 14, '#c9f3ff', 14, 90, { g: 0, gl: 1 });
  useXp('breath', 3);
  if (kn(v, 'body.a1')) clearHead(v);
  if (kn(v, 'body.a2')) leaveShape(v);
}
/** Only a blow from the body can be turned aside. Blasts, waves of force and burning ground have to be dodged. */
const canParry = m => /^(arc|line|circle|charge|pull|blink|through|plunge)$/.test(m.k) && !m.nopar;
/** What the weapons of the styles learned on the way feel like: cut, blunt or pierce (js/styles.js fills it). */
const HIT_KIND = {};
function hitKind(a, m, isShot) {
  if (m.hk) return m.hk;
  if (isShot) return m.shp === 'spear' ? 'pierce' : m.el === 'shot' ? 'shot' : 'blunt';
  if (a.cre) return a.cre === 'golem' || a.cre === 'jelly' ? 'blunt' : 'cut';
  if (/^fi|^hvd/.test(m.an || '')) return 'blunt';
  const w = a.look && a.look.wpn,
    k = w ? w.k : 'fists';
  if (k === 'heavy') return w.hammer ? 'blunt' : 'cut';
  if (k === 'spear') return m.k === 'line' ? 'pierce' : 'cut';
  return HIT_KIND[k] || (k === 'fists' || k === 'none' || k === 'staff' ? 'blunt' : 'cut');
}
/** A blow meets a guard: turned aside if the timing is right, held at a cost if not. */
function guarded(a, v, m, dir, isShot) {
  const pl = v.kind === 'player',
    can = isShot || canParry(m),
    wall = (pl && !v.form && !v.plate && STYLE[G.wk()].wall) || 0,
    timed = pl && v.st === 'guard' && v.t < TUNE.parryWin * (1 + wall * 0.7) * (v.hangT > R.t ? 2 : 1);
  if (v.autoParry && m.big && a.kind === 'player' && !isShot) {
    // waiting to turn a light blow aside is exactly the wrong way to meet a heavy one
    v.autoParry = 0;
    v.hp = Math.max(1, v.hp - powOf(a, m) * 0.6);
    num(v.x, v.y, 44, 'Caught them waiting!', '#ffe08a', 1);
    Snd.play('big');
    Snd.hit('blunt', 1, 0);
    VFX.hit(v, dir, m, elOf(m), 'blunt', 1);
    shake(6);
    kick(dir, 7);
    hitstop(0.12);
    setStagger(v, 1.5);
    return true;
  }
  if (can && (timed || v.autoParry)) {
    hitstop(0.13);
    shake(4);
    punch(0.07);
    kick(dir + Math.PI, 3);
    flash(0.16);
    Snd.play('parry');
    VFX.parry(v, dir);
    v.st = 'parry';
    v.t = 0;
    v.jar = 0;
    if (pl) {
      G.st.parry++;
      gainBreath(24);
      v.stam = Math.min(100, (v.stam || 0) + 25);
      v.tired = 0;
      num(v.x, v.y, 40, 'Parry!', '#ffe08a', 1);
      v.counter = 1;
      v.inv = Math.max(v.inv, 0.3);
      useXp('breath', 3);
      quest('parry');
      if (kn(v, 'body.b2')) v.hangT = R.t + HANG;
      if (kn(v, 'body.b1')) soon(v, 0.02, () => handsOff(v));
    }
    if (!isShot) {
      if (v.kind === 'boss') v.riposte = 1;
      if (a.kind === 'boss') {
        a.str = null;
        addPoise(a, a.poMax * 0.34, v);
        if (a.st !== 'stagger') {
          a.st = 'hurt';
          a.hurtN = 1;
          a.hurtT = 0.62;
          a.t = 0;
          a.mv = null;
          a.hold = 0;
          a.after = null;
        }
        a.vx = -Math.cos(dir) * 120;
        a.vy = -Math.sin(dir) * 90;
        if (a.D && a.D.parried) a.D.parried(a, v);
      } else if (a.kind !== 'player') {
        addPoise(a, 999, v);
        a.vx = -Math.cos(dir) * 150;
        a.vy = -Math.sin(dir) * 110;
      } else {
        // your own blow turned aside
        a.st = 'hurt';
        a.hurtT = 0.4;
        a.t = 0;
        a.mv = null;
      }
    }
    return isShot ? 'reflect' : false;
  }
  if (timed && !can) toast('Red warnings cannot be turned aside. Dodge or jump those.', '', 'nopar');
  const dm = powOf(a, m) * (pl ? 0.16 : 0.22) * (1 - wall) * (pl && toll('thunderhead') ? 1.2 : 1);
  v.hp = Math.max(1, v.hp - dm);
  v.blk = 0.2;
  v.hotT = R.t;
  v.vx += Math.cos(dir) * m.kb * 0.5;
  v.vy += Math.sin(dir) * m.kb * 0.5;
  Snd.play(m.big ? 'clang' : 'block');
  VFX.block(v, dir, m.big);
  let broke;
  if (pl) {
    spend(v, m.d * TUNE.stamBlock * (1 - wall) * (toll('undertow') && typeAt(R.z, v.x, v.y) > T.SHAL ? 1.35 : 1));
    broke = v.stam <= 0 || !!m.gb;
    if (m.gb) toast('A broken shield over their head: no guard will hold that one. Dodge it, or guard at the very last moment.', '', 'gbreak');
    kick(dir, m.big ? 4 : 2);
  } else {
    v.gd = (v.gd === undefined ? 100 : v.gd) - (m.d * (m.big ? 46 : 14)) / (v.kind === 'boss' ? 1.5 : 1);
    // a fully charged blow goes through any guard but a captain's, and some techniques go through those too
    broke = v.gd <= 0 || !!m.gb || (m.chd > 0 && (v.kind !== 'boss' || m.chd > 1)) || (a.buff && a.buff.iron && kn(a, 'breath.b2'));
    if (v.kind === 'boss' && !isShot) v.blkN = (v.blkN || 0) + (m.d < 0.6 ? 0.4 : 1);
    // steel on steel throws a light blow back
    if (a.kind === 'player' && !m.big && !isShot) {
      a.vx -= Math.cos(dir) * 90;
      a.vy -= Math.sin(dir) * 70;
    }
  }
  if (broke) {
    v.gd = 60;
    setStagger(v, pl ? 0.9 : 1.7);
    if (pl || (a && a.kind === 'player')) num(v.x, v.y, 38, 'Guard broken', pl ? '#ff9d9d' : '#ffe08a');
    Snd.play('big');
    shake(5);
    hitstop(0.09);
  } else hitstop(m.big ? 0.06 : 0.03);
  return false;
}
/** Too big or too proud to be thrown about by ordinary blows. */
const bulky = v => v.kind === 'boss' || v.kind === 'rival' || !!v.elite || v.poMax >= 70;
/** A captain who will finish this blow whatever happens to them: some techniques, and heavy blows once they are second nature. */
const sturdy = v => v.st === 'form' || (v.buff && v.buff.iron) || (v.art && v.art.arm > 0) || (v.st === 'atk' && v.mv && v.mv.big && (gift('quarry') || (G.mast[artKey(v)] | 0) >= 10));
/** Resolve one blow: dodge, parry, guard, then damage. Returns true if it connected. */
/**
 * Two quick blades and something flying: a light blow that is on its way when it arrives knocks it out of the air.
 * Right on time and it goes back where it came from. Heavy things have to be met right on time or not at all.
 */
function swatted(v, m, dir) {
  const clean = Math.abs(v.wd - v.t) < 0.055;
  if (m.big && !clean) return;
  hitstop(clean ? 0.07 : 0.03);
  kick(dir + Math.PI, 2);
  shake(clean ? 2 : 1);
  Snd.play('ting');
  Snd.noise(0.04, 5200, 0.4, 0.8, 'highpass', 3000);
  VFX.parry(v, dir, clean ? 0.75 : 0.5);
  v.inv = Math.max(v.inv, 0.08);
  gainBreath(clean ? 10 : 4);
  G.st.swat = (G.st.swat || 0) + 1;
  if (clean) {
    num(v.x, v.y, 42, 'Sent back!', '#ffe08a');
    slowmo(0.5, 0.12);
    useXp(G.wk(), 1.5);
  }
  return clean ? 'reflect' : 'drop';
}
function strike(a, v, m, sx, sy, isShot) {
  if (v.dead || v.inv > 0 || R.cine || v.st === 'held') return false;
  if (v.kind === 'thing') return hitThing(a, v, m, sx, sy);
  const pl = v.kind === 'player',
    mine = a.kind === 'player',
    dir = sx === undefined || hypot(v.x - sx, v.y - sy) < 3 ? angTo(a, v) : Math.atan2(v.y - sy, v.x - sx),
    E = elOf(m),
    small = !m.big && m.d < 0.6;
  if (v.st === 'dodge' && v.t < TUNE.dodgeInv) {
    if (pl) perfect(v);
    return false;
  }
  if (v.st === 'slide' && isShot) return false; // it went over your head
  if (v.buff && v.buff.iron && isShot) {
    if (pl) ironRing(v);
    return 'reflect';
  }
  if (v.art && v.art.on) {
    // in the middle of a technique that has an answer to this
    const r = v.art.on(a, v, m, dir, isShot);
    if (r !== undefined) return r;
  }
  if (isShot && pl && !v.form && STYLE[G.wk()].swat && v.st === 'atk' && v.mv && !v.mv.big && v.t < v.wd + 0.1 && Math.abs(angDiff(v.aim, dir + Math.PI)) < 1.6) {
    const r = swatted(v, m, dir);
    if (r) return r;
  }
  if (m.take) return m.take(a, v, m, dir); // not a blow: a hand, and it has got hold of you
  if (v.D && v.D.ward) {
    // behind something bigger than a guard: it is for them to say what comes of it
    const r = v.D.ward(a, v, m, dir, isShot);
    if (r !== undefined) return r;
  }
  if (v.st === 'guard' && Math.abs(angDiff(v.aim, dir + Math.PI)) < (pl ? 1.9 : 1.25)) return guarded(a, v, m, dir, isShot);
  // `cov`: gathering for this one is done behind the shield
  if (v.st === 'atk' && v.mv && v.mv.cov && !v.fired && !v.plate && (isShot || canParry(m)) && Math.abs(angDiff(v.aim, dir + Math.PI)) < 1.3) return guarded(a, v, m, dir, isShot);
  if (pl && spared(a, v, m, dir)) return isShot ? 'drop' : false;
  let d = powOf(a, m) * rnd.r(0.93, 1.07);
  const crit = rnd() < (a.crit || 0.06),
    W = mine ? curWep() : null;
  if (crit) d *= 1.6;
  if (v.st === 'stagger') d *= TUNE.staggerMul;
  if (mine) d *= 1 + Math.min(0.25, R.combo * 0.008);
  if (v.fx.chill > 0 && mine && gift('frostwork')) d *= 1.2;
  if (v.buff && v.buff.armor) {
    d *= 1 - v.buff.armor;
    if (pl && v.buff.iron) ironRing(v);
  }
  if (v.art && v.art.arm) d *= 1 - v.art.arm;
  if (v.D && v.D.shell) d *= v.D.shell(v, dir, m, a);
  if (v.fx.mark > 0) d *= 1.2;
  if (W) {
    if (W.sp === 'giant' && (v.kind === 'boss' || v.cre)) d *= 1.3;
    if (W.sp === 'hollow') d *= 1 + (1 - a.hp / a.max) * 0.6;
  }
  let tip = 0;
  if (m.rim) {
    // a weight on a long line: whoever stands near the hand hardly feels it, and the far end takes the roof off
    const q = clamp((hypot(v.x - a.x, (v.y - a.y) * 1.25) - v.rad - m.rg * 0.42) / (m.rg * 0.34), 0, 1);
    d *= 0.62 + 0.83 * q;
    tip = q >= 1 && mine;
  }
  if (pl) {
    d *= [0.6, 1, 1.4][G.opt.diff];
    if (fed('cinderquay')) d *= 0.92;
    if (gift('thornwright')) addFx(a, 'bleed', 3, v);
    if (toll('thornwright') && m.el === 'kiln') d *= 1.5;
    // no single blow takes you from strong to gone
    if (v.hp > v.max * 0.5 && d >= v.hp) d = v.hp - 1;
  }
  v.hp -= d;
  if (mine) {
    R.vic = v;
    DEEDS.hit(v, d, m);
    if (a.shadow && !m.echo && m.d) echoHit(a, v, m);
    if (R.still > 0 && !m.echo && kn(a, 'breath.a2')) owe(v, d);
    if (m.pw) branded(a, v, m);
    else if (m.big && v.fx.brand > 0) setOff(a, v);
  }
  const kind = hitKind(a, m, isShot),
    seen = mine || pl || a.team === 'player' || v.team === 'player';
  v.flash = 0.07;
  v.jolt = m.big ? 0.2 : 0.1;
  v.jar = m.big ? 1.3 : small ? 0.5 : 0.85;
  v.jarS = rnd() < 0.5 ? -1 : 1;
  if (pl) {
    R.untouched = false;
    v.tempo = 0;
    G.st.taken += d;
    R.hurtT = Math.min(0.4, 0.2 + (d / v.max) * 1.2);
    v.hotT = R.t;
    Snd.play('hurt');
    if (d > v.max * 0.14) flash(0.14, '#a02c3c');
  }
  if (seen) {
    Snd.hit(kind, m.big, mine ? R.combo : 0);
    VFX.hit(v, dir, m, E, kind, m.big);
  }
  const top = v.z + 30 * (v.look ? v.look.scale || 1 : 1);
  if (mine && !m.big && (m.ns || m.mt)) total(v, top, d, crit);
  else if (pl || mine) num(v.x, v.y, top, Math.round(d), pl ? '#ff9d9d' : crit ? '#ffe08a' : tip ? '#ffc25a' : '#fff', crit || m.big);
  else tally(v, top, d);
  if (mine || pl) {
    if (!m.ns) hitstop(m.big ? 0.1 : small ? 0.022 : 0.045); // ns: too many too quickly to stop for each
    shake(m.big ? 5 : small ? 0.8 : 1.6);
    kick(dir, m.big ? 7 : small ? 1.2 : 2.6);
    if (m.big) punch(mine ? 0.05 : 0.035);
    if (tip) {
      Snd.play('ting');
      VFX.add({ k: 'star', x: v.x, y: v.y, z: v.z + 13, a: dir, r: 15, n: 4, dur: 0.16, c: '#ffe9c0', c2: '#e9a13a' });
    }
    if (mine && (m.huge || m.chd > 1)) {
      // the kind of blow people tell others about
      R.impact = Math.max(R.impact, 0.07);
      R.impA = [a, v];
      hitstop(0.14);
      punch(0.09);
      slowmo(0.35, 0.28);
    }
  }
  const heavy = v.kind === 'boss' ? 0.05 : bulky(v) && !v.soft ? 0.4 : 1,
    // a blow that holds on to somebody does not push them (the captain always gets a chance to be carried clear)
    kb = (m.kb === 0 && !pl ? 0 : m.kb || 60) * heavy * (pl && toll('heron') ? 1.4 : 1);
  v.vx += Math.cos(dir) * kb;
  v.vy += Math.sin(dir) * kb * 0.8;
  if (E.burn) addFx(v, 'burn', 3, a);
  if (E.bleed) addFx(v, 'bleed', 3, a);
  if (E.slow) {
    addFx(v, 'slow', 2.4);
    addFx(v, 'chill', 3);
  }
  if (m.stun && v.kind !== 'boss') addFx(v, 'stun', m.stun);
  else if (m.stun) addPoise(v, v.poMax * 0.3, a);
  if (m.root) addFx(v, 'root', 0.6);
  if (m.got) m.got(a, v);
  if (v.hp <= 0) {
    die(v, a, m, dir);
    return true;
  }
  if (pl) {
    if (!sturdy(v)) {
      if (v.art) dropArt(v);
      if (m.lift || (m.d >= 1.6 && m.big)) {
        v.st = 'knock';
        v.vz = 140;
        v.inv = 0.95;
        v.vx += Math.cos(dir) * 60;
        v.vy += Math.sin(dir) * 40;
      } else {
        v.st = 'hurt';
        v.hurtT = 0.26;
        v.hurtN = (v.hurtN || 0) + 1;
        v.inv = 0.35;
      }
      v.blinkT = R.t + v.inv;
      v.t = 0;
      v.mv = null;
      v.splat = 0;
    }
    return true;
  }
  v.alert = 1;
  v.lastHit = R.t;
  if (a.team === 'player' && a.kind !== 'nature' && v.kind === 'foe' && (!v.tgt || mine)) v.tgt = a;
  // big fighters shrug off light blows, and brutes stay their course once a heavy swing has begun
  const firm = !v.soft && (bulky(v) || (v.poMax >= 45 && v.st === 'atk' && v.mv && v.mv.big && !v.fired && !m.big));
  if (!firm && v.st !== 'knock') {
    if (mine && a.z > 6 && v.z > 2 && a.st === 'atk' && !m.big) {
      // both of them off the ground: whoever is being struck is kept level with the one striking
      v.vz = clamp((a.z + 5 - v.z) * 5 + Math.max(a.vz, 44), -40, 180);
      v.st = 'air';
    } else if (m.lift) {
      v.vz = m.lift;
      v.st = 'air';
    } else if (m.big) {
      v.st = 'knock';
      v.vz = 130;
      v.splat = 0;
    } else if (v.z > 2) {
      v.vz = Math.max(v.vz, 105);
      v.st = 'air';
    } else {
      v.st = 'hurt';
      v.hurtT = 0.4;
      v.hurtN = (v.hurtN || 0) + 1;
    }
    v.t = 0;
    v.mv = null;
    v.hold = 0;
  }
  if (v.kind === 'boss') {
    v.mash = (v.mash || 0) + (small ? 0.4 : 1);
    v.lastHit = R.t;
    // some things cannot be done while being beaten
    if (v.st === 'atk' && v.mv && v.mv.frag && (!v.fired || v.mv.mt) && (v.fragN = (v.fragN || 0) + (m.big ? 2 : small ? 0.4 : 1)) >= v.mv.frag) {
      v.fragN = 0;
      num(v.x, v.y, 60, 'Interrupted!', '#ffe08a', 1);
      Snd.play('clang');
      setStagger(v, 2);
      return true;
    }
  }
  addPoise(v, (m.po || 0.8) * 8 * m.d * (W && W.sp === 'guardbreak' ? 2 : 1), a);
  return true;
}
/** Lamps, mirrors, crates: things in the arena that answer to being struck. */
function hitThing(a, v, m, sx, sy) {
  if (v.ours !== undefined && (a.team === 'player') !== !!v.ours) return false;
  if (v.hitT > R.t) return false;
  v.hitT = R.t + 0.12;
  const dir = sx === undefined || hypot(v.x - sx, v.y - sy) < 3 ? angTo(a, v) : Math.atan2(v.y - sy, v.x - sx);
  v.jolt = 0.12;
  v.flash = 0.07;
  VFX.hit(v, dir, m, elOf(m), v.mat || 'blunt', 0);
  Snd.hit(v.mat || 'blunt', 0, 0);
  if (a.kind === 'player') {
    hitstop(0.04);
    kick(dir, 2);
  }
  v.hp -= m.big ? 2 : m.d < 0.6 ? 0.4 : 1;
  if (v.hit) v.hit(v, a, m, dir);
  return true;
}
/** Give a lasting effect; `by` is whoever caused it, so the right side is credited if it kills. */
const addFx = (e, k, t, by) => {
  if (e.kind === 'boss' && (k === 'stun' || k === 'root')) return;
  e.fx[k] = Math.max(e.fx[k] || 0, t);
  if (by) (e.fxBy = e.fxBy || {})[k] = by;
};
/** Something that hurts without being anybody: lava, deep water, fire. */
const nature = (v, n) => ({ team: 'nature', kind: 'nature', x: v.x, y: v.y + 1, n, st: 'x', fx: {} });
function setStagger(v, t) {
  // somebody who is already beaten stays beaten: an arena trap must not put them back on their feet
  if (v.felled || v.dead) return;
  v.st = 'stagger';
  v.t = 0;
  v.stT = t;
  v.mv = null;
  v.hold = 0;
  v.after = null;
  if (v.kind === 'boss') bossReel(v);
}
function addPoise(v, p, a) {
  if (v.st === 'stagger' || v.st === 'broken' || v.dead || v.st === 'held') return;
  v.po += p;
  // half way to breaking, even a captain gives: whatever they were about to do is lost
  if (v.kind === 'boss' && !v.flin && !v.firm && v.po >= v.poMax * 0.5 && v.po < v.poMax) {
    v.flin = 1;
    if (v.st === 'idle' || v.st === 'guard' || (v.st === 'atk' && !v.fired && !v.mv.hard)) {
      v.st = 'hurt';
      v.hurtN = (v.hurtN || 0) + 1;
      v.hurtT = 0.42;
      v.t = 0;
      v.mv = null;
      v.hold = 0;
      v.str = null;
      v.autoParry = 0;
      bark(v, 'hurt', 0.6);
    }
  } else if (v.po < v.poMax * 0.2) v.flin = 0;
  if (v.po >= v.poMax && v.kind !== 'player') {
    v.po = 0;
    if (v.z > 4 || v.st === 'knock' || v.st === 'air') {
      // knocked flat and out of balance: they get up dizzy, if they were already hurting
      if (v.hp < v.max * 0.55) v.dizzy = 1.5;
      return;
    }
    setStagger(v, v.kind === 'boss' ? TUNE.staggerT + 0.4 : 1.8);
    if (v.kind === 'boss') {
      // they learn: each time it takes a little more to put them off balance
      v.poMax = Math.min(v.poMax * 1.14, (v.po0 || (v.po0 = v.poMax)) * 2);
      num(v.x, v.y, 60, 'Staggered!', '#ffe08a', 1);
      Snd.play('big');
      Snd.play('clang');
      shake(6);
      punch(0.08);
      hitstop(0.16);
      R.impact = Math.max(R.impact, 0.07);
      R.impA = [a && a.look ? a : R.p, v];
    }
  }
}

function die(v, a, m, dir) {
  if (v.kind === 'boss') {
    bossDown(v, a);
    return;
  }
  if (v.onDown) {
    v.hp = 1;
    const f = v.onDown;
    v.onDown = null;
    f(v, a);
    return;
  }
  if (v.kind === 'player' && notToday(v)) return;
  const big = m && m.big,
    d = dir === undefined ? angTo(a, v) : dir;
  // the drowned get up once more, unless they are put down hard
  if (v.type === 'drowned' && !v.risen && !big && v.st !== 'held') {
    v.risen = 1;
    v.hp = v.max * 0.35;
    v.st = 'knock';
    v.t = 0;
    v.vz = 110;
    v.mv = null;
    v.spd *= 1.35;
    burst(v.x, v.y, 8, ['#b6fff0', '#7fa8a0'], 12, 90, { gl: 1 });
    later(1.1, () => !v.dead && !v.gone && num(v.x, v.y, 40, 'Again...', '#b6fff0'));
    return;
  }
  v.dead = true;
  v.st = 'dead';
  v.t = 0;
  v.vz = big ? 190 : 130;
  v.hp = 0;
  v.vx += Math.cos(d) * (big ? 200 : 100);
  v.vy += Math.sin(d) * (big ? 140 : 70);
  if (v.cre || v.clone) burst(v.x, v.y, 14, v.clone ? ['#ffe9f7', '#f08fb8'] : ['#fff', '#8fe3c0', '#f2c14e'], 20, 130, { gl: 1 });
  if (v.kind === 'player') {
    playerDown(a);
    return;
  }
  if (v.kind === 'crew') {
    v.down = 12;
    v.dead = false;
    v.st = 'down';
    say(v, rnd.pick(['I am fine. I am LYING.', 'Give me a moment...', 'Ow. Ow. Ow.']));
    return;
  }
  if (v.type === 'puppet' && !v.sparring) blast(v, { k: 'rain', d: 1.1, kb: 150, el: 'light' }, v.x, v.y, 0.85, 34);
  if (v.camp !== undefined && a.team === 'player') R.campKills = (R.campKills || 0) + 1;
  if (a.kind === 'player' && v.kind === 'foe') {
    // the last one standing falls slowly
    const more = (R.boss && !R.boss.dead) || R.ents.some(q => q.kind === 'foe' && !q.dead && !q.peace && q.alert && q !== v && dist(q, R.p) < 280);
    hitstop(more ? 0.08 : 0.14);
    punch(more ? 0.03 : 0.09);
    if (!more && !v.clone) slowmo(0.28, 0.5);
    Snd.play('ko');
  }
  if (a.team === 'player' && !v.noxp) onKill(v, m);
}
/** Bodies ease apart so nobody stands inside anybody. Heavier ones give less ground. */
const LOOSE = new Set(['leaping', 'charging', 'dodge', 'slide', 'tumble', 'climb', 'perch', 'knock', 'air', 'dead', 'plunge', 'exec', 'held']);
function separate(dt) {
  const L = [];
  for (const e of R.ents) if (!e.dead && !e.gone && !e.hidden && e.z < 14 && !LOOSE.has(e.st) && !(e.art && e.art.thru) && (e.kind !== 'thing' || e.solid)) L.push(e);
  const mass = e => (e.kind === 'thing' || e.post ? 1e6 : e.kind === 'boss' ? 9 : e.pose === 'kneel' || e.job === 'smith' || e.job === 'merchant' ? 6 : e.kind === 'player' ? 3 : bulky(e) ? 2 : 1);
  for (let i = 0; i < L.length; i++)
    for (let j = i + 1; j < L.length; j++) {
      const a = L[i],
        b = L[j];
      if (a.post && b.post) continue;
      const r = (a.rad + b.rad) * (a.kind === 'npc' && b.kind === 'npc' ? 1.25 : 0.95);
      let dx = b.x - a.x,
        dy = (b.y - a.y) * 1.35;
      if (dx > r || dx < -r || dy > r || dy < -r) continue;
      let d = hypot(dx, dy);
      if (d >= r) continue;
      if (d < 0.5) {
        dx = Math.cos(a.id * 2.4 + b.id);
        dy = Math.sin(a.id * 2.4 + b.id);
        d = 1;
      }
      const push = Math.min((r - d) * 9, 90) * dt,
        ma = mass(a),
        mb = mass(b),
        ka = (push * mb) / (ma + mb) / d,
        kb = (push * ma) / (ma + mb) / d;
      moveIn(R.z, a, -dx * ka, -dy * ka * 0.8, a.mode);
      moveIn(R.z, b, dx * kb, dy * kb * 0.8, b.mode);
    }
}
/** Walk somewhere, going round what is in the way. */
let pathBudget = 0;
function goTo(e, x, y, sp, dt) {
  e.navT = (e.navT || 0) - dt;
  const moved = !e.navTo || hypot(e.navTo.x - x, e.navTo.y - y) > 40;
  if (e.navT <= 0 || (moved && e.path)) {
    e.navT = 0.35 + (e.id % 7) * 0.04;
    e.navTo = { x, y };
    if (lineFree(R.z, e.x, e.y, x, y, e.mode)) e.path = null;
    else if (pathBudget > 0) {
      pathBudget--;
      e.path = findPath(R.z, e.x, e.y, x, y, e.mode);
      e.navT = e.path ? 0.9 : 1.6;
    }
  }
  while (e.path && e.path.length && hypot(e.path[0].x - e.x, e.path[0].y - e.y) < 9) e.path.shift();
  const t = e.path && e.path.length ? e.path[0] : null;
  if (t) walkTo(e, t.x, t.y, sp, dt);
  else walkTo(e, x, y, sp, dt);
}

/* ---------- per-frame ---------- */
/** Thrown into a wall: it hurts, and it leaves them open. */
function splat(e) {
  e.splat = 1;
  const v = hypot(e.vx, e.vy);
  e.vx *= -0.3;
  e.vy *= -0.3;
  VFX.dust(e.x, e.y, 8, 90, undefined, 7);
  VFX.add({ k: 'pop', x: e.x, y: e.y, z: e.z + 12, r: 26, dur: 0.2, c: '#ffe9c0' });
  Snd.play('stone');
  shake(4);
  if (e.kind !== 'foe') return;
  const d = Math.min(e.hp - 1, e.max * 0.08);
  if (d > 0) {
    e.hp -= d;
    num(e.x, e.y, 34, Math.round(d), '#ffd98a');
  }
  if (v > 150) e.dizzy = 1.7;
}
/** Somebody thrown into their friends takes them along. */
function domino(e) {
  for (const v of R.ents) {
    if (v === e || v.team !== e.team || v.dead || v.kind !== 'foe' || bulky(v) || v.z > 16 || v.st === 'knock' || v.st === 'held' || v.bump > R.t) continue;
    if (Math.abs(v.x - e.x) > 15 || Math.abs(v.y - e.y) > 13) continue;
    v.bump = R.t + 0.6;
    v.st = 'hurt';
    v.hurtT = 0.45;
    v.hurtN = (v.hurtN || 0) + 1;
    v.t = 0;
    v.mv = null;
    v.jolt = 0.1;
    v.vx = e.vx * 0.7;
    v.vy = e.vy * 0.7;
    e.vx *= 0.7;
    e.vy *= 0.7;
    Snd.hit('blunt', 0, 0);
    VFX.dust(v.x, v.y, 4, 50);
  }
}
/** A swing in progress: aiming, gathering, stepping in, striking, recovering. */
/** The gaps in a flurry are in seconds, except for those who keep time: theirs are in beats. */
const gapOf = e => (e.D && e.D.beat ? (e.beatT || e.D.beat[e.ph]) * (e.hs || 1) : 1);
function updSwing(e, dt) {
  const m = e.mv;
  if (!m) {
    e.st = 'idle';
    return;
  }
  const pl = e.kind === 'player',
    t = e.mTgt && !e.mTgt.dead && !e.mTgt.gone ? e.mTgt : null;
  if (!e.fired) {
    if (m.ws) m.ws(e, dt, m);
    if (t && e.t < e.wd * (pl ? 0.85 : 0.6)) {
      const r = pl ? 9 : 2.6;
      e.aim += clamp(angDiff(e.aim, angTo(e, t)), -r * dt, r * dt);
      e.f = Math.cos(e.aim) >= 0 ? 1 : -1;
    }
    // hold a heavy blow back to make it heavier
    if (m.chg && pl) {
      if (In.down('heavy') && e.t >= e.wd * 0.62 && e.chg < 1.5) {
        const c0 = e.chg;
        e.hld = 1;
        e.chg += dt;
        e.t = e.wd * 0.62;
        e.hotT = R.t;
        for (const [at, s] of [
          [0.4, 1],
          [0.9, 2],
        ])
          if (c0 < at && e.chg >= at) {
            Snd.play('charged');
            VFX.add({ k: 'pop', x: e.x, y: e.y, z: 14, r: 20 + s * 10, dur: 0.22, c: s > 1 ? '#ffe08a' : '#cfe4ff' });
            ringFx(e.x, e.y, 20 + s * 12, s > 1 ? '#ffe08a' : '#cfe4ff');
            e.flash = 0.07;
          }
        if (e.chg > 0.4 && often(26, dt)) {
          const a = rnd() * TAU,
            r = 26;
          part(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * 0.7, rnd.r(2, 26), { k: 1, vx: -Math.cos(a) * 110, vy: -Math.sin(a) * 80, c: e.chg > 0.9 ? '#ffe08a' : '#cfe4ff', l: 0.2, s: 1, gl: 1 });
        }
        return;
      }
      if (e.hld) {
        e.hld = 0;
        const L = e.chg >= 0.9 ? 2 : e.chg >= 0.4 ? 1 : 0;
        if (L) {
          e.mv = Object.assign({}, m, { d: m.d * (1 + 0.5 * L), rg: (m.rg || 0) * (1 + 0.14 * L), kb: m.kb * 1.3, po: (m.po || 1) * (1 + 0.6 * L), big: 1, n: m.k === 'proj' && m.n > 1 ? m.n + L * 3 : m.n, chd: L });
          if (m.k !== 'proj') e.mv.st = (m.st || 60) + 80 * L;
        }
        e.chgD = L;
      }
    }
    if (!e.swung && e.t > e.wd - 0.1) {
      e.swung = 1;
      const hw = e.look ? (e.look.wpn || {}).k || 'fists' : 'heavy';
      if (m.el !== 'shot') Snd.swing(/^f/.test(m.an) && hw !== 'kicks' ? 'fists' : hw, m.big, pl || (R.p && dist(e, R.p) < 220));
    }
    if (!e.lunged && e.t > e.wd - (m.le ? m.le / e.hs : Math.max(0.05, Math.min(0.09, e.wd * 0.5))) && (m.st || m.mg)) {
      e.lunged = 1;
      let v = m.st || 0;
      if (pl && t && m.mg) {
        // step exactly as far as the target is, and never through them
        const gap = dist(e, t) - (m.rg * (m.dst || 0.62) + (m.off || 0) * 0.7) - t.rad * 0.4;
        v = gap > 0 ? Math.min(gap, m.mg) * (e.z > 0 ? 2.8 : 8.8) + 26 : Math.max(m.rim ? -150 : -60, gap * 5); // too close: half a step back to arm's length
      } else if (!pl && t && e.z <= 0 && v > 0 && m.k !== 'through') {
        // foes step up to their target, not into it
        v = Math.min(v, Math.max(0, dist(e, t) - e.rad - t.rad - 3) * 8.5 + 20);
      }
      e.vx += Math.cos(e.aim) * v;
      e.vy += Math.sin(e.aim) * v * 0.85;
      if (v > 200 && e.z <= 0) VFX.dust(e.x, e.y, 4, 50);
    }
    if (e.t >= e.wd) {
      e.fired = 1;
      e.mtN = 1;
      fireMove(e, e.mv);
    }
  } else if (m.mt) {
    // a flurry: one blow after another for as long as the arms keep going
    while (e.st === 'atk' && e.mv === m && e.mtN < m.mt[0] && e.t >= e.wd + (e.mtN * m.mt[1] * gapOf(e)) / e.hs) {
      e.mtN++;
      if (m.el !== 'shot' && e.mtN % 2) Snd.swing((e.look && e.look.wpn && e.look.wpn.k) || 'fists', 0, pl);
      fireMove(e, m.end && e.mtN === m.mt[0] ? Object.assign({}, m, m.end) : m); // `end`: what is different about the last one
      if (pl && t && m.mg) {
        const gap = dist(e, t) - m.rg * (m.dst || 0.6);
        if (gap > 0) {
          e.vx += Math.cos(e.aim) * Math.min(gap, 20) * 8;
          e.vy += Math.sin(e.aim) * Math.min(gap, 20) * 7;
        }
      }
    }
  } else if (e.t < e.wd + 0.07 && /^(arc|line|circle)$/.test(m.k) && m.d) sweep(e, m); // the blade stays dangerous for a moment
  if (e.fired && e.st === 'atk' && e.mv === m && e.t >= e.wd + e.rc + (e.hold || 0)) {
    e.st = 'idle';
    e.t = 0;
    e.hold = 0;
    if (e.kind === 'boss') bossNext(e, t || nearestFoe(e, 460));
    else if (m.then && (!m.when || m.when(e)) && (pl || ((m.maybe === undefined || rnd() < m.maybe) && t && dist(e, t) < 84))) startMove(e, pl ? elWep(MV[m.then]) : foeMv(e, m.then), t);
  }
}
function updFighter(e, dt) {
  e.t += dt;
  e.at += dt * (e.fx.slow > 0 ? 0.7 : 1);
  if (e.flash > 0) e.flash -= dt;
  if (e.inv > 0) e.inv -= dt;
  if (e.counter > 0) e.counter -= dt;
  if (e.jolt > 0) e.jolt -= dt;
  if (e.kind === 'thing') return; // crates and lamps look after themselves
  if (e.art && (e.st !== 'art' || R.cine)) dropArt(e); // struck out of a technique, or a scene has begun
  if (e.blk > 0) e.blk -= dt;
  if (e.jar) e.jar = e.jar < 0.02 ? 0 : e.jar * Math.exp(-13 * dt);
  if (e.life !== undefined && !e.dead) {
    e.life -= dt;
    if (e.life <= 0) {
      e.dead = true;
      e.st = 'dead';
      e.gone = true;
      if (e.peg) e.peg.gone = 0;
      puff(e.x, e.y, '#fff');
    }
  }
  if (e.st !== 'guard' && e.gd < 100) e.gd = Math.min(100, e.gd + 24 * dt);
  if (e.po > 0 && e.st !== 'stagger') e.po = Math.max(0, e.po - e.poMax * 0.045 * dt);
  if (e.hasteT > 0 && (e.hasteT -= dt) <= 0) e.haste = e.haste0 || 1;
  if (e.mightT > 0 && (e.mightT -= dt) <= 0) e.might = 1;
  if (e.buff && (e.buff.t -= dt) <= 0) e.buff = null;
  for (const k in e.fx)
    if (e.fx[k] > 0) {
      e.fx[k] -= dt;
      if ((k === 'burn' || k === 'bleed') && !e.dead && e.st !== 'held') {
        e.dot = (e.dot || 0) + dt;
        if (e.dot > 0.5) {
          e.dot = 0;
          const d = Math.max(1, e.max * (e.kind === 'boss' ? 0.0035 : e.kind === 'player' ? 0.008 : 0.025));
          e.hp -= d;
          // one small running figure at the shoulder: it must not hide what your blows do
          tally(e, 20 * (e.look ? e.look.scale || 1 : 1), d, k === 'burn' ? '#ffb347' : '#ff7d8d', 'dotQ');
          if (e.dotQ.dx < 9) e.dotQ.dx = 13;
          if (e.hp <= 0) die(e, (e.fxBy && e.fxBy[k]) || nature(e, k === 'burn' ? 'The fire' : 'The bleeding'), MV.bl1);
        }
      }
      if (k === 'burn' && often(16, dt)) part(e.x + rnd.r(-5, 5), e.y, e.z + rnd.r(4, 24), { k: 3, vz: 40, c: rnd.pick(['#ffb347', '#e4472e', '#ffe08a']), l: 0.4, gl: 1 });
      if (k === 'bleed' && often(7, dt)) part(e.x + rnd.r(-4, 4), e.y, e.z + rnd.r(8, 18), { vz: 10, g: 300, c: '#ff5d73', l: 0.4, s: 1.4 });
      if (k === 'chill' && often(6, dt)) part(e.x + rnd.r(-7, 7), e.y, e.z + rnd.r(2, 24), { vz: -8, c: '#dff6ff', l: 0.6, s: 1, gl: 1 });
    }
  if (e.st === 'held' || e.st === 'exec') return;
  // gravity
  const fl = e.kind === 'player' && gift('heron') && e.vz < 0 ? 0.45 : 1;
  if (!e.cl && !(e.art && e.art.fly) && (e.z > 0 || e.vz > 0)) {
    e.vz -= TUNE.gravity * fl * dt;
    e.z += e.vz * dt;
    if (e.kind === 'player' && e.vz < 0 && e.z < 13 && (e.st === 'idle' || e.st === 'plunge') && woolly(e)) {
      // off again
    } else if (e.z <= 0 && e.vz <= 0) {
      // (only on the way down: while a hit holds time still, somebody leaving the ground has not left it yet)
      e.z = 0;
      const imp = e.vz;
      e.vz = 0;
      landed(e, imp);
    }
  }
  // momentum
  const f = Math.exp(-(e.z > 0 ? 2.4 : e.st === 'dodge' ? 2 : e.st === 'slide' ? 1.7 : e.st === 'tumble' ? 1.2 : e.st === 'knock' || e.dead ? 5 : 8.5) * dt);
  if (Math.abs(e.vx) + Math.abs(e.vy) > 2) {
    const T_ = e.st === 'atk' && e.z <= 0 && e.mv && e.mv.k !== 'through' ? e.mTgt : null;
    if (T_ && !T_.dead && T_.z < 14) {
      // a swing stops at the body it was meant for
      const dx = T_.x - e.x,
        dy = (T_.y - e.y) * 1.35,
        d = hypot(dx, dy);
      if (d < (e.rad + T_.rad) * 0.95 && dx * e.vx + dy * e.vy > 0) e.vx = e.vy = 0;
    }
    const hit = moveIn(R.z, e, e.vx * dt, e.vy * dt, e.z > 6 && e.kind === 'player' ? 'swim' : e.mode);
    if (e.st === 'knock' || e.st === 'air') {
      const v = Math.abs(e.vx) + Math.abs(e.vy);
      if (hit && !e.splat && v > 120) splat(e);
      else if (v > 110 && e.kind === 'foe') domino(e);
    }
    e.vx *= f;
    e.vy *= f;
  }
  switch (e.st) {
    case 'atk':
      updSwing(e, dt);
      break;
    case 'art':
      stepArt(e, dt);
      break;
    case 'plunge':
      updPlunge(e);
      break;
    case 'leaping': {
      const L = e.lp,
        u = clamp(e.t / L.d, 0, 1);
      e.x = lerp(L.x0, L.x1, u);
      e.y = lerp(L.y0, L.y1, u);
      e.z = Math.sin(u * Math.PI) * (L.h || 74);
      e.vz = 0;
      if (u >= 1) {
        e.z = 0;
        e.st = 'atk';
        e.t = e.wd + 0.01;
        const r = e.mv.rad || 50,
          n = strikeArea(e, e.mv, e.x, e.y, r);
        if (n && e.kind === 'player') onPlayerHit(e.mv, n);
        quake(e.x, e.y, r, elOf(e.mv).c, 9);
        burst(e.x, e.y, 0, [VFX.grit(e.x, e.y), elOf(e.mv).c], 26, 190);
        kick(Math.PI / 2, 8);
        Snd.play('big');
      }
      break;
    }
    case 'charging': {
      const m = e.mv,
        sp = m.sp * (e.pspd || 1);
      if (m.steer && e.mTgt && !e.mTgt.dead) {
        e.aim += clamp(angDiff(e.aim, angTo(e, e.mTgt)), -m.steer * dt, m.steer * dt);
        e.f = Math.cos(e.aim) >= 0 ? 1 : -1;
      }
      const hit = moveIn(R.z, e, Math.cos(e.aim) * sp * dt, Math.sin(e.aim) * sp * 0.85 * dt, e.mode);
      let caught = false;
      inShape(e, { k: 'circle', rg: e.rad + 8 }, e.x, e.y, 0, v => {
        if (!e.hits.has(v)) {
          e.hits.add(v);
          const r = strike(e, v, m);
          if (r && e.kind === 'player') onPlayerHit(m, 1);
          if (v.kind !== 'thing' && (r || v.st === 'guard')) caught = true;
        }
      });
      if (e.st !== 'charging') break; // turned aside, or worse
      if (often(26, dt)) part(e.x + rnd.r(-5, 5), e.y, rnd.r(0, 14), { k: 1, vx: -Math.cos(e.aim) * 90, vy: -Math.sin(e.aim) * 70, c: elOf(m).c, l: 0.3, s: 1.6, gl: 1 });
      if (often(16, dt)) VFX.dust(e.x, e.y, 1, 20);
      if (m.trail && (e.trl = (e.trl || 0) + dt) > 0.07) {
        e.trl = 0;
        R.haz.push({ k: 'zone', own: e, m: Object.assign({}, m, { k: 'zone', d: 0.25, kb: 0, big: 0 }), x: e.x, y: e.y, t: 0, dur: 1.8, rad: 12, el: elOf(m), tick: 0.3, arm: 0.15 });
      }
      let brk = false;
      propsIn(R.z, e.x - 26, e.y - 22, e.x + 26, e.y + 22, p => {
        if (p.brk && !p.gone && p.k === 'pillar') brk = true;
      });
      if (brk) breakProps(e.x, e.y, 22);
      if ((hit || brk) && m.crash) m.crash(e, m);
      if ((hit || brk) && m.wallstun) {
        setStagger(e, 2.2);
        shake(9);
        kick(e.aim, 9);
        VFX.dust(e.x, e.y, 12, 130);
        Snd.play('big');
        Snd.play('stone');
        num(e.x, e.y, 60, 'Crashed!', '#ffe08a', 1);
      } else if ((hit && e.t > 0.1) || (caught && m.stop) || e.t >= m.dur) {
        // `stop`: a shove ends where it meets somebody
        e.st = 'atk';
        e.t = e.wd + 0.01;
        e.fired = 1;
      }
      break;
    }
    case 'dodge':
      if (e.t > (e.dgT || 0.36)) {
        e.st = 'idle';
        e.t = 0;
        e.pd = 0;
        e.slip = 0;
      }
      break;
    case 'hurt':
      if (e.t > (e.hurtT || 0.28)) {
        e.st = 'idle';
        e.t = 0;
      }
      break;
    case 'stagger':
      if (e.t > e.stT) {
        e.st = 'idle';
        e.t = 0;
        e.flin = 0;
      }
      break;
    case 'parry':
      if (e.t > 0.26) e.st = 'idle';
      break;
    case 'land':
      if (e.t > (e.lnd ? LAND_T[e.lnd] : 0.12)) e.st = 'idle';
      break;
    case 'tumble':
      if (e.t > e.dgT) {
        e.st = 'idle';
        e.t = 0;
        // out of the roll at a run
        e.mx = e.vx;
        e.my = e.vy / 0.85;
        e.vx = e.vy = 0;
      }
      break;
    case 'knock':
      if (e.z <= 0 && e.t > 0.5) {
        if (e.dizzy) {
          setStagger(e, e.dizzy);
          e.dizzy = 0;
        } else {
          e.st = 'getup';
          e.t = 0;
        }
      }
      break;
    case 'getup':
      if (e.t > 0.4) {
        e.st = 'idle';
        e.t = 0;
        if (e.kind === 'player') {
          e.inv = 0.4;
          e.blinkT = R.t + 0.4;
        } else if (e.kind === 'foe' && e.tgt && !e.tgt.dead && !R.hush && (BRAIN[e.type] || {}).wake && rnd() < 0.6 && dist(e, e.tgt) < 90) startMove(e, foeMv(e, BRAIN[e.type].wake), e.tgt); // up, and at it again
      }
      break;
    case 'air':
      if (e.z <= 0) {
        e.st = 'getup';
        e.t = 0;
      }
      break;
    case 'guard':
      if (e.guardFor && e.t > e.guardFor) {
        e.st = 'idle';
        e.t = 0;
        e.guardFor = 0;
      }
      break;
  }
  if (e.after && (e.after.t -= dt) <= 0) {
    const m = e.after.m;
    e.after = null;
    if (e.st !== 'stagger' && e.st !== 'hurt') {
      slash(e, m, e.aim);
      inShape(e, m, e.x, e.y, e.aim, v => strike(e, v, m));
    }
  }
}
/** The heavy blow from the air: a breath at the top, then down. Anybody else up there goes first, and faster. */
function updPlunge(e) {
  if (e.plg) return stomp(e);
  if (e.t < 0.08) return;
  e.plg = 1;
  e.vz = -470;
  const v = e.mTgt;
  if (!v || v.dead || v.gone || v.z < 8 || Math.abs(v.z - e.z) > 46 || dist(e, v) > 50) return;
  if (!strike(e, v, elWep(MV.spike))) return;
  onPlayerHit(MV.spike, 1);
  e.plg = 2;
  hitstop(0.09);
  kick(Math.PI / 2, 4);
  VFX.add({ k: 'cut', x: v.x, y: v.y + 1, z: v.z + 12, a: Math.PI / 2, r: 66, w: 5, dur: 0.22, c: '#fff' });
  if (v.dead || bulky(v)) return;
  v.st = 'air';
  v.t = v.bnc = v.vx = v.vy = 0;
  v.vz = -520;
  v.spk = 1;
}
/** Iron heels coming down on a head: that is something to jump off. Three times, and then it has to be the ground. */
function stomp(e) {
  if (e.kind !== 'player' || !STYLE[artKey(e)].hop || (e.pogo | 0) > 2) return;
  for (const v of R.ents) {
    if (v.kind === 'thing' || v.dead || v.gone || v.st === 'held' || !hostile(e, v)) continue;
    const s = v.look ? v.look.scale || 1 : 1,
      top = v.z + (v.cre ? 16 : 28) * s;
    if (e.z > top + 5 || e.z < v.z + 5 || dist(e, v) > v.rad + 13) continue;
    const m = elWep(MV.stomp);
    if (!strike(e, v, m)) continue;
    onPlayerHit(m, 1);
    e.pogo = (e.pogo | 0) + 1;
    e.z = Math.max(e.z, top - 2);
    e.vz = 232;
    e.st = 'idle';
    e.t = e.plg = 0;
    e.jumps = 1;
    e.air2 = 0;
    e.mv = null;
    e.flip = ['flip', 'flipb', 'twirl'][e.pogo - 1];
    e.flipT = R.t;
    e.inv = Math.max(e.inv, 0.12);
    if (!v.dead && !bulky(v)) {
      // folded up where they stood
      v.st = 'knock';
      v.t = v.vx = v.vy = v.vz = 0;
    }
    v.jar = 1.6;
    VFX.add({ k: 'ring', x: v.x, y: v.y, z: top, r: 30, dur: 0.26, c: '#fff' });
    VFX.add({ k: 'ring', x: v.x, y: v.y, z: 1, r: 26, dur: 0.24, c: elOf(m).c });
    VFX.dust(v.x, v.y, 5, 60);
    kick(Math.PI / 2, 4);
    Snd.play('thunk');
    Snd.play('jump2');
    return;
  }
}
/** There is nothing in the world as good to land on as a sheep. The harder, the higher. */
function woolly(e) {
  for (const v of R.ents) {
    if (v.cre !== 'sheep' || v.dead || v.gone || v.z > 0 || hypot(v.x - e.x, (v.y - e.y) * 1.2) > 14) continue;
    e.vz = e.st === 'plunge' ? 292 : 244;
    e.z = 13;
    e.st = 'idle';
    e.t = e.plg = e.air2 = 0;
    e.mv = null;
    e.jumps = 1;
    e.leg = '';
    e.flip = rnd() < 0.5 ? 'flip' : 'twirl';
    e.flipT = R.t;
    v.sqT = R.t;
    VFX.add({ k: 'ring', x: v.x, y: v.y, z: 11, r: 22, dur: 0.24, c: '#fff6dc' });
    for (let i = 0; i < 7; i++) part(v.x + rnd.r(-6, 6), v.y, 11, { k: 2, vx: rnd.r(-46, 46), vy: rnd.r(-20, 20), vz: rnd.r(20, 70), g: 90, c: '#fff6dc', l: 0.6, s: rnd.r(1.6, 3) });
    Snd.play('baa');
    Snd.play('jump2');
    return true;
  }
  return false;
}
function landed(e, v) {
  e.pogo = e.hopB = 0;
  if (e.spk) {
    // driven into the ground
    e.spk = 0;
    VFX.decal(e.x, e.y, 24);
    VFX.dust(e.x, e.y, 14, 120);
    VFX.add({ k: 'ring', x: e.x, y: e.y, z: 1, r: 38, dur: 0.3, c: '#fff' });
    Snd.play('crash');
    shake(6);
  }
  if (e.st === 'plunge') {
    const m = MV.plunge,
      n = strikeArea(e, m, e.x, e.y, m.rg);
    quake(e.x, e.y, m.rg, '#fff', 7);
    burst(e.x, e.y, 0, [VFX.grit(e.x, e.y), '#fff'], 18, 160);
    kick(Math.PI / 2, 7);
    punch(0.05);
    Snd.play('big');
    e.st = 'atk';
    e.mv = m;
    e.wd = 0.001;
    e.rc = m.r;
    e.fired = 1;
    e.hold = 0;
    e.t = 0.01;
    if (n) onPlayerHit(m, n);
    if (e.kind === 'player') hardLanding(e);
    return;
  }
  if (e.dead || e.st === 'knock' || e.st === 'air') {
    VFX.dust(e.x, e.y, 6, 60);
    if (dist(e, R.p) < 260) Snd.play('thud');
    // a hard fall bounces once
    if (v < -170 && !e.bnc) {
      e.bnc = 1;
      e.vz = -v * 0.32;
    } else e.bnc = 0;
    if (e.kind === 'player') shake(2);
    return;
  }
  if (e.kind === 'player') touchDown(e, v);
}

/* ---------- projectiles, blasts, rings and lingering ground ---------- */
const NONE = [];
/** One step of one hazard. Returns false when it is over. */
function hazStep(h, dt, quiet) {
  h.t += dt;
  if (h.t < 0) return true;
  const o = h.own,
    m = h.m;
  if (o && o.kind === 'boss' && (o.st === 'broken' || o.dead)) return false;
  switch (h.k) {
    case 'shot': {
      if (R.hush > 0 && o.team !== 'player') {
        h.t -= dt;
        break;
      }
      if (m.home || (o.kind === 'player' && curWep().sp === 'homing' && m.el === 'shot')) {
        let b = null,
          bd = 190;
        for (const v of R.ents)
          if (hostile(o, v)) {
            const d = dist(h, v);
            if (d < bd) {
              bd = d;
              b = v;
            }
          }
        if (b) {
          const sp = hypot(h.vx, h.vy);
          h.dir += clamp(angDiff(h.dir, angTo(h, b)), -2.4 * dt, 2.4 * dt);
          h.vx = Math.cos(h.dir) * sp;
          h.vy = Math.sin(h.dir) * sp;
        }
      } else if (m.el === 'shot' && o.team !== 'player' && toll('magpie')) {
        // metal comes when called, and sometimes when it is not
        const a = angDiff(h.dir, angTo(h, R.p));
        if (dist(h, R.p) < 160 && Math.abs(a) < 1.3 && hostile(o, R.p)) {
          const sp = hypot(h.vx, h.vy);
          h.dir += clamp(a, -1.5 * dt, 1.5 * dt);
          h.vx = Math.cos(h.dir) * sp;
          h.vy = Math.sin(h.dir) * sp;
        }
      }
      // everything between the last place and this one was in the way, and the first place is the shooter's own body
      const x0 = h.far ? h.x : o.x,
        y0 = h.far ? h.y : o.y;
      h.far = 1;
      h.x += h.vx * dt;
      h.y += h.vy * dt;
      const sx = h.x - x0,
        sy = h.y - y0,
        sl = sx * sx + sy * sy || 1;
      if (m.el !== 'shot' && often(18, dt)) part(h.x, h.y, h.z, { c: rnd() < 0.5 ? h.el.c : h.el.c2, l: 0.25, s: 2, gl: 1 });
      let end = h.t > h.dur;
      const tt = typeAt(R.z, h.x, h.y);
      if (tt === T.ROCK || tt === T.WALL || tt === T.VOID || tt === T.CORAL) end = true;
      for (const q of quiet) if (q.own.team !== o.team && dist(q, h) < q.rad) end = true;
      for (const v of R.ents) {
        if (end) break;
        if (!hostile(o, v) || h.hits.has(v) || Math.abs(v.z + 12 - h.z) > 30 || (h.wave && v.z > 10)) continue;
        const u = clamp(((v.x - x0) * sx + (v.y - y0) * sy) / sl, 0, 1);
        if (hypot(v.x - x0 - sx * u, v.y - y0 - sy * u) < h.rad + v.rad) {
          h.hits.add(v);
          if (m.boom) {
            end = true;
            break;
          }
          const r = strike(o, v, m, h.x, h.y, true);
          if (r === 'drop') return false;
          if (r === 'reflect') {
            h.own = v;
            h.vx *= -1.4;
            h.vy *= -1.4;
            h.dir += Math.PI;
            h.t = 0;
            h.hits = new Set();
            break;
          }
          if (r && o.kind === 'player') onPlayerHit(m, 1);
          if (!m.pierce && !(o.kind === 'player' && curWep().sp === 'pierce') && r) end = true;
        }
      }
      if (end) {
        if (m.boom) {
          blast(o, Object.assign({}, m, { boom: 0, k: 'rain' }), h.x, h.y, 0.01, m.boom);
          shake(3);
          Snd.play(h.el.s);
        } else VFX.streaks(h.x, h.y, h.z, h.dir + Math.PI, 5, 150, [h.el.c, '#fff'], 1.2, 0.18);
        return false;
      }
      break;
    }
    case 'fn':
      // something with a life of its own: fn(h, dt) moves it, and returns false when it is over
      if (h.fn(h, dt) === false) return false;
      break;
    case 'smoke':
      // whoever is in it cannot see, and nobody outside sees whose smoke it is
      if ((h.tk += dt) > 0.12) {
        h.tk = 0;
        for (const v of R.ents) {
          if (v.dead || v.kind === 'thing' || hypot(v.x - h.x, (v.y - h.y) * 1.2) > h.rad + v.rad * 0.5) continue;
          if (v.team === o.team) v.veil = R.t + 0.25;
          else if (hostile(o, v)) {
            v.blind = R.t + 0.6;
            addFx(v, 'slow', 0.4);
          }
        }
      }
      if (h.t < h.dur - 0.5 && often(7, dt)) {
        const w = rnd() * TAU;
        part(h.x + Math.cos(w) * h.rad * 0.8, h.y + Math.sin(w) * h.rad * 0.55, rnd.r(4, 22), { k: 2, vx: Math.cos(w) * 12, vy: Math.sin(w) * 7, vz: rnd.r(5, 15), c: rnd() < 0.5 ? '#cfc8da' : '#b4adc2', l: rnd.r(0.6, 1), s: rnd.r(3, 6) });
      }
      break;
    case 'blast':
      if (!h.done && h.t >= h.delay) {
        h.done = 1;
        let any = 0;
        inShape(o, { k: 'circle', rg: h.rad }, h.x, h.y, 0, v => {
          if (h.hits && h.hits.has(v)) return;
          if (v.z < 22 && strike(o, v, m, h.x, h.y)) any++;
          if (h.hits) h.hits.add(v);
        });
        if (any && o.kind === 'player') onPlayerHit(m, any);
        burst(h.x, h.y, 4, [h.el.c, h.el.c2], 10, 150, { gl: 1 });
        VFX.dust(h.x, h.y, 5, 70);
        if (h.rad > 24 && (m.el === 'kiln' || m.el === 'storm' || m.el === 'shot')) VFX.decal(h.x, h.y, h.rad * 0.7, 'scorch');
        breakProps(h.x, h.y, h.rad * 0.6);
        if (m.leave) m.leave(o, h.x, h.y); // some things stay where they land
        if (rnd() < 0.5) {
          Snd.play(h.el.s);
          shake(2);
        }
      }
      break;
    case 'ring': {
      h.r = 10 + h.t * m.sp;
      if (!h.snd) {
        h.snd = 1;
        Snd.play(h.el.s);
        if (h.quake) shake(4);
      }
      for (const v of R.ents) {
        if (!hostile(o, v) || h.hits.has(v)) continue;
        const d = hypot(v.x - h.x, (v.y - h.y) * 1.25);
        if (Math.abs(d - h.r) < 9 + v.rad * 0.4) {
          if (v.z > 9) continue;
          h.hits.add(v);
          if (strike(o, v, m, h.x, h.y) && o.kind === 'player') onPlayerHit(m, 1);
        }
      }
      break;
    }
    case 'zone':
      if (h.t > (h.arm || 0) && (h.tk = (h.tk || 0) + dt) > h.tick) {
        h.tk = 0;
        h.mm = h.mm || Object.assign({}, m, { kb: 0, big: 0, po: 0.3, d: m.d });
        inShape(o, { k: 'circle', rg: h.rad }, h.x, h.y, 0, v => {
          if (v.z > 14) return;
          if (m.d) strike(o, v, h.mm, h.x, h.y);
          if (m.suck) {
            const a = angTo(v, h);
            v.vx += Math.cos(a) * 70;
            v.vy += Math.sin(a) * 60;
          }
        });
      }
      if (often(24, dt)) part(h.x + rnd.r(-1, 1) * h.rad, h.y + rnd.r(-0.8, 0.8) * h.rad, 0, { vz: 30, c: rnd() < 0.5 ? h.el.c : h.el.c2, l: 0.5, gl: 1 });
      break;
    case 'beam':
      h.x = o.x;
      h.y = o.y;
      h.dir += h.sw * dt;
      if (o.kind === 'player') h.dir = o.aim;
      else if (h.sw) o.aim = h.dir;
      if (o.st !== 'atk' || o.dead) return false;
      if ((h.tick += dt) > 0.13) {
        h.tick = 0;
        shake(1.5);
        h.mm = h.mm || Object.assign({}, m, { kb: 40, big: 0 });
        let any = 0;
        inShape(o, m, o.x, o.y, h.dir, v => {
          if (strike(o, v, h.mm, o.x, o.y)) any++;
        });
        if (any && o.kind === 'player') onPlayerHit(m, any);
      }
      break;
    case 'bar':
      if (!h.done && h.t >= h.delay) {
        h.done = 1;
        Snd.play(h.el.s);
        shake(2);
        for (const v of R.ents)
          if (hostile(o, v) && Math.abs(h.v ? v.x - h.x : v.y - h.y) < h.wd / 2 + 4 && v.z < 40) strike(o, v, m, h.v ? h.x : v.x, h.v ? v.y : h.y);
      }
      break;
    case 'lane': {
      if (h.t < h.delay) break;
      const c = Math.cos(h.dir),
        s = Math.sin(h.dir);
      if (!h.on) {
        h.on = 1;
        Snd.play(h.snd || h.el.s);
        shake(2.5);
        if (h.go) h.go(h);
      }
      for (const v of R.ents) {
        if (!hostile(o, v) || v.kind === 'thing' || v.z > 11 || h.tick[v.id] > R.t) continue;
        const dx = v.x - h.x,
          dy = (v.y - h.y) * 1.2,
          u = dx * c + dy * s,
          w = -dx * s + dy * c;
        if (u < -4 || u > h.len + 4 || Math.abs(w) > h.wd / 2 + v.rad * 0.6) continue;
        h.tick[v.id] = R.t + (h.every || 0.55);
        strike(o, v, m, v.x + s * Math.sign(w || 1) * 9, v.y - c * Math.sign(w || 1) * 9);
      }
      if (h.fx && often(h.len * 0.3, dt)) {
        const u = rnd() * h.len,
          w = rnd.r(-0.5, 0.5) * h.wd;
        h.fx(h.x + c * u - s * w, h.y + (s * u + c * w) * 0.83, h);
      }
      break;
    }
    case 'orbit':
      h.a += 4.4 * dt;
      h.x = o.x + Math.cos(h.a) * h.rg;
      h.y = o.y + Math.sin(h.a) * h.rg * 0.75;
      for (const v of R.ents)
        if (hostile(o, v) && hypot(v.x - h.x, v.y - h.y) < 9 + v.rad && !(h.tick[v.id] > R.t)) {
          h.tick[v.id] = R.t + 0.4;
          if (strike(o, v, m, o.x, o.y) && o.kind === 'player') onPlayerHit(m, 1);
        }
      break;
  }
  return h.k === 'ball' ? !h.done : h.t < h.dur;
}
/** Hazards add more hazards and can end the scene they are in, so only the ones that were there at the start are stepped. */
function updHaz(dt) {
  const L = R.haz,
    n0 = L.length,
    quiet = G.shard === 'hush' ? L.filter(q => q.k === 'zone' && q.m.nullify) : NONE;
  let w = 0;
  for (let i = 0; i < n0; i++) {
    const h = L[i],
      on = hazStep(h, dt, quiet);
    if (R.haz !== L) return;
    if (on) L[w++] = h;
  }
  for (let i = n0; i < L.length; i++) L[w++] = L[i];
  L.length = w;
}

/* ---------- finishers ----------
   Ending a staggered foe: a short scene inside the fight, different for every weapon. */
/** Put somebody in a named pose from its first frame. */
const act = (e, pose) => {
  e.pose = pose;
  e.at = 0;
  e.mvN = (e.mvN || 0) + 1;
};
/** The staggered foe a finisher would take, if there is one within reach. */
const finTarget = p => {
  let b = null,
    bd = 58;
  for (const v of R.ents)
    if (v.kind === 'foe' && v.st === 'stagger' && !v.dead && v.z <= 2 && hostile(p, v)) {
      const d = dist(p, v);
      if (d < bd) {
        bd = d;
        b = v;
      }
    }
  return b;
};
const face = (e, x) => {
  e.f = x >= e.x ? 1 : -1;
  e.aim = e.f > 0 ? 0 : Math.PI;
  e.th = e.f > 0 ? 0 : Math.PI;
};
/** Stand `d` from the victim on the side you came from, if there is room. */
function lineUp(p, v, d) {
  let s = p.x <= v.x ? -1 : 1;
  if (v.look) d *= (1 + (v.look.scale || 1)) / 2;
  if (solid(R.z, v.x + s * d, v.y, 'walk')) s = -s;
  p.x = v.x + s * d;
  p.y = v.y + 0.5;
  p.z = v.z = 0;
  p.vx = p.vy = p.vz = v.vx = v.vy = v.vz = 0;
  face(p, v.x);
  face(v, p.x);
  return s;
}
const FIN = {
  *blade(p, v) {
    const s = lineUp(p, v, 34);
    act(p, 'ble');
    act(v, 'stagger');
    yield 0.18;
    const x0 = p.x;
    p.x = v.x - s * 40;
    if (solid(R.z, p.x, p.y, 'walk')) p.x = x0;
    VFX.add({ k: 'lines', x: p.x, y: p.y, z: 13, a: p.aim, id: p.mvN, dur: 0.3, c: '#cfe4ff' });
    VFX.add({ k: 'cut', x: v.x, y: v.y, z: 14, a: 0.06, r: 70, w: 3, dur: 0.26, c: '#dff3ff' });
    Snd.play('dash');
    slowmo(0.2, 0.3);
    yield 0.2;
    return [p.x < v.x ? 0 : Math.PI, 90, 60];
  },
  *heavy(p, v) {
    const s = lineUp(p, v, 26);
    act(p, 'hvr');
    act(v, 'hurt3');
    yield 0.2;
    Snd.hit('blunt', 0, 0);
    VFX.hit(v, p.aim, MV.bl1, EL.steel, 'blunt', 0);
    hitstop(0.05);
    act(v, 'juggle');
    for (let i = 1; i <= 8; i++) {
      v.z = Math.sin((i / 16) * Math.PI) * 58;
      yield 0.03;
    }
    act(p, 'hv2');
    for (let i = 8; i <= 13; i++) {
      v.z = Math.sin((i / 16) * Math.PI) * 58;
      yield 0.032;
    }
    v.z = 14;
    return [p.aim, 620, 150, s];
  },
  *spear(p, v) {
    const s = lineUp(p, v, 40);
    act(p, 'sp3');
    act(v, 'stagger');
    yield 0.2;
    act(v, 'hurt3');
    v.x -= s * 8;
    Snd.hit('pierce', 1, 0);
    VFX.hit(v, p.aim, MV.sp1, EL.steel, 'pierce', 1);
    hitstop(0.09);
    kick(p.aim, 6);
    yield 0.16;
    // up and over
    act(p, 'spr');
    act(v, 'juggle');
    const x0 = v.x,
      x1 = p.x + s * 34;
    yield 0.1;
    for (let i = 1; i <= 9; i++) {
      const u = i / 9;
      v.x = lerp(x0, x1, u);
      v.z = Math.sin(u * Math.PI) * 52 + 6 * (1 - u);
      yield 0.026;
    }
    v.z = 0;
    face(p, v.x);
    quake(v.x, v.y, 30, '#fff', 6);
    return [p.aim, 60, 40];
  },
  *fists(p, v) {
    lineUp(p, v, 20);
    act(p, 'fih');
    act(v, 'stagger');
    yield 0.19;
    act(v, 'hurt3');
    Snd.hit('blunt', 1, 0);
    VFX.hit(v, p.aim, MV.bl1, EL.fist, 'blunt', 0);
    hitstop(0.07);
    yield 0.14;
    act(p, 'fir');
    yield 0.18;
    Snd.hit('blunt', 1, 4);
    VFX.hit(v, p.aim, MV.bl1, EL.fist, 'blunt', 1);
    hitstop(0.08);
    act(v, 'juggle');
    for (let i = 1; i <= 7; i++) {
      v.z = i * 8;
      p.z = i * 8.6;
      yield 0.024;
    }
    act(p, 'fip');
    yield 0.16;
    for (let i = 6; i >= 0; i--) {
      v.z = i * 9;
      p.z = i * 9 + (i ? 8 : 0);
      yield 0.012;
    }
    quake(v.x, v.y, 34, EL.fist.c, 8);
    return [p.aim, 90, 120];
  },
  *gun(p, v) {
    lineUp(p, v, 24);
    act(p, 'gu2');
    act(v, 'stagger');
    yield 0.2;
    act(v, 'hurt');
    Snd.hit('cut', 0, 0);
    VFX.hit(v, p.aim, MV.bl1, EL.steel, 'cut', 0);
    hitstop(0.05);
    yield 0.16;
    act(p, 'gu3');
    slowmo(0.35, 0.3);
    yield 0.2;
    const a = p.aim;
    muzzle(p, { big: 1 }, a);
    Snd.play('gun');
    return [a, 420, 130];
  },
};
/** Run the finisher that belongs to the weapon in hand. */
function startFinisher(p, v) {
  const k = p.form === 'bear' ? 'fists' : G.wk(),
    g = FIN[k](p, v);
  p.st = 'exec';
  v.st = 'held';
  p.mv = v.mv = null;
  p.hld = 0;
  p.inv = v.inv = 9;
  p.vx = p.vy = v.vx = v.vy = 0;
  R.focus = null;
  R.zoomT = 1.28;
  R.exec = { g, p, v, w: 0 };
  G.st.finish++;
}
function stepExec(dt) {
  const x = R.exec;
  if (!x) return;
  if (R.cine || x.v.gone || x.p.dead) return endExec();
  x.w -= dt;
  while (R.exec === x && x.w <= 0) {
    const r = x.g.next();
    if (!r.done) {
      x.w += r.value;
      continue;
    }
    const { p, v } = x,
      [dir, kb, up] = r.value;
    endExec();
    v.inv = 0;
    v.st = 'stagger';
    v.soft = 1; // nothing shrugs this one off
    v.vz = up;
    R.impact = Math.max(R.impact, 0.09);
    R.impA = [p, v];
    hitstop(0.12);
    punch(0.1);
    gainBreath(12);
    deepLungs(p);
    const m = { an: 'x', k: 'arc', d: bulky(v) ? 8 : 40, kb, big: 1, po: 1, el: elWep(MV[STYLE[G.wk()].l[0]]).el };
    p.x += 0.01;
    strike(p, v, m, v.x - Math.cos(dir) * 20, v.y);
    if (!v.dead) {
      v.st = 'knock';
      v.t = 0;
      v.splat = 0;
      v.vz = Math.max(90, up);
    }
    v.soft = 0;
    v.vx = Math.cos(dir) * kb;
    // friends of the fallen think again
    for (const q of R.ents)
      if (q !== v && q.kind === 'foe' && hostile(p, q) && dist(q, v) < 90 && !bulky(q) && q.st === 'idle') {
        q.st = 'hurt';
        q.hurtT = 0.5;
        q.t = 0;
        q.vx = Math.cos(angTo(v, q)) * 160;
        q.vy = Math.sin(angTo(v, q)) * 120;
      }
    heal(p, p.max * 0.05);
    onPlayerHit(m, 1);
    p.inv = 0.5;
  }
}
function endExec() {
  const x = R.exec;
  R.exec = null;
  if (!x) return;
  for (const e of [x.p, x.v]) {
    e.pose = null;
    e.th = undefined;
    e.inv = 0;
    if (e.st === 'exec' || e.st === 'held') {
      e.st = 'idle';
      e.t = 0;
    }
  }
  x.p.hotT = R.t;
  if (!R.cine) R.zoomT = 1;
}
