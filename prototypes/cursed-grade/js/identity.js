// PROTOTYPE - NOT FOR PRODUCTION
// Question: does moving and fighting as a sorcerer feel fluid and powerful enough that you want to keep going from Grade 4 toward Special Grade?
// Date: 2026-12-20
// identity.js — iteration 7: every technique's combat identity. Each one has a role, uneven
// strengths (no technique is good at everything), a defensive and an offensive side, and a
// SIGNATURE: a mechanic only it has, wired into combat (Edge Count, Heat, Kennel, Copy, Tether...).
// Mastery is earned by using a technique well: hits, multi-hits, punishes, weaving it into combos,
// finishing, and each technique's own feats gate its Advanced, Expert and Master stages.
'use strict';

const Identity = (() => {
  const api = {};
  // rate: DMG CTRL MOB DEF SUP SUS, 1-5. def: [kind, text]. ult: what the maximum is for.
  // feats: three [kind, count, text] that gate Advanced, Expert, Master. Kinds: sig, multi, punish,
  // combo (technique right after your strikes), finish, air, range, close, boss.
  const I = (role, rate, def, off, sig, sigDesc, ult, feats) => ({ role, rate, def, off, sig, sigDesc, ult, feats: feats.map(([k, n, text]) => ({ k, n, text })) });
  const ID = {
    limitless: I('CONTROL', [3, 5, 4, 5, 1, 2], ['BARRIER', 'Orbit Wall: up on its own while your CE holds (your win condition, Untouchable). With the guard skill learned, a block is a second wall when the first is down. Blink is the escape.'], 'Pull a crowd into Inward Spiral, throw it with Outward Burst; the two together fuse.',
      'Clear Sight', 'Separate from the Orbit Wall: your eyes read cursed energy so finely that a technique that lands gives back 35% of its cost.', 'DAMAGE',
      [['multi', 6, 'Catch 3 or more in one cast'], ['sig', 25, 'Get energy back with Clear Sight'], ['punish', 12, 'Hit a foe mid-attack with a technique']]),
    shrine: I('DAMAGE', [5, 2, 2, 2, 1, 1], ['COUNTER', 'Blocked shots are cut apart and the shooter takes a Far Cut back.'], 'Slashes land at range with no travel time; Measured Cut takes a share of max HP.',
      'Edge Count', 'Every cut opens the target a little (up to 5). At 5 the next technique cut lands double and it bleeds.', 'DAMAGE',
      [['range', 10, 'Cut a foe from 6 tiles or more'], ['sig', 12, 'Open a foe with a full Edge Count'], ['boss', 30, 'Cut bosses with techniques']]),
    tenshadows: I('SUMMONER', [3, 4, 3, 3, 3, 2], ['EVADE', 'Shadow step: dodges sink into shadow and last longer.'], 'Shades fight on their own; the serpent binds, the kite shocks a line.',
      'Kennel', 'Shades that defeat curses grow for good (+6% each level, up to 10). A shade destroyed in battle must rest: Shade Hounds comes back 8 s later.', 'SUMMON',
      [['combo', 8, 'Strike, then send a shade in'], ['sig', 10, 'Raise the Kennel (shade kills)'], ['multi', 8, 'Shock 3 or more in one cast']]),
    flames: I('DAMAGE', [5, 3, 1, 1, 1, 1], ['NONE', 'Nothing. Fire is all offence: keep them back with it.'], 'Burning damage over time, delayed eruptions and wide areas.',
      'Heat', 'Every fire hit builds Heat. At full the next technique Overheats: x1.5 and everything it touches burns longer.', 'DAMAGE',
      [['multi', 8, 'Burn 3 or more in one cast'], ['sig', 10, 'Overheat'], ['finish', 15, 'Burn foes out with a technique']]),
    idle: I('SURVIVAL', [4, 2, 2, 2, 1, 5], ['HEAL', 'Reshaping: casting spends your Shaping to repair your own body.'], 'Soul damage ignores guard and defence; you must be close.',
      'Shaping', 'Your strikes build Shaping (up to 6). A cast spends it: +8% technique damage and 2% health back for each stack.', 'TRANSFORM',
      [['close', 12, 'Touch a soul from point blank'], ['sig', 12, 'Reshape with 3+ stacks'], ['combo', 15, 'Weave a technique into your strikes']]),
    blood: I('DAMAGE', [4, 1, 2, 1, 1, 2], ['NONE', 'Heart Surge trades health for power; nothing protects you.'], 'Red Needle pierces from range at supersonic speed.',
      'Blood Pool', 'Damage you take fills the Pool. At 50 or more, Red Needle draws on it: x1.8.', 'DAMAGE',
      [['range', 10, 'Pierce a foe from 6 tiles or more'], ['sig', 10, 'Fire a Pool-fed Needle'], ['punish', 12, 'Hit a foe mid-attack']]),
    boogie: I('MOBILITY', [2, 3, 5, 3, 3, 1], ['EVADE', 'Swap out of danger: a swap is a dodge they cannot follow.'], 'Low damage, all positioning: swap, confuse, strike from the side they did not watch.',
      'Clap Read', 'After a swap they lose track of you: your next strike within 1.4 s is critical and leaves them dizzy.', 'CONTROL',
      [['sig', 12, 'Land a Clap Read strike'], ['combo', 10, 'Swap into a combo'], ['punish', 10, 'Swap a foe out of its attack']]),
    speech: I('CONTROL', [3, 5, 1, 1, 2, 1], ['NONE', 'No guard: the commands are your defence.'], 'Freezes, kneels and hurls crowds; commands cannot be blocked.',
      'Strain', 'Each command strains your throat; strain weakens the next command and at the limit your voice gives out (stunned). Rest lets it fall.', 'CONTROL',
      [['multi', 8, 'Command 3 or more at once'], ['sig', 12, 'Land a command at low strain'], ['punish', 10, 'Stop a foe mid-attack']]),
    strawdoll: I('SET-UP', [4, 3, 1, 1, 1, 1], ['NONE', 'None: kill it before it reaches you.'], 'Nails, then echoes through every nail wherever the foe is.',
      'Deep Nail', 'Strike a nailed foe to drive the nail deeper (up to 3). Each depth adds 25% to your technique hits on it.', 'DAMAGE',
      [['sig', 10, 'Drive a nail 3 deep'], ['range', 10, 'Echo a foe from 6+ tiles'], ['multi', 8, 'Echo through 3 or more']]),
    ratio: I('DAMAGE', [5, 1, 2, 2, 1, 1], ['NONE', 'None: the answer is to end it first.'], 'Weak points make every hit critical; executions on one target.',
      'Weak Point', 'Land 4 strikes on the same foe without switching and its weak point shows: marked (every hit critical) for 2.5 s.', 'DAMAGE',
      [['sig', 12, 'Expose a weak point'], ['boss', 25, 'Hit bosses with techniques'], ['finish', 12, 'Execute with a technique']]),
    csm: I('SUMMONER', [4, 3, 1, 2, 2, 2], ['SUMMON', 'Bodies: summoned curses stand between you and the threat.'], 'An army of what you have exorcised, then a blast made of it.',
      'Stock', 'Each curse you have swallowed (up to 6) makes your summons and blasts 5% stronger.', 'DAMAGE',
      [['sig', 6, 'Swallow curses'], ['multi', 8, 'Hit 3 or more with one cast'], ['combo', 10, 'Summon into your combo']]),
    copy: I('VERSATILE', [4, 3, 3, 4, 3, 3], ['BARRIER', 'The guardian guards while you have CE.'], 'A guardian that fights, and whatever you have copied.',
      'Copy', 'When a foe casts a technique near you, you copy it. Your third ability then becomes that technique, once, and the copy is spent.', 'SUMMON',
      [['sig', 6, 'Use a copied technique'], ['multi', 8, 'Hit 3 or more at once'], ['boss', 25, 'Hit bosses with techniques']]),
    projection: I('MOBILITY', [3, 3, 5, 3, 1, 1], ['EVADE', 'Speed: nothing to block with, everything to avoid with.'], 'Frame dashes and frozen frames.',
      'Frame Rule', 'Keep moving fast to bank 24 frames (a hit resets them). At 24 your next strike locks the foe in a frame for 1 s.', 'CONTROL',
      [['sig', 12, 'Frame-lock a foe'], ['close', 12, 'Strike from point blank'], ['punish', 10, 'Catch a foe mid-attack']]),
    construction: I('SURVIVAL', [2, 2, 1, 4, 2, 3], ['BARRIER', 'Construct Wall: cover that stops shots and curses.'], 'Cheap shots, spikes and cover, cast after cast.',
      'Stockpile', 'Out of a fight you stockpile matter: up to 3 charges, one every 4 s. Each makes an ability free.', 'DAMAGE',
      [['range', 10, 'Shoot a foe from 6+ tiles'], ['multi', 6, 'Spike 3 or more'], ['sig', 20, 'Spend stockpiled charges']]),
    sky: I('CONTROL', [3, 4, 2, 4, 1, 1], ['COUNTER', 'Sky Wall throws their shots back at them.'], 'Launches, folds and shockwaves.',
      'Horizon', 'Foes in the air are under your sky: your techniques hit them 35% harder.', 'CONTROL',
      [['air', 12, 'Hit a foe in the air'], ['sig', 15, 'Horizon hits'], ['multi', 8, 'Fold 3 or more at once']]),
    blackbird: I('SUPPORT', [2, 2, 2, 1, 4, 1], ['NONE', 'None: the flock watches, it does not shield.'], 'Homing crows, marks that make every hit critical for you and your allies.',
      'Flock', 'Every 5 hits a crow joins you (up to 5). The flock pecks the nearest curse and marks it; out of a fight they leave one by one.', 'DAMAGE',
      [['sig', 10, 'Gather a full flock'], ['range', 10, 'Hit a foe from 6+ tiles'], ['multi', 8, 'Hit 3 or more at once']]),
    ice: I('CONTROL', [3, 5, 1, 2, 1, 1], ['NONE', 'None: freeze them before they reach you.'], 'Freeze, then shatter with a heavy hit.',
      'Brittle', 'A shatter breaks the cold loose: every curse within 2 tiles freezes for 0.8 s.', 'CONTROL',
      [['sig', 10, 'Chain a Brittle freeze'], ['multi', 8, 'Freeze 3 or more'], ['combo', 12, 'Weave frost into your strikes']]),
    starrage: I('SURVIVAL', [4, 1, 1, 5, 1, 3], ['ARMOUR', 'Mass Increase: super armour and half damage.'], 'Few, huge hits.',
      'Stored Mass', 'Hits you take under Mass Increase are stored; your next technique hit releases it as extra damage.', 'DAMAGE',
      [['sig', 10, 'Release 50+ stored mass'], ['close', 12, 'Hit from point blank'], ['boss', 25, 'Hit bosses with techniques']]),
    restriction: I('MOBILITY', [4, 1, 5, 3, 1, 1], ['EVADE', 'No energy to find: sure-hits miss you; the rest you dodge.'], 'Steel and speed, abilities that cost nothing.',
      'Hunter\'s Read', 'A perfect dodge or parry refills your stamina and gives 2.5 s of +30% damage and speed.', 'DAMAGE',
      [['sig', 12, 'Read a foe (perfect dodge or parry)'], ['punish', 12, 'Punish a foe mid-attack'], ['finish', 12, 'Finish with an ability']]),
    divergent: I('DAMAGE', [4, 1, 2, 2, 1, 1], ['NONE', 'None: hit first.'], 'Two impacts per punch; Crimson Spark chains.',
      'Lag', 'Every third strike in a row sends a late impact through the foe a beat after the fist.', 'DAMAGE',
      [['sig', 20, 'Land lagging impacts'], ['combo', 12, 'Weave a technique into your strikes'], ['close', 12, 'Hit from point blank']]),
    gravity: I('CONTROL', [3, 5, 3, 2, 1, 1], ['EVADE', 'Featherfall: high jumps and floating falls.'], 'Weight up, weight down: slams, floats, juggles.',
      'Heavy Ground', 'Foes knocked to the floor are pinned by weight: everything you hit them with there is 30% harder.', 'CONTROL',
      [['air', 10, 'Hit a floating foe'], ['sig', 12, 'Hit a pinned foe'], ['multi', 8, 'Crush 3 or more']]),
    plants: I('SUPPORT', [2, 3, 1, 3, 4, 5], ['HEAL', 'Bloom Field heals you; roots hold the line.'], 'Seeds that root after a fuse, vines that pull.',
      'Rooted', 'Stand still for a second and you take root: 30% less damage and you heal 1% a second until you move.', 'SUPPORT',
      [['sig', 12, 'Take a hit while rooted'], ['multi', 8, 'Root 3 or more'], ['punish', 10, 'Catch a foe mid-attack']]),
    tides: I('CONTROL', [2, 4, 2, 2, 2, 1], ['NONE', 'None: wash them away instead.'], 'Waves and soaking that set up frost and put out fire.',
      'Current', 'Soaked foes are carried by the water: your hits throw them 60% further, and a soaked wall splat hits 50% harder.', 'CONTROL',
      [['sig', 8, 'Splat a soaked foe into a wall'], ['multi', 8, 'Soak 3 or more'], ['range', 10, 'Hit from 6+ tiles']]),
    rot: I('ATTRITION', [4, 2, 1, 1, 1, 1], ['NONE', 'None: they rot while you avoid them.'], 'Rot stacks shred armour and fester.',
      'Contagion', 'A curse that dies rotting passes its rot to the nearest curse.', 'DAMAGE',
      [['sig', 8, 'Spread rot by a kill'], ['close', 12, 'Touch from point blank'], ['multi', 8, 'Rot 3 or more']]),
    luck: I('GAMBLER', [3, 1, 2, 1, 1, 5], ['HEAL', 'Jackpot regeneration; nothing before it.'], 'Odds that climb with every hit until the jackpot.',
      'Last Chip', 'During a jackpot your health cannot fall below 1: ride the luck out.', 'STATE',
      [['sig', 4, 'Survive on the Last Chip'], ['combo', 12, 'Weave a technique into your strikes'], ['boss', 20, 'Hit bosses with techniques']]),
    puppet: I('SUMMONER', [3, 2, 3, 4, 2, 2], ['SUMMON', 'The puppet takes a third of every hit while it stands.'], 'A second body that fights and fires.',
      'Overclock', 'While the puppet is within 4 tiles it follows every strike of yours with one of its own.', 'SUMMON',
      [['sig', 20, 'Overclock follow-ups'], ['combo', 10, 'Weave a technique into your strikes'], ['range', 10, 'Hit from 6+ tiles']]),
    sound: I('SUPPORT', [3, 3, 1, 2, 4, 1], ['COUNTER', 'Hum guard: a block on the beat stuns the attacker.'], 'Stuns, knockback and Echo Mark, which makes everyone hit harder.',
      'Crescendo', 'Three abilities in a row on the beat swell into a fourth that hits twice as hard.', 'CONTROL',
      [['sig', 8, 'Reach a Crescendo'], ['multi', 8, 'Stun 3 or more'], ['punish', 10, 'Stop a foe mid-attack']]),
    earth: I('SURVIVAL', [3, 3, 1, 5, 2, 2], ['BARRIER', 'Stone Wall: real terrain they must break.'], 'Pillars launch, boulders bury.',
      'Stone Plates', 'Each ability gives you a stone plate (up to 3). A plate takes half of the next hit and breaks.', 'CONTROL',
      [['sig', 12, 'Break plates on hits'], ['air', 10, 'Hit a launched foe'], ['multi', 8, 'Hit 3 or more']]),
    hair: I('CONTROL', [2, 4, 4, 2, 1, 1], ['COUNTER', 'Coil guard catches technique shots.'], 'Pulls, binds and flight.',
      'Tether', 'A hair hit tethers the foe for 3 s. Dodge while it is tethered to reel it in to you, stunned.', 'CONTROL',
      [['sig', 10, 'Reel in a tethered foe'], ['range', 10, 'Hit from 6+ tiles'], ['punish', 10, 'Catch a foe mid-attack']]),
    burst: I('DAMAGE', [5, 1, 1, 1, 1, 1], ['NONE', 'None: you are the bomb.'], 'Spend health for blasts that grow as you weaken.',
      'Last Fuse', 'A killing blow sets you off instead: you keep 1 HP and explode. Once a minute.', 'DAMAGE',
      [['sig', 3, 'Survive on the Last Fuse'], ['close', 12, 'Blast from point blank'], ['multi', 8, 'Blast 3 or more']]),
  };
  api.ID = ID;
  api.RATE_NAMES = ['DMG', 'CTRL', 'MOB', 'DEF', 'SUP', 'SUS'];
  api.of = id => ID[id] || null;

  // ---- feats: mastery earned by skilled use ---------------------------------------------------------
  const isP = a => a === G.player && Prog.save;
  function featsOf(id) { const s = Prog.save; s.feats = s.feats || {}; return (s.feats[id] = s.feats[id] || [0, 0, 0]); }
  api.featsOf = featsOf;
  api.featNeed = (id, i) => Math.max(1, Math.round(ID[id].feats[i].n * tune.featScale));
  api.featDone = (id, i) => !!ID[id] && featsOf(id)[i] >= api.featNeed(id, i);
  api.featText = (id, i) => ID[id] ? ID[id].feats[i].text + ' (' + Math.min(featsOf(id)[i], api.featNeed(id, i)) + '/' + api.featNeed(id, i) + ')' : '';
  /** A skilled use happened. Counts toward the technique's feats and gives mastery points. Once per cast. */
  function feat(a, k) {
    if (!isP(a)) return;
    const id = a.techs[0], D = ID[id]; if (!D) return;
    const c = a.lastCast;
    if (c && G.time - c.t < 4) { if (c.feats.has(k)) return; c.feats.add(k); }
    else if (k !== 'sig') return;
    else { a.sigFeatT = a.sigFeatT || 0; if (G.time - a.sigFeatT < 1) return; a.sigFeatT = G.time; }
    Prog.masteryGain(id, tune.masteryFeat);
    const F = featsOf(id);
    D.feats.forEach((f, i) => {
      if (f.k !== k || F[i] >= api.featNeed(id, i)) return;
      F[i]++;
      if (F[i] === api.featNeed(id, i)) { UI.toast('FEAT DONE: ' + f.text + '. ' + Codex.STAGES[i + 2].name + ' stage can open.'); Sound.play('quest'); Codex.onLevel(id); }
    });
  }
  api.feat = feat;

  // ---- signature hooks ------------------------------------------------------------------------------
  const pop = (b, t, c) => Combat.popup(b, t, c);
  const T = a => a.techs[0];
  /** A technique was cast (player only). Returns a cost override, or null. */
  api.cast = function (a, slot, cost) {
    if (!isP(a)) return cost;
    const id = T(a); let c = cost;
    a.lastCast = { id, slot, t: G.time, cost, hits: new Set(), feats: new Set(), refunded: false };
    WinCon.cast(a, slot);
    if (id === 'construction' && a.sig >= 1 && cost > 0) { a.sig -= 1; c = 0; pop(a, 'STOCKPILE', '#c8b8a8'); feat(a, 'sig'); }
    if (id === 'flames' && a.sig >= 100) { a.sig = 0; a.buffs.overheat = 2.5; pop(a, 'OVERHEAT', '#ff7a2a'); Sound.play('fire'); feat(a, 'sig'); }
    if (id === 'idle' && a.sig > 0) { const n = a.sig; a.shapeK = 1 + 0.08 * n; a.buffs.shaped = 3; a.hp = Math.min(a.maxHp, a.hp + a.maxHp * 0.02 * n); a.sig = 0; pop(a, 'RESHAPED x' + n, '#9ad0ff'); if (n >= 3) feat(a, 'sig'); }
    if (id === 'blood' && slot === 0 && a.sig >= 50) { a.sig -= 50; a.buffs.pool = 1.5; pop(a, 'BLOOD POOL', '#c0213a'); feat(a, 'sig'); }
    if (id === 'boogie' && slot === 0) a.buffs.clapread = 1.4;
    if (id === 'speech') { if (a.sig >= 100) { a.sig = 60; Combat.stagger(a, 0.6); pop(a, 'VOICE GIVES OUT', '#ff8a8a'); } a.sigStrainAt = a.sig; a.sig = Math.min(100, a.sig + tune.speechStrain); }
    if (id === 'sound') { const d = G.time - (a.lastBeat || -9); if (d > 0.8 && d < 1.6) { a.sig = (a.sig || 0) + 1; if (a.sig >= 3) { a.sig = 0; a.buffs.crescendo = 1.5; pop(a, 'CRESCENDO', '#e8a8ff'); feat(a, 'sig'); } } else a.sig = 0; }
    if (id === 'earth') a.sig = Math.min(3, (a.sig || 0) + 1);
    return c;
  };
  /** Extra technique damage from signature states (folded into Player.techMul). */
  api.techMul = function (a) {
    if (!a || !a.buffs) return 1;
    let k = 1, id = T(a);
    if (a.buffs.overheat) k *= 1.5;
    if (a.buffs.shaped) k *= a.shapeK || 1;
    if (a.buffs.pool) k *= 1.8;
    if (a.buffs.crescendo) k *= 2;
    if (id === 'speech') k *= 1 - (a.sigStrainAt || 0) / 250;
    if (id === 'csm' && Prog.save) k *= 1 + 0.05 * Math.min(6, (Prog.save.absorbed || []).length);
    return k;
  };
  api.meleeMul = a => a && a.buffs && a.buffs.hunt ? 1.3 : 1;
  /** Before damage, the player's hit: may set info.crit; returns a multiplier. */
  api.deal = function (a, b, info) {
    if (!isP(a) || a.team === b.team) return 1;
    const id = T(a); let k = WinCon.deal(a, b, info);
    if (id === 'shrine' && info.tech && b.cuts >= 5) { b.cuts = 0; k *= 2; Combat.applyStatus(b, 'bleed', 3, a); pop(b, 'OPEN', '#ff3a4a'); feat(a, 'sig'); }
    if (id === 'boogie' && !info.tech && a.buffs.clapread) { delete a.buffs.clapread; info.crit = true; Combat.applyStatus(b, 'dizzy', 0.6, a); pop(b, 'CLAP READ', '#e8b84a'); feat(a, 'sig'); }
    if (id === 'strawdoll' && info.tech && b.nails) { if (b.status.nailed > 0) k *= 1 + 0.25 * b.nails; else b.nails = 0; }
    if (id === 'projection' && !info.tech && a.sig >= 24) { a.sig = 0; Combat.applyStatus(b, 'stop', 1, a); pop(b, 'FRAME LOCK', '#7aff9a'); feat(a, 'sig'); }
    if (id === 'sky' && info.tech && !b.grounded) { k *= 1.35; feat(a, 'sig'); }
    if (id === 'starrage' && info.tech && a.sig > 0) { info.dmg += a.sig * tune.storedMass; if (a.sig >= 50) feat(a, 'sig'); pop(b, 'STORED MASS', '#ffd84f'); a.sig = 0; }
    if (id === 'gravity' && (b.state === 'down' || b.status.slow > 0 && !b.grounded)) { k *= 1.3; if (b.state === 'down') feat(a, 'sig'); }
    if (info.tech && !info.lagged) {
      const d = dist(a.x, a.y, b.x, b.y);
      if (b.state === 'attack' || b.state === 'cast' || (b.ai && b.ai.tell > 0) || a.counterT > 0) feat(a, 'punish');
      if (b.lastMeleeBy === a && G.time - b.lastMeleeT < 1.2) feat(a, 'combo');
      if (!b.grounded) feat(a, 'air');
      if (d >= 6) feat(a, 'range'); if (d <= 1.8) feat(a, 'close');
      if (b.boss) feat(a, 'boss');
    }
    return k;
  };
  /** Knockback multiplier of the player's hit. */
  api.kbMul = (a, b) => isP(a) && T(a) === 'tides' && b.status.wet > 0 ? 1.6 : 1;
  /** After the player's hit landed (dmg dealt). */
  api.after = function (a, b, info, dmg) {
    if (!isP(a) || a.team === b.team) return;
    const id = T(a);
    if (!info.tech) { b.lastMeleeBy = a; b.lastMeleeT = G.time; }
    WinCon.after(a, b, info, dmg);
    if (info.tech && a.lastCast && G.time - a.lastCast.t < 4) {
      const c = a.lastCast;
      if (!c.hits.has(b.id)) { c.hits.add(b.id); if (c.hits.size === 1) Prog.masteryGain(c.id, tune.masteryHit); if (c.hits.size === 3) feat(a, 'multi'); }
      if (id === 'limitless' && !c.refunded && c.cost > 0) { c.refunded = true; a.ce = Math.min(a.maxCe, a.ce + c.cost * 0.35); pop(a, 'CLEAR SIGHT', '#8ad0ff'); feat(a, 'sig'); }
    }
    if (info.tech && !b.alive) feat(a, 'finish');
    if (id === 'shrine' && info.tech && b.alive) { b.cuts = Math.min(5, (b.cuts || 0) + 1); a.sigTarget = b; if (b.cuts === 5) pop(b, 'EDGE 5', '#ff3a4a'); }
    if (id === 'idle' && !info.tech) a.sig = Math.min(6, (a.sig || 0) + 1);
    if (id === 'strawdoll' && !info.tech && b.status.nailed > 0) { b.nails = Math.min(3, (b.nails || 0) + 1); a.sigTarget = b; pop(b, 'DEEPER ' + b.nails, '#e8a84a'); if (b.nails === 3) feat(a, 'sig'); }
    if (id === 'ratio' && !info.tech) { if (a.sigTarget === b) a.sig = (a.sig || 0) + 1; else { a.sigTarget = b; a.sig = 1; } if (a.sig >= 4) { a.sig = 0; Combat.applyStatus(b, 'marked', 2.5, a); pop(b, 'WEAK POINT', '#e8d84a'); feat(a, 'sig'); } }
    if (id === 'flames' && info.tech) a.sig = Math.min(100, (a.sig || 0) + tune.heatPerHit);
    if (id === 'blackbird' && !info.crow) { a.sigHits = (a.sigHits || 0) + 1; if (a.sigHits >= 5) { a.sigHits = 0; if ((a.sig || 0) < 5) { a.sig = (a.sig || 0) + 1; pop(a, 'CROW ' + a.sig, '#8a7aaa'); if (a.sig === 5) feat(a, 'sig'); } } }
    if (id === 'divergent' && !info.tech && !info.lagged && b.alive) { a.sig = (a.sig || 0) + 1; if (a.sig >= 3) { a.sig = 0; const k0 = info.dmg; Combat.setTimeoutStep(a, 0.2, () => { if (b.alive) { Combat.hit(a, b, { dmg: k0 * tune.lagMul, kb: 1, stun: 0.2, lagged: true, hs: 'light', color: ['#8ad0ff', '#fff'] }); pop(b, 'LAG', '#8ad0ff'); feat(a, 'sig'); } }); } }
    if (id === 'hair' && info.tech && b.alive) { b.tether = G.time + 3; a.sigTarget = b; }
    if (id === 'puppet' && !info.tech && !info.lagged) { const pp = a.puppet; if (pp && pp.alive && dist(pp.x, pp.y, b.x, b.y) < 4) Combat.setTimeoutStep(a, 0.25, () => { if (b.alive && pp.alive) { Combat.faceAim(pp); Combat.hit(pp, b, { dmg: info.dmg * 0.4, kb: 2, stun: 0.2, lagged: true, hs: 'light', color: ['#c8a878', '#fff'] }); feat(a, 'sig'); } }); }
  };
  /** The player is about to take damage: returns the damage after signature defences. */
  api.taken = function (a, src, info, dmg) {
    if (!isP(a)) return dmg;
    const id = T(a);
    dmg = WinCon.taken(a, src, info, dmg);
    if (id === 'blood') a.sig = Math.min(100, (a.sig || 0) + dmg * 1.5);
    if (id === 'projection') a.sig = 0;
    if (id === 'starrage' && a.buffs.mass) a.sig = Math.min(200, (a.sig || 0) + dmg);
    if (id === 'plants' && a.sig >= 1) { dmg *= 0.7; feat(a, 'sig'); }
    if (id === 'earth' && a.sig >= 1 && dmg > 2) { a.sig--; dmg *= 0.5; pop(a, 'PLATE', '#b8946a'); Sound.play('crumble'); feat(a, 'sig'); }
    if (id === 'luck' && a.buffs.jackpot && a.hp - dmg < 1) { dmg = Math.max(0, a.hp - 1); pop(a, 'LAST CHIP', '#ffd84f'); feat(a, 'sig'); }
    if (id === 'burst' && a.hp - dmg <= 0 && !(a.sigCd > 0)) {
      dmg = Math.max(0, a.hp - 1); a.sigCd = 60; a.iframes = 0.8; pop(a, 'LAST FUSE', '#ff6a3a'); Sound.play('explode'); Render.flash('#ff6a3a', 0.3); Render.shake(8, 0.4);
      Combat.setTimeoutStep(a, 0.05, () => Combat.hitArea(a, a.x, a.y, 3, { dmg: Tech.base(a, 4), kb: 11, lift: 4, knockdown: true, noBlock: true, tech: true, hs: 'heavy', color: ['#ff6a3a', '#fff'] }));
      feat(a, 'sig');
    }
    return dmg;
  };
  /** The player dodged: Tether reels the foe in. */
  api.dodge = function (a) {
    if (!isP(a) || T(a) !== 'hair') return;
    const b = a.sigTarget;
    if (b && b.alive && b.tether > G.time && dist(a.x, a.y, b.x, b.y) < 10) {
      const ang = Math.atan2(a.y - b.y, a.x - b.x), d = dist(a.x, a.y, b.x, b.y);
      b.vx = Math.cos(ang) * Math.min(14, d * 3); b.vy = Math.sin(ang) * Math.min(14, d * 3); b.tether = 0;
      if (b.state === 'move') { b.state = 'hit'; b.st = 0.5; }
      pop(b, 'REEL IN', '#e86a9a'); Sound.play('grab'); feat(a, 'sig');
    }
  };
  api.perfect = function (a) { if (!isP(a) || T(a) !== 'restriction') return; a.stamina = tune.staminaMax; a.buffs.hunt = 2.5; a.buffs.speed = Math.max(a.buffs.speed || 0, 2.5); pop(a, 'HUNTER\'S READ', '#e8e4f0'); feat(a, 'sig'); };
  api.shatter = function (a, b) {
    if (!isP(a) || T(a) !== 'ice') return;
    let n = 0; for (const c of Combat.enemiesOf(a)) if (c !== b && c.alive && dist(b.x, b.y, c.x, c.y) < 2) { Combat.applyStatus(c, 'frozen', 0.8, a); n++; }
    if (n) { pop(b, 'BRITTLE', '#bfe8ff'); Render.ring(b.x, b.y, 0.3, 0.2, 2, '#bfe8ff', 0.4, 2); feat(a, 'sig'); }
  };
  api.wallSplat = function (b) { const a = b.lastHitBy; if (isP(a) && T(a) === 'tides' && b.status.wet > 0) { feat(a, 'sig'); return 1.5; } return 1; };
  /** A foe died: Contagion, and the Kennel grows when a shade made the kill. */
  api.kill = function (b, killer) {
    const p = G.player; if (!p || !Prog.save) return;
    WinCon.kill(b, killer);
    if (T(p) === 'rot' && b.rot > 0) {
      let best = null, bd = 5; for (const c of Combat.enemiesOf(p)) if (c !== b && c.alive && !c.dummy) { const d = dist(b.x, b.y, c.x, c.y); if (d < bd) { bd = d; best = c; } }
      if (best) { best.rot = Math.min(tune.rotMax, (best.rot || 0) + b.rot); pop(best, 'CONTAGION', '#a8b83a'); feat(p, 'sig'); }
    }
    if (T(p) === 'tenshadows' && killer && killer.summonOf === p) { const s = Prog.save; s.kennel = Math.min(10, (s.kennel || 0) + 0.25); if (Math.floor(s.kennel) > Math.floor(s.kennel - 0.25)) { pop(p, 'KENNEL ' + Math.floor(s.kennel), '#8a7aff'); feat(p, 'sig'); } }
    if (T(p) === 'csm' && killer === p && !b.boss && b.draw !== 'human') feat(p, 'sig');
  };
  /** A summon of the player's was destroyed: a shade must rest. */
  api.summonLost = function (s) {
    const p = G.player; if (!p || s.summonOf !== p || T(p) !== 'tenshadows' || s.life <= 0.05) return;
    p.cds.tenshadows0 = Math.max(p.cds.tenshadows0 || 0, tune.shadeRest); pop(p, 'SHADE BROKEN: RESTING', '#8a7aff');
  };
  /** New summons of the player's grow with the Kennel. */
  api.summoned = function (owner, s) { if (isP(owner) && T(owner) === 'tenshadows') { const k = 1 + 0.06 * Math.floor(Prog.save.kennel || 0); s.dmg *= k; s.hp = s.maxHp = Math.round(s.hp * k); } };
  /** Copy: a foe cast near you. */
  api.seen = function (caster, slot) {
    const p = G.player; if (!p || T(p) !== 'copy' || caster === p || !Combat.opp(caster, p) || slot > 2 || dist(caster.x, caster.y, p.x, p.y) > 9) return;
    const tid = caster.techs[0]; if (!Tech.TECHS[tid] || tid === 'copy' || tid === 'puppet') return;
    if (p.copied && p.copied.t === tid && p.copied.s === slot) return;
    p.copied = { t: tid, s: slot, from: caster }; pop(p, 'COPIED: ' + Tech.TECHS[tid].abilities[slot].name.toUpperCase(), '#e8e4f0'); Sound.play('resonance');
  };
  /** The ability that runs in place of slot 2 when a copy is stored. */
  api.copyFor = function (a, slot) { if (!isP(a) || T(a) !== 'copy' || slot !== 2 || !a.copied) return null; return Tech.TECHS[a.copied.t].abilities[a.copied.s]; };
  api.copySpent = function (a) { if (a.copied) { a.mirrorOf = a.copied.from; a.mirrorT = G.time; pop(a, 'COPY SPENT', '#e8e4f0'); a.copied = null; feat(a, 'sig'); } };
  /** Every step for the player. */
  api.tick = function (a, dt) {
    if (!isP(a)) return;
    const id = T(a), sp = Math.hypot(a.vx, a.vy);
    if (a.sigCd > 0) a.sigCd -= dt;
    if (a.sigTech !== id) { a.sigTech = id; a.sig = 0; a.sigTarget = null; }
    WinCon.tick(a, dt);
    if (id === 'flames') a.sig = Math.max(0, (a.sig || 0) - dt * 2);
    if (id === 'speech') a.sig = Math.max(0, (a.sig || 0) - dt * tune.speechRest);
    if (id === 'projection') { if (a.state === 'move' && sp > tune.sprintSpeed * 0.6) a.sig = Math.min(24, (a.sig || 0) + dt * 12); }
    if (id === 'construction' && !(G.combatT > 0)) a.sig = Math.min(3, (a.sig || 0) + dt / 4);
    if (id === 'plants') { if (a.state === 'move' && sp < 0.3 && a.grounded) { const was = a.sig || 0; a.sig = Math.min(1.5, was + dt); if (a.sig >= 1) { if (was < 1) pop(a, 'ROOTED', '#6fd06a'); a.hp = Math.min(a.maxHp, a.hp + a.maxHp * 0.01 * dt); } } else a.sig = 0; }
    if (id === 'blackbird' && a.sig > 0) {
      a.crowT = (a.crowT || 0) - dt;
      if (a.crowT <= 0) {
        a.crowT = 1.6;
        let best = null, bd = 7; for (const b of Combat.enemiesOf(a)) if (b.alive && !b.dummy) { const d = dist(a.x, a.y, b.x, b.y); if (d < bd) { bd = d; best = b; } }
        if (best) { Combat.hit(a, best, { dmg: Tech.base(a, 0.18) * a.sig, kb: 0.5, stun: 0.05, tech: true, crow: true, lagged: true, status: { marked: 0.8 }, hs: 'light', color: ['#5a4a7a', '#fff'] }); Sound.play('crow'); }
        else if (!(G.combatT > 0)) { a.crowLeave = (a.crowLeave || 0) + 1.6; if (a.crowLeave > 10) { a.crowLeave = 0; a.sig--; } }
      }
    }
  };
  /** Each crow of the Flock circles you. */
  api.drawWorld = function () {
    const p = G.player; if (!p || T(p) !== 'blackbird' || !(p.sig > 0) || !p.alive) return;
    const g = Render.g;
    for (let i = 0; i < p.sig; i++) { const an = G.time * 2 + i / p.sig * TAU, [sx, sy] = Render.proj(p.x + Math.cos(an) * 0.9, p.y + Math.sin(an) * 0.9, p.z + 1.9 + Math.sin(G.time * 6 + i) * 0.15); g.fillStyle = '#1a1424'; g.fillRect(sx - 2, sy - 1, 5, 2); g.fillRect(sx, sy - 2, 1, 1); }
  };
  /** The signature line on the hotbar: name, how full, and a short state. */
  api.hud = function (a) {
    const id = T(a), D = ID[id]; if (!D) return null;
    const s = a.sig || 0, tgt = a.sigTarget && a.sigTarget.alive ? a.sigTarget : null;
    const H = (v, max, label) => ({ name: D.sig, v: clamp(v / max, 0, 1), label });
    switch (id) {
      case 'limitless': return H(1, 1, 'REFUND 35%');
      case 'shrine': return H(tgt ? tgt.cuts || 0 : 0, 5, tgt ? 'EDGE ' + (tgt.cuts || 0) + '/5' : 'NO TARGET');
      case 'tenshadows': return H(Prog.save.kennel || 0, 10, 'KENNEL ' + Math.floor(Prog.save.kennel || 0));
      case 'flames': return H(s, 100, s >= 100 ? 'OVERHEAT READY' : 'HEAT ' + Math.floor(s));
      case 'idle': return H(s, 6, 'SHAPING ' + s);
      case 'blood': return H(s, 100, s >= 50 ? 'POOL READY' : 'POOL ' + Math.floor(s));
      case 'boogie': return H(a.buffs.clapread ? 1 : 0, 1, a.buffs.clapread ? 'STRIKE NOW' : 'SWAP TO READ');
      case 'speech': return H(s, 100, 'STRAIN ' + Math.floor(s));
      case 'strawdoll': return H(tgt ? tgt.nails || 0 : 0, 3, tgt ? 'DEPTH ' + (tgt.nails || 0) : 'NAIL, THEN STRIKE');
      case 'ratio': return H(s, 4, 'READ ' + s + '/4');
      case 'csm': return H((Prog.save.absorbed || []).length, 6, 'STOCK ' + (Prog.save.absorbed || []).length);
      case 'copy': return H(a.copied ? 1 : 0, 1, a.copied ? 'SLOT 3: ' + Tech.TECHS[a.copied.t].abilities[a.copied.s].name.toUpperCase() : 'EMPTY');
      case 'projection': return H(s, 24, s >= 24 ? 'FRAME READY' : Math.floor(s) + '/24 FRAMES');
      case 'construction': return H(s, 3, Math.floor(s) + ' CHARGES');
      case 'sky': return H(1, 1, 'AIRBORNE +35%');
      case 'blackbird': return H(s, 5, s + ' CROWS');
      case 'ice': return H(1, 1, 'SHATTER TO CHAIN');
      case 'starrage': return H(s, 100, 'STORED ' + Math.floor(s));
      case 'restriction': return H(a.buffs.hunt ? 1 : 0, 1, a.buffs.hunt ? 'HUNTING' : 'PERFECT DODGE TO READ');
      case 'divergent': return H(s, 3, 'LAG ' + s + '/3');
      case 'gravity': return H(1, 1, 'DOWNED +30%');
      case 'plants': return H(Math.min(1, s), 1, s >= 1 ? 'ROOTED' : 'STAND STILL');
      case 'tides': return H(1, 1, 'SOAKED FLY FURTHER');
      case 'rot': return H(1, 1, 'CONTAGION');
      case 'luck': return H(a.buffs.jackpot ? 1 : a.odds || 0, 1, a.buffs.jackpot ? 'LAST CHIP' : 'ODDS ' + Math.round((a.odds || 0) * 100) + '%');
      case 'puppet': return H(a.puppet && a.puppet.alive ? 1 : 0, 1, a.puppet && a.puppet.alive ? 'OVERCLOCKED' : 'NO PUPPET');
      case 'sound': return H(s, 3, 'BEAT ' + s + '/3');
      case 'earth': return H(s, 3, s + ' PLATES');
      case 'hair': return H(tgt && tgt.tether > G.time ? 1 : 0, 1, tgt && tgt.tether > G.time ? 'DODGE TO REEL' : 'NO TETHER');
      case 'burst': return H(a.sigCd > 0 ? 1 - a.sigCd / 60 : 1, 1, a.sigCd > 0 ? 'FUSE ' + Math.ceil(a.sigCd) + 'S' : 'FUSE READY');
    }
    return null;
  };
  return api;
})();
