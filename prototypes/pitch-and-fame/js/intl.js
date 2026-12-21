// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does living the week feel like a living football world that keeps producing stories?
// Date: 2026-12-21
// International football: national pools, windows, qualifiers, friendlies, call-ups,
// the World Cup and continental championships, national-team managers and captaincy.
'use strict';

const NT = (() => {
  const { ri, pick, chance, shuffle, dayOf, nextWd, clamp, r } = Core;
  const GROUP_N = { GK: 3, DEF: 8, MID: 7, ATT: 5 };

  /** Players eligible for a nation (not the user), best first. */
  function squadPool(code) {
    const out = [];
    for (const id in S.players) { const p = S.players[id]; if (p.nat === code && !p.ret && p.age >= 17 && !p.yth) out.push(p); }
    return out.sort((a, b) => b.ca - a.ca).slice(0, 40);
  }
  function strength(code) {
    const pool = squadPool(code).filter(p => !p.inj);
    const by = { GK: [], DEF: [], MID: [], ATT: [] };
    pool.forEach(p => by[Data.POS_GROUP[p.pos]].push(p.ca));
    const take = (a, n) => { const s = a.slice(0, n); while (s.length < n) s.push(40); return s; };
    const all = take(by.GK, 1).concat(take(by.DEF, 4), take(by.MID, 3), take(by.ATT, 3));
    return all.reduce((a, b) => a + b, 0) / 11;
  }
  function eligible() { const u = S.user; if (u.intlLock) return [u.intlLock]; return [u.nat, u.nat2].filter(Boolean); }

  function tournamentYear(y) { return (y % 4 === 2) ? 'WC' : (y % 4 === 0) ? 'CONT' : null; }

  /** Windows and their fixtures for season y. */
  function buildSeason(y) {
    S.intl = S.intl || { qual: {}, hist: [] };
    const t = tournamentYear(y + 1);
    S.intl.qual = {};
    const id = 'INT' + y;
    const name = t === 'WC' ? 'World Cup qualifier' : t === 'CONT' ? 'Continental qualifier' : 'International friendly';
    S.comps[id] = { id, kind: 'intl', name, qualifier: !!t, importance: t ? 1.35 : 0.9 };
    Comp.intlWindows(y).forEach(w => w.forEach(day => {
      const conts = {};
      Object.values(S.nations).forEach(n => (conts[n.cont] = conts[n.cont] || []).push(n.code));
      const left = [];
      Object.values(conts).forEach(list => { const sh = shuffle(list.slice()); for (let i = 0; i + 1 < sh.length; i += 2) Comp.add({ day, c: id, h: sh[i], a: sh[i + 1] }); if (sh.length % 2) left.push(sh[sh.length - 1]); });
      for (let i = 0; i + 1 < left.length; i += 2) Comp.add({ day, c: id, h: left[i], a: left[i + 1] });
    }));
  }

  /** On 1 April: the summer tournament is drawn from qualifying points and strength. */
  function createTournament() {
    const y = S.season + 1, t = tournamentYear(y);
    if (!t) return;
    const byCont = {};
    Object.values(S.nations).forEach(n => (byCont[n.cont] = byCont[n.cont] || []).push(n));
    const rank = list => list.sort((a, b) => ((S.intl.qual[b.code] || 0) + b.str / 10 + r(0, 3)) - ((S.intl.qual[a.code] || 0) + a.str / 10 + r(0, 3)));
    const make = (cid, name, teams, prest) => {
      const g = Math.max(1, Math.round(teams.length / 4));
      const sorted = teams.slice().sort((a, b) => S.nations[b].str - S.nations[a].str);
      const groups = Array.from({ length: g }, () => []);
      sorted.forEach((c, i) => groups[i % g].push(c));
      const gd = [dayOf(y, 6, 10), dayOf(y, 6, 14), dayOf(y, 6, 18)];
      const comp = { id: cid, kind: 'intl', tourn: true, name, prestige: prest, importance: 2, stage: 'group', goals: {}, groups: groups.map((ts, i) => ({ name: String.fromCharCode(65 + i), teams: ts, table: Object.fromEntries(ts.map(c => [c, { id: c, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0, form: '' }])) })),
        kodays: { 16: dayOf(y, 6, 22), 8: dayOf(y, 6, 25), 4: dayOf(y, 6, 27), 2: dayOf(y, 6, 30) } };
      S.comps[cid] = comp;
      comp.groups.forEach((gr, gi) => {
        const rr = Comp.roundRobin(gr.teams).slice(0, gr.teams.length - 1 + (gr.teams.length % 2));
        rr.forEach((rd, k) => rd.forEach(([h, a]) => Comp.add({ day: gd[Math.min(k, 2)] + (k > 2 ? k - 2 : 0), c: cid, h, a, grp: gi, neutral: 1, stage: 'Group ' + gr.name })));
      });
      Media.news({ type: 'intl', cred: 'confirmed', outlet: 'wire', head: `${name} ${y}: the draw is made`, body: `${teams.length} nations will compete this June. Favourites: ${sorted.slice(0, 3).map(c => S.nations[c].name).join(', ')}.`, tags: [] });
      return comp;
    };
    if (t === 'WC') {
      const slots = { EU: 13, SA: 5, NA: 4, AF: 5, AS: 5 };
      const teams = [];
      Object.entries(slots).forEach(([c, n]) => rank(byCont[c]).slice(0, n).forEach(x => teams.push(x.code)));
      make('WC' + y, 'FIFA World Cup', teams, 4);
    } else {
      Object.entries(byCont).forEach(([c, list]) => {
        const n = c === 'EU' ? 16 : Math.min(8, list.length);
        make('CT' + c + y, Data.CONT_NAMES[c], rank(list).slice(0, n).map(x => x.code), 2.5);
      });
    }
  }
  function afterRound(cid) {
    const c = S.comps[cid];
    if (!c || !c.tourn) return;
    if (c.stage === 'group') {
      if (S.fixtures.some(f => f.c === cid && f.grp !== undefined && !f.p)) return;
      const q = [];
      c.groups.forEach(g => { const o = Object.values(g.table).sort(Comp.cmpRows); q.push(o[0].id); if (o[1]) q.push(o[1].id); });
      let n = 1; while (n < q.length) n *= 2;
      const teams = q.slice(0, n === q.length ? n : n / 2);
      ko(cid, teams.length, teams);
      return;
    }
    const n = c.stage;
    const fx = S.fixtures.filter(f => f.c === cid && f.kos === n);
    if (fx.some(f => !f.p)) return;
    const winners = fx.map(Comp.winnerOf);
    if (n === 2) {
      c.winner = winners[0]; c.stage = 'done';
      S.intl.hist.push({ season: S.season, name: c.name, winner: c.winner });
      const nat = S.nations[c.winner];
      Media.news({ type: 'intl', cred: 'confirmed', outlet: 'wire', head: `${nat.name} win the ${c.name}!`, body: `${nat.name} are champions. Coach ${nat.coach.name} has delivered.`, tags: [] });
      Awards.tournamentEnd(c);
      Legacy.natTrophy(c);
      // coaches of big nations that flopped lose their jobs
      c.groups.forEach(g => g.teams.forEach(code => { const nn = S.nations[code]; if (nn.str >= 82 && !S.fixtures.some(f => f.c === cid && f.kos && (f.h === code || f.a === code))) changeCoach(code, `after a group-stage exit at the ${c.name}`); }));
      return;
    }
    ko(cid, n / 2, winners);
  }
  function ko(cid, n, teams) {
    const c = S.comps[cid];
    c.stage = n;
    const day = c.kodays[n] || c.kodays[2];
    const sh = teams.slice();
    for (let i = 0; i < sh.length / 2; i++) { const h = sh[i], a = sh[sh.length - 1 - i]; Comp.add({ day, c: cid, h, a, ko: 1, kos: n, neutral: 1, stage: Comp.roundName(n) }); }
  }
  function changeCoach(code, why) {
    const n = S.nations[code], old = n.coach.name;
    const nm = World.personName(code);
    n.coach = { name: nm.fn + ' ' + nm.ln, age: ri(44, 66), style: pick(Data.STYLES), since: S.season, job: 70 };
    Media.news({ type: 'intl', cred: 'confirmed', outlet: 'wire', head: `${n.name} part ways with ${old}`, body: `${old} leaves ${why}. ${n.coach.name} takes charge, favouring a ${n.coach.style.toLowerCase()} approach.`, tags: [] });
    if (eligible().includes(code)) { S.user.ntTrust = S.user.ntTrust || {}; S.user.ntTrust[code] = 50; Inbox.add({ from: 'National team', subj: `New ${n.name} coach: ${n.coach.name}`, body: `${n.coach.name} has been appointed. Every place in the squad is up for grabs again.` }); }
  }

  function recordResult(f, hs, as, pens) {
    const c = S.comps[f.c], H = S.nations[f.h], A = S.nations[f.a];
    if (!H || !A) return;
    const exp = 1 / (1 + Math.pow(10, (A.str - H.str) / 12));
    const res = hs > as ? 1 : hs < as ? 0 : 0.5;
    const k = c.tourn ? 0.8 : c.qualifier ? 0.5 : 0.25;
    H.str = clamp(H.str + k * (res - exp), 50, 95); A.str = clamp(A.str - k * (res - exp), 50, 95);
    if (c.qualifier) { S.intl.qual[f.h] = (S.intl.qual[f.h] || 0) + (res === 1 ? 3 : res === 0.5 ? 1 : 0); S.intl.qual[f.a] = (S.intl.qual[f.a] || 0) + (res === 0 ? 3 : res === 0.5 ? 1 : 0); }
    if (c.tourn && f.grp !== undefined) { const t = c.groups[f.grp].table; [[f.h, hs, as], [f.a, as, hs]].forEach(([id, gf, ga]) => { const r2 = t[id]; r2.p++; r2.gf += gf; r2.ga += ga; if (gf > ga) { r2.w++; r2.pts += 3; } else if (gf === ga) { r2.d++; r2.pts++; } else r2.l++; }); }
  }
  function quickMatch(f) {
    const h = { id: f.h, code: f.h, str: strength(f.h) }, a = { id: f.a, code: f.a, str: strength(f.a) };
    const res = Match.quickSides(h, a, Comp.compInfo(f), null, true);
    const c = S.comps[f.c];
    if (c.tourn) res.scorers.forEach(id => { c.goals[id] = (c.goals[id] || 0) + 1; });
    return res;
  }

  /** User's chance of a call-up: ranked against the pool in their position group. */
  function rankUser(code) {
    const u = S.user, grp = Data.POS_GROUP[u.pos];
    const pool = squadPool(code).filter(p => Data.POS_GROUP[p.pos] === grp && !p.inj);
    u.ntTrust = u.ntTrust || {};
    const trust = u.ntTrust[code] === undefined ? 50 : u.ntTrust[code];
    const club = S.clubs[u.club];
    const score = Player.overall() + (Player.form() - 6.6) * 2.2 + Math.min(80, u.fame) * 0.03 + (club && club.tier === 1 ? 1 : -3) + (trust - 50) * 0.08 - (u.inj ? 99 : 0);
    const ahead = pool.filter(p => p.ca + (p.form - 6.6) * 2 > score).length;
    return { ahead, need: GROUP_N[grp], score, startAhead: pool.slice(0, grp === 'DEF' ? 4 : grp === 'GK' ? 1 : 3).filter(p => p.ca > score).length, slotsXI: grp === 'DEF' ? 4 : grp === 'GK' ? 1 : 3 };
  }

  /** Ten days before each window: does a national team call? */
  function checkCallups() {
    const u = S.user;
    if (!u || u.youth && Player.age() < 17) return;
    const soon = S.fixtures.filter(f => S.comps[f.c] && S.comps[f.c].kind === 'intl' && f.day - S.day === 10);
    if (!soon.length) return;
    const tour = soon.some(f => S.comps[f.c].tourn);
    eligible().forEach(code => {
      const fx = S.fixtures.filter(f => S.comps[f.c] && S.comps[f.c].kind === 'intl' && (f.h === code || f.a === code) && f.day >= S.day && f.day <= S.day + (tour ? 40 : 14));
      if (!fx.length || u.callup && u.callup.until >= S.day) return;
      const rk = rankUser(code);
      const n = S.nations[code];
      if (rk.ahead < rk.need) {
        if (!u.intlLock && u.nat2 && eligible().length === 2 && !u.flags.natChoiceAsked) {
          const other = eligible().find(c => c !== code);
          const rk2 = rankUser(other);
          if (rk2.ahead < rk2.need) { u.flags.natChoiceAsked = 1; Story.nationChoice(code, other); return; }
        }
        const until = Math.max(...fx.map(f => f.day));
        u.callup = { nat: code, until, from: Math.min(...fx.map(f => f.day)) };
        u.flags.firstCallup = u.flags.firstCallup || S.day;
        Inbox.add({ from: n.coach.name + ' (' + n.name + ')', subj: (u.intlCaps ? '' : 'FIRST CALL-UP: ') + `You are in the ${n.name} squad`, body: `${n.coach.name} has named you in the ${n.name} squad for ${tour ? 'the ' + S.comps[fx[0].c].name : 'the upcoming internationals'}. You will report on ${Core.fmtDate(u.callup.from - 2)}.`, important: 1 });
        Media.news({ type: 'intl', cred: 'confirmed', outlet: 'wire', head: (u.intlCaps ? `${u.fn} ${u.ln} keeps his place in the ${n.name} squad` : `${u.fn} ${u.ln} earns first ${n.name} call-up`), body: `${n.coach.name} named ${u.ln} among ${rk.need} ${Data.POS_GROUP[u.pos].toLowerCase()} options.`, tags: ['user'] });
        Life.charEvent && Life.charEvent('family', 'callup', n.name);
        u.fame += u.intlCaps ? 0.5 : 2;
      } else if (rk.ahead < rk.need + 3 && chance(0.5)) {
        Media.news({ type: 'intl', cred: 'reliable', outlet: 'pitchside', head: `${n.coach.name} leaves ${u.ln} out of the ${n.name} squad`, body: `${u.ln} was considered, but ${rk.ahead} players were ahead in his position. "The door is open," said the coach.`, tags: ['user'] });
      }
    });
  }
  /** Selection for a national match. */
  function selection(code) {
    const u = S.user;
    if (u.inj) return { role: 'out' };
    const rk = rankUser(code);
    const slots = Data.FORMATIONS['4-3-3'];
    let best = 0, bf = 0; slots.forEach((s, i) => { const f = Match.fam(u.pos, s); if (f > bf) { bf = f; best = i; } });
    if (rk.startAhead < rk.slotsXI) return { role: 'start', slot: best, slotPos: slots[best], fam: bf };
    return { role: 'bench', slotPos: slots[best], fam: bf };
  }
  function nextMatches(code) { return S.fixtures.filter(f => S.comps[f.c] && S.comps[f.c].kind === 'intl' && (f.h === code || f.a === code)).sort((a, b) => a.day - b.day); }

  return { squadPool, strength, eligible, buildSeason, createTournament, afterRound, recordResult, quickMatch, checkCallups, selection, rankUser, nextMatches, tournamentYear, changeCoach };
})();
