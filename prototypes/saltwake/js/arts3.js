/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake techniques, third part: bare hands and powder. How techniques run is explained in arts.js. */
'use strict';

/* ====================================================================================================================
   BRAWLER: close, quick, and hard to hit back. Opens guards, answers what comes, throws what will not move.
   ==================================================================================================================== */
Object.assign(ANIM, {
  /* in under the elbow, and up */
  artGut: at4([
    [0.6, { r: [0.4, 0, -4.4], t: [26, 0, 30], y: 24, R: [96, -40, 0.66], L: [-24, 20, 0.6], a: [-3.6, 2, 0, 30], b: [4.4, -1.8, 0, 0] }],
    [1, { r: [1.2, 0, -5.8], t: [32, -6, 48], y: 30, h: [-10, -8], R: [120, -44, 0.82], L: [-20, 26, 0.6], a: [-3.2, 2, 0, 38], b: [5, -1.8, 0, 0] }],
    [2, { r: [5.8, 0, -3.8], t: [12, 4, -34], y: -20, R: [44, 4, 1], L: [-96, -20, 0.5], a: [-1.2, 2, 0, 60], b: [8.6, -1.8, 0, 0], ex: 1 }],
    [2.5, { r: [6.2, 0, -2.8], t: [6, 6, -42], y: -22, R: [42, 18, 1], L: [-96, -20, 0.5], a: [-1, 2, 0, 64], b: [8.6, -1.8, 0, 0], ex: 1 }],
    [3, { r: [6.2, 0, -2.4], t: [4, 6, -46], y: -22, R: [38, 26, 0.98], L: [-96, -20, 0.5], a: [-1, 2, 0, 64], b: [8.6, -1.8, 0, 0], ex: 1 }],
  ]),
  /* what is left of whoever it landed on */
  fold: { d: 0.9, loop: 1, k: [
    [0, { r: [-0.6, 0, -3.4], t: [46, 0, 0], h: [0, 20], R: [20, -44, 0.5], L: [-20, -44, 0.5], a: [-1.6, 1.8, 0, 30], b: [1.8, -1.8, 0, 0], ex: 2 }],
    [0.5, { r: [-0.6, 0, -4], t: [52, 2, 4], h: [4, 26], R: [18, -48, 0.5], L: [-18, -48, 0.5], a: [-1.6, 1.8, 0, 36], b: [1.8, -1.8, 0, 0], ex: 2 }],
    [1, { r: [-0.6, 0, -3.4], t: [46, 0, 0], h: [0, 20], R: [20, -44, 0.5], L: [-20, -44, 0.5], a: [-1.6, 1.8, 0, 30], b: [1.8, -1.8, 0, 0], ex: 2 }],
  ] },
  /* under it to the left, and a left on the way up */
  artHookL: at4([
    [0.45, { r: [1, -4.6, -5.6], t: [30, -18, -20], y: 6, h: [6, -16], R: [24, 10, 0.42], L: [-30, 14, 0.44], a: [-1.6, 1.2, 0, 30], b: [2.4, -4.8, 0, 0] }],
    [1, { r: [2, -3.4, -3.8], t: [18, -14, -46], y: -12, R: [20, 14, 0.42], L: [-106, -10, 0.72], a: [-1.6, 1.4, 0, 36], b: [3.4, -4.4, 0, 0] }],
    [2, { r: [4.8, 0, -1.4], t: [12, 8, 34], y: 26, R: [10, 12, 0.42], L: [-42, 16, 0.96], a: [-1, 1.9, 0, 50], b: [6.4, -2, 0, 20], ex: 1 }],
    [3, { r: [4.8, 0.6, -1.2], t: [10, 10, 56], y: 34, R: [6, 12, 0.42], L: [-14, 18, 0.82], a: [-1, 1.9, 0, 50], b: [6.4, -2, 0, 26], ex: 1 }],
  ]),
  /* the same on the other side */
  artHookR: at4([
    [0.45, { r: [1, 4.6, -5.6], t: [30, 18, 20], y: -6, h: [-6, -16], R: [30, 14, 0.44], L: [-24, 10, 0.42], a: [2, 4.8, 0, 0], b: [-0.6, -1.2, 0, 30] }],
    [1, { r: [2, 3.4, -3.8], t: [18, 14, 50], y: 20, R: [110, -10, 0.72], L: [-16, 14, 0.42], a: [2.6, 4.4, 0, 0], b: [-0.6, -1.4, 0, 36] }],
    [2, { r: [5, 0, -1.6], t: [12, -8, -36], y: -26, R: [42, 14, 0.98], L: [-10, 12, 0.42], a: [6.6, 2, 0, 16], b: [-1, -1.9, 0, 50], ex: 1 }],
    [3, { r: [5, -0.6, -1.4], t: [10, -10, -58], y: -34, R: [14, 16, 0.84], L: [-6, 12, 0.42], a: [6.6, 2, 0, 24], b: [-1, -1.9, 0, 50], ex: 1 }],
  ]),
  /* and then over the top of everything */
  artSmash: at4([
    [0.4, { r: [0.6, -3.6, -6.2], t: [34, -16, 10], h: [6, -18], R: [40, -20, 0.5], L: [-24, 10, 0.46], a: [-2, 1.2, 0, 30], b: [2, -4.2, 0, 0] }],
    [1, { r: [0.4, -1, -0.8], t: [-10, 0, 68], y: 36, R: [130, 42, 0.98], L: [-12, 16, 0.76], a: [-4.8, 1.8, 0, 48], b: [4.8, -2, 3.4, -8], al: 1.4 }],
    [1.6, { r: [4.6, 0, 0], t: [10, -4, 10], y: 0, R: [70, 60, 1], L: [-60, 0, 0.6], a: [-4, 1.8, 1, 70], b: [9, -2, 2.6, -8], al: 2.6, ex: 1 }],
    [2, { r: [7.8, 0, -4.8], t: [40, -8, -44], y: -30, R: [46, 2, 1], L: [-104, -30, 0.5], a: [-2, 2, 0, 72], b: [11.6, -1.8, 0, 0], ex: 1 }],
    [3, { r: [8.6, 0, -5.6], t: [46, -10, -60], y: -34, R: [22, -26, 0.98], L: [-110, -34, 0.5], a: [-1.8, 2, 0, 74], b: [11.6, -1.8, 0, 0], ex: 1 }],
  ]),
  /* up, one fist over the head, and one knee and that fist go into the floor */
  artShake: at4([
    [0.4, { r: [0, 0, -6.4], t: [40, 0, 0], h: [0, -14], R: [34, -50, 0.8], L: [-34, -50, 0.8], a: [-2, 2.4, 0, 24], b: [2, -2.4, 0, 14] }],
    [1, { r: [0, 0, 1.4], t: [-24, 0, 26], h: [0, 14], R: [34, 84, 1], L: [-70, 20, 0.94], a: [-2.6, 1.8, 4, 72], b: [3, -1.8, 8, 10], al: 13, ex: 1 }],
    [1.6, { r: [1, 0, 0.4], t: [20, 0, 6], h: [0, 20], R: [14, 50, 1], L: [-100, 44, 1], a: [1, 2, 4, 50], b: [0, -2, 6, 50], al: 9, ex: 1 }],
    [2, { r: [1.8, 0, -7.8], t: [48, 0, -10], h: [0, 0], R: [12, -66, 1], L: [-136, 50, 1], a: [5, 2.6, 0, 0], b: [-3.4, -2.4, 0, 78], ex: 1 }],
    [3, { r: [1.8, 0, -8], t: [50, 0, -12], h: [0, -14], R: [12, -68, 1], L: [-140, 44, 1], a: [5, 2.6, 0, 0], b: [-3.4, -2.4, 0, 80], ex: 1 }],
    [3.5, { r: [1, 0, -5], t: [30, 0, 0], R: [30, -50, 0.7], L: [-50, -10, 0.7], a: [4, 2.4, 0, 0], b: [-3, -2.2, 0, 50] }],
  ]),
  /* there are not enough arms for this */
  artHaul: at4(
    [
      [1, { r: [-1, 0, -2.8], t: [8, 0, 48], y: 30, R: [104, 0, 0.62], L: [-20, 10, 0.5], a: [-4, 2.4, 0, 10], b: [4, -2.2, 0, 0], ex: 1 }],
      [2, { r: [3.2, 0, -3], t: [24, 0, 40], y: 10, h: [0, -6], R: [122, 0, 0.62], L: [-34, 14, 1], a: [-4.6, 2.4, 0, 46], b: [6.6, -2.2, 0, 0], ex: 1 }],
      [2.5, { r: [3.2, 0, -2.6], t: [24, 0, -40], y: 10, h: [0, -6], R: [34, 14, 1], L: [-122, 0, 0.62], a: [-4.6, 2.4, 0, 46], b: [6.6, -2.2, 0, 0], ex: 1 }],
      [3, { r: [3.2, 0, -3], t: [24, 0, 40], y: 10, h: [0, -6], R: [122, 0, 0.62], L: [-34, 14, 1], a: [-4.6, 2.4, 0, 46], b: [6.6, -2.2, 0, 0], ex: 1 }],
    ],
    { cyc: 2 },
  ),
  /* from the floor to the sky */
  artSkyP: at4([
    [0.7, { r: [1, 0, -6.6], t: [36, 0, 46], y: 26, h: [0, -20], R: [112, -56, 0.9], L: [-20, 6, 0.5], a: [-3.4, 2, 0, 38], b: [5, -2, 0, 0] }],
    [1, { r: [2, 0, -7.4], t: [40, 0, 56], y: 28, h: [0, -24], R: [118, -60, 0.96], L: [-20, 10, 0.5], a: [-3, 2, 0, 44], b: [5, -2, 0, 0], ex: 1 }],
    [2, { r: [4.6, 0, 1.6], t: [-16, 0, -34], y: -24, h: [0, -20], R: [14, 84, 1], L: [-104, -50, 0.8], a: [3, 1.6, 6, 14], b: [1, -1.6, 0, 76], al: 7, ex: 1 }],
    [3, { r: [4.6, 0, 2], t: [-24, 0, -50], y: -26, h: [0, -26], R: [0, 86, 1], L: [-110, -60, 0.8], a: [2.6, 1.6, 7, 24], b: [0.4, -1.6, 1, 80], al: 13, ex: 1 }],
    [3.5, { r: [2, 0, -3], t: [16, 0, -10], y: -8, h: [0, 0], R: [30, 20, 0.6], L: [-60, -20, 0.6], a: [2, 1.8, 0, 0], b: [-2, -1.8, 0, 30], al: 0 }],
  ]),
});
Object.assign(ICONS, {
  igut: ['#M3 9.4c0-1.4 2-1.8 2.7-.6.2-1.8 2.8-2 3.3-.3.4-1.5 2.8-1.4 3.2.1.6-1.2 2.8-.8 2.8.7v5.9c0 2-1.4 3.4-3.4 3.4H7.4c-1.4 0-2.5-.7-3.1-1.9L3 13.9z', 'M17.5 6l4-3M18.4 11.6h4.4M17.5 17l4 3'],
  irope: ['M4 21c-1-6 1.4-8 5-8.6C12.6 11.8 13 8 9 7.4', '#M13.6 6.2 7.4 10V2.4z', 'M20 3c1 6-1.4 8-5 8.6-3.6.6-4 4.4 0 5', '#M10.4 17.8l6.2-3.8v7.6z'],
  ishake: ['#M9.4 1.5h5.2v7h3.2L12 15 6.2 8.5h3.2z', 'M12 17.6v.01M2 19c1.6-2.6 4-3.6 6-3.6M22 19c-1.6-2.6-4-3.6-6-3.6M5.6 22.4c1-1.8 2.2-2.6 3.6-2.8M18.4 22.4c-1-1.8-2.2-2.6-3.6-2.8'],
  ihaul: ['#M9.6 8.6c0-1 1.4-1.2 1.9-.4.2-1.2 1.9-1.3 2.2-.1.3-1 1.9-1 2.2 0 .4-.8 1.9-.5 1.9.5v4.2c0 1.4-1 2.4-2.4 2.4h-2.6c-1 0-1.8-.5-2.2-1.3L9.6 12zM1.6 3.6c0-.8 1.1-1 1.5-.3.2-1 1.5-1 1.7 0 .3-.8 1.5-.8 1.8 0 .3-.6 1.5-.4 1.5.4v3.2c0 1.1-.8 1.9-1.9 1.9H4.1c-.8 0-1.4-.4-1.8-1zM1.6 17c0-.8 1.1-1 1.5-.3.2-1 1.5-1 1.7 0 .3-.8 1.5-.8 1.8 0 .3-.6 1.5-.4 1.5.4v3.2c0 1.1-.8 1.9-1.9 1.9H4.1c-.8 0-1.4-.4-1.8-1z', 'M19.6 7.4l3-1.6M20.4 11.2h3M19.6 15l3 1.6'],
});
Object.assign(MV, {
  gut: { an: 'artGut', k: 'line', d: 2, rg: 36, wd: 28, kb: 26, stun: 1.15, po: 4.4, gb: 1, hk: 'blunt' },
  rope1: { an: 'artHookL', k: 'arc', d: 0.95, rg: 34, a: 170, kb: 40, po: 1.6, hk: 'blunt' },
  rope3: { an: 'artSmash', k: 'arc', d: 1.8, rg: 40, a: 130, kb: 260, po: 3.4, big: 1, hk: 'blunt' },
  shake1: { an: 'artShake', k: 'circle', d: 1.8, rg: 48, off: 8, kb: 150, lift: 160, po: 3, big: 1, hk: 'blunt' },
  shake2: { an: 'artShake', k: 'ring', d: 0.95, rg: 134, sp: 270, kb: 90, lift: 230, po: 1.8, big: 1, el: 'stone' },
  haul1: { an: 'artHaul', k: 'line', ns: 1, d: 0.2, rg: 58, wd: 46, kb: 0, po: 0.4, hk: 'blunt' },
  haul2: { an: 'artSkyP', k: 'circle', d: 3.8, rg: 46, off: 20, kb: 120, lift: 360, po: 9, big: 1, hk: 'blunt', tall: 70 },
});
ARTS.fists = [
  { nm: 'Gut Punch', art: 'gut', ic: 'igut', cd: 4.5, far: 100, c: '#ffd98a', d: 'Up under the ribs. Goes through a guard and leaves whoever it finds folded in half.' },
  { nm: 'Rope-a-Dope', art: 'rope', ic: 'irope', cd: 7, far: 90, c: '#c9f3ff', d: 'Left, right, over the top, and not there in between. Anything swung at you while you weave makes the last one worse.' },
  { nm: 'Ground Shaker', art: 'shake', ic: 'ishake', cd: 9, far: 90, c: '#ffc48a', d: 'A fist into the floor. Everybody nearby leaves it.' },
  { nm: 'Hundred-Hand Haul', art: 'haul', ic: 'ihaul', far: 200, c: '#ffd98a', pose: 'guard', d: 'All hands. You count as all hands.' },
];
ART.gut = function* (e, m, t, a) {
  const B = blowOf(e, MV.gut);
  play(e, 'artGut', 0.19, 0.42);
  a.arm = 0.3;
  yield 0.09;
  t = reaim(e, 100);
  e.mv = B;
  yield* stepIn(e, t, 25, 62, 0.085);
  yield* land(e);
  Snd.swing('fists', 1);
  const hit = new Set(),
    n = artHit(e, B, null, undefined, undefined, hit),
    ca = Math.cos(e.aim),
    sa = Math.sin(e.aim);
  if (n) {
    // it comes out on the other side
    for (const v of hit) {
      if (v.dead || v.gone) continue;
      for (let i = 0; i < 14; i++) part(v.x + ca * 8, v.y + sa * 6, v.z + 15, { k: 1, vx: ca * rnd.r(120, 330) - sa * rnd.r(-90, 90), vy: sa * rnd.r(90, 260) + ca * rnd.r(-70, 70), vz: rnd.r(-50, 90), c: rnd() < 0.5 ? '#fff' : m.c, l: rnd.r(0.16, 0.34), s: rnd.r(1, 2), dr: 5, gl: 1 });
      VFX.add({ k: 'pop', x: v.x + ca * 9, y: v.y + sa * 7, z: 15, r: 30, dur: 0.24, c: m.c });
      if (v.kind === 'foe' && !bulky(v)) {
        v.st = 'idle';
        v.act = 'fold';
        v.vz = 0;
        later(1.15, () => v.act === 'fold' && (v.act = null));
      }
    }
    hitstop(0.12);
    slowmo(0.4, 0.16);
    kick(e.aim, 8);
    shake(5);
    punch(0.05);
    Snd.play('thud');
    Snd.play('drum');
    if (kn(e, 'fists.a2')) {
      // it does not stop at the first one
      artHit(e, blowOf(e, MV.skThru), null, undefined, undefined, new Set(hit));
      for (let i = 0; i < 7; i++) ghostFist(e, m.c, 96 + i * 9);
      VFX.add({ k: 'lines', x: e.x + ca * 70, y: e.y + sa * 58, z: 15, a: e.aim, id: e.mvN, dur: 0.24, c: '#fff' });
      Snd.play('dash');
    }
  }
  a.arm = 0;
  if (n && kn(e, 'fists.a1')) {
    // pressed again while they are still folded over it
    let up = 0;
    a.again = 's1';
    yield* passing(0.26, u => {
      if (onceMore(0)) up = 1;
      return !(up || (u > 0.5 && pressed()));
    });
    a.again = '';
    if (up) {
      const U = blowOf(e, MV.skUp);
      reaim(e, 60);
      play(e, 'fir', 0.11, 0.4);
      e.mv = U;
      Snd.swing('fists', 1);
      yield* land(e);
      artHit(e, U);
      e.vz = 268;
      e.z = Math.max(e.z, 1);
      e.air2 = 0;
      e.jumps = 1;
      bring(e, 56);
      VFX.add({ k: 'cut', x: e.x + Math.cos(e.aim) * 14, y: e.y + Math.sin(e.aim) * 11, z: 34, a: -Math.PI / 2, r: 78, w: 7, dur: 0.28, c: m.c });
      ringFx(e.x, e.y, 38, m.c);
      kick(-Math.PI / 2, 9);
      Snd.play('jump2');
      Snd.play('big');
      yield 0.16;
      a.soft = 1;
      yield 0.12;
      return;
    }
  } else yield 0.14;
  a.soft = 1;
  yield 0.14;
  a.soft = 2;
  yield 0.12;
};
ART.rope = function* (e, m, t, a) {
  let weave = 0,
    slipped = 0;
  a.arm = 0.5; // whatever does get through is rolled with
  a.on = (by, v, mv, dir, isShot) => {
    if (!weave) return undefined;
    slipped++;
    if (slipped < 4) {
      gainBreath(12);
      R.moveNote = null;
      num(v.x, v.y, 42, slipped > 1 ? 'And again' : 'Not there', m.c);
      slowmo(0.35, 0.26);
      Snd.play('hush');
      VFX.add({ k: 'pop', x: v.x, y: v.y, z: 14, r: 34, dur: 0.26, c: m.c });
    }
    if (!isShot && kn(e, 'fists.b2') && by.kind !== 'thing' && dist(e, by) < 74)
      later(0.03, () => {
        // there was a hand free
        if (by.dead || by.gone || e.dead) return;
        const J = blowOf(e, MV.skBack),
          a0 = e.aim;
        e.aim = angTo(e, by);
        for (let i = 0; i < 3; i++) ghostFist(e, m.c, dist(e, by) - 2);
        e.aim = a0;
        Snd.swing('fists', 0);
        if (strike(e, by, J, e.x, e.y)) onPlayerHit(J, 1);
      });
    return false;
  };
  const L = [['artHookL', MV.rope1, -1], ['artHookR', MV.rope1, 1], ['artSmash', MV.rope3, -1]];
  if (kn(e, 'fists.b1')) L.splice(2, 0, L[0], L[1]);
  for (const [n, M, s] of L) {
    const last = M === MV.rope3,
      k = 1 + Math.min(3, slipped) * 0.3,
      B = Object.assign({}, blowOf(e, M), last ? { d: M.d * k, big: 1, chd: slipped ? 1 : 0 } : {});
    reaim(e, 96);
    play(e, n, last ? 0.25 : 0.2, last ? 0.42 : 0.12);
    e.mv = null;
    weave = 1;
    a.gho = 1;
    // out of the line it would have come along
    e.vx = -Math.sin(e.aim) * s * -96 + Math.cos(e.aim) * 30;
    e.vy = Math.cos(e.aim) * s * -78 + Math.sin(e.aim) * 24;
    Snd.play('dodge');
    yield last ? 0.17 : 0.13;
    weave = 0;
    a.gho = 0;
    t = reaim(e, 96);
    e.vx = e.vy = 0;
    e.mv = B;
    yield* stepIn(e, t, last ? 27 : 23, last ? 58 : 40, last ? 0.07 : 0.06);
    yield* land(e);
    Snd.swing('fists', last);
    const hits = artHit(e, B);
    if (hits && last) {
      Snd.play('big');
      kick(e.aim, slipped ? 10 : 7);
      if (slipped) {
        R.impact = Math.max(R.impact, 0.07);
        quake(e.x + Math.cos(e.aim) * 26, e.y + Math.sin(e.aim) * 20, 26, m.c, 7);
      }
    }
    if (!last) {
      yield 0.075;
      a.soft = 1;
      yield 0.03;
      a.soft = 0;
    }
  }
  a.on = null;
  yield 0.17;
  a.soft = 1;
  yield 0.12;
  a.soft = 2;
  yield 0.1;
};
ART.shake = function* (e, m, t, a) {
  const up = kn(e, 'fists.c2'),
    B1 = blowOf(e, up ? MV.skShake1 : MV.shake1),
    B2 = blowOf(e, MV.shake2);
  play(e, 'artShake', 0.4, 0.5);
  a.arm = 0.3;
  yield 0.17;
  Snd.play('jump');
  VFX.dust(e.x, e.y, 6, 60);
  e.vx = Math.cos(e.aim) * 90;
  e.vy = Math.sin(e.aim) * 74;
  yield 0.16;
  e.mv = B1;
  Snd.swing('fists', 1);
  yield* land(e);
  const x = e.x + Math.cos(e.aim) * 8,
    y = e.y + Math.sin(e.aim) * 6;
  artHit(e, B1);
  quake(x, y, 44, m.c, 10);
  R.haz.push({ k: 'ring', own: e, m: B2, x, y, t: 0, r: 10, dur: B2.rg / B2.sp, el: EL.stone, hits: new Set() });
  for (let i = 0; i < 9; i++) {
    const w = (i / 9) * TAU + rnd() * 0.4;
    later(i * 0.008, () => teeth(x + Math.cos(w) * 34, y + Math.sin(w) * 25, 7, 0.5));
    later(0.13 + i * 0.008, () => teeth(x + Math.cos(w + 0.3) * 72, y + Math.sin(w + 0.3) * 54, 6, 0.42));
  }
  R.impact = Math.max(R.impact, 0.05);
  kick(Math.PI / 2, 10);
  hitstop(0.07);
  Snd.play('big');
  Snd.play('stone');
  Snd.play('drum');
  a.arm = 0;
  if (kn(e, 'fists.c1'))
    soon(e, 0.26, () => {
      groundRing(e, blowOf(e, MV.skShake2), x, y, 'stone');
      quake(x, y, 60, m.c, 8);
      Snd.play('stone');
      Snd.play('drum');
      for (const [r, s] of [[72, 0.2], [126, 0.36], [180, 0.52]]) for (let i = 0; i < 9; i++) later(s, () => teeth(x + Math.cos(i * 0.698 + r) * r, y + Math.sin(i * 0.698 + r) * r * 0.78, 6, 0.4));
    });
  if (up) {
    // with everybody else
    e.vz = 262;
    e.z = Math.max(e.z, 1);
    e.air2 = 0;
    e.jumps = 1;
    bring(e, 60);
    ringFx(e.x, e.y, 44, m.c);
    Snd.play('jump2');
    yield 0.16;
    a.soft = 1;
    yield 0.12;
    return;
  }
  yield 0.24;
  a.soft = 1;
  yield 0.14;
  a.soft = 2;
  yield 0.12;
};
/** A fist with nobody behind it, going the same way as yours. */
function ghostFist(e, c, far) {
  const ca = Math.cos(e.aim),
    sa = Math.sin(e.aim),
    o = rnd.r(-20, 20),
    r = rnd.r(4, 6.2),
    d0 = rnd.r(4, 14),
    W = curWep(),
    col = (e.kind === 'player' && W.look && W.look.c) || '#e8dcc4',
    hi = css(mixC(col, '#ffffff', 0.45)),
    lo = css(shade(col, -0.32)),
    q = Math.atan2(sa * 0.8, ca);
  VFX.add({
    k: 'do',
    x: e.x - sa * o,
    y: e.y + ca * o * 0.5 + 2,
    z: rnd.r(5, 27),
    dur: 0.17,
    draw(g, X, Y, u) {
      const k = Math.min(1, u * 2),
        d = lerp(d0, far, 1 - (1 - k) * (1 - k)),
        x = X + ca * d,
        y = Y + sa * d * 0.8;
      g.globalAlpha = 1;
      VFX.lens(g, X + ca * d0 * 0.2, Y + sa * d0 * 0.16, x, y, r * 1.7, c, 0.42 * (1 - u), 0.92);
      g.globalAlpha = u < 0.55 ? 0.95 : (1 - u) * 2.1;
      g.save();
      g.translate(x, y);
      g.rotate(q);
      if (ca < 0) g.scale(1, -1);
      // cuff, back of the hand, four knuckles, thumb
      const box = (x0, y0, w, h, f) => {
        g.fillStyle = f;
        g.fillRect(x0 * r, y0 * r, w * r, h * r);
      };
      box(-1.75, -0.72, 0.85, 1.44, '#1b1330');
      box(-1.65, -0.58, 0.75, 1.16, lo);
      g.fillStyle = '#1b1330';
      g.beginPath();
      g.ellipse(0, 0, r * 1.12, r * 1.08, 0, 0, TAU);
      g.fill();
      g.fillStyle = col;
      g.beginPath();
      g.ellipse(-0.05 * r, 0, r * 0.95, r * 0.9, 0, 0, TAU);
      g.fill();
      for (let i = 0; i < 4; i++) {
        g.fillStyle = '#1b1330';
        g.fillRect(r * 0.42, (-0.92 + i * 0.46) * r, r * 0.76, r * 0.46);
        g.fillStyle = i ? col : hi;
        g.fillRect(r * 0.44, (-0.86 + i * 0.46) * r, r * 0.62, r * 0.36);
      }
      box(-0.35, -0.74, 0.7, 0.26, hi);
      box(-0.3, 0.38, 0.85, 0.34, lo);
      g.restore();
    },
  });
}
ART.haul = function* (e, m, t, a) {
  const B1 = blowOf(e, MV.haul1),
    B2 = blowOf(e, MV.haul2);
  ultOn(e, a, '#2c1610', 0.5);
  try {
    if (t) {
      // straight up to them first
      e.aim = angTo(e, t);
      play(e, 'fknee', 0.12, 0.1);
      a.gho = 1;
      Snd.play('dash');
      VFX.dust(e.x, e.y, 8, 90);
      const d = Math.max(0, dist(e, t) - 24 - t.rad * 0.5);
      if (d > 4) yield* glide(e, d, clamp(d / 620, 0.05, 0.26));
      a.gho = 0;
    }
    e.f = Math.cos(e.aim) >= 0 ? 1 : -1;
    R.focus = { x: e.x + Math.cos(e.aim) * 24, y: e.y + Math.sin(e.aim) * 18, art: 1 };
    R.zoomT = 1.3;
    play(e, 'artHaul', 0.1, 0.3, 1.9, 0.12);
    e.mv = null;
    yield* land(e);
    for (let i = 0; i < 30; i++) {
      const c = Math.cos(e.aim),
        s = Math.sin(e.aim);
      artHit(e, B1);
      for (const v of foesIn(e, 66)) {
        if (Math.abs(angDiff(e.aim, angTo(e, v))) > 1 || v.kind === 'boss' || bulky(v)) continue;
        // nobody leaves in the middle of this
        const off = (v.x - e.x) * -s + (v.y - e.y) * c;
        v.vx = v.vy = 0;
        if (v.st !== 'hurt' && v.st !== 'dead') v.st = 'hurt';
        v.t = Math.min(v.t, 0.12);
        v.hurtT = 0.5;
        moveIn(R.z, v, s * off * 0.12, -c * off * 0.1, v.mode);
      }
      ghostFist(e, m.c, rnd.r(38, 58));
      if (i > 5) ghostFist(e, m.c, rnd.r(30, 54));
      if (i % 2) Snd.swing('fists', 0);
      if (i % 3 === 0) {
        kick(e.aim, 2);
        shake(2);
        VFX.dust(e.x - c * 5, e.y - s * 4, 2, 40);
      }
      yield Math.max(0.034, 0.075 - i * 0.002);
    }
    // a breath, and the one that counts
    play(e, 'artSkyP', 0.36, 0.7);
    R.zoomT = 1.6;
    slowmo(0.4, 0.3);
    Snd.play('charged');
    yield 0.3;
    slowmo(1, 0);
    R.slowT = 0;
    Snd.swing('fists', 1);
    yield 0.055;
    artHit(e, B2);
    R.zoomT = 1;
    R.impact = 0.13;
    R.dusk.d = R.dusk.t + 0.3;
    flash(0.6, '#ffe9b0');
    hitstop(0.13);
    shake(14);
    kick(-Math.PI / 2, 14);
    Snd.play('big');
    Snd.play('cannon');
    const x = e.x + Math.cos(e.aim) * 20,
      y = e.y + Math.sin(e.aim) * 16;
    quake(x, y, 50, m.c, 10);
    VFX.add({ k: 'cut', x, y, z: 60, a: -Math.PI / 2, r: 110, w: 9, dur: 0.34, c: m.c });
    for (let i = 1; i < 4; i++) ringFx(x, y, 30 + i * 28, i % 2 ? '#fff' : m.c);
    if (kn(e, 'fists.u')) {
      yield 0.16;
      // on whoever is up there, but not on your own head
      const up = foesIn(e, 130).filter(v => v.z > 4),
        q = up.length ? { x: up.reduce((n, v) => n + v.x, 0) / up.length, y: up.reduce((n, v) => n + v.y, 0) / up.length } : { x: e.x + Math.cos(e.aim) * 58, y: e.y + Math.sin(e.aim) * 46 },
        w = angTo(e, q),
        d = clamp(dist(e, q), 56, 104),
        hx = e.x + Math.cos(w) * d,
        hy = e.y + Math.sin(w) * d;
      R.focus = { x: lerp(e.x, hx, 0.7), y: lerp(e.y, hy, 0.7) - 22, art: 1 };
      yield* bigHand(e, hx, hy, blowOf(e, MV.skHand), m.c);
    }
    yield 0.4;
    a.soft = 1;
    yield 0.2;
    a.soft = 2;
    yield 0.14;
  } finally {
    ultOver(e);
  }
};
/** "Heave Ho", the end of a string: take hold, once right round with them, and let go. Nobody is safer for standing near. */
ART.heave = function* (e, m, t, a) {
  const B = blowOf(e, MV.fig),
    B2 = blowOf(e, MV.fig2),
    B3 = blowOf(e, MV.fig3);
  play(e, 'fthrow', 0.17, 0.34, 0.36, 0.36);
  e.vx = Math.cos(e.aim) * 210;
  e.vy = Math.sin(e.aim) * 170;
  Snd.swing('fists', 0);
  yield 0.16;
  const v = foesIn(e, 30).find(q => Math.abs(angDiff(e.aim, angTo(e, q))) < 1.25 && q.z < 26);
  if (!v || v.kind === 'boss' || bulky(v) || v.cre) {
    if (v || t) {
      // that one is not going anywhere; a forehead will have to do
      play(e, 'fhead', 0.2, 0.36);
      yield 0.12;
      e.vx = Math.cos(e.aim) * 170;
      e.vy = Math.sin(e.aim) * 140;
      yield 0.07;
      e.mv = B2;
      if (artHit(e, B2)) {
        kick(e.aim, 8);
        Snd.play('thud');
        for (let i = 0; i < 6; i++) part(e.x + Math.cos(e.aim) * 12, e.y + Math.sin(e.aim) * 9, 26, { vx: rnd.r(-60, 60), vy: rnd.r(-30, 30), vz: rnd.r(20, 90), g: 200, c: '#ffe08a', l: 0.5, s: 2, gl: 1 });
      }
    } else yield 0.12;
    yield 0.16;
    a.soft = 1;
    yield 0.12;
    a.soft = 2;
    yield 0.1;
    return;
  }
  const an = e.an,
    seen = new Set([v]);
  if (v.art) dropArt(v);
  v.st = 'held';
  v.mv = null;
  v.vx = v.vy = v.vz = 0;
  v.act = null;
  act(v, 'juggle');
  a.thru = 1;
  e.inv = Math.max(e.inv, 0.3);
  Snd.play('whip');
  try {
    yield* passing(0.34, u => {
      const s = e.kind === 'player' ? In.move() : null;
      if (s && s.m > 0.3) {
        e.aim = Math.atan2(s.y, s.x);
        e.f = Math.cos(e.aim) >= 0 ? 1 : -1;
      }
      const sp = u < 0.25 ? -240 * u : u < 0.5 ? -60 - 420 * (u - 0.25) : u < 0.75 ? -165 - 440 * (u - 0.5) : -275 - 340 * (u - 0.75),
        q = (an ? an.th : e.aim) + (sp * Math.PI * (an ? an.mir : 1)) / 180;
      v.x = e.x + Math.cos(q) * 23;
      v.y = e.y + Math.sin(q) * 17;
      v.z = 6 + Math.sin(u * Math.PI) * 6;
      v.f = Math.cos(q) >= 0 ? -1 : 1;
      if (often(60, 0.016)) VFX.dust(v.x, v.y, 1, 30);
      for (const w of foesIn(e, 44))
        if (!seen.has(w) && hypot(w.x - v.x, (w.y - v.y) * 1.2) < 19) {
          seen.add(w);
          if (strike(e, w, B3, v.x, v.y) && e.kind === 'player') onPlayerHit(B3, 1);
        }
    });
  } finally {
    v.pose = null;
    if (v.st === 'held') {
      v.st = 'idle';
      v.t = 0;
      const s = solid(R.z, v.x, v.y, v.mode) ? freeSpot(R.z, v.x, v.y, v.mode) : v;
      v.x = s.x;
      v.y = s.y;
    }
  }
  // and off you go
  const o = reaim(e, 170);
  if (o === v) e.aim = angTo(e, v);
  Snd.swing('fists', 1);
  Snd.play('dash');
  if (strike(e, v, B) && e.kind === 'player') onPlayerHit(B, 1);
  const c = Math.cos(e.aim),
    s = Math.sin(e.aim);
  v.vx = c * 470;
  v.vy = s * 380;
  v.vz = 118;
  if (!v.dead) {
    v.st = 'knock';
    v.t = 0;
    v.splat = 0;
  }
  VFX.add({ k: 'lines', x: v.x, y: v.y, z: 14, a: e.aim, id: e.mvN, dur: 0.24, c: '#fff' });
  VFX.dust(e.x, e.y, 7, 80);
  kick(e.aim, 7);
  a.thru = 0;
  yield 0.2;
  a.soft = 1;
  yield 0.12;
  a.soft = 2;
  yield 0.1;
};

/* ====================================================================================================================
   PISTOL: far away, or suddenly not there. Powder, bounces, smoke, and a long walk with a loaded gun.
   ==================================================================================================================== */
Object.assign(ANIM, {
  /* put down, and sent on its way */
  artKeg: at4([
    [0.5, { r: [-0.8, 0, -4], t: [34, 0, 6], y: 8, R: [80, -20, 0.7], L: [-10, -56, 1], W: [40, 40], O: [-160, 0], a: [-3.2, 1.7, 0, 20], b: [2.2, -1.8, 0, 0] }],
    [1, { r: [-0.8, 0, -0.8], t: [0, 0, -34], y: -26, R: [96, 14, 0.84], L: [-86, 6, 0.84], W: [70, 50], O: [-150, 10], a: [-7.4, 1.4, 4, 66], b: [0.6, -1.6, 0, 0] }],
    [2, { r: [1.8, 0, 0.2], t: [-18, 0, 22], y: 22, h: [0, 10], R: [112, -14, 0.84], L: [-58, 14, 0.84], W: [110, 40], O: [-120, 10], a: [11.6, 0.6, 3.6, -32], b: [0.6, -1.6, 0, 18], ex: 1 }],
    [3, { r: [2, 0, 0], t: [-16, 0, 32], y: 28, h: [0, 10], R: [116, -14, 0.84], L: [-54, 10, 0.8], W: [120, 40], O: [-120, 10], a: [9.8, -1.2, 7, -24], b: [0.6, -1.6, 0, 22] }],
  ]),
  /* already looking at something else */
  artKegF: at4([
    [1, { r: [0, 0, -0.4], t: [2, 0, 10], h: [0, 0], R: [70, 10, 0.6], L: [-72, -62, 0.74], W: [40, 70], O: [-150, -30], a: [1.4, 2, 0, 0], b: [-1.4, -2, 0, 6], sp: 130 }],
    [2, { r: [0, 0, 0.2], t: [-4, 0, -6], h: [6, 8], R: [166, 38, 0.74], L: [-72, -62, 0.74], W: [180, -3], O: [-150, -30], a: [1.6, 2, 0, 0], b: [-1.4, -2, 0, 0], sp: 180, ex: 4 }],
    [2.4, { r: [0, 0, 0], t: [2, 0, 0], h: [6, 10], R: [150, 56, 0.72], L: [-72, -62, 0.74], W: [172, 52], O: [-150, -30], a: [1.6, 2, 0, 0], b: [-1.4, -2, 0, 0], sp: 180, ex: 4 }],
    [3, { r: [0, 0, 0.2], t: [0, 0, 0], h: [4, 6], R: [140, 40, 0.7], L: [-72, -62, 0.74], W: [150, 50], O: [-150, -30], a: [1.6, 2, 0, 0], b: [-1.4, -2, 0, 0], sp: 184, ex: 4 }],
    [4, { sp: 360 }],
  ]),
  /* round the finger, then somewhere nobody was looking */
  artTrick: at4([
    [0.24, { r: [-0.4, 0, -0.8], t: [-2, 0, 14], h: [0, 4], R: [44, 10, 0.72], W: [0, 84] }],
    [0.44, { r: [-0.4, 0, -0.8], t: [-2, 0, 14], h: [0, 4], R: [46, 14, 0.72], W: [180, 6] }],
    [0.62, { r: [-0.4, 0, -0.8], t: [-2, 0, 16], h: [0, 4], R: [48, 18, 0.72], W: [0, -84] }],
    [0.8, { r: [-0.6, 0, -0.9], t: [-4, 0, 20], h: [0, 0], R: [54, 34, 0.72], W: [0, 10] }],
    [1, { r: [-0.8, 0, -1], t: [-6, 0, 24], h: [0, -4], R: [62, 60, 0.74], W: [60, 86] }],
    [2, { r: [0.8, 0, -1.2], t: [2, 12, -34], y: -22, h: [12, -14], R: [58, 26, 1], L: [-120, -40, 0.66], W: [10, 20], O: [-150, -30], a: [4, 1.5, 0, 0], b: [-3, -1.8, 0, 10], ex: 4 }],
    [2.4, { r: [-0.8, 0, -1], t: [-8, 8, -24], y: -20, h: [10, -14], R: [50, 52, 0.88], L: [-120, -36, 0.66], W: [14, 64], O: [-150, -30], a: [4, 1.5, 0, 0], b: [-3, -1.8, 0, 0], ex: 4 }],
    [3, { r: [-0.4, 0, -0.8], t: [-4, 4, -20], y: -18, h: [6, -8], R: [46, 40, 0.8], L: [-120, -40, 0.62], W: [20, 80], a: [4, 1.5, 0, 0], b: [-3, -1.8, 0, 0], ex: 4 }],
  ]),
  /* into the floor, and away in what comes up */
  artSmoke: at4([
    [1, { r: [0.4, 0, -2.6], t: [22, 0, 4], h: [0, 4], R: [34, 14, 0.7], L: [-50, 20, 0.7], W: [0, -20], O: [-100, 0], a: [2.8, 1.7, 0, 0], b: [-2.8, -1.8, 0, 10] }],
    [2, { r: [0.4, 0, -2.2], t: [24, 0, -18], h: [0, 10], R: [30, -48, 1], L: [-126, 24, 0.9], W: [0, -64], O: [-160, 20], a: [3, 1.7, 0, 0], b: [-2.8, -1.8, 0, 20] }],
    [2.5, { r: [0, 0, 0.4], t: [2, 0, -10], R: [34, 0, 0.84], L: [-126, 30, 0.9], W: [0, 30], O: [-160, 20], a: [3, 1.7, 1, 0], b: [-1.6, -1.8, 2, 50], al: 3 }],
    [3, { r: [0, 0, 0.6], t: [26, 0, 0], h: [0, -20], R: [44, 24, 0.84], L: [-110, 34, 0.94], W: [14, 40], O: [-150, 30], a: [3.6, 1.6, 4, -6], b: [-2, -1.6, 5, 56], al: 4 }],
    [3.6, { r: [-0.6, 0, -4], t: [24, 0, -6], h: [0, -10], R: [30, -6, 0.86], L: [-120, -30, 0.7], W: [0, 14], a: [3.6, 1.8, 0, 0], b: [-3.4, -1.9, 0, 40], al: 0 }],
  ]),
  /* turned away, eyes shut, counting */
  artPace: { d: 1.9, gait: 1, k: [
    [0, { sp: 0 }],
    [0.12, { r: [0, 0, 0.5], t: [0, 0, 0], h: [0, 12], y: 0, R: [34, 24, 0.5], L: [-62, -76, 0.95], W: [10, 86], O: [-15, -55], a: [-0.5, 1.4, 0, 0], b: [0.5, -1.4, 0, 0], sp: 180, ex: 3 }, 1],
    [0.9, { r: [0, 0, 0.5], t: [-2, 0, 0], h: [0, 14], y: 0, R: [34, 24, 0.5], L: [-62, -76, 0.95], W: [10, 86], O: [-15, -55], a: [-0.5, 1.4, 0, 0], b: [0.5, -1.4, 0, 0], sp: 180, ex: 3 }],
    [1, { r: [0, 0, -0.6], t: [6, 0, 10], h: [-10, 4], y: 0, R: [34, 20, 0.5], L: [-62, -70, 0.9], W: [10, 86], O: [-15, -55], a: [-1.5, 1.6, 0, 0], b: [1.5, -1.6, 0, 0], sp: 180 }],
  ] },
  /* and round */
  artPaceF: at4(
    [
      [1, { r: [0, 0, -2], t: [10, 0, 36], y: 14, R: [60, -10, 0.6], L: [-80, -20, 0.7], W: [20, 50], O: [-150, 0], a: [-1.6, 1.8, 0, 10], b: [1.8, -1.8, 0, 0], sp: 200 }],
      [2, { r: [1.2, 0, -2.4], t: [6, 0, -30], y: -20, h: [0, -2], R: [48, 6, 1], L: [-146, 4, 0.94], W: [0, 1], O: [-170, 0], a: [5.4, 1.6, 0, 0], b: [-4.2, -1.9, 0, 22], sp: 360, ex: 1 }],
      [2.5, { r: [-0.2, 0, -2.2], t: [-2, 0, -24], y: -20, h: [0, -2], R: [46, 24, 0.9], L: [-146, 0, 0.94], W: [4, 30], O: [-170, 0], a: [5.4, 1.6, 0, 0], b: [-4.2, -1.9, 0, 14], sp: 360, ex: 1 }],
      [3, { r: [1.2, 0, -2.4], t: [6, 0, -30], y: -20, h: [0, -2], R: [48, 6, 1], L: [-146, 4, 0.94], W: [0, 1], O: [-170, 0], a: [5.4, 1.6, 0, 0], b: [-4.2, -1.9, 0, 22], sp: 360, ex: 1 }],
      [4, { sp: 360 }],
    ],
    { cyc: 1 },
  ),
  /* the smoke is blown off, it goes round the finger twice, and home */
  artTwirl: { d: 1, k: [
    [0, { r: [0, 0, 0], t: [0, 0, 0], y: 0, h: [0, 4], R: [28, 26, 0.6], W: [0, 86], L: [-70, -66, 0.8] }],
    [0.3, { r: [0, 0, 0.2], t: [4, 0, 0], h: [8, 6], R: [26, 30, 0.54], W: [0, 88], L: [-70, -66, 0.8], ex: 1 }],
    [0.42, { r: [0, 0, 0], t: [0, 0, 6], h: [0, 8], R: [40, 0, 0.7], W: [0, 60], L: [-70, -66, 0.8], ex: 4 }],
    [0.52, { R: [42, 0, 0.7], W: [180, 20], h: [0, 8], ex: 4 }],
    [0.6, { R: [44, -4, 0.7], W: [0, -86], h: [0, 8], ex: 4 }],
    [0.68, { R: [46, -6, 0.7], W: [0, 60], h: [0, 8], ex: 4 }],
    [0.76, { R: [50, -20, 0.7], W: [180, 20], h: [0, 8], ex: 4 }],
    [0.86, { R: [64, -50, 0.8], W: [20, -80], h: [0, 4], ex: 4 }],
    [1, { ex: 4 }],
  ] },
  /* eyes streaming */
  cough: { d: 0.9, loop: 1, k: [
    [0, { r: [0, 0, -1.6], t: [26, 0, 0], h: [0, 16], R: [24, 24, 0.5], L: [-50, -40, 0.7], a: [-1.6, 2, 0, 6], b: [1.8, -2, 0, 0], ex: 3 }],
    [0.2, { r: [0, 0, -2.6], t: [40, 0, 0], h: [0, 24], R: [18, 26, 0.44], L: [-40, -44, 0.6], a: [-1.6, 2, 0, 14], b: [1.8, -2, 0, 0], ex: 2 }],
    [0.45, { r: [0, 0, -1.6], t: [26, 0, 6], h: [10, 14], R: [24, 24, 0.5], L: [-50, -40, 0.7], a: [-1.6, 2, 0, 6], b: [1.8, -2, 0, 0], ex: 3 }],
    [0.65, { r: [0, 0, -2.4], t: [38, 0, 4], h: [4, 24], R: [18, 26, 0.44], L: [-40, -44, 0.6], a: [-1.6, 2, 0, 14], b: [1.8, -2, 0, 0], ex: 2 }],
    [1, { r: [0, 0, -1.6], t: [26, 0, 0], h: [0, 16], R: [24, 24, 0.5], L: [-50, -40, 0.7], a: [-1.6, 2, 0, 6], b: [1.8, -2, 0, 0], ex: 3 }],
  ] },
});
Object.assign(ICONS, {
  gkeg: ['#M7.6 7h8.8c1.6 3.4 1.6 9.6 0 13.6H7.6C6 16.6 6 10.4 7.6 7z', 'M6.4 11.4h11.2M6.4 16.4h11.2', 'M12 7c-.2-2.6 1.2-3.8 3.6-3.6', '#M18.8.8l.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7z'],
  gtrick: ['M2.5 4 11 16.5 14.6 7l3 9.6L22 9', '#M2.2 1.4a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM9 17l3.6-2.4.4 4.6zM16 17.4l3.4-1.8-.4 4.4z', 'M6 21.6h14'],
  gsmoke: ['#M7 9.6A4.4 4.4 0 0 1 14.6 6a4 4 0 0 1 5.4 4.2 3.8 3.8 0 0 1-1.6 7.2H6.2a4 4 0 0 1 .8-7.8z', 'M4 21h9M16 21h4'],
  gpace: ['M12 4.5a7.5 7.5 0 1 1 0 15 7.5 7.5 0 0 1 0-15z', 'M12 1v5.4M12 17.6V23M1 12h5.4M17.6 12H23', '#M12 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4z'],
});
Object.assign(MV, {
  keg: { an: 'artKeg', k: 'rain', d: 2.7, kb: 250, po: 4, big: 1, el: 'kiln', hk: 'blunt' },
  trick: { an: 'artTrick', k: 'proj', d: 1.05, kb: 90, po: 1.6, el: 'shot', sp: 480, shp: 'ball' },
  smoke: { an: 'artSmoke', k: 'zone', d: 0, rg: 56, dur: 2.8 },
  pace1: { an: 'artPaceF', k: 'proj', ns: 1, d: 0.75, kb: 20, po: 1.2, el: 'shot', sp: 480, shp: 'ball' },
  pace2: { an: 'artPaceF', k: 'proj', d: 1.5, kb: 280, po: 3.4, big: 1, el: 'shot', sp: 480, shp: 'ball' },
});
ARTS.gun = [
  { nm: 'Powder Keg', art: 'keg', ic: 'gkeg', cd: 6, far: 190, c: '#ffb05a', d: 'Kick it over to them, turn your back, and shoot it over your shoulder.' },
  { nm: 'Trick Shot', art: 'trick', ic: 'gtrick', cd: 6, far: 230, c: '#ffe9c0', d: 'One ball, five stops. It hits harder at every one, and comes back if there is nowhere else to go.' },
  { nm: 'Smoke and Step', art: 'smoke', ic: 'gsmoke', cd: 8, far: 90, c: '#d8d2e2', d: 'Shoot the floor and leave. They cough, you do not, and your next shot counts double.' },
  { nm: 'Twelve Paces', art: 'pace', ic: 'gpace', far: 260, c: '#ffd98a', pose: 'guard', d: 'Turn your back. Count. Turn round.' },
];
ART.keg = function* (e, m, t, a) {
  const B = blowOf(e, MV.keg);
  play(e, 'artKeg', 0.24, 0.3);
  yield 0.1;
  Snd.play('fuse');
  yield 0.06;
  reaim(e, 200);
  yield* land(e);
  const d = t ? clamp(dist(e, t) - 4, 46, 128) : 84,
    ca = Math.cos(e.aim),
    sa = Math.sin(e.aim) * 0.85;
  let l = 18;
  while (l < d && !solid(R.z, e.x + ca * (l + 8), e.y + sa * (l + 8), 'swim')) l += 6;
  const oil = kn(e, 'gun.a2');
  let h2 = null;
  const h = { k: 'blast', own: e, m: Object.assign({}, B), x: e.x + ca * l, y: e.y + sa * l, t: 0, dur: 9, delay: 1.5, rad: 54, el: EL.kiln, lie: 'keg', rx: ca * (14 - l), ry: sa * (14 - l), rt: 0.3 };
  h.m.leave = (o, x, y) => {
    h.dur = h.t + 0.4;
    flash(0.35, '#ffcf8a');
    shake(9);
    R.impact = Math.max(R.impact, 0.05);
    kick(Math.atan2(y - o.y, x - o.x), 7);
    Snd.play('cannon');
    for (let i = 0; i < 20; i++) {
      const q = rnd() * TAU,
        v = rnd.r(60, 240);
      part(x, y, 8, i % 3 ? { k: 3, vx: Math.cos(q) * v, vy: Math.sin(q) * v * 0.7, vz: rnd.r(40, 200), g: 260, c: rnd.pick(['#ffb347', '#ff7b2e', '#ffe08a']), l: rnd.r(0.3, 0.7), s: rnd.r(1.5, 3), gl: 1 } : { vx: Math.cos(q) * v, vy: Math.sin(q) * v * 0.7, vz: rnd.r(80, 240), g: 560, c: rnd.pick(['#8a5a34', '#3a3444']), l: 0.7, s: rnd.r(2, 4) });
    }
    for (let i = 0; i < 7; i++) part(x + rnd.r(-14, 14), y + rnd.r(-8, 8), rnd.r(4, 18), { k: 2, vz: rnd.r(20, 46), vx: rnd.r(-20, 20), c: rnd() < 0.5 ? '#6b6474' : '#8a8494', l: rnd.r(0.6, 1.1), s: rnd.r(5, 9), dr: 1 });
    ringFx(x, y, 62, '#ffcf8a');
    if (oil) {
      burnGround(o, MV.skOil, x, y, 44, 4);
    }
    // the other one has heard it
    if (h2 && !h2.done) h2.delay = h2.t + 0.16;
  };
  R.haz.push(h);
  if (kn(e, 'gun.a1')) {
    // beside somebody who is not standing at the first one, or else a little further on
    const at = { team: e.team, kind: e.kind, x: h.x, y: h.y, rad: 0 },
      v = foesIn(at, 118).find(q => dist(at, q) > 40),
      w = v ? angTo(at, v) : e.aim,
      far = v ? clamp(dist(at, v) - 6, 46, 92) : 62;
    let q = 22;
    while (q < far && !solid(R.z, h.x + Math.cos(w) * (q + 8), h.y + Math.sin(w) * (q + 8), 'swim')) q += 6;
    const x2 = h.x + Math.cos(w) * q,
      y2 = h.y + Math.sin(w) * q * 0.9,
      boomed = h.m.leave;
    h2 = { k: 'blast', own: e, m: Object.assign({}, B, { leave: (o, x, y) => { const k = h2; h2 = null; boomed(o, x, y); k.dur = k.t + 0.4; } }), x: x2, y: y2, t: 0, dur: 9, delay: 1.75, rad: 54, el: EL.kiln, lie: 'keg', rx: e.x + ca * 14 - x2, ry: e.y + sa * 14 - y2, rt: 0.36 };
    R.haz.push(h2);
  }
  Snd.play('thud');
  VFX.dust(e.x + ca * 14, e.y + sa * 14, 5, 60);
  yield 0.21;
  // no need to look
  play(e, 'artKegF', 0.2, 0.42);
  yield* land(e);
  Snd.play('gun');
  const x0 = e.x - ca * 2,
    y0 = e.y;
  VFX.add({ k: 'flash', x: x0 + ca * 12, y: y0 + sa * 10, z: 24, a: e.aim, r: 11, dur: 0.1, c: '#ffe08a', c2: '#ff9a3c' });
  if (!h.done) {
    tracer(x0 + ca * 12, y0 + sa * 10, 24, h.x, h.y, 7, '#ffe9c0', 2.4, 0.14);
    h.delay = h.t; // now
  }
  yield 0.2;
  a.soft = 1;
  yield 0.16;
  a.soft = 2;
  yield 0.12;
};
ART.trick = function* (e, m, t, a) {
  const N = kn(e, 'gun.b1') ? 8 : 5;
  let B = blowOf(e, MV.trick);
  play(e, 'artTrick', 0.36, 0.4);
  yield 0.08;
  Snd.play('metal');
  yield 0.22;
  if (e.steady > R.t) B = steadied(e, B);
  reaim(e, N > 5 ? 275 : 230);
  yield* land(e);
  Snd.play('gun');
  muzzle(e, B, e.aim);
  kick(e.aim + Math.PI, 3);
  const times = new Map();
  let x = e.x + Math.cos(e.aim) * 18,
    y = e.y + Math.sin(e.aim) * 14,
    z = 19,
    last = null,
    n = 0;
  for (let i = 0; i < N; i++) {
    const L = R.ents
        .filter(v => hostile(e, v) && v !== last && !v.dead && v.st !== 'held' && v.kind !== 'thing' && hypot(v.x - x, v.y - y) < (i ? (N > 5 ? 165 : 135) : N > 5 ? 280 : 235) && (i || Math.abs(angDiff(e.aim, angTo(e, v))) < 0.9))
        .sort((p, q) => (times.get(p) || 0) * 400 + hypot(p.x - x, p.y - y) - (times.get(q) || 0) * 400 - hypot(q.x - x, q.y - y)),
      v = L[0];
    let x1, y1, z1;
    if (v) {
      x1 = v.x;
      y1 = v.y;
      z1 = v.z + 15;
    } else {
      if (N > 5 && last && i === N - 1) break; // it ends in somebody, not in a stone
      // off a stone, and back
      const q = last ? angTo(e, last) + rnd.r(-0.8, 0.8) : e.aim + rnd.r(-0.3, 0.3),
        d = last ? 52 : 120;
      x1 = x + Math.cos(q) * d;
      y1 = y + Math.sin(q) * d * 0.8;
      z1 = 1;
      if (!last && i) break;
    }
    tracer(x, y, z, x1, y1, z1, i > N - 3 ? '#ffb05a' : m.c, 2.4 + Math.min(4, i) * 0.4, 0.22);
    yield 0.028;
    if (v) {
      times.set(v, (times.get(v) || 0) + 1);
      n++;
      const r = strike(e, v, Object.assign({}, B, { d: B.d * (1 + i * 0.12), big: i === N - 1 ? 1 : B.big || 0, ns: i < N - 1 ? 1 : 0 }), x, y, true);
      if (r && r !== 'reflect' && e.kind === 'player') onPlayerHit(B, 1);
    } else VFX.dust(x1, y1, 4, 40);
    if (i < N - 1) {
      Snd.play('ting');
      VFX.add({ k: 'star', x: x1, y: y1, z: z1, a: rnd() * 3, r: 13, n: 4, dur: 0.14, c: '#fff3c0', c2: m.c });
    }
    last = v || null;
    x = x1;
    y = y1;
    z = z1;
    yield 0.045;
  }
  if (n && kn(e, 'gun.b2')) boom(e, blowOf(e, MV.skLast), x, y, m.c);
  yield 0.12;
  a.soft = 1;
  yield 0.12;
  a.soft = 2;
  yield 0.1;
};
ART.smoke = function* (e, m, t, a) {
  const fog = kn(e, 'gun.c1') ? 1 : 0,
    three = kn(e, 'gun.c2');
  play(e, 'artSmoke', 0.1, 0.46);
  yield 0.085;
  const x = e.x + Math.cos(e.aim) * 10,
    y = e.y + Math.sin(e.aim) * 8;
  Snd.play('gun');
  Snd.play('steam');
  VFX.add({ k: 'flash', x, y, z: 5, a: Math.PI / 2, r: 12, dur: 0.1, c: '#ffe08a', c2: '#ff9a3c' });
  R.haz.push({ k: 'smoke', own: e, m: MV.smoke, x: e.x + Math.cos(e.aim) * 20, y: e.y + Math.sin(e.aim) * 15, t: 0, dur: MV.smoke.dur * (1 + fog * 0.8), rad: MV.smoke.rg * (1 + fog * 0.5), el: EL.steel, tk: 0.2 });
  VFX.dust(x, y, 12, 120, '#cfc8da', 8);
  shake(3);
  e.inv = Math.max(e.inv, 0.42);
  a.thru = 1;
  a.gho = 1;
  yield 0.03;
  // out of the back of it, or wherever you are pointing
  const s = e.kind === 'player' ? In.move() : null,
    q = s && s.m > 0.3 ? Math.atan2(s.y, s.x) : e.aim + Math.PI,
    keep = e.aim;
  Snd.play('dodge');
  yield* passing(0.26, (u, dt) => {
    const sp = 520 * (1 - u * 0.72);
    moveIn(R.z, e, Math.cos(q) * sp * dt, Math.sin(q) * sp * 0.85 * dt, e.mode);
  });
  e.aim = keep;
  a.gho = 0;
  a.thru = 0;
  e.steady = R.t + (three ? 7 : 3.4);
  e.steadyN = three ? 3 : 1;
  reaim(e, 240);
  Snd.play('reload');
  VFX.dust(e.x, e.y, 5, 60);
  a.soft = 1;
  yield 0.1;
  a.soft = 2;
  yield 0.12;
};
ART.pace = function* (e, m, t, a) {
  const B1 = blowOf(e, MV.pace1),
    B2 = blowOf(e, MV.pace2),
    aim = e.aim,
    F = foesIn(e, 270).slice(0, 12),
    marks = [];
  ultOn(e, a, '#1c1424', 0.56);
  const mid = F.length ? F.reduce((p, v) => ({ x: p.x + v.x / F.length, y: p.y + v.y / F.length }), { x: 0, y: 0 }) : { x: e.x + Math.cos(aim) * 70, y: e.y + Math.sin(aim) * 55 };
  R.focus = { x: lerp(e.x, mid.x, 0.42), y: lerp(e.y, mid.y, 0.42), art: 1 };
  try {
    play(e, 'artPace', 1.35);
    Snd.play('hush');
    yield 0.24;
    let step = 0;
    for (let i = 0; i < 12; i++) {
      const v = F.length ? F[i % F.length] : null,
        q = i * 0.52 - 2.86,
        k = i / 12,
        mk = {
          k: 'do',
          v,
          x: v ? v.x : e.x + Math.cos(aim + q * 0.4) * (90 + (i % 3) * 26),
          y: v ? v.y : e.y + Math.sin(aim + q * 0.4) * (72 + (i % 3) * 20),
          z: 15 + (v ? ((i / F.length) | 0) * 5 - 4 : 0),
          ox: v ? rnd.r(-3, 3) : 0,
          dur: 9,
          draw(g, X, Y, u, o) {
            const p = clamp(o.t / 0.16, 0, 1),
              r = lerp(22, 6.5, p * (2 - p));
            if (o.v) {
              o.x = o.v.x;
              o.y = o.v.y;
            }
            X += o.ox;
            g.globalAlpha = Math.min(1, p * 1.4);
            for (const [c, w] of [['#1b1330', 3], [m.c, 1.3]]) {
              g.strokeStyle = c;
              g.lineWidth = w;
              g.beginPath();
              g.arc(X, Y, r, 0, TAU);
              for (let j = 0; j < 4; j++) {
                const b = (j * TAU) / 4 + o.t * 0.5;
                g.moveTo(X + Math.cos(b) * r * 0.6, Y + Math.sin(b) * r * 0.6);
                g.lineTo(X + Math.cos(b) * r * 1.5, Y + Math.sin(b) * r * 1.5);
              }
              g.stroke();
            }
            VFX.dot(g, X, Y, 1.2, '#ff5a3c');
          },
        };
      VFX.add(mk);
      marks.push(mk);
      Snd.play(i % 3 === 0 ? 'ting' : 'coin');
      // one more pace
      yield* passing(0.09 - k * 0.05, (u, dt) => {
        moveIn(R.z, e, -Math.cos(aim) * 34 * dt, -Math.sin(aim) * 28 * dt, e.mode);
        e.mvA = R.t;
        if ((step += dt) > 0.3) {
          step = 0;
          Snd.play('step');
        }
      });
    }
    yield 0.1;
    Snd.play('bell');
    yield 0.14;
    play(e, 'artPaceF', 0.17, 0.5, 0.8, 0.062);
    Snd.play('dash');
    yield* land(e);
    flash(0.4, '#fff3d0');
    R.impact = 0.06;
    for (let i = 0; i < 12; i++) {
      const o = marks[i],
        v = o.v,
        alive = v && !v.dead && !v.gone,
        end = i >= 12 - Math.max(1, Math.min(F.length, 12));
      o.dur = 0;
      e.aim = Math.atan2(o.y - e.y, o.x - e.x);
      e.f = Math.cos(e.aim) >= -0.02 ? 1 : -1;
      muzzle(e, B1, e.aim);
      Snd.play('gun');
      tracer(e.x + Math.cos(e.aim) * 18, e.y + Math.sin(e.aim) * 14, 18, o.x, o.y, o.z, end ? '#ffb05a' : m.c, end ? 4.4 : 3, 0.24);
      if (alive) {
        v.inv = 0;
        const r = strike(e, v, end ? B2 : B1, e.x, e.y, true);
        if (r && r !== 'reflect' && e.kind === 'player') onPlayerHit(end ? B2 : B1, 1);
      } else VFX.dust(o.x, o.y, 4, 60);
      kick(e.aim + Math.PI, 2);
      shake(3);
      yield 0.058;
    }
    if (kn(e, 'gun.u')) yield* thirteenth(e, m, F.filter(v => !v.dead && !v.gone), blowOf(e, MV.skLate));
    e.aim = aim;
    e.f = Math.cos(e.aim) >= 0 ? 1 : -1;
    R.dusk.d = R.dusk.t + 0.4;
    yield 0.16;
    play(e, 'artTwirl', 0.95);
    Snd.play('metal');
    for (let i = 0; i < 4; i++) part(e.x + Math.cos(aim) * 7, e.y, 25, { k: 2, vz: 14 + i * 3, vx: rnd.r(-5, 5), c: '#d8d2e2', l: 0.9, s: 2 + i * 0.4 });
    a.soft = 1;
    yield 0.3;
    a.soft = 2;
    yield 0.62;
  } finally {
    for (const o of marks) o.dur = Math.min(o.dur, 0.001);
    ultOver(e);
  }
};
