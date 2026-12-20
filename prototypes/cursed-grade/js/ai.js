// PROTOTYPE - NOT FOR PRODUCTION
// Question: does moving and fighting as a sorcerer feel fluid and powerful enough that you want to keep going from Grade 4 toward Special Grade?
// Date: 2026-12-19
// ai.js — enemy, boss, companion, summon and townsfolk behaviour. Iteration 7: every fighter runs a
// brain with named states (idle, patrol, observe, approach, fight, block, dodge, counter, retreat,
// reposition, technique, recover, pursue, call, escape, defeated). It sees the player a moment late
// (tactics.js), reads shots, swings, heavy windups and casts, blocks, parries, dodges and punishes as
// its personality and category allow, and fights in a squad: a few press, one flanks, the rest wait
// for an opening, ranged foes keep a clear line. Bosses study you, then press, then bring their
// signature and change the arena; they learn your habits. Companions follow your commands.
'use strict';

const AI = (() => {
  // ---- helpers ------------------------------------------------------------------------------
  function steer(a, tx, ty, speed, dt) {
    const dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy);
    const k = Math.min(1, dt * 10);
    if (d < 0.05) { a.vx *= 1 - k; a.vy *= 1 - k; a.moving = false; return d; }
    a.vx += (dx / d * speed - a.vx) * k; a.vy += (dy / d * speed - a.vy) * k; a.moving = true;
    a.aim = Math.atan2(dy, dx); Combat.faceAim(a);
    return d;
  }
  function stop(a, dt) { const k = Math.min(1, dt * 10); a.vx *= 1 - k; a.vy *= 1 - k; a.moving = false; }
  /** Turn toward a point at a limited rate (no snapping onto you). */
  function faceTo(a, x, y, dt = 1 / 60, rate = 9) { const want = Math.atan2(y - a.y, x - a.x); a.aim += clamp(angleDiff(a.aim, want), -rate * dt, rate * dt); Combat.faceAim(a); }
  function face(a, t) { faceTo(a, t.x, t.y, 1); }
  function setState(a, s) { const ai = a.ai; if (ai.state !== s) { ai.prev = ai.state; ai.state = s; ai.stateT = 0; } }
  /** On the evil path, weak curses leave you alone until you strike them. */
  function ignoresYou(a) { return a.team === 'curse' && a.draw !== 'human' && !a.boss && a.def0 && a.def0.grade >= 4 && a.lastHitBy !== G.player && Lore.path() === 'evil'; }
  /** Nearest opponent the actor can see. */
  function findTarget(a, range) {
    let best = null, bd = range;
    for (const b of G.actors) { if (!Combat.opp(a, b) || b.state === 'dead' || b.dummy) continue; if (b === G.player && ignoresYou(a)) continue; const d = dist(a.x, a.y, b.x, b.y); if (d < bd) { bd = d; best = b; } }
    return best;
  }
  /** Human run/walk/idle poses; curse kinds animate themselves from animT. */
  function animate(a, dt) {
    if (a.draw !== 'human' || a.state !== 'move') return;
    const sp = Math.hypot(a.vx, a.vy);
    if (a.blocking) Combat.setPose(a, 'block', 25);
    else if (sp > 0.4) { a.runPh += dt * sp * 2.6; a.pose = Object.assign(a.pose, Combat.runPose(a, clamp(sp / 6, 0, 1))); a.poseTo = a.pose; }
    else Combat.setPose(a, a.style ? 'fight' : 'stand', 10);
  }
  /** A telegraphed melee move: a tell (windup pose, glint, ground warning, sound), then the move.
   *  Warning time grows with the move's power, and with an easier difficulty. */
  function tell(a, id, t, o = {}) {
    const m = Combat.getMove(a, id); if (!m) return false;
    const heavy = m.hs === 'heavy' || m.slam || (m.dmg || 1) >= 1.5 || o.big;
    const base = t ?? (heavy ? (a.boss ? 0.32 : 0.38) : (a.boss ? 0.18 : 0.24));
    const ai = a.ai; ai.tell = base * Tactics.diff().tell * (o.big ? 1.6 : 1); ai.tellMove = id; ai.tellTech = null; ai.tellBig = heavy || !!o.big; ai.feint = !!o.feint; ai.tellFn = o.fn || null;
    if (m.pose && typeof m.pose[0] === 'string') Combat.setPose(a, m.pose[0], 10);
    a.vx *= 0.3; a.vy *= 0.3;
    if (!o.feint) { Tactics.teleMove(a, m, ai.tell); Tactics.noteAttack(a); }
    if (heavy) Sound.play(o.big ? 'tellBig' : 'tell');
    if (o.name) Combat.popup(a, o.name.toUpperCase(), '#ff6a6a');
    setState(a, 'fight');
    return true;
  }
  /** A telegraphed technique: hand sign, a warning on the ground where it will land, then the cast. */
  function tellTech(a, slot, t) {
    Tactics.noteShot(a);
    const T = Tech.TECHS[a.techs[0]], ab = T && T.abilities[slot]; if (!ab) return false;
    const ai = a.ai, dur = (0.2 + ab.cost / 120 + (ab.ult ? 0.45 : 0)) * Tactics.diff().tell;
    ai.tell = dur; ai.tellTech = slot; ai.tellTgt = t; ai.tellMove = null; ai.tellBig = !!ab.ult; ai.feint = false; ai.tellFn = null;
    Combat.setPose(a, ab.ult ? 'signHigh' : 'sign', 14); a.vx *= 0.3; a.vy *= 0.3;
    Tactics.teleTech(a, ab, t, dur + (ab.cast || 0.3));
    Tactics.noteAttack(a); Sound.play(ab.ult ? 'tellBig' : 'tell');
    setState(a, 'technique');
    return true;
  }
  function busy(a) { return a.state !== 'move'; }
  /** A dodge in a direction (costs stamina, so a foe cannot dodge forever). */
  function dodgeTo(a, ang) {
    if (a.stamina < 22) return false;
    a.stamina -= 22;
    a.state = 'dodge'; a.st = tune.dodgeTime; a.iframes = tune.dodgeIframes; a.vx = Math.cos(ang) * tune.dodgeSpeed; a.vy = Math.sin(ang) * tune.dodgeSpeed;
    a.ghostCol = (a.look && a.look.aura) || '#c070ff'; Sound.play('dodge'); a.spinning = a.draw === 'human';
    if (a.draw === 'human') Combat.setPose(a, 'roll', 40);
    setState(a, 'dodge');
    return true;
  }
  const away = (a, t) => Math.atan2(a.y - t.y, a.x - t.x);

  // ---- the main per-fighter update ------------------------------------------------------------
  function update(a, dt) {
    if (a.kind === 'ally') return summonAI(a, dt);
    if (a.dummy) { if (a.state === 'move' && a.hp < a.maxHp && G.time - (a.lastHitT || 0) > 2) a.hp = a.maxHp; return; }
    const ai = a.ai; ai.t += dt; ai.stateT = (ai.stateT || 0) + dt;
    const P = Tactics.persona(a);
    if (ai.cool === undefined) ai.cool = rand(0.3, 1);
    a.stamina = Math.min(100, a.stamina + 22 * dt);
    if (a.burnout > 0) a.burnout -= dt;
    if (a.ce < a.maxCe) a.ce = Math.min(a.maxCe, a.ce + (a.boss ? 4 : 6) * dt);
    if (a.companion) companionUpkeep(a, dt);
    if (a.status.stop > 0 || a.status.frozen > 0 || a.status.dizzy > 0) { stop(a, dt); a.blocking = false; ai.tell = 0; setState(a, 'recover'); return; }
    if (a.state !== 'move') {
      chainHook(a); a.blocking = false; a.tint = null; ai.tell = 0;
      hitRecovery(a, P);
      setState(a, a.state === 'cast' ? 'technique' : a.state === 'dodge' ? 'dodge' : a.state === 'attack' ? (ai.state === 'counter' ? 'counter' : 'fight') : 'recover');
      if (a.state === 'attack' || a.state === 'cast') ai.afterAtk = true;
      return;
    }
    if (ai.afterAtk) { ai.afterAtk = false; ai.crush = false; ai.recoverT = lerp(0.5, 0.12, P.exp) * (a.boss && ai.phase === 0 ? 1.4 : 1); if (a.boss && ai.phase === 0) ai.engaged = false; }
    if (a.boss && G.player && !G.player.alive) { if (!ai.gloated) { ai.gloated = true; if (P.win) Combat.popup(a, P.win, '#ff8aa0'); } stop(a, dt); Combat.setPose(a, 'victory', 8); setState(a, 'idle'); return; }
    if (a.boss && bossPre(a, dt)) return;
    if (ai.tell > 0) { doTell(a, dt); return; }
    a.tint = null;
    // perception: who to fight
    let t = pickTarget(a, dt);
    if (!t) { idleOrPatrol(a, dt); animate(a, dt); return; }
    if (!ai.aggro) {
      ai.aggro = true; Combat.popup(a, '!', '#ff4a4a'); if (a.draw !== 'human') Sound.play('curseGrowl');
      if (a.kind === 'enemy' && rng() < P.caps.call && Tactics.call(a)) { setState(a, 'call'); ai.recoverT = 0.4; return; }
    }
    if (ai.cool > 0) ai.cool -= dt;
    if (ai.recoverT > 0) { ai.recoverT -= dt; setState(a, 'recover'); const d = dist(a.x, a.y, t.x, t.y); if (d < 1.4) steer(a, a.x + Math.cos(away(a, t)), a.y + Math.sin(away(a, t)), a.speed * 0.35, dt); else stop(a, dt); faceTo(a, t.x, t.y, dt, 5); animate(a, dt); return; }
    // hurt and cautious foes call for help again
    if (a.kind === 'enemy' && !ai.called2 && a.hp < a.maxHp * 0.4 && rng() < P.caps.call * dt) { ai.called2 = true; if (Tactics.call(a)) setState(a, 'call'); }
    if (react(a, t, dt)) { animate(a, dt); return; }
    if (G.domain && G.domain.caster === a && G.domain.state === 'active') { domainBrain(a, t, dt); animate(a, dt); return; }
    const fn = BRAINS[a.def0.ai] || BRAINS.melee;
    fn(a, t, dt);
    animate(a, dt);
  }
  function pickTarget(a, dt) {
    const ai = a.ai;
    if (a.companion) { ai.retarget = (ai.retarget || 0) - dt; if (ai.retarget <= 0 || !ai.target || !ai.target.alive) { ai.retarget = 0.3; ai.target = Tactics.allyTarget(a); } return ai.target && ai.target.alive ? ai.target : null; }
    let t = ai.target;
    if (!t || !t.alive || t.state === 'dead' || dist(a.x, a.y, t.x, t.y) > tune.aggroRange * 2.2) t = ai.target = findTarget(a, ai.aggro ? tune.aggroRange * 2 : tune.aggroRange);
    if (a.lastHitBy && a.lastHitBy.alive && a.lastHitBy !== t && Combat.opp(a, a.lastHitBy) && rng() < 0.02) t = ai.target = a.lastHitBy;
    return t;
  }
  function idleOrPatrol(a, dt) {
    const ai = a.ai;
    if (a.companion) { setState(a, Tactics.allyIdle(a, steer, stop, dt)); return; }
    if (!ai.wp || ai.t > ai.wpT) { ai.wp = { x: ai.home.x + rand(-3, 3), y: ai.home.y + rand(-3, 3) }; ai.t = 0; ai.wpT = rand(2, 5); }
    if (steer(a, ai.wp.x, ai.wp.y, a.speed * 0.35, dt) < 0.3) { stop(a, dt); setState(a, 'idle'); } else setState(a, 'patrol');
  }
  /** The windup: hold still, turn toward where you were seen, then commit. */
  function doTell(a, dt) {
    const ai = a.ai, t = ai.target;
    ai.tell -= dt; stop(a, dt);
    if (t && t.alive) { const v = Tactics.view(a, t); faceTo(a, v.x, v.y, dt, a.boss ? 7 : 5); }
    a.tint = Math.floor(ai.tell * 30) % 2 === 0 ? (ai.tellTech != null ? (Tech.TECHS[a.techs[0]] || {}).col || '#ff4a4a' : '#ff4a4a') : null;
    if (ai.tell > 0) return;
    a.tint = null;
    const P = a.persona, D = Tactics.diff();
    if (ai.tellFn) { const f = ai.tellFn; ai.tellFn = null; f(); ai.cool = P.cool; return; }
    if (ai.feint) { ai.feint = false; Combat.popup(a, 'FEINT', '#ffb0b0'); if (t) dodgeTo(a, away(a, t) + rand(-0.5, 0.5)); ai.cool = 0.3; return; }
    if (ai.tellTech != null) { const s = ai.tellTech; ai.tellTech = null; const tt = ai.tellTgt && ai.tellTgt.alive ? ai.tellTgt : t; if (Tech.cast(a, s, tt)) setState(a, 'technique'); ai.cool = P.cool * (a.boss ? 0.6 : 1.1); return; }
    Combat.startMove(a, ai.tellMove, { target: t });
    ai.cool = rand(0.6, 1.2) * P.cool * (a.boss ? 0.6 : 1) * (1.2 - D.coord * 0.3);
  }
  /** Juggled foes may flip out; floored ones may roll up (experienced fighters only). */
  function hitRecovery(a, P) {
    const ai = a.ai, k = P.caps.roll * P.exp * Tactics.diff().def;
    if (a.state === 'hit' && a.grounded) ai.airTried = false;
    if (a.state === 'hit' && !a.grounded && a.juggle && a.st < 0.35 && !ai.airTried) {
      ai.airTried = true;
      if (rng() < k * 0.55 && a.alive) { a.state = 'move'; a.juggle = 0; a.knockdown = false; a.vz = 4.5; a.iframes = 0.3; const t = ai.target; if (t) { const an = away(a, t); a.vx = Math.cos(an) * 4; a.vy = Math.sin(an) * 4; } Combat.popup(a, 'RECOVER', '#c0a0ff'); Combat.setPose(a, 'air', 30); Sound.play('dodge'); }
    }
    if (a.state === 'down' && a.st < 0.45 && !ai.rolled) {
      ai.rolled = true;
      if (rng() < k * 0.7 && a.alive) { a.state = 'getup'; a.st = 0.25; a.invuln = 0.5; Combat.setPose(a, 'roll', 30); const t = ai.target; if (t) { const an = away(a, t) + rand(-0.8, 0.8); a.vx = Math.cos(an) * 6; a.vy = Math.sin(an) * 6; } Sound.play('dodge'); }
    }
    if (a.state === 'getup' || a.state === 'move') ai.rolled = false;
    // stun-locked by a string of strikes: a trained fighter bursts out with cursed energy and guards
    const D = Tactics.diff();
    if (a.state === 'hit' && a.grounded && !a.juggle) { if (!ai.stunFrom || G.time - ai.stunLast > 0.5) ai.stunFrom = G.time; ai.stunLast = G.time; }
    if (ai.stunFrom && G.time - ai.stunFrom > 2 / D.def && G.time - ai.stunLast < 0.1 && !(ai.breakAt > G.time) && P.caps.block > 0 && P.cat !== 'basic' && a.alive) {
      ai.stunFrom = 0; ai.breakAt = G.time + 7 / D.def; a.state = 'move'; a.st = 0; a.invuln = 0.35; ai.blockT = 0.45; a.blockPressT = 9; ai.counterAfter = true;
      const t = ai.target; if (t && t.alive && dist(a.x, a.y, t.x, t.y) < 2.5) { const an = Math.atan2(t.y - a.y, t.x - a.x); t.vx += Math.cos(an) * 7; t.vy += Math.sin(an) * 7; }
      Render.ring(a.x, a.y, 0.3, 0.2, 1.8, '#ffb0b0', 0.35, 3); Sound.play('ceBurst'); Combat.popup(a, 'BREAK OUT', '#ffb0b0');
    }
  }
  function companionUpkeep(a, dt) {
    const ai = a.ai, p = G.player;
    if (a.hp < a.maxHp * 0.25 && !(ai.hurtRetreat > 0) && !ai.hurtUsed) { ai.hurtRetreat = 5; ai.hurtUsed = true; Combat.popup(a, 'FALLING BACK', '#8ad0ff'); }
    if (ai.hurtRetreat > 0) { ai.hurtRetreat -= dt; a.hp = Math.min(a.maxHp, a.hp + a.maxHp * 0.04 * dt); if (ai.hurtRetreat <= 0) ai.hurtUsed = a.hp < a.maxHp * 0.5; }
    if (p && p.alive && p.hp < p.maxHp * 0.3 && G.time - (ai.guardSaid || -99) > 20 && G.actors.some(b => b.kind === 'enemy' && b.alive && !b.dummy && dist(b.x, b.y, p.x, p.y) < 6)) { ai.guardSaid = G.time; Combat.popup(a, 'I\'VE GOT YOU', '#8ad0ff'); }
  }

  // ---- defence: what it sees coming, and what it can do about it -------------------------------------
  function react(a, t, dt) {
    const P = a.persona, ai = a.ai;
    if (ai.blockT > 0) {
      ai.blockT -= dt; stop(a, dt); faceTo(a, t.x, t.y, dt, 8); a.blocking = true; setState(a, 'block');
      if (ai.parryAt && G.time >= ai.parryAt) { a.blockPressT = 0; ai.parryAt = 0; }
      if (ai.blockT <= 0) { a.blocking = false; if (ai.counterAfter) { ai.counterAfter = false; ai.punish = 0.6; } }
      return true;
    }
    a.blocking = false;
    if (ai.evadeT > 0) { ai.evadeT -= dt; setState(a, 'reposition'); if (steer(a, ai.evade.x, ai.evade.y, a.speed * 1.15, dt) < 0.3) ai.evadeT = 0; return true; }
    ai.reactCd = (ai.reactCd || 0) - dt;
    if (ai.reactCd > 0) return false;
    ai.reactCd = 0.1;
    // inside your domain: sorcerers raise a ward and hold it (it blunts the sure-hit)
    if (G.domain && G.domain.state === 'active' && G.domain.caster.team !== a.team && G.domain.inside(a) && P.caps.block && !a.boss && rng() < P.blockP + 0.2) { ai.blockT = 0.9; ai.ward = true; a.blockPressT = 9; if (!ai.wardSaid) { ai.wardSaid = true; Combat.popup(a, 'HOLLOW WARD', '#c0a0ff'); } return true; }
    const th = Tactics.threat(a, t); if (!th || th.eta < -0.05) return false;
    if (rng() > P.read) { ai.reactCd = 0.4; return false; }
    ai.reactCd = 0.3;
    const d = dist(a.x, a.y, t.x, t.y);
    switch (th.kind) {
      case 'proj':
        if (rng() < P.dodgeP && dodgeTo(a, th.ang + (rng() < 0.5 ? 1.5 : -1.5))) return true;
        if (rng() < P.blockP) { ai.blockT = th.eta + 0.25; a.blockPressT = 9; return true; }
        return false;
      case 'zone': {
        if (P.caps.dodge <= 0 && P.cat === 'basic' && rng() > 0.3) return false;
        const an = Math.atan2(a.y - th.y, a.x - th.x) + rand(-0.3, 0.3);
        if (th.eta < 0.35 && rng() < P.dodgeP + 0.2 && dodgeTo(a, an)) return true;
        ai.evade = { x: th.x + Math.cos(an) * (th.r + 1.2), y: th.y + Math.sin(an) * (th.r + 1.2) }; ai.evadeT = 0.8; return true;
      }
      case 'swing': {
        ai.lights = (ai.lights || []).filter(x => G.time - x < 2.5); ai.lights.push(G.time);
        const spam = ai.lights.length >= 3 || th.spam >= 3;
        // a long string usually ends on a heavy: a quick foe steps out of it instead of guarding
        if (th.string && P.dodgeP > 0 && rng() < P.dodgeP * 0.5 && dodgeTo(a, away(a, t) + rand(-0.8, 0.8))) { ai.punish = 0.8; if (rng() < 0.3) Combat.popup(a, 'READ IT', '#ffb0b0'); return true; }
        if (P.parryP > 0 && th.eta > 0.03 && rng() < P.parryP * (spam ? 1.7 : 0.5)) { ai.blockT = th.eta + 0.22; ai.parryAt = G.time + Math.max(0, th.eta - 0.07); a.blockPressT = 9; ai.counterAfter = true; if (spam && rng() < 0.3) Combat.popup(a, 'TOO PREDICTABLE', '#ffb0b0'); return true; }
        if (rng() < P.blockP * (spam ? 1.3 : 1)) { ai.blockT = th.eta + 0.3; a.blockPressT = 9; ai.counterAfter = rng() < P.agg; return true; }
        if (rng() < P.dodgeP * 0.6 && dodgeTo(a, away(a, t) + rand(-0.6, 0.6))) { ai.punish = 0.7; return true; }
        return false;
      }
      case 'heavy':
        if (rng() < P.dodgeP + 0.15 && dodgeTo(a, away(a, t) + (rng() < 0.5 ? 1.2 : -1.2))) { ai.punish = 0.9; return true; }
        if (P.agg > 0.7 && d < 1.6 && th.eta > 0.12 && rng() < P.iq * 0.5 && Combat.startMove(a, 'L1', { target: t })) { Combat.popup(a, 'INTERRUPT', '#ffb0b0'); setState(a, 'counter'); return true; }
        if (rng() < P.blockP * 0.6) { ai.blockT = th.eta + 0.35; a.blockPressT = 9; ai.counterAfter = true; return true; }
        return false;
      case 'cast':
        if (d < 2.2 && P.agg > 0.5 && th.eta > 0.15 && rng() < P.iq && Combat.startMove(a, Combat.getMove(a, 'DASH') && d > 1.4 ? 'DASH' : 'L1', { target: t })) { Combat.popup(a, 'INTERRUPT', '#ffb0b0'); setState(a, 'counter'); return true; }
        if (th.eta < 0.3 && rng() < P.dodgeP && dodgeTo(a, th.ang + (rng() < 0.5 ? 1.5 : -1.5))) return true;
        { const an = th.ang + (rng() < 0.5 ? 1.5 : -1.5); ai.evade = { x: a.x + Math.cos(an) * 2.5, y: a.y + Math.sin(an) * 2.5 }; ai.evadeT = 0.5; return true; }
    }
    return false;
  }

  /** Circle the target at the squad's assigned angle. */
  function holdSlot(a, t, dt, r) {
    const ai = a.ai; ai.orbit = ai.orbit ?? (rng() < 0.5 ? 1 : -1);
    const ang = ai.slotAng != null ? ai.slotAng : Math.atan2(a.y - t.y, a.x - t.x) + ai.orbit * 0.6;
    if (ai.slotAng != null) ai.slotAng += ai.orbit * dt * 0.25;
    const ring = ai.role === 'wait' || ai.role === 'reserve' || ai.role === 'flank' ? (ai.slotR || r) : r;
    // too close: back off to the ring first (walking backwards, still facing you), then circle
    const d = dist(a.x, a.y, t.x, t.y), sp = d < ring - 1 ? 0.75 : 0.55;
    steer(a, t.x + Math.cos(ang) * ring, t.y + Math.sin(ang) * ring, a.speed * sp, dt); faceTo(a, t.x, t.y, dt);
  }
  /** Waiting its turn: hold the ring, and dash in only to take a clear opening (one at a time). */
  function waitTurn(a, t, dt, open, strike) {
    const ai = a.ai, d = dist(a.x, a.y, t.x, t.y);
    if (ai.goIn > G.time) { setState(a, 'approach'); if (d > 1.6) { steer(a, t.x, t.y, a.speed * 1.2, dt); return true; } ai.goIn = 0; strike(); return true; }
    if (ai.role !== 'reserve' && open && ai.cool <= 0 && d < 6 && Tactics.mayAttack(a, { opening: true }) && Tactics.claimIn(a)) { ai.goIn = G.time + 1.4; return true; }
    if (ai.role === 'reserve' && G.time - (ai.tauntT || -9) > 6 && rng() < dt * 0.3) { ai.tauntT = G.time; Combat.setPose(a, 'victory', 6); }
    setState(a, ai.role === 'flank' ? 'reposition' : 'observe'); holdSlot(a, t, dt, ai.slotR || tune.ringWait);
    return true;
  }
  /** Pick a move id from the enemy's own list (weights by distance). */
  function curseMove(a, d) {
    const ms = a.def0.moves, ids = Object.keys(ms).filter(k => !ms[k].proj && !ms[k].roar && d < ms[k].reach + 0.9 + a.size);
    return ids.length ? pick(ids) : null;
  }
  /** Curses: press with the squad, hold a slot when waiting, strike into openings. */
  function curseFight(a, t, dt, o) {
    const ai = a.ai, d = dist(a.x, a.y, t.x, t.y), role = ai.role || 'press', v = Tactics.view(a, t), open = Tactics.opening(a, v);
    if (role !== 'press') {
      if (role !== 'reserve' && ai.cool <= 0 && d < o.reach && Tactics.mayAttack(a, { opening: open, combo: true })) { const id = o.pick(d); if (id) { tell(a, id, o.tell); if (o.after) o.after(); return; } }
      waitTurn(a, t, dt, open, () => { const id = o.pick(dist(a.x, a.y, t.x, t.y)); if (id && Tactics.mayAttack(a, { opening: true })) { tell(a, id, o.tell); if (o.after) o.after(); } }); return;
    }
    if (d > o.reach + 0.6) { setState(a, d > 7 ? 'pursue' : 'approach'); steer(a, t.x, t.y, a.speed, dt); return; }
    if (ai.cool <= 0 && Tactics.mayAttack(a)) { const id = o.pick(d); if (id) { tell(a, id, o.tell); if (o.after) o.after(); return; } }
    setState(a, 'fight');
    if (d > 1 + a.size) steer(a, t.x, t.y, a.speed * 0.8, dt); else { stop(a, dt); faceTo(a, t.x, t.y, dt); }
  }
  const BRAINS = {
    swarm(a, t, dt) { // fly heads: swoop in, bite, bob away
      const ai = a.ai;
      if (ai.back > 0) { ai.back -= dt; setState(a, 'retreat'); const ang = away(a, t); steer(a, t.x + Math.cos(ang) * 3, t.y + Math.sin(ang) * 3, a.speed, dt); return; }
      curseFight(a, t, dt, { reach: 1.5, wait: 2.8, tell: 0.22, pick: () => 'bite', after: () => { ai.back = 0.8; } });
    },
    melee(a, t, dt) { curseFight(a, t, dt, { reach: 2.4, wait: 2.6, pick: d => curseMove(a, d) }); },
    brute(a, t, dt) { curseFight(a, t, dt, { reach: 2.6, wait: 3, tell: null, pick: d => d < 1.8 && rng() < 0.6 ? 'swipe' : 'slam' }); },
    ranged(a, t, dt) {
      const d = dist(a.x, a.y, t.x, t.y), ai = a.ai;
      if (ai.role === 'reserve') { setState(a, 'observe'); holdSlot(a, t, dt, tune.ringReserve); return; }
      if (d < 1.6 && ai.cool <= 0) { tell(a, 'bump', 0.2); return; }
      if (d < 4) { setState(a, 'retreat'); const ang = away(a, t); steer(a, a.x + Math.cos(ang) * 2, a.y + Math.sin(ang) * 2, a.speed, dt); }
      else if (d > 7) { setState(a, 'approach'); steer(a, t.x, t.y, a.speed, dt); }
      else if (!Tactics.clearLine(a, t)) { setState(a, 'reposition'); const an = Math.atan2(a.y - t.y, a.x - t.x) + (ai.orbit || 1) * 0.8; steer(a, t.x + Math.cos(an) * d, t.y + Math.sin(an) * d, a.speed, dt); }
      else { setState(a, 'observe'); stop(a, dt); faceTo(a, t.x, t.y, dt); }
      if (ai.cool <= 0 && d < 8.5 && d > 2 && Tactics.clearLine(a, t) && Tactics.mayAttack(a)) { tell(a, 'spit', 0.35); Tactics.noteShot(a); ai.cool = 1.8; }
    },
    skirmisher(a, t, dt) { // long arms: dart in, rake or stab, dart out
      const ai = a.ai;
      if (ai.back > 0) { ai.back -= dt; setState(a, 'retreat'); const ang = away(a, t) + 0.6; steer(a, t.x + Math.cos(ang) * 4, t.y + Math.sin(ang) * 4, a.speed * 1.2, dt); return; }
      curseFight(a, t, dt, { reach: 3, wait: 3.4, tell: 0.3, pick: d => d > 2 ? 'stab' : 'rake', after: () => { ai.back = 1; } });
    },
    sorcerer(a, t, dt) { fighter(a, t, dt, { techRate: 0.4 }); },
    support(a, t, dt) { supportBrain(a, t, dt); },
    boss(a, t, dt) {
      if (a.draw !== 'human') return curseBoss(a, t, dt);
      if (bossSignature(a, t, dt)) return;
      fighter(a, t, dt, { techRate: 0.45 + a.ai.phase * 0.2, boss: true });
    },
    none() {},
  };

  // ---- sorcerers, curse users, human bosses and companions -------------------------------------
  function fighter(a, t, dt, o) {
    o.dt = dt;
    const P = a.persona, ai = a.ai, D = Tactics.diff(), v = Tactics.view(a, t);
    const d = dist(a.x, a.y, t.x, t.y), role = ai.role || 'press', hpF = a.hp / a.maxHp;
    // escape when beaten and unwilling to die here
    if (a.kind === 'enemy' && !a.boss && (hpF < P.escapeAt || ai.escaping)) return escape(a, t, dt);
    // cautious and hurt: fall back and fight from range for a while
    if (!a.boss && !a.companion && hpF < 0.35 && P.risk < 0.45 && d < 4 && !(ai.retreatT > 0) && rng() < dt) ai.retreatT = 1.6;
    if (role === 'reserve') { setState(a, 'observe'); holdSlot(a, t, dt, tune.ringReserve); return; }
    if (ai.retreatT > 0) { ai.retreatT -= dt; setState(a, 'retreat'); const an = away(a, t); steer(a, a.x + Math.cos(an) * 2, a.y + Math.sin(an) * 2, a.speed, dt); faceTo(a, t.x, t.y, dt); techChoice(a, t, d, o, 'ranged'); return; }
    // punish: a counter window from a dodge or block, or an opening it saw
    const open = Tactics.opening(a, v);
    if (ai.punish > 0) ai.punish -= dt;
    if ((ai.punish > 0 || open) && d < 2.4 && ai.cool <= 0.4 && Tactics.mayAttack(a, { opening: true, combo: open })) {
      ai.punish = 0; setState(a, 'counter');
      if (Combat.startMove(a, d > 1.6 && Combat.getMove(a, 'DASH') ? 'DASH' : rng() < P.off * 0.5 ? 'H' : 'L1', { target: t })) { Tactics.noteAttack(a); ai.chain = randi(0, 1 + D.combo); ai.cool = P.cool * 0.6; return; }
    }
    if (a.boss && adaptive(a, t, v, d, dt)) return;
    if (techChoice(a, t, d, o, role)) return;
    // the target is running: give chase, shoot, or wait for a better moment
    const vs = Math.hypot(v.vx, v.vy), fleeing = vs > 3.5 && (v.vx * (v.x - a.x) + v.vy * (v.y - a.y)) > 0 && d > 5;
    if (fleeing && role !== 'ranged' && role !== 'support') {
      if (P.agg > 0.55 || a.boss || a.companion) { setState(a, 'pursue'); steer(a, t.x + v.vx * 0.5, t.y + v.vy * 0.5, a.speed * 1.25, dt); return; }
      setState(a, 'observe'); stop(a, dt); faceTo(a, t.x, t.y, dt); return;
    }
    if (role === 'ranged' || role === 'support') {
      const want = P.range;
      if (d < want - 1.2) { setState(a, 'retreat'); const an = away(a, t); steer(a, a.x + Math.cos(an) * 2, a.y + Math.sin(an) * 2, a.speed, dt); }
      else if (d > want + 2) { setState(a, 'approach'); steer(a, t.x, t.y, a.speed, dt); }
      else { setState(a, 'observe'); holdSlot(a, t, dt, want); }
      if (d < 1.8 && ai.cool <= 0) melee(a, t, d, v);
      return;
    }
    if (role === 'wait' || role === 'flank') {
      if ((open || G.time < (ai.comboUntil || 0)) && d < 2.6 && ai.cool <= 0 && Tactics.mayAttack(a, { opening: true, combo: true })) { melee(a, t, d, v); return; }
      waitTurn(a, t, dt, open, () => { const dd = dist(a.x, a.y, t.x, t.y); if (Tactics.mayAttack(a, { opening: true })) melee(a, t, dd, Tactics.view(a, t)); }); return;
    }
    // pressing: approach, study for a moment, then attack
    if (d > 2.6) {
      setState(a, 'approach');
      const calm = P.conf > 0.9 && d < 7 && !a.companion; // the confident walk, they do not rush
      steer(a, t.x, t.y, a.speed * (calm ? 0.6 : a.boss ? 1.1 : 1), dt); return;
    }
    if (!ai.engaged) { ai.watch = (ai.watch || 0) + dt; setState(a, 'observe'); holdSlot(a, t, dt, 2.3); if (ai.watch > P.patience) { ai.engaged = true; ai.watch = 0; } return; }
    if (ai.cool <= 0 && Tactics.mayAttack(a)) { melee(a, t, d, v); return; }
    setState(a, 'fight');
    if (d > 1.4) steer(a, t.x, t.y, a.speed * 0.7, dt); else { stop(a, dt); faceTo(a, t.x, t.y, dt); }
  }
  /** Choose and telegraph a melee attack. Blockers get heavy guard-crushers; bosses feint early on. */
  function melee(a, t, d, v) {
    const P = a.persona, ai = a.ai, D = Tactics.diff(), L = a.boss ? Tactics.learned(a) : {};
    if (a.boss && ai.phase === 0 && rng() < 0.18 && P.iq > 0.6) { tell(a, 'H', null, { feint: true }); return; }
    let id;
    if (v.blocking && rng() < P.iq * (L.blocker ? 1.5 : 0.7)) { id = 'H'; ai.crush = a.boss || P.iq > 0.75 || L.blocker; if (L.blocker) Tactics.tellLearned(a, 'block', 'THAT GUARD WILL BREAK'); }
    else if (d > 1.8) id = Combat.getMove(a, 'DASH') ? 'DASH' : 'L1';
    else id = rng() < 0.2 + P.off * 0.25 ? 'H' : 'L1';
    if (tell(a, id)) ai.chain = (a.boss ? randi(1, 2 + (ai.phase || 0)) : randi(0, 1)) + D.combo;
  }
  /** Techniques, telegraphed. Bosses unlock more of theirs as the fight goes on. */
  function techChoice(a, t, d, o, role) {
    const P = a.persona, ai = a.ai, T = Tech.TECHS[a.techs[0]];
    if (!T || !P.caps.tech || ai.cool > 0 || a.burnout > 0) return false;
    const rate = (o.techRate || 0.4) * (role === 'ranged' || role === 'support' ? 1.6 : 1) * (0.5 + P.mast * 0.7);
    if (rng() >= rate * (o.dt || 1 / 60) * 3) return false;
    if (!a.boss && !a.companion && a.team !== 'ally' && !Tactics.mayAttack(a, { tech: true })) return false; // iteration 10: casts take turns
    const ph = a.boss ? ai.phase || 0 : 1, last = a.def0.phases ? a.def0.phases.length - 1 : 2;
    const ultOk = (a.boss ? ph >= Math.min(1, last) : a.companion || P.cat === 'special') && (a.hp < a.maxHp * 0.6 || (t.hp < t.maxHp * 0.25 && P.iq > 0.6));
    const allowed = a.boss && ph === 0 ? [0] : [0, 1, 2].concat(ultOk ? [3] : []);
    const slots = allowed.filter(s => T.abilities[s] && (a.cds[a.techs[0] + s] || 0) <= 0 && a.ce >= T.abilities[s].cost && (T.abilities[s].range || 3) + 1 > d && (!(T.abilities[s].range >= 6) || Tactics.clearLine(a, t)));
    if (!slots.length) return false;
    const s = slots.includes(3) && rng() < 0.6 ? 3 : pick(slots);
    if (s === 3 && a.boss && t === G.player && t.hp < t.maxHp * 0.25 && P.finisher) Combat.popup(a, P.finisher.toUpperCase(), '#ff6a6a');
    return tellTech(a, s, t);
  }
  /** What a boss has learned about you, put to use. */
  function adaptive(a, t, v, d, dt) {
    const ai = a.ai, L = Tactics.learned(a);
    if (ai.predicted > 0) ai.predicted -= dt;
    if (L.dodge && v.state === 'dodge' && !(ai.predicted > 0) && d < 5.5 && ai.cool <= 0.5) {
      Tactics.tellLearned(a, 'dodge', 'I SEE WHERE YOU ROLL');
      const an = Math.atan2(v.vy, v.vx), px = v.x + Math.cos(an) * 2.2, py = v.y + Math.sin(an) * 2.2;
      ai.predicted = 2.5; a.aim = Math.atan2(py - a.y, px - a.x); Combat.faceAim(a);
      if (Combat.startMove(a, Combat.getMove(a, 'DASH') ? 'DASH' : 'H', {})) { setState(a, 'counter'); Tactics.noteAttack(a); return true; }
    }
    if (L.ranged && d > 4.5 && ai.cool <= 0) {
      Tactics.tellLearned(a, 'ranged', 'NO MORE DISTANCE');
      setState(a, 'pursue'); steer(a, t.x + t.vx * 0.3, t.y + t.vy * 0.3, a.speed * 1.6, dt); a.ghostCol = (a.look && a.look.aura) || '#ff4a6a'; a.sprintGhost = true; return true;
    }
    a.sprintGhost = false;
    if (L.combo && v.state === 'attack' && !(ai.blockT > 0) && d < 2.6) {
      Tactics.tellLearned(a, 'combo', 'I KNOW THIS ONE');
      ai.blockT = 0.55; a.blockPressT = 9; ai.counterAfter = true; return true;
    }
    return false;
  }
  /** Run, and if it gets far enough, lick its wounds. */
  function escape(a, t, dt) {
    const ai = a.ai, d = dist(a.x, a.y, t.x, t.y);
    if (!ai.escaping) { ai.escaping = true; Combat.popup(a, pick(['NOT TODAY', 'FALL BACK!', 'TOO STRONG...']), '#ffb0b0'); }
    setState(a, 'escape');
    if (d < 1.6 && rng() < 0.03) { ai.escaping = false; ai.retreatT = 0; return; } // cornered: it fights
    const an = away(a, t) + Math.sin(ai.t * 2) * 0.4;
    steer(a, a.x + Math.cos(an) * 3, a.y + Math.sin(an) * 3, a.speed * 1.15, dt);
    if (d > 13) { ai.aggro = false; ai.target = null; ai.escaping = false; a.hp = Math.min(a.maxHp, a.hp + a.maxHp * 0.2); ai.home = { x: a.x, y: a.y }; setState(a, 'idle'); }
  }
  /** Inside its own domain the caster holds the centre and pours out its technique. */
  function domainBrain(a, t, dt) {
    const ai = a.ai, dm = G.domain; setState(a, 'technique');
    for (const k in a.cds) if (k !== 'domain' && a.cds[k] > 0) a.cds[k] -= dt; // abilities come back twice as fast here
    if (dist(a.x, a.y, dm.x, dm.y) > 1.5) steer(a, dm.x, dm.y, a.speed * 0.7, dt); else { stop(a, dt); faceTo(a, t.x, t.y, dt); }
    if (ai.cool > 0) ai.cool -= dt;
    if (!techChoice(a, t, dist(a.x, a.y, t.x, t.y), { techRate: 1.2, dt }, 'press') && dist(a.x, a.y, t.x, t.y) < 2 && ai.cool <= 0) melee(a, t, 1, Tactics.view(a, t));
  }
  /** Hex Wardens: keep behind the line, ward the ally in front, mend the hurt, hex from range. */
  function supportBrain(a, t, dt) {
    const ai = a.ai, d = dist(a.x, a.y, t.x, t.y);
    const allies = G.actors.filter(b => b !== a && b.alive && b.team === a.team && b.kind === 'enemy' && !b.dummy && dist(a.x, a.y, b.x, b.y) < 9);
    ai.supT = (ai.supT || 0) - dt;
    if (allies.length && ai.supT <= 0) {
      const hurt = allies.filter(b => b.hp < b.maxHp * 0.6).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0];
      const front = allies.slice().sort((x, y) => dist(x.x, x.y, t.x, t.y) - dist(y.x, y.y, t.x, t.y))[0];
      const tgt = hurt || front, kind = hurt ? 'MEND' : 'WARD';
      ai.supT = hurt ? 4 : 3.2;
      tell(a, 'L1', 0.55, { name: kind, fn: () => {
        if (!tgt.alive) return; Sound.play('handSign'); Render.ring(tgt.x, tgt.y, 0.2, 0.2, 1.2, '#8affc0', 0.4, 2);
        if (kind === 'MEND') { tgt.hp = Math.min(tgt.maxHp, tgt.hp + tgt.maxHp * tune.wardenHeal); Combat.popup(tgt, 'MENDED', '#8affc0'); }
        else { tgt.buffs.ward = tune.wardTime; Combat.popup(tgt, 'WARDED', '#8affc0'); }
      } });
      Combat.setPose(a, 'sign', 14); return;
    }
    // behind the line: keep the allies between it and you
    const front = allies[0];
    let gx = a.x, gy = a.y;
    if (front) { const an = Math.atan2(front.y - t.y, front.x - t.x); gx = front.x + Math.cos(an) * 2.5; gy = front.y + Math.sin(an) * 2.5; }
    else { const an = away(a, t); gx = t.x + Math.cos(an) * 6; gy = t.y + Math.sin(an) * 6; }
    setState(a, d < 3 ? 'retreat' : 'reposition'); steer(a, gx, gy, a.speed, dt); faceTo(a, t.x, t.y, dt);
    if (ai.cool <= 0 && d < 8 && d > 2 && Tactics.clearLine(a, t) && Tactics.mayAttack(a)) { tell(a, 'hex', 0.4); ai.cool = 2.2; }
    else if (d < 1.4 && ai.cool <= 0) tell(a, 'L1');
  }

  // ---- bosses -----------------------------------------------------------------------------------
  /** Big curse bosses: study, then press with combos and summons, then a frenzy that changes the arena. */
  function curseBoss(a, t, dt) {
    const d = dist(a.x, a.y, t.x, t.y), ai = a.ai, ph = ai.phase || 0, P = a.persona;
    if (ai.cool > 0) { if (ph === 0) { setState(a, 'observe'); holdSlot(a, t, dt, 3.2); } else if (d > 2.2) { setState(a, 'approach'); steer(a, t.x, t.y, a.speed * 0.8, dt); } else { setState(a, 'fight'); stop(a, dt); faceTo(a, t.x, t.y, dt, 4); } return; }
    if (t === G.player && t.hp < t.maxHp * 0.25 && ph >= 1 && !(ai.finT > G.time)) { ai.finT = G.time + 12; tell(a, 'slam', 0.85, { big: true, name: P.finisher || 'FINISHER' }); return; }
    if (ph === 0) { // study: swipes and a test roar, long pauses
      if (d < 2.6) { tell(a, 'swipe', 0.45); ai.cool = rand(1.2, 1.8); return; }
      if (d < 4 && rng() < 0.15) { tell(a, 'roar', 0.55); ai.cool = 1.6; return; }
      setState(a, 'approach'); steer(a, t.x, t.y, a.speed * 0.8, dt); return;
    }
    if (d > 5 && rng() < (ph >= 2 ? 0.7 : 0.5)) { tell(a, 'tendril', ph >= 2 ? 0.3 : 0.4); if (ph >= 2) ai.chain2 = 'tendril'; return; }
    if (ph >= 2 && d > 3 && d < 8 && rng() < 0.3) { // a charge across the arena, warned by a line
      const ang = Math.atan2(t.y - a.y, t.x - a.x);
      Tactics.tele({ kind: 'line', x: a.x, y: a.y, ang, len: 8, w: 1, dur: 0.6, team: a.team, col: '#ff3a3a' });
      tell(a, 'swipe', 0.6, { name: 'CHARGE', fn: () => { a.vx = Math.cos(ang) * 16; a.vy = Math.sin(ang) * 16; Combat.startMove(a, 'swipe', { target: t }); } }); return;
    }
    if (d < 3 && rng() < 0.2) { tell(a, 'roar', 0.5); return; }
    if (d < 2.6) { tell(a, rng() < 0.55 ? 'swipe' : 'slam', ph >= 2 ? 0.28 : 0.4); ai.chain2 = rng() < 0.5 ? 'slam' : null; return; }
    setState(a, d > 7 ? 'pursue' : 'approach'); steer(a, t.x, t.y, a.speed, dt);
  }
  /** Human bosses' own patterns, mostly in their last phase. Returns true when it spent the step. */
  function bossSignature(a, t, dt) {
    const ai = a.ai, P = a.persona, ph = ai.phase || 0, d = dist(a.x, a.y, t.x, t.y);
    if (P.style === 'hunter' && ph >= 1) { // smoke: vanish, then strike from behind
      if (ai.vanish > 0) { ai.vanish -= dt; a.alpha = 0.25; setState(a, 'reposition'); if (ai.vanish <= 0) { a.alpha = 1; const an = t.aim + Math.PI; const x = t.x + Math.cos(an) * 1.1, y = t.y + Math.sin(an) * 1.1; if (World.passable(G.zone, x, y, 0)) { a.x = x; a.y = y; } tell(a, 'H', 0.35, { name: 'BEHIND YOU' }); } return true; }
      if (ai.cool <= 0 && rng() < dt * 0.35) { ai.vanish = 0.9; Render.burst(a.x, a.y, 0.6, 20, 'smoke', ['#3a3a40', '#6a6a70'], 3, 0.9); Sound.play('dodge'); return true; }
    }
    if (P.style === 'clap' && ai.cool <= 0 && d > 2 && d < 8 && rng() < dt * 0.5) { // a clap: you and he trade places, then he hits
      Tactics.tele({ kind: 'circle', x: t.x, y: t.y, r: 0.9, dur: 0.55, follow: t, team: a.team, col: '#e8b84a' });
      tell(a, 'L1', 0.55, { name: 'CLAP', fn: () => { if (!t.alive) return; const x = a.x, y = a.y; a.x = t.x; a.y = t.y; t.x = x; t.y = y; Sound.play('clap'); Render.ring(a.x, a.y, 0.4, 0.2, 1.2, '#e8b84a', 0.3); if (t.state === 'move' && t !== G.player) Combat.applyStatus(t, 'dizzy', 0.5, a); Combat.startMove(a, 'L1', { target: t }); } });
      Combat.setPose(a, 'clap', 20); return true;
    }
    if (P.style === 'kiln' && ph >= 1 && !ai.formSaid) { ai.formSaid = true; Combat.popup(a, ph >= 2 ? 'MOLTEN FORM' : 'BLADE ARM', '#9ad0ff'); a.buffs.blade = 999; }
    return false;
  }
  /** The arena changes in a boss's last phase: a warned hazard every few seconds. */
  function hazards(a, dt) {
    const ai = a.ai, t = G.player; if (!t || !t.alive || G.domain) return;
    ai.hazT = (ai.hazT || 2) - dt; if (ai.hazT > 0) return;
    const tech = a.techs[0], P = a.persona;
    ai.hazT = P.style === 'cinder' || tech === 'flames' ? 1.6 : 2.4;
    const x = t.x + rand(-1.5, 1.5), y = t.y + rand(-1.5, 1.5), col = (Tech.TECHS[tech] || {}).col || '#ff3a3a';
    if (tech === 'flames') { Tech.area(a, x, y, 1.6, { dmg: a.dmg * 1.1, kb: 6, lift: 4, status: { burn: 2 }, color: ['#ffd24a', '#ff7a2a'] }, 1.0 * Tactics.diff().tell, '#ff7a2a', () => { Sound.play('fire'); Render.burst(x, y, 0.2, 24, 'ember', ['#ffd24a', '#ff7a2a', '#c0392b'], 6, 0.9); G.zone.decals.push({ x, y, r: 1.2, kind: 'scorch', t: 0 }); }); return; }
    if (tech === 'shrine') { const ang = rand(0, TAU), sx = t.x - Math.cos(ang) * 6, sy = t.y - Math.sin(ang) * 6; Tactics.tele({ kind: 'line', x: sx, y: sy, ang, len: 12, w: 0.5, dur: 0.9 * Tactics.diff().tell, team: a.team, col: '#ff3a4a', fire() { Sound.play('slash'); Tech.lineHit(a, sx, sy, ang, 12, 0.5, { dmg: a.dmg * 1.2, kb: 5, stun: 0.4, hs: 'heavy', props: true, color: ['#fff', '#ff3a4a'] }); } }); return; }
    if (tech === 'idle' && G.actors.filter(b => b.enemy === 'transfigured' && b.alive).length < 4) { for (let i = 0; i < 2; i++) { const q = World.randomFree(G.zone, null, a.x, a.y, 2, 4); if (q) { const e = Combat.spawnEnemy('transfigured', q.x, q.y, a.level); e.ai.aggro = true; e.ai.target = t; } } Combat.popup(a, 'RISE', '#9ad0ff'); ai.hazT = 8; return; }
    // anything else: the ceiling of the arena comes down in warned circles
    Tech.area(a, x, y, 1.3, { dmg: a.dmg * 1, kb: 5, stun: 0.5, color: [col, '#fff'] }, 1.1 * Tactics.diff().tell, col, () => { Sound.play('crumble'); Render.burst(x, y, 1, 18, 'debris', ['#8a8680', '#6a5e4e', col], 6, 0.9); FX.addDecal && FX.addDecal({ x, y, r: 0.8, t: 0, kind: 'crater' }); });
  }
  /** Boss-only: phase changes, the last-phase arena and domain use. Returns true when the boss spends the step. */
  function bossPre(a, dt) {
    const ai = a.ai, ph = a.def0.phases || [1], P = a.persona;
    ai.phase = ai.phase || 0;
    const next = ai.phase + 1, last = ph.length - 1;
    if (next < ph.length && a.hp / a.maxHp <= ph[next]) {
      ai.phase = next; a.invuln = 1.2; ai.tell = 0; a.tint = null; ai.engaged = true;
      Combat.popup(a, 'PHASE ' + (next + 1), '#ff4a6a'); Sound.play('roar'); Render.shake(6, 0.6); Render.flash('#ff2a3a', 0.25);
      Render.ring(a.x, a.y, 0.2, 0.3, 4, '#ff4a6a', 0.6, 3);
      FX.cinema(1.6, { slow: 0.3, zoom: 1.16, focus: a, pri: 2, title: a.name.toUpperCase() + '  PHASE ' + (next + 1), col: '#ff4a6a' });
      for (const b of Combat.enemiesOf(a)) if (dist(a.x, a.y, b.x, b.y) < 3.5) Combat.hit(a, b, { dmg: 2, kb: 9, lift: 3, knockdown: true, noBlock: true, hs: 'light' });
      // behaviour changes, not stat inflation: what it does with each phase is in its brain
      if (a.def0.summons) for (let i = 0; i < 2 + next; i++) { const p = World.randomFree(G.zone, null, a.x, a.y, 2, 4); if (p) Combat.spawnEnemy(a.def0.summons, p.x, p.y, a.level, { ai: { mode: 'idle', t: 0, think: 0, home: { x: p.x, y: p.y }, aggro: true } }); }
      if (P.style === 'kiln') ai.formSaid = false;
      if (P.style === 'ash' && next === 1) Combat.popup(a, 'ASH RISES', '#ff5a6a');
      if (next === last) { Sound.music('bossFinal'); if (G.arena) G.arena.final = true; Combat.popup(a, 'THE ARENA CHANGES', '#ffb0b0'); }
      return true;
    }
    if (ai.phase === last && last > 0) hazards(a, dt);
    // domain: in the last phase (or to answer yours), with enough CE, the player near
    const counter = G.domain && G.domain.caster.team !== a.team && G.domain.state === 'active' && G.domain.inside(a) && G.domain.t > 1;
    if (!a.def0.noDomain && a.def0.domain && (ai.phase >= Math.max(1, last) || counter) && (!G.domain || counter) && a.ce >= tune.domainCost && (a.cds.domain || 0) <= 0 && G.player && dist(a.x, a.y, G.player.x, G.player.y) < tune.domainRadius && rng() < dt * (counter ? 1.5 : 0.4)) {
      if (Domains.expand(a)) return true;
    }
    return false;
  }
  // chain follow-ups: when a human enemy's move reaches recovery, maybe continue
  function chainHook(a) {
    if (!a.ai) return;
    if (a.ai.chain2 && a.state === 'attack' && a.phase === 2 && a.mt > a.move.t[0] + a.move.t[1] + a.move.t[2] * 0.4) { const id = a.ai.chain2; a.ai.chain2 = null; if (a.def0.moves && a.def0.moves[id]) { Combat.startMove(a, id, { target: a.ai.target }); return; } }
    if (!a.ai.chain || a.state !== 'attack' || a.phase !== 2 || !a.move || !a.move.next) return;
    if (a.mt < a.move.t[0] + a.move.t[1] + a.move.t[2] * 0.3) return;
    const nx = a.move.next.J || a.move.next.K;
    if (nx && Combat.getMove(a, nx) && !Combat.getMove(a, nx).req) { a.ai.chain--; Combat.startMove(a, nx, { target: a.ai.target }); }
    else a.ai.chain = 0;
  }

  // ---- summons (shikigami, absorbed curses, guardian spirits...) ------------------------------------------
  function summonAI(a, dt) {
    a.life -= dt;
    if (a.life <= 0 || !a.summonOf || !a.summonOf.alive) { if (a.alive) { a.alive = false; a.state = 'dead'; a.st = 1; Render.burst(a.x, a.y, a.z + 0.5, 12, 'smoke', ['#1a1424', '#3a2a4a'], 2, 0.5); } return; }
    if (a.state !== 'move') return;
    const o = a.summonOf, ai = a.ai; ai.t += dt; ai.cool = (ai.cool || 0) - dt;
    const t = findTarget(a, 9);
    if (!t) { const d = dist(a.x, a.y, o.x, o.y); if (d > 2) steer(a, o.x - Math.cos(o.aim) * 1.2, o.y - Math.sin(o.aim) * 1.2, a.speed, dt); else stop(a, dt); animate(a, dt); return; }
    const d = dist(a.x, a.y, t.x, t.y);
    if (d < (a.moveDef.reach || 1.1) + 0.5 + t.size && ai.cool <= 0) { Combat.startMove(a, 'ally', { target: t }); ai.cool = rand(0.4, 0.9); return; }
    steer(a, t.x, t.y, a.speed, dt); animate(a, dt);
  }

  // ---- townsfolk -------------------------------------------------------------------------------
  // A schedule is a list of [hour from, hour to, where]. where: sidewalks | school | homes | shops.
  const SCHEDULES = {
    civilian: [[6, 9, 'sidewalks'], [9, 17, 'shops'], [17, 21, 'sidewalks'], [21, 30, 'homes']],
    student: [[6, 8, 'sidewalks'], [8, 18, 'school'], [18, 22, 'sidewalks'], [22, 30, 'homes']],
    worker: [[6, 9, 'sidewalks'], [9, 19, 'sidewalks'], [19, 30, 'homes']],
  };
  function hourNow() { return (G.day * 24 + 6) % 24; }
  function npcUpdate(a, dt) {
    a.ai.t += dt;
    if (a.fixed) { // shopkeepers, teachers, quest givers: stand, face the player when near
      stop(a, dt); const p = G.player;
      if (p && dist(a.x, a.y, p.x, p.y) < 3) face(a, p);
      Combat.setPose(a, a.idlePose || 'stand', 6); return;
    }
    if (a.state !== 'move') return;
    const ai = a.ai;
    // panic when a fight is near
    const threat = G.actors.find(b => b.kind === 'enemy' && b.alive && !b.dummy && dist(a.x, a.y, b.x, b.y) < 6);
    if (threat) {
      ai.panic = 3;
      if (!ai.screamed) { ai.screamed = true; Combat.popup(a, pick(['AAAH!', 'RUN!', 'A MONSTER!', 'HELP!']), '#fff'); Sound.voice(1.4 + rng() * 0.3); }
    }
    if (ai.panic > 0) {
      ai.panic -= dt; const from = threat || G.player, ang = Math.atan2(a.y - from.y, a.x - from.x);
      steer(a, a.x + Math.cos(ang) * 3, a.y + Math.sin(ang) * 3, 5, dt); animate(a, dt); return;
    }
    ai.screamed = false;
    // schedule
    const h = hourNow(), sch = SCHEDULES[a.sched] || SCHEDULES.civilian;
    const slot = sch.find(s => (h >= s[0] && h < s[1]) || (h + 24 >= s[0] && h + 24 < s[1])) || sch[0];
    if (slot[2] === 'homes' && G.zone.id === 'overworld' && !a.lingers) { ai.goHome = true; }
    if (!ai.dest || ai.where !== slot[2] || dist(a.x, a.y, ai.dest[0], ai.dest[1]) < 0.4) {
      if (ai.dest && ai.where === slot[2] && ai.wait === undefined) { ai.wait = rand(1, 5); }
      if (ai.wait > 0) { ai.wait -= dt; stop(a, dt); animate(a, dt); return; }
      ai.wait = undefined; ai.where = slot[2];
      ai.dest = pickSpot(a, slot[2]);
    }
    if (ai.dest) { const d = steer(a, ai.dest[0], ai.dest[1], a.speed, dt); if (ai.stuckT === undefined) ai.stuckT = 0; if (Math.hypot(a.vx, a.vy) < 0.3) ai.stuckT += dt; else ai.stuckT = 0; if (ai.stuckT > 1.5) { ai.dest = null; ai.stuckT = 0; } }
    // gone home for the night
    if (ai.goHome && ai.t > 8 && rng() < dt * 0.05) { a.alive = false; a.state = 'dead'; a.st = 1.5; a.alpha = 0; }
    animate(a, dt);
  }
  function pickSpot(a, where) {
    const s = G.zone.npcSpots; if (!s) return null;
    const list = where === 'school' ? s.school : where === 'homes' ? s.homes : s.sidewalks;
    if (!list || !list.length) return null;
    // a nearby spot so townsfolk stroll instead of crossing the map
    for (let i = 0; i < 12; i++) { const p = pick(list); if (dist(a.x, a.y, p[0], p[1]) < 14) return p; }
    return pick(list);
  }
  return { update, npcUpdate, chainHook, hourNow, findTarget };
})();
