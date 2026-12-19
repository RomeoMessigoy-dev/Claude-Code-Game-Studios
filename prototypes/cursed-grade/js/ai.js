// PROTOTYPE - NOT FOR PRODUCTION
// Question: does moving and fighting as a sorcerer feel fluid and powerful enough that you want to keep going from Grade 4 toward Special Grade?
// Date: 2026-12-19
// ai.js — enemy, boss, summon and townsfolk behaviour. Enemies share attack tokens so only a
// few swing at once (the rest circle and wait); every attack is telegraphed by a short tell.
// Bosses have phases, intros, techniques, domains, summons and dodges. NPCs keep a schedule.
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
  function face(a, t) { a.aim = Math.atan2(t.y - a.y, t.x - a.x); Combat.faceAim(a); }
  /** On the evil path, weak curses leave you alone until you strike them. */
  function ignoresYou(a) { return a.team === 'curse' && a.draw !== 'human' && !a.boss && a.def0 && a.def0.grade >= 4 && a.lastHitBy !== G.player && Lore.path() === 'evil'; }
  /** Nearest opponent the actor can see. */
  function findTarget(a, range) {
    let best = null, bd = range;
    for (const b of G.actors) { if (!Combat.opp(a, b) || b.state === 'dead' || b.dummy) continue; if (b === G.player && ignoresYou(a)) continue; const d = dist(a.x, a.y, b.x, b.y); if (d < bd) { bd = d; best = b; } }
    return best;
  }
  // attack tokens: how many enemies may be in the act of attacking the player at once
  function tokensInUse() { let n = 0; for (const b of G.actors) if (b.ai && b.ai.token && b.alive) n++; return n; }
  function takeToken(a) { if (a.boss || a.companion) return true; if (a.ai.token) return true; if (tokensInUse() < tune.attackTokens + (tune.difficulty | 0)) { a.ai.token = true; return true; } return false; }
  function dropToken(a) { a.ai.token = false; }
  /** Human run/idle poses; curse kinds animate themselves from animT. */
  function animate(a, dt) {
    if (a.draw !== 'human' || a.state !== 'move') return;
    const sp = Math.hypot(a.vx, a.vy);
    if (sp > 0.4) { a.runPh += dt * sp * 2.6; a.pose = Object.assign(a.pose, Combat.runPose(a, clamp(sp / 6, 0, 1))); a.poseTo = a.pose; }
    else Combat.setPose(a, a.blocking ? 'block' : a.style ? 'fight' : 'stand', 10);
  }
  /** Begin a telegraphed attack: a short tell (windup pose + glint), then the move. */
  function tell(a, id, t) {
    const m = Combat.getMove(a, id); if (!m) return false;
    a.ai.tell = t ?? (a.boss ? 0.16 : 0.26) * [1.3, 1, 0.8][tune.difficulty | 0]; a.ai.tellMove = id;
    if (m.pose && typeof m.pose[0] === 'string') Combat.setPose(a, m.pose[0], 10);
    a.vx *= 0.3; a.vy *= 0.3;
    return true;
  }
  function busy(a) { return a.state !== 'move' || a.status.frozen > 0 || a.status.stop > 0 || a.status.nailed > 0 && rng() < 0.02; }

  // ---- the main per-enemy update ------------------------------------------------------------
  function update(a, dt) {
    if (a.kind === 'ally') return summonAI(a, dt);
    if (a.dummy) { if (a.state === 'move' && a.hp < a.maxHp && G.time - (a.lastHitT || 0) > 2) a.hp = a.maxHp; return; }
    const ai = a.ai; ai.t += dt;
    if (ai.cool === undefined) ai.cool = rand(0.3, 1);
    a.stamina = Math.min(100, a.stamina + 22 * dt);
    if (a.burnout > 0) a.burnout -= dt;
    if (a.ce < a.maxCe) a.ce = Math.min(a.maxCe, a.ce + 4 * dt);
    if (a.status.stop > 0 || a.status.frozen > 0 || a.status.dizzy > 0) { stop(a, dt); a.blocking = false; return; }
    if (a.state !== 'move') { chainHook(a); if (a.state !== 'attack' && a.state !== 'cast') dropToken(a); a.blocking = false; a.tint = null; a.ai.tell = 0; return; }
    if (a.boss && bossPre(a, dt)) return;
    // the tell
    if (ai.tell > 0) {
      ai.tell -= dt; stop(a, dt);
      const t = ai.target; if (t && t.alive) face(a, t);
      if (Math.floor(ai.tell * 30) % 2 === 0) a.tint = '#ff4a4a'; else a.tint = null;
      if (ai.tell <= 0) { a.tint = null; Combat.startMove(a, ai.tellMove, { target: t }); ai.cool = rand(0.5, 1.2) * (a.boss ? 0.5 : 1) * [1.4, 1, 0.75][tune.difficulty | 0]; }
      return;
    }
    a.tint = null;
    // the domain pins everything inside it: enemies inside Infinite Void cannot think
    // perception
    let t = ai.target;
    if (!t || !t.alive || t.state === 'dead' || dist(a.x, a.y, t.x, t.y) > tune.aggroRange * 2.2) t = ai.target = findTarget(a, ai.aggro ? tune.aggroRange * 2 : tune.aggroRange);
    if (a.lastHitBy && a.lastHitBy.alive && a.lastHitBy !== t && rng() < 0.02) t = ai.target = a.lastHitBy;
    if (!t) { dropToken(a); if (a.companion) follow(a, dt); else wander(a, dt); animate(a, dt); return; }
    if (!ai.aggro) { ai.aggro = true; Combat.popup(a, '!', '#ff4a4a'); if (a.draw !== 'human') Sound.play('curseGrowl'); }
    if (ai.cool > 0) ai.cool -= dt;
    const kind = a.def0.ai;
    const fn = BRAINS[kind] || BRAINS.melee;
    fn(a, t, dt);
    animate(a, dt);
  }
  /** A companion with nothing to fight walks at your side. */
  function follow(a, dt) {
    const p = G.player, d = dist(a.x, a.y, p.x, p.y);
    if (d > 2.2) steer(a, p.x - Math.cos(p.aim) * 1.4, p.y - Math.sin(p.aim) * 1.4, a.speed * (d > 6 ? 1.2 : 0.8), dt); else stop(a, dt);
  }
  function wander(a, dt) {
    const ai = a.ai;
    if (!ai.wp || ai.t > ai.wpT) { ai.wp = { x: ai.home.x + rand(-3, 3), y: ai.home.y + rand(-3, 3) }; ai.t = 0; ai.wpT = rand(2, 5); }
    if (steer(a, ai.wp.x, ai.wp.y, a.speed * 0.35, dt) < 0.3) stop(a, dt);
  }
  /** Circle the target at a distance while waiting for an attack token. */
  function circle(a, t, dt, r) {
    const ai = a.ai; ai.orbit = ai.orbit ?? (rng() < 0.5 ? 1 : -1);
    const ang = Math.atan2(a.y - t.y, a.x - t.x) + ai.orbit * 0.6;
    steer(a, t.x + Math.cos(ang) * r, t.y + Math.sin(ang) * r, a.speed * 0.55, dt); face(a, t);
    if (rng() < dt * 0.3) ai.orbit *= -1;
  }
  /** Pick a move id from the enemy's own list (weights by distance). */
  function curseMove(a, d) {
    const ms = a.def0.moves, ids = Object.keys(ms).filter(k => !ms[k].proj && !ms[k].roar && d < ms[k].reach + 0.9 + a.size);
    return ids.length ? pick(ids) : null;
  }
  const BRAINS = {
    swarm(a, t, dt) { // fly heads: swoop in, bite, bob away
      const d = dist(a.x, a.y, t.x, t.y), ai = a.ai;
      if (ai.cool <= 0 && d < 1.5 && takeToken(a)) { tell(a, 'bite', 0.22); ai.back = 0.8; return; }
      if (ai.back > 0) { ai.back -= dt; const ang = Math.atan2(a.y - t.y, a.x - t.x); steer(a, t.x + Math.cos(ang) * 3, t.y + Math.sin(ang) * 3, a.speed, dt); dropToken(a); return; }
      if (takeToken(a) || d > 4) steer(a, t.x, t.y, a.speed, dt); else circle(a, t, dt, 2.8);
    },
    melee(a, t, dt) {
      const d = dist(a.x, a.y, t.x, t.y), ai = a.ai;
      if (d > 3.2 || !takeToken(a)) { if (d > 3.2) steer(a, t.x, t.y, a.speed, dt); else circle(a, t, dt, 2.6); return; }
      const id = curseMove(a, d);
      if (id && ai.cool <= 0) { tell(a, id); return; }
      if (d > 1 + a.size) steer(a, t.x, t.y, a.speed, dt); else { stop(a, dt); face(a, t); }
    },
    brute(a, t, dt) {
      const d = dist(a.x, a.y, t.x, t.y), ai = a.ai;
      if (d > 3.5 || !takeToken(a)) { if (d > 3.5) steer(a, t.x, t.y, a.speed, dt); else circle(a, t, dt, 3); return; }
      if (ai.cool <= 0 && d < 2.6) { tell(a, d < 1.8 && rng() < 0.6 ? 'swipe' : 'slam', 0.4); return; }
      steer(a, t.x, t.y, a.speed, dt);
    },
    ranged(a, t, dt) {
      const d = dist(a.x, a.y, t.x, t.y), ai = a.ai;
      if (d < 1.6 && ai.cool <= 0) { tell(a, 'bump', 0.2); return; }
      if (d < 4) { const ang = Math.atan2(a.y - t.y, a.x - t.x); steer(a, a.x + Math.cos(ang) * 2, a.y + Math.sin(ang) * 2, a.speed, dt); }
      else if (d > 7) steer(a, t.x, t.y, a.speed, dt); else { stop(a, dt); face(a, t); }
      if (ai.cool <= 0 && d < 8.5 && d > 2 && takeToken(a)) { tell(a, 'spit', 0.35); ai.cool = 1.8; }
    },
    skirmisher(a, t, dt) { // long arms: dart in, rake or stab, dart out
      const d = dist(a.x, a.y, t.x, t.y), ai = a.ai;
      if (ai.back > 0) { ai.back -= dt; const ang = Math.atan2(a.y - t.y, a.x - t.x) + 0.6; steer(a, t.x + Math.cos(ang) * 4, t.y + Math.sin(ang) * 4, a.speed * 1.2, dt); dropToken(a); return; }
      if (!takeToken(a)) { circle(a, t, dt, 3.4); return; }
      if (ai.cool <= 0 && d < 3) { tell(a, d > 2 ? 'stab' : 'rake', 0.3); ai.back = 1; return; }
      steer(a, t.x, t.y, a.speed, dt);
      if (playerSwinging(t, a) && rng() < 0.05) enemyDodge(a, t);
    },
    sorcerer(a, t, dt) { humanFighter(a, t, dt, { techRate: 0.35, block: 0.25, dodge: 0.15 }); },
    boss(a, t, dt) {
      const d0 = a.def0;
      if (a.draw !== 'human') return curseBoss(a, t, dt);
      humanFighter(a, t, dt, { techRate: 0.5 + a.ai.phase * 0.15, block: d0.dodgy ? 0.3 : 0.25, dodge: d0.dodgy || 0.2, boss: true });
    },
    none() {},
  };
  function playerSwinging(t, a) { return t === G.player && t.state === 'attack' && t.phase === 0 && dist(t.x, t.y, a.x, a.y) < 2.6; }
  function enemyDodge(a, t) {
    const ang = Math.atan2(a.y - t.y, a.x - t.x) + (rng() < 0.5 ? 1.2 : -1.2);
    a.state = 'dodge'; a.st = tune.dodgeTime; a.iframes = tune.dodgeIframes; a.vx = Math.cos(ang) * tune.dodgeSpeed; a.vy = Math.sin(ang) * tune.dodgeSpeed;
    a.ghostCol = '#c070ff'; Sound.play('dodge'); dropToken(a);
  }
  /** Sorcerers and human bosses: chains from their style, techniques, blocks, dodges, a domain. */
  function humanFighter(a, t, dt, o) {
    const d = dist(a.x, a.y, t.x, t.y), ai = a.ai;
    // react to the player's swing: block or dodge
    if (playerSwinging(t, a) && ai.react <= 0) {
      ai.react = 0.6;
      const r = rng();
      if (r < o.dodge) { enemyDodge(a, t); return; }
      if (r < o.dodge + o.block) { a.blocking = true; a.blockPressT = o.boss && a.def0.dodgy ? 0 : 1; ai.blockT = 0.5; }
    }
    if (ai.react > 0) ai.react -= dt;
    if (ai.blockT > 0) { ai.blockT -= dt; face(a, t); stop(a, dt); if (ai.blockT <= 0) a.blocking = false; return; }
    a.blocking = false;
    // techniques at range or as openers
    const T = Tech.TECHS[a.techs[0]];
    if (T && ai.cool <= 0 && rng() < o.techRate * dt * 3) {
      const slots = [0, 1, 2, ...(o.boss && ai.phase >= 1 ? [3] : [])].filter(s => (a.cds[a.techs[0] + s] || 0) <= 0 && T.abilities[s] && (T.abilities[s].range || 3) + 1 > d);
      if (slots.length) { const s = pick(slots); if (Tech.cast(a, s, t)) { ai.cool = o.boss ? 0.6 : 1.4; return; } }
    }
    if (d > 2.6 || !takeToken(a)) { if (d > 2.6) steer(a, t.x, t.y, a.speed * (a.boss ? 1.1 : 1), dt); else circle(a, t, dt, 2.4); return; }
    if (ai.cool <= 0) {
      // a short chain: the AI queues up to 2 follow-ups
      const pool = d > 1.8 ? ['DASH', 'H'] : ['L1', 'L1', 'H', 'L1'];
      const id = pick(pool);
      if (tell(a, id === 'DASH' && !Combat.getMove(a, 'DASH') ? 'L1' : id)) { ai.chain = o.boss ? randi(1, 3) : randi(0, 2); }
      return;
    }
    if (d > 1.3) steer(a, t.x, t.y, a.speed, dt); else { stop(a, dt); face(a, t); }
  }
  /** Big curse bosses (the Relic Glutton): swipes, slams, tendrils, a roar, and summoned crawlers. */
  function curseBoss(a, t, dt) {
    const d = dist(a.x, a.y, t.x, t.y), ai = a.ai;
    if (ai.cool > 0) { if (d > 2.2) steer(a, t.x, t.y, a.speed * 0.8, dt); else { stop(a, dt); face(a, t); } return; }
    if (d > 5 && rng() < 0.5) { tell(a, 'tendril', 0.4); return; }
    if (d < 3 && ai.phase >= 1 && rng() < 0.25) { tell(a, 'roar', 0.5); return; }
    if (d < 2.6) { tell(a, rng() < 0.55 ? 'swipe' : 'slam', ai.phase >= 2 ? 0.25 : 0.4); return; }
    steer(a, t.x, t.y, a.speed, dt);
  }
  /** Boss-only: phase changes and domain use. Returns true when the boss spends the step. */
  function bossPre(a, dt) {
    const ai = a.ai, ph = a.def0.phases || [1];
    ai.phase = ai.phase || 0;
    const next = ai.phase + 1;
    if (next < ph.length && a.hp / a.maxHp <= ph[next]) {
      ai.phase = next; a.invuln = 1.2; a.ai.tell = 0; a.tint = null;
      Combat.popup(a, 'PHASE ' + (next + 1), '#ff4a6a'); Sound.play('roar'); Render.shake(6, 0.6); Render.flash('#ff2a3a', 0.25);
      Render.ring(a.x, a.y, 0.2, 0.3, 4, '#ff4a6a', 0.6, 3);
      FX.cinema(1.6, { slow: 0.3, zoom: 1.16, focus: a, pri: 2, title: a.name.toUpperCase() + '  PHASE ' + (next + 1), col: '#ff4a6a' });
      for (const b of Combat.enemiesOf(a)) if (dist(a.x, a.y, b.x, b.y) < 3.5) Combat.hit(a, b, { dmg: 2, kb: 9, lift: 3, knockdown: true, noBlock: true, hs: 'light' });
      a.speed *= 1.12; a.dmg *= 1.1;
      if (a.def0.summons) for (let i = 0; i < 2 + next; i++) { const p = World.randomFree(G.zone, null, a.x, a.y, 2, 4); if (p) Combat.spawnEnemy(a.def0.summons, p.x, p.y, a.level, { ai: { mode: 'idle', t: 0, think: 0, home: { x: p.x, y: p.y }, aggro: true } }); }
      if (a.enemy === 'mahito' && next === 2) { Combat.popup(a, 'MOLTEN SHAPE', '#9ad0ff'); a.dmg *= 1.2; a.buffs.speed = 999; }
      if (a.enemy === 'sukuna' && next === 1) Combat.popup(a, 'ASH RISES', '#ff5a6a');
      return true;
    }
    // domain: phase 2+, enough CE, not on cooldown, the player is near
    const counter = G.domain && G.domain.caster.team !== a.team && G.domain.state === 'active' && G.domain.inside(a) && G.domain.t > 1;
    if (!a.def0.noDomain && a.def0.domain && ai.phase >= 1 && (!G.domain || counter) && a.ce >= tune.domainCost && (a.cds.domain || 0) <= 0 && G.player && dist(a.x, a.y, G.player.x, G.player.y) < tune.domainRadius && rng() < dt * (counter ? 1.5 : 0.4)) {
      if (Domains.expand(a)) return true;
    }
    return false;
  }
  // chain follow-ups: when a human enemy's move reaches recovery, maybe continue
  function chainHook(a) {
    if (!a.ai || !a.ai.chain || a.state !== 'attack' || a.phase !== 2 || !a.move || !a.move.next) return;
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
