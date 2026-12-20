// PROTOTYPE - NOT FOR PRODUCTION
// Question: does moving and fighting as a sorcerer feel fluid and powerful enough that you want to keep going from Grade 4 toward Special Grade?
// Date: 2026-12-19
// player.js — the player controller: reads input, moves with acceleration and a z axis, jumps
// (double and wall jumps), dodges, sprints and slides, blocks and parries, charges cursed energy,
// and turns J / K presses into chains, air combos, counters and Crimson Spark timing.
'use strict';

const Player = (() => {
  const held = c => down.has(c);
  const K = { up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'], left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'] };
  const any = arr => arr.some(held);
  let lastShift = -9, footT = 0;
  const api = { godMode: false };

  /** Make the player actor from the save's character. */
  api.create = function (x, y) {
    const s = Prog.save, c = s.char;
    const a = Combat.makeActor({
      kind: 'player', team: 'player', x, y, name: c.name, look: Object.assign({}, c.look), style: c.style, traits: c.traits || {},
      draw: 'human', size: 0.28, scale: (c.look && c.look.height) || (c.traits && c.traits.height) || 1, techs: [c.tech],
    });
    api.refresh(a, true);
    return a;
  };
  /** Recompute stats from level, style, skills and equipment. */
  api.refresh = function (a, full) {
    const s = Prog.save, st = STYLES[a.style];
    const eq = Prog.equipStats(), fx = Lore.fx();
    a.maxHp = Math.round((tune.hpStart + (s.level - 1) * tune.hpPerLevel + Prog.sumSkill('hp') + (eq.hp || 0) + fx.hp) * st.hpMul);
    a.maxCe = fx.zero ? 0 : Math.max(10, Math.round((tune.ceStart + (s.level - 1) * tune.cePerLevel + Prog.sumSkill('ce') + (eq.ce || 0) + (s.items.finger || 0) * 10 + fx.ce) * fx.ceMul));
    a.dmg = tune.baseDamage + (eq.atk || 0);
    a.def = eq.def || 0;
    a.speed = tune.walkSpeed * (1 + (eq.speed || 0)) * ((a.traits && a.traits.speed) || 1) * fx.speed;
    const w = Prog.weapon();
    a.weaponDraw = (w && w.kind) || (c => c.weapon)(s.char) || st.weapon;
    if (s.char.weapon && (!w || w.id === 'wraps')) a.weaponDraw = s.char.weapon;
    a.weaponKb = w && (w.kind === 'hammer' || w.kind === 'bell') ? 1.1 : 1;
    a.weaponCol = w && w.col || null; // special grade tools carry their own colour
    const o = Prog.outfit(); if (o && o.outfit !== undefined && !s.char.fixedLook && o.id !== 'uniform') a.look.outfit = o.outfit; else if (s.char.look && s.char.look.outfit !== undefined) a.look.outfit = s.char.look.outfit;
    a.techGuard = Prog.has('guard') || Prog.has('amplify');
    if (full) { a.hp = a.maxHp; a.ce = a.maxCe; a.stamina = tune.staminaMax; }
    a.hp = Math.min(a.hp, a.maxHp); a.ce = Math.min(a.ce, a.maxCe);
  };
  api.dmgMul = () => { const s = Prog.save; return (1 + (s.level - 1) * tune.dmgPerLevel) * STYLES[G.player.style].dmgMul * (G.player.buffs.overtime ? 1.5 : 1) * (G.player.buffs.redscale ? 1.3 : 1) * (G.player.buffs.mass ? 1.4 : 1) * (G.player.bfZone > 0 ? 1.15 : 1) * (1 + Prog.save.mastery.combat * 0.01) * Lore.fx().melee * Identity.meleeMul(G.player); };
  api.techMul = () => api.dmgMul() / Lore.fx().melee * Lore.fx().tech * (1 + Prog.sumSkill('techDmg')) * Prog.masteryMul(G.player.techs[0]) * Identity.techMul(G.player);
  api.defense = () => 0;
  api.critChance = () => 0.05 + (Prog.equipStats().crit || 0) + (Lore.trait() === 'keensense' ? tune.keenCrit : 0);
  api.bfWindow = (a) => (a.bfZone > 0 ? tune.bfZoneWindow : tune.bfWindow) + (STYLES[a.style].bfBonus || 0) + Prog.sumSkill('bf') + (Prog.equipStats().bf || 0) + (a === G.player ? Lore.fx().bf : 0);

  /** Still Water Stance: while you block, a foe that steps into reach is cut automatically. */
  let stillT = 0;
  function stillWater(a, dt) {
    stillT -= dt; if (stillT > 0 || a.ce < tune.stillWaterCost) return;
    let t = null, bd = tune.stillWaterRange;
    for (const b of Combat.enemiesOf(a)) { const d = dist(a.x, a.y, b.x, b.y); if (d < bd && !b.dummy) { bd = d; t = b; } }
    if (!t) return;
    stillT = tune.stillWaterEvery; a.ce -= tune.stillWaterCost * Lore.fx().cost;
    a.aim = Math.atan2(t.y - a.y, t.x - a.x); Combat.faceAim(a);
    Combat.hit(a, t, { dmg: a.dmg * api.dmgMul() * tune.stillWaterDamage, kb: 4, stun: 0.3, hs: 'heavy', shake: 2, color: ['#e8eef8', '#8ad0ff'] });
    Render.ring(a.x, a.y, a.z + 0.8, 0.3, tune.stillWaterRange, '#e8eef8', 0.2); Combat.popup(a, 'STILL WATER', '#e8eef8');
  }

  /** Entering or leaving the water: a splash, a ring, and the first time a short note on how swimming works. */
  function splash(a, into) {
    Render.burst(a.x, a.y, 0.1, into ? 16 : 8, 'spark', ['#cfefff', '#8ad0ff', '#ffffff'], into ? 3.2 : 2, 0.5);
    Render.ring(a.x, a.y, 0.05, 0.2, into ? 1.4 : 0.9, '#cfefff', 0.45);
    Sound.play('splash');
    if (into && !Prog.save.flags.swam) { Prog.save.flags.swam = true; UI.toast('Swimming: SHIFT swims faster. No fighting in the water. Deep water drains stamina.'); }
  }
  let swimNagT = 0, rippleT = 0;
  function swim(a, dt, dir, deep) {
    if (a.state !== 'move') { if (a.state === 'attack') Combat.endMove(a); a.state = 'move'; a.spinning = false; }
    a.charging = a.rct = a.blocking = a.sprinting = a.sprintGhost = false; a.simpleDomain = false;
    a.z = 0; a.vz = 0; a.grounded = true; a.jumps = 0;
    swimNagT -= dt;
    if (['KeyJ', 'KeyK', 'KeyF', 'KeyR', 'Space', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'KeyC'].some(pressed) && swimNagT <= 0) { swimNagT = 2; UI.toast('You cannot fight in the water. Swim to shore.'); }
    if (pressed('KeyT')) lockOn(a);
    if (pressed('KeyE')) Interact.use(a);
    const fast = (held('ShiftLeft') || held('ShiftRight')) && a.stamina > 1 && dir;
    const target = a.speed * tune.swimSpeed * (fast ? tune.swimFastMul : 1);
    if (dir) {
      a.vx = approach(a.vx, dir[0] * target, tune.accel * 0.45 * dt); a.vy = approach(a.vy, dir[1] * target, tune.accel * 0.45 * dt);
      if (!a.lockTarget) a.aim = Math.atan2(dir[1], dir[0]);
    } else { a.vx = approach(a.vx, 0, tune.friction * 0.3 * dt); a.vy = approach(a.vy, 0, tune.friction * 0.3 * dt); }
    Combat.faceAim(a);
    a.moving = Math.hypot(a.vx, a.vy) > 0.3;
    const drain = (deep ? tune.swimDeepDrain : 0) + (fast ? tune.swimFastDrain : 0);
    if (drain > 0) { a.stamina = Math.max(0, a.stamina - drain * dt); a.staminaT = 0.5; }
    if (deep && a.stamina <= 0) { // out of breath in deep water: you start to go under
      a.hp -= tune.drownDps * dt; a.flash = Math.max(a.flash || 0, 0.05);
      if (swimNagT <= 0) { swimNagT = 2.5; Combat.popup(a, 'GOING UNDER', '#8ad0ff'); }
      if (a.hp <= 0) { Combat.die(a, null); return; }
    }
    // a front crawl while moving, treading water while still
    a.swimPh = (a.swimPh || 0) + dt * (a.moving ? (fast ? 10 : 6.5) : 2.6);
    const s = Math.sin(a.swimPh), c = Math.cos(a.swimPh);
    if (a.moving) Combat.setPose(a, { lean: 38, crouch: 0, rot: 0, head: -8, hF: 14 + s * 16, kF: 20, hB: 14 - s * 16, kB: 20, sF: -40 + s * 110, eF: 20 + Math.max(0, c) * 40, sB: -40 - s * 110, eB: 20 + Math.max(0, -c) * 40, wpn: 0 }, 16);
    else Combat.setPose(a, { lean: 4, crouch: 0, rot: 0, head: 0, hF: 8 + s * 10, kF: 30, hB: -8 - s * 10, kB: 30, sF: 60 + s * 25, eF: 30, sB: -60 - s * 25, eB: 30, wpn: 0 }, 10);
    rippleT -= dt * (a.moving ? 1.6 : 0.6);
    if (rippleT <= 0) { rippleT = 0.35; Render.ring(a.x - a.vx * 0.05, a.y - a.vy * 0.05, 0.03, 0.25, 0.9, '#cfefff', 0.6); if (a.moving) Render.burst(a.x, a.y, 0.1, 2, 'spark', ['#ffffff', '#cfefff'], 1.2, 0.3); }
  }

  /** Screen-space input to a world-space unit vector. */
  function inputDir() {
    const sx = (any(K.right) ? 1 : 0) - (any(K.left) ? 1 : 0), sy = (any(K.down) ? 1 : 0) - (any(K.up) ? 1 : 0);
    if (!sx && !sy) return null;
    let wx = sx / 16 + sy / 8, wy = sy / 8 - sx / 16; const l = Math.hypot(wx, wy); wx /= l; wy /= l;
    return [wx, wy];
  }
  api.inputDir = inputDir;

  api.update = function (a, dt) {
    if (a.state === 'dead') return;
    Identity.tick(a, dt);
    // regen
    a.staminaT -= dt; if (a.staminaT <= 0) a.stamina = Math.min(tune.staminaMax, a.stamina + tune.staminaRegen * dt);
    const regen = (tune.ceRegen * (1 + Prog.sumSkill('ceRegenMul')) + (Prog.equipStats().ceRegen || 0)) * Lore.fx().regen;
    a.ce = Math.min(a.maxCe, a.ce + regen * dt * (a.burnout > 0 ? 0.3 : 1));
    if (a.burnout > 0) a.burnout -= dt;
    const dir = inputDir();
    a.inputA = dir ? Math.atan2(dir[1], dir[0]) : null;
    // swimming: open water carries you, but you cannot fight, cast or jump in it
    const tl = World.getT(G.zone, Math.floor(a.x), Math.floor(a.y)), wasSwim = a.swimming;
    a.swimming = (tl === T.WATER || tl === T.DEEP) && a.z < 0.3 && a.state !== 'hit' && a.state !== 'down' && a.state !== 'dead';
    if (a.swimming !== !!wasSwim) splash(a, a.swimming);
    if (a.swimming) { swim(a, dt, dir, tl === T.DEEP); return; }
    if (pressed('KeyT')) lockOn(a);
    if (a.lockTarget && (!a.lockTarget.alive || dist(a.x, a.y, a.lockTarget.x, a.lockTarget.y) > 14)) a.lockTarget = null;

    // ---- actions available in most states ----
    if (pressed('KeyL')) { a.blockPressT = 0; }
    a.blocking = held('KeyL') && (a.state === 'move') && !a.charging;
    if (a.blocking && Prog.has('stillwater')) stillWater(a, dt);
    if (G.domain && G.domain.caster !== a && G.domain.state === 'active' && a.blocking && Prog.has('simpledomain') && a.ce > 1) { a.simpleDomain = true; a.ce -= tune.simpleDomainDrain * dt; } else a.simpleDomain = false;
    const shiftDown = held('ShiftLeft') || held('ShiftRight');
    if (pressed('ShiftLeft') || pressed('ShiftRight')) { lastShift = G.time; tryDodge(a, dir); }
    if (pressed('Space')) jumpInput(a, dir);
    if (pressed('KeyJ')) api.attackInput('J');
    if (pressed('KeyK')) api.attackInput('K');
    if (pressed('KeyF')) { if (a.state === 'grab') Combat.throwGrab(a, dir ? Math.atan2(dir[1], dir[0]) : a.aim); else if (a.state === 'move' && a.grounded && Prog.has('grapple')) Combat.tryGrab(a); else if (!Prog.has('grapple')) UI.toast('Learn GRAPPLE in the skill tree (TAB)'); }
    for (let i = 1; i <= 4; i++) if (pressed('Digit' + i)) { const busy = a.state !== 'move' && !(a.state === 'attack' && a.phase === 2); if (busy && a.state !== 'dead') buffer(a, 'T' + (i - 1)); else Tech.cast(a, i - 1); }
    // iteration 8: a press made a moment too early (mid-swing, mid-dodge, getting up) still happens when you can act
    if (a.inBuf && G.time - a.inBuf.t > tune.inputBuffer) a.inBuf = null;
    if (a.inBuf && (a.state === 'move' || (a.state === 'attack' && a.phase === 2 && a.inBuf.k.length > 1)) && !a.charging) {
      const b = a.inBuf; a.inBuf = null;
      if (b.k === 'dodge') tryDodge(a, b.dir); else if (b.k[0] === 'T') Tech.cast(a, +b.k[1]); else api.attackInput(b.k);
    }
    if (pressed('KeyR')) Domains.expand(a);
    if (pressed('KeyQ')) Prog.useItem('onigiri');
    if (pressed('KeyE')) Interact.use(a);

    // charge cursed energy / reverse cursed technique
    if (pressed('KeyC') && a.maxCe <= 0) UI.toast('Zero Energy: there is nothing to charge. Your body is the weapon.');
    a.charging = held('KeyC') && a.state === 'move' && a.grounded && a.maxCe > 0;
    a.rct = held('KeyH') && Prog.has('rct') && a.state === 'move' && a.ce > 1 && a.hp < a.maxHp;
    if (a.charging) {
      a.ce = Math.min(a.maxCe, a.ce + tune.ceChargeRate * Lore.fx().charge * dt); a.vx *= 0.7; a.vy *= 0.7; Combat.setPose(a, 'charge', 10);
      if (rng() < 0.6) Render.burst(a.x + rand(-0.3, 0.3), a.y + rand(-0.3, 0.3), a.z + rand(0, 1.2), 1, 'ce', ['#5ab0ff', '#8ad0ff', '#fff'], 0.6, 0.7);
      a.chargeSnd = (a.chargeSnd || 0) - dt; if (a.chargeSnd <= 0) { a.chargeSnd = 0.25; Sound.play('charge'); }
      if (a.ce >= a.maxCe && !a.fullFx) { a.fullFx = true; Render.ring(a.x, a.y, 0.2, 0.2, 1.6, '#8ad0ff', 0.4); Sound.play('ceBurst'); }
      return;
    }
    a.fullFx = false;
    if (a.rct) { a.ce -= tune.rctCost * dt; a.hp = Math.min(a.maxHp, a.hp + tune.rctHeal * dt); a.vx *= 0.7; a.vy *= 0.7; Combat.setPose(a, 'sign', 10); if (rng() < 0.5) Render.burst(a.x, a.y, a.z + rand(0.2, 1.4), 1, 'ce', ['#7aff9a', '#d0ffd8'], 0.5, 0.7); return; }

    if (a.state === 'move') {
      const sprint = shiftDown && G.time - lastShift > tune.sprintDelay && dir && a.grounded;
      a.sprinting = sprint;
      let target = a.blocking ? a.speed * 0.35 : sprint ? tune.sprintSpeed * ((a.traits && a.traits.speed) || 1) * (1 + (Prog.equipStats().speed || 0)) : a.speed;
      if (a.buffs.speed) target *= 1.5;
      const acc = tune.accel * (a.grounded ? 1 : tune.airControl);
      if (dir) {
        a.vx = approach(a.vx, dir[0] * target, acc * dt * Math.max(1, Math.abs(a.vx - dir[0] * target) / target)); a.vy = approach(a.vy, dir[1] * target, acc * dt * Math.max(1, Math.abs(a.vy - dir[1] * target) / target));
        if (!a.lockTarget) a.aim = Math.atan2(dir[1], dir[0]);
      } else if (a.grounded) { a.vx = approach(a.vx, 0, tune.friction * dt); a.vy = approach(a.vy, 0, tune.friction * dt); }
      if (a.lockTarget) a.aim = Math.atan2(a.lockTarget.y - a.y, a.lockTarget.x - a.x);
      Combat.faceAim(a);
      const sp = Math.hypot(a.vx, a.vy);
      a.moving = sp > 0.4;
      a.sprintGhost = sprint && sp > tune.sprintSpeed * 0.8 && ((a.traits && a.traits.run) === 'glide' || (a.traits && a.traits.speed > 1.15));
      // pose: blocking > air > landing > running > idle
      if (a.blocking) Combat.setPose(a, 'block', 25);
      else if (!a.grounded) Combat.setPose(a, a.vz > 0 ? 'air' : 'fall', 10);
      else if (a.landT > 0) Combat.setPose(a, 'land', 30);
      else if (sp > 0.4) {
        a.runPh += dt * (5 + sp * 1.7);
        Combat.setPose(a, Combat.runPose(a, clamp(sp / tune.sprintSpeed, 0, 1)), 22);
        footT -= dt * sp; if (footT <= 0) { footT = 1.6; Sound.play('step'); if (sprint) Combat.dust(a, 1); }
      } else {
        const br = Math.sin(a.animT * 2.2);
        const idle = Object.assign({}, POSES[G.combatT > 0 ? 'fight' : 'stand']); idle.crouch += br * 0.4; idle.sF += br * 3; idle.sB -= br * 3;
        Combat.setPose(a, idle, 8);
      }
    }
    if (a.state === 'grab' && pressed('KeyJ')) Combat.grabStrike(a);
    G.combatT = Math.max(0, (G.combatT || 0) - dt);
  };
  function lockOn(a) {
    if (a.lockTarget) { a.lockTarget = null; return; }
    let best = null, bd = 12;
    for (const b of Combat.enemiesOf(a)) { if (b.state === 'dead') continue; const d = dist(a.x, a.y, b.x, b.y); if (d < bd) { bd = d; best = b; } }
    a.lockTarget = best; if (best) Sound.play('ui');
  }
  /** Remember a press made while busy, for tune.inputBuffer seconds. */
  function buffer(a, k, dir) { a.inBuf = { k, t: G.time, dir }; }
  function tryDodge(a, dir) {
    if (!(a.state === 'move' || (a.state === 'attack' && a.move && a.phase === 2) || (a.state === 'attack' && a.move && a.phase === 0 && a.mt < 0.05))) {
      // air recovery: a juggled player flips out of a combo
      if (a.state === 'hit' && a.st < 0.25) { airRecover(a, dir); return; }
      if (a.state === 'attack' || a.state === 'cast' || a.state === 'getup' || a.state === 'land' || a.state === 'dodge') buffer(a, 'dodge', dir);
      return;
    }
    if (a.stamina < tune.dodgeStamina * 0.5) { UI.toast('Out of stamina'); return; }
    if (a.state === 'attack') Combat.endMove(a);
    a.stamina -= tune.dodgeStamina; a.staminaT = 0.6;
    const ang = dir ? Math.atan2(dir[1], dir[0]) : a.aim + Math.PI;
    const shadowStep = Prog.has('guard') && a.techs[0] === 'tenshadows';
    a.state = 'dodge'; a.st = tune.dodgeTime * (shadowStep ? 1.25 : 1); a.iframes = tune.dodgeIframes + (STYLES[a.style].dodgeBonus || 0) + (shadowStep ? 0.15 : 0);
    a.dodgeStart = G.time; a.perfectUsed = false; a.slideMove = a.sprinting;
    const sp = tune.dodgeSpeed * (a.slideMove ? 1.2 : 1);
    a.vx = Math.cos(ang) * sp; a.vy = Math.sin(ang) * sp; a.aim = ang; Combat.faceAim(a);
    a.ghostCol = shadowStep ? '#2a2040' : '#5ab0ff';
    Combat.setPose(a, a.slideMove ? 'dash' : 'roll', 40); a.spinning = !a.slideMove;
    Sound.play('dodge'); Quests.event('dodge'); Identity.dodge(a); Tactics.onPlayerDodge(a, ang);
    if (!a.grounded) a.vz = Math.max(a.vz, 2);
  }
  function airRecover(a, dir) {
    a.state = 'move'; a.juggle = 0; a.knockdown = false; a.vz = 5; a.iframes = 0.3;
    if (dir) { a.vx = dir[0] * 4; a.vy = dir[1] * 4; }
    Sound.play('dodge'); Combat.popup(a, 'RECOVER', '#8ad0ff'); Combat.setPose(a, 'air', 30);
  }
  function jumpInput(a, dir) {
    if (a.state === 'hit' && a.st < 0.25) { airRecover(a, dir); return; }
    if (a.state === 'down') { a.state = 'getup'; a.st = 0.15; a.invuln = 0.4; Combat.setPose(a, 'roll', 30); if (dir) { a.vx = dir[0] * 7; a.vy = dir[1] * 7; } Sound.play('dodge'); return; }
    if (a.state !== 'move' && !(a.state === 'attack' && a.phase === 2)) return;
    if (a.state === 'attack') Combat.endMove(a);
    const jm = (a.traits && a.traits.jump) || 1;
    if (a.grounded) {
      a.vz = tune.jumpVel * jm; a.grounded = false; a.jumps = 1; Sound.play('jump'); Combat.dust(a, 3);
      // chase a launched enemy up into the air
      if (a.launchedT > 0) {
        const t = G.actors.find(b => b.juggle && b.alive && b.team !== a.team && dist(a.x, a.y, b.x, b.y) < 3);
        if (t) { a.vz = Math.max(a.vz, t.vz * 0.92 + 3); a.vx = (t.x - a.x) * 2.5; a.vy = (t.y - a.y) * 2.5; a.aim = Math.atan2(t.y - a.y, t.x - a.x); Combat.faceAim(a); a.ghostT = 0; }
      }
    } else if (a.wallT > 0 && a.wallN) {
      a.vz = tune.jumpVel * 0.9 * jm; a.vx = a.wallN[0] * 6; a.vy = a.wallN[1] * 6; a.wallT = 0; a.jumps = 1;
      Sound.play('jump'); Combat.popup(a, 'WALL KICK', '#ffffff'); Render.burst(a.x, a.y, a.z, 6, 'smoke', '#d8d0c0', 2, 0.4);
    } else if (a.jumps < 2) {
      a.vz = tune.doubleJumpVel * jm; a.jumps = 2; Sound.play('jump');
      Render.ring(a.x, a.y, a.z, 0.1, 0.7, '#ffffff', 0.25);
      if (a.traits && a.traits.run === 'glide') a.glide = true;
      Combat.setPose(a, 'roll', 30); a.pose.rot = -200;
    }
  }
  /** J or K: start, chain, buffer, or time a Crimson Spark. */
  api.attackInput = function (btn) {
    const a = G.player; if (!a || a.state === 'dead') return;
    G.combatT = 4;
    if (a.state === 'grab') { if (btn === 'J') Combat.grabStrike(a); else Combat.throwGrab(a, a.aim); return; }
    if (a.state === 'attack') {
      const m = a.move;
      if (a.phase === 0 && m.bf && btn === 'K' && !a.bfPrimed && !a.bfFailed) {
        const left = m.t[0] - a.mt, win = api.bfWindow(a);
        if (left <= win && left >= -0.02) { a.bfPrimed = true; Sound.play('bfReady'); }
        else if (left > win) a.bfFailed = true;
        return;
      }
      a.buffered = btn; // iteration 8: any press during a swing chains (it used to need the second half of the wind-up)
      return;
    }
    if (a.state === 'dodge' || a.state === 'cast' || a.state === 'getup' || a.state === 'land') { if (!(a.state === 'dodge' && a.st < 0.12 && btn === 'J' && Prog.has('dashstrike'))) { buffer(a, btn); return; } }
    if (a.state === 'dodge' && a.st < 0.12 && btn === 'J' && Prog.has('dashstrike')) { a.state = 'move'; a.pose.rot = 0; Combat.startMove(a, 'DASH'); return; }
    if (a.state !== 'move' || a.charging) return;
    if (a.counterT > 0 && btn === 'J' && Prog.has('counter')) { a.counterT = 0; Combat.startMove(a, 'COUNTER'); return; }
    if (a.bfFollow > 0 && btn === 'K') { a.bfFollow = 0; Combat.startMove(a, 'BFX'); return; }
    if (!a.grounded) { if (btn === 'K' && Prog.has('aircombo')) Combat.startMove(a, 'AK'); else Combat.startMove(a, 'A1'); return; }
    if (a.sprinting && btn === 'J' && Prog.has('dashstrike')) { Combat.startMove(a, 'DASH'); return; }
    if (btn === 'K') {
      const t = Combat.autoTarget(a, 2.2);
      if (t && Prog.has('finisher') && !t.boss && !t.dummy && t.hp < t.maxHp * tune.finisherHp && (t.state === 'stun' || t.state === 'down' || t.state === 'hit')) { Combat.startMove(a, 'FINISH', { target: t }); return; }
      if ((held('KeyW') || held('KeyS') || held('ArrowUp') || held('ArrowDown')) && Prog.has('launcher')) { Combat.startMove(a, 'LAUNCH'); return; } // W/S + K: the launcher
      Combat.startMove(a, 'H'); return;
    }
    Combat.startMove(a, 'L1');
  };

  // ---- events from combat -------------------------------------------------------------------
  api.onHit = function (b, info, dmg, bf) { G.combatT = 4; Prog.save.stats.hits++; if (info.tech) Prog.save.stats.techHits++; };
  api.onDummy = function (b, dmg, o) { G.combatT = 4; Prog.save.stats.hits++; Quests.event('dummyHit', { bf: o.bf, dmg }); };
  api.onHurt = function (dmg) { Sound.play('hurt'); Render.shake(2, 0.15); G.combatT = 4; };
  api.onParry = function (a) { Prog.save.stats.parries++; Quests.event('parry'); };
  api.onPerfectDodge = function (a) { Prog.save.stats.perfectDodges++; Quests.event('perfectDodge'); };
  api.onBlackFlash = function (b) { Prog.save.stats.blackFlashes++; Prog.save.mastery.combat = Math.min(50, Prog.save.mastery.combat + 0.5); Quests.event('blackFlash', { chain: G.player.bfChain }); };
  api.onDeath = function () {
    const a = G.player; Sound.play('die'); Combat.setPose(a, 'down', 10); a.vz = 4; a.grounded = false;
    G.deathT = 2.4; Render.flash('#000', 0.6);
  };
  return api;
})();
