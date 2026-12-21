// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does living the week feel like a living football world that keeps producing stories?
// Date: 2026-12-21
// Transfers and contracts: valuation, club interest, bids, rumours, personal terms negotiation,
// medicals, hijacks, deadline day, loans, extensions, free agency, agents, and AI-to-AI moves.
'use strict';

const Transfers = (() => {
  const { pick, chance, ri, r, clamp, dayOf, money } = Core;
  const AGENT_STYLES = {
    Aggressive: { ask: 1.15, patience: 0.7, interest: 1.05, desc: 'Pushes for every euro. Clubs lose patience faster.' },
    Connected: { ask: 1.0, patience: 1.0, interest: 1.25, desc: 'Knows every sporting director. More clubs hear about you.' },
    Loyal: { ask: 0.97, patience: 1.2, interest: 0.95, desc: 'Puts your career first, takes a smaller cut.' },
    'Media-savvy': { ask: 1.05, patience: 1.0, interest: 1.05, desc: 'Plants stories and grows your profile. Boosts sponsor interest.' },
    Rookie: { ask: 0.9, patience: 1.1, interest: 0.85, desc: 'Cheap and eager, but few contacts.' },
  };

  function init() {
    S.transfer = { interest: {}, bids: [], saga: null, neg: null, agents: makeAgents(), agent: null, hist: [], listed: 0 };
  }
  function makeAgents() {
    const st = Object.keys(AGENT_STYLES);
    return st.map((s, i) => { const nm = World.personName(pick(['ENG','ESP','POR','ITA','FRA','NED','GER'])); return { id: 'a' + i, name: nm.fn + ' ' + nm.ln, style: s, fee: s === 'Rookie' ? 0.04 : s === 'Loyal' ? 0.05 : s === 'Aggressive' ? 0.1 : 0.08, minFame: s === 'Rookie' ? 0 : s === 'Loyal' ? 2 : s === 'Connected' ? 15 : 10, rel: 50, ambition: pick(['Wants a superstar client','Building a stable of young talent','Close to clubs in Spain','Expanding into the Saudi market','Old-school, values loyalty']) }; });
  }
  const agent = () => S.transfer.agent ? S.transfer.agents.find(a => a.id === S.transfer.agent) : null;
  const astyle = () => agent() ? AGENT_STYLES[agent().style] : { ask: 0.85, patience: 1, interest: 0.7 };

  function inWindow(day) { const t = Core.dateOf(day == null ? S.day : day); return t.m === 7 || t.m === 8 || t.m === 1; }
  function deadlineDay() { const t = Core.dateOf(S.day); return (t.m === 8 && t.d === 31) || (t.m === 1 && t.d === 31); }

  /** The user's market value. */
  function userValue() {
    const u = S.user, c = S.clubs[u.club];
    const yl = u.contract ? u.contract.end - S.season : 0;
    const pr = Player.potentialRange();
    let v = World.value(Player.overall(), (pr[0] + pr[1]) / 2, Player.age(), c ? c.tier : 3, yl, Player.form());
    v *= 1 + Math.min(u.fame, 90) / 300;
    const badInj = u.injHist.filter(i => i.days > 40 && S.season - i.season <= 2).length;
    v *= Math.pow(0.88, badInj);
    return Math.round(v / 1e4) * 1e4;
  }
  function seasonStats() { const s = S.user.season; return { apps: s.apps, gpg: s.apps ? (s.goals + s.assists) / s.apps : 0, avg: s.apps ? s.ratingSum / s.apps : 0 }; }

  /** How much a club wants the user (0..1), with reasons. */
  function evaluate(club) {
    const u = S.user, ovr = Player.overall(), age = Player.age();
    if (club.id === u.club) return { score: 0 };
    const grp = Data.POS_GROUP[u.pos];
    const starters = club.squad.map(id => S.players[id]).filter(p => p && Data.POS_GROUP[p.pos] === grp).sort((a, b) => b.ca - a.ca).slice(0, grp === 'DEF' ? 4 : grp === 'GK' ? 1 : 3);
    const weakest = starters.length ? starters[starters.length - 1].ca : 40;
    const need = clamp((ovr - weakest + 4) / 10, 0, 1);
    const fitLevel = clamp(1 - Math.abs(ovr - (club.level + 1)) / 12, 0, 1);
    const pr = Player.potentialRange();
    const youth = age <= 21 ? clamp(((pr[0] + pr[1]) / 2 - ovr) / 15, 0, 0.6) : age >= 31 ? -0.2 : 0;
    const st = seasonStats();
    const perf = clamp((st.avg - 6.5) * 0.35 + (grp === 'ATT' ? st.gpg * 0.4 : st.gpg * 0.6), -0.2, 0.5) * clamp(st.apps / 10, 0, 1);
    const formF = (Player.form() - 6.6) * 0.15;
    const inj = -0.08 * u.injHist.filter(i => i.days > 40 && S.season - i.season <= 2).length - (u.inj ? 0.2 : 0);
    const tact = Match.styleFit(u.style, club.mgr.style) === 1 ? 0.08 : 0;
    const val = userValue();
    const afford = club.bal * 0.5 > val ? 0.1 : club.bal * 1.2 > val ? 0 : -0.35;
    const bigger = club.level > (S.clubs[u.club] ? S.clubs[u.club].level : 0) + 2 ? 0.05 : 0;
    const score = clamp((need * 0.35 + fitLevel * 0.35 + youth + perf + formF + inj + tact + afford + bigger) * astyle().interest, 0, 1);
    return { score, need, fitLevel, perf, afford, val };
  }

  /** Monthly scan: which clubs are watching? Rumours follow real interest. */
  function scan() {
    const u = S.user;
    if (!u.club || u.youth) return;
    const ti = S.transfer.interest;
    const cands = Object.values(S.clubs).filter(c => c.id !== u.club && Math.abs(c.level - Player.overall()) < 12);
    cands.forEach(c => {
      const ev = evaluate(c);
      const prev = ti[c.id] || 0;
      const now = prev * 0.6 + ev.score * 0.4 + (S.transfer.listed ? 0.05 : 0);
      if (now > 0.3) ti[c.id] = Math.round(now * 1000) / 1000; else delete ti[c.id];
    });
    const top = Object.entries(ti).sort((a, b) => b[1] - a[1]).slice(0, 6);
    Object.keys(ti).forEach(k => { if (!top.find(t => t[0] === k)) delete ti[k]; });
    // rumours: only for real interest, credibility tied to the outlet and the interest level
    if (top.length && (u.fame >= 4 || seasonStats().avg > 7)) {
      const [cid, sc] = top[0];
      if (sc > T.interestThreshold - 0.15 && chance(0.6)) {
        const o = sc > T.interestThreshold ? pick(['goalmouth','ledger','wire']) : pick(['touch','goalmouth','dugout']);
        const club = S.clubs[cid];
        const cred = sc > T.interestThreshold + 0.1 ? 'reliable' : 'rumour';
        Media.news({ type: 'transfer', cred, outlet: o, head: pick([`${club.name} monitoring ${u.ln}`, `${club.name} scouts watch ${u.ln} again`, `${u.ln} on ${club.name}\u2019s shortlist`, `Transfer rumours intensify: ${club.name} eye ${u.ln}`]), body: `${club.name} (${S.leagues[club.lg].name}) are said to be tracking ${u.fn} ${u.ln}. ${cred === 'rumour' ? 'Other sources are more cautious.' : 'Sporting director ' + club.sd + ' has watched him in person.'}`, tags: ['user', 'transfer'], story: 'int-' + cid + '-' + S.season });
        if (!S.transfer.saga || S.transfer.saga.club !== cid) S.transfer.saga = { club: cid, heat: 20, start: S.day };
        else S.transfer.saga.heat += 10;
        Social.reactTo('transfer', 'rumour');
      }
      // a tabloid sometimes invents interest; it is labelled speculation and later denied
      if (chance(0.12) && u.fame >= 15) {
        const fake = pick(Object.values(S.clubs).filter(c => c.tier === 1 && c.level > Player.overall() + 4 && !ti[c.id]));
        if (fake) { const sid = 'fake-' + fake.id + '-' + S.day; Media.news({ type: 'transfer', cred: 'speculation', outlet: 'touch', head: `EXCLUSIVE: ${fake.name} ready to swoop for ${u.ln}`, body: `The Daily Touchline understands ${fake.name} are preparing a bid. No other outlet has reported this.`, tags: ['user', 'transfer'], story: sid }); Story.schedule({ kind: 'denial', day: S.day + ri(3, 10), club: fake.id, story: sid }); }
      }
    }
  }
  function bumpInterest(k) { Object.keys(S.transfer.interest).forEach(id => { S.transfer.interest[id] = clamp(S.transfer.interest[id] + k, 0, 1); }); }

  /** During windows: bids for the user. */
  function windowDay() {
    const u = S.user;
    if (!u.club || u.youth || S.transfer.neg || u.loan) return;
    const ti = S.transfer.interest;
    const dd = deadlineDay();
    Object.entries(ti).forEach(([cid, sc]) => {
      if (S.transfer.neg) return;
      const club = S.clubs[cid];
      if (sc < T.interestThreshold - (dd ? 0.08 : 0)) return;
      if (!chance((dd ? 0.5 : 0.07) * (S.transfer.listed ? 1.6 : 1))) return;
      const val = userValue();
      let fee = Math.round(val * r(0.8, 1.15) * (dd ? 1.1 : 1) / 1e4) * 1e4;
      if (fee > club.bal * 0.9 + 2e6) return;
      bid(club, fee, dd);
    });
  }
  /** A club bids for the user. The selling club decides. */
  function bid(club, fee, dd) {
    const u = S.user, my = S.clubs[u.club];
    const val = userValue();
    const yl = u.contract ? u.contract.end - S.season : 0;
    let ask = val * (Data.POS_GROUP[u.pos] && u.trust > 65 ? 1.35 : 1.12) * (yl <= 0 ? 0.5 : yl === 1 ? 0.8 : 1) * (my.trouble ? 0.75 : 1) * (S.transfer.listed ? 0.8 : 1);
    const clause = u.contract && u.contract.clause;
    const accepted = clause && fee >= clause ? 'clause' : fee >= ask ? 'yes' : null;
    S.transfer.bids.unshift({ day: S.day, club: club.id, fee, result: accepted ? 'accepted' : 'rejected' });
    if (!accepted) {
      Media.news({ type: 'transfer', cred: 'confirmed', outlet: 'wire', head: `${my.name} reject ${money(fee)} bid for ${u.ln}`, body: `${my.name} have turned down an offer from ${club.name}. ${dd ? 'It came on deadline day.' : 'Further bids are expected.'}`, tags: ['user', 'transfer'], story: 'bid-' + club.id });
      Inbox.add({ from: my.sd + ' (Sporting Director)', subj: `We rejected ${club.name}\u2019s bid`, body: `${club.name} offered ${money(fee)}. We value you higher. If you want to go, you know where my office is.`, choices: [{ label: 'Good. I want to stay.', act: 'bidReact', args: { club: club.id, r: 'stay' } }, { label: 'Ask the club to accept it', act: 'bidReact', args: { club: club.id, r: 'push', fee } }], expires: S.day + 2, def: 0 });
      S.transfer.interest[club.id] = clamp((S.transfer.interest[club.id] || 0) + 0.05, 0, 1);
      return;
    }
    Media.news({ type: 'transfer', cred: 'confirmed', outlet: 'wire', head: accepted === 'clause' ? `${club.name} trigger ${u.ln}\u2019s release clause` : `${my.name} accept ${money(fee)} offer for ${u.ln}`, body: `${u.ln} is free to discuss personal terms with ${club.name}.`, tags: ['user', 'transfer'], story: 'bid-' + club.id });
    openNeg('transfer', club.id, fee);
  }
  Acts.bidReact = (a) => {
    const u = S.user;
    if (a.r === 'stay') { u.trust += 3; u.fans += 3; return 'The club appreciates your commitment.'; }
    u.trust -= 6; u.fans -= 4; S.transfer.listed = 1;
    const club = S.clubs[a.club];
    if (chance(0.5)) { bid(club, Math.round(a.fee * 1.12 / 1e4) * 1e4, deadlineDay()); return 'You pushed. The club reconsidered after a new bid.'; }
    Media.controversy({ kind: 'transfer', title: 'Pushing for a move', cause: `${u.ln} asked the club to sell him to ${club.name}`, sev: 2, truth: true });
    return 'The club refused. Word got out.';
  };

  /** Contract offer from a club: wage, bonus, length, clause, bonuses, image rights, role. */
  function makeOffer(club, kind) {
    const u = S.user, ovr = Player.overall();
    const base = World.wageFor(ovr, club.country, club.tier) * (1 + Math.min(u.fame, 80) / 250);
    const squad = club.squad.map(id => S.players[id]).filter(Boolean).sort((a, b) => b.ca - a.ca);
    const rank = squad.filter(p => p.ca > ovr).length;
    const role = rank < 3 ? 'Star player' : rank < 11 ? 'Key player' : rank < 16 ? 'Rotation' : u.youth || Player.age() <= 20 ? 'Prospect' : 'Squad player';
    const wage = Math.round(base * ({ 'Star player': 1.35, 'Key player': 1.1, 'Rotation': 0.9, 'Prospect': 0.6, 'Squad player': 0.75 }[role]) / 10) * 10;
    const age = Player.age();
    const years = age <= 22 ? 5 : age <= 28 ? 4 : age <= 31 ? 3 : 2;
    const sc = club.tier >= 4 ? 0 : 1;
    return { club: club.id, kind, wage: Math.max(club.tier >= 5 ? 20 : 80, wage), years, signOn: Math.round(wage * (kind === 'renewal' ? 8 : 14) * sc / 100) * 100, goal: Math.round(wage * 0.08 * sc / 10) * 10, assist: Math.round(wage * 0.05 * sc / 10) * 10, app: Math.round(wage * 0.04 * sc / 10) * 10,
      loyalty: Math.round(wage * 6 * sc / 100) * 100, clause: club.country === 'ESP' || club.tier >= 3 ? Math.round(userValue() * (club.country === 'ESP' ? 3 : 2.2) / 1e5) * 1e5 : 0, image: club.tier === 1 ? 50 : 70, role, max: wage * r(1.15, 1.45) * astyle().ask };
  }
  function openNeg(kind, clubId, fee) {
    const club = S.clubs[clubId];
    const offer = makeOffer(club, kind);
    S.transfer.neg = { kind, club: clubId, fee: fee || 0, offer, ask: Object.assign({}, offer), patience: Math.round(3 * astyle().patience + (agent() ? 1 : 0)), round: 0, day: S.day, expires: S.day + (kind === 'renewal' ? 14 : 6), log: [] };
    const who = kind === 'renewal' ? 'The board wants to extend your contract.' : kind === 'free' ? `${club.name} want to sign you on a free.` : kind === 'loan' ? `${club.name} want you on loan.` : `${club.name} want to sign you for ${money(fee)}.`;
    Inbox.add({ from: agent() ? agent().name + ' (Agent)' : club.sd + ' (' + club.name + ')', subj: kind === 'renewal' ? 'Contract extension offer' : `Contract offer: ${club.name}`, body: `${who} Opening offer: ${money(offer.wage)} a week for ${offer.years} years as a ${offer.role.toLowerCase()}. Negotiate in the Transfer Centre before ${Core.shortDate(S.transfer.neg.expires)}.`, link: 'transfers', important: 1 });
    Core.emit('negOpen', S.transfer.neg);
  }
  /** User counter-offer. Returns the club's reply. */
  function counter(ask) {
    const n = S.transfer.neg; if (!n) return 'No negotiation open.';
    const club = S.clubs[n.club];
    n.ask = Object.assign(n.ask, ask);
    n.round++;
    const over = n.ask.wage / n.offer.max;
    const extra = (n.ask.signOn > n.offer.signOn * 1.5 ? 0.1 : 0) + (n.ask.clause && n.offer.clause && n.ask.clause < n.offer.clause * 0.7 ? 0.1 : 0) + (n.ask.image < n.offer.image - 15 ? 0.08 : 0) + (n.ask.role !== n.offer.role && ['Star player','Key player'].includes(n.ask.role) ? 0.1 : 0);
    const score = over + extra;
    if (score <= 1.0) { n.agreed = true; n.log.push(`Round ${n.round}: ${club.name} accept your terms.`); return 'accepted'; }
    n.patience--;
    if (n.patience <= 0 || score > 1.6) { n.log.push(`Round ${n.round}: ${club.name} walk away.`); end(false, 'walked'); Media.news({ type: 'transfer', cred: 'reliable', outlet: 'goalmouth', head: n.kind === 'renewal' ? `Contract talks between ${S.user.ln} and ${club.name} break down` : `${club.name} pull out of ${S.user.ln} deal over wage demands`, body: `Sources say the gap on wages was too big.`, tags: ['user', 'transfer'] }); if (n.kind === 'renewal') { S.user.trust -= 4; } return 'walked'; }
    // counter halfway
    n.offer.wage = Math.round(Math.min(n.offer.max, (n.offer.wage + n.ask.wage) / 2) / 10) * 10;
    n.offer.signOn = Math.round((n.offer.signOn * 2 + n.ask.signOn) / 3 / 100) * 100;
    if (n.ask.clause) n.offer.clause = Math.round(Math.max(n.ask.clause, n.offer.clause * 0.85) / 1e5) * 1e5;
    n.offer.image = Math.round((n.offer.image + n.ask.image) / 2);
    n.log.push(`Round ${n.round}: ${club.name} counter at ${money(n.offer.wage)}/wk. Patience left: ${n.patience}.`);
    return 'countered';
  }
  /** Accept the club's current offer (or the agreed terms). */
  function accept() {
    const n = S.transfer.neg; if (!n) return;
    const terms = n.agreed ? n.ask : n.offer;
    if (n.kind === 'transfer' || n.kind === 'free') {
      // a rival club may try to hijack before the medical
      const rivals = Object.entries(S.transfer.interest).filter(([cid, sc]) => cid !== n.club && sc > T.interestThreshold && S.clubs[cid].bal > n.fee * 1.2);
      if (rivals.length && chance(0.15) && !n.hijackAsked) {
        const [rc] = rivals[0]; n.hijackAsked = 1;
        const rclub = S.clubs[rc];
        Media.news({ type: 'transfer', cred: 'reliable', outlet: 'goalmouth', head: `HIJACK? ${rclub.name} make late move for ${S.user.ln}`, body: `${rclub.name} are trying to gatecrash ${S.clubs[n.club].name}\u2019s deal.`, tags: ['user', 'transfer'] });
        Inbox.add({ from: agent() ? agent().name + ' (Agent)' : 'Your representatives', subj: `${rclub.name} want to hijack the deal`, body: `${rclub.name} are offering more. Stick with ${S.clubs[n.club].name}, or switch?`, choices: [{ label: `Stick with ${S.clubs[n.club].short}`, act: 'hijack', args: { r: 'stick' } }, { label: `Switch to ${rclub.short}`, act: 'hijack', args: { r: 'switch', club: rc } }], expires: S.day + 1, def: 0, important: 1 });
        n.terms = terms; return 'hijack';
      }
      return complete(terms);
    }
    return complete(terms);
  }
  Acts.hijack = (a) => {
    const n = S.transfer.neg; if (!n) return 'Too late.';
    if (a.r === 'stick') return complete(n.terms || n.offer);
    const rclub = S.clubs[a.club];
    const fee = Math.round(n.fee * 1.15 / 1e4) * 1e4;
    S.transfer.neg = null;
    Media.news({ type: 'transfer', cred: 'confirmed', outlet: 'wire', head: `${rclub.name} hijack ${S.user.ln} deal`, body: `${S.user.ln} has chosen ${rclub.name} instead.`, tags: ['user', 'transfer'] });
    openNeg('transfer', rclub.id, fee);
    return 'You switched. New talks open.';
  };

  /** Medical, then the move. */
  function complete(terms) {
    const n = S.transfer.neg, u = S.user;
    const club = S.clubs[n.club];
    if (n.kind !== 'renewal') {
      const fail = T.medicalFailBase + (u.inj ? 0.5 : 0) + 0.05 * u.injHist.filter(i => i.days > 40 && S.season - i.season <= 2).length;
      if (chance(fail)) {
        S.transfer.neg = null;
        Media.news({ type: 'transfer', cred: 'confirmed', outlet: 'wire', head: `${u.ln}\u2019s move to ${club.name} collapses after failed medical`, body: `Concerns over ${u.inj ? 'his current injury' : 'his injury history'} ended the deal.`, tags: ['user', 'transfer'] });
        u.morale -= 10; u.fans += 2;
        Inbox.add({ from: club.sd, subj: 'Medical: deal off', body: `I\u2019m sorry. Our doctors could not sign it off. The move is off.` });
        return 'medical';
      }
    }
    const old = u.club ? S.clubs[u.club] : null;
    const con = { club: club.id, wage: terms.wage, start: S.season, end: S.season + terms.years - 1, signOn: terms.signOn, goal: terms.goal, assist: terms.assist, app: terms.app, loyalty: terms.loyalty, clause: terms.clause, image: terms.image, role: terms.role, signed: S.day };
    if (terms.signOn) Life.pay(terms.signOn, `Signing-on bonus (${club.name})`, 'Bonuses');
    if (agent()) { const fee = Math.round((terms.signOn + terms.wage * 52) * agent().fee); Life.pay(-fee, `Agent commission: ${agent().name}`, 'Agent'); agent().rel += 5; }
    if (n.kind === 'renewal') {
      u.contract = con;
      Media.news({ type: 'transfer', cred: 'confirmed', outlet: 'clubtv', head: `${u.ln} signs new ${club.short} contract`, body: `${u.fn} ${u.ln} has committed to ${club.name} until ${con.end + 1}, as a ${con.role.toLowerCase()}.`, tags: ['user', 'transfer'] });
      u.trust += 4; u.fans += 5; S.transfer.neg = null; Story.resetSaga();
      return 'renewed';
    }
    // the move itself
    if (old) {
      old.squad = old.squad.filter(x => x !== 'U'); old.youth = old.youth.filter(x => x !== 'U');
      old.bal += n.fee; club.bal -= n.fee;
      u.history.push(Story.stintSummary(old));
      const broke = u.pledges.find(p => p.kind === 'stay' && p.club === old.id && S.day - p.day < 400);
      if (broke) Story.uTurn(old, club);
    }
    club.squad.push('U');
    u.club = club.id; u.youth = false; u.contract = con; u.loan = null;
    u.trust = 45; u.tact = 20; u.rivalId = null; u.captain = 0; S.transfer.interest = {}; S.transfer.listed = 0; S.transfer.neg = null; Story.resetSaga();
    u.fame += Math.min(8, n.fee / 1e7) + (club.tier === 1 ? 1 : 0);
    S.transfer.hist.push({ season: S.season, day: S.day, from: old ? old.name : '\u2014', to: club.name, fee: n.fee, kind: n.kind });
    Living.log({ p: null, from: old, to: club, fee: n.fee, why: n.kind });
    Media.news({ type: 'transfer', cred: 'confirmed', outlet: 'wire', head: n.fee ? `Done deal: ${u.ln} joins ${club.name} for ${money(n.fee)}` : `${u.ln} joins ${club.name} on a free transfer`, body: `${u.fn} ${u.ln} has signed a ${terms.years}-year contract with ${club.name}${old ? ', leaving ' + old.name : ''}. Medical passed.`, tags: ['user', 'transfer'] });
    Life.onMove(old, club);
    Social.reactTo('transfer', 'move');
    Inbox.add({ from: club.mgr.name + ' (Manager)', subj: `Welcome to ${club.name}`, body: `Welcome. I play ${club.mgr.form}, ${club.mgr.style.toLowerCase()}. ${terms.role === 'Star player' || terms.role === 'Key player' ? 'You were signed to start.' : 'You will have to fight for your place.'} Training is at 10.` });
    // fixtures: if the new club has none planned this season (it always does), nothing else to do
    Comp.index();
    World.recalcStrength(club); if (old) World.recalcStrength(old);
    return 'moved';
  }
  function end(ok, why) { S.transfer.neg = null; }
  function walkAway() { const n = S.transfer.neg; if (!n) return; Media.news({ type: 'transfer', cred: 'reliable', outlet: 'goalmouth', head: n.kind === 'renewal' ? `${S.user.ln} rejects new contract` : `${S.user.ln} turns down ${S.clubs[n.club].name}`, body: n.kind === 'renewal' ? 'The stalemate over his future goes on.' : 'He wants to stay where he is, for now.', tags: ['user', 'transfer'] }); if (n.kind === 'renewal') { S.user.trust -= 3; S.transfer.interest && bumpInterest(0.04); } else { S.user.fans += 3; } S.transfer.neg = null; }

  /** Daily: negotiation deadlines, windows, AI moves, loans and contracts. */
  function daily() {
    const n = S.transfer.neg;
    if (n && S.day > n.expires) { Inbox.add({ from: 'Transfer Centre', subj: 'Offer expired', body: `${S.clubs[n.club].name}\u2019s offer lapsed without an answer.` }); walkAway(); }
    if (inWindow()) { windowDay(); const n = Core.poisson(T.aiTransfersPerDay * (deadlineDay() ? 4 : 1)); for (let i = 0; i < n; i++) aiTransfer(); }
  }
  /** Monthly: renewals, loans, scans. */
  function monthly() {
    const u = S.user;
    scan();
    if (!u.club && !S.transfer.neg && !S.inbox.some(m => !m.done && m.choices && m.choices.some(c => c.act === 'freeTalk'))) { freeAgency(); return; }
    if (!u.club || S.transfer.neg) return;
    const c = S.clubs[u.club];
    const yl = u.contract ? u.contract.end - S.season : 0;
    const st = seasonStats();
    // extension offer when performing and contract running down
    if (u.contract && yl <= 2 && u.trust >= 55 && (st.avg >= 6.8 || Player.age() <= 21) && !u.loan && chance(0.4)) openNeg('renewal', u.club, 0);
    // loan offer for young players not playing
    const m = Core.dateOf(S.day).m;
    if ((m === 7 || m === 8 || m === 1) && !u.loan && Player.age() <= 22 && !u.youth && st.apps < 4 && S.day - (u.contract ? u.contract.signed || 0 : 0) > 40 && chance(0.6)) {
      const cands = Object.values(S.clubs).filter(x => x.id !== u.club && x.level < c.level - 2 && x.level > Player.overall() - 6 && x.tier <= 4);
      const lc = pick(cands);
      if (lc) Inbox.add({ from: c.mgr.name + ' (Manager)', subj: `Loan proposal: ${lc.name}`, body: `You are not getting minutes here. ${lc.name} (${S.leagues[lc.lg].name}) want you on loan until the end of the season${chance(0.4) ? ', with an option to buy' : ''}. It would be good for your development.`, choices: [{ label: 'Go on loan', act: 'loan', args: { club: lc.id, opt: chance(0.4) ? 1 : 0 } }, { label: 'Stay and fight for my place', act: 'loan', args: { club: lc.id, r: 'stay' } }], expires: S.day + 5, def: 1, important: 1 });
    }
    // youth academy: promotion to the first team
    if (u.youth) {
      const level = c.level;
      if (Player.overall() >= level - 9 && u.trust >= 52 && Player.age() >= 17 && chance(0.6)) Story.firstTeamCall();
    }
  }
  Acts.loan = (a) => {
    const u = S.user;
    if (a.r === 'stay') { u.trust -= 2; return 'You stay and fight.'; }
    const parent = u.club, lc = S.clubs[a.club], pc = S.clubs[parent];
    pc.squad = pc.squad.filter(x => x !== 'U'); lc.squad.push('U');
    u.loan = { parent, until: S.season, option: a.opt ? Math.round(userValue() * 1.1 / 1e5) * 1e5 : 0, club: lc.id };
    u.club = lc.id; u.trust = 55; u.tact = 25;
    Media.news({ type: 'transfer', cred: 'confirmed', outlet: 'wire', head: `${u.ln} joins ${lc.name} on loan`, body: `${pc.name} have loaned ${u.ln} to ${lc.name} until the end of the season${u.loan.option ? `, with an option to buy for ${money(u.loan.option)}` : ''}.`, tags: ['user', 'transfer'] });
    Life.onMove(pc, lc, true);
    return 'Loan agreed.';
  };
  /** Season end: loans return or are bought; contracts expire. */
  function seasonEnd() {
    const u = S.user;
    if (u.loan) {
      const lc = S.clubs[u.loan.club], pc = S.clubs[u.loan.parent];
      const st = seasonStats();
      lc.squad = lc.squad.filter(x => x !== 'U');
      if (u.loan.option && st.avg >= 7 && lc.bal > u.loan.option) {
        lc.squad.push('U'); u.club = lc.id; lc.bal -= u.loan.option; pc.bal += u.loan.option;
        u.contract = Object.assign({}, u.contract, { club: lc.id, wage: Math.round(u.contract.wage * 1.1), end: S.season + 4, signed: S.day });
        Media.news({ type: 'transfer', cred: 'confirmed', outlet: 'wire', head: `${lc.name} make ${u.ln}\u2019s loan permanent`, body: `The option to buy for ${money(u.loan.option)} has been exercised.`, tags: ['user', 'transfer'] });
      } else { pc.squad.push('U'); u.club = pc.id; Media.news({ type: 'transfer', cred: 'confirmed', outlet: 'clubtv', head: `${u.ln} returns to ${pc.name} after loan`, body: `${u.ln} made ${st.apps} appearances on loan at ${lc.name}.`, tags: ['user'] }); }
      u.loan = null; u.trust = 45;
    }
    if (u.contract && u.contract.end <= S.season && !u.youth) {
      const c = S.clubs[u.club];
      c.squad = c.squad.filter(x => x !== 'U');
      u.history.push(Story.stintSummary(c));
      u.contract = null; u.club = null;
      Media.news({ type: 'transfer', cred: 'confirmed', outlet: 'wire', head: `${u.ln} leaves ${c.name} as his contract expires`, body: `${u.fn} ${u.ln} is a free agent.`, tags: ['user', 'transfer'] });
      freeAgency();
    }
  }
  /** Free agent: the clubs that want you make offers; someone always does. */
  function freeAgency() {
    const u = S.user;
    let cands = Object.values(S.clubs).map(c => ({ c, s: evaluate(c).score })).filter(x => x.s > 0.25).sort((a, b) => b.s - a.s).slice(0, 3).map(x => x.c);
    if (!cands.length) cands = Object.values(S.clubs).filter(c => Math.abs(c.level - Player.overall()) < 6).slice(0, 3);
    if (!cands.length) cands = [Object.values(S.clubs).sort((a, b) => Math.abs(a.level - Player.overall()) - Math.abs(b.level - Player.overall()))[0]];
    // trials: clubs a little above what is offering will take a look, but promise nothing
    const tried = cands.map(c => c.id);
    const trials = Object.values(S.clubs).filter(c => !tried.includes(c.id) && c.level >= Player.overall() - 1 && c.level <= Player.overall() + 7 && c.tier <= 4).sort((a, b) => a.level - b.level).slice(0, 12);
    const tr = Core.shuffle(trials).slice(0, 2);
    Inbox.add({ from: agent() ? agent().name + ' (Agent)' : 'Free agency', subj: 'Clubs want to sign you on a free', body: `As a free agent, you have offers from: ${cands.map(c => c.name + ' (' + S.leagues[c.lg].name + ')').join(', ')}. Pick one to open talks.`, choices: cands.map(c => ({ label: `Talk to ${c.name}`, act: 'freeTalk', args: { club: c.id } })).concat(tr.map(c => ({ label: `Trial at ${c.name} (${S.leagues[c.lg].name})`, act: 'trial', args: { club: c.id } }))), expires: S.day + 10, def: 0, important: 1 });
  }
  /** A free agent asks around for a club now. Once a week at most. */
  function findClub() {
    const u = S.user;
    if (u.club) return 'You already have a club.';
    if (S.transfer.neg) return 'You are already in talks.';
    if (S.transfer.lastFind > S.day - 7) return 'Nothing new this week. Try again in a few days.';
    S.transfer.lastFind = S.day; freeAgency(); return 'New offers are in your inbox.';
  }
  Acts.freeTalk = (a) => { openNeg('free', a.club, 0); return 'Talks opened.'; };
  /** A week's trial: nothing is promised, the result comes at the end of it. */
  Acts.trial = (a) => {
    const c = S.clubs[a.club]; if (!c || S.user.club) return 'No longer possible.';
    if (S.transfer.trial) return 'You are already on trial somewhere.';
    S.transfer.trial = { club: c.id, until: S.day + 6 };
    Story.schedule({ kind: 'trial', day: S.day + 6, club: c.id });
    Inbox.add({ from: c.name, subj: `Trial at ${c.name}`, body: `A week of training with the first team and a behind-closed-doors game on the last day. Stay sharp and rested: they decide at the end of the week.` });
    return `Trial at ${c.name} starts tomorrow.`;
  };
  /** The club proposes a loan (forced: as part of a first professional contract). */
  function offerLoan(forced) {
    const u = S.user, c = S.clubs[u.club]; if (!c || u.loan) return;
    const cands = Object.values(S.clubs).filter(x => x.id !== u.club && x.level < c.level - 2 && x.level > Player.overall() - 6 && x.tier <= 4);
    const lc = pick(cands); if (!lc) return;
    Inbox.add({ from: c.mgr.name + ' (Manager)', subj: `Loan proposal: ${lc.name}`, body: `${forced ? 'You have your professional contract. Now you need senior football: ' : 'You are not getting minutes here. '}${lc.name} (${S.leagues[lc.lg].name}) want you on loan until the end of the season. It would be good for your development.`, choices: [{ label: `Go on loan to ${lc.name}`, act: 'loan', args: { club: lc.id } }, { label: 'Stay and fight for a place', act: 'loan', args: { r: 'stay' } }], expires: S.day + 14, def: 0, important: 1 });
  }

  /** User asks for a transfer. */
  function requestTransfer() {
    const u = S.user, c = S.clubs[u.club];
    S.transfer.listed = 1; u.trust -= 12; u.fans -= 10;
    Life.memo('manager', -10, 'Handed in a transfer request');
    Media.controversy({ kind: 'transfer', title: 'Transfer request', cause: `${u.ln} has formally asked to leave ${c.name}`, sev: 2, truth: true });
    bumpInterest(0.08);
    const broke = u.pledges.find(p => p.kind === 'stay' && p.club === c.id && S.day - p.day < 400);
    if (broke) Media.news({ type: 'opinion', cred: 'confirmed', outlet: 'touch', head: `U-TURN: ${u.ln} wants out months after loyalty pledge`, body: `Fans remember "${'I\u2019m staying, 100%'}".`, tags: ['user'] });
    return 'Request submitted. The club will listen to offers.';
  }
  /** Sign with an agent (they must want you), or part ways with the current one. */
  function hireAgent(id) {
    const a = S.transfer.agents.find(x => x.id === id); if (!a) return '';
    if (S.transfer.agent === id) { a.rel -= 25; S.transfer.agent = null; return `You parted ways with ${a.name}.`; }
    if (S.user.fame < a.minFame) return `${a.name} only represents players with more of a profile (fame ${a.minFame}+).`;
    if (S.transfer.neg) return 'Not in the middle of negotiations.';
    const old = agent(); if (old) old.rel -= 15;
    S.transfer.agent = id; a.rel += 5;
    return `${a.name} now represents you (${Math.round(a.fee * 100)}% commission).`;
  }
  function askRenewal() {
    const u = S.user;
    if (S.transfer.neg) return 'Finish your current talks first.';
    if (u.trust < 45) { u.trust -= 2; return 'The board says now is not the time. Earn it on the pitch.'; }
    openNeg('renewal', u.club, 0); return 'The board will talk.';
  }

  /** AI clubs buy NPC players. Big moves become news; signings at your club matter to you. */
  function aiTransfer() {
    const buyers = Object.values(S.clubs).filter(c => c.bal > 1e7 * Data.LEAGUES[c.country].wage && c.tier <= 2 && c.proj !== 'cuts');
    if (!buyers.length) return;
    const b = pick(buyers);
    const sq = b.squad.map(id => S.players[id]).filter(Boolean);
    const grp = pick(['DEF','MID','ATT','DEF','ATT']);
    const weakest = sq.filter(p => Data.POS_GROUP[p.pos] === grp).sort((x, y) => x.ca - y.ca)[0];
    if (!weakest) return;
    const targets = Object.values(S.players).filter(p => p.club && p.club !== b.id && !p.ret && !p.yth && Data.POS_GROUP[p.pos] === grp && p.ca > weakest.ca + 2 && p.ca < b.level + 8 && S.clubs[p.club].level < b.level + 2 && (b.proj === 'rebuild' || b.proj === 'youth' ? p.age <= 24 : b.proj === 'title' ? p.age <= 30 : true)).slice(0, 400);
    if (!targets.length) return;
    const t = pick(targets);
    const seller = S.clubs[t.club];
    const fee = World.value(t.ca, t.pa, t.age, seller.tier, t.cend - S.season, t.form);
    if (fee > b.bal * 0.6) return;
    seller.squad = seller.squad.filter(x => x !== t.id); b.squad.push(t.id); t.club = b.id; t.joined = S.day; t.wage = World.wageFor(t.ca, b.country, b.tier); t.cend = S.season + ri(3, 5);
    Living.log({ p: t, from: seller, to: b, fee, why: 'buy' });
    seller.bal += fee; b.bal -= fee;
    // sell the weakest to keep squad sizes
    b.squad = b.squad.filter(x => x !== weakest.id); seller.squad.push(weakest.id); weakest.club = seller.id;
    World.recalcStrength(b); World.recalcStrength(seller);
    const u = S.user;
    const big = fee >= 2e7;
    if (big || b.id === u.club || seller.id === u.club) Media.news({ type: 'transfer', cred: 'confirmed', outlet: 'wire', head: `${b.name} sign ${t.fn} ${t.ln} from ${seller.name}${fee ? ' for ' + money(fee) : ''}`, body: `${t.fn} ${t.ln} (${t.age}, ${t.pos}) completes his move.${deadlineDay() ? ' A deadline-day deal.' : ''}`, tags: b.id === u.club ? ['club'] : [] });
    if (b.id === u.club && Data.POS_GROUP[t.pos] === Data.POS_GROUP[u.pos] && t.ca >= Player.overall() - 3) Story.newRival(t);
  }

  return { AGENT_STYLES, offerLoan, init, agent, userValue, evaluate, scan, bumpInterest, daily, monthly, seasonEnd, requestTransfer, askRenewal, hireAgent, findClub, counter, accept, walkAway, openNeg, inWindow, deadlineDay, makeOffer, freeAgency, complete };
})();
