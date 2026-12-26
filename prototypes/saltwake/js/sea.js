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

/* ---------- the way across the water ---------- */
/**
 * Ships steer by how far every patch of open water is from where they are bound, so they round the islands instead of
 * running into them. Every harbour has a few anchorages, so that nobody lies on the pier or on top of somebody else.
 */
const SEAWAY = (() => {
  const C = 4, // tiles to a patch
    P = C * TS, // the same in world units
    NONE = 65535,
    STEP = [
      [1, 0, 5],
      [-1, 0, 5],
      [0, 1, 5],
      [0, -1, 5],
      [1, 1, 7],
      [1, -1, 7],
      [-1, 1, 7],
      [-1, -1, 7],
    ];
  let z = null,
    w = 0,
    h = 0,
    open, // 0 land, 1 open water, 2 water that hugs a shore
    ways, // per harbour: how far it is from every patch
    lies; // per harbour: where a ship can lie at anchor
  function survey() {
    z = WORLD;
    w = Math.floor(z.w / C);
    h = Math.floor(z.h / C);
    ways = {};
    lies = {};
    const wet = new Uint8Array(w * h);
    for (let y = 1; y < h - 1; y++)
      for (let x = 1; x < w - 1; x++) {
        let ok = 1;
        for (let j = 0; j < C && ok; j++)
          for (let i = 0, k = (y * C + j) * z.w + x * C; i < C; i++, k++)
            if (z.t[k] !== T.DEEP && z.t[k] !== T.SHAL) {
              ok = 0;
              break;
            }
        wet[y * w + x] = ok;
      }
    open = wet.slice();
    for (let y = 1; y < h - 1; y++)
      for (let x = 1; x < w - 1; x++) {
        const k = y * w + x;
        if (wet[k] && STEP.some(q => !wet[k + q[0] + q[1] * w])) open[k] = 2;
      }
  }
  const patch = (x, y) => clamp(Math.floor(y / P), 1, h - 2) * w + clamp(Math.floor(x / P), 1, w - 2),
    midX = k => ((k % w) + 0.5) * P,
    midY = k => (Math.floor(k / w) + 0.5) * P;
  /** The nearest open patch to a point. */
  function afloat(x, y) {
    if (z !== WORLD) survey();
    const k0 = patch(x, y);
    if (open[k0]) return k0;
    let best = k0,
      bd = Infinity;
    for (let r = 1; r < 14 && bd === Infinity; r++)
      for (let j = -r; j <= r; j++)
        for (let i = -r; i <= r; i++) {
          if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue;
          const px = (k0 % w) + i,
            py = Math.floor(k0 / w) + j;
          if (px < 1 || py < 1 || px > w - 2 || py > h - 2 || !open[py * w + px]) continue;
          const d = hypot(midX(py * w + px) - x, midY(py * w + px) - y);
          if (d < bd) {
            bd = d;
            best = py * w + px;
          }
        }
    return best;
  }
  /** How far every patch is from a harbour. Water that hugs a shore counts three times: nobody likes a lee shore. */
  function way(id) {
    if (z !== WORLD) survey();
    if (ways[id]) return ways[id];
    const F = (ways[id] = new Uint16Array(w * h).fill(NONE)),
      s = WORLD.info[id].spots.ship || WORLD.info[id],
      B = Array.from({ length: 32 }, () => []),
      k0 = afloat(s.x === undefined ? s.cx : s.x, s.y === undefined ? s.cy : s.y);
    F[k0] = 0;
    B[0].push(k0);
    for (let d = 0, left = 1; left > 0; d++) {
      const L = B[d & 31];
      for (let i = 0; i < L.length; i++) {
        const k = L[i];
        left--;
        if (F[k] !== d) continue;
        for (const q of STEP) {
          const n = k + q[0] + q[1] * w;
          if (!open[n] || (q[0] && q[1] && (!open[k + q[0]] || !open[k + q[1] * w]))) continue;
          const e = d + q[2] * (open[n] === 2 ? 3 : 1);
          if (e < F[n]) {
            F[n] = e;
            B[e & 31].push(n);
            left++;
          }
        }
      }
      L.length = 0;
    }
    return F;
  }
  /** The next patch on the way there. */
  function on(F, k) {
    let b = k;
    for (const q of STEP) {
      const n = k + q[0] + q[1] * w;
      if (open[n] && F[n] < F[b] && !(q[0] && q[1] && (!open[k + q[0]] || !open[k + q[1] * w]))) b = n;
    }
    return b;
  }
  /** Nothing but water on the straight line between two points. */
  function clear(x0, y0, x1, y1) {
    const n = Math.ceil(hypot(x1 - x0, y1 - y0) / (P * 0.4));
    for (let i = 0; i <= n; i++) if (!open[patch(lerp(x0, x1, i / (n || 1)), lerp(y0, y1, i / (n || 1)))]) return false;
    return true;
  }
  /** Where ships lie off a harbour: up to six places, clear of the pier, of the shore and of each other. */
  function roads(id) {
    if (z !== WORLD) survey();
    if (lies[id]) return lies[id];
    const F = way(id),
      s = WORLD.info[id].spots.ship || { x: WORLD.info[id].cx, y: WORLD.info[id].cy },
      L = [];
    for (const shy of [1, 2]) {
      const near = [];
      for (let k = 0; k < F.length; k++) if (F[k] < 60 && open[k] === shy) near.push(k);
      near.sort((a, b) => F[a] - F[b] || a - b);
      for (const k of near) {
        if (L.length >= 6) break;
        const q = { x: midX(k) + ((k * 7) % 19) - 9, y: midY(k) + ((k * 5) % 15) - 7 };
        if (hypot(q.x - s.x, q.y - s.y) > 130 && L.every(o => hypot(o.x - q.x, o.y - q.y) > 135)) L.push(q);
      }
    }
    if (!L.length) L.push({ x: midX(afloat(s.x, s.y)), y: midY(afloat(s.x, s.y)) });
    return (lies[id] = L);
  }
  /** The point to steer for on the way from here to a place off a harbour: as far ahead as the eye can follow the water. */
  function steer(x, y, id, end) {
    const F = way(id);
    let k = afloat(x, y);
    if (!open[patch(x, y)]) return { x: midX(k), y: midY(k) };
    if (hypot(end.x - x, end.y - y) < P * 5 && clear(x, y, end.x, end.y)) return end;
    let b = k;
    for (let i = 0; i < 7; i++) {
      const n = on(F, k);
      if (n === k) break;
      k = n;
      if (!clear(x, y, midX(k), midY(k))) break;
      b = k;
    }
    return b === afloat(x, y) ? { x: midX(k), y: midY(k) } : { x: midX(b), y: midY(b) };
  }
  /** A place part of the way (0 to 1) from one harbour to another. */
  function along(a, b, u) {
    const F = way(b),
      s = roads(a)[0];
    let k = afloat(s.x, s.y);
    const stop = F[k] * (1 - u);
    for (let i = 0; i < 900 && F[k] > stop; i++) {
      const n = on(F, k);
      if (n === k) break;
      k = n;
    }
    return { x: midX(k), y: midY(k) };
  }
  return { way, roads, steer, along, clear, afloat };
})();

let fleetSeq = 1;
/** A vessel in the persistent world fleet. */
function mkVessel(fac, cls, from, to, o) {
  const a = rnd.pick(SEAWAY.roads(from)),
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
    const r = st.turn * dt * (R.gust > 0 ? 2.2 : 1) * (kn(R.p, 'sea.r') ? 1.2 : 1);
    s.dir += clamp(d, -r, r);
    want = mv.m * (Math.abs(d) > 1.9 ? 0.35 : 1);
  }
  const wa = S.legend ? 1 : Math.cos(angDiff(s.dir, G.wind)),
    wf = 1 + wa * 0.28 - rough * 0.12;
  R.windF = wf;
  const top = TUNE.sail * st.spd * wf * (hasRole('Helm') ? 1.08 : 1) * (boon('orchardback') ? 1.12 : 1) * (R.gust > 0 ? 1.8 : 1) * (R.ropes > 0 ? 0.4 : 1);
  s.v += (want * top - s.v) * Math.min(1, dt * (want ? 0.9 : 0.5));
  if (R.gust > 0) R.gust -= dt;
  if (R.ropes > 0) R.ropes -= dt;
  if (R.gustCd > 0 && (R.gustCd -= dt) <= 0) {
    // one is back; the next one starts coming
    R.gustN = Math.max(0, (R.gustN | 0) - 1);
    R.gustCd = R.gustN ? gustWait() : 0;
  }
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
  // spray over the bow in a hurry or a heavy sea
  if (s.v > 60 && often(s.v / 14 + rough * 8, dt)) {
    const c = Math.cos(s.dir),
      n = Math.sin(s.dir),
      q = rnd() < 0.5 ? -1 : 1;
    part(s.x + c * S.len * 0.86 - n * q * S.wid * 0.4, s.y + n * S.len * 0.6 + c * q * S.wid * 0.3, 2, { c: '#eefafa', l: rnd.r(0.3, 0.6), s: rnd() < 0.3 ? 2 : 1, vx: -n * q * 26 + c * 12, vy: c * q * 18 + n * 8, vz: rnd.r(26, 54), g: 190 });
  }
  s.rl = Math.max(0, (s.rl || 0) - dt);
  if (In.hit('light')) broadside();
  if (In.hit('dodge') && !gustLeft()) {
    R.gust = 0.9;
    R.gustN = (R.gustN | 0) + 1;
    if (!(R.gustCd > 0)) R.gustCd = gustWait();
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
  if (R.brace && s.hp < st.hp && s.hp > 0 && kn(R.p, 'sea.c1')) patchUp(s, st, dt);
  if (In.hit('use')) interact();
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
/** Going hard over: how long until it can be done again, and how often in a row. */
const gustWait = () => (kn(R.p, 'sea.r') ? 3 : 5),
  gustLeft = () => ((R.gustN | 0) < (kn(R.p, 'sea.b2') ? 2 : 1) ? 0 : R.gustCd || 0);
/** Seconds between two broadsides. */
const loadTime = () => 2.3 * (hasRole('Gunner') ? 0.85 : 1) * (kn(R.p, 'sea.a1') ? 2 / 3 : 1);
/** Is the next broadside one of those that are fired twice? */
const twiceNext = () => kn(R.p, 'sea.u') && (R.salvos | 0) % 3 === 2;
/** Everybody holds on to something with one hand and hammers with the other. */
function patchUp(s, st, dt) {
  s.hp = Math.min(st.hp, s.hp + st.hp * 0.022 * dt);
  if ((R.patchT = (R.patchT || 0) - dt) > 0) return;
  R.patchT = 0.34;
  const l = SHIPS[s.cls].len;
  Snd.play('thunk');
  burst(s.x + rnd.r(-0.7, 0.7) * l, s.y + rnd.r(-3, 3), rnd.r(6, 13), ['#c98f52', '#8a5a34', '#ffe9c0'], 6, 46);
  if ((R.patchN = (R.patchN | 0) + 1) % 4 === 0) num(s.x, s.y, 44, '+' + Math.max(1, Math.round(st.hp * 0.022 * 0.34 * 4)), '#9df5a5');
}
/** The nearest ship within r of yours, or, with 0, within a rope's throw (`far` times one): longer hulls keep further apart. */
const nearVessel = (r, fn, far = 1) => {
  let b = null,
    bd = Infinity;
  for (const v of G.fleet) {
    if (v.gone || v.sinking || (fn && !fn(v))) continue;
    const d = dist(v, G.ship);
    if (d < bd && d < (r || (54 + (SHIPS[v.cls].len + SHIPS[G.ship.cls].len) * 0.75) * far)) {
      bd = d;
      b = v;
    }
  }
  return b;
};
/** Fire whichever side bears on the nearest target. Guns only point sideways: position is the skill. */
function broadside() {
  const s = G.ship;
  if (s.rl > 0) return;
  s.rl = loadTime();
  const twice = twiceNext();
  R.salvos = (R.salvos | 0) + 1;
  salvo();
  if (!twice) return;
  later(0.42, () => {
    if (!R.sail || R.cine || s.hp <= 0) return;
    num(s.x, s.y, 52, 'And again!', '#ffe08a', 1);
    salvo();
  });
}
/** Every gun on one side, one after the other. */
function salvo() {
  const s = G.ship,
    st = myShipStat(),
    S = SHIPS[s.cls],
    t = nearVessel(290) || (R.eel && dist(R.eel, s) < 290 ? R.eel : null);
  let side = 1;
  if (t) side = Math.sin(angDiff(s.dir, angTo(s, t))) >= 0 ? 1 : -1;
  const beam = s.dir + (side * Math.PI) / 2,
    off = t ? clamp(angDiff(beam, angTo(s, t)), -0.62, 0.62) : 0,
    a = beam + off,
    rng = t ? clamp(dist(s, t), 60, 260) : 170,
    lead = t && t.v ? { x: (Math.cos(t.dir) * t.v * rng) / 260, y: ((Math.sin(t.dir) * t.v * rng) / 260) * 0.8 } : { x: 0, y: 0 };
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
              if (h.my && kn(R.p, 'sea.a2') && Math.abs(Math.cos(angDiff(v.dir, Math.atan2(h.y1 - h.y0, h.x1 - h.x0)))) > 0.78) rake(v, h);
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
/** In at one end and out at the other, and everything on the way comes along. */
function rake(v, h) {
  h.d *= 2;
  const l = SHIPS[v.cls].len,
    c = Math.cos(v.dir),
    s = Math.sin(v.dir),
    q = Math.cos(angDiff(v.dir, Math.atan2(h.y1 - h.y0, h.x1 - h.x0))) > 0 ? 1 : -1;
  for (let i = 0; i < 12; i++) {
    const u = (i / 11 - 0.5) * 1.5 * l * q;
    later(i * 0.022, () => burst(v.x + c * u, v.y + s * u * 0.82, 9, ['#c98f52', '#6b4a33', '#ffe9c0', '#fff'], 5, 120));
  }
  VFX.add({ k: 'cut', x: v.x, y: v.y, z: 10, a: Math.atan2(s * 0.82, c), r: l * 1.1, w: 4, dur: 0.24, c: '#ffe9c0' });
  Snd.play('crash');
  if (!(v.rakeT > R.t)) num(v.x, v.y, 56, 'Raked!', '#ffe08a', 1);
  v.rakeT = R.t + 0.8;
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
    v.left = v.loot !== 0; // what floats up once she is gone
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
    const l = SHIPS[s.cls].len;
    for (let t = 0; t < 2.6; t += FR) {
      R.sinkMe = Math.min(1, 0.001 + t / 2.6);
      if (often(6 * (1 - R.sinkMe), FR)) {
        burst(s.x + rnd.r(-l, l) * 0.7, s.y + rnd.r(-10, 10), 8, ['#ffb347', '#6b4a33', '#fff'], 14, 130);
        shake(6);
        Snd.play('fire');
      }
      if (often(24, FR)) part(s.x + rnd.r(-l, l) * (1 - R.sinkMe * 0.5), s.y + rnd.r(-2, 8), 0, { c: '#e4f6f2', k: 2, s: rnd.r(2, 5), l: 0.7, vz: 8 });
      yield FR;
    }
    Snd.play('bubble');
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

/** Where a ship is bound: a place off that harbour which nobody else has taken. */
function berthOf(v) {
  const L = SEAWAY.roads(v.to);
  if (v.slot === undefined || v.slotAt !== v.to || v.slot >= L.length) {
    const taken = new Set(G.fleet.filter(o => o !== v && o.to === v.to && o.slotAt === v.to && !o.gone).map(o => o.slot)),
      free = L.map((_, i) => i).filter(i => !taken.has(i));
    v.slot = free.length ? rnd.pick(free) : rnd.i(0, L.length - 1);
    v.slotAt = v.to;
  }
  return L[v.slot];
}
const aims = new WeakMap(); // where each ship is steering right now
/** Every ship in the world sails its own route; nearby ones think harder. */
function updFleet(dt) {
  const s = G.ship;
  for (const v of G.fleet) {
    if (v.gone) continue;
    if (v.sinking) {
      v.sinking += dt * 0.28;
      if (dist(v, s) < 420) {
        const l = SHIPS[v.cls].len * (1 - v.sinking * 0.5);
        if (often(15, dt)) burst(v.x + rnd.r(-l, l), v.y + rnd.r(-4, 6), 4, ['#e4f6f2', '#6b4a33', '#ffb347'], 3, 70);
        // she boils the water as she goes
        if (often(20, dt)) part(v.x + rnd.r(-l, l), v.y + rnd.r(-2, 8), 0, { c: '#e4f6f2', k: 2, s: rnd.r(2, 5), l: 0.7, vz: 8 });
        if (v.sinking > 0.4 && !v.gulp) {
          v.gulp = 1;
          Snd.play('bubble');
          ringFx(v.x, v.y, l * 1.4, '#e4f6f2');
        }
      }
      if (v.sinking >= 1) {
        v.gone = true;
        if (v.left && !R.sight) R.sight = { k: 'flotsam', x: v.x, y: v.y, t: 0 };
      }
      continue;
    }
    const near = R.z === WORLD && hypot(v.x - R.p.x, v.y - R.p.y) < 620,
      st = shipStat(v.cls),
      d = dist(v, s);
    let foe = null;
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
      v.rest = 0;
      aims.delete(v);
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
    } else if (v.rest > 0) {
      // at anchor: sails furled, bow swinging slowly to the wind
      v.rest -= dt;
      v.v = lerp(v.v || 0, 0, Math.min(1, dt * 1.2));
      if (near) {
        v.dir += clamp(angDiff(v.dir, G.wind + Math.PI), -0.12 * dt, 0.12 * dt);
        moveIn(WORLD, v, Math.cos(v.dir) * v.v * dt, Math.sin(v.dir) * v.v * 0.82 * dt, 'ship');
      }
      if (v.rest <= 0) arrive(v);
      continue;
    } else {
      const end = berthOf(v);
      if (hypot(end.x - v.x, end.y - v.y) < 34) {
        v.rest = rnd.r(50, 170);
        aims.delete(v);
        continue;
      }
      let q = aims.get(v);
      if (!q || (q.t -= dt) < 0 || q.to !== v.to || hypot(q.x - v.x, q.y - v.y) < 40) {
        q = Object.assign({ to: v.to, t: near ? 1 : 3 }, SEAWAY.steer(v.x, v.y, v.to, end));
        aims.set(v, q);
      }
      want = Math.atan2(q.y - v.y, q.x - v.x);
      // ease off on the way in
      if (q.x === end.x && q.y === end.y) sp *= clamp(hypot(end.x - v.x, end.y - v.y) / 150, 0.35, 1);
    }
    if (near) {
      want = giveWay(v, want);
      for (let i = 0; i < 6; i++) {
        const a = want + [0, 0.5, -0.5, 1.1, -1.1, 2][i];
        if (!solid(WORLD, v.x + Math.cos(a) * 70, v.y + Math.sin(a) * 60, 'ship')) {
          want = a;
          break;
        }
      }
      const turn = angDiff(v.dir, want);
      v.dir += clamp(turn, -st.turn * 0.75 * dt, st.turn * 0.75 * dt);
      // nobody comes about under full sail
      v.v = lerp(v.v || 0, sp * (Math.abs(turn) > 1.2 ? 0.45 : 1), dt);
      moveIn(WORLD, v, Math.cos(v.dir) * v.v * dt, Math.sin(v.dir) * v.v * 0.82 * dt, 'ship');
    } else {
      v.dir = want;
      v.v = sp;
      v.x += Math.cos(want) * sp * dt;
      v.y += Math.sin(want) * sp * dt;
      if (v.combat) v.combat = 0;
    }
  }
  fendOff();
  G.fleet = G.fleet.filter(v => !v.gone);
}
/** Turn aside for a hull ahead. Two that meet bow to bow both go to the right, as sailors do. */
function giveWay(v, want) {
  const L = SHIPS[v.cls].len;
  let turn = 0;
  const look = o => {
    const d = hypot(o.x - v.x, (o.y - v.y) * 1.2),
      lim = (L + SHIPS[o.cls].len) * 1.9;
    if (d > lim || d < 1) return;
    const b = angDiff(want, Math.atan2(o.y - v.y, o.x - v.x));
    if (Math.abs(b) > 1.25) return;
    turn += (b > 0.25 ? -1 : 1) * (1.25 - Math.abs(b) * 0.5) * (1.3 - d / lim);
  };
  for (const o of G.fleet) if (o !== v && !o.gone && !o.sinking) look(o);
  look(G.ship);
  return want + clamp(turn, -1.5, 1.5);
}
/** Hulls never share the same water: they shove each other aside, the lighter one further. */
function fendOff() {
  if (R.z !== WORLD || R.cine) return;
  const s = G.ship,
    L = G.fleet.filter(v => !v.gone && !v.sinking && hypot(v.x - R.p.x, v.y - R.p.y) < 620);
  if (!L.length) return;
  L.push(s);
  for (let i = 0; i < L.length; i++)
    for (let j = 0; j < i; j++) {
      const a = L[j],
        b = L[i],
        A = SHIPS[a.cls],
        B = SHIPS[b.cls];
      if (hypot(b.x - a.x, (b.y - a.y) * 1.25) > (A.len + B.len) * 1.3 + A.wid + B.wid) continue;
      // three rounds along each hull are close enough to its shape
      let deep = 0,
        nx = 0,
        ny = 0,
        hx = 0,
        hy = 0;
      for (const u of [-0.75, 0, 0.75])
        for (const w of [-0.75, 0, 0.75]) {
          const ax = a.x + Math.cos(a.dir) * u * A.len,
            ay = a.y + Math.sin(a.dir) * u * A.len * 0.8,
            bx = b.x + Math.cos(b.dir) * w * B.len,
            by = b.y + Math.sin(b.dir) * w * B.len * 0.8,
            dx = bx - ax,
            dy = (by - ay) * 1.25,
            d = hypot(dx, dy) || 0.01,
            p = (A.wid + B.wid) * 1.15 + 5 - d;
          if (p > deep) {
            deep = p;
            nx = d > 0.02 ? dx / d : 1;
            ny = d > 0.02 ? dy / d : 0;
            hx = (ax + bx) / 2;
            hy = (ay + by) / 2;
          }
        }
      if (!deep) continue;
      const moored = b === s && !R.sail,
        ma = A.len * A.wid,
        mb = moored ? 1e9 : B.len * B.wid,
        k = Math.min(deep, 6);
      if (b === s && R.sail) thump(a, nx, ny, hx, hy);
      moveIn(WORLD, a, (-nx * k * mb) / (ma + mb), (-ny * k * 0.8 * mb) / (ma + mb), 'ship');
      if (!moored) moveIn(WORLD, b, (nx * k * ma) / (ma + mb), (ny * k * 0.8 * ma) / (ma + mb), 'ship');
    }
  if (R.sail) {
    R.p.x = s.x;
    R.p.y = s.y;
  }
}
/** Your bow meets somebody's side. At speed that hurts, them more than you; a friend only gets a shove. */
function thump(v, nx, ny, x, y) {
  const s = G.ship,
    q =
      (Math.cos(s.dir) * s.v - Math.cos(v.dir) * (v.v || 0)) * -nx + (Math.sin(s.dir) * s.v - Math.sin(v.dir) * (v.v || 0)) * -ny;
  if (q < 26 || R.ramT > R.t) return;
  R.ramT = R.t + 1.4;
  const war = v.combat || vHostile(v),
    S = SHIPS[s.cls],
    V = SHIPS[v.cls],
    k = (S.len * S.wid) / (S.len * S.wid + V.len * V.wid);
  Snd.play('crash');
  shake(war ? 7 : 3);
  burst(x, y, war ? 14 : 5, ['#e4f6f2', '#8a5a34', '#c98f52'], 8, 80);
  s.v *= 0.4;
  if (war) {
    const ram = kn(R.p, 'sea.b1');
    dmgVessel(v, { d: q * (0.35 + k) * (1 + G.lvl * 0.06) * (ram ? 2.6 : 1), my: 1 });
    s.hp -= q * (0.4 - k * 0.2) * (ram ? 0.2 : 1);
    if (ram) {
      // she was built for this
      num(x, y, 40, 'Rammed!', '#ffe08a', 1);
      R.impact = Math.max(R.impact, 0.06);
      hitstop(0.1);
      punch(0.06);
      ringFx(x, y, 70, '#fff');
      for (let i = 0; i < 3; i++) burst(x, y, 6 + i * 6, ['#c98f52', '#6b4a33', '#ffe9c0', '#fff'], 14, 210);
      v.v = (v.v || 0) * 0.3;
      Snd.play('big');
    }
  } else toast(rnd.pick(['Mind your bow!', 'They fend you off with an oar and a few words']));
}
function hail(v) {
  v.met = 1;
  const m = v.fac === 'free';
  UI.talk({
    n: `The ${v.n}`,
    t: FAC[v.fac].n,
    s: m
      ? `Fair tide! ${rnd.pick(['We have goods below and gossip above.', v.rest > 0 ? 'Waiting on the tide off ' + ISLES[v.to].n + '.' : 'Bound for ' + ISLES[v.to].n + ', if the wind agrees.'])}`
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
        v.fac === 'ledger' ? ['clerk', 'bailiff', 'assessor', 'warden'] : v.fac === 'choir' ? ['chorister', 'tidesinger'] : ['cutter', 'gunner', 'reaver', 'hornpiper', 'chainhand'],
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
    sty = r.pick(Object.keys(STYLE));
  return {
    id,
    def: {
      n:
        r.pick(['Salt', 'Nim', 'Bosun', 'Little', 'Red', 'Quiet', 'Lucky']) +
        ' ' +
        r.pick(['Harrow', 'Odd', 'Finch', 'Tarn', 'Moll', 'Ash', 'Grieve']),
      role: r.pick(['Deckhand', 'Gunner', 'Helm', 'Shipwright', 'Cook', 'Lookout']),
      sty,
      wpn: wepOf(sty, 1),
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
