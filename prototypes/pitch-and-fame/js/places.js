// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does living the week feel like a living football world that keeps producing stories?
// Date: 2026-12-21
// Places: the day as hours, and what you can do where. Each place has opening hours and spots
// (a bed, the physio, a team-mate, the café counter...). A spot offers choices; a choice costs
// time and runs through the systems that already exist (training, manager talks, transfers, media,
// money, relationships), so walking to the gym is the same gym the Training screen knows about.
// The town (js/town.js) draws all of this and lets you walk between spots; this file holds no
// drawing and can run headless.
'use strict';

const Places = (() => {
  const { pick, chance, ri, clamp, dateOf, money } = Core;
  const H = h => h * 60;
  /** Places, their opening hours (minutes after midnight; past 1440 is after midnight) and who may go in. */
  const LOC = {
    home: { name: 'Home', open: [0, 1680] },
    training: { name: 'Training ground', open: [H(7.5), H(18)] },
    stadium: { name: 'Stadium', open: [H(10), H(17)] },
    cafe: { name: 'Café', open: [H(7), H(19)], public: 1 },
    restaurant: { name: 'Restaurant', open: [H(12), H(23.5)], public: 1 },
    gym: { name: 'Gym', open: [H(6), H(22)], public: 1 },
    cinema: { name: 'Cinema', open: [H(12), H(24)], public: 1 },
    mall: { name: 'Shopping centre', open: [H(9), H(21)], public: 1 },
    club: { name: 'Nightclub', open: [H(22), H(27)], public: 1, adult: 1 },
    park: { name: 'Park', open: [H(6), H(22)], public: 1 },
    family: { name: 'Family home', open: [H(9), H(22)] },
  };
  /** Clothes: style shapes how the public and the papers see you. */
  const CLOTHES = [
    { id: 'track', name: 'Club tracksuit', style: 'Sporty', price: 0, top: 'club', bottom: 'club2' },
    { id: 'jeans', name: 'Jeans and a hoodie', style: 'Casual', price: 0, top: '#5b6b84', bottom: '#2c3e66' },
    { id: 'street', name: 'Streetwear drop', style: 'Street', price: 900, top: '#e0592f', bottom: '#1b1b1b' },
    { id: 'smart', name: 'Smart casual', style: 'Smart', price: 1400, top: '#e8e4da', bottom: '#2a2f3a' },
    { id: 'suit', name: 'Tailored suit', style: 'Classic', price: 4500, top: '#1f2a44', bottom: '#1f2a44' },
    { id: 'designer', name: 'Designer look', style: 'Designer', price: 12000, top: '#c9a227', bottom: '#111111' },
    { id: 'retro', name: 'Retro football shirt', style: 'Street', price: 250, top: '#2fbf71', bottom: '#f2f2f2' },
    { id: 'athleisure', name: 'Running kit', style: 'Sporty', price: 300, top: '#2a6df4', bottom: '#151a24' },
  ];
  /** Things for your home. Several unlock something to do there. */
  const DECOR = [
    { id: 'paint_blue', slot: 'wall', name: 'Navy walls', price: 300, col: '#2b3d63' },
    { id: 'paint_green', slot: 'wall', name: 'Forest green walls', price: 300, col: '#2f5a43' },
    { id: 'paint_cream', slot: 'wall', name: 'Cream walls', price: 300, col: '#d9cfb8' },
    { id: 'paint_club', slot: 'wall', name: 'Walls in club colours', price: 450, col: 'club' },
    { id: 'bed_good', slot: 'bed', name: 'Orthopaedic bed', price: 2500, sleep: 4, desc: 'Sleep recovers more fatigue.' },
    { id: 'bed_lux', slot: 'bed', name: 'Smart sleep-tracking bed', price: 9000, sleep: 7, desc: 'Sleep recovers much more fatigue.' },
    { id: 'rug', slot: 'rug', name: 'Big rug', price: 400 },
    { id: 'poster_legend', slot: 'poster', name: 'Poster of your idol', price: 60 },
    { id: 'poster_film', slot: 'poster', name: 'Film poster', price: 40 },
    { id: 'poster_shirt', slot: 'poster', name: 'Framed signed shirt', price: 800 },
    { id: 'console', slot: 'extra', name: 'Games console', price: 500, desc: 'Gaming at home and with friends.' },
    { id: 'books', slot: 'extra', name: 'Bookshelf', price: 350, desc: 'Reading as a hobby.' },
    { id: 'guitar', slot: 'extra', name: 'Guitar', price: 700, desc: 'Learn the guitar.' },
    { id: 'camera', slot: 'extra', name: 'Camera', price: 1200, desc: 'Photography in the park.' },
    { id: 'homegym', slot: 'extra', name: 'Home gym', price: 6000, desc: 'Gym work without leaving home.' },
    { id: 'plants', slot: 'extra', name: 'Plants', price: 150 },
  ];
  const HOBBIES = { guitar: 'Guitar', reading: 'Reading', photography: 'Photography', cooking: 'Cooking', gaming: 'Gaming', chess: 'Chess' };

  // ---------------- the clock ----------------
  function today() {
    const u = S.user;
    if (!S.today || S.today.day !== S.day) S.today = { day: S.day, t: H(7.5), trained: false, inTown: false, ate: false, seen: {}, did: {}, late: false };
    if (!u.wardrobe) { u.wardrobe = ['track', 'jeans']; u.outfit = 'jeans'; }
    if (!u.decor) u.decor = { wall: null, bed: null, rug: null, poster: null, extra: [] };
    if (!u.hobby) u.hobby = {};
    if (!u.likes) u.likes = {};
    if (!S.staff) S.staff = {};
    People.ensure();
    return S.today;
  }
  const now = () => today().t;
  function clockText(t) { t = Math.round(t) % 1440; return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); }
  /** Spend minutes. Late at night the day is over and you go home to bed. */
  function spend(min) { const d = today(); d.t += min; return d.t; }
  const late = () => now() >= H(26);
  function isTrainingDay() { const wd = dateOf(S.day).wd; return wd >= 1 && wd <= 5 && !Time.matchToday() && !(S.user.callup && S.day >= S.user.callup.from - 2 && S.day <= S.user.callup.until); }
  function kickoff(f) { const c = S.comps[f.c]; const big = ['cont', 'intl', 'super'].includes(c.kind) || f.ko; return big || PitchEngine.hash(f.id + 'n') < 0.35 ? H(20) : H(15); }
  function matchInfo() { const f = Time.matchToday(); if (!f) return null; const ko = kickoff(f); return { f, ko, opp: Comp.sideName(f.h === S.user.club || (S.user.callup && f.h === S.user.callup.nat) ? f.a : f.h), away: !(f.h === S.user.club), intl: S.comps[f.c].kind === 'intl' }; }
  function abroad() { const c = S.clubs[S.user.club]; return !c || c.country !== S.user.nat; }

  /** Can you go in now? */
  function canEnter(loc) {
    const L = LOC[loc], t = now(), age = Player.age(), mi = matchInfo();
    if (!L) return { ok: false, why: 'Nowhere to go.' };
    if (L.adult && age < 18) return { ok: false, why: 'Over-18s only. The bouncer laughs.' };
    if (loc === 'family' && abroad()) return { ok: false, why: 'Your family live in another country. Call them, or visit on a holiday.' };
    if (loc === 'stadium' && mi) { if (mi.away || mi.intl) return { ok: false, why: `Today\u2019s game is away against ${mi.opp}. The team bus leaves from the training ground.` }; if (t >= mi.ko - 180) return { ok: true }; }
    if (loc === 'training' && mi && (mi.away || mi.intl) && t >= mi.ko - 240) return { ok: true };
    const [a, b] = L.open;
    const tt = t < a && t + 1440 <= b ? t + 1440 : t;
    if (tt < a || tt > b) return { ok: false, why: `${L.name}: open ${clockText(a)}\u2013${clockText(b)}.` };
    if (loc === 'training' && [0, 6].includes(dateOf(S.day).wd) && !mi && tt > H(13)) return { ok: false, why: 'The training ground closes at 13:00 at weekends.' };
    return { ok: true };
  }

  // ---------------- staff at the club ----------------
  function staffOf() {
    const c = S.clubs[S.user.club]; if (!c) return null;
    if (!S.staff[c.id]) { const nat = Data.NAT_OF_LEAGUE[c.country] || 'ENG'; const n = () => { const x = World.personName(nat); return x.fn + ' ' + x.ln; }; S.staff[c.id] = { coach: n(), physio: World.womanName(nat).fn + ' ' + n().split(' ')[1], press: n(), director: n(), kitman: n(), scout: n(), academy: n(), chef: n() }; }
    return S.staff[c.id];
  }
  /** Team-mates around the training ground now: more in the morning, a few after. */
  function matesHere() {
    const u = S.user, c = S.clubs[u.club]; if (!c) return [];
    const ids = (u.youth ? c.youth : c.squad).filter(id => id !== 'U' && S.players[id] && !S.players[id].inj);
    const t = now(), n = t < H(13) ? 4 : t < H(16) ? 2 : 1;
    const seed = S.day * 7;
    return ids.map((id, i) => ({ id, k: PitchEngine.hash(id + seed) })).sort((a, b) => a.k - b.k).slice(0, n).map(x => x.id);
  }

  // ---------------- what is at a place now ----------------
  /** Spots at a place right now: [{id, label, who?, kind}] (kind: object | person | exit). The view places them. */
  function spots(loc) {
    const d = today(), u = S.user, out = [], t = now(), age = Player.age();
    const add = (id, label, kind, who) => out.push({ id, label, kind: kind || 'object', who });
    if (loc === 'home') {
      add('bed', 'Bed'); add('bath', 'Bathroom'); add('wardrobe', 'Wardrobe'); add('desk', 'Computer'); add('tv', 'TV and sofa'); add('kitchen', 'Kitchen'); add('trophies', 'Trophy cabinet'); add('mirror', 'Mirror');
      if (u.decor.extra.length) add('hobby', 'Hobby corner');
      if (u.decor.extra.includes('homegym') || ['p2', 'p3', 'p4', 'p5'].some(x => u.owned.includes(x))) add('garden', u.owned.includes('p3') || u.owned.includes('p4') ? 'Pool and garden' : 'Garden');
    }
    if (loc === 'training') {
      const st = staffOf(); if (!st) return out;
      add('coach', 'Coach ' + st.coach.split(' ')[1], 'person'); add('locker', 'Locker room'); add('shooting', 'Shooting drill'); add('cones', 'Dribbling course'); add('gymkit', 'Gym'); add('chef', 'Cafeteria'); add('physio', 'Physio ' + st.physio.split(' ')[1], 'person');
      if (t < H(17)) add('manager', 'Manager\u2019s office', 'person');
      add('press', 'Press room', 'person'); add('director', 'Sporting director', 'person'); add('kitman', 'Kit man', 'person'); add('scout', 'Scout', 'person'); add('academy', 'Academy', 'person');
      matesHere().forEach((id, i) => { const p = S.players[id]; add('mate:' + id, `${p.fn} ${p.ln}`.trim(), 'person', id); });
    }
    if (loc === 'stadium') { const mi = matchInfo(); if (mi && !mi.away && !mi.intl) add('dressing', `Dressing room (kick-off ${clockText(mi.ko)})`, 'person'); add('shop', 'Club shop'); add('museum', 'Club museum'); }
    if (loc === 'cafe') { add('counter', 'Counter'); add('table', 'Window table'); }
    if (loc === 'restaurant') { add('waiter', 'Waiter', 'person'); }
    if (loc === 'gym') { add('weights', 'Weights'); add('treadmill', 'Treadmill'); add('trainer', 'Personal trainer', 'person'); add('spin', 'Spin bikes'); }
    if (loc === 'cinema') { add('ticket', 'Box office'); add('snacks', 'Popcorn stand'); }
    if (loc === 'mall') { add('clothes', 'Clothes shop'); add('furniture', 'Home store'); add('tech', 'Music & tech'); add('luxury', 'Luxury boutique'); add('food', 'Food court'); }
    if (loc === 'club') { add('bar', 'Bar'); add('dance', 'Dance floor'); if (u.fame >= 30) add('vip', 'VIP area', 'person'); }
    if (loc === 'park') { add('bench', 'Bench'); add('cage', 'Football cage', 'person'); add('path', 'Running path'); if (u.decor.extra.includes('camera')) add('view', 'Viewpoint'); }
    if (loc === 'family') S.chars.filter(c => ['Mother', 'Father', 'Brother', 'Sister'].includes(c.role) && !c.gone).forEach(c => add('fam:' + c.id, `${c.role}: ${c.name.split(' ')[0]}`, 'person', c.id));
    // people you arranged to meet, and people you might meet
    People.due(loc).forEach(p => { const c = People.personOf(p); if (c) add('plan:' + p.id, `${c.name.split(' ')[0]} (${People.KINDS[p.kind].label})`, 'person', c.id); });
    if (LOC[loc].public) {
      if (u.fame >= 12 && !d.seen['fan' + loc] && PitchEngine.hash(loc + S.day + 'fan') < 0.3 + u.fame / 150) add('fan', 'A fan', 'person');
      if (!d.seen['stranger' + loc] && PitchEngine.hash(loc + S.day + 'st') < 0.45) add('stranger', pick2(loc, ['Someone your age', 'A friendly local', 'A regular']), 'person');
      // friends who happen to be here (they like this kind of place)
      People.contacts().filter(c => People.NEW_ROLES.includes(c.role) && !c.gone && c.rel > 10 && PitchEngine.hash(c.id + S.day + loc) < 0.12).slice(0, 1).forEach(c => add('friend:' + c.id, c.name.split(' ')[0], 'person', c.id));
    }
    if (loc === 'home') People.due('home').forEach(() => {});
    return out;
  }
  const pick2 = (k, arr) => arr[Math.floor(PitchEngine.hash(k + S.day) * arr.length)];

  /** Arriving: plans kept, scenes the director set up here, and the first time someone notices you. Returns messages. */
  function enter(loc) {
    const d = today(); d.inTown = true; d.loc = loc;
    const notes = [];
    if (LOC[loc] && LOC[loc].public) appear(notes);
    (Director.scenesAt ? Director.scenesAt(loc) : []).forEach(s => notes.push({ scene: s }));
    const mi = matchInfo();
    if (loc === 'training' && mi && (mi.away || mi.intl) && now() >= mi.ko - 240) notes.push({ bus: 1 });
    return notes;
  }
  /** Being seen in public: once a day your outfit shapes how you come across. */
  function appear(notes) {
    const d = today(), u = S.user; if (d.appeared) return; d.appeared = true;
    if (u.fame < 10) return;
    const o = CLOTHES.find(c => c.id === u.outfit) || CLOTHES[1];
    if (o.style === 'Designer') { u.fame += 0.1; if (chance(0.25)) Media.paparazzi({ kind: 'shopping' }); }
    else if (o.style === 'Street' || o.style === 'Sporty') u.fans = clamp(u.fans + 0.2, 0, 100);
    else if (o.style === 'Classic' || o.style === 'Smart') u.rep += 0.1;
  }
  const liked = k => { const L = S.user.likes; L[k] = (L[k] || 0) + 1; };
  function hobbyUp(k, xp) {
    const u = S.user; const before = Math.floor(Math.sqrt((u.hobby[k] || 0) / 2)); u.hobby[k] = (u.hobby[k] || 0) + xp; const after = Math.floor(Math.sqrt(u.hobby[k] / 2));
    liked(k);
    if (after > before) { u.morale += 2; if (after === 3 && u.fame >= 15) { u.fame += 0.3; Media.news({ type: 'social', cred: 'confirmed', outlet: 'starwatch', head: `${u.ln}\u2019s hidden talent: ${HOBBIES[k].toLowerCase()}`, tags: ['user'] }); } return ` ${HOBBIES[k]} level ${after}.`; }
    return '';
  }
  const lvl = k => Math.floor(Math.sqrt(((S.user.hobby || {})[k] || 0) / 2));

  // ---------------- choices at a spot ----------------
  /** The panel for a spot: {title, text, choices: [{id, label, disabled, why}]}. */
  function options(loc, spot) {
    const u = S.user, d = today(), t = now(), st = staffOf(), age = Player.age();
    const C = (id, label, ok, why) => ({ id, label, disabled: ok === false, why: ok === false ? why : '' });
    const [kind, arg] = spot.split(':');
    const mi = matchInfo(), tday = isTrainingDay();
    switch (kind) {
      case 'bed': return { title: 'Bed', text: mi && !mi.f.p && now() < mi.ko + 120 ? `Matchday. Kick-off ${clockText(mi.ko)}${mi.away ? ' away at ' + mi.opp + ' (the bus leaves from the training ground)' : ' at the stadium'}.` : `It is ${clockText(t)}.`, choices: [C('sleep', 'Go to sleep (end the day)', !(mi && now() < mi.ko + 120), 'Not before the match.'), C('nap', 'Nap for an hour', t < H(20), 'Too late for a nap.')] };
      case 'bath': return { title: 'Bathroom', text: d.did.ice ? 'The ice bath is still cold.' : 'Shower, bath, a minute to yourself.', choices: [C('shower', 'Shower (15 min)'), C('icebath', 'Ice bath (20 min)', !d.did.ice, 'Once a day is enough.')] };
      case 'wardrobe': return { title: 'Wardrobe', text: `You are wearing: ${(CLOTHES.find(c => c.id === u.outfit) || {}).name}. Style shapes how the public and the papers see you.`, choices: u.wardrobe.map(id => { const c = CLOTHES.find(x => x.id === id); return C('wear:' + id, `${c.name} (${c.style})${u.outfit === id ? ' \u2713' : ''}`); }) };
      case 'desk': return { title: 'Computer', text: 'Your laptop.', choices: [C('post', 'Post on social media'), C('film', 'Study match film (1h 30)'), C('chess', 'Online chess (1h)'), C('stream', 'Stream video games (2h)', t >= H(17), 'Your followers are online in the evening.'), C('agent', 'Email your agent about your future')] };
      case 'tv': return { title: 'TV and sofa', text: 'The sofa is calling.', choices: [C('watch', 'Watch the football (2h)'), C('games', 'Play video games (1h 30)', u.decor.extra.includes('console'), 'You need a games console (Home store, Shopping centre).'), C('series', 'Binge a series (2h)')] };
      case 'kitchen': return { title: 'Kitchen', text: d.ate ? 'You have eaten.' : t < H(11) ? 'Breakfast before training sets you up for the day.' : 'Time to eat.', choices: [C('breakfast', 'Make breakfast (20 min)', t < H(11) && !d.ate, d.ate ? 'You have already eaten.' : 'Too late for breakfast.'), C('cook', 'Cook a proper meal (1h)' + (lvl('cooking') ? ` \u00b7 cooking level ${lvl('cooking')}` : '')), C('order', 'Order a takeaway (\u20ac40)')] };
      case 'trophies': { const tr = u.career.trophies, aw = u.career.awards; return { title: 'Trophy cabinet', text: tr.length || aw.length ? `Trophies: ${tr.slice(-6).map(x => x.name + ' ' + (x.season || '')).join(', ') || 'none yet'}. Awards: ${aw.slice(-6).map(x => x.name || x).join(', ') || 'none yet'}.` : 'Empty, for now. Every great career starts with an empty shelf.', choices: [C('admire', 'Look at them for a minute (motivation)')] }; }
      case 'mirror': return { title: 'Mirror', text: `Hair: ${Art.HAIRS[u.look.hair || 0]}. Facial hair: ${Art.BEARDS[u.look.beard || 0]}.`, choices: [C('hair', 'Try a new hairstyle'), C('beard', 'Change your facial hair'), C('pep', 'Give yourself a pep talk')] };
      case 'hobby': return { title: 'Hobby corner', text: Object.keys(HOBBIES).filter(k => lvl(k)).map(k => `${HOBBIES[k]} ${lvl(k)}`).join(', ') || 'No hobbies yet.', choices: [C('guitar', 'Practise the guitar (1h)', u.decor.extra.includes('guitar'), 'Buy a guitar first.'), C('read', 'Read (1h)', u.decor.extra.includes('books'), 'Buy a bookshelf first.'), C('homegym', 'Home workout (1h)', u.decor.extra.includes('homegym'), 'Buy a home gym first.')] };
      case 'garden': return { title: 'Garden', text: 'Your own bit of outside.', choices: [C('swim', u.owned.includes('p3') || u.owned.includes('p4') ? 'Swim and stretch (1h)' : 'Stretch in the garden (45 min)'), C('bbq', 'Host a barbecue for team-mates (3h)', t >= H(16) && t <= H(21), 'Barbecues are for the evening.')] };
      case 'coach': {
        if (!tday) return { title: 'Coach ' + st.coach, text: mi ? 'Matchday: no training today.' : 'No team session today.', choices: [C('extra', 'Ask for an individual session (1h 30)', t >= H(9) && t <= H(16), 'Coaches are around 09:00\u201316:00.')] };
        const done = d.trained, window = t <= H(11);
        return { title: 'Coach ' + st.coach, text: done ? 'You have trained today.' : window ? (t > H(10) ? 'You are late. The session started at 10:00.' : 'Session at 10:00. What are you working on?') : 'The session is over. You missed it.', choices: done || !window ? [C('extra', 'Ask for an individual session (1h 30)', t <= H(16), 'Coaches have gone home.')] : Object.keys(Player.SESSIONS).filter(k => k !== 'rest' && (k !== 'goalkeeping' || u.pos === 'GK')).map(k => C('train:' + k, Player.SESSIONS[k].label + (u.plan[dateOf(S.day).wd - 1] === k ? ' (planned)' : ''))) };
      }
      case 'locker': return { title: 'Locker room', text: tday && t < H(11) ? 'Boots, banter and loud music before the session.' : 'Kit bags, the smell of liniment, a radio on.', choices: [C('lockchat', 'Get changed and talk with the lads (15 min)'), C('lockfocus', 'Headphones on, focus (10 min)')] };
      case 'shooting': return { title: 'Shooting drill', text: `A goal, a keeper and a bag of balls. ${d.did.shoot ? 'You have done your extra finishing today.' : ''}`, choices: [C('xshoot', 'Extra finishing practice (30 min)', !d.did.shoot && t <= H(17), d.did.shoot ? 'Once a day.' : 'The keepers have gone home.'), C('xpens', 'Penalties against the keeper (20 min)', !d.did.pens && t <= H(17), d.did.pens ? 'Once a day.' : 'The keepers have gone home.')] };
      case 'cones': return { title: 'Dribbling course', text: 'Cones, poles and an agility ladder.', choices: [C('xdrib', 'Dribble the cones (30 min)', !d.did.drib, 'Once a day.'), C('xladder', 'Agility ladder and hurdles (20 min)', !d.did.ladder, 'Once a day.')] };
      case 'gymkit': return { title: 'Club gym', text: `Fatigue ${Math.round(u.fatigue)}%.`, choices: [C('lift', 'Strength work (1h)'), C('prehab', 'Injury-prevention work (45 min)')] };
      case 'chef': return { title: 'Cafeteria', text: `${st.chef} is serving ${pick2('menu', ['grilled chicken and rice', 'pasta and salmon', 'a curry the lads love', 'soup and sandwiches'])}.`, choices: [C('lunch', 'Eat lunch (45 min)', t >= H(11.5) && t <= H(15), 'Lunch is 11:30\u201315:00.'), C('sitwith', 'Sit with the squad (45 min)')] };
      case 'physio': return { title: 'Physio ' + st.physio, text: u.inj ? `Injury: ${u.inj.name || 'injured'}, about ${u.inj.days || u.inj} days left.` : `Fatigue ${Math.round(u.fatigue)}%. ${u.fatigue > 60 ? 'You are running on empty.' : 'You look fine.'}`, choices: [C('treat', u.inj ? 'Treatment session (1h)' : 'Massage (45 min)', !d.did.treat, 'One session a day.'), C('risk', 'Ask about your injury risk')] };
      case 'manager': { const c = S.clubs[u.club]; return { title: `${c.mgr.name}\u2019s office`, text: `${c.mgr.name} (${c.mgr.type}) looks up from his laptop.`, choices: [C('m:minutes', 'Ask why you are not playing more'), C('m:role', 'Ask about your role'), C('m:position', 'Talk about your position'), C('m:captain', 'Ask about the captaincy', u.attrs.leadership > 55 || u.captain, 'You are not a leader in his eyes yet.'), C('m:praise', 'Thank him for the chance'), C('m:confront', 'Have it out with him')] }; }
      case 'press': return { title: `Press officer ${st.press}`, text: 'The media team is planning the week.', choices: [C('interview', 'Offer to do an interview (45 min)'), C('lowkey', 'Ask to be kept away from the media for a while'), C('prtrain', 'Media training (1h)')] };
      case 'director': return { title: `Sporting director ${st.director}`, text: u.contract ? `Your contract runs to the end of ${Core.seasonLabel ? Core.seasonLabel(u.contract.end) : u.contract.end}. Wage ${money(u.contract.wage)} a week.` : 'You have no contract here.', choices: [C('renew', 'Ask about a new contract'), C('loan', 'Ask about going out on loan', !u.youth || age >= 17, 'Too young.'), C('leave', 'Ask to leave the club')] };
      case 'kitman': return { title: `Kit man ${st.kitman}`, text: `Your boots: ${Art.BOOTS[(+u.look.boots || 0) % Art.BOOTS.length][0]}.`, choices: [C('boots', 'Try different boots'), C('kitchat', 'Have a brew and a chat (20 min)')] };
      case 'scout': { const mi2 = Comp.userFixtures(S.day, 1)[0]; return { title: `Scout ${st.scout}`, text: mi2 ? `Next: ${Comp.sideName(mi2.h === u.club ? mi2.a : mi2.h)}.` : 'No game coming up.', choices: [C('report', 'Ask for the opposition report (30 min)', !!mi2, 'No game coming up.'), C('wonder', 'Ask which young players he rates')] }; }
      case 'academy': return { title: `Academy director ${st.academy}`, text: u.youth ? 'Your future is decided in this building.' : 'The academy pitches are full of kids.', choices: u.youth ? [C('ftask', 'Ask what it takes to reach the first team'), C('youthextra', 'Stay late for extra academy work (1h 30)')] : [C('coachkids', `Coach the academy kids (1h 30)`, age >= T.adviceAge, `Only senior pros of ${T.adviceAge}+ coach the kids.`), C('watchkids', 'Watch an academy game (1h)')] };
      case 'mate': {
        const p = S.players[arg]; if (!p) return null; const r = Life.teammates().find(x => x.id === arg) || { rel: 0 }; const elder = age < T.adviceAge && p.age >= 30 && p.age - age >= 6, junior = age >= T.adviceAge && p.age <= Math.min(23, age - 6);
        return { title: `${p.fn} ${p.ln}`.trim() + ` (${p.age}, ${p.pos})`, text: `Relationship ${Math.round(r.rel)}. ${r.mem && r.mem[0] ? 'Last: ' + r.mem[0].text.toLowerCase() + '.' : ''}`, choices: [C('chat', 'Chat'), C('banter', 'Banter'), C('inviteout', 'Invite him out'), elder ? C('askadvice', 'Ask for his advice') : null, junior ? C('giveadvice', 'Give him some advice') : null, C('prank', 'Prank him')].filter(Boolean) };
      }
      case 'dressing': return { title: 'Dressing room', text: `${mi.opp} at ${clockText(mi.ko)}. The kit is laid out.`, choices: [C('play', 'Get changed: it is matchday')] };
      case 'shop': return { title: 'Club shop', text: 'Shirts with your name on hang by the door.', choices: [C('signshirts', 'Sign shirts for an hour (fee)')] };
      case 'museum': return { title: 'Club museum', text: `${S.clubs[u.club] ? S.clubs[u.club].name : 'The club'}: honours, old shirts, photos of legends.`, choices: [C('history', 'Walk round the museum (45 min)')] };
      case 'counter': return { title: 'Café counter', text: 'Coffee and pastries.', choices: [C('coffee', 'Coffee (\u20ac4, 15 min)'), C('takeaway', 'Coffee to go for the squad (\u20ac80)', tday && t < H(10), 'Best on a training morning.')] };
      case 'table': return { title: 'Window table', text: 'A quiet table by the window.', choices: [C('papers', 'Read the papers (30 min)'), C('people', 'People-watch (30 min)'), C('write', 'Plan your week (30 min)')] };
      case 'waiter': return { title: 'Restaurant', text: t < H(16) ? 'Lunch service.' : 'Dinner service.', choices: [C('eat', t < H(16) ? 'Lunch (1h)' : 'Dinner (1h 30)'), C('quiet', 'A quiet corner table (1h 30)')] };
      case 'weights': return { title: 'Weights', text: 'Locals stare at you between sets.', choices: [C('pubgym', 'Train (1h)')] };
      case 'trainer': return { title: 'Personal trainer', text: '"Tell me what you want to work on."', choices: [C('ptsession', 'Personal session (\u20ac60, 1h)', Life.canAfford(60), 'You cannot afford it.'), C('ptchat', 'Ask for a tip (5 min)')] };
      case 'spin': return { title: 'Spin class', text: t >= H(17) && t <= H(20) ? 'The evening class is about to start.' : 'A few people pedalling to loud music.', choices: [C('spinc', 'Join the class (45 min)')] };
      case 'snacks': return { title: 'Popcorn stand', text: 'Salted, sweet, or both.', choices: [C('popcorn', 'Popcorn and a drink (\u20ac9)')] };
      case 'treadmill': return { title: 'Treadmill', text: '', choices: [C('cardio', 'Cardio (45 min)')] };
      case 'ticket': return { title: 'Cinema', text: pick2('film', ['A heist film.', 'A romantic comedy.', 'A documentary about a 1970s football team.', 'A horror film.', 'An animated film about a lost dog.']), choices: [C('movie', 'Watch it (2h 15)', t <= H(21.5), 'The last showing has started.')] };
      case 'clothes': return { title: 'Clothes shop', text: 'New season, new looks.', choices: [C('browse', 'Browse the rails (15 min)')].concat(CLOTHES.filter(c => c.price && !u.wardrobe.includes(c.id)).map(c => C('buyc:' + c.id, `${c.name} (${c.style}) \u2013 ${money(c.price)}`, Life.canAfford(c.price), 'You cannot afford it.'))) };
      case 'furniture': return { title: 'Home store', text: 'Make your place feel like yours.', choices: DECOR.filter(x => !(x.slot === 'extra' ? u.decor.extra.includes(x.id) : u.decor[x.slot] === x.id)).map(x => C('buyd:' + x.id, `${x.name} \u2013 ${money(x.price)}${x.desc ? ' \u00b7 ' + x.desc : ''}`, Life.canAfford(x.price), 'You cannot afford it.')).slice(0, 12) };
      case 'tech': return { title: 'Music & tech', text: 'Guitars, consoles, cameras.', choices: [C('browse', 'Try the gear in the shop (15 min)')].concat(DECOR.filter(x => ['console', 'guitar', 'camera'].includes(x.id) && !u.decor.extra.includes(x.id)).map(x => C('buyd:' + x.id, `${x.name} \u2013 ${money(x.price)}`, Life.canAfford(x.price), 'You cannot afford it.'))) };
      case 'luxury': return { title: 'Luxury boutique', text: 'Watches, cars on order, property brochures.', choices: [C('browse', 'Look around (15 min)')].concat(Data.SHOP.filter(i => !u.owned.includes(i.id)).slice(0, 10).map(i => C('buyl:' + i.id, `${i.name} \u2013 ${money(i.price)}`, Life.canAfford(i.price), 'You cannot afford it.'))) };
      case 'food': return { title: 'Food court', text: '', choices: [C('fastfood', 'Burger and fries (\u20ac15, 30 min)'), C('healthy', 'Poke bowl (\u20ac18, 30 min)')] };
      case 'bar': return { title: 'Bar', text: 'Loud, dark, and full of phones pointing at you.', choices: [C('drinks', 'Drinks with whoever is around (2h)'), C('water', 'Stick to water and leave early (1h)')] };
      case 'dance': return { title: 'Dance floor', text: '', choices: [C('dancef', 'Dance (1h)')] };
      case 'vip': return { title: 'VIP area', text: 'Footballers, musicians, people who are famous for being famous.', choices: [C('vipmeet', 'Join the table (2h)')] };
      case 'bench': return { title: 'Park bench', text: 'Dog walkers, joggers, kids.', choices: [C('sit', 'Sit and switch off (30 min)'), C('feed', 'Feed the ducks (20 min)')] };
      case 'cage': return { title: 'Football cage', text: 'Kids playing three-a-side with jumpers for posts.', choices: [C('kick', 'Join in (45 min)'), C('teach', 'Show them a trick (20 min)')] };
      case 'path': return { title: 'Running path', text: '', choices: [C('jog', 'Go for a run (45 min)')] };
      case 'view': return { title: 'Viewpoint', text: 'The city below.', choices: [C('photo', 'Take photographs (1h)')] };
      case 'fam': { const c = S.chars.find(x => x.id === arg); return { title: c.name, text: `${c.role}. ${c.mem[0] ? 'Last: ' + c.mem[0].text.toLowerCase() + '.' : ''}`, choices: [C('famtalk', 'Talk (30 min)'), C('famdinner', 'Stay for dinner (2h)', t >= H(17), 'Dinner is later.'), c.goal && !c.goal.done ? C('famhelp', 'Help with what they need') : null].filter(Boolean) }; }
      case 'plan': { const p = S.plans.find(x => x.id === arg); const c = p && People.personOf(p); if (!c) return null; return { title: c.name, text: `${People.KINDS[p.kind].label[0].toUpperCase() + People.KINDS[p.kind].label.slice(1)} as planned.`, choices: [C('keep', 'Spend the time together')] }; }
      case 'friend': { const c = S.chars.find(x => x.id === arg); return { title: c.name, text: `${c.role}, ${c.job || ''}. They spot you and wave.`, choices: [C('ftalk:chat', 'Catch up'), C('ftalk:deep', 'A proper talk'), C('ftalk:joke', 'Have a laugh'), C('ftalk:sorry', 'Apologise for something')].concat(c.single && !S.partner && age >= 18 && (c.age || 0) >= 18 ? [C('ftalk:ask', 'Ask them out')] : []) }; }
      case 'fan': return { title: 'A fan', text: pick2('fanl', ['"Oh my god, it\u2019s you!"', '"Can I get a photo? My son will lose his mind."', '"Mate, what happened on Saturday?"', '"Sign my arm, I\u2019ll get it tattooed."']), choices: [C('selfie', 'Selfie and a chat'), C('sign', 'Sign something'), C('decline', 'Politely say you are in a hurry')] };
      case 'passer': return passerOptions(arg, C);
      case 'stranger': return { title: 'Someone nearby', text: 'They catch your eye and smile.', choices: [C('hello', 'Say hello'), C('keepself', 'Keep to yourself')] };
    }
    return null;
  }

  // ---- people in the street: arg is kind.seed (kind: local, fan, dog, kid, jogger, worker, elder) ----
  const PASSER_TITLE = { local: 'A local', fan: 'A fan', dog: 'A dog walker', kid: 'Kids with a ball', jogger: 'A jogger', worker: 'A street cleaner', elder: 'An old man on a bench', shopper: 'A shopper', commuter: 'A commuter' };
  function passerLine(k, seed) {
    const u = S.user, t = now(), last = (S.user.career && S.user.career.lastRes) || null;
    const morning = t < H(11), eve = t >= H(18);
    const L = {
      local: [morning ? '"Morning! Lovely day for it."' : eve ? '"Evening. Off anywhere nice?"' : '"Afternoon."', '"Do you know if the bakery is still open?"', '"Busy round here today, isn\u2019t it?"'],
      fan: [`"No way. You\u2019re ${u.fn} ${u.ln}!"`, '"Mate! Big fan. Massive."', '"My kid has your name on his shirt."'],
      dog: ['The dog sniffs your trainers and wags its whole body.', '"Don\u2019t mind him, he loves everyone."', '"She\u2019s only six months. Still learning manners."'],
      kid: [u.fame >= 10 ? '"Is that... it IS him! Can you do a trick?"' : '"Oi, can you kick it back?"', '"Mister, show us a skill!"'],
      jogger: ['They jog on the spot at the crossing, earbuds in.', '"Can\u2019t stop, personal best pace!"'],
      worker: ['"Morning. Mind the wet patch."', '"Same streets every day. Never the same rubbish."'],
      elder: ['"I saw this club win the league in seventy-one, you know."', '"Football was better when the shorts were shorter."'],
      shopper: ['Two shopping bags in each hand and a determined look.', '"The sales are on at the shopping centre."'],
      commuter: ['They check the time and walk faster.', '"Bus is late again."'],
    }[k] || ['They nod.'];
    return L[Math.floor(PitchEngine.hash(seed + 'line' + S.day) * L.length)];
  }
  function passerOptions(arg, C) {
    const [k, seed] = String(arg).split('.'), d = today(), u = S.user;
    if (d.seen['p' + arg]) return { title: PASSER_TITLE[k] || 'Someone', text: 'You have already said hello today.', choices: [C('pwave:' + arg, 'Wave')] };
    const ch = [];
    if (k === 'fan') ch.push(C('pselfie:' + arg, 'Selfie and a chat (5 min)'), C('psign:' + arg, 'Sign something'));
    if (k === 'kid') ch.push(C('ptrick:' + arg, 'Show them a trick'), u.fame >= 10 ? C('psign:' + arg, 'Sign their ball') : null);
    if (k === 'dog') ch.push(C('ppet:' + arg, 'Pet the dog (5 min)'));
    ch.push(C('phello:' + arg, 'Say hello'), C('pwave:' + arg, 'Just wave and walk on'));
    return { title: PASSER_TITLE[k] || 'Someone', text: passerLine(k, seed), choices: ch.filter(Boolean) };
  }
  function passerReply(arg) {
    const [k] = String(arg).split('.');
    const R = { local: ['You talk about the weather for two minutes. Nice.', 'They tell you where the best coffee in town is.'], dog: ['You chat about dogs. Mostly about the dog.'], jogger: ['They wave without breaking stride.'], worker: ['"Have a good one!"'], elder: ['Ten minutes of football history. You learned something.'], shopper: ['"Treat yourself, I always say."'], commuter: ['"Have a good day!"'], fan: ['"Wait till I tell everyone!"'], kid: ['They ask who your favourite player is.'] }[k] || ['A friendly chat.'];
    return R[Math.floor(PitchEngine.hash(arg + 'rep') * R.length)];
  }
  /** Do a choice. Returns {text, close, action}. action: 'sleep' | 'match' | 'bus'. */
  function choose(loc, spot, id) {
    const u = S.user, d = today(), st = staffOf(), t = now(), age = Player.age();
    const [kind, arg] = spot.split(':'); const [cid, carg] = id.split(':');
    const opt = options(loc, spot); const c0 = opt && opt.choices.find(x => x.id === id);
    if (!c0 || c0.disabled) return { text: c0 ? c0.why : 'Not possible now.' };
    const out = (text, min, extra) => { if (min) spend(min); return Object.assign({ text: text || '' }, extra || {}); };
    const grow = (keys, v) => keys.forEach(k => { if (u.attrs[k] != null) u.attrs[k] = Math.min(99, u.attrs[k] + v); });
    const fat = v => { u.fatigue = clamp(u.fatigue + v, 0, 100); };
    const evening = () => { if (t >= H(18) && Life.eveningFree()) Life.useEvening(LOC[loc].name); };
    const rel = (pid, dd, why) => Life.relChange(pid, dd, why);
    switch (cid) {
      // home
      case 'sleep': return out('', 0, { action: 'sleep' });
      case 'nap': fat(-6); return out('A proper nap. Fresher.', 60);
      case 'wear': u.outfit = carg; liked('style:' + (CLOTHES.find(c => c.id === carg) || {}).style); return out(`You change into the ${(CLOTHES.find(c => c.id === carg) || {}).name.toLowerCase()}.`, 10, { close: 1 });
      case 'post': { const ks = Object.keys(Social.KINDS).filter(k => !Social.blocked(k)); if (!ks.length) return out('Nothing to post right now.'); const k = ks[Math.floor(PitchEngine.hash(S.day + 'post' + t) * ks.length)]; const r = Social.post(k, Social.KINDS[k].plat || 'snapgram', ''); liked('social'); return out(r && r.error ? r.error : `Posted: ${Social.KINDS[k].label || k}.`, r && r.error ? 0 : 15); }
      case 'film': return out(Life.activity('film', null, true), 90);
      case 'chess': grow(['decisions', 'concentration'], 0.05); return out('Three games of online chess.' + hobbyUp('chess', 1), 60);
      case 'stream': return out(Life.activity('stream', null, true), 120);
      case 'agent': return out(Story.talkManager('agent'), 15);
      case 'watch': u.tact = clamp(u.tact + 1, 0, 100); grow(['anticipation'], 0.03); liked('football on TV'); return out(`You watched ${pick(['a title decider', 'a derby', 'the late game', 'European football'])} and took notes.`, 120);
      case 'games': u.morale += 2; return out('A few games online.' + hobbyUp('gaming', 1), 90);
      case 'series': u.morale += 2; fat(-3); liked('series'); return out('Four episodes. Just one more.', 120);
      case 'breakfast': d.ate = true; fat(-3); u.morale += 1; return out('Eggs, oats, fruit. Ready for the day.', 20);
      case 'cook': d.ate = true; grow(['naturalFitness'], 0.02); u.morale += 1; return out('You cooked from scratch.' + hobbyUp('cooking', 1), 60);
      case 'order': Life.pay(-40, 'Takeaway', 'Lifestyle'); d.ate = true; u.morale += 1; return out('Takeaway on the sofa. No regrets. A few regrets.', 30);
      case 'admire': u.morale += 1; u.attrs.determination = Math.min(99, u.attrs.determination + 0.02); return out(u.career.trophies.length ? 'You remember every one of those nights.' : 'You picture what will go there.', 5);
      case 'hair': u.look.hair = ((u.look.hair || 0) + 1) % Art.HAIRS.length; return out(`New hairstyle: ${Art.HAIRS[u.look.hair]}.`, 20);
      case 'beard': u.look.beard = ((u.look.beard || 0) + 1) % Art.BEARDS.length; return out(`Facial hair: ${Art.BEARDS[u.look.beard]}.`, 15);
      case 'pep': u.conf = clamp(u.conf + 1, 0, 100); return out('"You belong here." You almost believe it.', 5);
      case 'guitar': u.morale += 2; return out('Chords, sore fingertips.' + hobbyUp('guitar', 1), 60);
      case 'read': grow(['composure', 'decisions'], 0.03); return out('A chapter, then another.' + hobbyUp('reading', 1), 60);
      case 'homegym': Player.train('gym'); return out('A home gym session.', 60);
      case 'swim': fat(-8); return out('Lengths, then stretching in the sun.', 60);
      case 'bbq': { const ms = Life.teammates().slice(0, 6); ms.forEach(m => rel(m.id, 3, 'Came to your barbecue')); Life.pay(-400, 'Barbecue for team-mates', 'Lifestyle'); u.morale += 4; evening(); Director.log('hosted', 2); return out(`${ms.length} team-mates came round. The burnt sausages were the highlight.`, 180); }
      // training ground
      case 'train': {
        const sess = carg, mins = 150; const lateN = t > H(10);
        const moved = Player.train(sess); d.trained = true; u.lastSession = { day: S.day, sess, moved };
        if (d.ate) fat(-2);
        let s = `${Player.SESSIONS[sess].label}: done.`;
        if (moved && moved.length) s += ' Worked on ' + moved.slice(0, 3).map(k => (Data.ATTR_LABEL[k] || k).toLowerCase()).join(', ') + '.';
        if (lateN) { d.late = true; u.trust = clamp(u.trust - 3, 0, 100); Life.memo('manager', -3, 'Turned up late for training'); s += ' You were late and the manager noticed.'; if (chance(0.15) && u.fame >= 25) Media.controversy({ kind: 'late', title: 'Late for training', cause: `${u.ln} arrived late for training`, sev: 1, truth: true }); }
        if (!d.ate) s += ' You trained on an empty stomach.';
        liked('training');
        return out(s, mins);
      }
      case 'extra': { if (d.did.extra) return out('One extra session a day is enough.'); d.did.extra = 1; const k = pick(['technical', 'finishing', 'passing', 'position'].filter(x => Player.SESSIONS[x])); Player.train(k); u.trust = clamp(u.trust + 0.5, 0, 100); fat(4); return out(`Extra ${Player.SESSIONS[k].label.toLowerCase()} with the coach. He likes the hunger.`, 90); }
      case 'lift': if (d.did.lift) return out('You have done your gym work today.'); d.did.lift = 1; Player.train('gym'); return out('Strength work done.', 60);
      case 'prehab': u.flags.prehab = S.day; fat(-1); return out('Bands, balance, hamstring work. Your injury risk is a little lower this week.', 45);
      case 'lunch': d.ate = true; fat(-4); u.morale += 1; return out('A good lunch.', 45);
      case 'sitwith': Life.teamRelAll(1); return out(pick(['The lads were arguing about the best pizza in the city.', 'Someone did impressions of the manager. Very good ones.', 'Talk turned to the weekend\u2019s game.']), 45);
      case 'treat': d.did.treat = 1; if (u.inj) { if (u.inj.days > 1) { u.inj.days -= 1; return out('Treatment. A day off your recovery.', 60); } return out('Treatment. You are nearly there.', 60); } fat(-8); return out('Deep-tissue massage. Your legs feel new.', 45);
      case 'risk': return out(`${st.physio}: "${u.fatigue > 65 ? 'You are in the red. Rest, or you will pull something.' : u.fatigue > 40 ? 'Manage the load this week.' : 'You are in good shape.'}"`, 10);
      case 'm': return out(Story.talkManager(carg), 20);
      case 'interview': { const ok = chance(0.4 + u.pers.media / 40); if (ok) { u.fame += 0.4; u.rep += 0.5; Media.news({ type: 'social', cred: 'confirmed', outlet: 'clubtv', head: Fresh.line('pl-int', [`${u.ln} sits down with Club TV`, `In-depth: ${u.ln} on the season so far`, `${u.ln}: "The dressing room is together"`]), tags: ['user'] }); return out('A good interview. Club TV is happy.', 45); } u.rep -= 0.5; return out('You rambled. The press officer winced.', 45); }
      case 'lowkey': u.privacy = clamp(u.privacy + 4, 0, 100); u.fame -= 0.2; return out('Fewer requests for a while.', 10);
      case 'prtrain': u.pers.media = Math.min(20, u.pers.media + 0.2); return out('An hour of mock interviews. You are getting better at saying nothing.', 60);
      case 'renew': return out(Transfers.askRenewal() || 'He will think about it.', 20);
      case 'loan': return out(Transfers.offerLoan(false) || 'He will look into it.', 20);
      case 'leave': return out(Transfers.requestTransfer() || 'He heard you.', 20);
      case 'boots': u.look.boots = ((+u.look.boots || 0) + 1) % Art.BOOTS.length; return out(`New boots: ${Art.BOOTS[u.look.boots][0]}.`, 10);
      case 'kitchat': { u.morale += 1; return out(`${st.kitman} tells you about ${pick(['the year the kit van broke down on the motorway', 'the superstar who refused to wear anything but one pair of socks', 'every manager he has outlasted'])}.`, 20); }
      case 'report': { const f = Comp.userFixtures(S.day, 1)[0]; const opp = f.h === u.club ? f.a : f.h; const oc = S.clubs[opp]; const star = oc ? oc.squad.map(id => S.players[id]).filter(Boolean).sort((a, b) => b.ca - a.ca)[0] : null; u.tact = clamp(u.tact + 2, 0, 100); return out(`${Comp.sideName(opp)}${oc ? ` play ${oc.mgr.form}` : ''}. ${star ? `Watch ${star.fn} ${star.ln}.` : ''} Tactical understanding up.`, 30); }
      case 'wonder': { const w = Object.values(S.players).filter(p => p.age <= 19 && p.pa >= 85).sort((a, b) => b.pa - a.pa)[0]; return out(w ? `"${w.fn} ${w.ln} at ${S.clubs[w.club] ? S.clubs[w.club].short : 'his club'}. Remember the name."` : '"Nobody special this year."', 15); }
      case 'ftask': return out(`${st.academy}: "${Player.overall() >= 60 ? 'You are close. Keep training like this and the first-team coach will call.' : 'Train well every day, play well on Saturdays. The first team is watching more than you think.'}"`, 15);
      case 'youthextra': Player.train('technical'); u.trust = clamp(u.trust + 1, 0, 100); fat(5); return out('Extra academy work. The coaches stayed too.', 90);
      case 'coachkids': u.attrs.leadership = Math.min(99, u.attrs.leadership + 0.2); u.rep += 1; return out('Thirty kids hanging on your every word.', 90);
      case 'watchkids': return out('You spotted a left-footed ten-year-old who will be special.', 60);
      case 'chat': { const r = Life.teammates().find(x => x.id === arg); const mem = r && r.mem && r.mem[0]; rel(arg, 2, null); return out(mem && S.day - mem.day < 30 ? `He brings up "${mem.text.toLowerCase()}".` : pick(['You talk about the weekend.', 'He asks about your family.', 'He complains about the manager\u2019s new drills.']), 15); }
      case 'banter': { const p = S.players[arg]; const ok = ['Joker', 'Easy-going'].includes(p.pers) || chance(0.6); rel(arg, ok ? 3 : -2, ok ? 'Good banter' : 'Banter that went too far'); return out(ok ? 'He gave as good as he got.' : 'He did not find it funny.', 10); }
      case 'inviteout': { const p = S.players[arg]; let c = S.chars.find(x => x.pid === arg); if (!c) { c = People.add('Footballer friend', { name: `${p.fn} ${p.ln}`.trim(), pid: arg, age: p.age, job: `team-mate at ${S.clubs[u.club].short}`, rel: Math.round((Life.teammates().find(x => x.id === arg) || { rel: 10 }).rel), single: false }); } const props = People.proposals(c.id); if (!props.length) return out('No free time this week.'); const pr = props[0]; return out(People.invite(c.id, pr.k, pr.day, pr.t), 5); }
      case 'askadvice': { rel(arg, 4, 'Asked for his advice'); grow(['composure', 'decisions'], 0.1); const n = (u.flags.askedAdvice = (u.flags.askedAdvice || 0) + 1); let s = 'He talked you through it.'; if (n >= 3 && !People.mentorFor()) { People.makeMentor(arg); s += ' He says he will keep an eye on you: he is your mentor now.'; } return out(s, 30); }
      case 'giveadvice': { rel(arg, 6, 'You gave him advice'); const p = S.players[arg]; if (p) p.ca = Math.min(p.pa, p.ca + 0.2); u.attrs.leadership = Math.min(99, u.attrs.leadership + 0.15); return out('He listened to every word.', 30); }
      case 'prank': { const ok = chance(0.55); rel(arg, ok ? 2 : -5, ok ? 'Got pranked by you' : 'A prank that went wrong'); Life.teamRelAll(ok ? 1 : 0); return out(ok ? 'Cling film on his car. The squad loved it.' : 'He was not in the mood. Awkward.', 15); }
      case 'play': return out('', 0, { action: 'match' });
      case 'signshirts': return out(Life.activity('signing', null, true), 60);
      case 'history': u.morale += 1; liked('club history'); return out('You stood in front of the photo of the last title-winning team for a long time.', 45);
      // town
      case 'coffee': Life.pay(-4, 'Coffee', 'Lifestyle'); u.morale += 1; liked('coffee'); return out('A flat white.', 15);
      case 'takeaway': Life.pay(-80, 'Coffees for the squad', 'Lifestyle'); Life.teamRelAll(1); d.coffees = 1; return out('You walked into training with a tray of coffees. Hero.', 20);
      case 'papers': { const n = S.news.slice(0, 3).map(x => x.head).join(' / '); return out(n ? `Headlines: ${n}` : 'A quiet news day.', 30); }
      case 'people': u.morale += 1; return out(pick(['A couple arguing about a parking ticket.', 'A man walking three identical dogs.', 'Kids in your shirt on the way to school.']), 30);
      case 'write': u.conf = clamp(u.conf + 1, 0, 100); return out('You wrote down three goals for the week.', 30);
      case 'eat': { evening(); const r = Life.activity('restaurant', null, true); d.ate = true; return out(r, t < H(16) ? 60 : 90); }
      case 'quiet': { evening(); const r = Life.activity('restaurant', 'quiet', true); d.ate = true; return out(r, 90); }
      case 'pubgym': if (d.did.lift) return out('You have done your gym work today.'); d.did.lift = 1; Player.train('gym'); if (u.fame >= 20) u.fans = clamp(u.fans + 0.5, 0, 100); return out('A session at the public gym. Three people asked for photos.', 60);
      case 'cardio': grow(['stamina'], 0.05); fat(4); return out('Five kilometres.', 45);
      case 'movie': return out(Life.activity('cinema', null, true), 135);
      case 'browse': liked('shopping'); u.morale = clamp(u.morale + 1, 0, 100); return out(loc === 'mall' && u.fame >= 25 && chance(0.3) ? 'Someone films you browsing. It ends up online.' : pick(['Nothing you need. Nice to look, though.', 'You try a few things on and leave empty-handed.', 'A shop assistant recognises you and gets flustered.']), 15);
      case 'buyc': { const c = CLOTHES.find(x => x.id === carg); Life.pay(-c.price, c.name, 'Lifestyle'); u.wardrobe.push(c.id); liked('shopping'); return out(`Bought: ${c.name}. It is in your wardrobe.`, 20); }
      case 'buyd': { const x = DECOR.find(y => y.id === carg); Life.pay(-x.price, x.name, 'Lifestyle'); if (x.slot === 'extra') u.decor.extra.push(x.id); else u.decor[x.slot] = x.id; return out(`Bought: ${x.name}. ${x.slot === 'extra' ? 'It is at home.' : 'Your home has changed.'}`, 20); }
      case 'buyl': return out(Life.buy(carg) || 'Bought.', 30);
      case 'fastfood': Life.pay(-15, 'Fast food', 'Lifestyle'); d.ate = true; u.morale += 1; if (d.junk) grow(['naturalFitness'], -0.03); d.junk = 1; return out('Burger and fries.', 30);
      case 'healthy': Life.pay(-18, 'Poke bowl', 'Lifestyle'); d.ate = true; return out('Salmon poke bowl.', 30);
      case 'drinks': return out(Life.activity('nightlife', null, true), 120);
      case 'water': u.morale += 2; return out('You danced, drank water and were home before 1am. Sensible.', 60);
      case 'dancef': u.morale += 3; fat(3); if (u.fame >= 30 && chance(0.25)) { u.fame += 0.2; return out('Someone filmed your dancing. It is online already.', 60); } return out('You danced until your shirt was soaked.', 60);
      case 'vipmeet': { spend(120); const met = chance(0.4) ? People.meetAt('club') : null; if (age >= 18) { const cel = pick(Data.CELEBS); Media.paparazzi({ kind: 'celeb', celeb: cel, venue: pick(Data.VENUES.nightlife) }); if (chance(0.15)) Story.celebLink(cel); } fat(8); return out(met ? `You swapped numbers with ${met.name} (${met.job}).` : 'Loud, glamorous, slightly empty.'); }
      case 'sit': u.morale += 2; fat(-2); return out('Twenty quiet minutes. Nobody recognised you. Bliss.', 30);
      case 'feed': u.morale += 1; return out('The ducks have no idea who you are.', 20);
      case 'kick': { u.fans = clamp(u.fans + 1, 0, 100); fat(2); let s = 'You played three-a-side with kids who could not believe it.'; if (u.fame >= 15 && chance(0.3)) { u.fame += 0.3; s += ' A parent filmed it. It is everywhere by tonight.'; } return out(s, 45); }
      case 'teach': u.attrs.leadership = Math.min(99, u.attrs.leadership + 0.05); return out('You showed them a step-over. They will practise it for a year.', 20);
      case 'jog': grow(['stamina'], 0.05); fat(5); return out('A run round the lake.', 45);
      case 'photo': return out('The light was perfect.' + hobbyUp('photography', 1), 60);
      case 'famtalk': { const c = S.chars.find(x => x.id === arg); Life.charMem(c, 'Visited and talked', 3); return out(`${c.name.split(' ')[0]} ${pick(['made tea and asked about everything', 'showed you old photos of you in your first kit', 'told you not to let it go to your head'])}.`, 30); }
      case 'famdinner': { evening(); return out(Life.activity('family', null, true), 120); }
      case 'famhelp': { const c = S.chars.find(x => x.id === arg); return out(Life.interact(c.id, 'help') || 'You helped.', 30); }
      case 'keep': { const p = S.plans.find(x => x.id === arg); evening(); return out(People.keep(p), People.KINDS[p.kind].dur, { close: 1 }); }
      case 'ftalk': return out(People.talk(arg, carg), 30);
      case 'shower': fat(-1); u.morale += 1; return out('A long hot shower.', 15);
      case 'icebath': d.did.ice = 1; fat(-4); return out('Twenty minutes in ice water. Your legs thank you, eventually.', 20);
      case 'lockchat': { const ms = matesHere(); const id = ms.length ? ms[Math.floor(PitchEngine.hash(S.day + 'lk' + t) * ms.length)] : null; if (id) rel(id, 1.5, 'banter in the locker room'); u.morale += 0.5; return out(id ? `Banter with ${S.players[id].fn || S.players[id].ln}. The room is loud and happy.` : 'The room is quiet today.', 15); }
      case 'lockfocus': u.conf = clamp((u.conf || 50) + 1, 0, 100); return out('Headphones on. Your own little world for ten minutes.', 10);
      case 'xshoot': d.did.shoot = 1; grow(['finishing', 'composure', 'longShots'], 0.04); fat(3); u.trust = clamp(u.trust + 0.2, 0, 100); return out('Forty shots from everywhere. The keeper was sick of you by the end.', 30);
      case 'xpens': d.did.pens = 1; grow(['penalties', 'composure'], 0.05); fat(1); return out(`Penalties: you scored ${7 + Math.floor(PitchEngine.hash(S.day + 'pen') * 4)} out of 10.`, 20);
      case 'xdrib': d.did.drib = 1; grow(['dribbling', 'ballControl', 'agility'], 0.04); fat(3); return out('In and out of the cones until it felt automatic.', 30);
      case 'xladder': d.did.ladder = 1; grow(['acceleration', 'balance', 'agility'], 0.03); fat(3); return out('Quick feet through the ladder, over the hurdles.', 20);
      case 'ptsession': Life.pay(-60, 'Personal trainer', 'Lifestyle'); if (!d.did.lift) { d.did.lift = 1; Player.train('gym'); } else grow(['stamina', 'strength'], 0.03); fat(4); return out('An hour with a trainer who has never trained a footballer before. He enjoyed it more than you.', 60);
      case 'ptchat': return out(pick2('pt' + t, ['"Sleep is the best supplement you will never pay for."', '"Hamstrings. Everyone forgets hamstrings."', '"Hydrate before you are thirsty."', '"Rest days are training days."']), 5);
      case 'spinc': grow(['stamina'], 0.05); fat(4); { const c = PitchEngine.hash(S.day + 'spin') < 0.35 ? People.meetAt('gym') : null; return out('Forty-five minutes of loud music and burning legs.' + (c ? ` You got talking to ${c.name} on the next bike.` : ''), 45); }
      case 'popcorn': Life.pay(-9, 'Cinema snacks', 'Lifestyle'); u.morale += 1; return out('A bucket of popcorn the size of your head.', 5);
      case 'phello': { d.seen['p' + arg] = 1; u.morale += 0.5; let s2 = passerReply(arg); if (!d.seen.strangerstreet && PitchEngine.hash(arg + 'num') < 0.25) { d.seen.strangerstreet = 1; const c = People.meetAt('street'); if (c) s2 += ` You swapped numbers: ${c.name}.`; } return out(s2, 5, { close: 1 }); }
      case 'pselfie': d.seen['p' + arg] = 1; u.fans = clamp(u.fans + 0.3, 0, 100); u.privacy = clamp(u.privacy - 0.5, 0, 100); return out('A selfie and a quick chat. They walk off grinning at their phone.', 5, { close: 1 });
      case 'psign': d.seen['p' + arg] = 1; u.fans = clamp(u.fans + 0.2, 0, 100); return out('You sign the back of a receipt. They will frame it.', 3, { close: 1 });
      case 'ptrick': d.seen['p' + arg] = 1; u.fans = clamp(u.fans + 0.3, 0, 100); return out('You flick the ball up and juggle it ten times. The kids scream.', 5, { close: 1 });
      case 'ppet': d.seen['p' + arg] = 1; u.morale += 1; return out('The dog rolls over for a belly rub. Best five minutes of the day.', 5, { close: 1 });
      case 'pwave': d.seen['p' + arg] = 1; return out('A wave and a smile, and on you go.', 0, { close: 1 });
      case 'selfie': d.seen['fan' + loc] = 1; u.fans = clamp(u.fans + 0.5, 0, 100); u.privacy = clamp(u.privacy - 1, 0, 100); return out('Selfie, chat, a happy fan.', 10, { close: 1 });
      case 'sign': d.seen['fan' + loc] = 1; u.fans = clamp(u.fans + 0.4, 0, 100); return out('Signed.', 5, { close: 1 });
      case 'decline': d.seen['fan' + loc] = 1; if (u.fame >= 40 && chance(0.15)) { u.rep -= 0.5; return out('They posted that you were rude. You were not, but still.', 0, { close: 1 }); } return out('They understood.', 0, { close: 1 });
      case 'hello': { d.seen['stranger' + loc] = 1; const c = People.meetAt(loc); return out(c ? `${c.name}, ${c.age}, ${c.job}. You swapped numbers.` : 'A nice chat about nothing.', 20, { close: 1 }); }
      case 'keepself': d.seen['stranger' + loc] = 1; return out('You keep your head down.', 0, { close: 1 });
    }
    return { text: '' };
  }

  /** Sleep: the day closes. Missed training, missed plans and the bed you sleep in all count. */
  /** Going to bed in town: the day is over. The rest happens in endOfDay, which Time.nextDay runs. */
  function sleep() { const d = today(); d.slept = true; d.sleptAt = d.t; }
  /** End of the day (run by Time.nextDay, whether or not you went out): training you skipped while out in town,
   *  how well you slept, plans and scenes you missed. */
  function endOfDay() {
    const u = S.user; People.ensure();
    const d = S.today && S.today.day === S.day ? S.today : null;
    if (d && d.inTown && isTrainingDay() && !d.trained && !u.inj && d.t > H(11) && u.club) {
      u.trust = clamp(u.trust - 6, 0, 100); Life.memo('manager', -6, 'Did not turn up for training');
      Inbox.add({ from: S.clubs[u.club] ? S.clubs[u.club].mgr.name + ' (Manager)' : 'Club', subj: 'Where were you?', body: 'You missed training today without telling anyone. That will be a fine, and it will not happen again.' });
      Life.pay(-Math.round((u.contract ? u.contract.wage : 500) * 0.5), 'Club fine: missed training', 'Fines');
      Director.log('missedTraining', 0);
    }
    if (d && d.slept) {
      const bed = DECOR.find(x => x.id === u.decor.bed); if (bed) u.fatigue = clamp(u.fatigue - bed.sleep, 0, 100);
      if (d.sleptAt > H(25)) { u.fatigue = clamp(u.fatigue + 5, 0, 100); }
    }
    People.endDay(); Director.endDay();
  }
  /** Favourite things, from what you actually do. */
  function favourites() { const L = (S.user && S.user.likes) || {}; return Object.entries(L).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k]) => k.replace('style:', '') ); }
  function styleOf() { const o = CLOTHES.find(c => c.id === (S.user.outfit || 'jeans')); return o ? o.style : 'Casual'; }

  return { LOC, CLOTHES, DECOR, HOBBIES, today, now, clockText, spend, late, isTrainingDay, kickoff, matchInfo, canEnter, staffOf, matesHere, spots, enter, options, choose, sleep, endOfDay, favourites, styleOf, lvl };
})();
