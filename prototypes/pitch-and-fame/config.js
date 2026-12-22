// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does living the week feel like a living football world that keeps producing stories?
// Date: 2026-12-21
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html and js/*.js); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },

  // ---- Development & training -------------------------------------------------------------
  trainGain: { value: 0.055, min: 0.01, max: 0.2, step: 0.005 },      // attribute points per focused session at age 18, coach 10, facility 10
  matchGain: { value: 0.03, min: 0, max: 0.1, step: 0.005 },          // mental attribute points per 90 minutes played
  ageDeclineStart: { value: 30, min: 26, max: 35, step: 1 },          // age physical attributes start falling
  declineRate: { value: 0.006, min: 0, max: 0.03, step: 0.001 },      // physical points lost per day, times years past the decline age
  devEarlyChance: { value: 0.2, min: 0, max: 0.5, step: 0.01 },      // share of players who mature early and stop growing sooner
  devLateChance: { value: 0.2, min: 0, max: 0.5, step: 0.01 },       // share of late bloomers who keep growing into their mid-twenties
  devStallChance: { value: 0.12, min: 0, max: 0.4, step: 0.01 },     // share of players whose development stalls after 20
  eliteBrake: { value: 22, min: 10, max: 60, step: 1 },              // growth falls to nothing this many points above 78 overall (lower = elite harder)
  potentialDrift: { value: 2.5, min: 0, max: 6, step: 0.5 },         // most a hidden ceiling can rise in a season (falls up to 1.5x this)
  fatiguePerSession: { value: 7, min: 1, max: 20, step: 1 },          // fatigue % added by a normal-intensity session
  fatiguePerMatch: { value: 38, min: 10, max: 60, step: 1 },          // fatigue % added by 90 minutes
  recoveryPerDay: { value: 16, min: 5, max: 40, step: 1 },            // fatigue % removed per rest day (x natural fitness)
  // ---- Injuries ---------------------------------------------------------------------------
  injuryBaseMatch: { value: 0.022, min: 0, max: 0.1, step: 0.001 },   // chance of an injury in a 90-minute match at 0 fatigue
  injuryBaseTraining: { value: 0.0025, min: 0, max: 0.02, step: 0.0005 }, // per training session
  // ---- Match engine -----------------------------------------------------------------------
  chanceRate: { value: 0.135, min: 0.05, max: 0.3, step: 0.005 },     // base chances per team per minute at equal strength
  homeAdvantage: { value: 0.08, min: 0, max: 0.2, step: 0.01 },       // relative strength boost for the home side
  upsetFactor: { value: 0.55, min: 0.1, max: 1.5, step: 0.05 },       // how much strength gaps are dampened (lower = more upsets)
  tacticEffect: { value: 1, min: 0, max: 2, step: 0.1 },              // how strongly pressing, lines, tempo and width shape a match
  weatherEffect: { value: 1, min: 0, max: 2, step: 0.1 },             // how strongly rain, wind, snow and heat change a match
  atmosphereWeight: { value: 1, min: 0, max: 2, step: 0.1 },          // how much the crowd amplifies home advantage
  momentumWeight: { value: 0.3, min: 0, max: 1, step: 0.05 },         // how much a spell of pressure feeds the next chance
  playerInvolvement: { value: 1.0, min: 0.3, max: 2, step: 0.05 },    // scales the user's on-ball actions
  classFrom: { value: 82, min: 70, max: 95, step: 1 },                // overall above which class lifts the user's match rating
  classLift: { value: 0.05, min: 0, max: 0.3, step: 0.01 },           // rating points added per overall point above classFrom
  classSteady: { value: 0.1, min: 0, max: 0.15, step: 0.01 },        // share of a bad game's damage removed per overall point above classFrom (at most 75%)
  // ---- Playable match ---------------------------------------------------------------------
  keeperBase: { value: 0.5, min: 0.2, max: 0.8, step: 0.02 },        // a keeper's base chance to stop a shot he gets to (played matches)
  placedShot: { value: 0.45, min: 0, max: 0.9, step: 0.05 },          // how much less often keepers stop a shot placed right inside the post
  pitchCamera: { value: 1, min: 0, max: 3, step: 1 },              // played-match camera: 0 very close, 1 close, 2 normal, 3 wide (bigger players when closer)
  pitchTempo: { value: 0.8, min: 0.5, max: 1.2, step: 0.05 },        // played-match pace: running speeds, pass and shot speeds and how quickly players decide (1 = the old arcade pace)
  pitchBuildUp: { value: 0.55, min: 0, max: 1, step: 0.05 },         // how patiently teams keep the ball: more sideways and back passes, fewer early shots
  pitchDiveCaught: { value: 0.55, min: 0, max: 1, step: 0.05 },      // base chance the referee sees through a dive (better with a strict referee and VAR)
  pitchAiDive: { value: 0.02, min: 0, max: 0.3, step: 0.01 },        // chance an AI attacker goes down easily when challenged in the box
  pitchHandball: { value: 0.12, min: 0, max: 0.5, step: 0.01 },      // chance a ball hitting a defender at arm height counts as handball
  pitchAdvantage: { value: 0.7, min: 0, max: 1, step: 0.05 },        // chance the referee plays advantage when the fouled side keeps a good attack
  pitchInjury: { value: 1, min: 0, max: 3, step: 0.1 },              // multiplies injuries from challenges in the played match
  matchRealMinutes: { value: 8, min: 2, max: 20, step: 1 },          // real minutes a played 90-minute match lasts
  replaySpeed: { value: 0.55, min: 0.25, max: 1, step: 0.05 },       // goal replays play at this fraction of real speed
  screenShake: { value: 1, min: 0, max: 2, step: 0.1 },              // strength of screen shake on shots, posts and goals (0 turns it off)
  // ---- Beefs ------------------------------------------------------------------------------
  beefMax: { value: 3, min: 1, max: 6, step: 1 },
  adviceAge: { value: 30, min: 25, max: 35, step: 1 },                // you must be this old before team-mates ask you for advice or you can mentor; younger, senior pros advise you                    // most beefs you can have running at once
  beefWeeklyChance: { value: 0.045, min: 0, max: 0.3, step: 0.005 }, // base weekly chance a new beef starts (fame and temperament add to it)
  beefReachBase: { value: 0.42, min: 0.1, max: 0.9, step: 0.02 },    // base chance reaching out privately ends a beef (heat lowers it)
  skillBase: { value: 0.4, min: 0.1, max: 0.8, step: 0.02 },        // base chance a skill move beats the nearest defender (dribbling v tackling adds to it)
  aiSkill: { value: 1, min: 0, max: 3, step: 0.1 },                  // how often computer players try skill moves (0 = never)
  fightChance: { value: 0.08, min: 0, max: 0.6, step: 0.01 },        // chance a hard foul between any two players turns into a face-off (beefs: much higher)
  shoulderSteal: { value: 0.18, min: 0, max: 0.6, step: 0.02 },      // chance a much stronger defender knocks the ball loose with a shoulder charge
  // ---- Selection & trust ------------------------------------------------------------------
  benchSubChance: { value: 0.55, min: 0, max: 1, step: 0.05 },        // chance a fit bench player comes on
  trustPerRating: { value: 2.2, min: 0, max: 6, step: 0.1 },          // manager trust change per rating point away from 6.6
  // ---- Fame, media and social -------------------------------------------------------------
  fameGainGoal: { value: 0.35, min: 0, max: 2, step: 0.05 },          // fame points for a goal, scaled by league prestige
  paparazziBase: { value: 0.18, min: 0, max: 1, step: 0.01 },         // chance a public outing is photographed at fame 50
  controversyDecay: { value: 0.93, min: 0.8, max: 0.99, step: 0.01 }, // daily multiplier on controversy heat
  followerGrowth: { value: 0.02, min: 0, max: 0.1, step: 0.005 }, // daily pull of followers toward the level your fame attracts
  followerBase: { value: 600, min: 50, max: 5000, step: 50 }, // followers of a nobody
  followerFameCurve: { value: 1.14, min: 1.08, max: 1.25, step: 0.005 }, // followers multiply by this per fame point (fame 50 = ~420k, fame 85 = ~40M)
  fameGainDamp: { value: 120, min: 60, max: 300, step: 10 }, // fame gains shrink as fame approaches this
  fameCeilingDecay: { value: 0.02, min: 0, max: 0.05, step: 0.005 }, // daily fall of fame above what your level of football supports
  viralChance: { value: 0.04, min: 0, max: 0.3, step: 0.01 },         // chance a strong post goes viral
  // ---- Money ------------------------------------------------------------------------------
  taxRate: { value: 0.42, min: 0, max: 0.6, step: 0.01 },             // default income tax (countries override)
  agentCut: { value: 0.07, min: 0, max: 0.2, step: 0.01 },            // agent's share of sponsorship income
  sponsorFeeBase: { value: 650, min: 100, max: 5000, step: 50 },     // yearly sponsor fee at marketability 0, before brand size and fit
  sponsorFeeCurve: { value: 1.095, min: 1.05, max: 1.13, step: 0.005 }, // growth per marketability point: about 10k a year at 30, 15M at 110
  investVolatility: { value: 1.0, min: 0, max: 3, step: 0.1 },        // scales investment swings
  // ---- Transfers --------------------------------------------------------------------------
  interestThreshold: { value: 0.62, min: 0.3, max: 0.95, step: 0.01 },// club interest score needed to make an approach
  medicalFailBase: { value: 0.03, min: 0, max: 0.3, step: 0.01 },     // base failed-medical chance
  // ---- World ------------------------------------------------------------------------------
  aiTransfersPerDay: { value: 1.1, min: 0, max: 5, step: 0.1 },      // average moves between generated clubs per transfer-window day (x4 on deadline day)
  managerSackPressure: { value: 0.035, min: 0, max: 0.2, step: 0.005 },// weekly sack chance per point of underperformance pressure
  // ---- The town -----------------------------------------------------------------------------
  townWalk: { value: 46, min: 20, max: 120, step: 2 },               // walking speed in the town and rooms, screen pixels per second
  townRun: { value: 84, min: 40, max: 200, step: 2 },                // running speed (Shift, or the stick pushed all the way)
  townMinPerSec: { value: 1.1, min: 0, max: 5, step: 0.1 },          // game minutes that pass per second walking outside
  townPeople: { value: 34, min: 0, max: 80, step: 1 },               // people on the streets at the busiest time of day
  townCars: { value: 11, min: 0, max: 24, step: 1 },                 // cars on the roads at the busiest time of day
  townRain: { value: 0.22, min: 0, max: 1, step: 0.01 },             // chance a day is rainy (snow instead in winter, half as often)
  townFigScale: { value: 0.8, min: 0.5, max: 1, step: 0.05 },        // size of people in the street next to the buildings
  liveMatchSeconds: { value: 18, min: 3, max: 60, step: 1 },          // real seconds the live match feed takes
};
