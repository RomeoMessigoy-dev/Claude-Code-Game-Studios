// PROTOTYPE - NOT FOR PRODUCTION
// Question: does moving and fighting as a sorcerer feel fluid and powerful enough that you want to keep going from Grade 4 toward Special Grade?
// Date: 2026-12-20
// wincon.js — iteration 9: every technique's own WIN CONDITION. Not a description: a rule of the
// fight that only that technique has, that wins fights when you play to it, and that has a stated
// way to break it. Boundless Orbit's is Untouchable: while your cursed energy holds, nothing reaches
// you. Each entry is how you reach it, what it gives you, and what beats it.
// Hooks: intercept (a hit on you, before it lands), steady (no flinch), deal (your hit, before damage),
// after (your hit landed), taken (damage to you), cast, payBlood, status, kill, tick, hud.
'use strict';

const WinCon = (() => {
  const api = {};
  const W = (name, how, pay, breaks) => ({ name, how, pay, breaks });
  const DEF = {
    limitless: W('Untouchable', 'Keep your cursed energy above 20%.', 'The Orbit Wall is always up, block or no block: every hit stops short of you and costs CE instead of health. Clear Sight keeps it cheap: half the damage, paid in CE. No flinch, no knockback, and melee attackers bounce off.', 'A domain\'s sure-hit, a no-energy fighter (Iron Vow Body), a nullifying weapon, a guard-crushing heavy, or running your CE dry.'),
    shrine: W('Cleave', 'Open a foe to a full Edge Count (5 cuts).', 'The next technique cut on it cleaves: everything within 3 tiles of it takes the same cut, unblockable.', 'Foes that never stay in your sight long enough to take 5 cuts; switching targets resets the count.'),
    tenshadows: W('Pack Hunt', 'Fight beside your shades.', 'Every shade within 2.5 tiles of your target adds 20% to your hits on it (up to 3 shades, +60%).', 'Area attacks that break shades; a shade broken must rest.'),
    flames: W('Kindling', 'Set foes alight.', 'Burning foes take 40% more from everything you do, and a foe that dies burning bursts and sets everything within 2.5 tiles alight: fire spreads through a pack.', 'Water puts the fire out; soaked foes do not catch.'),
    idle: W('Soul Grip', 'Strike a foe from point blank (within 2 tiles).', 'For 4 s you hold its soul: your techniques on it do 40% more and always make it flinch, through armour and poise.', 'Keeping you at range; the grip fades in 4 s.'),
    blood: W('Blood Price', 'Run short of cursed energy.', 'You never run dry: a technique you cannot afford is paid in blood instead (1 HP for every 2 CE short).', 'It will not take you below 10% health: then you are truly empty.'),
    boogie: W('Lost Track', 'Swap (your first ability) with foes nearby.', 'Every foe within 6 tiles loses track of you for 1.8 s (bosses 0.9 s): their attacks swing at where you were.', 'Sure-hits and areas that do not need to find you.'),
    speech: W('Absolute Word', 'Speak while your strain is under 40.', 'Your freezes and stops hold on bosses for their full length, where bosses normally shrug off 60% of them.', 'Strain: speak too often and the word weakens, then your voice gives out.'),
    strawdoll: W('Effigy', 'Drive a nail 3 deep into a foe.', 'While it stays nailed, it is your effigy: 30% of every hit you land on anyone also lands on it, wherever it is.', 'The nail wears off; pull the nails out by killing you first.'),
    ratio: W('Seven-Three', 'Expose a weak point (4 strikes on one foe).', 'Every technique hit on an exposed foe takes 2 s off all your other cooldowns: chain technique into technique.', 'Fights against many foes where you cannot stay on one.'),
    csm: W('Legion', 'Keep summoned curses on the field.', 'Each summon standing takes 12% off every hit you take (up to 48%).', 'Area attacks that wipe the summons.'),
    copy: W('Mirror Match', 'Copy a foe\'s technique, then use it.', 'Turned on the foe you copied it from, it hits twice as hard and stuns it for 1 s.', 'Foes with no technique to copy.'),
    projection: W('Frame Skip', 'Move fast to bank frames (12 of 24).', 'The next hit that would land is skipped: you are a frame ahead and it misses. Costs 12 frames.', 'Getting hit resets the frames; standing still banks nothing; sure-hits.'),
    construction: W('Fortify', 'Stand within 1.6 tiles of a crate you built (Construct Wall).', 'Shots and strikes from more than 2.5 tiles away hit the crate instead of you.', 'Close-up strikes, and the crates break.'),
    sky: W('Sky Lock', 'Hit a foe in the air with a technique.', 'It is thrown up again and cannot act until it lands, up to 4 times in a row (bosses once).', 'Foes you cannot get off the ground.'),
    blackbird: W('Murder', 'Gather a full flock of 5 crows.', 'The flock dives on any non-boss foe within 7 tiles under 25% health and finishes it, at the cost of one crow.', 'Bosses; losing crows by being out of a fight.'),
    ice: W('Permafrost', 'Freeze the same foe 3 times within 10 s.', 'The third freeze does not thaw: it holds for 6 s (bosses 1.5 s) or until you shatter it.', 'Fire thaws; a heavy hit shatters it early.'),
    starrage: W('Critical Mass', 'Store 100 mass under Mass Increase.', 'Your next technique hit lands as a meteor: the target and everything within 3 tiles is knocked down.', 'Foes that will not hit you while you are heavy.'),
    restriction: W('Unsensed', 'Strike a foe that is not facing you.', 'With no cursed energy it cannot feel you coming: every such hit is critical and does 50% more. Sure-hits already miss you.', 'Facing it head on; foes that keep turning to you.'),
    divergent: W('Collapse', 'Land 3 lagging impacts on one foe within 5 s.', 'The third breaks it: an extra impact and a 1.6 s stun, armour or not.', 'Foes that keep you out of strike range.'),
    gravity: W('Crushing Field', 'Knock foes down near you (within 3 tiles).', 'They cannot get up while you stand over them: pinned for up to 3.5 s (bosses 1.2 s), and Heavy Ground makes every hit on them 30% harder.', 'Being pushed away from them; foes that never go down.'),
    plants: W('Overgrowth', 'Stay rooted for 3 s.', 'You become the grove: 3% health a second, and every second roots lash everything within 3 tiles and hold it.', 'Anything that makes you move: moving ends it.'),
    tides: W('Undertow', 'Hit a soaked foe.', 'Every other soaked foe within 4.5 tiles is dragged toward it: the pack is pulled into one place.', 'Fire dries them; foes that stay dry.'),
    rot: W('Wither', 'Rot a foe to 5 stacks.', 'A foe rotting that deep is too weak to hurt you: its hits on you do 40% less.', 'Rot falls off over time; foes you cannot touch.'),
    luck: W('House Edge', 'Hit the jackpot.', 'For the whole jackpot every hit you land is critical and your cooldowns run twice as fast.', 'The odds: the jackpot has to come first.'),
    puppet: W('Body Double', 'Keep the puppet within 6 tiles.', 'A hit worth 6% of your health or more swaps you with the puppet: it takes the hit, not you. Every 6 s.', 'A broken puppet; the swap needs 6 s to wind again.'),
    sound: W('Feedback', 'Hit a foe still reeling from your sound.', 'Each time, the stun lasts 50% longer (up to 3 s), and it works on bosses too.', 'Missing the window: once it recovers, the feedback is gone.'),
    earth: W('Mountain', 'Hold 3 stone plates.', 'You are unshakeable: hits still hurt, but nothing makes you flinch, so you trade blows and keep your combo.', 'Each hit you take breaks a plate.'),
    hair: W('Leash', 'Tether a foe with a hair hit.', 'While tethered it cannot get more than 4 tiles from you: nobody escapes.', 'The tether lasts 3 s; reeling it in spends it.'),
    burst: W('Chain Reaction', 'Kill a foe with a blast (within 2 s of a technique).', 'Its body goes off too: a 2.5-tile explosion that can kill again and keep the chain going.', 'Spread-out foes; your own health pays for the blasts.'),
  };
  api.DEF = DEF;
  api.of = id => DEF[id] || null;

  const isP = a => !!a && a === G.player && !!Prog.save;
  const T = a => a.techs[0];
  const pop = (b, t, c) => Combat.popup(b, t, c);
  /** A popup that shows at most once a second per actor and text. */
  function popT(b, t, c) { b._wp = b._wp || {}; if (G.time - (b._wp[t] || -9) < 1) return; b._wp[t] = G.time; pop(b, t, c); }
  function st(a) { if (!a.win || a.win.id !== T(a)) a.win = { id: T(a), n: 0 }; return a.win; }
  const foes = a => Combat.enemiesOf(a).filter(c => c.alive && !c.dummy);
  api.counts = {}; // checks read this: how often each win condition fired
  const fired = (id) => { api.counts[id] = (api.counts[id] || 0) + 1; };

  /** A hit is about to land on the player. True: it never touches you. */
  api.intercept = function (src, b, info) {
    if (!isP(b) || !src || src === b || !Combat.opp(src, b)) return false;
    const id = T(b), w = st(b);
    if (src.lostT > G.time && !info.sureHit) { popT(src, 'LOST YOU', '#e8b84a'); fired('boogie'); return true; }
    if (id === 'limitless') {
      const breaks = info.sureHit || info.nullify || (src.techs && src.techs[0] === 'restriction') || (src.ai && src.ai.crush && info.hs === 'heavy');
      if (!breaks && b.ce >= b.maxCe * tune.orbitMin) {
        b.ce = Math.max(0, b.ce - Math.max(1, info.dmg * tune.orbitDrain));
        if (!info.tech && src.kind && src.x !== undefined) { const an = Math.atan2(src.y - b.y, src.x - b.x); src.vx = Math.cos(an) * 5; src.vy = Math.sin(an) * 5; }
        const an2 = Math.atan2((info.from ? info.from.y : src.y) - b.y, (info.from ? info.from.x : src.x) - b.x);
        Render.ring(b.x + Math.cos(an2) * 0.5, b.y + Math.sin(an2) * 0.5, b.z + 0.8, 0.2, 0.7, '#8ad0ff', 0.25, 2);
        popT(b, 'ORBIT WALL', '#8ad0ff'); Sound.play('block', 1.5); fired('limitless');
        return true;
      }
      if (breaks && !(w.brokeT > G.time)) { w.brokeT = G.time + 1.5; pop(b, info.sureHit ? 'SURE-HIT: WALL BYPASSED' : 'WALL BYPASSED', '#ff8a8a'); }
      return false;
    }
    if (id === 'projection' && (b.sig || 0) >= tune.frameSkip && !info.sureHit) {
      b.sig -= tune.frameSkip; b.iframes = 0.25;
      const an = Math.atan2(b.y - src.y, b.x - src.x) + Math.PI / 2; b.vx += Math.cos(an) * 6; b.vy += Math.sin(an) * 6;
      b.ghosts.push({ x: b.x, y: b.y, z: b.z, pose: Object.assign({}, b.pose), f: b.facing, life: 1, col: '#7aff9a' });
      popT(b, 'FRAME SKIP', '#7aff9a'); Sound.play('dodge'); fired('projection');
      return true;
    }
    if (id === 'puppet') {
      const pp = b.puppet;
      if (pp && pp.alive && dist(pp.x, pp.y, b.x, b.y) < 6 && !(w.dblCd > G.time) && info.dmg >= b.maxHp * 0.06 && !info.sureHit) {
        w.dblCd = G.time + tune.bodyDoubleCd; const x = b.x, y = b.y; b.x = pp.x; b.y = pp.y; pp.x = x; pp.y = y; b.iframes = 0.3;
        Combat.hurt(pp, info.dmg, src, {}); pop(b, 'BODY DOUBLE', '#c8a878'); Sound.play('clap'); Render.burst(x, y, 0.8, 10, 'spark', ['#c8a878', '#fff'], 3, 0.4); fired('puppet');
        return true;
      }
      return false;
    }
    if (id === 'construction') {
      const fx = info.from ? info.from.x : src.x, fy = info.from ? info.from.y : src.y;
      if (dist(fx, fy, b.x, b.y) > 2.5) {
        const cr = (G.zone.props || []).find(p => p.built && p.alive && dist(p.x, p.y, b.x, b.y) < 1.6);
        if (cr) { Combat.damageProp(cr, info.dmg, Math.atan2(b.y - fy, b.x - fx)); popT(b, 'COVER', '#c8b8a8'); fired('construction'); return true; }
      }
    }
    return false;
  };
  /** True: the player does not flinch from this hit. */
  api.steady = function (b) {
    if (!isP(b)) return false;
    if (T(b) === 'earth' && (b.sig || 0) >= 3) { popT(b, 'UNSHAKEABLE', '#b8946a'); fired('earth'); return true; }
    return false;
  };
  /** The player's hit, before damage. Returns a multiplier; may mark this hit (info is a copy per target). */
  api.deal = function (a, b, info) {
    const id = T(a); let k = 1;
    switch (id) {
      case 'shrine': if (info.tech && !info.lagged && (b.cuts || 0) >= 5) info.cleave = true; break;
      case 'tenshadows': { const n = Math.min(3, (a.summons || []).filter(s => s.alive && dist(s.x, s.y, b.x, b.y) < 2.5).length); if (n) { k *= 1 + tune.packHunt * n; info.pack = n; } break; }
      case 'flames': if (b.status.burn > 0) { k *= 1 + tune.kindling; fired('flames'); } break;
      case 'idle': if (info.tech && b.soulGrip > G.time) { k *= 1.4; b.poiseDmg = 999; info.gripped = true; fired('idle'); } break;
      case 'copy': if (info.tech && a.mirrorOf === b && G.time - a.mirrorT < 3) { k *= 2; info.mirror = true; fired('copy'); } break;
      case 'starrage': if (info.tech && (a.sig || 0) >= tune.criticalMass) info.meteor = true; break;
      case 'restriction': if (!info.lagged && b.ai && Math.abs(angleDiff(b.aim, Math.atan2(a.y - b.y, a.x - b.x))) > 1.7) { info.crit = true; k *= 1.5; info.unsensed = true; fired('restriction'); } break;
      case 'sound':
        if (info.tech && b.state === 'hit' && b.soundHitT > G.time) { b.fb = Math.min(4, (b.fb || 0) + 1); info.stun = Math.min(3, (info.stun || 0.35) * (1 + 0.5 * b.fb)) * (b.boss ? 2 : 1); info.feedback = b.fb; fired('sound'); }
        else if (info.tech) b.fb = 0;
        break;
      case 'luck': if (a.buffs.jackpot) { info.crit = true; fired('luck'); } break;
    }
    return k;
  };
  /** The player's hit landed. */
  api.after = function (a, b, info, dmg) {
    const id = T(a);
    if (info.cleave) {
      pop(b, 'CLEAVE', '#ff3a4a'); fired('shrine'); Render.ring(b.x, b.y, 0.4, 0.3, 3, '#ff3a4a', 0.3, 2);
      for (const c of foes(a)) if (c !== b && dist(c.x, c.y, b.x, b.y) < 3) Combat.hit(a, c, { dmg, kb: 3, stun: 0.3, tech: true, lagged: true, noBlock: true, hs: 'heavy', color: ['#ff3a4a', '#fff'] });
    }
    if (info.pack) { popT(b, 'PACK x' + info.pack, '#8a7aff'); fired('tenshadows'); }
    if (id === 'idle' && !info.tech && b.alive && dist(a.x, a.y, b.x, b.y) <= 2) { if (!(b.soulGrip > G.time)) pop(b, 'SOUL GRIP', '#9ad0ff'); b.soulGrip = G.time + 4; }
    if (info.gripped) popT(b, 'SOUL TORN', '#9ad0ff');
    if (id === 'strawdoll' && !info.effigy && dmg > 0) for (const c of foes(a)) if (c !== b && (c.nails || 0) >= 3 && c.status.nailed > 0) { Combat.hurt(c, Math.max(1, Math.round(dmg * tune.effigy)), a, {}); popT(c, 'EFFIGY', '#e8a84a'); fired('strawdoll'); }
    if (id === 'ratio' && info.tech && b.marked) { let n = 0; for (const k in a.cds) if (k.indexOf('ratio') === 0 && a.cds[k] > 0) { a.cds[k] = Math.max(0, a.cds[k] - tune.sevenThree); n++; } if (n) { popT(a, '7:3 RESET', '#e8d84a'); fired('ratio'); } }
    // stuns and launches go on a zero-length timer: the hit's own reaction is set after this hook and would overwrite them
    const later = fn => Combat.setTimeoutStep(a, 0, () => { if (b.alive) fn(); });
    if (info.mirror && b.alive) { later(() => Combat.stagger(b, 1)); pop(b, 'MIRROR MATCH', '#e8e4f0'); }
    if (id === 'sky' && info.tech && b.alive && !b.grounded) {
      if (G.time - (b.skyT || -9) > 3) b.skyN = 0;
      if ((b.skyN || 0) < (b.boss ? 1 : tune.skyLocks)) { b.skyN = (b.skyN || 0) + 1; b.skyT = G.time; later(() => { b.vz = Math.max(b.vz, 5); b.juggle = 1; b.knockdown = false; b.state = 'hit'; b.st = Math.max(b.st, 0.9); b.move = null; }); pop(b, 'SKY LOCK ' + b.skyN, '#9ad8ff'); fired('sky'); }
    }
    if (info.meteor) {
      pop(b, 'CRITICAL MASS', '#ffd84f'); fired('starrage'); Render.shake(7, 0.4); Render.ring(b.x, b.y, 0.2, 0.3, 3, '#ffd84f', 0.4, 3); Sound.play('explode');
      Combat.hitArea(a, b.x, b.y, 3, { dmg: dmg * 0.6, kb: 9, lift: 3, knockdown: true, tech: true, lagged: true, noBlock: true, hs: 'heavy', props: false, color: ['#ffd84f', '#fff'] });
    }
    if (id === 'divergent' && info.lagged && !info.crow && !info.collapse && b.alive) {
      if (G.time - (b.lagT || -9) > 5) b.lagN = 0;
      b.lagN = (b.lagN || 0) + 1; b.lagT = G.time;
      if (b.lagN >= 3) { b.lagN = 0; delete b.buffs.armor; b.poiseDmg = 0; Combat.hurt(b, Math.max(1, Math.round(dmg)), a, {}); later(() => Combat.stagger(b, 1.6)); pop(b, 'COLLAPSE', '#8ad0ff'); Sound.play('hitHeavy'); fired('divergent'); }
    }
    if (id === 'tides' && b.status.wet > 0 && b.alive) {
      let n = 0; for (const c of foes(a)) if (c !== b && c.status.wet > 0 && dist(c.x, c.y, b.x, b.y) < 4.5) { const an = Math.atan2(b.y - c.y, b.x - c.x); c.vx += Math.cos(an) * 7; c.vy += Math.sin(an) * 7; n++; }
      if (n) { popT(b, 'UNDERTOW', '#5ab0ff'); fired('tides'); }
    }
    if (id === 'sound' && info.tech && b.alive) { b.soundHitT = G.time + 1.2; if (info.feedback) popT(b, 'FEEDBACK x' + (1 + 0.5 * info.feedback).toFixed(1), '#e8a8ff'); }
    if (info.unsensed) popT(b, 'UNSENSED', '#e8e4f0');
  };
  /** Damage about to be taken by the player. */
  api.taken = function (a, src, info, dmg) {
    const id = T(a);
    if (id === 'csm') { const n = (a.summons || []).filter(s => s.alive).length; if (n && dmg > 0) { dmg *= 1 - Math.min(tune.legionMax, tune.legion * n); fired('csm'); } }
    if (id === 'rot' && src && (src.rot || 0) >= tune.witherAt && dmg > 0) { dmg *= 1 - tune.wither; popT(src, 'WITHERED', '#a8b83a'); fired('rot'); }
    return dmg;
  };
  /** The player cast a technique. */
  api.cast = function (a, slot) {
    if (T(a) === 'boogie' && slot === 0) {
      for (const c of foes(a)) if (dist(c.x, c.y, a.x, a.y) < 6) { c.lostT = G.time + tune.lostTrack * (c.boss ? 0.5 : 1); if (c.ai) c.ai.tell = 0; pop(c, '?', '#e8b84a'); }
    }
  };
  /** Blood Price: pay a technique you cannot afford with health. True: paid, a.ce now covers it. */
  api.payBlood = function (a, cost) {
    if (!isP(a) || T(a) !== 'blood') return false;
    const hp = (cost - a.ce) * tune.bloodPrice;
    if (a.hp - hp < a.maxHp * 0.1) return false;
    a.hp -= hp; a.ce = cost; pop(a, 'BLOOD PRICE -' + Math.ceil(hp) + ' HP', '#c0213a'); Render.burst(a.x, a.y, a.z + 1, 8, 'blood', ['#c0213a', '#6a0a14'], 2, 0.6); fired('blood');
    return true;
  };
  /** A status is being put on b by src. Returns its length. */
  api.status = function (b, k, t, src) {
    if (!src || !isP(src) || b === src || !b.ai) return t;
    const id = T(src);
    if (id === 'speech' && b.boss && (k === 'frozen' || k === 'stop') && (src.sigStrainAt || 0) < tune.absoluteStrain) { t /= 0.4; popT(b, 'ABSOLUTE WORD', '#ff8a8a'); fired('speech'); }
    if (id === 'ice' && k === 'frozen' && !src.inBrittle) {
      b.frostLog = (b.frostLog || []).filter(x => G.time - x < 10); b.frostLog.push(G.time);
      if (b.frostLog.length >= 3) { b.frostLog = []; t = b.boss ? Math.max(t, 1.5) : tune.permafrost; pop(b, 'PERMAFROST', '#bfe8ff'); fired('ice'); }
    }
    return t;
  };
  /** A foe died. */
  api.kill = function (b, killer) {
    const p = G.player; if (!p || !Prog.save) return;
    const id = T(p), w = st(p);
    if (id === 'flames' && b.status.burn > 0) {
      pop(b, 'KINDLING', '#ff7a2a'); fired('flames');
      Combat.setTimeoutStep(p, 0.15, () => { Render.burst(b.x, b.y, 0.6, 14, 'ember', ['#ffd24a', '#ff7a2a', '#c0392b'], 4, 0.7); Combat.hitArea(p, b.x, b.y, 2.5, { dmg: Tech.base(p, 0.4), kb: 3, stun: 0.2, tech: true, lagged: true, props: false, status: { burn: 3 }, hs: 'light', color: ['#ff7a2a', '#fff'] }); });
    }
    if (id === 'burst' && killer === p && ((p.lastCast && G.time - p.lastCast.t < 2) || w.chainUntil > G.time)) {
      w.chainUntil = G.time + 1.5; pop(b, 'CHAIN REACTION', '#ff6a3a'); fired('burst');
      Combat.setTimeoutStep(p, 0.25, () => { Sound.play('explode'); Render.shake(5, 0.3); Render.burst(b.x, b.y, 0.6, 20, 'ember', ['#ff6a3a', '#ffd84f', '#fff'], 5, 0.6); Combat.hitArea(p, b.x, b.y, tune.chainR, { dmg: Tech.base(p, 1.2), kb: 8, lift: 2, knockdown: true, tech: true, lagged: true, noBlock: true, props: false, hs: 'heavy', color: ['#ff6a3a', '#fff'] }); });
    }
  };
  /** Every step for the player. */
  api.tick = function (a, dt) {
    if (!isP(a) || !a.alive) return;
    const id = T(a), w = st(a);
    if (id === 'gravity') for (const c of foes(a)) {
      if (c.state === 'down' && dist(c.x, c.y, a.x, a.y) < tune.crushR) { const cap = c.boss ? 1.2 : 3.5; if ((c.pinT || 0) < cap) { c.pinT = (c.pinT || 0) + dt; c.st = Math.max(c.st, 0.15); if (!c.pinSaid) { c.pinSaid = true; pop(c, 'CRUSHED', '#b08aff'); fired('gravity'); } } }
      else if (c.state !== 'down') { c.pinT = 0; c.pinSaid = false; }
    }
    if (id === 'plants') {
      if ((a.sig || 0) >= 1) {
        w.root = (w.root || 0) + dt;
        if (w.root >= tune.overgrowAt) {
          if (!w.grown) { w.grown = true; pop(a, 'OVERGROWTH', '#6fd06a'); fired('plants'); }
          a.hp = Math.min(a.maxHp, a.hp + a.maxHp * tune.overgrowHeal * dt);
          w.lash = (w.lash || 0) - dt;
          if (w.lash <= 0) { w.lash = 1; Render.ring(a.x, a.y, 0.1, 0.3, 3, '#6fd06a', 0.4, 2); Combat.hitArea(a, a.x, a.y, 3, { dmg: Tech.base(a, 0.45), kb: 1, stun: 0.3, tech: true, lagged: true, props: false, status: { nailed: 1.2 }, hs: 'light', color: ['#6fd06a', '#fff'] }); }
        }
      } else { w.root = 0; w.grown = false; }
    }
    if (id === 'hair') {
      const b = a.sigTarget;
      if (b && b.alive && b.tether > G.time) {
        const d = dist(a.x, a.y, b.x, b.y);
        if (d > tune.leash) { const nx = a.x + (b.x - a.x) * tune.leash / d, ny = a.y + (b.y - a.y) * tune.leash / d; if (World.free(G.zone, Math.floor(nx), Math.floor(ny))) { b.x = nx; b.y = ny; b.vx *= 0.3; b.vy *= 0.3; } popT(b, 'LEASHED', '#e86a9a'); fired('hair'); }
      }
    }
    if (id === 'blackbird' && (a.sig || 0) >= 5) {
      w.murT = (w.murT || 0) - dt;
      if (w.murT <= 0) {
        w.murT = 0.8;
        const c = foes(a).find(c2 => !c2.boss && c2.hp <= c2.maxHp * tune.murderAt && dist(c2.x, c2.y, a.x, a.y) < 7);
        if (c) { a.sig -= 1; pop(c, 'MURDER', '#8a7aaa'); Sound.play('crow'); Render.burst(c.x, c.y, c.z + 1.4, 12, 'spark', ['#1a1424', '#5a4a7a', '#fff'], 4, 0.5); Combat.hit(a, c, { dmg: c.hp + 5, kb: 2, stun: 0.3, tech: true, crow: true, lagged: true, noBlock: true, hs: 'heavy', color: ['#5a4a7a', '#fff'] }); if (c.alive) Combat.hurt(c, c.hp + 1, a, {}); fired('blackbird'); }
      }
    }
    if (id === 'luck' && a.buffs.jackpot) for (const k in a.cds) if (a.cds[k] > 0) a.cds[k] -= dt;
  };
  /** Untouchable shows: a faint orbit of motes turns around you while the wall is up. */
  api.drawWorld = function () {
    const p = G.player; if (!p || !p.alive || !Prog.save || T(p) !== 'limitless' || p.ce < p.maxCe * tune.orbitMin) return;
    const g = Render.g, n = 12, k = p.ce / p.maxCe;
    g.globalAlpha = 0.35 + 0.35 * k;
    for (let i = 0; i < n; i++) { const an = G.time * 1.4 + i / n * TAU, [sx, sy] = Render.proj(p.x + Math.cos(an) * 0.8, p.y + Math.sin(an) * 0.8, p.z + 0.9 + Math.sin(an * 2 + G.time) * 0.12); g.fillStyle = i % 3 ? '#8ad0ff' : '#ffffff'; g.fillRect(sx, sy, i % 3 ? 1 : 2, 1); }
    g.globalAlpha = 1;
  };
  /** The win condition line on the hotbar: name, whether it is live, and a short state. */
  api.hud = function (a) {
    const id = T(a), D = DEF[id]; if (!D) return null;
    const s = a.sig || 0, w = st(a), fs = foes(a), near = fs.filter(c => dist(c.x, c.y, a.x, a.y) < 9), tgt = a.sigTarget && a.sigTarget.alive ? a.sigTarget : null;
    const R = (on, label) => ({ name: D.name, on: !!on, label });
    switch (id) {
      case 'limitless': { const on = a.ce >= a.maxCe * tune.orbitMin; return R(on, on ? 'WALL UP: HITS STOP SHORT' : 'CE UNDER 20%: WALL DOWN'); }
      case 'shrine': return R(tgt && tgt.cuts >= 5, tgt && tgt.cuts >= 5 ? 'CLEAVE READY' : 'EDGE ' + (tgt ? tgt.cuts || 0 : 0) + '/5');
      case 'tenshadows': { const n = (a.summons || []).filter(x => x.alive).length; return R(n, n ? n + ' SHADES OUT' : 'SEND SHADES IN'); }
      case 'flames': { const n = near.filter(c => c.status.burn > 0).length; return R(n, n ? n + ' BURNING: +40%' : 'SET THEM ALIGHT'); }
      case 'idle': { const n = near.filter(c => c.soulGrip > G.time).length; return R(n, n ? 'SOUL GRIP' : 'STRIKE POINT BLANK'); }
      case 'blood': return R(a.hp > a.maxHp * 0.1, 'HEALTH PAYS FOR CE');
      case 'boogie': { const n = near.filter(c => c.lostT > G.time).length; return R(n, n ? n + ' LOST YOU' : 'SWAP TO VANISH'); }
      case 'speech': { const on = s < tune.absoluteStrain; return R(on, on ? 'ABSOLUTE' : 'STRAIN TOO HIGH'); }
      case 'strawdoll': { const n = fs.filter(c => (c.nails || 0) >= 3 && c.status.nailed > 0).length; return R(n, n ? n + ' EFFIGY' : 'NAIL 3 DEEP'); }
      case 'ratio': { const n = near.filter(c => c.marked).length; return R(n, n ? '7:3 READY' : 'EXPOSE A WEAK POINT'); }
      case 'csm': { const n = (a.summons || []).filter(x => x.alive).length; return R(n, n ? '-' + Math.round(Math.min(tune.legionMax, tune.legion * n) * 100) + '% DAMAGE' : 'SUMMON TO SHIELD'); }
      case 'copy': return R(a.copied, a.copied ? 'USE IT ON ITS OWNER' : 'COPY A FOE');
      case 'projection': return R(s >= tune.frameSkip, s >= tune.frameSkip ? 'FRAME SKIP READY' : 'RUN TO BANK FRAMES');
      case 'construction': { const on = (G.zone.props || []).some(p => p.built && p.alive && dist(p.x, p.y, a.x, a.y) < 1.6); return R(on, on ? 'IN COVER' : 'BUILD COVER'); }
      case 'sky': { const n = near.filter(c => !c.grounded).length; return R(n, n ? n + ' IN THE AIR' : 'LAUNCH, THEN CAST'); }
      case 'blackbird': return R(s >= 5, s >= 5 ? 'MURDER READY' : s + '/5 CROWS');
      case 'ice': { const n = near.filter(c => (c.frostLog || []).filter(x => G.time - x < 10).length >= 2).length; return R(n, n ? 'NEXT FREEZE HOLDS' : 'FREEZE ONE 3 TIMES'); }
      case 'starrage': return R(s >= tune.criticalMass, s >= tune.criticalMass ? 'CRITICAL MASS' : 'MASS ' + Math.floor(s) + '/' + tune.criticalMass);
      case 'restriction': return R(true, 'HIT THEIR BLIND SIDE');
      case 'divergent': { const c = near.find(x => G.time - (x.lagT || -9) < 5 && x.lagN > 0); return R(c, c ? 'LAG ' + c.lagN + '/3' : 'LAND LAGGING IMPACTS'); }
      case 'gravity': { const n = near.filter(c => c.pinT > 0 && c.state === 'down').length; return R(n, n ? n + ' CRUSHED' : 'FLOOR THEM NEAR YOU'); }
      case 'plants': return R(w.grown, w.grown ? 'OVERGROWN' : (w.root > 0 ? 'ROOTING ' + w.root.toFixed(1) + '/' + tune.overgrowAt + 'S' : 'STAND STILL'));
      case 'tides': { const n = near.filter(c => c.status.wet > 0).length; return R(n >= 2, n ? n + ' SOAKED' : 'SOAK THEM'); }
      case 'rot': { const n = near.filter(c => (c.rot || 0) >= tune.witherAt).length; return R(n, n ? n + ' WITHERED' : 'ROT ONE TO ' + tune.witherAt); }
      case 'luck': return R(a.buffs.jackpot, a.buffs.jackpot ? 'HOUSE EDGE' : 'HIT THE JACKPOT');
      case 'puppet': { const pp = a.puppet && a.puppet.alive, cd = Math.max(0, (w.dblCd || 0) - G.time); return R(pp && !cd, !pp ? 'NO PUPPET' : cd ? 'DOUBLE IN ' + Math.ceil(cd) + 'S' : 'DOUBLE READY'); }
      case 'sound': { const n = near.filter(c => c.soundHitT > G.time).length; return R(n, n ? 'HIT AGAIN NOW' : 'STUN, THEN STUN AGAIN'); }
      case 'earth': return R(s >= 3, s >= 3 ? 'UNSHAKEABLE' : s + '/3 PLATES');
      case 'hair': return R(tgt && tgt.tether > G.time, tgt && tgt.tether > G.time ? 'LEASHED' : 'TETHER A FOE');
      case 'burst': return R(w.chainUntil > G.time, w.chainUntil > G.time ? 'CHAIN LIVE' : 'KILL WITH A BLAST');
    }
    return null;
  };
  return api;
})();
