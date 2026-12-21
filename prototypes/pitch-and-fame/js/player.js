// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does living the week feel like a living football world that keeps producing stories?
// Date: 2026-12-21
// The user's footballer: creation, attributes, overall rating, training, development,
// fitness, fatigue, form, confidence and injuries.
'use strict';

const Player = (() => {
  const { rng, r, ri, pick, chance, gauss, clamp } = Core;
  const ALL_ATTRS = [].concat(...Object.values(Data.ATTRS));

  const STAGES = {
    youth: { label: 'Youth academy', age: 16, base: 44, spread: 6, tier: 'Y', pa: [72, 93], wage: 120, job: 0, fame: 2, desc: 'An academy scholar at a top club. Huge potential, no guarantees: you must earn a first-team debut while hundreds of others chase the same dream.' },
    amateur: { label: 'Amateur football', age: 18, base: 46, spread: 6, tier: 5, pa: [66, 88], wage: 40, job: 380, fame: 1, desc: 'Sunday-morning grind in a regional league. You work a day job, train two evenings a week and hope a scout is watching.' },
    semipro: { label: 'Semi-professional', age: 20, base: 52, spread: 5, tier: 4, pa: [66, 86], wage: 320, job: 300, fame: 3, desc: 'Paid to play, but not enough to quit your job. Strong performances could earn a move into the professional game.' },
    lower: { label: 'Lower-league professional', age: 21, base: 0, spread: 4, tier: 3, pa: [0, 0], wage: 0, job: 0, fame: 6, desc: 'Full-time professional in the lower leagues. Modest wages, tough opponents, and a clear ladder to climb.' },
    established: { label: 'Established professional', age: 24, base: 0, spread: 3, tier: 1, pa: [0, 0], wage: 0, job: 0, fame: 25, desc: 'A regular in a top-flight squad at a mid-table club. Expectations, media attention and the jump to the elite are all in front of you.' },
    elite: { label: 'Elite superstar', age: 25, base: 86, spread: 3, tier: 1, pa: [0, 0], wage: 0, job: 0, fame: 70, desc: 'One of the best players in the world at a giant club. Every move is watched. Trophies are expected, scandal is one photo away.' },
  };

  /** Talent potential the player can choose in the creator: the hidden ceiling (pa) is drawn from the range. */
  const TALENT = {
    random: { label: 'Random', pa: null, desc: 'Let fate decide. Your stage sets the usual range.' },
    limited: { label: 'Limited', pa: [64, 71], desc: 'A hard worker with a low ceiling. A lower-league career unless you overachieve.' },
    decent: { label: 'Decent', pa: [72, 78], desc: 'Good enough for a solid professional career.' },
    good: { label: 'Good', pa: [79, 84], desc: 'Top-flight quality if you keep developing.' },
    star: { label: 'Star', pa: [85, 89], desc: 'International class. Big clubs will come.' },
    world: { label: 'World class', pa: [90, 93], desc: 'One of the best in the world at your peak.' },
    generational: { label: 'Generational', pa: [94, 97], desc: 'Once in a generation. Everyone expects greatness, every week.' },
  };

  const SESSIONS = {
    team: { label: 'Team training', attrs: ['workRate','decisions','positioning','shortPassing','teamwork'], trust: 0.25, desc: 'Work with the squad. Manager trust and chemistry.' },
    tactical: { label: 'Tactical session', attrs: ['decisions','positioning','anticipation','concentration'], trust: 0.2, desc: 'Learn the manager\u2019s system. Tactical familiarity.' },
    gym: { label: 'Gym', attrs: ['strength','stamina','jumping','naturalFitness'], desc: 'Strength, stamina and power.' },
    technical: { label: 'Technical drills', attrs: ['ballControl','firstTouch','dribbling','weakFoot'], desc: 'Close control and your weaker foot.' },
    position: { label: 'Position drills', attrs: 'POS', desc: 'The attributes your position relies on most.' },
    finishing: { label: 'Finishing', attrs: ['finishing','volleys','composure','longShots'], desc: 'Shooting from everywhere.' },
    passing: { label: 'Passing', attrs: ['shortPassing','longPassing','vision','crossing'], desc: 'Range, vision and delivery.' },
    speed: { label: 'Speed & agility', attrs: ['acceleration','sprintSpeed','agility','balance'], desc: 'Pace and change of direction.' },
    defending: { label: 'Defending', attrs: ['tackling','marking','interceptions','defAwareness'], desc: 'Win the ball back.' },
    setpieces: { label: 'Set pieces', attrs: ['freeKicks','penalties','crossing'], desc: 'Dead-ball specialist work.' },
    mental: { label: 'Mental preparation', attrs: ['composure','concentration','determination','leadership'], conf: 2, desc: 'Visualisation and composure. Restores confidence.' },
    goalkeeping: { label: 'Goalkeeping', attrs: ['gkDiving','gkHandling','gkReflexes','gkPositioning','gkOneOnOnes','gkKicking'], desc: 'Keeper-specific work.' },
    recovery: { label: 'Recovery', attrs: [], recover: 14, desc: 'Ice baths, massage, light work. Big fatigue drop.' },
    rest: { label: 'Rest day', attrs: [], recover: 20, morale: 1, trust: -0.15, desc: 'Full rest. Manager notices if it is often.' },
  };
  const INTENSITY = { low: { g: 0.7, f: 0.6, i: 0.5, label: 'Light' }, normal: { g: 1, f: 1, i: 1, label: 'Normal' }, high: { g: 1.3, f: 1.5, i: 1.8, label: 'Intense' } };

  const INJURIES = [
    { name: 'Minor knock', area: 'Knock', min: 2, max: 6, w: 30 }, { name: 'Back spasms', area: 'Back', min: 4, max: 10, w: 7 },
    { name: 'Hamstring strain', area: 'Muscle', min: 14, max: 35, w: 16 }, { name: 'Calf strain', area: 'Muscle', min: 10, max: 28, w: 10 },
    { name: 'Groin strain', area: 'Muscle', min: 10, max: 24, w: 8 }, { name: 'Thigh contusion', area: 'Muscle', min: 5, max: 12, w: 7 },
    { name: 'Ankle sprain', area: 'Ankle', min: 10, max: 35, w: 12 }, { name: 'Ankle ligament damage', area: 'Ankle', min: 40, max: 90, w: 4 },
    { name: 'Knee ligament sprain', area: 'Knee', min: 21, max: 60, w: 5 }, { name: 'Meniscus tear', area: 'Knee', min: 50, max: 100, w: 2 },
    { name: 'Anterior cruciate ligament rupture', area: 'Knee', min: 200, max: 290, w: 0.7 }, { name: 'Broken metatarsal', area: 'Foot', min: 45, max: 80, w: 2 },
    { name: 'Concussion', area: 'Head', min: 7, max: 14, w: 3 }, { name: 'Shoulder dislocation', area: 'Shoulder', min: 21, max: 42, w: 1.5 },
  ];

  /** Weighted overall rating for a position from attributes. */
  function overallFor(attrs, pos) {
    const w = Data.POS_WEIGHTS[pos];
    let s = 0, t = 0;
    for (const k in w) { s += (attrs[k] || 0) * w[k]; t += w[k]; }
    return s / t;
  }
  function overall(pos) { const u = S.user; return Math.round(overallFor(u.attrs, pos || u.pos)); }

  /** Build attributes for a new footballer. */
  function buildAttrs(o, base) {
    const a = {};
    const w = Data.POS_WEIGHTS[o.pos];
    const isGK = o.pos === 'GK';
    ALL_ATTRS.forEach(k => {
      let v = base - 9 + gauss(0, 4);
      if (w[k]) v += 4 + w[k] * 2.2;
      if (k.startsWith('gk')) v = isGK ? base + 2 + gauss(0, 3) : 10 + r(0, 12);
      else if (isGK && !w[k]) v -= 12;
      a[k] = v;
    });
    // secondary positions nudge their key attributes up a little
    (o.pos2 || []).forEach(p2 => { const w2 = Data.POS_WEIGHTS[p2]; for (const k in w2) if (!k.startsWith('gk')) a[k] += w2[k] * 0.6; });
    const h = o.height;
    a.strength += (h - 180) * 0.45; a.jumping += (h - 180) * 0.4; a.agility -= (h - 180) * 0.35; a.acceleration -= (h - 180) * 0.25; a.balance -= (h - 180) * 0.25;
    const P = o.pers; // 1..20 sliders
    a.determination += (P.ambition + P.professionalism - 20) * 0.6; a.leadership += (P.leadership - 10) * 1.6;
    a.composure += (P.confidence - 10) * 0.8 - (P.temperament - 10) * 0.3; a.aggression += (P.temperament - 10) * 1.4;
    a.concentration += (P.professionalism - 10) * 0.6; a.workRate += (P.professionalism - 10) * 0.5;
    a.weakFoot = 12 + o.weak * 16 + gauss(0, 3);
    const styleBoost = { 'Poacher': ['finishing','positioning','anticipation'], 'Target man': ['strength','jumping','heading'], 'Complete forward': ['finishing','shortPassing','strength'], 'False nine': ['vision','shortPassing','creativity'], 'Pressing forward': ['workRate','stamina','aggression'],
      'Inside forward': ['finishing','dribbling','longShots'], 'Traditional winger': ['crossing','sprintSpeed','acceleration'], 'Wide playmaker': ['vision','shortPassing','creativity'], 'Wide midfielder': ['stamina','crossing','workRate'],
      'Playmaker': ['vision','creativity','shortPassing'], 'Shadow striker': ['finishing','anticipation','positioning'], 'Advanced creator': ['creativity','dribbling','vision'], 'Box-to-box': ['stamina','workRate','tackling'],
      'Deep-lying playmaker': ['longPassing','vision','composure'], 'Mezzala': ['dribbling','shortPassing','longShots'], 'Ball winner': ['tackling','aggression','interceptions'], 'Anchor': ['positioning','interceptions','concentration'],
      'Ball-playing defender': ['shortPassing','longPassing','composure'], 'Stopper': ['tackling','strength','aggression'], 'Sweeper': ['anticipation','defAwareness','positioning'],
      'Attacking full-back': ['crossing','stamina','sprintSpeed'], 'Defensive full-back': ['marking','tackling','positioning'], 'Inverted full-back': ['shortPassing','decisions','vision'], 'Wing-back': ['stamina','crossing','sprintSpeed'],
      'Sweeper keeper': ['gkKicking','gkOneOnOnes','composure'], 'Shot stopper': ['gkReflexes','gkDiving','gkPositioning'], 'Traditional keeper': ['gkHandling','gkPositioning','concentration'] }[o.style] || [];
    styleBoost.forEach(k => { if (a[k] !== undefined) a[k] += 5; });
    ALL_ATTRS.forEach(k => { a[k] = clamp(Math.round(a[k] * 10) / 10, 5, 97); });
    return a;
  }

  /** Scale attributes so the position overall lands on a target. */
  function scaleTo(a, pos, target) {
    for (let i = 0; i < 8; i++) {
      const cur = overallFor(a, pos);
      const d = target - cur;
      if (Math.abs(d) < 0.3) break;
      ALL_ATTRS.forEach(k => { if (pos !== 'GK' && k.startsWith('gk')) return; a[k] = clamp(a[k] + d, 5, 97); });
    }
  }

  /** Create the user and place them in the generated world. */
  function create(o) {
    const st = STAGES[o.stage];
    const country = o.country;
    const L = Data.LEAGUES[country];
    let target, pa;
    const dobDay = o.dob;
    const age = Core.ageOn(dobDay, S.day);
    if (o.stage === 'lower') { target = L.avg - World.TIER_DROP[3] + 2 + gauss(0, 1.5); pa = target + r(6, 16); }
    else if (o.stage === 'established') { target = L.avg - 1 + gauss(0, 1.5); pa = target + r(3, 9); }
    else if (o.stage === 'elite') { target = 86 + r(0, 3); pa = target + r(1, 5); }
    // a few years older helps a little; a late starter is not a hidden star (at most +6), and has less room to grow
    else { target = st.base + gauss(0, 2) + Core.clamp(age - st.age, -4, 3) * 2; pa = r(st.pa[0], st.pa[1]) - Math.max(0, age - 24) * 1.5; }
    const tal = TALENT[o.talent];
    if (tal && tal.pa) pa = r(tal.pa[0], tal.pa[1]); // the chosen ceiling replaces the stage's roll; it can still drift with your career
    else pa += (o.pers.ambition + o.pers.professionalism - 20) * 0.15;
    const attrs = buildAttrs(o, target);
    scaleTo(attrs, o.pos, target);
    const u = {
      fn: o.fn, ln: o.ln, nat: o.nat, nat2: o.nat2 || null, dob: dobDay, height: o.height, foot: o.foot, weak: o.weak,
      pos: o.pos, pos2: o.pos2 || [], style: o.style, pers: o.pers, shirt: o.shirt, look: o.look, stage: o.stage,
      attrs, pa: clamp(pa, target + 1, 98), talent: o.talent || 'random', startOvr: Math.round(target), cur: '\u20ac',
      club: null, youth: o.stage === 'youth', contract: null, loan: null,
      fatigue: 0, sharp: 50, morale: 65, conf: 40 + o.pers.confidence * 2.5, ratings: [], inj: null, injHist: [], reinj: 0,
      trust: 45, tact: 30, fame: st.fame, rep: 10, fans: 55, privacy: 50, intlLock: null, intlCaps: 0, intlGoals: 0,
      plan: defaultPlan(o.pos, o.stage), intensity: 'normal', instr: 'balanced', job: st.job, staff: [], owned: [], home: null,
      season: blankSeason(), career: { apps: 0, goals: 0, assists: 0, mins: 0, yellows: 0, reds: 0, motm: 0, cleanSheets: 0, ratingSum: 0, earnings: 0, trophies: [], awards: [] },
      history: [], pledges: [], flags: {}, lastMonthAttrs: null, rivalId: null, captain: 0, wonCaps: 0, dev: Dev.make(),
    };
    S.user = u;
    u.lastMonthAttrs = Object.assign({}, attrs);
    return u;
  }
  function blankSeason() { return { apps: 0, starts: 0, goals: 0, assists: 0, mins: 0, yellows: 0, reds: 0, motm: 0, cleanSheets: 0, ratingSum: 0, shots: 0, keyPasses: 0, tackles: 0, interceptions: 0, xg: 0, comps: {} }; }
  function defaultPlan(pos, stage) {
    const p = pos === 'GK' ? ['team','goalkeeping','gym','tactical','recovery'] : ['team','position','gym','tactical','recovery'];
    if (stage === 'amateur' || stage === 'semipro') return ['rest','team','rest','team','rest'];
    return p;
  }
  function sessionsAllowed() { const u = S.user; return u.job > 0 ? 2 : 5; }

  function ageFactor(age) { return age <= 18 ? 1.4 : age <= 21 ? 1.2 : age <= 24 ? 0.9 : age <= 27 ? 0.55 : age <= 30 ? 0.3 : 0.12; }
  function age() { return Core.ageOn(S.user.dob, S.day); }

  /** One training session. Returns the attributes it moved. */
  function train(kind) {
    const u = S.user, sess = SESSIONS[kind];
    if (!sess) return [];
    const inten = INTENSITY[u.intensity];
    if (u.inj) { rehabDay(); return []; }
    if (sess.recover) { u.fatigue = Math.max(0, u.fatigue - sess.recover); if (sess.morale) u.morale = clamp(u.morale + sess.morale, 0, 100); if (sess.trust) u.trust = clamp(u.trust + sess.trust, 0, 100); return []; }
    const c = S.clubs[u.club];
    let attrs = sess.attrs === 'POS' ? Object.entries(Data.POS_WEIGHTS[u.pos]).sort((a, b) => b[1] - a[1]).slice(0, 5).map(e => e[0]) : sess.attrs.filter(k => u.attrs[k] !== undefined);
    if (u.pos !== 'GK') attrs = attrs.filter(k => !k.startsWith('gk'));
    const ovr = overallFor(u.attrs, u.pos);
    const potF = clamp((u.pa - ovr) / 10, 0.04, 1.3);
    const fac = c ? 0.55 + c.fac * 0.05 : 0.6;
    const coach = c ? 0.7 + (c.level - 40) / 140 : 0.7;
    const prof = 0.7 + u.pers.professionalism * 0.025;
    const staff = u.staff.includes('trainer') ? 1.2 : 1;
    const fatigueF = u.fatigue > 70 ? 0.5 : 1;
    const pts = T.trainGain * 4 * Dev.userFactor() * potF * Dev.eliteBrake(ovr) * fac * coach * prof * inten.g * staff * fatigueF;
    const moved = [];
    attrs.forEach(k => {
      const cap = Math.min(99, u.pa + 14);
      const g = pts / attrs.length * 2 * r(0.4, 1.6) * (u.attrs[k] > cap - 5 ? 0.2 : 1);
      u.attrs[k] = clamp(u.attrs[k] + g, 1, cap);
      moved.push(k);
    });
    u.fatigue = clamp(u.fatigue + T.fatiguePerSession * inten.f * (1.3 - u.attrs.stamina / 150), 0, 100);
    if (sess.trust) u.trust = clamp(u.trust + sess.trust * (u.intensity === 'high' ? 1.4 : 1), 0, 100);
    if (kind === 'tactical' || kind === 'team') u.tact = clamp(u.tact + 1.5, 0, 100);
    if (sess.conf) u.conf = clamp(u.conf + sess.conf * (u.staff.includes('psych') ? 1.5 : 1), 0, 100);
    // training-ground injury
    const risk = T.injuryBaseTraining * inten.i * (1 + u.fatigue / 50) * (1.2 - u.attrs.naturalFitness / 100) * (u.staff.includes('trainer') ? 0.85 : 1) * (u.reinj > 0 ? 2 : 1);
    if (chance(risk)) injure('training');
    return moved;
  }

  /** Daily recovery from fatigue; sharpness drifts. */
  function daily(trained) {
    const u = S.user;
    const rec = T.recoveryPerDay * (0.6 + u.attrs.naturalFitness / 125) * (u.staff.includes('chef') ? 1.2 : 1) * (trained ? 0.35 : 1);
    u.fatigue = clamp(u.fatigue - rec, 0, 100);
    u.sharp = clamp(u.sharp - 0.25, 20, 100);
    if (u.reinj > 0) u.reinj--;
    if (u.inj) {
      u.inj.days--;
      if (u.inj.days <= 0) heal();
    }
    // confidence drifts back toward its personality baseline
    const base = 40 + u.pers.confidence * 2.5;
    u.conf += (base - u.conf) * 0.02;
  }

  /** Weekly ageing decline past the decline age. */
  function weeklyAgeing() {
    const u = S.user, a = age(), from = Dev.declineAge(Dev.userDev());
    if (a < from) return;
    const k = T.declineRate * 7 * (a - from + 1) * (1.3 - u.attrs.naturalFitness / 150);
    ['acceleration','sprintSpeed','agility','stamina','jumping','balance'].forEach(x => { u.attrs[x] = Math.max(5, u.attrs[x] - k * r(0.5, 1.5)); });
    if (a >= 33) ['strength','naturalFitness'].forEach(x => { u.attrs[x] = Math.max(5, u.attrs[x] - k * 0.5); });
  }

  /** After a match: experience, fatigue, sharpness, form, confidence. */
  function afterMatch(mins, rating) {
    const u = S.user;
    if (mins <= 0) return;
    const f = mins / 90;
    const g = T.matchGain * f * Dev.userFactor() * clamp((u.pa - overallFor(u.attrs, u.pos)) / 10, 0.1, 1.2) * Dev.eliteBrake(overallFor(u.attrs, u.pos));
    ['decisions','composure','anticipation','positioning','concentration'].forEach(k => { u.attrs[k] = Math.min(99, u.attrs[k] + g * r(0.5, 1.5)); });
    u.fatigue = clamp(u.fatigue + T.fatiguePerMatch * f * (1.35 - u.attrs.stamina / 140), 0, 100);
    u.sharp = clamp(u.sharp + 12 * f, 0, 100);
    u.ratings.push(rating); if (u.ratings.length > 5) u.ratings.shift();
    u.conf = clamp(u.conf + (rating - 6.6) * 6 * (rating < 6.6 && u.staff.includes('psych') ? 0.6 : 1), 0, 100);
    u.morale = clamp(u.morale + (rating - 6.5) * 2, 0, 100);
  }
  function form() { const r5 = S.user.ratings; return r5.length ? r5.reduce((a, b) => a + b, 0) / r5.length : 6.5; }

  /** Chance of injury in a match of some minutes. */
  function matchInjuryRisk(mins) {
    const u = S.user;
    return T.injuryBaseMatch * (mins / 90) * (1 + u.fatigue / 40) * (1.25 - u.attrs.naturalFitness / 100) * (age() > 30 ? 1.3 : 1) * (u.reinj > 0 ? 2.2 : 1) * (u.flags.prehab != null && S.day - u.flags.prehab <= 7 ? 0.85 : 1);
  }

  function injure(where) {
    const u = S.user;
    if (u.inj) return null;
    let inj = Core.wpick(INJURIES, x => x.w * (u.reinj > 0 && u.injHist.length && x.area === u.injHist[u.injHist.length - 1].area ? 4 : 1));
    const days = ri(inj.min, inj.max);
    u.inj = { name: inj.name, area: inj.area, days, total: days, plan: 'standard', where, start: S.day };
    u.injHist.push({ name: inj.name, area: inj.area, days, day: S.day, season: S.season });
    u.flags.injured = 1;
    Core.emit('injury', u.inj);
    return u.inj;
  }
  function rehabDay() { const u = S.user; u.fatigue = Math.max(0, u.fatigue - 5); }
  function heal() {
    const u = S.user, inj = u.inj;
    u.inj = null;
    u.reinj = inj.total >= 14 ? (inj.plan === 'aggressive' ? 28 : inj.plan === 'conservative' ? 7 : 14) : 0;
    u.sharp = Math.max(20, u.sharp - inj.total * 0.6);
    if (inj.total > 60) ['acceleration','sprintSpeed','agility'].forEach(k => { u.attrs[k] = Math.max(5, u.attrs[k] - r(0.5, 2.5)); });
    Core.emit('healed', inj);
  }

  /** Monthly development report data: biggest movers since last report. */
  function monthlyReport() {
    const u = S.user, prev = u.lastMonthAttrs || u.attrs;
    const diffs = Object.keys(u.attrs).map(k => [k, u.attrs[k] - prev[k]]).filter(d => Math.abs(d[1]) >= 0.25).sort((a, b) => b[1] - a[1]);
    u.lastMonthAttrs = Object.assign({}, u.attrs);
    return diffs;
  }
  /** Scouted potential range the coaches report (never the hidden number). */
  function potentialRange() {
    const u = S.user, o = overall();
    const c = S.clubs[u.club];
    const a = age(), err = (c ? Math.max(2, 9 - c.fac * 0.6) : 8) + (a <= 19 ? 3 : a <= 22 ? 1 : 0);
    const mid = Math.max(o, Math.round(u.pa + (S.seedPot || 0)));
    return [Math.max(o, Math.round(mid - err)), Math.min(99, Math.round(mid + err))];
  }
  function heightLabel(h) { return h + ' cm'; }

  return { STAGES, TALENT, SESSIONS, INTENSITY, INJURIES, ALL_ATTRS, overall, overallFor, create, train, daily, weeklyAgeing, afterMatch, form, matchInjuryRisk,
    injure, heal, monthlyReport, potentialRange, age, ageFactor, blankSeason, sessionsAllowed, defaultPlan, heightLabel, buildAttrs };
})();
