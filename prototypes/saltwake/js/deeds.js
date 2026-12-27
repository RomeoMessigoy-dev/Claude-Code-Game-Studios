/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake deeds: what a captain has done, counted while it happens and paid for in three steps. Also the book the numbers
   come from: how far, how often, with what, and how the captains of the Meridian fared. The pages that show it are in deedpage.js. */
'use strict';

const DEEDS = (() => {
  const SETS = {
      fight: ['Fighting', 'combo'],
      caps: ['Captains', 'finish'],
      land: ['Exploring', 'map'],
      sea: ['Sea', 'wheel'],
      folk: ['People', 'talk'],
    },
    COIN = [40, 200, 600],
    MILE = 32000, // a person is 34 high: twenty units to a stride's metre
    LEAGUE = 1000; // a crossing between neighbours is two to four of them
  const recs = g => Object.keys(g.boss).filter(b => b !== 'rival').map(b => g.boss[b]).concat(Object.values(g.flags.last || {})),
    done = (g, re) => {
      let n = 0;
      for (const k in g.done) if (g.done[k] && re.test(k)) n++;
      return n;
    },
    size = o => (o ? Object.keys(o).length : 0),
    // what somebody opened or dug up: camps, coves, arenas, caves, the sea floor and the crosses in the ground
    HID = /\.(chest\w*|dig\w*|cave|side)$|^reef\./;
  /* what the last step brings besides coin: pt a skill point, look something no tailor sells to just anybody, owe a piece of work
     the smith does for nothing, hp more health for good, title a name to go by */
  const PT = { pt: 1 },
    OWE = { owe: 1 };
  const D = (id, g, ic, n, d, at, f, w, p) => ({ id, g, ic, n, d, at, f, w, p });
  const LIST = [
    D('kills', 'fight', 'fists', 'Last One Standing', n => `Beat ${n} foes.`, [50, 250, 800], g => g.st.kills, PT, m => [`${m} beats number eight hundred`, '"I was six hundred and twelve," said a man on the quay, with some pride. He has had it put on a mug.']),
    D('parry', 'fight', 'guard', 'The Answer Is No', n => `Parry ${n} blows.`, [25, 100, 300], g => g.st.parry, OWE, m => ['Three hundred blows, all returned', `Asked what it is like to hit ${m}, a survivor thought for a while. "You do it," they said, "and then it turns out you did not."`]),
    D('perfect', 'fight', 'dodge', 'Where I Just Was', n => `Dodge at the last instant ${n} times.`, [25, 100, 300], g => g.st.perfect, OWE, m => ['Captain not where expected', `For the three hundredth time a blow has landed exactly where ${m} had been standing. The ground has asked for an apology.`]),
    D('air', 'fight', 'rise', 'Not Allowed Down', n => `Land ${n} blows on people who are in the air.`, [40, 200, 600], g => g.st.air, PT, m => ['Public asked to look up', `This paper advises against standing under anybody who is having a disagreement with ${m}.`]),
    D('combo', 'fight', 'combo', 'Without Drawing Breath', n => `Land ${n} blows in one go.`, [30, 100, 250], g => g.st.combo, { title: 'whirl' }, m => ['Two hundred and fifty blows, uninterrupted', `Somebody counted. They have asked not to be named. They are very tired, and so, presumably, is whoever ${m} was talking to.`]),
    D('arts', 'fight', 'atide', 'The Whole Book', n => `Use ${n} different techniques.`, [8, 20, 36], g => size(g.st.arts), PT, m => ['There is nothing left in the book', `${m} is said to have used all thirty-six techniques there are. Nine masters have written in. Six of them were polite.`]),
    D('styles', 'fight', 'swap', 'Nine Ways to Say It', n => `Reach mastery 6 in ${n === 1 ? 'a fighting style' : n + ' fighting styles'}.`, [1, 4, 9], g => Object.keys(STYLE).filter(k => (g.mast[k] | 0) >= 6).length, PT, m => ['Nine weapons, one person', `${m} has now been seen being good with every single one of them. "It is a bit much," said a smith.`]),
    D('pows', 'fight', 'shard', 'Everything That Rings', n => `Use ${n} different powers of the bell-shards.`, [6, 20, 40], g => size(g.st.pows), { title: 'carillon' }, m => ['Forty things that should not happen', `Witnesses describe fire, ice, a bear and a very large bird. All of them were ${m}.`]),
    D('racks', 'fight', 'blade', 'A Different One Every Day', n => `Hold ${n} different weapons.`, [10, 22, 40], g => size(g.got.w), OWE, m => ['Smith asks for a list', `"It would be quicker," said the smith at Cinderquay, "if ${m} told me which ones they have NOT had."`]),
    D('finish', 'fight', 'finish', 'The Last Word', n => `End it with a finisher ${n} times.`, [10, 50, 150], g => g.st.finish, OWE, m => ['"It was the way they walked up"', `One hundred and fifty people agree on very little except what it is like when ${m} has had enough.`]),

    D('caps', 'caps', 'crew', 'Every Name on the List', n => `Beat ${n} different captains.`, [3, 8, 15], g => g.st.captains, { look: 'admiral' }, m => ['There are no captains left', `Every captain on the Meridian has now been beaten by ${m}. Their guild meets on Thursday. It is expected to be quiet.`]),
    D('clean', 'caps', 'buckler', 'Not a Scratch', n => `Beat ${n === 1 ? 'a captain' : n + ' different captains'} without being touched.`, [1, 4, 10], g => recs(g).filter(r => r.clean).length, { look: 'laurel' }, m => ['Ten captains, not one bruise', `Doctors who examined ${m} afterwards found nothing whatever, and charged for it.`]),
    D('quick', 'caps', 'clock', 'Before the Tea Was Cold', n => `Beat ${n === 1 ? 'a captain' : n + ' different captains'} in under a minute.`, [1, 4, 10], g => recs(g).filter(r => r.best && r.best <= 60).length, OWE, m => ['Kettle still warm', `Spectators who had stepped out for a cup of tea report that it was over when they came back, and that ${m} had drunk the tea.`]),
    D('again', 'caps', 'turn', 'Old Friends', n => `Beat captains who have come back for more ${n === 1 ? 'once' : n + ' times'}.`, [1, 5, 15], g => recs(g).reduce((a, r) => a + Math.max(0, (r.beat | 0) - 1), 0), PT, m => ['Beaten, again', `"We send each other cards now," said one of the captains who keep going back to ${m}.`]),
    D('ways', 'caps', 'swap', 'Whatever Was to Hand', n => `Beat captains with ${n} different fighting styles.`, [2, 5, 9], g => new Set(recs(g).flatMap(r => r.by || [])).size, PT, m => ['Beaten nine ways', `Captains have now lost to ${m} against everything from a pair of shoes to an anchor. The guild is looking into the shoes.`]),
    D('last', 'caps', 'finish', 'Nothing Left to Teach', n => `Win ${n === 1 ? 'a last lesson' : n + ' last lessons'}.`, [1, 2, 4], g => Object.values(g.flags.last || {}).filter(r => r.beat).length, OWE, m => ['Four teachers, nothing left to say', `All four have been seen smiling. ${m} was asked what comes after the last lesson, and said: "Practice."`]),

    D('isles', 'land', 'map', 'Land Ho', n => `Set foot on ${n} islands.`, [4, 9, 15], g => g.st.isles, { title: 'everywhere' }, m => ['Somebody has been everywhere', `${m} has stood on all fifteen islands, including the one that is not there. The chart office would like a word.`]),
    D('tops', 'land', 'eye', 'Looking Down on Things', n => `Climb to ${n} lookouts.`, [3, 7, 12], g => done(g, /^top\./), { look: 'gull' }, m => ['Gulls accept new member', `After the twelfth lookout one of them is said to have simply gone home with ${m}.`]),
    D('land', 'land', 'sight', 'Worth the Walk', n => `See ${n} of the sights.`, [3, 7, 12], g => done(g, /^land\./), { title: 'sights' }, m => ['All twelve sights seen', `Asked which was the best of them, ${m} said "the one with the steps", which narrows it down to eleven.`]),
    D('sunk', 'land', 'dive', 'What the Sea Kept', n => `Bring up ${n} keepsakes from the sea floor.`, [6, 18, 36], g => done(g, /^sunk\./), { look: 'coral' }, m => ['The sea has nothing left to hide', `Thirty-six things that were lost are found. ${m} came up for the last time with something growing on their head.`]),
    D('dug', 'land', 'dig', 'Somebody Buried This', n => `Open ${n} chests, or dig up what somebody buried.`, [10, 45, 90], g => done(g, HID), { look: 'lamp' }, m => ['Meridian running out of ground', `${m} has now dug up most of what anybody ever buried. Several people have asked for theirs back.`]),
    D('verses', 'land', 'breath', 'Good Listener', n => `Read ${n} humming stones.`, [3, 7, 12], g => g.verses.length, { look: 'light' }, m => ['The stones have stopped humming', `Or perhaps they are humming something else. ${m} was seen walking home with a small light behind them.`]),
    D('whole', 'land', 'map', 'Every Last Corner', n => `See all there is to see on ${n === 1 ? 'an island' : n + ' islands'}.`, [1, 5, 12], g => FINDS.wholes(g), { title: 'welcome' }, m => ['Nothing left to hide from them', `Twelve islands have stamped the passport of ${m} from edge to edge. The office that prints the passports has been asked for a bigger one.`]),
    D('miles', 'land', 'kicks', 'Worn Boots', n => `Walk ${n} miles.`, [2, 10, 30], g => Math.floor((g.st.walk || 0) / MILE), PT, m => ['Thirty miles in the same boots', `Every cobbler between here and Toll has an opinion about ${m}. All of the opinions are about the left heel.`]),

    D('ships', 'sea', 'cannon', 'Down They Go', n => `Sink ${n} ships.`, [3, 12, 40], g => g.st.sunk, PT, m => ['Fish report new housing', `Forty hulls lie on the bottom with the compliments of ${m}. The rents are said to be reasonable.`]),
    D('board', 'sea', 'anchor', 'Mind If I Come Aboard', n => `Board ${n} ships.`, [2, 8, 20], g => g.st.boarded, { title: 'uninvited' }, m => ['Captain drops in, again', `"They wiped their feet," said a bosun of ${m}. "I will say that. They did wipe their feet."`]),
    D('leag', 'sea', 'ship', 'Salt in Everything', n => `Sail ${n} leagues.`, [40, 200, 600], g => Math.floor((g.st.sail || 0) / LEAGUE), { title: 'salted' }, m => ['Six hundred leagues, and back for supper', `The sea has asked ${m} whether they have considered buying it.`]),
    D('storm', 'sea', 'squall', 'It Is Only Weather', n => `Spend ${n === 1 ? 'a minute' : n + ' minutes'} under sail in storms.`, [1, 5, 12], g => Math.floor((g.st.storm || 0) / 60), { look: 'storm' }, m => ['Storm seeks shelter from captain', `A squall off the south coast is reported to have turned round when it saw whose ship it was. ${m} waved.`]),
    D('fish', 'sea', 'fish', 'The Ones That Did Not Get Away', n => `Land ${n} fish.`, [5, 25, 80], g => g.st.fish, { title: 'fish' }, m => ['Eighty fish, one rod', `Fish were not available for comment. ${m} was, at length.`]),
    D('kinds', 'sea', 'moon', 'One of Each', n => `Land ${n} different kinds of catch.`, [3, 6, 9], g => size(g.got.f), PT, m => ['Includes the boot', `${m} has now landed everything that can be landed, the boot among it. The crab has moved out. It says it could not relax.`]),
    D('flags', 'sea', 'flag', 'A Flag on It', n => `Hold ${n === 1 ? 'an island' : n + ' islands at once'}.`, [1, 3, 6], g => Object.values(g.isl).filter(i => i.own === 'player').length, { look: 'crown' }, m => ['Six harbours, one flag', `The Ledger calls it theft. The harbours call it Tuesday. ${m} has been given a crown, by a carpenter, as a joke, and has kept it.`]),

    D('quests', 'folk', 'quest', 'One More Thing', n => `See ${n} stories through.`, [5, 20, 45], g => g.st.quests, PT, m => ['"Could you just", say islands', `Forty-five times somebody has asked ${m} for one more thing. Forty-five times it has got done.`]),
    D('help', 'folk', 'heart', 'Somebody Should', n => `Help ${n} strangers.`, [3, 10, 25], g => g.st.helped, PT, m => ['Stranger helps twenty-fifth stranger', `"They were not even going my way," said the twenty-fifth. ${m} had gone before anybody could say thank you.`]),
    D('talk', 'folk', 'talk', 'On First-Name Terms', n => `Get to know ${n} people.`, [15, 50, 110], g => Object.values(g.npc).filter(q => q && q.met > 0).length, { title: 'street' }, m => ['Everybody knows somebody who knows them', `Walking down any street with ${m} now takes an hour and a half.`]),
    D('pets', 'folk', 'paw', 'Every Cat on the Meridian', n => `Say hello to ${n} animals.`, [3, 12, 30], g => g.st.pets, { look: 'daisy' }, m => ['Animals agree on something', `Sheep, hens, cats and one gull have all been seen being pleased about ${m}. The gull has asked us not to print this.`]),
    D('crew', 'folk', 'crew', 'Anywhere You Like', n => `Have ${n === 1 ? 'somebody' : n + ' people'} aboard who would follow you anywhere.`, [1, 4, 8], g => g.crew.filter(c => c.loy >= 80).length, { title: 'follow' }, m => ['Eight people, one idea', `Asked where they are going, the crew of ${m} said "with them", all at the same time, and then laughed about it.`]),
    D('games', 'folk', 'dice', 'Good Sport', n => `Win ${n} friendly matches, games and wagers.`, [3, 12, 40], g => g.st.games, PT, m => ['Do not play them for money', `Forty times now. The taverns have put up a drawing of ${m} with a line through it. The likeness is excellent.`]),
    D('defend', 'folk', 'wall', 'Not Tonight', n => `Stand with an island against a raid${n === 1 ? '' : `, ${n} times`}.`, [1, 3, 8], g => g.st.defended, { hp: 1 }, m => ['Harbour still standing, for the eighth time', `"We looked round and there was ${m}," said a baker. "So we stopped running. It seemed rude."`]),
  ];
  const BY = Object.fromEntries(LIST.map(q => [q.id, q]));
  /* what people say once the last step of one is behind you */
  const SAY = {
    kills: 'Eight hundred, somebody said. I said that cannot be right. They showed me the list. It has a second page.',
    parry: 'My lad has been practising that thing you do. Holding up a saucepan and looking bored. He is getting quite good at the second part.',
    perfect: 'I threw an apple core past you just now. You moved before I had finished being tempted.',
    air: 'You keep them up there, they say. In the air. My sister is a juggler and she wants to know who does your timing.',
    combo: 'Two hundred and fifty without stopping! I cannot say two hundred and fifty of ANYTHING without stopping.',
    arts: 'You know all of them? All thirty-six? I know two knots.',
    styles: 'What are you going to hit people with next? Is there anything left? We have a very good ladder.',
    pows: 'I heard you coming. We all did. The glasses heard you coming.',
    racks: 'Forty different weapons! I have had the same spoon since I was nine.',
    finish: 'They say it goes quiet, just before. That you walk up quite slowly. I would rather you did not show me.',
    caps: 'Every captain there is. So who are we supposed to be frightened of now? I had it all worked out.',
    clean: 'Not a mark on you. I walked into a door this morning.',
    quick: 'Under a minute, they say. It takes me longer to find my hat.',
    again: 'Is it true they come back just to see you? That is either very sad or very nice.',
    ways: 'You beat one of them with SHOES? I have been telling that one all week. Please say it is true.',
    last: 'All four of them taught you. And you beat all four of them. And they were PLEASED. I should like a job like that.',
    isles: 'What is it like, everywhere? Is it like here? ...I thought so.',
    tops: 'You have been up all the towers. Did you see my roof? Does it look all right from there? Be honest.',
    land: 'My mother always meant to see the sights. You might tell her about one. She likes the ones with water.',
    sunk: 'That ring you brought up. It was not mine. I only wanted to say that I hoped it was, for a moment. It was a good moment.',
    dug: 'If you happen to dig up a tin box with a blue lid, there is nothing in it. Nothing at all. Do not open it.',
    verses: 'You stand and listen to them. The stones. I walked past ours for forty years. I thought it was the drains.',
    whole: 'Twelve islands, every corner. And this corner? The one we are standing in? ...I only ask because I have never looked at it properly.',
    miles: 'You have walked here from WHERE? There are boats, you know. You have one.',
    ships: 'My cousin dives for scrap. He sends his thanks. He has bought a house.',
    board: 'You would knock, though, if it was a house? Yes? Good. I only wondered.',
    leag: 'You still walk as if the floor were moving. You know that? It is rather charming, on a floor.',
    storm: 'The barometer goes down when you go out and up again when you come home. I have been writing it down.',
    fish: 'The fish have started leaving when they see your ship. It is very bad for the rest of us.',
    kinds: 'You caught Old Forty? And you let go again? Or did it? ...Which of you let go?',
    flags: 'Six harbours! And you still carry your own bag.',
    quests: 'I was going to ask you something. No, no. You have done quite enough. ...It is only small.',
    help: 'You are the one who stops. When everybody else has seen something interesting on the other side of the road.',
    talk: 'You remember my name. Do you know how many people come through here? You even remember the GOAT’S name.',
    pets: 'The cat does not like anybody. She has been sitting at the window since you sailed. I am not hurt. I am a little hurt.',
    crew: 'I asked one of yours whether they would not rather stay. They laughed. Quite kindly. For quite a long time.',
    games: 'I am not playing you. I have a family. ...What are the stakes?',
    defend: 'When the bell goes now, the children look out of the window to see if it is you. It used to be under the bed.',
  };
  /* the names that go with some of them (js/data.js TITLES) */
  const NAMES = {
    whirl: ['Weather in a Coat', 'combo'],
    carillon: ['One-Person Carillon', 'pows'],
    everywhere: ['Been Everywhere', 'isles'],
    sights: ['Seen the Sights', 'land'],
    welcome: ['Welcome Anywhere', 'whole'],
    uninvited: ['The Uninvited', 'board'],
    salted: ['Salted Through', 'leag'],
    fish: ['Friend to No Fish', 'fish'],
    street: ['Known on Every Street', 'talk'],
    follow: ['Worth Following', 'crew'],
  };
  for (const k in NAMES) TITLES.push(['d_' + k, NAMES[k][0], `Finish the deed "${BY[NAMES[k][1]].n}".`, g => at(g, NAMES[k][1]) >= 3]);

  const at = (g, id) => (g.deeds && g.deeds[id]) | 0,
    points = g => LIST.reduce((n, q) => n + (q.w.pt && at(g, q.id) >= 3 ? 1 : 0), 0),
    steps = (g = G) => LIST.reduce((n, q) => n + Math.min(3, at(g, q.id)), 0);
  /* what no tailor sells to just anybody: from the last step of a deed, or from the head of a captain who has lost (b), who will
     have something to say (say) about seeing it again */
  const WEAR = {
    coral: { n: 'Coral crown', s: { hat: 'coral', hatC: '#e8735f' } },
    lamp: { n: 'Digger’s lamp', s: { hat: 'lamp', hatC: '#8a5a34' } },
    laurel: { n: 'Laurels', s: { hat: 'laurel', hatC: '#5f9a4a' } },
    daisy: { n: 'Daisy chain', s: { hat: 'daisies', hatC: '#fff6e0' } },
    crown: { n: 'Carpenter’s crown', s: { hat: 'crown' } },
    gull: { n: 'A gull of your own', s: { acc: 'gull' } },
    light: { n: 'A light that follows', s: { acc: 'mote' } },
    storm: { n: 'Storm cape', s: { cape: '#26315a', capeK: 'storm' } },
    admiral: { n: 'Admiral’s coat', s: { outfit: 'admiral', topC: '#26315a', top2: '#f3ead6' } },
    cap: { b: 'crake', n: 'Harbour cap', s: { hat: 'officer', hatC: '#1f4a50' }, say: ['That is my hat.', 'There is a fee for the hat. There is a LARGE fee for the hat.'] },
    horns: { b: 'tully', n: 'Ram’s horns', s: { hat: 'horns', hatC: '#e0d3b8' }, say: ['Ha! They suit you!', 'You know what it means, though, two rams in one field.'] },
    shade: { b: 'thrush', n: 'Lampshade', s: { hat: 'lampshade', hatC: '#e9a93a' }, say: ['Oh, my dear. You have it on, and there is no light in it.', 'Come here. I will see to that.'] },
    bell: { b: 'ringer', n: 'Bell helm', s: { hat: 'bell', hatC: '#c9a23c' }, say: ['A SECOND BELL.', 'THEN ONE OF US IS SLOW.'] },
    mask: { b: 'nobody', n: 'Nobody’s face', s: { hat: 'mask', hatC: '#e8e4da' }, say: ['So that is where I left it.', 'Keep it on. It will save time.'] },
  };
  /** Has the captain earned this one? */
  const look = k => (WEAR[k].b ? !!((G.boss[WEAR[k].b] || {}).beat) : LIST.some(q => q.w.look === k && at(G, q.id) >= 3)),
    /** Is this look wearing it? */
    worn = (L, k) => {
      const s = WEAR[k].s;
      return s.hat ? L.hat === s.hat : s.acc ? hasAcc(L, s.acc) : s.capeK ? !!L.cape && L.capeK === s.capeK : L.outfit === s.outfit;
    },
    /** What a captain says who sees their own hat on somebody else. */
    mine = b => (Object.values(WEAR).find((q, i) => q.b === b && worn(G.look, Object.keys(WEAR)[i])) || {}).say,
    /** How to come by it, in words: [what, how far along]. */
    how = k => {
      const b = WEAR[k].b;
      if (b) return (G.boss[b] || {}).met ? [`It belongs to ${BOSS[b].n}. Win it.`, ''] : ['It belongs to a captain you have not met.', ''];
      const q = LIST.find(o => o.w.look === k);
      return [`${q.n}: ${q.d(q.at[2])}`, `${fmt(Math.min(q.f(G) || 0, q.at[2]))} of ${fmt(q.at[2])}`];
    },
    /** What there is to be said about it in the street: one thing on one day by one person. */
    talk = i => {
      const L = LIST.filter(q => at(G, q.id) >= 3),
        q = L.length && L[(i * 7 + dayOf()) % L.length];
      return q ? ['deed' + q.id, SAY[q.id]] : null;
    },
    /** What the step after s of a deed pays: [icon, words]. */
    pays = (q, s) =>
      s < 2 ? ['coin', COIN[s] + ''] : q.w.pt ? ['star', 'A skill point'] : q.w.owe ? ['heavy', 'Free work at a smith'] : q.w.hp ? ['heart', 'More health'] : q.w.title ? ['news', NAMES[q.w.title][0]] : ['hat', WEAR[q.w.look].n];

  /* ---------- looking at the count ---------- */
  const queue = [];
  let wait = 0;
  /** One step further: the coin, whatever else there is, and somebody to tell you. */
  function reach(q, s, quiet) {
    G.deeds[q.id] = s + 1;
    giveCoin(COIN[s] / coinMul(), 1);
    if (s === 2) {
      if (q.w.owe) G.flags.smith = (G.flags.smith | 0) + 1;
      if (q.w.hp) {
        G.flags.hpUp = (G.flags.hpUp || 0) + 1;
        derive();
      }
      if (!quiet) {
        const [h, b] = q.p(G.name);
        addNews('story', { isl: hereIsl(), h, b });
      }
    }
    if (quiet) return;
    G.flags.dsNew = [...new Set([...(G.flags.dsNew || []), q.id])];
    // the same deed twice in a row is told once
    const i = queue.findIndex(o => o.q === q);
    if (i >= 0) queue[i].s = s;
    else queue.push({ q, s });
  }
  /** Once a second. Whoever arrives with half a life behind them is told about it in one sentence. */
  function check() {
    const first = !G.flags.deeds;
    let n = 0,
      c = 0;
    G.flags.deeds = 1;
    for (const q of LIST) {
      const have = q.f(G) || 0;
      for (let s = at(G, q.id); s < 3 && have >= q.at[s]; s++) {
        reach(q, s, first);
        n++;
        c += COIN[s];
      }
    }
    if (first && n) {
      const L = (G.flags.dsNew = LIST.filter(q => at(G, q.id)).map(q => q.id));
      toast(`${L.length} ${L.length === 1 ? 'deed' : 'deeds'} behind you already: ${fmt(c)} coin. Menu, Captain, Deeds`, 'big');
    }
    if (wait > 0) wait--;
    else if (queue.length && !(UI.hot > 0) && !fightOn() && !UI.blocking() && !UI.open && !$('toasts').firstChild) {
      const o = queue.shift();
      if (o.isl) UI.whole(o.isl);
      else UI.deed(o);
      wait = o.isl ? 4 : 2;
    }
  }

  /* ---------- the book ---------- */
  const was = { x: 0, y: 0, z: null };
  const add = (k, v = 1) => (G.st[k] = (G.st[k] || 0) + v);
  /** Every step, while nobody else is telling the story: how far, and through what. */
  function walk(dt) {
    const e = R.sail ? G.ship : R.p,
      d = hypot(e.x - was.x, e.y - was.y);
    if (was.z === (R.sail ? 'sea' : R.z) && d < (R.sail ? 9 : 24)) {
      if (R.sail) {
        add('sail', d);
        if (R.wx.k === 'storm' && R.wxAmt > 0.35 && G.ship.v > 20) add('storm', dt);
      } else add(typeAt(R.z, e.x, e.y) === T.DEEP || R.z.kind === 'reef' ? 'swim' : 'walk', d);
    }
    was.x = e.x;
    was.y = e.y;
    was.z = R.sail ? 'sea' : R.z;
  }
  /** The captain has landed a blow for d on v. */
  function hit(v, d, m) {
    const S = G.st;
    add('hits');
    add('dealt', d);
    if (v.z > 6) add('air');
    if (d > (S.best || 0)) {
      S.best = Math.round(d);
      S.bestBy = [R.moveNote && R.moveNote.t > 0.2 && (m.pw || R.p.st === 'art') ? R.moveNote.s : WEAPONS[curWepS().id].n, v.n || 'somebody'];
    }
    if (!m.pw && !R.bare) S.by[G.wk()] = (S.by[G.wk()] || 0) + 1;
  }
  /** Something used that can be collected: 'arts' or 'pows'. */
  const used = (k, id) => (G.st[k][id] = (G.st[k][id] || 0) + 1);
  /** A captain (or a teacher) has lost: how long it took, with what, and whether they got so much as a finger on you. */
  function beat(e) {
    const r = bossRec(e.bid),
      t = Math.round(e.clock || 0),
      k = R.p.form === 'bear' ? 'fists' : G.wk();
    e.was = r.best || 0;
    if (t > 3 && (!r.best || t < r.best)) r.best = t;
    if (R.untouched) r.clean = (r.clean || 0) + 1;
    r.by = r.by || [];
    if (!r.by.includes(k)) r.by.push(k);
    r.day = r.day || dayOf();
    r.last = dayOf();
    e.new = e.was && r.best < e.was ? r.best : 0;
  }
  const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  return { SETS, LIST, BY, COIN, MILE, LEAGUE, WEAR, SAY, at, points, steps, look, worn, mine, how, pays, talk, check, walk, hit, used, beat, clock, add, queue };
})();
