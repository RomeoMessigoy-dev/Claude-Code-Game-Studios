// PROTOTYPE - NOT FOR PRODUCTION
// Question: does moving and fighting as a sorcerer feel fluid and powerful enough that you want to keep going from Grade 4 toward Special Grade?
// Date: 2026-12-19
// domains.js — Domain Unfurling. A domain is a whole-screen event: a hand-sign cinematic with its
// own camera, a barrier that swallows the world, a new arena with its own floor, sky, props, music
// and sure-hit rule, then a collapse that shatters back to the street. Two domains at once clash.
'use strict';

const Domains = (() => {
  const g = () => Render.g, P = (x, y, z) => Render.proj(x, y, z);
  // sure: how the sure-hit lands on every enemy inside. sign: hand-sign shape for the cinematic.
  const DEFS = {
    void: { name: 'Endless Orbit', owner: 'Sora', sky: ['#000008', '#0a0a30'], floor: '#0c0c24', line: '#3a5aff', music: 'void', sign: 'seal', sure: { every: 0.5, dmg: 0.45, status: { slow: 0.8 }, pull: true }, orbit: true, note: 'Gravity wells turn around you: enemies inside are slowed and dragged into orbit.' },
    malevolent: { name: 'Red Abattoir', owner: 'Akuro', sky: ['#1a0004', '#3a0a10'], floor: '#2a0a0e', line: '#8a1a24', music: 'shrine', sign: 'hooks', sure: { every: 0.22, dmg: 0.55, slash: true }, destroys: true, note: 'Dismantle and Cleave fall on everything inside, without end.' },
    chimera: { name: 'Kennel of Shades', owner: 'Noa', sky: ['#04040a', '#14101c'], floor: '#0a0810', line: '#2a2040', music: 'shadowgarden', sign: 'lantern', sure: { every: 1.6, dmg: 0.6, summon: 'dog' }, slowEnemies: true, shadowWarp: true, note: 'Shadows flood the ground: enemies slow, shikigami rise, you can step through shadow (Shift).' },
    coffin: { name: 'Furnace Peak', owner: 'Kazan', sky: ['#2a0a04', '#6a1a08'], floor: '#3a1a10', line: '#ff7a2a', music: 'volcano', sign: 'mudra', sure: { every: 0.4, dmg: 0.5, status: { burn: 2 }, erupt: true }, note: 'Inside a volcano: the heat itself is the sure-hit.' },
    perfection: { name: 'Sculptor\'s Gallery', owner: 'Nuru', sky: ['#0a0a14', '#1a1a30'], floor: '#14141f', line: '#9ad0ff', music: 'soulscape', sign: 'clasp', sure: { every: 0.6, dmg: 0.9, status: { soul: 2 }, pierce: true, hands: true }, note: 'The soul is touched directly: defence means nothing.' },
    crimson: { name: 'Crimson Sanctum', owner: 'Blood', sky: ['#14000a', '#3a0018'], floor: '#24000e', line: '#c0213a', music: 'domain', sign: 'mudra', sure: { every: 0.45, dmg: 0.45, status: { bleed: 3 } }, note: 'Blood boils: everything inside bleeds.' },
    brotherhood: { name: 'Hall of Switches', owner: 'Swap Seal', sky: ['#1a1404', '#3a2a08'], floor: '#2a2008', line: '#e8b84a', music: 'battle', sign: 'clap', sure: { every: 0.8, dmg: 0.4, status: { dizzy: 0.8, marked: 1 }, swap: true }, note: 'Claps echo: enemies are swapped around, dizzy and exposed.' },
    echoes: { name: 'Hall of Echoes', owner: 'Binding Word', sky: ['#0a0814', '#1e1830'], floor: '#14101f', line: '#d8c8ff', music: 'domain', sign: 'seal', sure: { every: 0.7, dmg: 0.5, status: { stop: 0.4 } }, freeSpeech: true, note: 'Every word is amplified: enemies stagger at each echo, and speech costs nothing.' },
    nailgarden: { name: 'Garden of Nails', owner: 'Pin Effigy', sky: ['#140a04', '#2a1808'], floor: '#20140a', line: '#e8a84a', music: 'domain', sign: 'mudra', sure: { every: 0.5, dmg: 0.35, status: { nailed: 6 }, resonate: true }, note: 'Nails grow from the ground; every few seconds they all resonate.' },
    ledger: { name: 'Fault Ledger', owner: 'Fault Line', sky: ['#14140a', '#2a2a14'], floor: '#1e1e10', line: '#e8d84a', music: 'domain', sign: 'seal', sure: { every: 0.6, dmg: 0.35, status: { marked: 1.2 } }, note: 'Every enemy\'s weak point is laid bare: all your hits are critical.' },
    womb: { name: 'Hive of Curses', owner: 'Spirit Binding', sky: ['#0a0410', '#1e0a28'], floor: '#140818', line: '#7a5aa8', music: 'cursed', sign: 'mudra', sure: { every: 1.2, dmg: 0.5, summon: 'curse' }, note: 'Absorbed curses pour from the walls to fight for you.' },
    mutuallove: { name: 'Vow Garden', owner: 'Ren', sky: ['#0a0a10', '#202030'], floor: '#14141c', line: '#e8e4f0', music: 'void', sign: 'seal', sure: { every: 0.35, dmg: 0.5, slash: true }, swords: true, note: 'A field of swords, each holding a copied technique.' },
    timecell: { name: 'Still Frame Hall', owner: 'Frame Step', sky: ['#040a08', '#0a2018'], floor: '#08140e', line: '#7aff9a', music: 'domain', sign: 'seal', sure: { every: 0.9, dmg: 0.4, status: { frozen: 0.6 } }, note: 'Enemies who move break the 24-frame rule and freeze.' },
    workshop: { name: 'Infinite Workshop', owner: 'Matter Forge', sky: ['#0a0a0a', '#24201c'], floor: '#1a1714', line: '#c8b8a8', music: 'domain', sign: 'mudra', sure: { every: 0.3, dmg: 0.35, slash: true }, note: 'Constructed blades form from nothing and cut.' },
    skyfall: { name: 'Fallen Sky', owner: 'Sky', sky: ['#0a1830', '#3a6a9a'], floor: '#2a4a6a', line: '#bfe8ff', music: 'void', sign: 'seal', sure: { every: 0.6, dmg: 0.5, shards: true }, note: 'The sky itself is the floor, and it keeps breaking.' },
    rookery: { name: 'Endless Rookery', owner: 'Crow Pact', sky: ['#04040a', '#141020'], floor: '#0a0a12', line: '#5a4a7a', music: 'domain', sign: 'mudra', sure: { every: 0.3, dmg: 0.3, crows: true }, note: 'A sky full of crows, all of them hunting.' },
    requiem: { name: 'Frozen Requiem', owner: 'Ice', sky: ['#0a1420', '#2a4a6a'], floor: '#1a2a3a', line: '#bfe8ff', music: 'void', sign: 'mudra', sure: { every: 0.6, dmg: 0.35, status: { slow: 1, frozen: 0.5 } }, note: 'Everything inside slowly freezes solid. Heavy hits shatter.' },
    galaxy: { name: 'Galaxy of Mass', owner: 'Heavy Star', sky: ['#04020a', '#1a0a30'], floor: '#0e0818', line: '#ffd84f', music: 'void', sign: 'hooks', sure: { every: 0.5, dmg: 0.5, pull: true }, note: 'Gravity pulls every enemy toward you.' },
    // iteration 5: domains for the ten new techniques (the four with no domain have none)
    deepwell: { name: 'Deepwell', owner: 'Weightfall', sky: ['#06020e', '#1a0a2a'], floor: '#100818', line: '#9a7aff', music: 'void', sign: 'hooks', sure: { every: 0.5, dmg: 0.45, status: { slow: 1 }, pull: true, heavy: true }, note: 'Weight piles on everything inside: curses are slowed, dragged in and pinned to the floor.' },
    overgrowth: { name: 'Overgrowth', owner: 'Thornbloom', sky: ['#04100a', '#14301a'], floor: '#0e2012', line: '#6fd06a', music: 'shadowgarden', sign: 'lantern', sure: { every: 0.6, dmg: 0.4, status: { nailed: 1.5, bleed: 2 } }, heal: 0.012, note: 'Roots and thorns everywhere: curses are rooted and bleed, and you heal while you stand in it.' },
    abyss: { name: 'Abyssal Tide', owner: 'Undertow', sky: ['#020814', '#0a2a4a'], floor: '#0a1a2e', line: '#3aa8e8', music: 'void', sign: 'seal', sure: { every: 0.45, dmg: 0.45, status: { wet: 3, slow: 0.6 } }, note: 'The sea floods in: everything inside is soaked and slowed. Frost lasts twice as long, fire goes out.' },
    mouldcellar: { name: 'Mould Cellar', owner: 'Blightmark', sky: ['#0a0a02', '#2a2a0a'], floor: '#1a1a08', line: '#a8b83a', music: 'cursed', sign: 'clasp', sure: { every: 0.6, dmg: 0.3, rot: 1 }, note: 'Spores in every breath: rot stacks on every curse inside, eating its armour.' },
    fortunehall: { name: 'Fortune Hall', owner: 'Lucky Draw', sky: ['#140a02', '#3a2408'], floor: '#24160a', line: '#ffd84f', music: 'battle', sign: 'clap', sure: { every: 0.7, dmg: 0.45 }, luck: true, note: 'The house always pays out: your odds climb every tick until the reels hit a jackpot.' },
    concert: { name: 'Endless Concert', owner: 'Resonant Hum', sky: ['#0a0414', '#2a0a30'], floor: '#18081e', line: '#e8a8ff', music: 'domain', sign: 'clap', sure: { every: 0.8, dmg: 0.5, status: { echo: 2, dizzy: 0.5 } }, onBeat: true, note: 'Every curse inside is tuned (echo) and dizzy, and every ability you cast is on the beat.' },
    soulembrace: { name: 'Ring of Fists', owner: 'Kenta', sky: ['#0a0a14', '#2a1a2a'], floor: '#1a1420', line: '#ff5a7a', music: 'battle', sign: 'clasp', sure: { every: 0.7, dmg: 0.6, status: { soul: 1.5 } }, bfEasy: true, note: 'Your soul fills the space: Crimson Spark is easier, every soul inside is struck.' },
  };

  /** Start a domain unfurling for actor a. */
  function expand(a) {
    const isP = a === G.player;
    const T = Tech.TECHS[a.techs[0]];
    if (!T || !T.domain) { if (isP) UI.toast(T && T.noCE ? (Lore.trait() === 'zeroce' ? 'Zero Energy has no domain, and no sure-hit can find you' : 'Iron Vow Body has no domain (but sure-hits miss you)') : 'This technique has no domain. Its strength is elsewhere: see the CODEX page (TAB, TECHNIQUE).'); return false; }
    if (isP && Codex.vow() === 'sealed') { UI.toast('Sealed Barrier: you vowed never to unfurl a domain'); return false; }
    if (isP && !Prog.has('domain')) { UI.toast('Learn DOMAIN UNFURLING in the skill tree (needs Grade 1)'); return false; }
    if (a.cds.domain > 0) { if (isP) UI.toast('Domain cooling down: ' + Math.ceil(a.cds.domain) + 's'); return false; }
    if (a.burnout > 0) { if (isP) UI.toast('Technique burnt out'); return false; }
    const cost = tune.domainCost - (isP && Prog.has('domain2') ? 15 : 0);
    if (a.ce < cost) { if (isP) UI.toast('A domain needs ' + cost + ' CE (hold C)'); return false; }
    if (a.state !== 'move' && !(a.state === 'attack' && a.phase === 2)) return false;
    if (G.domain && G.domain.caster === a) return false;
    a.ce -= cost; a.cds.domain = tune.domainCooldown;
    const def = DEFS[T.domain];
    const d = {
      def, caster: a, x: a.x, y: a.y, r: tune.domainRadius, t: 0, state: 'cine', dur: tune.domainTime + (isP && Prog.has('domain2') ? 4 : 0), tick: 0, extra: [],
      inside(b) { return dist(b.x, b.y, this.x, this.y) < this.r + 0.5; }, slowEnemies: !!def.slowEnemies,
    };
    // a second domain while one is up: a clash
    if (G.domain && G.domain.state !== 'collapse' && G.domain.caster.team !== a.team) { startClash(G.domain, d); return true; }
    G.domain = d;
    G.cinematic = { kind: 'domain', t: 0, dur: 2.3, d };
    a.state = 'cast'; a.cast = { ab: { cast: 99, pose: 'sign' }, T, t: 0, done: true }; Combat.setPose(a, 'signHigh', 20);
    Sound.play('handSign'); Sound.music(null);
    if (isP) { Prog.save.stats.domains++; Quests.event('domain'); }
    return true;
  }
  function startClash(d1, d2) {
    G.clash = { a: d1, b: d2, t: 0, meter: 0, mash: 0, enemyRate: 5.5 + (d1.caster.boss ? 2 : 0) };
    G.cinematic = { kind: 'clash', t: 0, dur: tune.clashTime + 0.6 };
    d2.state = 'clash'; d2.caster.state = 'cast'; d2.caster.cast = { ab: { cast: 99, pose: 'signHigh' }, T: Tech.TECHS[d2.caster.techs[0]], t: 0, done: true };
    Sound.play('domain'); Sound.play('clash'); Render.shake(6, 1);
    UI.toast('DOMAIN CLASH! Mash J and K!');
  }
  /** Called every step during a clash; the player mashes J/K to push the meter. */
  function updateClash(dt) {
    const c = G.clash; c.t += dt;
    const p = G.player, mine = c.a.caster === p ? 'a' : c.b.caster === p ? 'b' : null;
    if (pressed('KeyJ') || pressed('KeyK')) { c.mash += 1; Sound.play('clash'); Render.shake(1.5, 0.08); }
    const rate = (mine ? c.mash : 0); c.mash = 0;
    // refinement: the better-built domain pushes harder (mastery stages raise yours)
    const mineD = mine === 'a' ? c.a : mine === 'b' ? c.b : null, theirs = mine === 'a' ? c.b : c.a;
    const refGap = mineD ? Codex.refineOf(mineD) - Codex.refineOf(theirs) : 0;
    const pPow = (Prog.has('domain2') ? 1.25 : 1) * (1 + p.ce / Math.max(1, p.maxCe) * 0.3) * Lore.fx().clash * Math.max(0.4, 1 + refGap * tune.refineClash);
    if (mine) c.meter += (rate * 0.11 * pPow) * (mine === 'b' ? 1 : -1);
    c.meter += (mine === 'b' ? -1 : 1) * c.enemyRate * 0.016 * dt * 60 * 0.12 * Math.max(0.4, 1 - refGap * tune.refineClash * 0.5);
    c.meter = clamp(c.meter, -1, 1);
    if (c.t >= tune.clashTime || Math.abs(c.meter) >= 1) {
      const winner = c.meter > 0 ? c.b : c.a, loser = winner === c.a ? c.b : c.a;
      G.clash = null; G.cinematic = null;
      collapse(loser, true);
      G.domain = winner; winner.state = 'active'; winner.t = 0; winner.caster.state = 'move'; winner.caster.cast = null;
      loser.caster.state = 'move'; loser.caster.cast = null;
      Sound.music(winner.def.music); Combat.popup(winner.caster, 'DOMAIN WINS', winner.def.line);
      Render.shake(8, 0.6); Render.flash('#fff', 0.4);
    }
  }
  function collapse(d, lost) {
    d.state = 'collapse';
    G.collapseFx = { t: 0, def: d.def, x: d.x, y: d.y };
    Sound.play('domainCollapse'); Render.shake(5, 0.4);
    d.caster.burnout = tune.burnoutTime * (lost ? 1.5 : 1);
    if (lost) { Combat.hurt(d.caster, Math.round(d.caster.maxHp * 0.1), null, {}); Combat.stagger(d.caster, 1.2); }
    if (d.caster === G.player) UI.toast('Domain collapsed: techniques burnt out for ' + Math.round(d.caster.burnout) + 's');
  }
  function update(dt) {
    if (G.collapseFx) { G.collapseFx.t += dt; if (G.collapseFx.t > 0.9) G.collapseFx = null; }
    const d = G.domain; if (!d) return;
    if (G.clash) { updateClash(dt); return; }
    if (d.state === 'cine') {
      d.t += dt; // the cinematic freezes the world (main loop) — this runs anyway
      if (d.t >= 2.3) { d.state = 'active'; d.t = 0; G.cinematic = null; d.caster.state = 'move'; d.caster.cast = null; Sound.play('domain'); Sound.music(d.def.music); Render.shake(7, 0.6); Render.flash(d.def.line, 0.4); pullInside(d);  counterUnfurl(d); }
      return;
    }
    if (d.state === 'collapse') { G.domain = null; Sound.music(null); return; }
    d.t += dt;
    if (!d.caster.alive || d.t >= d.dur) { collapse(d, false); return; }
    // keep everyone inside the barrier
    for (const b of G.actors) { if (!b.alive) continue; const dd = dist(b.x, b.y, d.x, d.y); if (dd > d.r && dd < d.r + 3) { const ang = Math.atan2(b.y - d.y, b.x - d.x); b.x = d.x + Math.cos(ang) * d.r; b.y = d.y + Math.sin(ang) * d.r; } }
    // sure-hit
    d.tick -= dt;
    const S = d.def.sure;
    if (d.tick <= 0) {
      d.tick = S.every;
      for (const b of G.actors) {
        if (!b.alive || b.state === 'dead' || !Combat.opp(d.caster, b) || !d.inside(b)) continue;
        if (b.techs[0] === 'restriction') continue; // no cursed energy: the sure-hit cannot find them
        let dmg = d.caster.dmg * S.dmg * (d.caster === G.player ? Player.techMul() : 1.1);
        if (b === G.player && b.simpleDomain) { dmg *= 1 - tune.simpleDomainBlock; if (rng() < 0.3) Combat.popup(b, 'SIMPLE DOMAIN', '#8ad0ff'); }
        else if (b === G.player && Prog.has('petalward') && b.ce > 2) { dmg *= 1 - tune.petalWardBlock; b.ce -= tune.petalWardCost * Lore.fx().cost; if (rng() < 0.3) Combat.popup(b, 'PETAL WARD', '#f39bb6'); Render.burst(b.x, b.y, b.z + 1, 2, 'ce', ['#f39bb6', '#fff'], 1, 0.6); }
        Combat.hit(d.caster, b, { dmg, kb: S.pull ? -4 : 1, stun: d.def.stunAll ? S.every + 0.1 : 0.12, noBlock: true, sureHit: true, pierce: !!S.pierce, tech: true, status: b === G.player && b.simpleDomain ? {} : S.status, hs: 'light', color: [d.def.line, '#fff'], from: { x: d.x, y: d.y } });
        if (S.slash) G.fx.push(slashFx(b.x, b.y, b.z + 0.8, d.def.line));
        if (S.erupt && rng() < 0.35) eruption(d, b.x + rand(-1, 1), b.y + rand(-1, 1));
        if (S.swap && rng() < 0.4) { const o = G.actors.find(o2 => o2 !== b && o2.alive && Combat.opp(d.caster, o2) && d.inside(o2)); if (o) { const tx = b.x, ty = b.y; b.x = o.x; b.y = o.y; o.x = tx; o.y = ty; Sound.play('clap'); } }
        if (S.crows) Render.burst(b.x, b.y, b.z + 1, 3, 'spark', ['#141018', '#e8b84a'], 3, 0.3);
        if (S.shards) Render.burst(b.x, b.y, b.z + 1.4, 6, 'shard', ['#bfe8ff', '#fff'], 3, 0.5);
        if (S.rot && b.alive) { b.rot = Math.min(tune.rotMax, (b.rot || 0) + S.rot); }
        if (S.heavy && b.z > 0.2) b.vz = Math.min(b.vz, -8);
        if (S.pull) { const ang = Math.atan2(d.caster.y - b.y, d.caster.x - b.x); b.vx += Math.cos(ang) * 5; b.vy += Math.sin(ang) * 5; }
      }
      if (S.summon && Combat.enemiesOf(d.caster).some(b => d.inside(b))) {
        const ang = rng() * TAU, x = d.x + Math.cos(ang) * d.r * 0.6, y = d.y + Math.sin(ang) * d.r * 0.6;
        if (S.summon === 'dog') Tech.summon(d.caster, null, x, y, { draw: 'dog', col: '#14101c', eye: '#8a7aff', life: 6, speed: 7, dmgK: 0.8, hp: 60 });
        else Tech.summon(d.caster, 'grinner', x, y, { draw: pick(['grinner', 'crawler', 'flyhead']), life: 6, dmgK: 0.7, hp: 80 });
      }
      if (S.resonate && Math.floor(d.t) % 3 === 0 && d.t % 1 < S.every) for (const b of Combat.enemiesOf(d.caster)) if (d.inside(b) && b.status.nailed > 0) { Sound.play('resonance'); Combat.hit(d.caster, b, { dmg: d.caster.dmg * 2, kb: 2, stun: 0.5, noBlock: true, tech: true }); }
      if (d.def.destroys) for (const p of G.zone.props) if (p.alive && p.hp > 0 && dist(p.x, p.y, d.x, d.y) < d.r) Combat.damageProp(p, 30);
    }
    if (d.def.bfEasy && d.caster.bfZone < 1) d.caster.bfZone = 1;
    if (d.def.heal && d.caster.alive) d.caster.hp = Math.min(d.caster.maxHp, d.caster.hp + d.caster.maxHp * d.def.heal * dt);
    if (d.def.luck && d.tick === S.every) d.caster.odds = Math.min(0.95, (d.caster.odds || 0) + 0.04);
    if (d.def.onBeat) d.caster.lastBeat = G.time - 1.1;
    if (d.def.freeSpeech) for (const k in d.caster.cds) if (k.startsWith('speech')) d.caster.cds[k] = Math.min(d.caster.cds[k], 0.5);
    if (d.def.shadowWarp && d.caster === G.player && (pressed('ShiftLeft') || pressed('ShiftRight'))) {
      const t = Combat.autoTarget(d.caster, d.r * 2); if (t) { const ang = Math.atan2(t.y - d.caster.y, t.x - d.caster.x); Tech.teleport(d.caster, t.x - Math.cos(ang) * 0.8, t.y - Math.sin(ang) * 0.8); d.caster.aim = ang; Combat.faceAim(d.caster); }
    }
    // ambient domain particles
    if (rng() < 0.6) { const ang = rng() * TAU, r = rng() * d.r; Render.burst(d.x + Math.cos(ang) * r, d.y + Math.sin(ang) * r, rand(0, 3), 1, d.def.music === 'volcano' ? 'ember' : 'ce', [d.def.line, '#fff'], 0.5, 1); }
  }
  /** A boss caught in your domain may answer with its own: the two clash. */
  function counterUnfurl(d) {
    if (d.caster !== G.player || G.clash) return;
    for (const b of G.actors) {
      if (!b.alive || !b.boss || !b.def0 || b.def0.noDomain || !b.def0.domain || !d.inside(b) || (b.cds.domain || 0) > 0) continue;
      if (rng() >= tune.bossCounterDomain) continue;
      b.state = 'move'; b.move = null; b.ce = Math.max(b.ce, tune.domainCost);
      if (expand(b)) { Combat.popup(b, 'COUNTER-UNFURL', '#ff5a6a'); return; }
    }
  }
  function pullInside(d) { for (const b of G.actors) if (b.alive && dist(b.x, b.y, d.x, d.y) < d.r + 2.5 && dist(b.x, b.y, d.x, d.y) > d.r) { const ang = Math.atan2(b.y - d.y, b.x - d.x); b.x = d.x + Math.cos(ang) * (d.r - 0.5); b.y = d.y + Math.sin(ang) * (d.r - 0.5); } }
  function eruption(d, x, y) { Sound.play('fire'); Render.burst(x, y, 0.2, 18, 'ember', ['#ffd24a', '#ff7a2a', '#c0392b'], 6, 0.9); G.fx.push({ t: 0, update(dt) { this.t += dt; return this.t < 0.5; }, draw() { const [sx, sy] = P(x, y, 0), h = Math.sin(this.t / 0.5 * Math.PI) * 26; pxPoly(g(), [sx - 4, sy, sx + 4, sy, sx + 2, sy - h, sx - 2, sy - h], '#ffd24a'); } }); }
  function slashFx(x, y, z, col) { const an = rng() * Math.PI; return { t: 0, update(dt) { this.t += dt; return this.t < 0.2; }, draw() { g().globalAlpha = 1 - this.t / 0.2; Tech.segment(x - Math.cos(an) * 0.8, y - Math.sin(an) * 0.8, z + 0.4, x + Math.cos(an) * 0.8, y + Math.sin(an) * 0.8, z - 0.4, 1, '#fff'); Tech.segment(x - Math.cos(an + 0.3) * 0.6, y - Math.sin(an + 0.3) * 0.6, z, x + Math.cos(an + 0.3) * 0.6, y + Math.sin(an + 0.3) * 0.6, z, 1, col); g().globalAlpha = 1; } }; }

  // ---- drawing ----------------------------------------------------------------------------
  /** True while the domain has replaced the world (the barrier is closed). */
  function covering() { const d = G.domain; return d && (d.state === 'active' || d.state === 'clash' || (d.state === 'cine' && d.t > 1.75)) || !!G.clash; }
  function drawBackdrop() {
    const d = G.clash ? null : G.domain, gg = g();
    if (G.clash) { drawSky(G.clash.a.def, 0, LW / 2 + G.clash.meter * LW / 2); drawSky(G.clash.b.def, LW / 2 + G.clash.meter * LW / 2, LW); return; }
    drawSky(d.def, 0, LW);
  }
  function drawSky(def, x0, x1) {
    const gg = g(), t = G.time;
    x0 = Math.max(0, Math.floor(x0)); x1 = Math.min(LW, Math.ceil(x1)); if (x1 <= x0) return;
    for (let y = 0; y < LH; y += 4) { gg.fillStyle = mix(def.sky[0], def.sky[1], y / LH); gg.fillRect(x0, y, x1 - x0, 4); }
    const m = def.music;
    if (def === DEFS.void || def === DEFS.mutuallove || def === DEFS.galaxy || def === DEFS.skyfall) {
      for (let i = 0; i < 140; i++) { const sx = (hash2(i, 1, 3) * LW + t * (2 + hash2(i, 2, 3) * 8)) % LW, sy = hash2(i, 3, 3) * LH; if (sx < x0 || sx > x1) continue; gg.fillStyle = i % 7 === 0 ? '#bfe8ff' : '#ffffff'; gg.fillRect(sx | 0, sy | 0, 1 + (i % 11 === 0), 1); }
      for (let i = 0; i < 4; i++) { const cx = LW / 2 + Math.cos(t * 0.2 + i * 1.7) * 120, cy = LH / 2 + Math.sin(t * 0.25 + i) * 60; gg.globalAlpha = 0.18; pxEllipse(gg, cx, cy, 50 + i * 10, 20 + i * 5, i % 2 ? def.line : '#7a3aff'); gg.globalAlpha = 1; }
      if (def === DEFS.void) for (let i = 0; i < 24; i++) { const an = i / 24 * TAU + t * 0.1; gg.globalAlpha = 0.25; pxLine(gg, LW / 2, LH / 2, LW / 2 + Math.cos(an) * 300, LH / 2 + Math.sin(an) * 300, 1, '#bfe8ff'); gg.globalAlpha = 1; }
    } else if (m === 'shrine') {
      for (let i = 0; i < 14; i++) { const hx = x0 + (i * 37 + 11) % Math.max(1, x1 - x0), L = 40 + hash2(i, 1, 1) * 60, sw = Math.sin(t * 0.9 + i) * 4; pxLine(gg, hx, 0, hx + sw, L, 1, '#3a0a10'); gg.fillStyle = '#5a1a20'; gg.fillRect(hx + sw - 1, L, 3, 1); gg.fillRect(hx + sw + 1, L - 3, 1, 3); gg.fillRect(hx + sw - 2, L - 2, 1, 2); }
    } else if (m === 'volcano') {
      for (let i = 0; i < 5; i++) { const cx = (i * 97 + 40) % LW; if (cx < x0 || cx > x1) continue; pxPoly(gg, [cx - 60, LH * 0.5, cx + 60, LH * 0.5, cx + 14, LH * 0.5 - 70 - i * 6, cx - 14, LH * 0.5 - 70 - i * 6], '#2a0a04'); pxPoly(gg, [cx - 10, LH * 0.5 - 70 - i * 6, cx + 10, LH * 0.5 - 70 - i * 6, cx + 4, LH * 0.5 - 76 - i * 6, cx - 4, LH * 0.5 - 76 - i * 6], '#ff7a2a'); }
    } else if (m === 'soulscape') {
      for (let i = 0; i < 30; i++) { const hx = (hash2(i, 5, 5) * LW + Math.sin(t + i) * 6), hy = hash2(i, 6, 5) * LH * 0.6; if (hx < x0 || hx > x1) continue; pxEllipse(gg, hx, hy, 4, 6, '#2a2a40'); for (let f = 0; f < 4; f++) pxLine(gg, hx - 3 + f * 2, hy - 5, hx - 3 + f * 2, hy - 10 - Math.sin(t * 3 + i + f) * 2, 1, '#2a2a40'); }
    } else if (m === 'shadowgarden') {
      for (let i = 0; i < 20; i++) { const sx = hash2(i, 7, 1) * LW; if (sx < x0 || sx > x1) continue; gg.globalAlpha = 0.4; pxLine(gg, sx, LH, sx + Math.sin(t + i) * 10, LH * 0.3, 3, '#000'); gg.globalAlpha = 1; }
    } else {
      for (let i = 0; i < 40; i++) { const sx = hash2(i, 8, 2) * LW, sy = (hash2(i, 9, 2) * LH - t * 10 * (1 + i % 3)) % LH; if (sx < x0 || sx > x1) continue; gg.fillStyle = def.line; gg.globalAlpha = 0.5; gg.fillRect(sx | 0, (sy + LH) % LH | 0, 1, 2); gg.globalAlpha = 1; }
    }
  }
  /** The domain floor, an iso disc with its own pattern. */
  function drawFloor() {
    const d = G.clash ? G.clash.b : G.domain, def = d.def, gg = g(), r = d.r;
    const [cx, cy] = P(d.x, d.y, 0), rx = r * 22.6, ry = r * 11.3;
    pxEllipse(gg, cx, cy + 3, rx + 2, ry + 2, '#000');
    pxEllipse(gg, cx, cy, rx, ry, def.floor);
    const t = G.time;
    if (def === DEFS.void) { for (let i = 0; i < 4; i++) pxRing(gg, cx, cy, rx * (0.25 + i * 0.25), ry * (0.25 + i * 0.25), '#1a2a6a'); }
    else if (def === DEFS.malevolent) { gg.fillStyle = '#4a0a10'; for (let i = 0; i < 30; i++) { const an = hash2(i, 1, 1) * TAU, rr = hash2(i, 2, 1); gg.fillRect(cx + Math.cos(an) * rx * rr, cy + Math.sin(an) * ry * rr, 3, 1); } drawSkulls(cx, cy, rx, ry); }
    else if (def === DEFS.coffin) { for (let i = 0; i < 18; i++) { const an = hash2(i, 3, 2) * TAU, rr = hash2(i, 4, 2) * 0.9; pxEllipse(gg, cx + Math.cos(an) * rx * rr, cy + Math.sin(an) * ry * rr, 6, 3, Math.sin(t * 3 + i) > 0 ? '#ff7a2a' : '#ffd24a'); } }
    else if (def === DEFS.chimera) { for (let i = 0; i < 12; i++) { const an = i / 12 * TAU + t * 0.3; gg.globalAlpha = 0.6; pxEllipse(gg, cx + Math.cos(an) * rx * 0.6, cy + Math.sin(an) * ry * 0.6, 12, 5, '#000'); gg.globalAlpha = 1; } }
    else if (def === DEFS.perfection) { for (let i = 0; i < 24; i++) { const an = hash2(i, 5, 3) * TAU, rr = hash2(i, 6, 3) * 0.9, hx = cx + Math.cos(an) * rx * rr, hy = cy + Math.sin(an) * ry * rr; for (let f = 0; f < 4; f++) pxLine(gg, hx - 2 + f, hy, hx - 2 + f, hy - 5 - Math.sin(t * 4 + i + f) * 2, 1, '#3a3a5a'); } }
    else if (def === DEFS.deepwell) { for (let i = 0; i < 6; i++) { const k = 1 - ((t * 0.3 + i / 6) % 1); gg.globalAlpha = 0.3 + (1 - k) * 0.5; pxRing(gg, cx, cy, rx * k, ry * k, '#5a3a9a'); } gg.globalAlpha = 1; pxEllipse(gg, cx, cy, 10, 5, '#000'); }
    else if (def === DEFS.overgrowth) { for (let i = 0; i < 40; i++) { const an = hash2(i, 11, 4) * TAU, rr = Math.sqrt(hash2(i, 12, 4)) * 0.95, hx = cx + Math.cos(an) * rx * rr, hy = cy + Math.sin(an) * ry * rr, sw = Math.sin(t * 2 + i) * 1; pxPoly(gg, [hx - 3, hy, hx + 3, hy, hx + sw, hy - 8 - (i % 3) * 3], i % 2 ? '#3a7a2a' : '#5aa84a'); if (i % 5 === 0) { gg.fillStyle = ['#f39bb6', '#ffe07a', '#ffffff'][i % 3]; gg.fillRect(hx + sw - 1, hy - 10 - (i % 3) * 3, 3, 2); } } }
    else if (def === DEFS.abyss) { for (let j = 0; j < 7; j++) { const yy = cy - ry + (j + 0.5) * ry * 2 / 7, half = rx * Math.sqrt(Math.max(0, 1 - ((yy - cy) / ry) ** 2)); for (let xx = -half; xx < half; xx += 3) { gg.fillStyle = (Math.floor(xx / 3) + j) % 4 ? '#14406a' : '#8ad0ff'; gg.fillRect(cx + xx, yy + Math.sin(xx * 0.08 + t * 2 + j) * 2, 2, 1); } } }
    else if (def === DEFS.mouldcellar) { for (let i = 0; i < 26; i++) { const an = hash2(i, 13, 4) * TAU, rr = hash2(i, 14, 4) * 0.9, hx = cx + Math.cos(an) * rx * rr, hy = cy + Math.sin(an) * ry * rr, sz = 3 + hash2(i, 15, 4) * 8; pxEllipse(gg, hx, hy, sz, sz / 2, i % 3 ? '#3a3a10' : '#5a6a1a'); gg.fillStyle = '#c8d84a'; gg.fillRect(hx, hy - 1 - Math.floor((t * 3 + i) % 4), 1, 1); } }
    else if (def === DEFS.fortunehall) { for (let j = -6; j <= 6; j++) for (let i = -10; i <= 10; i++) { const hx = cx + (i - j) * 11, hy = cy + (i + j) * 5.5; if (((hx - cx) / rx) ** 2 + ((hy - cy) / ry) ** 2 > 0.9) continue; gg.fillStyle = (i + j) & 1 ? '#3a2408' : '#5a3a10'; gg.fillRect(hx - 4, hy - 2, 9, 4); } for (let i = 0; i < 10; i++) { const an = hash2(i, 16, 4) * TAU + t * 0.5, rr = 0.6; ptext(gg, '7', cx + Math.cos(an) * rx * rr, cy + Math.sin(an) * ry * rr - 6, 1, '#ffd84f', 'center'); } }
    else if (def === DEFS.concert) { const k = (t * 1.25) % 1; for (let i = 0; i < 3; i++) { const kk = (k + i / 3) % 1; gg.globalAlpha = 1 - kk; pxRing(gg, cx, cy, rx * kk, ry * kk, '#e8a8ff', 2); } gg.globalAlpha = 1; for (let i = 0; i < 12; i++) { const an = i / 12 * TAU, bx = cx + Math.cos(an) * rx * 0.85, by = cy + Math.sin(an) * ry * 0.85, h = 4 + Math.abs(Math.sin(t * 6 + i)) * 10; gg.fillStyle = '#e8a8ff'; gg.fillRect(bx - 1, by - h, 3, h); } }
    else { pxRing(gg, cx, cy, rx * 0.7, ry * 0.7, def.line); for (let i = 0; i < 16; i++) { const an = i / 16 * TAU + t * 0.2; pxLine(gg, cx, cy, cx + Math.cos(an) * rx, cy + Math.sin(an) * ry, 1, shade(def.floor, 0.15)); } }
    if (def.swords) for (let i = 0; i < 18; i++) { const an = hash2(i, 7, 4) * TAU, rr = 0.3 + hash2(i, 8, 4) * 0.6, sx = cx + Math.cos(an) * rx * rr, sy = cy + Math.sin(an) * ry * rr; pxLine(gg, sx, sy, sx + 2, sy - 14, 1, '#e8eef8'); pxLine(gg, sx - 2, sy - 3, sx + 2, sy - 3, 1, '#c9a94b'); }
    pxRing(gg, cx, cy, rx, ry, def.line, 2);
    // the caster's structure at the back of the domain
    if (def === DEFS.malevolent) drawAltar(d);
    drawCentre(d);
    if (def === DEFS.coffin) { const [vx, vy] = P(d.x - 3, d.y - 3, 0); pxPoly(gg, [vx - 30, vy, vx + 30, vy, vx + 8, vy - 40, vx - 8, vy - 40], '#3a1a10'); pxPoly(gg, [vx - 8, vy - 40, vx + 8, vy - 40, vx + 4, vy - 44, vx - 4, vy - 44], '#ffd24a'); }
  }
  function drawSkulls(cx, cy, rx, ry) { const gg = g(); for (let i = 0; i < 10; i++) { const an = hash2(i, 9, 9) * TAU, rr = 0.5 + hash2(i, 10, 9) * 0.45, sx = cx + Math.cos(an) * rx * rr, sy = cy + Math.sin(an) * ry * rr; pxEllipse(gg, sx, sy - 2, 3, 3, '#d8d0c0'); gg.fillStyle = '#1a0a0a'; gg.fillRect(sx - 2, sy - 3, 1, 1); gg.fillRect(sx + 1, sy - 3, 1, 1); } }
  /** The Red Abattoir's altar: a stone slab under a beam of swinging hooks and cleavers, red lanterns either side. */
  function drawAltar(d) {
    const gg = g(), [sx, sy] = P(d.x - 2.5, d.y - 2.5, 0), t = G.time;
    pxPoly(gg, [sx - 22, sy - 2, sx + 22, sy - 2, sx + 18, sy - 12, sx - 18, sy - 12], '#3a2a2a'); pxPoly(gg, [sx - 18, sy - 12, sx + 18, sy - 12, sx + 14, sy - 16, sx - 14, sy - 16], '#5a3a3a');
    gg.fillStyle = '#8a1a24'; gg.fillRect(sx - 12, sy - 15, 24, 1); gg.fillRect(sx - 6, sy - 12, 3, 8); gg.fillRect(sx + 4, sy - 12, 2, 6); // runnels
    for (const o of [-30, 30]) { pxLine(gg, sx + o, sy - 2, sx + o, sy - 58, 3, '#1a0406'); }
    pxLine(gg, sx - 34, sy - 58, sx + 34, sy - 58, 3, '#1a0406'); pxLine(gg, sx - 38, sy - 62, sx + 38, sy - 62, 2, '#2a0a0e');
    for (let i = 0; i < 6; i++) {
      const hx = sx - 25 + i * 10, sw = Math.sin(t * 1.6 + i) * 3, L = 10 + (i % 3) * 5;
      pxLine(gg, hx, sy - 58, hx + sw, sy - 58 + L, 1, '#6a5a5a');
      if (i % 2) { pxPoly(gg, [hx + sw - 3, sy - 58 + L, hx + sw + 3, sy - 58 + L, hx + sw + 3, sy - 50 + L, hx + sw - 2, sy - 52 + L], '#c8c8d4'); gg.fillStyle = '#8a1a24'; gg.fillRect(hx + sw - 2, sy - 51 + L, 4, 1); }
      else { gg.fillStyle = '#c8c8d4'; gg.fillRect(hx + sw, sy - 58 + L, 1, 3); gg.fillRect(hx + sw - 2, sy - 55 + L, 3, 1); gg.fillRect(hx + sw - 2, sy - 57 + L, 1, 2); }
    }
    for (const o of [-40, 40]) { const ly = sy - 30 + Math.sin(t * 2 + o) * 1; pxEllipse(gg, sx + o, ly, 4, 6, '#c0213a'); gg.fillStyle = '#ffb060'; gg.fillRect(sx + o - 1, ly - 2, 2, 4); pxLine(gg, sx + o, ly - 6, sx + o, sy - 58, 1, '#1a0406'); }
  }
  /** Each domain's living centre: orbits, shadow eyes, sculptures, geysers, glyph pillars. */
  function drawCentre(d) {
    const gg = g(), def = d.def, t = G.time, [cx, cy] = P(d.x, d.y, 0), rx = d.r * 22.6, ry = d.r * 11.3;
    if (def.orbit) for (let i = 0; i < 3; i++) { const rr = 0.3 + i * 0.22, an = t * (0.8 - i * 0.2) + i * 2; pxRing(gg, cx, cy - 20, rx * rr, ry * rr * 0.6, '#2a3a8a'); const px = cx + Math.cos(an) * rx * rr, py = cy - 20 + Math.sin(an) * ry * rr * 0.6; pxEllipse(gg, px, py, 4 - i, 4 - i, i === 1 ? '#ff6a4a' : '#8ad0ff'); gg.fillStyle = '#fff'; gg.fillRect(px - 1, py - 1, 1, 1); }
    if (def === DEFS.malevolent) for (let i = 0; i < 4; i++) { const k = ((t * 1.3 + i * 0.27) % 1), an = hash2(i, Math.floor(t * 1.3 + i * 0.27), 6) * Math.PI, ox = (hash2(i, Math.floor(t * 1.3), 7) - 0.5) * rx * 1.2, oy = (hash2(i, Math.floor(t * 1.3), 8) - 0.5) * ry * 1.2; gg.globalAlpha = 1 - k; pxLine(gg, cx + ox - Math.cos(an) * 30, cy + oy - Math.sin(an) * 12, cx + ox + Math.cos(an) * 30, cy + oy + Math.sin(an) * 12, 1, '#ff5a6a'); gg.globalAlpha = 1; }
    if (def === DEFS.chimera) for (let i = 0; i < 10; i++) { const an = hash2(i, 2, 2) * TAU, rr = 0.3 + hash2(i, 3, 2) * 0.6, ex = cx + Math.cos(an) * rx * rr, ey = cy + Math.sin(an) * ry * rr, open = Math.sin(t * 1.5 + i * 2) > 0.3; if (open) { gg.fillStyle = '#8a7aff'; gg.fillRect(ex - 2, ey, 1, 1); gg.fillRect(ex + 2, ey, 1, 1); } }
    if (def === DEFS.coffin) for (let i = 0; i < 3; i++) { const k = (t * 0.7 + i * 0.33) % 1, an = i * 2.1 + 0.5, gx = cx + Math.cos(an) * rx * 0.6, gy = cy + Math.sin(an) * ry * 0.6, h = Math.sin(k * Math.PI) * 34; pxPoly(gg, [gx - 3, gy, gx + 3, gy, gx + 1, gy - h, gx - 1, gy - h], '#ff7a2a'); pxLine(gg, gx, gy, gx, gy - h * 0.8, 1, '#ffe07a'); }
    if (def === DEFS.perfection) for (let i = 0; i < 5; i++) { const an = i / 5 * TAU + 0.3, px = cx + Math.cos(an) * rx * 0.75, py = cy + Math.sin(an) * ry * 0.75; pxPoly(gg, [px - 5, py, px + 5, py, px + 4, py - 5, px - 4, py - 5], '#3a3a5a'); const w = Math.sin(t * 2 + i) * 2; pxEllipse(gg, px + w * 0.3, py - 11, 3 + Math.abs(w) * 0.3, 6, '#b8704a'); pxEllipse(gg, px + w * 0.5, py - 18, 2, 2, '#c88a5a'); }
    if (!def.orbit && def !== DEFS.malevolent && def !== DEFS.chimera && def !== DEFS.coffin && def !== DEFS.perfection) for (let i = 0; i < 6; i++) { const an = i / 6 * TAU + t * 0.25, px = cx + Math.cos(an) * rx * 0.85, py = cy + Math.sin(an) * ry * 0.85, h = 14 + Math.sin(t * 2 + i) * 4; gg.globalAlpha = 0.7; pxLine(gg, px, py, px, py - h, 2, def.line); gg.fillStyle = '#fff'; gg.fillRect(px - 1, py - h - 2 - ((t * 20 + i * 7) % 10), 2, 2); gg.globalAlpha = 1; }
  }
  /** The cinematic overlay (drawn on the full-size canvas). */
  function drawCinematic(ctx, W, H) {
    const c = G.cinematic; if (!c) return;
    if (c.kind === 'domain') {
      const d = c.d, t = c.t, def = d.def;
      const bar = Math.min(1, t / 0.25) * 72;
      // the barrier: a black dome grows from the caster then floods the screen
      if (t > 1.25) {
        const k = clamp((t - 1.25) / 0.55, 0, 1), [sx, sy] = Render.proj(d.caster.x, d.caster.y, 0.8);
        // jagged spokes of the barrier race out ahead of the dome
        const k2 = clamp((t - 1.1) / 0.5, 0, 1);
        ctx.strokeStyle = def.line; ctx.lineWidth = 3;
        for (let i = 0; i < 28; i++) { const an = i / 28 * TAU + hash2(i, 1, 9) * 0.2, L = k2 * (900 + hash2(i, 2, 9) * 700); ctx.beginPath(); ctx.moveTo(sx * 3, sy * 3); let x = sx * 3, y = sy * 3; for (let j = 1; j <= 4; j++) { const a2 = an + (hash2(i, j, 9) - 0.5) * 0.25; x = sx * 3 + Math.cos(a2) * L * j / 4; y = sy * 3 + Math.sin(a2) * L * j / 4 * 0.7; ctx.lineTo(x, y); } ctx.stroke(); }
        ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(sx * 3, sy * 3, k * 1600, k * 1100, 0, 0, TAU); ctx.fill();
        // the rim: a thick ring with glyph notches that turn
        ctx.strokeStyle = def.line; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(sx * 3, sy * 3, k * 1600, k * 1100, 0, 0, TAU); ctx.stroke();
        ctx.fillStyle = '#fff'; for (let i = 0; i < 36; i++) { const an = i / 36 * TAU + t * 0.8; ctx.fillRect(sx * 3 + Math.cos(an) * k * 1600 - 4, sy * 3 + Math.sin(an) * k * 1100 - 4, 8, 8); }
        ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(sx * 3, sy * 3, k * 1500, k * 1030, 0, 0, TAU); ctx.stroke();
      }
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, bar); ctx.fillRect(0, H - bar, W, bar);
      if (t > 0.25 && t < 1.6) {
        const k = clamp((t - 0.25) / 0.2, 0, 1), px = lerp(-W * 0.6, 0, k);
        // panel: the caster's face close up and the hand sign
        ctx.save(); ctx.translate(px, 0);
        ctx.fillStyle = 'rgba(0,0,0,0.9)'; ctx.fillRect(0, H * 0.22, W * 0.62, H * 0.56);
        ctx.fillStyle = def.line; ctx.fillRect(0, H * 0.22, W * 0.62, 4); ctx.fillRect(0, H * 0.78 - 4, W * 0.62, 4);
        drawPortrait(ctx, d.caster, 60, H * 0.27, 7);
        drawHandSign(ctx, def.sign, 380, H * 0.3, 7, d.caster, t);
        ctx.restore();
      }
      if (t > 0.6) {
        const k = clamp((t - 0.6) / 0.3, 0, 1);
        ctx.globalAlpha = k;
        ptext(ctx, 'DOMAIN UNFURLING', W - 40, H * 0.8 + 6, 3, '#e8e4f0', 'right');
        ptext(ctx, def.name, W - 40, H * 0.8 + 40, 5, def.line === '#000' ? '#fff' : mix(def.line, '#ffffff', 0.3), 'right');
        ctx.globalAlpha = 1;
      }
    } else if (c.kind === 'clash') {
      const cl = G.clash; if (!cl) return;
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, 60); ctx.fillRect(0, H - 60, W, 60);
      ptext(ctx, 'DOMAIN CLASH', W / 2, 74, 4, '#fff', 'center');
      const bw = 520, bx = W / 2 - bw / 2, by = 120, k = (cl.meter + 1) / 2;
      ctx.fillStyle = cl.a.def.line; ctx.fillRect(bx, by, bw * k, 16); ctx.fillStyle = cl.b.def.line; ctx.fillRect(bx + bw * k, by, bw * (1 - k), 16);
      ctx.fillStyle = '#fff'; ctx.fillRect(bx + bw * k - 2, by - 6, 4, 28);
      ptext(ctx, cl.a.def.name, bx, by + 26, 2, '#fff', 'left'); ptext(ctx, cl.b.def.name, bx + bw, by + 26, 2, '#fff', 'right');
      drawPortrait(ctx, cl.a.caster, bx - 140, by - 50, 3); drawPortrait(ctx, cl.b.caster, bx + bw + 20, by - 50, 3);
      for (let i = 0; i < 10; i++) { const yy = by + 8 + (hash2(i, Math.floor(G.time * 20), 2) - 0.5) * 30; ctx.fillStyle = i % 2 ? '#fff' : '#ffd84f'; ctx.fillRect(bx + bw * k + (hash2(i, Math.floor(G.time * 20), 3) - 0.5) * 60, yy, 3, 3); }
      ptext(ctx, 'MASH J AND K', W / 2, H - 46, 3, Math.floor(G.time * 6) % 2 ? '#ffd84f' : '#fff', 'center');
    } else if (c.kind === 'finisher' || c.kind === 'boss') {
      const bar = Math.min(1, c.t / 0.15) * 56;
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, bar); ctx.fillRect(0, H - bar, W, bar);
      if (c.kind === 'boss' && c.t > 0.4) {
        const k = clamp((c.t - 0.4) / 0.3, 0, 1); ctx.globalAlpha = k;
        ptext(ctx, c.title, W / 2, H * 0.62, 3, '#c8c0d8', 'center');
        ptext(ctx, c.name, W / 2, H * 0.62 + 34, 6, '#ff5a6a', 'center');
        ctx.globalAlpha = 1;
      }
    }
  }
  /** A big pixel portrait of an actor's head, for cinematics and the HUD. */
  function drawPortrait(ctx, a, x, y, s) {
    const [c, gc] = makeCanvas(40, 40);
    if (a.draw === 'human') Render.drawFigure(gc, a.look, Object.assign({}, POSES.stand, { head: 0 }), 20, 52, 1, 2, {});
    else Render.CURSE_DRAW[a.draw](gc, a, 20, 38, 1, G.time);
    ctx.imageSmoothingEnabled = false; ctx.drawImage(c, 0, 0, 40, 40, x, y, 40 * s, 40 * s);
  }
  /** Stylised hand signs, drawn big for the domain cinematic. */
  function drawHandSign(ctx, kind, x, y, s, a, t) {
    const skin = a.draw === 'human' ? (a.look.skin || '#f6d4b4') : '#9aa6c9', dk = shade(skin, -0.3), sleeve = a.draw === 'human' ? (OUTFITS[a.look.outfit || 0] || OUTFITS[0]).top : '#3a2a4a';
    const [c, gc] = makeCanvas(40, 36);
    pxPoly(gc, [4, 36, 14, 36, 16, 24, 8, 22], sleeve); pxPoly(gc, [36, 36, 26, 36, 24, 24, 32, 22], sleeve);
    if (kind === 'seal') { // one palm turned out, a spiral seal drawn on it, the other hand gripping the wrist
      pxPoly(gc, [11, 26, 25, 26, 26, 8, 12, 8], skin); for (let i = 0; i < 4; i++) pxLine(gc, 13 + i * 3, 8, 13 + i * 3, 3 + (i === 1 || i === 2 ? 0 : 2), 2, skin);
      const sc = a.techs && Tech.TECHS[a.techs[0]] ? Tech.TECHS[a.techs[0]].col : '#5ab0ff'; for (let i = 0; i < 10; i++) { const an = i * 0.9 + t * 4, r = 1 + i * 0.45; gc.fillStyle = sc; gc.fillRect(Math.round(19 + Math.cos(an) * r), Math.round(17 + Math.sin(an) * r), 1, 1); }
      pxPoly(gc, [8, 30, 26, 30, 26, 25, 8, 25], dk);
    } else if (kind === 'hooks') { // both hands hooked like meat hooks, fingers curled down, knuckles touching
      pxPoly(gc, [8, 24, 19, 24, 19, 14, 8, 14], skin); pxPoly(gc, [21, 24, 32, 24, 32, 14, 21, 14], dk);
      for (let i = 0; i < 4; i++) { pxLine(gc, 9 + i * 3, 14, 9 + i * 3, 10, 2, skin); pxLine(gc, 9 + i * 3, 10, 11 + i * 3, 9, 1, skin); pxLine(gc, 22 + i * 3, 14, 22 + i * 3, 10, 2, dk); pxLine(gc, 22 + i * 3, 10, 20 + i * 3, 9, 1, dk); }
      gc.fillStyle = '#8a1a24'; gc.fillRect(19, 16, 2, 6);
    } else if (kind === 'lantern') { // hands cupped around a small light, shadows thrown up the wrists
      pxPoly(gc, [9, 26, 19, 26, 19, 12, 12, 14], skin); pxPoly(gc, [31, 26, 21, 26, 21, 12, 28, 14], dk);
      pxEllipse(gc, 20, 17, 4, 4, '#8a7aff'); gc.fillStyle = '#fff'; gc.fillRect(19, 16, 2, 2);
      gc.fillStyle = '#000'; gc.globalAlpha = 0.4; gc.fillRect(9, 22, 22, 4); gc.globalAlpha = 1;
    } else if (kind === 'clasp') { // fingers interlocked
      pxPoly(gc, [10, 28, 30, 28, 30, 14, 10, 14], skin); for (let i = 0; i < 5; i++) { gc.fillStyle = i % 2 ? skin : dk; gc.fillRect(10 + i * 4, 10, 3, 6); } pxRect(gc, 10, 14, 20, 14, dk);
    } else if (kind === 'clap') { pxPoly(gc, [14, 28, 26, 28, 24, 6, 16, 6], skin); pxLine(gc, 20, 6, 20, 28, 1, dk); }
    else { // mudra: palms together, fingers up
      pxPoly(gc, [14, 28, 26, 28, 24, 10, 16, 10], skin); pxLine(gc, 20, 10, 20, 28, 1, dk); pxLine(gc, 16, 10, 17, 4, 2, skin); pxLine(gc, 24, 10, 23, 4, 2, dk);
    }
    ctx.imageSmoothingEnabled = false; ctx.drawImage(c, 0, 0, 40, 36, x, y, 40 * s, 36 * s);
  }
  function drawCollapse(ctx, W, H) {
    const c = G.collapseFx; if (!c) return;
    const k = c.t / 0.9;
    for (let i = 0; i < 26; i++) {
      const sx = hash2(i, 1, 4) * W, sy = hash2(i, 2, 4) * H, fall = k * k * 900 * (0.5 + hash2(i, 3, 4));
      ctx.fillStyle = i % 3 ? c.def.floor : c.def.line; ctx.globalAlpha = 1 - k;
      ctx.beginPath(); ctx.moveTo(sx, sy + fall); ctx.lineTo(sx + 50 + hash2(i, 5, 4) * 60, sy + 20 + fall); ctx.lineTo(sx + 20, sy + 70 + fall); ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  return { DEFS, expand, update, covering, drawBackdrop, drawFloor, drawCinematic, drawCollapse, drawPortrait, collapse };
})();
