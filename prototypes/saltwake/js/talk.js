/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake talk: what people say when they are not selling you anything. First words by trade, then whatever is on their mind:
   the weather, the hour, whose flag is up, who you have beaten, what you are wearing. Nobody says the same thing twice running. */
'use strict';
const TALK = (() => {
  /** The first words of somebody new, once an island has been introduced. */
  const FIRST = {
    merchant: ['You look like somebody who is about to need rope. Everybody is, sooner or later.', 'New face, old boots. I sell boots.'],
    keeper: ['Come in, come in. Wipe your feet. Now wipe them properly.', 'If it is on a shelf, it is for sale. If it is on the floor, that is a customer.'],
    smith: ['Put it on the anvil and let me see how badly you treat it.', 'I do not need your name. I will know you by the notches in your edge.'],
    fisher: ['Shh. ...No, go on. It has already seen you.', 'Sit, if you can sit quietly. Hardly anyone can.'],
    porter: ['Left, left, LEFT. Oh. You are not on the other end.', 'If you want work, lift something. If you want a rest, so do I.'],
    tailor: ['Stand still. Shoulders down. Hm. No, that can be saved.', 'I measure everybody who walks past. I am sorry. You are a forty-two.'],
    doctor: ['Sit. Where does it hurt? Everywhere, then. That will be quicker.', 'I can tell how people fight by which leg they limp on.'],
    gossip: ['There you are! I have told everybody about you already. I hope some of it is true.', 'You came in on the tide with one boot and no luggage. I have a window.'],
    child: ['Are you the one who washed up? Did a fish bite you? Did you bite IT?', 'I can hold my breath for a hundred. Count. No, FASTER.'],
    elder: ['You have the look of a question. Sit, and let it come to you.', 'I have met four like you. One of them came back.'],
    sailor: ['Which ship? Never heard of her. Good. It is the famous ones that sink.', 'The sea is that way. I check every morning.'],
    master: ['You stand like a door that somebody left open.', 'Draw. Too slow. We will talk when your hand is quicker than your mouth.'],
    barkeep: ['Sit anywhere that is dry. What are you running from? No, do not tell me. What are you drinking?', 'The first one is on the house. Not this house.'],
    shipwright: ['I heard you come in. The ship, I mean. She is asking for help in about four places.', 'Give me wood, pitch and a week, and I will give you a reason to leave.'],
  };
  /** Nothing in particular. */
  const JOB = {
    fisher: ['The fish are deeper this year. Smarter, too.', 'I caught a boot. The boot was occupied.', 'Two small pulls, and then an honest one. Wait for the honest one.', 'Cast where the water looks bored.', 'The big ones come up in the rain. So do I, but nobody cooks me.'],
    porter: ['Mind your back! Mind MY back!', 'If it is heavy it is for the captain. If it is light it is for show.', 'Forty steps down to the dock and forty-one back. I have never found out why.', 'That crate hummed. I put it down. I have not picked it up again.', 'Everybody weighs what they take. Nobody weighs what it costs.'],
    tailor: ['That coat has been in a fight, and lost.', 'I could take that in. Or out. Or away.', 'Stripes say sailor. Fur says captain. Gloves say you have something to hide.', 'Be somebody else for a morning. It is cheaper than running.', 'Change enough of it, and even the Ledger has to look twice.'],
    doctor: ['Rest, fluids, and stop being stabbed.', 'You have the pulse of a church bell. I mean that literally.', 'One supper before a fight is worth two bandages after it.', 'If the edges of things go grey, STOP HITTING PEOPLE.', 'Boiled water, clean cloth, and somebody to say it will be all right. That is most of medicine.'],
    gossip: ['I never repeat gossip, so listen carefully.', 'You did not hear this from me.', 'There is somebody in the corner of the tavern, late, who buys what nobody should be selling.', 'Somebody has been at the strongbox. Everybody says it was somebody else.', 'I know three things about you that you have not done yet.'],
    child: ['Are you a REAL pirate?', 'I am going to be a captain. Or a crab.', 'My sword is a stick, but it is a GOOD stick.', 'I gave a coin to the well and it said thank you. It DID.', 'Do the spinning thing. DO the spinning thing.', 'I am not scared of the dark. I am scared of what is IN it. That is different.'],
    elder: ['Everything here has already happened once.', 'The tide used to come when it was called.', 'There were twelve bells, once. Count them now. Slowly.', 'When I was small the islands were further apart. Or my legs were shorter.', 'Bravery is mostly being too busy to think about it.'],
    sailor: ['Fire sideways. Guns do not point forward, whatever the songs say.', 'Chain shot for sails, grape for crews, round for spite.', 'If the gulls go quiet, turn round.', 'Look in the lee, where the water is flat. That is where they hide.', 'Never race a ship with more sails than sense. You will win, and then you are alone with her.'],
    merchant: ['Everything has a price. That one has two.', 'If you break it you have bought it. If you look at it for long enough, likewise.', 'Bring me what you do not swing. I will find somebody who will.', 'The tide brings things in, and I put a number on them. It is a quiet life.'],
    smith: ['A blade is a promise with an edge.', 'Hold it by the end that is not on fire.', 'Three good blows is all it takes. The trick is that they have to be yours.', 'Steel remembers. That is why it is so bad-tempered.', 'You can always tell a captain’s blade. Spotless, and rude.'],
    master: ['Wanting is not a stance. Show me your feet.', 'You drop your left shoulder when you are about to be clever.', 'Block late and it becomes a parry. Block early and it becomes a habit.', 'Everybody swings before they are hit. Swing just after they miss.', 'There are three ways to breathe. I know one and a half of them.'],
    barkeep: ['Everyone tells me everything. I have stopped minding, and started writing it down.', 'We water nothing. The rain does that for us.', 'The chair by the fire is taken. It has been for nine years.', 'Somebody asked for you by name. I gave them a different one.', 'The dice are on the table. Your money can be, too.'],
    shipwright: ['She will hold. If she does not, you will be the first to know.', 'A boat is a hole in the water that you are fond of.', 'Mend the hull before you paint her. Nobody ever does.', 'She pulls left because YOU pull left.', 'Copper below, iron above, and luck where you cannot reach.'],
    keeper: ['Look with your eyes. That one bites.', 'We are open until nine. After nine we are open quietly.', 'You may try it on. You may not try it out.', 'That has been in the window since before the window.', 'A lady bought six of those and asked me not to say a word. So I did not say a word.'],
  };
  const WX = {
    rain: ['Rain. The barrels will be pleased.', 'Stand under there and you only get half of it.'],
    storm: ['Get inside! It takes the hats first, and then it takes people.', 'That is not thunder. Thunder stops.'],
    fog: ['In fog like this you keep your lamp lit and your mouth shut.', 'My neighbour walked into the sea in fog like this. Twice.'],
    snow: ['It is only snow. It is only cold. It is only the end of my nose.', 'If it stops snowing, that is when I shall worry.'],
    ash: ['Do not breathe in the big bits.', 'Ash on the washing again.'],
    heat: ['Too hot to lie. Ask me anything.', 'I have been standing in this shadow since Tuesday.'],
    wind: ['Hold on to your hat. It has been lovely knowing it.', 'A wind like this one has somewhere to be.'],
  };
  const OWN = {
    ledger: ['It is all counted now. They counted my chickens. They counted my SPOONS.', 'Smile when the grey coats go by. No. Less than that.', 'I signed something. I do not know what. It had a very nice border.'],
    pirate: ['The captain takes a third. It used to be half, so we say thank you.', 'Keep your head down. It is how mine is still on.', 'You learn to hear them coming. They sing, and they do not know the words.'],
    choir: ['They sing at six, and at noon, and at six. You stop hearing it. That is the part I do not like.', 'The Choir says that nothing ends. I would like it if some things did.'],
    free: ['Nobody owns us. You would not believe what that costs.', 'We voted on it. We vote on everything. It takes for EVER.'],
    player: ['People have started painting your flag on their doors. Some of them can even paint.', 'My daughter plays at being you. She wins every time.', 'You should come by when nothing is wrong. We have a very nice Thursday.'],
  };
  /* what people say to things no tailor sells (js/deeds.js WEAR) */
  const RARE_ = {
    coral: ['Is that GROWING? It looks as though it is still growing.', 'My aunt had one of those in a bowl. She did not wear it. She was a careful woman.'],
    lamp: ['You have left your lamp on. ...No, leave it. It is rather nice.', 'Can you look the other way while you talk to me? Thank you. My eyes.'],
    laurel: ['Laurels! What did you win? ...All of it?', 'I have cooked with those leaves. I am only saying, if you are ever stuck.'],
    daisy: ['Who made you the daisy chain? ...A SHEEP?', 'You cannot be as bad as the posters say. Not with daisies on.'],
    crown: ['I know the carpenter who made that. It was a joke. You have rather spoiled it by looking good.', 'Do I bow? I have a bad back. I could nod.'],
    gull: ['There is a gull on your shoulder. ...You know about the gull? Good.', 'It is looking at my lunch. Your bird is looking at my LUNCH.'],
    light: ['There is something bright going round your head. I would not swat it.', 'I heard it too, the humming. It was coming from you.'],
    storm: ['Your cape is blowing. There is no wind. I only mention it.', 'Every time you walk past, my washing comes off the line.'],
    admiral: ['Are we being inspected? Nobody told us we were being inspected.', 'I stood up when you came round the corner. I do not know why. My knees did it.'],
    cap: ['That is Crake’s cap. You are not going to start with the fees, are you?', 'Under that cap I keep wanting to show you my papers.'],
    horns: ['Do you take the horns off to sleep? ...I see. On your back, then.', 'Every sheep on the island is staring at you. I think one of them saluted.'],
    shade: ['I will say it as a friend: that is a lampshade.', 'When you are finished with it, my reading lamp has been without one for years.'],
    bell: ['Could you not nod? It goes right through me.', 'What time is it? ...No, no. Do not strike it. I will find a clock.'],
    mask: ['Please do not look at me with that on.', 'I dreamed about that face. It asked me the way, and I told it. I am sorry if that was wrong.'],
  };
  /** Things on somebody's mind, each with what must be true: [key, line]. */
  function thoughts(d) {
    const D = ISLES[d.isl],
      st = G.isl[d.isl],
      bo = D.boss,
      rec = bo && G.boss[bo],
      N = bo && BOSS[bo].n,
      hr = hourOf(),
      W = wxK(),
      L = G.look,
      p = R.p,
      out = [],
      add = (k, ...s) => s.forEach((q, i) => out.push([k + i, q]));
    if (WX[W] && R.wxAmt > 0.4) add('wx', ...WX[W]);
    if (OWN[st.own]) add('own', ...OWN[st.own]);
    if (hr >= 22 || hr < 4.5) add('late', 'You are up late. So am I. We shall say nothing about it.', 'Everything is louder at night, have you noticed? Except for the bells.');
    else if (hr < 7.5) add('early', 'Up early! Either you have a plan, or you have a conscience.');
    if (st.dmg > 0.3) add('dmg', 'We are still finding roof tiles in the well.', 'The noise is the worst of it. After that it is only mending.');
    if (rec && rec.beat) {
      add('beat', `So you are the one who beat ${N}. I had a whole speech for this. ...Thank you.`, `It is strange, with ${N} gone. I slept. All night, I mean.`);
      if (rec.fate === 'spare') add('mercy', `You let ${N} walk away. I would not have. I have thought about it a good deal since.`);
    } else if (rec && rec.lost) add('lost', `${N} did that to you? You ought to see what the last one looked like.`);
    else if (bo) add('boss', `${N}? We do not say that name after dark.`);
    if (FINDS.whole(d.isl)) add('whole', 'You have seen more of this island than I have, and I live here.', 'What is in the cave? ...No. Do not tell me. I like not knowing.', 'A tenth off, for you, everywhere. Forty years I have lived here. I pay the full price.');
    if (p.hp < p.max * 0.4) add('hurt', 'You are bleeding. I only mention it because of the step.');
    if (G.coin > 6000) add('rich', 'You jingle when you walk. I would see to that before Gloamharbour.');
    if (G.bounty > 60000) add('poster', `${fmt(G.bounty)} coin! I could buy the island. I would not. But I could.`);
    else if (G.bounty > 1200) add('poster', 'There is a drawing of you on the board. They have been kind about the chin.');
    if (G.heat > 45) add('heat', L.hair === 'bald' ? 'Two men in grey were asking after a bald stranger. I said curls.' : 'Two men in grey were asking after somebody with your hair exactly. I said bald.', 'Change your coat. I mean it kindly.');
    if (G.shard) add('shard', `They say there is a ${SHARDS[G.shard].n} in you. Does it hurt? ...Does it hurt US?`, 'My nephew says it is your eyes that glow. I said hands. There is a coin on it.');
    if (G.crew.length) {
      const w = G.crew[(d.i + dayOf()) % G.crew.length],
        c = !w.away && (CREW[w.id] || w.def);
      if (c) add('crew' + c.n, `Is that one yours? ${c.n}? They looked bigger from the harbour wall.`, `Your ${c.n} was in before you. They PAID. I was not ready for it.`);
    }
    if (/captain|tricorn/.test(L.hat)) add('hat', 'That is a captain’s hat. I hope there is a ship that goes with it.');
    if (L.cape && L.cape !== 'none' && L.capeK !== 'storm') add('cape', 'The cape is a good idea. Somebody ought to have had it sooner.');
    for (const k in RARE_) if (DEEDS.worn(L, k)) add('rare' + k, ...RARE_[k]);
    if (hasAcc(L, 'eyepatch')) add('patch', 'Does the patch help? Sorry. Does it come off? SORRY.');
    if (G.rival && G.rival.met) add('rival', `${G.rival.n} was in, asking if you had got any taller.`);
    const did = DEEDS.talk(d.i);
    if (did) out.push(did);
    if (G.st.big > 0 && d.job === 'fisher') add('fish', 'That fish of yours. I have told people it was smaller. For your own good.');
    return out;
  }
  let N = 0;
  /** Something to say to somebody met before. Half the time it is what is on their mind; it is said once in a day by anybody. */
  function small(d) {
    const T = thoughts(d).filter(([k]) => !G.done[`say.${k}@${dayOf()}`]);
    if (T.length && rnd() < 0.62) {
      const [k, s] = rnd.pick(T);
      G.done[`say.${k}@${dayOf()}`] = 1;
      return s;
    }
    const L = (d.job === 'local' ? LOCAL[d.isl] && LOCAL[d.isl].l : JOB[d.job]) || ['Fair tide.'],
      m = npcMem(d.k);
    // each of them works through what they have to say, in their own order
    m.said = ((m.said === undefined ? strHash(d.k) % L.length : m.said) + 1) % L.length;
    return L[m.said];
  }
  /** Somebody new: the first on an island speaks for all of it, the others speak for themselves. */
  function first(d) {
    const D = ISLES[d.isl];
    if (!G.done['hi.' + d.isl]) {
      G.done['hi.' + d.isl] = 1;
      return {
        cheery: `Welcome to ${D.n}! ${D.cul}`,
        gruff: `${D.n}. ${D.cul} That is the tour.`,
        timid: `Oh! Hello. This is ${D.n}. ${D.cul}`,
        nosy: `New face! ${D.cul} Now, who are YOU?`,
        proud: `You stand in ${D.n}. ${D.cul}`,
      }[d.trait];
    }
    const L = FIRST[d.job];
    return L ? L[strHash(d.k) % L.length] : small(d);
  }

  /* ---------- overheard ---------- */
  const PAIRS = [
    ['Wind is turning.', 'It does that.'],
    ['Seen the tide lately?', 'Which one?'],
    ['Did you lock the door?', 'We have a door?'],
    ['Is that new?', 'It is old. I washed it.'],
    ['You are standing on my rope.', 'I am holding it down for you.'],
    ['What is that smell?', 'Progress.'],
    ['I had a dream about you.', 'Was I any help?'],
    ['How is your mother?', 'Winning.'],
    ['I counted the gulls.', 'And?'],
    ['One of these days.', 'You always say that.'],
    ['Do you hear humming?', 'I try not to.'],
    ['Lend me a coin.', 'I lent you one. You said it was lucky.'],
    ['Your shirt is on backwards.', 'So is the day.'],
    ['I nearly bought a boat.', 'I nearly saw it sink.'],
  ];
  const DAY = [['Busy?', 'Do I look busy?'], ['Rain later.', 'You said that yesterday.'], ['Is it noon yet?', 'It has been noon for hours.'], ['You are late.', 'You are early. Again.']];
  const NIGHT = [['Late, for you.', 'Late for everybody.'], ['One more?', 'It has always been one more.'], ['Look at those stars.', 'I am looking at my feet.'], ['Walk me home?', 'You live next door.']];
  const WET = [['Lovely weather.', 'For ducks.'], ['Is your roof still up?', 'Parts of it.'], ['I am wet through.', 'Through to what?']];
  const FRIEND = [
    ['Drinks later?', 'Drinks now?'],
    ['You look tired.', 'You look worse.'],
    ['Save me a seat tonight.', 'I always do.'],
    ['Remember the goat?', 'We said we would NEVER talk about the goat.'],
    ['You are quiet.', 'You were talking.'],
  ];
  const FOE = f => [
    ['You still owe me a ladder.', 'It was MY ladder.'],
    ['Your ' + f + ' is watery.', 'Your face is watery.'],
    ['I saw that.', 'You were meant to.'],
    ['Nice hat.', 'Take that back.'],
    ['After you.', 'No. After YOU.'],
  ];
  /** Two people passing the time: what the first says and what the second makes of it. */
  function pair(a, b) {
    const L = a.d.foe === b.d.i ? FOE(ISLES[a.isl].food) : a.d.friend === b.d.i ? FRIEND : PAIRS.concat(foulWx() ? WET.concat(WET) : [], isNight() ? NIGHT : DAY);
    // the same few words are never the next few words
    let i = rnd.i(0, L.length - 1);
    if (L[i][0] === N) i = (i + 1) % L.length;
    N = L[i][0];
    return L[i];
  }
  return { first, small, pair, thoughts, JOB, FIRST };
})();
