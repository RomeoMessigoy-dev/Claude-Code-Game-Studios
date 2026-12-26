/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake captains, one by one: how each stands, walks, strikes, strings blows together, answers and is hurt.
   DUEL[id] = {
     k       the kind of weapon they really hold,  stance / rel  on guard and at ease,  ready(p,t)  how they keep moving,
     gait    their walk,  guard / turn / runp  covering up, waiting to turn a blow, running at you,
     anim    their own animations,  mv  their blows (shapes are those of fireMove in combat.js),
     ans / shot  what they do about a swing or a shot already on its way: [answer, chance],
     riposte, mash, wake  strings for after a parry, under a beating, and on getting up,
     ph      per phase: way of moving, distance kept, rest between strings, and
             str: [[blows], weight, from distance, to distance, seconds before it is used again]
   } */
'use strict';
/** A pose held and swayed in, back and forth. */
const swayA = (d, p, q, o) => Object.assign({ d, loop: 1, k: [[0, p], [0.5, Object.assign({}, p, q)], [1, p]] }, o);
/** Footings the bigger poses share. */
const FEET = {
  back: { a: [-4.6, 2.6, 0, 0], b: [3, -2.4, 0, 10] },
  right: { a: [8, 2.2, 0, 0], b: [-2, -2.4, 0, 46] },
  left: { a: [-2, 2.4, 0, 46], b: [8, -2.2, 0, 0] },
  wide: { a: [-2.4, 3, 0, 0], b: [2.4, -3, 0, 0] },
  knee: { a: [-6.4, 2.2, 0, 84], b: [4.6, -2.4, 0, 0] },
  knees: { a: [-6, 2.4, 0, 84], b: [-5, -2.4, 0, 84] },
  sit: { a: [5, 3.2, 0, -10], b: [4.4, -3.2, 0, -10] },
  air: { a: [-4, 2, 3, 60], b: [2, -2, 6, 10] },
};
/** Both hands on something heavy. */
const H2 = { g: 1, go: -4.2 };
/** A patch of ground that burns, freezes or stings for a while. */
const puddle = (e, x, y, r, s, o) => {
  const h = Object.assign({ k: 'zone', own: e, m: { k: 'zone', d: 0.3, kb: 20, el: e.el }, x, y, t: 0, dur: s, rad: r, el: EL[e.el], tick: 0.35, arm: 0.45 }, o);
  R.haz.push(h);
  return h;
};
/** A gesture made once. */
const onceA = (d, ...k) => ({ d, k });
/** Take a captain's book apart: stance, animations and phases go where the rest of the game looks for them. */
function duel(id, D) {
  KIN[id] = D.k;
  STANCE[id] = pose3(REST, D.stance);
  if (D.ready) READY[id] = D.ready;
  if (D.rel) RELAX['idle_' + id] = pose3(REST, D.rel);
  arm(id, D);
}
/** Books that are written on the spot, because they depend on who you are: the one who copies you, and your rival. */
const REBOOK = {};
/** Give a captain their moves and what each phase does with them. */
function arm(id, D) {
  DUEL[id] = D;
  Object.assign(ANIM, D.anim);
  const B = BOSS[id];
  if (!B) return;
  // blows shine in their colours; what they throw or call up has the whole effect
  for (const k in D.mv) if (!D.mv[k].el) D.mv[k].el = /^(arc|line|circle|charge|leap|pull)$/.test(D.mv[k].k) ? '~' + B.el : B.el;
  B.ph.forEach((p, i) => {
    Object.assign(p, D.ph[i]);
    // everything this phase can do, for the tests and the logbook
    p.mv = [...new Set(p.str.flatMap(s => s[0]))].map(n => D.mv[n]);
  });
}

/* ---------- Odalys Crake ----------
   A harbourmaster: never hurries, never bends. The pole does the work, and when it does not, the crane does. */
duel('crake', {
  k: 'hook',
  stance: { r: [0, 0, 0.5], t: [-5, 0, 14], y: 12, h: [-8, -4], R: [54, -22, 0.76], L: [-152, -56, 0.5], W: [0, 88], a: [-1.2, 2, 0, 0], b: [1.5, -1.9, 0, 0] },
  rel: { r: [0, 0, 0.6], t: [-5, 0, 6], h: [0, -6], R: [50, -20, 0.74], L: [-150, -56, 0.5], W: [0, 88], a: [-0.6, 2.2, 0, 0], b: [0.6, -2.2, 0, 0] },
  ready(p, t, id) {
    // tapping the pole, waiting for you to pay
    const s = Math.max(0, Math.sin(t * 3.1 + id)) ** 6;
    p[2] += Math.sin(t * 1.9 + id) * 0.2;
    p[11] += s * 0.09;
    p[7] += Math.sin(t * 0.8 + id) * 6;
    p[30] -= s * 10;
  },
  gait: { lift: 0.8, sway: 0.7, bob: 0.7, arms: 0.4, lean: -5 },
  guard: { r: [-1, 0, -1.6], t: [4, 0, 8], R: [40, 4, 0.72], L: [-26, -30, 0.7], W: [-76, 50], g: 1, go: 9, a: [-3, 2.2, 0, 0], b: [2.8, -2, 0, 0] },
  runp: { W: [0, 0], R: [30, -30, 0.8], ex: 1 },
  wait: 'ckWait',
  greet: 'ckTally',
  roar: 'ckOrder',
  stag: 'ckReel',
  knee: 'ckKnee',
  cry: 'metal',
  anim: {
    /* a rap with the butt of the pole, as on a customs door */
    ckTap: at4([
      [1, { r: [-1.6, 0, -0.6], t: [-6, 0, 44], y: 24, R: [96, 10, 0.72], L: [-40, -20, 0.7], W: [172, 40], a: [-3, 2, 0, 0], b: [2, -1.8, 0, 10] }],
      [2, { r: [3.2, 0, -1.2], t: [14, 0, -18], y: -8, R: [24, 0, 1], L: [-140, -40, 0.6], W: [172, 34], a: [-1.6, 2, 0, 34], b: [6.4, -1.8, 0, 0] }],
      [3, { r: [3.4, 0, -1.2], t: [14, 0, -26], y: -10, R: [16, -6, 0.94], L: [-140, -40, 0.6], W: [172, 26], a: [-1.6, 2, 0, 36], b: [6.4, -1.8, 0, 0] }],
    ]),
    /* and back with the hook end */
    ckBack: at4([
      [1, { r: [2, 0, -1.6], t: [10, 0, -54], y: -22, R: [-46, -8, 0.7], L: [-120, -30, 0.6], W: [-130, 10], a: [4, 2, 0, 0], b: [-2.4, -1.9, 0, 20] }],
      [2, { r: [4.4, 0, -1.2], t: [8, 4, 12], y: 10, R: [16, 4, 1], L: [-120, -30, 0.7], W: [4, 2], a: [2, 2, 0, 24], b: [7, -1.8, 0, 0], ex: 1 }],
      [3, { r: [4.6, 0, -0.8], t: [2, 6, 58], y: 22, R: [94, 12, 0.96], L: [-110, -30, 0.7], W: [110, 14], a: [2, 2, 0, 34], b: [7, -1.8, 0, 0] }],
    ]),
    /* the whole pole at arm's length, round like a boom */
    ckSwing: at4([
      [0.7, { r: [-1.6, 0, -1.4], t: [-6, 6, 66], y: 34, R: [122, 0, 0.94], L: [-60, -30, 0.7], W: [150, -2], a: [-4, 2.4, 0, 0], b: [2.6, -2, 0, 0] }],
      [1, { r: [-2.4, 0, -1.8], t: [-8, 8, 84], y: 44, h: [-30, 0], R: [138, 4, 1], L: [-50, -20, 0.8], W: [168, 2], a: [-5, 2.4, 0, 0], b: [2.6, -2, 0, 12] }],
      [2, { r: [2.6, 0, -2], t: [12, -4, -8], y: -10, R: [18, 2, 1], L: [-130, -10, 0.9], W: [14, 0], a: [6, 2.2, 0, 0], b: [-0.6, -2, 0, 40], ex: 1 }],
      [3, { r: [3.4, 0, -2.2], t: [14, -10, -92], y: -46, R: [-70, 4, 1], L: [-150, -10, 0.9], W: [-104, 4], a: [6, 2.2, 0, 0], b: [-1.4, -2, 0, 56] }],
    ]),
    ckTurn: at4([
      [1, { r: [3, 0, -3], t: [18, -10, -100], y: -50, R: [-84, 0, 1], L: [-150, -20, 0.8], W: [-130, 0], a: [6, 2.2, 0, 0], b: [-2, -2, 0, 46] }],
      [2, { r: [4, 0, -2], t: [8, 6, 0], y: 0, R: [0, 0, 1], L: [-110, -10, 0.9], W: [0, 0], a: [3, 2.2, 0, 10], b: [6, -2.2, 0, 0], ex: 1 }],
      [3, { r: [4.4, 0, -1.6], t: [-2, 10, 88], y: 44, R: [120, 8, 1], L: [-80, -20, 0.8], W: [134, 10], a: [2, 2.2, 0, 40], b: [7, -2.2, 0, 0], ex: 1 }],
    ]),
    /* twirled over the head, thrown low, and hauled in hand over hand */
    ckHaul: at4([
      [0.6, { r: [-1, 0, -0.6], t: [-10, 0, 20], h: [0, -8], R: [40, 74, 0.9], L: [-60, 20, 0.8], W: [100, 10], a: [-3, 2.2, 0, 0], b: [2.4, -2, 0, 0] }],
      [1, { r: [-2, 0, -1], t: [-14, 0, 54], y: 26, h: [0, -8], R: [120, 60, 0.94], L: [-10, 20, 0.9], W: [-160, 10], a: [-4, 2.2, 0, 0], b: [2.8, -2, 1, -10] }],
      [2, { r: [4, 0, -3.4], t: [32, 0, -34], y: -16, R: [36, 0, 1], L: [-130, -20, 0.8], W: [0, -8], a: [-2, 2.2, 0, 46], b: [7.6, -2, 0, 0], ex: 1 }],
      [2.6, { r: [2, 0, -3.6], t: [20, 0, -10], y: 0, R: [20, -10, 0.96], W: [0, -4], g: 1, go: 8, a: [-3, 2.4, 0, 20], b: [6, -2.2, 0, 0], ex: 1 }],
      [3, { r: [-4, 0, -3.6], t: [-22, 0, 50], y: 30, R: [104, -20, 0.7], W: [0, 12], g: 1, go: 8, a: [-5.6, 2.6, 0, 0], b: [4, -2.4, 0, -14], ex: 1 }],
    ]),
    /* straight down, and it stays down: she has to tug it out again */
    ckDrop: at4([
      [0.6, { r: [-1, 0, -3], t: [16, 0, 30], R: [70, -20, 0.8], W: [140, 30], g: 1, go: 8, a: [-3, 2.2, 0, 0], b: [2.4, -2, 0, 0] }],
      [1, { r: [-1, 0, 1.4], t: [-26, 0, 8], h: [0, -10], R: [6, 84, 0.96], W: [176, 24], g: 1, go: 8, a: [-2, 2, 0, 40], b: [3.6, -2, 4, -8], al: 3, ex: 1 }],
      [2, { r: [4, 0, -4.4], t: [48, 0, 0], R: [0, -14, 1], W: [0, -24], g: 1, go: 6, a: [-2.4, 2.4, 0, 50], b: [8, -2.4, 0, 0], ex: 1 }],
      [3, { r: [4, 0, -4.8], t: [52, 0, 0], R: [0, -26, 0.98], W: [0, -26], g: 1, go: 6, a: [-2.4, 2.4, 0, 50], b: [8, -2.4, 0, 0], ex: 2 }],
      [3.2, { r: [1, 0, -5.4], t: [36, 0, 8], h: [0, 10], R: [6, -26, 1], W: [0, -26], g: 1, go: 5, a: [-3, 2.6, 0, 20], b: [6, -2.4, 0, 0], ex: 2 }],
      [3.4, { r: [3.4, 0, -4.6], t: [48, 0, 0], R: [0, -26, 0.98], W: [0, -26], g: 1, go: 6, a: [-2.4, 2.4, 0, 46], b: [8, -2.4, 0, 0], ex: 2 }],
      [3.7, { r: [-2, 0, -4.6], t: [10, 0, 10], R: [10, -20, 0.8], W: [0, -20], g: 1, go: 5, a: [-4, 2.6, 0, 0], b: [4, -2.4, 0, -10], ex: 1 }],
    ]),
    /* pole planted, both boots round it */
    ckPole: at4(
      [
        [1, { r: [-1, 0, -4], t: [20, 0, 40], R: [40, 10, 0.8], W: [0, 88], g: 1, go: -8, a: [-4, 2.2, 0, 20], b: [2, -2, 0, 0] }],
        [2, { r: [0, 2, 0], t: [-20, 34, 0], R: [40, 30, 0.9], W: [0, 88], g: 1, go: -8, a: [12, 1, 9, -20], b: [10, -3, 6, -20], al: 3, sp: 0, ex: 1 }],
        [2.5, { r: [0, 2, 0], t: [-20, 34, 0], R: [40, 30, 0.9], W: [0, 88], g: 1, go: -8, a: [12, 1, 9, -20], b: [10, -3, 6, -20], al: 4, sp: -180, ex: 1 }],
        [3, { r: [0, 2, 0], t: [-20, 34, 0], R: [40, 30, 0.9], W: [0, 88], g: 1, go: -8, a: [12, 1, 9, -20], b: [10, -3, 6, -20], al: 3, sp: -360, ex: 1 }],
        [4, { sp: -360 }],
      ],
      { cyc: 1 },
    ),
    /* two fingers in the mouth */
    ckWhistle: at4([
      [1, { r: [0, 0, 0.6], t: [-8, 0, -10], h: [6, -10], R: [70, 30, 0.9], L: [12, 26, 0.5], W: [20, 88] }],
      [2, { r: [0, 0, 1.4], t: [-16, 0, 0], h: [0, -20], R: [56, 70, 1], L: [10, 26, 0.48], W: [10, 88], al: 1 }],
      [3, { r: [0, 0, 1], t: [-14, 0, 0], h: [0, -18], R: [56, 68, 1], L: [10, 26, 0.5], W: [10, 88] }],
    ]),
    /* catching the rope */
    ckGrab: at4([
      [1, { r: [-1, 0, -3.6], t: [10, 0, 30], h: [0, -20], R: [70, -30, 0.7], L: [-10, 80, 0.96], W: [0, 10], a: [-3, 2.2, 0, 30], b: [3, -2, 0, 0] }],
      [2, { r: [2, 0, 1], t: [-6, 0, 0], R: [40, -10, 0.8], L: [0, 86, 1], W: [0, 0], a: [-3, 1.6, 4, 60], b: [3, -1.6, 7, 0], al: 5, ex: 1 }],
      [3, { r: [2, 0, 0], t: [-6, 0, 0], R: [40, -10, 0.8], L: [0, 80, 1], W: [0, 0], ex: 1 }],
    ]),
    ckRide: swayA(
      0.5,
      { r: [2, 0, 0], t: [-14, 6, 0], h: [0, 10], R: [30, -6, 0.96], L: [0, 86, 1], W: [0, -2], a: [7, 1.6, 6, -20], b: [2, -1.6, 9, 20], al: 9, fl: -14, ex: 1 },
      { a: [5, 1.6, 8, -10], b: [4, -1.6, 7, 10], fl: -4 },
    ),
    ckOrder: onceA(
      1,
      [0, { r: [-1, 0, 0], t: [-8, 0, 40], R: [110, 20, 0.8], W: [150, 60] }],
      [0.28, { r: [2, 0, -0.6], t: [10, 0, -20], R: [10, 6, 1], L: [-150, -50, 0.5], W: [0, 4], ex: 1 }, 1],
      [1, { r: [2, 0, -0.6], t: [8, 0, -20], R: [10, 4, 1], L: [-150, -50, 0.5], W: [0, 2], ex: 1 }],
    ),
    ckTally: {
      d: 1.5,
      loop: 1,
      k: [
        [0, { t: [-2, 0, 20], h: [8, 10], L: [-10, 0, 0.6] }],
        [0.25, { t: [0, 0, 16], h: [4, 16], L: [-6, 4, 0.66] }, 1],
        [0.5, { t: [-2, 0, 20], h: [8, 10], L: [-10, 0, 0.6] }],
        [0.75, { t: [-6, 0, 10], h: [-6, -4], L: [-4, 20, 0.92], ex: 1 }, 1],
        [1, { t: [-2, 0, 20], h: [8, 10], L: [-10, 0, 0.6] }],
      ],
    },
    ckWait: {
      d: 2.6,
      loop: 1,
      k: [
        [0, { t: [6, 0, 10], h: [10, 12], R: [30, -4, 0.7], L: [-20, -6, 0.56], W: [0, 88] }],
        [0.2, { t: [6, 0, 10], h: [6, 18], R: [30, -4, 0.7], L: [-16, 6, 0.6], W: [0, 88] }],
        [0.4, { t: [6, 0, 10], h: [10, 12], R: [30, -4, 0.7], L: [-20, -6, 0.56], W: [0, 88] }],
        [0.7, { t: [0, 0, 0], h: [-20, -8], R: [30, -4, 0.7], L: [-20, -6, 0.56], W: [0, 88] }],
        [1, { t: [6, 0, 10], h: [10, 12], R: [30, -4, 0.7], L: [-20, -6, 0.56], W: [0, 88] }],
      ],
    },
    ckReel: swayA(
      1.4,
      { r: [1, 1, -2.6], t: [30, 14, -10], h: [-10, 20], R: [10, 4, 0.7], L: [-20, -6, 0.7], W: [0, 84], g: 0, a: [-2.4, 2.8, 0, 0], b: [0, -2.4, 0, 0], ex: 2 },
      { r: [1, -1, -3.2], t: [34, -10, 10], h: [14, 24] },
    ),
    ckKnee: swayA(
      2,
      { r: [0, 0, -7.2], t: [24, 0, -10], h: [10, 22], R: [10, 20, 0.72], L: [-10, 6, 0.66], W: [0, 88], a: [-6.4, 2, 0, 84], b: [4.6, -2, 0, 0], ex: 2 },
      { t: [30, 0, -10], h: [10, 28] },
    ),
    ckLaugh: swayA(
      0.5,
      { r: [-3, 0, -5.6], t: [-10, 0, 0], h: [0, -16], R: [96, -30, 0.8], L: [-14, -30, 0.5], W: [30, 84], a: [4.6, 2.4, 0, 0], b: [5, -2.4, 0, 0], ex: 4 },
      { t: [2, 0, 0], h: [0, -6] },
    ),
  },
  mv: {
    tap: X('Dock Rap', 'arc', { an: 'ckTap', rg: 50, a: 90, w: 0.4, r: 0.4, d: 0.8, kb: 60, big: 0, st: 130 }),
    back: X('Late Fee', 'arc', { an: 'ckBack', rg: 58, a: 150, w: 0.34, r: 0.5, d: 0.9, kb: 110, big: 0, st: 130 }),
    swing: X('Crane Swing', 'arc', { an: 'ckSwing', rg: 78, a: 210, w: 0.74, r: 0.6, d: 1.4, kb: 250, st: 60, dl: [0.22, 0.24] }),
    turn: X('Crane Swing', 'arc', { an: 'ckTurn', rg: 78, a: 210, w: 0.44, r: 0.7, d: 1.3, kb: 250, st: 60, dl: [0.2, 0.2] }),
    haul: X('Hook Haul', 'pull', { an: 'ckHaul', rg: 160, w: 0.66, r: 0.6, d: 0.7 }),
    drop: X('Low Boom', 'circle', { an: 'ckDrop', rg: 34, off: 46, w: 0.78, r: 1.5, d: 1.7, quake: 1, hard: 1, rc: 86 }),
    cargo: X('Falling Cargo', 'rain', { an: 'ckWhistle', n: 6, rad: 26, area: 84, w: 0.62, r: 0.4, delay: 1, shp: 'crate', d: 1.2 }),
    weight: X("Harbour's Whole Weight", 'rain', { an: 'ckWhistle', n: 13, rad: 28, area: 135, w: 0.7, r: 0.5, delay: 1.05, shp: 'crate', d: 1.2 }),
    ride: X('Boarding Rush', 'charge', { an: 'ckGrab', rn: 'ckRide', w: 0.56, r: 0.5, dur: 0.62, sp: 360, d: 1.3, kb: 230 }),
    pole: X('Round the Bollard', 'circle', { an: 'ckPole', rg: 48, w: 0.6, r: 0.7, d: 0.6, kb: 150, mt: [4, 0.24], hard: 1 }),
  },
  ans: [['guard', 0.3], ['tap', 0.1]],
  shot: [['guard', 0.35]],
  blk: 3,
  riposte: ['back', 'swing'],
  mash: ['pole'],
  mashN: 7,
  wake: ['pole'],
  bark: {
    taunt: ['That is another fee.', 'I am adding this up, you know.', 'Do you have a permit for that?'],
    stag: ['My hat!', 'That was... insured...'],
    hurt: ['Damaged goods!'],
  },
  ph: [
    {
      way: 'stalk',
      gap: 80,
      rest: [0.6, 1.3],
      taunt: 'ckTally',
      far: ['haul', 'swing'],
      str: [
        [['tap', 'back'], 4, 0, 84],
        [['tap', 'swing'], 3, 0, 84],
        [['haul', 'swing'], 4, 80, 170, 5],
        [['drop'], 3, 0, 100, 4],
        [['swing'], 3, 0, 110],
      ],
    },
    {
      way: 'stalk',
      gap: 84,
      rest: [0.5, 1.1],
      taunt: 'ckTally',
      spd: 1.1,
      set: 'cargo',
      far: ['ride', 'back'],
      str: [
        [['cargo'], 3, 0, 300, 9],
        [['ride', 'back'], 4, 100, 300, 5],
        [['tap', 'back', 'swing'], 4, 0, 84],
        [['haul', 'drop'], 4, 70, 170, 5],
        [['swing', 'turn'], 4, 0, 112],
      ],
    },
    {
      way: 'stalk',
      gap: 70,
      rest: [0.35, 0.85],
      spd: 1.22,
      set: 'cargo',
      look: { outfit: 'vest', hat: 'none', hair: 'long' },
      far: ['ride', 'swing', 'turn'],
      str: [
        [['weight'], 3, 0, 300, 11],
        [['haul', 'swing', 'turn'], 4, 60, 175, 4],
        [['pole', 'back'], 3, 0, 70, 4],
        [['ride', 'swing', 'turn'], 4, 90, 300, 4],
        [['tap', 'back', 'drop'], 4, 0, 84],
      ],
    },
  ],
});

/* ---------- Gorse Tully ----------
   Part shepherd, part ram. Head down, straight at you, and sorry about it only once he has hit something harder. */
duel('tully', {
  k: 'fists',
  stance: { r: [-1, 0, -3.2], t: [36, 0, 0], h: [0, -14], R: [40, -36, 0.86], L: [-40, -36, 0.86], a: [-4, 2.8, 0, 16], b: [3, -2.8, 0, 0] },
  rel: { r: [0, 0, -1], t: [16, 0, 0], h: [0, -2], R: [44, -58, 0.8], L: [-44, -58, 0.8], a: [-1, 2.8, 0, 0], b: [1, -2.8, 0, 0] },
  ready(p, t, id) {
    // one foot scrapes the ground, over and over
    const u = (t * 0.9 + id) % 1,
      k = u < 0.5 ? Math.sin(u * 4 * Math.PI) : 0;
    p[23] += -2.4 + (u < 0.5 ? Math.cos(u * 4 * Math.PI) * 2.6 : 2.4);
    p[25] += Math.max(0, k) * 2.4;
    p[4] += Math.sin(t * 5 + id) * 1.6;
    p[2] += Math.sin(t * 5 + id) * 0.3;
    p[7] += Math.sin(t * 1.7 + id) * 9;
  },
  gait: { lift: 1, wide: 1.7, bob: 2, sway: 2.6, arms: 1.2, lean: 9 },
  guard: { r: [-1, 0, -3], t: [30, 0, 0], h: [0, 20], R: [-14, 34, 0.56], L: [14, 26, 0.56], a: [-3, 2.8, 0, 0], b: [3, -2.8, 0, 0] },
  runp: { r: [2, 0, -3], t: [58, 0, 0], h: [0, -8], R: [140, -10, 0.94], L: [-140, -10, 0.94], ex: 1 },
  wait: 'tuCount',
  greet: 'tuSnort',
  roar: 'tuBeat',
  stag: 'tuSeat',
  knee: 'tuKnee',
  cry: 'beast',
  slow: 1,
  tip: 'He cannot turn once he runs. Give him a pillar to meet.',
  anim: {
    /* scraping the turf, twice, head going down */
    tuPaw: at4([
      [0.3, { r: [-2, 0, -3.4], t: [40, 0, 0], h: [0, -20], R: [120, -30, 0.9], L: [-120, -30, 0.9], a: [-2, 2.8, 2.4, 20], b: [3, -2.8, 0, 0] }],
      [0.5, { r: [-3, 0, -3.8], t: [46, 0, 0], h: [0, -20], R: [130, -30, 0.9], L: [-130, -30, 0.9], a: [-7, 2.8, 0.4, 40], b: [3, -2.8, 0, 0] }],
      [0.75, { r: [-2.4, 0, -3.8], t: [48, 0, 0], h: [0, -20], R: [130, -30, 0.9], L: [-130, -30, 0.9], a: [-2, 2.8, 2.6, 20], b: [3, -2.8, 0, 0] }],
      [1, { r: [-4, 0, -5], t: [58, 0, 0], h: [0, -14], R: [140, -20, 0.94], L: [-140, -20, 0.94], a: [-8, 2.8, 0, 50], b: [3.4, -2.8, 0, 0] }],
      [2, { r: [3, 0, -3], t: [60, 0, 0], h: [0, -8], R: [150, -10, 0.94], L: [-150, -10, 0.94], a: [4, 2.6, 0, 0], b: [-3, -2.6, 0, 60], ex: 1 }],
      [3, { r: [1, 0, -4], t: [30, 0, 0], h: [0, -10], R: [60, -20, 0.9], L: [-60, -20, 0.9], a: [5, 2.8, 0, -10], b: [-1, -2.8, 0, 0], ex: 1 }],
    ]),
    /* the skull, short and sudden */
    tuNod: at4([
      [1, { r: [-3, 0, -1.6], t: [-26, 0, 0], h: [0, -20], R: [70, -20, 0.8], L: [-70, -20, 0.8], a: [-4, 2.6, 0, 0], b: [2, -2.6, 0, 0], ex: 1 }],
      [2, { r: [6, 0, -3.4], t: [62, 0, 0], h: [0, 4], R: [130, 0, 0.9], L: [-130, 0, 0.9], a: [-2, 2.6, 0, 56], b: [8, -2.6, 0, 0], ex: 1 }],
      [3, { r: [6, 0, -3.8], t: [58, 0, 0], h: [0, 0], R: [120, -20, 0.9], L: [-120, -20, 0.9], a: [-2, 2.6, 0, 56], b: [8, -2.6, 0, 0], ex: 1 }],
    ]),
    /* a haymaker that starts somewhere behind his knees */
    tuFist: at4([
      [0.7, { r: [-3, 0, -3.6], t: [14, 0, 60], y: 40, R: [150, -30, 1], L: [-20, 10, 0.8], a: [-6, 2.8, 0, 0], b: [2.4, -2.6, 0, 10] }],
      [1, { r: [-4, 0, -4.2], t: [10, 8, 80], y: 48, R: [170, -10, 1], L: [-10, 16, 0.9], a: [-7, 2.8, 0, 0], b: [2.4, -2.6, 0, 20], ex: 1 }],
      [2, { r: [6, 0, -2.6], t: [28, -8, -40], y: -30, R: [58, 20, 1], L: [-120, -30, 0.8], a: [-1, 2.6, 0, 60], b: [9, -2.6, 0, 0], ex: 1 }],
      [3, { r: [7, 0, -3], t: [36, -16, -90], y: -46, R: [30, 0, 1], L: [-140, -30, 0.8], a: [1, 2.6, 0, 66], b: [9, -2.6, 0, 0], ex: 1 }],
    ]),
    /* a hoof, brought down */
    tuHoof: at4([
      [1, { r: [-2, 0, 0.6], t: [-6, -14, 0], R: [90, 10, 0.94], L: [-90, 20, 0.94], a: [4, 2.4, 13, -20], b: [-1, -1.8, 0, 0], ex: 1 }],
      [2, { r: [1.4, 0, -5], t: [40, 0, 0], h: [0, -10], R: [80, -50, 0.94], L: [-80, -50, 0.94], a: [4.4, 2.8, 0, 0], b: [-3, -2.8, 0, 20], ex: 1 }],
      [3, { r: [1.4, 0, -5.4], t: [44, 0, 0], h: [0, -14], R: [80, -54, 0.94], L: [-80, -54, 0.94], a: [4.4, 2.8, 0, 0], b: [-3, -2.8, 0, 24], ex: 1 }],
    ]),
    /* arms wide, then shut */
    tuHug: at4([
      [1, { r: [-2, 0, -1.4], t: [-12, 0, 0], h: [0, -8], R: [92, 14, 1], L: [-92, 14, 1], a: [-4, 3, 0, 0], b: [2.6, -3, 0, 10], ex: 4 }],
      [2, { r: [6, 0, -3.4], t: [34, 0, 0], h: [0, -14], R: [-6, 0, 0.8], L: [6, -10, 0.8], a: [-2, 2.8, 0, 50], b: [8, -2.8, 0, 0], ex: 1 }],
      [3, { r: [5, 0, -2], t: [10, 0, 0], h: [0, -6], R: [-20, -6, 0.6], L: [20, -16, 0.6], a: [-1, 2.8, 0, 30], b: [7, -2.8, 0, 0], ex: 1 }],
      [3.4, { r: [4, 0, -0.6], t: [-12, 0, 0], h: [0, -4], R: [-24, 0, 0.56], L: [24, -10, 0.56], a: [0, 2.8, 0, 20], b: [7, -2.8, 0, 0], ex: 4 }],
    ]),
    /* scoop under, throw over */
    tuButt: at4([
      [1, { r: [-1, 0, -6], t: [66, 0, 0], h: [0, 10], R: [110, -40, 0.9], L: [-110, -40, 0.9], a: [-4, 2.8, 0, 24], b: [3, -2.8, 0, 0] }],
      [2, { r: [4, 0, 0], t: [10, 0, 0], h: [0, -30], R: [120, 10, 0.94], L: [-120, 10, 0.94], a: [6, 2.6, 0, 0], b: [-2, -2.6, 0, 50], ex: 1 }],
      [3, { r: [4, 0, 1.4], t: [-26, 0, 0], h: [0, -36], R: [100, 40, 0.96], L: [-100, 40, 0.96], a: [5, 2.6, 0, 10], b: [-2, -2.6, 0, 56], al: 1, ex: 1 }],
    ]),
    tuWhistle: at4([
      [1, { r: [0, 0, -0.4], t: [10, 0, 0], h: [0, 0], R: [-6, 30, 0.5], L: [6, 30, 0.5], a: [-1.4, 2.8, 0, 0], b: [1.6, -2.8, 0, 0] }],
      [2, { r: [0, 0, 1], t: [-14, 0, 0], h: [0, -26], R: [-6, 34, 0.5], L: [6, 34, 0.5], ex: 1 }],
      [3, { r: [1, 0, -1], t: [14, 0, -20], h: [0, -6], R: [40, 20, 1], L: [-90, -10, 0.8], ex: 1 }],
    ]),
    tuCrouch: at4([
      [1, { r: [-1, 0, -7], t: [58, 0, 0], h: [0, -20], R: [150, -50, 0.94], L: [-150, -50, 0.94], a: [-3, 2.8, 0, 40], b: [2.6, -2.8, 0, 30] }],
      [2, { r: [1, 0, 1.6], t: [30, 0, 0], h: [0, -20], R: [160, 0, 0.96], L: [-160, 0, 0.96], a: [-4, 2.4, 1, 80], b: [-2, -2.4, 3, 70], ex: 1 }],
      [3, { r: [1, 0, -6], t: [60, 0, 0], h: [0, 0], R: [60, -50, 0.96], L: [-60, -50, 0.96], a: [4, 3, 0, 0], b: [-3, -3, 0, 40], ex: 1 }],
      [3.6, { r: [0, 0, -5], t: [44, 0, 0], h: [-14, 0], R: [60, -50, 0.94], L: [-60, -50, 0.94], a: [3, 3, 0, 0], b: [-3, -3, 0, 20], ex: 2 }],
    ]),
    /* in the air, horns first */
    tuFly: onceA(
      0.7,
      [0, { r: [0, 0, 1], t: [30, 0, 0], h: [0, -30], R: [160, 10, 0.96], L: [-160, 10, 0.96], a: [-4, 2, 2, 60], b: [-2, -2, 5, 60], fl: -20, ex: 1 }],
      [0.5, { r: [0, 0, 1], t: [40, 0, 0], h: [0, -20], R: [150, 20, 0.96], L: [-150, 20, 0.96], a: [-5, 2, 4, 70], b: [-4, -2, 6, 70], fl: 30, ex: 1 }],
      [1, { r: [0, 0, 1], t: [56, 0, 0], h: [0, 0], R: [140, 0, 0.96], L: [-140, 0, 0.96], a: [-5, 2, 6, 70], b: [-4, -2, 8, 70], fl: 66, ex: 1 }],
    ),
    tuBeat: {
      d: 0.9,
      k: [
        [0, { r: [0, 0, 0], t: [-8, 0, 0], h: [0, -10], R: [60, 10, 0.9], L: [-60, 10, 0.9] }],
        [0.2, { r: [0, 0, 0.6], t: [-14, 0, 16], h: [0, -24], R: [-14, 4, 0.5], L: [-80, 30, 0.9], ex: 1 }, 1],
        [0.4, { r: [0, 0, 0.6], t: [-14, 0, -16], h: [0, -24], R: [80, 30, 0.9], L: [14, 4, 0.5], ex: 1 }, 1],
        [0.6, { r: [0, 0, 0.6], t: [-14, 0, 16], h: [0, -24], R: [-14, 4, 0.5], L: [-80, 30, 0.9], ex: 1 }, 1],
        [1, { r: [0, 0, 1], t: [-20, 0, 0], h: [0, -30], R: [80, 40, 1], L: [-80, 40, 1], ex: 1 }],
      ],
    },
    tuSnort: swayA(0.9, { r: [-1, 0, -3], t: [40, 0, 0], h: [-10, -10], R: [50, -50, 0.9], L: [-50, -50, 0.9], a: [-3, 2.8, 0, 0], b: [3, -2.8, 0, 0] }, { t: [46, 0, 0], h: [12, 0], ex: 1 }),
    /* counting sheep, losing count */
    tuCount: {
      d: 2.2,
      loop: 1,
      k: [
        [0, { t: [6, 0, 10], h: [-24, -4], R: [10, 6, 0.9] }],
        [0.2, { t: [6, 0, 4], h: [-14, 0], R: [-4, 2, 0.94] }, 1],
        [0.4, { t: [6, 0, -4], h: [0, -2], R: [-18, 6, 0.94] }, 1],
        [0.6, { t: [6, 0, -10], h: [14, 0], R: [-30, 2, 0.94] }, 1],
        [0.8, { t: [2, 0, 0], h: [0, 14], R: [-8, 50, 0.6] }],
        [1, { t: [6, 0, 10], h: [-24, -4], R: [10, 6, 0.9] }],
      ],
    },
    /* sat down hard, seeing sheep */
    tuSeat: swayA(
      1.2,
      { r: [-4, 0, -7.4], t: [10, 14, 0], h: [-16, 4], R: [130, -56, 0.96], L: [-20, 40, 0.5], a: [5, 3.4, 0, -10], b: [4.4, -3.4, 0, -10], ex: 2 },
      { t: [14, -12, 0], h: [16, 8] },
    ),
    tuKnee: swayA(2, { r: [-1, 0, -7.4], t: [44, 0, 0], h: [0, 10], R: [16, -50, 0.98], L: [-16, -50, 0.98], a: [-6, 2.8, 0, 84], b: [-5, -2.8, 0, 84], ex: 2 }, { t: [50, 0, 0], h: [0, 16] }),
    tuLap: swayA(2.2, { r: [-3, 0, -7.4], t: [8, 0, 0], h: [10, 12], R: [30, -30, 0.7], L: [-14, -20, 0.6], a: [5, 3.2, 0, -10], b: [4.6, -3.2, 0, -10], ex: 4 }, { t: [4, 0, 0], h: [-6, 4], R: [20, -20, 0.74] }),
  },
  mv: {
    head: X('Headlong', 'charge', { an: 'tuPaw', w: 0.86, r: 0.5, dur: 0.95, sp: 300, wallstun: 1, d: 1.5, kb: 320, hard: 1 }),
    again: X('Headlong', 'charge', { an: 'tuPaw', w: 0.46, r: 0.5, dur: 0.85, sp: 340, wallstun: 1, d: 1.4, kb: 300, hard: 1 }),
    nod: X('Skull', 'line', { an: 'tuNod', rg: 42, wd: 26, w: 0.44, r: 0.4, d: 1, st: 240, kb: 170, hard: 1 }),
    fist: X("Shepherd's Fist", 'arc', { an: 'tuFist', rg: 56, a: 130, w: 0.66, r: 0.7, st: 230, d: 1.5, kb: 280, dl: [0.25, 0.25] }),
    hoof: X('Hoof', 'circle', { an: 'tuHoof', rg: 50, w: 0.56, r: 0.5, d: 1.1, quake: 1 }),
    shake: X('Hoof', 'ring', { an: 'tuHoof', n: 2, sp: 150, rg: 130, w: 0.56, r: 0.6, d: 1, quake: 1, rc: 90 }),
    hug: X('Shearing Hold', 'arc', { an: 'tuHug', rg: 38, a: 120, w: 0.62, r: 0.9, d: 1.9, nopar: 1, st: 300, kb: 60, rc: 70 }),
    toss: X('Over the Fence', 'arc', { an: 'tuButt', rg: 44, a: 130, w: 0.42, r: 0.6, d: 1.2, lift: 1, kb: 150, st: 160 }),
    herd: X('Stampede', 'wall', { an: 'tuWhistle', n: 1, sp: 170, rg: 330, shp: 'sheep', w: 0.72, r: 0.4, d: 1 }),
    herds: X('Stampede', 'wall', { an: 'tuWhistle', n: 3, sp: 185, rg: 330, shp: 'sheep', w: 0.7, r: 0.6, d: 1 }),
    leap: X('Mountain Ram', 'leap', { an: 'tuCrouch', lp: 'tuFly', rg: 210, rad: 56, w: 0.56, r: 0.8, hi: 98, ld: 0.74, d: 1.6 }),
  },
  ans: [['nod', 0.16], ['toss', 0.1]],
  riposte: ['toss'],
  mash: ['hoof', 'toss'],
  mashN: 7,
  wake: ['shake'],
  bark: {
    taunt: ['Hff. Hff.', 'You move like a lamb.', 'Four hundred and TWO.'],
    stag: ['Baa...', 'Who put that there?', 'Pretty sheep...'],
    hurt: ['Good one!'],
  },
  ph: [
    {
      way: 'prowl',
      gap: 116,
      rest: [0.5, 1.2],
      taunt: 'tuSnort',
      far: ['head'],
      str: [
        [['head'], 6, 78, 300, 3],
        [['nod', 'fist'], 4, 0, 72],
        [['nod', 'nod', 'toss'], 3, 0, 72],
        [['hoof'], 2, 0, 58, 4],
        [['hug'], 2, 0, 80, 7],
      ],
    },
    {
      way: 'prowl',
      gap: 112,
      rest: [0.45, 1],
      spd: 1.12,
      taunt: 'tuSnort',
      far: ['head', 'again'],
      str: [
        [['herd', 'head'], 4, 60, 300, 8],
        [['head', 'again'], 5, 78, 300, 3],
        [['hoof', 'toss'], 3, 0, 62],
        [['nod', 'fist'], 4, 0, 72],
        [['nod', 'nod', 'hug'], 3, 0, 72, 5],
      ],
    },
    {
      way: 'prowl',
      gap: 104,
      rest: [0.35, 0.8],
      spd: 1.24,
      look: { glowEye: '#ffb13b', outfit: 'bare' },
      far: ['leap', 'again'],
      str: [
        [['leap', 'again'], 4, 60, 220, 4],
        [['again', 'again', 'again'], 5, 70, 300, 5],
        [['herds'], 3, 0, 300, 11],
        [['nod', 'nod', 'toss', 'leap'], 4, 0, 72],
        [['shake', 'fist'], 3, 0, 80, 4],
      ],
    },
  ],
});

/* ---------- Mother Wenna Thrush ----------
   She does not walk, she arrives. Keeps her distance, keeps her children between you, and hates the light being on. */
duel('thrush', {
  k: 'staff',
  stance: { r: [0, 0, 0.3], t: [8, 0, 10], h: [0, 6], R: [34, -8, 0.8], L: [-18, -20, 0.5], W: [0, 82], a: [-0.6, 1.2, 0, 0], b: [0.4, -1.2, 0, 0] },
  rel: { r: [0, 0, 0.4], t: [10, 0, 0], h: [0, 8], R: [34, -14, 0.76], L: [-16, -24, 0.5], W: [0, 84], a: [-0.6, 1.2, 0, 0], b: [0.4, -1.2, 0, 0] },
  ready(p, t, id) {
    // rocking somebody who is not there
    const s = Math.sin(t * 1.5 + id);
    p[1] += s * 0.8;
    p[5] += s * 5;
    p[34] += 0.8 + Math.sin(t * 2.2 + id) * 0.7;
    p[7] += Math.sin(t * 0.7 + id) * 10;
    p[8] += 4;
  },
  gait: { fn: driftGait, len: 1.6 },
  guard: { r: [-1, 0, -0.6], t: [2, 0, 0], R: [20, 10, 0.7], L: [-16, -20, 0.7], W: [-60, 70], g: 1, go: 8 },
  runp: { t: [30, 0, 0], W: [0, 20], R: [20, 0, 0.9] },
  wait: 'thRockL',
  greet: 'thHush',
  roar: 'thCry',
  stag: 'thDazed',
  knee: 'thKnee',
  hop: 'thDrift',
  cry: 'light',
  anim: {
    /* feeding hens, except the grain is on fire */
    thSow: at4([
      [1, { r: [-1, 0, 0], t: [16, 0, -36], h: [0, 8], R: [50, -10, 0.8], L: [60, -30, 0.7], W: [10, 84], a: [-0.6, 1.2, 0, 0], b: [1.4, -1.2, 0, 0] }],
      [2, { r: [1.6, 0, 0.4], t: [6, 0, 30], h: [0, -4], R: [70, -20, 0.8], L: [-30, 14, 1], W: [20, 84], a: [-1, 1.2, 0, 20], b: [2.6, -1.2, 0, 0] }],
      [3, { r: [1.8, 0, 0.6], t: [0, 0, 54], h: [0, -6], R: [80, -20, 0.8], L: [-90, 30, 1], W: [30, 84], a: [-1, 1.2, 0, 24], b: [2.6, -1.2, 0, 0] }],
    ]),
    /* rocking the staff like a cradle until something small answers */
    thRock: at4([
      [0.35, { r: [0, 1, 0], t: [16, 10, 20], h: [10, 20], R: [40, -20, 0.6], L: [-40, -30, 0.6], W: [-80, 10], g: 1, go: 8 }],
      [0.7, { r: [0, -1, 0], t: [16, -10, -20], h: [-10, 20], R: [20, -20, 0.6], L: [-60, -30, 0.6], W: [-80, -6], g: 1, go: 8 }],
      [1, { r: [0, 1, -0.6], t: [22, 10, 16], h: [8, 26], R: [40, -26, 0.56], L: [-40, -34, 0.56], W: [-80, 6], g: 1, go: 8 }],
      [2, { r: [0, 0, 1.4], t: [-12, 0, 0], h: [0, -20], R: [20, 60, 0.94], L: [-20, 60, 0.94], W: [-86, 6], g: 1, go: 8, al: 3, ex: 1 }],
      [3, { r: [0, 0, 1], t: [-8, 0, 0], h: [0, -14], R: [24, 50, 0.9], L: [-24, 50, 0.9], W: [-86, 4], g: 1, go: 8, al: 2 }],
    ]),
    /* out, out, like a broom at a cat */
    thShoo: at4([
      [1, { r: [-1, 0, -1.6], t: [22, 0, 56], y: 20, R: [90, -36, 0.8], W: [130, -50], g: 1, go: 8, a: [-2, 1.6, 0, 0], b: [2, -1.4, 0, 0] }],
      [2, { r: [1, 0, -2], t: [26, 0, 0], R: [20, -40, 0.96], W: [20, -30], g: 1, go: 8, a: [-1, 1.6, 0, 20], b: [3, -1.4, 0, 0], sp: -60, ex: 1 }],
      [3, { r: [1, 0, -1.6], t: [22, 0, -50], y: -20, R: [-40, -34, 0.9], W: [-120, -20], g: 1, go: 8, a: [-1, 1.6, 0, 20], b: [3, -1.4, 0, 0], sp: -360, ex: 1 }],
      [4, { sp: -360 }],
    ]),
    /* a prod in the ribs */
    thPoke: at4([
      [1, { r: [-1.6, 0, -0.4], t: [0, 0, 40], y: 16, h: [-10, 6], R: [120, -24, 0.7], W: [0, 4], g: 1, go: 8, a: [-2, 1.4, 0, 0], b: [1.4, -1.3, 0, 0] }],
      [2, { r: [3, 0, -0.6], t: [18, 0, -26], y: -6, h: [0, 0], R: [30, 6, 1], L: [-60, -20, 0.6], W: [0, 0], a: [-1.6, 1.4, 0, 30], b: [4, -1.3, 0, 0], ex: 1 }],
      [3, { r: [2.6, 0, -0.4], t: [14, 0, -20], y: -4, h: [10, 4], R: [34, 2, 0.94], L: [-60, -20, 0.6], W: [0, 6], a: [-1.6, 1.4, 0, 30], b: [4, -1.3, 0, 0] }],
    ]),
    /* finger and thumb on a flame */
    thSnuff: at4([
      [1, { r: [0, 0, 1], t: [-10, 0, 14], h: [0, -16], R: [60, 0, 0.8], L: [-10, 66, 0.96], W: [10, 84], al: 2 }],
      [2, { r: [0, 0, -1], t: [24, 0, 0], h: [0, 20], R: [70, -10, 0.8], L: [-4, -10, 0.9], W: [20, 84] }],
      [3, { r: [0, 0, -1.2], t: [28, 0, 0], h: [0, 24], R: [70, -10, 0.8], L: [-4, -16, 0.86], W: [20, 84] }],
    ]),
    thWail: at4([
      [0.7, { r: [0, 0, -2.6], t: [44, 0, 0], h: [0, 30], R: [12, 30, 0.46], L: [-12, 30, 0.46], W: [60, 60], g: 0 }],
      [1, { r: [0, 0, -3], t: [50, 0, 0], h: [0, 34], R: [12, 34, 0.46], L: [-12, 34, 0.46], W: [60, 60], g: 0 }],
      [2, { r: [0, 0, 1.6], t: [-30, 0, 0], h: [0, -40], R: [80, 30, 1], L: [-80, 30, 1], W: [90, 60], g: 0, al: 6, ex: 1 }],
      [3, { r: [0, 0, 1.6], t: [-26, 0, 0], h: [0, -36], R: [86, 20, 1], L: [-86, 20, 1], W: [96, 50], g: 0, al: 5, ex: 1 }],
    ]),
    /* the lamp on the end of the staff goes round on its chain */
    thSwing: at4([
      [1, { r: [-1, 0, 0], t: [-8, 0, 60], y: 24, h: [-10, 0], R: [120, 30, 0.9], L: [-30, 0, 0.7], W: [160, 30], a: [-2, 1.5, 0, 0], b: [2, -1.4, 0, 0] }],
      [2, { r: [2, 0, -0.6], t: [16, 0, -8], y: -6, R: [16, 6, 1], L: [-120, -10, 0.8], W: [6, 0], a: [3, 1.5, 0, 0], b: [-1, -1.4, 0, 30], ex: 1 }],
      [3, { r: [2.4, 0, -0.8], t: [18, 0, -66], y: -24, R: [-50, 0, 0.96], L: [-130, -10, 0.8], W: [-110, 4], a: [3, 1.5, 0, 0], b: [-1, -1.4, 0, 34], ex: 1 }],
    ]),
    thDrift: onceA(0.36, [0, { t: [-10, 0, 0], al: 2 }], [0.5, { t: [-20, 10, 0], h: [0, 10], R: [50, 20, 0.9], L: [-70, 20, 0.9], a: [3, 1.2, 2, 20], b: [4, -1.2, 3, 20], al: 5 }], [1, { al: 1 }]),
    thHush: swayA(1.4, { t: [14, 6, 0], h: [6, 10], L: [6, 30, 0.5] }, { t: [16, -6, 0], h: [-6, 12] }),
    thRockL: swayA(2.4, { r: [0, 0.8, 0.2], t: [18, 8, 10], h: [10, 22], R: [30, -20, 0.6], L: [-40, -30, 0.6], W: [-74, 24], g: 1, go: 8 }, { r: [0, -0.8, 0.2], t: [18, -8, -10], h: [-10, 22], W: [-74, 14] }),
    thCry: onceA(
      0.9,
      [0, { t: [30, 0, 0], h: [0, 24], R: [30, 0, 0.6], L: [-30, 0, 0.6] }],
      [0.3, { r: [0, 0, 1.4], t: [-24, 0, 0], h: [0, -34], R: [70, 40, 1], L: [-70, 40, 1], W: [60, 86], al: 5, ex: 1 }, 1],
      [1, { r: [0, 0, 1.2], t: [-20, 0, 0], h: [0, -30], R: [74, 34, 1], L: [-74, 34, 1], W: [64, 80], al: 4, ex: 1 }],
    ),
    /* hands over the lamp: too bright */
    thDazed: swayA(1.1, { r: [-1, 0.8, -3], t: [30, 12, 10], h: [-20, 24], R: [-10, 40, 0.5], L: [10, 44, 0.5], W: [100, 10], g: 0, a: [-2, 1.8, 0, 0], b: [2, -1.8, 0, 0], ex: 2 }, { r: [-1, -0.8, -3.4], t: [34, -12, -10], h: [16, 28] }),
    thKnee: swayA(2.2, { r: [-1, 0, -7], t: [34, 0, 0], h: [0, 24], R: [30, -40, 0.7], L: [-20, -30, 0.6], W: [80, 10], a: [-5, 1.6, 0, 84], b: [-4, -1.6, 0, 84], ex: 2 }, { t: [38, 0, 0], h: [0, 28] }),
    thLull: swayA(2.4, { r: [-2, 0.8, -7], t: [10, 8, 0], h: [8, 16], R: [14, -30, 0.6], L: [-14, -34, 0.6], W: [100, 0], a: [3, 2, 0, 0], b: [2, -2.4, 0, 0], ex: 4 }, { r: [-2, -0.8, -7], t: [10, -8, 0], h: [-8, 16] }),
  },
  mv: {
    sow: X('Wandering Wicks', 'proj', { an: 'thSow', n: 4, spread: 110, sp: 88, home: 1, rad: 7, w: 0.6, r: 0.5, d: 0.6, life: 2.3, big: 0, kb: 70 }),
    sow2: X('Wandering Wicks', 'proj', { an: 'thSow', n: 3, spread: 70, sp: 112, home: 1, rad: 7, w: 0.34, r: 0.5, d: 0.6, life: 2, big: 0, kb: 70 }),
    all: X('Wandering Wicks', 'proj', { an: 'thWail', n: 12, spread: 360, sp: 104, home: 1, rad: 7, w: 0.7, r: 0.6, d: 0.6, life: 2.2, big: 0 }),
    rock: X('Little Ones', 'summon', { an: 'thRock', w: 1.15, r: 0.4, foe: 'puppet', n: 2, cap: 3, d: 0, frag: 4, ok: e => minions(e) < 2 }),
    rock3: X('Little Ones', 'summon', { an: 'thRock', w: 1, r: 0.4, foe: 'puppet', n: 3, cap: 4, d: 0, frag: 4, ok: e => minions(e) < 2 }),
    shoo: X('Shoo', 'circle', { an: 'thShoo', rg: 50, w: 0.42, r: 0.5, kb: 300, d: 0.8 }),
    poke: X('Mind Your Manners', 'line', { an: 'thPoke', rg: 62, wd: 16, w: 0.44, r: 0.3, d: 0.8, st: 90, big: 0, kb: 60 }),
    poke2: X('Mind Your Manners', 'line', { an: 'thPoke', rg: 62, wd: 16, w: 0.28, r: 0.4, d: 0.8, st: 110, big: 0, kb: 120 }),
    swing: X('Long Wick', 'arc', { an: 'thSwing', rg: 70, a: 210, w: 0.6, r: 0.6, d: 1.3, kb: 200, st: 60, dl: [0.25, 0.25] }),
    snuff: X('Lights Out', 'zone', { an: 'thSnuff', rg: 50, dur: 5, d: 0.35, at: 1, w: 0.7, r: 0.5 }),
    wail: X('Lullaby', 'ring', { an: 'thWail', n: 2, sp: 125, rg: 175, gap: 0.8, w: 0.8, r: 0.7, d: 1 }),
    fire: X('House Fire', 'ring', { an: 'thWail', n: 4, sp: 135, rg: 185, gap: 0.55, w: 0.75, r: 0.8, el: 'kiln', d: 1 }),
    away: X('Elsewhere', 'blink', { an: 'thSnuff', w: 0.36, r: 0.2, rg: 240, away: 1, d: 0 }),
    behind: X('Behind You, Dear', 'blink', { an: 'thSnuff', w: 0.42, r: 0.5, rg: 260, d: 1.2 }),
  },
  ans: [['blink', 0.2], ['shoo', 0.2]],
  shot: [['blink', 0.3]],
  riposte: ['shoo'],
  mash: ['shoo', 'away'],
  mashN: 5,
  wake: ['shoo', 'away'],
  bark: {
    taunt: ['Hush, hush, hush.', 'Say hello to the nice stranger, dears.', 'You look tired. Lie down.'],
    stag: ['Too bright! Too BRIGHT!', 'Who left the light on?'],
    hurt: ['Not in front of the children!'],
  },
  ph: [
    {
      way: 'kite',
      gap: 124,
      rest: [0.7, 1.4],
      taunt: 'thHush',
      far: ['behind', 'poke'],
      str: [
        [['sow'], 4, 60, 300],
        [['rock'], 5, 60, 300, 10],
        [['poke', 'poke2'], 4, 0, 74],
        [['poke', 'shoo'], 3, 0, 70],
        [['shoo', 'sow2'], 3, 0, 56],
        [['swing'], 3, 0, 90],
      ],
    },
    {
      way: 'kite',
      gap: 120,
      rest: [0.55, 1.15],
      spd: 1.08,
      set: 'lamps',
      look: { hatC: '#4a3a3a', glowEye: '#ffe08a' },
      far: ['behind', 'shoo'],
      str: [
        [['rock3'], 5, 60, 300, 12],
        [['snuff', 'sow'], 4, 50, 300, 7],
        [['away', 'sow', 'sow2'], 3, 0, 110, 5],
        [['poke', 'poke2', 'swing'], 4, 0, 74],
        [['behind', 'swing'], 3, 80, 300, 6],
        [['wail'], 2, 0, 160, 9],
      ],
    },
    {
      way: 'drift',
      gap: 96,
      rest: [0.4, 0.9],
      spd: 1.2,
      set: 'lamps',
      look: { hatC: '#ff7b2e', glowEye: '#ff5d2e', topC: '#5a2f26', cape: '#8a3a22' },
      far: ['behind', 'shoo'],
      str: [
        [['fire'], 4, 0, 190, 7],
        [['away', 'all'], 4, 0, 300, 7],
        [['behind', 'swing', 'shoo'], 4, 70, 300, 4],
        [['poke', 'poke2', 'shoo', 'sow2'], 4, 0, 74],
        [['snuff', 'behind'], 3, 60, 300, 6],
        [['rock3'], 2, 60, 300, 16],
      ],
    },
  ],
});

/* ---------- the harbour: a crate on the end of the crane ---------- */
const crateArt = () =>
  pic('set|crate', 34, 34, 4, B => {
    B.rect(-13, -18, 26, 18, '#a87848').rect(-13, -27, 26, 9, '#d6a96e');
    B.rect(8, -18, 5, 18, '#8a5f38');
    for (const y of [-14, -9.5, -5]) B.rect(-13, y, 26, 0.7, '#7d5735');
    B.line('#8f6239', 3, -10, -2, 10, -16).line('#c08d57', 1.4, -10.5, -2.4, 9.5, -16.4);
    B.rect(-13, -18, 3, 18, '#c08d57').rect(10, -18, 3, 18, '#7d5735').rect(-13, -18.6, 26, 1.8, '#e6c08a').rect(-13, -2.6, 26, 2.6, '#8f6239');
    B.rect(-13, -24, 26, 0.7, '#b88a55').rect(-13, -21, 26, 0.7, '#b88a55');
    // the harbour's own stamp
    B.disc(-3, -9, 3.6, '#7a2e3a').disc(-3, -9, 2.3, '#a87848').rect(-3.6, -12, 1.2, 6, '#7a2e3a');
    // rope sling
    B.line('#e8d3a0', 1.6, -11, -26, 0, -31, 11, -26);
  });
const smash = (q, n = 26) => {
  burst(q.x, q.y, 14 + q.z, ['#8f6239', '#c08d57', '#e6c08a', '#7d5735'], n, 210, { s: 2.6 });
  VFX.dust(q.x, q.y, 8, 90);
  Snd.play('plant');
  Snd.play('stone');
};
const rope = (g, x, y, z, top) => {
  g.fillStyle = '#1b1330';
  g.fillRect(x - 1, y - z - top, 2.5, top);
  g.fillStyle = '#e8d3a0';
  g.fillRect(x - 0.5, y - z - top, 1.5, top);
};
SETS.cargo = {
  enter(s) {
    s.n = 2.2;
  },
  /* the crane swings a load through wherever you are standing: through her too, if she is in the way */
  step(s, dt, e) {
    if ((s.n -= dt) > 0) return;
    s.n = e.ph > 1 ? 5 : 6.6;
    const p = R.p,
      a = rnd.pick([0, Math.PI]) + rnd.r(-0.5, 0.5),
      L = 170,
      x = clamp(p.x, e.hx - 90, e.hx + 90),
      y = clamp(p.y, e.hy - 70, e.hy + 70),
      c = Math.cos(a),
      q = Math.sin(a);
    lane(e, x - c * L, y - q * L * 0.83, a, L * 2, 34, { delay: 1.15, dur: 1.15, fill: 'along', el: EL.steel });
    Snd.play('roar', 0.3);
    later(1.0, () => {
      if (R.set !== s || e.felled) return;
      Snd.play('wind');
      mkThing({
        what: 'cargo',
        x: x - c * L,
        y: y - q * L * 0.83,
        z: 90,
        rad: 14,
        hp: 1.6,
        mat: 'blunt',
        shade: 15,
        u: -1,
        cut: new Set(),
        draw(g, X, Y, w) {
          rope(g, X, Y, 28, 240);
          putPic(g, crateArt(), X, Y);
        },
        step(w, dq) {
          w.u += dq * 1.55;
          const k = Math.sin((clamp(w.u, -1, 1) * Math.PI) / 2);
          w.x = x + c * L * k;
          w.y = y + q * L * 0.83 * k;
          w.z = k * k * 92;
          if (w.u >= 1) return (w.gone = true);
          if (w.z > 24) return;
          for (const v of [p, e, ...R.ents.filter(o => o.kind === 'crew' || o.kind === 'foe')]) {
            if (v.dead || w.cut.has(v) || v.z > 22 || dist(v, w) > 15 + v.rad) continue;
            w.cut.add(v);
            if (v === e) {
              // her own crane
              v.hp = Math.max(1, v.hp - v.max * 0.03);
              num(v.x, v.y, 50, 'Own cargo!', '#ffe08a', 1);
              Snd.play('big');
              hitstop(0.1);
              shake(8);
              setStagger(v, 2.4);
              v.vx = c * 260;
              v.vy = q * 200;
              smash(w);
              w.gone = true;
            } else strike(e, v, { an: 'x', k: 'arc', d: 1.4, kb: 330, big: 1, po: 1, el: 'steel', nopar: 1 }, w.x - c * 20, w.y - q * 16);
          }
        },
        hit(w) {
          if (w.hp > 0) return;
          smash(w, 34);
          w.gone = true;
          num(w.x, w.y, 40, 'Smashed!', '#ffe08a', 1);
          dropLoot(w.x, w.y, 2);
        },
      });
    });
  },
};

/* ---------- the glade: four lamps, and she cannot bear them all alight ---------- */
const lampArt = lit =>
  pic('set|lamp' + (lit ? 1 : 0), 26, 50, 4, B => {
    B.disc(0, -0.5, 6, '#4a4660', 2.6).disc(0, -1.6, 4.6, '#6a6680', 2);
    B.rect(-1.3, -32, 2.6, 31, '#3a3348').rect(-1.3, -32, 1, 31, '#5d5672');
    B.rect(-2.4, -14, 4.8, 1.8, '#6a6680').rect(-2.4, -27, 4.8, 1.8, '#6a6680');
    B.poly('#3a3348', -6.5, -32, 6.5, -32, 5, -29.6, -5, -29.6);
    B.poly(lit ? '#ffb13b' : '#2c2a44', -5, -32, 5, -32, 6.4, -42, -6.4, -42);
    if (lit) B.poly('#ffe08a', -3.2, -32.6, 3.2, -32.6, 4.2, -41, -4.2, -41).disc(0, -36, 2, '#fffbe0', 3.4);
    else B.poly('#454166', -3.6, -33, -0.6, -33, -1, -41, -4.6, -41);
    B.rect(-5.7, -42, 1, 10, '#241f38').rect(4.7, -42, 1, 10, '#241f38').rect(-0.5, -42, 1, 10, '#241f38');
    B.poly('#3a3348', -7.4, -42, 7.4, -42, 2.4, -46.4, -2.4, -46.4).disc(0, -47, 1.4, '#6a6680');
    B.poly('#5d5672', -7.4, -42, -1, -42, -1, -46.4, -2.4, -46.4);
  });
const wick = (g, x, y, z, now) => {
  // a flame that is never still
  const s = Math.sin(now * 13 + x) * 1.1;
  VFX.lens(g, x, y - z + 3, x + s, y - z - 7 - Math.sin(now * 9 + y) * 1.4, 4.6, '#ff9a3c', 1, 0.3);
  VFX.lens(g, x, y - z + 2.4, x + s * 0.6, y - z - 3, 2.6, '#fff3b0', 1, 0.3);
};
SETS.lamps = {
  light: [0.4, 0.38, 0.6],
  enter(s, e) {
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + Math.PI / 4,
        o = freeSpot(R.z, e.hx + Math.cos(a) * 104, e.hy + Math.sin(a) * 74);
      mkThing({
        what: 'lamp',
        x: o.x,
        y: o.y,
        rad: 7,
        hp: 1e9,
        mat: 'clang',
        shade: 6,
        ours: true,
        lit: 0,
        glow: 0,
        draw(g, X, Y, q, now) {
          putPic(g, lampArt(q.lit), X, Y);
          if (q.lit) wick(g, X, Y, 36, now);
        },
        hit(q) {
          if (q.lit || s.daz > R.t) return;
          q.lit = 1;
          q.glow = 96;
          Snd.play('light');
          VFX.add({ k: 'pop', x: q.x, y: q.y, z: 36, r: 34, dur: 0.3, c: '#ffe08a' });
          burst(q.x, q.y, 36, ['#ffe08a', '#fff'], 16, 80, { g: -30, gl: 1 });
          const n = things('lamp').filter(w => w.lit).length;
          num(q.x, q.y, 54, n < 4 ? n + ' of 4' : 'Let there be light!', '#ffe08a', 1);
          if (n < 4) return;
          s.daz = R.t + 3.8;
          flash(0.8, '#ffe9a8');
          shake(7);
          Snd.play('big');
          for (const w of things('lamp')) VFX.add({ k: 'ring', x: w.x, y: w.y, r: 80, dur: 0.5, c: '#ffe08a' });
          e.st = 'idle';
          setStagger(e, 3.6);
        },
      });
    }
    toast('Strike the four lamps: she cannot bear them all alight.');
  },
  step(s) {
    if (s.daz && R.t > s.daz) {
      s.daz = 0;
      for (const q of things('lamp')) SETS.lamps.out(q);
      Snd.play('hush');
    }
  },
  out(q) {
    q.lit = q.glow = 0;
    burst(q.x, q.y, 40, ['#6a6680', '#cfc8e0'], 8, 26, { g: -40, l: 0.8 });
  },
};
DUEL.thrush.mv.snuff.on = e => {
  // a lamp near her goes out with it
  const q = things('lamp')
    .filter(w => w.lit)
    .sort((a, b) => dist(a, e) - dist(b, e))[0];
  if (q && !(R.set.daz > R.t)) SETS.lamps.out(q);
};

/* ---------- Hob Brask ----------
   A furnace on legs. Walks straight at you, trades blow for blow, and gets hotter the longer it goes on. */
duel('brask', {
  k: 'heavy',
  stance: { r: [-0.6, 0, -1], t: [-3, 0, 18], y: 12, h: [-8, 0], R: [44, -14, 0.5], L: [-96, -46, 0.62], W: [168, 38], g: 0, a: [-3, 2.9, 0, 0], b: [3, -2.7, 0, 0] },
  rel: { r: [0, 0, -0.6], t: [2, 0, 6], R: [50, -16, 0.5], L: [-90, -50, 0.6], W: [166, 40], g: 0, a: [-1, 2.9, 0, 0], b: [1, -2.9, 0, 0] },
  ready(p, t, id) {
    // the hammer bounces on his shoulder, the jaw works
    const s = Math.abs(Math.sin(t * 2.2 + id));
    p[2] += s * 0.35;
    p[11] += s * 0.06;
    p[5] += Math.sin(t * 1.1 + id) * 3;
    p[8] += Math.sin(t * 7 + id) * 1.4;
  },
  gait: { lift: 1.1, wide: 1.7, bob: 2.3, sway: 2.6, arms: 0.3, lean: 3 },
  guard: { r: [-1, 0, -2.2], t: [14, 0, 10], h: [0, 10], R: [40, 6, 0.7], W: [-80, 10], g: 1, go: 7, a: [-3.4, 2.8, 0, 0], b: [3, -2.6, 0, 0] },
  wait: 'brWork',
  greet: 'brWipe',
  roar: 'brRoar',
  stag: 'brReel',
  knee: 'brKnee',
  cry: 'crash',
  slow: 1,
  push: 1,
  tip: 'He never backs off. Hit him after the third blow, not before.',
  foot(e) {
    if (dist(e, R.p) < 220) shake(1.3);
    if (e.hot) puddle(e, e.x, e.y + 2, 9, 1.8, { m: { k: 'zone', d: 0.22, kb: 10, el: 'kiln' } });
  },
  /* red hot, he shrugs off half of everything: something has to cool him down */
  shell(v) {
    if (!v.hot) return 1;
    if (R.t > (v.hotN || 0)) {
      v.hotN = R.t + 3;
      num(v.x, v.y, 62, 'Red hot!', '#ffb347');
    }
    return 0.5;
  },
  tick(e, t, d, dt) {
    if (e.ph > 0 && !e.hot && R.t > (e.coolT || 0)) heatUp(e, 1);
    if (e.hot && often(16, dt)) part(e.x + rnd.r(-12, 12), e.y, rnd.r(6, 46), { k: 3, vz: rnd.r(20, 60), vx: rnd.r(-14, 14), c: rnd.pick(['#ffb347', '#ffe08a', '#e4472e']), l: rnd.r(0.3, 0.7), s: 2, gl: 1 });
  },
  anim: {
    /* tap, tap, and the whole shift comes down */
    brBell: at4([
      [0.28, { r: [0, 0, -2], t: [28, 0, 20], R: [40, -40, 0.9], W: [20, -34], ...H2, ...FEET.wide }],
      [0.46, { r: [0, 0, -1], t: [12, 0, 30], R: [60, -6, 0.8], W: [60, 24], ...H2, ...FEET.wide }],
      [0.62, { r: [0, 0, -2], t: [28, 0, 20], R: [40, -40, 0.9], W: [20, -34], ...H2, ...FEET.wide }],
      [1, { r: [-1, 0, 1], t: [-26, 0, 10], h: [0, -12], R: [8, 82, 0.92], W: [176, 16], ...H2, a: [-4, 2.6, 0, 30], b: [3, -2.4, 2, 0], al: 3, ex: 1 }],
      [2, { r: [2, 0, -6], t: [50, 0, 0], R: [0, -20, 0.98], W: [0, -24], ...H2, a: [5, 3, 0, 0], b: [-1.6, -3, 0, 30], ex: 1 }],
      [3, { r: [2, 0, -6.4], t: [54, 0, 0], R: [0, -30, 0.96], W: [0, -28], ...H2, a: [5, 3, 0, 0], b: [-1.6, -3, 0, 34], ex: 1 }],
      [3.6, { r: [-1, 0, -4], t: [24, 0, 20], R: [30, -40, 0.8], W: [30, -20], ...H2, ...FEET.wide }],
    ]),
    brSide: at4([
      [1, { r: [-2, 0, -2.6], t: [8, 0, 86], y: 46, R: [112, -10, 0.9], W: [178, -6], ...H2, ...FEET.back }],
      [2, { r: [3, 0, -2.8], t: [18, -6, -4], y: -14, R: [14, -8, 1], W: [10, -4], ...H2, ...FEET.right, ex: 1 }],
      [3, { r: [4, 0, -3], t: [20, -14, -96], y: -46, R: [-66, 0, 0.96], W: [-120, 6], ...H2, ...FEET.right, ex: 1 }],
    ]),
    brOther: at4([
      [1, { r: [3, 0, -3.4], t: [22, -12, -96], y: -46, R: [-70, -10, 0.9], W: [-160, 0], ...H2, ...FEET.right }],
      [2, { r: [4, 0, -2.4], t: [10, 6, 6], y: 8, R: [10, 4, 1], W: [0, 4], ...H2, ...FEET.left, ex: 1 }],
      [3, { r: [4.6, 0, -1.6], t: [-6, 10, 92], y: 48, R: [118, 24, 0.98], W: [140, 30], ...H2, ...FEET.left, ex: 1 }],
    ]),
    /* get off the floor */
    brBelly: at4([
      [1, { r: [-3, 0, -1.6], t: [18, 0, 0], R: [96, -30, 0.8], W: [150, -30], L: [-96, -20, 0.8], g: 0, ...FEET.back }],
      [2, { r: [7, 0, -0.6], t: [-26, 0, 0], h: [0, 12], R: [120, -20, 0.9], W: [160, -20], L: [-120, -20, 0.9], g: 0, ...FEET.left, ex: 1 }],
      [3, { r: [6, 0, -1], t: [-18, 0, 0], h: [0, 8], R: [110, -30, 0.9], W: [160, -20], L: [-110, -30, 0.9], g: 0, ...FEET.left, ex: 4 }],
    ]),
    /* a shovelful of slag, over the shoulder */
    brToss: at4([
      [1, { r: [0, 0, -6], t: [46, 0, 60], y: 20, R: [90, -50, 0.96], W: [150, -34], ...H2, ...FEET.back }],
      [2, { r: [2, 0, 0], t: [-4, 0, -10], R: [6, 30, 1], W: [0, 40], ...H2, ...FEET.right, ex: 1 }],
      [3, { r: [2, 0, 1], t: [-26, 0, -40], h: [0, -10], R: [-20, 80, 1], W: [-160, 50], ...H2, ...FEET.right }],
    ]),
    /* one arm at the tap, one finger at you */
    brTap: at4([
      [1, { r: [0, 0, 0], t: [-4, 0, 56], h: [-30, 0], R: [120, 60, 0.94], W: [150, 50], L: [-40, 10, 1], g: 0, ...FEET.wide, ex: 1 }],
      [2, { r: [0, 2, -4], t: [20, 24, 40], h: [-24, 0], R: [100, -40, 0.98], W: [90, -34], L: [-50, 6, 1], g: 0, ...FEET.wide, ex: 1 }],
      [3, { r: [0, 2, -4.4], t: [24, 26, 40], h: [-24, 0], R: [100, -46, 0.98], W: [90, -38], L: [-50, 6, 1], g: 0, ...FEET.wide, ex: 1 }],
    ]),
    /* the valve opens and it all comes out */
    brVent: at4([
      [1, { r: [0, 0, -4], t: [38, 0, 0], h: [0, 20], R: [30, -20, 0.5], L: [-30, -20, 0.5], W: [60, 60], g: 0, ...FEET.wide, ex: 3 }],
      [2, { r: [0, 0, 1.6], t: [-28, 0, 0], h: [0, -34], R: [96, 10, 1], L: [-96, 10, 1], W: [100, 50], g: 0, ...FEET.wide, al: 1, ex: 1 }],
      [3, { r: [0, 0, 1], t: [-20, 0, 0], h: [0, -26], R: [100, -10, 1], L: [-100, -10, 1], W: [110, 40], g: 0, ...FEET.wide, ex: 1 }],
    ]),
    /* forging: down, up, down, up, and a step with every one of them */
    brOver: at4(
      [
        [1, { r: [-1, 0, 0], t: [-22, 0, 12], h: [0, -8], R: [12, 80, 0.92], W: [170, 20], ...H2, ...FEET.back, ex: 1 }],
        [2, { r: [3, 0, -4], t: [40, 0, 0], R: [0, -16, 1], W: [0, -20], ...H2, ...FEET.right, ex: 1 }],
        [2.25, { r: [3, 0, -4], t: [42, 0, 0], R: [0, -20, 1], W: [0, -22], ...H2, ...FEET.right, ex: 1 }],
        [2.7, { r: [0, 0, -0.4], t: [-16, 0, 12], R: [12, 78, 0.92], W: [170, 26], ...H2, a: [2, 2.6, 2, 0], b: [2, -2.4, 0, 20], ex: 1 }],
        [3, { r: [3, 0, -4], t: [40, 0, 0], R: [0, -16, 1], W: [0, -20], ...H2, ...FEET.left, ex: 1 }],
      ],
      { cyc: 1 },
    ),
    brWork: {
      d: 0.9,
      loop: 1,
      k: [
        [0, { t: [26, 0, 20], h: [0, 14], R: [14, -36, 0.9], L: [-10, -30, 0.8], W: [10, -16], g: 0 }],
        [0.45, { t: [6, 0, 34], h: [0, 6], R: [40, 60, 0.8], L: [-10, -30, 0.8], W: [140, 60], g: 0 }],
        [0.62, { t: [28, 0, 16], h: [0, 16], R: [10, -34, 0.94], L: [-10, -30, 0.8], W: [10, -16], g: 0, ex: 3 }, 1],
        [1, { t: [26, 0, 20], h: [0, 14], R: [14, -36, 0.9], L: [-10, -30, 0.8], W: [10, -16], g: 0 }],
      ],
    },
    brWipe: {
      d: 1.6,
      loop: 1,
      k: [
        [0, { t: [4, 0, 0], h: [0, 0], L: [-40, 10, 0.5] }],
        [0.3, { t: [-6, 0, 0], h: [14, -8], L: [4, 56, 0.46] }],
        [0.55, { t: [-6, 0, 0], h: [-14, -8], L: [-30, 60, 0.5], ex: 3 }],
        [0.75, { t: [4, 0, -10], h: [0, 0], L: [-60, -30, 1] }, 1],
        [1, { t: [4, 0, 0], h: [0, 0], L: [-40, 10, 0.5] }],
      ],
    },
    brRoar: onceA(
      1,
      [0, { r: [0, 0, 0], t: [4, 0, 0], L: [-6, 84, 1], R: [60, -30, 0.7], W: [150, 40], g: 0, ...FEET.wide }],
      [0.3, { r: [0, 0, -2], t: [14, 0, -14], h: [0, -16], L: [-6, 30, 0.6], R: [70, -30, 0.8], W: [150, 40], g: 0, ex: 1 }, 1],
      [1, { r: [0, 0, 0.6], t: [-18, 0, 0], h: [0, -30], L: [-80, 20, 1], R: [70, 40, 1], W: [90, 84], g: 0, ex: 1 }],
    ),
    brReel: swayA(1.3, { r: [0, 1, -3], t: [34, 10, 0], h: [-14, 20], R: [10, -20, 0.8], L: [-10, -10, 0.7], W: [0, -86], g: 1, go: 3, ...FEET.wide, ex: 2 }, { r: [0, -1, -3.6], t: [38, -10, 0], h: [14, 26] }),
    brKnee: swayA(1.8, { r: [0, 0, -7.2], t: [28, 0, 0], h: [0, 20], R: [16, 10, 0.7], L: [-30, -50, 0.8], W: [0, -88], g: 0, ...FEET.knee, ex: 2 }, { t: [36, 0, 0], h: [0, 28] }),
    brRest: swayA(2.4, { r: [-3, 0, -5.4], t: [16, 0, 0], h: [0, 8], R: [30, -50, 0.8], L: [-30, -50, 0.8], W: [100, -20], g: 0, ...FEET.sit, ex: 4 }, { t: [20, 0, 0], h: [0, 14] }),
  },
  mv: {
    bell: X('Shift Bell', 'circle', { an: 'brBell', rg: 52, off: 38, w: 1.05, r: 0.9, d: 1.8, quake: 1, hard: 1, kb: 220, rc: 92 }),
    side: X('Side Work', 'arc', { an: 'brSide', rg: 72, a: 190, w: 0.62, r: 0.6, d: 1.3, st: 80, dl: [0.2, 0.25] }),
    other: X('Side Work', 'arc', { an: 'brOther', rg: 72, a: 190, w: 0.42, r: 0.7, d: 1.3, st: 110, dl: [0.2, 0.22] }),
    belly: X('Off the Floor', 'arc', { an: 'brBelly', rg: 40, a: 170, w: 0.32, r: 0.6, d: 0.7, st: 180, kb: 330, hard: 1 }),
    toss: X('Slag Toss', 'rain', {
      an: 'brToss',
      n: 4,
      rad: 20,
      area: 66,
      w: 0.62,
      r: 0.5,
      delay: 0.95,
      shp: 'slag',
      bs: 6,
      d: 0.9,
      leave: (e, x, y) => puddle(e, x, y, 17, 3.2),
    }),
    tap: X('Tapped Furnace', 'do', {
      an: 'brTap',
      w: 0.7,
      r: 0.7,
      d: 1,
      fn(e) {
        for (const k of [-1, 0, 1]) lane(e, e.x, e.y, e.aim + k * 0.5, 210, 24, { delay: 0.55 + Math.abs(k) * 0.14, dur: 2.3, fill: 'along' });
        VFX.dust(e.x, e.y, 6, 80);
        Snd.play('fire');
        shake(5);
      },
    }),
    vent: X('Steam Off', 'circle', { an: 'brVent', rg: 74, w: 0.66, r: 0.7, d: 0.9, kb: 340, hard: 1, on: e => steamAt(e.x, e.y, 20) }),
    over: X('Overtime', 'circle', { an: 'brOver', rg: 40, off: 36, w: 0.7, r: 1.3, d: 0.95, kb: 90, mt: [5, 0.44], run: 74, trk: 2.4, crack: 38, hard: 1, rc: 100 }),
  },
  ans: [['guard', 0.18], ['belly', 0.16]],
  shot: [['guard', 0.3]],
  blk: 2,
  riposte: ['belly', 'side'],
  mash: ['belly'],
  mashN: 5,
  wake: ['vent'],
  bark: {
    taunt: ['Break is over.', 'I have shovelled hotter than you.', 'You are standing in the way of quota.'],
    stag: ['Hhh... hot...', 'Who... turned the... wheel...'],
    hurt: ['That was my good knee!'],
  },
  ph: [
    {
      way: 'march',
      gap: 58,
      rest: [0.5, 1.1],
      taunt: 'brWipe',
      far: ['toss', 'side'],
      str: [
        [['side', 'other'], 5, 0, 92],
        [['bell'], 4, 0, 100, 3],
        [['belly', 'side'], 3, 0, 58],
        [['toss'], 3, 90, 300, 5],
        [['side', 'other', 'bell'], 3, 0, 92, 6],
      ],
    },
    {
      way: 'march',
      gap: 56,
      rest: [0.45, 1],
      spd: 1.1,
      set: 'forge',
      taunt: 'brWipe',
      far: ['tap', 'toss'],
      str: [
        [['tap'], 4, 50, 300, 7],
        [['side', 'other', 'belly'], 5, 0, 92],
        [['bell', 'other'], 4, 0, 100, 3],
        [['toss', 'side'], 3, 70, 300, 6],
        [['vent'], 2, 0, 66, 8],
      ],
    },
    {
      way: 'march',
      gap: 50,
      rest: [0.35, 0.8],
      spd: 1.24,
      set: 'forge',
      look: { hat: 'none', outfit: 'bare', glowEye: '#ffb347' },
      far: ['over'],
      str: [
        [['over'], 5, 0, 150, 6],
        [['tap', 'bell'], 4, 40, 300, 7],
        [['side', 'other', 'side', 'bell'], 4, 0, 92, 4],
        [['belly', 'over'], 3, 0, 58, 6],
        [['vent', 'toss'], 3, 0, 80, 8],
      ],
    },
  ],
});
/** Brask glows, or stops. */
function heatUp(e, on) {
  if (!!e.hot === !!on) return;
  e.hot = on;
  dress(e, on ? { skin: '#e2703a', wpn: Object.assign({}, e.look.wpn, { c: '#ffb347' }) } : { skin: BOSS.brask.look.skin, wpn: BOSS.brask.look.wpn });
  if (on) {
    Snd.play('fire');
    VFX.add({ k: 'pop', x: e.x, y: e.y, z: 24, r: 40, dur: 0.3, c: '#ffb347' });
  }
}
const steamAt = (x, y, n = 14) => {
  for (let i = 0; i < n; i++) {
    const a = rnd() * TAU,
      v = rnd.r(20, 110);
    part(x, y, rnd.r(4, 30), { k: 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7, vz: rnd.r(10, 60), c: '#eef0f4', l: rnd.r(0.5, 1.1), s: rnd.r(5, 9), dr: 3 });
  }
  Snd.play('steam');
};

/* ---------- Quince the Grafted ----------
   Never quite still, like something in a wind. Fights at the end of a long arm, and lets the garden do the standing. */
duel('quince', {
  k: 'whip',
  stance: { r: [0, 1, 0.2], t: [-2, 10, 16], y: 14, h: [-14, 4], R: [70, -20, 0.84], L: [-70, 10, 0.7], W: [80, -30], a: [-1.6, 1.4, 0, 0], b: [2, -1.5, 0, 18] },
  rel: { r: [0, 0.8, 0.4], t: [0, 8, 6], h: [-10, 4], R: [64, -50, 0.86], L: [-60, -30, 0.7], W: [80, -40], a: [-0.6, 1.5, 0, 0], b: [0.8, -1.5, 0, 14] },
  ready(p, t, id) {
    const s = Math.sin(t * 1.7 + id);
    p[1] += s * 1.3;
    p[5] += s * 9;
    p[33] += s * 3;
    p[7] -= s * 9;
    p[11] += Math.sin(t * 1.7 + id - 0.8) * 0.12;
    p[15] += Math.sin(t * 1.7 + id - 1.4) * 0.16;
    p[34] += Math.abs(s) * 0.5;
  },
  gait: { lift: 0.8, sway: 3.4, bob: 1.4, arms: 1.6, lean: 0, nod: 1.6 },
  guard: { r: [-1, 0, -1], t: [10, -8, 0], h: [0, 10], R: [20, 20, 0.6], L: [-20, 10, 0.6], W: [-60, 60], a: [-2.4, 1.6, 0, 0], b: [2.2, -1.6, 0, 0] },
  wait: 'quNap',
  greet: 'quTilt',
  roar: 'quOpen',
  stag: 'quWilt',
  knee: 'quKnee',
  hop: 'quLeaf',
  cry: 'plant',
  tip: 'She heals when she looks up. Do not let her finish.',
  anim: {
    quLash: at4([
      [1, { r: [-1.6, 0, 0], t: [-12, 12, 50], y: 22, h: [-10, -6], R: [110, 54, 0.96], W: [160, 40], L: [-30, -10, 0.6], a: [-3, 1.8, 0, 0], b: [2.4, -1.6, 0, 10] }],
      [2, { r: [3.4, 0, -1], t: [18, -6, -20], y: -10, R: [16, 10, 1], W: [4, 0], L: [-130, -20, 0.8], a: [6, 1.6, 0, 0], b: [-2.6, -1.6, 0, 44], ex: 1 }],
      [3, { r: [3.6, 0, -1.2], t: [20, -8, -50], y: -16, R: [-34, -20, 0.96], W: [-30, -10], L: [-140, -20, 0.8], a: [6, 1.6, 0, 0], b: [-2.6, -1.6, 0, 48] }],
    ]),
    quBack: at4([
      [1, { r: [2, 0, -1.4], t: [14, -10, -70], y: -26, R: [-70, 10, 0.8], W: [-150, 10], L: [-110, -20, 0.7], a: [4, 1.6, 0, 0], b: [-2, -1.6, 0, 26] }],
      [2, { r: [3, 0, -0.6], t: [4, 8, 6], y: 8, R: [16, 14, 1], W: [6, 6], L: [-100, 0, 0.8], a: [1.6, 1.6, 0, 20], b: [6, -1.4, 0, 0], ex: 1 }],
      [3, { r: [3, 0, 0], t: [-8, 12, 66], y: 26, R: [104, 30, 1], W: [120, 20], L: [-80, 10, 0.8], a: [1.6, 1.6, 0, 34], b: [6, -1.4, 0, 0] }],
    ]),
    /* round and round with the vine out like a skirt */
    quTwirl: at4(
      [
        [1, { r: [0, 0, -2], t: [6, -10, -60], R: [-60, 10, 0.8], W: [-130, 0], L: [-140, 20, 0.8], a: [2, 1.6, 0, 20], b: [-2, -1.6, 0, 20] }],
        [2, { r: [0, 0, 0.4], t: [-4, 14, 0], R: [90, 14, 1], W: [90, 4], L: [-90, 40, 1], a: [1, 1, 0, 40], b: [-1, -1, 0, 40], sp: 0, ex: 4 }],
        [2.5, { r: [0, 0, 1], t: [-4, 14, 0], R: [90, 14, 1], W: [90, 4], L: [-90, 40, 1], a: [1, 1, 1, 40], b: [-1, -1, 0, 40], sp: 180, al: 1, ex: 4 }],
        [3, { r: [0, 0, 0.4], t: [-4, 14, 0], R: [90, 14, 1], W: [90, 4], L: [-90, 40, 1], a: [1, 1, 0, 40], b: [-1, -1, 0, 40], sp: 360, ex: 4 }],
        [4, { sp: 360 }],
      ],
      { cyc: 1 },
    ),
    /* along the ground, round the ankle, and home */
    quSnare: at4([
      [1, { r: [-1, 0, -4], t: [30, 10, 60], y: 20, R: [110, -40, 0.96], W: [150, -30], L: [-20, 0, 0.7], ...FEET.back }],
      [2, { r: [3, 0, -4], t: [36, 0, -20], R: [10, -26, 1], W: [0, -10], L: [-120, 0, 0.8], a: [7, 1.8, 0, 0], b: [-3, -1.8, 0, 50], ex: 1 }],
      [3, { r: [-3, 0, -2.6], t: [-20, 0, 50], y: 26, R: [110, 0, 0.6], W: [0, 6], L: [-10, 0, 0.7], a: [-4.6, 2, 0, 0], b: [4, -1.8, 0, -14], ex: 1 }],
    ]),
    /* a dancer's bow, and what comes up where the hand goes down */
    quBow: at4([
      [1, { r: [0, 0, 1], t: [-14, 0, 0], h: [0, -20], R: [60, 60, 1], W: [90, 60], L: [-60, 60, 1], a: [-1, 1.4, 0, 30], b: [1.4, -1.4, 0, 30], al: 1 }],
      [2, { r: [1, 0, -5], t: [58, 0, 0], h: [0, 14], R: [130, 20, 1], W: [130, 10], L: [0, -40, 1], a: [-6, 1.8, 0, 60], b: [4, -1.8, 0, 0] }],
      [3, { r: [1, 0, -5.4], t: [62, 0, 0], h: [0, 16], R: [140, 20, 1], W: [130, 10], L: [0, -46, 1], a: [-6, 1.8, 0, 60], b: [4, -1.8, 0, 0] }],
    ]),
    quSow: at4([
      [1, { r: [0, 1, 0], t: [6, 10, -40], h: [10, 6], R: [90, -20, 0.8], W: [110, -20], L: [50, -30, 0.7], a: [-1, 1.4, 0, 0], b: [2, -1.4, 0, 24] }],
      [2, { r: [1, 0, 0.6], t: [2, -8, 30], h: [0, -4], R: [100, -10, 0.8], W: [110, -20], L: [-20, 20, 1], a: [-2, 1.4, 0, 30], b: [3, -1.4, 0, 0], ex: 4 }],
      [3, { r: [1, 0, 0.8], t: [-2, -10, 60], h: [0, -8], R: [110, 0, 0.8], W: [110, -20], L: [-90, 30, 1], a: [-2, 1.4, 0, 34], b: [3, -1.4, 0, 0], ex: 4 }],
    ]),
    /* face to the sun, drinking it */
    quBask: at4([
      [1, { r: [0, 0, 1], t: [-26, 0, 0], h: [0, -40], R: [80, 40, 1], W: [90, 60], L: [-80, 40, 1], a: [-0.6, 1.4, 0, 0], b: [0.6, -1.4, 0, 0], ex: 3 }],
      [2, { r: [0, 0, 1.6], t: [-32, 0, 0], h: [0, -44], R: [70, 56, 1], W: [90, 70], L: [-70, 56, 1], a: [-0.6, 1.4, 0, 30], b: [0.6, -1.4, 0, 30], al: 2, ex: 4 }],
      [3, { r: [0, 0, 1.2], t: [-28, 0, 0], h: [0, -40], R: [74, 46, 1], W: [90, 66], L: [-74, 46, 1], ex: 4 }],
    ]),
    /* every blossom at once */
    quShake: at4([
      [0.7, { r: [0, 0, -5], t: [54, 0, 0], h: [0, 40], R: [40, -20, 0.6], L: [-40, -20, 0.6], W: [80, -30], a: [-2, 1.8, 0, 30], b: [2, -1.8, 0, 30] }],
      [1, { r: [0, 0, -6], t: [62, 0, 0], h: [0, 46], R: [30, -10, 0.5], L: [-30, -10, 0.5], W: [80, -30], a: [-2, 1.8, 0, 40], b: [2, -1.8, 0, 40] }],
      [2, { r: [0, 0, 1.6], t: [-24, 0, 0], h: [0, -40], R: [80, 50, 1], L: [-80, 50, 1], W: [80, 70], a: [-1, 1.4, 0, 40], b: [1, -1.4, 0, 40], al: 4, ex: 1 }],
      [3, { r: [0, 0, 1], t: [-16, 0, 0], h: [0, -30], R: [90, 30, 1], L: [-90, 30, 1], W: [90, 50], al: 2, ex: 4 }],
    ]),
    quLeaf: onceA(0.36, [0, { t: [-10, 20, 0], al: 1 }], [0.5, { t: [-20, -26, 0], R: [90, 40, 1], L: [-90, 40, 1], a: [2, 2, 3, 30], b: [4, -2, 5, 20], al: 5, sp: 180 }], [1, { sp: 360, al: 0 }]),
    quNap: swayA(3.2, { r: [0, 1.6, 0], t: [6, 14, 0], h: [10, 20], R: [40, -60, 0.8], L: [-40, -60, 0.8], W: [80, -60], a: [0, 1.2, 0, 0], b: [0, -1.2, 0, 0], ex: 3 }, { r: [0, -1.6, 0.2], t: [6, -14, 0], h: [-10, 20] }),
    quTilt: swayA(1.8, { r: [0, 1, 0], t: [4, 16, 0], h: [-20, 0], L: [-20, 20, 0.4], R: [60, -50, 0.8] }, { t: [6, -10, 0], h: [16, 4], L: [-10, 26, 0.44] }),
    quOpen: onceA(
      1,
      [0, { r: [0, 0, -4], t: [40, 0, 0], h: [0, 30], R: [20, 0, 0.5], L: [-20, 0, 0.5], W: [40, 40] }],
      [0.4, { r: [0, 0, 1.4], t: [-20, 0, 0], h: [0, -30], R: [90, 40, 1], L: [-90, 40, 1], W: [90, 50], al: 2, ex: 1 }, 1],
      [1, { r: [0, 0, 1], t: [-14, 10, 0], h: [0, -20], R: [96, 20, 1], L: [-96, 30, 1], W: [96, 20], ex: 4 }],
    ),
    /* no water, no bones */
    quWilt: swayA(1.8, { r: [0, 1, -4.4], t: [52, 16, 0], h: [10, 44], R: [20, -70, 0.98], L: [-20, -70, 0.98], W: [40, -70], a: [-2, 2, 0, 0], b: [2, -2, 0, 0], ex: 2 }, { r: [0, -1, -5], t: [58, -16, 0], h: [-10, 50] }),
    quKnee: swayA(2.2, { r: [0, 0, -7.2], t: [40, 8, 0], h: [0, 34], R: [30, -60, 0.96], L: [-30, -60, 0.96], W: [60, -50], ...FEET.knees, ex: 2 }, { t: [46, -8, 0], h: [0, 40] }),
    quLap: swayA(2.2, { r: [-3, 0, -7.4], t: [2, 6, 0], h: [6, 4], R: [10, -10, 0.6], L: [-14, -10, 0.6], W: [110, -30], a: [4, 2.4, 0, 0], b: [3, -2.8, 0, 0], ex: 4 }, { t: [2, -8, 0], h: [-8, 0] }),
  },
  mv: {
    lash: X('Long Lash', 'line', { an: 'quLash', rg: 118, wd: 20, w: 0.56, r: 0.45, d: 1, kb: 100, st: 20, crack: 100, dl: [0.2, 0.22] }),
    lash2: X('Long Lash', 'line', { an: 'quLash', rg: 118, wd: 20, w: 0.36, r: 0.5, d: 1, kb: 100, st: 20, crack: 100 }),
    back: X('Backlash', 'arc', { an: 'quBack', rg: 86, a: 180, w: 0.42, r: 0.55, d: 1.1, kb: 170 }),
    twirl: X('Maypole', 'circle', { an: 'quTwirl', rg: 80, w: 0.6, r: 0.8, d: 0.6, big: 0, kb: 120, mt: [4, 0.3], hard: 1 }),
    snare: X('Tendril', 'pull', { an: 'quSnare', rg: 180, w: 0.66, r: 0.5, d: 0.6 }),
    row: X('Bramble Row', 'do', {
      an: 'quBow',
      w: 0.66,
      r: 0.6,
      d: 1,
      fn(e, m, t) {
        const a = t ? angTo(e, t) : e.aim;
        for (let i = 0; i < (e.ph > 1 ? 3 : 2); i++) {
          // each row crosses the last one's way out
          const b = a + (i ? (i % 2 ? 1 : -1) * 1.2 : 0),
            p = t || e;
          lane(e, p.x - Math.cos(b) * 120, p.y - Math.sin(b) * 100, b, 240, 20, { t: -i * 0.34, delay: 0.75, dur: 1.5, fill: 'along', m: { k: 'lane', d: 0.9, kb: 80, el: 'thorn' } });
        }
        Snd.play('plant');
      },
    }),
    roots: X('Rootbound', 'crawl', { an: 'quBow', n: 7, gap: 26, rad: 17, fan: 3, w: 0.6, r: 0.6, d: 1, root: 1 }),
    fall: X('Windfall', 'rain', { an: 'quSow', n: 6, rad: 18, area: 72, w: 0.5, r: 0.4, delay: 0.85, shp: 'apple', bs: 5, d: 0.9 }),
    seeds: X('Thistle Seed', 'proj', { an: 'quSow', n: 5, spread: 70, sp: 130, rad: 6, life: 1.7, w: 0.46, r: 0.4, d: 0.6, big: 0 }),
    bask: X('Compost', 'do', {
      an: 'quBask',
      w: 1.5,
      r: 0.5,
      d: 0,
      frag: 3,
      tele: 0,
      // she mends a little less every time, and never back past where this round began
      ok: e => e.hp < e.max * (e.B.ph[e.ph].hp - 0.08) && (e.mends || 0) < 4,
      fn(e) {
        e.mends = (e.mends || 0) + 1;
        heal(e, Math.min(e.max * (0.06 - e.mends * 0.01), Math.max(0, e.max * e.B.ph[e.ph].hp - e.hp)));
        burst(e.x, e.y, 30, ['#c7f07a', '#ffdf6b'], 24, 60, { g: -60, gl: 1 });
      },
    }),
    bloom: X('Full Bloom', 'proj', { an: 'quShake', n: 16, spread: 360, vol: 3, sp: 96, rad: 6, life: 2.4, w: 0.95, r: 1, d: 0.6, big: 0, hard: 1 }),
  },
  ans: [['hop', 0.24], ['back', 0.12]],
  shot: [['side', 0.35]],
  riposte: ['back', 'lash2'],
  mash: ['twirl'],
  mashN: 6,
  wake: ['twirl'],
  bark: {
    taunt: ['You need cutting back.', 'Hold still, little sucker shoot.', 'Mmm. Good soil, this one.'],
    stag: ['So... dry...', 'Somebody water me...'],
    hurt: ['My bark!'],
  },
  ph: [
    {
      way: 'circle',
      gap: 98,
      rest: [0.6, 1.3],
      taunt: 'quTilt',
      far: ['snare', 'back'],
      str: [
        [['lash', 'lash2'], 5, 30, 130],
        [['lash', 'back'], 4, 0, 126],
        [['row'], 4, 60, 300, 6],
        [['snare', 'back'], 3, 90, 190, 6],
        [['twirl'], 3, 0, 84, 5],
        [['seeds'], 3, 70, 300, 4],
      ],
    },
    {
      way: 'circle',
      gap: 94,
      rest: [0.5, 1.1],
      spd: 1.12,
      set: 'orchard',
      far: ['snare', 'twirl'],
      str: [
        [['bask'], 3, 80, 300, 15],
        [['fall', 'lash'], 4, 40, 300, 6],
        [['lash', 'lash2', 'back'], 5, 0, 130],
        [['roots'], 4, 40, 230, 6],
        [['row', 'snare'], 3, 60, 300, 8],
        [['twirl', 'seeds'], 3, 0, 84, 6],
      ],
    },
    {
      way: 'circle',
      gap: 88,
      rest: [0.35, 0.85],
      spd: 1.24,
      set: 'orchard',
      look: { hat: 'crown', hatC: '#ff9db5', hairC: '#d9587a', topC: '#e08a4a' },
      far: ['snare', 'twirl'],
      str: [
        [['bloom'], 5, 0, 300, 9],
        [['row', 'fall'], 4, 50, 300, 7],
        [['lash', 'back', 'twirl'], 5, 0, 120, 3],
        [['roots', 'lash', 'lash2'], 4, 30, 230, 5],
        [['bask'], 2, 90, 300, 18],
      ],
    },
  ],
});

/* ---------- Duke Ansel Vire ----------
   A fencer, side on, in and out on the tip of his toes. Everything you do quickly he has an answer for. */
duel('vire', {
  k: 'blade',
  stance: { r: [0, 0, -1.2], t: [-3, 0, 46], y: 42, h: [-46, -4], R: [12, -14, 0.86], L: [-136, 24, 0.7], W: [2, 14], a: [3.8, 0.9, 0, 0], b: [-3.4, -1, 0, 12] },
  rel: { r: [0, 0, 0.6], t: [-6, 0, 10], h: [-10, -8], R: [70, -60, 0.9], L: [-150, -40, 0.5], W: [20, -70], a: [0.6, 1.4, 0, 0], b: [-0.8, -1.4, 0, 0] },
  ready(p, t, id) {
    // on his toes, the point drawing small circles
    const s = Math.sin(t * 5.4 + id);
    p[2] += Math.abs(s) * 0.7;
    p[0] += s * 0.8;
    p[18] += Math.sin(t * 4.1 + id) * 0.09;
    p[19] += Math.cos(t * 4.1 + id) * 0.09;
    p[30] += 8 + s * 8;
  },
  gait: { lift: 0.7, bob: 0.8, sway: 0.3, arms: 0.2, lean: -4, len: 0.8 },
  guard: { r: [-1.4, 0, -1.4], t: [-8, 0, 40], y: 40, h: [-40, 0], R: [30, 16, 0.7], L: [-140, 10, 0.7], W: [-40, 74], a: [2.4, 1, 0, 0], b: [-4, -1, 0, 0] },
  turn: { r: [-1.6, 0, -1], t: [-12, 0, 52], y: 46, h: [-50, -6], R: [40, 34, 0.76], L: [-150, 40, 0.7], W: [-70, 60], a: [1.4, 1, 0, 0], b: [-4.4, -1, 0, 0], ex: 4 },
  runp: { t: [30, 0, 0], R: [10, 10, 1], W: [0, 0], L: [-150, 10, 0.9], ex: 1 },
  wait: 'viPreen',
  greet: 'viBow',
  roar: 'viTwirl',
  stag: 'viReel',
  knee: 'viKnee',
  hop: 'viSkip',
  cry: 'glass',
  tip: 'When he waits with the blade up, use a heavy blow.',
  anim: {
    viLunge: at4([
      [1, { r: [-3, 0, -2.4], t: [-8, 0, 60], y: 50, h: [-54, 0], R: [60, -4, 0.5], L: [-130, 40, 0.8], W: [0, 2], a: [1.4, 1, 0, 0], b: [-4.6, -1, 0, 0] }],
      [2, { r: [9, 0, -5], t: [24, 0, -30], y: 26, h: [0, -10], R: [30, 14, 1], L: [-160, 6, 1], W: [0, 0], a: [16, 1, 0, 0], b: [-6, -1.4, 0, 66], ex: 1 }],
      [3, { r: [9, 0, -5.2], t: [24, 0, -30], y: 26, h: [0, -10], R: [30, 14, 1], L: [-160, 6, 1], W: [0, 0], a: [16, 1, 0, 0], b: [-6, -1.4, 0, 66] }],
      [3.5, { r: [1, 0, -3], t: [4, 0, 30], y: 40, R: [20, 0, 0.8], L: [-140, 20, 0.8], W: [0, 10], a: [8, 1, 0, -20], b: [-4, -1.2, 0, 20] }],
    ]),
    /* half of one, taken back, and then the other half */
    viFeint: at4([
      [0.4, { r: [4, 0, -3.4], t: [14, 0, 0], y: 34, R: [24, 8, 0.96], L: [-150, 10, 0.9], W: [0, 0], a: [10, 1, 0, 0], b: [-4, -1.2, 0, 50] }],
      [1, { r: [-3, 0, -2], t: [-10, 0, 60], y: 50, h: [-54, 0], R: [56, 6, 0.5], L: [-130, 40, 0.8], W: [0, 4], a: [1.4, 1, 1.6, -10], b: [-4.6, -1, 0, 0] }],
      [2, { r: [9, 0, -5], t: [24, 0, -30], y: 26, h: [0, -10], R: [30, 14, 1], L: [-160, 6, 1], W: [0, 0], a: [16, 1, 0, 0], b: [-6, -1.4, 0, 66], ex: 1 }],
      [3, { r: [9, 0, -5.2], t: [24, 0, -30], y: 26, h: [0, -10], R: [30, 14, 1], L: [-160, 6, 1], W: [0, 0], a: [16, 1, 0, 0], b: [-6, -1.4, 0, 66] }],
    ]),
    /* your blade aside, his through the gap */
    viRip: at4([
      [0.5, { r: [0, 0, -1.6], t: [0, 0, -20], y: 20, R: [-30, 20, 0.8], L: [-140, 20, 0.8], W: [-70, 40], a: [4, 1, 0, 0], b: [-3, -1, 0, 10] }],
      [1, { r: [-1, 0, -2.2], t: [-6, 0, 50], y: 44, h: [-46, 0], R: [60, 10, 0.6], L: [-140, 30, 0.8], W: [-10, 6], a: [3, 1, 1, 0], b: [-4, -1, 0, 0], ex: 4 }],
      [2, { r: [8, 0, -4.6], t: [26, 0, -34], y: 20, R: [36, 20, 1], L: [-160, 6, 1], W: [4, 10], a: [14, 1, 0, 0], b: [-6, -1.4, 0, 64], ex: 1 }],
      [3, { r: [8, 0, -4.6], t: [20, 0, -20], y: 24, R: [20, 40, 1], L: [-160, 6, 1], W: [-20, 70], a: [14, 1, 0, 0], b: [-6, -1.4, 0, 60], ex: 4 }],
    ]),
    viFlutter: at4(
      [
        [1, { r: [-1, 0, -2], t: [0, 0, 50], y: 46, h: [-46, 0], R: [50, 0, 0.5], L: [-140, 30, 0.8], W: [0, 2], a: [4, 1, 0, 0], b: [-4, -1, 0, 10] }],
        [2, { r: [4, 0, -2.8], t: [14, 0, -10], y: 30, R: [24, 16, 1], L: [-150, 20, 0.9], W: [0, 8], a: [9, 1, 0, 0], b: [-3, -1.2, 0, 50], ex: 1 }],
        [2.5, { r: [2.6, 0, -2.4], t: [4, 0, 34], y: 40, h: [-30, 0], R: [40, 0, 0.6], L: [-140, 30, 0.8], W: [0, -6], a: [8, 1, 0, 0], b: [-3, -1.2, 0, 40] }],
        [3, { r: [4, 0, -2.8], t: [14, 0, -10], y: 30, R: [24, -6, 1], L: [-150, 20, 0.9], W: [0, -8], a: [9, 1, 0, 0], b: [-3, -1.2, 0, 50], ex: 1 }],
      ],
      { cyc: 1 },
    ),
    /* a rising cut that ends in a pirouette */
    viCut: at4([
      [1, { r: [1, 0, -2.6], t: [14, 0, -60], y: -10, R: [-60, -30, 0.7], L: [-130, 0, 0.8], W: [-140, -20], a: [4, 1.2, 0, 0], b: [-3, -1.2, 0, 20] }],
      [2, { r: [2, 0, 0.4], t: [-6, 0, 10], R: [20, 40, 1], L: [-140, 20, 0.9], W: [10, 50], a: [3, 1, 0, 30], b: [2, -1, 3, 0], sp: 60, ex: 1 }],
      [3, { r: [2, 0, 1], t: [-10, 0, 50], R: [80, 70, 1], L: [-110, 30, 0.9], W: [90, 80], a: [1, 0.8, 0, 50], b: [2, -1, 4, 20], sp: 360, al: 1 }],
      [4, { sp: 360 }],
    ]),
    viSnap: at4([
      [1, { r: [0, 0, 0.6], t: [-10, 0, 20], h: [0, -10], R: [100, -50, 0.8], W: [110, -60], L: [-20, 60, 0.9], a: [0.6, 1.4, 0, 0], b: [-0.8, -1.4, 0, 0], ex: 4 }],
      [2, { r: [0, 0, 0.6], t: [-4, 0, -10], h: [0, -4], R: [100, -50, 0.8], W: [110, -60], L: [-10, 40, 0.96], a: [0.6, 1.4, 0, 0], b: [-0.8, -1.4, 0, 0], ex: 4 }],
      [3, { r: [0, 0, 0.6], t: [-8, 0, -20], h: [0, -8], R: [100, -50, 0.8], W: [110, -60], L: [-60, 30, 1], ex: 4 }],
    ]),
    /* one step backwards into the glass */
    viStep: at4([
      [1, { r: [0, 0, 0], t: [-10, 0, 30], h: [0, -8], R: [80, 0, 0.9], W: [90, 60], L: [-90, 0, 0.9], a: [-3, 1.4, 2, 0], b: [0.8, -1.2, 0, 0], ex: 4 }],
      [2, { r: [-3, 0, 0.4], t: [-14, 0, 0], h: [0, -10], R: [90, 20, 1], W: [90, 80], L: [-90, 20, 1], a: [-6, 1.2, 0, 0], b: [-1, -1.2, 1, 20], al: 1 }],
      [3, { r: [0, 0, 0.4], t: [0, 0, 20], R: [60, -20, 0.9], W: [40, 20], L: [-120, 20, 0.8] }],
    ]),
    viCoup: at4([
      [1, { r: [-1, 0, -4.6], t: [20, 0, 40], y: 40, R: [100, 10, 0.7], W: [120, 40], L: [-130, 20, 0.8], a: [2, 1.4, 0, 20], b: [-4, -1.4, 0, 40] }],
      [2, { r: [0, 0, 1], t: [-20, 0, 30], h: [0, -10], R: [40, 80, 1], W: [150, 60], L: [-140, 40, 0.9], a: [2, 1, 5, 40], b: [-4, -1, 2, 60], ex: 1 }],
      [3, { r: [4, 0, -5], t: [40, 0, -10], R: [6, -30, 1], W: [0, -60], L: [-150, 40, 0.9], a: [8, 1.4, 0, 0], b: [-6, -1.6, 0, 70], ex: 1 }],
    ]),
    viDive: onceA(0.6, [0, { t: [-20, 0, 30], R: [30, 80, 1], W: [150, 70], L: [-140, 30, 0.9], a: [1, 1, 5, 40], b: [-4, -1, 3, 60] }], [1, { t: [50, 0, 0], R: [4, 0, 1], W: [0, -70], L: [-150, 60, 0.9], a: [-4, 1, 5, 70], b: [-6, -1, 7, 70], fl: 30, ex: 1 }]),
    viSkip: onceA(0.36, [0, { t: [-6, 0, 40], y: 40 }], [0.5, { t: [-14, 0, 46], y: 44, R: [20, -10, 0.9], L: [-140, 40, 0.9], a: [4, 1, 3, 20], b: [0, -1, 4, 20], al: 4 }], [1, { t: [0, 0, 44], y: 40, al: 0 }]),
    viBow: onceA(
      1.2,
      [0, { r: [0, 0, 0.6], t: [-6, 0, 0], h: [0, -8], R: [70, -50, 0.9], W: [60, -60], L: [-90, 0, 0.9] }],
      [0.35, { r: [-1, 0, -1], t: [44, 0, 0], h: [0, 20], R: [100, 20, 1], W: [110, 30], L: [10, -10, 0.5], a: [-3, 1.4, 0, 0], b: [4, -1.4, 0, -20] }],
      [0.7, { r: [-1, 0, -1], t: [46, 0, 0], h: [0, 20], R: [110, 26, 1], W: [110, 30], L: [10, -10, 0.5], a: [-3, 1.4, 0, 0], b: [4, -1.4, 0, -20] }],
      [1, { r: [0, 0, 0.6], t: [-6, 0, 0], h: [0, -8], R: [60, -40, 0.9], W: [40, -20], L: [-140, 0, 0.7], ex: 4 }],
    ),
    viTwirl: onceA(1, [0, { t: [0, 0, 0], R: [70, 0, 0.9], L: [-70, 0, 0.9], W: [90, 40], sp: 0 }], [0.5, { t: [-6, 0, 0], R: [90, 30, 1], L: [-90, 30, 1], W: [90, 60], a: [0.6, 0.8, 0, 40], b: [0, -0.8, 1, 40], sp: 360, al: 1, ex: 4 }, 2], [1, { t: [-4, 0, 40], y: 40, h: [-40, -6], R: [10, 10, 1], L: [-140, 30, 0.8], W: [0, 14], a: [4, 1, 0, 0], b: [-3, -1, 0, 10], sp: 360, ex: 4 }]),
    /* admiring himself in a hand glass */
    viPreen: {
      d: 3,
      loop: 1,
      k: [
        [0, { t: [-6, 0, 10], h: [-14, -6], L: [-14, 26, 0.7], R: [80, -50, 0.8], W: [100, -60] }],
        [0.3, { t: [-6, 6, 0], h: [10, -8], L: [-10, 30, 0.72], R: [40, 60, 0.6], W: [100, 10], ex: 4 }],
        [0.6, { t: [-8, -6, 0], h: [-24, -10], L: [-14, 30, 0.72], R: [60, 50, 0.6], W: [100, 20] }],
        [1, { t: [-6, 0, 10], h: [-14, -6], L: [-14, 26, 0.7], R: [80, -50, 0.8], W: [100, -60] }],
      ],
    },
    viReel: swayA(1, { r: [0, 1.4, -2], t: [-16, 18, 0], h: [20, -10], R: [90, 10, 0.9], W: [90, -40], L: [0, 40, 0.5], a: [-2, 0.4, 0, 0], b: [2, -0.4, 0, 20], ex: 2 }, { r: [0, -1.4, -2.6], t: [10, -18, 0], h: [-20, 14] }),
    viKnee: swayA(1.8, { r: [0, 0, -7.2], t: [16, 0, 0], h: [-10, 16], R: [30, -30, 0.8], W: [20, -60], L: [-10, 0, 0.4], a: [-6.4, 1.6, 0, 84], b: [4.6, -1.6, 0, 0], ex: 2 }, { t: [22, 0, 0], h: [10, 22] }),
    viLook: swayA(2.4, { r: [0, 0, -6.8], t: [20, 0, 0], h: [0, 20], R: [14, -20, 0.7], W: [90, -70], L: [-14, -20, 0.7], a: [-5, 1.6, 0, 84], b: [-5.6, -1.6, 0, 84] }, { t: [24, 0, 0], h: [0, 26] }),
  },
  mv: {
    lunge: X('Courtly Thrust', 'line', { an: 'viLunge', rg: 74, wd: 13, w: 0.46, r: 0.5, d: 1.1, st: 300, kb: 110, big: 0 }),
    lunge2: X('Courtly Thrust', 'line', { an: 'viLunge', rg: 74, wd: 13, w: 0.26, r: 0.55, d: 1.1, st: 320, kb: 110, big: 0 }),
    feint: X('False Compliment', 'line', { an: 'viFeint', rg: 76, wd: 13, w: 0.78, r: 0.5, d: 1.3, st: 340, kb: 150, dl: [0.3, 0.2] }),
    rip: X('Riposte', 'line', { an: 'viRip', rg: 72, wd: 15, w: 0.3, r: 0.5, d: 1.4, st: 300, kb: 160, hard: 1 }),
    flutter: X('Flutter', 'line', { an: 'viFlutter', rg: 56, wd: 18, w: 0.42, r: 0.7, d: 0.42, st: 60, big: 0, kb: 20, mt: [5, 0.13], run: 60, rc: 70 }),
    cut: X('Flourish', 'arc', { an: 'viCut', rg: 56, a: 170, w: 0.36, r: 0.5, d: 1, st: 90, kb: 120 }),
    bow: X('Splinter Bow', 'proj', { an: 'viBow', n: 5, spread: 46, sp: 190, rad: 5, life: 1.4, w: 0.56, r: 0.4, d: 0.7, big: 0, shp: 'glass' }),
    fan: X('Splinter Bow', 'proj', { an: 'viTwirl', n: 9, spread: 150, sp: 170, rad: 5, life: 1.5, w: 0.5, r: 0.5, d: 0.7, big: 0, shp: 'glass' }),
    clone: X('Self-Portrait', 'clone', { an: 'viSnap', n: 2, w: 0.6, r: 0.4, d: 0, tele: 0, ok: e => R.ents.filter(q => q.clone && !q.dead).length < 2 }),
    chand: X('Chandelier', 'rain', { an: 'viSnap', n: 9, rad: 19, area: 96, w: 0.6, r: 0.5, delay: 0.9, shp: 'glass', bs: 6, d: 1 }),
    step: X('Through the Glass', 'do', {
      an: 'viStep',
      w: 0.4,
      r: 0.12,
      d: 0,
      tele: 0,
      c: 0.05,
      ok: () => things('mirror').length > 1,
      fn(e, m, t) {
        // out of whichever glass is nearest to you
        const L = things('mirror').sort((a, b) => dist(a, t || e) - dist(b, t || e)),
          q = L[0];
        if (!q) return;
        burst(e.x, e.y, 20, ['#ffe9f7', '#f08fb8'], 14, 90, { g: 60 });
        e.x = q.x;
        e.y = q.y + 5;
        e.inv = Math.max(e.inv, 0.25);
        q.shine = R.t + 0.4;
        burst(e.x, e.y, 20, ['#ffe9f7', '#fff'], 14, 90, { g: 60 });
        Snd.play('glass');
        if (t) e.f = t.x > e.x ? 1 : -1;
      },
    }),
    coup: X('Coupé', 'leap', { an: 'viCoup', lp: 'viDive', rg: 170, rad: 34, w: 0.44, r: 0.6, hi: 62, ld: 0.5, d: 1.4 }),
    shatter: X('Shatter', 'ring', { an: 'viTwirl', n: 3, sp: 150, rg: 170, gap: 0.42, w: 0.7, r: 0.8, d: 1 }),
  },
  ans: [['parry', 0.32], ['hop', 0.14]],
  shot: [['side', 0.4]],
  riposte: ['rip'],
  mash: ['cut'],
  mashN: 4,
  wake: ['cut'],
  bark: {
    taunt: ['Your left side is your better one. Pity.', 'Chin up. No, up. There.', 'I have seen that footwork in a barn.'],
    stag: ['My reflection! Do not LOOK!', 'Seven years for that!'],
    hurt: ['Not the face!'],
  },
  ph: [
    {
      way: 'fence',
      gap: 72,
      rest: [0.5, 1.2],
      taunt: 'viBow',
      far: ['feint'],
      str: [
        [['lunge'], 3, 0, 110],
        [['lunge', 'lunge2'], 4, 0, 110],
        [['feint'], 4, 30, 116, 3],
        [['cut', 'lunge2'], 4, 0, 70],
        [['flutter'], 3, 0, 80, 5],
        [['bow'], 3, 80, 300, 5],
      ],
    },
    {
      way: 'fence',
      gap: 74,
      rest: [0.45, 1],
      spd: 1.12,
      set: 'mirrors',
      far: ['step', 'lunge2'],
      str: [
        [['step', 'lunge2'], 5, 60, 300, 4],
        [['clone', 'bow'], 3, 60, 300, 14],
        [['lunge', 'cut', 'rip'], 4, 0, 100],
        [['flutter', 'cut'], 3, 0, 80, 4],
        [['chand'], 3, 50, 300, 8],
        [['coup', 'cut'], 3, 50, 170, 5],
      ],
    },
    {
      way: 'fence',
      gap: 68,
      rest: [0.3, 0.75],
      spd: 1.26,
      set: 'mirrors',
      look: { outfit: 'shirt', topC: '#fff3f8', cape: null, hair: 'shaggy', scar: 1, glowEye: '#f08fb8' },
      far: ['step', 'flutter'],
      str: [
        [['step', 'lunge2', 'step', 'lunge2'], 5, 50, 300, 6],
        [['shatter'], 3, 0, 170, 8],
        [['flutter', 'rip'], 4, 0, 80, 3],
        [['fan', 'coup'], 4, 50, 300, 5],
        [['feint', 'cut', 'lunge2'], 4, 0, 110],
        [['clone', 'chand'], 2, 50, 300, 16],
      ],
    },
  ],
});

/* ---------- the foundry floor: gutters that run with slag, and butts of water ---------- */
const buttArt = () =>
  pic('set|butt', 26, 26, 5, B => {
    B.rect(-9, -18, 18, 19, '#7a5236').disc(0, 0.6, 9, '#7a5236', 3).rect(-9, -18, 4, 19, '#96694a').rect(4.6, -18, 4.4, 19, '#5c3d2a');
    for (const x of [-4.6, 0, 4.6]) B.rect(x, -18, 0.8, 19, '#54382a');
    B.rect(-9.6, -14, 19.2, 2.2, '#6a7080').rect(-9.6, -4, 19.2, 2.2, '#6a7080').rect(-9.6, -14, 5, 2.2, '#a2a9b8').rect(-9.6, -4, 5, 2.2, '#a2a9b8');
    B.disc(0, -18, 9.4, '#96694a', 3.4).disc(0, -18, 7.6, '#2f86c9', 2.5).disc(-1.6, -18.5, 4.4, '#8fe6ff', 1.2);
  });
SETS.forge = {
  light: [1.02, 0.84, 0.76],
  enter(s) {
    s.n = 3;
    s.butt = [];
    for (let i = 0; i < 3; i++) SETS.forge.fill(s, (i / 3) * TAU + 0.5);
    toast('Burst a water butt beside him to quench him.');
  },
  fill(s, a) {
    const o = freeSpot(R.z, s.x + Math.cos(a) * 92, s.y + Math.sin(a) * 66);
    mkThing({
      what: 'butt',
      x: o.x,
      y: o.y,
      rad: 9,
      hp: 0.3,
      solid: 1,
      shade: 10,
      ang: a,
      draw: (g, X, Y) => putPic(g, buttArt(), X, Y),
      hit(w) {
        w.gone = true;
        s.butt.push({ a: w.ang, t: 12 });
        const e = s.own;
        burst(w.x, w.y, 12, ['#8fe6ff', '#2f86c9', '#fff'], 34, 220);
        burst(w.x, w.y, 12, ['#96694a', '#6a7080'], 10, 160, { s: 2.4 });
        VFX.add({ k: 'ring', x: w.x, y: w.y, r: 74, dur: 0.45, c: '#8fe6ff' });
        Snd.play('splash');
        // whatever burns nearby goes out
        for (const h of R.haz) if (h.own === e && (h.k === 'zone' || h.k === 'lane') && hypot(h.x - w.x, h.y - w.y) < 90) h.dur = Math.min(h.dur, h.t + 0.2);
        if (e.hot && dist(e, w) < 74 && e.st !== 'broken') {
          heatUp(e, 0);
          e.coolT = R.t + 9;
          steamAt(e.x, e.y, 26);
          num(e.x, e.y, 64, 'Quenched!', '#8fe6ff', 1);
          e.vx = e.vy = 0;
          setStagger(e, 2.8);
          shake(7);
        } else steamAt(w.x, w.y, 8);
      },
    });
  },
  step(s, dt, e) {
    for (const q of s.butt)
      if ((q.t -= dt) <= 0) {
        SETS.forge.fill(s, q.a);
        q.gone = 1;
      }
    s.butt = s.butt.filter(q => !q.gone);
    if ((s.n -= dt) > 0) return;
    s.n = e.ph > 1 ? 5.4 : 7;
    // the gutters overflow: one through you, one beside it
    const a = rnd.pick([0.35, -0.35, 1.2, -1.2]) + rnd.r(-0.15, 0.15),
      p = R.p;
    for (const k of e.ph > 1 ? [0, 1, -1] : [0, rnd.pick([1, -1])]) {
      const x = p.x - Math.sin(a) * k * 66,
        y = p.y + Math.cos(a) * k * 56;
      lane(e, x - Math.cos(a) * 170, y - Math.sin(a) * 141, a, 340, 22, { delay: 1.2 + Math.abs(k) * 0.3, dur: 2.9, fill: 'along', el: EL.kiln, m: { k: 'lane', d: 0.8, kb: 60, el: 'kiln' } });
    }
    Snd.play('stone', 0.4);
  },
  draw(g, X, Y, s, now) {
    // the gutter round the floor
    const x = s.x - X,
      y = s.y - Y;
    g.lineWidth = 9;
    g.strokeStyle = '#2a1f2c';
    g.beginPath();
    g.ellipse(x, y, 122, 92, 0, 0, TAU);
    g.stroke();
    g.lineWidth = 5.5;
    g.strokeStyle = '#d9481f';
    g.stroke();
    g.lineWidth = 2.4;
    g.strokeStyle = '#ffb347';
    g.stroke();
    g.strokeStyle = '#ffe9a8';
    g.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + now * 0.22;
      g.beginPath();
      g.ellipse(x, y, 122, 92, 0, a, a + 0.16);
      g.stroke();
    }
  },
};

/* ---------- the orchard: trees that fruit, and either side may eat ---------- */
const saplingArt = n =>
  pic('set|sapling' + n, 40, 48, 4, B => {
    B.line('#6b4a33', 4, 0, 0, 1, -14, -1, -26).line('#6b4a33', 2.4, 0, -16, 8, -26).line('#6b4a33', 2.4, 0, -20, -8, -28).line('#8a6240', 1.2, -0.8, -1, 0, -14, -2, -26);
    for (const [x, y, r] of [
      [-9, -30, 8],
      [9, -30, 8],
      [0, -36, 9],
      [0, -28, 8],
    ])
      B.ball(x, y, r, '#5c9a45');
    if (n)
      for (const [x, y] of [
        [-8, -25],
        [7, -24],
        [1, -32],
      ])
        B.ball(x, y, 3, '#d8402c');
    else B.disc(-6, -33, 1.4, '#ffd0dc').disc(5, -36, 1.4, '#ffd0dc').disc(8, -29, 1.4, '#ffd0dc');
  });
SETS.orchard = {
  light: [1.0, 1.0, 0.86],
  enter(s, e) {
    s.n = 5;
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU - 0.4,
        o = freeSpot(R.z, s.x + Math.cos(a) * 94, s.y + Math.sin(a) * 68);
      mkThing({
        what: 'tree',
        x: o.x,
        y: o.y,
        rad: 7,
        hp: 1e9,
        mat: 'blunt',
        solid: 1,
        shade: 13,
        fruit: 4 + i * 3,
        draw(g, X, Y, q) {
          putPic(g, saplingArt(q.fruit <= 0 ? 1 : 0), X, Y);
        },
        step(q, dt) {
          const was = q.fruit;
          q.fruit -= dt;
          if (was > 0 && q.fruit <= 0) burst(q.x, q.y, 34, ['#ffd0dc', '#d8402c'], 8, 40, { g: 60 });
        },
        hit(q) {
          burst(q.x, q.y, 32, ['#5c9a45', '#8cc05a'], 8, 60, { g: 80 });
          if (q.fruit > 0) return;
          q.fruit = 13;
          SETS.orchard.drop(q, e);
        },
      });
    }
    toast('Ripe trees drop an apple when struck. It heals whoever gets to it first.');
  },
  drop(q, e) {
    const a = rnd() * TAU;
    mkThing({
      what: 'apple',
      x: q.x + Math.cos(a) * 18,
      y: q.y + 8 + Math.sin(a) * 10,
      z: 26,
      vz: 0,
      rad: 0,
      ours: false,
      shade: 4,
      life: 9,
      draw(g, X, Y, w) {
        if (w.life < 2 && (w.life * 8) % 2 < 1) return;
        VFX.BITS.apple(g, X, Y - 4, 4.4, 0);
      },
      step(w, dt) {
        w.life -= dt;
        w.vz -= 300 * dt;
        w.z = Math.max(0, w.z + w.vz * dt);
        if (w.life <= 0) return (w.gone = true);
        if (w.z > 4) return;
        const who = !R.p.dead && dist(w, R.p) < 17 ? R.p : dist(w, e) < 17 && e.st !== 'stagger' ? e : null;
        if (!who) return;
        w.gone = true;
        heal(who, who === e ? Math.min(e.max * 0.02, Math.max(0, e.max * e.B.ph[e.ph].hp - e.hp)) : who.max * 0.12);
        burst(w.x, w.y, 8, ['#d8402c', '#fff', '#c7f07a'], 10, 60);
        Snd.play('coin');
      },
    });
  },
  step(s, dt, e) {
    if ((s.n -= dt) > 0) return;
    s.n = 6;
    // left alone, they fall by themselves
    const q = things('tree').filter(w => w.fruit < -5)[0];
    if (q) {
      q.fruit = 13;
      SETS.orchard.drop(q, e);
    }
  },
  draw(g, X, Y, s) {
    // a hedge has grown round the place
    for (let i = 0; i < 54; i++) {
      const a = (i / 54) * TAU,
        r = 1 + (hash2(i, 5) - 0.5) * 0.06,
        x = s.x + Math.cos(a) * 128 * r - X,
        y = s.y + Math.sin(a) * 97 * r - Y,
        k = clamp(s.t * 2 - hash2(i, 9), 0, 1) * (5 + hash2(i, 2) * 4);
      VFX.dot(g, x, y - k * 0.4, k + 1, '#23412c');
      VFX.dot(g, x - 1, y - k * 0.7, k * 0.8, '#4f8a42');
      if (i % 5 === 0) VFX.dot(g, x + 2, y - k, 1.5, '#ffd0dc');
    }
  },
};

/* ---------- the gallery: four standing mirrors ---------- */
const mirrorArt = (n, on) =>
  pic(`set|mirror${n}|${on}`, 34, 60, 4, B => {
    B.poly('#8a6a2c', -13, 0, 13, 0, 11, -5, -11, -5).poly('#c9a23c', -12, -1.4, 0, -1.4, 0, -5, -11, -5);
    B.disc(0, -31, 14, '#8a6a2c', 26).disc(-0.6, -31.4, 12.8, '#e9c85a', 24.6).disc(0, -31, 10.8, '#5b3a68', 22.4);
    B.disc(0, -31, 10, on ? '#fff3f8' : '#c9e4f2', 21.4).poly(on ? '#fff' : '#eef8ff', -7, -22, -2, -46, 2, -46, -4, -18).poly(on ? '#fff' : '#eef8ff', 1, -18, 6, -42, 7.4, -40, 3, -17);
    B.disc(0, -57, 3, '#e9c85a').disc(-13, -31, 2.2, '#e9c85a').disc(13, -31, 2.2, '#e9c85a');
    if (n < 3) B.line('#5b3a68', 0.8, 1, -31, -6, -40).line('#5b3a68', 0.8, 1, -31, 6, -44).line('#5b3a68', 0.8, 1, -31, 4, -18);
    if (n < 2) B.line('#5b3a68', 0.8, 1, -31, -8, -26).line('#5b3a68', 0.8, 1, -31, 9, -30).line('#5b3a68', 0.8, 1, -31, -4, -14).poly('#5b3a68', 2, -30, 7, -38, 6, -30);
  });
SETS.mirrors = {
  light: [0.96, 0.9, 1.04],
  enter(s) {
    SETS.mirrors.raise(s);
    toast('He steps through the mirrors. Break all four and he is only one man.');
  },
  raise(s) {
    s.back = 0;
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + 0.6,
        o = freeSpot(R.z, s.x + Math.cos(a) * 104, s.y + Math.sin(a) * 74);
      mkThing({
        what: 'mirror',
        x: o.x,
        y: o.y,
        rad: 8,
        hp: 3,
        max: 3,
        mat: 'clang',
        ours: true,
        solid: 1,
        shade: 11,
        draw(g, X, Y, q) {
          putPic(g, mirrorArt(Math.max(1, Math.ceil(q.hp)), (q.shine || 0) > R.t ? 1 : 0), X, Y);
        },
        hit(q) {
          Snd.play('glass');
          burst(q.x, q.y, 30, ['#ffe9f7', '#f08fb8', '#fff'], 8, 120);
          if (q.hp > 0) return;
          q.gone = true;
          burst(q.x, q.y, 30, ['#ffe9f7', '#c9e4f2', '#e9c85a', '#fff'], 40, 240, { s: 2.2 });
          Snd.play('crash');
          shake(4);
          const n = things('mirror').length,
            e = s.own;
          if (n) return num(q.x, q.y, 60, n + ' left', '#ffe9f7', 1);
          s.back = 15;
          num(e.x, e.y, 62, 'Shattered!', '#ffe9f7', 1);
          for (const w of R.ents) if (w.clone) w.hp = 0.01;
          e.st = 'idle';
          setStagger(e, 4);
          Snd.play('big');
        },
      });
    }
    Snd.play('glass');
  },
  step(s, dt) {
    if (s.back > 0 && (s.back -= dt) <= 0) SETS.mirrors.raise(s);
  },
};

/* ---------- Ketta Voss ----------
   On skates. Never stops, never comes straight, and every pass is a blow. Off the ice she is only a tired woman. */
duel('voss', {
  k: 'spear',
  stance: { r: [0, 0, -2.4], t: [26, 0, 30], y: 20, h: [-24, -14], R: [120, -40, 0.8], L: [-30, -10, 0.7], W: [22, -6], a: [-3.6, 1.8, 0, 14], b: [3, -1.6, 0, 0] },
  rel: { r: [0, 0, 0], t: [8, 0, 0], h: [0, 6], R: [50, -30, 0.8], L: [-50, -50, 0.7], W: [0, 84], a: [-0.6, 1.6, 0, 0], b: [0.8, -1.6, 0, 0] },
  ready(p, t, id) {
    const s = Math.sin(t * 2.6 + id);
    p[1] += s * 1.6;
    p[5] += s * 8;
    p[2] += Math.abs(s) * 0.5;
    p[23] -= s * 1.2;
    p[27] += s * 1.2;
  },
  gait: { fn: skateGait, len: 2 },
  guard: { r: [-1, 0, -2.4], t: [14, 0, 20], R: [60, 10, 0.7], W: [-80, 30], g: 1, go: 8, a: [-3, 2, 0, 0], b: [3, -1.8, 0, 0] },
  runp: { r: [2, 0, -4], t: [52, 0, 16], h: [0, -20], R: [70, -14, 0.8], L: [-150, 0, 0.94], W: [0, 0], ex: 1 },
  wait: 'voBreath',
  greet: 'voBreath',
  roar: 'voCall',
  stag: 'voSlip',
  knee: 'voKnee',
  hop: 'voCarve',
  cry: 'ice',
  tip: 'She only fights on the move. Stand still and pick your moment.',
  /* on melted ground she goes over */
  tick(e, t, d, dt) {
    const fast = e.st === 'charging' || (e.st === 'idle' && R.t - (e.glide || -9) < 0.1);
    if (!fast || !R.set || R.set.k !== 'rink') return;
    const q = things('brazier').find(w => w.lit && dist(w, e) < 40);
    if (!q) return;
    q.lit = 0;
    q.glow = 0;
    q.cold = R.t + 7;
    steamAt(q.x, q.y, 16);
    num(e.x, e.y, 60, 'Thin ice!', '#bfeaff', 1);
    e.vx = e.vy = 0;
    e.sk = null;
    setStagger(e, 3);
    burst(e.x, e.y, 6, ['#bfeaff', '#fff', '#7cc7ea'], 26, 200);
    Snd.play('ice');
    Snd.play('crash');
    shake(7);
  },
  anim: {
    /* couched, low, and gone past */
    voRun: at4([
      [0.5, { r: [0, 0, -3], t: [30, 0, -20], y: -10, R: [70, -30, 0.7], L: [30, -20, 0.8], W: [10, -8], a: [2, 1.8, 0, 0], b: [-4, -1.8, 0, 40] }],
      [1, { r: [-2, 0, -4.4], t: [44, 0, 40], y: 24, R: [130, -20, 0.8], L: [-40, -30, 0.8], W: [6, 0], a: [-6, 1.8, 0, 50], b: [3, -1.6, 0, 0], ex: 1 }],
      [2, { r: [3, 0, -4], t: [50, 0, -10], R: [40, 0, 1], L: [-150, 10, 0.9], W: [0, 0], a: [5, 1.6, 0, 0], b: [-6, -1.6, 2, 60], ex: 1 }],
      [3, { r: [2, 0, -4], t: [40, 0, -30], R: [10, -10, 0.96], L: [-140, 0, 0.9], W: [-20, -4], a: [4, 1.8, 0, 0], b: [-5, -1.8, 0, 40] }],
    ]),
    voRide: swayA(0.5, { r: [2, 0, -4], t: [54, 0, 6], h: [0, -30], R: [50, -10, 0.94], L: [-150, 14, 0.96], W: [0, 0], a: [4, 1.4, 0, 0], b: [-7, -1.4, 4, 60], ex: 1 }, { R: [54, -6, 0.96], b: [-7, -1.4, 5, 66] }),
    voSweep: at4([
      [1, { r: [-1, 0, -4], t: [30, 0, 80], y: 40, R: [120, -30, 0.9], W: [150, -10], g: 1, go: -7, a: [-4, 2.4, 0, 10], b: [3, -2, 0, 0] }],
      [2, { r: [1, 0, -4.4], t: [30, 10, 0], R: [40, -20, 1], W: [40, -6], g: 0.4, go: -7, a: [1, 2, 0, 0], b: [-2, -2.4, 1, 30], sp: -90, ex: 1 }],
      [2.5, { r: [1, 0, -4], t: [26, 10, -20], R: [30, -10, 1], W: [20, -4], a: [1, 1.4, 0, 0], b: [-4, -2, 2, 40], sp: -270, ex: 1 }],
      [3, { r: [1, 0, -3.4], t: [24, 0, -50], R: [-30, -14, 0.94], W: [-90, 0], a: [2, 2, 0, 0], b: [-4, -2, 0, 30], sp: -360 }],
      [4, { sp: -360 }],
    ]),
    voJab: at4([
      [1, { r: [-1.6, 0, -3], t: [18, 0, 56], y: 28, R: [130, -20, 0.7], W: [0, 2], g: 1, go: 8, a: [-4, 1.8, 0, 10], b: [2.4, -1.6, 0, 0] }],
      [2, { r: [4, 0, -3.6], t: [30, 0, -30], y: -10, R: [40, 6, 1], L: [-130, -10, 0.8], W: [0, 0], a: [-3, 1.8, 0, 50], b: [8, -1.6, 0, 0], ex: 1 }],
      [3, { r: [4, 0, -3.6], t: [30, 0, -30], y: -10, R: [40, 6, 1], L: [-130, -10, 0.8], W: [0, 0], a: [-3, 1.8, 0, 50], b: [8, -1.6, 0, 0] }],
    ]),
    /* both edges sideways, and the ice goes up in a sheet */
    voSpray: at4([
      [1, { r: [2, 0, -2], t: [30, 0, 20], y: 10, R: [90, 0, 0.9], L: [-90, 0, 0.9], W: [60, 20], a: [2, 1.6, 0, 0], b: [-2, -1.6, 0, 20] }],
      [2, { r: [-3, 0, -5], t: [-14, 20, 40], y: 80, h: [-60, 0], R: [100, 30, 1], L: [-80, 20, 1], W: [80, 40], a: [7, 1.8, 0, -10], b: [6, -2, 0, -10], ex: 1 }],
      [3, { r: [-3, 0, -5], t: [-12, 20, 40], y: 80, h: [-60, 0], R: [100, 20, 1], L: [-80, 10, 1], W: [80, 30], a: [7, 1.8, 0, -10], b: [6, -2, 0, -10] }],
    ]),
    voDrop: at4([
      [1, { r: [0, 0, -5.4], t: [40, 0, 0], h: [0, -20], R: [60, -30, 0.8], L: [-60, -40, 0.9], W: [30, -20], a: [-3, 2, 0, 40], b: [3, -2, 0, 20] }],
      [2, { r: [0, 0, 1.4], t: [-20, 0, 0], h: [0, -10], R: [10, 84, 1], W: [0, -86], g: 1, go: 6, a: [-3, 1.4, 5, 60], b: [1, -1.4, 7, 20], ex: 1 }],
      [3, { r: [2, 0, -5.6], t: [46, 0, 0], R: [0, -30, 0.9], W: [0, -86], g: 1, go: -6, a: [4, 2.4, 0, 0], b: [-4, -2.4, 0, 60], ex: 1 }],
    ]),
    voFall: onceA(0.6, [0, { t: [-24, 0, 0], h: [0, -10], R: [10, 84, 1], W: [0, -86], g: 1, go: 6, a: [-4, 1.4, 5, 60], b: [0, -1.4, 8, 30] }], [1, { t: [30, 0, 0], R: [0, 0, 0.9], W: [0, -88], g: 1, go: 6, a: [-5, 1.4, 5, 70], b: [-3, -1.4, 7, 60], ex: 1 }]),
    /* the spear goes into the ground and the cold runs out of it */
    voFrost: at4([
      [1, { r: [0, 0, 0.6], t: [-12, 0, 0], h: [0, -14], R: [14, 76, 0.94], W: [0, -84], g: 1, go: 6, a: [-1.4, 1.8, 0, 0], b: [1.6, -1.8, 0, 0], ex: 1 }],
      [2, { r: [0.6, 0, -4.4], t: [36, 0, 0], h: [0, 10], R: [10, -10, 0.8], W: [0, -88], g: 1, go: -6, a: [-4, 2, 0, 50], b: [4, -2, 0, 0], ex: 1 }],
      [3, { r: [0.6, 0, -4.8], t: [40, 0, 0], h: [0, 14], R: [10, -16, 0.8], W: [0, -88], g: 1, go: -6, a: [-4, 2, 0, 54], b: [4, -2, 0, 0] }],
    ]),
    voCall: onceA(
      1,
      [0, { r: [0, 0, -2], t: [30, 0, 0], h: [0, 20], R: [40, -20, 0.8], W: [0, 80], L: [-20, 20, 0.4] }],
      [0.35, { r: [0, 0, 1], t: [-22, 0, 0], h: [0, -36], R: [70, 20, 1], W: [0, 88], L: [-14, 34, 0.5], a: [-1, 1.8, 0, 0], b: [1.4, -1.8, 0, 0], ex: 1 }, 1],
      [1, { r: [0, 0, 1], t: [-20, 0, 0], h: [0, -34], R: [70, 16, 1], W: [0, 88], L: [-14, 34, 0.5], ex: 1 }],
    ),
    /* blowing on her fingers */
    voBreath: swayA(1.8, { r: [0, 0, 0.2], t: [14, 0, 0], h: [0, 14], R: [46, -30, 0.8], W: [0, 84], L: [-2, 34, 0.42], a: [-0.6, 1.4, 0, 0], b: [0.8, -1.4, 0, 0] }, { t: [18, 0, 0], h: [0, 20], L: [-2, 38, 0.38], ex: 1 }),
    /* feet going every way but the right one */
    voSlip: {
      d: 1.1,
      loop: 1,
      k: [
        [0, { r: [0, 1, -4.6], t: [20, 20, 0], h: [10, 10], R: [80, 20, 1], L: [-90, 30, 1], W: [90, 10], a: [5, 1.4, 1, -20], b: [-5, -1.8, 0, 40], ex: 2 }],
        [0.5, { r: [0, -1, -5], t: [26, -20, 0], h: [-10, 14], R: [90, 40, 1], L: [-80, 0, 1], W: [100, 30], a: [-5, 1.8, 0, 40], b: [5, -1.4, 1, -20], ex: 2 }],
        [1, { r: [0, 1, -4.6], t: [20, 20, 0], h: [10, 10], R: [80, 20, 1], L: [-90, 30, 1], W: [90, 10], a: [5, 1.4, 1, -20], b: [-5, -1.8, 0, 40], ex: 2 }],
      ],
    },
    voCarve: onceA(0.36, [0, { t: [20, -20, 0], al: 0 }], [0.5, { r: [0, 0, -4], t: [16, 30, 20], R: [90, 20, 0.9], L: [-90, 0, 1], a: [3, 1.4, 0, 0], b: [-3, -3, 1, 50] }], [1, { t: [20, 0, 20] }]),
    voKnee: swayA(2, { r: [0, 0, -7.2], t: [26, 0, 0], h: [0, 24], R: [30, 0, 0.8], L: [-20, -40, 0.7], W: [0, 86], ...FEET.knee, ex: 2 }, { t: [32, 0, 0], h: [0, 32] }),
    /* hands out to a fire */
    voWarm: swayA(2.2, { r: [-3, 0, -7.4], t: [20, 0, 0], h: [0, -8], R: [14, -4, 0.8], L: [-14, -4, 0.8], W: [110, -10], a: [3, 2, 0, 0], b: [2, -2.4, 0, 0], ex: 4 }, { t: [22, 0, 0], h: [4, -2], R: [18, 0, 0.84], L: [-18, 0, 0.84] }),
  },
  mv: {
    run: X('Runner', 'charge', { an: 'voRun', rn: 'voRide', w: 0.52, r: 0.3, dur: 0.72, sp: 400, d: 1.2, kb: 190, steer: 0.9 }),
    pass: X('Second Pass', 'charge', { an: 'voRun', rn: 'voRide', w: 0.32, r: 0.4, dur: 0.7, sp: 430, d: 1.2, kb: 190, steer: 0.9 }),
    sweep: X('Sweep the Step', 'circle', { an: 'voSweep', rg: 72, w: 0.46, r: 0.55, d: 1.1, kb: 170 }),
    jab: X('Icicle', 'line', { an: 'voJab', rg: 82, wd: 14, w: 0.38, r: 0.35, d: 0.95, st: 180, big: 0, kb: 70 }),
    jab2: X('Icicle', 'line', { an: 'voJab', rg: 82, wd: 14, w: 0.24, r: 0.45, d: 0.95, st: 200, big: 0, kb: 90 }),
    spray: X('Hard Stop', 'proj', { an: 'voSpray', n: 7, spread: 90, sp: 190, rad: 6, life: 0.8, w: 0.42, r: 0.5, d: 0.7, big: 0, shp: 'glass' }),
    drop: X('Avalanche', 'leap', { an: 'voDrop', lp: 'voFall', rg: 220, rad: 52, w: 0.5, r: 0.8, hi: 96, ld: 0.66, d: 1.5 }),
    frost: X('Window Frost', 'crawl', { an: 'voFrost', n: 7, gap: 26, rad: 17, fan: 5, w: 0.62, r: 0.6, d: 1, shp: 0 }),
    ring: X('Window Frost', 'crawl', { an: 'voFrost', n: 6, gap: 26, rad: 17, fan: 12, w: 0.8, r: 0.8, d: 1 }),
    wall: X('White Night', 'wall', { an: 'voFrost', n: 2, sp: 125, rg: 340, w: 0.7, r: 0.5, d: 1 }),
  },
  ans: [['hop', 0.34], ['sweep', 0.12]],
  shot: [['side', 0.45]],
  riposte: ['jab2'],
  mash: ['sweep', 'run'],
  mashN: 4,
  wake: ['sweep'],
  bark: {
    taunt: ['Supper has been on the table eleven years.', 'You are dripping on my floor.', 'Shut the door, you are letting the cold out.'],
    stag: ['Oh! The ice...', 'Not on the... wet...'],
    hurt: ['Mind the good coat!'],
  },
  ph: [
    {
      way: 'skate',
      gap: 104,
      rest: [0.7, 1.4],
      far: ['run', 'jab'],
      str: [
        [['run'], 5, 60, 300],
        [['run', 'pass'], 4, 60, 300, 5],
        [['spray'], 3, 40, 200, 4],
        [['jab', 'jab2'], 4, 0, 96],
        [['sweep'], 3, 0, 78, 3],
      ],
    },
    {
      way: 'skate',
      gap: 108,
      rest: [0.55, 1.15],
      spd: 1.12,
      set: 'rink',
      far: ['run', 'pass'],
      str: [
        [['run', 'pass'], 5, 60, 300, 3],
        [['frost'], 4, 40, 240, 6],
        [['run', 'spray'], 4, 60, 300, 4],
        [['drop', 'sweep'], 3, 40, 220, 6],
        [['jab', 'jab2', 'sweep'], 4, 0, 96],
        [['wall'], 2, 60, 300, 12],
      ],
    },
    {
      way: 'skate',
      gap: 100,
      rest: [0.35, 0.8],
      spd: 1.26,
      set: 'rink',
      look: { hat: 'none', hairC: '#eef6ff', glowEye: '#ffffff', topC: '#24406b' },
      far: ['run', 'pass'],
      str: [
        [['run', 'pass', 'pass', 'spray'], 5, 60, 300, 5],
        [['ring', 'run'], 4, 0, 220, 8],
        [['drop', 'drop', 'sweep'], 3, 40, 220, 7],
        [['jab', 'jab2', 'sweep', 'pass'], 4, 0, 96, 3],
        [['wall', 'run'], 3, 60, 300, 12],
      ],
    },
  ],
});

/* ---------- Sable Quill ----------
   Walks as though the floor had been swept for her. Writes, turns the page, and what she writes happens. */
duel('quill', {
  k: 'quill',
  stance: { r: [0, 0, 0.6], t: [-5, 0, -8], h: [6, 12], R: [30, -6, 0.6], L: [-24, -16, 0.56], W: [-30, 40], a: [-0.6, 1.3, 0, 0], b: [0.8, -1.3, 0, 0] },
  rel: { r: [0, 0, 0.6], t: [-5, 0, 0], h: [0, 10], R: [26, -20, 0.56], L: [-24, -20, 0.54], W: [-40, 50], a: [-0.4, 1.3, 0, 0], b: [0.4, -1.3, 0, 0] },
  ready(p, t, id) {
    // always writing: a line, a pause to think, the next line
    const u = (t * 0.5 + id) % 1,
      w = u < 0.7 ? 1 : 0;
    p[10] += w * (0.24 - u * 0.6);
    p[11] += w * Math.sin(t * 26) * 0.04;
    p[7] += w ? (0.35 - u) * 22 : Math.sin(u * 30) * 3;
    p[8] -= w ? 0 : 14;
  },
  gait: { lift: 0.4, sway: 0.2, bob: 0.3, arms: 0, lean: -4, len: 0.8 },
  guard: { r: [-1, 0, 0.4], t: [-8, 0, 0], h: [0, 6], L: [-4, 14, 0.8], R: [60, -30, 0.6], W: [30, 60], a: [-2, 1.6, 0, 0], b: [2, -1.6, 0, 0] },
  wait: 'qlWrite',
  greet: 'qlLook',
  roar: 'qlSnap',
  stag: 'qlBlot',
  knee: 'qlKnee',
  hop: 'qlStep',
  cry: 'page',
  hold: 1,
  tip: 'She writes before she strikes. Read the line, then leave it.',
  anim: {
    qlStrike: at4([
      [1, { r: [-1, 0, 0], t: [-4, 0, 60], y: 22, h: [-20, 0], R: [110, 40, 0.96], W: [140, 40], L: [-30, -16, 0.6], a: [-2.4, 1.6, 0, 0], b: [2, -1.6, 0, 0] }],
      [2, { r: [3, 0, -0.8], t: [12, 0, -10], y: -8, R: [20, 0, 1], W: [4, 0], L: [-60, -10, 0.7], a: [6, 1.6, 0, 0], b: [-2, -1.6, 0, 40], ex: 1 }],
      [3, { r: [3.4, 0, -1], t: [16, 0, -60], y: -20, R: [-50, -10, 1], W: [-80, -10], L: [-70, -10, 0.7], a: [6, 1.6, 0, 0], b: [-2, -1.6, 0, 44] }],
    ]),
    /* tick */
    qlTick: at4([
      [1, { r: [0, 0, 0.4], t: [0, 0, 30], R: [50, 40, 0.8], W: [40, 80], a: [-1, 1.4, 0, 0], b: [1.4, -1.4, 0, 0] }],
      [1.6, { r: [1, 0, 0], t: [6, 0, 10], R: [30, -20, 0.96], W: [20, -30], a: [1.4, 1.4, 0, 0], b: [0, -1.4, 0, 10] }],
      [2, { r: [2, 0, 0], t: [4, 0, -16], R: [0, 20, 1], W: [0, 40], a: [4, 1.4, 0, 0], b: [-1.4, -1.4, 0, 30], ex: 1 }],
      [3, { r: [2, 0, 0.4], t: [-4, 0, -36], R: [-40, 60, 1], W: [-40, 70], a: [4, 1.4, 0, 0], b: [-1.4, -1.4, 0, 34] }],
    ]),
    /* the whole arm brings the seal down */
    qlStamp: at4([
      [1, { r: [0, 0, 1], t: [-20, 0, 20], h: [0, -14], R: [20, 84, 1], W: [0, 88], L: [-30, -10, 0.6], a: [-1, 1.4, 0, 30], b: [1, -1.4, 0, 20], al: 1 }],
      [2, { r: [1, 0, -2.4], t: [36, 0, -10], h: [0, 10], R: [6, -30, 1], W: [0, -86], L: [-30, -20, 0.6], a: [3, 1.6, 0, 0], b: [-2, -1.6, 0, 30], ex: 1 }],
      [3, { r: [1, 0, -2.8], t: [40, 0, -10], h: [0, 14], R: [6, -36, 1], W: [0, -86], L: [-30, -20, 0.6], a: [3, 1.6, 0, 0], b: [-2, -1.6, 0, 34] }],
    ]),
    /* her name, with a flourish, across you */
    qlSign: at4(
      [
        [1, { r: [-1, 0, 0], t: [-4, 0, 40], y: 16, R: [80, 40, 0.8], W: [80, 60], a: [-2, 1.6, 0, 0], b: [2, -1.6, 0, 0] }],
        [2, { r: [2, 0, -0.6], t: [10, 0, -14], R: [10, 10, 1], W: [0, 10], a: [5, 1.4, 0, 0], b: [-1, -1.4, 0, 30], ex: 1 }],
        [2.3, { r: [2, 0, -0.6], t: [8, 0, -40], R: [-40, 20, 0.9], W: [-50, 40], a: [5, 1.4, 0, 0], b: [-1, -1.4, 0, 30] }],
        [2.7, { r: [1, 0, 0], t: [0, 0, 30], R: [70, 30, 0.8], W: [70, 40], a: [2, 1.4, 1, 0], b: [2, -1.4, 0, 10] }],
        [3, { r: [2, 0, -0.6], t: [10, 0, -14], R: [10, 10, 1], W: [0, 10], a: [-1, 1.4, 0, 30], b: [5, -1.4, 0, 0], ex: 1 }],
      ],
      { cyc: 1 },
    ),
    /* rip, and into the air with it */
    qlTear: at4([
      [0.6, { r: [0, 0, -0.4], t: [16, 0, 10], h: [0, 20], R: [-6, -14, 0.6], L: [-20, -14, 0.6], W: [-60, 40] }],
      [1, { r: [0, 0, -0.8], t: [20, 0, -20], h: [0, 24], R: [-14, -16, 0.56], L: [-20, -14, 0.6], W: [-60, 40], ex: 1 }],
      [2, { r: [0, 0, 1], t: [-14, 0, 30], h: [0, -16], R: [80, 50, 1], L: [-60, 30, 1], W: [90, 60], a: [-1, 1.6, 0, 30], b: [1, -1.6, 0, 0], sp: 90, ex: 1 }],
      [3, { r: [0, 0, 0.8], t: [-8, 0, 50], h: [0, -10], R: [110, 40, 1], L: [-80, 20, 1], W: [120, 50], sp: 360 }],
      [4, { sp: 360 }],
    ]),
    qlDot: at4([
      [1, { r: [0, 0, 0], t: [-6, 0, 50], y: 14, h: [-20, 0], R: [120, 10, 0.6], W: [0, 4], L: [-20, -10, 0.6], a: [-2, 1.4, 0, 0], b: [2, -1.4, 0, 0] }],
      [2, { r: [2, 0, 0], t: [8, 0, -20], R: [14, 8, 1], W: [0, 4], L: [-60, -10, 0.6], a: [4, 1.4, 0, 0], b: [-1, -1.4, 0, 30], ex: 1 }],
      [3, { r: [2, 0, 0], t: [6, 0, -30], R: [0, 6, 1], W: [-10, 4], L: [-60, -10, 0.6], a: [4, 1.4, 0, 0], b: [-1, -1.4, 0, 30] }],
    ]),
    qlWrite: {
      d: 2.4,
      loop: 1,
      k: [
        [0, { t: [4, 0, 0], h: [10, 22], R: [-4, -14, 0.56], L: [-22, -14, 0.54], W: [-50, 50] }],
        [0.15, { h: [4, 22], R: [-14, -12, 0.58], L: [-22, -14, 0.54], W: [-50, 56] }],
        [0.3, { h: [10, 24], R: [-4, -18, 0.56], L: [-22, -14, 0.54], W: [-50, 50] }],
        [0.45, { h: [4, 24], R: [-14, -16, 0.58], L: [-22, -14, 0.54], W: [-50, 56] }],
        [0.6, { h: [0, 0], R: [20, 30, 0.44], L: [-22, -14, 0.54], W: [20, 70] }],
        [0.85, { h: [-6, -4], R: [20, 34, 0.44], L: [-22, -14, 0.54], W: [20, 74] }],
        [1, { t: [4, 0, 0], h: [10, 22], R: [-4, -14, 0.56], L: [-22, -14, 0.54], W: [-50, 50] }],
      ],
    },
    qlLook: onceA(1.4, [0, { h: [0, 24] }], [0.3, { t: [-8, 0, 0], h: [0, -4], R: [10, 34, 0.42], W: [60, 60] }], [0.6, { t: [-10, 0, 0], h: [0, -10], R: [10, 40, 0.42], W: [60, 60] }], [1, { h: [0, 10] }]),
    /* the book shut like a trap */
    qlSnap: onceA(1, [0, { t: [0, 0, 0], L: [-40, 10, 0.9], R: [40, 10, 0.9], W: [90, 40] }], [0.25, { r: [0, 0, 0.6], t: [6, 0, 0], h: [0, 4], L: [-8, -4, 0.7], R: [12, -4, 0.7], W: [40, 60], ex: 1 }, 1], [1, { r: [0, 0, 0.6], t: [-10, 0, 0], h: [0, -8], L: [-14, -14, 0.6], R: [70, 30, 0.9], W: [70, 70] }]),
    /* ink in both eyes */
    qlBlot: swayA(1.2, { r: [-1, 0.8, -1.8], t: [24, 12, 0], h: [-20, 20], R: [6, 40, 0.42], L: [-60, -30, 0.8], W: [60, 30], a: [-2, 2, 0, 0], b: [2, -2, 0, 0], ex: 2 }, { r: [-1, -0.8, -2.2], t: [28, -12, 0], h: [20, 24] }),
    qlStep: onceA(0.36, [0, { t: [-10, 0, 20] }], [0.5, { t: [-14, 0, 40], y: 30, L: [-60, 20, 0.8], a: [2, 0.6, 1, 20], b: [0, -0.6, 2, 20], al: 2 }], [1, { t: [-6, 0, 0] }]),
    qlKnee: swayA(2, { r: [0, 0, -7.2], t: [24, 0, 0], h: [0, 24], R: [30, -50, 0.9], L: [-30, -50, 0.9], W: [40, -40], ...FEET.knee, ex: 2 }, { t: [30, 0, 0], h: [0, 30] }),
    qlRead: swayA(2.6, { r: [-3, 0, -7.4], t: [16, 0, 0], h: [6, 24], R: [10, -14, 0.6], L: [-16, -14, 0.6], W: [-60, 30], a: [3, 2, 0, 0], b: [2, -2.4, 0, 0] }, { t: [18, 0, 0], h: [-8, 26] }),
  },
  mv: {
    strike: X('Redaction', 'line', {
      an: 'qlStrike',
      rg: 104,
      wd: 26,
      w: 0.58,
      r: 0.5,
      d: 1.1,
      kb: 120,
      dl: [0.2, 0.2],
      on(e) {
        // the line stays on the floor for a moment
        lane(e, e.x + Math.cos(e.aim) * 14, e.y + Math.sin(e.aim) * 12, e.aim, 96, 20, { delay: 0.3, dur: 1.5, m: { k: 'lane', d: 0.5, kb: 40, el: 'ink' } });
      },
    }),
    tick: X('Noted', 'arc', { an: 'qlTick', rg: 52, a: 110, w: 0.36, r: 0.35, d: 0.8, big: 0, kb: 60, st: 90 }),
    tick2: X('Noted', 'arc', { an: 'qlTick', rg: 54, a: 110, w: 0.26, r: 0.4, d: 0.8, big: 0, kb: 100, st: 110 }),
    stamp: X('Seal of Office', 'rain', { an: 'qlStamp', n: 1, rad: 34, area: 0, w: 0.6, r: 0.45, delay: 0.85, shp: 'seal', bs: 1, d: 1.5, leave: (e, x, y) => SETS.office.seal(e, x, y) }),
    stamps: X('Seal of Office', 'rain', { an: 'qlStamp', n: 4, rad: 32, area: 90, w: 0.6, r: 0.5, delay: 0.85, shp: 'seal', d: 1.3, leave: (e, x, y) => rnd() < 0.5 && SETS.office.seal(e, x, y) }),
    notes: X('Margin Note', 'proj', { an: 'qlDot', n: 4, spread: 44, sp: 200, rad: 6, life: 1.4, w: 0.44, r: 0.35, d: 0.7, big: 0, shp: 'quill' }),
    dots: X('Margin Note', 'proj', { an: 'qlDot', n: 3, spread: 20, sp: 240, rad: 6, life: 1.3, w: 0.26, r: 0.4, d: 0.7, big: 0, shp: 'quill' }),
    cols: X('Columns', 'do', {
      an: 'qlStrike',
      w: 0.7,
      r: 0.6,
      d: 1,
      fn(e, m, t) {
        // ruled across the whole floor, then between the lines
        const v = rnd() < 0.5,
          a = v ? Math.PI / 2 : 0,
          p = t || e;
        for (let k = 0; k < 2; k++)
          for (let i = -2; i <= 2; i++) {
            const o = (i + k * 0.5) * 60,
              x = v ? p.x + o : e.hx - 150,
              y = v ? e.hy - 125 : p.y + o * 0.83;
            lane(e, x, y, a, 300, 27, { t: -k * 0.95, delay: 0.95, dur: 1.4, fill: 'along', m: { k: 'lane', d: 0.95, kb: 70, el: 'ink' } });
          }
        Snd.play('scrape');
      },
    }),
    wit: X('Witnesses', 'summon', { an: 'qlTick', w: 0.8, r: 0.4, foe: 'clerk', n: 2, cap: 2, d: 0, tele: 0, frag: 4, ok: e => minions(e) < 1 }),
    tear: X('Torn Page', 'proj', { an: 'qlTear', n: 11, spread: 360, vol: 2, sp: 130, rad: 6, life: 1.9, w: 0.7, r: 0.6, d: 0.7, big: 0, shp: 'page' }),
    sign: X('Signature', 'arc', { an: 'qlSign', rg: 58, a: 130, w: 0.5, r: 0.8, d: 0.6, big: 0, kb: 30, mt: [5, 0.24], run: 66, rc: 80 }),
    step: X('Turn the Page', 'blink', { an: 'qlTear', w: 0.34, r: 0.2, rg: 260, away: 1, d: 0, tele: 0, c: 0.08 }),
    final: X('Final Draft', 'grid', { an: 'qlStrike', n: 5, wd: 15, both: 1, w: 0.8, r: 0.7, d: 1.1 }),
  },
  ans: [['guard', 0.28], ['hop', 0.16]],
  shot: [['guard', 0.4]],
  riposte: ['tick2', 'strike'],
  mash: ['step', 'notes'],
  mashN: 4,
  wake: ['step', 'notes'],
  bark: {
    taunt: ['Spell it. No. Never mind.', 'Late, armed and untidy.', 'I am on page four hundred of you.'],
    stag: ['My... spectacles...', 'That is not... in the...'],
    hurt: ['Mind the binding!'],
  },
  ph: [
    {
      way: 'kite',
      gap: 122,
      rest: [0.6, 1.3],
      taunt: 'qlLook',
      far: ['notes', 'dots'],
      str: [
        [['notes'], 4, 60, 300],
        [['notes', 'dots'], 3, 60, 300, 4],
        [['strike'], 4, 0, 112],
        [['tick', 'tick2'], 4, 0, 62],
        [['stamp'], 3, 40, 300, 4],
        [['tick', 'strike'], 3, 0, 66],
      ],
    },
    {
      way: 'kite',
      gap: 120,
      rest: [0.5, 1.1],
      spd: 1.08,
      set: 'office',
      far: ['step', 'dots'],
      str: [
        [['cols'], 4, 0, 300, 7],
        [['stamp', 'notes'], 5, 40, 300, 3],
        [['strike', 'tick2'], 4, 0, 108],
        [['wit'], 2, 60, 300, 16],
        [['sign'], 3, 0, 84, 5],
        [['tear'], 3, 0, 300, 7],
      ],
    },
    {
      way: 'kite',
      gap: 104,
      rest: [0.35, 0.8],
      spd: 1.2,
      set: 'office',
      look: { cape: null, acc: 'none', gloves: '#17121f', glowEye: '#b9a8ff', hair: 'shaggy', face: 'fierce', wpn: { k: 'quill', c: '#17121f', h: '#5a4a8a' } },
      far: ['step', 'tear'],
      str: [
        [['final'], 4, 0, 300, 8],
        [['stamps', 'dots'], 4, 30, 300, 5],
        [['step', 'tear'], 4, 0, 300, 6],
        [['sign', 'strike'], 4, 0, 84, 3],
        [['cols', 'stamp'], 3, 0, 300, 9],
        [['tick', 'tick2', 'strike'], 4, 0, 66],
      ],
    },
  ],
});

/* ---------- Obasi Reel ----------
   Everything lands on the beat. The feet keep it, the sticks fill it, and from the second song on the sky joins in. */
duel('reel', {
  k: 'sticks',
  stance: { r: [0, 0, -1.6], t: [14, 0, 0], h: [0, -4], R: [36, 14, 0.66], L: [-36, -6, 0.66], W: [-10, 60], O: [10, 30], a: [-1.4, 3, 0, 0], b: [1.4, -3, 0, 0] },
  rel: { r: [0, 0, -0.4], t: [2, 0, 0], R: [40, -20, 0.6], L: [-40, -20, 0.6], W: [-20, 60], O: [20, 60], a: [-0.6, 2.8, 0, 0], b: [0.6, -2.8, 0, 0] },
  ready(p, t, id) {
    // nodding: knees on the beat, sticks between
    const s = Math.sin(t * 10.4 + id),
      k = Math.abs(Math.sin(t * 5.2 + id));
    p[2] -= (1 - k) * 1.5;
    p[8] += (1 - k) * 14;
    p[11] += s * 0.14;
    p[15] -= s * 0.14;
    p[6] += Math.sin(t * 5.2 + id) * 9;
    p[26] += k > 0.8 ? 14 : 0;
  },
  gait: { lift: 1.4, wide: 1.6, bob: 2.6, sway: 1.6, arms: 1.4, lean: 6, nod: 3 },
  guard: { r: [-1, 0, -2], t: [10, 0, 0], h: [0, 8], R: [10, 30, 0.6], L: [-10, 30, 0.6], W: [-60, 50], O: [60, 50], a: [-2.4, 2.8, 0, 0], b: [2.4, -2.8, 0, 0] },
  beat: [0.62, 0.54, 0.46],
  wait: 'reAir',
  greet: 'reSpin',
  roar: 'reCount',
  stag: 'reLost',
  knee: 'reKnee',
  cry: 'drum',
  tip: 'He only ever hits on the beat. Count it.',
  onBeat(e, n) {
    // you can see the time he is keeping
    VFX.add({ k: 'ring', x: e.x, y: e.y, r: n === 3 ? 34 : 24, dur: 0.24, c: n === 3 ? '#fff3b0' : '#d9583f' });
    if (R.boss === e && e.st !== 'stagger' && !R.cine) Snd.play(n === 3 ? 'drum' : 'step');
    if (e.ph < 1 || n !== 1 || e.st === 'stagger' || e.felled) return;
    // struck where you stand, two beats from now
    const m = { k: 'rain', el: 'storm', d: 1, kb: 60, big: 1 };
    blast(e, m, R.p.x, R.p.y, 2 * e.D.beat[e.ph], 24);
    if (e.ph > 1) for (const k of [-1, 1]) blast(e, m, R.p.x + k * 62, R.p.y + rnd.r(-14, 14), 2 * e.D.beat[e.ph], 22);
  },
  anim: {
    reOne: at4([
      [1, { r: [-1, 0, -1.4], t: [4, 0, 50], y: 14, R: [70, 70, 0.94], W: [120, 50], L: [-20, 0, 0.6], O: [10, 40], a: [-3, 2.8, 0, 0], b: [2.4, -2.8, 0, 10] }],
      [2, { r: [3, 0, -2.4], t: [26, 0, -24], y: -10, R: [10, -6, 1], W: [0, -10], L: [-90, 30, 0.8], O: [-120, 60], a: [6, 2.6, 0, 0], b: [-1.6, -2.8, 0, 30], ex: 1 }],
      [3, { r: [3, 0, -2.4], t: [24, 0, -30], y: -10, R: [4, 10, 0.94], W: [0, 20], L: [-100, 40, 0.8], O: [-130, 60], a: [6, 2.6, 0, 0], b: [-1.6, -2.8, 0, 34] }],
    ]),
    reTwo: at4([
      [1, { r: [1, 0, -1.4], t: [4, 0, -50], y: -14, R: [20, 0, 0.6], W: [-10, 40], L: [-70, 70, 0.94], O: [-120, 50], a: [2.4, 2.8, 0, 10], b: [-3, -2.8, 0, 0] }],
      [2, { r: [3, 0, -2.4], t: [26, 0, 24], y: 10, R: [90, 30, 0.8], W: [120, 60], L: [-10, -6, 1], O: [0, -10], a: [-1.6, 2.8, 0, 30], b: [6, -2.6, 0, 0], ex: 1 }],
      [3, { r: [3, 0, -2.4], t: [24, 0, 30], y: 10, R: [100, 40, 0.8], W: [130, 60], L: [-4, 10, 0.94], O: [0, 20], a: [-1.6, 2.8, 0, 34], b: [6, -2.6, 0, 0] }],
    ]),
    reRoll: at4(
      [
        [1, { r: [0, 0, -2.6], t: [24, 0, 0], h: [0, -10], R: [20, 50, 0.7], W: [0, 70], L: [-20, 50, 0.7], O: [0, 70] }],
        [2, { r: [1.6, 0, -2.4], t: [30, 0, -10], h: [0, -14], R: [10, -4, 0.96], W: [0, -10], L: [-20, 44, 0.7], O: [0, 80], a: [3, 2.8, 0, 0], b: [-1, -2.8, 0, 10], ex: 1 }],
        [2.5, { r: [1.6, 0, -2.6], t: [30, 0, 10], h: [0, -14], R: [20, 44, 0.7], W: [0, 80], L: [-10, -4, 0.96], O: [0, -10], a: [2, 2.8, 0, 0], b: [0, -2.8, 0, 10], ex: 1 }],
        [3, { r: [1.6, 0, -2.4], t: [30, 0, -10], h: [0, -14], R: [10, -4, 0.96], W: [0, -10], L: [-20, 44, 0.7], O: [0, 80], a: [3, 2.8, 0, 0], b: [-1, -2.8, 0, 10], ex: 1 }],
      ],
      { cyc: 1 },
    ),
    /* the crack of the rim, sent across the floor */
    reRim: at4([
      [1, { r: [-1, 0, -2], t: [10, 0, 70], y: 26, R: [130, 20, 0.9], W: [170, 20], L: [-10, 10, 0.8], O: [0, 0], a: [-4, 2.8, 0, 0], b: [2.6, -2.8, 0, 0] }],
      [2, { r: [3, 0, -3.4], t: [34, 0, -30], y: -14, R: [30, -30, 1], W: [0, -20], L: [-130, 0, 0.9], O: [-140, 20], a: [8, 2.6, 0, 0], b: [-2.4, -2.8, 0, 46], ex: 1 }],
      [3, { r: [3, 0, -3.6], t: [36, 0, -44], y: -18, R: [10, -34, 1], W: [-20, -20], L: [-140, 0, 0.9], O: [-150, 20], a: [8, 2.6, 0, 0], b: [-2.4, -2.8, 0, 50], ex: 1 }],
    ]),
    /* crash */
    reCym: at4([
      [1, { r: [-1, 0, -0.6], t: [-12, 0, 0], h: [0, -8], R: [100, 30, 1], W: [130, 40], L: [-100, 30, 1], O: [-130, 40], a: [-2, 3, 0, 0], b: [2, -3, 0, 0], ex: 1 }],
      [2, { r: [2, 0, -2], t: [18, 0, 0], h: [0, -4], R: [4, 6, 1], W: [-30, 20], L: [-4, 6, 1], O: [30, 20], a: [4, 3, 0, 0], b: [-1, -3, 0, 20], ex: 1 }],
      [3, { r: [2, 0, -1.6], t: [4, 0, 0], h: [0, -14], R: [70, 30, 1], W: [100, 50], L: [-70, 30, 1], O: [-100, 50], a: [4, 3, 0, 0], b: [-1, -3, 0, 20], ex: 1 }],
    ]),
    /* heel, heel, heel, heel */
    reFloor: at4(
      [
        [1, { r: [0, 0, 0], t: [-6, -10, 0], h: [0, -10], R: [60, 40, 0.9], W: [60, 80], L: [-60, 40, 0.9], O: [-60, 80], a: [3, 2.6, 8, -20], b: [-0.6, -2.4, 0, 0], ex: 4 }],
        [2, { r: [1, 0, -3.4], t: [24, 0, 0], h: [0, 6], R: [40, 0, 0.8], W: [30, 20], L: [-40, 0, 0.8], O: [-30, 20], a: [3, 3, 0, 0], b: [-1.6, -3, 0, 20], ex: 1 }],
        [2.6, { r: [0, 0, 0], t: [-6, 10, 0], h: [0, -10], R: [60, 40, 0.9], W: [60, 80], L: [-60, 40, 0.9], O: [-60, 80], a: [-0.6, 2.4, 0, 0], b: [3, -2.6, 8, -20], ex: 4 }],
        [3, { r: [1, 0, -3.4], t: [24, 0, 0], h: [0, 6], R: [40, 0, 0.8], W: [30, 20], L: [-40, 0, 0.8], O: [-30, 20], a: [-1.6, 3, 0, 20], b: [3, -3, 0, 0], ex: 1 }],
      ],
      { cyc: 1 },
    ),
    /* round the whole kit */
    reSolo: at4(
      [
        [1, { r: [0, 0, -2.6], t: [20, 0, -40], h: [0, -10], R: [30, 60, 0.8], W: [0, 80], L: [-30, 60, 0.8], O: [0, 80], ...FEET.wide }],
        [2, { r: [0, 0, -2], t: [22, 0, 0], R: [10, 0, 1], W: [0, 0], L: [-60, 60, 0.8], O: [-60, 80], ...FEET.wide, sp: 0, ex: 1 }],
        [2.5, { r: [0, 0, -1.6], t: [22, 0, 0], R: [60, 60, 0.8], W: [60, 80], L: [-10, 0, 1], O: [0, 0], ...FEET.wide, sp: -180, ex: 1 }],
        [3, { r: [0, 0, -2], t: [22, 0, 0], R: [10, 0, 1], W: [0, 0], L: [-60, 60, 0.8], O: [-60, 80], ...FEET.wide, sp: -360, ex: 1 }],
        [4, { sp: -360 }],
      ],
      { cyc: 1 },
    ),
    reDive: at4([
      [1, { r: [0, 0, -5], t: [36, 0, 0], h: [0, -20], R: [120, -30, 0.9], W: [150, -10], L: [-120, -30, 0.9], O: [-150, -10], a: [-3, 2.8, 0, 40], b: [3, -2.8, 0, 20], ex: 4 }],
      [2, { r: [0, 0, 1.6], t: [-24, 0, 0], h: [0, -20], R: [30, 80, 1], W: [150, 70], L: [-30, 80, 1], O: [-150, 70], a: [-4, 2, 5, 60], b: [-2, -2, 7, 60], ex: 1 }],
      [3, { r: [2, 0, -5.6], t: [50, 0, 0], R: [20, -30, 1], W: [0, -20], L: [-20, -30, 1], O: [0, -20], a: [4, 3, 0, 0], b: [-2, -3, 0, 40], ex: 1 }],
    ]),
    reFly: onceA(0.6, [0, { t: [-20, 0, 0], h: [0, -20], R: [60, 60, 1], W: [90, 70], L: [-60, 60, 1], O: [-90, 70], a: [-4, 3, 4, 60], b: [-4, -3, 4, 60], ex: 4 }], [1, { t: [40, 0, 0], h: [0, -10], R: [20, 70, 1], W: [0, 90], L: [-20, 70, 1], O: [0, 90], a: [-5, 2, 6, 70], b: [-5, -2, 6, 70], ex: 1 }]),
    /* playing a kit that is not there */
    reAir: {
      d: 1.24,
      loop: 1,
      k: [
        [0, { t: [10, 0, 10], h: [10, 10], R: [30, -10, 0.8], W: [0, 0], L: [-30, 30, 0.6], O: [0, 80] }],
        [0.25, { t: [10, 0, -10], h: [-10, 0], R: [30, 40, 0.6], W: [0, 80], L: [-30, -10, 0.8], O: [0, 0] }],
        [0.5, { t: [10, 0, 20], h: [20, 10], R: [80, 0, 0.9], W: [80, 0], L: [-30, 30, 0.6], O: [0, 80] }],
        [0.75, { t: [-6, 0, 0], h: [0, -16], R: [30, 70, 0.9], W: [0, 88], L: [-30, 70, 0.9], O: [0, 88], ex: 4 }],
        [1, { t: [10, 0, 10], h: [10, 10], R: [30, -10, 0.8], W: [0, 0], L: [-30, 30, 0.6], O: [0, 80] }],
      ],
    },
    reSpin: onceA(1.2, [0, { R: [40, 20, 0.7], W: [0, 80] }], [0.3, { R: [40, 40, 0.8], W: [180, 0], h: [0, -14], ex: 4 }], [0.6, { R: [40, 60, 0.9], W: [0, -80], h: [0, -20], ex: 4 }], [1, { R: [30, 20, 0.8], W: [0, 40], L: [-40, 10, 0.9], O: [0, 10], ex: 4 }]),
    /* click, click, click */
    reCount: {
      d: 0.92,
      k: [
        [0, { t: [-10, 0, 0], h: [0, -16], R: [20, 80, 0.9], W: [-20, 70], L: [-20, 80, 0.9], O: [20, 70] }],
        [0.2, { R: [6, 84, 0.94], W: [-60, 50], L: [-6, 84, 0.94], O: [60, 50], ex: 1 }, 1],
        [0.35, { R: [20, 80, 0.9], W: [-20, 70], L: [-20, 80, 0.9], O: [20, 70] }],
        [0.5, { R: [6, 84, 0.94], W: [-60, 50], L: [-6, 84, 0.94], O: [60, 50], ex: 1 }, 1],
        [0.65, { R: [20, 80, 0.9], W: [-20, 70], L: [-20, 80, 0.9], O: [20, 70] }],
        [1, { r: [0, 0, 0.6], t: [-20, 0, 0], h: [0, -30], R: [70, 50, 1], W: [90, 70], L: [-70, 50, 1], O: [-90, 70], ex: 1 }, 1],
      ],
    },
    /* where did it go? */
    reLost: swayA(1, { r: [0, 1, -2.6], t: [20, 14, 10], h: [-24, 10], R: [50, -40, 0.8], W: [20, -60], L: [-20, 40, 0.4], O: [20, 50], a: [-2, 2.6, 0, 0], b: [1.6, -2.2, 0, 0], ex: 2 }, { r: [0, -1, -3], t: [24, -14, -10], h: [24, 14] }),
    reKnee: swayA(1.4, { r: [0, 0, -7.2], t: [20, 0, 0], h: [0, 16], R: [30, -40, 0.9], W: [10, -50], L: [-30, -40, 0.9], O: [-10, -50], ...FEET.knees, ex: 2 }, { t: [26, 0, 0], h: [0, 24] }),
    /* flat on his back, one foot still keeping time */
    reLie: swayA(1.24, { r: [0, 0, 0], t: [0, 0, 0], h: [20, 0], R: [84, 10, 0.98], L: [-94, 16, 0.98], W: [100, 2], O: [-100, 2], g: 0, a: [0, 3, 0, 20], b: [5, -3.4, 6, 40], fl: -90, al: -11, ex: 4 }, { h: [6, 6], b: [5, -3.4, 5, -10] }),
  },
  mv: {
    one: X('One', 'arc', { an: 'reOne', rg: 52, a: 130, wb: 1, d: 0.95, big: 0, kb: 70, st: 190 }),
    two: X('Two', 'arc', { an: 'reTwo', rg: 52, a: 130, wb: 0.5, d: 0.95, big: 0, kb: 90, st: 190 }),
    roll: X('Roll', 'arc', { an: 'reRoll', rg: 46, a: 120, wb: 1, d: 0.4, big: 0, kb: 24, mt: [6, 0.25], run: 72, rc: 80 }),
    rim: X('Rimshot', 'proj', { an: 'reRim', n: 1, sp: 220, rad: 14, life: 1.2, wb: 1, d: 1.2, kb: 160, shp: 'wave' }),
    rim3: X('Rimshot', 'proj', { an: 'reRim', n: 3, spread: 60, sp: 220, rad: 13, life: 1.2, wb: 1, d: 1.1, kb: 160, shp: 'wave' }),
    floor: X('Four on the Floor', 'do', {
      an: 'reFloor',
      wb: 1,
      rb: 2,
      d: 1,
      mt: [4, 1],
      hard: 1,
      fn(e) {
        R.haz.push({ k: 'ring', own: e, m: { k: 'ring', sp: 190, rg: 150, d: 0.9, kb: 90, el: 'drum', big: 1 }, x: e.x, y: e.y, t: 0, r: 10, dur: 0.8, el: EL.drum, hits: new Set() });
        quake(e.x, e.y, 24, '#ffe08a', 4);
      },
    }),
    cym: X('Cymbal', 'arc', { an: 'reCym', rg: 58, a: 200, wb: 1, d: 1.4, kb: 260, st: 160, nopar: 1 }),
    solo: X('Solo', 'circle', { an: 'reSolo', rg: 60, wb: 1, rb: 2, d: 0.6, big: 0, kb: 70, mt: [6, 0.5], run: 50, hard: 1 }),
    dive: X('Stage Dive', 'leap', { an: 'reDive', lp: 'reFly', rg: 210, rad: 54, wb: 1, d: 1.5, hi: 90, ld: 0.6 }),
  },
  ans: [['side', 0.2], ['guard', 0.2]],
  shot: [['guard', 0.3]],
  riposte: ['cym'],
  mash: ['cym'],
  mashN: 6,
  wake: ['cym'],
  bark: {
    taunt: ['And two, and three, and...', 'You clap on one and three, don’t you?', 'Feel it in your teeth!'],
    stag: ['Where is... the one?', 'I lost... the count...'],
    hurt: ['Off-beat!'],
  },
  ph: [
    {
      way: 'dance',
      step: 0.62,
      gap: 62,
      rest: [0.6, 1.3],
      taunt: 'reSpin',
      far: ['rim', 'one'],
      str: [
        [['one', 'two'], 5, 0, 74],
        [['one', 'two', 'cym'], 4, 0, 74, 3],
        [['rim'], 4, 70, 300, 3],
        [['roll'], 3, 0, 96, 5],
        [['floor'], 3, 0, 120, 8],
      ],
    },
    {
      way: 'dance',
      step: 0.54,
      gap: 62,
      rest: [0.5, 1.1],
      spd: 1.12,
      set: 'band',
      far: ['dive'],
      str: [
        [['one', 'two', 'one', 'two'], 4, 0, 74],
        [['roll', 'cym'], 4, 0, 96, 4],
        [['rim', 'rim3'], 4, 60, 300, 4],
        [['dive', 'cym'], 3, 50, 210, 5],
        [['floor'], 3, 0, 130, 8],
      ],
    },
    {
      way: 'dance',
      step: 0.46,
      gap: 58,
      rest: [0.3, 0.75],
      spd: 1.26,
      set: 'band',
      look: { outfit: 'bare', hairC: '#c9f3ff', glowEye: '#c9f3ff', tattoo: 'sleeve' },
      far: ['dive', 'one'],
      str: [
        [['solo'], 4, 0, 110, 6],
        [['one', 'two', 'roll', 'cym'], 4, 0, 76, 3],
        [['dive', 'one', 'two'], 4, 50, 210, 4],
        [['rim3', 'rim3'], 3, 60, 300, 5],
        [['floor', 'dive'], 3, 0, 140, 9],
      ],
    },
  ],
});

/* ---------- the rink: three cold braziers on a floor of ice ---------- */
const blaze = (g, x, y, z, s, now) => {
  for (const [k, c, w, h] of [
    [0, '#ff7b2e', 6, 20],
    [1, '#ffb347', 4.4, 14],
    [2, '#fff3b0', 2.6, 8],
  ])
    VFX.lens(g, x, y - z + 2, x + Math.sin(now * (11 + k * 3) + x) * 1.6 * s, y - z - (h + Math.sin(now * 9 + k) * 2) * s, w * s, c, 1, 0.3);
};
const brazierArt = lit =>
  pic('set|brazier' + (lit ? 1 : 0), 26, 28, 4, B => {
    B.line('#2c2f3f', 2.2, -7, 0, -3, -12).line('#2c2f3f', 2.2, 7, 0, 3, -12).line('#434960', 2.2, 0, 1.4, 0, -12);
    B.poly('#434960', -9, -20, 9, -20, 6, -11, -6, -11).poly('#626a86', -9, -20, -3, -20, -3, -11, -6, -11).rect(-10, -21.6, 20, 2.4, '#8a93a8');
    if (lit) B.disc(0, -20.6, 7.6, '#ff9a3c', 2.2).disc(0, -20.8, 5, '#ffe08a', 1.4);
    else B.disc(0, -20.6, 7.6, '#1b1330', 2.2).disc(-2, -21, 2.6, '#3a3348', 1.2).disc(2.6, -20.6, 2.4, '#4a4660', 1.1).disc(0, -21.8, 3.2, '#e8fbff', 1);
  });
SETS.rink = {
  light: [0.86, 0.94, 1.06],
  wx: 'snow',
  enter(s, e) {
    s.ice = 122;
    s.cut = [];
    // by a lit fire the floor is wet stone, and you can stand on it
    s.dry = p => things('brazier').some(w => w.lit && dist(w, p) < 42);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU + 0.9,
        o = freeSpot(R.z, s.x + Math.cos(a) * 84, s.y + Math.sin(a) * 62);
      mkThing({
        what: 'brazier',
        x: o.x,
        y: o.y,
        rad: 8,
        hp: 1e9,
        mat: 'clang',
        ours: true,
        solid: 1,
        shade: 9,
        lit: 0,
        cold: 0,
        glow: 0,
        draw(g, X, Y, q, now) {
          putPic(g, brazierArt(q.lit), X, Y);
          if (q.lit) blaze(g, X, Y, 20, clamp((q.till - R.t) / 2, 0.35, 1), now);
        },
        step(q) {
          if (q.lit && R.t > q.till) {
            q.lit = 0;
            q.glow = 0;
            Snd.play('steam');
          }
        },
        hit(q) {
          if (q.lit) return;
          if (q.cold > R.t) return steamAt(q.x, q.y - 14, 4);
          q.lit = 1;
          q.till = R.t + 11;
          q.glow = 84;
          Snd.play('fire');
          VFX.add({ k: 'pop', x: q.x, y: q.y, z: 22, r: 30, dur: 0.3, c: '#ffb347' });
          burst(q.x, q.y, 22, ['#ffe08a', '#ff9a3c', '#fff'], 18, 130, { gl: 1 });
          steamAt(q.x, q.y, 8);
          num(q.x, q.y, 44, 'Thaw!', '#ffe08a', 1);
        },
      });
    }
    toast('Strike a brazier to light it. Thin ice is no good for skates.');
    Snd.play('ice');
    void e;
  },
  step(s, dt, e) {
    if (R.t - (e.glide || -9) < 0.1 || e.st === 'charging') {
      const l = s.cut[s.cut.length - 1];
      if (!l || hypot(l[0] - e.x, l[1] - e.y) > 5) s.cut.push([e.x, e.y, R.t]);
    }
    while (s.cut.length && (s.cut.length > 90 || R.t - s.cut[0][2] > 5)) s.cut.shift();
  },
  draw(g, X, Y, s, now) {
    const x = s.x - X,
      y = s.y - Y,
      k = smooth(clamp(s.t * 1.4, 0, 1));
    g.fillStyle = '#e8fbff';
    g.beginPath();
    g.ellipse(x, y, 126 * k, 105 * k, 0, 0, TAU);
    g.fill();
    g.fillStyle = '#b4dcf0';
    g.beginPath();
    g.ellipse(x, y, 122 * k, 101 * k, 0, 0, TAU);
    g.fill();
    // light lying on it
    g.save();
    g.clip();
    g.fillStyle = '#cdeaf8';
    for (let i = 0; i < 9; i++) {
      const u = x - 130 + i * 34 - ((X * 0.25) % 34);
      g.beginPath();
      g.moveTo(u, y - 110);
      g.lineTo(u + 9 + (i % 3) * 4, y - 110);
      g.lineTo(u - 61 + (i % 3) * 4, y + 110);
      g.lineTo(u - 70, y + 110);
      g.fill();
    }
    g.strokeStyle = '#8fc3df';
    g.lineWidth = 0.7;
    g.beginPath();
    for (let i = 0; i < 9; i++) {
      const u = x + (hash2(i, 3) - 0.5) * 210,
        v = y + (hash2(i, 7) - 0.5) * 170,
        a = hash2(i, 1) * 6;
      g.moveTo(u, v);
      g.lineTo(u + Math.cos(a) * 14, v + Math.sin(a) * 9);
      g.lineTo(u + Math.cos(a + 0.6) * 25, v + Math.sin(a + 0.6) * 16);
    }
    g.stroke();
    // wet stone by the fires
    for (const q of things('brazier')) {
      if (!q.lit && (q.melt || 0) < 0.02) continue;
      q.melt = lerp(q.melt || 0, q.lit ? 1 : 0, 0.05);
      const r = 42 * q.melt;
      g.fillStyle = '#7fb2d1';
      g.beginPath();
      g.ellipse(q.x - X, q.y - Y, r + 3, (r + 3) * 0.8, 0, 0, TAU);
      g.fill();
      g.fillStyle = '#5b7f9c';
      g.beginPath();
      g.ellipse(q.x - X, q.y - Y, r, r * 0.8, 0, 0, TAU);
      g.fill();
      g.fillStyle = '#7698b2';
      for (let i = 0; i < 5; i++) g.fillRect(q.x - X + (hash2(i, 2) - 0.5) * r * 1.3, q.y - Y + (hash2(i, 5) - 0.5) * r + Math.sin(now * 3 + i) * 0.6, 7, 1);
    }
    g.restore();
    // the marks her blades leave
    g.strokeStyle = '#ffffff';
    g.lineWidth = 0.8;
    for (let i = 1; i < s.cut.length; i++) {
      const a = s.cut[i - 1],
        b = s.cut[i];
      if (hypot(a[0] - b[0], a[1] - b[1]) > 26) continue;
      g.globalAlpha = clamp(1 - (R.t - b[2]) / 5, 0, 1);
      g.beginPath();
      g.moveTo(a[0] - X, a[1] - Y);
      g.lineTo(b[0] - X, b[1] - Y);
      g.stroke();
    }
    g.globalAlpha = 1;
  },
};

/* ---------- the office: the floor is a page, and her seals can be sent back ---------- */
const sealArt = () =>
  pic('set|seal', 30, 44, 5, B => {
    B.disc(0, 0, 12, '#8a1f36', 3.2).rect(-12, -9, 24, 9.6, '#c0304a').rect(-12, -9, 6, 9.6, '#e4576a');
    B.disc(0, -9, 12, '#d9455c', 3).rect(-9, -13, 18, 4.6, '#6b4a33').disc(0, -13, 9, '#a97c52', 2.6);
    B.poly('#a97c52', -3.6, -13, 3.6, -13, 2.4, -26, -2.4, -26).poly('#c9975f', -3.6, -13, -1, -13, -0.8, -26, -2.4, -26).ball(0, -30, 6, '#8a4f2d');
  });
SETS.office = {
  light: [1.0, 0.97, 0.94],
  enter() {
    toast('Her seals stay where they fall. Knock one back into her.');
    Snd.play('page');
  },
  /** One of her stamps, left standing where it came down. */
  seal(e, x, y) {
    if (e.felled || things('seal').length > 2) return;
    const o = freeSpot(R.z, x, y);
    mkThing({
      what: 'seal',
      x: o.x,
      y: o.y,
      rad: 12,
      hp: 1e9,
      mat: 'blunt',
      ours: true,
      solid: 1,
      shade: 13,
      life: 6.5,
      run: 0,
      draw(g, X, Y, q) {
        if (q.life < 1.4 && !q.run && (q.life * 9) % 2 < 1) return;
        putPic(g, sealArt(), X, Y);
      },
      step(q, dt) {
        if (!q.run) {
          if ((q.life -= dt) > 0) return;
          q.gone = true;
          return puff(q.x, q.y, '#b9a8ff');
        }
        q.solid = 0;
        q.run -= dt;
        // a long red smear behind it
        if ((q.sm = (q.sm || 0) - dt) <= 0) {
          q.sm = 0.03;
          VFX.disc && part(q.x + rnd.r(-8, 8), q.y + rnd.r(-3, 3), 1, { c: rnd() < 0.6 ? '#c0304a' : '#e4576a', l: 1.6, s: 3.4, vz: 0, g: 0 });
        }
        const wall = moveIn(R.z, q, q.vx * dt, q.vy * dt, 'swim');
        if (dist(q, e) < 20 + e.rad && e.st !== 'broken' && !R.cine) {
          q.gone = true;
          burst(q.x, q.y, 16, ['#c0304a', '#a97c52', '#f3ead6'], 30, 230, { s: 2.6 });
          num(e.x, e.y, 62, 'Countersigned!', '#ffb3bf', 1);
          e.hp = Math.max(1, e.hp - e.max * 0.03);
          e.st = 'idle';
          setStagger(e, 2.8);
          e.vx = q.vx * 0.6;
          e.vy = q.vy * 0.6;
          Snd.play('big');
          hitstop(0.1);
          shake(9);
          return;
        }
        for (const v of R.ents) if (v.kind === 'foe' && !v.dead && dist(v, q) < 17 + v.rad) strike(R.p, v, { an: 'x', k: 'arc', d: 1.4, kb: 320, big: 1, el: 'steel' }, q.x - q.vx * 0.1, q.y - q.vy * 0.1);
        if (wall || q.run <= 0) {
          q.gone = true;
          burst(q.x, q.y, 10, ['#c0304a', '#a97c52'], 20, 170, { s: 2.4 });
          Snd.play('stone');
        }
      },
      hit(q, by, m, dir) {
        if (q.run) return;
        const a = angTo(q, e),
          d = Math.abs(angDiff(dir, a)) < 0.95 ? a : dir;
        q.run = 0.95;
        q.vx = Math.cos(d) * 390;
        q.vy = Math.sin(d) * 340;
        Snd.play('scrape');
        VFX.dust(q.x, q.y, 6, 70);
      },
    });
  },
  step() {},
  draw(g, X, Y, s) {
    // foolscap: ruled, with a red margin
    const k = smooth(clamp(s.t * 1.5, 0, 1)),
      x = s.x - X,
      y = s.y - Y,
      w = 134 * k,
      h = 104;
    g.fillStyle = '#3a2f4a';
    g.fillRect(x - w - 1, y - h - 1, w * 2 + 2, h * 2 + 3);
    g.fillStyle = '#efe5cd';
    g.fillRect(x - w, y - h, w * 2, h * 2);
    g.fillStyle = '#e2d5b6';
    g.fillRect(x + w - 5, y - h, 5, h * 2);
    g.fillRect(x - w, y + h - 3, w * 2, 3);
    g.fillStyle = '#b7c3dd';
    for (let i = 1; i < 15; i++) g.fillRect(x - w, y - h + i * 13.8, w * 2 - 5, 0.8);
    if (w > 100) {
      g.fillStyle = '#d98a94';
      g.fillRect(x - 98, y - h, 1, h * 2);
      g.fillRect(x - 95.6, y - h, 0.6, h * 2);
    }
    // somebody's accounts, long since settled
    g.fillStyle = '#9a90b4';
    for (let i = 1; i < 14; i++) {
      const n = 40 + hash2(i, 4) * 130;
      for (let u = 0; u < n; u += 9 + hash2(i, u) * 7) if (-88 + u < w - 12) g.fillRect(x - 88 + u, y - h + i * 13.8 - 3.6 + hash2(u, i) * 1.2, 4 + hash2(u, 3) * 6, 1.1);
    }
    for (const [u, v, r] of [
      [70, -40, 5],
      [-50, 58, 4],
      [92, 66, 7],
    ])
      if (u < w) VFX.dot(g, x + u, y + v, r, '#cfc3a6');
  },
};

/* ---------- the band: three war drums, and a storm for a fourth ---------- */
const kitArt = on =>
  pic('set|kit' + (on ? 1 : 0), 42, 40, 6, B => {
    B.disc(0, 0, 16, '#6b2a22', 5).rect(-16, -22, 32, 22, '#a8412c').rect(-16, -22, 7, 22, '#c9583c').rect(9, -22, 7, 22, '#7d2f24');
    for (let i = -3; i < 3; i++) B.line('#f2c14e', 1.2, i * 5.3, -19, i * 5.3 + 2.6, -1, i * 5.3 + 5.3, -19);
    B.rect(-16.4, -3, 32.8, 2.4, '#5a3524').disc(0, -22, 17.4, '#5a3524', 6.4).disc(0, -22.8, 15.4, on ? '#fff3c4' : '#d9c9a6', 5.4).disc(-2, -23.6, 8, on ? '#ffffff' : '#e8dcc0', 2.6);
  });
const lightning = (x, y, big) => {
  stage({
    x,
    y,
    quiet: 1,
    noShade: 1,
    n: 0.24,
    draw(g, X, Y, q) {
      VFX.bolt(g, X + 26, Y - 260, X, Y, EL.storm, big ? 1.6 : 1);
      void q;
    },
    step(q, dt) {
      if ((q.n -= dt) <= 0) q.gone = true;
    },
  });
  flash(big ? 0.7 : 0.4, '#dff3ff');
  Snd.play('thunder');
  shake(big ? 10 : 5);
  VFX.decal(x, y, big ? 26 : 16);
  burst(x, y, 6, ['#dff3ff', '#ffe08a', '#fff'], big ? 34 : 16, 210, { gl: 1 });
};
SETS.band = {
  light: [0.7, 0.7, 0.88],
  wx: 'storm',
  enter(s) {
    s.cool = R.t + 3;
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU - 0.52,
        o = freeSpot(R.z, s.x + Math.cos(a) * 102, s.y + Math.sin(a) * 72);
      mkThing({
        what: 'drum',
        x: o.x,
        y: o.y,
        rad: 15,
        hp: 1e9,
        mat: 'blunt',
        ours: true,
        solid: 1,
        shade: 17,
        draw(g, X, Y, q, now) {
          const on = s.cool < R.t,
            k = on ? Math.abs(Math.sin(now * 5)) : 0;
          putPic(g, kitArt(on), X, Y);
          if (on) {
            g.globalAlpha = 0.35 + k * 0.5;
            g.strokeStyle = '#ffe08a';
            g.lineWidth = 1.2;
            g.beginPath();
            g.ellipse(X, Y - 22.8, 17 + k * 3, 6 + k * 1.2, 0, 0, TAU);
            g.stroke();
            g.globalAlpha = 1;
          }
        },
        hit(q) {
          const e = s.own;
          Snd.play('drum');
          VFX.add({ k: 'ring', x: q.x, y: q.y, r: 40, dur: 0.35, c: '#ffe08a' });
          if (s.cool > R.t || e.st === 'broken' || R.cine) return;
          // one he had not counted
          s.cool = R.t + 9;
          for (let i = 1; i < 6; i++) VFX.add({ k: 'ring', x: q.x, y: q.y, r: 50 * i, dur: 0.3 + i * 0.06, c: '#ffe08a' });
          num(e.x, e.y, 66, 'Off-beat!', '#ffe08a', 1);
          for (const h of R.haz) if (h.own === e && h.k === 'blast' && h.t < h.delay) h.dur = h.t;
          e.bt = -1;
          e.st = 'idle';
          setStagger(e, 2.2);
          Snd.play('big');
          shake(8);
        },
      });
    }
    toast('Strike one of the big drums to throw him off the beat.');
  },
  step() {},
};

/** Out of the water again, wherever that is. */
const surface = e => {
  e.sunk = 0;
  e.hidden = false;
  burst(e.x, e.y, 8, ['#7fe0e0', '#d8f6f2', '#fff'], 30, 230, { g: 340 });
  ringFx(e.x, e.y, 40, '#d8f6f2');
  Snd.play('splash');
};
/* ---------- Juno Halloway ----------
   Moves like something the water is carrying. Comes in on a swell, goes out with it, and is behind you when it breaks. */
duel('halloway', {
  k: 'blade',
  stance: { r: [0, 0, -2.6], t: [18, 0, -10], y: -14, h: [12, -8], R: [70, -40, 0.94], L: [-70, -40, 0.94], W: [150, -14], O: [-150, -14], a: [3.4, 2.2, 0, 0], b: [-3.6, -2, 0, 20] },
  rel: { r: [0, 0.6, 0], t: [-4, 6, 0], h: [0, -8], R: [40, -60, 0.9], L: [-60, -50, 0.6], W: [30, -70], O: [-50, -60], a: [-0.4, 1.8, 0, 0], b: [1.2, -1.8, 0, 0] },
  ready(p, t, id) {
    // riding a swell
    const s = Math.sin(t * 1.9 + id),
      c = Math.cos(t * 1.9 + id);
    p[2] += s * 1.1;
    p[1] += c * 1.1;
    p[5] -= c * 6;
    p[10] += s * 12;
    p[14] += c * 12;
    p[18] += s * 10;
    p[21] += c * 10;
  },
  gait: { lift: 0.3, sway: 1.6, bob: 0.4, arms: 0.5, lean: 8, len: 1.5 },
  guard: { r: [-1, 0, -2.4], t: [8, 0, 0], R: [14, 20, 0.7], L: [-14, 20, 0.7], W: [-50, 40], O: [50, 40], a: [-3, 2.2, 0, 0], b: [3, -2, 0, 0] },
  runp: { r: [1, 0, -3.4], t: [34, 0, 0], h: [0, -20], R: [110, -20, 1], L: [-110, -20, 1], W: [160, -10], O: [-160, -10], ex: 4 },
  wait: 'haCoin',
  greet: 'haCoin',
  roar: 'haRise',
  stag: 'haCough',
  knee: 'haKnee',
  hop: 'haSlip',
  cry: 'water',
  tip: 'When she turns to water, look behind you.',
  /* with the tide in, this is her floor and not yours */
  tick(e, t, d, dt) {
    const w = R.set ? R.set.water || 0 : 0;
    e.spd = BOSS.halloway.spd * (1 + w * 0.3);
    if (e.sunk && R.t >= e.sunk) surface(e);
    if (e.st === 'charging')
      for (const k of [-1, 1])
        if (often(70, dt)) part(e.x - Math.cos(e.aim) * 6 - Math.sin(e.aim) * k * 12, e.y + Math.cos(e.aim) * k * 9, rnd.r(0, 8), { vx: -Math.sin(e.aim) * k * 70 - Math.cos(e.aim) * 60, vy: Math.cos(e.aim) * k * 50, vz: rnd.r(40, 110), g: 260, c: rnd.pick(['#d8f6f2', '#7fe0e0', '#fff']), l: 0.5, s: rnd.r(2, 4) });
    if (w > 0.5 && e.st === 'idle' && often(7, dt)) part(e.x + rnd.r(-8, 8), e.y, 1, { vx: rnd.r(-30, 30), vz: rnd.r(20, 70), g: 240, c: '#d8f6f2', l: 0.4, s: 1.6 });
  },
  anim: {
    /* the two of them cross in front of you */
    haCross: at4([
      [1, { r: [-1, 0, -2.4], t: [-6, 0, 0], h: [0, 4], R: [100, 40, 0.96], L: [-100, 40, 0.96], W: [130, 40], O: [-130, 40], a: [-4, 2.2, 0, 0], b: [2.6, -2, 0, 0] }],
      [2, { r: [3, 0, -3.4], t: [26, 0, 0], R: [-10, -10, 0.94], L: [10, -10, 0.94], W: [-50, -20], O: [50, -20], a: [6, 2, 0, 0], b: [-2, -2, 0, 40], ex: 1 }],
      [3, { r: [3.4, 0, -3.6], t: [30, 0, 0], R: [-50, -20, 0.8], L: [50, -20, 0.8], W: [-110, -20], O: [110, -20], a: [6, 2, 0, 0], b: [-2, -2, 0, 44], ex: 1 }],
    ]),
    /* and open again, going away */
    haWash: at4([
      [1, { r: [2, 0, -4], t: [34, 0, 0], h: [0, -10], R: [-50, -20, 0.8], L: [50, -20, 0.8], W: [-110, -20], O: [110, -20], a: [5, 2, 0, 0], b: [-2, -2, 0, 40] }],
      [2, { r: [-1, 0, -2], t: [-10, 0, 0], R: [60, 10, 1], L: [-60, 10, 1], W: [60, 10], O: [-60, 10], a: [-1, 2, 2, 0], b: [2.4, -2, 0, 0], ex: 4 }],
      [3, { r: [-2, 0, -1.6], t: [-18, 0, 0], R: [110, 20, 1], L: [-110, 20, 1], W: [130, 20], O: [-130, 20], a: [-5, 2, 0, 0], b: [2, -2, 0, 20], ex: 4 }],
    ]),
    haCut: at4([
      [1, { r: [-1, 0, -2.4], t: [4, 0, 66], y: 24, R: [120, 20, 0.96], W: [160, 20], L: [-20, -20, 0.8], O: [-20, -30], a: [-4, 2.2, 0, 0], b: [3, -2, 0, 0] }],
      [2, { r: [3, 0, -3], t: [20, 0, -10], y: -8, R: [10, -6, 1], W: [0, -4], L: [-90, -30, 0.9], O: [-140, -10], a: [7, 2, 0, 0], b: [-2, -2, 0, 40], ex: 1 }],
      [3, { r: [3.4, 0, -3.2], t: [22, 0, -70], y: -26, R: [-60, -20, 0.96], W: [-110, -16], L: [-120, -30, 0.9], O: [-160, -10], a: [7, 2, 0, 0], b: [-2, -2, 0, 44] }],
    ]),
    haCut2: at4([
      [1, { r: [2, 0, -3], t: [20, 0, -70], y: -26, R: [-60, -20, 0.9], W: [-110, -16], L: [-120, 0, 0.96], O: [-160, 10], a: [7, 2, 0, 0], b: [-2, -2, 0, 40] }],
      [2, { r: [3.4, 0, -3], t: [18, 0, 10], y: 8, R: [80, -10, 0.96], W: [130, 0], L: [-10, -4, 1], O: [0, 0], a: [-1, 2, 0, 40], b: [7, -2, 0, 0], ex: 1 }],
      [3, { r: [3.6, 0, -3], t: [18, 0, 70], y: 26, R: [120, 0, 0.96], W: [160, 0], L: [60, -14, 0.96], O: [110, -10], a: [-1, 2, 0, 44], b: [7, -2, 0, 0] }],
    ]),
    /* hauling on something that is not there */
    haTow: at4([
      [1, { r: [2, 0, -2], t: [26, 0, 0], h: [0, -10], R: [20, 10, 1], L: [-20, 10, 1], W: [10, 60], O: [-10, 60], a: [5, 2.2, 0, 0], b: [-3, -2, 0, 20], ex: 1 }],
      [2, { r: [-3, 0, -3], t: [-16, 0, 0], R: [60, -20, 0.6], L: [-60, -20, 0.6], W: [100, 40], O: [-100, 40], a: [4, 2.2, 0, -20], b: [-4, -2, 0, 0], ex: 1 }],
      [3, { r: [-3.4, 0, -3.4], t: [-20, 0, 0], R: [80, -26, 0.6], L: [-80, -26, 0.6], W: [130, 30], O: [-130, 30], a: [4, 2.2, 0, -20], b: [-4, -2, 0, 0], ex: 1 }],
    ]),
    /* both arms up from the knees, and the sea with them */
    haBreak: at4([
      [1, { r: [0, 0, -5.4], t: [44, 0, 0], h: [0, 10], R: [60, -60, 0.96], L: [-60, -60, 0.96], W: [80, -70], O: [-80, -70], a: [-3, 2.6, 0, 20], b: [3, -2.4, 0, 0] }],
      [2, { r: [2, 0, 0], t: [-10, 0, 0], h: [0, -6], R: [26, 40, 1], L: [-26, 40, 1], W: [10, 60], O: [-10, 60], a: [5, 2.2, 0, 0], b: [-2, -2, 0, 30], ex: 1 }],
      [3, { r: [2, 0, 0.6], t: [-20, 0, 0], h: [0, -14], R: [50, 70, 1], L: [-50, 70, 1], W: [40, 86], O: [-40, 86], a: [5, 2.2, 0, 0], b: [-2, -2, 0, 34], ex: 1 }],
    ]),
    haWhirl: at4(
      [
        [1, { r: [0, 0, -4], t: [20, 0, 50], y: 20, R: [110, -20, 0.9], L: [-20, -20, 0.8], W: [170, -10], O: [-10, -10], ...FEET.wide }],
        [2, { r: [0, 0, -2], t: [12, 0, 0], R: [84, -4, 1], L: [-84, -4, 1], W: [84, -4], O: [-84, -4], a: [1, 1.6, 0, 20], b: [-1, -1.6, 1, 30], sp: 0, ex: 4 }],
        [3, { r: [0, 0, -2], t: [12, 0, 0], R: [84, -4, 1], L: [-84, -4, 1], W: [84, -4], O: [-84, -4], a: [1, 1.6, 0, 20], b: [-1, -1.6, 1, 30], sp: -360, ex: 4 }],
        [4, { sp: -360 }],
      ],
      { cyc: 1 },
    ),
    /* standing on the crest of it */
    haSurf: swayA(0.5, { r: [0, 0, -2.6], t: [10, 14, 60], y: 60, h: [-50, -6], R: [80, 20, 1], L: [-80, 10, 1], W: [80, 30], O: [-80, 20], a: [5, 1.6, 0, 0], b: [-5, -1.6, 0, 0], al: 7, ex: 4 }, { t: [10, -14, 60], R: [80, 0, 1], L: [-80, 30, 1], al: 9 }),
    haRise: onceA(
      1,
      [0, { r: [0, 0, -5], t: [40, 0, 0], h: [0, 20], R: [40, -60, 0.9], L: [-40, -60, 0.9], W: [40, -70], O: [-40, -70], ...FEET.wide }],
      [0.4, { r: [0, 0, 0.8], t: [-16, 0, 0], h: [0, -22], R: [80, 60, 1], L: [-80, 60, 1], W: [90, 76], O: [-90, 76], ...FEET.wide, al: 2, ex: 4 }, 1],
      [1, { r: [0, 0, 0.6], t: [-14, 0, 0], h: [0, -20], R: [84, 50, 1], L: [-84, 50, 1], W: [90, 70], O: [-90, 70], ...FEET.wide, ex: 4 }],
    ),
    haStab: at4([
      [1, { r: [0, 0, -1], t: [-14, 0, 0], h: [0, 6], R: [10, 76, 0.96], L: [-10, 76, 0.96], W: [0, -70], O: [0, -70], a: [-2, 2, 0, 30], b: [2, -2, 0, 0], al: 2, ex: 1 }],
      [2, { r: [2, 0, -4], t: [40, 0, 0], h: [0, 0], R: [6, -10, 1], L: [-6, -10, 1], W: [0, -50], O: [0, -50], a: [5, 2.2, 0, 0], b: [-2, -2, 0, 40], ex: 1 }],
      [3, { r: [2, 0, -4.6], t: [46, 0, 0], h: [0, 0], R: [6, -20, 1], L: [-6, -20, 1], W: [0, -50], O: [0, -50], a: [5, 2.2, 0, 0], b: [-2, -2, 0, 44], ex: 1 }],
    ]),
    /* walking a coin over her knuckles */
    haCoin: {
      d: 2.2,
      loop: 1,
      k: [
        [0, { r: [0, 1, 0], t: [-6, 8, 10], h: [10, 14], R: [30, 0, 0.6], W: [40, 60], L: [-50, -60, 0.6], a: [-0.6, 1.4, 0, 0], b: [2, -2.2, 0, 0] }],
        [0.3, { h: [10, 14], R: [30, 6, 0.6], W: [80, 60], L: [-50, -60, 0.6] }],
        [0.5, { r: [0, 1, 0.4], t: [-10, 8, 10], h: [10, -16], R: [30, 30, 0.7], W: [40, 80], L: [-50, -60, 0.6], ex: 4 }],
        [0.8, { h: [10, -8], R: [30, 10, 0.66], W: [30, 60], L: [-50, -60, 0.6], ex: 4 }],
        [1, { r: [0, 1, 0], t: [-6, 8, 10], h: [10, 14], R: [30, 0, 0.6], W: [40, 60], L: [-50, -60, 0.6], a: [-0.6, 1.4, 0, 0], b: [2, -2.2, 0, 0] }],
      ],
    },
    /* bringing up half the harbour */
    haCough: swayA(0.9, { r: [-1, 0, -3.4], t: [44, 0, 0], h: [0, 20], R: [30, -56, 0.8], L: [-10, 14, 0.44], W: [30, -70], O: [20, 40], a: [-3, 2.4, 0, 10], b: [3, -2.2, 0, 0], ex: 1 }, { t: [58, 0, 0], h: [0, 34], ex: 2 }),
    haSlip: onceA(0.36, [0, { r: [0, 0, -2], t: [10, -20, 0] }], [0.5, { r: [0, 0, -5], t: [30, 26, 0], R: [110, -20, 1], L: [-110, 10, 1], W: [150, -10], O: [-150, 10], a: [3, 2.6, 0, 0], b: [-4, -3, 0, 50] }], [1, { t: [14, 0, 0] }]),
    haKnee: swayA(2, { r: [0, 0, -7.2], t: [22, 0, 0], h: [0, 20], R: [30, -50, 0.96], L: [-20, -46, 0.7], W: [10, -60], O: [-60, -40], ...FEET.knee, ex: 2 }, { t: [30, 0, 0], h: [0, 28] }),
    haSit: swayA(2.4, { r: [-3, 0, -7.4], t: [4, 0, 0], h: [0, 0], R: [60, -50, 0.9], L: [-20, -20, 0.7], W: [90, -10], O: [-60, -30], ...FEET.sit, ex: 4 }, { t: [0, 0, 0], h: [6, -8] }),
  },
  mv: {
    cross: X('Cross-Current', 'arc', { an: 'haCross', rg: 52, a: 130, w: 0.42, r: 0.35, d: 0.95, big: 0, kb: 60, st: 220 }),
    cut: X('Ebb', 'arc', { an: 'haCut', rg: 54, a: 130, w: 0.34, r: 0.3, d: 0.8, big: 0, kb: 50, st: 210 }),
    cut2: X('Flow', 'arc', { an: 'haCut2', rg: 54, a: 130, w: 0.24, r: 0.35, d: 0.8, big: 0, kb: 60, st: 180 }),
    wash: X('Backwash', 'arc', { an: 'haWash', rg: 60, a: 170, w: 0.3, r: 0.4, d: 1.1, kb: 170, on: (e, m, t) => t && hop(e, t, 270) }),
    tow: X('Undertow', 'pull', { an: 'haTow', rg: 190, w: 0.6, r: 0.25, d: 0.4, rc: 190, c: 0.12 }),
    breaker: X('Breaker', 'wave', { an: 'haBreak', n: 1, sp: 190, rg: 280, rad: 20, w: 0.6, r: 0.5, d: 1.2, kb: 200 }),
    breakers: X('Breaker', 'wave', { an: 'haBreak', n: 3, sp: 190, rg: 280, rad: 17, w: 0.66, r: 0.5, d: 1.1, kb: 200 }),
    whirl: X('Whirl', 'circle', { an: 'haWhirl', rg: 56, w: 0.5, r: 0.6, d: 0.55, big: 0, kb: 60, mt: [5, 0.2], run: 96, rc: 90 }),
    surf: X('Ride the Wave', 'charge', { an: 'haCross', rn: 'haSurf', w: 0.5, r: 0.45, dur: 0.75, sp: 380, d: 1.2, kb: 220, steer: 1.1 }),
    rise: X('Rising Water', 'rain', { an: 'haRise', n: 6, rad: 26, area: 84, w: 0.6, r: 0.5, delay: 0.8, d: 1.1 }),
    crew: X('Drowned Crew', 'summon', { an: 'haRise', w: 0.8, r: 0.4, foe: 'drowned', n: 2, cap: 2, d: 0, tele: 0, frag: 4, ok: e => minions(e) < 1 }),
    dip: X('Deep Water', 'do', {
      an: 'haKnee',
      w: 0.36,
      r: 0.05,
      d: 0,
      tele: 0,
      c: 0.02,
      rc: 300,
      fn(e, m, t) {
        // she goes down where she stands, and comes up behind you
        burst(e.x, e.y, 6, ['#7fe0e0', '#2f86a3', '#fff'], 34, 190, { g: 320 });
        ringFx(e.x, e.y, 30, '#d8f6f2');
        Snd.play('splash');
        const q = t || R.p,
          a = q.kind === 'player' ? (q.f > 0 ? Math.PI : 0) : angTo(e, q),
          s = freeSpot(R.z, q.x + Math.cos(a) * 32, q.y + 2);
        e.x = s.x;
        e.y = s.y;
        e.vx = e.vy = 0;
        e.sunk = R.t + 0.3;
        e.hidden = true;
        e.inv = Math.max(e.inv || 0, 0.32);
        ringFx(e.x, e.y, 26, '#7fe0e0');
      },
    }),
    stab: X('Third Time', 'arc', { an: 'haStab', rg: 48, a: 130, w: 0.5, r: 0.7, d: 1.6, kb: 180 }),
  },
  ans: [['side', 0.24], ['parry', 0.14], ['dip+stab', 0.12]],
  shot: [['side', 0.3], ['dip+stab', 0.2]],
  riposte: ['cross', 'wash'],
  mash: ['wash', 'breaker'],
  mashN: 5,
  wake: ['wash'],
  bark: {
    taunt: ['Come in, the water is lovely.', 'You are already wet to the knee.', 'Twice! And I came back both times bored.'],
    stag: ['*cough* ...harbour water...', 'Not... on DRY land...'],
    hurt: ['Mind the hat.'],
  },
  ph: [
    {
      way: 'drift',
      gap: 70,
      rest: [0.55, 1.2],
      far: ['breaker', 'surf'],
      str: [
        [['cut', 'cut2'], 4, 0, 78],
        [['cut', 'cut2', 'wash'], 4, 0, 78],
        [['cross', 'wash'], 3, 0, 76],
        [['tow', 'cross'], 3, 60, 190, 6],
        [['breaker'], 3, 60, 300, 4],
        [['dip', 'stab'], 3, 40, 240, 7],
      ],
    },
    {
      way: 'drift',
      gap: 72,
      rest: [0.45, 1],
      set: 'tide',
      far: ['surf', 'cross'],
      str: [
        [['cut', 'cut2', 'cross'], 4, 0, 80],
        [['whirl'], 3, 0, 100, 5],
        [['surf', 'cut2'], 4, 70, 300, 4],
        [['tow', 'whirl'], 3, 60, 190, 7],
        [['rise'], 3, 0, 300, 7],
        [['dip', 'stab'], 3, 40, 260, 6],
        [['crew'], 2, 60, 300, 18],
      ],
    },
    {
      way: 'drift',
      gap: 66,
      rest: [0.3, 0.75],
      set: 'tide',
      look: { hat: 'none', hairC: '#c9f7ee', topC: '#1d6f7e', cape: null, glowEye: '#ffffff', skin: '#8fd0cf' },
      far: ['surf', 'whirl'],
      str: [
        [['dip', 'stab', 'dip', 'stab'], 4, 0, 260, 7],
        [['cut', 'cut2', 'cut', 'cross', 'wash'], 4, 0, 80],
        [['surf', 'surf', 'cross'], 4, 70, 300, 5],
        [['breakers', 'surf'], 3, 60, 300, 6],
        [['rise', 'tow', 'whirl'], 3, 40, 220, 9],
      ],
    },
  ],
});

/* ---------- The Bellringer ----------
   The hammer swings under him like a pendulum, and he walks when it lets him. Slow, vast, and never out of time. */
duel('ringer', {
  k: 'heavy',
  stance: { r: [0, 0, -1.6], t: [22, 0, 0], h: [0, 0], R: [6, -50, 0.96], W: [0, -46], g: 1, go: 4, a: [-1.4, 3.2, 0, 0], b: [1.4, -3.2, 0, 0] },
  rel: { r: [0, 0, -1], t: [26, 0, 0], h: [0, 10], R: [4, -54, 0.96], W: [0, -50], g: 1, go: 4, a: [-1, 3.2, 0, 0], b: [1, -3.2, 0, 0] },
  ready(p, t, id) {
    // tick ... tock
    const s = Math.sin(t * 2.1 + id);
    p[9] += s * 30;
    p[17] += s * 64;
    p[18] += Math.abs(s) * 14;
    p[6] += s * 16;
    p[1] += s * 0.8;
    p[5] -= s * 4;
  },
  gait: { lift: 1.3, wide: 1.9, bob: 2, sway: 3, arms: 0, lean: 6, len: 0.9, nod: 0.4 },
  guard: { r: [-1, 0, -2.4], t: [10, 0, 0], h: [0, 10], R: [10, 10, 0.7], W: [0, 86], g: 1, go: 5, a: [-3, 3, 0, 0], b: [3, -3, 0, 0] },
  runp: { r: [2, 0, -3], t: [40, 0, 0], R: [80, -40, 0.9], W: [160, -20], ...H2 },
  wait: 'riHang',
  greet: 'riNod',
  roar: 'riToll',
  stag: 'riHead',
  knee: 'riKnee',
  cry: 'bell',
  slow: 1,
  push: 1,
  tip: 'He swings like a pendulum. Step in as it passes you.',
  foot(e) {
    if (dist(e, R.p) < 260) shake(2);
    VFX.dust(e.x, e.y + 2, 3, 40);
    if (dist(e, R.p) < 180) Snd.play('step');
  },
  anim: {
    /* up over the bell of his own head, and the hour strikes */
    riToll: at4([
      [1, { r: [-1, 0, 1], t: [-24, 0, 0], h: [0, -10], R: [6, 84, 0.96], W: [180, 20], ...H2, ...FEET.back, ex: 1 }],
      [2, { r: [2, 0, -6], t: [50, 0, 0], R: [0, -16, 1], W: [0, -20], ...H2, ...FEET.right, ex: 1 }],
      [3, { r: [2, 0, -6.4], t: [54, 0, 0], R: [0, -26, 1], W: [0, -24], ...H2, ...FEET.right, ex: 1 }],
    ]),
    /* across, and back, and across */
    riPend: at4(
      [
        [1, { r: [-1, 1, -2], t: [18, 0, 76], y: 30, R: [100, -40, 0.96], W: [150, -10], ...H2, ...FEET.wide }],
        [2, { r: [1, 0, -3.4], t: [28, 0, 0], R: [6, -50, 1], W: [0, -34], ...H2, ...FEET.wide, ex: 1 }],
        [2.35, { r: [2, -1, -2], t: [18, 0, -80], y: -30, R: [-80, -20, 0.96], W: [-140, 16], ...H2, ...FEET.right }],
        [2.6, { r: [2, -1, -2], t: [18, 0, -84], y: -32, R: [-84, -16, 0.96], W: [-150, 20], ...H2, ...FEET.right }],
        [3, { r: [1, 0, -3.4], t: [28, 0, 0], R: [6, -50, 1], W: [0, -34], ...H2, ...FEET.wide, ex: 1 }],
        [3.4, { r: [1, 1, -2], t: [18, 0, 80], y: 30, R: [100, -20, 0.96], W: [150, 14], ...H2, ...FEET.left }],
      ],
      { cyc: 1 },
    ),
    riBack: at4([
      [1, { r: [2, 0, -3], t: [24, 0, -100], y: -46, R: [-84, -16, 0.96], W: [-170, 0], ...H2, ...FEET.right }],
      [2, { r: [3, 0, -2.4], t: [12, 0, 0], y: 0, R: [10, 0, 1], W: [0, 0], ...H2, ...FEET.left, ex: 1 }],
      [3, { r: [3, 0, -1.6], t: [0, 0, 100], y: 60, R: [120, 20, 1], W: [150, 30], ...H2, ...FEET.left, ex: 1 }],
    ]),
    /* a rope nobody can see, hand over hand */
    riRope: at4([
      [1, { r: [0, 0, 1], t: [-14, 0, 0], h: [0, -16], R: [10, 84, 1], L: [-10, 60, 0.9], W: [100, -60], g: 0, a: [-1, 3, 0, 20], b: [1, -3, 0, 10], al: 1 }],
      [2, { r: [0, 0, -4.6], t: [36, 0, 0], h: [0, 10], R: [10, -30, 0.8], L: [-10, -40, 0.8], W: [110, -60], g: 0, ...FEET.wide, ex: 1 }],
      [3, { r: [0, 0, -5], t: [40, 0, 0], h: [0, 14], R: [10, -40, 0.8], L: [-10, -50, 0.8], W: [110, -60], g: 0, ...FEET.wide, ex: 1 }],
    ]),
    /* he goes up, and what comes down is a bell */
    riLeap: at4([
      [1, { r: [0, 0, -6], t: [44, 0, 0], h: [0, -10], R: [80, -50, 0.9], W: [140, -40], ...H2, ...FEET.wide }],
      [2, { r: [0, 0, 1.6], t: [-10, 0, 0], h: [0, -20], R: [10, 80, 1], W: [0, 88], ...H2, a: [-2, 2.6, 3, 40], b: [1, -2.6, 5, 30], ex: 1 }],
      [3, { r: [0, 0, -7], t: [56, 0, 0], h: [0, 10], R: [4, -40, 1], W: [0, -70], ...H2, ...FEET.wide, ex: 1 }],
    ]),
    riFall: onceA(0.7, [0, { r: [0, 0, 0], t: [10, 0, 0], h: [0, 0], R: [60, 40, 0.8], L: [-60, 40, 0.8], W: [0, 88], g: 0, a: [-1, 2.6, 5, 40], b: [1, -2.6, 5, 40] }], [1, { r: [0, 0, -2], t: [40, 0, 0], h: [0, 30], R: [30, -40, 0.7], L: [-30, -40, 0.7], W: [0, 80], g: 0, a: [2, 2.6, 8, 20], b: [2, -2.6, 8, 20], sp: 180 }]),
    /* he strikes his own head */
    riRing: at4([
      [1, { r: [0, 0, 0], t: [-10, 0, 40], h: [0, -8], R: [100, 40, 0.8], W: [100, 70], g: 0, L: [-70, 0, 0.8], ...FEET.wide }],
      [1.7, { r: [0, 0, 0], t: [-4, 0, 10], h: [0, 0], R: [60, 70, 0.5], W: [-60, 60], g: 0, L: [-70, 0, 0.8], ...FEET.wide }],
      [2, { r: [0, 0, -0.6], t: [0, 0, -10], h: [-30, 6], R: [40, 70, 0.46], W: [-80, 50], g: 0, L: [-90, 20, 1], ...FEET.wide, ex: 1 }],
      [3, { r: [0, 0, -0.4], t: [-6, 0, 20], h: [20, -4], R: [80, 40, 0.8], W: [60, 70], g: 0, L: [-90, 20, 1], ...FEET.wide, ex: 1 }],
    ]),
    /* hands on his head, trying to stop it */
    riHead: swayA(0.5, { r: [-1, 0.8, -3], t: [30, 14, 0], h: [-16, 14], R: [30, 60, 0.6], L: [-30, 60, 0.6], W: [90, -60], g: 0, a: [-2, 3, 0, 0], b: [2, -3, 0, 0] }, { r: [-1, -0.8, -3.2], t: [34, -14, 0], h: [16, 18] }),
    riNod: onceA(1.4, [0, { h: [0, 14] }], [0.3, { t: [10, 0, 0], h: [0, -14] }], [0.55, { t: [34, 0, 0], h: [0, 26] }, 1], [1, { t: [20, 0, 0], h: [0, 4] }]),
    riHang: swayA(3, { r: [0, -0.8, -1], t: [28, 4, -8], h: [0, 24], R: [-20, -52, 0.96], W: [-46, -46], g: 1, go: 4, a: [-1, 3.2, 0, 0], b: [1, -3.2, 0, 0] }, { r: [0, 0.8, -1], t: [28, -4, 8], R: [30, -52, 0.96], W: [46, -46] }),
    riKnee: swayA(3, { r: [0, 0, -7], t: [36, 0, 0], h: [0, 24], R: [10, -20, 0.8], W: [0, -86], ...H2, ...FEET.knee }, { t: [42, 0, 0], h: [0, 32] }),
    /* twelve */
    riMid: at4(
      [
        [1, { r: [0, 0, 1.4], t: [-24, 0, 0], h: [0, -20], R: [8, 86, 1], W: [0, 88], ...H2, ...FEET.wide, al: 1, ex: 1 }],
        [2, { r: [0, 0, -5], t: [40, 0, 0], R: [4, -40, 1], W: [0, -66], ...H2, ...FEET.wide, ex: 1 }],
        [2.5, { r: [0, 0, 0], t: [-12, 0, 0], R: [8, 60, 0.96], W: [0, 80], ...H2, ...FEET.wide, ex: 1 }],
        [3, { r: [0, 0, -5], t: [40, 0, 0], R: [4, -40, 1], W: [0, -66], ...H2, ...FEET.wide, ex: 1 }],
      ],
      { cyc: 1 },
    ),
    riHat: swayA(2.6, { r: [-3, 0, -7.4], t: [14, 0, 0], h: [0, 10], R: [14, -30, 0.7], L: [-14, -30, 0.7], W: [90, -20], ...FEET.sit }, { t: [18, 0, 0], h: [0, 16] }),
  },
  mv: {
    first: X('First Hour', 'arc', { an: 'riToll', rg: 74, a: 90, w: 0.85, r: 0.7, d: 1.6, kb: 240, quake: 1, crack: 1, st: 80, dl: [0.3, 0.3] }),
    pend: X('Pendulum', 'arc', { an: 'riPend', rg: 70, a: 190, w: 0.7, r: 0.7, d: 0.95, kb: 160, mt: [3, 0.52], run: 64, trk: 1.6, rc: 110 }),
    pend5: X('Pendulum', 'arc', { an: 'riPend', rg: 72, a: 190, w: 0.55, r: 0.7, d: 0.9, kb: 150, mt: [5, 0.42], run: 84, trk: 1.8, rc: 120 }),
    back: X('Backswing', 'arc', { an: 'riBack', rg: 74, a: 200, w: 0.42, r: 0.6, d: 1.2, kb: 260 }),
    rope: X('Rope Pull', 'pull', { an: 'riRope', rg: 200, w: 0.75, r: 0.25, d: 0.3, rc: 200, c: 0.15 }),
    echo: X('Echo', 'ring', { an: 'riRing', n: 2, gap: 0.5, sp: 180, rg: 240, w: 0.7, r: 0.6, d: 1, kb: 120, quake: 0 }),
    echo3: X('Echo', 'ring', { an: 'riRing', n: 3, gap: 0.42, sp: 200, rg: 260, w: 0.6, r: 0.6, d: 1, kb: 120, quake: 0 }),
    leap: X('Falling Bronze', 'leap', { an: 'riLeap', lp: 'riFall', rg: 260, rad: 66, w: 0.6, r: 1, hi: 150, ld: 0.95, d: 1.8, kb: 260, quake: 1, pre: () => Snd.play('bell') }),
    bells: X('Belfry', 'rain', { an: 'riRope', n: 6, rad: 26, area: 110, w: 0.7, r: 0.5, delay: 0.85, shp: 'bell', d: 1.2, leave: (e, x, y) => rnd() < 0.34 && SETS.low.bell(e, x, y) }),
    choir: X('Congregation', 'summon', { an: 'riRing', w: 0.9, r: 0.5, foe: 'chorister', n: 2, cap: 2, d: 0, tele: 0, frag: 4, ok: e => minions(e) < 1 }),
    carillon: X('Carillon', 'do', {
      an: 'riRope',
      w: 0.7,
      r: 0.6,
      d: 1.1,
      fn(e, m, t) {
        // rung from one side of the floor to the other, with one bell missing
        const a = rnd.pick([0, Math.PI / 2, Math.PI]),
          c = Math.cos(a),
          s = Math.sin(a),
          mm = Object.assign({}, m, { k: 'rain', shp: 'bell', el: 'bell', kb: 120 });
        for (let i = -3; i <= 3; i++) {
          const gap = rnd.i(-2, 2);
          for (let j = -3; j <= 3; j++) {
            if (Math.abs(j - gap) < 1) continue;
            blast(e, mm, e.hx + c * i * 40 - s * j * 40, e.hy + (s * i * 40 + c * j * 40) * 0.83, 0.9 + (i + 3) * 0.24, 19);
          }
        }
        void t;
      },
    }),
    midnight: X('Midnight', 'do', {
      an: 'riMid',
      w: 0.9,
      r: 1.6,
      d: 1,
      hard: 1,
      mt: [6, 0.62],
      rc: 300,
      fn(e, m, t) {
        // six strokes: each one a ring to jump, and something where you were standing
        R.haz.push({ k: 'ring', own: e, m: { k: 'ring', sp: 210, rg: 270, d: 1, kb: 120, el: 'bell', big: 1 }, x: e.x, y: e.y, t: 0, r: 10, dur: 1.28, el: EL.bell, hits: new Set() });
        blast(e, { k: 'rain', shp: 'bell', el: 'bell', d: 1, kb: 100, big: 1 }, (t || R.p).x, (t || R.p).y, 0.75, 24);
        quake(e.x, e.y, 40, '#ffe08a', 5);
        Snd.play('toll');
        shake(7);
      },
    }),
  },
  ans: [['guard', 0.24]],
  shot: [['guard', 0.2]],
  blk: 3,
  riposte: ['back'],
  mash: ['echo'],
  mashN: 8,
  wake: ['echo'],
  bark: {
    taunt: ['COUNT.', 'YOU ARE LATE.', 'I HEAR IT IN YOU. TICKING.'],
    stag: ['TOO... LOUD...', 'THE HOUR... IS WRONG...'],
    hurt: ['...'],
  },
  ph: [
    {
      way: 'march',
      gap: 60,
      rest: [0.8, 1.6],
      far: ['rope', 'first'],
      str: [
        [['first'], 4, 0, 92],
        [['pend'], 4, 0, 116, 3],
        [['back', 'first'], 3, 0, 88],
        [['rope', 'back'], 3, 80, 200, 6],
        [['echo'], 2, 0, 240, 6],
        [['leap'], 3, 90, 260, 6],
      ],
    },
    {
      way: 'march',
      gap: 58,
      rest: [0.7, 1.4],
      set: 'low',
      far: ['rope', 'pend'],
      str: [
        [['bells'], 4, 0, 300, 7],
        [['pend', 'first'], 4, 0, 116, 3],
        [['rope', 'first'], 3, 70, 200, 6],
        [['echo', 'leap'], 3, 60, 260, 7],
        [['back', 'back'], 3, 0, 88],
      ],
    },
    {
      way: 'march',
      gap: 58,
      rest: [0.55, 1.15],
      set: 'vigil',
      far: ['leap', 'rope'],
      str: [
        [['carillon'], 4, 0, 300, 9],
        [['pend5'], 4, 0, 124, 4],
        [['choir', 'echo'], 3, 40, 300, 20],
        [['leap', 'back'], 4, 60, 260, 6],
        [['bells', 'rope', 'back'], 3, 60, 220, 9],
        [['first', 'back'], 3, 0, 90],
      ],
    },
    {
      way: 'march',
      gap: 56,
      rest: [0.45, 0.95],
      set: 'midnight',
      look: { hat: 'none', hair: 'long', hairC: '#dff6ee', beard: 'full', face: 'fierce', glowEye: '#bffcf0', topC: '#4c5a4a' },
      far: ['leap', 'pend5'],
      str: [
        [['midnight'], 5, 0, 300, 16],
        [['leap', 'leap', 'first'], 4, 60, 260, 7],
        [['pend5', 'back'], 4, 0, 124, 3],
        [['echo3', 'rope', 'first'], 3, 60, 220, 8],
        [['bells', 'carillon'], 3, 0, 300, 12],
      ],
    },
  ],
});

/* ---------- the harbour floor with the tide in, and the plug that lets it out ---------- */
const plugArt = open =>
  pic('set|plug' + (open ? 1 : 0), 34, 26, 12, B => {
    B.disc(0, 0, 14, '#2c2f3f', 9).disc(0, -0.6, 12.6, '#626a86', 8);
    if (open) B.disc(0, -0.4, 10.4, '#0d1424', 6.4).disc(-9, -9, 6, '#434960', 4).disc(-9, -10, 5, '#8a93a8', 3);
    else {
      B.disc(0, -0.8, 10.4, '#434960', 6.4).disc(0, -1.4, 8.6, '#737c98', 5.2);
      for (let i = 0; i < 6; i++) B.disc(Math.cos(i * 1.05) * 6.6, -1.4 + Math.sin(i * 1.05) * 3.8, 1, '#c3cbdc');
      B.line('#e9c46a', 2.2, -4, -2, -4, -9, 4, -9, 4, -2).line('#fff0b0', 0.8, -4, -3, -4, -9);
    }
  });
/** Water that comes in and goes out again, dragging at whoever is not used to it. */
const seaStep = (s, dt, rate = 0.8) => {
  s.water += clamp(s.goal - s.water, -1.5 * dt, rate * dt);
  s.slow = 1 - 0.3 * s.water;
};
SETS.tide = {
  light: [0.68, 0.88, 0.98],
  wx: 'rain',
  enter(s, e) {
    s.water = 0;
    s.goal = 1;
    s.ebb = 0;
    const o = freeSpot(R.z, s.x, s.y + 6);
    mkThing({
      what: 'plug',
      x: o.x,
      y: o.y,
      rad: 13,
      hp: 3,
      max: 3,
      mat: 'clang',
      ours: true,
      noShade: 1,
      draw(g, X, Y, q, now) {
        putPic(g, plugArt(s.goal === 0), X, Y);
        if (s.goal === 0 && s.water > 0.05) {
          // everything goes round, and down
          g.strokeStyle = '#d8f6f2';
          g.lineWidth = 1.4;
          for (let i = 0; i < 7; i++) {
            const k = (now * 1.1 + i / 7) % 1,
              a = now * 7 + i * 2.1;
            g.globalAlpha = s.water * k;
            g.beginPath();
            g.ellipse(X, Y - 2, 52 * (1 - k) + 6, 32 * (1 - k) + 4, 0, a, a + 2);
            g.stroke();
          }
          g.globalAlpha = 1;
        } else if (s.goal === 1 && (now * 1.3) % 1 < 0.5) VFX.dot(g, X + Math.sin(now * 5) * 4, Y - 8 - ((now * 18) % 14), 1.4, '#d8f6f2');
      },
      hit(q) {
        if (s.goal === 0) return (q.hp = 3);
        Snd.play('bubble');
        burst(q.x, q.y, 4, ['#d8f6f2', '#7fe0e0'], 12, 150, { g: 300 });
        if (q.hp > 0) return num(q.x, q.y, 34, Math.ceil(q.hp) + ' more', '#d8f6f2', 1);
        q.hp = 3;
        s.goal = 0;
        s.ebb = 14;
        s.dry = 0;
        num(q.x, q.y, 40, 'Pulled!', '#e9c46a', 1);
        Snd.play('splash');
        Snd.play('stone');
        shake(6);
      },
    });
    toast('Her tide slows you down. Break the plug in the middle to let it out.');
    void e;
  },
  step(s, dt, e) {
    seaStep(s, dt);
    if (s.goal === 1) return;
    if (!s.dry && s.water < 0.3 && e.st !== 'broken') {
      s.dry = 1;
      if (e.sunk) surface(e);
      e.st = 'idle';
      setStagger(e, 3.4);
      num(e.x, e.y, 64, 'Stranded!', '#e9c46a', 1);
      Snd.play('big');
    }
    if ((s.ebb -= dt) > 0) return;
    s.goal = 1;
    Snd.play('water');
    toast('The tide is coming back in.');
  },
};

/* ---------- the belfry floor: a clock with twelve marks, and bells that fall out of the dark ---------- */
const bellArt = big =>
  pic('set|bell' + (big ? 1 : 0), big ? 60 : 34, big ? 60 : 34, 6, B => {
    const k = big ? 1.8 : 1;
    B.disc(0, 0, 13 * k, '#5c4d1e', 4 * k).poly('#a8822c', -13 * k, 0, 13 * k, 0, 9.6 * k, -8 * k, 8 * k, -20 * k, 4 * k, -25 * k, -4 * k, -25 * k, -8 * k, -20 * k, -9.6 * k, -8 * k);
    B.poly('#d8b244', -13 * k, 0, 4 * k, 0, 3 * k, -8 * k, 2 * k, -25 * k, -4 * k, -25 * k, -8 * k, -20 * k, -9.6 * k, -8 * k).poly('#fff0b0', -8.6 * k, -4 * k, -5.6 * k, -4 * k, -4.4 * k, -20 * k, -6.4 * k, -19 * k);
    B.rect(-12 * k, -4 * k, 24 * k, 1.6 * k, '#6f5a20').rect(-9 * k, -10 * k, 18 * k, 1.2 * k, '#8a6e28').disc(0, -26.4 * k, 3 * k, '#a8822c').disc(0, -26.4 * k, 1.4 * k, '#3a2f14');
  });
const HOURS = { low: 6, vigil: 11, midnight: 12 };
const clockFloor = (g, X, Y, s, now) => {
  const x = s.x - X,
    y = s.y - Y,
    h = HOURS[s.k],
    k = smooth(clamp(s.t, 0, 1));
  g.globalAlpha = 0.9 * k;
  g.lineWidth = 2;
  g.strokeStyle = '#3a4a4e';
  for (const r of [126, 108]) {
    g.beginPath();
    g.ellipse(x, y, r, r * 0.83, 0, 0, TAU);
    g.stroke();
  }
  g.lineWidth = 1;
  g.strokeStyle = '#c9a23c';
  g.beginPath();
  g.ellipse(x, y, 126, 104.6, 0, 0, TAU);
  g.stroke();
  for (let i = 1; i <= 12; i++) {
    const a = (i / 12) * TAU - Math.PI / 2,
      on = i <= h,
      c = Math.cos(a),
      q = Math.sin(a) * 0.83;
    VFX.lens(g, x + c * 109, y + q * 109, x + c * 125, y + q * 125, i % 3 ? 4 : 6.4, on ? '#e9c85a' : '#4b5a5c', 1, 0.5);
    if (on) VFX.lens(g, x + c * 112, y + q * 112, x + c * 122, y + q * 122, 2, '#fff0b0', 1, 0.5);
  }
  // the hand shivers, and does not move on
  const a = (h / 12) * TAU - Math.PI / 2 + Math.sin(now * 13) * 0.006 * (1 + Math.sin(now * 2)),
    from = ((h - 5) / 12) * TAU - Math.PI / 2,
    w = lerp(from, a, smooth(clamp(s.t * 0.8, 0, 1)));
  VFX.lens(g, x - Math.cos(w) * 20, y - Math.sin(w) * 16.6, x + Math.cos(w) * 100, y + Math.sin(w) * 83, 7, '#2c3a3e', 1, 0.3);
  VFX.lens(g, x - Math.cos(w) * 18, y - Math.sin(w) * 15, x + Math.cos(w) * 97, y + Math.sin(w) * 80.5, 3.4, '#c9a23c', 1, 0.3);
  VFX.dot(g, x, y, 6, '#2c3a3e');
  VFX.dot(g, x, y, 4, '#e9c85a');
  g.globalAlpha = 1;
};
const belfry = {
  enter(s, e) {
    s.water = 0;
    s.goal = s.k === 'low' ? 0.55 : s.k === 'midnight' ? 0.4 : 0;
    s.murk = 1.15;
    s.cool = 0;
    s.n = 6;
    s.none = 7;
    if (e.ph < 2) toast('Strike a fallen bell close to him and he loses count.');
  },
  /** One bell, left on the floor where it fell. */
  bell(e, x, y) {
    if (e.felled || things('bell').length > 2) return;
    const o = freeSpot(R.z, x, y),
      s = R.set;
    mkThing({
      what: 'bell',
      x: o.x,
      y: o.y,
      rad: 12,
      hp: 1e9,
      mat: 'clang',
      ours: true,
      solid: 1,
      shade: 14,
      glow: s && s.k === 'vigil' ? 64 : 0,
      life: 12,
      sw: 0,
      draw(g, X, Y, q, now) {
        if (q.life < 1.6 && (q.life * 9) % 2 < 1) return;
        g.save();
        g.translate(X, Y);
        g.rotate(Math.sin(now * 22) * 0.16 * q.sw);
        putPic(g, bellArt(), 0, 0);
        g.restore();
      },
      step(q, dt) {
        q.sw = Math.max(0, q.sw - dt * 1.4);
        if ((q.life -= dt) > 0) return;
        q.gone = true;
        puff(q.x, q.y, '#c9a23c');
      },
      hit(q) {
        q.sw = 1;
        Snd.play('bell');
        for (let i = 1; i < 4; i++) VFX.add({ k: 'ring', x: q.x, y: q.y, r: 40 * i, dur: 0.2 + i * 0.1, c: '#ffe08a' });
        for (const v of R.ents) if (v.minion === e.id && !v.dead && dist(v, q) < 118 && v.st !== 'stagger') setStagger(v, 2);
        if (!s || s.cool > R.t || dist(q, e) > 118 || e.st === 'broken' || R.cine) return;
        s.cool = R.t + 8;
        q.gone = true;
        burst(q.x, q.y, 14, ['#c9a23c', '#fff0b0', '#6f5a20'], 24, 210, { s: 2.6 });
        num(e.x, e.y, 84, 'Out of time!', '#ffe08a', 1);
        e.st = 'idle';
        setStagger(e, 2.8);
        Snd.play('big');
        shake(8);
      },
    });
  },
  step(s, dt, e) {
    seaStep(s, dt, 0.3);
    // there is always one to be had, sooner or later
    s.none = things('bell').length ? 8 : s.none - dt;
    if (s.none <= 0 && !e.mv) {
      s.none = 8;
      const a = rnd() * TAU,
        q = freeSpot(R.z, s.x + Math.cos(a) * 60, s.y + Math.sin(a) * 46);
      blast(e, { k: 'rain', shp: 'bell', el: 'bell', d: 1, kb: 100, big: 1, leave: (o, x, y) => belfry.bell(o, x, y) }, q.x, q.y, 1.1, 24);
    }
    // and the great bell overhead keeps the hours
    if ((s.n -= dt) > 0) return;
    s.n = [0, 12, 11, 13][e.ph] || 12;
    Snd.play('toll');
    shake(5);
    R.haz.push({ k: 'ring', own: e, m: { k: 'ring', sp: 150, rg: 200, d: 0.8, kb: 90, el: 'bell', big: 1 }, x: s.x, y: s.y, t: -0.5, r: 10, dur: 1.33, el: EL.bell, hits: new Set() });
  },
  draw: clockFloor,
};
SETS.low = Object.assign({ light: [0.7, 0.92, 0.98] }, belfry);
SETS.vigil = Object.assign({ light: [0.44, 0.48, 0.7] }, belfry);
SETS.midnight = Object.assign({ light: [0.66, 0.72, 0.92], wx: 'storm' }, belfry);

/* ---------- Old Marrow ----------
   A whaler. Stands as if the ground were a small boat, throws, and hauls in whatever he has hit. */
/** The line between him and whoever is on the end of it. */
const lineOn = (e, v) => {
  if (e.line) return;
  const q = mkThing({
    what: 'line',
    x: e.x,
    y: e.y,
    rad: 0,
    noShade: 1,
    ours: true,
    hp: 1e9,
    t: 0,
    tug: 0,
    was: '',
    draw(g, X, Y, w) {
      const a = [e.x + X - w.x, e.y + Y - w.y - 34],
        b = [v.x + X - w.x, v.y + Y - w.y - 12 - v.z],
        k = Math.sin(w.t * 24) * (w.tug > 0 ? 3 : 1);
      for (const [c, d] of [
        ['#1b1330', 3],
        ['#e8d3a0', 1.4],
      ]) {
        g.strokeStyle = c;
        g.lineWidth = d;
        g.beginPath();
        g.moveTo(a[0], a[1]);
        g.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 9 + k, b[0], b[1]);
        g.stroke();
      }
    },
    step(w, dt) {
      w.t += dt;
      w.x = e.x;
      w.y = e.y + 1;
      const off = why => {
        w.gone = true;
        e.line = null;
        v.fx.slow = 0;
        if (why) {
          num(v.x, v.y, 50, why, '#e8d3a0', 1);
          Snd.play('whistle');
        }
      };
      if (v.dead || e.felled || R.cine) return off();
      // two good jerks and the barb comes out, and he sits down
      if (v.st === 'dodge' && w.was !== 'dodge') {
        w.tug = 0.4;
        if (++w.n >= 2) {
          off('Torn loose!');
          e.st = 'idle';
          setStagger(e, 2);
          e.vx = Math.cos(angTo(v, e)) * 160;
          return;
        }
        num(v.x, v.y, 50, 'Once more!', '#e8d3a0', 1);
      }
      w.was = v.st;
      w.tug -= dt;
      const d = dist(e, v);
      if (w.t > 4.5) return off('Slipped it');
      if (v.st !== 'dodge' && d > 46) {
        const a = angTo(v, e),
          sp = 62 + w.t * 14;
        moveIn(R.z, v, Math.cos(a) * sp * dt, Math.sin(a) * sp * 0.85 * dt, 'swim');
      }
    },
    n: 0,
  });
  e.line = q;
  num(v.x, v.y, 54, 'Hooked! Dodge twice', '#ffe08a', 1);
  Snd.play('wind');
};
duel('marrow', {
  k: 'spear',
  stance: { r: [-0.6, 0, -1.8], t: [-4, 0, 44], y: 26, h: [-26, 0], R: [104, 48, 0.92], L: [4, 6, 1], W: [4, -8], g: 0, a: [-4, 2.6, 0, 6], b: [4, -2.2, 0, 0] },
  rel: { r: [0, 0, -0.4], t: [10, 0, 0], h: [0, 4], R: [50, -20, 0.8], L: [-30, -60, 0.7], W: [0, 86], a: [-0.8, 2.6, 0, 0], b: [0.8, -2.6, 0, 0] },
  ready(p, t, id) {
    // the deck is always moving under him
    const s = Math.sin(t * 1.5 + id);
    p[1] += s * 1.6;
    p[5] -= s * 8;
    p[2] -= Math.abs(s) * 0.6;
    p[10] += Math.cos(t * 3 + id) * 3;
    p[11] += Math.sin(t * 3 + id) * 0.03;
  },
  gait: { lift: 0.8, wide: 1.7, bob: 1.8, sway: 3, arms: 0.2, lean: 2 },
  guard: { r: [-1, 0, -2], t: [10, 0, 10], R: [60, 10, 0.7], W: [-80, 30], g: 1, go: 8, a: [-3, 2.8, 0, 0], b: [3, -2.6, 0, 0] },
  runp: { r: [2, 0, -3], t: [36, 0, 0], h: [0, -12], R: [80, -20, 0.8], W: [0, 0], g: 1, go: 8, ex: 1 },
  wait: 'maSea',
  greet: 'maSea',
  roar: 'maBlow',
  stag: 'maDown',
  knee: 'maKnee',
  cry: 'whistle',
  tip: 'If his harpoon takes hold of you, dodge twice to tear it out.',
  anim: {
    /* the throw a man makes once a year, and practises every day */
    maCast: at4([
      [1, { r: [-3, 0, -2.6], t: [-24, 0, 70], y: 40, h: [-44, -10], R: [136, 50, 0.96], W: [6, 6], L: [6, 24, 1], g: 0, a: [-6, 2.6, 0, 0], b: [4, -2.2, 3, -20], ex: 1 }],
      [2, { r: [4, 0, -2.6], t: [34, 0, -36], y: -12, R: [6, 0, 1], W: [4, -10], L: [-110, -20, 0.8], g: 0, a: [-2, 2.4, 0, 50], b: [9, -2.2, 0, 0], ex: 1 }],
      [3, { r: [5, 0, -3.4], t: [44, 0, -50], y: -18, R: [-16, -30, 1], W: [-10, -30], L: [-130, -10, 0.8], g: 0, a: [-2, 2.4, 2, 70], b: [9, -2.2, 0, 0], ex: 1 }],
    ]),
    /* hand over hand */
    maReel: at4(
      [
        [1, { r: [-2, 0, -3], t: [-14, 0, 30], R: [20, 10, 1], W: [40, 70], L: [-6, 0, 0.7], g: 0, a: [5, 2.6, 0, -20], b: [-4, -2.4, 0, 0], ex: 1 }],
        [2, { r: [-3.4, 0, -4], t: [-24, 0, 60], y: 20, R: [100, -10, 0.7], W: [120, 40], L: [4, 10, 1], g: 0, a: [5, 2.6, 0, -20], b: [-4, -2.4, 0, 0], ex: 1 }],
        [2.5, { r: [-2, 0, -3], t: [-14, 0, -30], y: -10, R: [10, 10, 1], W: [40, 70], L: [-100, -10, 0.7], g: 0, a: [5, 2.6, 0, -20], b: [-4, -2.4, 0, 0], ex: 1 }],
        [3, { r: [-3.4, 0, -4], t: [-24, 0, 60], y: 20, R: [100, -10, 0.7], W: [120, 40], L: [4, 10, 1], g: 0, a: [5, 2.6, 0, -20], b: [-4, -2.4, 0, 0], ex: 1 }],
      ],
      { cyc: 1 },
    ),
    /* the hook end, low and round */
    maGaff: at4([
      [1, { r: [2, 0, -2.6], t: [20, 0, -80], y: -34, R: [-60, -20, 0.8], W: [-150, 0], g: 1, go: 8, ...FEET.right }],
      [2, { r: [2, 0, -3.4], t: [28, 0, 0], R: [40, -30, 0.96], W: [20, -20], g: 1, go: 8, ...FEET.left, ex: 1 }],
      [3, { r: [1, 0, -2.4], t: [10, 0, 80], y: 30, R: [120, -10, 0.9], W: [130, 6], g: 1, go: 8, ...FEET.left, ex: 1 }],
    ]),
    maStab: at4([
      [1, { r: [-2, 0, -2.4], t: [6, 0, 60], y: 30, R: [130, -10, 0.7], W: [0, 0], g: 1, go: 9, a: [-5, 2.4, 0, 0], b: [3, -2.2, 0, 0] }],
      [2, { r: [4, 0, -3.4], t: [26, 0, -20], y: -8, R: [50, -4, 0.98], W: [0, -4], g: 1, go: 9, a: [-3, 2.4, 0, 46], b: [9, -2.2, 0, 0], ex: 1 }],
      [3, { r: [4, 0, -3.4], t: [28, 0, -20], y: -8, R: [50, -6, 0.98], W: [0, -6], g: 1, go: 9, a: [-3, 2.4, 0, 48], b: [9, -2.2, 0, 0], ex: 1 }],
    ]),
    maDive: at4([
      [1, { r: [0, 0, -5.4], t: [36, 0, 0], h: [0, -20], R: [70, -20, 0.8], W: [0, 30], g: 1, go: 8, ...FEET.wide }],
      [2, { r: [0, 0, 1.6], t: [-26, 0, 0], h: [0, -10], R: [14, 82, 1], W: [0, -70], g: 1, go: 6, ...FEET.air, ex: 1 }],
      [3, { r: [2, 0, -6], t: [50, 0, 0], R: [6, -30, 0.9], W: [0, -80], g: 1, go: -6, ...FEET.wide, ex: 1 }],
    ]),
    maFly: onceA(0.6, [0, { t: [-20, 0, 0], R: [14, 82, 1], W: [0, -60], g: 1, go: 6, ...FEET.air, ex: 1 }], [1, { t: [50, 0, 0], h: [0, -20], R: [6, 20, 1], W: [0, -80], g: 1, go: 6, a: [-6, 2.4, 6, 70], b: [-5, -2.4, 7, 60], ex: 1 }]),
    /* six of them off his back, both hands */
    maSix: at4([
      [1, { r: [0, 0, -1], t: [-20, 0, 0], h: [0, -16], R: [150, 60, 0.8], L: [-150, 60, 0.8], W: [170, 40], g: 0, ...FEET.wide }],
      [2, { r: [2, 0, -3.4], t: [40, 0, 0], h: [0, -20], R: [40, -10, 1], L: [-40, -10, 1], W: [30, -10], g: 0, ...FEET.right, ex: 1 }],
      [3, { r: [2, 0, -3.8], t: [44, 0, 0], h: [0, -24], R: [70, -20, 1], L: [-70, -20, 1], W: [60, -10], g: 0, ...FEET.right, ex: 1 }],
    ]),
    maYank: at4([
      [1, { r: [2, 0, -4], t: [40, 0, 0], h: [0, -20], R: [16, -20, 1], L: [-16, -20, 1], W: [60, 50], g: 0, ...FEET.right }],
      [2, { r: [-4, 0, -3], t: [-34, 0, 0], h: [0, 10], R: [60, 0, 0.6], L: [-60, 0, 0.6], W: [100, 60], g: 0, a: [5, 2.6, 0, -30], b: [-6, -2.4, 0, 0], ex: 1 }],
      [3, { r: [-4, 0, -3.4], t: [-38, 0, 0], h: [0, 14], R: [70, 0, 0.6], L: [-70, 0, 0.6], W: [110, 60], g: 0, a: [5, 2.6, 0, -34], b: [-6, -2.4, 0, 0], ex: 1 }],
    ]),
    /* hand to the brow, looking for a white back */
    maSea: swayA(3, { r: [0, 0, -0.4], t: [4, 3, 24], h: [30, -4], R: [40, -10, 0.8], W: [0, 86], L: [-4, 62, 0.62], a: [-1, 2.6, 0, 0], b: [2.4, -2.4, 0, 0] }, { t: [4, -3, -20], h: [-30, -4] }),
    maBlow: onceA(1, [0, { t: [10, 0, 0], L: [-10, 20, 0.5], W: [0, 84], R: [50, -10, 0.8] }], [0.3, { r: [0, 0, 0.8], t: [-20, 0, 0], h: [0, -28], L: [-40, 70, 1], R: [70, 40, 1], W: [40, 80], ...FEET.wide, ex: 1 }, 1], [1, { r: [0, 0, 0.6], t: [-16, 0, 0], h: [0, -24], L: [-44, 60, 1], R: [70, 34, 1], W: [40, 80], ...FEET.wide, ex: 1 }]),
    maStare: swayA(1.6, { r: [2, 0, 0], t: [16, 0, 0], h: [0, -14], R: [30, -50, 0.9], W: [30, -60], L: [-8, 10, 1], a: [-2, 2.6, 0, 20], b: [3, -2.4, 0, 0], ex: 1 }, { L: [-8, 16, 1], h: [0, -18] }),
    /* flat on the backside, boots in the air */
    maDown: swayA(0.9, { r: [-3, 0, -7.2], t: [-30, 0, 0], h: [-14, 10], R: [110, -40, 1], L: [-110, -40, 1], W: [100, 0], a: [7, 3, 2, -40], b: [6, -3.2, 4, -30], ex: 2 }, { t: [-24, 0, 0], h: [14, 6], a: [7, 3, 4, -40], b: [6, -3.2, 2, -30] }),
    maKnee: swayA(2, { r: [0, 0, -7.2], t: [20, 0, 0], h: [0, 16], R: [16, -10, 0.8], W: [0, 86], L: [10, 0, 0.7], ...FEET.knee, ex: 2 }, { t: [28, 0, 0], h: [0, 26] }),
    maSit: swayA(3, { r: [-3, 0, -7.4], t: [8, 0, 0], h: [0, -6], R: [70, -40, 0.8], W: [100, -4], L: [-40, -50, 0.8], ...FEET.sit }, { t: [12, 0, 0], h: [0, -2] }),
  },
  mv: {
    cast: X('Cast', 'proj', { an: 'maCast', n: 1, sp: 330, rad: 9, life: 1.1, w: 0.7, r: 0.6, d: 0.9, kb: 0, shp: 'spear', big: 0, dl: [0.35, 0.3], got: (e, v) => v.kind === 'player' && lineOn(e, v) }),
    haul: X('Reel In', 'pull', { an: 'maReel', rg: 230, w: 0.5, r: 0.2, d: 0.35, rc: 230, c: 0.1 }),
    gaff: X('Gaff', 'arc', { an: 'maGaff', rg: 70, a: 170, w: 0.46, r: 0.4, d: 1, kb: 150 }),
    stab: X('Lance', 'line', { an: 'maStab', rg: 88, wd: 15, w: 0.42, r: 0.35, d: 1, st: 170, big: 0, kb: 70 }),
    stab2: X('Lance', 'line', { an: 'maStab', rg: 92, wd: 15, w: 0.28, r: 0.45, d: 1, st: 190, big: 0, kb: 110 }),
    dive: X('Sounding Dive', 'leap', { an: 'maDive', lp: 'maFly', rg: 250, rad: 56, w: 0.55, r: 0.9, hi: 110, ld: 0.72, d: 1.6 }),
    six: X('Six Irons', 'do', {
      an: 'maSix',
      w: 0.75,
      r: 0.8,
      d: 0,
      c: 0.7,
      fn(e, m, t) {
        // six lines out; every barb stays where it bites
        const a0 = t ? angTo(e, t) : e.aim;
        for (let i = 0; i < 6; i++) {
          const a = a0 + (i - 2.5) * 0.36,
            L = 128 + (i % 2) * 22,
            x = e.x + Math.cos(a) * L,
            y = e.y + Math.sin(a) * L * 0.83;
          lane(e, e.x, e.y, a, L, 13, { delay: 0.34, dur: 0.5, fill: 'along', el: EL.steel, m: { k: 'lane', d: 0.9, kb: 80, el: 'steel' } });
          mkThing({
            what: 'iron',
            x,
            y,
            rad: 9,
            hp: 1,
            ours: true,
            mat: 'clang',
            shade: 4,
            a,
            t: -0.34,
            draw(g, X, Y, q) {
              if (q.t < 0) return;
              const ex = e.x - q.x + X,
                ey = e.y - q.y + Y - 26;
              g.strokeStyle = '#1b1330';
              g.lineWidth = 2.4;
              g.beginPath();
              g.moveTo(ex, ey);
              g.quadraticCurveTo((ex + X) / 2, (ey + Y) / 2 + (q.back ? 0 : 10), X, Y - 16);
              g.stroke();
              g.strokeStyle = '#e8d3a0';
              g.lineWidth = 1;
              g.stroke();
              const c = Math.cos(q.a) * 0.4,
                s = -0.9;
              g.strokeStyle = '#1b1330';
              g.lineWidth = 3.4;
              g.beginPath();
              g.moveTo(X, Y);
              g.lineTo(X - c * 26, Y + s * 26);
              g.stroke();
              g.strokeStyle = '#7a2e3a';
              g.lineWidth = 1.8;
              g.stroke();
              VFX.dot(g, X, Y, 2.4, '#fff6df');
            },
            step(q, dt) {
              q.t += dt;
              if (e.felled || R.cine) return (q.gone = true);
              if (!q.back) return;
              const d = dist(q, e);
              if (d < 16) return (q.gone = true);
              const b = angTo(q, e);
              q.x += Math.cos(b) * 520 * dt;
              q.y += Math.sin(b) * 430 * dt;
              if (!q.cut && dist(q, R.p) < 15 && strike(e, R.p, { an: 'x', k: 'line', d: 0.8, kb: 90, big: 0, el: 'steel' }, q.x, q.y)) q.cut = 1;
            },
            hit(q) {
              if (q.back || q.t < 0) return (q.hp = 1);
              q.gone = true;
              e.loose = (e.loose || 0) + 1;
              Snd.play('clang');
              num(q.x, q.y, 34, 'Loose!', '#e8d3a0', 1);
              burst(q.x, q.y, 6, ['#cbb89a', '#e8d3a0'], 10, 120);
            },
          });
        }
        e.loose = 0;
        Snd.play('wind');
      },
    }),
    yank: X('Haul Away', 'do', {
      an: 'maYank',
      w: 0.9,
      r: 0.6,
      d: 0,
      tele: 0,
      rc: 300,
      ok: () => things('iron').length > 0,
      fn(e) {
        if (e.loose) {
          // hauling on nothing
          e.loose = 0;
          for (const q of things('iron')) q.gone = true;
          e.st = 'idle';
          setStagger(e, 3);
          num(e.x, e.y, 62, 'Nothing on the line!', '#ffe08a', 1);
          VFX.dust(e.x, e.y, 9, 110);
          Snd.play('big');
          shake(6);
          return;
        }
        for (const q of things('iron')) q.back = 1;
        Snd.play('wind');
        Snd.play('dash');
      },
    }),
  },
  ans: [['guard', 0.24], ['hop', 0.16]],
  shot: [['side', 0.3]],
  riposte: ['gaff'],
  mash: ['gaff', 'stab'],
  mashN: 6,
  wake: ['gaff'],
  bark: {
    taunt: ['Thar... no. Only you.', 'She was twice your size and half as loud.', 'Hold still. The line tangles.'],
    stag: ['Man... overboard...', 'Who moved the deck?'],
    hurt: ['Barnacles!'],
  },
  ph: [
    {
      way: 'stalk',
      gap: 128,
      rest: [0.6, 1.3],
      far: ['cast', 'gaff'],
      str: [
        [['cast'], 5, 80, 340, 3],
        [['stab', 'stab2'], 4, 0, 108],
        [['gaff', 'stab'], 4, 0, 78],
        [['haul', 'gaff'], 3, 70, 230, 6],
        [['six', 'yank'], 4, 60, 260, 11],
        [['dive'], 3, 80, 250, 6],
      ],
    },
    {
      way: 'stalk',
      gap: 112,
      rest: [0.4, 0.95],
      set: 'whale',
      look: { hat: 'none', glowEye: '#e8f6ff', topC: '#2c3644', face: 'fierce' },
      far: ['cast', 'dive'],
      str: [
        [['cast', 'gaff'], 5, 60, 340, 3],
        [['stab', 'stab2', 'gaff'], 4, 0, 108],
        [['six', 'yank', 'gaff'], 4, 40, 260, 10],
        [['dive', 'gaff', 'stab'], 4, 60, 250, 5],
        [['haul', 'stab', 'stab2'], 3, 70, 230, 6],
      ],
    },
  ],
});

/* ---------- Saint Dice ----------
   A dancer who bets on every step. The die in the air tells you how many blows are coming: count them. */
/** The die: thrown up over the head, and the number is what happens next. */
const castDie = (e, n) => {
  e.die = { n, t: R.t };
  mkThing({
    what: 'die',
    x: e.x,
    y: e.y,
    rad: 0,
    noShade: 1,
    ours: false,
    hp: 1e9,
    t: 0,
    draw(g, X, Y, q) {
      const u = Math.min(1, q.t / 0.34),
        z = 46 * (e.look.scale || 1) + Math.sin(u * Math.PI * 0.6) * 22,
        a = u < 1 ? q.t * 20 : 0,
        r = u < 1 ? 5 : 7.4 - Math.min(1.4, (q.t - 0.34) * 8);
      VFX.BITS.die(g, X, Y - z, r, a, null, u < 1 ? 1 + ((q.t * 30) | 0) % 6 : n);
    },
    step(q, dt) {
      q.t += dt;
      q.x = e.x;
      q.y = e.y + 1;
      if (q.t > 1.5 || e.felled || R.cine) q.gone = true;
    },
  });
  Snd.play('ting');
};
duel('dice', {
  k: 'fists',
  stance: { r: [0, 0, -0.8], t: [4, 0, 30], y: 18, h: [-20, 0], R: [40, 10, 0.5], L: [-14, 14, 0.66], g: 0, a: [-2.4, 1.8, 0, 26], b: [2.4, -1.6, 0, 10] },
  rel: { r: [0, 1, 0], t: [-6, 6, 0], h: [0, -6], R: [30, 0, 0.5], L: [-70, -40, 0.6], a: [0.4, 1, 0, 0], b: [-0.6, -2.2, 0, 0] },
  ready(p, t, id) {
    // on the balls of the feet, never the same foot twice
    const s = Math.sin(t * 6.4 + id),
      k = Math.abs(s);
    p[2] += k * 1.8;
    p[34] += k * 1.2;
    p[1] += s * 1.2;
    p[6] += s * 12;
    p[10] += s * 8;
    p[14] -= s * 8;
    p[25] += s > 0 ? k * 2 : 0;
    p[29] += s < 0 ? k * 2 : 0;
  },
  gait: { lift: 2, bob: 3, sway: 2, arms: 1.2, lean: 0, len: 0.8 },
  guard: { r: [-1, 0, -1], t: [-8, 0, 0], R: [20, 26, 0.5], L: [-20, 26, 0.5], a: [-2, 1.8, 0, 20], b: [2, -1.8, 0, 0], ex: 4 },
  wait: 'diFlip',
  greet: 'diBow',
  roar: 'diDouble',
  stag: 'diDizzy',
  knee: 'diKnee',
  hop: 'diWheel',
  cry: 'coin',
  tip: 'The number over his head is how many blows are coming. Count them, then hit back.',
  anim: {
    diPunch: at4(
      [
        [1, { r: [-1, 0, -1.4], t: [0, 0, 60], y: 30, R: [120, 20, 0.6], L: [-10, 20, 0.7], a: [-3, 1.8, 0, 20], b: [3, -1.6, 0, 0], ex: 4 }],
        [2, { r: [3, 0, -1.6], t: [18, 0, -30], y: -18, R: [4, 8, 1], L: [-60, 10, 0.5], a: [6, 1.6, 0, 0], b: [-2, -1.6, 0, 40], ex: 1 }],
        [2.5, { r: [3, 0, -1], t: [10, 0, 34], y: 18, R: [70, 14, 0.5], L: [-4, 10, 1], a: [0, 1.6, 0, 30], b: [6, -1.6, 0, 0], ex: 4 }],
        [3, { r: [3, 0, -1.6], t: [18, 0, -30], y: -18, R: [4, 8, 1], L: [-60, 10, 0.5], a: [6, 1.6, 0, 0], b: [-2, -1.6, 0, 40], ex: 1 }],
      ],
      { cyc: 1 },
    ),
    /* he winds this one up like a clown, for as long as he likes */
    diLucky: at4([
      [0.4, { r: [-1, 0, -1], t: [-6, 0, 60], y: 30, R: [140, 60, 0.9], L: [6, 10, 0.9], a: [-3, 1.8, 0, 0], b: [3, -1.6, 2, -20], ex: 4 }],
      [0.6, { r: [-1.4, 0, -1.4], t: [0, 0, 80], y: 36, R: [170, -20, 0.9], L: [6, 10, 0.9], a: [-3, 1.8, 0, 0], b: [3, -1.6, 3, -20], ex: 4 }],
      [0.8, { r: [-1, 0, -1], t: [-6, 0, 60], y: 30, R: [130, 60, 0.9], L: [6, 10, 0.9], a: [-3, 1.8, 0, 0], b: [3, -1.6, 2, -20], ex: 4 }],
      [1, { r: [-1.6, 0, -2], t: [4, 0, 90], y: 40, R: [170, -20, 0.96], L: [6, 10, 0.9], a: [-3, 1.8, 0, 0], b: [4, -1.6, 4, -20], ex: 1 }],
      [2, { r: [5, 0, -2.6], t: [26, 0, -40], y: -24, R: [0, 4, 1], L: [-110, -10, 0.7], a: [8, 1.8, 0, 0], b: [-3, -1.6, 0, 50], ex: 1 }],
      [3, { r: [6, 0, -2.8], t: [30, 0, -60], y: -34, R: [-20, 10, 1], L: [-130, -10, 0.7], a: [9, 1.8, 0, 0], b: [-3, -1.6, 0, 60], ex: 1 }],
    ]),
    diSpin: at4([
      [1, { r: [0, 0, -3], t: [16, 0, 60], y: 30, R: [100, -10, 0.8], L: [-30, -10, 0.8], ...FEET.wide }],
      [2, { r: [0, 0, 1], t: [-20, 30, 0], R: [100, 20, 1], L: [-100, 20, 1], a: [9, 1.4, 14, -40], b: [0, -1, 0, 20], sp: -180, ex: 1 }],
      [3, { r: [0, 0, -2], t: [10, 0, 0], R: [80, 0, 0.9], L: [-80, 0, 0.9], a: [3, 1.8, 0, 0], b: [-3, -1.8, 0, 20], sp: -360, ex: 4 }],
      [4, { sp: -360 }],
    ]),
    /* snap of the wrist, and there they go */
    diSnap: at4([
      [1, { r: [0, 0, 0], t: [-6, 0, 50], y: 20, R: [60, 60, 0.6], L: [-60, -30, 0.7], a: [-2, 1.6, 0, 0], b: [2, -1.6, 0, 10], ex: 4 }],
      [2, { r: [2, 0, -0.6], t: [8, 0, -20], R: [6, 10, 1], L: [-90, 0, 0.9], a: [5, 1.4, 0, 0], b: [-2, -1.6, 0, 40], ex: 4 }],
      [3, { r: [2, 0, -0.4], t: [0, 0, -30], R: [-14, 20, 1], L: [-100, 10, 0.9], a: [5, 1.4, 0, 0], b: [-2, -1.6, 0, 44], ex: 4 }],
    ]),
    diCart: {
      d: 0.42,
      loop: 1,
      k: [0, 0.25, 0.5, 0.75, 1].map(u => [u, { r: [0, 0, 0], t: [0, 0, 0], R: [90, 80, 1], L: [-90, 80, 1], a: [1, 6, 5, 0], b: [-1, -6, 5, 0], ro: u * 360, al: 8 + Math.sin(u * Math.PI) * 5, ex: 4 }]),
    },
    diDouble: onceA(1, [0, { r: [0, 0, -2], t: [20, 0, 0], h: [0, 10], R: [20, -10, 0.5], L: [-20, -10, 0.5] }], [0.35, { r: [0, 0, 1], t: [-18, 0, 0], h: [0, -20], R: [70, 50, 1], L: [-70, 50, 1], a: [1, 1, 0, 0], b: [-1, -3, 0, 0], al: 2, ex: 4 }, 1], [1, { r: [0, 0, 0.8], t: [-14, 0, 0], h: [0, -16], R: [74, 40, 1], L: [-74, 40, 1], a: [1, 1, 0, 0], b: [-1, -3, 0, 0], ex: 4 }]),
    diBow: onceA(1.3, [0, { t: [0, 0, 0] }], [0.4, { r: [-1, 0, -1.4], t: [52, 0, 0], h: [0, -10], R: [100, -10, 1], L: [-10, 10, 0.4], a: [5, 1, 0, -20], b: [-2, -1.6, 0, 0], ex: 4 }], [0.7, { r: [-1, 0, -1.4], t: [54, 0, 0], h: [0, -20], R: [110, 0, 1], L: [-10, 10, 0.4], a: [5, 1, 0, -20], b: [-2, -1.6, 0, 0], ex: 4 }], [1, { t: [0, 0, 0], h: [0, -8], R: [40, 20, 0.6], ex: 4 }]),
    /* flip, catch, look, grin */
    diFlip: {
      d: 1.8,
      loop: 1,
      k: [
        [0, { r: [0, 1, 0], t: [-4, 6, 0], h: [0, 16], R: [20, -20, 0.7], L: [-90, -40, 0.5], a: [0.4, 1, 0, 0], b: [-0.6, -2.2, 0, 0] }],
        [0.12, { r: [0, 1, 0.4], t: [-10, 6, 0], h: [0, -10], R: [20, 24, 0.7], L: [-90, -40, 0.5] }, 1],
        [0.4, { r: [0, 1, 0.4], t: [-10, 6, 0], h: [0, -28], R: [20, 10, 0.7], L: [-90, -40, 0.5], ex: 4 }],
        [0.6, { r: [0, 1, 0], t: [-2, 6, 0], h: [0, 18], R: [20, -24, 0.7], L: [-90, -40, 0.5] }, 1],
        [0.8, { h: [0, 20], R: [20, -16, 0.64], L: [-90, -40, 0.5], ex: 4 }],
        [1, { r: [0, 1, 0], t: [-4, 6, 0], h: [0, 16], R: [20, -20, 0.7], L: [-90, -40, 0.5], a: [0.4, 1, 0, 0], b: [-0.6, -2.2, 0, 0] }],
      ],
    },
    /* birds, stars, small bells */
    diDizzy: swayA(0.8, { r: [0, 1.6, -1.6], t: [10, 20, 0], h: [-20, 0], R: [60, -40, 0.9], L: [-60, -40, 0.9], a: [-2, 2.6, 0, 0], b: [1, -0.6, 0, 20], ex: 4 }, { r: [0, -1.6, -1.6], t: [10, -20, 0], h: [20, 0], a: [1, 0.6, 0, 20], b: [-2, -2.6, 0, 0] }),
    diWheel: onceA(0.4, [0, { ro: 0, R: [90, 80, 1], L: [-90, 80, 1], ex: 4 }], [0.5, { ro: 180, R: [90, 80, 1], L: [-90, 80, 1], a: [1, 5, 5, 0], b: [-1, -5, 5, 0], al: 9, ex: 4 }], [1, { ro: 360 }]),
    diKnee: swayA(1.6, { r: [0, 0, -7.2], t: [16, 0, 0], h: [0, 14], R: [30, -30, 0.7], L: [-30, -30, 0.7], ...FEET.knee, ex: 4 }, { t: [24, 0, 0], h: [0, 20] }),
    diSit: swayA(2, { r: [-3, 0, -7.4], t: [6, 0, 0], h: [0, 24], R: [14, -20, 0.7], L: [-60, -50, 0.9], ...FEET.sit, ex: 4 }, { h: [0, 18], R: [14, -14, 0.7] }),
    diRoll: onceA(0.9, [0, { r: [-3, 0, -7.4], t: [6, 0, 20], R: [90, 20, 0.7], L: [-60, -50, 0.9], ...FEET.sit }], [0.3, { r: [-3, 0, -7.4], t: [20, 0, -20], R: [10, -20, 1], L: [-60, -50, 0.9], ...FEET.sit, ex: 1 }, 1], [1, { r: [-3, 0, -7.4], t: [22, 0, -10], h: [0, 20], R: [30, -30, 0.8], L: [-60, -50, 0.9], ...FEET.sit }]),
  },
  mv: {
    /* one to six, and he tells you which */
    lucky: X('Lucky Number', 'arc', {
      an: 'diPunch',
      rg: 48,
      a: 110,
      w: 0.72,
      r: 0.35,
      d: 0.62,
      big: 0,
      kb: 26,
      mt: [3, 0.22],
      run: 96,
      trk: 3.4,
      rc: 110,
      pre(e, m) {
        const n = rnd.i(1, 6);
        e.mv = Object.assign({}, m, { mt: [n, n > 4 ? 0.17 : 0.24], kb: 20 + 50 / n });
        e.hold = (n * e.mv.mt[1]) / e.hs;
        // the longer the run, the longer he needs to get his breath back
        e.rc = (0.5 + n * 0.12) / e.hs;
        castDie(e, n);
      },
    }),
    punch: X('Lucky Punch', 'line', { an: 'diLucky', rg: 74, wd: 24, w: 0.95, r: 0.8, d: 2, kb: 300, st: 260, lift: 150, dl: [0.5, 0.35] }),
    spin: X('Double or Nothing', 'circle', { an: 'diSpin', rg: 54, w: 0.4, r: 0.4, d: 0.95, kb: 170 }),
    eyes: X('Snake Eyes', 'proj', { an: 'diSnap', n: 2, spread: 16, sp: 230, rad: 7, life: 1.3, w: 0.42, r: 0.35, d: 0.8, big: 0, shp: 'die', bs: 0.9 }),
    fan: X('Dice Trick', 'proj', { an: 'diSnap', n: 6, spread: 80, sp: 210, rad: 7, life: 1.3, w: 0.5, r: 0.4, d: 0.7, big: 0, shp: 'die', bs: 0.9 }),
    cart: X('Boxcars', 'charge', { an: 'diSpin', rn: 'diCart', w: 0.42, r: 0.45, dur: 0.66, sp: 360, d: 1.1, kb: 180, steer: 0.7 }),
    slip: X('Sleight of Hand', 'blink', { an: 'diSnap', w: 0.36, r: 0.2, rg: 220, d: 0, tele: 0, c: 0.1 }),
    pot: X('Jackpot', 'rain', { an: 'diDouble', n: 7, rad: 25, area: 92, w: 0.6, r: 0.6, delay: 0.8, shp: 'die', d: 1.1, leave: (e, x, y) => dropLoot(x, y, 1) }),
  },
  ans: [['hop', 0.3], ['slip+spin', 0.14]],
  shot: [['side', 0.4]],
  riposte: ['spin'],
  mash: ['spin', 'eyes'],
  mashN: 5,
  wake: ['slip', 'eyes'],
  bark: {
    taunt: ['Seven says you flinch.', 'I love this bit!', 'Pick a number. Not that one.'],
    stag: ['Ooh, two of you!', 'Is the floor... rolling?'],
    hurt: ['Lucky!', 'Do that again!'],
  },
  ph: [
    {
      way: 'dance',
      step: 0.44,
      gap: 66,
      rest: [0.55, 1.1],
      taunt: 'diBow',
      far: ['eyes', 'cart'],
      str: [
        [['lucky'], 5, 0, 116, 2],
        [['eyes'], 3, 70, 300, 3],
        [['cart', 'spin'], 3, 60, 240, 4],
        [['slip', 'spin'], 3, 60, 220, 6],
        [['punch'], 3, 0, 84, 6],
      ],
    },
    {
      way: 'dance',
      step: 0.36,
      gap: 62,
      rest: [0.35, 0.8],
      set: 'house',
      look: { cape: null, hat: 'none', outfit: 'vest', topC: '#c0304a', top2: '#f2c14e', glowEye: '#ffe08a' },
      far: ['cart', 'slip'],
      str: [
        [['lucky', 'spin'], 5, 0, 116, 2],
        [['fan'], 3, 60, 300, 4],
        [['cart', 'cart', 'spin'], 4, 60, 260, 5],
        [['slip', 'lucky'], 4, 50, 220, 6],
        [['punch'], 3, 0, 84, 6],
        [['pot'], 3, 40, 300, 8],
      ],
    },
  ],
});

/* ---------- Admiral Corvane Holt ----------
   Plate in front, pistol in the right hand, and never a step out of time. You wear the plate off him, or you get round the back of it. */
const PLATES = [
  { outfit: 'vest', topC: '#8a93a8', top2: '#26315a' },
  { outfit: 'armour', topC: '#7f8799', top2: '#26315a' },
  { outfit: 'armour', topC: '#a3abbd', top2: '#26315a' },
  { outfit: 'armour', topC: '#c3cbdc', top2: '#26315a' },
];
duel('holt', {
  k: 'gun',
  stance: { r: [0, 0, 0.4], t: [-6, 0, 16], y: 10, h: [-12, 4], R: [12, -2, 0.92], L: [-56, -54, 0.66], W: [4, 0], O: [-40, 82], a: [-1.6, 1.8, 0, 0], b: [1.8, -1.6, 0, 0] },
  rel: { r: [0, 0, 0.6], t: [-6, 0, 0], h: [0, 2], R: [40, -76, 0.95], L: [-56, -54, 0.66], W: [20, -80], O: [-40, 84], a: [0, 1.4, 0, 0], b: [0, -1.4, 0, 0] },
  ready(p, t, id) {
    // hardly moves at all: that is the point of him
    const s = Math.sin(t * 1.3 + id);
    p[2] += s * 0.2;
    p[10] += Math.sin(t * 0.9 + id) * 2;
    p[7] += Math.sin(t * 0.7 + id) * 6;
  },
  gait: { lift: 1.5, bob: 0.8, sway: 0.4, arms: 0, lean: -4, len: 0.85 },
  guard: { r: [-1, 0, -0.6], t: [4, 0, 40], y: 40, h: [-40, 10], R: [30, 0, 0.6], L: [-20, 14, 0.6], W: [0, 60], O: [70, 40], a: [-2.4, 2, 0, 0], b: [2.4, -1.8, 0, 0] },
  runp: { r: [2, 0, -2], t: [30, 0, -50], y: -40, h: [44, 0], R: [60, -20, 0.6], L: [-20, 6, 0.5], W: [100, 0], ex: 1 },
  wait: 'hoAtt',
  greet: 'hoSalute',
  roar: 'hoPoint',
  stag: 'hoBuckle',
  knee: 'hoKnee',
  cry: 'cannon',
  slow: 1,
  push: 1,
  tip: 'The plate in front takes most of it. Get behind him, or stagger him to knock a plate off.',
  foot(e) {
    if (dist(e, R.p) < 180) Snd.play('metal', 0.2);
  },
  shell(v, dir, m, a) {
    const n = v.plate === undefined ? 3 : v.plate;
    if (v.st === 'stagger' || !n) return 1;
    // struck from behind?
    const back = Math.abs(angDiff(v.f > 0 ? 0 : Math.PI, dir)) < 1.05;
    if (back) {
      if (a.kind === 'player' && R.t > (v.bkN || 0)) {
        v.bkN = R.t + 1.6;
        num(v.x, v.y, 60, 'From behind!', '#ffe08a', 1);
      }
      return 1.3;
    }
    Snd.play('clang');
    burst(v.x + (v.f > 0 ? 9 : -9), v.y, 26, ['#fff', '#ffe08a'], 5, 150, { gl: 1 });
    return 0.36 + (3 - n) * 0.16;
  },
  tick(e) {
    // every time he is thrown off balance a plate comes loose
    if (e.st === 'stagger' && !e.tore) {
      e.tore = 1;
      const n = e.plate === undefined ? 3 : e.plate;
      if (n > 0) {
        e.plate = n - 1;
        dress(e, PLATES[e.plate]);
        burst(e.x, e.y, 24, ['#c3cbdc', '#8a93a8', '#fff'], 22, 230, { s: 3 });
        num(e.x, e.y, 74, e.plate ? 'Plate off!' : 'No plate left!', '#c3e4ff', 1);
        Snd.play('crash');
      }
    } else if (e.st !== 'stagger') e.tore = 0;
  },
  anim: {
    hoShot: at4([
      [1, { r: [0, 0, 0.4], t: [-6, 0, 30], y: 16, h: [-20, 0], R: [6, 4, 1], W: [4, 0], L: [-56, -54, 0.66], O: [-40, 80], a: [-2, 1.8, 0, 0], b: [2.4, -1.6, 0, 0] }],
      [2, { r: [-0.6, 0, 0.4], t: [-14, 0, 40], y: 18, h: [-20, 0], R: [10, 24, 0.9], W: [6, 34], L: [-56, -54, 0.66], O: [-40, 80], a: [-2, 1.8, 0, 0], b: [2.4, -1.6, 0, 0] }],
      [3, { r: [0, 0, 0.4], t: [-8, 0, 34], y: 16, h: [-20, 0], R: [8, 10, 0.96], W: [4, 12], L: [-56, -54, 0.66], O: [-40, 80], a: [-2, 1.8, 0, 0], b: [2.4, -1.6, 0, 0] }],
    ]),
    /* across the jaw with the barrel */
    hoWhip: at4([
      [1, { r: [0, 0, 0], t: [2, 0, -60], y: -24, R: [-60, 40, 0.8], W: [-130, 40], L: [-120, -20, 0.6], O: [-120, -40], a: [-2, 1.8, 0, 10], b: [2, -1.8, 0, 0] }],
      [2, { r: [2, 0, -0.8], t: [10, 0, 10], R: [30, 14, 1], W: [40, 10], L: [-130, -20, 0.6], O: [-120, -40], a: [5, 1.8, 0, 0], b: [-2, -1.8, 0, 30], ex: 1 }],
      [3, { r: [2, 0, -0.8], t: [8, 0, 70], y: 26, R: [120, 10, 0.96], W: [130, 10], L: [-140, -20, 0.6], O: [-120, -40], a: [5, 1.8, 0, 0], b: [-2, -1.8, 0, 30] }],
    ]),
    hoKick: at4([
      [1, { r: [-1, 0, 0], t: [4, 0, 20], R: [70, -20, 0.7], W: [60, 40], L: [-70, 0, 0.7], O: [-60, 20], a: [2, 1.6, 9, -30], b: [-0.6, -1.4, 0, 0] }],
      [2, { r: [1, 0, 0.4], t: [-22, 0, 0], R: [90, -20, 0.8], W: [90, 40], L: [-90, 0, 0.8], O: [-80, 20], a: [12, 1.2, 11, -80], b: [-0.6, -1.4, 0, 0], ex: 1 }],
      [3, { r: [2, 0, -1.6], t: [16, 0, 0], R: [80, -20, 0.8], W: [80, 40], L: [-80, 0, 0.8], O: [-70, 20], a: [7, 1.8, 0, 0], b: [-2, -1.6, 0, 40] }],
    ]),
    /* the shoulder, and everything behind it */
    hoStep: at4([
      [1, { r: [-2, 0, -2.4], t: [20, 0, -40], y: -30, h: [30, 0], R: [80, -20, 0.6], W: [100, 0], L: [-20, 6, 0.5], O: [60, 30], a: [-4, 2.2, 0, 10], b: [2, -2, 0, 0] }],
      [2, { r: [3, 0, -2.6], t: [26, 0, -60], y: -44, h: [46, 0], R: [80, -20, 0.7], W: [100, 0], L: [-14, 6, 0.6], O: [60, 30], a: [-3, 2.2, 0, 50], b: [8, -2, 0, 0], ex: 1 }],
      [3, { r: [2, 0, -1.4], t: [12, 0, -20], y: -16, R: [60, -20, 0.7], W: [60, 20], L: [-40, 0, 0.7], O: [20, 30], a: [-2, 2, 0, 20], b: [4, -2, 0, 0] }],
    ]),
    /* there. fire. */
    hoPoint: at4([
      [1, { r: [0, 0, 0.6], t: [-10, 0, -30], h: [20, -8], R: [40, -60, 0.8], W: [30, -70], L: [-40, 80, 1], O: [-20, 88], a: [-1, 1.6, 0, 0], b: [1.6, -1.6, 0, 0] }],
      [2, { r: [2, 0, 0], t: [10, 0, 30], h: [-20, 0], R: [60, -60, 0.8], W: [50, -60], L: [0, 6, 1], O: [0, 4], a: [-1, 1.6, 0, 20], b: [5, -1.6, 0, 0], ex: 1 }],
      [3, { r: [2, 0, 0], t: [8, 0, 30], h: [-20, 0], R: [60, -60, 0.8], W: [50, -60], L: [0, 6, 1], O: [0, 4], a: [-1, 1.6, 0, 20], b: [5, -1.6, 0, 0], ex: 1 }],
    ]),
    hoAtt: swayA(4, { r: [0, 0, 0.8], t: [-8, 0, 0], h: [-14, 2], R: [40, -78, 0.96], W: [10, -80], L: [-56, -54, 0.66], O: [-40, 84], a: [0, 1.2, 0, 0], b: [0, -1.2, 0, 0] }, { h: [16, 2] }),
    hoSalute: onceA(1.4, [0, { r: [0, 0, 0.8], t: [-8, 0, 0], R: [40, -78, 0.96] }], [0.25, { r: [0, 0, 0.8], t: [-10, 0, 0], h: [0, -4], R: [34, 58, 0.6], W: [-70, 50], L: [-56, -60, 0.7], O: [-40, 84], a: [0, 1.2, 0, 0], b: [0, -1.2, 0, 0] }, 1], [0.7, { r: [0, 0, 0.8], t: [-10, 0, 0], h: [0, -4], R: [34, 60, 0.6], W: [-70, 50], a: [0, 1.2, 0, 0], b: [0, -1.2, 0, 0] }], [1, { r: [0, 0, 0.8], t: [-8, 0, 0], R: [40, -78, 0.96], W: [20, -80] }]),
    /* everything he taught himself never to do */
    hoBuckle: swayA(1.3, { r: [-1, 0.6, -2.6], t: [26, 10, 20], h: [-10, 20], R: [40, -60, 0.96], W: [20, -80], L: [10, 4, 0.5], O: [40, -60], a: [-3, 2.2, 0, 10], b: [2.4, -2, 0, 0], ex: 2 }, { t: [34, -8, 20], h: [10, 28] }),
    hoKnee: swayA(2.4, { r: [0, 0, -7.2], t: [10, 0, 0], h: [0, 12], R: [40, -56, 0.9], W: [30, -60], L: [10, -10, 0.7], ...FEET.knee, ex: 2 }, { t: [16, 0, 0], h: [0, 20] }),
    hoNote: swayA(1, { r: [0, 0, 0.6], t: [-2, 0, 0], h: [6, 24], R: [-4, 0, 0.5], W: [-60, 40], L: [-20, -10, 0.5], O: [60, 0], a: [0, 1.2, 0, 0], b: [0, -1.2, 0, 0] }, { R: [-16, 0, 0.5], h: [0, 26] }),
  },
  mv: {
    shot: X('Warning Shot', 'proj', { an: 'hoShot', n: 1, sp: 340, rad: 6, life: 1.1, w: 0.52, r: 0.3, d: 0.9, big: 0, kb: 90, el: 'shot' }),
    shot3: X('Three Rounds', 'proj', { an: 'hoShot', n: 3, spread: 26, sp: 320, rad: 6, life: 1.1, w: 0.4, r: 0.45, d: 0.8, big: 0, kb: 90, el: 'shot' }),
    whip: X('Pistol Whip', 'arc', { an: 'hoWhip', rg: 48, a: 130, w: 0.38, r: 0.3, d: 0.9, big: 0, kb: 70, st: 90 }),
    kick: X('Boot', 'arc', { an: 'hoKick', rg: 50, a: 80, w: 0.36, r: 0.5, d: 1.1, kb: 330, st: 100 }),
    step: X('Tin Step', 'charge', { an: 'hoStep', rn: 'hoStep', w: 0.6, r: 0.6, dur: 0.6, sp: 330, d: 1.4, kb: 280, wallstun: 1 }),
    side: X('Broadside', 'do', {
      an: 'hoPoint',
      w: 0.75,
      r: 0.6,
      d: 1.2,
      fn(e, m, t) {
        // a row of shells walks across the floor
        const a = e.aim + Math.PI / 2,
          p = t || R.p,
          c = Math.cos(a),
          s = Math.sin(a),
          mm = { k: 'rain', shp: 'shell', el: 'kiln', d: 1.1, kb: 160, big: 1 },
          dr = rnd() < 0.5 ? 1 : -1;
        for (let i = -4; i <= 4; i++) blast(e, mm, p.x + c * i * 34 * dr, p.y + s * i * 28 * dr, 0.7 + (i + 4) * 0.12, 24);
        Snd.play('cannon');
      },
    }),
    guns: X('Every Gun', 'do', {
      an: 'hoPoint',
      w: 0.9,
      r: 1.1,
      d: 1.2,
      hard: 1,
      fn(e, m, t) {
        // the whole floor but one square, three times over
        const mm = { k: 'rain', shp: 'shell', el: 'kiln', d: 1.2, kb: 160, big: 1 };
        for (let w = 0; w < 3; w++) {
          const a = rnd() * TAU,
            sx = e.hx + Math.cos(a) * 60,
            sy = e.hy + Math.sin(a) * 46;
          for (let i = -2; i <= 2; i++)
            for (let j = -2; j <= 2; j++) {
              const x = e.hx + i * 52 + (j % 2) * 22,
                y = e.hy + j * 42;
              if (hypot(x - sx, (y - sy) * 1.2) < 40) continue;
              blast(e, mm, x, y, 1 + w * 1.05 + rnd() * 0.12, 27);
            }
        }
        Snd.play('cannon');
        void t;
      },
    }),
    esc: X('Escort', 'summon', { an: 'hoPoint', w: 0.8, r: 0.4, foe: 'bailiff', n: 2, cap: 2, d: 0, tele: 0, frag: 5, ok: e => minions(e) < 1 }),
  },
  ans: [['guard', 0.3], ['kick', 0.12]],
  shot: [['guard', 0.5]],
  blk: 3,
  riposte: ['kick', 'shot'],
  mash: ['kick'],
  mashN: 7,
  wake: ['whip', 'kick'],
  bark: {
    taunt: ['Stand still. That is an instruction.', 'You are out of uniform.', 'Dress your line, pirate.'],
    stag: ['Most... irregular...', 'Replace that plate!'],
    hurt: ['Noted.'],
  },
  ph: [
    {
      way: 'march',
      gap: 84,
      rest: [0.65, 1.35],
      taunt: 'hoSalute',
      far: ['shot', 'shot3'],
      str: [
        [['shot', 'shot3'], 4, 70, 340, 3],
        [['shot'], 3, 70, 340],
        [['whip', 'kick'], 5, 0, 70],
        [['step'], 3, 60, 220, 5],
        [['side'], 3, 60, 340, 7],
      ],
    },
    {
      way: 'march',
      gap: 80,
      rest: [0.5, 1.1],
      set: 'battery',
      far: ['step', 'shot3'],
      str: [
        [['shot', 'shot', 'shot3'], 4, 70, 340, 4],
        [['whip', 'whip', 'kick'], 5, 0, 70],
        [['step', 'whip', 'kick'], 4, 50, 230, 5],
        [['side'], 3, 60, 340, 7],
        [['esc'], 2, 60, 340, 18],
      ],
    },
    {
      way: 'march',
      gap: 64,
      rest: [0.35, 0.8],
      spd: 1.4,
      set: 'battery',
      look: { hat: 'none', cape: null, face: 'fierce', glowEye: '#ffb347' },
      far: ['step', 'shot3'],
      str: [
        [['guns'], 4, 0, 340, 14],
        [['step', 'kick', 'shot3'], 4, 50, 230, 4],
        [['whip', 'whip', 'kick', 'shot'], 5, 0, 74],
        [['side', 'shot3'], 3, 60, 340, 6],
      ],
    },
  ],
});

/* ---------- the fog, and what he has been looking for in it ---------- */
const whaleArt = () =>
  pic('set|whale', 190, 84, 12, B => {
    B.poly('#8fa3b8', -92, -40, -70, -34, -60, -26, -70, -20, -92, -8, -82, -24);
    B.disc(8, -34, 68, '#b9c9d8', 30).disc(14, -38, 66, '#e6eef4', 27).disc(24, -44, 48, '#ffffff', 17);
    B.poly('#d2dde8', -66, -30, -20, -58, -10, -14).poly('#b9c9d8', 0, -12, 22, -10, 10, 2, -8, 0);
    B.line('#8fa3b8', 1.6, 40, -18, 60, -20, 78, -30).disc(56, -36, 3.4, '#8fa3b8').disc(56, -36, 2, '#1b1330');
    for (const [x, y] of [[20, -52], [34, -44], [4, -44], [-12, -36]]) B.line('#a9bacb', 1.2, x, y, x + 12, y + 5);
    B.line('#7a2e3a', 2, -8, -56, -22, -76).line('#7a2e3a', 2, 16, -60, 12, -82);
  });
SETS.whale = {
  light: [0.84, 0.92, 1.02],
  wx: 'fog',
  enter(s) {
    s.n = 5;
    toast('When she comes through he forgets everything else.');
  },
  step(s, dt, e) {
    if ((s.n -= dt) > 0) return;
    s.n = 13;
    // she passes through the two of you as though neither were there
    const p = R.p,
      a = rnd.pick([0, Math.PI]) + rnd.r(-0.25, 0.25),
      c = Math.cos(a),
      q = Math.sin(a) * 0.83,
      x = p.x,
      y = p.y;
    lane(e, x - c * 230, y - q * 230, a, 460, 60, { delay: 1.5, dur: 1.5, fill: 'along', el: EL.frost });
    Snd.play('roar', 0.6);
    mkThing({
      what: 'whale',
      x: x - c * 300,
      y: y - q * 300,
      z: 8,
      rad: 0,
      ours: false,
      hp: 1e9,
      shade: 60,
      t: 0,
      cut: 0,
      draw(g, X, Y, w) {
        const A = whaleArt();
        g.save();
        g.translate(X, Y);
        if (c < 0) g.scale(-1, 1);
        g.globalAlpha = 0.86 * clamp(w.t, 0, 1) * clamp((4 - w.t) * 1.4, 0, 1);
        g.rotate(Math.sin(w.t * 3) * 0.05);
        g.drawImage(A.c, A.ox, A.oy, A.w, A.h);
        g.restore();
      },
      step(w, dq) {
        w.t += dq;
        const v = w.t < 0.9 ? 60 : 290;
        w.x += c * v * dq;
        w.y += q * v * dq;
        w.z = 8 + Math.sin(w.t * 3) * 4;
        if (often(20, dq)) part(w.x - c * 60, w.y + rnd.r(-20, 20), 10, { vx: -c * 60, vz: rnd.r(0, 40), c: '#e6eef4', l: 0.8, s: 3 });
        if (!w.cut && Math.abs((p.x - w.x) * c + (p.y - w.y) * q) < 60 && Math.abs((p.y - w.y) * c - (p.x - w.x) * q) < 28 && w.t > 0.9 && strike(e, p, { an: 'x', k: 'arc', d: 1.5, kb: 330, big: 1, el: 'frost', nopar: 1 }, w.x, w.y)) w.cut = 1;
        if (w.t > 4) w.gone = true;
      },
    });
    later(1.1, () => {
      if (R.set !== s || e.felled || R.cine || e.st === 'stagger') return;
      // and he stands there with his mouth open
      e.st = 'idle';
      e.mv = null;
      e.str = null;
      e.act = 'maStare';
      e.actT = 2.6;
      say(e, rnd.pick(['There! THERE!', 'White as a sail...', 'You see her? You SEE her?']), 2);
      num(e.x, e.y, 66, 'Distracted!', '#ffe08a', 1);
    });
  },
};

/* ---------- the table: green felt, and a rule that changes with every roll ---------- */
const RULE = [
  null,
  { s: 'Snake eyes! Everybody trips.', c: '#ff9d9d' },
  { s: 'Two: all bets move faster.', c: '#8fe6ff' },
  { s: 'Three: the ceiling is dice.', c: '#ffb347' },
  { s: 'Four: the house pays out.', c: '#ffe08a' },
  { s: 'Five: hearts on the table.', c: '#ffb3bf' },
  { s: 'Boxcars! Mind the rails.', c: '#c9a6ff' },
];
SETS.house = {
  light: [1.0, 0.94, 0.86],
  enter(s) {
    s.n = 3;
    s.roll = 0;
    s.sp = 1;
    s.x0 = s.x;
  },
  step(s, dt, e) {
    if (s.fast2 > 0 && (s.fast2 -= dt) <= 0) s.slow = 1;
    if ((s.n -= dt) > 0) return;
    s.n = 11;
    // the die comes down in the middle of the table, and that is the law for a while
    let n = rnd.i(1, 6);
    if (n === s.last) n = (n % 6) + 1;
    s.last = n;
    mkThing({
      what: 'bigdie',
      x: s.x,
      y: s.y - 20,
      z: 220,
      vz: -40,
      rad: 0,
      ours: false,
      hp: 1e9,
      shade: 16,
      t: 0,
      done: 0,
      draw(g, X, Y, q) {
        if (q.t > 3 && (q.t * 9) % 2 < 1) return;
        VFX.BITS.die(g, X, Y - 13, 13, q.done ? 0 : q.t * 11, null, q.done ? n : 1 + (((q.t * 22) | 0) % 6));
      },
      step(q, dq) {
        q.t += dq;
        if (q.t > 3.8) return (q.gone = true);
        if (q.done) return;
        q.vz -= 420 * dq;
        q.z += q.vz * dq;
        if (q.z > 0) return;
        q.z = 0;
        if (q.vz < -90) {
          q.vz *= -0.42;
          Snd.play('stone');
          shake(3);
          return;
        }
        q.done = 1;
        SETS.house.rule(s, n, e);
      },
    });
  },
  rule(s, n, e) {
    const p = R.p,
      U = RULE[n];
    toast(U.s);
    ringFx(s.x, s.y - 20, 60, U.c);
    Snd.play('bell');
    if (n === 1) {
      e.st = 'idle';
      setStagger(e, 2);
      if (p.st !== 'dodge' && p.z <= 0) {
        p.st = 'knock';
        p.vz = 90;
        p.t = 0;
        p.inv = 0.9;
        p.mv = null;
        p.splat = 0;
      }
      Snd.play('thud');
    } else if (n === 2) {
      s.slow = 1.35;
      s.fast2 = 7;
      e.haste0 = 1;
      e.act = 'diDouble';
      e.actT = 0.5;
    } else if (n === 3) {
      for (let i = 0; i < 12; i++) blast(e, { k: 'rain', shp: 'die', el: 'light', d: 1, kb: 120, big: 1 }, s.x + rnd.r(-110, 110), s.y + rnd.r(-86, 86), 1 + i * 0.16, 23);
    } else if (n === 4) {
      for (let i = 0; i < 12; i++) dropLoot(s.x + rnd.r(-90, 90), s.y + rnd.r(-60, 60), 1);
      Snd.play('coin');
    } else if (n === 5) {
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * TAU + rnd();
        dropHeart(s.x + Math.cos(a) * 70, s.y + Math.sin(a) * 50, 0.08, e);
      }
    } else {
      for (const k of [-1, 0, 1]) lane(e, s.x - 160, s.y + k * 52 - 10, 0, 320, 30, { t: -(k + 1) * 0.55, delay: 1, dur: 1.35, fill: 'along', m: { k: 'lane', d: 1.2, kb: 240, el: 'light', big: 1 } });
    }
  },
  draw(g, X, Y, s) {
    const x = s.x - X,
      y = s.y - Y,
      k = smooth(clamp(s.t * 1.6, 0, 1));
    for (const [r, c] of [
      [130, '#3a2418'],
      [127, '#8a5a34'],
      [120, '#5a3a22'],
      [118, '#2f7a52'],
    ]) {
      g.fillStyle = c;
      g.beginPath();
      g.ellipse(x, y, r * k, r * 0.83 * k, 0, 0, TAU);
      g.fill();
    }
    if (k < 1) return;
    g.strokeStyle = '#e9d9a0';
    g.lineWidth = 1;
    g.beginPath();
    g.ellipse(x, y, 104, 86, 0, 0, TAU);
    g.stroke();
    g.beginPath();
    g.ellipse(x, y, 44, 36, 0, 0, TAU);
    g.stroke();
    // the four suits, more or less
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + 0.39,
        u = x + Math.cos(a) * 74,
        v = y + Math.sin(a) * 61,
        c = i % 2 ? '#c0304a' : '#1d3a2c';
      VFX.lens(g, u, v - 9, u, v + 9, 7, c, 1, 0.5);
      if (i % 4 > 1) {
        VFX.dot(g, u - 3.6, v + 1, 3.6, c);
        VFX.dot(g, u + 3.6, v + 1, 3.6, c);
      }
    }
  },
};

/* ---------- the battery: ships you cannot see, ranging on the spot where you stand ---------- */
SETS.battery = {
  light: [0.98, 0.9, 0.84],
  enter(s) {
    s.n = 3.5;
    toast('His own guns do not care who is standing there.');
  },
  step(s, dt, e) {
    const p = R.p,
      q = s.aim;
    if (q) {
      // it follows you, and then it stops following you
      q.t += dt;
      if (q.t < 1.7) {
        q.x = lerp(q.x, p.x, 1 - Math.exp(-5 * dt));
        q.y = lerp(q.y, p.y, 1 - Math.exp(-5 * dt));
        if (Math.floor(q.t * 5) !== Math.floor((q.t - dt) * 5)) Snd.play('ting');
      } else if (!q.fired) {
        q.fired = 1;
        Snd.play('cannon');
        blast(e, { k: 'rain', shp: 'shell', el: 'kiln', d: 1.5, kb: 240, big: 1, leave: SETS.battery.lands }, q.x, q.y, 0.75, 36);
      } else if (q.t > 2.5) s.aim = null;
    }
    if ((s.n -= dt) > 0) return;
    s.n = e.ph > 1 ? 6.5 : 8.5;
    s.aim = { x: p.x + rnd.r(-60, 60), y: p.y - 70, t: 0 };
  },
  lands(e, x, y) {
    if (hypot(e.x - x, (e.y - y) * 1.2) > 42 || e.st === 'broken') return;
    e.hp = Math.max(1, e.hp - e.max * 0.035);
    num(e.x, e.y, 70, 'Friendly fire!', '#ffb347', 1);
    e.st = 'idle';
    setStagger(e, 2.8);
    Snd.play('crash');
    shake(10);
  },
  draw(g, X, Y, s, now) {
    const q = s.aim;
    if (!q || q.t > 2.5) return;
    const x = q.x - X,
      y = q.y - Y,
      hot = q.t > 1.7,
      r = hot ? 36 : 36 + Math.max(0, 1 - q.t) * 40;
    g.strokeStyle = hot ? '#ff4a3a' : '#ffb347';
    g.lineWidth = hot ? 2.4 : 1.6;
    g.beginPath();
    g.ellipse(x, y, r, r * 0.83, 0, 0, TAU);
    g.stroke();
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + (hot ? 0 : now * 1.6),
        c = Math.cos(a),
        w = Math.sin(a) * 0.83;
      g.beginPath();
      g.moveTo(x + c * (r - 9), y + w * (r - 9));
      g.lineTo(x + c * (r + 9), y + w * (r + 9));
      g.stroke();
    }
    VFX.dot(g, x, y, 2.4, hot ? '#ff4a3a' : '#ffb347');
  },
};

/* ---------- the five styles, from the other end ----------
   Your own blows in somebody else's hands: the same swings, slow enough to be seen coming. */
const YOURS = {
  blade: {
    one: X('First Cut', 'arc', { an: 'bl1', rg: 46, a: 130, w: 0.36, r: 0.26, d: 0.75, st: 120, kb: 50, big: 0 }),
    two: X('Second Cut', 'arc', { an: 'bl2', rg: 46, a: 140, w: 0.22, r: 0.32, d: 0.8, st: 120, kb: 60, big: 0 }),
    three: X('Third Cut', 'arc', { an: 'bl3', rg: 54, a: 100, w: 0.38, r: 0.6, d: 1.4, st: 220, kb: 210, dl: [0.25, 0.25] }),
    heavy: X('Full Turn', 'circle', { an: 'blh', rg: 56, w: 0.52, r: 0.6, d: 1.5, kb: 220 }),
    dash: X('Draw Cut', 'charge', { an: 'bld', w: 0.42, r: 0.5, dur: 0.3, sp: 470, d: 1.2, kb: 140 }),
    flurry: X('Through You', 'charge', { an: 'ble', w: 0.56, r: 0.7, dur: 0.2, sp: 760, d: 1.6, kb: 120 }),
    rise: X('Upward Cut', 'arc', { an: 'rise', rg: 46, a: 160, w: 0.32, r: 0.5, d: 0.9, kb: 30, lift: 190, big: 0 }),
    drop: X('Falling Cut', 'leap', { an: 'plunge', rg: 180, rad: 44, w: 0.4, r: 0.6, hi: 86, ld: 0.52, d: 1.4 }),
    four: X('The Boot', 'line', { an: 'fboot', rg: 42, wd: 24, w: 0.3, r: 0.3, d: 0.7, st: 150, kb: 130, big: 0, el: 'fist' }),
    run: X('Running Cut', 'charge', { an: 'blq', w: 0.42, r: 0.55, dur: 0.26, sp: 470, d: 1.35, kb: 200 }),
    cross: X('Crossed Tides', 'arc', { an: 'blg', rg: 54, a: 160, w: 0.44, r: 0.6, d: 0.85, st: 160, kb: 90, mt: [2, 0.2] }),
  },
  heavy: {
    one: X('First Swing', 'arc', { an: 'hv1', rg: 58, a: 140, w: 0.5, r: 0.34, d: 1.1, st: 130, kb: 150 }),
    two: X('Second Swing', 'circle', { an: 'hv2', rg: 58, w: 0.38, r: 0.42, d: 1.2, st: 100, kb: 170 }),
    three: X('Overhead', 'arc', { an: 'hv3', rg: 62, a: 80, w: 0.54, r: 0.75, d: 1.8, st: 170, kb: 250, crack: 26, dl: [0.3, 0.3] }),
    heavy: X('Harbour Bell', 'circle', { an: 'hvh', rg: 50, off: 30, w: 0.72, r: 0.85, d: 1.9, st: 120, kb: 260, quake: 1, nopar: 1 }),
    dash: X('Shoulder', 'charge', { an: 'hvd', w: 0.5, r: 0.6, dur: 0.42, sp: 380, d: 1.3, kb: 280 }),
    flurry: X('Millstone', 'circle', { an: 'hve', rg: 54, w: 0.56, r: 0.7, d: 0.7, kb: 60, big: 0, mt: [4, 0.24], run: 92, rc: 90 }),
    rise: X('Up and Over', 'arc', { an: 'rise', rg: 54, a: 160, w: 0.42, r: 0.6, d: 1.1, kb: 30, lift: 200 }),
    drop: X('Millstone Drop', 'leap', { an: 'plunge', rg: 190, rad: 56, w: 0.52, r: 0.8, hi: 92, ld: 0.6, d: 1.7 }),
    four: X('Under the Keel', 'arc', { an: 'hv4', rg: 56, a: 120, w: 0.46, r: 0.46, d: 1.15, st: 140, kb: 40, lift: 170 }),
    run: X('Dragged Iron', 'charge', { an: 'hvq', w: 0.52, r: 0.62, dur: 0.34, sp: 420, d: 1.5, kb: 60, lift: 200 }),
    cross: X('Keelbreaker', 'circle', { an: 'hvg', rg: 46, off: 28, w: 0.76, r: 0.85, d: 2, st: 170, kb: 260, quake: 1, nopar: 1 }),
  },
  spear: {
    one: X('First Thrust', 'line', { an: 'sp1', rg: 74, wd: 14, w: 0.36, r: 0.24, d: 0.8, st: 90, kb: 60, big: 0 }),
    two: X('Long Sweep', 'arc', { an: 'sp2', rg: 62, a: 180, w: 0.28, r: 0.34, d: 0.9, st: 70, kb: 90, big: 0 }),
    three: X('Run Through', 'line', { an: 'sp3', rg: 92, wd: 16, w: 0.42, r: 0.6, d: 1.45, st: 250, kb: 230, dl: [0.25, 0.25] }),
    heavy: X('The Throw', 'proj', { an: 'sph', n: 1, sp: 400, rad: 8, life: 0.8, w: 0.6, r: 0.5, d: 1.4, kb: 160, shp: 'spear', el: 'steel' }),
    dash: X('Reaping Step', 'arc', { an: 'spd', rg: 62, a: 210, w: 0.38, r: 0.5, d: 1.1, st: 330, kb: 60, lift: 90, big: 0, rc: 120 }),
    flurry: X('Six Thrusts', 'line', { an: 'spe', rg: 74, wd: 20, w: 0.46, r: 0.6, d: 0.45, kb: 14, big: 0, mt: [6, 0.1] }),
    rise: X('Vault', 'arc', { an: 'rise', rg: 54, a: 160, w: 0.34, r: 0.5, d: 0.95, kb: 30, lift: 190, big: 0 }),
    drop: X('Falling Point', 'leap', { an: 'plunge', rg: 200, rad: 42, w: 0.42, r: 0.65, hi: 100, ld: 0.56, d: 1.5 }),
    four: X('The Other End', 'line', { an: 'sp4', rg: 52, wd: 24, w: 0.3, r: 0.34, d: 0.8, st: 130, kb: 70, big: 0 }),
    run: X('Over the Rail', 'charge', { an: 'fvault', w: 0.48, r: 0.55, dur: 0.3, sp: 480, d: 1.3, kb: 300 }),
    cross: X('Round the Horn', 'circle', { an: 'spg', rg: 62, w: 0.46, r: 0.6, d: 0.55, kb: 50, big: 0, mt: [4, 0.16] }),
  },
  fists: {
    one: X('Left', 'arc', { an: 'fi1', rg: 38, a: 110, w: 0.3, r: 0.18, d: 0.62, st: 120, kb: 34, big: 0 }),
    two: X('Right', 'arc', { an: 'fi2', rg: 38, a: 110, w: 0.17, r: 0.24, d: 0.66, st: 130, kb: 34, big: 0 }),
    three: X('Hook', 'arc', { an: 'fi3', rg: 46, a: 130, w: 0.34, r: 0.55, d: 1.3, st: 150, kb: 200, dl: [0.3, 0.25] }),
    heavy: X('The Long One', 'line', { an: 'fih', rg: 60, wd: 24, w: 0.54, r: 0.65, d: 1.6, st: 360, kb: 300, rc: 120 }),
    dash: X('Flying Knee', 'charge', { an: 'fid', w: 0.36, r: 0.5, dur: 0.3, sp: 480, d: 1.15, kb: 240 }),
    flurry: X('Drum Roll', 'arc', { an: 'fie', rg: 42, a: 110, w: 0.4, r: 0.6, d: 0.34, kb: 6, big: 0, mt: [8, 0.085], run: 70 }),
    rise: X('Uppercut', 'arc', { an: 'rise', rg: 42, a: 150, w: 0.3, r: 0.5, d: 0.95, kb: 30, lift: 210, big: 0 }),
    drop: X('Heel Drop', 'leap', { an: 'plunge', rg: 170, rad: 42, w: 0.38, r: 0.6, hi: 86, ld: 0.5, d: 1.35 }),
    four: X('Elbow', 'arc', { an: 'fi4', rg: 40, a: 130, w: 0.24, r: 0.28, d: 0.7, st: 130, kb: 60, big: 0 }),
    run: X('Running Knee', 'charge', { an: 'fknee', w: 0.38, r: 0.5, dur: 0.28, sp: 490, d: 1.25, kb: 250 }),
    cross: X('Forehead', 'line', { an: 'fhead', rg: 40, wd: 28, w: 0.44, r: 0.55, d: 1.45, st: 190, kb: 180 }),
  },
  gun: {
    one: X('First Shot', 'proj', { an: 'gu1', n: 1, sp: 340, rad: 5, life: 1, w: 0.42, r: 0.26, d: 0.8, kb: 50, big: 0, el: 'shot', shp: 'ball' }),
    two: X('Close Cut', 'arc', { an: 'gu2', rg: 44, a: 150, w: 0.3, r: 0.32, d: 0.8, st: 130, kb: 60, big: 0 }),
    three: X('Second Shot', 'proj', { an: 'gu3', n: 1, sp: 420, rad: 7, life: 0.9, w: 0.5, r: 0.55, d: 1.35, kb: 200, el: 'shot', shp: 'ball', dl: [0.3, 0.25] }),
    heavy: X('Both Barrels', 'proj', { an: 'guh', n: 5, spread: 44, sp: 290, rad: 5, life: 0.42, w: 0.55, r: 0.7, d: 0.7, kb: 130, recoil: 170, el: 'shot', shp: 'ball', rc: 100 }),
    dash: X('Sliding Shot', 'proj', { an: 'gud', n: 3, spread: 18, sp: 330, rad: 5, life: 0.8, w: 0.4, r: 0.5, d: 0.65, st: 280, kb: 80, big: 0, el: 'shot', shp: 'ball' }),
    flurry: X('Fan the Hammer', 'proj', { an: 'gue', n: 1, sp: 330, rad: 5, life: 0.9, w: 0.55, r: 0.7, d: 0.55, kb: 40, big: 0, mt: [6, 0.13], wob: 14, el: 'shot', shp: 'ball' }),
    rise: X('Boot and Barrel', 'arc', { an: 'rise', rg: 44, a: 150, w: 0.34, r: 0.5, d: 0.9, kb: 30, lift: 190, big: 0 }),
    drop: X('Hands Down', 'leap', { an: 'plunge', rg: 170, rad: 42, w: 0.4, r: 0.6, hi: 86, ld: 0.52, d: 1.35 }),
    four: X('The Butt', 'arc', { an: 'fbutt', rg: 40, a: 140, w: 0.28, r: 0.32, d: 0.8, st: 140, kb: 80, big: 0 }),
    run: X('Diving Shots', 'proj', { an: 'guq', n: 1, sp: 340, rad: 5, life: 0.9, w: 0.42, r: 0.55, d: 0.65, st: 260, kb: 80, big: 0, mt: [2, 0.17], el: 'shot', shp: 'ball' }),
    cross: X('Parting Gift', 'do', { an: 'gug', w: 0.46, r: 0.5, d: 1.5, kb: 240, rad: 46, el: 'shot', fn: (e, m) => partingGift(e, m) }),
  },
};
/** Which of them a blow of yours is. */
const ECHO = {};
for (const [k, L] of Object.entries({
  one: 'bl1 hv1 sp1 fi1 gu1',
  two: 'bl2 hv2 sp2 fi2 gu2',
  three: 'bl3 hv3 sp3 fi3 gu3 fir',
  four: 'fboot hv4 sp4 fi4 fbutt',
  run: 'blq hvq fvault fknee guq',
  cross: 'blg hvg spg fthrow fhead gug',
  heavy: 'blh hvh sph fih guh counter',
  flurry: 'ble hve spe fie gue',
  dash: 'bld hvd spd fid gud',
  rise: 'rise bla blb hva spa spb fia fib gua',
  drop: 'plunge',
}))
  for (const a of L.split(' ')) ECHO[a] = k;

/** And your techniques, one after the other: what he makes of each. */
const ECHO_ART = ['flurry', 'dash', 'cross', 'heavy'];

/* ---------- Nobody ----------
   Whatever you are holding, so is he. Whatever you did, he remembers, and does it back to you in the same order. */
/** All the floor but the little of it that is close to him. */
const voidRing = (e, s) =>
  mkThing({
    what: 'void',
    x: e.x,
    y: e.y,
    rad: 0,
    noShade: 1,
    ours: false,
    hp: 1e9,
    t: 0,
    draw(g, X, Y, q) {
      const u = clamp(q.t / s, 0, 1),
        w = clamp((q.t - s) / 0.35, 0, 1),
        R1 = 230;
      if (w >= 1) return;
      g.beginPath();
      g.ellipse(X, Y, R1, R1 * 0.83, 0, 0, TAU);
      g.ellipse(X, Y, 44, 37, 0, 0, TAU, true);
      g.fillStyle = q.t < s ? '#17121f' : '#ff5d73';
      g.globalAlpha = q.t < s ? 0.25 + u * 0.5 : 0.8 * (1 - w);
      g.fill();
      g.globalAlpha = 1;
      g.strokeStyle = q.t < s ? '#ff5d73' : '#fff';
      g.lineWidth = 2;
      g.beginPath();
      g.ellipse(X, Y, 44, 37, 0, 0, TAU);
      g.stroke();
      if (q.t < s) {
        g.globalAlpha = 0.7;
        g.beginPath();
        g.ellipse(X, Y, lerp(R1, 44, u), lerp(R1, 44, u) * 0.83, 0, 0, TAU);
        g.stroke();
        g.globalAlpha = 1;
      }
    },
    step(q, dt) {
      const a = q.t;
      q.t += dt;
      if (e.felled || R.cine) q.gone = true;
      if (a < s && q.t >= s) {
        shake(12);
        flash(0.4, '#ff5d73');
        Snd.play('big');
        Snd.play('hush');
        const p = R.p;
        if (hypot(p.x - q.x, (p.y - q.y) * 1.2) > 48 && p.z < 60) strike(e, p, { an: 'x', k: 'circle', d: 2, kb: 260, big: 1, el: 'hush', nopar: 1 }, q.x, q.y);
        else num(p.x, p.y, 50, 'Close enough', '#d9c9ff', 1);
      }
      if (q.t > s + 0.4) q.gone = true;
    },
  });
const NB_ANIM = {
  /* head on one side, as a gull looks at a crumb */
  nbTilt: swayA(3.4, { r: [0, 0, 0], t: [8, 13, 0], h: [-16, 6], R: [70, -80, 0.96], L: [-70, -80, 0.96], a: [0, 1.6, 0, 0], b: [0, -1.6, 0, 0] }, { t: [8, -13, 0], h: [16, 6] }),
  /* this is how you did it */
  nbEcho: at4([
    [1, { r: [-1, 0, -0.6], t: [10, 16, 0], h: [-20, 12], R: [20, 50, 0.5], L: [-20, 50, 0.5], a: [-2, 1.8, 0, 0], b: [2, -1.8, 0, 0] }],
    [2, { r: [1, 0, -1], t: [16, 0, 0], h: [0, -14], R: [14, 0, 1], L: [-14, 0, 1], a: [-2, 1.8, 0, 20], b: [4, -1.8, 0, 0], ex: 4 }],
    [3, { r: [1, 0, -1], t: [14, 0, 0], h: [0, -14], R: [30, -10, 1], L: [-30, -10, 1], a: [-2, 1.8, 0, 20], b: [4, -1.8, 0, 0], ex: 4 }],
  ]),
  /* hands over the ears, and then everything he would not listen to comes out */
  nbEars: at4([
    [0.6, { r: [0, 0, -3], t: [34, 0, 0], h: [0, 24], R: [22, 62, 0.44], L: [-22, 62, 0.44], ...FEET.wide, ex: 2 }],
    [1, { r: [0, 0, -4], t: [44, 0, 0], h: [0, 30], R: [18, 62, 0.42], L: [-18, 62, 0.42], ...FEET.wide, ex: 2 }],
    [2, { r: [0, 0, 1], t: [-22, 0, 0], h: [0, -34], R: [90, 24, 1], L: [-90, 24, 1], ...FEET.wide, ex: 1 }],
    [3, { r: [0, 0, 0.6], t: [-18, 0, 0], h: [0, -28], R: [84, 10, 1], L: [-84, 10, 1], ...FEET.wide, ex: 1 }],
  ]),
  nbStep: onceA(0.4, [0, { t: [20, 0, 0], R: [60, -70, 0.9], L: [-60, -70, 0.9], a: [-2, 1.8, 0, 30], b: [3, -1.8, 0, 0] }], [1, { t: [4, 10, 0], R: [70, -80, 0.96], L: [-70, -80, 0.96] }]),
  /* coming apart at the edges */
  nbFray: swayA(0.42, { r: [0, 0.8, -2.4], t: [28, 12, 14], h: [20, 14], R: [16, 58, 0.46], L: [-20, 56, 0.46], ...FEET.wide, ex: 2 }, { r: [0, -0.8, -2.6], t: [34, -12, -14], h: [-20, 22] }),
  /* knees drawn up, very small */
  nbHug: swayA(3, { r: [-2.4, 0, -7.4], t: [30, 0, 0], h: [0, 26], R: [6, -34, 0.8], L: [-6, -34, 0.8], a: [3.4, 1.8, 0, 0], b: [3.4, -1.8, 0, 0], ex: 3 }, { t: [34, 0, 0], h: [0, 30] }),
  /* whose hands are these */
  nbLook: swayA(2.4, { r: [0, 0, 0.3], t: [10, 0, 0], h: [0, 24], R: [14, -8, 0.66], L: [-14, -8, 0.66], a: [0, 1.6, 0, 0], b: [0, -1.6, 0, 0] }, { R: [26, -2, 0.7], L: [-26, -2, 0.7], h: [8, 22] }),
};
const NB_BARK = {
  taunt: ['...', 'You do that too.', 'I was good at this once.'],
  stag: ['...who?', 'Which one of us...'],
  hurt: ['That hurt BOTH of us.'],
};
/** His book is yours: written again whenever you change what is in your hand. */
REBOOK.nobody = () => {
  const k = G.wk(),
    Y = YOURS[k],
    far = k === 'gun' ? ['one', 'three'] : k === 'spear' ? ['heavy'] : ['dash', 'one'],
    mv = {};
  for (const n in Y) mv[n] = Object.assign({}, Y[n]);
  Object.assign(mv, {
    echo: X('What You Did', 'do', {
      an: 'nbEcho',
      w: 0.55,
      r: 0.1,
      c: 0.05,
      d: 0,
      tele: 0,
      ok: e => e.tape && e.tape.length > 1,
      fn(e) {
        // and he does it, in the order you did it
        e.str = ['echo', ...e.tape.slice(-5)];
        e.si = 1;
        e.echo = 1;
        e.tape = [];
        Snd.play('hush');
        VFX.add({ k: 'pop', x: e.x, y: e.y, z: 20, r: 40, dur: 0.3, c: '#ff5d73' });
        num(e.x, e.y, 60, 'What you did', '#ff9dad', 1);
      },
    }),
    slip: X('Out of Your Shadow', 'blink', { an: 'nbStep', w: 0.34, r: 0.2, c: 0.12, rg: 240, d: 0, tele: 0 }),
    none: X('Nothing At All', 'do', { an: 'nbEars', w: 1.7, r: 1.1, d: 0, hard: 1, tele: 0, fn: () => {}, pre: e => (voidRing(e, 1.7), num(e.x, e.y, 62, 'Stay close to him', '#d9c9ff', 1)) }),
    self: X('And Did, And Did', 'clone', { an: 'nbEcho', n: 2, cap: 2, w: 0.7, r: 0.5, d: 0, tele: 0, ok: e => !R.ents.some(q => q.clone && !q.dead) }),
  });
  KIN.nobody = k;
  arm('nobody', {
    k,
    gait: { lift: 1, arms: 0.4 },
    wait: 'nbTilt',
    greet: 'nbTilt',
    roar: 'nbEars',
    stag: 'nbFray',
    knee: 'nbHug',
    cry: 'hush',
    tip: 'He gives your own combos back to you, blow for blow. You know how they go: parry them.',
    anim: NB_ANIM,
    mv,
    tick(e, t, d, dt) {
      const p = R.p;
      // watch, and remember
      if (!e.tape) e.tape = [];
      const now = p.st === 'art' ? p.art : p.st === 'atk' && p.mv ? p.mvN : 0;
      if (now && now !== e.sawN) {
        e.sawN = now;
        const n = p.st === 'art' ? ECHO_ART[ARTS[G.wk()].indexOf(p.art.m)] || ECHO[p.art.m.an] || (p.art.m.art === 'heave' ? 'cross' : '') : ECHO[p.mv.an];
        if (n) {
          if (R.t - (e.tapeT || 0) > 1.6) e.tape = [];
          e.tapeT = R.t;
          e.tape.push(n);
          if (e.tape.length > 5) e.tape.shift();
        }
      }
      if (!e.str) e.echo = 0;
      // you put something else in your hand: so does he
      if (e.st === 'idle' && G.wk() !== KIN.nobody) {
        REBOOK.nobody();
        e.D = DUEL.nobody;
        e.str = null;
        dress(e, { wpn: shadeWep() });
        puff(e.x, e.y, '#ff5d73');
        num(e.x, e.y, 60, 'Me too', '#ff9dad', 1);
        Snd.play('metal');
      }
      void t, d, dt;
    },
    parried(e) {
      if (!e.echo) return;
      e.echo = 0;
      num(e.x, e.y, 66, 'You know how that one goes', '#ffe08a', 1);
      setStagger(e, 2.6);
    },
    ans: [['hop', 0.2], ['guard', 0.18], ['parry', 0.1]],
    shot: [['side', 0.4]],
    riposte: k === 'gun' ? ['two', 'heavy'] : ['two', 'three'],
    mash: ['slip', 'two'],
    mashN: 5,
    wake: ['slip'],
    bark: NB_BARK,
    ph: [
      {
        way: 'mirror',
        gap: 74,
        rest: [0.6, 1.2],
        far,
        str: [
          [['echo'], 7, 0, 260, 5],
          [['one', 'two', 'four', 'three'], 4, 0, 96],
          [['heavy'], 2, 0, 120, 4],
          [['run', 'two'], 3, 60, 260, 4],
          [['rise', 'drop'], 2, 0, 80, 7],
        ],
      },
      {
        way: 'circle',
        gap: 104,
        rest: [0.5, 1.05],
        set: 'name',
        far: ['slip', 'one', 'two'],
        str: [
          [['echo'], 7, 0, 260, 5],
          [['slip', 'one', 'two', 'three'], 5, 50, 260, 4],
          [['one', 'two', 'flurry'], 3, 0, 96],
          [['one', 'two', 'four', 'cross'], 3, 0, 96, 6],
          [['none'], 3, 0, 260, 13],
          [['dash', 'heavy'], 3, 60, 260, 5],
        ],
      },
      {
        way: 'mirror',
        gap: 62,
        rest: [0.3, 0.75],
        set: 'name',
        far: ['slip', 'three'],
        str: [
          [['echo'], 7, 0, 260, 4],
          [['slip', 'one', 'two', 'three'], 4, 40, 260, 4],
          [['one', 'two', 'flurry', 'heavy'], 4, 0, 96],
          [['one', 'two', 'four', 'cross'], 4, 0, 96, 5],
          [['run', 'three'], 3, 70, 260, 5],
          [['self'], 2, 0, 260, 16],
          [['none'], 3, 0, 260, 11],
          [['rise', 'drop'], 3, 0, 90, 6],
        ],
      },
    ],
  });
};
/** What you hold, as a shadow would hold it. */
const shadeWep = () => Object.assign({}, curWep().look, { c: '#ff5d73', g: '#3a1a2e', h: '#17121f' });

/* ---------- your rival ----------
   Style and shard are rolled with the seed; the temper decides how they use them. */
const RV_ANIM = {
  /* blade before the face, and swept down */
  rvSalute: onceA(1.3, [0, { t: [0, 0, 0] }], [0.28, { r: [0, 0, 0.5], t: [-6, 0, 10], h: [0, -4], R: [6, 24, 0.46], W: [0, 86], L: [-110, -50, 0.8], g: 0, a: [0, 1.2, 0, 0], b: [0, -1.2, 0, 0] }, 1], [0.6, { r: [0, 0, 0.5], t: [-6, 0, 10], h: [0, -4], R: [6, 26, 0.46], W: [0, 88], L: [-110, -50, 0.8], g: 0, a: [0, 1.2, 0, 0], b: [0, -1.2, 0, 0] }], [0.78, { r: [0, 0, 0.2], t: [4, 0, 30], R: [90, -40, 1], W: [90, -30], L: [-110, -50, 0.8], g: 0, a: [0, 1.4, 0, 0], b: [1, -1.4, 0, 0] }, 1], [1, { r: [0, 0, 0.2], t: [2, 0, 26], R: [84, -44, 1], W: [84, -34], L: [-110, -50, 0.8], g: 0, a: [0, 1.4, 0, 0], b: [1, -1.4, 0, 0] }]),
  rvGlove: onceA(0.8, [0, { t: [0, 0, 0], L: [-20, -20, 0.6], R: [70, -70, 0.9], g: 0 }], [0.3, { t: [4, 0, 40], y: 10, L: [-120, -20, 0.8], R: [70, -70, 0.9], g: 0, a: [-1, 1.4, 0, 0], b: [1.4, -1.6, 0, 0] }], [0.45, { r: [1, 0, -0.4], t: [12, 0, -30], y: -10, L: [0, -10, 1], R: [80, -70, 0.9], g: 0, a: [4, 1.4, 0, 0], b: [-1, -1.6, 0, 30], ex: 1 }, 1], [1, { r: [1, 0, -0.4], t: [10, 0, -26], y: -10, L: [6, -16, 1], R: [80, -70, 0.9], g: 0, a: [4, 1.4, 0, 0], b: [-1, -1.6, 0, 30] }]),
  /* hands on knees: ran the whole way */
  rvPant: swayA(0.7, { r: [-1.4, 0, -2], t: [56, 0, 0], h: [0, -34], R: [22, -66, 0.8], L: [-22, -66, 0.8], W: [60, -50], g: 0, a: [1.6, 2, 0, 0], b: [0, -2, 0, 0], ex: 1 }, { t: [62, 0, 0], r: [-1.4, 0, -2.4] }),
  rvThumb: onceA(0.8, [0, { t: [0, 0, 0] }], [0.4, { r: [0, 0, 0.4], t: [-10, 0, -16], h: [8, -10], L: [-6, 10, 1], R: [80, -70, 0.9], g: 0, a: [0, 1.4, 0, 0], b: [0.6, -1.6, 0, 0], ex: 4 }, 1], [1, { r: [0, 0, 0.4], t: [-8, 0, -16], h: [8, -8], L: [-6, 14, 1], R: [80, -70, 0.9], g: 0, a: [0, 1.4, 0, 0], b: [0.6, -1.6, 0, 0], ex: 4 }]),
  rvRead: swayA(2, { r: [0, 0, 0.2], t: [8, 0, 0], h: [0, 18], R: [16, -10, 0.6], L: [-16, -10, 0.6], W: [90, -60], g: 0, a: [0, 1.4, 0, 0], b: [1, -1.6, 0, 0] }, { h: [6, 22] }),
  rvTear: onceA(0.7, [0, { t: [6, 0, 0], h: [0, 10], R: [10, 0, 0.7], L: [-10, 0, 0.7], g: 0 }], [0.45, { t: [10, 0, 0], h: [0, 10], R: [4, 6, 0.7], L: [-4, 6, 0.7], g: 0, ex: 1 }], [0.6, { r: [0, 0, -0.6], t: [2, 0, 0], h: [0, -8], R: [84, 10, 0.9], L: [-84, 10, 0.9], g: 0, ...FEET.wide, ex: 1 }, 1], [1, { r: [0, 0, -0.6], t: [2, 0, 0], h: [0, -8], R: [80, -10, 0.9], L: [-80, -10, 0.9], g: 0, ...FEET.wide, ex: 1 }]),
  rvPoint: onceA(1.1, [0, { t: [0, 0, 0] }], [0.2, { r: [1, 0, -0.6], t: [12, 0, -30], y: -10, R: [4, 4, 1], W: [2, 2], L: [-110, -40, 0.8], g: 0, a: [4, 1.6, 0, 0], b: [-1.6, -1.8, 0, 30], ex: 1 }, 1], [1, { r: [1, 0, -0.6], t: [12, 0, -30], y: -10, R: [4, 6, 1], W: [2, 6], L: [-110, -40, 0.8], g: 0, a: [4, 1.6, 0, 0], b: [-1.6, -1.8, 0, 30], ex: 1 }]),
  /* cork out with the teeth, head back */
  rvDrink: at4([
    [0.4, { r: [0, 0, 0], t: [4, 0, 20], L: [-20, 40, 0.5], R: [90, -50, 0.9], W: [90, -50], g: 0 }],
    [1, { r: [-0.6, 0, 0.2], t: [-22, 0, 14], h: [0, -32], L: [0, 62, 0.56], R: [90, -50, 0.9], W: [90, -50], g: 0, ex: 1 }],
    [2, { r: [0, 0, 0], t: [2, 0, 0], h: [0, 4], L: [-80, -20, 0.9], R: [80, -40, 0.9], W: [80, -30], g: 0, ex: 1 }],
    [3, { r: [0, 0, 0.6], t: [-8, 0, 0], h: [0, -10], L: [-60, -10, 0.6], R: [70, 10, 0.8], W: [60, 30], g: 0, ex: 1 }],
  ]),
  rvSmoke: at4([
    [1, { r: [0, 0, 0.4], t: [-10, 0, 40], L: [-30, 60, 0.9], R: [90, -40, 0.9], W: [90, -40], g: 0 }],
    [2, { r: [0, 0, -3], t: [30, 0, -20], L: [0, -60, 0.96], R: [90, -40, 0.9], W: [90, -40], g: 0, ...FEET.wide }],
    [3, { r: [0, 0, -2.6], t: [24, 0, -10], L: [-20, -60, 0.96], R: [90, -40, 0.9], W: [90, -40], g: 0, ...FEET.wide }],
  ]),
  rvReel: swayA(1.2, { r: [0, 0.6, -2], t: [22, 10, 10], h: [-14, 14], R: [50, -50, 0.9], W: [40, -70], L: [-10, 0, 0.5], g: 0, a: [-2, 2, 0, 0], b: [2, -2, 0, 0], ex: 2 }, { r: [0, -0.6, -2.2], t: [30, -8, 10], h: [10, 22] }),
  rvKnee: swayA(1.4, { r: [0, 0, -7.2], t: [22, 0, 0], h: [0, 10], R: [20, -50, 0.9], W: [20, -40], L: [-16, -50, 0.9], g: 0, ...FEET.knee, ex: 2 }, { t: [30, 0, 0], h: [0, 20] }),
  /* both fists into the ground */
  rvPunch: {
    d: 0.9,
    loop: 1,
    k: [
      [0, { r: [0, 0, -7.4], t: [44, 0, 0], h: [0, 20], R: [14, -60, 1], L: [-20, -60, 0.9], W: [100, -4], g: 0, ...FEET.knees, ex: 2 }],
      [0.4, { r: [0, 0, -7.2], t: [16, 0, 30], h: [0, 10], R: [60, 60, 0.8], L: [-20, -60, 0.9], W: [100, 40], g: 0, ...FEET.knees, ex: 1 }],
      [0.52, { r: [0, 0, -7.4], t: [48, 0, 0], h: [0, 20], R: [12, -60, 1], L: [-20, -60, 0.9], W: [100, -4], g: 0, ...FEET.knees, ex: 1 }, 1],
      [1, { r: [0, 0, -7.4], t: [44, 0, 0], h: [0, 20], R: [14, -60, 1], L: [-20, -60, 0.9], W: [100, -4], g: 0, ...FEET.knees, ex: 2 }],
    ],
  },
  /* flat on the back, laughing at the sky */
  rvLaugh: swayA(0.5, { fl: -90, al: -11, t: [0, 0, 0], h: [10, 10], R: [80, -20, 1], L: [-40, 20, 0.5], W: [90, 0], g: 0, a: [0, 2, 0, 0], b: [2, -2, 3, -20], ex: 4 }, { t: [7, 0, 0], h: [-6, 16], b: [2, -2, 4, -30] }),
  rvReach: swayA(1.6, { r: [-3, 0, -7.4], t: [10, 0, -16], h: [0, -16], R: [60, -50, 0.9], W: [90, -4], L: [4, 34, 1], g: 0, ...FEET.sit, ex: 4 }, { L: [-4, 40, 1], h: [0, -20] }),
  rvStand: swayA(3, { r: [0, 0, 0.4], t: [0, 0, 0], h: [0, 6], R: [70, -78, 0.95], W: [50, -80], L: [-70, -78, 0.95], g: 0, a: [0, 1.6, 0, 0], b: [0, -1.6, 0, 0] }, { h: [4, 8] }),
};
/** What the temper does to a fighter: how they stand, move, answer and pass the time. */
const TEMPER = {
  proud: {
    st: { t: [-6, 0, 24], h: [-16, -4] },
    way: 'fence', gap: 64, rest: [0.55, 1.05], taunt: 'rvSalute', wait: 'rvSalute', greet: 'rvSalute', roar: 'rvPoint',
    ans: [['parry', 0.34], ['hop', 0.14]], shot: [['side', 0.45]],
    bark: { taunt: ['Is that your guard, or are you resting?', 'Again. Properly this time.'], stag: ['That did NOT happen.', 'Lucky. LUCKY.'], hurt: ['A fair touch.'], gloat: ['As it should be.', 'Correct. The record stands corrected.'] },
  },
  cheerful: {
    st: { r: [0, 0, -0.6], t: [6, 0, 10], h: [-8, 0] },
    way: 'dance', gap: 66, rest: [0.45, 1.05], taunt: 'rvThumb', wait: 'wave', greet: 'wave', roar: 'cheer',
    ans: [['hop', 0.34], ['dash', 0.12]], shot: [['side', 0.4]],
    bark: { taunt: ['Oh, that one was GOOD!', 'Did you see that? I nearly had you!'], stag: ['Stars! Actual stars!', 'Hold on, hold on...'], hurt: ['Ow! Ha! Ow!'], gloat: ['I did it! I DID it! ...Are you all right?', 'One for me! Same time next week?'] },
  },
  cold: {
    st: { r: [0, 0, 0.3], t: [0, 0, 40], h: [-30, 4] },
    way: 'circle', gap: 84, rest: [0.75, 1.3], taunt: 'rvStand', wait: 'rvStand', greet: 'rvStand', roar: 'rvPoint',
    ans: [['parry', 0.3], ['side', 0.26]], shot: [['side', 0.6]],
    bark: { taunt: ['Twelve.', 'You drop your shoulder first.', 'Thirteen.'], stag: ['...unplanned.', 'That was not in the notes.'], hurt: ['Noted.'], gloat: ['Eleven mistakes. An improvement.', 'As counted.'] },
  },
  jealous: {
    st: { r: [1, 0, -1.6], t: [22, 0, 14], h: [0, -16] },
    way: 'stalk', gap: 50, rest: [0.35, 0.8], taunt: 'rvPoint', wait: 'rvRead', greet: 'rvPoint', roar: 'rvPoint',
    ans: [['hop', 0.16], ['dash', 0.22]], shot: [['side', 0.3]],
    bark: { taunt: ['Stop SMILING.', 'They wrote a SONG about you.'], stag: ['No! No, no, NO!', 'Everyone saw that...'], hurt: ['Of course. OF COURSE.'], gloat: ['Write THAT down. Somebody write that DOWN.', 'Me. This time it was ME.'] },
  },
};
/** What a shard does in your hands, slow enough to be seen coming. */
const borrowed = (m, el) => {
  const odd = /ally|form|orbit|timestop|buff|chain|zone/.test(m.k);
  return X(
    m.nm,
    odd ? 'ring' : m.k,
    Object.assign({}, m, { w: Math.max(0.5, (m.w || 0) * 1.4), r: 0.6, d: clamp((m.d || 1) * 0.75, 0.5, 1.5), el, delay: 0.85, rc: 260, big: 1, kb: m.kb || 140, ifr: 0 }, odd ? { n: 2, sp: 170, rg: 150, k: 'ring' } : {}),
  );
};
REBOOK.rival = () => {
  const V = G.rival,
    T = TEMPER[V.temper],
    S = SHARDS[V.shard],
    k = V.sty,
    sta = 'rv_' + V.temper + '_' + k,
    mv = {};
  for (const n in YOURS[k]) mv[n] = Object.assign({}, YOURS[k][n]);
  Object.assign(mv, {
    s1: borrowed(S.m[0], S.el),
    s2: borrowed(S.m[1], S.el),
    s3: borrowed(S.m[2], S.el),
    ult: Object.assign(borrowed(S.u, S.el), { w: 0.9, r: 1 }),
    /* one bottle, and it is a slow one */
    potion: X('Medicinal', 'do', {
      an: 'rvDrink',
      w: 1.25,
      r: 0.5,
      d: 0,
      tele: 0,
      frag: 1,
      ok: e => !e.drank && e.hp < e.max * 0.5,
      pre(e) {
        e.drank = 1;
        num(e.x, e.y, 58, 'Drinking! Hit them!', '#ffe08a', 1);
        Snd.play('bubble');
      },
      fn(e) {
        heal(e, e.max * 0.13);
        burst(e.x, e.y, 26, ['#ff9dad', '#fff', '#8fe3c0'], 16, 90);
        Snd.play('light');
      },
    }),
    smoke: X('Gone', 'do', {
      an: 'rvSmoke',
      w: 0.34,
      r: 0.12,
      c: 0.05,
      d: 0,
      tele: 0,
      rc: 160,
      fn(e, m, t) {
        for (let i = 0; i < 9; i++) puff(e.x + rnd.r(-26, 26), e.y + rnd.r(-16, 16), i % 2 ? '#cfc8d8' : '#8f86a0');
        const p = t || R.p,
          a = angTo(e, p) + rnd.r(-0.7, 0.7),
          s = freeSpot(R.z, p.x + Math.cos(a) * 58, p.y + Math.sin(a) * 46);
        e.x = s.x;
        e.y = s.y;
        e.aim = angTo(e, p);
        Snd.play('hush');
      },
    }),
  });
  if (!STANCE[sta]) {
    STANCE[sta] = pose3(STANCE[k], T.st);
    KIN[sta] = k;
    if (READY[k] || READY.blade) READY[sta] = READY[k] || READY.blade;
  }
  KIN.rival = k;
  const gun = k === 'gun',
    ph = [
      {
        hp: 1,
        spd: 1,
        way: T.way,
        step: 0.44,
        gap: gun ? T.gap + 40 : T.gap,
        rest: T.rest,
        taunt: T.taunt,
        far: gun ? ['one', 'three'] : k === 'spear' ? ['heavy'] : ['dash', 'one'],
        str: [
          [['one', 'two', 'three'], 5, 0, gun ? 260 : 98],
          [['one', 'two'], 3, 0, 98],
          [['one', 'four', 'three'], 2, 0, 90, 5],
          [['heavy'], 3, 0, k === 'spear' ? 260 : 116, 4],
          [['run', 'two'], 3, 60, 260, 4],
          [['smoke', 'two'], 2, 0, 160, 11],
        ].concat(V.lvl >= 5 ? [[['s1'], 3, 50, 300, 6]] : []),
      },
      {
        hp: 0.55,
        spd: 1.14,
        line: V.mood > 25 ? 'Do not you DARE go easy on me!' : 'I trained for THIS. For YOU.',
        way: T.way,
        step: 0.38,
        gap: gun ? T.gap + 30 : T.gap - 6,
        rest: [T.rest[0] * 0.7, T.rest[1] * 0.75],
        taunt: T.taunt,
        look: { outfit: 'vest', cape: null, face: 'fierce' },
        far: gun ? ['one', 'three'] : ['dash', 'two'],
        str: [
          [['one', 'two', 'four', 'three'], 4, 0, gun ? 120 : 98],
          [['one', 'two', 'flurry'], 4, 0, gun ? 260 : 98],
          [['one', 'two', 'four', 'cross'], 3, 0, 98, 6],
          [['rise', 'drop'], 3, 0, 80, 6],
          [['dash', 'two', 'three'], 3, 50, 260, 4],
          [[V.lvl >= 9 ? 's2' : 's1'], 3, 40, 300, 5],
          [['smoke', 'heavy'], 2, 0, 160, 9],
          [['potion'], 9, 70, 400, 30],
        ],
      },
    ];
  if (V.lvl >= 12)
    ph.push({
      hp: 0.25,
      spd: 1.28,
      line: 'Everything. I am giving you EVERYTHING.',
      way: T.way,
      step: 0.34,
      gap: T.gap - 8,
      rest: [T.rest[0] * 0.5, T.rest[1] * 0.55],
      look: { glowEye: EL[S.el].c },
      far: gun ? ['one', 'three'] : ['dash', 'two'],
      str: [
        [['ult'], 4, 0, 300, 14],
        [['one', 'two', 'flurry', 'three'], 4, 0, gun ? 260 : 98],
        [['dash', 'rise', 'drop'], 4, 40, 260, 5],
        [['run', 'four', 'cross'], 4, 50, 260, 5],
        [['s3'], 3, 40, 300, 6],
        [['smoke', 'one', 'two', 'three'], 3, 0, 160, 8],
        [['potion'], 9, 70, 400, 30],
      ],
    });
  const L = {
      proud: ['I heard a story about you. I did not like who won.', 'Correct the record. Now.'],
      cheerful: [`${G.name}! I have been looking EVERYWHERE!`, 'Fight me! It will be great!'],
      cold: ['I counted your last fight. Nineteen mistakes.', 'This will be shorter.'],
      jealous: ['Everyone asks me about you. EVERYONE.', 'After today they will ask you about me.'],
    }[V.temper],
    ag =
      V.l > V.w
        ? [`${V.l} losses. I remember each one. Third step, left foot, every time.`, 'Not today.']
        : V.w
          ? [`${V.w} to ${V.l}. I am keeping count so you do not have to.`, 'Come on, then.']
          : L;
  if (R.z && R.z.kind === 'world' && inTown()) ph[0].set = 'crowd';
  BOSS.rival = {
    n: V.n,
    t: V.mood > 40 ? 'Your Friend, Unfortunately' : V.mood < -40 ? 'Who Will Not Forgive You' : 'Your Rival',
    lvl: V.lvl,
    el: S.el,
    spd: 80,
    look: Object.assign({}, V.look, { scale: 1.12 + Math.min(0.16, V.lvl * 0.006), wpn: WEAPONS[V.wpn].look }),
    idle: 'idle_low',
    intro: L,
    again: ag,
    win: V.mood > 25 ? 'Hah... hah... again next week?' : 'No. No, no. I had you. I HAD you.',
    drop: { coin: 80 + V.lvl * 40 },
    ph,
  };
  const D = {
    k,
    sta,
    gait: { cheerful: { lift: 1.6, bob: 1.8, len: 0.92 }, proud: { lean: -5, arms: 0.5 }, cold: { bob: 0.5, arms: 0.3, lean: -2 }, jealous: { lean: 10, lift: 1.2, arms: 1.3 } }[V.temper],
    wait: T.wait,
    greet: T.greet,
    roar: T.roar,
    stag: 'rvReel',
    knee: 'rvKnee',
    cry: 'metal',
    tip: 'Everyone fights you differently. When they reach for a bottle, do not let them finish it.',
    anim: RV_ANIM,
    mv,
    ans: T.ans,
    shot: T.shot,
    riposte: gun ? ['two', 'heavy'] : ['two', 'three'],
    mash: ['smoke', 'two'],
    mashN: 6,
    wake: ['heavy'],
    bark: T.bark,
    ph: ph.map(() => ({})),
  };
  arm('rival', D);
  DUEL[sta] = D;
};

/* ---------- the dark, and your name in pieces ---------- */
SETS.name = {
  light: [0.42, 0.38, 0.6],
  enter(s) {
    const w = (G.name.match(/\p{L}/gu) || ['M', 'E']).join('').toUpperCase();
    s.word = w.slice(0, 6).split('');
    s.got = s.word.map(() => 0);
    s.n = 2.2;
    s.lit = 0;
    toast('Your name is lying about in pieces. Pick it up, and say it.');
  },
  step(s, dt, e) {
    s.lit = Math.max(0, s.lit - dt);
    const L = things('letter');
    if (L.length || (s.n -= dt) > 0) return;
    s.n = 7;
    s.got = s.word.map(() => 0);
    const a0 = rnd() * TAU;
    s.word.forEach((c, i) => {
      const a = a0 + (i / s.word.length) * TAU + rnd.r(-0.25, 0.25),
        r = rnd.r(58, 112),
        f = freeSpot(R.z, s.x + Math.cos(a) * r, s.y + Math.sin(a) * r * 0.8);
      mkThing({
        what: 'letter',
        x: f.x,
        y: f.y,
        rad: 0,
        ours: false,
        hp: 1e9,
        c,
        i,
        glow: 54,
        glowA: 1,
        shade: 5,
        life: 15,
        noShade: 0,
        draw() {},
        step(q, dq) {
          if (e.felled) return (q.gone = true);
          if ((q.life -= dq) <= 0) {
            q.gone = true;
            puff(q.x, q.y, '#6d52b8');
            return;
          }
          if (often(3, dq)) part(q.x + rnd.r(-6, 6), q.y, rnd.r(4, 18), { vz: 20, g: 0, c: '#ffe08a', l: 0.6, s: 1.3, gl: 1 });
          if (dist(q, R.p) > 19 || R.p.dead) return;
          q.gone = true;
          s.got[q.i] = 1;
          Snd.play('bell');
          num(q.x, q.y, 34, c, '#ffe08a', 1);
          burst(q.x, q.y, 12, ['#ffe08a', '#fff'], 10, 90, { g: 0, gl: 1 });
          if (s.got.every(Boolean)) SETS.name.said(s, e);
        },
      });
    });
  },
  /* somebody said it */
  said(s, e) {
    s.n = 13;
    s.lit = 4;
    s.got = s.word.map(() => 1);
    say(R.p, G.name + '!', 1.8);
    e.hp = Math.max(1, e.hp - e.max * 0.04);
    flash(0.8, '#ffe08a');
    shake(9);
    ringFx(R.p.x, R.p.y, 120, '#ffe08a');
    Snd.play('light');
    Snd.play('toll');
    e.st = 'idle';
    e.mv = null;
    e.str = null;
    setStagger(e, 3.6);
    num(e.x, e.y, 66, 'That is... my...', '#d9c9ff', 1);
  },
  draw(g, X, Y, s, now) {
    // the word on the floor, filling in
    const n = s.word.length,
      x = s.x - X,
      y = s.y - Y;
    g.save();
    g.translate(x, y);
    g.scale(1, 0.72);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '700 46px "Pixelify Sans","Atkinson Hyperlegible",sans-serif';
    s.word.forEach((c, i) => {
      g.globalAlpha = s.got[i] ? 0.9 : 0.24;
      g.fillStyle = s.got[i] ? '#ffe08a' : '#6d52b8';
      g.fillText(c, (i - (n - 1) / 2) * 36, 0);
    });
    g.restore();
    g.globalAlpha = 1;
    void now;
  },
  over(g, X, Y, s, now) {
    // letters and eyes shine through any dark
    g.textAlign = 'center';
    g.textBaseline = 'alphabetic';
    g.font = '700 20px "Pixelify Sans","Atkinson Hyperlegible",sans-serif';
    for (const q of things('letter')) {
      if (q.life < 3 && (q.life * 6) % 2 < 1) continue;
      const x = q.x - X,
        y = q.y - Y - 7 - Math.sin(now * 3 + q.i) * 2;
      g.fillStyle = '#1b1330';
      for (const [u, v] of [[-1.4, 0], [1.4, 0], [0, -1.4], [0, 1.4]]) g.fillText(q.c, x + u, y + v);
      g.fillStyle = '#ffe08a';
      g.fillText(q.c, x, y);
    }
    g.textAlign = 'left';
  },
};

/* ---------- a crowd: nobody in a harbour town misses a fight ---------- */
SETS.crowd = {
  enter(s, e) {
    s.n = 3;
    s.q = [];
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI * (0.06 + (0.88 * (i + 0.5)) / 6),
        f = freeSpot(R.z, e.hx + Math.cos(a) * 148, e.hy + Math.sin(a) * 104);
      s.q.push(
        extra(f.x, f.y, {
          scene: 0,
          hp: 1e9,
          max: 1e9,
          rad: 7,
          f: f.x < e.hx ? 1 : -1,
          look: OF({
            skin: rnd.pick(['#f0c9a4', '#c98d5e', '#8a5636', '#5a3524', '#e0b088']),
            hair: rnd.pick(['swept', 'cropped', 'tail', 'bun', 'bald', 'curls']),
            hairC: rnd.pick(['#3a2a22', '#8a5a34', '#d9b25a', '#d6d6dc', '#1d1a24']),
            outfit: rnd.pick(['shirt', 'vest', 'stripes']),
            topC: rnd.pick(['#8a4f2d', '#2f6f73', '#b8a27a', '#7a3a4e', '#4a5f8a']),
            pants: rnd.pick(['#3a3448', '#5a4a3a', '#2a3a4a']),
            hat: rnd.pick(['none', 'none', 'bandana', 'wide', 'beanie']),
            hatC: rnd.pick(['#c0304a', '#d8a02e', '#3a4a5e']),
            acc: 'none',
          }),
          pose: rnd.pick(['cheer', 'arms', 'cheer', 'talk']),
        }),
      );
    }
  },
  step(s, dt, e) {
    if ((s.n -= dt) > 0) return;
    s.n = rnd.r(3.5, 7);
    const q = rnd.pick(s.q.filter(k => !k.gone));
    if (!q) return;
    const p = R.p;
    say(q, rnd.pick(p.hp / p.max < e.hp / e.max - 0.15 ? ['Get UP!', 'I had coin on you!', 'Behind you!', 'Oh, that is not good.'] : e.hp / e.max < 0.4 ? ['Finish it!', `${G.name}! ${G.name}!`, 'Somebody fetch the paper!'] : ['Two coins on the coat!', 'Mind my window!', 'Hit them AGAIN!', 'Ooh. That will bruise.', 'My mother hits harder!']), 1.8);
    q.pose = 'cheer';
  },
};
