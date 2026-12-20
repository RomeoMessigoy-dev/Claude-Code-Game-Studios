// PROTOTYPE - NOT FOR PRODUCTION
// Question: does moving and fighting as a sorcerer feel fluid and powerful enough that you want to keep going from Grade 4 toward Special Grade?
// Date: 2026-12-19
// techniques.js — cursed techniques. Each has three abilities and a maximum (ultimate), its own
// guard (how it changes blocking), its own colours and sounds, and its own domain (domains.js).
// Abilities are built from shared pieces — projectiles, beams, areas, summons, dashes, buffs —
// but each one moves, hits and looks differently, and several interact (Red + Blue = Purple,
// nails + Resonance, frost + heavy = shatter, Stop freezes projectiles).
'use strict';

const Tech = (() => {
  const g = () => Render.g, P = (x, y, z) => Render.proj(x, y, z);
  const base = (a, k) => a.dmg * k * (a === G.player ? Player.techMul() * (a.buffs.masterUlt ? tune.stageMaster : 1) : a.boss ? 0.9 : 1);
  const live = [];

  // ---- building blocks -------------------------------------------------------------------
  function fx(o) { G.fx.push(o); return o; }
  /** A projectile. o: owner, x,y,z, ang, speed, r, life, info (hit info), pierce, homing, draw, onHit, onEnd, col. */
  function proj(o) {
    const p = Object.assign({ z: 0.8, r: 0.3, life: 2, speed: 10, pierce: false, homing: 0, hit: new Set(), t: 0, col: '#fff' }, o);
    p.vx = Math.cos(p.ang) * p.speed; p.vy = Math.sin(p.ang) * p.speed; p.team = p.owner.team;
    p.update = function (dt) {
      p.t += dt; p.life -= dt;
      if (p.stopped > 0) { p.stopped -= dt; return true; }
      if (p.homing) {
        let best = null, bd = 9;
        for (const b of G.actors) if (Combat.opp(p.owner, b) && b.state !== 'dead' && !b.dummyHidden) { const d = dist(p.x, p.y, b.x, b.y); if (d < bd) { bd = d; best = b; } }
        if (best) { const ta = Math.atan2(best.y - p.y, best.x - p.x), ca = Math.atan2(p.vy, p.vx), na = ca + clamp(angleDiff(ca, ta), -p.homing * dt, p.homing * dt); const sp = Math.hypot(p.vx, p.vy); p.vx = Math.cos(na) * sp; p.vy = Math.sin(na) * sp; }
      }
      p.x += p.vx * dt; p.y += p.vy * dt; if (p.vz) p.z += p.vz * dt;
      if (p.trail) p.trail(p);
      if (!World.passable(G.zone, p.x, p.y, p.z) || p.z < 0) { end(); return false; }
      for (const b of G.actors) {
        if (!Combat.opp(p.owner, b) || p.hit.has(b.id) || b.state === 'dead' || b.dummyHidden) continue;
        if (dist(p.x, p.y, b.x, b.y) > p.r + b.size + 0.1 || Math.abs(p.z - (b.z + 0.7)) > 1.2 + (b.size > 0.7 ? 1 : 0)) continue;
        // reflected by a sky wall, slashed by Shrine's guard, or stopped by the Orbit Wall
        if (b.buffs.skywall) { p.owner = b; p.team = b.team; p.vx = -p.vx; p.vy = -p.vy; p.hit.clear(); Sound.play('block'); Combat.popup(b, 'REFLECT', '#8ad0ff'); return true; }
        p.hit.add(b.id);
        const landed = Combat.hit(p.owner, b, Object.assign({ from: { x: p.x - p.vx * 0.05, y: p.y - p.vy * 0.05 }, tech: true }, p.info));
        if (p.onHit) p.onHit(b, landed);
        if (!p.pierce) { end(); return false; }
      }
      if (p.life <= 0) { end(); return false; }
      return true;
    };
    function end() { if (p.ended) return; p.ended = true; if (p.onEnd) p.onEnd(p); }
    p.draw = p.draw || (() => { const [sx, sy] = P(p.x, p.y, p.z); pxEllipse(g(), sx, sy, 2, 2, p.col); });
    p.isProj = true;
    return fx(p);
  }
  /** Delayed area hit with a telegraph ring. */
  function area(owner, x, y, r, info, delay = 0, col = '#fff', drawHit = null) {
    const o = { t: 0, x, y, done: false, isArea: true, owner, r, delay };
    o.update = dt => {
      o.t += dt;
      if (!o.done && o.t >= delay) { o.done = true; Combat.hitArea(owner, x, y, r, Object.assign({ tech: true }, info)); if (drawHit) drawHit(); }
      return o.t < delay + 0.3;
    };
    o.draw = () => { if (o.t < delay) { const k = o.t / delay; const [sx, sy] = P(x, y, 0); g().globalAlpha = 0.5 + k * 0.4; pxRing(g(), sx, sy, r * 22.6, r * 11.3, col, 1); pxRing(g(), sx, sy, r * 22.6 * k, r * 11.3 * k, col, 1); g().globalAlpha = 1; } };
    return fx(o);
  }
  /** Damage everything along a segment. */
  function lineHit(owner, x, y, ang, len, width, info) {
    let n = 0;
    for (const b of G.actors) {
      if (!Combat.opp(owner, b) || b.state === 'dead' || b.dummyHidden) continue;
      const dx = b.x - x, dy = b.y - y, along = dx * Math.cos(ang) + dy * Math.sin(ang), perp = Math.abs(-dx * Math.sin(ang) + dy * Math.cos(ang));
      if (along < -0.3 || along > len || perp > width + b.size) continue;
      Combat.hit(owner, b, Object.assign({ tech: true, from: { x: b.x - Math.cos(ang), y: b.y - Math.sin(ang) } }, info)); n++;
    }
    if (info.props !== false) for (const p of G.zone.props) if (p.alive && p.hp > 0) { const dx = p.x - x, dy = p.y - y, al = dx * Math.cos(ang) + dy * Math.sin(ang), pe = Math.abs(-dx * Math.sin(ang) + dy * Math.cos(ang)); if (al > 0 && al < len && pe < width + 0.5) Combat.damageProp(p, info.dmg * 2); }
    if (info.props !== false && owner === G.player) for (let d = 0.5; d < len; d += 1.2) Wreck.hit(owner, x + Math.cos(ang) * d, y + Math.sin(ang) * d, width + 0.4, info.dmg * 2, ang);
    return n;
  }
  function coneHit(owner, ang, range, arc, info) {
    let n = 0;
    for (const b of G.actors) {
      if (!Combat.opp(owner, b) || b.state === 'dead' || b.dummyHidden) continue;
      const d = dist(owner.x, owner.y, b.x, b.y); if (d > range + b.size) continue;
      if (Math.abs(angleDiff(ang, Math.atan2(b.y - owner.y, b.x - owner.x))) > arc / 2 * DEG) continue;
      Combat.hit(owner, b, Object.assign({ tech: true }, info)); n++;
    }
    return n;
  }
  /** A lasting effect bound to an owner (zones, beams, vortices). */
  function zoneFx(o) { o.t = 0; const up = o.tick; o.update = dt => { o.t += dt; if (up) up(dt, o); return o.t < o.dur && (!o.owner || o.owner.alive || o.keep); }; return fx(o); }
  function summon(owner, kind, x, y, o = {}) {
    const team = owner.team === 'player' ? 'ally' : owner.team;
    const d = ENEMIES[kind];
    const a = Combat.makeActor(Object.assign({
      kind: 'ally', team, x, y, hp: o.hp || 60 + owner.level * 8, dmg: owner.dmg * (o.dmgK || 0.6), speed: o.speed || 5, size: o.size || 0.3,
      draw: o.draw || (d ? d.draw : 'dog'), life: o.life || 12, summonOf: owner, ai: { mode: 'summon', t: 0 }, fly: !!o.fly, look: o.look || null,
      col: o.col, eye: o.eye, allyDraw: o.allyDraw, scale: o.scale || 1, moveDef: o.move || mv({ t: [0.2, 0.1, 0.3], dmg: 1, reach: 1.1, lunge: 7, kb: 4 }), outline: o.outline,
    }, o.extra || {}));
    a.maxHp = a.hp; Identity.summoned(owner, a); owner.summons = owner.summons || []; owner.summons.push(a);
    G.actors.push(a);
    Render.burst(x, y, 0.5, 14, 'smoke', o.smoke || ['#1a1424', '#3a2a4a'], 2.5, 0.6);
    return a;
  }
  function teleport(a, x, y) {
    const z = G.zone;
    if (!World.passable(z, x, y, a.z)) return false;
    Render.burst(a.x, a.y, a.z + 0.7, 10, 'ce', ['#8ad0ff', '#fff'], 2, 0.4);
    a.ghosts.push({ x: a.x, y: a.y, z: a.z, pose: Object.assign({}, a.pose), f: a.facing, life: 1, col: '#8ad0ff' });
    a.x = x; a.y = y; Sound.play('teleport');
    Render.burst(x, y, a.z + 0.7, 10, 'ce', ['#8ad0ff', '#fff'], 2, 0.4);
    return true;
  }
  function behind(a, t, d = 0.9) { const ang = Math.atan2(t.y - a.y, t.x - a.x); return [t.x + Math.cos(ang) * d, t.y + Math.sin(ang) * d]; }
  function buff(a, k, t, col) { a.buffs[k] = t; Render.ring(a.x, a.y, a.z + 0.2, 0.2, 1.2, col || '#fff', 0.4); }
  // drawing helpers
  function orb(x, y, z, r, col, core = '#fff', glow = true) {
    const [sx, sy] = P(x, y, z), gg = g();
    if (glow) { gg.globalAlpha = 0.35; pxEllipse(gg, sx, sy, r * 1.8, r * 1.8, col); gg.globalAlpha = 1; }
    pxEllipse(gg, sx, sy, r, r, col); pxEllipse(gg, sx - r * 0.25, sy - r * 0.25, r * 0.5, r * 0.5, core);
  }
  function segment(x0, y0, z0, x1, y1, z1, w, col) { const [a, b] = P(x0, y0, z0), [c, d] = P(x1, y1, z1); pxLine(g(), a, b, c, d, w, col); }
  function slashMark(x, y, z, ang, len, col, w = 1) { const dx = Math.cos(ang) * len / 2, dy = Math.sin(ang) * len / 2; segment(x - dx, y - dy, z + 0.3, x + dx, y + dy, z - 0.3, w, col); }

  // ---- the techniques ------------------------------------------------------------------
  // Ability: name, cost (CE), cd (s), cast (windup s), pose, range, run(a, t, px, py) at release.
  const TECHS = {
    limitless: {
      name: 'Boundless Orbit', user: 'Sora', col: '#5ab0ff', domain: 'void', guardDesc: 'Orbit Wall: blocking with CE turns every hit aside.',
      abilities: [
        { name: 'Inward Spiral', cost: 18, cd: 6, cast: 0.25, pose: 'cast', range: 6, desc: 'A vortex that drags enemies and debris into a point.', run(a, t, px, py) {
          Sound.play('blue');
          zoneFx({ x: px, y: py, dur: 2.2, owner: a, blue: true, tickT: 0, tick(dt, o) {
            o.tickT -= dt;
            for (const b of G.actors) if (Combat.opp(a, b) && b.alive && !b.boss) { const d = dist(o.x, o.y, b.x, b.y); if (d < 3.2) { const k = (1 - d / 3.2) * 16; b.vx += (o.x - b.x) / Math.max(0.3, d) * k * dt * 2; b.vy += (o.y - b.y) / Math.max(0.3, d) * k * dt * 2; if (b.state === 'move') { b.state = 'hit'; b.st = 0.3; } } }
            if (o.tickT <= 0) { o.tickT = 0.25; Combat.hitArea(a, o.x, o.y, 1.4, { dmg: base(a, 0.45), kb: 0, stun: 0.3, tech: true, color: ['#5ab0ff', '#fff'], props: true }); }
            if (rng() < 0.7) { const an = rng() * TAU; Render.parts.push({ x: o.x + Math.cos(an) * 2.5, y: o.y + Math.sin(an) * 2.5, z: rand(0.3, 1.5), vx: -Math.cos(an) * 6, vy: -Math.sin(an) * 6, vz: 0, life: 0.4, max: 0.4, col: pick(['#5ab0ff', '#8a8680', '#fff']), kind: 'spark', size: 1 }); }
          }, draw() { const k = Math.min(1, this.t * 4), r = 6 * k + Math.sin(this.t * 30) * 1; orb(this.x, this.y, 1, r, '#2a6fdf', '#bfe8ff'); const [sx, sy] = P(this.x, this.y, 1); for (let i = 0; i < 3; i++) pxRing(g(), sx, sy, r + 4 + i * 4 + (this.t * 20 % 4), (r + 4 + i * 4) * 0.5, '#5ab0ff'); } });
        } },
        { name: 'Outward Burst', cost: 22, cd: 7, cast: 0.35, pose: 'cast', range: 7, desc: 'A repelling blast that throws everything in its path.', run(a, t, px, py) {
          const ang = a.aim; Sound.play('red'); Render.shake(5, 0.3); Render.flash('#ff3a3a', 0.15);
          // Red into a Blue vortex fuses into Hollow Purple
          const blue = G.fx.find(f => f.blue && f.owner === a && Math.abs(angleDiff(ang, Math.atan2(f.y - a.y, f.x - a.x))) < 0.6 && dist(a.x, a.y, f.x, f.y) < 8);
          if (blue) { blue.t = blue.dur; Combat.popup(a, 'HOLLOW PURPLE', '#c070ff'); Sound.play('purple'); Combat.hitArea(a, blue.x, blue.y, 3, { dmg: base(a, 5), kb: 12, lift: 6, knockdown: true, hs: 'heavy', shake: 8, tech: true, color: ['#c070ff', '#fff'] }); Render.ring(blue.x, blue.y, 1, 0.3, 3.5, '#c070ff', 0.6, 3); Render.burst(blue.x, blue.y, 1, 40, 'spark', ['#c070ff', '#fff', '#7a3aff'], 9, 0.7); }
          lineHit(a, a.x, a.y, ang, 6, 1.1, { dmg: base(a, 2.6), kb: 14, lift: 4, knockdown: true, hs: 'heavy', shake: 5, color: ['#ff3a3a', '#fff'] });
          fx({ t: 0, update(dt) { this.t += dt; return this.t < 0.4; }, draw() { const k = this.t / 0.4; for (let i = 0; i < 6; i++) { const d = k * 6 * (i + 1) / 6; orb(a.x + Math.cos(ang) * d, a.y + Math.sin(ang) * d, 0.9, (1 - k) * (8 - i), '#ff2a2a', '#ffd0d0', i === 0); } } });
        } },
        { name: 'Blink', cost: 12, cd: 3, cast: 0.05, pose: 'cast', range: 8, desc: 'Teleport behind the target and strike.', run(a, t, px, py) {
          if (t) { const [x, y] = behind(a, t); if (teleport(a, x, y)) { a.aim = Math.atan2(t.y - a.y, t.x - a.x); Combat.faceAim(a); Combat.hit(a, t, { dmg: base(a, 1.6), kb: 6, stun: 0.6, hs: 'heavy', shake: 3, tech: true, color: ['#8ad0ff', '#fff'] }); Combat.setPose(a, 'palm', 40); } }
          else teleport(a, a.x + Math.cos(a.aim) * 4, a.y + Math.sin(a.aim) * 4);
        } },
        { name: 'Null Comet', cost: 70, cd: 30, cast: 1.0, pose: 'signHigh', range: 16, ult: true, desc: 'Spiral and Burst collide: a null mass that erases everything in a line.', charge(a, k) { const ang = a.aim + Math.PI / 2; orb(a.x + Math.cos(ang) * (1 - k) * 1.2, a.y + Math.sin(ang) * (1 - k) * 1.2, 1.4, 3, '#5ab0ff'); orb(a.x - Math.cos(ang) * (1 - k) * 1.2, a.y - Math.sin(ang) * (1 - k) * 1.2, 1.4, 3, '#ff3a3a'); }, run(a, t, px, py) {
          Sound.play('purple'); Render.shake(8, 0.6); Render.flash('#c070ff', 0.3); Render.zoomPunch(1.08);
          proj({ owner: a, x: a.x, y: a.y, z: 0.9, ang: a.aim, speed: 9, r: 1.3, life: 1.8, pierce: true, info: { dmg: base(a, 9), kb: 10, lift: 5, knockdown: true, hs: 'heavy', shake: 8, color: ['#c070ff', '#fff', '#3a0a6a'] },
            trail(p) { for (const pr of G.zone.props) if (pr.alive && pr.hp > 0 && dist(p.x, p.y, pr.x, pr.y) < 1.6) Combat.damageProp(pr, 9999); if (rng() < 0.9) Render.burst(p.x, p.y, p.z, 2, 'ce', ['#c070ff', '#7a3aff', '#fff'], 2, 0.5); if (rng() < 0.15) G.zone.decals.push({ x: p.x, y: p.y, r: 1.2, kind: 'scorch', t: 0 }); },
            draw() { const p = this, r = 14 + Math.sin(p.t * 40) * 2; orb(p.x, p.y, p.z, r, '#7a3aff', '#f4e8ff'); const [sx, sy] = P(p.x, p.y, p.z); pxRing(g(), sx, sy, r + 3, r + 3, '#c070ff', 2); },
            onEnd(p) { Render.ring(p.x, p.y, 1, 0.5, 3, '#c070ff', 0.5, 2); Sound.play('explode'); } });
        } },
      ],
      guard(b, a, info) { if (b.blocking && b.ce > 6) { b.ce -= 6; Combat.popup(b, 'ORBIT WALL', '#8ad0ff'); Render.ring(b.x, b.y, b.z + 0.8, 0.5, 0.9, '#8ad0ff', 0.25); Sound.play('block'); if (!info.tech && a.vx !== undefined) { a.vx *= -0.5; a.vy *= -0.5; } return true; } return false; },
    },
    shrine: {
      name: 'Butcher\'s Altar', user: 'Akuro', col: '#ff3a4a', domain: 'malevolent', guardDesc: 'Blocked projectiles are cut apart; attackers get a Far Cut.',
      abilities: [
        { name: 'Far Cut', cost: 12, cd: 1.6, cast: 0.12, pose: 'cast', range: 7, desc: 'An invisible slash at range.', run(a, t, px, py) {
          const x = t ? t.x : px, y = t ? t.y : py; Sound.play('slash');
          fx({ t: 0, update(dt) { this.t += dt; return this.t < 0.25; }, draw() { const k = 1 - this.t / 0.25; g().globalAlpha = k; for (let i = 0; i < 3; i++) slashMark(x + (i - 1) * 0.25, y, 0.9, a.aim + 0.9 + i * 0.25, 2.2, '#fff', 1); g().globalAlpha = 1; } });
          if (t) Combat.hit(a, t, { dmg: base(a, 1.8), kb: 3, stun: 0.35, hs: 'light', tech: true, color: ['#fff', '#ff3a4a'] });
          for (const p of G.zone.props) if (p.alive && p.hp > 0 && dist(x, y, p.x, p.y) < 1) Combat.damageProp(p, 60);
        } },
        { name: 'Measured Cut', cost: 20, cd: 5, cast: 0.18, pose: 'slash', range: 2.2, desc: 'A slash that adapts to the target: deals a share of its max HP.', run(a, t) {
          Sound.play('slash'); Sound.play('hitHeavy');
          const tgt = t && dist(a.x, a.y, t.x, t.y) < 2.6 ? t : null;
          fx({ t: 0, x: tgt ? tgt.x : a.x + Math.cos(a.aim), y: tgt ? tgt.y : a.y + Math.sin(a.aim), update(dt) { this.t += dt; return this.t < 0.3; }, draw() { const k = 1 - this.t / 0.3; g().globalAlpha = k; slashMark(this.x, this.y, 0.9, 0.8, 3, '#fff', 2); slashMark(this.x, this.y, 0.9, -0.8, 3, '#ff3a4a', 2); g().globalAlpha = 1; } });
          if (tgt) Combat.hit(a, tgt, { dmg: base(a, 1.5) + Math.min(tgt.maxHp * 0.08, base(a, 6)), kb: 7, stun: 0.7, hs: 'heavy', shake: 4, pierce: true, tech: true, color: ['#fff', '#ff3a4a'] });
        } },
        { name: 'Ground Lattice', cost: 24, cd: 8, cast: 0.3, pose: 'stomp', range: 0, desc: 'Slashes radiate through the ground around you.', run(a) {
          Sound.play('slash'); Sound.play('crumble'); Render.shake(5);
          Combat.hitArea(a, a.x, a.y, 3, { dmg: base(a, 2), kb: 8, lift: 3, knockdown: true, hs: 'heavy', shake: 5, tech: true, color: ['#fff', '#ff3a4a'] });
          Combat.crater(a.x, a.y, 2.2); Render.burst(a.x, a.y, 0.1, 26, 'debris', ['#8a8680', '#6a5e4e', '#ff3a4a'], 7, 1);
          fx({ t: 0, update(dt) { this.t += dt; return this.t < 0.4; }, draw() { const k = Math.min(1, this.t / 0.15); g().globalAlpha = 1 - this.t / 0.4; for (let i = 0; i < 8; i++) { const an = i / 8 * TAU; segment(a.x, a.y, 0, a.x + Math.cos(an) * 3 * k, a.y + Math.sin(an) * 3 * k, 0, 1, '#fff'); } g().globalAlpha = 1; } });
        } },
        { name: 'Pyre Arrow', cost: 75, cd: 32, cast: 0.9, pose: 'signHigh', range: 12, ult: true, desc: 'A flaming arrow that detonates into an inferno.', charge(a, k) { const [sx, sy] = P(a.x + Math.cos(a.aim) * 0.4, a.y + Math.sin(a.aim) * 0.4, 1.2); pxLine(g(), sx - 8 * k, sy, sx + 8 * k, sy, 2, '#ffd24a'); pxEllipse(g(), sx, sy, 2 + k * 3, 2 + k * 3, '#ff7a2a'); }, run(a) {
          Sound.play('fire');
          proj({ owner: a, x: a.x, y: a.y, z: 1, ang: a.aim, speed: 15, r: 0.5, life: 0.9, info: { dmg: base(a, 3), kb: 6, hs: 'heavy', status: { burn: 4 } },
            draw() { const p = this; segment(p.x - Math.cos(a.aim) * 1.2, p.y - Math.sin(a.aim) * 1.2, p.z, p.x, p.y, p.z, 3, '#ffd24a'); orb(p.x, p.y, p.z, 3, '#ff7a2a', '#fff4c0'); },
            trail(p) { Render.burst(p.x, p.y, p.z, 2, 'ember', ['#ffd24a', '#f07a2a', '#c0392b'], 1.5, 0.5); },
            onEnd(p) { Sound.play('explode'); Render.shake(10, 0.6); Render.flash('#ff7a2a', 0.35); Combat.hitArea(a, p.x, p.y, 3.5, { dmg: base(a, 8), kb: 12, lift: 6, knockdown: true, hs: 'heavy', shake: 8, tech: true, status: { burn: 5 }, color: ['#ffd24a', '#fff', '#f07a2a'] }); Render.burst(p.x, p.y, 0.5, 60, 'ember', ['#ffd24a', '#f07a2a', '#c0392b', '#fff4c0'], 8, 1.2); Render.ring(p.x, p.y, 0.3, 0.5, 4, '#ff7a2a', 0.6, 3); G.zone.decals.push({ x: p.x, y: p.y, r: 3, kind: 'scorch', t: 0 }); fireField(a, p.x, p.y, 2.2, 3); } });
        } },
      ],
      guard(b, a, info) { if (b.blocking && info.tech && info.from) { Combat.popup(b, 'CUT', '#ff3a4a'); Sound.play('slash'); if (a && a.alive && a.team && dist(a.x, a.y, b.x, b.y) < 7) Combat.hit(b, a, { dmg: base(b, 1), kb: 2, tech: true }); return true; } return false; },
    },
    tenshadows: {
      name: 'Shade Kennel', user: 'Noa', col: '#8a7aff', domain: 'chimera', guardDesc: 'Shadow step: dodges sink into shadow for longer invulnerability.',
      abilities: [
        { name: 'Shade Hounds', cost: 20, cd: 14, cast: 0.4, pose: 'summon', range: 0, desc: 'Two shadow wolves hunt beside you.', run(a) {
          Sound.play('howl'); Sound.play('shadow');
          for (const [col, eye, s] of [['#1a1a24', '#f4f0e0', 1], ['#e8e4ee', '#c0392b', -1]]) summon(a, null, a.x + Math.cos(a.aim + s) * 1, a.y + Math.sin(a.aim + s) * 1, { draw: 'dog', col, eye, life: 14, speed: 7, dmgK: 0.7, hp: 80 + a.level * 10, move: mv({ t: [0.12, 0.1, 0.25], dmg: 1, reach: 1.2, lunge: 9, kb: 4 }) });
        } },
        { name: 'Storm Kite', cost: 18, cd: 6, cast: 0.3, pose: 'summon', range: 8, desc: 'A great shadow kite swoops through the target, shocking all in its path.', run(a, t, px, py) {
          const x0 = a.x - Math.cos(a.aim) * 3, y0 = a.y - Math.sin(a.aim) * 3, ang = Math.atan2((t ? t.y : py) - y0, (t ? t.x : px) - x0);
          Sound.play('shadow');
          fx({ t: 0, x: x0, y: y0, update(dt) { this.t += dt; this.x += Math.cos(ang) * 16 * dt; this.y += Math.sin(ang) * 16 * dt; if (!this.hitDone && this.t > 0.15) { this.hitDone = true; Sound.play('beam'); lineHit(a, x0, y0, ang, 11, 0.8, { dmg: base(a, 1.8), kb: 4, stun: 0.9, hs: 'heavy', status: { slow: 2 }, color: ['#ffe94a', '#fff'] }); } if (rng() < 0.6) Render.burst(this.x, this.y, 1.6, 1, 'spark', ['#ffe94a', '#fff'], 2, 0.2); return this.t < 0.75; },
            draw() { const [sx, sy] = P(this.x, this.y, 1.8), f = Math.cos(ang) - Math.sin(ang) > 0 ? 1 : -1, w = Math.sin(this.t * 30) * 4; pxPoly(g(), [sx - 10 * f, sy - 2 - w, sx, sy, sx - 10 * f, sy + 3], '#1a1424'); pxPoly(g(), [sx + 2 * f, sy - 4 - w, sx + 12 * f, sy - 1, sx + 2 * f, sy + 2], '#1a1424'); pxEllipse(g(), sx, sy, 4, 3, '#2a2034'); g().fillStyle = '#ffe94a'; g().fillRect(sx + 2 * f, sy - 1, 1, 1); pxBolt(g(), sx, sy + 3, sx + rand(-4, 4), sy + 12, '#ffe94a', 1, 3, Math.floor(this.t * 30)); } });
        } },
        { name: 'Shade Serpent', cost: 14, cd: 5, cast: 0.15, pose: 'summon', range: 7, desc: 'A shadow serpent lashes the target, pulls it in and binds it.', run(a, t, px, py) {
          proj({ owner: a, x: a.x, y: a.y, z: 0.6, ang: t ? Math.atan2(t.y - a.y, t.x - a.x) : a.aim, speed: 18, r: 0.35, life: 0.45, info: { dmg: base(a, 0.8), kb: 0, stun: 1.0, status: { stop: 0.6 } },
            draw() { const p = this; segment(a.x, a.y, 0.6, p.x, p.y, p.z, 2, '#e86a8a'); orb(p.x, p.y, p.z, 2, '#e86a8a', '#f4c0d0', false); },
            onHit(b) { if (!b.boss) { const ang = Math.atan2(a.y - b.y, a.x - b.x); b.vx = Math.cos(ang) * 14; b.vy = Math.sin(ang) * 14; b.state = 'hit'; b.st = 0.6; } } });
          Sound.play('summon');
        } },
        { name: 'Tide Boar', cost: 60, cd: 28, cast: 0.6, pose: 'signHigh', range: 7, ult: true, desc: 'A shadow boar crashes down and floods the area.', run(a, t, px, py) {
          const x = t ? t.x : px, y = t ? t.y : py; Sound.play('shadow');
          fx({ t: 0, update(dt) { this.t += dt; if (!this.hit && this.t > 0.45) { this.hit = true; Sound.play('slam'); Sound.play('water'); Render.shake(9, 0.6); Combat.hitArea(a, x, y, 4, { dmg: base(a, 6), kb: 12, lift: 4, knockdown: true, hs: 'heavy', shake: 8, tech: true, status: { slow: 4 }, color: ['#5ab0ff', '#fff', '#2a6fb5'] }); Render.burst(x, y, 0.3, 50, 'spark', ['#5ab0ff', '#8ad0ff', '#fff'], 8, 0.9); Render.ring(x, y, 0, 0.5, 4.5, '#8ad0ff', 0.7, 3); G.zone.decals.push({ x, y, r: 3.5, kind: 'puddle', t: 0 }); } return this.t < 1.1; },
            draw() { const k = Math.min(1, this.t / 0.45), [sx, sy] = P(x, y, (1 - k) * 8 + 1.2); if (this.t < 0.7) { pxEllipse(g(), sx, sy, 22, 16, '#14101c'); pxEllipse(g(), sx - 4, sy - 4, 16, 11, '#2a2238'); pxLine(g(), sx + 18, sy, sx + 22, sy + 14, 4, '#2a2238'); g().fillStyle = '#f4f0e0'; g().fillRect(sx + 12, sy - 4, 2, 2); } const [gx, gy] = P(x, y, 0); g().globalAlpha = 0.5; pxEllipse(g(), gx, gy, 22 * k * 3, 11 * k * 3, '#14101c'); g().globalAlpha = 1; } });
        } },
      ],
      guard() { return false; },
    },
    flames: {
      name: 'Cinder Calamity', user: 'Kazan', col: '#ff7a2a', domain: 'coffin', guardDesc: 'Heat aura: whatever strikes your guard catches fire.',
      abilities: [
        { name: 'Spark Beetles', cost: 16, cd: 5, cast: 0.25, pose: 'cast', range: 9, desc: 'Burning beetles home in and burst.', run(a) {
          Sound.play('fire');
          for (let i = 0; i < 5; i++) proj({ owner: a, x: a.x, y: a.y, z: 1.1, ang: a.aim + (i - 2) * 0.45, speed: 7, r: 0.3, life: 2.2, homing: 5, info: { dmg: base(a, 0.8), kb: 2, status: { burn: 2 } },
            draw() { const [sx, sy] = P(this.x, this.y, this.z); g().fillStyle = '#2a1a0a'; g().fillRect(sx - 2, sy - 1, 4, 3); g().fillStyle = Math.floor(this.t * 20) % 2 ? '#ffd24a' : '#ff7a2a'; g().fillRect(sx - 1, sy, 2, 1); g().fillStyle = '#fff4c0'; g().fillRect(sx - 3 + (Math.floor(this.t * 30) % 2) * 5, sy - 2, 1, 1); },
            trail(p) { if (rng() < 0.4) Render.burst(p.x, p.y, p.z, 1, 'ember', ['#ff7a2a', '#ffd24a'], 0.5, 0.4); },
            onEnd(p) { Render.burst(p.x, p.y, p.z, 8, 'ember', ['#ffd24a', '#ff7a2a'], 3, 0.4); } });
        } },
        { name: 'Fault Vent', cost: 22, cd: 7, cast: 0.25, pose: 'palm', range: 8, desc: 'A volcano erupts under the target after a short warning.', run(a, t, px, py) {
          const x = t ? t.x : px, y = t ? t.y : py;
          area(a, x, y, 1.8, { dmg: base(a, 2.8), kb: 4, launch: true, hs: 'heavy', shake: 5, status: { burn: 3 }, color: ['#ffd24a', '#ff7a2a', '#fff'] }, 0.45, '#ff7a2a', () => { Sound.play('explode'); Render.burst(x, y, 0.2, 40, 'ember', ['#ffd24a', '#f07a2a', '#c0392b'], 7, 1.1); Render.burst(x, y, 0.2, 14, 'debris', ['#3a2a28', '#5a3a2a'], 6, 1); G.zone.decals.push({ x, y, r: 1.4, kind: 'scorch', t: 0 }); fx({ t: 0, update(dt) { this.t += dt; return this.t < 0.5; }, draw() { const [sx, sy] = P(x, y, 0), h = Math.sin(this.t / 0.5 * Math.PI) * 30; pxPoly(g(), [sx - 12, sy, sx + 12, sy, sx + 4, sy - h, sx - 4, sy - h], '#4a2a20'); pxPoly(g(), [sx - 5, sy - h, sx + 5, sy - h, sx + 2, sy - h - 20, sx - 2, sy - h - 20], '#ffd24a'); } }); });
        } },
        { name: 'Flame Stream', cost: 26, cd: 9, cast: 0.15, pose: 'palm', range: 6, channel: 1.2, desc: 'Channel a torrent of fire.', run(a) {
          Sound.play('fire');
          zoneFx({ owner: a, dur: 1.2, tt: 0, tick(dt, o) { o.tt -= dt; a.vx *= 0.5; a.vy *= 0.5; if (o.tt <= 0) { o.tt = 0.1; lineHit(a, a.x, a.y, a.aim, 6, 0.8, { dmg: base(a, 0.35), kb: 1.5, stun: 0.2, status: { burn: 3 }, color: ['#ffd24a', '#ff7a2a'] }); if (rng() < 0.4) Sound.play('fire'); } for (let i = 0; i < 4; i++) { const d = rng() * 6; Render.parts.push({ x: a.x + Math.cos(a.aim) * d + rand(-0.3, 0.3), y: a.y + Math.sin(a.aim) * d + rand(-0.3, 0.3), z: 0.9 + rand(-0.2, 0.4), vx: Math.cos(a.aim) * 6, vy: Math.sin(a.aim) * 6, vz: 1, life: 0.3, max: 0.3, col: pick(['#ffd24a', '#ff7a2a', '#fff4c0', '#c0392b']), kind: 'ember', size: 2 }); } },
            draw() { for (let i = 0; i < 8; i++) { const d = (i + 0.5) * 0.75; orb(a.x + Math.cos(a.aim) * d, a.y + Math.sin(a.aim) * d, 0.9, 3 + i * 0.6 + Math.sin(this.t * 40 + i) * 1.2, i % 2 ? '#ff7a2a' : '#ffd24a', '#fff4c0', false); } } });
        } },
        { name: 'Falling Peak', cost: 70, cd: 35, cast: 0.8, pose: 'signHigh', range: 9, ult: true, desc: 'Call down a burning mountain.', run(a, t, px, py) {
          const x = t ? t.x : px, y = t ? t.y : py; Sound.play('fire');
          fx({ t: 0, update(dt) { this.t += dt; if (!this.hit && this.t > 1.1) { this.hit = true; Sound.play('explode'); Sound.play('slam'); Render.shake(12, 0.8); Render.flash('#ffd24a', 0.4); Combat.hitArea(a, x, y, 4, { dmg: base(a, 10), kb: 14, lift: 8, knockdown: true, hs: 'heavy', shake: 10, status: { burn: 6 }, tech: true, color: ['#ffd24a', '#ff7a2a', '#fff'] }); Render.burst(x, y, 0.5, 80, 'ember', ['#ffd24a', '#f07a2a', '#c0392b', '#fff4c0'], 9, 1.4); Render.burst(x, y, 0.5, 30, 'debris', ['#3a2a28', '#5a3a2a', '#2a1a18'], 8, 1.4); Render.ring(x, y, 0.2, 0.5, 5, '#ff7a2a', 0.7, 3); Combat.crater(x, y, 3.2); fireField(a, x, y, 3, 4); } return this.t < 1.4; },
            draw() { const k = Math.min(1, this.t / 1.1); const [gx, gy] = P(x, y, 0); g().globalAlpha = 0.3 + k * 0.4; pxEllipse(g(), gx, gy, 60 * k, 30 * k, '#1a0a08'); g().globalAlpha = 1; if (this.t < 1.1) { const [sx, sy] = P(x - (1 - k) * 6, y - (1 - k) * 6, (1 - k) * 16); pxEllipse(g(), sx, sy, 22, 20, '#2a1a18'); pxEllipse(g(), sx, sy, 20, 18, '#6a3a28'); pxEllipse(g(), sx + 4, sy + 4, 12, 10, '#ff7a2a'); pxEllipse(g(), sx + 6, sy + 6, 6, 5, '#ffd24a'); } } });
        } },
      ],
      guard(b, a, info) { if (b.blocking && !info.tech && a && a.status) Combat.applyStatus(a, 'burn', 3, b); return false; },
    },
    idle: {
      name: 'Flesh Sculpting', user: 'Nuru', col: '#9ad0ff', domain: 'perfection', guardDesc: 'Soul shape: blocking reshapes your body to soften blows.',
      abilities: [
        { name: 'Molded Thralls', cost: 20, cd: 14, cast: 0.4, pose: 'summon', range: 0, desc: 'Two molded husks fight for you.', run(a) { Sound.play('soul'); for (let i = 0; i < 2; i++) summon(a, 'transfigured', a.x + Math.cos(a.aim + (i ? 1 : -1)), a.y + Math.sin(a.aim + (i ? 1 : -1)), { draw: 'transfigured', life: 12, hp: 60 + a.level * 6, dmgK: 0.6, smoke: ['#9ad0ff', '#c8a8ff'] }); } },
        { name: 'Core Touch', cost: 16, cd: 5, cast: 0.15, pose: 'grab', range: 2, desc: 'Touch the soul itself: ignores guard and defence.', run(a, t) {
          Sound.play('soul');
          const tgt = t && dist(a.x, a.y, t.x, t.y) < 2.2 ? t : null;
          fx({ t: 0, update(dt) { this.t += dt; return this.t < 0.35; }, draw() { const tx = tgt ? tgt.x : a.x + Math.cos(a.aim) * 1.8, ty = tgt ? tgt.y : a.y + Math.sin(a.aim) * 1.8, k = Math.min(1, this.t / 0.1); segment(a.x, a.y, 1, lerp(a.x, tx, k), lerp(a.y, ty, k), 1, 2, '#9ad0ff'); const [sx, sy] = P(lerp(a.x, tx, k), lerp(a.y, ty, k), 1); for (let i = 0; i < 5; i++) pxLine(g(), sx, sy, sx + Math.cos(i * 1.2) * 4, sy + Math.sin(i * 1.2) * 4, 1, '#c8a8ff'); } });
          if (tgt) Combat.hit(a, tgt, { dmg: base(a, 2.5), kb: 3, stun: 0.6, noBlock: true, pierce: true, tech: true, status: { soul: 3 }, color: ['#9ad0ff', '#c8a8ff', '#fff'] });
        } },
        { name: 'Shaped Arm', cost: 18, cd: 12, cast: 0.3, pose: 'charge', range: 0, desc: 'Your arm becomes a blade: longer, harder strikes for 8 s.', run(a) { Sound.play('soul'); buff(a, 'blade', 8, '#9ad0ff'); Combat.popup(a, 'BLADE ARM', '#9ad0ff'); } },
        { name: 'Thorn Bloom', cost: 55, cd: 26, cast: 0.5, pose: 'charge', range: 0, ult: true, desc: 'Spikes burst from your body in every direction.', run(a) {
          Sound.play('soul'); Sound.play('slam'); Render.shake(8, 0.4);
          Combat.hitArea(a, a.x, a.y, 3.5, { dmg: base(a, 6), kb: 11, lift: 5, knockdown: true, hs: 'heavy', shake: 7, status: { soul: 4 }, tech: true, color: ['#9ad0ff', '#c8a8ff', '#fff'] });
          fx({ t: 0, update(dt) { this.t += dt; return this.t < 0.5; }, draw() { const k = Math.min(1, this.t / 0.12), fade = 1 - this.t / 0.5; g().globalAlpha = fade; for (let i = 0; i < 14; i++) { const an = i / 14 * TAU; segment(a.x, a.y, 0.9, a.x + Math.cos(an) * 3.5 * k, a.y + Math.sin(an) * 3.5 * k, 0.4 + (i % 3) * 0.4, 2, i % 2 ? '#c8c0d8' : '#9ad0ff'); } g().globalAlpha = 1; } });
        } },
      ],
      guard(b) { if (b.blocking) { b.buffs.soulshape = 0.05; } return false; },
    },
    blood: {
      name: 'Crimson Craft', user: 'Akane', col: '#c0213a', domain: 'crimson', guardDesc: 'Blood shield: blocks without knockback, at half the stamina.',
      abilities: [
        { name: 'Red Needle', cost: 20, cd: 6, cast: 0.5, pose: 'clap', range: 10, desc: 'Compressed blood fired at supersonic speed.', charge(a, k) { orb(a.x + Math.cos(a.aim) * 0.4, a.y + Math.sin(a.aim) * 0.4, 1, 1 + k * 3, '#c0213a', '#ff8a9a'); }, run(a) {
          Sound.play('beam'); Sound.play('blood'); Render.shake(3);
          lineHit(a, a.x, a.y, a.aim, 10, 0.45, { dmg: base(a, 3), kb: 6, stun: 0.5, hs: 'heavy', pierce: true, status: { bleed: 4 }, color: ['#c0213a', '#ff8a9a', '#fff'] });
          fx({ t: 0, update(dt) { this.t += dt; return this.t < 0.25; }, draw() { g().globalAlpha = 1 - this.t / 0.25; segment(a.x, a.y, 1, a.x + Math.cos(a.aim) * 10, a.y + Math.sin(a.aim) * 10, 1, 3, '#c0213a'); segment(a.x, a.y, 1, a.x + Math.cos(a.aim) * 10, a.y + Math.sin(a.aim) * 10, 1, 1, '#ffd0d8'); g().globalAlpha = 1; } });
        } },
        { name: 'Scatter Bloom', cost: 22, cd: 8, cast: 0.45, pose: 'sign', range: 6, desc: 'Blood orbs gather, then burst outward as shrapnel.', run(a) {
          Sound.play('blood');
          for (let i = 0; i < 8; i++) proj({ owner: a, x: a.x + Math.cos(i / 8 * TAU) * 0.8, y: a.y + Math.sin(i / 8 * TAU) * 0.8, z: 1, ang: i / 8 * TAU, speed: 9, r: 0.3, life: 0.7, info: { dmg: base(a, 1), kb: 4, status: { bleed: 3 } }, draw() { orb(this.x, this.y, this.z, 2, '#c0213a', '#ff8a9a', false); }, trail(p) { if (rng() < 0.3) Render.burst(p.x, p.y, p.z, 1, 'blood', '#a01a2a', 1, 0.4); } });
        } },
        { name: 'Heart Surge', cost: 15, cd: 14, cast: 0.2, pose: 'charge', range: 0, desc: 'Boost your blood: +30% damage and speed for 8 s, at a cost of HP.', run(a) { a.hp = Math.max(1, a.hp - a.maxHp * 0.08); buff(a, 'redscale', 8, '#c0213a'); buff(a, 'speed', 8, '#c0213a'); a.ghostCol = '#c0213a'; Combat.popup(a, 'RED SCALE', '#ff5a6a'); Sound.play('blood'); } },
        { name: 'Red Hail', cost: 60, cd: 28, cast: 0.6, pose: 'signHigh', range: 8, ult: true, desc: 'Hardened blood spears rain on the area.', run(a, t, px, py) {
          const x = t ? t.x : px, y = t ? t.y : py; Sound.play('blood');
          for (let i = 0; i < 10; i++) { const ox = x + rand(-2.5, 2.5), oy = y + rand(-2.5, 2.5); Combat.setTimeoutStep(a, 0.1 + i * 0.08, () => { area(a, ox, oy, 1.1, { dmg: base(a, 1.7), kb: 4, stun: 0.5, hs: 'heavy', status: { bleed: 3 }, color: ['#c0213a', '#fff'] }, 0.25, '#c0213a', () => { Sound.play('hit'); Render.burst(ox, oy, 0.2, 8, 'blood', ['#a01a2a', '#c0213a'], 4, 0.7); }); fx({ t: 0, update(dt) { this.t += dt; return this.t < 0.35; }, draw() { const k = Math.min(1, this.t / 0.25); segment(ox, oy, (1 - k) * 8 + 1.2, ox, oy, (1 - k) * 8, 2, '#c0213a'); } }); }); }
        } },
      ],
      guard(b, a, info) { if (b.blocking) { b.stamina += tune.blockStamina * 0.5; b.vx = 0; b.vy = 0; } return false; },
    },
    boogie: {
      name: 'Swap Seal', user: 'Goro', col: '#e8b84a', domain: 'brotherhood', guardDesc: 'A seal on the block swaps you behind the attacker (every 3 s).',
      abilities: [
        { name: 'Seal Swap', cost: 10, cd: 2.5, cast: 0.08, pose: 'clap', range: 9, desc: 'Stamp a seal on the target and trade places. It is left dizzy.', run(a, t) {
          Sound.play('clap');
          if (!t) return;
          const ax = a.x, ay = a.y; teleport(a, t.x, t.y); t.x = ax; t.y = ay;
          Combat.applyStatus(t, 'dizzy', 1); Combat.stagger(t, t.boss ? 0.3 : 0.9); a.aim = Math.atan2(t.y - a.y, t.x - a.x); Combat.faceAim(a); Combat.popup(t, 'SWAP', '#e8b84a');
        } },
        { name: 'Rock Toss', cost: 8, cd: 2, cast: 0.15, pose: 'throw', range: 9, desc: 'Throw a sealed stone. Seal Swap while it flies to trade places with it.', run(a) {
          Sound.play('throw');
          const p = proj({ owner: a, x: a.x, y: a.y, z: 1, ang: a.aim, speed: 13, r: 0.25, life: 0.8, info: { dmg: base(a, 1), kb: 4, stun: 0.5 }, draw() { const [sx, sy] = P(this.x, this.y, this.z); pxEllipse(g(), sx, sy, 2, 2, '#7a7670'); g().fillStyle = '#9a968e'; g().fillRect(sx - 1, sy - 1, 1, 1); } });
          a.rock = p;
        } },
        { name: 'Feint Seal', cost: 10, cd: 4, cast: 0.08, pose: 'clap', range: 0, desc: 'A seal with no swap: every nearby enemy flinches, exposed.', run(a) { Sound.play('clap'); Render.ring(a.x, a.y, 1, 0.2, 5, '#e8b84a', 0.3); for (const b of Combat.enemiesOf(a)) if (dist(a.x, a.y, b.x, b.y) < 5) { Combat.stagger(b, b.boss ? 0.25 : 0.5); Combat.applyStatus(b, 'marked', 3); } } },
        { name: 'Partner Rush', cost: 50, cd: 24, cast: 0.2, pose: 'clap', range: 8, ult: true, desc: 'Seal after seal: swap around the field striking every enemy.', run(a) {
          const ts = Combat.enemiesOf(a).filter(b => b.state !== 'dead' && dist(a.x, a.y, b.x, b.y) < 8).slice(0, 6);
          ts.forEach((b, i) => Combat.setTimeoutStep(a, i * 0.16, () => { if (!b.alive) return; Sound.play('clap'); const [x, y] = behind(a, b, 0.8); teleport(a, x, y); a.aim = Math.atan2(b.y - a.y, b.x - a.x); Combat.faceAim(a); Combat.setPose(a, i % 2 ? 'hay' : 'cross', 50); Combat.hit(a, b, { dmg: base(a, 2.2), kb: 5, stun: 0.8, hs: 'heavy', shake: 4, tech: true, color: ['#e8b84a', '#fff'] }); }));
          Combat.setTimeoutStep(a, ts.length * 0.16 + 0.1, () => { Sound.play('clap'); Render.ring(a.x, a.y, 1, 0.2, 4, '#e8b84a', 0.4, 2); Combat.hitArea(a, a.x, a.y, 3, { dmg: base(a, 2), kb: 9, knockdown: true, hs: 'heavy', tech: true }); });
        } },
      ],
      guard(b, a, info) { if (b.blocking && !info.tech && a && a.alive && a.x !== undefined && !(b.cds.swapGuard > 0)) { b.cds.swapGuard = 3; Sound.play('clap'); const [x, y] = behind(a, a, -0.9); const ang = Math.atan2(a.y - b.y, a.x - b.x); teleport(b, a.x + Math.cos(ang) * 0.9, a.y + Math.sin(ang) * 0.9); b.aim = ang + Math.PI; Combat.faceAim(b); Combat.stagger(a, 0.5); return true; } return false; },
    },
    speech: {
      name: 'Binding Word', user: 'Itsuki', col: '#d8c8ff', domain: 'echoes', guardDesc: '"Hold": projectiles freeze in the air against your guard.',
      abilities: [
        { name: '"Halt"', cost: 18, cd: 7, cast: 0.2, pose: 'shout', range: 5, desc: 'Every enemy in front of you is frozen in place.', run(a) { Sound.play('speech', 1); speechWave(a, 'HALT', 5, 110); coneHit(a, a.aim, 5, 110, { dmg: base(a, 0.5), kb: 0, stun: 0.1, status: { stop: 1.8 }, noBlock: true }); for (const f of G.fx) if (f.isProj && f.team !== a.team && dist(a.x, a.y, f.x, f.y) < 6) f.stopped = 2; } },
        { name: '"Be Gone"', cost: 18, cd: 6, cast: 0.2, pose: 'shout', range: 0, desc: 'Everything around you is hurled away.', run(a) { Sound.play('speech', 0.8); speechWave(a, 'BE GONE', 3.5, 360); Combat.hitArea(a, a.x, a.y, 3.5, { dmg: base(a, 1.2), kb: 13, lift: 4, knockdown: true, hs: 'heavy', shake: 4, noBlock: true, tech: true }); } },
        { name: '"Kneel"', cost: 26, cd: 9, cast: 0.25, pose: 'shout', range: 7, desc: 'The target is crushed. Costs you a little health.', run(a, t) { Sound.play('speech', 0.6); speechWave(a, 'KNEEL', 7, 30); if (t) { Combat.hit(a, t, { dmg: base(a, 4), kb: 2, stun: 0.8, hs: 'heavy', shake: 6, noBlock: true, tech: true, color: ['#d8c8ff', '#fff'] }); Combat.crater(t.x, t.y, 1); Render.burst(t.x, t.y, 0.2, 14, 'debris', ['#8a8680', '#6a5e4e'], 4, 0.8); } if (a === G.player) Combat.hurt(a, Math.round(a.maxHp * 0.04), a, {}); } },
        { name: '"Shatter"', cost: 60, cd: 30, cast: 0.5, pose: 'shout', range: 7, ult: true, desc: 'A command that detonates everything before you. It costs you health.', run(a) { Sound.play('speech', 0.5); Sound.play('explode'); Render.flash('#d8c8ff', 0.3); speechWave(a, 'SHATTER', 7, 160); for (const b of Combat.enemiesOf(a)) if (dist(a.x, a.y, b.x, b.y) < 7 && Math.abs(angleDiff(a.aim, Math.atan2(b.y - a.y, b.x - a.x))) < 1.4) { Combat.hit(a, b, { dmg: base(a, 8), kb: 12, lift: 6, knockdown: true, hs: 'heavy', shake: 8, noBlock: true, tech: true, color: ['#ffd24a', '#fff', '#d8c8ff'] }); Render.burst(b.x, b.y, 0.8, 30, 'ember', ['#ffd24a', '#fff', '#f07a2a'], 6, 0.9); } if (a === G.player) Combat.hurt(a, Math.round(a.maxHp * 0.12), a, {}); } },
      ],
      guard(b, a, info) { if (b.blocking && info.tech && !info.from) return false; if (b.blocking && info.tech) { Combat.popup(b, 'HOLD', '#d8c8ff'); return true; } return false; },
    },
    strawdoll: {
      name: 'Pin Effigy', user: 'Hina', col: '#e8a84a', domain: 'nailgarden', guardDesc: 'Attackers who strike your guard get a nail in them.',
      abilities: [
        { name: 'Pin Volley', cost: 12, cd: 3, cast: 0.18, pose: 'throw', range: 8, desc: 'Throw nails that embed. Cast again while nails are in: they detonate.', run(a) {
          const nailed = Combat.enemiesOf(a).filter(b => b.status.nailed > 0 && dist(a.x, a.y, b.x, b.y) < 12);
          if (nailed.length) { Sound.play('resonance'); for (const b of nailed) { b.status.nailed = 0; Combat.hit(a, b, { dmg: base(a, 1.9), kb: 5, stun: 0.5, hs: 'heavy', tech: true, color: ['#e8a84a', '#fff'] }); Render.burst(b.x, b.y, 0.9, 14, 'ember', ['#e8a84a', '#fff'], 4, 0.5); } Combat.popup(a, 'HAIRPIN', '#e8a84a'); return; }
          Sound.play('nail');
          for (let i = -1; i <= 1; i++) proj({ owner: a, x: a.x, y: a.y, z: 1, ang: a.aim + i * 0.2, speed: 16, r: 0.2, life: 0.6, info: { dmg: base(a, 0.8), kb: 1.5, stun: 0.25, status: { nailed: 10 } }, draw() { segment(this.x - Math.cos(a.aim) * 0.35, this.y - Math.sin(a.aim) * 0.35, this.z, this.x, this.y, this.z, 1, '#c8c8d4'); } });
        } },
        { name: 'Echo Strike', cost: 22, cd: 8, cast: 0.35, pose: 'over', range: 14, desc: 'Strike the doll: every nailed enemy takes the blow, wherever it is.', run(a, t) {
          Sound.play('resonance'); Render.shake(4);
          const ts = Combat.enemiesOf(a).filter(b => b.status.nailed > 0 && dist(a.x, a.y, b.x, b.y) < 14);
          if (!ts.length && t) ts.push(t);
          for (const b of ts) { Combat.hit(a, b, { dmg: base(a, b.status.nailed > 0 ? 3 : 1.5), kb: 3, stun: 0.7, hs: 'heavy', pierce: true, noBlock: true, tech: true, color: ['#e8a84a', '#fff', '#c0392b'] }); Render.ring(b.x, b.y, 0.9, 0.1, 1.2, '#e8a84a', 0.3, 2); }
          fx({ t: 0, update(dt) { this.t += dt; return this.t < 0.5; }, draw() { const [sx, sy] = P(a.x + Math.cos(a.aim) * 0.6, a.y + Math.sin(a.aim) * 0.6, 0.3); pxEllipse(g(), sx, sy - 5, 3, 5, '#d8b870'); pxEllipse(g(), sx, sy - 12, 3, 3, '#e8c880'); pxLine(g(), sx, sy - 8, sx, sy - 16 + this.t * 10, 1, '#c8c8d4'); } });
        } },
        { name: 'Hammer Smash', cost: 14, cd: 4, cast: 0.2, pose: 'overW', range: 4, desc: 'Leap and smash with the hammer, driving in nails.', run(a, t) {
          if (t) { const ang = Math.atan2(t.y - a.y, t.x - a.x), d = Math.max(0, dist(a.x, a.y, t.x, t.y) - 0.8); a.vx = Math.cos(ang) * d * 5; a.vy = Math.sin(ang) * d * 5; a.vz = 6; }
          Combat.setPose(a, 'over', 30);
          Combat.setTimeoutStep(a, 0.22, () => { Sound.play('slam'); Render.shake(4); const x = a.x + Math.cos(a.aim) * 0.8, y = a.y + Math.sin(a.aim) * 0.8; Combat.hitArea(a, x, y, 1.6, { dmg: base(a, 2.4), kb: 6, knockdown: true, hs: 'heavy', shake: 4, tech: true, status: { nailed: 10 } }); Combat.crater(x, y, 1); Render.burst(x, y, 0.1, 12, 'debris', ['#8a8680', '#6a5e4e'], 4, 0.8); });
        } },
        { name: 'Full Echo', cost: 55, cd: 26, cast: 0.6, pose: 'overW', range: 12, ult: true, desc: 'Echoes through every enemy in sight; nailed ones take triple.', run(a) {
          Sound.play('resonance'); Sound.play('explode'); Render.flash('#e8a84a', 0.3); Render.shake(8, 0.5);
          for (const b of Combat.enemiesOf(a)) if (dist(a.x, a.y, b.x, b.y) < 12 && b.state !== 'dead') { const n = b.status.nailed > 0; Combat.hit(a, b, { dmg: base(a, n ? 9 : 5), kb: 6, stun: 1, knockdown: true, hs: 'heavy', shake: 6, pierce: true, noBlock: true, tech: true, color: ['#e8a84a', '#c0392b', '#fff'] }); Render.ring(b.x, b.y, 0.9, 0.1, 2, '#e8a84a', 0.4, 2); b.status.nailed = 0; }
        } },
      ],
      guard(b, a, info) { if (b.blocking && !info.tech && a && a.status) Combat.applyStatus(a, 'nailed', 8, b); return false; },
    },
    ratio: {
      name: 'Fault Line Method', user: 'Daisuke', col: '#e8d84a', domain: 'ledger', guardDesc: 'Blocking marks the attacker\'s weak point.',
      abilities: [
        { name: 'Fault Mark', cost: 10, cd: 4, cast: 0.12, pose: 'cast', range: 8, desc: 'Find the weak point: every hit on the target is critical for 8 s.', run(a, t) { if (!t) return; Combat.applyStatus(t, 'marked', 8); Sound.play('ui'); Combat.popup(t, '7:3', '#e8d84a'); } },
        { name: 'Collapse', cost: 24, cd: 9, cast: 0.3, pose: 'hayW', range: 0, desc: 'Strike the ground at its weak point; it shatters into shrapnel.', run(a) {
          Sound.play('slam'); Sound.play('crumble'); Render.shake(8, 0.5); Combat.setPose(a, 'over', 50);
          const x = a.x + Math.cos(a.aim) * 1, y = a.y + Math.sin(a.aim) * 1;
          Combat.hitArea(a, x, y, 3, { dmg: base(a, 2.5), kb: 9, lift: 5, knockdown: true, hs: 'heavy', shake: 6, tech: true, color: ['#e8d84a', '#fff'] });
          Combat.crater(x, y, 2.6); Render.burst(x, y, 0.1, 40, 'debris', ['#8a8680', '#6a5e4e', '#b8b0a0'], 8, 1.2);
          for (let i = 0; i < 6; i++) proj({ owner: a, x, y, z: 0.6, ang: i / 6 * TAU, speed: 8, r: 0.3, life: 0.5, info: { dmg: base(a, 0.8), kb: 3 }, draw() { const [sx, sy] = P(this.x, this.y, this.z); g().fillStyle = '#8a8680'; g().fillRect(sx - 1, sy - 1, 3, 3); } });
        } },
        { name: 'Second Wind', cost: 0, cd: 60, cast: 0.4, pose: 'charge', range: 0, desc: 'Drop all restraint: +50% damage for 15 s.', run(a) { buff(a, 'overtime', 15, '#e8d84a'); Combat.popup(a, 'OVERTIME', '#e8d84a'); Sound.play('ceBurst'); } },
        { name: 'Fault Execution', cost: 45, cd: 22, cast: 0.15, pose: 'slash', range: 8, ult: true, desc: 'Three precise strikes on the weak point.', run(a, t) {
          if (!t) return;
          for (let i = 0; i < 3; i++) Combat.setTimeoutStep(a, i * 0.18, () => { if (!t.alive) return; const [x, y] = behind(a, t, i % 2 ? 0.8 : -0.8); teleport(a, x, y); a.aim = Math.atan2(t.y - a.y, t.x - a.x); Combat.faceAim(a); Combat.setPose(a, i % 2 ? 'slash' : 'bslash', 50); Combat.hit(a, t, { dmg: base(a, t.marked ? 4.5 : 3), kb: i === 2 ? 12 : 2, stun: 0.8, knockdown: i === 2, hs: 'heavy', shake: 5, crit: true, tech: true, color: ['#e8d84a', '#fff'] }); Sound.play('slash'); });
        } },
      ],
      guard(b, a, info) { if (b.blocking && a && a.status) Combat.applyStatus(a, 'marked', 4); return false; },
    },
    csm: {
      name: 'Spirit Binding', user: 'Seishu', col: '#7a5aa8', domain: 'womb', guardDesc: 'A summoned curse takes hits meant for you.',
      abilities: [
        { name: 'Summon Curse', cost: 16, cd: 8, cast: 0.3, pose: 'summon', range: 0, desc: 'Release an absorbed curse to fight for you.', run(a) { Sound.play('summon'); const kinds = (a === G.player && Prog.save.absorbed.length) ? Prog.save.absorbed : ['grinner', 'crawler']; const k = pick(kinds); summon(a, k, a.x + Math.cos(a.aim), a.y + Math.sin(a.aim), { draw: ENEMIES[k].draw, life: 16, hp: ENEMIES[k].hp * 0.8 + a.level * 8, dmgK: 0.8, size: ENEMIES[k].size, fly: ENEMIES[k].fly, smoke: ['#3a1a4a', '#7a5aa8'] }); } },
        { name: 'Curse Swarm', cost: 18, cd: 10, cast: 0.3, pose: 'summon', range: 0, desc: 'Four gnat skulls swarm your enemies.', run(a) { Sound.play('summon'); for (let i = 0; i < 4; i++) summon(a, 'flyhead', a.x + Math.cos(i * 1.6), a.y + Math.sin(i * 1.6), { draw: 'flyhead', life: 10, hp: 30 + a.level * 4, dmgK: 0.4, fly: true, speed: 6 }); } },
        { name: 'Plated Serpent', cost: 26, cd: 12, cast: 0.35, pose: 'summon', range: 10, desc: 'A hard-scaled serpent curse charges through everything.', run(a) {
          Sound.play('summon'); Sound.play('roar');
          const ang = a.aim;
          fx({ t: 0, x: a.x, y: a.y, hitS: new Set(), update(dt) { this.t += dt; this.x += Math.cos(ang) * 14 * dt; this.y += Math.sin(ang) * 14 * dt; for (const b of Combat.enemiesOf(a)) if (!this.hitS.has(b.id) && dist(this.x, this.y, b.x, b.y) < 1 + b.size) { this.hitS.add(b.id); Combat.hit(a, b, { dmg: base(a, 2.5), kb: 9, lift: 4, knockdown: true, hs: 'heavy', shake: 4, tech: true }); } for (const p of G.zone.props) if (p.alive && p.hp > 0 && dist(this.x, this.y, p.x, p.y) < 1) Combat.damageProp(p, 999); return this.t < 0.8; },
            draw() { for (let i = 8; i >= 0; i--) { const x = this.x - Math.cos(ang) * i * 0.4, y = this.y - Math.sin(ang) * i * 0.4; orb(x, y, 1 + Math.sin(this.t * 20 - i) * 0.3, 5 - i * 0.3, ['#c0392b', '#e8b84a', '#4e9a54', '#2e6fbf', '#7a5aa8'][i % 5], '#fff', false); } } });
        } },
        { name: 'Spiral Crush', cost: 65, cd: 32, cast: 0.8, pose: 'signHigh', range: 10, ult: true, desc: 'Compress your summons into one spiralling blast.', run(a) {
          const n = (a.summons || []).filter(s => s.alive).length; for (const s of a.summons || []) if (s.alive) { Render.burst(s.x, s.y, 0.6, 10, 'ce', ['#7a5aa8', '#3a1a4a'], 3, 0.5); s.hp = 0; Combat.die(s, a); }
          Sound.play('purple'); Render.shake(9, 0.6); Render.flash('#7a5aa8', 0.3);
          lineHit(a, a.x, a.y, a.aim, 10, 1.6, { dmg: base(a, 7 + n * 1.5), kb: 12, lift: 4, knockdown: true, hs: 'heavy', shake: 8, color: ['#7a5aa8', '#fff', '#3a1a4a'] });
          fx({ t: 0, update(dt) { this.t += dt; return this.t < 0.6; }, draw() { const k = 1 - this.t / 0.6; for (let i = 0; i < 20; i++) { const d = i * 0.5, s = Math.sin(this.t * 30 + i) * 0.4; orb(a.x + Math.cos(a.aim) * d - Math.sin(a.aim) * s, a.y + Math.sin(a.aim) * d + Math.cos(a.aim) * s, 1, (8 - i * 0.2) * k, i % 2 ? '#7a5aa8' : '#3a1a4a', '#e8d8ff', false); } } });
        } },
      ],
      guard(b, a, info) { const s = (b.summons || []).find(x => x.alive && dist(x.x, x.y, b.x, b.y) < 4); if (b.blocking && s) { Combat.hurt(s, Math.round(info.dmg), a, {}); Combat.popup(b, 'SHIELD', '#7a5aa8'); return true; } return false; },
    },
    copy: {
      name: 'Echo Pact', user: 'Ren', col: '#e8e4f0', domain: 'mutuallove', guardDesc: 'Your guardian spirit shields you while you have CE.',
      abilities: [
        { name: 'Guardian Fist', cost: 18, cd: 5, cast: 0.25, pose: 'palm', range: 6, desc: 'The guardian spirit\'s huge arm smashes the target.', run(a, t, px, py) {
          const x = t ? t.x : px, y = t ? t.y : py; Sound.play('slam');
          fx({ t: 0, update(dt) { this.t += dt; if (!this.hit && this.t > 0.18) { this.hit = true; Render.shake(6); Combat.hitArea(a, x, y, 1.8, { dmg: base(a, 2.6), kb: 9, knockdown: true, hs: 'heavy', shake: 5, tech: true, color: ['#e8e4f0', '#fff'] }); Combat.crater(x, y, 1.2); Render.burst(x, y, 0.2, 16, 'debris', ['#8a8680', '#6a5e4e'], 5, 0.9); } return this.t < 0.5; }, draw() { const k = Math.min(1, this.t / 0.18), [sx, sy] = P(x, y, (1 - k) * 5 + 0.4); pxEllipse(g(), sx, sy, 9, 7, '#c8c0d8'); pxEllipse(g(), sx - 2, sy - 2, 6, 4, '#e8e4f0'); for (let i = 0; i < 4; i++) pxLine(g(), sx - 6 + i * 4, sy + 4, sx - 6 + i * 4, sy + 8, 2, '#c8c0d8'); } });
        } },
        { name: 'Echo: "Kneel"', cost: 24, cd: 9, cast: 0.25, pose: 'shout', range: 7, desc: 'Copied Binding Word, at no health cost.', run(a, t) { Sound.play('speech', 0.7); speechWave(a, 'KNEEL', 7, 30); if (t) Combat.hit(a, t, { dmg: base(a, 3.6), kb: 2, stun: 0.8, hs: 'heavy', shake: 5, noBlock: true, tech: true }); } },
        { name: 'Katana Wave', cost: 14, cd: 3, cast: 0.15, pose: 'slash', range: 9, desc: 'A cursed energy slash wave from your sword.', run(a) { Sound.play('blade'); proj({ owner: a, x: a.x, y: a.y, z: 0.9, ang: a.aim, speed: 14, r: 0.7, life: 0.7, pierce: true, info: { dmg: base(a, 1.8), kb: 5, stun: 0.4, color: ['#e8e4f0', '#fff'] }, draw() { const p = this, n = a.aim + Math.PI / 2; segment(p.x + Math.cos(n) * 0.8, p.y + Math.sin(n) * 0.8, p.z + 0.3, p.x - Math.cos(n) * 0.8, p.y - Math.sin(n) * 0.8, p.z - 0.3, 2, '#e8e4f0'); segment(p.x + Math.cos(n) * 0.6 - Math.cos(a.aim) * 0.2, p.y + Math.sin(n) * 0.6 - Math.sin(a.aim) * 0.2, p.z + 0.2, p.x - Math.cos(n) * 0.6 - Math.cos(a.aim) * 0.2, p.y - Math.sin(n) * 0.6 - Math.sin(a.aim) * 0.2, p.z - 0.2, 1, '#8ad0ff'); } }); } },
        { name: 'Devotion Beam', cost: 70, cd: 32, cast: 1.1, pose: 'signHigh', range: 12, ult: true, desc: 'The guardian spirit fires a beam of pure cursed energy.', charge(a, k) { const [sx, sy] = P(a.x - Math.cos(a.aim) * 1.2, a.y - Math.sin(a.aim) * 1.2, 2.4); pxEllipse(g(), sx, sy, 10 * k, 12 * k, '#c8c0d8'); g().fillStyle = '#1a1018'; g().fillRect(sx - 3, sy - 3, 2, 2); g().fillRect(sx + 2, sy - 3, 2, 2); }, run(a) {
          Sound.play('beam'); Sound.play('purple'); Render.shake(10, 0.8); Render.flash('#fff', 0.35);
          lineHit(a, a.x, a.y, a.aim, 12, 1.8, { dmg: base(a, 11), kb: 13, lift: 5, knockdown: true, hs: 'heavy', shake: 9, color: ['#fff', '#e8e4f0', '#8ad0ff'] });
          fx({ t: 0, update(dt) { this.t += dt; return this.t < 0.7; }, draw() { const w = 10 * (1 - this.t / 0.7); segment(a.x, a.y, 1.2, a.x + Math.cos(a.aim) * 12, a.y + Math.sin(a.aim) * 12, 1.2, Math.max(1, w | 0), '#e8e4f0'); segment(a.x, a.y, 1.2, a.x + Math.cos(a.aim) * 12, a.y + Math.sin(a.aim) * 12, 1.2, Math.max(1, (w / 2) | 0), '#fff'); } });
        } },
      ],
      guard(b, a, info) { if (b.blocking && b.ce > 10) { b.ce -= 10; Combat.popup(b, 'GUARDIAN', '#e8e4f0'); Sound.play('block'); return true; } return false; },
    },
    projection: {
      name: 'Frame Step', user: 'Shun', col: '#7aff9a', domain: 'timecell', guardDesc: 'Blocked attackers are frozen in a frame for 1 s.',
      abilities: [
        { name: 'Frame Dash', cost: 14, cd: 4, cast: 0.05, pose: 'dash', range: 6, desc: 'Move in frames: anyone you pass is frozen and struck.', run(a) {
          const ang = a.aim, sx0 = a.x, sy0 = a.y; let n = 0;
          for (let i = 1; i <= 6; i++) { const x = a.x + Math.cos(ang) * 1, y = a.y + Math.sin(ang) * 1; if (!World.passable(G.zone, x, y, a.z)) break; a.ghosts.push({ x: a.x, y: a.y, z: a.z, pose: Object.assign({}, a.pose), f: a.facing, life: 1, col: '#7aff9a' }); a.x = x; a.y = y; n++; }
          Sound.play('teleport');
          lineHit(a, sx0, sy0, ang, n + 0.5, 0.8, { dmg: base(a, 1.2), kb: 0, stun: 0.3, status: { frozen: 1.2 }, color: ['#7aff9a', '#fff'] });
        } },
        { name: 'Frame Strike', cost: 12, cd: 3, cast: 0.05, pose: 'jab', range: 4, desc: 'Appear in front of the target and punch it into a frozen frame.', run(a, t) { if (!t) return; const [x, y] = behind(a, t, -0.8); teleport(a, x, y); a.aim = Math.atan2(t.y - a.y, t.x - a.x); Combat.faceAim(a); Combat.hit(a, t, { dmg: base(a, 2), kb: 5, stun: 0.5, hs: 'heavy', status: { frozen: 0.8 }, tech: true, color: ['#7aff9a', '#fff'] }); } },
        { name: 'Acceleration', cost: 10, cd: 10, cast: 0.1, pose: 'charge', range: 0, desc: 'Build up frames: +50% speed for 6 s.', run(a) { buff(a, 'speed', 6, '#7aff9a'); a.ghostCol = '#7aff9a'; Combat.popup(a, 'ACCELERATE', '#7aff9a'); } },
        { name: 'Supersonic Smash', cost: 55, cd: 26, cast: 0.2, pose: 'dash', range: 8, ult: true, desc: 'Three supersonic dashes, then a shockwave.', run(a) {
          const ts = Combat.enemiesOf(a).filter(b => b.state !== 'dead' && dist(a.x, a.y, b.x, b.y) < 8).slice(0, 3);
          ts.forEach((b, i) => Combat.setTimeoutStep(a, i * 0.14, () => { if (!b.alive) return; const [x, y] = behind(a, b, -0.8); teleport(a, x, y); Combat.hit(a, b, { dmg: base(a, 2.2), kb: 3, stun: 0.6, status: { frozen: 0.6 }, hs: 'heavy', tech: true }); }));
          Combat.setTimeoutStep(a, ts.length * 0.14 + 0.1, () => { Sound.play('explode'); Render.ring(a.x, a.y, 0.5, 0.3, 4, '#7aff9a', 0.4, 3); Combat.hitArea(a, a.x, a.y, 3.5, { dmg: base(a, 5), kb: 12, knockdown: true, hs: 'heavy', shake: 8, tech: true }); });
        } },
      ],
      guard(b, a, info) { if (b.blocking && !info.tech && a && a.status) Combat.applyStatus(a, 'frozen', 1); return false; },
    },
    construction: {
      name: 'Matter Forge', user: 'Tsumugi', col: '#c8b8a8', domain: 'workshop', guardDesc: 'A constructed plate stops projectiles at your guard.',
      abilities: [
        { name: 'Construct Bullet', cost: 6, cd: 0.6, cast: 0.1, pose: 'cast', range: 10, desc: 'Build a bullet and fire it.', run(a, t) { Sound.play('hit', 2); proj({ owner: a, x: a.x, y: a.y, z: 1, ang: t ? Math.atan2(t.y - a.y, t.x - a.x) : a.aim, speed: 22, r: 0.2, life: 0.6, info: { dmg: base(a, 1.1), kb: 2, stun: 0.25 }, draw() { segment(this.x, this.y, this.z, this.x - this.vx * 0.02, this.y - this.vy * 0.02, this.z, 1, '#ffe9a0'); } }); } },
        { name: 'Construct Wall', cost: 14, cd: 8, cast: 0.2, pose: 'palm', range: 2, desc: 'Build a row of crates that block and can be smashed into enemies.', run(a) { Sound.play('summon'); const n = a.aim + Math.PI / 2; for (let i = -1; i <= 1; i++) { const x = Math.floor(a.x + Math.cos(a.aim) * 1.6 + Math.cos(n) * i), y = Math.floor(a.y + Math.sin(a.aim) * 1.6 + Math.sin(n) * i); if (World.free(G.zone, x, y)) { const p = makeProp('crate', x, y); Render.burst(p.x, p.y, 0.5, 6, 'smoke', '#c8b8a8', 2, 0.4); } } } },
        { name: 'Construct Spikes', cost: 18, cd: 6, cast: 0.25, pose: 'palm', range: 7, desc: 'Spikes burst from the ground under the target.', run(a, t, px, py) { const x = t ? t.x : px, y = t ? t.y : py; area(a, x, y, 1.4, { dmg: base(a, 2.2), kb: 2, launch: true, hs: 'heavy', color: ['#c8b8a8', '#fff'] }, 0.3, '#c8b8a8', () => { Sound.play('blade'); fx({ t: 0, update(dt) { this.t += dt; return this.t < 0.4; }, draw() { for (let i = 0; i < 6; i++) { const ox = x + Math.cos(i) * 0.6, oy = y + Math.sin(i) * 0.6; segment(ox, oy, 0, ox, oy, 1.4 * Math.min(1, this.t * 8), 2, '#c8b8a8'); } } }); }); } },
        { name: 'Blade Rain', cost: 55, cd: 26, cast: 0.5, pose: 'signHigh', range: 7, ult: true, desc: 'Constructed blades fall all around.', run(a) { for (let i = 0; i < 16; i++) { const ang = rng() * TAU, d = rng() * 4, x = a.x + Math.cos(ang) * d, y = a.y + Math.sin(ang) * d; Combat.setTimeoutStep(a, i * 0.08, () => { Sound.play('blade'); area(a, x, y, 0.9, { dmg: base(a, 1.4), kb: 3, stun: 0.4, hs: 'light' }, 0.2, '#c8b8a8'); fx({ t: 0, update(dt) { this.t += dt; return this.t < 0.3; }, draw() { const k = Math.min(1, this.t / 0.2); segment(x, y, (1 - k) * 6 + 0.8, x, y, (1 - k) * 6, 1, '#e8eef8'); } }); }); } } },
      ],
      guard(b, a, info) { if (b.blocking && info.tech) { Combat.popup(b, 'PLATE', '#c8b8a8'); return true; } return false; },
    },
    sky: {
      name: 'Heaven Fold', user: 'Mio', col: '#8ad0ff', domain: 'skyfall', guardDesc: 'Your guard bends the sky: knockback is cancelled.',
      abilities: [
        { name: 'Sky Fold', cost: 16, cd: 5, cast: 0.2, pose: 'grab', range: 7, desc: 'Grab the sky around the target and fold it: launched and slammed.', run(a, t) { if (!t) return; Sound.play('glass'); Combat.hit(a, t, { dmg: base(a, 1.2), kb: 0, launch: true, hs: 'heavy', tech: true, color: ['#8ad0ff', '#fff'] }); Combat.setTimeoutStep(a, 0.5, () => { if (t.alive) { t.vz = -18; t.knockdown = true; Combat.hit(a, t, { dmg: base(a, 1.4), kb: 2, knockdown: true, hs: 'heavy', shake: 4, tech: true }); } }); } },
        { name: 'Sky Wall', cost: 12, cd: 7, cast: 0.1, pose: 'palm', range: 0, desc: 'A wall of sky reflects projectiles for 3 s.', run(a) { buff(a, 'skywall', 3, '#8ad0ff'); Sound.play('glass'); } },
        { name: 'Glass Sky Break', cost: 22, cd: 8, cast: 0.3, pose: 'stomp', range: 0, desc: 'The sky shatters around you like glass.', run(a) { Sound.play('glass'); Sound.play('slam'); Combat.hitArea(a, a.x, a.y, 2.8, { dmg: base(a, 2.4), kb: 8, lift: 3, knockdown: true, hs: 'heavy', shake: 5, tech: true, color: ['#8ad0ff', '#fff'] }); Render.burst(a.x, a.y, 1, 30, 'shard', ['#8ad0ff', '#bfe8ff', '#fff'], 6, 1); } },
        { name: 'Sky Tilt', cost: 60, cd: 30, cast: 0.6, pose: 'signHigh', range: 0, ult: true, desc: 'Tilt the whole sky: a shockwave crushes everything nearby.', run(a) { Sound.play('glass'); Sound.play('explode'); Render.shake(12, 0.8); Render.flash('#8ad0ff', 0.35); Combat.hitArea(a, a.x, a.y, 8, { dmg: base(a, 6), kb: 12, lift: 5, knockdown: true, hs: 'heavy', shake: 9, tech: true, color: ['#8ad0ff', '#fff'] }); Render.ring(a.x, a.y, 0.5, 0.5, 8, '#8ad0ff', 0.7, 3); Render.burst(a.x, a.y, 2, 60, 'shard', ['#8ad0ff', '#bfe8ff', '#fff'], 9, 1.3); } },
      ],
      guard(b) { if (b.blocking) b.vx = b.vy = 0; return false; },
    },
    blackbird: {
      name: 'Crow Pact', user: 'Kurou', col: '#5a4a7a', domain: 'rookery', guardDesc: 'Crows peck at anyone who strikes your guard.',
      abilities: [
        { name: 'Crow Swarm', cost: 14, cd: 5, cast: 0.2, pose: 'cast', range: 9, desc: 'Five crows hunt down enemies.', run(a) { Sound.play('crow'); for (let i = 0; i < 5; i++) proj({ owner: a, x: a.x, y: a.y, z: 1.3, ang: a.aim + (i - 2) * 0.5, speed: 8, r: 0.3, life: 2.4, homing: 6, info: { dmg: base(a, 0.9), kb: 2, stun: 0.3 }, draw() { const [sx, sy] = P(this.x, this.y, this.z), w = Math.sin(this.t * 30) > 0; pxEllipse(g(), sx, sy, 3, 2, '#141018'); pxPoly(g(), [sx - 2, sy, sx - 5, sy - (w ? 5 : -2), sx + 2, sy], '#1a1420'); g().fillStyle = '#e8b84a'; g().fillRect(sx + 3, sy, 1, 1); } }); } },
        { name: 'Crow Dive', cost: 30, cd: 12, cast: 0.4, pose: 'cast', range: 10, desc: 'A crow sacrifices itself in a devastating dive.', run(a, t) { Sound.play('crow'); proj({ owner: a, x: a.x, y: a.y, z: 2.5, ang: t ? Math.atan2(t.y - a.y, t.x - a.x) : a.aim, speed: 20, r: 0.4, life: 0.8, homing: 10, info: { dmg: base(a, 5), kb: 9, lift: 4, knockdown: true, hs: 'heavy', shake: 7 }, draw() { const [sx, sy] = P(this.x, this.y, this.z); pxEllipse(g(), sx, sy, 4, 2, '#141018'); pxLine(g(), sx, sy, sx - this.vx * 0.3, sy - this.vy * 0.15, 1, '#e8b84a'); }, trail(p) { p.z = Math.max(0.8, p.z - 3 * STEP); Render.burst(p.x, p.y, p.z, 1, 'smoke', '#3a3050', 1, 0.4); }, onEnd(p) { Sound.play('explode'); Render.ring(p.x, p.y, 0.8, 0.2, 1.8, '#e8b84a', 0.3, 2); Combat.hitArea(a, p.x, p.y, 1.6, { dmg: base(a, 1.5), kb: 6, tech: true }); } }); } },
        { name: 'Crow Eyes', cost: 10, cd: 15, cast: 0.2, pose: 'sign', range: 10, desc: 'Your crows see every weak point: marks all nearby enemies.', run(a) { Sound.play('crow'); for (const b of Combat.enemiesOf(a)) if (dist(a.x, a.y, b.x, b.y) < 10) { Combat.applyStatus(b, 'marked', 8); Combat.popup(b, 'SEEN', '#e8b84a'); } } },
        { name: 'Murder Storm', cost: 55, cd: 26, cast: 0.4, pose: 'signHigh', range: 0, ult: true, desc: 'A storm of crows whirls around you, shredding everything near.', run(a) { Sound.play('crow'); zoneFx({ owner: a, dur: 4, tt: 0, tick(dt, o) { o.tt -= dt; if (o.tt <= 0) { o.tt = 0.2; Sound.play('crow'); Combat.hitArea(a, a.x, a.y, 3.5, { dmg: base(a, 0.7), kb: 3, stun: 0.25, tech: true, props: false }); } }, draw() { for (let i = 0; i < 16; i++) { const an = this.t * 4 + i / 16 * TAU, r = 1.5 + (i % 4) * 0.5, [sx, sy] = P(a.x + Math.cos(an) * r, a.y + Math.sin(an) * r, 0.6 + (i % 3) * 0.5); pxEllipse(g(), sx, sy, 2, 1, '#141018'); g().fillStyle = '#e8b84a'; g().fillRect(sx + 1, sy, 1, 1); } } }); } },
      ],
      guard(b, a, info) { if (b.blocking && !info.tech && a && a.alive && a.team) Combat.hurt(a, Math.round(b.dmg * 0.5), b, {}); return false; },
    },
    ice: {
      name: 'Rime Craft', user: 'Fuyu', col: '#bfe8ff', domain: 'requiem', guardDesc: 'Melee attackers that hit your guard freeze for a moment.',
      abilities: [
        { name: 'White Breath', cost: 18, cd: 6, cast: 0.25, pose: 'palm', range: 5, desc: 'A freezing breath: enemies in front are frozen. Heavy hits shatter them.', run(a) { Sound.play('ice'); coneHit(a, a.aim, 5, 90, { dmg: base(a, 1), kb: 1, stun: 0.2, status: { frozen: 2 }, color: ['#bfe8ff', '#fff'] }); for (let i = 0; i < 30; i++) { const an = a.aim + rand(-0.8, 0.8), sp = rand(4, 9); Render.parts.push({ x: a.x, y: a.y, z: 1, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, vz: 0, life: 0.5, max: 0.5, col: pick(['#bfe8ff', '#fff', '#8ad0ff']), kind: 'ce', size: 1 }); } } },
        { name: 'Ice Spikes', cost: 16, cd: 5, cast: 0.2, pose: 'stomp', range: 6, desc: 'A line of ice spikes erupts forward.', run(a) { Sound.play('ice'); const ang = a.aim; for (let i = 1; i <= 6; i++) { const x = a.x + Math.cos(ang) * i, y = a.y + Math.sin(ang) * i; Combat.setTimeoutStep(a, i * 0.05, () => { fx({ t: 0, update(dt) { this.t += dt; return this.t < 0.6; }, draw() { const h = Math.min(1, this.t * 10) * (1 - Math.max(0, this.t - 0.4) * 5); const [sx, sy] = P(x, y, 0); pxPoly(g(), [sx - 4, sy, sx + 4, sy, sx + 1, sy - 16 * h, sx - 1, sy - 18 * h], '#bfe8ff'); pxLine(g(), sx, sy, sx - 1, sy - 16 * h, 1, '#fff'); } }); }); } lineHit(a, a.x, a.y, ang, 6, 0.7, { dmg: base(a, 1.8), kb: 2, launch: true, hs: 'heavy', status: { slow: 2 }, color: ['#bfe8ff', '#fff'] }); } },
        { name: 'Icefall', cost: 20, cd: 8, cast: 0.3, pose: 'signHigh', range: 8, desc: 'Ice crystals drop on the area.', run(a, t, px, py) { const x = t ? t.x : px, y = t ? t.y : py; for (let i = 0; i < 5; i++) { const ox = x + rand(-1.2, 1.2), oy = y + rand(-1.2, 1.2); Combat.setTimeoutStep(a, i * 0.1, () => { area(a, ox, oy, 1, { dmg: base(a, 1.1), kb: 2, stun: 0.3, status: { slow: 3, frozen: 0.6 } }, 0.25, '#bfe8ff', () => { Sound.play('ice'); Render.burst(ox, oy, 0.3, 10, 'shard', ['#bfe8ff', '#fff'], 4, 0.6); }); }); } } },
        { name: 'Glacial Prison', cost: 60, cd: 30, cast: 0.6, pose: 'signHigh', range: 0, ult: true, desc: 'Everything near you is sealed in ice.', run(a) { Sound.play('ice'); Sound.play('glass'); Render.flash('#bfe8ff', 0.35); Combat.hitArea(a, a.x, a.y, 6, { dmg: base(a, 5), kb: 0, stun: 0.3, status: { frozen: 3 }, hs: 'heavy', shake: 6, tech: true, color: ['#bfe8ff', '#fff'] }); Render.ring(a.x, a.y, 0.3, 0.3, 6, '#bfe8ff', 0.6, 3); Render.burst(a.x, a.y, 0.5, 50, 'shard', ['#bfe8ff', '#fff', '#8ad0ff'], 8, 1.2); G.zone.decals.push({ x: a.x, y: a.y, r: 5, kind: 'frost', t: 0 }); } },
      ],
      guard(b, a, info) { if (b.blocking && !info.tech && a && a.status) Combat.applyStatus(a, 'frozen', 0.5); return false; },
    },
    starrage: {
      name: 'Heavy Star', user: 'Hoshiko', col: '#ffd84f', domain: 'galaxy', guardDesc: 'Mass guard: blocks never stagger and reflect some damage.',
      abilities: [
        { name: 'Mass Increase', cost: 12, cd: 12, cast: 0.2, pose: 'charge', range: 0, desc: 'Gain virtual mass: super armour, +40% damage, half damage taken for 6 s.', run(a) { buff(a, 'mass', 6, '#ffd84f'); Sound.play('mass'); Combat.popup(a, 'MASS', '#ffd84f'); } },
        { name: 'Starling', cost: 20, cd: 14, cast: 0.3, pose: 'summon', range: 0, desc: 'Your star-bird Starling fights at your side.', run(a) { Sound.play('summon'); summon(a, null, a.x, a.y - 1, { draw: 'garuda', life: 12, fly: true, speed: 7, dmgK: 0.9, hp: 120 + a.level * 10 }); } },
        { name: 'Star Punch', cost: 16, cd: 5, cast: 0.2, pose: 'hayW', range: 3, desc: 'A punch with the mass of a star.', run(a, t) { Combat.setPose(a, 'hay', 50); Sound.play('mass'); if (t && dist(a.x, a.y, t.x, t.y) < 3) { const ang = Math.atan2(t.y - a.y, t.x - a.x); a.vx = Math.cos(ang) * 8; a.vy = Math.sin(ang) * 8; Combat.hit(a, t, { dmg: base(a, 3), kb: 15, lift: 3, stun: 0.8, hs: 'heavy', shake: 7, tech: true, color: ['#ffd84f', '#fff'] }); } else Combat.hitArea(a, a.x + Math.cos(a.aim), a.y + Math.sin(a.aim), 1.2, { dmg: base(a, 3), kb: 15, hs: 'heavy', tech: true }); } },
        { name: 'Singularity Fist', cost: 65, cd: 32, cast: 0.8, pose: 'hayW', range: 6, ult: true, desc: 'A strike with the mass of a black hole.', run(a, t, px, py) {
          const x = t ? t.x : px, y = t ? t.y : py; Sound.play('mass'); Sound.play('explode'); Render.shake(12, 0.8); Render.flash('#000', 0.3); Combat.setPose(a, 'hay', 50);
          Combat.hitArea(a, x, y, 4, { dmg: base(a, 10), kb: 14, lift: 6, knockdown: true, hs: 'heavy', shake: 10, tech: true, color: ['#ffd84f', '#000', '#fff'] }); Combat.crater(x, y, 3.5); Render.burst(x, y, 0.5, 50, 'debris', ['#8a8680', '#3a3040'], 9, 1.3);
          fx({ t: 0, update(dt) { this.t += dt; return this.t < 0.6; }, draw() { const k = this.t / 0.6; orb(x, y, 1, 30 * (1 - k), '#000', '#3a2a5a'); const [sx, sy] = P(x, y, 1); pxRing(g(), sx, sy, 30 * k + 10, (30 * k + 10) * 0.5, '#ffd84f', 2); } });
        } },
      ],
      guard(b, a, info) { if (b.blocking) { b.vx = b.vy = 0; if (a && a.alive && a.team && !info.tech) Combat.hurt(a, Math.round(info.dmg * 0.3), b, {}); } return false; },
    },
    restriction: {
      name: 'Iron Vow Body', user: 'Garo / Asa', col: '#c8c8d4', domain: null, noCE: true, guardDesc: 'Invisible to cursed energy: domain sure-hits miss you. No CE costs.',
      abilities: [
        { name: 'Flash Step', cost: 0, cd: 2.5, cast: 0.02, pose: 'dash', range: 8, desc: 'Too fast to see: appear behind the target and cut.', run(a, t) { if (!t) { teleport(a, a.x + Math.cos(a.aim) * 4, a.y + Math.sin(a.aim) * 4); return; } const [x, y] = behind(a, t); teleport(a, x, y); a.aim = Math.atan2(t.y - a.y, t.x - a.x); Combat.faceAim(a); Combat.setPose(a, 'slash', 50); Sound.play('blade'); Combat.hit(a, t, { dmg: base(a, 1.8), kb: 5, stun: 0.6, hs: 'heavy', shake: 3 }); } },
        { name: 'Weapon Barrage', cost: 0, cd: 6, cast: 0.05, pose: 'slash', range: 2, desc: 'Six strikes in a blink.', run(a) { for (let i = 0; i < 6; i++) Combat.setTimeoutStep(a, i * 0.06, () => { Combat.setPose(a, i % 2 ? 'slash' : 'bslash', 60); Sound.play('blade'); coneHit(a, a.aim, 2.2, 120, { dmg: base(a, 0.7), kb: i === 5 ? 9 : 1, stun: 0.3, knockdown: i === 5, hs: i === 5 ? 'heavy' : 'light' }); }); } },
        { name: 'Chain Throw', cost: 0, cd: 5, cast: 0.15, pose: 'throw', range: 10, desc: 'Throw a cursed tool on a chain: pierces a line.', run(a) { Sound.play('throw'); proj({ owner: a, x: a.x, y: a.y, z: 1, ang: a.aim, speed: 18, r: 0.35, life: 0.6, pierce: true, info: { dmg: base(a, 2), kb: 6, stun: 0.5 }, draw() { segment(a.x, a.y, 1, this.x, this.y, this.z, 1, '#8a8a9a'); segment(this.x, this.y, this.z, this.x - Math.cos(a.aim) * 0.5, this.y - Math.sin(a.aim) * 0.5, this.z, 2, '#6a5a8a'); } }); } },
        { name: 'Severing Strike', cost: 0, cd: 25, cast: 0.5, pose: 'bslashW', range: 7, ult: true, desc: 'A single draw that cuts through a whole line.', run(a) { Sound.play('slash'); Render.shake(8, 0.5); Render.flash('#fff', 0.25); const sx = a.x, sy = a.y; teleport(a, a.x + Math.cos(a.aim) * 5, a.y + Math.sin(a.aim) * 5); lineHit(a, sx, sy, a.aim, 7, 1, { dmg: base(a, 8), kb: 6, stun: 1, hs: 'heavy', shake: 8, color: ['#fff', '#e8eef8'] }); fx({ t: 0, update(dt) { this.t += dt; return this.t < 0.4; }, draw() { g().globalAlpha = 1 - this.t / 0.4; segment(sx, sy, 0.9, sx + Math.cos(a.aim) * 7, sy + Math.sin(a.aim) * 7, 0.9, 2, '#fff'); g().globalAlpha = 1; } }); } },
      ],
      guard(b, a, info) { return false; },
    },
    divergent: {
      name: 'Lagging Fist', user: 'Kenta', col: '#ff5a7a', domain: 'soulembrace', guardDesc: 'Your guard stores impacts and releases them on the attacker.',
      abilities: [
        { name: 'Lagging Fist', cost: 10, cd: 2, cast: 0.08, pose: 'jab', range: 2, desc: 'A punch whose cursed energy lands a beat later: two impacts.', run(a, t) { Combat.setPose(a, 'cross', 60); if (!t || dist(a.x, a.y, t.x, t.y) > 2.4) return; Combat.hit(a, t, { dmg: base(a, 1.4), kb: 1, stun: 0.5, tech: true }); Combat.setTimeoutStep(a, 0.16, () => { if (!t.alive) return; Sound.play('hitHeavy'); Render.ring(t.x, t.y, 0.9, 0.1, 1.2, '#5ab0ff', 0.25, 2); Combat.hit(a, t, { dmg: base(a, 1.8), kb: 8, stun: 0.6, hs: 'heavy', shake: 4, tech: true, color: ['#5ab0ff', '#fff'] }); }); } },
        { name: 'Rising Kick', cost: 14, cd: 4, cast: 0.1, pose: 'kick', range: 2, desc: 'A counter-kick that launches.', run(a, t) { Combat.setPose(a, 'upper', 60); Sound.play('swingHeavy'); coneHit(a, a.aim, 2, 120, { dmg: base(a, 2), kb: 1, launch: true, hs: 'heavy', shake: 3 }); } },
        { name: 'Focus', cost: 15, cd: 15, cast: 0.3, pose: 'charge', range: 0, desc: 'Enter the zone: Crimson Spark timing is far easier for 8 s.', run(a) { a.bfZone = 8; Combat.popup(a, 'THE ZONE', '#ff2a3a'); Sound.play('ceBurst'); Render.ring(a.x, a.y, 0.5, 0.2, 1.5, '#ff2a3a', 0.4, 2); } },
        { name: 'Crimson Spark Barrage', cost: 50, cd: 25, cast: 0.15, pose: 'hayW', range: 4, ult: true, desc: 'Four strikes, each a guaranteed Crimson Spark.', run(a, t) { if (!t) return; for (let i = 0; i < 4; i++) Combat.setTimeoutStep(a, i * 0.22, () => { if (!t.alive) return; const ang = Math.atan2(t.y - a.y, t.x - a.x); if (dist(a.x, a.y, t.x, t.y) > 1.2) { a.x = t.x - Math.cos(ang) * 0.9; a.y = t.y - Math.sin(ang) * 0.9; } a.aim = ang; Combat.faceAim(a); Combat.setPose(a, i % 2 ? 'hay' : 'cross', 60); const m = Combat.BFX; a.move = m; a.bfPrimed = true; a.bfFailed = false; Combat.hit(a, t, { dmg: base(a, 1.3), kb: i === 3 ? 12 : 3, stun: 0.6, knockdown: i === 3, hs: 'heavy', shake: 5, bf: true, move: m }); a.move = null; a.state = 'move'; }); } },
      ],
      guard(b, a, info) { if (b.blocking && a && a.alive && a.team && !info.tech) Combat.setTimeoutStep(b, 0.15, () => { if (a.alive) Combat.hurt(a, Math.round(info.dmg * 0.4), b, {}); }); return false; },
    },
  };
  function speechWave(a, text, r, arc) {
    Combat.popup(a, text, '#d8c8ff'); Render.shake(3, 0.3);
    fx({ t: 0, update(dt) { this.t += dt; return this.t < 0.45; }, draw() { const k = this.t / 0.45, [sx, sy] = P(a.x, a.y, 1.2); g().globalAlpha = 1 - k; for (let i = 0; i < 3; i++) { const rr = (k * r + i * 0.4) * 22; const a0 = arc >= 360 ? 0 : a.aim - arc / 2 * DEG, a1 = arc >= 360 ? TAU : a.aim + arc / 2 * DEG; for (let an = a0; an < a1; an += 0.08) { const wx = Math.cos(an) * rr / 22, wy = Math.sin(an) * rr / 22; g().fillStyle = '#d8c8ff'; g().fillRect(Math.round(sx + (wx - wy) * 16), Math.round(sy + (wx + wy) * 8), 2, 1); } } g().globalAlpha = 1; } });
  }
  function fireField(a, x, y, r, dur) {
    zoneFx({ x, y, dur, keep: true, tt: 0, tick(dt, o) { o.tt -= dt; if (o.tt <= 0) { o.tt = 0.4; Combat.hitArea(a, x, y, r, { dmg: base(a, 0.25), kb: 0, stun: 0.05, status: { burn: 2 }, props: false }); } if (rng() < 0.8) Render.burst(x + rand(-r, r) * 0.7, y + rand(-r, r) * 0.7, 0.1, 1, 'ember', ['#ffd24a', '#ff7a2a', '#c0392b'], 1, 0.6); }, draw() {} });
  }
  function makeProp(kind, x, y) {
    const z = G.zone, p = { type: 'prop', kind, built: true, x: x + 0.5, y: y + 0.5, w: 1, h: 1, hp: 30, hgt: 0.9, alive: true, seed: hash2(x, y, 9), tx: x, ty: y, debris: '#a0683a' };
    z.props.push(p); const i = World.idx(z, x, y); z.solid[i] = 1; z.height[i] = 0.9; return p;
  }

  // ---- casting -----------------------------------------------------------------------------
  const SLOT_SKILL = ['tech1', 'tech2', 'tech3', 'tech4'];
  /** Try to cast ability slot (0-3) of the actor's technique. Returns true if it started. */
  function cast(a, slot, forcedTarget) {
    const id = a.techs[0]; const T = TECHS[id]; if (!T) return false;
    let ab = T.abilities[slot]; if (!ab) return false;
    const isP = a === G.player;
    const copied = Identity.copyFor(a, slot); if (copied) ab = Object.assign({}, copied, { cost: ab.cost, cd: ab.cd });
    if (isP && !Prog.has(SLOT_SKILL[slot])) { UI.toast('Unlock ' + SKILLS.find(s => s.id === SLOT_SKILL[slot]).name + ' in the skill tree (TAB)'); return false; }
    if (a.state !== 'move' && !(a.state === 'attack' && a.phase === 2)) return false;
    if (a.burnout > 0) { if (isP) UI.toast('Technique burnt out after your domain'); return false; }
    const key = id + slot;
    if (a.cds[key] > 0) { if (isP) UI.toast(ab.name + ' cooling down'); return false; }
    const cost = T.noCE || a.buffs.jackpot ? 0 : ab.cost * (isP ? (1 - Prog.sumSkill('techCost')) * Lore.fx().cost * Codex.costMul(id, slot) : 1);
    if (a.ce < cost && !(isP && WinCon.payBlood(a, cost))) { if (isP) { UI.toast('Not enough cursed energy (hold C)'); Sound.play('uiBack'); } return false; }
    if (a.state === 'attack') Combat.endMove(a);
    a.ce -= isP ? Identity.cast(a, slot, cost) : cost;
    if (copied) Identity.copySpent(a);
    if (!isP) Identity.seen(a, slot);
    a.cds[key] = ab.cd * (isP ? (1 - Prog.sumSkill('techCd')) * Lore.fx().cd * Codex.cdMul(id, slot) : 1);
    const t = forcedTarget || Combat.autoTarget(a, ab.range || 6);
    if (t) { a.aim = Math.atan2(t.y - a.y, t.x - a.x); Combat.faceAim(a); }
    const pd = Math.min(ab.range || 3, t ? dist(a.x, a.y, t.x, t.y) : (ab.range || 3) * 0.7);
    a.state = 'cast'; a.cast = { ab, T, t: 0, tgt: t, px: a.x + Math.cos(a.aim) * pd, py: a.y + Math.sin(a.aim) * pd, done: false, slot };
    Combat.setPose(a, ab.pose || 'cast', 25);
    a.glowHand = T.col; a.vx *= 0.3; a.vy *= 0.3;
    FX.castCircle(a, T.col, (ab.cast || 0.3) + 0.3);
    if (ab.ult) { Render.zoomPunch(1.06); if (isP || a.boss) FX.cutIn(a, ab.name, T.col); else { Combat.popup(a, ab.name.toUpperCase(), T.col); Sound.play('ceBurst'); } }
    if (isP) { Prog.techUse(id, slot); G.combatT = 4; }
    return true;
  }
  function updateCast(a, dt) {
    const c = a.cast; if (!c) { a.state = 'move'; return; }
    c.t += dt; a.vx *= 0.8; a.vy *= 0.8;
    if (!c.done) FX.charge(a, c.T.col);
    if (!c.done && rng() < 0.5) Render.burst(a.x + rand(-0.3, 0.3), a.y + rand(-0.3, 0.3), a.z + rand(0.3, 1.3), 1, 'ce', [c.T.col, '#fff'], 0.6, 0.4);
    if (!c.done && c.t >= c.ab.cast) {
      c.done = true;
      if (c.tgt && !c.tgt.alive) c.tgt = null;
      if (c.tgt) { a.aim = Math.atan2(c.tgt.y - a.y, c.tgt.x - a.x); Combat.faceAim(a); c.px = c.tgt.x; c.py = c.tgt.y; }
      const strike = POSES[c.ab.pose + ''] && c.ab.pose.endsWith('W') ? c.ab.pose.slice(0, -1) : null;
      if (strike && POSES[strike]) Combat.setPose(a, strike, 40);
      try { c.ab.run(a, c.tgt, c.px, c.py); Codex.afterCast(a, a.techs[0], c.slot, c.tgt, c.px, c.py); } catch (e) { console.error(e); }
      if (c.ab.ult) { FX.impactFrame(); FX.speedLines(a.x, a.y, a.z + 1, c.T.col, 0.5); Render.ring(a.x, a.y, a.z + 0.2, 0.2, 3, c.T.col, 0.45, 2); }
    }
    const recover = c.ab.channel || 0.25;
    if (c.done && c.t >= c.ab.cast + recover) { a.state = 'move'; a.cast = null; a.glowHand = null; Combat.setPose(a, 'fight', 10); }
  }
  /** Draw ability windup visuals (charge orbs) for casters. */
  function drawCasts() { for (const a of G.actors) if (a.state === 'cast' && a.cast && !a.cast.done && a.cast.ab.charge) a.cast.ab.charge(a, clamp(a.cast.t / a.cast.ab.cast, 0, 1)); }
  function guard(b, a, info) {
    if (b === G.player && Prog.has('amplify') && b.blocking && info.tech && b.ce > 8) { b.ce -= 8; Combat.popup(b, 'AMPLIFIED', '#8ad0ff'); Sound.play('block'); return true; }
    const T = TECHS[b.techs[0]]; if (!T || !T.guard) return false;
    if (b === G.player && !Prog.has('guard')) return false;
    return T.guard(b, a, info);
  }

  // ---- enemy projectiles, trails, Crimson Spark bolts -------------------------------------------
  function enemyProjectile(a, m) {
    const t = Combat.autoTarget(a, m.reach || 8, a.aim); const ang = t ? Math.atan2(t.y - a.y, t.x - a.x) : a.aim;
    if (m.proj === 'acid') { Sound.play('blood'); proj({ owner: a, x: a.x, y: a.y, z: 1, ang, speed: 8, r: 0.3, life: 1.2, info: { dmg: a.dmg * m.dmg, kb: 3, stun: 0.3, status: { slow: 1.5 } }, draw() { orb(this.x, this.y, this.z, 2, '#a8c83a', '#e8f8a0', false); }, trail(p) { if (rng() < 0.3) Render.burst(p.x, p.y, p.z, 1, 'blood', '#7a9a2a', 1, 0.4); } }); }
    if (m.proj === 'tendril') { Sound.play('blood'); for (let i = -1; i <= 1; i++) proj({ owner: a, x: a.x, y: a.y, z: 1.5, ang: ang + i * 0.3, speed: 9, r: 0.4, life: 1.1, info: { dmg: a.dmg * m.dmg, kb: 4, stun: 0.4 }, draw() { segment(a.x, a.y, 1.5, this.x, this.y, this.z, 2, '#8a4a5a'); orb(this.x, this.y, this.z, 2, '#a85a6a', '#e8c8b8', false); } }); }
  }
  /** A swing trail: an arc swept around the attacker at hand height. */
  function makeTrail(a, m, col) {
    const arc = m.arc >= 360 ? TAU : Math.max(0.6, m.arc * DEG), reach = (m.reach || 1.2) * (a.style ? STYLES[a.style].reach : 1) * (a.scale > 1.5 ? 1.6 : 1);
    const kind = m.trail;
    return { t: 0, a, update(dt) { this.t += dt; return this.t < 0.16; }, draw() {
      const k = this.t / 0.16, aa = this.a.aim, z = this.a.z + 0.8 * (this.a.scale || 1), x = this.a.x, y = this.a.y;
      g().globalAlpha = 1 - k;
      if (kind === 'thrust' || kind === 'fist' || kind === 'kick' || kind === 'dash') { const r0 = 0.3, r1 = reach * (0.5 + k * 0.6); segment(x + Math.cos(aa) * r0, y + Math.sin(aa) * r0, z, x + Math.cos(aa) * r1, y + Math.sin(aa) * r1, z, kind === 'fist' ? 2 : 1, col); if (kind === 'fist') { const [sx, sy] = P(x + Math.cos(aa) * r1, y + Math.sin(aa) * r1, z); pxRing(g(), sx, sy, 3 + k * 5, 2 + k * 3, col); } }
      else if (kind === 'up' || kind === 'down') { const r1 = reach * 0.8; for (let i = 0; i < 6; i++) { const zz = kind === 'up' ? z - 0.6 + i * 0.3 : z + 1 - i * 0.3; const [sx, sy] = P(x + Math.cos(aa) * r1, y + Math.sin(aa) * r1, zz); g().fillStyle = col; g().fillRect(sx - 2 + i % 2, sy, 3, 2); } }
      else { // a crescent smear: a filled band that sweeps through the arc, thick at the head, thin at the tail, a white core on the edge
        const a0 = aa - arc / 2, steps = 16, head = Math.min(1, k * 1.7), tail = Math.max(0, head - 0.6), R1 = reach * 0.95, R0 = reach * 0.45;
        const pt = (t0, r, dz) => P(x + Math.cos(a0 + arc * t0) * r, y + Math.sin(a0 + arc * t0) * r, z + dz + Math.sin(t0 * Math.PI) * 0.25);
        for (let i2 = 0; i2 < steps; i2++) {
          const u0 = tail + (head - tail) * i2 / steps, u1 = tail + (head - tail) * (i2 + 1) / steps, w = (i2 + 1) / steps, rin = R1 - (R1 - R0) * w;
          const A = pt(u0, R1, 0), B = pt(u1, R1, 0), C = pt(u1, rin, -0.1 * w), D = pt(u0, rin + (R1 - R0) / steps, -0.1 * w);
          pxPoly(g(), [A[0], A[1], B[0], B[1], C[0], C[1], D[0], D[1]], i2 > steps - 4 ? '#ffffff' : col);
        }
        const E = pt(tail, R1, 0), F = pt(head, R1, 0); pxLine(g(), E[0], E[1], F[0], F[1], 1, '#ffffff');
      }
      g().globalAlpha = 1;
    } };
  }
  function makeBlackFlash(x, y, z) {
    return { t: 0, seed: Math.floor(rng() * 1000), update(dt) { this.t += dt; return this.t < 0.5; }, draw() {
      const [sx, sy] = P(x, y, z), k = this.t / 0.5;
      for (let i = 0; i < 9; i++) { const an = i / 9 * TAU + this.seed, r = 16 + k * 40; const ex = sx + Math.cos(an) * r, ey = sy + Math.sin(an) * r * 0.7; pxBolt(g(), sx, sy, ex, ey, i % 2 ? '#000' : '#ff1a2a', i % 3 === 0 ? 2 : 1, 5, this.seed + i + Math.floor(this.t * 30)); }
      if (this.t < 0.12) { pxEllipse(g(), sx, sy, 14, 10, '#000'); pxRing(g(), sx, sy, 15, 11, '#ff1a2a', 2); }
    } };
  }
  return { TECHS, cast, updateCast, drawCasts, guard, enemyProjectile, makeTrail, makeBlackFlash, proj, summon, teleport, area, lineHit, coneHit, orb, segment, base, fx, zoneFx, buff, behind, slashMark };
})();
