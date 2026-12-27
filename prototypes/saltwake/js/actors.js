/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake actors: player control, crew, townsfolk, rival. */
'use strict';
const curWep = () => (R.bare ? WEAPONS.wraps : WEAPONS[(G.weps[G.eq[G.cur]] || G.weps[0]).id]);
const curWepS = () => G.weps[G.eq[G.cur]] || G.weps[0];
const attachG = () => {
  Object.defineProperty(G, 'wk', { value: () => (curWep().k === 'staff' ? 'spear' : curWep().k), enumerable: false, configurable: true });
};
const hasRole = r => G.crew.some(c => (CREW[c.id] ? CREW[c.id].role === r && !c.away : c.role === r && !c.away));
const crewDef = c => CREW[c.id] || c.def;
const hereIsl = () => R.isl || (R.z && R.z.isle) || null;
const inTown = () => R.z.kind === 'room' || (R.z.kind === 'world' && R.isl && !ISLES[R.isl].small && dist(R.p, WORLD.info[R.isl].spots.town) < 190);

/** Recompute the player's numbers from level, gear, mastery, shard and crew. */
function derive() {
  const p = R.p,
    W = curWep(),
    up = curWepS().up | 0,
    m = G.mast[G.wk()] | 0,
    sh = G.shard && G.shards[G.shard];
  let hp = TUNE.hp(G.lvl) * (1 + (G.flags.hpUp || 0) * 0.06),
    at = TUNE.atk(G.lvl) * W.dmg * (1 + up * 0.08) * (1 + m * 0.025);
  if (R.bare) at = TUNE.atk(G.lvl) * (1 + m * 0.025);
  if (hasRole('Cook')) hp *= 1.1;
  if (hasRole('Duellist')) at *= 1.06;
  if (fed('brinehook')) hp *= 1.1;
  if (fed('kettledrum')) at *= 1.08;
  if (boon('hollowpine')) hp *= 1.12;
  if (boon('kettledrum')) at *= 1.12;
  if (gift('ursine')) hp *= 1.15;
  if (toll('mirror')) hp *= 0.9;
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
  p.crit = 0.06 + m * 0.008 + (fed('vireglass') ? 0.06 : 0);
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
  p.br = clamp((p.br || 0) + v * (hasRole('Musician') ? 1.3 : 1) * (fed('lanternfen') ? 1.25 : 1) * (toll('frostwork') && R.wx.k === 'heat' ? 0.7 : 1), 0, TUNE.breathMax);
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
    const i = k === 'breath' ? 0 : ART_LV.indexOf(M[k]);
    if (i > 0) {
      toast(`New ${i > 2 ? 'ultimate' : 'technique'}: ${ARTS[k][i].nm}`, 'big');
      UI.hud(1);
    }
    if (k !== 'breath' && [3, 6, 10].includes(M[k]))
      toast(
        {
          3: 'Learned: jump mid-combo to launch foes higher',
          6: 'Learned: the last light blow throws a wave',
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
  v = Math.round(v * (gift('inkwell') ? 1.2 : 1) * (fed('hollowpine') ? 1.1 : 1));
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
const coinMul = () => (hasRole('Quartermaster') ? 1.2 : 1) * (gift('magpie') ? 1.25 : 1) * (fed('orchardback') ? 1.1 : 1) * (boon('tombola') ? 1.2 : 1);
/** What the breath you have learned takes out of you. */
const breathCost = () => (breathFree() ? 0 : BREATH[G.breath].cost * (boon('thistledown') ? 0.75 : 1));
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
  if (v.purse) {
    const n = Math.round(v.purse * 1.5);
    giveCoin(n / coinMul());
    toast(`Your coin, and some of theirs: ${n}`);
    v.purse = 0;
  }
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
  // some weapons like being in the middle of things: every blow makes the next one quicker, until somebody interrupts
  p.tempo = STYLE[artKey(p)].tempo ? Math.min(12, (p.tempo || 0) + n) : 0;
  // and some find something to stand on up there: one jump back, once, until the ground
  if (p.z > 6 && !p.hopB && STYLE[artKey(p)].hop) {
    p.hopB = 1;
    p.jumps = Math.max(1, (p.jumps | 0) - 1);
  }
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
  if (!m.pw && kn(p, 'shard.r')) for (const k of ['s1', 's2', 's3']) if (p.cd[k] > 0) p.cd[k] = Math.max(0, p.cd[k] - 0.4 * w);
  const t = R.vic && !R.vic.dead ? R.vic : nearestFoe(p, 70);
  if (t) {
    if (W.sp === 'burn' || (gift('kiln') && m.big)) addFx(t, 'burn', 3, p);
    if (W.sp === 'bleed') addFx(t, 'bleed', 3, p);
    if (W.sp === 'slow' || W.sp === 'frost') {
      addFx(t, 'slow', 1.6);
      addFx(t, 'chill', 2);
    }
    if (W.sp === 'storm' && rnd() < 0.4 && m.k !== 'chain') fireMove(p, { k: 'chain', el: 'storm', rg: 80, n: 2, d: 0.4, kb: 10 });
  }
  if (gift('thunderhead') && R.combo % 5 === 0 && t && m.el !== 'storm') blast(p, { k: 'rain', d: 0.8, kb: 40, el: 'storm', pw: 2 }, t.x, t.y, 0.05, 22);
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
  if (gift('drumskin') && R.combo >= 10) {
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
  const r = far || (/gun|spear/.test(G.wk()) ? 200 : G.wk() === 'anchor' ? 156 : 122),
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
    if (v.kind === 'thing') {
      if (v.ours === false) continue;
      s += 34; // only when there is nobody better to hit
    }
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
    c.set(m, (r = Object.assign({}, m, { el: m.el || sp || (STYLE[W.k] && STYLE[W.k].el ? STYLE[W.k].el : 'steel'), rg: (m.rg || 0) * W.rg })));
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
    p.stam -= (gift('undertow') ? 0 : toll('quarry') ? 16 : 8) * dt;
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
  else p.stam = Math.min(100, p.stam + TUNE.stamRegen * (p.st === 'guard' ? 0.3 : p.tired ? 0.8 : 1) * (fed('thistledown') ? 1.2 : 1) * (G.flags.blanket ? 1.1 : 1) * dt);
  if (p.tired && p.stam > 30) p.tired = 0;
  if (reef) {
    p.air = (p.air === undefined ? 100 : p.air) - (gift('undertow') ? 0.75 : 1.5) * dt;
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
/** Begin one of the weapon's own strikes. Some of them are little scripts, played like techniques. */
const strikeWith = (p, m, t) => (m.art ? beginArt(p, m, t) : startMove(p, elWep(m), t));
/** The next light blow: a counter, a dash or running attack, an air strike or the next one of the string. */
function lightAttack(p, S, mvv, dash, run) {
  const t = aimAssist(p, mvv);
  if (p.counter > 0) {
    p.counter = 0;
    p.inv = Math.max(p.inv, 0.32);
    p.cn = 0;
    startMove(p, elWep(MV[S.c || 'counter']), t);
    gainBreath(6);
  } else if (p.st === 'guard' && S.x && !p.plate) {
    // out from behind the shield with the shield itself, and the string goes on from there
    p.cn = 1;
    p.ci = 0;
    startMove(p, elWep(MV[S.x]), t);
  } else if (p.z > 6) {
    if ((p.air2 = (p.vz < -260 ? 0 : p.air2 || 0) + 1) < 7) {
      p.vz = Math.max(p.vz, 78);
      strikeWith(p, MV[S.a[(p.air2 - 1) % S.a.length]], t);
    }
    return;
  } else if (dash) {
    p.dashT = 0;
    p.cn = 1;
    p.ci = 0;
    strikeWith(p, MV[S.d], t);
  } else if (run) {
    // everything the sprint had in it goes into this one
    p.cn = 1;
    p.ci = 0;
    p.vx += p.mx * 0.9;
    p.vy += p.my * 0.76;
    strikeWith(p, MV[S.r], t);
  } else {
    const on = R.t < (p.chainT || 0);
    p.ci = on ? ((p.ci || 0) + 1) % S.l.length : 0;
    p.cn = on ? (p.cn || 0) + 1 : 1;
    startMove(p, elWep(MV[S.l[p.ci]]), t);
    const E = p.ci === S.l.length - 1 ? ends(p) : null;
    if (p.ci === S.l.length - 1 && (E || (G.mast[G.wk()] | 0) >= 6 || curWep().sp === 'tide')) p.wv = 1;
    if (E && E.arm) E.arm(p);
  }
  if (p.st === 'atk') p.chainT = R.t + p.wd + p.rc + (p.hold || 0) + 0.4;
}
function heavyAttack(p, S, mvv) {
  const v = p.z <= 0 && finTarget(p);
  if (v) return startFinisher(p, v);
  const t = aimAssist(p, mvv);
  if (p.z > 6) {
    p.st = 'plunge';
    p.t = p.plg = 0;
    p.vz = Math.max(p.vz, 40);
    p.vx *= 0.4;
    p.vy *= 0.4;
    p.mv = null;
    p.mTgt = t;
    const d = t ? dist(p, t) : 99;
    if (d < 70) {
      // come down on them, not beside them; but next to somebody who is being driven down first
      const k = t.z > 8 ? Math.max(0, 1 - 24 / Math.max(1, d)) * 7 : 4;
      p.vx = (t.x - p.x) * k;
      p.vy = (t.y - p.y) * k;
    }
    Snd.play('heavy');
    return;
  }
  const n = R.t < (p.chainT || 0) ? p.cn || 0 : 0,
    m = MV[n > 2 ? S.g : n > 1 ? S.e : S.h];
  p.cn = 0;
  p.ci = -1;
  strikeWith(p, m, t);
  if (n > 1) {
    p.chg = 0;
    useNote(ENDER[artKey(p)][n > 2 ? 1 : 0], elOf(elWep(m)).c);
  }
  spend(p, TUNE.stamHeavy);
}
function updPlayer(p, dt) {
  const mvv = In.move(),
    z = R.z,
    water = z.kind === 'reef',
    tile = typeAt(z, p.x, p.y),
    deep = !water && tile === T.DEEP && p.z <= 0;
  p.mode = 'swim';
  if (p.st === 'exec') return;
  if (R.feat && FEAT.hold(p, dt, mvv)) return;
  if (R.duel === 'last' && LAST.hold(p, dt, mvv)) return;
  if (p.formT > 0 && (p.formT -= dt) <= 0) {
    p.form = null;
    p.look = G.look;
    puff(p.x, p.y, '#fff');
    derive();
  }
  if (p.act && (mvv.m > 0.2 || p.st !== 'idle')) p.act = null;
  for (const k in p.cd) if (p.cd[k] > 0) p.cd[k] -= dt;
  if (p.shadow) echoStep(p, dt);
  if (p.brHome && !(p.brT > R.t)) breathHome(p);
  if (R.comboT > 0 && (R.comboT -= dt) <= 0) R.combo = p.tempo = 0;
  if (R.windT > 0) R.windT -= dt;
  if (gift('lantern') && isNight() && !R.boss) p.hp = Math.min(p.max, p.hp + p.max * 0.004 * dt);
  const near = nearestFoe(p, 200),
    nd = near ? dist(p, near) : 1e9;
  if (hasRole('Surgeon') && !near) p.hp = Math.min(p.max, p.hp + p.max * 0.02 * dt);
  if (p.hp < p.max * 0.3 && !R.boss && inTown()) p.hp += p.max * 0.01 * dt;
  if (R.foeC && (R.foeC.dead || R.foeC.gone || !R.foeC.alert || dist(R.foeC, p) > 210)) R.foeC = near && near.kind === 'foe' && near.alert && nd < 170 ? near : null;
  if (playerGround(p, dt, tile, deep, water)) return;
  if (p.cl && ALOFT.tick(p, dt, mvv)) {
    if (In.hit('use')) interact();
    return;
  }
  squareUp(p, dt, mvv, near, nd);
  updDive(p, dt, deep);
  ALOFT.grope(p);
  if (p.fx.stun > 0 || p.dead) return;
  if (p.st === 'art') {
    artOut(p, mvv);
    if (p.st === 'art') {
      p.mx = p.my = p.run = p.still = 0;
      if (In.hit('breath')) useBreath(p);
      return;
    }
  }
  if (p.st === 'slide') updSlide(p, dt, mvv);

  /* What can happen right now. A press waits a moment in the buffer (In.peek), so nothing pressed mid-swing is lost;
     a finished blow gives way first to guards, jumps and powers, then to the next blow, and last to walking off. */
  const atk = p.st === 'atk',
    since = atk && p.fired ? p.t - p.wd - (p.hold || 0) : -1,
    free = p.st === 'idle' || p.st === 'land' || p.st === 'parry',
    soft = since >= 0.03,
    chain = since >= p.rc * TUNE.chain,
    guard = p.st === 'guard',
    slide = p.st === 'slide' && p.t > 0.08,
    roll = (p.st === 'dodge' && p.t > (p.slip === 2 ? 0.1 : 0.13)) || p.st === 'tumble',
    dash = p.z <= 0 && ((R.t < (p.dashT || 0) && (roll || free)) || slide || p.st === 'tumble'),
    run = p.z <= 0 && free && p.run > 0.45 && hypot(p.mx, p.my) > 100,
    S = STYLE[artKey(p)],
    B = TUNE.buffer;

  if (deep && !water && In.peek('dodge', B) && free) {
    In.eat('dodge');
    if (p.under) dive(p, 0);
    else if (p.stam < 24) winded(p);
    else dive(p, 1);
  }
  if (In.peek('dodge', B) && !deep && (free || atk || guard || slide || p.st === 'tumble' || (p.st === 'hurt' && p.t > 0.1) || (p.st === 'knock' && p.z <= 0 && p.t > 0.34) || p.st === 'getup')) {
    In.eat('dodge');
    if (p.tired) winded(p);
    else return startDodge(p, mvv);
  }
  // at a sprint the guard button drops you into a slide
  if (In.peek('guard', 220) && free && p.run > 0.5 && p.z <= 0 && !deep && !water && !(p.slCd > R.t) && hypot(p.mx, p.my) > 100) {
    In.eat('guard');
    if (p.tired) winded(p);
    else return startSlide(p, mvv);
  }
  // a quick tap raises the guard for as long as a parry takes; holding keeps it up.
  // Only a fresh press calls a blow back, or nobody could ever strike out of a guard they are holding.
  const tap = In.peek('guard', 220);
  if ((((In.down('guard') || tap) && (free || soft)) || (tap && atk && !p.fired && p.t < p.wd * 0.5)) && !guard && p.z <= 0 && !deep) {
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
  // a guard just raised stays up for a moment, whatever is pressed after it: the parry comes first, the attack waits its turn
  const act = free || chain || (guard && p.t > TUNE.guardMin) || roll || slide;
  if (In.peek('light', B) && act && !deep) {
    In.eat('light');
    return lightAttack(p, S, mvv, dash, run);
  }
  if (In.peek('heavy', B) && act && !deep) {
    In.eat('heavy');
    return heavyAttack(p, S, mvv);
  }
  if (p.wv && p.fired) {
    p.wv = 0;
    const E = ends(p),
      tide = curWep().sp === 'tide';
    if (E && E.go) E.go(p);
    else if (S.beyond) S.beyond(p);
    // the wave everybody's last blow throws from mastery 6 on; a cutlass that has learned better throws three of its own
    if (tide || (!S.beyond && (G.mast[G.wk()] | 0) >= 6 && !(E && E === ENDING.blade)))
      fireMove(p, { k: 'wave', el: tide ? 'tide' : elWep(MV[S.l[0]]).el, sp: 260, rad: 14, rg: 130, d: 0.8, kb: 60 });
  }
  if (In.peek('jump', B)) {
    if (soft && p.z <= 0 && p.mv && p.mv.d) {
      In.eat('jump');
      const t = aimAssist(p, mvv);
      startMove(p, elWep((G.mast[G.wk()] | 0) >= 3 ? MV.rise3 : MV.rise), t);
      p.air2 = 0;
      return;
    }
    if (deep && p.under) {
      In.eat('jump');
      dive(p, 0);
    } else if ((free || guard || roll || slide) && (p.z <= 0 || (p.jumps | 0) < jumpsOf()) && !deep) {
      In.eat('jump');
      leap(p, mvv, roll, slide);
    }
  }
  if (artsOn()) {
    // the weapon's own techniques: a press waits for the blow in progress, or for solid ground
    if ((act || soft) && !deep)
      for (let i = 0; i < 4; i++) {
        const k = i < 3 ? 's' + (i + 1) : 'ult';
        if (!In.peek(k, B)) continue;
        const r = castArt(p, i, mvv);
        if (r) In.eat(k);
        if (r > 0) return;
      }
  } else if (free || soft || guard) {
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
  if (In.hit('flip')) flipSet();
  if (In.hit('breath')) useBreath(p);
  if (In.hit('swapb')) {
    const o = Object.keys(G.breaths);
    if (o.length) {
      G.breath = o[(o.indexOf(G.breath) + 1) % o.length];
      p.brHome = null;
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
function castShard(p, m, k, mvv) {
  const t = aimAssist(p, mvv),
    sv = G.shards[G.shard],
    aw = sv.lv >= 10;
  const mm = Object.assign({}, m, { d: m.d * (1 + sv.lv * 0.06), pw: 1 });
  if (aw) {
    if (mm.n && /proj|rain|crawl|ring/.test(mm.k)) mm.n = Math.ceil(mm.n * 1.5);
    if (mm.rg && /zone|circle|arc/.test(mm.k)) mm.rg *= 1.25;
  }
  if (kn(p, 'shard.a1')) mm.on = echoes;
  startMove(p, mm, t && dist(p, t) < 200 ? t : null);
  DEEDS.used('pows', G.shard + k);
  p.cd[k] = m.cd * (aw ? 0.8 : 1) * (fed('toll') ? 0.9 : 1) * (toll('kiln') && /rain|storm/.test(R.wx.k) ? 1.35 : 1);
  shardXp(0.8);
  useNote(m.nm, EL[m.el].c);
}
const useNote = (s, c) => {
  R.moveNote = { s, c, t: 1.1 };
};
function ultCine(p, D, mvv) {
  const m = Object.assign({}, D.u, { d: D.u.d * (1 + G.shards[G.shard].lv * 0.06), pw: 1 }),
    t = aimAssist(p, mvv),
    E = EL[D.el];
  DEEDS.used('pows', G.shard + 'u');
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
    if (kn(p, 'shard.u')) m.on = (e, q, T_) => echoPower(e, q, T_, 1);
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
  const cost = breathCost(),
    adv = (G.mast.breath | 0) >= 5;
  if (p.br < cost) {
    toast('Not enough breath: parry and dodge to earn it');
    return;
  }
  p.br -= cost;
  Snd.play('hush');
  useNote(B_.n, '#c9f3ff');
  quest('breath', { k });
  if (k === 'still') {
    R.still = (adv ? 5 : 3.2) + (kn(p, 'breath.a1') ? 2 : 0);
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
  // standing free, the whole body breathes. In the middle of something else it is only a breath.
  if (p.z <= 0 && !p.under && !p.cl && (p.st === 'idle' || p.st === 'land' || p.st === 'parry')) {
    startMove(p, BREATHE[k]);
    if (k === 'loud') p.inv = Math.max(p.inv, 0.3); // nobody takes a breath like that away from you
  } else if (k === 'loud') loudBreath(p);
  breathed(p, k, cost > 0);
}
function playerDown(a) {
  const b = R.boss;
  if (b && b.B && b.B.master) return LAST.lost(b); // a lesson is not a death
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
    if (b && b.D && !b.felled) {
      // they have something to say about it
      const L = (b.D.bark && b.D.bark.gloat) || GLOAT[b.bid];
      R.haz = [];
      b.peace = true;
      b.st = 'idle';
      b.mv = null;
      b.act = b.D.greet || b.D.wait || null;
      R.focus = b;
      R.zoomT = 1.6;
      yield 0.5;
      if (L) yield* speak(b, rnd.pick(L), 1.7);
    }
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
  const t = d < 230 && !(R.boss && R.boss.peace) && nearestFoe(e, toll('hush') ? 200 : 150);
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
      e.think = !e.cre && e.sty !== 'cast' && e.cstep < STYLE[e.sty].l.length ? 0.03 : rnd.r(0.7, 1.4);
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

/** People who share a camp or a cave with animals do not fight them: whoever lives there is on one side. */
const lair = e => {
  e.team = 'lair';
  return e;
};
/** Give somebody a place to be, and something to do there until they see you. */
function restAt(e, x, y, act, f) {
  lair(e);
  const beast = !e.look,
    q = solid(R.z, x, y, 'walk') ? e : { x, y };
  e.x = e.hx = q.x;
  e.y = e.hy = q.y;
  e.rest = beast ? 'none' : act;
  e.restF = f;
  e.f = f;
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
      R.ents.push(mkEnt({ kind: 'npc', team: 'neutral', d, isl: id, job: d.job, n: d.n, x: w.x, y: w.y, look: d.look, spd: 46, hidden: !!w.hide }));
    }
    G.home = id;
    spawnCritters(id);
    const gt = { ledger: 'clerk', pirate: 'cutter', free: 'bailiff', choir: 'chorister', player: 'cutter', rival: 'cutter', none: null }[st.own];
    if (gt)
      for (let i = 0; i < 3; i++) {
        const q = freeSpot(R.z, S.town.x + [-120, 120, 30][i], S.town.y + [50, 50, 96][i], 'dry'),
          e = spawnFoe(gt, q.x, q.y, lv + 1);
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
        // they are at home: sitting, talking, or keeping half an eye on the road
        const [x, y, act, f] = WILD.SEATS[q],
          s = WILD.side(c),
          e = spawnFoe(D.foes[(q + i) % D.foes.length], c.x + x * s, c.y + y, lv, { elite: q === 0 && i === 1 });
        e.camp = i;
        restAt(e, c.x + x * s, c.y + y, act, f * s);
      }
    });
  // somebody minds the cache in the woods for as long as there is something in it
  if (!D.small && !G.done[id + '.chest'] && S.hide)
    for (const [x, y, act, f, k] of [[-20, 16, 'look', -1, 1], [18, 26, 'sitdrink', 1, 0]]) {
      const s = WILD.side(S.hide),
        e = spawnFoe(D.foes[(k + 1) % D.foes.length], S.hide.x + x * s, S.hide.y + y, lv + k, { elite: k === 1 });
      e.cache = 1;
      restAt(e, S.hide.x + x * s, S.hide.y + y, act, f * s);
    }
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
  SCHOOL.populate(id);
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
  clearSet();
}

/** Move the player to another place (cave, reef, deck, or back) and fill it with whoever lives there. */
function enterZone(z, x, y) {
  R.out = null;
  if (R.feat) FEAT.end(false);
  if (R.brawl) PLAY.settleQuiet();
  depopulate();
  goZone(z, x, y);
  if (z.kind === 'world') {
    const i = z.is[(y >> 4) * z.w + (x >> 4)];
    if (i) populate(ISL[i - 1]);
  }
  if (!R.sail) placeCrew();
}
/** The move itself: the new ground, the player on it, and nothing left over from the last place. */
function goZone(z, x, y) {
  if (R.z && R.z !== z && R.z !== WORLD) GROUND.free(R.z); // rooms, caves and decks are made anew each time
  R.z = z;
  R.haz = [];
  R.parts = [];
  R.fx = [];
  R.decals = [];
  R.says = [];
  R.foeC = R.tgt = R.vic = null;
  endExec();
  R.p.mx = R.p.my = 0;
  if (R.p.cl) ALOFT.drop(R.p);
  if (R.p.st === 'climb' || R.p.st === 'perch') R.p.st = 'idle';
  R.p.under = 0;
  R.p.x = x;
  R.p.y = y;
  R.p.z = 0;
  R.p.vx = R.p.vy = 0;
  for (const e of R.ents) if (e.peg) e.peg.gone = 0;
  R.ents = R.ents.filter(e => e.kind === 'player');
  if (!R.ents.includes(R.p)) R.ents.push(R.p);
  R.cam.x = x;
  R.cam.y = y;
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
    for (let q = 0; q < (last ? 2 : 2 + (i % 2)); q++) lair(spawnFoe(rnd.pick(z.foes), c.x + rnd.r(-40, 40), c.y + rnd.r(-30, 30), z.lvl));
    if (last) lair(spawnFoe(z.foes[0], c.x, c.y, z.lvl + 1, { elite: 1, name: 'Deep ' + FOES[z.foes[0]].n, tag: 'cb.' + id }));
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
    sty = r.pick(Object.keys(STYLE)),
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
    wpn: wepOf(sty, 2),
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
function rivalFight(x, y) {
  R.ents = R.ents.filter(e => !e.rival);
  const s = freeSpot(R.z, x, y),
    e = spawnBoss('rival', s.x, s.y, {});
  e.lvl = G.rival.lvl;
  e.max = e.hp = TUNE.bHp(e.lvl) * 0.8;
  e.atk = TUNE.bAtk(e.lvl);
  G.rival.met++;
  bossIntro(e);
}
