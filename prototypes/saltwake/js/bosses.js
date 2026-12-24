/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake captains: how they think, how they enter, how they change and how they fall. */
'use strict';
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
  if (n && e.hp / e.max <= n.hp + 1e-6 && !R.cine) {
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
    act(p, seq[seq.length - 1]);
    p.skip = 0.16;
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
    e.skip = 9;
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
