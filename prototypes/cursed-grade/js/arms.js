// PROTOTYPE - NOT FOR PRODUCTION
// Question: does moving and fighting as a sorcerer feel fluid and powerful enough that you want to keep going from Grade 4 toward Special Grade?
// Date: 2026-12-19
// arms.js — iteration 4: what your weapon does when it lands. Before this, the traits written on
// weapons (pierce, nullify, the cleaver's stored impact) were only words. Each trait lives on the
// item in data.js; combat.js asks this module at three moments of a melee swing:
//   swing(a, m)              once when the swing turns active (crescent waves, quakes, lances)
//   before(a, b, m, info)    to change the hit before it lands (pierce, burn, pins, nullify)
//   after(a, b, m, info)     once it landed (pull, stored impact, echo strikes, chain lightning)
'use strict';

const Arms = (() => {
  const api = {};
  const W = () => (G.player && Prog.save ? Prog.weapon() : null);
  /** Extra reach for long weapons (chain, glaive, spear). */
  api.reachMul = () => { const w = W(); return w ? (w.reach || (w.kind === 'glaive' ? 1.25 : w.kind === 'spear' ? 1.2 : 1)) : 1; };

  api.swing = function (a, m) {
    const w = W(); if (!w || m.hs !== 'heavy') return;
    const ang = a.aim, base = a.dmg * Player.dmgMul() * m.dmg;
    if (w.wave) wave(a, ang, base * tune.armsWave, w.col);
    if (w.quake) quake(a, base * tune.armsQuake);
    if (w.lance) lance(a, ang, base * tune.armsLance, w.col);
  };

  api.before = function (a, b, m, info) {
    const w = W(); if (!w) return;
    if (w.pierce) info.pierce = true;
    if (w.burn) info.status = Object.assign({}, info.status, { burn: w.burn });
    if (w.pin) info.status = Object.assign({}, info.status, { nailed: w.pin, slow: w.pin * 2 });
    if (w.nullify) { // shields and borrowed bodies come apart; technique guards do not stop it
      let n = false; info.nullify = true;
      for (const k of ['armor', 'mass', 'soulshape', 'blade']) if (b.buffs[k]) { delete b.buffs[k]; n = true; }
      if (b.summonOf) { info.dmg *= 4; n = true; }
      if (n) { Combat.popup(b, 'NULLIFIED', '#c8b8ff'); Render.ring(b.x, b.y, b.z + 0.8, 0.2, 1.2, '#c8b8ff', 0.3); }
    }
    if (w.id === 'dragonbone' && m.hs === 'heavy' && a.stored > 0) { // the cleaver lets go of what it stored
      info.dmg += a.stored; info.kb = (info.kb || 2) * 1.6; info.shake = (info.shake || 1) + 3;
      Combat.popup(b, 'RELEASE +' + Math.round(a.stored), '#ffd84f'); Render.ring(b.x, b.y, b.z + 0.6, 0.2, 2, '#ffd84f', 0.35, 2); FX.impact(b.x, b.y, b.z + 0.7, '#ffd84f', 2);
      a.stored = 0;
    }
  };

  api.after = function (a, b, m, info) {
    const w = W(); if (!w) return;
    if (w.id === 'dragonbone' && m.hs !== 'heavy') { a.stored = Math.min(tune.armsStoreMax, (a.stored || 0) + info.dmg * tune.armsStore); }
    if (w.pull && b.alive && !b.boss) { const d = Math.max(0.1, dist(a.x, a.y, b.x, b.y)); b.vx = (a.x - b.x) / d * 7; b.vy = (a.y - b.y) / d * 7; chainLine(a, b, w.col); }
    if (w.echo) {
      a.echoN = (a.echoN || 0) + 1;
      if (a.echoN % w.echo === 0 && b.alive) {
        const dmg = info.dmg * tune.armsEcho;
        Combat.setTimeoutStep(a, 0.14, () => { if (!b.alive) return; a.ghosts.push({ x: b.x - Math.cos(a.aim) * 0.6, y: b.y - Math.sin(a.aim) * 0.6, z: a.z, pose: Object.assign({}, a.pose), f: a.facing, life: 1, col: w.col }); Combat.hit(a, b, { dmg, kb: 2, stun: 0.25, hs: 'light', color: [w.col, '#fff'], noBlock: true }); Combat.popup(b, 'ECHO', w.col); });
      }
    }
    if (w.chain) { // lightning jumps to the nearest other curses
      let from = b; const hitS = new Set([b.id]);
      for (let i = 0; i < w.chain; i++) {
        let t = null, bd = tune.armsChainRange;
        for (const e of Combat.enemiesOf(a)) { if (hitS.has(e.id) || !e.alive) continue; const d = dist(from.x, from.y, e.x, e.y); if (d < bd) { bd = d; t = e; } }
        if (!t) break;
        hitS.add(t.id); bolt(from, t, w.col);
        Combat.hit(a, t, { dmg: info.dmg * tune.armsChain, kb: 1.5, stun: 0.4, hs: 'light', color: [w.col, '#ffffff'], noBlock: true, status: { stop: 0.2 } });
        from = t;
      }
    }
  };

  // ---- the effects ---------------------------------------------------------------------------
  /** A crescent of light that flies forward and cuts every curse in its path once. */
  function wave(a, ang, dmg, col) {
    Sound.play('slash'); const hitS = new Set();
    G.fx.push({ t: 0, x: a.x, y: a.y, update(dt) {
      this.t += dt; this.x += Math.cos(ang) * 13 * dt; this.y += Math.sin(ang) * 13 * dt;
      for (const b of Combat.enemiesOf(a)) if (!hitS.has(b.id) && b.alive && dist(this.x, this.y, b.x, b.y) < 1 + b.size) { hitS.add(b.id); Combat.hit(a, b, { dmg, kb: 6, stun: 0.5, hs: 'heavy', shake: 2, color: [col, '#ffffff'], from: { x: this.x - Math.cos(ang), y: this.y - Math.sin(ang) } }); }
      for (const p of G.zone.props) if (p.alive && p.hp > 0 && dist(this.x, this.y, p.x, p.y) < 0.9) Combat.damageProp(p, dmg, ang);
      Wreck.hit(a, this.x, this.y, 0.8, dmg, ang);
      if (rng() < 0.7) Render.burst(this.x, this.y, 0.8, 1, 'spark', [col, '#ffffff'], 1, 0.3);
      return this.t < 0.6 && World.passable(G.zone, this.x, this.y, 1);
    }, draw() {
      const g = Render.g, [sx, sy] = Render.proj(this.x, this.y, 0.8), k = 1 - this.t / 0.6;
      const sa = Math.atan2((Math.cos(ang) + Math.sin(ang)) * 0.5, Math.cos(ang) - Math.sin(ang)); // the angle on screen
      g.globalAlpha = 0.85 * k; g.strokeStyle = col; g.lineWidth = 3;
      g.beginPath(); g.arc(sx - Math.cos(sa) * 6, sy - Math.sin(sa) * 6, 12, sa - 1.2, sa + 1.2); g.stroke();
      g.strokeStyle = '#ffffff'; g.lineWidth = 1; g.beginPath(); g.arc(sx - Math.cos(sa) * 6, sy - Math.sin(sa) * 6, 12, sa - 0.9, sa + 0.9); g.stroke();
      g.globalAlpha = 1;
    } });
  }
  /** The bell rings: a ground quake around you. */
  function quake(a, dmg) {
    Sound.play('slam'); Render.shake(6, 0.4);
    Render.ring(a.x, a.y, 0.05, 0.3, tune.armsQuakeR, '#c89a4a', 0.5, 2); Render.ring(a.x, a.y, 0.05, 0.2, tune.armsQuakeR * 0.6, '#ffe0a0', 0.35, 1);
    FX.cracks(a.x, a.y, tune.armsQuakeR * 0.7); Combat.crater(a.x, a.y, 1);
    Render.burst(a.x, a.y, 0.1, 20, 'debris', ['#8a8680', '#c89a4a', '#6a5e4e'], 6, 0.9);
    Combat.hitArea(a, a.x, a.y, tune.armsQuakeR, { dmg, kb: 5, lift: 5, stun: 0.6, hs: 'heavy', shake: 2, zmax: 1, color: ['#c89a4a', '#fff'] });
  }
  /** A straight thrust of force through every foe in a line. */
  function lance(a, ang, dmg, col) {
    const len = tune.armsLanceLen;
    for (const b of Combat.enemiesOf(a)) {
      const dx = b.x - a.x, dy = b.y - a.y, al = dx * Math.cos(ang) + dy * Math.sin(ang), pe = Math.abs(-dx * Math.sin(ang) + dy * Math.cos(ang));
      if (al > 0.8 && al < len && pe < 0.7 + b.size) Combat.hit(a, b, { dmg, kb: 4, stun: 0.5, hs: 'heavy', pierce: true, color: [col, '#fff'], status: { nailed: 0.6 } });
    }
    Wreck.hit(a, a.x + Math.cos(ang) * len * 0.6, a.y + Math.sin(ang) * len * 0.6, 1, dmg, ang);
    G.fx.push({ t: 0, update(dt) { this.t += dt; return this.t < 0.25; }, draw() {
      const g = Render.g, [x0, y0] = Render.proj(a.x + Math.cos(ang) * 0.8, a.y + Math.sin(ang) * 0.8, 0.9), [x1, y1] = Render.proj(a.x + Math.cos(ang) * len, a.y + Math.sin(ang) * len, 0.9);
      g.globalAlpha = 1 - this.t / 0.25; pxLine(g, x0, y0, x1, y1, 3, col); pxLine(g, x0, y0, x1, y1, 1, '#ffffff'); g.globalAlpha = 1;
    } });
  }
  /** A brief bright link between two fighters (the chain pulling). */
  function chainLine(a, b, col) {
    G.fx.push({ t: 0, update(dt) { this.t += dt; return this.t < 0.18; }, draw() {
      const g = Render.g, [x0, y0] = Render.proj(a.x, a.y, a.z + 0.8), [x1, y1] = Render.proj(b.x, b.y, b.z + 0.8), n = 9;
      for (let i = 0; i <= n; i++) { const k = i / n; g.fillStyle = i % 2 ? col : '#5a5048'; g.fillRect(Math.round(lerp(x0, x1, k)) - 1, Math.round(lerp(y0, y1, k)) - 1, 2, 2); }
    } });
  }
  /** A jagged lightning bolt between two points. */
  function bolt(p, q, col) {
    Sound.play('zap');
    const seed = rng() * 99;
    G.fx.push({ t: 0, update(dt) { this.t += dt; return this.t < 0.22; }, draw() {
      const g = Render.g, [x0, y0] = Render.proj(p.x, p.y, p.z + 0.9), [x1, y1] = Render.proj(q.x, q.y, q.z + 0.9);
      g.globalAlpha = 1 - this.t / 0.22;
      let px = x0, py = y0;
      for (let i = 1; i <= 6; i++) { const k = i / 6, nx = lerp(x0, x1, k) + (i < 6 ? (hash2(seed, i, Math.floor(this.t * 30)) - 0.5) * 12 : 0), ny = lerp(y0, y1, k) + (i < 6 ? (hash2(seed, i + 9, Math.floor(this.t * 30)) - 0.5) * 8 : 0); pxLine(g, px, py, nx, ny, 2, col); pxLine(g, px, py, nx, ny, 1, '#ffffff'); px = nx; py = ny; }
      g.globalAlpha = 1;
    } });
  }
  return api;
})();
