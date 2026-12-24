'use strict';
/* Saltwake main: interactions, rendering, title and creator, saving, loop. */
R.cam = { x: 0, y: 0 };
const cv = $('c'),
  cx = cv.getContext('2d', { alpha: false }),
  ov = $('ov'),
  ox = ov.getContext('2d'),
  li = mkCanvas(1, 1),
  lx = li.getContext('2d');
let VW = 400,
  VH = 220,
  viewH = 212;
const lightSpr = (() => {
    const c = mkCanvas(128, 128),
      g = c.getContext('2d'),
      q = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    q.addColorStop(0, 'rgba(255,255,255,1)');
    q.addColorStop(0.4, 'rgba(255,255,255,.55)');
    q.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = q;
    g.fillRect(0, 0, 128, 128);
    return c;
  })(),
  warmSpr = (() => {
    const c = mkCanvas(128, 128),
      g = c.getContext('2d');
    g.drawImage(lightSpr, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = '#ffd08a';
    g.fillRect(0, 0, 128, 128);
    return c;
  })();
function resize(h) {
  viewH = h;
  const w = innerWidth,
    H = innerHeight,
    k = Math.min(w / (h * 1.02), H / h);
  VW = Math.min(720, Math.ceil(w / k));
  VH = Math.min(620, Math.ceil(H / k));
  cv.width = VW;
  cv.height = VH;
  const d = Math.min(2, devicePixelRatio || 1);
  ov.width = w * d;
  ov.height = H * d;
  li.width = VW >> 1;
  li.height = VH >> 1;
  cx.imageSmoothingEnabled = false;
}
addEventListener('resize', () => {
  resize(viewH);
  if (G) UI.touch();
});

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

/* ---------- rendering ---------- */
const NIGHT = [
  [0, 52, 60, 118],
  [5, 64, 66, 124],
  [6.5, 214, 160, 150],
  [8, 255, 248, 236],
  [16, 255, 250, 238],
  [18.5, 255, 184, 136],
  [20, 116, 92, 148],
  [21.5, 56, 62, 120],
  [24, 52, 60, 118],
];
function ambient() {
  const k = R.z.kind;
  if (k === 'cave') return [66, 62, 98];
  if (k === 'reef') return [96, 158, 188];
  let h = hourOf();
  if (
    (R.isl && ISLES[R.isl].dusk) ||
    (R.sail && nearestIsl(R.p.x, R.p.y).id === 'gloamharbour' && dist(R.p, WORLD.info.gloamharbour.spots.town) < 900)
  )
    h = 18.9 + Math.sin(R.t * 0.02) * 0.4;
  let i = 0;
  while (i < NIGHT.length - 2 && NIGHT[i + 1][0] < h) i++;
  const a = NIGHT[i],
    b = NIGHT[i + 1],
    t = (h - a[0]) / (b[0] - a[0]);
  let c = [1, 2, 3].map(q => lerp(a[q], b[q], t));
  const w = wxK(),
    f = { rain: 0.8, storm: 0.6, fog: 0.9, snow: 0.95, ash: 0.78 }[w];
  if (f) c = c.map((v, q) => v * lerp(1, f, R.wxAmt) * (q === 2 ? 1.04 : 1));
  if (R.set) {
    const m = { dark: [0.32, 0.3, 0.5], storm: [0.6, 0.6, 0.8], snow: [0.85, 0.92, 1.05], flood: [0.62, 0.88, 0.95] }[R.set.k];
    if (m) c = c.map((v, q) => v * m[q]);
  }
  if (R.still > 0) c = [c[0] * 0.72, c[1] * 0.86, c[2] * 1.05];
  return c;
}
const wxK = () => R.wxForce || R.wx.k;
/** Which animation a body is playing right now. */
function animOf(e) {
  if (e.pose) return [e.pose, e.at];
  const d = n => ANIM[n].d,
    mv = R.t - (e.mvA || -9) < 0.06;
  if (e.dead) return ['dead', e.t];
  switch (e.st) {
    case 'atk': {
      const m = e.mv,
        n = m.an,
        imp = impactAt[n] || 0.48,
        u = e.fired ? imp + Math.min(1, (e.t - e.wd) / (e.rc + (e.hold ? 0 : 0) || 0.1)) * (1 - imp) : Math.min(1, e.t / e.wd) * imp;
      return [n, (e.hold && e.t < e.wd + e.hold ? 0.62 : u) * d(n)];
    }
    case 'leaping':
      return ['leap', (0.3 + clamp(e.t / e.lp.d, 0, 1) * 0.6) * d('leap')];
    case 'charging':
      return [e.mv.an === 'swim' ? 'swim' : 'charge', e.t];
    case 'plunge':
      return ['slam', d('slam') * 0.4];
    case 'dodge':
      return ['dodge', e.t];
    case 'guard':
      return ['guard', e.t];
    case 'hurt':
      return ['hurt', e.t];
    case 'stagger':
      return ['stagger', e.t];
    case 'broken':
    case 'down':
      return ['kneel', e.t];
    case 'knock':
    case 'air':
      return ['knock', e.t];
    case 'getup':
      return ['land', e.t * 0.4];
    case 'land':
      return ['land', e.t];
  }
  if (R.z.kind === 'reef' && e.look) return ['swim', mv ? e.at : e.at * 0.5];
  if (e.kind === 'player' && e.z <= 0 && typeAt(R.z, e.x, e.y) === T.DEEP) return ['swim', e.at];
  if (e.z > 1) return e.vz > 0 ? ['jump', clamp(1 - e.vz / 205, 0, 1) * 0.3] : ['fall', e.t];
  if (mv) return [e.mvS > 105 ? 'sprint' : e.mvS > 74 ? 'run' : 'walk', e.at];
  if (e.act && ANIM[e.act]) return [e.act, e.at];
  return [e.alert ? 'idle_low' : e.idle || 'idle', e.at];
}
function drawEnt(g, e, X, Y) {
  if (e.hidden || e.gone) return;
  const x = e.x - X,
    y = e.y - Y - e.z,
    sc = e.look ? e.look.scale || 1 : 1;
  if (x < -90 || y < -40 || x > VW + 90 || y > VH + 130) return;
  if (e.inv > 0 && e.kind === 'player' && e.st !== 'dodge' && !(R.boss && R.boss.st === 'broken') && ((R.t * 18) | 0) % 2) return;
  const fl = e.flash > 0 ? 1 : e.st === 'stagger' && ((R.t * 8) | 0) % 2 ? 0xffe08a : 0;
  let s;
  if (e.cre) {
    s = creatureFrame(e.cre, e.at, e.st === 'atk' && !e.fired ? (e.t / e.wd) * 0.6 : e.st === 'atk' || e.st === 'charging' ? 1 : 0, fl);
  } else {
    const [n, t] = animOf(e);
    s = charFrame(e.look, n, t, fl);
  }
  if (e.st === 'dodge' || e.st === 'charging' || e.st === 'leaping' || (e.kind === 'player' && e.mvS > 200)) {
    e.gh = e.gh || [];
    e.gh.push([e.x, e.y - e.z, s, e.f]);
    if (e.gh.length > 5) e.gh.shift();
  } else if (e.gh && e.gh.length) e.gh.shift();
  if (e.gh)
    e.gh.forEach((q, i) => {
      g.globalAlpha = 0.1 + i * 0.07;
      drawSprite(g, q[2], q[0] - X, q[1] - Y, q[3] < 0);
    });
  g.globalAlpha = e.dead ? clamp(2.4 - e.t, 0, 1) : R.z.kind === 'world' && e.kind !== 'npc' && 0 ? 1 : 1;
  if (e.aura && !e.dead) {
    const E = EL[e.el];
    for (let i = 0; i < e.aura; i++)
      if (rnd() < 0.5) part(e.x + rnd.r(-14, 14) * sc, e.y + 1, rnd.r(0, 30), { vz: rnd.r(40, 90), c: rnd() < 0.5 ? E.c : E.c2, l: 0.5, s: 2 });
  }
  if (e.buff && e.buff.iron) {
    g.globalAlpha = 0.9;
  }
  if (R.z.kind === 'world' && e.look && e.z <= 0 && typeAt(R.z, e.x, e.y) <= 1 && !e.dead) {
    const h = typeAt(R.z, e.x, e.y) === 1 ? 5 : 9;
    g.save();
    g.beginPath();
    g.rect(x - 70, y - 120, 140, 120 - h + 4);
    g.clip();
    drawSprite(g, s, x, y + 4, e.f < 0);
    g.restore();
    g.fillStyle = '#d8f6f2';
    g.fillRect(Math.round(x - 7), Math.round(y - h + 8), 15, 1);
  } else drawSprite(g, s, x, y, e.f < 0);
  g.globalAlpha = 1;
  if (e.kind === 'foe' && e.hp < e.max && !e.dead && e.max < 1e5) {
    const w = e.poMax > 40 ? 34 : 22;
    g.fillStyle = '#0a1822';
    g.fillRect((x - w / 2 - 1) | 0, (y - 40 * sc - 3) | 0, w + 2, 5);
    g.fillStyle = '#ee6a4c';
    g.fillRect((x - w / 2) | 0, (y - 40 * sc - 2) | 0, w * clamp(e.hp / e.max, 0, 1), 3);
  }
  if (e.fx.stun > 0)
    for (let i = 0; i < 3; i++) {
      g.fillStyle = '#ffe08a';
      g.fillRect((x + Math.cos(R.t * 6 + i * 2.1) * 9) | 0, (y - 38 * sc + Math.sin(R.t * 6 + i * 2.1) * 3) | 0, 2, 2);
    }
}
/** Ground warnings: every dangerous move shows where and when. */
function drawTele(g, X, Y) {
  for (const e of R.ents) {
    if (e.dead || e.gone || e.st !== 'atk' || !e.mv || !e.mv.tele || e.fired) continue;
    const m = e.mv,
      u = clamp(e.t / e.wd, 0, 1),
      fr = e.team === 'player';
    if (fr) continue;
    const x = e.x - X,
      y = e.y - Y,
      a = e.aim;
    g.save();
    g.translate(x, y);
    g.scale(1, 0.82);
    const red = 'rgba(255,72,52,',
      shape = f => {
        g.beginPath();
        if (m.k === 'arc') {
          g.moveTo(0, 0);
          g.arc(0, 0, m.rg * f, a - rad2(m.a) / 2, a + rad2(m.a) / 2);
          g.closePath();
        } else if (m.k === 'line' || m.k === 'beam' || m.k === 'charge' || (m.k === 'proj' && (m.n || 1) < 4) || m.k === 'wave') {
          const L = m.k === 'charge' ? m.sp * m.dur : m.rg || 120,
            w = (m.wd || (m.rad || 8) * 2) / 2;
          g.rotate(a);
          g.rect(0, -w, L * f, w * 2);
          g.rotate(-a);
        } else if (m.k === 'leap') {
          const tx = (e.mTgt ? e.mTgt.x : e.tx) - e.x,
            ty = ((e.mTgt ? e.mTgt.y : e.ty) - e.y) / 0.82;
          g.arc(tx, ty, (m.rad || 50) * f, 0, TAU);
        } else if (m.k === 'pull') {
          g.moveTo(0, 0);
          g.arc(0, 0, m.rg * f, a - 0.5, a + 0.5);
          g.closePath();
        } else if (m.k === 'circle' || m.k === 'ring')
          g.arc(m.off ? Math.cos(a) * m.off : 0, m.off ? Math.sin(a) * m.off : 0, (m.k === 'ring' ? 22 : m.rg) * f, 0, TAU);
        else return;
      };
    shape(1);
    g.fillStyle = red + '.17)';
    g.fill();
    g.lineWidth = 1;
    g.strokeStyle = red + '.75)';
    g.stroke();
    shape(u);
    g.fillStyle = red + '.3)';
    g.fill();
    g.restore();
    if (u > 0.72) {
      g.fillStyle = '#fff';
      const q = (1 - u) * 26;
      g.fillRect((x - q) | 0, (y - 34 * (e.look ? e.look.scale || 1 : 1)) | 0, (q * 2) | 0, 1);
      g.fillRect(x | 0, (y - 34 * (e.look ? e.look.scale || 1 : 1) - q) | 0, 1, (q * 2) | 0);
    }
  }
  for (const h of R.haz) {
    if (h.t < 0) continue;
    const x = h.x - X,
      y = h.y - Y,
      fr = h.own && h.own.team === 'player',
      col = fr ? '143,230,255,' : '255,72,52,';
    if (h.k === 'blast' && h.t < h.delay) {
      const u = h.t / h.delay;
      g.save();
      g.translate(x, y);
      g.scale(1, 0.82);
      g.beginPath();
      g.arc(0, 0, h.rad, 0, TAU);
      g.fillStyle = `rgba(${col}.15)`;
      g.fill();
      g.strokeStyle = `rgba(${col}.7)`;
      g.stroke();
      g.beginPath();
      g.arc(0, 0, h.rad * u, 0, TAU);
      g.fillStyle = `rgba(${col}.28)`;
      g.fill();
      g.restore();
      if (h.m.shp) {
        const z = (1 - u) * 170;
        const p = h.m.shp === 'crate' ? prop('crate|0|0', PROP.crate) : null;
        if (p) g.drawImage(p.c, (x + p.ox) | 0, (y + p.oy - z) | 0);
        else {
          g.fillStyle = h.el.c2;
          g.fillRect((x - 4) | 0, (y - z - 8) | 0, 9, 9);
          g.fillStyle = h.el.c;
          g.fillRect((x - 3) | 0, (y - z - 7) | 0, 5, 5);
        }
      }
    }
    if (h.k === 'zone') {
      const a = h.t < (h.arm || 0) ? 0.3 : 0.55;
      g.globalAlpha = a * clamp((h.dur - h.t) * 2, 0, 1);
      g.save();
      g.translate(x, y);
      g.scale(1, 0.82);
      g.beginPath();
      g.arc(0, 0, h.rad, 0, TAU);
      g.fillStyle = h.el.c2;
      g.fill();
      g.strokeStyle = fr ? h.el.c : '#ff4834';
      g.lineWidth = 2;
      g.stroke();
      g.lineWidth = 1;
      g.strokeStyle = h.el.c;
      for (let i = 0; i < 3; i++) {
        g.beginPath();
        g.arc(0, 0, h.rad * (h.m.suck ? 1 - ((h.t * 0.7 + i / 3) % 1) : (h.t * 0.5 + i / 3) % 1), h.t * 3 + i, h.t * 3 + i + 4);
        g.stroke();
      }
      g.restore();
      g.globalAlpha = 1;
    }
    if (h.k === 'ring' || h.k === 'fxring') {
      const r = h.k === 'ring' ? h.r : h.r * (1 - Math.pow(1 - h.t / h.dur, 3));
      g.save();
      g.translate(x, y);
      g.scale(1, 0.8);
      g.globalAlpha = h.k === 'ring' ? 0.95 : 1 - h.t / h.dur;
      g.strokeStyle = h.k === 'ring' ? (fr ? h.el.c : '#ff5a3c') : h.c;
      g.lineWidth = h.k === 'ring' ? 6 : 3;
      g.beginPath();
      g.arc(0, 0, Math.max(1, r), 0, TAU);
      g.stroke();
      if (h.k === 'ring') {
        g.strokeStyle = h.el.c;
        g.lineWidth = 2;
        g.beginPath();
        g.arc(0, -4, Math.max(1, r), 0, TAU);
        g.stroke();
      }
      g.restore();
      g.globalAlpha = 1;
    }
    if (h.k === 'bar') {
      const u = clamp(h.t / h.delay, 0, 1),
        on = h.done;
      g.fillStyle = on ? h.el.c : `rgba(${col}${0.14 + u * 0.2})`;
      g.globalAlpha = on ? clamp((h.dur - h.t) * 4, 0, 1) : 1;
      if (h.v) g.fillRect((x - h.wd / 2) | 0, 0, h.wd, VH);
      else g.fillRect(0, (y - h.wd / 2) | 0, VW, h.wd);
      if (!on) {
        g.fillStyle = `rgba(${col}.45)`;
        if (h.v) g.fillRect((x - (h.wd * u) / 2) | 0, 0, h.wd * u, VH);
        else g.fillRect(0, (y - (h.wd * u) / 2) | 0, VW, h.wd * u);
      }
      g.globalAlpha = 1;
    }
    if (h.k === 'ball' && h.t < h.dur) {
      const u = h.t / h.dur;
      g.strokeStyle = h.my ? 'rgba(255,255,255,.5)' : 'rgba(255,72,52,.8)';
      g.beginPath();
      g.ellipse(h.x1 - X, h.y1 - Y, 15, 11, 0, 0, TAU);
      g.stroke();
      g.fillStyle = h.my ? 'rgba(255,255,255,.12)' : 'rgba(255,72,52,.25)';
      g.beginPath();
      g.ellipse(h.x1 - X, h.y1 - Y, 15 * u, 11 * u, 0, 0, TAU);
      g.fill();
    }
  }
}
function drawHaz(g, X, Y) {
  for (const h of R.haz) {
    if (h.t < 0) continue;
    const x = h.x - X,
      y = h.y - Y,
      u = h.t / h.dur;
    switch (h.k) {
      case 'slash': {
        const e = h.e,
          sc = e.look ? e.look.scale || 1 : 1,
          cx0 = e.x - X,
          cy0 = e.y - Y - e.z - 13 * sc,
          r = h.rg,
          w = h.a,
          a0 = h.dir - w / 2,
          dir = h.rev ? -1 : 1,
          st0 = h.rev ? h.dir + w / 2 : a0,
          k = clamp(u * 2.2, 0, 1),
          tail = clamp(u * 2.2 - 0.8, 0, 1);
        for (let L = 0; L < 3; L++) {
          g.strokeStyle = [h.el.c2, h.el.c, '#ffffff'][L];
          g.lineWidth = [9, 5, 2][L] * (1 - u) * (r / 40) + 1;
          g.globalAlpha = 1 - u * 0.7;
          g.beginPath();
          g.ellipse(cx0, cy0, r - L * 2, (r - L * 2) * 0.74, 0, st0 + dir * w * tail, st0 + dir * w * k, h.rev);
          g.stroke();
        }
        g.globalAlpha = 1;
        break;
      }
      case 'thrust': {
        const c = Math.cos(h.dir),
          s = Math.sin(h.dir),
          L = h.rg * clamp(u * 3, 0.3, 1);
        g.globalAlpha = 1 - u;
        for (let i = 0; i < 3; i++) {
          g.strokeStyle = [h.el.c2, h.el.c, '#fff'][i];
          g.lineWidth = (h.wd || 12) * [0.8, 0.45, 0.16][i] * (1 - u);
          g.beginPath();
          g.moveTo(x + c * 10, y - 14 - (h.z || 0) + s * 8);
          g.lineTo(x + c * L, y - 14 - (h.z || 0) + s * L * 0.85);
          g.stroke();
        }
        g.globalAlpha = 1;
        break;
      }
      case 'spark': {
        const n = h.big ? 8 : 5,
          r = (h.big ? 22 : 12) * (0.4 + u);
        g.strokeStyle = '#fff';
        g.lineWidth = h.big ? 3 : 2;
        for (let i = 0; i < n; i++) {
          const a = h.a + (i / n) * TAU,
            q = i % 2 ? 1 : 0.55;
          g.beginPath();
          g.moveTo(x + Math.cos(a) * r * 0.3, y - h.z + Math.sin(a) * r * 0.3);
          g.lineTo(x + Math.cos(a) * r * q, y - h.z + Math.sin(a) * r * q);
          g.stroke();
        }
        g.fillStyle = h.c;
        const q = (1 - u) * (h.big ? 9 : 5);
        g.fillRect(x - q / 2, y - h.z - q / 2, q, q);
        break;
      }
      case 'shot': {
        const yy = y - h.z;
        if (h.shp === 'sheep') {
          const s = creatureFrame('sheep', h.t, 0, 0);
          drawSprite(g, s, x, y, h.vx < 0);
          break;
        }
        if (h.wave || h.shp === 'wave' || h.m.shp === 'wave') {
          const r = h.rad * 1.3;
          for (let i = 0; i < 3; i++) {
            g.strokeStyle = [h.el.c2, h.el.c, '#fff'][i];
            g.lineWidth = [6, 4, 1.5][i];
            g.beginPath();
            g.arc(x - Math.cos(h.dir) * r * 0.6, yy + 4 - Math.sin(h.dir) * r * 0.6, r - i, h.dir - 1, h.dir + 1);
            g.stroke();
          }
          break;
        }
        if (h.m.shp === 'spear') {
          const c = Math.cos(h.dir),
            s = Math.sin(h.dir);
          g.strokeStyle = '#5a3b28';
          g.lineWidth = 2;
          g.beginPath();
          g.moveTo(x - c * 16, yy - s * 16);
          g.lineTo(x + c * 10, yy + s * 10);
          g.stroke();
          g.strokeStyle = h.el.c;
          g.lineWidth = 4;
          g.beginPath();
          g.moveTo(x + c * 9, yy + s * 9);
          g.lineTo(x + c * 17, yy + s * 17);
          g.stroke();
          break;
        }
        g.fillStyle = h.el.c2;
        const r = h.rad;
        g.beginPath();
        g.arc(x, yy, r + 1, 0, TAU);
        g.fill();
        g.fillStyle = h.el.c;
        g.beginPath();
        g.arc(x, yy, r * 0.75, 0, TAU);
        g.fill();
        g.fillStyle = '#fff';
        g.fillRect((x - r * 0.3) | 0, (yy - r * 0.4) | 0, Math.max(1, r * 0.5), Math.max(1, r * 0.5));
        break;
      }
      case 'blast':
        if (h.done) {
          const q = (h.t - h.delay) / 0.3;
          g.globalAlpha = 1 - q;
          g.fillStyle = h.el.c;
          g.beginPath();
          g.ellipse(x, y - 4, h.rad * (0.5 + q * 0.6), h.rad * (0.4 + q * 0.45), 0, 0, TAU);
          g.fill();
          g.fillStyle = '#fff';
          g.beginPath();
          g.ellipse(x, y - 6, h.rad * 0.6 * (1 - q), h.rad * 0.5 * (1 - q), 0, 0, TAU);
          g.fill();
          if (h.m.el === 'storm') {
            bolt(g, x + 20, y - 190, x, y, h.el);
          }
          g.globalAlpha = 1;
        }
        break;
      case 'bolt':
        bolt(g, x, y, h.x1 - X, h.y1 - Y, h.el);
        break;
      case 'beam': {
        const o = h.own,
          bx = o.x - X,
          by = o.y - Y - 16,
          L = h.m.rg,
          c = Math.cos(h.dir),
          s = Math.sin(h.dir);
        for (let i = 0; i < 3; i++) {
          g.strokeStyle = [h.el.c2, h.el.c, '#fff'][i];
          g.lineWidth = h.m.wd * [1, 0.65, 0.28][i] * (0.85 + Math.sin(R.t * 40) * 0.15);
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(bx + c * 14, by + s * 12);
          g.lineTo(bx + c * L, by + s * L * 0.85);
          g.stroke();
        }
        g.lineCap = 'butt';
        break;
      }
      case 'orbit': {
        const a = h.a * 3;
        g.strokeStyle = h.el.c2;
        g.lineWidth = 4;
        g.beginPath();
        g.moveTo(x - Math.cos(a) * 7, y - 14 - Math.sin(a) * 7);
        g.lineTo(x + Math.cos(a) * 7, y - 14 + Math.sin(a) * 7);
        g.stroke();
        g.strokeStyle = h.el.c;
        g.lineWidth = 2;
        g.stroke();
        break;
      }
      case 'pull':
      case 'rope': {
        const e = h.own,
          tx = h.k === 'rope' ? h.x1 - X : x + Math.cos(e.aim) * h.m.rg * u,
          ty = h.k === 'rope' ? h.y1 - Y : y + Math.sin(e.aim) * h.m.rg * 0.85 * u,
          k = h.k === 'rope' ? clamp(u * 4, 0, 1) : 1;
        g.strokeStyle = '#d9c49a';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(x, y - 16);
        g.lineTo(lerp(x, tx, k), lerp(y - 16, ty - 10, k));
        g.stroke();
        break;
      }
      case 'coin':
        g.fillStyle = '#7a5a12';
        g.fillRect((x - 2) | 0, (y - h.z - 4) | 0, 5, 5);
        g.fillStyle = ((R.t * 6 + h.x) | 0) % 4 ? '#f2c14e' : '#fff3c0';
        g.fillRect((x - 1) | 0, (y - h.z - 3) | 0, 3, 3);
        break;
      case 'ball':
        g.fillStyle = '#17121f';
        g.beginPath();
        g.arc(x, y - h.z, 3, 0, TAU);
        g.fill();
        g.fillStyle = '#8a8a9a';
        g.fillRect((x - 1) | 0, (y - h.z - 2) | 0, 1, 1);
        break;
      case 'starfall':
        bolt(g, x + 120 * (1 - u), y - 220 * (1 - u), x + 150 * (1 - u), y - 300 * (1 - u), EL.light);
        break;
    }
  }
}
function bolt(g, x0, y0, x1, y1, E) {
  for (let L = 0; L < 2; L++) {
    g.strokeStyle = L ? '#fff' : E.c2;
    g.lineWidth = L ? 1.5 : 4;
    g.beginPath();
    g.moveTo(x0, y0);
    const n = 7;
    for (let i = 1; i < n; i++) {
      const t = i / n,
        j = (hash2(i, (R.t * 30) | 0) - 0.5) * 18;
      g.lineTo(lerp(x0, x1, t) + j, lerp(y0, y1, t) + j * 0.3);
    }
    g.lineTo(x1, y1);
    g.stroke();
  }
}
function drawShip(g, look, dir, x, y, o = {}) {
  const S = SHIPS[look.cls],
    s = shipSprite(look, dir, o.full, o.dmg | 0),
    bob = Math.sin(R.t * 1.7 + x * 0.01) * (1 + seaWx() * 3);
  g.globalAlpha = 0.28;
  g.fillStyle = '#0a2438';
  g.beginPath();
  g.ellipse(x, y + 5, S.len * (0.6 + 0.4 * Math.abs(Math.cos(dir))), S.len * (0.32 + 0.3 * Math.abs(Math.sin(dir))), 0, 0, TAU);
  g.fill();
  g.globalAlpha = 1;
  if (o.sink) {
    g.save();
    g.beginPath();
    g.rect(x - 90, y - 150, 180, 156);
    g.clip();
    g.translate(x, y + o.sink * 76);
    g.rotate(o.sink * 0.5);
    g.drawImage(s.c, s.ox | 0, s.oy | 0);
    g.restore();
  } else {
    g.save();
    g.translate(Math.round(x), Math.round(y + bob));
    g.rotate(Math.sin(R.t * 1.3 + x * 0.02) * 0.02 * (1 + seaWx() * 3));
    g.drawImage(s.c, s.ox | 0, s.oy | 0);
    g.restore();
  }
  return bob;
}
/** Crew visibly doing their jobs on your deck. */
function drawDeckCrew(g, X, Y, bob) {
  const s = G.ship,
    S = SHIPS[s.cls],
    c = [{ look: G.look, u: -0.62, a: 'idle' }].concat(
      G.crew
        .filter(q => !q.away)
        .slice(0, S.len > 34 ? 5 : 2)
        .map((q, i) => ({
          look: crewDef(q).look,
          u: [0.35, -0.1, 0.6, 0.12, -0.36][i],
          a: ['work', 'idle_low', 'work', 'talk', 'work'][i],
          v: i % 2 ? 0.4 : -0.4,
        })),
    );
  c.map(q => ({
    q,
    x: s.x - X + Math.cos(s.dir) * q.u * S.len - Math.sin(s.dir) * (q.v || 0) * S.wid,
    y: s.y - Y + bob - S.hgt + (Math.sin(s.dir) * q.u * S.len + Math.cos(s.dir) * (q.v || 0) * S.wid) / 1.45,
  }))
    .sort((a, b) => a.y - b.y)
    .forEach(({ q, x, y }) => drawSprite(g, charFrame(q.look, q.a, R.t + q.u), x, y, Math.cos(s.dir) < 0, 0.5));
}

const ZOOMC = 'transform';
function render(dt) {
  const g = cx,
    z = R.z,
    p = R.p,
    foc = R.focus && R.cine ? R.focus : null,
    want = R.sail ? (innerWidth < innerHeight ? 300 : 316) : z.kind === 'reef' ? 226 : 212;
  if (Math.abs(viewH - want) > 1) resize(Math.abs(viewH - want) < 4 ? want : Math.round(lerp(viewH, want, 0.2)));
  R.zoom = lerp(R.zoom, R.zoomT, 1 - Math.exp(-7 * dt));
  const lead = R.sail ? { x: Math.cos(G.ship.dir) * G.ship.v * 0.5, y: Math.sin(G.ship.dir) * G.ship.v * 0.4 } : { x: p.f * 14, y: 0 };
  let tx = foc ? foc.x : p.x + lead.x,
    ty = (foc ? foc.y : p.y + lead.y) - (R.sail ? 10 : 16);
  if (!foc && R.boss && !R.boss.dead && dist(R.boss, p) < 260) {
    tx = lerp(tx, R.boss.x, 0.3);
    ty = lerp(ty, R.boss.y - 16, 0.3);
  }
  const k = 1 - Math.exp(-(foc ? 9 : 6) * dt);
  R.cam.x = lerp(R.cam.x, tx, k);
  R.cam.y = lerp(R.cam.y, ty, k);
  if (z.kind !== 'world') {
    const mx = z.w * 16 - VW / 2,
      my = z.h * 16 - VH / 2;
    R.cam.x = VW > z.w * 16 ? z.w * 8 : clamp(R.cam.x, VW / 2, mx);
    R.cam.y = VH > z.h * 16 ? z.h * 8 : clamp(R.cam.y, VH / 2, my);
  }
  const sh = R.shake;
  R.shake = Math.max(0, R.shake - dt * (14 + R.shake * 5));
  const X = Math.round(R.cam.x - VW / 2 + rnd.r(-sh, sh)),
    Y = Math.round(R.cam.y - VH / 2 + rnd.r(-sh, sh));
  R.vx = X;
  R.vy = Y;
  drawGround(g, z, X, Y, VW, VH);
  if (z.kind === 'world' || z.kind === 'deck') drawWaterFx(g, z, X, Y, VW, VH, R.t, seaWx() * R.wxAmt);
  if (R.set && R.set.k === 'flood') {
    R.set.t += dt;
    g.fillStyle = '#2f86a3';
    g.globalAlpha = 0.4 * clamp(R.set.t, 0, 1);
    g.fillRect(0, 0, VW, VH);
    g.globalAlpha = 0.6;
    g.fillStyle = '#d8f6f2';
    for (let i = 0; i < 40; i++) {
      const h = hash2(i, 5),
        x = (((h * 9000 + R.t * 26 - X) % VW) + VW) % VW,
        y = (((hash2(i, 9) * 7000 - Y) % VH) + VH) % VH;
      g.fillRect(x | 0, y | 0, 6 + h * 9, 1);
    }
    g.globalAlpha = 1;
  }
  if (z.kind === 'reef') {
    g.globalAlpha = 0.1;
    g.fillStyle = '#d8f6ff';
    for (let i = 0; i < 6; i++) {
      const x = ((((i * 97 + R.t * 9 - X * 0.4) % (VW + 140)) + VW + 140) % (VW + 140)) - 70;
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + 26, 0);
      g.lineTo(x - 50, VH);
      g.lineTo(x - 96, VH);
      g.fill();
    }
    g.globalAlpha = 1;
  }
  // shadows
  g.fillStyle = 'rgba(16,12,34,.32)';
  if (!R.sail || z !== WORLD)
    for (const e of R.ents)
      if (!e.hidden && !e.gone && !(z.kind === 'world' && e.z <= 0 && typeAt(z, e.x, e.y) <= 1)) {
        const sc = e.look ? e.look.scale || 1 : 1,
          r = 9 * sc * (1 - Math.min(0.5, e.z / 240));
        g.beginPath();
        g.ellipse(e.x - X, e.y - Y, r, r * 0.4, 0, 0, TAU);
        g.fill();
      }
  drawTele(g, X, Y);
  const L = [];
  propsIn(z, X - 60, Y - 10, X + VW + 60, Y + VH + 90, q => {
    if (q.gone || (q.hidden && !(hasRole('Lookout') && dist(q, p) < 170)) || (q.act === 'dig' && G.done[q.id])) return;
    L.push({ y: q.y, q });
  });
  if (!R.sail || z !== WORLD) for (const e of R.ents) L.push({ y: e.y + (e.dead ? -6 : 0), e });
  if (z === WORLD) {
    L.push({ y: G.ship.y, me: 1 });
    for (const v of G.fleet) if (!v.gone && Math.abs(v.x - R.cam.x) < VW && Math.abs(v.y - R.cam.y) < VH) L.push({ y: v.y, v });
    if (R.eel) R.eel.seg.forEach((s, i) => L.push({ y: s.y, eel: s, i }));
  }
  L.sort((a, b) => a.y - b.y);
  for (const o of L) {
    if (o.q) {
      const s = propSprite(o.q),
        x = o.q.x - X,
        y = o.q.y - Y;
      if (o.q.k !== 'dig') {
        g.fillStyle = 'rgba(16,12,34,.26)';
        g.beginPath();
        g.ellipse(x + 2, y, o.q.hw || (o.q.r || 6) * 1.5, o.q.hw ? 6 : 4, 0, 0, TAU);
        g.fill();
      }
      const big =
        (o.q.k === 'house' || o.q.k === 'tree') && p.y < o.q.y && p.y > o.q.y - s.c.height && Math.abs(p.x - o.q.x) < s.c.width / 2 && !R.sail;
      if (big) g.globalAlpha = 0.5;
      if (o.q.k === 'tree' && o.q.tt !== 'crystal' && o.q.tt !== 'coral') {
        const w =
          Math.sin(R.t * (wxK() === 'storm' || wxK() === 'wind' ? 4 : 1.4) + o.q.x * 0.03) * (wxK() === 'storm' || wxK() === 'wind' ? 0.07 : 0.02);
        g.save();
        g.translate(Math.round(x), Math.round(y));
        g.transform(1, 0, w, 1, 0, 0);
        g.drawImage(s.c, s.ox, s.oy);
        g.restore();
      } else g.drawImage(s.c, Math.round(x) + s.ox, Math.round(y) + s.oy);
      g.globalAlpha = 1;
      if (o.q.k === 'fire' && rnd() < 0.4) part(o.q.x + rnd.r(-4, 4), o.q.y, 6, { vz: 45, c: rnd.pick(['#ffb347', '#ff7b2e', '#8a8a9a']), l: 0.6 });
      if (o.q.k === 'house') {
        const d = G.isl[o.q.isl].dmg || 0;
        if (d > 0.3 && rnd() < d * 0.25)
          part(o.q.x + rnd.r(-16, 16), o.q.y, rnd.r(24, 44), {
            vz: 34,
            vx: 8,
            c: rnd.pick(['#6b6474', '#4a4458', d > 0.6 ? '#ff7b2e' : '#8a8494']),
            l: 1,
            s: 3,
          });
      }
      if (o.q.act === 'verse' && !G.verses.includes(o.q.v) && rnd() < 0.1) part(o.q.x + rnd.r(-9, 9), o.q.y, 6, { vz: 26, c: '#7df9e9', l: 1, s: 1 });
    } else if (o.e) drawEnt(g, o.e, X, Y);
    else if (o.me) {
      const s = G.ship,
        bob = drawShip(g, myLook(), s.dir, s.x - X, s.y - Y, {
          full: R.sail && s.v > 12,
          dmg: s.hp < myShipStat().hp * 0.35 ? 2 : s.hp < myShipStat().hp * 0.7 ? 1 : 0,
          sink: R.sinkMe,
        });
      if (R.sail && !R.sinkMe) drawDeckCrew(g, X, Y, bob);
    } else if (o.v) {
      const v = o.v;
      drawShip(g, vLook(v), v.dir, v.x - X, v.y - Y, {
        full: v.sail > 40,
        dmg: v.hp < v.max * 0.35 ? 2 : v.hp < v.max * 0.7 ? 1 : 0,
        sink: v.sinking,
      });
      if (v.combat && !v.sinking) {
        const x = v.x - X,
          y = v.y - Y - SHIPS[v.cls].mast - 18;
        g.fillStyle = '#0a1822';
        g.fillRect((x - 24) | 0, y | 0, 48, 10);
        [
          ['#ee6a4c', v.hp / v.max],
          ['#f3ead6', v.sail / 100],
          ['#2fc2b2', v.crew / 100],
        ].forEach((q, i) => {
          g.fillStyle = q[0];
          g.fillRect((x - 23) | 0, (y + 1 + i * 3) | 0, 46 * clamp(q[1], 0, 1), 2);
        });
      }
    } else {
      const E = R.eel,
        s = o.eel,
        i = o.i,
        r = i === 0 ? 17 : lerp(15, 4, i / 22),
        x = s.x - X,
        y = s.y - Y - (Math.sin(R.t * 3 - i * 0.5) * 5 + 4);
      g.fillStyle = '#1b1330';
      g.beginPath();
      g.arc(x, y, r + 1.5, 0, TAU);
      g.fill();
      g.fillStyle = E.fl > 0 ? '#fff' : i % 2 ? '#2f8f9a' : '#267a88';
      g.beginPath();
      g.arc(x, y, r, 0, TAU);
      g.fill();
      g.fillStyle = '#8fe6c9';
      g.fillRect((x - r * 0.4) | 0, (y - r * 0.7) | 0, r * 0.8, 3);
      if (i && i % 2 === 0) {
        g.fillStyle = '#e9785a';
        g.fillRect((x - 1) | 0, (y - r - 5) | 0, 3, 7);
      }
      if (i === 0) {
        const a = E.dir;
        for (const q of [-0.6, 0.6]) {
          g.fillStyle = '#ffe08a';
          g.fillRect((x + Math.cos(a + q) * 10 - 2) | 0, (y + Math.sin(a + q) * 9 - 2) | 0, 5, 5);
          g.fillStyle = '#1b1330';
          g.fillRect((x + Math.cos(a + q) * 11) | 0, (y + Math.sin(a + q) * 10) | 0, 2, 3);
        }
      }
    }
  }
  if (z === WORLD && R.sight) {
    const s = R.sight,
      x = s.x - X,
      y = s.y - Y + Math.sin(R.t * 2) * 2;
    if (s.k === 'reef') {
      g.strokeStyle = '#e4f6f2';
      for (let i = 0; i < 3; i++) {
        g.globalAlpha = 1 - ((R.t * 0.5 + i / 3) % 1);
        g.beginPath();
        g.ellipse(x, y, 34 * ((R.t * 0.5 + i / 3) % 1), 24 * ((R.t * 0.5 + i / 3) % 1), 0, 0, TAU);
        g.stroke();
      }
      g.globalAlpha = 1;
      if (rnd() < 0.3) part(s.x + rnd.r(-14, 14), s.y + rnd.r(-9, 9), 0, { vz: 20, c: '#e4f6f2', l: 0.5 });
    } else if (s.k === 'derelict')
      drawShip(g, { cls: 'brig', hullC: '#3a3444', sailC: '#6b6474', flagS: 1, flagC: '#1b1330' }, 0.8, x, y, { dmg: 2, full: 1 });
    else {
      const q = s.k === 'castaway' ? prop('crate|0|0', PROP.crate) : prop('barrel|0|0', PROP.barrel);
      g.drawImage(q.c, (x + q.ox) | 0, (y + q.oy) | 0);
      if (s.k === 'castaway') drawSprite(g, charFrame(CREW.maro.look, 'win', R.t), x + 2, y - 12, false, 0.6);
      g.fillStyle = '#d8f6f2';
      g.fillRect((x - 11) | 0, y | 0, 22, 1);
    }
  }
  if (R.whale) {
    const w = R.whale;
    w.t += dt;
    const u = w.t / 7,
      x = w.x - X,
      y = w.y - Y;
    if (u > 1) R.whale = null;
    else {
      const h = Math.sin(u * Math.PI) * 26;
      g.save();
      g.beginPath();
      g.rect(x - 110, y - 100, 220, 100);
      g.clip();
      g.fillStyle = '#1b1330';
      g.beginPath();
      g.ellipse(x, y + 30 - h, 82, 34, 0, 0, TAU);
      g.fill();
      g.fillStyle = '#eef2f0';
      g.beginPath();
      g.ellipse(x, y + 30 - h, 80, 32, 0, 0, TAU);
      g.fill();
      g.fillStyle = '#1b1330';
      g.fillRect((x + 50) | 0, (y + 22 - h) | 0, 3, 3);
      g.restore();
      if (u > 0.3 && u < 0.6) part(w.x + 10, w.y, h + 4, { vz: 170, vx: rnd.r(-26, 26), g: 280, c: '#e4f6f2', l: 0.9, s: 3 });
    }
  }
  if (R.star) {
    const s = R.star,
      x = s.x - X,
      y = s.y - Y;
    g.fillStyle = '#fffbd0';
    const q = 4 + Math.sin(R.t * 5);
    g.fillRect(x - q / 2, y - 6 - q / 2, q, q);
    g.fillRect(x - q, y - 6, q * 2, 1);
    g.fillRect(x, y - 6 - q, 1, q * 2);
    if (rnd() < 0.5) part(s.x + rnd.r(-6, 6), s.y, 4, { vz: 60, c: rnd.pick(['#fffbd0', '#8fe3c0', '#c9f3ff']), l: 0.9 });
  }
  drawHaz(g, X, Y);
  for (const q of R.parts) {
    g.globalAlpha = clamp(1.6 - (q.t / q.l) * 1.6, 0, 1);
    g.fillStyle = q.c;
    const s = q.s * (1 - (q.t / q.l) * 0.4);
    g.fillRect((q.x - X - s / 2) | 0, (q.y - Y - q.z - s / 2) | 0, Math.ceil(s), Math.ceil(s));
  }
  g.globalAlpha = 1;
  drawWeather(g, X, Y, dt);
  drawLight(g, X, Y, L);
  if (R.still > 0 || R.hush > 0) {
    g.strokeStyle = R.hush > 0 ? '#6d52b8' : '#c9f3ff';
    g.globalAlpha = 0.35;
    g.lineWidth = 10;
    g.strokeRect(0, 0, VW, VH);
    g.globalAlpha = 1;
  }
  if (p.hp < p.max * 0.28 && !R.sail) {
    g.globalAlpha = 0.2 + Math.sin(R.t * 5) * 0.1;
    g.strokeStyle = '#c9302c';
    g.lineWidth = 16;
    g.strokeRect(0, 0, VW, VH);
    g.globalAlpha = 1;
  }
  if (R.flash > 0) {
    g.globalAlpha = Math.min(0.85, R.flash);
    g.fillStyle = R.flashC;
    g.fillRect(0, 0, VW, VH);
    g.globalAlpha = 1;
    R.flash = Math.max(0, R.flash - dt * 3.4);
  }
  if (R.impact > 0) {
    R.impact -= dt;
    if (G.opt.flash) {
      g.globalCompositeOperation = 'saturation';
      g.fillStyle = '#808080';
      g.fillRect(0, 0, VW, VH);
      g.globalCompositeOperation = 'difference';
      g.fillStyle = '#fff';
      g.fillRect(0, 0, VW, VH);
      g.globalCompositeOperation = 'source-over';
      g.strokeStyle = '#fff';
      const f = foc || R.boss || p,
        fx0 = f.x - X,
        fy0 = f.y - Y - 16;
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * TAU + hash2(i, (R.t * 20) | 0) * 0.2,
          r0 = 46 + hash2(i, 3) * 40;
        g.lineWidth = 1 + hash2(i, 7) * 3;
        g.beginPath();
        g.moveTo(fx0 + Math.cos(a) * r0, fy0 + Math.sin(a) * r0);
        g.lineTo(fx0 + Math.cos(a) * 500, fy0 + Math.sin(a) * 500);
        g.stroke();
      }
    }
  }
  cv.style.transform = R.zoom > 1.004 ? `scale(${R.zoom.toFixed(3)})` : '';
  drawLabels(X, Y);
}
function drawWeather(g, X, Y, dt) {
  const w = R.z.kind === 'world' || R.wxForce ? wxK() : 'clear',
    on = w !== 'clear' && w !== 'wind';
  R.wxAmt = lerp(R.wxAmt, on ? 1 : 0, dt * 0.8);
  const a = R.wxAmt;
  if (w === 'wind' || w === 'storm') {
    g.fillStyle = '#ffffff';
    g.globalAlpha = 0.22;
    for (let i = 0; i < 12; i++) {
      const s = 170 + hash2(i, 2) * 130,
        d = Math.cos(G.wind) >= 0 ? 1 : -1,
        x = ((((hash2(i, 1) * 999 + d * R.t * s - X) % (VW + 60)) + VW + 60) % (VW + 60)) - 30,
        y = (((hash2(i, 4) * 999 - Y) % VH) + VH) % VH;
      g.fillRect(x | 0, y | 0, 22, 1);
    }
    g.globalAlpha = 1;
  }
  if (a < 0.02) return;
  const many = G.opt.fx ? 1 : 0.4;
  if (w === 'rain' || w === 'storm') {
    g.strokeStyle = '#bfe3f2';
    g.globalAlpha = 0.45 * a;
    g.lineWidth = 1;
    g.beginPath();
    const n = (w === 'storm' ? 130 : 70) * many,
      sl = w === 'storm' ? 5 : 2;
    for (let i = 0; i < n; i++) {
      const x = (((hash2(i, 1) * 2000 - R.t * sl * 46 - X) % VW) + VW) % VW,
        y = (((hash2(i, 2) * 2000 + R.t * 420 - Y) % VH) + VH) % VH;
      g.moveTo(x, y);
      g.lineTo(x - sl, y + 9);
    }
    g.stroke();
    g.fillStyle = '#d8f6f2';
    for (let i = 0; i < 16 * many; i++) {
      g.fillRect((rnd() * VW) | 0, (rnd() * VH) | 0, 2, 1);
    }
    if (w === 'storm' && rnd() < dt * 0.12) {
      flash(0.35, '#dff3ff');
      later(0.5, () => Snd.play('thunder'));
    }
  }
  if (w === 'snow' || w === 'ash') {
    g.fillStyle = w === 'snow' ? '#ffffff' : '#c9b8b0';
    g.globalAlpha = 0.85 * a;
    for (let i = 0; i < 80 * many; i++) {
      const s = 18 + hash2(i, 3) * 34,
        x = (((hash2(i, 1) * 2000 + Math.sin(R.t + i) * 12 - R.t * 12 - X) % VW) + VW) % VW,
        y = (((hash2(i, 2) * 2000 + R.t * s - Y) % VH) + VH) % VH,
        q = hash2(i, 5) > 0.7 ? 2 : 1;
      g.fillRect(x | 0, y | 0, q, q);
    }
  }
  if (w === 'fog') {
    for (let i = 0; i < 9; i++) {
      const x = ((((hash2(i, 1) * 1500 + R.t * (6 + i) - X * 0.8) % (VW + 300)) + VW + 300) % (VW + 300)) - 150,
        y = ((((hash2(i, 2) * 900 - Y * 0.8) % (VH + 120)) + VH + 120) % (VH + 120)) - 60;
      g.globalAlpha = 0.2 * a;
      g.drawImage(lightSpr, x - 150, y - 60, 300, 120);
    }
  }
  if (w === 'heat') {
    g.globalAlpha = 0.1 * a;
    g.fillStyle = '#ffb25e';
    g.fillRect(0, 0, VW, VH);
  }
  g.globalAlpha = 1;
}
function drawLight(g, X, Y, L) {
  const c = ambient(),
    dark = 1 - (c[0] + c[1] + c[2]) / 765;
  if (dark < 0.02) return;
  const w = li.width,
    h = li.height;
  lx.globalCompositeOperation = 'source-over';
  lx.fillStyle = `rgb(${c.map(v => Math.min(255, v) | 0)})`;
  lx.fillRect(0, 0, w, h);
  if (dark > 0.22) {
    lx.globalCompositeOperation = 'lighter';
    const lt = (x, y, r, a, s = warmSpr) => {
      lx.globalAlpha = clamp(a * dark * 1.5, 0, 1);
      lx.drawImage(s, (x - X - r) / 2, (y - Y - r) / 2, r, r);
    };
    for (const o of L) {
      if (o.q) {
        const q = o.q;
        if (q.light) lt(q.x, q.y - 18, q.light * (1 + Math.sin(R.t * 9 + q.x) * 0.03), 1);
        if (q.k === 'house' && !(G.isl[q.isl].dmg > 0.6)) lt(q.x, q.y - 12, 54, 0.8);
        if (q.tt === 'crystal' || q.tt === 'shroom') lt(q.x, q.y - 16, 40, 0.5, lightSpr);
      } else if (o.e) {
        const e = o.e;
        if (e.kind === 'player') lt(e.x, e.y - 14, G.shard === 'lantern' ? 130 : 84, 0.85);
        else if (e.kind === 'boss') lt(e.x, e.y - 18, 110, 0.8, lightSpr);
        else if (e.cre === 'wisp' || e.cre === 'jelly' || e.type === 'puppet') lt(e.x, e.y - 12, 44, 0.9, lightSpr);
      } else if (o.me) lt(G.ship.x, G.ship.y - 14, 130, 0.9);
      else if (o.v) lt(o.v.x, o.v.y - 14, 100, 0.7);
    }
    for (const q of R.haz) if (q.el && q.t >= 0 && q.k !== 'slash') lt(q.x, q.y - 8, q.k === 'ring' ? q.r * 1.6 + 30 : 46, 0.7, lightSpr);
    if (R.star) lt(R.star.x, R.star.y, 90, 1, lightSpr);
    lx.globalAlpha = 1;
  }
  g.globalCompositeOperation = 'multiply';
  g.imageSmoothingEnabled = true;
  g.drawImage(li, 0, 0, VW, VH);
  g.imageSmoothingEnabled = false;
  g.globalCompositeOperation = 'source-over';
}
/** Crisp text layer: damage numbers, names, speech. */
function drawLabels(X, Y) {
  const d = ov.width / innerWidth,
    k = (innerWidth / VW) * R.zoom,
    sx = x => ((x - X - VW / 2) * k + innerWidth / 2) * d,
    sy = y => ((y - Y - VH / 2) * k + innerHeight / 2) * d,
    g = ox;
  g.clearRect(0, 0, ov.width, ov.height);
  g.textAlign = 'center';
  g.lineJoin = 'round';
  const tx = (s, x, y, z, c, f = '"Pixelify Sans"') => {
    g.font = `700 ${z * d}px ${f},monospace`;
    g.lineWidth = 4 * d;
    g.strokeStyle = '#0a1822';
    g.strokeText(s, x, y);
    g.fillStyle = c;
    g.fillText(s, x, y);
  };
  if (!R.cine)
    for (const e of R.ents) {
      if (e.hidden || e.dead || e.gone || R.sail) continue;
      const D = dist(e, R.p),
        sc = e.look ? e.look.scale || 1 : 1;
      if ((e.kind === 'npc' && D < 70) || (e.poMax > 40 && e.kind === 'foe' && D < 190))
        tx(e.n, sx(e.x), sy(e.y - 43 * sc), 14, e.kind === 'npc' ? '#f3e8cf' : '#ff9d86');
      if (e.kind === 'npc' && (e.rid || (e.d && e.d.job === 'elder' && QUESTS['i_' + e.isl] && !G.quests['i_' + e.isl])) && D < 260)
        tx('!', sx(e.x), sy(e.y - (D < 70 ? 54 : 43) * sc + Math.sin(R.t * 4) * 2), 24, '#ffe08a');
    }
  for (const n of R.nums) {
    const u = n.t;
    g.globalAlpha = clamp(2.4 - u * 3, 0, 1);
    tx(n.s, sx(n.x), sy(n.y - n.z - 26 * (1 - Math.pow(1 - Math.min(1, u * 1.6), 3))), (n.big ? 24 : 17) * (u < 0.08 ? 1.5 : 1), n.c);
    g.globalAlpha = 1;
  }
  if (!R.cine)
    for (const s of R.says) {
      const e = s.e;
      if (e.gone || e.hidden || R.sail || dist(e, R.p) > 260) continue;
      g.font = `700 ${14 * d}px "Atkinson Hyperlegible",sans-serif`;
      const words = s.s.split(' '),
        ln = [''];
      for (const w of words) {
        const t = ln[ln.length - 1] + ' ' + w;
        if (g.measureText(t).width > 200 * d && ln[ln.length - 1]) ln.push(w);
        else ln[ln.length - 1] = t.trim();
      }
      const w = Math.max(...ln.map(q => g.measureText(q).width)) + 16 * d,
        h = ln.length * 18 * d + 10 * d,
        x = clamp(sx(e.x), w / 2 + 6, ov.width - w / 2 - 6),
        y = sy(e.y - 46 * (e.look ? e.look.scale || 1 : 1)) - h;
      g.fillStyle = '#f3e8cf';
      g.fillRect(x - w / 2, y, w, h);
      g.fillRect(x - 4 * d, y + h, 8 * d, 5 * d);
      g.fillStyle = '#2a1d14';
      ln.forEach((q, i) => g.fillText(q, x, y + (19 + i * 18) * d));
    }
  if (R.moveNote && R.moveNote.t > 0) tx(R.moveNote.s, sx(R.p.x), sy(R.p.y - R.p.z - 50), 18, R.moveNote.c);
  if (R.sail && !R.cine) {
    const nr = innerWidth < 720,
      x = (nr ? 40 : innerWidth / 2 - 280) * d,
      y = (nr ? 122 : 34) * d + 8;
    g.save();
    g.translate(x, y);
    g.rotate(G.wind);
    g.fillStyle = R.windF > 1.05 ? '#8fe3c0' : R.windF < 0.85 ? '#ff9d86' : '#f3e8cf';
    g.strokeStyle = '#0a1822';
    g.beginPath();
    g.moveTo(20 * d, 0);
    g.lineTo(-10 * d, 9 * d);
    g.lineTo(-4 * d, 0);
    g.lineTo(-10 * d, -9 * d);
    g.closePath();
    g.lineWidth = 4 * d;
    g.stroke();
    g.fill();
    g.restore();
    tx('Wind', x, y + 28 * d, 14, '#f3e8cf');
  }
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
  for (const q of R.parts) {
    q.t += sd;
    q.x += q.vx * sd;
    q.y += q.vy * sd;
    q.vz -= q.g * sd;
    q.z = Math.max(0, q.z + q.vz * sd);
  }
  R.parts = R.parts.filter(q => q.t < q.l);
  for (const q of R.nums) q.t += dt;
  R.nums = R.nums.filter(q => q.t < 0.8);
  for (const q of R.says) q.t += dt;
  R.says = R.says.filter(q => q.t < q.l);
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
      if (cine || q === 0) continue;
      if (e.kind === 'foe' && !e.dead) {
        if (e.st !== 'down') aiFoe(e, q);
      } else if (e.kind === 'ally' && !e.dead) aiFoe(e, q);
      else if (e.kind === 'boss' && !e.dead) {
        if (e.st !== 'broken') {
          bossPhase(e);
          aiBoss(e, q);
        } else {
          R.p.inv = Math.max(R.p.inv || 0, 0.3);
          if (e.t > 12) finishBoss(e);
        }
      } else if (e.kind === 'crew') aiCrew(e, q);
      else if (e.kind === 'npc') aiNpc(e, q);
    }
    if (!cine && sd > 0) separate(sd);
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
    render(dt);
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
  cx.setTransform(1, 0, 0, 1, 0, 0);
  cx.globalAlpha = 1;
  R.cine = null;
  R.focus = null;
  R.haz = [];
  R.parts = [];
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
  Snd.set(G.opt.snd, G.opt.mus, G.opt.loud);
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
  UI.mode();
  UI.touch();
  derive();
  resize(viewH);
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
      toast(In.touch ? 'Left thumb moves. Hit, Dodge and Guard on the right.' : 'WASD moves. J hits, L dodges, I guards, E talks.');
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
    for (let i = 0; i < 4; i++) {
      const q = creatureFrame('gull', t + i * 0.37, 0, 0),
        x = ((t * (9 + i * 3) + i * 140) % (W + 60)) - 30;
      g.drawImage(q.c, x | 0, (hz * (0.3 + i * 0.12) + Math.sin(t + i) * 5) | 0);
    }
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
    const L =
      this.big && this.bigK === JSON.stringify(o.look)
        ? this.big
        : ((this.bigK = JSON.stringify(o.look)), (this.big = Object.assign({}, o.look, { scale: 1.7 })));
    drawSprite(g, charFrame(L, a, t % 1.8), 38, 84);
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
UI.bindTouch();
resize(212);
Title.show();
addEventListener('pagehide', () => save());
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    save();
    In.clear();
  }
});
requestAnimationFrame(frame);
