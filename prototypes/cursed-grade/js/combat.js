// PROTOTYPE - NOT FOR PRODUCTION
// Question: does moving and fighting as a sorcerer feel fluid and powerful enough that you want to keep going from Grade 4 toward Special Grade?
// Date: 2026-12-19
// combat.js — actors and how they move and fight: physics with a z axis, pose blending, the
// move state machine (chains, air combos, launchers, slams, dash attacks), dodges and perfect
// dodges, blocks and parries, grabs and throws, Crimson Spark, hit reactions and damage.
'use strict';

const G = { // the running game's world state; progression.js keeps what is saved
  zone: null, actors: [], fx: [], player: null, hitstop: 0, slowmo: 0, time: 0, day: 0.3, weather: 'clear', weatherT: 0,
  domain: null, clash: null, cinematic: null, boss: null, messages: [], dmgNums: [], comboN: 0, comboT: 0, bestCombo: 0, popups: [],
};
let actorId = 1;

const Combat = (() => {
  // ---- actors ------------------------------------------------------------------------------
  /** Create an actor. kind: 'player' | 'enemy' | 'ally' | 'npc'. */
  function makeActor(o) {
    const a = Object.assign({
      id: actorId++, kind: 'enemy', team: 'curse', x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, facing: 1, aim: 0,
      hp: 100, maxHp: 100, ce: 0, maxCe: 0, stamina: 100, staminaT: 0, level: 1, dmg: 10, def: 0, speed: 4, size: 0.3,
      draw: 'human', look: null, pose: Object.assign({}, POSES.stand), poseTo: POSES.stand, poseRate: 12, animT: rng() * 10, runPh: 0,
      state: 'move', st: 0, move: null, moveId: null, mt: 0, hitList: null, buffered: null, grounded: true, ground: 0, jumps: 0,
      iframes: 0, invuln: 0, blocking: false, blockPressT: 9, dodgeStart: -9, status: {}, cds: {}, ghosts: [], ghostT: 0, flash: 0,
      poise: 0, poiseDmg: 0, alive: true, alpha: 1, style: null, scale: 1, stun: 0, lastHitBy: null, counterT: 0, bfZone: 0, bfChain: 0,
      wallT: 0, landT: 0, sprintT: 0, moving: false, ai: null, techs: [], buffs: {}, summons: [], hitsTaken: 0,
    }, o);
    a.maxHp = o.maxHp || a.hp; a.hp = Math.min(a.hp, a.maxHp); // o.maxHp, not the default 100: that capped every curse and boss at 100 health
    return a;
  }
  /** Spawn an enemy of a kind at a level near the player's. */
  function spawnEnemy(kind, x, y, lvl = 1, extra = {}) {
    const d = ENEMIES[kind], diff = Tactics.diff().hp;
    const lv = d.boss ? 1 : lvl, k = 1 + (lv - 1) * 0.11;
    const a = makeActor(Object.assign({
      kind: 'enemy', team: 'curse', enemy: kind, def0: d, name: d.name, grade: d.grade, x, y,
      hp: Math.round(d.hp * k * tune.enemyHp * diff), dmg: d.dmg * (1 + (lv - 1) * 0.08) * tune.enemyDmg * diff, speed: d.speed,
      size: d.size, draw: d.draw, look: d.look ? Object.assign({}, d.look) : null, level: lv, poise: d.poise || 0, boss: !!d.boss,
      xp: Math.round(d.xp * (1 + (lv - 1) * 0.12)), yen: Math.round(d.yen * (1 + (lv - 1) * 0.1)), fly: !!d.fly, dummy: !!d.dummy,
      ai: { mode: 'idle', state: 'idle', t: rng() * 2, think: 0, home: { x, y } }, scale: d.size > 0.7 ? 2 : 1,
    }, extra));
    if (d.style) { a.style = d.style; a.weaponDraw = STYLES[d.style].weapon || (d.look && d.look.weapon) || null; }
    if (d.tech) a.techs = [d.tech];
    if (d.techs) a.techs = [pick(d.techs)];
    if (d.look && d.look.weapon) a.weaponDraw = d.look.weapon;
    if (kind === 'curseuser' || kind === 'sorchunter') a.team = 'curse';
    if (d.look && d.look.traits && d.look.traits.height) a.scale = d.look.traits.height;
    if (d.boss) { a.ce = a.maxCe = 300; }
    else if (a.techs.length) { a.ce = a.maxCe = tune.enemyCe; } // curse users and sorcerers can afford their techniques (they had none before)
    a.z = a.fly ? 0 : 0;
    G.actors.push(a);
    return a;
  }
  const opp = (a, b) => a.alive && b.alive && a.team !== b.team && b.team !== 'npc' && a.team !== 'npc' && !(a.team === 'player' && b.team === 'ally') && !(a.team === 'ally' && b.team === 'player');
  function enemiesOf(a) { return G.actors.filter(b => b !== a && opp(a, b) && !b.dummyHidden); }

  // ---- poses ----------------------------------------------------------------------------
  function setPose(a, name, rate = 14) { a.poseTo = typeof name === 'string' ? (POSES[name] || POSES.stand) : name; a.poseRate = rate; }
  function blendPose(a, dt) {
    const k = 1 - Math.exp(-a.poseRate * dt), p = a.pose, t = a.poseTo;
    for (const key in t) if (key !== 'rot' || !a.spinning) p[key] += (t[key] - p[key]) * k;
  }
  /** Procedural run cycle; style changes the arms (ninja run, heavy plod, glide). */
  function runPose(a, frac) {
    const ph = a.runPh, s = Math.sin(ph), c = Math.cos(ph), run = (a.traits && a.traits.run) || 'normal';
    const amp = 18 + frac * 26;
    const p = { lean: 6 + frac * 14, crouch: Math.abs(c) * 1.2 * frac, rot: 0, head: -4 * frac, hF: s * amp, kF: 20 + Math.max(0, -s) * 50 * frac + 10, hB: -s * amp, kB: 20 + Math.max(0, s) * 50 * frac + 10, sF: -s * amp * 0.9, eF: 50 + frac * 30, sB: s * amp * 0.9, eB: 50 + frac * 30, wpn: 0 };
    if (run === 'ninja' && frac > 0.6) { p.sF = -60; p.eF = 10; p.sB = -70; p.eB = 10; p.lean = 30; }
    if (run === 'heavy') { p.lean = 4; p.hF *= 0.7; p.hB *= 0.7; p.sF = 20 - s * 10; p.sB = 20 + s * 10; p.eF = p.eB = 40; }
    if (run === 'glide' && frac > 0.6) { p.hF = 10; p.kF = 20; p.hB = -10; p.kB = 30; p.sF = -20; p.sB = -30; p.eF = p.eB = 10; p.lean = 18; }
    return p;
  }

  // ---- physics ----------------------------------------------------------------------------
  function collide(a, nx, ny) {
    const z = G.zone, r = Math.min(0.32, a.size * 0.8 + 0.05), zz = a.z + (a.fly ? 1 : 0), sw = a.kind === 'player'; // only you can swim
    const ok = (x, y) => World.passable(z, x - r, y - r, zz, sw) && World.passable(z, x + r, y - r, zz, sw) && World.passable(z, x - r, y + r, zz, sw) && World.passable(z, x + r, y + r, zz, sw);
    let hitWall = false;
    if (ok(nx, a.y)) a.x = nx; else { hitWall = true; a.wallN = [sign(a.x - nx), 0]; }
    if (ok(a.x, ny)) a.y = ny; else { hitWall = true; a.wallN = [0, sign(a.y - ny)]; }
    a.x = clamp(a.x, 0.5, z.w - 0.5); a.y = clamp(a.y, 0.5, z.h - 0.5);
    return hitWall;
  }
  function physics(a, dt) {
    // vertical
    const gnd = World.groundAt(G.zone, a.x, a.y);
    a.ground = gnd;
    const juggled = a.state === 'hit' && a.juggle > 0;
    const hover = a.state === 'attack' && a.move && a.move.air && !a.move.dive ? 0.25 : 1;
    if (a.z > gnd + 0.001 || a.vz > 0) {
      a.grounded = false;
      a.vz -= tune.gravity * dt * (juggled ? tune.juggleGravity : 1) * hover * (a.fly ? 0 : 1) * (a.glide ? 0.35 : 1) * (a.buffs.float ? (a.vz < 0 ? 0.25 : 0.5) : 1);
      a.z += a.vz * dt;
      if (a.z <= gnd) {
        const impact = -a.vz; a.z = gnd; a.vz = 0; a.grounded = true; a.jumps = 0;
        onLand(a, impact);
      }
    } else { a.z = gnd; a.grounded = true; a.vz = 0; }
    // horizontal
    const sp = Math.hypot(a.vx, a.vy);
    if (sp > 0.001) {
      const steps = Math.ceil(sp * dt / 0.25);
      for (let i = 0; i < steps; i++) {
        const hit = collide(a, a.x + a.vx * dt / steps, a.y + a.vy * dt / steps);
        if (hit) {
          if (!a.grounded) a.wallT = 0.25;
          if ((a.state === 'hit' || a.thrown) && sp > tune.wallSplatSpeed) { wallSplat(a, sp); break; }
          break;
        }
      }
    }
    if (a.wallT > 0) a.wallT -= dt;
  }
  function onLand(a, impact) {
    if (a.state === 'hit' && a.knockdown) { a.state = 'down'; a.st = a.boss ? 0.5 : 0.9; setPose(a, 'down', 20); dust(a, 6); Sound.play('land'); if (impact > 8) { a.vz = impact * 0.3; a.z += 0.01; a.grounded = false; Render.shake(2); } return; }
    if (a.state === 'hit' && a.juggle > 0) { a.juggle = 0; a.state = 'down'; a.st = 0.7; setPose(a, 'down', 20); dust(a, 6); return; }
    if (a.state === 'attack' && a.move && a.move.dive) { diveImpact(a); return; }
    if (a.state === 'attack' && a.move && a.move.air) { endMove(a); }
    if (impact > 6) { a.landT = 0.12; dust(a, impact > 12 ? 8 : 4); if (a === G.player) Sound.play('land'); }
    a.glide = false;
  }
  function dust(a, n) { Render.burst(a.x, a.y, a.z, n, 'smoke', ['#d8d0c0', '#b8b0a0'], 2, 0.5); }
  function wallSplat(a, sp) {
    const dmg = Math.round(sp * 1.6 * Identity.wallSplat(a));
    hurt(a, dmg, a.lastHitBy, { noReact: true });
    a.vx = -a.vx * 0.3; a.vy = -a.vy * 0.3; a.vz = 3; a.knockdown = true; a.thrown = false;
    Render.shake(4, 0.25); Render.burst(a.x, a.y, a.z + 0.6, 14, 'debris', ['#8a8680', '#6a6660', '#b8b0a0'], 5, 0.9);
    Sound.play('crumble'); popup(a, 'WALL SPLAT', '#ffd84f');
    // break a destructible prop if that is what we hit
    for (const p of G.zone.props) if (p.alive && p.hp > 0 && Math.abs(p.x - a.x) < 1.3 + p.w / 2 && Math.abs(p.y - a.y) < 1.3 + p.h / 2) damageProp(p, 999, Math.atan2(a.vy, a.vx));
  }
  function separate() {
    const A = G.actors;
    for (let i = 0; i < A.length; i++) {
      const a = A[i]; if (!a.alive || a.fly || a.state === 'grabbed') continue;
      for (let j = i + 1; j < A.length; j++) {
        const b = A[j]; if (!b.alive || b.fly || b.state === 'grabbed') continue;
        if (Math.abs(a.z - b.z) > 1) continue;
        const dx = b.x - a.x, dy = b.y - a.y, r = a.size + b.size + 0.05, d2 = dx * dx + dy * dy;
        if (d2 < r * r && d2 > 1e-6) {
          const d = Math.sqrt(d2), push = (r - d) * 0.5, nx = dx / d, ny = dy / d;
          const wa = a.boss ? 0.15 : b.boss ? 0.85 : 0.5;
          collide(a, a.x - nx * push * 2 * wa, a.y - ny * push * 2 * wa); collide(b, b.x + nx * push * 2 * (1 - wa), b.y + ny * push * 2 * (1 - wa));
        }
      }
    }
  }

  // ---- moves ------------------------------------------------------------------------------
  function hasSkill(a, id) { return a !== G.player || !Prog.save || Prog.has(id); }
  const NOPOSE = ['stand', 'stand', 'stand'];
  function moveSet(a) { return STYLES[a.style || 'brawler'].moves; }
  const BFX = mv({ name: 'Crimson Spark Rush', pose: ['hayW', 'hay', 'fight'], t: [0.05, 0.22, 0.32], dmg: 1.1, lunge: 9, kb: 10, lift: 5, multi: 3, knockdown: true, hs: 'heavy', shake: 6, bf: true, sfx: 'swingHeavy', trail: 'fist', crit: true });
  function getMove(a, id) { if (id === 'BFX') return BFX; if (id === 'ally' && a.moveDef) return a.moveDef; if (a.def0 && a.def0.moves && a.def0.moves[id]) return a.def0.moves[id]; return moveSet(a)[id]; }
  /** Begin a move: pose to its windup, aim at the best target, reset the hit list. */
  function startMove(a, id, opts = {}) {
    let m = getMove(a, id);
    if (!m) return false;
    if (m.req && !hasSkill(a, m.req)) return false;
    if (a === G.player) Tactics.onPlayerMove(id);
    a.state = 'attack'; a.move = m; a.moveId = id; a.mt = 0; a.phase = 0; a.hitList = new Set(); a.buffered = null; a.multiI = 0;
    a.bfPrimed = false; a.bfFailed = false; a.spinning = !!m.spin;
    a.infused = false;
    if (a === G.player && (m.hs === 'heavy') && a.ce >= 8 && !m.air) { a.ce -= 8; a.infused = true; }
    setPose(a, (m.pose || NOPOSE)[0], 30 / Math.max(0.5, m.t[0] * 10));
    const tgt = opts.target || autoTarget(a, (m.reach || 1.2) * (STYLES[a.style || 'brawler'].reach || 1) + 2.2);
    if (tgt) { a.aim = Math.atan2(tgt.y - a.y, tgt.x - a.x); a.atkTarget = tgt; } else a.atkTarget = null;
    faceAim(a);
    if (a === G.player && tgt && m.hs === 'heavy' && !m.air && FX.tryHeavyInto(a, tgt)) return true;
    if (m.dive) { a.vz = 2; }
    if (m.air) { a.vz = Math.max(a.vz, 2.2); a.vx *= 0.3; a.vy *= 0.3; }
    if (m.hop) { a.vz = m.hop; a.grounded = false; }
    if (m.finisher) { G.cinematic = { kind: 'finisher', t: 0, dur: m.t[0] + m.t[1] + 0.3, actor: a }; Render.zoomPunch(1.25); FX.cinema(m.t[0] + m.t[1] + 0.6, { slow: 1, zoom: 1.2, focus: a, pri: 1, title: 'FINISHER' }); }
    a.glowHand = a.infused ? '#5ab0ff' : null;
    return true;
  }
  function faceAim(a) { const sx = Math.cos(a.aim) - Math.sin(a.aim); if (Math.abs(sx) > 0.05) a.facing = sx > 0 ? 1 : -1; }
  /** Nearest valid enemy in reach, favouring the input direction (the "sure strike"). */
  function autoTarget(a, range, dirA = null) {
    let best = null, bs = 1e9;
    const da = dirA ?? (a === G.player && G.player.inputA != null ? G.player.inputA : a.aim);
    for (const b of enemiesOf(a)) {
      if (b.state === 'dead' || b.dummyHidden) continue;
      const d = dist(a.x, a.y, b.x, b.y); if (d > range + b.size) continue;
      const ad = Math.abs(angleDiff(da, Math.atan2(b.y - a.y, b.x - a.x)));
      const score = d + ad * 1.4 - (b === a.lockTarget ? 2 : 0);
      if (score < bs) { bs = score; best = b; }
    }
    return best;
  }
  function endMove(a) {
    a.state = 'move'; a.move = null; a.moveId = null; a.spinning = false; a.pose.rot = 0; a.glowHand = null;
    setPose(a, a.kind === 'player' || a.style ? 'fight' : 'stand', 10);
  }
  function updateMove(a, dt) {
    const m = a.move, [t0, t1, t2] = m.t, spd = a === G.player ? (STYLES[a.style].speed || 1) : 1;
    a.mt += dt * spd;
    const mt = a.mt;
    // lunge toward the target, stopping short of it
    if (mt < t0 + t1 && m.lunge) {
      let L = m.lunge;
      if (a.atkTarget && a.atkTarget.alive) { const d = dist(a.x, a.y, a.atkTarget.x, a.atkTarget.y); if (d < 0.75 + a.atkTarget.size) L = 0; else L = Math.min(L, (d - 0.6) / Math.max(0.05, t0 + t1 - mt) + 1); a.aim = Math.atan2(a.atkTarget.y - a.y, a.atkTarget.x - a.x); faceAim(a); }
      a.vx = Math.cos(a.aim) * L; a.vy = Math.sin(a.aim) * L;
      if (m.slide && a.grounded) a.ghostT = 0;
    } else if (a.grounded) { a.vx *= 0.75; a.vy *= 0.75; }
    if (a.phase === 0 && mt >= t0) {
      a.phase = 1; setPose(a, (m.pose || NOPOSE)[1], 45);
      if (m.sfx) Sound.play(m.sfx); else Sound.play('swing', 1 + rng() * 0.2);
      if (m.dive) a.vz = -24;
      if (m.proj && Tech.enemyProjectile) Tech.enemyProjectile(a, m);
      if (m.roar) { Sound.play('roar'); Render.shake(3, 0.5); Render.ring(a.x, a.y, 0.3, 0.2, m.reach, '#e8d8f0', 0.5, 2); }
      if (m.trail) trailFx(a, m);
    }
    if (a.phase === 1) {
      if (m.spin) a.pose.rot = -360 * m.spin * clamp((mt - t0) / t1, 0, 1);
      if (!m.dive || a.grounded) {
        const n = m.multi || 1, slot = Math.min(n - 1, Math.floor(((mt - t0) / t1) * n));
        if (slot !== a.multiI) { a.multiI = slot; a.hitList.clear(); if (m.trail) trailFx(a, m); }
        meleeHits(a, m);
      }
      if (m.dive && !a.grounded) { a.mt = Math.min(a.mt, t0 + t1 * 0.9); a.vx *= 0.9; a.vy *= 0.9; }
      if (mt >= t0 + t1) { a.phase = 2; setPose(a, (m.pose || NOPOSE)[2], 8); a.spinning = false; a.pose.rot = 0; }
    }
    if (a.phase === 2) {
      // chain into the buffered input once the swing has finished
      if (a.buffered && mt >= t0 + t1 + t2 * 0.2) {
        const nx = (a.buffered === 'J' && a.bfFollow > 0 && false) ? null : m.next && m.next[a.buffered];
        const b = a.buffered; a.buffered = null;
        if (nx && getMove(a, nx) && (!getMove(a, nx).req || hasSkill(a, getMove(a, nx).req))) { startMove(a, nx); return; }
        if (a === G.player) { endMove(a); Player.attackInput(b); return; }
      }
      if (mt >= t0 + t1 + t2) endMove(a);
    }
  }
  function trailFx(a, m) {
    const col = a.infused ? '#5ab0ff' : a.bfZone > 0 ? '#ff3a4a' : m.trail === 'blade' || m.trail === 'thrust' ? '#e8f4ff' : '#ffffff';
    G.fx.push(Tech.makeTrail(a, m, col));
  }
  /** Melee hit test: inside reach (+ target size), inside the arc, within z reach. */
  function meleeHits(a, m) {
    const sty = STYLES[a.style || 'brawler'] || STYLES.brawler, reach = (m.reach || 1.2) * (a.style ? sty.reach : 1) * (a.scale > 1.5 ? 1.6 : 1) * (a.buffs.blade ? 1.4 : 1) * (a === G.player ? Arms.reachMul() : 1);
    if (a === G.player && !a.hitList.has('arms')) { a.hitList.add('arms'); Arms.swing(a, m); } // special grade tools act once per swing
    for (const b of G.actors) {
      if (b === a || !opp(a, b) || a.hitList.has(b.id) || b.state === 'dead') continue;
      const d = dist(a.x, a.y, b.x, b.y);
      if (d > reach + b.size) continue;
      if (Math.abs((b.z + (b.fly ? 0.8 : 0)) - a.z) > (m.z || 1.3) + (b.size > 0.7 ? 1 : 0)) continue;
      const ad = Math.abs(angleDiff(a.aim, Math.atan2(b.y - a.y, b.x - a.x)));
      if (m.arc < 360 && ad > (m.arc / 2) * DEG + (d < 0.6 ? 1.5 : 0)) continue;
      if (FX.tryClash(a, b, m)) return;
      a.hitList.add(b.id);
      const base = a.dmg * (a === G.player ? Player.dmgMul() : 1);
      const info = {
        dmg: base * m.dmg * (a.infused ? 1.35 : 1), kb: m.kb, lift: m.lift || 0, stun: m.stun, knockdown: m.knockdown, launch: m.launch, spike: m.spike,
        hs: m.hs, shake: m.shake, crit: m.crit, bf: m.bf, slam: m.slam, finisher: m.finisher, move: m,
      };
      if (a === G.player) Arms.before(a, b, m, info); // weapon traits: pierce, burn, pins, nullify, stored impact
      if (hit(a, b, info) && a === G.player) Arms.after(a, b, m, info);
    }
    // props in the swing
    for (const p of G.zone.props) if (p.alive && p.hp > 0 && !a.hitList.has('p' + p.tx + ',' + p.ty) && dist(a.x, a.y, p.x, p.y) < reach + 0.6) { a.hitList.add('p' + p.tx + ',' + p.ty); damageProp(p, a.dmg * m.dmg * (m.hs === 'heavy' ? 1.6 : 1), Math.atan2(p.y - a.y, p.x - a.x)); }
    // buildings in the swing (only when you are strong enough: wreck.js)
    if (a === G.player) { const wp = Prog.weapon(); Wreck.hit(a, a.x + Math.cos(a.aim) * reach * 0.6, a.y + Math.sin(a.aim) * reach * 0.6, reach * 0.6, a.dmg * Player.dmgMul() * m.dmg * (m.hs === 'heavy' ? 1.6 : 1), a.aim, wp && wp.breakerMul || 1); }
  }
  function diveImpact(a) {
    const m = a.move;
    a.phase = 1; a.mt = m.t[0] + m.t[1] * 0.95;
    Render.shake(m.shake || 5, 0.3); Sound.play('slam');
    Render.ring(a.x, a.y, 0, 0.3, m.reach, '#f4f0e0', 0.4, 2); Render.burst(a.x, a.y, 0, 18, 'debris', ['#8a8680', '#a89c88', '#6a5e4e'], 6, 0.9);
    crater(a.x, a.y, m.reach * 0.6); FX.cracks(a.x, a.y, m.reach * 0.8); FX.impact(a.x, a.y, 0.3, '#fff', 1.6);
    meleeHits(a, m);
  }
  function crater(x, y, r) { FX.addDecal({ x, y, r, t: 0, kind: 'crater' }); }

  // ---- damage ------------------------------------------------------------------------------
  /**
   * Resolve one hit from a to b. info: dmg, kb, lift, stun, knockdown, launch, spike, hs, shake,
   * crit, bf, tech (bool), noBlock, status {name: seconds}, from {x,y}, element, pierce, color.
   */
  function hit(a, b, info) {
    if (!b.alive || b.state === 'dead') return false;
    if (b.dummyHidden) return false;
    const fromX = info.from ? info.from.x : a.x, fromY = info.from ? info.from.y : a.y;
    const dirA = Math.atan2(b.y - fromY, b.x - fromX);
    // dodging: invulnerable frames, and the perfect dodge
    if (b.iframes > 0 || b.invuln > 0) {
      if (b === G.player && b.state === 'dodge' && G.time - b.dodgeStart < tune.perfectDodgeWindow + 0.08 + (Lore.fx().keen ? tune.keenDodge : 0) && !b.perfectUsed) perfectDodge(b, a);
      return false;
    }
    // iteration 9: the player's technique win conditions that stop a hit before it lands (Orbit Wall, Frame Skip, Body Double, cover, Lost Track)
    if (b === G.player && WinCon.intercept(a, b, info)) return false;
    // the Orbit Wall, domain amplification and other technique guards before the block
    // a nullifying weapon or a Zero Energy body passes through technique guards (codex interactions)
    const guardPass = info.nullify || (a === G.player && Lore.trait() === 'zeroce' && !info.tech);
    if (b.techGuard && Tech.guard && !guardPass && Tech.guard(b, a, info)) return false;
    // blocking and parrying
    const facingHit = Math.abs(angleDiff(b.aim, dirA + Math.PI)) < 1.9 || info.tech;
    if (b.blocking && facingHit && a.ai && a.ai.crush && info.hs === 'heavy' && b.state === 'move') { a.ai.crush = false; guardBreak(b); }
    if (b.blocking && facingHit && !info.noBlock && b.state === 'move') {
      if (b.blockPressT < tune.parryWindow && !info.tech) { parry(b, a); return false; }
      let cost = tune.blockStamina * (info.hs === 'heavy' ? 1.8 : 1) * (b === G.player && Prog.has && Prog.has('tough2') ? 0.6 : 1);
      if (b.boss) cost *= 0.4;
      b.stamina -= cost; b.staminaT = 0.8;
      const dmg = Math.max(1, Math.round(info.dmg * (1 - tune.blockReduction)));
      hurt(b, dmg, a, { noReact: true, blocked: true });
      b.vx = Math.cos(dirA) * (info.kb || 2) * 0.5; b.vy = Math.sin(dirA) * (info.kb || 2) * 0.5;
      Sound.play('block'); Render.burst(b.x + Math.cos(dirA + Math.PI) * 0.3, b.y + Math.sin(dirA + Math.PI) * 0.3, b.z + 0.8, 6, 'spark', ['#ffe9a0', '#fff'], 4, 0.25);
      G.hitstop = Math.max(G.hitstop, 0.035);
      if (b.stamina <= 0) { b.stamina = 0; guardBreak(b); }
      return true;
    }
    // damage
    if (a === G.player) info = Object.assign({}, info); // one copy per target: signature and win-condition marks must not leak to the next foe in an area
    const idk = a === G.player ? Identity.deal(a, b, info) : 1;
    let dmg = info.dmg * idk, crit = !!info.crit;
    if (a === G.player && !crit && rng() < Player.critChance() + (a.buffs.streak ? tune.streakCrit : 0)) crit = true;
    if (b.marked && a === G.player) { crit = true; }
    if (crit) dmg *= 1.5;
    if (b.status.frozen > 0 && info.hs === 'heavy') { dmg *= 1.8; b.status.frozen = 0; if (a === G.player) Identity.shatter(a, b); Render.burst(b.x, b.y, b.z + 0.7, 16, 'shard', ['#bfe8ff', '#fff', '#8ad0ff'], 5, 0.8); Sound.play('glass'); popup(b, 'SHATTER', '#bfe8ff'); }
    if (b.buffs.mass) dmg *= 0.5;
    if (b.buffs.soulshape) dmg *= 0.7;
    if (b.buffs.ward) { dmg *= 1 - tune.wardBlock; if (rng() < 0.3) Render.ring(b.x, b.y, b.z + 0.8, 0.3, 0.9, '#8affc0', 0.25); }
    if (b.status.echo > 0 && a.team !== b.team) { dmg *= 1 + tune.echoBonus; if (rng() < 0.5) Render.ring(b.x, b.y, b.z + 0.8, 0.2, 0.9, '#e8a8ff', 0.25); }
    // Crimson Spark
    let bf = false;
    if (info.bf && a.bfPrimed && !a.bfFailed && info.move === a.move) { bf = true; a.bfPrimed = false; }
    if (info.bf && a.boss && a.def0 && (a.enemy === 'sukuna' || a.enemy === 'mahito') && rng() < 0.08) bf = true;
    if (bf) dmg *= tune.bfMult * (1 + Math.min(4, a.bfChain) * 0.08);
    const def = Math.max(0, (b.def || 0) + (b === G.player ? Player.defense() : 0) - (b.rot || 0) * tune.rotArmour);
    if (!info.pierce) dmg *= 60 / (60 + def);
    dmg = Math.max(1, Math.round(dmg * (0.92 + rng() * 0.16)));
    // poise: heavy enemies shrug off light hits until it breaks
    let react = true;
    if (b.poise > 0 && !bf && !info.launch && !info.finisher) {
      b.poiseDmg += info.hs === 'heavy' ? 2 : 1;
      if (b.poiseDmg < b.poise * (b.boss ? 3 : 2)) react = false; else b.poiseDmg = 0;
    }
    if (b.buffs.mass || b.buffs.armor) react = false;
    if (react && b === G.player && WinCon.steady(b)) react = false;
    b.lastHitBy = a;
    if (a === G.player && a.techs[0] === 'luck' && a.team !== b.team) a.odds = Math.min(0.95, (a.odds || 0) + tune.luckPerHit);
    hurt(b, dmg, a, { crit, bf });
    if (a === G.player) { Identity.after(a, b, info, dmg); a.lastFoe = b; a.lastFoeT = G.time; }
    if (b === G.player && react) Tactics.onTeamHit(a, b);
    if (!b.alive) react = false; // a killing blow: the body is flung below, but it stays dead (this line used to set 'hit' and the corpse got up and kept chasing)
    // reaction
    if (!b.alive && !b.dummy) {
      const kb = (info.kb || 2) * (bf ? 1.8 : 1) * (b.boss ? 0.45 : 1) * (a.weaponKb || 1) * 1.4;
      b.vx = Math.cos(dirA) * kb; b.vy = Math.sin(dirA) * kb; b.vz = Math.max(b.vz, info.launch ? tune.launchVel * 0.7 : 3.5); b.grounded = false;
    }
    if (react && !b.dummy) {
      b.state = 'hit'; b.move = null; b.spinning = false; b.pose.rot = 0;
      b.st = (info.stun || 0.35) * (b.boss ? 0.5 : 1) * (bf ? 1.6 : 1);
      b.knockdown = !!info.knockdown || bf;
      const kb = (info.kb || 2) * (bf ? 1.8 : 1) * (b.boss ? 0.45 : 1) * (a.weaponKb || 1) * Identity.kbMul(a, b);
      b.vx = Math.cos(dirA) * kb; b.vy = Math.sin(dirA) * kb;
      if (info.launch) { b.vz = tune.launchVel * (b.boss ? 0.6 : 1); b.juggle = 1; b.knockdown = false; b.st = 1.1; b.z += 0.05; b.grounded = false; if (a === G.player) a.launchedT = 0.6; }
      else if (info.spike && !b.grounded) { b.vz = -16; b.knockdown = true; }
      else if (!b.grounded) { b.vz = Math.max(b.vz, 2.4) + (info.lift || 0) * 0.3; b.juggle = 1; b.st = Math.max(b.st, 0.5); }
      else if (info.lift) { b.vz = info.lift * (b.boss ? 0.5 : 1); b.grounded = false; b.z += 0.02; }
      setPose(b, rng() < 0.5 ? 'hurt' : 'hurt2', 40);
      b.ai && (b.ai.mode = 'hurt');
    } else if (b.dummy) { b.flash = 0.1; }
    b.flash = 0.09;
    for (const k in (info.status || {})) applyStatus(b, k, info.status[k], a);
    // feel: hitstop, shake, sparks, sound, numbers
    const hs = bf ? tune.bfHitstop : info.hs === 'heavy' ? tune.hitstopHeavy : tune.hitstopLight;
    G.hitstop = Math.max(G.hitstop, hs * (a === G.player || b === G.player ? 1 : 0.5));
    Render.shake((info.shake || 1) * (bf ? 3 : 1), bf ? 0.45 : 0.18);
    const hx = lerp(a.x, b.x, 0.7), hy = lerp(a.y, b.y, 0.7), hz = b.z + 0.7 * (b.scale || 1);
    const sparkCol = info.color || (a.team === 'player' || a.team === 'ally' ? (a.infused ? ['#8ad0ff', '#fff', '#5ab0ff'] : ['#fff8d0', '#ffd84f', '#fff']) : ['#ff6a6a', '#fff', '#c0392b']);
    Render.burst(hx, hy, hz, info.hs === 'heavy' ? 12 : 6, 'spark', sparkCol, info.hs === 'heavy' ? 7 : 5, 0.3);
    if (b.draw !== 'human' && !b.dummy) Render.burst(hx, hy, hz, 4, 'blood', ['#3a1a4a', '#6a2a5a'], 3, 0.8);
    else if (!b.dummy) Render.burst(hx, hy, hz, 2, 'blood', ['#a01a2a'], 2, 0.6);
    if (info.slam) { crater(b.x, b.y, 0.9); Render.burst(b.x, b.y, 0, 10, 'debris', ['#8a8680', '#6a5e4e'], 5, 0.8); }
    if (info.hs === 'heavy') { Render.ring(hx, hy, hz, 0.1, 0.9, '#fff', 0.18); FX.impact(hx, hy, hz, sparkCol[0], 1.2); }
    else if (a === G.player || b === G.player) FX.impact(hx, hy, hz, sparkCol[0], 0.6);
    if (info.slam) FX.cracks(b.x, b.y, 0.9);
    if ((info.finisher || crit && info.hs === 'heavy' || info.launch) && (a === G.player || b === G.player)) { FX.impactFrame(); FX.speedLines(hx, hy, hz, sparkCol[0]); }
    if (bf) { blackFlashFx(a, b, hx, hy, hz); FX.impactFrame(0.1); if (a === G.player) FX.cinema(0.75, { slow: 0.25, zoom: 1.12, focus: b, title: 'CRIMSON SPARK', col: '#ff3a4a' }); FX.speedLines(hx, hy, hz, '#ff1a2a', 0.5); FX.impact(hx, hy, hz, '#ff1a2a', 2.4); }
    else Sound.play(info.hs === 'heavy' ? 'hitHeavy' : 'hit', 0.9 + rng() * 0.3);
    if (a === G.player || a.team === 'ally') { comboHit(); if (crit) Render.zoomPunch(1.03); }
    if (b === G.player) { Render.flash('#ff2030', 0.12); }
    if (a === G.player) Player.onHit(b, info, dmg, bf);
    if (a === G.player) Flow.onHit(a, b, info, crit, bf);
    return true;
  }
  /** Apply damage, numbers and death. */
  function hurt(b, dmg, a, o = {}) {
    if (!b.alive && !b.dummy) return; // a corpse takes no more damage: burns and bleeds used to re-kill it each tick, restart its fade and count the kill again
    if (b.dummy) { b.dummyDmg = (b.dummyDmg || 0) + dmg; dmgNum(b, dmg, o); if (a === G.player) Player.onDummy(b, dmg, o); return; }
    if (b === G.player && Player.godMode) dmg = 0;
    if (b === G.player) { dmg *= Lore.fx().taken; dmg = Identity.taken(b, a, o, dmg); }
    if (G.spar) dmg = Lore.sparGuard(b, dmg);
    b.hp -= dmg; b.hitsTaken++;
    if (b === G.player) { Player.onHurt(dmg); Flow.onHurt(dmg); }
    dmgNum(b, dmg, o);
    if (b.hp <= 0) die(b, a);
  }
  function dmgNum(b, dmg, o) {
    G.dmgNums.push({ x: b.x, y: b.y, z: b.z + 1.4 * (b.scale || 1), v: dmg, t: 0, crit: o.crit, bf: o.bf, blocked: o.blocked, player: b === G.player, dx: (rng() - 0.5) * 0.6 });
    if (G.dmgNums.length > 40) G.dmgNums.shift();
  }
  function popup(b, text, col) { G.dmgNums.push({ x: b.x, y: b.y, z: b.z + 2 * (b.scale || 1), text, col, t: 0, dx: 0 }); }
  function die(b, a) {
    b.hp = 0; b.alive = false; b.state = 'dead'; b.st = 0; b.move = null;
    if (b.kind === 'player') { Player.onDeath(); return; }
    if (b.companion) Lore.companionDown(b);
    setPose(b, 'down', 20);
    b.vz = Math.max(b.vz, 3); b.grounded = false;
    if (b.draw !== 'human' || b.kind === 'enemy') {
      Sound.play(b.boss ? 'roar' : 'curseDie');
      Render.burst(b.x, b.y, b.z + 0.6, b.boss ? 60 : 18, 'ce', ['#3a1a4a', '#7a2a8a', '#1a0a1a', '#c070ff'], b.boss ? 5 : 3, 1.2);
    }
    if (b.kind === 'enemy') Prog.onKill(b, a);
    if (b.kind === 'enemy') Flow.onKill(b, a);
    if (b.kind === 'enemy') Identity.kill(b, a);
    if (b.ai) b.ai.state = 'defeated';
    if (b.boss && b.persona && b.persona.lose) popup(b, b.persona.lose, '#ffd84f');
    if (b.summonOf) { Identity.summonLost(b); const o = b.summonOf; o.summons = o.summons.filter(s => s !== b); }
    // grabbed?
    for (const o of G.actors) if (o.grabbing === b) { o.grabbing = null; o.state = 'move'; }
  }
  function applyStatus(b, k, t, a) {
    if (b.dummy) return;
    if (b.boss && (k === 'frozen' || k === 'stop')) t *= 0.4;
    t = WinCon.status(b, k, t, a);
    // wet (Undertow): frost holds twice as long; fire goes out in steam; soaking puts out a burn
    if (k === 'frozen' && b.status.wet > 0) { t *= tune.wetFreeze; popup(b, 'DEEP FREEZE', '#bfe8ff'); }
    if (k === 'burn' && b.status.wet > 0) { b.status.wet = Math.max(0, b.status.wet - 2); popup(b, 'STEAM', '#e8f0ff'); Render.burst(b.x, b.y, b.z + 0.8, 8, 'smoke', ['#e8f0ff', '#c8d8e8'], 2, 0.7); return; }
    if (k === 'wet' && b.status.burn > 0) { b.status.burn = 0; popup(b, 'STEAM', '#e8f0ff'); }
    // iteration 8: the player cannot be frozen, stopped or dazed back to back forever: after one, a short guard
    if (b === G.player && (k === 'frozen' || k === 'stop' || k === 'dizzy')) {
      if (G.time < (b.ccGuard || 0)) { if (!(b.status[k] > 0)) return; t = Math.min(t, 0.2); }
      t = Math.min(t, tune.ccMax); b.ccGuard = G.time + t + tune.ccGuard;
    }
    b.status[k] = Math.max(b.status[k] || 0, t);
    if (k === 'burn' || k === 'bleed' || k === 'soul') b.status[k + 'Src'] = a;
  }
  function parry(b, a) { if (b === G.player) Flow.onPerfect();
    Sound.play('parry'); Render.flash('#ffffff', 0.25); Render.zoomPunch(1.06);
    G.hitstop = Math.max(G.hitstop, 0.16); Render.shake(3, 0.2);
    Render.burst(lerp(a.x, b.x, 0.5), lerp(a.y, b.y, 0.5), b.z + 0.9, 18, 'spark', ['#fff', '#ffe9a0', '#8ad0ff'], 7, 0.4);
    Render.ring(b.x, b.y, b.z + 0.8, 0.1, 1.4, '#ffe9a0', 0.3, 2);
    stagger(a, a.boss ? 0.9 : 1.6);
    b.counterT = 0.9; popup(b, 'PARRY', '#ffe9a0');
    if (b === G.player) { Player.onParry(a); Identity.perfect(b); }
    else if (b.ai) b.ai.punish = 0.8;
  }
  function stagger(a, t) { if (!a.alive) return; a.state = 'stun'; a.st = t; a.move = null; a.spinning = false; a.pose.rot = 0; setPose(a, 'dizzy', 15); a.vx *= 0.2; a.vy *= 0.2; }
  function guardBreak(b) { Sound.play('glass'); popup(b, 'GUARD BREAK', '#ff6a6a'); stagger(b, 1.3); b.blocking = false; }
  function perfectDodge(b, a) { if (b === G.player) Flow.onPerfect();
    b.perfectUsed = true; b.counterT = 1.0;
    G.slowmo = tune.slowmoTime; Sound.play('perfect'); Render.flash('#8ad0ff', 0.25); Render.zoomPunch(1.05);
    popup(b, 'PERFECT DODGE', '#8ad0ff');
    if (b === G.player) { Player.onPerfectDodge(a); Identity.perfect(b); }
  }
  /** The Crimson Spark itself: inverted frames, black-red lightning, a shockwave and a boom. */
  function blackFlashFx(a, b, hx, hy, hz) {
    Sound.play('blackFlash');
    Render.cam.invert = 0.16; Render.zoomPunch(1.12); Render.shake(9, 0.55);
    G.fx.push(Tech.makeBlackFlash(hx, hy, hz));
    Render.burst(hx, hy, hz, 30, 'spark', ['#000', '#ff1a2a', '#1a0005', '#ff5a5a'], 10, 0.6);
    Render.ring(hx, hy, hz, 0.2, 2.6, '#ff1a2a', 0.45, 2); Render.ring(hx, hy, hz, 0.1, 1.6, '#000', 0.35, 3);
    crater(b.x, b.y, 1.1);
    if (a === G.player || a.team === 'ally') {
      a.bfZone = tune.bfZoneTime; a.bfChain = (a.bfChain || 0) + 1; a.ce = Math.min(a.maxCe, a.ce + tune.bfCeRestore); a.bfFollow = 0.7;
      popup(b, a.bfChain > 1 ? 'CRIMSON SPARK X' + a.bfChain : 'CRIMSON SPARK', '#ff2a3a');
      if (a === G.player) Player.onBlackFlash(b);
    } else popup(b, 'CRIMSON SPARK', '#ff2a3a');
  }
  function comboHit() {
    G.comboN = G.comboT > 0 ? G.comboN + 1 : 1; G.comboT = 2.2;
    if (G.comboN > G.bestCombo) G.bestCombo = G.comboN;
  }
  /** Damage a breakable prop; ang is the direction of the blow (it falls that way). */
  function damageProp(p, dmg, ang) {
    if (!p.alive || p.hp <= 0) return;
    if (p.maxHp === undefined) { p.maxHp = p.hp * tune.propHp; p.hp = p.maxHp; }
    p.hp -= dmg; p.shakeT = 0.15;
    if (ang === undefined) ang = rng() * TAU;
    Render.burst(p.x, p.y, 0.6, 2, 'debris', [p.debris || '#8a8680'], 2, 0.5);
    if (p.hp <= 0) {
      p.alive = false; World.clearProp(G.zone, p);
      const col = p.debris || '#8a8680';
      Render.burst(p.x, p.y, 0.5, 16, 'debris', [col, shade(col, -0.3), '#ddd'], 5, 1);
      Render.burst(p.x, p.y, 0.3, 6, 'smoke', ['#d8d0c0'], 2, 0.8);
      Sound.play(p.kind === 'vending' || p.kind === 'car' || p.kind === 'lamp' ? 'glass' : 'crumble'); Render.shake(2);
      if (p.topple) { FX.topple(p, ang, G.player); Render.burst(p.x, p.y, 0.2, 8, 'debris', [col], 3, 0.6); }
      else FX.rubble(p.x, p.y, col, 6 + p.w * 4, 0.35 + p.w * 0.25);
      if (p.kind === 'lamp') Render.burst(p.x, p.y, 1.2, 14, 'spark', ['#fff8d0', '#8ad0ff'], 5, 0.4);
      if (p.kind === 'car' || p.kind === 'carv' || (p.explode && rng() < p.explode)) explodeProp(p);
      if (p.loot && rng() < p.loot) Prog.dropLoot(p.x, p.y, rng() < 0.5 ? 'yen' : 'onigiri');
      Prog.stat('propsBroken');
    }
  }
  function explodeProp(p) {
    Sound.play('explode'); Render.shake(6, 0.4); Render.flash('#ffb060', 0.15);
    Render.burst(p.x, p.y, 0.5, 26, 'ember', ['#ffd24a', '#f07a2a', '#c0392b', '#fff4c0'], 5, 1);
    Render.burst(p.x, p.y, 0.8, 10, 'smoke', ['#3a3430', '#5a5048'], 2, 1.6);
    Render.ring(p.x, p.y, 0.2, 0.3, 2.4, '#ffb060', 0.4, 2);
    FX.impact(p.x, p.y, 0.8, '#ffb060', 2); FX.cracks(p.x, p.y, 1.4, '#1a1008');
    G.zone.decals.push({ x: p.x, y: p.y, r: 1.4, kind: 'scorch', t: 0 });
    hitArea(null, p.x, p.y, 2.2, { dmg: 25, kb: 7, lift: 5, knockdown: true, hs: 'heavy', team: 'none' });
  }
  /** Area damage from a point. info.team: which side it belongs to ('player' hits curses). */
  function hitArea(src, x, y, r, info) {
    const list = [];
    for (const b of G.actors) {
      if (!b.alive || b.state === 'dead' || b.dummyHidden) continue;
      if (src && !opp(src, b)) continue;
      if (!src && info.team === 'none' && b === G.player && dist(x, y, b.x, b.y) > r * 0.6) continue;
      if (dist(x, y, b.x, b.y) > r + b.size) continue;
      if (info.zmax !== undefined && b.z > info.zmax) continue;
      list.push(b);
    }
    for (const b of list) hit(src || { x, y, team: 'none', dmg: 0, buffs: {}, aim: 0 }, b, Object.assign({ from: { x, y } }, info));
    if (info.props !== false) for (const p of G.zone.props) if (p.alive && p.hp > 0 && dist(x, y, p.x, p.y) < r + 0.5) damageProp(p, info.dmg * 2 * (info.tech && r > 3 ? 3 : 1), Math.atan2(p.y - y, p.x - x));
    if (info.props !== false && src === G.player) Wreck.hit(src, x, y, r, info.dmg * (info.tech ? 2 : 1), info.from ? Math.atan2(y - info.from.y, x - info.from.x) : 0, info.tech && r > 3 ? 2 : 1);
    return list.length;
  }

  // ---- grabs -----------------------------------------------------------------------------
  function tryGrab(a) {
    const t = autoTarget(a, 1.3);
    if (!t || t.state === 'down' || t.fly) { startMoveSafe(a, 'L1'); return; }
    if (t.boss || t.size > 0.5) { popup(t, 'TOO HEAVY', '#ffd84f'); stagger(a, 0.3); return; }
    a.state = 'grab'; a.st = 2.4; a.grabbing = t; a.grabHits = 0; setPose(a, 'grab', 30);
    t.state = 'grabbed'; t.move = null; t.st = 2.4; setPose(t, 'hurt', 20);
    Sound.play('grab'); G.hitstop = 0.06;
  }
  function startMoveSafe(a, id) { if (!startMove(a, id)) startMove(a, 'L1'); }
  function grabUpdate(a, dt) {
    const t = a.grabbing;
    if (!t || !t.alive) { a.state = 'move'; a.grabbing = null; return; }
    t.x = a.x + Math.cos(a.aim) * 0.55; t.y = a.y + Math.sin(a.aim) * 0.55; t.z = a.z + 0.2; t.vx = t.vy = 0; t.facing = -a.facing;
    a.st -= dt;
    if (a.st <= 0) throwGrab(a, a.aim);
  }
  function grabStrike(a) {
    const t = a.grabbing; if (!t) return;
    setPose(a, 'knee', 50); setTimeoutStep(a, 0.12, () => setPose(a, 'grab', 20));
    hit(a, t, { dmg: a.dmg * Player.dmgMul() * 0.8, kb: 0, stun: 2, hs: 'light', shake: 2, noBlock: true });
    t.state = 'grabbed'; t.st = 2;
    if (++a.grabHits >= 3) throwGrab(a, a.aim);
  }
  function throwGrab(a, ang) {
    const t = a.grabbing; a.grabbing = null; a.state = 'attack'; a.move = mv({ t: [0, 0.05, 0.3], pose: ['throw', 'throw', 'fight'] }); a.mt = 0.05; a.phase = 2; a.hitList = new Set(); setPose(a, 'throw', 40);
    if (!t || !t.alive) return;
    t.state = 'hit'; t.st = 1; t.knockdown = true; t.thrown = true; t.thrownBy = a;
    t.vx = Math.cos(ang) * 13; t.vy = Math.sin(ang) * 13; t.vz = 5; t.z += 0.1; t.grounded = false;
    Sound.play('throw'); Render.shake(2);
    hurt(t, Math.round(a.dmg * 1.2 * Player.dmgMul()), a, {});
  }
  // thrown bodies bowl over others
  function thrownUpdate(a) {
    if (!a.thrown) return;
    if (Math.hypot(a.vx, a.vy) < 3 || a.grounded) { a.thrown = false; return; }
    for (const b of G.actors) if (b !== a && b !== a.thrownBy && b.alive && b.team === a.team && dist(a.x, a.y, b.x, b.y) < a.size + b.size + 0.2) {
      hit(a.thrownBy || a, b, { dmg: 14, kb: 8, lift: 4, knockdown: true, hs: 'heavy', shake: 3, from: { x: a.x - a.vx * 0.05, y: a.y - a.vy * 0.05 } });
    }
    for (const p of G.zone.props) if (p.alive && p.hp > 0 && dist(a.x, a.y, p.x, p.y) < 0.9) damageProp(p, 999, Math.atan2(a.vy, a.vx));
  }
  const timers = [];
  function setTimeoutStep(owner, t, fn) { timers.push({ owner, t, fn }); }
  function updateTimers(dt) { for (let i = timers.length - 1; i >= 0; i--) { timers[i].t -= dt; if (timers[i].t <= 0) { const f = timers[i].fn; timers.splice(i, 1); f(); } } }

  // ---- per-step actor update -----------------------------------------------------------
  function updateActor(a, dt) {
    a.animT += dt;
    if (a.flash > 0) a.flash -= dt;
    if (a.iframes > 0) a.iframes -= dt;
    if (a.invuln > 0) a.invuln -= dt;
    if (a.counterT > 0) a.counterT -= dt;
    if (a.bfZone > 0) { a.bfZone -= dt; if (a.bfZone <= 0) a.bfChain = 0; }
    if (a.bfFollow > 0) a.bfFollow -= dt;
    if (a.launchedT > 0) a.launchedT -= dt;
    a.blockPressT += dt;
    for (const k in a.cds) if (a.cds[k] > 0) a.cds[k] -= dt;
    for (const k in a.buffs) { if (a.buffs[k] > 0) { a.buffs[k] -= dt; if (a.buffs[k] <= 0) delete a.buffs[k]; } }
    if (a.buffs.jackpot && a.alive) { a.hp = Math.min(a.maxHp, a.hp + a.maxHp * tune.jackpotHeal * dt); if (rng() < 0.2) Render.burst(a.x, a.y, a.z + 1.6, 1, 'spark', ['#ffd84f', '#fff'], 1.5, 0.5); }
    statusTick(a, dt);
    if (a.status.frozen > 0 || a.status.stop > 0) { a.vx *= 0.8; a.vy *= 0.8; physics(a, dt); return; }
    // ghosts (afterimages)
    for (const gh of a.ghosts) gh.life -= dt * 2.5;
    a.ghosts = a.ghosts.filter(gh => gh.life > 0);
    const sprintTrail = a.sprinting && a.kind === 'player' && tune.sprintAfterimages && Math.hypot(a.vx, a.vy) > tune.sprintSpeed * 0.7;
    if (a.state === 'dodge' || (a.state === 'attack' && a.move && (a.move.lunge > 8 || a.move.dive)) || a.sprintGhost || a.buffs.speed || sprintTrail) {
      a.ghostT -= dt;
      if (a.ghostT <= 0) { a.ghostT = sprintTrail && !a.sprintGhost && a.state !== 'dodge' ? 0.09 : 0.035; a.ghosts.push({ x: a.x, y: a.y, z: a.z, pose: Object.assign({}, a.pose), f: a.facing, life: 1, col: a.bfZone > 0 ? '#ff2a3a' : a.ghostCol || '#5ab0ff' }); }
    }
    switch (a.state) {
      case 'attack': updateMove(a, dt); break;
      case 'hit':
        a.st -= dt;
        if (a.grounded) { a.vx *= 0.86; a.vy *= 0.86; }
        thrownUpdate(a);
        if (a.st <= 0 && a.grounded && !a.knockdown) { a.state = 'move'; setPose(a, a.style ? 'fight' : 'stand', 10); }
        if (a.st <= -1.5 && !a.grounded && a.juggle) { a.juggle = 0; a.knockdown = true; }
        break;
      case 'down':
        a.vx *= 0.8; a.vy *= 0.8; a.st -= dt;
        if (a.st <= 0) { a.state = 'getup'; a.st = 0.3; setPose(a, 'getup', 12); a.invuln = 0.45; }
        break;
      case 'getup': a.st -= dt; if (a.st <= 0) { a.state = 'move'; setPose(a, a.style ? 'fight' : 'stand', 10); } break;
      case 'stun': a.st -= dt; a.vx *= 0.85; a.vy *= 0.85; if (a.st <= 0) { a.state = 'move'; setPose(a, 'stand', 10); } if (Math.floor(a.animT * 6) % 3 === 0 && rng() < 0.2) Render.burst(a.x, a.y, a.z + 1.6, 1, 'spark', '#ffd84f', 1, 0.3); break;
      case 'dodge':
        a.st -= dt;
        if (a.slideMove) setPose(a, 'dash', 30); else a.pose.rot = -360 * (1 - a.st / tune.dodgeTime) * (a.facing > 0 ? 1 : 1);
        if (a.st <= 0) { a.state = 'move'; a.pose.rot = 0; a.spinning = false; setPose(a, 'fight', 14); a.vx *= 0.4; a.vy *= 0.4; }
        break;
      case 'clash': a.vx = a.vy = 0; break;
      case 'grab': grabUpdate(a, dt); break;
      case 'grabbed': a.st -= dt; if (a.st <= 0) { a.state = 'move'; } a.vx = a.vy = 0; break;
      case 'cast': Tech.updateCast(a, dt); break;
      case 'dead': a.st += dt; a.alpha = Math.max(0, 1 - Math.max(0, a.st - 0.6) / 0.8); a.vx *= 0.9; a.vy *= 0.9; break;
      default: break;
    }
    if (a.landT > 0) a.landT -= dt;
    blendPose(a, dt);
    physics(a, dt);
    if (a.state === 'hit' || a.state === 'down') thrownUpdate(a);
  }
  /** Burns, bleeds, soul damage, slows, marks: ticked every step. */
  function statusTick(a, dt) {
    const s = a.status;
    if (!a.alive && a !== G.player) { for (const k in s) s[k] = 0; a.rot = 0; return; }
    for (const k of ['burn', 'bleed', 'soul']) if (s[k] > 0) {
      s[k] -= dt; a.dotT = (a.dotT || 0) - dt;
      if (a.dotT <= 0) {
        a.dotT = 0.5; const src = s[k + 'Src'], base = src ? src.dmg * (src === G.player ? Player.techMul() : 1) : 8;
        const d = Math.max(1, Math.round(base * (k === 'soul' ? 0.6 : 0.3)));
        hurt(a, d, src || null, {});
        Render.burst(a.x, a.y, a.z + 0.8, 3, k === 'burn' ? 'ember' : 'blood', k === 'burn' ? ['#ffd24a', '#f07a2a'] : k === 'soul' ? ['#9ad0ff', '#c8a8ff'] : ['#a01a2a'], 1.5, 0.6);
      }
    }
    for (const k of ['frozen', 'stop', 'slow', 'dizzy', 'nailed', 'marked', 'confused', 'shadow', 'wet', 'echo']) if (s[k] > 0) s[k] -= dt;
    // rot (Blightmark): each stack festers; one stack falls off every rotDecay seconds
    if (a.rot > 0 && a.alive) {
      if (a.rotFast > 0) a.rotFast -= dt;
      a.rotT = (a.rotT || 0) - dt * (a.rotFast > 0 ? 2 : 1);
      if (a.rotT <= 0) {
        a.rotT = 1; const src = G.player && G.player.techs[0] === 'rot' ? G.player : null;
        hurt(a, Math.max(1, Math.round((src ? src.dmg * Player.techMul() : 6) * tune.rotTick * a.rot)), src, {});
        a.rotAge = (a.rotAge || 0) + 1; if (a.rotAge >= tune.rotDecay) { a.rotAge = 0; a.rot--; }
        Render.burst(a.x, a.y, a.z + 0.6, 2, 'blood', ['#a8b83a', '#5a6a1a'], 1, 0.5);
      }
    }
    a.marked = s.marked > 0;
  }
  function update(dt) {
    updateTimers(dt);
    const slow = G.slowmo > 0;
    for (const a of G.actors) {
      let d = dt;
      if (slow && a !== G.player && a.team !== 'ally') d *= tune.slowmoScale;
      if (a.status.slow > 0) d *= 0.55;
      if (G.domain && G.domain.slowEnemies && G.domain.caster.team !== a.team && G.domain.state === 'active' && G.domain.inside(a)) d *= 0.5;
      if (a.kind === 'player') Player.update(a, d);
      else if (a.kind !== 'npc' && a.state !== 'dead' && AI) AI.update(a, d);
      else if (a.kind === 'npc' && AI) AI.npcUpdate(a, d);
      updateActor(a, d);
    }
    separate();
    // nothing that has died walks again: whatever set its state after the killing blow, it is put back down
    for (const a of G.actors) if (!a.alive && a !== G.player && a.state !== 'dead' && a.type !== 'prop') { G.deadFix = (G.deadFix || 0) + 1; a.state = 'dead'; a.st = 0; a.move = null; a.hp = 0; a.grabbing = null; if (a.ai) a.ai.state = 'defeated'; setPose(a, 'down', 20); }
    // remove the faded dead
    for (let i = G.actors.length - 1; i >= 0; i--) { const a = G.actors[i]; if (a.state === 'dead' && a.st > 1.6 && a !== G.player) G.actors.splice(i, 1); }
    if (G.comboT > 0) { G.comboT -= dt; if (G.comboT <= 0) { Prog.onComboEnd(G.comboN); G.comboN = 0; } }
  }
  return { makeActor, spawnEnemy, setPose, blendPose, runPose, startMove, endMove, autoTarget, faceAim, hit, hurt, hitArea, applyStatus, stagger, popup, damageProp, tryGrab, grabStrike, throwGrab, update, updateActor, physics, enemiesOf, opp, getMove, crater, die, dust, setTimeoutStep, BFX };
})();
