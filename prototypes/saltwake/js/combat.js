'use strict';
/* Saltwake combat: one move executor shared by the player, crew, foes and captains. */
let G = null; // saved state
const R = {
  z: null,
  ents: [],
  haz: [],
  parts: [],
  nums: [],
  says: [],
  t: 0,
  stop: 0,
  slow: 1,
  slowT: 0,
  shake: 0,
  flash: 0,
  flashC: '#fff',
  cine: null,
  boss: null,
  p: null,
  zoom: 1,
  zoomT: 1,
  impact: 0,
  combo: 0,
  comboT: 0,
  set: null,
  habit: { dodge: 0, guard: 0 },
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

/* ---------- effects ---------- */
function part(x, y, z, o) {
  if (R.parts.length > (G && G.opt.fx === 0 ? 120 : 420)) R.parts.shift();
  R.parts.push(Object.assign({ x, y, z, vx: 0, vy: 0, vz: 0, t: 0, l: 0.4, c: '#fff', s: 2, g: 0 }, o));
}
function burst(x, y, z, c, n, sp, o) {
  for (let i = 0; i < n; i++) {
    const a = rnd() * TAU,
      v = rnd.r(0.3, 1) * sp;
    part(
      x,
      y,
      z,
      Object.assign(
        {
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v * 0.7,
          vz: rnd.r(0, sp),
          g: 260,
          c: Array.isArray(c) ? rnd.pick(c) : c,
          l: rnd.r(0.2, 0.55),
          s: rnd.i(1, 3),
        },
        o,
      ),
    );
  }
}
const shake = v => {
  R.shake = Math.max(R.shake, v * (G ? G.opt.shake : 1));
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
  R.nums.push({ x: x + rnd.r(-6, 6), y, z, s: String(s), c, t: 0, big });
  if (R.nums.length > 40) R.nums.shift();
};
/** Speech over a head. */
const say = (e, s, l = 2.4) => {
  R.says = R.says.filter(q => q.e !== e);
  R.says.push({ e, s, t: 0, l });
};
const slash = (e, m, a0) =>
  R.haz.push({
    k: 'slash',
    e,
    t: 0,
    dur: 0.2,
    rg: m.rg,
    a: m.k === 'circle' ? TAU : rad2(m.a || 60),
    dir: a0,
    el: elOf(m),
    rev: /2$|rise/.test(m.an),
    x: e.x,
    y: e.y,
    z: e.z,
    full: m.k === 'circle',
  });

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
const hostile = (a, b) =>
  a !== b &&
  a.team !== b.team &&
  !a.peace &&
  !b.peace &&
  a.kind !== 'npc' &&
  b.kind !== 'npc' &&
  !b.dead &&
  b.st !== 'broken' &&
  !(a.kind === 'boss' && b.kind === 'foe' && a.fac === b.fac);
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
          poMax: 16 * (F.po || 1) * el,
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
const bossRec = id => G.boss[id] || (G.boss[id] = { met: 0, beat: 0, lost: 0, esc: 0, up: 0 });
/** Bring a captain into the scene at a level that respects past meetings. */
function spawnBoss(id, x, y, o = {}) {
  const B = BOSS[id],
    rec = bossRec(id),
    lvl = Math.max(B.lvl, B.legend || rec.beat ? Math.min(G.lvl + 2, 40) : 0) + rec.up,
    dif = [0.75, 1, 1.35][G.opt.diff],
    hp = TUNE.bHp(lvl) * (B.isl === 'nowhere' ? 1.2 : 1) * (0.7 + dif * 0.3),
    look = Object.assign({}, B.look);
  if (B.mirrorPlayer) Object.assign(look, { hair: G.look.hair, hat: G.look.hat, outfit: G.look.outfit, wpn: Object.assign({}, look.wpn) });
  if (rec.beat) look.scar = 'cross';
  const e = mkEnt(
    Object.assign(
      {
        kind: 'boss',
        bid: id,
        B,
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
        atk: TUNE.bAtk(lvl) * dif,
        lvl,
        spd: B.spd,
        el: B.el,
        poMax: (60 + lvl * 5) * (B.po || 1),
        ph: 0,
        idle: B.idle,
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
const impactAt = {
  spin: 0.42,
  bl3: 0.5,
  slam: 0.55,
  raise: 0.58,
  cast: 0.55,
  throw: 0.56,
  stomp: 0.58,
  leap: 0.95,
  fih: 0.54,
  sp1: 0.46,
  sp2: 0.5,
  fi1: 0.42,
  fi2: 0.42,
  rise: 0.5,
  parry: 0.25,
  gun: 0.3,
  swim: 0.3,
  charge: 0.3,
  kneel: 0.5,
  win: 0.25,
  guard: 0.5,
};
/** Begin a move. Speed scales with haste; captains get readable windups. */
function startMove(e, m, tgt) {
  if (tgt) {
    e.aim = angTo(e, tgt);
    e.tx = tgt.x;
    e.ty = tgt.y;
  }
  e.f = Math.cos(e.aim) >= 0 ? 1 : -1;
  e.mv = m;
  e.st = 'atk';
  e.t = 0;
  e.fired = 0;
  e.lunged = 0;
  e.hits = new Set();
  e.hs = (e.haste || 1) * (e.fx.slow > 0 ? 0.7 : 1);
  e.wd = (m.w + (e.feint || 0)) / e.hs;
  e.rc = m.r / e.hs;
  e.feint = 0;
  e.mTgt = tgt;
  if (m.tele && m.d > 0 && e.kind === 'boss' && m.w >= 0.3) {
    burst(e.x, e.y, 30, elOf(m).c, 4, 40, { g: 0 });
  }
  Snd.play(m.big ? 'heavy' : 'swing');
}
/** Everyone an attacker's shape touches. */
function inShape(e, m, x, y, dir, fn) {
  for (const v of R.ents) {
    if (!hostile(e, v)) continue;
    const dx = v.x - x,
      dy = (v.y - y) * 1.25,
      d = hypot(dx, dy) - v.rad;
    if (Math.abs(v.z - e.z) > 46) continue;
    let ok = false;
    if (m.k === 'line' || m.k === 'beam') {
      const c = Math.cos(dir),
        s = Math.sin(dir),
        u = dx * c + dy * s,
        w = Math.abs(-dx * s + dy * c);
      ok = u > -8 && u < m.rg + v.rad && w < (m.wd || 14) / 2 + v.rad;
    } else if (m.k === 'arc') ok = d < m.rg && (Math.abs(angDiff(dir, Math.atan2(dy, dx))) < rad2(m.a) / 2 || d < 4);
    else ok = d < (m.rad || m.rg);
    if (ok) fn(v);
  }
}
const powOf = (e, m) => e.atk * m.d * (e.might || 1);
const shot = (e, m, a, o) =>
  R.haz.push(
    Object.assign(
      {
        k: 'shot',
        own: e,
        m,
        x: e.x + Math.cos(a) * 14,
        y: e.y + Math.sin(a) * 10,
        z: 13 * (e.look ? e.look.scale || 1 : 1) + e.z * 0.6,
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
  inShape(e, { k: 'circle', rg: r }, x, y, 0, v => strike(e, v, m, x, y));
  breakProps(x, y, r);
}
/** Scenery that shatters under heavy blows. */
function breakProps(x, y, r) {
  propsIn(R.z, x - r - 10, y - r - 10, x + r + 10, y + r + 14, p => {
    if (p.brk && !p.gone && hypot(p.x - x, p.y - y) < r + 8) {
      p.gone = true;
      R.broken = R.broken || [];
      R.broken.push(p);
      burst(p.x, p.y, 14, ['#8a7a6a', '#c9b89a', '#5f5348'], 16, 120);
      Snd.play('stone');
      if (p.k !== 'pillar' && rnd() < 0.5) dropLoot(p.x, p.y, 1);
    }
  });
}

/** The active moment of a move. */
function fireMove(e, m) {
  const E = elOf(m),
    n = m.n || 1,
    T_ = e.mTgt && !e.mTgt.dead ? e.mTgt : null;
  if (m.el || m.big) Snd.play(E.s);
  if (m.quake) {
    shake(5);
    breakProps(e.x, e.y, 60);
    ringFx(e.x, e.y, 50, E.c);
  }
  if (m.d && (m.k === 'arc' || m.k === 'circle' || m.k === 'line') && !(e.kind === 'player' && m.el === 'shot')) {
    const x = e.x + (m.off ? Math.cos(e.aim) * m.off : 0),
      y = e.y + (m.off ? Math.sin(e.aim) * m.off * 0.8 : 0);
    if (m.k === 'line') R.haz.push({ k: 'thrust', e, x: e.x, y: e.y, z: e.z, dir: e.aim, rg: m.rg, wd: m.wd, t: 0, dur: 0.18, el: E });
    else if (!m.off) slash(e, m, e.aim);
    else {
      ringFx(x, y, m.rg, E.c);
      burst(x, y, 0, [E.c, E.c2, '#b9a88a'], 14, 130);
    }
    if (m.big && e.kind !== 'foe') {
      shake(m.d > 2 ? 5 : 2.5);
      breakProps(x, y, m.rg * 0.8);
    }
  }
  switch (m.k) {
    case 'arc':
    case 'line':
    case 'circle': {
      const x = e.x + (m.off ? Math.cos(e.aim) * m.off : 0),
        y = e.y + (m.off ? Math.sin(e.aim) * m.off * 0.8 : 0);
      let any = 0;
      inShape(e, m, x, y, e.aim, v => {
        if (strike(e, v, m, x, y)) any++;
      });
      if (hostile(e, R.p) && hypot(R.p.x - x, R.p.y - y) < m.rg + 34) perfect(R.p);
      if (m.heal) heal(e, e.max * m.heal);
      if (m.rg > 120) {
        flash(0.7, E.c);
        ringFx(e.x, e.y, m.rg, E.c);
      }
      if (e.kind === 'player' && any) onPlayerHit(m, any);
      break;
    }
    case 'plunge':
      break;
    case 'proj':
      for (let v = 0; v < (m.vol || 1); v++)
        for (let i = 0; i < n; i++) {
          const sp = rad2(m.spread || 0),
            a = e.aim + (n > 1 ? (m.spread >= 360 ? (i / n) * TAU + v * 0.2 : (i / (n - 1) - 0.5) * sp) : 0),
            s = { t: -v * 0.22 };
          shot(e, m, a, s);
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
      e.lp = { x0: e.x, y0: e.y, x1: s.x, y1: s.y, d: 0.62 / (e.kind === 'boss' ? e.pspd || 1 : 1) };
      e.inv = Math.max(e.inv, 0.3);
      Snd.play('jump');
      break;
    }
    case 'charge':
      e.st = 'charging';
      e.t = 0;
      e.hits = new Set();
      if (m.ifr) e.inv = m.dur;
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
        if (e.kind === 'boss') {
          e.after = { m: Object.assign({}, m, { k: 'arc', rg: 46, a: 200 }), t: 0.24 };
        } else {
          const mm = Object.assign({}, m, { k: 'circle', rg: 40 });
          slash(e, mm, e.aim);
          let any = 0;
          inShape(e, mm, e.x, e.y, e.aim, v => {
            if (strike(e, v, mm)) any++;
          });
          if (any && e.kind === 'player') onPlayerHit(m, any);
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
            look: Object.assign({}, e.look, { scale: 1.15 }),
            sty: 'blade',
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
        shot(e, Object.assign({}, m, { pierce: 1 }), a, { shp: 'wave', z: 5, dur: m.rg / m.sp });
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
      burst(e.x, e.y, 10, [E.c, E.c2], 20, 60, { g: -80 });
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
    case 'form':
      setForm(e, m.form, m.dur);
      break;
    case 'timestop':
      R.hush = m.dur;
      flash(0.6, '#6d52b8');
      ringFx(e.x, e.y, 260, E.c);
      break;
  }
  if (m.recoil) {
    e.vx -= Math.cos(e.aim) * m.recoil;
    e.vy -= Math.sin(e.aim) * m.recoil;
  }
  if (m.self) e.vz = m.self;
  if (m.hover) e.vz = Math.max(e.vz, 60);
}
const ringFx = (x, y, r, c) => R.haz.push({ k: 'fxring', x, y, r, t: 0, dur: 0.35, c });
const puff = (x, y, c) => burst(x, y, 12, [c, '#ffffff'], 16, 70, { g: -30 });
function heal(e, v) {
  v = Math.round(Math.min(v, e.max - e.hp));
  if (v > 0) {
    e.hp += v;
    num(e.x, e.y, 34, '+' + v, '#9df5a5');
  }
}

/* ---------- the hit itself ---------- */
/** Reward a dodge begun at the last instant. */
function perfect(v) {
  if (v.st !== 'dodge' || v.t >= TUNE.perfectWin || v.pd) return;
  v.pd = 1;
  G.st.perfect++;
  gainBreath(20);
  slowmo(0.25, G.shard === 'hush' ? 1.1 : 0.55);
  num(v.x, v.y, 40, 'Perfect!', '#c9f3ff', 1);
  Snd.play('hush');
  burst(v.x, v.y, 14, '#c9f3ff', 14, 90, { g: 0 });
  useXp('breath', 3);
}
/** Resolve one blow: dodge, parry, guard, then damage. Returns true if it connected. */
function strike(a, v, m, sx, sy, isShot) {
  if (v.dead || v.inv > 0 || R.cine) return false;
  const pl = v.kind === 'player',
    fromA = sx === undefined ? angTo(a, v) : hypot(v.x - sx, v.y - sy) < 3 ? angTo(a, v) : Math.atan2(v.y - sy, v.x - sx),
    E = elOf(m);
  if (v.st === 'dodge' && v.t < 0.27) {
    if (pl) perfect(v);
    return false;
  }
  if (v.buff && v.buff.iron && isShot) return 'reflect';
  if (v.st === 'guard' && Math.abs(angDiff(v.aim, fromA + Math.PI)) < 1.9) {
    if ((pl && v.t < TUNE.parryWin) || v.autoParry) {
      hitstop(0.09);
      shake(3);
      flash(0.18);
      Snd.play('parry');
      burst(v.x + Math.cos(v.aim) * 12, v.y + Math.sin(v.aim) * 9, 16, ['#fff', '#ffe08a'], 16, 170, { g: 0 });
      if (pl) {
        G.st.parry++;
        gainBreath(24);
        num(v.x, v.y, 40, 'Parry!', '#ffe08a', 1);
        v.counter = 0.7;
        useXp('breath', 3);
        quest('parry');
      }
      if (!isShot) {
        addPoise(a, a.kind === 'boss' ? a.poMax * 0.34 : 999, v);
        if (a.kind === 'boss') a.vx = Math.cos(fromA + Math.PI) * 90;
      }
      return isShot ? 'reflect' : false;
    }
    const dm = powOf(a, m) * 0.22 * (G && G.shard === 'thunderhead' && pl ? 1.2 : 1);
    v.hp = Math.max(1, v.hp - dm);
    v.gd = (v.gd === undefined ? 100 : v.gd) - m.d * 22;
    v.vx += Math.cos(fromA) * m.kb * 0.5;
    v.vy += Math.sin(fromA) * m.kb * 0.5;
    Snd.play('block');
    burst(v.x, v.y, 16, '#cfd6e0', 5, 80);
    if (v.gd <= 0) {
      v.gd = 60;
      setStagger(v, 0.9);
      num(v.x, v.y, 38, 'Guard broken', '#ff9d9d');
    }
    hitstop(0.03);
    return false;
  }
  if (!pl && v.guardP && v.st === 'idle' && v.alert && rnd() < v.guardP && !m.big) {
    v.st = 'guard';
    v.t = 0.3;
    v.guardFor = 0.5;
    Snd.play('block');
    burst(v.x, v.y, 16, '#cfd6e0', 5, 80);
    return false;
  }
  let d = powOf(a, m) * rnd.r(0.9, 1.1);
  const crit = rnd() < (a.crit || 0.06),
    W = a.kind === 'player' ? curWep() : null;
  if (crit) d *= 1.6;
  if (v.st === 'stagger') d *= TUNE.staggerMul;
  if (v.fx.chill > 0 && a.kind === 'player' && G.shard === 'frostwork') d *= 1.2;
  if (v.buff && v.buff.armor) d *= 1 - v.buff.armor;
  if (v.fx.mark > 0) d *= 1.2;
  if (W) {
    if (W.sp === 'giant' && (v.kind === 'boss' || v.cre)) d *= 1.3;
    if (W.sp === 'hollow') d *= 1 + (1 - a.hp / a.max) * 0.6;
  }
  if (pl) {
    d *= [0.6, 1, 1.4][G.opt.diff];
    if (G.shard === 'thornwright') {
      addFx(a, 'bleed', 3, v);
      if (m.el === 'kiln') d *= 1.5;
    }
  }
  v.hp -= d;
  v.flash = 0.09;
  if (pl) {
    R.untouched = false;
    G.st.taken += d;
    Snd.play('hurt');
    flash(0.22, '#a02c3c');
  } else Snd.play(m.big ? 'big' : 'hit');
  num(
    v.x,
    v.y,
    30 * (v.look ? v.look.scale || 1 : 1),
    Math.round(d),
    pl ? '#ff9d9d' : crit ? '#ffe08a' : a.kind === 'player' ? '#fff' : '#cfd6e0',
    crit || m.big,
  );
  burst(v.x, v.y, 16 + v.z, [E.c, E.c2], m.big ? 16 : 7, m.big ? 190 : 110);
  R.haz.push({ k: 'spark', x: v.x - Math.cos(fromA) * 4, y: v.y, z: v.z + 16, t: 0, dur: 0.13, big: m.big, c: E.c, a: fromA + rnd.r(-0.6, 0.6) });
  if (a.kind === 'player' || pl) {
    hitstop(m.big ? 0.085 : 0.038);
    shake(m.big ? 4 : 1.4);
  }
  const heavy = v.kind === 'boss' ? 0.04 : v.poMax > 40 ? 0.4 : 1,
    kb = (m.kb || 60) * heavy * (pl && G.shard === 'heron' ? 1.4 : 1);
  v.vx += Math.cos(fromA) * kb;
  v.vy += Math.sin(fromA) * kb * 0.8;
  if (E.burn) addFx(v, 'burn', 3, a);
  if (E.bleed) addFx(v, 'bleed', 3, a);
  if (E.slow) {
    addFx(v, 'slow', 2.4);
    addFx(v, 'chill', 3);
  }
  if (m.stun && v.kind !== 'boss') {
    addFx(v, 'stun', m.stun);
  } else if (m.stun) addPoise(v, v.poMax * 0.3, a);
  if (m.root) addFx(v, 'root', 0.6);
  if (v.hp <= 0) {
    die(v, a, m);
    return true;
  }
  if (pl) {
    if (!(v.st === 'atk' && v.mv && v.mv.big && G.shard === 'quarry') && v.st !== 'form') {
      if (m.lift || (m.d >= 1.6 && m.big)) {
        v.st = 'knock';
        v.vz = 130;
      } else v.st = 'hurt';
      v.t = 0;
      v.inv = 0.35;
      if (v.st === 'knock') v.inv = 0.9;
    }
    if (m.kb > 0) addPoise(v, 0, a);
  } else {
    v.alert = 1;
    v.lastHit = R.t;
    if (v.kind !== 'boss' && v.kind !== 'rival' && v.poMax < 40 && v.st !== 'knock') {
      if (m.lift) {
        v.vz = m.lift;
        v.st = 'air';
      } else if (m.big) {
        v.st = 'knock';
        v.vz = 110;
      } else if (v.z > 2) {
        v.vz = 95;
        v.st = 'air';
      } else v.st = 'hurt';
      v.t = 0;
      v.mv = null;
    }
    if (v.kind === 'boss') {
      v.mash = (v.mash || 0) + 1;
    }
    addPoise(v, (m.po || 0.8) * 8 * m.d * (W && W.sp === 'guardbreak' ? 2 : 1), a);
  }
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
  v.st = 'stagger';
  v.t = 0;
  v.stT = t;
  v.mv = null;
  v.hold = 0;
  v.after = null;
}
function addPoise(v, p, a) {
  if (v.st === 'stagger' || v.st === 'broken' || v.dead) return;
  v.po += p;
  if (v.po >= v.poMax && v.kind !== 'player') {
    v.po = 0;
    setStagger(v, v.kind === 'boss' ? TUNE.staggerT + 0.4 : 1.4);
    if (v.kind === 'boss') {
      num(v.x, v.y, 60, 'Staggered!', '#ffe08a', 1);
      Snd.play('big');
      shake(6);
      hitstop(0.12);
    }
  }
}

function die(v, a, m) {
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
  v.dead = true;
  v.st = 'dead';
  v.t = 0;
  v.vz = 120;
  v.hp = 0;
  v.vx += Math.cos(angTo(a, v)) * 90;
  if (v.cre || v.clone) burst(v.x, v.y, 14, v.clone ? ['#ffe9f7', '#f08fb8'] : ['#fff', '#8fe3c0', '#f2c14e'], 20, 130);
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
  if (v.camp !== undefined && a.team === 'player') R.campKills = (R.campKills || 0) + 1;
  if (a.team === 'player' && !v.noxp) onKill(v, m);
}
/** Bodies ease apart so nobody stands inside anybody. Heavier ones give less ground. */
const LOOSE = new Set(['leaping', 'charging', 'dodge', 'knock', 'air', 'dead', 'plunge']);
function separate(dt) {
  const L = [];
  for (const e of R.ents) if (!e.dead && !e.gone && !e.hidden && e.z < 14 && !LOOSE.has(e.st)) L.push(e);
  const mass = e => (e.kind === 'boss' ? 9 : e.pose === 'kneel' || e.job === 'smith' || e.job === 'merchant' ? 6 : e.kind === 'player' ? 3 : e.poMax > 40 ? 2 : 1);
  for (let i = 0; i < L.length; i++)
    for (let j = i + 1; j < L.length; j++) {
      const a = L[i],
        b = L[j],
        r = (a.rad + b.rad) * (a.kind === 'npc' && b.kind === 'npc' ? 1.25 : 0.95);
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
function updFighter(e, dt) {
  e.t += dt;
  e.at += dt * (e.fx.slow > 0 ? 0.7 : 1);
  if (e.flash > 0) e.flash -= dt;
  if (e.inv > 0) e.inv -= dt;
  if (e.counter > 0) e.counter -= dt;
  if (e.life !== undefined && !e.dead) {
    e.life -= dt;
    if (e.life <= 0) {
      e.dead = true;
      e.st = 'dead';
      e.gone = true;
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
      if ((k === 'burn' || k === 'bleed') && !e.dead) {
        e.dot = (e.dot || 0) + dt;
        if (e.dot > 0.5) {
          e.dot = 0;
          const d = Math.max(1, e.max * (e.kind === 'boss' ? 0.0035 : e.kind === 'player' ? 0.008 : 0.025));
          e.hp -= d;
          num(e.x, e.y, 26, Math.round(d), k === 'burn' ? '#ffb347' : '#ff7d8d');
          if (e.hp <= 0) die(e, (e.fxBy && e.fxBy[k]) || nature(e, k === 'burn' ? 'The fire' : 'The bleeding'), MV.bl1);
        }
      }
      if (k === 'burn' && rnd() < 0.3) part(e.x + rnd.r(-5, 5), e.y, rnd.r(4, 24), { vz: 40, c: rnd.pick(['#ffb347', '#e4472e']), l: 0.4 });
    }
  // gravity
  const fl = e.kind === 'player' && G.shard === 'heron' && e.vz < 0 ? 0.45 : 1;
  if (e.z > 0 || e.vz > 0) {
    e.vz -= TUNE.gravity * fl * dt;
    e.z += e.vz * dt;
    if (e.z <= 0) {
      e.z = 0;
      const imp = e.vz;
      e.vz = 0;
      landed(e, imp);
    }
  }
  // momentum
  const f = Math.exp(-(e.z > 0 ? 2.4 : e.st === 'dodge' ? 2 : 8.5) * dt);
  if (Math.abs(e.vx) + Math.abs(e.vy) > 2) {
    moveIn(R.z, e, e.vx * dt, e.vy * dt, e.z > 6 && e.kind === 'player' ? 'swim' : e.mode);
    e.vx *= f;
    e.vy *= f;
  }
  switch (e.st) {
    case 'atk': {
      const m = e.mv;
      if (!m) {
        e.st = 'idle';
        break;
      }
      if (!e.fired && e.t < e.wd && e.mTgt && e.kind !== 'player' && e.t < e.wd * 0.6) {
        e.aim += clamp(angDiff(e.aim, angTo(e, e.mTgt)), -2.6 * dt, 2.6 * dt);
        e.f = Math.cos(e.aim) >= 0 ? 1 : -1;
      }
      if (!e.fired && m.st && e.t > e.wd * 0.7 && !e.lunged) {
        e.lunged = 1;
        e.vx += Math.cos(e.aim) * m.st;
        e.vy += Math.sin(e.aim) * m.st * 0.8;
      }
      if (!e.fired && e.t >= e.wd) {
        e.fired = 1;
        e.lunged = 0;
        fireMove(e, m);
      }
      if (e.fired && e.st === 'atk' && e.t >= e.wd + e.rc + (e.hold || 0)) {
        e.st = 'idle';
        e.t = 0;
        e.hold = 0;
        if (m.chain && e.kind === 'boss') {
          const c = e.B.ph[e.ph].mv.find(q => q.nm === m.chain);
          if (c && rnd() < 0.85) startMove(e, c, R.p);
        }
      }
      break;
    }
    case 'leaping': {
      const L = e.lp,
        u = clamp(e.t / L.d, 0, 1);
      e.x = lerp(L.x0, L.x1, u);
      e.y = lerp(L.y0, L.y1, u);
      e.z = Math.sin(u * Math.PI) * 74;
      e.vz = 0;
      if (u >= 1) {
        e.z = 0;
        e.st = 'atk';
        e.t = e.wd + 0.01;
        const r = e.mv.rad || 50;
        strikeArea(e, e.mv, e.x, e.y, r);
        ringFx(e.x, e.y, r, elOf(e.mv).c);
        burst(e.x, e.y, 0, ['#cbb89a', elOf(e.mv).c], 26, 170);
        shake(8);
        Snd.play('big');
      }
      break;
    }
    case 'charging': {
      const m = e.mv,
        sp = m.sp * (e.pspd || 1);
      const hit = moveIn(R.z, e, Math.cos(e.aim) * sp * dt, Math.sin(e.aim) * sp * 0.85 * dt, e.mode);
      inShape(e, { k: 'circle', rg: e.rad + 8 }, e.x, e.y, 0, v => {
        if (!e.hits.has(v)) {
          e.hits.add(v);
          if (strike(e, v, m) && e.kind === 'player') onPlayerHit(m, 1);
        }
      });
      if (rnd() < 0.6) part(e.x, e.y, 2, { c: elOf(m).c, l: 0.4, vz: 20, s: 3 });
      if (m.trail && (e.trl = (e.trl || 0) + dt) > 0.07) {
        e.trl = 0;
        R.haz.push({
          k: 'zone',
          own: e,
          m: Object.assign({}, m, { d: 0.25, kb: 0, big: 0 }),
          x: e.x,
          y: e.y,
          t: 0,
          dur: 1.8,
          rad: 12,
          el: elOf(m),
          tick: 0.3,
          arm: 0.15,
        });
      }
      let brk = false;
      propsIn(R.z, e.x - 26, e.y - 22, e.x + 26, e.y + 22, p => {
        if (p.brk && !p.gone && p.k === 'pillar') brk = true;
      });
      if (brk) breakProps(e.x, e.y, 22);
      if ((hit || brk) && m.wallstun) {
        setStagger(e, 2.2);
        shake(9);
        Snd.play('big');
        num(e.x, e.y, 60, 'Crashed!', '#ffe08a', 1);
      } else if ((hit && e.t > 0.1) || e.t >= m.dur) {
        e.st = 'atk';
        e.t = e.wd + 0.01;
        e.fired = 1;
      }
      break;
    }
    case 'dodge':
      if (e.t > 0.36) {
        e.st = 'idle';
        e.pd = 0;
      }
      break;
    case 'hurt':
      if (e.t > 0.28) {
        e.st = 'idle';
        e.t = 0;
      }
      break;
    case 'stagger':
      if (e.t > e.stT) {
        e.st = 'idle';
        e.t = 0;
      }
      break;
    case 'parry':
      if (e.t > 0.25) e.st = 'idle';
      break;
    case 'land':
      if (e.t > 0.1) e.st = 'idle';
      break;
    case 'knock':
      if (e.z <= 0 && e.t > 0.45) {
        e.st = 'getup';
        e.t = 0;
      }
      break;
    case 'getup':
      if (e.t > 0.4) {
        e.st = 'idle';
        e.t = 0;
        if (e.kind === 'player') e.inv = 0.4;
      }
      break;
    case 'air':
      if (e.z <= 0) {
        e.st = 'getup';
        e.t = 0;
      }
      break;
    case 'guard':
      if (e.guardFor && e.t > e.guardFor + 0.3) {
        e.st = 'idle';
        e.guardFor = 0;
      }
      break;
  }
  if (e.after && (e.after.t -= dt) <= 0) {
    const m = e.after.m;
    e.after = null;
    if (e.st !== 'stagger') {
      slash(e, m, e.aim);
      inShape(e, m, e.x, e.y, e.aim, v => strike(e, v, m));
    }
  }
}
function landed(e, v) {
  if (e.st === 'plunge') {
    const m = MV.plunge;
    strikeArea(e, m, e.x, e.y, m.rg);
    ringFx(e.x, e.y, m.rg, '#fff');
    burst(e.x, e.y, 0, ['#cbb89a', '#fff'], 18, 150);
    shake(5);
    Snd.play('big');
    e.st = 'atk';
    e.mv = m;
    e.wd = 0;
    e.rc = m.r;
    e.fired = 1;
    e.t = 0;
    onPlayerHit(m, 1);
    return;
  }
  if (e.dead) {
    burst(e.x, e.y, 0, '#cbb89a', 6, 60);
    return;
  }
  if (e.st === 'knock' || e.st === 'air') {
    burst(e.x, e.y, 0, '#cbb89a', 8, 70);
    shake(1);
  } else if (e.kind === 'player') {
    if (v < -150) {
      Snd.play('land');
      burst(e.x, e.y, 0, '#cbb89a', 5, 50);
    }
    if (e.st === 'idle') {
      e.st = 'land';
      e.t = 0;
    }
    e.jumps = 0;
  }
}

/** Projectiles, blasts, rings and lingering ground. */
function updHaz(dt) {
  const keep = [];
  for (const h of R.haz) {
    h.t += dt;
    if (h.t < 0) {
      keep.push(h);
      continue;
    }
    const o = h.own,
      m = h.m;
    if (o && o.kind === 'boss' && (o.st === 'broken' || o.dead)) continue;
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
        }
        h.x += h.vx * dt;
        h.y += h.vy * dt;
        if (rnd() < 0.35) part(h.x, h.y, h.z, { c: rnd() < 0.5 ? h.el.c : h.el.c2, l: 0.25, s: 2 });
        let end = h.t > h.dur;
        const tt = typeAt(R.z, h.x, h.y);
        if (tt === T.ROCK || tt === T.WALL || tt === T.VOID || tt === T.CORAL) end = true;
        for (const q of R.haz) if (q.k === 'zone' && q.m.nullify && q.own.team !== o.team && dist(q, h) < q.rad) end = true;
        for (const v of R.ents) {
          if (end || !hostile(o, v) || h.hits.has(v) || Math.abs(v.z + 12 - h.z) > 30 || (h.wave && v.z > 10)) continue;
          if (hypot(v.x - h.x, v.y - h.y) < h.rad + v.rad) {
            h.hits.add(v);
            if (m.boom) {
              end = true;
              break;
            }
            const r = strike(o, v, m, h.x, h.y, true);
            if (r === 'reflect') {
              h.own = v;
              h.vx *= -1.2;
              h.vy *= -1.2;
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
            blast(o, Object.assign({}, m, { boom: 0 }), h.x, h.y, 0.01, m.boom);
            shake(3);
            Snd.play(h.el.s);
          } else burst(h.x, h.y, h.z, h.el.c, 5, 60);
          continue;
        }
        break;
      }
      case 'blast':
        if (!h.done && h.t >= h.delay) {
          h.done = 1;
          let any = 0;
          inShape(o, { k: 'circle', rg: h.rad }, h.x, h.y, 0, v => {
            if (v.z < 22 && strike(o, v, m, h.x, h.y)) any++;
          });
          if (any && o.kind === 'player') onPlayerHit(m, any);
          burst(h.x, h.y, 4, [h.el.c, h.el.c2], 12, 140);
          breakProps(h.x, h.y, h.rad * 0.6);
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
          inShape(o, { k: 'circle', rg: h.rad }, h.x, h.y, 0, v => {
            if (v.z > 14) return;
            if (m.d) strike(o, v, Object.assign({}, m, { kb: 0, big: 0, po: 0.3, root: m.root }), h.x, h.y);
            if (m.suck) {
              const a = angTo(v, h);
              v.vx += Math.cos(a) * 70;
              v.vy += Math.sin(a) * 60;
            }
          });
        }
        if (rnd() < 0.5) part(h.x + rnd.r(-1, 1) * h.rad, h.y + rnd.r(-0.8, 0.8) * h.rad, 0, { vz: 30, c: rnd() < 0.5 ? h.el.c : h.el.c2, l: 0.5 });
        break;
      case 'beam':
        h.x = o.x;
        h.y = o.y;
        h.dir += h.sw * dt;
        if (o.kind === 'player') h.dir = o.aim;
        if (o.st === 'stagger' || o.dead) continue;
        if ((h.tick += dt) > 0.13) {
          h.tick = 0;
          shake(1.5);
          let any = 0;
          inShape(o, m, o.x, o.y, h.dir, v => {
            if (strike(o, v, Object.assign({}, m, { kb: 40, big: 0 }), o.x, o.y)) any++;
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
      case 'orbit':
        h.a += 4.4 * dt;
        h.x = o.x + Math.cos(h.a) * h.rg;
        h.y = o.y + Math.sin(h.a) * h.rg * 0.75;
        for (const v of R.ents)
          if (hostile(o, v) && hypot(v.x - h.x, v.y - h.y) < 9 + v.rad && !(h.tick[v.id] > R.t)) {
            h.tick[v.id] = R.t + 0.4;
            if (strike(o, v, m, o.x, o.y)) onPlayerHit(m, 1);
          }
        break;
    }
    if (h.k === 'ball' ? !h.done : h.t < h.dur) keep.push(h);
  }
  R.haz = keep.concat(R.haz.filter(h => h.t === 0 && !keep.includes(h)));
}

/* ---------- foe and ally brains ---------- */
const nearestFoe = (e, r) => {
  let b = null,
    bd = r;
  for (const v of R.ents)
    if (hostile(e, v) && !(v.st === 'down')) {
      const d = dist(e, v);
      if (d < bd) {
        bd = d;
        b = v;
      }
    }
  return b;
};
const CRE_MV = {
  crab: { an: 'bl1', k: 'arc', w: 0.5, r: 0.5, d: 1, rg: 26, a: 160, kb: 80, tele: 1 },
  wolf: { an: 'charge', k: 'charge', w: 0.5, r: 0.5, dur: 0.34, sp: 300, d: 1.1, kb: 120, tele: 1 },
  wisp: { an: 'cast', k: 'proj', w: 0.6, r: 0.6, n: 3, spread: 40, sp: 120, rad: 6, d: 0.8, kb: 40, home: 1, tele: 1 },
  golem: { an: 'slam', k: 'circle', w: 0.85, r: 0.8, d: 1.8, rg: 40, off: 20, kb: 220, big: 1, quake: 1, tele: 1 },
  jelly: { an: 'cast', k: 'circle', w: 0.7, r: 0.7, d: 1, rg: 44, kb: 90, tele: 1 },
  shark: { an: 'charge', k: 'charge', w: 0.5, r: 0.4, dur: 0.5, sp: 330, d: 1.2, kb: 140, tele: 1 },
};
/** Slow a style's move down into something a person can read and answer. */
const foeMv = (e, k) => {
  const key = k + (e.el || '') + (e.kind === 'ally' || e.kind === 'crew' ? 'a' : '');
  foeMv.c = foeMv.c || {};
  const fast = /a$/.test(key) && (e.kind === 'ally' || e.kind === 'crew');
  return (
    foeMv.c[key] ||
    (foeMv.c[key] = Object.assign({}, MV[k], {
      w: fast ? MV[k].w : MV[k].w * 1.7 + 0.24,
      r: MV[k].r + (fast ? 0.1 : 0.3),
      tele: fast ? 0 : 1,
      d: Math.min(MV[k].d, 1.9),
      kb: Math.min(MV[k].kb, 160),
      sp: MV[k].sp ? MV[k].sp * (fast ? 1 : 0.55) : undefined,
      el: MV[k].el || e.el,
      life: MV[k].life ? MV[k].life * 2 : undefined,
    }))
  );
};
const CASTM = [
  { nm: 'Peal', an: 'cast', k: 'proj', w: 0.7, r: 0.6, n: 3, spread: 36, sp: 130, rad: 7, d: 0.9, kb: 60, tele: 1 },
  { nm: 'Toll', an: 'raise', k: 'ring', w: 0.9, r: 0.7, n: 1, sp: 130, rg: 90, d: 1.1, kb: 120, tele: 1 },
];
function pickMove(e, d) {
  if (e.cre) return CRE_MV[e.cre];
  if (e.sty === 'cast') return Object.assign({}, CASTM[d < 60 ? 1 : 0], { el: e.el });
  const S = STYLE[e.sty] || STYLE.blade;
  if (e.rng && d > 50) return foeMv(e, e.sty === 'gun' ? (rnd() < 0.3 ? 'guh' : 'gu1') : S.l[0]);
  const r = rnd();
  return foeMv(e, r < 0.22 ? S.h : S.l[(e.step = ((e.step || 0) + 1) % S.l.length)]);
}
const reach = m => (m.k === 'charge' ? 130 : m.k === 'proj' ? 150 : m.k === 'ring' ? 70 : (m.rg || 40) + (m.off || 0) * 0.5 - 4 + (m.st || 0) * 0.06);
function walkTo(e, x, y, sp, dt) {
  const a = Math.atan2(y - e.y, x - e.x) + (e.side || 0);
  if (e.fx.root > 0) return;
  const s = sp * (e.fx.slow > 0 ? 0.55 : 1) * (e.haste || 1),
    x0 = e.x,
    y0 = e.y;
  moveIn(R.z, e, Math.cos(a) * s * dt, Math.sin(a) * s * 0.85 * dt, e.mode);
  const mvd = hypot(e.x - x0, e.y - y0);
  if (mvd < s * dt * 0.3) {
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
let tokens = 0;
function aiFoe(e, dt) {
  if (e.fx.stun > 0 || e.st !== 'idle' || (R.hush > 0 && e.team !== 'player')) return;
  if (e.peace) {
    idleWander(e, dt);
    return;
  }
  const lit = G.shard === 'lantern' ? 60 : 0,
    t =
      e.tgt && !e.tgt.dead && hostile(e, e.tgt) && e.tgt.st !== 'down' && dist(e, e.tgt) < 320
        ? e.tgt
        : (e.tgt = nearestFoe(e, e.alert ? 300 : 135 + lit));
  if (!t) {
    e.alert = 0;
    if (dist(e, { x: e.hx, y: e.hy }) > 60) goTo(e, e.hx, e.hy, e.spd * 0.6, dt);
    else idleWander(e, dt);
    return;
  }
  if (!e.alert) {
    e.alert = 1;
    if (t.kind === 'player') {
      num(e.x, e.y, 40, '!', '#ffe08a', 1);
      if (e.look && rnd() < 0.35) say(e, foeBark(e));
      for (const q of R.ents)
        if (q.kind === 'foe' && q.team === e.team && dist(q, e) < 110) {
          q.alert = 1;
        }
    }
    e.think = rnd.r(0.2, 0.7);
  }
  const d = dist(e, t);
  e.f = t.x > e.x ? 1 : -1;
  e.lockF = 1;
  e.think -= dt;
  const m = e.next || (e.next = pickMove(e, d)),
    rc = reach(m),
    far = e.rng && !e.cre ? 95 : 0;
  if (d < 90 && e.look && e.hp > e.max * 0.2 && t.st === 'atk' && t.kind === 'player' && often(0.36, dt)) {
    e.vx = -e.f * 210;
    e.st = 'dodge';
    e.t = 0;
    return;
  }
  if (d < rc && e.think <= 0 && (t.kind !== 'player' || tokens < 2 + (G.opt.diff > 1 ? 1 : 0))) {
    startMove(e, m, t);
    e.next = null;
    e.think = rnd.r(0.7, 1.6) / (G.opt.diff === 2 ? 1.4 : 1);
    if (t.kind === 'player') tokens++;
  } else if (e.think <= 0 && d >= rc) goTo(e, t.x, t.y, e.spd, dt);
  else {
    const a = angTo(t, e) + (e.id % 2 ? 0.5 : -0.5),
      r = Math.max(far, 58);
    if (d < r - 12 || d > r + 26) goTo(e, t.x + Math.cos(a) * r, t.y + Math.sin(a) * r * 0.8, e.spd * 0.75, dt);
    else walkTo(e, t.x + Math.cos(a) * r, t.y + Math.sin(a) * r * 0.8, e.spd * 0.35, dt);
  }
  e.lockF = 0;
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
const foeBark = e =>
  rnd.pick(
    {
      pirate: [G.bounty > 20000 ? 'That is ' + G.name + '! Think of the MONEY!' : 'Fresh coat! Mind the blood!', 'Wrong beach, friend.', 'Oi!'],
      ledger: ['Halt. Form 12. Halt.', G.bounty > 5000 ? 'Subject matches the poster!' : 'Papers!', 'You are in arrears!'],
      choir: ['The hour comes.', 'Listen...', 'You carry it. We can hear it.'],
      beast: ['...'],
    }[e.fac] || ['Hm.'],
  );

/* ---------- captains ---------- */
/** Pick a move the way a fighter would: by range, by what the player keeps doing, never the same twice. */
function aiBoss(e, dt) {
  if (e.st !== 'idle' || R.hush > 0) return;
  const t = nearestFoe(e, 420) || R.p;
  if (e.peace || !t || t.dead) return;
  const P_ = e.B.ph[e.ph],
    d = dist(e, t);
  e.pspd = P_.spd * (G.opt.diff === 2 ? 1.1 : G.opt.diff === 0 ? 0.88 : 1);
  e.haste = e.pspd;
  e.f = t.x > e.x ? 1 : -1;
  e.lockF = 1;
  e.think -= dt;
  if (e.mash >= 5 && e.ph < 2) {
    e.mash = 0;
    if (rnd() < 0.6) {
      const a = angTo(t, e);
      e.vx = Math.cos(a) * 300;
      e.vy = Math.sin(a) * 240;
      e.st = 'dodge';
      e.t = 0;
      e.think = 0.12;
      Snd.play('dodge');
      return;
    }
  }
  if (e.think <= 0) {
    let best = null,
      bs = -1;
    const H = R.habit,
      tot = H.dodge + H.guard + 1;
    for (const m of P_.mv) {
      let s = rnd() * 1.2 + 0.4;
      const rr = /proj|rain|wall|grid|wave|beam|pull|crawl/.test(m.k)
        ? 240
        : m.k === 'ring'
          ? 110
          : /leap|blink|charge/.test(m.k)
            ? m.rg || 170
            : reach(m) + 14;
      if (d > rr) s -= 1.1;
      if (/leap|charge|blink|pull/.test(m.k) && d > 90) s += 0.7;
      if (m.nm === e.last) s -= 1;
      if (m.k === 'summon' && R.ents.filter(q => q.minion === e.id && !q.dead).length >= (m.cap || 4)) s = -9;
      if (m.k === 'clone' && R.ents.filter(q => q.clone && !q.dead).length) s = -9;
      if (m.heal && (e.hp > e.max * 0.55 || e.healed > R.t)) s = -9;
      if (H.guard / tot > 0.5 && /pull|ring|zone|leap/.test(m.k)) s += 0.5;
      if (H.dodge / tot > 0.55 && /rain|beam|grid|wall/.test(m.k)) s += 0.4;
      if (s > bs) {
        bs = s;
        best = m;
      }
    }
    if (bs < 0.1 && d > 70) {
      goTo(e, t.x, t.y, e.spd * P_.spd * 1.3, dt);
      e.lockF = 0;
      return;
    }
    if (best.heal) e.healed = R.t + 22;
    e.last = best.nm;
    if (H.dodge / tot > 0.55 && rnd() < 0.35) e.feint = 0.24;
    startMove(e, best, t);
    R.moveName = { s: best.nm, t: 1.3 };
    e.think = rnd.r(0.45, 1.15) / e.pspd;
  } else {
    const a = angTo(t, e) + Math.sin(R.t * 0.7 + e.id) * 0.9,
      r = e.ph === 0 ? 84 : 58;
    walkTo(e, t.x + Math.cos(a) * r, t.y + Math.sin(a) * r * 0.8, e.spd * P_.spd * (d > 130 ? 1.35 : 0.7), dt);
  }
  e.lockF = 0;
}
function bossPhase(e) {
  const n = e.B.ph[e.ph + 1];
  if (n && e.hp / e.max <= n.hp && !R.cine) {
    e.ph++;
    e.po = 0;
    R.haz = R.haz.filter(h => !(h.own === e));
    phaseCine(e, n);
    return true;
  }
  return false;
}

/* ---------- cinematics: generator scripts that yield seconds ---------- */
function runCine(gen, o = {}) {
  const g = gen();
  R.cine = Object.assign({ g, wait: 0, t: 0 }, o);
  In.clear();
  stepCine(0);
}
function stepCine(dt) {
  const c = R.cine;
  if (!c) return;
  c.t += dt;
  c.wait -= dt;
  if (c.skip && c.can) c.wait = Math.min(c.wait, 0.05);
  let n = 0;
  while (R.cine === c && c.wait <= 0 && n++ < 50) {
    const r = c.g.next();
    if (r.done) {
      if (R.cine === c) R.cine = null;
      R.focus = null;
      R.zoomT = 1;
      UI.bars(false);
      UI.card(null);
      break;
    }
    c.wait = r.value;
  }
}
const bossMood = e => ({
  id: 'b' + e.bid,
  root: 73 + (strHash(e.bid) % 7) * 6,
  scale: SC[['min', 'phr', 'dor'][strHash(e.bid) % 3]],
  bpm: 128 + (strHash(e.bid) % 5) * 6,
  prog: [0, 0, 5, 4],
  lead: 'square',
  dens: 0.45,
});
/** Name card, two lines of character, then the fight. */
function bossIntro(e, after) {
  const rec = bossRec(e.bid),
    L =
      rec.met && e.B.again
        ? e.B.again
        : rec.met
          ? ['Again? ' + (rec.beat ? 'I still have the scar.' : 'You left in such a hurry last time.')]
          : e.B.intro;
  rec.met++;
  R.boss = e;
  e.peace = true;
  R.untouched = true;
  e.f = R.p.x > e.x ? 1 : -1;
  runCine(
    function* () {
      UI.bars(true);
      R.focus = e;
      R.zoomT = 1.5;
      Snd.music(null, 0);
      yield 0.7;
      Snd.play('bell');
      e.pose = 'idle_proud';
      UI.card({ a: e.n, b: e.B.t, c: `Level ${e.lvl}` });
      shake(4);
      yield 1.5;
      for (const s of L) {
        UI.sub(e.n, s);
        yield Math.max(1.7, s.length * 0.05);
      }
      UI.sub();
      UI.card(null);
      e.pose = 'raise';
      e.at = 0;
      R.zoomT = 1.8;
      Snd.play('roar');
      shake(9);
      ringFx(e.x, e.y, 90, elOf({ el: e.el }).c);
      burst(e.x, e.y, 20, [EL[e.el].c, EL[e.el].c2], 40, 200, { g: 0 });
      yield 0.9;
      e.pose = null;
      e.peace = false;
      e.alert = 1;
      Snd.music(bossMood(e), 0.5);
      if (after) after();
    },
    { can: 1 },
  );
}
function phaseCine(e, n) {
  runCine(
    function* () {
      UI.bars(true);
      R.focus = e;
      R.zoomT = 1.7;
      e.st = 'idle';
      e.pose = 'kneel';
      e.at = 0;
      e.mv = null;
      hitstop(0.15);
      R.impact = 0.12;
      Snd.play('big');
      yield 0.55;
      UI.sub(e.n, n.line);
      yield 1.2;
      e.pose = 'raise';
      e.at = 0;
      yield 0.5;
      flash(0.8, EL[e.el].c);
      shake(12);
      Snd.play('roar');
      Snd.play(EL[e.el].s);
      for (let i = 1; i < 4; i++) ringFx(e.x, e.y, 60 * i, EL[e.el].c);
      burst(e.x, e.y, 16, [EL[e.el].c, EL[e.el].c2, '#fff'], 60, 260, { g: 0 });
      breakProps(e.x, e.y, 90);
      e.aura = e.ph;
      if (n.set) setPiece(n.set, e);
      const a = angTo(e, R.p);
      if (dist(e, R.p) < 90) {
        R.p.vx = Math.cos(a) * 320;
        R.p.vy = Math.sin(a) * 260;
      }
      yield 0.8;
      UI.sub();
      e.pose = null;
      e.think = 0.3;
      Snd.music(bossMood(e), clamp(0.55 + e.ph * 0.22, 0, 1));
    },
    { can: 1 },
  );
}
/** Arena changes when a captain escalates. */
function setPiece(k, e) {
  R.set = { k, x: e.hx, y: e.hy, t: 0 };
  if (k === 'storm' || k === 'snow') R.wxForce = k;
}
/** Out of phases: the captain drops to one knee and the finish is yours to take. */
function bossDown(e, a) {
  if (e.st === 'broken' || e.gone || e.felled) return;
  const rec = bossRec(e.bid);
  if (e.ph < e.B.ph.length - 1) {
    e.hp = Math.max(1, e.max * e.B.ph[e.ph + 1].hp);
    bossPhase(e);
    return;
  }
  if (R.duel === 'ambush' && e.B.legend && !rec.esc && !rec.beat) {
    e.hp = 1;
    bossEscape(e);
    return;
  }
  e.hp = 1;
  e.felled = true;
  e.fx = {};
  e.st = 'broken';
  e.t = 0;
  e.mv = null;
  R.haz = [];
  for (const q of R.ents)
    if (q.minion === e.id || q.clone) {
      q.dead = true;
      q.st = 'dead';
      q.t = 0;
      q.hp = 0;
    }
  slowmo(0.2, 0.9);
  R.impact = 0.15;
  shake(10);
  Snd.play('big');
  Snd.play('bell');
  UI.prompt('finish');
}
function bossEscape(e) {
  const rec = bossRec(e.bid);
  rec.esc++;
  rec.up += 1;
  runCine(function* () {
    UI.bars(true);
    R.focus = e;
    R.zoomT = 1.6;
    e.st = 'idle';
    e.pose = 'kneel';
    yield 0.8;
    UI.sub(
      e.n,
      rnd.pick([
        'Not here. Not like this. You will see me again.',
        'Ha! Good. GOOD. Keep that arm warm for me.',
        'I will remember the exact shape of that.',
      ]),
    );
    yield 2;
    UI.sub();
    puff(e.x, e.y, EL[e.el].c);
    burst(e.x, e.y, 10, ['#fff', '#8a8a9a'], 40, 140, { g: -20 });
    Snd.play('wind');
    e.gone = e.dead = true;
    R.boss = null;
    R.duel = null;
    yield 0.6;
    giveXp(e.lvl * 60);
    addNews('escape', { who: e.n, isl: hereIsl() });
    toast(e.n + ' slipped away. They will come back stronger.');
  });
}

const FINISH = {
  blade: ['bl1', 'bl2', 'spin', 'bl3'],
  heavy: ['hv', 'spin', 'slam'],
  spear: ['sp1', 'sp2', 'sp1'],
  fists: ['fi1', 'fi2', 'fi3', 'fih'],
  gun: ['gun', 'bl2', 'gun'],
};
/** The finisher: style-specific strikes, silhouettes, a named last blow. */
function finishBoss(e) {
  const p = R.p,
    k = G.wk(),
    S = G.shard && SHARDS[G.shard],
    E = S ? EL[S.el] : EL.steel,
    seq = FINISH[k].map(x => (x === 'hv' ? 'bl3' : x)),
    last = S ? S.u.nm : { blade: 'Slack Water', heavy: 'Harbour Bell', spear: 'Keel to Crown', fists: 'Last Orders', gun: 'Paid in Full' }[k];
  UI.prompt(null);
  G.st.finish++;
  runCine(function* () {
    UI.bars(true);
    R.focus = e;
    R.zoomT = 1.9;
    Snd.music(null, 0);
    const side = p.x < e.x ? -1 : 1;
    p.st = 'idle';
    p.z = 0;
    e.st = 'idle';
    e.pose = 'kneel';
    p.x = e.x + side * 90;
    p.y = e.y + 2;
    p.f = -side;
    p.pose = STANCES[G.look.stance | 0];
    yield 0.5;
    UI.sub(G.name, rnd.pick(['This is the part they put in the paper.', 'Count to one.', 'You fought well. I fought LAST.', 'Tide is turning.']));
    yield 1.5;
    UI.sub();
    let i = 0;
    for (const a of seq) {
      const s2 = i % 2 ? 1 : -1;
      puff(p.x, p.y, E.c);
      p.x = e.x + side * s2 * -1 * (30 - i * 2);
      p.y = e.y + (i - 1) * 6;
      p.f = p.x < e.x ? 1 : -1;
      p.pose = a;
      p.at = 0;
      e.pose = 'hurt';
      e.at = 0;
      yield 0.16;
      R.impact = 0.07;
      hitstop(0.05);
      shake(6);
      Snd.play('hit');
      Snd.play(E.s);
      R.haz.push({ k: 'slash', e: p, x: p.x, y: p.y, z: 8, dir: p.f > 0 ? 0 : Math.PI, a: 3, rg: 52, t: 0, dur: 0.22, el: E });
      burst(e.x, e.y, 20, [E.c, E.c2, '#fff'], 16, 190);
      yield 0.2 - i * 0.015;
      i++;
    }
    puff(p.x, p.y, E.c);
    p.x = e.x + side * 70;
    p.y = e.y;
    p.f = -side;
    p.pose = 'raise';
    p.at = 0;
    e.pose = 'stagger';
    UI.card({ a: last, b: G.title ? titleName(G.title) : STYLE[k].n, fin: 1 });
    slowmo(0.35, 1.1);
    yield 0.85;
    R.impact = 0.3;
    flash(1, E.c);
    shake(18);
    Snd.play('big');
    Snd.play('cannon');
    Snd.play(E.s);
    p.x = e.x - side * 50;
    p.pose = seq[seq.length - 1];
    p.at = ANIM[p.pose].d * 0.6;
    p.f = -side;
    for (let q = 1; q < 6; q++) ringFx(e.x, e.y, q * 34, q % 2 ? E.c : '#fff');
    burst(e.x, e.y, 16, [E.c, E.c2, '#fff'], 90, 320);
    breakProps(e.x, e.y, 150);
    R.haz.push({ k: 'thrust', e: p, x: e.x + side * 110, y: e.y, z: 0, dir: side > 0 ? Math.PI : 0, rg: 230, wd: 26, t: 0, dur: 0.45, el: E });
    slowmo(0.18, 1);
    yield 0.5;
    e.pose = 'knock';
    e.at = 0;
    e.vz = 210;
    e.vx = -side * 150;
    yield 1;
    e.pose = 'dead';
    e.at = 9;
    UI.card(null);
    p.pose = 'win';
    p.at = 0;
    R.focus = p;
    R.zoomT = 1.5;
    Snd.play('level');
    yield 1.6;
    R.focus = e;
    e.pose = 'kneel';
    UI.sub(e.n, e.B.win);
    yield Math.max(2, e.B.win.length * 0.05);
    UI.sub();
    p.pose = null;
    bossResolve(e);
  });
}
