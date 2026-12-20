// PROTOTYPE - NOT FOR PRODUCTION
// Question: does moving and fighting as a sorcerer feel fluid and powerful enough that you want to keep going from Grade 4 toward Special Grade?
// Date: 2026-12-19
// lore.js — who the sorcerer is and who else lives in the world. The data: clans, inherited
// physical traits, the ten talent levels, the nine cursed energy and body stats, the technique
// database, and an original roster of people (mentors, students, rivals, professionals,
// townsfolk and bosses). The runtime: origins (random or custom), the stat effects the other
// systems read, relationships kept in the save, schedules in the world, training, spars,
// companions, missions, and boss arenas. Adding a person is one entry in PEOPLE.
'use strict';

const Lore = (() => {
  const api = {};

  // ---- talent: how fast a sorcerer grows, never how strong they start ------------------------
  // xp: XP multiplier. mastery: technique mastery per use. every: an extra stat point every N levels
  // (0 never). cap: the highest any stat can be trained. early: levels shaved off skill gates.
  const TALENTS = [
    { name: 'Ordinary', w: 12, xp: 0.8, mastery: 0.7, every: 0, cap: 6, early: 0, desc: 'Slow to learn. Every gain is earned twice over.' },
    { name: 'Below Average', w: 14, xp: 0.88, mastery: 0.8, every: 0, cap: 6, early: 0, desc: 'Needs more training than most.' },
    { name: 'Average', w: 24, xp: 1, mastery: 1, every: 6, cap: 7, early: 0, desc: 'A normal pace of growth.' },
    { name: 'Above Average', w: 18, xp: 1.08, mastery: 1.1, every: 5, cap: 7, early: 0, desc: 'Picks things up a little quicker.' },
    { name: 'Gifted', w: 12, xp: 1.16, mastery: 1.25, every: 4, cap: 8, early: 0, desc: 'Learns techniques faster and builds combat habits efficiently.' },
    { name: 'Talented', w: 9, xp: 1.25, mastery: 1.4, every: 3, cap: 8, early: 0, desc: 'Teachers notice. Growth comes easily.' },
    { name: 'Exceptional', w: 6, xp: 1.35, mastery: 1.6, every: 3, cap: 9, early: 1, desc: 'Reaches advanced skills a level early.' },
    { name: 'Genius', w: 3, xp: 1.45, mastery: 1.8, every: 2, cap: 9, early: 2, desc: 'Exceptional learning speed. Advanced skills open two levels early.' },
    { name: 'Prodigy', w: 1.5, xp: 1.55, mastery: 2, every: 2, cap: 10, early: 3, desc: 'Rare. Potential to reach the very top of every stat.' },
    { name: 'Once-in-a-Generation', w: 0.5, xp: 1.7, mastery: 2.4, every: 1, cap: 10, early: 4, desc: 'Almost never born. Two stat points every level and domain arts years early. Still dies to a curse it underestimates.' },
  ];

  // ---- the nine stats: 1 to 10, where 4 is an ordinary sorcerer ------------------------------
  const STATS = [
    { id: 'reserves', name: 'CE Reserves', short: 'RES', desc: 'How much cursed energy you hold: +15 max CE a point above 4.' },
    { id: 'output', name: 'CE Output', short: 'OUT', desc: 'How hard your technique lands: +6% technique damage a point.' },
    { id: 'control', name: 'CE Control', short: 'CTL', desc: 'Precision: +4 ms Crimson Spark window, +10% charge speed and +5% domain clash push a point.' },
    { id: 'efficiency', name: 'CE Efficiency', short: 'EFF', desc: 'Less waste: abilities and energy arts cost 5% less a point.' },
    { id: 'reinforce', name: 'Reinforcement', short: 'RNF', desc: 'Energy wrapped around the body: +3% strike damage and 3% less damage taken a point.' },
    { id: 'recovery', name: 'CE Recovery', short: 'REC', desc: 'Cursed energy returns 12% faster a point.' },
    { id: 'techEff', name: 'Technique Efficiency', short: 'TEC', desc: 'Abilities come back 4% sooner a point.' },
    { id: 'strength', name: 'Physical Strength', short: 'STR', desc: '+5% strike damage and +8 max HP a point.' },
    { id: 'agility', name: 'Physical Agility', short: 'AGI', desc: '+2.5% move and sprint speed a point.' },
  ];
  const STAT_IDS = STATS.map(s => s.id);

  // ---- special physical characteristics (inherited, separate from techniques) ----------------
  const TRAITS = {
    none: { name: 'None', rarity: 'Common', desc: 'No special physical characteristic.' },
    mirroreye: { name: 'Mirror Eye', rarity: 'Legendary', desc: 'Eyes that read cursed energy: abilities cost 20% less, Crimson Spark window +20 ms, and you see every foe\'s health.' },
    ironvow: { name: 'Iron Vow', rarity: 'Rare', desc: 'Born almost without cursed energy, the body pays instead: +35% strike damage, +20% speed, +40 HP, CE at 30%. Your innate technique becomes pure body arts, and sure-hits cannot find you.' },
    quickblood: { name: 'Quick Blood', rarity: 'Uncommon', desc: 'Wounds close on their own: out of combat you heal 1.5% of max HP a second.' },
    stonehide: { name: 'Stone Hide', rarity: 'Uncommon', desc: 'Dense, heavy flesh: you take 12% less damage.' },
    keensense: { name: 'Keen Senses', rarity: 'Rare', desc: 'A body restriction of the senses: cursed energy at 60%, but your senses are sharpened past human. Perfect dodge window +60 ms, +10% critical chance, +10% speed, Crimson Spark window +10 ms, and you see every foe\'s health. You keep your technique.' },
    zeroce: { name: 'Zero Energy', rarity: 'Legendary', desc: 'Not one drop of cursed energy. No cursed technique, no domain, no healing art: only body arts (Flash Step, Weapon Barrage, Chain Throw, Severing Strike). +60% strike damage, +28% speed, +70 HP, 10% less damage taken, and curses\' sure-hits cannot find you.' },
  };
  /** Traits that take away cursed energy: the innate technique becomes pure body arts. */
  const BODY_TRAITS = ['ironvow', 'zeroce'];
  api.BODY_TRAITS = BODY_TRAITS;

  // ---- the path you walk: good, neutral or evil. Chosen in the creator ---------------------------
  const PATHS = {
    good: { name: 'Sorcerer', tag: 'GOOD', col: '#8ad0ff', motto: 'Protect people. Exorcise curses.',
      desc: 'The school\'s side. Mentors like you more (+10), saving civilians pays 50% more and heals you, and curse users hunt you.' },
    neutral: { name: 'Freelancer', tag: 'NEUTRAL', col: '#c8c4d8', motto: 'Work for whoever pays.',
      desc: 'Nobody\'s side. Curses drop 30% more yen, shops sell for 15% less, and both curse users and sorcerer hunters leave you alone more often.' },
    evil: { name: 'Curse User', tag: 'EVIL', col: '#ff5a6a', motto: 'Power at any price.',
      desc: 'The other side. Weak curses ignore you until you strike, techniques hit 12% harder and every kill feeds you 4 CE. Mentors trust you less (-20), and sorcerer hunters come for you instead of curse users.' },
  };
  const PATH_IDS = ['good', 'neutral', 'evil'];
  api.PATHS = PATHS; api.PATH_IDS = PATH_IDS;
  /** The path of the current save; old saves are good. */
  api.path = () => (Prog.save && Prog.save.char.path) || 'good';

  // ---- clans: original houses. Inheritance and talent are separate rolls ---------------------
  // w: how often a random origin is born into it. inherit: the chance of a clan technique.
  // traits: chance of each physical trait. bonus: starting stat points. rel: -2 enemies to +2 allies.
  const CLANS = {
    none: { name: 'No Clan', house: 'Independent', rarity: 'Common', w: 46, col: '#9aa6c9', rep: 0, inherit: 0, pool: [], traits: { ironvow: 0.004, zeroce: 0.002, mirroreye: 0.002, keensense: 0.004, quickblood: 0.02, stonehide: 0.02 }, bonus: {}, rel: {},
      motto: 'Nobody expects anything of you.', desc: 'Born outside the old houses. No family name to live up to, no elders watching, no inheritance. Any technique is possible.' },
    tsukishiro: { name: 'Tsukishiro Clan', house: 'House of the White Moon', rarity: 'Legendary', w: 4, col: '#d8e8ff', rep: 40, inherit: 0.35, pool: ['sky', 'speech', 'ice'], traits: { mirroreye: 0.08 }, bonus: { control: 1, efficiency: 1 }, rel: { kurobane: -1, mikage: -2, ishigaki: 1, hanazono: 1 },
      motto: 'The moon sees every shadow.', desc: 'An ancient house of seers and barrier weavers, rich and proud. The rare Mirror Eye reads cursed energy like water. Most of the family inherits nothing at all.' },
    kurobane: { name: 'Kurobane Clan', house: 'House of the Black Feather', rarity: 'Rare', w: 9, col: '#5a5a74', rep: 25, inherit: 0.4, pool: ['blackbird', 'starrage', 'construction'], traits: { ironvow: 0.1, zeroce: 0.02, keensense: 0.06 }, bonus: { strength: 1, agility: 1 }, rel: { tsukishiro: -1, akagane: -1, mikage: -1 },
      motto: 'Feathers fall. Blades do not.', desc: 'A martial house that values strength above everything. A few are born almost without cursed energy and forge the body instead (Iron Vow). The rest are judged harshly.' },
    akagane: { name: 'Akagane Clan', house: 'House of Red Copper', rarity: 'Rare', w: 9, col: '#c0213a', rep: 20, inherit: 0.4, pool: ['blood', 'idle', 'strawdoll'], traits: { quickblood: 0.15 }, bonus: { recovery: 1, reinforce: 1 }, rel: { kurobane: -1, hanazono: 1, mikage: -2 },
      motto: 'What flows in us answers us.', desc: 'Keepers of the body arts: blood, flesh and binding. Traditional, proud and quick to judge outsiders. Heirs are chosen, not born.' },
    hanazono: { name: 'Hanazono Family', house: 'Temple of the Flower Garden', rarity: 'Uncommon', w: 12, col: '#f39bb6', rep: 15, inherit: 0.3, pool: ['ratio', 'speech', 'ice', 'plants', 'sound'], traits: {}, bonus: { recovery: 1, efficiency: 1 }, rel: { akagane: 1, tsukishiro: 1 },
      motto: 'Every root holds the hill.', desc: 'A temple family of healers and wardens. Gentle and patient, and better at mending than breaking. Friends with most of the old houses.' },
    ishigaki: { name: 'Ishigaki Family', house: 'Wardens of the Stone Wall', rarity: 'Uncommon', w: 12, col: '#a8946a', rep: 10, inherit: 0.3, pool: ['construction', 'starrage', 'boogie'], traits: { stonehide: 0.2 }, bonus: { reinforce: 1, reserves: 1 }, rel: { tsukishiro: 1 },
      motto: 'We do not move.', desc: 'Shrine guardians who hold the line so others can run. Thick-skinned in every sense, loyal to a fault.' },
    mikage: { name: 'Mikage Line', house: 'The Veiled Line', rarity: 'Rare', w: 8, col: '#7a5aa8', rep: -35, inherit: 0.35, pool: ['csm', 'idle', 'copy', 'rot'], traits: {}, bonus: { output: 1, reserves: 1 }, rel: { tsukishiro: -2, akagane: -2, kurobane: -1 },
      motto: 'The veil remembers.', desc: 'A bloodline once branded as curse users. Powerful, distrusted and watched by the higher-ups. Some sorcerers will not speak to you at all.' },
    // iteration 4: six more original houses
    kiriyama: { name: 'Kiriyama Clan', house: 'House of the Mist Valley', rarity: 'Uncommon', w: 7, col: '#9ab8c8', rep: 5, inherit: 0.3, pool: ['boogie', 'speech', 'copy', 'hair', 'luck'], traits: { quickblood: 0.08, keensense: 0.05 }, bonus: { agility: 1, control: 1 }, rel: { hoshikawa: -1, kagemori: 1 },
      motto: 'Where the mist goes, so do we.', desc: 'Tricksters and go-betweens from a valley that is never clear. They trade secrets with every house and belong to none of them.' },
    hoshikawa: { name: 'Hoshikawa Clan', house: 'House of the Star River', rarity: 'Legendary', w: 3, col: '#b8a8ff', rep: 35, inherit: 0.3, pool: ['projection', 'sky', 'limitless', 'gravity'], traits: { mirroreye: 0.05 }, bonus: { reserves: 1, output: 1 }, rel: { kiriyama: -1, tsukishiro: 1, onibi: -2 },
      motto: 'We were here before the river had a name.', desc: 'Astronomers and space-benders who read fate in the night sky. Their heirs are rare and frightening. Their elders rarely leave the observatory.' },
    kanegawa: { name: 'Kanegawa Clan', house: 'Smiths of the Iron River', rarity: 'Uncommon', w: 8, col: '#b07a4a', rep: 10, inherit: 0.35, pool: ['construction', 'strawdoll', 'ratio', 'earth'], traits: { stonehide: 0.12, ironvow: 0.03 }, bonus: { strength: 1, reinforce: 1 }, rel: { kurobane: 1, ishigaki: 1 },
      motto: 'Strike while it glows.', desc: 'The tool-makers. Half the cursed tools in the city passed through a Kanegawa forge. Strong arms, short tempers, fair prices.' },
    onibi: { name: 'Onibi Clan', house: 'House of the Demon Fire', rarity: 'Rare', w: 5, col: '#ff6a2a', rep: -10, inherit: 0.4, pool: ['flames', 'shrine', 'idle', 'burst'], traits: { quickblood: 0.1 }, bonus: { output: 1, strength: 1 }, rel: { hoshikawa: -2, hanazono: -1, mikage: 1 },
      motto: 'Burn bright. Burn out.', desc: 'A fierce mountain house that keeps fires no water puts out. Feared, a little wild, and quick to settle things with a duel.' },
    shirasagi: { name: 'Shirasagi Family', house: 'White Heron Shrine', rarity: 'Uncommon', w: 7, col: '#e8f0f8', rep: 20, inherit: 0.3, pool: ['sky', 'ice', 'speech', 'tides'], traits: {}, bonus: { efficiency: 1, recovery: 1 }, rel: { hanazono: 1, tsukishiro: 1, onibi: -1 },
      motto: 'Stand on one leg in the cold water and wait.', desc: 'Keepers of a lake shrine. Calm, precise and patient: they win long fights by never wasting a drop of energy.' },
    kagemori: { name: 'Kagemori Clan', house: 'House of the Shadow Wood', rarity: 'Rare', w: 5, col: '#3a4a3a', rep: 0, inherit: 0.4, pool: ['tenshadows', 'csm', 'blackbird', 'puppet', 'plants'], traits: { zeroce: 0.01 }, bonus: { techEff: 1, agility: 1 }, rel: { kiriyama: 1, tsukishiro: -1 },
      motto: 'Nothing in the forest walks alone.', desc: 'Beast-tamers and summoners from the deep woods. They bond with shikigami and curses alike, and trust animals more than people.' },
  };
  const CLAN_IDS = Object.keys(CLANS);
  // standing inside your own clan, from reputation you earn
  const STANDING = [[-999, 'Disgraced'], [0, 'Branch Member'], [30, 'Recognised'], [70, 'Elder\'s Favour'], [120, 'Heir Candidate']];

  // ---- the technique database: what the selection menus show --------------------------------
  const RARITY_W = { Common: 10, Uncommon: 6, Rare: 3, Legendary: 1 };
  const RARITY_COL = { Common: '#c8c4d8', Uncommon: '#6fc28a', Rare: '#5ab0ff', Legendary: '#ffd84f' };
  const TECH_INFO = {
    limitless: { rarity: 'Legendary', diff: 5, spec: 'Space control at range' }, shrine: { rarity: 'Legendary', diff: 4, spec: 'Ranged slashing and area denial' },
    copy: { rarity: 'Legendary', diff: 5, spec: 'Versatile, a guardian spirit' }, tenshadows: { rarity: 'Rare', diff: 4, spec: 'Summoner' },
    flames: { rarity: 'Rare', diff: 3, spec: 'Fire artillery' }, idle: { rarity: 'Rare', diff: 3, spec: 'Close-range soul strikes, summons' },
    csm: { rarity: 'Rare', diff: 4, spec: 'Summoner that absorbs curses' }, projection: { rarity: 'Rare', diff: 4, spec: 'Speed and frame-locking' },
    starrage: { rarity: 'Rare', diff: 3, spec: 'Added mass, heavy hitter' }, restriction: { rarity: 'Rare', diff: 2, spec: 'Pure body, no cursed energy' },
    divergent: { rarity: 'Uncommon', diff: 2, spec: 'Delayed double-impact brawler' }, blood: { rarity: 'Uncommon', diff: 3, spec: 'Ranged blood and self-buffs' },
    boogie: { rarity: 'Uncommon', diff: 4, spec: 'Swapping places, tricks' }, speech: { rarity: 'Uncommon', diff: 3, spec: 'Crowd control by command' },
    sky: { rarity: 'Uncommon', diff: 3, spec: 'Terrain control' }, ice: { rarity: 'Uncommon', diff: 2, spec: 'Freezing control' },
    strawdoll: { rarity: 'Common', diff: 2, spec: 'Resonance and ranged pins' }, ratio: { rarity: 'Common', diff: 2, spec: 'Weak points and crits' },
    construction: { rarity: 'Common', diff: 1, spec: 'Built tools at range' }, blackbird: { rarity: 'Common', diff: 2, spec: 'Crow swarm at range' },
    // iteration 5
    gravity: { rarity: 'Rare', diff: 4, spec: 'Weight control and juggles' }, plants: { rarity: 'Uncommon', diff: 3, spec: 'Seed traps, roots, healing' },
    tides: { rarity: 'Uncommon', diff: 2, spec: 'Knockback, soaking, frost set-up' }, rot: { rarity: 'Rare', diff: 4, spec: 'Armour-eating stacks and payoffs' },
    luck: { rarity: 'Legendary', diff: 5, spec: 'Odds, multipliers and jackpots' }, puppet: { rarity: 'Rare', diff: 3, spec: 'Fight through a puppet' },
    sound: { rarity: 'Uncommon', diff: 4, spec: 'Rhythm: cast on the beat' }, earth: { rarity: 'Common', diff: 2, spec: 'Walls, pillars, boulders' },
    hair: { rarity: 'Common', diff: 2, spec: 'Reach, binds, flight' }, burst: { rarity: 'Uncommon', diff: 3, spec: 'Health spent as explosive power' },
  };
  /** Skills the four categories hold: learnable arts, barriers, the innate technique, and the body. */
  const ARTS = {
    learnable: ['rct', 'bfsense', 'stillwater', 'flow', 'counter', 'finisher'],
    barriers: ['simpledomain', 'petalward', 'amplify', 'domain', 'domain2'],
  };

  // ---- people: an original roster -------------------------------------------------------------
  // role: mentor | student | rival | pro | townsfolk | boss. temper sets how they speak and warm up.
  // at: [hour from, hour to, place]: a mark in the overworld, or {x, y}. att: starting attitude.
  // train: the stat a mentor trains. teach: a skill they can pass on, at affinity teachAff.
  // spar: can be challenged to a duel. companion: can join you. mission: work they give.
  // boss: fights on sight, in an arena, with phases and a unique drop.
  const L = (hair, hairStyle, skin, eyes, outfit, acc, extra) => Object.assign({ hair, hairStyle, skin, eyes, outfit, acc }, extra || {});
  const PEOPLE = [
    // mentors
    { id: 'sou', name: 'Kirishima Sou', title: 'Close Combat Instructor', role: 'mentor', clan: 'none', tech: 'divergent', style: 'brawler', grade: 1, att: 10, temper: 'stern', voice: 0.7,
      look: L('#3b2a1c', 'buzz', '#c98d63', '#2a2a3a', 5, 'none', { build: 1.3, height: 1.1, face: 'stern', scar: 'chin' }), at: [[6, 18, 'training'], [18, 22, 'courtyard']],
      train: 'strength', teach: 'stillwater', teachAff: 40, spar: true, lines: ['Your guard drops when you get tired. Curses wait for that.', 'Strength is not muscle. It is not stopping.'] },
    { id: 'ume', name: 'Hanazono Ume', title: 'Temple Healer', role: 'mentor', clan: 'hanazono', tech: 'ratio', style: 'swift', grade: 2, att: 25, temper: 'kind', voice: 1.3,
      look: L('#f39bb6', 'bun', '#f6d4b4', '#4e9a54', 13, 'none', { face: 'soft' }), at: [[7, 19, 'schoolShrine']],
      train: 'recovery', teach: 'rct', teachAff: 45, lines: ['Rest is training too. Sit with me a moment.', 'Turning cursed energy into healing is like folding paper backwards. Patience.'] },
    { id: 'rei', name: 'Tsukishiro Rei', title: 'Heir of the White Moon', role: 'mentor', clan: 'tsukishiro', tech: 'sky', style: 'swift', grade: 0, att: -15, temper: 'cold', voice: 1.0,
      look: L('#f2f0ff', 'long', '#f6e4e4', '#b88aff', 11, 'none', { height: 1.1, build: 0.9, face: 'sharp' }), at: [[9, 17, 'courtyard'], [20, 24, 'cityShrine']],
      train: 'control', teach: 'simpledomain', teachAff: 55, spar: true, lines: ['You leak cursed energy like a cracked cup.', 'Control is the difference between a flood and a blade.'] },
    { id: 'gendo', name: 'Ishigaki Gendo', title: 'Old Warden', role: 'mentor', clan: 'ishigaki', tech: 'construction', style: 'brawler', grade: 1, att: 15, temper: 'stern', voice: 0.6,
      look: L('#e6e2ee', 'bun', '#c98d63', '#2a2a3a', 3, 'none', { build: 1.4, height: 1.05, face: 'tired', scar: 'nose' }), at: [[6, 20, 'forestShrine']],
      train: 'reinforce', teach: 'petalward', teachAff: 45, lines: ['A wall does not hit back. It simply stays.', 'The forest curses have been restless. Mind your feet.'] },
    { id: 'kaede', name: 'Akagane Kaede', title: 'The Matriarch\'s Blade', role: 'mentor', clan: 'akagane', tech: 'blood', style: 'blade', grade: 1, att: -5, temper: 'proud', voice: 1.2,
      look: L('#7a2a3a', 'ponytail', '#f6d4b4', '#c0392b', 13, 'none', { height: 1.05, face: 'sharp', scar: 'cheek' }), at: [[10, 18, 'park']],
      train: 'output', spar: true, lines: ['Power held back is power wasted.', 'The Akagane do not teach outsiders. I make exceptions for results.'] },
    { id: 'otowa', name: 'Professor Otowa', title: 'Technique Scholar', role: 'mentor', clan: 'none', tech: 'strawdoll', style: 'swift', grade: 2, att: 20, temper: 'cheerful', voice: 1.1,
      look: L('#9aa6c9', 'messy', '#e8b88f', '#5ad1ff', 6, 'glasses', { face: 'smile' }), at: [[8, 17, 'courtyard'], [17, 21, 'ramenStall']],
      train: 'techEff', lines: ['Every technique has a rhythm. Find yours and it stops fighting you.', 'Did you know abilities cool faster if you stop thinking of them as abilities? No? Me neither. Yet.'] },
    { id: 'banno', name: 'Coach Banno', title: 'Auxiliary Track Coach', role: 'mentor', clan: 'none', tech: 'restriction', style: 'swift', grade: 3, att: 20, temper: 'cheerful', voice: 0.9,
      look: L('#1b1a22', 'short', '#9a6440', '#2a2a3a', 15, 'headband', { build: 1.1, face: 'smile' }), at: [[6, 11, 'park'], [15, 19, 'training']],
      train: 'agility', lines: ['Laps! Curses do not wait for you to catch your breath!', 'Speed is just not being where the punch is.'] },
    { id: 'seno', name: 'Archivist Seno', title: 'Keeper of the Records', role: 'mentor', clan: 'mikage', tech: 'csm', style: 'swift', grade: 2, att: 5, temper: 'sly', voice: 0.8,
      look: L('#2e3f73', 'slick', '#d8b8c8', '#7a2a3a', 11, 'glasses', { build: 0.85, height: 1.1, face: 'tired' }), at: [[12, 23, 'station']],
      train: 'reserves', lines: ['The records say a lot of things. Most of them lies, carefully filed.', 'Reserves are a well. Dig it deeper and it never runs dry.'] },
    { id: 'tobi', name: 'Hermit Tobi', title: 'Monk of the Cursed District', role: 'mentor', clan: 'none', tech: 'speech', style: 'brawler', grade: 1, att: 0, temper: 'stern', voice: 0.65,
      look: L('#f4f0e0', 'buzz', '#e8b88f', '#2a2a3a', 3, 'none', { build: 0.85, face: 'tired', scar: 'cross' }), at: [[0, 24, 'cursedShrine']],
      train: 'efficiency', lines: ['Spend only what the moment asks. Nothing more.', 'I came here to be alone with the curses. They are better company than the higher-ups.'] },
    // students: rivals and friends
    { id: 'jin', name: 'Kurobane Jin', title: 'Black Feather Prodigy', role: 'rival', clan: 'kurobane', tech: 'blackbird', style: 'blade', grade: 2, att: -25, temper: 'proud', voice: 0.95,
      look: L('#1b1a22', 'spiky', '#f6d4b4', '#c0392b', 0, 'none', { build: 0.9, face: 'sharp' }), at: [[8, 17, 'training'], [17, 22, 'park']],
      spar: true, companion: true, lines: ['Out of my way. Some of us actually train.', 'A sorcerer without a house is a stray dog with a stick.'] },
    { id: 'mina', name: 'Asahi Mina', title: 'Second-Year Student', role: 'student', clan: 'none', tech: 'ice', style: 'swift', grade: 3, att: 25, temper: 'cheerful', voice: 1.35,
      look: L('#5ab0ff', 'bob', '#f6d4b4', '#5ad1ff', 0, 'none', { face: 'smile' }), at: [[8, 17, 'courtyard'], [17, 21, 'ramenStall']],
      spar: true, companion: true, lines: ['You are the new one! Want to patrol together some time?', 'I froze a curse solid yesterday. Then it thawed. Then I ran.'] },
    { id: 'oka', name: 'Tatsuya Oka', title: 'Hot-Blooded Brawler', role: 'rival', clan: 'none', tech: 'starrage', style: 'brawler', grade: 3, att: 5, temper: 'rival', voice: 0.85,
      look: L('#e07a2a', 'messy', '#e8b88f', '#3b2a1c', 2, 'bandage', { build: 1.25, face: 'smile', scar: 'cheek' }), at: [[8, 18, 'training'], [18, 23, 'station']],
      spar: true, companion: true, lines: ['Fight me! Right now! ...Or after lunch.', 'Mass times speed! That is all a punch is!'] },
    { id: 'yoru', name: 'Shinoda Yoru', title: 'Quiet Summoner', role: 'student', clan: 'mikage', tech: 'csm', style: 'swift', grade: 3, att: -5, temper: 'cold', voice: 1.0,
      look: L('#2e3f73', 'long', '#d8d4e4', '#b88aff', 12, 'mask', { build: 0.85, face: 'tired' }), at: [[9, 17, 'schoolShrine'], [21, 26, 'park']],
      spar: true, companion: true, lines: ['...', 'The curses I swallow taste like whatever made them.'] },
    { id: 'sei', name: 'Akagane Sei', title: 'Red Copper Heir', role: 'rival', clan: 'akagane', tech: 'blood', style: 'swift', grade: 2, att: -20, temper: 'proud', voice: 1.05,
      look: L('#c0392b', 'slick', '#f6d4b4', '#c0392b', 1, 'none', { height: 1.05, face: 'sharp' }), at: [[9, 18, 'courtyard']],
      spar: true, lines: ['You may address me when you have a grade worth mentioning.', 'My blood is older than this school.'] },
    { id: 'rin', name: 'Hoshi Rin', title: 'Moon-House Cousin', role: 'student', clan: 'tsukishiro', tech: 'speech', style: 'swift', grade: 3, att: 15, temper: 'kind', voice: 1.25,
      look: L('#d8e8ff', 'ponytail', '#f6d4b4', '#5ad1ff', 12, 'scarf', { face: 'soft' }), at: [[8, 16, 'schoolShrine'], [16, 20, 'catOwner']],
      spar: true, companion: true, lines: ['Cousin Rei expects a lot. I mostly expect lunch.', 'My words hurt me as much as them. So I choose them carefully.'] },
    { id: 'taro', name: 'Ishigaki Taro', title: 'Gentle Giant', role: 'student', clan: 'ishigaki', tech: 'starrage', style: 'brawler', grade: 3, att: 20, temper: 'kind', voice: 0.6,
      look: L('#3b2a1c', 'short', '#c98d63', '#2a2a3a', 15, 'none', { build: 1.5, height: 1.25, face: 'smile' }), at: [[7, 17, 'training'], [17, 21, 'ramenStall']],
      spar: true, companion: true, lines: ['I will stand in front. You hit things.', 'Grandpa Gendo says I am a wall. I think I am more of a fence.'] },
    { id: 'kuu', name: 'Mikage Kuu', title: 'Exchange Student', role: 'rival', clan: 'mikage', tech: 'idle', style: 'swift', grade: 2, att: -10, temper: 'sly', voice: 1.15,
      look: L('#9aa6c9', 'undercut', '#d8d4e4', '#5ad1ff', 14, 'earring', { face: 'smile', scar: 'left eye' }), at: [[10, 20, 'station'], [20, 27, 'cityShrine']],
      spar: true, lines: ['Everyone says my family are curse users. Only some of us.', 'Want to see what a soul looks like up close?'] },
    // professionals and allies
    { id: 'iwasaki', name: 'Kanade Iwasaki', title: 'Grade 1 Sorcerer', role: 'pro', clan: 'none', tech: 'ratio', style: 'blade', grade: 1, att: 10, temper: 'stern', voice: 0.85,
      look: L('#1b1a22', 'slick', '#f6d4b4', '#3b2a1c', 11, 'glasses', { height: 1.1, face: 'tired' }), at: [[9, 17, 'cityShrine'], [17, 20, 'station']],
      spar: true, mission: { name: 'Hospital Sweep', text: 'Exorcise curses at the Abandoned Hospital (x8)', n: 8, region: 'HOSPITAL', reward: { xp: 700, yen: 4000 }, aff: 15 },
      lines: ['Overtime is a curse of its own.', 'The hospital ruins are crawling. I need someone who can count to eight.'] },
    { id: 'fujiwara', name: 'Fujiwara Masa', title: 'Assistant Manager', role: 'pro', clan: 'none', tech: 'construction', style: 'blade', grade: 4, att: 20, temper: 'kind', voice: 0.95,
      look: L('#3b2a1c', 'short', '#e8b88f', '#2a2a3a', 11, 'glasses', { build: 0.9, face: 'tired' }), at: [[7, 19, 'schoolSpawn']],
      mission: { name: 'Station Patrol', text: 'Exorcise curses around Station Square (x10)', n: 10, region: 'STATION', reward: { xp: 400, yen: 2500 }, aff: 12 },
      lines: ['I drive you there, you exorcise, I fill in the forms. Teamwork.', 'Please do not break any more vending machines.'] },
    { id: 'yuzuki', name: 'Sister Yuzuki', title: 'Wandering Nun', role: 'pro', clan: 'hanazono', tech: 'speech', style: 'swift', grade: 2, att: 10, temper: 'kind', voice: 1.2,
      look: L('#1b1a22', 'long', '#f6d4b4', '#2a2a3a', 13, 'none', { face: 'soft' }), at: [[6, 12, 'park'], [12, 18, 'catOwner']],
      companion: true, mission: { name: 'Quiet Streets', text: 'Exorcise curses in the Neighbourhood (x8)', n: 8, region: 'HOMES', reward: { xp: 350, yen: 1500, item: 'charm' }, aff: 15 },
      lines: ['Fear grows curses the way rain grows weeds.', 'Walk with me a while. The houses here have bad dreams.'] },
    { id: 'daigo', name: 'Moriyama Daigo', title: 'Freelance Blade', role: 'pro', clan: 'none', tech: 'projection', style: 'blade', grade: 1, att: -15, temper: 'cold', voice: 0.75,
      look: L('#3b2a1c', 'long', '#e8b88f', '#4e9a54', 14, 'none', { height: 1.1, build: 1.1, face: 'stern', scar: 'left eye' }), at: [[18, 30, 'station']],
      spar: true, companion: true, mission: { name: 'Cursed District Contract', text: 'Exorcise curses in the Cursed District (x10)', n: 10, region: 'CURSED', reward: { xp: 1400, yen: 9000 }, aff: 20 },
      lines: ['The school pays in pride. I get paid in yen.', 'I work alone. Usually.'] },
    { id: 'eiko', name: 'Tanabe Eiko', title: 'Information Broker', role: 'pro', clan: 'none', tech: 'strawdoll', style: 'swift', grade: 3, att: 0, temper: 'sly', voice: 1.25,
      look: L('#c8b26a', 'bob', '#f6d4b4', '#e8b84a', 14, 'earring', { face: 'smile' }), at: [[11, 23, 'ramenStall']],
      mission: { name: 'Forest Rumours', text: 'Exorcise curses in the forest (x8)', n: 8, region: 'FOREST', reward: { xp: 500, yen: 3000, item: 'coin' }, aff: 15 },
      lines: ['Everything has a price. Gossip is cheap. Truth costs extra.', 'I hear things. Mostly screaming. Sometimes useful things.'] },
    { id: 'hyodo', name: 'Captain Hyodo', title: 'Grade 1, Western Branch', role: 'pro', clan: 'kurobane', tech: 'construction', style: 'brawler', grade: 1, att: -5, temper: 'stern', voice: 0.7,
      look: L('#5a5a74', 'buzz', '#e8b88f', '#2a2a3a', 5, 'none', { build: 1.35, height: 1.15, face: 'stern', scar: 'cross' }), at: [[10, 16, 'cityShrine']],
      spar: true, lines: ['Western Branch does not coddle. Neither do I.', 'You fight like you have something to prove. Good. Prove it.'] },
    { id: 'nagi', name: 'Sakuraba Nagi', title: 'Special Grade Sorcerer', role: 'pro', clan: 'none', tech: 'copy', style: 'blade', grade: 0, att: 0, temper: 'cheerful', voice: 1.0, minLevel: 12,
      look: L('#c8a040', 'ponytail', '#e8b88f', '#e8b84a', 11, 'earring', { height: 1.15, build: 0.95, face: 'smile' }), at: [[20, 28, 'park']],
      spar: true, companion: true, lines: ['Oh! You can see me? That is a good sign.', 'The strongest are lonely. I am working on it.'] },
    // townsfolk
    { id: 'tokuda', name: 'Old Man Tokuda', title: 'Baker', role: 'townsfolk', clan: 'none', grade: 4, att: 15, temper: 'kind', voice: 0.7,
      look: L('#e6e2ee', 'buzz', '#e8b88f', '#2a2a3a', 7, 'glasses', { build: 1.2, face: 'smile' }), at: [[5, 14, 'station']],
      lines: ['Fresh melon bread! Exorcists eat free on Tuesdays. Today is not Tuesday.', 'My shop has been quiet since you started patrolling. Thank you.'] },
    { id: 'maeda', name: 'Nurse Maeda', title: 'Night-Shift Nurse', role: 'townsfolk', clan: 'none', grade: 4, att: 10, temper: 'kind', voice: 1.2,
      look: L('#3b2a1c', 'bun', '#f6d4b4', '#2a2a3a', 1, 'none', { face: 'tired' }), at: [[9, 18, 'park']],
      lines: ['The old hospital? I worked there before it closed. Do not go at night.', 'Eat something green once in a while, sorcerer.'] },
    { id: 'shota', name: 'Shota', title: 'Neighbourhood Kid', role: 'townsfolk', clan: 'none', grade: 4, att: 30, temper: 'cheerful', voice: 1.6,
      look: L('#1b1a22', 'spiky', '#c98d63', '#2a2a3a', 15, 'none', { height: 0.75, build: 0.85, face: 'smile' }), at: [[8, 14, 'catOwner'], [15, 19, 'park']],
      mission: { name: 'Monster Under the Bridge', text: 'Exorcise curses by the river (x6)', n: 6, region: 'RIVER', reward: { xp: 250, yen: 600, items: { onigiri: 3 } }, aff: 20 },
      lines: ['Are you a ninja? You look like a ninja.', 'There is a monster by the river! Mum says I am making it up!'] },
    { id: 'lea', name: 'Lea the Busker', title: 'Street Musician', role: 'townsfolk', clan: 'none', grade: 4, att: 10, temper: 'cheerful', voice: 1.3,
      look: L('#e07a2a', 'long', '#f6d4b4', '#4e9a54', 14, 'scarf', { face: 'smile' }), at: [[16, 23, 'station']],
      lines: ['This one is called "Train Delayed Again". It is in a minor key.', 'Weird things stop listening to my music when you walk by.'] },
    { id: 'kuroki', name: 'Mrs. Kuroki', title: 'Retired Sorcerer', role: 'townsfolk', clan: 'kurobane', grade: 2, att: 5, temper: 'stern', voice: 1.1,
      look: L('#9aa6c9', 'bun', '#f6d4b4', '#2a2a3a', 8, 'glasses', { face: 'tired', scar: 'cheek' }), at: [[7, 18, 'catOwner']],
      lines: ['I left the Black Feather house at nineteen. Best day of my life.', 'Keep your knees bent. Old advice, still true.'] },
    // bosses: original curses and curse users
    { id: 'bride', name: 'The Hollow Bride', title: 'GRADE 1 CURSE - ABANDONED HOSPITAL', role: 'boss', clan: 'none', tech: 'ice', style: 'swift', grade: 1, temper: 'hostile', voice: 1.4, minLevel: 6,
      look: L('#f2f0ff', 'long', '#e8eef8', '#5ad1ff', 1, 'mask', { height: 1.2, build: 0.8, face: 'tired' }), at: [[19, 30, 'hospital']],
      boss: { hp: 2400, dmg: 16, speed: 4.2, xp: 1100, yen: 7000, drop: 'veil', phases: [1, 0.6, 0.3], domain: true },
      lines: ['The ceremony is starting. You will stay. Everyone stays.'] },
    { id: 'moths', name: 'Mother of Moths', title: 'GRADE 1 CURSE - DEEP FOREST', role: 'boss', clan: 'none', grade: 1, temper: 'hostile', minLevel: 5,
      at: [[18, 30, { x: 20, y: 66 }]], boss: { hp: 2000, dmg: 15, speed: 3.4, xp: 900, yen: 5000, drop: 'mothwing', draw: 'spitter', phases: [1, 0.6, 0.3], summons: 'flyhead' },
      lines: ['(Wings. Thousands of wings, and something huge beneath them.)'] },
    { id: 'reiji', name: 'Kanzaki Reiji', title: 'THE LEDGER MAN - CURSE USER', role: 'boss', clan: 'mikage', tech: 'strawdoll', style: 'blade', grade: 1, temper: 'hostile', voice: 0.8, minLevel: 8,
      look: L('#1b1a22', 'slick', '#e8d8d0', '#c0392b', 11, 'glasses', { height: 1.1, build: 0.9, face: 'sharp', scar: 'chin' }), at: [[22, 29, 'station']],
      boss: { hp: 2300, dmg: 17, speed: 4.8, xp: 1200, yen: 9000, drop: 'ledger', phases: [1, 0.55] },
      lines: ['Your name is in my ledger, sorcerer. Every debt gets paid.'] },
    { id: 'clock', name: 'Oni of the Stopped Clock', title: 'GRADE 1 CURSE - TOKYO', role: 'boss', clan: 'none', grade: 1, temper: 'hostile', minLevel: 7,
      at: [[0, 5, 'cityShrine']], boss: { hp: 2600, dmg: 18, speed: 3.0, xp: 1200, yen: 8000, drop: 'clockhand', draw: 'grinner', phases: [1, 0.6, 0.3], summons: 'crawler' },
      lines: ['(Every clock in the street has stopped at the same minute.)'] },
    { id: 'choir', name: 'The Ember Choir', title: 'SPECIAL GRADE CURSE - VOLCANO RUINS', role: 'boss', clan: 'none', tech: 'flames', style: 'brawler', grade: 0, temper: 'hostile', voice: 0.7, minLevel: 16,
      look: L('#f07a2a', 'spiky', '#2a201e', '#ffd84f', 5, 'freckles', { height: 1.15, build: 1.2, face: 'sharp' }), at: [[0, 30, { x: 104, y: 110 }]],
      boss: { hp: 4200, dmg: 22, speed: 4.4, xp: 2600, yen: 15000, drop: 'emberheart', phases: [1, 0.66, 0.33], domain: true },
      lines: ['Sing with us. Everyone sings in the end.'] },
    { id: 'prince', name: 'The Drowned Prince', title: 'GRADE 1 CURSE - RIVERSIDE', role: 'boss', clan: 'none', grade: 1, temper: 'hostile', minLevel: 4,
      at: [[20, 30, { x: 47, y: 36 }]], boss: { hp: 1800, dmg: 14, speed: 4.6, xp: 800, yen: 4500, drop: 'crown', draw: 'lanky', phases: [1, 0.5], summons: 'spitter' },
      lines: ['(Wet footprints come up out of the river. They stop right behind you.)'] },
    { id: 'rokuro', name: 'Rokuro the Sewing Hand', title: 'SPECIAL GRADE CURSE - CURSED DISTRICT', role: 'boss', clan: 'none', grade: 0, temper: 'hostile', minLevel: 13,
      at: [[0, 30, { x: 94, y: 80 }]], boss: { hp: 3600, dmg: 20, speed: 3.6, xp: 2200, yen: 12000, drop: 'needle', draw: 'sentry', phases: [1, 0.6, 0.3], summons: 'transfigured' },
      lines: ['(Threads run from every doorway to something stitched together in the dark.)'] },
    { id: 'hisame', name: 'Hisame', title: 'CULT LEADER - CURSE USER', role: 'boss', clan: 'mikage', tech: 'csm', style: 'brawler', grade: 1, temper: 'hostile', voice: 0.9, minLevel: 11,
      look: L('#7a2a3a', 'long', '#d8b8c8', '#c0392b', 3, 'none', { height: 1.05, face: 'smile' }), at: [[18, 30, { x: 102, y: 66 }]],
      boss: { hp: 3000, dmg: 18, speed: 4.4, xp: 1700, yen: 11000, drop: 'cultmask', phases: [1, 0.6, 0.3], domain: true },
      lines: ['Curses are honest. People are the lie. Come, let me show you.'] },
    { id: 'amagi', name: 'Amagi Sen', title: 'THE FALLEN STAR - ROGUE SPECIAL GRADE', role: 'boss', clan: 'tsukishiro', tech: 'tenshadows', style: 'blade', grade: 0, temper: 'hostile', voice: 0.85, minLevel: 20,
      look: L('#2e3f73', 'long', '#f6d4b4', '#b88aff', 12, 'none', { height: 1.15, face: 'stern', scar: 'left eye' }), at: [[20, 30, 'lair']],
      boss: { hp: 5200, dmg: 24, speed: 5.2, xp: 4000, yen: 25000, drop: 'starshard', phases: [1, 0.66, 0.33], domain: true, dodgy: 0.35 },
      lines: ['The White Moon threw me out. I kept their sight. Let me show you what it sees.'] },
  ];
  const BY_ID = {}; for (const p of PEOPLE) BY_ID[p.id] = p;

  // unique rewards the bosses drop
  Object.assign(ITEMS, {
    veil: { name: 'Bride\'s Veil', slot: 'accessory', price: 0, ce: 25, def: 2, desc: 'From the Hollow Bride. +25 CE, +2 defence.' },
    mothwing: { name: 'Moth-Wing Charm', slot: 'accessory', price: 0, speed: 0.06, ceRegen: 1, desc: 'From the Mother of Moths. +6% speed, +1 CE regen.' },
    ledger: { name: 'Red Ledger', slot: 'accessory', price: 0, crit: 0.1, yen: 0.2, desc: 'From Kanzaki Reiji. +10% crit, +20% yen.' },
    clockhand: { name: 'Stopped Hand', slot: 'weapon', price: 0, atk: 12, kind: 'spear', desc: 'A clock hand the length of a spear. +12 attack.' },
    emberheart: { name: 'Ember Heart', slot: 'accessory', price: 0, hp: 50, ceRegen: 1.5, desc: 'Still warm. +50 HP, +1.5 CE regen.' },
    crown: { name: 'Drowned Crown', slot: 'accessory', price: 0, ce: 35, def: 3, desc: 'Drips forever. +35 CE, +3 defence.' },
    needle: { name: 'Sewing Needle', slot: 'weapon', price: 0, atk: 15, kind: 'katana', pierce: true, desc: 'Rokuro\'s needle. Ignores defence. +15 attack.' },
    cultmask: { name: 'Cult Mask', slot: 'accessory', price: 0, ce: 50, crit: 0.04, desc: 'Hisame\'s mask. +50 CE, +4% crit.' },
    starshard: { name: 'Fallen Star Shard', slot: 'accessory', price: 0, ce: 30, bf: 0.02, crit: 0.06, desc: 'Amagi\'s last light. +30 CE, Crimson Spark +0.02 s, +6% crit.' },
    clanseal: { name: 'Clan Seal', slot: 'accessory', price: 0, ce: 20, hp: 20, desc: 'Your house\'s seal, given for service. +20 CE, +20 HP.' },
  });
  // arts taught only by mentors (never bought with points)
  SKILLS.push(
    { id: 'stillwater', branch: 'body', name: 'Still Water Stance', cost: 0, teach: 'sou', desc: 'While blocking, a foe that steps within reach is cut by an automatic draw strike (4 CE).' },
    { id: 'petalward', branch: 'energy', name: 'Petal Ward', cost: 0, teach: 'gendo', desc: 'Inside an enemy domain, a ward of petals takes 70% of each sure-hit, draining CE. No need to block.' },
  );

  // every person who can fight gets an enemy entry: a boss, a sparring version, and a companion
  const GRADE_HP = [3400, 2200, 1500, 950, 650], GRADE_DMG = [22, 17, 14, 11, 9];
  function lookOf(p) { return Object.assign({ traits: { height: p.look.height || 1 } }, p.look); }
  for (const p of PEOPLE) {
    if (p.boss) {
      const b = p.boss, human = !b.draw;
      ENEMIES['p_' + p.id] = { name: p.name, title: p.title, grade: p.grade, hp: b.hp, dmg: b.dmg, speed: b.speed, xp: b.xp, yen: b.yen, draw: b.draw || 'human', ai: 'boss',
        size: human ? 0.34 : 0.9, poise: human ? 3 : 6, boss: true, music: 'boss', look: human ? lookOf(p) : null, style: p.style, tech: p.tech, phases: b.phases,
        domain: b.domain && p.tech && Tech.TECHS[p.tech] ? Tech.TECHS[p.tech].domain : undefined, noDomain: !b.domain, summons: b.summons, dodgy: b.dodgy,
        moves: human ? undefined : ENEMIES.fingerbearer.moves, person: p.id };
    }
    if (p.spar || p.companion) {
      const g = p.grade;
      const base = { name: p.name, grade: g, hp: GRADE_HP[g], dmg: GRADE_DMG[g], speed: 4.6, xp: Math.round(GRADE_HP[g] / 3), yen: 0, draw: 'human', size: 0.32, poise: 2,
        look: lookOf(p), style: p.style, tech: p.tech, person: p.id };
      if (p.spar) ENEMIES['d_' + p.id] = Object.assign({}, base, { title: 'SPARRING MATCH', ai: 'boss', boss: true, music: 'battle', phases: [1, 0.5], noDomain: true, dodgy: 0.25 });
      if (p.companion) ENEMIES['c_' + p.id] = Object.assign({}, base, { hp: Math.round(GRADE_HP[g] * 0.35), dmg: GRADE_DMG[g] * 0.7, ai: 'sorcerer' });
    }
  }

  // ---- origins ----------------------------------------------------------------------------------
  function weighted(list, wf) { let tot = 0; for (const x of list) tot += wf(x); let r = rng() * tot; for (const x of list) { r -= wf(x); if (r <= 0) return x; } return list[list.length - 1]; }
  /** Every innate technique a sorcerer can be born with (not the body arts of Iron Vow). */
  const techIds = () => Object.keys(Tech.TECHS).filter(k => k !== 'restriction');
  api.techIds = techIds;
  /** Roll an innate technique for a clan: maybe the clan's own, else any by rarity. */
  function rollTech(clan, trait) {
    if (BODY_TRAITS.includes(trait)) return 'restriction';
    const C = CLANS[clan];
    if (C.pool.length && rng() < C.inherit) return C.pool[Math.floor(rng() * C.pool.length)];
    return weighted(techIds(), k => RARITY_W[(TECH_INFO[k] || {}).rarity || 'Common']);
  }
  function rollTrait(clan) { const tr = CLANS[clan].traits; for (const k in tr) if (rng() < tr[k]) return k; return 'none'; }
  function rollTalent() { return TALENTS.indexOf(weighted(TALENTS, t => t.w)); }
  /** Random stats: an uneven spread so no two sorcerers feel alike. */
  function rollStats(clan, talent) {
    const st = {}, cap = TALENTS[talent].cap;
    for (const k of STAT_IDS) st[k] = 2 + Math.floor(rng() * 3) + (rng() < talent / 12 ? 1 : 0);
    const ids = STAT_IDS.slice();
    for (let i = 0; i < 2; i++) { const k = ids.splice(Math.floor(rng() * ids.length), 1)[0]; st[k] += 1 + Math.floor(rng() * 2); } // two natural strengths
    const weak = ids[Math.floor(rng() * ids.length)]; st[weak] = Math.max(1, st[weak] - 2); // one weakness
    for (const k in CLANS[clan].bonus) st[k] += CLANS[clan].bonus[k];
    for (const k of STAT_IDS) st[k] = clamp(st[k], 1, cap);
    return st;
  }
  /** A whole random origin: clan, trait, technique, talent and stats. */
  api.rollOrigin = function () {
    const clan = weighted(CLAN_IDS, k => CLANS[k].w), trait = rollTrait(clan), talent = rollTalent();
    return zeroFix({ method: 'random', clan, trait, tech: rollTech(clan, trait), talent, stats: rollStats(clan, talent) });
  };
  api.rerollPart = function (o, part) {
    if (part === 'clan') { o.clan = weighted(CLAN_IDS, k => CLANS[k].w); o.trait = rollTrait(o.clan); o.tech = rollTech(o.clan, o.trait); }
    else if (part === 'tech') o.tech = rollTech(o.clan, o.trait);
    else if (part === 'talent') o.talent = rollTalent();
    else if (part === 'stats') o.stats = rollStats(o.clan, o.talent);
    if (part === 'clan' || part === 'talent') o.stats = rollStats(o.clan, o.talent);
    zeroFix(o);
  };
  /** Zero Energy means zero reserves; anything else has at least 1. */
  function zeroFix(o) { if (o.trait === 'zeroce') o.stats.reserves = 0; else if (o.stats.reserves < 1) o.stats.reserves = 1; return o; }
  /** Custom builds share a point budget, so maxing one stat costs another. */
  api.CUSTOM_BUDGET = 32;
  api.customOrigin = function () { const stats = {}; for (const k of STAT_IDS) stats[k] = 3; return { method: 'custom', clan: 'none', trait: 'none', tech: 'divergent', talent: 2, stats }; };
  api.defaultOrigin = function (talent = 2) { const stats = {}; for (const k of STAT_IDS) stats[k] = talent >= 6 ? 5 : 4; return { method: 'preset', clan: 'none', trait: 'none', tech: null, talent, stats }; };
  /** The traits a clan can carry. Zero Energy can be chosen by anyone in a custom build. */
  api.traitsFor = clan => { const t = ['none'].concat(Object.keys(CLANS[clan].traits)); if (!t.includes('zeroce')) t.push('zeroce'); return t; };

  // ---- what the stats do: every other system reads these ---------------------------------------
  const O = () => (Prog.save && Prog.save.char.origin) || api.defaultOrigin();
  api.origin = O;
  api.talent = () => TALENTS[O().talent] || TALENTS[2];
  api.stat = k => { const v = O().stats[k]; return v == null ? 4 : v; }; // 0 is a real value (Zero Energy)
  api.trait = () => O().trait || 'none';
  const d = k => api.stat(k) - 4;
  api.fx = function () {
    const tr = api.trait(), zero = tr === 'zeroce', path = api.path(), v = Codex.vowFx(), keen = tr === 'keensense';
    return {
      hp: d('strength') * 8 + (tr === 'ironvow' ? 40 : 0) + (zero ? 70 : 0) + v.hp,
      ce: d('reserves') * 15, ceMul: (zero ? 0 : tr === 'ironvow' ? 0.3 : keen ? 0.6 : 1) * v.ceMul, zero, keen,
      melee: (1 + d('strength') * 0.05 + d('reinforce') * 0.03) * (tr === 'ironvow' ? 1.35 : zero ? 1.6 : 1) * v.melee,
      tech: (1 + d('output') * 0.06) * (path === 'evil' ? 1.12 : 1) * v.tech,
      cost: Math.max(0.4, (1 - d('efficiency') * 0.05) * (tr === 'mirroreye' ? 0.8 : 1)),
      cd: Math.max(0.5, 1 - d('techEff') * 0.04),
      regen: Math.max(0.3, 1 + d('recovery') * 0.12) * v.regen,
      bf: d('control') * 0.004 + (tr === 'mirroreye' ? 0.02 : 0) + (keen ? 0.01 : 0),
      charge: Math.max(0.4, 1 + d('control') * 0.1),
      clash: Math.max(0.6, 1 + d('control') * 0.05),
      taken: Math.max(0.5, (1 - d('reinforce') * 0.03) * (tr === 'stonehide' ? 0.88 : 1) * (zero ? 0.9 : 1)) * v.taken,
      speed: (1 + d('agility') * 0.025) * (tr === 'ironvow' ? 1.2 : zero ? 1.28 : keen ? 1.1 : 1),
      yen: path === 'neutral' ? 1.3 : 1, price: path === 'neutral' ? 0.85 : 1, killCe: path === 'evil' ? 4 : 0,
    };
  };
  /** Stat points earned on reaching a level. */
  api.pointsAt = function (level) { const t = api.talent(); return 1 + (t.every && level % t.every === 0 ? 1 : 0); };
  api.statCap = () => api.talent().cap;
  api.spendStat = function (k) {
    const s = Prog.save, o = O();
    if (!s.statPts) { UI.toast('No stat points. Level up or train with a mentor.'); Sound.play('uiBack'); return false; }
    if (k === 'reserves' && o.trait === 'zeroce') { UI.toast('Zero Energy: there are no reserves to grow.'); Sound.play('uiBack'); return false; }
    if (o.stats[k] >= api.statCap()) { UI.toast('That is the limit of your talent (' + api.statCap() + ').'); Sound.play('uiBack'); return false; }
    o.stats[k]++; s.statPts--; Player.refresh(G.player); Sound.play('learn'); return true;
  };

  // ---- relationships ------------------------------------------------------------------------------
  function relOf(id) {
    const s = Prog.save; s.rel = s.rel || {};
    if (!s.rel[id]) {
      const p = BY_ID[id], mine = O().clan;
      let aff = p.att || 0;
      if (p.clan !== 'none' && mine === p.clan) aff += 15;
      else if (p.clan !== 'none') aff += ((CLANS[p.clan].rel || {})[mine] || 0) * 12;
      if (p.role === 'mentor') aff += { good: 10, neutral: 0, evil: -20 }[api.path()] || 0;
      s.rel[id] = { aff, met: false, day: -1, trainDay: -1, sparDay: -1, wins: 0, losses: 0, trained: 0, beaten: 0 };
    }
    return s.rel[id];
  }
  api.rel = relOf;
  const RESPECT = { proud: 9, cold: 8, rival: 6, stern: 4 };
  /** How warmly they feel: affinity, plus respect for your grade from those who care about grades. */
  api.warmth = function (id) { const p = BY_ID[id], r = relOf(id); return r.aff + (RESPECT[p.temper] || 0) * Prog.save.rank + (r.wins ? 6 : 0); };
  const TIERS = [[-999, 'Hostile', '#ff5a6a'], [-30, 'Cold', '#c87a8a'], [-5, 'Neutral', '#c8c4d8'], [20, 'Friendly', '#8ad0ff'], [50, 'Close', '#6fe08a'], [80, 'Trusted', '#ffd84f']];
  api.tier = function (id) { const w = api.warmth(id); let t = TIERS[0]; for (const x of TIERS) if (w >= x[0]) t = x; return t; };
  function addAff(id, n, why) { const r = relOf(id); r.aff = clamp(r.aff + n, -100, 120); if (why) Combat.popup(G.player, (n > 0 ? '+' : '') + n + ' ' + BY_ID[id].name.split(' ')[0].toUpperCase(), n > 0 ? '#8ad0ff' : '#ff8a9a'); }
  api.addAff = addAff;
  const VOICE = {
    stern: ['Get out of my sight.', 'You again. Prove you are worth my time.', 'Training does not wait. Neither do curses.', 'Good work lately. Do not let it go to your head.', 'I would trust you with my back. Do not repeat that.'],
    kind: ['...I would rather not talk right now.', 'Oh. Hello.', 'Hello, ' + '{name}' + '. Are you eating properly?', 'I am always glad when you visit, {name}.', '{name}! Sit, sit. Tell me everything.'],
    proud: ['Do not speak to me.', 'Hmph. You are still here?', 'You are... tolerable. For now.', 'You have earned a little respect. A little.', 'I will admit it once: you are strong.'],
    cold: ['...', 'What.', 'Hm.', 'You again. Fine.', 'I am glad it is you.'],
    rival: ['Do not talk to me until you can beat me.', 'Hah! Come to lose again?', 'Fight me! Or talk. Fighting is better.', 'You are getting strong. I hate it. I love it.', 'Best rival there is. Do not tell anyone.'],
    cheerful: ['...Oh. It is you.', 'Hey.', 'Hey hey! {name}!', '{name}! I was hoping you would come by!', 'My favourite sorcerer! Do not tell the others.'],
    sly: ['Walk away, little sorcerer.', 'What do you want?', 'Well, well. {name}.', 'For you, a discount. On words.', 'You know, you are the only one I do not lie to.'],
  };
  function tierIndex(id) { return Math.min(4, TIERS.indexOf(api.tier(id))); }
  function greet(p) {
    const r = relOf(p.id), s = Prog.save, lines = [], name = s.char.name.split(' ')[0];
    const v = VOICE[p.temper] || VOICE.kind;
    lines.push(v[Math.min(v.length - 1, tierIndex(p.id))].replace('{name}', name));
    if (!r.met) lines.unshift('(' + p.name + ', ' + p.title + (p.clan !== 'none' ? ', of the ' + CLANS[p.clan].name : '') + '.)');
    const mine = O().clan;
    if (!r.met && p.clan !== 'none' && mine !== 'none') {
      if (mine === p.clan) lines.push('Family. Do not embarrass the ' + CLANS[p.clan].house + '.');
      else { const rr = (CLANS[p.clan].rel || {})[mine] || 0; if (rr < 0) lines.push('A ' + CLANS[mine].name + '? I know what your family did.'); else if (rr > 0) lines.push('The ' + CLANS[mine].name + ' have always been friends of ours.'); }
    }
    if (!r.met && mine === 'mikage' && p.clan !== 'mikage' && (p.role === 'mentor' || p.role === 'pro') && p.temper !== 'kind') lines.push('The Veiled Line. They let you into the school? Hm.');
    if (r.wins && rng() < 0.5) lines.push(pick(['You beat me last time. It will not happen again.', 'I keep thinking about our match.']));
    else if (r.losses && rng() < 0.5) lines.push(pick(['Back for another lesson?', 'You fought better than last time. Probably.']));
    else if (r.trained >= 3 && rng() < 0.4) lines.push('You keep coming back. Good.');
    if (Prog.save.companion === p.id) lines.push(pick(['Where to next?', 'I am with you.', 'Lead the way.']));
    else if (p.lines && tierIndex(p.id) >= 1) lines.push(pick(p.lines));
    r.met = true;
    return lines;
  }

  // ---- talking: a menu of what you can do with each person -----------------------------------------
  function talkTo(a) {
    const p = BY_ID[a.person]; if (!p) return;
    const lines = greet(p);
    Sound.voice(p.voice || 1);
    UI.dialog(p.name, lines, () => choices(a, p), a);
    Quests.event('talk', { who: 'p_' + p.id });
  }
  function choices(a, p) {
    const s = Prog.save, r = relOf(p.id), w = api.warmth(p.id), today = Math.floor(G.day), opts = [];
    opts.push({ label: 'Chat', fn() { if (r.day !== today) { r.day = today; addAff(p.id, p.temper === 'cold' || p.temper === 'proud' ? 2 : 5, true); } UI.dialog(p.name, [p.lines ? pick(p.lines) : '...'], null, a); } });
    if (p.train) {
      const st = STATS.find(x => x.id === p.train);
      opts.push({ label: 'Train ' + st.name + (r.trainDay === today ? ' (tomorrow)' : w < -5 ? ' (they refuse)' : ''), off: r.trainDay === today || w < -5, fn() { train(a, p, st); } });
    }
    if (p.teach && !s.skills[p.teach]) {
      const sk = SKILLS.find(x => x.id === p.teach), lvl = (sk.lvl || 0) - api.talent().early, need = p.teachAff;
      const why = w < need ? ' (needs a closer bond)' : s.level < lvl ? ' (level ' + lvl + ')' : '';
      opts.push({ label: 'Learn ' + sk.name + why, off: !!why, fn() { s.skills[p.teach] = true; Player.refresh(G.player); Sound.play('learn'); G.banner = { t: 0, dur: 2.6, top: 'LEARNED FROM ' + p.name.toUpperCase(), text: sk.name.toUpperCase(), col: '#8ad0ff' }; UI.dialog(p.name, ['Watch closely. Once.', sk.desc], null, a); } });
    }
    if (p.spar) opts.push({ label: 'Spar (' + RANKS[Math.max(0, 4 - p.grade)].name + ')' + (r.sparDay === today ? ' (tomorrow)' : w < -40 ? ' (they refuse)' : ''), off: r.sparDay === today || w < -40 || !!G.spar, fn() { startSpar(a, p); } });
    if (p.companion) {
      if (s.companion === p.id) opts.push({ label: 'Part ways for now', fn() { dismiss(); UI.toast(p.name + ' heads off.'); } });
      else { const ok = w >= 45 || r.wins > 0 && w >= 25; opts.push({ label: 'Ask to join you' + (ok ? '' : ' (needs a closer bond' + (p.spar ? ' or a win in a spar' : '') + ')'), off: !ok, fn() { recruit(p); a.alive = false; a.state = 'dead'; a.alpha = 0; } }); }
    }
    if (p.mission) { const q = Quests.state('p_' + p.id); if (!q) opts.push({ label: 'Ask for work: ' + p.mission.name, fn() { Quests.start('p_' + p.id); } }); else if (!q.done) opts.push({ label: 'Work: ' + p.mission.text, off: true, fn() {} }); }
    const cm = CLAN_MISSIONS[O().clan];
    if (cm && cm.giver === p.id) { const q = Quests.state('clan_' + O().clan); if (!q) opts.push({ label: 'Clan duty: ' + cm.name, fn() { Quests.start('clan_' + O().clan); } }); }
    opts.push({ label: 'Leave', fn() {} });
    UI.choice(p.name, opts);
  }
  function train(a, p, st) {
    const s = Prog.save, r = relOf(p.id), o = O();
    r.trainDay = Math.floor(G.day); r.trained++;
    G.day += 2 / 24; G.fade = 0.8; Sound.play('learn');
    addAff(p.id, 4, true);
    if (st.id === 'reserves' && o.trait === 'zeroce') { Prog.gainXp(80 + s.level * 10); UI.dialog(p.name, ['There is nothing in you to deepen. Strange. I have never seen it.', 'We trained your body instead. Experience gained.'], null, a); }
    else if (o.stats[st.id] < api.statCap()) { o.stats[st.id]++; Player.refresh(G.player); UI.dialog(p.name, [pick(['Again. Again. Good.', 'Two hours of that and you are still standing. Fine.', 'Better. Come back tomorrow.']), st.name.toUpperCase() + ' RISES TO ' + o.stats[st.id] + '.'], null, a); }
    else { Prog.gainXp(80 + s.level * 10); UI.dialog(p.name, ['You have reached the limit your talent allows in this.', 'The work still counts. Experience gained.'], null, a); }
    Prog.stat('trained');
  }

  // ---- spars: a duel that stops before anyone dies --------------------------------------------------
  function startSpar(a, p) {
    const r = relOf(p.id); r.sparDay = Math.floor(G.day);
    const foe = Combat.spawnEnemy('d_' + p.id, a.x, a.y, 1, { spar: true });
    foe.ai.aggro = true; foe.ai.home = { x: a.x, y: a.y };
    a.alive = false; a.state = 'dead'; a.alpha = 0; a.st = 9;
    G.spar = { id: p.id, foe, npc: a };
    G.boss = foe;
    G.cinematic = { kind: 'boss', t: 0, dur: 1.8, title: 'SPARRING MATCH', name: p.name.toUpperCase(), actor: foe };
    Render.cam.focus = foe; Sound.music('battle'); Sound.play('bossIntro');
  }
  /** Combat.hurt asks this first: a spar ends at 8% health, never at zero. */
  api.sparGuard = function (b, dmg) {
    const S = G.spar; if (!S) return dmg;
    if (b === G.player && b.hp - dmg <= 1) { endSpar(false); return Math.max(0, b.hp - 1); }
    if (b === S.foe && b.hp - dmg <= b.maxHp * 0.08) { endSpar(true); return Math.max(0, b.hp - b.maxHp * 0.08); }
    return dmg;
  };
  function endSpar(won) {
    const S = G.spar; if (!S) return; G.spar = null;
    const p = BY_ID[S.id], r = relOf(p.id), foe = S.foe;
    foe.alive = false; foe.state = 'dead'; foe.alpha = 0; foe.st = 9; G.boss = null;
    Render.burst(foe.x, foe.y, 0.8, 16, 'smoke', ['#2a2440', '#5a4f86'], 2, 0.6);
    if (won) {
      r.wins++; addAff(p.id, p.temper === 'rival' || p.temper === 'proud' ? 12 : 8, true);
      Prog.gainXp(ENEMIES['d_' + p.id].xp); Prog.stat('sparWins');
      G.banner = { t: 0, dur: 2.6, top: 'SPAR WON', text: p.name.toUpperCase() + ' YIELDS', col: '#6fe08a' };
    } else {
      r.losses++; addAff(p.id, 3, true); G.player.hp = Math.max(G.player.hp, G.player.maxHp * 0.3);
      G.banner = { t: 0, dur: 2.6, top: 'SPAR LOST', text: p.name.toUpperCase() + ' WINS', col: '#ff8a9a' };
      Prog.gainXp(Math.round(ENEMIES['d_' + p.id].xp * 0.3));
    }
    Quests.event('spar', { who: p.id, won }); G.slowmo = 0.8;
    Combat.setTimeoutStep(null, 1.6, () => { const n = spawnPerson(p, true); if (n) UI.dialog(p.name, [won ? pick(['...Fine. You win this one.', 'Good match. Really.', 'I yield. Do not get used to it.']) : pick(['Get up. Again tomorrow.', 'Not bad. Not good either.', 'You lasted longer than I thought.'])], null, n); });
  }

  // ---- companions: one sorcerer at your side ---------------------------------------------------------
  function recruit(p) { Prog.save.companion = p.id; relOf(p.id).joined = true; addAff(p.id, 5); spawnCompanion(); G.banner = { t: 0, dur: 2.4, top: 'COMPANION', text: p.name.toUpperCase() + ' JOINS YOU', col: '#8ad0ff' }; Sound.play('quest'); }
  function dismiss() { const c = G.actors.find(x => x.companion); if (c) { c.alive = false; c.state = 'dead'; c.alpha = 0; c.st = 9; } Prog.save.companion = null; }
  function spawnCompanion() {
    const s = Prog.save, id = s.companion; if (!id || !G.player || !ENEMIES['c_' + id]) return;
    if (G.actors.some(x => x.companion && x.alive)) return;
    if (relOf(id).down) return;
    const p = G.player, q = World.randomFree(G.zone, null, p.x, p.y, 1, 2) || p;
    const c = Combat.spawnEnemy('c_' + id, q.x, q.y, s.level, { kind: 'companion', team: 'ally', companion: true, person: id });
    c.ai.aggro = true;
  }
  api.spawnCompanion = spawnCompanion;
  api.companionDown = function (c) { const id = c.person; if (!id) return; relOf(id).down = true; UI.toast(BY_ID[id].name + ' is down. Rest at a shrine to bring them back.'); };
  api.onRest = function () { const s = Prog.save; if (s.companion) relOf(s.companion).down = false; Combat.setTimeoutStep(null, 0.5, spawnCompanion); };

  // ---- missions: work from people and from your clan ----------------------------------------------
  const CLAN_MISSIONS = {
    tsukishiro: { giver: 'rei', name: 'The Moon\'s Gaze', text: 'Exorcise curses in the Cursed District (x8)', n: 8, region: 'CURSED' },
    kurobane: { giver: 'hyodo', name: 'Feathers and Blades', text: 'Win a spar against Kurobane Jin', ev: 'spar', who: 'jin' },
    akagane: { giver: 'kaede', name: 'Blood Tithe', text: 'Exorcise curses at the Abandoned Hospital (x8)', n: 8, region: 'HOSPITAL' },
    hanazono: { giver: 'ume', name: 'The Gardener\'s Round', text: 'Rest at shrines (x3)', ev: 'rest', n: 3 },
    ishigaki: { giver: 'gendo', name: 'Hold the Wall', text: 'Exorcise curses in the forest (x12)', n: 12, region: 'FOREST' },
    mikage: { giver: 'seno', name: 'Under the Veil', text: 'Exorcise curses at night (x10)', n: 10, night: true },
  };
  api.CLAN_MISSIONS = CLAN_MISSIONS;
  function registerQuests() {
    for (const p of PEOPLE) if (p.mission) {
      const m = p.mission;
      Quests.Q['p_' + p.id] = { name: m.name, giver: p.id, steps: [{ text: m.text, ev: 'kill', n: m.n, match: dd => dd.zone === 'overworld' && dd.region === R[m.region] }], reward: m.reward, onDone() { addAff(p.id, m.aff); UI.toast(p.name + ' will remember this.'); } };
    }
    for (const k in CLAN_MISSIONS) {
      const m = CLAN_MISSIONS[k];
      const step = m.ev === 'spar' ? { text: m.text, ev: 'spar', match: dd => dd.who === m.who && dd.won } : m.ev === 'rest' ? { text: m.text, ev: 'rest', n: m.n } : { text: m.text, ev: 'kill', n: m.n, match: dd => (m.night ? Sim.isNight() : dd.zone === 'overworld' && dd.region === R[m.region]) };
      Quests.Q['clan_' + k] = { name: m.name, clan: k, steps: [step], reward: { xp: 900, item: 'clanseal' }, onDone() { const s = Prog.save; s.clanRep = (s.clanRep || 0) + 40; s.statPts = (s.statPts || 0) + 1; UI.toast('Clan reputation +40. +1 stat point.'); } };
    }
  }
  registerQuests();
  /** Standing in your own clan: its base reputation plus what you earned. */
  api.clanRep = () => (CLANS[O().clan].rep || 0) + (Prog.save.clanRep || 0);
  api.standing = function () { const r = api.clanRep(); let t = STANDING[0][1]; for (const [v, n] of STANDING) if (r >= v) t = n; return t; };

  // ---- people in the world: where they are by the hour ------------------------------------------------
  function placeOf(p) {
    const h = AI.hourNow();
    for (const [a, b, where] of p.at) { if ((h >= a && h < b) || (h + 24 >= a && h + 24 < b)) return where; }
    return null;
  }
  function spotOf(p, where) {
    const z = World.zones.overworld, m = typeof where === 'string' ? z.marks[where] : where; if (!m) return null;
    const h = i => hash2(p.id.length * 7 + p.id.charCodeAt(0), i, 31);
    const ang = h(1) * TAU, rr = p.boss ? 0 : 1.2 + h(2) * 2.2;
    return World.randomFree(z, null, m.x + Math.cos(ang) * rr, m.y + Math.sin(ang) * rr, 0, 2) || m;
  }
  api.whereIs = function (id) { const p = BY_ID[id], w = placeOf(p); if (!w) return 'away'; if (typeof w !== 'string') return REGIONS[World.regionAt(World.zones.overworld, w.x, w.y)]; const m = World.zones.overworld.marks[w]; return m ? REGIONS[World.regionAt(World.zones.overworld, m.x, m.y)] : 'away'; };
  function present(p) {
    const s = Prog.save;
    if (p.minLevel && s.level < p.minLevel) return false;
    if (s.companion === p.id) return false;
    if (p.boss) { const r = relOf(p.id); if (r.beaten && Math.floor(G.day) - (r.beatenDay || 0) < 3) return false; }
    return !!placeOf(p);
  }
  function spawnPerson(p, force) {
    if (G.zone.id !== 'overworld') return null;
    const where = placeOf(p); if (!where && !force) return null;
    const pos = spotOf(p, where || p.at[0][2]); if (!pos) return null;
    const a = Combat.makeActor({ kind: 'npc', team: 'npc', draw: 'human', look: Object.assign({}, p.look), name: p.name, who: 'p_' + p.id, person: p.id, x: pos.x, y: pos.y,
      hp: 50, speed: 1.8, size: 0.26, scale: p.look.height || 1, fixed: true, voice: p.voice || 1, talk: () => ['...'], ai: { t: 0, home: { x: pos.x, y: pos.y } }, sched: 'civilian' });
    a.useCustom = () => talkTo(a);
    G.actors.push(a); return a;
  }
  /** Fill the overworld with whoever is around at this hour. */
  api.populate = function (z) {
    if (z.id === 'overworld') for (const p of PEOPLE) if (!p.boss && present(p)) spawnPerson(p);
    spawnCompanion();
    lastHour = Math.floor(AI.hourNow());
  };
  let lastHour = -1, presT = 0;

  // ---- bosses: an arena of cursed energy you cannot leave until one of you falls -------------------
  function bossNear() {
    if (G.boss || G.domain || G.spar || G.arena || G.cinematic || G.zone.id !== 'overworld') return;
    const pl = G.player;
    for (const p of PEOPLE) {
      if (!p.boss || !present(p)) continue;
      const pos = spotOf(p, placeOf(p)); if (!pos) continue;
      const dd = dist(pl.x, pl.y, pos.x, pos.y);
      if (dd < 16 && rng() < 0.05) Render.burst(pos.x + rand(-1, 1), pos.y + rand(-1, 1), 0.4, 2, 'ce', ['#3a1a4a', '#c070ff'], 1, 1);
      if (dd < 16 && !p._warned) { p._warned = true; UI.toast('A powerful cursed presence. (' + p.name + ')'); }
      if (dd < 7) { startBoss(p, pos); return; }
    }
  }
  function startBoss(p, pos) {
    UI.dialog(p.name, p.lines || ['...'], () => {
      const b = Quests.bossAt('p_' + p.id, 'overworld', null, pos);
      if (b) { G.arena = { x: pos.x, y: pos.y, r: 9, foe: b, t: 0, zone: G.zone.id, col: G.arena && G.arena.col }; relOf(p.id).met = true; }
    });
  }
  api.onKill = function (b) {
    const id = b.def0 && b.def0.person; if (!id || !b.boss || !BY_ID[id]) return;
    const p = BY_ID[id], r = relOf(id), first = !r.beaten;
    r.beaten = (r.beaten || 0) + 1; r.beatenDay = Math.floor(G.day);
    G.arena = null;
    if (first && p.boss.drop) { Prog.addItem(p.boss.drop); Combat.setTimeoutStep(null, 2.2, () => { G.banner = { t: 0, dur: 3, top: 'UNIQUE REWARD', text: ITEMS[p.boss.drop].name.toUpperCase(), col: '#ffd84f' }; }); }
    if (O().clan !== 'none') Prog.save.clanRep = (Prog.save.clanRep || 0) + 10;
  };
  function arenaUpdate(dt) {
    const A = G.arena; if (!A) return;
    if (!A.foe.alive || G.zone.id !== (A.zone || 'overworld')) { G.arena = null; return; }
    A.t += dt;
    if (A.t > 0.35) { A.t = 0; Render.ring(A.x, A.y, 0.1, A.r - 0.1, A.r, A.final ? '#ff3a4a' : A.col || '#c070ff', 0.45, 2); }
    for (const a of [G.player].concat(G.actors.filter(x => x.companion))) {
      const dd = dist(a.x, a.y, A.x, A.y);
      if (dd > A.r - 0.3) { const k = (A.r - 0.3) / dd; a.x = A.x + (a.x - A.x) * k; a.y = A.y + (a.y - A.y) * k; a.vx *= -0.3; a.vy *= -0.3; }
    }
  }

  // ---- per step, from Sim.update ---------------------------------------------------------------------
  api.update = function (dt) {
    const pl = G.player; if (!pl || !Prog.save) return;
    arenaUpdate(dt);
    if (G.spar && (!G.spar.foe.alive || G.zone.id !== 'overworld')) G.spar = null;
    // Quick Blood: heal out of combat
    if (api.trait() === 'quickblood' && pl.alive && pl.hp < pl.maxHp && !G.actors.some(a => a.kind === 'enemy' && a.alive && !a.dummy && a.ai.aggro && dist(a.x, a.y, pl.x, pl.y) < 10)) pl.hp = Math.min(pl.maxHp, pl.hp + pl.maxHp * 0.015 * dt);
    // companions follow you between zones and teleport when left behind
    const c = G.actors.find(x => x.companion && x.alive);
    if (c && dist(c.x, c.y, pl.x, pl.y) > 14 && !G.arena) { const q = World.randomFree(G.zone, null, pl.x, pl.y, 1, 2); if (q) { c.x = q.x; c.y = q.y; } }
    if (!c && Prog.save.companion && !relOf(Prog.save.companion).down) spawnCompanion();
    presT -= dt; if (presT > 0) return; presT = 0.5;
    bossNear();
    // the hour turned: people come and go
    const h = Math.floor(AI.hourNow());
    if (h !== lastHour && G.zone.id === 'overworld') {
      lastHour = h;
      for (const p of PEOPLE) {
        if (p.boss) { p._warned = false; continue; }
        const a = G.actors.find(x => x.person === p.id && x.kind === 'npc' && x.alive), want = present(p);
        if (a && !want && !UI.blocking() && dist(a.x, a.y, pl.x, pl.y) > 6) { a.alive = false; a.state = 'dead'; a.alpha = 0; a.st = 9; }
        else if (!a && want && !(G.spar && G.spar.id === p.id)) spawnPerson(p);
      }
    }
  };
  api.onZone = function () { G.spar = null; G.arena = null; };

  api.TALENTS = TALENTS; api.STATS = STATS; api.STAT_IDS = STAT_IDS; api.TRAITS = TRAITS; api.CLANS = CLANS; api.CLAN_IDS = CLAN_IDS;
  api.TECH_INFO = TECH_INFO; api.RARITY_COL = RARITY_COL; api.PEOPLE = PEOPLE; api.BY_ID = BY_ID; api.ARTS = ARTS; api.TIERS = TIERS;
  /** Who is known to use a technique, from the roster. */
  api.usersOf = tech => PEOPLE.filter(p => p.tech === tech).map(p => p.name);
  /** For checks only: the talk, spar, recruit and boss entry points by person id. */
  api.check = { talk: id => { const a = G.actors.find(x => x.person === id); if (a) talkTo(a); return !!a; }, spar: id => { const a = G.actors.find(x => x.person === id) || G.player; startSpar(a, BY_ID[id]); }, recruit: id => recruit(BY_ID[id]), boss: id => startBoss(BY_ID[id], { x: G.player.x + 3, y: G.player.y }) };
  return api;
})();
