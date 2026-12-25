'use strict';
/* Saltwake at sea: sailing by wind, broadsides, boarding, chases and the thing underneath. */
const shipStat = (cls, up = {}) => {
  const S = SHIPS[cls];
  return {
    hp: S.hp * (1 + (up.hull | 0) * 0.18),
    spd: S.spd * (1 + (up.sails | 0) * 0.07),
    turn: S.turn * (1 + (up.rudder | 0) * 0.1),
    dmg: 1 + (up.guns | 0) * 0.15,
    guns: S.guns,
  };
};
const myShipStat = () => shipStat(G.ship.cls, G.ship.up);
const AMMO = { round: { n: 'Round shot', d: 1 }, chain: { n: 'Chain shot', d: 0.5, sail: 1 }, grape: { n: 'Grapeshot', d: 0.45, crew: 1 } };
const SHIPN = {
  ledger: ['Prompt Payment', 'Second Notice', 'Reasonable Doubt', 'Accrual', 'Final Balance', 'Carried Forward'],
  pirate: ['Rude Awakening', 'Borrowed Time', 'Salty Aunt', 'No Such Luck', 'Merry Hell', 'Loose Tooth'],
  free: ['Patience', 'Honest Weight', 'Plum Duff', 'Second Helping', 'Bread and Butter'],
  choir: ['Vesper', 'Low Mass', 'Undersong'],
};
const LIV = {
  ledger: { hullC: '#e0d3b8', sailC: '#26315a', flagS: 2, flagC: '#f2c14e' },
  pirate: { hullC: '#4a3226', sailC: '#8a2f3a', flagS: 0, flagC: '#f3ead6' },
  free: { hullC: '#7a4a30', sailC: '#f3ead6', flagS: 3, flagC: '#2f7f80' },
  choir: { hullC: '#14464a', sailC: '#f0d98a', flagS: 4, flagC: '#14464a' },
  rival: { hullC: '#2a2148', sailC: '#d95fd0', flagS: 5, flagC: '#fff' },
};
let fleetSeq = 1;
/** A vessel in the persistent world fleet. */
function mkVessel(fac, cls, from, to, o) {
  const a = WORLD.info[from].spots.ship,
    S = shipStat(cls);
  return Object.assign(
    {
      id: 'v' + fleetSeq++ + '_' + rnd.i(1e3, 9e3),
      fac,
      cls,
      n: rnd.pick(SHIPN[fac] || SHIPN.pirate),
      x: a.x,
      y: a.y,
      dir: 0,
      v: 0,
      hp: S.hp,
      max: S.hp,
      crew: 100,
      sail: 100,
      from,
      to,
      lvl: Math.max(1, Math.round((ISLES[from].lvl + ISLES[to].lvl) / 2)),
      rl: 0,
    },
    o,
  );
}
const vLook = v => v.look || (v.look = Object.assign({ cls: v.cls }, LIV[v.fac] || LIV.pirate));
const myLook = () => ({ cls: G.ship.cls, hullC: G.ship.hullC, sailC: G.ship.sailC, flagS: G.flag.s, flagC: G.flag.c });
const vHostile = v =>
  v.fac === 'ledger' ? (G.bounty > 1500 && G.rep.ledger < 10) || v.angry : v.fac === 'pirate' ? G.rep.pirate < 25 || v.angry : v.angry;
function placeShipAt(id) {
  const s = WORLD.info[id].spots.ship,
    w = freeSpot(WORLD, s.x, s.y, 'ship', 400);
  G.ship.x = w.x;
  G.ship.y = w.y;
  G.ship.v = 0;
}
function boardShip() {
  R.sail = true;
  depopulate();
  R.ents = [R.p];
  R.p.st = 'idle';
  R.p.hold = 0;
  const w = freeSpot(WORLD, G.ship.x, G.ship.y, 'ship', 300);
  G.ship.x = w.x;
  G.ship.y = w.y;
  G.ship.v = 0;
  Snd.play('splash');
  UI.mode();
  toast(In.touch ? 'Steer with the stick. Guns fire sideways. Mind the wind.' : 'WASD steers. J fires sideways. Mind the wind.', '', 'sail1');
  quest('sail');
}
function tryLand() {
  const s = G.ship;
  let b = null,
    bd = 90;
  for (let r = 10; r < 90; r += 6)
    for (let a = 0; a < 20; a++) {
      const x = s.x + Math.cos((a / 20) * TAU) * r,
        y = s.y + Math.sin((a / 20) * TAU) * r,
        t = typeAt(WORLD, x, y);
      if (t > 1 && !BLOCK[t] && !solid(WORLD, x, y, 'walk') && r < bd) {
        bd = r - (t === T.DOCK ? 14 : 0);
        b = { x, y };
      }
    }
  if (!b) {
    toast('No landing here: come closer to a shore or dock');
    return false;
  }
  R.sail = false;
  s.v = 0;
  enterZone(WORLD, b.x, b.y);
  UI.mode();
  save();
  return true;
}

const seaWx = () => ({ clear: 0, wind: 0.35, fog: 0.1, rain: 0.4, storm: 1, snow: 0.3, heat: 0, ash: 0.1 })[R.wx.k] || 0;
/** Player's ship: heading, wind and momentum. */
function updSail(dt) {
  const s = G.ship,
    S = SHIPS[s.cls],
    st = myShipStat(),
    mv = In.move(),
    rough = seaWx() * (hasRole('Navigator') ? 0.5 : 1);
  s.hp = Math.min(s.hp, st.hp);
  if (hasRole('Shipwright') && s.hp < st.hp) s.hp += st.hp * 0.006 * dt;
  let want = 0;
  if (mv.m > 0.15) {
    const a = Math.atan2(mv.y * 1.2, mv.x),
      d = angDiff(s.dir, a);
    s.dir += clamp(d, -st.turn * dt * (R.gust > 0 ? 2.2 : 1), st.turn * dt * (R.gust > 0 ? 2.2 : 1));
    want = mv.m * (Math.abs(d) > 1.9 ? 0.35 : 1);
  }
  const wa = S.legend ? 1 : Math.cos(angDiff(s.dir, G.wind)),
    wf = 1 + wa * 0.28 - rough * 0.12;
  R.windF = wf;
  const top = TUNE.sail * st.spd * wf * (hasRole('Helm') ? 1.08 : 1) * (boon('orchardback') ? 1.12 : 1) * (R.gust > 0 ? 1.8 : 1) * (R.ropes > 0 ? 0.4 : 1);
  s.v += (want * top - s.v) * Math.min(1, dt * (want ? 0.9 : 0.5));
  if (R.gust > 0) R.gust -= dt;
  if (R.ropes > 0) R.ropes -= dt;
  R.gustCd = Math.max(0, (R.gustCd || 0) - dt);
  const hit = moveIn(WORLD, s, Math.cos(s.dir) * s.v * dt, Math.sin(s.dir) * s.v * 0.82 * dt, 'ship');
  if (hit && s.v > 45 && !(R.bump > R.t)) {
    R.bump = R.t + 1;
    s.hp -= s.v * 0.12;
    shake(5);
    Snd.play('stone');
    toast('Shallows! Mind the hull.');
  }
  if (hit) s.v *= 0.9;
  if (rough > 0.6) {
    s.x += Math.cos(G.wind) * 9 * dt;
    s.y += Math.sin(G.wind) * 7 * dt;
  }
  const tl = WORLD.info.toll;
  if (!G.flags.fogOpen && hypot(s.x - tl.cx, s.y - tl.cy) < tl.r + 210) {
    const a = Math.atan2(s.y - tl.cy, s.x - tl.cx);
    s.x = tl.cx + Math.cos(a) * (tl.r + 212);
    s.y = tl.cy + Math.sin(a) * (tl.r + 212);
    s.v *= 0.5;
    if (!(R.fogT > R.t)) {
      R.fogT = R.t + 7;
      toast('The fog turns the bow around. Something in it wants five verses first.');
    }
  }
  R.p.x = s.x;
  R.p.y = s.y;
  if (s.v > 18) {
    R.wake = (R.wake || 0) + dt * s.v;
    if (R.wake > 7) {
      R.wake = 0;
      for (const q of [-1, 1])
        part(
          s.x - Math.cos(s.dir) * S.len * 0.8 - Math.sin(s.dir) * q * S.wid * 0.6,
          s.y - Math.sin(s.dir) * S.len * 0.6 + Math.cos(s.dir) * q * S.wid * 0.5,
          0,
          { c: '#d8f1f0', l: 1.1, s: 2, vx: -Math.sin(s.dir) * q * 9, vy: Math.cos(s.dir) * q * 7 },
        );
    }
  }
  s.rl = Math.max(0, (s.rl || 0) - dt);
  if (In.hit('light')) broadside();
  if (In.hit('dodge') && !(R.gustCd > 0)) {
    R.gust = 0.9;
    R.gustCd = 5;
    Snd.play('wind');
    useNote('Hard over!', '#eafff2');
  }
  if (In.hit('swap') || In.hit('heavy')) {
    const k = Object.keys(AMMO);
    s.ammo = k[(k.indexOf(s.ammo || 'round') + 1) % 3];
    toast(AMMO[s.ammo].n);
    UI.hud(1);
  }
  R.brace = In.down('guard');
  if (R.brace) s.v *= 1 - 0.5 * dt;
  if (In.hit('use')) seaUse();
  if (s.hp <= 0) sinkMe();
  for (const id in WORLD.info) {
    const I = WORLD.info[id];
    if (!G.isl[id].spot && hypot(I.cx - s.x, I.cy - s.y) < I.r + 190) {
      G.isl[id].spot = 1;
      if (ISLES[id].hidden) {
        toast(`${ISLES[id].n} was not on the chart.`, 'big');
        Snd.play('bell');
        addNews('island', { isl: id });
        giveXp(120);
      } else toast(`${ISLES[id].n} on the horizon`);
    }
  }
}
function seaUse() {
  const s = G.ship;
  if (R.sight && dist(R.sight, s) < 70) {
    sightUse(R.sight);
    return;
  }
  const v = nearVessel(82, x => x.hp < x.max * 0.4 || x.crew < 40 || x.sail < 30);
  if (v && (v.combat || vHostile(v))) {
    boardVessel(v);
    return;
  }
  const f = nearVessel(80, x => !vHostile(x));
  if (f && !f.met) {
    hail(f);
    return;
  }
  tryLand();
}
const nearVessel = (r, fn) => {
  let b = null;
  for (const v of G.fleet) {
    if (v.gone || v.sinking || (fn && !fn(v))) continue;
    const d = dist(v, G.ship);
    if (d < r) {
      r = d;
      b = v;
    }
  }
  return b;
};
/** Fire whichever side bears on the nearest target. Guns only point sideways: position is the skill. */
function broadside() {
  const s = G.ship;
  if (s.rl > 0) {
    return;
  }
  const st = myShipStat(),
    S = SHIPS[s.cls],
    t = nearVessel(290) || (R.eel && dist(R.eel, s) < 290 ? R.eel : null);
  let side = 1;
  if (t) side = Math.sin(angDiff(s.dir, angTo(s, t))) >= 0 ? 1 : -1;
  const beam = s.dir + (side * Math.PI) / 2,
    off = t ? clamp(angDiff(beam, angTo(s, t)), -0.62, 0.62) : 0,
    a = beam + off,
    rng = t ? clamp(dist(s, t), 60, 260) : 170,
    lead = t && t.v ? { x: (Math.cos(t.dir) * t.v * rng) / 260, y: ((Math.sin(t.dir) * t.v * rng) / 260) * 0.8 } : { x: 0, y: 0 };
  s.rl = 2.3 * (hasRole('Gunner') ? 0.85 : 1);
  const am = AMMO[s.ammo || 'round'];
  for (let i = 0; i < st.guns; i++) {
    const u = st.guns > 1 ? i / (st.guns - 1) - 0.5 : 0,
      ox = Math.cos(s.dir) * u * S.len * 1.3,
      oy = Math.sin(s.dir) * u * S.len,
      sp = rnd.r(-9, 9);
    ball({ x: s.x + ox, y: s.y + oy }, s.x + ox * 0.7 + Math.cos(a) * (rng + sp) + lead.x, s.y + oy * 0.7 + Math.sin(a) * (rng + sp) * 0.9 + lead.y, {
      my: 1,
      d: (11 + G.lvl * 1.3) * st.dmg * (hasRole('Gunner') ? 1.2 : 1) * am.d,
      am,
      dl: i * 0.06,
    });
  }
  shake(4);
  if (t && t.fac) {
    t.combat = 1;
    t.angry = 1;
    if (t.fac === 'free') rep('free', -4);
    if (t.fac === 'ledger' && !t.shotAt) {
      t.shotAt = 1;
      addBounty(150, 'sea');
    }
  }
}
function ball(from, x, y, o) {
  R.haz.push(
    Object.assign(
      {
        k: 'ball',
        x0: from.x,
        y0: from.y,
        x: from.x,
        y: from.y,
        x1: x,
        y1: y,
        z: 8,
        t: -(o.dl || 0),
        dur: 0.35 + hypot(x - from.x, y - from.y) / 330,
        rad: 15,
      },
      o,
    ),
  );
}
function updBalls(dt) {
  for (const h of R.haz)
    if (h.k === 'ball') {
      if (h.t >= 0 && !h.lit) {
        h.lit = 1;
        Snd.play('cannon');
        burst(h.x0, h.y0, 8, ['#fff', '#cfd6e0', '#ffb347'], 6, 50, { g: -20, l: 0.7 });
      }
      const u = clamp(h.t / h.dur, 0, 1);
      h.x = lerp(h.x0, h.x1, u);
      h.y = lerp(h.y0, h.y1, u);
      h.z = 8 + Math.sin(u * Math.PI) * 34;
      if (u >= 1 && !h.done) {
        h.done = 1;
        h.t = 99;
        let hit = false;
        const S0 = c => SHIPS[c].len * 0.85;
        if (h.my || h.vs)
          for (const v of G.fleet) {
            if (v.gone || v.sinking || h.vs === v) continue;
            if (hypot(v.x - h.x, (v.y - h.y) * 1.2) < S0(v.cls)) {
              hit = true;
              dmgVessel(v, h);
              break;
            }
          }
        if (h.my && R.eel && !hit)
          for (const q of R.eel.seg)
            if (hypot(q.x - h.x, q.y - h.y) < 24) {
              hit = true;
              hitEel(h.d);
              break;
            }
        if (!h.my && !hit && hypot(G.ship.x - h.x, (G.ship.y - h.y) * 1.2) < S0(G.ship.cls)) {
          hit = true;
          hurtShip(h.d);
        }
        if (hit) {
          burst(h.x, h.y, 12, ['#ffb347', '#6b4a33', '#fff'], 14, 130);
          Snd.play('big');
        } else {
          burst(h.x, h.y, 0, ['#e4f6f2', '#8fe6ff'], 9, 90);
          Snd.play('splash');
        }
      }
    }
}
function hurtShip(d) {
  if (R.cine) return;
  d *= (R.brace ? 0.4 : 1) * [0.65, 1, 1.4][G.opt.diff];
  G.ship.hp -= d;
  num(G.ship.x, G.ship.y, 40, Math.round(d), '#ff9d9d', 1);
  shake(R.brace ? 3 : 7);
  flash(0.15, '#a02c3c');
}
function dmgVessel(v, h) {
  const d = h.d * rnd.r(0.85, 1.15);
  v.hp -= d;
  if (h.am && h.am.sail) v.sail = Math.max(0, v.sail - 16);
  if (h.am && h.am.crew) v.crew = Math.max(0, v.crew - 14);
  v.combat = h.my ? 1 : v.combat;
  num(v.x, v.y, 36, Math.round(d), '#fff');
  if (v.hp <= 0) sinkVessel(v, h.my);
}
function sinkVessel(v, mine) {
  if (v.sinking) return;
  v.sinking = 0.001;
  v.hp = 0;
  Snd.play('big');
  Snd.play('water');
  if (dist(v, G.ship) < 400) shake(8);
  if (mine) {
    G.st.sunk++;
    giveXp(40 + v.lvl * 22);
    giveCoin(40 + v.lvl * 16);
    if (v.fac === 'ledger') {
      addBounty(400 + v.lvl * 90, 'ship');
      rep('ledger', -6);
    } else if (v.fac === 'pirate') {
      addBounty(120 + v.lvl * 40, 'pirate');
      rep('free', 3);
    } else rep('free', -14);
    addNews('sunk', { who: v.n, fac: v.fac });
    quest('sink', { fac: v.fac, tag: v.tag });
    if (v.tag) tagKilled(v);
    if (v.loot !== 0) R.sight = R.sight || { k: 'flotsam', x: v.x, y: v.y, t: 0 };
    crewReact('fight', 2);
  }
}
function sinkMe() {
  const s = G.ship;
  runCine(function* () {
    UI.bars(true);
    R.focus = s;
    R.zoomT = 1.5;
    Snd.play('big');
    for (let i = 0; i < 12; i++) {
      burst(s.x + rnd.r(-20, 20), s.y + rnd.r(-10, 10), 8, ['#ffb347', '#6b4a33', '#fff'], 14, 130);
      shake(8);
      R.sinkMe = (i + 1) / 12;
      yield 0.16;
    }
    UI.fade(1);
    yield 1;
    R.sinkMe = 0;
    const loss = Math.round(G.coin * 0.15);
    G.coin -= loss;
    s.hp = myShipStat().hp * 0.6;
    R.eel = null;
    R.haz = [];
    const id = G.home;
    placeShipAt(id);
    R.sail = false;
    const q = WORLD.info[id].spots.town;
    for (const v of G.fleet) {
      v.combat = 0;
      v.angry = 0;
    }
    enterZone(WORLD, q.x, q.y + 60);
    UI.mode();
    yield 0.4;
    UI.fade(0);
    toast(`Fishermen towed what was left to ${ISLES[id].n}. ${fmt(loss)} coin for the trouble.`);
    save();
  });
}

/** Every ship in the world sails its own route; nearby ones think harder. */
function updFleet(dt) {
  const s = G.ship;
  for (const v of G.fleet) {
    if (v.gone) continue;
    if (v.sinking) {
      v.sinking += dt * 0.45;
      if (rnd() < 0.4 && dist(v, s) < 400) burst(v.x + rnd.r(-20, 20), v.y, 4, ['#e4f6f2', '#6b4a33', '#ffb347'], 3, 70);
      if (v.sinking >= 1) v.gone = true;
      continue;
    }
    const near = R.z === WORLD && hypot(v.x - R.p.x, v.y - R.p.y) < 620,
      st = shipStat(v.cls),
      d = dist(v, s);
    let tx,
      ty,
      foe = null;
    const D = WORLD.info[v.to].spots.ship;
    tx = D.x;
    ty = D.y;
    if (R.sail && near && !R.cine) {
      if (v.combat || (vHostile(v) && d < 330) || v.hunt) {
        foe = s;
        if (!v.combat && d < 300) {
          v.combat = 1;
          toast(`${v.n} is ${v.fac === 'ledger' ? 'closing to collect' : 'running out her guns'}`);
        }
      }
    }
    if (!foe && near)
      for (const o of G.fleet)
        if (
          o !== v &&
          !o.gone &&
          !o.sinking &&
          dist(o, v) < 230 &&
          ((o.fac === 'ledger' && v.fac === 'pirate') || (o.fac === 'pirate' && v.fac === 'ledger'))
        ) {
          foe = o;
          break;
        }
    let want,
      sp = TUNE.sail * st.spd * 0.72 * (0.35 + (0.65 * v.sail) / 100);
    if (foe) {
      const a = angTo(v, foe),
        q = dist(v, foe);
      want = q > 170 ? a : q < 90 ? a + Math.PI : a + (((Math.sin(angDiff(v.dir, a)) > 0 ? -1 : 1) * Math.PI) / 2) * -1;
      if (q <= 170 && q >= 90) {
        const o1 = a + Math.PI / 2,
          o2 = a - Math.PI / 2;
        want = Math.abs(angDiff(v.dir, o1)) < Math.abs(angDiff(v.dir, o2)) ? o1 : o2;
      }
      v.rl -= dt * (0.5 + v.crew / 200);
      if (q < 235 && v.rl <= 0 && Math.abs(Math.abs(angDiff(v.dir, a)) - Math.PI / 2) < 0.75) {
        v.rl = 3.4 + rnd();
        for (let i = 0; i < st.guns; i++) {
          const e = rnd.r(-26, 26);
          ball(v, foe.x + Math.cos(foe.dir || 0) * (foe.v || 0) * 0.55 + e, foe.y + Math.sin(foe.dir || 0) * (foe.v || 0) * 0.45 + rnd.r(-20, 20), {
            d: 5 + v.lvl * 1.25,
            dl: i * 0.09,
            vs: foe === s ? null : v,
          });
        }
      }
      if (q > 520) {
        v.combat = 0;
        v.hunt = 0;
      }
    } else want = Math.atan2(ty - v.y, tx - v.x);
    if (near) {
      for (let i = 0; i < 6; i++) {
        const a = want + [0, 0.5, -0.5, 1.1, -1.1, 2][i];
        if (!solid(WORLD, v.x + Math.cos(a) * 70, v.y + Math.sin(a) * 60, 'ship')) {
          want = a;
          break;
        }
      }
      v.dir += clamp(angDiff(v.dir, want), -st.turn * 0.75 * dt, st.turn * 0.75 * dt);
      v.v = lerp(v.v || 0, sp, dt);
      moveIn(WORLD, v, Math.cos(v.dir) * v.v * dt, Math.sin(v.dir) * v.v * 0.82 * dt, 'ship');
      if (rnd() < 0.2)
        part(v.x - Math.cos(v.dir) * SHIPS[v.cls].len * 0.8, v.y - Math.sin(v.dir) * SHIPS[v.cls].len * 0.6, 0, { c: '#d8f1f0', l: 0.9, s: 2 });
    } else {
      v.dir = want;
      v.v = sp;
      v.x += Math.cos(want) * sp * dt;
      v.y += Math.sin(want) * sp * dt;
      if (v.combat) v.combat = 0;
    }
    if (hypot(D.x - v.x, D.y - v.y) < 60) arrive(v);
  }
  G.fleet = G.fleet.filter(v => !v.gone);
}
function hail(v) {
  v.met = 1;
  const m = v.fac === 'free';
  UI.talk({
    n: `The ${v.n}`,
    t: FAC[v.fac].n,
    s: m
      ? `Fair tide! ${rnd.pick(['We have goods below and gossip above.', 'Bound for ' + ISLES[v.to].n + ', if the wind agrees.'])}`
      : v.fac === 'ledger'
        ? 'Heave to and... oh. You are not on our list. Carry on, citizen.'
        : 'You have the look of one of ours. Drink?',
    o: [
      m && {
        t: `Buy supplies: repair hull (${Math.round(30 + G.lvl * 6)} coin)`,
        f: () => {
          const c = Math.round(30 + G.lvl * 6);
          if (G.coin < c) return toast('Not enough coin');
          G.coin -= c;
          G.ship.hp = myShipStat().hp;
          toast('Hull repaired');
        },
      },
      {
        t: 'What is the news?',
        f: () => {
          const r = rumour();
          UI.talk({ n: `The ${v.n}`, s: r, o: [{ t: 'Thanks' }] });
        },
      },
      {
        t: 'Your cargo. Now.',
        f: () => {
          v.angry = 1;
          v.combat = 1;
          rep(v.fac, -8);
          crewReact('cruel', 5);
          crewReact('greed', 5);
        },
      },
      { t: 'Sail on' },
    ].filter(Boolean),
  });
}
/** Grapple and fight across: deck battle against the crew and their captain. */
function boardVessel(v) {
  const big = SHIPS[v.cls].len > 45,
    z = genDeck(big),
    s = G.ship;
  R.vessel = v;
  R.back = { sail: 1 };
  quest('board', { fac: v.fac });
  runCine(function* () {
    UI.bars(true);
    R.focus = v;
    R.zoomT = 1.5;
    Snd.play('wind');
    UI.card({ a: `Boarding the ${v.n}`, b: FAC[v.fac].n });
    for (let i = 0; i < 3; i++) {
      R.haz.push({ k: 'rope', x: s.x, y: s.y - 14, x1: v.x + (i - 1) * 14, y1: v.y - 14, t: 0, dur: 1.3 });
      Snd.play('swing');
      yield 0.22;
    }
    yield 0.8;
    UI.card(null);
    UI.fade(1);
    yield 0.4;
    R.sail = false;
    enterZone(z, z.spawn.x, z.spawn.y);
    UI.mode();
    const F =
        v.fac === 'ledger' ? ['clerk', 'bailiff', 'assessor'] : v.fac === 'choir' ? ['chorister', 'tidesinger'] : ['cutter', 'gunner', 'reaver'],
      n = Math.round((big ? 7 : 4) * (0.5 + v.crew / 200));
    for (let i = 0; i < n; i++) {
      const e = spawnFoe(F[i % F.length], z.end.x - 60 - rnd() * 130, z.end.y + rnd.r(-50, 50), v.lvl);
      e.alert = 1;
      e.deck = 1;
    }
    const c = spawnFoe(v.fac === 'ledger' ? 'hound' : v.fac === 'choir' ? 'chorister' : 'reaver', z.end.x, z.end.y, v.lvl + 1, {
      elite: 1,
      name: 'Captain ' + rnd.pick(['Grist', 'Mallory', 'Teague', 'Pike', 'Sorrow', 'Bligh-Hatton', 'Wormwood']),
    });
    c.deck = 1;
    c.capn = 1;
    UI.fade(0);
  });
}
function deckCheck() {
  if (R.z.kind !== 'deck' || R.cine || R.ents.some(e => e.deck && !e.dead)) return;
  const v = R.vessel;
  if (!v || v.taken) return;
  v.taken = 1;
  giveXp(60 + v.lvl * 26);
  G.st.boarded++;
  const loot = 90 + v.lvl * 34;
  runCine(function* () {
    yield 0.8;
    R.p.pose = 'win';
    R.p.at = 0;
    Snd.play('level');
    yield 1.2;
    R.p.pose = null;
  });
  if (v.prize) later(2.2, () => lootWeapon(v.prize));
  later(2.3, () =>
      UI.talk({
        n: `The ${v.n} is yours`,
        s: 'Her crew lay down their arms. The hold is open.',
        o: [
          {
            t: `Take the cargo (${fmt(loot)} coin) and let them sail`,
            f: () => {
              giveCoin(loot);
              crewReact('mercy', 5);
              v.angry = v.combat = 0;
              v.hp = v.max * 0.5;
              v.met = 1;
              rep(v.fac, 1);
              done(false);
            },
          },
          {
            t: 'Take everything and scuttle her',
            f: () => {
              giveCoin(loot * 1.5);
              crewReact('cruel', 5);
              crewReact('chaos', 5);
              done(true);
            },
          },
          {
            t: 'Offer berths to the best of them',
            f: () => {
              const n = genDeckhand(v);
              giveCoin(loot * 0.5);
              if (G.crew.length < 6 + SHIPS[G.ship.cls].hold) recruit(n.id, n.def);
              else toast('No room below');
              v.met = 1;
              v.angry = v.combat = 0;
              v.hp = v.max * 0.5;
              done(false);
            },
          },
        ],
      }),
  );
  const done = sink => {
    R.sail = true;
    enterZone(WORLD, G.ship.x, G.ship.y);
    UI.mode();
    if (sink) {
      v.loot = 0;
      sinkVessel(v, true);
    } else if (v.tag) tagKilled(v);
    quest('boarded', { fac: v.fac });
    save();
  };
}
/** A generated companion with their own temper, taste and voice. */
function genDeckhand(v) {
  const r = RNG((Date.now() ^ strHash(v.id)) >>> 0),
    id = 'gen' + r.i(1e4, 9e4),
    sty = r.pick(['blade', 'spear', 'fists', 'heavy', 'gun']);
  return {
    id,
    def: {
      n:
        r.pick(['Salt', 'Nim', 'Bosun', 'Little', 'Red', 'Quiet', 'Lucky']) +
        ' ' +
        r.pick(['Harrow', 'Odd', 'Finch', 'Tarn', 'Moll', 'Ash', 'Grieve']),
      role: r.pick(['Deckhand', 'Gunner', 'Helm', 'Shipwright', 'Cook', 'Lookout']),
      sty,
      wpn: { blade: 'cutlass', spear: 'boathook', fists: 'wraps', heavy: 'oar', gun: 'flintlock' }[sty],
      trait: r.pick(Object.keys(TRAITS)),
      likes: r.pick(['fight', 'mercy', 'chaos', 'greed', 'secret']),
      hates: r.pick(['cruel', 'flee', 'boring', 'loyal']),
      bark: r.shuffle(['For the cargo!', 'I used to work THERE.', 'New captain, new rules!', 'Oof.', 'Watch this!']).slice(0, 3),
      quest: 'Wants to send money home.',
      look: OF({
        skin: r.pick(['#f0c9a4', '#c98d5e', '#8a5636', '#5a3524']),
        hair: r.pick(HAIRS),
        hairC: r.pick(['#1f1a28', '#b5452c', '#e0c070', '#5f7f9a']),
        outfit: r.pick(OUTFITS.slice(0, 5)),
        topC: r.pick(['#4f6f8a', '#8a4b3a', '#6a7f4a', '#7a5a8a']),
        hat: r.pick(['none', 'bandana', 'beanie', 'tricorn']),
        hatC: r.pick(['#7a2e3a', '#2f5f66', '#c9a24a']),
        beard: r.pick(BEARDS),
      }),
    },
  };
}

/* ---------- the Long Eel ---------- */
function spawnEel() {
  const s = G.ship,
    a = s.dir,
    seg = [];
  for (let i = 0; i < 22; i++) seg.push({ x: s.x + Math.cos(a) * 260 + i * 12, y: s.y + Math.sin(a) * 200 });
  const lv = Math.max(12, G.lvl + 1);
  R.eel = {
    seg,
    x: seg[0].x,
    y: seg[0].y,
    dir: a + Math.PI,
    hp: 500 + lv * 85,
    max: 500 + lv * 85,
    lvl: lv,
    st: 'circle',
    t: 0,
    v: 70,
    n: 'The Long Eel',
    at: 0,
  };
  runCine(
    function* () {
      UI.bars(true);
      Snd.play('thunder');
      shake(10);
      R.focus = R.eel;
      R.zoomT = 1.3;
      yield 1;
      UI.card({ a: 'The Long Eel', b: 'Older than the charts', c: `Level ${lv}` });
      Snd.play('roar');
      shake(14);
      yield 2;
      UI.card(null);
      Snd.music({ id: 'eel', root: 65, scale: SC.phr, bpm: 140, prog: [0, 1, 0, 5], lead: 'sawtooth', dens: 0.4 }, 0.9);
    },
    { can: 1 },
  );
}
function hitEel(d) {
  const e = R.eel;
  e.hp -= d;
  e.fl = 0.1;
  num(e.x, e.y, 30, Math.round(d), '#ffe08a', 1);
  if (e.hp <= 0) {
    G.st.eel++;
    const k = e;
    R.eel = null;
    runCine(function* () {
      UI.bars(true);
      R.focus = k;
      for (let i = 0; i < k.seg.length; i++) {
        const q = k.seg[i];
        burst(q.x, q.y, 6, ['#8fe6ff', '#fff', '#2fc2b2'], 14, 170);
        Snd.play('water');
        shake(6);
        yield 0.09;
      }
      flash(0.8, '#8fe6ff');
      UI.card({ a: 'The Long Eel sinks', b: 'The water is very quiet.' });
      yield 2;
      UI.card(null);
    });
    giveXp(k.lvl * 160);
    giveCoin(1500);
    addBounty(9000, 'eel');
    addNews('eel', {});
    quest('eel');
    if (!G.weps.find(w => w.id === 'lowtide')) giveWeapon('lowtide');
  }
}
function updEel(dt) {
  const e = R.eel,
    s = G.ship;
  if (!e || R.cine) return;
  e.t += dt;
  if (e.fl > 0) e.fl -= dt;
  const en = e.hp < e.max * 0.5 ? 1.35 : 1,
    d = dist(e, s);
  let want = e.dir;
  if (e.st === 'circle') {
    const a = angTo(s, e) + 0.55;
    want = Math.atan2(s.y + Math.sin(a) * 150 - e.y, s.x + Math.cos(a) * 190 - e.x);
    e.v = lerp(e.v, 120 * en, dt);
    if (e.t > 3.2 / en) {
      e.t = 0;
      e.n1 = (e.n1 | 0) + 1;
      e.st = ['surge', 'spit', 'coil'][e.n1 % 3];
      e.aim = angTo(e, s);
      Snd.play('roar');
    }
  } else if (e.st === 'surge') {
    if (e.t < 0.9) {
      e.v = lerp(e.v, 12, dt * 5);
      want = e.aim = angTo(e, s);
    } else {
      e.v = 400 * en;
      want = e.aim;
      if (!(e.bit > R.t) && d < 34 + SHIPS[s.cls].len * 0.4) {
        e.bit = R.t + 1.6;
        hurtShip(16 + e.lvl * 1.8);
        s.x += Math.cos(e.aim) * 20;
      }
      if (e.t > 1.9) {
        e.st = 'circle';
        e.t = 0;
      }
    }
  } else if (e.st === 'spit') {
    e.v = lerp(e.v, 60, dt * 3);
    want = angTo(e, s);
    if (e.t > 0.5 && !e.sp) {
      e.sp = 1;
      for (let i = 0; i < 7 * en; i++)
        ball(e, s.x + Math.cos(s.dir) * s.v * 0.7 + rnd.r(-80, 80), s.y + Math.sin(s.dir) * s.v * 0.6 + rnd.r(-60, 60), {
          d: 7 + e.lvl,
          dl: i * 0.13,
          vs: null,
        });
    }
    if (e.t > 1.8) {
      e.sp = 0;
      e.st = 'circle';
      e.t = 0;
    }
  } else {
    const a = angTo(s, e) + 1.1;
    want = Math.atan2(s.y + Math.sin(a) * 74 - e.y, s.x + Math.cos(a) * 92 - e.x);
    e.v = lerp(e.v, 260 * en, dt * 2);
    if (e.seg.filter(q => dist(q, s) < 110).length > 15) R.ropes = 0.4;
    if (!(e.bit > R.t) && e.seg.some(q => dist(q, s) < 34)) {
      e.bit = R.t + 1;
      hurtShip(8 + e.lvl * 0.8);
    }
    if (e.t > 3) {
      e.st = 'circle';
      e.t = 0;
    }
  }
  e.dir += clamp(angDiff(e.dir, want), -3.6 * dt, 3.6 * dt);
  e.x += Math.cos(e.dir) * e.v * dt;
  e.y += Math.sin(e.dir) * e.v * 0.85 * dt;
  let px = e.x,
    py = e.y;
  for (const q of e.seg) {
    const g = Math.hypot(q.x - px, q.y - py) || 1,
      m = 13;
    q.x = px + ((q.x - px) / g) * Math.min(g, m);
    q.y = py + ((q.y - py) / g) * Math.min(g, m);
    px = q.x;
    py = q.y;
  }
  if (d > 900) {
    R.eel = null;
    toast('The Eel loses interest. For now.');
  }
}
