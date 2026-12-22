// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does living the week feel like a living football world that keeps producing stories?
// Date: 2026-12-21
// The match engine. quick(): a fast score-and-scorers simulation for matches the user is not in.
// play(): a minute-by-minute simulation with lineups, tactics, every stat, and the user's own
// performance built from attributes, suitability, fitness, confidence, form, opponent,
// importance, position and chemistry.
'use strict';

const Match = (() => {
  const { rng, r, ri, pick, chance, gauss, clamp, wpick, poisson } = Core;
  const SHOOT_W = { ST: 5, RW: 3, LW: 3, CAM: 2.6, RM: 1.6, LM: 1.6, CM: 1.2, CDM: 0.45, RWB: 0.5, LWB: 0.5, RB: 0.35, LB: 0.35, CB: 0.55, GK: 0 };
  const ASSIST_W = { CAM: 4, RW: 3.2, LW: 3.2, RM: 2.8, LM: 2.8, CM: 2.4, ST: 3.4, RWB: 2, LWB: 2, RB: 1.5, LB: 1.5, CDM: 1, CB: 0.35, GK: 0.05 };
  const INSTR = {
    balanced: { label: 'Balanced', desc: 'Play your natural game.', att: 1, def: 1, drib: 1, risk: 1, foul: 1, fat: 1 },
    getForward: { label: 'Get forward', desc: 'More shots and runs in behind; less defensive work.', att: 1.35, def: 0.7, drib: 1.1, risk: 1.1, foul: 1, fat: 1.1 },
    takeOn: { label: 'Take players on', desc: 'Dribble more. Thrilling, but you will lose the ball more.', att: 1.1, def: 0.9, drib: 1.8, risk: 1.3, foul: 1, fat: 1.1 },
    playSimple: { label: 'Keep it simple', desc: 'Safe passes, fewer mistakes, fewer moments of magic.', att: 0.8, def: 1.05, drib: 0.5, risk: 0.6, foul: 0.9, fat: 0.95 },
    pressHigh: { label: 'Press relentlessly', desc: 'Win the ball high. More tackles, more fatigue, more fouls.', att: 1, def: 1.4, drib: 1, risk: 1, foul: 1.4, fat: 1.25 },
    disciplined: { label: 'Stay disciplined', desc: 'Hold position, avoid cards. Your manager likes it.', att: 0.85, def: 1.15, drib: 0.8, risk: 0.8, foul: 0.5, fat: 0.95 },
  };

  /** Familiarity of a player of pos p in slot s (0..1). */
  function fam(p, s) { if (p === s) return 1; if (p === 'GK' || s === 'GK') return 0.1; return (Data.POS_NEAR[p] || {})[s] || ((Data.POS_GROUP[p] === Data.POS_GROUP[s]) ? 0.55 : 0.3); }

  function userCard() {
    const u = S.user;
    return { id: 'U', name: u.fn + ' ' + u.ln, short: u.ln, pos: u.pos, ca: Player.overall(), user: true };
  }
  function npcCard(p) { return { id: p.id, name: p.fn + ' ' + p.ln, short: p.ln, pos: p.pos, ca: p.ca, user: false, traits: p.traits || [] }; }
  /** An NPC injury goes on his record; injury-prone players get hurt more often and for longer. */
  function injure(p, d) { if (p.fragile) d = Math.round(d * 1.3); p.inj = d; (p.injH = p.injH || []).push({ day: S.day, days: d }); if (p.injH.length > 8) p.injH.shift(); }
  const has = (p, t) => !!(p && p.traits && p.traits.includes(t));

  /** Selection for the user's next match: 'start', 'bench' or 'out', with the reason. */
  function selection(clubId, comp) {
    const u = S.user, c = S.clubs[clubId];
    if (u.inj) return { role: 'out', why: 'Injured: ' + u.inj.name };
    if (u.susp > 0) return { role: 'out', why: 'Suspended (' + u.susp + ' match' + (u.susp > 1 ? 'es' : '') + ')' };
    if (u.youth && !(comp && comp.youth)) return { role: 'out', why: 'Academy player: not in the first-team squad' };
    const form = c.mgr.form;
    const slots = Data.FORMATIONS[form];
    let bestSlot = null, bestF = 0;
    slots.forEach((s, i) => { const f = fam(u.pos, s); if (f > bestF) { bestF = f; bestSlot = i; } });
    (u.pos2 || []).forEach(p2 => slots.forEach((s, i) => { const f = fam(p2, s) * 0.92; if (f > bestF) { bestF = f; bestSlot = i; } }));
    const slotPos = slots[bestSlot];
    const ovr = Player.overallFor(u.attrs, slotPos === u.pos ? u.pos : slotPos) * (0.7 + 0.3 * bestF);
    const rotate = comp && (comp.kind === 'cup' && comp.round <= 2 || comp.kind === 'friendly');
    const mine = ovr + (u.trust - 50) * 0.12 + (Player.form() - 6.6) * 2 + (u.sharp - 60) * 0.03 - Math.max(0, u.fatigue - 30) * 0.08 + (u.tact - 50) * 0.03 + (rotate ? 3 : 0) + Boss.selectionBonus();
    const pool = (comp && comp.youth ? c.youth : c.squad).filter(id => id !== 'U' && S.players[id] && !S.players[id].inj);
    const rivals = pool.map(id => S.players[id]).map(p => ({ p, sc: p.ca * (0.7 + 0.3 * fam(p.pos, slotPos)) + (rotate ? -2 : 0) })).sort((a, b) => b.sc - a.sc);
    const sameSlotCount = slots.filter(s => s === slotPos).length;
    const ahead = rivals.filter(x => x.sc > mine);
    const topRival = rivals[0] ? rivals[0].p : null;
    if (topRival && topRival.ca >= ovr - 2 && !u.rivalId) u.rivalId = topRival.id;
    if (ahead.length < sameSlotCount) return { role: 'start', slot: bestSlot, slotPos, why: slotPos === u.pos ? 'Starting as ' + slotPos : 'Starting out of position as ' + slotPos, fam: bestF };
    if (ahead.length < sameSlotCount + 2 + (rotate ? 1 : 0)) return { role: 'bench', slotPos, why: 'On the bench: ' + ahead.slice(0, sameSlotCount).map(x => x.p.ln).join(', ') + ' preferred at ' + slotPos, fam: bestF };
    return { role: 'out', slotPos, why: 'Left out of the matchday squad', fam: bestF };
  }

  /** Build a side (XI + bench) for a club, honouring the user's selection. */
  function clubSide(cid, sel, youth) {
    const c = S.clubs[cid];
    const slots = Data.FORMATIONS[c.mgr.form];
    const pool = (youth ? c.youth : c.squad).filter(id => id !== 'U' && S.players[id] && !S.players[id].inj).map(id => npcCard(S.players[id]));
    const xi = new Array(11).fill(null);
    if (sel && sel.role === 'start') xi[sel.slot] = Object.assign(userCard(), { slotPos: slots[sel.slot], fam: sel.fam });
    const used = new Set();
    slots.forEach((s, i) => {
      if (xi[i]) return;
      let best = null, bs = -1;
      pool.forEach(p => { if (used.has(p.id)) return; const sc = p.ca * (0.7 + 0.3 * fam(p.pos, s)); if (sc > bs) { bs = sc; best = p; } });
      if (best) { used.add(best.id); xi[i] = Object.assign(best, { slotPos: s, fam: fam(best.pos, s) }); }
      else xi[i] = { id: 'x' + i, name: 'Trialist', short: 'Trialist', pos: s, ca: 35, slotPos: s, fam: 1 };
    });
    const bench = pool.filter(p => !used.has(p.id)).sort((a, b) => b.ca - a.ca).slice(0, sel && sel.role === 'bench' ? 6 : 7);
    if (sel && sel.role === 'bench') bench.unshift(Object.assign(userCard(), { slotPos: sel.slotPos }));
    return { kind: 'club', id: cid, name: c.name, short: c.short, col: c.col, crest: c.crest, form: c.mgr.form, style: c.mgr.style, tac: c.mgr.tac || Living.TAC[c.mgr.style] || Living.TAC.Balanced, mgr: c.mgr.name, xi, bench, morale: c.morale, chem: c.chem, cap: c.stadium.cap, fans: c.fans || 50, country: c.country };
  }

  /** Build a national side from the nation's best available players. */
  function nationSide(code, includeUser) {
    const n = S.nations[code];
    const form = '4-3-3';
    const slots = Data.FORMATIONS[form];
    const pool = NT.squadPool(code).filter(p => !p.inj).map(npcCard);
    const xi = new Array(11).fill(null);
    if (includeUser && includeUser.role === 'start') xi[includeUser.slot] = Object.assign(userCard(), { slotPos: slots[includeUser.slot], fam: includeUser.fam });
    const used = new Set();
    slots.forEach((s, i) => {
      if (xi[i]) return;
      let best = null, bs = -1;
      pool.forEach(p => { if (used.has(p.id)) return; const sc = p.ca * (0.7 + 0.3 * fam(p.pos, s)); if (sc > bs) { bs = sc; best = p; } });
      if (best) { used.add(best.id); xi[i] = Object.assign(best, { slotPos: s, fam: fam(best.pos, s) }); }
    });
    const bench = pool.filter(p => !used.has(p.id)).sort((a, b) => b.ca - a.ca).slice(0, 7);
    if (includeUser && includeUser.role === 'bench') bench.unshift(Object.assign(userCard(), { slotPos: includeUser.slotPos }));
    return { kind: 'nation', id: code, name: n.name, short: n.name, col: n.col, crest: 0, form, style: n.coach.style, tac: Living.TAC[n.coach.style] || Living.TAC.Balanced, mgr: n.coach.name, xi, bench, morale: 60, chem: 65, cap: 55000, fans: 70, country: code };
  }

  function lineStr(side, group) {
    const ps = side.xi.filter(p => p && !p.off && Data.POS_GROUP[p.slotPos] === group);
    if (!ps.length) return 35;
    return ps.reduce((s, p) => s + p.ca * (0.75 + 0.25 * (p.fam || 1)), 0) / ps.length;
  }

  /** The user's performance modifier from everything the brief names. */
  function userMod(side, opp, comp, slotFam) {
    const u = S.user;
    const fit = 1 - Math.max(0, u.fatigue - 25) / 160;
    const conf = 0.88 + u.conf / 420;
    const formF = 0.94 + (Player.form() - 6.5) * 0.04;
    const tact = 0.92 + u.tact / 600 + (styleFit(u.style, side.style) - 0.5) * 0.08;
    const oppF = 1 - (lineStr(opp, 'DEF') - 70) / 220;
    const imp = comp.importance || 1;
    const nerve = imp > 1.2 ? (u.attrs.composure - 55) / 300 : 0;
    const chem = 0.95 + (Life.teamChem() - 50) / 1000;
    const sharp = 0.9 + u.sharp / 1000;
    const posF = 0.75 + 0.25 * (slotFam || 1);
    return clamp(fit * conf * formF * tact * oppF * (1 + nerve) * chem * sharp * posF, 0.55, 1.35);
  }
  function styleFit(pstyle, mstyle) {
    const likes = { 'Possession': ['Playmaker','Deep-lying playmaker','False nine','Ball-playing defender','Inverted full-back','Sweeper keeper','Wide playmaker','Mezzala'],
      'High press': ['Pressing forward','Box-to-box','Ball winner','Attacking full-back','Sweeper keeper'], 'Counter-attack': ['Inside forward','Poacher','Traditional winger','Complete forward','Box-to-box'],
      'Direct': ['Target man','Traditional winger','Stopper','Wing-back','Poacher'], 'Low block': ['Anchor','Stopper','Defensive full-back','Shot stopper','Target man'],
      'Wing play': ['Traditional winger','Wing-back','Attacking full-back','Target man','Wide midfielder'], 'Balanced': [] };
    return (likes[mstyle] || []).includes(pstyle) ? 1 : 0.5;
  }

  const LINES = {
    goal: ['GOAL! {p} finishes {how}.', 'GOAL! {p} {how2} and it\u2019s in!', 'GOAL for {t}! {p} makes no mistake.', '{p} scores! {how}.', 'It\u2019s in! {p} for {t}, {how}.', '{p}! What a finish, {how}.', 'The net bulges: {p} {how2}.', '{t} lead the celebrations after {p} scores {how}.', 'Clinical. {p} {how2}.', 'Nobody picks up {p} and he scores {how}.'],
    how: ['low into the corner','with a curler into the top corner','from close range','with a thumping header','with a cool side-foot','on the volley','after rounding the keeper','with a deflected strike','from the edge of the box','with a delicate chip','with a scuffed shot that creeps in','with a near-post flick','with a rocket into the roof of the net','at the second attempt','with a diving header','through the keeper\u2019s legs','with a first-time half-volley','off the underside of the bar','with a backheel','after a lovely one-two'],
    how2: ['cuts inside and shoots','smashes it first time','glances a header','slots it under the keeper','bends one around the wall','pounces on the rebound','taps in at the back post','lifts it over the keeper','drills it across goal','finds the bottom corner'],
    save: ['{k} saves from {p}.', 'Big stop by {k} to deny {p}!', '{p} forces a save from {k}.', '{k} tips {p}\u2019s effort over.', '{k} gets down well to keep out {p}.', 'Strong hands from {k} against {p}.', '{k} spreads himself and blocks {p}\u2019s shot.', '{p} goes for goal, {k} is equal to it.', 'Fingertips! {k} turns {p}\u2019s shot round the post.', '{k} stays big and denies {p} one-on-one.', 'Straight at {k}: {p} should have done better.', '{k} parries {p}\u2019s strike to safety.'],
    miss: ['{p} fires wide.', '{p} blazes over.', '{p} drags it past the post.', '{p} heads just wide.', 'Off the woodwork! {p} hits the post.', '{p} snatches at it and it flies off target.', '{p} curls it just past the far post.', '{p} leans back and sends it into the stands.', 'Crossbar! {p} so close.', '{p} gets under it and the header loops over.', '{p} tries his luck from distance. Not close.', '{p} slices it wide from a good position.'],
    block: ['{p}\u2019s shot is blocked.', 'Brave block to stop {p}.', 'A defender throws himself in front of {p}\u2019s shot.', '{p} shoots, and it cannons off a body.', 'Last-ditch block on {p}!', '{p}\u2019s effort is charged down.', 'Bodies on the line to stop {p}.'],
    bigmiss: ['{p} misses a sitter!', 'How has {p} missed that?!', '{p} has an open goal and hits the post!', 'Unbelievable! {p} puts it over from two yards.', '{p} will see that one in his sleep.', 'The whole stadium had it in the net. {p} didn\u2019t.'],
    yellow: ['Yellow card for {p} after a cynical foul.', '{p} is booked.', '{p} goes into the book for dissent.', '{p} is booked for a late challenge.', 'Yellow for {p}, who pulls back his man.', '{p} goes into the book for time-wasting.', 'A caution for {p} after a clumsy tackle.', '{p} sees yellow for a shirt pull.'],
    red: ['RED CARD! {p} is sent off!', '{p} sees red for a reckless lunge!'],
    pen: ['Penalty to {t}! {p} is brought down.', 'The referee points to the spot! Foul on {p}.'],
    sub: ['Substitution for {t}: {p} replaces {q}.', '{t} make a change: {q} off, {p} on.', '{q} is replaced by {p} for {t}.', 'Fresh legs for {t}: {p} comes on for {q}.', '{p} is on for {t}, {q} makes way.', 'Change for {t}: {q} gives way to {p}.'],
    inj: ['{p} goes down injured and cannot continue.', '{p} pulls up and signals to the bench.', 'Bad news for {p}: he limps off.', '{p} is helped off by the physios.'],
    tactic: ['{m} changes shape: {t} go {how}.'],
    dribble: ['{p} skips past two defenders.', 'Lovely footwork from {p}.', '{p} beats his man on the outside.', '{p} nutmegs his marker!', '{p} glides away from a challenge.', 'A drop of the shoulder and {p} is gone.'],
    tackle: ['Superb tackle from {p}.', '{p} reads it and intercepts.', 'Perfectly timed challenge from {p}.', '{p} steps in and wins it cleanly.', '{p} snuffs out the danger.'],
    offside: ['{p} is caught offside.', 'The flag goes up against {p}.', '{p} mistimes his run and is offside.'],
    corner: ['Corner to {t}.', '{t} win a corner.', 'Another corner for {t}.'],
    press: ['{t} press high and {p} is robbed on the edge of the box!', '{p} dwells on it and {t} pounce.', 'The trap springs: {t} win it back high up the pitch from {p}.', '{p} is hounded into a mistake by the {t} press.'],
    counter: ['{t} break at pace into the space behind {o}\u2019s high line!', 'Lightning counter from {t}: three passes and they are through.', '{o} are caught pushed up and {t} race clear.', '{t} spring forward the moment they win it.'],
    spell: ['{t} are camped in the {o} half.', 'Wave after wave from {t}.', '{o} cannot get out: {t} are all over them.', 'All {t} now: {o} are hanging on.'],
    spellHome: ['The crowd roars {t} forward; {o} are pinned back.', 'The noise rises and {t} smell blood.', 'This ground is shaking: {t} pour forward.', 'Every tackle cheered: {t} have {o} on the rack.'],
  };
  const line = (k, o) => Core.fill(Fresh.line('c-' + k, LINES[k]), o);

  /** Play a full match minute by minute. comp: { name, kind, importance, knockout, neutral, youth }. */
  /** Weather by country and month. Each kind changes passing, chances, shot quality and fatigue. */
  const WEATHER = {
    clear: { label: 'Clear', pass: 0, ch: 1, xg: 1, tired: 1 },
    cloud: { label: 'Overcast', pass: 0, ch: 1, xg: 1, tired: 1 },
    rain: { label: 'Rain', pass: -0.03, ch: 1.02, xg: 1.05, tired: 1.05, err: 1.3 },
    storm: { label: 'Driving rain', pass: -0.06, ch: 0.9, xg: 1, tired: 1.15, err: 1.6 },
    wind: { label: 'Strong wind', pass: -0.04, ch: 0.95, xg: 0.88, tired: 1.05 },
    snow: { label: 'Snow', pass: -0.06, ch: 0.88, xg: 0.95, tired: 1.2, err: 1.4 },
    heat: { label: 'Heat', pass: -0.01, ch: 0.93, xg: 1, tired: 1.6 },
    cold: { label: 'Bitter cold', pass: -0.01, ch: 0.98, xg: 1, tired: 0.95 },
  };
  const WARM = ['ESP', 'POR', 'ITA', 'KSA'], SOUTH = ['BRA', 'ARG'];
  function weather(country, day) {
    let mo = Core.dateOf(day).m; if (SOUTH.includes(country)) mo = (mo + 5) % 12 + 1;
    const winter = [12, 1, 2].includes(mo), summer = [6, 7, 8].includes(mo), warm = WARM.includes(country) || SOUTH.includes(country);
    const w = { clear: 3, cloud: 3, rain: warm ? 1 : 2.5, storm: warm ? 0.2 : 0.6, wind: 0.8 };
    if (winter && !warm) { w.snow = country === 'GER' || country === 'USA' ? 0.6 : 0.25; w.cold = 1.2; }
    if (summer || (warm && ![12, 1, 2].includes(mo))) w.heat = warm ? (summer ? 3 : 0.8) : 0.6;
    if (country === 'KSA') { w.rain = 0.1; w.storm = 0; w.heat = winter ? 0.5 : 4; }
    const k = Core.wpick(Object.keys(w), x => w[x]);
    const temp = Math.round(k === 'heat' ? r(29, 38) : k === 'snow' || k === 'cold' ? r(-6, 2) : winter ? r(1, 10) : summer ? r(18, 28) : r(8, 19));
    return Object.assign({ k, temp }, WEATHER[k]);
  }
  /** Crowd: how full, how loud. Derbies, finals and big nights raise it; a sulking fan base lowers it. */
  function crowd(H, comp) {
    if (comp.kind === 'friendly' || comp.kind === 'youth') return { n: Math.round((H.cap || 20000) * r(0.1, 0.3)), atmos: 25, label: 'Sparse' };
    const imp = comp.importance || 1;
    const fill = clamp(0.62 + (H.fans || 50) / 250 + (imp - 1) * 0.25 + (comp.derby ? 0.12 : 0) + r(-0.05, 0.05), 0.35, 1);
    const atmos = Math.round(clamp(30 + fill * 35 + (comp.derby ? 18 : 0) + (imp - 1) * 22 + (comp.knockout ? 6 : 0) + Math.log10(Math.max(1000, H.cap || 20000)) * 3 - 12, 10, 100));
    return { n: Math.round((H.cap || 20000) * fill), atmos, label: atmos >= 85 ? 'Cauldron' : atmos >= 70 ? 'Loud' : atmos >= 50 ? 'Lively' : atmos >= 35 ? 'Quiet' : 'Flat' };
  }
  /** One side's tactics read against the other's: what each team gains or gives away. */
  function matchup(me, op) {
    const e = T.tacticEffect, a = me.tac || {}, b = op.tac || {};
    return {
      squeeze: a.press === 'High' ? 3 * e : a.press === 'Low' ? -1 * e : 0,                     // midfield strength taken off the opponent
      turnover: a.press === 'High' ? 0.006 * e : a.press === 'Mid' ? 0.002 * e : 0,           // high regains that become chances
      counter: (b.line === 'High' ? 0.005 : b.line === 'Mid' ? 0.0015 : 0) * (a.tempo === 'Fast' ? 1.6 : 0.8) * (a.line === 'Deep' ? 1.4 : 1) * e,
      block: a.line === 'Deep' ? 1 - 0.1 * e : 1,                                             // chances the opponent creates against us
      tempo: a.tempo === 'Fast' ? 1 + 0.06 * e : a.tempo === 'Patient' ? 1 - 0.03 * e : 1,
      poss: a.tempo === 'Patient' ? 0.04 * e : a.press === 'High' ? 0.02 * e : a.line === 'Deep' ? -0.05 * e : 0,
      corners: a.width === 'Wide' ? 1.4 : a.width === 'Narrow' ? 0.8 : 1,
      tiring: a.press === 'High' ? 1.45 : 1,
    };
  }

  function play(home, away, comp) {
    const H = home, A = away;
    const sides = [H, A];
    const st = { goals: [0, 0], shots: [0, 0], sot: [0, 0], xg: [0, 0], corners: [0, 0], fouls: [0, 0], yel: [0, 0], red: [0, 0], off: [0, 0], saves: [0, 0], poss: [0, 0], passes: [0, 0], passOk: [0, 0] };
    const events = [], timeline = [];
    const pstat = new Map(); // per player: g, a, rating bits
    const ps = id => { if (!pstat.has(id)) pstat.set(id, { g: 0, a: 0, r: 0, y: 0, rd: 0, sv: 0, min: 0, on: 0, off: 0 }); return pstat.get(id); };
    sides.forEach(s => s.xi.forEach(p => { ps(p.id).on = 0; p.off = false; }));
    let tact = [0, 0]; // -1 defensive, 0 normal, 1 attacking
    let subs = [0, 0];
    const W = comp.W || weather(comp.neutral ? (A.country || H.country) : H.country, S.day), we = T.weatherEffect;
    const Wx = { pass: W.pass * we, ch: 1 + (W.ch - 1) * we, xg: 1 + (W.xg - 1) * we, tired: 1 + (W.tired - 1) * we, err: 1 + ((W.err || 1) - 1) * we };
    const CR = comp.CR || (comp.neutral ? { n: Math.round(r(0.75, 1) * 60000), atmos: Math.round(r(60, 85)), label: 'Neutral venue' } : crowd(H, comp));
    const homeAdv = comp.neutral ? 0 : T.homeAdvantage * (1 + (CR.atmos - 55) / 90 * T.atmosphereWeight);
    const MU = [matchup(H, A), matchup(A, H)];
    const mom = [0, 0], momLine = [];
    // user tracking
    const U = { inXI: false, side: -1, mins: 0, on: -1, off: 999, goals: 0, assists: 0, shots: 0, sot: 0, xg: 0, keyPasses: 0, dribbles: 0, dribblesWon: 0, tackles: 0, interceptions: 0, passes: 0, passOk: 0, fouls: 0, yellow: 0, red: 0, saves: 0, errors: 0, bigMiss: 0, rating: 6.0, injured: false, subOn: false };
    sides.forEach((s, i) => { if (s.xi.some(p => p.user)) { U.inXI = true; U.side = i; U.on = 0; } else if (s.bench.some(p => p.user)) U.side = i; });
    const uSide = U.side >= 0 ? sides[U.side] : null;
    const uCard = uSide ? (uSide.xi.find(p => p.user) || uSide.bench.find(p => p.user)) : null;
    const I = INSTR[S.user.instr] || INSTR.balanced;
    const um = uSide ? userMod(uSide, sides[1 - U.side], comp, uCard && uCard.fam) * (uSide.kind === 'club' ? 0.95 + Boss.tacticalFit().v * 0.08 : 1) : 1;
    const uOnPitch = () => uSide && uSide.xi.some(p => p.user && !p.off);
    const ev = (m, t, side, text, pid) => events.push({ m, t, side, text, pid });
    const keeper = s => s.xi.find(p => p.slotPos === 'GK' && !p.off) || s.xi[0];

    const strength = (i, m) => {
      const s = sides[i], o = sides[1 - i];
      const red = st.red[i] * 4;
      const tired = Math.max(0, m - 58) * 0.03 * Wx.tired * MU[i].tiring;
      const sq = m < 65 ? MU[1 - i].squeeze : MU[1 - i].squeeze * 0.4;
      return {
        att: lineStr(s, 'ATT') * 0.6 + lineStr(s, 'MID') * 0.4 - red - tired + tact[i] * 2.5 + (i === 0 ? homeAdv * 10 : 0),
        mid: lineStr(s, 'MID') - red - tired - sq + (i === 0 ? homeAdv * 8 : 0),
        def: lineStr(s, 'DEF') * 0.7 + lineStr(s, 'GK') * 0.3 - red - tired - tact[i] * 2.5 + (i === 0 ? homeAdv * 6 : 0),
      };
    };
    const styleP = { 'Possession': 0.07, 'High press': 0.03, 'Counter-attack': -0.05, 'Direct': -0.03, 'Low block': -0.09, 'Wing play': 0, 'Balanced': 0 };

    function pickShooter(s, setPiece) {
      const cands = s.xi.filter(p => !p.off && p.slotPos !== 'GK');
      return wpick(cands, p => (SHOOT_W[p.slotPos] || 1) * Math.pow(p.ca / 70, 3) * (has(p, 'Shoots from distance') || has(p, 'Arrives late in the box') ? 1.3 : 1) * (p.user ? I.att * um * T.playerInvolvement * (S.user.attrs.finishing > 70 ? 1.15 : 1) : 1) * (setPiece && p.user ? (S.user.attrs.freeKicks / 60) : 1));
    }
    function pickAssist(s, shooter) {
      const cands = s.xi.filter(p => !p.off && p.id !== shooter.id);
      return wpick(cands, p => (ASSIST_W[p.slotPos] || 1) * Math.pow(p.ca / 70, 2.5) * (p.user ? um * T.playerInvolvement * (0.7 + (S.user.attrs.vision + S.user.attrs.shortPassing) / 200) : 1));
    }
    function shotQuality(shooter, kind) {
      const big = chance(kind === 'counter' ? 0.38 : kind === 'press' ? 0.28 : 0.12);
      let xg = big ? r(0.3, 0.75) : Math.max(0.02, Math.pow(rng(), 2.2) * 0.25);
      if (has(shooter, 'Shoots from distance') && !big && chance(0.4)) xg = r(0.02, 0.06);
      xg *= Wx.xg;
      if (shooter.slotPos === 'CB' || shooter.slotPos === 'CDM') xg *= 0.8;
      return { xg, big };
    }
    function finishProb(shooter, xg, gk, side) {
      let fin = shooter.ca;
      if (shooter.user) { const a = S.user.attrs; fin = (a.finishing * 2 + a.composure + a.positioning + (xg < 0.08 ? a.longShots : a.volleys * 0.3 + a.finishing * 0.7)) / 5 * um; }
      else fin += has(shooter, 'Clinical finisher') ? 6 : has(shooter, 'Wasteful in front of goal') ? -6 : 0;
      const gkc = gk.ca + (has(gk, 'Shot-stopper') ? 5 : 0) - (has(gk, 'Prone to spills') ? 5 : 0) - (Wx.err - 1) * 8;
      return clamp(xg * (1 + (fin - 65) / 70) * (1 - (gkc - 65) / 160), 0.01, 0.95);
    }

    function doShot(i, m, kind) {
      const s = sides[i], o = sides[1 - i];
      const shooter = kind === 'pen' ? penTaker(s) : pickShooter(s, kind === 'fk');
      let { xg, big } = kind === 'pen' ? { xg: 0.78, big: true } : kind === 'fk' ? { xg: r(0.04, 0.1), big: false } : shotQuality(shooter, kind);
      const gk = keeper(o);
      st.shots[i]++; st.xg[i] += xg; ps(shooter.id);
      if (shooter.user) { U.shots++; U.xg += xg; }
      const p = kind === 'pen' ? clamp(0.72 + (shooter.user ? (S.user.attrs.penalties - 70) / 200 + (S.user.attrs.composure - 70) / 300 : (shooter.ca - 70) / 250) - (gk.ca - 70) / 300, 0.55, 0.93) : finishProb(shooter, xg, gk, i);
      const onT = chance(Math.min(0.95, p + 0.32));
      if (chance(p)) {
        st.goals[i]++; st.sot[i]++;
        mom[i] = clamp(mom[i] + 0.55 + (i === 0 ? (CR.atmos - 50) / 250 * T.atmosphereWeight : 0), -1, 1.2); mom[1 - i] = Math.max(0, mom[1 - i] - 0.3);
        let ast = null;
        if (kind !== 'pen' && kind !== 'fk' && chance(0.74)) { ast = pickAssist(s, shooter); ps(ast.id).a++; if (ast.user) { U.assists++; U.keyPasses++; } }
        ps(shooter.id).g++;
        if (shooter.user) { U.goals++; U.sot++; if (kind !== 'pen' && xg < 0.07 && comp.kind !== 'friendly') { const w = S.user.flags.wonder || (S.user.flags.wonder = []); w.push({ season: S.season, comp: comp.name, kind: kind === 'fk' ? 'free kick' : 'long-range strike' }); if (w.length > 6) w.shift(); } }
        const how = kind === 'pen' ? 'from the penalty spot' : kind === 'fk' ? 'with a stunning free kick' : Fresh.line('c-how', LINES.how);
        ev(m, 'goal', i, Core.fill(Fresh.line('c-goal', LINES.goal), { p: shooter.name, t: s.short, how, how2: Fresh.line('c-how2', LINES.how2) }) + (ast ? ` Assist: ${ast.name}.` : ''), shooter.id);
        events[events.length - 1].ast = ast ? ast.id : null;
        // conceding side: did the user make an error?
        if (uOnPitch() && U.side === 1 - i && ['CB','RB','LB','GK','CDM','RWB','LWB'].includes(uCard.slotPos) && chance(0.12 * (1.6 - (S.user.attrs.concentration + S.user.attrs.decisions) / 140))) { U.errors++; ev(m, 'error', 1 - i, `${uCard.name} was caught out for that one.`, 'U'); }
      } else if (onT) {
        st.sot[i]++; st.saves[1 - i]++; ps(gk.id).sv++; mom[i] = Math.min(1.2, mom[i] + 0.12);
        if (gk.user) U.saves++;
        if (shooter.user) U.sot++;
        ev(m, 'save', i, line('save', { k: gk.name, p: shooter.name }), shooter.id);
        if (chance(0.35)) { st.corners[i]++; }
      } else {
        if (big && kind !== 'pen') { ev(m, 'miss', i, line('bigmiss', { p: shooter.name }), shooter.id); if (shooter.user) U.bigMiss++; }
        else if (chance(0.3)) { ev(m, 'block', i, line('block', { p: shooter.name }), shooter.id); if (chance(0.4)) st.corners[i]++; }
        else ev(m, 'miss', i, line('miss', { p: shooter.name }), shooter.id);
      }
      // key pass credit for the user on non-goal chances
      if (!shooter.user && uOnPitch() && U.side === i && chance(0.13 * um * I.att)) U.keyPasses++;
      timeline.push([m, st.xg[0], st.xg[1]]);
    }
    function penTaker(s) {
      const cands = s.xi.filter(p => !p.off && p.slotPos !== 'GK');
      const u = cands.find(p => p.user);
      if (u && S.user.attrs.penalties >= 68 && (S.user.trust > 55 || S.user.captain)) return u;
      return cands.sort((a, b) => (SHOOT_W[b.slotPos] * b.ca) - (SHOOT_W[a.slotPos] * a.ca))[0];
    }

    function userActions(m) {
      if (!uOnPitch()) return;
      U.mins++;
      const a = S.user.attrs, pos = uCard.slotPos, g = Data.POS_GROUP[pos];
      const inv = T.playerInvolvement;
      // passing
      const passRate = { GK: 0.3, DEF: 0.55, MID: 0.75, ATT: 0.42 }[g] * inv * (2 - I.risk) ;
      if (chance(Math.min(1, passRate))) {
        U.passes++;
        const acc = clamp(0.62 + (a.shortPassing + a.decisions + a.vision * 0.5 - 150) / 300 * 1.0 + (I.risk < 1 ? 0.06 : 0) - (I.risk > 1 ? 0.04 : 0), 0.5, 0.97) * (0.9 + um * 0.1);
        if (chance(acc)) U.passOk++;
      }
      // dribbles
      const dr = { GK: 0, DEF: 0.02, MID: 0.04, ATT: 0.07 }[g] * I.drib * inv * (a.dribbling / 70);
      if (chance(dr)) {
        U.dribbles++;
        const oppDef = lineStr(sides[1 - U.side], 'DEF');
        if (chance(clamp(0.5 + (a.dribbling + a.agility + a.ballControl) / 3 / 100 * um - oppDef / 160, 0.2, 0.85))) { U.dribblesWon++; if (chance(0.08)) ev(m, 'skill', U.side, line('dribble', { p: uCard.name }), 'U'); }
      }
      // defending
      const dfr = { GK: 0, DEF: 0.06, MID: 0.045, ATT: 0.015 }[g] * I.def * inv;
      if (chance(dfr)) {
        if (chance(0.55)) { if (chance(clamp((a.tackling + a.defAwareness) / 2 / 100 * um, 0.25, 0.9))) { U.tackles++; if (chance(0.05)) ev(m, 'skill', U.side, line('tackle', { p: uCard.name }), 'U'); } else if (chance(0.25 * I.foul * (0.6 + a.aggression / 100))) { U.fouls++; foul(1 - U.side, m, uCard); } }
        else if (chance(clamp((a.interceptions + a.anticipation) / 2 / 100 * um, 0.2, 0.9))) U.interceptions++;
      }
    }

    function foul(victimSide, m, offender) {
      const offSide = 1 - victimSide;
      st.fouls[offSide]++;
      const off = offender || pick(sides[offSide].xi.filter(p => !p.off));
      if (!off) return;
      const yc = off.user ? 0.14 * (0.7 + S.user.attrs.aggression / 100) * I.foul : 0.13;
      if (chance(0.004 * (off.user ? (0.6 + S.user.pers.temperament / 20) : 1))) sendOff(off, offSide, m, 'red');
      else if (chance(yc)) {
        const pst = ps(off.id); pst.y++;
        st.yel[offSide]++;
        if (off.user) U.yellow++;
        if (pst.y >= 2) sendOff(off, offSide, m, 'second');
        else ev(m, 'yellow', offSide, line('yellow', { p: off.name }), off.id);
      }
      if (chance(0.16)) doShot(victimSide, m, 'fk');
    }
    function sendOff(p, side, m, why) {
      p.off = true; st.red[side]++; ps(p.id).rd = 1;
      if (p.user) { U.red = 1; U.off = m; }
      ev(m, 'red', side, why === 'second' ? `Second yellow! ${p.name} is sent off.` : line('red', { p: p.name }), p.id);
    }

    function substitutions(m) {
      sides.forEach((s, i) => {
        if (subs[i] >= 5 || m < 58) return;
        const want = m >= 82 ? 0.25 : m >= 70 ? 0.12 : 0.06;
        if (!chance(want)) return;
        const tired = s.xi.filter(p => !p.off && p.slotPos !== 'GK' && !p.sentOff && pstat.get(p.id));
        if (!tired.length || !s.bench.length) return;
        // user on the bench: does the manager bring them on?
        const benchUser = s.bench.find(p => p.user);
        let inP = null;
        if (benchUser && benchUser.pos !== 'GK' && !U.subOn && i === U.side && chance(T.benchSubChance * (0.5 + S.user.trust / 100) * (m >= 70 ? 0.6 : 0.35))) inP = benchUser;
        if (!inP) inP = s.bench.filter(p => !p.user && p.pos !== 'GK').sort((a, b) => b.ca - a.ca)[0];
        if (!inP) return;
        let outP = null;
        if (inP.user || !chance(0.5)) outP = tired.filter(p => !p.user && p.slotPos !== 'GK').sort((a, b) => fam(inP.pos, b.slotPos) - fam(inP.pos, a.slotPos) || a.ca - b.ca)[0];
        // the user may be subbed off if tired or poor
        if (!inP.user && tired.some(p => p.user && p.slotPos !== 'GK') && (S.user.fatigue > 70 || U.rating < 6.2) && chance(0.35)) outP = tired.find(p => p.user);
        if (!outP) outP = tired.filter(p => !p.user && p.slotPos !== 'GK')[0];
        if (!outP) return;
        const idx = s.xi.indexOf(outP);
        s.bench = s.bench.filter(p => p !== inP);
        inP.slotPos = outP.slotPos; inP.fam = fam(inP.pos, outP.slotPos);
        s.xi[idx] = inP; outP.off = true; outP.subbed = true;
        subs[i]++;
        if (inP.user) { U.subOn = true; U.on = m; U.inXI = true; }
        if (outP.user) U.off = m;
        ps(inP.id).on = m;
        ev(m, 'sub', i, line('sub', { t: s.short, p: inP.name, q: outP.name }), inP.id);
      });
    }

    function minute(m) {
      const sh = strength(0, m), sa = strength(1, m);
      let possH = 1 / (1 + Math.exp(-(sh.mid - sa.mid) * 0.07)) + (styleP[H.style] || 0) - (styleP[A.style] || 0) - tact[0] * 0.03 + tact[1] * 0.03 + MU[0].poss - MU[1].poss;
      possH = clamp(possH, 0.25, 0.75);
      mom[0] *= 0.93; mom[1] *= 0.93;
      st.poss[0] += possH; st.poss[1] += 1 - possH;
      const k = 0.09 * T.upsetFactor / 0.55 * 0.55;
      const late = m > 80 ? 1.15 : 1;
      [0, 1].forEach(i => {
        const me = i ? sa : sh, them = i ? sh : sa;
        const share = i ? 1 - possH : possH;
        const countersBoost = (sides[i].style === 'Counter-attack' ? 0.15 : 0);
        const momF = 1 + T.momentumWeight * clamp(mom[i] - mom[1 - i], -1, 1);
        const p = T.chanceRate * (share * 2 * 0.65 + 0.35 + countersBoost) * Math.exp((me.att - them.def) * k * 0.6) * late * (1 + tact[i] * 0.12) * MU[i].tempo * MU[1 - i].block * Wx.ch * momF;
        if (chance(p * 0.5)) doShot(i, m, 'open');
        // pressing regains and counters: where the two tactics meet
        const pressers = sides[i].xi.filter(q => !q.off && has(q, 'Presses relentlessly')).length;
        if (m < 75 && chance(MU[i].turnover * (1 + pressers * 0.25) * (1 - Math.max(0, m - 60) / 40))) { const o = sides[1 - i]; const v = pick(o.xi.filter(q => !q.off && q.slotPos !== 'GK' && !q.user)) || o.xi[1]; ev(m, 'press', i, Core.fill(Fresh.line('m-press', LINES.press), { t: sides[i].short, p: v.name }), v.id); doShot(i, m, 'press'); }
        const runners = sides[i].xi.filter(q => !q.off && has(q, 'Runs in behind')).length;
        if (chance(MU[i].counter * (1 + runners * 0.2) * Math.exp((lineStr(sides[i], 'ATT') - lineStr(sides[1 - i], 'DEF')) * 0.03))) { ev(m, 'counter', i, Core.fill(Fresh.line('m-counter', LINES.counter), { t: sides[i].short, o: sides[1 - i].short }), null); doShot(i, m, 'counter'); }
        if (chance(0.0028)) { const vict = pickShooter(sides[i]); ev(m, 'pen', i, line('pen', { t: sides[i].short, p: vict.name }), vict.id); doShot(i, m, 'pen'); }
        if (chance(0.13 * (sides[1 - i].style === 'High press' ? 1.2 : 1))) foul(i, m);
        if (chance(0.025)) { st.off[i]++; if (chance(0.15)) { const pl = pickShooter(sides[i]); ev(m, 'offside', i, line('offside', { p: pl.name }), pl.id); if (pl.user) U.offsides = (U.offsides || 0) + 1; } }
        if (chance(0.03 * MU[i].corners)) st.corners[i]++;
        const passes = Math.round(share * r(8, 12));
        st.passes[i] += passes; st.passOk[i] += Math.round(passes * clamp(0.72 + (me.mid - 65) / 150 + Wx.pass + (MU[i].poss > 0.03 ? 0.02 : 0), 0.55, 0.93));
      });
      userActions(m);
      if (m % 5 === 0) momLine.push([m, Math.round((mom[0] - mom[1]) * 100) / 100]);
      [0, 1].forEach(i => { if (mom[i] - mom[1 - i] > 0.75 && m > 10 && m < 88 && !events.some(e => e.t === 'spell' && e.side === i && m - e.m < 20)) ev(m, 'spell', i, Core.fill(Fresh.line('m-spell', i === 0 && CR.atmos >= 60 ? LINES.spellHome : LINES.spell), { t: sides[i].short, o: sides[1 - i].short })); });
      // tactical changes late on
      if (m === 70 || m === 80) [0, 1].forEach(i => {
        const diff = st.goals[i] - st.goals[1 - i];
        const nt = diff < 0 ? 1 : diff > 0 && m === 80 ? -1 : 0;
        if (nt !== tact[i]) { tact[i] = nt; if (nt) ev(m, 'tactic', i, line('tactic', { m: sides[i].mgr, t: sides[i].short, how: nt > 0 ? 'more attacking, throwing bodies forward' : 'deeper to protect the lead' })); }
      });
      substitutions(m);
      // NPC injury
      if (chance(0.0035)) {
        const i = ri(0, 1); const s = sides[i]; const v = pick(s.xi.filter(p => !p.off && !p.user));
        if (v && S.players[v.id]) { injure(S.players[v.id], ri(4, 45)); ev(m, 'inj', i, line('inj', { p: v.name }), v.id); v.off = true; v.injured = true;
          const b = s.bench.filter(p => !p.user && (p.pos === 'GK') === (v.slotPos === 'GK'))[0]; if (b && subs[i] < 5) { const idx = s.xi.indexOf(v); s.bench = s.bench.filter(x => x !== b); b.slotPos = v.slotPos; b.fam = fam(b.pos, v.slotPos); s.xi[idx] = b; subs[i]++; ps(b.id).on = m; ev(m, 'sub', i, line('sub', { t: s.short, p: b.name, q: v.name }), b.id); } }
      }
      // user injury
      if (uOnPitch() && chance(Player.matchInjuryRisk(1) * (I.fat))) {
        U.injured = true; U.off = m; const c = uSide.xi.find(p => p.user); c.off = true;
        ev(m, 'inj', U.side, line('inj', { p: c.name }), 'U');
        const b = uSide.bench.filter(p => !p.user)[0]; if (b && subs[U.side] < 5) { const idx = uSide.xi.indexOf(c); uSide.bench = uSide.bench.filter(x => x !== b); b.slotPos = c.slotPos; uSide.xi[idx] = b; subs[U.side]++; }
      }
    }

    /** A match the user played on the pitch: its events become the result, through the same bookkeeping. */
    function scripted(P) {
      const byId = id => { for (const s of sides) { const q = s.xi.concat(s.bench).find(x => x.id === id); if (q) return q; } return null; };
      const nm = id => { const q = byId(id); return q ? q.name : 'a defender'; };
      let htDone = false;
      const evs = P.events.filter(e => e.t !== 'ht').slice().sort((x, y) => x.m - y.m);
      evs.forEach(e => {
        if (!htDone && e.m > 45) { htDone = true; ev(45, 'ht', -1, `Half-time: ${H.short} ${st.goals[0]}-${st.goals[1]} ${A.short}`); }
        const m = e.m, i = e.side, p = e.pid ? byId(e.pid) : null;
        if (['goal', 'save', 'miss', 'block'].includes(e.t)) {
          st.shots[i]++; st.xg[i] += e.xg || 0.08;
          if (p && p.user) { U.shots++; U.xg += e.xg || 0.08; }
          if (e.t === 'goal') {
            st.goals[i]++; st.sot[i]++;
            mom[i] = clamp(mom[i] + 0.55, -1, 1.2); mom[1 - i] = Math.max(0, mom[1 - i] - 0.3);
            const ast = e.ast ? byId(e.ast) : null;
            if (p) { ps(p.id).g++; if (p.user) { U.goals++; U.sot++; } }
            if (ast) { ps(ast.id).a++; if (ast.user) { U.assists++; U.keyPasses++; } }
            const how = e.kind === 'pen' ? 'from the penalty spot' : e.kind === 'fk' ? 'with a stunning free kick' : e.kind === 'head' ? 'with a thumping header' : e.kk === 'chip' ? 'with a cheeky chip over the keeper' : e.kk === 'volley' ? 'with a sweet volley' : e.kk === 'finesse' ? 'curling it into the corner' : e.kk === 'slideshot' ? 'sliding in at the far post' : Fresh.line('c-how', LINES.how);
            const txt = e.own ? `GOAL! An own goal by ${e.own} gifts ${sides[i].short} the goal.` : Core.fill(Fresh.line('c-goal', LINES.goal), { p: p ? p.name : sides[i].short, t: sides[i].short, how, how2: Fresh.line('c-how2', LINES.how2) }) + (ast ? ` Assist: ${ast.name}.` : '');
            ev(m, 'goal', i, txt, p ? p.id : null); events[events.length - 1].ast = ast ? ast.id : null;
          } else if (e.t === 'save') {
            st.sot[i]++; st.saves[1 - i]++; const gk = (e.gk && byId(e.gk)) || keeper(sides[1 - i]); ps(gk.id).sv++;
            if (gk.user) U.saves++; if (p && p.user) U.sot++;
            ev(m, 'save', i, line('save', { k: gk.name, p: p ? p.name : sides[i].short }), e.pid);
            mom[i] = Math.min(1.2, mom[i] + 0.12);
          } else if (e.t === 'block') ev(m, 'block', i, line('block', { p: p ? p.name : sides[i].short }), e.pid);
          else { if (p && p.user && (e.xg || 0) > 0.3) U.bigMiss++; ev(m, 'miss', i, e.post ? `Off the woodwork! ${p ? p.name : ''} hits the post.` : (e.xg || 0) > 0.3 ? line('bigmiss', { p: p ? p.name : '' }) : line('miss', { p: p ? p.name : '' }), e.pid); }
          timeline.push([m, st.xg[0], st.xg[1]]);
        } else if (e.t === 'foul') st.fouls[i]++;
        else if (e.t === 'yellow' && p) { st.yel[i]++; ps(p.id).y++; if (p.user) U.yellow++; ev(m, 'yellow', i, line('yellow', { p: p.name }), p.id); }
        else if (e.t === 'red' && p) { if (e.why === 'second') { ps(p.id).y++; } sendOff(p, i, m, e.why); }
        else if (e.t === 'corner') st.corners[i]++;
        else if (e.t === 'offside') { st.off[i]++; if (p) ev(m, 'offside', i, line('offside', { p: p.name }), p.id); if (p && p.user) U.offsides = (U.offsides || 0) + 1; }
        else if (e.t === 'pen' && p) ev(m, 'pen', i, line('pen', { t: sides[i].short, p: p.name }), p.id);
        else if (e.t === 'var') ev(m, 'var', i, e.text || 'VAR rules out the goal.', e.pid);
        else if (e.t === 'inj' && p) { ev(m, 'inj', i, line('inj', { p: p.name }), p.id); if (p.user) { U.injured = true; U.off = Math.min(U.off, m); } else if (S.players[p.id]) injure(S.players[p.id], ri(4, 30)); }
        else if (e.t === 'sub') {
          const s = sides[i], inP = byId(e.pid), outP = byId(e.out);
          if (!inP || !outP) return;
          const idx = s.xi.indexOf(outP); if (idx < 0) return;
          s.bench = s.bench.filter(x => x !== inP); inP.slotPos = outP.slotPos; inP.fam = fam(inP.pos, outP.slotPos);
          s.xi[idx] = inP; outP.off = true; outP.subbed = true; subs[i]++;
          if (inP.user) { U.subOn = true; U.on = m; U.inXI = true; }
          if (outP.user) U.off = Math.min(U.off, m);
          ps(inP.id).on = m;
          ev(m, 'sub', i, line('sub', { t: s.short, p: inP.name, q: outP.name }), inP.id);
        }
        if (m % 5 === 0) momLine.push([m, Math.round((mom[0] - mom[1]) * 100) / 100]);
      });
      if (!htDone) ev(45, 'ht', -1, `Half-time: ${H.short} ${st.goals[0]}-${st.goals[1]} ${A.short}`);
      st.poss = P.poss.slice(); st.passes = P.passes.slice(); st.passOk = P.passOk.slice();
      const pu = P.user || {};
      ['passes', 'passOk', 'dribbles', 'dribblesWon', 'tackles', 'interceptions', 'fouls', 'errors', 'beefClash', 'faceoffs', 'skills', 'fightMin', 'dives', 'divesWon', 'diveBooked', 'handballs'].forEach(k => { U[k] = pu[k] || 0; }); U.fightWith = (pu.fightWith || []).slice();
      U.keyPasses += pu.keyPasses || 0;
      U.mins = pu.mins || 0;
      if (pu.injured) U.injured = true;
      et = !!P.et;
      if (comp.knockout && st.goals[0] === st.goals[1] && !comp.firstLeg && (!comp.aggregate || comp.aggregate[0] + st.goals[0] === comp.aggregate[1] + st.goals[1])) {
        if (!et) { et = true; }
        pens = shootout(sides, ev, U);
      }
    }
    let et = false, pens = null;
    if (comp.played) scripted(comp.played);
    else {
      const st1 = ri(1, 3), st2 = ri(2, 6);
      for (let m = 1; m <= 45 + st1; m++) minute(Math.min(m, 45));
      ev(45, 'ht', -1, `Half-time: ${H.short} ${st.goals[0]}-${st.goals[1]} ${A.short}`);
      // half-time: a manager whose side is losing or being overrun changes something
      [0, 1].forEach(i => {
        const s = sides[i], o = sides[1 - i], behind = st.goals[i] < st.goals[1 - i], overrun = st.xg[1 - i] - st.xg[i] > 0.8;
        if (!(behind || overrun) || !chance(0.65)) return;
        const t = Object.assign({}, s.tac || {});
        let how;
        if (t.press !== 'High' && (behind || chance(0.5))) { t.press = 'High'; how = 'press higher'; }
        else if (t.line === 'High' && o.tac && o.tac.tempo === 'Fast') { t.line = 'Mid'; how = 'drop the line to stop the runs in behind'; }
        else { t.tempo = 'Fast'; how = 'play quicker and more direct'; }
        s.tac = t; MU[i] = matchup(s, o); MU[1 - i] = matchup(o, s);
        ev(46, 'tactic', i, `Half-time change from ${s.mgr}: ${s.short} ${how}.`);
      });
      for (let m = 46; m <= 90 + st2; m++) minute(Math.min(m, 90));
      if (comp.knockout && st.goals[0] === st.goals[1] && !comp.firstLeg && (!comp.aggregate || comp.aggregate[0] + st.goals[0] === comp.aggregate[1] + st.goals[1])) {
        et = true; ev(90, 'ft', -1, 'Extra time.');
        for (let m = 91; m <= 120; m++) minute(m);
        const agg = comp.aggregate ? [comp.aggregate[0] + st.goals[0], comp.aggregate[1] + st.goals[1]] : st.goals;
        if (agg[0] === agg[1]) {
          pens = shootout(sides, ev, U);
        }
      }
    }
    ev(et ? 120 : 90, 'ft', -1, `Full-time: ${H.short} ${st.goals[0]}-${st.goals[1]} ${A.short}` + (pens ? ` (${pens[0]}-${pens[1]} on penalties)` : ''));
    const totalMin = et ? 120 : 90;

    // ratings
    const ratings = [];
    sides.forEach((s, i) => {
      const won = st.goals[i] > st.goals[1 - i], lost = st.goals[i] < st.goals[1 - i];
      const conc = st.goals[1 - i];
      const all = s.xi.concat(s.bench.filter(p => pstat.has(p.id) && pstat.get(p.id).on > 0));
      const avg = s.xi.reduce((a, p) => a + p.ca, 0) / 11;
      s.xi.forEach(p => { if (!pstat.has(p.id)) ps(p.id); });
      new Set(all).forEach(p => {
        const x = pstat.get(p.id); if (!x) return;
        if (p.user) return;
        let rt = 6.35 + (won ? 0.35 : lost ? -0.3 : 0) + x.g * 0.95 + x.a * 0.5 + x.sv * 0.12 + gauss(0, 0.38) + (p.ca - avg) * 0.025;
        if (['GK','CB','RB','LB','RWB','LWB'].includes(p.slotPos)) rt += conc === 0 ? 0.45 : -conc * 0.18;
        if (x.y) rt -= 0.25; if (x.rd) rt -= 1.2;
        x.rating = clamp(Math.round(rt * 10) / 10, 3.5, 10);
        ratings.push({ id: p.id, name: p.name, side: i, rating: x.rating });
      });
    });
    // the user's rating
    if (U.mins > 0 || U.inXI) {
      const won = U.side >= 0 && st.goals[U.side] > st.goals[1 - U.side], lost = U.side >= 0 && st.goals[U.side] < st.goals[1 - U.side];
      const g = uCard ? Data.POS_GROUP[uCard.slotPos] : 'MID';
      let rt = 6.1 + (won ? 0.3 : lost ? -0.25 : 0) + U.goals * 1.05 + U.assists * 0.6 + U.keyPasses * 0.14 + U.dribblesWon * 0.07 - (U.dribbles - U.dribblesWon) * 0.03
        + U.tackles * 0.08 + U.interceptions * 0.07 + U.saves * 0.16 - U.errors * 0.65 - U.yellow * 0.25 - U.red * 1.3 - U.bigMiss * 0.2
        + (U.passes ? (U.passOk / U.passes - 0.8) * 2 : 0) + gauss(0, 0.2);
      const conc = st.goals[1 - U.side];
      if (g === 'DEF' || g === 'GK') rt += conc === 0 && U.mins >= 60 ? 0.5 : -conc * 0.2;
      // class: a world-class player shapes the game even when the numbers are quiet, and rarely has a shocker
      const above = Math.max(0, Player.overall() - T.classFrom);
      if (above > 0) {
        rt += above * T.classLift * (g === 'GK' ? 2.2 : g === 'DEF' ? 1.6 : 1); // defenders' class shows less in the numbers
        const par = 7.1;
        if (rt < par) rt = par - (par - rt) * (1 - Math.min(0.75, above * T.classSteady));
      }
      if (U.mins < 30) rt = 6.2 + (rt - 6.2) * 0.8;
      U.rating = clamp(Math.round(rt * 10) / 10, 3.5, 10);
      ratings.push({ id: 'U', name: S.user.fn + ' ' + S.user.ln, side: U.side, rating: U.rating });
      U.mins = Math.max(0, Math.min(U.off, totalMin) - Math.max(0, U.on));
    }
    ratings.sort((a, b) => b.rating - a.rating);
    const motm = ratings[0];
    if (motm && motm.id === 'U') U.motm = true;

    const res = {
      day: S.day, comp: comp.name, compId: comp.id, kind: comp.kind, home: { id: H.id, name: H.name, short: H.short, col: H.col, kind: H.kind }, away: { id: A.id, name: A.name, short: A.short, col: A.col, kind: A.kind },
      hs: st.goals[0], as: st.goals[1], et, pens, events, timeline, mom: momLine,
      cond: { w: W.label, k: W.k, temp: W.temp, crowd: CR.n, atmos: CR.atmos, atmosLabel: CR.label, derby: !!comp.derby }, tac: [H.tac, A.tac], style: [H.style, A.style],
      stats: { poss: [Math.round(st.poss[0] / (st.poss[0] + st.poss[1]) * 100), 0], shots: st.shots, sot: st.sot, xg: st.xg.map(x => Math.round(x * 100) / 100), corners: st.corners, fouls: st.fouls, yel: st.yel, red: st.red, off: st.off, saves: st.saves, passes: st.passes, passAcc: st.passes.map((p, i) => p ? Math.round(st.passOk[i] / p * 100) : 0) },
      lineups: sides.map((s, i) => ({ form: s.form, mgr: s.mgr, xi: s.xi.map(p => ({ id: p.id, name: p.name, pos: p.slotPos, user: !!p.user, rating: p.user ? U.rating : (pstat.get(p.id) || {}).rating, g: (pstat.get(p.id) || {}).g || 0, a: (pstat.get(p.id) || {}).a || 0, subOn: (pstat.get(p.id) || {}).on || 0 })), bench: s.bench.map(p => ({ id: p.id, name: p.name, pos: p.pos, user: !!p.user })) })),
      user: U.side >= 0 ? Object.assign({}, U, { inSquad: true }) : null, motm: motm ? motm.name : '', motmId: motm ? motm.id : null,
      ratings: ratings.filter(x => x.id !== 'U').slice(0, 40),
    };
    res.stats.poss[1] = 100 - res.stats.poss[0];
    // record NPC stats
    sides.forEach((s, i) => {
      const conc = st.goals[1 - i];
      pstat.forEach((x, id) => {
        const p = S.players[id]; if (!p) return;
        const inSide = s.xi.some(q => q.id === id) || s.bench.some(q => q.id === id && x.on > 0);
        if (!inSide) return;
        if (comp.kind === 'friendly') return;
        p.s.a++; p.t.a++; p.s.g += x.g; p.t.g += x.g; p.s.as += x.a; p.t.as += x.a; p.s.r += x.rating || 6.5;
        if (x.g && Comp.CONT[comp.id]) { p.cg = p.cg || {}; p.cg[comp.id] = (p.cg[comp.id] || 0) + x.g; }
        if (comp.kind === 'intl') { p.caps++; p.ig += x.g; }
        if (conc === 0 && (p.pos === 'GK')) p.s.cs++;
        p.form = p.form * 0.8 + (x.rating || 6.5) * 0.2;
      });
    });
    return res;
  }

  function shootout(sides, ev, U) {
    const score = [0, 0];
    const takers = sides.map(s => s.xi.filter(p => !p.off).sort((a, b) => b.ca - a.ca));
    for (let k = 0; k < 20; k++) {
      const i = k % 2, round = Math.floor(k / 2);
      const s = sides[i], t = takers[i][round % takers[i].length];
      const gk = sides[1 - i].xi.find(p => p.slotPos === 'GK' && !p.off) || sides[1 - i].xi[0];
      let p = 0.76 + (t.ca - 70) / 300 - (gk.ca - 70) / 400;
      if (t.user) p = 0.68 + (S.user.attrs.penalties - 60) / 200 + (S.user.attrs.composure - 60) / 300;
      const scored = chance(clamp(p, 0.5, 0.95));
      if (scored) score[i]++;
      if (t.user) U.shootout = scored ? 'scored' : 'missed';
      ev(120, scored ? 'pen-in' : 'pen-miss', i, `${t.name} ${scored ? 'scores' : 'misses'} in the shoot-out.`, t.id);
      if (round >= 4 && i === 1 && score[0] !== score[1]) break;
      if (round < 5 && i === 1) {
        const left = 4 - round;
        if (score[0] > score[1] + left || score[1] > score[0] + left) break;
      }
    }
    if (score[0] === score[1]) score[chance(0.5) ? 0 : 1]++;
    return score;
  }

  /** Quick result for a match the user is not in. Updates NPC stats. */
  function quick(hId, aId, comp) {
    const h = S.clubs[hId], a = S.clubs[aId];
    return quickSides(h, a, comp, id => S.clubs[id].squad);
  }
  function quickSides(h, a, comp, squadOf, nationMode) {
    const sh = h.str, sa = a.str;
    const k = 0.09 * T.upsetFactor / 0.55;
    const adv = comp.neutral ? 0 : T.homeAdvantage;
    // tactics and crowd also shape quick results: a high line against a fast counter leaks, two low blocks bore
    const tH = h.mgr && h.mgr.tac, tA = a.mgr && a.mgr.tac, e = T.tacticEffect * 0.5;
    const muH = tH && tA ? matchup({ tac: tH }, { tac: tA }) : null, muA = tH && tA ? matchup({ tac: tA }, { tac: tH }) : null;
    const crowdF = h.fans != null && !comp.neutral ? 1 + (h.fans - 50) / 400 * T.atmosphereWeight + (comp.derby ? 0.04 : 0) : 1;
    const tf = (x, y) => x ? (1 + (x.tempo - 1) * e) * (1 + (y.block - 1) * e) * (1 + x.counter * 12 * e) : 1;
    const lh = 1.38 * Math.exp((sh - sa) * k * 0.5) * (1 + adv * crowdF) * tf(muH, muA);
    const la = 1.12 * Math.exp((sa - sh) * k * 0.5) * (1 - adv * 0.5 * crowdF) * tf(muA, muH);
    let hs = poisson(lh), as = poisson(la);
    let pens = null;
    const scorers = [];
    const credit = (club, n, conc) => {
      const pool = nationMode ? NT.squadPool(club.code).slice(0, 18) : (squadOf(club.id)).map(id => id === 'U' ? null : S.players[id]).filter(p => p && !p.inj);
      if (!pool.length) return;
      const gk = pool.filter(p => p.pos === 'GK').sort((x, y) => y.ca - x.ca)[0];
      const xi = (gk ? [gk] : []).concat(pool.filter(p => p !== gk).sort((x, y) => y.ca - x.ca).slice(0, gk ? 13 : 14));
      for (let i = 0; i < n; i++) {
        const sc = wpick(xi, p => (SHOOT_W[p.pos] || 1) * Math.pow(p.ca / 70, 3));
        sc.s.g++; sc.t.g++; if (nationMode) sc.ig++;
        if (Comp.CONT[comp.id]) { sc.cg = sc.cg || {}; sc.cg[comp.id] = (sc.cg[comp.id] || 0) + 1; }
        scorers.push(sc.id);
        if (chance(0.74)) { const ap = wpick(xi.filter(p => p !== sc), p => (ASSIST_W[p.pos] || 1) * Math.pow(p.ca / 70, 2.5)); if (ap) { ap.s.as++; ap.t.as++; } }
      }
      if (comp.kind !== 'friendly') xi.slice(0, 12).forEach(p => { p.s.a++; p.t.a++; if (!conc && p.pos === 'GK') p.s.cs++; if (nationMode) p.caps++; const rt = 6.4 + gauss(0, 0.5) + (p.ca - 70) * 0.02; p.s.r += rt; p.form = p.form * 0.8 + rt * 0.2; if (chance(p.fragile ? 0.02 : 0.011)) injure(p, ri(3, 40)); });
    };
    credit(h, hs, as); credit(a, as, hs);
    if (comp.knockout && !comp.firstLeg) {
      const agg = comp.aggregate ? [comp.aggregate[0] + hs, comp.aggregate[1] + as] : [hs, as];
      if (agg[0] === agg[1]) { if (chance(0.3)) { if (chance(sh / (sh + sa))) hs++; else as++; } else { pens = chance(0.5 + (sh - sa) * 0.01) ? [ri(4, 5), ri(2, 4)] : [ri(2, 4), ri(4, 5)]; if (pens[0] === pens[1]) pens[0]++; } }
    }
    return { hs, as, pens, scorers };
  }

  return { WEATHER, weather, crowd, matchup, INSTR, play, quick, quickSides, selection, clubSide, nationSide, fam, styleFit };
})();
