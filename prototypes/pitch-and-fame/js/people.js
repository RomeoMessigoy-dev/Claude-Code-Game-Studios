// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does living the week feel like a living football world that keeps producing stories?
// Date: 2026-12-21
// People: the social life outside the dressing room. Friends you make, neighbours, footballers from
// other clubs, former team-mates, mentors and people you date all live in S.chars next to family,
// so the Relationships screen and every older system see them. Each remembers what you did, drifts
// away without contact, contacts you first on your phone, invites you to places at set times
// (a plan), and takes it badly when you stand them up. Plans are kept by walking to the place in
// the town (js/town.js) or by the day passing; nothing here is decided by dice alone.
'use strict';

const People = (() => {
  const { pick, chance, ri, clamp, dateOf } = Core;
  const NEW_ROLES = ['Friend', 'Neighbour', 'Footballer friend', 'Former team-mate', 'Mentor', 'Acquaintance', 'Date'];
  const TRAITS = ['Loyal', 'Jealous', 'Party animal', 'Homebody', 'Ambitious', 'Funny', 'Sensitive', 'Gossip', 'Sporty', 'Film buff'];
  const JOBS = ['nurse', 'barista', 'student', 'plumber', 'teacher', 'DJ', 'chef', 'personal trainer', 'graphic designer', 'firefighter', 'estate agent', 'musician', 'paramedic', 'software developer', 'hairdresser', 'mechanic'];
  /** What a plan is, where it happens, how long it takes, when it usually starts (minutes after midnight). */
  const KINDS = {
    coffee: { loc: 'cafe', label: 'coffee', dur: 60, at: [600, 690, 900, 960] },
    lunch: { loc: 'restaurant', label: 'lunch', dur: 90, at: [750, 780] },
    dinner: { loc: 'restaurant', label: 'dinner', dur: 120, at: [1170, 1200, 1230] },
    gym: { loc: 'gym', label: 'a gym session', dur: 75, at: [960, 1020, 1080] },
    cinema: { loc: 'cinema', label: 'a film', dur: 150, at: [1140, 1200, 1260] },
    shopping: { loc: 'mall', label: 'shopping', dur: 120, at: [840, 900, 960] },
    party: { loc: 'club', label: 'a night out', dur: 180, at: [1320, 1350], adult: 1 },
    kickabout: { loc: 'park', label: 'a kickabout in the park', dur: 75, at: [960, 1020, 1080] },
    walk: { loc: 'park', label: 'a walk in the park', dur: 60, at: [900, 1020] },
    gaming: { loc: 'home', label: 'video games', dur: 150, at: [1140, 1200] },
    date: { loc: 'restaurant', label: 'a date', dur: 150, at: [1200, 1230], adult: 1 },
  };
  const LIKES = { 'Party animal': ['party', 'dinner'], Homebody: ['gaming', 'coffee'], Sporty: ['gym', 'kickabout'], 'Film buff': ['cinema', 'coffee'], Ambitious: ['lunch', 'coffee'], Funny: ['gaming', 'dinner'], Loyal: ['dinner', 'walk'], Sensitive: ['walk', 'coffee'], Jealous: ['shopping', 'dinner'], Gossip: ['coffee', 'lunch'] };

  function ensure() {
    if (!S.phone) S.phone = { threads: {}, unread: 0 };
    if (!S.plans) S.plans = [];
    if (!S.peopleInit) {
      S.peopleInit = 1;
      // the people you start with: a neighbour in your building and a friend from outside football
      if (S.user && S.user.club) newcomers();
    }
  }
  /** Everyone you can text: family and old friends from the start, and everyone met since. */
  function contacts() { return S.chars.filter(c => !c.leaving && c.role !== 'Ex-partner' && !c.gone); }
  const isNew = c => NEW_ROLES.includes(c.role);
  const age = () => Player.age();
  function nameFor(nat) { return chance(0.5) ? World.personName(nat) : World.womanName(nat); }
  function natHere() { const c = S.clubs[S.user.club]; return c ? Data.NAT_OF_LEAGUE[c.country] || S.user.nat : S.user.nat; }
  function cityHere() { const c = S.clubs[S.user.club]; return c ? c.city || c.short : 'your town'; }

  /** A new person. kind: a role from NEW_ROLES. o: extra fields. */
  function add(role, o) {
    const nat = (o && o.nat) || natHere(), n = (o && o.name) ? null : nameFor(nat);
    const a = age();
    const c = Object.assign({ id: Core.uid('h'), name: n ? n.fn + ' ' + n.ln : o.name, role, rel: 20, mem: [], pers: pick(TRAITS), bday: [ri(1, 12), ri(1, 28)],
      age: clamp(a + ri(-3, 4), Math.max(15, a - 4), a + 12), job: a >= 18 ? pick(JOBS) : 'student', met: S.day, last: S.day, city: cityHere(), single: chance(0.45) }, o || {});
    if (c.age < 18 || a < 18 || Math.abs(c.age - a) > 6) c.single = false; // dating only between adults of a similar age
    S.chars.push(c);
    return c;
  }
  /** On a new career or a move to a new city: a neighbour, and sometimes someone your age nearby. */
  function newcomers() {
    const nb = add('Neighbour', { rel: 10, age: ri(28, 70), single: false });
    mem(nb, 'Moved in next door', 0);
    if (chance(0.6)) { const f = add('Acquaintance', { rel: 15 }); mem(f, `Met at the ${pick(['café', 'gym', 'park'])} near your flat`, 0); }
  }
  function mem(c, text, d) { Life.charMem(c, text, d || 0); c.last = S.day; }

  // ---------------- the phone ----------------
  function thread(id) { return S.phone.threads[id] || (S.phone.threads[id] = []); }
  /** A message from someone (they contact you first). choices: [{label, k, ...}] answered with answer(). */
  function msgIn(c, text, choices, extra) {
    const t = thread(c.id); t.push(Object.assign({ from: 'them', text, day: S.day, choices: choices || null, id: Core.uid('m') }, extra || {}));
    if (t.length > 40) t.splice(0, t.length - 40);
    S.phone.unread = (S.phone.unread || 0) + 1;
    if (Director.log) Director.log('msg', 0);
  }
  function msgOut(c, text) { const t = thread(c.id); t.push({ from: 'me', text, day: S.day, id: Core.uid('m') }); c.last = S.day; }
  function unread() { return S.phone ? S.phone.unread || 0 : 0; }
  function markRead() { if (S.phone) S.phone.unread = 0; }

  // ---------------- plans ----------------
  /** The next start time on or after day for a kind, avoiding training hours, matches and plans you already have. */
  function slotFor(kind, from) {
    const K = KINDS[kind];
    for (let d = from; d < from + 7; d++) {
      if (Comp.on(d).some(f => Comp.isUserFixture(f))) continue;
      const wd = dateOf(d).wd, training = wd >= 1 && wd <= 5;
      const times = K.at.filter(t => !(training && t < 780) && !(d === S.day && t < (Places.now() + 90)));
      for (const t of times) if (!S.plans.some(p => p.day === d && p.status === 'on' && Math.abs(p.t - t) < 150)) return { day: d, t };
    }
    return null;
  }
  function plan(c, kind, slot, byYou) {
    const p = { id: Core.uid('p'), who: c.id, kind, loc: KINDS[kind].loc, day: slot.day, t: slot.t, status: 'on', byYou: !!byYou };
    S.plans.push(p); return p;
  }
  const when = p => `${p.day === S.day ? 'today' : p.day === S.day + 1 ? 'tomorrow' : Core.WD[dateOf(p.day).wd]} at ${Places.clockText(p.t)}`;
  function upcoming() { return S.plans.filter(p => p.status === 'on' && p.day >= S.day).sort((a, b) => a.day - b.day || a.t - b.t); }
  /** Plans at a place right now (you arrived within an hour before to 90 minutes after the start). */
  function due(loc) { const now = Places.now(); return S.plans.filter(p => p.status === 'on' && p.day === S.day && p.loc === loc && now >= p.t - 60 && now <= p.t + 90); }
  function personOf(p) { return S.chars.find(c => c.id === p.who); }
  function likesFor(c) { const l = (LIKES[c.pers] || ['coffee', 'dinner']).slice(); if (c.role === 'Footballer friend' || c.role === 'Former team-mate') l.push('gym', 'gaming'); return l.filter(k => !KINDS[k].adult || (age() >= 18 && (c.age || 20) >= 18)); }

  /** You keep a plan: you are at the place at the time. Returns the text of what happened. */
  function keep(p) {
    const c = personOf(p); p.status = 'done'; if (!c) return '';
    const u = S.user, K = KINDS[p.kind], first = c.name.split(' ')[0];
    let d = 6 + (c.pers === 'Loyal' ? 2 : 0), extra = '';
    if (p.kind === 'party') { u.fatigue = clamp(u.fatigue + 14, 0, 100); u.morale += 5; Media.paparazzi({ kind: 'nightlife', venue: pick(Data.VENUES.nightlife) }); }
    else if (p.kind === 'gym' || p.kind === 'kickabout') { u.fatigue = clamp(u.fatigue + 6, 0, 100); ['stamina', 'strength'].forEach(k => { u.attrs[k] = Math.min(99, u.attrs[k] + 0.08); }); }
    else if (p.kind === 'date') return keepDate(p, c);
    else u.morale += 3;
    if (c.pers === 'Funny') extra = ' You laughed so much your abs hurt.';
    if (c.pers === 'Gossip' && chance(0.25) && u.fame >= 20) { extra = ` Later, a story about your ${K.label} with ${first} turned up online. ${first} swears it was not them.`; Media.news({ type: 'gossip', cred: 'rumour', outlet: 'touch', head: `${u.ln} spotted out with a mystery friend`, tags: ['user'] }); d -= 4; }
    if (c.role === 'Former team-mate' && chance(0.3)) extra += ' He told you what really goes on at his new club.';
    mem(c, `${K.label[0].toUpperCase() + K.label.slice(1)} together`, d);
    if (c.role === 'Acquaintance' && c.rel >= 35) { c.role = 'Friend'; extra += ` ${first} is a real friend now.`; }
    Director.log('hangout', 0);
    return `${K.label[0].toUpperCase() + K.label.slice(1)} with ${c.name}.${extra}`;
  }
  function keepDate(p, c) {
    const u = S.user, first = c.name.split(' ')[0];
    const good = chance(clamp(0.45 + c.rel / 150 + (u.morale - 50) / 300, 0.2, 0.9));
    c.dates = (c.dates || 0) + (good ? 1 : 0);
    if (u.fame >= 30) Media.paparazzi({ kind: 'restaurant', venue: pick(Data.VENUES.restaurant), lowKey: true });
    if (!good) { mem(c, 'A date that went nowhere', -2); return `Dinner with ${first}. Long silences. Probably not a match.`; }
    mem(c, 'A lovely date', 8); u.morale += 4;
    if (c.dates >= 2 && !S.partner) {
      msgIn(c, `I really like you. Are we doing this properly?`, [{ label: 'Yes, let\u2019s make it official', k: 'official' }, { label: 'Keep it quiet for now', k: 'private' }, { label: 'I just want to be friends', k: 'friends' }], { about: 'partner' });
    }
    return `A date with ${first}. You stayed until they stacked the chairs.`;
  }
  /** At the end of a day: plans that were not kept. */
  function endDay() {
    S.plans.forEach(p => {
      if (p.status === 'asked' && p.day <= S.day) { p.status = 'expired'; return; }
      if (p.status !== 'on' || p.day > S.day) return;
      p.status = 'missed';
      const c = personOf(p); if (!c) return;
      const hit = c.pers === 'Sensitive' ? -14 : c.pers === 'Loyal' ? -5 : -9;
      mem(c, `You did not turn up for ${KINDS[p.kind].label}`, hit);
      msgIn(c, pick([`I waited ${ri(30, 70)} minutes. Thanks a lot.`, 'You could have just said you weren\u2019t coming.', 'Guess you are too busy for me now.']), [{ label: 'Apologise properly', k: 'sorry' }, { label: 'Make an excuse', k: 'excuse' }, { label: 'Say nothing', k: 'ignore' }], { about: 'missed', plan: p.id });
      Director.log('missed', 0);
    });
    S.plans = S.plans.filter(p => p.status === 'on' || p.status === 'asked' || p.day >= S.day - 7);
  }

  // ---------------- answering messages ----------------
  /** Your answer to a message with choices. */
  function answer(cid, mid, k) {
    const c = S.chars.find(x => x.id === cid); if (!c) return '';
    const m = thread(cid).find(x => x.id === mid); if (!m || m.done) return '';
    m.done = 1; const u = S.user, first = c.name.split(' ')[0];
    const reply = (s, d, why) => { if (why) mem(c, why, d); else c.rel = clamp(c.rel + (d || 0), -100, 100); c.last = S.day; return s; };
    if (m.about === 'invite') {
      const p = S.plans.find(x => x.id === m.plan); if (!p) return '';
      if (k === 'yes') { if (p.day < S.day || (p.day === S.day && p.t < Places.now())) { p.status = 'expired'; return 'Too late: that time has passed.'; } p.status = 'on'; msgOut(c, 'I\u2019m in!'); return reply(`It\u2019s a plan: ${KINDS[p.kind].label} with ${first} ${when(p)} ${p.loc === "home" ? "at your place" : "at the " + Places.LOC[p.loc].name.toLowerCase()}.`, 1); }
      p.status = 'declined';
      if (k === 'other') { const s = slotFor(p.kind, p.day + 1); if (s) { const q = plan(c, p.kind, s); msgOut(c, `Can\u2019t then. ${when(q)}?`); return reply(`Moved to ${when(q)}.`, 0); } }
      msgOut(c, 'Can\u2019t, sorry. Next time.');
      return reply('Declined.', c.pers === 'Sensitive' ? -3 : -1, null);
    }
    if (m.about === 'missed') {
      if (k === 'sorry') { msgOut(c, 'I\u2019m really sorry. That was out of order.'); const back = c.pers === 'Loyal' ? 10 : c.pers === 'Sensitive' ? 5 : 7; return reply(`${first} accepted the apology.`, back, 'Apologised for standing them up'); }
      if (k === 'excuse') { msgOut(c, 'Something came up at the club.'); return reply(chance(0.5) ? `${first}: "Fine."` : `${first} did not believe you.`, chance(0.5) ? 2 : -3, null); }
      return reply(`${first} has gone quiet.`, -4, 'Never explained why you did not show up');
    }
    if (m.about === 'favour') {
      if (k === 'yes') {
        if (m.ask === 'money') { if (!Life.canAfford(m.amount)) return 'You cannot afford it right now.'; Life.pay(-m.amount, `Loan to ${c.name}`, 'Family'); c.owes = (c.owes || 0) + m.amount; c.owesDay = S.day; }
        if (m.ask === 'tickets') Life.pay(-Math.round(200 * (1 + u.fame / 40)), `Match tickets for ${c.name}`, 'Lifestyle');
        msgOut(c, 'Of course.'); return reply(`${first} is grateful.`, 8, m.ask === 'money' ? 'Lent them money when they needed it' : 'Sorted them tickets');
      }
      msgOut(c, 'Sorry, I can\u2019t this time.');
      return reply(c.pers === 'Jealous' ? `${first}: "Right. Forgot you are too big for us now."` : `${first}: "No worries."`, c.pers === 'Jealous' ? -8 : -2, c.pers === 'Jealous' ? 'Said no to a favour' : null);
    }
    if (m.about === 'jealous') {
      if (k === 'talk') { msgOut(c, 'Can we talk about this properly?'); return reply(chance(0.6) ? `You talked for an hour. ${first} admitted it is hard watching your life change.` : `${first} is still sulking.`, chance(0.6) ? 6 : 0, 'Talked it out'); }
      if (k === 'snap') { msgOut(c, 'If you can\u2019t be happy for me, that\u2019s on you.'); if (c.pers === 'Gossip' || chance(0.25)) Media.news({ type: 'gossip', cred: 'rumour', outlet: 'touch', head: `${u.ln}\u2019s old friend: "Fame has changed him"`, tags: ['user'] }); return reply('That escalated.', -14, 'Snapped at them'); }
      return reply('You left it on read.', -4, null);
    }
    if (m.about === 'partner') {
      if (k === 'official' || k === 'private') {
        if (S.partner) return 'You are already with someone.';
        c.role = 'Partner'; c.status = k === 'official' ? 'Dating' : 'Dating (private)'; S.partner = c.id; mem(c, 'You became a couple', 10);
        if (k === 'official') { u.fame += 1; Media.news({ type: 'gossip', cred: 'confirmed', outlet: 'starwatch', head: `${u.ln} is off the market`, body: `The footballer is dating ${c.name}, a ${c.job}.`, tags: ['user', 'gossip'] }); }
        else u.privacy = clamp(u.privacy + 6, 0, 100);
        return `You and ${first} are together${k === 'private' ? ', away from the cameras' : ''}.`;
      }
      c.single = false; return reply(`${first}: "Okay. Friends."`, -6, 'Wanted to stay friends');
    }
    if (m.about === 'news') { msgOut(c, k === 'warm' ? 'That\u2019s brilliant news! So happy for you.' : '\ud83d\udc4d'); return reply(k === 'warm' ? `${first} loved that.` : '', k === 'warm' ? 4 : -1, k === 'warm' ? 'Was happy for their news' : null); }
    if (m.about === 'chat') { msgOut(c, k === 'warm' ? pick(['Good thanks! You?', 'All good. Busy week.', 'Missed you, we should catch up.']) : 'Busy, talk later'); return reply('', k === 'warm' ? 2 : -1); }
    return '';
  }

  // ---------------- you contact them ----------------
  /** What you can propose to someone: up to four plans with their next free times. */
  function proposals(cid) {
    const c = S.chars.find(x => x.id === cid); if (!c) return [];
    const ks = Object.keys(KINDS).filter(k => !KINDS[k].adult || (age() >= 18 && (c.age || 30) >= 18)).filter(k => k !== 'date' || (c.single && !S.partner && c.rel >= 30 && c.role !== 'Former team-mate'));
    const fav = likesFor(c);
    return ks.sort((a, b) => (fav.includes(b) ? 1 : 0) - (fav.includes(a) ? 1 : 0)).slice(0, 5).map(k => { const s = slotFor(k, S.day); return s ? { k, label: KINDS[k].label, day: s.day, t: s.t, when: `${s.day === S.day ? 'today' : s.day === S.day + 1 ? 'tomorrow' : Core.WD[dateOf(s.day).wd]} ${Places.clockText(s.t)}` } : null; }).filter(Boolean);
  }
  /** Invite someone. They say yes depending on how close you are, whether they like that, and how often you ask. */
  function invite(cid, kind, day, t) {
    const c = S.chars.find(x => x.id === cid); if (!c || !KINDS[kind]) return '';
    const first = c.name.split(' ')[0];
    msgOut(c, `Fancy ${KINDS[kind].label} ${day === S.day ? 'today' : day === S.day + 1 ? 'tomorrow' : 'on ' + Core.WD[dateOf(day).wd]} at ${Places.clockText(t)}?`);
    const asked = S.plans.filter(p => p.who === cid && p.day >= S.day - 7).length;
    const yes = chance(clamp(0.35 + c.rel / 120 + (likesFor(c).includes(kind) ? 0.2 : 0) - asked * 0.15 + (kind === 'date' ? -0.1 : 0), 0.05, 0.95));
    if (!yes) { thread(cid).push({ from: 'them', text: pick(['Can\u2019t that day, sorry!', 'Ah, I\u2019m busy. Another time?', 'Not really my thing tbh']), day: S.day, id: Core.uid('m') }); c.last = S.day; return `${first} can\u2019t make it.`; }
    const p = plan(c, kind, { day, t }, true);
    thread(cid).push({ from: 'them', text: pick(['Yes! See you there.', 'Go on then.', 'Perfect, I\u2019m in.']), day: S.day, id: Core.uid('m') });
    c.last = S.day;
    return `${first} is in: ${KINDS[kind].label} ${when(p)} ${p.loc === "home" ? "at your place" : "at the " + Places.LOC[p.loc].name.toLowerCase()}.`;
  }
  /** A quick text to keep in touch. */
  function text(cid) {
    const c = S.chars.find(x => x.id === cid); if (!c) return '';
    if (c.lastText === S.day) return 'You already texted today.';
    c.lastText = S.day; msgOut(c, pick(['How are you doing?', 'Thinking of you. How\u2019s things?', 'You good?', 'Long time! What\u2019s new?']));
    const warm = c.rel > -20;
    thread(cid).push({ from: 'them', text: warm ? pick(['All good here! Proud of you.', 'Good! Saw your last game.', 'Surviving. We should meet up.', 'Ha, I was just about to text you.']) : 'Oh. Hi.', day: S.day, id: Core.uid('m') });
    c.rel = clamp(c.rel + (warm ? 2 : 1), -100, 100); c.last = S.day;
    return warm ? 'They texted straight back.' : 'A cold reply.';
  }
  /** A conversation face to face (in the town). topic: chat | deep | joke | ask | sorry. Returns text. */
  function talk(cid, topic) {
    const c = S.chars.find(x => x.id === cid); if (!c) return '';
    const first = c.name.split(' ')[0], u = S.user;
    if (c.lastTalk === S.day && topic !== 'ask') return `${first}: "We\u2019ve already caught up today!"`;
    c.lastTalk = S.day;
    const last = c.mem[0];
    if (topic === 'deep') { if (c.rel < 25) { mem(c, 'Went too deep too soon', -2); return `${first} looked uncomfortable. You are not that close yet.`; } mem(c, 'A real heart-to-heart', 7); u.morale += 2; return `You and ${first} talked about ${pick(['family', 'pressure', 'what you would do without football', 'growing up', 'being lonely in a new city'])}. It meant something.`; }
    if (topic === 'joke') { const ok = c.pers === 'Funny' || c.pers === 'Party animal' || chance(0.6); mem(c, ok ? 'Laughed together' : 'A joke that fell flat', ok ? 4 : -1); return ok ? `${first} cried laughing.` : `${first} did not get it.`; }
    if (topic === 'sorry') { const owed = c.mem.slice(0, 4).find(x => x.d < 0); if (!owed) return `${first}: "Sorry for what?"`; mem(c, 'Apologised face to face', c.pers === 'Loyal' ? 9 : 6); return `You said sorry for "${owed.text.toLowerCase()}". ${first} hugged you.`; }
    if (topic === 'ask') { if (!(c.single && !S.partner && age() >= 18 && (c.age || 0) >= 18)) return ''; if (c.rel < 30) { mem(c, 'Asked out too soon', -3); return `${first} laughed nervously. Too soon.`; } const s = slotFor('date', S.day); if (!s) return 'You could not find a free evening this week.'; plan(c, 'date', s, true); mem(c, 'Asked you out... well, you asked', 3); return `${first} said yes. A date ${when(S.plans[S.plans.length - 1])} at the restaurant.`; }
    // chat: depends on what they remember
    const opener = last && S.day - last.day < 30 ? (last.d < 0 ? `${first} is still a bit cold about "${last.text.toLowerCase()}".` : `${first} brings up "${last.text.toLowerCase()}" and smiles.`) : `${first} asks about ${pick(['your last game', 'the club', 'your family', 'whether you are sleeping enough'])}.`;
    mem(c, 'Caught up in person', last && last.d < 0 ? 1 : 3);
    return opener;
  }

  // ---------------- people living their own lives ----------------
  /** Each day: people text you first, invite you, ask favours, share news; silence makes friendships drift. */
  function daily() {
    ensure();
    const u = S.user; if (!u.club) return;
    const list = contacts();
    list.forEach(c => {
      const gap = S.day - (c.last || c.met || 0);
      // drift: friendships need contact
      if (gap > 21 && gap % 7 === 0 && !['Mother', 'Father', 'Brother', 'Sister'].includes(c.role)) {
        c.rel = clamp(c.rel - (c.pers === 'Loyal' ? 1 : 2), -100, 100);
        // an acquaintance you never followed up with just fades out of your contacts
        if (c.role === 'Acquaintance' && c.rel < 20 && gap > 35) { c.gone = 1; return; }
        if (isNew(c) && c.rel < 0 && gap > 60) { c.gone = 1; mem(c, 'You drifted apart', 0); Director.log('drift', 0); }
      }
      // repayment of a loan, or not
      if (c.owes && S.day - c.owesDay > 30 && chance(0.03)) { if (c.pers !== 'Jealous' && chance(0.7)) { Life.pay(c.owes, `${c.name} paid you back`, 'Family'); msgIn(c, 'Sent you the money back. Thank you, really.'); mem(c, 'Paid you back', 4); } else { msgIn(c, 'About the money... can I have a bit longer?'); mem(c, 'Could not pay you back', -2); } c.owes = 0; }
    });
    // who reaches out today: at most two people, warmer people more often
    let sent = 0;
    const order = list.slice().sort((a, b) => b.rel - a.rel);
    for (const c of order) {
      if (sent >= 2) break;
      if (c.role === 'Former youth coach' && !chance(0.2)) continue;
      const p = 0.012 + Math.max(0, c.rel) / 2500 + (isNew(c) ? 0.01 : 0) + (S.day - (c.last || 0) > 10 ? 0.01 : 0);
      if (!chance(p)) continue;
      sent++;
      reachOut(c);
    }
  }
  function reachOut(c) {
    const u = S.user, first = c.name.split(' ')[0];
    const kinds = [['chat', 3], ['invite', c.rel > 0 ? 5 : 1], ['news', 1.2], ['favour', c.pers === 'Jealous' || c.pers === 'Ambitious' ? 1.5 : 0.6], ['jealous', c.pers === 'Jealous' && u.fame > 25 ? 1.2 : 0]];
    const k = Core.wpick(kinds, x => x[1])[0];
    if (k === 'invite') {
      const kind = pick(likesFor(c)); const s = slotFor(kind, S.day); if (!s) return;
      const p = plan(c, kind, s); p.status = 'asked'; // only kept once you say yes
      msgIn(c, pick([`Fancy ${KINDS[kind].label} ${when(p)}?`, `${KINDS[kind].label[0].toUpperCase() + KINDS[kind].label.slice(1)} ${when(p)}? Go on.`, `Are you free ${when(p)}? Thinking ${KINDS[kind].label}.`]), [{ label: 'I\u2019m in', k: 'yes' }, { label: 'Another day?', k: 'other' }, { label: 'Can\u2019t, sorry', k: 'no' }], { about: 'invite', plan: p.id });
    } else if (k === 'news') {
      const n = pick(['just got engaged', 'got a new job', 'am moving house', 'passed my driving test', 'ran a half marathon', 'adopted a dog', 'got into university', 'started my own business']);
      msgIn(c, `Big news: I ${n}!`, [{ label: 'That\u2019s amazing!', k: 'warm' }, { label: 'Send a thumbs up', k: 'cold' }], { about: 'news' });
    } else if (k === 'favour') {
      const money = chance(0.5) && u.career.earnings > 20000;
      const amount = Math.round(Core.clamp(S.fin.bal * 0.02, 500, 15000) / 100) * 100;
      msgIn(c, money ? `This is awkward, but could you lend me ${Core.money(amount)}? I\u2019ll pay you back.` : 'Any chance of two tickets for your next home game?', [{ label: 'Of course', k: 'yes' }, { label: 'Sorry, I can\u2019t', k: 'no' }], { about: 'favour', ask: money ? 'money' : 'tickets', amount });
    } else if (k === 'jealous') {
      msgIn(c, pick(['Saw you on the news again. Must be nice.', 'You never reply any more. Fame changed you.', 'Funny how you only text when you need something.']), [{ label: 'Can we talk about this?', k: 'talk' }, { label: 'Snap back', k: 'snap' }, { label: 'Leave it on read', k: 'read' }], { about: 'jealous' });
    } else {
      msgIn(c, pick([`Hey ${u.fn}! How are you?`, 'Saw your game. Proud of you!', 'Random, but I miss our chats.', `How is life in ${cityHere()}?`]), [{ label: 'Reply warmly', k: 'warm' }, { label: '"Busy, talk later"', k: 'cold' }], { about: 'chat' });
    }
  }
  /** You may meet someone new at a place. Returns the new person, or null. */
  function meetAt(loc) {
    const u = S.user;
    // a small circle: most chats stay chats, and you only keep a handful of new numbers at a time
    const fresh = S.chars.filter(c => !c.gone && (c.role === 'Acquaintance' || c.role === 'Footballer friend') && S.day - (c.met || 0) < 120).length;
    if (fresh >= 8 || !chance(0.4)) return null;
    const roleOf = loc === 'club' || loc === 'restaurant' ? (chance(0.25) && u.fame > 20 ? 'Footballer friend' : 'Acquaintance') : 'Acquaintance';
    let c;
    if (roleOf === 'Footballer friend') {
      const p = pick(Object.values(S.players).filter(x => x.club && x.club !== u.club && S.clubs[x.club] && S.clubs[x.club].tier <= 2 && Math.abs(x.age - age()) <= 5));
      if (!p) return null;
      if (S.chars.some(x => x.pid === p.id)) return null;
      c = add('Footballer friend', { name: `${p.fn} ${p.ln}`.trim(), pid: p.id, age: p.age, job: `footballer at ${S.clubs[p.club].short}`, single: false, rel: 15 });
    } else c = add('Acquaintance', { rel: 12 });
    mem(c, `Met at the ${Places.LOC[loc].name.toLowerCase()}`, 0);
    Director.log('met', 0);
    return c;
  }
  /** When you move club: your closest team-mates become former team-mates you can keep in touch with; you get new neighbours. */
  function onMove(oldClubId) {
    ensure();
    const old = S.clubs[oldClubId]; if (!old) return;
    const mates = old.squad.filter(id => id !== 'U' && S.players[id]).map(id => ({ id, r: (S.rels[id] || { rel: 0 }).rel })).filter(x => x.r >= 15).sort((a, b) => b.r - a.r).slice(0, 3);
    mates.forEach(x => {
      const p = S.players[x.id]; if (S.chars.some(c => c.pid === x.id)) return;
      const c = add('Former team-mate', { name: `${p.fn} ${p.ln}`.trim(), pid: x.id, age: p.age, job: `footballer at ${old.short}`, rel: Math.round(x.r * 0.8), single: false });
      mem(c, `Played together at ${old.short}`, 0);
    });
    S.chars.filter(c => c.role === 'Neighbour').forEach(c => { c.gone = 1; });
    newcomers();
  }
  /** Mentors: from 30 you can become one; before that a senior pro can become yours. */
  function mentorFor() { return S.chars.find(c => c.role === 'Mentor' && !c.gone); }
  function makeMentor(pid) {
    const p = S.players[pid]; if (!p || S.chars.some(c => c.pid === pid && c.role === 'Mentor')) return null;
    const c = add('Mentor', { name: `${p.fn} ${p.ln}`.trim(), pid, age: p.age, job: 'footballer', rel: 30, single: false });
    mem(c, 'Became your mentor', 5); return c;
  }
  return { KINDS, NEW_ROLES, ensure, contacts, add, meetAt, msgIn, msgOut, thread, unread, markRead, upcoming, due, keep, endDay, answer, proposals, invite, text, talk, daily, onMove, mentorFor, makeMentor, personOf, when, slotFor, plan };
})();
Acts.ph = a => People.answer(a.c, a.m, a.k);
