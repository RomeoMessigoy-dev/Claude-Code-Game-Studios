// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does living the week feel like a living football world that keeps producing stories?
// Date: 2026-12-21
// Rival players: the teammate after your shirt, the stars of your derby rivals and the best players in
// your position across the league. They do not respect you by default. They take digs before games,
// gloat after bad ones and wave away your awards. Respect is earned slowly, only by outplaying them
// and winning things, and it can never rise above what your record has earned (the respect cap).
'use strict';

const Rivals = (() => {
  const { clamp, ri, chance } = Core;

  function st() { if (!S.rivals) S.rivals = { r: {}, active: [], pending: null, awards: 0 }; return S.rivals; }

  /** What your record has earned: trophies, big awards, being better than them, fame. */
  function cap(p) {
    const u = S.user;
    const big = u.career.awards.filter(a => /Ballon|Best|Golden Ball|Player of the (Year|Season|Century)|Golden Boot/i.test(a.name)).length;
    return clamp(Math.round(-10 + u.career.trophies.length * 3 + big * 8 + Math.max(0, Player.overall() - p.ca) * 3 + u.fame / 5), -10, 95);
  }
  function rec(p, kind) {
    const s = st();
    if (!s.r[p.id]) {
      const u = S.user;
      const ego = (p.temp || 10) >= 14 ? -10 : (p.temp || 10) <= 7 ? 5 : 0;
      s.r[p.id] = { id: p.id, kind, resp: clamp(-18 + ri(-10, 8) + ego + (p.ca > Player.overall() ? -8 : 0) + Math.min(10, u.career.trophies.length), -60, 25), mem: [], met: 0, since: S.day };
    }
    s.r[p.id].kind = kind;
    return s.r[p.id];
  }
  function remember(r, d, text) {
    const p = S.players[r.id];
    const c = p ? cap(p) : 50;
    // gains stop at the cap; losses always land
    r.resp = d > 0 ? Math.min(Math.max(r.resp, c), r.resp + d) : r.resp + d;
    r.resp = clamp(Math.round(r.resp), -100, 100);
    r.mem.unshift({ day: S.day, text, d }); if (r.mem.length > 6) r.mem.length = 6;
  }

  /** Recompute who your rivals are this week. Respect is remembered even when someone drops off the list. */
  function refresh() {
    const u = S.user, s = st(); s.active = [];
    if (!u || !u.club || u.youth || !S.clubs[u.club]) return;
    const c = S.clubs[u.club], grp = Data.POS_GROUP[u.pos], ovr = Player.overall();
    const add = (p, kind) => { if (p && !p.ret && !s.active.includes(p.id) && s.active.length < 5) { rec(p, kind); s.active.push(p.id); } };
    if (u.rivalId && S.players[u.rivalId] && S.players[u.rivalId].club === u.club) add(S.players[u.rivalId], 'shirt');
    const best = cid => { const cl = S.clubs[cid]; if (!cl) return null; const ps = cl.squad.filter(id => id !== 'U' && S.players[id]).map(id => S.players[id]); const same = ps.filter(p => Data.POS_GROUP[p.pos] === grp); return (same.length ? same : ps).sort((a, b) => b.ca - a.ca)[0]; };
    c.rivals.forEach(cid => add(best(cid), 'derby'));
    const lg = S.leagues[c.lg];
    if (lg) {
      const ps = lg.clubs.filter(cid => cid !== u.club).flatMap(cid => S.clubs[cid].squad).filter(id => id !== 'U' && S.players[id]).map(id => S.players[id])
        .filter(p => Data.POS_GROUP[p.pos] === grp && p.ca >= ovr - 8).sort((a, b) => b.ca - a.ca).slice(0, 2);
      ps.forEach(p => add(p, 'league'));
    }
  }

  function label(resp) { return resp < -40 ? 'Contempt' : resp < -10 ? 'Dismissive' : resp < 20 ? 'Wary' : resp < 50 ? 'Grudging respect' : resp < 75 ? 'Respect' : 'Admiration'; }
  function list() { const s = st(); return s.active.map(id => ({ p: S.players[id], r: s.r[id] })).filter(x => x.p && x.r).map(x => Object.assign({ cap: cap(x.p), label: label(x.r.resp) }, x)); }
  const KIND = { shirt: 'After your shirt', derby: 'Derby rival', league: 'League rival' };

  // ---------------- lines (rotated by Fresh so they do not repeat) ----------------
  const DIG = [
    'Honestly? I don\u2019t lose sleep over {u}. Ask me again when he has won something.',
    '{u} is a good player. Good. Not great. People get carried away.',
    'Stats are nice. Medals are better. {u} has a lot of the first kind.',
    'I watched {u} against us last time. I don\u2019t remember him.',
    'Everyone talks about {u}. On the pitch it\u2019s a different conversation.',
    '{u}? He plays well against the small teams.',
    'I\u2019ve played against better in training this week.',
    'He has a great agent, I\u2019ll say that.',
    'If {u} is the best in the league, the league has a problem.',
    'Let him enjoy the headlines. We\u2019ll see who is still here in five years.',
    'Overrated? I didn\u2019t say it. You did. But I won\u2019t argue.',
    'His highlight videos are better than his games.',
  ];
  const PRE = [
    '{r} on {u}: "We know how to stop him. He goes missing when it matters."',
    '{r} ahead of {opp}: "{u} talks a lot for someone who has won so little."',
    '{r}: "I\u2019m not worried about {u}. He should be worried about me."',
    '{r} fires a warning: "Tell {u} to bring his shin pads."',
    '{r}: "Big game, big players. We\u2019ll see if {u} turns up this time."',
    '{r} shrugs off {u}: "He\u2019s just another player to me."',
    '{r}: "Last time he hid. I expect the same."',
  ];
  const GLOAT = [
    '{r} after the game: "{u}? Quiet night for him. As expected."',
    '{r} posts a sleeping emoji after {u}\u2019s quiet game',
    '{r}: "I told you all. Big talk, small games."',
    '{r} trolls {u}: "Somebody check if he made the bus home."',
    '{r} on {u}: "He found out what a real game looks like."',
    '{r}: "The scoreline says everything I wanted to say."',
  ];
  const BACKHAND = [
    '{r}: "Fair play to {u} tonight. One game doesn\u2019t make a career, though."',
    '{r}: "He was decent. Let\u2019s see him do it every week."',
    '{r} on {u}\u2019s big night: "Even a broken clock is right twice a day."',
    '{r}: "Good game from him. I still wouldn\u2019t swap him for anyone in our squad."',
    '{r}, through gritted teeth: "Yeah, he played well. Next question."',
  ];
  const EARNED = [
    '{r}: "I\u2019ll say it now. {u} is the real deal. He earned that."',
    '{r} on {u}: "I\u2019ve been hard on him. He keeps answering. Respect."',
    '{r} swaps shirts with {u} and stops to talk at full time',
    '{r}: "Tough to play against him. One of the best I\u2019ve faced."',
  ];
  const AWARD = [
    '{r} on {u}\u2019s {a}: "Awards are a popularity contest."',
    '{r}: "{a}? Congratulations to his marketing team."',
    '{r} on {u}\u2019s {a}: "I prefer team trophies. Ask me who won the league."',
    '{r} likes then unlikes a post about {u}\u2019s {a}',
    '{r}: "Nice for him. I didn\u2019t vote."',
  ];
  const AWARD_OK = ['{r} congratulates {u} on the {a}: "Deserved."', '{r}: "He deserves the {a}. Hard to admit, but true."'];
  const SHIRT = [
    '{r} tells the press he should be starting ahead of {u}',
    '{r} on the competition for places: "The manager knows who is better in training."',
    '{r} skips the team photo next to {u}',
    '{r}\u2019s agent says his client is "frustrated by favouritism"',
  ];
  const nm = p => p.fn + ' ' + p.ln;
  const fill = (s, o) => Core.fill(s, o);

  function post(p, text) {
    if (!S.social || !S.social.feed) return;
    S.social.feed.unshift({ id: Core.uid('f'), who: nm(p), whoId: p.id, kind: 'star', text, likes: ri(20000, 600000), liked: false });
    if (S.social.feed.length > 20) S.social.feed.length = 20;
  }

  /** Before a game against a club with one of your rivals in it: a dig, and you choose how to answer. */
  function preMatch() {
    const u = S.user, s = st(); if (!u.club || u.youth) return;
    const f = Comp.userFixtures(S.day + 1, 1)[0];
    if (!f || f.day !== S.day + 1) return;
    const opp = f.h === u.club ? f.a : f.h;
    const r = list().find(x => x.p.club === opp && x.r.resp < 35);
    if (!r || !Fresh.once('rv-pre-' + r.p.id, 25)) return;
    if (!chance(r.r.resp < -20 ? 0.8 : 0.5)) return;
    const head = fill(Fresh.line('rv-pre', PRE), { r: nm(r.p), u: u.ln, opp: Comp.sideName(u.club) });
    Media.news({ type: 'pundit', cred: 'confirmed', outlet: 'pitchside', head, body: `${KIND[r.r.kind]}. Respect for you right now: ${label(r.r.resp).toLowerCase()}.`, tags: ['user'] });
    s.pending = { id: r.p.id, fid: f.id, how: null };
    Inbox.add({ from: 'Your agent', subj: `${r.p.ln} has a go at you`, body: `${head} The game is tomorrow. How do you answer?`, important: 1,
      choices: [{ label: 'Let your football do the talking', act: 'rivalAnswer', args: { k: 'talk' } }, { label: 'Hit back in the press', act: 'rivalAnswer', args: { k: 'hit' } },
        { label: 'Kill him with kindness', act: 'rivalAnswer', args: { k: 'kind' } }, { label: 'Ignore it', act: 'rivalAnswer', args: { k: 'ignore' } }], expires: S.day + 1 });
  }
  Acts.rivalAnswer = a => {
    const s = st(), u = S.user; if (!s.pending) return 'The moment has passed.';
    s.pending.how = a.k;
    const p = S.players[s.pending.id], r = p && s.r[p.id];
    if (!p || !r) return '';
    if (a.k === 'hit') { u.fans = clamp(u.fans + 3, 0, 100); u.morale = clamp(u.morale + 2, 0, 100); remember(r, -4, 'You hit back in the press'); Media.news({ type: 'pundit', cred: 'confirmed', outlet: 'touch', head: `${u.ln} fires back at ${p.ln}: "Talk is cheap. See you tomorrow."`, tags: ['user'] }); if (chance(0.25)) Media.controversy({ kind: 'social', title: 'War of words', cause: `${u.ln} and ${p.ln} trade insults before the game`, sev: 1, truth: true }); return 'The war of words is on. Now you have to back it up.'; }
    if (a.k === 'kind') { u.rep += 1; remember(r, 1, 'You were gracious about him'); return '"He\u2019s a top player and I respect him." He won\u2019t return the favour yet.'; }
    if (a.k === 'talk') { u.rep += 1; return 'No comment. Tomorrow is the answer.'; }
    return 'You let it slide.';
  };

  /** After a game: against a rival's club respect moves a little; quiet games invite gloating. */
  function afterMatch(res, f, U, oppId, won, lost, played) {
    const u = S.user, s = st(); if (!u.club || u.youth) return;
    const here = list().filter(x => x.p.club === oppId);
    const pend = s.pending && s.pending.fid === f.id ? s.pending : null;
    s.pending = pend ? null : s.pending;
    here.forEach(x => {
      const { p, r } = x; r.met++;
      if (!played) { if (won === false && lost) remember(r, -1, 'Beat your team while you watched'); return; }
      const rt = U.rating;
      let d = rt >= 8.5 ? 4 : rt >= 7.5 ? 2 : rt >= 6.8 ? 0 : rt >= 6.3 ? -2 : -4;
      d += won && rt >= 7.5 ? 1 : lost ? -2 : 0;
      const how = pend && pend.id === p.id ? pend.how : null;
      if (how === 'talk' && rt >= 7.5) d += 5;
      if (how === 'hit' && (lost || rt < 6.8)) d -= 4;
      const why = rt >= 8.5 ? `You ran the show against them (${rt.toFixed(1)})` : rt >= 7.5 ? `Strong game against them (${rt.toFixed(1)})` : rt < 6.3 ? `Went missing against them (${rt.toFixed(1)})` : `An ordinary game against them (${rt.toFixed(1)})`;
      remember(r, d, why);
      const o = { r: nm(p), u: u.ln };
      if ((lost || rt < 6.5) && r.resp < 25 && chance(0.7)) {
        const t = fill(Fresh.line('rv-gloat', GLOAT), o);
        Media.news({ type: 'gossip', cred: 'confirmed', outlet: 'touch', head: t, tags: ['user'] }); post(p, t.replace(/^[^:]*: /, '').replace(/^"|"$/g, ''));
        if (how === 'hit') u.morale = clamp(u.morale - 4, 0, 100);
      } else if (rt >= 7.5 && r.resp < 50) {
        const t = how === 'talk' ? `${u.ln} answers ${p.ln} the only way that counts` : fill(Fresh.line('rv-back', BACKHAND), o);
        Media.news({ type: 'gossip', cred: 'confirmed', outlet: 'pitchside', head: t, body: how === 'talk' ? `No words before the game. ${rt.toFixed(1)} on the night.` : 'Respect is earned slowly.', tags: ['user'] });
      } else if (rt >= 7.5 && r.resp >= 50 && Fresh.once('rv-earned-' + p.id, 120)) {
        Media.news({ type: 'gossip', cred: 'confirmed', outlet: 'ledger', head: fill(Fresh.line('rv-earned', EARNED), o), tags: ['user'] });
      }
    });
  }

  /** Weekly: dismissive interviews, the teammate after your shirt, reactions to your awards, respect settling to the cap. */
  function weekly() {
    const u = S.user, s = st(); if (!u || !u.club) return;
    refresh();
    const L = list();
    L.forEach(x => { if (x.r.resp > x.cap) x.r.resp = Math.max(x.cap, x.r.resp - 2); }); // fame fades: respect settles to what your record earns
    const o = x => ({ r: nm(x.p), u: u.ln });
    const cold = L.filter(x => x.r.resp < 15);
    if (cold.length && chance(0.22)) {
      const x = Core.pick(cold);
      if (x.r.kind === 'shirt') {
        const t = fill(Fresh.line('rv-shirt', SHIRT), o(x)); Media.news({ type: 'gossip', cred: 'confirmed', outlet: 'touch', head: t, tags: ['user'] });
        Life.relChange(x.p.id, -2, 'Talking about the shirt'); remember(x.r, -1, 'Briefed the press about your place');
      } else {
        const q = fill(Fresh.line('rv-dig', DIG), o(x));
        Media.news({ type: 'pundit', cred: 'confirmed', outlet: 'pitchside', head: `${x.p.ln} (${S.clubs[x.p.club] ? S.clubs[x.p.club].short : ''}) on ${u.ln}: "${q}"`, tags: ['user'] });
        if (chance(0.4)) post(x.p, q);
      }
    }
    // awards: rivals react, mostly badly, until they respect you
    const aw = u.career.awards.filter(a => !/ranking/i.test(a.name));
    if (aw.length > s.awards && L.length) {
      const a = aw[aw.length - 1], x = Core.pick(L);
      const ok = x.r.resp >= 50;
      Media.news({ type: 'gossip', cred: 'confirmed', outlet: ok ? 'ledger' : 'touch', head: fill(Fresh.line(ok ? 'rv-awok' : 'rv-aw', ok ? AWARD_OK : AWARD), Object.assign(o(x), { a: a.name })), tags: ['user'] });
      remember(x.r, ok ? 0 : 1, 'You won the ' + a.name);
    }
    s.awards = aw.length;
  }

  function ensure() { st(); if (S.user) { if (st().awards === 0) st().awards = S.user.career.awards.filter(a => !/ranking/i.test(a.name)).length; refresh(); } }
  return { ensure, refresh, list, label, cap, preMatch, afterMatch, weekly, KIND };
})();
