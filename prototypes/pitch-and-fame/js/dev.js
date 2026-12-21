// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does living the week feel like a living football world that keeps producing stories?
// Date: 2026-12-21
// Development curves and player identity, for the user and for every generated player.
// A player's development type, peak age and hidden ceiling decide how they grow; the ceiling itself
// moves with minutes, injuries and mentality, so potential is only ever an estimate.
'use strict';

const Dev = (() => {
  const { r, ri, chance, pick, clamp, gauss } = Core;

  const TYPES = {
    early: { label: 'Early developer', read: 'matured early; most of the growth may already be behind them' },
    normal: { label: 'Steady developer', read: 'developing at a normal rate' },
    late: { label: 'Late bloomer', read: 'still filling out; the best years could come later than usual' },
    stagnant: { label: 'Stalling', read: 'progress has slowed and may have stopped' },
  };

  /** A development profile: its type, the age it peaks and a personal growth rate. */
  function make() {
    const roll = r(0, 1), e = T.devEarlyChance, l = T.devLateChance, s = T.devStallChance;
    const type = roll < e ? 'early' : roll < e + l ? 'late' : roll < e + l + s ? 'stagnant' : 'normal';
    const peak = type === 'early' ? ri(24, 27) : type === 'late' ? ri(28, 31) : type === 'stagnant' ? ri(25, 28) : ri(26, 29);
    return { type, peak, rate: Math.round(r(0.8, 1.2) * 100) / 100 };
  }

  /** How fast someone of this profile grows at an age, 1 being an ordinary teenager. */
  function curve(d, age) {
    let k;
    if (d.type === 'early') k = age <= 19 ? 1.6 : age <= 21 ? 1.05 : age <= 23 ? 0.55 : 0.25;
    else if (d.type === 'late') k = age <= 19 ? 0.65 : age <= 21 ? 0.9 : age <= 25 ? 1.3 : age <= 27 ? 0.7 : 0.3;
    else if (d.type === 'stagnant') k = age <= 18 ? 1.1 : age <= 20 ? 0.55 : 0.2;
    else k = age <= 18 ? 1.4 : age <= 21 ? 1.2 : age <= 24 ? 0.9 : age <= 27 ? 0.55 : 0.3;
    if (age > d.peak) k *= 0.35;
    return k * d.rate;
  }
  /** The age physical decline starts: two years after the peak, moved by the config's decline age. */
  function declineAge(d) { return d.peak + 2 + (T.ageDeclineStart - 30); }
  /** Growth slows hard near the top: elite ability is genuinely difficult to reach. */
  function eliteBrake(ovr) { return ovr <= 78 ? 1 : clamp(1 - (ovr - 78) / T.eliteBrake, 0.1, 1); }
  /** Mentality's pull on development. */
  function persF(pers) { return /Model professional|Driven|Perfectionist/.test(pers) ? 1.15 : /Easy-going|Joker/.test(pers) ? 0.88 : /Temperamental|Mercenary/.test(pers) ? 0.95 : 1; }

  // ---------------------------------------------------------------- the user
  function userDev() { const u = S.user; if (!u.dev) u.dev = make(); return u.dev; }
  /** The user's growth multiplier now: curve, playing time and state of mind. */
  function userFactor() {
    const u = S.user, d = userDev(), a = Player.age();
    const s = u.season;
    // rhythm from playing: starters grow faster than a player who never gets on
    const play = u.youth ? 1 : s.apps >= 10 && s.starts >= 5 ? 1.1 : s.apps === 0 && Core.dateOf(S.day).m >= 10 ? 0.85 : 1;
    const mind = u.morale < 30 ? 0.8 : u.morale > 75 ? 1.05 : 1;
    return curve(d, a) * play * mind;
  }
  /** Once a season the hidden ceiling moves: what happened decides it, not the dice alone. */
  function userSeasonDrift() {
    const u = S.user, d = userDev(), a = Player.age(), s = u.season, ovr = Player.overall();
    let k = gauss(0, 0.6), why = [];
    if (d.type === 'late' && a >= 19 && a <= 25) { k += r(0.5, 2.5); }
    if (d.type === 'stagnant' && a >= 19) { k -= r(0.5, 2); }
    const avg = s.apps ? s.ratingSum / s.apps : 0;
    if (!u.youth && a <= 23 && s.apps < 8) { k -= r(0.5, 2); why.push('too few minutes'); }
    if (s.apps >= 20 && avg >= 7.2) { k += r(0.3, 1.5); why.push('a strong season'); }
    const injDays = u.injHist.filter(i => i.season === S.season).reduce((t, i) => t + i.days, 0);
    if (injDays > 90) { k -= r(0.5, 2.5); why.push('time lost to injury'); }
    k += (u.pers.professionalism - 10) * 0.06;
    if (u.morale < 30) { k -= 0.6; why.push('low morale'); }
    k = clamp(k, -T.potentialDrift * 1.5, T.potentialDrift);
    const before = u.pa;
    u.pa = clamp(u.pa + k, Math.max(ovr, 30), 98);
    u.flags.paDrift = (u.flags.paDrift || 0) + (u.pa - before);
    return { k: u.pa - before, why };
  }
  /** What the coaches say about your development: only a read, never the hidden numbers. */
  function userRead() {
    const u = S.user, d = userDev(), a = Player.age();
    if (a < 18 && (u.career.apps + (u.season.apps || 0)) < 10) return 'Too early to tell';
    const drift = u.flags.paDrift || 0;
    const trend = drift > 1.5 ? ' Your ceiling looks higher than when you started.' : drift < -1.5 ? ' Some scouts have lowered their view of your ceiling.' : '';
    return TYPES[d.type].label + ': ' + TYPES[d.type].read + '.' + trend;
  }

  /** Where the user's career is now: academy, prospect, breakthrough, established, prime, veteran, decline. */
  function userPhase() {
    const u = S.user, a = Player.age(), d = userDev(), dec = declineAge(d);
    if (u.youth) return 'Academy';
    if (!u.club) return 'Free agent';
    if (u.loan) return 'On loan';
    if (a >= dec + 2) return 'Late-career decline';
    if (a >= dec) return 'Veteran';
    if (a >= d.peak - 2) return 'Prime years';
    if (u.flags.breakthrough) return 'Established professional';
    return a <= 22 ? 'Prospect' : 'Professional';
  }

  // ---------------------------------------------------------------- generated players
  const TRAITS = {
    GK: ['Commanding in the box', 'Sweeper keeper', 'Shot-stopper', 'Distributes quickly', 'Comes off his line', 'Prone to spills'],
    DEF: ['Reads the game', 'Wins aerial duels', 'Steps into midfield', 'Overlapping runs', 'Dives into tackles', 'Plays out from the back', 'Marks tightly', 'Slow on the turn'],
    MID: ['Tries killer balls', 'Dictates tempo', 'Arrives late in the box', 'Shoots from distance', 'Presses relentlessly', 'Keeps it simple', 'Dribbles through midfield', 'Gives the ball away cheaply'],
    ATT: ['Runs in behind', 'Cuts inside', 'Clinical finisher', 'Holds up the ball', 'Takes on defenders', 'Shoots from distance', 'Drifts wide', 'Wasteful in front of goal'],
  };
  const WEAK = new Set(['Prone to spills', 'Slow on the turn', 'Dives into tackles', 'Gives the ball away cheaply', 'Wasteful in front of goal']);
  /** Give a generated player a distinct identity: foot, style, traits, injury proneness and a development profile. */
  function identity(p) {
    if (!p.dev) p.dev = make();
    if (p.foot) return p;
    const g = Data.POS_GROUP[p.pos] || 'MID';
    p.foot = /^L/.test(p.pos) ? (chance(0.7) ? 'Left' : 'Right') : /^R/.test(p.pos) ? (chance(0.88) ? 'Right' : 'Left') : chance(0.24) ? 'Left' : 'Right';
    p.style = pick(Data.PLAY_STYLES[p.pos] || ['All-rounder']);
    const pool = TRAITS[g].slice(), n = ri(2, 3);
    p.traits = [];
    for (let i = 0; i < n && pool.length; i++) { const t = pool.splice(ri(0, pool.length - 1), 1)[0]; if (WEAK.has(t) && p.traits.some(x => WEAK.has(x))) continue; p.traits.push(t); }
    p.fragile = chance(0.12) ? 1 : 0;
    p.amb = ri(4, 20); p.loy = ri(4, 20); p.temp = ri(4, 20);
    return p;
  }
  /** Every generated player gets an identity (older saves are filled in when they load). */
  function ensureAll() { Object.values(S.players).forEach(p => { if (!p.ret) identity(p); }); }

  /** Monthly growth and decline for a generated player. Returns 'breakout' the month one breaks through. */
  function npcMonthly(p) {
    identity(p);
    const c = p.club && S.clubs[p.club];
    if (p.inj > 30) { if (chance(0.15)) p.pa = Math.max(p.ca, p.pa - r(0.2, 1)); return null; }
    const before = p.ca;
    if (p.age < declineAge(p.dev) && p.ca < p.pa) {
      const minsF = 0.6 + Math.min(0.6, p.s.a * 0.03);
      const coach = c ? 0.75 + (c.level || 60) / 200 : p.virt ? 0.95 : 0.7;
      const k = 0.03 * curve(p.dev, p.age) * minsF * coach * persF(p.pers) * eliteBrake(p.ca) * r(0.5, 1.5);
      p.ca = Math.min(p.pa, p.ca + (p.pa - p.ca) * k);
    } else if (p.age >= declineAge(p.dev)) {
      p.ca = Math.max(25, p.ca - (p.age - declineAge(p.dev) + 1) * 0.06 * r(0.4, 1.6) * (p.fragile ? 1.2 : 1));
    }
    p.ca = Math.round(p.ca * 1000) / 1000;
    // a breakthrough: a young player who has become one of the best in his own squad, with games behind him
    if (!p.brk && c && !(c.youth || []).includes(p.id) && p.age <= 21 && p.s.a >= 8 && before < c.level - 2 && p.ca >= c.level - 2) { p.brk = S.season; return 'breakout'; }
    return null;
  }
  /** Once a season a generated player's ceiling moves with what happened to them. */
  function npcSeasonDrift(p) {
    identity(p);
    let k = gauss(0, 0.8);
    if (p.dev.type === 'late' && p.age >= 19 && p.age <= 25) k += r(0, 2.5);
    if (p.dev.type === 'stagnant' && p.age >= 19) k -= r(0, 2.5);
    if (p.age <= 23 && p.s.a < 5 && !p.virt) k -= r(0, 2);
    p.pa = Math.round(clamp(p.pa + clamp(k, -T.potentialDrift * 1.5, T.potentialDrift), p.ca, 97) * 1000) / 1000;
  }
  /** A scout's estimate of a player's potential: wider for teenagers and for players nobody has seen much of. */
  function scoutRange(p) {
    const err = (p.age <= 19 ? 9 : p.age <= 22 ? 6 : p.age <= 26 ? 3 : 1) + (p.virt ? 3 : 0);
    const bias = ((p.id.charCodeAt(p.id.length - 1) % 7) - 3) * 0.7;
    const mid = Math.max(p.ca, p.pa + bias);
    return [Math.round(Math.max(p.ca, mid - err)), Math.round(Math.min(99, mid + err))];
  }
  /** The scout's one-line read of a generated player's development. */
  function npcRead(p) {
    identity(p);
    if (p.age <= 18) return 'Too early to tell';
    if (p.age >= declineAge(p.dev)) return p.age >= declineAge(p.dev) + 3 ? 'Clearly declining' : 'Past his peak';
    if (p.pa - p.ca < 1.5) return p.age <= 24 ? 'Appears to have reached his ceiling' : 'At his peak';
    return TYPES[p.dev.type].label;
  }

  return { TYPES, userPhase, make, curve, declineAge, eliteBrake, userDev, userFactor, userSeasonDrift, userRead, identity, ensureAll, npcMonthly, npcSeasonDrift, scoutRange, npcRead, TRAITS };
})();
