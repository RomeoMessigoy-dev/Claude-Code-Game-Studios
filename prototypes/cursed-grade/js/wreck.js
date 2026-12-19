// PROTOTYPE - NOT FOR PRODUCTION
// Question: does moving and fighting as a sorcerer feel fluid and powerful enough that you want to keep going from Grade 4 toward Special Grade?
// Date: 2026-12-19
// wreck.js — iteration 4: breaking buildings. Every building has a size tier; your power (level,
// Physical Strength, Reinforcement, a Zero Energy body, a breaker weapon, buffs) must reach the
// tier's need before a blow does anything. Damaged buildings crack; a broken one sinks into a dust
// cloud in a slow-motion beat, hurts the curses around it and leaves rubble you can walk over. The
// city rebuilds it the next day. The academy is warded and never falls.
'use strict';

const Wreck = (() => {
  const api = {};
  let msgT = 0;

  /** The power you bring to a blow right now. */
  api.power = function () {
    const s = Prog.save, p = G.player; if (!s || !p) return 0;
    let pw = s.level + (Lore.stat('strength') - 4) * tune.bldgPowerPerStr + (Lore.stat('reinforce') - 4) * tune.bldgPowerPerStr * 0.5;
    const tr = Lore.trait();
    if (tr === 'zeroce') pw += tune.bldgZeroBonus;
    if (tr === 'ironvow') pw += tune.bldgZeroBonus * 0.5;
    const w = Prog.weapon(); if (w && w.breaker) pw += w.breaker;
    if (p.buffs.mass) pw += 6;
    if (p.bfZone > 0) pw += 4;
    return Math.max(0, pw);
  };
  /** A building's size tier: 1 for a shed, 4 or more for a tower. */
  api.tier = b => 1 + Math.floor(b.w * b.h * b.hgt / tune.bldgTierVolume);
  api.need = b => api.tier(b) * tune.bldgPowerPerTier;
  const warded = b => G.zone.id === 'overworld' && World.regionAt(G.zone, b.x + b.w / 2, b.y + b.h / 2) === R.SCHOOL;
  function distRect(b, x, y) { const dx = Math.max(b.x - x, 0, x - (b.x + b.w)), dy = Math.max(b.y - y, 0, y - (b.y + b.h)); return Math.hypot(dx, dy); }
  function say(text, col) { if (G.time < msgT) return; msgT = G.time + 1.6; Combat.popup(G.player, text, col); }

  /**
   * A blow from `src` reaches out to radius r around (x, y). Only your own blows break buildings.
   * `mul` scales against buildings (a breaker weapon, a big technique).
   */
  api.hit = function (src, x, y, r, dmg, ang, mul = 1) {
    if (!src || src !== G.player || !G.zone || !G.zone.buildings.length) return;
    for (const b of G.zone.buildings) {
      if (b.down || distRect(b, x, y) > r) continue;
      if (b.hitT > G.time) continue; // one bite per building per swing
      b.hitT = G.time + 0.12;
      const hx = clamp(x, b.x, b.x + b.w), hy = clamp(y, b.y, b.y + b.h);
      if (warded(b)) { say('THE ACADEMY IS WARDED', '#8ad0ff'); Render.ring(hx, hy, 1, 0.2, 1, '#8ad0ff', 0.3); continue; }
      const need = api.need(b), pw = api.power();
      if (pw < need) {
        say('TOO STURDY: POWER ' + Math.floor(pw) + ' / ' + need, '#c8c0d8');
        b.shakeT = 0.08; Render.burst(hx, hy, 0.8, 2, 'debris', ['#8a8680'], 1.5, 0.4); Sound.play('block');
        continue;
      }
      if (b.maxHp === undefined) { b.maxHp = b.w * b.h * b.hgt * tune.bldgHpPerVolume; b.hp = b.maxHp; }
      const over = 1 + (pw - need) / Math.max(1, need); // the stronger you are, the faster it goes
      b.hp -= dmg * over * mul;
      b.shakeT = 0.2;
      Render.burst(hx, hy, 0.4 + rng() * b.hgt * 0.4, 6, 'debris', ['#8a8680', '#a89c88', '#5a5048'], 3, 0.7);
      Render.burst(hx, hy, 0.3, 3, 'smoke', ['#d8d0c0'], 1.5, 0.7);
      Render.shake(1.5, 0.1); Sound.play('crumble');
      const st = b.hp < b.maxHp * 0.33 ? 2 : b.hp < b.maxHp * 0.66 ? 1 : 0;
      if (st > (b.stage || 0)) { b.stage = st; FX.cracks(hx, hy, 1.2); Render.shake(3, 0.2); }
      if (b.hp <= 0) collapse(b, ang);
    }
  };

  /** The building falls: its tiles open up, curses near it are crushed, and the world slows to watch. */
  function collapse(b, ang) {
    const z = G.zone, cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    b.down = true; b.fallT = 0; b.downDay = Math.floor(G.day); b.stage = 3;
    World.solidArea(z, b.x, b.y, b.w, b.h, 0);
    // rubble that stays until the building is rebuilt
    const pcs = [], n = Math.min(160, b.w * b.h * 6);
    for (let i = 0; i < n; i++) { const col = pick(['#8a8680', '#6a6460', '#a89c88', '#5a4a3a', '#3a3430']); pcs.push([(rng() - 0.5) * b.w * 1.05, (rng() - 0.5) * b.h * 1.05, 2 + Math.floor(rng() * 5), col]); }
    b.rubble = { x: cx, y: cy, r: Math.max(b.w, b.h) / 2, t: 0, kind: 'rubble', pcs };
    Sound.play('explode'); Sound.play('crumble');
    Render.shake(9, 0.8); Render.flash('#d8d0c0', 0.2);
    FX.cinema(tune.collapseTime + 0.6, { slow: 0.4, zoom: 1.06, focus: { x: cx, y: cy, z: 0 }, pri: 1, title: 'COLLAPSE', col: '#e8d8b8' });
    FX.cracks(cx, cy, Math.max(b.w, b.h) * 0.8);
    Combat.hitArea(G.player, cx, cy, Math.max(b.w, b.h) / 2 + 1.5, { dmg: 30 + b.w * b.h * b.hgt * 0.35, kb: 7, lift: 4, knockdown: true, hs: 'heavy', shake: 0, props: true });
    Prog.stat('propsBroken'); Prog.save.stats.buildings = (Prog.save.stats.buildings || 0) + 1;
    Quests.event('wreck', { b });
    UI.toast('Brought down a building. The city will rebuild it tomorrow.');
  }

  /** Per step: dust while buildings fall, cracks smoking, rebuild overnight when you are away. */
  api.update = function (dt) {
    const z = G.zone; if (!z || !z.buildings.length) return;
    const p = G.player;
    for (const b of z.buildings) {
      if (b.shakeT > 0) b.shakeT -= dt;
      if (!b.down) { if (b.stage === 2 && rng() < 0.04) Render.burst(b.x + rng() * b.w, b.y + rng() * b.h, b.hgt * rng(), 1, 'smoke', ['#9a9088'], 0.4, 1.2); continue; }
      if (b.fallT < tune.collapseTime + 1) {
        b.fallT += dt;
        if (b.fallT < tune.collapseTime) {
          for (let i = 0; i < 3; i++) Render.burst(b.x + rng() * b.w, b.y + rng() * b.h, rng() * 0.6, 1, 'smoke', ['#d8d0c0', '#b8b0a0', '#a89c88'], 2.5, 1.4, 2);
          if (rng() < 0.5) Render.burst(b.x + rng() * b.w, b.y + rng() * b.h, b.hgt * (1 - b.fallT / tune.collapseTime), 2, 'debris', ['#8a8680', '#5a5048'], 4, 0.8);
          if (rng() < 0.08) Render.shake(4, 0.15);
        }
      }
      // the city rebuilds overnight, out of sight
      if (Math.floor(G.day) > b.downDay && p && dist(p.x, p.y, b.x + b.w / 2, b.y + b.h / 2) > 22) {
        b.down = false; b.hp = b.maxHp; b.stage = 0; b.rubble = null;
        World.solidArea(z, b.x, b.y, b.w, b.h, 99);
        for (const a of G.actors) if (a.x > b.x - 0.3 && a.x < b.x + b.w + 0.3 && a.y > b.y - 0.3 && a.y < b.y + b.h + 0.3) { a.y = b.y + b.h + 0.6; }
      }
    }
  };
  /** True while a fallen building still blocks its door. */
  api.doorClosed = d => !!(d.b && d.b.down);

  /**
   * Draw one building into the depth-sorted list: whole, cracked, sinking, or only rubble.
   * `items` is the frame's list; `vis` is the on-screen test; `behind` fades it when you stand behind.
   */
  api.drawItem = function (g, b, items, vis, behind, night) {
    if (b.down && b.fallT >= tune.collapseTime) return; // only rubble now (drawn with the decals)
    const s = Render.buildingSprite(b, night), [px, py] = Render.proj(b.x, b.y, 0);
    const shk = b.shakeT > 0 ? Math.round(Math.sin(G.time * 90) * 2) : 0;
    const ox = px - s.ox + shk, oy = py - s.oy;
    if (!vis(ox, oy, ox + s.c.width, oy + s.c.height)) return;
    const k = b.down ? clamp(b.fallT / tune.collapseTime, 0, 1) : 0;
    items.push({ x0: b.x, y0: b.y, x1: b.x + b.w, y1: b.y + b.h, z0: 0, z1: b.hgt, sx0: ox, sy0: oy, sx1: ox + s.c.width, sy1: oy + s.c.height, draw() {
      if (behind) g.globalAlpha = 0.45;
      if (k > 0) {
        // it sinks into its own footprint, tilting a little, cut off along its front edges
        const [lx, ly] = Render.proj(b.x, b.y + b.h, 0), [bx, by] = Render.proj(b.x + b.w, b.y + b.h, 0), [rx, ry] = Render.proj(b.x + b.w, b.y, 0);
        g.save(); g.beginPath(); g.moveTo(lx - 4, oy - 400); g.lineTo(lx - 4, ly); g.lineTo(bx, by + 1); g.lineTo(rx + 4, ry); g.lineTo(rx + 4, oy - 400); g.closePath(); g.clip();
        const drop = Math.round(k * k * s.c.height * 0.95), jit = Math.round(Math.sin(G.time * 70) * 2 * (1 - k));
        g.drawImage(s.c, ox + jit, oy + drop);
        g.restore();
      } else {
        g.drawImage(s.c, ox, oy);
        if (b.stage) drawCracks(g, b, s, ox, oy);
      }
      g.globalAlpha = 1;
    } });
  };
  /** Dark jagged cracks across the walls, more of them as the building weakens. */
  function drawCracks(g, b, s, ox, oy) {
    const n = b.stage * 4, W2 = s.c.width, H2 = s.c.height;
    g.strokeStyle = 'rgba(20,14,10,0.85)'; g.lineWidth = 1;
    for (let i = 0; i < n; i++) {
      let x = ox + W2 * (0.2 + hash2(b.seed, i, 21) * 0.6), y = oy + H2 * (0.35 + hash2(b.seed, i, 22) * 0.45);
      g.beginPath(); g.moveTo(Math.round(x), Math.round(y));
      for (let j = 0; j < 4; j++) { x += (hash2(b.seed, i * 7 + j, 23) - 0.5) * 10; y += 3 + hash2(b.seed, i * 7 + j, 24) * 5; g.lineTo(Math.round(x), Math.round(y)); }
      g.stroke();
    }
  }
  /** Rubble of fallen buildings, drawn flat with the decals. */
  api.drawRubble = function (g) {
    const z = G.zone; if (!z || !z.buildings.length) return;
    for (const b of z.buildings) if (b.rubble && b.fallT > tune.collapseTime * 0.5) { const [px, py] = Render.proj(b.rubble.x, b.rubble.y, 0); if (px < -120 || px > LW + 120 || py < -80 || py > LH + 80) continue; const [ax, ay] = Render.proj(b.x, b.y + b.h, 0), [bx, by] = Render.proj(b.x + b.w, b.y + b.h, 0), [cx, cy] = Render.proj(b.x + b.w, b.y, 0), [dx, dy] = Render.proj(b.x, b.y, 0); g.fillStyle = 'rgba(40,34,30,0.75)'; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.lineTo(cx, cy); g.lineTo(dx, dy); g.closePath(); g.fill(); FX.drawDecal(g, b.rubble, px, py); }
  };
  return api;
})();
