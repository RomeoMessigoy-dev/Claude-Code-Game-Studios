// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does living the week feel like a living football world that keeps producing stories?
// Date: 2026-12-21
// The news network, journalists with memory, credibility of stories, match reports, interviews,
// press conferences, paparazzi and the controversy engine.
'use strict';

/** Decision handlers, keyed by name so inbox choices survive save and load. */
const Acts = {};

const Media = (() => {
  const { pick, chance, ri, r, clamp, fill, gauss } = Core;
  const CRED = { confirmed: 'Confirmed', reliable: 'Reliable source', rumour: 'Rumour', speculation: 'Speculation', gossip: 'Gossip' };

  function init() {
    S.media = { journalists: Data.JOURNALISTS.map((j, i) => Object.assign({ id: 'j' + i, rel: 0, mem: [] }, j)), cons: [] };
    S.news = [];
  }
  const outlet = id => Data.OUTLETS.find(o => o.id === id) || Data.OUTLETS[0];
  function journoFor(beat, outletId) {
    const js = S.media.journalists.filter(j => (!beat || j.beat === beat) && (!outletId || j.outlet === outletId));
    return js.length ? pick(js) : pick(S.media.journalists);
  }
  function remember(j, kind, text) { j.mem.push({ day: S.day, kind, text }); if (j.mem.length > 20) j.mem.shift(); }

  /** Publish a story. cred: confirmed | reliable | rumour | speculation | gossip. */
  function news(o) {
    const j = o.journo || (o.outlet ? journoFor(null, o.outlet) : null);
    const item = { id: Core.uid('n'), day: S.day, type: o.type || 'world', cred: o.cred || 'confirmed', outlet: o.outlet || (j && j.outlet) || 'wire', by: j ? j.name : '', head: o.head, body: o.body || '', tags: o.tags || [], story: o.story || null, sent: o.sent || 0 };
    // never contradict: a rumour about a story that is already resolved is dropped
    if (item.story && S.flagsResolved && S.flagsResolved[item.story] && item.cred !== 'confirmed') return null;
    if (['opinion', 'gossip', 'analysis', 'rumour', 'pundit', 'presser'].includes(item.type) && Fresh.staleHead(item.head)) return null;
    S.news.unshift(item);
    if (S.news.length > 450) S.news.length = 450;
    if (item.tags.includes('user')) { S.unreadNews = (S.unreadNews || 0) + 1; Core.emit('userNews', item); }
    return item;
  }
  function resolveStory(storyId) { S.flagsResolved = S.flagsResolved || {}; S.flagsResolved[storyId] = S.day; }

  const userName = () => S.user.fn + ' ' + S.user.ln;
  const clubName = () => S.user.club ? S.clubs[S.user.club].name : '';

  /** Match report and reactions after the user's match. */
  function matchReport(res, fx) {
    const u = S.user, U = res.user;
    const mine = U && U.side >= 0 ? U.side : (res.home.id === u.club ? 0 : 1);
    const my = mine === 0 ? res.home : res.away, opp = mine === 0 ? res.away : res.home;
    const gf = mine === 0 ? res.hs : res.as, ga = mine === 0 ? res.as : res.hs;
    const won = gf > ga, lost = gf < ga;
    const late = res.events.some(e => e.t === 'goal' && e.m >= 85);
    const o = { u: userName(), ln: u.ln, my: my.name, opp: opp.name, s: `${gf}-${ga}`, comp: res.comp.split(' \u00b7 ')[0] };
    let head;
    const played = U && U.mins > 0;
    if (played && U.goals >= 3) head = fill(Fresh.line('mh1', ['{u} hat-trick sinks {opp}', 'Three for {ln} as {my} beat {opp} {s}', 'Unstoppable {ln} hits a hat-trick']), o);
    else if (played && U.goals === 2) head = fill(Fresh.line('mh2', ['{ln} double fires {my} past {opp}', 'Two-goal {ln} the difference for {my}']), o);
    else if (played && U.goals === 1 && won) head = fill(Fresh.line('mh3', ['{ln} strikes as {my} beat {opp} {s}', '{ln} on target in {my} win', '{ln}\u2019s goal settles it against {opp}']), o);
    else if (played && U.red) head = fill(Fresh.line('mh4', ['{ln} sees red as {my} {res}', 'Red mist: {ln} sent off against {opp}']), Object.assign(o, { res: won ? 'hold on' : lost ? 'lose' : 'draw' }));
    else if (played && U.errors && lost) head = fill('Costly error from {ln} as {my} fall to {opp}', o);
    else if (late && won) head = fill(Fresh.line('mh5', ['Late drama! {my} snatch it against {opp}', 'Stoppage-time joy for {my}']), o);
    else if (late && lost) head = fill('Late heartbreak for {my} against {opp}', o);
    else if (won) head = fill(Fresh.line('mh6', ['{my} beat {opp} {s}', '{my} see off {opp}', 'Comfortable night for {my}', '{my} too strong for {opp}', 'Three points for {my} against {opp}', '{my} get the job done against {opp}', '{my} take care of {opp} {s}']), o);
    else if (lost) head = fill(Fresh.line('mh7', ['{my} beaten {s} by {opp}', '{opp} stun {my}', 'Frustration for {my} against {opp}']), o);
    else head = fill(Fresh.line('mh8', ['{my} and {opp} share the points', 'Stalemate between {my} and {opp}']), o);
    if (res.pens) head += ` (${res.pens[mine]}-${res.pens[1 - mine]} pens)`;
    const names = {}; res.lineups.forEach(l => l.xi.concat(l.bench).forEach(p => { names[p.id] = p.name; }));
    const scorers = res.events.filter(e => e.t === 'goal' && names[e.pid]).map(e => `${names[e.pid]} ${e.m}'`);
    const body = `${res.home.name} ${res.hs}-${res.as} ${res.away.name} (${res.comp}). xG ${res.stats.xg[0]}-${res.stats.xg[1]}, possession ${res.stats.poss[0]}-${res.stats.poss[1]}%. ${scorers.length ? 'Goals: ' + scorers.join(', ') + '. ' : ''}` +
      (played ? `${u.ln} played ${U.mins} minutes and was rated ${U.rating.toFixed(1)}${U.motm ? ', named player of the match' : ''}.` : U && U.inSquad ? `${u.ln} was an unused substitute.` : `${u.ln} was not involved.`) + ` Player of the match: ${res.motm}.`;
    if (played && res.cond && res.cond.k !== 'clear' && res.cond.k !== 'cloud' && chance(0.5)) o.wx = ` in ${res.cond.w.toLowerCase()}`;
    const paper = played ? paperRatings(res, U, won, lost) : null;
    if (paper) res.paper = paper;
    news({ type: 'match', cred: 'confirmed', journo: journoFor('match'), head, body: body + (o.wx ? ` Played${o.wx} before ${Core.num(res.cond.crowd)}.` : '') + (paper ? ' Paper ratings: ' + paper.map(x => `${x.outlet} ${x.r}`).join(', ') + '.' : ''), tags: ['user', 'match'] });
    // a pundit's take when the performance stands out
    if (played && (U.rating >= 8.3 || U.rating <= 5.6)) {
      const p = journoFor('pundit');
      const harsh = p.tone === 'harsh' || p.rel < -20;
      const good = U.rating >= 8.3;
      const memo = p.mem.find(m => m.kind === 'boast');
      const line = good ? (harsh && memo ? `"He talks a lot, but tonight he backed it up," says ${p.name}.` : `"That is a player who belongs at a higher level," says ${p.name}.`)
        : (harsh ? `"Not good enough. ${memo ? 'After what he said last month, he needs to look in the mirror.' : 'He went hiding.'}" says ${p.name}.` : `"An off night. It happens," says ${p.name}.`);
      news({ type: 'opinion', cred: 'confirmed', journo: p, head: good ? `${p.name}: ${u.ln} was outstanding` : `${p.name} questions ${u.ln} after ${o.opp} display`, body: line, tags: ['user', 'opinion'] });
    }
    // analyst piece now and then
    if (played && chance(0.18)) {
      const a = journoFor('analyst');
      const key = U.dribblesWon >= 4 ? `${U.dribblesWon} successful dribbles` : U.keyPasses >= 3 ? `${U.keyPasses} key passes` : U.tackles + U.interceptions >= 6 ? `${U.tackles + U.interceptions} ball recoveries` : `${U.passOk}/${U.passes} passes completed`;
      news({ type: 'analysis', cred: 'confirmed', journo: a, head: `Analysis: how ${u.ln} ${U.rating >= 7 ? 'shaped' : 'struggled in'} ${my.name}\u2019s ${won ? 'win' : lost ? 'defeat' : 'draw'}`, body: `${a.name} looks at the numbers: ${key}, xG ${U.xg.toFixed(2)} from ${U.shots} shot${U.shots === 1 ? '' : 's'}. ${Match.styleFit(u.style, (S.clubs[u.club] || { mgr: { style: '' } }).mgr.style) === 1 ? 'His ' + u.style.toLowerCase() + ' profile fits the manager\u2019s system.' : 'His ' + u.style.toLowerCase() + ' profile is not a natural fit for the manager\u2019s ' + ((S.clubs[u.club] || { mgr: { style: 'system' } }).mgr.style.toLowerCase()) + ' approach.'}`, tags: ['user', 'analysis'] });
    }
    return head;
  }

  /** Post-match interview decision, shaped by what just happened and what is going on. */
  function postMatchInterview(res) {
    const u = S.user, U = res.user;
    if (!U || U.mins < 20) return;
    // reporters want you after games that say something, not after every one
    const notable = U.goals || U.assists || U.red || U.rating >= 7.5 || U.rating <= 5.8 || res.big || (S.transfer && S.transfer.saga && S.transfer.saga.heat > 30);
    if (!notable && !(Fresh.ok('pmi', 6) && chance(0.25))) return;
    Fresh.mark && Fresh.mark('pmi');
    const mine = U.side, gf = mine === 0 ? res.hs : res.as, ga = mine === 0 ? res.as : res.hs;
    const j = journoFor(chance(0.5) ? 'match' : 'pundit');
    const saga = S.transfer && S.transfer.saga && S.transfer.saga.heat > 30;
    let q, choices;
    if (saga && chance(0.5)) {
      q = `"There are reports linking you with ${S.clubs[S.transfer.saga.club] ? S.clubs[S.transfer.saga.club].name : 'a move'}. Will you be here next season?"`;
      choices = [
        { label: 'Pledge loyalty: "I\u2019m staying, 100%."', act: 'interview', args: { kind: 'pledge', j: j.id } },
        { label: '"I\u2019m focused on football."', act: 'interview', args: { kind: 'neutral', j: j.id } },
        { label: 'Keep options open: "Never say never."', act: 'interview', args: { kind: 'open', j: j.id } },
        { label: 'Decline to answer and walk off', act: 'interview', args: { kind: 'snub', j: j.id } },
      ];
    } else if (gf < ga) {
      const refEv = res.events.some(e => (e.t === 'pen' && e.side !== mine) || (e.t === 'red' && e.side === mine));
      q = `"${gf === 0 ? 'No goals' : 'A defeat'} against ${mine === 0 ? res.away.name : res.home.name}. What went wrong?"`;
      choices = [
        { label: 'Take responsibility: "We have to be better. Me first."', act: 'interview', args: { kind: 'humble', j: j.id } },
        { label: refEv ? 'Blame the referee: "That decision killed us."' : 'Blame the conditions and luck', act: 'interview', args: { kind: refEv ? 'ref' : 'excuse', j: j.id } },
        { label: 'Call out teammates: "Some players didn\u2019t turn up."', act: 'interview', args: { kind: 'blame', j: j.id } },
        { label: 'No comment', act: 'interview', args: { kind: 'snub', j: j.id } },
      ];
    } else {
      q = U.rating >= 7.8 ? `"An outstanding night for you. Best performance of your career?"` : `"Three points. How do you assess your own game?"`;
      choices = [
        { label: 'Credit the team: "It\u2019s about the group."', act: 'interview', args: { kind: 'team', j: j.id } },
        { label: 'Confident: "This is just the start. I\u2019m going to the top."', act: 'interview', args: { kind: 'boast', j: j.id } },
        { label: 'Dig at critics: "Write about that, then."', act: 'interview', args: { kind: 'dig', j: j.id } },
        { label: 'Thank the fans', act: 'interview', args: { kind: 'fans', j: j.id } },
      ];
    }
    Inbox.add({ from: j.name + ' (' + outlet(j.outlet).name + ')', subj: 'Post-match interview request', body: q, choices, expires: S.day + 1, def: 1, kind: 'media' });
  }

  Acts.interview = (a) => {
    const u = S.user, j = S.media.journalists.find(x => x.id === a.j) || S.media.journalists[0];
    const media = u.pers.media / 20, temper = u.pers.temperament / 20;
    const misquote = chance(0.08 * (1.4 - media)) && a.kind !== 'snub';
    const c = S.clubs[u.club];
    let head = '', body = '', cred = 'confirmed';
    switch (a.kind) {
      case 'pledge': u.pledges.push({ day: S.day, kind: 'stay', club: u.club }); remember(j, 'pledge', 'Promised to stay at ' + c.name); u.fans += 6; head = `${u.ln}: "I\u2019m staying at ${c.short}, 100%"`; body = `${u.ln} has publicly committed his future to ${c.name}. Supporters will hold him to it.`; if (S.transfer && S.transfer.saga) S.transfer.saga.heat -= 25; break;
      case 'neutral': head = `${u.ln} refuses to be drawn on future`; body = `"I\u2019m focused on football," said ${u.ln}.`; break;
      case 'open': u.fans -= 5; head = `${u.ln} keeps door open: "Never say never"`; body = `${u.ln}\u2019s refusal to commit will alarm ${c.name} fans and alert suitors.`; if (S.transfer && S.transfer.saga) S.transfer.saga.heat += 20; Transfers.bumpInterest(0.06); remember(j, 'open', 'Kept transfer options open'); break;
      case 'snub': j.rel -= 12; remember(j, 'snub', 'Walked out of an interview'); head = `${u.ln} storms past reporters`; body = `${u.ln} declined to speak after the game.`; if (j.tone !== 'friendly') u.rep -= 1; break;
      case 'humble': j.rel += 5; u.trust += 2; u.rep += 2; head = `${u.ln}: "Me first. We have to be better."`; body = `${u.ln} took responsibility after the defeat.`; break;
      case 'excuse': u.rep -= 1; head = `${u.ln} blames luck after defeat`; body = `"Nothing went for us," said ${u.ln}.`; break;
      case 'ref': head = `${u.ln} slams referee after defeat`; body = `${u.ln} was furious with the officials. The governing body is reviewing his comments.`; controversy({ kind: 'referee', title: 'Referee criticism', cause: 'Post-match comments about the officials', sev: 2, truth: true }); break;
      case 'blame': head = `${u.ln} turns on his own teammates`; body = `"Some players didn\u2019t turn up," said ${u.ln}. The dressing room will not like it.`; Life.teamRelAll(-8); controversy({ kind: 'teammates', title: 'Criticising teammates in public', cause: 'Post-match interview', sev: 3, truth: true }); break;
      case 'team': u.trust += 1; Life.teamRelAll(2); head = `${u.ln} credits teammates`; body = `"It\u2019s about the group," said ${u.ln}.`; break;
      case 'boast': u.fame += 1; remember(j, 'boast', 'Said he is going to the top'); head = `${u.ln}: "This is just the start. I\u2019m going to the top."`; body = `Big words from ${u.ln}. Pundits will remember them.`; u.rep += temper > 0.6 ? -1 : 0; break;
      case 'dig': j.rel -= 8; u.fame += 1.5; remember(j, 'dig', 'Mocked critics'); head = `${u.ln} hits back at critics`; body = `"Write about that, then," said ${u.ln}, in a pointed message to his doubters.`; u.rep -= 2; if (chance(0.35)) controversy({ kind: 'media', title: 'Feud with the press', cause: 'A dig at critics after the match', sev: 1, truth: true }); break;
      case 'fans': u.fans += 4; head = `${u.ln} salutes the supporters`; body = `"They carried us," said ${u.ln}.`; break;
    }
    if (misquote && Fresh.once('misquote', 90)) {
      // what gets twisted depends on what was actually said
      const twist = { boast: ['says the club is too small for him', 'thinks he is better than his teammates'], humble: ['admits he is not good enough', 'says he is finished at this level'], dig: ['attacks the fans', 'mocks his own supporters'], excuse: ['blames the manager', 'says the tactics are wrong'], team: ['hints at a rift in the squad', 'says some teammates do not care', 'questions the dressing room'], fans: ['flirts with a rival club\u2019s supporters', 'says the fans are fickle'] }[a.kind] || ['wants out', 'is ready to leave'];
      const t = Fresh.line('mq-' + (a.kind || 'x'), twist);
      news({ type: 'gossip', cred: 'speculation', journo: journoFor('gossip'), head: `${u.ln} ${t}? Interview remarks spark debate`, body: `A clipped quote from ${u.ln}\u2019s interview is circulating without context. What he actually said: ${head.replace(/^[^:]*:\s*/, '')}`, tags: ['user'] });
      controversy({ kind: 'misquote', title: 'Misunderstood remarks', cause: `A clipped quote made it look as though ${u.ln} ${t}`, sev: 1, truth: false });
    }
    u.fans = clamp(u.fans, 0, 100); u.trust = clamp(u.trust, 0, 100);
    news({ type: 'interview', cred, journo: j, head, body, tags: ['user', 'interview'] });
    Social.reactTo(a.kind === 'pledge' || a.kind === 'fans' || a.kind === 'team' || a.kind === 'humble' ? 'praise' : a.kind === 'blame' || a.kind === 'ref' ? 'angry' : 'mixed', 'interview');
    return head;
  };

  /** Feature interview offers: accept to grow fame and a journalist relationship. */
  function interviewOffer() {
    const u = S.user;
    if (u.fame < 8 || !chance(0.12 + u.fame / 400)) return;
    const j = pick(S.media.journalists.filter(x => x.beat !== 'match'));
    const o = outlet(j.outlet);
    Inbox.add({ from: j.name + ' (' + o.name + ')', subj: `Feature interview request from ${o.name}`, body: `${j.name} would like a sit-down interview about your career and life off the pitch. ${j.rel < -10 ? 'You have history with this journalist.' : ''} It will take an evening.`,
      choices: [{ label: 'Accept and open up', act: 'feature', args: { j: j.id, mode: 'open' } }, { label: 'Accept, but keep it professional', act: 'feature', args: { j: j.id, mode: 'safe' } }, { label: 'Decline politely', act: 'feature', args: { j: j.id, mode: 'no' } }], expires: S.day + 4, def: 2, kind: 'media' });
  }
  Acts.feature = (a) => {
    const u = S.user, j = S.media.journalists.find(x => x.id === a.j);
    if (a.mode === 'no') { j.rel -= j.tone === 'sensational' ? 6 : 2; remember(j, 'declined', 'Declined an interview'); return 'You declined.'; }
    if (!Life.useEvening('Interview with ' + j.name)) return 'You have no free evening today.';
    const o = outlet(j.outlet);
    if (a.mode === 'open') {
      u.fame += 2 + o.rel; j.rel += 10; u.rep += u.pers.media >= 12 ? 3 : -1;
      remember(j, 'openup', 'Gave an open interview');
      const risky = u.pers.media < 9 && chance(0.3);
      news({ type: 'interview', cred: 'confirmed', journo: j, head: risky ? `${u.ln} opens up \u2014 and raises eyebrows` : Fresh.line('int-open', [`${u.ln}: my life, my football and what comes next`, `${u.ln} opens up on the pressure of the game`, `${u.ln}: "I play for the people who believed in me"`, `Inside the mind of ${u.ln}`, `${u.ln} on family, fame and the next step`]), body: risky ? `${u.ln}\u2019s candid remarks about his manager\u2019s tactics will not go down well at the training ground.` : `A revealing interview with ${o.name}, covering ${u.ln}\u2019s family, ambitions and the pressure of fame.`, tags: ['user', 'interview'] });
      if (risky) { u.trust -= 6; Life.memo('manager', -8, 'Criticised tactics in an interview'); }
      Social.reactTo('praise', 'interview');
    } else { u.fame += 1; j.rel += 5; news({ type: 'interview', cred: 'confirmed', journo: j, head: Fresh.line('int-safe', [`${u.ln} on hard work and ambition`, `${u.ln}: "Every day is a chance to improve"`, `${u.ln} talks targets for the season`, `A measured ${u.ln} keeps his focus on the pitch`, `${u.ln}: "The team comes first"`]), body: `A measured interview with ${o.name}.`, tags: ['user', 'interview'] }); }
    return 'Interview done.';
  };

  /** Paparazzi: a public outing may be photographed. Context decides the spin. */
  function paparazzi(act) {
    const u = S.user;
    let p = T.paparazziBase * Math.pow(Math.max(1, u.fame) / 50, 0.8) * (u.staff.includes('security') ? 0.3 : 1) * (act.lowKey ? 0.4 : 1) * ({ restaurant: 0.8, event: 1.6, nightlife: 1.5, holiday: 1.2, shopping: 0.7, purchase: 1.0, celeb: 2.0, family: 0.4, charity: 1.2 }[act.kind] || 1);
    if (!chance(Math.min(0.95, p))) return null;
    const nextMatch = Comp.userFixtures(S.day, 1)[0];
    const daysToMatch = nextMatch ? nextMatch.day - S.day : 99;
    const lastRes = S.lastResult;
    const lostRecently = lastRes && lastRes.lost && S.day - lastRes.day <= 2;
    const j = journoFor('gossip');
    const city = S.clubs[u.club] ? S.clubs[u.club].city : 'the city';
    let head, body, tone = 0, ctx = '';
    const o = { ln: u.ln, u: u.fn + ' ' + u.ln, v: act.venue || 'a restaurant', city, celeb: act.celeb ? act.celeb.name : '', crole: act.celeb ? act.celeb.role.toLowerCase() : '', item: act.item || '' };
    const star = u.fame >= 60 ? 'Superstar ' : u.fame >= 30 ? '' : 'Young footballer ';
    switch (act.kind) {
      case 'restaurant': head = fill(Fresh.line('mh9', [star + '{u} spotted at {v} in {city}', '{ln} dines at {v}', 'Dinner date? {ln} pictured leaving {v}']), o); tone = 0; break;
      case 'event': head = fill(Fresh.line('mh10', [star + '{u} spotted at exclusive event: {v}', '{ln} steals the show at {v}', 'Fans question {ln}\u2019s latest public appearance']), o); tone = 1; break;
      case 'nightlife': head = fill(Fresh.line('mh11', ['{ln} pictured leaving {v} at 3am', 'Late night for {ln} at {v}', '{ln} parties at {v}']), o); tone = -1; break;
      case 'holiday': head = fill(Fresh.line('mh12', ['{ln} soaks up the sun in {v}', 'Bronzed {ln} jets off to {v}', 'Inside {ln}\u2019s luxury break in {v}']), o); tone = 0; break;
      case 'shopping': head = fill(Fresh.line('mh13', ['{ln} splashes out on designer shopping spree', '{ln} spotted shopping in {city}']), o); tone = 0; break;
      case 'purchase': head = fill(Fresh.line('mh14', ['Footballer {u} buys {item}', '{ln}\u2019s new {item} turns heads', 'Revealed: {ln} purchases {item}']), o); tone = 0; break;
      case 'celeb': head = fill(Fresh.line('mh15', ['{ln} and {crole} {celeb} spotted together', 'Are {ln} and {celeb} an item?', '{celeb} and {ln}: the photos everyone is talking about']), o); tone = 1; break;
      case 'family': head = fill('{ln} enjoys quiet day out with family', o); tone = 2; break;
      case 'charity': head = fill('{ln} lends support at {v}', o); tone = 2; break;
      case 'argument': head = fill(Fresh.line('mh16', ['{ln} in heated row outside {v}', 'Tempers flare: {ln} clashes with photographer']), o); tone = -2; break;
      default: head = fill('{ln} out and about in {city}', o);
    }
    if (daysToMatch <= 1 && (act.kind === 'nightlife' || act.kind === 'event')) { ctx = ` Pictured less than ${daysToMatch === 0 ? 'a day' : '48 hours'} before ${nextMatch ? Comp.sideName(nextMatch.h === u.club ? nextMatch.a : nextMatch.h) : 'a match'}.`; tone -= 2; }
    if (lostRecently && (act.kind === 'nightlife' || act.kind === 'event' || act.kind === 'holiday')) { ctx += ' Days after a painful defeat.'; tone -= 2; }
    body = (act.kind === 'celeb' ? `Photographers caught ${u.ln} with ${o.celeb}. Neither has commented.` : `Photographers caught ${u.ln} ${act.kind === 'holiday' ? 'on holiday' : 'out in ' + city}.`) + ctx;
    news({ type: 'gossip', cred: act.kind === 'celeb' && chance(0.5) ? 'speculation' : 'gossip', journo: j, head, body, tags: ['user', 'gossip', 'paparazzi'] });
    u.fame += 0.4 + (tone > 0 ? 0.6 : 0);
    u.rep += tone * 0.8;
    u.privacy = clamp(u.privacy - 3, 0, 100);
    if (tone <= -2) {
      Life.memo('manager', -6, 'Photographed partying at a bad time');
      u.trust -= 5; u.fans -= 6;
      Social.reactTo('lifestyleBad', 'paparazzi');
      Life.sponsorReact(-1, 'party photos');
      if (tone <= -3) controversy({ kind: 'lifestyle', title: 'Partying at the wrong time', cause: head, sev: 2, truth: true });
    } else Social.reactTo(tone > 0 ? 'lifestyle' : 'mixed', 'paparazzi');
    if (act.kind === 'celeb') Story.celebLink && Story.celebLink(act.celeb);
    return head;
  }

  /** Open a controversy. The user decides how to respond; it has a cause and consequences. */
  function controversy(o) {
    const u = S.user;
    if (S.media.cons.some(c => c.kind === o.kind && c.stage === 'open')) { const c = S.media.cons.find(c => c.kind === o.kind && c.stage === 'open'); c.heat += 15 * o.sev; return c; }
    const c = { id: Core.uid('k'), day: S.day, kind: o.kind, title: o.title, cause: o.cause, sev: o.sev, heat: 20 * o.sev + 10, truth: o.truth, stage: 'open', resp: null, notes: [] };
    S.media.cons.unshift(c);
    if (S.media.cons.length > 40) S.media.cons.length = 40;
    u.rep -= o.sev * 2;
    const j = journoFor(o.sev >= 3 ? 'gossip' : 'pundit');
    news({ type: 'controversy', cred: o.truth ? 'reliable' : 'rumour', journo: j, head: conHead(c), body: `${o.cause}. ${o.truth ? '' : 'The claims have not been verified.'}`, tags: ['user', 'controversy'], story: c.id });
    const choices = [
      { label: 'Respond and clarify', act: 'conRespond', args: { id: c.id, r: 'clarify' }, hint: 'Explain your side.' },
      { label: 'Deny it', act: 'conRespond', args: { id: c.id, r: 'deny' }, hint: o.truth ? 'Risky: it is true.' : 'It is not true.' },
      { label: 'Apologise publicly', act: 'conRespond', args: { id: c.id, r: 'apologise' } },
      { label: 'Stay silent', act: 'conRespond', args: { id: c.id, r: 'silent' } },
    ];
    if (u.pers.temperament >= 12) choices.push({ label: 'Double down', act: 'conRespond', args: { id: c.id, r: 'double' }, hint: 'Your temperament wants this.' });
    Inbox.add({ from: u.staff.includes('media') ? 'Your media advisor' : 'Club press office', subj: 'CONTROVERSY: ' + c.title, body: `${o.cause}. The story is ${o.sev >= 3 ? 'everywhere' : 'gathering pace'}. How do you want to handle it?`, choices, expires: S.day + 3, def: 3, kind: 'controversy', important: 1 });
    Social.reactTo('angry', 'controversy');
    Life.sponsorReact(-o.sev * 0.6, c.title.toLowerCase());
    consequences(c, 'open');
    return c;
  }
  function conHead(c) {
    const ln = S.user.ln;
    return ({ referee: `${ln} faces charge after referee outburst`, teammates: `Reports emerge of disagreement between ${ln} and teammates`, lifestyle: `Fans furious as ${ln}\u2019s night out is revealed`, misquote: `${ln} remarks spark backlash`, media: `${ln} in war of words with the press`,
      red: `${ln}\u2019s red card leaves teammates fuming`, social: `${ln}\u2019s social media post sparks fury`, celebration: `${ln}\u2019s celebration in front of rival fans sparks anger`, manager: `${ln} and manager in training-ground bust-up`, transfer: `${ln} wants out: transfer request sparks fan anger`,
      tactics: `${ln} frustrated with role in manager\u2019s system`, contract: `${ln} contract talks hit an impasse`, leak: `Leaked messages: ${ln}\u2019s private chats surface`, late: `${ln} disciplined after arriving late for training`, public: `${ln} in public row`, rumour: `Claims about ${ln}\u2019s private life circulate online` })[c.kind] || `${ln} at centre of controversy`;
  }
  /** Club and governing-body consequences when a controversy opens. */
  function consequences(c, when) {
    const u = S.user, wage = u.contract ? u.contract.wage : 0;
    if (when !== 'open') return;
    if (c.kind === 'referee' && chance(0.6)) { const ban = chance(0.4) ? 1 : 0; const fine = Math.round(Math.max(2000, wage * 0.5) / 100) * 100; Life.pay(-fine, 'Governing body fine: comments about officials', 'Fines'); if (ban) u.susp = (u.susp || 0) + ban; c.notes.push(`Fined ${Core.money(fine)}${ban ? ' and banned for 1 match' : ''}.`); news({ type: 'discipline', cred: 'confirmed', outlet: 'wire', head: `${u.ln} fined${ban ? ' and banned' : ''} for comments about referee`, body: c.notes[c.notes.length - 1], tags: ['user'] }); }
    if (c.kind === 'lifestyle' || c.kind === 'late' || c.kind === 'manager' || c.kind === 'teammates') { const fine = Math.round(wage * (c.sev >= 3 ? 1 : 0.5)); if (fine > 0) { Life.pay(-fine, 'Club fine: ' + c.title, 'Fines'); c.notes.push(`Club fine of ${Core.money(fine)}.`); } u.trust -= 4 * c.sev; Inbox.add({ from: S.clubs[u.club].mgr.name + ' (Manager)', subj: 'Disciplinary meeting', body: `My office, tomorrow. "${c.title}" is not how we do things here. ${fine ? 'You have been fined ' + Core.money(fine) + '.' : ''}` }); Life.memo('manager', -5 * c.sev, c.title); }
    if (c.kind === 'teammates') Life.teamRelAll(-5);
    if (c.kind === 'celebration') { u.fans -= 4; if (chance(0.4)) { const fine = 5000; Life.pay(-fine, 'Governing body fine: provocative celebration', 'Fines'); c.notes.push('Fined for provoking supporters.'); } }
    u.trust = clamp(u.trust, 0, 100);
  }
  Acts.conRespond = (a) => {
    const u = S.user, c = S.media.cons.find(x => x.id === a.id);
    if (!c || c.stage !== 'open') return 'Already handled.';
    c.resp = a.r;
    const skill = u.pers.media / 20 + (u.staff.includes('media') ? 0.25 : 0);
    let head, rep = 0, heat = 0, fans = 0, trust = 0;
    if (a.r === 'clarify') { heat = -(20 + 30 * skill); rep = 2 + 4 * skill; head = Fresh.line('clarify', [`${u.ln} sets the record straight`, `${u.ln} answers back, calmly`, `${u.ln} gives his side of the story`, `\u201cThat is not what happened\u201d: ${u.ln} responds`, `${u.ln} clears the air`]); }
    if (a.r === 'deny') { if (c.truth) { heat = -15; rep = 1; c.liar = 1; head = `${u.ln} denies claims`; } else { heat = -50; rep = 6; head = `${u.ln} denies claims \u2014 and the evidence backs him`; const j = S.media.journalists.find(x => x.beat === 'gossip'); if (j) j.rel -= 5; } }
    if (a.r === 'apologise') { heat = -45; rep = c.truth ? 4 : -2; fans = 3; trust = 3; head = `${u.ln} apologises: "I let people down"`; }
    if (a.r === 'silent') { heat = c.sev <= 1 ? -20 : -5; rep = c.sev <= 1 ? 1 : -2; head = c.sev <= 1 ? null : `Silence from ${u.ln} as pressure grows`; }
    if (a.r === 'double') { heat = 25; rep = -5; fans = -6; trust = -6; u.fame += 2; head = `${u.ln} doubles down: "I said what I said"`; }
    c.heat = Math.max(0, c.heat + heat); u.rep += rep; u.fans = clamp(u.fans + fans, 0, 100); u.trust = clamp(u.trust + trust, 0, 100);
    if (head) news({ type: 'controversy', cred: 'confirmed', outlet: a.r === 'double' ? 'touch' : 'ledger', head, body: `${u.ln} responded to "${c.title}".`, tags: ['user', 'controversy'], story: c.id });
    Social.reactTo(a.r === 'double' ? 'angry' : a.r === 'apologise' || a.r === 'clarify' ? 'support' : 'mixed', 'controversy');
    if (c.liar) Story.schedule({ kind: 'exposed', day: S.day + ri(6, 25), con: c.id });
    return head || 'You said nothing.';
  };
  /** Daily cooling of controversies; closing writes the outcome. */
  function daily() {
    S.media.cons.forEach(c => {
      if (c.stage !== 'open') return;
      c.heat *= T.controversyDecay;
      if (c.heat < 6) { c.stage = 'closed'; resolveStory(c.id); news({ type: 'controversy', cred: 'confirmed', outlet: 'ledger', head: `${S.user.ln} row fades: "${c.title}"`, body: `The story has died down. ${c.resp ? 'His response (' + c.resp + ') shaped how it was received.' : 'He never addressed it.'}`, tags: ['user', 'controversy'], story: null }); }
    });
  }

  /** Newspaper ratings out of 10. Each outlet judges differently: the tabloid loves goals and hates
   *  mistakes, the analysts weigh the work off the ball, the agency stays close to the data. */
  const PAPERS = [
    { id: 'ledger', w: { base: 0, g: 0.9, a: 0.6, err: 0.8, def: 0.12, kp: 0.15 }, spread: 1, noise: 0.35 },
    { id: 'touch', w: { base: 0, g: 1.4, a: 0.5, err: 1.4, def: 0.05, kp: 0.1 }, spread: 1.45, noise: 0.6 },
    { id: 'tactics', w: { base: 0, g: 0.6, a: 0.6, err: 1, def: 0.2, kp: 0.25 }, spread: 0.9, noise: 0.3 },
    { id: 'wire', w: { base: 0, g: 0.8, a: 0.6, err: 0.8, def: 0.1, kp: 0.15 }, spread: 1, noise: 0.25 },
  ];
  const VERDICT = {
    hi: ['Unplayable.', 'Ran the show.', 'A night to remember.', 'Everything went through him.', 'Different class.', 'Took the game by the scruff of the neck.'],
    good: ['Lively and dangerous.', 'Busy, bright, effective.', 'Did his job well.', 'Grew into it.', 'Plenty to like.', 'Tidy and composed.'],
    mid: ['Quiet afternoon.', 'In and out of it.', 'Neither here nor there.', 'Had his moments.', 'Steady, unspectacular.', 'Did little wrong, little right.'],
    low: ['Struggled throughout.', 'Off the pace.', 'Will want to forget this.', 'Bypassed too often.', 'Lost his battle.', 'Never got going.'],
  };
  function paperRatings(res, U, won, lost) {
    const out = [], u = S.user;
    PAPERS.forEach(pp => {
      if (pp.id === 'tactics' && !chance(0.5)) return;
      const w = pp.w;
      let v = 6 + (U.rating - 6.5) * pp.spread + (U.goals * w.g + U.assists * w.a - U.errors * w.err + (U.tackles + U.interceptions) * w.def + U.keyPasses * w.kp) * 0.25 + gauss(0, pp.noise) + (pp.id === 'touch' && u.rep < 40 ? -0.4 : 0) + (pp.id === 'touch' && lost ? -0.3 : 0);
      if (U.mins < 25) v = 6 + (v - 6) * 0.5;
      const r = Math.round(clamp(v, 2, 10));
      const band = r >= 9 ? 'hi' : r >= 7 ? 'good' : r >= 6 ? 'mid' : 'low';
      out.push({ outlet: outlet(pp.id).name, id: pp.id, r, line: Fresh.line('pr-' + band, VERDICT[band]) });
    });
    const s = u.season; s.press = s.press || { n: 0, sum: 0 }; out.forEach(x => { s.press.n++; s.press.sum += x.r; });
    return out;
  }

  /** The manager's pre-match press conference: asked about you, he answers from what he thinks. */
  const PRESSER = {
    praise: ['"{ln} has been outstanding in training. He forces me to pick him."', '"I trust {ln} completely. He knows what I want."', '"{ln}? He is the type of player every manager wants."', '"What {ln} gives us is not only goals. It is the attitude."'],
    patience: ['"{ln} is young. We will not throw him in and burn him."', '"His moment will come. He has to keep working."', '"{ln} is learning every day. I am patient with him."', '"There is a plan for {ln}. Not every plan is quick."'],
    competition: ['"{ln} knows the competition for places is hard. That is good for everyone."', '"Nobody has a shirt here. {ln} included."', '"{ln} and {r} push each other. I like that problem."', '"The door is open for {ln}. He must kick it."'],
    warning: ['"I expect more from {ln}. He knows that."', '"Talent is not enough. {ln} must show me on the training pitch."', '"I will not talk about {ln} in public. We speak inside."', '"Everybody must run. {ln} too."'],
    fit: ['"{ln} is a good player. Whether he suits how we play is another question."', '"We play a certain way. {ln} is still adapting to it."', '"For my system I need different things from that position."'],
    injured: ['"{ln} is working hard with the medical staff. We miss him."', '"No rush with {ln}. We need him for the long run."'],
  };
  function pressConference(oppName) {
    const u = S.user; if (!u.club || u.youth) return;
    if (!Fresh.once('presser', 9) || !chance(0.45)) { return; }
    const c = S.clubs[u.club], m = c.mgr, fit = Boss.tacticalFit(), g = Boss.gradeAvg(), age = Player.age();
    const rival = u.rivalId && S.players[u.rivalId] ? S.players[u.rivalId].ln : 'the others';
    let k;
    if (u.inj) k = 'injured';
    else if (u.trust >= 70 && g >= 2) k = 'praise';
    else if (fit.v < 0.5 && u.trust < 60) k = 'fit';
    else if (g <= 1 || u.trust < 35) k = 'warning';
    else if (age <= 20 && u.season.apps < 8) k = 'patience';
    else k = 'competition';
    const q = Core.fill(Fresh.line('ps-' + k, PRESSER[k]), { ln: u.ln, r: rival });
    const head = k === 'praise' ? Fresh.line('ph-praise', [`${m.name} hails ${u.ln} ahead of ${oppName}`, `${m.name}: ${u.ln} has earned his place`, `"I trust him": ${m.name} backs ${u.ln}`, `${m.name} full of praise for ${u.ln}`]) : k === 'warning' ? `${m.name} sends message to ${u.ln}` : k === 'fit' ? `${m.name} questions ${u.ln}\u2019s fit in his system` : k === 'injured' ? `${m.name} gives ${u.ln} update` : k === 'patience' ? `${m.name}: there is a plan for ${u.ln}` : `${m.name} on the battle for places`;
    news({ type: 'presser', cred: 'confirmed', journo: journoFor('club'), head, body: `Asked about ${u.ln} before ${oppName}, ${m.name} said: ${q}`, tags: ['user', 'presser'] });
    if (k === 'warning' || k === 'fit') { u.conf = clamp(u.conf - 3, 0, 100); Social.reactTo('mixed', 'manager'); }
    if (k === 'praise') u.conf = clamp(u.conf + 3, 0, 100);
  }

  /** A pundit's weekly take on your last five matches, quoting the real numbers. Pundits disagree. */
  function punditWeek() {
    const u = S.user; if (!u.club || u.youth || !chance(0.4) || !Fresh.once('pundit', 10)) return;
    const recent = S.matches.filter(r => r.user && r.kind !== 'friendly').slice(0, 5);
    if (recent.length < 3 || S.media.lastPundit === recent[0].id) return;
    S.media.lastPundit = recent[0].id;
    const played = recent.filter(r => r.user.mins > 0), avg = played.length ? played.reduce((t, r) => t + r.user.rating, 0) / played.length : 0;
    const g = played.reduce((t, r) => t + r.user.goals, 0), a = played.reduce((t, r) => t + r.user.assists, 0), mins = played.reduce((t, r) => t + r.user.mins, 0);
    const ps = S.media.journalists.filter(j => j.beat === 'pundit'); if (!ps.length) return;
    const p = pick(ps), harsh = p.tone === 'harsh' || p.rel < -20;
    const facts = `${played.length} games, ${mins} minutes, ${g} goal${g === 1 ? '' : 's'}, ${a} assist${a === 1 ? '' : 's'}, average rating ${avg ? avg.toFixed(2) : '-'}`;
    let head, take;
    if (played.length <= 1) { head = `${p.name}: why is ${u.ln} not playing?`; take = harsh ? `"If he was good enough he would play. Simple."` : `"I would want to know what is going on behind the scenes."`; }
    else if (avg >= 7.3) { head = Fresh.line('pw-hot', [`${p.name}: ${u.ln} is the form player right now`, `${p.name} picks out ${u.ln}`, `${p.name}: ${u.ln} is a step above`]); take = harsh ? `"I have been hard on him before. Credit where it is due."` : `"He is doing it week after week. That is the difference between good and very good."`; }
    else if (avg && avg < 6.3) { head = Fresh.line('pw-cold', [`${p.name}: ${u.ln} has gone missing`, `${p.name} worried by ${u.ln} slump`, `${p.name}: ${u.ln} needs a reset`, `${p.name}: where has the real ${u.ln} gone?`, `${p.name} on ${u.ln}: "Something is not right"`]); take = harsh ? `"He has been a passenger. ${u.fame > 60 ? 'Big name, small contribution.' : 'Not at this level.'}"` : `"Every player has a dip. It is how he comes out of it."`; }
    else { head = Fresh.line('pw-mid', [`${p.name} on ${u.ln}: steady, but is it enough?`, `${p.name}: what next for ${u.ln}?`]); take = `"Solid. But ${u.fame > 55 ? 'with his profile people want more' : 'he has more in him'}."`; }
    news({ type: 'pundit', cred: 'confirmed', journo: p, head, body: `${p.name} on the last five: ${facts}. ${take}`, tags: ['user', 'opinion'] });
    // a second pundit sometimes disagrees on air
    const o = ps.find(x => x !== p && x.tone !== p.tone);
    if (o && avg && chance(0.3)) news({ type: 'pundit', cred: 'confirmed', journo: o, head: `${o.name} disagrees with ${p.name} on ${u.ln}`, body: `"${avg >= 6.9 ? 'I do not see it. The numbers flatter him.' : 'Unfair. Look at what he does without the ball.'}" says ${o.name}.`, tags: ['user', 'opinion'] });
  }

  /** Controversies that grow out of what is actually happening, each with its cause. Checked twice a month. */
  function contextual() {
    const u = S.user; if (!u.club || u.youth) return;
    const c = S.clubs[u.club], m = c.mgr, ag = u.pers.ambition, tmp = u.pers.temperament;
    const fit = Boss.tacticalFit(), shortMonths = u.flags.ptShort || 0;
    // tactical disagreement: you do not suit the system and are not playing
    if (fit.v < 0.6 && shortMonths >= 1 && chance(0.12 + (ag - 10) / 60 + (tmp - 10) / 80) && Fresh.once('con-tactics', 150))
      return controversy({ kind: 'tactics', title: `Frustrated in ${m.name}\u2019s system`, cause: `${u.ln} has struggled for minutes under ${m.name}, whose ${m.style.toLowerCase()} football asks for things he does not do naturally (${(fit.why[0] || 'his profile').replace(/\byour\b/g, 'his').replace(/\byou\b/g, 'he')}). Friends say he feels misused`, sev: 1, truth: true });
    // contract stand-off: valuable player, deal running down, no new offer
    const left = u.contract && u.contract.end ? Core.dayOf(u.contract.end + 1, 6, 30) - S.day : 9999; // a deal runs to the end of June after its last season
    if (left > 0 && left < 300 && Player.overall() >= c.level - 2 && !(S.transfer && S.transfer.neg) && chance(0.15 + (ag - 10) / 50) && Fresh.once('con-contract', 200))
      return controversy({ kind: 'contract', title: 'Contract talks stall', cause: `With ${Math.round(left / 30)} months left on his deal, ${u.ln} and ${c.name} are far apart: the club has not matched what his camp believes he is worth`, sev: 1, truth: true });
    // an unhappy teammate: the man you pushed out of the side is sulking
    const r = u.rivalId && S.players[u.rivalId];
    if (r && c.squad.includes(r.id) && u.season.apps > r.s.a + 4 && (r.temp || 10) >= 13 && chance(0.25) && Fresh.once('con-rival', 120)) {
      news({ type: 'gossip', cred: 'rumour', journo: journoFor('gossip'), head: `${r.fn} ${r.ln} unhappy at playing second fiddle to ${u.ln}`, body: `${r.ln} has started ${r.s.a} games to ${u.ln}\u2019s ${u.season.apps} and is said to be frustrated. Training has been tense.`, tags: ['user', 'gossip'] });
      Life.teamRelAll(-2); c.chem = clamp((c.chem || 60) - 2, 0, 100);
      return;
    }
  }
  function openHeat() { return S.media.cons.filter(c => c.stage === 'open').reduce((s, c) => s + c.heat, 0); }

  return { init, news, paperRatings, pressConference, punditWeek, contextual, PAPERS, matchReport, postMatchInterview, interviewOffer, paparazzi, controversy, daily, openHeat, CRED, outlet, journoFor, remember, resolveStory };
})();
