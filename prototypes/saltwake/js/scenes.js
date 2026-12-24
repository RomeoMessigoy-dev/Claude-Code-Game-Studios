/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake captains on stage: how each of them arrives, changes in the middle of the fight, and falls.
   SCENE[id] = { *intro(e, lines), *change(e, phase, number), *fall(e, side), *leave(e) }.  All of them can be skipped,
   so every scene must end the same way whether it was watched or not. */
'use strict';
/** Something on stage only for this scene. */
const stage = o => mkThing(Object.assign({ ours: false, scene: 1, noShade: 0 }, o));
const setDown = (art, x, y, o) => stage(Object.assign({ x, y, draw: (g, X, Y) => putPic(g, art, X, Y) }, o));
/** An animal or a person who is only here to be looked at. */
const extra = (x, y, o) =>
  stage(
    Object.assign(
      {
        x,
        y,
        at: rnd() * 3,
        f: 1,
        draw(g, X, Y, q) {
          if (q.cre) PUP.put(g, BEAST.sprite(q, q.cre, 0, {}), X, Y);
          else PUP.put(g, PUP.sprite(q, 0), X, Y);
        },
        step(q, dt) {
          q.at += dt;
          if (q.go) q.go(q, dt);
        },
      },
      o,
    ),
  );
const stroll = (q, x, y, sp) => {
  q.go = (e, dt) => {
    const d = hypot(x - e.x, y - e.y);
    if (d < 2) return (e.go = null);
    e.x += ((x - e.x) / d) * Math.min(sp * dt, d);
    e.y += ((y - e.y) / d) * Math.min(sp * dt, d) * 0.9;
    e.f = x > e.x ? 1 : -1;
    e.mvA = R.t;
    e.mvS = sp;
  };
};
/** Something light thrown into the air: a hat, a coat, a page. It tumbles, lands and lies there. */
const toss = (art, x, y, z, vx, vy, vz, o) =>
  stage(
    Object.assign(
      {
        x,
        y,
        z,
        a: 0,
        sp: rnd.r(4, 8) * (vx < 0 ? -1 : 1),
        shade: 4,
        life2: 9,
        g: 320,
        draw(g, X, Y, q) {
          g.save();
          g.translate(X, Y - art.h * 0.3);
          g.rotate(q.a);
          g.drawImage(art.c, -art.w / 2, -art.h / 2, art.w, art.h);
          g.restore();
        },
        step(q, dt) {
          if (q.z <= 0 && vz < 0) return;
          vz -= q.g * dt;
          q.z = Math.max(0, q.z + vz * dt);
          q.x += vx * dt;
          q.y += vy * dt;
          if (q.z <= 0) {
            q.a = Math.round(q.a / Math.PI) * Math.PI;
            VFX.dust(q.x, q.y, 3, 26);
          } else q.a += q.sp * dt;
        },
      },
      o,
    ),
  );
/** Let the wind, the light and the noise build up for a while. */
const turnTo = (e, x) => {
  e.f = x >= e.x ? 1 : -1;
  e.th = undefined;
};
/** Something large comes down out of the sky. */
function* plummet(q, h, s) {
  q.z = h;
  Snd.play('wind');
  yield* during(s, u => {
    q.z = h * (1 - u * u);
  });
  q.z = 0;
}

/* ---------- Odalys Crake ---------- */
const crateDown = function* (x, y, breaks) {
  const q = setDown(crateArt(), x, y, { shade: 15 });
  yield* plummet(q, 230, 0.55);
  Snd.play('big');
  Snd.play('stone');
  shake(8);
  VFX.decal(x, y, 24);
  VFX.dust(x, y, 10, 110);
  if (breaks) {
    smash(q);
    q.gone = true;
  }
  return q;
};
const ledgerArt = () =>
  pic('set|permit', 16, 12, 6, B => {
    B.rect(-6, -8, 12, 14, '#f3ead6').rect(-4.5, -6, 9, 1, '#8a7a5a').rect(-4.5, -4, 7, 1, '#8a7a5a').rect(-4.5, -2, 8, 1, '#8a7a5a').disc(2.4, 2, 2.6, '#c0304a');
  });
const hatArt = (key, c, trim) =>
  pic('set|hat' + key, 24, 12, 6, B => {
    B.disc(0, 0, 9.6, c, 3).poly(css(shade(c, 0.12)), -6, -1, 6, -1, 4.6, -7, -4.6, -7).rect(-6, -2.6, 12, 1.8, trim);
  });
const coatArt = (key, c, trim) =>
  pic('set|coat' + key, 36, 24, 14, B => {
    B.poly(c, -5, -16, 5, -16, 14, -9, 11, -5, 7, -8, 9, 10, 1, 8, 0, 2, -1, 8, -9, 10, -7, -8, -11, -5, -14, -9);
    B.poly(css(shade(c, -0.25)), 0, -14, 7, -8, 9, 10, 1, 8).line(trim, 1.2, -5, -16, 0, -6, 5, -16);
  });
SCENE.crake = {
  *intro(e, L) {
    const p = R.p,
      side = p.x < e.x ? -1 : 1;
    e.act = 'ckTally';
    yield 0.5;
    yield* speak(e, L[0]);
    e.act = null;
    act(e, 'ckWhistle');
    yield 0.34;
    Snd.play('whistle');
    yield 0.5;
    R.focus = p;
    R.zoomT = 1.4;
    turnTo(p, e.x);
    const x = p.x - side * -30,
      y = p.y + 3;
    yield 0.25;
    act(p, 'hurt');
    yield* crateDown(x, y);
    p.pose = null;
    yield 0.45;
    R.focus = e;
    e.pose = null;
    e.act = 'ckTally';
    nameCard(e);
    yield* speak(e, L[1]);
    e.act = null;
  },
  *change(e, n, i) {
    const p = R.p;
    if (i === 1) {
      act(e, 'ckOrder');
      yield* speak(e, n.line, 1.2);
      act(e, 'ckWhistle');
      yield 0.34;
      Snd.play('whistle');
      yield 0.35;
      setPiece('cargo', e);
      // the crane answers: a load sweeps by between the two of them
      const mx = (e.x + p.x) / 2,
        my = Math.max(e.y, p.y) + 14,
        q = stage({
          x: mx,
          y: my,
          shade: 15,
          draw(g, X, Y) {
            rope(g, X, Y, 28, 260);
            putPic(g, crateArt(), X, Y);
          },
        });
      R.focus = { x: mx, y: my };
      R.zoomT = 1.25;
      Snd.play('wind');
      yield* during(1.1, u => {
        const k = Math.sin((u * 2 - 1) * 1.57);
        q.x = mx + k * 190;
        q.z = 8 + k * k * 90;
        if (Math.abs(k) < 0.12) shake(3);
      });
      q.gone = true;
      R.focus = e;
      yield 0.25;
      return;
    }
    // enough of the uniform
    act(e, 'ckReel');
    yield* speak(e, n.line, 1.4);
    act(e, 'raise');
    yield 0.2;
    toss(coatArt('crake', '#2f6f73', '#f0e2c0'), e.x, e.y, 34, -e.f * 90, -20, 190);
    toss(hatArt('crake', '#1f4a50', '#e9c46a'), e.x, e.y, 52, e.f * 70, 14, 240);
    dress(e, n.look);
    Snd.play('wind');
    puff(e.x, e.y, '#2f6f73');
    e.pose = null;
    act(e, 'ckOrder');
    yield 0.5;
    R.zoomT = 1.15;
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * TAU + 0.4;
      const q = setDown(crateArt(), e.hx + Math.cos(a) * 118, e.hy + Math.sin(a) * 84, { shade: 15, z: 230 });
      later(0.01, () => 0);
      q.v0 = k * 0.1;
    }
    const L = R.ents.filter(q => q.v0 !== undefined && !q.gone);
    let done = new Set();
    yield* during(1.3, u => {
      for (const q of L) {
        const t = clamp((u * 1.3 - q.v0) / 0.55, 0, 1);
        q.z = 230 * (1 - t * t);
        if (t >= 1 && !done.has(q)) {
          done.add(q);
          smash(q, 16);
          shake(7);
          q.gone = true;
        }
      }
    });
    setPiece('cargo', e);
    yield 0.3;
  },
  /* she sits down among the wreckage and finds it funny */
  *fall(e, side) {
    yield 0.35;
    act(e, 'dead');
    const x = e.x + -side * 30;
    const q = setDown(crateArt(), x, e.y - 6, { shade: 15 });
    yield* plummet(q, 230, 0.4);
    Snd.play('big');
    shake(6);
    VFX.dust(q.x, q.y, 8, 90);
    yield 0.8;
    turnTo(e, R.p.x);
    act(e, 'ckLaugh');
    say(e, 'Ha! Ha ha ha!', 1.6);
    yield 1.3;
    const pg = toss(ledgerArt(), e.x, e.y, 30, side * 60, 4, 150, { sp: 5 });
    yield 0.7;
    Snd.play('coin');
    void pg;
    yield* speak(e, e.B.win, 2.2);
  },
};

/* ---------- Gorse Tully ---------- */
const postArt = () =>
  pic('set|post', 20, 44, 4, B => {
    B.rect(-5, -36, 10, 36, '#8a6240').rect(-5, -36, 3, 36, '#a97c52').rect(2.4, -36, 2.6, 36, '#6b4a33');
    B.disc(0, -36, 5, '#c9975f', 2.6).disc(0, -36, 3, '#a97c52', 1.4).disc(0, -36, 1.2, '#8a6240', 0.7);
    B.rect(-5.5, -22, 11, 3, '#e8d3a0').rect(-5.5, -18, 11, 2, '#c9b483');
    B.disc(0, 0, 7, '#6b4a33', 2.4);
  });
const sheepAt = (x, y, o) => extra(x, y, Object.assign({ cre: 'sheep', c: '#f3ead6', ph: 0, m: 0, a: 0, shade: 9 }, o));
SCENE.tully = {
  *intro(e, L) {
    const p = R.p,
      s = p.x < e.x ? -1 : 1,
      flock = [
        [-44, 16],
        [-20, 30],
        [16, 26],
        [46, 10],
        [30, -22],
      ].map(([x, y]) => sheepAt(e.x + x, e.y + y, { f: rnd() < 0.5 ? 1 : -1 }));
    turnTo(e, e.x - s);
    e.act = 'tuCount';
    yield 0.6;
    yield* speak(e, L[0]);
    e.act = null;
    turnTo(e, p.x);
    say(flock[2], 'Baa?', 1.2);
    yield 0.4;
    yield* speak(e, L[1]);
    // a word with the gatepost first
    const post = setDown(postArt(), e.x - s * 70, e.y + 6, { shade: 7 });
    R.zoomT = 1.3;
    turnTo(e, post.x);
    act(e, 'tuPaw');
    yield 0.75;
    flock.forEach((q, i) => stroll(q, q.x + (i % 2 ? 1 : -1) * 150, q.y + 40, 95));
    e.pose = 'charge';
    Snd.play('beast');
    yield* walkIn(e, post.x + s * 15, post.y, 330);
    act(e, 'tuNod');
    e.skip = 0.18;
    post.gone = true;
    burst(post.x, post.y, 20, ['#8a6240', '#c9975f', '#6b4a33'], 40, 260, { s: 2.8 });
    VFX.dust(post.x, post.y, 10, 110);
    Snd.play('big');
    Snd.play('stone');
    shake(11);
    punch(0.08);
    R.impact = 0.08;
    R.impA = [e];
    yield 0.7;
    turnTo(e, p.x);
    act(e, 'tuSnort');
    nameCard(e);
    yield 1.5;
  },
  *change(e, n, i) {
    const p = R.p;
    if (i === 1) {
      act(e, 'tuWhistle');
      yield 0.5;
      Snd.play('whistle');
      yield* speak(e, n.line, 0.7);
      R.zoomT = 1.2;
      const s = p.x < e.x ? 1 : -1;
      for (let k = 0; k < 11; k++) {
        const y = e.y - 60 + k * 13 + rnd.r(-4, 4);
        const q = sheepAt(e.x - s * (190 + rnd() * 90), y);
        stroll(q, e.x + s * 300, y, 290 + rnd() * 50);
      }
      Snd.play('beast');
      yield* during(1.7, u => {
        if (often(26, FR)) VFX.dust(e.x + rnd.r(-120, 120), e.y + rnd.r(-60, 70), 2, 40);
        shake(4);
      });
      act(e, 'tuBeat');
      yield 0.8;
      return;
    }
    act(e, 'tuKnee');
    yield* speak(e, n.line, 1.1);
    act(e, 'raise');
    yield 0.18;
    toss(coatArt('tully', '#efe6d2', '#6f8f4a'), e.x, e.y, 34, -e.f * 80, -10, 170);
    dress(e, n.look);
    Snd.play('cannon');
    e.pose = null;
    act(e, 'tuSnort');
    for (let k = 0; k < 3; k++) {
      // steam out of both nostrils
      for (const d of [-1, 1]) for (let j = 0; j < 8; j++) part(e.x + e.f * 14, e.y, 40, { k: 2, vx: e.f * rnd.r(20, 70), vy: d * rnd.r(6, 30), vz: rnd.r(-10, 20), c: '#f3ead6', l: rnd.r(0.4, 0.8), s: rnd.r(3, 5), dr: 3 });
      Snd.play('beast');
      shake(5);
      yield 0.34;
    }
  },
  *fall(e, side) {
    yield 0.35;
    VFX.dust(e.x, e.y, 12, 120);
    act(e, 'dead');
    yield 0.9;
    act(e, 'tuSeat');
    yield 0.7;
    const q = sheepAt(e.x - side * 120, e.y + 10);
    stroll(q, e.x - side * 17, e.y + 5, 70);
    yield 1.6;
    say(q, 'Baa.', 1.4);
    act(e, 'tuLap');
    turnTo(e, q.x);
    yield 0.7;
    turnTo(e, R.p.x);
    yield* speak(e, e.B.win, 2.2);
  },
};

/* ---------- Mother Wenna Thrush ---------- */
const nightLamps = (e, n, r, lit) =>
  Array.from({ length: n }, (_, i) => {
    const a = Math.PI + ((i + 0.5) / n) * Math.PI; // a half ring behind her, so none of them hides her
    return stage({
      x: e.x + Math.cos(a) * r,
      y: e.y + Math.sin(a) * r * 0.7,
      shade: 6,
      lit,
      glow: lit ? 80 : 0,
      draw(g, X, Y, q, now) {
        putPic(g, lampArt(q.lit), X, Y);
        if (q.lit) wick(g, X, Y, 36, now);
      },
    });
  });
const dusk = l => {
  R.set = { k: 'dusk', x: 0, y: 0, t: 0, light: l, slow: 1, fast: 6 };
};
SCENE.thrush = {
  *intro(e, L) {
    const p = R.p,
      lamps = nightLamps(e, 6, 66, 1);
    dusk([0.4, 0.38, 0.6]);
    e.act = 'thRockL';
    yield 0.8;
    yield* speak(e, L[0]);
    // one after another they go out, and with every one she is somewhere else
    for (const q of lamps) {
      SETS.lamps.out(q);
      Snd.play('hush');
      puff(e.x, e.y, '#e9a93a');
      e.x = q.x + (q.x < e.hx ? 14 : -14);
      e.y = q.y + 3;
      turnTo(e, p.x);
      puff(e.x, e.y, '#e9a93a');
      yield 0.22;
    }
    R.focus = p;
    dusk([0.2, 0.18, 0.38]);
    yield 0.9;
    // and then she is right behind you
    const s = p.f;
    puff(e.x, e.y, '#e9a93a');
    e.x = p.x - s * 26;
    e.y = p.y - 1;
    turnTo(e, p.x);
    e.act = 'thHush';
    Snd.play('light');
    yield* speak(e, L[1]);
    turnTo(p, e.x);
    act(p, 'slip');
    yield* during(0.3, u => {
      p.x += s * 1.6;
    });
    p.pose = null;
    puff(e.x, e.y, '#e9a93a');
    e.x = e.hx;
    e.y = e.hy;
    puff(e.x, e.y, '#e9a93a');
    turnTo(e, p.x);
    R.focus = e;
    e.act = null;
    lamps.forEach(q => {
      q.lit = 1;
      q.glow = 80;
    });
    Snd.play('fire');
    nameCard(e);
    yield 1.4;
    clearSet();
  },
  *change(e, n, i) {
    if (i === 1) {
      act(e, 'thHush');
      yield* speak(e, n.line, 1.4);
      act(e, 'thSnuff');
      yield 0.34;
      Snd.play('hush');
      flash(0.5, '#17121f');
      dress(e, n.look);
      setPiece('lamps', e);
      yield 0.9;
      return;
    }
    act(e, 'thKnee');
    yield* speak(e, n.line, 1.6);
    act(e, 'thWail');
    yield 0.28;
    Snd.play('fire');
    Snd.play('roar');
    flash(0.9, '#ff7b2e');
    dress(e, n.look);
    for (let k = 0; k < 40; k++) {
      const a = rnd() * TAU,
        v = rnd.r(30, 160);
      part(e.x, e.y, rnd.r(6, 40), { k: 3, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7, vz: rnd.r(40, 160), c: rnd.pick(['#ff7b2e', '#ffe08a', '#e4472e']), l: rnd.r(0.4, 0.9), s: 3, gl: 1 });
    }
    shake(10);
    eruptAt(e, 3);
    setPiece('lamps', e);
    yield 1;
  },
  *fall(e, side) {
    yield 0.5;
    act(e, 'thKnee');
    e.pose = 'thKnee';
    dress(e, { hatC: '#4a3a3a', glowEye: null, topC: '#3f5f45' });
    dusk([0.36, 0.34, 0.56]);
    yield 0.9;
    // you light them again for her
    const lamps = nightLamps(e, 5, 56, 0);
    for (const q of lamps) {
      yield 0.24;
      q.lit = 1;
      q.glow = 100;
      Snd.play('light');
      burst(q.x, q.y, 36, ['#ffe08a', '#fff'], 10, 60, { g: -30, gl: 1 });
    }
    clearSet();
    act(e, 'thLull');
    dress(e, { hatC: '#ffd98a' });
    turnTo(e, R.p.x);
    yield* speak(e, e.B.win, 2.4);
  },
};

/* ---------- Hob Brask ---------- */
const anvilArt = () =>
  pic('set|anvil', 34, 22, 4, B => {
    B.rect(-6, -5, 12, 6, '#5a3b2a').rect(-6, -5, 3, 6, '#7a5236').poly('#3a4152', -5, -5, 5, -5, 3, -9, 7, -12, -9, -12, -3, -9);
    B.poly('#5a6478', -10, -12, 9, -12, 9, -17, -10, -17, -15, -15).rect(-9, -17.6, 18, 1.6, '#b9c2d2').rect(-2, -20, 9, 3, '#ff9a3c').rect(-1, -20, 6, 1.3, '#ffe9a8');
  });
const HAND = i =>
  OF({
    outfit: ['vest', 'shirt', 'wrap'][i % 3],
    topC: ['#6b5a4a', '#8a4b3a', '#4b5a5f'][i % 3],
    skin: ['#c98d5e', '#8a5a3c', '#e0b088'][i % 3],
    hat: ['goggles', 'beanie', 'bandana'][i % 3],
    hatC: ['#7df9e9', '#c9793a', '#c0304a'][i % 3],
    hair: 'cropped',
  });
SCENE.brask = {
  *intro(e, L) {
    const p = R.p,
      s = p.x < e.x ? -1 : 1;
    turnTo(e, e.x - s * 10);
    const q = setDown(anvilArt(), e.x - s * 25, e.y + 5, { shade: 11, glow: 46, glowA: 0.6 });
    act(e, 'brWork');
    UI.sub(e.n, L[0]);
    // he does not even look round
    for (let i = 0; i < 4; i++) {
      yield 0.55;
      Snd.play('anvil');
      shake(2.5);
      burst(q.x, q.y, 20, ['#ffe08a', '#ff9a3c', '#fff'], 14, 170, { gl: 1 });
      yield 0.35;
    }
    UI.sub();
    Snd.play('whistle');
    steamAt(e.x - s * 60, e.y - 30, 10);
    e.pose = null;
    yield 0.55;
    turnTo(e, p.x);
    yield 0.4;
    act(e, 'brWipe');
    nameCard(e);
    yield* speak(e, L[1]);
  },
  *change(e, n, i) {
    const p = R.p;
    if (i === 1) {
      act(e, 'brRoar');
      yield 0.3;
      Snd.play('whistle');
      yield* speak(e, n.line, 1.1);
      act(e, 'brTap');
      yield 0.34;
      Snd.play('anvil');
      Snd.play('fire');
      shake(9);
      setPiece('forge', e);
      R.zoomT = 1.1;
      R.focus = { x: e.hx, y: e.hy };
      // it runs right round the floor
      yield* during(1.1, u => {
        const a = u * TAU - 1.6;
        for (const k of [0, Math.PI]) {
          const x = e.hx + Math.cos(a + k) * 122,
            y = e.hy + Math.sin(a + k) * 92;
          part(x, y, 4, { vx: rnd.r(-40, 40), vy: rnd.r(-30, 30), vz: rnd.r(60, 160), g: 300, c: rnd.pick(['#ffe08a', '#ff7b2e']), l: 0.6, s: 2.4, gl: 1 });
        }
        if (often(9, FR)) shake(3);
      });
      R.focus = e;
      R.zoomT = 1.6;
      heatUp(e, 1);
      act(e, 'brVent');
      yield 0.5;
      return;
    }
    act(e, 'brReel');
    yield 0.5;
    for (let k = 0; k < 2; k++) {
      Snd.play('whistle');
      shake(2);
      yield 0.34;
    }
    act(e, 'brRoar');
    toss(coatArt('brask', '#6b3a30', '#c9793a'), e.x, e.y, 38, -e.f * 90, -16, 180);
    dress(e, n.look);
    e.hot = 0;
    heatUp(e, 1);
    flash(0.6, '#ffb347');
    steamAt(e.x, e.y, 26);
    shake(10);
    Snd.play('crash');
    yield* speak(e, n.line, 1.2);
    eruptAt(e, 3);
    setPiece('forge', e);
    turnTo(e, p.x);
    yield 0.3;
  },
  /* the shift is over */
  *fall(e, side) {
    yield 0.35;
    VFX.dust(e.x, e.y, 16, 150);
    shake(12);
    Snd.play('crash');
    act(e, 'dead');
    dress(e, { skin: BOSS.brask.look.skin, wpn: BOSS.brask.look.wpn, glowEye: null });
    steamAt(e.x, e.y, 16);
    yield 1;
    Snd.play('whistle');
    // somebody has blown it
    const L = [0, 1, 2].map(i => extra(e.x - side * (120 + i * 14), e.y - 18 + i * 20, { look: HAND(i), shade: 8.5 }));
    L.forEach((q, i) => stroll(q, e.x - side * (44 + i * 13), e.y - 14 + i * 16, 88));
    yield 0.9;
    act(e, 'brRest');
    turnTo(e, R.p.x);
    yield 0.35;
    L.forEach((q, i) => {
      q.pose = 'cheer';
      q.at = i * 0.3;
      q.f = e.x > q.x ? 1 : -1;
    });
    say(L[1], 'That was the whistle!', 1.6);
    Snd.play('coin');
    yield 0.9;
    yield* speak(e, e.B.win, 2.2);
  },
};

/* ---------- Quince the Grafted ---------- */
const budArt = k =>
  pic('set|bud' + k, 76, 64, 8, B => {
    if (k < 1) {
      B.disc(0, -18, 15, '#4e7a3a', 24).disc(-3, -22, 10, '#6f9a45', 20).poly('#e08aa0', -7, -38, 0, -54, 8, -38, 0, -32).poly('#ff9db5', -4, -38, 0, -52, 3, -38);
      B.line('#3f5f35', 1.4, -11, -4, -7, -38).line('#3f5f35', 1.4, 11, -4, 7, -38).line('#3f5f35', 1.4, 0, 0, 0, -34);
    } else {
      const r = k < 2 ? 0.62 : 1;
      for (const [a, c] of [
        [-2.6, '#c9587a'],
        [-0.54, '#c9587a'],
        [-1.57, '#d9688a'],
        [-2.1, '#e08aa0'],
        [-1.04, '#e08aa0'],
      ]) {
        const x = Math.cos(a) * 34 * r,
          y = Math.sin(a) * 40 * (2 - r) * 0.6;
        B.poly(c, -6, -4, x - 9, y - 4, x, y - 14, x + 9, y - 4, 6, -4);
      }
      B.disc(0, -3, 26 * r + 6, '#e08aa0', 9).disc(-18 * r, -3, 13, '#ff9db5', 6).disc(18 * r, -3, 13, '#ff9db5', 6).disc(0, 0, 15, '#ffd0dc', 6).disc(0, -4, 11, '#ffdf6b', 4);
    }
  });
SCENE.quince = {
  *intro(e, L) {
    const p = R.p;
    e.hidden = true;
    e.act = 'quNap';
    yield 0.4;
    // the ground splits, and something pushes up
    Snd.play('stone');
    VFX.decal(e.x, e.y, 34);
    shake(4);
    const q = stage({
      x: e.x,
      y: e.y,
      shade: 16,
      k: 0,
      n: 0,
      quiet: 1,
      draw(g, X, Y, w) {
        const s = budArt(w.n);
        g.save();
        g.translate(X, Y);
        g.scale(w.k, w.k);
        g.drawImage(s.c, s.ox, s.oy, s.w, s.h);
        g.restore();
      },
    });
    yield 0.35;
    Snd.play('plant');
    UI.sub(e.n, L[0]);
    yield* during(1.3, u => {
      q.k = smooth(u) * (1 + Math.sin(u * 16) * 0.04);
      if (often(24, FR)) part(e.x + rnd.r(-16, 16), e.y, 2, { vx: rnd.r(-50, 50), vy: rnd.r(-20, 20), vz: rnd.r(40, 110), g: 260, c: rnd.pick(['#6b4a33', '#5c9a45']), l: 0.5, s: 2.4 });
    });
    yield 1.6;
    UI.sub();
    q.n = 1;
    e.hidden = false;
    e.y += 1;
    Snd.play('plant');
    yield 0.16;
    q.n = 2;
    act(e, 'quOpen');
    burst(e.x, e.y, 20, ['#ff9db5', '#ffd0dc', '#c7f07a'], 34, 170, { g: 90 });
    shake(5);
    yield 0.9;
    e.act = null;
    e.pose = null;
    turnTo(e, p.x);
    act(e, 'quTilt');
    nameCard(e);
    yield* speak(e, L[1]);
  },
  *change(e, n, i) {
    if (i === 1) {
      act(e, 'quBow');
      yield 0.5;
      yield* speak(e, n.line, 1.3);
      setPiece('orchard', e);
      R.focus = { x: e.hx, y: e.hy };
      R.zoomT = 1.1;
      Snd.play('plant');
      Snd.play('stone');
      shake(6);
      for (const w of things('tree')) {
        VFX.dust(w.x, w.y, 9, 90);
        burst(w.x, w.y, 24, ['#5c9a45', '#8cc05a', '#ffd0dc'], 16, 120);
      }
      yield 1.1;
      R.focus = e;
      act(e, 'quTilt');
      yield 0.6;
      return;
    }
    act(e, 'quWilt');
    yield 0.9;
    // and out of the dead wood, flowers
    yield* during(0.8, u => {
      if (often(30, FR)) part(e.x + rnd.r(-40, 40), e.y + rnd.r(-20, 20), rnd.r(0, 50), { vx: (e.x - e.x) * 0, vz: rnd.r(10, 40), c: rnd.pick(['#ff9db5', '#ffd0dc', '#fff']), l: 0.7, s: 2.2, g: -20 });
    });
    act(e, 'quOpen');
    dress(e, n.look);
    flash(0.5, '#ffd0dc');
    burst(e.x, e.y, 34, ['#ff9db5', '#ffd0dc', '#fff'], 50, 230, { g: 60 });
    Snd.play('plant');
    Snd.play('light');
    shake(8);
    yield* speak(e, n.line, 1.4);
    setPiece('orchard', e);
  },
  /* hit on the head by her own apple */
  *fall(e, side) {
    yield 0.4;
    act(e, 'dead');
    burst(e.x, e.y, 12, ['#ff9db5', '#ffd0dc', '#8cc05a'], 26, 110);
    yield 1;
    act(e, 'quKnee');
    yield 0.5;
    const q = stage({ x: e.x + side * 4, y: e.y + 1, z: 170, shade: 4, draw: (g, X, Y) => VFX.BITS.apple(g, X, Y - 4, 4.6, 0) });
    yield* during(0.42, u => {
      q.z = 170 - 132 * u * u;
    });
    Snd.play('hit');
    num(e.x, e.y, 60, 'Bonk!', '#ffd0dc');
    act(e, 'quLap');
    e.look.face = 'sleepy';
    yield* during(0.5, u => {
      q.x = e.x + side * (4 + u * 17);
      q.z = 38 * (1 - u) + Math.sin(u * Math.PI) * 20;
    });
    Snd.play('step');
    yield 0.6;
    turnTo(e, R.p.x);
    for (let k = 0; k < 3; k++) {
      // things begin to grow round your boots
      VFX.dust(R.p.x + (k - 1) * 14, R.p.y + 4, 2, 20);
      burst(R.p.x + (k - 1) * 14, R.p.y + 4, 4, ['#8cc05a', '#ff9db5', '#ffdf6b'], 6, 40, { g: 40 });
      yield 0.14;
    }
    yield* speak(e, e.B.win, 2.2);
  },
};

/* ---------- Duke Ansel Vire ---------- */
/** A mirror with somebody in it. */
const glassMan = (x, y, look, pose, o) =>
  stage(
    Object.assign(
      {
        x,
        y,
        look: Object.assign({}, look, { scale: look.scale * 0.86 }),
        pose,
        at: 0,
        shade: 9,
        on: 0,
        draw(g, X, Y, q) {
          putPic(g, mirrorArt(3, 0), X, Y);
          if (!q.on) return;
          g.save();
          g.beginPath();
          g.ellipse(X, Y - 31, 10, 21.4, 0, 0, TAU);
          g.clip();
          g.globalAlpha = 0.9;
          PUP.put(g, PUP.sprite(q, 0), X, Y - 8);
          g.restore();
        },
        step(q, dt) {
          q.at += dt;
        },
      },
      o,
    ),
  );
SCENE.vire = {
  *intro(e, L) {
    const p = R.p,
      s = p.x < e.x ? -1 : 1,
      M = [-1, 0, 1].map(i => glassMan(e.x + i * 40, e.y - 16 + Math.abs(i) * 8, e.look, 'viPreen'));
    e.hidden = true;
    for (const q of M) q.th = Math.PI / 2;
    R.focus = M[1];
    yield 0.6;
    M[1].on = 1;
    Snd.play('glass');
    yield* speak(e, L[0], 2.2);
    // he strolls from one frame into the next
    for (const i of [0, 2, 1]) {
      for (const q of M) q.on = 0;
      M[i].on = 1;
      M[i].pose = i === 1 ? 'viBow' : 'viPreen';
      M[i].at = 0;
      R.focus = M[i];
      Snd.play('ting');
      yield 0.55;
    }
    yield 0.5;
    M[1].on = 0;
    M[1].gone = true;
    burst(M[1].x, M[1].y, 30, ['#ffe9f7', '#f08fb8', '#fff'], 40, 240, { s: 2.2 });
    Snd.play('crash');
    flash(0.6, '#fff');
    shake(7);
    e.hidden = false;
    e.x = M[1].x;
    e.y = M[1].y + 8;
    turnTo(e, p.x);
    act(e, 'viTwirl');
    yield* during(0.5, u => {
      e.y = M[1].y + 8 + u * 12;
      e.x = M[1].x + s * u * 10;
    });
    R.focus = e;
    yield 0.6;
    nameCard(e);
    act(e, 'viBow');
    yield* speak(e, L[1]);
    e.pose = null;
  },
  *change(e, n, i) {
    if (i === 1) {
      act(e, 'viBow');
      yield* speak(e, n.line, 1.6);
      act(e, 'viSnap');
      yield 0.34;
      Snd.play('ting');
      setPiece('mirrors', e);
      R.focus = { x: e.hx, y: e.hy };
      R.zoomT = 1.12;
      for (const w of things('mirror')) {
        burst(w.x, w.y, 30, ['#ffe9f7', '#fff'], 18, 120, { g: 40 });
        w.shine = R.t + 0.5;
        Snd.play('glass');
        yield 0.16;
      }
      yield 0.5;
      R.focus = e;
      return;
    }
    // his own face gives out
    act(e, 'viReel');
    yield 0.7;
    R.impact = 0.1;
    R.impA = [e];
    Snd.play('crash');
    toss(coatArt('vire', '#e98bb0', '#fff3f8'), e.x, e.y, 32, -e.f * 80, -10, 170);
    dress(e, n.look);
    burst(e.x, e.y, 26, ['#ffe9f7', '#f08fb8', '#fff'], 60, 280, { s: 2.4 });
    flash(0.8, '#ffe9f7');
    shake(11);
    act(e, 'viTwirl');
    yield* speak(e, n.line, 1.5);
    setPiece('mirrors', e);
    Snd.play('glass');
    yield 0.3;
  },
  /* the reflection breaks; there is a much smaller man behind it */
  *fall(e, side) {
    yield 0.4;
    act(e, 'dead');
    yield 0.8;
    act(e, 'viKnee');
    yield 0.6;
    Snd.play('glass');
    e.flash = 0.2;
    yield 0.3;
    Snd.play('crash');
    flash(1, '#fff');
    R.impact = 0.12;
    R.impA = [e];
    burst(e.x, e.y, 26, ['#ffe9f7', '#f08fb8', '#c9e4f2', '#fff'], 80, 300, { s: 2.6 });
    shake(8);
    dress(e, { scale: 1, build: 0.95, hair: 'cropped', hairC: '#7a5a42', skin: '#e0b88f', outfit: 'shirt', topC: '#d9c7a0', top2: '#8a7a5a', pants: '#6a5a4a', cape: null, scar: 0, glowEye: null, face: 'calm' });
    act(e, 'viLook');
    setDown(
      pic('set|shard', 18, 8, 5, B => B.poly('#c9e4f2', -7, 1, -2, -4, 6, -2, 4, 3, -3, 3).poly('#fff', -4, 0, -1, -3, 2, -2, -2, 1)),
      e.x + side * 11,
      e.y + 4,
      { shade: 5 },
    );
    yield 1.5;
    turnTo(e, R.p.x);
    yield* speak(e, e.B.win, 2.2);
  },
};

/* ---------- Ketta Voss ---------- */
/** Carried along a curve: where f(u) says, facing where she is going. */
function* skateAlong(e, s, f) {
  yield* during(s, u => {
    const [x, y] = f(u),
      vx = x - e.x,
      vy = y - e.y,
      v = hypot(vx, vy) / FR;
    e.x = x;
    e.y = y;
    if (v > 20) {
      e.f = vx >= 0 ? 1 : -1;
      e.mvA = e.glide = R.t;
      e.mvS = v;
      if (often(16, FR)) part(x, y, 1, { vx: -vx * 12, vy: -vy * 12, vz: rnd.r(10, 50), g: 220, c: '#e8fbff', l: 0.4, s: 1.6 });
    }
  });
}
SCENE.voss = {
  *intro(e, L) {
    const p = R.p,
      hx = e.x,
      hy = e.y,
      s = p.x < hx ? 1 : -1,
      cx = hx + s * 6,
      cy = hy - 6;
    R.wxForce = 'snow';
    e.x = cx + s * 120;
    e.y = cy - 20;
    Snd.play('wind');
    // nobody has told her there is anyone else here
    UI.sub(e.n, L[0]);
    R.zoomT = 1.12;
    R.focus = { x: cx, y: cy };
    yield* skateAlong(e, 3.4, u => {
      const a = s > 0 ? -0.2 - u * TAU * 1.5 : Math.PI + 0.2 + u * TAU * 1.5,
        r = 84 - u * 24;
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.62];
    });
    UI.sub();
    R.focus = e;
    R.zoomT = 1.55;
    const x0 = e.x,
      y0 = e.y;
    yield* skateAlong(e, 0.5, u => [lerp(x0, hx, smooth(u)), lerp(y0, hy, smooth(u))]);
    turnTo(e, p.x);
    act(e, 'voSpray');
    e.skip = 0.3;
    Snd.play('ice');
    burst(e.x, e.y, 3, ['#e8fbff', '#bfeaff', '#fff'], 46, 230, { g: 260 });
    shake(4);
    yield 0.75;
    e.act = 'voBreath';
    e.pose = null;
    nameCard(e);
    yield* speak(e, L[1], 1.8);
    e.act = null;
    R.wxForce = null;
  },
  *change(e, n, i) {
    const p = R.p;
    if (i === 1) {
      act(e, 'voFrost');
      yield 0.35;
      R.wxForce = 'snow';
      yield* speak(e, n.line, 1.2);
      Snd.play('ice');
      Snd.play('wind');
      setPiece('rink', e);
      R.focus = { x: e.hx, y: e.hy };
      R.zoomT = 1.08;
      shake(6);
      yield* during(0.9, u => {
        const r = 124 * smooth(u);
        for (let k = 0; k < 4; k++) {
          const a = rnd() * TAU;
          part(e.hx + Math.cos(a) * r, e.hy + Math.sin(a) * r * 0.83, 2, { vx: Math.cos(a) * 40, vy: Math.sin(a) * 30, vz: rnd.r(40, 120), g: 240, c: rnd.pick(['#fff', '#bfeaff']), l: 0.6, s: 2.2 });
        }
      });
      yield 0.5;
      R.focus = e;
      turnTo(e, p.x);
      act(e, 'voCall');
      yield 0.5;
      return;
    }
    act(e, 'voKnee');
    yield 0.8;
    // the hood goes back, and there is nothing under it but winter
    toss(hatArt('voss', '#eef6ff', '#9fe6ff'), e.x, e.y, 48, -e.f * 60, -8, 120);
    dress(e, n.look);
    Snd.play('wind');
    act(e, 'voCall');
    yield 0.35;
    UI.sub(e.n, n.line);
    Snd.play('roar');
    flash(0.8, '#e8fbff');
    for (let k = 0; k < 5; k++) {
      ringFx(e.x, e.y, 60 + k * 34, k % 2 ? '#fff' : '#bfeaff');
      shake(8);
      burst(e.x, e.y, 24, ['#e8fbff', '#bfeaff'], 14, 260, { g: 60 });
      yield 0.18;
    }
    yield 0.6;
    UI.sub();
    setPiece('rink', e);
    yield 0.3;
  },
  /* the snow stops, and somebody lights a fire */
  *fall(e, side) {
    yield 0.35;
    act(e, 'dead');
    VFX.dust(e.x, e.y, 8, 90);
    yield 0.9;
    act(e, 'voKnee');
    dress(e, { glowEye: null });
    yield 0.7;
    const f = stage({
      x: e.x + side * 24,
      y: e.y + 5,
      shade: 9,
      on: 0,
      glow: 0,
      glowA: 0.8,
      draw(g, X, Y, q, now) {
        putPic(
          g,
          pic('set|logs', 26, 14, 4, B => B.line('#5a3b2a', 4, -9, 0, 7, -5).line('#8a6240', 1.4, -9, -1, 7, -6).line('#6b4a33', 4, 9, 0, -7, -5).line('#a97c52', 1.4, 9, -1, -7, -6)),
          X,
          Y,
        );
        if (q.on) blaze(g, X, Y, 4, q.on, now);
      },
    });
    Snd.play('step');
    yield 0.4;
    // your doing
    act(R.p, 'cast');
    yield 0.25;
    Snd.play('fire');
    yield* during(0.5, u => {
      f.on = 0.3 + u * 0.8;
      f.glow = u * 110;
    });
    turnTo(e, f.x);
    act(e, 'voWarm');
    R.p.pose = null;
    yield 0.8;
    yield* speak(e, e.B.win, 2.4);
  },
};

/* ---------- Sable Quill ---------- */
const pageArt = n =>
  pic('set|page' + n, 14, 16, 8, B => {
    B.rect(-5.5, -7, 11, 14, '#f3ead6').rect(3.6, -7, 1.9, 14, '#dccfae');
    for (let i = 0; i < 5; i++) B.rect(-4, -5 + i * 2.2, 4 + ((n * 3 + i * 5) % 4), 0.8, '#6a5a8a');
    if (n === 9) B.line('#c0304a', 1.4, -5, 4, 5, -5);
  });
const flutter = (x, y, z, vx, vy, n) => toss(pageArt(n), x, y, z, vx, vy, 40, { g: 60, sp: rnd.r(2, 5) * (vx < 0 ? -1 : 1), shade: 3 });
SCENE.quill = {
  *intro(e, L) {
    const p = R.p,
      s = p.x < e.x ? -1 : 1;
    e.act = 'qlWrite';
    yield 0.8;
    yield* speak(e, L[0], 2.4);
    // one of the forty-one, delivered
    e.act = null;
    act(e, 'qlTear');
    yield 0.5;
    Snd.play('page');
    const pg = flutter(e.x + s * 10, e.y, 34, 0, 0, 9);
    pg.step = null;
    R.focus = pg;
    const x0 = pg.x,
      y0 = pg.y,
      x1 = p.x - s * 24,
      y1 = p.y + 2;
    turnTo(p, e.x);
    yield* during(0.9, u => {
      pg.x = lerp(x0, x1, u);
      pg.y = lerp(y0, y1, u);
      pg.z = 34 * (1 - u) + Math.sin(u * 9) * 5 * (1 - u);
      pg.a = Math.sin(u * 8) * 0.8 * (1 - u);
    });
    yield 0.5;
    // approved
    const q = setDown(sealArt(), x1, y1 + 1, { shade: 13, z: 200 });
    yield* plummet(q, 200, 0.4);
    Snd.play('big');
    shake(9);
    VFX.dust(x1, y1, 9, 110);
    burst(x1, y1, 4, ['#c0304a', '#e4576a'], 20, 170);
    act(p, 'hurt');
    yield 0.55;
    p.pose = null;
    R.focus = e;
    e.pose = null;
    act(e, 'qlSnap');
    yield 0.24;
    Snd.play('page');
    Snd.play('clang');
    shake(3);
    nameCard(e);
    yield* speak(e, L[1], 1.8);
    e.pose = null;
  },
  *change(e, n, i) {
    const p = R.p;
    if (i === 1) {
      act(e, 'qlSign');
      yield 0.4;
      Snd.play('scrape');
      yield* speak(e, n.line, 1.3);
      act(e, 'qlStrike');
      yield 0.3;
      setPiece('office', e);
      R.focus = { x: e.hx, y: e.hy };
      R.zoomT = 1.06;
      yield* during(0.8, u => {
        for (const k of [-1, 1]) if (often(30, FR)) part(e.hx + k * 134 * smooth(u), e.hy + rnd.r(-100, 100), 4, { vx: k * 50, vz: rnd.r(20, 70), g: 160, c: '#f3ead6', l: 0.6, s: 2.8 });
      });
      R.focus = e;
      act(e, 'qlStamp');
      yield 0.3;
      const x = (e.x + p.x) / 2,
        y = (e.y + p.y) / 2 + 26,
        q = setDown(sealArt(), x, y, { shade: 13, z: 210, quiet: 1 });
      R.focus = { x, y };
      yield* plummet(q, 210, 0.42);
      Snd.play('big');
      shake(9);
      VFX.dust(x, y, 10, 120);
      q.gone = true;
      SETS.office.seal(e, x, y);
      yield 0.6;
      R.focus = e;
      return;
    }
    act(e, 'qlKnee');
    yield 0.6;
    // the ledger burns, and the ink goes up her arms instead
    e.look = Object.assign({}, e.look, { wpn: { k: 'quill', c: '#f3ead6', h: '#17121f' } });
    const q = stage({
      x: e.x - e.f * 22,
      y: e.y + 4,
      shade: 8,
      glow: 60,
      glowA: 0.7,
      draw(g, X, Y, w, now) {
        putPic(
          g,
          pic('set|book', 24, 12, 4, B => B.poly('#7a2e3a', -10, -1, 0, 1, 10, -1, 10, -4, 0, -2, -10, -4).poly('#f3ead6', -9, -4, 0, -2, 0, -5, -8, -7).poly('#dccfae', 9, -4, 0, -2, 0, -5, 8, -7)),
          X,
          Y,
        );
        blaze(g, X, Y, 6, 0.8, now);
      },
    });
    Snd.play('fire');
    yield* speak(e, n.line, 2.2);
    for (let k = 0; k < 9; k++) flutter(q.x, q.y, 10, rnd.r(-60, 60), rnd.r(-20, 20), k % 5);
    toss(coatArt('quill', '#e8e4da', '#b9a8ff'), e.x, e.y, 34, e.f * -80, -12, 150);
    dress(e, n.look);
    act(e, 'qlTear');
    flash(0.6, '#b9a8ff');
    burst(e.x, e.y, 18, ['#17121f', '#5a4a8a', '#b9a8ff'], 50, 240);
    Snd.play('ink');
    shake(9);
    yield 0.8;
    setPiece('office', e);
    yield 0.2;
  },
  /* the pages come down like snow, and one of them is wrong */
  *fall(e) {
    yield 0.35;
    for (let k = 0; k < 16; k++) flutter(e.x + rnd.r(-70, 70), e.y + rnd.r(-34, 40), rnd.r(60, 170), rnd.r(-16, 16), 0, k % 5);
    act(e, 'dead');
    dress(e, { glowEye: null });
    yield 1.1;
    act(e, 'qlKnee');
    yield 0.7;
    dress(e, { wpn: { k: 'quill', c: '#f3ead6', h: '#17121f', book: '#f3ead6' }, acc: 'spectacles' });
    act(e, 'qlRead');
    turnTo(e, R.p.x);
    Snd.play('page');
    yield 1.4;
    Snd.play('scrape');
    num(e.x, e.y, 52, '?', '#f3ead6', 1);
    yield 0.5;
    yield* speak(e, e.B.win, 2.4);
  },
};

/* ---------- Obasi Reel ---------- */
SCENE.reel = {
  *intro(e, L) {
    const p = R.p;
    R.wxForce = 'storm';
    turnTo(e, e.x - (p.x - e.x));
    e.act = 'reAir';
    UI.sub(e.n, L[0]);
    // the sky comes in when he nods
    for (let k = 0; k < 6; k++) {
      const n = k % 4;
      Snd.play(n === 0 || n === 2 ? 'drum' : 'step');
      R.zoomT = 1.5 + (n === 0 ? 0.08 : 0);
      shake(n === 0 ? 3 : 1);
      ringFx(e.x, e.y, 26, '#ffe08a');
      if (k === 3) lightning(e.x + 78, e.y - 40);
      yield 0.42;
    }
    UI.sub();
    turnTo(e, p.x);
    e.act = null;
    act(e, 'reCount');
    for (let k = 0; k < 3; k++) {
      yield 0.16;
      Snd.play('ting');
      yield 0.12;
    }
    lightning(e.x, e.y - 8, 1);
    nameCard(e);
    yield* speak(e, L[1], 1.9);
    R.wxForce = null;
  },
  *change(e, n, i) {
    const p = R.p;
    R.wxForce = 'storm';
    if (i === 1) {
      act(e, 'raise');
      yield 0.3;
      lightning(e.x, e.y - 20, 1);
      e.flash = 0.3;
      yield* speak(e, n.line, 1);
      setPiece('band', e);
      R.zoomT = 1.12;
      R.focus = { x: e.hx, y: e.hy };
      // boom, boom, boom
      const L = things('drum');
      for (const q of L) q.z = 260;
      for (const q of L) {
        yield* plummet(q, 260, 0.34);
        Snd.play('drum');
        Snd.play('big');
        shake(9);
        VFX.dust(q.x, q.y, 10, 120);
        ringFx(q.x, q.y, 70, '#ffe08a');
      }
      yield 0.4;
      R.focus = e;
      act(e, 'reSpin');
      yield 0.5;
      return;
    }
    act(e, 'reKnee');
    yield 0.4;
    // two bars of nothing but his heart
    for (let k = 0; k < 3; k++) {
      Snd.play('drum');
      R.zoomT = 1.7 + k * 0.08;
      shake(3);
      yield 0.36;
    }
    dress(e, n.look);
    act(e, 'reCount');
    lightning(e.x, e.y - 6, 1);
    lightning(e.x - 70, e.y + 20);
    lightning(e.x + 70, e.y - 26);
    toss(coatArt('reel', '#d9583f', '#f2c14e'), e.x, e.y, 34, -e.f * 90, -12, 180);
    yield* speak(e, n.line, 1.1);
    setPiece('band', e);
    turnTo(e, p.x);
    yield 0.2;
  },
  /* the last roll runs down by itself */
  *fall(e, side) {
    yield 0.3;
    act(e, 'dead');
    Snd.play('drum');
    shake(8);
    const st = stage({
      x: e.x + side * 26,
      y: e.y + 8,
      z: 60,
      a: 0,
      vz: 70,
      shade: 4,
      draw(g, X, Y, q) {
        g.save();
        g.translate(X, Y);
        g.rotate(q.a);
        g.fillStyle = '#1b1330';
        g.fillRect(-8.6, -1.6, 17.2, 3.2);
        g.fillStyle = '#f3ead6';
        g.fillRect(-8, -1, 16, 2);
        VFX.dot(g, 8, 0, 2, '#fff');
        g.restore();
      },
    });
    // tap, tap, taptap, taptaptap...
    let z = 34;
    for (let k = 0; k < 7; k++) {
      const z0 = z;
      yield* during(0.42 * Math.pow(0.74, k), u => {
        st.z = z0 * 4 * u * (1 - u);
        st.a += 0.34 * Math.pow(0.8, k);
      });
      z *= 0.55;
      Snd.play(k < 3 ? 'ting' : 'step');
    }
    st.z = 0;
    yield 0.5;
    act(e, 'reLie');
    say(e, 'Ha... haha...', 1.4);
    yield 1.1;
    yield* speak(e, e.B.win, 2.2);
  },
};

/* ---------- Juno Halloway ---------- */
/** Somebody coming up out of a pool: only what is above the water is seen. */
const wader = (e, pose, x, y) =>
  stage({
    x,
    y,
    look: e.look,
    pose,
    at: 0,
    f: e.f,
    quiet: 1,
    noShade: 1,
    sink: 62,
    pool: 0,
    draw(g, X, Y, q, now) {
      const r = 34 * q.pool;
      g.fillStyle = '#123c46';
      g.beginPath();
      g.ellipse(X, Y, r + 2, (r + 2) * 0.55, 0, 0, TAU);
      g.fill();
      g.fillStyle = '#2f86a3';
      g.beginPath();
      g.ellipse(X, Y, r, r * 0.55, 0, 0, TAU);
      g.fill();
      g.strokeStyle = '#a8fff2';
      g.lineWidth = 0.8;
      for (let i = 0; i < 2; i++) {
        const k = (now * 0.6 + i / 2) % 1;
        g.globalAlpha = 1 - k;
        g.beginPath();
        g.ellipse(X, Y, r * k, r * k * 0.55, 0, 0, TAU);
        g.stroke();
      }
      g.globalAlpha = 1;
      if (q.sink > 60) return;
      g.save();
      g.beginPath();
      g.rect(X - 60, Y - 130, 120, 132);
      g.clip();
      PUP.put(g, PUP.sprite(q, 0), X, Y + q.sink);
      g.restore();
      VFX.lens(g, X - 12, Y + 1, X + 12, Y + 1, 2.4, '#d8f6f2', 0.9, 0.5);
    },
    step(q, dt) {
      q.at += dt;
    },
  });
SCENE.halloway = {
  *intro(e, L) {
    const p = R.p;
    e.hidden = true;
    const q = wader(e, 'haCoin', e.x, e.y);
    Snd.play('water');
    yield* during(0.8, u => (q.pool = smooth(u)));
    // the hat first
    UI.sub(e.n, L[0]);
    yield* during(1.0, u => {
      q.sink = 60 - 26 * smooth(u);
    });
    yield 0.8;
    q.pose = 'haRise';
    q.at = 0;
    Snd.play('splash');
    yield* during(1.1, u => {
      q.sink = 34 * (1 - smooth(u));
      if (often(30, FR)) part(q.x + rnd.r(-12, 12), q.y, rnd.r(10, 40), { vx: rnd.r(-20, 20), vz: rnd.r(-20, 20), g: 260, c: rnd.pick(['#d8f6f2', '#7fe0e0']), l: 0.5, s: 1.8 });
    });
    yield 0.4;
    UI.sub();
    q.gone = true;
    e.hidden = false;
    turnTo(e, p.x);
    burst(e.x, e.y, 4, ['#d8f6f2', '#7fe0e0'], 24, 150, { g: 300 });
    act(e, 'haCoin');
    yield 0.7;
    // for the ferryman
    const c = toss(
      pic('set|obol', 8, 8, 4, B => B.disc(0, 0, 3, '#a8822c').disc(-0.4, -0.4, 2.2, '#ffe08a')),
      e.x + e.f * 8,
      e.y,
      30,
      (p.x - e.x) * 0.9,
      (p.y - e.y) * 0.9,
      150,
      { sp: 14 },
    );
    Snd.play('ting');
    R.focus = c;
    yield 0.95;
    Snd.play('coin');
    yield 0.35;
    R.focus = e;
    nameCard(e);
    yield* speak(e, L[1], 1.8);
    e.pose = null;
  },
  *change(e, n, i) {
    const p = R.p;
    if (i === 1) {
      act(e, 'haRise');
      yield* speak(e, n.line, 1.5);
      Snd.play('water');
      setPiece('tide', e);
      R.focus = { x: e.hx, y: e.hy };
      R.zoomT = 1.05;
      // in it comes, from every side
      yield* during(1.5, u => {
        R.set.water = smooth(u);
        for (let k = 0; k < 5; k++) {
          const a = rnd() * TAU,
            r = 150 * (1 - u) + 10;
          part(e.hx + Math.cos(a) * r, e.hy + Math.sin(a) * r * 0.8, 2, { vx: -Math.cos(a) * 90, vy: -Math.sin(a) * 70, vz: rnd.r(20, 90), g: 240, c: rnd.pick(['#d8f6f2', '#7fe0e0', '#fff']), l: 0.5, s: 2.6 });
        }
        if (often(10, FR)) shake(2);
      });
      R.focus = things('plug')[0] || e;
      R.zoomT = 1.5;
      yield 0.8;
      R.focus = e;
      return;
    }
    // over backwards, and nothing but bubbles
    act(e, 'dead');
    yield 0.45;
    Snd.play('splash');
    burst(e.x, e.y, 4, ['#d8f6f2', '#7fe0e0', '#fff'], 40, 220, { g: 300 });
    e.hidden = true;
    ringFx(e.x, e.y, 44, '#d8f6f2');
    dress(e, n.look);
    yield* during(1.5, u => {
      if (often(12 * (1 - u), FR)) part(e.x + rnd.r(-7, 7), e.y, 0, { vz: rnd.r(20, 40), c: '#d8f6f2', l: 0.4, s: 1.8 });
    });
    yield 0.3;
    Snd.play('cannon');
    Snd.play('splash');
    flash(0.7, '#d8f6f2');
    shake(13);
    e.hidden = false;
    act(e, 'haRise');
    e.skip = 0.35;
    burst(e.x, e.y, 10, ['#d8f6f2', '#7fe0e0', '#fff'], 90, 330, { g: 330 });
    for (let k = 1; k < 5; k++) ringFx(e.x, e.y, 40 * k, k % 2 ? '#d8f6f2' : '#7fe0e0');
    yield* speak(e, n.line, 1.4);
    setPiece('tide', e);
    R.set.water = 0.8;
    turnTo(e, p.x);
  },
  /* pulled out, for once */
  *fall(e, side) {
    yield 0.35;
    act(e, 'dead');
    dress(e, { glowEye: null });
    burst(e.x, e.y, 3, ['#d8f6f2', '#7fe0e0'], 30, 170, { g: 300 });
    Snd.play('splash');
    yield 0.9;
    act(e, 'haCough');
    Snd.play('water');
    yield 1.3;
    // a hand
    const p = R.p;
    yield* walkIn(p, e.x + side * -20, e.y + 1, 90);
    p.f = side;
    p.th = side > 0 ? 0 : Math.PI;
    act(p, 'talk');
    turnTo(e, p.x);
    e.pose = null;
    act(e, 'haSit');
    const h = setDown(hatArt('halloway', '#2a1428', '#e9c46a'), e.x + side * 20, e.y + 6, { shade: 8 });
    Snd.play('step');
    void h;
    yield 0.7;
    yield* speak(e, e.B.win, 2.6);
  },
};

/* ---------- The Bellringer ---------- */
SCENE.ringer = {
  *intro(e, L) {
    const p = R.p;
    e.hidden = true;
    turnTo(p, e.x);
    R.zoomT = 1.2;
    // three strokes, with nobody there to strike them
    for (let k = 0; k < 3; k++) {
      Snd.play('toll');
      shake(4 + k * 2);
      ringFx(e.x, e.y, 70 + k * 40, '#c9a23c');
      yield 0.75;
    }
    R.focus = p;
    R.zoomT = 1.5;
    act(p, 'look');
    yield 0.6;
    p.pose = null;
    // the light goes: something is above you both
    const q = stage({ x: e.x, y: e.y, z: 330, shade: 30, quiet: 1, draw: (g, X, Y) => putPic(g, bellArt(1), X, Y) });
    R.focus = e;
    R.zoomT = 1.25;
    yield* plummet(q, 330, 0.75);
    Snd.play('toll');
    Snd.play('big');
    Snd.play('stone');
    shake(16);
    flash(0.4, '#ffe08a');
    VFX.decal(e.x, e.y, 46);
    VFX.dust(e.x, e.y, 20, 190);
    for (let k = 1; k < 5; k++) ringFx(e.x, e.y, 46 * k, '#c9a23c');
    act(p, 'hurt');
    p.f = p.x < e.x ? 1 : -1;
    yield 0.7;
    p.pose = null;
    // and it stands up
    q.gone = true;
    e.hidden = false;
    turnTo(e, p.x);
    e.act = null;
    act(e, 'riKnee');
    R.zoomT = 1.5;
    burst(e.x, e.y, 24, ['#c9a23c', '#fff0b0', '#6f5a20'], 40, 200, { s: 2.4 });
    yield* speak(e, L[0], 2.2);
    act(e, 'riNod');
    yield 0.75;
    Snd.play('bell');
    shake(3);
    nameCard(e);
    e.pose = null;
    e.act = 'riHang';
    yield* speak(e, L[1], 2.2);
    e.act = null;
  },
  *change(e, n, i) {
    const p = R.p,
      strikeHour = function* () {
        act(e, 'riRing');
        yield 0.62;
        Snd.play('toll');
        shake(9);
        for (let k = 1; k < 6; k++) ringFx(e.x, e.y, 44 * k, k % 2 ? '#ffe08a' : '#7df9e9');
        yield 0.35;
      };
    if (i === 1) {
      yield* strikeHour();
      yield* speak(e, n.line, 1.4);
      setPiece('low', e);
      R.focus = { x: e.hx, y: e.hy };
      R.zoomT = 1.04;
      Snd.play('water');
      yield 1.3;
      const x = (e.x + p.x) / 2,
        y = (e.y + p.y) / 2 + 22,
        q = setDown(bellArt(), x, y, { shade: 14, z: 240, quiet: 1 });
      R.focus = { x, y };
      R.zoomT = 1.3;
      yield* plummet(q, 240, 0.5);
      Snd.play('bell');
      Snd.play('big');
      shake(8);
      VFX.dust(x, y, 9, 100);
      q.gone = true;
      SETS.low.bell(e, x, y);
      yield 0.6;
      R.focus = e;
      return;
    }
    if (i === 2) {
      yield* strikeHour();
      setPiece('vigil', e);
      yield* speak(e, n.line, 1.6);
      R.focus = { x: e.hx, y: e.hy };
      R.zoomT = 1.08;
      // they were lying under the floor the whole time
      for (let k = 0; k < 2; k++) {
        const a = k * Math.PI + 0.5,
          o = freeSpot(R.z, e.hx + Math.cos(a) * 80, e.hy + Math.sin(a) * 56),
          q = spawnFoe('chorister', o.x, o.y, Math.max(1, e.lvl - 4));
        q.minion = e.id;
        q.team = e.team;
        q.fac = e.fac;
        q.alert = 1;
        q.noxp = 1;
        act(q, 'kneel');
        puff(q.x, q.y, '#7df9e9');
        VFX.dust(q.x, q.y, 8, 80);
        Snd.play('stone');
        later(0.9, () => (q.pose = null));
        yield 0.5;
      }
      yield 0.6;
      R.focus = e;
      return;
    }
    // the last one cracks it
    act(e, 'riHead');
    for (let k = 0; k < 6; k++) {
      Snd.play('toll');
      shake(4 + k);
      ringFx(e.x, e.y, 40 + k * 22, k % 2 ? '#ffe08a' : '#7df9e9');
      R.zoomT = 1.5 + k * 0.05;
      yield Math.max(0.16, 0.5 - k * 0.07);
    }
    Snd.play('crash');
    flash(1, '#fff6d8');
    R.impact = 0.12;
    R.impA = [e];
    const hat = pic('set|cracked', 30, 30, 5, B => {
      B.poly('#a8822c', -11, 0, 11, 0, 8, -8, 6, -17, -6, -17, -8, -8).poly('#d8b244', -11, 0, 0, 0, 0, -17, -6, -17, -8, -8);
      B.poly('#1b1330', 2, 0, 5, 0, 3, -7, 5, -11, 2, -9, 1, -5);
    });
    toss(hat, e.x, e.y, 70, -e.f * 90, 12, 210, { sp: 5 });
    dress(e, n.look);
    burst(e.x, e.y, 66, ['#c9a23c', '#fff0b0', '#6f5a20'], 44, 250, { s: 2.6 });
    shake(14);
    act(e, 'riToll');
    e.skip = 0.3;
    yield 0.6;
    lightning(e.x + 60, e.y - 44, 1);
    yield* speak(e, n.line, 1.3);
    setPiece('midnight', e);
    turnTo(e, p.x);
    yield 0.3;
  },
  /* the armour was all that was holding him up */
  *fall(e, side) {
    yield 0.4;
    VFX.dust(e.x, e.y, 20, 180);
    shake(15);
    Snd.play('big');
    Snd.play('bell');
    act(e, 'dead');
    yield 1.1;
    for (let k = 0; k < 5; k++) {
      Snd.play('clang', 0.5);
      burst(e.x + rnd.r(-20, 20), e.y + rnd.r(-6, 6), 8, ['#8a7430', '#c9a23c', '#5c4d1e'], 8, 110, { s: 3 });
      yield 0.13;
    }
    dress(e, { outfit: 'shirt', topC: '#cfc3a6', top2: '#8a7a5a', cape: null, gloves: null, glowEye: null, scale: 1.25, build: 0.9, pants: '#4a4a56', face: 'calm', wpn: { k: 'none' } });
    act(e, 'riHat');
    turnTo(e, R.p.x);
    const b = stage({
      x: e.x + side * 27,
      y: e.y + 3,
      shade: 12,
      sw: 0,
      draw(g, X, Y, q, now) {
        g.save();
        g.translate(X, Y);
        g.rotate(Math.sin(now * 16) * 0.12 * q.sw);
        putPic(g, bellArt(), 0, 0);
        g.restore();
      },
      step(q, dt) {
        q.sw = Math.max(0, q.sw - dt * 0.7);
      },
    });
    yield 0.9;
    UI.sub(e.n, e.B.win);
    for (let k = 0; k < 3; k++) {
      // one, ... two, ... three
      b.sw = 1;
      Snd.play('ting');
      ringFx(b.x, b.y, 26, '#ffe08a');
      yield 1.45;
    }
    UI.sub();
  },
};

/* ---------- Old Marrow ---------- */
/** A harpoon standing in the ground. */
const ironArt = () =>
  pic('set|iron', 16, 46, 4, B => {
    B.line('#7a2e3a', 2.6, 0, 0, 0, -40).line('#a04a56', 1, -0.6, -2, -0.6, -40).line('#fff6df', 3, 0, 0, 0, -9).poly('#fff6df', -4, -8, 0, -2, 4, -8, 0, -12);
    B.line('#e8d3a0', 1.4, 0, -36, 4, -30, 1, -24, 5, -18);
  });
SCENE.marrow = {
  *intro(e, L) {
    const p = R.p,
      s = p.x < e.x ? 1 : -1;
    e.hidden = true;
    R.focus = p;
    R.zoomT = 1.5;
    act(p, 'look');
    yield 0.7;
    p.pose = null;
    // it lands between your feet
    const x = p.x + s * 14,
      y = p.y + 3,
      q = stage({
        x: x + s * 260,
        y,
        z: 150,
        shade: 3,
        u: 0,
        draw(g, X, Y, w) {
          const A = ironArt();
          g.save();
          g.translate(X, Y);
          g.rotate(w.u < 1 ? s * 0.98 : s * 0.4 + Math.sin(w.u * 30) * 0.06 * Math.max(0, 2 - w.u));
          g.drawImage(A.c, A.ox, A.oy, A.w, A.h);
          g.restore();
        },
        step(w, dt) {
          if (w.u >= 1) w.u += dt;
        },
      });
    Snd.play('wind');
    yield* during(0.34, u => {
      q.x = x + s * 260 * (1 - u);
      q.z = 150 * (1 - u);
      q.u = u * 0.99;
    });
    q.u = 1;
    q.z = 0;
    Snd.play('clang');
    Snd.play('stone');
    shake(7);
    VFX.dust(x, y, 7, 90);
    act(p, 'hurt');
    p.f = s;
    yield 0.9;
    p.pose = null;
    // and he comes to get it back
    e.hidden = false;
    const hx = e.x,
      hy = e.y;
    e.x = hx + s * 90;
    turnTo(e, p.x);
    e.act = null;
    R.focus = e;
    R.zoomT = 1.35;
    yield* walkIn(e, hx, hy, 62);
    turnTo(e, p.x);
    e.act = 'maSea';
    yield* speak(e, L[0], 1.6);
    nameCard(e);
    if (L[1]) yield* speak(e, L[1], 1.8);
    q.gone = true;
    Snd.play('dash');
    e.act = null;
  },
  *change(e, n) {
    const p = R.p;
    e.pose = null;
    e.act = 'maSea';
    R.wxForce = 'fog';
    yield 0.9;
    Snd.play('roar', 0.8);
    shake(4);
    yield 0.5;
    e.act = null;
    act(e, 'maStare');
    const s = p.x < e.x ? 1 : -1,
      y = e.y - 9,
      w = stage({
        x: e.x - s * 250,
        y,
        z: 6,
        quiet: 1,
        noShade: 1,
        draw(g, X, Y, q, now) {
          const A = whaleArt();
          g.save();
          g.translate(X, Y);
          if (s < 0) g.scale(-1, 1);
          g.globalAlpha = 0.7;
          g.rotate(Math.sin(now * 2) * 0.05);
          g.drawImage(A.c, A.ox, A.oy, A.w, A.h);
          g.restore();
          void q;
        },
      });
    R.zoomT = 1;
    R.focus = { x: e.x, y: e.y - 26 };
    UI.sub(e.n, n.line);
    yield* during(2.8, u => {
      w.x = e.x - s * 250 + s * 520 * u;
      w.z = 5 + Math.sin(u * 7) * 6;
    });
    R.focus = e;
    UI.sub();
    w.gone = true;
    toss(hatArt('marrow', '#d8a02e', '#8a6a1c'), e.x, e.y, 52, -e.f * 60, 10, 160);
    dress(e, n.look);
    R.zoomT = 1.6;
    turnTo(e, p.x);
    act(e, 'maBlow');
    Snd.play('roar');
    shake(9);
    eruptAt(e, 3);
    yield 0.8;
    setPiece('whale', e);
  },
  *fall(e, side) {
    yield 0.4;
    act(e, 'dead');
    VFX.dust(e.x, e.y, 14, 120);
    shake(8);
    yield 1;
    dress(e, { glowEye: null, wpn: Object.assign({}, e.look.wpn, { k: 'none' }) });
    act(e, 'maSit');
    turnTo(e, R.p.x);
    setDown(ironArt(), e.x + side * 17, e.y + 5, { shade: 3 });
    Snd.play('stone');
    yield 0.8;
    // far off, something white goes down
    Snd.play('roar', 0.3);
    yield 0.6;
    yield* speak(e, e.B.win, 2.6);
  },
  *leave(e) {
    act(e, 'maBlow');
    Snd.play('whistle');
    yield 0.6;
    const s = e.f;
    e.pose = null;
    turnTo(e, e.x - s * 9);
    yield* walkIn(e, e.x - s * 70, e.y, 110);
  },
};

/* ---------- Saint Dice ---------- */
const cardArt = r =>
  pic('set|card' + r, 9, 12, 6, B => B.rect(-3.4, -5, 6.8, 10, '#fff6e6').disc(0, 0, 1.8, r ? '#c0304a' : '#17121f').rect(-2.6, -4.2, 1, 1.6, r ? '#c0304a' : '#17121f'));
const cards = (e, n) => {
  for (let k = 0; k < n; k++) toss(cardArt(k % 2), e.x, e.y, rnd.r(16, 40), rnd.r(-110, 110), rnd.r(-40, 40), rnd.r(60, 190), { g: 190, shade: 2, sp: rnd.r(8, 16) });
};
const dieThing = (x, y, r, o) =>
  stage(
    Object.assign(
      {
        x,
        y,
        n: 1,
        a: 0,
        shade: r,
        draw(g, X, Y, q) {
          VFX.BITS.die(g, X, Y - r, r, q.a, null, q.n);
        },
      },
      o,
    ),
  );
SCENE.dice = {
  *intro(e, L) {
    const p = R.p,
      s = p.x < e.x ? -1 : 1;
    e.hidden = true;
    // a hand of cards blows past, and there is somebody in it
    for (let k = 0; k < 3; k++) {
      cards({ x: e.x + rnd.r(-20, 20), y: e.y }, 7);
      Snd.play('page');
      yield 0.2;
    }
    puff(e.x, e.y, '#f2c14e');
    e.hidden = false;
    turnTo(e, p.x);
    act(e, 'diDouble');
    Snd.play('coin');
    cards(e, 12);
    yield 0.8;
    act(e, 'diBow');
    yield* speak(e, L[0], 2.2);
    e.pose = null;
    // evens or odds
    act(e, 'diSnap');
    yield 0.2;
    const d = dieThing(e.x, e.y, 6, { z: 34 }),
      x0 = e.x,
      x1 = (e.x + p.x) / 2 + s * 8,
      y1 = e.y + 16;
    R.focus = d;
    R.zoomT = 1.7;
    Snd.play('ting');
    yield* during(1.1, u => {
      d.x = lerp(x0, x1, u);
      d.y = lerp(e.y, y1, u);
      d.z = Math.abs(Math.cos(u * 11)) * 40 * (1 - u) * (1 - u);
      d.a = (1 - u) * 14;
      d.n = u > 0.92 ? 6 : 1 + (((u * 40) | 0) % 6);
    });
    d.a = 0;
    d.n = 6;
    Snd.play('stone');
    yield 0.5;
    R.focus = e;
    R.zoomT = 1.5;
    nameCard(e);
    e.act = 'diFlip';
    yield* speak(e, L[1] || 'Roll.', 1.3);
    e.act = null;
  },
  *change(e, n) {
    const p = R.p;
    act(e, 'diKnee');
    yield 0.4;
    say(e, 'Hee hee...', 0.9);
    yield 0.7;
    toss(coatArt('dice', '#f3ead6', '#c0304a'), e.x, e.y, 34, -e.f * 90, -14, 190);
    toss(hatArt('dice', '#c0304a', '#f2c14e'), e.x, e.y, 50, e.f * 60, 10, 230);
    dress(e, n.look);
    act(e, 'diDouble');
    cards(e, 16);
    Snd.play('coin');
    flash(0.5, '#ffe08a');
    yield* speak(e, n.line, 1.2);
    setPiece('house', e);
    R.focus = { x: e.hx, y: e.hy };
    R.zoomT = 1.08;
    Snd.play('stone');
    Snd.play('news');
    shake(6);
    yield 1.2;
    R.focus = e;
    turnTo(e, p.x);
    e.pose = null;
  },
  *fall(e, side) {
    yield 0.4;
    act(e, 'dead');
    cards(e, 18);
    Snd.play('page');
    yield 1.1;
    act(e, 'diSit');
    dress(e, { glowEye: null });
    turnTo(e, R.p.x);
    yield 0.5;
    act(e, 'diRoll');
    yield 0.25;
    // the first ones of his life
    const D = [-1, 1].map(k => dieThing(e.x + side * 8, e.y + 4, 4.6, { z: 20, k }));
    Snd.play('ting');
    yield* during(0.9, u => {
      for (const d of D) {
        d.x = e.x + side * (8 + u * 24) + d.k * 7 * u;
        d.y = e.y + 4 + d.k * 3 * u + u * 5;
        d.z = Math.abs(Math.cos(u * 10)) * 20 * (1 - u);
        d.a = (1 - u) * 12 * d.k;
        d.n = u > 0.9 ? 1 : 1 + (((u * 36 + d.k * 2) | 0) % 6);
      }
    });
    for (const d of D) {
      d.n = 1;
      d.a = 0;
    }
    Snd.play('stone');
    num(D[0].x, D[0].y, 30, 'Snake eyes', '#ff9d9d', 1);
    yield 0.8;
    act(e, 'diSit');
    yield* speak(e, e.B.win, 2.2);
  },
  *leave(e) {
    act(e, 'diBow');
    yield 0.7;
    cards(e, 18);
    Snd.play('coin');
  },
};

/* ---------- Admiral Corvane Holt ---------- */
SCENE.holt = {
  *intro(e, L) {
    const p = R.p,
      s = p.x < e.x ? 1 : -1,
      hx = e.x,
      hy = e.y;
    e.hidden = true;
    R.focus = p;
    R.zoomT = 1.3;
    act(p, 'look');
    Snd.play('cannon');
    yield 0.7;
    p.pose = null;
    const mm = { k: 'rain', shp: 'shell' };
    void mm;
    for (let k = 0; k < 3; k++) {
      // ranging shots: over, short, and one where you are looking
      const x = hx + s * (90 - k * 34),
        y = hy + [-24, 20, -2][k],
        q = stage({ x, y, z: 240, shade: 8, quiet: 1, draw: (g, X, Y) => VFX.BITS.shell(g, X, Y, 6, Math.PI / 2) });
      R.focus = { x: (x + p.x) / 2, y };
      yield* plummet(q, 240, 0.3);
      q.gone = true;
      Snd.play('big');
      Snd.play('fire');
      shake(10);
      flash(0.3, '#ffb347');
      VFX.decal(x, y, 30);
      VFX.dust(x, y, 16, 150);
      burst(x, y, 6, ['#ffb347', '#ffe08a', '#5a4a4a'], 30, 230, { s: 2.6 });
      yield 0.24;
    }
    // he walks out of the smoke without hurrying
    e.hidden = false;
    e.x = hx + s * 86;
    e.act = null;
    turnTo(e, p.x);
    R.focus = e;
    R.zoomT = 1.4;
    yield* during(1.5, u => {
      const x = lerp(hx + s * 86, hx, u);
      e.mvA = R.t;
      e.mvS = 57;
      e.x = x;
      if (often(9, FR)) VFX.dust(hx + rnd.r(-60, 60), hy + rnd.r(-20, 20), 1, 26);
    });
    e.act = 'hoAtt';
    yield* speak(e, L[0], 2.2);
    e.act = null;
    act(e, 'hoSalute');
    nameCard(e);
    if (L[1]) yield* speak(e, L[1], 2);
    e.pose = null;
  },
  *change(e, n, i) {
    const p = R.p;
    if (i === 1) {
      act(e, 'hoPoint');
      e.skip = 0.1;
      yield 0.3;
      // a flare
      const f = stage({ x: e.x, y: e.y, z: 40, quiet: 1, noShade: 1, glow: 90, draw: (g, X, Y) => (VFX.dot(g, X, Y, 4.4, '#ff4a3a'), VFX.dot(g, X, Y, 2.4, '#ffe08a')) });
      Snd.play('gun');
      yield* during(0.9, u => {
        f.z = 40 + 170 * smooth(u);
        part(f.x, f.y, f.z, { vx: rnd.r(-14, 14), vz: -30, c: '#ff9d7a', l: 0.7, s: 2.4 });
      });
      flash(0.6, '#ff6a4a');
      f.gone = true;
      yield* speak(e, n.line, 1.6);
      setPiece('battery', e);
      Snd.play('cannon');
      yield 0.3;
      Snd.play('cannon');
      shake(5);
      yield 0.4;
      return;
    }
    act(e, 'hoKnee');
    yield 0.5;
    e.plate = 0;
    toss(hatArt('holt', '#26315a', '#f2c14e'), e.x, e.y, 54, -e.f * 60, 10, 180);
    toss(coatArt('holt', '#c3cbdc', '#26315a'), e.x, e.y, 34, e.f * 80, -12, 170);
    burst(e.x, e.y, 26, ['#c3cbdc', '#8a93a8', '#fff'], 34, 240, { s: 3 });
    Snd.play('crash');
    dress(e, PLATES[0]);
    dress(e, n.look);
    shake(9);
    yield 0.5;
    act(e, 'hoPoint');
    yield* speak(e, n.line, 1.7);
    for (let k = 0; k < 4; k++) {
      Snd.play('cannon');
      flash(0.25, '#ffb347');
      shake(6);
      yield 0.17;
    }
    setPiece('battery', e);
    turnTo(e, p.x);
  },
  *fall(e, side) {
    yield 0.4;
    act(e, 'dead');
    Snd.play('crash');
    VFX.dust(e.x, e.y, 14, 130);
    shake(8);
    yield 1;
    // he gets up, because he always gets up
    act(e, 'hoKnee');
    dress(e, { glowEye: null });
    yield 0.7;
    turnTo(e, R.p.x);
    act(e, 'hoSalute');
    yield 1.5;
    dress(e, { wpn: { k: 'quill', c: '#f3ead6', h: '#17121f', book: '#26315a' } });
    act(e, 'hoNote');
    Snd.play('page');
    yield 0.4;
    Snd.play('scrape');
    yield* speak(e, e.B.win, 2.4);
    void side;
  },
  *leave(e) {
    act(e, 'hoSalute');
    yield 0.9;
    Snd.play('cannon');
    VFX.dust(e.x, e.y, 20, 120);
  },
};

/* ---------- Nobody ---------- */
/** A shadow that has decided to go somewhere. */
const longShadow = (x0, y0) =>
  stage({
    x: x0,
    y: y0 - 2,
    quiet: 1,
    noShade: 1,
    x1: x0,
    y1: y0,
    r: 0,
    draw(g, X, Y, q) {
      const dx = q.x1 - q.x,
        dy = q.y1 - q.y;
      VFX.lens(g, X - 6, Y + 2, X + dx, Y + dy, 9, '#17121f', 0.85, 0.7);
      g.globalAlpha = 0.92;
      g.fillStyle = '#17121f';
      g.beginPath();
      g.ellipse(X + dx, Y + dy, q.r, q.r * 0.5, 0, 0, TAU);
      g.fill();
      g.globalAlpha = 1;
    },
  });
SCENE.nobody = {
  *intro(e, L) {
    const p = R.p,
      hx = e.x,
      hy = e.y;
    e.hidden = true;
    R.focus = p;
    R.zoomT = 1.5;
    Snd.play('hush');
    yield 0.9;
    // yours leaves without you
    const q = longShadow(p.x, p.y);
    turnTo(p, hx);
    yield* during(1.3, u => {
      const k = smooth(u);
      q.x1 = lerp(p.x, hx, k);
      q.y1 = lerp(p.y, hy, k);
      q.r = 5 + 15 * k;
      R.focus = { x: lerp(p.x, (p.x + hx) / 2, k), y: lerp(p.y, hy, k) };
    });
    yield 0.4;
    // and stands up
    const w = stage({
      x: hx,
      y: hy,
      look: e.look,
      pose: 'nbTilt',
      at: 0,
      f: e.f,
      quiet: 1,
      noShade: 1,
      sink: 60,
      draw(g, X, Y, z) {
        g.save();
        g.beginPath();
        g.rect(X - 60, Y - 130, 120, 132);
        g.clip();
        PUP.put(g, PUP.sprite(z, 0), X, Y + z.sink);
        g.restore();
      },
      step(z, dt) {
        z.at += dt;
      },
    });
    Snd.play('ink');
    yield* during(1.6, u => {
      w.sink = 60 * (1 - smooth(u));
      if (often(30, FR)) part(hx + rnd.r(-16, 16), hy + rnd.r(-6, 6), 2, { vz: rnd.r(20, 60), g: 0, c: '#2a2148', l: 0.7, s: 2.4 });
    });
    w.gone = true;
    e.hidden = false;
    e.act = 'nbTilt';
    yield* speak(e, L[0], 1.1);
    // he does whatever you do
    act(p, 'look');
    act(e, 'look');
    yield 0.8;
    p.pose = null;
    act(p, 'nod');
    act(e, 'nod');
    yield 0.5;
    p.pose = null;
    e.pose = null;
    q.gone = true;
    nameCard(e);
    e.act = 'nbLook';
    if (L[1]) yield* speak(e, L[1], 2.4);
    e.act = null;
  },
  *change(e, n, i) {
    const p = R.p;
    if (i === 1) {
      act(e, 'nbHug');
      yield 0.7;
      R.zoomT = 1.75;
      setPiece('name', e);
      Snd.play('hush');
      yield* speak(e, n.line, 1.6);
      act(e, 'nbTilt');
      R.zoomT = 1.1;
      R.focus = { x: e.hx, y: e.hy };
      yield 1;
      R.focus = e;
      return;
    }
    // everything he had left to say
    act(e, 'nbEars');
    e.skip = 0;
    yield 0.6;
    yield* speak(e, 'Say it.', 0.8);
    yield* speak(e, 'Say it...', 0.8);
    flash(0.8, '#ff5d73');
    shake(14);
    Snd.play('roar');
    Snd.play('hush');
    for (let k = 0; k < 3; k++) {
      ringFx(e.x, e.y, 60 + k * 50, '#ff5d73');
      yield 0.12;
    }
    yield* speak(e, n.line, 1.2);
    dress(e, { hairC: '#ff5d73' });
    setPiece('name', e);
    turnTo(e, p.x);
  },
  *fall(e, side) {
    const p = R.p;
    yield 0.4;
    act(e, 'dead');
    yield 1.2;
    act(e, 'nbHug');
    turnTo(e, p.x);
    yield 0.8;
    yield* walkIn(p, e.x + side * 26, e.y + 2, 60);
    p.f = -side;
    act(p, 'talk');
    UI.sub(G.name, `Your name is ${G.name}. Same as mine.`);
    yield 2;
    UI.sub();
    p.pose = null;
    // a little at a time, as if somebody were remembering
    const O = G.look;
    act(e, 'nbLook');
    for (const patch of [{ skin: O.skin, glowEye: null }, { hairC: O.hairC }, { topC: O.topC, top2: O.top2 }, { pants: O.pants, boots: O.boots, hatC: O.hatC, wpn: { k: 'none' } }]) {
      dress(e, patch);
      burst(e.x, e.y, 22, ['#ffe08a', '#fff'], 8, 60, { g: -20, gl: 1 });
      Snd.play('ting');
      yield 0.45;
    }
    yield* speak(e, e.B.win, 2.2);
    act(e, 'wave');
    yield 0.7;
    for (let k = 0; k < 14; k++) {
      part(e.x + rnd.r(-10, 10), e.y, rnd.r(4, 40), { vz: rnd.r(20, 70), g: 0, c: '#ffe08a', l: 1, s: 1.8, gl: 1 });
      if (k % 3 === 0) yield 0.06;
    }
    Snd.play('light');
  },
};

/* ---------- your rival ---------- */
const gloveArt = () => pic('set|glove', 12, 9, 4, B => B.rect(-4, -3, 6, 5, '#f3ead6').rect(2, -3, 3, 1.4, '#f3ead6').rect(2, -1, 3.4, 1.4, '#f3ead6').rect(2, 1, 3, 1.4, '#f3ead6').rect(-5, -2.4, 1.6, 4, '#c9b48a'));
const wantedArt = k =>
  pic('set|want' + k, 18, 22, 8, B => {
    const [a, b] = k === 'l' ? [-7, 0] : k === 'r' ? [0, 7] : [-7, 7];
    B.rect(a, -10, b - a, 18, '#ead9b0').rect(a + (k === 'r' ? 0 : 1), -8.6, b - a - 1, 2, '#7a3a2a').rect(a + (k === 'r' ? 0 : 2), -5.6, b - a - 2, 8, '#b59a6a').rect(a + (k === 'r' ? 0 : 1), 4, b - a - 1, 1.6, '#7a3a2a');
    if (k !== 'r') B.rect(-3, -4, 3, 5, '#5a4632');
    if (k !== 'l') B.rect(0, -4, 3, 5, '#5a4632');
  });
SCENE.rival = {
  *intro(e, L) {
    const p = R.p,
      V = G.rival,
      s = p.x < e.x ? 1 : -1,
      hx = e.x,
      hy = e.y,
      T = V.temper;
    e.act = null;
    if (T === 'proud') {
      e.x = hx + s * 70;
      turnTo(e, p.x);
      yield* walkIn(e, hx, hy, 58);
      yield* speak(e, L[0], 1.8);
      act(e, 'rvGlove');
      yield 0.34;
      Snd.play('swing');
      const q = toss(gloveArt(), e.x - s * 12, e.y, 24, -s * Math.min(110, Math.abs(p.x - e.x) * 1.4), (p.y - e.y) * 1.2, 70, { shade: 3 });
      void q;
      yield 0.8;
      act(p, 'hurt');
      p.skip = 0.1;
      yield 0.35;
      p.pose = null;
      nameCard(e);
      act(e, 'rvSalute');
      yield* speak(e, L[1] || 'Draw.', 1.6);
    } else if (T === 'cheerful') {
      e.x = hx + s * 150;
      turnTo(e, p.x);
      UI.sub(e.n, L[0]);
      yield* walkIn(e, hx, hy, 170);
      VFX.dust(e.x, e.y, 8, 90);
      Snd.play('land');
      act(e, 'rvPant');
      yield 1.1;
      UI.sub();
      nameCard(e);
      act(e, 'rvThumb');
      yield* speak(e, L[1] || 'Ready?', 1.6);
    } else if (T === 'cold') {
      // has been standing there for some time, with their back to you
      e.th = -Math.PI / 2;
      act(e, 'rvStand');
      yield 0.7;
      yield* speak(e, L[0], 2);
      yield* during(0.9, u => {
        e.th = lerp(-Math.PI / 2, s > 0 ? -Math.PI : 0, smooth(u));
      });
      e.th = undefined;
      turnTo(e, p.x);
      nameCard(e);
      Snd.play('metal');
      yield* speak(e, L[1] || 'Begin.', 1.4);
    } else {
      act(e, 'rvRead');
      const w = stage({ x: e.x - s * 9, y: e.y + 2, z: 19, quiet: 1, noShade: 1, draw: (g, X, Y) => putPic(g, wantedArt('all'), X, Y) });
      yield* speak(e, L[0], 1.8);
      act(e, 'rvTear');
      yield 0.4;
      w.gone = true;
      Snd.play('page');
      Snd.play('scrape');
      for (const k of ['l', 'r']) toss(wantedArt(k), e.x - s * 9, e.y + 3, 22, k === 'l' ? -40 : 40, 8, 60, { g: 120, sp: k === 'l' ? -3 : 3, shade: 3 });
      yield 0.6;
      nameCard(e);
      act(e, 'rvPoint');
      yield* speak(e, L[1] || 'Now.', 1.6);
    }
    e.pose = null;
    e.x = hx;
    e.y = hy;
  },
  *change(e, n, i) {
    const p = R.p;
    if (i === 1) {
      act(e, 'rvKnee');
      yield 0.5;
      act(e, 'raise');
      yield 0.2;
      toss(coatArt('rv' + e.look.topC, e.look.topC, '#f3ead6'), e.x, e.y, 34, -e.f * 80, -12, 190);
      dress(e, n.look);
      Snd.play('wind');
      puff(e.x, e.y, e.look.topC);
      e.pose = null;
      yield 0.3;
      act(e, 'rvPoint');
      yield* speak(e, n.line, 1.7);
      turnTo(e, p.x);
      return;
    }
    act(e, 'rvKnee');
    yield 0.6;
    const E = EL[e.el];
    for (let k = 0; k < 3; k++) {
      Snd.play(E.s);
      ringFx(e.x, e.y, 30 + k * 26, E.c);
      shake(3 + k * 2);
      yield 0.26;
    }
    dress(e, n.look);
    act(e, 'raise');
    flash(0.7, E.c);
    eruptAt(e, 3);
    Snd.play('roar');
    yield* speak(e, n.line, 1.7);
  },
  *fall(e, side) {
    const p = R.p,
      V = G.rival;
    yield 0.4;
    act(e, 'dead');
    VFX.dust(e.x, e.y, 9, 100);
    yield 1.1;
    if (V.mood > 25) {
      act(e, 'rvLaugh');
      Snd.play('drum');
      yield* speak(e, e.B.win, 1.8);
      yield* walkIn(p, e.x + side * 20, e.y + 2, 70);
      p.f = -side;
      turnTo(e, p.x);
      act(e, 'rvReach');
      yield 0.6;
      act(p, 'talk');
      yield 0.5;
      p.pose = null;
      act(e, 'rvPant');
      yield 0.6;
      return;
    }
    turnTo(e, p.x);
    act(e, 'rvPunch');
    for (let k = 0; k < 3; k++) {
      yield 0.47;
      Snd.play('thud');
      shake(3);
      VFX.dust(e.x + e.f * 14, e.y + 2, 3, 40);
      yield 0.43;
    }
    yield* speak(e, e.B.win, 2);
  },
};

/* ---------- when it is you who goes down ---------- */
const GLOAT = {
  crake: ['Log it. One pirate, damaged in transit.', 'Next!'],
  tully: ['Pit wins. Pit always wins.', 'Somebody carry the kid out. Gently.'],
  thrush: ['And... out goes the light.', 'Mind the dark on your way down.'],
  brask: ['Cracked in the cooling. Pity.', 'Good metal. Bad temper.'],
  quince: ['Another windfall for the pigs.', 'Back in the soil with you.'],
  vire: ['You break so prettily.', 'Seven years of that. For you, not me.'],
  voss: ['Sleep. It is warm at the end, they say.', 'Dig it a hole. If you can find ground.'],
  quill: ['Balance: zero. Account closed.', 'File that under W, for "was".'],
  reel: ['AND THAT IS THE SHOW!', 'Good rhythm. Wrong song.'],
  halloway: ['First time is the worst. You will see.', 'Tide comes for everyone, love.'],
  ringer: ['THE HOUR WAS NOT YOURS.', 'TOLL. TOLL. TOLL.'],
  marrow: ['Not the whale.', 'Fins next time. Bring fins.'],
  dice: ['House wins!', 'Double or nothing? No? Nothing, then.'],
  holt: ['Collected.', 'Log the time. And find them a clean blanket.'],
  nobody: ['Now you know.', '...'],
};
