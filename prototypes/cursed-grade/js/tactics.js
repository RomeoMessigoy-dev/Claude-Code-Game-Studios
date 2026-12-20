// PROTOTYPE - NOT FOR PRODUCTION
// Question: does moving and fighting as a sorcerer feel fluid and powerful enough that you want to keep going from Grade 4 toward Special Grade?
// Date: 2026-12-20
// tactics.js — iteration 7: what the AI knows and how a group fights together.
//  - Difficulty tiers change decisions, reaction time, defence and teamwork (not just numbers).
//  - Personalities: ten traits per fighter, from its category, its technique's role, its temper,
//    and for bosses a hand-written profile. A beginner does not fight like a special grade.
//  - Perception with a reaction delay: foes see where you were a moment ago, never your inputs.
//  - Threat reading: incoming shots, warned areas, light swings, heavy windups, casts.
//  - Habits: bosses learn your dodge side, range, blocking and repeated combos during a fight.
//  - The squad: roles (press, flank, ranged, support, wait), an attack scheduler (how many swing at
//    once, and a gap between attack starts), combination follow-ups, clear lines of fire.
//  - Ground telegraphs for every strong attack, and ally commands.
'use strict';

const Tactics = (() => {
  const api = {};
  // ---- difficulty: decision quality, not health bars ----------------------------------------------
  // react: seconds before a foe sees what you do. read: chance it acts on what it sees. def: defence
  // skill. tokens: foes attacking at once. gap: seconds between attack starts. tell: warning time.
  // combo: extra chain hits. adapt: how fast bosses learn you. coord: teamwork. hp: a light scale.
  // iteration 10: engage: melee foes allowed in the fight around you at once (the rest hang back in
  // reserve); ranged: shooters and casters allowed to fire at once.
  const DIFF = [
    { name: 'BEGINNER', react: 0.45, read: 0.3, def: 0.45, tokens: 1, gap: 0.95, tell: 1.35, combo: 0, adapt: 0, coord: 0.2, hp: 0.8, engage: 3, ranged: 1 },
    { name: 'NORMAL', react: 0.32, read: 0.55, def: 0.75, tokens: 2, gap: 0.6, tell: 1.1, combo: 0, adapt: 0.5, coord: 0.5, hp: 1, engage: 4, ranged: 1 },
    { name: 'ADVANCED', react: 0.24, read: 0.72, def: 1, tokens: 2, gap: 0.45, tell: 1, combo: 1, adapt: 0.8, coord: 0.75, hp: 1.05, engage: 4, ranged: 2 },
    { name: 'EXPERT', react: 0.18, read: 0.84, def: 1.15, tokens: 3, gap: 0.35, tell: 0.92, combo: 1, adapt: 1, coord: 0.9, hp: 1.1, engage: 5, ranged: 2 },
    { name: 'SPECIAL GRADE', react: 0.13, read: 0.93, def: 1.3, tokens: 3, gap: 0.26, tell: 0.85, combo: 2, adapt: 1.25, coord: 1, hp: 1.15, engage: 6, ranged: 3 },
  ];
  api.DIFF = DIFF;
  api.diff = () => DIFF[clamp(tune.difficulty | 0, 0, DIFF.length - 1)];

  // ---- categories and personalities --------------------------------------------------------------
  /** basic curse, advanced curse, curse user, sorcerer, special grade. */
  function category(a) {
    const d = a.def0 || {};
    if (a.boss || d.grade === 0) return 'special';
    if (a.companion || a.person) return 'sorcerer';
    if (d.draw === 'human') return 'user';
    if ((d.grade || 4) <= 3 && d.ai !== 'swarm' && a.enemy !== 'transfigured') return 'advanced';
    return 'basic';
  }
  api.category = category;
  const CAPS = { // what each category is able to do at all
    basic: { block: 0, parry: 0, dodge: 0.12, proj: 0, tech: 0, escape: 0, call: 0.3, roll: 0 },
    advanced: { block: 0, parry: 0, dodge: 0.6, proj: 0.6, tech: 0, escape: 0.3, call: 0.6, roll: 0.2 },
    user: { block: 1, parry: 0.4, dodge: 1, proj: 1, tech: 1, escape: 0.8, call: 1, roll: 0.6 },
    sorcerer: { block: 1, parry: 0.8, dodge: 1, proj: 1, tech: 1, escape: 0.6, call: 1, roll: 0.8 },
    special: { block: 1, parry: 1, dodge: 1, proj: 1, tech: 1, escape: 0, call: 0.5, roll: 1 },
  };
  const BASE = {
    basic: { agg: 0.75, iq: 0.1, react: 0.2, def: 0.1, off: 0.4, conf: 0.5, exp: 0.1, mast: 0, team: 0.25, risk: 0.85 },
    advanced: { agg: 0.6, iq: 0.35, react: 0.45, def: 0.3, off: 0.5, conf: 0.5, exp: 0.35, mast: 0.2, team: 0.45, risk: 0.6 },
    user: { agg: 0.55, iq: 0.55, react: 0.55, def: 0.5, off: 0.55, conf: 0.5, exp: 0.5, mast: 0.5, team: 0.6, risk: 0.4 },
    sorcerer: { agg: 0.55, iq: 0.65, react: 0.65, def: 0.6, off: 0.6, conf: 0.6, exp: 0.6, mast: 0.6, team: 0.75, risk: 0.45 },
    special: { agg: 0.7, iq: 0.85, react: 0.8, def: 0.75, off: 0.8, conf: 0.85, exp: 0.85, mast: 0.85, team: 0.45, risk: 0.6 },
  };
  // a technique's role shapes how its user fights: range is the distance it likes to hold
  const ROLE = {
    CONTROL: { iq: 0.1, agg: -0.1, range: 3.6 }, DAMAGE: { off: 0.1, agg: 0.1, range: 2 }, MOBILITY: { react: 0.12, range: 1.6, evasive: 0.3 },
    SUPPORT: { team: 0.2, agg: -0.15, range: 5 }, SURVIVAL: { def: 0.12, conf: 0.1, range: 1.4 }, SUMMONER: { agg: -0.1, range: 4 },
    'SET-UP': { iq: 0.1, range: 5 }, VERSATILE: { iq: 0.1, range: 2.5 }, ATTRITION: { range: 3 }, GAMBLER: { risk: 0.3, agg: 0.1, range: 1.6 },
  };
  const TEMPER = { proud: { conf: 0.15 }, cold: { iq: 0.1, agg: -0.05 }, kind: { team: 0.15, agg: -0.1 }, rival: { agg: 0.15, conf: 0.1 }, sly: { iq: 0.1, risk: 0.1 }, stern: { def: 0.1 }, cheerful: { conf: 0.1 }, hostile: { agg: 0.1 } };
  // the special grades: each fights its own way (style tags read by ai.js)
  const BOSS = {
    fingerbearer: { agg: 0.8, iq: 0.3, react: 0.4, def: 0.2, conf: 0.9, risk: 0.9, style: 'glutton', range: 1.6, finisher: 'Devouring Slam', intro: 'IT SMELLS YOU.', win: 'IT FEEDS.', lose: 'IT COLLAPSES INTO ASH.' },
    mahito: { agg: 0.7, iq: 0.85, react: 0.75, def: 0.55, risk: 0.85, chaos: 0.5, style: 'kiln', range: 2, finisher: 'Kiln Reshape', intro: 'Let me see what shape your soul is.', win: 'Clay. Just like the rest.', lose: 'So this is... what it feels like...' },
    jogo: { agg: 0.6, iq: 0.6, react: 0.6, def: 0.45, conf: 0.95, area: 0.8, style: 'cinder', range: 6, finisher: 'Falling Peak', intro: 'You are kindling.', win: 'Ash. As it should be.', lose: 'Not... yet...' },
    toji: { agg: 0.85, iq: 0.9, react: 0.95, def: 0.9, risk: 0.55, evasive: 0.8, style: 'hunter', range: 1.4, finisher: 'Severing Draw', intro: 'No energy. Nothing to sense. Good luck.', win: 'Job done.', lose: 'Huh. Not bad.' },
    sukuna: { agg: 0.9, iq: 1, react: 0.9, def: 0.8, conf: 1, risk: 0.7, style: 'ash', range: 2.6, finisher: 'Pyre Arrow', intro: 'Kneel, and I will make it quick.', win: 'Know your place.', lose: 'Remember this, sorcerer.' },
    todo: { agg: 0.85, iq: 0.75, react: 0.7, def: 0.6, team: 0.9, style: 'clap', range: 1.3, finisher: 'Grand Clap Throw', intro: 'Show me what you are made of!', win: 'Again! Get up, we go again!', lose: 'MAGNIFICENT!' },
  };
  function add(P, m) { for (const k in m) P[k] = typeof m[k] === 'number' && typeof P[k] === 'number' ? clamp(P[k] + m[k], 0, 1.2) : m[k]; }
  /** Build (once) the fighter's personality: P.agg..P.risk plus derived numbers ai.js reads. */
  api.persona = function (a) {
    if (a.persona && a.persona.diff === (tune.difficulty | 0)) return a.persona;
    const cat = category(a), D = api.diff(), d = a.def0 || {};
    const P = Object.assign({ cat, range: 1.4, evasive: 0, chaos: 0, area: 0, style: null }, BASE[cat]);
    const tech = a.techs && a.techs[0], role = tech && Identity.of(tech) ? Identity.of(tech).role : null;
    if (role && ROLE[role]) { const r = ROLE[role]; for (const k in r) if (k === 'range') P.range = r.range; else P[k] = clamp((P[k] || 0) + r[k], 0, 1.2); }
    const person = (d.person || a.person) && Lore.BY_ID[d.person || a.person];
    if (person && TEMPER[person.temper]) add(P, TEMPER[person.temper]);
    if (BOSS[a.enemy]) Object.assign(P, BOSS[a.enemy]);
    if (d.ai === 'ranged') P.range = 6;
    if (d.ai === 'support') { P.range = 6; P.team = 1; }
    if (!a.boss && person && cat === 'special') P.cat = 'special';
    P.caps = CAPS[P.cat];
    P.defKind = role && Identity.of(tech) ? Identity.of(tech).def[0] : 'NONE';
    P.delay = D.react * (1.35 - P.react * 0.7);
    P.read = D.read * (0.45 + 0.55 * P.iq);
    P.blockP = P.caps.block * clamp(P.def * D.def, 0, 1);
    P.dodgeP = P.caps.dodge * clamp((P.def * 0.6 + P.evasive + P.react * 0.2) * D.def, 0, 1);
    P.parryP = P.caps.parry * clamp(P.iq * P.def * D.def, 0, 1);
    P.cool = lerp(1.5, 0.45, P.agg);
    P.patience = lerp(2.4, 0.3, P.agg) * (1 - P.conf * 0.3);
    P.escapeAt = P.caps.escape * lerp(0.3, 0.08, P.risk);
    P.diff = tune.difficulty | 0;
    a.persona = P;
    if (P.cat === 'sorcerer' || P.cat === 'special') a.techGuard = true; // their technique guards their blocks
    return P;
  };
  api.BOSS = BOSS;

  // ---- perception: the player, seen a moment late -------------------------------------------------
  const hist = [];
  function snap(p) {
    const m = p.move, c = p.cast;
    return { t: G.time, x: p.x, y: p.y, vx: p.vx, vy: p.vy, aim: p.aim, state: p.state, phase: p.phase, alive: p.alive, blocking: p.blocking, grounded: p.grounded, hp: p.hp / p.maxHp,
      windLeft: p.state === 'attack' && m && p.phase === 0 ? m.t[0] - p.mt : 0, heavy: !!(m && m.hs === 'heavy'), reach: m ? (m.reach || 1.2) + (m.lunge || 0) * 0.12 : 0, moveId: p.moveId,
      castLeft: p.state === 'cast' && c && !c.done ? c.ab.cast - c.t : 0, castRange: c ? c.ab.range || 3 : 0, whiff: p.state === 'attack' && p.phase === 2 && p.hitList && p.hitList.size === 0 };
  }
  /** Called every step: record what the player is doing (the history foes read from). */
  api.record = function (dt) {
    const p = G.player; if (!p) return;
    hist.push(snap(p)); while (hist.length && G.time - hist[0].t > 1.2) hist.shift();
    habitsTick(p, dt);
  };
  /** What a looks at: t as it was `delay` seconds ago (only the player is seen late). */
  api.view = function (a, t) {
    if (t !== G.player || !hist.length) return snap(t);
    const want = G.time - (a.persona ? a.persona.delay : 0.3);
    for (let i = hist.length - 1; i >= 0; i--) if (hist[i].t <= want) return hist[i];
    return hist[0];
  };
  /** Is the target open to a punish right now (as a sees it)? */
  api.opening = function (a, v) { return v.whiff || v.state === 'stun' || v.state === 'down' || v.state === 'getup' || (v.state === 'cast' && v.castLeft > 0.15) || v.state === 'hit' && !v.grounded; };

  /** The most pressing danger to a: { kind: proj | zone | tele | swing | heavy | cast, eta, ang, x, y }. */
  api.threat = function (a, t) {
    const P = a.persona, delay = P.delay;
    let best = null;
    const consider = th => { if (!best || th.eta < best.eta) best = th; };
    if (P.caps.proj > 0) for (const f of G.fx) {
      if (!f.isProj || f.ended || f.team === a.team || f.t < delay * 0.6) continue;
      const sp = Math.hypot(f.vx, f.vy); if (sp < 1) continue;
      const rx = a.x - f.x, ry = a.y - f.y, along = (rx * f.vx + ry * f.vy) / sp; if (along < 0 || along > 9) continue;
      const perp = Math.abs(-rx * f.vy + ry * f.vx) / sp; if (perp > f.r + a.size + 0.4) continue;
      consider({ kind: 'proj', eta: along / sp, ang: Math.atan2(f.vy, f.vx) });
    }
    for (const f of G.fx) {
      if (!f.isArea || f.done || !f.owner || f.owner.team === a.team || f.t < delay * 0.5) continue;
      if (dist(a.x, a.y, f.x, f.y) < f.r + a.size + 0.3) consider({ kind: 'zone', eta: f.delay - f.t, x: f.x, y: f.y, r: f.r });
    }
    for (const w of tele) if (w.team !== a.team && w.t > delay * 0.5 && inTele(w, a)) consider({ kind: 'zone', eta: w.dur - w.t, x: w.x, y: w.y, r: w.r || 2 });
    if (t && t.alive) {
      const v = api.view(a, t), d = dist(a.x, a.y, v.x, v.y);
      const facing = Math.abs(angleDiff(v.aim, Math.atan2(a.y - v.y, a.x - v.x))) < 1.3;
      if (v.windLeft > 0 && d < v.reach + a.size + 0.8 && facing) consider({ kind: v.heavy ? 'heavy' : 'swing', eta: v.windLeft - (G.time - v.t), ang: v.aim });
      if (v.castLeft > 0 && d < v.castRange + 1.5 && facing) consider({ kind: 'cast', eta: v.castLeft - (G.time - v.t), ang: v.aim });
      // a single jab is too fast to see in time, but a string of them is a rhythm: guess the next one
      if (t === G.player && d < 2.6 && facing && (v.state === 'attack' || v.state === 'move' || v.state === 'idle')) {
        const seen = pSw.filter(q => q.t <= G.time - delay && q.t > G.time - 1.4);
        if (seen.length >= 2) consider({ kind: 'swing', eta: 0.1, ang: v.aim, spam: seen.length, string: seen.length >= 3 });
      }
    }
    return best;
  };

  // ---- habits: bosses learn the player during a fight ---------------------------------------------
  let H = null;
  api.resetHabits = function () { H = { dodge: { l: 0, r: 0, b: 0, f: 0 }, near: 0, far: 0, block: 0, seen: 0, seq: [], grams: {}, told: {} }; };
  api.resetHabits();
  api.habits = () => H;
  function habitsTick(p, dt) {
    const b = G.boss; if (!b || !b.alive) return;
    const d = dist(p.x, p.y, b.x, b.y);
    if (d < 3) H.near += dt; else if (d > 5.5) H.far += dt;
    if (d < 4) { H.seen += dt; if (p.blocking) H.block += dt; }
  }
  /** The player dodged: which way, as the boss sees it. */
  api.onPlayerDodge = function (p, ang) {
    const b = G.boss; if (!b || !b.alive) return;
    const to = Math.atan2(p.y - b.y, p.x - b.x), rel = angleDiff(to, ang);
    const side = Math.abs(rel) < 0.7 ? 'b' : Math.abs(rel) > 2.4 ? 'f' : rel > 0 ? 'l' : 'r';
    H.dodge[side]++; H.lastDodge = { side, t: G.time };
  };
  /** The player began a melee move: remember the last three as a pattern. */
  const pSw = []; // the player's strike starts: foes read a string of them, never one fast jab
  api.onPlayerMove = function (id) {
    const m = Combat.getMove(G.player, id);
    if (m && id !== 'DASH') { pSw.push({ t: G.time, heavy: m.hs === 'heavy' }); while (pSw.length > 8) pSw.shift(); }
    if (!G.boss) return;
    H.seq.push(id); if (H.seq.length > 3) H.seq.shift();
    if (H.seq.length === 3) { const k = H.seq.join('>'); H.grams[k] = (H.grams[k] || 0) + 1; }
  };
  /** What the boss has learned, filtered by its intelligence and the difficulty. */
  api.learned = function (a) {
    const P = a.persona, k = api.diff().adapt * P.iq; if (k <= 0) return {};
    const out = {}, dd = H.dodge, n = dd.l + dd.r + dd.b + dd.f;
    if (n >= Math.round(6 / k)) { let best = 'l'; for (const s of ['r', 'b', 'f']) if (dd[s] > dd[best]) best = s; if (dd[best] / n > 0.5) out.dodge = best; }
    const tot = H.near + H.far; if (tot > 10 / k && H.far / tot > 0.6) out.ranged = true;
    if (H.seen > 6 / k && H.block / H.seen > 0.35) out.blocker = true;
    for (const g in H.grams) if (H.grams[g] >= Math.max(2, Math.round(4 / k))) { const s = g.split('>'); if (H.seq.length >= 2 && H.seq[H.seq.length - 2] === s[0] && H.seq[H.seq.length - 1] === s[1]) out.combo = s[2]; }
    return out;
  };
  /** Say once that the boss has worked something out. */
  api.tellLearned = function (a, kind, text) { if (H.told[kind]) return; H.told[kind] = true; Combat.popup(a, text, '#ff8a8a'); };

  // ---- the squad: roles and the attack scheduler -------------------------------------------------
  const lastStart = new Map(), comboWin = new Map(), lastShot = new Map();
  const D_ = () => api.diff();
  api.noteShot = function (a) { if (a.ai && a.ai.target) lastShot.set(a.ai.target, G.time); };
  let squadT = 0;
  function fighting(a) { return a.alive && a.ai && a.ai.aggro && a.ai.target && a.ai.target.alive && a.kind === 'enemy' && !a.dummy; }
  api.squad = function (dt) {
    squadT -= dt; if (squadT > 0) return; squadT = 0.2;
    const groups = new Map();
    for (const a of G.actors) if (fighting(a)) { const t = a.ai.target; if (!groups.has(t)) groups.set(t, []); groups.get(t).push(a); }
    const D = api.diff();
    for (const [t, list] of groups) {
      for (const a of list) api.persona(a);
      // iteration 10: the fight takes turns. A few press you (the tier's tokens), the next ones circle
      // at a distance waiting for their turn, and anyone beyond the tier's engage count hangs back in
      // reserve until someone falls. A presser that has had a long turn steps back and lets the next in.
      const score = x => dist(x.x, x.y, t.x, t.y) - x.persona.agg * 2 + (x.ai.restUntil > G.time ? 20 : 0) - (x.ai.role === 'press' ? 1.5 : 0);
      list.sort((x, y) => score(x) - score(y));
      let tokens = D.tokens, engage = D.engage, ranged = D.ranged + 1;
      const rest = [], reserve = [];
      for (const a of list) {
        const k = a.def0.ai, was = a.ai.role;
        let r;
        if (k === 'support') r = 'support';
        else if (k === 'ranged' || a.persona.range >= 5) r = ranged-- > 0 ? 'ranged' : 'reserve';
        else if (a.boss) { r = 'press'; tokens--; engage--; }
        else if (engage <= 0) r = 'reserve';
        else if (tokens > 0 && !(a.ai.restUntil > G.time)) { r = 'press'; tokens--; engage--; }
        else { r = 'wait'; engage--; }
        if (r === 'press' && was !== 'press') a.ai.pressFrom = G.time;
        if (r === 'press' && !a.boss && G.time - (a.ai.pressFrom || G.time) > tune.turnTime && list.some(b => b !== a && b.ai.role === 'wait')) { a.ai.restUntil = G.time + tune.turnRest; a.ai.pressFrom = null; r = 'wait'; }
        a.ai.role = r;
        if (r === 'wait') rest.push(a); else if (r === 'reserve') reserve.push(a);
      }
      // ring slots: evenly spaced around the target, handed out in the order they already stand, so nobody crosses the circle
      const slots = (arr, r0) => {
        if (!arr.length) return;
        arr.sort((x, y) => Math.atan2(x.y - t.y, x.x - t.x) - Math.atan2(y.y - t.y, y.x - t.x));
        const off = Math.atan2(arr[0].y - t.y, arr[0].x - t.x);
        arr.forEach((a, i) => { a.ai.slotAng = off + i * TAU / arr.length; a.ai.slotR = r0 + ((i % 2) ? 0.5 : 0); });
      };
      const flank = rest.find(a => rng() < (D.coord + 0.3 * a.persona.team) * 0.5);
      if (flank && rest.length > 1) { flank.ai.role = 'flank'; rest.splice(rest.indexOf(flank), 1); flank.ai.slotR = tune.ringFlank; const pr = list.find(b => b.ai.role === 'press'); flank.ai.slotAng = (pr ? Math.atan2(pr.y - t.y, pr.x - t.x) : 0) + Math.PI * 0.75 * (flank.ai.orbit || 1); }
      slots(rest, tune.ringWait); slots(reserve, tune.ringReserve);
    }
  };
  /** One waiter at a time may dash in to take an opening. */
  const goIn = new Map();
  api.claimIn = function (a) { const t = a.ai.target, c = goIn.get(t); if (c && c.a !== a && c.a.alive && G.time < c.until) return false; goIn.set(t, { a, until: G.time + 1.6 }); return true; };
  /** May a start an attack now? combo: a follow-up on a target an ally just hit. */
  api.mayAttack = function (a, opts = {}) {
    const t = a.ai.target; if (!t) return false;
    if (a.companion || a.team === 'ally') return true;
    if (a.ai.role === 'reserve' && !a.boss) return false;
    // iteration 10: shots and casts take turns too: no more than the tier's ranged count at once
    if (!a.boss && (opts.tech || a.ai.role === 'ranged')) {
      let shooting = 0;
      for (const b of G.actors) if (b !== a && b.alive && b.ai && !b.boss && b.ai.target === t && b.team === a.team && (b.state === 'cast' || (b.ai.tell > 0 && (b.ai.tellTech != null || b.def0.ai === 'ranged')) || (b.state === 'attack' && b.def0.ai === 'ranged'))) shooting++;
      if (shooting >= D_().ranged) return false;
      if (opts.tech) return G.time - (lastShot.get(t) || -9) >= D_().gap * 1.5;
    }
    const D = api.diff(), last = lastStart.get(t) || -9, gapOk = G.time - last >= D.gap * (a.boss ? 0.5 : 1);
    // the hard cap: no more foes swinging at t up close than the tier's tokens (one more into a clear opening)
    let busy = 0;
    for (const b of G.actors) if (b !== a && b.alive && b.ai && !b.boss && b.ai.target === t && b.team === a.team && (b.state === 'attack' || b.ai.tell > 0) && dist(b.x, b.y, t.x, t.y) < 3) busy++;
    if (!a.boss && busy >= D.tokens + (opts.opening ? 1 : 0)) return false;
    const cw = comboWin.get(t) || 0;
    if (opts.combo && G.time < cw && D.coord >= 0.5 && a.persona.team > 0.3) return true;
    if (!gapOk) return false;
    const r = a.ai.role || 'press';
    if (r === 'press' || a.boss) return true;
    if (r === 'ranged' || r === 'support') return true;
    // flankers and waiters strike only into an opening, and only if nobody is already mid-swing
    if (opts.opening) return !G.actors.some(b => b !== a && b.ai && b.ai.target === t && b.state === 'attack' && b.team === a.team);
    return false;
  };
  api.noteAttack = function (a) { if (a.ai && a.ai.target) lastStart.set(a.ai.target, G.time); };
  /** An enemy's hit landed on t: the squad has a moment to follow up together. */
  api.onTeamHit = function (a, t) { if (a.team === 'curse' && a.kind === 'enemy') comboWin.set(t, G.time + 0.6); };
  /** No ally of a's stands between it and the target. */
  api.clearLine = function (a, t) {
    const dx = t.x - a.x, dy = t.y - a.y, L = Math.hypot(dx, dy) || 1;
    for (const b of G.actors) {
      if (b === a || b === t || !b.alive || b.team !== a.team || b.kind === 'npc') continue;
      const rx = b.x - a.x, ry = b.y - a.y, al = (rx * dx + ry * dy) / L; if (al < 0.3 || al > L - 0.3) continue;
      if (Math.abs(-rx * dy + ry * dx) / L < b.size + 0.35) return false;
    }
    return true;
  };
  /** Call nearby friends into the fight. */
  api.call = function (a) {
    let n = 0;
    for (const b of G.actors) if (b !== a && b.alive && b.team === a.team && b.kind === 'enemy' && b.ai && !b.ai.aggro && !b.dummy && dist(a.x, a.y, b.x, b.y) < 12) { b.ai.aggro = true; b.ai.target = a.ai.target; b.ai.state = 'pursue'; n++; }
    if (n) { Combat.popup(a, a.draw === 'human' ? pick(['OVER HERE!', 'HELP ME!', 'SURROUND THEM!']) : 'SHRIEK', '#ff8a6a'); if (a.draw !== 'human') Sound.play('curseGrowl'); else Sound.voice && Sound.voice(0.9); }
    return n;
  };

  // ---- ground telegraphs -------------------------------------------------------------------------------
  const tele = [];
  /** A warning on the ground. o: kind circle | line | cone, x, y, r | ang, len, w | arc, dur, col, follow, team. */
  api.tele = function (o) { const w = Object.assign({ t: 0, dur: 0.5, col: '#ff3a3a', kind: 'circle', team: 'curse' }, o); tele.push(w); return w; };
  function inTele(w, a) {
    const dx = a.x - w.x, dy = a.y - w.y, d = Math.hypot(dx, dy);
    if (w.kind === 'circle') return d < w.r + a.size;
    const al = dx * Math.cos(w.ang) + dy * Math.sin(w.ang), pe = Math.abs(-dx * Math.sin(w.ang) + dy * Math.cos(w.ang));
    if (w.kind === 'line') return al > -0.3 && al < w.len && pe < w.w + a.size;
    return d < w.len + a.size && Math.abs(angleDiff(w.ang, Math.atan2(dy, dx))) < w.arc / 2;
  }
  api.updateTele = function (dt) {
    for (let i = tele.length - 1; i >= 0; i--) {
      const w = tele[i]; w.t += dt;
      if (w.follow) { if (!w.follow.alive) { tele.splice(i, 1); continue; } w.x = w.follow.x; w.y = w.follow.y; if (w.aimFollow) w.ang = w.follow.aim; }
      if (w.t >= w.dur) { if (w.fire) try { w.fire(w); } catch (e) { console.error(e); } tele.splice(i, 1); }
    }
  };
  api.clearTele = () => { tele.length = 0; };
  api.teleCount = () => tele.length;
  /** Drawn on the ground, under everyone. */
  api.drawGround = function () {
    const g = Render.g;
    for (const w of tele) {
      const k = clamp(w.t / w.dur, 0, 1), blink = k > 0.75 && Math.floor(G.time * 20) % 2 === 0;
      const col = blink ? '#ffffff' : w.col;
      g.globalAlpha = 0.18 + k * 0.32;
      if (w.kind === 'circle') {
        const [sx, sy] = Render.proj(w.x, w.y, 0.02);
        pxEllipse(g, sx, sy, w.r * 22.6 * k, w.r * 11.3 * k, w.col);
        g.globalAlpha = 0.85; pxRing(g, sx, sy, w.r * 22.6, w.r * 11.3, col, 1);
      } else if (w.kind === 'line') {
        const c = Math.cos(w.ang), s = Math.sin(w.ang), nx = -s * w.w, ny = c * w.w, L = w.len * k;
        const P0 = Render.proj(w.x + nx, w.y + ny, 0.02), P1 = Render.proj(w.x + c * L + nx, w.y + s * L + ny, 0.02), P2 = Render.proj(w.x + c * L - nx, w.y + s * L - ny, 0.02), P3 = Render.proj(w.x - nx, w.y - ny, 0.02);
        pxPoly(g, [P0[0], P0[1], P1[0], P1[1], P2[0], P2[1], P3[0], P3[1]], w.col);
        const E1 = Render.proj(w.x + c * w.len + nx, w.y + s * w.len + ny, 0.02), E2 = Render.proj(w.x + c * w.len - nx, w.y + s * w.len - ny, 0.02);
        g.globalAlpha = 0.85; pxLine(g, P0[0], P0[1], E1[0], E1[1], 1, col); pxLine(g, P3[0], P3[1], E2[0], E2[1], 1, col); pxLine(g, E1[0], E1[1], E2[0], E2[1], 1, col);
      } else {
        const pts = [], N = 10, [cx, cy] = Render.proj(w.x, w.y, 0.02); pts.push(cx, cy);
        for (let i = 0; i <= N; i++) { const an = w.ang - w.arc / 2 + w.arc * i / N, [px, py] = Render.proj(w.x + Math.cos(an) * w.len * k, w.y + Math.sin(an) * w.len * k, 0.02); pts.push(px, py); }
        pxPoly(g, pts, w.col);
        g.globalAlpha = 0.85;
        for (let i = 0; i < N; i++) { const a0 = w.ang - w.arc / 2 + w.arc * i / N, a1 = a0 + w.arc / N, [x0, y0] = Render.proj(w.x + Math.cos(a0) * w.len, w.y + Math.sin(a0) * w.len, 0.02), [x1, y1] = Render.proj(w.x + Math.cos(a1) * w.len, w.y + Math.sin(a1) * w.len, 0.02); pxLine(g, x0, y0, x1, y1, 1, col); }
      }
      g.globalAlpha = 1;
    }
  };
  /** The telegraph for an enemy melee move during its tell. */
  api.teleMove = function (a, m, dur) {
    if (!m || dur < 0.12) return;
    const reach = (m.reach || 1.2) * (a.scale > 1.5 ? 1.6 : 1) + (m.lunge || 0) * 0.14 + a.size;
    const heavy = m.hs === 'heavy' || m.slam || (m.dmg || 1) >= 1.6;
    if (!heavy && !a.boss) return;
    if (m.arc >= 300 || m.slam) api.tele({ kind: 'circle', x: a.x, y: a.y, r: reach, dur, follow: a, team: a.team, col: '#ff3a3a' });
    else api.tele({ kind: 'cone', x: a.x, y: a.y, ang: a.aim, len: reach, arc: Math.max(0.9, (m.arc || 90) * DEG), dur, follow: a, aimFollow: true, team: a.team, col: '#ff5a3a' });
  };
  /** The telegraph for an enemy technique (what it covers depends on the ability's range). */
  api.teleTech = function (a, ab, t, dur) {
    const r = ab.range || 0, col = (Tech.TECHS[a.techs[0]] || {}).col || '#ff3a3a';
    if (r <= 0.5) api.tele({ kind: 'circle', x: a.x, y: a.y, r: ab.ult ? 3.5 : 2.6, dur, follow: a, team: a.team, col });
    else if (r >= 6 || !t) api.tele({ kind: 'line', x: a.x, y: a.y, ang: t ? Math.atan2(t.y - a.y, t.x - a.x) : a.aim, len: Math.min(r, 12), w: ab.ult ? 1.1 : 0.55, dur, team: a.team, col });
    else api.tele({ kind: 'circle', x: t.x, y: t.y, r: ab.ult ? 3 : 1.8, dur, team: a.team, col });
  };

  // ---- allies: commands ----------------------------------------------------------------------------------
  const CMDS = ['follow', 'attack', 'assist', 'defend', 'stay', 'retreat'];
  const CMD_TEXT = { follow: 'Follow me', attack: 'Attack anything near', assist: 'Hit my target', defend: 'Guard me', stay: 'Hold this spot', retreat: 'Fall back' };
  api.CMDS = CMDS; api.CMD_TEXT = CMD_TEXT;
  api.cmd = () => (Prog.save && Prog.save.allyCmd) || 'follow';
  api.setCmd = function (c) {
    if (!Prog.save) return; Prog.save.allyCmd = c;
    const ally = G.actors.find(x => x.companion && x.alive);
    if (ally) { ally.ai.stayAt = { x: ally.x, y: ally.y }; Combat.popup(ally, c.toUpperCase(), '#8ad0ff'); }
    UI.toast('Companion: ' + CMD_TEXT[c]); Sound.play('ui');
  };
  api.cycleCmd = function () { api.setCmd(CMDS[(CMDS.indexOf(api.cmd()) + 1) % CMDS.length]); };
  /** Who a companion fights, by command. */
  api.allyTarget = function (a) {
    const p = G.player, c = api.cmd(), foes = G.actors.filter(b => Combat.opp(a, b) && b.alive && !b.dummy && b.kind === 'enemy' && b.state !== 'dead');
    const near = (x, y, r, f = () => true) => { let best = null, bd = r; for (const b of foes) { if (!f(b)) continue; const d = dist(x, y, b.x, b.y); if (d < bd) { bd = d; best = b; } } return best; };
    if (c === 'retreat' || a.ai.hurtRetreat > 0) return null;
    const onMe = b => b.ai && b.ai.target === p;
    const pT = p.lockTarget && p.lockTarget.alive ? p.lockTarget : p.lastFoe && p.lastFoe.alive && G.time - p.lastFoeT < 4 ? p.lastFoe : null;
    if (p.hp < p.maxHp * 0.3 || c === 'defend') return near(p.x, p.y, 5, b => onMe(b) && (b.ai.tell > 0 || b.state === 'attack')) || near(p.x, p.y, 4, onMe);
    if (c === 'assist') return pT || near(p.x, p.y, 6, onMe);
    if (c === 'attack') return near(a.x, a.y, 12, b => b !== pT) || near(a.x, a.y, 12);
    if (c === 'stay') { const s = a.ai.stayAt || a; return near(s.x, s.y, 5); }
    return near(a.x, a.y, 4) || near(p.x, p.y, 4, onMe);
  };
  /** Where a companion stands with nobody to fight. */
  api.allyIdle = function (a, steer, stop, dt) {
    const p = G.player, c = api.cmd();
    if (c === 'stay') { const s = a.ai.stayAt || (a.ai.stayAt = { x: a.x, y: a.y }); if (dist(a.x, a.y, s.x, s.y) > 0.6) steer(a, s.x, s.y, a.speed, dt); else stop(a, dt); return 'idle'; }
    if (c === 'retreat' || a.ai.hurtRetreat > 0) {
      const th = G.actors.find(b => b.kind === 'enemy' && b.alive && !b.dummy && dist(b.x, b.y, a.x, a.y) < 7);
      if (th) { const ang = Math.atan2(a.y - th.y, a.x - th.x); steer(a, a.x + Math.cos(ang) * 3, a.y + Math.sin(ang) * 3, a.speed * 1.1, dt); return 'retreat'; }
    }
    if (c === 'defend') { const th = G.actors.find(b => b.kind === 'enemy' && b.alive && !b.dummy && dist(b.x, b.y, p.x, p.y) < 7); if (th) { const ang = Math.atan2(th.y - p.y, th.x - p.x); steer(a, p.x + Math.cos(ang) * 1.3, p.y + Math.sin(ang) * 1.3, a.speed, dt); return 'reposition'; } }
    const d = dist(a.x, a.y, p.x, p.y);
    if (d > 2.2) { steer(a, p.x - Math.cos(p.aim) * 1.4, p.y - Math.sin(p.aim) * 1.4, a.speed * (d > 6 ? 1.2 : 0.8), dt); return 'patrol'; }
    stop(a, dt); return 'idle';
  };

  // ---- labels over heads (the ENEMY THOUGHTS setting) and the attack '!' ----------------------------------
  api.drawScreen = function (c, S) {
    for (const a of G.actors) {
      if (!a.alive || !a.ai || a.kind === 'npc' || a.dummy) continue;
      const [sx, sy] = S(a.x, a.y, a.z + 2.2 * (a.scale || 1) + (a.size > 0.7 ? 1.4 : 0));
      if (sx < -40 || sx > W + 40 || sy < -40 || sy > H + 40) continue;
      if (a.ai.tell > 0 && a.team !== 'ally') { const big = a.ai.tellBig; ptext(c, big ? '!!' : '!', sx, sy - 18, big ? 3 : 2, Math.floor(G.time * 16) % 2 ? '#ff3a3a' : '#ffd84f', 'center'); }
      if (tune.aiThoughts && a.ai.state) ptext(c, (a.ai.state + (a.ai.role && a.kind === 'enemy' ? ' / ' + a.ai.role : '')).toUpperCase(), sx, sy - 4, 1, a.team === 'ally' ? '#8ad0ff' : '#ffb0b0', 'center');
    }
  };

  // ---- per step ------------------------------------------------------------------------------------------
  api.update = function (dt) {
    api.record(dt); api.updateTele(dt); api.squad(dt);
    if (!G.boss || !G.boss.alive) { if (H.seen || H.near || H.far) api.resetHabits(); }
  };
  api.onZone = function () { tele.length = 0; pSw.length = 0; lastStart.clear(); comboWin.clear(); hist.length = 0; api.resetHabits(); };
  return api;
})();
