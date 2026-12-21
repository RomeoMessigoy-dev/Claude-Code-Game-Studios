// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does living the week feel like a living football world that keeps producing stories?
// Date: 2026-12-21
// Director: decides what kind of week it is. It keeps a log of recent events and how heavy they
// were, lets a busy stretch be followed by a quiet week, and sets up scenes that happen at a place
// on a day (the manager calls you into his office, a club legend visits training, a journalist
// waits at the gate, a sponsor wants lunch, two team-mates fall out). A scene is played by going
// there in the town, or from its inbox message; missing it has consequences. Scenes come from
// where your career is (form, contract, age, fame, rivals, friends), each with a cooldown and never
// the same one twice in a row. It also writes the football world's stories about other players.
'use strict';

const Director = (() => {
  const { pick, chance, ri, clamp, dateOf, money } = Core;
  const st = () => S.director || (S.director = { log: [], appts: [], last: '', cd: {}, quiet: 0, weeks: 0, arcs: [] });
  /** Record something that happened and how big it was (0 small, 3 major). */
  function log(k, w) { const D = st(); D.log.push({ day: S.day, k, w: w || 0 }); if (D.log.length > 200) D.log.splice(0, D.log.length - 200); }
  /** How eventful the last two weeks were. */
  function heat() { return st().log.filter(e => S.day - e.day <= 14).reduce((s, e) => s + e.w, 0); }
  const recent = (k, days) => st().log.some(e => e.k === k && S.day - e.day <= days);
  const cdOk = (k, days) => { const t = st().cd[k]; return t == null || S.day - t >= days; };

  /** A training-day (or any day) within the next few days for a scene. */
  function dayAhead(training, max) {
    for (let d = S.day + 1; d <= S.day + (max || 4); d++) {
      if (Comp.on(d).some(f => Comp.isUserFixture(f))) continue;
      const wd = dateOf(d).wd;
      if (training && !(wd >= 1 && wd <= 5)) continue;
      return d;
    }
    return null;
  }
  const dayName = d => d === S.day ? 'today' : d === S.day + 1 ? 'tomorrow' : Core.WD[dateOf(d).wd];

  // ---------------- scenes ----------------
  // Each: when it can happen, how heavy it is, and how it is set up (returns an appointment or false).
  const SCENES = {
    office: { cd: 28, w: 2, ok: () => !!S.clubs[S.user.club] && !S.user.youth, make: () => {
      const u = S.user, f = Player.form(), apps = (u.season && u.season.apps) || 0;
      const why = u.trust < 38 ? 'discipline' : u.contract && u.contract.end <= S.season && dateOf(S.day).m >= 1 && dateOf(S.day).m <= 5 ? 'contract' : apps >= 4 && f < 6.3 ? 'form' : apps >= 4 && f >= 7.2 ? 'praise' : null;
      if (!why) return false;
      const d = dayAhead(true, 3); if (!d) return false;
      return { loc: 'training', day: d, from: 480, to: 1020, data: { why }, msg: [S.clubs[u.club].mgr.name + ' (Manager)', 'My office', `Come and see me in my office ${dayName(d)}, before five.`] };
    } },
    legend: { cd: 150, w: 2, ok: () => !!S.clubs[S.user.club], make: () => {
      const c = S.clubs[S.user.club], d = dayAhead(true, 5); if (!d) return false;
      const L = (Data.LEGENDS || []).find(l => (l.clubs || []).includes(c.name)) ;
      const nm = L ? L.name : (() => { const x = World.personName(Data.NAT_OF_LEAGUE[c.country] || 'ENG'); return x.fn + ' ' + x.ln; })();
      return { loc: 'training', day: d, from: 540, to: 780, data: { name: nm }, msg: ['Club media', 'A legend at training', `${nm}, one of ${c.short}\u2019s greatest ever players, is visiting the training ground ${dayName(d)} morning.`] };
    } },
    trial: { cd: 45, w: 2, ok: () => S.user.youth && Player.overall() >= 48 && Player.age() >= 16, make: () => {
      const d = dayAhead(true, 4); if (!d) return false;
      return { loc: 'training', day: d, from: 480, to: 690, data: {}, msg: ['First-team coach', 'Train with the first team', `You are training with the first team ${dayName(d)}. Be at the training ground by 10:00. Do not be late.`] };
    } },
    journo: { cd: 21, w: 1, ok: () => S.user.fame >= 15 && !!S.clubs[S.user.club], make: () => {
      const u = S.user, saga = S.transfer && S.transfer.saga && S.transfer.saga.heat > 20, bf = Beefs.list ? Beefs.list()[0] : null;
      const topic = saga ? 'transfer' : bf ? 'beef' : Player.form() < 6.3 ? 'form' : S.partner ? 'private' : 'ambition';
      const d = dayAhead(false, 2) || S.day + 1;
      const j = Media.journoFor('match');
      return { loc: 'training', day: d, from: 450, to: 1080, data: { topic, j: j ? j.name : 'A reporter', bf: bf ? bf.name || '' : '' }, msg: null };
    } },
    sponsor: { cd: 60, w: 2, ok: () => Life.marketability() >= 12 && S.spons.offers.length === 0, make: () => {
      const taken = new Set(S.spons.deals.map(x => x.cat)); const b = pick(Data.BRANDS.filter(x => !taken.has(x.cat))); if (!b) return false;
      const d = dayAhead(false, 4); if (!d) return false;
      return { loc: 'restaurant', day: d, from: 720, to: 900, data: { brand: b.name }, msg: [b.name, 'Lunch?', `The ${b.name} marketing team would love to take you to lunch ${dayName(d)} at 13:00 to talk about working together.`] };
    } },
    rival: { cd: 35, w: 1, ok: () => Rivals.list().length > 0, make: () => {
      const x = pick(Rivals.list()); const d = dayAhead(false, 5); if (!d) return false;
      return { loc: pick(['gym', 'mall', 'restaurant']), day: d, from: 720, to: 1260, data: { pid: x.p.id }, msg: null, hint: `${x.p.fn} ${x.p.ln} is said to be in town ${dayName(d)}.` };
    } },
    family: { cd: 60, w: 2, ok: () => S.chars.some(c => ['Mother', 'Father', 'Brother', 'Sister'].includes(c.role)), make: () => {
      const occ = pick(['your mum\u2019s birthday dinner', 'your dad\u2019s retirement party', 'your sibling\u2019s graduation dinner', 'your grandmother\u2019s 90th birthday', 'your parents\u2019 wedding anniversary']);
      const d = dayAhead(false, 6); if (!d) return false;
      const away = Places && (() => { const c = S.clubs[S.user.club]; return !c || c.country !== S.user.nat; })();
      return { loc: away ? 'home' : 'family', day: d, from: 1080, to: 1380, data: { occ, away }, msg: ['Family', 'A family occasion', `It is ${occ} ${dayName(d)} evening${away ? '. You are abroad, so they will video-call you at home at 18:00' : ' at the family home, from 18:00'}.`] };
    } },
    dispute: { cd: 30, w: 1, ok: () => Life.teammates().length >= 6 && !S.user.youth, make: () => {
      const ts = Life.teammates(); const a = pick(ts), b = pick(ts.filter(x => x.id !== a.id)); const d = dayAhead(true, 3); if (!d || !b) return false;
      return { loc: 'training', day: d, from: 480, to: 840, data: { a: a.id, b: b.id }, msg: null, hint: `Word is ${a.name} and ${b.name} fell out on the team WhatsApp.` };
    } },
    gala: { cd: 40, w: 1, ok: () => S.user.fame >= 25, make: () => {
      const ev = pick([['a film premiere', 'cinema'], ['a fashion launch', 'mall'], ['a charity gala', 'restaurant']]); const d = dayAhead(false, 5); if (!d) return false;
      return { loc: ev[1], day: d, from: 1140, to: 1320, data: { what: ev[0] }, msg: ['Invitation', `Invitation: ${ev[0]}`, `You are invited to ${ev[0]} ${dayName(d)} at 19:30 (${Places.LOC[ev[1]].name.toLowerCase()}).`] };
    } },
    mentor: { cd: 28, w: 1, ok: () => !!People.mentorFor() && Player.age() < T.adviceAge, make: () => {
      const m = People.mentorFor(); const d = dayAhead(true, 4); if (!d) return false;
      return { loc: 'training', day: d, from: 720, to: 960, data: { cid: m.id, step: (m.lessons || 0) + 1 }, msg: [m.name, 'Stay behind after training', `Stay behind ${dayName(d)} after training. I want to show you something.`] };
    } },
    friendInvite: { cd: 10, w: 0, ok: () => People.contacts().some(c => c.rel > 20 && People.NEW_ROLES.includes(c.role)), make: () => {
      const c = pick(People.contacts().filter(c => c.rel > 20 && People.NEW_ROLES.includes(c.role) && !c.gone)); if (!c) return false;
      const k = pick(['coffee', 'dinner', 'cinema', 'kickabout', 'gym']); const s = People.slotFor(k, S.day + 1); if (!s) return false;
      const p = People.plan(c, k, s); p.status = 'asked';
      People.msgIn(c, `Are you free ${People.when(p)}? ${People.KINDS[k].label[0].toUpperCase() + People.KINDS[k].label.slice(1)}?`, [{ label: 'Yes!', k: 'yes' }, { label: 'Another day?', k: 'other' }, { label: 'Can\u2019t', k: 'no' }], { about: 'invite', plan: p.id });
      return 'done';
    } },
    friendCrisis: { cd: 120, w: 2, ok: () => People.contacts().some(c => c.rel >= 30 && ['Childhood friend', 'Friend'].includes(c.role)), make: () => {
      const c = pick(People.contacts().filter(c => c.rel >= 30 && ['Childhood friend', 'Friend'].includes(c.role))); if (!c) return false;
      People.msgIn(c, pick(['I lost my job today. Don\u2019t really know what to do.', 'My landlord is selling the flat. I have a month to find somewhere.', 'Bad news: my dad is in hospital.']), [{ label: 'Call them straight away', k: 'warm' }, { label: 'Send a short message', k: 'cold' }], { about: 'news' });
      st().arcs.push({ k: 'friendCrisis', cid: c.id, step: 1, day: S.day + ri(4, 9) });
      return 'done';
    } },
  };

  /** Monday: decide the week. A busy fortnight is followed by a quieter week; otherwise up to two scenes. */
  function weekly() {
    const D = st(); D.weeks++;
    const h = heat();
    const quiet = h >= 12 || (D.quiet < D.weeks - 3 && chance(0.25));
    if (quiet) { D.quiet = D.weeks; log('quietWeek', 0); }
    // the older weekly moments, now paced by the director
    if (!quiet || chance(0.4)) Life.weeklyDressingRoom();
    if (!quiet) { Life.weeklyMoments(); Media.interviewOffer(); }
    worldStories();
    if (quiet) return;
    const n = h >= 7 ? 1 : chance(0.5) ? 2 : 1;
    const cands = Object.keys(SCENES).filter(k => k !== D.last && cdOk(k, SCENES[k].cd) && safe(() => SCENES[k].ok()));
    for (let i = 0; i < n && cands.length; i++) {
      const k = Core.wpick(cands, x => x === 'friendInvite' ? 2 : 1);
      cands.splice(cands.indexOf(k), 1);
      const a = safe(() => SCENES[k].make()); if (!a) continue;
      D.cd[k] = S.day; D.last = k; log('scene:' + k, SCENES[k].w);
      if (a === 'done') continue;
      const ap = Object.assign({ id: Core.uid('ap'), k }, a); D.appts.push(ap);
      if (a.msg) Inbox.add({ from: a.msg[0], subj: a.msg[1], body: a.msg[2] + ` (${Places.LOC[a.loc].name}, ${Places.clockText(a.from)}\u2013${Places.clockText(a.to)}.)`, choices: scene(ap).choices.map(c => ({ label: c.label + ' (go now)', act: 'dir', args: { id: ap.id, c: c.id } })), expires: a.day + 1 });
      else if (a.hint) Inbox.add({ from: 'Word around town', subj: 'Heard something', body: a.hint });
    }
  }
  function safe(f) { try { return f(); } catch (e) { if (typeof process !== 'undefined' && process.env && process.env.DIRDEBUG) console.log('director', e.message); return false; } }
  /** Arcs move on by date. */
  function daily() {
    const D = st();
    D.appts = D.appts.filter(a => S.day - a.day <= 14);
    D.arcs = D.arcs.filter(a => {
      if (S.day < a.day) return true;
      const c = S.chars.find(x => x.id === a.cid); if (!c || c.gone) return false;
      if (a.k === 'friendCrisis' && a.step === 1) {
        const amount = Math.round(clamp(S.fin.bal * 0.03, 800, 20000) / 100) * 100;
        People.msgIn(c, `I hate asking. Could you lend me ${money(amount)} until I am back on my feet?`, [{ label: 'Of course', k: 'yes' }, { label: 'I can\u2019t, sorry', k: 'no' }], { about: 'favour', ask: 'money', amount });
        return false;
      }
      return false;
    });
  }

  /** Scenes waiting at a place now. */
  function scenesAt(loc) {
    const t = Places.now();
    return st().appts.filter(a => !a.done && a.day === S.day && a.loc === loc && t >= a.from && t <= a.to).map(scene);
  }
  function pending() { return st().appts.filter(a => !a.done && a.day >= S.day); }
  /** The text and choices of a scene. */
  function scene(a) {
    const u = S.user, c = S.clubs[u.club], m = c ? c.mgr : { name: 'The manager' };
    const C = (id, label) => ({ id, label });
    const base = { id: a.id, k: a.k };
    switch (a.k) {
      case 'office': {
        const W = { form: [`${m.name}: "Your last few games have not been good enough. What is going on?"`, [C('own', 'Own it and promise extra work'), C('ask', 'Ask what he wants from you'), C('blame', 'Say the system does not suit you')]],
          praise: [`${m.name}: "You have been excellent. I wanted to tell you to your face."`, [C('thanks', 'Thank him'), C('more', 'Ask for a bigger role'), C('team', 'Credit the team')]],
          discipline: [`${m.name}: "Your attitude has been noticed, and not in a good way."`, [C('sorry', 'Apologise'), C('argue', 'Argue your case'), C('silent', 'Say nothing')]],
          contract: [`${m.name}: "Your contract is running down. I want to know where your head is."`, [C('stay', 'Say you want to stay'), C('options', 'Say you are weighing your options'), C('agent', 'Say your agent will handle it')]] }[a.data.why];
        return Object.assign(base, { title: `${m.name}\u2019s office`, text: W[0], choices: W[1] });
      }
      case 'legend': return Object.assign(base, { title: a.data.name, text: `${a.data.name} is watching training from the touchline. He waves you over.`, choices: [C('advice', 'Ask him for advice'), C('stories', 'Ask about his era'), C('photo', 'Ask for a photo')] });
      case 'trial': return Object.assign(base, { title: 'First-team training', text: 'The first-team players stop talking when you walk out. The manager is watching.', choices: [C('allout', 'Go all out in every drill'), C('safe', 'Keep it simple, make no mistakes'), C('show', 'Try to show off your skills')] });
      case 'journo': { const Q = { transfer: '"Are you leaving this summer?"', beef: '"Is it true you cannot stand each other?"', form: '"Are you worried about your form? Some fans are."', private: '"Is it serious with your partner?"', ambition: '"Is this club big enough for your ambitions?"' }[a.data.topic]; return Object.assign(base, { title: `${a.data.j} at the gate`, text: `${a.data.j} is waiting at the training-ground gate. ${Q}`, choices: [C('honest', 'Answer honestly'), C('nocomment', '"No comment."'), C('snap', 'Tell him where to go')] }); }
      case 'sponsor': return Object.assign(base, { title: `${a.data.brand} lunch`, text: `Two people from ${a.data.brand} are already at the table.`, choices: [C('pitch', 'Sell yourself: your story, your fans'), C('agent', 'Let them talk, leave the numbers to your agent'), C('cool', 'Play it cool')] });
      case 'rival': { const p = S.players[a.data.pid]; return Object.assign(base, { title: `${p.fn} ${p.ln}`, text: `You turn a corner and there is ${p.fn} ${p.ln}. He has seen you too.`, choices: [C('shake', 'Shake his hand'), C('trash', 'Trash talk'), C('ignore', 'Walk past')] }); }
      case 'family': return Object.assign(base, { title: 'Family occasion', text: `It is ${a.data.occ}. ${a.data.away ? 'They are on the video call, everyone talking at once.' : 'The house is full.'}`, choices: [C('speech', 'Give a little speech'), C('gift', a.data.away ? 'Send a big gift' : 'Bring a big gift'), C('early', 'Stay an hour and leave')] });
      case 'dispute': { const A = S.players[a.data.a], B = S.players[a.data.b]; return Object.assign(base, { title: 'Dressing-room row', text: `${A.fn} ${A.ln} and ${B.fn} ${B.ln} are shouting at each other in the dressing room.`, choices: [C('mediate', 'Get them to shake hands'), C('sideA', `Back ${A.ln}`), C('sideB', `Back ${B.ln}`), C('out', 'Stay out of it')] }); }
      case 'gala': return Object.assign(base, { title: a.data.what[0].toUpperCase() + a.data.what.slice(1), text: 'Cameras, a red carpet, people you have seen on TV.', choices: [C('carpet', 'Walk the red carpet'), C('lowkey', 'Slip in quietly'), C('network', 'Work the room')] });
      case 'mentor': { const mm = S.chars.find(x => x.id === a.data.cid); return Object.assign(base, { title: mm ? mm.name : 'Your mentor', text: ['He wants to show you how to protect the ball with your body.', 'He talks about the season he lost his place, and how he won it back.', 'He says it is time you led by example. "Next year, this is your job."'][Math.min(2, a.data.step - 1)], choices: [C('learn', 'Listen and do it'), C('question', 'Ask a lot of questions')] }); }
    }
    return Object.assign(base, { title: '', text: '', choices: [] });
  }
  /** Play a scene. */
  function resolve(id, choice) {
    const D = st(), a = D.appts.find(x => x.id === id); if (!a || a.done) return '';
    if (a.day > S.day + 7) return '';
    a.done = true;
    const u = S.user, c = S.clubs[u.club], m = c ? c.mgr : { name: '' };
    const memo = (d, t) => Life.memo('manager', d, t);
    const grow = (keys, v) => keys.forEach(k => { if (u.attrs[k] != null) u.attrs[k] = Math.min(99, u.attrs[k] + v); });
    log('played:' + a.k, 1);
    switch (a.k + ':' + choice) {
      case 'office:own': u.trust += 3; grow(['determination'], 0.3); memo(3, 'Owned his poor form in my office'); return `${m.name}: "Good. Show me."`;
      case 'office:ask': u.trust += 1; u.tact = clamp(u.tact + 4, 0, 100); return `${m.name} draws on the whiteboard for twenty minutes. Tactical understanding up.`;
      case 'office:blame': if (u.trust > 60 && chance(0.35)) { u.trust -= 1; return `${m.name}: "Maybe you have a point. Leave it with me."`; } u.trust -= 5; memo(-5, 'Blamed my system'); return `${m.name}: "The system is not changing for you."`;
      case 'office:thanks': u.conf = clamp(u.conf + 3, 0, 100); u.trust += 1; return 'You walk out two inches taller.';
      case 'office:more': if (Player.form() >= 7.2 && u.trust >= 55) { u.trust += 4; memo(3, 'Asked for more responsibility at the right time'); return `${m.name}: "You will start the big games."`; } u.trust -= 2; return `${m.name}: "Do not push it."`;
      case 'office:team': Life.teamRelAll(1); u.trust += 2; return `${m.name} nods. "That is why the lads like you."`;
      case 'office:sorry': u.trust += 4; memo(3, 'Apologised in my office'); return 'A clean slate. Almost.';
      case 'office:argue': u.trust -= 6; memo(-6, 'Argued with me in my office'); if (chance(0.3)) Media.news({ type: 'gossip', cred: 'rumour', outlet: 'touch', head: `Reports of a row between ${u.ln} and ${m.name}`, tags: ['user'] }); return 'The door slammed. Half the building heard.';
      case 'office:silent': u.trust -= 1; return 'He did the talking. You did the listening.';
      case 'office:stay': return Transfers.askRenewal() || 'He will talk to the board.';
      case 'office:options': u.trust -= 2; Transfers.bumpInterest(0.05); return `${m.name}: "Then we will plan without you."`;
      case 'office:agent': return 'He sighed. "Fine."';
      case 'legend:advice': if (Player.age() < T.adviceAge) grow(['composure', 'decisions', 'positioning'], 0.3); else grow(['leadership'], 0.3); u.morale += 3; return `${a.data.name}: "Play the game in front of you, not the one in your head."`;
      case 'legend:stories': u.morale += 4; return `Muddy pitches, cup runs, a manager who threw a teapot. You laughed the whole time.`;
      case 'legend:photo': u.fans = clamp(u.fans + 1, 0, 100); u.fame += 0.2; return 'The photo did numbers online.';
      case 'trial:allout': { const ok = chance(clamp(0.25 + (Player.overall() - 50) / 40 + u.conf / 400, 0.1, 0.9)); u.fatigue = clamp(u.fatigue + 10, 0, 100); if (ok) { u.trust += 6; u.flags.ftImpress = (u.flags.ftImpress || 0) + 1; if (u.flags.ftImpress >= 2 && u.youth) { Story.firstTeamCall(); return 'You were the best player in training. The manager wants you in the first-team squad.'; } return 'You held your own. The manager said your name twice.'; } u.conf = clamp(u.conf - 4, 0, 100); return 'Everything was faster than you expected. You lost the ball three times.'; }
      case 'trial:safe': u.trust += 2; return 'Tidy and unremarkable. A start.';
      case 'trial:show': if (u.attrs.dribbling > 60 && chance(0.5)) { u.trust += 4; u.flags.ftImpress = (u.flags.ftImpress || 0) + 1; return 'You nutmegged the captain. Half the squad laughed, the other half wanted to kill you.'; } u.trust -= 2; return 'You lost it trying a rabona. The manager rolled his eyes.';
      case 'journo:honest': { u.rep += 1; const big = a.data.topic === 'transfer' || a.data.topic === 'beef'; if (big) { u.fame += 0.3; Media.news({ type: 'social', cred: 'confirmed', outlet: 'dugout', head: a.data.topic === 'transfer' ? `${u.ln}: "I am focused here, but I have ambitions"` : `${u.ln} opens up on feud`, tags: ['user'] }); } return 'Straight answers. The fans respected it.'; }
      case 'journo:nocomment': return 'He wrote "declined to comment". Fair enough.';
      case 'journo:snap': Media.controversy({ kind: 'press', title: 'Clash with a journalist', cause: `${u.ln} swore at a journalist outside training`, sev: 1, truth: true }); return 'Someone filmed it.';
      case 'sponsor:pitch': case 'sponsor:agent': { const b = Data.BRANDS.find(x => x.name === a.data.brand); const mk = Life.marketability(); const fee = Math.round(T.sponsorFeeBase * Math.pow(T.sponsorFeeCurve, mk) * b.base * (choice === 'pitch' ? 1.15 : 1) / 100) * 100; S.spons.offers.push({ id: Core.uid('o'), brand: b.name, cat: b.cat, care: b.care, fee, years: ri(1, 3), posts: fee > 2e5 ? 2 : 1, events: fee > 1e6 ? 1 : 0, expires: S.day + 10, ambassador: fee > 3e6 }); Inbox.add({ from: b.name, subj: `Sponsorship offer from ${b.name}`, body: `After lunch, ${b.name} offer ${money(fee)} a year. Answer on the Finances screen.` }); return `They loved it. An offer of ${money(fee)} a year is on its way.`; }
      case 'sponsor:cool': return chance(0.4) ? 'They want to "keep talking". Nothing came of it.' : 'Lunch was nice. No deal.';
      case 'rival:shake': { const R = Rivals.list().find(x => x.p.id === a.data.pid); if (R) { R.r.resp = clamp(R.r.resp + 4, -100, R.cap); R.r.mem.unshift({ day: S.day, text: 'You shook his hand in town', d: 4 }); } return 'A firm handshake. He did not expect that.'; }
      case 'rival:trash': { const R = Rivals.list().find(x => x.p.id === a.data.pid); if (R) { R.r.resp = clamp(R.r.resp - 4, -100, 100); R.r.mem.unshift({ day: S.day, text: 'Trash talk in town', d: -4 }); } u.fans = clamp(u.fans + 1, 0, 100); if (chance(0.4)) Media.news({ type: 'gossip', cred: 'confirmed', outlet: 'touch', head: `${u.ln} and ${S.players[a.data.pid].ln} exchange words in town`, tags: ['user'] }); return 'You both said things. Somebody filmed half of it.'; }
      case 'rival:ignore': return 'You walked past. He did too.';
      case 'family:speech': S.chars.filter(x => ['Mother', 'Father', 'Brother', 'Sister'].includes(x.role)).forEach(x => Life.charMem(x, 'Your speech at ' + a.data.occ, 7)); u.morale += 4; return 'Your mum cried. Your dad pretended not to.';
      case 'family:gift': Life.pay(-Math.round(800 * (1 + u.fame / 30)), 'Gift: ' + a.data.occ, 'Family'); S.chars.filter(x => ['Mother', 'Father', 'Brother', 'Sister'].includes(x.role)).forEach(x => Life.charMem(x, 'Your gift at ' + a.data.occ, 4)); return 'A generous gift. They will talk about it for years.';
      case 'family:early': S.chars.filter(x => ['Mother', 'Father', 'Brother', 'Sister'].includes(x.role)).forEach(x => Life.charMem(x, 'Left ' + a.data.occ + ' early', -2)); return 'You were there. Briefly.';
      case 'dispute:mediate': { const ok = chance(clamp(0.2 + u.attrs.leadership / 120 + (u.captain ? 0.2 : 0), 0.1, 0.9)); if (ok) { Life.relChange(a.data.a, 4, 'Helped settle a row'); Life.relChange(a.data.b, 4, 'Helped settle a row'); Life.teamRelAll(1); u.attrs.leadership = Math.min(99, u.attrs.leadership + 0.3); return 'They shook hands. The room relaxed.'; } Life.relChange(a.data.a, -2, null); Life.relChange(a.data.b, -2, null); return 'They both told you to mind your own business.'; }
      case 'dispute:sideA': Life.relChange(a.data.a, 8, 'Backed him in a row'); Life.relChange(a.data.b, -10, 'Took sides against him'); return 'Lines have been drawn.';
      case 'dispute:sideB': Life.relChange(a.data.b, 8, 'Backed him in a row'); Life.relChange(a.data.a, -10, 'Took sides against him'); return 'Lines have been drawn.';
      case 'dispute:out': return 'It blew over. Mostly.';
      case 'gala:carpet': u.fame += 0.8; Media.paparazzi({ kind: 'event', venue: a.data.what }); return 'Flashbulbs. Your outfit is being discussed online.';
      case 'gala:lowkey': u.fame += 0.2; return 'In, a drink, out.';
      case 'gala:network': { const p = People.meetAt('club'); u.fame += 0.4; return p ? `You met ${p.name} (${p.job}) and swapped numbers.` : 'You talked to everyone. Your face hurts from smiling.'; }
      case 'mentor:learn': case 'mentor:question': { const mm = S.chars.find(x => x.id === a.data.cid); if (mm) { mm.lessons = a.data.step; Life.charMem(mm, `Lesson ${a.data.step}`, 4); } grow(a.data.step === 1 ? ['strength', 'composure'] : a.data.step === 2 ? ['determination', 'decisions'] : ['leadership', 'composure'], choice === 'question' ? 0.35 : 0.25); return a.data.step >= 3 ? 'He hugged you. "You do not need me any more."' : 'Another lesson you will keep.'; }
    }
    return '';
  }
  Acts.dir = x => resolve(x.id, x.c);
  /** At the end of the day: scenes you did not go to. */
  function endDay() {
    const D = st(), u = S.user;
    D.appts.forEach(a => {
      if (a.done || a.day > S.day) return;
      a.done = true; log('missedScene:' + a.k, 1);
      if (a.k === 'office') { u.trust -= 5; Life.memo('manager', -5, 'Ignored my summons'); Inbox.add({ from: m0(), subj: 'You did not come to my office', body: 'I asked to see you. You did not come. Remember that I pick the team.' }); }
      if (a.k === 'trial') { u.trust -= 6; Inbox.add({ from: 'First-team coach', subj: 'No-show', body: 'You were meant to train with the first team today. It was noticed.' }); }
      if (a.k === 'family') S.chars.filter(x => ['Mother', 'Father', 'Brother', 'Sister'].includes(x.role)).forEach(x => Life.charMem(x, 'You missed ' + a.data.occ, -8));
      if (a.k === 'journo') Media.news({ type: 'gossip', cred: 'rumour', outlet: 'touch', head: { transfer: `${u.ln} keeps quiet as transfer talk grows`, beef: `${u.ln} feud: the inside story`, form: `Questions grow over ${u.ln}\u2019s form`, private: `${u.ln}\u2019s private life under scrutiny`, ambition: `Is ${u.ln} outgrowing his club?` }[a.data.topic], tags: ['user'] });
      if (a.k === 'mentor') { const mm = S.chars.find(x => x.id === a.data.cid); if (mm) Life.charMem(mm, 'You did not stay behind', -5); }
      if (a.k === 'sponsor') log('sponsorSnub', 0);
    });
    D.appts = D.appts.filter(a => !a.done || a.day >= S.day - 3);
  }
  const m0 = () => S.clubs[S.user.club] ? S.clubs[S.user.club].mgr.name + ' (Manager)' : 'The club';

  // ---------------- the world's own stories ----------------
  /** Each week a story about someone else: an unhappy star, a contract stand-off, a bust-up, an injury, a podcast debate, a viral clip. */
  function worldStories() {
    if (!chance(0.7)) return;
    const u = S.user;
    const stars = Object.values(S.players).filter(p => p.club && S.clubs[p.club] && S.clubs[p.club].tier === 1 && p.ca >= 78);
    if (!stars.length) return;
    const k = pick(['unhappy', 'dispute', 'bustup', 'injury', 'podcast', 'viral', 'compare']);
    const p = pick(stars), c = S.clubs[p.club], nm = `${p.fn} ${p.ln}`.trim();
    if (k === 'unhappy' && !p.unhappy) { p.unhappy = S.day; Media.news({ type: 'transfer', cred: 'rumour', outlet: 'wire', head: `${nm} wants out of ${c.short}`, body: `Sources close to the player say he will push for a move in the next window.`, tags: ['world'] }); }
    if (k === 'dispute') { p.form = clamp((p.form || 6.5) - 0.3, 4, 9); Media.news({ type: 'transfer', cred: 'rumour', outlet: 'goalmouth', head: `${nm} and ${c.short} at odds over new contract`, body: 'Talks have stalled.', tags: ['world'] }); if (chance(0.4)) p.unhappy = S.day; }
    if (k === 'bustup') { const q = S.players[pick(c.squad.filter(id => id !== p.id && S.players[id]))]; if (q) { p.form = clamp((p.form || 6.5) - 0.2, 4, 9); Media.news({ type: 'club', cred: 'rumour', outlet: 'touch', head: `Training-ground bust-up at ${c.short}: ${p.ln} and ${q.ln} separated by team-mates`, tags: ['world'] }); } }
    if (k === 'injury' && !p.inj) { p.inj = ri(30, 120); Media.news({ type: 'club', cred: 'confirmed', outlet: 'wire', head: `Blow for ${c.short}: ${nm} out for ${Math.round(p.inj / 7)} weeks`, tags: ['world'] }); }
    if (k === 'podcast') { const q = pick(stars.filter(x => x.pos === p.pos && x.id !== p.id)); if (q) Media.news({ type: 'pundit', cred: 'opinion', outlet: 'dugout', head: Fresh.line('dir-pod', [`Podcast debate: ${nm} or ${q.fn} ${q.ln}?`, `"${q.ln} is better than ${p.ln} and it is not close" \u2013 podcast host`, `The great debate: ${p.ln} v ${q.ln}`]), tags: ['world'] }); }
    if (k === 'viral') Media.news({ type: 'social', cred: 'confirmed', outlet: 'starwatch', head: Fresh.line('dir-vir', [`${nm}\u2019s training-ground trick goes viral`, `Fan account clip of ${nm} hits ten million views`, `${nm} surprises a fan at a petrol station`]), tags: ['world'] });
    if (k === 'compare' && u.club && !u.youth && Player.overall() >= 70) { const q = pick(stars.filter(x => x.pos === u.pos)); if (q) Media.news({ type: 'pundit', cred: 'opinion', outlet: 'dugout', head: Fresh.line('dir-cmp', [`Podcast: is ${u.ln} the next ${q.ln}?`, `${u.ln} or ${q.ln}: the fans are split`, `Pundit: "${u.ln} is years away from ${q.ln}\u2019s level"`]), tags: ['user', 'world'] }); }
  }
  return { log, heat, weekly, daily, scenesAt, scene, resolve, endDay, pending, SCENES, worldStories, recent };
})();
