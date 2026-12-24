/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake main: interactions, title and creator, saving, loop. */
'use strict';
/* ---------- interaction ---------- */
/** Everything that can be used from here, nearest first. The HUD offers the first two, so a ship never hides a person. */
function findNear() {
  const L = nearList();
  R.nears = L;
  return L[0] || null;
}
function nearList() {
  const p = R.p;
  if (R.sail) {
    const v = nearVessel(82, x => (x.hp < x.max * 0.4 || x.crew < 40 || x.sail < 30) && (x.combat || vHostile(x)));
    if (v) return [{ label: `Board the ${v.n}` }];
    if (R.sight && dist(R.sight, p) < 70) return [{ label: 'Investigate' }];
    const f = nearVessel(80, x => !vHostile(x) && !x.met);
    if (f) return [{ label: `Hail the ${f.n}` }];
    for (let a = 0; a < 12; a++)
      for (const r of [40, 70]) {
        const t = typeAt(WORLD, p.x + Math.cos((a / 12) * TAU) * r, p.y + Math.sin((a / 12) * TAU) * r);
        if (t > 1 && !BLOCK[t]) return [{ label: 'Go ashore' }];
      }
    return [];
  }
  let b = null,
    bd = 34;
  for (const e of R.ents)
    if (e.kind === 'npc' && !e.hidden && !e.dead && !(e.scare > 0)) {
      const d = dist(e, p);
      if (d < bd) {
        bd = d;
        b = { e, label: e.hurtE ? 'Help' : `Talk to ${e.n}` };
      }
    }
  propsIn(R.z, p.x - 36, p.y - 36, p.x + 36, p.y + 40, q => {
    if (
      !q.act ||
      q.gone ||
      (q.hidden && !(hasRole('Lookout') && dist(q, p) < 34)) ||
      (q.act === 'chest' && G.done[q.id]) ||
      (q.act === 'dig' && G.done[q.id])
    )
      return;
    const d = hypot(q.x - p.x, q.y - p.y) - (q.r > 10 ? 10 : 0) - 3;
    if (d < bd) {
      bd = d;
      b = {
        q,
        label:
          {
            chest: 'Open',
            cave: 'Enter the cave',
            exit: R.z.kind === 'reef' ? 'Climb the rope' : 'Leave',
            verse: 'Read the stone',
            board: 'Read the board',
            shop: 'Browse the stall',
            smith: 'Use the forge',
            dig: 'Dig',
            dummy: 'Practise combos',
            hum: 'Touch the stone',
            wreck: 'Listen',
          }[q.act] || 'Look',
      };
    }
  });
  const L = [];
  if (R.star && dist(R.star, p) < 30) L.push({ star: 1, label: 'Touch the fallen light' });
  if (b) L.push(b);
  if (R.z === WORLD) {
    const D = R.isl && WORLD.info[R.isl].spots.dock,
      ds = hypot(G.ship.x - p.x, G.ship.y - p.y);
    if (ds < 135) L.push({ ship: 1, label: `Board the ${G.ship.name}` });
    else if (D && dist(p, D) < 60) L.push({ call: 1, label: 'Whistle for your ship' });
    if (R.isl === 'wreckchoir' && !G.done.lullaby && dist(p, WORLD.info.wreckchoir.spots.arena) < 60) L.push({ choir: 1, label: 'Hum the hour' });
  }
  return L;
}
/** Use the nearest thing, or the `i`th when the player picked the other prompt. */
function interact(i = 0) {
  if (R.boss && R.boss.st === 'broken') return finishBoss(R.boss);
  const n = (R.nears && R.nears[i]) || R.near;
  if (!n || (R.boss && !R.boss.peace)) return;
  if (n.e) return talkTo(n.e);
  if (n.ship) return boardShip();
  if (n.call) {
    placeShipAt(R.isl);
    Snd.play('wind');
    toast(`The ${G.ship.name} comes about`);
    return;
  }
  if (n.star) {
    R.star = null;
    const o = Object.keys(SHARDS).filter(s => !G.shards[s]);
    if (o.length) giveShard(rnd.pick(o));
    else giveXp(900);
    G.st.stars++;
    return;
  }
  if (n.choir) return wreckChoir();
  const q = n.q,
    id = R.isl;
  if (!q) return;
  switch (q.act) {
    case 'chest':
      R.p.pose = null;
      openChest(q);
      break;
    case 'cave':
      enterCave(id);
      break;
    case 'exit':
      leaveZone();
      break;
    case 'verse':
      readVerse(q);
      break;
    case 'dig':
      G.done[q.id] = 1;
      q.gone = true;
      burst(q.x, q.y, 2, ['#b58e5a', '#8a6a40'], 24, 110);
      giveCoin(50 + ISLES[id].lvl * 16);
      giveXp(40 + G.lvl * 8);
      if (rnd() < 0.35) lootWeapon(Math.max(G.lvl, ISLES[id].lvl));
      if (R.mark) R.mark = null;
      crewReact('secret', 3);
      quest('dig');
      break;
    case 'hum':
      q.gone = true;
      Snd.play('bell');
      {
        const r = rnd();
        if (r < 0.4) {
          gainBreath(100);
          heal(R.p, R.p.max);
          toast('The hum goes through you. Everything aches less.');
        } else if (r < 0.7) {
          giveXp(150 + G.lvl * 30);
          toast('It shows you a staircase. You climb it for what feels like a year.');
        } else {
          toast('It was not a stone');
          spawnFoe('golem', q.x, q.y, G.lvl + 1, { elite: 1, name: 'The Stone That Hummed' }).alert = 1;
        }
      }
      break;
    case 'board': {
      const J = boardJobs(id);
      UI.talk({
        n: 'Town board',
        t: `${ISLES[id].n}. Fresh every morning.`,
        s: J.map(j => `${j.n}. ${j.d}`).join('  '),
        html: J.map(j => `<p><b>${esc(j.n)}</b><br>${esc(j.d)} <i>${fmt(j.r.coin)} coin</i></p>`).join(''),
        o: J.map(j => ({
          t: G.quests[j.id] ? `${j.n} (taken)` : `Take: ${j.n}`,
          no: !!G.quests[j.id] || G.done[j.id],
          f: () => {
            G.done[j.id] = 1;
            startQuest(j.id, j);
            if (j.fx === 'ledger') {
              rep('ledger', 8);
              crewReact('chaos', 1);
            }
          },
        })).concat({ t: 'Leave it' }),
      });
      break;
    }
    case 'shop':
      shop(false);
      break;
    case 'smith':
      forge();
      break;
    case 'dummy':
      R.dummy = { x: q.x, y: q.y };
      {
        const old = R.ents.find(e => e.straw && !e.gone);
        if (old) {
          old.life = 25;
          toast('The straw aunt straightens up. 25 more seconds.');
          break;
        }
        const e = spawnFoe('cutter', q.x - 24, q.y + 14, 1, { name: 'Straw Aunt' });
        e.straw = 1;
        e.look = OF({ skin: '#d6b373', hat: 'none', hair: 'bald', topC: '#d6b373', pants: '#d6b373', boots: '#7c5a3c' });
        e.team = e.fac = 'spar';
        e.sparring = 1;
        e.hp = e.max = 1e6;
        e.poMax = 1e6;
        e.spd = 0;
        e.think = 1e9;
        e.life = 25;
        e.n = 'Straw Aunt';
        toast('The straw aunt stands ready for 25 seconds');
      }
      break;
  }
}
/** The Wreck Choir's secret: only someone who has read enough verses knows the hour. */
function wreckChoir() {
  if (G.verses.length < 6) {
    UI.talk({
      n: 'Forty hulls',
      s: `The wind drops. They are listening. They want to know the hour, and you do not know it yet. (${G.verses.length} of 6 verses)`,
      o: [{ t: 'Step back' }],
    });
    return;
  }
  G.done.lullaby = 1;
  runCine(function* () {
    UI.bars(true);
    R.focus = R.p;
    R.zoomT = 1.3;
    for (let i = 0; i < 6; i++) {
      Snd.play('bell');
      ringFx(R.p.x, R.p.y, 50 + i * 40, '#b6fff0');
      shake(3);
      yield 0.7;
    }
    flash(0.8, '#b6fff0');
    UI.card({ a: 'The Lullaby', b: 'One hull turns to face you.' });
    yield 2.6;
    UI.card(null);
    Object.assign(G.ship, { cls: 'lullaby', hullC: '#3f6f72', sailC: '#cfeee6', name: 'The Lullaby' });
    G.ship.hp = myShipStat().hp;
    placeShipAt('wreckchoir');
    addNews('story', {
      h: 'A ghost ship answers to a living captain',
      b: `The Lullaby, lost ninety years, was seen under sail with ${G.name} at the wheel. She was humming.`,
    });
  });
}
const price = v =>
  Math.round(v * (G.shard === 'ursine' ? 1.1 : 1) * (R.isl && G.isl[R.isl].own === 'player' ? 0.8 : 1) * (1 - clamp(G.rep.free || 0, 0, 60) / 300));
function shop(wander, seed) {
  const id = R.isl || G.home,
    r = RNG(strHash(id + dayOf()) ^ G.seed ^ (seed || 0)),
    lv = Math.max(G.lvl, ISLES[id].lvl),
    g = lv > 20 ? 4 : lv > 9 ? 3 : 2,
    W = r
      .shuffle(
        Object.keys(WEAPONS).filter(
          w =>
            WEAPONS[w].gr >= 1 &&
            WEAPONS[w].gr <= (wander ? g + 1 : g) &&
            WEAPONS[w].gr < 5 &&
            !Object.values(BOSS).some(b => b.drop && b.drop.w === w) &&
            !G.weps.find(q => q.id === w),
        ),
      )
      .slice(0, 3),
    c = w => price([0, 60, 220, 900, 3200, 9e3][WEAPONS[w].gr]),
    eat = price(12 + G.lvl * 3),
    pay = (n, f) => () => {
      if (G.coin < n) {
        toast('Not enough coin');
        return;
      }
      G.coin -= n;
      Snd.play('coin');
      f();
    };
  UI.talk({
    n: wander ? 'Tobble the Peddler' : `${ISLES[id].n} market`,
    t: `You have ${fmt(G.coin)} coin`,
    s: wander ? 'Nothing stolen! Nothing RECENTLY stolen.' : `Fresh ${ISLES[id].food || 'fish'}, and sharper things.`,
    o: [
      {
        t: `A plate of ${ISLES[id].food || 'fish'}: full health (${eat})`,
        f: pay(eat, () => {
          heal(R.p, R.p.max);
        }),
      },
      ...W.map(w => ({
        t: `${WEAPONS[w].n}, ${GRADE[WEAPONS[w].gr].toLowerCase()} ${STYLE[WEAPONS[w].k].n.toLowerCase()} (${fmt(c(w))})`,
        f: pay(c(w), () => giveWeapon(w)),
      })),
      wander && {
        t: `A sealed box, no questions (${fmt(price(200 + lv * 40))})`,
        f: pay(price(200 + lv * 40), () => {
          const o = Object.keys(SHARDS).filter(s => !G.shards[s]);
          if (rnd() < 0.3 && o.length) giveShard(rnd.pick(o));
          else if (rnd() < 0.5) lootWeapon(lv + 4);
          else UI.talk({ n: 'The box', s: 'It contains a smaller box. The smaller box contains a note: "Sorry."', o: [{ t: 'Hm' }] });
        }),
      },
      { t: `Rumour (${price(20)})`, f: pay(price(20), () => UI.talk({ n: 'Leaning in', s: rumour(), o: [{ t: 'Good to know' }] })) },
      { t: 'Just looking' },
    ].filter(Boolean),
  });
}
function forge() {
  const w = curWepS(),
    W = WEAPONS[w.id],
    c = price(60 * W.gr * (w.up + 1) * (1 + w.up * 0.4));
  UI.talk({
    n: 'The forge',
    t: `${W.n}${w.up ? ' +' + w.up : ''}. You have ${fmt(G.coin)} coin.`,
    s:
      w.up >= 10
        ? 'There is nothing left to improve. The smith just wants to hold it for a minute.'
        : 'The smith turns it over twice, sighs, and names a price.',
    o: [
      w.up < 10 && {
        t: `Improve to +${w.up + 1} (${fmt(c)} coin)`,
        no: G.coin < c,
        f: () => {
          G.coin -= c;
          w.up++;
          derive();
          Snd.play('metal');
          burst(R.p.x, R.p.y - 4, 14, ['#ffd98a', '#ff8a3c'], 22, 130);
          toast(`${W.n} +${w.up}`);
        },
      },
      { t: 'Not today' },
    ].filter(Boolean),
  });
}

const JOBL = {
  fisher: ['The fish are deeper this year. Smarter, too.', 'I caught a boot. The boot was occupied.'],
  porter: ['Mind your back! Mind MY back!', 'If it is heavy it is for the captain. If it is light it is for show.'],
  tailor: ['That coat has been in a fight and lost.', 'I could take that in. Or out. Or away.'],
  doctor: ['Rest, fluids, and stop being stabbed.', 'You have the pulse of a church bell. I mean that literally.'],
  gossip: ['I never repeat gossip, so listen carefully.', 'You did not hear this from me.'],
  child: ['Are you a REAL pirate?', 'I am going to be a captain. Or a crab.', 'My sword is a stick but it is a GOOD stick.'],
  elder: ['Everything here has already happened once.', 'The tide used to come when it was called.'],
  sailor: ['Fire sideways. Guns do not point forward, whatever the songs say.', 'Chain shot for sails, grape for crews, round for spite.'],
  merchant: ['Everything has a price. That one has two.'],
  smith: ['A blade is a promise with an edge.'],
};
/** Conversation built from job, temper, memory, news, reputation and quests. */
function talkTo(e) {
  if (e.rid) return recruitTalk(e);
  if (e.rival) return rivalTalk(e);
  if (e.wander) return shop(true, e.stock);
  if (e.hurtE) return hurtTalk(e);
  if (e.lostK)
    return UI.talk({
      n: e.n,
      look: e.look,
      s: 'I was looking for treasure and then I was looking for the PATH.',
      o: [
        {
          t: 'Come on, I know the way',
          f: () => {
            e.gone = e.dead = true;
            rep('free', 5);
            giveXp(60 + G.lvl * 10);
            crewReact('mercy', 4);
            const d = WORLD.info[R.isl].digs.find(q => !G.done[q.id]);
            if (d) {
              d.hidden = 0;
              R.mark = { x: d.x, y: d.y };
              toast('"There IS treasure though. I marked it."');
            }
          },
        },
        { t: 'Follow the smoke. You will be fine.' },
      ],
    });
  if (e.hermit) return hermitTalk(e);
  if (!e.d) return;
  const d = e.d,
    m = npcMem(d.k),
    isl = d.isl,
    D = ISLES[isl],
    own = G.isl[isl].own,
    Q = QUESTS['i_' + isl],
    qs = G.quests['i_' + isl],
    news = heardNews(isl)[0];
  e.talk = R.t + 6;
  e.f = R.p.x > e.x ? 1 : -1;
  const day = dayOf(),
    firstT = !m.met,
    again = m.day === day;
  m.met++;
  m.day = day;
  quest('talk', { job: d.job, isl });
  const mood = (G.rep.free || 0) + m.rel * 5;
  let s;
  if (mood < -30) s = rnd.pick(['We have nothing for you here.', 'I know what you did. We all do.']);
  else if (own === 'player' && !again)
    s = `Under ${FAC.free.n === 'x' ? '' : 'your'} flag it is ${G.isl[isl].dmg > 0.4 ? 'hard, but it is ours' : 'quiet. Good quiet'}.`;
  else if (firstT)
    s = {
      cheery: `Welcome to ${D.n}! ${D.cul}`,
      gruff: `${D.n}. ${D.cul} That is the tour.`,
      timid: `Oh! Hello. This is ${D.n}. ${D.cul}`,
      nosy: `New face! ${D.cul} Now, who are YOU?`,
      proud: `You stand in ${D.n}. ${D.cul}`,
    }[d.trait];
  else if (G.bounty > 25000 && d.trait === 'nosy') s = `${fmt(G.bounty)}! Did it hurt when they drew your nose like that?`;
  else s = rnd.pick(JOBL[d.job] || ['Fair tide.']);
  if (m.saved) s = 'You came back. I still have the bandage.';
  const o = [],
    fr = npcDef(isl, d.friend).n,
    fo = npcDef(isl, d.foe).n;
  if (d.job === 'elder' && Q && !qs)
    o.push({
      t: 'What troubles this island?',
      f: () =>
        UI.talk({
          n: d.n,
          t: Q.n,
          look: d.look,
          s: Q.d,
          o: [
            {
              t: 'I will see to it',
              f: () => {
                startQuest('i_' + isl);
                m.rel++;
              },
            },
            { t: 'Not my island' },
          ],
        }),
    });
  if (d.job === 'master') o.push({ t: 'Teach me', f: () => masterTalk(e) });
  if (d.job === 'merchant') o.push({ t: 'Show me your stall', f: () => shop(false) });
  if (d.job === 'smith') o.push({ t: 'Look at my weapon', f: forge });
  if (d.job === 'doctor')
    o.push({
      t: `Patch me up (${price(8 + G.lvl * 2)} coin)`,
      f: () => {
        const c = price(8 + G.lvl * 2);
        if (G.coin >= c) {
          G.coin -= c;
          heal(R.p, R.p.max);
          m.rel++;
        } else toast('Not enough coin');
      },
    });
  if (d.job === 'sailor' && G.home)
    o.push({ t: 'Any land that is not on the chart?', f: () => UI.talk({ n: d.n, look: d.look, s: rumour(), o: [{ t: 'Thanks' }] }) });
  if (news)
    o.push({
      t: 'What have you heard?',
      f: () =>
        UI.talk({
          n: d.n,
          look: d.look,
          s: d.job === 'gossip' ? rumour() : `${news.h}. ${d.trait === 'gruff' ? 'Make of it what you like.' : news.b}`,
          o: [{ t: 'I see' }],
        }),
    });
  o.push({
    t: `Ask about ${fr}`,
    f: () =>
      UI.talk({
        n: d.n,
        look: d.look,
        s: rnd.pick([
          `${fr}? Salt of the earth. Owes me nothing, which is how you know we are friends.`,
          `If you are going to trust one person on ${D.n}, trust ${fr}. ${fo}, though? Count your fingers.`,
          `${fr} sat with me all through the last raid. We played cards. Badly.`,
        ]),
        o: [
          {
            t: 'And you trust them',
            f: () => {
              m.rel++;
              npcMem(isl + '.' + d.friend).rel++;
            },
          },
        ],
      }),
  });
  o.push({
    t: again ? 'Goodbye' : 'Give them a coin for luck (5)',
    f: () => {
      if (!again && G.coin >= 5) {
        G.coin -= 5;
        m.rel++;
        say(e, rnd.pick(['Luck to you too.', 'I will spend it badly.']));
      }
    },
  });
  if (!again) o.push({ t: 'Goodbye' });
  UI.talk({ n: d.n, t: `${d.trait[0].toUpperCase() + d.trait.slice(1)} ${d.job === 'master' ? 'master-at-arms' : d.job}`, look: d.look, s, o });
}
function masterTalk(e) {
  const need = [
      ['iron', 1],
      ['still', 4],
      ['loud', 10],
    ].find(q => !G.breaths[q[0]]),
    o = [];
  if (need) o.push({ t: `Learn ${BREATH[need[0]].n}: ${BREATH[need[0]].d}`, no: G.lvl < need[1], f: () => startTrial(need[0], e) });
  if (need && G.lvl < need[1]) o[0].t += ` (level ${need[1]})`;
  o.push({ t: 'Spar with me: win to raise mastery', f: () => startTrial('spar', e) }, { t: 'Another day' });
  UI.talk({
    n: e.n,
    t: 'Master-at-arms',
    look: e.look,
    s: rnd.pick([
      'Wanting is not a stance. Show me your feet.',
      'I can teach you to breathe. Everything else is showing off.',
      'Hit me. No. Hit me like you have somewhere to be.',
    ]),
    o,
  });
}
function hermitTalk(e) {
  UI.talk({
    n: 'Granny Thumb',
    t: 'She taught the last ringer to breathe',
    look: e.look,
    s: G.flags.thumb ? 'Back? Good. Sit. No, not there, that is the cat.' : 'Took you long enough! Forty years I have had the kettle on!',
    o: [
      !G.flags.thumb && {
        t: 'Teach me what you taught the ringer',
        f: () => {
          G.flags.thumb = 1;
          for (const k in BREATH) if (!G.breaths[k]) G.breaths[k] = { lv: 1 };
          G.breath = G.breath || 'still';
          G.mast.breath = Math.max(5, (G.mast.breath | 0) + 2);
          Snd.play('bell');
          flash(0.6, '#c9f3ff');
          toast('All three breaths, and the trick of them', 'big');
          giveXp(800);
        },
      },
      { t: 'Spar with me', f: () => startTrial('spar', e) },
      {
        t: 'Who was the last ringer?',
        f: () =>
          UI.talk({
            n: 'Granny Thumb',
            look: e.look,
            s: 'Quiet. Punctual. Took the stairs two at a time when they thought nobody was looking. I do not think anybody ever told them they could stop.',
            o: [
              {
                t: 'I will tell them',
                f: () => {
                  G.flags.tell = 1;
                },
              },
            ],
          }),
      },
      { t: 'Drink the tea and go' },
    ].filter(Boolean),
  });
}
function hurtTalk(e) {
  UI.talk({
    n: 'Wounded stranger',
    t: e.who,
    look: e.look,
    s: 'Please. They are coming back. I only have... look, I have a little coin.',
    o: [
      {
        t: 'Bind the wound and stand guard',
        f: () => {
          e.gone = e.dead = true;
          rep('free', 6);
          crewReact('mercy', 7);
          G.st.helped++;
          addNews('story', { h: 'Stranger helped on the road', b: `"${G.name} asked for nothing," said ${e.who}. "I checked twice."` });
          toast('They press something into your hand');
          giveCoin(20 + G.lvl * 6);
          if (rnd() < 0.4) for (let i = 0; i < 3; i++) spawnFoe('bruiser', R.p.x + 120, R.p.y + i * 20, G.lvl).alert = 1;
        },
      },
      {
        t: 'Take the coin. All of it.',
        f: () => {
          giveCoin(60 + G.lvl * 14);
          rep('free', -10);
          crewReact('cruel', 8);
          crewReact('greed', 6);
          e.hurtE = 0;
          e.lostK = 0;
          say(e, 'Take it, then. Take it!');
          leaveScene(e);
        },
      },
      { t: 'Walk on', f: () => crewReact('flee', 3) },
    ],
  });
}
function recruitTalk(e) {
  const C_ = CREW[e.rid],
    c = price(C_.cost),
    full = G.crew.length >= 6 + SHIPS[G.ship.cls].hold,
    cold = C_.hates === 'cruel' && G.st.claimed > G.st.spared + 1;
  UI.talk({
    n: C_.n,
    t: `${TRAITS[C_.trait]} ${C_.role.toLowerCase()}`,
    look: C_.look,
    s: cold ? 'I have heard how you finish fights. Come back when I have heard something else.' : C_.ask,
    o: [
      {
        t: full ? 'No berth free on this ship' : `Sail with me (${c} coin to clear their debts)`,
        no: full || cold || G.coin < c,
        f: () => {
          G.coin -= c;
          recruit(e.rid);
          e.gone = e.dead = true;
        },
      },
      {
        t: 'Prove it: spar with me',
        no: cold,
        f: () => {
          startTrial('spar', e);
          if (R.trial) {
            const od = R.trial.q.onDown;
            R.trial.q.onDown = () => {
              od();
              e.gone = e.dead = true;
              R.trial = null;
              if (G.crew.length < 6 + SHIPS[G.ship.cls].hold) recruit(e.rid);
            };
          }
        },
      },
      {
        t: 'What can you do?',
        f: () => UI.talk({ n: C_.n, look: C_.look, s: `${ROLE_FX[C_.role]}. ${C_.quest}`, o: [{ t: 'Back', f: () => recruitTalk(e) }] }),
      },
      { t: 'Another time' },
    ],
  });
}

/* ---------- loop ---------- */
function moodNow() {
  if (R.cine) return;
  if (R.boss && !R.boss.peace && R.boss.st !== 'broken') return Snd.music(bossMood(R.boss), clamp(0.55 + R.boss.ph * 0.2, 0, 1));
  if (R.eel) return;
  const fight = R.sail
    ? G.fleet.some(v => v.combat && dist(v, G.ship) < 400)
    : R.ents.some(e => e.alert && !e.dead && !e.peace && e.kind === 'foe' && dist(e, R.p) < 240);
  R.heat = lerp(R.heat || 0, fight ? 0.6 : 0, 0.05);
  const n = nearestIsl(R.p.x, R.p.y),
    id = R.z.isle || (n.d < WORLD.info[n.id].r + 260 ? n.id : null),
    S = id && ISLES[id] ? ISLES[id].mus : { id: 'sea', root: 98, scale: SC.dor, bpm: 88, prog: [0, 3, 6, 4], lead: 'triangle', dens: 0.38 };
  Snd.music(R.z.kind === 'reef' ? { id: 'reef', root: 82, scale: SC.lyd, bpm: 60, prog: [0, 1, 4, 1], lead: 'sine', dens: 0.4 } : S, R.heat);
}
/** One simulation step; the test harness calls this directly. */
function step(dt) {
  if (R.cine) {
    stepCine(dt);
  }
  stepTimers(dt);
  pathBudget = 2;
  let sd = dt;
  if (R.stop > 0) {
    R.stop -= dt;
    sd = 0;
    // the white of a hit fades even while the blow holds everything still
    for (const e of R.ents) if (e.flash > 0) e.flash -= dt * 0.8;
  }
  if (R.slowT > 0) {
    R.slowT -= dt;
    sd *= R.slow;
    if (R.slowT <= 0) R.slow = 1;
  }
  if (R.still > 0) R.still -= dt;
  if (R.hush > 0) R.hush -= dt;
  R.t += sd;
  const cine = !!R.cine;
  // sparks keep flying, slowly, while a blow freezes the fighters
  const fxd = sd + (dt - sd) * 0.35;
  VFX.stepParts(fxd);
  VFX.stepFx(fxd);
  if (sd > 0) VFX.ambient(sd);
  for (let i = R.nums.length - 1; i >= 0; i--) if ((R.nums[i].t += dt) > 0.85) R.nums.splice(i, 1);
  for (let i = R.says.length - 1; i >= 0; i--) if ((R.says[i].t += dt) > R.says[i].l) R.says.splice(i, 1);
  if (R.moveName) R.moveName.t -= dt;
  if (R.moveNote) R.moveNote.t -= dt;
  tokens = R.ents.filter(e => e.kind === 'foe' && e.st === 'atk' && e.mTgt && e.mTgt.kind === 'player').length;
  const es = sd * (R.still > 0 ? 0.32 : 1);
  if (R.sail && R.z === WORLD) {
    if (!cine) {
      updSail(sd);
      if (R.sail) {
        updEel(es);
        updBalls(sd);
      }
    }
  } else {
    if (!cine && !R.p.dead) {
      if (R.boss && R.boss.st === 'broken' && dist(R.boss, R.p) < 130 && (In.hit('heavy') || (In.hit('light') && R.boss.t > 0.8))) finishBoss(R.boss);
      else updPlayer(R.p, sd);
    }
    for (const e of R.ents) {
      const q = e.team === 'player' ? sd : es;
      updFighter(e, q);
      if (e.step) e.step(e, q);
      if (cine || q === 0) continue;
      if (e.kind === 'foe' && !e.dead) {
        if (e.st !== 'down') aiFoe(e, q);
      } else if (e.kind === 'ally' && !e.dead) aiFoe(e, q);
      else if (e.kind === 'boss' && !e.dead) {
        if (e.felled && e.st !== 'broken' && e.st !== 'held') {
          e.st = 'broken';
          e.t = 0;
          e.mv = null;
          e.hidden = false;
        }
        if (e.st !== 'broken') {
          if (!bossPhase(e)) aiBoss(e, q);
        } else {
          R.p.inv = Math.max(R.p.inv || 0, 0.3);
          if (e.t > 12) finishBoss(e);
        }
      } else if (e.kind === 'crew') aiCrew(e, q);
      else if (e.kind === 'npc') aiNpc(e, q);
    }
    if (R.exec) stepExec(sd);
    if (!cine && sd > 0) {
      separate(sd);
      stepSet(es);
    }
  }
  updHaz(R.still > 0 && !R.sail ? es : sd);
  for (const h of R.haz)
    if (h.k === 'coin') {
      h.x += h.vx * sd;
      h.y += h.vy * sd;
      h.vx *= 0.92;
      h.vy *= 0.92;
      h.z = Math.max(0, h.z - 30 * sd);
      const d = hypot(h.x - R.p.x, h.y - R.p.y),
        m = G.shard === 'magpie' ? 170 : 58;
      if (h.t > 0.35 && d < m) {
        const a = angTo(h, R.p);
        h.x += Math.cos(a) * 230 * sd;
        h.y += Math.sin(a) * 230 * sd;
      }
      if (d < 12) {
        h.dur = 0;
        h.t = 1;
        const v = Math.round(h.v * coinMul());
        G.coin += v;
        G.st.coin += v;
        Snd.play('coin');
      }
    }
  R.haz = R.haz.filter(h => h.dur > 0);
  R.ents = R.ents.filter(e => !(e.gone && e.kind !== 'player') && !(e.dead && e.t > 2.4 && e.kind !== 'player' && e.kind !== 'boss'));
  if (!cine) {
    tickSim(sd);
    deckCheck();
    if (R.z === WORLD && !R.sail) {
      const i = islAt(WORLD, R.p.x, R.p.y),
        id = i ? ISL[i - 1] : null;
      if (id && id !== R.isl) {
        depopulate();
        populate(id);
        toast(ISLES[id].n, 'big');
      }
    }
    R.near = R.boss && !R.boss.dead && !R.boss.peace ? null : findNear();
  } else R.near = null;
}
let last = 0,
  fpsA = 60,
  moodT = 0;
function frame(t) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.05, (t - last) / 1000 || 0.016);
  last = t;
  if (!G || !R.p) {
    Title.draw(t / 1000);
    return;
  }
  fpsA = lerp(fpsA, 1 / Math.max(dt, 0.001), 0.04);
  try {
    if ((!UI.blocking() && !UI.editing) || (R.cine && !UI.talking)) step(dt);
    PAD.frame();
    VIEW.render(dt);
    UI.hud();
    if ((moodT -= dt) < 0) {
      moodT = 0.4;
      moodNow();
    }
    R.fails = 0;
  } catch (e) {
    trouble(e);
  }
  Snd.tick();
}
/** An error never freezes the game silently: each new one is reported, and a run of them clears the scene. */
function trouble(e) {
  R.err = e;
  R.errs = R.errs || new Set();
  const k = String(e && e.stack).slice(0, 160);
  if (!R.errs.has(k)) {
    R.errs.add(k);
    console.error(e);
  }
  if ((R.fails = (R.fails || 0) + 1) !== 20) return;
  cx.setTransform(2, 0, 0, 2, 0, 0);
  cx.globalAlpha = 1;
  cx.globalCompositeOperation = 'source-over';
  R.cine = null;
  R.focus = null;
  endExec();
  R.haz = [];
  R.parts = [];
  R.fx = [];
  R.decals = [];
  R.timers = [];
  R.ents = R.ents.filter(q => q === R.p || q.kind === 'crew' || q.kind === 'npc');
  if (R.boss) R.boss = null;
  R.raid = R.trial = R.duel = null;
  R.p.st = 'idle';
  R.p.pose = null;
  UI.bars(false);
  UI.card(null);
  UI.fade(0);
  toast('Something broke in that scene, so it was cleared. Your voyage is safe.');
  save();
}

/* ---------- save ---------- */
function save() {
  if (!G || !R.p) return false;
  G.hp = R.p.hp;
  if (R.z === WORLD) G.pos = { x: R.p.x, y: R.p.y, sail: R.sail };
  else if (R.back && R.back.x) G.pos = { x: R.back.x, y: R.back.y, sail: !!R.back.sail };
  const f = G.fleet;
  G.fleet = f.filter(v => !v.sinking).map(v => Object.assign({}, v, { look: undefined, tgt: undefined }));
  const ok = Store.set('save', G);
  G.fleet = f;
  return ok;
}
/**
 * Make any older or damaged save safe to play: missing parts get a new game's defaults, impossible numbers are
 * replaced, and gear that no longer exists is dropped. Returns null when there is nothing worth keeping.
 */
function mendSave(s) {
  if (!s || typeof s !== 'object' || !s.look || !s.seed) return null;
  const d = newG({ name: 'Rowan Tide', crewName: 'Late Arrivals', look: s.look, sty: 'blade', start: 'brinehook', origin: 'pirate', flag: 0, flagC: '#1b1330', seed: s.seed }),
    kind = v => (Array.isArray(v) ? 'list' : v === null ? 'null' : typeof v),
    fill = (to, from, deep) => {
      for (const k in from) {
        const a = to[k],
          b = from[k];
        if (a === undefined || (typeof b === 'number' && !(typeof a === 'number' && isFinite(a)))) to[k] = b;
        else if (kind(b) !== 'null' && kind(a) !== kind(b) && kind(a) !== 'null') to[k] = b;
        else if (deep && kind(b) === 'object' && kind(a) === 'object') fill(a, b, deep - 1);
      }
      return to;
    };
  fill(s, d, 2);
  s.lvl = clamp(Math.floor(s.lvl), 1, 50);
  s.coin = Math.max(0, Math.round(s.coin));
  s.weps = s.weps.filter(w => w && WEAPONS[w.id]).map(w => ({ id: w.id, up: clamp(w.up | 0, 0, 10) }));
  if (!s.weps.length) s.weps = d.weps;
  s.eq = [s.eq[0], s.eq[1]].map(i => (s.weps[i] ? i : null));
  if (s.eq[0] === null) s.eq[0] = 0;
  if (s.eq[0] === s.eq[1]) s.eq[1] = null;
  s.cur = s.eq[s.cur] === null || s.eq[s.cur] === undefined ? 0 : s.cur;
  for (const k in s.shards) if (!SHARDS[k]) delete s.shards[k];
  if (!s.shards[s.shard]) s.shard = Object.keys(s.shards)[0] || null;
  if (!s.breaths[s.breath]) s.breath = Object.keys(s.breaths)[0] || null;
  s.crew = s.crew.filter(c => c && (CREW[c.id] || c.def));
  s.fleet = s.fleet.filter(v => v && SHIPS[v.cls] && isFinite(v.x) && isFinite(v.y) && WORLD_OK(v.from) && WORLD_OK(v.to));
  if (!SHIPS[s.ship.cls]) s.ship.cls = 'skiff';
  if (!ISLES[s.home]) s.home = 'brinehook';
  for (const k of Object.keys(s.quests)) if (!QUESTS[k] && !(s.quests[k] && s.quests[k].def)) delete s.quests[k];
  if (s.pos && !(isFinite(s.pos.x) && isFinite(s.pos.y))) s.pos = null;
  return s;
}
const WORLD_OK = i => i === undefined || i === null || !!ISLES[i];
/** Starting over keeps the last voyage aside, so it can be taken back from the title screen. */
function shelveSave() {
  const s = Store.get('save');
  if (s && s.lvl) Store.set('bak', s);
}
function newG(o) {
  const seed = o.seed || (Date.now() ^ (Math.random() * 1e9)) >>> 0,
    isl = {};
  for (const i of ISL) isl[i] = { own: ISLES[i].own, str: 50 + ISLES[i].lvl, dmg: 0, seen: 0, spot: 0 };
  const W = { blade: 'cutlass', heavy: 'oar', spear: 'boathook', fists: 'wraps', gun: 'flintlock' }[o.sty];
  const led = o.origin === 'ledger';
  return {
    v: 1,
    seed,
    name: o.name,
    crewName: o.crewName,
    look: o.look,
    origin: o.origin,
    flag: { s: o.flag, c: o.flagC },
    lvl: 1,
    xp: 0,
    hp: 0,
    coin: 40,
    bounty: 0,
    heat: 0,
    rep: { free: 0, ledger: led ? 15 : 0, pirate: led ? -5 : 5, choir: 0 },
    time: 8.2,
    wind: RNG(seed)() * TAU,
    mast: {},
    mx: {},
    weps: [{ id: W, up: 0 }],
    eq: [0, null],
    cur: 0,
    shards: {},
    shard: null,
    breaths: {},
    breath: null,
    crew: [],
    bonds: {},
    ship: {
      cls: 'skiff',
      hullC: '#7a4a30',
      sailC: o.sail || '#f3ead6',
      name: o.ship || 'Second Try',
      up: {},
      hp: 90,
      x: 0,
      y: 0,
      dir: 0,
      v: 0,
      ammo: 'round',
    },
    fleet: [],
    isl,
    npc: {},
    boss: {},
    legend: {},
    rival: genRival(seed),
    quests: {},
    track: null,
    done: {},
    verses: [],
    titles: [],
    title: null,
    news: [],
    flags: {},
    home: o.start,
    st: {
      kills: 0,
      ledger: 0,
      captains: 0,
      sunk: 0,
      boarded: 0,
      isles: 0,
      quests: 0,
      parry: 0,
      perfect: 0,
      combo: 0,
      deaths: 0,
      coin: 0,
      taken: 0,
      flawless: 0,
      finish: 0,
      spared: 0,
      claimed: 0,
      freed: 0,
      defended: 0,
      deep: 0,
      eel: 0,
      enc: 0,
      trials: 0,
      stars: 0,
      helped: 0,
      play: 0,
    },
    opt: { diff: 1, snd: 0.6, mus: 0.5, shake: 1, flash: matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 1, fx: 1 },
  };
}
function begin(g, fresh) {
  G = g;
  attachG();
  UI.fade(1);
  $('title').classList.add('hid');
  R.sail = false;
  R.z = genWorld(G.seed);
  mkPlayer(0, 0);
  R.ents = [R.p];
  R.timers = [];
  UI.applyOpt();
  keepFleet();
  keepFleet();
  keepFleet();
  setWeather();
  if (fresh) {
    shelveSave();
    G.rival.isl = null;
    const S = WORLD.info[G.home].spots;
    placeShipAt(G.home);
    for (const b of ['marrow', 'dice', 'holt']) G.legend[b] = rnd.pick(mainIsl);
    enterZone(WORLD, lerp(S.town.x, S.dock.x, 0.55), lerp(S.town.y, S.dock.y, 0.55));
    startQuest('m1');
    addNews('story', {
      isl: G.home,
      h: `Stranger washes ashore at ${ISLES[G.home].n}`,
      b: 'No papers, no boat to speak of, and, says the doctor, no heartbeat. "Something in there is keeping time, though," she added.',
    });
    intro();
  } else {
    const q = G.pos || {};
    if (q.x === undefined) {
      const S = WORLD.info[G.home].spots;
      q.x = S.town.x;
      q.y = S.town.y + 60;
    }
    if (q.sail) {
      R.sail = true;
      R.p.x = G.ship.x;
      R.p.y = G.ship.y;
      R.z = WORLD;
      R.cam.x = R.p.x;
      R.cam.y = R.p.y;
    } else enterZone(WORLD, q.x, q.y);
    UI.fade(0);
  }
  derive();
  UI.mode();
  VIEW.fit();
}
function intro() {
  const p = R.p;
  runCine(
    function* () {
      UI.bars(true);
      R.focus = p;
      R.zoom = 2;
      R.zoomT = 1.7;
      p.pose = 'dead';
      p.at = 9;
      yield 0.3;
      UI.fade(0);
      Snd.play('water');
      yield 1;
      UI.sub('', 'A hundred years ago a bell fell into the sea, and the tide forgot what time it was.');
      yield 4;
      UI.sub('', 'Last night the sea gave something back.');
      yield 3;
      p.pose = 'kneel';
      Snd.play('bell');
      ringFx(p.x, p.y, 60, '#7df9e9');
      shake(3);
      yield 1.3;
      UI.sub(G.name, 'Ow.');
      yield 1.4;
      p.pose = null;
      UI.sub();
      UI.card({ a: ISLES[G.home].n, b: ISLES[G.home].cul });
      yield 3.2;
      UI.card(null);
      toast(In.touch ? 'Slide your left thumb to move. Hold attack for a heavy blow.' : 'WASD moves. J hits, L dodges, I blocks, E talks.');
    },
    { can: 1 },
  );
}

/* ---------- title and character creator ---------- */
const Title = {
  o: null,
  art: null,
  show(ask) {
    const T_ = $('title'),
      s = mendSave(Store.get('save')),
      b = mendSave(Store.get('bak'));
    T_.classList.remove('hid');
    const btn = ask
      ? `<p><b>Start again?</b> ${esc(s.name)}, level ${s.lvl}, will be set aside. You can take that voyage back from this screen until you start another.</p><button class="go" data-a="home:1">Keep sailing as ${esc(s.name)}</button><button data-a="new:2">Start a new voyage</button>`
      : `<p>The bell that kept the tide is at the bottom of the sea. A piece of it is in your chest.</p>${s ? `<button class="go" data-a="cont:1">Continue as ${esc(s.name)}, level ${s.lvl}</button>` : ''}<button class="${s ? '' : 'go'}" data-a="new:1">New voyage</button>${b ? `<button data-a="unshelve:1">Take back ${esc(b.name)}, level ${b.lvl}</button>` : ''}`;
    T_.innerHTML = `<canvas id="tart" width="480" height="270"></canvas><div class="tl"><h1>Saltwake</h1>${btn}</div>`;
  },
  /** Painted sunset scene for the title, drawn with the game's own art. */
  draw(t) {
    const c = $('tart');
    if (!c || document.hidden) {
      this.prev(t);
      return;
    }
    const ar = innerWidth / innerHeight,
      W = ar < 1 ? 220 : 480,
      H = Math.round(W / ar);
    if (c.width !== W || c.height !== H) {
      c.width = W;
      c.height = H;
    }
    const g = c.getContext('2d'),
      hz = Math.round(H * 0.56),
      sun = W * 0.68;
    ['#1c3a5e', '#3b4a7a', '#7a4f86', '#c25f78', '#ee7a5a', '#f7a95e', '#fbd07a'].forEach((q, i, a) => {
      g.fillStyle = q;
      const y0 = Math.pow(i / a.length, 0.85) * hz;
      g.fillRect(0, y0 | 0, W, hz);
      for (let x = 0; x < W; x += 4) if (i) g.fillRect(x + (i % 2) * 2, (y0 | 0) - 2, 2, 2);
    });
    g.fillStyle = '#fff0b8';
    g.beginPath();
    g.arc(sun, hz - 12, W * 0.075, 0, TAU);
    g.fill();
    g.fillStyle = '#f9c07c';
    for (let i = 0; i < 9; i++) {
      const x = ((hash2(i, 1) * (W + 160) + t * (2 + (i % 3))) % (W + 160)) - 80,
        y = hz * (0.2 + hash2(i, 2) * 0.5),
        w = 30 + hash2(i, 3) * 60;
      g.globalAlpha = 0.55;
      g.fillRect(x | 0, y | 0, w, 3);
      g.fillRect((x + 8) | 0, (y - 3) | 0, w * 0.6, 3);
      g.fillRect((x + 12) | 0, (y + 3) | 0, w * 0.7, 2);
    }
    g.globalAlpha = 1;
    const isl = (x, w, h, c2) => {
      g.fillStyle = c2;
      for (let i = 0; i < w; i++) {
        const q = Math.sin((i / w) * Math.PI) * h * (0.75 + nz(N1, i * 3, w) * 0.5);
        g.fillRect((x + i) | 0, (hz - q) | 0, 1, q + 1);
      }
    };
    isl(W * 0.06, W * 0.3, H * 0.1, '#7a4f78');
    isl(W * 0.84, W * 0.24, H * 0.13, '#6b4570');
    g.fillStyle = '#1f4f74';
    g.fillRect(0, hz, W, H - hz);
    for (let y = hz; y < H; y++) {
      const u = (y - hz) / (H - hz);
      for (let i = 0; i < 7; i++) {
        const q = hash2(y, i),
          x = (q * W * 2 + Math.sin(t * 0.8 + y * 0.5 + i) * (4 + u * 16) + t * 5 * u) % W,
          near = Math.abs(x - sun) < W * (0.05 + u * 0.13);
        g.fillStyle = near ? '#ffd98a' : q > 0.5 ? '#2f6f93' : '#173f61';
        g.globalAlpha = near ? 0.85 : 0.6;
        g.fillRect(x | 0, y, (4 + u * 22 * q) | 0, 1);
      }
    }
    g.globalAlpha = 1; // the drowned bell, half risen
    const bx = W * 0.36,
      by = hz + H * 0.015,
      bw = W * 0.055;
    g.fillStyle = '#4a3a5a';
    for (let i = 0; i < 34; i++) {
      const u = i / 34,
        w = bw * (0.45 + Math.pow(u, 2.4) * 0.75) * (i < 5 ? i / 5 + 0.2 : 1);
      g.fillStyle = i % 9 === 7 ? '#8a6a5a' : '#5a4560';
      g.fillRect((bx - w) | 0, (by - 34 + i) | 0, w * 2, 1);
      g.fillStyle = '#c98a6a';
      g.fillRect((bx + w * 0.6) | 0, (by - 34 + i) | 0, w * 0.35, 1);
    }
    g.fillStyle = '#f7c98a';
    g.fillRect((bx - bw * 1.5) | 0, by | 0, bw * 3, 1);
    const sx = W * (ar < 1 ? 0.62 : 0.83),
      sy = H * (ar < 1 ? 0.64 : 0.86) + Math.sin(t * 1.2) * 2;
    if (!this.sh) this.sh = { cls: 'brig', hullC: '#6b3a30', sailC: '#f3dfc0', flagS: 4, flagC: '#8a2f3a' };
    const s = shipSprite(this.sh, -0.25, true, 0);
    g.imageSmoothingEnabled = false;
    g.save();
    g.translate(sx, sy);
    g.rotate(Math.sin(t * 0.9) * 0.025);
    g.scale(1.25, 1.25);
    g.globalAlpha = 0.3;
    g.fillStyle = '#0d2230';
    g.beginPath();
    g.ellipse(0, 7, 48, 9, 0, 0, TAU);
    g.fill();
    g.globalAlpha = 1;
    g.drawImage(s.c, s.ox | 0, s.oy | 0);
    g.restore();
    this.gulls = this.gulls || [0, 1, 2, 3].map(() => PUP.mkSlot());
    this.gulls.forEach((q, i) => {
      const x = ((t * (9 + i * 3) + i * 140) % (W + 60)) - 30;
      BEAST.still(q, 'gull', { t: t + i * 0.37, m: 1, ph: t * 1.6 + i, glide: i % 2, th: 0.2, k: 1 });
      g.drawImage(q.c, 0, 0, q.w, q.h, (x - q.ox) | 0, (hz * (0.3 + i * 0.12) + Math.sin(t + i) * 5 - q.oy) | 0, q.w, q.h);
    });
  },
  creator() {
    if (!this.o) {
      const r = rnd;
      this.o = {
        name: '',
        crewName: '',
        sty: 'blade',
        start: 'brinehook',
        origin: 'pirate',
        flag: 0,
        flagC: '#1b1330',
        sail: '#f3ead6',
        stance: 0,
        look: OF({
          skin: r.pick(['#f0c9a4', '#c98d5e', '#8a5636']),
          hair: r.pick(['swept', 'tail', 'curls', 'spikes']),
          hairC: r.pick(['#3a2418', '#c0304a', '#2f7f80']),
          eye: '#2a1c30',
          face: 'calm',
          hat: 'none',
          hatC: '#7a2e3a',
          outfit: 'long coat',
          topC: '#2f7f80',
          top2: '#f0e2c0',
          pants: '#3b4262',
          boots: '#4a3226',
          acc: 'none',
          accC: '#e9b44a',
          scar: 'none',
          beard: 'none',
          tattoo: 'none',
          build: 1,
          stance: 0,
        }),
      };
    }
    this.form();
  },
  form(keep) {
    const o = this.o,
      L = o.look,
      T_ = $('title'),
      y = T_.scrollTop,
      W = { blade: 'cutlass', heavy: 'oar', spear: 'boathook', fists: 'wraps', gun: 'flintlock' }[o.sty];
    L.wpn = WEAPONS[W].look;
    const sec = (n, h) => `<div class="lb2">${n}</div><div class="sw">${h}</div>`,
      SK = ['#fbe3cf', '#f0c9a4', '#e0b088', '#c98d5e', '#a5684a', '#8a5636', '#5a3524', '#3f2418'],
      HC = ['#17121f', '#3a2418', '#6b3f2a', '#b5452c', '#e0c070', '#f3f0ff', '#c0304a', '#2f7f80', '#7a5fa0', '#e98bb0'],
      CC = ['#2f7f80', '#c0563f', '#e9a13a', '#7a2236', '#26315a', '#3f5f45', '#f3ead6', '#2a2438', '#7a5fa0', '#e98bb0'];
    T_.innerHTML = `<div class="cr"><div class="v"><canvas id="pv" width="96" height="96"></canvas></div><div class="fm"><h2>Who washed ashore?</h2><label for="cnm">Name</label><input id="cnm" maxlength="18" value="${esc(o.name)}" placeholder="Rowan Tide" autocomplete="off"><label for="ccn">Crew name</label><input id="ccn" maxlength="24" value="${esc(o.crewName)}" placeholder="The Late Arrivals" autocomplete="off">
      ${sec('You were', `<button class="${o.origin === 'pirate' ? 'on' : ''}" data-a="corigin:pirate">A pirate</button><button class="${o.origin === 'ledger' ? 'on' : ''}" data-a="corigin:ledger">A Ledger officer</button>`)}${sec('You came ashore at', ['brinehook', 'thistledown', 'tombola'].map(i => `<button class="${o.start === i ? 'on' : ''}" data-a="cstart:${i}">${ISLES[i].n}</button>`).join(''))}<p class="dim">${ISLES[o.start].cul}</p>${sec(
        'You fight with',
        Object.keys(STYLE)
          .map(k => `<button class="${o.sty === k ? 'on' : ''}" data-a="csty:${k}">${STYLE[k].n}</button>`)
          .join(''),
      )}<p class="dim">${STYLE[o.sty].blurb}</p>${sec('Stance', ['Easy', 'Low', 'Proud'].map((n, i) => `<button class="${L.stance === i ? 'on' : ''}" data-a="cstance:${i}">${n}</button>`).join(''))}
      ${sec('Skin', swatch(SK, L.skin, 'cl:skin'))}${sec(
        'Build',
        [
          [0.88, 'Slight'],
          [1, 'Even'],
          [1.22, 'Broad'],
        ]
          .map(b => `<button class="${L.build === b[0] ? 'on' : ''}" data-a="cbuild:${b[0]}">${b[1]}</button>`)
          .join(''),
      )}${sec('Hair', opts(HAIRS, L.hair, 'cl:hair'))}<br><div class="sw">${swatch(HC, L.hairC, 'cl:hairC')}</div>${sec('Face', opts(FACES, L.face, 'cl:face'))}${sec('Beard', opts(BEARDS, L.beard, 'cl:beard'))}${sec('Eyes', swatch(['#2a1c30', '#2f6f93', '#3f7f4a', '#8a5a2a', '#a02c3c', '#7a5fa0'], L.eye, 'cl:eye'))}${sec('Scar', opts(SCARS, L.scar, 'cl:scar'))}${sec('Outfit', opts(OUTFITS, L.outfit, 'cl:outfit'))}<br><div class="sw">${swatch(CC, L.topC, 'cl:topC')}</div>${sec('Trim', swatch(CC, L.top2, 'cl:top2'))}${sec('Trousers', swatch(['#3b4262', '#5b4a3a', '#2a2438', '#7a2e3a', '#e0d3b8'], L.pants, 'cl:pants'))}${sec('Hat', opts(HATS, L.hat, 'cl:hat'))}<br><div class="sw">${swatch(CC, L.hatC, 'cl:hatC')}</div>${sec('Extra', opts(ACCS, L.acc, 'cl:acc'))}${sec('Tattoo (shows with vest or wrap)', opts(TATTOOS, L.tattoo, 'cl:tattoo'))}${sec('Flag', FLAG_NAMES.map((n, i) => `<button class="${o.flag === i ? 'on' : ''}" data-a="cflag:${i}">${n}</button>`).join(''))}<br><div class="sw">${swatch(['#1b1330', '#c0304a', '#2fc2b2', '#e9b44a', '#7a5fa0'], o.flagC, 'cflagc')}</div><br><br><div class="row"><button class="go" data-a="start:1">Wake up</button><button data-a="crand:1">Surprise me</button><button data-a="back:1">Back</button></div></div></div>`;
    if (keep) T_.scrollTop = y;
    $('cnm').oninput = e => {
      o.name = e.target.value;
    };
    $('ccn').oninput = e => {
      o.crewName = e.target.value;
    };
    this.pvA = ['idle', 'walk', { blade: 'bl3', heavy: 'slam', spear: 'sp1', fists: 'fi3', gun: 'gun' }[o.sty], 'win'];
  },
  prev(t) {
    const c = $('pv');
    if (!c) return;
    const g = c.getContext('2d'),
      o = this.o;
    g.clearRect(0, 0, 96, 96);
    const i = Math.floor(t / 1.8) % 4,
      a = i === 0 ? STANCES[o.look.stance] : this.pvA[i],
      sh = shipSprite({ cls: 'skiff', hullC: '#7a4a30', sailC: o.sail, flagS: o.flag, flagC: o.flagC }, 1.2, true, 0);
    g.drawImage(sh.c, (74 + sh.ox * 0.6) | 0, (40 + sh.oy * 0.6) | 0, sh.c.width * 0.6, sh.c.height * 0.6);
    g.fillStyle = 'rgba(16,12,34,.4)';
    g.beginPath();
    g.ellipse(38, 84, 17, 5, 0, 0, TAU);
    g.fill();
    const key = JSON.stringify(o.look);
    if (this.bigK !== key) {
      this.bigK = key;
      this.big = Object.assign({}, o.look);
    }
    this.pvS = PUP.still(this.pvS, this.big, a, { k: 2, t: (t % 1.8) + 0.2, th: 0.7, armed: i > 1 });
    const q = this.pvS;
    g.drawImage(q.c, 0, 0, q.w, q.h, (38 - q.ox) | 0, (84 - q.oy) | 0, q.w, q.h);
  },
  act(a, v, el) {
    const o = this.o,
      L = o && o.look;
    switch (a) {
      case 'new':
        if (v === '1' && Store.get('save')) this.show(true);
        else this.creator();
        break;
      case 'home':
        this.show();
        break;
      case 'unshelve': {
        const s = Store.get('save'),
          b = mendSave(Store.get('bak'));
        if (!b) break;
        if (s) Store.set('bak', s);
        else Store.del('bak');
        begin(b, false);
        break;
      }
      case 'cont': {
        const s = mendSave(Store.get('save'));
        if (s) begin(s, false);
        break;
      }
      case 'back':
        this.show();
        break;
      case 'cl': {
        const i = v.indexOf(':');
        L[v.slice(0, i)] = v.slice(i + 1);
        this.form(1);
        break;
      }
      case 'cbuild':
        L.build = +v;
        this.form(1);
        break;
      case 'cstance':
        L.stance = +v;
        this.form(1);
        break;
      case 'csty':
        o.sty = v;
        this.form(1);
        break;
      case 'cstart':
        o.start = v;
        this.form(1);
        break;
      case 'corigin':
        o.origin = v;
        this.form(1);
        break;
      case 'cflag':
        o.flag = +v;
        this.form(1);
        break;
      case 'cflagc':
        o.flagC = v;
        this.form(1);
        break;
      case 'crand': {
        const r = rnd;
        Object.assign(L, {
          skin: r.pick(['#fbe3cf', '#f0c9a4', '#c98d5e', '#8a5636', '#5a3524']),
          hair: r.pick(HAIRS),
          hairC: r.pick(['#17121f', '#6b3f2a', '#b5452c', '#e0c070', '#c0304a', '#7a5fa0']),
          outfit: r.pick(OUTFITS),
          topC: r.pick(['#2f7f80', '#c0563f', '#e9a13a', '#7a2236', '#26315a', '#7a5fa0']),
          hat: r.pick(HATS),
          hatC: r.pick(['#7a2236', '#26315a', '#e9a13a']),
          acc: r.pick(ACCS),
          scar: r.pick(SCARS),
          face: r.pick(FACES),
          beard: r.pick(BEARDS),
          tattoo: r.pick(TATTOOS),
          build: r.pick([0.88, 1, 1.22]),
        });
        o.sty = r.pick(Object.keys(STYLE));
        o.start = r.pick(['brinehook', 'thistledown', 'tombola']);
        this.form(1);
        break;
      }
      case 'start':
        begin(
          newG({
            name: o.name.trim() || 'Rowan Tide',
            crewName: o.crewName.trim() || 'Late Arrivals',
            look: Object.assign({}, L),
            sty: o.sty,
            start: o.start,
            origin: o.origin,
            flag: o.flag,
            flagC: o.flagC,
            sail: o.sail,
          }),
          true,
        );
        break;
    }
  },
};
if (matchMedia('(pointer:coarse)').matches) In.touch = true;
PAD.build();
UI.hudInit();
VIEW.fit();
Title.show();
addEventListener('pagehide', () => save());
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    save();
    In.clear();
  }
});
requestAnimationFrame(frame);
