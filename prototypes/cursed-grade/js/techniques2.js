// PROTOTYPE - NOT FOR PRODUCTION
// Question: does moving and fighting as a sorcerer feel fluid and powerful enough that you want to keep going from Grade 4 toward Special Grade?
// Date: 2026-12-19
// techniques2.js — iteration 5: ten more original cursed techniques, each built around its own
// mechanic rather than a new colour: weight (Weightfall), seeds that root (Thornbloom), wetness that
// changes other techniques (Undertow), rot stacks you cash in (Blightmark), odds that climb to a
// jackpot (Lucky Draw), a puppet you fight through (Marionette Works), rhythm (Resonant Hum),
// terrain you raise (Stonecall), reach and flight (Living Coil) and health spent as fuel (Burst
// Flesh). Added into Tech.TECHS so casting, cooldowns, AI and the menus treat them like the rest.
'use strict';

(() => {
  const g = () => Render.g, P = (x, y, z) => Render.proj(x, y, z);
  const { proj, summon, teleport, area, lineHit, coneHit, orb, segment, base, fx, zoneFx, buff, behind } = Tech;
  const near = (a, x, y, r) => Combat.enemiesOf(a).filter(b => b.alive && dist(x, y, b.x, b.y) < r + b.size);
  const at = (a, t, px, py) => t ? [t.x, t.y] : [px, py];
  /** A ring of n dots on the ground, for telegraphs and fields. */
  function groundRing(x, y, r, col, n = 24, z = 0.05) { const gg = g(); gg.fillStyle = col; for (let i = 0; i < n; i++) { const an = i / n * TAU, [sx, sy] = P(x + Math.cos(an) * r, y + Math.sin(an) * r, z); gg.fillRect(Math.round(sx), Math.round(sy), 2, 1); } }

  const NEW = {
    // ---- 1. WEIGHTFALL: press things down, lift them up, float yourself ----------------------
    gravity: {
      name: 'Weightfall', user: 'Omoi', col: '#9a7aff', domain: 'deepwell', guardDesc: 'Heavy guard: attackers that hit your block are pressed to the ground.',
      abilities: [
        { name: 'Press Down', cost: 16, cd: 5, cast: 0.25, pose: 'palm', range: 7, desc: 'Weight falls on an area: curses are slammed flat and made heavy (slow).', run(a, t, px, py) {
          const [x, y] = at(a, t, px, py); Sound.play('mass'); Render.shake(4, 0.3);
          for (const b of near(a, x, y, 2)) { b.vz = -14; b.z = Math.max(b.z, 0.01); }
          Combat.hitArea(a, x, y, 2, { dmg: base(a, 1.6), kb: 0, knockdown: true, stun: 0.6, status: { slow: 3 }, hs: 'heavy', shake: 3, tech: true, color: ['#9a7aff', '#fff'] });
          Combat.crater(x, y, 1.4); FX.cracks(x, y, 1.6, '#2a1a40');
          fx({ t: 0, update(dt) { this.t += dt; return this.t < 0.35; }, draw() { const k = this.t / 0.35; for (let i = 0; i < 8; i++) { const an = i / 8 * TAU; segment(x + Math.cos(an) * 2, y + Math.sin(an) * 2, 3 * (1 - k), x + Math.cos(an) * 2, y + Math.sin(an) * 2, 0, 1, '#9a7aff'); } groundRing(x, y, 2 * (1 - k * 0.3), '#c8b8ff'); } });
        } },
        { name: 'Unweight', cost: 18, cd: 7, cast: 0.2, pose: 'signHigh', range: 6, desc: 'Gravity lets go: curses around the target float helplessly into the air (juggle them).', run(a, t, px, py) {
          const [x, y] = at(a, t, px, py); Sound.play('blue');
          for (const b of near(a, x, y, 2.4)) { if (b.boss) { Combat.applyStatus(b, 'slow', 2); continue; } Combat.hit(a, b, { dmg: base(a, 0.8), kb: 0, launch: true, stun: 1.4, tech: true, color: ['#c8b8ff', '#fff'] }); b.vz = 9; }
          for (let i = 0; i < 14; i++) Render.burst(x + rand(-2, 2), y + rand(-2, 2), 0.1, 1, 'ce', ['#c8b8ff', '#9a7aff'], 0.5, 1.2);
        } },
        { name: 'Featherfall', cost: 12, cd: 10, cast: 0.1, pose: 'charge', range: 0, desc: 'Lighten yourself for 6 s: much higher jumps, floating falls, faster feet.', run(a) { buff(a, 'float', 6, '#c8b8ff'); buff(a, 'speed', 6, '#c8b8ff'); a.vz = 8; a.grounded = false; Sound.play('jump'); Combat.popup(a, 'WEIGHTLESS', '#c8b8ff'); } },
        { name: 'Collapse Point', cost: 70, cd: 32, cast: 0.9, pose: 'signHigh', range: 8, ult: true, desc: 'A point of crushing weight drags everything in, then caves the ground in.', run(a, t, px, py) {
          const [x, y] = at(a, t, px, py); Sound.play('purple');
          zoneFx({ x, y, dur: 1.6, owner: a, tick(dt, o) { for (const b of near(a, o.x, o.y, 5)) { const d = Math.max(0.3, dist(o.x, o.y, b.x, b.y)); b.vx += (o.x - b.x) / d * 26 * dt * (b.boss ? 0.3 : 1); b.vy += (o.y - b.y) / d * 26 * dt * (b.boss ? 0.3 : 1); } },
            draw() { const k = Math.min(1, this.t / 1.6); orb(this.x, this.y, 0.6, 4 + k * 10, '#1a0a30', '#9a7aff'); groundRing(this.x, this.y, 5 * (1 - k), '#9a7aff', 32); } });
          Combat.setTimeoutStep(a, 1.6, () => { Sound.play('explode'); Render.shake(12, 0.8); Render.flash('#2a1a40', 0.3); Combat.hitArea(a, x, y, 3.5, { dmg: base(a, 8), kb: 4, knockdown: true, hs: 'heavy', shake: 10, tech: true, status: { slow: 4 }, color: ['#9a7aff', '#000', '#fff'] }); Combat.crater(x, y, 3.4); FX.cracks(x, y, 4); Render.burst(x, y, 0.2, 40, 'debris', ['#3a3040', '#6a5a8a'], 7, 1.1); });
        } },
      ],
      guard(b, a, info) { if (b.blocking && a && a.alive && a.team && !info.tech) { a.vz = -10; Combat.applyStatus(a, 'slow', 1.2); } return false; },
    },
    // ---- 2. THORNBLOOM: seeds that root, a field that heals you -------------------------------
    plants: {
      name: 'Thornbloom', user: 'Midori', col: '#6fd06a', domain: 'overgrowth', guardDesc: 'Bark guard: blocking leaves a seed at your feet.',
      abilities: [
        { name: 'Seed Scatter', cost: 12, cd: 3, cast: 0.15, pose: 'throw', range: 7, desc: 'Throw three seeds. After a moment they burst into thorns that root curses in place.', run(a, t, px, py) {
          const [x, y] = at(a, t, px, py); Sound.play('throw');
          for (let i = 0; i < 3; i++) { const sx = x + rand(-1.2, 1.2), sy = y + rand(-1.2, 1.2); seed(a, sx, sy); }
        } },
        { name: 'Bramble Lash', cost: 14, cd: 4, cast: 0.15, pose: 'slash', range: 5, desc: 'A thorned vine whips the front and drags curses toward you. Seeds it touches burst at once.', run(a) {
          Sound.play('blade'); const ang = a.aim;
          coneHit(a, ang, 5, 50, { dmg: base(a, 1.4), kb: -6, stun: 0.5, tech: true, status: { bleed: 2 }, color: ['#6fd06a', '#3a7a2a'] });
          for (const s of G.fx) if (s.seedOf === a && !s.burst && dist(a.x, a.y, s.x, s.y) < 5.5 && Math.abs(angleDiff(ang, Math.atan2(s.y - a.y, s.x - a.x))) < 0.6) s.t = s.fuse;
          fx({ t: 0, update(dt) { this.t += dt; return this.t < 0.25; }, draw() { const k = this.t / 0.25; let lx = a.x, ly = a.y; for (let i = 1; i <= 10; i++) { const d = 5 * k * i / 10, wob = Math.sin(i * 1.3 + this.t * 30) * 0.25, nx = a.x + Math.cos(ang) * d - Math.sin(ang) * wob, ny = a.y + Math.sin(ang) * d + Math.cos(ang) * wob; segment(lx, ly, 0.9, nx, ny, 0.9, 2, i % 3 ? '#3a7a2a' : '#6fd06a'); lx = nx; ly = ny; } } });
        } },
        { name: 'Bloom Field', cost: 22, cd: 16, cast: 0.3, pose: 'sign', range: 0, desc: 'Flowers spread around you for 8 s: you heal inside, curses are slowed.', run(a) {
          Sound.play('summon'); const x = a.x, y = a.y;
          zoneFx({ x, y, dur: 8, owner: a, tt: 0, tick(dt, o) { if (dist(a.x, a.y, x, y) < 3) a.hp = Math.min(a.maxHp, a.hp + a.maxHp * tune.bloomHeal * dt); o.tt -= dt; if (o.tt <= 0) { o.tt = 0.5; for (const b of near(a, x, y, 3)) Combat.applyStatus(b, 'slow', 0.8); } },
            draw() { for (let i = 0; i < 26; i++) { const an = hash2(i, 1, 5) * TAU, r = Math.sqrt(hash2(i, 2, 5)) * 3 * Math.min(1, this.t * 3), [sx, sy] = P(x + Math.cos(an) * r, y + Math.sin(an) * r, 0.05); const c = ['#f39bb6', '#ffe07a', '#ffffff', '#c070ff'][i % 4]; g().fillStyle = '#3a7a2a'; g().fillRect(sx, sy - 2, 1, 2); g().fillStyle = c; g().fillRect(sx - 1, sy - 3, 3, 2); } } });
        } },
        { name: 'Verdant Cathedral', cost: 65, cd: 30, cast: 0.8, pose: 'signHigh', range: 0, ult: true, desc: 'Roots tear up through a wide circle, rooting and shredding every curse; you are healed for each one caught.', run(a) {
          Sound.play('crumble'); Render.shake(8, 0.7);
          const caught = near(a, a.x, a.y, 6);
          Combat.hitArea(a, a.x, a.y, 6, { dmg: base(a, 6), kb: 0, stun: 1.2, hs: 'heavy', shake: 6, tech: true, status: { nailed: 3, bleed: 4 }, color: ['#6fd06a', '#fff'] });
          a.hp = Math.min(a.maxHp, a.hp + caught.length * a.maxHp * 0.06);
          for (let i = 0; i < 18; i++) { const an = i / 18 * TAU, r = 1.5 + (i % 3) * 1.5; root(a.x + Math.cos(an) * r, a.y + Math.sin(an) * r, 2.2); }
        } },
      ],
      guard(b, a, info) { if (b.blocking && !b.seedT) { b.seedT = 1; seed(b, b.x, b.y, 0.6); Combat.setTimeoutStep(b, 1, () => { b.seedT = 0; }); } return false; },
    },
    // ---- 3. UNDERTOW: water that soaks; soaked curses freeze longer and do not burn -----------
    tides: {
      name: 'Undertow', user: 'Nagisa', col: '#3aa8e8', domain: 'abyss', guardDesc: 'Water guard: blocked hits soak the attacker.',
      abilities: [
        { name: 'Riptide', cost: 16, cd: 5, cast: 0.2, pose: 'palm', range: 7, desc: 'A wave rolls forward, sweeping curses away and soaking them (wet: frost lasts twice as long, fire goes out).', run(a) {
          Sound.play('water'); const ang = a.aim;
          lineHit(a, a.x, a.y, ang, 7, 1.2, { dmg: base(a, 1.4), kb: 11, stun: 0.5, status: { wet: 6 }, color: ['#3aa8e8', '#fff'] });
          fx({ t: 0, update(dt) { this.t += dt; return this.t < 0.5; }, draw() { const k = this.t / 0.5, d = k * 7, cx = a.x + Math.cos(ang) * d, cy = a.y + Math.sin(ang) * d; for (let i = -4; i <= 4; i++) { const ox = -Math.sin(ang) * i * 0.3, oy = Math.cos(ang) * i * 0.3, h = (1 - Math.abs(i) / 5) * (1 - k * 0.5); segment(cx + ox, cy + oy, 0, cx + ox, cy + oy, h * 1.4, 3, '#3aa8e8'); segment(cx + ox, cy + oy, h * 1.2, cx + ox, cy + oy, h * 1.4, 2, '#e8f8ff'); } } });
        } },
        { name: 'Shoal', cost: 18, cd: 8, cast: 0.25, pose: 'summon', range: 9, desc: 'A school of six cursed fish hunts the nearest curses.', run(a) {
          Sound.play('water'); for (let i = 0; i < 6; i++) proj({ owner: a, x: a.x, y: a.y, z: 0.6, ang: a.aim + (i - 2.5) * 0.4, speed: 9, r: 0.3, life: 2.4, homing: 7, info: { dmg: base(a, 0.75), kb: 2, stun: 0.2, status: { wet: 4 } },
            draw() { const [sx, sy] = P(this.x, this.y, this.z + Math.sin(this.t * 14) * 0.15), d = this.vx - this.vy > 0 ? 1 : -1; pxEllipse(g(), sx, sy, 3, 2, '#3aa8e8'); pxPoly(g(), [sx - 3 * d, sy, sx - 6 * d, sy - 2, sx - 6 * d, sy + 2], '#2a6fa8'); g().fillStyle = '#fff'; g().fillRect(sx + 2 * d, sy - 1, 1, 1); }, trail(p) { if (rng() < 0.3) Render.burst(p.x, p.y, p.z, 1, 'spark', ['#cfefff'], 0.6, 0.3); } });
        } },
        { name: 'Tidepool', cost: 16, cd: 12, cast: 0.2, pose: 'sign', range: 0, desc: 'A pool spreads under you for 7 s: you move faster in it, curses in it are soaked and slowed, burning is put out.', run(a) {
          Sound.play('splash'); const x = a.x, y = a.y;
          zoneFx({ x, y, dur: 7, owner: a, tt: 0, tick(dt, o) { if (dist(a.x, a.y, x, y) < 2.8) { a.buffs.speed = Math.max(a.buffs.speed || 0, 0.2); if (a.status.burn > 0) a.status.burn = 0; } o.tt -= dt; if (o.tt <= 0) { o.tt = 0.4; for (const b of near(a, x, y, 2.8)) { Combat.applyStatus(b, 'wet', 2); Combat.applyStatus(b, 'slow', 0.6); } } },
            draw() { const k = Math.min(1, this.t * 3) * Math.min(1, (this.dur - this.t) * 2), [sx, sy] = P(x, y, 0); g().globalAlpha = 0.45 * k; pxEllipse(g(), sx, sy, 62, 31, '#2a78b8'); g().globalAlpha = 0.7 * k; pxRing(g(), sx, sy, 62, 31, '#8ad0ff', 1); g().globalAlpha = 1; if (rng() < 0.3) Render.ring(x + rand(-2, 2), y + rand(-2, 2), 0.03, 0.1, 0.5, '#cfefff', 0.5); } });
        } },
        { name: 'Flood Tide', cost: 65, cd: 30, cast: 0.8, pose: 'signHigh', range: 0, ult: true, desc: 'A ring of sea bursts out from you three times, hurling and soaking everything.', run(a) {
          for (let i = 0; i < 3; i++) Combat.setTimeoutStep(a, i * 0.35, () => { Sound.play('water'); Render.shake(5, 0.3); Combat.hitArea(a, a.x, a.y, 3 + i * 1.5, { dmg: base(a, 2.4), kb: 10, lift: 3, knockdown: i === 2, hs: 'heavy', tech: true, status: { wet: 8 }, color: ['#3aa8e8', '#fff'] }); Render.ring(a.x, a.y, 0.2, 0.3, 3 + i * 1.5, '#3aa8e8', 0.5, 3); Render.ring(a.x, a.y, 0.6, 0.3, 2.6 + i * 1.5, '#e8f8ff', 0.4, 1); Render.burst(a.x, a.y, 0.4, 24, 'spark', ['#3aa8e8', '#cfefff', '#fff'], 7, 0.7); });
        } },
      ],
      guard(b, a, info) { if (b.blocking && a && a.status && !info.tech) Combat.applyStatus(a, 'wet', 4); return false; },
    },
    // ---- 4. BLIGHTMARK: stack rot, then cash it in -------------------------------------------
    rot: {
      name: 'Blightmark', user: 'Kusare', col: '#a8b83a', domain: 'mouldcellar', guardDesc: 'Rotten guard: melee attackers gain a rot stack.',
      abilities: [
        { name: 'Rot Touch', cost: 8, cd: 1.5, cast: 0.08, pose: 'palm', range: 2.2, desc: 'A palm that adds 3 rot. Rot eats armour (-4 defence a stack) and festers over time.', run(a, t) { Combat.setPose(a, 'palm', 60); if (!t || dist(a.x, a.y, t.x, t.y) > 2.6) return; Combat.hit(a, t, { dmg: base(a, 0.9), kb: 2, stun: 0.3, tech: true, color: ['#a8b83a', '#5a6a1a'] }); addRot(t, 3); } },
        { name: 'Spore Cloud', cost: 16, cd: 8, cast: 0.25, pose: 'shout', range: 6, desc: 'A drifting cloud that adds rot to everything inside for 5 s.', run(a, t, px, py) {
          const [x, y] = at(a, t, px, py); Sound.play('soul');
          zoneFx({ x, y, dur: 5, owner: a, tt: 0, tick(dt, o) { o.tt -= dt; if (o.tt <= 0) { o.tt = 0.6; for (const b of near(a, o.x, o.y, 2)) addRot(b, 1); } o.x += Math.cos(a.aim) * 0.4 * dt; o.y += Math.sin(a.aim) * 0.4 * dt; },
            draw() { for (let i = 0; i < 18; i++) { const an = hash2(i, 3, 7) * TAU + this.t * 0.6, r = hash2(i, 4, 7) * 2, [sx, sy] = P(this.x + Math.cos(an) * r, this.y + Math.sin(an) * r, 0.4 + hash2(i, 5, 7)); g().globalAlpha = 0.5; pxEllipse(g(), sx, sy, 4, 3, i % 2 ? '#7a8a2a' : '#a8b83a'); g().globalAlpha = 1; } } });
        } },
        { name: 'Wither', cost: 18, cd: 6, cast: 0.2, pose: 'clap', range: 8, desc: 'Every rotting curse nearby collapses: 30% of a hit per rot stack, then the stacks are spent.', run(a) {
          Sound.play('soul'); let n = 0;
          for (const b of near(a, a.x, a.y, 8)) if (b.rot > 0) { n++; const st = b.rot; b.rot = 0; Combat.hit(a, b, { dmg: base(a, 0.3 * st), kb: 1, stun: 0.6, hs: st >= 6 ? 'heavy' : 'light', tech: true, noBlock: true, color: ['#a8b83a', '#3a2a10'] }); Render.burst(b.x, b.y, b.z + 0.8, 6 + st, 'blood', ['#7a8a2a', '#3a2a10'], 3, 0.8); Combat.popup(b, 'WITHER x' + st, '#a8b83a'); }
          if (!n) Combat.popup(a, 'NOTHING ROTS', '#a8b83a');
        } },
        { name: 'Decay Bloom', cost: 60, cd: 30, cast: 0.7, pose: 'signHigh', range: 0, ult: true, desc: 'Everything within 6 tiles gains 8 rot at once, and the rot burns twice as fast for 6 s.', run(a) {
          Sound.play('soul'); Render.flash('#5a6a1a', 0.3); Render.shake(6, 0.5);
          for (const b of near(a, a.x, a.y, 6)) { addRot(b, 8); b.rotFast = 6; Combat.hit(a, b, { dmg: base(a, 2), kb: 4, stun: 0.6, tech: true, color: ['#a8b83a', '#fff'] }); }
          Render.ring(a.x, a.y, 0.2, 0.3, 6, '#a8b83a', 0.6, 3); G.zone.decals.push({ x: a.x, y: a.y, r: 4, kind: 'scorch', t: 0 });
        } },
      ],
      guard(b, a, info) { if (b.blocking && a && a.alive && a.team && !info.tech) addRot(a, 1); return false; },
    },
    // ---- 5. LUCKY DRAW: odds that climb with every hit, toward a jackpot -----------------------
    luck: {
      name: 'Lucky Draw', user: 'Kazuki', col: '#ffd84f', domain: 'fortunehall', guardDesc: 'Lucky guard: each block raises your odds a little.',
      abilities: [
        { name: 'Spin the Reels', cost: 10, cd: 4, cast: 0.1, pose: 'clap', range: 0, desc: 'Roll the reels. A loss raises the odds. A win: speed and a heal. A jackpot: 8 s of free techniques and fast healing. Every hit you land adds odds.', run(a) { spin(a, 0); } },
        { name: 'Rolling Strike', cost: 12, cd: 3, cast: 0.05, pose: 'dash', range: 5, desc: 'Dash through the target; the hit rolls a multiplier from x0.5 to x3 (better while the odds are high).', run(a, t) {
          const ang = t ? Math.atan2(t.y - a.y, t.x - a.x) : a.aim, m = clamp(0.5 + rng() * 2 + (a.odds || 0) * 1.5, 0.5, 3); a.vx = Math.cos(ang) * 16; a.vy = Math.sin(ang) * 16; Combat.setPose(a, 'hay', 60); Sound.play('swingHeavy');
          if (t && dist(a.x, a.y, t.x, t.y) < 5.5) Combat.setTimeoutStep(a, 0.12, () => { if (!t.alive) return; Combat.hit(a, t, { dmg: base(a, 1.4 * m), kb: 6 + m * 2, stun: 0.5, hs: m > 2 ? 'heavy' : 'light', tech: true, color: ['#ffd84f', '#fff'] }); Combat.popup(t, 'x' + m.toFixed(1), m > 2 ? '#ffd84f' : '#c8c0a0'); });
        } },
        { name: 'Hot Streak', cost: 14, cd: 14, cast: 0.15, pose: 'charge', range: 0, desc: 'Load the machine: +35% odds and +15% critical chance for 10 s.', run(a) { a.odds = Math.min(0.95, (a.odds || 0) + 0.35); buff(a, 'streak', 10, '#ffd84f'); Combat.popup(a, 'HOT STREAK', '#ffd84f'); Sound.play('coin'); } },
        { name: 'Fever Rush', cost: 50, cd: 34, cast: 0.5, pose: 'signHigh', range: 0, ult: true, desc: 'A guaranteed jackpot, and the payout rain hits every curse around you.', run(a) { spin(a, 1); Combat.hitArea(a, a.x, a.y, 4.5, { dmg: base(a, 4), kb: 8, lift: 4, knockdown: true, hs: 'heavy', shake: 6, tech: true, color: ['#ffd84f', '#fff'] }); Render.burst(a.x, a.y, 2, 40, 'spark', ['#ffd84f', '#fff4c0', '#ff8a3a'], 7, 1.2); } },
      ],
      guard(b, a, info) { if (b.blocking) b.odds = Math.min(0.95, (b.odds || 0) + 0.03); return false; },
    },
    // ---- 6. MARIONETTE WORKS: fight through a puppet -----------------------------------------
    puppet: {
      name: 'Marionette Works', user: 'Ito', col: '#c8a878', domain: null, guardDesc: 'Puppet guard: while your puppet stands, it takes a third of every hit for you.',
      abilities: [
        { name: 'Deploy Puppet', cost: 18, cd: 12, cast: 0.4, pose: 'summon', range: 0, desc: 'Unfold a wooden puppet that fights beside you for 25 s. Your other abilities fire from it.', run(a) {
          Sound.play('summon'); if (a.puppet && a.puppet.alive) { a.puppet.life = 25; a.puppet.hp = a.puppet.maxHp; Combat.popup(a.puppet, 'REPAIRED', '#c8a878'); return; }
          a.puppet = summon(a, null, a.x + Math.cos(a.aim) * 1.2, a.y + Math.sin(a.aim) * 1.2, { draw: 'puppet', life: 25, speed: 5, dmgK: 0.8, hp: 160 + a.level * 14, size: 0.4, smoke: ['#c8a878', '#6a5a4a'] });
        } },
        { name: 'Puppet Cannon', cost: 16, cd: 4, cast: 0.35, pose: 'palm', range: 10, desc: 'A beam from the puppet\'s chest (or your palm with no puppet) that pierces a line.', run(a, t) {
          const src = a.puppet && a.puppet.alive ? a.puppet : a, ang = t ? Math.atan2(t.y - src.y, t.x - src.x) : a.aim; Sound.play('beam');
          lineHit(a, src.x, src.y, ang, 10, 0.6, { dmg: base(a, src === a ? 1.4 : 2.1), kb: 6, stun: 0.5, hs: 'heavy', color: ['#ffd8a0', '#fff'] });
          fx({ t: 0, update(dt) { this.t += dt; return this.t < 0.3; }, draw() { const k = 1 - this.t / 0.3; g().globalAlpha = k; segment(src.x, src.y, 1, src.x + Math.cos(ang) * 10, src.y + Math.sin(ang) * 10, 1, 4, '#c8a878'); segment(src.x, src.y, 1, src.x + Math.cos(ang) * 10, src.y + Math.sin(ang) * 10, 1, 1, '#fff'); g().globalAlpha = 1; } });
        } },
        { name: 'Swap Strings', cost: 12, cd: 6, cast: 0.05, pose: 'clap', range: 0, desc: 'Change places with your puppet; curses next to where you land are knocked back.', run(a) {
          const pp = a.puppet; if (!pp || !pp.alive) { Combat.popup(a, 'NO PUPPET', '#c8a878'); a.ce += 12; return; }
          const x = a.x, y = a.y; a.x = pp.x; a.y = pp.y; pp.x = x; pp.y = y; Sound.play('teleport');
          Combat.hitArea(a, a.x, a.y, 1.6, { dmg: base(a, 0.8), kb: 7, stun: 0.4, tech: true, color: ['#c8a878', '#fff'] });
        } },
        { name: 'Grand Automaton', cost: 70, cd: 40, cast: 1.0, pose: 'signHigh', range: 0, ult: true, desc: 'A towering war puppet joins for 15 s; its fists shake the ground.', run(a) {
          Sound.play('summon'); Sound.play('slam'); Render.shake(8, 0.6);
          summon(a, null, a.x + Math.cos(a.aim) * 2, a.y + Math.sin(a.aim) * 2, { draw: 'puppet', life: 15, speed: 4, dmgK: 3, hp: 600 + a.level * 30, size: 0.8, scale: 2.2, smoke: ['#c8a878', '#6a5a4a'], extra: { big: true } });
        } },
      ],
      guard(b, a, info) { const pp = b.puppet; if (pp && pp.alive && b === G.player) { Combat.hurt(pp, Math.round(info.dmg / 3), a, {}); info.dmg *= 0.67; } return false; },
    },
    // ---- 7. RESONANT HUM: sound; casting in rhythm hits harder ---------------------------------
    sound: {
      name: 'Resonant Hum', user: 'Kanade', col: '#e8a8ff', domain: 'concert', guardDesc: 'Hum guard: a block on the beat stuns the attacker.',
      abilities: [
        { name: 'Thunderclap', cost: 12, cd: 2.5, cast: 0.1, pose: 'clap', range: 4.5, desc: 'A clap in a cone that stuns. Abilities cast on the beat (0.8 to 1.6 s after the last) deal +40%.', run(a) { const on = beat(a); Sound.play('clap'); coneHit(a, a.aim, 4.5, 70, { dmg: base(a, 1.2 * on), kb: 4, stun: 0.9, tech: true, color: ['#e8a8ff', '#fff'] }); waves(a, a.aim, 4.5, 70); } },
        { name: 'Pulse', cost: 14, cd: 4, cast: 0.15, pose: 'shout', range: 0, desc: 'A ring of sound around you knocks everything back.', run(a) { const on = beat(a); Sound.play('speech'); Combat.hitArea(a, a.x, a.y, 3, { dmg: base(a, 1.1 * on), kb: 9, stun: 0.4, tech: true, color: ['#e8a8ff', '#fff'] }); waves(a, 0, 3, 360); } },
        { name: 'Echo Mark', cost: 10, cd: 6, cast: 0.1, pose: 'sign', range: 9, desc: 'Tune a curse: for 8 s, every hit on it rings again for 25% more.', run(a, t) { const on = beat(a); if (!t) return; Combat.applyStatus(t, 'echo', 8 * on); Combat.popup(t, 'TUNED', '#e8a8ff'); Sound.play('resonance'); } },
        { name: 'Crescendo', cost: 60, cd: 28, cast: 0.6, pose: 'shout', range: 0, ult: true, desc: 'Three swelling rings of sound, each louder than the last.', run(a) { for (let i = 0; i < 3; i++) Combat.setTimeoutStep(a, i * 0.4, () => { Sound.play('speech'); Render.shake(3 + i * 2, 0.3); Combat.hitArea(a, a.x, a.y, 3 + i * 1.5, { dmg: base(a, 1.6 + i * 1.2), kb: 4 + i * 3, stun: 0.6, knockdown: i === 2, hs: i === 2 ? 'heavy' : 'light', tech: true, color: ['#e8a8ff', '#fff'] }); waves(a, 0, 3 + i * 1.5, 360); }); } },
      ],
      guard(b, a, info) { if (b.blocking && a && a.status && b.lastBeat && G.time - b.lastBeat > 0.8 && G.time - b.lastBeat < 1.6) Combat.applyStatus(a, 'stop', 0.6); return false; },
    },
    // ---- 8. STONECALL: raise the ground ---------------------------------------------------------
    earth: {
      name: 'Stonecall', user: 'Iwao', col: '#b8946a', domain: null, guardDesc: 'Stone skin: blocks cost half the stamina.',
      abilities: [
        { name: 'Pillar', cost: 14, cd: 4, cast: 0.2, pose: 'stomp', range: 7, desc: 'A stone pillar bursts up under the target and launches it.', run(a, t, px, py) {
          const [x, y] = at(a, t, px, py); Sound.play('slam');
          Combat.hitArea(a, x, y, 1, { dmg: base(a, 1.6), kb: 1, launch: true, hs: 'heavy', shake: 3, tech: true, color: ['#b8946a', '#fff'] });
          fx({ t: 0, update(dt) { this.t += dt; return this.t < 0.7; }, draw() { const h = Math.min(1, this.t * 8) * (1 - Math.max(0, this.t - 0.5) * 5) * 26, [sx, sy] = P(x, y, 0); g().fillStyle = '#5a4a3a'; g().fillRect(sx - 5, sy - h, 10, h); g().fillStyle = '#b8946a'; g().fillRect(sx - 4, sy - h, 8, h - 1); g().fillStyle = '#d8c0a0'; g().fillRect(sx - 4, sy - h, 8, 2); } });
          Render.burst(x, y, 0.2, 10, 'debris', ['#8a7058', '#b8946a'], 4, 0.6);
        } },
        { name: 'Stone Wall', cost: 16, cd: 10, cast: 0.25, pose: 'stomp', range: 4, desc: 'A wall of stone across your front: cover that stops curses and shots until it is smashed.', run(a) {
          Sound.play('crumble'); const ang = a.aim, cx = a.x + Math.cos(ang) * 2, cy = a.y + Math.sin(ang) * 2, z = G.zone;
          for (let i = -2; i <= 2; i++) { const x = Math.floor(cx - Math.sin(ang) * i), y = Math.floor(cy + Math.cos(ang) * i); if (!World.free(z, x, y) || G.actors.some(b => Math.floor(b.x) === x && Math.floor(b.y) === y)) continue; const p = { type: 'prop', kind: 'rock', x: x + 0.5, y: y + 0.5, w: 1, h: 1, hp: 40, hgt: 1.2, alive: true, seed: hash2(x, y, 9), tx: x, ty: y, debris: '#8a7058' }; z.props.push(p); const k = World.idx(z, x, y); z.solid[k] = 1; z.height[k] = 1.2; Render.burst(x + 0.5, y + 0.5, 0.3, 6, 'debris', ['#8a7058'], 3, 0.5); }
        } },
        { name: 'Quake Step', cost: 18, cd: 7, cast: 0.3, pose: 'stomp', range: 0, desc: 'Stamp: the ground cracks around you, knocking down and slowing.', run(a) { Sound.play('slam'); Render.shake(6, 0.4); Combat.hitArea(a, a.x, a.y, 3.2, { dmg: base(a, 1.8), kb: 5, knockdown: true, status: { slow: 2 }, hs: 'heavy', tech: true, zmax: 0.6, color: ['#b8946a', '#fff'] }); FX.cracks(a.x, a.y, 3); Combat.crater(a.x, a.y, 1.2); } },
        { name: 'Mountain Fall', cost: 65, cd: 30, cast: 0.8, pose: 'signHigh', range: 8, ult: true, desc: 'Eight boulders fall around the target in turn.', run(a, t, px, py) {
          const [x, y] = at(a, t, px, py);
          for (let i = 0; i < 8; i++) { const bx = x + rand(-2.2, 2.2), by = y + rand(-2.2, 2.2); Combat.setTimeoutStep(a, i * 0.14, () => { area(a, bx, by, 1.4, { dmg: base(a, 1.6), kb: 6, knockdown: true, hs: 'heavy', shake: 4 }, 0.35, '#b8946a', () => { Sound.play('slam'); Render.burst(bx, by, 0.3, 14, 'debris', ['#8a7058', '#5a4a3a', '#b8946a'], 6, 0.8); Combat.crater(bx, by, 1); }); fx({ t: 0, update(dt) { this.t += dt; return this.t < 0.35; }, draw() { const k = this.t / 0.35; orb(bx, by, 8 * (1 - k), 6, '#8a7058', '#d8c0a0', false); } }); }); }
        } },
      ],
      guard(b, a, info) { if (b.blocking) b.stamina += tune.blockStamina * 0.5; return false; },
    },
    // ---- 9. LIVING COIL: hair that reaches, binds and flies ------------------------------------
    hair: {
      name: 'Living Coil', user: 'Kami', col: '#e86a9a', domain: null, guardDesc: 'Coil guard: hair catches thrown things (projectiles stop on your block).',
      abilities: [
        { name: 'Coil Lash', cost: 10, cd: 2, cast: 0.1, pose: 'slash', range: 6, desc: 'A long lash of hair that hits the first curse in a line and pulls it to you.', run(a, t) {
          const ang = t ? Math.atan2(t.y - a.y, t.x - a.x) : a.aim; Sound.play('blade');
          proj({ owner: a, x: a.x, y: a.y, z: 1, ang, speed: 22, r: 0.35, life: 0.3, info: { dmg: base(a, 1.2), kb: -9, stun: 0.6, color: ['#e86a9a', '#fff'] }, draw() { segment(a.x, a.y, 1.2, this.x, this.y, this.z, 2, '#e86a9a'); segment(a.x, a.y, 1.2, this.x, this.y, this.z, 1, '#2a1a20'); } });
        } },
        { name: 'Bind', cost: 16, cd: 8, cast: 0.2, pose: 'sign', range: 7, desc: 'Hair wraps the target from the ground up: bound for 1.8 s (half on bosses).', run(a, t) { if (!t) return; Sound.play('nail'); Combat.applyStatus(t, 'stop', t.boss ? 0.9 : 1.8); Combat.hit(a, t, { dmg: base(a, 0.6), kb: 0, stun: 1, tech: true, color: ['#e86a9a', '#fff'] }); fx({ t: 0, update(dt) { this.t += dt; return this.t < 1.6; }, draw() { for (let i = 0; i < 5; i++) { const an = this.t * 6 + i * 1.25, [sx, sy] = P(t.x + Math.cos(an) * 0.4, t.y + Math.sin(an) * 0.4, 0.3 + i * 0.3); g().fillStyle = '#e86a9a'; g().fillRect(sx - 2, sy, 4, 1); } } }); } },
        { name: 'Rotor', cost: 14, cd: 9, cast: 0.1, pose: 'charge', range: 0, desc: 'Spin your hair like a rotor: fly fast for 4 s, cutting what you pass.', run(a) {
          buff(a, 'speed', 4, '#e86a9a'); buff(a, 'float', 4, '#e86a9a'); a.vz = 6; a.grounded = false; Sound.play('dodge');
          zoneFx({ owner: a, dur: 4, tt: 0, tick(dt, o) { o.tt -= dt; if (o.tt <= 0) { o.tt = 0.25; Combat.hitArea(a, a.x, a.y, 1.4, { dmg: base(a, 0.35), kb: 3, stun: 0.2, tech: true, props: false }); } }, draw() { const [sx, sy] = P(a.x, a.y, a.z + 2.2), an = this.t * 30; pxLine(g(), sx - Math.cos(an) * 10, sy - Math.sin(an) * 3, sx + Math.cos(an) * 10, sy + Math.sin(an) * 3, 2, '#e86a9a'); } });
        } },
        { name: 'Thousand Strands', cost: 55, cd: 26, cast: 0.5, pose: 'signHigh', range: 0, ult: true, desc: 'Hair erupts in every direction: twelve piercing strands that each pin what they hit.', run(a) { Sound.play('nail'); Render.shake(5, 0.4); for (let i = 0; i < 12; i++) proj({ owner: a, x: a.x, y: a.y, z: 1, ang: i / 12 * TAU, speed: 16, r: 0.3, life: 0.45, pierce: true, info: { dmg: base(a, 1.8), kb: 3, stun: 0.6, status: { nailed: 2 }, color: ['#e86a9a', '#fff'] }, draw() { segment(a.x, a.y, 1.2, this.x, this.y, this.z, 1, '#e86a9a'); } }); } },
      ],
      guard(b, a, info) { if (b.blocking && info.tech && info.from) { Combat.popup(b, 'CAUGHT', '#e86a9a'); return true; } return false; },
    },
    // ---- 10. BURST FLESH: health is fuel ---------------------------------------------------------
    burst: {
      name: 'Burst Flesh', user: 'Bakuro', col: '#ff6a3a', domain: null, guardDesc: 'Volatile guard: blocking sheds a spark that burns the attacker.',
      abilities: [
        { name: 'Flesh Bomb', cost: 10, cd: 3, cast: 0.15, pose: 'throw', range: 8, desc: 'Throw a lump of your own flesh (2% HP) that explodes on impact. Lower health, bigger blast.', run(a) { spend(a, 0.02); const k = rage(a); Sound.play('throw'); proj({ owner: a, x: a.x, y: a.y, z: 1, ang: a.aim, speed: 12, r: 0.35, life: 0.8, vz: 1, info: { dmg: base(a, 0.6), kb: 2 }, draw() { orb(this.x, this.y, this.z, 3, '#c04a3a', '#ffb090', false); }, onEnd(p) { boom(a, p.x, p.y, 1.6 * k, base(a, 1.8 * k)); } }); } },
        { name: 'Detonate', cost: 14, cd: 6, cast: 0.2, pose: 'charge', range: 0, desc: 'Explode from the skin out (6% HP): a big blast around you that cannot be blocked.', run(a) { spend(a, 0.06); const k = rage(a); boom(a, a.x, a.y, 2.6 * k, base(a, 3 * k), true); } },
        { name: 'Shrapnel', cost: 12, cd: 4, cast: 0.15, pose: 'palm', range: 5, desc: 'Bone shards in a cone (3% HP) that make curses bleed.', run(a) { spend(a, 0.03); const k = rage(a); Sound.play('blood'); coneHit(a, a.aim, 5, 60, { dmg: base(a, 1.6 * k), kb: 4, stun: 0.3, tech: true, status: { bleed: 3 }, color: ['#f4f0e0', '#c04a3a'] }); for (let i = 0; i < 16; i++) { const an = a.aim + rand(-0.5, 0.5), sp = rand(8, 14); Render.parts.push({ x: a.x, y: a.y, z: 1, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, vz: 0, life: 0.35, max: 0.35, col: pick(['#f4f0e0', '#c04a3a']), kind: 'shard', size: 1 }); } } },
        { name: 'Chain Detonation', cost: 50, cd: 30, cast: 0.6, pose: 'signHigh', range: 9, ult: true, desc: 'A line of six blasts runs out from you (12% HP). Deadliest when you are nearly dead.', run(a) { spend(a, 0.12); const k = rage(a), ang = a.aim; for (let i = 1; i <= 6; i++) Combat.setTimeoutStep(a, i * 0.1, () => boom(a, a.x + Math.cos(ang) * i * 1.5, a.y + Math.sin(ang) * i * 1.5, 1.8 * k, base(a, 2.2 * k))); } },
      ],
      guard(b, a, info) { if (b.blocking && a && a.status && !info.tech) Combat.applyStatus(a, 'burn', 1.5, b); return false; },
    },
  };

  // ---- the mechanics behind them ------------------------------------------------------------
  /** A Thornbloom seed: bursts into thorns after its fuse, rooting what stands there. */
  function seed(a, x, y, fuse = tune.seedFuse) {
    fx({ t: 0, x, y, fuse, seedOf: a, burst: false, update(dt) { this.t += dt; if (!this.burst && this.t >= this.fuse) { this.burst = true; Sound.play('nail'); Combat.hitArea(a, x, y, 1.1, { dmg: base(a, 0.8), kb: 1, stun: 0.6, tech: true, status: { nailed: 2.5 }, color: ['#6fd06a', '#fff'] }); root(x, y, 1); } return this.t < this.fuse + 0.6; },
      draw() { const [sx, sy] = P(x, y, 0.05); if (!this.burst) { g().fillStyle = '#3a7a2a'; g().fillRect(sx - 1, sy - 2, 3, 2); if (Math.floor(this.t * 8) % 2) { g().fillStyle = '#6fd06a'; g().fillRect(sx, sy - 3, 1, 1); } } } });
  }
  /** Thorns that rise and sink. */
  function root(x, y, h = 1) { fx({ t: 0, update(dt) { this.t += dt; return this.t < 0.8; }, draw() { const k = Math.min(1, this.t * 6) * (1 - Math.max(0, this.t - 0.5) * 3.3); for (let i = 0; i < 4; i++) { const ox = (hash2(x * 9, i, 3) - 0.5) * 0.8, oy = (hash2(y * 9, i, 4) - 0.5) * 0.8, [sx, sy] = P(x + ox, y + oy, 0); pxPoly(g(), [sx - 2, sy, sx + 2, sy, sx, sy - 14 * h * k], i % 2 ? '#3a7a2a' : '#5aa84a'); } } }); }
  /** Rot: a stack count on the curse; each stack takes 4 defence and festers (combat.js). */
  function addRot(b, n) { if (!b || !b.alive || b.dummy) return; b.rot = Math.min(tune.rotMax, (b.rot || 0) + n); b.rotT = Math.max(b.rotT || 0, 0); Render.burst(b.x, b.y, b.z + 0.8, 2 + n, 'blood', ['#a8b83a', '#5a6a1a'], 1.5, 0.6); }
  /** Lucky Draw: roll the reels. force 1 = jackpot. */
  function spin(a, force) {
    const odds = force ? 1 : tune.luckBase + (a.odds || 0);
    const r = rng(), res = r < odds * 0.35 ? 'jackpot' : r < odds ? 'win' : 'lose';
    const syms = ['7', 'BAR', 'BELL', 'CHERRY'], pickS = () => syms[Math.floor(rng() * 4)];
    const reels = res === 'jackpot' ? ['7', '7', '7'] : res === 'win' ? (s => [s, s, pickS()])(pickS()) : [pickS(), pickS(), pickS()];
    if (res === 'lose' && reels[0] === reels[1] && reels[1] === reels[2]) reels[2] = reels[2] === '7' ? 'BAR' : '7';
    Sound.play('coin');
    fx({ t: 0, update(dt) { this.t += dt; return this.t < 1.4; }, draw() { const [sx, sy] = P(a.x, a.y, a.z + 2.6); g().fillStyle = '#120e1c'; g().fillRect(sx - 31, sy - 9, 62, 14); g().fillStyle = '#ffd84f'; g().fillRect(sx - 31, sy - 9, 62, 1); for (let i = 0; i < 3; i++) { const stop = this.t > 0.3 + i * 0.2, s = stop ? reels[i] : syms[Math.floor(this.t * 30 + i) % 4]; ptext(g(), s, sx - 20 + i * 20, sy - 6, 1, stop && res === 'jackpot' ? '#ffd84f' : '#f4f0e0', 'center'); } } });
    Combat.setTimeoutStep(a, 0.75, () => {
      if (res === 'jackpot') { a.buffs.jackpot = tune.jackpotTime; a.odds = 0; Combat.popup(a, 'JACKPOT!', '#ffd84f'); Sound.play('levelUp'); Render.flash('#ffd84f', 0.25); FX.cinema(1, { slow: 0.4, zoom: 1.1, focus: a, title: 'JACKPOT', col: '#ffd84f' }); Render.burst(a.x, a.y, 2, 30, 'spark', ['#ffd84f', '#fff'], 6, 1); }
      else if (res === 'win') { buff(a, 'speed', 6, '#ffd84f'); a.hp = Math.min(a.maxHp, a.hp + a.maxHp * 0.1); a.odds = Math.min(0.95, (a.odds || 0) + 0.05); Combat.popup(a, 'WIN', '#ffd84f'); }
      else { a.odds = Math.min(0.95, (a.odds || 0) + 0.12); Combat.popup(a, 'MISS  ODDS ' + Math.round((tune.luckBase + a.odds) * 100) + '%', '#c8c0a0'); }
    });
  }
  /** Resonant Hum: on the beat if 0.8 to 1.6 s after the last ability. Returns the damage factor. */
  function beat(a) { const d = G.time - (a.lastBeat || -9), on = d > 0.8 && d < 1.6; a.lastBeat = G.time; if (on) { Combat.popup(a, 'ON THE BEAT', '#e8a8ff'); Render.ring(a.x, a.y, 0.1, 0.2, 1.4, '#e8a8ff', 0.3); } return on ? 1.4 : 1; }
  function waves(a, ang, r, arc) { fx({ t: 0, update(dt) { this.t += dt; return this.t < 0.4; }, draw() { const k = this.t / 0.4; g().globalAlpha = 1 - k; for (let i = 0; i < 3; i++) { const rr = r * k - i * 0.4; if (rr <= 0) continue; const a0 = arc >= 360 ? 0 : ang - arc / 2 * DEG, a1 = arc >= 360 ? TAU : ang + arc / 2 * DEG; for (let an = a0; an < a1; an += 0.1) { const [sx, sy] = P(a.x + Math.cos(an) * rr, a.y + Math.sin(an) * rr, 1); g().fillStyle = i ? '#e8a8ff' : '#ffffff'; g().fillRect(Math.round(sx), Math.round(sy), 2, 1); } } g().globalAlpha = 1; } }); }
  /** Burst Flesh pays in health (never below 1). */
  function spend(a, f) { a.hp = Math.max(1, a.hp - a.maxHp * f); a.flash = 0.05; }
  /** The lower your health, the bigger the blasts: x1 at full, x2 near zero. */
  function rage(a) { return 1 + (1 - a.hp / a.maxHp) * tune.burstRage; }
  function boom(a, x, y, r, dmg, noBlock) { Sound.play('explode'); Render.shake(3 + r, 0.3); Render.burst(x, y, 0.5, 14 + r * 4, 'ember', ['#ffd24a', '#ff6a3a', '#c0392b'], 4 + r, 0.8); Render.burst(x, y, 0.3, 6, 'blood', ['#c04a3a'], 3, 0.6); Render.ring(x, y, 0.3, 0.2, r, '#ff6a3a', 0.35, 2); Combat.hitArea(a, x, y, r, { dmg, kb: 7, lift: 3, hs: 'heavy', tech: true, noBlock: !!noBlock, color: ['#ff6a3a', '#fff'] }); G.zone.decals.push({ x, y, r: r * 0.6, kind: 'scorch', t: 0 }); }

  Object.assign(Tech.TECHS, NEW);

  // ---- drawings for the new summons -------------------------------------------------------------
  /** A jointed wooden puppet with a painted face; big ones are war puppets with a lantern chest. */
  Render.CURSE_DRAW.puppet = function (gc, a, cx, cy, f, t) {
    const s = 1, walk = Math.sin(t * 8) * (Math.hypot(a.vx, a.vy) > 0.5 ? 3 : 0.5), y0 = cy;
    const wood = '#c8a878', dark = '#6a5a4a';
    gc.fillStyle = dark; gc.fillRect(cx - 4, y0 - 8 + walk * 0.2, 2, 8); gc.fillRect(cx + 2, y0 - 8 - walk * 0.2, 2, 8);
    gc.fillStyle = wood; gc.fillRect(cx - 5, y0 - 20, 10, 12); gc.fillStyle = dark; gc.fillRect(cx - 5, y0 - 14, 10, 1);
    gc.fillStyle = a.big ? '#ffb060' : '#e8d8b8'; gc.fillRect(cx - 2, y0 - 18, 4, 3);
    gc.fillStyle = wood; gc.fillRect(cx - 8, y0 - 19 + walk * 0.3, 3, 9); gc.fillRect(cx + 5, y0 - 19 - walk * 0.3, 3, 9);
    gc.fillStyle = '#e8dcc8'; gc.fillRect(cx - 4, y0 - 28, 8, 8); gc.fillStyle = '#c0392b'; gc.fillRect(cx - 2 + f, y0 - 25, 1, 1); gc.fillRect(cx + 1 + f, y0 - 25, 1, 1); gc.fillRect(cx - 1 + f, y0 - 22, 3, 1);
    gc.fillStyle = '#e8e4f0'; for (const ox of [-3, 3]) gc.fillRect(cx + ox, y0 - 40, 1, 12); // the strings
  };
})();
