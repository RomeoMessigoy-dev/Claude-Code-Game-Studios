// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does living the week feel like a living football world that keeps producing stories?
// Date: 2026-12-21
// Time: the daily tick that drives every system, the user's matchdays, weekly and monthly
// hooks, the season rollover, retirement, and creating a new career.
'use strict';

const Time = (() => {
  const { dateOf, dayOf, clamp, chance, ri, pick } = Core;

  /** Advance one day. Returns the user's match result if one was played. */
  function nextDay(opts) {
    if (S.over) return null;
    const d = S.day;
    const u = S.user;
    let res = null;
    const fame0 = u.fame;
    const fx = Comp.on(d).filter(f => !f.p && Comp.isUserFixture(f));
    if (fx.length) res = playUserMatch(fx[0], opts && opts.played, opts && opts.prep);
    else trainingDay(d);
    Comp.processDay(d);
    // daily systems
    Player.daily(!fx.length && isTrainingDay(d));
    Object.values(S.players).forEach(p => { if (p.inj > 0) p.inj--; });
    Media.daily(); Social.daily(); Life.daily(); People.daily(); Director.daily(); Story.daily(); Rivals.preMatch(); Beefs.preMatch(); Transfers.daily(); NT.checkCallups();
    if (u.callup && u.callup.until < d) u.callup = null;
    Places.endOfDay();
    Inbox.daily();
    settleFame(fame0);
    S.day++;
    dayStart();
    return res;
  }
  /** Fame gains shrink near the top, and fame above what the player's level of football
   * supports (league tier, caps, trophies) slowly fades. Also keeps the 0-100 meters in range. */
  function settleFame(fame0) {
    const u = S.user, c = S.clubs[u.club];
    const d = u.fame - fame0;
    if (d > 0) u.fame = fame0 + d * Math.max(0.12, 1 - fame0 / T.fameGainDamp);
    const ceil = fameCeiling();
    if (u.fame > ceil) u.fame -= (u.fame - ceil) * T.fameCeilingDecay;
    u.fame = clamp(u.fame, 0, 100);
    ['rep', 'fans', 'trust', 'morale', 'conf', 'tact', 'privacy'].forEach(k => { if (typeof u[k] === 'number') u[k] = clamp(u[k], k === 'rep' ? -100 : 0, 100); });
  }
  function fameCeiling() {
    const u = S.user, c = S.clubs[u.club];
    const tier = c ? (u.youth ? 6 : c.tier) : 5;
    const L = c && Data.LEAGUES[c.country] ? Data.LEAGUES[c.country].prestige : 0.6;
    const base = tier === 1 ? 25 + 50 * L : ({ 2: 45, 3: 34, 4: 26, 5: 20, 6: 16 }[tier] || 20) * (0.7 + 0.3 * L);
    const byAbility = 20 + Math.max(0, Player.overall() - 50) * 1.6;
    return Math.min(100, Math.min(base, byAbility) + Math.min(15, u.intlCaps * 0.25) + Math.min(15, u.career.trophies.length * 1.5) + Math.min(10, u.career.awards.length));
  }
  function isTrainingDay(d) { const wd = dateOf(d).wd; return wd >= 1 && wd <= 5; }
  function trainingDay(d) {
    const u = S.user, wd = dateOf(d).wd;
    if (!isTrainingDay(d)) return;
    // trained in person at the training ground, or out in town all morning and skipped it (Places.endOfDay fines that)
    if (S.today && S.today.day === d && (S.today.trained || (S.today.inTown && S.today.t > 660))) return;
    if (u.callup && d >= u.callup.from - 2 && d <= u.callup.until) { Player.train('team'); return; }
    const yesterday = S.matches.length && S.matches[0].day === d - 1;
    let sess = u.plan[wd - 1] || 'team';
    if (yesterday && sess !== 'rest') sess = 'recovery';
    if (u.inj) sess = 'recovery';
    const moved = Player.train(sess);
    u.lastSession = { day: d, sess, moved };
  }

  /** Hooks that run at the start of a new day. */
  function dayStart() {
    const t = dateOf(S.day), u = S.user;
    if (t.m === 7 && t.d === 1) { seasonRoll(); u.fame = clamp(u.fame, 0, 100); return; }
    if (t.wd === 1) { World.weekly(); Story.weekly(); Rivals.weekly(); Beefs.weekly(); Director.weekly(); Player.weeklyAgeing(); Media.punditWeek(); Save.auto(); }
    if ((t.d === 1 || t.d === 15) && u.club) Media.contextual();
    if (t.wd === 5) { Life.weeklyPay(); if (u.club && !u.youth) Boss.weeklyGrade(); }
    if (t.d === 1) {
      World.monthly(); Life.monthly(); Life.monthlySponsors(); Transfers.monthly();
      const diffs = Player.monthlyReport();
      const c = S.clubs[u.club];
      if (c) Inbox.add({ from: (u.youth ? 'Academy coach' : 'First-team coach') + ' (' + c.short + ')', subj: 'Monthly development report', body: devReport(diffs) });
      if (u.flags.injured && !u.inj) u.flags.injured = 0;
      if (t.m !== 7 && t.m !== 8) Awards.playerOfMonth();
      Boss.minutesReview();
    }
    if (t.m === 4 && t.d === 1) NT.createTournament();
    if (t.m === 5 && t.d === 1 && Player.age() >= 33 && !u.flags.retireAsked) { u.flags.retireAsked = S.season; Inbox.add({ from: 'Your thoughts', subj: 'Is this the end?', body: `You are ${Player.age()}. Your body is telling you things. Retire at the end of the season?`, choices: [{ label: 'Retire this summer', act: 'retire', args: { yes: 1 } }, { label: 'One more year', act: 'retire', args: { yes: 0 } }], expires: S.day + 20, def: 1, important: 1 }); }
    // ceremonies
    S.cal.filter(e => e.day === S.day && e.kind === 'award').forEach(e => {
      if (/Golden Ball|Ballon/.test(e.title)) { Awards.invite('gb'); Awards.goldenBall(); }
      else if (/^Golden Boy/.test(e.title)) Awards.goldenBoy();
      else if (/World Player|The Best/.test(e.title)) Awards.worldAwards();
      else if (/End-of-season/.test(e.title)) { Awards.seasonAwards(); Awards.invite('night'); }
    });
    if (t.m === 6 && t.d === 30) Awards.snapshot();
    // team news the day before a match
    const tomorrow = Comp.on(S.day).find(f => !f.p && Comp.isUserFixture(f));
    if (tomorrow) teamNews(tomorrow);
    u.fame = clamp(u.fame, 0, 100);
  }
  function devReport(diffs) {
    const up = diffs.filter(d => d[1] > 0).slice(0, 4).map(d => `${Data.ATTR_LABEL[d[0]]} +${d[1].toFixed(1)}`);
    const down = diffs.filter(d => d[1] < 0).slice(-3).map(d => `${Data.ATTR_LABEL[d[0]]} ${d[1].toFixed(1)}`);
    const pr = Player.potentialRange();
    return `Overall ${Player.overall()}. Scouted potential ${pr[0]}\u2013${pr[1]}. ${up.length ? 'Improved: ' + up.join(', ') + '.' : 'No notable gains this month.'} ${down.length ? 'Declined: ' + down.join(', ') + '.' : ''} Fatigue ${Math.round(S.user.fatigue)}%, sharpness ${Math.round(S.user.sharp)}%.`;
  }
  function teamNews(f) {
    const u = S.user, c = S.comps[f.c];
    let sel;
    if (c.kind === 'intl') sel = NT.selection(u.callup.nat); else sel = Match.selection(u.club, Comp.compInfo(f));
    S.nextSel = { fid: f.id, sel };
    const opp = Comp.sideName(f.h === u.club || f.h === (u.callup && u.callup.nat) ? f.a : f.h);
    if (c.kind !== 'intl' && c.kind !== 'friendly') Media.pressConference(opp);
    Inbox.add({ from: c.kind === 'intl' ? S.nations[u.callup.nat].coach.name : (S.clubs[u.club].mgr.name + ' (Manager)'), subj: `Team news: ${opp} tomorrow`, body: `${sel.role === 'start' ? 'You start.' : sel.role === 'bench' ? 'You are on the bench.' : 'You are not in the squad.'} ${sel.why || ''}. Set your personal instruction in the Match Centre.`, kind: 'teamnews' });
  }

  /** Play the user's match with the full engine and feed every system the result. */
  /** Today's match for the user, if there is one and it has not been played. */
  function matchToday() { return Comp.on(S.day).find(f => !f.p && Comp.isUserFixture(f)) || null; }
  /** The two sides, the competition and the user's selection for a fixture, before it is played. */
  function prepare(f) {
    const u = S.user, c = S.comps[f.c], info = Comp.compInfo(f);
    let H, A, sel;
    if (c.kind === 'intl') { const nat = u.callup.nat; sel = NT.selection(nat); H = Match.nationSide(f.h, f.h === nat ? sel : null); A = Match.nationSide(f.a, f.a === nat ? sel : null); }
    else { sel = Match.selection(u.club, info); const mineH = f.h === u.club; H = Match.clubSide(f.h, mineH ? sel : null, info.youth); A = Match.clubSide(f.a, mineH ? null : sel, info.youth); }
    // the conditions are settled here so the played match and its report agree
    info.W = Match.weather(info.neutral ? (A.country || H.country) : H.country, S.day);
    info.CR = info.neutral ? { n: Math.round(Core.r(0.75, 1) * 60000), atmos: Math.round(Core.r(60, 85)), label: 'Neutral venue' } : Match.crowd(H, info);
    const big = ['cont', 'intl', 'super'].includes(c.kind) || info.knockout;
    const night = big || PitchEngine.hash(f.id + 'n') < 0.35;
    return { f, H, A, info, sel, c, night };
  }
  function playUserMatch(f, played, prep) {
    const u = S.user, c = S.comps[f.c], info = prep ? prep.info : Comp.compInfo(f);
    let H, A, sel;
    if (prep) { H = prep.H; A = prep.A; sel = prep.sel; }
    else if (c.kind === 'intl') {
      const nat = u.callup.nat;
      sel = NT.selection(nat);
      H = Match.nationSide(f.h, f.h === nat ? sel : null); A = Match.nationSide(f.a, f.a === nat ? sel : null);
    } else {
      sel = Match.selection(u.club, info);
      const mineH = f.h === u.club;
      H = Match.clubSide(f.h, mineH ? sel : null, info.youth); A = Match.clubSide(f.a, mineH ? null : sel, info.youth);
    }
    const res = Match.play(H, A, played ? Object.assign({}, info, { played }) : info);
    res.big = ['cont', 'intl', 'super'].includes(c.kind) || !!info.knockout;
    res.id = Core.uid('r'); res.fid = f.id; res.sel = sel; if (played) res.played = 1;
    Comp.record(f, res.hs, res.as, res.pens);
    Comp.afterRound(f.c);
    applyResult(res, f, c, sel);
    S.matches.unshift(res); if (S.matches.length > 40) S.matches.length = 40;
    S.liveMatch = res.id;
    return res;
  }
  function applyResult(res, f, c, sel) {
    const u = S.user, U = res.user;
    const mine = U ? U.side : (res.home.id === u.club ? 0 : 1);
    const gf = mine === 0 ? res.hs : res.as, ga = mine === 0 ? res.as : res.hs;
    const lost = gf < ga, won = gf > ga;
    const played = U && U.mins > 0;
    const s = u.season, comp = s.comps[f.c] || (s.comps[f.c] = { apps: 0, goals: 0, assists: 0, ratingSum: 0, squad: 0 });
    comp.squad++;
    if (played && c.kind !== 'friendly') {
      s.apps++; if (sel.role === 'start') s.starts++; s.goals += U.goals; s.assists += U.assists; s.mins += U.mins; s.ratingSum += U.rating; s.shots += U.shots; s.keyPasses += U.keyPasses; s.tackles += U.tackles; s.interceptions += U.interceptions; s.xg += U.xg; s.yellows += U.yellow ? 1 : 0; s.reds += U.red; if (U.motm) s.motm++;
      comp.apps++; comp.goals += U.goals; comp.assists += U.assists; comp.ratingSum += U.rating;
      const cr = u.career; cr.apps++; cr.goals += U.goals; cr.assists += U.assists; cr.mins += U.mins; cr.ratingSum += U.rating; cr.yellows += U.yellow ? 1 : 0; cr.reds += U.red; if (U.motm) cr.motm++;
      if (c.kind !== 'intl') { u.clubStats = u.clubStats || { clubId: u.club, apps: 0, goals: 0, assists: 0, since: S.season }; u.clubStats.apps++; u.clubStats.goals += U.goals; u.clubStats.assists += U.assists; u.clubGoals = (u.clubGoals || 0) + U.goals; }
      if (ga === 0 && ['GK','CB','RB','LB','RWB','LWB'].includes(u.pos) && U.mins >= 60) { s.cleanSheets++; cr.cleanSheets++; }
    }
    if (c.kind === 'intl' && played) {
      u.intlCaps++; u.intlGoals += U.goals;
      if (!c.qualifier && !c.tourn) {} else if (!u.intlLock) { u.intlLock = u.callup.nat; Media.news({ type: 'intl', cred: 'confirmed', outlet: 'wire', head: `${u.ln} is now tied to ${S.nations[u.intlLock].name} for good`, body: 'His competitive debut settles his international allegiance.', tags: ['user'] }); }
      if (c.tourn) { c.goals = c.goals || {}; }
      u.ntTrust = u.ntTrust || {}; u.ntTrust[u.callup.nat] = clamp((u.ntTrust[u.callup.nat] || 50) + (U.rating - 6.6) * 4, 0, 100);
    }
    // suspensions
    if (u.susp > 0 && (!U || !played)) u.susp--;
    if (played && U.red) { const ban = U.red ? ri(1, 3) : 0; u.susp = (u.susp || 0) + ban; Media.controversy({ kind: 'red', title: 'Red card', cause: `${u.ln} was sent off against ${mine === 0 ? res.away.name : res.home.name} and banned for ${ban} match${ban > 1 ? 'es' : ''}`, sev: 1 + (ban > 1 ? 1 : 0), truth: true }); }
    // diving: booked for it, or won a decision the replays show was a dive; pundits and fans notice
    if (played && U.diveBooked) { Media.controversy({ kind: 'dive', title: 'Booked for diving', cause: `${u.ln} was booked for simulation against ${mine === 0 ? res.away.name : res.home.name}`, sev: 1, truth: true }); if (typeof u.fans === 'number') u.fans = Math.max(0, u.fans - Math.round(u.fans * 0.01)); }
    else if (played && U.divesWon && chance(0.5)) Media.controversy({ kind: 'dive', title: 'Dive or foul?', cause: `Replays suggest ${u.ln} went down easily to win a free kick against ${mine === 0 ? res.away.name : res.home.name}`, sev: 1, truth: true });
    if (played && U.yellow && c.kind !== 'friendly') { u.yellowsTally = (u.yellowsTally || 0) + 1; if (u.yellowsTally >= 5) { u.yellowsTally = 0; u.susp = (u.susp || 0) + 1; Inbox.add({ from: 'Governing body', subj: 'Suspended: five yellow cards', body: 'You will miss the next match.' }); } }
    // player state
    if (played) Player.afterMatch(U.mins, U.rating); else if (sel.role === 'bench') Player.afterMatch(0, 0);
    if (played && res.cond && (res.cond.k === 'heat' || res.cond.k === 'storm' || res.cond.k === 'snow')) u.fatigue = Core.clamp(u.fatigue + U.mins / 90 * (res.cond.k === 'heat' ? 7 : 4) * T.weatherEffect, 0, 100);
    if (played && U.injured) {
      const inj = Player.injure('match');
      if (inj) injuryInbox(inj);
    }
    // manager trust and memory
    if (played && c.kind !== 'intl') {
      u.trust = clamp(u.trust + (U.rating - 6.6) * T.trustPerRating * (c.kind === 'friendly' ? 0.5 : 1) + (Match.INSTR[u.instr] === Match.INSTR.disciplined ? 0.3 : 0), 0, 100);
      if (U.rating >= 8.5) Life.memo('manager', 3, `Man-of-the-match quality against ${mine === 0 ? res.away.name : res.home.name}`);
      if (U.rating <= 5.4) Life.memo('manager', -3, `Poor display against ${mine === 0 ? res.away.name : res.home.name}`);
      if (U.errors) Life.memo('manager', -2, 'An error that cost a goal');
    }
    // fame, fans, money
    const clubTier = c.kind === 'intl' ? 1 : (S.clubs[u.club] ? S.clubs[u.club].tier : 5);
    const prestige = (c.kind === 'cont' ? (c.prestige || 1.5) : c.kind === 'intl' ? (c.tourn ? 3 : 1.5) : 1) * ({ 1: 1, 2: 0.45, 3: 0.25, 4: 0.12, 5: 0.06, 9: 0.05 }[clubTier] || 0.2) * (Data.LEAGUES[S.clubs[u.club] ? S.clubs[u.club].country : 'ENG'] || { prestige: 1 }).prestige;
    if (played) {
      u.fame += (U.goals * T.fameGainGoal + U.assists * 0.15 + (U.motm ? 0.3 : 0) + Math.max(0, U.rating - 7) * 0.2) * prestige - (U.rating < 5.5 ? 0.1 : 0);
      u.fans = clamp(u.fans + (U.rating - 6.6) * 3 + (won ? 1 : lost ? -1 : 0), 0, 100);
      Life.matchBonus(U);
    }
    u.fame = clamp(u.fame, 0, 100);
    // media and social
    Media.matchReport(res, f);
    if (played) Media.postMatchInterview(res);
    if (played && c.kind !== 'youth') Life.postMatch(res, won, lost);
    Social.reactTo(played ? (U.rating >= 7.3 ? 'praise' : U.rating < 6 ? 'criticism' : 'mixed') : lost ? 'criticism' : 'support', 'match');
    if (played && U.goals > 0 && c.kind !== 'intl') {
      const oppId = mine === 0 ? res.away.id : res.home.id;
      const formerClub = u.history.some(h => h.clubId === oppId);
      const derby = S.clubs[u.club] && S.clubs[u.club].rivals.includes(oppId);
      if (formerClub || derby) Story.celebrationChoice(Comp.sideName(oppId), formerClub);
    }
    if (played && U.goals && !u.flags.firstGoalPro && c.kind !== 'youth' && c.kind !== 'friendly') { u.flags.firstGoalPro = S.day; Media.news({ type: 'milestone', cred: 'confirmed', outlet: 'clubtv', head: `First senior goal for ${u.fn} ${u.ln}!`, body: 'A moment he will never forget.', tags: ['user'] }); Life.charEvent('family', 'debut'); }
    if (played && !u.flags.debut && c.kind !== 'youth' && c.kind !== 'friendly') { u.flags.debut = S.day; Media.news({ type: 'milestone', cred: 'confirmed', outlet: 'clubtv', head: `${u.fn} ${u.ln} makes his senior competitive debut`, body: `Against ${mine === 0 ? res.away.name : res.home.name}.`, tags: ['user'] }); }
    if (c.kind !== 'friendly') { Awards.milestones(); Records.afterMatch(res, c); }
    if (c.kind !== 'friendly' && c.kind !== 'intl' && c.kind !== 'youth') { Rivals.afterMatch(res, f, U || {}, mine === 0 ? res.away.id : res.home.id, won, lost, played); Beefs.afterMatch(res, f, U || {}, mine === 0 ? res.away.id : res.home.id, won, lost, played); }
    if (played && c.kind !== 'friendly' && c.kind !== 'youth') Awards.cupFinal(f, res);
    if (c.kind !== 'intl') Story.selectionResult(sel, played);
    S.lastResult = { day: S.day, rating: played ? U.rating : 0, goals: played ? U.goals : 0, mins: played ? U.mins : 0, lost, won, id: null };
    if (S.clubs[u.club]) World.recalcStrength(S.clubs[u.club]);
  }
  function injuryInbox(inj) {
    Inbox.add({ from: 'Head physio', subj: `Injury: ${inj.name}`, body: `Scans confirm a ${inj.name.toLowerCase()}. Estimated ${inj.days} days out. How do we approach rehab?`, choices: [{ label: 'Conservative rehab (+20% time, low re-injury risk)', act: 'rehab', args: { p: 'conservative' } }, { label: 'Standard plan', act: 'rehab', args: { p: 'standard' } }, { label: 'Aggressive return (-25% time, high re-injury risk)', act: 'rehab', args: { p: 'aggressive' } }], expires: S.day + 2, def: 1, important: 1 });
    Media.news({ type: 'club', cred: 'confirmed', outlet: 'clubtv', head: `${S.user.ln} out for ${inj.days > 60 ? 'months' : inj.days > 21 ? 'weeks' : 'a few days'} with ${inj.name.toLowerCase()}`, body: `The club confirmed the injury.`, tags: ['user'] });
    if (inj.days > 120) Story.schedule({ kind: 'comeback', day: S.day + inj.days });
  }
  Acts.rehab = a => {
    const inj = S.user.inj; if (!inj) return 'Already recovered.';
    inj.plan = a.p;
    if (a.p === 'conservative') { inj.days = Math.round(inj.days * 1.2); inj.total = inj.days; }
    if (a.p === 'aggressive') { inj.days = Math.round(inj.days * 0.75); inj.total = inj.days; Life.memo('manager', 1, 'Pushed to return quickly'); }
    return `Plan set: back in about ${inj.days} days.`;
  };
  Core.on('healed', inj => { Inbox.add({ from: 'Head physio', subj: 'Return to play: cleared', body: `You are fit again after your ${inj.name.toLowerCase()}. Match sharpness will take a few games.${inj.plan === 'aggressive' ? ' The re-injury risk is elevated for a few weeks.' : ''}` }); if (inj.total > 100) Media.news({ type: 'club', cred: 'confirmed', outlet: 'clubtv', head: `${S.user.ln} back in training after long lay-off`, body: `The ${inj.name.toLowerCase()} kept him out for ${inj.total} days.`, tags: ['user'] }); });
  Acts.retire = a => { if (a.yes) { S.user.flags.retiring = 1; Media.news({ type: 'milestone', cred: 'confirmed', outlet: 'wire', head: `${S.user.fn} ${S.user.ln} announces he will retire this summer`, body: 'Tributes have poured in.', tags: ['user'] }); return 'The farewell tour begins.'; } return 'One more year.'; };

  /** 1 July: close the season, roll the world, build the next season. */
  function seasonRoll() {
    const u = S.user;
    const y = S.season;
    Awards.seasonLog();
    Story.gradeObjectives();
    Story.chapterEnd();
    if (u.contract && u.contract.loyalty && u.contract.start < y) Life.pay(u.contract.loyalty, 'Loyalty bonus', 'Bonuses');
    Comp.endSeason();
    Living.seasonEnd();
    Legacy.seasonEnd();
    if (u.flags.retiring || Player.age() >= 40) { retire(); return; }
    // a breakthrough season: the first one where a young player becomes a regular and plays well
    { const s = u.season, avg = s.apps ? s.ratingSum / s.apps : 0; if (!u.flags.breakthrough && !u.youth && Player.age() <= 23 && s.apps >= 25 && avg >= 7.0) { u.flags.breakthrough = S.season; u.fame += 4; Media.news({ type: 'feature', cred: 'confirmed', outlet: 'ledger', head: `Season review: ${u.fn} ${u.ln}'s breakthrough year`, body: `${s.apps} appearances, ${s.goals} goals, ${s.assists} assists and an average rating of ${avg.toFixed(2)}. A year ago few outside ${u.club ? S.clubs[u.club].name : 'the club'} knew the name.`, tags: ['user'] }); } }
    const drift = Dev.userSeasonDrift();
    Inbox.add({ from: 'Development coach', subj: 'End-of-season development review', body: `${Dev.userRead()}${drift.why.length ? ' What shaped this season: ' + drift.why.join(', ') + '.' : ''} ${drift.k > 0.8 ? 'The staff think you have more in you than they believed a year ago.' : drift.k < -0.8 ? 'The staff are less sure how far you will go.' : 'Their view of your ceiling has not changed much.'}` });
    Transfers.seasonEnd();
    World.seasonRoll();
    Object.values(S.players).forEach(p => { p.s = { a: 0, g: 0, as: 0, r: 0, cs: 0 }; delete p.cg; });
    u.season = Player.blankSeason();
    u.yellowsTally = 0;
    Object.values(S.leagues).forEach(l => { delete l.surprise; });
    Comp.newSeason(y + 1);
    if (u.club && !u.youth) Comp.addFriendlies(y + 1, u.club);
    World.setExpectations();
    Story.seasonObjectives();
    Story.chapterStart();
    S.story.benched = 0;
    // a youth player who never made it is released at 19
    // academy scholarship at 17: a small wage and a two-year deal
    if (u.youth && Player.age() === 17 && !u.flags.scholar) { const c = S.clubs[u.club]; u.flags.scholar = { club: c.id, wage: Math.round(Math.max(60, World.wageFor(Player.overall(), c.country, 4) * 0.4) / 10) * 10, start: S.season }; Inbox.add({ from: c.name + ' Academy', subj: 'Academy scholarship contract', body: `You have signed a two-year scholarship: ${Core.money(u.flags.scholar.wage)} a week while you study and train full time. The first-team manager watches the academy games.`, important: 1 }); }
    // at 19 the academy decides: a professional deal and a loan for those close enough, release for the rest
    if (u.youth && Player.age() >= 19 && Player.overall() >= S.clubs[u.club].level - 16) { const c = S.clubs[u.club]; Story.firstTeamCall(true); u.flags.scholar = null; if (Player.overall() < c.level - 8) Transfers.offerLoan(true); }
    if (u.youth && Player.age() >= 19) { const c = S.clubs[u.club]; u.flags.scholar = null; c.youth = c.youth.filter(x => x !== 'U'); u.youth = false; u.club = null; u.contract = null; Inbox.add({ from: c.name + ' Academy', subj: 'Released by the academy', body: 'We will not be offering you a professional contract. Other clubs will see what we saw.' }); Media.news({ type: 'transfer', cred: 'confirmed', outlet: 'ledger', head: `${c.name} release academy graduate ${u.ln}`, body: 'Free agent at 19.', tags: ['user'] }); Transfers.freeAgency(); }
    if (!u.club) Transfers.freeAgency();
    Inbox.add({ from: 'Calendar', subj: `Season ${Core.seasonLabel(y + 1)} begins`, body: 'Pre-season starts today. The summer transfer window is open until 31 August.' });
    Save.auto();
  }
  function retire() {
    const u = S.user;
    S.over = { day: S.day, legacy: Awards.legacy() };
    if (u.club) { const c = S.clubs[u.club]; c.squad = c.squad.filter(x => x !== 'U'); u.history.push(Story.stintSummary(c)); }
    Media.news({ type: 'milestone', cred: 'confirmed', outlet: 'wire', head: `${u.fn} ${u.ln} retires`, body: `${u.career.apps} appearances, ${u.career.goals} goals, ${u.career.trophies.length} trophies. Legacy: ${S.over.legacy.tier}.`, tags: ['user'] });
    Save.auto();
  }

  /** Advance until something needs you: a match, a decision, or a week. */
  function cont(maxDays, stopAtMatch) {
    const startInbox = Inbox.pending().length;
    let res = null;
    for (let i = 0; i < (maxDays || 14); i++) {
      if (S.over) break;
      if (stopAtMatch && matchToday()) return { pending: true };
      res = nextDay();
      if (res) break;
      if (Inbox.pending().length > startInbox || S.inbox.some(m => !m.done && m.important && m.day === S.day - 1)) break;
      if (S.transfer.neg && i > 0) break;
    }
    return res;
  }
  function skip(n, why) { for (let i = 0; i < n; i++) { if (Comp.userFixtures(S.day, 1)[0] && Comp.userFixtures(S.day, 1)[0].day === S.day) break; nextDay(); } }

  return { nextDay, cont, skip, playUserMatch, seasonRoll, fameCeiling, matchToday, prepare };
})();

/** Creating a new career. */
const Game = (() => {
  function newCareer(o) {
    S = { v: 1, day: 0, season: 2026, nextId: 1, matches: [], fixtures: [], comps: {}, cal: [], news: [], inbox: [], created: Date.now(), name: o.fn + ' ' + o.ln };
    Core.seed(o.seed || ((Date.now() % 1e9) | 0));
    World.generate({ country: o.country, stage: o.stage, club: o.club });
    Media.init(); Awards.init(); Story.init(); Transfers.init(); Records.ensure(); S.rivals = null;
    const u = Player.create(o);
    Social.init(u.fame);
    Life.init(o.stage);
    placeUser(o);
    Comp.newSeason(2026);
    if (!u.youth) Comp.addFriendlies(2026, u.club);
    Object.values(S.clubs).forEach(World.recalcStrength);
    World.setExpectations();
    Living.ensureAll();
    u.clubStats = { clubId: u.club, apps: 0, goals: 0, assists: 0, since: S.season };
    Story.seasonObjectives();
    Story.chapterStart();
    const c = S.clubs[u.club];
    Inbox.add({ from: c.mgr.name + (u.youth ? ' (Academy director)' : ' (Manager)'), subj: `Welcome to ${c.name}`, body: `${Player.STAGES[o.stage].desc} I play ${c.mgr.form} with a ${c.mgr.style.toLowerCase()} style. ${u.youth ? 'Impress in the U18 league and the first team will notice.' : 'Pre-season starts now: show me what you can do.'} First: what do you want to focus on in training this week?`,
      choices: [{ label: 'Technical work (control, dribbling)', act: 'weekFocus', args: { k: 'technical' } }, { label: 'Physical work (gym, speed)', act: 'weekFocus', args: { k: 'physical' } }, { label: 'Learn the system (tactical)', act: 'weekFocus', args: { k: 'tactical' } }], expires: 6, def: 2, important: 1 });
    Media.news({ type: 'club', cred: 'confirmed', outlet: 'clubtv', head: u.youth ? `${c.name} academy welcomes ${u.fn} ${u.ln}` : `${c.name} confirm the arrival of ${u.fn} ${u.ln}`, body: `${u.fn} ${u.ln} (${Player.age()}, ${u.pos}, ${S.nations[u.nat].name}) joins ${c.name}.`, tags: ['user'] });
    Social.refreshFeed();
    S.rs = Core.getSeed();
    return S;
  }
  Acts.weekFocus = a => {
    const u = S.user;
    const plans = { technical: ['team','technical','technical','tactical','recovery'], physical: ['team','gym','speed','gym','recovery'], tactical: ['team','tactical','position','tactical','recovery'] };
    if (u.job > 0) u.plan = ['rest', plans[a.k][1], 'rest', 'team', 'rest']; else u.plan = plans[a.k].slice();
    if (u.pos === 'GK') u.plan[2] = 'goalkeeping';
    Life.memo('manager', 1, 'Chose ' + a.k + ' focus in week one');
    return 'Training plan set. Change it any time in the Training Centre.';
  };
  function placeUser(o) {
    const u = S.user, cc = o.country;
    const grp = Data.POS_GROUP[u.pos];
    // goals scored before the game starts: strikers many, midfielders some, defenders few, keepers none
    // a career so far that fits the starting age: a 17-year-old elite player has a few seasons behind them, a 34-year-old many
    const yrs = Core.clamp((Player.age() - 16) / Math.max(1, Player.STAGES[o.stage].age - 16), 0.15, 1.8);
    const sc = n => Math.round(n * yrs);
    const startGoals = (a1, a2, m1, m2) => sc(grp === 'ATT' ? Core.ri(a1, a2) : grp === 'MID' ? Core.ri(m1, m2) : grp === 'DEF' ? Core.ri(0, Math.ceil(m2 / 3)) : 0);
    let club;
    const byTier = t => S.leagues[cc + t].clubs.map(id => S.clubs[id]).sort((a, b) => b.str - a.str);
    const chosen = o.club && Object.values(S.clubs).find(c => c.name === o.club && c.country === cc);
    if (o.stage === 'youth') { const yl = S.leagues[cc + 'Y']; club = chosen && yl.clubs.includes(chosen.id) ? chosen : yl.clubs.map(id => S.clubs[id]).sort((a, b) => b.youthFac - a.youthFac)[Core.ri(0, 3)]; club.youth.push('U'); u.club = club.id; u.contract = { club: club.id, wage: 120, start: S.season, end: S.season + 2, signOn: 0, goal: 0, assist: 0, app: 0, loyalty: 0, clause: 0, image: 100, role: 'Academy scholar', signed: 0 }; return; }
    if (chosen && (o.stage === 'established' || o.stage === 'elite')) club = chosen;
    else if (o.stage === 'amateur') club = Core.pick(byTier(5).slice(3, 10));
    else if (o.stage === 'semipro') club = Core.pick(byTier(4).slice(3, 10));
    else if (o.stage === 'lower') club = Core.pick(byTier(3).slice(2, 10));
    else if (o.stage === 'established') club = Core.pick(byTier(1).slice(6, 13));
    else club = byTier(1)[Core.ri(0, 1)];
    club.squad.push('U'); u.club = club.id;
    const off = Transfers.makeOffer(club, 'renewal');
    u.contract = { club: club.id, wage: o.stage === 'amateur' ? 40 : o.stage === 'semipro' ? Math.max(250, off.wage) : off.wage, start: S.season, end: S.season + (o.stage === 'elite' ? 3 : 1), signOn: 0, goal: off.goal, assist: off.assist, app: off.app, loyalty: off.loyalty, clause: off.clause, image: off.image, role: off.role, signed: 0 };
    if (o.stage === 'established' || o.stage === 'elite' || o.stage === 'lower') S.transfer.agent = o.stage === 'elite' ? 'a1' : 'a4';
    if (o.stage === 'elite') { u.trust = 70; u.tact = 70; u.rep = 30; u.intlCaps = sc(Core.ri(25, 50)); u.intlGoals = startGoals(8, 25, 0, 6); u.intlLock = u.nat; u.career.apps = sc(Core.ri(220, 300)); u.career.goals = startGoals(90, 150, 10, 40); u.career.assists = sc(Core.ri(30, 70)); u.career.ratingSum = u.career.apps * 7.3; }
    if (o.stage === 'established') { u.trust = 55; u.tact = 50; u.career.apps = sc(Core.ri(90, 140)); u.career.goals = startGoals(25, 45, 3, 12); u.career.ratingSum = u.career.apps * 6.8; }
    if (o.stage === 'lower') { u.trust = 50; u.tact = 40; u.career.apps = sc(Core.ri(30, 60)); u.career.goals = startGoals(6, 18, 0, 4); u.career.ratingSum = u.career.apps * 6.7; }
  }
  return { newCareer };
})();
