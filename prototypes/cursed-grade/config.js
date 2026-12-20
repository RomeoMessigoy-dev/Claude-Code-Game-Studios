// PROTOTYPE - NOT FOR PRODUCTION
// Question: does moving and fighting as a sorcerer feel fluid and powerful enough that you want to keep going from Grade 4 toward Special Grade?
// Date: 2026-12-19
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
// Units: distances in tiles, speeds in tiles/second, times in seconds, angles in degrees.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
  musicVolume: { value: 0.35, min: 0, max: 1, step: 0.05 },

  // ---- Movement -------------------------------------------------------------------------
  walkSpeed: { value: 4.4, min: 2, max: 8, step: 0.1 },        // tiles/s
  sprintSpeed: { value: 7.0, min: 4, max: 12, step: 0.1 },     // tiles/s after holding Shift
  accel: { value: 55, min: 10, max: 120, step: 1 },            // tiles/s^2 toward target speed
  friction: { value: 38, min: 5, max: 100, step: 1 },          // tiles/s^2 when no input
  airControl: { value: 0.6, min: 0, max: 1, step: 0.05 },      // fraction of ground accel in air
  gravity: { value: 34, min: 10, max: 80, step: 1 },           // tiles/s^2 (z axis)
  jumpVel: { value: 10.4, min: 5, max: 18, step: 0.1 },        // z speed of the first jump
  doubleJumpVel: { value: 9.2, min: 4, max: 16, step: 0.1 },   // z speed of the double jump
  sprintDelay: { value: 0.22, min: 0, max: 1, step: 0.01 },    // Shift held this long = sprint, shorter tap = dodge

  // ---- Defence --------------------------------------------------------------------------
  dodgeSpeed: { value: 12, min: 5, max: 25, step: 0.5 },
  dodgeTime: { value: 0.3, min: 0.1, max: 0.8, step: 0.01 },
  dodgeIframes: { value: 0.22, min: 0, max: 0.6, step: 0.01 },
  dodgeStamina: { value: 16, min: 0, max: 50, step: 1 },
  perfectDodgeWindow: { value: 0.16, min: 0, max: 0.4, step: 0.01 }, // dodge this soon before a hit lands = perfect
  slowmoScale: { value: 0.22, min: 0.05, max: 1, step: 0.01 },       // enemy time during a perfect dodge
  slowmoTime: { value: 1.2, min: 0, max: 3, step: 0.05 },
  blockReduction: { value: 0.8, min: 0, max: 1, step: 0.05 },        // share of damage a block stops
  blockStamina: { value: 12, min: 0, max: 50, step: 1 },             // stamina per blocked hit
  parryWindow: { value: 0.15, min: 0, max: 0.4, step: 0.01 },        // block pressed this soon before a hit = parry
  staminaMax: { value: 100, min: 20, max: 300, step: 5 },
  staminaRegen: { value: 30, min: 0, max: 100, step: 1 },            // per second, after a short pause

  // ---- Offence and game feel --------------------------------------------------------------
  comboBuffer: { value: 0.3, min: 0.05, max: 0.8, step: 0.01 },      // an input this early in a move is kept for the next
  baseDamage: { value: 9, min: 1, max: 40, step: 0.5 },              // a level-1 jab
  dmgPerLevel: { value: 0.07, min: 0, max: 0.3, step: 0.005 },       // +7% damage a level
  launchVel: { value: 11.5, min: 5, max: 20, step: 0.5 },
  juggleGravity: { value: 0.5, min: 0.1, max: 1, step: 0.05 },       // gravity share on a juggled enemy
  hitstopLight: { value: 0.05, min: 0, max: 0.2, step: 0.005 },
  hitstopHeavy: { value: 0.11, min: 0, max: 0.3, step: 0.005 },
  shakeScale: { value: 1, min: 0, max: 3, step: 0.1 },
  wallSplatSpeed: { value: 7, min: 2, max: 20, step: 0.5 },          // knockback speed that splats on walls
  finisherHp: { value: 0.18, min: 0, max: 0.5, step: 0.01 },         // enemy HP share where K becomes a finisher on a stunned foe

  // ---- Black Flash ----------------------------------------------------------------------
  bfWindow: { value: 0.09, min: 0.02, max: 0.3, step: 0.005 },       // seconds before impact the press must land in
  bfZoneWindow: { value: 0.15, min: 0.02, max: 0.4, step: 0.005 },   // the window while "in the zone"
  bfMult: { value: 2.5, min: 1, max: 5, step: 0.1 },                 // damage multiplier (2.5, as the source)
  bfZoneTime: { value: 9, min: 0, max: 30, step: 0.5 },
  bfHitstop: { value: 0.3, min: 0, max: 0.8, step: 0.01 },
  bfCeRestore: { value: 25, min: 0, max: 100, step: 1 },

  // ---- Cursed energy ----------------------------------------------------------------------
  ceRegen: { value: 3, min: 0, max: 30, step: 0.5 },                 // per second
  ceChargeRate: { value: 38, min: 5, max: 120, step: 1 },            // per second while holding C
  ceStart: { value: 60, min: 20, max: 200, step: 5 },                // max CE at level 1
  cePerLevel: { value: 7, min: 0, max: 30, step: 1 },
  hpStart: { value: 110, min: 30, max: 400, step: 5 },
  hpPerLevel: { value: 13, min: 0, max: 50, step: 1 },
  rctCost: { value: 22, min: 5, max: 100, step: 1 },                 // CE per second of reverse cursed technique
  rctHeal: { value: 28, min: 5, max: 100, step: 1 },                 // HP per second while healing

  // ---- Domains --------------------------------------------------------------------------
  domainCost: { value: 75, min: 10, max: 200, step: 5 },
  domainTime: { value: 11, min: 3, max: 30, step: 0.5 },
  domainRadius: { value: 7.5, min: 3, max: 14, step: 0.5 },
  domainCooldown: { value: 50, min: 5, max: 200, step: 1 },
  burnoutTime: { value: 7, min: 0, max: 30, step: 0.5 },             // techniques locked after a domain ends
  clashTime: { value: 3.2, min: 1, max: 8, step: 0.1 },
  simpleDomainDrain: { value: 14, min: 1, max: 60, step: 1 },        // CE per second
  simpleDomainBlock: { value: 0.85, min: 0, max: 1, step: 0.05 },    // sure-hit share it stops
  petalWardBlock: { value: 0.7, min: 0, max: 1, step: 0.05 },        // sure-hit share Petal Ward stops, without blocking
  petalWardCost: { value: 3, min: 0, max: 20, step: 0.5 },           // CE per sure-hit tick it stops
  stillWaterRange: { value: 1.8, min: 0.8, max: 4, step: 0.1 },      // tiles: Still Water cuts a foe this close while you block
  stillWaterEvery: { value: 0.6, min: 0.2, max: 2, step: 0.05 },     // seconds between automatic cuts
  stillWaterCost: { value: 4, min: 0, max: 20, step: 1 },            // CE per cut
  stillWaterDamage: { value: 1.4, min: 0.2, max: 4, step: 0.1 },     // x base strike damage

  // ---- Progression ----------------------------------------------------------------------
  xpBase: { value: 45, min: 10, max: 200, step: 1 },
  xpExp: { value: 1.5, min: 1, max: 2.5, step: 0.05 },
  levelCap: { value: 50, min: 10, max: 99, step: 1 },
  yenLossOnDeath: { value: 0.1, min: 0, max: 0.5, step: 0.01 },
  potionHeal: { value: 0.4, min: 0.1, max: 1, step: 0.05 },          // share of max HP an onigiri heals

  // ---- Enemies and world ----------------------------------------------------------------
  difficulty: { value: 1, min: 0, max: 4, step: 1 },                 // iteration 7: 0 Beginner, 1 Normal, 2 Advanced, 3 Expert, 4 Special Grade; higher tiers fight smarter (tactics.js DIFF), health moves only a little
  enemyDmg: { value: 1, min: 0.2, max: 3, step: 0.05 },
  enemyHp: { value: 0.45, min: 0.1, max: 3, step: 0.05 },          // iteration 2: was 1 while a bug capped every curse at 100 health; 0.45 keeps fights near what was played
  aggroRange: { value: 7, min: 2, max: 16, step: 0.5 },
  attackTokens: { value: 2, min: 1, max: 6, step: 1 },               // enemies allowed to swing at once
  maxEnemies: { value: 12, min: 2, max: 30, step: 1 },               // roaming curses near the player
  spawnInterval: { value: 6, min: 1, max: 30, step: 0.5 },           // seconds between roaming spawns (day)
  nightSpawnMult: { value: 0.55, min: 0.1, max: 1, step: 0.05 },     // interval multiplier at night
  dayLength: { value: 420, min: 60, max: 1800, step: 10 },           // seconds per full day
  weatherChange: { value: 90, min: 20, max: 600, step: 5 },          // seconds between weather rolls
  eventInterval: { value: 70, min: 15, max: 400, step: 5 },          // seconds between random events
  civilians: { value: 26, min: 0, max: 60, step: 1 },

  // ---- Touch controls (phones and tablets) ------------------------------------------------
  touchStickPhone: { value: 40, min: 26, max: 80, step: 2 },         // joystick radius in CSS px on a phone
  touchStickTablet: { value: 56, min: 30, max: 110, step: 2 },       // ... and on a tablet
  touchDeadzone: { value: 0.3, min: 0.05, max: 0.7, step: 0.05 },    // fraction of the radius that does nothing
  touchUnitPhone: { value: 30, min: 20, max: 60, step: 1 },          // button size unit in CSS px on a phone (HIT is 1.55 units)
  touchUnitTablet: { value: 42, min: 26, max: 80, step: 1 },         // ... and on a tablet
  touchOpacity: { value: 0.6, min: 0.2, max: 1, step: 0.05 },
  touchTabletMin: { value: 600, min: 400, max: 900, step: 10 },      // shorter screen side in CSS px from which a screen is a tablet

  // ---- Animation and effects (iteration 2) --------------------------------------------------
  squash: { value: 0.22, min: 0, max: 0.5, step: 0.01 },             // how much bodies squash on landing and stretch in a jump
  sway: { value: 1, min: 0, max: 3, step: 0.1 },                     // hair, coat and cape follow-through
  blinkEvery: { value: 3.2, min: 1, max: 10, step: 0.1 },            // seconds between blinks
  impactFrameTime: { value: 0.07, min: 0, max: 0.2, step: 0.01 },    // black-and-white manga frame on big hits
  speedLineTime: { value: 0.35, min: 0, max: 1, step: 0.05 },        // radial speed lines after big hits and ults
  cutInTime: { value: 0.75, min: 0.2, max: 1.6, step: 0.05 },        // ultimate cut-in: the world holds still this long
  castCircle: { value: 1, min: 0, max: 1, step: 1 },                 // 1: a sigil circle turns under every caster
  bossAura: { value: 1, min: 0, max: 1, step: 1 },                   // 1: bosses burn with a flickering aura

  // ---- Destruction and clashes (iteration 2) -------------------------------------------------
  propHp: { value: 1, min: 0.2, max: 4, step: 0.1 },                 // multiplier on every breakable's health
  fallTime: { value: 0.55, min: 0.2, max: 1.5, step: 0.05 },         // seconds a broken tree or lamp takes to topple
  fallDamage: { value: 22, min: 0, max: 80, step: 1 },               // damage a toppling tree or pole does to curses it lands on
  rubbleMax: { value: 120, min: 20, max: 400, step: 10 },            // rubble and craters kept on the ground per area
  meleeClashChance: { value: 0.4, min: 0, max: 1, step: 0.05 },      // chance two swings that meet become a clash (heavy into a wind-up: always)
  meleeClashTime: { value: 1.8, min: 0.6, max: 4, step: 0.1 },       // seconds before an undecided clash ends in a draw
  meleeClashPush: { value: 0.085, min: 0.02, max: 0.3, step: 0.005 },// meter each HIT press pushes
  meleeClashEnemy: { value: 0.42, min: 0.1, max: 1.5, step: 0.02 },  // meter per second the enemy pushes back (bosses x1.5)
  meleeClashWin: { value: 2.2, min: 1, max: 5, step: 0.1 },          // damage multiplier of the winning blow
  bossCounterDomain: { value: 0.8, min: 0, max: 1, step: 0.05 },     // chance a boss answers your domain with its own (a domain clash)
  // ---- iteration 3: the screen on phones ----
  viewMaxWide: { value: 1760, min: 1280, max: 2200, step: 20 },      // widest logical screen in FILL mode (720 tall): a wide phone shows more world, not black bars
  viewZoomPhone: { value: 1.3, min: 1, max: 2, step: 0.05 },         // default world zoom on a phone (the setting overrides it): bigger figures on a small screen
  swimSpeed: { value: 0.55, min: 0.2, max: 1.2, step: 0.05 },         // swim speed as a share of walking speed
  swimFastMul: { value: 1.6, min: 1, max: 3, step: 0.1 },            // holding SHIFT in the water swims this much faster
  swimDeepDrain: { value: 7, min: 0, max: 40, step: 1 },             // stamina per second spent treading deep water
  swimFastDrain: { value: 12, min: 0, max: 60, step: 1 },            // extra stamina per second while swimming fast
  drownDps: { value: 9, min: 0, max: 60, step: 1 },                  // HP per second lost in deep water with no stamina left
  swimSink: { value: 1, min: 0.3, max: 1.6, step: 0.05 },            // how low a swimmer sits in the water (drawing only)
  cinematic: { value: 1, min: 0, max: 1, step: 1 },                 // 1: cinematic beats (bars, slow motion, push-in) on kills, finishers, ultimates, collapses
  cinemaBars: { value: 0.1, min: 0, max: 0.2, step: 0.01 },          // letterbox bar height as a share of the screen
  cinemaSlow: { value: 1, min: 0, max: 1, step: 0.05 },              // 1 = full slow motion in a beat, 0 = none
  cinemaLength: { value: 1, min: 0.3, max: 2, step: 0.1 },           // scales how long each beat lasts
  killCamEvery: { value: 7, min: 0, max: 60, step: 1 },              // seconds at least between kill cams on the last curse of a fight
  sprintAfterimages: { value: 1, min: 0, max: 1, step: 1 },          // 1: faint afterimages trail you when you sprint
  bldgPowerPerTier: { value: 6, min: 1, max: 30, step: 1 },          // power a building needs per size tier
  bldgTierVolume: { value: 60, min: 10, max: 300, step: 5 },         // building volume (w x h x height) per size tier
  bldgHpPerVolume: { value: 4.5, min: 0.5, max: 20, step: 0.1 },     // building HP per unit of volume
  bldgPowerPerStr: { value: 2, min: 0, max: 6, step: 0.5 },          // power per Physical Strength point above 4
  bldgZeroBonus: { value: 10, min: 0, max: 40, step: 1 },            // extra power for a Zero Energy body
  collapseTime: { value: 1.4, min: 0.5, max: 4, step: 0.1 },         // seconds a broken building takes to fall
  armsWave: { value: 0.9, min: 0, max: 3, step: 0.05 },              // Hollowmoon crescent damage, share of the heavy's damage
  armsQuake: { value: 0.7, min: 0, max: 3, step: 0.05 },             // Ruinbell quake damage, share of the heavy's damage
  armsQuakeR: { value: 2.6, min: 1, max: 6, step: 0.1 },             // Ruinbell quake radius (tiles)
  armsLance: { value: 0.8, min: 0, max: 3, step: 0.05 },             // Gravenail lance damage, share of the heavy's damage
  armsLanceLen: { value: 5, min: 2, max: 10, step: 0.5 },            // Gravenail lance length (tiles)
  armsEcho: { value: 0.6, min: 0, max: 2, step: 0.05 },              // Mirror-Edge echo strike, share of the hit
  armsChain: { value: 0.4, min: 0, max: 2, step: 0.05 },             // Stormcoil lightning, share of the hit per jump
  armsChainRange: { value: 3.5, min: 1, max: 8, step: 0.5 },         // Stormcoil jump range (tiles)
  armsStore: { value: 0.25, min: 0, max: 1, step: 0.05 },            // Drake Cleaver: share of light-hit damage it stores
  armsStoreMax: { value: 120, min: 0, max: 500, step: 10 },          // Drake Cleaver: most impact it can hold
  bossToolDrop: { value: 0.35, min: 0, max: 1, step: 0.05 },         // chance a boss drops a special grade tool you do not own
  autosaveEvery: { value: 40, min: 10, max: 300, step: 5 },          // seconds between autosaves in calm moments (also saves when you leave the page)
  viewZoomTablet: { value: 1.1, min: 1, max: 2, step: 0.05 },        // default world zoom on a tablet
  // iteration 5: the new techniques, mastery stages, vows and attributes
  seedFuse: { value: 1.2, min: 0.3, max: 4, step: 0.1 },             // Thornbloom: seconds before a seed bursts into thorns
  bloomHeal: { value: 0.03, min: 0, max: 0.15, step: 0.005 },        // Thornbloom: Bloom Field heal, share of max HP a second
  rotMax: { value: 12, min: 1, max: 40, step: 1 },                   // Blightmark: most rot stacks a curse can carry
  rotArmour: { value: 4, min: 0, max: 20, step: 1 },                 // defence each rot stack takes away
  rotTick: { value: 0.05, min: 0, max: 0.5, step: 0.01 },            // rot damage a second per stack, share of the caster's damage
  rotDecay: { value: 2, min: 1, max: 10, step: 1 },                  // seconds of festering before one stack falls off
  luckBase: { value: 0.25, min: 0, max: 1, step: 0.05 },             // Lucky Draw: base odds of a win (a jackpot is about a third of a win)
  luckPerHit: { value: 0.01, min: 0, max: 0.1, step: 0.005 },        // Lucky Draw: odds gained per hit you land
  jackpotTime: { value: 8, min: 1, max: 20, step: 0.5 },             // seconds a jackpot lasts (free techniques)
  jackpotHeal: { value: 0.04, min: 0, max: 0.2, step: 0.005 },       // jackpot healing, share of max HP a second
  streakCrit: { value: 0.15, min: 0, max: 0.5, step: 0.01 },         // Hot Streak: extra critical chance
  burstRage: { value: 1, min: 0, max: 3, step: 0.1 },                // Burst Flesh: extra blast size and damage at 0 HP (x1 + this)
  echoBonus: { value: 0.25, min: 0, max: 1, step: 0.05 },            // Resonant Hum: extra damage on a tuned (echo) curse
  wetFreeze: { value: 2, min: 1, max: 4, step: 0.25 },               // how much longer frost holds on a soaked curse
  stageCost: { value: 0.1, min: 0, max: 0.5, step: 0.05 },           // Intermediate stage and up: ability cost cut
  stageUlt: { value: 0.25, min: 0, max: 0.6, step: 0.05 },           // Expert stage and up: maximum technique cost and cooldown cut
  stageMaster: { value: 1.35, min: 1, max: 3, step: 0.05 },          // Master stage: maximum technique damage multiplier
  refineClash: { value: 0.08, min: 0, max: 0.3, step: 0.01 },        // domain clash push per point of refinement you have over the other domain
  keenDodge: { value: 0.06, min: 0, max: 0.2, step: 0.01 },          // Keen Senses: extra perfect dodge window (s)
  keenCrit: { value: 0.1, min: 0, max: 0.5, step: 0.01 },            // Keen Senses: extra critical chance

  // ---- iteration 7: combat identity and mastery (identity.js) ---------------------------------
  featScale: { value: 1, min: 0.2, max: 3, step: 0.1 },              // how many times each mastery feat must be done (x the listed count)
  masteryCast: { value: 0.25, min: 0, max: 2, step: 0.05 },          // mastery points for casting at all (low: casting alone is not learning)
  masteryHit: { value: 1, min: 0, max: 4, step: 0.1 },               // mastery points for a technique that lands
  masteryFeat: { value: 2, min: 0, max: 10, step: 0.5 },             // mastery points for a skilled use (punish, multi-hit, combo, finish...)
  speechStrain: { value: 25, min: 5, max: 60, step: 1 },             // Strain each command adds (voice gives out at 100)
  speechRest: { value: 8, min: 1, max: 30, step: 1 },                // Strain lost a second
  heatPerHit: { value: 12, min: 2, max: 50, step: 1 },               // Heat gained a fire hit (Overheat at 100)
  storedMass: { value: 1.2, min: 0, max: 3, step: 0.1 },             // Stored Mass: share of absorbed damage released on the next technique hit
  lagMul: { value: 0.45, min: 0, max: 1.5, step: 0.05 },             // Lag: the late impact's damage, x the strike
  shadeRest: { value: 8, min: 0, max: 30, step: 1 },                 // Kennel: seconds a destroyed shade rests
  // ---- iteration 7: enemy minds (ai.js, tactics.js) -------------------------------------------
  enemyCe: { value: 150, min: 0, max: 400, step: 10 },               // cursed energy for curse users, sorcerers and companions (bosses use their own)
  wardBlock: { value: 0.5, min: 0, max: 0.9, step: 0.05 },           // Hex Warden ward: share of damage the warded curse ignores
  wardTime: { value: 4, min: 1, max: 10, step: 0.5 },                // seconds a ward lasts
  wardenHeal: { value: 0.15, min: 0, max: 0.5, step: 0.01 },         // Hex Warden mend: share of max HP healed
  arenaRadius: { value: 10, min: 6, max: 18, step: 0.5 },            // boss arena ring radius (tiles)
  aiThoughts: { value: 0, min: 0, max: 1, step: 1 },                 // 1 shows each fighter's state and role over its head
  // ---- iteration 8: fairness and flow ---------------------------------------------------------
  // iteration 10: flow.js, the fight's rhythm
  styleHit: { value: 10, min: 1, max: 40, step: 1 },                 // style points for a fresh hit (repeats give 55%, then 20%)
  styleHurt: { value: 0.5, min: 0, max: 1, step: 0.05 },             // share of style points kept when you are hit
  styleXp: { value: 6, min: 0, max: 40, step: 1 },                   // XP at combo end: this x grade x grade (Grade 3 = 1 ... Special Grade = 4)
  moteCe: { value: 2.5, min: 0, max: 15, step: 0.5 },                // CE per mote a defeated curse drops (3-6 motes, more for techniques and Crimson Spark)
  moteHp: { value: 0.6, min: 0, max: 5, step: 0.1 },                 // health per mote
  lastFoeMin: { value: 3, min: 1, max: 10, step: 1 },                // kills in a fight before the last one gets the slow-motion beat
  // iteration 10: the fight takes turns (tactics.js squad): how far waiting foes circle, and how long one presses you
  ringWait: { value: 4.8, min: 2.5, max: 8, step: 0.1 },             // foes waiting their turn circle you this far out (tiles)
  ringFlank: { value: 3.2, min: 2, max: 6, step: 0.1 },              // the one flanker circles this close, behind you
  ringReserve: { value: 7.5, min: 4, max: 12, step: 0.25 },          // foes beyond the tier's engage count hang back this far
  turnTime: { value: 7, min: 2, max: 20, step: 0.5 },                // seconds a foe presses you before it steps back for the next
  turnRest: { value: 4, min: 1, max: 12, step: 0.5 },                // seconds it then waits before it may press again
  // iteration 9: technique win conditions (js/wincon.js)
  orbitMin: { value: 0.2, min: 0, max: 0.8, step: 0.05 },            // Untouchable: the Orbit Wall holds while CE is above this share of max
  orbitDrain: { value: 0.5, min: 0.1, max: 2, step: 0.05 },          // Untouchable: CE spent per point of damage the wall stops (Clear Sight keeps it at half)
  frameSkip: { value: 12, min: 4, max: 24, step: 1 },                // Frame Skip: frames spent to make one hit miss
  bodyDoubleCd: { value: 6, min: 1, max: 20, step: 0.5 },            // Body Double: seconds between puppet swaps
  packHunt: { value: 0.2, min: 0, max: 0.6, step: 0.05 },            // Pack Hunt: extra damage per shade beside your target
  kindling: { value: 0.4, min: 0, max: 1, step: 0.05 },              // Kindling: extra damage to burning foes
  effigy: { value: 0.3, min: 0, max: 1, step: 0.05 },                // Effigy: share of every hit that also lands on a 3-deep nailed foe
  sevenThree: { value: 2, min: 0, max: 6, step: 0.25 },              // Seven-Three: seconds off your cooldowns per technique hit on a weak point
  legion: { value: 0.12, min: 0, max: 0.3, step: 0.01 },             // Legion: damage taken removed per summon standing
  legionMax: { value: 0.48, min: 0, max: 0.9, step: 0.02 },          // Legion: the most it can remove
  criticalMass: { value: 100, min: 20, max: 200, step: 5 },          // Critical Mass: stored mass for a meteor hit
  skyLocks: { value: 4, min: 1, max: 8, step: 1 },                   // Sky Lock: re-launches in a row on one foe
  lostTrack: { value: 1.8, min: 0.3, max: 4, step: 0.1 },            // Lost Track: seconds foes lose you after a swap
  bloodPrice: { value: 0.5, min: 0.1, max: 2, step: 0.05 },          // Blood Price: health paid per missing point of CE
  absoluteStrain: { value: 40, min: 0, max: 100, step: 5 },          // Absolute Word: strain under which bosses take full freezes
  permafrost: { value: 6, min: 1, max: 12, step: 0.5 },              // Permafrost: how long the third freeze holds (s)
  crushR: { value: 3, min: 1, max: 6, step: 0.25 },                  // Crushing Field: how near a downed foe must be to stay pinned
  overgrowAt: { value: 3, min: 1, max: 8, step: 0.5 },               // Overgrowth: seconds rooted before you become the grove
  overgrowHeal: { value: 0.03, min: 0, max: 0.1, step: 0.005 },      // Overgrowth: health a second
  leash: { value: 4, min: 2, max: 8, step: 0.5 },                    // Leash: the furthest a tethered foe can get from you
  murderAt: { value: 0.25, min: 0.05, max: 0.5, step: 0.05 },        // Murder: health share under which the flock finishes a foe
  witherAt: { value: 5, min: 1, max: 12, step: 1 },                  // Wither: rot stacks that weaken a foe
  wither: { value: 0.4, min: 0, max: 0.8, step: 0.05 },              // Wither: how much less a withered foe hurts you
  chainR: { value: 2.5, min: 1, max: 5, step: 0.25 },                // Chain Reaction: blast radius of a body
  ccMax: { value: 2.5, min: 0.5, max: 6, step: 0.1 },                // longest freeze, time stop or daze the player can be held in (s)
  ccGuard: { value: 1.5, min: 0, max: 5, step: 0.1 },                // after one, seconds before another can hold the player
  inputBuffer: { value: 0.3, min: 0, max: 0.8, step: 0.02 },        // a press made while busy still happens if you can act within this many seconds
};
