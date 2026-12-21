// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does living the week feel like a living football world that keeps producing stories?
// Date: 2026-12-21
// Awards, trophies, records, milestones, the season log and the legacy score.
'use strict';

const Awards = (() => {
  const { pick, chance, ri, clamp, money } = Core;
  const TROPHY_PTS = { league: 20, cup: 8, lcup: 5, super: 2, csuper: 6, cont: 15, CC: 35, intl: 40, youth: 2 };
  // Legacy points per award. Old names stay so careers saved before the real names still score.
  const AWARD_PTS = {
    "Ballon d'Or": 60, 'Golden Ball': 60, 'FIFA Player of the Century': 250, "Super Ballon d'Or": 120, "The Best FIFA Men's Player": 50, 'World Player of the Year': 50, 'The Best FIFA Goalkeeper': 30,
    'FIFPRO World 11': 10, 'Team of the Year': 10, 'Kopa Trophy': 15, 'Yashin Trophy': 25, 'Gerd Müller Trophy': 20, 'European Golden Shoe': 25,
    'FIFA Puskás Award': 10, 'Golden Boy': 15, 'Golden Boot': 15, 'Golden Glove': 10, 'Player of the Season': 20, 'Young Player of the Season': 8,
    'Team of the Season': 6, 'Player of the Month': 3, 'UEFA Champions League Player of the Season': 20, 'Champions Cup Player of the Season': 20,
    'UEFA Champions League Young Player of the Season': 8, 'UEFA Champions League Top Scorer': 12, 'UEFA Europa League Player of the Season': 10,
    'UEFA Conference League Player of the Season': 6, 'CONMEBOL Libertadores Best Player': 12, 'Cup Final Player of the Match': 4,
    'Tournament Golden Ball': 25, 'Tournament Golden Boot': 15, 'Tournament Golden Glove': 12, 'Tournament Best Young Player': 8 };
  /** Continental club competitions with their own end-of-season awards. */
  const CONT_AWARDS = { CC: 'UEFA Champions League Player of the Season', EC: 'UEFA Europa League Player of the Season', CT: 'UEFA Conference League Player of the Season', SAC: 'CONMEBOL Libertadores Best Player' };

  function init() { S.awards = { hist: [], snap: null }; S.records = { lgSeason: {}, broken: [] }; }
  const uname = () => S.user.fn + ' ' + S.user.ln;
  /** The user wins an individual award; `season` names the season it honours when that is not the current one. */
  function give(name, detail, season) {
    const u = S.user;
    u.career.awards.push({ season: season == null ? S.season : season, name, detail: detail || '' });
    u.flags.lastAchievement = { day: S.day, text: name };
    u.fame += (AWARD_PTS[name] || 5) / 6;
    Media.news({ type: 'award', cred: 'confirmed', outlet: 'wire', head: `${uname()} wins ${name}${detail ? ' (' + detail + ')' : ''}`, body: `A landmark moment in ${u.ln}\u2019s career.`, tags: ['user', 'award'] });
    Inbox.add({ from: 'Awards', subj: `You won: ${name}`, body: `${detail ? detail + '. ' : ''}Congratulations. It is in your trophy cabinet.`, important: 1 });
    Life.charEvent('family', 'trophy', name);
    Social.addTrend('#' + u.ln.replace(/\W/g, '') + name.replace(/\W/g, ''), 50);
    Life.sponsorReact(0.6, name);
  }

  /** A club won something: medal for the user if they were part of it. */
  function clubTrophy(c, clubId) {
    const u = S.user;
    if (!u || u.club !== clubId) return;
    const comps = u.season.comps[c.id] || {};
    const youth = c.kind === 'youth';
    if (youth !== !!u.youth) return;
    if ((c.kind === 'league' && (comps.apps || 0) < 5) || (c.kind !== 'league' && !(comps.apps || 0) && !(comps.squad || 0))) { Media.news({ type: 'club', cred: 'confirmed', outlet: 'clubtv', head: `${S.clubs[clubId].short} celebrate, but ${u.ln} was a bystander`, body: `${u.ln} did not play enough to feel part of it.`, tags: ['user'] }); return; }
    const kind = c.kind === 'cont' && c.id === 'CC' ? 'CC' : c.kind === 'cup' && c.lcup ? 'lcup' : c.kind === 'super' && c.intlClub ? 'csuper' : c.kind;
    u.career.trophies.push({ season: S.season, name: c.name, club: S.clubs[clubId].name, kind });
    u.flags.lastAchievement = { day: S.day, text: c.name };
    u.fame += (TROPHY_PTS[kind] || 3) / 5 * (S.clubs[clubId].tier === 1 ? 1 : 0.4);
    u.morale = clamp(u.morale + 10, 0, 100);
    Inbox.add({ from: S.clubs[clubId].name, subj: `CHAMPIONS: ${c.name}!`, body: `You have won the ${c.name} with ${S.clubs[clubId].name}. A medal for the cabinet.`, important: 1 });
    Life.charEvent('family', 'trophy', c.name);
    Life.teamRelAll(3);
  }

  /** National tournament ends: trophy, tournament awards. */
  function tournamentEnd(c) {
    const u = S.user;
    const nat = u.callup ? u.callup.nat : null;
    const st = u.season.comps[c.id] || {};
    if (nat && c.winner === nat && (st.apps || 0) > 0) {
      u.career.trophies.push({ season: S.season, name: c.name, club: S.nations[nat].name, kind: 'intl' });
      u.flags.lastAchievement = { day: S.day, text: c.name };
      u.fame += 8;
      Inbox.add({ from: S.nations[nat].name, subj: `${c.name} WINNERS!`, body: `You are a champion with ${S.nations[nat].name}. Your country will never forget it.`, important: 1 });
      Life.charEvent('family', 'trophy', c.name);
    }
    // tournament awards
    const goals = Object.entries(c.goals || {}).map(([id, g]) => ({ id, g, name: S.players[id] ? S.players[id].fn + ' ' + S.players[id].ln : '?' }));
    if (st.goals) goals.push({ id: 'U', g: st.goals, name: uname() });
    goals.sort((a, b) => b.g - a.g);
    if (goals[0]) Legacy.award(goals[0].id, 'Tournament Golden Boot');
    if (goals[0]) { if (goals[0].id === 'U') give('Tournament Golden Boot', c.name + ', ' + st.goals + ' goals'); else Media.news({ type: 'intl', cred: 'confirmed', outlet: 'wire', head: `${goals[0].name} wins the ${c.name} Golden Boot`, body: `${goals[0].g} goals at the tournament.`, tags: [] }); }
    if (st.apps >= 3 && S.user.pos === 'GK' && (st.cleanSheets || 0) >= 2 && (c.winner === nat || st.ratingSum / st.apps >= 7.3)) give('Tournament Golden Glove', c.name);
    if (st.apps >= 3 && st.ratingSum / st.apps >= 7.5 && c.winner === nat) give('Tournament Golden Ball', c.name);
    else if (st.apps >= 3 && Player.age() <= 21 && st.ratingSum / st.apps >= 7.0) give('Tournament Best Young Player', c.name);
  }

  /** Candidate scores for global awards, from a snapshot of the season. */
  function snapshot() {
    const list = [];
    Object.values(S.players).forEach(p => {
      if (p.ret || !p.club || p.s.a < 15 || p.ca < 72) return;
      const cl = S.clubs[p.club];
      list.push({ id: p.id, name: p.fn + ' ' + p.ln, club: cl.name, pos: p.pos, cs: p.s.cs, country: cl.country, ca: p.ca, age: p.age, apps: p.s.a, g: p.s.g, a: p.s.as, avg: p.s.r / p.s.a, tro: trophyPts(p.club), tier: cl.tier, fame: (p.ca - 60) * 1.5 });
    });
    const u = S.user, s = u.season;
    if (s.apps >= 10 && u.club) list.push({ id: 'U', name: uname(), club: S.clubs[u.club].name, pos: u.pos, cs: s.cleanSheets, country: S.clubs[u.club].country, ca: Player.overall(), age: Player.age(), apps: s.apps, g: s.goals, a: s.assists, avg: s.ratingSum / s.apps, tro: u.career.trophies.filter(t => t.season === S.season).reduce((x, t) => x + (TROPHY_PTS[t.kind] || 3), 0), tier: S.clubs[u.club].tier, fame: u.fame });
    list.forEach(c => { c.score = c.ca * 0.55 + (c.avg - 6.5) * 9 + c.g * 0.55 + c.a * 0.35 + c.tro * 0.5 + c.fame * 0.08 - (c.tier - 1) * 15; });
    list.sort((a, b) => b.score - a.score);
    const gkScore = c => c.ca * 0.6 + (c.avg - 6.5) * 10 + (c.cs || 0) * 0.8 + c.tro * 0.4 - (c.tier - 1) * 15;
    const gks = list.filter(c => c.pos === 'GK').sort((a, b) => gkScore(b) - gkScore(a));
    const scorers = list.slice().sort((a, b) => b.g - a.g);
    const EU5 = ['ENG', 'ESP', 'GER', 'ITA', 'FRA'], EU = EU5.concat(['POR', 'NED']);
    const shoe = list.filter(c => EU.includes(c.country) && c.tier === 1).map(c => ({ ...c, pts: c.g * (EU5.includes(c.country) ? 2 : 1.5) })).sort((a, b) => b.pts - a.pts);
    S.awards.snap = { season: S.season, list: list.slice(0, 40), young: list.filter(c => c.age <= 21).slice(0, 10), gk: gks.slice(0, 5), scorer: scorers[0] || null, shoe: shoe[0] || null };
  }
  function trophyPts(clubId) {
    let p = 0;
    Object.values(S.comps).forEach(c => { if (c.winner === clubId) p += c.kind === 'cont' ? (c.id === 'CC' ? 35 : 15) : c.kind === 'cup' ? 8 : c.kind === 'super' ? 2 : 0; });
    Object.values(S.leagues).forEach(l => { if (!l.youth && l.tier === 1) { const t = Comp.sortedTable(l.id); if (t[0] && t[0].id === clubId && t[0].p > 20) p += 20; } });
    return p;
  }

  /** End-of-season awards night (late May): league awards, Team of the Season. */
  function seasonAwards() {
    const u = S.user;
    Object.values(S.leagues).filter(l => !l.youth && (l.tier === 1 || (u.club && S.clubs[u.club] && S.clubs[u.club].lg === l.id))).forEach(lg => {
      const ps = [];
      lg.clubs.forEach(cid => S.clubs[cid].squad.forEach(id => {
        if (id === 'U') { const st = u.season.comps[lg.id]; if (st && st.apps >= 12) ps.push({ id, name: uname(), pos: u.pos, apps: st.apps, g: st.goals, a: st.assists, avg: st.ratingSum / st.apps, age: Player.age(), cs: st.cleanSheets || 0 }); return; }
        const p = S.players[id]; if (p && p.s.a >= 12) ps.push({ id, name: p.fn + ' ' + p.ln, pos: p.pos, apps: p.s.a, g: p.s.g, a: p.s.as, avg: p.s.r / p.s.a, age: p.age, cs: p.s.cs || 0 });
      }));
      if (!ps.length) return;
      const sc = x => x.avg * 10 + x.g * 0.6 + x.a * 0.4;
      const pots = ps.slice().sort((a, b) => sc(b) - sc(a))[0];
      const young = ps.filter(x => x.age <= 21).sort((a, b) => sc(b) - sc(a))[0];
      const boot = ps.slice().sort((a, b) => b.g - a.g || b.a - a.a)[0];
      const tots = [];
      ['GK', 'DEF', 'MID', 'ATT'].forEach(g => ps.filter(x => Data.POS_GROUP[x.pos] === g).sort((a, b) => b.avg - a.avg).slice(0, g === 'GK' ? 1 : g === 'DEF' ? 4 : 3).forEach(x => tots.push(x)));
      const mine = u.club && S.clubs[u.club].lg === lg.id;
      if (lg.tier === 1) { Legacy.award(pots.id, 'Player of the Season'); if (young) Legacy.award(young.id, 'Young Player of the Season'); Legacy.award(boot.id, 'Golden Boot'); tots.forEach(x => Legacy.award(x.id, 'Team of the Season')); }
      if (pots.id === 'U') give('Player of the Season', lg.name); else if (lg.tier === 1) Media.news({ type: 'award', cred: 'confirmed', outlet: 'wire', head: `${pots.name} named ${lg.name} Player of the Season`, body: `${pots.g} goals, ${pots.a} assists, average rating ${pots.avg.toFixed(2)}.`, tags: [] });
      if (young && young.id === 'U') give('Young Player of the Season', lg.name);
      if (boot.id === 'U') give('Golden Boot', lg.name + ', ' + boot.g + ' goals'); else if (lg.tier === 1) Media.news({ type: 'award', cred: 'confirmed', outlet: 'wire', head: `${boot.name} wins the ${lg.name} Golden Boot`, body: `${boot.g} goals this season.`, tags: [] });
      const glove = ps.filter(x => x.pos === 'GK').sort((a, b) => b.cs - a.cs || b.avg - a.avg)[0];
      if (glove && lg.tier === 1) Legacy.award(glove.id, 'Golden Glove');
      if (glove && glove.id === 'U') give('Golden Glove', lg.name + ', ' + glove.cs + ' clean sheets'); else if (glove && lg.tier === 1) Media.news({ type: 'award', cred: 'confirmed', outlet: 'wire', head: `${glove.name} wins the ${lg.name} Golden Glove`, body: `${glove.cs} clean sheets this season.`, tags: [] });
      if (tots.some(x => x.id === 'U')) give('Team of the Season', lg.name);
      S.awards.hist.push({ season: S.season, league: lg.name, pots: pots.name, young: young ? young.name : '\u2014', boot: boot.name + ' (' + boot.g + ')', glove: glove ? glove.name + ' (' + glove.cs + ')' : '\u2014', tots: tots.map(x => x.name) });
      if (mine && !u.season.awardsNight && (u.fame >= 15 || tots.some(x => x.id === 'U') || pots.id === 'U')) u.season.awardsNight = 1;
    });
    // continental awards: player of the season, the Champions League's young player and top scorer
    Object.entries(CONT_AWARDS).forEach(([cid, award]) => {
      const c = S.comps[cid]; if (!c) return;
      const st = u.club ? u.season.comps[cid] : null;
      const field = [];
      Object.values(S.players).forEach(p => { if (p.cg && p.cg[cid] && !p.ret) field.push({ id: p.id, name: p.fn + ' ' + p.ln, g: p.cg[cid], age: p.age, club: p.club }); });
      if (st && st.apps) field.push({ id: 'U', name: uname(), g: st.goals, age: Player.age(), club: u.club });
      const top = field.sort((a, b) => b.g - a.g)[0];
      const mine = st && st.apps >= 5 && st.ratingSum / st.apps >= 7.3 && (c.winner === u.club || st.goals + st.assists >= 7);
      if (mine) give(award, c.name);
      if (cid === 'CC') {
        if (st && st.apps >= 5 && Player.age() <= 21 && st.ratingSum / st.apps >= 7.0) give('UEFA Champions League Young Player of the Season');
        if (top && top.g > 0) Legacy.award(top.id, 'UEFA Champions League Top Scorer');
        if (top && top.g > 0) { if (top.id === 'U') give('UEFA Champions League Top Scorer', top.g + ' goals'); else Media.news({ type: 'award', cred: 'confirmed', outlet: 'wire', head: `${top.name} finishes as Champions League top scorer`, body: `${top.g} goals in the competition.`, tags: [] }); }
      }
    });
    if (S.awards.hist.length > 80) S.awards.hist.splice(0, S.awards.hist.length - 80);
  }

  /** October: the Ballon d'Or with the Kopa (best under-21), Yashin (best goalkeeper) and Gerd Müller (top scorer) trophies, from last season's snapshot. */
  function goldenBall() {
    const sn = S.awards.snap; if (!sn || !sn.list.length) return;
    const top = sn.list[0], young = sn.young[0], gk = (sn.gk || [])[0], sc = sn.scorer;
    const uRank = sn.list.findIndex(c => c.id === 'U');
    S.awards.hist.push({ season: sn.season, golden: top.name, kopa: young ? young.name : '\u2014', yashin: gk ? gk.name : '\u2014', muller: sc ? sc.name + ' (' + sc.g + ')' : '\u2014', top10: sn.list.slice(0, 10).map(c => c.name) });
    if (uRank >= 0 && uRank < 30) {
      S.user.career.awards.push({ season: sn.season, name: "Ballon d'Or ranking", detail: Core.ordinal(uRank + 1) + ' place', rank: uRank + 1 });
      if (uRank > 0) Media.news({ type: 'award', cred: 'confirmed', outlet: 'wire', head: `${uname()} finishes ${Core.ordinal(uRank + 1)} in the Ballon d'Or`, body: `${top.name} (${top.club}) won.`, tags: ['user', 'award'] });
    }
    Legacy.award(top.id, "Ballon d'Or", sn.season);
    sn.list.slice(0, 10).forEach((c, i) => Legacy.rank(c.id, i + 1, sn.season));
    if (top.id === 'U') give("Ballon d'Or", '', sn.season); else Media.news({ type: 'award', cred: 'confirmed', outlet: 'wire', head: `${top.name} wins the Ballon d'Or`, body: `The ${top.club} star was the best player in the world in ${Core.seasonLabel(sn.season)}. Top three: ${sn.list.slice(0, 3).map(c => c.name).join(', ')}.`, tags: [] });
    const side = (award, c, body) => { if (!c) return; Legacy.award(c.id, award, sn.season); if (c.id === 'U') give(award, '', sn.season); else Media.news({ type: 'award', cred: 'confirmed', outlet: 'wire', head: `${c.name} wins the ${award}`, body, tags: [] }); };
    side('Kopa Trophy', young, 'The best player under 21 in the world.');
    side('Yashin Trophy', gk, 'The best goalkeeper in the world.');
    side('Gerd Müller Trophy', sc, sc ? `${sc.g} goals for club and country last season.` : '');
    side('European Golden Shoe', sn.shoe, sn.shoe ? `${sn.shoe.g} league goals, the most in Europe once league strength is weighted.` : '');
  }
  /** December: the Golden Boy, voted by journalists for the best under-21 in Europe. */
  function goldenBoy() {
    const sn = S.awards.snap; if (!sn) return;
    const eu = sn.young.filter(c => ['ENG', 'ESP', 'GER', 'ITA', 'FRA', 'POR', 'NED'].includes(c.country));
    const w = eu[0] || sn.young[0]; if (!w) return;
    const h = S.awards.hist.slice().reverse().find(x => x.golden && x.season === sn.season); if (h) h.goldenBoy = w.name;
    const yRank = eu.findIndex(c => c.id === 'U');
    Legacy.award(w.id, 'Golden Boy', sn.season);
    if (w.id === 'U') give('Golden Boy', '', sn.season); else Media.news({ type: 'award', cred: 'confirmed', outlet: 'wire', head: `${w.name} wins the Golden Boy`, body: 'The best young player in Europe.', tags: [] });
    if (yRank > 0 && yRank < 10) Media.news({ type: 'award', cred: 'confirmed', outlet: 'wire', head: `${uname()} ${Core.ordinal(yRank + 1)} in the Golden Boy vote`, body: '', tags: ['user'] });
  }
  /** January: The Best FIFA Football Awards (player, goalkeeper, Puskás) and the FIFPRO World 11. */
  function worldAwards() {
    const sn = S.awards.snap; if (!sn || !sn.list.length) return;
    const l = sn.list.slice().sort((a, b) => (b.score + b.avg * 3) - (a.score + a.avg * 3));
    Legacy.award(l[0].id, "The Best FIFA Men's Player", sn.season);
    if (l[0].id === 'U') give("The Best FIFA Men's Player", '', sn.season); else Media.news({ type: 'award', cred: 'confirmed', outlet: 'wire', head: `${l[0].name} wins The Best FIFA Men's Player`, body: '', tags: [] });
    const gk = (sn.gk || [])[1] && chance(0.3) ? sn.gk[1] : (sn.gk || [])[0];
    if (gk) Legacy.award(gk.id, 'The Best FIFA Goalkeeper', sn.season);
    if (gk) { if (gk.id === 'U') give('The Best FIFA Goalkeeper', '', sn.season); else Media.news({ type: 'award', cred: 'confirmed', outlet: 'wire', head: `${gk.name} named The Best FIFA Goalkeeper`, body: '', tags: [] }); }
    const xi = [];
    ['GK', 'DEF', 'MID', 'ATT'].forEach(g => l.filter(c => Data.POS_GROUP[c.pos] === g).slice(0, g === 'GK' ? 1 : g === 'DEF' ? 4 : 3).forEach(c => xi.push(c)));
    xi.forEach(c => Legacy.award(c.id, 'FIFPRO World 11', sn.season));
    if (xi.some(c => c.id === 'U')) give('FIFPRO World 11', '', sn.season);
    // Puskás: a spectacular goal from last season, nominated by the public
    const w = (S.user.flags.wonder || []).filter(x => x.season === sn.season);
    if (w.length) { if (chance(0.08 + 0.04 * Math.min(3, w.length - 1) + S.user.fame / 1000)) give('FIFA Puskás Award', `A ${w[0].kind} in the ${w[0].comp}`, sn.season); else Media.news({ type: 'award', cred: 'confirmed', outlet: 'wire', head: `${uname()}\u2019s ${w[0].kind} nominated for the Puskás Award`, body: 'It did not win the public vote.', tags: ['user'] }); }
    S.user.flags.wonder = (S.user.flags.wonder || []).filter(x => x.season > sn.season);
  }
  /** A month's league form: the user can be Player of the Month in their division. */
  function playerOfMonth() {
    const u = S.user; if (!u || !u.club || u.youth) return;
    const lgId = S.clubs[u.club].lg, st = u.season.comps[lgId] || { apps: 0, goals: 0, assists: 0, ratingSum: 0 };
    const was = u.flags.potm || { lg: lgId, apps: 0, goals: 0, assists: 0, ratingSum: 0 };
    const d = was.lg === lgId ? { apps: st.apps - was.apps, g: st.goals - was.goals, a: st.assists - was.assists, r: st.ratingSum - was.ratingSum } : { apps: 0, g: 0, a: 0, r: 0 };
    u.flags.potm = { lg: lgId, apps: st.apps, goals: st.goals, assists: st.assists, ratingSum: st.ratingSum };
    if (d.apps < 3) return;
    const avg = d.r / d.apps, impact = d.g + d.a * 0.7;
    if (avg >= 7.7 && (impact >= 5 || u.pos === 'GK' && avg >= 7.9) && chance(0.2 + (avg - 7.7) * 0.5)) {
      const m = Core.dateOf(S.day - 2).m;
      give('Player of the Month', `${S.leagues[lgId].name}, ${['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m]}`);
    }
  }
  /** A cup final the user starred in. */
  function cupFinal(f, res) {
    const c = S.comps[f.c];
    if (!c || f.stage !== 'Final' || !res || !res.user || !res.user.motm) return;
    give('Cup Final Player of the Match', c.name);
  }
  /** Invitation to a ceremony when nominated. */
  function invite(kind) {
    const sn = S.awards.snap, u = S.user;
    const nominated = kind === 'gb' ? sn && sn.list.slice(0, 30).some(c => c.id === 'U') || sn && sn.young.slice(0, 10).some(c => c.id === 'U') : u.season.awardsNight;
    if (!nominated) return false;
    Inbox.add({ from: 'Awards committee', subj: kind === 'gb' ? "You are nominated: Ballon d'Or ceremony" : 'Invitation: end-of-season awards night', body: 'The ceremony is tonight. Will you attend?', choices: [{ label: 'Attend in a sharp suit', act: 'ceremony', args: { k: kind } }, { label: 'Skip it', act: 'ceremony', args: { k: kind, no: 1 } }], expires: S.day, def: 0, important: 1 });
    return true;
  }
  Acts.ceremony = a => { const u = S.user; if (a.no) { u.fame -= 0.3; Media.news({ type: 'gossip', cred: 'gossip', outlet: 'starwatch', head: `${u.ln} skips awards ceremony`, body: 'His absence was noticed.', tags: ['user'] }); return 'You stayed home.'; } if (!Life.useEvening('Awards ceremony')) return 'You were already busy tonight.'; u.fame += 1.2; Media.paparazzi({ kind: 'event', venue: 'the awards ceremony' }); return 'Red carpet, flashbulbs, a night to remember.'; };

  /** After each user match: milestones and records. */
  function milestones() {
    const u = S.user, c = u.career;
    const hits = [[c.goals, [1, 50, 100, 150, 200, 250, 300, 400, 500], 'career goal'], [c.apps, [1, 100, 250, 400, 500, 600, 700, 800], 'career appearance'], [u.intlCaps, [1, 25, 50, 100, 150], 'international cap'], [u.intlGoals, [1, 10, 25, 50, 75, 100], 'international goal']];
    u.flags.ms = u.flags.ms || {};
    hits.forEach(([v, list, label]) => list.forEach(m => { const k = label + m; if (v >= m && !u.flags.ms[k]) { u.flags.ms[k] = S.day; const head = m === 1 ? `${u.ln}\u2019s first ${label}` : `${m} ${label}s for ${u.ln}`; Media.news({ type: 'milestone', cred: 'confirmed', outlet: 'wire', head, body: `A milestone at ${Player.age()} years old.`, tags: ['user', 'milestone'] }); u.flags.lastAchievement = { day: S.day, text: head }; u.fame += m === 1 ? 0.5 : 1; } }));
    // league single-season scoring record
    const cl = S.clubs[u.club]; if (!cl) return;
    const lgId = cl.lg, st = u.season.comps[lgId];
    const rec = S.records.lgSeason[lgId] || (S.records.lgSeason[lgId] = { n: Math.round({ 1: 34, 2: 31, 3: 30, 4: 33, 5: 35 }[cl.tier] || 32), name: 'A club legend', season: 1990 + ri(0, 30) });
    if (st && st.goals > rec.n && !u.flags['rec' + lgId + S.season]) {
      u.flags['rec' + lgId + S.season] = 1;
      S.records.broken.push({ season: S.season, text: `Most goals in a ${S.leagues[lgId].name} season (${st.goals}), ${rec.name === uname() ? 'improving your own record' : 'beating ' + rec.name} (${rec.n})` });
      Media.news({ type: 'milestone', cred: 'confirmed', outlet: 'wire', head: `RECORD: ${u.ln} breaks the ${S.leagues[lgId].name} scoring record`, body: `${st.goals} goals in a season. The old mark of ${rec.n} belonged to ${rec.name}.`, tags: ['user', 'milestone'] });
      Inbox.add({ from: 'Record broken', subj: `You broke the ${S.leagues[lgId].name} scoring record`, body: `${st.goals} league goals this season. The record was ${rec.n}, set by ${rec.name} in ${Core.seasonLabel(rec.season)}. It is yours now.`, important: 1 });
      Social.addTrend('#' + u.ln.replace(/\W/g, '') + 'Record', 60);
      rec.n = st.goals; rec.name = uname(); rec.season = S.season; rec.real = 1; u.fame += 3;
    }
    cl.legend = cl.legend || { name: World.personName(Data.NAT_OF_LEAGUE[cl.country]).fn + ' ' + World.personName(Data.NAT_OF_LEAGUE[cl.country]).ln, g: Math.round(60 + (cl.level - 50) * 4 + ri(0, 60)) };
    const forClub = u.history.filter(h => h.clubId === cl.id).reduce((s, h) => s + h.goals, 0) + (u.clubGoals || 0);
    if (forClub > cl.legend.g && !u.flags['legend' + cl.id]) { u.flags['legend' + cl.id] = 1; S.records.broken.push({ season: S.season, text: `${cl.name} all-time top scorer (${forClub})` }); Inbox.add({ from: cl.name, subj: `You are ${cl.name}\u2019s all-time top scorer`, body: `${forClub} goals for the club. You passed ${cl.legend.name}\u2019s record of ${cl.legend.g}.`, important: 1 }); Media.news({ type: 'milestone', cred: 'confirmed', outlet: 'clubtv', head: `${u.ln} becomes ${cl.name}\u2019s all-time top scorer`, body: `He passes ${cl.legend.name}\u2019s ${cl.legend.g}.`, tags: ['user', 'milestone'] }); u.fame += 3; }
  }

  /** Legacy score with its breakdown. */
  function legacy() {
    const u = S.user, c = u.career;
    const parts = [];
    parts.push(['Goals', c.goals * 1]); parts.push(['Assists', c.assists * 0.6]); parts.push(['Appearances', c.apps * 0.15]);
    parts.push(['Trophies', c.trophies.reduce((s, t) => s + (TROPHY_PTS[t.kind] || 3), 0)]);
    parts.push(['Awards', c.awards.reduce((s, a) => s + (AWARD_PTS[a.name] || (a.rank ? Math.max(0, 12 - a.rank) : 0)), 0)]);
    parts.push(['International', u.intlCaps * 0.5 + u.intlGoals * 1.5]);
    parts.push(['Records', S.records.broken.length * 10]);
    parts.push(['Fame', u.fame * 0.5]);
    parts.push(['Earnings', Math.max(0, Math.log10(Math.max(1, c.earnings)) - 4) * 8]);
    const total = Math.round(parts.reduce((s, p) => s + p[1], 0));
    const tier = total >= 1500 ? 'All-time great' : total >= 900 ? 'World-class legend' : total >= 500 ? 'National hero' : total >= 250 ? 'Club legend' : total >= 100 ? 'Established pro' : total >= 30 ? 'Journeyman' : 'Unknown';
    return { total, parts, tier };
  }
  /** All-time scorers among everyone in the world, including the user. */
  function allTimeScorers(n) {
    const list = Object.values(S.players).filter(p => p.t.g > 0).map(p => ({ name: p.fn + ' ' + p.ln, g: p.t.g, a: p.t.a, ret: p.ret, user: false }));
    list.push({ name: uname(), g: S.user.career.goals, a: S.user.career.apps, user: true });
    return list.sort((a, b) => b.g - a.g).slice(0, n || 20);
  }

  /** Season log for the user, written before the season rolls. */
  function seasonLog() {
    const u = S.user, s = u.season;
    const c = u.club ? S.clubs[u.club] : null;
    const lg = c ? S.leagues[c.lg] : null;
    const pos = lg ? Comp.sortedTable(lg.id).findIndex(r => r.id === c.id) + 1 : 0;
    u.seasons = u.seasons || [];
    u.seasons.push({ season: S.season, clg: (s.comps.CC || {}).goals || 0, club: c ? c.name : '\u2014', clubId: c ? c.id : null, league: lg ? lg.name : '', pos, apps: s.apps, starts: s.starts, goals: s.goals, assists: s.assists, avg: s.apps ? s.ratingSum / s.apps : 0, mins: s.mins, motm: s.motm, yellows: s.yellows, reds: s.reds, ovr: Player.overall(), age: Player.age(), value: Transfers.userValue(), trophies: u.career.trophies.filter(t => t.season === S.season).map(t => t.name), awards: u.career.awards.filter(a => a.season === S.season && !a.rank).map(a => a.name), loan: !!u.loan });
  }

  return { init, clubTrophy, tournamentEnd, snapshot, seasonAwards, goldenBall, goldenBoy, worldAwards, playerOfMonth, cupFinal, invite, milestones, legacy, allTimeScorers, seasonLog, give, TROPHY_PTS, AWARD_PTS };
})();
