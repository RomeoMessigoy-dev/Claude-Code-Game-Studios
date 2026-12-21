// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does living the week feel like a living football world that keeps producing stories?
// Date: 2026-12-21
// Beefs: named players who pick a fight with you. A beef starts from something real (a rival who
// does not rate you, a teammate after your minutes, a defender you embarrassed, a red-card tackle,
// banter that went too far, an ex-teammate after you left), heats up through digs, posts and
// clashes on the pitch, and ends when it cools off or one of you reaches out. Heat 0-100:
// under 35 is tension, under 70 a beef, 70 and over all-out war.
'use strict';

const Beefs = (() => {
  const { clamp, ri, chance, pick } = Core;

  function st() { if (!S.beefs) S.beefs = { list: {}, ended: [] }; return S.beefs; }
  const nm = p => p.fn + ' ' + p.ln;
  const fill = (s, o) => Core.fill(s, o);
  const hot = p => ['Temperamental', 'Showman', 'Mercenary', 'Ambitious'].includes(p.pers);
  /** The stage a heat value reads as. */
  function stage(h) { return h >= 70 ? 'All-out war' : h >= 35 ? 'Beef' : 'Tension'; }
  /** Active beefs with their players, hottest first. */
  function list() {
    const s = st();
    return Object.values(s.list).map(b => ({ b, p: S.players[b.id] })).filter(x => x.p && !x.p.ret)
      .map(x => Object.assign(x, { stage: stage(x.b.heat), mate: !!(S.user && x.p.club === S.user.club) })).sort((a, b) => b.b.heat - a.b.heat);
  }
  /** Heat of a beef with this player id, or 0. */
  function heatWith(id) { const b = st().list[id]; return b ? b.heat : 0; }
  function log(b, text, d) { b.log.unshift({ day: S.day, text, d: d || 0 }); if (b.log.length > 8) b.log.length = 8; }
  function heat(b, d, why) {
    const before = stage(b.heat);
    b.heat = clamp(Math.round(b.heat + d), 0, 100);
    if (why) log(b, why, d);
    const after = stage(b.heat), p = S.players[b.id];
    if (p && d > 0 && after !== before) Media.news({ type: 'gossip', cred: 'confirmed', outlet: 'touch', head: after === 'All-out war' ? `${S.user.ln} v ${p.ln} is now all-out war` : `${S.user.ln} and ${p.ln}: this is a proper beef now`, body: why || '', tags: ['user', 'beef'] });
    return b;
  }
  function post(p, text) {
    if (!S.social || !S.social.feed) return;
    S.social.feed.unshift({ id: Core.uid('f'), who: nm(p), whoId: p.id, kind: 'star', text, likes: ri(8000, 400000), liked: false });
    if (S.social.feed.length > 20) S.social.feed.length = 20;
  }

  // ---------------- lines (rotated by Fresh) ----------------
  const CAUSE = {
    rival: ['{p} has never rated {u}, and now he says it every chance he gets', '{p} laughs off a question about {u}: "Who?"'],
    minutes: ['{p} is furious that {u} took his place in the team', '{p} tells friends {u} is the manager\u2019s pet'],
    embarrassed: ['{p} did not enjoy being turned inside out by {u}', '{p} squares up to {u} after the final whistle'],
    tackle: ['{p} is still angry about that challenge', '{p}: "He went in to hurt me. I won\u2019t forget it."'],
    banter: ['Online banter between {u} and {p} turns nasty', '{p} replies to {u}\u2019s post with a clown emoji'],
    former: ['{p} says {u} "forgot where he came from" after leaving', '{p} on his old teammate {u}: "He only cared about himself."'],
    spotlight: ['{p} is tired of hearing about {u}', '{p} says {u} gets "too much credit for too little"'],
    faceoff: ['{p} and {u} went nose to nose on the pitch, and it is not over', '{p} after the face-off with {u}: "He wants to get in my face? Fine."'],
  };
  const DISS = [
    '{p} posts a highlight of himself skinning {u}. Caption: "Light work."',
    '{p} on a podcast: "{u}? Average. Nice boots, though."',
    '{p} unfollows {u} and makes sure everyone notices',
    '{p} mocks {u}\u2019s celebration in training and posts the video',
    '{p}: "I\u2019ve got nothing against {u}. I just don\u2019t think about him at all."',
    '{p} likes a fan post calling {u} a fraud',
    '{p} says {u} "dives more than he dribbles"',
    '{p} wears a T-shirt with {u}\u2019s worst miss on it to training',
  ];
  const MATE = [
    '{p} refuses to pass to {u} in a training game',
    '{p} and {u} have to be pulled apart in training',
    '{p} sits as far from {u} as possible on the team bus',
    '{p} tells the press the dressing room "isn\u2019t about one player"',
  ];
  const CLAP = ['{u} fires back at {p}: "Check the scoreboard."', '{u} posts {p}\u2019s worst miss with a crying-laughing emoji', '{u}: "I don\u2019t reply to fans. Oh wait, {p} is a player?"', '{u} answers {p} with a single trophy emoji'];
  const GRUDGE = ['Grudge match: {u} v {p}', 'All eyes on {u} and {p} tomorrow', '{p} promises {u} "a long afternoon"'];
  const AFTER_WIN = ['{u} wins round one against {p}', '{p} storms off without shaking hands with {u}', '{u} shushes {p} at the final whistle'];
  const AFTER_LOSE = ['{p} gloats over {u}: "Told you."', '{p} waves goodbye to {u} as he trudges off', '{p}: "He talks. I win."'];
  const SCUFFLE = ['{u} and {p} square up in the {m}th minute', 'Handbags! {u} and {p} go head to head', '{p} shoves {u} after a challenge, both players booked'];
  const SQUASH = ['{u} and {p} bury the hatchet', '{u} and {p} hug it out after a private chat', '{p}: "We talked. It\u2019s done. Respect to him."'];
  const COOL = ['The {u} and {p} feud has gone quiet', '{p} no longer talks about {u}'];

  /** Start a beef with a player if there is room. Returns the record or null. */
  function start(p, cause, extra) {
    const s = st(), u = S.user;
    if (!p || p.ret || s.list[p.id] || Object.keys(s.list).length >= T.beefMax) return null;
    if (s.ended.some(e => e.id === p.id && S.day - e.day < 120)) return null; // a squashed beef stays squashed for a while
    const b = { id: p.id, cause, heat: 22 + ri(0, 14) + (hot(p) ? 8 : 0), since: S.day, log: [], acted: -1, met: 0, won: 0, lost: 0 };
    s.list[p.id] = b;
    const o = { p: nm(p), u: u.ln };
    const why = fill(Fresh.line('bf-cause-' + cause, CAUSE[cause] || CAUSE.spotlight), o);
    log(b, why + (extra ? ' (' + extra + ')' : ''), b.heat);
    Media.news({ type: 'gossip', cred: 'confirmed', outlet: 'touch', head: why, body: `${nm(p)} (${S.clubs[p.club] ? S.clubs[p.club].name : 'no club'}) has a problem with you. How you answer decides where it goes.`, tags: ['user', 'beef'] });
    if (chance(0.5)) post(p, why.replace(/^[^:]*: /, '').replace(/^"|"$/g, ''));
    Inbox.add({ from: 'Your agent', subj: `${p.ln} has started beef with you`, body: `${why}. You can answer now, or later from Relationships, Beefs.`, important: 1,
      choices: [{ label: 'Clap back', act: 'beefAct', args: { id: p.id, k: 'clap' } }, { label: 'Rise above it', act: 'beefAct', args: { id: p.id, k: 'ignore' } }, { label: 'Reach out privately', act: 'beefAct', args: { id: p.id, k: 'reach' } }], expires: S.day + 5 });
    if (p.club === u.club) Life.relChange(p.id, -12, 'Beef: ' + why);
    return b;
  }
  function end(b, how) {
    const s = st(), p = S.players[b.id];
    delete s.list[b.id];
    s.ended.unshift({ id: b.id, day: S.day, how, name: p ? nm(p) : '?', since: b.since, won: b.won, lost: b.lost });
    if (s.ended.length > 12) s.ended.length = 12;
    if (!p) return;
    const o = { p: nm(p), u: S.user.ln };
    Media.news({ type: 'gossip', cred: 'confirmed', outlet: how === 'squashed' ? 'ledger' : 'touch', head: how === 'conceded' ? `${o.p} and ${o.u}: beef over, and ${o.u} won it` : fill(Fresh.line(how === 'squashed' ? 'bf-squash' : 'bf-cool', how === 'squashed' ? SQUASH : COOL), o), tags: ['user', 'beef'] });
    if (how === 'squashed' && p.club === S.user.club) Life.relChange(p.id, 15, 'Squashed the beef');
  }

  /** Your answer to a beef: clap back, rise above it, or reach out. One answer per beef per day. */
  Acts.beefAct = a => {
    const s = st(), u = S.user, b = s.list[a.id], p = S.players[a.id];
    if (!b || !p) return 'That beef is already over.';
    if (b.acted === S.day) return 'You already answered him today.';
    b.acted = S.day;
    const o = { p: p.ln, u: u.ln };
    if (a.k === 'clap') {
      const t = fill(Fresh.line('bf-clap', CLAP), o);
      u.fans = clamp(u.fans + 3, 0, 100); u.fame = clamp(u.fame + 0.4, 0, 100); u.morale = clamp(u.morale + 2, 0, 100);
      heat(b, 12, 'You clapped back');
      Media.news({ type: 'gossip', cred: 'confirmed', outlet: 'touch', head: t, tags: ['user', 'beef'] });
      if (S.social && S.social.followers) Object.keys(S.social.followers).forEach(k => { S.social.followers[k] = Math.round(S.social.followers[k] * 1.01 + 150); });
      if (chance(0.12 + (10 - (u.pers.media || 10)) * 0.02 + (b.heat >= 70 ? 0.12 : 0))) { Media.controversy({ kind: 'social', title: 'Online feud', cause: `${u.ln} and ${p.ln} trade insults online`, sev: b.heat >= 70 ? 2 : 1, truth: true }); return 'The fans love it. The papers love it more: it is a story now.'; }
      return 'The fans love it. He will not let it go.';
    }
    if (a.k === 'ignore') {
      u.rep += 1; heat(b, -8, 'You rose above it');
      if (b.heat <= 5) { end(b, 'cooled'); return 'Nothing to fight with. It fizzles out.'; }
      return 'No reply. It takes two to keep a beef going.';
    }
    if (a.k === 'reach') {
      const mate = p.club === u.club;
      const ok = clamp(T.beefReachBase + ((u.pers.leadership || 10) + (u.pers.media || 10) - 20) / 50 - b.heat / 300 + (mate ? 0.15 : 0) - (hot(p) ? 0.08 : 0) + b.won * 0.04 + (b.tried || 0) * 0.05, 0.08, 0.9);
      if (chance(ok)) { end(b, 'squashed'); u.rep += 2; return 'A long talk. Handshake. It is over.'; }
      b.tried = (b.tried || 0) + 1; heat(b, 2, 'He left your message on read');
      return 'He left you on read.';
    }
    return '';
  };

  /** Weekly: new beefs from what happened, digs and posts from the ones running, beefs cooling off. */
  function weekly() {
    const u = S.user, s = st(); if (!u || !u.club || u.youth) return;
    // running beefs: escalate or cool
    list().forEach(({ b, p, mate }) => {
      const age = S.day - b.since;
      if (age > 7 && chance(clamp(0.24 + b.heat / 400 - (age > 180 ? 0.12 : 0), 0.05, 0.6))) {
        const o = { p: nm(p), u: u.ln };
        const t = fill(Fresh.line(mate ? 'bf-mate' : 'bf-diss', mate ? MATE : DISS), o);
        Media.news({ type: 'gossip', cred: 'confirmed', outlet: 'touch', head: t, tags: ['user', 'beef'] });
        if (!mate && chance(0.6)) post(p, t.replace(new RegExp('^' + nm(p) + ' '), ''));
        heat(b, ri(3, 8), t);
        if (mate) { Life.relChange(p.id, -4, 'The beef goes on'); if (b.heat >= 70 && Fresh.once('bf-mgr-' + p.id, 60)) { Life.memo('manager', -2, 'Your feud with ' + p.ln + ' is hurting the dressing room'); Inbox.add({ from: S.clubs[u.club].mgr.name, subj: 'This feud stops now', body: `You and ${p.ln} are dividing my dressing room. Shake hands, or I start fining people.`, important: 1, choices: [{ label: 'Shake hands with him', act: 'beefAct', args: { id: p.id, k: 'reach' } }, { label: 'Say nothing', act: 'beefAct', args: { id: p.id, k: 'ignore' } }], expires: S.day + 4 }); } }
        u.morale = clamp(u.morale - (b.heat >= 70 ? 2 : 1), 0, 100);
      } else heat(b, -(4 + (S.day - (b.lastMet || b.since) > 60 ? 3 : 0) + (age > 180 ? 3 : 0)), null);
      if (b.heat <= 4) end(b, 'cooled');
      else if (b.won >= 3 && b.won >= b.lost + 2 && chance(0.25)) { log(b, 'He finally admits you are better', 0); Media.news({ type: 'gossip', cred: 'confirmed', outlet: 'ledger', head: `${p.ln} on ${u.ln}: "Fine. He\u2019s won this one. Respect."`, tags: ['user', 'beef'] }); end(b, 'conceded'); }
    });
    // new beefs: low-respect rivals, unhappy teammates, players tired of your spotlight
    if (Object.keys(s.list).length >= T.beefMax) return;
    const temperF = ((u.pers.temperament || 10) - 10) / 200;
    const base = T.beefWeeklyChance + u.fame / 1400 + temperF;
    if (!chance(base)) return;
    const pool = [];
    Rivals.list().forEach(x => { if (x.r.resp < -25) pool.push([x.p, x.r.kind === 'shirt' ? 'minutes' : 'rival', 3]); });
    Life.teammates().forEach(t => { if (t.rel < -25 && S.players[t.id]) pool.push([S.players[t.id], 'minutes', 2]); });
    (u.history || []).slice(-2).forEach(h => { const c = S.clubs[h.clubId]; if (c && c.id !== u.club) c.squad.filter(id => id !== 'U' && S.players[id]).slice(0, 25).forEach(id => { const q = S.players[id]; if (hot(q) && q.ca >= 60) pool.push([q, 'former', 1]); }); });
    if (u.fame > 25) {
      const lg = S.leagues[S.clubs[u.club].lg];
      if (lg) lg.clubs.filter(cid => cid !== u.club).forEach(cid => S.clubs[cid].squad.forEach(id => { const q = id !== 'U' && S.players[id]; if (q && hot(q) && q.ca >= Player.overall() - 6 && q.age <= 33) pool.push([q, 'spotlight', 0.6]); }));
    }
    const cand = pool.filter(([q]) => !s.list[q.id] && !q.ret);
    if (!cand.length) return;
    const tot = cand.reduce((a, c) => a + c[2], 0); let r = Core.rng() * tot;
    const c = cand.find(x => (r -= x[2]) <= 0) || cand[0];
    start(c[0], c[1]);
  }

  /** The day before a game against a club with someone you have beef with. */
  function preMatch() {
    const u = S.user; if (!u || !u.club || u.youth) return;
    const f = Comp.userFixtures(S.day + 1, 1)[0];
    if (!f || f.day !== S.day + 1) return;
    const opp = f.h === u.club ? f.a : f.h;
    list().filter(x => x.p.club === opp && !x.p.inj).forEach(({ b, p }) => {
      if (!Fresh.once('bf-pre-' + p.id + '-' + f.id, 3)) return;
      Media.news({ type: 'pundit', cred: 'confirmed', outlet: 'pitchside', head: fill(Fresh.line('bf-grudge', GRUDGE), { p: p.ln, u: u.ln }), body: `${stage(b.heat)} (heat ${b.heat}). Expect fireworks.`, tags: ['user', 'beef'] });
    });
  }

  /** After a match: clashes, gloating, rounds won and lost; new beefs from tackles and humiliations. */
  function afterMatch(res, f, U, oppId, won, lost, played) {
    const u = S.user, s = st(); if (!u || !u.club) return;
    const opp = S.clubs[oppId];
    list().filter(x => x.p.club === oppId).forEach(({ b, p }) => {
      b.met++; b.lastMet = S.day;
      const o = { p: p.ln, u: u.ln, m: ri(20, 88) };
      if (!played) { if (won === false && lost) heat(b, 4, `${p.ln}\u2019s team beat yours while you watched`); return; }
      const clash = (U.beefClash || 0) + ((U.fightWith || []).includes(p.id) ? 1 : 0);
      if (played && U.fightMin) o.m = U.fightMin;
      if (clash || (b.heat >= 45 && chance(0.22 + b.heat / 400))) {
        const t = fill(Fresh.line('bf-scuffle', SCUFFLE), o);
        Media.news({ type: 'gossip', cred: 'confirmed', outlet: 'touch', head: t, tags: ['user', 'beef'] });
        heat(b, 6 + clash * 3, 'Clashed on the pitch');
      }
      const good = U.rating >= 7.4 || (won && U.rating >= 6.8), bad = U.rating < 6.3 || lost;
      if (good && !bad) { b.won++; heat(b, 3, `You won the round (${U.rating.toFixed(1)}${won ? ', a win' : ''})`); Media.news({ type: 'gossip', cred: 'confirmed', outlet: 'touch', head: fill(Fresh.line('bf-win', AFTER_WIN), o), tags: ['user', 'beef'] }); u.morale = clamp(u.morale + 3, 0, 100); u.fans = clamp(u.fans + 2, 0, 100); }
      else if (bad) { b.lost++; heat(b, 5, `He won the round (${U.rating.toFixed(1)}${lost ? ', a defeat' : ''})`); const t = fill(Fresh.line('bf-lose', AFTER_LOSE), o); Media.news({ type: 'gossip', cred: 'confirmed', outlet: 'touch', head: t, tags: ['user', 'beef'] }); if (chance(0.6)) post(p, t.replace(/^[^:]*: /, '').replace(/^"|"$/g, '')); u.morale = clamp(u.morale - 3, 0, 100); }
    });
    // a new beef from this game: you embarrassed someone, or a nasty challenge
    if (!played || !opp || Object.keys(s.list).length >= T.beefMax) return;
    // a face-off with someone you had no beef with: it may well start one
    if (Object.keys(s.list).length < T.beefMax) (U.fightWith || []).forEach(id => { const p = S.players[id]; if (p && !s.list[id] && p.club === oppId && chance(0.45)) { start(p, 'faceoff', `after the face-off in the ${U.fightMin || ri(10, 88)}th minute`); Media.news({ type: 'gossip', cred: 'confirmed', outlet: 'touch', head: `${S.user.ln} and ${p.ln} go nose to nose`, body: 'Team-mates had to drag them apart.', tags: ['user', 'beef'] }); } });
    const squad = opp.squad.filter(id => id !== 'U' && S.players[id] && !s.list[id]).map(id => S.players[id]);
    const grp = Data.POS_GROUP[u.pos];
    const facing = squad.filter(p => hot(p) && (grp === 'ATT' || grp === 'MID' ? Data.POS_GROUP[p.pos] === 'DEF' || p.pos === 'CDM' : Data.POS_GROUP[p.pos] !== 'DEF')).sort((a, b) => b.ca - a.ca);
    if (!facing.length) return;
    if ((U.goals >= 2 || U.dribblesWon >= 4 || U.rating >= 8.6) && chance(0.12)) start(facing[0], 'embarrassed', `after your ${U.goals >= 2 ? U.goals + ' goals' : U.rating.toFixed(1) + ' rating'}`);
    else if ((U.red || (U.fouls >= 3 && U.yellow)) && chance(0.25)) start(pick(facing.slice(0, 3)), 'tackle');
    else if (U.beefClash && chance(0.3)) start(facing[0], 'tackle');
  }

  /** Banter on a star's post can start one. Called by Social when you leave a banter comment. */
  function banter(id) {
    const p = S.players[id]; if (!p || !S.user.club) return null;
    const b = st().list[id];
    if (b) { heat(b, 6, 'Your banter on his post'); return 'He saw it. The beef heats up.'; }
    if (chance(hot(p) ? 0.35 : 0.12)) { start(p, 'banter'); return `${p.ln} did not find it funny.`; }
    return null;
  }

  /** Ids and heat of the players you have beef with, for the played match. */
  function matchIds() { const o = {}; Object.values(st().list).forEach(b => { o[b.id] = b.heat; }); return o; }
  function ensure() { st(); }
  return { ensure, list, stage, heatWith, start, weekly, preMatch, afterMatch, banter, matchIds, get MAX() { return T.beefMax; } };
})();
