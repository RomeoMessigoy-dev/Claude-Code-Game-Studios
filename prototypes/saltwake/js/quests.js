'use strict';
/* Saltwake quests: events flow in through quest(ev, data); steps match and advance. */
const st = (d, ev, o) => Object.assign({ d, ev, n: 1 }, o);
/** choice: [label, outcome line, effect]. */
const QUESTS = {
  m1: {
    n: 'Washed Up',
    k: 'main',
    d: 'You woke in the surf with something humming under your ribs.',
    s: [st('Speak to anyone in town', 'talk'), st('Clear out the toughs at a camp', 'kill', { n: 3 }), st('Board your skiff at the dock', 'sail')],
    r: { xp: 90, coin: 60 },
    next: 'm2',
  },
  m2: {
    n: 'The Hum',
    k: 'main',
    d: 'There are stones that hum the same note you do.',
    s: [st('Find and read a humming stone', 'verse'), st("Take a lesson from a town's master", 'trial')],
    r: { xp: 160, coin: 90 },
    next: 'm3',
  },
  m3: {
    n: 'Whoever Is Loudest',
    k: 'main',
    d: 'Every island has a captain who shouts loudest. Shout back.',
    s: [st("Defeat any island's captain", 'boss')],
    r: { xp: 260, coin: 150 },
    next: 'm4',
  },
  m4: {
    n: 'Forty Stairs',
    k: 'main',
    d: 'The stones speak of a ringer who climbed, every hour, and never asked for a name.',
    s: [st('Read three verses', 'verse', { val: 'n', min: 3 }), st('Sign on a companion', 'recruit', { pre: () => G.crew.length > 0 })],
    r: { xp: 420, coin: 260 },
    next: 'm5',
  },
  m5: {
    n: 'Overdue',
    k: 'main',
    d: 'The Ledger knows what you are carrying. They want it back on the books.',
    s: [
      st('Defeat three captains in all', 'boss', { pre: () => G.st.captains >= 3 }),
      st('Board a Ledger ship', 'boarded', { m: { fac: 'ledger' } }),
    ],
    r: { xp: 700, coin: 500 },
    next: 'm6',
  },
  m6: {
    n: 'The First Splinter',
    k: 'main',
    d: 'In Paperwick there is a room with one chair and one book.',
    s: [st('Defeat Auditor-General Sable Quill', 'boss', { m: { id: 'quill' }, go: 'paperwick', pre: () => (G.boss.quill || {}).beat > 0 })],
    choice: {
      who: 'The Book of Accounts',
      s: 'Every debt on every island, in one hand. It is heavier than it looks.',
      o: [
        [
          'Burn it in the plaza',
          'They danced until the ash was cold.',
          () => {
            rep('free', 25);
            rep('ledger', -30);
            addNews('story', {
              isl: 'paperwick',
              h: 'The Book of Accounts is ash',
              b: 'Every debt on every shore, gone in an evening. Lenders are said to be "reviewing options". Everybody else is drunk.',
            });
          },
        ],
        [
          'Keep it',
          'Power, neatly ruled.',
          () => {
            giveCoin(2500);
            rep('ledger', 10);
            crewReact('greed', 10);
            addNews('story', {
              isl: 'paperwick',
              h: 'Who holds the Book of Accounts?',
              b: 'Not the Ledger. They have been very polite to everyone all week.',
            });
          },
        ],
      ],
    },
    r: { xp: 1500, coin: 800 },
    next: 'm7',
  },
  m7: {
    n: 'Where the Fog Is',
    k: 'main',
    d: 'Five verses, four captains, and the fog may let you through.',
    s: [st('Read five verses and beat four captains', 'fog', { pre: () => G.flags.fogOpen, go: 'toll' })],
    r: { xp: 1600, coin: 900 },
    next: 'm8',
  },
  m8: {
    n: 'Midnight at Toll',
    k: 'main',
    d: 'Somebody has been waiting there a very long time.',
    s: [
      st('Climb to the bell on Toll', 'boss', { m: { id: 'ringer' }, go: 'toll' }),
      st('Decide what the tide will be', 'ending', { pre: () => !!G.ending }),
    ],
    r: { xp: 6000, coin: 5000 },
    next: 'm9',
  },
  m9: {
    n: 'What Is Left',
    k: 'main',
    d: 'The sea is wider than the story. Legends still walk. Somewhere, nobody is waiting.',
    s: [st('Find the cay between the glass and the paper', 'boss', { m: { id: 'nobody' } })],
    r: { xp: 9000, coin: 9000 },
  },
  /* island stories */
  i_brinehook: {
    n: 'Weights and Measures',
    k: 'isle',
    isl: 'brinehook',
    d: 'The harbour scales are wrong by one thumb. Everyone knows whose thumb.',
    s: [
      st('Beat the scale-keepers at the camps', 'kill', { n: 4, m: { isl: 'brinehook' } }),
      st('Find the true weight in the hidden cove', 'chest', { m: { id: 'brinehook.chest' }, pre: () => G.done['brinehook.chest'], spot: 'hide' }),
    ],
    choice: {
      who: 'The True Weight',
      s: 'A plain iron pound. It could empty a harbour, or fill a purse.',
      o: [
        [
          'Set it on the public scale',
          'The dockers weigh everything twice, laughing.',
          () => {
            rep('free', 14);
            G.isl.brinehook.str += 20;
            crewReact('mercy', 5);
          },
        ],
        [
          'Sell it to the harbour office',
          'They pay by weight. Their weight.',
          () => {
            giveCoin(380);
            rep('free', -8);
            crewReact('greed', 6);
          },
        ],
      ],
    },
    r: { xp: 220, coin: 120 },
  },
  i_thistledown: {
    n: 'Four Hundred and One',
    k: 'isle',
    isl: 'thistledown',
    d: 'There is one sheep too many, and it is wearing boots.',
    s: [
      st('Drive off whatever is stalking the flock', 'kill', { n: 5, m: { isl: 'thistledown' } }),
      st('Search the pasture cave', 'cave', { m: { isl: 'thistledown' }, spot: 'cave' }),
    ],
    choice: {
      who: 'The Extra Sheep',
      s: '"Baa," says the Ledger deserter, without conviction. "Please. I only wanted to stop counting things."',
      o: [
        [
          'Teach them to shear',
          'Best shepherd in a decade, in the end.',
          () => {
            rep('free', 10);
            crewReact('mercy', 7);
          },
        ],
        [
          'Hand them to the Ledger',
          'Signed, sealed, weeping.',
          () => {
            giveCoin(300);
            rep('ledger', 15);
            crewReact('cruel', 8);
          },
        ],
      ],
    },
    r: { xp: 220, coin: 120 },
  },
  i_tombola: {
    n: 'The House Is on Fire',
    k: 'isle',
    isl: 'tombola',
    d: 'The carnival bets on everything, including you, including now.',
    s: [
      st('Give them a show: land a 15-hit combo', 'hit', { val: 'combo', min: 15 }),
      st('Flatten the house champion', 'tag', {
        m: { tag: 'q.champ' },
        sp: { isl: 'tombola', type: 'reaver', name: 'The Undefeated Umberto', tag: 'q.champ' },
      }),
    ],
    choice: {
      who: 'The House',
      s: 'The strongbox is open. So are forty IOUs, in crayon.',
      o: [
        [
          'Tear up the IOUs',
          'Confetti. The best kind.',
          () => {
            rep('free', 12);
            crewReact('mercy', 5);
          },
        ],
        [
          'Become the house',
          'You always win now. It gets quiet.',
          () => {
            giveCoin(520);
            crewReact('greed', 8);
            rep('pirate', 6);
          },
        ],
      ],
    },
    r: { xp: 320, coin: 150 },
  },
  i_lanternfen: {
    n: 'The Light That Stayed',
    k: 'isle',
    isl: 'lanternfen',
    d: 'One light in the marsh is not lost. It is waiting for someone.',
    s: [
      st('Go down where the lights go', 'cave', { m: { isl: 'lanternfen' }, spot: 'cave' }),
      st('Quiet the thing that is eating them', 'tag', { m: { tag: 'cb.lanternfen' }, pre: () => G.done['cb.lanternfen'] }),
    ],
    choice: {
      who: 'A very small light',
      s: 'It hovers at your eye level. It would fit in a lantern. It would also fit in the sky.',
      o: [
        [
          'Let it go up',
          'One new star. The marsh folk name it after you, slightly misspelled.',
          () => {
            rep('free', 12);
            rep('choir', 8);
            crewReact('mercy', 6);
          },
        ],
        [
          'Ask it to stay',
          'It hums in your coat. You breathe easier.',
          () => {
            G.flags.hpUp = (G.flags.hpUp || 0) + 1;
            derive();
            crewReact('secret', 6);
          },
        ],
      ],
    },
    r: { xp: 520, coin: 240 },
  },
  i_cinderquay: {
    n: 'The Whistle',
    k: 'isle',
    isl: 'cinderquay',
    d: 'Nobody has blown the end-of-shift whistle in nine years.',
    s: [st('Break the strike-breakers', 'kill', { n: 6, m: { isl: 'cinderquay' } }), st('Sink a ship carrying more of them', 'sink')],
    choice: {
      who: 'The furnace floor',
      s: 'Three hundred people are looking at you, and at the whistle.',
      o: [
        [
          'Blow it',
          'The silence afterwards is the loudest thing on the island.',
          () => {
            rep('free', 18);
            G.isl.cinderquay.str += 25;
            crewReact('mercy', 6);
          },
        ],
        [
          'Double wages, keep the fire',
          'Practical. Warm. Some of them even cheer.',
          () => {
            giveCoin(700);
            rep('pirate', 8);
            crewReact('loyal', 7);
          },
        ],
      ],
    },
    r: { xp: 760, coin: 340 },
  },
  i_orchardback: {
    n: 'Do Not Wake It',
    k: 'isle',
    isl: 'orchardback',
    d: 'The island has a fever. The island is a turtle. This is urgent.',
    s: [
      st('Dive for cooling kelp at any sunken ring', 'dive'),
      st('Clear the shell-borers on the island', 'kill', { n: 6, m: { isl: 'orchardback' } }),
    ],
    choice: {
      who: 'The Turtle',
      s: 'One eye opens, wide as a barn. It considers you for a long time.',
      o: [
        [
          'Sing to it',
          'It hums the harmony. Every apple on the island ripens at once.',
          () => {
            rep('free', 14);
            giveXp(400);
            crewReact('secret', 7);
          },
        ],
        [
          'Ask it for a favour',
          'It leaves a door-sized scale by your ship.',
          () => {
            G.ship.up.hull = (G.ship.up.hull | 0) + 2;
            toast('Hull improved twice over');
            crewReact('greed', 4);
          },
        ],
      ],
    },
    r: { xp: 900, coin: 420 },
  },
  i_vireglass: {
    n: 'The Wrong Duke',
    k: 'isle',
    isl: 'vireglass',
    d: "The Duke's reflection has written you a letter. The handwriting is backwards.",
    s: [
      st('Meet the reflection below the city', 'cave', { m: { isl: 'vireglass' }, spot: 'cave' }),
      st('Defeat Ansel Vire', 'boss', { m: { id: 'vire' }, pre: () => (G.boss.vire || {}).beat > 0 }),
    ],
    choice: {
      who: 'Two Dukes',
      s: 'They stand either side of a frame with nothing in it. "Him," says each.',
      o: [
        [
          'Free the reflection',
          'He walks out into the sun and laughs at how warm it is.',
          () => {
            rep('free', 14);
            crewReact('secret', 7);
          },
        ],
        [
          'Break the frame',
          'One Duke. Nobody asks which.',
          () => {
            giveCoin(900);
            crewReact('chaos', 7);
          },
        ],
      ],
    },
    r: { xp: 1200, coin: 520 },
  },
  i_hollowpine: {
    n: 'Eleven Lamps',
    k: 'isle',
    isl: 'hollowpine',
    d: 'Ten lamps for ten people. The eleventh has been lit for someone who came home.',
    s: [
      st('Clear the wolves off the lamp road', 'kill', { n: 6, m: { isl: 'hollowpine' } }),
      st('Follow the eleventh lamp into the ice cave', 'tag', { m: { tag: 'cb.hollowpine' }, pre: () => G.done['cb.hollowpine'], spot: 'cave' }),
    ],
    choice: {
      who: 'A sledge under the ice',
      s: 'He had the firewood with him. He was forty paces from the door.',
      o: [
        [
          'Tell the widow',
          'She sits down on the step. She does not get up for a while. Then she does.',
          () => {
            rep('free', 12);
            G.flags.vossKnows = 1;
            crewReact('mercy', 8);
          },
        ],
        [
          'Leave the lamp lit',
          'Some things are kinder at a distance.',
          () => {
            crewReact('secret', 6);
            giveXp(500);
          },
        ],
      ],
    },
    r: { xp: 1400, coin: 600 },
  },
  i_paperwick: {
    n: 'Form Twelve',
    k: 'isle',
    isl: 'paperwick',
    d: 'Somewhere in the city is the form that allows people to be taken. It needs one signature. It has had one, for years.',
    s: [
      st('Get past the clerks', 'kill', { n: 7, m: { fac: 'ledger' } }),
      st('Take the courier ship that carries the copy', 'boarded', { m: { fac: 'ledger' } }),
    ],
    choice: {
      who: 'Form Twelve',
      s: 'One page. Very tidy handwriting.',
      o: [
        [
          "Give it to the Gull's Word",
          'Front page. Above the fold.',
          () => {
            rep('free', 22);
            rep('ledger', -20);
            addNews('story', {
              isl: 'paperwick',
              h: 'FORM TWELVE: the page they did not want you to read',
              b: "Printed in full, inside. Crowds outside the Auditor's office are quiet, which is worse.",
            });
            crewReact('mercy', 6);
          },
        ],
        [
          'Sell it back to them',
          'They count it out in front of you, twice.',
          () => {
            giveCoin(1600);
            rep('ledger', 12);
            crewReact('greed', 8);
            crewReact('cruel', 4);
          },
        ],
      ],
    },
    r: { xp: 1700, coin: 700 },
  },
  i_kettledrum: {
    n: 'The Fifth Beat',
    k: 'isle',
    isl: 'kettledrum',
    d: 'The storm plays in four. The old drummers swear there used to be a fifth.',
    s: [st('Answer the storm: parry five blows', 'parry', { n: 5 }), st('Hold a 25-hit combo', 'hit', { val: 'combo', min: 25 })],
    choice: {
      who: 'The Great Drum',
      s: 'It is cracked straight across. The crack is exactly one beat wide.',
      o: [
        [
          'Play the gap',
          'Silence, on five. The whole island breathes in together.',
          () => {
            rep('free', 14);
            G.mast.breath = (G.mast.breath | 0) + 1;
            crewReact('secret', 5);
          },
        ],
        [
          'Hit it as hard as you can',
          'It was not cracked. It was a door.',
          () => {
            lootWeapon(18);
            crewReact('chaos', 8);
          },
        ],
      ],
    },
    r: { xp: 2000, coin: 800 },
  },
  i_gloamharbour: {
    n: 'A Debt in Kind',
    k: 'isle',
    isl: 'gloamharbour',
    d: 'The city forgives any crime but one: owing Mother Farthing.',
    s: [
      st('Collect from a man who does not pay', 'tag', {
        m: { tag: 'q.debt' },
        sp: { isl: 'gloamharbour', type: 'hound', name: 'Lucky Absalom', tag: 'q.debt' },
      }),
      st('Defeat Juno Halloway', 'boss', { m: { id: 'halloway' }, pre: () => (G.boss.halloway || {}).beat > 0 }),
    ],
    choice: {
      who: 'Mother Farthing',
      s: '"Now you owe me, or I owe you," she says, stirring. "I forget. You decide."',
      o: [
        [
          '"You owe me."',
          'She laughs so hard she has to sit down. She pays, though.',
          () => {
            giveCoin(2400);
            rep('pirate', 12);
            crewReact('greed', 6);
          },
        ],
        [
          '"Call it even."',
          'The first even thing in this city in forty years.',
          () => {
            rep('pirate', 25);
            rep('free', 10);
            crewReact('loyal', 8);
          },
        ],
      ],
    },
    r: { xp: 2600, coin: 1100 },
  },
};
/* companions' own business: opens at 70 loyalty */
const CQ = {
  maro: ['The Boat That Fired Them', 'brinehook', 'reaver', 'Bosun Clamp', 'Offer Clamp a job', 'Throw Clamp in the harbour'],
  bette: ["Her Teacher's Cure", 'paperwick', 'assessor', 'Doctor Ambrose Pell', 'Give the cure away', 'Sell it at a fair price'],
  zuzu: ['Too Much Fire', 'cinderquay', 'golem', 'The Third Firework', 'Light it over the town', 'Light it over the Ledger'],
  sedge: ['Who Raised Her', 'lanternfen', 'wisp', 'The Oldest Light', 'Let it rest', 'Carry it with you'],
  ingot: ['One Good Thing', 'gloamharbour', 'reaver', 'Shipwrecker Dunn', 'Build her in the open', 'Build her in secret'],
  damson: ['Storm Soup', 'kettledrum', 'chorister', 'The Man With the Recipe', 'Forgive the thief', 'Take it back, loudly'],
  mirel: ['Of Two Minds', 'vireglass', 'bailiff', 'Lerim', 'Let the reflection go', 'Make them share'],
  yrsa: ['A Lamp to a Grave', 'hollowpine', 'wolf', 'Greycoat', 'Leave a lamp there', 'Bring the lamp home'],
  folio: ['One Page', 'paperwick', 'hound', 'Senior Collector Voll', 'Publish the page', 'Fold it into a boat'],
  tamba: ['One Verse Short', 'toll', 'tidesinger', 'The Precentor', 'Finish it together', 'Leave it unfinished'],
  rook: ['A Debt Money Cannot Clear', 'gloamharbour', 'gunner', 'Whisper Hale', 'Tell the truth', 'Tell a better lie'],
};
for (const k in CQ) {
  const [n, isl, type, name, a, b] = CQ[k],
    C_ = CREW[k];
  QUESTS['c_' + k] = {
    n,
    k: 'crew',
    crew: k,
    isl,
    d: C_.quest,
    s: [st(`Find ${name} on ${ISLES[isl].n}`, 'tag', { m: { tag: 'c.' + k }, go: isl, sp: { isl, type, name, tag: 'c.' + k } })],
    choice: {
      who: C_.n,
      s: 'That is that, then. I did not think I would get this far. What would you do?',
      o: [
        [a, 'They nod for a long time.', () => bond(k, 25)],
        [
          b,
          'A slow, dangerous grin.',
          () => {
            bond(k, 20);
            giveCoin(200 + G.lvl * 30);
          },
        ],
      ],
    },
    r: { xp: 700, coin: 0 },
  };
}
function bond(k, v) {
  const c = G.crew.find(q => q.id === k);
  if (c) {
    c.loy = Math.min(100, c.loy + v);
    c.lv += 2;
    toast(`${CREW[k].n} is with you to the end`);
  }
  placeCrew();
}
const qDef = id => QUESTS[id] || (G.quests[id] && G.quests[id].def);
const qActive = () => Object.keys(G.quests).filter(q => !G.quests[q].done);
/** Take on a quest. Generated jobs carry their own definition. */
function startQuest(id, def) {
  if (G.quests[id]) return;
  G.quests[id] = { s: 0, c: 0, def };
  G.track = id;
  const Q = qDef(id);
  toast(`New ${{ main: 'chapter', isle: 'island story', crew: 'crew story', art: 'teacher’s story', job: 'job' }[Q.k] || 'quest'}: ${Q.n}`);
  if (R.isl) questSpawn(R.isl);
  qCheck(id);
  UI.hud(1);
}
function qCheck(id) {
  const q = G.quests[id],
    S = qDef(id).s[q.s];
  if (q && !q.done && S && S.pre && S.pre()) advance(id);
}
/** Feed a game event to every active quest. */
function quest(ev, d = {}) {
  for (const id of qActive()) {
    const q = G.quests[id],
      S = qDef(id).s[q.s];
    if (!S || S.ev !== ev) continue;
    if (S.m && Object.keys(S.m).some(k => S.m[k] !== d[k])) continue;
    if (S.pre && !S.pre()) continue;
    if (S.val) {
      q.c = Math.max(q.c, d[S.val] || 0);
      if (q.c < S.min) continue;
    } else if (++q.c < S.n) {
      UI.hud(1);
      continue;
    }
    advance(id);
  }
}
function advance(id) {
  const q = G.quests[id],
    Q = qDef(id);
  q.s++;
  q.c = 0;
  Snd.play('news');
  if (q.s < Q.s.length) {
    if (R.isl) questSpawn(R.isl);
    qCheck(id);
    UI.hud(1);
    return;
  }
  if (Q.choice) q.wait = 1;
  else finishQuest(id);
  UI.hud(1);
}
/**
 * Offer a finished story's decision when there is a quiet moment. The waiting flag is part of the save,
 * so closing the game before choosing no longer loses the ending of the story.
 */
function offerChoice(dt) {
  if (R.cine || R.boss || R.raid || R.feat || R.brawl || UI.blocking() || R.z.kind !== 'world') {
    R.calmT = 0.9;
    return;
  }
  const id = Object.keys(G.quests).find(k => !G.quests[k].done && (G.quests[k].wait || (qDef(k) && G.quests[k].s >= qDef(k).s.length)));
  if (!id || (R.calmT = (R.calmT === undefined ? 0.9 : R.calmT) - dt) > 0) return;
  const q = G.quests[id],
    Q = qDef(id);
  if (!Q.choice) {
    finishQuest(id);
    return;
  }
  UI.talk({
    n: Q.choice.who,
    t: Q.n,
    s: Q.choice.s,
    o: Q.choice.o.map((o, i) => ({
      t: o[0],
      f: () => {
        o[2]();
        q.pick = i;
        q.wait = 0;
        finishQuest(id);
        UI.talk({ n: Q.choice.who, t: Q.n, s: o[1], o: [{ t: 'Onward' }] });
      },
    })),
  });
}
function finishQuest(id) {
  const q = G.quests[id],
    Q = qDef(id);
  if (q.done) return;
  q.done = 1;
  G.st.quests++;
  giveXp(Q.r.xp);
  if (Q.r.coin) giveCoin(Q.r.coin);
  toast(`${Q.n}: complete`, 'big');
  Snd.play('level');
  if (Q.isl && Q.k === 'isle') for (let i = 0; i < JOBS.length; i++) npcMem(Q.isl + '.' + i).rel += 1;
  if (Q.k === 'job') delete G.quests[id];
  if (Q.next) startQuest(Q.next);
  else if (G.track === id) G.track = qActive()[0];
  UI.hud(1);
  save();
}
/** Place any quest opponents that belong on this island. */
function questSpawn(isl) {
  if (R.z !== WORLD || R.isl !== isl) return;
  for (const id of qActive()) {
    const q = G.quests[id],
      S = qDef(id).s[q.s];
    if (S && S.sp && S.sp.isl === isl && !R.ents.some(e => e.tag === S.sp.tag)) {
      const c = WORLD.info[isl].camps[strHash(id) % 2],
        lv = Math.max(ISLES[isl].lvl, G.lvl) + 1,
        e = lair(spawnFoe(S.sp.type, c.x + 40, c.y + 30, lv, { elite: 1, name: S.sp.name, tag: S.sp.tag }));
      e.hp = e.max *= 1.7;
    }
  }
}
function tagKilled(v) {
  G.done[v.tag] = 1;
  quest('tag', { tag: v.tag });
  if (/^cb\./.test(v.tag)) toast('The deep place is quiet now');
}
/** Every island has one place offshore where bubbles rise in a ring. It is always the same one. */
function diveRing(id) {
  const I = WORLD.info[id];
  if (!I.ring) {
    const s = I.spots.ship,
      a = Math.atan2(s.y - I.cy, s.x - I.cx),
      r = RNG(strHash('ring' + id) ^ G.seed),
      k = r.chance(0.5) ? 1 : -1;
    I.ring = freeSpot(WORLD, s.x + Math.cos(a + k * 0.7) * 260, s.y + Math.sin(a + k * 0.7) * 260, 'ship', 400);
    I.ring.isl = id;
  }
  return I.ring;
}
/** Where you are on the great map, wherever you are. */
const mapPos = () => (R.z === WORLD ? (R.sail ? G.ship : R.p) : R.back && R.back.x ? R.back : G.ship);
const known = k => G.isl[k].spot || G.isl[k].seen;
/** Whose ship does an open quest step need? */
const wantedShip = () => {
  for (const id of qActive()) {
    const S = qDef(id).s[G.quests[id].s];
    if (S && /^(sink|boarded)$/.test(S.ev)) return (S.m && S.m.fac) || 'pirate';
  }
};
/** The place a step wants, and why: {x, y, isl, sea (needs a ship), why}. Steps that can be done anywhere point to the nearest place. */
function questPlace(id, Q, S) {
  const P = mapPos(),
    info = k => WORLD.info[k],
    mid = k => ({ x: info(k).cx, y: info(k).cy }),
    best = (L, at, cost = () => 0) => {
      let b = null,
        bd = 1e9;
      for (const q of L) {
        const p = at(q),
          d = p ? hypot(p.x - P.x, p.y - P.y) + cost(q) : 1e9;
        if (d < bd) {
          bd = d;
          b = q;
        }
      }
      return b;
    },
    seen = L => L.filter(k => known(k) || !ISLES[k].hidden),
    ring = () => {
      const k = best(seen(ISL).filter(q => known(q)), diveRing) || G.home,
        r = diveRing(k);
      return { x: r.x, y: r.y, isl: k, sea: 1, why: `The nearest sunken ring is off ${ISLES[k].n}` };
    },
    verse = () => {
      const k = best(
        seen(ISL).filter(q => info(q).spots.verse && !G.verses.includes(ISL.indexOf(q))),
        q => info(q).spots.verse,
      );
      return k && { x: info(k).spots.verse.x, y: info(k).spots.verse.y, isl: k, why: `There is a humming stone on ${ISLES[k].n}` };
    },
    captain = () => {
      const k = best(
        seen(ISL).filter(q => ISLES[q].boss && info(q).spots.arena && !(G.boss[ISLES[q].boss] || {}).beat),
        q => info(q).spots.arena,
        q => Math.max(0, ISLES[q].lvl - G.lvl - 1) * 900,
      );
      return k && { x: info(k).spots.arena.x, y: info(k).spots.arena.y, isl: k, why: `${known(k) ? BOSS[ISLES[k].boss].n : 'Somebody loud'} holds ${ISLES[k].n}, level ${ISLES[k].lvl}` };
    },
    camp = k => {
      const c = info(k).camps && info(k).camps[0];
      return c && { x: c.x, y: c.y, isl: k, why: `The camps on ${ISLES[k].n} are never short of volunteers` };
    },
    here = R.isl && info(R.isl) ? R.isl : best(mainIsl, mid);
  switch (S.ev) {
    case 'sail':
      return { x: G.ship.x, y: G.ship.y, why: 'Your ship is where you left it' };
    case 'dive':
      return ring();
    case 'chest':
      if (S.m && S.m.id) break;
      if (R.z.kind === 'reef') return null;
      return ring();
    case 'sink':
    case 'boarded': {
      const f = S.m && S.m.fac,
        v = best(G.fleet.filter(q => !q.gone && !q.sinking && (!f || q.fac === f)), q => q);
      return v && { x: v.x, y: v.y, sea: 1, v, why: `${f ? FAC[f].n : 'A'} ship on the water: the ${v.n}` };
    }
    case 'verse':
      return verse();
    case 'fog':
      if (G.flags.fogOpen) break;
      return G.verses.length < 5 ? verse() || captain() : captain() || verse();
    case 'recruit': {
      const e = questWho();
      if (e) return { x: e.x, y: e.y, isl: R.isl, why: `${e.n} is looking for a ship` };
      const c = best(
        Object.keys(CREW).filter(q => info(CREW[q].isl) && (known(CREW[q].isl) || !ISLES[CREW[q].isl].hidden) && !G.crew.find(w => w.id === q) && !G.done['left.' + q]),
        q => mid(CREW[q].isl),
      );
      if (!c) return null;
      const p = info(CREW[c].isl).spots.town || mid(CREW[c].isl);
      return { x: p.x, y: p.y, isl: CREW[c].isl, why: `Someone on ${ISLES[CREW[c].isl].n} is looking for a ship` };
    }
    case 'boss': {
      const w = S.m && S.m.id;
      if (!w) return captain();
      const k = ISL.find(q => ISLES[q].boss === w);
      if (!k || (ISLES[k].hidden && !known(k))) return null;
      const p = info(k).spots.arena || mid(k);
      return { x: p.x, y: p.y, isl: k, why: `${BOSS[w].n}, ${ISLES[k].n}` };
    }
  }
  const isl = S.go || (S.m && S.m.isl) || (S.sp && S.sp.isl) || Q.isl;
  if (isl && info(isl)) {
    const I = info(isl);
    let p = I.spots.town || mid(isl);
    if (S.spot && I.spots[S.spot]) p = I.spots[S.spot];
    else if (S.sp) p = I.camps[strHash(id) % 2];
    else if (/^(kill|hit|parry|dodge)$/.test(S.ev)) p = I.camps[0];
    return { x: p.x, y: p.y, isl, why: ISLES[isl].n };
  }
  const T_ = info(here).spots.town;
  if (S.ev === 'talk') return T_ && { x: T_.x, y: T_.y, isl: here, why: `${ISLES[here].n} is full of people` };
  const M = S.ev === 'trial' && questWho();
  if (M) return { x: M.x, y: M.y, isl: here, why: `${M.n} teaches here` };
  if (S.ev === 'trial') return T_ && { x: T_.x + 70, y: T_.y + 44, isl: here, why: `A master teaches on the square of ${ISLES[here].n}, by day` };
  if (/^(kill|hit|parry|dodge|tag)$/.test(S.ev)) return camp(here) || camp(best(mainIsl, mid));
  return null;
}
/** The person in the scene whom the tracked step is about. They get the mark, the arrow and the first prompt in a crowd. */
function questWho() {
  if (R.who && R.who.t === R.t) return R.who.e;
  const q = G.track && G.quests[G.track],
    S = q && !q.done && (qDef(G.track) || { s: [] }).s[q.s],
    fit =
      !S || R.sail || R.z.kind === 'room'
        ? null
        : S.ev === 'trial'
          ? e => e.hermit || (e.d && e.d.job === 'master')
          : S.ev === 'recruit'
            ? e => e.rid
            : S.ev === 'school'
              ? e => SCHOOL.wants(S.m.k, e)
              : null;
  let b = null,
    bd = Infinity;
  if (fit)
    for (const e of R.ents)
      if (e.kind === 'npc' && !e.hidden && !e.gone && !e.dead && !e.leaving && fit(e)) {
        const d = dist(e, R.p);
        if (d < bd) {
          bd = d;
          b = e;
        }
      }
  R.who = { t: R.t, e: b };
  return b;
}
/**
 * Marker for the tracked quest. On foot, a place that needs a ship is marked by your own ship; `far` gives the place itself.
 */
function questTarget(far) {
  if (R.feat && R.feat.to) return R.feat.to; // the next one on the round
  const id = G.track,
    q = id && G.quests[id];
  if (!q || q.done) return null;
  const Q = qDef(id),
    S = Q && Q.s[q.s];
  if (!S) return null;
  const t = questPlace(id, Q, S);
  if (!t || far || R.sail || R.z !== WORLD) return t;
  if (t.sea || (t.isl && R.isl && t.isl !== R.isl)) return { x: G.ship.x, y: G.ship.y, ship: 1, isl: t.isl, why: t.why };
  return t;
}
/** Daily jobs on an island's board, mixed by who runs the place. */
function boardJobs(isl) {
  const day = dayOf(),
    r = RNG(strHash(isl + day) ^ G.seed),
    D = ISLES[isl],
    lv = Math.max(D.lvl, G.lvl),
    o = [];
  const nm = () =>
    r.pick(['Mad', 'Slippery', 'Two-Coat', 'Gentle', 'Old', 'Barefoot', 'Honest']) +
    ' ' +
    r.pick(['Hodge', 'Merrily', 'Jory', 'Skate', 'Wilmot', 'Prue', 'Ezra']);
  const pay = m => ({ xp: Math.round(m * (90 + lv * 26)), coin: Math.round(m * (70 + lv * 18)) });
  const n1 = nm(),
    tg = 'job' + day + isl;
  o.push({
    n: `Wanted: ${n1}`,
    k: 'job',
    isl,
    d: `${n1} ${r.pick(['took the chapel roof', 'has not paid for a single drink since spring', 'sold the same boat to six people', 'set fire to the good warehouse'])}. Last seen at the camps.`,
    s: [st(`Bring down ${n1}`, 'tag', { m: { tag: tg }, sp: { isl, type: r.pick(D.foes), name: n1, tag: tg } })],
    r: pay(1),
  });
  o.push(
    G.isl[isl].own === 'ledger'
      ? {
          n: 'Ledger commission',
          k: 'job',
          isl,
          d: 'Pirate traffic is depressing receipts. The Ledger will pay, and will remember that you asked nicely.',
          s: [st('Sink two pirate ships', 'sink', { n: 2, m: { fac: 'pirate' } })],
          r: pay(1.5),
          fx: 'ledger',
        }
      : {
          n: 'Break the blockade',
          k: 'job',
          isl,
          d: 'Ledger cutters are stopping every boat for "inspection". Inspect them back.',
          s: [st('Sink or board a Ledger ship', 'sink', { m: { fac: 'ledger' } })],
          r: pay(1.5),
        },
  );
  o.push(
    r.pick([
      {
        n: 'Something in the cave',
        k: 'job',
        isl,
        d: 'It took the goat. It took the OTHER goat.',
        s: [st('Go down into the cave', 'cave', { m: { isl }, spot: 'cave' }), st('Clear four of whatever is in there', 'kill', { n: 4 })],
        r: pay(1.2),
      },
      {
        n: 'Clear the roads',
        k: 'job',
        isl,
        d: 'The road past the camps has become a suggestion.',
        s: [st('Clear eight fighters', 'kill', { n: 8, m: { isl } })],
        r: pay(1),
      },
      {
        n: 'Salvage rights',
        k: 'job',
        isl,
        d: 'A ring of bubbles offshore, and a nervous insurance man.',
        s: [st('Dive any sunken ring', 'dive'), st('Open a chest on the seabed', 'chest')],
        r: pay(1.6),
      },
    ]),
  );
  return o.map((q, i) => Object.assign(q, { id: 'job.' + isl + day + i }));
}
