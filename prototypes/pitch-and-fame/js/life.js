// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does living the week feel like a living football world that keeps producing stories?
// Date: 2026-12-21
// Life off the pitch: characters with memory and goals, the dressing room, money (bank,
// tax, staff, property, purchases, investments, businesses), sponsorships, and evenings out.
'use strict';

const Life = (() => {
  const { pick, chance, ri, r, clamp, money, dayOf, dateOf } = Core;

  // ---------------- Characters ----------------
  function init(stage) {
    const u = S.user;
    S.chars = [];
    const nm = () => World.personName(u.nat);
    const add = (role, name, extra) => { const c = Object.assign({ id: Core.uid('h'), name, role, rel: 50, mem: [], pers: pick(['Warm','Proud','Protective','Pushy','Easy-going','Jealous','Ambitious','Loyal','Funny','Reserved']), bday: [ri(1, 12), ri(1, 28)] }, extra); S.chars.push(c); return c; };
    add('Mother', World.womanName(u.nat).fn + ' ' + u.ln, { rel: 75, goal: { kind: 'visits', desc: 'Wants to see you more often', need: 3, have: 0 } });
    if (chance(0.8)) add('Father', nm().fn + ' ' + u.ln, { rel: 60, goal: { kind: 'pride', desc: 'Wants to see you play for the national team', need: 1, have: 0 } });
    if (chance(0.7)) { const sis = chance(0.5); add(sis ? 'Sister' : 'Brother', (sis ? World.womanName(u.nat) : nm()).fn + ' ' + u.ln, { rel: 60, goal: { kind: 'business', desc: 'Dreams of opening a barbershop and needs a loan', need: 1, have: 0, amount: 35000 } }); }
    const f1 = nm(); add('Childhood friend', f1.fn + ' ' + f1.ln, { rel: 70, goal: { kind: 'tickets', desc: 'Wants tickets to a big match', need: 1, have: 0 } });
    const f2 = nm(); add('Childhood friend', f2.fn + ' ' + f2.ln, { rel: 55, pers: 'Jealous', goal: { kind: 'money', desc: 'Keeps asking to borrow money', need: 1, have: 0, amount: 8000 } });
    const coach = nm(); add('Former youth coach', coach.fn + ' ' + coach.ln, { rel: 65, goal: { kind: 'visit', desc: 'Would love you to visit the grassroots club', need: 1, have: 0 } });
    S.rels = {}; // teammates and managers, keyed by NPC id or manager name
    S.mgrMem = [];
    S.partner = null;
    initFinance(stage);
    S.spons = { deals: [], offers: [], history: [] };
    S.life = { evening: -1, eveningWhat: '', happiness: 60, lifestyle: 1 };
  }
  const chars = () => S.chars;
  function char(id) { return S.chars.find(c => c.id === id); }
  function charMem(c, text, d) { c.mem.unshift({ day: S.day, text, d }); if (c.mem.length > 12) c.mem.length = 12; c.rel = clamp(c.rel + d, -100, 100); }
  function charEvent(who, kind, extra) {
    const fam = S.chars.filter(c => ['Mother','Father','Brother','Sister'].includes(c.role));
    if (kind === 'callup') fam.forEach(c => { charMem(c, 'So proud of your call-up to ' + extra, 6); if (c.goal && c.goal.kind === 'pride') c.goal.have = 1; });
    if (kind === 'debut') fam.forEach(c => charMem(c, 'Watched your debut', 5));
    if (kind === 'comeback') fam.forEach(c => charMem(c, 'Stood by you through the long injury', 4));
    if (kind === 'trophy') S.chars.forEach(c => charMem(c, 'Celebrated your trophy: ' + extra, 3));
  }

  /** Relationship actions on the Relationships screen. */
  function interact(id, act) {
    const c = char(id); if (!c) return '';
    const u = S.user;
    if (act === 'call') { if (c.lastCall === S.day) return 'You already called today.'; c.lastCall = S.day; charMem(c, 'Called for a chat', 2); return `You called ${c.name.split(' ')[0]}.`; }
    if (act === 'meet') {
      if (!useEvening('Meeting ' + c.name)) return 'You have already used this evening.';
      charMem(c, 'Spent an evening together', 6); u.morale = clamp(u.morale + 3, 0, 100);
      if (c.goal && c.goal.kind === 'visits') { c.goal.have++; if (c.goal.have >= c.goal.need) goalDone(c); }
      Media.paparazzi({ kind: 'family', venue: 'home' });
      return `A good evening with ${c.name.split(' ')[0]}.`;
    }
    if (act === 'gift') { const cost = c.role === 'Partner' ? 2500 : 600; if (!canAfford(cost)) return 'Not enough money.'; pay(-cost, 'Gift for ' + c.name, 'Lifestyle'); charMem(c, 'Gave a thoughtful gift', 5); return 'They loved the gift.'; }
    if (act === 'tickets') { if (!u.club) return 'No club.'; pay(-300, 'Match tickets for ' + c.name, 'Lifestyle'); charMem(c, 'Got tickets to watch you play', 7); if (c.goal && c.goal.kind === 'tickets') goalDone(c); return 'Tickets sorted.'; }
    if (act === 'help') {
      const g = c.goal; if (!g || g.done) return 'Nothing to help with right now.';
      if (g.kind === 'business' || g.kind === 'money') { if (!canAfford(g.amount)) return 'You cannot afford it right now.'; pay(-g.amount, `${g.kind === 'business' ? 'Loan' : 'Money'} for ${c.name}`, 'Family'); goalDone(c); if (g.kind === 'business') Story.schedule({ kind: 'siblingBiz', day: S.day + ri(60, 150), char: c.id }); if (g.kind === 'money') { c.asks = (c.asks || 0) + 1; if (c.asks < 3) { g.done = false; g.have = 0; } } return 'You helped.'; }
      if (g.kind === 'visit') { if (!useEvening('Visit to grassroots club')) return 'Evening already used.'; goalDone(c); u.rep += 2; Media.news({ type: 'social', cred: 'confirmed', outlet: 'ledger', head: `${u.ln} returns to his first club`, body: `${u.ln} spent an evening coaching kids at the grassroots club where it started, alongside former coach ${c.name}.`, tags: ['user'] }); return 'The kids were thrilled.'; }
      return 'Not now.';
    }
    if (act === 'refuse') { const g = c.goal; if (!g) return ''; charMem(c, g.kind === 'money' ? 'You refused to lend money' : 'You said no to their request', g.kind === 'money' && c.pers === 'Jealous' ? -12 : -6); g.done = true; if (c.pers === 'Jealous' && c.rel < 20 && u.fame > 20) Story.schedule({ kind: 'friendLeak', day: S.day + ri(10, 40), char: c.id }); return 'You said no.'; }
    return '';
  }
  function goalDone(c) { if (!c.goal) return; c.goal.done = true; charMem(c, 'You helped with: ' + c.goal.desc.toLowerCase(), 12); }

  // ---------------- Dressing room ----------------
  function relOf(id) { if (!S.rels[id]) { const p = S.players[id]; S.rels[id] = { rel: p ? ri(-5, 20) + (p.pers === 'Joker' || p.pers === 'Easy-going' ? 10 : p.pers === 'Temperamental' || p.pers === 'Mercenary' ? -8 : 0) : 0, mem: [] }; } return S.rels[id]; }
  function teammates() {
    const u = S.user; if (!u || !u.club) return [];
    const c = S.clubs[u.club];
    return (u.youth ? c.youth : c.squad).filter(id => id !== 'U' && S.players[id]).map(id => { const p = S.players[id], r0 = relOf(id); return { id, name: (p.fn + ' ' + p.ln).trim(), pos: p.pos, ca: p.ca, pa: p.pa, age: p.age, pers: p.pers, form: p.form, rel: r0.rel, mem: r0.mem, cend: p.cend, wage: p.wage, inj: p.inj, rival: u.rivalId === id }; });
  }
  function relChange(id, d, why) { const r0 = relOf(id); r0.rel = clamp(r0.rel + d, -100, 100); if (why) { r0.mem.unshift({ day: S.day, text: why, d }); if (r0.mem.length > 8) r0.mem.length = 8; } }
  function teamRelAll(d) { teammates().forEach(t => relChange(t.id, d + ri(-2, 2), null)); }
  function teamChem() { const t = teammates(); if (!t.length) return 50; return 50 + t.reduce((s, x) => s + x.rel, 0) / t.length * 0.6; }
  function memo(who, d, text) { if (who === 'manager') { S.mgrMem.unshift({ day: S.day, text, d, mgr: S.user.club ? S.clubs[S.user.club].mgr.name : '' }); if (S.mgrMem.length > 20) S.mgrMem.length = 20; } }
  Acts.teamOuting = a => { const t = S.players[a.id]; if (!t) return ''; if (a.yes) { if (!useEvening('Night with teammates')) return 'Already busy tonight \u2014 next time!'; relChange(a.id, 6, 'Came out with the lads'); teamRelAll(1); S.user.morale += 2; Media.paparazzi({ kind: 'restaurant', venue: pick(Data.VENUES.restaurant) }); return 'Great night!'; } relChange(a.id, -1, null); return 'No worries.'; };
  Acts.celebInvite = a => { const c = Data.CELEBS.find(x => x.name === a.name); if (a.no) return 'Next time!'; if (!useEvening('Event with ' + a.name)) return 'You were already busy tonight.'; S.user.fame += 1; S.social.seenCelebs.push(a.name); Media.paparazzi({ kind: 'celeb', celeb: c, venue: pick(Data.VENUES.event) }); return 'See you there!'; };

  /** Team-mates who would ask you for advice: only once you are adviceAge or older, and at least 6 years younger and 23 or under. */
  function juniorsOf(mates, age) { return age < T.adviceAge ? [] : mates.filter(t => t.age <= Math.min(23, age - 6)); }
  /** Senior team-mates who give a young player advice: 30 or older and at least 6 years older than you. */
  function eldersOf(mates, age) { return age >= T.adviceAge ? [] : mates.filter(t => t.age >= 30 && t.age - age >= 6); }
  /** Weekly training-ground moments and dressing-room dynamics. */
  function weeklyDressingRoom() {
    const u = S.user; if (!u.club) return;
    const mates = teammates(); if (!mates.length) return;
    // one training-ground moment most weeks, never the same kind twice in a row and each with a cooldown
    const D = S.dressing || (S.dressing = { last: '' });
    const age = Player.age(), juniors = juniorsOf(mates, age), elders = eldersOf(mates, age);
    const club = S.clubs[u.club], foreign = mates.filter(t => S.players[t.id] && club && S.players[t.id].nat !== Data.NAT_OF_LEAGUE[club.country] && S.players[t.id].joined != null && S.day - S.players[t.id].joined < 120);
    const kinds = [['advice', 3, 28], ['veteran', 3, 28], ['tension', 2, 35], ['meeting', 2, 30], ['prank', 2, 45], ['fines', 1.5, 60], ['birthday', 1.5, 40], ['contest', 2, 35], ['kid', 1.2, 50], ['aux', 1, 70], ['newboy', 1.5, 30], ['review', 1.5, 60],
      ['demo', 1.5, 45], ['injured', 1.5, 40], ['bus', 1.5, 45], ['diet', 1, 90], ['leak', 1, 120], ['settle', 1.5, 60], ['extra', 2, 35], ['gym', 1.5, 45], ['kitman', 0.6, 365], ['gaming', 1.5, 40]]
      .filter(([k, w, cd]) => k !== D.last && Fresh.ok('dr-' + k, cd) && (k !== 'newboy' || mates.some(t => S.players[t.id] && S.players[t.id].joined != null && S.day - S.players[t.id].joined < 40))
        && (k !== 'advice' || juniors.length) && (k !== 'veteran' || elders.length) && (k !== 'injured' || mates.some(t => t.inj)) && (k !== 'settle' || foreign.length));
    if (!kinds.length || !chance(0.6)) return lateAndLeaders();
    const kind = Core.wpick(kinds, x => x[1])[0]; D.last = kind; Fresh.mark('dr-' + kind);
    if (kind === 'advice') {
      // only a player who has been around long enough gets asked: you must be adviceAge or older, and he clearly younger
      const t = pick(juniors);
      Inbox.add({ from: 'Training ground', subj: `${t.name} asks for advice`, body: `${t.name} (${t.age}) is struggling for confidence and asks if you can stay behind to help him.`, choices: [{ label: 'Stay behind and help', act: 'tg', args: { id: t.id, k: 'help' } }, { label: 'Tell him to figure it out', act: 'tg', args: { id: t.id, k: 'no' } }], expires: S.day + 2, def: 1 });
    } else if (kind === 'veteran') {
      // the other way round: a senior pro takes a young player aside
      const t = pick(elders);
      const what = Fresh.line('dr-vet', ['how to look after your body so you last into your thirties', 'how to handle a manager who does not rate you', 'reading a defender\u2019s hips before he commits', 'how to deal with the papers when things go wrong', 'what to do with your first big contract', 'staying calm in front of goal when the crowd is on you']);
      Inbox.add({ from: 'Training ground', subj: `${t.name} takes you aside`, body: `${t.name} (${t.age}), one of the senior players, pulls you aside after training to talk about ${what}.`, choices: [{ label: 'Listen and take notes', act: 'tg', args: { id: t.id, k: 'listen' } }, { label: 'Ask about his career', act: 'tg', args: { id: t.id, k: 'story' } }, { label: 'Say you know what you are doing', act: 'tg', args: { id: t.id, k: 'brush' } }], expires: S.day + 2, def: 0 });
    } else if (kind === 'demo') {
      const drill = Fresh.line('dr-demo', ['a one-touch passing pattern', 'a first-touch turn under pressure', 'a finishing drill from cut-backs', 'a pressing trigger', 'a set-piece routine']);
      Inbox.add({ from: club.mgr.name + ' (Manager)', subj: 'Show them how it is done', body: `The coaches want you to demonstrate ${drill} in front of the whole squad.`, choices: [{ label: 'Step up and do it', act: 'tg', args: { k: 'demo', g: drill } }, { label: 'Suggest someone else', act: 'tg', args: { k: 'quiet' } }], expires: S.day + 1, def: 0 });
    } else if (kind === 'injured') {
      const t = pick(mates.filter(x => x.inj));
      Inbox.add({ from: 'Training ground', subj: `${t.name} is out injured`, body: `${t.name} is stuck at home with ${t.inj && t.inj.name ? t.inj.name.toLowerCase() : 'an injury'} and has been quiet in the group chat.`, choices: [{ label: 'Go round to see him', act: 'tg', args: { id: t.id, k: 'visit' } }, { label: 'Send him a message', act: 'tg', args: { id: t.id, k: 'msg' } }], expires: S.day + 3, def: 1 });
    } else if (kind === 'bus') {
      Inbox.add({ from: 'Team bus', subj: 'Cards at the back of the bus', body: 'The usual card game has started at the back of the bus on the way to the hotel.', choices: [{ label: 'Play for big stakes', act: 'tg', args: { k: 'cardsbig' } }, { label: 'Play for pennies', act: 'tg', args: { k: 'cardssmall' } }, { label: 'Headphones on, sleep', act: 'tg', args: { k: 'sleep' } }], expires: S.day + 1, def: 2 });
    } else if (kind === 'diet') {
      Inbox.add({ from: 'Club nutritionist', subj: 'Your body-fat numbers', body: 'The nutritionist says your numbers are fine but could be sharper, and hands you a strict four-week plan.', choices: [{ label: 'Follow it to the gram', act: 'tg', args: { k: 'diet' } }, { label: 'Follow it, except at weekends', act: 'tg', args: { k: 'cheat' } }, { label: 'Bin it', act: 'tg', args: { k: 'bin' } }], expires: S.day + 2, def: 1 });
    } else if (kind === 'leak') {
      const t = pick(mates);
      Inbox.add({ from: club.mgr.name + ' (Manager)', subj: 'The team was leaked', body: `The starting line-up appeared online the night before the game. You saw ${t.name} on his phone with a journalist\u2019s name on the screen. The manager wants to know who did it.`, choices: [{ label: 'Say nothing', act: 'tg', args: { k: 'quiet' } }, { label: `Tell the manager it was ${t.name}`, act: 'tg', args: { id: t.id, k: 'grass' } }, { label: 'Have a private word with him', act: 'tg', args: { id: t.id, k: 'word' } }], expires: S.day + 2, def: 0 });
    } else if (kind === 'settle') {
      const t = pick(foreign);
      Inbox.add({ from: 'Training ground', subj: `${t.name} is struggling to settle`, body: `${t.name} moved here from abroad and is finding the language and the weather hard going.`, choices: [{ label: 'Help him with the language', act: 'tg', args: { id: t.id, k: 'settle' } }, { label: 'Invite him to your family dinner', act: 'tg', args: { id: t.id, k: 'dinner' } }, { label: 'Leave him to it', act: 'tg', args: { id: t.id, k: 'quiet' } }], expires: S.day + 3, def: 2 });
    } else if (kind === 'extra') {
      const t = pick(mates);
      Inbox.add({ from: 'Training ground', subj: `${t.name} wants extra sessions`, body: `${t.name} is doing extra work at 7am before training all week and asks if you want in.`, choices: [{ label: 'Join him every morning', act: 'tg', args: { id: t.id, k: 'extra' } }, { label: 'Sleep in', act: 'tg', args: { id: t.id, k: 'quiet' } }], expires: S.day + 2, def: 1 });
    } else if (kind === 'gym') {
      Inbox.add({ from: 'Training ground', subj: 'Gym record board', body: 'Someone has written a new squat record on the gym board and the whole squad is having a go.', choices: [{ label: 'Go for the record', act: 'tg', args: { k: 'gym' } }, { label: 'Spot for the others', act: 'tg', args: { k: 'spot' } }], expires: S.day + 1, def: 1 });
    } else if (kind === 'kitman') {
      Inbox.add({ from: 'Dressing room', subj: 'The kit man is retiring', body: 'The kit man is retiring after more than thirty years at the club. The players are planning a send-off.', choices: [{ label: 'Organise a collection (\u20ac1,000)', act: 'tg', args: { k: 'kitman' } }, { label: 'Sign the card', act: 'tg', args: { k: 'card' } }], expires: S.day + 3, def: 1 });
    } else if (kind === 'gaming') {
      Inbox.add({ from: 'Dressing room', subj: 'Video-game tournament', body: 'There is a video-game tournament in the players\u2019 lounge this week. The winner gets the best seat on the bus for a month.', choices: [{ label: 'Enter and play to win', act: 'tg', args: { k: 'gaming' } }, { label: 'Commentate instead', act: 'tg', args: { k: 'commentate' } }], expires: S.day + 2, def: 1 });
    } else if (kind === 'tension') {
      const t = mates.find(x => x.rival) || pick(mates);
      Inbox.add({ from: 'Training ground', subj: `Tension with ${t.name}`, body: `${t.name} went in hard on you in a training match. The lads are watching to see how you react.`, choices: [{ label: 'Laugh it off', act: 'tg', args: { id: t.id, k: 'laugh' } }, { label: 'Square up to him', act: 'tg', args: { id: t.id, k: 'fight' } }, { label: 'Answer with your feet: nutmeg him', act: 'tg', args: { id: t.id, k: 'skill' } }], expires: S.day + 2, def: 0 });
    } else if (kind === 'meeting') {
      const c = S.clubs[u.club];
      Inbox.add({ from: c.mgr.name + ' (Manager)', subj: 'Team meeting', body: `After ${S.lastResult && S.lastResult.lost ? 'the defeat' : 'a mixed week'}, ${c.mgr.name} opens the floor in a team meeting.`, choices: [{ label: 'Speak up and rally the group', act: 'tg', args: { k: 'rally' } }, { label: 'Raise a tactical concern', act: 'tg', args: { k: 'tactics' } }, { label: 'Stay quiet', act: 'tg', args: { k: 'quiet' } }], expires: S.day + 1, def: 2 });
    } else if (kind === 'prank') {
      const t = pick(mates.filter(x => x.pers === 'Joker').concat(mates));
      const what = Fresh.line('dr-prank', ['filled your car with balloons', 'hid your boots in the physio room', 'swapped your shampoo for green dye', 'put a giant photo of you as a baby in the canteen', 'gift-wrapped your locker', 'replaced your training kit with a kids\u2019 size']);
      Inbox.add({ from: 'Training ground', subj: `${t.name} pranked you`, body: `${t.name} ${what}. The whole squad is waiting for your reaction.`, choices: [{ label: 'Plot your revenge', act: 'tg', args: { id: t.id, k: 'revenge' } }, { label: 'Take it on the chin', act: 'tg', args: { id: t.id, k: 'chin' } }] });
    } else if (kind === 'fines') {
      const why = Fresh.line('dr-fine', ['your phone rang during the team talk', 'you wore the wrong training top', 'you were two minutes late for the bus', 'you parked in the captain\u2019s space', 'you forgot the squad\u2019s birthday collection']);
      Inbox.add({ from: 'Fines committee', subj: 'You have been fined by the squad', body: `The players\u2019 fines committee says ${why}. The fine goes to the end-of-season party.`, choices: [{ label: 'Pay with a smile (\u20ac500)', act: 'tg', args: { k: 'payfine' } }, { label: 'Appeal it', act: 'tg', args: { k: 'appeal' } }] });
    } else if (kind === 'birthday') {
      const t = pick(mates);
      Inbox.add({ from: 'Training ground', subj: `It is ${t.name}\u2019s birthday`, body: `${t.name} turns ${t.age + 1} today.`, choices: [{ label: 'Organise a cake and a song', act: 'tg', args: { id: t.id, k: 'cake' } }, { label: 'Send a quick message', act: 'tg', args: { id: t.id, k: 'msg' } }] });
    } else if (kind === 'contest') {
      const t = pick(mates.filter(x => ['ST', 'CF', 'LW', 'RW', 'CAM'].includes(x.pos)).concat(mates));
      const game = Fresh.line('dr-contest', ['a crossbar challenge', 'a free-kick contest', 'a penalty shoot-out', 'a volley challenge', 'a one-touch rondo']);
      Inbox.add({ from: 'Training ground', subj: `${t.name} challenges you`, body: `${t.name} challenges you to ${game} after training. Loser buys coffee for the squad.`, choices: [{ label: 'You\u2019re on', act: 'tg', args: { id: t.id, k: 'contest', g: game } }, { label: 'Not today', act: 'tg', args: { id: t.id, k: 'duck' } }] });
    } else if (kind === 'kid') {
      Inbox.add({ from: 'Training ground', subj: 'A young fan waits by the gate', body: `A kid in your shirt has waited three hours in the rain at the training-ground gate to see you.`, choices: [{ label: 'Give him your boots', act: 'tg', args: { k: 'boots' } }, { label: 'Sign the shirt and take a photo', act: 'tg', args: { k: 'photo' } }, { label: 'Drive past, you are late', act: 'tg', args: { k: 'drive' } }] });
    } else if (kind === 'aux') {
      Inbox.add({ from: 'Dressing room', subj: 'Who picks the music?', body: 'The dressing-room speaker is up for grabs before the next game.', choices: [{ label: 'Take control of the music', act: 'tg', args: { k: 'aux' } }, { label: 'Let the senior players decide', act: 'tg', args: { k: 'quiet' } }] });
    } else if (kind === 'newboy') {
      const t = mates.filter(x => S.players[x.id] && S.players[x.id].joined != null).sort((a, b) => S.players[b.id].joined - S.players[a.id].joined)[0];
      Inbox.add({ from: 'Training ground', subj: `${t.name} is new here`, body: `${t.name} only just joined and is eating lunch alone.`, choices: [{ label: 'Show him around the city', act: 'tg', args: { id: t.id, k: 'welcome' } }, { label: 'Leave him to settle', act: 'tg', args: { id: t.id, k: 'quiet' } }] });
    } else if (kind === 'review') {
      const c = S.clubs[u.club];
      Inbox.add({ from: c.mgr.name + ' (Manager)', subj: 'One-to-one review', body: `${c.mgr.name} wants a ten-minute chat about your season so far.`, choices: [{ label: 'Ask what you should improve', act: 'tg', args: { k: 'improve' } }, { label: 'Ask for a bigger role', act: 'tg', args: { k: 'role' } }, { label: 'Keep it short', act: 'tg', args: { k: 'quiet' } }] });
    }
    lateAndLeaders();
  }
  /** After a match you played: one small choice now and then (swap shirts, the away end, the mascot, the referee, the crowd). */
  function postMatch(res, won, lost) {
    const u = S.user, U = res.user; if (!U || U.mins < 30 || !chance(0.4)) return;
    const mine = U.side, oppId = mine === 0 ? res.away.id : res.home.id, away = mine === 1, gf = mine === 0 ? res.hs : res.as, ga = mine === 0 ? res.as : res.hs;
    const opp = S.clubs[oppId], star = opp ? opp.squad.map(id => S.players[id]).filter(Boolean).sort((a, b) => b.ca - a.ca)[0] : null;
    const refBad = res.events.some(e => (e.t === 'pen' && e.side !== mine) || (e.t === 'red' && e.side === mine));
    const pool = [['swap', !!star && (star.ca >= 75 || U.rating >= 7.5), 20], ['away', away && lost, 25], ['mascot', !away, 30], ['ref', refBad && lost, 30], ['crowd', won && U.rating >= 7.2, 25], ['youth', won && Player.age() >= T.adviceAge, 60]]
      .filter(([k, ok, cd]) => ok && Fresh.ok('pm-' + k, cd));
    if (!pool.length) return;
    const [k] = pick(pool); Fresh.mark('pm-' + k);
    const box = (subj, body, ch) => Inbox.add({ from: 'Full time', subj, body, choices: ch.map(([label, x, args]) => ({ label, act: 'pm', args: Object.assign({ k: x }, args || {}) })), expires: S.day + 1, def: ch.length - 1 });
    if (k === 'swap') box(`${star.fn} ${star.ln} wants your shirt`, `At full time ${star.fn} ${star.ln} of ${opp.short} walks over and asks to swap shirts.`, [['Swap shirts', 'swap', { id: star.id, n: `${star.fn} ${star.ln} (${opp.short})` }], ['Say you have promised it to someone', 'noswap']]);
    if (k === 'away') box('The travelling fans', `${gf}-${ga}. The away end has stayed behind after a long trip.`, [['Go over and applaud them', 'applaud'], ['Give your shirt to a fan at the front', 'shirtfan'], ['Head straight down the tunnel', 'tunnel']]);
    if (k === 'mascot') box('The match mascot', 'The mascot who walked out with you is waiting by the tunnel with his dad.', [['Give him your shirt', 'mascot'], ['A photo and a high five', 'hifive']]);
    if (k === 'ref') box('The referee', 'You are furious with the referee. He is walking off ahead of you.', [['Have it out with him in the tunnel', 'refgo'], ['Say it in the interview instead', 'refmedia'], ['Let it go', 'tunnel']]);
    if (k === 'crowd') box('The crowd is singing your name', 'The whole ground is singing your name as you walk off.', [['Throw your shirt into the crowd', 'throw'], ['Point to the badge', 'badge'], ['Clap and walk off', 'clap']]);
    if (k === 'youth') { const t = juniorsOf(teammates(), Player.age())[0]; if (t) box(`${t.name} after the game`, `${t.name} (${t.age}) is sitting in the dressing room going over his mistakes from today.`, [['Sit with him and talk it through', 'youth', { id: t.id }], ['Tell him to switch off and rest', 'rest', { id: t.id }]]); }
  }
  Acts.pm = a => {
    const u = S.user;
    switch (a.k) {
      case 'swap': (u.shirts || (u.shirts = [])).unshift({ day: S.day, n: a.n }); if (u.shirts.length > 40) u.shirts.length = 40; u.rep += 0.5; return `${a.n}\u2019s shirt goes into your collection (${u.shirts.length}).`;
      case 'noswap': return 'He nodded. Maybe next time.';
      case 'applaud': u.fans = clamp(u.fans + 2, 0, 100); return 'They sang your name all the way back to the coaches.';
      case 'shirtfan': u.fans = clamp(u.fans + 3, 0, 100); u.rep += 0.5; return 'A kid in the front row is still shaking.';
      case 'tunnel': return '';
      case 'mascot': u.fans = clamp(u.fans + 1, 0, 100); u.rep += 0.5; return 'He wore it to school the next day, apparently.';
      case 'hifive': return 'High five, photo, a very happy dad.';
      case 'refgo': u.rep -= 2; if (chance(0.5)) { pay(-Math.round(10000 * (1 + u.fame / 40)), 'Governing body fine: confronting the referee', 'Fines'); Media.news({ type: 'gossip', cred: 'confirmed', outlet: 'wire', head: `${u.ln} fined for confronting the referee`, tags: ['user'] }); return 'It was in the referee\u2019s report. You have been fined.'; } return 'You said your piece. Nothing came of it this time.';
      case 'refmedia': u.fans = clamp(u.fans + 1, 0, 100); u.rep -= 1; Media.news({ type: 'match', cred: 'confirmed', outlet: 'dugout', head: `${u.ln} slams the referee after defeat`, tags: ['user'] }); return 'The fans agree with you. The governing body is "looking at it".';
      case 'throw': u.fans = clamp(u.fans + 2, 0, 100); u.fame += 0.2; return 'Three people caught it. One kept it.';
      case 'badge': u.fans = clamp(u.fans + 2, 0, 100); return 'The noise doubled.';
      case 'clap': u.fans = clamp(u.fans + 1, 0, 100); return '';
      case 'youth': { relChange(a.id, 7, 'Talked him through a bad game'); const p = S.players[a.id]; if (p) p.ca = Math.min(p.pa, p.ca + 0.2); u.attrs.leadership = Math.min(99, u.attrs.leadership + 0.2); return 'Twenty minutes, three clips on your phone. He looked lighter when he left.'; }
      case 'rest': relChange(a.id, 2, null); return 'He laughed and went home.';
    }
    return '';
  };
  /** Weekly off-pitch moments: a pool of small stories with cooldowns, so the week is not always about the same things. */
  function weeklyMoments() {
    const u = S.user; if (!u || !u.club || !chance(0.35)) return;
    const m = dateOf(S.day).m, ovr = Player.overall();
    const pool = [
      ['rating', m === 9 && !u.youth, 300], ['mural', u.fame >= 40, 400], ['charity', (m === 6 || m === 7) && u.fame >= 15, 300], ['fan', u.fame >= 10, 30],
      ['oldcoach', true, 200], ['doc', u.fame >= 60, 500], ['school', true, 120], ['kitlaunch', !u.youth && u.fame >= 20 && (m === 7 || m === 8), 300], ['letter', true, 90],
      ['testimonial', !u.youth && u.history.length > 0, 200], ['wedding', u.fame >= 20, 180], ['reunion', true, 365], ['auction', u.fame >= 10, 120], ['magazine', u.fame >= 30, 150], ['street', true, 90],
      ['neighbour', true, 150], ['legend', !u.youth, 200], ['pitchname', u.fame >= 50, 1000], ['callkid', u.fame >= 15, 120], ['esports', u.fame >= 35, 400], ['wallet', true, 300],
    ].filter(([k, ok, cd]) => ok && Fresh.ok('mo-' + k, cd));
    if (!pool.length) return;
    const [k] = pick(pool); Fresh.mark('mo-' + k);
    const box = (subj, body, choices, from) => Inbox.add({ from: from || 'Life', subj, body, choices: choices.map(([label, x]) => ({ label, act: 'moment', args: { k: x } })) });
    if (k === 'rating') { const r = clamp(Math.round(ovr + Core.gauss(0, 1.5)), 40, 99); u.flags.gameRating = r; box(`Your video-game rating is out: ${r}`, `The new edition of the biggest football game rates you ${r}${r < ovr ? ', a little below how you actually play' : ''}.`, [['Share it proudly', 'rshare'], ['Say it is too low', 'rmoan'], ['Ignore it', 'quiet']]); }
    if (k === 'mural') box('A mural of you in your hometown', 'A local artist has painted a huge mural of you on a wall near where you grew up.', [['Visit it and meet the artist', 'mural'], ['Post a thank-you', 'muralpost']]);
    if (k === 'charity') box('Charity match invitation', 'You are invited to play in a summer charity match with legends and celebrities.', [['Play', 'charity'], ['Decline, you need rest', 'quiet']]);
    if (k === 'fan') box('Recognised at the supermarket', 'A family recognises you in the queue. The kids are shaking.', [['Selfies for everyone', 'selfie'], ['A polite wave, you are in a hurry', 'wave']]);
    if (k === 'oldcoach') box('Your first coach called', 'The coach from your first youth team called. The club is struggling to pay for new kits.', [['Pay for the kits (\u20ac3k)', 'kits'], ['Send a signed shirt for a raffle', 'raffle'], ['Call back another time', 'quiet']]);
    if (k === 'doc') box('Documentary offer', 'A streaming service wants to film a behind-the-scenes documentary about your season.', [['Accept: cameras everywhere', 'doc'], ['Decline: keep your privacy', 'quiet']], 'Your agent');
    if (k === 'school') box('School visit request', 'A local school asks if you could visit and talk to the pupils.', [['Visit the school', 'school'], ['Send a video message', 'video']]);
    if (k === 'kitlaunch') box('New kit launch shoot', 'The club wants you as a face of the new kit launch.', [['Do the shoot', 'kit'], ['Let someone else do it', 'quiet']], 'Club media');
    if (k === 'testimonial') { const h = u.history[u.history.length - 1]; box('Testimonial invitation', `A former team-mate from ${h.club || 'your old club'} is having a testimonial match and wants you to play.`, [['Play in it', 'testi'], ['Send a video message', 'video']]); }
    if (k === 'wedding') box('A fan\u2019s wedding', 'A fan writes that his bride is your biggest fan, and asks if you could send a message for their wedding day.', [['Turn up as a surprise', 'wedding'], ['Record a video message', 'video'], ['Send a signed shirt', 'photo']]);
    if (k === 'reunion') box('School reunion', 'Your old school class is having a reunion. Half of them still have your posters up, the other half want tickets.', [['Go', 'reunion'], ['Skip it', 'quiet']]);
    if (k === 'auction') box('Charity auction', 'A children\u2019s charity is holding an auction and asks for something of yours.', [['Donate your match boots', 'auction'], ['Donate a signed, framed shirt', 'auction2'], ['Decline', 'quiet']]);
    if (k === 'magazine') box('Magazine cover', 'A magazine wants you on its cover.', [['Fashion shoot', 'mfashion'], ['A long, honest interview', 'minterview'], ['Decline', 'quiet']], 'Your agent');
    if (k === 'street') box('Street football', 'On the way home you pass kids playing in a cage in the park, using jumpers for posts.', [['Join in', 'street'], ['Honk and wave', 'wave']]);
    if (k === 'neighbour') box('Your neighbour complains', Fresh.line('mo-nb', ['Your neighbour says your car alarm went off at 4am three nights running.', 'Your neighbour is unhappy about the fans gathering outside your gate.', 'Your neighbour says your party went on too late.']), [['Apologise with a gift', 'nbgift'], ['Ignore it', 'nbignore']]);
    if (k === 'legend') { const c = S.clubs[u.club]; box('Lunch with a club legend', `One of ${c ? c.short : 'the club'}\u2019s all-time greats invites you for lunch.`, [['Go and listen', 'legend'], ['You are too busy', 'quiet']]); }
    if (k === 'pitchname') box('A pitch with your name', 'Your hometown club wants to name its new youth pitch after you.', [['Accept and open it yourself', 'pitch'], ['Ask them to name it after your first coach', 'pitchcoach']]);
    if (k === 'callkid') box('A birthday wish', 'A boy in hospital is turning nine. His parents ask if you could call him.', [['Video call him', 'callkid'], ['Visit him in person', 'visitkid']]);
    if (k === 'esports') box('Esports offer', 'An esports team wants you as an ambassador and co-owner.', [['Accept', 'esports'], ['Decline', 'quiet']], 'Your agent');
    if (k === 'wallet') box('Your lost wallet', 'You lost your wallet at the petrol station. A pensioner tracked you down to return it, cash untouched.', [['Reward him and invite him to a game', 'wallet'], ['Thank him warmly', 'thank']]);
    if (k === 'letter') box('A letter from a fan', Fresh.line('mo-letter', ['A girl in hospital writes that watching you play gets her through treatment.', 'An old man writes that he has watched the club for sixty years and you are his favourite.', 'A boy writes that he started playing because of you.', 'A fan writes that your goal on his wedding day made the best day of his life even better.']), [['Write back by hand', 'write'], ['Send a signed photo', 'photo']]);
  }
  Acts.moment = a => {
    const u = S.user;
    switch (a.k) {
      case 'rshare': Object.keys(S.social.followers).forEach(k => { S.social.followers[k] = Math.round(S.social.followers[k] * 1.01); }); u.morale += 2; return 'Your teammates are already arguing about whose card is better.';
      case 'rmoan': u.fans = clamp(u.fans + 1, 0, 100); u.rep -= 1; Media.news({ type: 'gossip', cred: 'confirmed', outlet: 'touch', head: `${u.ln} unhappy with his video-game rating`, tags: ['user'] }); return 'The developers replied with a laughing emoji.';
      case 'mural': u.morale += 5; u.fans = clamp(u.fans + 2, 0, 100); S.chars.forEach(c => { if (['Mother', 'Father'].includes(c.role)) charMem(c, 'Saw your mural together', 4); }); return 'You stood in front of yourself, ten metres tall. Strange and wonderful.';
      case 'muralpost': u.fame += 0.3; return 'The post did numbers.';
      case 'charity': u.rep += 3; u.fame += 0.5; u.fatigue = clamp(u.fatigue + 10, 0, 100); return 'You nutmegged a pop star and raised money for a good cause.';
      case 'selfie': u.fans = clamp(u.fans + 1, 0, 100); u.privacy = clamp(u.privacy - 2, 0, 100); return 'Twenty selfies later, the ice cream had melted.';
      case 'wave': return 'They understood. Mostly.';
      case 'kits': if (!canAfford(3000)) return 'You cannot afford it right now.'; pay(-3000, 'Kits for your first club', 'Charity'); u.rep += 3; u.morale += 3; Media.news({ type: 'social', cred: 'confirmed', outlet: 'ledger', head: `${u.ln} pays for new kits at his first youth club`, tags: ['user'] }); return 'Your first coach cried on the phone.';
      case 'raffle': u.rep += 1; return 'The raffle raised a small fortune.';
      case 'doc': u.fame += 3; u.privacy = clamp(u.privacy - 15, 0, 100); pay(250000 * (1 + u.fame / 50), 'Documentary rights', 'Income'); Media.news({ type: 'social', cred: 'confirmed', outlet: 'starwatch', head: `${u.ln} signs up for a behind-the-scenes documentary`, tags: ['user'] }); return 'Cameras everywhere for the rest of the season.';
      case 'school': u.rep += 2; u.morale += 2; return 'Two hundred questions, most of them about your car.';
      case 'video': u.rep += 1; return 'The pupils screamed when it played.';
      case 'kit': u.fame += 0.8; pay(15000, 'Kit launch appearance', 'Income'); return 'The shoot went out everywhere.';
      case 'write': u.morale += 3; u.rep += 1; return 'You wrote two pages. It meant more than you expected.';
      case 'photo': u.rep += 0.5; return 'Signed and sent.';
      case 'testi': u.rep += 2; u.morale += 2; u.fatigue = clamp(u.fatigue + 8, 0, 100); return 'Old team-mates, old jokes, and you still got a nutmeg in.';
      case 'wedding': u.fans = clamp(u.fans + 2, 0, 100); u.rep += 2; u.fame += 0.3; Media.news({ type: 'social', cred: 'confirmed', outlet: 'clubtv', head: `${u.ln} gatecrashes a fan\u2019s wedding`, tags: ['user'] }); return 'The bride screamed. The groom asked for a selfie first.';
      case 'reunion': u.morale += 3; S.chars.filter(c => c.role === 'Childhood friend').forEach(c => charMem(c, 'Came to the school reunion', 4)); return 'Your old PE teacher still says you should have been a defender.';
      case 'auction': u.rep += 2; return 'Your boots went for five figures. All to the charity.';
      case 'auction2': u.rep += 3; return 'The framed shirt was the top lot of the night.';
      case 'mfashion': u.fame += 1; pay(Math.round(20000 * (1 + u.fame / 40)), 'Magazine cover shoot', 'Income'); return 'Ten outfits, four hours. You look unreal on the cover.';
      case 'minterview': u.rep += 1.5; u.fame += 0.5; Media.news({ type: 'social', cred: 'confirmed', outlet: 'dugout', head: Fresh.line('mo-int', [`${u.ln}: the interview`, `${u.ln} opens up in a rare long interview`, `"I still have a lot to prove": ${u.ln} speaks`]), tags: ['user'] }); return 'Twelve pages, nothing made up. People liked what they read.';
      case 'street': u.morale += 3; u.fans = clamp(u.fans + 1, 0, 100); if (chance(0.35)) { u.fame += 0.5; return 'Somebody filmed you scoring through the jumpers. A million views by morning.'; } return 'The kids did not believe it was you until you did the celebration.';
      case 'nbgift': pay(-300, 'Gift for the neighbours', 'Lifestyle'); u.rep += 0.5; return 'Flowers and match tickets. Peace restored.';
      case 'nbignore': if (chance(0.25) && u.fame >= 15) { u.rep -= 1; Media.news({ type: 'gossip', cred: 'confirmed', outlet: 'touch', head: `${u.ln} in row with neighbours`, tags: ['user'] }); return 'It ended up in the papers.'; } return 'It blew over.';
      case 'legend': ['composure', 'decisions'].forEach(k => { u.attrs[k] = Math.min(99, u.attrs[k] + 0.2); }); u.morale += 3; return 'Two hours of stories and one piece of advice you will keep for ever.';
      case 'pitch': u.rep += 2; u.morale += 4; S.chars.filter(c => ['Mother', 'Father'].includes(c.role)).forEach(c => charMem(c, 'Opened the pitch with your name', 6)); return 'Your name on a sign at the club where it all started.';
      case 'pitchcoach': u.rep += 3; u.morale += 3; return 'Your first coach could not speak when he saw the sign.';
      case 'callkid': u.rep += 1; u.morale += 2; return 'He showed you his whole sticker album, page by page.';
      case 'visitkid': u.rep += 3; u.morale += 3; u.fatigue = clamp(u.fatigue + 2, 0, 100); return 'He was speechless for ten seconds, then did not stop talking.';
      case 'esports': pay(Math.round(40000 * (1 + u.fame / 50)), 'Esports ambassador deal', 'Income'); u.fame += 0.5; return 'You own a slice of an esports team now.';
      case 'wallet': pay(-500, 'Reward for returning your wallet', 'Lifestyle'); u.rep += 1; u.fans = clamp(u.fans + 1, 0, 100); Media.news({ type: 'social', cred: 'confirmed', outlet: 'ledger', head: `Honest pensioner returns ${u.ln}\u2019s wallet and gets a seat in the directors\u2019 box`, tags: ['user'] }); return 'He is coming to the next home game as your guest.';
      case 'thank': return 'He said it was nothing. It was not.';
      case 'quiet': return '';
    }
    return '';
  };
  function lateAndLeaders() {
    const u = S.user;
    // late for training: a professionalism slip with a cause
    if (chance(0.015 * (21 - u.pers.professionalism) / 10 * (S.life.evening === S.day - 1 && /Night out|nightlife|club/i.test(S.life.eveningWhat) ? 4 : 1))) Media.controversy({ kind: 'late', title: 'Late for training', cause: `${u.ln} arrived 40 minutes late for training`, sev: 1, truth: true });
    // leadership group and captaincy
    const c = S.clubs[u.club];
    if (!u.captain && u.attrs.leadership >= 66 && u.trust >= 70 && S.day - (u.contract ? u.contract.signed || 0 : 0) > 200 && chance(0.05)) {
      u.captain = u.attrs.leadership >= 74 ? 2 : 1;
      Inbox.add({ from: c.mgr.name + ' (Manager)', subj: u.captain === 2 ? 'You are our new captain' : 'Leadership group', body: u.captain === 2 ? `I want you to wear the armband. The dressing room respects you.` : `I am adding you to the leadership group. The younger players look up to you.`, important: 1 });
      Media.news({ type: 'club', cred: 'confirmed', outlet: 'clubtv', head: u.captain === 2 ? `${u.ln} named ${c.short} captain` : `${u.ln} joins ${c.short}\u2019s leadership group`, body: `${c.mgr.name}: "He leads by example."`, tags: ['user'] });
      u.fame += u.captain === 2 ? 2 : 0.5;
    }
  }
  Acts.tg = a => {
    const u = S.user;
    switch (a.k) {
      case 'help': relChange(a.id, 10, 'Stayed behind to help him'); u.trust += 2; u.attrs.leadership = Math.min(99, u.attrs.leadership + 0.4); return 'He won\u2019t forget it.';
      case 'no': relChange(a.id, -6, 'Brushed him off'); return '';
      case 'laugh': relChange(a.id, 4, 'Laughed off a hard tackle'); return 'Respect earned.';
      case 'fight': relChange(a.id, -15, 'Squared up in training'); u.trust -= 4; if (chance(0.35) && u.fame >= 10) Media.controversy({ kind: 'teammates', title: 'Training-ground bust-up', cause: `${u.ln} and ${S.players[a.id] ? S.players[a.id].ln : 'a teammate'} clashed in training`, sev: 2, truth: true }); return 'Things got heated.';
      case 'skill': if (u.attrs.dribbling > 62 && chance(0.7)) { relChange(a.id, -2, 'Was nutmegged in training'); teamRelAll(1); u.conf += 3; return 'The lads loved it.'; } relChange(a.id, -4, null); u.conf -= 3; return 'It didn\u2019t come off.';
      case 'rally': if (u.attrs.leadership > 55 || u.captain) { teamRelAll(3); u.trust += 2; S.clubs[u.club].morale += 3; return 'The room responded.'; } teamRelAll(-1); return 'Some senior players rolled their eyes.';
      case 'tactics': if (u.trust > 60) { u.trust += 1; memo('manager', 2, 'Raised a sensible tactical point'); return 'The manager listened.'; } u.trust -= 4; memo('manager', -5, 'Questioned the tactics in front of the squad'); if (chance(0.3)) Media.news({ type: 'gossip', cred: 'rumour', outlet: 'touch', head: `Reports emerge of disagreement between ${u.ln} and his manager`, body: 'A tactical row in a team meeting has leaked.', tags: ['user'] }); return 'The manager did not like it.';
      case 'quiet': return '';
      case 'revenge': if (chance(0.6)) { relChange(a.id, 3, 'Got him back with a prank'); teamRelAll(1); u.morale += 2; return 'Revenge served cold. The squad is crying with laughter.'; } relChange(a.id, -2, 'Prank war went too far'); u.trust -= 1; return 'It went too far and the manager was not amused.';
      case 'chin': relChange(a.id, 3, 'Laughed at his prank'); teamRelAll(1); return 'Good sport. The lads like that.';
      case 'payfine': pay(-500, 'Squad fine', 'Lifestyle'); teamRelAll(1); return 'Paid. The end-of-season party fund thanks you.';
      case 'appeal': if (chance(0.4)) { teamRelAll(1); u.conf += 2; return 'Your appeal was so good the committee waived it.'; } pay(-1000, 'Squad fine (doubled on appeal)', 'Lifestyle'); return 'Appeal rejected. Fine doubled.';
      case 'cake': pay(-200, 'Birthday cake', 'Lifestyle'); relChange(a.id, 6, 'Organised his birthday cake'); teamRelAll(1); return 'Candles, a terrible song and a happy teammate.';
      case 'msg': relChange(a.id, 1, null); return 'Message sent.';
      case 'contest': { const sk = (u.attrs.finishing + u.attrs.longShots + u.attrs.freeKicks + u.attrs.penalties) / 4; const p = S.players[a.id]; const win = chance(Core.clamp(0.5 + (sk - (p ? p.ca : 60)) / 60, 0.15, 0.85)); if (win) { u.conf += 3; relChange(a.id, 2, 'Lost a contest to you'); return `You won ${a.g}. Coffee is on him.`; } pay(-150, 'Coffee for the squad', 'Lifestyle'); relChange(a.id, 3, 'Beat you in ' + a.g); u.conf -= 1; return `He won ${a.g}. You are buying coffee for thirty.`; }
      case 'duck': relChange(a.id, -1, null); return 'The lads call you chicken for a week.';
      case 'boots': u.fans = clamp(u.fans + 3, 0, 100); u.rep += 2; u.morale += 3; Media.news({ type: 'social', cred: 'confirmed', outlet: 'clubtv', head: Fresh.line('dr-bootsh', [`${u.ln} gives his boots to a young fan who waited in the rain`, `Video: ${u.ln} makes a young fan\u2019s day`, `${u.ln}\u2019s gesture to a soaked young fan wins hearts`]), tags: ['user'] }); return 'He will remember this for the rest of his life.';
      case 'photo': u.fans = clamp(u.fans + 1, 0, 100); return 'A signed shirt and a big smile.';
      case 'drive': u.rep -= 1; if (chance(0.3)) Media.news({ type: 'gossip', cred: 'confirmed', outlet: 'touch', head: `${u.ln} drives past a young fan waiting in the rain`, tags: ['user'] }); return 'You were late anyway.';
      case 'aux': if (u.conf > 55 || u.captain) { teamRelAll(1); u.morale += 2; return 'The playlist was a hit. The dressing room is buzzing.'; } teamRelAll(-1); return 'The senior players took the speaker back after one song.';
      case 'welcome': relChange(a.id, 8, 'Showed him around when he arrived'); return 'He has a friend in the dressing room now.';
      case 'improve': u.trust += 1; u.tact = clamp(u.tact + 3, 0, 100); memo('manager', 2, 'Asked how to improve'); return 'Clear notes from the manager. Tactical understanding up.';
      case 'listen': { relChange(a.id, 6, 'Listened to his advice'); ['composure', 'decisions'].forEach(k => { u.attrs[k] = Math.min(99, u.attrs[k] + 0.3); }); u.tact = clamp(u.tact + 1, 0, 100); return 'You filled two pages of your notes app. Composure and decisions up a little.'; }
      case 'story': relChange(a.id, 8, 'Asked about his career'); u.morale += 2; return 'An hour of stories: cup finals, bad managers, one very strange transfer. He likes you.';
      case 'brush': relChange(a.id, -8, 'Brushed off his advice'); if (chance(0.4)) teamRelAll(-1); return 'He shrugged. The senior players noticed.';
      case 'demo': { const sk = (u.attrs.ballControl + u.attrs.firstTouch + u.attrs.shortPassing) / 3; if (chance(clamp(0.3 + sk / 140, 0.3, 0.92))) { u.trust += 2; u.conf += 3; teamRelAll(1); return `You nailed ${a.g}. The coaches used you as the example all week.`; } u.conf -= 3; return `You fluffed ${a.g} twice. The lads will not let it go.`; }
      case 'visit': relChange(a.id, 8, 'Came round when he was injured'); u.morale += 1; return 'You brought snacks and played video games all afternoon. He needed that.';
      case 'cardsbig': { const w = chance(0.45); const amt = Math.round(2000 * (1 + u.fame / 50)); pay(w ? amt : -amt, w ? 'Cards on the team bus' : 'Lost at cards on the team bus', 'Lifestyle'); teamRelAll(w ? 0 : 1); if (chance(0.15) && u.fame >= 20) Media.news({ type: 'gossip', cred: 'rumour', outlet: 'touch', head: `High-stakes card games on the ${S.clubs[u.club].short} team bus`, tags: ['user'] }); return w ? `You cleaned up: +${money(amt)}.` : `You lost ${money(amt)}. The lads loved it.`; }
      case 'cardssmall': teamRelAll(1); u.morale += 1; return 'Pennies, trash talk and a lot of laughing.';
      case 'sleep': u.fatigue = clamp(u.fatigue - 4, 0, 100); return 'You slept the whole way. Fresh legs.';
      case 'diet': ['naturalFitness', 'stamina'].forEach(k => { u.attrs[k] = Math.min(99, u.attrs[k] + 0.4); }); u.morale -= 2; u.trust += 1; return 'Four weeks of chicken and rice. You feel sharper, if slightly miserable.';
      case 'cheat': u.attrs.naturalFitness = Math.min(99, u.attrs.naturalFitness + 0.15); return 'Weekday saint, weekend sinner. A small gain.';
      case 'bin': u.trust -= 1; if (chance(0.4)) { u.attrs.stamina = Math.max(1, u.attrs.stamina - 0.3); return 'The nutritionist told the manager. Your numbers slipped.'; } return 'Nobody noticed. This time.';
      case 'grass': relChange(a.id, -20, 'Told the manager he leaked the team'); teamRelAll(-2); u.trust += 3; memo('manager', 3, 'Helped find who leaked the team'); return 'He was fined and dropped. The dressing room has gone cold on you.';
      case 'word': relChange(a.id, -2, 'Warned him about the leak'); u.trust += 0; teamRelAll(1); return 'He went red, said it would not happen again, and it did not.';
      case 'settle': relChange(a.id, 8, 'Helped him settle in'); u.attrs.leadership = Math.min(99, u.attrs.leadership + 0.2); return 'You taught him the important words: the ones for the referee, and "coffee".';
      case 'dinner': relChange(a.id, 10, 'Invited him to a family dinner'); S.chars.filter(c => ['Mother', 'Father'].includes(c.role)).forEach(c => charMem(c, 'You brought a lonely team-mate to dinner', 2)); return 'Your mum adopted him on the spot.';
      case 'extra': relChange(a.id, 5, 'Did extra sessions together'); ['finishing', 'firstTouch', 'stamina'].forEach(k => { u.attrs[k] = Math.min(99, u.attrs[k] + 0.25); }); u.fatigue = clamp(u.fatigue + 8, 0, 100); u.trust += 1; return 'A week of 7am starts. The coaches noticed. So did your legs.';
      case 'gym': if (chance(clamp(0.15 + u.attrs.strength / 130, 0.1, 0.85))) { u.conf += 3; teamRelAll(1); return 'New record. Your name is on the board in marker pen.'; } u.conf -= 1; return 'You got stuck halfway up. The physio is not impressed.';
      case 'spot': teamRelAll(1); return 'Three records fell with you spotting. Team player.';
      case 'kitman': pay(-1000, 'Kit man\u2019s send-off', 'Lifestyle'); teamRelAll(2); u.rep += 1; return 'He cried when you handed him the watch. So did half the squad.';
      case 'card': return 'Signed. "Thanks for all the socks."';
      case 'gaming': if (chance(0.3 + (u.pers.confidence - 10) / 60)) { u.conf += 2; teamRelAll(1); return 'Champion. Front seat on the bus for a month.'; } teamRelAll(1); return 'Out in the first round to the third-choice keeper.';
      case 'commentate': teamRelAll(2); u.morale += 2; return 'Your commentary was better than the games. Clips in the group chat.';
      case 'role': if (u.trust >= 60 && Player.form() >= 6.9) { u.trust += 2; memo('manager', 2, 'Asked for a bigger role at the right time'); return '"Keep playing like this and it is yours."'; } u.trust -= 2; memo('manager', -2, 'Asked for more without earning it'); return '"Earn it first."';
    }
    return '';
  };

  // ---------------- Money ----------------
  function initFinance(stage) {
    const start = { youth: 1500, amateur: 2500, semipro: 6000, lower: 18000, established: 350000, elite: 6500000 }[stage];
    S.fin = { bal: 0, tx: [], invest: {}, biz: [], debtDays: 0, earned: 0, spent: 0 };
    pay(start, 'Savings when you started this chapter', 'Savings');
    S.user && (S.user.owned = stage === 'elite' ? ['p3', 'car3', 'w2'] : stage === 'established' ? ['p1', 'car2'] : []);
    if (stage === 'elite') S.user.staff = ['trainer', 'security'];
  }
  function pay(amt, desc, cat) {
    S.fin.bal += amt;
    S.fin.tx.unshift({ day: S.day, desc, amt: Math.round(amt), cat, bal: Math.round(S.fin.bal) });
    if (S.fin.tx.length > 300) S.fin.tx.length = 300;
    if (amt > 0) { S.fin.earned += amt; if (S.user) S.user.career.earnings += amt; } else S.fin.spent -= amt;
  }
  const canAfford = c => S.fin.bal - c >= -5000;
  const taxRate = () => { const c = S.clubs[S.user.club]; return c ? Data.LEAGUES[c.country].tax : T.taxRate; };

  /** Fridays: wages (taxed) and the day job. */
  function weeklyPay() {
    const u = S.user;
    if (u.contract && u.club) {
      const g = u.contract.wage; const tax = g * taxRate();
      pay(g, `Weekly wage (${S.clubs[u.club].short})`, 'Wages'); if (tax > 0) pay(-tax, 'Income tax on wages', 'Tax');
    }
    if (u.job > 0) pay(u.job * (1 - 0.2), 'Part-time job (after tax)', 'Job');
    if (u.youth && u.flags.scholar && u.club === u.flags.scholar.club) pay(u.flags.scholar.wage, 'Academy scholarship', 'Wages');
  }
  /** Bonuses from a match per the contract. */
  function matchBonus(U) {
    const u = S.user, c = u.contract; if (!c || !U || U.mins <= 0) return;
    const b = (c.app || 0) + (c.goal || 0) * U.goals + (c.assist || 0) * U.assists;
    if (b > 0) { pay(b, `Match bonuses (${U.goals} G, ${U.assists} A)`, 'Bonuses'); pay(-b * taxRate(), 'Tax on bonuses', 'Tax'); }
  }
  /** The 1st of the month: bills, staff, upkeep, rent, investments, businesses, sponsors. */
  function monthly() {
    const u = S.user;
    const level = 1 + Math.min(4, u.fame / 20);
    // lifestyle grows with fame but is capped by what the player actually earns
    const income = ((u.contract && u.club ? u.contract.wage * (1 - taxRate()) : 0) + u.job * 0.8) * 4.33;
    const living = Math.round(Math.max(250, Math.min(900 + u.fame * 90, income * 0.3 + 250)) * (u.youth ? 0.4 : 1));
    pay(-living, 'Living costs (food, travel, bills)', 'Living');
    const home = u.owned.map(id => Data.SHOP.find(s => s.id === id)).find(s => s && s.home);
    if (!home) { const rent = u.youth ? 0 : Math.round(Math.min(600 + u.fame * 60 + (u.contract ? u.contract.wage * 0.15 : 0), income * 0.25 + 200)); if (rent) pay(-rent, 'Rent', 'Housing'); }
    u.owned.forEach(id => { const s = Data.SHOP.find(x => x.id === id); if (s && s.upkeep) pay(-s.upkeep, 'Upkeep: ' + s.name, s.cat); });
    u.staff.forEach(id => { const s = Data.STAFF.find(x => x.id === id); pay(-s.wage, 'Staff: ' + s.name, 'Staff'); });
    // image rights from the club's commercial use of the player
    if (u.contract && u.fame > 10 && u.contract.image) { const ir = Math.round(u.contract.wage * 4.33 * 0.12 * (u.fame / 50) * (u.contract.image / 100)); if (ir > 0) { pay(ir, 'Image-rights payment', 'Image rights'); pay(-ir * taxRate(), 'Tax on image rights', 'Tax'); } }
    // investments
    Object.keys(S.fin.invest).forEach(k => {
      const inv = Data.INVESTMENTS.find(i => i.id === k), amt = S.fin.invest[k];
      const ret = Core.gauss(inv.mean, inv.vol * T.investVolatility);
      S.fin.invest[k] = Math.max(0, Math.round(amt * (1 + ret)));
      if (ret < -0.25) Inbox.add({ from: 'Northvault Bank', subj: `${inv.name} fell ${Math.round(-ret * 100)}%`, body: `Your holding is now worth ${money(S.fin.invest[k])}.` });
    });
    // businesses
    S.fin.biz.forEach(b => {
      const def = Data.BUSINESSES.find(x => x.id === b.id);
      const fameF = Math.max(0.2, u.fame / 50) * (b.id === 'fashion' || b.id === 'esports' ? 1.5 : 1);
      const inc = Math.round(def.cost * (0.006 + Core.gauss(0.008, 0.02)) * fameF * b.health);
      b.health = clamp(b.health + Core.gauss(0, 0.06), 0.1, 1.6);
      b.last = inc; b.val = Math.round(Math.max(def.cost * 0.1, b.val * (1 + inc / def.cost * 0.5)));
      pay(inc, (inc >= 0 ? 'Profit: ' : 'Loss: ') + b.name, 'Business');
      if (b.health < 0.25 && !b.warned) { b.warned = 1; Inbox.add({ from: b.name + ' (manager)', subj: 'The business is struggling', body: `${b.name} is losing money. Sell it, or ride it out?` }); }
    });
    // sponsors pay monthly
    S.spons.deals.forEach(d => { const m = Math.round(d.fee / 12); pay(m, `Sponsorship: ${d.brand}`, 'Sponsors'); pay(-m * taxRate(), `Tax on ${d.brand} income`, 'Tax'); const ag = Transfers.agent(); if (ag) pay(-m * T.agentCut, `Agent cut (${d.brand})`, 'Agent'); });
    // overdraft and debt
    if (S.fin.bal < 0) {
      pay(S.fin.bal * 0.015, 'Overdraft interest', 'Bank');
      S.fin.debtDays += 30;
      if (S.fin.debtDays >= 60) forcedSale();
    } else S.fin.debtDays = 0;
    // happiness from home and lifestyle
    const happy = u.owned.reduce((s, id) => s + ((Data.SHOP.find(x => x.id === id) || {}).happy || 0), 0);
    u.morale = clamp(u.morale + (happy > 10 ? 2 : happy > 4 ? 1 : 0), 0, 100);
  }
  function forcedSale() {
    const u = S.user;
    const items = u.owned.map(id => Data.SHOP.find(x => x.id === id)).filter(Boolean).sort((a, b) => b.price - a.price);
    if (items.length) {
      const it = items[0]; u.owned = u.owned.filter(x => x !== it.id);
      pay(Math.round(it.price * 0.55), 'Forced sale: ' + it.name, 'Bank');
      Media.news({ type: 'gossip', cred: 'reliable', outlet: 'touch', head: `Footballer ${u.ln} forced to sell ${it.name.toLowerCase()} amid money troubles`, body: 'Debts have caught up with him, sources claim.', tags: ['user', 'gossip'] });
      u.rep -= 3; u.morale -= 8;
    } else {
      // nothing left to sell: the bank calls in investments, then a business, then the staff go
      const inv = Object.keys(S.fin.invest || {});
      if (inv.length) inv.forEach(id => invest(id, -S.fin.invest[id]));
      else if (S.fin.biz.length) sellBiz(S.fin.biz[0].id);
      else if (u.staff.length) { const s = Data.STAFF.find(x => x.id === u.staff[u.staff.length - 1]); u.staff.pop(); if (s) Inbox.add({ from: 'Your bank', subj: 'Staff let go', body: `With your account overdrawn you could no longer pay ${s.name.toLowerCase()}.`, important: false }); }
      Media.news({ type: 'gossip', cred: 'rumour', outlet: 'touch', head: `${u.ln} in financial difficulty`, body: 'Reports suggest the player is struggling to pay his bills.', tags: ['user'] });
    }
    S.fin.debtDays = 0;
  }
  function buy(itemId) {
    const it = Data.SHOP.find(x => x.id === itemId), u = S.user;
    if (!it) return '';
    if (u.owned.includes(itemId)) return 'You already own it.';
    if (!canAfford(it.price)) return 'You cannot afford this.';
    pay(-it.price, 'Bought: ' + it.name, it.cat);
    u.owned.push(itemId); u.fame += it.fame * 0.3; u.morale = clamp(u.morale + it.happy, 0, 100);
    if (it.price >= 40000) Media.paparazzi({ kind: 'purchase', item: it.name.toLowerCase() });
    if (it.price > S.fin.bal * 2 && S.lastResult && S.lastResult.lost) Social.reactTo('lifestyleBad', 'purchase');
    if (it.home) Story.homeMove && Story.homeMove(it);
    return `You bought the ${it.name}.`;
  }
  function sell(itemId) {
    const it = Data.SHOP.find(x => x.id === itemId), u = S.user;
    if (!u.owned.includes(itemId)) return '';
    const k = it.cat === 'Property' ? r(0.9, 1.25) : it.cat === 'Watches' ? r(0.8, 1.05) : it.cat === 'Cars' ? r(0.45, 0.7) : 0.3;
    u.owned = u.owned.filter(x => x !== itemId);
    pay(Math.round(it.price * k), 'Sold: ' + it.name, it.cat);
    return `Sold for ${money(it.price * k)}.`;
  }
  function hire(id) { const u = S.user; if (u.staff.includes(id)) { u.staff = u.staff.filter(x => x !== id); return 'Let go.'; } const s = Data.STAFF.find(x => x.id === id); if (S.fin.bal < s.wage * 3) return 'You need three months of wages in the bank.'; u.staff.push(id); return `Hired: ${s.name}.`; }
  function invest(id, amt) { if (amt > 0 && !canAfford(amt + 5000)) return 'Not enough cash.'; if (amt < 0 && (S.fin.invest[id] || 0) < -amt) amt = -(S.fin.invest[id] || 0); S.fin.invest[id] = (S.fin.invest[id] || 0) + amt; pay(-amt, (amt > 0 ? 'Invested in ' : 'Withdrew from ') + Data.INVESTMENTS.find(i => i.id === id).name, 'Investments'); if (!S.fin.invest[id]) delete S.fin.invest[id]; return 'Done.'; }
  function startBiz(id) {
    const d = Data.BUSINESSES.find(x => x.id === id), u = S.user;
    if (S.fin.biz.some(b => b.id === id)) return 'You already own one.';
    if (!canAfford(d.cost)) return 'Not enough money.';
    pay(-d.cost, 'Started business: ' + d.name, 'Business');
    const name = id === 'fashion' ? u.ln.toUpperCase() + ' Label' : id === 'restaurant' ? u.ln + '\u2019s Kitchen' : id === 'academy' ? u.ln + ' Football Academy' : id === 'gym' ? u.ln + ' Fitness' : 'Team ' + u.ln;
    S.fin.biz.push({ id, name, val: d.cost, health: 1, last: 0, since: S.day });
    Media.news({ type: 'social', cred: 'confirmed', outlet: 'ledger', head: `${u.ln} launches ${name}`, body: `A new business venture for the ${S.clubs[u.club] ? S.clubs[u.club].short : ''} player.`, tags: ['user'] });
    if (id === 'academy') u.rep += 4;
    return 'Business launched.';
  }
  function sellBiz(id) { const b = S.fin.biz.find(x => x.id === id); if (!b) return ''; S.fin.biz = S.fin.biz.filter(x => x !== b); pay(Math.round(b.val * r(0.6, 1.1)), 'Sold business: ' + b.name, 'Business'); return 'Sold.'; }

  // ---------------- Sponsorships ----------------
  function marketability() {
    const u = S.user;
    const big = { ENG: 1.2, ESP: 1.1, BRA: 1.25, ARG: 1.1, USA: 1.2, FRA: 1.1, GER: 1.05, ITA: 1.05, JPN: 1.15, KOR: 1.1, KSA: 1.05 }[u.nat] || 1;
    const fol = Math.log10(Math.max(10, Social.totalFollowers()));
    return clamp((u.fame * 0.7 + (Player.form() - 6.5) * 6 + u.rep * 0.15 + fol * 3 + u.pers.media * 0.4 - Media.openHeat() * 0.05) * big, 0, 110);
  }
  function brandFit(b) {
    const u = S.user;
    return { performance: Player.form() >= 7 ? 1.2 : 0.8, fame: u.fame >= 40 ? 1.2 : 0.8, youth: Player.age() <= 23 ? 1.25 : 0.7, clean: u.rep >= 20 && Media.openHeat() < 20 ? 1.2 : 0.6, social: Social.totalFollowers() > 1e5 ? 1.25 : 0.8, style: u.owned.length >= 3 ? 1.15 : 0.9, flair: u.attrs.dribbling >= 75 ? 1.2 : 0.85 }[b.care] || 1;
  }
  function monthlySponsors() {
    const u = S.user, m = marketability();
    // deadlines and obligations
    S.spons.deals.forEach(d => {
      if (d.postsDone < d.posts) { d.sat -= 15; Inbox.add({ from: d.brand, subj: 'Missed obligations', body: `You owed us ${d.posts} sponsored post(s) this month and delivered ${d.postsDone}. This is noted.` }); }
      d.postsDone = 0;
      if (d.sat <= 10) terminate(d, 'missed obligations');
    });
    S.spons.deals = S.spons.deals.filter(d => !d.ended && d.until > S.day);
    if (m < 8 || !chance(0.35 + m / 200 + (u.staff.includes('pa') ? 0.1 : 0))) return;
    const taken = new Set(S.spons.deals.map(d => d.cat));
    const opts = Data.BRANDS.filter(b => !taken.has(b.cat) && !S.spons.offers.some(o => o.brand === b.name));
    if (!opts.length) return;
    const b = Core.wpick(opts, x => brandFit(x));
    const fee = Math.round(T.sponsorFeeBase * Math.pow(T.sponsorFeeCurve, m) * b.base * brandFit(b) * r(0.85, 1.15) / 100) * 100;
    const offer = { id: Core.uid('o'), brand: b.name, cat: b.cat, care: b.care, fee, years: ri(1, 3), posts: fee > 2e5 ? 2 : 1, events: fee > 1e6 ? 1 : 0, expires: S.day + 10, ambassador: fee > 3e6 };
    S.spons.offers.push(offer);
    Inbox.add({ from: b.name, subj: `Sponsorship offer from ${b.name}`, body: `${b.name} (${b.cat}) offers ${money(fee)} a year for ${offer.years} year(s). ${offer.posts} sponsored post(s) a month${offer.events ? ' and one promotional event a quarter' : ''}. ${offer.ambassador ? 'You would be a global brand ambassador.' : ''} Morality clause included.`,
      choices: [{ label: 'Accept', act: 'sponsor', args: { id: offer.id, r: 'accept' } }, { label: 'Negotiate for 25% more', act: 'sponsor', args: { id: offer.id, r: 'neg' } }, { label: 'Decline', act: 'sponsor', args: { id: offer.id, r: 'no' } }], expires: offer.expires, def: 2 });
  }
  Acts.sponsor = a => {
    const o = S.spons.offers.find(x => x.id === a.id); if (!o) return 'The offer is gone.';
    S.spons.offers = S.spons.offers.filter(x => x !== o);
    if (a.r === 'no') return 'Declined.';
    if (a.r === 'neg') { const ag = Transfers.agent(); const p = 0.55 + (ag && ag.style === 'Media-savvy' ? 0.15 : 0) + (ag && ag.style === 'Aggressive' ? 0.05 : 0); if (!chance(p)) { Media.news({ type: 'business', cred: 'reliable', outlet: 'ledger', head: `${o.brand} walk away from ${S.user.ln} talks`, body: 'The two sides could not agree terms.', tags: ['user'] }); return `${o.brand} walked away.`; } o.fee = Math.round(o.fee * 1.25); }
    S.spons.deals.push({ brand: o.brand, cat: o.cat, care: o.care, fee: o.fee, until: S.day + o.years * 365, posts: o.posts, postsDone: 0, events: o.events, sat: 60, ambassador: o.ambassador, start: S.day });
    S.user.fame += o.ambassador ? 3 : 0.5;
    Media.news({ type: 'business', cred: 'confirmed', outlet: 'ledger', head: `${S.user.ln} signs ${o.ambassador ? 'global ambassador ' : ''}deal with ${o.brand}`, body: `The ${o.cat.toLowerCase()} brand has signed ${S.user.fn} ${S.user.ln}${o.fee >= 1e6 ? ' in a deal worth a reported ' + money(o.fee) + ' a year' : ''}.`, tags: ['user', 'business'] });
    if (o.ambassador) Story.schedule({ kind: 'adShoot', day: S.day + ri(15, 40), brand: o.brand });
    return `Signed with ${o.brand}.`;
  };
  function sponsorPosted(brand) { const d = S.spons.deals.find(x => x.brand === brand); if (d) { d.postsDone++; d.sat = Math.min(100, d.sat + 4); } }
  function sponsorReact(delta, why) {
    S.spons.deals.forEach(d => {
      const k = d.care === 'clean' ? 2 : d.care === 'performance' ? 0.6 : 1;
      d.sat = clamp(d.sat + delta * 8 * k, 0, 100);
      if (delta < 0 && d.sat < 35 && !d.warned) { d.warned = 1; Inbox.add({ from: d.brand, subj: 'We are concerned', body: `The recent ${why} is not what we signed up for. Our morality clause is real.` }); Media.news({ type: 'business', cred: 'reliable', outlet: 'ledger', head: `${d.brand} \u201cmonitoring situation\u201d around ${S.user.ln}`, body: `Sponsor concerns grow after ${why}.`, tags: ['user', 'business'] }); }
      if (d.sat <= 8) terminate(d, why);
    });
  }
  function terminate(d, why) { if (d.ended) return; d.ended = 1; S.spons.history.push({ brand: d.brand, end: S.day, why }); Media.news({ type: 'business', cred: 'confirmed', outlet: 'wire', head: `${d.brand} drop ${S.user.ln}`, body: `The ${d.cat.toLowerCase()} brand has ended its partnership, citing ${why}.`, tags: ['user', 'business'] }); S.user.rep -= 3; S.user.fame -= 1; }
  function sponsorDeals() { return S.spons.deals.filter(d => !d.ended); }
  function attendPromo(brand) {
    const d = S.spons.deals.find(x => x.brand === brand && !x.ended); if (!d) return '';
    if (!useEvening('Promotional event: ' + brand)) return 'This evening is already taken.';
    d.sat = Math.min(100, d.sat + 15); S.user.fame += 0.6;
    Media.paparazzi({ kind: 'event', venue: brand + ' launch party' });
    return 'You smiled for the cameras. The brand is delighted.';
  }
  function signatureBoots() {
    const u = S.user, d = S.spons.deals.find(x => (x.cat === 'Boots' || x.cat === 'Sportswear') && !x.ended);
    if (!d || u.fame < 55 || u.flags.sigBoots) return 'You need a boot or sportswear deal and huge fame.';
    u.flags.sigBoots = S.day; const bonus = Math.round(d.fee * 0.6);
    pay(bonus, `Signature boot launch bonus (${d.brand})`, 'Sponsors');
    u.look.boots = 'signature'; u.fame += 3;
    Media.news({ type: 'business', cred: 'confirmed', outlet: 'wire', head: `${d.brand} launch the ${u.ln.toUpperCase()} ${u.shirt} signature boot`, body: `A personal boot line for ${u.fn} ${u.ln}.`, tags: ['user', 'business'] });
    return 'Your signature boot is out.';
  }

  // ---------------- Evenings and lifestyle ----------------
  function useEvening(what) { if (S.life.evening === S.day) return false; S.life.evening = S.day; S.life.eveningWhat = what; return true; }
  function eveningFree() { return S.life.evening !== S.day; }
  const EVENING = { restaurant: 'Dinner out', nightlife: 'Night out', event: 'Celebrity event', shopping: 'Shopping', charity: 'Charity visit', family: 'Family dinner', rest: 'Night in', film: 'Studying match film', recovery: 'Ice bath and yoga', golf: 'Golf with teammates', stream: 'Streaming video games', clinic: 'Kids\u2019 coaching clinic', podcast: 'Podcast recording', mentor: 'Mentoring a youngster', language: 'Language lesson', chef: 'Private chef night',
    veteran: 'Dinner with a senior pro', drills: 'Extra drills', psych: 'Sports psychologist', boxing: 'Boxing class', dance: 'Dance class', chess: 'Chess night', scout: 'Scouting the next opponent', date: 'Date night', callhome: 'Video call home', signing: 'Fan signing session', karaoke: 'Karaoke with team-mates', cook: 'Cooking at home', hospital: 'Hospital visit', studio: 'Recording studio', cinema: 'Cinema night', fishing: 'Fishing trip' };
  /** Which evening actions you can pick right now (some depend on your age or your life). */
  function eveningOk(kind) {
    const age = Player.age();
    if (kind === 'mentor') return age >= T.adviceAge;
    if (kind === 'veteran') return age < T.adviceAge;
    if (kind === 'date') return !!S.partner;
    if (kind === 'nightlife') return age >= 18;
    return true;
  }
  /** An evening (or, from the town, any-time) activity. town: called from a place in the town, where the clock is the limit, not one plan per evening. */
  function activity(kind, opt, town) {
    const u = S.user;
    const costs = { restaurant: 450, nightlife: 1800, event: 600, shopping: 6000, charity: 10000, family: 120, rest: 0, recovery: 300, golf: 400, chef: 900, language: 150, veteran: 250, psych: 500, boxing: 120, dance: 100, date: 700, karaoke: 300, cook: 40, studio: 2500, cinema: 60, fishing: 200 };
    if (kind === 'holiday') return holiday(opt);
    if (!eveningOk(kind)) return kind === 'mentor' ? `Team-mates only come to you for advice once you are ${T.adviceAge}.` : kind === 'veteran' ? 'You are the senior pro now.' : 'You need a partner for a date night.';
    if (kind === 'nightlife' && Player.age() < 18) return 'You are too young for a night out. Cinema or dinner instead?';
    if (!town && !eveningFree()) return 'You have already made plans for this evening.';
    const cost = Math.round((costs[kind] || 0) * (1 + u.fame / 60));
    if (cost && !canAfford(cost)) return 'You cannot afford that tonight.';
    if (!town || eveningFree()) useEvening(EVENING[kind] || kind);
    if (cost) pay(-cost, { restaurant: 'Dinner out', nightlife: 'Night out', event: 'Event tickets & outfit', shopping: 'Shopping trip', charity: 'Charity donation', family: 'Family dinner', recovery: 'Ice bath and yoga session', golf: 'Golf with teammates', chef: 'Private chef night', language: 'Language lesson' }[kind], kind === 'charity' ? 'Charity' : 'Lifestyle');
    // doing the same self-improvement every night gives less each time
    const L = S.life.last || (S.life.last = {}); const fresh = L[kind] != null && S.day - L[kind] < 6 ? 0.4 : 1; L[kind] = S.day;
    const grow = (keys, v) => keys.forEach(k => { if (u.attrs[k] != null) u.attrs[k] = Math.min(99, u.attrs[k] + v * fresh); });
    switch (kind) {
      case 'restaurant': { u.morale += 2; const v = pick(Data.VENUES.restaurant); if (S.partner) charMem(char(S.partner), 'Dinner at ' + v, 4); Media.paparazzi({ kind: 'restaurant', venue: v, lowKey: opt === 'quiet' }); return `Dinner at ${v}.`; }
      case 'nightlife': { u.morale += 5; u.fatigue = clamp(u.fatigue + 12, 0, 100); const v = pick(Data.VENUES.nightlife); Media.paparazzi({ kind: chance(0.08 * u.pers.temperament / 10) ? 'argument' : 'nightlife', venue: v }); if (chance(0.1) && u.fame > 25) { const c = pick(Data.CELEBS); Media.paparazzi({ kind: 'celeb', celeb: c, venue: v }); } return `A big night at ${v}.`; }
      case 'event': { u.fame += 0.5; const v = pick(Data.VENUES.event); const met = chance(0.3) ? pick(Data.CELEBS) : null; Media.paparazzi(met ? { kind: 'celeb', celeb: met, venue: v } : { kind: 'event', venue: v }); if (met && chance(0.25) && !S.partner) Story.romance(met); return `You attended ${v}${met ? ' and met ' + met.name : ''}.`; }
      case 'shopping': { u.morale += 2; Media.paparazzi({ kind: 'shopping' }); return 'New clothes, new you.'; }
      case 'charity': { u.rep += 5; u.fame += 0.5; const ch = pick(Data.CHARITIES); Media.paparazzi({ kind: 'charity', venue: ch }); Media.news({ type: 'social', cred: 'confirmed', outlet: 'ledger', head: `${u.ln} donates to ${ch.toLowerCase()}`, body: `A generous gesture from the ${S.clubs[u.club] ? S.clubs[u.club].short : ''} player.`, tags: ['user'] }); sponsorReact(0.5, 'charity work'); return 'You made a difference tonight.'; }
      case 'family': { S.chars.filter(c => ['Mother','Father','Brother','Sister'].includes(c.role)).forEach(c => { charMem(c, 'Family dinner', 4); if (c.goal && c.goal.kind === 'visits' && !c.goal.done) { c.goal.have++; if (c.goal.have >= c.goal.need) goalDone(c); } }); u.morale += 4; return 'A warm evening with family.'; }
      case 'rest': { u.fatigue = clamp(u.fatigue - 8, 0, 100); return 'A quiet night in. You feel fresher.'; }
      case 'film': { u.tact = clamp(u.tact + 3 * fresh, 0, 100); grow(['decisions', 'positioning', 'anticipation'], 0.12); u.sharp = clamp(u.sharp + 1, 0, 100); return fresh < 1 ? 'More clips. Diminishing returns, but it sinks in.' : 'Two hours of match film. You see the patterns now. Tactical understanding up.'; }
      case 'recovery': { u.fatigue = clamp(u.fatigue - 14 * (fresh < 1 ? 0.7 : 1), 0, 100); u.morale += 1; return 'Ice bath, stretching, yoga. Your legs thank you.'; }
      case 'golf': { teamRelAll(2); u.morale += 3; u.fatigue = clamp(u.fatigue + 3, 0, 100); const t = teammates(); if (t.length) { const m = pick(t); relChange(m.id, 4, 'Golf day together'); return `Eighteen holes with ${m.name} and the lads. ${chance(0.5) ? 'You lost. Badly.' : 'You won the money.'}`; } return 'A quiet round on your own.'; }
      case 'stream': { u.fame += 0.3 * fresh; u.morale += 3; Object.keys(S.social.followers).forEach(k => { S.social.followers[k] = Math.round(S.social.followers[k] * (1 + 0.006 * fresh)); }); if (chance(0.07 * (21 - u.pers.temperament) / 10 + (u.pers.temperament > 14 ? 0.05 : 0))) { Media.controversy({ kind: 'social', title: 'Rage clip goes viral', cause: `${u.ln} lost his temper live on stream`, sev: 1, truth: true }); return 'You lost a ranked game and your temper. Live. Clipped.'; } return 'You streamed video games for three hours. Chat loved it.'; }
      case 'clinic': { u.rep += 3; u.fans = clamp(u.fans + 2, 0, 100); u.morale += 3; u.fatigue = clamp(u.fatigue + 4, 0, 100); Media.news({ type: 'social', cred: 'confirmed', outlet: 'clubtv', head: Fresh.line('clinic', [`${u.ln} surprises local kids with a free coaching session`, `${u.ln} runs a football clinic at his old school`, `Kids get a lesson from ${u.ln}`, `${u.ln} spends his evening with a grassroots club`]), tags: ['user'] }); return 'Forty kids, one ball each, one very tired footballer.'; }
      case 'podcast': { const risk = 0.3 * (21 - u.pers.media) / 20; if (chance(risk)) { Media.controversy({ kind: 'misquote', title: 'Podcast comments', cause: `${u.ln} made unguarded remarks on a podcast`, sev: 1, truth: true }); u.fame += 0.6; return 'It went viral. Not for the right reasons.'; } u.fame += 0.8 * fresh; u.rep += 1; Media.news({ type: 'social', cred: 'confirmed', outlet: 'dugout', head: Fresh.line('podcast', [`${u.ln} opens up on podcast: "I’m not finished yet"`, `${u.ln} reveals his pre-match routine on a podcast`, `${u.ln} names his idols in a candid podcast`, `${u.ln} talks pressure, family and goals on a podcast`]), tags: ['user'] }); return 'Two hours of good stories. Clips everywhere tomorrow.'; }
      case 'mentor': { const t = juniorsOf(teammates(), Player.age()).sort((a, b) => b.pa - a.pa)[0]; if (!t) { grow(['leadership'], 0.1); return 'There is nobody young to mentor right now. You plan sessions for the future.'; } relChange(t.id, 6, 'You mentored him'); const p = S.players[t.id]; if (p) p.ca = Math.min(p.pa, p.ca + 0.3 * fresh); grow(['leadership'], 0.2); return `You spent the evening with ${t.name} (${t.age}). He is a little better, and you are a little more of a leader.`; }
      case 'language': { u.flags.lang = (u.flags.lang || 0) + 1; const abroad = S.clubs[u.club] && S.clubs[u.club].country !== u.nat; if (abroad) { teamRelAll(1); u.trust = clamp(u.trust + 0.5, 0, 100); u.morale += 2; } return u.flags.lang === 6 ? 'You can hold a real conversation now. Moving abroad will be much easier.' : abroad ? 'Your teammates laugh at your accent, but they appreciate the effort.' : `Lesson ${u.flags.lang}. ${u.flags.lang < 6 ? 'At 6 lessons, moving abroad becomes much easier.' : 'You keep it fresh.'}`; }
      case 'veteran': { const t = eldersOf(teammates(), Player.age()).sort((a, b) => b.age - a.age)[0]; if (!t) { grow(['decisions'], 0.08); return 'There is no senior pro in the squad right now, so you read a legend\u2019s autobiography instead.'; } relChange(t.id, 6, 'Dinner where he gave you advice'); grow(['composure', 'decisions', 'positioning'], 0.15); u.tact = clamp(u.tact + 1, 0, 100); return `Dinner with ${t.name} (${t.age}). ${Fresh.line('ev-vet', ['He told you which habits ended careers he had seen.', 'He drew the shape of the team on a napkin and showed you where the space is.', 'He told you to save half of every pay cheque. Then he paid.', 'He told you about the season he nearly quit, and why he did not.'])}`; }
      case 'drills': { if (u.pos === 'GK') grow(['gkReflexes', 'gkHandling', 'gkDiving'], 0.12); else grow(['finishing', 'longShots', 'volleys'], 0.12); u.fatigue = clamp(u.fatigue + 6, 0, 100); u.sharp = clamp(u.sharp + 2, 0, 100); return u.pos === 'GK' ? 'Two hundred shots faced under the floodlights. Hands like glue.' : 'Two hundred shots under the floodlights. Your technique feels grooved.'; }
      case 'psych': { u.conf = clamp(u.conf + 6 * fresh, 0, 100); grow(['composure', 'concentration'], 0.12); return fresh < 1 ? 'Another session. Useful, but you covered most of it last time.' : 'Breathing, visualisation, a plan for when the crowd turns. Confidence up.'; }
      case 'boxing': { grow(['strength', 'aggression'], 0.12); u.fatigue = clamp(u.fatigue + 6, 0, 100); return 'Pads, ropes and a coach who did not care who you were. Stronger.'; }
      case 'dance': { grow(['agility', 'balance'], 0.12); u.morale += 1; if (chance(0.15) && u.fame >= 25) { u.fame += 0.3; return 'Somebody filmed it. Your footwork is going viral for the wrong kind of footwork.'; } return 'Hips, rhythm and balance. Your coach would approve.'; }
      case 'chess': { grow(['decisions', 'concentration', 'vision'], 0.08); return Fresh.line('ev-chess', ['You lost three games in a row, then won the fourth. Thinking two moves ahead.', 'A club chess night. You beat the physio and nobody else.', 'Online chess until midnight. Your rating went up; so did your patience.']); }
      case 'scout': { const f = Comp.userFixtures(S.day + 1, 1)[0]; if (!f) { grow(['anticipation'], 0.06); return 'No game coming up, so you watched old clips instead.'; } const opp = Comp.sideName(f.h === u.club ? f.a : f.h); u.tact = clamp(u.tact + 2 * fresh, 0, 100); grow(['anticipation', 'positioning'], 0.1); return `You watched ${opp} from the stands. You know which full-back is slow to turn.`; }
      case 'date': { const p = char(S.partner); charMem(p, Fresh.line('ev-date', ['Date night at a rooftop restaurant', 'A cooking class together', 'A late film and street food', 'A walk by the river after dinner']), 6); u.morale += 4; Media.paparazzi({ kind: 'restaurant', venue: pick(Data.VENUES.restaurant), lowKey: true }); return `A night with ${p.name}. Your phone stayed in your pocket.`; }
      case 'callhome': { const fam = S.chars.filter(c => ['Mother', 'Father', 'Brother', 'Sister', 'Childhood friend'].includes(c.role)); fam.forEach(c => charMem(c, 'Long video call', 2)); const abroad = S.clubs[u.club] && S.clubs[u.club].country !== u.nat; u.morale += abroad ? 4 : 2; return abroad ? 'An hour on the phone with home. It helped more than you expected.' : 'Everyone talked at once. Your dad asked about your defending again.'; }
      case 'signing': { u.fans = clamp(u.fans + 2 * fresh, 0, 100); u.fame += 0.2; u.fatigue = clamp(u.fatigue + 2, 0, 100); pay(Math.round(3000 * (1 + u.fame / 40)), 'Club shop signing session', 'Income'); return 'Three hundred shirts signed. Your hand hurts.'; }
      case 'karaoke': { teamRelAll(2); u.morale += 4; if (chance(0.2) && u.fame >= 15) { u.fame += 0.3; Media.news({ type: 'gossip', cred: 'confirmed', outlet: 'touch', head: Fresh.line('ev-kar', [`Video: ${u.ln} murders a power ballad at team karaoke`, `${u.ln}\u2019s karaoke night goes viral`]), tags: ['user'] }); return 'Somebody posted it. You are trending for your singing.'; } return 'You and the left-back did a duet. The squad will never forget it.'; }
      case 'cook': { if (chance(0.2)) { u.morale -= 1; return 'Smoke alarm. Takeaway. Next time.'; } grow(['naturalFitness'], 0.04); u.morale += 1; return 'Salmon, rice, greens. Your nutritionist would be proud.'; }
      case 'hospital': { u.rep += 4; u.morale += 3; Media.news({ type: 'social', cred: 'confirmed', outlet: 'clubtv', head: Fresh.line('ev-hosp', [`${u.ln} spends the evening on a children\u2019s ward`, `${u.ln} surprises young patients with gifts`, `Smiles on the ward as ${u.ln} visits`]), tags: ['user'] }); return 'You went to cheer them up. They cheered you up.'; }
      case 'studio': { if (chance(0.3)) { u.fans = clamp(u.fans - 1, 0, 100); u.fame += 0.4; Media.news({ type: 'gossip', cred: 'confirmed', outlet: 'starwatch', head: `${u.ln} releases a song. Critics are not kind`, tags: ['user'] }); return 'You released a track. Critics hated it. It got a million plays anyway.'; } u.fame += 0.8; u.morale += 3; return 'You recorded a verse on a friend\u2019s track. It is actually good.'; }
      case 'cinema': { u.morale += 3; u.fatigue = clamp(u.fatigue - 2, 0, 100); return 'A film, popcorn and two hours of not being a footballer.'; }
      case 'fishing': { u.morale += 3; u.fatigue = clamp(u.fatigue - 6, 0, 100); grow(['composure'], 0.05); return Fresh.line('ev-fish', ['Six hours, one fish, total calm.', 'You caught nothing and loved every minute.', 'A lake, a flask of tea and no phone signal.']); }
      case 'chef': { grow(['stamina', 'naturalFitness'], 0.08); u.fatigue = clamp(u.fatigue - 4, 0, 100); u.morale += 1; return 'A nutritionist-approved feast. Your body will thank you in the 85th minute.'; }
    }
    return '';
  }
  function holiday(dest) {
    const u = S.user;
    const next = Comp.userFixtures(S.day, 1)[0];
    const free = next ? next.day - S.day - 1 : 30;
    const days = Math.min(7, free);
    if (days < 3) return 'No time for a holiday: you have a match in ' + (free + 1) + ' days.';
    if (u.inj) return 'Your physio would not allow it.';
    const cost = Math.round((dest === 'home with family' ? 1500 : 12000) * (1 + u.fame / 40));
    if (!canAfford(cost)) return 'You cannot afford that trip.';
    pay(-cost, 'Holiday: ' + dest, 'Travel');
    u.morale = clamp(u.morale + 10, 0, 100); u.fatigue = 0;
    if (dest === 'home with family') S.chars.forEach(c => { if (['Mother','Father','Brother','Sister','Childhood friend'].includes(c.role)) charMem(c, 'You came home for a holiday', 6); });
    if (S.partner) charMem(char(S.partner), 'Holiday together in ' + dest, 8);
    Media.paparazzi({ kind: 'holiday', venue: dest });
    // a holiday mid-season the manager does not love unless it is the break
    const m = dateOf(S.day).m;
    if (m !== 6 && m !== 7) { u.trust -= 1; u.sharp -= 10; }
    Time.skip(days, 'Holiday in ' + dest);
    return `You spent ${days} days in ${dest}.`;
  }

  // ---------------- Moves ----------------
  function onMove(oldClub, newClub, loan) {
    const u = S.user;
    if (oldClub && window.People) People.onMove(oldClub.id);
    if (oldClub) teammatesOf(oldClub).forEach(id => { if (S.rels[id]) S.rels[id].mem.unshift({ day: S.day, text: 'You left the club', d: 0 }); });
    S.mgrMem.unshift({ day: S.day, text: 'Joined ' + newClub.name, d: 0, mgr: newClub.mgr.name });
    if (oldClub && oldClub.city !== newClub.city) {
      const home = u.owned.map(id => Data.SHOP.find(s => s.id === id)).find(s => s && s.home);
      Inbox.add({ from: 'Relocation', subj: `Moving to ${newClub.city}`, body: `You need a place in ${newClub.city}. ${home ? 'You still own your ' + home.name.toLowerCase() + ' back in ' + oldClub.city + '.' : ''}`, choices: [{ label: 'Rent a place near the training ground', act: 'relocate', args: { r: 'rent' } }, ...(home ? [{ label: 'Sell the old place and buy here', act: 'relocate', args: { r: 'sell', id: home.id } }] : []), { label: 'Stay in a hotel for now', act: 'relocate', args: { r: 'hotel' } }], expires: S.day + 5, def: 0 });
      const fam = S.chars.filter(c => c.role === 'Mother');
      if (newClub.country !== (oldClub && oldClub.country) && (u.flags.lang || 0) >= 6) { u.tact = clamp(u.tact + 10, 0, 100); u.morale = clamp(u.morale + 4, 0, 100); Inbox.add({ from: 'Life', subj: 'Your language lessons pay off', body: `You understand the coaches in ${newClub.city} from day one. Settling in will be easier.` }); }
      if (newClub.country !== (oldClub && oldClub.country)) fam.forEach(c => charMem(c, `Worried about you moving abroad to ${newClub.country === 'KSA' ? 'Saudi Arabia' : newClub.city}`, -3));
      if (S.partner) { const p = char(S.partner); Inbox.add({ from: p.name, subj: 'About the move', body: `So\u2026 ${newClub.city}. Are we doing this together?`, choices: [{ label: 'Of course. Come with me.', act: 'partnerMove', args: { yes: 1 } }, { label: 'Let\u2019s try long distance.', act: 'partnerMove', args: { yes: 0 } }], expires: S.day + 4, def: 0 }); }
    }
  }
  Acts.relocate = a => { if (a.r === 'sell') { sell(a.id); return 'Sold. Now find something new in the shop.'; } if (a.r === 'hotel') { pay(-4000, 'Hotel while relocating', 'Housing'); S.user.morale -= 3; return 'Hotel life it is.'; } return 'You found a rental.'; };
  Acts.partnerMove = a => { const p = char(S.partner); if (!p) return ''; if (a.yes) { charMem(p, 'Moved city together', 10); return 'Let\u2019s go.'; } charMem(p, 'Chose long distance', -12); if (p.rel < 25) Story.breakup(); return 'Okay\u2026'; };
  function teammatesOf(c) { return c.squad.filter(id => id !== 'U'); }

  /** Daily life tick: relationships drift, birthdays, partner. */
  function daily() {
    const t = dateOf(S.day + 1);
    S.chars.forEach(c => {
      if (c.bday[0] === t.m && c.bday[1] === t.d) Inbox.add({ from: 'Reminder', subj: `${c.name}\u2019s birthday is tomorrow`, body: `${c.name} (${c.role.toLowerCase()}) turns another year older tomorrow.`, choices: [{ label: 'Throw a party (evening, cost)', act: 'bday', args: { id: c.id, k: 'party' } }, { label: 'Send a gift', act: 'bday', args: { id: c.id, k: 'gift' } }, { label: 'Send a message', act: 'bday', args: { id: c.id, k: 'msg' } }], expires: S.day + 1, def: -1, onExpire: { act: 'bday', args: { id: c.id, k: 'forgot' } } });
      if (S.day % 14 === 0 && c.role !== 'Partner') c.rel = clamp(c.rel - 0.5, -100, 100);
    });
    const u = S.user, ut = dateOf(S.day);
    const b = dateOf(u.dob);
    if (b.m === ut.m && b.d === ut.d) { Media.news({ type: 'social', cred: 'confirmed', outlet: 'clubtv', head: `Happy ${Core.ordinal(Player.age())} birthday, ${u.fn}!`, body: 'Messages poured in from teammates and fans.', tags: ['user'] }); S.chars.forEach(c => charMem(c, 'Wished you happy birthday', 1)); Inbox.add({ from: 'Life', subj: 'It\u2019s your birthday!', body: 'How do you want to celebrate?', choices: [{ label: 'Big party with everyone', act: 'myBday', args: { k: 'party' } }, { label: 'Quiet dinner with family', act: 'myBday', args: { k: 'family' } }, { label: 'Just train as normal', act: 'myBday', args: { k: 'train' } }], expires: S.day, def: 2 }); }
  }
  Acts.bday = a => {
    const c = char(a.id); if (!c) return '';
    if (a.k === 'party') { if (!useEvening(c.name + '\u2019s birthday party')) { charMem(c, 'You were too busy for their party', -4); return 'You were busy.'; } pay(-Math.round(800 * (1 + S.user.fame / 40)), 'Birthday party for ' + c.name, 'Family'); charMem(c, 'Threw them a birthday party', 10); return 'Best birthday ever!'; }
    if (a.k === 'gift') { pay(-400, 'Birthday gift for ' + c.name, 'Family'); charMem(c, 'Sent a birthday gift', 6); return 'Thank you!!'; }
    if (a.k === 'msg') { charMem(c, 'Sent a birthday message', 2); return 'Thanks!'; }
    if (a.k === 'forgot') { charMem(c, 'You forgot their birthday', -10); return ''; }
    return '';
  };
  Acts.myBday = a => { const u = S.user; if (a.k === 'party') { if (useEvening('Birthday party')) { pay(-Math.round(3000 * (1 + u.fame / 30)), 'Birthday party', 'Lifestyle'); teamRelAll(2); u.morale += 6; Media.paparazzi({ kind: 'event', venue: 'his birthday party' }); } return 'What a night.'; } if (a.k === 'family') { S.chars.forEach(c => charMem(c, 'Spent your birthday with them', 4)); u.morale += 4; return 'Lovely.'; } u.trust += 1; return 'Back to work.'; };

  return { init, chars, char, charMem, charEvent, interact, teammates, relChange, teamRelAll, teamChem, memo, weeklyDressingRoom, weeklyMoments, postMatch, eveningOk, useEvening, pay, canAfford, weeklyPay, matchBonus, monthly, buy, sell, hire, invest, startBiz, sellBiz,
    marketability, monthlySponsors, sponsorPosted, sponsorReact, sponsorDeals, attendPromo, signatureBoots, useEvening, eveningFree, activity, onMove, daily, taxRate, relOf };
})();
