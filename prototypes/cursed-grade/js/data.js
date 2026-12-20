// PROTOTYPE - NOT FOR PRODUCTION
// Question: does moving and fighting as a sorcerer feel fluid and powerful enough that you want to keep going from Grade 4 toward Special Grade?
// Date: 2026-12-19
// data.js — the game's content as data: poses, fighting-style movesets, characters, enemies,
// items, the skill tree, ranks and quests. Numbers that are tuned live sit in config.js.
'use strict';

// ---- Poses -----------------------------------------------------------------------------
// Angles in degrees, facing right. Limbs: 0 = straight down, + = forward. Knee k bends the shin
// back; elbow e bends the forearm forward/up. F = near limb, B = far limb. rot spins the body
// about the hips; crouch lowers the hips in pixels; lean tips the torso forward.
const P0 = { lean: 0, crouch: 0, rot: 0, head: 0, hF: 0, kF: 0, hB: 0, kB: 0, sF: 0, eF: 0, sB: 0, eB: 0, wpn: 0 };
const POSES = {
  stand: { hF: 4, kF: 4, hB: -4, kB: 4, sF: 8, eF: 14, sB: -8, eB: 14 },
  fight: { hF: 22, kF: 24, hB: -18, kB: 18, sF: 45, eF: 85, sB: 30, eB: 95, lean: 6, crouch: 1 },
  jabW: { hF: 22, kF: 24, hB: -18, kB: 18, sF: 30, eF: 115, sB: 30, eB: 100, lean: 2, crouch: 1 },
  jab: { hF: 30, kF: 10, hB: -26, kB: 8, sF: 90, eF: 2, sB: 35, eB: 100, lean: 14 },
  crossW: { hF: 22, kF: 24, hB: -18, kB: 18, sF: 50, eF: 90, sB: 15, eB: 125, lean: -6, crouch: 1 },
  cross: { hF: 32, kF: 20, hB: -32, kB: 4, sF: 28, eF: 105, sB: 92, eB: 0, lean: 20 },
  hookW: { hF: 20, kF: 24, hB: -20, kB: 18, sF: 15, eF: 60, sB: 30, eB: 100, lean: -10, crouch: 2 },
  hook: { hF: 30, kF: 25, hB: -26, kB: 12, sF: 86, eF: 72, sB: 20, eB: 110, lean: 22 },
  upperW: { hF: 42, kF: 72, hB: -22, kB: 60, sF: 8, eF: 125, sB: 30, eB: 100, lean: 16, crouch: 4 },
  upper: { hF: 62, kF: 92, hB: -10, kB: 10, sF: 168, eF: 8, sB: 40, eB: 90, lean: -8, crouch: -2 },
  hayW: { hF: 30, kF: 40, hB: -30, kB: 30, sF: -50, eF: 70, sB: 60, eB: 80, lean: -14, crouch: 3 },
  hay: { hF: 46, kF: 22, hB: -42, kB: 4, sF: 92, eF: 0, sB: -30, eB: 40, lean: 28 },
  knee: { hF: 96, kF: 140, hB: -6, kB: 6, sF: 62, eF: 60, sB: 50, eB: 60, lean: -6, crouch: -2 },
  kickW: { hF: 42, kF: 112, hB: -6, kB: 8, sF: 40, eF: 60, sB: -20, eB: 40, lean: -6 },
  kick: { hF: 96, kF: 0, hB: -6, kB: 10, sF: 50, eF: 40, sB: -42, eB: 20, lean: -22 },
  roundW: { hF: 62, kF: 120, hB: -4, kB: 8, sF: 60, eF: 50, sB: -30, eB: 30, lean: -10 },
  round: { hF: 104, kF: 14, hB: -4, kB: 6, sF: 72, eF: 30, sB: -52, eB: 20, lean: -32, rot: -8 },
  spinKick: { hF: 112, kF: 4, hB: 0, kB: 6, sF: 80, eF: 20, sB: -60, eB: 10, lean: -36, rot: -18 },
  axeW: { hF: 172, kF: 8, hB: -6, kB: 6, sF: 60, eF: 30, sB: -30, eB: 30, lean: -26 },
  axe: { hF: 58, kF: 0, hB: -10, kB: 20, sF: 20, eF: 40, sB: 60, eB: 30, lean: 22 },
  slashW: { hF: 20, kF: 20, hB: -20, kB: 20, sF: 165, eF: 40, sB: 120, eB: 60, lean: -10, wpn: 20 },
  slash: { hF: 34, kF: 18, hB: -28, kB: 8, sF: 66, eF: 0, sB: 40, eB: 60, lean: 20, wpn: -10 },
  bslashW: { hF: 24, kF: 20, hB: -20, kB: 14, sF: 36, eF: -10, sB: 30, eB: 60, lean: 12, wpn: -30 },
  bslash: { hF: 20, kF: 20, hB: -30, kB: 10, sF: 134, eF: 0, sB: 50, eB: 60, lean: -12, wpn: 10 },
  thrustW: { hF: 20, kF: 30, hB: -20, kB: 20, sF: 40, eF: 115, sB: 30, eB: 100, lean: -6, wpn: 90 },
  thrust: { hF: 44, kF: 14, hB: -38, kB: 4, sF: 90, eF: 0, sB: 60, eB: 40, lean: 26, wpn: 0 },
  overW: { hF: 14, kF: 10, hB: -14, kB: 10, sF: 176, eF: 4, sB: 170, eB: 10, lean: -16, crouch: -1, wpn: 0 },
  over: { hF: 44, kF: 32, hB: -32, kB: 10, sF: 78, eF: 0, sB: 74, eB: 0, lean: 32, crouch: 3, wpn: 0 },
  block: { hF: 18, kF: 26, hB: -18, kB: 26, sF: 122, eF: 120, sB: 105, eB: 125, lean: 8, crouch: 2 },
  hurt: { hF: 10, kF: 20, hB: -12, kB: 10, sF: -20, eF: 30, sB: -36, eB: 20, lean: -22, head: -12 },
  hurt2: { hF: 6, kF: 26, hB: -8, kB: 24, sF: 40, eF: 40, sB: 30, eB: 50, lean: 26, head: 10, crouch: 2 },
  down: { hF: 10, kF: 30, hB: 18, kB: 10, sF: 160, eF: 10, sB: 150, eB: 20, rot: -90 },
  getup: { hF: 72, kF: 122, hB: 20, kB: 110, sF: 30, eF: 40, sB: 20, eB: 40, lean: 34, crouch: 6 },
  air: { hF: 52, kF: 82, hB: 10, kB: 92, sF: 60, eF: 50, sB: -20, eB: 40 },
  fall: { hF: 20, kF: 30, hB: -10, kB: 40, sF: 122, eF: 30, sB: 100, eB: 40 },
  land: { hF: 46, kF: 86, hB: 34, kB: 80, sF: 30, eF: 40, sB: 20, eB: 40, lean: 14, crouch: 4 },
  roll: { hF: 100, kF: 140, hB: 90, kB: 140, sF: 80, eF: 90, sB: 80, eB: 90, lean: 40, crouch: 7 },
  dash: { hF: 50, kF: 60, hB: -42, kB: 30, sF: -40, eF: 20, sB: -52, eB: 20, lean: 36 },
  cast: { hF: 26, kF: 10, hB: -22, kB: 8, sF: 92, eF: 0, sB: 30, eB: 60, lean: 8 },
  palm: { hF: 36, kF: 14, hB: -32, kB: 6, sF: 88, eF: 0, sB: 86, eB: 0, lean: 16 },
  sign: { hF: 12, kF: 10, hB: -12, kB: 10, sF: 74, eF: 112, sB: 70, eB: 116, lean: 2 },
  signHigh: { hF: 14, kF: 8, hB: -14, kB: 8, sF: 112, eF: 96, sB: 106, eB: 104, lean: -4 },
  clap: { hF: 20, kF: 20, hB: -20, kB: 20, sF: 80, eF: 32, sB: 80, eB: 32, lean: 4 },
  shout: { hF: 20, kF: 16, hB: -24, kB: 10, sF: 140, eF: 150, sB: 20, eB: 30, lean: -12, head: -10 },
  charge: { hF: 30, kF: 34, hB: -30, kB: 34, sF: 24, eF: 72, sB: 24, eB: 72, lean: 8, crouch: 3 },
  grab: { hF: 30, kF: 20, hB: -26, kB: 10, sF: 86, eF: 16, sB: 86, eB: 26, lean: 14 },
  throw: { hF: 30, kF: 10, hB: -30, kB: 10, sF: 170, eF: 0, sB: 150, eB: 10, lean: -20 },
  stomp: { hF: 12, kF: 0, hB: -12, kB: 20, sF: 50, eF: 60, sB: 40, eB: 60, lean: 10, crouch: 3 },
  summon: { hF: 16, kF: 14, hB: -16, kB: 14, sF: 100, eF: 60, sB: 100, eB: 60 },
  wave: { hF: 4, kF: 4, hB: -4, kB: 4, sF: 170, eF: 24, sB: -8, eB: 14 },
  meditate: { hF: 90, kF: 160, hB: 90, kB: 160, sF: 30, eF: 90, sB: 30, eB: 90, crouch: 6 },
  stagger: { hF: 16, kF: 30, hB: -14, kB: 26, sF: -10, eF: 30, sB: -24, eB: 40, lean: -16, crouch: 2, head: 10 },
  victory: { hF: 4, kF: 4, hB: -4, kB: 4, sF: 176, eF: 0, sB: 20, eB: 30, lean: -4 },
  dizzy: { hF: 10, kF: 20, hB: -10, kB: 20, sF: 20, eF: 30, sB: 20, eB: 30, lean: 8, head: 14, crouch: 1 },
};
for (const k in POSES) POSES[k] = Object.assign({}, P0, POSES[k]);

// ---- Fighting styles: each has its own moves, reach and rhythm ---------------------------
// t: [startup, active, recovery] seconds. dmg multiplies the attacker's base damage. reach in
// tiles, arc in degrees. lunge: tiles/s carried through startup+active. kb: knockback speed.
// lift: upward speed on hit. next: which move a J or K press chains into. bf: Crimson Spark able.
function mv(o) { return Object.assign({ t: [0.08, 0.06, 0.18], dmg: 1, reach: 1.2, arc: 80, lunge: 3, kb: 3, lift: 0, stun: 0.35, hs: 'light', shake: 1, sfx: 'swing', trail: null, next: {}, z: 1.3, ce: 0 }, o); }
const STYLES = {
  brawler: {
    name: 'Brawler', desc: 'Close fists, heavy hands. Short reach, huge impact, the best Crimson Spark rhythm.',
    moves: {
      L1: mv({ name: 'Jab', pose: ['jabW', 'jab', 'fight'], t: [0.06, 0.06, 0.15], dmg: 1, next: { J: 'L2', K: 'H1' }, trail: 'fist' }),
      L2: mv({ name: 'Cross', pose: ['crossW', 'cross', 'fight'], t: [0.07, 0.06, 0.17], dmg: 1.1, lunge: 4, next: { J: 'L3', K: 'LAUNCH' }, trail: 'fist' }),
      L3: mv({ name: 'Hook', pose: ['hookW', 'hook', 'fight'], t: [0.08, 0.07, 0.19], dmg: 1.25, lunge: 4, kb: 3.5, arc: 110, next: { J: 'L4', K: 'SMASH' }, trail: 'arc' }),
      L4: mv({ name: 'Rising Knee', pose: ['upperW', 'knee', 'fight'], t: [0.1, 0.1, 0.34], dmg: 2.1, lunge: 5, kb: 8, lift: 6, knockdown: true, hs: 'heavy', shake: 4, bf: true, sfx: 'swingHeavy', trail: 'arc', req: 'combo4' }),
      H: mv({ name: 'Haymaker', pose: ['hayW', 'hay', 'fight'], t: [0.2, 0.08, 0.3], dmg: 2.4, lunge: 6, kb: 8.5, stun: 0.6, hs: 'heavy', shake: 4, bf: true, sfx: 'swingHeavy', trail: 'fist' }),
      H1: mv({ name: 'Spin Heel', pose: ['roundW', 'spinKick', 'fight'], t: [0.12, 0.08, 0.28], dmg: 1.8, kb: 7.5, arc: 170, hs: 'heavy', shake: 3, bf: true, sfx: 'swingHeavy', trail: 'arc', spin: 1 }),
      LAUNCH: mv({ name: 'Uppercut Launcher', pose: ['upperW', 'upper', 'fight'], t: [0.09, 0.08, 0.24], dmg: 1.5, kb: 0.6, launch: true, hs: 'heavy', shake: 3, bf: true, sfx: 'swingHeavy', trail: 'up', req: 'launcher' }),
      SMASH: mv({ name: 'Ground Pound', pose: ['overW', 'over', 'fight'], t: [0.16, 0.08, 0.36], dmg: 2.2, reach: 1.9, arc: 360, kb: 6, knockdown: true, slam: true, hs: 'heavy', shake: 7, bf: true, sfx: 'slam', req: 'slam' }),
      DASH: mv({ name: 'Flying Knee', pose: ['dash', 'knee', 'fight'], t: [0.05, 0.14, 0.26], dmg: 1.7, lunge: 13, kb: 8, knockdown: true, hs: 'heavy', shake: 3, sfx: 'swingHeavy', trail: 'dash', req: 'dashstrike' }),
      A1: mv({ name: 'Air Jab', pose: ['jabW', 'jab', 'air'], t: [0.05, 0.06, 0.12], dmg: 0.9, air: true, next: { J: 'A2', K: 'AK' }, trail: 'fist' }),
      A2: mv({ name: 'Air Hook', pose: ['hookW', 'hook', 'air'], t: [0.06, 0.06, 0.14], dmg: 1, air: true, next: { J: 'A3', K: 'AK' }, trail: 'arc', req: 'aircombo' }),
      A3: mv({ name: 'Hammer Spike', pose: ['overW', 'over', 'air'], t: [0.09, 0.07, 0.22], dmg: 1.5, air: true, spike: true, knockdown: true, hs: 'heavy', shake: 4, bf: true, trail: 'down', req: 'aircombo' }),
      AK: mv({ name: 'Meteor Drop', pose: ['overW', 'over', 'land'], t: [0.12, 0.5, 0.3], dmg: 2, reach: 2, arc: 360, kb: 6, air: true, dive: true, knockdown: true, slam: true, hs: 'heavy', shake: 7, bf: true, sfx: 'slam', req: 'aircombo' }),
      COUNTER: mv({ name: 'Counter Elbow', pose: ['hookW', 'cross', 'fight'], t: [0.03, 0.08, 0.2], dmg: 2.4, lunge: 7, kb: 8, stun: 0.7, hs: 'heavy', shake: 4, bf: true, crit: true, sfx: 'swingHeavy', trail: 'fist' }),
      FINISH: mv({ name: 'Lagging Finisher', pose: ['hayW', 'hay', 'victory'], t: [0.22, 0.1, 0.5], dmg: 5, lunge: 4, kb: 12, lift: 7, knockdown: true, hs: 'heavy', shake: 9, sfx: 'hitHeavy', trail: 'fist', finisher: true }),
    },
    reach: 1, speed: 1, hpMul: 1.1, dmgMul: 1.05, bfBonus: 0.02, weapon: null,
  },
  blade: {
    name: 'Blade', desc: 'A cursed tool in hand. Long reach and wide arcs, slower recovery.',
    moves: {
      L1: mv({ name: 'Draw Cut', pose: ['bslashW', 'slash', 'fight'], t: [0.08, 0.07, 0.18], dmg: 1.1, reach: 1.7, arc: 110, next: { J: 'L2', K: 'H1' }, sfx: 'blade', trail: 'blade' }),
      L2: mv({ name: 'Rising Cut', pose: ['slash', 'bslash', 'fight'], t: [0.08, 0.07, 0.2], dmg: 1.15, reach: 1.7, arc: 110, next: { J: 'L3', K: 'LAUNCH' }, sfx: 'blade', trail: 'blade' }),
      L3: mv({ name: 'Piercing Thrust', pose: ['thrustW', 'thrust', 'fight'], t: [0.1, 0.07, 0.22], dmg: 1.35, reach: 2.2, arc: 40, lunge: 6, kb: 4, next: { J: 'L4', K: 'SMASH' }, sfx: 'blade', trail: 'thrust' }),
      L4: mv({ name: 'Crescent Spin', pose: ['bslashW', 'slash', 'fight'], t: [0.11, 0.14, 0.36], dmg: 2.2, reach: 1.9, arc: 360, kb: 8, knockdown: true, hs: 'heavy', shake: 4, bf: true, sfx: 'blade', trail: 'spin', spin: 2, req: 'combo4' }),
      H: mv({ name: 'Heaven Splitter', pose: ['overW', 'over', 'fight'], t: [0.24, 0.08, 0.32], dmg: 2.6, reach: 1.9, arc: 70, lunge: 5, kb: 8, stun: 0.6, hs: 'heavy', shake: 4, bf: true, sfx: 'blade', trail: 'down' }),
      H1: mv({ name: 'Wheel Cut', pose: ['bslashW', 'slash', 'fight'], t: [0.12, 0.1, 0.28], dmg: 1.8, reach: 1.9, arc: 360, kb: 6, hs: 'heavy', shake: 3, bf: true, sfx: 'blade', trail: 'spin', spin: 1 }),
      LAUNCH: mv({ name: 'Moon Lift', pose: ['thrustW', 'bslash', 'fight'], t: [0.1, 0.08, 0.24], dmg: 1.5, reach: 1.7, kb: 0.6, launch: true, hs: 'heavy', shake: 3, bf: true, sfx: 'blade', trail: 'up', req: 'launcher' }),
      SMASH: mv({ name: 'Earth Rend', pose: ['overW', 'over', 'fight'], t: [0.18, 0.08, 0.38], dmg: 2.3, reach: 2.4, arc: 50, kb: 6, knockdown: true, slam: true, hs: 'heavy', shake: 6, bf: true, sfx: 'slam', trail: 'down', req: 'slam' }),
      DASH: mv({ name: 'Flash Step Cut', pose: ['dash', 'slash', 'fight'], t: [0.05, 0.14, 0.26], dmg: 1.8, reach: 1.7, lunge: 15, kb: 6, hs: 'heavy', shake: 2, sfx: 'blade', trail: 'dash', req: 'dashstrike' }),
      A1: mv({ name: 'Air Cut', pose: ['bslashW', 'slash', 'air'], t: [0.06, 0.07, 0.13], dmg: 1, reach: 1.6, arc: 120, air: true, next: { J: 'A2', K: 'AK' }, sfx: 'blade', trail: 'blade' }),
      A2: mv({ name: 'Air Return', pose: ['slash', 'bslash', 'air'], t: [0.06, 0.07, 0.15], dmg: 1.05, reach: 1.6, arc: 120, air: true, next: { J: 'A3', K: 'AK' }, sfx: 'blade', trail: 'blade', req: 'aircombo' }),
      A3: mv({ name: 'Falling Moon', pose: ['overW', 'over', 'air'], t: [0.09, 0.08, 0.22], dmg: 1.6, reach: 1.7, air: true, spike: true, knockdown: true, hs: 'heavy', shake: 4, bf: true, sfx: 'blade', trail: 'down', req: 'aircombo' }),
      AK: mv({ name: 'Plunging Stake', pose: ['thrustW', 'over', 'land'], t: [0.12, 0.5, 0.3], dmg: 2.1, reach: 2.1, arc: 360, kb: 5, air: true, dive: true, knockdown: true, slam: true, hs: 'heavy', shake: 6, bf: true, sfx: 'slam', req: 'aircombo' }),
      COUNTER: mv({ name: 'Riposte', pose: ['bslashW', 'thrust', 'fight'], t: [0.03, 0.08, 0.2], dmg: 2.5, reach: 2, lunge: 7, kb: 7, stun: 0.7, hs: 'heavy', shake: 4, bf: true, crit: true, sfx: 'blade', trail: 'thrust' }),
      FINISH: mv({ name: 'Severing Draw', pose: ['bslashW', 'slash', 'victory'], t: [0.25, 0.1, 0.5], dmg: 5.2, reach: 2.2, lunge: 10, kb: 10, knockdown: true, hs: 'heavy', shake: 9, sfx: 'slash', trail: 'blade', finisher: true }),
    },
    reach: 1.35, speed: 0.92, hpMul: 1, dmgMul: 1.1, bfBonus: 0, weapon: 'katana',
  },
  swift: {
    name: 'Swift', desc: 'Kicks and footwork. Fast, long chains, the best dodges, lighter hits.',
    moves: {
      L1: mv({ name: 'Snap Kick', pose: ['kickW', 'kick', 'fight'], t: [0.05, 0.05, 0.12], dmg: 0.85, reach: 1.35, lunge: 4, next: { J: 'L2', K: 'H1' }, trail: 'kick' }),
      L2: mv({ name: 'Roundhouse', pose: ['roundW', 'round', 'fight'], t: [0.06, 0.06, 0.13], dmg: 0.9, reach: 1.35, arc: 120, lunge: 4, next: { J: 'L3', K: 'LAUNCH' }, trail: 'arc' }),
      L3: mv({ name: 'Back Kick', pose: ['kickW', 'kick', 'fight'], t: [0.06, 0.06, 0.14], dmg: 0.95, reach: 1.4, lunge: 5, next: { J: 'L4', K: 'SMASH' }, trail: 'kick' }),
      L4: mv({ name: 'Tornado Kick', pose: ['roundW', 'spinKick', 'air'], t: [0.08, 0.2, 0.3], dmg: 0.7, reach: 1.5, arc: 360, kb: 7, multi: 3, knockdown: true, hs: 'heavy', shake: 3, bf: true, trail: 'spin', spin: 3, hop: 5, req: 'combo4' }),
      H: mv({ name: 'Crescent Heel', pose: ['axeW', 'axe', 'fight'], t: [0.16, 0.07, 0.26], dmg: 2, reach: 1.4, lunge: 5, kb: 7, stun: 0.6, hs: 'heavy', shake: 3, bf: true, sfx: 'swingHeavy', trail: 'down' }),
      H1: mv({ name: 'Scissor Kick', pose: ['kickW', 'round', 'fight'], t: [0.08, 0.12, 0.22], dmg: 0.8, reach: 1.4, arc: 140, kb: 5, multi: 2, hs: 'heavy', shake: 2, bf: true, trail: 'arc' }),
      LAUNCH: mv({ name: 'Moon Kick', pose: ['kickW', 'upper', 'fight'], t: [0.07, 0.08, 0.2], dmg: 1.3, reach: 1.3, kb: 0.6, launch: true, hs: 'heavy', shake: 3, bf: true, trail: 'up', req: 'launcher' }),
      SMASH: mv({ name: 'Axe Quake', pose: ['axeW', 'axe', 'fight'], t: [0.14, 0.07, 0.32], dmg: 2, reach: 1.8, arc: 360, kb: 6, knockdown: true, slam: true, hs: 'heavy', shake: 6, bf: true, sfx: 'slam', req: 'slam' }),
      DASH: mv({ name: 'Slide Kick', pose: ['dash', 'kick', 'fight'], t: [0.04, 0.16, 0.22], dmg: 1.5, reach: 1.3, lunge: 15, kb: 3, launch: true, hs: 'heavy', shake: 2, trail: 'dash', req: 'dashstrike', slide: true }),
      A1: mv({ name: 'Air Kick', pose: ['kickW', 'kick', 'air'], t: [0.04, 0.05, 0.1], dmg: 0.8, air: true, next: { J: 'A2', K: 'AK' }, trail: 'kick' }),
      A2: mv({ name: 'Air Spin', pose: ['roundW', 'round', 'air'], t: [0.05, 0.06, 0.12], dmg: 0.85, arc: 160, air: true, next: { J: 'A3', K: 'AK' }, trail: 'arc', spin: 1, req: 'aircombo' }),
      A3: mv({ name: 'Heel Drop', pose: ['axeW', 'axe', 'air'], t: [0.08, 0.06, 0.2], dmg: 1.4, air: true, spike: true, knockdown: true, hs: 'heavy', shake: 4, bf: true, trail: 'down', req: 'aircombo' }),
      AK: mv({ name: 'Comet Stomp', pose: ['axeW', 'stomp', 'land'], t: [0.1, 0.5, 0.28], dmg: 1.8, reach: 1.8, arc: 360, kb: 6, air: true, dive: true, knockdown: true, slam: true, hs: 'heavy', shake: 6, bf: true, sfx: 'slam', req: 'aircombo' }),
      COUNTER: mv({ name: 'Shadow Counter', pose: ['roundW', 'spinKick', 'fight'], t: [0.02, 0.08, 0.18], dmg: 2.2, reach: 1.5, lunge: 8, kb: 8, stun: 0.7, arc: 180, hs: 'heavy', shake: 4, bf: true, crit: true, trail: 'arc' }),
      FINISH: mv({ name: 'Hundred Fold', pose: ['roundW', 'spinKick', 'victory'], t: [0.18, 0.35, 0.45], dmg: 1.3, reach: 1.6, lunge: 3, kb: 11, multi: 5, knockdown: true, hs: 'heavy', shake: 8, trail: 'spin', spin: 4, finisher: true }),
    },
    reach: 1.1, speed: 1.15, hpMul: 0.95, dmgMul: 0.95, bfBonus: 0.01, dodgeBonus: 0.06, weapon: null,
  },
};

// ---- Appearance --------------------------------------------------------------------------
const HAIR_STYLES = ['spiky', 'short', 'long', 'ponytail', 'bun', 'buzz', 'undercut', 'bob', 'messy', 'slick'];
const HAIR_COLORS = ['#1b1a22', '#f2f0ff', '#f39bb6', '#e07a2a', '#3b2a1c', '#5c7a3a', '#9aa6c9', '#c8b26a', '#7a2a3a', '#2e3f73', '#c0392b', '#5ab0ff', '#7a5aa8', '#e8e2a0'];
const SKIN_TONES = ['#f6d4b4', '#e8b88f', '#c98d63', '#9a6440', '#6b4128', '#d8b8c8'];
const OUTFITS = [
  { name: 'Academy Uniform', top: '#1d1f2e', pants: '#1d1f2e', accent: '#c9a94b' },
  { name: 'White Uniform', top: '#e9e7ef', pants: '#e9e7ef', accent: '#5b6a9a' },
  { name: 'Red Hoodie', top: '#1d1f2e', pants: '#1d1f2e', accent: '#c0392b', hood: '#c0392b' },
  { name: 'Monk Robes', top: '#2a2230', pants: '#2a2230', accent: '#b8962e', robe: true },
  { name: 'Street Casual', top: '#3a5a78', pants: '#3b3b44', accent: '#e8e2d0' },
  { name: 'Cursed Black', top: '#0d0b12', pants: '#0d0b12', accent: '#7a1f2b' },
  // townsfolk only (not in the creator)
  { name: 'Office', top: '#e8e8f0', pants: '#2a2a34', accent: '#3a5a9a' },
  { name: 'Apron', top: '#f4f0e0', pants: '#3b3b44', accent: '#c0392b' },
  { name: 'Cardigan', top: '#8a6a9a', pants: '#4a3a3a', accent: '#e8d8b0' },
  { name: 'Tracksuit', top: '#2e6fbf', pants: '#2e6fbf', accent: '#f4f0e0' },
  // more for the creator (10 onward)
  { name: 'Long Coat', top: '#3a2a24', pants: '#1d1f2e', accent: '#c9a94b', robe: true },
  { name: 'Business Suit', top: '#2a2a34', pants: '#2a2a34', accent: '#e8e8f0' },
  { name: 'High Collar Coat', top: '#2a2440', pants: '#1d1f2e', accent: '#b88aff' },
  { name: 'Kimono', top: '#7a2a3a', pants: '#3a1a22', accent: '#f4e0b0', robe: true },
  { name: 'Bomber Jacket', top: '#4a5a3a', pants: '#2a2a34', accent: '#e07a2a' },
  { name: 'Track Jacket', top: '#c0392b', pants: '#1d1f2e', accent: '#f4f0e0' },
  { name: 'Sailor Uniform', top: '#f4f0e0', pants: '#1d2a4e', accent: '#c0392b' },
  { name: 'Hakama', top: '#e8e2d0', pants: '#2a2a44', accent: '#2a2a44', robe: true },
];
/** The outfits the creator offers: uniforms and casual wear, not the townsfolk ones. */
const CREATOR_OUTFITS = [0, 1, 2, 3, 4, 5, 10, 11, 12, 13, 14, 15, 16, 17];
const ACCESSORIES = ['none', 'monocle', 'glasses', 'scarf', 'mask', 'scar', 'stitches', 'freckles', 'headband', 'bandage', 'earring', 'eyepatch'];
const EYE_COLORS = ['#2a2a3a', '#5ad1ff', '#c0392b', '#e8b84a', '#4e9a54', '#b88aff', '#3b2a1c', '#f4f0e0'];
// body and face: every option is drawn on the figure (render.js drawFigure)
const FACES = ['plain', 'sharp', 'soft', 'stern', 'smile', 'tired'];
const SCARS = ['none', 'left eye', 'cheek', 'nose', 'chin', 'cross'];
const HEIGHTS = [{ name: 'Short', v: 0.85 }, { name: 'Below average', v: 0.93 }, { name: 'Average', v: 1 }, { name: 'Tall', v: 1.08 }, { name: 'Very tall', v: 1.16 }];
const BUILDS = [{ name: 'Slim', v: 0.8 }, { name: 'Lean', v: 0.9 }, { name: 'Average', v: 1 }, { name: 'Athletic', v: 1.15 }, { name: 'Broad', v: 1.3 }, { name: 'Heavy', v: 1.5 }];
const SHOES = [{ name: 'Black boots', c: '#141018' }, { name: 'Brown shoes', c: '#5a3a24' }, { name: 'White sneakers', c: '#e8e8f0' }, { name: 'Red sneakers', c: '#c0392b' }, { name: 'Sandals', c: '#c8a070' }, { name: 'Blue trainers', c: '#2e6fbf' }];

// ---- Characters: the canon roster for Free Play, each with its own kit and movement -----
// traits: speed/jump multipliers, run: 'normal' | 'ninja' | 'heavy' | 'glide', voice pitch.
const ROSTER = [
  { id: 'gojo', name: 'Sora Hoshimiya', title: 'The Untouchable', hair: '#c8a040', hairStyle: 'ponytail', skin: '#e8b88f', eyes: '#e8b84a', outfit: 12, acc: 'earring', style: 'swift', tech: 'limitless', traits: { speed: 1.1, jump: 1.1, run: 'glide', voice: 1.0, height: 1.1 } },
  { id: 'yuji', name: 'Kenta Arashi', title: 'The Brawler', hair: '#d8a040', hairStyle: 'messy', skin: '#c98d63', eyes: '#4e9a54', outfit: 14, acc: 'headband', style: 'brawler', tech: 'divergent', traits: { speed: 1.15, jump: 1.15, run: 'normal', voice: 1.05 } },
  { id: 'megumi', name: 'Noa Kirishima', title: 'Hound Keeper', hair: '#4a6a8a', hairStyle: 'bob', skin: '#f6d4b4', eyes: '#b88aff', outfit: 14, acc: 'scarf', style: 'swift', tech: 'tenshadows', traits: { speed: 1.05, run: 'ninja', voice: 1.1 } },
  { id: 'nobara', name: 'Hina Tsugeno', title: 'Pin and Mallet', hair: '#3a2a4a', hairStyle: 'ponytail', skin: '#e8b88f', eyes: '#c0392b', outfit: 16, acc: 'bandage', style: 'brawler', tech: 'strawdoll', weapon: 'hammer', traits: { voice: 1.35 } },
  { id: 'yuta', name: 'Ren Yukishiro', title: 'Bound to a Spirit', hair: '#e8e0d0', hairStyle: 'short', skin: '#f6e4e4', eyes: '#4e9a54', outfit: 13, acc: 'none', style: 'blade', tech: 'copy', traits: { speed: 1.05, voice: 1.0 } },
  { id: 'maki', name: 'Asa Kurotani', title: 'Iron Vow', hair: '#a03030', hairStyle: 'short', skin: '#c98d63', eyes: '#e8b84a', outfit: 17, acc: 'bandage', style: 'blade', tech: 'restriction', weapon: 'staff', traits: { speed: 1.2, jump: 1.2, run: 'ninja', voice: 1.3 } },
  { id: 'inumaki', name: 'Itsuki Moriya', title: 'Binding Word', hair: '#d06a2a', hairStyle: 'spiky', skin: '#f6d4b4', eyes: '#5ab0ff', outfit: 15, acc: 'earring', style: 'swift', tech: 'speech', traits: { voice: 1.1 } },
  { id: 'panda', name: 'Gonta Iwamura', title: 'The Wall', hair: '#5a5a74', hairStyle: 'buzz', skin: '#9a6440', eyes: '#2a2a3a', outfit: 14, acc: 'none', style: 'brawler', tech: 'starrage', traits: { speed: 0.9, jump: 0.9, run: 'heavy', voice: 0.7, height: 1.2 } },
  { id: 'sukuna', name: 'Akuro', title: 'The Ash King', hair: '#2a1a1a', hairStyle: 'long', skin: '#d8c8c0', eyes: '#ffd84f', outfit: 11, acc: 'scar', style: 'brawler', tech: 'shrine', traits: { speed: 1.15, jump: 1.15, voice: 0.75, height: 1.1 } },
  { id: 'toji', name: 'Garo Ibuki', title: 'Sorcerer Hunter', hair: '#6a5a4a', hairStyle: 'buzz', skin: '#f2cfb0', eyes: '#7a2a3a', outfit: 13, acc: 'eyepatch', style: 'blade', tech: 'restriction', weapon: 'katana', traits: { speed: 1.3, jump: 1.25, run: 'ninja', voice: 0.8, height: 1.1 } },
  { id: 'mahito', name: 'Nuru', title: 'The Kiln Curse', hair: '#7ad0a0', hairStyle: 'messy', skin: '#c8d8c0', eyes: '#f4e86a', outfit: 14, acc: 'none', style: 'swift', tech: 'idle', traits: { speed: 1.1, voice: 1.15 } },
  { id: 'jogo', name: 'Kazan', title: 'The Cinder Curse', hair: '#f07a2a', hairStyle: 'spiky', skin: '#5a3a30', eyes: '#ffd84f', outfit: 11, acc: 'none', style: 'brawler', tech: 'flames', traits: { speed: 0.95, voice: 0.85, height: 0.95 } },
  { id: 'geto', name: 'Seishu Amano', title: 'Spirit Binder', hair: '#5a3a6a', hairStyle: 'long', skin: '#f6d4b4', eyes: '#4e9a54', outfit: 12, acc: 'glasses', style: 'brawler', tech: 'csm', traits: { voice: 0.85, height: 1.1 } },
  { id: 'kenjaku', name: 'Mukuro', title: 'The Puppeteer', hair: '#c8c8c8', hairStyle: 'slick', skin: '#e8d8d0', eyes: '#c0392b', outfit: 10, acc: 'none', style: 'brawler', tech: 'csm', traits: { voice: 0.8, height: 1.05 } },
  { id: 'nanami', name: 'Daisuke Hara', title: 'Grade 1', hair: '#4a3a2a', hairStyle: 'short', skin: '#c98d63', eyes: '#3b2a1c', outfit: 10, acc: 'none', style: 'blade', tech: 'ratio', weapon: 'katana', traits: { voice: 0.8, height: 1.05 } },
  { id: 'todo', name: 'Goro Tachibana', title: 'The Switch', hair: '#c8a040', hairStyle: 'buzz', skin: '#e8b88f', eyes: '#5ab0ff', outfit: 15, acc: 'bandage', style: 'brawler', tech: 'boogie', traits: { speed: 1.05, voice: 0.7, height: 1.2 } },
  { id: 'choso', name: 'Akane Chiba', title: 'Red Hand', hair: '#7a1a2a', hairStyle: 'long', skin: '#f6d4b4', eyes: '#c0392b', outfit: 12, acc: 'scarf', style: 'swift', tech: 'blood', traits: { voice: 1.2 } },
  { id: 'meimei', name: 'Kurou Tamaki', title: 'Crow Broker', hair: '#1b1a22', hairStyle: 'ponytail', skin: '#c98d63', eyes: '#e8b84a', outfit: 10, acc: 'earring', style: 'blade', tech: 'blackbird', weapon: 'staff', traits: { voice: 0.9 } },
  { id: 'uraume', name: 'Fuyu Shirane', title: 'Frost Herald', hair: '#9ad0ff', hairStyle: 'short', skin: '#e8b88f', eyes: '#2e3f73', outfit: 13, acc: 'scarf', style: 'swift', tech: 'ice', traits: { voice: 1.1 } },
  { id: 'yuki', name: 'Hoshiko Omura', title: 'Star Weight', hair: '#e07a2a', hairStyle: 'bun', skin: '#9a6440', eyes: '#ffd84f', outfit: 14, acc: 'none', style: 'brawler', tech: 'starrage', traits: { speed: 1.05, voice: 1.2 } },
  { id: 'naoya', name: 'Shun Takeda', title: 'Frame Runner', hair: '#2e3f73', hairStyle: 'undercut', skin: '#f6d4b4', eyes: '#7aff9a', outfit: 15, acc: 'none', style: 'swift', tech: 'projection', traits: { speed: 1.3, run: 'ninja', voice: 0.95 } },
  { id: 'mai', name: 'Tsumugi Ono', title: 'The Smith', hair: '#8a5a3a', hairStyle: 'bun', skin: '#e8b88f', eyes: '#3b2a1c', outfit: 17, acc: 'headband', style: 'swift', tech: 'construction', traits: { voice: 1.3 } },
  { id: 'uro', name: 'Mio Takane', title: 'Sky Folder', hair: '#5ab0ff', hairStyle: 'ponytail', skin: '#f6d4b4', eyes: '#3b2a1c', outfit: 16, acc: 'none', style: 'brawler', tech: 'sky', traits: { voice: 1.2 } },
];

// ---- Enemies ----------------------------------------------------------------------------
// Each kind has its own silhouette (render.js draws by `draw`). hp and dmg are at difficulty 1.
// ai: 'swarm' | 'melee' | 'brute' | 'ranged' | 'skirmisher' | 'sorcerer' | 'support' | 'boss'. Iteration 7: each brain
// also gets a personality (tactics.js persona) and a squad role; bosses fight in behaviour phases.
/** A boss wears its own original design on top of a roster entry: a feature (crown, hood, kiln mask...), cloth and an aura. */
function bossLook(id, o) { const r = ROSTER.find(q => q.id === id) || {}; return Object.assign({}, r, o, { traits: Object.assign({}, r.traits, o.traits) }); }
const ENEMIES = {
  flyhead: { name: 'Gnat Skull', grade: 4, hp: 34, dmg: 5, speed: 3.6, xp: 9, yen: 60, draw: 'flyhead', ai: 'swarm', fly: true, size: 0.35,
    moves: { bite: mv({ pose: [0, 1, 2], t: [0.32, 0.1, 0.5], dmg: 1, reach: 1, lunge: 8, kb: 2.5 }) } },
  crawler: { name: 'Crawler', grade: 4, hp: 52, dmg: 7, speed: 4.2, xp: 13, yen: 80, draw: 'crawler', ai: 'melee', size: 0.4,
    moves: { lunge: mv({ t: [0.42, 0.14, 0.6], dmg: 1, reach: 1.2, lunge: 10, kb: 4 }) } },
  grinner: { name: 'Grinner', grade: 3, hp: 170, dmg: 13, speed: 2.7, xp: 38, yen: 240, draw: 'grinner', ai: 'brute', size: 0.55, poise: 2,
    moves: { swipe: mv({ t: [0.42, 0.1, 0.5], dmg: 1, reach: 1.7, arc: 130, lunge: 3, kb: 6 }), slam: mv({ t: [0.65, 0.1, 0.8], dmg: 1.4, reach: 2.1, arc: 360, kb: 7, knockdown: true, slam: true, shake: 4 }) } },
  spitter: { name: 'Spitter', grade: 3, hp: 75, dmg: 9, speed: 2.4, xp: 24, yen: 150, draw: 'spitter', ai: 'ranged', size: 0.45,
    moves: { spit: mv({ t: [0.55, 0.05, 0.6], dmg: 1, reach: 8, proj: 'acid' }), bump: mv({ t: [0.35, 0.1, 0.5], dmg: 0.8, reach: 1.1, kb: 5 }) } },
  lanky: { name: 'Long Arm', grade: 2, hp: 150, dmg: 11, speed: 4.6, xp: 55, yen: 320, draw: 'lanky', ai: 'skirmisher', size: 0.4,
    moves: { rake: mv({ t: [0.3, 0.2, 0.45], dmg: 0.75, reach: 2, arc: 100, lunge: 5, kb: 4, multi: 2 }), stab: mv({ t: [0.45, 0.08, 0.5], dmg: 1.3, reach: 2.6, arc: 30, lunge: 6, kb: 6 }) } },
  curseuser: { name: 'Curse User', grade: 2, hp: 190, dmg: 12, speed: 4.4, xp: 70, yen: 450, draw: 'human', ai: 'sorcerer', size: 0.3,
    look: { hair: '#7a2a3a', hairStyle: 'messy', skin: '#e8b88f', eyes: '#c0392b', outfit: 5, acc: 'mask' }, style: 'blade', techs: ['blood', 'construction', 'ice', 'blackbird'] },
  // iteration 7: a support curse user who stays behind the line, wards the front fighter and mends the hurt
  warden: { name: 'Hex Warden', grade: 2, hp: 150, dmg: 10, speed: 4, xp: 80, yen: 500, draw: 'human', ai: 'support', size: 0.3, style: 'swift',
    look: { hair: '#d8d0e8', hairStyle: 'long', skin: '#c89878', eyes: '#8affc0', outfit: 3, acc: 'mask' },
    moves: { hex: mv({ t: [0.35, 0.1, 0.4], dmg: 0.9, reach: 8, proj: 'acid' }) } },
  // sorcerers sent after a player on the evil path
  sorchunter: { name: 'Sorcerer Hunter', grade: 2, hp: 200, dmg: 12, speed: 4.6, xp: 75, yen: 420, draw: 'human', ai: 'sorcerer', size: 0.3,
    look: { hair: '#1a1a24', hairStyle: 'short', skin: '#e8b88f', eyes: '#5ab0ff', outfit: 0, acc: 'none' }, style: 'brawler', techs: ['divergent', 'construction', 'ratio', 'sky'] },
  transfigured: { name: 'Molded Husk', grade: 4, hp: 46, dmg: 7, speed: 3.4, xp: 8, yen: 20, draw: 'transfigured', ai: 'melee', size: 0.35,
    moves: { flail: mv({ t: [0.35, 0.12, 0.5], dmg: 1, reach: 1.2, lunge: 5, kb: 4 }) } },
  sentry: { name: 'Shrine Sentry', grade: 3, hp: 120, dmg: 10, speed: 3.2, xp: 30, yen: 200, draw: 'sentry', ai: 'melee', size: 0.45, poise: 1,
    moves: { bash: mv({ t: [0.45, 0.1, 0.5], dmg: 1.1, reach: 1.5, lunge: 4, kb: 6 }) } },
  dummy: { name: 'Training Dummy', grade: 0, hp: 99999, dmg: 0, speed: 0, xp: 0, yen: 0, draw: 'dummy', ai: 'none', size: 0.35, dummy: true, moves: {} },
  // bosses
  fingerbearer: { name: 'Relic Glutton', title: 'GRADE 1 CURSE', grade: 1, hp: 1500, dmg: 16, speed: 3.3, xp: 600, yen: 4000, draw: 'fingerbearer', ai: 'boss', size: 0.9, poise: 6, boss: true, music: 'boss',
    moves: { swipe: mv({ t: [0.4, 0.12, 0.45], dmg: 1, reach: 2.3, arc: 140, lunge: 4, kb: 7 }), slam: mv({ t: [0.7, 0.1, 0.7], dmg: 1.5, reach: 3, arc: 360, kb: 8, knockdown: true, slam: true, shake: 6 }), tendril: mv({ t: [0.6, 0.05, 0.5], dmg: 0.9, reach: 9, proj: 'tendril' }), roar: mv({ t: [0.5, 0.2, 0.6], dmg: 0.3, reach: 4, arc: 360, kb: 10, roar: true }) },
    phases: [1, 0.6, 0.3], summons: 'crawler' },
  mahito: { name: 'Nuru the Kiln-Born', title: 'SPECIAL GRADE CURSE', grade: 0, hp: 2600, dmg: 18, speed: 4.6, xp: 1400, yen: 9000, draw: 'human', ai: 'boss', size: 0.32, poise: 3, boss: true, music: 'bossKiln',
    look: bossLook('mahito', { feature: 'clay', hair: '#3a3440', hairStyle: 'bob', skin: '#c8b8a8', eyes: '#c0213a', top: '#4a3a34', pants: '#2a2420', accent: '#e8d8c0', coat: '#5a4a40', aura: '#e8a878', acc: 'none', traits: { height: 1.2 } }), style: 'swift', tech: 'idle', domain: 'perfection', phases: [1, 0.65, 0.35] },
  jogo: { name: 'Kazan the Cinder', title: 'SPECIAL GRADE CURSE', grade: 0, hp: 3200, dmg: 20, speed: 4.2, xp: 1900, yen: 12000, draw: 'human', ai: 'boss', size: 0.32, poise: 3, boss: true, music: 'bossCinder',
    look: bossLook('jogo', { feature: 'cinder', hair: '#1a1414', hairStyle: 'buzz', skin: '#3a2e2a', eyes: '#ffd24a', top: '#2a2220', pants: '#1a1414', accent: '#ff7a2a', build: 1.35, aura: '#ff7a2a', acc: 'none', traits: { height: 1.3 } }), style: 'brawler', tech: 'flames', domain: 'coffin', phases: [1, 0.6, 0.3] },
  toji: { name: 'Garo Ibuki', title: 'HIDDEN - SORCERER HUNTER', grade: 0, hp: 3000, dmg: 24, speed: 6, xp: 2500, yen: 20000, draw: 'human', ai: 'boss', size: 0.32, poise: 2, boss: true, music: 'bossHunter',
    look: bossLook('toji', { feature: 'hunter', coat: '#2a2a30', top: '#1a1a20', pants: '#141418', accent: '#a8a090', glow: '#ff3a3a', aura: '#8a8aa0', acc: 'none', traits: { height: 1.25 } }), style: 'blade', tech: 'restriction', phases: [1, 0.5], noDomain: true, dodgy: 0.45 },
  sukuna: { name: 'Akuro', title: 'THE ASH KING', grade: 0, hp: 6400, dmg: 25, speed: 5, xp: 6000, yen: 50000, draw: 'human', ai: 'boss', size: 0.34, poise: 4, boss: true, music: 'bossAsh',
    look: bossLook('sukuna', { feature: 'ashking', hair: '#d8d4cc', hairStyle: 'long', skin: '#8a8078', eyes: '#ff5a2a', top: '#2a1418', pants: '#1a0c10', accent: '#d8c070', robe: true, cape: '#4a0a14', build: 1.2, aura: '#ff2a3a', acc: 'none', traits: { height: 1.35 } }), style: 'brawler', tech: 'shrine', domain: 'malevolent', phases: [1, 0.66, 0.33], dodgy: 0.35 },
  todo: { name: 'Goro Tachibana', title: 'ROAMING - GRADE 1', grade: 1, hp: 2200, dmg: 17, speed: 4.6, xp: 900, yen: 6000, draw: 'human', ai: 'boss', size: 0.34, poise: 3, boss: true, music: 'battle', friendlyDuel: true,
    look: bossLook('todo', { feature: 'switch', hairStyle: 'buzz', hair: '#2a2420', top: '#e8e2d0', pants: '#3a3a50', accent: '#e8b84a', acc: 'headband', build: 1.45, aura: '#e8b84a', traits: { height: 1.3 } }), style: 'brawler', tech: 'boogie', phases: [1, 0.5], noDomain: true, dodgy: 0.25 },
};

// ---- Ranks -------------------------------------------------------------------------------
const RANKS = [
  { name: 'Grade 4', short: 'G4', col: '#9aa6c9', stipend: 200 },
  { name: 'Grade 3', short: 'G3', col: '#6fc28a', stipend: 500 },
  { name: 'Grade 2', short: 'G2', col: '#5ab0ff', stipend: 1000 },
  { name: 'Grade 1', short: 'G1', col: '#e8b84a', stipend: 2500 },
  { name: 'Special Grade', short: 'SG', col: '#ff5a7a', stipend: 6000 },
];

// ---- Items -------------------------------------------------------------------------------
// slot: weapon | outfit | accessory | consumable | key. Stats add to the sorcerer's.
const ITEMS = {
  onigiri: { name: 'Onigiri', slot: 'consumable', price: 120, desc: 'Heals a share of max HP. Q to eat.' },
  cedrink: { name: 'Cursed Energy Drink', slot: 'consumable', price: 160, desc: 'Restores 60 cursed energy.' },
  wraps: { name: 'Knuckle Wraps', slot: 'weapon', price: 600, atk: 3, desc: 'Taped fists. +3 attack.' },
  slaughter: { name: 'Grey Fang Blade', slot: 'weapon', price: 1800, atk: 7, kind: 'katana', desc: 'A grade 1 cursed tool blade. +7 attack.' },
  hammer: { name: 'Hammer and Nails', slot: 'weapon', price: 1500, atk: 6, kind: 'hammer', desc: 'Heavy hammer. +6 attack, +10% knockback.' },
  playfulcloud: { name: 'Three-Knot Staff', slot: 'weapon', price: 5200, atk: 13, kind: 'staff', desc: 'Three-section staff of pure force. +13 attack.' },
  dragonbone: { name: 'Drake Cleaver', slot: 'weapon', price: 6800, atk: 16, kind: 'cleaver', desc: 'Stores impact and releases it. +16 attack.' },
  splitsoul: { name: 'Veilcutter', slot: 'weapon', price: 14000, atk: 22, kind: 'katana', pierce: true, desc: 'Cuts the soul: ignores defence. +22 attack.' },
  invspear: { name: 'Nullpoint Spear', slot: 'weapon', price: 0, atk: 18, kind: 'spear', nullify: true, desc: 'Hits cancel shields and summons. Garo dropped it.' },
  // iteration 4: special grade cursed tools (all original). rank: the grade the back room wants to see
  // before it sells one. Bosses can drop them too. arms.js applies every trait below.
  hollowmoon: { name: 'Hollowmoon Glaive', slot: 'weapon', grade: 'special', price: 38000, rank: 3, atk: 26, kind: 'glaive', col: '#cfe0ff', wave: true, desc: 'Every heavy swing throws a crescent of pale light that cuts through a line of curses.' },
  ninefold: { name: 'Ninefold Chain', slot: 'weapon', grade: 'special', price: 30000, rank: 2, atk: 20, kind: 'chain', col: '#c8b8a0', reach: 1.6, pull: true, desc: 'Nine linked weights. Strikes reach far and drag what they hit to you.' },
  ruinbell: { name: 'Ruinbell Hammer', slot: 'weapon', grade: 'special', price: 42000, rank: 3, atk: 28, kind: 'bell', col: '#c89a4a', quake: true, breaker: 14, breakerMul: 3, desc: 'A temple bell on a haft. Heavies ring a quake. Brings buildings down (+14 power, x3).' },
  severthread: { name: 'Sever-Thread Katana', slot: 'weapon', grade: 'special', price: 46000, rank: 3, atk: 30, kind: 'katana', col: '#ff5a7a', pierce: true, crit: 0.15, desc: 'So fine it cuts between threads of energy: ignores defence, +15% critical chance.' },
  ashwake: { name: 'Ashwake Fan', slot: 'weapon', grade: 'special', price: 32000, rank: 2, atk: 21, kind: 'fan', col: '#ff8a3a', burn: 2.5, desc: 'An iron war fan that never cools. Every hit sets the target burning.' },
  mirroredge: { name: 'Mirror-Edge Daggers', slot: 'weapon', grade: 'special', price: 34000, rank: 2, atk: 19, kind: 'daggers', col: '#a8f0ff', echo: 3, desc: 'Twin knives with a reflection that lags behind: every third hit strikes again.' },
  gravenail: { name: 'Gravenail Spear', slot: 'weapon', grade: 'special', price: 40000, rank: 3, atk: 25, kind: 'spear', col: '#9a7ac8', pin: 0.6, lance: true, desc: 'Hits nail the target in place. Heavies lance straight through a line of foes.' },
  stormcoil: { name: 'Stormcoil Staff', slot: 'weapon', grade: 'special', price: 44000, rank: 3, atk: 24, kind: 'staff', col: '#8ad0ff', chain: 2, desc: 'A coiled copper staff. Each hit arcs lightning to two more curses nearby.' },
  uniform: { name: 'Academy Uniform', slot: 'outfit', price: 0, def: 2, outfit: 0, desc: 'Standard issue.' },
  whiteuni: { name: 'White Uniform', slot: 'outfit', price: 1200, def: 4, ce: 10, outfit: 1, desc: '+4 defence, +10 CE.' },
  hoodie: { name: 'Hooded Uniform', slot: 'outfit', price: 900, def: 3, speed: 0.05, outfit: 2, desc: '+3 defence, +5% speed.' },
  robes: { name: 'Monk Robes', slot: 'outfit', price: 3000, def: 5, ce: 30, outfit: 3, desc: '+5 defence, +30 CE.' },
  coat: { name: 'Special Grade Coat', slot: 'outfit', price: 9000, def: 12, hp: 60, outfit: 5, desc: '+12 defence, +60 HP.' },
  charm: { name: 'Cursed Charm', slot: 'accessory', price: 800, ceRegen: 1.5, desc: '+1.5 CE regen per second.' },
  bead: { name: 'Crimson Spark Bead', slot: 'accessory', price: 2600, bf: 0.025, desc: 'Crimson Spark window +0.025 s.' },
  fang: { name: 'Wolf Fang', slot: 'accessory', price: 1600, crit: 0.08, desc: '+8% critical chance.' },
  coin: { name: 'Lucky Coin', slot: 'accessory', price: 1000, yen: 0.3, desc: '+30% yen found.' },
  sandals: { name: 'Swift Sandals', slot: 'accessory', price: 2000, speed: 0.1, desc: '+10% move speed.' },
  prisonrealm: { name: 'Seal Cube Shard', slot: 'accessory', price: 0, ce: 40, def: 4, desc: 'A piece of the seal that held the Ash King. +40 CE, +4 defence.' },
  finger: { name: 'Ash Relic', slot: 'key', price: 0, desc: 'A shard of blackened bone humming with curse. Each one raises max CE by 10.' },
  cat: { name: 'Lost Cat', slot: 'key', price: 0, desc: 'A grumpy tabby. Its owner lives in the neighbourhood.' },
  ramen: { name: 'Ramen Delivery', slot: 'key', price: 0, desc: 'Still hot. For the dorm.' },
};
const SHOP_STOCK = {
  konbini: ['onigiri', 'cedrink', 'charm', 'coin', 'wraps'],
  armory: ['slaughter', 'hammer', 'hoodie', 'whiteuni', 'fang', 'sandals', 'playfulcloud', 'robes'],
  blackmarket: ['dragonbone', 'splitsoul', 'bead', 'coat', 'ninefold', 'ashwake', 'mirroredge', 'hollowmoon', 'ruinbell', 'gravenail', 'stormcoil', 'severthread'],
};

// ---- Skill tree --------------------------------------------------------------------------
// Each node costs skill points; req lists nodes needed first; lvl and rank gate the strongest.
const SKILLS = [
  // body
  { id: 'tough1', branch: 'body', name: 'Tough Body', cost: 1, desc: '+25 max HP.', hp: 25 },
  { id: 'combo4', branch: 'body', name: 'Combo Finisher', cost: 1, desc: 'J J J J: a fourth chain hit that knocks down.' },
  { id: 'launcher', branch: 'body', name: 'Launcher', cost: 1, desc: 'J J K: launch the enemy. Space to chase them up.' },
  { id: 'aircombo', branch: 'body', name: 'Air Combo', cost: 2, req: ['launcher'], desc: 'Full air chain, spike and K air slam.' },
  { id: 'slam', branch: 'body', name: 'Ground Slam', cost: 1, req: ['combo4'], desc: 'J J J K: area slam that cracks the ground.' },
  { id: 'dashstrike', branch: 'body', name: 'Dash Strike', cost: 1, desc: 'J while sprinting: a running attack.' },
  { id: 'grapple', branch: 'body', name: 'Grapple', cost: 1, desc: 'F: grab. J to strike, a direction + F to throw.' },
  { id: 'counter', branch: 'body', name: 'Counter', cost: 2, req: ['tough1'], desc: 'J right after a parry or perfect dodge: a crushing counter.' },
  { id: 'finisher', branch: 'body', name: 'Executions', cost: 2, req: ['counter'], lvl: 8, desc: 'K on a stunned, nearly dead foe: a cinematic finisher.' },
  { id: 'tough2', branch: 'body', name: 'Iron Body', cost: 2, req: ['tough1'], lvl: 10, desc: '+60 max HP, blocking costs 40% less stamina.', hp: 60 },
  // cursed energy
  { id: 'reserves1', branch: 'energy', name: 'Reserves', cost: 1, desc: '+25 max CE.', ce: 25 },
  { id: 'flow', branch: 'energy', name: 'Flow', cost: 1, req: ['reserves1'], desc: 'CE regenerates 60% faster.', ceRegenMul: 0.6 },
  { id: 'bfsense', branch: 'energy', name: 'Crimson Spark Sense', cost: 2, desc: 'Crimson Spark window +0.02 s.', bf: 0.02 },
  { id: 'rct', branch: 'energy', name: 'Mending Current', cost: 2, req: ['flow'], lvl: 6, desc: 'Hold H: turn CE into healing.' },
  { id: 'simpledomain', branch: 'energy', name: 'Still Circle', cost: 2, req: ['reserves1'], lvl: 8, desc: 'Hold L inside an enemy domain to stop most sure-hits.' },
  { id: 'reserves2', branch: 'energy', name: 'Deep Reserves', cost: 2, req: ['flow'], lvl: 10, desc: '+50 max CE.', ce: 50 },
  { id: 'amplify', branch: 'energy', name: 'Domain Amplification', cost: 2, req: ['simpledomain'], lvl: 14, desc: 'Blocking with CE also cancels enemy technique hits.' },
  { id: 'domain', branch: 'energy', name: 'Domain Unfurling', cost: 3, req: ['reserves2'], lvl: 15, rank: 3, desc: 'R: expand your innate domain. Needs Grade 1.' },
  { id: 'domain2', branch: 'energy', name: 'Domain Mastery', cost: 2, req: ['domain'], lvl: 22, desc: 'Domain lasts 4 s longer and costs 15 less. Wins clashes more easily.' },
  // technique
  { id: 'tech1', branch: 'technique', name: 'Technique I', cost: 0, desc: 'Your first technique ability (1).' },
  { id: 'tech2', branch: 'technique', name: 'Technique II', cost: 1, req: ['tech1'], lvl: 3, desc: 'Second ability (2).' },
  { id: 'tech3', branch: 'technique', name: 'Technique III', cost: 2, req: ['tech2'], lvl: 6, desc: 'Third ability (3).' },
  { id: 'guard', branch: 'technique', name: 'Technique Guard', cost: 1, req: ['tech2'], desc: 'Your technique changes how you block.' },
  { id: 'mastery1', branch: 'technique', name: 'Refinement', cost: 2, req: ['tech2'], lvl: 5, desc: '+20% technique damage.', techDmg: 0.2 },
  { id: 'tech4', branch: 'technique', name: 'Maximum Output', cost: 3, req: ['tech3'], lvl: 12, rank: 2, desc: 'Your ultimate ability (4). Needs Grade 2.' },
  { id: 'mastery2', branch: 'technique', name: 'Extension', cost: 2, req: ['mastery1'], lvl: 12, desc: '-20% technique cooldowns.', techCd: 0.2 },
  { id: 'mastery3', branch: 'technique', name: 'Perfection', cost: 3, req: ['mastery2'], lvl: 20, desc: '+30% technique damage, abilities cost 20% less CE.', techDmg: 0.3, techCost: 0.2 },
];
