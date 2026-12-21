// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does living the week feel like a living football world that keeps producing stories?
// Date: 2026-12-21
// History and legacy. Every player in the world keeps honours (club trophies, international titles,
// individual awards) and a season-by-season record. A legacy score weighs trophies, awards, output
// for the position, longevity, consistency, international career, the Champions League, records and
// peak; the highest-rated player is not automatically the greatest. The GOAT table ranks everyone,
// you included, and the media argue about it. Cup winners, generations and records are kept too.
'use strict';

const Legacy = (() => {
  const { pick, chance, clamp } = Core;
  const H = () => { S.hist = S.hist || {}; S.hist.cups = S.hist.cups || []; S.hist.goat = S.hist.goat || []; return S.hist; };

  // Only awards every player in the world can win count towards the GOAT table, so the comparison is fair.
  const GOAT_AWARDS = new Set(["Ballon d'Or", "The Best FIFA Men's Player", 'The Best FIFA Goalkeeper', 'FIFPRO World 11', 'Kopa Trophy', 'Yashin Trophy', 'Gerd Müller Trophy', 'European Golden Shoe', 'Golden Boy', 'Golden Boot', 'Golden Glove', 'Player of the Season', 'Young Player of the Season', 'Team of the Season', 'UEFA Champions League Top Scorer', 'Tournament Golden Boot']);
  function hon(p, e) { p.hon = p.hon || []; p.hon.push(e); if (p.hon.length > 120) p.hon.shift(); }

  /** A club trophy: the cup history and a medal for every NPC who played a real part. */
  function clubTrophy(c, clubId) {
    const cl = S.clubs[clubId]; if (!cl) return;
    const kind = c.kind === 'cont' && c.id === 'CC' ? 'CC' : c.kind === 'cup' && c.lcup ? 'lcup' : c.kind === 'super' && c.intlClub ? 'csuper' : c.kind;
    if (kind === 'youth') return;
    if (kind !== 'league') { H().cups.push({ season: S.season, id: c.id, name: c.name, kind, winner: cl.name, wid: clubId }); if (S.hist.cups.length > 400) S.hist.cups.shift(); }
    const need = kind === 'league' ? 8 : kind === 'super' || kind === 'csuper' ? 1 : 2;
    cl.squad.forEach(id => { const p = S.players[id]; if (p && p.s && p.s.a >= need) hon(p, { season: S.season, name: c.name, kind, club: cl.short }); });
  }
  /** A national team won a tournament: its best squad members take a medal. */
  function natTrophy(c) {
    const n = S.nations[c.winner]; if (!n) return;
    NT.squadPool(c.winner).slice(0, 23).forEach(p => { if (p && !p.ret) hon(p, { season: S.season, name: c.name, kind: 'intl', club: n.name }); });
  }
  /** An NPC won an individual award (the user's awards are kept by Awards.give). */
  /** Ballon d'Or top-10 finishes count for everyone. */
  function rank(id, r, season) { if (!id || id === 'U') return; const p = S.players[id]; if (!p) return; p.rk = p.rk || []; p.rk.push([season, r]); if (p.rk.length > 20) p.rk.shift(); }
  function award(id, name, season) {
    if (!id || id === 'U') return; const p = S.players[id]; if (!p) return;
    p.aw = p.aw || []; p.aw.push({ season: season == null ? S.season : season, name }); if (p.aw.length > 120) p.aw.shift();
  }

  /** Before the stats reset: each regular's season goes into his record, and his peak is kept. */
  function logSeasons() {
    Object.values(S.players).forEach(p => {
      if (p.ret || !p.s) return;
      p.peak = Math.max(p.peak || 0, Math.round(p.ca));
      if (p.s.a < 6) return;
      const cl = p.club && S.clubs[p.club];
      if (!cl || (cl.tier > 1 && p.ca < 68)) return;
      p.sh = p.sh || [];
      p.sh.push([S.season, cl.short, p.s.a, p.s.g, p.s.as, Math.round(p.s.r / p.s.a * 10), (p.cg && p.cg.CC) || 0, cl.tier]);
      if (p.sh.length > 24) p.sh.shift();
      if (p.cg && p.cg.CC) p.clg = (p.clg || 0) + p.cg.CC;
    });
    const u = S.user; if (u) u.flags.peak = Math.max(u.flags.peak || 0, Player.overall());
  }

  /** One shape for anyone: an NPC or you. */
  function profile(p) {
    if (p === 'U' || p === S.user) {
      const u = S.user, c = u.career;
      return { _prof: true, id: 'U', user: true, name: u.fn + ' ' + u.ln, pos: u.pos, nat: u.nat, born: Core.dateOf(u.dob).y, apps: c.apps, g: c.goals, as: c.assists, caps: u.intlCaps || 0, ig: u.intlGoals || 0,
        clg: (u.seasons || []).reduce((t, s) => t + (s.clg || 0), 0) + ((u.season.comps.CC || {}).goals || 0),
        hon: c.trophies.map(t => ({ season: t.season, name: t.name, kind: t.kind, club: t.club })), aw: c.awards.filter(a => GOAT_AWARDS.has(a.name)).map(a => ({ season: a.season, name: a.name })), ranks: c.awards.filter(a => a.rank && a.rank <= 10),
        seasons: (u.seasons || []).filter(s => s.apps >= 6).map(s => ({ season: s.season, a: s.apps, r: s.avg, tier: S.clubs[s.clubId] ? S.clubs[s.clubId].tier : 1 })), peak: Math.max(u.flags.peak || 0, Player.overall()), ret: !!u.flags.retired, records: (S.records.broken || []).length };
    }
    const now = Core.dateOf(S.day).y;
    return { _prof: true, id: p.id, user: false, name: (p.fn ? p.fn + ' ' : '') + p.ln, pos: p.pos, nat: p.nat, born: p.born || now - p.age, apps: p.t.a, g: p.t.g, as: p.t.as || 0, caps: p.caps || 0, ig: p.ig || 0, clg: p.clg || 0,
      hon: p.hon || [], aw: p.aw || [], ranks: (p.rk || []).map(x => ({ season: x[0], rank: x[1] })), seasons: (p.sh || []).map(x => ({ season: x[0], a: x[2], r: x[5] / 10, tier: x[7] || 1 })), peak: Math.max(p.peak || 0, Math.round(p.ca)), ret: !!p.ret, records: 0 };
  }

  /** The legacy score with its parts. Output is judged by position, so a defender can be the greatest. */
  function score(p) {
    const f = p && p._prof ? p : profile(p);
    const g = Data.POS_GROUP[f.pos] || 'MID';
    const parts = [];
    parts.push(['Trophies', f.hon.reduce((t, h) => t + (Awards.TROPHY_PTS[h.kind] || 3), 0)]);
    parts.push(['Individual awards', f.aw.reduce((t, a) => t + (Awards.AWARD_PTS[a.name] || 5), 0) + f.ranks.reduce((t, a) => t + Math.max(0, 12 - a.rank), 0)]);
    const out = g === 'ATT' ? f.g * 0.9 + f.as * 0.45 : g === 'MID' ? f.g * 1.2 + f.as * 0.8 : g === 'DEF' ? f.g * 2 + f.as * 1 + f.apps * 0.08 : f.apps * 0.16;
    parts.push(['Goals and assists for his position', out]);
    parts.push(['Longevity', f.apps * 0.1 + f.seasons.length * 2]);
    parts.push(['Consistency', f.seasons.reduce((t, s) => t + (s.r >= 7.3 ? 10 : s.r >= 7 ? 6 : s.r >= 6.8 ? 2 : 0) * (s.tier === 1 ? 1 : 0.35), 0)]);
    parts.push(['International career', f.caps * 0.45 + f.ig * 1.3]);
    parts.push(['Champions League', f.clg * 1.5 + f.hon.filter(h => h.kind === 'CC').length * 10]);
    parts.push(['Peak', Math.max(0, f.peak - 78) * 2.5]);
    const total = Math.round(parts.reduce((t, x) => t + x[1], 0));
    return { total, parts: parts.map(([k, v]) => [k, Math.round(v)]), f };
  }

  /** The candidates worth ranking: anyone with honours or a long career, plus you. */
  function candidates() {
    const list = Object.values(S.players).filter(p => (p.hon && p.hon.length) || (p.aw && p.aw.length) || p.t.a >= 180 || (p.sh && p.sh.length >= 4) || p.caps >= 30);
    return list;
  }
  let legCache = null;
  const legends = () => legCache || (legCache = Real.legendProfiles());
  function ranking(n) {
    const rows = candidates().map(p => { const s = score(p); return { id: p.id, name: s.f.name, pos: s.f.pos, nat: s.f.nat, born: s.f.born, ret: s.f.ret, total: s.total, parts: s.parts, tro: s.f.hon.length, aw: s.f.aw.length, g: s.f.g, apps: s.f.apps, peak: s.f.peak }; });
    // the legends of the real game, retired before this world began
    if (typeof Real !== 'undefined') legends().forEach(f => { const s = score(f); rows.push({ id: f.id, name: f.name, pos: f.pos, nat: f.nat, born: f.born, ret: true, total: s.total, parts: s.parts, tro: f.hon.length, aw: f.aw.length, g: f.g, apps: f.apps, peak: f.peak, legend: true }); });
    if (S.user) { const s = score('U'); rows.push({ id: 'U', name: s.f.name, pos: s.f.pos, nat: s.f.nat, born: s.f.born, ret: s.f.ret, total: s.total, parts: s.parts, tro: s.f.hon.length, aw: s.f.aw.length, g: s.f.g, apps: s.f.apps, peak: s.f.peak, user: true }); }
    rows.sort((a, b) => b.total - a.total);
    return n ? rows.slice(0, n) : rows;
  }
  /** Greatest of each generation, by five-year birth cohort. */
  function generations(rows) {
    rows = rows || ranking();
    const by = {};
    rows.forEach(r => { const k = Math.floor(r.born / 5) * 5; (by[k] = by[k] || []).push(r); });
    return Object.keys(by).map(Number).sort((a, b) => b - a).slice(0, 8).map(k => ({ label: `Born ${k}\u2013${String(k + 4).slice(-2)}`, top: by[k].slice(0, 3) }));
  }

  /** Why one legacy beats another, in a pundit's words, from the parts that differ most. */
  function compare(a, b) {
    const d = a.parts.map(([k, v], i) => [k, v - b.parts[i][1]]).sort((x, y) => Math.abs(y[1]) - Math.abs(x[1]));
    const forA = d.filter(x => x[1] > 0).slice(0, 2).map(x => x[0].toLowerCase()), forB = d.filter(x => x[1] < 0).slice(0, 2).map(x => x[0].toLowerCase());
    const extra = [];
    if (a.tro !== b.tro) extra.push(`${a.tro > b.tro ? a.name : b.name} has ${Math.abs(a.tro - b.tro)} more trophies`);
    if (a.peak !== b.peak) extra.push(`${a.peak > b.peak ? a.name : b.name} hit the higher peak`);
    return { forA, forB, extra };
  }

  /** End of season: medals are counted, the GOAT table is saved, and someone starts an argument. */
  function seasonEnd() {
    logSeasons();
    const rows = ranking(), top = rows.slice(0, 25);
    H().goat.push({ season: S.season, top: top.slice(0, 10).map(r => ({ id: r.id, name: r.name, total: r.total })) });
    if (S.hist.goat.length > 40) S.hist.goat.shift();
    const ui = rows.findIndex(r => r.user);
    // the debate: the closest pair near the top, preferring one with you in it
    let pair = null;
    if (ui >= 0 && ui < 15) { const o = rows[ui === 0 ? 1 : ui - 1]; if (o && Math.abs(o.total - rows[ui].total) <= Math.max(o.total, rows[ui].total) * 0.25) pair = ui === 0 ? [rows[0], o] : [o, rows[ui]]; }
    if (!pair) { let best = 1e9; for (let i = 0; i < Math.min(8, rows.length - 1); i++) { const gap = rows[i].total - rows[i + 1].total; if (gap < best) { best = gap; pair = [rows[i], rows[i + 1]]; } } }
    if (pair && Fresh.once('goat-debate', 200)) {
      const [a, b] = pair, c = compare(a, b);
      const pundit = pick(S.media.journalists.filter(j => j.beat === 'pundit' || j.beat === 'analyst'));
      const body = `${pundit.name} makes the case. For ${a.name}: ${c.forA.join(' and ') || 'the whole body of work'}. For ${b.name}: ${c.forB.join(' and ') || 'a career still being written'}. ${c.extra.join('; ')}${c.extra.length ? '.' : ''} Legacy scores: ${a.total} to ${b.total}.`;
      Media.news({ type: 'opinion', cred: 'confirmed', journo: pundit, head: Fresh.line('goat-h', [`The great debate: ${a.name} or ${b.name}?`, `${a.name} vs ${b.name}: who is the greater?`, `Ranking the greats: ${b.name} closes on ${a.name}`, `Is ${b.name} now greater than ${a.name}?`]), body, tags: (a.user || b.user) ? ['user', 'opinion'] : ['opinion'] });
    }
    // greatest of his generation
    if (ui >= 0) {
      const born = rows[ui].born, cohort = rows.filter(r => Math.floor(r.born / 5) === Math.floor(born / 5));
      if (cohort[0] && cohort[0].user && !S.user.flags.genBest && S.user.career.apps >= 150) { S.user.flags.genBest = S.season; Media.news({ type: 'feature', cred: 'confirmed', outlet: 'ledger', head: `${rows[ui].name} is now the greatest of his generation`, body: `No player born between ${Math.floor(born / 5) * 5} and ${Math.floor(born / 5) * 5 + 4} has a bigger legacy. Next on the list: ${rows[0].user ? 'nobody. He is the greatest in this world.' : rows[0].name + ', on ' + rows[0].total + '.'}`, tags: ['user'] }); }
      if (ui === 0 && !S.user.flags.goat) { S.user.flags.goat = S.season; Media.news({ type: 'feature', cred: 'confirmed', outlet: 'wire', head: `${rows[0].name} tops the all-time legacy table`, body: `Trophies, awards, consistency and longevity: by every measure the debate now has a new name at the top. Not everyone agrees.`, tags: ['user'] }); }
    }
  }
  /** Should a retired player be kept for history? */
  function keep(p) { return p.pre || p.t.g >= 60 || p.caps >= 40 || (p.hon && p.hon.length >= 2) || (p.aw && p.aw.length) || score(p).total >= 120; }

  return { GOAT_AWARDS, legends: () => legends(), rank, hon, clubTrophy, natTrophy, award, logSeasons, profile, score, ranking, generations, compare, seasonEnd, keep };
})();
