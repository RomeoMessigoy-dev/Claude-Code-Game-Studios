// PROTOTYPE - NOT FOR PRODUCTION
// Question: does moving and fighting as a sorcerer feel fluid and powerful enough that you want to keep going from Grade 4 toward Special Grade?
// Date: 2026-12-20
// flow.js — iteration 10: the fight's rhythm, built on conventions many big action games share.
// STYLE: the combo's grade rises with variety (a new strike, a technique, an air hit, a Crimson Spark)
//   and barely moves when you repeat one button; taking a hit drops it. A good grade pays XP at the end.
// MOTES: defeated curses burst into motes of cursed energy that fly to you (CE, a little health):
//   aggression refuels you, more for technique and Crimson Spark kills.
// LAST FOE: the final kill of a fight slows time for a beat.
// EDGE ARROWS: a foe winding up on you from off-screen shows as a small arrow on the screen's edge.
'use strict';

const Flow = (() => {
  const api = {};
  const RANKS = [
    { at: 0, name: 'GRADE 4', col: '#9a94b0' },
    { at: 40, name: 'GRADE 3', col: '#f4f0e0' },
    { at: 110, name: 'GRADE 2', col: '#8ad0ff' },
    { at: 220, name: 'GRADE 1', col: '#ffd84f' },
    { at: 380, name: 'SPECIAL GRADE', col: '#ff3a4a' },
  ];
  api.RANKS = RANKS;
  const S = { pts: 0, recent: [], same: false, best: 0, fightKills: 0 };
  api.state = S;
  api.rank = () => { let r = 0; for (let i = 0; i < RANKS.length; i++) if (S.pts >= RANKS[i].at) r = i; return r; };
  /** The player's hit landed: style points by how fresh the move is. */
  api.onHit = function (a, b, info, crit, bf) {
    if (a !== G.player || b.dummy) return;
    const key = info.tech ? 'T' + (a.lastCast ? a.lastCast.slot : 0) : info.lagged || info.crow ? null : (a.moveId || 'M');
    if (key === null) { S.pts += 1; return; }
    const n = S.recent.filter(k => k === key).length;
    const fresh = n === 0 ? 1 : n === 1 ? 0.55 : 0.2;
    let p = tune.styleHit * fresh * (info.tech ? 1.5 : 1) * (!b.grounded ? 1.3 : 1) * (crit ? 1.2 : 1) * (bf ? 3 : 1);
    S.pts += p; S.same = fresh < 0.3;
    S.recent.push(key); if (S.recent.length > 4) S.recent.shift();
    b.lastStyleHit = { tech: !!info.tech, bf: !!bf, finisher: !!info.finisher };
  };
  /** The player took damage: the grade drops. */
  api.onHurt = function (dmg) { if (dmg <= 0 || S.pts <= 0) return; const r0 = api.rank(); S.pts *= tune.styleHurt; if (api.rank() < r0) Combat.popup(G.player, 'GRADE DOWN', '#ff8a8a'); };
  /** A perfect dodge or parry is stylish too. */
  api.onPerfect = function () { S.pts += tune.styleHit * 1.5; };
  /** The combo ended: pay the grade out and start over. */
  api.onComboEnd = function (n) {
    const r = api.rank();
    if (r >= 1 && n >= 3) { const xp = Math.round(tune.styleXp * r * r); Prog.gainXp(xp); UI.toast(RANKS[r].name + ' STYLE  +' + xp + ' XP'); }
    S.best = Math.max(S.best, r); S.pts = 0; S.recent.length = 0; S.same = false;
  };
  /** A foe died: motes, and the last-foe beat. */
  api.onKill = function (b, killer) {
    const p = G.player; if (!p || b.dummy || b.summonOf || b.kind !== 'enemy') return;
    const by = b.lastStyleHit || {}, k = by.bf ? 2 : by.tech || by.finisher ? 1.5 : 1;
    const n = Math.round((b.boss ? 10 : 3 + Math.min(3, (b.level || 1) / 6)) * k);
    for (let i = 0; i < n; i++) { const an = i / n * TAU + rng(); G.pickups.push({ x: b.x + Math.cos(an) * 0.2, y: b.y + Math.sin(an) * 0.2, z: 0.8, vz: 3 + rng() * 3, vx: Math.cos(an) * 3, vy: Math.sin(an) * 3, kind: 'mote', amount: 1, t: 0, ce: tune.moteCe * k, hp: tune.moteHp * k }); }
    if (killer === p || (killer && killer.summonOf === p) || (killer && killer.team === 'ally')) S.fightKills++;
    const left = G.actors.some(c => c !== b && c.alive && c.kind === 'enemy' && !c.dummy && c.ai && c.ai.aggro && dist(c.x, c.y, p.x, p.y) < 16);
    if (!left) {
      if (S.fightKills >= tune.lastFoeMin && !b.boss) { FX.cinema(0.9, { slow: 0.22, zoom: 1.1, focus: b, title: 'CLEARED', col: '#ffd84f' }); Sound.play('hitHeavy', 0.7); }
      S.fightKills = 0;
    }
  };
  /** A mote: flies out, hangs a moment, then streams into you. True: picked up (remove it). */
  api.mote = function (k, dt) {
    const p = G.player;
    if (k.t < 0.35) { k.x += k.vx * dt; k.y += k.vy * dt; k.vx *= 0.9; k.vy *= 0.9; return false; }
    const d = dist(k.x, k.y, p.x, p.y), sp = Math.min(1, dt * (6 + k.t * 10));
    k.x += (p.x - k.x) * sp; k.y += (p.y - k.y) * sp; k.z += (p.z + 1 - k.z) * sp;
    if (d < 0.5) {
      if (p.maxCe > 0) p.ce = Math.min(p.maxCe, p.ce + k.ce);
      p.hp = Math.min(p.maxHp, p.hp + k.hp);
      if (rng() < 0.3) Sound.play('pickup', 1.6 + rng() * 0.4);
      return true;
    }
    return k.t > 6;
  };
  api.drawMote = function (g, k, px, py) {
    const f = Math.floor(G.time * 12 + k.x * 7) % 3;
    g.fillStyle = f ? '#8ad0ff' : '#ffffff'; g.fillRect(px - 1, py - 4, 2, 2);
    g.fillStyle = 'rgba(138,208,255,0.35)'; g.fillRect(px - 2, py - 5, 4, 4);
  };
  /** Small arrows on the screen's edge for foes winding up on you off-screen. */
  api.drawScreen = function (c, Sx, W, H) {
    const p = G.player; if (!p || G.cinematic) return;
    const m = 26; api.arrows = 0;
    for (const a of G.actors) {
      if (!a.alive || a.kind !== 'enemy' || !a.ai || a.ai.target !== p) continue;
      const busy = a.ai.tell > 0 || a.state === 'attack' || a.state === 'cast';
      if (!busy) continue;
      const [x, y] = Sx(a.x, a.y, a.z + 1);
      if (x > 0 && x < W && y > 0 && y < H) continue;
      const [px, py] = Sx(p.x, p.y, p.z + 1), an = Math.atan2(y - py, x - px);
      const ex = clamp(x, m, W - m), ey = clamp(y, m + 110, H - m - 90);
      const blink = Math.floor(G.time * 8) % 2 ? '#ff3a4a' : '#ffd0d0';
      api.arrows++; c.save(); c.translate(ex, ey); c.rotate(an);
      c.fillStyle = 'rgba(12,10,22,0.8)'; c.beginPath(); c.moveTo(13, 0); c.lineTo(-8, -10); c.lineTo(-8, 10); c.closePath(); c.fill();
      c.fillStyle = blink; c.beginPath(); c.moveTo(10, 0); c.lineTo(-6, -7); c.lineTo(-6, 7); c.closePath(); c.fill();
      c.restore();
    }
  };
  api.onZone = function () { S.pts = 0; S.recent.length = 0; S.fightKills = 0; };
  return api;
})();
