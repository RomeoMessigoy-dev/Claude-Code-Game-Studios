// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does living the week feel like a living football world that keeps producing stories?
// Date: 2026-12-21
// The football world: nations, leagues, clubs, NPC players and managers; its generation,
// valuation, and how it keeps living (development, ageing, retirements, sackings, takeovers).
'use strict';

const World = (() => {
  const { rng, r, ri, pick, chance, gauss, clamp, wpick, shuffle } = Core;
  const TIER_DROP = [0, 0, 8, 14, 21, 29];       // ability below tier 1, by tier
  const SQUAD = ['GK','GK','CB','CB','CB','CB','RB','RB','LB','LB','CDM','CDM','CM','CM','CM','CAM','RW','RW','LW','LW','ST','ST'];

  function nation(code) { return S.nations[code]; }
  function club(id) { return S.clubs[id]; }
  function player(id) { return id === 'U' ? null : S.players[id]; }
  function league(id) { return S.leagues[id]; }

  /** A random name from a nation's name group. */
  function personName(nat) {
    const g = Data.NAMES[S.nations[nat] ? S.nations[nat].grp : 'en'] || Data.NAMES.en;
    return { fn: pick(g.f), ln: pick(g.l) };
  }
  /** A woman's name for the user's family and friends. */
  function womanName(nat) {
    const grp = S.nations[nat] ? S.nations[nat].grp : 'en';
    return { fn: pick(Data.FNAMES[grp] || Data.FNAMES.en), ln: personName(nat).ln };
  }
  /** Nationality for a generated player at a club in a country/tier. */
  function natFor(country, tier) {
    const localShare = country === 'KSA' ? 0.55 : country === 'USA' ? 0.6 : tier >= 3 ? 0.93 : tier === 2 ? 0.8 : 0.62;
    if (chance(localShare)) return Data.NAT_OF_LEAGUE[country];
    return wpick(Data.NATIONS, n => Math.pow(n[3] - 55, 2)) [0];
  }

  /** Market value in euros. */
  function value(ca, pa, age, tier, yearsLeft, form) {
    let v = 1e6 * Math.pow(1.18, ca - 60);
    if (age <= 21) v *= 1 + Math.max(0, pa - ca) / 22; else if (age <= 27) v *= 1 + Math.max(0, pa - ca) / 40;
    else if (age <= 30) v *= 0.75; else if (age <= 32) v *= 0.45; else v *= 0.2;
    v *= [1, 1, 0.8, 0.6, 0.35, 0.15][tier] || 1;
    v *= clamp(0.35 + 0.25 * yearsLeft, 0.35, 1.2);
    v *= clamp(0.8 + (form - 6.5) * 0.25, 0.6, 1.4);
    return Math.round(v / 1e4) * 1e4;
  }
  /** Fair weekly wage in euros for an ability in a league country and tier. */
  function wageFor(ca, country, tier) {
    const w = 120 * Math.pow(1.2, ca - 50) * Data.LEAGUES[country].wage * (tier >= 4 ? 0.6 : 1);
    return Math.max(tier >= 5 ? 0 : 60, Math.round(w / 10) * 10);
  }

  function newPlayer(o) {
    const id = 'p' + (S.pid = (S.pid || 0) + 1).toString(36);
    const nm = personName(o.nat);
    const p = { id, fn: nm.fn, ln: nm.ln, nat: o.nat, age: o.age, pos: o.pos, ca: Math.round(o.ca), pa: Math.round(Math.max(o.ca, o.pa)),
      club: o.club || null, cend: o.cend || S.season + ri(0, 4), pers: pick(Data.PERSONALITIES), form: 6.5, inj: 0,
      s: { a: 0, g: 0, as: 0, r: 0, cs: 0 }, t: { a: 0, g: 0, as: 0 }, caps: 0, ig: 0, virt: o.virt || 0, yth: o.yth || 0, born: Core.dateOf(S.day || 0).y - o.age };
    const c = o.club ? S.clubs[o.club] : null;
    p.wage = c ? wageFor(p.ca, c.country, c.tier) : wageFor(p.ca, 'ESP', 1);
    Dev.identity(p);
    S.players[id] = p;
    return p;
  }

  function makeClubName(country, city, used) {
    const L = Data.LEAGUES[country];
    for (let k = 0; k < 40; k++) {
      const n = Core.fill(pick(L.pat), { c: city });
      if (!used.has(n) && !Data.BLOCKED.includes(n) && !Clubs.NAMES.has(n)) { used.add(n); return n; }
    }
    const n = city + ' ' + ri(1900, 1990); used.add(n); return n;
  }
  const PALETTE = ['#c8102e','#1d3b8f','#0b6e3d','#f1bf00','#6a1b9a','#111111','#ffffff','#f36c21','#5cbfeb','#8a1538','#00a19a','#d4a017','#2e7d32','#283593','#b71c1c','#ff7043'];
  function stadiumName(country, city, clubName) {
    const sur = personName(Data.NAT_OF_LEAGUE[country]).ln;
    const pats = { ENG: ['{c} Park','{s} Road','The {s} Ground','{c} Lane','{s} Stadium'], ESP: ['Estadio {s}','Campo de {c}','Estadio Municipal de {c}'], GER: ['{c}-Arena','{s}-Stadion','Waldstadion {c}'],
      ITA: ['Stadio {s}','Stadio Comunale di {c}','Arena {c}'], FRA: ['Stade {s}','Stade Municipal de {c}','Parc de {c}'], POR: ['Estádio {s}','Estádio Municipal de {c}'],
      NED: ['{c} Stadion','{s} Park','De {s}kuip'], BRA: ['Estádio {s}','Arena {c}'], ARG: ['Estadio {s}','Cancha de {c}'], USA: ['{c} Stadium','{s} Field','{c} Sports Park'], KSA: ['{c} Sports City','King {s} Stadium'] };
    return Core.fill(pick(pats[country] || ['{c} Stadium']), { c: city, s: sur });
  }

  /** Make one club with its squad. quality: offset from the tier's average ability.
   *  real: a row of Clubs.REAL, for a real top-division club (name, colours, stadium, founding). */
  function makeClub(country, tier, lgId, city, used, quality, real) {
    const id = 'c' + (S.cid = (S.cid || 0) + 1).toString(36);
    const L = Data.LEAGUES[country];
    const level = L.avg - TIER_DROP[tier] + quality;
    const name = real ? real[0] : makeClubName(country, city, used);
    if (real) used.add(name);
    const cols = real ? [real[3], real[4]] : shuffle(PALETTE.slice()).slice(0, 2);
    const rep = clamp(Math.round((level - 35) * 1.6 + L.prestige * 10), 1, 100);
    const style = pick(Data.STYLES);
    const mgrNat = chance(0.65) ? Data.NAT_OF_LEAGUE[country] : pick(Data.NATIONS)[0];
    const mn = personName(mgrNat);
    const c = { id, name, short: name.replace(/^(FC|AC|AS|SC|CD|UD|SD|US|SS|GD|VV|SV|TSV|VfB|VfL|EA|CF|AFC|1\. FC|Club|Club Atlético|Deportivo|Sportivo|Racing|Sporting|Atlético|Unión|União|Union|Olympique|Stade|Eintracht|Fortuna|Viktoria|Rot-Weiss|Virtus|Polisportiva|Real Vicus|Vitória|Esporte Clube|Sport|América|Clube|Associação|Gimnasia de|Estudiantes de|Defensores de|Sparta|Achilles|Quick|Al-\w+) /, '').replace(/ (United|City|Town|Rovers|Athletic|Albion|Wanderers|County|Borough|Rangers|Corinthians|CF|Calcio|EC|FC|SC|Club|Breakers|Pioneers|Mariners|Stars|’07)$/, ''),
      city, country, tier, lg: lgId, level, rep, col: cols, crest: ri(0, 4), pat: ri(0, 4),
      stadium: real ? { name: real[5], cap: real[6] } : { name: stadiumName(country, city, name), cap: Math.round(clamp((level - 30) * (level - 30) * 22 * (tier === 1 ? 1 : 0.6), 800, 82000) / 100) * 100 },
      fac: clamp(Math.round((level - 40) / 5 + r(-1, 1)), 1, 10), youthFac: clamp(Math.round((level - 40) / 5 + r(-2, 2)), 1, 10),
      bal: Math.round(Math.pow(1.17, level - 50) * 2e5 * L.wage * (0.6 + rng())), owner: pick(Data.OWNERS), sd: (o => o.fn + ' ' + o.ln)(personName(Data.NAT_OF_LEAGUE[country])),
      founded: real ? real[7] : ri(1870, 1975), real: real ? 1 : 0, titles: { league: 0, cup: 0, cont: 0 }, rivals: [], style, fans: 60, squad: [], youth: [],
      mgr: { name: mn.fn + ' ' + mn.ln, nat: mgrNat, age: ri(38, 66), style, form: pick(Data.STYLE_FORM[style]), type: pick(Data.MANAGER_TYPES), job: 65, since: S.season },
      chem: 60, exp: 10, morale: 60, str: level };
    if (real) c.short = real[1];
    S.clubs[id] = c;
    // the real players of a real club first; generated players fill the positions they leave open
    const reals = real && typeof Real !== 'undefined' ? Real.squad(country, name) : null;
    const left = reals ? reals.slice() : [];
    if (reals) reals.forEach(rp => {
      const pa = rp.age <= 20 ? rp.ovr + Math.abs(gauss(9, 4)) : rp.age <= 23 ? rp.ovr + Math.abs(gauss(4, 2.5)) : rp.age <= 27 ? rp.ovr + r(0, 2) : rp.ovr;
      const p = newPlayer({ nat: S.nations[rp.nat] ? rp.nat : Data.NAT_OF_LEAGUE[country], age: rp.age, pos: rp.pos, ca: rp.ovr, pa: Math.min(97, pa), club: id, cend: S.season + ri(1, 4) });
      p.fn = rp.fn; p.ln = rp.ln; p.real = 1;
      Real.seedCareer(p);
    });
    if (reals) c.squad = Object.values(S.players).filter(p => p.club === id).map(p => p.id);
    SQUAD.forEach((pos, i) => {
      if (reals) { const k = left.findIndex(x => x.pos === pos); if (k >= 0) { left.splice(k, 1); return; } }
      const age = clamp(Math.round(gauss(26, 4.2)), 17, 36);
      const starter = (i % 2 === 0 || pos === 'CB' && i < 4 || pos === 'CM' && i < 14);
      const ca = clamp(level + (starter && !reals ? 2 : -3) + gauss(0, 3.2) - (age < 21 ? 5 : 0) - (age > 32 ? 2 : 0) - (reals ? 2 : 0), 25, 94);
      const pa = age <= 20 ? ca + Math.abs(gauss(10, 7)) : age <= 24 ? ca + Math.abs(gauss(4, 3)) : ca + r(0, 1);
      const p = newPlayer({ nat: natFor(country, tier), age, pos, ca, pa: Math.min(99, pa), club: id });
      c.squad.push(p.id);
    });
    // a little real-world texture: titles for big clubs
    if (tier === 1) { c.titles.league = Math.max(0, Math.round(gauss((level - L.avg + 4) * 1.4, 2))); c.titles.cup = Math.max(0, Math.round(gauss((level - L.avg + 4) * 1.2, 2))); c.titles.cont = level > L.avg + 5 ? ri(0, 3) : 0; }
    return c;
  }

  /** Build a league of clubs for a country and tier. */
  function makeLeague(country, tier, size) {
    const L = Data.LEAGUES[country];
    const id = country + tier;
    const name = tier === 1 ? L.top : L.lower[tier - 2];
    const lg = { id, country, tier, name, clubs: [], table: {}, hist: [] };
    S.leagues[id] = lg;
    const cities = shuffle(L.cities.slice());
    const used = S._usedNames;
    const real = tier === 1 && Clubs.REAL[country];
    if (real) {
      // the real clubs of the top division, each a little above or below its usual strength this year
      real.forEach(row => { const c = makeClub(country, 1, id, row[2], used, row[8] + gauss(0, 1.2), row); lg.clubs.push(c.id); });
      size = 0;
    }
    for (let i = 0; i < size; i++) {
      const quality = tier === 1 ? (7.5 - i * (14 / size)) + gauss(0, 1.2) : (5 - i * (10 / size)) + gauss(0, 1.2);
      const city = i < cities.length ? cities[i] : cities[i % cities.length];
      const c = makeClub(country, tier, id, city, used, quality);
      lg.clubs.push(c.id);
    }
    // rivals: same city first, then the closest club in level
    lg.clubs.forEach(cid => {
      const c = S.clubs[cid];
      const same = lg.clubs.filter(o => o !== cid && S.clubs[o].city === c.city);
      if (same.length) c.rivals = same.slice(0, 2);
      else { const near = lg.clubs.filter(o => o !== cid).sort((a, b) => Math.abs(S.clubs[a].level - c.level) - Math.abs(S.clubs[b].level - c.level)); c.rivals = [near[ri(0, 2)]]; }
    });
    return lg;
  }

  /** Each nation gets a pool of players who play outside the simulated leagues. */
  function makeVirtualPool(code) {
    const n = S.nations[code];
    n.pool = [];
    const pos = ['GK','GK','GK','CB','CB','CB','CB','RB','LB','RB','LB','CDM','CM','CM','CM','CAM','RW','LW','RW','LW','ST','ST','ST'];
    pos.forEach(p => {
      const age = clamp(Math.round(gauss(26, 4)), 18, 35);
      const ca = clamp(n.str - 9 + gauss(0, 4), 40, 90);
      const pl = newPlayer({ nat: code, age, pos: p, ca, pa: ca + (age < 23 ? r(2, 10) : 0), club: null, virt: 1 });
      n.pool.push(pl.id);
    });
  }

  function makeYouthLeague(country, want) {
    // Academy league: the U18 sides of the country's top two tiers. A club the player chose always takes part.
    let top = shuffle(S.leagues[country + '1'].clubs.slice());
    const wid = want && top.find(id => S.clubs[id].name === want);
    if (wid) top = [wid].concat(top.filter(id => id !== wid));
    const clubs = top.slice(0, 8).concat(shuffle((S.leagues[country + '2'] || { clubs: [] }).clubs.slice()).slice(0, 4));
    const lg = { id: country + 'Y', country, tier: 9, name: Data.LEAGUES[country].top + ' U18 Academy League', clubs, table: {}, hist: [], youth: true };
    S.leagues[lg.id] = lg;
    clubs.forEach(cid => {
      const c = S.clubs[cid];
      c.youth = [];
      SQUAD.slice(0, 18).forEach(pos => {
        const age = ri(15, 18);
        const ca = clamp(c.level - 36 + gauss(0, 4) + (age - 16) * 2.5 + c.youthFac * 0.5, 25, 62);
        const pa = clamp(ca + Math.abs(gauss(22, 9)), ca, 96);
        const p = newPlayer({ nat: natFor(country, 3), age, pos, ca, pa, club: cid, yth: 1 });
        p.wage = 0; c.youth.push(p.id);
      });
    });
  }

  /** Careers saved before a nation was added: add it, with a coach and a pool of players abroad. */
  function ensureNations() {
    Data.NATIONS.forEach(([code, name, cont, str, grp, col]) => {
      if (S.nations[code]) return;
      S.nations[code] = { code, name, cont, str, grp, col, coach: null, pts: 0, hist: [] };
      const nm = personName(code); S.nations[code].coach = { name: nm.fn + ' ' + nm.ln, age: ri(45, 68), style: pick(Data.STYLES), since: S.season, job: 70 };
      makeVirtualPool(code);
    });
  }

  /** Generate the whole world for a new career. */
  function generate(opts) {
    S.nations = {}; S.leagues = {}; S.clubs = {}; S.players = {}; S._usedNames = new Set();
    Data.NATIONS.forEach(([code, name, cont, str, grp, col]) => {
      S.nations[code] = { code, name, cont, str, grp, col, coach: null, pts: 0, hist: [] };
    });
    Data.NATIONS.forEach(n => { const c = S.nations[n[0]]; const nm = personName(c.code); c.coach = { name: nm.fn + ' ' + nm.ln, age: ri(45, 68), style: pick(Data.STYLES), since: S.season, job: 70 }; });
    Data.LEAGUE_ORDER.forEach(cc => makeLeague(cc, 1, Data.LEAGUES[cc].size));
    const sc = opts.country;
    const lowerSizes = [0, 0, 18, 16, 16, 14];
    for (let t = 2; t <= 5; t++) makeLeague(sc, t, lowerSizes[t]);
    if (opts.stage === 'youth') makeYouthLeague(sc, opts.club);
    Data.NATIONS.forEach(n => makeVirtualPool(n[0]));
    delete S._usedNames;
    Object.values(S.clubs).forEach(c => { recalcStrength(c); });
    setExpectations();
  }

  /** Strength of a club's best XI (cached on the club). */
  function recalcStrength(c) {
    const ps = c.squad.map(id => id === 'U' ? { ca: Player.overall(), pos: S.user.pos, inj: S.user.inj ? 1 : 0 } : S.players[id]).filter(p => p && !p.inj);
    const by = { GK: [], DEF: [], MID: [], ATT: [] };
    ps.forEach(p => by[Data.POS_GROUP[p.pos]].push(p.ca));
    Object.values(by).forEach(a => a.sort((x, y) => y - x));
    const take = (a, n) => { const s = a.slice(0, n); while (s.length < n) s.push(30); return s; };
    const all = take(by.GK, 1).concat(take(by.DEF, 4), take(by.MID, 3), take(by.ATT, 3));
    const avg = all.reduce((a, b) => a + b, 0) / 11;
    c.str = avg + (c.morale - 60) * 0.03 + (c.chem - 60) * 0.02;
    c.lines = { gk: take(by.GK, 1)[0], def: avg4(take(by.DEF, 4)), mid: avg4(take(by.MID, 3)), att: avg4(take(by.ATT, 3)) };
    return c.str;
  }
  const avg4 = a => a.reduce((x, y) => x + y, 0) / a.length;

  function setExpectations() {
    Object.values(S.leagues).forEach(lg => {
      const sorted = lg.clubs.slice().sort((a, b) => S.clubs[b].str - S.clubs[a].str);
      sorted.forEach((cid, i) => { S.clubs[cid].exp = i + 1; });
    });
  }

  /** Monthly development and ageing for NPCs. */
  function monthly() {
    Object.values(S.players).forEach(p => {
      if (p.ret) return;
      if (Dev.npcMonthly(p) === 'breakout') breakout(p);
    });
    Object.values(S.clubs).forEach(recalcStrength);
    clubFinances();
    Living.windowSales();
  }

  /** A young player breaks into his club's best: once in a career, it becomes news when the club matters. */
  function breakout(p) {
    const c = S.clubs[p.club]; if (!c || c.tier > 2) return;
    const u = S.user;
    if (u && u.club === c.id && !u.youth && Data.POS_GROUP[p.pos] === Data.POS_GROUP[u.pos]) {
      if (!u.rivalId || !S.players[u.rivalId] || S.players[u.rivalId].club !== c.id) u.rivalId = p.id;
      Inbox.add({ from: 'Dressing room', subj: `${p.fn} ${p.ln} is pushing for a place`, body: `${p.ln} (${p.age}, ${p.pos}) has come through this season and the manager has noticed. Your position is not as safe as it was.` });
    }
    if (c.tier === 1 || chance(0.3)) Media.news({ type: 'world', cred: 'confirmed', outlet: 'goalmouth', head: `${p.fn} ${p.ln}, ${p.age}, is ${c.short}'s breakthrough story`, body: `${p.s.a} appearances this season and a place in the side: the ${p.style ? p.style.toLowerCase() : p.pos} has become one of ${c.name}'s first names on the team sheet.`, tags: ['player:' + p.id, 'club:' + c.id] });
  }

  /** Monthly club money: gate, TV, commercial in; wages out. Trouble becomes news. */
  function clubFinances() {
    Object.values(S.clubs).forEach(c => {
      const L = Data.LEAGUES[c.country];
      const gate = c.stadium.cap * 0.85 * (c.tier === 1 ? 45 : 18) * 2;
      const tv = (c.tier === 1 ? 6e6 : c.tier === 2 ? 1.2e6 : 1.5e5) * L.wage / 12 * (c.tier === 1 ? 2 : 1);
      const com = Math.pow(1.15, c.level - 50) * 4e4 * L.wage;
      const wages = c.squad.reduce((s, id) => s + (id === 'U' ? (S.user.contract ? S.user.contract.wage : 0) : (S.players[id] ? S.players[id].wage : 0)), 0) * 4.33;
      c.bal = Math.round(c.bal + gate + tv + com - wages * 1.1);
      if (c.bal < -3e7 * L.wage && !c.trouble) {
        c.trouble = 1;
        Media.news({ type: 'world', cred: 'reliable', outlet: 'ledger', head: `${c.name} in financial trouble as debts mount`, body: `${c.name} are said to be struggling to meet wage bills. The ${c.owner.toLowerCase()} that owns the club is under pressure to sell or inject funds. A fire sale of senior players is possible in the next window.`, tags: ['club:' + c.id] });
        Story.clubTrouble && Story.clubTrouble(c);
      }
    });
  }

  /** Weekly: managers under pressure may be sacked; rare takeovers. */
  function weekly() {
    const day = S.day;
    Object.values(S.leagues).forEach(lg => {
      if (lg.youth) return;
      const table = Comp.sortedTable(lg.id);
      if (!table.length || table[0].p < 6) return;
      table.forEach((row, i) => {
        const c = S.clubs[row.id];
        const pressure = (i + 1) - c.exp - 3;
        if (pressure > 0) c.mgr.job -= pressure * 0.8; else c.mgr.job = Math.min(90, c.mgr.job + 0.6);
        if (c.mgr.job < 25 && chance(T.managerSackPressure * Math.max(1, pressure))) sackManager(c, i + 1);
      });
      // surprise title race story, once per season
      const leader = table[0];
      if (leader && leader.p >= 18 && S.clubs[leader.id].exp >= 7 && !lg.surprise) {
        lg.surprise = S.season;
        Media.news({ type: 'world', cred: 'confirmed', outlet: 'ledger', head: `Surprise title race: ${S.clubs[leader.id].name} top the ${lg.name}`, body: `Tipped for ${Core.ordinal(S.clubs[leader.id].exp)} before the season, ${S.clubs[leader.id].name} lead the table after ${leader.p} games. ${S.clubs[leader.id].mgr.name}'s ${S.clubs[leader.id].mgr.style.toLowerCase()} side has ${leader.pts} points.`, tags: ['club:' + leader.id] });
      }
    });
    if (chance(0.03)) takeover();
  }

  function sackManager(c, pos) {
    const old = c.mgr.name;
    Living.appoint(c, 'sacked');
    const style = c.mgr.style;
    Media.news({ type: 'world', cred: 'confirmed', outlet: 'wire', head: `${c.name} sack ${old}`, body: `With ${c.name} ${Core.ordinal(pos)} in the table, the board has dismissed ${old}. ${c.mgr.name} (${c.mgr.age}) arrives with a ${style.toLowerCase()} philosophy and a preference for ${c.mgr.form}. ${Living.cv(c.mgr)}`, tags: ['club:' + c.id] });
    if (S.user && S.user.club === c.id) Story.newManager(c, old);
  }

  function takeover() {
    const cands = Object.values(S.clubs).filter(c => c.tier <= 2);
    const c = cands.find(x => x.trouble) || pick(cands);
    const old = c.owner;
    c.owner = pick(Data.OWNERS.filter(o => o !== old));
    c.bal += Math.round(r(2e7, 1.5e8) * Data.LEAGUES[c.country].wage);
    c.trouble = 0;
    Media.news({ type: 'world', cred: 'confirmed', outlet: 'ledger', head: `${c.name} completes takeover by ${c.owner.toLowerCase()}`, body: `The ${old.toLowerCase()} has sold ${c.name}. The new owners promise investment in the squad and the ${c.stadium.name}.`, tags: ['club:' + c.id] });
    if (S.user && S.user.club === c.id) Inbox.add({ from: c.sd + ' (Sporting Director)', subj: 'New owners at the club', body: `The club has been bought by a ${c.owner.toLowerCase()}. Expect a bigger transfer budget and higher expectations.` });
  }

  /** End of season: ageing, retirements, youth intake, contract expiry. */
  function seasonRoll() {
    const retired = [];
    Object.values(S.players).forEach(p => {
      if (p.ret) return;
      Dev.npcSeasonDrift(p);
      p.age++;
      const old = p.age >= 33 && chance((p.age - 32) * 0.22) || p.age >= 30 && p.ca < 45 && chance(0.3) || p.age >= 39;
      if (old) { p.ret = 1; retired.push(p); }
    });
    // keep save size sane: remove retired nobodies, keep notable ones for records
    retired.forEach(p => {
      const c = p.club && S.clubs[p.club];
      if (c) { c.squad = c.squad.filter(x => x !== p.id); c.youth = c.youth.filter(x => x !== p.id); }
      if (p.virt) { const n = S.nations[p.nat]; n.pool = n.pool.filter(x => x !== p.id); }
      if (p.t.g >= 120 || p.caps >= 80) Media.news({ type: 'world', cred: 'confirmed', outlet: 'wire', head: `Veteran ${p.fn} ${p.ln} retires`, body: `${p.fn} ${p.ln} (${p.age}) hangs up his boots after ${p.t.a} appearances and ${p.t.g} goals${p.caps ? `, with ${p.caps} caps for ${S.nations[p.nat].name}` : ''}.`, tags: [] });
      if (!Legacy.keep(p) && !(S.user && S.user.rivalId === p.id)) delete S.players[p.id];
      else p.club = null;
    });
    // refill squads with youth intake and free agents
    Object.values(S.clubs).forEach(c => {
      const need = 22 - c.squad.length;
      for (let i = 0; i < need; i++) {
        const posCount = {}; c.squad.forEach(id => { const pl = id === 'U' ? { pos: S.user.pos } : S.players[id]; if (pl) posCount[pl.pos] = (posCount[pl.pos] || 0) + 1; });
        const pos = SQUAD.find(p => (posCount[p] || 0) < SQUAD.filter(x => x === p).length) || pick(SQUAD);
        const age = ri(17, 19);
        const ca = clamp(c.level - 14 + gauss(0, 4) + c.youthFac * 0.5, 30, 80);
        let pa = clamp(ca + Math.abs(gauss(14, 8)) + c.youthFac * 0.4, ca, 97);
        const wonder = chance(0.012);
        if (wonder) pa = clamp(r(88, 96), ca, 97);
        const p = newPlayer({ nat: natFor(c.country, c.tier), age, pos, ca: wonder ? Math.max(ca, c.level - 6) : ca, pa, club: c.id });
        c.squad.push(p.id);
        if (wonder && c.tier <= 2) Media.news({ type: 'world', cred: 'reliable', outlet: 'goalmouth', head: `${c.name} promote wonderkid ${p.fn} ${p.ln} (${age})`, body: `Scouts across Europe are already watching ${p.fn} ${p.ln}, a ${age}-year-old ${p.pos} from ${S.nations[p.nat].name} the ${c.name} academy rates as its best prospect in a generation.`, tags: ['player:' + p.id] });
      }
      c.squad.forEach(id => { const p = S.players[id]; if (p && p.cend < S.season) p.cend = S.season + ri(1, 3); });
      c.mgr.age++;
    });
    Object.values(S.nations).forEach(n => {
      while (n.pool.length < 23) {
        const pos = pick(['GK','CB','CB','RB','LB','CM','CM','CDM','CAM','RW','LW','ST']);
        const ca = clamp(n.str - 9 + gauss(0, 4), 40, 90);
        const pl = newPlayer({ nat: n.code, age: ri(19, 24), pos, ca, pa: ca + r(2, 8), club: null, virt: 1 });
        n.pool.push(pl.id);
      }
    });
    Object.values(S.clubs).forEach(c => { c.trouble = c.bal < 0 ? 1 : 0; recalcStrength(c); });
  }

  /** Free agents are NPCs without a club who are not virtual national-pool players. */
  function playerClubName(p) { return p.club ? S.clubs[p.club].name : p.virt ? 'Overseas club' : 'Free agent'; }

  return { generate, ensureNations, makeClub, value, wageFor, recalcStrength, setExpectations, monthly, weekly, seasonRoll, sackManager,
    nation, club, player, league, personName, womanName, playerClubName, newPlayer, TIER_DROP };
})();
