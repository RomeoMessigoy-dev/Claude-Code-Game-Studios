// PROTOTYPE - NOT FOR PRODUCTION
// Question: does moving and fighting as a sorcerer feel fluid and powerful enough that you want to keep going from Grade 4 toward Special Grade?
// Date: 2026-12-19
// fx.js — the feel layer added in iteration 2: impact stars and ground cracks, black-and-white
// impact frames, radial speed lines, ultimate cut-ins, sigil circles under casters, energy that
// gathers into the hand, toppling trees and poles, rubble that stays, footstep and skid dust,
// boss auras, and the melee clash (two swings meet, both fighters lock, the player mashes HIT).
'use strict';

const FX = (() => {
  const g = () => Render.g, P = (x, y, z) => Render.proj(x, y, z);
  const items = []; // world-space effects
  const scr = { impactT: 0, linesT: 0, linesMax: 1, lx: 0, ly: 0, lz: 0, lcol: '#fff', cut: null, cine: null };
  let mc = null; // the melee clash in progress

  // ---- spawning --------------------------------------------------------------------------
  /** A bright star burst at a hit: four long points and four short ones, gone in a few frames. */
  function impact(x, y, z, col = '#fff', size = 1) { items.push({ k: 'star', x, y, z, col, t: 0, life: 0.16, size, rot: rng() * Math.PI }); trim(); }
  /** Jagged cracks that spread over the ground from a heavy landing or slam. */
  function cracks(x, y, r, col = '#1a1410') { items.push({ k: 'crack', x, y, r, col, t: 0, life: 2.2, seed: rng() * 99 }); trim(); }
  /** A frame of stark black and white, like a manga panel, for the biggest hits. */
  function impactFrame(t = tune.impactFrameTime) { scr.impactT = Math.max(scr.impactT, t); }
  /** Radial speed lines around a world point. */
  function speedLines(x, y, z, col = '#ffffff', t = tune.speedLineTime) { scr.linesT = scr.linesMax = Math.max(0.01, t); scr.lx = x; scr.ly = y; scr.lz = z; scr.lcol = col; }
  /** The ultimate cut-in: the world holds still while a band slides across with the caster's face and the move's name. */
  function cutIn(a, name, col) {
    if (!tune.cutInTime) return;
    scr.cut = { a, name, col: col || '#fff', t: 0, dur: tune.cutInTime };
    G.hitstop = Math.max(G.hitstop, tune.cutInTime * 0.9);
    Sound.play('ceBurst'); Render.flash(col || '#fff', 0.2);
    cinema(tune.cutInTime + 0.9, { slow: 0.4, zoom: 1.12, focus: a, pri: 2, title: name.toUpperCase(), col });
  }
  /**
   * A cinematic beat (iteration 4): black bars slide in, the world slows to `slow`, the camera
   * pushes in to `zoom` and leans toward `focus`. A beat with a higher `pri` is not cut short.
   */
  function cinema(dur, o = {}) {
    if (!tune.cinematic || UI.blocking()) return; // never over a menu, a shop or a dialog
    const c = scr.cine;
    if (c && c.t < c.dur - 0.3 && (c.pri || 0) > (o.pri || 0)) return;
    scr.cine = { t: 0, dur: dur * tune.cinemaLength, slow: lerp(1, o.slow ?? 0.35, tune.cinemaSlow), zoom: o.zoom || 1.08, focus: o.focus || null, pri: o.pri || 0, title: o.title || null, col: o.col || '#ffffff' };
  }
  /** How far in the current beat is: 0 none, 1 fully in. */
  function cineK() { const c = scr.cine; if (!c) return 0; return clamp(Math.min(c.t / 0.18, (c.dur - c.t) / 0.35), 0, 1); }
  /** The world's speed right now (1 normal). */
  function timeScale() { const c = scr.cine; return c ? lerp(1, c.slow, cineK()) : 1; }
  /** Where the camera should lean, and how much: { f, k } or null. */
  function cineFocus() { const c = scr.cine; return c && c.focus ? { f: c.focus, k: cineK() * 0.6 } : null; }
  const cineHidesHud = () => cineK() > 0.4;
  /** A turning sigil circle under a caster for dur seconds. */
  function castCircle(a, col, dur) { if (!tune.castCircle) return; items.push({ k: 'circle', a, col, t: 0, life: dur, x: a.x, y: a.y }); trim(); }
  /** Motes of energy that gather into the caster's hand while a technique charges. */
  function charge(a, col) {
    if (rng() > 0.55) return;
    const ang = rng() * TAU, r = 1.1 + rng() * 0.9;
    items.push({ k: 'mote', a, ang, r, h: rng() * 1.6, col: rng() < 0.3 ? '#fff' : col, t: 0, life: 0.3 + rng() * 0.15 }); trim();
  }
  /** A tall prop that broke: it tips over away from the blow, lands, and hurts curses under it. */
  function topple(p, ang, src) {
    const s = Render.propSprite(p, false);
    const sdir = Math.cos(ang) - Math.sin(ang) >= 0 ? 1 : -1; // screen direction it falls
    items.push({ k: 'fall', p, s, ang, sdir, t: 0, life: tune.fallTime + 0.9, landed: false, src });
  }
  /** Rubble that stays on the ground where something broke. */
  function rubble(x, y, col, n = 7, r = 0.6) {
    const pcs = []; for (let i = 0; i < n; i++) pcs.push([(rng() - 0.5) * r * 2, (rng() - 0.5) * r * 2, 1 + Math.floor(rng() * 3), rng() < 0.5 ? col : shade(col, -0.3)]);
    addDecal({ x, y, r, t: 0, kind: 'rubble', pcs });
  }
  function addDecal(d) { const z = G.zone; z.decals.push(d); while (z.decals.length > tune.rubbleMax) z.decals.shift(); }
  function trim() { if (items.length > 260) items.splice(0, items.length - 260); }

  // ---- per step ----------------------------------------------------------------------------
  /** Timers that run even while hitstop or a cut-in holds the world. */
  function tick(dt) {
    if (scr.impactT > 0) scr.impactT -= dt;
    if (scr.linesT > 0) scr.linesT -= dt;
    if (scr.cut) { scr.cut.t += dt; if (scr.cut.t >= scr.cut.dur) scr.cut = null; }
    if (scr.cine) { scr.cine.t += dt; if (scr.cine.t >= scr.cine.dur) scr.cine = null; else Render.cam.zoom = Math.max(Render.cam.zoom, lerp(1, scr.cine.zoom, cineK())); }
  }
  function update(dt) {
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i]; it.t += dt;
      if (it.k === 'circle' && it.a) { it.x = it.a.x; it.y = it.a.y; }
      if (it.k === 'fall' && !it.landed && it.t >= tune.fallTime) land(it);
      if (it.t >= it.life) items.splice(i, 1);
    }
    // bosses smoulder: embers and ash rise from them
    for (const a of G.actors) {
      if (!a.alive) continue;
      if (a.boss && tune.bossAura && rng() < 0.25) Render.burst(a.x + rand(-0.3, 0.3), a.y + rand(-0.3, 0.3), a.z + rand(0.2, 1.6) * (a.scale || 1), 1, a.look && a.look.feature === 'cinder' ? 'ember' : 'ce', auraCols(a), 0.5, 0.7);
      const ft = a.look && a.look.feature;
      if (ft === 'cinder' && rng() < 0.35) Render.burst(a.x, a.y, a.z + 1.9 * (a.scale || 1), 1, 'smoke', ['#3a2a28', '#5a4a40'], 0.6, 1.2);
      // footsteps: a puff of dust at each footfall when running, skid dust when knocked back
      if (a.draw === 'human' && a.grounded) {
        const sp = Math.hypot(a.vx, a.vy);
        if (a.state === 'move' && sp > 3) { const st = Math.floor(a.runPh / Math.PI); if (st !== a.stepN) { a.stepN = st; if (sp > 5.5 || rng() < 0.4) Render.burst(a.x - a.vx * 0.04, a.y - a.vy * 0.04, a.z + 0.05, sp > 6 ? 3 : 1, 'smoke', ['#d8d0c0', '#c8c0b0'], 0.8, 0.35); } }
        else if ((a.state === 'hit' || a.state === 'down') && sp > 2.5 && rng() < 0.7) Render.burst(a.x, a.y, a.z + 0.05, 1, 'smoke', ['#d8d0c0', '#b8b0a0'], 1, 0.45);
      }
    }
    updateClash(dt);
  }
  function auraCols(a) { const c = (a.look && a.look.aura) || '#ff2a3a'; return [c, shade(c, 0.4), '#fff']; }
  function land(it) {
    it.landed = true;
    const p = it.p, L = Math.min(3, (p.hgt >= 99 ? 2.5 : p.hgt || 1.5) + 0.5);
    const ex = p.x + Math.cos(it.ang) * L * 0.6, ey = p.y + Math.sin(it.ang) * L * 0.6;
    Sound.play('crumble'); Render.shake(4, 0.3);
    Render.burst(ex, ey, 0.2, 14, 'smoke', ['#d8d0c0', '#b8b0a0'], 2.5, 0.8);
    Render.burst(ex, ey, 0.3, 10, p.kind === 'tree' || p.kind === 'sakura' || p.kind === 'pine' ? 'leaf' : 'debris', [p.debris || '#5a8a3a', shade(p.debris || '#5a8a3a', -0.3)], 4, 0.9);
    // the trunk or pole lands across the ground and stays
    const pcs = []; for (let i = 0; i < 9; i++) { const k = i / 8; pcs.push([Math.cos(it.ang) * L * k - (p.x - p.x), Math.sin(it.ang) * L * k, 2, i % 3 ? (p.debris || '#5a4a3a') : shade(p.debris || '#5a4a3a', -0.3)]); }
    addDecal({ x: p.x, y: p.y, r: 0.4, t: 0, kind: 'rubble', pcs, log: true });
    if (tune.fallDamage > 0) for (const b of G.actors) {
      if (!b.alive || b === G.player || b.team === 'ally' || b.kind === 'npc' || b.dummy) continue;
      // distance from the line the trunk landed along
      const vx = Math.cos(it.ang), vy = Math.sin(it.ang), rx = b.x - p.x, ry = b.y - p.y, along = rx * vx + ry * vy;
      if (along < 0 || along > L) continue;
      if (Math.abs(rx * vy - ry * vx) < 0.7 + b.size) Combat.hit(it.src || G.player, b, { dmg: tune.fallDamage, kb: 4, lift: 2, knockdown: true, hs: 'heavy', shake: 3, noBlock: true, from: { x: p.x, y: p.y } });
    }
    for (const q of G.zone.props) if (q !== p && q.alive && q.hp > 0 && dist(q.x, q.y, ex, ey) < 1) Combat.damageProp(q, 40, it.ang);
  }

  // ---- the melee clash -----------------------------------------------------------------------
  /**
   * Called from a melee swing that is about to land on b. If b is swinging back at a and one of them
   * is the player, the two blows meet instead: both lock in place and the player mashes HIT.
   */
  function tryClash(a, b, m) {
    if (mc || G.cinematic || !tune.meleeClashChance && !(a === G.player)) return false;
    const pl = a === G.player ? a : b === G.player ? b : null; if (!pl) return false;
    const o = pl === a ? b : a;
    if (o.dummy || o.kind === 'npc' || !o.alive || !pl.alive) return false;
    if (!(b.state === 'attack' && b.move && !b.move.proj && b.phase <= 1)) return false;
    if (Math.abs(angleDiff(b.aim, Math.atan2(a.y - b.y, a.x - b.x))) > 1.3) return false;
    if (dist(a.x, a.y, b.x, b.y) > 2.6 + o.size) return false;
    const pm = pl.move || m, sure = pm && pm.hs === 'heavy' && (o.state === 'attack' && o.phase === 0 || (o.ai && o.ai.tell > 0));
    if (!sure && rng() > tune.meleeClashChance) return false;
    start(pl, o);
    return true;
  }
  /** The player charges into a curse's wind-up with a heavy: always a clash. */
  function tryHeavyInto(pl, o) {
    if (mc || G.cinematic || !o.alive || o.dummy || o.kind === 'npc') return false;
    if (!(o.state === 'attack' && o.phase === 0 || o.ai && o.ai.tell > 0)) return false;
    if (dist(pl.x, pl.y, o.x, o.y) > 1.9 + o.size) return false;
    start(pl, o); return true;
  }
  function start(pl, o) {
    const ang = Math.atan2(o.y - pl.y, o.x - pl.x);
    mc = { p: pl, e: o, t: 0, meter: 0, sparkT: 0, x: (pl.x + o.x) / 2, y: (pl.y + o.y) / 2, z: Math.max(pl.z, o.z) + 0.9 * Math.min(1.4, o.scale || 1), ang };
    for (const a of [pl, o]) { a.state = 'clash'; a.move = null; a.spinning = false; a.pose.rot = 0; a.vx = a.vy = 0; a.blocking = false; if (a.ai) a.ai.tell = 0; }
    pl.aim = ang; Combat.faceAim(pl); o.aim = ang + Math.PI; Combat.faceAim(o);
    Combat.setPose(pl, 'cross', 40); Combat.setPose(o, o.draw === 'human' ? 'cross' : 'stand', 40);
    pl.glowHand = '#fff8d0';
    Sound.play('clash'); Sound.play('parry'); Render.shake(6, 0.35); Render.flash('#ffffff', 0.3); Render.zoomPunch(1.08);
    impactFrame(0.09); speedLines(mc.x, mc.y, mc.z, '#ffffff', 0.4); impact(mc.x, mc.y, mc.z, '#fff', 2);
    G.hitstop = Math.max(G.hitstop, 0.12);
    Combat.popup(pl, 'CLASH!', '#ffd84f');
    events.push({ type: 'clash' });
  }
  function updateClash(dt) {
    if (!mc) return;
    const { p, e } = mc; mc.t += dt;
    if (p.state !== 'clash' || e.state !== 'clash' || !p.alive || !e.alive) { end(null); return; }
    // lock both fighters face to face
    p.vx = p.vy = e.vx = e.vy = 0;
    if (pressed('KeyJ') || pressed('KeyK') || pressed('Space')) { mc.meter += tune.meleeClashPush * (1 + Lore.fx().clash * 0.2 - 0.2) * (p.bfZone > 0 ? 1.3 : 1); Sound.play('hit', 1.3 + rng() * 0.3); Render.shake(2, 0.06); impact(mc.x, mc.y, mc.z, '#fff8d0', 0.8); }
    mc.meter -= tune.meleeClashEnemy * (e.boss ? 1.5 : 1) * (e.size > 0.7 ? 1.2 : 1) * dt;
    mc.meter = clamp(mc.meter, -1, 1);
    // the point where the blows meet slides toward whoever is losing
    const off = mc.meter * 0.35; mc.cx = mc.x + Math.cos(mc.ang) * off; mc.cy = mc.y + Math.sin(mc.ang) * off;
    mc.sparkT -= dt;
    if (mc.sparkT <= 0) { mc.sparkT = 0.045; Render.burst(mc.cx, mc.cy, mc.z, 3, 'spark', ['#fff', '#ffd84f', '#fff8d0', e.team === 'curse' ? '#ff5a6a' : '#5ab0ff'], 6, 0.3); }
    if (Math.floor(mc.t * 10) % 3 === 0 && rng() < 0.2) Render.ring(mc.cx, mc.cy, mc.z, 0.1, 0.9, '#fff', 0.15);
    if (Math.abs(mc.meter) >= 1) end(mc.meter > 0 ? p : e);
    else if (mc.t >= tune.meleeClashTime) end(mc.meter > 0.15 ? p : mc.meter < -0.15 ? e : null);
  }
  function end(winner) {
    const c = mc; mc = null; if (!c) return;
    const { p, e } = c;
    p.glowHand = null;
    for (const a of [p, e]) if (a.state === 'clash') { a.state = 'move'; Combat.setPose(a, a.style || a === p ? 'fight' : 'stand', 12); }
    if (!winner) { // a draw: both are thrown apart
      for (const [a, s] of [[p, -1], [e, 1]]) { a.vx = Math.cos(c.ang) * 7 * s; a.vy = Math.sin(c.ang) * 7 * s; }
      Combat.popup(p, 'DRAW', '#e8e4f0'); Sound.play('block'); Render.shake(4, 0.25); impact(c.x, c.y, c.z, '#fff', 1.5);
      return;
    }
    const loser = winner === p ? e : p;
    loser.iframes = 0; loser.invuln = 0; loser.blocking = false;
    const mul = winner === p ? Player.dmgMul() : 1;
    Combat.hit(winner, loser, { dmg: winner.dmg * tune.meleeClashWin * mul, kb: 11, lift: 5, knockdown: true, stun: 0.9, hs: 'heavy', shake: 7, noBlock: true, crit: winner === p });
    if (loser.alive) Combat.stagger(loser, winner === p ? (loser.boss ? 1.1 : 1.6) : 0.7);
    loser.vx = Math.cos(Math.atan2(loser.y - winner.y, loser.x - winner.x)) * 10; loser.vy = Math.sin(Math.atan2(loser.y - winner.y, loser.x - winner.x)) * 10;
    impactFrame(0.1); speedLines(loser.x, loser.y, loser.z + 0.8, winner === p ? '#ffd84f' : '#ff5a6a', 0.45);
    Render.zoomPunch(1.1); Render.flash(winner === p ? '#fff' : '#ff2030', 0.3);
    Combat.popup(winner, winner === p ? 'CLASH WON' : 'OVERPOWERED', winner === p ? '#ffd84f' : '#ff6a6a');
    if (winner === p) { p.counterT = 1.2; Prog.stat && Prog.stat('clashesWon'); }
  }
  const clashing = () => mc;

  // ---- drawing ------------------------------------------------------------------------------
  /** Decals other than craters (rubble, logs); returns false for the kinds drawn elsewhere. */
  function drawDecal(gc, d, px, py) {
    if (d.kind !== 'rubble') return false;
    for (const [ox, oy, s, col] of d.pcs) { const [qx, qy] = P(d.x + ox, d.y + oy, 0); gc.fillStyle = '#0c0a12'; gc.fillRect(Math.round(qx) - 1, Math.round(qy) - 1, s + 2, s + 1); gc.fillStyle = col; gc.fillRect(Math.round(qx), Math.round(qy) - 1, s, s); }
    return true;
  }
  /** World-space effects, drawn after the sorted actors and props. */
  function drawWorld() {
    const gc = g();
    for (const it of items) {
      const k = it.t / it.life;
      if (it.k === 'star') {
        const [sx, sy] = P(it.x, it.y, it.z), L = (10 + 10 * (1 - k)) * it.size, w = Math.max(1, Math.round(3 * (1 - k) * it.size));
        gc.globalAlpha = 1 - k * 0.6;
        for (let i = 0; i < 8; i++) { const an = it.rot + i * Math.PI / 4, ll = i % 2 ? L * 0.45 : L; pxLine(gc, sx, sy, sx + Math.cos(an) * ll, sy + Math.sin(an) * ll * 0.8, i % 2 ? 1 : w, i % 2 ? it.col : '#fff'); }
        pxEllipse(gc, sx, sy, 3 * it.size * (1 - k) + 1, 3 * it.size * (1 - k) + 1, '#fff');
        gc.globalAlpha = 1;
      } else if (it.k === 'crack') {
        const [sx, sy] = P(it.x, it.y, 0), grow = Math.min(1, it.t / 0.15);
        gc.globalAlpha = Math.min(1, (1 - k) * 2) * 0.85;
        for (let i = 0; i < 7; i++) {
          let x = sx, y = sy, an = i / 7 * TAU + hash2(i, it.seed | 0, 3) * 0.6;
          for (let j = 0; j < 3; j++) { const l = it.r * 7 * grow * (0.6 + hash2(i, j, it.seed | 0) * 0.6), nx = x + Math.cos(an) * l, ny = y + Math.sin(an) * l * 0.5; pxLine(gc, x, y, nx, ny, 1, it.col); x = nx; y = ny; an += (hash2(j, i, 5) - 0.5) * 1.2; }
        }
        gc.globalAlpha = 1;
      } else if (it.k === 'circle') {
        const a = it.a; if (a && a.state !== 'cast' && it.t > 0.2) { it.life = Math.min(it.life, it.t + 0.15); }
        const [sx, sy] = P(it.x, it.y, a ? a.ground || 0 : 0), grow = Math.min(1, it.t / 0.18), fade = Math.min(1, (it.life - it.t) / 0.2);
        const rx = 15 * grow * Math.min(1.6, (a && a.scale) || 1), ry = rx * 0.5, rot = it.t * 2.2;
        gc.globalAlpha = 0.85 * fade;
        pxRing(gc, sx, sy, rx, ry, it.col, 1); pxRing(gc, sx, sy, rx * 0.66, ry * 0.66, shade(it.col, 0.3), 1);
        for (let i = 0; i < 6; i++) { const an = rot + i * TAU / 6, an2 = an + TAU / 3; pxLine(gc, sx + Math.cos(an) * rx * 0.66, sy + Math.sin(an) * ry * 0.66, sx + Math.cos(an2) * rx * 0.66, sy + Math.sin(an2) * ry * 0.66, 1, it.col); gc.fillStyle = '#fff'; gc.fillRect(Math.round(sx + Math.cos(-rot + i) * rx) - 1, Math.round(sy + Math.sin(-rot + i) * ry), 2, 1); }
        gc.globalAlpha = 1;
      } else if (it.k === 'mote') {
        const a = it.a; if (!a) continue;
        const e = k * k, r = it.r * (1 - e), h = lerp(it.h, 1.05 * (a.scale || 1), e);
        const [sx, sy] = P(a.x + Math.cos(it.ang) * r, a.y + Math.sin(it.ang) * r, a.z + h), [tx, ty] = P(a.x + Math.cos(it.ang) * r * 1.25, a.y + Math.sin(it.ang) * r * 1.25, a.z + h);
        pxLine(gc, sx, sy, tx, ty, 1, shade(it.col, -0.2)); gc.fillStyle = it.col; gc.fillRect(Math.round(sx), Math.round(sy), 2, 2);
      } else if (it.k === 'fall') {
        const p = it.p, s = it.s, [px, py] = P(p.tx + 0.5, p.ty + 0.5, 0), f = Math.min(1, it.t / tune.fallTime);
        const rot = it.sdir * (f * f) * 1.45 + (it.landed ? Math.sin(Math.min(1, (it.t - tune.fallTime) / 0.25) * Math.PI) * 0.08 * it.sdir : 0);
        gc.save(); gc.globalAlpha = it.landed ? Math.max(0, 1 - (it.t - tune.fallTime) / 0.9) : 1;
        gc.translate(Math.round(px), Math.round(py)); gc.rotate(rot); gc.drawImage(s.c, -s.ox, -s.oy); gc.restore();
      }
    }
    if (mc) { // the meeting point: a white-hot core and crossing streaks
      const [sx, sy] = P(mc.cx ?? mc.x, mc.cy ?? mc.y, mc.z), pulse = 4 + Math.sin(G.time * 40) * 2;
      pxEllipse(gc, sx, sy, pulse + 3, pulse + 3, '#ffd84f'); pxEllipse(gc, sx, sy, pulse, pulse, '#fff');
      for (let i = 0; i < 4; i++) { const an = G.time * 9 + i * Math.PI / 2; pxLine(gc, sx, sy, sx + Math.cos(an) * 16, sy + Math.sin(an) * 9, 1, '#fff8d0'); }
    }
  }
  /** Speed lines, drawn over the finished low-res world. */
  function drawOver() {
    if (scr.linesT <= 0) return;
    const gc = g(), [cx, cy] = P(scr.lx, scr.ly, scr.lz), k = scr.linesT / scr.linesMax, seedT = Math.floor(G.time * 30);
    gc.globalAlpha = Math.min(1, k * 1.6) * 0.8;
    for (let i = 0; i < 42; i++) {
      const an = hash2(i, seedT, 11) * TAU, r0 = 50 + hash2(i, seedT, 12) * 70, r1 = 400;
      pxLine(gc, cx + Math.cos(an) * r0, cy + Math.sin(an) * r0, cx + Math.cos(an) * r1, cy + Math.sin(an) * r1, i % 5 === 0 ? 2 : 1, i % 3 ? '#ffffff' : scr.lcol);
    }
    gc.globalAlpha = 1;
  }
  /** The filter present() puts on the blit during an impact frame. */
  const impactFilter = () => scr.impactT > 0 ? 'grayscale(1) contrast(7) brightness(1.15)' : '';
  /** Screen-space overlays on the full-size canvas: the cut-in and the clash meter. */
  function drawScreen(ctx, W, H) {
    const ck = UI.blocking() ? 0 : cineK();
    if (ck > 0) { // letterbox and a dark vignette while a cinematic beat plays
      const bh = Math.round(H * tune.cinemaBars * ck);
      const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.62);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,' + (0.45 * ck).toFixed(3) + ')');
      ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, bh); ctx.fillRect(0, H - bh, W, bh);
      const t = scr.cine.title;
      if (t && bh > 30) { ctx.globalAlpha = ck; ctx.fillStyle = scr.cine.col; ctx.fillRect(W * 0.06, H - bh + bh / 2 - 1, 40, 2); ptext(ctx, t, W * 0.06 + 52, H - bh + bh / 2 - 7, 2, scr.cine.col); ctx.globalAlpha = 1; }
    }
    const c = scr.cut;
    if (c) {
      const t = c.t, inK = clamp(t / 0.12, 0, 1), outK = clamp((c.dur - t) / 0.12, 0, 1), sl = (1 - inK) * W - (1 - outK) * W;
      const y0 = H * 0.3, y1 = H * 0.68, tilt = H * 0.07;
      ctx.save(); ctx.translate(sl, 0);
      ctx.fillStyle = 'rgba(0,0,0,0.88)'; ctx.beginPath(); ctx.moveTo(0, y0 + tilt); ctx.lineTo(W, y0 - tilt); ctx.lineTo(W, y1 - tilt); ctx.lineTo(0, y1 + tilt); ctx.closePath(); ctx.fill();
      ctx.fillStyle = c.col; for (const [ya, yb] of [[y0, y0 + 8], [y1 - 8, y1]]) { ctx.beginPath(); ctx.moveTo(0, ya + tilt); ctx.lineTo(W, ya - tilt); ctx.lineTo(W, yb - tilt); ctx.lineTo(0, yb + tilt); ctx.closePath(); ctx.fill(); }
      // streaks rushing left inside the band
      for (let i = 0; i < 26; i++) { const yy = lerp(y0 + 14, y1 - 14, hash2(i, 3, 8)), xx = ((hash2(i, 4, 8) * W * 1.5) - t * 2600 * (0.6 + hash2(i, 5, 8))) % (W * 1.5); const x2 = xx < 0 ? xx + W * 1.5 : xx; ctx.fillStyle = i % 4 ? 'rgba(255,255,255,0.35)' : c.col; ctx.fillRect(x2, yy - (x2 / W - 0.5) * tilt * 2, 60 + hash2(i, 6, 8) * 160, i % 4 ? 2 : 4); }
      Domains.drawPortrait(ctx, c.a, W * 0.06, (y0 + y1) / 2 - 140, 7);
      ptext(ctx, 'ULTIMATE', W * 0.94, (y0 + y1) / 2 - 46, 3, '#e8e4f0', 'right');
      ptext(ctx, c.name.toUpperCase(), W * 0.94 + (1 - Math.min(1, t / 0.25)) * 200, (y0 + y1) / 2 - 8, 6, c.col === '#000' ? '#fff' : mix(c.col, '#ffffff', 0.25), 'right');
      ctx.restore();
    }
    if (mc) {
      const bw = 420, bx = W / 2 - bw / 2, by = H * 0.3, k = (mc.meter + 1) / 2;
      ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(bx - 8, by - 44, bw + 16, 86);
      ptext(ctx, 'CLASH!', W / 2, by - 36, 4, Math.floor(G.time * 10) % 2 ? '#ffd84f' : '#fff', 'center');
      ctx.fillStyle = '#ffd84f'; ctx.fillRect(bx, by, bw * k, 14); ctx.fillStyle = '#ff4a5a'; ctx.fillRect(bx + bw * k, by, bw * (1 - k), 14);
      ctx.fillStyle = '#fff'; ctx.fillRect(bx + bw * k - 3, by - 5, 6, 24);
      ptext(ctx, (navigator.maxTouchPoints > 0 ? 'TAP HIT FAST' : 'MASH J'), W / 2, by + 22, 2, '#fff', 'center');
      const tl = 1 - mc.t / tune.meleeClashTime; ctx.fillStyle = '#8ad0ff'; ctx.fillRect(bx, by + 40, bw * Math.max(0, tl), 3);
    }
  }
  function reset() { items.length = 0; mc = null; scr.cut = null; scr.cine = null; scr.impactT = scr.linesT = 0; }
  return { cinema, cineK, timeScale, cineFocus, cineHidesHud, impact, cracks, impactFrame, speedLines, cutIn, castCircle, charge, topple, rubble, addDecal, tick, update, tryClash, tryHeavyInto, clashing, drawDecal, drawWorld, drawOver, impactFilter, drawScreen, reset };
})();
