// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does living the week feel like a living football world that keeps producing stories?
// Date: 2026-12-21
// The playable match: a 2D pixel-art football match you play as your own footballer.
// Engine (no DOM): 22 players with formation-based AI, a ball with momentum, friction, height and
// spin-free bounces, goalkeepers that read shots and dive, passing, through balls, crossing,
// shooting with power and accuracy from attributes, standing and sliding tackles, fouls, cards,
// offside (with a linesman who can miss a tight one and VAR that corrects it), throw-ins, corners,
// goal kicks, free kicks, penalties, substitutions, injuries, added time and extra time.
// What happens is recorded as a script that the career's match engine turns into the full result,
// so a played match feeds every other system exactly like a simulated one.
'use strict';

const PitchEngine = (() => {
  const { clamp, rng, r, ri, chance, pick } = Core;
  const LEN = 105, WID = 68, GOAL_H = 2.44, POST = 3.66, CY = 34;
  const BOX_D = 16.5, BOX_W = 20.16;

  // ---- formation slots: depth from own goal (0..1) and side (-1 left .. 1 right, facing attack) ----
  const SLOT = { GK: [0.02, 0], CB: [0.2, 0], LB: [0.24, -0.78], RB: [0.24, 0.78], LWB: [0.34, -0.82], RWB: [0.34, 0.82], CDM: [0.36, 0],
    CM: [0.47, 0], CAM: [0.6, 0], LM: [0.52, -0.78], RM: [0.52, 0.78], LW: [0.7, -0.72], RW: [0.7, 0.72], ST: [0.76, 0], CF: [0.73, 0] };
  const SPREAD = { CB: 0.28, CDM: 0.22, CM: 0.32, CAM: 0.3, ST: 0.24, CF: 0.24 };
  const hash = s => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };

  /** Physical and technical numbers for one player card. The user uses his real attributes. */
  function abilities(card) {
    if (card.user) {
      const a = S.user.attrs;
      const fit = 1 - Math.max(0, S.user.fatigue - 30) / 200;
      return { pace: (a.sprintSpeed + a.acceleration) / 2 * fit, acc: a.acceleration, pass: (a.shortPassing * 2 + a.vision + a.longPassing) / 4, cross: a.crossing, shoot: (a.finishing * 2 + a.composure + a.longShots) / 4,
        power: (a.longShots + a.strength) / 2, drib: (a.dribbling + a.ballControl + a.agility) / 3, tackle: (a.tackling + a.defAwareness) / 2, head: (a.jumping + a.finishing) / 2, stamina: a.stamina,
        gk: (a.gkDiving + a.gkReflexes + a.gkPositioning + a.gkHandling) / 4, hand: a.gkHandling, ctrl: (a.firstTouch + a.ballControl) / 2, pens: a.penalties, fk: a.freeKicks, aggr: a.aggression, height: S.user.height || 180, str: a.strength || 60, wf: 1 + (a.weakFoot || 50) / 25, vol: a.volleys || a.finishing };
    }
    const h = hash(card.id), ca = card.ca || 50, pos = card.slotPos || card.pos;
    const att = ['ST', 'CF', 'LW', 'RW', 'CAM', 'LM', 'RM'].includes(pos), def = ['CB', 'LB', 'RB', 'CDM', 'LWB', 'RWB'].includes(pos);
    const j = k => (hash(card.id + k) - 0.5) * 12;
    return { pace: clamp(ca + (att ? 4 : pos === 'CB' ? -4 : 0) + j('p'), 30, 97), acc: clamp(ca + j('a'), 30, 97), pass: clamp(ca + (pos === 'CM' || pos === 'CAM' || pos === 'CDM' ? 4 : 0) + j('s'), 30, 97),
      cross: clamp(ca + (pos.length === 2 && /[LR]/.test(pos[0]) ? 4 : -2) + j('c'), 30, 97), shoot: clamp(ca + (att ? 4 : def ? -10 : -2) + j('f'), 25, 97), power: clamp(ca + j('w'), 30, 97),
      drib: clamp(ca + (att ? 3 : def ? -6 : 0) + j('d'), 30, 97), tackle: clamp(ca + (def ? 6 : att ? -14 : 0) + j('t'), 20, 97), head: clamp(ca + (pos === 'CB' || pos === 'ST' ? 4 : -2) + j('h'), 30, 97),
      stamina: clamp(ca + j('m'), 35, 97), gk: pos === 'GK' ? clamp(ca + j('g'), 30, 97) : 20, hand: pos === 'GK' ? clamp(ca + j('k'), 30, 97) : 20, ctrl: clamp(ca + j('o'), 30, 97),
      pens: clamp(ca + j('n'), 30, 95), fk: clamp(ca + j('q'), 30, 95), aggr: 40 + h * 50, height: pos === 'GK' || pos === 'CB' ? 185 + h * 10 : 172 + h * 14,
      str: clamp(ca + (pos === 'CB' || pos === 'ST' || pos === 'CDM' || pos === 'GK' ? 6 : pos === 'LW' || pos === 'RW' || pos === 'CAM' ? -5 : 0) + j('x'), 30, 97), wf: 1 + Math.floor(hash(card.id + 'wf') * 4.6) };
  }

  /** Build the match. H, A: sides from Match.clubSide / nationSide. info: Comp.compInfo. */
  function create(H, A, info, opts) {
    opts = opts || {};
    const sides = [H, A];
    const len = (opts.minutes || T.matchRealMinutes) * 60; // real seconds for 90 minutes
    const m = {
      t: 0, len, clock: 0, half: 1, added: [0, 0], stoppage: 0, et: false, phase: 'kickoff', phaseT: 0, over: false,
      dir: [1, -1], players: [], bench: [[], []], ball: { x: LEN / 2, y: CY, z: 0, vx: 0, vy: 0, vz: 0, owner: null, last: null, lastSide: -1, kickT: -9, shot: null, pass: null, spin: 0 },
      score: [0, 0], events: [], rec: { poss: [0, 0], passes: [0, 0], passOk: [0, 0], shots: [0, 0] }, U: null, userSide: -1, user: null,
      ctrl: null, mode: 'me', restart: null, banner: null, bubbles: [], fx: [], subs: [0, 0], ref: { strict: opts.strict || (0.75 + rng() * 0.5), name: opts.refName || 'the referee', x: LEN / 2 + 8, y: CY - 10 },
      info, sides, weather: opts.weather || { k: 'clear' }, night: !!opts.night, sound: opts.sound || (() => {}), pendingSub: opts.subMin || 0,
      lastGoalT: -99, varCheck: null, wind: opts.weather && opts.weather.k === 'wind' ? (rng() - 0.5) * 3 : 0, needWinner: !!(info && info.knockout && !info.firstLeg), agg: info && info.aggregate || null,
      lastPassBy: [null, null], gkHold: 0, idle: 0, frame: 0, react: [], celebrate: null, assist: opts.assist !== false,
    };
    const U = { goals: 0, assists: 0, shots: 0, sot: 0, xg: 0, keyPasses: 0, dribbles: 0, dribblesWon: 0, tackles: 0, interceptions: 0, passes: 0, passOk: 0, fouls: 0, yellow: 0, red: 0, saves: 0, errors: 0, bigMiss: 0, offsides: 0, mins: 0, on: -1, off: 999, injured: false };
    m.U = U;
    sides.forEach((s, si) => {
      const counts = {}, idx = {};
      s.xi.forEach(c => { const k = c.slotPos; counts[k] = (counts[k] || 0) + 1; });
      s.xi.forEach((c, i) => {
        const k = c.slotPos, n = counts[k], j = idx[k] = (idx[k] || 0) + 1;
        const base = SLOT[k] || SLOT.CM;
        const lat = n > 1 ? base[1] + ((j - 1) / (n - 1) - 0.5) * 2 * (SPREAD[k] || 0.3) : base[1];
        m.players.push(makePlayer(m, c, si, base[0], lat, i));
      });
      s.bench.forEach(c => m.bench[si].push(c));
      if (s.xi.some(c => c.user)) { m.userSide = si; U.on = 0; }
      else if (s.bench.some(c => c.user)) m.userSide = si;
    });
    // the armband: the user if he is club captain, otherwise the most senior outfield player
    [0, 1].forEach(si => { const ps = m.players.filter(p => p.side === si); const u = ps.find(p => p.card.user && S.user.captain === 2 && sides[si].kind === 'club');
      const c = u || ps.filter(p => !p.gk && !p.card.user).sort((a, q) => (q.card.ca || 0) - (a.card.ca || 0))[0]; if (c) c.captain = true; });
    m.user = m.players.find(p => p.card.user) || null;
    // players with beef against you: marked, and they come looking for you
    const bf = opts.beef || {};
    m.players.forEach(p => { if (!p.card.user && bf[p.id]) p.beef = bf[p.id]; });
    m.ctrl = m.user;
    m.T = { kick: 0 };
    kickoff(m, 0);
    return m;
  }
  function makePlayer(m, card, side, depth, lat, i) {
    const ab = abilities(card);
    const p = { id: card.id, card, side, depth, lat, num: card.num || shirtNum(card, i), name: card.name, short: card.short || card.name.split(' ').pop(), ab, gk: card.slotPos === 'GK', role: card.slotPos,
      x: 0, y: 0, vx: 0, vy: 0, face: 0, stam: 1, anim: 'idle', animT: 0, stun: 0, cool: 0, think: rng() * 0.3, tx: 0, ty: 0, run: 0, off: false, yellow: 0, limp: 0,
      top: 5.4 + (ab.pace - 40) / 60 * 2.9, accel: 7 + (ab.acc - 40) / 60 * 7, look: lookOf(card), captain: false, wantFirstTime: 0, callT: -9, throughT: -9 };
    return p;
  }
  function shirtNum(card, i) {
    if (card.user) return S.user.shirt || 9;
    const pos = card.slotPos; const base = { GK: 1, RB: 2, LB: 3, CB: 5, CDM: 6, RM: 7, CM: 8, ST: 9, CF: 9, CAM: 10, LW: 11, RW: 7, LM: 11, RWB: 2, LWB: 3 }[pos] || i + 1;
    return hash(card.id + 'n') < 0.55 ? base : 12 + Math.floor(hash(card.id + 'm') * 30);
  }
  /** Appearance: the user's own look; everyone else a stable look from their id. */
  function lookOf(card) {
    if (card.user) { const l = S.user.look || {}; return { skin: l.skin || 0, hair: l.hair || 0, hairColor: l.hairColor || 0, beard: l.beard || 0, boots: l.boots || 0, h: S.user.height || 180, build: (S.user.attrs.strength || 60) > 72 ? 1 : 0 }; }
    const h = k => hash(card.id + k);
    return { skin: Math.floor(h('s') * 6), hair: Math.floor(h('h') * 18), hairColor: Math.floor(h('c') * 6), beard: h('b') < 0.3 ? Math.floor(h('d') * 4) : 0, boots: Math.floor(h('o') * 6), h: 170 + h('t') * 25, build: h('u') < 0.35 ? 1 : 0 };
  }

  // ---- geometry helpers ----
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const attackX = (m, side) => m.dir[side] > 0 ? LEN : 0;
  const ownX = (m, side) => m.dir[side] > 0 ? 0 : LEN;
  const minute = m => Math.min(m.et ? 120 : 90, Math.max(1, Math.ceil(m.clock)));
  const active = m => m.players.filter(p => !p.off);
  const team = (m, s) => m.players.filter(p => p.side === s && !p.off);
  function ev(m, t, side, pid, extra) { const e = Object.assign({ m: minute(m), t, side, pid }, extra || {}); m.events.push(e); return e; }
  function say(m, p, text, dur) { m.bubbles = m.bubbles.filter(b => b.p !== p); m.bubbles.push({ p, text, t: dur || 1.6 }); }
  /** Match pace (CONFIG.pitchTempo) and patience in possession (CONFIG.pitchBuildUp). */
  const TP = () => clamp(T.pitchTempo == null ? 1 : T.pitchTempo, 0.4, 1.3), BU = () => clamp(T.pitchBuildUp || 0, 0, 1);
  function banner(m, text, dur, sub) { m.banner = { text, sub: sub || '', t: dur || 2 }; }

  /** Base position for a player given the ball, possession and phase. */
  function basePos(m, p) {
    const d = m.dir[p.side], b = m.ball;
    const own = ownX(m, p.side);
    const has = possSide(m) === p.side;
    const ballProg = d > 0 ? b.x / LEN : 1 - b.x / LEN; // ball progress toward this side's attack
    let depth = p.depth;
    if (!p.gk) depth = depth * (has ? 0.9 : 0.78) + (has ? 0.12 : 0.03) + (ballProg - 0.5) * (has ? 0.38 : 0.3);
    const tac = m.sides[p.side].tac || {};
    if (!p.gk && !has) depth += tac.line === 'High' ? 0.05 : tac.line === 'Deep' ? -0.06 : 0;
    depth = clamp(depth, p.gk ? 0.01 : 0.06, 0.94);
    let x = own + d * depth * LEN;
    let y = CY + p.lat * d * 30 * (has ? 1 : 0.8);
    y += (b.y - CY) * (p.gk ? 0.1 : has ? 0.25 : 0.35);
    // attackers stay onside
    if (!p.gk && has) { const line = offsideLine(m, p.side); if (d > 0) x = Math.min(x, line - 0.6); else x = Math.max(x, line + 0.6); }
    return { x: clamp(x, 1, LEN - 1), y: clamp(y, 2, WID - 2) };
  }
  /** x of the second-last defender of the other side (the offside line for this side's attackers). */
  function offsideLine(m, side) {
    const opp = team(m, 1 - side).map(p => p.x).sort((a, b) => m.dir[side] > 0 ? b - a : a - b);
    const second = opp[1] != null ? opp[1] : (m.dir[side] > 0 ? LEN : 0);
    const half = LEN / 2;
    return m.dir[side] > 0 ? Math.max(second, half, m.ball.x) : Math.min(second, half, m.ball.x);
  }
  function possSide(m) { const b = m.ball; if (b.owner) return b.owner.side; if (m.restart) return m.restart.side; return b.lastSide; }

  // ---- ball physics ----
  function stepBall(m, dt) {
    const b = m.ball;
    if (b.owner) {
      const p = b.owner;
      const spd = Math.hypot(p.vx, p.vy);
      // a touch each stride cycle: the ball is pushed ahead, then the player runs onto it (sprinting = long touches; poor control = bigger)
      const cyc = ((p.animPh || 0) % 4) / 4, amp = spd < 1.5 || p.skill ? 0 : (p.sprint ? 0.75 : 0.28) * (1.35 - p.ab.ctrl / 140);
      if (cyc < p.lastCyc && amp > 0) { p.touches = (p.touches || 0) + 1; p.touchT = m.t; }
      p.lastCyc = cyc;
      const reach = p.skill ? 0.38 : 0.45 + Math.min(0.55, spd * 0.07) * (p.sprint ? 1.6 : 1) + (1 - cyc) * amp;
      const fx = Math.cos(p.face), fy = Math.sin(p.face);
      const tx = p.x + fx * reach, ty = p.y + fy * reach;
      const k = Math.min(1, dt * 16);
      b.vx = (tx - b.x) / Math.max(dt, 1e-4) * k; b.vy = (ty - b.y) / Math.max(dt, 1e-4) * k;
      b.x += (tx - b.x) * k; b.y += (ty - b.y) * k; b.z = 0; b.vz = 0;
      b.spin += spd * dt * 3;
      return;
    }
    if (b.curve) { const a = b.curve * dt, c = Math.cos(a), s = Math.sin(a), vx = b.vx; b.vx = vx * c - b.vy * s; b.vy = vx * s + b.vy * c; b.curve *= Math.exp(-dt * 0.35); if (Math.abs(b.curve) < 0.02) b.curve = 0; }
    const sp = Math.hypot(b.vx, b.vy);
    if (b.z > 0 || b.vz > 0) {
      b.vz -= 9.81 * dt; b.z += b.vz * dt;
      const drag = 1 - 0.06 * dt; b.vx *= drag; b.vy *= drag;
      b.vy += m.wind * dt * 0.6;
      if (b.z <= 0) { b.z = 0; if (b.vz < -1.6) { b.vz = -b.vz * 0.45; b.vx *= 0.8; b.vy *= 0.8; } else b.vz = 0; }
    } else if (sp > 0) {
      const wet = m.weather.k === 'rain' || m.weather.k === 'storm' ? 0.75 : m.weather.k === 'snow' ? 1.35 : 1;
      const dec = (1.6 + 0.2 * sp) * wet * dt;
      const ns = Math.max(0, sp - dec);
      b.vx *= ns / sp; b.vy *= ns / sp;
    }
    b.x += b.vx * dt; b.y += b.vy * dt; b.spin += sp * dt * 3;
    // goal frame and lines
    for (const end of [0, LEN]) {
      const crossed = end === 0 ? b.x < 0 : b.x > LEN;
      if (!crossed || m.phase !== 'play') continue;
      const inMouth = Math.abs(b.y - CY) < POST, nearPost = Math.abs(Math.abs(b.y - CY) - POST) < 0.18;
      if (nearPost && b.z < GOAL_H) { b.x = end === 0 ? 0.05 : LEN - 0.05; b.vx = -b.vx * 0.55; b.vy += (b.y > CY ? 1 : -1) * 1.5; m.sound('post'); m.fx.push({ k: 'post', x: b.x, y: b.y, t: 0.4 }); noteShotEnd(m, 'post'); continue; }
      if (inMouth && Math.abs(b.z - GOAL_H) < 0.16) { b.x = end === 0 ? 0.05 : LEN - 0.05; b.vx = -b.vx * 0.5; b.vz = -Math.abs(b.vz) * 0.5; m.sound('post'); noteShotEnd(m, 'post'); continue; }
      if (inMouth && b.z < GOAL_H) { goal(m, end === 0 ? sideAttacking(m, 0) : sideAttacking(m, LEN)); return; }
      outOfPlay(m, end === 0 ? 'end0' : 'end1');
      return;
    }
    if (m.phase === 'play' && (b.y < 0 || b.y > WID)) outOfPlay(m, 'touch');
  }
  const sideAttacking = (m, endX) => m.dir[0] > 0 ? (endX === LEN ? 0 : 1) : (endX === 0 ? 0 : 1);
  /** Ground pass speed so the ball arrives at about `arrive` m/s after `d` metres. */
  function passSpeed(d, arrive) {
    let v = arrive, x = 0; const dt = 0.02;
    // integrate backwards: v grows by the deceleration while distance accumulates
    while (x < d && v < 34) { v += (1.6 + 0.2 * v) * dt; x += v * dt; }
    return v;
  }
  /** How long each kind of strike shows on the body: wind-up is before the ball leaves; this is the strike and follow-through. */
  const KDUR = { pass: 0.26, onetouch: 0.2, driven: 0.3, outside: 0.3, backheel: 0.32, long: 0.42, cross: 0.42, switch: 0.42, power: 0.44, finesse: 0.42, chip: 0.34, volley: 0.42, halfvolley: 0.38, slideshot: 0.6,
    clear: 0.44, placed: 0.34, throw: 0.45, punt: 0.48, pen: 0.4, fk: 0.42, header: 0.5, nutmeg: 0.2, knock: 0.24 };
  function kick(m, p, tx, ty, speed, lift, kind, kk) {
    const b = m.ball;
    const dx = tx - b.x, dy = ty - b.y, dd = Math.hypot(dx, dy) || 1;
    if (kind === 'pass' && kk !== 'knock') speed *= 0.86 + 0.14 * TP();
    b.owner = null; b.vx = dx / dd * speed; b.vy = dy / dd * speed; b.vz = lift || 0; b.z = Math.max(b.z, lift ? 0.05 : 0); b.curve = 0;
    b.last = p; b.lastSide = p.side; b.kickT = m.t; p.cool = 0.32;
    kk = kk || (kind === 'throw' ? 'throw' : kind === 'shot' ? 'power' : 'pass');
    p.kickKind = kk; p.anim = kk === 'throw' ? 'throw' : kk === 'header' ? 'header' : kk === 'slideshot' ? 'slide' : 'kick'; p.animT = KDUR[kk] || 0.28; p.kickDur = p.animT;
    if (kk === 'slideshot') p.slideT = 0.4;
    p.prep = null; p.skill = null; if (p.gk) m.gkHold = -1;
    m.sound(kind === 'shot' ? 'shot' : 'kick');
  }

  // ---- passing, shooting, tackling ----
  /** Best teammate to pass to roughly along (ax, ay); 0,0 = anywhere. */
  function passTarget(m, p, ax, ay, through) {
    const d = m.dir[p.side], opp = team(m, 1 - p.side);
    let best = null, bs = -1e9;
    team(m, p.side).forEach(q => {
      if (q === p) return;
      const dx = q.x - p.x, dy = q.y - p.y, dd = Math.hypot(dx, dy);
      if (dd < 4 || dd > (through ? 45 : 50)) return;
      let sc = 0;
      if (ax || ay) { const cos = (dx * ax + dy * ay) / dd / (Math.hypot(ax, ay) || 1); if (cos < 0.35) return; sc += cos * 30; }
      sc += dx * d * 0.35 - dd * 0.12;
      // how open is the lane and the receiver
      let lane = 9;
      opp.forEach(o => { lane = Math.min(lane, segDist(o, p, q)); });
      const mark = Math.min(...opp.map(o => dist(o, q)));
      sc += Math.min(lane, 5) * 3 + Math.min(mark, 6) * 1.5 - (lane < 3 ? (3 - lane) * 9 : 0);
      if (q.card.user && p.beef) sc -= 6 + p.beef / 8; // a teammate with beef freezes you out
      if (q.card.user && m.t - q.callT < 2.5) sc += 18;
      if (q.gk) sc -= 25;
      // offside receivers are poor targets
      const line = offsideLine(m, p.side);
      if ((d > 0 && q.x > line + 0.3) || (d < 0 && q.x < line - 0.3)) sc -= through ? 6 : 40;
      if (sc > bs) { bs = sc; best = q; }
    });
    return best ? { q: best, sc: bs } : null;
  }
  function segDist(o, a, b) { const vx = b.x - a.x, vy = b.y - a.y, l2 = vx * vx + vy * vy || 1; const t = clamp(((o.x - a.x) * vx + (o.y - a.y) * vy) / l2, 0, 1); return Math.hypot(a.x + vx * t - o.x, a.y + vy * t - o.y); }
  function doPass(m, p, q, through, loft) {
    const d = m.dir[p.side];
    let tx = q.x + q.vx * 0.6, ty = q.y + q.vy * 0.6;
    if (through) { tx = q.x + d * 7; ty = q.y + (CY - q.y) * 0.15; q.run = 2.2; q.tx = tx; q.ty = ty; }
    const dd = Math.hypot(tx - p.x, ty - p.y);
    const press = Math.min(...team(m, 1 - p.side).map(o => dist(o, p)));
    const err = (0.11 - p.ab.pass / 1000) * (press < 2 ? 1.5 : 1) * (dd > 30 ? 1.4 : 1) * (m.weather.k === 'rain' ? 1.15 : 1);
    const ang = Math.atan2(ty - p.y, tx - p.x) + (rng() - 0.5) * 2 * err;
    const lofted = loft || dd > 32 || (segBlocked(m, p, { x: tx, y: ty }) && dd > 14);
    let speed, lift = 0;
    if (lofted) { lift = clamp(dd * 0.24, 4, 10); const tf = 2 * lift / 9.81; speed = dd / tf * 0.92; }
    else speed = clamp(passSpeed(dd, through ? 6 : 9), 9, 30) * (1 + (rng() - 0.5) * 0.08);
    // the kind of pass, from the body and the ball: it decides how the strike looks and whether the ball bends
    const pa = Math.atan2(ty - p.y, tx - p.x), rel = Math.cos(pa - p.face), side = Math.sin(pa - p.face);
    const gx = attackX(m, p.side), wide = Math.abs(p.y - CY) > 15 && Math.abs(gx - p.x) < 30, intoBox = Math.abs(gx - tx) < BOX_D + 2 && Math.abs(ty - CY) < BOX_W;
    let kk = 'pass', curve = 0;
    if (p.gk && m.gkHold > -0.3) kk = lofted ? 'punt' : 'throw';
    else if (lofted && wide && intoBox) { kk = 'cross'; curve = (ty > p.y ? 1 : -1) * (p.y < CY ? 1 : -1) * 0.22 * Math.sign(m.dir[p.side]); }
    else if (lofted) kk = Math.abs(ty - p.y) > 28 ? 'switch' : 'long';
    else if (rel < -0.3 && dd < 13 && p.ab.drib > 64 && !through) kk = 'backheel';
    else if (m.t - (p.gotT || -9) < 0.4) kk = 'onetouch';
    else if (dd > 22 || through && dd > 16) kk = 'driven';
    else if (Math.abs(side) > 0.55 && p.ab.pass > 72) kk = 'outside';
    let a2 = ang;
    if (curve) { const tt = dd / Math.max(speed, 1); a2 = ang - curve * tt / 2; }
    const ex = p.x + Math.cos(a2) * dd, ey = p.y + Math.sin(a2) * dd;
    kick(m, p, ex, ey, speed, lift, kk === 'throw' ? 'throw' : 'pass', kk);
    m.ball.curve = curve;
    m.ball.pass = { by: p, to: q, t: m.t, offs: offsideSet(m, p), through: !!through, err: false };
    m.rec.passes[p.side]++; m.lastPassBy[p.side] = p;
    if (p.card.user) m.U.passes++;
    q.expect = m.t;
  }
  function segBlocked(m, p, t) { return team(m, 1 - p.side).some(o => segDist(o, p, t) < 1.2 && dist(o, p) > 1); }
  /** Players of p's side in an offside position at the moment p plays the ball (with how far). */
  function offsideSet(m, p) {
    const d = m.dir[p.side], line = offsideLine(m, p.side), out = new Map();
    team(m, p.side).forEach(q => { if (q === p) return; const beyond = (q.x - line) * d; if (beyond > 0 && (d > 0 ? q.x > LEN / 2 : q.x < LEN / 2)) out.set(q.id, beyond); });
    return out;
  }
  function xgOf(m, p, x, y) {
    const gx = attackX(m, p.side), dd = Math.hypot(gx - x, CY - y);
    const ang = Math.abs(Math.atan2(Math.abs(CY - y), Math.abs(gx - x)));
    return clamp(0.9 * Math.exp(-dd / 7.2) * (1 - ang / 1.9), 0.01, 0.82);
  }
  function doShot(m, p, power, aimY, kind) {
    const gx = attackX(m, p.side), b = m.ball;
    const dd = Math.hypot(gx - b.x, CY - b.y);
    const ty = CY + clamp(aimY, -1, 1) * (POST - 0.45);
    // the strike: a first-time ball in the air is a volley, a big hit is a power shot, a placed shot from an angle bends (finesse)
    const z0 = p.strikeZ != null ? p.strikeZ : b.z; p.strikeZ = null;
    const airborne = z0 > 0.25 && kind !== 'head';
    let kk = kind === 'head' ? 'header' : kind === 'pen' ? 'pen' : kind === 'fk' ? 'fk' : kind === 'chip' ? 'chip' : airborne ? (z0 > 0.7 ? 'volley' : 'halfvolley') : p.sliding ? 'slideshot' : power > 0.8 ? 'power' : Math.abs(aimY) > 0.55 && power < 0.78 && dd > 16 ? 'finesse' : 'pass';
    if (kk === 'pass') kk = dd > 24 ? 'power' : 'placed';
    const skill = kind === 'pen' ? p.ab.pens : kind === 'fk' ? p.ab.fk : kind === 'head' ? p.ab.head : airborne ? (p.ab.vol || p.ab.shoot) : p.ab.shoot;
    const press = Math.min(...team(m, 1 - p.side).filter(o => !o.gk).map(o => dist(o, p)), 9);
    const aim0 = Math.atan2(ty - b.y, gx - b.x);
    // the weaker foot: a shot that needs the body turned across it is less accurate (weak foot 1-5)
    const across = Math.sin(aim0 - p.face) * (hash(p.id + 'foot') < 0.22 ? -1 : 1);
    const weak = across > 0.35 && kind !== 'head' && kind !== 'pen' ? 1 + (5 - (p.ab.wf || 3)) * 0.09 : 1;
    const kmul = kk === 'power' ? 1.18 : kk === 'finesse' || kk === 'chip' ? 0.85 : kk === 'volley' ? 1.25 : kk === 'halfvolley' ? 1.12 : kk === 'slideshot' ? 1.2 : 1;
    const err = (0.2 - skill / 600) * (0.5 + dd / 30) * (press < 1.6 ? 1.35 : 1) * (0.6 + power * 0.7) * (m.weather.k === 'rain' ? 1.1 : 1) * weak * kmul;
    const ang = aim0 + (rng() - 0.5) * 2 * err;
    let speed = (kind === 'head' ? 11 : 15) + power * (kind === 'head' ? 6 : 14) * (0.8 + p.ab.power / 300);
    let lift = kind === 'head' ? 0.6 : clamp(0.4 + power * 3.6 + (rng() - 0.4) * err * 14 + dd * 0.06, 0.2, 9);
    let launch = ang, curve = 0;
    if (kk === 'chip') {
      // a lob: high, slow, dropping under the bar
      const vz = clamp(4.2 + dd * 0.27, 6, 11), tz = (vz + Math.sqrt(Math.max(0, vz * vz - 2 * 9.81 * 1.5))) / 9.81;
      speed = dd / tz * (1 + (rng() - 0.5) * err); lift = vz;
    } else if (kk === 'finesse' || kk === 'fk') {
      // curl from outside the post back in: launch wide of the aim, the spin brings it round
      curve = (ty > b.y ? 1 : -1) * Math.sign(gx - b.x || 1) * (kk === 'fk' ? 0.4 : 0.45) * -1;
      if (kk === 'fk' && dd < 34) {
        // up over the wall (2.3 m at 9.15 m) and down under the bar
        const D = Math.max(dd, 14), dw = 9.15, zW = 2.3, zG = 1.5 + (rng() - 0.5) * err * 6;
        const v = Math.sqrt(4.9 * (D - dw) / Math.max(0.02, zW / dw - zG / D)), tw = dw / v;
        speed = v * (0.97 + power * 0.06); lift = (zW + 4.9 * tw * tw) / tw;
      } else if (kk === 'finesse') lift = Math.min(lift, 2.2);
      const tt = dd / speed; launch = ang - curve * tt / 2;
    }
    else if (kk === 'volley') { speed *= 1.1; lift = clamp(lift * 0.7 + (rng() - 0.5) * 2, 0.3, 6); }
    const far = 40;
    kick(m, p, b.x + Math.cos(launch) * far, b.y + Math.sin(launch) * far, speed, lift, 'shot', kk);
    b.curve = curve;
    const xg = kind === 'pen' ? 0.78 : xgOf(m, p, b.x, b.y) * (kind === 'head' ? 0.65 : kk === 'chip' ? 0.9 : 1);
    m.ball.shot = { by: p, side: p.side, xg, t: m.t, kind: kind === 'chip' ? 'open' : kind || 'open', kk, resolved: false, aim: Math.abs(clamp(aimY, -1, 1)), ast: m.ball.pass && m.ball.pass.to === p && m.t - m.ball.pass.t < 6 ? m.ball.pass.by : null };
    m.ball.pass = null;
    m.rec.shots[p.side]++;
    if (p.card.user) { m.U.shots++; m.U.xg += xg; }
    const prev = m.ball.shot.ast; if (prev && prev.card.user && !p.card.user) m.U.keyPasses++;
  }
  /** A shot ended without a goal: save, block, wide or post. */
  function noteShotEnd(m, how, gk) {
    const s = m.ball.shot; if (!s || s.resolved) return;
    s.resolved = true;
    if (how === 'save') { ev(m, 'save', s.side, s.by.id, { gk: gk ? gk.id : null, xg: s.xg, kk: s.kk }); if (s.by.card.user) m.U.sot++; if (gk && gk.card.user) m.U.saves++; }
    else if (how === 'block') ev(m, 'block', s.side, s.by.id, { xg: s.xg, kk: s.kk });
    else { ev(m, how === 'post' ? 'miss' : 'miss', s.side, s.by.id, { xg: s.xg, post: how === 'post', kk: s.kk }); if (s.by.card.user && s.xg > 0.3) m.U.bigMiss++; if (how !== 'post') react(m, s.by, 'head'); }
    if (s.ast && s.ast.card.user && !s.by.card.user) { /* key pass counted at the shot */ }
  }
  function tryTackle(m, p, slide) {
    const b = m.ball, o = b.owner;
    p.cool = slide ? 0.9 : 0.5;
    if (slide) { p.anim = 'slide'; p.animT = 0.7; const a = p.face; p.vx = Math.cos(a) * (p.top + 1.5); p.vy = Math.sin(a) * (p.top + 1.5); p.slideT = 0.55; m.sound('slide'); }
    else { p.anim = 'tackle'; p.animT = 0.3; }
    if (!o || o.side === p.side || o.gk && m.gkHold > 0) return false;
    const d = dist(p, o), reach = slide ? 2.6 : 1.5;
    if (d > reach) return false;
    // from behind? (tackler is behind the carrier relative to the carrier's direction)
    const behind = (Math.cos(o.face) * (p.x - o.x) + Math.sin(o.face) * (p.y - o.y)) < -0.3;
    const win = clamp(0.42 + (p.ab.tackle - o.ab.drib) / 110 + (slide ? 0.08 : 0) - (behind ? 0.18 : 0) - (o.shieldT > 0 && !slide ? 0.06 + (o.ab.str - p.ab.str) / 300 : 0), 0.1, 0.9);
    const foulP = clamp((slide ? 0.18 : 0.08) + (behind ? 0.3 : 0) + (p.ab.aggr - 50) / 400 - (p.ab.tackle - 60) / 300 + (p.beef && o.card.user ? p.beef / 600 : 0), 0.02, 0.65) * m.ref.strict * (inPenaltyArea(m, o, p.side) && !p.card.user ? 0.3 : 1) * (p.yellow && !p.card.user ? 0.45 : 1);
    if (o.card.user) m.U.dribbles++;
    if (chance(foulP)) { foul(m, p, o, slide, behind); return true; }
    // an attacker in the box who goes down easily
    if (!o.card.user && inPenaltyArea(m, o, p.side) && chance((T.pitchAiDive == null ? 0.04 : T.pitchAiDive) * (1 + (o.ab.aggr - 50) / 60))) { dive(m, o); return true; }
    if (chance(win)) {
      if (p.card.user) m.U.tackles++;
      o.stun = 0.45; o.anim = slide ? 'fall' : 'stumble'; o.animT = slide ? 0.9 : 0.3;
      if (slide) { b.owner = null; b.vx = Math.cos(p.face) * 6 + (rng() - 0.5) * 3; b.vy = Math.sin(p.face) * 6 + (rng() - 0.5) * 3; b.last = p; b.lastSide = p.side; }
      else take(m, p);
      return true;
    }
    if (o.card.user) m.U.dribblesWon++;
    p.stun = slide ? 0.8 : 0.4;
    if (slide) { p.anim = 'down'; p.animT = 0.8; }
    return false;
  }
  function take(m, p) {
    const b = m.ball, prev = b.owner, pass = b.pass;
    if (prev && prev !== p) prev.cool = 0.4;
    // offside: touching the ball from an offside position when it was played
    if (pass && pass.offs && pass.offs.has(p.id) && p.side === pass.by.side && m.phase === 'play') {
      const how = pass.offs.get(p.id);
      if (how > 0.6 || chance(0.5)) { offside(m, p); return; }
      m.missedOffside = { p, t: m.t, by: how };
    }
    if (pass && pass.by.side === p.side && pass.by !== p) { m.rec.passOk[p.side]++; if (pass.by.card.user) m.U.passOk++; }
    else if (pass && pass.by.side !== p.side && p.card.user) m.U.interceptions++;
    if (pass && pass.by.side !== p.side && !p.gk && chance(0.2)) react(m, pass.by, 'arms');
    if (b.lastSide !== p.side && b.lastSide >= 0) dbg(m, pass ? 'lost:intercept' : prev ? 'lost:tackle' : 'lost:loose');
    b.owner = p; b.last = p; b.lastSide = p.side; b.pass = null; b.z = 0; b.vz = 0; b.curve = 0; p.gotT = m.t;
    if (b.shot && !b.shot.resolved) noteShotEnd(m, p.gk ? 'save' : 'block', p.gk ? p : null);
    b.shot = null;
    p.think = 0.15 + rng() * 0.2;
  }
  // ---- skill moves ----
  /** Length (s) and how much easier (+) or harder (-) each skill is to pull off than a plain dribble. */
  const SKILL = { stepover: [0.5, 0], feint: [0.36, 0.05], elastico: [0.42, -0.06], dragback: [0.42, 0.1], cruyff: [0.5, 0.08], roulette: [0.62, 0.04], fakeshot: [0.46, 0.1], nutmeg: [0.34, -0.1] };
  const SKILL_NAME = { stepover: 'STEPOVER', feint: 'BODY FEINT', elastico: 'ELASTICO', dragback: 'DRAG BACK', cruyff: 'CRUYFF TURN', roulette: 'ROULETTE', fakeshot: 'FAKE SHOT', nutmeg: 'NUTMEG!' };
  /** The skill a direction asks for: none = stepover (or a fake shot near goal), forward = elastico or a nutmeg through a defender
   *  straight ahead, back = drag back (sprint held: Cruyff turn), sideways = roulette or a body feint. */
  function skillFor(m, p, dx, dy, sprint, faking) {
    if (faking) return 'fakeshot';
    const mag = Math.hypot(dx, dy), fx = Math.cos(p.face), fy = Math.sin(p.face);
    const def = nearestOpp(m, p);
    if (mag < 0.2) return Math.abs(attackX(m, p.side) - p.x) < 26 && Math.abs(p.y - CY) < 16 ? 'fakeshot' : 'stepover';
    const c = (dx * fx + dy * fy) / mag, s2 = (fy * dx - fx * dy) / mag;
    if (c > 0.6) { if (def && def.d < 1.9 && (def.o.x - p.x) * fx + (def.o.y - p.y) * fy > 0.5) return 'nutmeg'; return p.ab.drib >= 72 ? 'elastico' : 'stepover'; }
    if (c < -0.5) return sprint ? 'cruyff' : 'dragback';
    return p.ab.drib >= 70 && Math.abs(s2) > 0.6 ? 'roulette' : 'feint';
  }
  function nearestOpp(m, p) { let best = null; team(m, 1 - p.side).forEach(o => { if (o.gk) return; const d = dist(o, p); if (!best || d < best.d) best = { o, d }; }); return best; }
  /** Start a skill: the carrier keeps the ball while it runs; it beats the nearest defender or he reads it. */
  function doSkill(m, p, k, dx, dy) {
    if (!SKILL[k] || p.skill || p.skillCool > 0 || m.ball.owner !== p) return false;
    const def = nearestOpp(m, p);
    const mag = Math.hypot(dx, dy);
    // the side the move goes to: the input's side, else away from the defender
    let sideSign = mag > 0.2 ? Math.sign(Math.cos(p.face) * dy - Math.sin(p.face) * dx) || 1 : def ? -Math.sign(Math.cos(p.face) * (def.o.y - p.y) - Math.sin(p.face) * (def.o.x - p.x)) || 1 : 1;
    p.skill = { k, t: 0, d: SKILL[k][0], a0: p.face, s: sideSign, def: def && def.d < 3.2 ? def.o : null, done: false };
    p.anim = 'skill'; p.animT = SKILL[k][0]; p.skillCool = SKILL[k][0] + 0.35;
    if (p.card.user) m.U.skills = (m.U.skills || 0) + 1;
    m.nSkills = (m.nSkills || 0) + 1;
    if (k === 'nutmeg' && p.skill.def) {
      // through his legs: the ball goes past him, the carrier goes round
      const o = p.skill.def, b = m.ball, ang = Math.atan2(o.y - p.y, o.x - p.x);
      b.owner = null; b.vx = Math.cos(ang) * 7.5; b.vy = Math.sin(ang) * 7.5; b.vz = 0; b.last = p; b.lastSide = p.side; b.kickT = m.t; b.pass = null; b.curve = 0; b.nutmeg = { by: p, t: m.t };
      p.kickKind = 'nutmeg'; resolveSkill(m, p);
    }
    return true;
  }
  /** Did it work? The defender is wrong-footed (stunned), or he reads it and may nick the ball. */
  function resolveSkill(m, p) {
    const sk = p.skill; if (!sk || sk.done) return; sk.done = true;
    const o = sk.def; if (!o || o.off || dist(o, p) > 3.4) return;
    const ok = clamp(T.skillBase + (p.ab.drib - o.ab.tackle) / 80 + SKILL[sk.k][1] - (o.stun > 0 ? -0.3 : 0), 0.1, 0.92);
    if (chance(ok)) {
      o.stun = sk.k === 'elastico' || sk.k === 'nutmeg' || sk.k === 'roulette' ? 0.85 : 0.6; o.anim = 'fooled'; o.animT = o.stun; o.fooledDir = -sk.s;
      o.vx *= 0.3; o.vy *= 0.3; m.nSkillOk = (m.nSkillOk || 0) + 1;
      if (p.card.user) { m.U.dribblesWon++; m.U.dribbles++; }
      m.fx.push({ k: 'pop', p, text: sk.k === 'nutmeg' ? 'NUTMEG!' : SKILL_NAME[sk.k], t: 1.1, good: true });
      if (sk.k === 'nutmeg' || sk.k === 'elastico' || sk.k === 'roulette') { m.ole = (m.ole || 0) + 1; m.lastOle = m.t; }
      if (o.beef && p.card.user) say(m, o, pick(['Lucky!', 'Do that again!', '...']), 1.3);
    } else {
      if (p.card.user) m.U.dribbles++;
      o.cool = 0; o.think = 0;
      if (m.ball.owner === p && chance(0.55)) { o.anim = 'tackle'; o.animT = 0.3; take(m, o); p.stun = 0.25; p.skill = null; }
      else if (sk.k === 'nutmeg' && dist(o, m.ball) < 1.2) { take(m, o); p.skill = null; }
      m.fx.push({ k: 'pop', p: o, text: 'READ IT', t: 0.9, good: false });
    }
  }
  /** Moves the carrier through the skill. Returns true while the skill is running (the normal controls wait). */
  function stepSkill(m, p, dt) {
    const sk = p.skill; if (!sk) return false;
    if (m.ball.owner ? m.ball.owner !== p : sk.k !== 'nutmeg') { p.skill = null; p.spinA = null; return false; }
    sk.t += dt; const e = sk.t / sk.d, a = sk.a0, fx = Math.cos(a), fy = Math.sin(a), lx = -fy * sk.s, ly = fx * sk.s, top = p.top;
    const go = (vx, vy, k) => steer(p, vx, vy, dt * (k || 3));
    switch (sk.k) {
      case 'stepover': case 'feint':
        if (e < 0.55) { go(fx * top * 0.35 - lx * 0.8, fy * top * 0.35 - ly * 0.8); p.face = a; }
        else go((fx * 0.75 + lx * 0.65) * top, (fy * 0.75 + ly * 0.65) * top, 5);
        break;
      case 'elastico':
        if (e < 0.4) { go(fx * 2 - lx * 1.6, fy * 2 - ly * 1.6); p.face = a; } else go((fx * 0.6 + lx * 0.8) * top * 1.05, (fy * 0.6 + ly * 0.8) * top * 1.05, 7);
        break;
      case 'dragback':
        if (e < 0.45) { go(0, 0, 5); p.face = a; } else { go(-fx * top * 0.55 + lx * 1.2, -fy * top * 0.55 + ly * 1.2, 4); }
        break;
      case 'cruyff':
        if (e < 0.4) { go(fx * 1.2, fy * 1.2, 5); p.face = a; } else go((-fx * 0.7 + lx * 0.7) * top * 0.9, (-fy * 0.7 + ly * 0.7) * top * 0.9, 6);
        break;
      case 'roulette':
        p.spinA = a + sk.s * e * Math.PI * 2; go((fx * 0.5 + lx * 0.85) * top * 0.55, (fy * 0.5 + ly * 0.85) * top * 0.55, 4);
        break;
      case 'fakeshot':
        if (e < 0.45) { go(fx * 1.5, fy * 1.5, 5); p.face = a; } else go((fx * 0.35 + lx * 0.95) * top * 0.95, (fy * 0.35 + ly * 0.95) * top * 0.95, 7);
        break;
      case 'nutmeg':
        go((fx * 0.8 + lx * 0.6) * top, (fy * 0.8 + ly * 0.6) * top, 6);
        break;
    }
    if (!sk.done && e >= 0.5) resolveSkill(m, p);
    if (e >= 1) { p.skill = null; p.spinA = null; if (p.burst != null) p.burst = 0.35; }
    return !!p.skill;
  }
  function dbg(m, k) { m.dbg = m.dbg || {}; m.dbg[k] = (m.dbg[k] || 0) + 1; }
  function react(m, p, kind) { if (!p || p.off) return; p.anim = kind === 'head' ? (hash(p.id + m.t) < 0.35 ? 'frustrate' : 'headhands') : 'shrug'; p.animT = 0.9; }

  // ---- rules: goals, restarts, fouls, cards, offside ----
  function goal(m, side) {
    const b = m.ball, s = b.shot;
    let scorer = b.last, ast = null, own = false;
    if (scorer && scorer.side !== side) own = true;
    if (s && s.by && s.by.side === side && !own) { scorer = s.by; ast = s.ast; }
    // VAR: a goal after a missed tight offside in this move is checked and chalked off
    if (m.missedOffside && m.t - m.missedOffside.t < 12 && m.missedOffside.p.side === side) {
      const mo = m.missedOffside; m.missedOffside = null;
      m.varCheck = { t: 3, text: 'VAR check: offside', out: true };
      ev(m, 'var', side, mo.p.id, { text: `VAR rules out the goal: ${mo.p.name} was offside by ${Math.max(5, Math.round(mo.by * 100))} cm.` });
      banner(m, 'NO GOAL', 2.5, `VAR: ${mo.p.short} offside`);
      m.sound('whistle');
      setRestart(m, 'freekick', 1 - side, mo.p.x, mo.p.y);
      return;
    }
    m.score[side]++;
    m.lastGoalT = m.t;
    if (s && !s.resolved) s.resolved = true;
    const e = ev(m, 'goal', side, own ? null : scorer && scorer.id, { ast: ast && !own ? ast.id : null, xg: s ? s.xg : 0.3, kind: s ? s.kind : 'open', kk: s ? s.kk : null, own: own ? scorer && scorer.name : null });
    if (!own && scorer && scorer.card.user) { m.U.goals++; m.U.sot++; }
    if (!own && ast && ast.card.user) m.U.assists++;
    if (s && !own) { /* shot on target */ }
    m.stoppage += 0.6;
    b.vx *= 0.15; b.vy *= 0.15; b.vz = 0; b.x = clamp(b.x, -1.8, LEN + 1.8);
    m.phase = 'goal'; m.phaseT = 3.6; m.celebrate = { side, p: own ? null : scorer };
    banner(m, 'GOAL!', 3.2, own ? `Own goal, ${scorer ? scorer.short : ''}` : `${scorer ? scorer.name : ''}${ast ? ' (assist ' + ast.short + ')' : ''}`);
    m.sound('goal');
    team(m, side).forEach(p => { p.anim = 'celebrate'; p.animT = 3.4; });
    // taking the shirt off to celebrate is a yellow card
    if (!own && scorer && !scorer.card.user && !scorer.off && chance(0.03)) { m.laterCard = { p: scorer, c: 'yellow', why: 'shirt' }; say(m, scorer, 'Shirt off!', 1.6); }
    team(m, 1 - side).forEach(p => { p.anim = p.gk ? 'kneel' : chance(0.45) ? 'headhands' : chance(0.5) ? 'sad' : 'hips'; p.animT = 2.5; });
    const cap = team(m, 1 - side).find(p => p.captain) || pick(team(m, 1 - side));
    if (cap) say(m, cap, pick(['Heads up!', 'Come on lads!', 'Wake up!', 'Still time!']), 2.2);
  }
  function outOfPlay(m, where) {
    const b = m.ball, last = b.lastSide;
    dbg(m, 'out:' + where + (b.pass ? ':pass' : b.shot ? ':shot' : ':run'));
    if (b.shot && !b.shot.resolved) noteShotEnd(m, b.last && b.last.side !== b.shot.side ? 'block' : 'wide');
    if (where === 'touch') { const fp = m.kickOut && m.kickOut.side === last ? last : null; m.kickOut = null; setRestart(m, 'throw', 1 - last, clamp(b.x, 1, LEN - 1), b.y < 0 ? 0 : WID); if (fp != null) m.restart.giveBack = fp; return; }
    const endX = where === 'end0' ? 0 : LEN;
    const defSide = sideAttacking(m, endX) === 0 ? 1 : 0; // the side defending this end
    if (last === defSide) { setRestart(m, 'corner', 1 - defSide, endX, b.y < CY ? 0 : WID); ev(m, 'corner', 1 - defSide, null); }
    else setRestart(m, 'goalkick', defSide, endX + (endX === 0 ? 5.5 : -5.5), CY + (b.y < CY ? -4 : 4));
  }
  function offside(m, p) {
    m.sound('whistle'); ev(m, 'offside', p.side, p.id); if (p.card.user) m.U.offsides++;
    banner(m, 'OFFSIDE', 1.4, p.name);
    m.flag = { side: p.side, t: 1.5 };
    setRestart(m, 'freekick', 1 - p.side, p.x, p.y);
  }
  /** A foul. kind: undefined (a mistimed challenge), 'tactical' (a shirt pull or trip on purpose), 'dive' (the referee was fooled by a dive). */
  function foul(m, by, victim, slide, behind, kind) {
    const b = m.ball;
    ev(m, 'foul', by.side, by.id);
    if (by.card.user) m.U.fouls++;
    victim.anim = 'fall'; victim.animT = 1.1; victim.stun = 1.1;
    const sev = kind === 'dive' ? 0.2 + rng() * 0.5 : (slide ? 0.35 : 0.1) + (behind ? 0.35 : 0) + (by.ab.aggr - 50) / 200 + rng() * 0.4 + (kind === 'tactical' ? 0.2 : 0);
    const inBox = inPenaltyArea(m, victim, 1 - victim.side);
    const gx = attackX(m, victim.side), dGoal = Math.hypot(gx - victim.x, CY - victim.y);
    // denying an obvious goal-scoring opportunity: on the ball, near goal and central, nobody left to cover
    const dogso = kind !== 'dive' && b.owner === victim && dGoal < 24 && Math.abs(victim.y - CY) < 12 && (victim.vx * (gx - victim.x) + victim.vy * (CY - victim.y)) > 0 && isLastMan(m, by, victim) && chance(0.5);
    // stopping a promising attack on purpose is a yellow
    const spa = kind === 'tactical' && !dogso && (victim.x - ownX(m, victim.side)) * m.dir[victim.side] > LEN * 0.35;
    let card = null, why = kind === 'tactical' ? 'tactical' : 'foul';
    if (dogso) { if (inBox && kind !== 'tactical' && !behind) { card = 'yellow'; why = 'dogso'; } else { card = 'red'; why = 'dogso'; } }
    else if (kind !== 'dive' && sev * m.ref.strict > 1.45) card = 'red';
    else if (spa || (kind === 'tactical' && chance(0.5)) || sev * m.ref.strict > 0.98) card = 'yellow';
    if (card === 'yellow' && by.yellow >= 1 && !spa && !dogso && kind !== 'tactical' && sev * m.ref.strict < (by.card.user ? 1.2 : 1.4)) { card = null; say(m, by, 'Sorry ref!', 1.2); banner(m, 'FINAL WARNING', 1.4, by.name + ' is on a booking'); }
    // VAR looks again at a straight red that was not clear: it can become a yellow
    if (card === 'red' && !dogso && sev * m.ref.strict < 1.62 && chance(0.4)) { card = 'yellow'; m.varCheck = { t: 3, text: 'VAR check: red card' }; ev(m, 'var', by.side, by.id, { text: `VAR review: the red card for ${by.name} is downgraded to a yellow.` }); }
    // advantage: the fouled side keeps a good attack going, so play goes on and any card waits for the next stoppage
    if (!inBox && kind !== 'tactical' && kind !== 'dive' && card !== 'red') {
      const d = m.dir[victim.side], mate = team(m, victim.side).filter(q => q !== victim && !q.gk && !q.off && dist(q, victim) < 7 && (q.x - victim.x) * d > -2).sort((a, c) => dist(a, victim) - dist(c, victim))[0];
      const attacking = (victim.x - ownX(m, victim.side)) * d > LEN * 0.5;
      if (mate && attacking && b.owner === victim && chance((T.pitchAdvantage == null ? 0.7 : T.pitchAdvantage) * 0.6)) {
        m.sound('whistleShort'); banner(m, 'ADVANTAGE', 1.4, 'Play on' + (card ? ': a booking to follow' : ''));
        if (card) m.laterCard = { p: by, c: card, why };
        b.owner = null; take(m, mate);
        if (sev > 0.9 && chance(0.06 * injMul())) injure(m, victim, 'knock');
        return;
      }
    }
    m.sound('whistle');
    if (card) { book(m, by, card, why); if (card === 'red') banner(m, 'RED CARD', 2, by.name + (why === 'dogso' ? ': denied a goal-scoring chance' : '')); }
    if (kind === 'tactical' && !card) say(m, by, pick(['Sorry!', 'Had to.', 'Took one for the team.']), 1.3);
    else if (!card && chance(0.3)) say(m, by, pick(['I got the ball!', 'Never a foul!', 'Ref!', 'Come on!']), 1.4);
    // tempers: a beef boils over almost every time; any hard foul can start a face-off; otherwise the fouler argues and a mate helps the victim up
    const beefPair = (by.beef && victim.card.user) || (by.card.user && victim.beef);
    const heat = beefPair ? (by.beef || victim.beef) : 0, temper = (by.ab.aggr + victim.ab.aggr) / 2;
    const fightP = by.off || kind === 'dive' ? 0 : beefPair ? (heat >= 35 ? 0.92 : 0.65) : sev > 0.7 ? T.fightChance * (0.6 + (temper - 40) / 50) * (m.info && m.info.derby ? 1.6 : 1) : sev > 0.5 ? T.fightChance * 0.3 : 0;
    if (beefPair) scuffle(m, by.beef ? by : victim, by.card.user ? by : victim, card);
    if (chance(fightP)) startFight(m, victim, by, Math.max(heat, 25 + sev * 30 + (temper - 50) / 2), card);
    else {
      if (!by.off && (card || chance(0.35))) { by.argue = card ? 1.8 : 1.1; }
      // dissent: too much lip and the referee books him
      if (!card && !by.off && !by.yellow && by.argue && chance(clamp((by.ab.aggr - 45) / 500, 0, 0.12) * m.ref.strict)) { book(m, by, 'yellow', 'dissent'); banner(m, 'BOOKED', 1.4, by.name + ' for dissent'); }
      const mate = team(m, victim.side).filter(q => q !== victim && !q.gk && dist(q, victim) < 12).sort((a, c) => dist(a, victim) - dist(c, victim))[0];
      if (mate && chance(0.6)) mate.help = victim;
    }
    // an injury from a bad challenge
    if (kind !== 'dive' && chance(clamp((sev - 0.5) * 0.13, 0, 0.13) * injMul())) injure(m, victim, sev > 1.05 && chance(0.45) ? 'serious' : chance(0.12) ? 'head' : chance(0.55) ? 'knock' : 'muscle');
    m.stoppage += card ? 0.5 : 0.15;
    if (inBox) { ev(m, 'pen', victim.side, victim.id); banner(m, 'PENALTY!', 2, victim.name + ' brought down'); setRestart(m, 'penalty', victim.side, attackX(m, victim.side) - m.dir[victim.side] * 11, CY); }
    else setRestart(m, 'freekick', victim.side, victim.x, victim.y);
  }
  const injMul = () => (T.pitchInjury == null ? 1 : T.pitchInjury);
  /** A player goes down without being fouled. The referee may see through it; for a penalty VAR may too. */
  function dive(m, p) {
    const b = m.ball, n = nearestOpp(m, p);
    p.anim = 'fall'; p.animT = 1.1; p.stun = 1; p.cool = 0.6;
    if (p.card.user) m.U.dives = (m.U.dives || 0) + 1;
    if (b.owner === p) { b.owner = null; b.vx = p.vx * 0.5; b.vy = p.vy * 0.5; b.last = p; b.lastSide = p.side; }
    say(m, p, pick(['Aaargh!', 'Ref!', 'He clipped me!', 'Penalty!']), 1.3);
    const booked = text => {
      m.sound('whistle'); book(m, p, 'yellow', 'dive'); if (p.card.user) m.U.diveBooked = 1;
      banner(m, 'SIMULATION', 1.8, text);
      if (n && n.d < 4) say(m, n.o, pick(['Get up!', 'Diver!', 'Never touched him!']), 1.4);
      setRestart(m, 'freekick', 1 - p.side, p.x, p.y); m.restart.indirect = true;
    };
    if (!n || n.d > 2.4) { if (chance(0.55 * m.ref.strict)) booked(p.name + ' is booked for diving'); return; }
    const caught = chance(clamp((T.pitchDiveCaught == null ? 0.55 : T.pitchDiveCaught) * m.ref.strict * (n.d < 1.2 ? 0.65 : 1.35) - (p.ab.drib - 60) / 400, 0.08, 0.95));
    if (caught) return booked(p.name + ' is booked for diving');
    // the referee buys it; a penalty goes to VAR, which can spot it
    if (inPenaltyArea(m, p, 1 - p.side) && chance(0.5)) {
      m.varCheck = { t: 3, text: 'VAR check: penalty' };
      ev(m, 'var', p.side, p.id, { text: `VAR review: no penalty. ${p.name} went down too easily and is booked for simulation.` });
      return booked('VAR: no penalty');
    }
    if (p.card.user) m.U.divesWon = (m.U.divesWon || 0) + 1;
    foul(m, n.o, p, false, false, 'dive');
  }
  /** A deliberate foul: a shirt pull or a trip on the carrier. Always a foul, often a card. */
  function tacticalFoul(m, p) {
    const o = m.ball.owner;
    p.anim = 'tackle'; p.animT = 0.3; p.cool = 0.8;
    if (!o || o.side === p.side || dist(p, o) > 1.9 || (o.gk && m.gkHold > 0)) return false;
    o.face = Math.atan2(o.vy, o.vx) || o.face;
    foul(m, p, o, false, chance(0.5), 'tactical');
    return true;
  }
  /** The ball strikes an arm. A defender's handball in his box is a penalty; one that stops a goal is a red. */
  function handball(m, p) {
    const b = m.ball, s = b.shot, last = b.last;
    m.sound('whistle'); p.anim = 'headhands'; p.animT = 1;
    ev(m, 'foul', p.side, p.id); if (p.card.user) { m.U.fouls++; m.U.handballs = (m.U.handballs || 0) + 1; }
    let onTarget = false;
    if (s && !s.resolved && s.side !== p.side) { const gl = ownX(m, p.side), tt = (gl - b.x) / (b.vx || 1e-6); onTarget = tt > 0 && tt < 3 && Math.abs(b.y + b.vy * tt - CY) < POST; noteShotEnd(m, 'block'); }
    const inBox = inPenaltyArea(m, p, p.side), missed = inBox && chance(0.35);
    if (missed) { m.varCheck = { t: 3, text: 'VAR check: handball' }; ev(m, 'var', 1 - p.side, p.id, { text: `VAR review: handball by ${p.name}. The referee goes to the screen and gives a penalty.` }); }
    banner(m, 'HANDBALL', 1.8, p.name + (missed ? ' (VAR)' : ''));
    if (onTarget) { book(m, p, 'red', 'handball'); banner(m, 'RED CARD', 2, p.name + ': handball on the line'); }
    else if (chance(0.3)) book(m, p, 'yellow', 'handball');
    if (inBox) { if (last && last.side !== p.side) ev(m, 'pen', last.side, last.id); setRestart(m, 'penalty', 1 - p.side, attackX(m, 1 - p.side) - m.dir[1 - p.side] * 11, CY); }
    else setRestart(m, 'freekick', 1 - p.side, p.x, p.y);
  }
  /** You and a player you have beef with clash after a foul: words, a shove, maybe a booking for him. */
  function scuffle(m, foe, me, card) {
    m.U.beefClash = (m.U.beefClash || 0) + 1;
    say(m, foe, pick(['Get up!', 'Diver!', 'Not so loud now!', 'Cry to the ref!', 'Again? I\u2019ll do it again.']), 1.8);
    say(m, me, pick(['Is that all?', 'Back off!', 'Scoreboard.', 'You\u2019re done!']), 1.8);
    foe.face = Math.atan2(me.y - foe.y, me.x - foe.x);
  }

  // ---- face-offs: two players lose their heads after a foul ----
  /** a storms over to b. They go nose to nose, one shoves, team-mates drag them apart and the referee decides. */
  function startFight(m, a, b, heat, card) {
    if (m.fight || a.off || b.off) return;
    heat = clamp(heat, 20, 100);
    const user = a.card.user ? a : b.card.user ? b : null;
    m.nFights = (m.nFights || 0) + 1;
    m.fight = { a, b, t: 0, dur: 3.4 + heat / 45, heat, stage: 'storm', shoved: false, carded: !!card, helpers: [], user, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
    a.stun = 0; a.fightRole = 'a'; b.fightRole = 'b';
    const F = m.fight;
    // a team-mate of each comes to pull his man away (the nearest outfield player)
    [a, b].forEach(p => { const q = team(m, p.side).filter(x => x !== p && !x.gk && x !== a && x !== b).sort((x, y) => dist(x, p) - dist(y, p))[0]; if (q) { F.helpers.push({ q, of: p }); q.fightRole = 'help'; } });
    if (user) { m.U.faceoffs = (m.U.faceoffs || 0) + 1; const o = user === a ? b : a; m.U.fightWith = (m.U.fightWith || []).concat([o.id]); m.U.fightMin = minute(m); if (!o.beef) m.U.beefClash = (m.U.beefClash || 0) + 0; }
    m.stoppage += 0.4;
    m.sound('crowdOoh');
    banner(m, user ? 'FACE-OFF!' : 'HANDBAGS!', 1.8, a.short + ' and ' + b.short + ' go head to head');
  }
  const ANGRY_A = ['What was that?!', 'Are you serious?!', 'Touch me again!', 'You\u2019re a joke!', 'Say it to my face!', 'Come on then!'];
  const ANGRY_B = ['Get up!', 'Stop crying!', 'I got the ball!', 'Back off!', 'What you gonna do?', 'Walk away!'];
  /** One step of the face-off. Moves the two players, their team-mates; ends with the referee's decision. */
  function fightStep(m, dt) {
    const F = m.fight, a = F.a, b = F.b;
    F.t += dt;
    if (a.off || b.off) { endFight(m); return; }
    // side-on to the camera, so it reads as nose to nose: the axis between them is always left-right
    const d = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = b.x >= a.x ? 1 : -1, ny = 0;
    const look = (p, q) => { p.faceTo = { x: q.x, y: q.y }; };
    if (F.stage === 'storm') {
      // the fouled player gets up and storms over; the other turns and steps in
      if (F.t < 0.35) { a.anim = 'getup'; a.animT = 0.35; steer(a, 0, 0, dt); }
      else { moveTo(m, a, b.x - nx * 1.25, b.y, dt, 1.05); a.anim = 'storm'; a.animT = 0.1; }
      if (F.t > 0.35) { if (F.bx == null) { F.bx = b.x - nx * 0.3; F.by = b.y; } moveTo(m, b, F.bx, F.by, dt, 0.4); look(b, a); look(a, b); }
      if (F.t > 0.35 && !F.said) { F.said = 1; say(m, a, pick(ANGRY_A), 1.6); }
      if ((Math.abs(b.x - a.x - nx * 1.25) < 0.25 && Math.abs(b.y - a.y) < 0.3 && F.t > 0.7) || F.t > 2) { F.stage = 'face'; F.ft = F.t; m.fx.push({ k: 'anger', p: a, t: 1.4 }, { k: 'anger', p: b, t: 1.4 }); say(m, b, pick(ANGRY_B), 1.6); }
    } else if (F.stage === 'face') {
      // nose to nose: chests out, heads forward, edging in
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      moveTo(m, a, mx - nx * 0.6, my, dt, 0.3); moveTo(m, b, mx + nx * 0.6, my, dt, 0.3);
      look(a, b); look(b, a); a.anim = 'square'; b.anim = 'square'; a.animT = b.animT = 0.1;
      if (F.t - F.ft > 0.75 && !F.shoved) {
        // the hotter head shoves: the other staggers back (sometimes he shoves back)
        const sh = a.ab.aggr + rng() * 30 > b.ab.aggr + rng() * 30 ? a : b, tg = sh === a ? b : a, k = sh === a ? 1 : -1;
        F.shoved = sh; sh.anim = 'shove'; sh.animT = 0.4; tg.anim = 'stagger'; tg.animT = 0.55;
        tg.vx = nx * k * 3.4; tg.vy = ny * k * 3.4; m.sound('crowdOoh');
        say(m, sh, pick(['Get away from me!', 'Off me!', 'Go on!']), 1.3);
        if (F.heat > 55 && chance(0.45)) F.backT = F.t + 0.5;
        F.stage = 'shove'; F.st = F.t;
      }
    } else if (F.stage === 'shove') {
      if (F.backT && F.t > F.backT) { const sh = F.shoved, tg = sh === a ? b : a; F.backT = 0; tg.anim = 'shove'; tg.animT = 0.4; sh.anim = 'stagger'; sh.animT = 0.45; const k = sh === a ? -1 : 1; sh.vx = nx * k * 2.6; sh.vy = ny * k * 2.6; say(m, tg, pick(['Yeah?!', 'And what?!']), 1.2); }
      [a, b].forEach(p => { if (p.animT <= 0) { p.anim = 'square'; p.animT = 0.1; } p.vx *= 1 - dt * 4; p.vy *= 1 - dt * 4; });
      look(a, b); look(b, a);
      if (F.t - F.st > 0.9) F.stage = 'pull';
    }
    if (F.stage === 'pull' || F.stage === 'shove') {
      // team-mates arrive and drag their man away; he keeps facing the other one, still shouting
      F.helpers.forEach(h => {
        const p = h.of, o = p === a ? b : a, q = h.q; if (q.off) return;
        const ax = p.x - o.x, ay = p.y - o.y, al = Math.hypot(ax, ay) || 1;
        const hx = p.x + ax / al * 0.55, hy = p.y + ay / al * 0.55;
        if (dist(q, { x: hx, y: hy }) > 0.6) { moveTo(m, q, hx, hy, dt, 1.05); q.anim = q.animT > 0 && q.anim === 'restrain' ? 'restrain' : q.anim; }
        else { q.anim = 'restrain'; q.animT = 0.2; look(q, o); if (F.stage === 'pull') { moveTo(m, p, p.x + ax / al * 2, p.y + ay / al * 2, dt, 0.22); moveTo(m, q, hx + ax / al * 1.5, hy + ay / al * 1.5, dt, 0.22); h.held = true; } }
        if (F.stage === 'pull') { look(p, o); if (p.anim !== 'stagger' || p.animT <= 0) { p.anim = h.held ? 'argue' : 'square'; p.animT = 0.1; } }
      });
      if (F.stage === 'pull' && !F.helpers.length) { [a, b].forEach(p => { const o = p === a ? b : a; moveTo(m, p, p.x + (p.x - o.x), p.y + (p.y - o.y), dt, 0.2); look(p, o); p.anim = 'argue'; p.animT = 0.1; }); }
    }
    if (F.t > F.dur - 0.7 && !F.decided) decideFight(m);
    if (F.t > F.dur) endFight(m);
  }
  /** The referee steps in: a booking for the one who shoved (red for violent conduct when it is really bad), or just words. */
  function decideFight(m) {
    const F = m.fight; F.decided = true;
    const sh = F.shoved || F.a, other = sh === F.a ? F.b : F.a;
    const strict = m.ref.strict, beef = !!(F.a.beef || F.b.beef) && !!F.user;
    const pY = clamp((beef ? 0.25 + F.heat / 160 : 0.12 + F.heat / 300) * strict, 0.08, 0.85), pR = beef && F.heat >= 80 ? 0.06 * strict : 0;
    let any = false;
    if (chance(pR)) { book(m, sh, 'red', 'violent conduct'); any = true; }
    else if (chance(pY)) { book(m, sh, 'yellow', 'fight'); any = true; if (F.backT === 0 && chance(0.5)) book(m, other, 'yellow', 'fight'); }
    if (!any) banner(m, 'CALM DOWN', 1.5, 'The referee has words with ' + sh.short + ' and ' + other.short);
    else banner(m, 'BOOKED', 1.5, sh.name + (F.backT === 0 ? ' and ' + other.short : '') + ' after the scuffle');
  }
  /** A card from the referee outside a tackle (dissent, a fight). A second yellow is a red. */
  function book(m, p, c, why) {
    if (p.off) return;
    if (c === 'yellow') { p.yellow++; if (p.yellow >= 2) c = 'second'; else { ev(m, 'yellow', p.side, p.id, { why }); if (p.card.user) m.U.yellow++; m.cardShow = { c: 'yellow', p, t: 1.6 }; return; } }
    if (p.card.user) { m.U.red = 1; m.U.off = minute(m); }
    ev(m, 'red', p.side, p.id, { why: c === 'second' ? 'second' : why }); m.cardShow = { c: 'red', p, t: 1.8 }; sendOff(m, p);
  }
  function endFight(m) {
    const F = m.fight; if (!F) return;
    [F.a, F.b].concat(F.helpers.map(h => h.q)).forEach(p => { p.fightRole = null; p.faceTo = null; if (['square', 'argue', 'restrain', 'storm', 'stagger', 'shove'].includes(p.anim)) p.animT = 0; });
    m.fight = null;
  }
  function isLastMan(m, by, victim) { const d = m.dir[victim.side]; return team(m, by.side).filter(q => !q.gk && (q.x - victim.x) * d > 0).length === 0; }
  function inPenaltyArea(m, p, defSide) { const gx = ownX(m, defSide); return Math.abs(p.x - gx) < BOX_D && Math.abs(p.y - CY) < BOX_W; }
  function sendOff(m, p) {
    p.off = true; p.leaving = true; if (m.ball.owner === p) m.ball.owner = null;
    banner(m, 'RED CARD', 2, p.name);
  }
  /** A player is hurt. kind: knock (treated, plays on), muscle (limps, replaced), serious (stretcher), head (concussion: replaced, the sub does not count). */
  function injure(m, p, kind) {
    if (p.off || p.limp || p.hurt) return;
    kind = kind || (chance(0.5) ? 'knock' : 'muscle');
    p.hurt = { kind, t: 0 }; p.anim = 'down'; p.animT = 2; p.stun = 2.5;
    say(m, p, kind === 'head' ? 'My head...' : 'Argh!', 1.5);
    if (kind !== 'knock') { ev(m, 'inj', p.side, p.id, { kind }); if (p.card.user) m.U.injured = true; }
    if (p.card.user) m.U.injKind = kind;
    m.stoppage += kind === 'knock' ? 0.5 : 1;
    m.treat = m.treat || []; m.treat.push({ p, kind, ph: 0, t: 0, phys: null });
    // a head injury or a bad one: the referee stops play at once (a dropped ball after); otherwise the side on the ball puts it out
    if (m.phase === 'play') {
      const ps = possSide(m);
      if (kind === 'head' || kind === 'serious' || ps < 0) { m.sound('whistle'); banner(m, 'INJURY', 1.6, 'The referee stops play for ' + p.short); setRestart(m, 'drop', ps < 0 ? 1 - p.side : ps, m.ball.x, m.ball.y); }
      else { m.kickOut = { side: ps, t: 0 }; }
    }
  }
  /** Physios run on, treat the player, and he plays on, limps off or is stretchered off. Play waits for them. */
  function treatStep(m, dt) {
    const x = m.treat.find(q => !q.done); if (!x) return false;
    const p = x.p, side = p.side, edge = side === 0 ? WID + 1 : -1;
    if (!x.phys) x.phys = [0, 1].slice(0, x.kind === 'serious' ? 2 : 1).map(i => ({ x: clamp(p.x + i * 1.2, 1, LEN - 1), y: edge, mv: 0 }));
    p.anim = 'down'; p.animT = 0.3; p.stun = Math.max(p.stun, 0.3); steer(p, 0, 0, dt);
    let there = true;
    x.phys.forEach((q, i) => { const tx = p.x + (i ? 1.3 : -1.3), ty = p.y + 0.2, d = Math.hypot(tx - q.x, ty - q.y); if (d > 0.3) { const sp = Math.min(d, 6.5 * dt); q.x += (tx - q.x) / d * sp; q.y += (ty - q.y) / d * sp; q.mv = 1; there = false; } else q.mv = 0; });
    if (!there) return true;
    x.t += dt;
    if (x.t < (x.kind === 'knock' ? 2 : 3)) return true;
    x.done = true; p.hurt = null; x.phys = null;
    if (x.kind === 'knock') { p.anim = 'getup'; p.animT = 0.5; p.stun = 0.5; say(m, p, 'I\u2019m fine.', 1.2); return false; }
    p.limp = 1; if (x.kind === 'serious') { p.stretcher = true; banner(m, 'STRETCHER', 1.6, p.name + ' is carried off'); }
    m.injSub = m.injSub || []; m.injSub.push({ p, t: 0.5, head: x.kind === 'head' });
    return false;
  }
  function substitute(m, out, inCard) {
    const side = out.side;
    if (m.subs[side] >= 5) return false;
    const np = makePlayer(m, inCard, side, out.depth, out.lat, 0);
    np.role = out.role; np.gk = out.gk; np.x = LEN / 2 + (side ? 2 : -2); np.y = WID + 0.5; np.face = -Math.PI / 2;
    np.card.slotPos = out.role;
    out.off = true; out.subbed = true; out.leaving = true; if (m.ball.owner === out) m.ball.owner = null;
    m.players.push(np); m.bench[side] = m.bench[side].filter(c => c !== inCard); m.subs[side]++;
    ev(m, 'sub', side, inCard.id, { out: out.id });
    if (inCard.user) { m.user = np; m.ctrl = np; m.U.on = minute(m); m.U.subOn = true; banner(m, 'YOU ARE ON', 2.2, 'Replacing ' + out.name); }
    if (out.card.user) { m.U.off = minute(m); if (m.ctrl === out) m.ctrl = null; }
    m.stoppage += 0.4;
    m.subBoard = { side, inN: np.num, outN: out.num, t: 2.2 };
    return np;
  }

  /** Put the ball dead and arrange a restart. */
  function setRestart(m, type, side, x, y) {
    const b = m.ball;
    b.owner = null; b.vx = b.vy = b.vz = 0; b.z = 0; b.shot = null; b.pass = null;
    m.phase = 'dead'; m.phaseT = type === 'penalty' ? 2.2 : type === 'kickoff' ? 1.2 : 1.1;
    m.restart = { type, side, x, y, taker: null, wait: 0 };
    applyLater(m);
    if (type === 'drop') m.phaseT = 1.6;
    if (type === 'corner') m.rec.corners = (m.rec.corners || 0) + 1;
  }
  /** A card held back while the referee played advantage is shown at the next stoppage. */
  function applyLater(m) { const L = m.laterCard; if (!L) return; m.laterCard = null; if (!L.p.off) { book(m, L.p, L.c, L.why); banner(m, L.c === 'yellow' ? 'BOOKED' : 'RED CARD', 1.5, L.p.name + ' (after the advantage)'); } }
  function kickoff(m, side) {
    applyLater(m);
    m.players.forEach(p => { if (p.off) return; const d = m.dir[p.side]; const own = ownX(m, p.side); p.x = clamp(own + d * Math.min(p.depth, 0.45) * LEN, 1, LEN - 1); p.y = CY + p.lat * d * 28; p.vx = p.vy = 0; p.face = d > 0 ? 0 : Math.PI; });
    const b = m.ball; b.x = LEN / 2; b.y = CY; b.z = 0; b.vx = b.vy = b.vz = 0; b.owner = null; b.shot = null; b.pass = null; b.lastSide = side;
    const k = team(m, side).filter(p => !p.gk).sort((a, c) => c.depth - a.depth)[0];
    if (k) { k.x = LEN / 2 - m.dir[side] * 0.6; k.y = CY; }
    m.restart = { type: 'kickoff', side, x: LEN / 2, y: CY, taker: k, wait: 0 };
    m.phase = 'dead'; m.phaseT = 1.3;
  }
  /** Players move into position for a restart; then the taker plays it (the user takes his own). */
  function restartStep(m, dt, input) {
    const R = m.restart, b = m.ball;
    b.x += (R.x - b.x) * Math.min(1, dt * 8); b.y += (R.y - b.y) * Math.min(1, dt * 8); b.vx = b.vy = 0; b.z = 0;
    if (!R.taker || R.taker.off) R.taker = chooseTaker(m, R);
    const tk = R.taker;
    const d = m.dir[R.side];
    if (m.fight) { fightStep(m, dt); m.phaseT = Math.max(m.phaseT, 0.5); }
    if (m.treat && treatStep(m, dt)) m.phaseT = Math.max(m.phaseT, 0.6);
    m.players.forEach(p => {
      if (p.off) return;
      if (p.fightRole && m.fight) return;
      if (p.hurt) return;
      if (p.stun > 0) { p.stun -= dt; steer(p, 0, 0, dt); return; }
      if (p.argue > 0 && p !== tk) {
        // off to the referee, arms out
        p.argue -= dt; const rx = m.ref.x, ry = m.ref.y;
        if (Math.hypot(rx - p.x, ry - p.y) > 2) moveTo(m, p, rx, ry, dt, 0.75); else { steer(p, 0, 0, dt); p.faceTo = { x: rx, y: ry }; p.anim = 'argue'; p.animT = 0.1; if (!p.argued) { p.argued = true; say(m, p, pick(['Never!', 'Ref, look!', 'That\u2019s a joke!', 'Got the ball!', 'Come on, ref!']), 1.3); } }
        if (p.argue <= 0) p.argued = false;
        return;
      }
      if (p.help && p !== tk) {
        // a hand to pull a team-mate up
        const v = p.help;
        if (v.off || v.anim !== 'fall' && v.anim !== 'down' && v.anim !== 'getup') { p.help = null; }
        else if (dist(p, v) > 0.85) { moveTo(m, p, v.x + 0.5, v.y, dt, 0.9); return; }
        else { steer(p, 0, 0, dt); p.faceTo = { x: v.x, y: v.y }; p.anim = 'helpup'; p.animT = 0.5; if (v.anim !== 'getup') { v.anim = 'getup'; v.animT = 0.5; v.stun = 0.5; } p.helpT = (p.helpT || 0) + dt; if (p.helpT > 0.6) { p.help = null; p.helpT = 0; } return; }
      }
      let tx, ty;
      if (p === tk) { const back = R.type === 'penalty' ? 1.6 : R.type === 'corner' ? 0.8 : R.type === 'throw' ? 0.2 : 0.7; tx = R.x - d * back; ty = R.y + (R.type === 'throw' ? (R.y < 1 ? -0.3 : 0.3) : 0); }
      else if (R.type === 'penalty') { const gx = attackX(m, R.side); if (p.gk && p.side !== R.side) { tx = gx; ty = CY; } else { tx = gx - d * (BOX_D + 2 + (p.depth * 6)); ty = CY + p.lat * 18; } }
      else if (R.type === 'corner') {
        const gx = attackX(m, R.side);
        if (p.gk) { const pb = basePos(m, p); tx = p.side === R.side ? pb.x : gx; ty = CY; }
        else if (p.side === R.side) { tx = p.depth > 0.4 ? gx - d * (4 + hash(p.id + 'c') * 9) : ownX(m, p.side) + d * 40; ty = CY + (hash(p.id + 'y') - 0.5) * 16; }
        else { tx = p.depth < 0.55 ? gx - d * (3 + hash(p.id + 'd') * 8) : gx - d * 22; ty = CY + (hash(p.id + 'z') - 0.5) * 14; }
      } else if (R.type === 'freekick' && Math.abs(attackX(m, R.side) - R.x) < 32 && p.side !== R.side && !p.gk && p.depth < 0.5) {
        // a wall of defenders 9.15 m from the ball, on the line to goal
        const gx = attackX(m, R.side), ang = Math.atan2(CY - R.y, gx - R.x), k = team(m, p.side).filter(q => !q.gk && q.depth < 0.5).indexOf(p);
        tx = R.x + Math.cos(ang) * 9.15 + Math.sin(ang) * (k - 1.5) * 0.7; ty = R.y + Math.sin(ang) * 9.15 - Math.cos(ang) * (k - 1.5) * 0.7;
      } else if (R.type === 'kickoff') { const own = ownX(m, p.side), dd = m.dir[p.side]; tx = clamp(own + dd * Math.min(p.depth, 0.46) * LEN, 1, LEN - 1); ty = CY + p.lat * dd * 28; }
      else { const bp = basePos(m, p); tx = bp.x; ty = bp.y; if (dist({ x: tx, y: ty }, R) < 9.15 && p.side !== R.side && R.type === 'freekick') { tx += Math.sign(tx - R.x || 1) * 4; } }
      moveTo(m, p, tx, ty, dt, p === tk ? 1 : 0.85);
    });
    m.phaseT -= dt;
    if (m.phaseT > 0) return;
    if (!tk) return;
    const ready = dist(tk, { x: R.x - d * (R.type === 'penalty' ? 1.6 : 0.6), y: R.y }) < 2.5;
    if (!ready && R.wait < 4) { R.wait += dt; return; }
    b.x = R.x; b.y = R.y;
    if (tk === m.ctrl && input) {
      // the user takes it: shoot (power) or pass in a direction; after 10 s it is taken for him
      R.wait += dt;
      if (!m.hintShown) { m.hintShown = 1; }
      if (input.shotRelease != null && ((R.type === 'freekick' && !R.indirect) || R.type === 'penalty' || R.type === 'kickoff')) { startPlay(m); b.owner = tk; doShot(m, tk, input.shotRelease, input.my || (rng() - 0.5) * 1.2, R.type === 'penalty' ? 'pen' : 'fk'); afterRestartShot(m, R); return; }
      if (input.pass || input.through || R.wait > 10) { startPlay(m); b.owner = tk; userPass(m, tk, input, input.through, R.type === 'corner' || R.type === 'goalkick'); return; }
      return;
    }
    // a side protecting a late lead takes its time over restarts; the referee loses patience
    if (R.slow == null) R.slow = m.half >= 2 && m.clock > 78 && m.score[R.side] > m.score[1 - R.side] && R.type !== 'penalty' && R.type !== 'kickoff' ? 1.2 + rng() * 2.4 : 0;
    if (R.slow > 0) { R.slow -= dt; m.stoppage += dt * 0.03; if (R.slow <= 0 && !tk.yellow && chance(0.22 * m.ref.strict)) { book(m, tk, 'yellow', 'time'); banner(m, 'BOOKED', 1.4, tk.name + ' for time-wasting'); } if (R.slow > 0 || tk.off) return; }
    startPlay(m); b.owner = tk;
    aiRestart(m, tk, R);
  }
  function afterRestartShot(m, R) { if (R.type === 'penalty' && m.ball.shot) m.ball.shot.kind = 'pen'; }
  function startPlay(m) { m.phase = 'play'; m.restart = null; m.sound('whistleShort'); }
  function chooseTaker(m, R) {
    const mates = team(m, R.side);
    if (R.type === 'goalkick') return mates.find(p => p.gk) || mates[0];
    if (R.type === 'kickoff') return mates.filter(p => !p.gk).sort((a, c) => c.depth - a.depth)[0];
    const u = m.ctrl && m.ctrl.side === R.side ? m.ctrl : null;
    if (R.type === 'penalty') { if (u && u.ab.pens >= 66) return u; return mates.filter(p => !p.gk).sort((a, c) => c.ab.pens + c.ab.shoot - a.ab.pens - a.ab.shoot)[0]; }
    if (R.type === 'freekick' || R.type === 'corner') { const k = R.type === 'corner' ? 'cross' : 'fk'; if (u && u.ab[k] >= 70) return u; if (R.type === 'freekick') { const near = mates.filter(p => !p.gk).sort((a, c) => dist(a, R) - dist(c, R))[0]; if (Math.abs(attackX(m, R.side) - R.x) > 34) return near; } return mates.filter(p => !p.gk).sort((a, c) => c.ab[k] - a.ab[k])[0]; }
    // throw-in: the nearest outfield player
    return mates.filter(p => !p.gk).sort((a, c) => dist(a, R) - dist(c, R))[0];
  }
  function aiRestart(m, tk, R) {
    const gx = attackX(m, tk.side), dd = Math.hypot(gx - R.x, CY - R.y);
    if (R.type === 'penalty') { doShot(m, tk, 0.55 + rng() * 0.35, chance(0.5) ? -0.85 : 0.85, 'pen'); return; }
    // fair play: the ball was put out for an injured player, so the throw goes back to them
    if (R.giveBack != null && R.giveBack !== tk.side) { const q = team(m, R.giveBack).filter(p => !p.gk && !p.off).sort((a, c) => a.depth - c.depth)[0]; if (q) { banner(m, 'FAIR PLAY', 1.2, 'Ball given back'); kick(m, tk, q.x, q.y, 15, 4, 'pass'); m.ball.pass = null; tk.anim = 'throw'; tk.animT = 0.4; return; } }
    if (R.type === 'freekick' && !R.indirect && dd < 30 && Math.abs(R.y - CY) < 18 && chance(0.6)) { doShot(m, tk, 0.6 + rng() * 0.3, (rng() - 0.5) * 1.8, 'fk'); return; }
    if (R.type === 'corner') {
      const tgts = team(m, tk.side).filter(p => !p.gk && Math.abs(p.x - gx) < 14);
      const q = tgts.length ? pick(tgts) : null;
      if (q) { doPass(m, tk, q, false, true); return; }
    }
    if (R.type === 'goalkick' && chance(0.6)) { const q = team(m, tk.side).filter(p => !p.gk && p.depth > 0.4).sort(() => rng() - 0.5)[0]; if (q) { doPass(m, tk, q, false, true); return; } }
    const t = passTarget(m, tk, 0, 0, false);
    if (t) doPass(m, tk, t.q, false, R.type === 'throw' ? false : undefined);
    else kick(m, tk, tk.x + m.dir[tk.side] * 20, CY, 14, 6, 'pass');
    if (R.type === 'throw') { tk.anim = 'throw'; tk.animT = 0.4; }
  }

  // ---- movement ----
  function moveTo(m, p, tx, ty, dt, effort) {
    const dx = tx - p.x, dy = ty - p.y, dd = Math.hypot(dx, dy);
    const ef = effort || 0.8, tp = TP();
    // off the ball players jog into shape; chasing, pressing and runs keep their full effort
    let vmax = p.top * (ef > 0.95 ? ef * (0.88 + 0.12 * tp) : ef * tp) * (0.72 + 0.28 * p.stam) * (p.limp ? 0.4 : 1) * (m.weather.k === 'snow' ? 0.92 : 1);
    if (dd < 0.15) vmax = 0;
    else if (dd < 2.5) vmax *= dd / 2.5;
    steer(p, dx / (dd || 1) * vmax, dy / (dd || 1) * vmax, dt);
  }
  function steer(p, wvx, wvy, dt) {
    const ax = wvx - p.vx, ay = wvy - p.vy, a = Math.hypot(ax, ay), lim = p.accel * dt;
    if (a > lim) { p.vx += ax / a * lim; p.vy += ay / a * lim; } else { p.vx = wvx; p.vy = wvy; }
  }

  // ---- AI ----
  function aiPlayer(m, p, dt) {
    const b = m.ball, d = m.dir[p.side];
    if (p.prep && b.owner !== p) p.prep = null;
    if (p.stun > 0) { p.stun -= dt; steer(p, 0, 0, dt); return; }
    if (p.slideT > 0) { p.slideT -= dt; p.vx *= 1 - dt * 2.5; p.vy *= 1 - dt * 2.5; return; }
    if (b.owner === p) return aiCarrier(m, p, dt);
    if (p.gk) return aiKeeper(m, p, dt);
    const ps = possSide(m);
    const free = !b.owner;
    // the nearest one or two to a loose ball go for it
    if (free && m.phase === 'play') {
      const tt = 0.45, px = b.x + b.vx * tt, py = b.y + b.vy * tt;
      const mates = team(m, p.side).filter(q => !q.gk && q !== m.ctrlHuman);
      const rank = mates.map(q => ({ q, d: Math.hypot(q.x - px, q.y - py) })).sort((a, c) => a.d - c.d);
      const intended = b.pass && b.pass.to === p;
      if (intended || rank[0] && rank[0].q === p || (rank[1] && rank[1].q === p && possSide(m) !== p.side)) {
        moveTo(m, p, intended ? b.x + b.vx * 0.3 : px, intended ? b.y + b.vy * 0.3 : py, dt, 1.05); p.sprint = !intended; return;
      }
    }
    if (b.shot && !b.shot.resolved && !b.owner && b.shot.side !== p.side && m.t - b.shot.t < 1) {
      const fx = b.x + b.vx * 0.6, fy = b.y + b.vy * 0.6, sd = segDist(p, b, { x: fx, y: fy });
      if (sd < 2.2 && dist(p, b) < 11) { const vx = fx - b.x, vy = fy - b.y, l2 = vx * vx + vy * vy || 1, t = clamp(((p.x - b.x) * vx + (p.y - b.y) * vy) / l2, 0, 1); moveTo(m, p, b.x + vx * t, b.y + vy * t, dt, 1.1); p.anim = 'block'; p.animT = 0.3; p.faceTo = { x: b.x, y: b.y }; return; }
    }
    if (p.run > 0) { p.run -= dt; moveTo(m, p, p.tx, p.ty, dt, 1.1); p.sprint = true; return; }
    p.sprint = false;
    // defending: press the carrier, cover, keep shape
    if (b.owner && b.owner.side !== p.side) {
      const mates = team(m, p.side).filter(q => !q.gk && q !== m.ctrlHuman).map(q => ({ q, d: dist(q, b.owner) })).sort((a, c) => a.d - c.d);
      const press = (m.sides[p.side].tac || {}).press;
      const n = press === 'High' ? 2 : 1;
      const ix = mates.findIndex(x => x.q === p);
      if (ix >= 0 && ix < n || (p.beef && b.owner.card.user && dist(p, b.owner) < 9 && ix < n + 1)) {
        const o = b.owner, gx = ownX(m, p.side);
        const grudge = p.beef && o.card.user ? 1 + p.beef / 60 : 1, lead = ix === 0 || grudge > 1;
        // stand between carrier and goal, then close in
        const ang = Math.atan2(CY - o.y, gx - o.x);
        const tx = lead ? o.x + Math.cos(ang) * 1.0 : o.x + Math.cos(ang) * 5, ty = lead ? o.y + Math.sin(ang) * 1.0 : o.y + Math.sin(ang) * 5;
        moveTo(m, p, tx, ty, dt, lead ? 1 : 0.85);
        p.sprint = lead && dist(p, o) > 4;
        if (lead && dist(p, o) < 4.5) { p.faceTo = { x: o.x, y: o.y }; p.jockey = dist(p, o) < 2.6; }
        if (grudge > 1 && !p.talked && dist(p, o) < 4) { p.talked = true; say(m, p, pick(['Not today.', 'Remember me?', 'You\u2019re finished.', 'Too slow!', 'Come on then!']), 1.6); }
        // beaten on a counter: a cynical pull to stop it
        if (lead && !p.yellow && p.cool <= 0 && dist(p, o) < 1.6 && (o.x - p.x) * m.dir[o.side] > 0.3 && Math.hypot(o.vx, o.vy) > o.top * 0.6 && (o.x - ownX(m, o.side)) * m.dir[o.side] > LEN * 0.4 && chance(dt * 0.05 * p.ab.aggr / 70)) { tacticalFoul(m, p); return; }
        if (lead && p.cool <= 0 && dist(p, o) < 1.5 && chance(dt * (0.55 + p.ab.aggr / 160) * grudge)) tryTackle(m, p, false);
        else if (lead && p.cool <= 0 && dist(p, o) < 2.4 && dist(p, o) > 1.4 && chance(dt * 0.25 * (p.ab.aggr / 60) * grudge)) tryTackle(m, p, true);
        return;
      }
      // mark the nearest attacker in my zone
      const bp = basePos(m, p);
      const att = team(m, 1 - p.side).filter(o => !o.gk).map(o => ({ o, d: Math.hypot(o.x - bp.x, o.y - bp.y) })).sort((a, c) => a.d - c.d)[0];
      if (att && att.d < 10) { const gx = ownX(m, p.side); const tx = att.o.x + (gx - att.o.x) * 0.08, ty = att.o.y + (CY - att.o.y) * 0.08; moveTo(m, p, (tx + bp.x) / 2, (ty + bp.y) / 2, dt, 0.85); return; }
      moveTo(m, p, bp.x, bp.y, dt, 0.75); return;
    }
    // attacking support
    const bp = basePos(m, p);
    let tx = bp.x, ty = bp.y;
    if (b.owner && b.owner.side === p.side) {
      // forwards look for runs in behind
      if ((p.role === 'ST' || p.role === 'CF' || p.role === 'LW' || p.role === 'RW') && chance(dt * 0.15)) { const line = offsideLine(m, p.side); p.run = 1.6; p.tx = clamp(line + d * 9, 2, LEN - 2); p.ty = clamp(p.y + (CY - p.y) * 0.3, 4, WID - 4); }
      // get free of markers
      const near = team(m, 1 - p.side).map(o => ({ o, d: dist(o, p) })).sort((a, c) => a.d - c.d)[0];
      if (near && near.d < 3) { tx += (p.x - near.o.x) * 0.8; ty += (p.y - near.o.y) * 0.8; }
    }
    moveTo(m, p, tx, ty, dt, 0.7);
  }
  function aiCarrier(m, p, dt) {
    const b = m.ball, d = m.dir[p.side], gx = attackX(m, p.side);
    if (p.gk) { m.gkHold -= dt; steer(p, 0, 0, dt); if (m.gkHold > 0) return; const t = passTarget(m, p, 0, 0, false); if (t && t.q.depth < 0.5 && chance(0.6)) doPass(m, p, t.q, false, false); else { const q = team(m, p.side).filter(x => x.depth > 0.4).sort(() => rng() - 0.5)[0]; if (q) doPass(m, p, q, false, true); else kick(m, p, p.x + d * 40, CY, 20, 9, 'pass'); } return; }
    if (m.kickOut && m.kickOut.side === p.side && !p.gk) { const ty = p.y < CY ? -6 : WID + 6; kick(m, p, p.x + m.dir[p.side] * 4, ty, 14, 1, 'pass'); m.ball.pass = null; say(m, p, 'Man down!', 1.2); return; }
    if (p.skill && stepSkill(m, p, dt)) return;
    // the wind-up before a strike: he plants, draws the leg back, then hits it (a defender can still nip in)
    if (p.prep) { p.prep.t -= dt; steer(p, p.vx * 0.4, p.vy * 0.4, dt * 2); p.anim = 'windup'; p.animT = 0.05; if (p.prep.t <= 0) { const f = p.prep.f; p.prep = null; f(); } return; }
    const dg = Math.hypot(gx - p.x, CY - p.y);
    const opp = team(m, 1 - p.side), nearO = opp.map(o => ({ o, d: dist(o, p) })).sort((a, c) => a.d - c.d)[0];
    p.think -= dt;
    // drive: toward goal, around the nearest opponent
    let ax = gx - p.x, ay = (CY - p.y) * (dg < 30 ? 1 : 0.4); const al = Math.hypot(ax, ay) || 1; ax /= al; ay /= al;
    if (nearO && nearO.d < 4) { const ox = p.x - nearO.o.x, oy = p.y - nearO.o.y, ol = Math.hypot(ox, oy) || 1; ax += ox / ol * 0.9; ay += oy / ol * 0.9; }
    if (p.y < 4) ay += 0.6; if (p.y > WID - 4) ay -= 0.6;
    const n = Math.hypot(ax, ay) || 1;
    const sp = p.top * (nearO && nearO.d < 6 ? 0.85 : 0.7 * TP()) * (0.72 + 0.28 * p.stam);
    steer(p, ax / n * sp, ay / n * sp, dt); p.face = Math.atan2(p.vy, p.vx);
    if (p.think > 0) return;
    p.think = (0.25 + rng() * 0.25) * (1 + (1 - TP()) * 2.5);
    const press = nearO ? nearO.d : 9;
    const xg = xgOf(m, p, p.x, p.y);
    // a skill to beat the man in front
    const ahead = nearO && nearO.d < 2.4 && !nearO.o.gk && (nearO.o.x - p.x) * Math.cos(p.face) + (nearO.o.y - p.y) * Math.sin(p.face) > 0;
    if (ahead && p.ab.drib > 55 && chance((p.ab.drib - 52) / 150 * T.aiSkill)) { const r0 = rng(), f = p.face, s0 = rng() < 0.5 ? 1 : -1; const dx = r0 < 0.4 ? -Math.sin(f) * s0 : r0 < 0.6 ? Math.cos(f) : r0 < 0.8 ? -Math.cos(f) : 0, dy = r0 < 0.4 ? Math.cos(f) * s0 : r0 < 0.6 ? Math.sin(f) : r0 < 0.8 ? -Math.sin(f) : 0; if (doSkill(m, p, skillFor(m, p, dx, dy, rng() < 0.4, false), dx, dy)) return; }
    // shoot (a chip when the keeper is off his line)
    const gkO = opp.find(o => o.gk), gkOff = gkO && Math.abs(gkO.x - gx) > 6 && dg < 26 && dg > 12;
    if ((dg < 30 && xg > 0.022 && chance((0.12 + xg * 2.6) * (1 - 0.45 * BU()))) || (dg < 13 && chance(0.75))) { const pw = 0.45 + rng() * 0.45, aim = (rng() - 0.5) * (0.55 + p.ab.shoot / 110), chip = gkOff && chance(0.35); p.prep = { t: pw > 0.8 ? 0.17 : 0.11, f: () => doShot(m, p, pw, aim, chip ? 'chip' : 'open') }; return; }
    // cross from wide in the final third
    if (Math.abs(p.y - CY) > 17 && Math.abs(gx - p.x) < 22 && chance(0.45)) { const tg = team(m, p.side).filter(q => q !== p && !q.gk && Math.abs(q.x - gx) < 16 && Math.abs(q.y - CY) < 12); if (tg.length) { const q = pick(tg); p.prep = { t: 0.12, f: () => doPass(m, p, q, false, true) }; return; } }
    // pass when pressed or when a better option exists
    const t = passTarget(m, p, 0, 0, false);
    const tt = chance(0.25) ? passTarget(m, p, d, 0, true) : null;
    if (tt && tt.sc > 14 && tt.q.depth > 0.55) { doPass(m, p, tt.q, true); return; }
    if (t && ((press < 2.6 && t.sc > 8) || t.sc > 27 + (dg < 30 ? 6 : 0) || chance(0.07))) { doPass(m, p, t.q, false); return; }
    // patient build-up: unpressed in his own half he keeps it moving instead of running into trouble
    if (t && press > 4.5 && (p.x - ownX(m, p.side)) * d < LEN * 0.5 && chance(BU() * 0.3)) { doPass(m, p, t.q, false); return; }
  }
  function aiKeeper(m, p, dt) {
    const b = m.ball, gx = ownX(m, p.side), d = m.dir[p.side];
    // a cross dropping into the box: come and claim it (catch it if he can, punch it if not)
    if (p.claim && (b.owner || b.shot || !b.pass || b.z < 0.9 && b.vz < 0)) p.claim = false;
    if (!b.owner && !b.shot && b.z > 0.9 && b.pass && b.pass.by.side !== p.side) {
      // where it comes down to catching height; once he decides to come, he commits
      const g = 9.81, disc = b.vz * b.vz + 2 * g * (b.z - 1.2), tl = disc > 0 ? (b.vz + Math.sqrt(disc)) / g : -1, lx = b.x + b.vx * tl, ly = b.y + b.vy * tl;
      if (tl > 0 && Math.abs(lx - gx) < 7 && Math.abs(ly - CY) < 10 && (p.claim || Math.hypot(lx - p.x, ly - p.y) / (p.top * 0.95) < tl + 0.25)) {
        moveTo(m, p, lx, ly, dt, 1.15); p.claim = true;
        if (dist(p, b) < 1.4 && b.z < 3.1 && b.z > 0.9) {
          if (chance(0.5 + p.ab.hand / 220)) { take(m, p); m.gkHold = 1.4 + rng(); p.anim = 'claim'; p.animT = 0.6; m.sound('catch'); say(m, p, pick(['Keeper\u2019s!', 'Mine!', 'Away!']), 1); }
          else { b.vx = -(b.vx) * 0.2 + d * (9 + rng() * 5); b.vy = (rng() - 0.5) * 10; b.vz = 4 + rng() * 2; b.last = p; b.lastSide = p.side; b.kickT = m.t; b.pass = null; p.anim = 'punch'; p.animT = 0.5; m.sound('save'); }
        }
        return;
      }
    }
    // a shot or ball heading for goal: get across and dive
    const toward = b.owner == null && (gx === 0 ? b.vx < -4 : b.vx > 4);
    if (toward) {
      const tcross = (gx - b.x) / (b.vx || 1e-6);
      if (tcross > 0 && tcross < 2.2) {
        const yc = b.y + b.vy * tcross, zc = Math.max(0, b.z + b.vz * tcross - 4.9 * tcross * tcross);
        if (Math.abs(yc - CY) < POST + 1.2) {
          const react = 0.32 - p.ab.gk / 420;
          if (m.t - b.kickT > react) {
            const lineX = p.x; const tl = Math.max(0.02, (lineX - b.x) / (b.vx || 1e-6));
            const yAt = b.y + b.vy * tl;
            const need = yAt - p.y;
            const dive = Math.abs(need) > 1.1;
            const sp = dive ? 6.5 + p.ab.gk / 40 : p.top;
            steer(p, 0, Math.sign(need) * Math.min(sp, Math.abs(need) / Math.max(tl, 0.05)), dt * (dive ? 4 : 1));
            if (dive && p.anim !== 'dive') { p.anim = 'dive'; p.animT = 0.8; p.diveDir = Math.sign(need); p.diveZ = zc; }
            // the save
            const reach = (dive ? 1.35 : 0.95) + p.ab.gk / 200;
            const bz = b.z;
            if (Math.abs(b.x - p.x) < 0.9 + Math.abs(b.vx) * dt && Math.abs(b.y - p.y) < reach && bz < 2.5 && b.shot && !b.shot.resolved) { // swept: a fast shot cannot skip past him between steps
              const sp2 = Math.hypot(b.vx, b.vy);
              const place = Math.abs(b.y - CY) > POST * 0.5 ? Math.max(0, (b.shot.aim || 0) - 0.6) / 0.4 : 0; // a shot aimed and tucked inside the post is hard to keep out
              const stop = clamp(T.keeperBase + (p.ab.gk - 60) / 110 - (sp2 - 18) / 30 - (Math.abs(b.y - p.y) / reach) * 0.3 - place * place * T.placedShot, 0.1, 0.92);
              if (chance(stop)) {
                const catchIt = sp2 < 17 + p.ab.hand / 12 && chance(0.4 + p.ab.hand / 200);
                noteShotEnd(m, 'save', p);
                if (catchIt) { take(m, p); m.gkHold = 1.6 + rng(); p.anim = 'catch'; p.animT = 0.8; m.sound('catch'); }
                else { b.vx = -b.vx * 0.35 + (rng() - 0.5) * 4; b.vy = (b.y > p.y ? 1 : -1) * (4 + rng() * 6); b.vz = 1 + rng() * 2; b.last = p; b.lastSide = p.side; p.anim = chance(0.4) && bz > 1.4 ? 'punch' : 'dive'; p.animT = 0.6; m.sound('save'); }
              }
            }
            return;
          }
        }
      }
    }
    p.claim = false;
    p.ready = !!(b.owner && b.owner.side !== p.side && Math.abs(b.x - gx) < 34);
    // loose ball in the six-yard box: come and claim it
    if (!b.owner && Math.abs(b.x - gx) < 6 && Math.abs(b.y - CY) < 9 && b.z < 2.6 && Math.hypot(b.vx, b.vy) < 12) { moveTo(m, p, b.x, b.y, dt, 1.1); if (dist(p, b) < 1.1) { take(m, p); m.gkHold = 1.2 + rng(); p.anim = 'catch'; p.animT = 0.6; } return; }
    // narrow the angle
    const ang = Math.atan2(b.y - CY, b.x - gx), bd = Math.hypot(b.x - gx, b.y - CY);
    const off = clamp(0.8 + bd * 0.06, 0.8, 5);
    const tx = gx + Math.cos(ang) * off, ty = CY + clamp(Math.sin(ang) * off, -POST + 0.4, POST - 0.4);
    moveTo(m, p, tx, ty, dt, 0.8);
    if (dist(p, b) > 30 && chance(dt * 0.05)) say(m, p, pick(['Push up!', 'Squeeze!', 'Talk to me!', 'Keep shape!']), 1.4);
  }

  // ---- the user's controls ----
  function userPass(m, p, inp, through, loft) {
    const ax = inp.mx, ay = inp.my;
    const t = passTarget(m, p, ax || Math.cos(p.face), ay || Math.sin(p.face), through) || passTarget(m, p, 0, 0, through);
    if (t) doPass(m, p, t.q, through, loft);
    else { const a = Math.atan2(ay || Math.sin(p.face), ax || Math.cos(p.face)); kick(m, p, p.x + Math.cos(a) * 18, p.y + Math.sin(a) * 18, 15, loft ? 6 : 0, 'pass'); m.rec.passes[p.side]++; if (p.card.user) m.U.passes++; }
  }
  function userControl(m, p, inp, dt) {
    const b = m.ball;
    if (p.stun > 0) { p.stun -= dt; steer(p, 0, 0, dt); return; }
    if (p.slideT > 0) { p.slideT -= dt; p.vx *= 1 - dt * 2.5; p.vy *= 1 - dt * 2.5; return; }
    if (p.skill && stepSkill(m, p, dt)) return;
    if (inp.dive && !p.gk && p.cool <= 0 && m.phase === 'play') { dive(m, p); return; }
    if (inp.foul && !p.gk && p.cool <= 0 && b.owner && b.owner.side !== p.side) { if (!tacticalFoul(m, p)) say(m, p, 'Too far!', 0.8); return; }
    const mag = Math.min(1, Math.hypot(inp.mx, inp.my));
    p.sprint = inp.sprint && mag > 0.2 && p.stam > 0.05;
    const top = p.top * (p.sprint ? 1.12 : 0.86 * (0.9 + 0.1 * TP())) * (0.72 + 0.28 * p.stam) * (p.limp ? 0.4 : 1) * (b.owner === p ? 0.93 : 1);
    if (mag > 0.05) { steer(p, inp.mx / Math.max(mag, 1e-6) * top * mag, inp.my / Math.max(mag, 1e-6) * top * mag, dt); m.idle = 0; }
    else { m.idle += dt; if (m.idle > 2.5 && b.owner !== p && m.assist) { const bp = p.gk ? null : basePos(m, p); if (bp) moveTo(m, p, bp.x, bp.y, dt, 0.7); else aiKeeper(m, p, dt); } else steer(p, 0, 0, dt); }
    if (b.owner === p) {
      if (p.gk && m.gkHold > 0) m.gkHold = Math.max(m.gkHold - dt, 0.01);
      if (inp.skill && !p.gk) doSkill(m, p, skillFor(m, p, inp.mx, inp.my, inp.sprint, inp.fake), inp.mx, inp.my);
      else if (inp.shotRelease != null) doShot(m, p, inp.shotRelease, Math.abs(inp.my) > 0.2 ? inp.my : (rng() - 0.5) * 1.2, inp.chip ? 'chip' : 'open');
      else if (inp.pass) userPass(m, p, inp, false, false);
      else if (inp.through) userPass(m, p, inp, true, false);
      else if (inp.tackle) { // knock it past and burst
        const a = mag > 0.1 ? Math.atan2(inp.my, inp.mx) : p.face; kick(m, p, p.x + Math.cos(a) * 6, p.y + Math.sin(a) * 6, 8.5, 0, 'pass', 'knock'); m.ball.pass = null; p.cool = 0.1; p.burst = 0.6;
      }
      return;
    }
    // off the ball: defending at walking pace he turns to face the carrier (jockeying, backpedalling)
    if (b.owner && b.owner.side !== p.side && !p.sprint && dist(p, b.owner) < 5 && !p.gk) { p.faceTo = { x: b.owner.x, y: b.owner.y }; p.jockey = dist(p, b.owner) < 2.6; }
    if (inp.pass && possSide(m) === p.side) { p.callT = m.t; say(m, p, pick(['Here!', 'Pass!', 'Yes!', 'On me!']), 1.1); const c = b.owner; if (c && !c.card.user && c.side === p.side) c.think = Math.min(c.think, 0.05); }
    if (inp.through && possSide(m) === p.side) { p.callT = m.t; say(m, p, 'In behind!', 1.1); const c = b.owner; if (c && c.side === p.side && !c.card.user) { if (c.think > 0) c.think = 0; if (chance(0.75)) { doPass(m, c, p, true); } } }
    if (inp.pass && possSide(m) !== p.side) { const mates = team(m, p.side).filter(q => q !== p && !q.gk && b.owner).sort((a, c) => dist(a, b.owner) - dist(c, b.owner)); if (mates[0]) { mates[0].run = 1.2; mates[0].tx = b.owner.x; mates[0].ty = b.owner.y; say(m, p, 'Press!', 1); } }
    if (inp.shotHeld && !b.owner) p.wantFirstTime = m.t;
    if (inp.tackle && p.cool <= 0) tryTackle(m, p, p.sprint || mag > 0.8 && dist(p, b) > 1.6);
  }

  // ---- step ----
  function step(m, dt, inp) {
    if (m.over) return;
    m.t += dt; m.frame++;
    inp = inp || {};
    // clock (runs in play and dead-ball; stops for goal celebrations and the half-time break)
    if (m.phase === 'play' || (m.phase === 'dead' && !(m.restart && m.restart.type === 'kickoff'))) m.clock += dt / m.len * 90;
    const H1 = 45 + m.added[0], H2 = 90 + m.added[1];
    if (m.half === 1 && m.clock >= 44.5 && !m.added[0]) { m.added[0] = clamp(Math.round(1 + m.stoppage * 0.8 + rng()), 1, 6); m.stoppage = 0; banner(m, `+${m.added[0]}`, 1.6, 'Added time'); }
    if (m.half === 2 && m.clock >= 89.5 && !m.added[1]) { m.added[1] = clamp(Math.round(2 + m.stoppage * 0.8 + rng() * 2), 2, 8); banner(m, `+${m.added[1]}`, 1.6, 'Added time'); }
    if ((m.half === 1 && m.clock >= H1) || (m.half === 2 && m.clock >= H2) || (m.half === 3 && m.clock >= 105) || (m.half === 4 && m.clock >= 120)) {
      if (m.phase === 'play' && m.ball.shot && !m.ball.shot.resolved && m.t - m.ball.shot.t < 2) { /* let the shot finish */ }
      else return endHalf(m);
    }
    // timers
    m.players.forEach(p => { p.cool = Math.max(0, p.cool - dt); p.animT = Math.max(0, p.animT - dt); p.burst = Math.max(0, (p.burst || 0) - dt); p.skillCool = Math.max(0, (p.skillCool || 0) - dt); p.bumpT = Math.max(0, (p.bumpT || 0) - dt); });
    m.bubbles.forEach(b => b.t -= dt); m.bubbles = m.bubbles.filter(b => b.t > 0);
    m.fx.forEach(f => f.t -= dt); m.fx = m.fx.filter(f => f.t > 0);
    if (m.banner) { m.banner.t -= dt; if (m.banner.t <= 0) m.banner = null; }
    ['cardShow', 'flag', 'subBoard', 'varCheck'].forEach(k => { if (m[k]) { m[k].t -= dt; if (m[k].t <= 0) m[k] = null; } });
    // the controlled player
    const ctrl = m.ctrl && !m.ctrl.off ? m.ctrl : null;
    m.ctrlHuman = ctrl;
    if (m.mode === 'team' && ctrl && m.ball.owner && m.ball.owner.side === ctrl.side && m.ball.owner !== ctrl) m.ctrl = m.ball.owner;
    if (m.phase === 'goal') {
      m.phaseT -= dt;
      const cel = m.celebrate;
      m.players.forEach(p => { if (p.off) return; if (cel && cel.p && p === cel.p) { const cx = cel.p.x < LEN / 2 ? 2 : LEN - 2, cy = cel.p.y < CY ? 2 : WID - 2; moveTo(m, p, cx, cy, dt, 0.9); } else if (cel && cel.p && p.side === cel.side) moveTo(m, p, cel.p.x + (hash(p.id) - 0.5) * 4, cel.p.y + (hash(p.id + 'q') - 0.5) * 4, dt, 0.8); else steer(p, 0, 0, dt); integrate(m, p, dt); });
      stepBall(m, dt); m.ball.x = clamp(m.ball.x, -1.9, LEN + 1.9); m.ball.y = clamp(m.ball.y, CY - POST + 0.2, CY + POST - 0.2);
      if (m.phaseT <= 0) kickoff(m, 1 - cel.side);
      return;
    }
    if (m.phase === 'dead') { restartStep(m, dt, ctrl && m.restart && (m.restart.taker === ctrl) ? inp : null); m.players.forEach(p => integrate(m, p, dt)); return; }
    // play
    const b = m.ball;
    m.players.forEach(p => {
      if (p.off) { if (p.leaving) { if (p.stretcher) { p.anim = 'down'; p.animT = 0.3; } moveTo(m, p, LEN / 2, WID + 3, dt, 0.5); integrate(m, p, dt); } return; }
      if (p.hurt) { p.anim = 'down'; p.animT = 0.3; p.stun = Math.max(p.stun, 0.3); steer(p, 0, 0, dt); return; }
      if (p === ctrl) userControl(m, p, inp, dt); else aiPlayer(m, p, dt);
    });
    // the first-time shot: the user asked for it and the ball is arriving
    if (ctrl && !b.owner && m.t - ctrl.wantFirstTime < 1.2 && dist(ctrl, b) < 1.3 && ctrl.cool <= 0 && b.z < 2.2) {
      ctrl.wantFirstTime = -9;
      const z = b.z, slide = ctrl.sprint && z < 0.3 && dist(ctrl, b) > 0.8;
      if (z > 1.0) { take(m, ctrl); doShot(m, ctrl, 0.6, (rng() - 0.5) * 1.4, 'head'); }
      else { ctrl.strikeZ = z; ctrl.sliding = slide; take(m, ctrl); doShot(m, ctrl, 0.75, (rng() - 0.5) * 1.4, 'open'); ctrl.sliding = false; }
    }
    // possession and loose balls
    if (!b.owner) {
      let best = null, bd = 9;
      for (const p of m.players) {
        if (p.off || p.cool > 0 || p.stun > 0) continue;
        if (b.last === p && m.t - b.kickT < 0.3) continue;
        const dd = dist(p, b);
        const reach = p.gk ? (inPenaltyArea(m, p, p.side) ? 1.4 : 0.8) : 0.85;
        const hmax = p.gk && inPenaltyArea(m, p, p.side) ? 2.6 : 1.9;
        // a fast ball can only be cut out from close by, unless it was meant for you
        const meant = b.pass && b.pass.to === p, fast = Math.hypot(b.vx, b.vy) > 12;
        const r2 = fast && !meant && !p.gk ? 0.5 : reach;
        if (dd < r2 && b.z < hmax && dd < bd) { best = p; bd = dd; }
      }
      if (best) {
        const sp = Math.hypot(b.vx, b.vy);
        if (!best.gk && b.z > 0.85 && b.z < 1.75 && sp > 9 && b.lastSide >= 0 && b.lastSide !== best.side && !(b.pass && b.pass.to === best) && chance(T.pitchHandball == null ? 0.12 : T.pitchHandball)) handball(m, best);
        else if (best.gk && inPenaltyArea(m, best, best.side) && b.shot && !b.shot.resolved) { /* keeper handles shots in aiKeeper */ if (best === ctrl) { take(m, best); m.gkHold = 0.6; if (b.shot) noteShotEnd(m, 'save', best); } }
        else if (b.z > 1.1 && !best.gk) {
          // header: towards goal when near it, otherwise a flick on
          const gx = attackX(m, best.side);
          best.anim = 'header'; best.animT = 0.5; best.kickKind = 'header';
          if (Math.abs(gx - best.x) < 16 && Math.abs(best.y - CY) < 12) { take(m, best); doShot(m, best, 0.5 + rng() * 0.3, (rng() - 0.5) * 1.6, 'head'); }
          else { const t = passTarget(m, best, 0, 0, false); b.last = best; b.lastSide = best.side; b.kickT = m.t; best.cool = 0.4; const a = t ? Math.atan2(t.q.y - b.y, t.q.x - b.x) : Math.atan2(CY - b.y, gx - b.x); b.vx = Math.cos(a) * 9; b.vy = Math.sin(a) * 9; b.vz = 2.5; if (b.shot) noteShotEnd(m, 'block'); b.pass = null; m.sound('kick'); }
        } else {
          const ctrlSkill = best.ab.ctrl;
          if (sp > 14 + ctrlSkill / 8 && !chance(ctrlSkill / 140)) { // a heavy touch
            b.vx *= -0.25; b.vy = b.vy * 0.3 + (rng() - 0.5) * 5; b.last = best; b.lastSide = best.side; best.cool = 0.25; b.kickT = m.t;
            if (b.shot && !b.shot.resolved && best.side !== b.shot.side) noteShotEnd(m, 'block');
            if (b.pass && b.pass.to === best && best.side === b.pass.by.side) react(m, b.pass.by, 'head');
          } else take(m, best);
        }
      }
    }
    // shielding: a carrier with an opponent on his back or shoulder holds him off
    if (b.owner && !b.owner.gk) { const o = b.owner, n = nearestOpp(m, o); o.shieldT = Math.max(0, (o.shieldT || 0) - dt); if (n && n.d < 1.5 && (n.o.x - o.x) * Math.cos(o.face) + (n.o.y - o.y) * Math.sin(o.face) < 0.4 * n.d) o.shieldT = 0.3; }
    stepBall(m, dt);
    m.players.forEach(p => { if (!p.off) integrate(m, p, dt); });
    separate(m);
    // possession clock
    const ps = possSide(m); if (ps >= 0) m.rec.poss[ps] += dt;
    // a pass that went to nobody: the passer reacts, the error is noted for the user
    if (b.pass && !b.owner && m.t - b.pass.t > 3.5) { if (b.pass.by.card.user) { /* misplaced */ } b.pass = null; }
    // the keeper may hold the ball in his hands for 8 seconds; longer and the other side gets a corner
    if (b.owner && b.owner.gk && m.gkHold > 0) { m.gkHeld = (m.gkHeld || 0) + dt; if (m.gkHeld > 5 && !m.gkWarned) { m.gkWarned = true; say(m, b.owner, 'Ref: 5, 4, 3...', 1.4); } if (m.gkHeld > 8) { const k = b.owner; m.gkHeld = 0; m.gkWarned = false; m.sound('whistle'); banner(m, 'EIGHT SECONDS', 1.8, 'Corner: ' + k.short + ' held the ball too long'); ev(m, 'corner', 1 - k.side, null); setRestart(m, 'corner', 1 - k.side, ownX(m, k.side), b.y < CY ? 0 : WID); return; } }
    else { m.gkHeld = 0; m.gkWarned = false; }
    // nobody put the ball out for the injured player: the referee stops play
    if (m.kickOut) { m.kickOut.t += dt; if (m.kickOut.t > 7 || !m.treat || m.treat.every(x => x.done)) { const k = m.kickOut; m.kickOut = null; if (m.treat && m.treat.some(x => !x.done)) { m.sound('whistle'); banner(m, 'INJURY', 1.4, 'Dropped ball'); setRestart(m, 'drop', k.side, b.x, b.y); return; } } }
    // a muscle goes now and then, more often late on and when tired
    if (Math.floor(m.clock) !== m.lastPullM) { m.lastPullM = Math.floor(m.clock); const pool = m.players.filter(q => !q.off && !q.gk && !q.card.user && !q.hurt && !q.limp && q.sprint); if (pool.length && chance(0.0025 * injMul() * (m.clock > 70 ? 1.6 : 1))) injure(m, pick(pool), chance(0.6) ? 'muscle' : 'knock'); }
    // injuries waiting for a substitution
    if (m.injSub) m.injSub.forEach(x => { x.t -= dt; if (x.t <= 0 && !x.done) { x.done = true; const c = m.bench[x.p.side].find(c2 => !c2.user && (c2.pos === 'GK') === x.p.gk); if (c) { const sd = x.p.side, was = m.subs[sd]; if (x.head) m.subs[sd] = Math.min(was, 4); const ok = substitute(m, x.p, c); if (x.head) { m.subs[sd] = was; if (ok) banner(m, 'CONCUSSION SUB', 1.6, 'An extra substitute for ' + x.p.short); } } else if (x.p.card.user) { x.p.off = true; x.p.leaving = true; m.U.off = minute(m); } } });
    // user injury risk: once a game minute, as in the career's engine
    if (m.user && !m.user.off && !m.user.limp && Math.floor(m.clock) !== m.lastInjM) { m.lastInjM = Math.floor(m.clock); if (chance(Player.matchInjuryRisk(1) * 0.9 * injMul())) injure(m, m.user, chance(0.35) ? 'knock' : chance(0.85) ? 'muscle' : 'serious'); }
    // AI substitutions: tired players, from 58 minutes
    if (m.clock > 58 && Math.floor(m.clock) % 9 === 0 && m.lastSubM !== Math.floor(m.clock)) { m.lastSubM = Math.floor(m.clock); [0, 1].forEach(s => aiSub(m, s)); }
    // the user on the bench comes on at his minute
    if (m.pendingSub && m.clock >= m.pendingSub && !m.user && m.phase !== 'goal') {
      m.pendingSub = 0;
      const card = m.bench[m.userSide].find(c => c.user);
      const outs = team(m, m.userSide).filter(p => !p.gk && !p.card.user).sort((a, c) => (a.stam - c.stam) || (a.card.ca - c.card.ca));
      const out = outs.find(p => Data.POS_GROUP[p.role] === Data.POS_GROUP[S.user.pos]) || outs[0];
      if (card && out) substitute(m, out, card);
    }
    // VAR: an offside the linesman missed is checked when the move ends in a goal (handled in goal())
    if (m.missedOffside && m.t - m.missedOffside.t > 12) m.missedOffside = null;
  }
  /** Switch: take over the team-mate nearest the ball (then the next nearest); 'me' gives you back your own player. */
  function switchCtrl(m, to) {
    if (m.userSide < 0) return null;
    if (to === 'me') { m.mode = 'me'; m.ctrl = m.user && !m.user.off ? m.user : null; return m.ctrl; }
    const b = m.ball, mates = team(m, m.userSide).filter(p => !p.gk || m.ctrl === p).sort((a, c) => dist(a, b) - dist(c, b));
    if (!mates.length) return null;
    m.mode = 'team';
    const cur = m.ctrl && !m.ctrl.off ? m.ctrl : null;
    const nxt = cur && mates[0] === cur ? mates[1] || cur : mates[0];
    if (cur && b.owner === cur) return cur; // never switch away from the ball carrier
    m.ctrl = nxt; return nxt;
  }
  function aiSub(m, s) {
    if (m.subs[s] >= 5 || !m.bench[s].length) return;
    const tired = team(m, s).filter(p => !p.gk && !p.card.user && p.stam < 0.62).sort((a, c) => a.stam - c.stam)[0];
    if (!tired || !chance(0.6)) return;
    const c = m.bench[s].filter(x => !x.user && x.pos !== 'GK').sort((a, c2) => (Data.POS_GROUP[c2.pos] === Data.POS_GROUP[tired.role]) - (Data.POS_GROUP[a.pos] === Data.POS_GROUP[tired.role]) || c2.ca - a.ca)[0];
    if (c) substitute(m, tired, c);
  }
  /** Locomotion animations: chosen every step from speed, acceleration, turning and what the player is looking at. */
  const LOCO = ['run', 'idle', 'walk', 'sprint', 'accel', 'backpedal', 'sidestep', 'jockey', 'shield'];
  /** What a finished animation flows into (get up after going down, land after a header). */
  const THEN = { fall: ['getup', 0.45], down: ['getup', 0.4], dive: ['getup', 0.42], header: ['land', 0.12], slide: ['getup', 0.3] };
  function integrate(m, p, dt) {
    const sp = Math.hypot(p.vx, p.vy);
    p.x = clamp(p.x + p.vx * dt, -3, LEN + 3); p.y = clamp(p.y + p.vy * dt, -2.5, WID + 2.5);
    const f0 = p.face;
    if (p.faceTo) { p.face = Math.atan2(p.faceTo.y - p.y, p.faceTo.x - p.x); }
    else if (sp > 0.4) p.face = Math.atan2(p.vy, p.vx);
    // stamina: sprinting drains, walking recovers a little; it shapes top speed late on
    const k = p.sprint ? 3.4 : sp > 3 ? 1 : sp > 1 ? 0.3 : -0.7;
    p.stam = clamp(p.stam - 0.5 / m.len * k * (1.4 - p.ab.stamina / 100) * dt, 0, 1);
    // smoothed acceleration and turn rate drive the transitions
    const acc = (sp - (p.spPrev || 0)) / Math.max(dt, 1e-4); p.spPrev = sp;
    p.accS = (p.accS || 0) * 0.8 + acc * 0.2;
    let dA = p.face - f0; while (dA > Math.PI) dA -= 2 * Math.PI; while (dA < -Math.PI) dA += 2 * Math.PI;
    p.turnS = (p.turnS || 0) * 0.75 + Math.abs(dA) / Math.max(dt, 1e-4) * 0.25;
    if (p.animT <= 0 && THEN[p.anim] && !p.off) { const [n, t] = THEN[p.anim]; p.anim = n; p.animT = t; }
    else if (p.animT <= 0 || LOCO.includes(p.anim)) {
      let a = sp > 5.5 ? 'sprint' : sp > 2.2 ? 'run' : sp > 0.5 ? 'walk' : 'idle';
      const own = m.ball.owner === p;
      if (p.faceTo && sp > 0.4) { const c = Math.cos(Math.atan2(p.vy, p.vx) - p.face); a = c < -0.4 ? 'backpedal' : c < 0.45 ? 'sidestep' : sp < 3 ? 'jockey' : a; }
      else if (p.faceTo && p.jockey) a = 'jockey';
      else if (own && p.shieldT > 0 && sp < 3.5) a = 'shield';
      else if (p.accS < -11 && p.spPrev > 3 && (p.anim === 'run' || p.anim === 'sprint' || p.anim === 'accel') && m.phase === 'play') { a = 'skid'; p.animT = 0.24; }
      else if (p.turnS > 4.5 && sp > 3.2 && !p.faceTo) { a = 'turn'; p.animT = 0.14; p.turnDir = Math.sign(dA) || 1; }
      else if (p.accS > 3.5 && sp > 1.6 && sp < p.top * 0.85) a = 'accel';
      p.anim = a;
    }
    p.faceTo = null; p.jockey = false;
    p.animPh = (p.animPh || 0) + sp * dt * 1.5 * (0.9 + hash(p.id + 'cad') * 0.22);
  }
  /** Bodies do not overlap: players closer than 0.7 m are pushed apart. */
  function separate(m) {
    const ps = m.players.filter(p => !p.off), b = m.ball;
    for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
      const a = ps[i], c = ps[j], dx = c.x - a.x, dy = c.y - a.y, d2 = dx * dx + dy * dy;
      if (d2 >= 0.49 || d2 <= 1e-6) continue;
      const d = Math.sqrt(d2);
      // the stronger, heavier player gives less ground
      const wa = a.ab.str + a.ab.height / 4, wc = c.ab.str + c.ab.height / 4, fa = wc / (wa + wc), fc = wa / (wa + wc);
      const push = 0.7 - d;
      a.x -= dx / d * push * fa; a.y -= dy / d * push * fa; c.x += dx / d * push * fc; c.y += dy / d * push * fc;
      if (a.side === c.side || a.gk || c.gk || m.phase !== 'play') continue;
      // a real collision: shoulder to shoulder; the weaker one may stumble, and a carrier can be knocked off the ball
      const rv = Math.hypot(a.vx - c.vx, a.vy - c.vy);
      if (rv < 3.2 || a.bumpT > 0 || c.bumpT > 0) continue;
      a.bumpT = c.bumpT = 0.7; m.nBump = (m.nBump || 0) + 1;
      const lose = wa + (rng() - 0.5) * 30 < wc ? a : c, win = lose === a ? c : a, gap = Math.abs(wa - wc);
      win.anim = 'bump'; win.animT = 0.22; win.bumpDir = Math.atan2(lose.y - win.y, lose.x - win.x);
      if (rv > 4 || gap > 12) { lose.anim = 'stumble'; lose.animT = 0.3; lose.vx *= 0.55; lose.vy *= 0.55; }
      if (b.owner === lose && win.cool <= 0 && gap > 8 && chance(T.shoulderSteal * (1 + gap / 40))) {
        b.owner = null; b.vx = lose.vx * 0.6 + (rng() - 0.5) * 3; b.vy = lose.vy * 0.6 + (rng() - 0.5) * 3; b.last = lose; b.lastSide = lose.side; b.kickT = m.t; lose.cool = 0.4;
        if (lose.card.user) m.U.dribbles++; if (win.card.user) m.U.tackles++;
        m.nSteal = (m.nSteal || 0) + 1;
      }
    }
  }
  function endHalf(m) {
    m.sound('whistleLong');
    if (m.half === 1) { m.half = 2; m.clock = 45; m.dir = [m.dir[1], m.dir[0]]; m.stoppage = 0; ev(m, 'ht', -1, null); m.phase = 'break'; m.breakNext = () => kickoff(m, 1); m.players.forEach(p => { p.stam = Math.min(1, p.stam + 0.12); }); return; }
    const level = m.score[0] === m.score[1] && (!m.agg || m.agg[0] + m.score[0] === m.agg[1] + m.score[1]);
    if (m.half === 2 && m.needWinner && level) { m.half = 3; m.et = true; m.clock = 90; m.dir = [m.dir[1], m.dir[0]]; m.phase = 'break'; m.breakNext = () => kickoff(m, 0); banner(m, 'EXTRA TIME', 2); return; }
    if (m.half === 3) { m.half = 4; m.clock = 105; m.dir = [m.dir[1], m.dir[0]]; m.phase = 'break'; m.breakNext = () => kickoff(m, 1); return; }
    m.over = true; m.phase = 'over';
    banner(m, 'FULL TIME', 4);
  }
  function resume(m) { if (m.phase === 'break' && m.breakNext) { const f = m.breakNext; m.breakNext = null; f(); } }

  /** The record the career engine turns into a match result. */
  function record(m) {
    const end = m.et ? 120 : 90;
    const u = m.U;
    const on = u.on >= 0 ? u.on : -1;
    const mins = on >= 0 ? Math.max(0, Math.min(u.off, end) - on) : 0;
    // a played match is quicker than real football: team pass totals are scaled to a 90-minute game
    const f = clamp(90 / (m.len / 60) / 3.5, 1, 6);
    const passes = [0, 1].map(i => Math.round(m.rec.passes[i] * f)), passOk = [0, 1].map(i => Math.round(Math.min(m.rec.passOk[i], m.rec.passes[i]) * f));
    return { events: m.events.slice(), poss: m.rec.poss.slice(), passes, passOk, et: m.et, score: m.score.slice(),
      user: Object.assign({}, u, { mins, passes: u.passes, passOk: u.passOk }), played: true };
  }
  /** Run the rest of the match without drawing it (AI for everyone, the user included). */
  function simulateRest(m) {
    m.mode = 'auto'; m.ctrl = null;
    let guard = 0;
    while (!m.over && guard++ < 400000) { step(m, 1 / 30, {}); if (m.phase === 'break') resume(m); }
  }
  return { create, step, resume, record, simulateRest, switchCtrl, startFight, doSkill, skillFor, SKILL, _foul: foul, _rules: { injure, dive, tacticalFoul, handball }, LEN, WID, CY, POST, GOAL_H, BOX_D, BOX_W, hash, minute, possSide, attackX, ownX, team };
})();
