/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake captains, the engine: how a captain thinks, moves, answers and is staged.
   What makes each of them themselves is written in duels.js (stance, walk, blows, strings, answers, the place they
   fight in) and scenes.js (how they enter, change and fall). This file plays those books. */
'use strict';
const DUEL = {}, // captain -> how they fight
  SETS = {}, // arena set pieces, by name
  SCENE = {}; // captain -> entrance, changes, fall

/* ---------- one blow after another ---------- */
/** Begin one blow of a string. `more` blows are still to come: the next one cuts this recovery short. */
function bossMove(e, m, t, more) {
  startMove(e, m, t);
  if (more) e.rc = (m.c === undefined ? 0.14 : m.c) / e.hs;
  const B = e.D.beat;
  if (B) {
    // a drummer only ever lands on the beat
    const b = B[e.ph];
    e.wd = (m.wb || 1) * b;
    // on the beat itself, and not a frame or two after the beat they set out on
    if (e.D.meter) e.wd = Math.max(0.5, Math.round((e.bt || 0) / b + (m.wb || 1))) * b - (e.bt || 0);
    e.rc = (more ? m.cb || 0.5 : m.rb || 1.5) * b;
    if (m.mt) e.hold = m.mt[0] * m.mt[1] * b;
  } else {
    // now and then the blow comes late, for those who dodge at the first twitch
    const H = R.habit,
      early = H.dodge / (H.dodge + H.guard + 1) > 0.55 ? 0.22 : 0;
    if (m.dl && rnd() < m.dl[0] + early) e.wd += m.dl[1] / e.hs;
  }
  R.moveName = { s: m.nm, t: 1.3 };
  if (m.pre) m.pre(e, m, t);
}
function bossString(e, s, t) {
  e.act = null;
  e.str = s;
  e.si = 1;
  e.mash = 0;
  e.autoParry = 0;
  bossMove(e, e.D.mv[s[0]], t, s.length - 1);
}
/** A blow is over: the next one of the string follows if it could still land, otherwise they are left standing there. */
function bossNext(e, t) {
  const s = e.str;
  if (s && t && !t.dead && e.si < s.length) {
    const m = e.D.mv[s[e.si]];
    if (dist(e, t) < bossReach(m) + 26) {
      e.si++;
      return bossMove(e, m, t, s.length - e.si);
    }
  }
  const P = e.B.ph[e.ph],
    whole = s && e.si >= s.length;
  e.str = null;
  e.think = rnd.r(P.rest[0], P.rest[1]) * (whole ? 1 : 0.5) * [1.3, 1, 0.78][G.opt.diff];
  if (P.after && rnd() < P.after) {
    const d = t ? dist(e, t) : 99;
    if (d < 90 && t) hop(e, t, 250);
  }
}
const FAR = /^(proj|rain|wall|grid|wave|beam|crawl|ring|summon|clone|buff|zone|do)$/;
/** How near the target has to be for this blow to be worth starting. */
const bossReach = m => m.rc || (FAR.test(m.k) ? 300 : m.k === 'charge' ? m.sp * m.dur * 0.95 : m.k === 'leap' || m.k === 'blink' || m.k === 'pull' ? m.rg : reach(m) + 10);
/** Choose a string by weight, distance, how recently it was used and what the player keeps doing. */
function pickString(e, d, P) {
  const H = R.habit,
    tot = H.dodge + H.guard + 1,
    L = [];
  let sum = 0;
  for (const q of P.str) {
    const [s, w0, lo = 0, hi = 400, cd = 0] = q,
      m = e.D.mv[s[0]];
    if (d < lo || d > hi || (cd && e.cds.get(q) > R.t) || (m.ok && !m.ok(e))) continue;
    let w = w0 * (q === e.lastS ? 0.22 : 1);
    if (H.guard / tot > 0.5 && s.some(n => !canParry(e.D.mv[n]))) w *= 1.6;
    if (H.dodge / tot > 0.55 && s.length > 2) w *= 1.4;
    L.push([q, (sum += w)]);
  }
  if (!L.length) return null;
  const r = rnd() * sum,
    q = (L.find(x => x[1] >= r) || L[0])[0];
  if (q[4]) e.cds.set(q, R.t + q[4]);
  e.lastS = q;
  return q[0];
}

/* ---------- getting about ----------
   Every captain has their own way of being somewhere. `gap` is how far away they like you. */
const tread = (e, a, sp, dt) => {
  const hit = moveIn(R.z, e, Math.cos(a) * sp * dt, Math.sin(a) * sp * 0.85 * dt, e.mode);
  e.mvA = R.t;
  e.mvS = sp;
  return hit;
};
const homeward = (e, x, y) => hypot(x - e.hx, (y - e.hy) * 1.2);
/** Round the target at a distance, turning back before leaving the arena. */
function strafe(e, t, gap, sp, dt, k = 0.42) {
  if ((e.turnT = (e.turnT || 0) - dt) <= 0) {
    e.turnT = rnd.r(1.4, 3.4);
    e.turn = rnd() < 0.5 ? 1 : -1;
  }
  const a0 = angTo(t, e),
    at_ = q => [t.x + Math.cos(a0 + q * k) * gap, t.y + Math.sin(a0 + q * k) * gap * 0.85];
  let g = at_(e.turn);
  if (homeward(e, g[0], g[1]) > 128) {
    const o = at_(-e.turn);
    if (homeward(e, o[0], o[1]) < homeward(e, g[0], g[1])) {
      e.turn = -e.turn;
      g = o;
    }
  }
  walkTo(e, g[0], g[1], sp, dt);
}
const giveGround = (e, t, gap, sp, dt) => {
  // backing out of the arena is no good: slide along its edge instead
  const a = angTo(t, e),
    x = e.x + Math.cos(a) * 30,
    y = e.y + Math.sin(a) * 26;
  if (homeward(e, x, y) > 150) strafe(e, t, gap, sp, dt, 0.9);
  else walkTo(e, x, y, sp, dt);
};
const WAY = {
  /* unhurried and straight, then a slow half circle */
  stalk(e, t, d, dt, P, sp) {
    if (d > P.gap + 16) walkTo(e, t.x, t.y, sp * (d > 150 ? 1.7 : 0.9), dt);
    else if (d < P.gap - 26) giveGround(e, t, P.gap, sp * 0.6, dt);
    else strafe(e, t, P.gap, sp * 0.42, dt);
  },
  circle(e, t, d, dt, P, sp) {
    strafe(e, t, P.gap, sp * (d > P.gap + 60 ? 1.5 : 0.95), dt, 0.5);
  },
  /* never gives an inch */
  march(e, t, d, dt, P, sp) {
    if (d > P.gap) walkTo(e, t.x, t.y, sp * (d > 170 ? 1.6 : 0.9), dt);
  },
  /* stays out of reach */
  kite(e, t, d, dt, P, sp) {
    if (d < P.gap - 18) giveGround(e, t, P.gap, sp * 1.15, dt);
    else if (d > P.gap + 70) walkTo(e, t.x, t.y, sp, dt);
    else strafe(e, t, P.gap, sp * 0.5, dt);
  },
  /* a run needs a run-up: get level with you, at a distance */
  prowl(e, t, d, dt, P, sp) {
    const s = e.x < t.x ? -1 : 1,
      far = Math.abs(t.x + s * P.gap - e.hx) > 150 ? -s : s,
      x = t.x + far * P.gap,
      y = t.y;
    if (hypot(x - e.x, y - e.y) > 10) walkTo(e, x, y, sp * (d < 60 ? 1.3 : 0.9), dt);
  },
  /* carried by their own speed: long curves that never quite stop */
  skate(e, t, d, dt, P, sp) {
    const k = e.sk || (e.sk = { x: 0, y: 0 });
    if ((e.turnT = (e.turnT || 0) - dt) <= 0) {
      e.turnT = rnd.r(1.1, 2.4);
      e.turn = rnd() < 0.35 ? -(e.turn || 1) : e.turn || 1;
    }
    let a = angTo(t, e) + e.turn * (d > P.gap * 1.4 ? 0.5 : 1.15),
      gx = t.x + Math.cos(a) * P.gap,
      gy = t.y + Math.sin(a) * P.gap * 0.85;
    if (homeward(e, gx, gy) > 150) {
      gx = lerp(gx, e.hx, 0.5);
      gy = lerp(gy, e.hy, 0.5);
    }
    a = Math.atan2(gy - e.y, gx - e.x);
    const v0 = Math.atan2(k.y, k.x),
      u = 1 - Math.exp(-2.6 * dt),
      v = sp * 1.35;
    k.x += (Math.cos(a) * v - k.x) * u;
    k.y += (Math.sin(a) * v - k.y) * u;
    if (moveIn(R.z, e, k.x * dt, k.y * 0.85 * dt, e.mode)) {
      k.x *= -0.6;
      k.y *= -0.6;
      e.turn = -e.turn;
    }
    e.mvA = R.t;
    e.mvS = hypot(k.x, k.y);
    e.glide = R.t;
    const sharp = Math.abs(angDiff(v0, Math.atan2(k.y, k.x)));
    if (often(sharp * 260 + 3, dt)) part(e.x - k.x * 0.05, e.y, 1, { vx: -k.x * 0.4 + rnd.r(-20, 20), vy: -k.y * 0.3, vz: rnd.r(20, 60), g: 240, c: '#e8fbff', l: 0.4, s: 1.5 });
  },
  /* footwork: a step, a beat, a step */
  dance(e, t, d, dt, P, sp) {
    if ((e.dn = (e.dn || 0) - dt) <= 0) {
      e.dn = P.step || 0.46;
      e.ds = e.dn * 0.55;
      const a = angTo(e, t),
        out = homeward(e, e.x, e.y) > 120;
      e.turn = rnd() < 0.3 ? -(e.turn || 1) : e.turn || 1;
      e.da = d > P.gap + 18 ? a + e.turn * 0.4 : d < P.gap - 18 && !out ? a + Math.PI - e.turn * 0.4 : a + e.turn * (out ? 0.9 : 1.5);
    }
    if ((e.ds -= dt) > 0) tread(e, e.da, sp * 2.1, dt);
  },
  /* in, out, in: measuring you */
  fence(e, t, d, dt, P, sp) {
    e.fnT = (e.fnT || 0) + dt;
    const g = P.gap + Math.sin(e.fnT * 5.4) * 13;
    if (d > P.gap + 46) walkTo(e, t.x, t.y, sp * 1.4, dt);
    else if (Math.abs(d - g) > 4) tread(e, angTo(e, t) + (d > g ? 0 : Math.PI) + Math.sin(e.fnT * 0.8) * 0.7, sp * 0.95, dt);
  },
  /* drifts like something hung on a string */
  drift(e, t, d, dt, P, sp) {
    const a = angTo(t, e) + Math.sin(R.t * 0.9 + e.id) * 0.8,
      g = P.gap + Math.sin(R.t * 1.3 + e.id) * 14;
    let x = t.x + Math.cos(a) * g,
      y = t.y + Math.sin(a) * g * 0.85;
    if (homeward(e, x, y) > 140) {
      x = lerp(x, e.hx, 0.45);
      y = lerp(y, e.hy, 0.45);
    }
    walkTo(e, x, y, sp * (Math.abs(d - g) > 50 ? 1.4 : 0.75), dt);
  },
  /* whatever you do, on the other side of the glass */
  mirror(e, t, d, dt, P, sp) {
    const q = e.mr || (e.mr = { x: t.x, y: t.y }),
      vx = (t.x - q.x) / Math.max(dt, 0.001),
      vy = (t.y - q.y) / Math.max(dt, 0.001);
    q.x = t.x;
    q.y = t.y;
    if (hypot(vx, vy) > 400) return;
    const a = angTo(e, t),
      k = clamp((d - P.gap) / 40, -1, 1) * sp;
    let mx = -vx * 0.9 + Math.cos(a) * k,
      my = vy * 0.9 + Math.sin(a) * k;
    const v = hypot(mx, my);
    if (v < 8) return;
    const u = Math.min(1, (sp * 1.9) / v);
    tread(e, Math.atan2(my / 0.85, mx), v * u, dt);
  },
};

/* ---------- answering ---------- */
/** Raise a guard for a while. After enough blows have landed on it they answer. */
function bossGuardUp(e, t, s, parry) {
  raiseGuard(e, t, s);
  e.blkN = 0;
  e.autoParry = parry ? 1 : 0;
  if (parry) {
    VFX.add({ k: 'pop', x: e.x, y: e.y, z: 18 * e.look.scale, r: 30, dur: 0.24, c: '#cfe4ff' });
    Snd.play('metal');
  }
}
/** The things a captain can do about a swing that is already coming. */
const ANSWER = {
  hop(e, t) {
    hop(e, t, 290);
    e.think = Math.min(e.think, 0.35);
  },
  /* off the line and round the side */
  side(e, t) {
    const s = rnd() < 0.5 ? 1 : -1,
      a = angTo(t, e) + s * 1.35;
    hop(e, t, 0);
    e.vx = Math.cos(a) * 300;
    e.vy = Math.sin(a) * 250;
    e.think = Math.min(e.think, 0.12);
  },
  guard(e, t) {
    bossGuardUp(e, t, rnd.r(0.8, 1.5));
  },
  parry(e, t) {
    bossGuardUp(e, t, 0.62, 1);
  },
  blink(e, t) {
    const E = EL[e.el],
      a = angTo(e, t),
      s = freeSpot(R.z, t.x + Math.cos(a) * 34, t.y + Math.sin(a) * 26);
    puff(e.x, e.y, E.c);
    e.x = s.x;
    e.y = s.y;
    puff(e.x, e.y, E.c);
    e.vx = e.vy = 0;
    e.think = 0.22;
    Snd.play('hush');
  },
};
function bossAnswer(e, t, d, P) {
  const inc = incoming(t);
  if (!inc || e.saw === inc || R.t < (e.ansT || 0)) return false;
  // a technique is read by how far it reaches, a swing by what it is
  const far = t.st === 'art' ? t.art.m.far > 150 : /proj|beam|wave|rain|crawl|chain/.test(t.mv.k),
    L = far ? e.D.shot : P.ans || e.D.ans;
  if (!L || (!far && d > 88)) return false;
  e.saw = inc;
  let r = rnd() / [0.55, 1, 1.35][G.opt.diff];
  for (const [k, p] of L) {
    const m = !ANSWER[k] && e.D.mv[k.split('+')[0]]; // a blow, and one they have the hands for just now?
    if (r >= p || (m && m.ok && !m.ok(e))) {
      r -= p;
      continue;
    }
    e.ansT = R.t + rnd.r(1.2, 2.4);
    e.mash = 0;
    if (ANSWER[k]) ANSWER[k](e, t);
    else bossString(e, k.split('+'), t);
    return true;
  }
  return false;
}
/** Behind a guard: keep facing them, keep closing if that is their nature, and answer once the arm that hits them tires. */
function bossGuard(e, t, d, dt) {
  e.aim += clamp(angDiff(e.aim, angTo(e, t)), -3.4 * dt, 3.4 * dt);
  e.f = Math.cos(e.aim) >= 0 ? 1 : -1;
  if (e.D.push && d > 34) {
    e.lockF = 1;
    walkTo(e, t.x, t.y, e.spd * 0.6, dt);
    e.lockF = 0;
  }
  if (e.blkN >= (e.D.blk || 3) && d < 80) {
    e.guardFor = 0;
    e.blkN = 0;
    bossString(e, e.D.riposte, t);
  }
}
/** Something to say, at most every few seconds. */
function bark(e, k, p = 1) {
  const L = e.D && e.D.bark && e.D.bark[k];
  if (!L || R.cine || R.t < (e.barkT || 0) || rnd() > p) return;
  e.barkT = R.t + rnd.r(6, 11);
  say(e, rnd.pick(L), 1.7);
}

/* ---------- the captain's mind ---------- */
function aiBoss(e, dt) {
  if (R.hush > 0 || e.peace) return;
  const t = nearestFoe(e, 460) || R.p,
    P = e.B.ph[e.ph];
  if (!t || t.dead) return;
  const d = dist(e, t),
    D = e.D;
  e.pspd = P.spd * [0.88, 1, 1.1][G.opt.diff];
  e.haste = e.pspd;
  if (D.beat) bossBeat(e, D, dt);
  if (D.tick) D.tick(e, t, d, dt, P);
  if (e.st === 'atk') return bossSwing(e, t, d, dt);
  if (e.st === 'guard') return bossGuard(e, t, d, dt);
  if (e.st !== 'idle') return;
  // back on their feet after being staggered: make room first
  if (e.woozy) {
    e.woozy = 0;
    if (d < 76 && D.wake) return bossString(e, D.wake, t);
  }
  // your blow was turned aside: here is what follows
  if (e.riposte) {
    e.riposte = 0;
    return bossString(e, D.riposte, t);
  }
  // resting, gloating, catching breath: yours for the taking
  if (e.actT > 0) {
    if ((e.actT -= dt) <= 0) e.act = null;
    return;
  }
  e.f = t.x > e.x ? 1 : -1;
  e.lockF = 1;
  bossMind(e, t, d, dt, P, D);
  e.lockF = 0;
}
function bossMind(e, t, d, dt, P, D) {
  if (e.mash >= (D.mashN || 6) && D.mash) return bossString(e, D.mash, t);
  if (bossAnswer(e, t, d, P)) return;
  const hz = underFire(e);
  if (hz && (e.dodgeT || 0) < R.t && !D.slow) {
    e.dodgeT = R.t + 1.6;
    return hop(e, hz, 250);
  }
  e.farT = d > 150 ? (e.farT || 0) + dt : 0;
  const sp = e.spd * P.spd;
  if ((e.think -= dt) <= 0 && (!D.beat || (e.onBeat && (!P.from || P.from.includes(e.beatN))))) {
    // you cannot stay over there for ever
    const s = (e.farT > 2.2 && P.far && e.D.mv[P.far[0]] && P.far) || pickString(e, d, P);
    if (s) {
      e.farT = 0;
      return bossString(e, s, t);
    }
    // nothing reaches from here: close in
    return goTo(e, t.x, t.y, sp * (d > 120 ? 1.7 : 1.3), dt);
  }
  if (P.taunt && e.think > 0.5 && d > 110 && rnd() < dt * 0.25) {
    e.act = P.taunt;
    e.actT = ANIM[P.taunt].d;
    bark(e, 'taunt');
    return;
  }
  (WAY[P.way] || WAY.stalk)(e, t, d, dt, P, sp);
}
/** Moves that keep moving: walking through a wind-up, chasing with a flurry. */
function bossSwing(e, t, d, dt) {
  const m = e.mv;
  if (!m) return;
  if (!e.fired) {
    if (m.adv && d > 34) tread(e, e.aim, m.adv, dt);
  } else if (m.run && e.mtN < (m.mt ? m.mt[0] : 0) && d > 20) {
    e.aim += clamp(angDiff(e.aim, angTo(e, t)), -(m.trk || 2.6) * dt, (m.trk || 2.6) * dt);
    tread(e, e.aim, m.run, dt);
  }
  if (m.live) m.live(e, m, t, dt);
}
/** The drummer's clock. Everything they do begins on it. */
function bossBeat(e, D, dt) {
  const b = e.beatT || D.beat[e.ph];
  e.onBeat = 0;
  if ((e.bt = (e.bt || 0) + dt) < b) return;
  e.bt -= b;
  e.beatN = ((e.beatN || 0) + 1) % (D.meter || 4);
  e.onBeat = 1;
  e.bop = R.t;
  if (D.onBeat) D.onBeat(e, e.beatN);
}
/** Called when a captain is thrown off balance. */
function bossReel(e) {
  e.woozy = 1;
  e.str = null;
  e.act = null;
  e.actT = 0;
  e.autoParry = 0;
  e.riposte = 0;
  bark(e, 'stag');
}
function bossPhase(e) {
  if (e.lead) return false; // the other one of two: it is the first who counts
  const n = e.B.ph[e.ph + 1];
  if (n && e.hp / e.max <= n.hp + 1e-6 && !R.cine) {
    e.ph++;
    e.po = 0;
    if (e.mate) e.mate.po = 0;
    R.haz = R.haz.filter(h => !(h.own === e || (e.mate && h.own === e.mate)));
    phaseCine(e, n);
    return true;
  }
  return false;
}

/* ---------- the place you fight in ----------
   A set piece: { enter, step, draw (on the ground), over (above everything), light, slow }. */
/** Whatever belonged to the arena as it was goes, in a puff. */
const strikeSet = () => {
  for (const q of R.ents)
    if (q.kind === 'thing' && !q.scene && !q.gone && !q.keep) {
      q.gone = true;
      if (q.z < 30) puff(q.x, q.y, '#e8e0f0');
    }
};
/** Change the arena. Whatever stood there from the last change goes. */
function setPiece(k, e) {
  const S = SETS[k];
  strikeSet();
  R.set = { k, x: e.hx, y: e.hy, t: 0, own: e, light: S && S.light, slow: 1 };
  R.wxForce = (S && S.wx) || null;
  if (S && S.enter) S.enter(R.set, e);
}
function clearSet() {
  strikeSet();
  R.set = null;
  R.wxForce = null;
}
function stepSet(dt) {
  const s = R.set,
    S = s && SETS[s.k];
  if (!s) return;
  s.t += dt;
  if (S && S.step && s.own && !s.own.dead && !s.own.felled && R.boss === s.own) S.step(s, dt, s.own);
}
/** Something that stands in the arena and can be struck by anybody. `hit(thing, by, move, dir)` says what happens. */
function mkThing(o) {
  const q = mkEnt(Object.assign({ kind: 'thing', team: 'thing', set: R.set, hp: 1, max: 1, rad: 9, look: null, st: 'idle' }, o));
  R.ents.push(q);
  return q;
}
/** Something to get your breath back with. It comes to you when you are near; `both` lets the captain have it too. */
const dropHeart = (x, y, frac = 0.1, both = null) =>
  mkThing({
    what: 'heart',
    x,
    y,
    rad: 0,
    ours: false,
    inv: 1e9, // nobody's blow is stopped by one
    hp: 1e9,
    shade: 5,
    glow: 30,
    life: 10,
    draw(g, X, Y, q, now) {
      if (q.life < 2 && (q.life * 8) % 2 < 1) return;
      const z = 8 + Math.sin(now * 4 + q.x) * 2;
      for (const [r, c, o] of [
        [4.2, '#1b1330', 0],
        [3.2, '#e4576a', 1],
      ]) {
        VFX.dot(g, X - 2.5, Y - z - 1.6, r, c);
        VFX.dot(g, X + 2.5, Y - z - 1.6, r, c);
        g.fillStyle = c;
        g.beginPath();
        g.moveTo(X - 6.6 + o * 1.4, Y - z - o * 0.4);
        g.lineTo(X + 6.6 - o * 1.4, Y - z - o * 0.4);
        g.lineTo(X, Y - z + 7.4 - o * 2);
        g.fill();
      }
      VFX.dot(g, X - 2.8, Y - z - 2.4, 1.1, '#fff');
    },
    step(q, dt) {
      if ((q.life -= dt) <= 0) return (q.gone = true);
      const p = R.p,
        d = dist(q, p),
        hurt = !p.dead && p.hp < p.max - 1;
      if (hurt && d < 46) {
        const a = angTo(q, p);
        q.x += Math.cos(a) * 150 * dt;
        q.y += Math.sin(a) * 130 * dt;
      }
      const who = hurt && d < 14 ? p : both && dist(q, both) < 16 && both.st !== 'stagger' ? both : null;
      if (!who) return;
      q.gone = true;
      heal(who, who.max * (who === both ? 0.02 : frac));
      burst(q.x, q.y, 10, ['#ffb3bf', '#fff'], 10, 70);
      Snd.play('coin');
    },
  });
/** Helpers a captain has called and who are still standing. */
const minions = e => R.ents.filter(q => q.minion === e.id && !q.dead).length;
const things = f => R.ents.filter(q => q.kind === 'thing' && !q.gone && (!f || q.what === f));
/** A strip of ground that is about to be a bad place to stand, and then is, for a while. */
const lane = (e, x, y, dir, len, wd, o) => {
  const h = Object.assign({ k: 'lane', own: e, m: { k: 'lane', d: 0.8, kb: 60, el: e.el }, x, y, dir, len, wd, t: 0, delay: 0.9, dur: 1.1, tick: {}, el: EL[(o && o.m && o.m.el) || e.el] }, o);
  R.haz.push(h);
  return h;
};

/* ---------- cinematics: generator scripts that yield seconds ---------- */
function runCine(gen, o = {}) {
  const g = gen();
  R.cine = Object.assign({ g, wait: 0, t: 0 }, o);
  In.clear();
  stepCine(0);
}
function stepCine(dt) {
  const c = R.cine;
  if (!c) return;
  c.t += dt;
  c.wait -= dt;
  if (R.set) R.set.t += dt;
  if (c.skip && c.can) c.wait = Math.min(c.wait, 0.05);
  let n = 0;
  while (R.cine === c && c.wait <= 0 && n++ < 50) {
    const r = c.g.next();
    if (r.done) {
      if (R.cine === c) R.cine = null;
      R.focus = null;
      R.zoomT = 1;
      UI.bars(false);
      UI.card(null);
      break;
    }
    c.wait += r.value;
  }
}
const FR = 1 / 60;
/** Part of a scene that moves: calls f with 0 to 1 over s seconds. Skipping jumps to the end of it. */
function* during(s, f) {
  for (let t = 0; t < s && !(R.cine && R.cine.skip); t += FR) {
    f(t / s);
    yield FR;
  }
  f(1);
}
const smooth = u => u * u * (3 - 2 * u);
/** Walk somebody somewhere during a scene, at a pace. */
function* walkIn(e, x, y, sp) {
  for (let i = 0; i < 360 && !(R.cine && R.cine.skip); i++) {
    const d = hypot(x - e.x, y - e.y);
    if (d < 2.5) break;
    const v = Math.min(sp, d / FR);
    e.x += ((x - e.x) / d) * v * FR;
    e.y += ((y - e.y) / d) * v * FR * 0.95;
    e.f = x > e.x + 1 ? 1 : x < e.x - 1 ? -1 : e.f;
    e.mvA = R.t;
    e.mvS = sp;
    yield FR;
  }
  e.x = x;
  e.y = y;
}
function* speak(e, s, min = 1.5) {
  UI.sub(e.n, s);
  yield Math.max(min, s.length * 0.048);
  UI.sub();
}
/** Whatever was only there for a scene leaves with it. */
const offstage = () => {
  for (const q of R.ents)
    if (q.scene && !q.gone) {
      q.gone = true;
      if (!q.quiet) puff(q.x, q.y, '#e8e0f0');
    }
};
/** Put up the name of whoever has just arrived. */
const nameCard = e => {
  UI.card({ a: e.n, b: e.B.t, c: `Level ${e.lvl}` });
  Snd.play('bell');
  shake(4);
};
/** Something thrown up out of the ground around them, in their own colours. */
const eruptAt = (e, n = 3, sp = 220) => {
  const E = EL[e.el];
  for (let i = 1; i <= n; i++) ringFx(e.x, e.y, 46 * i, E.c);
  burst(e.x, e.y, 14, [E.c, E.c2, '#fff'], 40, sp, { g: 0 });
};
const bossMood = e => (e.D && e.D.score ? null : { // whoever plays their own music needs no other
  id: 'b' + e.bid,
  root: 73 + (strHash(e.bid) % 7) * 6,
  scale: SC[['min', 'phr', 'dor'][strHash(e.bid) % 3]],
  bpm: e.D && e.D.beat ? 60 / e.D.beat[e.ph] : 128 + (strHash(e.bid) % 5) * 6,
  prog: [0, 0, 5, 4],
  lead: 'square',
  dens: 0.45,
});
/** What they open with: their first words, or what they have been saving up since last time. */
const greeting = e => {
  const rec = bossRec(e.bid),
    hat = !e.B.master && DEEDS.mine(e.bid);
  if (hat) return hat;
  return rec.met && e.B.again ? e.B.again : rec.met ? ['Again? ' + (rec.beat ? 'I still have the scar.' : 'You left in such a hurry last time.')] : e.B.intro;
};
/** A captain arrives. The first meeting is a scene of their own; after that they get to the point. */
function bossIntro(e, after) {
  const rec = bossRec(e.bid),
    L = greeting(e),
    first = !rec.met,
    S = SCENE[e.bid] || {};
  rec.met++;
  R.boss = e;
  e.peace = true;
  e.act = null;
  R.untouched = true;
  e.f = R.p.x > e.x ? 1 : -1;
  runCine(
    function* () {
      UI.bars(true);
      R.focus = e;
      R.zoomT = 1.5;
      Snd.music(null, 0);
      if (first && S.intro) yield* S.intro(e, L);
      else {
        yield 0.5;
        nameCard(e);
        e.pose = null;
        e.act = e.D.greet || null;
        yield 0.9;
        for (const s of L) yield* speak(e, s);
      }
      UI.sub();
      UI.card(null);
      e.act = null;
      act(e, e.D.roar || 'raise');
      R.zoomT = 1.7;
      yield 0.34;
      Snd.play(e.D.cry || 'roar');
      shake(8);
      eruptAt(e, 2);
      offstage();
      yield 0.6;
      e.pose = null;
      e.th = undefined;
      e.hidden = false;
      e.z = 0;
      e.peace = false;
      e.alert = 1;
      e.think = 0.35;
      e.st = 'idle';
      if (e.B.ph[0].set) setPiece(e.B.ph[0].set, e);
      Snd.music(bossMood(e), 0.5);
      if (e.D.tip && first) later(1.2, () => toast(e.D.tip));
      if (after) after();
    },
    { can: 1 },
  );
}
/** Wear something else from now on: captains change with the fight. */
const dress = (e, patch) => {
  if (patch) e.look = Object.assign({}, e.look, patch);
};
function phaseCine(e, n) {
  const S = SCENE[e.bid] || {},
    both = e.mate ? [e, e.mate] : [e]; // some captains are two people
  runCine(
    function* () {
      UI.bars(true);
      R.focus = e;
      R.zoomT = 1.65;
      for (const q of both) {
        q.st = 'idle';
        q.mv = null;
        q.str = null;
        q.hold = 0;
        q.act = null;
        q.actT = 0;
        q.autoParry = 0;
        q.z = 0;
        q.hidden = false;
        q.sunk = 0;
        q.th = undefined; // down on one knee, but not with their back to the picture
        act(q, e.D.knee || 'kneel');
      }
      hitstop(0.12);
      R.impact = 0.12;
      R.impA = [R.p, e];
      Snd.play('big');
      const a = angTo(e, R.p);
      if (dist(e, R.p) < 96) {
        R.p.vx = Math.cos(a) * 300;
        R.p.vy = Math.sin(a) * 240;
      }
      yield 0.6;
      if (S.change) yield* S.change(e, n, e.ph);
      else {
        yield* speak(e, n.line, 1.1);
        act(e, e.D.roar || 'raise');
        yield 0.4;
        dress(e, n.look);
        flash(0.7, EL[e.el].c);
        shake(12);
        Snd.play('roar');
        Snd.play(EL[e.el].s);
        eruptAt(e);
        breakProps(e.x, e.y, 90);
        if (n.set) setPiece(n.set, e);
        yield 0.7;
      }
      UI.sub();
      offstage();
      for (const q of both) {
        q.aura = e.ph;
        q.pose = null;
        q.th = undefined;
        q.hidden = false;
        q.st = 'idle';
        q.think = 0.3;
        q.farT = 0;
        q.woozy = 0;
        q.gd = 100;
        q.riposte = 0;
      }
      // a breather for whoever got them this far
      for (const s of [-1, 1]) {
        const f = freeSpot(R.z, e.hx + s * 46, e.hy + 40);
        dropHeart(f.x, f.y);
      }
      R.p.inv = Math.max(R.p.inv || 0, 0.4);
      Snd.music(bossMood(e), clamp(0.55 + e.ph * 0.22, 0, 1));
    },
    { can: 1 },
  );
}
/** Out of phases: the captain can fight no more and the finish is yours to take. */
function bossDown(e, a) {
  if (e.lead) e = e.lead;
  if (e.st === 'broken' || e.gone || e.felled) return;
  const rec = bossRec(e.bid);
  if (e.ph < e.B.ph.length - 1) {
    e.hp = Math.max(1, e.max * e.B.ph[e.ph + 1].hp);
    bossPhase(e);
    return;
  }
  if (R.duel === 'ambush' && e.B.legend && !rec.esc && !rec.beat) {
    e.hp = 1;
    bossEscape(e);
    return;
  }
  e.hp = 1;
  e.hidden = false;
  e.felled = true;
  e.fx = {};
  e.st = 'broken';
  e.t = 0;
  e.mv = null;
  e.str = null;
  e.act = null;
  R.haz = [];
  for (const q of R.ents) {
    if (q.minion === e.id || q.clone) {
      q.dead = true;
      q.st = 'dead';
      q.t = 0;
      q.hp = 0;
    }
    if (q.kind === 'thing' && !q.keep) q.gone = true;
  }
  if (e.D.fell) e.D.fell(e, a);
  slowmo(0.2, 0.9);
  R.impact = 0.15;
  R.impA = [R.p, e];
  shake(10);
  Snd.play('big');
  Snd.play('bell');
  UI.prompt('finish');
}
function bossEscape(e) {
  const rec = bossRec(e.bid),
    S = SCENE[e.bid] || {};
  rec.esc++;
  rec.up += 1;
  runCine(function* () {
    UI.bars(true);
    R.focus = e;
    R.zoomT = 1.6;
    e.st = 'idle';
    e.mv = null;
    e.str = null;
    R.haz = [];
    act(e, e.D.knee || 'kneel');
    yield 0.8;
    yield* speak(
      e,
      e.B.flee || rnd.pick(['Not here. Not like this. You will see me again.', 'Ha! Good. GOOD. Keep that arm warm for me.', 'I will remember the exact shape of that.']),
      2,
    );
    UI.sub();
    if (S.leave) yield* S.leave(e);
    puff(e.x, e.y, EL[e.el].c);
    burst(e.x, e.y, 10, ['#fff', '#8a8a9a'], 40, 140, { g: -20 });
    Snd.play('wind');
    e.gone = e.dead = true;
    for (const q of R.ents) if (q.kind === 'thing' || q.minion === e.id) q.gone = true;
    clearSet();
    R.boss = null;
    R.duel = null;
    yield 0.6;
    giveXp(e.lvl * 60);
    addNews('escape', { who: e.n, isl: hereIsl() });
    toast(e.n + ' slipped away. They will come back stronger.');
  });
}

/* ---------- the last blow ---------- */
const FINAL = { blade: 'Slack Water', heavy: 'Harbour Bell', spear: 'Keel to Crown', fists: 'Last Orders', gun: 'Paid in Full' },
  LAST_POSE = { blade: 'blc', heavy: 'hvh', spear: 'sp3', fists: 'fih', gun: 'guh' };
/** You walk up, you say something, your weapon does what it does best, and they go down in their own way. */
function finishBoss(e) {
  if (e.lead) e = e.lead;
  if (e.B.master) return LAST.finish(e); // nobody finishes a teacher
  const p = R.p,
    k = p.form === 'bear' ? 'fists' : G.wk(),
    S = G.shard && SHARDS[G.shard],
    E = S ? EL[S.el] : EL.steel,
    C = SCENE[e.bid] || {},
    end = LAST_POSE[k];
  UI.prompt(null);
  G.st.finish++;
  clearSet();
  runCine(function* () {
    UI.bars(true);
    R.focus = e;
    R.zoomT = 1.6;
    Snd.music(null, 0);
    const side = p.x < e.x ? -1 : 1;
    p.st = 'idle';
    p.mv = null;
    p.z = 0;
    p.vx = p.vy = 0;
    e.st = 'idle';
    e.t = 0;
    act(e, e.D.knee || 'kneel');
    let s = side;
    if (solid(R.z, e.x + s * 64, e.y + 2, 'walk')) s = -s;
    yield* walkIn(p, e.x + s * 64, e.y + 2, 110);
    p.f = -s;
    p.th = s > 0 ? Math.PI : 0;
    p.pose = STANCES[G.look.stance | 0];
    UI.sub(G.name, rnd.pick(['This is the part they put in the paper.', 'Count to one.', 'You fought well. I fought LAST.', 'Tide is turning.']));
    yield 1.25;
    UI.sub();
    p.pose = null;
    p.hotT = R.t;
    // the finisher that belongs to the weapon in hand
    deepLungs(p);
    Snd.play('charged');
    ringFx(p.x, p.y, 40, E.c);
    yield 0.16;
    yield* FIN[k](p, e);
    e.z = 0;
    // and then the one with a name
    const q = p.x < e.x ? -1 : 1;
    p.x = e.x + q * 58;
    p.y = e.y + 1;
    p.z = 0;
    p.f = -q;
    p.th = q > 0 ? Math.PI : 0;
    act(e, e.D.stag || 'stagger');
    act(p, 'raise');
    UI.card({ a: S ? S.u.nm : FINAL[k], b: G.title ? titleName(G.title) : STYLE[k].n, fin: 1 });
    slowmo(0.4, 0.9);
    for (let i = 0; i < 16; i++) {
      const a = rnd() * TAU;
      part(p.x + Math.cos(a) * 40, p.y + Math.sin(a) * 28, rnd.r(2, 34), { k: 1, vx: -Math.cos(a) * 130, vy: -Math.sin(a) * 90, c: E.c, l: 0.3, s: 1.4, gl: 1 });
    }
    yield 0.75;
    act(p, end);
    p.skip = 0.12;
    yield 0.08;
    p.x = e.x + q * (k === 'gun' ? 40 : 24);
    R.impact = 0.26;
    R.impA = [p, e];
    flash(1, E.c);
    shake(18);
    punch(0.12);
    Snd.play('big');
    Snd.play('cannon');
    Snd.play(E.s);
    for (let i = 1; i < 6; i++) ringFx(e.x, e.y, i * 34, i % 2 ? E.c : '#fff');
    burst(e.x, e.y, 16, [E.c, E.c2, '#fff'], 80, 320);
    breakProps(e.x, e.y, 150);
    R.haz.push({ k: 'thrust', e: p, x: e.x + q * 110, y: e.y, z: 0, dir: q > 0 ? Math.PI : 0, rg: 230, wd: 26, t: 0, dur: 0.45, el: E });
    slowmo(0.18, 0.9);
    e.th = q > 0 ? 0 : Math.PI;
    act(e, 'knock');
    e.vz = 200;
    e.vx = -q * 170;
    yield 0.95;
    slowmo(1, 0);
    UI.card(null);
    act(p, 'win');
    R.zoomT = 1.5;
    Snd.play('level');
    // how they take it is up to them
    if (C.fall) yield* C.fall(e, q);
    else {
      act(e, 'dead');
      e.skip = 9;
      yield 1.2;
      act(e, 'kneel');
      yield* speak(e, e.B.win, 2);
    }
    UI.sub();
    offstage();
    p.pose = null;
    p.th = undefined;
    e.vx = e.vy = 0;
    bossResolve(e);
  });
}
