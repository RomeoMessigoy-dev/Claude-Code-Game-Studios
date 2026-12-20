// PROTOTYPE - NOT FOR PRODUCTION
// Question: does moving and fighting as a sorcerer feel fluid and powerful enough that you want to keep going from Grade 4 toward Special Grade?
// Date: 2026-12-19
// progression.js — what the sorcerer keeps: XP, levels, skill points, yen, rank, items and
// equipment, mastery, the save (at shrines). Quests (story, side, random events), the E-key
// interactions (doors, shrines, shops, talk), and the living world: zones, day and night,
// weather, roaming curse packs, townsfolk and pickups.
'use strict';

// ===========================================================================================
const Prog = (() => {
  const KEY = 'cursedGrade.save.v1';
  const api = { save: null };
  function fresh(char) {
    return {
      char, level: 1, xp: 0, sp: 0, yen: 500, rank: 0, skills: { tech1: true, launcher: true }, items: { onigiri: 3 },
      equip: { weapon: null, outfit: 'uniform', accessory: null }, owned: { uniform: 1 },
      stats: { hits: 0, techHits: 0, parries: 0, perfectDodges: 0, blackFlashes: 0, kills: 0, bossKills: 0, domains: 0, propsBroken: 0, deaths: 0, bestCombo: 0, time: 0 },
      mastery: { combat: 0, tech: {} }, absorbed: [], quests: {}, fingers: [], respawn: null, flags: {}, day: 0,
      statPts: 0, rel: {}, companion: null, clanRep: 0,
    };
  }
  api.newGame = function (char) { if (!char.origin) char.origin = Lore.defaultOrigin(char.canon ? 6 : 2); api.save = fresh(char); api.startAt(char.startLevel || 1, char.startKit || 'earned'); };
  /** Skill points a sorcerer has earned by reaching level L from level 1 (the same rule as gainXp). */
  api.spAt = function (L) { let sp = 0; for (let lv = 2; lv <= L; lv++) sp += 1 + (lv % 5 === 0 ? 1 : 0); return sp; };
  /** iteration 11: start at a chosen level, with the skill points and stat points those levels
   *  would have paid, and optionally with skills already learned. 'moves': techniques 1-3, the
   *  ultimate (tech4), the domain and the guard. 'all': every skill in the tree. Granted skills
   *  cost no skill points and skip the Grade lock: that is the point of the option. */
  api.START_KITS = { earned: [], moves: ['tech1', 'tech2', 'tech3', 'tech4', 'domain', 'guard'] };
  api.startAt = function (L, kit) {
    const s = api.save; L = clamp(Math.round(L) || 1, 1, tune.levelCap);
    for (let lv = 2; lv <= L; lv++) { s.sp += 1 + (lv % 5 === 0 ? 1 : 0); s.statPts += Lore.pointsAt(lv); }
    s.level = L; s.xp = 0;
    const ids = kit === 'all' ? SKILLS.map(n => n.id) : api.START_KITS[kit] || [];
    for (const id of ids) s.skills[id] = true;
    s.flags.startKit = kit; s.flags.startLevel = L;
  };

  // ---- saving: this browser (localStorage) and, inside Claude, your account (the page's db) ----
  // Both copies carry savedAt; the newer one wins on load. The cloud copy is one private document
  // per person, data/users/<id>/save, written one at a time and only when the save changed.
  const local = { get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }, set(t) { try { localStorage.setItem(KEY, t); return true; } catch (e) { return false; } }, del() { try { localStorage.removeItem(KEY); } catch (e) { /* none */ } } };
  const cloud = { doc: null, text: null, state: 'off', busy: false, queued: null, lastSent: null };
  api.cloudState = () => cloud.state; // off | connecting | ready | saving | error
  (async function connectCloud() {
    if (!window.claude || !window.claude.use) return;
    cloud.state = 'connecting';
    try {
      const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
      if (!db || !user) { cloud.state = 'off'; return; }
      const id = await user.id(); if (!id) { cloud.state = 'off'; return; }
      cloud.doc = db.doc('data/users/' + id + '/save');
      const snap = await cloud.doc.get();
      if (snap.exists) { const d = snap.data(); if (d && typeof d.json === 'string') cloud.text = cloud.lastSent = d.json; }
      cloud.state = 'ready';
      if (cloud.queued) flushCloud();
    } catch (e) { cloud.state = 'error'; }
  })();
  async function flushCloud() {
    if (!cloud.doc || cloud.busy || cloud.queued == null) return;
    const text = cloud.queued; cloud.queued = null;
    if (text === cloud.lastSent) return;
    cloud.busy = true; cloud.state = 'saving';
    try { await cloud.doc.set({ json: text, savedAt: Date.now() }); cloud.lastSent = cloud.text = text; cloud.state = 'ready'; } catch (e) { cloud.state = 'error'; cloud.queued = cloud.queued || text; }
    cloud.busy = false;
    if (cloud.queued != null) setTimeout(flushCloud, 1500);
  }
  const stamp = t => { try { return JSON.parse(t).savedAt || 0; } catch (e) { return -1; } };
  /** The newest save text there is: this browser's or the account's. */
  function newest() { const a = local.get(), b = cloud.text; if (!a) return b; if (!b) return a; return stamp(b) > stamp(a) ? b : a; }
  api.hasSave = () => !!newest();
  api.load = function () {
    try {
      const s = JSON.parse(newest());
      if (s && s.char) { if (!s.char.origin) s.char.origin = Lore.defaultOrigin(s.char.canon ? 6 : 2); api.save = Object.assign(fresh(s.char), s); return true; }
    } catch (e) { /* nothing saved */ }
    return false;
  };
  /** Write the save to both places. The game's own position and time of day go in it, so Continue puts you back where you were. */
  api.write = function (opts = {}) {
    const s = api.save; if (!s) return false;
    s.savedAt = Date.now(); s.day = G.day;
    const p = G.player;
    if (p && p.alive && G.zone && !G.boss && !G.domain && !G.arena) s.resume = { zone: G.zone.id, x: p.x, y: p.y };
    const text = JSON.stringify(s);
    const ok = local.set(text);
    if (window.claude) { cloud.queued = text; flushCloud(); }
    if (!opts.quiet) lastSaveT = G.time;
    return ok || !!cloud.doc;
  };
  let lastSaveT = -99, autoT = 0, killCamT = -99, recentKills = [];
  api.savedRecently = () => G.time - lastSaveT < 2.2;
  /** Autosave in calm moments, and whenever the page is hidden or closed. */
  api.autosave = function (dt) {
    autoT += dt; if (autoT < tune.autosaveEvery) return;
    if (!api.save || !G.player || !G.player.alive || G.boss || G.domain || G.cinematic || G.combatT > 0) return;
    autoT = 0; api.write();
  };
  const onLeave = () => { if (api.save && G.player && G.player.alive && window.game && window.game.scene === 'play') api.write({ quiet: true }); };
  addEventListener('pagehide', onLeave);
  document.addEventListener('visibilitychange', () => { if (document.hidden) onLeave(); });
  api.wipe = function () { local.del(); };

  api.has = id => !!(api.save && api.save.skills[id]);
  api.sumSkill = function (field) { let n = 0; if (!api.save) return 0; for (const s of SKILLS) if (api.save.skills[s.id] && s[field]) n += s[field]; return n; };
  api.equipStats = function () {
    const o = {}; if (!api.save) return o;
    for (const k of ['weapon', 'outfit', 'accessory']) { const it = ITEMS[api.save.equip[k]]; if (!it) continue; for (const f of ['atk', 'def', 'hp', 'ce', 'speed', 'crit', 'bf', 'ceRegen', 'yen']) if (it[f]) o[f] = (o[f] || 0) + it[f]; }
    return o;
  };
  api.weapon = () => { const id = api.save.equip.weapon; return id ? Object.assign({ id }, ITEMS[id]) : null; };
  api.outfit = () => { const id = api.save.equip.outfit; return id ? Object.assign({ id }, ITEMS[id]) : null; };
  api.xpNeed = lv => Math.round(tune.xpBase * Math.pow(lv, tune.xpExp));
  /** Technique mastery: grows with use; each level is +4% technique damage. */
  api.masteryLevel = id => Math.min(10, Math.floor(Math.sqrt((api.save.mastery.tech[id] || 0) / 4)));
  api.masteryMul = id => 1 + api.masteryLevel(id) * 0.04;
  /** Mastery points from skilled use (identity.js): hits, feats. Talent multiplies them. */
  api.masteryGain = function (id, n) { const m = api.save.mastery.tech; const before = api.masteryLevel(id); m[id] = (m[id] || 0) + n * Lore.talent().mastery; if (api.masteryLevel(id) > before) { UI.toast(Tech.TECHS[id].name + ' mastery ' + api.masteryLevel(id) + ': +4% technique damage'); Sound.play('levelUp'); Codex.onLevel(id, before, api.masteryLevel(id)); } };
  /** A cast on its own is worth little: mastery comes from using it well. */
  api.techUse = function (id, slot) { const m = api.save.mastery.tech; const before = api.masteryLevel(id); m[id] = (m[id] || 0) + Lore.talent().mastery * tune.masteryCast; if (api.masteryLevel(id) > before) { UI.toast(Tech.TECHS[id].name + ' mastery ' + api.masteryLevel(id) + ': +4% technique damage'); Sound.play('levelUp'); Codex.onLevel(id, before, api.masteryLevel(id)); } };
  api.stat = k => { api.save.stats[k] = (api.save.stats[k] || 0) + 1; };

  api.gainXp = function (n) {
    const s = api.save; if (s.level >= tune.levelCap) return;
    s.xp += Math.round(n * Lore.talent().xp);
    while (s.level < tune.levelCap && s.xp >= api.xpNeed(s.level)) {
      s.xp -= api.xpNeed(s.level); s.level++; s.sp += 1 + (s.level % 5 === 0 ? 1 : 0); s.statPts = (s.statPts || 0) + Lore.pointsAt(s.level);
      Player.refresh(G.player, true);
      Sound.play('levelUp'); Combat.popup(G.player, 'LEVEL UP!', '#ffd84f'); Render.ring(G.player.x, G.player.y, 0.1, 0.2, 2.2, '#ffd84f', 0.6, 2);
      UI.toast('Level ' + s.level + '! +1 skill point, +' + Lore.pointsAt(s.level) + ' stat point (TAB to spend)');
      Quests.event('level', { level: s.level });
    }
  };
  api.gainYen = function (n) { api.save.yen += Math.round(n * (1 + (api.equipStats().yen || 0))); };
  api.promote = function (rank) {
    const s = api.save; if (rank <= s.rank) return;
    s.rank = rank; const R = RANKS[rank];
    G.banner = { t: 0, dur: 3.2, top: 'PROMOTED', text: R.name.toUpperCase(), col: R.col };
    Sound.play('rankUp'); UI.toast('You are now ' + R.name + '. Stipend: $' + R.stipend + ' each morning.');
  };
  api.onKill = function (b, a) {
    const s = api.save;
    if (!b.def0 || b.summonOf) return;
    s.stats.kills++;
    const gap = clamp((b.level - s.level) * 0.08, -0.6, 0.6);
    api.gainXp(b.xp * (1 + gap)); Combat.popup(G.player, '+' + Math.round(b.xp * (1 + gap)) + ' XP', '#b88aff');
    const yen = b.yen * rand(0.8, 1.2) * Lore.fx().yen;
    const kce = Lore.fx().killCe; if (kce && G.player.maxCe > 0) { G.player.ce = Math.min(G.player.maxCe, G.player.ce + kce); if (rng() < 0.3) Combat.popup(G.player, '+' + kce + ' CE', '#ff5a6a'); }
    if (b.boss) { api.gainYen(yen); UI.toast('+$' + Math.round(yen)); } else api.dropLoot(b.x, b.y, 'yen', Math.round(yen));
    if (!b.boss && rng() < 0.12) api.dropLoot(b.x + 0.3, b.y, 'onigiri');
    if (!b.boss && rng() < 0.05) api.dropLoot(b.x - 0.3, b.y, 'cedrink');
    // Cursed Spirit Manipulation: swallow what you exorcise
    if (G.player.techs[0] === 'csm' && !b.boss && b.draw !== 'human' && rng() < 0.5) { s.absorbed.push(b.enemy); if (s.absorbed.length > 6) s.absorbed.shift(); Combat.popup(G.player, 'ABSORBED ' + b.name.toUpperCase(), '#7a5aa8'); }
    if (b.boss) {
      s.stats.bossKills++; G.boss = null; Sound.music('victory'); G.slowmo = 1.6; Render.flash('#fff', 0.5); G.banner = { t: 0, dur: 3, top: 'EXORCISED', text: b.name.toUpperCase(), col: '#ffd84f' };
      FX.cinema(2.6, { slow: 0.18, zoom: 1.22, focus: b, pri: 3, title: 'EXORCISED', col: '#ffd84f' }); FX.impactFrame(0.12);
      // a special grade tool may fall from what is left
      const pool = Object.keys(ITEMS).filter(k => ITEMS[k].grade === 'special' && !s.owned[k]);
      if (pool.length && rng() < tune.bossToolDrop) { const id = pick(pool); api.addItem(id); UI.toast('Special grade tool: ' + ITEMS[id].name + '. Equip it from TAB > ITEMS.'); }
    } else if (tune.killCamEvery && G.time - killCamT > tune.killCamEvery) {
      // kill cam: the last curse of a real fight goes down in slow motion
      recentKills = recentKills.filter(t => G.time - t < 12); recentKills.push(G.time);
      const left = G.actors.some(e => e !== b && e.kind === 'enemy' && e.alive && !e.dummy && e.ai && e.ai.aggro && dist(e.x, e.y, b.x, b.y) < 16);
      if (!left && recentKills.length >= 3) { killCamT = G.time; recentKills = []; FX.cinema(1.1, { slow: 0.22, zoom: 1.14, focus: b, title: 'CLEAR', col: '#8ad0ff' }); }
    } else recentKills.push(G.time);
    Lore.onKill(b);
    Quests.event('kill', { kind: b.enemy, boss: b.boss, region: World.regionAt(G.zone, b.x, b.y), zone: G.zone.id, enemy: b });
  };
  api.onComboEnd = function (n) {
    Flow.onComboEnd(n);
    const s = api.save; if (n > s.stats.bestCombo) s.stats.bestCombo = n;
    if (n >= 8) { const xp = Math.round(n * 1.5); api.gainXp(xp); UI.toast(n + ' HIT COMBO  +' + xp + ' XP'); s.mastery.combat = Math.min(50, s.mastery.combat + n / 60); }
  };
  api.dropLoot = function (x, y, kind, amount = 1) { G.pickups.push({ x, y, z: 0.6, vz: 4, kind, amount, t: 0 }); };
  api.useItem = function (id) {
    const s = api.save, p = G.player;
    if (!s.items[id]) { UI.toast('No ' + ITEMS[id].name + ' left'); Sound.play('uiBack'); return false; }
    if (id === 'onigiri') { if (p.hp >= p.maxHp) { UI.toast('Already at full health'); return false; } p.hp = Math.min(p.maxHp, p.hp + p.maxHp * tune.potionHeal); Sound.play('eat'); Combat.popup(p, '+HP', '#6fe08a'); }
    else if (id === 'cedrink') { p.ce = Math.min(p.maxCe, p.ce + 60); Sound.play('eat'); Combat.popup(p, '+CE', '#5ab0ff'); }
    else return false;
    s.items[id]--; return true;
  };
  api.addItem = function (id, n = 1) { const s = api.save; s.items[id] = (s.items[id] || 0) + n; if (ITEMS[id].slot !== 'consumable' && ITEMS[id].slot !== 'key') s.owned[id] = 1; if (id === 'finger' && G.player) Player.refresh(G.player); };
  api.equip = function (id) { const it = ITEMS[id]; if (!it || !api.save.owned[id]) return; const slot = it.slot; api.save.equip[slot] = api.save.equip[slot] === id && slot !== 'outfit' ? null : id; Player.refresh(G.player); Sound.play('equip'); };
  api.canLearn = function (n) {
    const s = api.save; if (s.skills[n.id]) return 'owned';
    if (n.teach) return 'mentor';
    if ((n.req || []).some(r => !s.skills[r])) return 'locked';
    const lvl = n.lvl ? Math.max(1, n.lvl - Lore.talent().early) : 0;
    if (lvl && s.level < lvl) return 'level ' + lvl;
    if (n.rank && s.rank < n.rank) return RANKS[n.rank].name;
    if (s.sp < n.cost) return 'need ' + n.cost + ' SP';
    return 'ok';
  };
  api.learn = function (n) { if (api.canLearn(n) !== 'ok') { Sound.play('uiBack'); return false; } api.save.sp -= n.cost; api.save.skills[n.id] = true; Player.refresh(G.player); Sound.play('learn'); UI.toast('Learned ' + n.name); Quests.event('learn', { id: n.id }); return true; };
  return api;
})();

// ===========================================================================================
// Quests: each has steps; an event moves the current step's counter. Story missions promote.
const Quests = (() => {
  const Q = {
    m1: { name: 'First Day at Hollowpine Academy', story: true, steps: [
      { text: 'Talk to Instructor Okabe in the courtyard', ev: 'talk', who: 'yaga' },
      { text: 'Light chain: J J J on a training dummy (x6)', ev: 'dummyHit', n: 6, hint: 'The dummies are at the training ground, south-west of the courtyard.' },
      { text: 'Heavy strike: K on a dummy (x2)', ev: 'dummyHit', n: 2, match: () => G.player.move && G.player.move.hs === 'heavy' },
      { text: 'Launcher: W or S + K (or J J K). Then jump (Space) and J in the air near a dummy', ev: 'dummyHit', match: () => !G.player.grounded },
      { text: 'Dodge: tap Shift (x3). Dodge as a hit lands to slow time', ev: 'dodge', n: 3 },
      { text: 'Exorcise the curse loose in the courtyard', ev: 'kill', match: d => d.enemy && d.enemy.tutorial, start() { const m = World.zones.overworld.marks.tutorialCurse; if (G.zone.id === 'overworld') { Render.burst(m.x, m.y, 0.3, 24, 'ce', ['#7a2a8a', '#c070ff'], 3, 1); const e = Combat.spawnEnemy('crawler', m.x, m.y, 1, { tutorial: true }); e.ai.aggro = true; } UI.tip('A curse crawled out of the shrine! Exorcise it.', 6); } },
    ], reward: { xp: 60, yen: 1000, sp: 1 }, next: 'm2' },
    m2: { name: 'City Patrol', story: true, steps: [
      { text: 'Exorcise curses in Kagehara (east of the river)', ev: 'kill', n: 12, match: d => d.zone === 'overworld' && [R.CITY, R.SHOPS, R.STATION, R.HOMES].includes(d.region) },
    ], reward: { xp: 200, yen: 2000, rank: 1 }, next: 'm3' },
    m3: { name: 'Whispers in the Forest', story: true, rec: 6, steps: [
      { text: 'Investigate cursed residue in the western forest (3)', ev: 'clue', n: 3 },
      { text: 'Find the lair in the far south-west of the forest', ev: 'reach', mark: 'lair', r: 6 },
      { text: 'Exorcise the Relic Glutton', ev: 'kill', match: d => d.kind === 'fingerbearer', boss: ['fingerbearer', 'overworld', 'lair'] },
    ], reward: { xp: 500, yen: 5000, rank: 2, item: 'finger' }, next: 'm4' },
    m4: { name: 'Kagehara Underground', story: true, rec: 12, steps: [
      { text: 'Take the subway entrance in Station Square', ev: 'zone', zone: 'subway' },
      { text: 'Exorcise molded husks (10)', ev: 'kill', n: 10, match: d => d.zone === 'subway' },
      { text: 'Defeat Nuru at the far platform', ev: 'kill', match: d => d.kind === 'mahito', boss: ['mahito', 'subway', 'boss'] },
    ], reward: { xp: 1200, yen: 9000, rank: 3 }, next: 'm5' },
    m5: { name: 'Volcano Ruins', story: true, rec: 18, steps: [
      { text: 'Reach the volcano in the far south-east', ev: 'reach', mark: 'volcano', r: 8 },
      { text: 'Defeat Kazan', ev: 'kill', match: d => d.kind === 'jogo', boss: ['jogo', 'overworld', 'volcano'] },
    ], reward: { xp: 2000, yen: 12000, sp: 2 }, next: 'm6' },
    m6: { name: 'The Ash King', story: true, rec: 25, steps: [
      { text: 'Gather Ash Relics (3)', ev: 'finger', n: 3, count: () => Prog.save.fingers.length },
      { text: "Go to the Ash King's altar in the south", ev: 'reach', mark: 'sukunaShrine', r: 6 },
      { text: 'Defeat Akuro, the Ash King', ev: 'kill', match: d => d.kind === 'sukuna', boss: ['sukuna', 'overworld', 'sukunaShrine'] },
    ], reward: { xp: 6000, yen: 50000, rank: 4, item: 'prisonrealm' }, end: true },
    // side quests
    cat: { name: 'The Lost Cat', steps: [
      { text: 'Find the cat (it hides in a box in the neighbourhood, south-east)', ev: 'cat' },
      { text: 'Return the cat to Mrs. Hayashi', ev: 'talk', who: 'catowner' },
    ], reward: { xp: 80, yen: 800, item: 'charm' } },
    ramen: { name: 'Ramen Run', steps: [
      { text: 'Deliver the ramen to the dormitory before it goes cold', ev: 'talk', who: 'dormkeeper', timer: 150 },
    ], reward: { xp: 60, yen: 400, items: { onigiri: 3 } } },
    dojo: { name: 'Dojo Trial: Rhythm', steps: [
      { text: 'Land 3 Crimson Sparkes (anywhere)', ev: 'blackFlash', n: 3 },
      { text: 'Report to the dojo master', ev: 'talk', who: 'trainer' },
    ], reward: { xp: 300, sp: 1, item: 'bead' } },
    dojo2: { name: 'Dojo Trial: Reading', steps: [
      { text: 'Parry (tap L as a hit lands) 5 times', ev: 'parry', n: 5 },
      { text: 'Perfect-dodge (Shift as a hit lands) 5 times', ev: 'perfectDodge', n: 5 },
      { text: 'Report to the dojo master', ev: 'talk', who: 'trainer' },
    ], reward: { xp: 400, sp: 1, item: 'fang' } },
    fingers: { name: 'Scattered Relics', steps: [
      { text: 'Find all 5 Ash Relics hidden at the edges of the map', ev: 'finger', n: 5, count: () => Prog.save.fingers.length },
    ], reward: { xp: 1500, sp: 2, item: 'coat' } },
    todo: { name: 'The Switch', steps: [
      { text: 'Defeat Goro Tachibana in a duel', ev: 'kill', match: d => d.kind === 'todo' },
    ], reward: { xp: 900, sp: 2, item: 'sandals' } },
    toji: { name: 'The Sorcerer Hunter', hidden: true, steps: [
      { text: 'Survive Garo Ibuki', ev: 'kill', match: d => d.kind === 'toji' },
    ], reward: { xp: 2500, sp: 2, item: 'invspear' } },
  };
  const api = { Q };
  function st(id) { return Prog.save.quests[id]; }
  api.state = st;
  api.active = () => Object.keys(Q).filter(id => st(id) && !st(id).done);
  api.tracked = () => { const a = api.active(); return a.find(id => Q[id].story) || a[0]; };
  api.start = function (id, silent) {
    if (st(id)) return;
    Prog.save.quests[id] = { step: 0, n: 0, done: false, t: 0 };
    if (!silent) { Sound.play('quest'); G.banner = { t: 0, dur: 2.6, top: Q[id].story ? 'STORY MISSION' : 'SIDE QUEST', text: Q[id].name.toUpperCase(), col: Q[id].story ? '#ff5a7a' : '#8ad0ff' }; }
    enterStep(id);
  };
  function enterStep(id) {
    const s = st(id), step = Q[id].steps[s.step];
    s.n = 0; s.t = step.timer || 0;
    if (step.start) step.start();
    if (step.count) s.n = step.count();
    if (step.ev === 'zone' && G.zone && G.zone.id === step.zone) advance(id);
    else if (step.count && s.n >= (step.n || 1)) advance(id);
  }
  function advance(id) {
    const s = st(id), q = Q[id];
    s.step++; s.n = 0;
    if (s.step >= q.steps.length) return complete(id);
    Sound.play('questStep'); UI.toast(q.steps[s.step].text);
    enterStep(id);
  }
  function complete(id) {
    const s = st(id), q = Q[id], r = q.reward;
    s.done = true;
    G.banner = { t: 0, dur: 3, top: 'COMPLETE', text: q.name.toUpperCase(), col: '#6fe08a' }; Sound.play('questDone');
    if (r.xp) Prog.gainXp(r.xp);
    if (r.yen) Prog.gainYen(r.yen);
    if (r.sp) Prog.save.sp += r.sp;
    if (r.item) { Prog.addItem(r.item); UI.toast('Got ' + ITEMS[r.item].name); }
    if (r.items) for (const k in r.items) Prog.addItem(k, r.items[k]);
    if (r.rank) Combat.setTimeoutStep(null, 2.4, () => Prog.promote(r.rank));
    if (q.next) Combat.setTimeoutStep(null, 3.4, () => api.start(q.next));
    if (q.end) Combat.setTimeoutStep(null, 4, () => { G.finished = true; });
    if (id === 'm2') Prog.save.flags.todoRoams = true;
    if (q.onDone) q.onDone();
  }
  /** Something happened in the world; move any quest waiting on it. */
  api.event = function (ev, d = {}) {
    if (!Prog.save) return;
    for (const id of api.active()) {
      const s = st(id), step = Q[id].steps[s.step]; if (!step || step.ev !== ev) continue;
      if (step.who && step.who !== d.who) continue;
      if (step.zone && step.zone !== d.zone) continue;
      if (step.match && !step.match(d)) continue;
      if (step.count) s.n = step.count(); else s.n++;
      if (s.n >= (step.n || 1)) advance(id);
      else if (step.n > 1) UI.toast(step.text.replace(/\s*\(\d+\)|\s*x\d+/, '') + '  ' + s.n + '/' + step.n);
      d.handled = true;
    }
    return d.handled;
  };
  /** Checked a few times a second: reaching marks, zones, timers. */
  api.update = function (dt) {
    for (const id of api.active()) {
      const s = st(id), step = Q[id].steps[s.step]; if (!step) continue;
      if (step.ev === 'reach' && G.zone.id === 'overworld') { const m = G.zone.marks[step.mark]; if (dist(G.player.x, G.player.y, m.x, m.y) < step.r) advance(id); }
      if (step.timer) { s.t -= dt; if (s.t <= 0) { UI.toast('The ramen went cold. Quest failed.'); delete Prog.save.quests[id]; Prog.save.items.ramen = 0; } }
      // a boss step: the boss waits at its mark; it appears when you come near
      if (step.boss && !G.boss && !G.domain) { const [k, zid, mk] = step.boss, m = G.zone.marks[mk]; if (G.zone.id === zid && m && dist(G.player.x, G.player.y, m.x, m.y) < 15 && !G.actors.some(a => a.enemy === k && a.alive)) api.bossAt(k, zid, mk); }
      // the tutorial curse's last hits: the Crimson Spark prompt
      if (id === 'm1' && s.step === 5) { const e = G.actors.find(a => a.tutorial && a.alive); if (e && e.hp < e.maxHp * 0.5 && !s.bfTip) { s.bfTip = true; G.slowmo = 1.4; UI.tip('CRIMSON SPARK! Press K for a heavy, then K AGAIN the instant the white ring closes red. Red sparks = Crimson Spark.', 10); } }
      // the tutorial curse, if a save was loaded mid-step
      if (id === 'm1' && s.step === 5 && G.zone.id === 'overworld' && !G.actors.some(a => a.tutorial && a.alive)) { const m = G.zone.marks.tutorialCurse; const e = Combat.spawnEnemy('crawler', m.x, m.y, 1, { tutorial: true }); e.ai.aggro = true; }
    }
  };
  api.bossZone = { fingerbearer: 'overworld', mahito: 'subway', jogo: 'overworld', sukuna: 'overworld', toji: 'rooftop', todo: 'overworld' };
  /** Spawn a boss at a mark with its intro cinematic. Only when the player is in that zone. */
  api.bossAt = function (kind, zone, mark, near) {
    if (!G.zone || G.zone.id !== zone) return null;
    if (G.actors.some(a => a.enemy === kind && a.alive)) return null;
    const m = near || G.zone.marks[mark] || G.zone.marks.boss;
    const p = World.randomFree(G.zone, null, m.x, m.y, 0, 2) || m;
    const b = Combat.spawnEnemy(kind, p.x, p.y, 1);
    b.ai.aggro = true; b.ai.home = { x: p.x, y: p.y };
    for (const a of G.actors) if (a.kind === 'enemy' && !a.boss && dist(a.x, a.y, p.x, p.y) < 9 && kind !== 'fingerbearer') { a.alive = false; a.state = 'dead'; a.st = 1.5; }
    G.boss = b; Tactics.resetHabits(); Tactics.persona(b);
    if (!G.arena) G.arena = { x: p.x, y: p.y, r: tune.arenaRadius, foe: b, t: 0, zone: G.zone.id, col: (Tech.TECHS[b.techs[0]] || {}).col || '#c070ff' };
    if (b.persona.intro) Combat.setTimeoutStep(null, 2.6, () => { if (b.alive) Combat.popup(b, b.persona.intro, '#ffb0c0'); });
    G.cinematic = { kind: 'boss', t: 0, dur: 2.4, title: b.def0.title, name: b.name.toUpperCase(), actor: b };
    Render.cam.focus = b; Sound.music(b.def0.music || 'boss'); Sound.play('bossIntro');
    return b;
  };
  return api;
})();

// ===========================================================================================
// Interactions: what E does next to things and people.
const Interact = (() => {
  const api = {};
  /** The nearest thing the player can use, with its label. */
  api.nearest = function () {
    const p = G.player; if (!p || !G.zone) return null;
    let best = null, bd = 1.5;
    for (const d of G.zone.doors) { if (Wreck.doorClosed(d)) continue; const dd = dist(p.x, p.y, d.x, d.y); if (dd < bd) { bd = dd; best = { kind: 'door', d, label: 'E  ' + (d.label || 'Enter') }; } }
    for (const pr of G.zone.props) if (pr.alive && pr.interact && !(pr.interact === 'finger' && Prog.save.fingers.includes(pr.tx + ',' + pr.ty)) && !(pr.interact === 'clue' && pr.used)) {
      const dd = dist(p.x, p.y, pr.x, pr.y); if (dd < bd + 0.3) { bd = dd; best = { kind: pr.interact, p: pr, label: 'E  ' + { rest: 'Rest and save', clue: 'Investigate', finger: 'Take the finger', cat: 'Look in the box' }[pr.interact] }; }
    }
    for (const a of G.actors) if (a.kind === 'npc' && a.alive && a.talk) { const dd = dist(p.x, p.y, a.x, a.y); if (dd < bd + 0.4) { bd = dd; best = { kind: 'npc', a, label: 'E  Talk to ' + a.name }; } }
    return best;
  };
  api.use = function (p) {
    if (UI.blocking()) return;
    const n = api.nearest(); if (!n) return;
    if (n.kind === 'door') return Sim.enterZone(n.d.to, n.d.tx, n.d.ty);
    if (n.kind === 'rest') return rest(n.p);
    if (n.kind === 'clue') {
      const q = Quests.state('m3');
      if (!q || q.done || q.step !== 0) { UI.toast('Thick cursed residue. Something big fed here.'); return; }
      n.p.used = true; Sound.play('clue'); Render.burst(n.p.x, n.p.y, 0.3, 14, 'ce', ['#c070ff', '#3a1a4a'], 2, 0.8);
      UI.toast(pick(['Claw marks, far too big for a Grade 4.', 'A trail of residue heading south-west.', 'A dissolved shoe. The curse is feeding.'])); Quests.event('clue');
      return;
    }
    if (n.kind === 'finger') {
      const key = n.p.tx + ',' + n.p.ty; Prog.save.fingers.push(key); Prog.addItem('finger'); n.p.alive = false;
      const li = G.zone.lights.findIndex(l => l.prop === n.p); if (li >= 0) G.zone.lights.splice(li, 1);
      Sound.play('finger'); Render.flash('#ff2040', 0.3); Render.shake(4, 0.4);
      G.banner = { t: 0, dur: 2.6, top: 'ASH RELIC ' + Prog.save.fingers.length + ' / 5', text: '+10 MAX CE', col: '#ff4060' };
      Quests.start('fingers', true); Quests.event('finger');
      // a relic draws curses
      for (let i = 0; i < 3; i++) { const q = World.randomFree(G.zone, null, p.x, p.y, 4, 7); if (q) { const e = Combat.spawnEnemy(pick(['grinner', 'lanky', 'crawler']), q.x, q.y, Prog.save.level); e.ai.aggro = true; } }
      return;
    }
    if (n.kind === 'cat') {
      const q = Quests.state('cat');
      if (q && !q.done && q.step === 0) { Prog.addItem('cat'); Sound.play('meow'); UI.toast('A grumpy tabby glares at you. Got the cat!'); Quests.event('cat'); }
      else UI.toast('An empty cardboard box.');
      return;
    }
    if (n.kind === 'npc') return n.a.useCustom ? n.a.useCustom() : talk(n.a);
  };
  function rest(pr) {
    const p = G.player;
    p.hp = p.maxHp; p.ce = p.maxCe; p.status = {};
    Prog.save.respawn = { zone: G.zone.id, x: pr.x, y: pr.y + 1.2 };
    Prog.save.day = G.day;
    const ok = Prog.write();
    Sound.play('rest'); Render.ring(pr.x, pr.y, 0.2, 0.2, 2.5, '#9ad0ff', 0.8, 2);
    UI.toast(ok ? 'Rested. Health and CE restored. Game saved.' : 'Rested. (Saving is not available in this browser.)');
    Quests.event('rest');
    Lore.onRest();
  }
  // ---- talking ----
  function talk(a) {
    face(a);
    const lines = (typeof a.talk === 'function' ? a.talk(a) : a.talk) || ['...'];
    Sound.voice(a.voice || 1);
    UI.dialog(a.name, lines, a.after ? () => a.after(a) : null, a);
    Quests.event('talk', { who: a.who });
  }
  function face(a) { a.aim = Math.atan2(G.player.y - a.y, G.player.x - a.x); Combat.faceAim(a); }
  return api;
})();

// ===========================================================================================
// The living world: zones, residents, the clock, weather, roaming curses, events and pickups.
const Sim = (() => {
  const api = {};
  let spawnT = 4, eventT = 0, civT = 0, questT = 0, stipendDay = -1;
  const REGION_LEVEL = { [R.CITY]: 1, [R.SHOPS]: 2, [R.STATION]: 4, [R.HOMES]: 2, [R.RIVER]: 3, [R.FOREST]: 5, [R.HOSPITAL]: 9, [R.CURSED]: 14, [R.VOLCANO]: 18, [R.SCHOOL]: 1, [R.TRAINING]: 1, [R.OLDTOWN]: 8, [R.YARDS]: 12, [R.FIELDS]: 6, [R.QUARRY]: 11, [R.GRAVES]: 16 };
  /** Regions where the air itself is cursed: the weather turns and the music darkens. */
  const cursedRegion = r => (r >= R.HOSPITAL && r <= R.VOLCANO) || r === R.GRAVES;
  api.REGION_LEVEL = REGION_LEVEL;
  /** The night amount, 0 (noon) to 1 (midnight). */
  api.night = () => { const h = AI.hourNow(); if (h >= 7 && h < 17) return 0; if (h >= 17 && h < 20) return (h - 17) / 3; if (h >= 5 && h < 7) return 1 - (h - 5) / 2; return 1; };
  api.isNight = () => api.night() > 0.6;

  /** Move the player to another zone and fill it with its residents. */
  api.enterZone = function (id, x, y, silent) {
    const z = World.zones[id]; if (!z) return;
    if (G.domain) { G.domain = null; G.clash = null; G.cinematic = null; }
    G.zone = z; G.actors = [G.player]; G.fx = []; G.pickups = []; G.boss = null; Lore.onZone(); Tactics.onZone(); Flow.onZone();
    const p = G.player; p.x = x; p.y = y; p.z = 0; p.vx = p.vy = p.vz = 0; p.summons = [];
    Render.parts.length = 0;
    Render.cam.x = (x - y) * TW / 2; Render.cam.y = (x + y) * TH / 2 - 10;
    if (!silent) { Sound.play('door'); G.fade = 0.5; }
    populate(z);
    G.zoneBanner = { t: 0, text: z.indoor ? z.name : REGIONS[World.regionAt(z, x, y)] };
    musicFor(true);
    Sound.ambience(z.ambient === 'none' ? null : z.ambient, 0.5);
    Quests.event('zone', { zone: id });
    spawnT = 3;
  };
  function npc(o) {
    const lk = o.look || randomLook(o.seed || rng() * 1000);
    const a = Combat.makeActor(Object.assign({ kind: 'npc', team: 'npc', draw: 'human', look: lk, hp: 50, speed: 1.6 + rng() * 0.6, size: 0.26, ai: { t: 0, home: { x: o.x, y: o.y } }, sched: 'civilian' }, o));
    G.actors.push(a); return a;
  }
  function randomLook(seed) {
    const h = i => hash2(seed, i, 77);
    return { hair: HAIR_COLORS[Math.floor(h(1) * 5) === 1 ? 4 : Math.floor(h(1) * HAIR_COLORS.length)], hairStyle: HAIR_STYLES[Math.floor(h(2) * HAIR_STYLES.length)], skin: SKIN_TONES[Math.floor(h(3) * 5)], eyes: '#2a2a3a', outfit: 6 + Math.floor(h(4) * 4), acc: h(5) < 0.15 ? 'glasses' : 'none', civ: true, civCol: ['#c0392b', '#2e6fbf', '#e8b84a', '#6fc28a', '#f4f0e0', '#3a3a44', '#d08ab0', '#7a5aa8'][Math.floor(h(6) * 8)] };
  }
  api.randomLook = randomLook;
  const LOOK_YAGA = { hair: '#8a8a92', hairStyle: 'slick', skin: '#f2cfb0', eyes: '#4e9a54', outfit: 10, acc: 'none', face: 'stern', scar: 'cheek' };
  const LOOK_KEEPER = { hair: '#9aa6c9', hairStyle: 'short', skin: '#e8b88f', eyes: '#2a2a3a', outfit: 7, acc: 'none' };
  /** The people and fixtures that live in a zone. */
  function populate(z) {
    const m = z.marks, s = Prog.save;
    // training dummies stand where the dummy props are
    for (const pr of z.props) if (pr.kind === 'dummy') { const d = Combat.spawnEnemy('dummy', pr.x, pr.y, 1); d.team = 'curse'; d.ai.aggro = false; }
    if (z.id === 'overworld') {
      const c = m.courtyard;
      npc({ name: 'Instructor Okabe', who: 'yaga', x: c.x + 1.5, y: c.y - 1, fixed: true, look: LOOK_YAGA, voice: 0.7, talk: talkYaga, idlePose: 'stand' });
      npc({ name: 'Ramen Chef', who: 'chef', x: m.ramenStall.x, y: m.ramenStall.y + 1.2, fixed: true, look: { hair: '#f4f0e0', hairStyle: 'buzz', skin: '#e8b88f', eyes: '#2a2a3a', outfit: 7, acc: 'none' }, voice: 0.9, talk: talkChef });
      npc({ name: 'Mrs. Hayashi', who: 'catowner', x: m.catOwner.x, y: m.catOwner.y, fixed: true, look: { hair: '#9aa6c9', hairStyle: 'bun', skin: '#f6d4b4', eyes: '#2a2a3a', outfit: 8, acc: 'glasses' }, voice: 1.3, talk: talkCat });
      // students around school
      for (let i = 0; i < 6; i++) { const sp = pick(z.npcSpots.school); npc({ name: 'Student', x: sp[0], y: sp[1], sched: 'student', look: Object.assign(randomLook(i * 13 + 5), { outfit: rng() < 0.5 ? 0 : 2, civ: false }), talk: [pick(['Did you hear? Something big is living in the forest.', 'Yaga-sensei is scary but fair.', 'I heard there is a sorcerer killer on the tower roof at night. Probably a rumour.', 'The konbini sells cursed energy drinks. They taste like batteries.'])] }); }
      civT = 0; fillCivilians(true);
      if (s.flags.todoRoams && !Quests.state('todo')) { const sp = pick(z.npcSpots.sidewalks); npc({ name: 'Goro Tachibana', who: 'todo', x: sp[0], y: sp[1], fixed: true, lingers: true, look: ENEMIES.todo.look, voice: 0.7, talk: talkTodo, scale: 1.3, after(a) { a.alive = false; a.state = 'dead'; a.alpha = 0; a.st = 2; Quests.start('todo', true); Quests.bossAt('todo', 'overworld', null, { x: a.x, y: a.y }); } }); }
    } else if (z.interior) {
      const k = z.interior;
      if (m.keeper) {
        const shop = SHOP_STOCK[k];
        const who = k === 'dorm' ? 'dormkeeper' : k + 'keeper';
        npc({ name: { konbini: 'Konbini Clerk', armory: 'Tool Smith', blackmarket: 'Broker', dorm: 'Dorm Senpai', infirmary: 'Doctor Ieiri', hall: 'Principal' }[k] || 'Resident', who, x: m.keeper.x, y: m.keeper.y, fixed: true, look: k === 'blackmarket' ? { hair: '#1b1a22', hairStyle: 'slick', skin: '#e8b88f', eyes: '#c0392b', outfit: 5, acc: 'mask' } : k === 'infirmary' ? { hair: '#3b2a1c', hairStyle: 'long', skin: '#f6d4b4', eyes: '#2a2a3a', outfit: 1, acc: 'none' } : LOOK_KEEPER, voice: 1, shop: shop ? k : null, talk: shop ? (() => ['Take a look.']) : talkKeeper(k), after: shop ? () => UI.openShop(k) : (k === 'infirmary' ? () => { G.player.hp = G.player.maxHp; G.player.status = {}; Sound.play('rest'); UI.toast('Healed.'); } : null) });
      }
      if (m.trainer) npc({ name: 'Dojo Master', who: 'trainer', x: m.trainer.x, y: m.trainer.y, fixed: true, look: { hair: '#f4f0e0', hairStyle: 'bun', skin: '#c98d63', eyes: '#2a2a3a', outfit: 3, acc: 'scar' }, voice: 0.6, talk: talkTrainer, idlePose: 'meditate' });
    } else if (z.id === 'subway') {
      for (let i = 0; i < 5; i++) { const p = World.randomFree(z, null, 20, 30, 2, 18); if (p) Combat.spawnEnemy(pick(['transfigured', 'transfigured', 'crawler']), p.x, p.y, Math.max(8, s.level)); }
    } else if (z.id === 'rooftop') {
      if (api.isNight() && !(Quests.state('toji') && Quests.state('toji').done)) Combat.setTimeoutStep(null, 1.2, () => { if (G.zone.id === 'rooftop') { Quests.start('toji', true); Quests.bossAt('toji', 'rooftop', 'boss'); } });
    }
    Lore.populate(z);
  }
  // ---- dialogue scripts ----
  function talkYaga() {
    const q = Quests.state('m1'), s = Prog.save;
    if (!q || q.step === 0) return ['So you are the new student. ' + s.char.name + ', was it?', 'Curses are born from human fear. Sorcerers exorcise them. That is the job.', 'Hit the dummies at the training ground first. J for light, K for heavy, L to block.', 'Then we will see if you can handle a real curse.'];
    if (!q.done) return ['The dummies will not hit back. Curses will.', 'Remember: Shift to dodge. Dodge right as a hit lands and time slows down.'];
    const m2 = Quests.state('m2');
    if (m2 && !m2.done) return ['Patrol the city east of the river. Exorcise what you find.', 'Rest at a shrine to save. You will lose some yen if you fall.'];
    return ['Grade ' + RANKS[s.rank].short + '. Hm. Keep going.', 'Spend your skill points in the TAB menu. A sorcerer who stops growing dies.'];
  }
  function talkChef() {
    const q = Quests.state('ramen');
    if (!q) { Combat.setTimeoutStep(null, 0.1, () => { Quests.start('ramen'); Prog.addItem('ramen'); }); return ['You are from that school on the hill, right?', 'Take this ramen to the dormitory. Fast, before it goes cold!']; }
    if (!q.done) return ['Hurry! It is getting cold!'];
    return ['Thanks for the delivery. Come back hungry.'];
  }
  function talkCat() {
    const q = Quests.state('cat');
    if (!q) { Combat.setTimeoutStep(null, 0.1, () => Quests.start('cat')); return ['Oh, a sorcerer? Please, my cat Mochi ran off.', 'She loves boxes. Somewhere east of here, past the houses.']; }
    if (!q.done && q.step === 1) { Prog.save.items.cat = 0; return ['MOCHI! You found her!', 'Thank you, thank you. Take this charm, it was my husband\'s.']; }
    if (!q.done) return ['Please find Mochi. She likes boxes.'];
    return ['Mochi says hello. Well, she glares. Same thing.'];
  }
  function talkTrainer() {
    const q1 = Quests.state('dojo'), q2 = Quests.state('dojo2');
    if (!q1) { Combat.setTimeoutStep(null, 0.1, () => Quests.start('dojo')); return ['Crimson Spark. Cursed energy applied within a millionth of a second of the impact.', 'In your body: press K a second time just before a heavy strike lands.', 'Land three, then come back.']; }
    if (!q1.done) return q1.step === 1 ? ['Good. You felt the rhythm. Here, this bead will help you find it again.'] : ['Three Crimson Sparkes. Feel for the moment right before contact.'];
    if (!q2) { Combat.setTimeoutStep(null, 0.1, () => Quests.start('dojo2')); return ['Next: reading. Tap L the instant a blow arrives to parry.', 'Or tap Shift into it to slip past in slow motion. Five of each.']; }
    if (!q2.done) return q2.step === 2 ? ['You can read a fight now. Take the fang.'] : ['Five parries, five perfect dodges.'];
    return ['Nothing left to teach you here. The rest is out there.'];
  }
  function talkKeeper(k) {
    return () => {
      if (k === 'dormkeeper' || k === 'dorm') { const q = Quests.state('ramen'); if (q && !q.done) { Prog.save.items.ramen = 0; return ['Is that... ramen from the stall? You are a hero.']; } return ['Lights out at midnight. Nobody follows that rule.']; }
      if (k === 'infirmary') return ['Lie down. I will patch you up.'];
      if (k === 'hall') return ['The higher-ups watch every promotion.', 'Grade 1 sorcerers may learn to expand a domain. Few manage it.'];
      return ['...'];
    };
  }
  function talkTodo(a) {
    return ['You. New kid. I hear you hit hard.', 'Let us trade places a few times and see who is left standing. Show me those fists!'];
  }
  // ---- per-step world update ----
  api.update = function (dt) {
    const s = Prog.save;
    G.day += dt / tune.dayLength; s.stats.time += dt;
    // stipend each morning
    const dayN = Math.floor(G.day - 0.04);
    if (dayN !== stipendDay && AI.hourNow() >= 7 && AI.hourNow() < 8) { if (stipendDay >= 0) { Prog.gainYen(RANKS[s.rank].stipend); UI.toast('Morning stipend: +$' + RANKS[s.rank].stipend); } stipendDay = dayN; }
    // weather
    G.weatherT -= dt;
    if (G.weatherT <= 0) { G.weatherT = tune.weatherChange * rand(0.7, 1.4); G.weather = pick(['clear', 'clear', 'clear', 'rain', 'rain', 'fog']); if (G.zone.id === 'overworld' && World.regionAt(G.zone, G.player.x, G.player.y) === R.CURSED) G.weather = 'cursed'; }
    if (G.zone.id === 'overworld' && cursedRegion(World.regionAt(G.zone, G.player.x, G.player.y))) G.weatherLocal = 'cursed'; else G.weatherLocal = null;
    if (!G.zone.indoor && (G.weather === 'rain') && rng() < 0.9) for (let i = 0; i < 4; i++) { const [wx, wy] = Render.unproj(rng() * LW, rng() * LH); Render.parts.push({ x: wx, y: wy, z: 6, vx: -1, vy: 1, vz: -26, life: 0.4, max: 0.4, col: '#9ab8e0', kind: 'rain', size: 1 }); }
    // pickups
    for (let i = G.pickups.length - 1; i >= 0; i--) {
      if (G.pickups[i].kind === 'mote') { const m = G.pickups[i]; m.t += dt; m.vz -= 14 * dt; m.z = Math.max(0.3, m.z + m.vz * dt); if (Flow.mote(m, dt)) G.pickups.splice(i, 1); continue; }
      const k = G.pickups[i]; k.t += dt; k.vz -= 20 * dt; k.z = Math.max(0, k.z + k.vz * dt); if (k.z === 0) k.vz = Math.abs(k.vz) > 2 ? -k.vz * 0.4 : 0;
      const d = dist(k.x, k.y, G.player.x, G.player.y);
      if (k.t > 0.4 && d < 3.5) { k.x += (G.player.x - k.x) * Math.min(1, dt * 7); k.y += (G.player.y - k.y) * Math.min(1, dt * 7); }
      if (k.t > 0.4 && d < 0.6) { if (k.kind === 'yen') { Prog.gainYen(k.amount); Sound.play('coin'); } else { Prog.addItem(k.kind); Sound.play('pickup'); Combat.popup(G.player, '+' + ITEMS[k.kind].name.toUpperCase(), '#6fe08a'); } G.pickups.splice(i, 1); continue; }
      if (k.t > 40) G.pickups.splice(i, 1);
    }
    questT -= dt; if (questT <= 0) { questT = 0.25; Quests.update(0.25); }
    Lore.update(dt);
    if (G.zone.id === 'overworld') { roam(dt); civilians(dt); randomEvents(dt); }
    else if (G.zone.id === 'subway') subwaySpawns(dt);
    api.checkRescue();
    musicFor(false);
  };
  function regionLevel(r) { return Math.max(REGION_LEVEL[r] || 1, Prog.save.level - 2 + randi(0, 2)); }
  function roam(dt) {
    const p = G.player, z = G.zone, enemies = G.actors.filter(a => a.kind === 'enemy' && a.alive && !a.dummy);
    // despawn far, idle curses
    for (const e of enemies) if (!e.boss && !e.ai.aggro && dist(e.x, e.y, p.x, p.y) > 26) { e.alive = false; e.state = 'dead'; e.st = 2; }
    spawnT -= dt * (api.isNight() ? 1 / tune.nightSpawnMult : 1);
    if (spawnT > 0) return;
    spawnT = tune.spawnInterval * rand(0.7, 1.3);
    if (enemies.length >= tune.maxEnemies || G.boss) return;
    const r = World.regionAt(z, p.x, p.y);
    if (r === R.SCHOOL || r === R.TRAINING) return; // the barrier keeps curses out of school
    const table = z.spawns.find(s => s.region === r); if (!table) return;
    const at = World.randomFree(z, r, p.x, p.y, 9, 14); if (!at) return;
    // a pack: 2-4 small curses, often around a stronger leader (a Grade 3 brute in the city)
    const small = table.kinds.filter(k => ENEMIES[k].grade >= 4 || k === 'spitter'), big = table.kinds.filter(k => ENEMIES[k].grade <= 3 && k !== 'spitter');
    const n = randi(2, 4) + (api.isNight() ? 1 : 0), lv = regionLevel(r);
    if (big.length && rng() < 0.65) { const e = Combat.spawnEnemy(pick(big), at.x, at.y, lv + 1); e.leader = true; }
    for (let i = 0; i < n; i++) { const q = World.randomFree(z, null, at.x, at.y, 0.8, 2.2) || at; Combat.spawnEnemy(pick(small.length ? small : table.kinds), q.x, q.y, lv); }
  }
  function subwaySpawns(dt) {
    spawnT -= dt; if (spawnT > 0) return; spawnT = tune.spawnInterval * 1.3;
    const enemies = G.actors.filter(a => a.kind === 'enemy' && a.alive && !a.dummy);
    if (enemies.length >= 8 || G.boss) return;
    const at = World.randomFree(G.zone, null, G.player.x, G.player.y, 7, 12); if (at) Combat.spawnEnemy(pick(G.zone.spawns[0].kinds), at.x, at.y, Math.max(8, Prog.save.level));
  }
  function civilians(dt) { civT -= dt; if (civT > 0) return; civT = 1.5; fillCivilians(false); }
  function fillCivilians(initial) {
    const p = G.player, z = G.zone, civs = G.actors.filter(a => a.kind === 'npc' && !a.fixed && a.sched !== 'student');
    for (const c of civs) if (dist(c.x, c.y, p.x, p.y) > 30) { c.alive = false; c.state = 'dead'; c.st = 2; }
    const want = Math.round(tune.civilians * (1 - api.night() * 0.7));
    let n = civs.length, tries = 0;
    while (n < want && tries++ < (initial ? 60 : 3)) {
      const sp = pick(z.npcSpots.sidewalks), d = dist(sp[0], sp[1], p.x, p.y);
      if (d > 26 || (!initial && d < 13)) continue;
      const r = World.regionAt(z, sp[0], sp[1]); if (cursedRegion(r)) continue;
      npc({ name: pick(['Office Worker', 'Shopper', 'Commuter', 'Tourist', 'Delivery Rider', 'Grandma', 'Salaryman']), x: sp[0], y: sp[1], sched: pick(['civilian', 'worker']), seed: rng() * 9999, talk: [pick(['Did you feel that chill just now?', 'The trains have been delayed for days. They say it is a gas leak.', 'Are you cosplaying? Nice uniform.', 'My dog will not walk past the old hospital anymore.', 'The ramen stall by the shops is the best in Tokyo.', 'I keep seeing something on the rooftops at night...'])] });
      n++;
    }
  }
  // random events: a curse outbreak, a civilian in danger, an ambush by a curse user
  function randomEvents(dt) {
    eventT += dt; if (eventT < tune.eventInterval || G.boss || G.domain) return;
    eventT = rand(-15, 15);
    const p = G.player, r = World.regionAt(G.zone, p.x, p.y);
    if (r === R.SCHOOL || r === R.TRAINING || !Quests.state('m1') || !Quests.state('m1').done) return;
    const at = World.randomFree(G.zone, null, p.x, p.y, 7, 11); if (!at) return;
    const lv = regionLevel(r), kind = rng();
    // roaming special grades in the cursed south-east after dark
    if ((r === R.CURSED || r === R.VOLCANO) && api.isNight() && Prog.save.level >= 12 && rng() < 0.3) {
      UI.toast('EVENT: a special grade curse is roaming nearby!'); Quests.bossAt(pick(['mahito', 'jogo']), 'overworld', null, at); return;
    }
    if (kind < 0.45) {
      UI.toast('EVENT: a curse outbreak nearby! (red marker)'); G.eventMark = { x: at.x, y: at.y, t: 60 };
      for (let i = 0; i < 5; i++) { const q = World.randomFree(G.zone, null, at.x, at.y, 0, 2.5) || at; const e = Combat.spawnEnemy(pick(['flyhead', 'crawler', 'grinner', 'spitter']), q.x, q.y, lv); e.ai.aggro = i < 2; e.eventMob = true; }
      Render.burst(at.x, at.y, 0.5, 30, 'ce', ['#c040ff', '#3a1a4a'], 3, 1.2);
    } else if (kind < 0.8) {
      UI.toast('EVENT: a civilian is being attacked! Save them.'); G.eventMark = { x: at.x, y: at.y, t: 60 };
      const v = npc({ name: 'Civilian', x: at.x, y: at.y, sched: 'civilian', talk: ['Th-thank you!'], victim: true });
      v.ai.panic = 99;
      for (let i = 0; i < 3; i++) { const q = World.randomFree(G.zone, null, at.x, at.y, 1, 2.5) || at; const e = Combat.spawnEnemy(pick(['crawler', 'lanky', 'grinner']), q.x, q.y, lv); e.eventMob = true; }
      G.rescue = { v, t: 0 };
    } else {
      // the ambush depends on your path: curse users hunt the good, sorcerer hunters hunt the evil, freelancers are often left alone
      const path = Lore.path();
      if (path === 'neutral' && rng() < 0.5) return;
      const evil = path === 'evil' || (path === 'neutral' && rng() < 0.5);
      UI.toast(evil ? 'EVENT: sorcerer hunters have found you!' : 'EVENT: a curse user ambush!');
      for (let i = 0; i < 3; i++) { const q = World.randomFree(G.zone, null, at.x, at.y, 0, 2) || at; const e = Combat.spawnEnemy(i === 2 ? 'warden' : evil ? 'sorchunter' : 'curseuser', q.x, q.y, lv + 1); e.ai.aggro = true; } // iteration 7: a Hex Warden backs the pair up
    }
  }
  api.checkRescue = function () {
    const r = G.rescue; if (!r) return;
    if (!r.v.alive) { G.rescue = null; return; }
    if (!G.actors.some(a => a.eventMob && a.alive)) { G.rescue = null; G.eventMark = null; r.v.ai.panic = 0; const good = Lore.path() === 'good', k = good ? 1.5 : 1; Combat.popup(r.v, Lore.path() === 'evil' ? 'S-STAY AWAY!' : 'THANK YOU!', '#fff'); Prog.gainXp((40 + Prog.save.level * 5) * k); Prog.gainYen(300 * k); if (good) { G.player.hp = Math.min(G.player.maxHp, G.player.hp + G.player.maxHp * 0.3); Render.ring(G.player.x, G.player.y, 0.3, 0.2, 1.4, '#7aff9a', 0.4); } UI.toast('Civilian saved: +XP, +$' + Math.round(300 * k) + (good ? ', healed' : '')); }
  };
  /** Music: zone base, battle when curses are on you, boss for bosses, domain overrides. */
  let lastTrack = null;
  function musicFor(force) {
    let t;
    if (G.domain && (G.domain.state === 'active')) return;
    if (G.boss && G.boss.alive) t = G.boss.def0.music || 'boss';
    else if (G.combatT > 0 && G.actors.some(a => a.kind === 'enemy' && a.alive && !a.dummy && a.ai.aggro && dist(a.x, a.y, G.player.x, G.player.y) < 10)) t = 'battle';
    else if (G.zone.id === 'overworld') { const r = World.regionAt(G.zone, G.player.x, G.player.y); t = r === R.SCHOOL || r === R.TRAINING ? 'school' : cursedRegion(r) ? 'cursed' : api.isNight() ? 'night' : 'city'; }
    else t = G.zone.music || (G.zone.indoor ? 'school' : 'city');
    if (t !== lastTrack || force) { lastTrack = t; Sound.music(t); }
  }
  api.forceMusic = () => { lastTrack = null; };
  return api;
})();
