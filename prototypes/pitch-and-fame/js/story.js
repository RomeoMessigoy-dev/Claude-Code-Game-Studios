// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does living the week feel like a living football world that keeps producing stories?
// Date: 2026-12-21
// The inbox and decision system, and the storyline engine: arcs that run over weeks and
// seasons with memory (rivals, managers, romance, family, feuds, U-turns, comebacks).
'use strict';

const Inbox = (() => {
  function add(o) {
    const m = Object.assign({ id: Core.uid('m'), day: S.day, read: false, done: !o.choices, result: null }, o);
    S.inbox.unshift(m);
    if (S.inbox.length > 250) S.inbox.length = 250;
    Core.emit('inbox', m);
    return m;
  }
  function choose(id, idx) {
    const m = S.inbox.find(x => x.id === id);
    if (!m || m.done) return '';
    const c = m.choices[idx];
    m.done = true; m.read = true; m.picked = idx;
    const res = Acts[c.act] ? Acts[c.act](c.args || {}, m) : '';
    m.result = typeof res === 'string' ? res : '';
    return m.result;
  }
  /** Expired decisions take their default, or their onExpire action. */
  function daily() {
    S.inbox.forEach(m => {
      if (m.done || !m.choices || m.expires === undefined || S.day <= m.expires) return;
      m.done = true; m.expired = true;
      if (m.onExpire && Acts[m.onExpire.act]) m.result = Acts[m.onExpire.act](m.onExpire.args || {}, m) || 'No response.';
      else if (m.def >= 0 && m.choices[m.def]) { m.picked = m.def; const c = m.choices[m.def]; m.result = '(No answer: default taken) ' + (Acts[c.act] ? Acts[c.act](c.args || {}, m) || '' : ''); }
      else m.result = 'No response.';
    });
  }
  const unread = () => S.inbox.filter(m => !m.read).length;
  const pending = () => S.inbox.filter(m => !m.done && m.choices);
  return { add, choose, daily, unread, pending };
})();

const Story = (() => {
  const { pick, chance, ri, r, clamp, money } = Core;

  function init() { S.queue = []; S.story = { benched: 0, played: 0, promise: null, lastTalk: -99, feud: null, romance: null, objectives: [] }; S.inbox = []; }
  function schedule(e) { S.queue.push(e); }

  function daily() {
    const due = S.queue.filter(e => e.day <= S.day);
    S.queue = S.queue.filter(e => e.day > S.day);
    due.forEach(fire);
    romanceTick();
  }
  function fire(e) {
    const u = S.user;
    switch (e.kind) {
      case 'exposed': { const c = S.media.cons.find(x => x.id === e.con); if (!c) return; Media.news({ type: 'controversy', cred: 'confirmed', outlet: 'touch', head: `EXPOSED: new evidence contradicts ${u.ln}\u2019s denial`, body: `"${c.title}": the denial has not aged well.`, tags: ['user', 'controversy'] }); u.rep -= 8; u.fans -= 6; Life.sponsorReact(-2, 'a public lie'); S.media.journalists.forEach(j => Media.remember(j, 'lied', 'Denied something that was true')); Media.controversy({ kind: c.kind, title: c.title + ' (exposed)', cause: 'New evidence', sev: c.sev + 1, truth: true }); break; }
      case 'denial': { const cl = S.clubs[e.club]; Media.resolveStory(e.story); Media.news({ type: 'transfer', cred: 'confirmed', outlet: 'wire', head: `${cl.name} deny interest in ${u.ln}`, body: `"There is no truth in it," said sporting director ${cl.sd}. The Daily Touchline\u2019s exclusive appears to have been wrong.`, tags: ['user', 'transfer'] }); break; }
      case 'siblingBiz': { const c = Life.char(e.char); if (!c) return; const ok = chance(0.6); Life.charMem(c, ok ? 'The business you funded is thriving' : 'The business you funded failed', ok ? 8 : -2); if (ok) { Life.pay(Math.round(c.goal.amount * 0.5), `${c.name} repays part of the loan`, 'Family'); } Inbox.add({ from: c.name, subj: ok ? 'The shop is doing great!' : 'Bad news about the shop', body: ok ? 'Thanks to you, the barbershop is full every day. Here\u2019s something back.' : 'It didn\u2019t work out. I\u2019m sorry. I\u2019ll pay you back one day.' }); break; }
      case 'friendLeak': { const c = Life.char(e.char); if (!c || c.rel > 25) return; Media.controversy({ kind: 'leak', title: 'Leaked private messages', cause: `Private messages between ${u.ln} and an old friend, ${c.name}, were sold to a tabloid`, sev: 2, truth: chance(0.5) }); Life.charMem(c, 'Sold your messages to the press', -30); break; }
      case 'trial': { const c = S.clubs[e.club]; S.transfer.trial = null; if (!c || u.club) return;
        const ovr = Player.overall();
        // the trial is a week of training games: ability against the club's level, sharpness, confidence and freshness decide it
        const p = clamp(0.5 + (ovr - c.level) / 12 + (u.sharp - 50) / 250 + (u.conf - 50) / 250 + (u.fatigue < 40 ? 0.05 : -0.08), 0.05, 0.92);
        if (chance(p)) { Inbox.add({ from: c.mgr.name + ' (Manager, ' + c.short + ')', subj: 'Trial: we want to sign you', body: `You impressed in training and in the behind-closed-doors game. ${c.name} are offering a contract.`, important: 1 }); Transfers.openNeg('free', c.id, 0); Life.memo && Life.memo('manager', 2, 'Impressed on trial'); }
        else { const why = ovr < c.level - 4 ? 'the level was a step too high for now' : u.sharp < 45 ? 'you looked short of match sharpness' : u.conf < 40 ? 'you looked nervous in the trial game' : 'they went with another player in your position'; S.transfer.trialFails = (S.transfer.trialFails || 0) + 1; Inbox.add({ from: c.name, subj: 'Trial unsuccessful', body: `Thank you for your time. The staff felt ${why}. We will not be offering a contract.` }); if (c.tier <= 2) Media.news({ type: 'transfer', cred: 'reliable', outlet: 'goalmouth', head: `${u.ln} leaves ${c.name} trial without a deal`, body: `Staff felt ${why}.`, tags: ['user'] }); }
        return; }
      case 'comeback': { if (u.inj) { schedule({ kind: 'comeback', day: S.day + u.inj.days + 1 }); return; } Media.news({ type: 'feature', cred: 'confirmed', outlet: 'ledger', head: `The long road back: inside ${u.ln}\u2019s recovery`, body: 'Months of rehab, doubt and quiet work in an empty gym. Now the hard part: getting back to where he was.', tags: ['user'] }); u.fans = clamp(u.fans + 4, 0, 100); Social.reactTo('support', 'comeback'); Life.charEvent('family', 'comeback'); break; }
      case 'adShoot': { Inbox.add({ from: e.brand, subj: 'Advert shoot', body: `${e.brand} want you on set for a TV advert. It takes an evening.`, choices: [{ label: 'Do the shoot', act: 'adShoot', args: { brand: e.brand } }, { label: 'Reschedule (they won\u2019t love it)', act: 'adShoot', args: { brand: e.brand, no: 1 } }], expires: S.day + 3, def: 1 }); break; }
    }
  }
  Acts.adShoot = a => { const d = S.spons.deals.find(x => x.brand === a.brand); if (a.no) { if (d) d.sat -= 10; return 'Rescheduled.'; } if (!Life.useEvening('Advert shoot')) { if (d) d.sat -= 5; return 'You were busy tonight.'; } if (d) d.sat += 15; S.user.fame += 1.5; Media.news({ type: 'business', cred: 'confirmed', outlet: 'starwatch', head: `${S.user.ln} stars in new ${a.brand} advert`, body: 'The campaign launches nationwide.', tags: ['user', 'business'] }); return 'That\u2019s a wrap.'; };

  // ---- Selection storylines ----
  /** Called once per user match with the selection result. */
  function selectionResult(sel, played) {
    const u = S.user, st = S.story;
    if (sel.role === 'start') { st.benched = 0; st.played++; }
    else if (!u.inj && !u.susp) st.benched++;
    if (st.promise && st.benched >= 3 && !st.promise.broken) { st.promise.broken = true; Life.memo('manager', -10, 'Broke his promise of more minutes'); Inbox.add({ from: 'You', subj: 'The manager broke his promise', body: `${st.promise.mgr} promised you more minutes. You have been left out ${st.benched} times since.`, choices: [{ label: 'Confront him privately', act: 'mgrTalk', args: { k: 'confront' } }, { label: 'Tell your agent to find a club', act: 'mgrTalk', args: { k: 'agent' } }, { label: 'Keep working', act: 'mgrTalk', args: { k: 'work' } }], expires: S.day + 3, def: 2 }); }
    if (st.benched === 4 && !u.youth) {
      const amb = u.pers.ambition;
      Inbox.add({ from: Transfers.agent() ? Transfers.agent().name + ' (Agent)' : 'Your thoughts', subj: 'Four games without starting', body: `You have not started for four matches. ${amb >= 14 ? 'Your ambition is burning.' : ''} What now?`, choices: [{ label: 'Ask the manager for an explanation', act: 'mgrTalk', args: { k: 'why' } }, { label: 'Train harder and wait', act: 'mgrTalk', args: { k: 'work' } }, { label: 'Make your frustration public', act: 'mgrTalk', args: { k: 'public' } }], expires: S.day + 3, def: 1 });
    }
  }
  /** Talking to the manager (from the Club screen, or a storyline). */
  function talkManager(k) {
    const u = S.user, c = S.clubs[u.club];
    if (!c) return 'No manager to talk to.';
    if (S.story.lastTalk > S.day - 6 && ['minutes','role','position','captain'].includes(k)) return 'You spoke to him this week already.';
    if (['minutes','role','position','captain'].includes(k)) S.story.lastTalk = S.day;
    return Acts.mgrTalk({ k });
  }
  Acts.mgrTalk = a => {
    const u = S.user, c = S.clubs[u.club], m = c.mgr, st = S.story;
    const soft = m.type === 'Player-friendly' || m.type === 'Motivator' ? 8 : m.type === 'Authoritarian' ? -8 : 0;
    const remembered = S.mgrMem.filter(x => x.mgr === m.name && x.d < 0).length;
    switch (a.k) {
      case 'why': case 'minutes': {
        const ok = u.trust + soft - remembered * 3 + (Player.form() - 6.5) * 10 > 50;
        if (ok) { st.promise = { day: S.day, mgr: m.name }; Life.memo('manager', 2, 'Asked respectfully for more minutes'); return `${m.name}: "Keep training like this and you will get your chance. You have my word."`; }
        u.trust -= 2; return `${m.name}: "Show me in training. Right now, others are ahead of you."`;
      }
      case 'role': return `${m.name}: "${u.contract ? 'You are a ' + u.contract.role.toLowerCase() + ' here' : 'You are part of the group'}. ${u.trust > 65 ? 'I trust you.' : 'Trust is earned.'} I play ${m.form}, ${m.style.toLowerCase()}."`;
      case 'position': { const slots = Data.FORMATIONS[m.form]; if (slots.includes(u.pos)) return `${m.name}: "You play ${u.pos} in my system. No issue."`; if (u.trust > 60 && chance(0.4)) { m.form = Object.keys(Data.FORMATIONS).find(f => Data.FORMATIONS[f].includes(u.pos)) || m.form; Life.memo('manager', 1, 'Convinced him to adapt the system'); return `${m.name}: "Fine. We will try ${m.form}."`; } u.trust -= 3; Life.memo('manager', -3, 'Questioned his system'); return `${m.name}: "My system is not changing for one player."`; }
      case 'captain': if (u.captain === 2) return 'You are already the captain.'; if (u.attrs.leadership > 68 && u.trust > 70) { u.captain = 2; Media.news({ type: 'club', cred: 'confirmed', outlet: 'clubtv', head: `${u.ln} handed the armband`, body: `${m.name} rewards his leadership.`, tags: ['user'] }); return `${m.name}: "You know what? You\u2019ve earned it."`; } u.trust -= 1; return `${m.name}: "Lead with your actions first."`;
      case 'confront': { u.trust -= 6; if (u.pers.temperament >= 14 && chance(0.5)) { Media.controversy({ kind: 'manager', title: 'Bust-up with the manager', cause: `${u.ln} and ${m.name} had a heated row at the training ground`, sev: 2, truth: true }); return 'Voices were raised. Someone leaked it.'; } Life.memo('manager', -4, 'Confronted him privately'); return `${m.name}: "Don\u2019t ever speak to me like that again." (He will remember this.)`; }
      case 'agent': Transfers.bumpInterest(0.08); S.transfer.listed = 1; return 'Your agent has started making calls.';
      case 'work': u.trust += 2; u.attrs.determination = Math.min(99, u.attrs.determination + 0.3); return 'You put your head down.';
      case 'public': u.trust -= 8; u.fans += 2; Media.controversy({ kind: 'manager', title: 'Public frustration with the manager', cause: `${u.ln} told reporters he "deserves to play"`, sev: 2, truth: true }); Transfers.bumpInterest(0.05); return 'It\u2019s out there now.';
      case 'praise': u.trust += 1; return `${m.name} nods. "Good."`;
    }
    return '';
  };

  function newManager(c, old) {
    const u = S.user;
    u.trust = Math.round(40 + Player.form() * 2); u.tact = Math.max(10, u.tact - 25);
    S.story.promise = null;
    Inbox.add({ from: c.mgr.name + ' (New manager)', subj: `${old} has been sacked`, body: `${c.mgr.name} is the new manager. He plays ${c.mgr.form}, ${c.mgr.style.toLowerCase()} football, and is known as a ${c.mgr.type.toLowerCase()}. ${Match.styleFit(u.style, c.mgr.style) === 1 ? 'Your style suits his system.' : 'Your style is not an obvious fit for his ideas.'} Everyone starts from zero.`, choices: [{ label: 'Introduce yourself and ask what he needs', act: 'newMgr', args: { k: 'intro' } }, { label: 'Say nothing, let your football talk', act: 'newMgr', args: { k: 'quiet' } }], expires: S.day + 3, def: 1, important: 1 });
  }
  Acts.newMgr = a => { if (a.k === 'intro') { S.user.trust += 4; Life.memo('manager', 3, 'Introduced himself on day one'); return 'He appreciated it.'; } return ''; };

  function firstTeamCall(atNineteen) {
    const u = S.user, c = S.clubs[u.club];
    if (!u.youth) return;
    u.flags.scholar = null;
    c.youth = c.youth.filter(x => x !== 'U'); c.squad.push('U');
    u.youth = false; u.trust = 50;
    const off = Transfers.makeOffer(c, 'renewal');
    u.contract = { club: c.id, wage: Math.max(off.wage, 400), start: S.season, end: S.season + 2, signOn: 0, goal: off.goal, assist: off.assist, app: off.app, loyalty: 0, clause: off.clause, image: 70, role: 'Prospect', signed: S.day };
    Media.news({ type: 'club', cred: 'confirmed', outlet: 'clubtv', head: `Academy star ${u.fn} ${u.ln} promoted to the first team`, body: `${c.mgr.name}: "He has earned it. Now the hard part begins." ${u.ln} signs his first professional contract.`, tags: ['user'] });
    Inbox.add({ from: c.mgr.name + ' (Manager)', subj: 'Welcome to the first team', body: `You train with the first team from tomorrow. You have signed a professional contract worth ${money(u.contract.wage)} a week.`, important: 1 });
    Life.charEvent('family', 'debut');
    u.fame += 2;
  }

  function nationChoice(a, b) {
    Inbox.add({ from: 'Two national teams', subj: 'Two countries want you', body: `${S.nations[a].name} and ${S.nations[b].name} both want to call you up. Once you play a competitive match, the choice is permanent.`, choices: [{ label: `Choose ${S.nations[a].name}`, act: 'natChoose', args: { c: a } }, { label: `Choose ${S.nations[b].name}`, act: 'natChoose', args: { c: b } }, { label: 'Wait and decide later', act: 'natChoose', args: { c: null } }], expires: S.day + 5, def: 2, important: 1 });
  }
  Acts.natChoose = a => { const u = S.user; if (!a.c) { u.flags.natChoiceAsked = 0; return 'You will wait.'; } u.intlLock = a.c; Media.news({ type: 'intl', cred: 'confirmed', outlet: 'wire', head: `${u.ln} commits his international future to ${S.nations[a.c].name}`, body: 'A big decision, and a popular one with his new supporters.', tags: ['user'] }); const other = [u.nat, u.nat2].find(x => x && x !== a.c); if (other) S.chars.forEach(c => { if (c.role === 'Father') Life.charMem(c, `You chose ${S.nations[a.c].name} over ${S.nations[other].name}`, a.c === u.nat ? 3 : -3); }); return 'Decision made.'; };

  // ---- Romance ----
  function romance(celeb) {
    if (S.partner || S.story.romance || Player.age() < 18) return;
    S.story.romance = { name: celeb.name, role: celeb.role, stage: 0, day: S.day };
    Social.dm(celeb.name, 'celeb', 'Great meeting you the other night. Dinner sometime?', { choices: [{ label: 'I\u2019d love that', act: 'romance', args: { k: 'yes' } }, { label: 'Keep it friendly', act: 'romance', args: { k: 'no' } }] });
  }
  function celebLink(celeb) { if (!celeb) return; if (!S.partner && chance(0.3)) romance(celeb); }
  Acts.romance = a => {
    const ro = S.story.romance, u = S.user; if (!ro) return '';
    if (a.k === 'no') { S.story.romance = null; return 'Friends it is!'; }
    if (a.k === 'yes') { ro.stage = 1; Media.paparazzi({ kind: 'celeb', celeb: { name: ro.name, role: ro.role } }); return 'It\u2019s a date.'; }
    if (a.k === 'official') { const p = { id: Core.uid('h'), name: ro.name, role: 'Partner', rel: 70, mem: [], pers: ro.role, bday: [ri(1, 12), ri(1, 28)], status: 'Dating' }; S.chars.push(p); S.partner = p.id; ro.stage = 2; u.fame += 3; Media.news({ type: 'gossip', cred: 'confirmed', outlet: 'starwatch', head: `It\u2019s official: ${u.ln} and ${ro.name} are a couple`, body: `The ${ro.role.toLowerCase()} and the footballer confirmed it on Snapgram.`, tags: ['user', 'gossip'] }); Social.addTrend('#' + u.ln.replace(/\W/g, '') + 'And' + ro.name.split(' ')[0], 70); return 'Official!'; }
    if (a.k === 'private') { const p = { id: Core.uid('h'), name: ro.name, role: 'Partner', rel: 65, mem: [], pers: ro.role, bday: [ri(1, 12), ri(1, 28)], status: 'Dating (private)' }; S.chars.push(p); S.partner = p.id; ro.stage = 2; u.privacy += 10; return 'You keep it out of the spotlight.'; }
    if (a.k === 'propose') { const p = Life.char(S.partner); if (!p) return ''; if (p.rel >= 75) { p.status = 'Engaged'; Life.pay(-Math.round(25000 * (1 + u.fame / 30)), 'Engagement ring', 'Lifestyle'); Life.charMem(p, 'You proposed. The answer was yes!', 15); u.morale += 10; Media.news({ type: 'gossip', cred: 'confirmed', outlet: 'starwatch', head: `${u.ln} and ${p.name} are engaged!`, body: 'Congratulations poured in.', tags: ['user', 'gossip'] }); return 'Yes!'; } Life.charMem(p, 'Proposed too soon', -10); return '"I\u2019m not ready yet."'; }
    if (a.k === 'later') return '';
    return '';
  };
  function romanceTick() {
    const ro = S.story.romance;
    if (ro && ro.stage === 1 && S.day - ro.day > 20 && !ro.asked) { ro.asked = 1; Inbox.add({ from: ro.name, subj: 'Us?', body: 'Photographers keep asking about us. Do we go public?', choices: [{ label: 'Go public', act: 'romance', args: { k: 'official' } }, { label: 'Keep it private', act: 'romance', args: { k: 'private' } }, { label: 'End it before it starts', act: 'romance', args: { k: 'no' } }], expires: S.day + 5, def: 1 }); }
    const p = S.partner && Life.char(S.partner);
    if (p) {
      if (S.day % 7 === 0) p.rel = clamp(p.rel - 1.2, -100, 100);
      if (p.rel < 15 && !p.leaving) breakup();
      if (p.rel >= 85 && p.status !== 'Engaged' && p.status !== 'Married' && S.day % 60 === 0) Inbox.add({ from: 'Your heart', subj: `Propose to ${p.name}?`, body: 'Things have never been better.', choices: [{ label: 'Propose', act: 'romance', args: { k: 'propose' } }, { label: 'Not yet', act: 'romance', args: { k: 'later' } }], expires: S.day + 5, def: 1 });
      if (p.status === 'Engaged' && S.day % 120 === 0) { p.status = 'Married'; Life.pay(-Math.round(60000 * (1 + S.user.fame / 25)), 'Wedding', 'Lifestyle'); Media.news({ type: 'gossip', cred: 'confirmed', outlet: 'starwatch', head: `${S.user.ln} marries ${p.name}`, body: 'Teammates and family attended a private ceremony.', tags: ['user', 'gossip'] }); Life.teamRelAll(2); S.user.morale += 10; }
    }
  }
  function breakup() {
    const p = S.partner && Life.char(S.partner); if (!p) return;
    p.leaving = 1; p.status = 'Ex-partner'; p.role = 'Ex-partner'; S.partner = null; S.story.romance = null;
    S.user.morale -= 12;
    Media.news({ type: 'gossip', cred: 'reliable', outlet: 'starwatch', head: `${S.user.ln} and ${p.name} split`, body: 'Friends say the relationship had been under strain.', tags: ['user', 'gossip'] });
  }

  // ---- Transfer storyline helpers ----
  function resetSaga() { if (S.transfer.saga) Media.resolveStory('int-' + S.transfer.saga.club + '-' + S.season); S.transfer.saga = null; }
  function uTurn(oldClub, newClub) {
    const u = S.user;
    Media.news({ type: 'opinion', cred: 'confirmed', outlet: 'touch', head: `U-TURN: ${u.ln} leaves ${oldClub.short} months after "I\u2019m staying, 100%"`, body: `${oldClub.name} supporters feel betrayed. Every journalist remembers the quote.`, tags: ['user'] });
    u.rep -= 4; u.flags.betrayed = oldClub.id;
    S.media.journalists.forEach(j => { if (j.mem.some(m => m.kind === 'pledge')) Media.remember(j, 'uturn', 'Broke a public loyalty pledge'); });
  }
  function stintSummary(c) {
    const u = S.user, cs = u.clubStats || { apps: 0, goals: 0, assists: 0, since: S.season };
    u.clubStats = { clubId: null, apps: 0, goals: 0, assists: 0, since: S.season };
    u.clubGoals = 0;
    return { clubId: c.id, club: c.name, from: cs.since, to: S.season, apps: cs.apps, goals: cs.goals, assists: cs.assists };
  }
  function newRival(p) {
    const u = S.user; u.rivalId = p.id;
    Inbox.add({ from: S.clubs[u.club].mgr.name + ' (Manager)', subj: `New signing: ${p.fn} ${p.ln}`, body: `We have signed ${p.fn} ${p.ln} (${p.age}, ${p.pos}). Competition for your place just got harder.`, important: 1 });
    Media.news({ type: 'club', cred: 'confirmed', outlet: 'pitchside', head: `Battle for a place: ${p.ln} arrives to challenge ${u.ln}`, body: `${S.clubs[u.club].name}\u2019s new signing plays in ${u.ln}\u2019s position.`, tags: ['user'] });
  }
  function clubTrouble(c) {
    if (S.user.club !== c.id) return;
    Inbox.add({ from: c.sd + ' (Sporting Director)', subj: 'The club needs to sell', body: 'Our finances are a mess. We will listen to offers for anyone, including you. Wages may be delayed.', important: 1 });
    S.transfer.listed = 1; Transfers.bumpInterest(0.06); S.user.morale -= 5;
  }
  function homeMove(it) { Inbox.add({ from: 'Life', subj: 'You moved house', body: `Welcome to your ${it.name.toLowerCase()}.` }); S.chars.forEach(c => { if (c.role === 'Mother') Life.charMem(c, 'Saw your new home', 3); }); }

  /** Celebration choice after scoring against a rival or former club. */
  function celebrationChoice(oppName, former) {
    Inbox.add({ from: 'The moment', subj: `You scored against ${oppName}`, body: former ? `Your old fans are watching. How did you celebrate?` : `Derby day. The away end is right there. How did you celebrate?`,
      choices: [{ label: former ? 'No celebration, out of respect' : 'Celebrate with your own fans', act: 'celebrate', args: { k: 'respect', former, opp: oppName } }, { label: 'Run to the away end and cup your ear', act: 'celebrate', args: { k: 'provoke', former, opp: oppName } }, { label: 'Your signature celebration', act: 'celebrate', args: { k: 'signature', former, opp: oppName } }], expires: S.day + 1, def: 2 });
  }
  Acts.celebrate = a => {
    const u = S.user;
    if (a.k === 'respect') { u.rep += 3; u.fans += a.former ? 0 : 2; if (a.former) Media.news({ type: 'match', cred: 'confirmed', outlet: 'ledger', head: `Class act: ${u.ln} refuses to celebrate against ${a.opp}`, body: 'His old supporters applauded.', tags: ['user'] }); return 'A classy moment.'; }
    if (a.k === 'provoke') { u.fans += 6; u.fame += 1; Media.controversy({ kind: 'celebration', title: 'Provocative celebration', cause: `${u.ln} taunted ${a.opp} supporters after scoring`, sev: a.former ? 2 : 1, truth: true }); return 'The stadium erupted, in two different ways.'; }
    u.fame += 0.5; Social.addTrend('#' + u.ln.replace(/\W/g, '') + 'Celebration', 20); return 'Iconic.';
  };

  /** Journalist feuds: someone who dislikes you keeps writing. */
  function weekly() {
    const u = S.user;
    const enemy = S.media.journalists.filter(j => j.rel < -20).sort((a, b) => a.rel - b.rel)[0];
    if (enemy && S.lastResult && S.lastResult.rating < 6.4 && chance(0.4) && Fresh.once('overrated-' + enemy.id, 50)) {
      const memo = enemy.mem[enemy.mem.length - 1];
      Media.news({ type: 'opinion', cred: 'confirmed', journo: enemy, head: Fresh.line('ovr-h', [`${enemy.name}: ${u.ln} is overrated`, `${enemy.name} goes after ${u.ln} again`, `${enemy.name}: the ${u.ln} hype is a myth`, `${enemy.name} unconvinced by ${u.ln}`]), body: `${memo ? 'He has not forgotten: ' + memo.text.toLowerCase() + '. ' : ''}"The numbers do not lie."`, tags: ['user', 'opinion'] });
      if (!S.story.feud) { S.story.feud = enemy.id; Inbox.add({ from: 'Media', subj: `${enemy.name} keeps attacking you`, body: `${enemy.name} (${Media.outlet(enemy.outlet).name}) has written another critical piece.`, choices: [{ label: 'Call them out publicly', act: 'feud', args: { j: enemy.id, k: 'call' } }, { label: 'Offer an exclusive to make peace', act: 'feud', args: { j: enemy.id, k: 'peace' } }, { label: 'Ignore it', act: 'feud', args: { j: enemy.id, k: 'ignore' } }], expires: S.day + 3, def: 2 }); }
    }
    // breakout youngster comparisons
    if (Player.age() <= 23 && chance(0.06)) {
      const kid = Object.values(S.players).filter(p => !p.ret && p.club && p.age <= 22 && Data.POS_GROUP[p.pos] === Data.POS_GROUP[u.pos] && p.s.a >= 5 && p.s.r / p.s.a > 7).sort((a, b) => b.pa - a.pa)[0];
      if (kid && Fresh.once('kid-' + kid.id, 365) && Fresh.once('kid-debate', 90)) Media.news({ type: 'opinion', cred: 'confirmed', outlet: 'dugout', head: `Debate: ${u.ln} or ${kid.ln}? The next big thing`, body: `${kid.fn} ${kid.ln} of ${S.clubs[kid.club].name} (${kid.s.g} goals) vs ${u.ln} (${u.season.goals} goals). Fans are split.`, tags: ['user', 'opinion'] });
    }
    // title race pressure in spring
    const t = Core.dateOf(S.day);
    if (u.club && (t.m === 4 || t.m === 3) && chance(0.25)) {
      const c = S.clubs[u.club], tab = Comp.sortedTable(c.lg), pos = tab.findIndex(r2 => r2.id === c.id);
      if (pos >= 0 && pos <= 1 && tab[0].pts - tab[1].pts <= 4 && Fresh.once('race', 14)) Media.news({ type: 'match', cred: 'confirmed', outlet: 'pitchside', head: `Title race: ${S.clubs[tab[0].id].short} and ${S.clubs[tab[1].id].short} separated by ${tab[0].pts - tab[1].pts} point${tab[0].pts - tab[1].pts === 1 ? '' : 's'}`, body: `Every game is a final now.`, tags: ['user', 'club'] });
      if (pos >= tab.length - 3 && pos >= 0 && Fresh.once('releg', 21)) Media.news({ type: 'match', cred: 'confirmed', outlet: 'pitchside', head: `Relegation fear grips ${c.short}`, body: `${c.name} sit ${Core.ordinal(pos + 1)}.`, tags: ['user', 'club'] });
    }
  }
  Acts.feud = a => { const j = S.media.journalists.find(x => x.id === a.j); S.story.feud = null; if (a.k === 'call') { j.rel -= 10; S.user.fame += 1; Media.controversy({ kind: 'media', title: `Public feud with ${j.name}`, cause: `${S.user.ln} hit back at ${j.name}`, sev: 1, truth: true }); return 'Gloves off.'; } if (a.k === 'peace') { j.rel += 25; Media.remember(j, 'peace', 'Gave an exclusive to make peace'); Media.news({ type: 'interview', cred: 'confirmed', journo: j, head: `Exclusive: ${S.user.ln} sits down with ${j.name}`, body: 'An honest conversation, and maybe a truce.', tags: ['user', 'interview'] }); return 'A truce.'; } return ''; };


  /** Every season is a new chapter: its storylines come from where the career actually is, and the
   *  main thread is never the same as last season's. Reviewed at the end of the season. */
  const THREADS = {
    newclub: c => `A fresh start at ${c.name}`, newmgr: c => `A new manager to convince: ${c.mgr.name}`, comeback: () => 'The road back from injury',
    contract: () => 'Playing for a new contract', proving: () => 'Fighting for a place', star: c => `Carrying ${c.short}`, young: () => 'The breakthrough season',
    veteran: () => 'The last dance?', title: () => 'A title charge', survival: () => 'A survival fight', rebuild: () => 'Part of a rebuild',
    defend: () => 'Defending the title', tournament: () => 'A place in the summer squad', rival: () => 'A rivalry for the shirt', youthproj: () => 'The kids are given the keys',
  };
  function chapterStart() {
    const u = S.user, c = u.club && S.clubs[u.club]; if (!c) return;
    const th = [], last = (S.story.chapters || []).slice(-1)[0];
    const phase = Dev.userPhase(), prev = (u.seasons || []).slice(-1)[0];
    if (u.contract && u.contract.start === S.season && (!prev || prev.clubId !== c.id)) th.push('newclub');
    if (c.mgr.since === S.season && prev) th.push('newmgr');
    const inj = (u.injHist || []).slice(-1)[0]; if (inj && inj.days >= 60 && S.day - inj.day < 240) th.push('comeback');
    if (u.contract && u.contract.end <= S.season && !u.youth) th.push('contract');
    if (u.trust < 45 || (prev && prev.apps < 15 && !u.youth)) th.push('proving');
    if (u.contract && u.contract.role === 'Star player') th.push('star');
    if (/Prospect|Academy/.test(phase)) th.push('young');
    if (/Veteran|decline/i.test(phase)) th.push('veteran');
    const pj = c.proj; if (pj === 'title' || pj === 'push') th.push('title'); if (pj === 'survival') th.push('survival'); if (pj === 'rebuild' || pj === 'cuts') th.push('rebuild'); if (pj === 'youth' && Player.age() <= 22) th.push('youthproj');
    if (prev && prev.pos === 1 && prev.clubId === c.id) th.push('defend');
    if (NT.tournamentYear(S.season + 1) && (u.intlCaps || 0) > 0) th.push('tournament');
    if (u.rivalId && S.players[u.rivalId] && c.squad.includes(u.rivalId)) th.push('rival');
    if (!th.length) th.push(Player.age() <= 24 ? 'young' : 'proving');
    // never open two seasons in a row with the same main thread
    if (last && th.length > 1 && th[0] === last.threads[0]) th.push(th.shift());
    const title = THREADS[th[0]](c);
    S.story.chapters = S.story.chapters || [];
    S.story.chapters.push({ season: S.season, club: c.name, title, threads: th.slice(0, 4), review: null });
    if (S.story.chapters.length > 30) S.story.chapters.shift();
    const sub = th.slice(1, 4).map(k => THREADS[k](c).toLowerCase());
    Media.news({ type: 'feature', cred: 'confirmed', outlet: 'ledger', head: `Season preview: ${u.ln} \u2014 ${title.toLowerCase()}`, body: `${Core.seasonLabel(S.season)} for ${u.fn} ${u.ln} at ${c.name}: ${title.toLowerCase()}${sub.length ? '. Also in the story: ' + sub.join('; ') : ''}.`, tags: ['user'] });
  }
  function chapterEnd() {
    const u = S.user, ch = (S.story.chapters || []).slice(-1)[0]; if (!ch || ch.season !== S.season || ch.review) return;
    const s = u.season, avg = s.apps ? s.ratingSum / s.apps : 0, c = u.club && S.clubs[u.club];
    const pos = c ? Comp.sortedTable(c.lg).findIndex(r => r.id === c.id) + 1 : 0, won = u.career.trophies.filter(t => t.season === S.season).map(t => t.name);
    const verdict = k => ({
      newclub: s.apps >= 20 ? 'settled in quickly' : 'took time to settle', newmgr: u.trust >= 60 ? 'won the new manager over' : 'never quite convinced the new manager',
      comeback: s.apps >= 15 ? 'came back strongly' : 'the comeback is still going', contract: u.contract && u.contract.end > S.season ? 'earned the new deal' : 'the contract is still unresolved',
      proving: s.starts >= 15 ? 'won a place' : 'still fighting for minutes', star: avg >= 7.1 ? 'carried them' : 'the weight showed', young: s.apps >= 20 ? 'broke through' : 'the breakthrough waits',
      veteran: avg >= 6.9 ? 'still has it' : 'the legs are going', title: won.length ? 'delivered silverware' : pos === 1 ? 'champions' : 'fell short of the title', survival: c && pos <= S.leagues[c.lg].clubs.length - 3 ? 'survived' : 'went down',
      rebuild: 'the rebuild goes on', defend: pos === 1 ? 'defended it' : 'surrendered the crown', tournament: Object.keys(s.comps || {}).some(k => S.comps[k] && S.comps[k].tourn && (s.comps[k].apps || 0) > 0) ? 'made the squad and played' : 'missed out on the tournament', rival: s.starts >= 15 ? 'won the battle for the shirt' : 'lost ground in the battle for the shirt', youthproj: s.apps >= 15 ? 'took the chance' : 'waiting for a chance',
    })[k];
    ch.review = `${s.apps} apps, ${s.goals} goals, ${s.assists} assists, average ${avg ? avg.toFixed(2) : '-'}${pos ? ', finished ' + Core.ordinal(pos) : ''}${won.length ? '. Won: ' + won.join(', ') : ''}. ` + ch.threads.map(k => `${THREADS[k](c || { name: ch.club, short: ch.club, mgr: { name: '' } })}: ${verdict(k)}`).join('. ') + '.';
    Inbox.add({ from: 'Season review', subj: `${Core.seasonLabel(S.season)}: ${ch.title}`, body: ch.review });
  }

  /** Season start: the manager sets objectives; the season end grades them. */
  function seasonObjectives() {
    const u = S.user; if (!u.club) return;
    const c = S.clubs[u.club], g = Data.POS_GROUP[u.pos];
    const role = u.contract ? u.contract.role : 'Prospect';
    const apps = role === 'Star player' ? 30 : role === 'Key player' ? 25 : role === 'Rotation' ? 15 : 8;
    const goals = g === 'ATT' ? Math.round(apps * 0.4) : g === 'MID' ? Math.round(apps * 0.15) : 0;
    S.story.objectives = [{ k: 'apps', label: `Make ${apps} appearances`, target: apps }, ...(goals ? [{ k: 'goals', label: `Score ${goals} goals`, target: goals }] : []), { k: 'avg', label: 'Average rating of 6.8 or better', target: 6.8 }];
    Inbox.add({ from: c.mgr.name + ' (Manager)', subj: `Season ${Core.seasonLabel(S.season)}: what I expect`, body: `The club target is to finish around ${Core.ordinal(c.exp)} in the ${S.leagues[c.lg].name}. From you: ${S.story.objectives.map(o => o.label.toLowerCase()).join(', ')}.` });
  }
  function gradeObjectives() {
    const u = S.user, s = u.season; let met = 0;
    (S.story.objectives || []).forEach(o => { const v = o.k === 'apps' ? s.apps : o.k === 'goals' ? s.goals : s.apps ? s.ratingSum / s.apps : 0; o.done = v >= o.target; if (o.done) met++; });
    if (S.story.objectives.length) { u.trust = clamp(u.trust + (met - 1) * 4, 0, 100); Inbox.add({ from: 'Season review', subj: `You met ${met} of ${S.story.objectives.length} objectives`, body: S.story.objectives.map(o => (o.done ? 'Met: ' : 'Missed: ') + o.label).join('. ') + '.' }); }
  }

  return { THREADS, chapterStart, chapterEnd, init, schedule, daily, weekly, selectionResult, talkManager, newManager, firstTeamCall, nationChoice, romance, celebLink, breakup, resetSaga, uTurn, stintSummary, newRival, clubTrouble, homeMove, celebrationChoice, seasonObjectives, gradeObjectives };
})();
