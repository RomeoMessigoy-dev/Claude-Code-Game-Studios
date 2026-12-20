// PROTOTYPE - NOT FOR PRODUCTION
// Question: does moving and fighting as a sorcerer feel fluid and powerful enough that you want to keep going from Grade 4 toward Special Grade?
// Date: 2026-12-19
// codex.js — iteration 5: the technique database and the systems around it. For every technique:
// how it wins, its strengths, weaknesses and counters, its signature combo, its extension (a real
// follow-up on its first ability) and its domain's refinement. Five mastery stages (Beginner to
// Master) with story gates, binding vows that trade one thing for another, the special attributes
// you have (inherited, learned, conditional), and the interaction rules the combat code follows.
'use strict';

const Codex = (() => {
  const api = {};
  // ---- extensions: e = { k: echo | nova | mark | bolt, ... } ----------------------------------
  // echo: a delayed hit at the target. nova: a hit around you. mark: statuses on the target.
  // bolt: n homing shots. rot / odds: Blightmark stacks and Lucky Draw odds on top.
  const E = (name, desc, e) => Object.assign({ name, desc }, e);
  const DB = {
    limitless: { wins: ['Control the space: pull curses in, then throw them out', 'Blink out of every bad position'], mech: 'Space folds toward a point or away from it.', str: ['Huge crowd control', 'Teleport for safety', 'Ultimate erases a whole line'], weak: ['Costly: runs dry in long fights', 'Little damage up close without Blink'], counter: ['Nullpoint Spear passes its guard', 'Zero Energy bodies ignore its sure-hit', 'Fast melee that stays inside the vortex'], combo: 'Inward Spiral > Outward Burst > Blink', ext: E('Spiral Echo', 'Half a second after Inward Spiral, a second vortex snaps shut on the same point.', { k: 'echo', delay: 0.5, r: 2, mul: 1.2, kb: -6, col: '#5ab0ff' }), refine: 5 },
    shrine: { wins: ['Cut from range before they reach you', 'Measured Cut takes a share of max HP: bosses melt'], mech: 'Slashes that land at range, sized to the target.', str: ['Best range in the game', 'Percent damage beats tanks'], weak: ['Weak to blocks', 'Few defensive tools'], counter: ['Blocking (cuts are blockable)', 'Hair guard and Matter Forge stop the shots', 'Closing the gap fast'], combo: 'Far Cut > Measured Cut > Ground Lattice', ext: E('Double Cut', 'Far Cut cuts twice: a second slash lands a beat later and opens a wound.', { k: 'echo', delay: 0.25, r: 1.2, mul: 1, st: { bleed: 2 }, col: '#ff5a6a' }), refine: 5 },
    tenshadows: { wins: ['Let the shades fight while you pick your moment', 'Bind one target and burst it'], mech: 'Shadow summons that fight on their own.', str: ['Two bodies on the field', 'Binds and pulls'], weak: ['Summons die to area attacks', 'Slow to set up'], counter: ['Nullpoint Spear (x4 on summons)', 'Area ultimates', 'Rushing the summoner'], combo: 'Shade Hounds > Shade Serpent > Storm Kite', ext: E('Pack Howl', 'The hounds howl at the target: it is marked (every hit critical) for 3 s.', { k: 'mark', st: { marked: 3 } }), refine: 4 },
    flames: { wins: ['Bury the area in fire and keep it burning', 'Warned eruptions for zone control'], mech: 'Burning damage over time and delayed vents.', str: ['Damage over time', 'Large areas'], weak: ['Wet curses do not burn', 'Telegraphed'], counter: ['Undertow (soaked targets steam the fire out)', 'Dodging the warnings', 'Stone Wall cover'], combo: 'Fault Vent > Spark Beetles > Flame Stream', ext: E('Ember Bloom', 'Three extra embers fly with the beetles and set curses alight.', { k: 'bolt', n: 3, mul: 0.5, st: { burn: 2 }, col: '#ff7a2a' }), refine: 4 },
    idle: { wins: ['Touch the soul: hits that ignore guard and defence', 'Reshape your arm and stay in melee'], mech: 'Soul damage pierces defence.', str: ['Ignores armour', 'Thralls for numbers'], weak: ['Must be close', 'Fragile against range'], counter: ['Keeping distance', 'Stone Wall', 'Freezing it before it closes'], combo: 'Shaped Arm > Core Touch > Thorn Bloom', ext: E('Soul Echo', 'Core Touch rings the soul again a moment later.', { k: 'echo', delay: 0.4, r: 1, mul: 1, st: { soul: 2 }, pierce: true, col: '#9ad0ff' }), refine: 4 },
    blood: { wins: ['Pierce from range with Red Needle', 'Surge and trade hits'], mech: 'Your own blood as ammunition and fuel.', str: ['Fast long shots', 'Self-buff'], weak: ['Heart Surge costs HP', 'Few crowd tools'], counter: ['Blocking the needles', 'Pressure while you are hurt'], combo: 'Heart Surge > Red Needle > Scatter Bloom', ext: E('Rupture', 'Where Red Needle hits, the blood bursts a beat later.', { k: 'echo', delay: 0.6, r: 1.4, mul: 1, st: { bleed: 3 }, col: '#c0213a' }), refine: 3 },
    boogie: { wins: ['Swap positions until they cannot follow', 'Leave curses dizzy and exposed'], mech: 'Trade places with seals.', str: ['Mobility', 'Confusion'], weak: ['Low raw damage', 'Needs targets to swap with'], counter: ['Bosses resist dizziness', 'Area attacks that do not care where you are'], combo: 'Rock Toss > Seal Swap > Feint Seal', ext: E('Afterclap', 'The swap claps around you: nearby curses are left dizzy.', { k: 'nova', r: 2, mul: 0.6, st: { dizzy: 1 }, col: '#e8b84a' }), refine: 3 },
    speech: { wins: ['Stop the crowd with a word', 'Crush a single target'], mech: 'Commands that cost health for power.', str: ['Freezes crowds', 'Unblockable commands'], weak: ['Costs health', 'Short range'], counter: ['Range: stay out of the cone', 'Long fights drain you'], combo: '"Halt" > "Kneel" > "Be Gone"', ext: E('Hold Fast', 'The word lingers: the target is slowed for 3 s after the halt.', { k: 'mark', st: { slow: 3 } }), refine: 4 },
    strawdoll: { wins: ['Nail everything, then echo through every nail', 'Fight from anywhere'], mech: 'Nails resonate when the doll is struck.', str: ['Hits at any distance once nailed', 'Strong set-up payoff'], weak: ['Needs nails in first', 'Slow start'], counter: ['Killing it before the nails land', 'Hair guard catches nails'], combo: 'Pin Volley > Hammer Smash > Echo Strike', ext: E('Spare Nail', 'Two extra nails fly at curses near the target.', { k: 'bolt', n: 2, mul: 0.4, st: { nailed: 3 }, col: '#e8a84a' }), refine: 3 },
    ratio: { wins: ['Mark the weak point and crit everything', 'Execute marked targets'], mech: 'Weak points: every hit is critical.', str: ['Huge burst on one target', 'Self-buff'], weak: ['One target at a time', 'Little crowd control'], counter: ['Crowds', 'Dodging the execution'], combo: 'Fault Mark > Fault Execution > Collapse', ext: E('Fault Spread', 'The weak point shows on curses around it too (marked 2 s).', { k: 'nova', r: 2.5, mul: 0.3, st: { marked: 2 }, at: 'target', col: '#e8d84a' }), refine: 3 },
    csm: { wins: ['Field an army of absorbed curses', 'Spiral them into one blast'], mech: 'Summons that are also ammunition.', str: ['Numbers', 'Big ultimate'], weak: ['Summons die to areas', 'Expensive'], counter: ['Nullpoint Spear', 'Area attacks'], combo: 'Summon Curse > Curse Swarm > Spiral Crush', ext: E('Hungry Spirits', 'Two small spirits break off and hunt.', { k: 'bolt', n: 2, mul: 0.5, col: '#7a5aa8' }), refine: 4 },
    copy: { wins: ['The guardian fights for you', 'Copied commands without the price'], mech: 'A guardian spirit and copied techniques.', str: ['Versatile', 'Guard while you have CE'], weak: ['Very costly', 'Hard to master'], counter: ['Draining your CE', 'Nullpoint Spear'], combo: 'Katana Wave > Guardian Fist > Echo: "Kneel"', ext: E('Second Copy', 'The guardian copies its own fist a beat later.', { k: 'echo', delay: 0.35, r: 1.5, mul: 0.8, col: '#e8e4f0' }), refine: 5 },
    projection: { wins: ['Move faster than they can react', 'Freeze them in frames'], mech: 'Movement in 24 frames; anyone caught is frozen.', str: ['Speed', 'Stuns'], weak: ['Short bursts', 'Low range'], counter: ['Area attacks you run into', 'Bosses (frozen 40% as long)'], combo: 'Acceleration > Frame Dash > Frame Strike', ext: E('Frame Lock', 'The target stays locked in the frame for half a second more.', { k: 'mark', st: { stop: 0.5 } }), refine: 4 },
    construction: { wins: ['Keep shooting', 'Build cover and fight from it'], mech: 'Cheap constructed matter.', str: ['Cheapest abilities', 'Cover'], weak: ['Low damage per shot', 'Walls break'], counter: ['Explosions (Burst Flesh)', 'Breaking the walls'], combo: 'Construct Wall > Construct Bullet > Construct Spikes', ext: E('Spare Rounds', 'Three extra bullets home in.', { k: 'bolt', n: 3, mul: 0.3, col: '#c8b8a8' }), refine: 2 },
    sky: { wins: ['Fold the battlefield', 'Reflect their shots'], mech: 'The sky as a surface you can grab.', str: ['Launches', 'Projectile reflection'], weak: ['Mid damage', 'Mid range'], counter: ['Melee pressure', 'Statuses (it has no cleanse)'], combo: 'Sky Fold > Glass Sky Break > Sky Tilt', ext: E('Aftershock', 'The folded sky snaps back a moment later.', { k: 'echo', delay: 0.5, r: 2, mul: 0.7, kb: 6, col: '#bfe8ff' }), refine: 3 },
    blackbird: { wins: ['Crows everywhere, all the time', 'Mark weak points and dive'], mech: 'A crow swarm and sacrifices.', str: ['Homing damage', 'Marks'], weak: ['Low burst', 'Crows die'], counter: ['Area attacks', 'Hair guard'], combo: 'Crow Eyes > Crow Swarm > Crow Dive', ext: E('Escort Crows', 'Two more crows join, and they mark what they peck.', { k: 'bolt', n: 2, mul: 0.5, st: { marked: 1.5 }, col: '#5a4a7a' }), refine: 3 },
    ice: { wins: ['Freeze, then shatter with a heavy hit', 'Lock crowds in place'], mech: 'Frozen targets take x1.8 from heavy hits.', str: ['Hard control', 'Shatter combos'], weak: ['Bosses freeze less', 'Mid damage'], counter: ['Fire (it melts)', 'Bosses'], combo: 'White Breath > heavy strike (shatter) > Icefall', ext: E('Frost Line', 'The breath leaves the target slowed for 3 s.', { k: 'mark', st: { slow: 3 } }), refine: 3 },
    starrage: { wins: ['Become heavy and trade hits', 'Starling keeps the pressure'], mech: 'Virtual mass: super armour and power.', str: ['Super armour', 'Big single hits'], weak: ['Slow', 'Short range'], counter: ['Kiting', 'Statuses'], combo: 'Mass Increase > Star Punch > Singularity Fist', ext: E('Gravity Well', 'Gaining mass pulls curses around you off balance.', { k: 'nova', r: 2, mul: 0.5, st: { slow: 2 }, kb: -4, col: '#ffd84f' }), refine: 4 },
    restriction: { wins: ['No energy to sense: sure-hits miss you', 'Pure speed and steel'], mech: 'No cursed energy at all: abilities are free.', str: ['No CE cost', 'Immune to sure-hits', 'Strikes pass technique guards (Zero Energy)'], weak: ['No domain', 'No healing art', 'No ranged technique'], counter: ['Pure physical tanks', 'Crowds'], combo: 'Flash Step > Weapon Barrage > Severing Strike', ext: E('Second Step', 'Flash Step cuts again on the way out.', { k: 'echo', delay: 0.2, r: 1.2, mul: 1, col: '#e8e4f0' }), refine: 0 },
    divergent: { wins: ['Two impacts per punch', 'Crimson Spark chains'], mech: 'Energy that lands a beat after the fist.', str: ['Great combos', 'Easy Crimson Spark'], weak: ['Melee only', 'Low range'], counter: ['Range', 'Blocking (two blocked hits)'], combo: 'Focus > Lagging Fist > Rising Kick', ext: E('Third Impact', 'A third, late impact lands on the target.', { k: 'echo', delay: 0.45, r: 1, mul: 0.9, col: '#8ad0ff' }), refine: 3 },
    gravity: { wins: ['Pin curses to the floor and beat them while they are heavy', 'Float curses into the air and juggle'], mech: 'Weight up, weight down: slows, slams, launches, floating.', str: ['Hard control', 'Huge ultimate pull', 'Mobility (Featherfall)'], weak: ['Bosses resist the float', 'Mid damage'], counter: ['Bosses (Unweight only slows them)', 'Range outside the well'], combo: 'Press Down > Unweight > air strikes > Collapse Point', ext: E('Aftermass', 'The weight drops a second time half a second later.', { k: 'echo', delay: 0.5, r: 2, mul: 0.8, st: { slow: 2 }, col: '#9a7aff' }), refine: 4 },
    plants: { wins: ['Seed the ground and let it root them', 'Outlast in your Bloom Field'], mech: 'Seeds burst after a fuse; Bramble Lash sets them off early.', str: ['Roots (nailed)', 'Healing', 'Traps'], weak: ['Delayed damage', 'Fire'], counter: ['Moving off the seeds', 'Flying curses'], combo: 'Seed Scatter > Bramble Lash (pulls them onto the seeds)', ext: E('Late Bloom', 'A fourth seed lands among the others and bursts a little later.', { k: 'echo', delay: 1.6, r: 1.2, mul: 1, st: { nailed: 2 }, col: '#6fd06a' }), refine: 3 },
    tides: { wins: ['Soak everything, then freeze or wash it away', 'Put out fires and fight in your pool'], mech: 'Wet: frost lasts twice as long, fire goes out in steam.', str: ['Knockback', 'Sets up frost', 'Counters fire'], weak: ['Wet targets do not burn (your own fire too)', 'Mid damage'], counter: ['Heavy armour (no knockback)', 'Staying out of the pool'], combo: 'Riptide > Shoal > Tidepool', ext: E('Undercurrent', 'The wave pulls back: curses are dragged toward you and soaked again.', { k: 'echo', delay: 0.6, r: 2, mul: 0.6, kb: -5, st: { wet: 4 }, col: '#3aa8e8' }), refine: 3 },
    rot: { wins: ['Stack rot, then cash it in with Wither', 'Rot eats armour: tanks fall apart'], mech: 'Rot stacks (max 12): -4 defence each, fester over time.', str: ['Shreds defence', 'Damage over time', 'Big payoff'], weak: ['Slow start', 'Stacks fade'], counter: ['Burst before the stacks build', 'Keeping distance'], combo: 'Rot Touch x3 > Spore Cloud > Wither', ext: E('Spreading Rot', 'Rot spreads from the touch to curses around it (+2 rot).', { k: 'nova', r: 2.2, mul: 0.2, rot: 2, at: 'target', col: '#a8b83a' }), refine: 3 },
    luck: { wins: ['Raise the odds and hit the jackpot: free techniques and healing', 'Gamble on huge multipliers'], mech: 'Odds rise with every hit and every miss; a jackpot makes techniques free for 8 s.', str: ['Jackpot is huge', 'Every hit helps'], weak: ['Random', 'Weak before the odds climb'], counter: ['Not letting you land hits', 'Burst while the odds are low'], combo: 'Hot Streak > Spin the Reels > Rolling Strike', ext: E('Lucky Coin', 'A lucky coin flies out and the odds rise again.', { k: 'bolt', n: 1, mul: 0.8, odds: 0.05, col: '#ffd84f' }), refine: 2 },
    puppet: { wins: ['Fight through the puppet: it takes a third of every hit', 'Swap with it to escape'], mech: 'A puppet that fights, fires and trades places with you.', str: ['A second body', 'Escape', 'Damage sharing'], weak: ['No domain', 'Weak without the puppet'], counter: ['Nullpoint Spear (x4 on summons)', 'Killing the puppet first'], combo: 'Deploy Puppet > Puppet Cannon > Swap Strings', ext: E('Spare Arm', 'The puppet\'s spare arm punches the target a beat later.', { k: 'echo', delay: 0.3, r: 1.4, mul: 0.8, col: '#c8a878' }), refine: 0 },
    sound: { wins: ['Cast on the beat for +40%', 'Tune a curse so every hit rings again'], mech: 'Rhythm: 0.8 to 1.6 s after your last ability is the beat.', str: ['Stuns', 'Knockback', 'Echo multiplies everything'], weak: ['Off-beat casting is weak', 'Mid range'], counter: ['Interrupting your rhythm', 'Range'], combo: 'Echo Mark > (beat) Thunderclap > (beat) Pulse', ext: E('Reverb', 'The clap echoes around you a moment later.', { k: 'nova', r: 2.6, mul: 0.6, delay: 0.5, st: { dizzy: 0.5 }, col: '#e8a8ff' }), refine: 4 },
    earth: { wins: ['Raise walls and fight from cover', 'Launch with pillars, bury with boulders'], mech: 'Raises real terrain (walls block movement until smashed).', str: ['Cover', 'Launches', 'Area'], weak: ['No domain', 'Slow'], counter: ['Flying curses', 'Explosions break walls'], combo: 'Stone Wall > Pillar > Quake Step', ext: E('Twin Pillar', 'A second pillar bursts up a beat later.', { k: 'echo', delay: 0.4, r: 1, mul: 1, launch: true, col: '#b8946a' }), refine: 0 },
    hair: { wins: ['Pull curses in from far away', 'Bind and fly'], mech: 'Hair that reaches, binds and spins like a rotor.', str: ['Pulls', 'Binds', 'Flight'], weak: ['No domain', 'Low damage'], counter: ['Heavy armour', 'Bosses (half bind)'], combo: 'Coil Lash > Bind > Thousand Strands', ext: E('Split Ends', 'Two strands split off and pin.', { k: 'bolt', n: 2, mul: 0.5, st: { nailed: 1 }, col: '#e86a9a' }), refine: 0 },
    burst: { wins: ['Spend health for damage: the lower your HP, the bigger the blast', 'Unblockable Detonate up close'], mech: 'Abilities cost HP; damage scales up as HP falls.', str: ['Huge damage when low', 'Unblockable'], weak: ['Costs HP', 'No domain'], counter: ['Burst you down when you are low', 'Healing denial'], combo: 'Shrapnel > Flesh Bomb > Detonate (when low)', ext: E('Shrapnel Shell', 'The bomb splits: a second blast burns.', { k: 'echo', delay: 0.9, r: 2, mul: 0.7, st: { burn: 2 }, col: '#ff6a3a' }), refine: 0 },
  };
  api.DB = DB;

  // ---- mastery stages ----------------------------------------------------------------------------
  const STAGES = [
    { name: 'Beginner', from: 0, col: '#c8c4d8', desc: 'The four abilities as you unlock them in the skill tree.' },
    { name: 'Intermediate', from: 2, col: '#6fc28a', desc: 'Abilities cost 10% less.' },
    // iteration 7: the last three stages open with the technique's own feats (identity.js), not with grinding
    { name: 'Advanced', from: 4, col: '#5ab0ff', feat: 0, desc: 'Extension: your first ability gains its follow-up.' },
    { name: 'Expert', from: 6, col: '#e8b84a', feat: 1, desc: 'Maximum technique costs 25% less and comes back 25% sooner. Domain refinement +1.' },
    { name: 'Master', from: 8, col: '#ff5a7a', feat: 2, desc: 'Maximum technique hits 35% harder. Domain refinement +2.' },
  ];
  api.STAGES = STAGES;
  /** The stage index (0-4) of a technique for the player, gates included. */
  api.stage = function (id) {
    if (!Prog.save) return 0;
    const lvl = Prog.masteryLevel(id); let st = 0;
    for (let i = 1; i < STAGES.length; i++) { const S = STAGES[i]; if (lvl >= S.from && api.gateOk(id, i)) st = i; else break; }
    return st;
  };
  /** A stage's feat is done (or the stage was already reached before feats existed: kept). */
  api.gateOk = function (id, i) { const S = STAGES[i]; if (S.feat == null || !Identity.of(id)) return true; return Identity.featDone(id, S.feat) || api._lastStage(id) >= i; };
  api.gateText = (id, i) => STAGES[i].feat == null ? '' : Identity.featText(id, STAGES[i].feat);
  /** A stage the mastery level has reached but a feat still holds back, or -1. */
  api.heldAt = function (id) { const lvl = Prog.masteryLevel(id), st = api.stage(id), nx = STAGES[st + 1]; return nx && lvl >= nx.from ? st + 1 : -1; };
  api.costMul = (id, slot) => { const st = api.stage(id); return (st >= 1 ? 1 - tune.stageCost : 1) * (st >= 3 && slot === 3 ? 1 - tune.stageUlt : 1) * api.vowFx().cost; };
  api.cdMul = (id, slot) => { const st = api.stage(id); return (st >= 3 && slot === 3 ? 1 - tune.stageUlt : 1) * api.vowFx().cd; };
  /** Refinement of a running domain: the base of its technique plus the caster's stage. */
  api.refineOf = function (d) {
    const id = d.caster.techs[0], base = (DB[id] && DB[id].refine) || 3;
    if (d.caster === G.player) { const st = api.stage(id); return base + (st >= 4 ? 2 : st >= 3 ? 1 : 0); }
    return base + (d.caster.boss ? 1 : 0);
  };
  /** Mastery level went up: say so, and mark a stage change with a beat. */
  api.onLevel = function (id, before, after) {
    const st = api.stage(id), S = STAGES[st];
    if (st > api._lastStage(id)) { UI.toast((Tech.TECHS[id].name + ' - ' + S.name.toUpperCase() + ' STAGE: ' + S.desc).slice(0, 120)); FX.cinema(1.2, { slow: 0.5, zoom: 1.08, focus: G.player, title: S.name.toUpperCase(), col: S.col }); }
    else { const h = api.heldAt(id); if (h > 0 && before != null) UI.toast(STAGES[h].name + ' stage is waiting for a feat: ' + api.gateText(id, h)); }
    Prog.save.stageSeen = Prog.save.stageSeen || {}; Prog.save.stageSeen[id] = Math.max(st, api._lastStage(id));
  };
  api._lastStage = id => ((Prog.save.stageSeen || {})[id] || 0);
  /** Called after an ability runs (player only): the extension, and the Master stage's ultimate. */
  api.afterCast = function (a, id, slot, t, px, py) {
    if (a !== G.player) return;
    const st = api.stage(id);
    if (slot === 3 && st >= 4) a.buffs.masterUlt = 3;
    if (slot === 0 && st >= 2 && DB[id] && DB[id].ext) runExt(a, DB[id].ext, t, px, py);
  };
  function runExt(a, e, t, px, py) {
    const col = e.col || '#fff', at = e.at === 'target' || e.k === 'echo' ? (t ? [t.x, t.y] : [px, py]) : [a.x, a.y];
    const info = () => ({ dmg: Tech.base(a, e.mul || 0.5), kb: e.kb == null ? 2 : e.kb, stun: 0.35, tech: true, status: e.st, pierce: !!e.pierce, launch: !!e.launch, color: [col, '#fff'] });
    const hitAt = (x, y, r) => {
      const caught = Combat.enemiesOf(a).filter(b => b.alive && dist(x, y, b.x, b.y) < r + b.size);
      Combat.hitArea(a, x, y, r, info());
      if (e.rot) for (const b of caught) if (b.alive && !b.dummy) b.rot = Math.min(tune.rotMax, (b.rot || 0) + e.rot);
      Render.ring(x, y, 0.2, 0.2, r, col, 0.3, 2); Render.burst(x, y, 0.6, 8, 'spark', [col, '#fff'], 3, 0.4);
    };
    if (e.k === 'echo' || (e.k === 'nova' && e.delay)) { const [x, y] = at; Combat.setTimeoutStep(a, e.delay || 0.3, () => { const p = e.k === 'nova' ? [a.x, a.y] : [x, y]; hitAt(p[0], p[1], e.r); Sound.play('hit'); }); }
    else if (e.k === 'nova') hitAt(at[0], at[1], e.r);
    else if (e.k === 'mark') { if (t && t.alive) for (const k in e.st) Combat.applyStatus(t, k, e.st[k], a); }
    else if (e.k === 'bolt') for (let i = 0; i < e.n; i++) Tech.proj({ owner: a, x: a.x, y: a.y, z: 0.9, ang: a.aim + (i - (e.n - 1) / 2) * 0.4, speed: 12, r: 0.3, life: 1.4, homing: 6, info: info(), draw() { Tech.orb(this.x, this.y, this.z, 2, col, '#fff', false); } });
    if (e.odds) a.odds = Math.min(0.95, (a.odds || 0) + e.odds);
    Combat.popup(a, e.name.toUpperCase(), col);
  }

  // ---- binding vows: give something up, get something back ---------------------------------------
  const VOWS = {
    none: { name: 'No Vow', desc: 'Nothing promised, nothing gained.' },
    glass: { name: 'Glass Vow', desc: 'Techniques hit 30% harder. You take 25% more damage.' },
    patience: { name: 'Slow Hand', desc: 'Abilities come back 30% slower. Techniques hit 25% harder.' },
    sealed: { name: 'Sealed Barrier', desc: 'You give up Domain Unfurling. Abilities cost 20% less and hit 15% harder.' },
    cornered: { name: 'Cornered Vow', desc: 'Below 30% HP, every hit you land is 40% harder. Above 70% HP, 15% weaker.' },
    body: { name: 'Body for Energy', desc: 'Max cursed energy -40%. Strikes hit 25% harder and you gain 40 max HP.' },
    thrift: { name: 'Spent Well', desc: 'Cursed energy returns 30% slower. Abilities cost 25% less.' },
  };
  const VOW_IDS = Object.keys(VOWS);
  api.VOWS = VOWS; api.VOW_IDS = VOW_IDS;
  api.vow = () => (Prog.save && Prog.save.vow) || 'none';
  /** The vow's effect on the numbers Lore.fx() hands every system. */
  api.vowFx = function () {
    const v = api.vow(), p = G.player, hp = p && p.maxHp ? p.hp / p.maxHp : 1;
    const r = { tech: 1, melee: 1, taken: 1, cost: 1, cd: 1, ceMul: 1, hp: 0, regen: 1 };
    if (v === 'glass') { r.tech = 1.3; r.taken = 1.25; }
    else if (v === 'patience') { r.cd = 1.3; r.tech = 1.25; }
    else if (v === 'sealed') { r.cost = 0.8; r.tech = 1.15; }
    else if (v === 'cornered') { const k = hp < 0.3 ? 1.4 : hp > 0.7 ? 0.85 : 1; r.tech = k; r.melee = k; }
    else if (v === 'body') { r.ceMul = 0.6; r.melee = 1.25; r.hp = 40; }
    else if (v === 'thrift') { r.regen = 0.7; r.cost = 0.75; }
    return r;
  };
  /** Swear a vow. A vow holds for a day: you can change it once each day. */
  api.swear = function (id) {
    const s = Prog.save; if (!VOWS[id] || id === api.vow()) return false;
    if (s.vowDay === s.day && api.vow() !== 'none') { UI.toast('A vow holds until tomorrow. Sleep or wait a day to change it.'); Sound.play('uiBack'); return false; }
    s.vow = id; s.vowDay = s.day; Player.refresh(G.player); Sound.play('learn');
    FX.cinema(1, { slow: 0.5, zoom: 1.06, focus: G.player, title: 'VOW: ' + VOWS[id].name.toUpperCase(), col: '#e8b84a' });
    UI.toast('You swear: ' + VOWS[id].name + '. ' + VOWS[id].desc); return true;
  };

  // ---- special attributes: inherited, learned, conditional ---------------------------------------
  /** Every special attribute, and whether the player has it now. */
  api.attributes = function () {
    const p = G.player, tr = Lore.trait(), has = id => Prog.has(id), sk = id => (SKILLS.find(s => s.id === id) || {});
    const out = [];
    for (const k in Lore.TRAITS) if (k !== 'none') out.push({ cat: 'INHERITED', name: Lore.TRAITS[k].name, on: tr === k, desc: Lore.TRAITS[k].desc });
    for (const id of ['rct', 'bfsense', 'flow', 'simpledomain', 'amplify', 'domain', 'domain2', 'guard', 'counter', 'finisher']) { const S = sk(id); if (S.name) out.push({ cat: 'LEARNED', name: S.name, on: has(id), desc: S.desc }); }
    const T = p && Tech.TECHS[p.techs[0]];
    out.push({ cat: 'CONDITIONAL', name: 'Crimson Spark Zone', on: !!(p && p.bfZone > 0), desc: 'After a Crimson Spark: +15% damage while the chain lasts.' });
    out.push({ cat: 'CONDITIONAL', name: 'Binding Vow', on: api.vow() !== 'none', desc: api.vow() === 'none' ? 'Swear a vow on the VOWS page.' : VOWS[api.vow()].name + ': ' + VOWS[api.vow()].desc });
    out.push({ cat: 'CONDITIONAL', name: 'Extension', on: !!(T && api.stage(p.techs[0]) >= 2), desc: T && DB[p.techs[0]] ? DB[p.techs[0]].ext.name + ': ' + DB[p.techs[0]].ext.desc + ' (Advanced stage)' : '' });
    out.push({ cat: 'CONDITIONAL', name: 'Jackpot', on: !!(p && p.buffs.jackpot), desc: 'Lucky Draw: techniques are free and you heal quickly.' });
    out.push({ cat: 'CONDITIONAL', name: 'Inside your domain', on: !!(G.domain && G.domain.caster === p && G.domain.state === 'active'), desc: 'Sure-hits land on every curse inside.' });
    return out;
  };

  // ---- interaction rules: what the combat code actually does ------------------------------------
  api.INTERACTIONS = [
    ['WET + FROST', 'A soaked curse stays frozen twice as long (DEEP FREEZE).'],
    ['WET + FIRE', 'Fire on a soaked curse goes out in STEAM; soaking a burning curse puts the fire out.'],
    ['FROZEN + HEAVY HIT', 'SHATTER: the heavy hit deals x1.8 and breaks the ice.'],
    ['ROT + ARMOUR', 'Each rot stack takes 4 defence. Wither spends the stacks at once.'],
    ['ECHO', 'A tuned curse takes 25% more from every hit.'],
    ['MARKED', 'Every hit you land on a marked curse is critical.'],
    ['NAILED + RESONANCE', 'Nailed curses take the doll\'s echoes wherever they are.'],
    ['NULLPOINT SPEAR', 'Passes technique guards, strips shields (mass, armour, soul shape), x4 against summons.'],
    ['ZERO ENERGY BODY', 'Your strikes pass technique guards, and sure-hits cannot find you.'],
    ['STILL CIRCLE (L)', 'Inside an enemy domain: blocks most of the sure-hit and all its statuses.'],
    ['DOMAIN AMPLIFICATION', 'Blocking with CE cancels enemy technique hits (8 CE each).'],
    ['DOMAIN CLASH', 'Mash J/K. The better-refined domain pushes harder; Expert and Master raise yours.'],
    ['COIL GUARD', 'Living Coil\'s block catches technique shots and hits.'],
    ['JACKPOT', 'Lucky Draw\'s jackpot: every technique is free for 8 s.'],
  ];
  return api;
})();
