/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake trade: everything that is done over a counter. Inns, shops, forges, clinics, offices, and strangers with an offer. */
'use strict';
/* ---------- what a good meal does for a day ---------- */
/** One dish to an island, and what it leaves you with until this time tomorrow. */
const MEAL = {
  brinehook: ['eel pie', 'a tenth more health'],
  thistledown: ['burnt-cheese bread', 'your wind comes back a fifth faster'],
  tombola: ['spun sugar on a nail', 'you run a little faster'],
  lanternfen: ['mushroom tea', 'a quarter more breath from every blow'],
  cinderquay: ['rivet stew', 'blows hurt a twelfth less'],
  orchardback: ['cider loaf', 'a tenth more coin'],
  vireglass: ['cold rose soup', 'more of your blows find the soft place'],
  hollowpine: ['birch-smoked fish', 'you learn a tenth more from everything'],
  paperwick: ['one (1) biscuit', 'prices drop a seventh, out of pity'],
  kettledrum: ['thunder-popped corn', 'you hit a twelfth harder'],
  gloamharbour: ['the special', 'nobody can say until you have eaten it'],
  toll: ['salt bread', 'shard powers return a tenth sooner'],
};
/** Is the effect of an island's dish still on you? */
const fed = k => !!(G.meal && G.meal.k === k && G.meal.t > G.time);
/** What a landmark leaves you with until this time tomorrow. Only the last one counts. */
const BOON = {
  thistledown: ['the wind behind you', 'breaths cost a quarter less'],
  tombola: ['a good fortune', 'a fifth more coin, and better luck with chests'],
  orchardback: ['calm water', 'ships run an eighth faster and storms go round you'],
  hollowpine: ['the slow heart', 'an eighth more health'],
  kettledrum: ['a charge in the blood', 'you hit an eighth harder, and harder still in a storm'],
};
/** Is a landmark's favour still on you? */
const boon = k => !!(G.boon && G.boon.k === k && G.boon.t > G.time);

const TRADE = (() => {
  const once = k => G.done[k + '@' + dayOf()],
    mark = k => (G.done[k + '@' + dayOf()] = 1),
    money = n => `${fmt(n)} coin`;
  /** A purchase: takes the coin if there is enough, and says so if there is not. */
  const pay = (n, f) => () => {
    if (G.coin < n) {
      Snd.play('locked');
      toast('Not enough coin');
      return;
    }
    G.coin -= n;
    Snd.play('coin');
    f();
  };
  const isl = () => R.isl || (R.z && R.z.own) || G.home;
  const back = { t: 'Leave it there' };

  /* ---------- the inn ---------- */
  function eat(k) {
    const id = k === 'gloamharbour' ? rnd.pick(Object.keys(MEAL).filter(q => q !== 'gloamharbour')) : k;
    G.meal = { k: id, n: MEAL[k][0], t: G.time + 24 };
    derive();
    heal(R.p, R.p.max);
    Snd.play('pour');
    toast(`${ROOMSAY(MEAL[k][0])}: ${MEAL[id][1]}`, 'big');
    UI.hud(1);
  }
  const ROOMSAY = s => s[0].toUpperCase() + s.slice(1);
  /**
   * A rumour worth paying for: it puts something on your map. Buried things first, then unread stones, then land that is on
   * nobody's chart; ordinary talk when there is nothing left to find.
   */
  function tip(id) {
    const I = WORLD.info[id],
      o = [],
      dig = I.digs.find(q => !G.done[q.id] && q.hidden),
      un = ISL.filter(i => ISLES[i].hidden && !G.isl[i].spot),
      v = I.spots.verse,
      vq = v && WORLD.props.find(q => q.act === 'verse' && q.isl === id);
    if (dig)
      o.push(() => {
        dig.hidden = 0;
        R.mark = { x: dig.x, y: dig.y, n: 'Something buried' };
        return rnd.pick(['Man came in last spring with a spade and clean boots. Left with dirty boots and no spade. I will draw you where.', 'There is a patch out there where nothing grows straight. I would dig, if I had your back.']);
      });
    if (vq && !G.verses.includes(vq.v))
      o.push(() => {
        R.mark = { x: vq.x, y: vq.y, n: 'A humming stone' };
        return 'There is a stone that hums at the turn of the tide. Children dare each other to lick it. It is about here.';
      });
    if (un.length && rnd() < 0.4)
      o.push(() => {
        const i = rnd.pick(un);
        G.isl[i].spot = 1;
        return `You did not get this from me: ${ISLES[i].n}. It is on your chart now. It was on nobody's this morning.`;
      });
    const s = o.length ? rnd.pick(o)() : rumour();
    if (R.mark) toast('Marked on your map');
    return s;
  }
  /** The barkeep: supper, a bed, the word, and a round for the house. */
  function inn(e, line) {
    const id = isl(),
      M = MEAL[id],
      cM = price(14 + G.lvl * 4),
      cB = price(10 + G.lvl * 2),
      cT = price(18 + G.lvl * 3),
      cR = price(24 + G.lvl * 7),
      on = G.meal && G.meal.t > G.time;
    UI.talk({
      n: e.n,
      t: `${ROOMS.nameOf(id, 'tavern')}. You have ${money(G.coin)}.`,
      look: e.look,
      s: line || 'What will it be?',
      o: [
        { ic: 'heart', t: `Supper: ${M[0]} (${cM}). Heals you, and until tomorrow ${M[1]}${on ? '. Replaces what you ate last' : ''}`, no: G.coin < cM, f: pay(cM, () => eat(id)) },
        { ic: 'moon', t: `A bed for the night (${cB})`, no: G.coin < cB, f: () => bed() },
        { ic: 'eye', t: `Something worth knowing (${cT})`, no: G.coin < cT, f: pay(cT, () => UI.talk({ n: e.n, look: e.look, s: tip(id), o: [{ t: 'Good to know' }] })) },
        !once('round.' + id) && {
          ic: 'crew',
          t: `Drinks for everybody (${cR})`,
          no: G.coin < cR,
          f: pay(cR, () => {
            mark('round.' + id);
            Snd.play('pour');
            rep('free', 4);
            rep('pirate', 2);
            for (const c of G.crew) c.loy = Math.min(100, c.loy + 3);
            for (const q of R.ents) if (q.kind === 'npc' && q !== e) later(rnd.r(0.1, 1), () => say(q, rnd.pick(['To the captain!', `${G.name}!`, 'Finally, some manners.', 'I take it all back.', 'One more song!'])));
            toast('The whole room is your friend, until closing time');
          }),
        },
        { ic: 'talk', t: 'Just talk', f: () => talkTo(e, 1) },
        back,
      ].filter(Boolean),
    });
  }
  /** Sleep, for a price (or `free`, in a friend's bed). Time really passes: the island carries on without you. */
  function bed(free) {
    const c = free ? 0 : price(10 + G.lvl * 2),
      h = hourOf(),
      day = h >= 6 && h < 17;
    UI.talk({
      n: free ? 'The bed by the fire' : 'Upstairs',
      t: `It is ${String(Math.floor(h)).padStart(2, '0')}:${Math.floor((h % 1) * 6)}0.${free ? '' : ` You have ${money(G.coin)}.`}`,
      s: free ? 'She says she never uses it. She says the cat does. There is no cat. There is a warm patch exactly the size of a cat.' : 'A clean bed, a candle, and a view of somebody else’s washing.',
      o: [
        { ic: 'sun', t: `Sleep until morning${free ? '' : ` (${c})`}`, no: G.coin < c, f: pay(c, () => sleep(7)) },
        day && { ic: 'moon', t: `Nap until dark${free ? '' : ` (${c})`}`, no: G.coin < c, f: pay(c, () => sleep(20.5)) },
        { t: 'Not tired' },
      ].filter(Boolean),
    });
  }
  const DREAM = [
    'You dream of a staircase that goes down. You count the steps out loud, because somebody has to.',
    'You dream of a bell with a crack in it, and a hand you recognise resting on the crack to keep it quiet.',
    'You dream that the sea is a clock and that you are the part that sticks.',
    'You dream you are late. Nobody is angry. They have all just stopped.',
    'You dream of someone taking stairs two at a time. They are laughing. They do not know yet.',
    'You dream of forty hulls humming the same note, each a little behind the last.',
    'You dream of the fog over Toll, and of a light behind it that goes out when you look, politely, as if caught staring.',
    'You dream that the bell asks you what time it is. You nearly know.',
  ];
  function sleep(to) {
    runCine(
      function* () {
        UI.fade(1);
        Snd.music(null, 0);
        yield 0.9;
        const end = G.time + (((to - hourOf()) % 24) + 24) % 24,
          i = (G.flags.dream | 0) % DREAM.length;
        let woken = false;
        while (Math.floor(G.time) < Math.floor(end)) {
          G.time = Math.floor(G.time) + 1;
          hourly(Math.floor(G.time));
          if (R.isl && G.isl[R.isl].raid) {
            woken = true;
            break;
          }
        }
        if (!woken) G.time = end;
        if (to < 12 && !woken) {
          G.flags.dream = i + 1;
          UI.fade(1, DREAM[i]);
          yield 4.4;
          UI.fade(1);
          yield 0.4;
        }
        for (const c of G.crew) c.loy = Math.min(100, c.loy + 1);
        R.p.hp = R.p.max;
        R.p.br = 100;
        R.p.stam = 100;
        if (R.out) R.out.stale = 1;
        if (ROOMS.at()) {
          // the morning crowd is not the evening crowd
          R.ents = [R.p];
          for (const s of R.z.seats) s.who = null;
          for (const q of R.z.props) if (q.bed) q.who = null;
          ROOMS.occupy(R.z);
        }
        derive();
        yield 0.2;
        UI.fade(0);
        toast(woken ? 'Shouting in the street. The island is under attack!' : to < 12 ? 'Morning. Nothing hurts, which is suspicious.' : 'Dark already.', woken ? 'big' : 0);
        if (woken) Snd.play('bell');
        save();
      },
      { can: 1 },
    );
  }

  /* ---------- buying and selling ---------- */
  const WORTH = [0, 15, 60, 240, 900, 2600];
  const worth = w => Math.round(WORTH[WEAPONS[w.id].gr] * (1 + (w.up | 0) * 0.2));
  const wepCost = w => price([0, 60, 220, 900, 3200, 9e3][WEAPONS[w].gr]);
  /** Take a weapon out of the bag without leaving the hands pointing at the wrong one. */
  function part(i) {
    G.weps.splice(i, 1);
    G.eq = G.eq.map(e => (e === i ? null : e > i ? e - 1 : e));
    if (G.eq[0] === null && G.eq[1] !== null) G.eq = [G.eq[1], null];
    if (G.eq[0] === null) G.eq[0] = 0;
    if (G.eq[G.cur] === null || G.eq[G.cur] === undefined) G.cur = 0;
    derive();
  }
  /** A counter: weapons side by side with the one in your hand, and a fair price for the ones you no longer carry. */
  function store(o) {
    const id = isl(),
      tab = o.tab || 'buy',
      r = RNG(strHash(id + dayOf()) ^ G.seed ^ (o.seed || 0)),
      lv = Math.max(G.lvl, ISLES[id].lvl),
      g = lv > 20 ? 4 : lv > 9 ? 3 : 2,
      again = x => store(Object.assign({}, o, { keep: 1 }, x)),
      opts = [],
      add = (t, f, no) => opts.push({ t, f, no, hid: 1 }) - 1,
      btn = (i, t, no, cls = '') => `<button data-i="${i}" class="${cls}" ${no ? 'disabled' : ''}>${t}</button>`;
    // the day's stock is fixed by the date, so looking twice changes nothing
    const W = r
      .shuffle(Object.keys(WEAPONS).filter(w => WEAPONS[w].gr >= 1 && WEAPONS[w].gr <= (o.wander ? g + 1 : g) && WEAPONS[w].gr < 5 && !Object.values(BOSS).some(b => b.drop && b.drop.w === w)))
      .filter(w => !G.weps.find(q => q.id === w) || G.done['sold.' + w + '@' + dayOf()])
      .slice(0, 3)
      .filter(w => !G.done['sold.' + w + '@' + dayOf()]);
    const tabs = `<div class="tabs">${btn(add('Buy', () => again({ tab: 'buy', keep: 0 })), 'Buy', 0, tab === 'buy' ? 'on' : '')}${btn(add('Sell', () => again({ tab: 'sell', keep: 0 })), 'Sell', 0, tab === 'sell' ? 'on' : '')}</div>`;
    let body;
    if (tab === 'buy') {
      const dish = price(12 + G.lvl * 3),
        box = price(200 + lv * 40),
        hurt = R.p.hp < R.p.max - 1;
      body =
        W.map(w => {
          const c = wepCost(w);
          return UI.wepCard(
            { id: w, up: 0 },
            -1,
            `<div class="row">${btn(
              add(w, pay(c, () => {
                G.done['sold.' + w + '@' + dayOf()] = 1;
                giveWeapon(w);
              })),
              `Buy (${money(c)})`,
              G.coin < c,
            )}</div>`,
          );
        }).join('') +
        `<div class="it"><b>${ROOMSAY(ISLES[id].food || 'fish')}, by the plate</b><p>Eaten standing up. Full health.</p><div class="row">${btn(add('eat', pay(dish, () => (heal(R.p, R.p.max), again()))), `Eat (${money(dish)})`, !hurt || G.coin < dish)}</div></div>` +
        (o.wander && !once('box.' + id + (o.seed || 0))
          ? `<div class="it"><b>A sealed box, no questions</b><p>It is heavier than it looks, or lighter. He will not say which.</p><div class="row">${btn(
              add('box', pay(box, () => {
                mark('box.' + id + (o.seed || 0));
                const l = Object.keys(SHARDS).filter(s => !G.shards[s]);
                if (rnd() < 0.3 && l.length) giveShard(rnd.pick(l));
                else if (rnd() < 0.6) lootWeapon(lv + 4);
                else UI.talk({ n: 'The box', s: 'It contains a smaller box. The smaller box contains a note: "Sorry."', o: [{ t: 'Hm' }] });
              })),
              `Take it (${money(box)})`,
              G.coin < box,
            )}</div></div>`
          : '');
      if (!W.length && !o.wander) body = '<p>The racks are bare until tomorrow. You have been thorough.</p>' + body;
    } else {
      const L = G.weps.map((w, i) => i).filter(i => i !== G.eq[G.cur]);
      body = L.length
        ? L.sort((a, b) => WEAPONS[G.weps[a].id].gr - WEAPONS[G.weps[b].id].gr)
            .map(i => {
              const w = G.weps[i],
                c = worth(w);
              return UI.wepCard(
                w,
                i,
                `<div class="row">${btn(
                  add('sell' + i, () => {
                    part(i);
                    giveCoin(c / coinMul());
                    toast(`${WEAPONS[w.id].n} sold`);
                    again();
                  }),
                  `Sell for ${money(c)}`,
                )}</div>`,
              );
            })
            .join('')
        : '<p>You have only the one in your hand. No merchant alive will buy the weapon you are pointing at them.</p>';
    }
    UI.talk({
      n: o.n || `${ISLES[id].n} market`,
      t: `You have ${money(G.coin)}`,
      look: o.look,
      cls: 'wide',
      keep: o.keep,
      html: `<p>${esc(o.line || `Fresh ${ISLES[id].food || 'fish'}, and sharper things.`)}</p>${tabs}<div class="cards">${body}</div>`,
      o: opts.concat(o.chat ? { t: 'Just talk', f: o.chat } : [], { t: 'Done' }),
      draw: el => el.querySelectorAll('canvas[data-w]').forEach(c => drawWep(c, c.dataset.w)),
    });
  }

  /* ---------- the forge ---------- */
  const forgeCost = (w, cut = 1) => price(60 * WEAPONS[w.id].gr * (w.up + 1) * (1 + w.up * 0.4) * cut);
  function better(w) {
    w.up++;
    derive();
    Snd.play('anvil');
    burst(R.p.x, R.p.y - 4, 14, ['#ffd98a', '#ff8a3c'], 22, 130);
    toast(`${WEAPONS[w.id].n} +${w.up}`, 'big');
  }
  /** Have a weapon improved, swing the hammer yourself, or have it made into another of the same quality. */
  function forge(e, cut = 1) {
    const w = curWepS(),
      W = WEAPONS[w.id],
      c = forgeCost(w, cut),
      cH = Math.round(c * 0.6),
      full = w.up >= 10,
      swap = Object.keys(WEAPONS).filter(k => WEAPONS[k].gr === W.gr && k !== w.id && !G.weps.find(q => q.id === k) && !Object.values(BOSS).some(b => b.drop && b.drop.w === k)),
      cS = price([0, 40, 120, 480, 1600, 4200][W.gr]),
      rare = Object.values(BOSS).some(b => b.drop && b.drop.w === w.id);
    UI.talk({
      n: e ? e.n : 'The forge',
      t: `${W.n}${w.up ? ' +' + w.up : ''}. You have ${money(G.coin)}.`,
      look: e && e.look,
      s: full ? 'There is nothing left to improve. The smith just wants to hold it for a minute.' : cut < 1 ? 'Down there it is white all the way through. One a day, and mind your eyebrows.' : 'Turned over twice, with a sigh, and then there is a price.',
      o: [
        !full && G.flags.smith > 0 && e && { ic: 'heart', t: `Improve it to +${w.up + 1}. ${G.flags.smith > 1 ? `Smiths owe you ${G.flags.smith} of these` : 'Smiths owe you one'}`, f: () => (G.flags.smith--, better(w)) },
        !full && { ic: 'heavy', t: `Improve it to +${w.up + 1} (${money(c)})`, no: G.coin < c, f: pay(c, () => (cut < 1 && mark('temper'), better(w))) },
        !full && { ic: 'finish', t: `Swing the hammer yourself (${money(cH)}): three good blows, or start again`, no: G.coin < cH, f: pay(cH, () => PLAY.hammer(w, () => (cut < 1 && mark('temper'), better(w)))) },
        !rare &&
          swap.length &&
          cut === 1 && {
            ic: 'swap',
            t: `Melt it down for another ${GRADE[W.gr].toLowerCase()} weapon (${money(cS)})`,
            no: G.coin < cS,
            f: () => {
              const r = RNG(strHash(w.id + dayOf()) ^ G.seed),
                L = r.shuffle(swap).slice(0, 3);
              UI.talk({
                n: 'Three patterns on the wall',
                s: `Your ${W.n}${w.up ? ` keeps ${Math.floor(w.up / 2) ? 'half its improvements' : 'none of its improvements'}` : ''}. Pick a shape.`,
                o: L.map(k => ({
                  t: `${WEAPONS[k].n}: ${STYLE[WEAPONS[k].k].n.toLowerCase()}. ${WEAPONS[k].d}`,
                  f: pay(cS, () => {
                    G.weps[G.eq[G.cur]] = { id: k, up: Math.floor(w.up / 2) };
                    FINDS.held(k);
                    derive();
                    PAD.sync();
                    Snd.play('anvil');
                    toast(`${W.n} becomes ${WEAPONS[k].n}`, 'big');
                  }),
                })).concat({ t: 'Leave it as it is' }),
              });
            },
          },
        e && e.d && { ic: 'talk', t: 'Just talk', f: () => talkTo(e, 1) },
        { t: 'Not today' },
      ].filter(Boolean),
    });
  }

  /* ---------- the clinic ---------- */
  const HEARTL = [
    'Hold still. ...That is not a heartbeat. That is a quarter past something.',
    'It is keeping better time than it did. So are you. I do not like to guess which of you is teaching the other.',
    'Every shard you carry, it answers. Tonk, tonk. Like someone knocking to be let back in.',
    'I have listened to a great many chests. Yours is the only one that has ever stopped to listen back.',
  ];
  function clinic(e, line) {
    const c = price(8 + G.lvl * 2),
      d = price(30 + G.lvl * 8),
      m = npcMem(e.d.k),
      hurt = R.p.hp < R.p.max - 1;
    UI.talk({
      n: e.n,
      t: `Doctor. You have ${money(G.coin)}.`,
      look: e.look,
      s: line || 'Shirt up. Breathe. Stop talking.',
      o: [
        { ic: 'heart', t: hurt ? `Patch me up (${c})` : 'Nothing to patch. For once.', no: !hurt || G.coin < c, f: pay(c, () => (heal(R.p, R.p.max), m.rel++)) },
        { ic: 'eye', t: 'Listen to what is in my chest', f: () => UI.talk({ n: e.n, look: e.look, s: HEARTL[Math.min(3, Math.floor(Object.keys(G.shards).length / 2))], o: [{ t: 'Is that bad?', f: () => UI.talk({ n: e.n, look: e.look, s: 'For most people. For you I think it may be the job.', o: [{ t: 'Thank you, I think' }] }) }] }) },
        !once('ward.' + isl()) && {
          ic: 'coin',
          t: `Something for the ward (${d})`,
          no: G.coin < d,
          f: pay(d, () => {
            mark('ward.' + isl());
            m.rel += 2;
            rep('free', 5);
            crewReact('mercy', 3);
            UI.talk({ n: e.n, look: e.look, s: 'That is blankets until spring. I will not say thank you, I will say BLANKETS, which is better.', o: [{ t: 'Blankets' }] });
          }),
        },
        { ic: 'talk', t: 'Just talk', f: () => talkTo(e, 1) },
        back,
      ].filter(Boolean),
    });
  }

  /* ---------- whoever owns the place ---------- */
  /** The person at the desk of an island's hall. What they offer depends on whose flag is outside. */
  function office(e) {
    const id = isl(),
      S = G.isl[id],
      own = S.own,
      o = [],
      wall = price(60 + ISLES[id].lvl * 14 + G.lvl * 6),
      strong = `The island holds at ${Math.round(S.str)} of 100.`;
    let s = '';
    if (own === 'ledger') {
      const c = Math.max(40, Math.round((G.bounty * 0.14) / 10) * 10);
      s = G.bounty > 1000 ? `Name? ...Ah. THAT name. I have your file here. I have it here, and here, and some of it is in the cellar.` : 'Take a number. There is one number. It is taken.';
      if (G.bounty > 500)
        o.push({
          ic: 'price',
          t: `Settle part of my account (${money(c)}): my price falls by a third`,
          no: G.coin < c || !!once('settle'),
          f: pay(c, () => {
            mark('settle');
            G.bounty = Math.round((G.bounty * 0.67) / 10) * 10;
            G.heat *= 0.4;
            rep('ledger', 4);
            crewReact('chaos', -1);
            Snd.play('page');
            toast(`Stamped, twice. Your price is ${fmt(G.bounty)}`);
          }),
        });
      o.push(job('Ask for a commission', { n: 'Ledger commission', d: 'Pirate traffic is depressing receipts. The Ledger pays, and remembers that you asked nicely.', s: [st('Sink or board two pirate ships', 'sink', { n: 2, m: { fac: 'pirate' } })], m: 1.6, fx: 'ledger' }));
    } else if (own === 'player') {
      s = `${strong} ${S.raid ? 'There are sails on the horizon, captain.' : 'Quiet, captain. I have written "quiet" in the book.'}`;
      const due = 40 + ISLES[id].lvl * 12;
      o.push({
        ic: 'coin',
        t: once('dues.' + id) ? "Today's dues are already in your pocket" : `Collect what the harbour owes (${money(due)})`,
        no: !!once('dues.' + id),
        f: () => {
          mark('dues.' + id);
          giveCoin(due);
        },
      });
      o.push(fund('Pay for walls and powder', 14));
    } else if (own === 'free') {
      s = `${strong} ${S.raid ? `${FAC[S.raid.fac].n} are on the water. If you have a sword, now would be a lovely time.` : 'We manage. Managing is most of it.'}`;
      o.push(fund('Give to the harbour fund', 9, 4));
      o.push(job('Is there anything I can do?', { n: 'Walk the watch', d: 'The watch is two people and a dog, and the dog has notes. Show your face at the camps.', s: [st('Clear six fighters off the roads', 'kill', { n: 6, m: { isl: id } })], m: 1.1, fx: 'free' }));
    } else if (own === 'choir') {
      s = 'We keep the hour here, though it is not ours. Sit. Breathe when I do.';
      o.push({
        ic: 'breath',
        t: 'Sing with them',
        f: () => {
          Snd.play('bell');
          gainBreath(100);
          heal(R.p, R.p.max * 0.5);
          if (!once('sing')) {
            mark('sing');
            rep('choir', 3);
            useXp('breath', 6);
          }
          toast('You come in late, and nobody minds. Breath full');
        },
      });
      o.push(fund('Leave something for the lamps', 6));
    } else {
      s = own === 'rival' ? `${G.rival.n} says you are to be told, quote, "nice try". I am only reading it out.` : 'If you are here to complain, there is a queue, and it is me.';
      o.push(job('Got work?', { n: 'Break the blockade', d: 'Ledger cutters are stopping every boat for "inspection". Inspect them back.', s: [st('Sink or board a Ledger ship', 'sink', { m: { fac: 'ledger' } })], m: 1.5, fx: 'pirate' }));
      o.push({ ic: 'bag', t: 'Show me what fell off a ship', f: () => store({ n: 'Fell off a ship', wander: 1, seed: 77, line: 'No receipts. If anybody asks, it was already like that.' }) });
    }
    const z = R.z,
      q = z.props && z.props.find(p => p.k === 'cell');
    if (q && q.who && !q.open && own !== 'player') {
      const c = price(90 + G.lvl * 22);
      o.push({ ic: 'lock', t: `What would it cost to let that one go? (${money(c)})`, no: G.coin < c, f: pay(c, () => PLAY.free(q, 1)) });
    }
    o.push(back);
    UI.talk({ n: e.n, t: `${FAC[own].n} of ${ISLES[id].n}`, look: e.look, s, o });

    function fund(t, v, r) {
      return {
        ic: 'guard',
        t: S.str >= 100 ? 'It could not be better defended' : `${t} (${money(wall)}): strength ${Math.round(S.str)} to ${Math.min(100, Math.round(S.str + v))}`,
        no: S.str >= 100 || G.coin < wall,
        f: pay(wall, () => {
          S.str = Math.min(100, S.str + v);
          S.dmg = Math.max(0, (S.dmg || 0) - 0.15);
          if (r) rep('free', r);
          Snd.play('anvil');
          toast(`${ISLES[id].n} stands at ${Math.round(S.str)}`);
        }),
      };
    }
  }
  /** Turn an offer into a job for the log, at most one of each a day. */
  function job(t, J) {
    const id = isl(),
      key = `job.o.${id}.${J.n.replace(/\W/g, '')}.${dayOf()}`,
      lv = Math.max(ISLES[id].lvl, G.lvl),
      got = G.quests[key] || G.done[key];
    return {
      ic: 'quest',
      t: got ? 'You already have work from me today' : t,
      no: !!got,
      f: () =>
        UI.talk({
          n: J.n,
          s: J.d,
          t: `${money(Math.round(J.m * (70 + lv * 18)))} on the day it is done`,
          o: [
            {
              t: 'I will do it',
              f: () => {
                G.done[key] = 1;
                startQuest(key, { n: J.n, k: 'job', isl: J.to || id, d: J.d, s: J.s, r: { xp: Math.round(J.m * (90 + lv * 26)), coin: Math.round(J.m * (70 + lv * 18)) } });
                if (J.fx) rep(J.fx, 6);
                if (J.on) J.on();
              },
            },
            { t: 'Not that' },
          ],
        }),
    };
  }

  /* ---------- strangers ---------- */
  /** What works on each captain, told by somebody who got away. */
  const SURVIVED = {
    crake: 'there is a load hanging off that crane. It does not care who is underneath.',
    tully: 'he cannot turn once he runs. Give him something hard to meet.',
    thrush: 'four lamps. She cannot bear all four of them alight.',
    brask: 'when he glows, burst a water butt next to him.',
    quince: 'the apples mend whoever gets to them first. Be the hungrier one.',
    vire: 'break all four mirrors, and he is only one man.',
    voss: 'light the braziers. She is a good deal slower off the ice.',
    quill: 'her seals stay where they fall. Knock one back into her.',
    reel: 'hit one of the big drums and he loses the beat. He HATES losing the beat.',
    halloway: 'the water is on her side. There is a plug in the middle. Pull it.',
    ringer: 'hit a fallen bell beside him and he loses count.',
    marrow: 'if the harpoon takes hold of you, dodge twice to tear it out. And when the white one comes through the fog, he forgets that you are there.',
    dice: 'count the number over the head. That is how many are coming. Then it is your turn.',
    holt: 'the plate is all in front. And his own guns do not care who is standing there.',
    nobody: 'they give you your own moves back. You know how those go. Parry them.',
  };
  function hint(b) {
    const B = BOSS[b],
      t = SURVIVED[b];
    if (t) return t;
    const D = B.ph && B.ph.length > 1 ? `it is not over the first time ${B.n.split(' ')[0]} goes down on one knee. There are ${B.ph.length} fights in there.` : 'keep moving.';
    return D;
  }
  /** Somebody nobody knows: a chart, a fight, a story, or a berth to pay for. The same person says the same thing all day. */
  function stranger(e) {
    const id = isl(),
      k = ['chart', 'brag', 'tale', 'ferry'][(e.stock + e.stranger) % 4],
      key = 'str.' + id + e.stock,
      bye = { t: 'Enjoy your drink' };
    if (once(key)) return say(e, rnd.pick(['We have spoken. It was nice. Do not ruin it.', 'Still here. Still drinking.', 'Go on, then.']));
    if (k === 'chart') {
      const c = price(40 + G.lvl * 10);
      UI.talk({
        n: e.n,
        look: e.look,
        s: 'I had a map. I still have a map, what I do not have is a boat, or knees. Yours for the price of forgetting where you got it.',
        o: [{ ic: 'map', t: `Buy the map (${money(c)})`, no: G.coin < c, f: pay(c, () => (mark(key), UI.talk({ n: e.n, look: e.look, s: tip(id), o: [{ t: 'Pleasure' }] }))) }, bye],
      });
    } else if (k === 'brag') {
      const b = Math.round((30 + G.lvl * 9) / 5) * 5;
      UI.talk({
        n: e.n,
        look: e.look,
        s: 'You are smaller than your poster. Everybody says so. I say so LOUDEST.',
        o: [
          {
            ic: 'fists',
            t: `Say it again, for ${money(b)}. Fists only.`,
            no: G.coin < b,
            f: () => {
              mark(key);
              G.coin -= b;
              PLAY.brawl([e].concat(R.ents.filter(q => q.stranger && q !== e).slice(0, 2)), {
                n: 'A frank exchange of views',
                win: () => {
                  giveCoin((b * 2) / coinMul());
                  rep('pirate', 3);
                  crewReact('fight', 4);
                },
              });
            },
          },
          {
            t: 'I am. It is the hat.',
            f: () => {
              mark(key);
              say(e, 'Ha! Sit down, sit down.');
              rep('free', 1);
            },
          },
        ],
      });
    } else if (k === 'tale') {
      const L = Object.keys(BOSS).filter(b => BOSS[b].isl && !bossRec(b).beat).sort((a, b) => BOSS[a].lvl - BOSS[b].lvl),
        b = L[0];
      UI.talk({
        n: e.n,
        look: e.look,
        s: b
          ? `I fought ${BOSS[b].n} once. On ${ISLES[BOSS[b].isl] ? ISLES[BOSS[b].isl].n : 'the water'}. Well, I was present. Listen: ${hint(b)}`
          : 'You have beaten everybody I was going to warn you about. This is very awkward.',
        o: [
          {
            t: 'I will remember that',
            f: () => {
              mark(key);
              giveXp(15 + G.lvl * 5);
            },
          },
        ],
      });
    } else {
      const to = RNG(e.stock).pick(mainIsl.filter(i => i !== id && i !== 'toll'));
      UI.talk({
        n: e.n,
        look: e.look,
        s: `I need to be on ${ISLES[to].n} and I need nobody to write it down. I am quiet, I do not eat much, and I pay when my boots are dry.`,
        o: [
          Object.assign(
            job('Offer a berth', {
              n: `Passage to ${ISLES[to].n}`,
              d: `One quiet passenger for ${ISLES[to].n}. No questions, a few glances.`,
              to,
              s: [st(`Land your passenger on ${ISLES[to].n}`, 'ashore', { m: { isl: to }, go: to })],
              m: 1.3,
              on: () => {
                mark(key);
                say(e, 'I will be on the deck. You will not notice me.');
                e.goal = { x: R.z.doorX, y: R.z.exitY - 4 };
                e.leaving = 1;
                if (e.seat) e.seat.who = null;
              },
            }),
            { ic: 'ship' },
          ),
          bye,
        ],
      });
    }
  }
  /** The back room of Gloamharbour: goods with a past, papers with a future, and a parcel nobody mentions. */
  function fence(e) {
    const c = Math.max(60, Math.round((G.bounty * 0.1) / 10) * 10),
      to = RNG(strHash('run' + dayOf()) ^ G.seed).pick(mainIsl.filter(i => G.isl[i].own === 'ledger' && i !== 'toll').concat('paperwick'));
    UI.talk({
      n: e.n,
      t: `You have ${money(G.coin)}`,
      look: e.look,
      s: 'You were never here. I was never here. This is a cupboard.',
      o: [
        { ic: 'bag', t: 'What have you got?', f: () => store({ n: 'The cupboard', wander: 1, seed: 313, line: 'All of it honestly come by, by somebody, at some point.' }) },
        Object.assign(
          job('Anything that needs moving?', {
            n: 'A parcel for nobody',
            d: `Take it to ${ISLES[to].n}. Do not shake it. Do not sing to it. If a cutter stops you, it is cheese.`,
            to,
            s: [st(`Carry the parcel to ${ISLES[to].n}`, 'ashore', { m: { isl: to }, go: to })],
            m: 2,
            on: () => {
              G.heat = Math.min(100, G.heat + 18);
              crewReact('greed', 2);
            },
          }),
          { ic: 'chest' },
        ),
        G.bounty > 500 && {
          ic: 'price',
          t: `New papers (${money(c)}): the Ledger loses track of a quarter of your price`,
          no: G.coin < c || !!once('papers'),
          f: pay(c, () => {
            mark('papers');
            G.bounty = Math.round((G.bounty * 0.75) / 10) * 10;
            G.heat = 0;
            Snd.play('page');
            toast(`According to these you are a goat farmer. Your price is ${fmt(G.bounty)}`);
          }),
        },
        back,
      ].filter(Boolean),
    });
  }
  /** The shipwright's yard. */
  function yard() {
    const s = G.ship,
      T_ = myShipStat(),
      c = UI.repCost(),
      hurt = s.hp < T_.hp - 1,
      i = JOBS.indexOf('shipwright'),
      d = npcDef(isl(), i);
    UI.talk({
      n: d.n,
      t: `Shipwright. The ${s.name}: hull ${Math.round(s.hp)} of ${Math.round(T_.hp)}. You have ${money(G.coin)}.`,
      look: d.look,
      s: hurt ? 'What did you DO to her? No. Do not tell me. Tell me slowly.' : 'She is sound. She could be better. They can always be better.',
      o: [
        hurt && {
          ic: 'heart',
          t: `Repair her (${money(c)})`,
          no: G.coin < c,
          f: pay(c, () => {
            s.hp = T_.hp;
            Snd.play('anvil');
            toast(`The ${s.name} is whole again`);
          }),
        },
        { ic: 'ship', t: 'Show me what can be improved', f: () => UI.menu('ship') },
        !once('yard.' + isl()) && {
          ic: 'eye',
          t: 'What would you do with her?',
          f: () => {
            mark('yard.' + isl());
            const up = Object.keys(UPG).sort((a, b) => (s.up[a] | 0) - (s.up[b] | 0))[0];
            UI.talk({ n: d.n, look: d.look, s: `${UPG[up].n}, before anything else. ${UPG[up].d} And stop letting people paint her at night.`, o: [{ t: 'Noted' }] });
          },
        },
        back,
      ].filter(Boolean),
    });
  }
  return { pay, once, mark, money, inn, bed, sleep, store, forge, clinic, office, stranger, fence, yard, tip, job, eat, worth, part, isl };
})();
