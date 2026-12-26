/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake rooms: what is behind every door, who is in there at this hour, and getting in and out again.
   A room is an ordinary zone, so walking, talking and fighting work in it as they do in the street. What you can do with
   the people and things inside is in trade.js and play.js. */
'use strict';
const ROOMS = (() => {
  const TOP = INDOORS.TOP,
    UP = -Math.PI / 2, // facing away from the viewer
    DN = Math.PI / 2, // facing the viewer
    RT = 0.42, // facing right, a little toward the viewer
    LT = Math.PI - 0.42;

  /* ---------- what each house is called ---------- */
  const NAME = {
    brinehook: { tavern: 'The Dry Anchor', hall: 'the Weigh House' },
    thistledown: { tavern: 'The Woolly Truth', hall: 'the Wool Hall', mill: 'the mill' },
    tombola: { tavern: 'The Third Cup', hall: 'the Big Top' },
    lanternfen: { tavern: 'The Low Wick', hall: 'the Lamp House' },
    cinderquay: { tavern: 'The Quenched Thirst', hall: 'the Furnace Hall' },
    orchardback: { tavern: 'The Slow Barrel' },
    vireglass: { tavern: 'The Flattering Light', hall: 'the Mirror Salon' },
    hollowpine: { tavern: 'The Second Blanket', hall: 'the Long Hall' },
    paperwick: { tavern: 'The Margin', hall: 'the Registry' },
    kettledrum: { tavern: 'The Offbeat', hall: 'the Drum House' },
    gloamharbour: { tavern: 'The Sunk Cost', den: 'the Back Room' },
    toll: { tavern: 'The Eleventh Hour', hall: 'the Vigil' },
  };
  const PLAINN = { shop: 'the shop', smith: 'the smithy', clinic: 'the clinic', tailor: "the tailor's", home: 'the house', mill: 'the mill', den: 'the back room', hermit: "Granny Thumb's hut", hall: 'the hall', tavern: 'the tavern' };
  const FLAGN = { ledger: 'the Ledger office', pirate: "the captains' hall", free: 'the harbour council', choir: 'the Choir house', player: 'your hall', rival: 'the usurper’s hall' };
  const nameOf = (isl, kind) => (kind === 'flag' ? FLAGN[G.isl[isl].own] || 'the hall' : (NAME[isl] || {})[kind] || PLAINN[kind] || 'the house');
  const cap = s => s[0].toUpperCase() + s.slice(1);

  /* ---------- the plans ---------- */
  /** What a shop has on its shelves, by island. */
  const STOCK = {
    brinehook: ['pots', 'odds', 'cloth'],
    thistledown: ['cloth', 'bread', 'pots'],
    tombola: ['odds', 'odds', 'cloth'],
    lanternfen: ['potions', 'pots', 'odds'],
    cinderquay: ['arms', 'odds', 'pots'],
    orchardback: ['fruit', 'bread', 'pots'],
    vireglass: ['potions', 'cloth', 'odds'],
    hollowpine: ['cloth', 'arms', 'bread'],
    paperwick: ['books', 'rolls', 'books'],
    kettledrum: ['pots', 'odds', 'rolls'],
    gloamharbour: ['arms', 'potions', 'odds'],
    toll: ['pots', 'books', 'potions'],
  };
  /**
   * W and D in tiles of floor, door the left tile of the way out, win where the windows are, wart where pictures hang (units from the
   * left wall). fill(q) puts things in: q.p(kind, x, y, extra) furniture, q.s(x, y, act, facing, extra) a place for somebody.
   */
  const PLAN = {
    tavern: {
      W: 16,
      D: 10,
      door: 7,
      view: 205,
      win: [128],
      fill(q) {
        q.p('backbar', 60, 3, { w: 92 });
        q.p('bar', 60, 37, { w: 92, hw: 48 });
        q.s(60, 20, 'wipe', DN, { job: 'barkeep' });
        q.p('hearth', 172, 7);
        q.p('stairs', 230, 9);
        // Orchardback's barrel is the reason for the tavern, and possibly for the island
        if (q.isl === 'orchardback') q.p('cask', 230, 66);
        else q.p('kegs', 236, 62);
        q.p('rug', 128, 128, { w: 64, h: 34 });
        for (const x of [28, 50, 72, 94]) {
          q.p('stool2', x, 49);
          q.s(x, 50, 'sitdrink', UP, { mug: 1 });
        }
        // two by the window, two by the fire
        q.p('table', 34, 96, { n: 0 });
        q.p('chair2', 13, 97, { f: 1 });
        q.p('chair2', 55, 97, { f: -1 });
        q.s(13, 98, 'sittalk', RT);
        q.s(55, 98, 'sitdrink', LT, { mug: 1 });
        q.p('table', 224, 118, { n: 1 });
        q.p('chair2', 203, 119, { f: 1 });
        q.p('chair2', 245, 119, { f: -1 });
        q.s(203, 120, 'sitdrink', RT, { mug: 1 });
        q.s(245, 120, 'sittalk', LT);
        q.p('ltable', 158, 82, { w: 62, hw: 32 });
        for (const x of [140, 176]) {
          q.p('stool2', x, 65);
          q.p('stool2', x, 93);
          q.s(x, 66, 'sitdrink', DN, { crew: 1, mug: 1 });
          q.s(x, 94, 'sittalk', UP, { crew: 1 });
        }
        q.p('dicetable', 34, 148);
        q.s(9, 143, 'arms', RT, { late: 1 });
        q.s(200, 24, 'arms', DN, { late: 1 });
        q.p('chande', 128, 104);
        q.p('plant2', 247, 154);
      },
    },
    shop: {
      W: 13,
      D: 8,
      door: 5,
      win: [106],
      fill(q) {
        const g = STOCK[q.isl] || STOCK.brinehook;
        q.p('shelf2', 27, 3, { g: g[0] });
        q.p('shelf2', 73, 3, { g: g[1], n: 1 });
        q.p('shelf2', 140, 3, { g: g[2], n: 2 });
        q.p('wrack', 184, 4, { n: q.r.i(0, 3) });
        q.p('bar', 52, 41, { w: 76, hw: 40, k2: 'shop' });
        q.s(52, 24, 'write', DN, { job: 'keeper' });
        q.p('barrels', 16, 118);
        q.p('crates', 188, 118, { v: 1 });
        q.p('mannequin', 172, 66, { c: q.I.s, d: q.I.s2 });
        q.p('rug', 104, 92, { w: 60, h: 32 });
        q.p('floorlamp', 112, 26);
        q.s(140, 40, 'look', UP);
      },
    },
    smith: {
      W: 12,
      D: 8,
      door: 5,
      win: [],
      dark: 1,
      fill(q) {
        q.p('forge2', 96, 15);
        q.p('anvil3', 98, 54);
        q.p('quench', 146, 46);
        q.p('wrack', 26, 4, { n: 0 });
        q.p('wrack', 164, 4, { n: 1 });
        q.p('ingots', 26, 56);
        q.p('crates', 174, 114, { v: 1 });
        q.p('barrels', 17, 116);
        q.s(118, 58, 'work', LT, { job: 'smith', holdW: 1 });
      },
    },
    clinic: {
      W: 12,
      D: 8,
      door: 5,
      win: [40, 156],
      fill(q) {
        q.p('cot', 20, 42, { who: q.r.chance(0.7) ? { look: someone(q.r, q.isl) } : null });
        q.p('cot', 56, 42);
        q.p('screen2', 90, 30);
        q.p('cabinet', 120, 4);
        q.p('desk2', 156, 42);
        q.s(156, 25, 'write', DN, { job: 'doctor' });
        q.p('stool2', 156, 60);
        q.p('plant2', 184, 118);
        q.p('rug', 96, 92, { w: 52, h: 28 });
      },
    },
    tailor: {
      W: 11,
      D: 8,
      door: 4,
      win: [72],
      fill(q) {
        q.p('loom', 24, 14);
        q.s(24, 28, 'sew', UP, { job: 'tailor' });
        q.p('shelf2', 116, 3, { g: 'cloth' });
        q.p('tall', 154, 9);
        q.p('mannequin', 62, 20, { c: q.I.s, d: q.I.s2 });
        q.p('mannequin', 84, 24, { c: q.I.s2, d: q.I.s });
        q.p('ltable', 40, 84, { w: 52, hw: 27 });
        q.p('bales', 156, 116);
        q.p('rug', 118, 80, { w: 48, h: 26 });
      },
    },
    home: {
      W: 11,
      D: 8,
      door: 4,
      win: [70],
      fill(q) {
        // no two houses on a street are arranged alike
        const m = q.n % 2 ? x => 176 - x : x => x,
          f = q.n % 2 ? -1 : 1;
        q.p('bed', m(17), 40, { bed: 1, act: undefined });
        q.p('bed', m(48), 40, { bed: 1, act: undefined, c: q.I.s2 });
        q.p('dresser', m(148), 9, { id: `dr.${q.isl}.${q.n}`, open: !!G.done[`dr.${q.isl}.${q.n}`] });
        q.p(['stove', 'hearth', 'stove'][q.n % 3], m(105), q.n % 3 === 1 ? 7 : 11);
        q.p('table', m(126), 78, { n: q.n + 1 });
        q.p('chair2', m(105), 79, { f });
        q.p('chair2', m(147), 79, { f: -f });
        q.s(m(105), 80, 'sittalk', f > 0 ? RT : LT);
        q.s(m(147), 80, 'sitdrink', f > 0 ? LT : RT, { mug: 1 });
        q.s(m(96), 40, 'arms', DN);
        q.p('rug', 84, 88, { w: 44, h: 24, fur: q.isl === 'hollowpine' ? 1 : 0 });
        q.p('plant2', m(168), 118);
        if (q.n % 3 === 2) q.p('spinwheel', m(20), 112);
        else q.p('shelf2', m(24), 112, { g: q.r.pick(['books', 'pots', 'bread']), hw: 21, n: q.n });
        if (q.n === 1) q.p('stash', m(146), 116, { id: 'st.' + q.isl, open: !!G.done['st.' + q.isl], hidden: G.done['st.' + q.isl] ? 0 : 1 });
      },
    },
    flag: {
      W: 14,
      D: 9,
      door: 6,
      win: [],
      fill(q) {
        const own = G.isl[q.isl].own,
          led = own === 'ledger';
        q.p('shelf2', 26, 3, { g: led ? 'files' : own === 'choir' ? 'books' : 'arms' });
        if (led || own === 'free' || own === 'choir') {
          q.p('desk2', 100, 44);
          q.s(100, 27, 'write', DN, { office: 1 });
        } else {
          q.p('throne', 100, 13);
          q.s(100, 30, own === 'player' ? 'guard2' : 'arms', DN, { office: 1 });
        }
        q.p('chest3', 148, 11, { id: 'sr.' + q.isl, open: !!G.done['sr.' + q.isl] });
        q.p('cell', 192, 34, { id: 'pr.' + q.isl, who: held(q.isl), open: !!G.done['pr.' + q.isl] });
        q.p('maptable', 40, 84);
        q.p('rug', 112, 98, { w: 56, h: 30 });
        q.p('wrack', 66, 4, { n: 1 });
        q.p('floorlamp', 126, 30);
        if (own !== 'player') {
          q.s(162, 62, 'guard2', DN, { watch: 1 });
          q.s(70, 132, 'guard2', RT, { watch: 1 });
        } else q.s(162, 62, 'guard2', DN, { watch: 1 });
      },
    },
    hall: { W: 16, D: 10, door: 7, view: 205, win: [28, 228], fill: q => (HALL[q.isl] || HALL.brinehook)(q) },
    den: {
      W: 12,
      D: 9,
      door: 5,
      win: [],
      dark: 1,
      fill(q) {
        q.p('bar', 44, 37, { w: 64, hw: 34 });
        q.p('shelf2', 44, 3, { g: 'potions' });
        q.s(44, 20, 'arms', DN, { fence: 1 });
        q.p('dicetable', 140, 62);
        q.s(113, 58, 'sitdrink', RT, { mug: 1, guest: 1 });
        q.p('stool2', 113, 57);
        q.s(167, 58, 'arms', LT, { guest: 1 });
        q.p('kegs', 168, 14);
        q.p('wrack', 110, 4, { n: 1 });
        q.p('crates', 18, 128, { v: 0 });
        q.p('table', 40, 92, { n: 2 });
        q.p('chair2', 19, 93, { f: 1 });
        q.s(19, 94, 'slump', RT, { guest: 1 });
        q.p('chande', 98, 90);
        q.p('rug', 98, 98, { w: 48, h: 26 });
      },
    },
    mill: {
      W: 10,
      D: 8,
      door: 4,
      win: [130],
      fill(q) {
        q.p('sacks', 22, 20);
        q.p('sacks', 142, 40);
        q.p('barrels', 144, 116);
        q.p('millstone', 74, 34);
        q.p('ladder', 116, 8);
        q.p('bales', 24, 112);
        q.p('stash', 134, 74, { id: 'st.mill.' + q.isl, open: !!G.done['st.mill.' + q.isl], hidden: G.done['st.mill.' + q.isl] ? 0 : 1 });
      },
    },
    hermit: {
      W: 10,
      D: 8,
      door: 4,
      win: [80],
      fill(q) {
        q.p('bed', 18, 40, { c: '#c96f3a', free: 1 });
        q.p('shelf2', 130, 4, { g: 'potions' });
        q.p('table', 108, 78, { n: 1 });
        q.p('chair2', 87, 79, { f: 1 });
        q.p('rug', 76, 92, { w: 44, h: 24 });
        q.p('kettle', 84, 34, { act: 'tea' });
        q.p('plant2', 14, 118);
        q.p('floorlamp', 46, 20);
      },
    },
  };
  /** The one great room each island is proud of. The thing in the middle is what you can do there. */
  const HALL = {
    brinehook(q) {
      q.p('bigscale', 128, 42);
      q.p('shelf2', 70, 3, { g: 'files' });
      q.p('desk2', 200, 36);
      q.s(200, 19, 'write', DN, { host: 1 });
      q.p('crates', 26, 60, { v: 0 });
      q.p('barrels', 32, 116);
      q.p('nets', 226, 122);
      q.p('rug', 128, 96, { w: 74, h: 38 });
    },
    thistledown(q) {
      q.p('loom', 58, 16);
      q.p('loom', 198, 16);
      q.s(58, 30, 'sew', UP, { host: 1 });
      q.p('bigloom', 128, 14);
      q.p('spinwheel', 34, 82);
      q.p('bales', 224, 60);
      q.p('bales', 30, 124);
      q.p('bales', 226, 126);
      q.p('rug', 128, 96, { w: 74, h: 38, fur: 1 });
    },
    tombola(q) {
      q.p('ring2', 128, 92, { act: 'ring' });
      q.p('drum', 30, 22, { act: undefined });
      q.p('barrels', 234, 24);
      q.s(128, 30, 'talk', DN, { host: 1 });
      for (const [x, y, th] of [[16, 60, RT], [12, 96, RT], [240, 62, LT], [244, 100, LT], [64, 24, DN], [192, 24, DN]]) q.s(x, y, 'cheer', th, { guest: 1 });
      q.p('chande', 128, 88);
    },
    lanternfen(q) {
      q.p('lampwall', 90, 5);
      q.p('lampwall', 166, 5);
      q.p('floorlamp', 40, 40);
      q.p('floorlamp', 216, 40);
      q.s(128, 34, 'look', DN, { host: 1 });
      q.p('tank', 34, 96);
      q.p('ltable', 214, 104, { w: 56, hw: 29 });
      q.p('rug', 128, 92, { w: 70, h: 36 });
    },
    cinderquay(q) {
      q.p('crucible', 128, 16);
      q.p('anvil3', 66, 56);
      q.p('quench', 200, 50);
      q.p('orecart', 32, 96);
      q.p('ingots', 224, 100);
      q.p('barrels', 22, 30);
      q.s(90, 60, 'work', LT, { host: 1, holdW: 1 });
      q.p('wrack', 226, 4, { n: 2 });
    },
    vireglass(q) {
      q.p('glassme', 128, 12);
      q.p('floorlamp', 88, 16);
      q.p('floorlamp', 168, 16);
      q.p('screen2', 44, 20);
      q.p('tall', 212, 12);
      q.p('mirror', 28, 92);
      q.p('mirror', 228, 92);
      q.s(176, 46, 'arms', DN, { host: 1 });
      q.p('rug', 128, 94, { w: 78, h: 40 });
      q.p('chande', 128, 84);
    },
    hollowpine(q) {
      q.p('feastfire', 128, 22, { act: 'feast' });
      q.p('ltable', 68, 80, { w: 78, hw: 41, feast: 1 });
      q.p('ltable', 190, 80, { w: 78, hw: 41, feast: 1 });
      for (const x of [46, 90, 168, 212]) {
        q.p('stool2', x, 63);
        q.p('stool2', x, 92);
        q.s(x, 64, 'sitdrink', DN, { mug: 1, late: 1 });
        q.s(x, 93, 'sittalk', UP, { late: 1 });
      }
      q.s(170, 34, 'talk', DN, { host: 1 });
      q.p('kegs', 226, 14);
      q.p('wrack', 28, 5, { n: 2 });
      q.p('rug', 128, 126, { w: 54, h: 28, fur: 1 });
    },
    paperwick(q) {
      q.p('shelf2', 50, 3, { g: 'files' });
      q.p('shelf2', 94, 3, { g: 'files', n: 1 });
      q.p('shelf2', 162, 3, { g: 'files', n: 2 });
      q.p('shelf2', 206, 3, { g: 'books', n: 3 });
      q.p('bigbook', 128, 40);
      q.p('desk2', 40, 72);
      q.p('desk2', 216, 72);
      q.s(40, 55, 'write', DN, { host: 1 });
      q.s(216, 55, 'write', DN, { clerk: 1 });
      q.p('floorlamp', 92, 34);
      q.p('floorlamp', 164, 34);
      q.p('rug', 128, 96, { w: 60, h: 34 });
    },
    kettledrum(q) {
      q.p('greatdrum2', 128, 22);
      for (const [x, y, v] of [[64, 34, 0], [202, 34, 1], [36, 74, 2], [220, 74, 3]]) q.p('drum', x, y, { v, act: undefined });
      q.s(170, 44, 'drum', DN, { host: 1, holdW: 1 });
      q.p('rug', 128, 98, { w: 80, h: 42 });
    },
    toll(q) {
      q.p('vigilbell', 128, 20);
      q.p('floorlamp', 80, 20);
      q.p('floorlamp', 176, 20);
      q.s(178, 48, 'sit', DN, { host: 1 });
      q.p('candles', 40, 40);
      q.p('candles', 216, 40);
      q.p('candles', 40, 112);
      q.p('candles', 216, 112);
      q.p('rug', 128, 92, { w: 72, h: 38 });
      q.p('shelf2', 226, 4, { g: 'books' });
    },
  };

  /* ---------- people who are only passing through ---------- */
  /** A stranger's face and clothes, in the island's fashion. */
  function someone(r, isl) {
    const W = WEAR[isl] || WEAR.brinehook;
    return OF({
      skin: r.pick(['#f0c9a4', '#c98d5e', '#8a5636', '#5a3524', '#e0b088']),
      hair: r.pick(HAIRS),
      hairC: r.pick(['#1f1a28', '#6b3f2a', '#b5452c', '#e0c070', '#cfd6e0', '#4a2f24']),
      outfit: r.pick(W.o),
      topC: r.pick(W.t),
      top2: r.pick(W.u),
      pants: r.pick(['#4a4458', '#5a4a3a', '#3a4a5a', '#6a5a4a']),
      hat: r.pick(['none', 'bandana', 'tricorn', 'beanie', 'wide', 'none']),
      hatC: r.pick(W.c),
      beard: r.chance(0.35) ? r.pick(BEARDS) : 'none',
      face: r.pick(FACES),
      build: r.r(0.94, 1.18),
      scale: r.r(0.96, 1.08),
      acc: r.pick(['none', 'scarf', 'earring', 'eyepatch', 'none']),
      accC: r.pick(W.c),
      skirt: r.chance(0.3),
    });
  }
  const WHO = ['A deckhand between ships', 'A card player', 'A retired bosun', 'A whaler with nine fingers', 'A lady with a locked box', 'A cook with opinions', 'A loud cousin', 'A pilot who has seen things', 'A diver, still dripping', 'A man counting his change'];
  /** Who the owners of an island have behind bars. Set free, they stay free. */
  function held(isl) {
    if (G.done['pr.' + isl] || G.isl[isl].own === 'player') return null;
    const r = RNG(strHash('cell' + isl) ^ G.seed);
    return someone(r, isl);
  }

  /* ---------- building one ---------- */
  function make(isl, kind, b) {
    const P_ = PLAN[kind] || PLAN.home,
      I = INDOORS.INSIDE[isl] || INDOORS.INSIDE[kind === 'hermit' ? 'cinderquay' : 'brinehook'],
      F = TOP / 16,
      z = mkZone('room:' + isl + ':' + kind + (b ? b.i : ''), P_.W + 2, F + P_.D + 2, 'room', T.VOID),
      n = b ? Math.max(0, WORLD.info[isl].houses.findIndex(h => h.b === b)) : 0,
      r = RNG(strHash(z.id) ^ G.seed ^ dayOf());
    for (let y = 0; y < P_.D; y++) for (let x = 1; x <= P_.W; x++) z.t[(y + F) * z.w + x] = T.FLOOR;
    for (const x of [1, 2]) z.t[(F + P_.D) * z.w + P_.door + x] = T.FLOOR;
    Object.assign(z, {
      room: kind,
      isle: ISLES[isl].small ? null : isl,
      own: isl,
      b,
      view: P_.view || 200,
      seats: [],
      exitY: (F + P_.D) * 16 + 7,
      doorX: 16 + (P_.door + 1) * 16,
      dark: P_.dark,
    });
    z.lit = () => litNow(z);
    z.spawn = { x: z.doorX, y: (F + P_.D) * 16 - 9 };
    const q = {
      isl,
      I,
      r,
      n,
      z,
      p(k, x, y, o) {
        const H = THING[k] || {};
        return addProp(z, Object.assign({ k, v: isl, x: 16 + x, y: TOP + y, isl, r: H.r === undefined ? (H.hw ? 1 : 0) : H.r, hw: H.hw, dep: H.dep, light: H.light, lz: H.lz, act: H.act, flat: H.flat, up1: H.up1 }, o));
      },
      s(x, y, act, th, o) {
        z.seats.push(Object.assign({ x: 16 + x, y: TOP + y, act, th }, o));
      },
    };
    const wart = I.art ? walls(P_, kind, I, r, isl) : [];
    P_.fill(q);
    INDOORS.shell(z, { isl: INDOORS.INSIDE[isl] ? isl : 'cinderquay', kind, W: P_.W, D: P_.D, door: P_.door, win: P_.win, wart });
    return z;
  }
  /** Pictures go where there is bare wall. */
  function walls(P_, kind, I, r, isl) {
    const free = { tavern: [204], shop: [], smith: [66], clinic: [92], tailor: [92], home: [], flag: [82, 166], hall: [], den: [80, 140], mill: [30, 84], hermit: [54] }[kind] || [],
      own = G.isl[isl] && G.isl[isl].own;
    return free.map((x, i) => [x, kind === 'flag' ? ['notices', 'map'][i] : kind === 'den' ? ['target', 'skull'][i] : I.art[(i + r.i(0, 3)) % I.art.length], own]);
  }
  const NOON = [214, 205, 198],
    LATE = [122, 104, 122];
  /** Daylight through the windows, or what is left when there is none. */
  function litNow(z) {
    const h = hourOf(),
      sun = z.dark ? 0 : z.isle && ISLES[z.isle].dusk ? 0.12 : Math.sqrt(clamp(1 - Math.abs(h - 12.6) / 7, 0, 1)) * (foulWx() ? 0.7 : 1);
    return LATE.map((v, i) => lerp(v, NOON[i], sun));
  }

  /* ---------- who is in ---------- */
  /** The residents whose day has them in this room right now. */
  function due(z) {
    if (!z.isle) return [];
    const I = WORLD.info[z.isle],
      h = hourOf(),
      L = [];
    for (let i = 0; i < JOBS.length; i++) {
      const d = npcDef(z.isle, i),
        w = npcPlace(d, I.spots, I.houses, h);
      if (w.in === z.room && (z.room !== 'home' || w.at === z.b)) L.push(d);
    }
    return L;
  }
  const asleep = () => {
    const h = hourOf();
    return h >= 22.5 || h < 6.4;
  };
  const seatFor = (z, d) => z.seats.find(s => !s.who && s.job === d.job) || z.seats.find(s => !s.who && !s.job && !s.office && !s.watch && !s.host && !s.guest && !s.fence && !s.clerk && !s.crew) || z.seats.find(s => !s.who && s.crew);
  /** Put somebody in a seat, either already there or coming in through the door. */
  function sit(z, s, o, walkIn) {
    const e = mkEnt(
      Object.assign({ kind: 'npc', team: 'neutral', isl: z.isle, spd: 46, post: 1, step: roomStep, x: walkIn ? z.doorX : s.x, y: walkIn ? z.exitY - 8 : s.y }, o),
    );
    if (s.mug) e.look = Object.assign({}, e.look, { wpn: { k: 'mug' } });
    s.who = e;
    e.seat = s;
    if (walkIn) e.goal = s;
    else settle(e);
    R.ents.push(e);
    return e;
  }
  function settle(e) {
    const s = e.seat;
    e.goal = null;
    e.x = s.x;
    e.y = s.y;
    e.act = s.act;
    e.th = s.th;
    e.holdW = !!(s.mug || s.holdW);
    e.noShade = /^sit|slump/.test(s.act);
  }
  /** One of the people in a room: to their place, out of the door, or staying where they are and passing the time. */
  function roomStep(e, dt) {
    if (R.brawl || e.st === 'down') return;
    const g = e.goal;
    if (!g) {
      const o = e.d && R.ents.find(q => q !== e && q.d && q.kind === 'npc' && !q.goal && dist(q, e) < 60);
      if (o && often(0.03, dt) && !UI.talking) townChat(e, o);
      if (!e.saw && dist(e, R.p) < 56) {
        e.saw = 1;
        if (e.d) greet(e);
      }
      return;
    }
    e.act = null;
    e.th = undefined;
    e.noShade = 0;
    const d = hypot(g.x - e.x, g.y - e.y);
    if (d < 3) {
      if (e.leaving) {
        e.gone = true;
        Snd.play('door');
      } else settle(e);
    } else if (d < 22 && !e.leaving) {
      // the last step is into the chair, past the table
      const k = Math.min(1, (46 * dt) / d);
      e.x += (g.x - e.x) * k;
      e.y += (g.y - e.y) * k;
      e.mvA = R.t;
    } else goTo(e, g.x, g.y, 46, dt);
  }
  function occupy(z) {
    const r = RNG(strHash(z.id) ^ G.seed ^ (dayOf() * 31)),
      home = z.room === 'home',
      beds = z.props.filter(p => p.bed);
    z.people = new Map();
    // there is always somebody nobody knows, and they get there before the regulars do
    z.seats
      .filter(s => s.guest)
      .concat(z.room === 'tavern' ? r.shuffle(z.seats.filter(s => !s.job && !s.crew && !s.late)).slice(0, hourOf() > 17 || hourOf() < 2 ? 3 : 2) : [])
      .forEach((s, i) => sit(z, s, { n: r.pick(WHO), look: someone(r, z.isle), stranger: 1 + i, stock: r.i(1, 1e6), on: TRADE.stranger }));
    due(z).forEach((d, i) => {
      if (home && asleep()) {
        if (beds[i]) beds[i].who = d;
        return;
      }
      const s = seatFor(z, d);
      if (s) z.people.set(d.i, sit(z, s, { d, job: d.job, n: d.n, look: d.look }));
    });
    // your own crew take the long table
    if (z.room === 'tavern')
      G.crew.forEach((c, i) => {
        const s = c.on && !c.away && z.seats.find(q => q.crew && !q.who);
        if (s) sit(z, s, { crewI: i, n: crewDef(c).n, look: crewDef(c).look, on: () => UI.act('ctalk', String(i)) });
      });
    let dozing = 0;
    for (const s of z.seats) {
      if (s.who) continue;
      if (asleep() && z.room === 'flag' && z.own && G.isl[z.own].own !== 'player') {
        // after hours there is one watchman, and he has had a long day
        if (s.watch && !dozing++) {
          const e = sit(z, s, watchman(z, s, r));
          e.act = 'slump';
          e.noShade = 1;
          e.on = q => say(q, 'Mmf. Papers. ...Papers, please. Zzz.');
        }
        continue;
      }
      if (s.office || s.watch) sit(z, s, watchman(z, s, r));
      else if (s.host) sit(z, s, host(z, r));
      else if (s.fence) {
        const d = npcDef(z.isle, JOBS.indexOf('local'));
        sit(z, s, { n: 'The one behind the counter', look: Object.assign({}, someone(r, z.isle), { hat: 'hood', hatC: '#1f1a28', topC: d.look.topC }), on: TRADE.fence });
      } else if (s.clerk) sit(z, s, { n: 'Clerk of the second drawer', look: Object.assign({}, someone(r, z.isle), { hat: 'officer', hatC: '#26315a', topC: '#26315a', outfit: 'long coat', acc: 'spectacles' }), on: PLAY.clerk });
    }
  }
  /** The people who run the place, in the colours of whoever owns it. */
  function watchman(z, s, r) {
    const own = G.isl[z.isle].own,
      gt = { ledger: 'clerk', pirate: 'cutter', free: 'bailiff', choir: 'chorister', player: 'cutter', rival: 'cutter' }[own] || 'cutter',
      F = FOES[gt],
      L = OF(Object.assign({}, someone(r, z.isle), F.look));
    L.wpn = F.look.w || (F.wpn && WEAPONS[F.wpn].look);
    if (own === 'free') Object.assign(L, { topC: '#b5803a', hat: 'feather cap', hatC: '#b5803a', outfit: 'vest' });
    const boss = s.office ? { ledger: 'The duty assessor', pirate: 'The quartermaster', free: 'The harbour warden', choir: 'A cantor', player: 'Your steward', rival: 'The usurper’s steward' }[own] || 'The steward' : FAC[own].n + ' watch';
    return { n: boss, look: L, office: s.office, watch: s.watch, foeT: gt, on: s.office ? TRADE.office : e => say(e, { ledger: 'Desk first. Then the other desk.', pirate: 'You break it, you fight it.', free: 'Morning. Or whatever it is.', choir: 'Shh.', player: 'All quiet, captain.', rival: 'You are not on the list.' }[own] || 'Move along.') };
  }
  /** Whoever looks after the island's great room. */
  function host(z, r) {
    const H = PLAY.HOST[z.isle];
    return { n: H.n, look: OF(Object.assign({}, someone(r, z.isle), H.look)), on: () => PLAY.use({ act: H.act, x: R.p.x, y: R.p.y, talk: 1 }) };
  }
  /** Every couple of seconds: has anybody's day moved on? */
  function rota(z) {
    if (!z.isle || R.brawl || R.cine) return;
    const L = due(z),
      night = asleep(),
      home = z.room === 'home';
    for (const [i, e] of z.people)
      if (!L.some(d => d.i === i) || (home && night)) {
        if (e.talk > R.t) continue;
        z.people.delete(i);
        e.seat.who = null;
        if (home && night && L.some(d => d.i === i)) {
          const b = z.props.find(p => p.bed && !p.who);
          e.gone = true;
          if (b) b.who = e.d;
          continue;
        }
        e.leaving = 1;
        e.goal = { x: z.doorX, y: z.exitY - 4 };
      }
    if (home && night) return;
    for (const p of z.props) if (p.bed && p.who && !night) p.who = null;
    for (const d of L)
      if (!z.people.has(d.i)) {
        const s = seatFor(z, d);
        if (!s) continue;
        z.people.set(d.i, sit(z, s, { d, job: d.job, n: d.n, look: d.look }, 1));
        Snd.play('door');
      }
  }

  /* ---------- in and out ---------- */
  const at = () => R.z && R.z.kind === 'room';
  /** Why a door will not open, or nothing at all when it will. */
  function barred(q) {
    const k = q.b ? q.b.room : 'hermit',
      h = hourOf();
    if (R.trial || R.feat) return 'Finish your lesson first';
    if (R.raid) return 'Barred from the inside. They are waiting for this to be over.';
    if (R.boss && !R.boss.peace) return 'Not now';
    if (R.ents.some(e => e.kind === 'foe' && e.alert && !e.peace && !e.dead && dist(e, R.p) < 170)) return 'Not with a fight at your heels';
    if ((k === 'home' || (k === 'flag' && G.isl[q.isl].own !== 'player')) && asleep()) return 'pick';
    if (/shop|tailor|hall/.test(k) && (h >= 21 || h < 6.5)) return 'shut';
    return '';
  }
  /** What a door is called when you stand at it. */
  function doorLabel(q) {
    if (q.act === 'yard') return 'Go into the yard';
    if (!q.b) return "Enter Granny Thumb's hut";
    const w = barred(q);
    return w === 'pick' || w === 'shut' ? `Try the door of ${nameOf(q.isl, q.b.room)}` : `Enter ${nameOf(q.isl, q.b.room)}`;
  }
  function knock(q) {
    const w = barred(q),
      k = q.b ? q.b.room : 'hermit';
    if (!w) return enter(q);
    Snd.play('locked');
    if (w === 'shut') {
      toast(`Shut. ${cap(nameOf(q.isl, k))} opens again in the morning.`);
      return;
    }
    if (w !== 'pick') {
      toast(w);
      return;
    }
    const off = k === 'flag';
    UI.talk({
      n: 'Locked for the night',
      s: off ? 'One lamp, turned low. One pair of boots, up on a desk. The lock is good, and has never once been asked to prove it.' : 'You can hear someone snoring. The lock is older than you are.',
      o: [
        {
          ic: 'lock',
          t: 'Work the lock',
          f: () =>
            PLAY.lock(off ? 3 : 2, ok => {
              if (ok) enter(q);
              else if (off) {
                toast('The pin snaps. Inside, the boots come down off the desk, and after a while go back up');
                G.heat = Math.min(100, G.heat + 4);
              }
              else {
                toast('A shutter opens. "WHO IS THAT?"');
                Snd.play('locked');
                rep('free', -3);
              }
            }),
        },
        { t: off ? 'Another night' : 'Let them sleep' },
      ],
    });
  }
  /** Leave the street as it is and step inside. */
  function enter(q) {
    const b = q.b,
      kind = b ? b.room : 'hermit',
      isl = q.isl;
    Snd.play('door');
    R.p.pose = null;
    runCine(function* () {
      UI.fade(1);
      yield 0.28;
      inside(isl, kind, b, { x: q.x, y: q.y + 11 });
      yield 0.12;
      UI.fade(0);
    });
  }
  /** The move itself, without the curtain. */
  function inside(isl, kind, b, back) {
    const z = make(isl, kind, b);
    R.out = { ents: R.ents.filter(e => e !== R.p && e.kind !== 'crew'), isl: R.isl, bossWait: R.bossWait, campUp: R.campUp, campKills: R.campKills, broken: R.broken, t: G.time };
    R.broken = null;
    R.back = back;
    goZone(z, z.spawn.x, z.spawn.y);
    R.isl = R.out.isl;
    R.p.aim = UP;
    occupy(z);
    const nm = nameOf(isl, kind);
    if (kind !== 'home') toast(cap(nm));
    derive();
    quest('enter', { isl, room: kind });
    return z;
  }
  function leave() {
    Snd.play('door');
    runCine(function* () {
      UI.fade(1);
      yield 0.26;
      outside();
      yield 0.1;
      UI.fade(0);
    });
  }
  function outside() {
    const o = R.out,
      b = R.back;
    R.out = null;
    R.bare = 0;
    derive();
    if (!o || o.stale || Math.floor(o.t / 24) !== Math.floor(G.time / 24)) {
      // long enough for the island to have changed: start the day afresh
      enterZone(WORLD, b.x, b.y);
      save();
      return;
    }
    goZone(WORLD, b.x, b.y);
    R.isl = o.isl;
    R.bossWait = o.bossWait;
    R.campUp = o.campUp;
    R.campKills = o.campKills;
    R.broken = o.broken;
    R.ents = [R.p].concat(o.ents);
    for (const e of R.ents)
      if (e.kind === 'npc' && e.d && !e.post) {
        const I = WORLD.info[e.isl],
          w = npcPlace(e.d, I.spots, I.houses, hourOf());
        e.x = w.x;
        e.y = w.y;
        e.hidden = !!w.hide;
        e.act = null;
        e.path = null;
      }
    placeCrew();
    if (R.isl && G.isl[R.isl].raid) startRaid(R.isl);
    save();
  }
  let rotaT = 0,
    pushT = 0,
    outT = 0;
  /** Each step: the way out by simply walking, the way in by walking at a door, and the rota of people. */
  function tick(dt) {
    if (R.cine || R.p.dead) return;
    const p = R.p;
    if (at()) {
      if (p.y > R.z.exitY) {
        if (R.brawl) {
          // a blow or a dodge does not put you out of a fight; walking at the door does
          outT = p.st === 'idle' && In.move().y > 0.5 ? outT + dt : 0;
          p.y = R.z.exitY + 0.01;
          if (outT < 0.45) return;
          PLAY.flee();
        }
        outT = 0;
        return leave();
      }
      if ((rotaT -= dt) < 0) {
        rotaT = 2;
        rota(R.z);
      }
      return;
    }
    if (R.z !== WORLD || R.sail) return;
    const m = In.move(),
      N_ = m.y < -0.6 && R.nears && R.nears.find(o => o.q && o.q.act === 'door'),
      n = N_ && N_.q;
    if (n && m.y < -0.6 && Math.abs(n.x - p.x) < 9 && p.y - n.y < 9 && !UI.blocking() && !barred(n)) {
      if ((pushT += dt) > 0.3) {
        pushT = 0;
        enter(n);
      }
    } else pushT = 0;
  }

  return { NAME, PLAN, HALL, nameOf, someone, make, enter, knock, leave, inside, outside, tick, doorLabel, barred, at, asleep, occupy, due, sit, held };
})();
