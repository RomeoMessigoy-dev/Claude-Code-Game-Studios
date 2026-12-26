/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake: what a captain learns on the way. Thirteen trees of eight: one for each fighting style, one each for the body,
   the breaths, the shards and the ship. Nothing in them is a number that quietly goes up; every one changes what happens
   when a button is pressed. Points are never stored, only counted: levels, captains beaten, last lessons and deeds. */
'use strict';

/** `r` comes first, a, b and c are three branches of two, and `u` is the crown. A style's branches belong to its techniques. */
const TREES = {
  blade: {
    r: ['Broken Water', 'wave', 'The last cut of a string sends three waves of wind on ahead. From mastery 6 they run further.'],
    a1: ['Spring Tide', 'rise', 'Turn of the Tide goes round a third time and throws people higher.'],
    a2: ['Ebb First', 'pull', 'Before Turn of the Tide rises, the water draws everybody near toward you.'],
    b1: ['Out Again', 'jump', 'Press Flying Fish again before you have landed and it leaps once more, at somebody else.'],
    b2: ['Splashdown', 'ring', 'Flying Fish lands with a ring of water that throws people off their feet.'],
    c1: ['Deep Water', 'eye', 'Still Water waits twice as long for a blow, and its answer reaches much further.'],
    c2: ['Both Banks', 'swap', 'If nobody takes the bait, Still Water cuts there and back again.'],
    u: ['The Tenth Tide', 'anine', 'Whoever still stands after Nine Tides staggers, and a tenth goes through the strongest of them.'],
  },
  heavy: {
    r: ['Aftershock', 'ishake', 'After the last blow of a string the ground breaks a second time, wider than the first.'],
    a1: ['Long Crack', 'line', 'The crack from Anchor Drop runs almost twice as far.'],
    a2: ["Crow's Foot", 'crawl', 'The crack from Anchor Drop splits in three.'],
    b1: ['No Brakes', 'charge', 'Bull Walk goes half as far again and turns as fast as you do.'],
    b2: ['Dead End', 'ring', 'Where Bull Walk ends the ground jumps, and everybody around you is thrown off their feet.'],
    c1: ['Sea Legs', 'hmill', 'Millwheel turns longer and travels faster, and you are not dizzy afterwards.'],
    c2: ['Maelstrom', 'pull', 'While Millwheel turns it draws people in.'],
    u: ['And the Rigging', 'grid', 'After the mast comes the net: whoever survives Bring Down the Mast is held under it for three seconds.'],
  },
  spear: {
    r: ['Through the Eye', 'beam', 'The last thrust of a string goes on as a line of light, through everybody in the way.'],
    a1: ['Once More', 'sheron', "Heron's Bill strikes twice."],
    a2: ['Pinned', 'lock', "Whoever is caught by the far half of Heron's Bill is pinned where they stand for two seconds."],
    b1: ['Weathercock', 'swheel', 'Turnstile stops blows from every side, and you walk faster behind it.'],
    b2: ['What You Owe', 'arc', 'Every blow Turnstile stops makes its last cut stronger and wider.'],
    c1: ['More Rope', 'sharp', 'Harpoon flies half as far again.'],
    c2: ['Come Along', 'rise', 'The kick at the end of Harpoon sends people up, and you go with them.'],
    u: ['The Thirty Stay', 'sfathom', 'The spears of Thirty Fathoms stay in the ground and burst, one after another.'],
  },
  fists: {
    r: ['Loaded Air', 'arc', 'The last punch of a string carries on through the air and throws back everybody ahead.'],
    a1: ['Up You Come', 'rise', 'Press Gut Punch again as it lands: an uppercut follows and takes you both up.'],
    a2: ['Through the Wall', 'line', 'Gut Punch goes right through: everybody behind your opponent feels it too.'],
    b1: ['One Round More', 'irope', 'Rope-a-Dope has two more hooks before the big one.'],
    b2: ['And for You', 'combo', 'Whoever misses you during Rope-a-Dope gets a quick one back.'],
    c1: ['Second Wave', 'ring', 'Ground Shaker sends a second ring after the first, and it runs much further.'],
    c2: ['With Them', 'jump', 'Ground Shaker throws you up together with everybody else, ready to go on up there.'],
    u: ['The Hundred and First', 'ihaul', 'After Hundred-Hand Haul one more hand comes down on the spot. It is a large one.'],
  },
  gun: {
    r: ['Ricochet', 'chainm', 'The last shot of a string goes on to as many as three more people.'],
    a1: ['Two for One', 'gkeg', 'Powder Keg comes with a second keg, which goes up with the first.'],
    a2: ['Lamp Oil', 'flask', 'Where a Powder Keg has gone up the ground burns for four seconds.'],
    b1: ['Eight Stops', 'gtrick', 'Trick Shot calls on eight people instead of five, and from further away.'],
    b2: ['Last Stop', 'round', 'The last stop of a Trick Shot bursts.'],
    c1: ['Harbour Fog', 'gsmoke', 'Smoke and Step leaves a cloud half as big again that hangs nearly twice as long.'],
    c2: ['Three in the Chamber', 'gun', 'After Smoke and Step three shots are steadied instead of one.'],
    u: ['The Thirteenth Pace', 'gpace', 'After Twelve Paces there is one more shot, for the strongest. Anybody close to falling falls.'],
  },
  twin: {
    r: ['Five Feathers', 'astorm', 'The last cut of a string looses five steel feathers that find their own way.'],
    a1: ['Keep Cutting', 'asnip', 'Keep pressing while Scissor holds somebody: up to five more cuts.'],
    a2: ['Marked', 'eye', 'Whoever Scissor lets go of is marked: for five seconds everything hurts them a fifth more.'],
    b1: ['The Whole Flock', 'aswal', 'Swallow visits up to seven people and passes at least five times.'],
    b2: ['Home Again', 'turn', 'Swallow ends where it began: you fly back through all of them.'],
    c1: ['Longer Shadow', 'aboth', 'Both of You lasts ten seconds, and the other one hits harder.'],
    c2: ['Better Them Than Me', 'swap', 'The first blow meant for you finds your shadow instead, and you stand where it stood.'],
    u: ['Moulting Season', 'rain', 'For four seconds more feathers keep coming down where Feather Storm was.'],
  },
  buckler: {
    r: ['Ring the House', 'bell', 'The last blow of a string rings the shield: people near you are stunned and shots turn round.'],
    a1: ['Who Is It', 'bknock', 'Door Knocker knocks a third time.'],
    a2: ['Hinges and All', 'door', 'The last knock also throws whoever stands behind the door.'],
    b1: ['Round the Table', 'bskip', 'Skipping Plate calls on up to nine people and loses nothing on the way.'],
    b2: ['Caught It', 'ring', 'When the Skipping Plate comes back to your arm it rings: people around you are stunned, and it can be thrown again sooner.'],
    c1: ['Walking Door', 'bstop', 'You can walk behind Full Stop.'],
    c2: ['Return to Sender', 'proj', 'Every blow Full Stop has swallowed flies out again when it ends, and finds somebody.'],
    u: ['Both Gates', 'bwall', 'Behind them a second row of gates gets up, and shuts the other way.'],
  },
  kicks: {
    r: ['Tailwind', 'wave', 'The last kick of a string sends a gust on ahead.'],
    a1: ['And Back', 'kcart', 'Press Cartwheel again while it turns and you come straight back.'],
    a2: ['Loose Sails', 'swap', 'Each time a foot comes round in Cartwheel, wind goes out to both sides.'],
    b1: ['Five Kicks', 'kwind', 'Following Wind has five kicks instead of three.'],
    b2: ['Kite Weather', 'rise', 'The gusts of Following Wind lift people off the ground.'],
    c1: ['Three More Steps', 'kstair', 'Stair to Nowhere has nine steps.'],
    c2: ['Down the Same Way', 'dive', 'Come down hard from the stair and the landing throws everybody around you.'],
    u: ['And Close', 'kway', 'The sea you parted with Make Way closes again over whoever is still in it.'],
  },
  anchor: {
    r: ['Dredge', 'crawl', 'The last swing of a string always tears up the ground ahead, and drags what stood there toward you.'],
    a1: ['Longer Chain', 'ahaul', 'Haul Away reaches half as far again and brings in up to seven people.'],
    a2: ['Special Delivery', 'crate', 'Whatever Haul Away brings in arrives with a crash that throws everybody around you.'],
    b1: ['Wider Circle', 'alead', 'Swing the Lead goes round further out, and longer.'],
    b2: ['Wind In', 'pull', 'Before the last turn Swing the Lead draws everybody in.'],
    c1: ['Good Holding', 'ahold', 'Holding Ground holds half as long again, and its chains reach further.'],
    c2: ['Weigh Anchor', 'rise', 'Press Holding Ground again to tear the anchor out early, with twice the force.'],
    u: ['Its Sister', 'abower', 'There is a second Best Bower. It comes down right after the first.'],
  },
  body: {
    r: ['Second Wind', 'dodge', 'Dodges and slides cost a third less stamina.'],
    a1: ['Clear Head', 'heart', 'A perfect dodge heals you a little and takes a second off everything you are waiting for.'],
    a2: ['Not Where You Were', 'clone', 'A perfect dodge leaves your shape behind, and it bursts.'],
    b1: ['Hands Off', 'ring', 'A parry throws everybody near you back and stuns them.'],
    b2: ['Getting the Hang', 'guard', 'For two seconds after a parry the next one is twice as easy.'],
    c1: ['Downhill', 'slide', 'Slides go further and throw people higher.'],
    c2: ['Bad Landing', 'dive', 'Coming down hard sends a ring through the ground.'],
    u: ['Not Today', 'sun', 'Once a minute a blow that would finish you does not. It throws everybody back instead.'],
  },
  breath: {
    r: ['Deep Lungs', 'breath', 'A finisher gives back a third of your breath.'],
    a1: ['Longer Stillness', 'timestop', 'Still Breath lasts two seconds longer.'],
    a2: ['When It Moves Again', 'combo', 'What you strike during Still Breath is struck again, half as hard, when the world moves on.'],
    b1: ['Ring of Iron', 'ring', 'Every blow Iron Breath turns away sends out a ring of force.'],
    b2: ['Iron Hands', 'break', 'During Iron Breath your blows break guards.'],
    c1: ['Twice as Loud', 'bell', 'Loud Breath comes twice, and the second time it reaches half as far again.'],
    c2: ['Quiet, All of You', 'talk', 'Loud Breath sweeps shots out of the air and cuts even a captain off in the middle of a blow.'],
    u: ['One Breath, Then Another', 'wind', 'For eight seconds after one breath, a different one costs nothing.'],
  },
  shard: {
    r: ['Resonance', 'shard', "Every hit with your weapon shortens the wait for your shard's powers."],
    a1: ['Echo', 'clone', 'Every third power comes twice, the second time at half strength.'],
    a2: ['Louder Echo', 'peal', 'Every second power comes twice.'],
    b1: ['Brand', 'eye', 'Powers leave a brand on people. A heavy blow sets it off.'],
    b2: ['It Spreads', 'chainm', 'When a brand goes off it brands everybody around.'],
    c1: ['Two Voices', 'swap', "A second shard's gift works as well. You choose which on the Shards page."],
    c2: ['Paid in Full', 'coin', 'Shards no longer ask their toll.'],
    u: ['Full Peal', 'bell', 'The great peal comes twice.'],
  },
  sea: {
    r: ['Good Hands', 'wheel', 'Your ship turns a fifth faster, and can go hard over again after three seconds.'],
    a1: ['Hot Barrels', 'cannon', 'The guns are ready again a third sooner.'],
    a2: ['Raking Fire', 'line', 'Shot that goes in at the bow or the stern runs the length of the ship: twice the damage.'],
    b1: ['Ram', 'charge', 'Your bow does far more harm to other ships, and hardly any to your own.'],
    b2: ['Two Hands on the Wheel', 'swap', 'You can go hard over twice in a row.'],
    c1: ['Patch as You Go', 'heart', 'Bracing mends the hull.'],
    c2: ['Long Hooks', 'pull', 'You can board from half as far away again.'],
    u: ['Third Broadside', 'round', 'Every third broadside is fired twice.'],
  },
};

/** Something the captain has learned. Whoever only borrows a technique never has any of it. */
const kn = (e, id) => e.kind === 'player' && G.sk[id] === 1;
/** The button of a technique that is still running, pressed once more. */
const onceMore = (i, ms = 400) => In.hit(i > 2 ? 'ult' : 's' + (i + 1), ms);

const SKILL = (() => {
  const SLOTS = ['r', 'a1', 'a2', 'b1', 'b2', 'c1', 'c2', 'u'],
    COST = { r: 1, a1: 1, a2: 2, b1: 1, b2: 2, c1: 1, c2: 2, u: 3 },
    OTHER = {
      body: { n: 'Body', ic: 'dodge', c: '#ffb36a', d: 'Dodging, parrying, sliding, landing: whatever you are holding.' },
      breath: { n: 'Breaths', ic: 'breath', c: '#d8f4ff', d: 'What there is to do with a full chest.' },
      shard: { n: 'Shards', ic: 'shard', c: '#b9a2ff', d: 'For whatever is ringing in your pocket, whichever it is.' },
      sea: { n: 'Seamanship', ic: 'wheel', c: '#7fd0c4', d: 'The ship under you, her guns and her hooks.' },
    },
    ORDER = Object.keys(TREES),
    tree = id => id.slice(0, id.indexOf('.')),
    slot = id => id.slice(id.indexOf('.') + 1),
    real = id => !!(TREES[tree(id)] && TREES[tree(id)][slot(id)]),
    cost = id => COST[slot(id)] || 0,
    has = id => G.sk[id] === 1,
    of = (g, k) => SLOTS.filter(s => g.sk[k + '.' + s] === 1),
    spent = (g = G) => Object.keys(g.sk).reduce((n, id) => n + cost(id), 0);

  /** Where the points come from. */
  function sources(g = G) {
    return {
      level: Math.max(0, (g.lvl | 0) - 1),
      captains: Object.keys(g.boss || {}).filter(b => BOSS[b] && !BOSS[b].master && g.boss[b].beat > 0).length,
      lessons: Object.values((g.flags && g.flags.last) || {}).filter(q => q && q.beat).length,
      deeds: typeof DEEDS === 'undefined' ? 0 : DEEDS.points(g),
    };
  }
  const total = (g = G) => Object.values(sources(g)).reduce((a, b) => a + b, 0),
    free = (g = G) => total(g) - spent(g);

  const what = k => (OTHER[k] ? OTHER[k] : { n: STYLE[k].n, ic: k === 'gun' ? 'gun' : ICONS[k] ? k : 'blade', c: ARTS[k][0].c, d: STYLE[k].blurb }),
    known = k => !STYLE[k] || !STYLE[k].late || (G.mast[k] | 0) > 0 || G.weps.some(w => WEAPONS[w.id] && WEAPONS[w.id].k === k);
  /** Does it still hang on something, once other things have been taken back? */
  function stands(g, id) {
    const k = tree(id),
      s = slot(id),
      on = q => g.sk[k + '.' + q] === 1;
    if (s === 'r') return true;
    if (!on('r')) return false;
    if (s[1] === '2') return on(s[0] + '1');
    if (s === 'u') return of(g, k).filter(q => q !== 'u').length >= 4;
    return true;
  }
  /** What is missing for this one, in words, or '' if only the points decide. */
  function needs(id) {
    const k = tree(id),
      s = slot(id),
      T_ = TREES[k],
      B = Object.keys(G.breaths || {});
    if (!known(k)) return `Nobody has taught you ${STYLE[k].n.toLowerCase()} yet`;
    if (s !== 'r' && !has(k + '.r')) return `Needs ${T_.r[0]}`;
    if (s[1] === '2' && !has(k + '.' + s[0] + '1')) return `Needs ${T_[s[0] + '1'][0]}`;
    if (STYLE[k] && s !== 'r') {
      const i = 'abcu'.indexOf(s[0]);
      if ((G.mast[k] | 0) < ART_LV[i]) return `Needs ${STYLE[k].n.toLowerCase()} mastery ${ART_LV[i]}, where ${ARTS[k][i].nm} comes from`;
    }
    if (k === 'breath') {
      const b = { a: 'still', b: 'iron', c: 'loud' }[s[0]];
      if (b && !G.breaths[b]) return `Needs ${BREATH[b].n}`;
      if (!B.length) return 'Needs a breath to work with';
      if (s === 'u' && B.length < 2) return 'Needs a second breath';
    }
    if (k === 'shard') {
      const n = Object.keys(G.shards).length;
      if (!n) return 'Needs a bell-shard';
      if (s === 'c1' && n < 2) return 'Needs a second bell-shard';
      if (s === 'u' && !Object.values(G.shards).some(q => q.lv >= 3)) return 'Needs shard mastery 3, where the great peal comes from';
    }
    if (s === 'u' && of(G, k).length < 4) return `Needs any four others from this tree (you have ${of(G, k).length})`;
    return '';
  }
  const can = id => real(id) && !has(id) && !needs(id) && free() >= cost(id);
  function learn(id) {
    if (!can(id)) return false;
    G.sk[id] = 1;
    derive();
    return true;
  }
  /** What would go with it if this one were given back, itself included. */
  function hangs(id) {
    const g = { sk: Object.assign({}, G.sk) },
      out = [id];
    delete g.sk[id];
    for (let more = 1; more; ) {
      more = 0;
      for (const q of Object.keys(g.sk))
        if (tree(q) === tree(id) && !stands(g, q)) {
          delete g.sk[q];
          out.push(q);
          more = 1;
        }
    }
    return out;
  }
  function back(id) {
    if (!has(id)) return [];
    const L = hangs(id);
    for (const q of L) delete G.sk[q];
    if (!G.sk['shard.c1']) G.shard2 = null;
    derive();
    return L;
  }
  function reset(k) {
    for (const id of Object.keys(G.sk)) if (!k || tree(id) === k) delete G.sk[id];
    if (!G.sk['shard.c1']) G.shard2 = null;
    derive();
  }
  /** A save from another version: nothing unknown, nothing hanging in the air, nothing that was never earned. */
  function mend(g) {
    if (!g.sk || typeof g.sk !== 'object') g.sk = {};
    for (const id of Object.keys(g.sk)) if (!real(id) || g.sk[id] !== 1) delete g.sk[id];
    for (let more = 1; more; ) {
      more = 0;
      for (const id of Object.keys(g.sk))
        if (!stands(g, id)) {
          delete g.sk[id];
          more = 1;
        }
    }
    if (free(g) < 0) g.sk = {};
    if (g.shard2 && (!g.sk['shard.c1'] || !g.shards[g.shard2] || g.shard2 === g.shard)) g.shard2 = null;
  }
  /** Some techniques look for people further off once they reach further. */
  const REACH = { spear2: 'spear.c1', anchor0: 'anchor.a1' },
    reach = (p, k, i) => (REACH[k + i] && kn(p, REACH[k + i]) ? 1.5 : 1);
  return { SLOTS, COST, ORDER, tree, slot, real, cost, has, of, spent, sources, total, free, what, known, needs, can, learn, hangs, back, reset, mend, reach };
})();
/** Is this shard's gift at work: the bound one's, or that of the second voice. */
const gift = k => !!G && (G.shard === k || (G.shard2 === k && G.sk['shard.c1'] === 1));
/** Is this shard asking its toll? Only the bound one does, and not from somebody who has paid. */
const toll = k => !!G && G.shard === k && G.sk['shard.c2'] !== 1;

/* ---------- the blows ---------- */
Object.assign(MV, {
  beyond: { an: 'an4', k: 'circle', d: 0.8, rg: 18, kb: 60, po: 1 },
  skTide1: Object.assign({}, MV.tide1, { lift: 284, tall: 110 }),
  skTide2: Object.assign({}, MV.tide2, { lift: 230, tall: 120 }),
  skSplash: { an: 'artFishL', k: 'ring', d: 0.9, rg: 100, sp: 260, kb: 110, lift: 150, po: 1.6 },
  skDraw2: Object.assign({}, MV.draw2, { rg: 172 }),
  skTenth: { an: 'bl1', k: 'circle', d: 3, rg: 20, kb: 160, po: 4, big: 1, tall: 300 },
  skDead: { an: 'artBullE', k: 'ring', d: 1, rg: 112, sp: 280, kb: 90, lift: 210, po: 2 },
  skMill: Object.assign({}, MV.mill1, { d: 0.4, po: 0.6 }),
  skMast: Object.assign({}, MV.mast, { kb: 20 }),
  skHeron: Object.assign({}, MV.heron, { d: 1.5, po: 2.2 }),
  skHarp2: Object.assign({}, MV.harp2, { lift: 262, kb: 40 }),
  skStay: { an: 'artCall', k: 'circle', d: 0.5, rg: 24, kb: 40, lift: 110, po: 0.6, tall: 60 },
  skUp: { an: 'fir', k: 'circle', off: 16, d: 1.7, rg: 38, kb: 30, lift: 286, po: 2.4, big: 1, tall: 60 },
  skThru: { an: 'artGut', k: 'line', d: 1.2, rg: 142, wd: 34, kb: 210, po: 1.8 },
  skBack: { an: 'fi1', k: 'arc', d: 0.7, rg: 60, a: 120, kb: 70, po: 1.4, stun: 0.35 },
  skShake1: Object.assign({}, MV.shake1, { lift: 270, kb: 20, rg: 56 }),
  skShake2: Object.assign({}, MV.shake2, { d: 0.8, rg: 216, sp: 330, lift: 190 }),
  skHand: { an: 'artSkyP', k: 'circle', d: 3, rg: 82, kb: 60, po: 6, big: 1, tall: 260 },
  skOil: { an: 'artKeg', k: 'zone', d: 0.22, kb: 0, el: 'kiln', po: 0.2 },
  skLast: { an: 'artTrick', k: 'circle', d: 1.6, rg: 42, kb: 260, po: 2.6, big: 1, el: 'kiln', hk: 'blunt' },
  skLate: { an: 'artPaceF', k: 'proj', d: 3.2, kb: 320, po: 3, big: 1, el: 'shot', sp: 480, shp: 'ball' },
  skCut: { an: 'artSnip', k: 'arc', d: 0.42, rg: 40, a: 150, kb: 0, po: 0.5, ns: 1, plain: 1 },
  skHome: { an: 'artSwalR', k: 'circle', d: 0.9, rg: 30, kb: 40, po: 1.2 },
  skMoult: { an: 'tw1', k: 'circle', d: 0.22, rg: 112, kb: 0, po: 0.3, ns: 1, plain: 1, tall: 120 },
  skHinge: { an: 'fbkh', k: 'line', d: 1.3, rg: 132, wd: 46, kb: 360, po: 2.4, big: 1, hk: 'blunt' },
  skCatch: { an: 'bk1', k: 'circle', d: 0.5, rg: 74, kb: 100, po: 1.2, stun: 0.65, hk: 'blunt' },
  skSend: { an: 'fbkh', k: 'proj', d: 0.6, kb: 60, po: 0.9, sp: 330, rad: 8, home: 1, shp: 'spark', life: 1, ns: 1, el: 'light' },
  skGate: Object.assign({}, MV.wall2, { d: 2.6, kb: 300 }),
  /** A pull on the chain of an anchor that is standing out there. */
  skTug: { an: 'artTug', k: 'do', d: 0, kb: 0, w: 0.13, r: 0.26, fn: e => e.plate && e.plate.early && e.plate.early() },
  skSail: { an: 'fk2', k: 'circle', d: 0.45, rg: 19, kb: 110, po: 0.7, ns: 1 },
  skKite: Object.assign({}, MV.wind1, { kb: 70, lift: 170 }),
  skKite2: Object.assign({}, MV.wind2, { kb: 190, lift: 230 }),
  skShut: { an: 'fkh', k: 'line', d: 2.6, rg: 310, wd: 130, kb: 60, lift: 190, po: 5, big: 1, tall: 200 },
  skDown: { an: 'fkh', k: 'ring', d: 1.5, rg: 124, sp: 340, kb: 40, lift: 210, po: 2.2, big: 1 },
  skLand: { an: 'fkh', k: 'ring', d: 0.8, rg: 98, sp: 320, kb: 150, po: 1.4 },
  skCrash: { an: 'anj', k: 'circle', d: 1.3, rg: 92, kb: 260, lift: 120, po: 2.6, big: 1 },
  skLead: Object.assign({}, MV.lead2, { rg: 110 }),
  skWeigh: Object.assign({}, MV.moor2, { d: 3.2, lift: 230, po: 6, big: 1 }),
  skSister: Object.assign({}, MV.bower1, { d: 3, rg: 122, kb: 190, lift: 200 }),
  skWave: { an: 'bl3', k: 'wave', d: 0.8, kb: 70, po: 0.8, sp: 270, rad: 13, plain: 1 },
  skAfter: { an: 'hv3', k: 'circle', d: 1, rg: 66, kb: 40, lift: 170, po: 2, big: 1 },
  skEye: { an: 'sp3', k: 'line', d: 0.8, rg: 172, wd: 16, kb: 120, po: 1, plain: 1 },
  skAir: { an: 'fi3', k: 'arc', d: 0.8, rg: 96, a: 74, kb: 340, po: 1.2, plain: 1 },
  skRico: { an: 'gu3', k: 'line', d: 0.8, rg: 130, wd: 10, kb: 60, po: 0.6, el: 'shot', ns: 1 },
  skFive: { an: 'tw4', k: 'proj', d: 0.22, kb: 20, po: 0.3, sp: 300, rad: 7, home: 1, shp: 'feather', life: 0.9, ns: 1 },
  skRing: { an: 'bk4', k: 'circle', d: 0.6, rg: 78, kb: 120, po: 1.2, stun: 0.6 },
  skTail: { an: 'fk4', k: 'circle', d: 0.8, rg: 26, kb: 170, po: 1 },
});
VFX.BITS.feather = (g, x, y, r, a, E, n, h) => {
  const c = Math.cos(a),
    s = Math.sin(a);
  if (typeof plume === 'function') plume(g, x - c * r * 1.6, y - s * r * 1.6, a, r * 3.4, '#f4f8ff', 1, 0.12);
  VFX.lens(g, x - c * r * 4.4, y - s * r * 4.4, x - c * r, y - s * r, r * 0.6, '#cfe4ff', 0.5, 0.8);
};

/** Everybody light enough to be moved is drawn toward a place for a while, and the ground shows which way things are going. */
function drawIn(e, at, r, dur, c, sp = 260, gap = 24) {
  const who = { team: e.team, kind: e.kind, x: at.x, y: at.y, rad: 0 };
  const H = {
    k: 'fn', own: e, el: EL.tide, x: at.x, y: at.y, z: 0, t: 0, dur,
    fn(h, dt) {
      if (dt <= 0) return true;
      who.x = h.x = at.x;
      who.y = h.y = at.y;
      for (const v of foesIn(who, r)) {
        const d = dist(v, h);
        if (!hookable(v) || d <= gap) continue;
        const k = Math.min(d - gap, sp * (0.4 + (0.6 * d) / r) * dt) / d;
        moveIn(R.z, v, (h.x - v.x) * k, (h.y - v.y) * k, v.mode);
      }
      return true;
    },
    draw() {},
    under(g, x, y, h) {
      const k = Math.min(1, h.t * 9) * clamp((h.dur - h.t) * 7, 0, 1);
      g.lineCap = 'round';
      for (let i = 0; i < 11; i++) {
        // each stroke starts outside, turns inward and is gone before it gets to the middle
        const u = (h.t * 1.7 + i * 0.373) % 1,
          q = r * (1 - u * 0.88),
          a = i * 2.4 + u * 2.6 + h.t * 2;
        g.globalAlpha = k * 0.85 * Math.sin(u * Math.PI);
        g.strokeStyle = i % 3 ? c : '#fff';
        g.lineWidth = 0.8 + (1 - u) * 1.5;
        g.beginPath();
        g.ellipse(x, y, q, q * 0.62, 0, a, a + 0.62);
        g.stroke();
      }
      g.globalAlpha = 1;
    },
  };
  R.haz.push(H);
  return H;
}
/**
 * The rigging of a ship comes down over a strip of ground that begins at (x, y) and runs along `a`. Whoever is under it
 * stays under it, and it shows where they are.
 */
function netOver(e, x, y, a, len, wd, s) {
  const c = Math.cos(a),
    n = Math.sin(a),
    I = Math.round(len / 17),
    J = 5,
    got = new Set(),
    who = { team: e.team, kind: e.kind, x: x + (c * len) / 2, y: y + (n * 0.85 * len) / 2, rad: 0 },
    slip_ = (i, j) => (hash2(i * 7 + 3, j * 13 + 5) - 0.5) * 5;
  R.haz.push({
    k: 'fn', own: e, el: EL.steel, x: who.x, y: who.y, z: 0, t: 0, dur: s + 0.6,
    fn(h, dt) {
      if (dt <= 0 || h.t < 0.26) return true;
      const left = s + 0.26 - h.t;
      if (!h.down) {
        h.down = 1;
        Snd.play('cable');
        Snd.play('thud');
        for (let i = 0; i < 7; i++) VFX.dust(x + c * len * (i / 6), y + n * 0.85 * len * (i / 6), 3, 60);
      }
      if (left <= 0) return true;
      for (const v of foesIn(who, len * 0.62)) {
        const dx = v.x - x,
          dy = (v.y - y) / 0.85,
          u = dx * c + dy * n,
          w = -dx * n + dy * c;
        if (u < -8 || u > len + 8 || Math.abs(w) > wd + 4 || v.z > 14) continue;
        if (!got.has(v)) {
          got.add(v);
          Snd.play('links');
          // a captain who is on their knees anyway takes longer to get out of it
          if (v.kind !== 'boss') v.vx = v.vy = 0;
          else if (v.st === 'stagger') v.stT += 1.4;
          else addPoise(v, v.poMax * 0.45, e);
        }
        addFx(v, 'root', Math.min(left, 0.2), e);
        addFx(v, 'stun', Math.min(left, 0.2), e);
      }
      return true;
    },
    draw(g, X, Y, u, h) {
      const k = Math.min(1, h.t / 0.26),
        up = (1 - k * k) * 96,
        P = [];
      for (let i = 0; i <= I; i++)
        for (let j = 0; j <= J; j++) {
          const l = (i / I - 0.5) * len + slip_(i, j),
            w = (j / J - 0.5) * 2 * wd + slip_(j + 40, i);
          let z = up + (up > 1 ? Math.sin(i * 1.3 + j * 2 + h.t * 20) * 5 : 0);
          if (up < 30)
            for (const v of got) {
              if (v.gone) continue;
              const dx = v.x - h.x - c * l + n * w,
                dy = (v.y - h.y) / 0.85 - n * l - c * w;
              z = Math.max(z, (v.z + (v.st === 'knock' || v.st === 'dead' ? 9 : 25)) * Math.exp(-(dx * dx + dy * dy) / 130));
            }
          P.push([X + c * l - n * w, Y + (n * l + c * w) * 0.85 - z]);
        }
      const at = (i, j) => P[i * (J + 1) + j];
      g.globalAlpha = clamp((h.dur - h.t) * 4, 0, 1) * Math.min(1, k * 2);
      g.lineJoin = 'round';
      for (const [col, w] of [['#2a1a26', 2.4], ['#d8b888', 1.1]]) {
        g.strokeStyle = col;
        g.lineWidth = w;
        g.beginPath();
        for (let i = 0; i < I; i++)
          for (let j = 0; j <= J; j++)
            for (const q of [1, -1])
              if (at(i + 1, j + q) && j + q >= 0 && j + q <= J) {
                g.moveTo(...at(i, j));
                g.lineTo(...at(i + 1, j + q));
              }
        // the rope it is sewn to
        for (const j of [0, J]) for (let i = 0; i < I; i++) i ? g.lineTo(...at(i + 1, j)) : (g.moveTo(...at(0, j)), g.lineTo(...at(1, j)));
        for (const i of [0, I]) for (let j = 0; j < J; j++) j ? g.lineTo(...at(i, j + 1)) : (g.moveTo(...at(i, 0)), g.lineTo(...at(i, 1)));
        g.stroke();
      }
      g.globalAlpha = 1;
    },
  });
}
/** Thirty spears that are still standing go off one after another, from the outside in. Nobody has to take more than three of them. */
function burstSpears(e, L, B, c) {
  const n = new Map(),
    z = R.z;
  L.slice().reverse().forEach((s, i) =>
    later(0.55 + i * 0.075, () => {
      s.dur = 0;
      if (R.z !== z || e.dead) return;
      let hit = 0;
      for (const v of foesIn({ team: e.team, kind: e.kind, x: s.x, y: s.y, rad: 0 }, B.rg)) {
        if ((n.get(v) | 0) > 2 || v.z > 60) continue;
        n.set(v, (n.get(v) | 0) + 1);
        if (strike(e, v, B, s.x, s.y)) hit++;
      }
      if (hit) onPlayerHit(B, hit);
      VFX.add({ k: 'star', x: s.x, y: s.y, z: 13, a: rnd() * 3, r: 23, n: 7, dur: 0.2, c: '#fff', c2: c });
      VFX.add({ k: 'ring', x: s.x, y: s.y, z: 1, r: 30, dur: 0.26, c });
      for (let j = 0; j < 5; j++) part(s.x, s.y, rnd.r(6, 26), { vx: rnd.r(-110, 110), vy: rnd.r(-70, 70), vz: rnd.r(60, 190), g: 480, c: rnd.pick(['#8a6240', '#b98a5a', '#dfe9f5', c]), l: rnd.r(0.3, 0.6), s: rnd.r(1.4, 3) });
      Snd.play(i % 3 ? 'ting' : 'crash');
      shake(1.6);
    }),
  );
}
/** Whoever was caught by the far half of a thrust has a spear through their coat, and the ground behind it. */
function pinDown(e, B, s, c) {
  inShape(e, { k: 'line', rg: B.rg, wd: B.wd }, e.x, e.y, e.aim, v => {
    if (v.kind === 'thing' || v.dead || v.st === 'held' || dist(e, v) < B.rg * 0.5) return;
    const boss = v.kind === 'boss',
      dir = Math.cos(e.aim) < 0 ? -1 : 1;
    if (boss) addPoise(v, v.poMax * 0.3, e);
    else {
      addFx(v, 'root', s, e);
      v.vx = v.vy = v.vz = 0;
      v.z = 0;
      v.st = 'hurt';
      v.t = 0;
      v.hurtT = 0.7;
    }
    num(v.x, v.y, 44, 'Pinned', c);
    Snd.play('thunk');
    VFX.add({
      k: 'do', x: v.x, y: v.y + 1, dur: boss ? 0.8 : s,
      draw(g, X, Y, u, o) {
        if (v.gone || (!boss && !(v.fx.root > 0))) return void (o.dur = 0);
        const w = Math.sin(R.t * 34) * 0.05 * Math.max(0, 0.25 - u) * 4,
          q = 0.62 * dir + w;
        g.globalAlpha = u > 0.9 ? (1 - u) * 10 : 1;
        pike(g, X + v.x - o.x + 9 * dir, Y + v.y - o.y + 2, Math.sin(q), Math.cos(q), 1);
        g.globalAlpha = 1;
      },
    });
  });
}
/** Every shot in the air round a place turns round and belongs to whoever turned it. */
function turnShots(e, x, y, r) {
  let n = 0;
  for (const h of R.haz) {
    if (h.k !== 'shot' || !h.own || !hostile(h.own, e) || hypot(h.x - x, h.y - y) > r) continue;
    const o = h.own,
      v = hypot(h.vx, h.vy) * 1.4 || 260;
    h.dir = o.dead || o.gone || o.x === undefined ? h.dir + Math.PI : angTo(h, o);
    h.vx = Math.cos(h.dir) * v;
    h.vy = Math.sin(h.dir) * v;
    h.own = e;
    h.t = 0;
    h.far = 1;
    h.hits = new Set();
    VFX.add({ k: 'pop', x: h.x, y: h.y, z: h.z, r: 12, dur: 0.16, c: '#ffe08a' });
    n++;
  }
  if (n) Snd.play('ting');
  return n;
}
/** Something that goes off a moment later in the same place, unless the world has changed in between. */
function soon(e, s, f) {
  const z = R.z;
  later(s, () => {
    if (R.z === z && !e.dead && !e.gone) f();
  });
}
VFX.BITS.spark = (g, x, y, r, a, E, n) => {
  const c = Math.cos(a),
    s = Math.sin(a);
  VFX.lens(g, x - c * r * 4.6, y - s * r * 4.6, x, y, r * 0.8, '#fff3c0', 0.7, 0.85);
  VFX.star(g, x, y, r * 1.25, 4, (n || R.t) * 9, 0.42, '#ffd98a');
  VFX.star(g, x, y, r * 0.8, 4, (n || R.t) * 9, 0.42, '#fff');
};
/**
 * A blow that finds somebody else instead of the captain. It is asked last, when nothing else has stopped the blow.
 */
function spared(a, v, m, dir) {
  const E = v.shadow;
  if (!E || !E.swap || !(m.d > 0) || m.k === 'zone') return false;
  E.swap = 0;
  const x = v.x,
    y = v.y,
    q = solid(R.z, E.x, E.y, v.mode) ? freeSpot(R.z, E.x, E.y) : E,
    nx = q.x,
    ny = q.y;
  VFX.add({ k: 'lines', x: (x + nx) / 2, y: (y + ny) / 2, z: 14, a: Math.atan2(ny - y, nx - x), id: (R.t * 60) | 0, dur: 0.22, c: '#9fe8ff' });
  for (const [px, py] of [[x, y], [nx, ny]]) VFX.add({ k: 'pop', x: px, y: py, z: 14, r: 30, dur: 0.24, c: '#9fe8ff' });
  v.x = nx;
  v.y = ny;
  v.vx = v.vy = 0;
  E.x = x;
  E.y = y;
  v.inv = Math.max(v.inv, 0.5);
  num(nx, ny, 44, 'Not me', '#9fe8ff');
  if (typeof plumes === 'function') plumes(x, y, 14, 8, '#bfefff', 60);
  slowmo(0.3, 0.22);
  Snd.play('glass');
  Snd.play('dodge');
  return true;
}
/** Feathers go on coming down where the storm was. */
function moult(e, B, x, y, r, s) {
  const P = Array.from({ length: 36 }, (_, i) => ({ a: i * 2.39996, q: Math.sqrt((i + 0.5) / 36) * r, t: (i * 0.618) % 1, l: rnd.r(9, 14) }));
  R.haz.push({
    k: 'fn', own: e, el: EL.steel, x, y, z: 0, t: 0, dur: s, tk: 0,
    fn(h, dt) {
      if (dt <= 0 || (h.tk += dt) < 0.3) return true;
      h.tk = 0;
      let n = 0;
      for (const v of foesIn({ team: e.team, kind: e.kind, x, y, rad: 0 }, r)) {
        if (v.z > 110 || !strike(e, v, B, v.x, v.y)) continue;
        n++;
        VFX.add({ k: 'cut', x: v.x, y: v.y + 1, z: v.z + 15, a: rnd.r(0.9, 2.2), r: 30, w: 2, dur: 0.14, c: '#dfeaff' });
      }
      if (n) onPlayerHit(B, 1);
      return true;
    },
    under(g, X, Y, h) {
      const k = clamp((h.dur - h.t) * 2, 0, 1) * Math.min(1, h.t * 3);
      g.strokeStyle = '#eaf3ff';
      for (const [q, a] of [[1, 0.7], [0.72, 0.4], [0.44, 0.25]]) {
        g.globalAlpha = a * k;
        g.lineWidth = 1.2;
        g.beginPath();
        g.ellipse(X, Y, r * q, r * q * 0.76, 0, h.t * 0.8 + q * 9, h.t * 0.8 + q * 9 + 5);
        g.stroke();
      }
      g.globalAlpha = 1;
    },
    draw(g, X, Y, u, h) {
      const f = clamp((h.dur - h.t) * 2, 0, 1) * Math.min(1, h.t * 3);
      for (const p of P) {
        const k = (p.t + h.t * 0.85) % 1,
          w = h.t * 4.4 + p.a * 3;
        plume(g, X + Math.cos(p.a) * p.q + Math.sin(w) * 8, Y + Math.sin(p.a) * p.q * 0.74 - (1 - k) * 124, Math.PI / 2 + Math.cos(w) * 0.7, p.l, '#fbfdff', 0.95 * f * Math.min(1, (1 - k) * 9, k * 7));
      }
    },
  });
}
/** After the stair: come down hard before the wind has forgotten you, and it comes down too. */
function downAgain(e, c) {
  e.stairT = R.t + 3;
  R.haz.push({
    k: 'fn', own: e, el: EL.wind, x: e.x, y: e.y, z: 0, t: 0, dur: 3,
    fn(h, dt) {
      h.x = e.x;
      h.y = e.y;
      if (e.dead || !e.stairT || (h.t > 0.2 && e.z <= 0)) return false;
      if (often(26, dt)) part(e.x + rnd.r(-7, 7), e.y, e.z + rnd.r(-2, 5), { vz: rnd.r(-60, -20), c: rnd() < 0.5 ? '#fff' : c, l: 0.35, s: 1.3, gl: 1 });
      return true;
    },
    draw(g, X, Y) {
      if (e.z < 6) return;
      g.strokeStyle = c;
      g.lineWidth = 1.4;
      for (let i = 0; i < 3; i++) {
        const u = (R.t * 1.6 + i / 3) % 1;
        g.globalAlpha = 0.8 * (1 - u);
        g.beginPath();
        g.ellipse(X, Y - e.z * (1 - u), 5 + 9 * u, 2 + 3.6 * u, 0, 0, TAU);
        g.stroke();
      }
      g.globalAlpha = 1;
    },
  });
}
/** A plunge has just hit the ground. */
function hardLanding(p) {
  if (p.stairT > R.t && kn(p, 'kicks.c2')) {
    groundRing(p, elWep(MV.skDown), p.x, p.y, 'wind');
    for (const r of [60, 124]) ringFx(p.x, p.y, r, r > 100 ? '#9fe6d8' : '#fff');
    VFX.dust(p.x, p.y, 14, 200);
    R.impact = Math.max(R.impact, 0.06);
    Snd.play('crash');
    Snd.play('wind');
    shake(9);
  } else if (kn(p, 'body.c2')) {
    groundRing(p, elWep(MV.skLand), p.x, p.y, 'stone');
    VFX.dust(p.x, p.y, 10, 170);
    Snd.play('stone');
    shake(5);
  }
  p.stairT = 0;
}
/** The two halves of the sea stand there a moment longer than water should. Then they remember. */
function* seaShuts(e, m, o, B) {
  const { walls, x0, y0, ca, sa, t1, N, GAP } = o,
    F = foesIn({ team: e.team, kind: e.kind, x: x0 + ca * 150, y: y0 + sa * 150, rad: 0 }, 260),
    at = v => ((v.x - x0) * ca + ((v.y - y0) * sa) / 0.7225),
    off = v => -(v.x - x0) * (sa / 0.85) + ((v.y - y0) * ca) / 0.8;
  for (const q of walls) {
    q.x0 = q.x;
    q.y0 = q.y;
    const d = 20 + ((q.id / 2) | 0) * GAP,
      w = (q.id % 2 ? 1 : -1) * 5;
    q.x1 = x0 + ca * d - (sa / 0.85) * w;
    q.y1 = y0 + sa * d + ca * w * 0.8;
    q.lean0 = q.lean;
    q.hi0 = q.hi;
  }
  yield* passing(0.55, (u, dt) => {
    for (const q of walls) {
      q.up = clamp((R.t - t1 - q.dl) / 0.14, 0, 1) * (1 + 0.06 * Math.sin(R.t * 14 + q.id));
      q.hi = lerp(q.hi0, Math.max(q.hi0, 34), u);
    }
    if (often(80, dt)) {
      const q = rnd.pick(walls);
      part(q.x + rnd.r(-14, 14), q.y, q.hi * q.up, { vx: rnd.r(-20, 20), vz: rnd.r(20, 90), g: 260, c: rnd() < 0.5 ? '#f4fffb' : '#8fe0dc', l: 0.6, s: rnd.r(1.2, 2.4) });
    }
  });
  Snd.play('water');
  shake(4);
  yield* passing(0.2, (u, dt) => {
    const k = u * u;
    for (const q of walls) {
      q.x = lerp(q.x0, q.x1, k);
      q.y = lerp(q.y0, q.y1, k);
      q.up = 1 + 0.3 * u;
      q.lean = q.lean0 * (1 - 2 * u);
    }
    // it takes back what it was made to give up
    for (const v of F) {
      const w = off(v);
      if (v.dead || v.gone || !hookable(v) || at(v) < -20 || at(v) > N * GAP + 40 || Math.abs(w) > 150) continue;
      const s = Math.min(1, dt * 11);
      moveIn(R.z, v, (sa / 0.85) * w * s, -ca * w * 0.8 * s, 'swim');
    }
  });
  R.impact = 0.11;
  flash(0.5, '#eafff8');
  hitstop(0.08);
  let any = 0;
  for (const v of foesIn(e, 340)) {
    const u = at(v),
      w = off(v);
    if (u > -14 && u < N * GAP + 24 && Math.abs(w) < 66 + v.rad && strike(e, v, B, v.x - ca * 8, v.y - sa * 8)) any++;
  }
  if (any) onPlayerHit(B, any);
  for (let i = 0; i < N; i++) {
    const x = x0 + ca * (18 + i * GAP),
      y = y0 + sa * (18 + i * GAP);
    breakProps(x, y, 30);
    VFX.splash(x, y, 4);
    for (let j = 0; j < 4; j++) part(x + rnd.r(-16, 16), y + rnd.r(-6, 6), rnd.r(10, 50), { vx: rnd.r(-80, 80), vy: rnd.r(-30, 30), vz: rnd.r(90, 240), g: 380, c: rnd() < 0.5 ? '#f4fffb' : '#8fe0dc', l: 0.8, s: rnd.r(1.6, 3.2) });
  }
  VFX.add({ k: 'cut', x: x0 + ca * 150, y: y0 + sa * 150, z: 6, a: Math.atan2(sa, ca), r: 310, w: 13, dur: 0.44, c: '#dffcf4' });
  for (let i = 1; i < 4; i++) ringFx(x0 + ca * 150, y0 + sa * 150, i * 52, i % 2 ? '#fff' : m.c);
  kick(Math.PI / 2, 12);
  shake(12);
  Snd.play('big');
  Snd.play('crash');
  Snd.play('splash');
  e.art.soft = 1;
  yield* passing(0.42, u => {
    for (const q of walls) q.up = 1.3 * (1 - u) ** 1.5;
  });
}
/** There are two of them, and they are never far apart. */
function* itsSister(e, m, s, o, B) {
  const { air, deep, W, ringUp, cc, SC, S } = o,
    F = foesIn({ team: e.team, kind: e.kind, x: s.x, y: s.y, rad: 0 }, 260);
  let b = null,
    bn = 0;
  for (const v of F) {
    // where it will meet the most people, and a captain counts for several
    const n = F.filter(q => dist(q, v) < 90).length + (v.kind === 'boss' ? 3 : 0);
    if (n > bn) {
      bn = n;
      b = v;
    }
  }
  const q = b ? freeSpot(R.z, b.x, b.y) : s,
    H = { h: 620, st: 0, jolt: 0, a: 0 },
    big = mkThing({
      what: 'bower', x: q.x, y: q.y, rad: 0, ours: false, hp: 1e9, inv: 1e9,
      draw(g, X, Y) {
        const k = clamp(1 - H.h / 620, 0, 1),
          j = H.jolt * Math.sin(R.t * 60) * 1.6,
          y = Y - H.h,
          rx = X + j - W[0] * ringUp;
        if (H.a > 0) {
          g.fillStyle = `rgba(10,8,26,${(0.16 + 0.34 * k) * H.a})`;
          g.beginPath();
          g.ellipse(X, Y, 26 + 40 * k, 12 + 20 * k, 0, 0, TAU);
          g.fill();
        }
        if (H.h > 600) return;
        if (y - ringUp > -40) drawChain(g, rx, y - ringUp + 4 * SC * 0.2 + (H.st === 1 ? 13 : 0), rx + 3, -30, cc, { sc: SC * 0.8 });
        PUP.put(g, H.st === 1 ? deep : air, X + j, y);
      },
    });
  try {
    S.on = 0;
    R.focus = { x: (e.x + q.x * 2) / 3, y: (e.y + q.y * 2) / 3 - 26, art: 1 };
    R.zoomT = 0.72;
    Snd.play('whistle');
    play(e, 'artTug', 0.13, 0.3);
    yield* passing(0.24, u => (H.a = u));
    yield* passing(0.22, u => (H.h = 600 * (1 - u ** 2.2)));
    H.h = 0;
    H.st = 1;
    H.jolt = 1;
    R.impact = 0.11;
    R.impA = null;
    flash(0.6, '#dfe9ff');
    shake(16);
    kick(Math.PI / 2, 14);
    hitstop(0.12);
    for (const n of ['iron', 'cannon', 'big', 'gong']) Snd.play(n);
    artHit(e, B, null, q.x, q.y);
    for (let i = 1; i < 5; i++) ringFx(q.x, q.y, i * 38, i % 2 ? '#fff' : m.c);
    quake(q.x, q.y, 74, m.c, 12);
    for (let i = 0; i < 9; i++) {
      const w = (i / 9) * TAU;
      VFX.dust(q.x + Math.cos(w) * 52, q.y + Math.sin(w) * 38, 4, 170);
      teeth(q.x + Math.cos(w) * 66, q.y + Math.sin(w) * 44, 10, 0.8);
    }
    clang(q.x, q.y, 26);
    breakProps(q.x, q.y, 110);
    e.art.soft = 1;
    yield* passing(0.4, u => (H.jolt = 1 - u));
    H.st = 2;
    Snd.play('cable');
    VFX.dust(q.x, q.y, 12, 150);
    R.zoomT = 0.9;
    yield* passing(0.34, u => {
      H.h = 620 * u * u;
      H.a = 1 - u;
    });
  } finally {
    big.gone = true;
  }
}
/** The other gates of the harbour: they stand up on the far side of everybody, and they shut this way. */
function* farGates(e, m, o, B) {
  const { w, N, GAP, H, ca, sa, S } = o,
    slot = PUP.mkSlot(),
    open = -0.95 * ca * ca * (ca < 0 ? -1 : 1),
    T_ = { tilt: 0, sig: -1 },
    row = [];
  const face = () => {
    if (T_.sig !== T_.tilt) FIG.giant(slot, w, Math.atan2(-sa, -ca) + open * (1 - T_.tilt / 90), (T_.sig = T_.tilt));
    return slot;
  };
  for (let i = 0; i < N; i++) {
    const q = (i - (N - 1) / 2) * GAP;
    row.push(
      mkThing({
        what: 'gate', x: o.x - sa * q, y: o.y + ca * q * 0.8, rad: 0, ours: false, hp: 1e9, inv: 1e9, up: 0, dl: Math.abs(q) / 420,
        draw(g, X, Y, t) {
          if (t.up <= 0) return;
          const k = t.up < 1 ? 1 - (1 - t.up) ** 3 * Math.cos(t.up * 5) : 1,
            hid = (1 - Math.min(1, k)) * H;
          g.globalAlpha = 1 - S.gone;
          g.fillStyle = 'rgba(16,12,34,.34)';
          g.beginPath();
          g.ellipse(X - ca * T_.tilt * 0.26, Y - sa * T_.tilt * 0.12, 13 + Math.abs(sa) * 11 + T_.tilt * 0.1, 7 + Math.abs(ca) * 4, 0, 0, TAU);
          g.fill();
          PUP.put(g, face(), X, Y + hid, 1, hid + 0.01);
          g.globalAlpha = 1;
        },
      }),
    );
  }
  try {
    R.focus = { x: o.x - ca * 52, y: o.y - sa * 44, art: 1 };
    for (const q of row) {
      VFX.decal(q.x, q.y, 15);
      VFX.dust(q.x, q.y, 6, 70);
    }
    Snd.play('stone');
    Snd.play('gong');
    shake(6);
    yield* passing(0.34, (u, dt) => {
      for (const q of row) q.up = clamp((u * 0.34 - q.dl * 0.7) / 0.2, 0, 1);
      if (often(40, dt)) {
        const q = rnd.pick(row);
        part(q.x + rnd.r(-14, 14), q.y + 2, 2, { vx: rnd.r(-40, 40), vz: rnd.r(60, 150), g: 380, c: rnd.pick(['#8a7a6a', '#c9b89a', '#5f5348']), l: 0.5, s: rnd.r(1.5, 3) });
      }
    });
    for (const q of row) q.up = 1;
    yield 0.1;
    Snd.play('charged');
    yield* passing(0.18, u => (T_.tilt = Math.round(90 * u * u)));
    T_.tilt = 90;
    R.impact = 0.1;
    let any = 0;
    for (const v of foesIn(e, 420)) {
      const dx = v.x - o.x,
        dy = (v.y - o.y) / 0.85,
        s = dx * ca + dy * sa,
        d = Math.abs(-dx * sa + dy * ca);
      if (d < (N * GAP) / 2 + 16 && s > -78 && s < 30 && strike(e, v, B, v.x + ca * 30, v.y + sa * 24)) any++;
    }
    if (any) onPlayerHit(B, any);
    for (const q of row) {
      breakProps(q.x - ca * 24, q.y - sa * 20, 26);
      VFX.dust(q.x - ca * 30, q.y - sa * 24, 8, 130);
    }
    quake(o.x - ca * 24, o.y - sa * 20, 60, m.c, 14);
    for (let i = 1; i < 4; i++) ringFx(o.x - ca * 24, o.y - sa * 20, i * 46, i % 2 ? '#fff' : m.c);
    flash(0.45, '#fff3d6');
    kick(Math.PI / 2, 12);
    shake(12);
    Snd.play('big');
    Snd.play('crash');
    Snd.play('gong');
  } finally {
    // they go together with the first ones
    for (const q of row)
      q.step = () => {
        if (S.gone >= 1 || !e.art) {
          q.gone = true;
          if (q === row[0]) PUP.drop(slot);
        }
      };
  }
}
/** Ground that burns for a while: the flames stand on it one behind the other, and light the night. */
function burnGround(e, m, x, y, r, s) {
  R.haz.push({ k: 'zone', own: e, m, x, y, t: 0, dur: s, rad: r, el: EL.kiln, tick: 0.35, arm: 0.15 });
  Snd.play('fire');
  for (let i = 0; i < 11; i++) {
    const w = i * 2.39996,
      q = r * 0.92 * Math.sqrt((i + 0.4) / 11),
      h = 11 + ((i * 7) % 5) * 2.2,
      f = 0.8 + (i % 4) * 0.13,
      t0 = R.t + i * 0.02;
    mkThing({
      what: 'blaze', x: x + Math.cos(w) * q, y: y + Math.sin(w) * q * 0.8, rad: 0, hp: 1e9, inv: 1e9, noShade: 1, glow: i % 3 ? 0 : 46, glowA: 0.5,
      step(o) {
        if (R.t - t0 > s + 0.1) o.gone = true;
      },
      draw(g, X, Y) {
        const t = R.t - t0,
          k = clamp(t * 7, 0, 1) * clamp((s - t) * 2.2, 0, 1);
        if (k <= 0) return;
        for (const [c, a, b] of [['#c8371f', 1, 1], ['#ff8a2e', 0.72, 0.76], ['#ffe08a', 0.4, 0.46]]) {
          const H = h * k * b * (0.86 + 0.2 * Math.sin(t * 13 * f + i)),
            W = h * 0.34 * a * k,
            sw = Math.sin(t * 9 * f + i * 1.7) * 2.6 * b;
          g.fillStyle = c;
          g.beginPath();
          g.moveTo(X - W, Y - W * 0.5);
          g.quadraticCurveTo(X - W * 1.1, Y - H * 0.5, X + sw, Y - H);
          g.quadraticCurveTo(X + W * 1.3 + sw * 0.3, Y - H * 0.42, X + W, Y - W * 0.5);
          g.quadraticCurveTo(X, Y + W * 0.5, X - W, Y - W * 0.5);
          g.fill();
        }
      },
    });
  }
}
/** Something goes up where it stands. */
function boom(e, B, x, y, c) {
  artHit(e, B, null, x, y);
  flash(0.22, '#ffcf8a');
  shake(7);
  kick(Math.atan2(y - e.y, x - e.x), 5);
  Snd.play('cannon');
  VFX.add({ k: 'pop', x, y, z: 11, r: B.rg * 1.15, dur: 0.24, c: '#fff' });
  ringFx(x, y, B.rg * 1.2, c);
  VFX.decal(x, y, B.rg * 0.6, 'scorch');
  for (let i = 0; i < 16; i++) {
    const q = rnd() * TAU,
      v = rnd.r(60, 210);
    part(x, y, 10, i % 3 ? { k: 3, vx: Math.cos(q) * v, vy: Math.sin(q) * v * 0.7, vz: rnd.r(40, 180), g: 260, c: rnd.pick(['#ffb347', '#ff7b2e', '#ffe08a']), l: rnd.r(0.25, 0.6), s: rnd.r(1.5, 3), gl: 1 } : { k: 2, vx: Math.cos(q) * 24, vy: Math.sin(q) * 14, vz: rnd.r(20, 46), c: rnd() < 0.5 ? '#6b6474' : '#8a8494', l: rnd.r(0.5, 1), s: rnd.r(4, 8), dr: 1 });
  }
}
/** Knuckles down, and the wrist goes up out of the picture. */
const handArt = col =>
  pic('bighand' + col, 104, 132, 8, b => {
    const dk = css(shade(col, -0.34)),
      md = css(shade(col, -0.14)),
      hi = css(mixC(col, '#ffffff', 0.5)),
      ink = '#3a1a2a';
    b.path(md, 'M-17 -132 L17 -132 L15 -66 L-15 -66 Z').path(hi, 'M-14 -132 L-7 -132 L-7 -84 L-12 -84 Z');
    // the back of the hand
    b.path(dk, 'M-16 -72 C-32 -62 -37 -46 -37 -22 L37 -22 C37 -46 32 -62 16 -72 Z');
    b.path(col, 'M-14 -72 C-29 -62 -34 -46 -34 -22 L30 -22 C30 -46 27 -60 14 -72 Z');
    b.path(hi, 'M-14 -68 C-25 -60 -30 -46 -30 -32 L-24 -32 C-23 -46 -18 -58 -8 -68 Z');
    // the cuff
    b.path('#7d2f3c', 'M-22 -90 L22 -90 L19 -72 L-19 -72 Z').path('#c0504a', 'M-19 -89 L14 -89 L12 -74 L-17 -74 Z').path('#f0c86a', 'M-23 -93 L23 -93 L23 -88 L-23 -88 Z');
    // four fingers, folded away underneath
    for (let i = 0; i < 4; i++) {
      const x = -27.5 + i * 18.3,
        y = -15 + (i === 1 ? 2 : i === 3 ? -3 : 0);
      b.disc(x, y, 10.4, ink, 16.5).disc(x, y, 9.4, dk, 15.4).disc(x - 0.8, y - 1.4, 8.4, col, 13.4).disc(x - 2.6, y - 6, 4, hi, 5.2);
    }
    for (let i = 0; i < 3; i++) b.line(ink, 1.6, -18.4 + i * 18.3, -46, -18.4 + i * 18.3, -20);
    // and the thumb, along the side
    b.path(ink, 'M-37 -56 C-52 -48 -52 -22 -42 -12 C-34 -8 -30 -18 -33 -28 Z').path(col, 'M-38 -53 C-49 -46 -49 -24 -41 -15 C-36 -12 -33 -19 -35.5 -28 Z').path(hi, 'M-41 -46 C-47 -40 -47 -30 -44 -24 C-42 -30 -42 -38 -38 -45 Z');
  });
/** Twelve were counted. The one after that is for the strongest who is left, and for whoever is as good as down. */
function* thirteenth(e, m, L, B) {
  const v = L.slice().sort((p, q) => q.hp - p.hp)[0];
  if (!v) return;
  const weak = w => w.hp < w.max * (w.kind === 'boss' ? 0.08 : 0.25);
  yield 0.24;
  num(e.x, e.y, 48, 'Thirteen', m.c, 1);
  Snd.play('reload');
  e.aim = angTo(e, v);
  e.f = Math.cos(e.aim) >= -0.02 ? 1 : -1;
  play(e, 'artPaceF', 0.42, 0.5);
  R.focus = { x: lerp(e.x, v.x, 0.62), y: lerp(e.y, v.y, 0.62), art: 1 };
  R.zoomT = 1.35;
  const mark = VFX.add({
    k: 'do', x: v.x, y: v.y, z: 16, dur: 2,
    draw(g, X, Y, u, o) {
      const p = clamp(o.t / 0.4, 0, 1),
        r = lerp(54, 11, p * (2 - p));
      o.x = v.x;
      o.y = v.y;
      g.globalAlpha = p;
      for (const [c, w] of [['#1b1330', 4], ['#ff5a3c', 2]]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        g.arc(X, Y, r, 0, TAU);
        for (let j = 0; j < 4; j++) {
          const b = (j * TAU) / 4 + p * 0.8;
          g.moveTo(X + Math.cos(b) * r * 0.5, Y + Math.sin(b) * r * 0.5);
          g.lineTo(X + Math.cos(b) * r * 1.6, Y + Math.sin(b) * r * 1.6);
        }
        g.stroke();
      }
      g.globalAlpha = 1;
    },
  });
  yield* land(e);
  yield 0.03;
  mark.dur = 0;
  R.impact = 0.1;
  R.zoomT = 1.1;
  for (const w of L) {
    if (w.dead || w.gone || (w !== v && !weak(w))) continue;
    const q = angTo(e, w);
    muzzle(e, B, q);
    tracer(e.x + Math.cos(q) * 18, e.y + Math.sin(q) * 14, 18, w.x, w.y, w.z + 15, '#ff8a4c', w === v ? 7 : 4, 0.34);
    if (weak(w)) w.hp = Math.min(w.hp, 1);
    w.inv = 0;
    const r = strike(e, w, B, e.x, e.y, true);
    if (r && r !== 'reflect' && e.kind === 'player') onPlayerHit(B, 1);
    if (w === v && w.kind === 'boss' && !w.dead) addPoise(w, w.poMax * 0.5, e);
  }
  flash(0.4, '#fff3d0');
  shake(9);
  kick(e.aim, 10);
  Snd.play('gun');
  Snd.play('cannon');
  yield 0.3;
}
/** First its shadow, then the hand itself, and whoever was still on the way up is on the way down. */
function* bigHand(e, x, y, B, c) {
  const W = e.kind === 'player' ? curWep() : {},
    s = handArt((W.look && W.look.c) || '#e8dcc4'),
    D = 0.32,
    F = 0.15,
    END = 1.15;
  VFX.add({
    k: 'do', x, y, dur: END,
    draw(g, X, Y, u, o) {
      const t = o.t,
        k = clamp(t / (D + F), 0, 1);
      if (t < D + F) {
        g.globalAlpha = 0.5 * k;
        g.fillStyle = '#1b1330';
        g.beginPath();
        g.ellipse(X, Y, 12 + 44 * k, 6 + 22 * k, 0, 0, TAU);
        g.fill();
        g.globalAlpha = 1;
      }
      if (t < D) return;
      const q = clamp((t - D) / F, 0, 1),
        after = t - D - F,
        sq = after < 0 ? 1.1 : 1 - 0.18 * Math.max(0, 1 - after / 0.14);
      g.globalAlpha = clamp((END - t) * 4, 0, 1);
      g.save();
      g.translate(X, Y + 7 - (1 - q * q) * 270);
      g.scale(1 + (1 - sq) * 0.7, sq);
      putPic(g, s, 0, 0);
      g.restore();
      g.globalAlpha = 1;
    },
  });
  Snd.play('whistle');
  yield D + F;
  artHit(e, B, null, x, y);
  for (const v of foesIn({ team: e.team, kind: e.kind, x, y, rad: 0 }, B.rg)) {
    if (v.z < 6 || v.dead || bulky(v) || v.kind === 'boss') continue;
    v.st = 'air';
    v.t = v.bnc = v.vx = v.vy = 0;
    v.vz = -560;
    v.spk = 1;
  }
  R.impact = 0.13;
  flash(0.6, '#ffe9b0');
  hitstop(0.13);
  shake(17);
  kick(Math.PI / 2, 15);
  quake(x, y, 92, c, 12);
  Snd.play('big');
  Snd.play('cannon');
  Snd.play('stone');
  for (let i = 1; i < 4; i++) ringFx(x, y, 40 + i * 30, i % 2 ? '#fff' : c);
  // only where they can be seen: behind the hand they would stand in front of it
  for (let i = 0; i < 8; i++) later(i * 0.01, () => teeth(x + Math.cos(i * 0.52 - 0.25) * 64, y + Math.sin(i * 0.52 - 0.25) * 34 + 5, 9, 0.7));
}
/** A ring that runs along the ground from a place and strikes everybody once. */
function groundRing(e, m, x, y, el) {
  R.haz.push({ k: 'ring', own: e, m, x, y, t: 0, r: 10, dur: m.rg / m.sp, el: EL[el] || elOf(m), hits: new Set() });
}

/* ---------- what the last blow of a string leaves behind ---------- */
const ENDING = {
  blade: {
    go(p) {
      const B = elWep(MV.skWave),
        far = (G.mast.blade | 0) >= 6 ? 190 : 130,
        hits = new Set();
      for (let i = -1; i < 2; i++) shot(p, Object.assign({}, B, { pierce: 1 }), p.aim + i * 0.34, { shp: 'wave', z: 5, dur: far / B.sp, hits });
      Snd.play('dash');
    },
  },
  heavy: {
    go(p) {
      const x = p.x + Math.cos(p.aim) * 30,
        y = p.y + Math.sin(p.aim) * 24;
      soon(p, 0.28, () => {
        const B = elWep(MV.skAfter);
        artHit(p, B, null, x, y);
        quake(x, y, 54, '#ffcf8a', 8);
        for (let i = 0; i < 5; i++) teeth(x + Math.cos(i * 1.257 + 0.4) * 46, y + Math.sin(i * 1.257 + 0.4) * 29, 9, 0.7);
        Snd.play('stone');
        Snd.play('big');
      });
    },
  },
  spear: {
    go(p) {
      const B = elWep(MV.skEye),
        ca = Math.cos(p.aim),
        sa = Math.sin(p.aim) * 0.85;
      artHit(p, B);
      R.haz.push({ k: 'thrust', e: p, x: p.x, y: p.y, z: 0, dir: p.aim, rg: B.rg, wd: 20, t: 0, dur: 0.26, el: elOf(B) });
      for (let i = 0; i < 4; i++) VFX.add({ k: 'star', x: p.x + ca * (60 + i * 34), y: p.y + sa * (60 + i * 34), z: 14, r: 13 - i * 2, dur: 0.2 + i * 0.05, c: '#fff' });
      kick(p.aim, 4);
      Snd.play('ting');
    },
  },
  fists: {
    go(p) {
      const B = elWep(MV.skAir),
        a = p.aim;
      artHit(p, B);
      VFX.add({
        k: 'do', x: p.x, y: p.y, z: 12, dur: 0.3,
        draw(g, X, Y, u) {
          const q = Math.atan2(Math.sin(a) * 0.62, Math.cos(a)),
            r = 26 + 76 * (1 - (1 - u) * (1 - u));
          for (let i = 0; i < 3; i++) VFX.crescent(g, X, Y, r * (1 - i * 0.17), 0.62, q - 0.62 + i * 0.1, q + 0.62 - i * 0.1, r * (0.24 - i * 0.05), i ? '#ffd9a0' : '#fff', (0.9 - i * 0.24) * (1 - u));
        },
      });
      VFX.dust(p.x + Math.cos(a) * 34, p.y + Math.sin(a) * 28, 8, 130);
      kick(a, 5);
      Snd.play('dash');
      Snd.play('thud');
    },
  },
  /** The ball does not know that it has already been useful. */
  gun: {
    arm(p) {
      const old = p.mv.got,
        seen = new Set();
      let n = 3;
      p.mv = Object.assign({}, p.mv, {
        got(a, v) {
          if (old) old(a, v);
          if (seen.has(v)) return;
          seen.add(v);
          if (n === 3) {
            n--;
            hopOn(p, v, seen, 3);
          }
        },
      });
    },
  },
  twin: {
    go(p) {
      const B = elWep(MV.skFive);
      for (let i = 0; i < 5; i++) shot(p, B, p.aim + (i - 2) * 0.42, { dur: 0.9, z: 14 });
      if (typeof plumes === 'function') plumes(p.x + Math.cos(p.aim) * 16, p.y + Math.sin(p.aim) * 12, 14, 7, '#f7faff', 70);
      Snd.play('dash');
    },
  },
  buckler: {
    go(p) {
      gongRing(p, 88);
      artHit(p, elWep(MV.skRing), null, p.x, p.y);
      turnShots(p, p.x, p.y, 96);
    },
  },
  kicks: {
    go(p) {
      gust(p, elWep(MV.skTail), { r: 26, far: 190, sp: 330, c: '#cfeaff' });
      Snd.play('wind');
    },
  },
  anchor: {
    go(p) {
      STYLE.anchor.beyond(p);
      soon(p, 0.1, () => drawIn(p, { x: p.x + Math.cos(p.aim) * 34, y: p.y + Math.sin(p.aim) * 28 }, 104, 0.42, '#ffcf8a', 330, 14));
    },
  },
};
/** What this captain's strings end in, if they have learned it. */
const ends = p => (kn(p, artKey(p) + '.r') ? ENDING[artKey(p)] : null);
/** From one to the next: a shot that has gone through somebody looks for the nearest one it has not met yet. */
function hopOn(p, v, seen, n) {
  if (!n) return;
  const o = foesIn({ team: p.team, kind: p.kind, x: v.x, y: v.y, rad: 0 }, 130).find(q => !seen.has(q));
  if (!o) return;
  seen.add(o);
  soon(p, 0.07, () => {
    if (o.dead || o.gone) return;
    const B = elWep(MV.skRico),
      s = q => 14 * (q.look ? q.look.scale || 1 : 1) + q.z;
    tracer(v.x, v.y, s(v), o.x, o.y, s(o), '#ffd98a', 3, 0.2);
    VFX.add({ k: 'star', x: v.x, y: v.y, z: s(v), r: 9, dur: 0.14, c: '#fff' });
    Snd.play('ting');
    if (strike(p, o, B, v.x, v.y)) onPlayerHit(B, 1);
    hopOn(p, o, seen, n - 1);
  });
}
