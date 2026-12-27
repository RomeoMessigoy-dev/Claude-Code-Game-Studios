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
    // whatever the button says is what it does: each offer carries its own deed
    const L = [],
      v = nearVessel(0, x => (x.hp < x.max * 0.4 || x.crew < 40 || x.sail < 30) && (x.combat || vHostile(x)), kn(R.p, 'sea.c2') ? 1.5 : 1),
      s = R.sight && dist(R.sight, p) < 70 && R.sight,
      f = nearVessel(0, x => !vHostile(x) && !x.met),
      land = () => {
        for (let a = 0; a < 12; a++)
          for (const r of [40, 70]) {
            const t = typeAt(WORLD, p.x + Math.cos((a / 12) * TAU) * r, p.y + Math.sin((a / 12) * TAU) * r);
            if (t > 1 && !BLOCK[t]) return true;
          }
      };
    if (v) L.push({ label: `Board the ${v.n}`, f: () => boardVessel(v) });
    if (s) L.push({ label: 'Investigate', f: () => sightUse(s) });
    if (f) L.push({ label: `Hail the ${f.n}`, f: () => hail(f) });
    if (land()) {
      // by a pier you mean to land; anywhere else whoever is alongside comes first
      const D = WORLD.info[nearestIsl(p.x, p.y).id].spots.dock,
        o = { label: 'Go ashore', f: tryLand };
      if (D && dist(D, p) < 130 && !v) L.unshift(o);
      else L.splice(1, 0, o);
    }
    return L.slice(0, 2);
  }
  if (p.cl) return p.st === 'perch' ? [{ down: 1, label: 'Climb down' }] : [];
  if (R.feat) return FEAT.near();
  // the nearest person and the nearest thing are both offered, closest first
  const W = questWho(),
    known = [];
  let who = null,
    wd = 34,
    q0 = null,
    qd = 25;
  for (const e of R.ents)
    if (e.kind === 'npc' && !e.hidden && !e.dead && !e.gone && !e.leaving && !(e.scare > 0) && !(e.petT > R.t)) {
      // in a crowd, whoever your business is with
      const mine = e.school && e.main,
        d = dist(e, p) - (e === W ? 14 : mine ? 9 : 0);
      if (mine && d < 25) known.push({ e, d });
      if (d < wd) {
        wd = d;
        who = e;
      }
    }
  propsIn(R.z, p.x - 64, p.y - 40, p.x + 64, p.y + 64, q => {
    if (!q.act || q.gone || (q.hidden && !(hasRole('Lookout') || G.flame > G.time)) || ((q.act === 'chest' || q.act === 'dig') && G.done[q.id])) return;
    const d = reachTo(q, p);
    if (d < qd) {
      qd = d;
      q0 = q;
    }
  });
  // two on one bench: both of them, before anything that lies about
  const L = [],
    two = known.sort((a, b) => a.d - b.d).find(o => o.e !== who),
    A = who && { e: who, label: who.pet ? `Say hello to the ${who.n}` : who.hurtE ? 'Help' : `Talk to ${who.n}` },
    B = two ? { e: two.e, label: `Talk to ${two.e.n}` } : q0 && { q: q0, label: nearLabel(q0) };
  if (R.brawl) return L;
  if (R.star && dist(R.star, p) < 30) L.push({ star: 1, label: 'Touch the fallen light' });
  if (A && B) L.push(...(two || wd < qd + 6 ? [A, B] : [B, A]));
  else if (A || B) L.push(A || B);
  if (R.z === WORLD) {
    const D = R.isl && WORLD.info[R.isl].spots.dock,
      ds = hypot(G.ship.x - p.x, G.ship.y - p.y);
    if (ds < 135) L.push({ ship: 1, label: `Board the ${G.ship.name}` });
    else if (D && dist(p, D) < 60) L.push({ call: 1, label: 'Whistle for your ship' });
    const W = R.isl && WORLD.info[R.isl].spots.work && WORLD.info[R.isl].spots.work.fisher;
    if (W && !R.raid && dist(p, W) < 42) L.push({ fish: 1, label: 'Cast a line' });
    if (R.isl === 'wreckchoir' && !G.done.lullaby && dist(p, WORLD.info.wreckchoir.spots.arena) < 60) L.push({ choir: 1, label: 'Hum the hour' });
  }
  return L;
}
/** How far away a thing is, measured to its edge, so a long table is as easy to use as a small box. */
const reachTo = (q, p) =>
  q.hw ? hypot(Math.max(0, Math.abs(q.x - p.x) - q.hw), Math.max(0, p.y - q.y - 2, q.y - (q.dep || 15) - p.y)) : hypot(q.x - p.x, q.y - p.y) - (q.r > 10 ? 10 : 0) - 3;
/** What the button says for a thing in the world. */
const nearLabel = q =>
  q.act === 'land'
    ? WILD.LAND[q.isl].go
    : q.act === 'school'
    ? SCHOOL.label(q)
    : q.act === 'door' || q.act === 'yard'
    ? ROOMS.doorLabel(q)
    : {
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
      }[q.act] ||
      PLAY.LABEL[q.act] ||
      'Look';
/** Somebody of a trade who is close enough to be asked. */
const nearJob = j => R.ents.find(e => e.kind === 'npc' && e.job === j && !e.hidden && dist(e, R.p) < 110);
/** Use the nearest thing, or the `i`th when the player picked the other prompt. */
function interact(i = 0) {
  if (R.boss && R.boss.st === 'broken') return finishBoss(R.boss);
  const n = (R.nears && R.nears[i]) || R.near;
  if (R.sail || (n && n.f)) return n && n.f && n.f();
  if (!n || (R.boss && !R.boss.peace)) return;
  if (n.e) return talkTo(n.e);
  if (n.ship) return boardShip();
  if (n.down) return ALOFT.descend(R.p);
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
  if (n.fish) return PLAY.fish();
  const q = n.q,
    id = R.isl;
  if (!q) return;
  switch (q.act) {
    case 'chest':
      R.p.pose = null;
      openChest(q);
      break;
    case 'climb':
      ALOFT.use(q);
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
      if (R.mark && dist(R.mark, q) < 40) R.mark = null;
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
      stall(nearJob('merchant'));
      break;
    case 'smith':
      TRADE.forge(nearJob('smith'));
      break;
    case 'dummy':
      if (!q.gone) {
        // she steps off her post to be hit, and goes back to it when nobody has hit her for a while
        const e = spawnFoe('cutter', q.x, q.y + 5, 1, { name: 'Straw Aunt' });
        e.x = q.x;
        e.y = q.y + 5;
        e.straw = 1;
        e.peg = q;
        q.gone = 1;
        e.look = OF({ skin: '#e0c68e', hat: 'wide', hatC: '#d6b05a', hair: 'braids', hairC: '#e0bd62', outfit: 'wrap', topC: '#4a7694', top2: '#e9dfc6', skirt: 1, pants: '#4a7694', boots: '#7c5a3c', face: 'grin', sash: '#8a6a3c' });
        e.team = e.fac = 'spar';
        e.sparring = 1;
        e.hp = e.max = 1e6;
        e.poMax = 1e6;
        e.spd = 0;
        e.think = 1e9;
        e.life = 20;
        e.n = 'Straw Aunt';
        e.step = () => {
          if (e.hp < e.max) {
            e.hp = e.max;
            e.life = Math.max(e.life, 9);
          }
          if (Math.abs(e.x - q.x) + Math.abs(e.y - q.y - 5) > 2 && e.st !== 'knock' && e.st !== 'fall') {
            e.x += (q.x - e.x) * 0.06;
            e.y += (q.y + 5 - e.y) * 0.06;
          }
        };
        toast('The straw aunt is ready. She goes back to her post when you stop.');
      }
      break;
    default:
      PLAY.use(q);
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
  Math.round(v * (toll('ursine') ? 1.1 : 1) * (fed('paperwick') ? 0.86 : 1) * (R.isl && G.isl[R.isl].own === 'player' ? 0.8 : 1) * (R.isl && FINDS.whole(R.isl) ? 0.9 : 1) * (1 - clamp(G.rep.free || 0, 0, 60) / 300));
/** The market stall, or the pack of a peddler met on the road. */
const stall = (e, line) =>
  TRADE.store({ n: e ? `${e.n}, ${ISLES[TRADE.isl()].n} market` : undefined, look: e && e.look, line, chat: e && (() => talkTo(e, 1)) });
const peddler = e => TRADE.store({ n: 'Tobble the Peddler', look: e.look, wander: 1, seed: e.stock, line: 'Nothing stolen! Nothing RECENTLY stolen.' });

/** Conversation built from job, temper, memory, news, reputation and quests. `chat` skips the counter and just talks. */
function talkTo(e, chat) {
  if (e.pet) return PLAY.pet(e);
  if (e.on && !chat) return e.on(e);
  if (e.rid) return recruitTalk(e);
  if (e.rival) return rivalTalk(e);
  if (e.wander) return peddler(e);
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
    news = heardNews(isl)[0],
    inn = R.z.kind === 'room';
  e.talk = R.t + 6;
  e.f = R.p.x > e.x ? 1 : -1;
  const day = dayOf(),
    firstT = !m.met,
    again = m.day === day;
  if (!chat) {
    m.met++;
    m.day = day;
    quest('talk', { job: d.job, isl, k: d.k });
  }
  const mood = (G.rep.free || 0) + m.rel * 5;
  let s;
  if (mood < -30) s = rnd.pick(['We have nothing for you here.', 'I know what you did. We all do.']);
  else if (own === 'player' && !again) s = `Under your flag it is ${G.isl[isl].dmg > 0.4 ? 'hard, but it is ours' : 'quiet. Good quiet'}.`;
  else if (firstT) s = TALK.first(d);
  else if (G.bounty > 25000 && d.trait === 'nosy' && rnd() < 0.5) s = `${fmt(G.bounty)}! Did it hurt when they drew your nose like that?`;
  else s = TALK.small(d);
  if (m.saved) s = 'You came back. I still have the bandage.';
  // people behind a counter get to the point
  if (!chat) {
    if (d.job === 'barkeep') return TRADE.inn(e, s);
    if (d.job === 'merchant') return stall(e, s);
    if (d.job === 'keeper') return TRADE.store({ n: `${e.n}, ${ROOMS.nameOf(isl, 'shop')}`, look: e.look, line: s, seed: 5, chat: () => talkTo(e, 1) });
    if (d.job === 'smith' && !firstT) return TRADE.forge(e);
    if (d.job === 'doctor') return TRADE.clinic(e, s);
  }
  const o = [],
    fr = npcDef(isl, d.friend).n,
    fo = npcDef(isl, d.foe).n;
  if (d.job === 'elder' && Q && !qs)
    o.push({
      ic: 'quest',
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
  if (d.job === 'master') o.push(inn ? { ic: 'blade', t: 'Teach me', no: true } : { ic: 'blade', t: 'Teach me', f: () => masterTalk(e) });
  if (d.job === 'master' && inn) o[o.length - 1].t = 'Teach me (not in here: find them on the square by day)';
  if (d.job === 'smith' && !chat) o.push({ ic: 'heavy', t: 'Look at my weapon', f: () => TRADE.forge(e) });
  if (d.job === 'tailor') o.push({ ic: 'opt', t: 'Make me look like somebody else', f: () => LOOKS.tailor(e) });
  if (d.job === 'fisher' && !inn) o.push({ ic: 'use', t: 'Lend me a rod', f: () => PLAY.fish() });
  if (d.job === 'shipwright') o.push({ ic: 'ship', t: 'Can you look at my ship?', f: () => TRADE.yard() });
  if (d.job === 'sailor') o.push({ ic: 'map', t: 'Any land that is not on the chart?', f: () => UI.talk({ n: d.n, look: d.look, s: rumour(), o: [{ t: 'Thanks' }] }) });
  const fav = PLAY.favour(d);
  if (fav) o.push(fav);
  if (news)
    o.push({
      ic: 'news',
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
    ic: 'talk',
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
              if (again) return;
              m.rel++;
              npcMem(isl + '.' + d.friend).rel++;
            },
          },
        ],
      }),
  });
  if (!again && G.coin >= 5)
    o.push({
      ic: 'coin',
      t: 'Give them a coin for luck (5)',
      f: () => {
        G.coin -= 5;
        m.rel++;
        say(e, rnd.pick(['Luck to you too.', 'I will spend it badly.']));
      },
    });
  o.push({ t: 'Goodbye' });
  UI.talk({ n: d.n, t: `${d.trait[0].toUpperCase() + d.trait.slice(1)} ${jobName(d.job, isl)}`, look: d.look, s, o });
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
  o.push({ t: 'Spar with me: win to raise mastery', f: () => startTrial('spar', e) }, { t: 'Who teaches what you do not?', f: () => SCHOOL.others(e) }, { t: 'Another day' });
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
      { ic: 'heart', t: 'Drink the tea and go', f: PLAY.tea },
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
  if (R.cine || (R.feat && R.feat.K.quiet)) return;
  if (R.boss && !R.boss.peace && R.boss.st !== 'broken') return Snd.music(bossMood(R.boss), clamp(0.55 + R.boss.ph * 0.2, 0, 1));
  if (R.eel) return;
  const fight = R.sail
    ? G.fleet.some(v => v.combat && dist(v, G.ship) < 400)
    : R.ents.some(e => e.alert && !e.dead && !e.peace && e.kind === 'foe' && dist(e, R.p) < 240);
  R.heat = lerp(R.heat || 0, fight ? 0.6 : 0, 0.05);
  const n = nearestIsl(R.p.x, R.p.y),
    id = R.z.isle || (n.d < WORLD.info[n.id].r + 260 ? n.id : null),
    inn = R.z.room === 'tavern' && id && ISLES[id].mus,
    S = inn ? Object.assign({}, inn, { id: 'inn' + id, bpm: Math.min(140, inn.bpm * 1.3), dens: Math.min(0.9, inn.dens * 1.35) }) : id && ISLES[id] ? ISLES[id].mus : { id: 'sea', root: 98, scale: SC.dor, bpm: 88, prog: [0, 3, 6, 4], lead: 'triangle', dens: 0.38 };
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
  if (R.still > 0 && (R.still -= dt) <= 0) movesAgain();
  if (R.hush > 0 && (R.hush -= dt) <= 0) R.calm = 0; // `calm`: foes held for an ultimate, not by a bell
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
      if (R.boss && !R.boss.peace && R.boss.st !== 'broken') R.boss.clock = (R.boss.clock || 0) + sd;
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
        m = gift('magpie') ? 170 : 58;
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
    if (R.duel === 'last') LAST.tick(sd);
    tickSim(sd);
    deckCheck();
    ROOMS.tick(sd);
    if (R.mark && R.z === WORLD && !R.sail && dist(R.mark, R.p) < 26) R.mark = null;
    if (R.z === WORLD && WILD.LAND[R.isl] && !G.done['land.' + R.isl] && !R.boss && dist(WORLD.info[R.isl].spots.look, R.p) < 105) PLAY.found({ isl: R.isl });
    if (R.z === WORLD && !R.sail) {
      const i = islAt(WORLD, R.p.x, R.p.y),
        id = i ? ISL[i - 1] : null;
      if (id && id !== R.isl) {
        depopulate();
        populate(id);
        toast(ISLES[id].n, 'big');
        FINDS.greet(id);
        quest('ashore', { isl: id });
      }
    }
    if (R.boss && !R.boss.dead && !R.boss.peace) R.near = R.nears = null;
    else R.near = findNear();
  } else R.near = R.nears = null;
}
let last = 0,
  fpsA = 60, // frames a second lately
  slowT = 0, // for how long it has been too slow
  cost = 0, // milliseconds of work in a frame
  titleT = 0,
  moodT = 0;
function frame(t) {
  requestAnimationFrame(frame);
  const dt = clamp((t - last) / 1000 || 0.016, 0, 0.05);
  last = t;
  if (!G || !R.p) {
    // the title is a slow picture: half the frames are plenty, and kinder to a battery
    if (!WASH.full && (WASH.on || t - titleT > 30)) {
      titleT = t;
      Title.draw(t / 1000);
    }
    return;
  }
  fpsA = lerp(fpsA, 1 / Math.max(dt, 0.001), 0.04);
  // a phone that cannot keep up gets fewer sparks and raindrops; one that is only saving power is left alone
  slowT = fpsA < 40 && cost > 15 && !WASH.on ? slowT + dt : 0;
  if (slowT > 6) R.lean = true;
  const t0 = performance.now();
  try {
    // behind the wave the game waits for you
    if (((!UI.blocking() && !UI.editing) || (R.cine && !UI.talking)) && !WASH.full) {
      // iPhones draw 30 frames a second in low power mode; the world still moves in the same small steps
      const n = dt > 0.022 ? 2 : 1;
      for (let i = 0; i < n; i++) step(dt / n);
    }
    PAD.frame();
    // nothing to draw behind a page that covers the whole screen, or a wave
    if (!UI.covered() && !WASH.full) {
      VIEW.render(dt);
      AHEAD.tick(dt, performance.now() + (UI.blocking() ? 5 : fpsA > 50 ? 2.5 : 1.5));
    }
    if (UI.talking && UI.talking.tick) UI.talking.tick($('talk'), dt);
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
  cost = lerp(cost, performance.now() - t0, 0.05);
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
  R.raid = R.trial = R.duel = R.feat = null;
  if (R.brawl) PLAY.settleQuiet();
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
  // in the middle of a last lesson it is the place where it was asked for: the ice off Hollowpine is gone by the morning
  const at = (LAST.on && LAST.on.home) || R.p;
  if (R.z === WORLD) G.pos = { x: at.x, y: at.y, sail: R.sail };
  else if (R.back && R.back.x) G.pos = { x: R.back.x, y: R.back.y, sail: !!R.back.sail };
  const f = G.fleet;
  G.fleet = f.filter(v => !v.sinking).map(v => Object.assign({}, v, { look: undefined, tgt: undefined }));
  const b = G.breath;
  if (R.p.brHome) G.breath = R.p.brHome; // the one the button has moved on to is only lent
  const ok = Store.set('save', G);
  G.fleet = f;
  G.breath = b;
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
  // a pair used to count as one blade: whoever has been carrying the Gullwings knows a good half of it already
  if (!(s.flags && s.flags.pair) && Array.isArray(s.weps) && s.weps.some(w => w && w.id === 'gullwing')) {
    s.mast = s.mast || {};
    s.mast.twin = Math.max(s.mast.twin | 0, Math.min(8, Math.ceil((s.mast.blade | 0) * 0.6)));
  }
  const late = !(s.flags && s.flags.deeds); // whoever comes from before the deeds were counted is told about them in one go
  fill(s, d, 2);
  if (late) s.flags.deeds = 0;
  s.lvl = clamp(Math.floor(s.lvl), 1, 50);
  s.coin = Math.max(0, Math.round(s.coin));
  s.weps = s.weps.filter(w => w && WEAPONS[w.id]).map(w => ({ id: w.id, up: clamp(w.up | 0, 0, 10) }));
  if (!s.weps.length) s.weps = d.weps;
  FINDS.mend(s);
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
  SKILL.mend(s);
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
  const was = ORIGIN[o.origin] || ORIGIN.pirate;
  return {
    v: 2,
    seed,
    name: o.name,
    crewName: o.crewName,
    look: o.look,
    origin: o.origin,
    flag: { s: o.flag, c: o.flagC },
    lvl: 1,
    xp: 0,
    hp: 0,
    coin: 40 + was.coin,
    bounty: was.bounty,
    heat: 0,
    rep: { free: 0, ledger: was.rep.ledger, pirate: was.rep.pirate, choir: 0 },
    time: 8.2,
    wind: RNG(seed)() * TAU,
    mast: {},
    mx: {},
    weps: [{ id: FIRST_WEP[o.sty], up: 0 }],
    eq: [0, null],
    cur: 0,
    shards: {},
    shard: null,
    breaths: {},
    breath: null,
    sk: {}, // what has been learned (js/skills.js)
    skSeen: 0, // how many points the captain has been told about
    shard2: null,
    crew: [],
    bonds: {},
    ship: {
      cls: 'skiff',
      hullC: o.hull || '#7a4a30',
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
    flags: { pair: 1, deeds: 1 },
    deeds: {}, // how many steps of each have been taken (js/deeds.js)
    got: { w: {}, f: {} }, // weapons that have been held, and what was landed: how often, and the biggest (js/finds.js)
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
      fish: 0,
      big: 0,
      pets: 0,
      games: 0,
      hits: 0,
      dealt: 0,
      best: 0,
      air: 0,
      walk: 0,
      swim: 0,
      sail: 0,
      storm: 0,
      arts: {},
      pows: {},
      by: {},
    },
    opt: Object.assign({ snd: 0.6, mus: 0.5, shake: 1, flash: matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 1, fx: 1 }, Store.get('opt'), { diff: o.diff === undefined ? 1 : o.diff }),
  };
}
function begin(g, fresh) {
  for (const _ of setOut(g, fresh));
}
/** The same in short steps, so that the wave in front of it keeps moving. */
function* setOut(g, fresh) {
  if (R.z) GROUND.free(R.z);
  if (WORLD) GROUND.free(WORLD);
  const z = yield* raising(g.seed);
  G = g;
  attachG();
  UI.fade(1);
  Title.shut();
  R.sail = false;
  R.z = z;
  AHEAD.begin();
  mkPlayer(0, 0);
  R.ents = [R.p];
  R.timers = [];
  R.enc = 40;
  UI.applyOpt();
  for (let i = 0; i < 3; i++) keepFleet(true);
  setWeather();
  if (fresh) {
    shelveSave();
    G.rival.isl = null;
    G.wash = G.home;
    const S = WORLD.info[G.home].spots,
      w = layWreck(WORLD, G.wash) || { x: lerp(S.town.x, S.dock.x, 0.55), y: lerp(S.town.y, S.dock.y, 0.55), sx: 0, sy: 1 };
    placeShipAt(G.home);
    for (const b of ['marrow', 'dice', 'holt']) G.legend[b] = rnd.pick(mainIsl);
    // being washed up somewhere is not the same as discovering it
    G.isl[G.home].seen = 1;
    G.st.isles = 1;
    enterZone(WORLD, w.x, w.y);
    startQuest('m1');
    addNews('story', {
      isl: G.home,
      h: `Stranger washes ashore at ${ISLES[G.home].n}`,
      b: 'No papers, no boat to speak of, and, says the doctor, no heartbeat. "Something in there is keeping time, though," she added.',
    });
    intro(w);
  } else {
    if (G.wash) layWreck(WORLD, G.wash);
    const q = G.pos || {};
    if ((G.v | 0) < 2) {
      // the towns were rebuilt after this voyage was saved: go ashore at home, not inside somebody's wall
      G.v = 2;
      if (!q.sail || typeAt(WORLD, G.ship.x, G.ship.y) !== T.DEEP) {
        q.x = undefined;
        q.sail = false;
        placeShipAt(G.home);
      }
    }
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
/** A sheet of water that runs up the sand and slides back. w is where from; `u` 0 (out at sea) to 1 (all the way up). */
function surf(w) {
  const W = 260,
    H = 190,
    c = mkCanvas(W, H),
    k = c.getContext('2d'),
    im = k.createImageData(W, H),
    D = new Uint32Array(im.data.buffer),
    B = VISTA.BAYER,
    far = new Float32Array(W * H),
    side = new Float32Array(W * H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const a = (x - W / 2) / 2,
        b = ((y - H / 2) / 2) * 1.25;
      far[y * W + x] = a * w.sx + b * w.sy;
      side[y * W + x] = a * w.sy - b * w.sx;
    }
  const q = mkThing({
    what: 'surf',
    x: w.x,
    y: w.y - 40,
    rad: 0,
    ours: false,
    hp: 1e9,
    noShade: 1,
    u: 0,
    draw(g, X, Y, e, now) {
      if (e.u <= 0.01) return;
      const edge = lerp(46, -30, e.u),
        back = e.dn ? 0.5 : 1; // going out it is thinner, and leaves lace behind
      e.odd = !e.odd; // every other frame is enough for water
      for (let i = 0; i < D.length && e.odd; i++) {
        const s = side[i],
          f = far[i] + Math.sin(s * 0.11 + now * 1.3) * 3.4 + Math.sin(s * 0.27 - now * 2.1) * 1.4 - edge,
          b = B[(((i / W) | 0) & 3) * 4 + (i & 3)],
          fade = 1.25 - Math.abs(s) / 52 - Math.max(0, far[i] - 20) / 26;
        let v = 0;
        if (f > 0 && fade > b) {
          if (f < 2.2) v = 0xffffffff;
          else if (f < 5 && b < 0.5) v = 0xe6fbf6e4;
          else if (Math.sin(s * 0.5 + Math.sin(f * 0.4) * 2) * Math.sin(f * 0.55 + s * 0.12) > 0.72) v = 0xb0ffffff;
          else if (back === 1 || b < 0.62) v = 0x7ccfc07a;
        }
        D[i] = v;
      }
      k.putImageData(im, 0, 0);
      g.drawImage(c, X - W / 4, Y + 40 - H / 4, W / 2, H / 2);
    },
  });
  return q;
}
/** How a voyage begins: on your back at the edge of the sea, with a gull making plans for you. */
function intro(w) {
  const p = R.p;
  const wet = surf(w),
    gull = (x, y, f) => {
      const e = mkEnt({ kind: 'npc', team: 'neutral', pet: 'gull', n: 'gull', cre: 'gull', isl: G.home, x, y, hx: x + 90, hy: y - 50, home: 60, spd: 20, rad: 4, shade: 5, f, C: CRITTER.gull, bo: { c: 0, rest: 1 }, wt: 99, wx: null });
      R.ents.push(e);
      return e;
    },
    side = w.sx > 0.25 ? 1 : -1, // towards the water
    G1 = gull(p.x - side * 27, p.y + 9, side),
    G2 = gull(p.x + side * 40, p.y + 24, -side);
  /** One wave: up in the first part, a breath, and out again. */
  const wave = function* (s) {
    Snd.play('water', 0.5);
    wet.dn = 0;
    yield* during(s * 0.36, u => (wet.u = smooth(u)));
    wet.dn = 1;
    yield* during(s * 0.64, u => (wet.u = 1 - smooth(u)));
    wet.u = 0;
  };
  runCine(
    function* () {
      UI.bars(true);
      R.focus = p;
      R.zoom = 2;
      R.zoomT = 1.75;
      p.pose = 'dead';
      p.at = 9;
      p.th = side > 0 ? 2.6 : 0.5;
      // the wave that covered the screen is the one that brought you
      wet.u = 1;
      wet.dn = 1;
      UI.fade(0);
      yield 0.5;
      yield* during(1.3, u => (wet.u = 1 - smooth(u)));
      UI.sub('', 'A hundred years ago a bell fell into the sea, and the tide forgot what time it was.');
      yield* wave(3.6);
      yield 0.2;
      UI.sub('', 'Last night the sea gave something back.');
      G1.f = -G1.f;
      yield* wave(3);
      UI.sub();
      yield 0.25;
      Snd.play('bell');
      ringFx(p.x, p.y, 70, '#7df9e9');
      ringFx(p.x, p.y, 34, '#eafffb');
      burst(p.x, p.y - 4, 16, ['#7df9e9', '#eafffb'], 20, 90, { g: -30 });
      flash(0.18, '#7df9e9');
      shake(3);
      R.zoomT = 1.6;
      for (const [e, a] of [[G1, -1], [G2, 1]]) {
        e.fly = 5;
        e.wx = e.x + a * side * 120;
        e.wy = e.y - 110;
      }
      Snd.play('cry', 0.6);
      const off = () => {
        aiPet(G1, FR);
        aiPet(G2, FR);
      };
      yield* during(0.7, off);
      p.pose = 'getup';
      yield* during(0.75, u => {
        p.at = u * 0.18;
        off();
      });
      p.pose = 'kneel';
      p.at = 0;
      UI.sub(G.name, 'Ow.');
      yield* during(1.5, u => {
        p.at = u * 1.5;
        off();
      });
      p.pose = null;
      p.th = undefined;
      UI.sub();
      wet.gone = true;
      R.zoomT = 1.25;
      UI.card({ a: ISLES[G.home].n, b: ISLES[G.home].cul });
      yield 3;
      UI.card(null);
      toast(In.touch ? 'Slide your left thumb to move. Hold attack for a heavy blow.' : 'WASD moves. J hits, L dodges, I blocks, E talks.');
    },
    {
      can: 1,
    },
  );
}

if (matchMedia('(pointer:coarse)').matches) In.touch = true;
PAD.build();
UI.hudInit();
VIEW.fit();
Title.show();
addEventListener('pagehide', () => save());
// where the page is hosted, a new version reloads it: the voyage is saved first
try {
  window.claude.hot.snapshot(() => (save(), {}));
} catch (_) {
  /* opened as a plain file */
}
document.addEventListener('visibilitychange', () => {
  Snd.rest(document.hidden);
  if (document.hidden) {
    save();
    In.clear();
  }
});
requestAnimationFrame(frame);
