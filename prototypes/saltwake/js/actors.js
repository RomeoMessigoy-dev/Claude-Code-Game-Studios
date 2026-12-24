/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake actors: player control, crew, townsfolk, rival. */
'use strict';
const curWep = () => WEAPONS[(G.weps[G.eq[G.cur]] || G.weps[0]).id];
const curWepS = () => G.weps[G.eq[G.cur]] || G.weps[0];
const attachG = () => {
  Object.defineProperty(G, 'wk', { value: () => (curWep().k === 'staff' ? 'spear' : curWep().k), enumerable: false, configurable: true });
};
const hasRole = r => G.crew.some(c => (CREW[c.id] ? CREW[c.id].role === r && !c.away : c.role === r && !c.away));
const crewDef = c => CREW[c.id] || c.def;
const hereIsl = () => R.isl || (R.z && R.z.isle) || null;
const inTown = () => R.z.kind === 'world' && R.isl && !ISLES[R.isl].small && dist(R.p, WORLD.info[R.isl].spots.town) < 190;

/** Recompute the player's numbers from level, gear, mastery, shard and crew. */
function derive() {
  const p = R.p,
    W = curWep(),
    up = curWepS().up | 0,
    m = G.mast[G.wk()] | 0,
    sh = G.shard && G.shards[G.shard];
  let hp = TUNE.hp(G.lvl) * (1 + (G.flags.hpUp || 0) * 0.06),
    at = TUNE.atk(G.lvl) * W.dmg * (1 + up * 0.08) * (1 + m * 0.025);
  if (hasRole('Cook')) hp *= 1.1;
  if (hasRole('Duellist')) at *= 1.06;
  if (G.shard === 'ursine') hp *= 1.15;
  if (G.shard === 'mirror') hp *= 0.9;
  if (sh && sh.lv >= 10) {
    hp *= 1.08;
    at *= 1.08;
  }
  const fr = p.max ? p.hp / p.max : 1;
  p.max = Math.round(hp);
  p.hp = Math.max(1, Math.round(p.max * fr));
  p.atk = at;
  p.lvl = G.lvl;
  p.haste0 = W.spd * (W.sp === 'quick' ? 1.05 : 1);
  if (!(p.hasteT > 0)) p.haste = p.haste0;
  p.crit = 0.06 + m * 0.008;
  p.n = G.name;
  if (!p.form) {
    const w = W.look;
    G.look.wpn = w;
    if (p.look !== G.look) p.look = G.look;
  }
  p.idle = STANCES[G.look.stance | 0];
}
function gainBreath(v) {
  const p = R.p;
  p.br = clamp((p.br || 0) + v * (hasRole('Musician') ? 1.3 : 1) * (G.shard === 'frostwork' && R.wx.k === 'heat' ? 0.7 : 1), 0, TUNE.breathMax);
}
/** Mastery grows from use, never from menus. */
function useXp(k, v) {
  const M = G.mast,
    X_ = G.mx;
  X_[k] = (X_[k] || 0) + v * (hereIsl() === 'hermit' ? 1.5 : 1);
  const need = 30 + (M[k] | 0) * 26;
  if (X_[k] >= need && (M[k] | 0) < 15) {
    X_[k] -= need;
    M[k] = (M[k] | 0) + 1;
    toast(`${k === 'breath' ? 'Breath' : STYLE[k].n} mastery ${M[k]}`);
    Snd.play('level');
    if (k !== 'breath' && [3, 6, 10].includes(M[k]))
      toast(
        {
          3: 'Learned: jump mid-combo to launch foes higher',
          6: 'Learned: light chain gains a finishing wave',
          10: 'Learned: heavy attacks cannot be interrupted',
        }[M[k]],
      );
    derive();
  }
}
function shardXp(v) {
  const s = G.shard && G.shards[G.shard];
  if (!s || s.lv >= 10) return;
  s.xp += v;
  const need = 18 + s.lv * 13;
  if (s.xp >= need) {
    s.xp -= need;
    s.lv++;
    toast(`${SHARDS[G.shard].n} mastery ${s.lv}`);
    Snd.play('level');
    if (s.lv === 10) awaken();
    derive();
  }
}
function awaken() {
  const S = SHARDS[G.shard],
    E = EL[S.el];
  runCine(function* () {
    UI.bars(true);
    R.focus = R.p;
    R.zoomT = 1.9;
    R.p.pose = 'raise';
    R.p.at = 0;
    Snd.play('bell');
    UI.card({ a: S.n + ' awakens', b: 'It has stopped being something you carry.' });
    for (let i = 0; i < 8; i++) {
      ringFx(R.p.x, R.p.y, 20 + i * 16, E.c);
      burst(R.p.x, R.p.y, 14, [E.c, E.c2], 20, 200, { g: 0 });
      shake(5);
      yield 0.22;
    }
    flash(0.9, E.c);
    yield 1.2;
    UI.card(null);
    R.p.pose = null;
    addNews('awaken', { shard: S.n });
  });
}
function giveXp(v) {
  v = Math.round(v * (G.shard === 'inkwell' ? 1.2 : 1));
  G.xp += v;
  let up = 0;
  while (G.xp >= TUNE.xp(G.lvl) && G.lvl < 50) {
    G.xp -= TUNE.xp(G.lvl);
    G.lvl++;
    up++;
  }
  if (up) {
    derive();
    R.p.hp = R.p.max;
    toast(`Level ${G.lvl}`, 'big');
    Snd.play('level');
    burst(R.p.x, R.p.y, 10, ['#ffe08a', '#fff'], 34, 120, { g: -60 });
    for (const c of G.crew) c.lv = Math.max(c.lv, G.lvl - 3);
  }
}
const coinMul = () => (hasRole('Quartermaster') ? 1.2 : 1) * (G.shard === 'magpie' ? 1.25 : 1);
function giveCoin(v) {
  v = Math.round(v * coinMul());
  G.coin += v;
  G.st.coin += v;
  Snd.play('coin');
  if (R.p) num(R.p.x, R.p.y, 44, '+' + v, '#f2c14e');
}
function dropLoot(x, y, lvl, n = 1) {
  for (let i = 0; i < n; i++)
    R.haz.push({ k: 'coin', x, y, z: 8, vx: rnd.r(-60, 60), vy: rnd.r(-40, 40), t: 0, dur: 14, v: Math.round(rnd.r(3, 7) + lvl * 1.4) });
}

/** Rewards and consequences for a defeated foe. */
function onKill(v, m) {
  if (v.sparring) return;
  giveXp(9 + v.lvl * 7 * (v.elite ? 2.5 : 1));
  dropLoot(v.x, v.y, v.lvl, v.elite ? 5 : rnd.i(1, 2));
  G.st.kills++;
  useXp(G.wk(), 2);
  if (m && SHARDS[G.shard] && m.el === SHARDS[G.shard].el) shardXp(2);
  if (v.fac === 'ledger') {
    G.st.ledger++;
    addBounty(40 + v.lvl * 14, 'ledger');
    rep('ledger', -2);
    rep('pirate', 0.5);
  } else if (v.fac === 'pirate') {
    rep('free', 0.6);
    rep('pirate', -0.5);
    if (v.elite) addBounty(60 + v.lvl * 20, 'pirate');
  } else if (v.fac === 'choir') rep('choir', -1);
  quest('kill', { type: v.type, fac: v.fac, isl: hereIsl(), elite: !!v.elite, tag: v.tag });
  if (v.tag) tagKilled(v);
}
function onPlayerHit(m, n) {
  const p = R.p;
  R.combo += n;
  R.comboT = TUNE.comboDrop;
  if (R.combo > G.st.combo) G.st.combo = R.combo;
  // one blow of a flurry is worth less than a whole swing
  const w = n * clamp(m.d || 1, 0.3, 1);
  p.ult = clamp((p.ult || 0) + 2.2 * w, 0, 100);
  gainBreath(1.2 * w);
  const W = curWep(),
    S = G.shard && SHARDS[G.shard];
  if (W.sp === 'leech') heal(p, p.max * 0.012 * w);
  useXp(G.wk(), 0.35 * w);
  if (S && m.el === S.el) shardXp(0.6 * w);
  const t = R.vic && !R.vic.dead ? R.vic : nearestFoe(p, 70);
  if (t) {
    if (W.sp === 'burn' || (G.shard === 'kiln' && m.big)) addFx(t, 'burn', 3, p);
    if (W.sp === 'bleed') addFx(t, 'bleed', 3, p);
    if (W.sp === 'slow' || W.sp === 'frost') {
      addFx(t, 'slow', 1.6);
      addFx(t, 'chill', 2);
    }
    if (W.sp === 'storm' && rnd() < 0.4 && m.k !== 'chain') fireMove(p, { k: 'chain', el: 'storm', rg: 80, n: 2, d: 0.4, kb: 10 });
  }
  if (G.shard === 'thunderhead' && R.combo % 5 === 0 && t && m.el !== 'storm') blast(p, { k: 'rain', d: 0.8, kb: 40, el: 'storm' }, t.x, t.y, 0.05, 22);
  if (W.sp === 'bell' && m.big && !m.echo)
    R.haz.push({
      k: 'ring',
      own: p,
      m: { k: 'ring', d: 0.7, kb: 90, sp: 240, el: 'bell', echo: 1 },
      x: p.x,
      y: p.y,
      t: 0,
      r: 10,
      dur: 0.4,
      el: EL.bell,
      hits: new Set(),
    });
  if (G.shard === 'drumskin' && R.combo >= 10) {
    p.haste = p.haste0 * 1.2;
    p.hasteT = 1.5;
  }
  quest('hit', { combo: R.combo });
}
function setForm(e, f, dur) {
  const F = FORMS[f],
    L = Object.assign({}, G.look, F.look, { scale: F.scale, build: F.build });
  if (f === 'bear') {
    L.hair = 'curls';
    L.hairC = '#5d3520';
    L.hat = 'none';
    L.outfit = 'vest';
    L.topC = '#7a4a2c';
    L.top2 = '#a56f45';
    L.wpn = { k: 'fists', c: '#f3ead6' };
  }
  delete L._id;
  e.form = f;
  e.look = L;
  e.formT = dur;
  e.might = 1 + (F.dmg || 0);
  e.mightT = dur;
  if (F.hp) heal(e, e.max * 0.25);
  puff(e.x, e.y, '#fff');
  shake(6);
  Snd.play('beast');
}

/* ---------- player ---------- */
function mkPlayer(x, y) {
  const p = mkEnt({ kind: 'player', team: 'player', x, y, hp: 1, max: 0, look: G.look, poMax: 60, br: 0, ult: 0 });
  R.p = p;
  derive();
  p.hp = G.hp ? clamp(G.hp, 1, p.max) : p.max;
  return p;
}
/**
 * Who a blow should go for: whoever the stick points at, otherwise whoever is nearest, with a little loyalty
 * to the last one so a combo does not wander off. Turns the player and returns the target.
 */
function aimAssist(p, mvv, far) {
  const r = far || (/gun|spear/.test(G.wk()) ? 200 : 122),
    sa = mvv.m > 0.3 ? Math.atan2(mvv.y, mvv.x) : null;
  let b = null,
    bs = 1e9;
  for (const v of R.ents) {
    if (!hostile(p, v) || v.st === 'held') continue;
    const d = dist(p, v) - v.rad;
    if (d > r) continue;
    let s = d;
    if (sa !== null) {
      const q = Math.abs(angDiff(sa, angTo(p, v)));
      if (q > 1.25 && d > 24) continue;
      s += q * 46;
    }
    if (v === R.tgt) s -= 16;
    if (v.kind === 'boss') s -= 10;
    if (v.st === 'stagger') s -= 14;
    if (s < bs) {
      bs = s;
      b = v;
    }
  }
  if (b) p.aim = angTo(p, b);
  else if (sa !== null) p.aim = sa;
  p.f = Math.cos(p.aim) >= -0.01 ? 1 : -1;
  R.tgt = b;
  if (b && b.kind === 'foe') R.foeC = b;
  return b;
}
const elWepC = new Map();
/** A move as the weapon in hand makes it: its element and its reach. */
function elWep(m) {
  const W = curWep();
  let c = elWepC.get(W);
  if (!c) elWepC.set(W, (c = new Map()));
  let r = c.get(m);
  if (!r) {
    const sp = { burn: 'kiln', storm: 'storm', frost: 'frost', slow: 'hush', bleed: 'glass', bell: 'bell', tide: 'tide' }[W.sp];
    c.set(m, (r = Object.assign({}, m, { el: m.el || sp || (W.k === 'fists' ? 'fist' : 'steel'), rg: (m.rg || 0) * W.rg })));
  }
  return r;
}
MV.rise3 = Object.assign({}, MV.rise, { lift: 310, d: 1.45, self: 200 });
/** Lava, deep water, air: what the ground is doing to the player. Returns true if it killed them. */
function playerGround(p, dt, tile, deep, reef) {
  if (tile === T.LAVA && p.z <= 0 && !(p.lvT > R.t)) {
    p.lvT = R.t + 0.5;
    p.hp -= p.max * 0.06;
    addFx(p, 'burn', 2, nature(p, 'The lava'));
    R.hurtT = 0.25;
    Snd.play('fire');
    num(p.x, p.y, 30, 'Hot!', '#ffb347');
    if (p.hp <= 0) return die(p, nature(p, 'The lava')), true;
  }
  if (p.stam === undefined) p.stam = 100;
  if (deep) {
    p.stam -= (G.shard === 'undertow' ? 0 : G.shard === 'quarry' ? 16 : 8) * dt;
    if (p.stam <= 0) {
      p.stam = 8;
      p.hp -= p.max * 0.08;
      R.hurtT = 0.3;
      Snd.play('hurt');
      toast('You are going under. Find a beach!', '', 'drown');
      if (p.hp <= 0) return die(p, nature(p, 'The sea')), true;
    }
    if (often(9, dt)) part(p.x + rnd.r(-6, 6), p.y, 0, { c: '#e4f6f2', vz: 30, l: 0.3 });
  } else if (p.stamT > 0) p.stamT -= dt;
  else p.stam = Math.min(100, p.stam + TUNE.stamRegen * (p.st === 'guard' ? 0.3 : p.tired ? 0.8 : 1) * dt);
  if (p.tired && p.stam > 30) p.tired = 0;
  if (reef) {
    p.air = (p.air === undefined ? 100 : p.air) - (G.shard === 'undertow' ? 0.75 : 1.5) * dt;
    if (often(5, dt)) part(p.x + p.f * 5, p.y, 26, { c: '#bfe9f5', vz: 26, l: 1, s: 2 });
    if (p.air <= 0) {
      p.air = 0;
      p.hp -= p.max * 0.09 * dt;
      R.hurtT = Math.max(R.hurtT, 0.12);
      if (p.hp <= 0) return die(p, nature(p, 'The deep')), true;
    }
  } else p.air = 100;
  return false;
}
/** Too winded for that: say so on the stamina bar. */
const winded = p => {
  R.windT = 0.5;
  Snd.play('tired');
};
function startDodge(p, mvv) {
  const st = mvv.m > 0.2,
    b = st ? null : nearestFoe(p, 150),
    a = st ? Math.atan2(mvv.y, mvv.x) : b ? angTo(b, p) : p.aim + Math.PI;
  p.st = 'dodge';
  p.t = 0;
  p.mv = null;
  p.pd = 0;
  p.dgX = p.x;
  p.dgY = p.y;
  p.hold = 0;
  p.hld = 0;
  p.slip = st ? 0 : 1; // no direction held: spring back, still facing the danger
  p.dgT = st ? TUNE.dodgeT : 0.3;
  if (!p.slip) {
    p.aim = a;
    p.f = Math.cos(a) >= -0.01 ? 1 : -1;
  } else if (b) {
    p.aim = angTo(p, b);
    p.f = b.x > p.x ? 1 : -1;
  }
  const v = TUNE.dodgeV * (p.z > 0 ? 1.15 : 1) * (p.form === 'heron' ? 1.2 : 1);
  p.vx = Math.cos(a) * v;
  p.vy = Math.sin(a) * v * 0.85;
  p.mx = p.my = 0;
  p.dashT = R.t + p.dgT + 0.14;
  p.hotT = R.t;
  spend(p, TUNE.stamDodge);
  R.habit.dodge++;
  Snd.play('dodge');
  VFX.dust(p.x, p.y, 5, 46);
  if (G.shard === 'mirror')
    R.haz.push({ k: 'blast', own: p, m: { k: 'rain', d: 0.8, kb: 80, el: 'glass' }, x: p.x, y: p.y, t: 0, dur: 0.9, delay: 0.6, rad: 30, el: EL.glass });
}
/** The next light blow: a counter, a dash attack, an air strike or the next one of the string. */
function lightAttack(p, S, mvv, dash) {
  const t = aimAssist(p, mvv);
  if (p.counter > 0) {
    p.counter = 0;
    p.inv = Math.max(p.inv, 0.32);
    p.cn = 0;
    startMove(p, elWep(MV.counter), t);
    gainBreath(6);
  } else if (p.z > 6) {
    if ((p.air2 = (p.vz < -260 ? 0 : p.air2 || 0) + 1) < 7) {
      p.vz = Math.max(p.vz, 78);
      startMove(p, elWep(MV[S.a[(p.air2 - 1) % S.a.length]]), t);
    }
    return;
  } else if (dash) {
    p.dashT = 0;
    p.cn = 1;
    p.ci = 0;
    startMove(p, elWep(MV[S.d]), t);
  } else {
    const on = R.t < (p.chainT || 0);
    p.ci = on ? ((p.ci || 0) + 1) % S.l.length : 0;
    p.cn = on ? (p.cn || 0) + 1 : 1;
    startMove(p, elWep(MV[S.l[p.ci]]), t);
    if (p.ci === S.l.length - 1 && ((G.mast[G.wk()] | 0) >= 6 || curWep().sp === 'tide')) p.wv = 1;
  }
  p.chainT = R.t + p.wd + p.rc + (p.hold || 0) + 0.4;
}
function heavyAttack(p, S, mvv) {
  const v = p.z <= 0 && finTarget(p);
  if (v) return startFinisher(p, v);
  const t = aimAssist(p, mvv);
  if (p.z > 6) {
    p.st = 'plunge';
    p.t = 0;
    p.vz = -440;
    p.vx *= 0.4;
    p.vy *= 0.4;
    p.mv = null;
    if (t && dist(p, t) < 70) {
      // come down on them, not beside them
      p.vx = (t.x - p.x) * 4;
      p.vy = (t.y - p.y) * 4;
    }
    Snd.play('heavy');
    return;
  }
  const end = (p.cn || 0) >= 2 && R.t < (p.chainT || 0);
  p.cn = 0;
  p.ci = -1;
  startMove(p, elWep(MV[end ? S.e : S.h]), t);
  if (end) {
    p.chg = 0;
    useNote(ENDER[G.wk()], elOf(p.mv).c);
  }
  spend(p, TUNE.stamHeavy);
}
const ENDER = { blade: 'Slack Water', heavy: 'Millstone', spear: 'Six Bells', fists: 'Drum Roll', gun: 'Fan the Hammer' };
function updPlayer(p, dt) {
  const mvv = In.move(),
    z = R.z,
    water = z.kind === 'reef',
    tile = typeAt(z, p.x, p.y),
    deep = !water && tile === T.DEEP && p.z <= 0;
  p.mode = 'swim';
  if (p.st === 'exec') return;
  if (p.formT > 0 && (p.formT -= dt) <= 0) {
    p.form = null;
    p.look = G.look;
    puff(p.x, p.y, '#fff');
    derive();
  }
  for (const k in p.cd) if (p.cd[k] > 0) p.cd[k] -= dt;
  if (R.comboT > 0 && (R.comboT -= dt) <= 0) R.combo = 0;
  if (R.windT > 0) R.windT -= dt;
  if (G.shard === 'lantern' && isNight() && !R.boss) p.hp = Math.min(p.max, p.hp + p.max * 0.004 * dt);
  const near = nearestFoe(p, 200),
    nd = near ? dist(p, near) : 1e9;
  if (hasRole('Surgeon') && !near) p.hp = Math.min(p.max, p.hp + p.max * 0.02 * dt);
  if (p.hp < p.max * 0.3 && !R.boss && inTown()) p.hp += p.max * 0.01 * dt;
  if (R.foeC && (R.foeC.dead || R.foeC.gone || !R.foeC.alert || dist(R.foeC, p) > 210)) R.foeC = near && near.kind === 'foe' && near.alert && nd < 170 ? near : null;
  if (playerGround(p, dt, tile, deep, water)) return;
  if (p.fx.stun > 0 || p.dead) return;

  /* What can happen right now. A press waits a moment in the buffer (In.peek), so nothing pressed mid-swing is lost;
     a finished blow gives way first to guards, jumps and powers, then to the next blow, and last to walking off. */
  const atk = p.st === 'atk',
    since = atk && p.fired ? p.t - p.wd - (p.hold || 0) : -1,
    free = p.st === 'idle' || p.st === 'land' || p.st === 'parry',
    soft = since >= 0.03,
    chain = since >= p.rc * TUNE.chain,
    guard = p.st === 'guard',
    roll = p.st === 'dodge' && p.t > 0.13,
    dash = p.z <= 0 && R.t < (p.dashT || 0) && (roll || free),
    S = STYLE[p.form === 'bear' ? 'fists' : G.wk()],
    B = TUNE.buffer;

  if (In.peek('dodge', B) && !deep && (free || atk || guard || (p.st === 'hurt' && p.t > 0.1) || (p.st === 'knock' && p.z <= 0 && p.t > 0.34) || p.st === 'getup')) {
    In.eat('dodge');
    if (p.tired) winded(p);
    else return startDodge(p, mvv);
  }
  // a quick tap raises the guard for as long as a parry takes; holding keeps it up
  if ((In.down('guard') || In.peek('guard', 220)) && !guard && (free || soft || (atk && !p.fired && p.t < p.wd * 0.5)) && p.z <= 0 && !deep) {
    In.eat('guard');
    if (p.tired) R.windT > 0 || winded(p);
    else {
      p.st = 'guard';
      // hammering the button is not timing: a guard raised again at once has almost no parry in it
      p.t = R.t - (p.gdT || -9) < 0.5 ? TUNE.parryWin * 0.6 : 0;
      p.gdT = R.t;
      p.mv = null;
      p.hold = 0;
      p.hld = 0;
      R.habit.guard++;
      const b = nearestFoe(p, 130);
      if (b) p.aim = angTo(p, b);
      p.f = Math.cos(p.aim) >= -0.01 ? 1 : -1;
    }
  }
  if (p.st === 'guard') {
    p.hotT = R.t;
    const b = nearestFoe(p, 150);
    if (b) p.aim += clamp(angDiff(p.aim, angTo(p, b)), -14 * dt, 14 * dt);
    else if (mvv.m > 0.3) p.aim = Math.atan2(mvv.y, mvv.x);
    p.f = Math.cos(p.aim) >= -0.01 ? 1 : -1;
    if (!In.down('guard') && p.t > 0.2) {
      p.st = 'idle';
      p.t = 0;
    }
  }
  const act = free || chain || guard || roll;
  if (In.peek('light', B) && act && !deep) {
    In.eat('light');
    return lightAttack(p, S, mvv, dash);
  }
  if (In.peek('heavy', B) && act && !deep) {
    In.eat('heavy');
    return heavyAttack(p, S, mvv);
  }
  if (p.wv && p.fired) {
    p.wv = 0;
    fireMove(p, { k: 'wave', el: curWep().sp === 'tide' ? 'tide' : elWep(MV[S.l[0]]).el, sp: 260, rad: 14, rg: 130, d: 0.8, kb: 60 });
  }
  if (In.peek('jump', B)) {
    if (soft && p.z <= 0 && p.mv && p.mv.d) {
      In.eat('jump');
      const t = aimAssist(p, mvv);
      startMove(p, elWep((G.mast[G.wk()] | 0) >= 3 ? MV.rise3 : MV.rise), t);
      p.air2 = 0;
      return;
    }
    if ((free || guard || roll) && (p.z <= 0 || (G.shard === 'heron' && (p.jumps | 0) < 2)) && !deep) {
      In.eat('jump');
      p.vz = TUNE.jumpV;
      p.z = Math.max(p.z, 0.1);
      p.jumps = (p.jumps | 0) + 1;
      p.air2 = 0;
      p.st = 'idle';
      if (roll) {
        // out of a roll the jump keeps its speed
        p.vx *= 0.55;
        p.vy *= 0.55;
      }
      VFX.dust(p.x, p.y, 4, 36);
      Snd.play('jump');
    }
  }
  if (G.shard && (free || soft || guard)) {
    const D = SHARDS[G.shard],
      sv = G.shards[G.shard];
    for (let i = 0; i < 3; i++) {
      const k = 's' + (i + 1),
        lv = [1, 2, 4][i];
      if (!In.hit(k)) continue;
      if (sv.lv < lv) toast(`${D.m[i].nm} opens at shard mastery ${lv}`);
      else if (!(p.cd[k] > 0)) return castShard(p, D.m[i], k, mvv);
    }
    if (In.hit('ult')) {
      if (sv.lv < 3) toast('The great peal opens at shard mastery 3');
      else if (p.ult >= 100) {
        p.ult = 0;
        return ultCine(p, D, mvv);
      } else toast('Peal not ready: land more hits');
    }
  }
  if (In.hit('breath')) useBreath(p);
  if (In.hit('swapb')) {
    const o = Object.keys(G.breaths);
    if (o.length) {
      G.breath = o[(o.indexOf(G.breath) + 1) % o.length];
      toast(BREATH[G.breath].n);
      UI.hud(1);
    }
  }
  if (In.peek('swap') && G.eq[1] !== null && G.eq[1] !== undefined && (free || soft)) {
    In.eat('swap');
    G.cur = 1 - G.cur;
    derive();
    p.hotT = R.t;
    p.cn = 0;
    p.chainT = 0;
    Snd.play('metal');
    VFX.add({ k: 'pop', x: p.x, y: p.y, z: 14, r: 18, dur: 0.18, c: '#ffe9c0' });
    UI.hud(1);
    toast(curWep().n);
  }
  if (In.hit('use')) interact();
  movePlayer(p, dt, mvv, { tile, deep, water, foe: nd < 170 && near.alert, since });
}
/** Travel. Speed builds and fades instead of switching, a little on sand and stone, a lot on ice and under water. */
function movePlayer(p, dt, mvv, o) {
  if (p.st === 'atk' && mvv.m > 0.3 && o.since > p.rc * 0.66) {
    p.st = 'idle';
    p.t = 0;
    p.hold = 0;
  }
  const can = p.st === 'idle' || p.st === 'land' || p.st === 'plunge' || p.st === 'guard' || p.st === 'parry',
    go = can && mvv.m > 0.12 && !(p.fx.root > 0);
  p.mx = p.mx || 0;
  p.my = p.my || 0;
  if (!can) {
    p.mx = p.my = 0;
    p.run = 0;
    return;
  }
  p.run = go && !o.foe && p.st !== 'guard' ? (p.run || 0) + dt : 0;
  const sp = go
    ? (o.foe ? TUNE.engaged : p.run > 0.45 ? TUNE.sprint : TUNE.walk) *
      (p.st === 'guard' ? 0.45 : 1) *
      (o.deep ? 0.6 : o.water ? 0.85 : o.tile === T.SHAL && p.z <= 0 ? 0.8 : 1) *
      (p.fx.slow > 0 ? 0.6 : 1) *
      (p.form === 'heron' ? 1.35 : 1) *
      (R.set && R.set.k === 'flood' ? 0.82 : 1) *
      mvv.m
    : 0;
  const slick = o.tile === T.ICE && p.z <= 0,
    k = slick ? (go ? 2.6 : 1.1) : o.water || o.deep ? (go ? 5 : 3) : p.z > 0 ? 6 : go ? 17 : 22,
    u = 1 - Math.exp(-k * dt);
  p.mx += (mvv.x / (mvv.m || 1) * sp - p.mx) * u;
  p.my += (mvv.y / (mvv.m || 1) * sp - p.my) * u;
  const v = hypot(p.mx, p.my);
  if (v > 2) moveIn(R.z, p, p.mx * dt, p.my * 0.85 * dt, 'swim');
  else p.mx = p.my = 0;
  if (go) {
    if (p.st !== 'guard') {
      p.aim = Math.atan2(mvv.y, mvv.x);
      if (Math.abs(mvv.x) > 0.15) p.f = mvv.x > 0 ? 1 : -1;
    }
    p.mvA = R.t;
    p.mvS = sp;
  } else if (v > 14 && !slick) p.mvA = R.t; // the last step still gets walked
}
function castShard(p, m, k, mvv) {
  const t = aimAssist(p, mvv),
    sv = G.shards[G.shard],
    aw = sv.lv >= 10;
  const mm = Object.assign({}, m, { d: m.d * (1 + sv.lv * 0.06) });
  if (aw) {
    if (mm.n && /proj|rain|crawl|ring/.test(mm.k)) mm.n = Math.ceil(mm.n * 1.5);
    if (mm.rg && /zone|circle|arc/.test(mm.k)) mm.rg *= 1.25;
  }
  startMove(p, mm, t && dist(p, t) < 200 ? t : null);
  p.cd[k] = m.cd * (aw ? 0.8 : 1) * (G.shard === 'kiln' && /rain|storm/.test(R.wx.k) ? 1.35 : 1);
  shardXp(0.8);
  useNote(m.nm, EL[m.el].c);
}
const useNote = (s, c) => {
  R.moveNote = { s, c, t: 1.1 };
};
function ultCine(p, D, mvv) {
  const m = Object.assign({}, D.u, { d: D.u.d * (1 + G.shards[G.shard].lv * 0.06) }),
    t = aimAssist(p, mvv),
    E = EL[D.el];
  runCine(function* () {
    UI.bars(true);
    R.focus = p;
    R.zoomT = 1.8;
    p.st = 'idle';
    p.pose = 'raise';
    p.at = 0;
    UI.card({ a: m.nm, b: D.n, fin: 1 });
    Snd.play('bell');
    burst(p.x, p.y, 14, [E.c, E.c2], 40, 160, { g: -40 });
    R.impact = 0.08;
    yield 0.75;
    p.pose = null;
    flash(0.6, E.c);
    shake(8);
    UI.card(null);
    p.inv = 0.8;
    startMove(p, Object.assign(m, { w: 0.12 }), t);
  });
}
function useBreath(p) {
  const k = G.breath,
    B_ = BREATH[k];
  if (!B_) {
    toast('No breath learned. Masters live in the towns.');
    return;
  }
  if (p.br < B_.cost) {
    toast('Not enough breath: parry and dodge to earn it');
    return;
  }
  p.br -= B_.cost;
  const adv = (G.mast.breath | 0) >= 5;
  Snd.play('hush');
  useNote(B_.n, '#c9f3ff');
  quest('breath', { k });
  if (k === 'still') {
    R.still = adv ? 5 : 3.2;
    ringFx(p.x, p.y, 200, '#c9f3ff');
  }
  if (k === 'iron') {
    p.buff = { armor: 0.85, iron: 1, t: adv ? 5 : 3.4 };
    if (adv) {
      p.might = 1.25;
      p.mightT = 5;
    }
    ringFx(p.x, p.y, 40, '#3a3a52');
    Snd.play('metal');
  }
  if (k === 'loud') {
    Snd.play('roar');
    shake(10);
    for (let i = 1; i < 5; i++) ringFx(p.x, p.y, i * 36, '#ffd0d0');
    flash(0.3);
    R.impact = 0.06;
    for (const v of R.ents)
      if (hostile(p, v) && dist(p, v) < 150) {
        if (v.kind === 'boss' && !adv) {
          addPoise(v, v.poMax * 0.15, p);
          continue;
        }
        if (v.kind === 'boss') addPoise(v, v.poMax * 0.4, p);
        else if (v.lvl < G.lvl - 3) die(v, p, MV.bl1);
        else {
          addFx(v, 'stun', 2.4);
          setStagger(v, 2.4);
        }
      }
  }
}
function playerDown(a) {
  const b = R.boss;
  G.st.deaths++;
  if (b && b.bid) {
    bossRec(b.bid).lost++;
    if (b.bid === 'rival') {
      G.rival.w++;
      G.rival.mood += 4;
    }
  }
  const nm = a && a.n;
  runCine(function* () {
    UI.bars(true);
    slowmo(0.3, 1.2);
    R.focus = R.p;
    R.zoomT = 1.7;
    Snd.music(null, 0);
    yield 1.3;
    UI.fade(1);
    yield 0.9;
    const loss = Math.round(G.coin * 0.1);
    G.coin -= loss;
    R.boss = null;
    R.duel = null;
    R.sail = false;
    const D = G.home && WORLD.info[G.home] ? G.home : 'brinehook',
      s = WORLD.info[D].spots;
    enterZone(WORLD, s.town.x, s.town.y + 60);
    placeShipAt(D);
    R.p.dead = false;
    R.p.st = 'idle';
    R.p.hp = R.p.max * 0.7;
    R.p.pose = null;
    yield 0.5;
    UI.fade(0);
    toast(`You wake in ${ISLES[D].n}. ${loss ? fmt(loss) + ' coin lighter.' : ''}`);
    if (nm && a.kind === 'nature') toast(`${nm} nearly had you. Somebody pulled you out.`);
    else if (nm) toast(`${nm} left you breathing. That was a mistake.`);
    save();
  });
}

/* ---------- crew ---------- */
function mkCrewEnt(c, i) {
  const D = crewDef(c),
    a = i * 2.1,
    s = freeSpot(R.z, R.p.x + Math.cos(a) * 30, R.p.y + Math.sin(a) * 24);
  const L = Object.assign({}, D.look);
  L.wpn = D.look.wpn || (D.wpn && WEAPONS[D.wpn].look);
  const mx = TUNE.hp(c.lv) * 0.8 * (D.role === 'Shipwright' ? 1.3 : 1);
  return mkEnt({
    kind: 'crew',
    team: 'player',
    slot: i,
    cid: c.id,
    c,
    n: D.n,
    x: s.x,
    y: s.y,
    look: L,
    sty: D.sty,
    el: D.el,
    rng: D.sty === 'gun' || D.sty === 'cast' ? 110 : 0,
    hp: mx,
    max: mx,
    atk: TUNE.atk(c.lv) * 0.42 * (c.loy > 75 ? 1.15 : 1),
    lvl: c.lv,
    spd: 104,
    poMax: 30,
    think: rnd(),
    mode: 'swim',
  });
}
function placeCrew() {
  R.ents = R.ents.filter(e => e.kind !== 'crew');
  G.crew
    .filter(c => !c.away && c.on)
    .slice(0, TUNE.crewMax)
    .forEach((c, i) => R.ents.push(mkCrewEnt(c, i)));
}
function aiCrew(e, dt) {
  const p = R.p;
  if (e.st === 'down') {
    e.down -= dt;
    if (e.down <= 0 || (!nearestFoe(p, 260) && (e.down -= dt * 5) <= 0)) {
      e.st = 'getup';
      e.t = 0;
      e.hp = e.max * 0.5;
    }
    return;
  }
  if (!nearestFoe(e, 200)) e.hp = Math.min(e.max, e.hp + e.max * 0.05 * dt);
  if (e.st !== 'idle') return;
  const d = dist(e, p);
  if (d > 380) {
    const s = freeSpot(R.z, p.x + 20, p.y + 10);
    e.x = s.x;
    e.y = s.y;
    return;
  }
  const t = d < 230 && !(R.boss && R.boss.peace) && nearestFoe(e, G.shard === 'hush' ? 200 : 150);
  e.think -= dt;
  if (t) {
    e.alert = 1;
    e.tgt = t;
    e.hotT = R.t;
    const danger = underFire(e);
    if (danger && (e.dodgeT || 0) < R.t && often(5, dt)) {
      e.dodgeT = R.t + 0.8;
      return hop(e, danger, 260);
    }
    const m = e.next || (e.next = pickMove(e, dist(e, t))),
      rc = reach(m);
    e.f = t.x > e.x ? 1 : -1;
    if (dist(e, t) < rc && e.think <= 0) {
      startMove(e, m, t);
      e.next = null;
      // light blows run together, then a breather
      e.think = !e.cre && e.sty !== 'cast' && e.step < STYLE[e.sty].l.length ? 0.03 : rnd.r(0.7, 1.4);
      if (rnd() < 0.05) say(e, rnd.pick(crewDef(e.c).bark || ['Ha!']));
    } else if (dist(e, t) >= rc) goTo(e, t.x, t.y, e.spd, dt);
    else hover(e, t, Math.max(40, rc * 0.8), e.spd * 0.6, dt);
    return;
  }
  e.alert = 0;
  e.tgt = null;
  // each companion keeps their own place in a loose fan behind the captain
  const slot = Math.PI / 2 + (e.slot - 1) * 1.15,
    fx = p.x - p.f * 8 + Math.cos(slot) * 34,
    fy = p.y + Math.sin(slot) * 20;
  if (d > 46 || (e.follow && hypot(fx - e.x, fy - e.y) > 10)) {
    e.follow = d > 24;
    goTo(e, fx, fy, d > 110 ? 138 : d > 60 ? 100 : 70, dt);
  } else {
    e.follow = false;
    if (often(0.036, dt)) crewChat(e);
  }
}
/** Companions talk to each other as they get closer, or do not. */
function crewChat(e) {
  const o = R.ents.find(q => q.kind === 'crew' && q !== e);
  if (!o) {
    say(e, rnd.pick(crewDef(e.c).bark || ['Nice day.']));
    return;
  }
  const k = [e.cid, o.cid].sort().join('+'),
    v = (G.bonds[k] = (G.bonds[k] || 0) + (crewDef(e.c).likes === crewDef(o.c).hates ? -1 : 1)),
    a =
      v > 3
        ? ['You saved me a biscuit.', 'Race you to the dock.', 'I would sail with you anywhere. Do not repeat that.']
        : v < -2
          ? ['Do not stand near me.', 'You did that on purpose.', 'One of us snores and it is you.']
          : ['So. Which way is north?', 'Did you hear singing last night?', 'I had a dream about the sea. It was mostly sea.'];
  say(e, rnd.pick(a));
  later(1.7, () => {
    if (R.ents.includes(o))
      say(
        o,
        rnd.pick(
          v > 3
            ? ['Always.', 'Ha! You are on.', 'Hm. Same.']
            : v < -2
              ? ['Prove it.', 'I did.', 'It is NOT me.']
              : ['That way. Probably.', 'Yes. I thought it was you.', 'Rude of it.'],
        ),
      );
  });
}
/** Crew approve or object to what you do; ignore them long enough and they walk. */
function crewReact(ev, amt = 6) {
  for (const c of G.crew.slice()) {
    const D = crewDef(c),
      e = R.ents.find(q => q.cid === c.id);
    if (D.likes === ev) {
      c.loy = Math.min(100, c.loy + amt);
      if (e) say(e, rnd.pick(['Now THAT is a captain.', 'I knew I liked you.', 'Yes. That.']));
    } else if (D.hates === ev) {
      c.loy -= amt * 1.4;
      if (e) say(e, rnd.pick(['I did not sign up for this.', 'We should talk about that.', 'No. That was wrong.']));
      toast(`${D.n} disapproves`);
      if (c.loy <= 0) {
        G.crew = G.crew.filter(q => q !== c);
        toast(`${D.n} has left the crew.`, 'big');
        addNews('left', { who: D.n });
        if (e) leaveScene(e);
        G.done['left.' + c.id] = 1;
        derive();
      }
    }
  }
}
function recruit(id, def) {
  if (G.crew.find(c => c.id === id)) return;
  const on = G.crew.filter(c => c.on).length < TUNE.crewMax;
  G.crew.push({ id, def, lv: Math.max(1, G.lvl - 1), loy: 50, on, q: 0 });
  toast(`${(CREW[id] || def).n} joined the crew`, 'big');
  Snd.play('level');
  R.ents = R.ents.filter(e => e.rid !== id);
  placeCrew();
  derive();
  quest('recruit', { id });
  addNews('recruit', { who: (CREW[id] || def).n });
}

/* ---------- townsfolk ---------- */
const JOBS = ['merchant', 'smith', 'fisher', 'porter', 'tailor', 'doctor', 'gossip', 'child', 'elder', 'sailor', 'master'];
const TRAIT = ['cheery', 'gruff', 'timid', 'nosy', 'proud'];
/** Deterministic resident i of an island; memory lives in G.npc under the same key. */
function npcDef(id, i) {
  const D = ISLES[id],
    r = RNG(strHash(id + i) ^ 99),
    k = id + '.' + i,
    job = JOBS[i],
    skin = r.pick(['#f0c9a4', '#c98d5e', '#8a5636', '#5a3524', '#e0b088']);
  return {
    k,
    i,
    isl: id,
    n: D.names[i % D.names.length] + (i >= D.names.length ? ' ' + r.pick(['Senior', 'the Younger', 'Two']) : ''),
    job,
    trait: r.pick(TRAIT),
    friend: (i + 1 + r.i(0, 3)) % JOBS.length,
    foe: (i + 5 + r.i(0, 3)) % JOBS.length,
    look: OF({
      skin,
      hair: r.pick(HAIRS),
      hairC: r.pick(['#1f1a28', '#6b3f2a', '#b5452c', '#e0c070', '#cfd6e0', D.st.roofC]),
      outfit: r.pick(['shirt', 'vest', 'wrap', 'stripes', 'long coat']),
      topC: r.pick([D.st.roofC, D.st.wallC, '#6f8f9a', '#a85a4a', '#7a8f5a']),
      top2: r.pick(['#f3ead6', D.path, '#4a4458']),
      hat: r.pick(['none', 'none', 'none', 'bandana', 'beanie', 'souwester', 'feather cap']),
      hatC: r.pick([D.st.roofC, '#5a4a6a', '#c9a24a']),
      beard: r.chance(0.25) ? r.pick(BEARDS) : 'none',
      face: r.pick(FACES),
      skirt: r.chance(0.35),
      scale: job === 'child' ? 0.74 : 1,
      headS: job === 'child' ? 1.15 : 1,
      acc: r.pick(['none', 'none', 'scarf', 'earring', 'spectacles']),
      accC: D.st.roofC,
    }),
  };
}
const npcMem = k => G.npc[k] || (G.npc[k] = { met: 0, rel: 0 });
/** Where a resident should be at a given hour. */
function npcPlace(d, S, houses, h) {
  const T_ = S.town,
    ho = houses[d.i % houses.length],
    home = ho ? { x: ho.x, y: ho.y + 9 } : T_;
  if (h < 6 || h >= 22) return d.job === 'sailor' ? { x: S.dock.x - 8, y: S.dock.y, a: 'idle' } : Object.assign({ hide: 1 }, home);
  const pl = { x: T_.x + Math.cos(d.i * 1.9) * 48, y: T_.y + Math.sin(d.i * 1.9) * 34 + 6, a: 'talk' };
  if (h >= 17) return pl;
  if (h < 8) return Object.assign({ a: 'idle' }, home);
  switch (d.job) {
    case 'merchant':
      return { x: S.shop.x, y: S.shop.y + 10, a: 'talk' };
    case 'smith':
      return { x: S.smith.x - 14, y: S.smith.y + 4, a: 'work' };
    case 'fisher':
    case 'sailor':
      return { x: S.dock.x + (d.i % 2 ? 10 : -10), y: S.dock.y + (d.job === 'sailor' ? -12 : 10), a: 'idle' };
    case 'porter':
      return {
        x: lerp(T_.x, S.dock.x, (Math.sin(R.t * 0.12 + d.i) + 1) / 2),
        y: lerp(T_.y, S.dock.y, (Math.sin(R.t * 0.12 + d.i) + 1) / 2),
        a: 'idle',
      };
    case 'child':
      return { x: T_.x + Math.cos(R.t * 0.3 + d.i) * 70, y: T_.y + Math.sin(R.t * 0.3 + d.i) * 50, a: 'idle' };
    case 'master':
      return { x: T_.x + 70, y: T_.y + 44, a: 'guard' };
    default:
      return h > 12 && h < 14 ? pl : Object.assign({ a: 'work' }, home);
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
  e.life = 7;
}
function aiNpc(e, dt) {
  if (e.st === 'down') return;
  if (e.job === 'leaving') {
    const a = angTo(R.p, e);
    walkTo(e, e.x + Math.cos(a) * 60, e.y + Math.sin(a) * 60, 70, dt);
    return;
  }
  if (!e.d) {
    idleWander(e, dt);
    return;
  }
  const foe = R.ents.find(q => q.kind === 'foe' && !q.peace && !q.dead && dist(q, e) < 120 && q.team !== 'neutral');
  if (foe && !e.brave) {
    e.scare = 3;
    if (often(1.2, dt)) say(e, rnd.pick(['Help!', 'Not again!', 'Run!', 'My roof!']));
  }
  if (e.scare > 0) {
    e.scare -= dt;
    const a = foe ? angTo(foe, e) : angTo(R.p, e);
    walkTo(e, e.x + Math.cos(a) * 60, e.y + Math.sin(a) * 60, 92, dt);
    return;
  }
  if (e.talk > R.t) return;
  const h = G.time % 24,
    S = WORLD.info[e.isl].spots,
    w = npcPlace(e.d, S, WORLD.info[e.isl].houses, h),
    d = hypot(w.x - e.x, w.y - e.y);
  e.hidden = w.hide && d < 14;
  e.act = d < 9 ? w.a : null;
  // close enough counts as there: two people bound for the same spot must not shove each other over it
  if (d > (e.there ? 22 : 8)) {
    e.there = false;
    goTo(e, w.x, w.y, e.d.job === 'child' ? 78 : 46, dt);
  } else {
    e.there = true;
    e.act = w.a;
    const o = R.ents.find(q => q.kind === 'npc' && q.d && q !== e && !q.hidden && dist(q, e) < 34);
    if (o) e.f = o.x > e.x ? 1 : -1;
    if (o && dist(e, R.p) < 190 && often(0.054, dt)) townChat(e, o);
  }
  const dp = dist(e, R.p);
  if (dp < 60 && !e.saw && !e.hidden) {
    e.saw = 1;
    greet(e);
  }
}
function townChat(a, b) {
  const news = heardNews(a.isl)[0],
    fr = a.d.friend === b.d.i,
    en = a.d.foe === b.d.i;
  const l = en
    ? [
        ['You still owe me a ladder.', 'It was MY ladder.'],
        ['Your ' + ISLES[a.isl].food + ' is watery.', 'Your face is watery.'],
      ]
    : fr
      ? [
          ['Drinks later?', 'Drinks now?'],
          ['You look tired.', 'You look worse.'],
        ]
      : [
          ['Wind is turning.', 'It does that.'],
          ['Seen the tide lately?', 'Which one?'],
        ];
  const p =
    news && rnd() < 0.55 ? [`Did you hear? ${news.h}`, rnd.pick(['No!', 'I never trust the Gull.', 'Good.', 'My cousin was THERE.'])] : rnd.pick(l);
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
    e.scare = 2.5;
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

/** Fill the active island with residents, guards, camps, recruits and its captain. */
function populate(id) {
  R.isl = id;
  const D = ISLES[id],
    I = WORLD.info[id],
    S = I.spots,
    st = G.isl[id],
    day = Math.floor(G.time / 24),
    first = !st.seen;
  st.seen = 1;
  const lv = Math.max(D.lvl, Math.min(D.lvl + 6, G.lvl - 1));
  if (!D.small) {
    for (let i = 0; i < JOBS.length; i++) {
      const d = npcDef(id, i),
        w = npcPlace(d, S, I.houses, G.time % 24);
      R.ents.push(mkEnt({ kind: 'npc', team: 'neutral', d, isl: id, job: d.job, n: d.n, x: w.x, y: w.y, look: d.look, spd: 46 }));
    }
    G.home = id;
    const gt = { ledger: 'clerk', pirate: 'cutter', free: 'bailiff', choir: 'chorister', player: 'cutter', rival: 'cutter', none: null }[st.own];
    if (gt)
      for (let i = 0; i < 3; i++) {
        const e = spawnFoe(gt, S.town.x + [-120, 120, 30][i], S.town.y + [50, 50, 96][i], lv + 1);
        e.peace = true;
        e.guard = 1;
        e.n = st.own === 'player' ? 'Your lookout' : FAC[st.own].n + ' watch';
        if (st.own === 'player') {
          e.team = 'player';
          e.fac = 'player';
          e.peace = false;
          e.kind = 'ally';
        }
        if (st.own === 'free' && e.look) {
          e.look = Object.assign({}, e.look, { topC: '#b5803a', hat: 'feather cap', hatC: '#b5803a', outfit: 'vest' });
          e.team = e.fac = 'free';
        }
      }
  }
  R.campKills = 0;
  R.campUp = st.clr !== day && I.camps.length > 0;
  if (R.campUp)
    I.camps.forEach((c, i) => {
      const n = 3 + (lv > 8 ? 1 : 0);
      for (let q = 0; q < n; q++) {
        const a = (q / n) * TAU,
          e = spawnFoe(D.foes[(q + i) % D.foes.length], c.x + Math.cos(a) * 44, c.y + Math.sin(a) * 34, lv, { elite: q === 0 && i === 1 });
        e.camp = i;
      }
    });
  for (const k in CREW)
    if (
      CREW[k].isl === id &&
      !G.crew.find(c => c.id === k) &&
      !G.done['left.' + k] &&
      (hash2(G.seed, strHash(k) % 9999) < 0.82 || k === 'maro' || k === 'bette' || k === 'zuzu')
    ) {
      const C_ = CREW[k],
        nth = R.ents.filter(e => e.rid).length,
        s = freeSpot(R.z, S.town.x + [44, -44, 84, -84][nth % 4], S.town.y + 74);
      const L = Object.assign({}, C_.look);
      L.wpn = C_.look.wpn || WEAPONS[C_.wpn].look;
      R.ents.push(mkEnt({ kind: 'npc', team: 'neutral', rid: k, n: C_.n, isl: id, x: s.x, y: s.y, hx: s.x, hy: s.y, look: L, spd: 30 }));
    }
  if (S.trainer)
    R.ents.push(
      mkEnt({
        kind: 'npc',
        team: 'neutral',
        hermit: 1,
        n: 'Granny Thumb',
        isl: id,
        x: S.trainer.x,
        y: S.trainer.y + 20,
        hx: S.trainer.x,
        hy: S.trainer.y + 20,
        look: OF({
          skin: '#a5684a',
          hair: 'bun',
          hairC: '#f3f0ff',
          outfit: 'wrap',
          topC: '#c96f3a',
          top2: '#2f7f80',
          skirt: 1,
          scale: 0.86,
          wpn: { k: 'staff', c: '#ffe08a' },
        }),
        spd: 20,
      }),
    );
  const B = D.boss,
    rec = B && bossRec(B);
  if (B && (!rec.beat || (rec.back && rec.back <= day))) {
    const e = spawnBoss(B, S.arena.x, S.arena.y - 10);
    R.bossWait = e;
  } else R.bossWait = null;
  if (G.rival.isl === id && !G.rival.dead) {
    const s = freeSpot(R.z, S.town.x - 80, S.town.y + 70);
    R.ents.push(
      mkEnt({ kind: 'npc', team: 'neutral', rival: 1, n: G.rival.n, isl: id, x: s.x, y: s.y, hx: s.x, hy: s.y, look: G.rival.look, spd: 50 }),
    );
  }
  if (st.raid) startRaid(id);
  if (first) discover(id);
  questSpawn(id);
}
function depopulate() {
  R.ents = R.ents.filter(e => e.kind === 'player' || e.kind === 'crew' || (e.kind === 'ally' && e.life));
  R.isl = null;
  R.bossWait = null;
  R.raid = null; // leaving does not end the attack: the island fights on in the simulation
  R.campUp = false;
  if (R.broken) {
    for (const p of R.broken) p.gone = false;
    R.broken = null;
  }
  R.set = null;
  R.wxForce = null;
}

/** Move the player to another place (cave, reef, deck, or back). */
function enterZone(z, x, y) {
  depopulate();
  R.z = z;
  R.haz = [];
  R.parts = [];
  R.fx = [];
  R.decals = [];
  R.says = [];
  R.foeC = R.tgt = R.vic = null;
  endExec();
  R.p.mx = R.p.my = 0;
  R.p.x = x;
  R.p.y = y;
  R.p.z = 0;
  R.p.vx = R.p.vy = 0;
  R.ents = R.ents.filter(e => e.kind === 'player');
  if (!R.ents.includes(R.p)) R.ents.push(R.p);
  R.cam.x = x;
  R.cam.y = y;
  if (z.kind === 'world') {
    const i = z.is[(y >> 4) * z.w + (x >> 4)];
    if (i) populate(ISL[i - 1]);
  }
  if (!R.sail) placeCrew();
  z.warm = false;
  UI.zone(z);
}
function enterCave(id) {
  const D = ISLES[id],
    z = genCave(id, G.seed ^ strHash('cave' + id), D);
  R.back = { x: R.p.x, y: R.p.y + 14 };
  enterZone(z, z.spawn.x, z.spawn.y);
  z.rooms.slice(1).forEach((c, i) => {
    const last = i === z.rooms.length - 2;
    if (last && G.done['cb.' + id]) return;
    for (let q = 0; q < (last ? 2 : 2 + (i % 2)); q++) spawnFoe(rnd.pick(z.foes), c.x + rnd.r(-40, 40), c.y + rnd.r(-30, 30), z.lvl);
    if (last) spawnFoe(z.foes[0], c.x, c.y, z.lvl + 1, { elite: 1, name: 'Deep ' + FOES[z.foes[0]].n, tag: 'cb.' + id });
  });
  toast('Beneath ' + D.n);
  quest('cave', { isl: id });
}
function enterReef(id, lvl) {
  const z = genReef(id, G.seed ^ strHash('reef' + id), lvl);
  R.back = { x: G.ship.x, y: G.ship.y, sail: 1 };
  R.sail = false;
  enterZone(z, z.spawn.x, z.spawn.y);
  R.p.air = 100;
  z.rooms.forEach(c => {
    for (let q = 0; q < 2; q++) spawnFoe(rnd.pick(z.foes), c.x + rnd.r(-30, 30), c.y + rnd.r(-30, 30), lvl);
  });
  spawnFoe('shark', z.end.x, z.end.y, lvl + 1, { elite: 1, name: 'Old Greyfin', tag: 'gf.' + id });
  toast('Watch your air. The rope leads back up.');
  Snd.play('splash');
  quest('dive', {});
}
function leaveZone() {
  const b = R.back || { x: R.p.x, y: R.p.y };
  if (b.sail) {
    R.sail = true;
    enterZone(WORLD, G.ship.x, G.ship.y);
  } else enterZone(WORLD, b.x, b.y);
  save();
}

/* ---------- rival ---------- */
/** A different rival every seed: name, style, shard and temper all rolled. */
function genRival(seed) {
  const r = RNG(seed ^ 777),
    sty = r.pick(['blade', 'heavy', 'spear', 'fists', 'gun']),
    sh = r.pick(Object.keys(SHARDS));
  return {
    n:
      r.pick(['Cass', 'Teo', 'Wren', 'Ivo', 'Lark', 'Nell', 'Bastian', 'Odile', 'Perrin', 'Juna']) +
      ' ' +
      r.pick(['Farthing', 'Vance', 'Coldwater', 'Swift', 'Marchetti', 'Okoro', 'Lune', 'Brackwell']),
    sty,
    shard: sh,
    temper: r.pick(['proud', 'cheerful', 'cold', 'jealous']),
    lvl: 1,
    xp: 0,
    mood: 0,
    w: 0,
    l: 0,
    met: 0,
    isl: null,
    next: 30,
    wpn: { blade: 'widow', heavy: 'tarbreaker', spear: 'eelspine', fists: 'brasscoats', gun: 'twinwicks' }[sty],
    look: OF({
      skin: r.pick(['#f0c9a4', '#c98d5e', '#8a5636', '#5a3524']),
      hair: r.pick(['swept', 'spikes', 'tail', 'long', 'curls']),
      hairC: r.pick(['#e9e4f5', '#c0304a', '#2fc2b2', '#f2c14e', '#4a5fbf']),
      outfit: 'long coat',
      topC: r.pick(['#4a2a5e', '#1f3a4f', '#7a2236', '#2a4a3a']),
      top2: '#f3ead6',
      face: 'fierce',
      acc: 'scarf',
      accC: r.pick(['#e4572e', '#2fc2b2', '#f2c14e']),
      cape: r.pick([null, '#2a2148']),
    }),
  };
}
function rivalBoss() {
  const V = G.rival,
    S = SHARDS[V.shard],
    st = V.sty,
    sc = {
      blade: ['bl1', 'bl2', 'spin'],
      heavy: ['bl3', 'spin', 'slam'],
      spear: ['sp1', 'sp2', 'sp1'],
      fists: ['fi1', 'fi3', 'fih'],
      gun: ['gun', 'bl2', 'gun'],
    }[st],
    fix = m =>
      X(
        m.nm,
        /ally|form|orbit|timestop|buff|chain/.test(m.k) ? 'ring' : m.k,
        Object.assign(
          {},
          m,
          { k: undefined, w: Math.max(0.42, m.w * 1.3), d: Math.min(1.5, m.d * 0.75), el: S.el, delay: 0.8 },
          /ally|form|orbit|timestop|buff|chain/.test(m.k) ? { n: 2, sp: 170, rg: 150, k: 'ring' } : { k: m.k },
        ),
      );
  const base = [
      X(st === 'gun' ? 'Quick Draw' : 'Opening Line', st === 'gun' ? 'proj' : 'arc', {
        an: sc[0],
        rg: 54,
        a: 150,
        w: 0.42,
        n: 2,
        spread: 14,
        sp: 300,
        rad: 5,
        chain: 'Second Thought',
      }),
      X('Second Thought', 'arc', { an: sc[1], rg: 58, a: 170, w: 0.34 }),
      X('Rush', 'charge', { an: 'charge', w: 0.42, dur: 0.5, sp: 330 }),
    ],
    fin = X('Something To Prove', st === 'heavy' ? 'leap' : 'circle', { an: sc[2], rg: st === 'heavy' ? 180 : 66, rad: 60, w: 0.5, d: 1.7 });
  const ph = [
    { hp: 1, spd: 1, mv: base.concat(V.lvl >= 5 ? [fix(S.m[0])] : []) },
    {
      hp: 0.55,
      spd: 1.18,
      line: V.mood > 25 ? 'Do not you DARE go easy on me!' : 'I trained for THIS. For YOU.',
      mv: base.concat([fin, fix(S.m[V.lvl >= 9 ? 1 : 0])]),
    },
  ];
  if (V.lvl >= 12) ph.push({ hp: 0.25, spd: 1.35, line: 'Everything. I am giving you EVERYTHING.', mv: base.concat([fin, fix(S.m[2]), fix(S.u)]) });
  const L = {
      proud: ['I heard a story about you. I did not like who won.', 'Correct the record. Now.'],
      cheerful: [`${G.name}! I have been looking EVERYWHERE!`, 'Fight me! It will be great!'],
      cold: ['I counted your last fight. Nineteen mistakes.', 'This will be shorter.'],
      jealous: ['Everyone asks me about you. EVERYONE.', 'After today they will ask you about me.'],
    }[V.temper],
    ag =
      V.l > V.w
        ? [`${V.l} losses. I remember each one. Third step, left foot, every time.`, 'Not today.']
        : V.w
          ? [`${V.w} to ${V.l}. I am keeping count so you do not have to.`, 'Come on, then.']
          : L;
  return (BOSS.rival = {
    n: V.n,
    t: V.mood > 40 ? 'Your Friend, Unfortunately' : V.mood < -40 ? 'Who Will Not Forgive You' : 'Your Rival',
    lvl: V.lvl,
    el: S.el,
    spd: 80,
    look: Object.assign({}, V.look, { scale: 1.12 + Math.min(0.16, V.lvl * 0.006), wpn: WEAPONS[V.wpn].look }),
    idle: 'idle_low',
    intro: L,
    again: ag,
    win: V.mood > 25 ? 'Hah... hah... again next week?' : 'No. No, no. I had you. I HAD you.',
    drop: { coin: 80 + V.lvl * 40 },
    ph,
  });
}
function rivalFight(x, y) {
  rivalBoss();
  R.ents = R.ents.filter(e => !e.rival);
  const s = freeSpot(R.z, x, y),
    e = spawnBoss('rival', s.x, s.y, {});
  e.lvl = G.rival.lvl;
  e.max = e.hp = TUNE.bHp(e.lvl) * 0.72;
  e.atk = TUNE.bAtk(e.lvl);
  G.rival.met++;
  bossIntro(e);
}
