// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does living the week feel like a living football world that keeps producing stories?
// Date: 2026-12-21
// What the manager thinks of you: tactical suitability for his system, weekly training grades judged
// by his personality, how your character sits with his, and whether your minutes match your contract.
// These feed selection and trust; the Club and Training screens show them.
'use strict';

const Boss = (() => {
  const { r, clamp, chance, pick } = Core;
  const GRADES = ['E', 'D', 'C', 'B', 'A'];
  /** Starts a contract role expects, as a share of matches. */
  const ROLE_SHARE = { 'Star player': 0.85, 'Key player': 0.7, 'Rotation': 0.45, 'Squad player': 0.25, 'Prospect': 0.15 };

  function mgr() { const u = S.user, c = u && u.club && S.clubs[u.club]; return c ? Living.ensure(c.mgr, c) : null; }

  /** How well you suit the manager's system, 0 to 1, and why. */
  function tacticalFit() {
    const u = S.user, m = mgr(); if (!m) return { v: 0.6, why: [] };
    const a = u.attrs, why = [];
    let v = Match.styleFit(u.style, m.style) === 1 ? 0.75 : 0.5;
    if (Match.styleFit(u.style, m.style) === 1) why.push(`your ${u.style.toLowerCase()} style suits ${m.style.toLowerCase()}`);
    if (m.tac.press === 'High') { const k = (a.workRate + a.stamina) / 2; v += (k - 65) / 150; why.push(k >= 70 ? 'you can press for 90 minutes' : 'he wants more pressing from you'); }
    if (m.tac.line === 'High' && Data.POS_GROUP[u.pos] === 'DEF') { const k = (a.sprintSpeed + a.acceleration) / 2; v += (k - 65) / 160; why.push(k >= 70 ? 'you have the pace for a high line' : 'a high line exposes your pace'); }
    if (m.tac.tempo === 'Patient' && Data.POS_GROUP[u.pos] !== 'GK') { const k = (a.shortPassing + a.composure) / 2; v += (k - 65) / 170; if (k < 60) why.push('he wants you to keep the ball better'); }
    if (m.tac.width === 'Wide' && /^(RW|LW|RM|LM|RB|LB|RWB|LWB)$/.test(u.pos)) { v += (a.crossing - 60) / 200; }
    v += (u.tact - 50) / 250;
    return { v: clamp(v, 0, 1), why };
  }

  /** How your character sits with his: a small weekly pull on trust. */
  function attitude() {
    const u = S.user, m = mgr(); if (!m) return 0;
    const p = u.pers;
    switch (m.type) {
      case 'Authoritarian': return (p.professionalism - 10) * 0.04 - Math.max(0, p.temperament - 12) * 0.05;
      case 'Player-friendly': return 0.1;
      case 'Motivator': return (p.confidence - 10) * 0.03 + (u.morale - 50) * 0.004;
      case 'Youth developer': return Player.age() <= 21 ? 0.25 : Player.age() >= 30 ? -0.1 : 0;
      case 'Tactician': return (u.tact - 50) * 0.008;
      case 'Pragmatist': return (Player.form() - 6.6) * 0.3;
    }
    return 0;
  }
  function attitudeLabel() { const v = attitude(); return v > 0.15 ? 'He likes your character' : v < -0.1 ? 'Your character grates on him' : 'Neutral'; }

  /** Friday: the week's training grade. The manager's personality decides what he values. */
  function weeklyGrade() {
    const u = S.user, m = mgr(); if (!m || u.inj) return null;
    const c = S.clubs[u.club];
    const sessions = (u.plan || []).filter(k => k && k !== 'rest' && k !== 'recovery').length;
    const inten = u.intensity === 'high' ? 1 : u.intensity === 'low' ? -1 : 0;
    const level = (Player.overall() - c.level) / 6;
    let sc = 2 + level * 0.6 + sessions * 0.15 + inten * 0.35 + (u.pers.professionalism - 10) * 0.05 + (u.attrs.determination - 60) / 60 - Math.max(0, u.fatigue - 55) / 25 + r(-0.9, 0.9);
    if (m.type === 'Authoritarian') sc += inten * 0.3;
    if (m.type === 'Tactician') sc += (u.tact - 50) / 50 + ((u.plan || []).includes('tactical') ? 0.3 : -0.3);
    if (m.type === 'Motivator') sc += (u.morale - 55) / 60;
    if (m.type === 'Youth developer' && Player.age() <= 21) sc += 0.4;
    if (m.type === 'Player-friendly') sc = 2 + (sc - 2) * 0.7;
    const g = clamp(Math.round(sc), 0, 4);
    const tr = [-1.8, -0.7, 0, 0.8, 1.6][g] + attitude();
    u.trust = clamp(u.trust + tr, 0, 100);
    u.trainGrades = (u.trainGrades || []).concat([{ day: S.day, g: GRADES[g] }]).slice(-10);
    const last3 = u.trainGrades.slice(-3).map(x => x.g).join('');
    if ((last3 === 'AAA' || last3 === 'EEE' || g === 0 && chance(0.4) || g === 4 && chance(0.25)) && !(u.flags.gradeNote > S.day - 21)) {
      u.flags.gradeNote = S.day;
      const good = g >= 3;
      const line = Fresh.line('boss-' + (good ? 'good' : 'bad') + '-' + m.type, good ? GOOD[m.type] || GOOD.any : BAD[m.type] || BAD.any);
      Inbox.add({ from: m.name + ' (Manager)', subj: good ? 'A word after training' : 'Training: not good enough', body: Core.fill(line, { n: u.fn, s: u.ln }) + (good ? '' : ' It will show on the team sheet.') });
      if (!good) Life.memo('manager', -2, 'Poor week in training'); else Life.memo('manager', 2, 'Excellent week in training');
    }
    return GRADES[g];
  }
  const GOOD = {
    any: ['That was a proper week, {n}. Keep it up.', 'Good week. The staff noticed.', 'You looked sharp this week. Saturday matters, but so does this.'],
    Authoritarian: ['First in, last out. That is what I demand, and you delivered.', 'Discipline and intensity. That is the standard here.'],
    Tactician: ['You understood every movement in the shape work. That is rare.', 'Your positioning in the drills was exactly what I asked for.'],
    Motivator: ['Your energy lifted the whole group this week!', 'That is the attitude. Bring it on matchday.'],
    'Youth developer': ['You are learning quickly. Keep asking questions.', 'This is the week a young player takes a step. Well done.'],
  };
  const BAD = {
    any: ['That week was below what I expect, {n}.', 'You were off the pace in training.', 'I need more from you between matches.'],
    Authoritarian: ['Your intensity this week was unacceptable.', 'You were going through the motions. Not in my squad.'],
    Tactician: ['You were out of position in every drill. Study the shape.', 'You did not follow the plan in the shape work.'],
    Motivator: ['Where was your energy this week? The group needs you.', 'You looked flat. Something on your mind?'],
    Pragmatist: ['Training like that will not win me points.', 'Results start Monday morning. This week did not.'],
  };
  function gradeAvg() { const g = (S.user.trainGrades || []).slice(-4); return g.length ? g.reduce((t, x) => t + GRADES.indexOf(x.g), 0) / g.length : 2; }

  /** The manager's selection bonus for you from fit, training and character. */
  function selectionBonus() {
    const m = mgr(); if (!m) return 0;
    return (tacticalFit().v - 0.6) * 7 + (gradeAvg() - 2) * 0.8 + (m.type === 'Youth developer' && Player.age() <= 21 ? 1.5 : 0);
  }

  /** On the 1st: were your minutes what your contract role promised? Two short months in a row bring it to a head. */
  function minutesReview() {
    const u = S.user; if (!u.club || u.youth || !u.contract || u.loan) return;
    const s = u.season, snap = u.flags.pt || { starts: 0, squad: 0 };
    const squad = Object.values(s.comps).reduce((t, c) => t + (c.squad || 0), 0);
    const games = squad - snap.squad, starts = s.starts - snap.starts;
    u.flags.pt = { starts: s.starts, squad };
    if (games < 3 || u.inj) return;
    const want = ROLE_SHARE[u.contract.role] || 0.4, share = starts / games;
    if (share + 0.3 < want) {
      u.flags.ptShort = (u.flags.ptShort || 0) + 1;
      u.morale = clamp(u.morale - 3, 0, 100);
      if (u.flags.ptShort >= 2) {
        u.flags.ptShort = 0;
        const ag = Transfers.agent();
        Inbox.add({ from: ag ? ag.name + ' (Agent)' : 'Your thoughts', subj: 'You were signed to play', body: `Your contract says ${u.contract.role.toLowerCase()}. You started ${starts} of ${games} games this month. What do we do?`, choices: [{ label: 'Ask the manager what is going on', act: 'mgrTalk', args: { k: 'minutes' } }, { label: 'Keep quiet and work harder', act: 'mgrTalk', args: { k: 'work' } }, { label: 'Tell the press you deserve to play', act: 'mgrTalk', args: { k: 'public' } }, { label: 'Tell the agent to find a club', act: 'mgrTalk', args: { k: 'agent' } }], expires: S.day + 7, def: 1, important: 1 });
      }
    } else { u.flags.ptShort = 0; if (share >= want + 0.25 && u.contract.role !== 'Star player') u.morale = clamp(u.morale + 2, 0, 100); }
  }

  /** The manager's view of you for the Club screen. */
  function summary() {
    const u = S.user, m = mgr(); if (!m) return null;
    const fit = tacticalFit();
    const grades = (u.trainGrades || []).slice(-6).map(x => x.g).join(' ');
    return { m, fit, grades, attitude: attitudeLabel(), want: ROLE_SHARE[u.contract ? u.contract.role : ''] };
  }

  return { tacticalFit, attitude, weeklyGrade, selectionBonus, minutesReview, summary, gradeAvg, GRADES, ROLE_SHARE };
})();
