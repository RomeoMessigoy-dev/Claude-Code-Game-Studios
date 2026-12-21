// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does living the week feel like a living football world that keeps producing stories?
// Date: 2026-12-21
// Competitions and the season calendar: leagues, domestic cups, super cups, continental cups,
// friendlies, youth league; fixtures, tables, knockouts, promotion and relegation.
'use strict';

const Comp = (() => {
  const { ri, pick, chance, shuffle, dayOf, nextWd, dateOf } = Core;
  const CONT = {
    CC: { name: 'UEFA Champions League', alloc: { ENG: 3, ESP: 3, GER: 3, ITA: 3, FRA: 2, POR: 1, NED: 1 }, wd: 2, prestige: 3 },
    EC: { name: 'UEFA Europa League', alloc: { ENG: 3, ESP: 3, GER: 2, ITA: 2, FRA: 2, POR: 2, NED: 2 }, wd: 4, prestige: 1.8 },
    CT: { name: 'UEFA Conference League', alloc: { ENG: 1, ESP: 1, GER: 1, ITA: 1, FRA: 2, POR: 1, NED: 1 }, wd: 4, prestige: 1.2 },
    SAC: { name: 'CONMEBOL Libertadores', alloc: { BRA: 4, ARG: 4 }, wd: 3, prestige: 1.8 },
    SUD: { name: 'CONMEBOL Sudamericana', alloc: { BRA: 4, ARG: 4 }, wd: 4, prestige: 1.1 },
  };

  let byDay = null; // index rebuilt on load; never saved
  function index() { byDay = new Map(); S.fixtures.forEach(f => { if (!byDay.has(f.day)) byDay.set(f.day, []); byDay.get(f.day).push(f); }); }
  function on(day) { if (!byDay) index(); return byDay.get(day) || []; }
  function add(f) { f.id = 'f' + (S.fid = (S.fid || 0) + 1).toString(36); S.fixtures.push(f); if (!byDay) index(); if (!byDay.has(f.day)) byDay.set(f.day, []); byDay.get(f.day).push(f); return f; }

  function roundRobin(ids, once) {
    const t = ids.slice(); if (t.length % 2) t.push(null);
    const n = t.length, rounds = [];
    for (let r = 0; r < n - 1; r++) {
      const pairs = [];
      for (let i = 0; i < n / 2; i++) { const a = t[i], b = t[n - 1 - i]; if (a && b) pairs.push(r % 2 ? [b, a] : [a, b]); }
      rounds.push(pairs);
      t.splice(1, 0, t.pop());
    }
    return once ? rounds : rounds.concat(rounds.map(rd => rd.map(([a, b]) => [b, a])));
  }

  /** Dates of the international windows for season y: [fri, mon] pairs. */
  function intlWindows(y) {
    return [[y, 9, 4], [y, 10, 9], [y, 11, 13], [y + 1, 3, 20]].map(([yy, m, d]) => { const f = nextWd(dayOf(yy, m, d), 5); return [f, f + 3]; });
  }
  function windowSaturdays(y) { return intlWindows(y).map(w => w[0] + 1); }

  /** Build every fixture of season y. */
  function newSeason(y) {
    S.season = y; S.fixtures = []; byDay = null; S.comps = {}; S.cal = [];
    const start = dayOf(y, 7, 1);
    Object.values(S.leagues).forEach(lg => {
      lg.table = {}; lg.clubs.forEach(c => { lg.table[c] = { id: c, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0, form: '' }; });
      S.comps[lg.id] = { id: lg.id, kind: lg.youth ? 'youth' : 'league', name: lg.name, country: lg.country, tier: lg.tier, youth: !!lg.youth, importance: 1 };
      const rounds = shuffle(roundRobin(lg.clubs, lg.clubs.length > 20));
      const sats = [];
      const skip = new Set(windowSaturdays(y));
      for (let d = nextWd(dayOf(y, 8, 13), 6); d < dayOf(y + 1, 5, 27); d += 7) if (!skip.has(d)) sats.push(d);
      const extra = [];
      for (let d = nextWd(dayOf(y, 12, 1), 3); sats.length + extra.length < rounds.length; d += 7) extra.push(d);
      const days = sats.concat(extra).sort((a, b) => a - b);
      // spread the rounds evenly over the available matchdays (small leagues get gaps, not a late start)
      const use = days.length > rounds.length ? rounds.map((_, i) => days[Math.floor(i * days.length / rounds.length)]) : days;
      rounds.forEach((rd, i) => rd.forEach(([h, a]) => add({ day: use[i], c: lg.id, h, a, rnd: i + 1 })));
    });
    Data.LEAGUE_ORDER.forEach(cc => { buildCup(cc, y); buildSuper(cc, y); if (Data.LEAGUES[cc].lcup) buildLeagueCup(cc, y); });
    buildContinental(y);
    buildClubFinals(y);
    NT.buildSeason(y);
    // calendar events
    const ev = (day, kind, title) => S.cal.push({ day, kind, title });
    ev(start, 'season', 'Pre-season begins');
    ev(start, 'window', 'Summer transfer window opens');
    ev(dayOf(y, 8, 31), 'window', 'Transfer deadline day');
    ev(dayOf(y + 1, 1, 1), 'window', 'Winter transfer window opens');
    ev(dayOf(y + 1, 1, 31), 'window', 'Winter deadline day');
    intlWindows(y).forEach(w => ev(w[0] - 3, 'intl', 'International break'));
    ev(nextWd(dayOf(y, 10, 26), 1), 'award', "Ballon d'Or ceremony (Kopa, Yashin and Gerd Müller trophies)");
    ev(nextWd(dayOf(y, 12, 14), 1), 'award', 'Golden Boy award');
    ev(nextWd(dayOf(y + 1, 1, 15), 1), 'award', "The Best FIFA Football Awards & FIFPRO World 11");
    ev(dayOf(y + 1, 5, 30), 'award', 'End-of-season awards night');
    ev(dayOf(y + 1, 6, 1), 'season', 'Summer break begins');
    ev(dayOf(y, 12, 24), 'life', 'Christmas Eve');
    S.cal.sort((a, b) => a.day - b.day);
  }

  function cupDates(y) {
    return [[y, 8, 26], [y, 9, 23], [y, 10, 28], [y, 12, 2], [y + 1, 1, 13], [y + 1, 2, 10], [y + 1, 3, 10], [y + 1, 4, 21]].map(([a, b, c]) => nextWd(dayOf(a, b, c), 3));
  }
  function buildCup(cc, y) {
    const L = Data.LEAGUES[cc];
    const entrants = Object.values(S.leagues).filter(l => l.country === cc && !l.youth).flatMap(l => l.clubs);
    const R = Math.ceil(Math.log2(entrants.length));
    const dates = cupDates(y);
    const final = nextWd(dayOf(y + 1, 5, 22), 6);
    const rdays = dates.slice(Math.max(0, dates.length - (R - 1))).concat([final]);
    const id = 'CUP' + cc;
    const seeded = entrants.slice().sort((a, b) => (S.clubs[a].tier - S.clubs[b].tier) || (S.clubs[b].str - S.clubs[a].str));
    const byes = Math.pow(2, R) - entrants.length;
    S.comps[id] = { id, kind: 'cup', name: L.cup, country: cc, rdays, round: 0, alive: seeded.slice(0, byes), pending: [], R, importance: 1.1, knockout: true };
    drawRound(id, seeded.slice(byes));
  }
  /** Second domestic cup (EFL Cup, Taça da Liga, Leagues Cup): top divisions down to tier 4, midweek rounds, final in late February. */
  function buildLeagueCup(cc, y) {
    const L = Data.LEAGUES[cc];
    const entrants = Object.values(S.leagues).filter(l => l.country === cc && !l.youth && l.tier <= 4).flatMap(l => l.clubs);
    const R = Math.ceil(Math.log2(entrants.length));
    const dates = [[y, 8, 12], [y, 9, 2], [y, 10, 7], [y, 11, 4], [y, 12, 16], [y + 1, 1, 27]].map(([a, b, c]) => nextWd(dayOf(a, b, c), 2));
    const rdays = dates.slice(Math.max(0, dates.length - (R - 1))).concat([nextWd(dayOf(y + 1, 2, 22), 0)]);
    const id = 'LC' + cc;
    const seeded = entrants.slice().sort((a, b) => (S.clubs[a].tier - S.clubs[b].tier) || (S.clubs[b].str - S.clubs[a].str));
    const byes = Math.pow(2, R) - entrants.length;
    S.comps[id] = { id, kind: 'cup', lcup: 1, name: L.lcup, country: cc, rdays, round: 0, alive: seeded.slice(0, byes), pending: [], R, importance: 1, knockout: true };
    drawRound(id, seeded.slice(byes));
  }
  /** One-off finals between continental winners: UEFA Super Cup (Aug), Intercontinental Cup (Dec), Recopa Sudamericana (Feb). */
  function buildClubFinals(y) {
    const w = S.contWinners || {};
    const best = (cc, not) => S.leagues[cc + '1'].clubs.filter(x => x !== not).sort((a, b) => S.clubs[b].str - S.clubs[a].str)[0];
    const pairs = [
      ['USC', 'UEFA Super Cup', w.CC || best('ESP'), w.EC || best('ENG', w.CC), dayOf(y, 8, 13), 1.2],
      ['ICC', 'FIFA Intercontinental Cup', w.CC || best('ESP'), w.SAC || best('BRA'), nextWd(dayOf(y, 12, 16), 3), 1.4],
      ['REC', 'CONMEBOL Recopa', w.SAC || best('BRA'), w.SUD || best('ARG', w.SAC), nextWd(dayOf(y + 1, 2, 18), 3), 1.1],
    ];
    pairs.forEach(([id, name, h, a, day, imp]) => {
      if (!h || !a || h === a || !S.clubs[h] || !S.clubs[a]) return;
      S.comps[id] = { id, kind: 'super', intlClub: 1, name, importance: imp, knockout: true };
      add({ day, c: id, h, a, ko: 1, neutral: 1, stage: 'Final' });
    });
  }
  function roundName(n) { return n === 2 ? 'Final' : n === 4 ? 'Semi-final' : n === 8 ? 'Quarter-final' : n === 16 ? 'Round of 16' : 'Round of ' + n; }
  function drawRound(id, teams) {
    const c = S.comps[id];
    const day = c.rdays[c.round];
    const pool = shuffle(teams.slice());
    const n = pool.length + 0;
    c.stageName = roundName(n + c.alive.length);
    for (let i = 0; i + 1 < pool.length; i += 2) {
      let [h, a] = [pool[i], pool[i + 1]];
      if (S.clubs[h].tier < S.clubs[a].tier) [h, a] = [a, h]; // lower tier at home
      const isFinal = c.round === c.R - 1;
      add({ day, c: id, h, a, rnd: c.round + 1, ko: 1, neutral: isFinal ? 1 : 0, stage: c.stageName });
    }
  }
  /** After a cup round is played, the winners plus byes go into the next draw. */
  function advanceCup(id) {
    const c = S.comps[id];
    const fx = S.fixtures.filter(f => f.c === id && f.rnd === c.round + 1);
    if (fx.some(f => !f.p)) return;
    const winners = fx.map(winnerOf);
    const next = c.alive.concat(winners);
    c.alive = [];
    c.round++;
    if (next.length === 1 || c.round >= c.R) { c.winner = next[0]; trophy(id, next[0]); return; }
    // lower-tier clubs still alive deep in the cup are a story
    if (c.round >= c.R - 3) next.filter(t => S.clubs[t].tier >= 3).forEach(t => Media.news({ type: 'world', cred: 'confirmed', outlet: 'ledger', head: `Cup fairytale: ${S.clubs[t].name} reach the ${roundName(next.length).toLowerCase()}`, body: `${S.clubs[t].name}, from the ${S.leagues[S.clubs[t].lg].name}, are still standing in the ${c.name}.`, tags: ['club:' + t] }));
    drawRound(id, next);
  }
  function winnerOf(f) {
    if (f.pens) return f.pens[0] > f.pens[1] ? f.h : f.a;
    if (f.agg) return f.agg[0] > f.agg[1] ? f.h : f.agg[0] < f.agg[1] ? f.a : (f.hs > f.as ? f.h : f.a);
    return f.hs > f.as ? f.h : f.a;
  }

  function buildSuper(cc, y) {
    const lg = S.leagues[cc + '1'];
    const champ = lg.hist.length ? lg.hist[lg.hist.length - 1].champ : lg.clubs.slice().sort((a, b) => S.clubs[b].str - S.clubs[a].str)[0];
    const cupW = S.lastCupWinners && S.lastCupWinners[cc];
    let other = cupW && cupW !== champ ? cupW : lg.clubs.slice().sort((a, b) => S.clubs[b].str - S.clubs[a].str).find(x => x !== champ);
    const id = 'SUP' + cc;
    if (!Data.LEAGUES[cc].sup) return;
    S.comps[id] = { id, kind: 'super', name: Data.LEAGUES[cc].sup, country: cc, importance: 1.1, knockout: true };
    add({ day: nextWd(dayOf(y, 8, 6), 6), c: id, h: champ, a: other, ko: 1, neutral: 1, stage: 'Final' });
  }

  /** Continental cups: qualification from last season's tables (or strength in year one). */
  function buildContinental(y) {
    const used = new Set();
    Object.entries(CONT).forEach(([cid, def]) => {
      const teams = [];
      Object.entries(def.alloc).forEach(([cc, n]) => {
        const lg = S.leagues[cc + '1'];
        const order = lg.lastOrder || lg.clubs.slice().sort((a, b) => S.clubs[b].str - S.clubs[a].str);
        order.filter(t => !used.has(t)).slice(0, n).forEach(t => { used.add(t); teams.push(t); });
      });
      const g = Math.max(1, Math.floor(teams.length / 4));
      const pots = shuffle(teams.slice()).sort((a, b) => S.clubs[b].str - S.clubs[a].str);
      const groups = Array.from({ length: g }, () => []);
      pots.forEach((t, i) => groups[Math.floor(i / g) % 4 === 0 ? i % g : i % g].push(t));
      const wd = def.wd;
      const gdays = [[y, 9, 14], [y, 9, 28], [y, 10, 19], [y, 11, 2], [y, 11, 23], [y, 12, 7]].map(([a, b, c]) => nextWd(dayOf(a, b, c), wd));
      const comp = { id: cid, kind: 'cont', name: def.name, groups: groups.map((ts, i) => ({ name: String.fromCharCode(65 + i), teams: ts, table: Object.fromEntries(ts.map(t => [t, { id: t, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0, form: '' }])) })), stage: 'group', importance: def.prestige >= 3 ? 1.5 : 1.25, prestige: def.prestige,
        kodays: { 8: [nextWd(dayOf(y + 1, 3, 8), wd), nextWd(dayOf(y + 1, 3, 15), wd)], 4: [nextWd(dayOf(y + 1, 4, 12), wd), nextWd(dayOf(y + 1, 4, 26), wd)], 2: [nextWd(dayOf(y + 1, 5, 27), 6)] } };
      if (cid === 'CT' || cid === 'SAC' || cid === 'SUD') comp.kodays = { 4: [nextWd(dayOf(y + 1, 4, 12), wd), nextWd(dayOf(y + 1, 4, 26), wd)], 2: [nextWd(dayOf(y + 1, 5, 27), cid === 'SAC' ? 0 : 6) + (cid === 'SAC' ? 0 : 0)] };
      if (cid === 'CT') comp.kodays[2] = [nextWd(dayOf(y + 1, 5, 25), 3)];
      S.comps[cid] = comp;
      comp.groups.forEach((gr, gi) => {
        const rr = roundRobin(gr.teams);
        rr.forEach((rd, ri2) => rd.forEach(([h, a]) => add({ day: gdays[ri2], c: cid, h, a, grp: gi, stage: 'Group ' + gr.name, rnd: ri2 + 1 })));
      });
    });
  }
  function advanceContinental(cid) {
    const c = S.comps[cid];
    if (c.stage === 'group') {
      const gfx = S.fixtures.filter(f => f.c === cid && f.grp !== undefined);
      if (gfx.some(f => !f.p)) return;
      const q = [];
      c.groups.forEach(g => { const order = Object.values(g.table).sort(cmpRows); q.push(order[0].id, order[1].id); });
      // pair winners with runners-up of other groups
      const w = q.filter((_, i) => i % 2 === 0), ru = q.filter((_, i) => i % 2 === 1);
      const pairs = w.map((t, i) => [ru[(i + 1) % ru.length], t]);
      startKO(cid, pairs.length * 2, pairs);
      return;
    }
    const n = c.stage;
    const fx = S.fixtures.filter(f => f.c === cid && f.kos === n);
    if (fx.some(f => !f.p)) return;
    const winners = fx.filter(f => f.leg !== 1).map(winnerOf);
    if (n === 2) { c.winner = winners[0]; trophy(cid, winners[0]); c.stage = 'done'; return; }
    const pairs = []; const sh = shuffle(winners.slice());
    for (let i = 0; i < sh.length; i += 2) pairs.push([sh[i], sh[i + 1]]);
    startKO(cid, n / 2, pairs);
  }
  function startKO(cid, n, pairs) {
    const c = S.comps[cid];
    c.stage = n;
    const days = c.kodays[n] || c.kodays[2];
    pairs.forEach(([h, a]) => {
      if (n === 2) add({ day: days[0], c: cid, h, a, ko: 1, neutral: 1, kos: n, stage: 'Final' });
      else { const f1 = add({ day: days[0], c: cid, h, a, kos: n, leg: 1, stage: roundName(n) + ', 1st leg' }); add({ day: days[1], c: cid, h: a, a: h, ko: 1, kos: n, leg: 2, first: f1.id, stage: roundName(n) + ', 2nd leg' }); }
    });
  }

  function cmpRows(a, b) { return b.pts - a.pts || (b.gf - b.ga) - (a.gf - a.ga) || b.gf - a.gf; }
  function sortedTable(lgId) { const lg = S.leagues[lgId]; return Object.values(lg.table).sort(cmpRows); }
  function applyRow(t, id, gf, ga) {
    const r = t[id]; if (!r) return;
    r.p++; r.gf += gf; r.ga += ga;
    const res = gf > ga ? 'W' : gf < ga ? 'L' : 'D';
    if (res === 'W') { r.w++; r.pts += 3; } else if (res === 'D') { r.d++; r.pts++; } else r.l++;
    r.form = (r.form + res).slice(-5);
  }

  /** Comp info for the match engine and the UI. */
  function compInfo(f) {
    const c = S.comps[f.c] || { name: f.c, kind: 'friendly' };
    const info = { id: f.c, name: c.name + (f.stage ? ' \u00b7 ' + f.stage : ''), kind: c.kind, importance: c.importance || 1, knockout: !!f.ko, neutral: !!f.neutral, youth: c.kind === 'youth', round: f.rnd || 0, firstLeg: f.leg === 1 };
    if (f.leg === 2) { const f1 = S.fixtures.find(x => x.id === f.first); if (f1 && f1.p) info.aggregate = [f1.as, f1.hs]; }
    if (f.c === S.user.club && false) info.derby = true;
    const hc = S.clubs[f.h], ac = S.clubs[f.a];
    if (hc && ac && (hc.rivals.includes(f.a) || ac.rivals.includes(f.h))) { info.derby = true; info.importance += 0.3; }
    if (f.stage === 'Final') info.importance += 0.5;
    return info;
  }

  /** Is this fixture the user's to play? */
  function isUserFixture(f) {
    const u = S.user;
    if (!u || !u.club) return false;
    const c = S.comps[f.c];
    if (!c) return f.h === u.club || f.a === u.club;
    if (c.kind === 'intl') return u.callup && u.callup.nat && (f.h === u.callup.nat || f.a === u.callup.nat) && u.callup.until >= f.day;
    if (c.kind === 'youth') return u.youth && (f.h === u.club || f.a === u.club);
    return !u.youth && (f.h === u.club || f.a === u.club);
  }

  /** Record a finished fixture's result everywhere it matters. */
  function record(f, hs, as, pens) {
    f.hs = hs; f.as = as; f.p = 1; if (pens) f.pens = pens;
    const c = S.comps[f.c];
    if (f.leg === 2) { const f1 = S.fixtures.find(x => x.id === f.first); if (f1) f.agg = [f1.as + hs, f1.hs + as]; }
    if (!c) return;
    if (c.kind === 'league' || c.kind === 'youth') { const t = S.leagues[f.c].table; applyRow(t, f.h, hs, as); applyRow(t, f.a, as, hs); }
    if (c.kind === 'cont' && f.grp !== undefined) { const t = c.groups[f.grp].table; applyRow(t, f.h, hs, as); applyRow(t, f.a, as, hs); }
    if (c.kind === 'intl') NT.recordResult(f, hs, as, pens);
    const hc = S.clubs[f.h], ac = S.clubs[f.a];
    if (hc && ac && c.kind !== 'youth' && c.kind !== 'friendly') {
      hc.morale = Core.clamp(hc.morale + (hs > as ? 3 : hs < as ? -3 : 0), 30, 90);
      ac.morale = Core.clamp(ac.morale + (as > hs ? 3 : as < hs ? -3 : 0), 30, 90);
      hc.fans = Core.clamp(hc.fans + (hs > as ? 2 : hs < as ? -2 : 0), 5, 100);
      ac.fans = Core.clamp(ac.fans + (as > hs ? 2 : as < hs ? -2 : 0), 5, 100);
    }
  }
  /** Play every non-user fixture on a day, then advance knockouts. */
  function processDay(day) {
    const list = on(day);
    const touched = new Set();
    list.forEach(f => {
      if (f.p) { touched.add(f.c); return; }
      if (isUserFixture(f)) return; // Time plays it with the full engine
      const c = S.comps[f.c];
      let res;
      if (c && c.kind === 'intl') res = NT.quickMatch(f);
      else if (c && c.kind === 'youth') res = Match.quickSides({ id: f.h, str: ystr(f.h) }, { id: f.a, str: ystr(f.a) }, compInfo(f), id => S.clubs[id].youth);
      else res = Match.quick(f.h, f.a, compInfo(f));
      record(f, res.hs, res.as, res.pens);
      touched.add(f.c);
    });
    touched.forEach(cid => afterRound(cid));
  }
  function afterRound(cid) {
    const c = S.comps[cid]; if (!c) return;
    if (c.kind === 'cup') advanceCup(cid);
    else if (c.kind === 'cont') advanceContinental(cid);
    else if (c.kind === 'super') { const f = S.fixtures.find(x => x.c === cid); if (f && f.p && !c.winner) { c.winner = winnerOf(f); trophy(cid, c.winner); } }
    else if (c.kind === 'intl') NT.afterRound(cid);
  }
  function ystr(id) { const c = S.clubs[id]; const ps = c.youth.map(x => x === 'U' ? { ca: Player.overall() } : S.players[x]).filter(Boolean).sort((a, b) => b.ca - a.ca).slice(0, 11); return ps.reduce((s, p) => s + p.ca, 0) / Math.max(1, ps.length); }

  /** A club won a trophy: cabinet, news, user's medals. */
  function trophy(cid, clubId) {
    const c = S.comps[cid], cl = S.clubs[clubId];
    if (!cl) return;
    if (c.kind === 'cup') { cl.titles.cup++; if (!c.lcup) { S.lastCupWinners = S.lastCupWinners || {}; S.lastCupWinners[c.country] = clubId; } }
    if (c.kind === 'cont') { cl.titles.cont++; S.contWinners = S.contWinners || {}; S.contWinners[cid] = clubId; }
    Media.news({ type: 'match', cred: 'confirmed', outlet: 'wire', head: `${cl.name} win the ${c.name}`, body: `${cl.name} lift the ${c.name} for the ${Core.ordinal((c.kind === 'cont' ? cl.titles.cont : c.kind === 'cup' ? cl.titles.cup : 1))} time${c.kind === 'super' ? ' this decade' : ''}. Manager ${cl.mgr.name} called it "a night for the supporters".`, tags: ['club:' + clubId] });
    if (cl.mgr) { Living.ensure(cl.mgr, cl); cl.mgr.rec.tro++; }
    Legacy.clubTrophy(c, clubId);
    Awards.clubTrophy(c, clubId);
  }

  /** End of season: champions, promotion/relegation, histories. */
  function endSeason() {
    Object.values(S.leagues).forEach(lg => {
      const t = sortedTable(lg.id);
      if (!t.length) return;
      lg.lastOrder = t.map(r => r.id);
      const champ = t[0].id;
      if (!lg.youth) S.clubs[champ].titles.league++;
      const top = topScorer(lg);
      lg.hist.push({ season: S.season, champ, champName: S.clubs[champ].name, pts: t[0].pts, runner: S.clubs[t[1].id].name, scorer: top ? top.name + ' (' + top.g + ')' : '' });
      if (lg.hist.length > 30) lg.hist.shift();
      if (!lg.youth) {
        Media.news({ type: 'match', cred: 'confirmed', outlet: 'wire', head: `${S.clubs[champ].name} are ${lg.name} champions`, body: `${S.clubs[champ].name} finish on ${t[0].pts} points, ahead of ${S.clubs[t[1].id].name}.`, tags: ['club:' + champ] });
        { const m = Living.ensure(S.clubs[champ].mgr, S.clubs[champ]); m.rec.tro++; }
        Legacy.clubTrophy({ kind: 'league', name: lg.name, id: lg.id }, champ);
        Awards.clubTrophy({ kind: 'league', name: lg.name, id: lg.id }, champ);
      }
    });
    // promotion and relegation within countries that have tiers
    Object.values(S.leagues).filter(l => !l.youth && l.tier >= 2).forEach(lower => {
      const upper = S.leagues[lower.country + (lower.tier - 1)];
      if (!upper) return;
      const n = lower.tier >= 4 ? 2 : 3;
      const up = lower.lastOrder.slice(0, n), down = upper.lastOrder.slice(-n);
      up.forEach(id => { lower.clubs = lower.clubs.filter(x => x !== id); upper.clubs.push(id); const c = S.clubs[id]; c.lg = upper.id; c.tier = upper.tier; });
      down.forEach(id => { upper.clubs = upper.clubs.filter(x => x !== id); lower.clubs.push(id); const c = S.clubs[id]; c.lg = lower.id; c.tier = lower.tier; c.relegated = S.season; });
      Media.news({ type: 'world', cred: 'confirmed', outlet: 'wire', head: `Promoted to the ${upper.name}: ${up.map(i => S.clubs[i].name).join(', ')}`, body: `Relegated: ${down.map(i => S.clubs[i].name).join(', ')}.`, tags: [] });
      Core.emit('promotion', { up, down, upper, lower });
    });
  }
  function topScorer(lg) {
    let best = null;
    lg.clubs.forEach(cid => (lg.youth ? S.clubs[cid].youth : S.clubs[cid].squad).forEach(id => {
      const g = id === 'U' ? S.user.season.goals : (S.players[id] ? S.players[id].s.g : 0); // all competitions, as for everyone else
      if (!best || g > best.g) best = { id, g, name: id === 'U' ? S.user.fn + ' ' + S.user.ln : S.players[id].fn + ' ' + S.players[id].ln };
    }));
    return best;
  }

  /** Pre-season friendlies for the user's club. */
  function addFriendlies(y, clubId) {
    const c = S.clubs[clubId];
    const opps = shuffle(Object.values(S.clubs).filter(o => o.id !== clubId && Math.abs(o.level - c.level) < 12)).slice(0, 3);
    S.comps.FRI = { id: 'FRI', kind: 'friendly', name: 'Pre-season friendly', importance: 0.6 };
    [[y, 7, 15], [y, 7, 22], [y, 7, 29]].forEach(([a, b, d], i) => { if (opps[i]) add({ day: nextWd(dayOf(a, b, d), 6), c: 'FRI', h: i % 2 ? opps[i].id : clubId, a: i % 2 ? clubId : opps[i].id }); });
  }

  /** The user's next fixtures. */
  function userFixtures(from, n) { return S.fixtures.filter(f => f.day >= from && !f.p && isUserFixture(f)).sort((a, b) => a.day - b.day).slice(0, n || 99); }
  function clubFixtures(cid) { return S.fixtures.filter(f => f.h === cid || f.a === cid).sort((a, b) => a.day - b.day); }
  function sideName(id) { return S.clubs[id] ? S.clubs[id].name : S.nations[id] ? S.nations[id].name : id; }

  return { CONT, newSeason, processDay, record, afterRound, isUserFixture, compInfo, sortedTable, cmpRows, on, index, endSeason, addFriendlies, userFixtures, clubFixtures, sideName, winnerOf, intlWindows, add, roundRobin, roundName, trophy };
})();
