// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does living the week feel like a living football world that keeps producing stories?
// Date: 2026-12-21
// Social media: five fictional platforms, posts, engagement, comments built from parts,
// followers, viral posts, trending hashtags, a feed to like and comment on, follows and DMs.
'use strict';

const Social = (() => {
  const { pick, chance, ri, r, clamp, fill, num } = Core;
  const KINDS = {
    matchday: { label: 'Matchday photo', plat: 'snapgram', fit: { snapgram: 1.2, chirp: 0.6, flashchat: 1 }, mood: 'match' },
    highlights: { label: 'Match highlights', plat: 'cliptok', fit: { cliptok: 1.4, streamtube: 1, snapgram: 0.9 }, mood: 'match', needs: 'match' },
    celebration: { label: 'Goal celebration', plat: 'cliptok', fit: { cliptok: 1.5, snapgram: 1.1 }, mood: 'match', needs: 'goal' },
    training: { label: 'Training video', plat: 'cliptok', fit: { cliptok: 1.1, snapgram: 0.9, streamtube: 0.8 }, mood: 'praise' },
    skills: { label: 'Skills clip', plat: 'cliptok', fit: { cliptok: 1.6, streamtube: 0.9 }, mood: 'praise' },
    lifestyle: { label: 'Lifestyle photo', plat: 'snapgram', fit: { snapgram: 1.4, flashchat: 1.1 }, mood: 'lifestyle' },
    family: { label: 'Family photo', plat: 'snapgram', fit: { snapgram: 1.1, flashchat: 1.2 }, mood: 'support' },
    achievement: { label: 'Share an achievement', plat: 'snapgram', fit: { snapgram: 1.3, chirp: 1.1 }, mood: 'praise', needs: 'achievement' },
    thanks: { label: 'Thank the fans', plat: 'chirp', fit: { chirp: 1.2, snapgram: 1 }, mood: 'support' },
    critics: { label: 'Respond to critics', plat: 'chirp', fit: { chirp: 1.4 }, mood: 'mixed', risky: 1 },
    cryptic: { label: 'Cryptic post', plat: 'chirp', fit: { chirp: 1.3, snapgram: 1 }, mood: 'transfer', risky: 1 },
    statement: { label: 'Public statement', plat: 'chirp', fit: { chirp: 1.3, snapgram: 1 }, mood: 'support' },
    taunt: { label: 'Taunt rival fans', plat: 'chirp', fit: { chirp: 1.5, cliptok: 1.2 }, mood: 'troll', risky: 2 },
    vlog: { label: 'Day-in-my-life vlog', plat: 'streamtube', fit: { streamtube: 1.6 }, mood: 'lifestyle' },
    qa: { label: 'Fan Q&A', plat: 'streamtube', fit: { streamtube: 1.3, flashchat: 1.1 }, mood: 'support' },
    bts: { label: 'Behind the scenes', plat: 'flashchat', fit: { flashchat: 1.5, snapgram: 1 }, mood: 'praise' },
    sponsor: { label: 'Sponsored post', plat: 'snapgram', fit: { snapgram: 1, cliptok: 1, streamtube: 1 }, mood: 'mixed', needs: 'sponsor' },
  };
  const CAPTIONS = {
    matchday: ['Ready. #Matchday', 'Same hunger, new game.', 'Let\u2019s go {club}!', 'Big one today.'],
    highlights: ['Rewind.', 'Moments like these.', 'Proud of the boys.', 'What a night.'],
    celebration: ['That feeling.', 'For the fans.', 'Couldn\u2019t stop smiling.', 'Celebrate like it\u2019s the last.'],
    training: ['Work in silence.', 'Extra hours.', 'No days off.', 'Get 1% better.'],
    skills: ['Just playing.', 'Street football never leaves you.', 'Try this at home.'],
    lifestyle: ['Recharge.', 'Grateful.', 'Good food, good people.', 'Weekend mode.'],
    family: ['Everything I do is for them.', 'Home.', 'Mum\u2019s cooking hits different.'],
    achievement: ['Dreams do come true.', 'This one\u2019s for everyone who believed.', 'Hard work pays.'],
    thanks: ['Your support means everything.', 'We go again. Together.', 'Thank you for every song.'],
    critics: ['Keep talking. I\u2019ll keep working.', 'Funny how quick some people forget.', 'Noise.'],
    cryptic: ['Chapters.', 'Sometimes you have to move to grow.', '\u2026', 'New beginnings?'],
    statement: ['I want to say something about the last few days.', 'Clarity: I\u2019m fully committed.', 'Football first. Always.'],
    taunt: ['Quiet weekend for some.', 'Who\u2019s the best in town again?', 'Sleep well, neighbours.'],
    vlog: ['A day in my life as a pro footballer.', 'What really happens on a recovery day.'],
    qa: ['Ask me anything!', 'Your questions, answered.'],
    bts: ['Dressing room vibes.', 'Travel day.', 'Pre-match routine.'],
    sponsor: ['Proud to partner with {brand}.', 'New gear from {brand}.', '{brand} x me.'],
  };

  /** Follower count a footballer of this fame settles toward. */
  function targetFollowers(fame) { return T.followerBase * Math.pow(T.followerFameCurve, Math.max(0, fame)); }
  function init(fame) {
    const total = Math.round(targetFollowers(fame));
    S.social = { followers: {}, posts: [], dms: [], following: [], trends: [], feed: [], postsToday: 0, lastPostDay: -1, sent: 10, seenCelebs: [] };
    Data.PLATFORMS.forEach(p => { S.social.followers[p.id] = Math.round(total * p.share * r(0.8, 1.2)); });
  }
  const totalFollowers = () => Object.values(S.social.followers).reduce((a, b) => a + b, 0);

  function handle() { return pick(Data.HANDLE_A) + pick(Data.HANDLE_B) + (chance(0.5) ? ri(1, 99) : ''); }
  function comment(mood, ctx) {
    const pools = Data.COMMENTS[mood] || Data.COMMENTS.praise;
    const u = S.user, c = S.clubs[u.club];
    const rivals = c ? c.rivals.map(id => S.clubs[id]).filter(Boolean) : [];
    const o = { first: u.ln, club: c ? c.short : 'the club', rival: rivals.length ? pick(rivals).short : 'rival', tag: trendTag() };
    return [fill(pick(pools.o), o), fill(pick(pools.b), o), fill(pick(pools.c), o)].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
  }
  function trendTag() { const u = S.user; return pick([u.ln.replace(/\W/g, ''), (S.clubs[u.club] ? S.clubs[u.club].short.replace(/\W/g, '') : 'Football'), u.ln.replace(/\W/g, '') + u.shirt, 'Matchday']); }

  /** Build the comment section of a post from who is likely to reply. */
  function comments(mood, n) {
    const out = [];
    const u = S.user;
    for (let i = 0; i < n; i++) {
      const roll = Core.rng();
      let m = mood === 'mixed' ? pick(['praise', 'criticism', 'support', 'troll']) : mood;
      if (mood === 'match') m = S.lastResult && S.lastResult.rating >= 7 ? 'praise' : S.lastResult && S.lastResult.rating < 6 ? 'criticism' : pick(['praise', 'support']);
      if (roll < 0.1) m = 'troll';
      else if (roll < 0.18 && S.social.sent < -20) m = 'criticism';
      out.push({ who: '@' + handle(), text: comment(m, null), kind: m, likes: Math.round(Math.pow(Core.rng(), 3) * 2000) });
    }
    // named voices: teammates, famous players, journalists, creators
    const mates = Life.teammates().filter(t => t.rel > 10);
    if (mates.length && chance(0.6)) { const t = pick(mates); out.unshift({ who: t.name, text: pick(['Brother!', 'Killer.', 'Unreal, bro.', 'Let\u2019s gooo', 'The GOAT behaviour', 'My guy!']), kind: 'teammate', likes: ri(500, 20000), tm: t.id }); }
    if (u.fame > 35 && chance(0.25)) { const star = starPlayer(); if (star) out.unshift({ who: star.fn + ' ' + star.ln + ' (' + (S.clubs[star.club] || { short: '' }).short + ')', text: pick(['Respect.', 'Top player.', 'See you on the pitch.', 'Keep shining.']), kind: 'star', likes: ri(5000, 90000) }); }
    if (mood === 'transfer' && chance(0.6)) { const j = Media.journoFor('transfer'); out.unshift({ who: j.name + ' (journalist)', text: pick(['Interesting timing.', 'Watch this space.', 'Hearing things\u2026', 'Nothing agreed yet, from what I know.']), kind: 'journalist', likes: ri(800, 9000) }); }
    if (chance(0.2)) out.push({ who: pick(Data.CREATORS), text: pick(['Breaking this down on my channel tonight.', 'His heatmap this season is wild.', 'Underrated? Not anymore.', 'Overhyped? Let\u2019s look at the data.']), kind: 'creator', likes: ri(300, 6000) });
    return out;
  }
  function starPlayer() { const ps = Object.values(S.players).filter(p => p.club && !p.ret && p.ca >= 84); return ps.length ? pick(ps) : null; }

  /** Context check for a post kind. Returns a reason it cannot be posted, or null. */
  function blocked(kind) {
    const k = KINDS[kind], u = S.user;
    if (S.social.lastPostDay === S.day && S.social.postsToday >= 3) return 'Three posts a day is plenty.';
    if (k.needs === 'match' && !(S.lastResult && S.day - S.lastResult.day <= 3 && S.lastResult.mins > 0)) return 'No recent match you played in.';
    if (k.needs === 'goal' && !(S.lastResult && S.day - S.lastResult.day <= 3 && S.lastResult.goals > 0)) return 'You need a recent goal.';
    if (k.needs === 'achievement' && !(u.flags.lastAchievement && S.day - u.flags.lastAchievement.day <= 10)) return 'No recent achievement to share.';
    if (k.needs === 'sponsor' && !Life.sponsorDeals().length) return 'No sponsor deals yet.';
    return null;
  }

  /** Publish a post. Engagement depends on followers, fit, context and luck. */
  function post(kind, platId, caption) {
    const k = KINDS[kind], u = S.user;
    const why = blocked(kind); if (why) return { error: why };
    if (S.social.lastPostDay !== S.day) { S.social.lastPostDay = S.day; S.social.postsToday = 0; }
    S.social.postsToday++;
    const f = S.social.followers[platId];
    const fit = (k.fit[platId] || 0.6);
    const lr = S.lastResult && S.day - S.lastResult.day <= 3 ? S.lastResult : null;
    let rel = 1;
    if (kind === 'highlights' || kind === 'celebration') rel = 1 + (lr ? (lr.rating - 6.5) * 0.4 + lr.goals * 0.4 : 0);
    if (kind === 'achievement') rel = 1.8;
    if (kind === 'cryptic' && S.transfer.saga) rel = 1.6;
    if (kind === 'lifestyle' && lr && lr.lost) rel = 1.2;
    const sentF = 1 + S.social.sent / 300;
    let rate = 0.045 * fit * rel * sentF * r(0.6, 1.5);
    let viral = false;
    if (chance(T.viralChance * fit * rel)) { viral = true; rate *= r(4, 12); }
    const likes = Math.round(f * rate + ri(0, 15));
    const views = Math.round(likes * r(6, 14));
    let mood = k.mood;
    if (kind === 'lifestyle' && lr && lr.lost) mood = 'lifestyleBad';
    if (kind === 'critics') mood = u.ln && S.lastResult && S.lastResult.rating >= 7 ? 'praise' : 'mixed';
    // free text: a little sentiment reading
    const text = (caption || '').toLowerCase();
    if (/\b(ref|referee|cheat|robbed)\b/.test(text)) mood = 'angry';
    if (/\b(leave|goodbye|new chapter|next step)\b/.test(text)) mood = 'transfer';
    if (/\b(sorry|apolog)/.test(text)) mood = 'support';
    const brand = kind === 'sponsor' ? pick(Life.sponsorDeals()).brand : '';
    const cap = (caption && caption.trim()) || fill(pick(CAPTIONS[kind] || ['']), { club: S.clubs[u.club] ? S.clubs[u.club].short : '', brand });
    const p = { id: Core.uid('s'), day: S.day, plat: platId, kind, label: k.label, caption: cap, likes, views, viral, comments: comments(mood, ri(6, 12)), replied: [] };
    S.social.posts.unshift(p); if (S.social.posts.length > 60) S.social.posts.length = 60;
    // followers move
    const gain = Math.round(f * (viral ? r(0.03, 0.12) : r(0.001, 0.008)) * sentF);
    S.social.followers[platId] += gain;
    p.gain = gain;
    if (viral) {
      u.fame += 1.5;
      addTrend('#' + u.ln.replace(/\W/g, '') + (kind === 'skills' ? 'Skills' : kind === 'celebration' ? 'Celebration' : ''), 60);
      Media.news({ type: 'social', cred: 'confirmed', outlet: 'starwatch', head: `${u.ln}\u2019s ${k.label.toLowerCase()} goes viral`, body: `${num(views)} views and counting on ${Data.PLATFORMS.find(x => x.id === platId).name}.`, tags: ['user', 'social'] });
    }
    // consequences
    if (kind === 'cryptic') { if (S.transfer.saga) S.transfer.saga.heat += 15; Transfers.bumpInterest(0.03); u.fans -= 3; Media.news({ type: 'transfer', cred: 'speculation', outlet: 'touch', head: `Transfer rumours intensify after ${u.ln}\u2019s mysterious social media post`, body: `"${cap}" \u2014 fans are reading between the lines.`, tags: ['user', 'transfer'] }); }
    if (kind === 'critics' && mood !== 'praise') { u.rep -= 1; if (chance(0.35)) Media.controversy({ kind: 'social', title: 'Online spat with critics', cause: `${u.ln} posted: "${cap}"`, sev: 1, truth: true }); }
    if (kind === 'taunt') { u.fans += 4; u.rep -= 3; Media.controversy({ kind: 'social', title: 'Taunting rival fans', cause: `${u.ln} posted: "${cap}"`, sev: 2, truth: true }); }
    if (kind === 'thanks' || kind === 'family' || kind === 'qa') { u.fans = clamp(u.fans + 2, 0, 100); S.social.sent += 3; }
    if (kind === 'training') u.trust = clamp(u.trust + 0.5, 0, 100);
    if (kind === 'sponsor') Life.sponsorPosted(brand);
    if (mood === 'lifestyleBad') { S.social.sent -= 6; u.fans -= 2; }
    if (kind === 'statement' && Media.openHeat() > 0) { const c = S.media.cons.find(x => x.stage === 'open'); if (c) { c.heat -= 10; } }
    S.social.sent = clamp(S.social.sent, -100, 100);
    u.fans = clamp(u.fans, 0, 100);
    return { post: p };
  }

  /** Reply to a comment on your post. */
  function reply(postId, idx, how) {
    const p = S.social.posts.find(x => x.id === postId); if (!p) return '';
    const c = p.comments[idx]; if (!c || p.replied.includes(idx)) return 'Already replied.';
    p.replied.push(idx);
    const u = S.user;
    const text = how === 'thanks' ? 'Appreciate you!' : how === 'joke' ? 'Haha, see you Saturday.' : how === 'clap' ? 'Stay humble. Check the table.' : 'Respect.';
    c.reply = text;
    if (how === 'clap') { u.fame += 0.3; S.social.sent -= 2; if (c.kind === 'troll' && chance(0.25)) Media.controversy({ kind: 'social', title: 'Social media clash with fans', cause: `${u.ln} replied "${text}" to a rival fan`, sev: 1, truth: true }); }
    if (how === 'thanks') S.social.sent += 1;
    if (c.tm) Life.relChange(c.tm, 3, 'Replied to his comment');
    return 'Replied.';
  }

  /** Others' posts: a feed built from the people in your world. */
  function refreshFeed() {
    const feed = [];
    const mates = Life.teammates();
    for (let i = 0; i < 6; i++) {
      const roll = Core.rng();
      if (roll < 0.35 && mates.length) { const t = pick(mates); feed.push({ id: Core.uid('f'), who: t.name, whoId: t.id, kind: 'teammate', text: pick(['Recovery day. Back stronger.', 'Big week ahead.', 'Family time.', 'New boots, who dis.', 'Blessed.']), likes: ri(200, 40000), liked: false }); }
      else if (roll < 0.55) { const c = pick(Data.CELEBS); feed.push({ id: Core.uid('f'), who: c.name, whoId: 'celeb:' + c.name, kind: 'celeb', role: c.role, text: pick(['New project dropping soon.', 'Tonight was magic.', 'Grateful for this life.', 'Paris, again.']), likes: ri(20000, 900000), liked: false }); }
      else if (roll < 0.75) { const s = starPlayer(); if (s) feed.push({ id: Core.uid('f'), who: s.fn + ' ' + s.ln, whoId: s.id, kind: 'star', text: pick(['Three points. On to the next.', 'Hard work.', 'What a stadium tonight.']), likes: ri(10000, 500000), liked: false }); }
      else if (roll < 0.88) { const j = pick(S.media.journalists); feed.push({ id: Core.uid('f'), who: j.name, whoId: j.id, kind: 'journalist', text: pick([S.news[0] ? 'Reading: ' + S.news[0].head : 'Big night of football.', 'More on this later.', 'Busy window ahead.']), likes: ri(100, 8000), liked: false }); }
      else feed.push({ id: Core.uid('f'), who: pick(Data.CREATORS), whoId: 'creator', kind: 'creator', text: pick(['New video: the best young players in Europe.', 'Tactics breakdown is up.', 'Ranking every kit this season.']), likes: ri(1000, 60000), liked: false });
    }
    S.social.feed = feed.concat(S.social.feed).slice(0, 20);
  }
  function likeFeed(id) { const f = S.social.feed.find(x => x.id === id); if (!f || f.liked) return; f.liked = true; f.likes++; if (f.kind === 'teammate') Life.relChange(f.whoId, 1, 'Liked his post'); if (f.kind === 'journalist') { const j = S.media.journalists.find(x => x.id === f.whoId); if (j) j.rel += 1; } }
  function commentFeed(id, how) {
    const f = S.social.feed.find(x => x.id === id); if (!f || f.commented) return 'Already commented.';
    f.commented = how;
    if (f.kind === 'teammate') Life.relChange(f.whoId, how === 'banter' ? 3 : 2, 'Commented on his post');
    if (f.kind === 'celeb') { S.user.fame += 0.3; if (chance(0.15)) Story.celebLink(Data.CELEBS.find(c => c.name === f.who)); }
    if (f.kind === 'star' && how === 'banter') { S.user.fame += 0.2; const r = typeof Beefs !== 'undefined' && f.whoId ? Beefs.banter(f.whoId) : null; if (r) return r; }
    return 'Commented.';
  }
  function toggleFollow(whoId, name, kind) {
    const fl = S.social.following, i = fl.findIndex(x => x.id === whoId);
    const u = S.user;
    if (i >= 0) {
      fl.splice(i, 1);
      if (kind === 'teammate') { Life.relChange(whoId, -10, 'You unfollowed him'); if (u.fame >= 15) Media.news({ type: 'gossip', cred: 'gossip', outlet: 'starwatch', head: `${u.ln} unfollows teammate ${name}`, body: 'Fans have noticed. Is there trouble in the dressing room?', tags: ['user', 'gossip'] }); }
      return 'Unfollowed ' + name;
    }
    fl.push({ id: whoId, name, kind });
    if (kind === 'teammate') Life.relChange(whoId, 3, 'You followed him');
    return 'Following ' + name;
  }

  /** DMs: people message you; replies have consequences. */
  function dm(from, fromKind, text, opts) {
    const d = { id: Core.uid('d'), from, fromKind, msgs: [{ me: false, text, day: S.day }], unread: 1, opts: opts || null, ref: (opts && opts.ref) || null };
    S.social.dms.unshift(d); if (S.social.dms.length > 30) S.social.dms.length = 30;
    return d;
  }
  function dmReply(id, idx) {
    const d = S.social.dms.find(x => x.id === id); if (!d || !d.opts) return '';
    const o = d.opts.choices[idx];
    d.msgs.push({ me: true, text: o.label, day: S.day });
    d.opts = null; d.unread = 0;
    const res = Acts[o.act] ? Acts[o.act](o.args || {}) : '';
    if (res) d.msgs.push({ me: false, text: typeof res === 'string' ? res : 'Okay.', day: S.day });
    return res;
  }

  function addTrend(tag, heat) { const t = S.social.trends.find(x => x.tag === tag); if (t) t.heat += heat; else S.social.trends.unshift({ tag, heat }); S.social.trends = S.social.trends.sort((a, b) => b.heat - a.heat).slice(0, 10); }

  /** Things that happen to you get a reaction online. */
  function reactTo(mood, ctx) {
    const u = S.user;
    const delta = { praise: 4, support: 2, lifestyle: 1, mixed: 0, transfer: -1, criticism: -4, lifestyleBad: -5, angry: -8, troll: -2 }[mood] || 0;
    S.social.sent = clamp(S.social.sent + delta, -100, 100);
    const f = totalFollowers();
    const move = Math.round(f * delta * 0.0015 * r(0.5, 1.5));
    const plats = Object.keys(S.social.followers);
    plats.forEach(p => { S.social.followers[p] = Math.max(10, S.social.followers[p] + Math.round(move * Data.PLATFORMS.find(x => x.id === p).share)); });
    if (S.social.posts[0] && S.day - S.social.posts[0].day <= 2) { const pm = mood === 'mixed' ? 'criticism' : mood; S.social.posts[0].comments.push({ who: '@' + handle(), text: comment(Data.COMMENTS[pm] ? pm : 'praise'), kind: pm, likes: ri(0, 900) }); }
    if (ctx === 'controversy') addTrend('#' + u.ln.replace(/\W/g, '') + 'Out', 30);
    if (ctx === 'rumour' || ctx === 'move') addTrend('#' + u.ln.replace(/\W/g, '') + 'Transfer', 25);
  }
  /** Daily follower drift and trend decay; occasional DMs and feed refresh. */
  function daily() {
    const u = S.user;
    // followers drift toward what this level of fame attracts; sentiment tilts the drift
    const target = targetFollowers(u.fame) * (1 + S.social.sent / 400);
    Data.PLATFORMS.forEach(pl => { const cur = S.social.followers[pl.id], want = target * pl.share; const pull = want > cur ? T.followerGrowth : T.followerGrowth * 0.4; S.social.followers[pl.id] = Math.max(10, Math.round(cur + (want - cur) * pull * r(0.3, 1.7))); });
    S.social.trends.forEach(t => { t.heat *= 0.85; });
    S.social.trends = S.social.trends.filter(t => t.heat > 3);
    S.social.sent *= 0.98;
    if (chance(0.25)) refreshFeed();
    // following feeds back into fame a little
    const fol = totalFollowers();
    if (fol > targetFollowers(u.fame) * 3) u.fame += 0.05;
    // incoming DMs with choices
    if (chance(0.05)) incomingDM();
  }
  function incomingDM() {
    const u = S.user;
    const mates = Life.teammates();
    const roll = Core.rng();
    if (roll < 0.35 && mates.length) {
      const t = pick(mates);
      dm(t.name, 'teammate', pick(['Few of us going for dinner tonight, you in?', 'Fancy some FIFA-style gaming later? Loser buys coffee.', 'Extra finishing after training tomorrow?']), { choices: [{ label: 'I\u2019m in!', act: 'teamOuting', args: { id: t.id, yes: 1 } }, { label: 'Can\u2019t tonight, sorry', act: 'teamOuting', args: { id: t.id, yes: 0 } }] });
    } else if (roll < 0.55 && u.fame >= 20) {
      const c = pick(Data.CELEBS);
      dm(c.name, 'celeb', `Hey! Big fan. I\u2019m hosting ${pick(Data.VENUES.event)} this week. Come through?`, { choices: [{ label: 'Accept the invite', act: 'celebInvite', args: { name: c.name } }, { label: 'Politely decline', act: 'celebInvite', args: { name: c.name, no: 1 } }] });
    } else if (roll < 0.75 && u.fame >= 10) {
      const j = Media.journoFor('transfer');
      dm(j.name, 'journalist', 'Off the record: anything on your future? Won\u2019t quote you.', { choices: [{ label: 'Give an off-record hint', act: 'offRecord', args: { j: j.id, yes: 1 } }, { label: 'Ignore it', act: 'offRecord', args: { j: j.id, yes: 0 } }] });
    } else {
      dm('@' + handle(), 'fan', pick(['You\u2019re my idol! Can you sign my shirt at the next game?', 'My son has your name on his back. Means the world.', 'Please follow back!']), { choices: [{ label: 'Reply with thanks', act: 'fanDM', args: { good: 1 } }, { label: 'Leave it', act: 'fanDM', args: { good: 0 } }] });
    }
  }
  Acts.fanDM = a => { if (a.good) { S.social.sent += 2; S.user.fans = clamp(S.user.fans + 1, 0, 100); return 'Thank you so much!!'; } return ''; };
  Acts.offRecord = a => {
    const j = S.media.journalists.find(x => x.id === a.j); if (!a.yes) { j.rel -= 1; return ''; }
    j.rel += 8; Media.remember(j, 'source', 'Off-record source');
    if (chance(0.2)) { Media.news({ type: 'transfer', cred: 'reliable', journo: j, head: `${S.user.ln} open to a move, sources say`, body: 'Sources close to the player suggest he would consider offers.', tags: ['user', 'transfer'] }); Transfers.bumpInterest(0.05); S.user.trust -= 3; return 'Appreciate it. (The story ran anyway.)'; }
    return 'Appreciate it. Stays between us.';
  };

  return { KINDS, init, post, reply, refreshFeed, likeFeed, commentFeed, toggleFollow, dm, dmReply, reactTo, daily, totalFollowers, addTrend, blocked, comments, starPlayer };
})();
