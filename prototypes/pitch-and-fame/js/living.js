// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does living the week feel like a living football world that keeps producing stories?
// Date: 2026-12-21
// The world that runs without the user: a manager market with reputations and records, tactical
// identities, club projects (title push, rebuild, cost-cutting, youth), window sales, national-team
// generations and the transfer history. Everything here is driven by results and money, never by dice alone.
'use strict';

const Living = (() => {
  const { r, ri, chance, pick, clamp, gauss, money } = Core;

  /** Each philosophy's tactical shape: how high it presses, where its line sits, how fast it plays. */
  const TAC = {
    'Possession': { press: 'Mid', line: 'High', tempo: 'Patient', width: 'Narrow' },
    'High press': { press: 'High', line: 'High', tempo: 'Fast', width: 'Narrow' },
    'Counter-attack': { press: 'Low', line: 'Deep', tempo: 'Fast', width: 'Wide' },
    'Direct': { press: 'Mid', line: 'Mid', tempo: 'Fast', width: 'Wide' },
    'Low block': { press: 'Low', line: 'Deep', tempo: 'Patient', width: 'Narrow' },
    'Wing play': { press: 'Mid', line: 'Mid', tempo: 'Mixed', width: 'Wide' },
    'Balanced': { press: 'Mid', line: 'Mid', tempo: 'Mixed', width: 'Mixed' },
  };
  const PROJECTS = {
    title: 'Title challenge', push: 'Promotion push', stable: 'Consolidation', survival: 'Survival fight',
    rebuild: 'Rebuild', cuts: 'Cost-cutting', youth: 'Youth project',
  };

  function pool() { if (!S.mgrPool) S.mgrPool = []; return S.mgrPool; }
  /** Fill in what older saves and new managers lack: reputation, record, tactical shape. */
  function ensure(m, c) {
    if (!m) return m;
    if (m.rep == null) m.rep = Math.round(clamp((c ? c.level : 60) + gauss(0, 5), 25, 95));
    if (!m.rec) m.rec = { w: 0, d: 0, l: 0, tro: 0, hist: [] };
    if (!m.tac) { const t = TAC[m.style] || TAC.Balanced; m.tac = Object.assign({}, t); if (chance(0.25)) m.tac.press = pick(['High', 'Mid', 'Low']); }
    return m;
  }
  function ensureAll() { Object.values(S.clubs).forEach(c => { ensure(c.mgr, c); if (!c.proj) c.proj = projectFor(c); }); pool().forEach(m => ensure(m)); }

  function fresh(c) {
    const nat = chance(0.6) ? Data.NAT_OF_LEAGUE[c.country] : pick(Data.NATIONS)[0];
    const nm = World.personName(nat), style = pick(Data.STYLES);
    return ensure({ name: nm.fn + ' ' + nm.ln, nat, age: ri(36, 58), style, form: pick(Data.STYLE_FORM[style]), type: pick(Data.MANAGER_TYPES), job: 65, since: S.season, rep: Math.round(clamp(c.level - ri(4, 12), 25, 90)) });
  }
  /** One line on where a manager has been. */
  function cv(m) {
    const h = (m.rec && m.rec.hist || []).slice(-3).reverse();
    if (!h.length) return 'This is his first senior job of note.';
    return 'Recent seasons: ' + h.map(x => `${x.club} (${Core.seasonLabel(x.season)}, ${Core.ordinal(x.pos)})`).join(', ') + (m.rec.tro ? `; ${m.rec.tro} trophies in his career.` : '.');
  }

  /** A club needs a manager: from the unemployed pool, by poaching a manager whose team is overachieving, or a newcomer. */
  function appoint(c, why, depth) {
    const old = c.mgr; ensure(old, c);
    if (old && old.age < 68) { old.rep = clamp(old.rep - (why === 'sacked' ? 5 : 0), 20, 99); old.out = S.season; pool().push(old); }
    if (pool().length > 60) pool().splice(0, pool().length - 60);
    let m = null, from = null;
    const want = c.level;
    // a hot manager at a smaller club in the same country is tempted by the bigger job
    if (!depth && chance(0.45)) {
      const hot = Object.values(S.clubs).filter(x => x.id !== c.id && x.country === c.country && x.level < c.level - 2 && x.mgr && x.mgr.hot != null && S.season - x.mgr.hot <= 1 && (!S.user || x.id !== S.user.club || chance(0.5)));
      const pickd = hot.sort((a, b) => (b.mgr.rep || 0) - (a.mgr.rep || 0))[0];
      if (pickd) { m = pickd.mgr; from = pickd; }
    }
    if (!m) {
      const cands = pool().filter(x => x !== old && x.age < 68 && x.rep >= want - 14 && x.rep <= want + 10);
      if (cands.length && chance(0.7)) { m = cands.sort((a, b) => b.rep - a.rep)[0]; pool().splice(pool().indexOf(m), 1); }
    }
    if (!m) m = fresh(c);
    m.job = 65; m.since = S.season; m.hot = null;
    c.mgr = m; c.style = m.style;
    if (from) {
      Media.news({ type: 'world', cred: 'confirmed', outlet: 'wire', head: `${c.name} prise ${m.name} away from ${from.name}`, body: `${m.name}'s ${m.style.toLowerCase()} ${from.short} side have been one of the stories of the season. ${from.name} receive compensation and must now find a replacement.`, tags: ['club:' + c.id] });
      from.bal += Math.round(1e6 * Data.LEAGUES[c.country].wage * (c.tier === 1 ? 3 : 1)); c.bal -= Math.round(1e6 * Data.LEAGUES[c.country].wage * (c.tier === 1 ? 3 : 1));
      const prevFrom = from.mgr === m ? null : from.mgr;
      if (!prevFrom) { from.mgr = null; appoint(from, 'poached', 1); }
      if (S.user && S.user.club === from.id) Story.newManager(from, m.name);
    }
    return m;
  }

  /** A club's project for the coming season, from its finish, expectations, money and squad age. */
  function projectFor(c, finish) {
    const ages = c.squad.map(id => S.players[id]).filter(Boolean).sort((a, b) => b.ca - a.ca).slice(0, 14).map(p => p.age);
    const avgAge = ages.length ? ages.reduce((a, b) => a + b, 0) / ages.length : 26;
    if (c.bal < 0 || c.trouble) return 'cuts';
    if (c.relegated === S.season || avgAge >= 28.6) return 'rebuild';
    if (c.mgr && c.mgr.type === 'Youth developer' && c.youthFac >= 6) return 'youth';
    if (c.tier === 1 && (c.exp <= 4 || finish && finish <= 2)) return 'title';
    if (c.tier > 1 && c.exp <= 4) return 'push';
    const n = S.leagues[c.lg] ? S.leagues[c.lg].clubs.length : 20;
    if (c.exp >= n - 3) return 'survival';
    return 'stable';
  }
  function projectLabel(c) { return PROJECTS[c.proj || projectFor(c)] || 'Consolidation'; }

  /** End of season: manager records and reputations, retirements, projects, national-team generations. */
  function seasonEnd() {
    ensureAll();
    const projNews = [];
    Object.values(S.leagues).forEach(lg => {
      if (lg.youth) return;
      const t = Comp.sortedTable(lg.id); if (!t.length) return;
      t.forEach((row, i) => {
        const c = S.clubs[row.id], m = ensure(c.mgr, c), pos = i + 1;
        m.rec.w += row.w; m.rec.d += row.d; m.rec.l += row.l;
        m.rec.hist.push({ season: S.season, club: c.short, pos, exp: c.exp, tier: c.tier }); if (m.rec.hist.length > 14) m.rec.hist.shift();
        const over = c.exp - pos;
        m.rep = Math.round(clamp(m.rep + over * 0.6 + (pos === 1 ? 4 : 0) - (c.tier - 1) * 0.3, 20, 99));
        m.hot = over >= 4 || (pos === 1 && c.exp > 1) ? S.season : null;
        const before = c.proj;
        c.proj = projectFor(c, pos);
        if (c.tier === 1 && before && before !== c.proj && ['rebuild', 'cuts', 'youth', 'title'].includes(c.proj) && projNews.length < 4) projNews.push([c, before]);
      });
    });
    projNews.forEach(([c, before]) => Media.news({ type: 'world', cred: 'reliable', outlet: 'ledger', head: { rebuild: `${c.name} begin a rebuild`, cuts: `${c.name} must sell: cost-cutting summer ahead`, youth: `${c.name} hand the keys to the academy`, title: `${c.name} go for the title` }[c.proj], body: { rebuild: `An ageing squad and a ${Core.ordinal(c.exp)}-place billing: ${c.mgr.name} wants younger legs. Expect senior players to leave.`, cuts: `With the books in the red, ${c.name} need to raise money before they can spend any.`, youth: `${c.mgr.name}, a youth developer, will give academy players a pathway.`, title: `After last season, the board has backed ${c.mgr.name} to challenge at the top.` }[c.proj], tags: ['club:' + c.id] }));
    // old managers step away
    Object.values(S.clubs).forEach(c => { const m = c.mgr; if (m && m.age >= 67 && chance((m.age - 66) * 0.3)) { Media.news({ type: 'world', cred: 'confirmed', outlet: 'wire', head: `${m.name} retires from management`, body: `${m.name} (${m.age}) steps down at ${c.name}. ${cv(m)}`, tags: ['club:' + c.id] }); const old = m; appoint(c, 'retired'); if (S.user && S.user.club === c.id) Story.newManager(c, old.name); } });
    pool().forEach(m => m.age++);
    S.mgrPool = pool().filter(m => m.age < 70);
    generations();
  }

  /** National teams rise and fall with the players they produce. */
  function generations() {
    const byNat = {};
    Object.values(S.players).forEach(p => { if (!p.ret && p.club && !p.virt) (byNat[p.nat] = byNat[p.nat] || []).push(p.ca); });
    Object.values(S.nations).forEach(n => {
      const a = (byNat[n.code] || []).sort((x, y) => y - x).slice(0, 15);
      if (a.length < 11) return;
      const best = a.reduce((x, y) => x + y, 0) / a.length;
      const before = n.str;
      n.str = Math.round((n.str * 0.7 + (best + 3) * 0.3) * 10) / 10;
      if (n.str - before >= 1.2 && !n.genNews) { n.genNews = S.season; Media.news({ type: 'intl', cred: 'reliable', outlet: 'ledger', head: `Is this ${n.name}'s golden generation?`, body: `The best young players ${n.name} has produced in years are now regulars at their clubs.`, tags: [] }); }
      if (before - n.str >= 1.2) Media.news({ type: 'intl', cred: 'reliable', outlet: 'ledger', head: `${n.name} face a generational gap`, body: `Their stars are ageing and the next group is not ready.`, tags: [] });
    });
  }

  /** In the windows, clubs that must sell (cost-cutting, rebuilding) let senior players go to clubs that can pay. */
  function windowSales() {
    if (!Transfers.inWindow()) return;
    // clubs cutting costs or rebuilding sell, and so does any club with a player who has asked to leave
    const sellers = Object.values(S.clubs).filter(c => c.tier <= 2 && (c.proj === 'cuts' || c.proj === 'rebuild' || c.squad.some(id => S.players[id] && S.players[id].unhappy)));
    Core.shuffle(sellers).slice(0, 6).forEach(c => {
      const sq = c.squad.map(id => S.players[id]).filter(p => p && !p.inj);
      const target = sq.find(p => p.unhappy) || (c.proj === 'cuts' ? sq.sort((a, b) => b.wage - a.wage)[0] : sq.filter(p => p.age >= 29).sort((a, b) => b.ca - a.ca)[0]);
      if (!target || c.squad.length <= 18) return;
      const fee = World.value(target.ca, target.pa, target.age, c.tier, target.cend - S.season, target.form) * (c.proj === 'cuts' ? 0.8 : 1);
      const buyers = Object.values(S.clubs).filter(b => b.id !== c.id && b.proj !== 'cuts' && b.bal > fee * 1.6 && b.level >= target.ca - 6 && b.level <= target.ca + 4 && !(S.user && S.user.club === b.id && Data.POS_GROUP[S.user.pos] === Data.POS_GROUP[target.pos] && chance(0.5)));
      const b = pick(buyers); if (!b) return;
      move(target, c, b, Math.round(fee / 1e4) * 1e4, c.proj === 'cuts' ? 'sale' : 'rebuild');
    });
  }
  /** Move a generated player between clubs, with money, history and news. */
  function move(p, from, to, fee, why) {
    from.squad = from.squad.filter(x => x !== p.id); to.squad.push(p.id); p.club = to.id; p.joined = S.day; p.unhappy = 0;
    p.wage = World.wageFor(p.ca, to.country, to.tier); p.cend = S.season + ri(2, 4);
    from.bal += fee; to.bal -= fee;
    log({ p, from, to, fee, why });
    World.recalcStrength(from); World.recalcStrength(to);
    if (fee >= 1.5e7 || from.tier === 1 && to.tier === 1 && fee >= 5e6 || S.user && (S.user.club === from.id || S.user.club === to.id)) Media.news({ type: 'transfer', cred: 'confirmed', outlet: 'wire', head: `${to.name} sign ${p.fn} ${p.ln} from ${from.name}${fee ? ' for ' + money(fee) : ''}`, body: why === 'sale' ? `${from.name} needed the money. ${p.ln} (${p.age}) was their highest earner.` : why === 'rebuild' ? `Part of ${from.name}'s rebuild: ${p.ln} (${p.age}) moves on after ${p.t.a} games for clubs in his career.` : `${p.fn} ${p.ln} (${p.age}, ${p.pos}) completes his move.`, tags: ['player:' + p.id, 'club:' + to.id] });
    if (S.user && to.id === S.user.club && Data.POS_GROUP[p.pos] === Data.POS_GROUP[S.user.pos] && p.ca >= Player.overall() - 3) Story.newRival(p);
  }

  /** The transfer history: every move between clubs, kept for records (most recent 600). */
  function log(o) {
    S.hist = S.hist || {};
    const h = S.hist.transfers = S.hist.transfers || [];
    const e = { season: S.season, day: S.day, pid: o.p ? o.p.id : 'U', name: o.p ? o.p.fn + ' ' + o.p.ln : S.user.fn + ' ' + S.user.ln, age: o.p ? o.p.age : Player.age(), from: o.from ? o.from.name : '\u2014', to: o.to.name, fee: o.fee || 0, why: o.why || '' };
    h.push(e); if (h.length > 600) h.shift();
    const rec = S.hist.recordFee || null;
    if (e.fee > 0 && (!rec || e.fee > rec.fee)) {
      S.hist.recordFee = e;
      if (rec) Media.news({ type: 'transfer', cred: 'confirmed', outlet: 'ledger', head: `World record: ${e.name} moves for ${money(e.fee)}`, body: `The fee beats ${rec.name}'s ${money(rec.fee)} move to ${rec.to} in ${Core.seasonLabel(rec.season)}.`, tags: [] });
    }
    if (o.p) { o.p.moves = o.p.moves || []; o.p.moves.push({ season: S.season, from: e.from, to: e.to, fee: e.fee }); }
  }

  return { TAC, PROJECTS, ensure, ensureAll, appoint, cv, projectFor, projectLabel, seasonEnd, windowSales, move, log, generations };
})();
