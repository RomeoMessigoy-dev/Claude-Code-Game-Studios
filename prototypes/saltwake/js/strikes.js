/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake strikes: the fourth blow of every string, what a sprint turns an attack into, and the second way of
   ending a string. Poses are written as in anims.js, moves as in data.js. */
'use strict';
/* Animations whose name begins with f are struck with a hand or a foot, whatever is in the other one. */
Object.assign(ANIM, {
  /* ---------- the blow between: it opens them up for the last one ---------- */
  /* a boot in the belly, sword already going back over the shoulder */
  fboot: at4([
    [1, { r: [0.2, 0, -0.9], t: [2, 0, 36], y: 6, h: [0, 4], R: [112, 20, 0.78], L: [-26, 6, 0.62], W: [152, 50], a: [3.4, 1.4, 8.8, 18], b: [0.8, -1.5, 0, 0] }],
    [2, { r: [3, 0, 0.1], t: [-24, 8, 10], y: -16, h: [0, 16], R: [130, 32, 0.88], L: [-76, 8, 0.86], W: [162, 56], a: [13, 0.5, 11, -34], b: [0.8, -1.5, 0, 16], ex: 1 }],
    [2.5, { r: [3, 0, 0], t: [-20, 8, 14], y: -14, h: [0, 12], R: [130, 36, 0.88], L: [-72, 6, 0.84], W: [164, 58], a: [11.6, 0.7, 10, -28], b: [0.8, -1.5, 0, 14] }],
    [3, { r: [2.8, 0, -0.4], t: [-8, 4, 24], y: -4, R: [124, 40, 0.86], L: [-56, 4, 0.72], W: [166, 60], a: [7, 1.4, 4.4, 0], b: [0.6, -1.6, 0, 14] }],
  ]),
  /* up from under with the whole back, so that the weapon ends where the last blow begins */
  hv4: at4([
    [1, { r: [-1.6, 0, -4.8], t: [30, 6, 70], y: 28, R: [110, -46, 0.94], W: [160, -22], g: 1, a: [-4, 2.4, 0, 14], b: [3.4, -2, 0, 0] }],
    [1.6, { r: [1.4, 0, -3.8], t: [18, 4, 28], y: 4, R: [62, -44, 1], W: [66, -34], g: 1, a: [-2.4, 2.4, 0, 34], b: [5, -2, 0, 0], ex: 1 }],
    [2, { r: [3.6, 0, -0.8], t: [-2, -4, -12], y: -16, R: [8, 14, 1], W: [2, 22], g: 1, a: [-1.6, 2.2, 0, 48], b: [6.4, -2, 0, 8], ex: 1 }],
    [3, { r: [3.2, 0, 0.8], t: [-22, -8, -42], y: -22, h: [0, -12], R: [-26, 70, 0.98], W: [-156, 58], g: 1, a: [-1.4, 2.2, 0, 54], b: [6.2, -2, 0, 20], ex: 1 }],
  ]),
  /* the other end of the spear, under the chin; then it comes round to point at them again */
  sp4: at4([
    [1, { r: [-1.2, 0, -2.4], t: [16, 0, -38], y: -14, R: [30, -30, 0.6], W: [172, -4], g: 1, go: 6, a: [2.6, 1.9, 0, 0], b: [-3.2, -1.7, 0, 16] }],
    [2, { r: [4, 0, -0.8], t: [2, 0, 34], y: 26, h: [0, -6], R: [-6, 16, 1], W: [178, -34], g: 1, go: 7, a: [-2.4, 1.9, 0, 44], b: [7, -1.6, 0, 0], ex: 1 }],
    [2.6, { r: [3.8, 0, -0.8], t: [2, 0, 42], y: 28, R: [16, 30, 0.96], W: [160, -20], g: 0.9, go: 6, a: [-2.4, 1.9, 0, 42], b: [6.8, -1.6, 0, 0] }],
    [3, { r: [2.8, 0, -1.2], t: [2, 0, 54], y: 32, R: [80, 24, 0.86], W: [70, 16], g: 0.3, go: 4, a: [-3, 1.9, 0, 34], b: [5.6, -1.6, 0, 0] }],
  ]),
  /* the butt of the pistol across the jaw */
  fbutt: at4([
    [1, { r: [0, 0, -1.8], t: [8, 0, 50], y: 18, R: [106, 26, 0.76], L: [-50, -8, 0.6], W: [70, 74], O: [-60, 10], a: [-1.8, 1.7, 0, 12], b: [3.2, -1.7, 0, 0] }],
    [2, { r: [4, 0, -1.8], t: [20, -4, -14], y: -18, R: [28, 14, 1], L: [-126, -10, 0.84], W: [14, 82], O: [-136, 0], a: [6.4, 1.6, 0, 0], b: [-1.6, -1.8, 0, 46], ex: 1 }],
    [3, { r: [4.4, 0, -2.2], t: [26, -8, -52], y: -30, R: [-40, -10, 0.9], L: [-140, -20, 0.8], W: [-40, 62], O: [-150, 0], a: [6.4, 1.6, 0, 0], b: [-1.6, -1.8, 0, 50] }],
  ]),

  /* ---------- out of a sprint ---------- */
  /* off one foot with the blade over the shoulder, and all of that comes down in front */
  blq: at4([
    [1, { r: [0.6, 0, 0.8], t: [-4, 0, 48], y: 16, h: [0, 4], R: [112, 56, 0.92], L: [-8, 24, 0.84], W: [164, 58], a: [-6.6, 1.6, 1.4, 84], b: [5.2, -1.6, 6.4, 0], al: 3 }],
    [1.6, { r: [1.6, 0, 0.8], t: [4, 0, 26], y: 4, R: [54, 66, 0.98], L: [-60, 14, 0.86], W: [86, 74], a: [-6.8, 1.6, 4, 78], b: [7, -1.6, 4, -10], al: 5.4, ex: 1 }],
    [2, { r: [5.4, 0, -4.4], t: [38, -6, -14], y: -18, R: [12, -14, 1], L: [-142, 4, 0.92], W: [6, -16], a: [-4.4, 1.9, 0, 66], b: [10, -1.8, 0, 0], ex: 1 }],
    [3, { r: [6, 0, -5.2], t: [44, -8, -58], y: -32, R: [-46, -52, 0.9], L: [-152, -14, 0.82], W: [-126, -26], a: [-4.4, 1.9, 0, 70], b: [10, -1.8, 0, 0] }],
  ]),
  /* it drags behind until it does not */
  hvq: at4([
    [0.8, { r: [1, 0, -2.8], t: [34, 0, 42], y: 22, h: [0, -8], R: [152, -52, 1], L: [-20, 0, 0.7], W: [174, -24], g: 0, a: [-5.4, 2.2, 0, 62], b: [5.2, -2, 2, -8] }],
    [1, { r: [1.4, 0, -4.2], t: [36, 0, 52], y: 26, h: [0, -8], R: [146, -52, 1], L: [-30, -10, 0.7], W: [166, -26], g: 0, a: [-4.6, 2.2, 0, 54], b: [6, -2, 0, 0], ex: 1 }],
    [1.6, { r: [3, 0, -4], t: [22, 0, 18], y: 0, R: [70, -54, 1], W: [66, -36], g: 0.5, a: [1.4, 2.4, 1, 0], b: [4.4, -2, 0, 24], ex: 1 }],
    [2, { r: [5.4, 0, -0.4], t: [0, 0, -16], y: -18, R: [6, 22, 1], W: [0, 32], g: 1, a: [9, 2.2, 0, 0], b: [1.2, -2, 0, 48], ex: 1 }],
    [3, { r: [4.4, 0, 1.6], t: [-28, 0, -42], y: -24, h: [0, -18], R: [-26, 80, 1], W: [-168, 48], g: 1, a: [8, 2.2, 0, 14], b: [1, -2, 0, 58], al: 1.2, ex: 1 }],
  ]),
  /* the spear goes in the ground and its owner goes over it, both feet first */
  fvault: at4([
    [0.7, { r: [0.6, 0, -1.6], t: [26, 0, 12], R: [8, 20, 0.92], W: [4, -52], g: 1, go: 5, a: [-4.6, 1.8, 0, 62], b: [4.6, -1.6, 1, 0] }],
    [1, { r: [1.6, 0, 0.6], t: [10, 0, 0], R: [14, 0, 0.8], W: [20, -74], g: 1, go: 5, a: [0, 1.5, 3, 50], b: [3, -1.4, 7, 30], fl: -14, al: 5 }],
    [1.5, { r: [0, 0, 0], t: [30, 0, 0], h: [0, 20], R: [120, -40, 0.9], W: [168, -52], g: 1, go: 4, a: [3, 1.2, 6, 10], b: [3, -1.2, 6, 10], fl: -48, al: 8.4, ex: 1 }],
    [2, { r: [0, 0, 0], t: [20, 0, 0], h: [0, 34], R: [140, -30, 1], W: [176, -18], g: 1, go: 4, a: [1.4, 1, 0, -14], b: [1.4, -1, 0, -14], fl: -78, al: 7, ex: 1 }],
    [2.6, { r: [0, 0, 0], t: [20, 0, 0], h: [0, 30], R: [140, -24, 1], W: [170, -10], g: 0.6, go: 4, a: [2, 1.2, 0.6, -8], b: [1.8, -1.2, 0.8, -8], fl: -66, al: 5.4, ex: 1 }],
    [3, { r: [0, 0, -2], t: [20, 0, 10], R: [110, -10, 0.9], W: [120, 10], g: 0.3, go: 4, a: [3, 1.8, 4, 0], b: [4, -1.8, 2, 0], fl: -18, al: 1.6 }],
  ]),
  /* knee first, off the other foot */
  fknee: at4([
    [1, { r: [0.4, 0, -2.6], t: [22, 0, -20], y: -8, R: [36, -10, 0.46], L: [-34, 24, 0.7], a: [-2.8, 1.8, 0, 54], b: [3.8, -1.6, 0, 0] }],
    [2, { r: [3.6, 0, 1.4], t: [-10, 0, 22], y: -30, h: [0, 10], R: [118, -24, 0.78], L: [-16, 30, 0.6], a: [2.8, 1, 8.6, 74], b: [-4, -1.4, 0.4, 82], al: 6.4, ex: 1 }],
    [2.5, { r: [3.6, 0, 1.4], t: [-8, 0, 20], y: -28, h: [0, 10], R: [112, -22, 0.78], L: [-18, 26, 0.6], a: [3, 1, 8, 66], b: [-4, -1.4, 0.8, 80], al: 5.6, ex: 1 }],
    [3, { r: [2.6, 0, -0.6], t: [10, 0, 10], y: -6, R: [70, -10, 0.6], L: [-20, 14, 0.6], a: [4.4, 1.6, 3.4, 10], b: [-2.6, -1.7, 0, 50], al: 1.6 }],
  ]),
  /* flat out through the air, firing, and over the shoulder on to the feet */
  guq: at4(
    [
      [1, { r: [0, 0, -1.4], t: [24, 0, -6], h: [0, -10], R: [18, 14, 0.92], L: [-60, 20, 0.8], W: [0, 12], O: [-120, 0], a: [-4.4, 1.6, 0, 66], b: [2.6, -1.6, 3, 24], fl: 16, al: 1.4 }],
      [2, { r: [0, 0, 0.6], t: [2, 0, -12], h: [0, -44], R: [14, 74, 1], L: [-150, -36, 0.92], W: [0, 82], O: [176, -40], a: [-1.8, 1.2, 0, 64], b: [0.4, -1.3, 2.4, 66], fl: 72, al: 4.6, ex: 1 }],
      [2.4, { r: [0, 0, 0.6], t: [-6, 0, -8], h: [0, -44], R: [16, 58, 0.88], L: [-150, -36, 0.92], W: [4, 48], O: [176, -40], a: [-1.8, 1.2, 0, 64], b: [0.4, -1.3, 2.4, 66], fl: 72, al: 4.4, ex: 1 }],
      [3, { r: [0, 0, 0.6], t: [2, 0, -12], h: [0, -44], R: [14, 74, 1], L: [-150, -36, 0.92], W: [0, 82], O: [176, -40], a: [-1.8, 1.2, 0, 64], b: [0.4, -1.3, 2.4, 66], fl: 76, al: 3.6, ex: 1 }],
      [3.3, { r: [0, 0, 0], t: [66, 0, 0], h: [0, 50], R: [20, -40, 0.55], L: [-20, -40, 0.55], W: [160, 0], O: [-160, 0], a: [3, 1.8, 6.4, 20], b: [4, -1.8, 7, 20], fl: 170, al: -7 }],
      [3.6, { r: [0, 0, 0], t: [64, 0, 0], h: [0, 46], R: [20, -40, 0.55], L: [-20, -40, 0.55], W: [160, 0], O: [-160, 0], a: [3, 1.8, 6.4, 20], b: [4, -1.8, 7, 20], fl: 290, al: -6.4 }],
      [3.8, { r: [0, 0, -5], t: [34, 0, 0], R: [24, -20, 0.7], L: [-90, -40, 0.7], W: [20, 0], a: [3.4, 1.9, 0, 0], b: [-2.8, -2, 0, 50], fl: 352 }],
      [4, { fl: 360 }],
    ],
    { cyc: 1 },
  ),

  /* ---------- the other ending: after three blows ---------- */
  /* down from the right, down from the left, and the two cuts leave together */
  blg: at4(
    [
      [1, { r: [-2, 0, -2], t: [-4, 6, 56], y: 18, R: [100, 56, 0.9], L: [-30, 0, 0.66], W: [148, 58], a: [-2, 1.9, 0, 16], b: [2.6, -1.8, 0, 0] }],
      [2, { r: [3, 0, -2.6], t: [22, -4, -8], y: -14, R: [16, 0, 1], L: [-130, -10, 0.86], W: [6, -6], a: [7, 1.7, 0, 0], b: [-2.6, -1.9, 0, 48], ex: 1 }],
      [2.24, { r: [3, 0, -3], t: [28, -8, -62], y: -32, R: [-56, -34, 0.86], L: [-150, -30, 0.7], W: [-126, -14], a: [7, 1.7, 0, 0], b: [-2.4, -1.9, 0, 54] }],
      [2.36, { r: [2.6, 0, -1.4], t: [8, -4, -60], y: -30, h: [0, -6], R: [-62, 40, 0.78], L: [-140, -30, 0.7], W: [-140, 52], a: [7, 1.7, 0, 0], b: [-2.4, -1.9, 0, 50], ex: 1 }],
      [2.5, { r: [4.6, 0, -3], t: [26, 4, -6], y: 6, R: [2, 0, 1], L: [-120, 0, 0.86], W: [-4, -8], a: [7, 1.7, 0, 0], b: [-0.6, -1.9, 0, 60], ex: 1 }],
      [2.72, { r: [5, 0, -4], t: [32, 8, 54], y: 20, R: [86, -28, 0.96], L: [-124, 0, 0.8], W: [122, -18], a: [7, 1.7, 0, 0], b: [0, -1.9, 0, 64], ex: 1 }],
      [3, { r: [5, 0, -4.2], t: [30, 8, 60], y: 22, R: [96, -26, 0.96], L: [-124, 0, 0.8], W: [134, -16], a: [7, 1.7, 0, 0], b: [0, -1.9, 0, 64] }],
    ],
    { cyc: 2 },
  ),
  /* heels over head with a millstone's worth of iron, landing iron first */
  hvg: at4([
    [0.55, { r: [-1.6, 0, -6.4], t: [40, 0, 30], R: [120, -56, 0.9], W: [168, -20], g: 1, a: [-3.8, 2.4, 0, 14], b: [3.4, -2.2, 0, 0] }],
    [1, { r: [0, 0, 1.4], t: [-14, 0, 6], h: [0, -12], R: [8, 82, 0.94], W: [174, 30], g: 1, a: [-3.4, 2, 1, 76], b: [3.4, -2, 7, 10], fl: 0, al: 9, ex: 1 }],
    [1.4, { r: [0, 0, 0], t: [40, 0, 0], h: [0, 30], R: [4, 70, 0.9], W: [178, 52], g: 1, a: [2.6, 2, 5.6, 30], b: [3.2, -2, 6.4, 20], fl: 150, al: 20, ex: 1 }],
    [1.75, { r: [0, 0, 0], t: [16, 0, 0], h: [0, 10], R: [0, 66, 1], W: [0, 88], g: 1, a: [1, 2.4, 3.6, 20], b: [2, -2.4, 4.4, 10], fl: 318, al: 10, ex: 1 }],
    [2, { r: [2, 0, -6.6], t: [54, 0, 0], R: [0, -22, 0.98], W: [0, -27], g: 1, a: [5, 3, 0, 0], b: [-1.4, -3, 0, 34], fl: 360, ex: 1 }],
    [3, { r: [2, 0, -7], t: [58, 0, 0], R: [0, -30, 0.94], W: [0, -29], g: 1, a: [5, 3, 0, 0], b: [-1.4, -3, 0, 38], fl: 360, ex: 1 }],
    [3.6, { r: [0, 0, -4.4], t: [26, 0, 20], R: [40, -50, 0.7], W: [40, -30], g: 1, a: [3, 2.8, 0, 0], b: [-1, -3, 0, 20], fl: 360 }],
    [4, { fl: 360 }],
  ]),
  /* the spear goes round overhead and takes its owner with it */
  spg: at4(
    [
      [1, { r: [0, 0, -3.8], t: [18, 0, 50], y: 22, R: [92, 16, 0.76], W: [130, 8], g: 1, go: -5, a: [-3.4, 2.2, 0, 14], b: [3, -2, 0, 0], sp: 40 }],
      [2, { r: [0, 0, -0.6], t: [-4, 0, 0], h: [0, -8], R: [24, 74, 0.9], W: [62, 2], g: 0.8, go: -4, a: [2.4, 2.2, 0, 10], b: [-2.4, -2, 0, 34], sp: 0, ex: 1 }],
      [2.5, { r: [0, 0, -0.2], t: [-4, 0, 0], h: [0, -8], R: [24, 76, 0.9], W: [62, 6], g: 0.8, go: -4, a: [-2.4, 2, 0, 34], b: [2.4, -2.2, 1.4, 10], sp: -180, ex: 1 }],
      [3, { r: [0, 0, -0.6], t: [-4, 0, 0], h: [0, -8], R: [24, 74, 0.9], W: [62, 2], g: 0.8, go: -4, a: [2.4, 2.2, 0, 10], b: [-2.4, -2, 0, 34], sp: -360, ex: 1 }],
      [4, { sp: -360 }],
    ],
    { cyc: 1 },
  ),
  /* reach, take hold, once right round, let go */
  fthrow: at4(
    [
      [1, { r: [1.6, 0, -2.6], t: [18, 0, 0], h: [0, -8], R: [34, 16, 0.7], L: [-34, 16, 0.7], a: [-2.2, 2.2, 0, 30], b: [3.6, -2, 0, 0] }],
      [2, { r: [2.6, 0, -2.4], t: [24, 0, 0], h: [0, -6], R: [6, 6, 1], L: [-6, 6, 1], a: [-1.4, 2.2, 0, 40], b: [6, -2, 0, 0], sp: 0, ex: 1 }],
      [2.25, { r: [0, 0, -4], t: [-6, 0, 0], h: [0, -4], R: [2, 6, 0.9], L: [-2, 6, 0.9], a: [2.2, 2.4, 0, 10], b: [1, -2.4, 0.6, 20], sp: -60, ex: 1 }],
      [2.5, { r: [-0.8, 0, -3.6], t: [-16, 0, 0], h: [0, -4], R: [2, 8, 0.94], L: [-2, 8, 0.94], a: [2.6, 2.4, 0.6, 0], b: [-1, -2.4, 0, 30], sp: -165, ex: 1 }],
      [2.75, { r: [-0.8, 0, -3.2], t: [-18, 0, 0], h: [0, -4], R: [2, 12, 0.96], L: [-2, 12, 0.96], a: [1.4, 2.4, 0, 20], b: [2, -2.4, 0.6, 0], sp: -275, ex: 1 }],
      [3, { r: [2.4, 0, -2.2], t: [20, 0, 0], h: [0, -8], R: [8, 14, 1], L: [-8, 14, 1], a: [7, 2.2, 0, 0], b: [-2.6, -2, 0, 46], sp: -360, ex: 1 }],
      [3.4, { r: [3, 0, -2.6], t: [30, 0, -10], R: [24, -10, 0.96], L: [-24, -10, 0.96], a: [7, 2.2, 0, 0], b: [-2.6, -2, 0, 52], sp: -360, ex: 1 }],
      [4, { sp: -360 }],
    ],
    { cyc: 1 },
  ),
  /* some people cannot be picked up; those get a forehead */
  fhead: at4([
    [0.6, { r: [2, 0, -2], t: [14, 0, 0], h: [0, -6], R: [10, 8, 0.96], L: [-10, 8, 0.96], a: [5, 1.9, 0, 0], b: [-2.4, -1.9, 0, 30] }],
    [1, { r: [0.4, 0, -1], t: [-26, 0, 0], h: [0, -26], R: [10, 14, 0.8], L: [-10, 14, 0.8], a: [5, 1.9, 0, 0], b: [-2.4, -1.9, 0, 20], ex: 3 }],
    [2, { r: [4.6, 0, -1.8], t: [44, 0, 0], h: [0, 34], R: [20, -6, 0.6], L: [-20, -6, 0.6], a: [6, 1.9, 0, 0], b: [-1, -1.9, 0, 54], ex: 1 }],
    [3, { r: [4, 0, -2.4], t: [34, 0, 0], h: [0, 20], R: [40, -20, 0.6], L: [-40, -20, 0.6], a: [6, 1.9, 0, 0], b: [-1, -1.9, 0, 50], ex: 3 }],
  ]),
  /* a present, rolled along the ground; and away over the hands before it is opened */
  gug: at4([
    [0.6, { r: [0.6, 0, -4.4], t: [34, 0, 24], y: 10, R: [80, -30, 0.6], L: [-30, -56, 0.8], W: [30, 40], O: [-150, 0], a: [-2.6, 2, 0, 10], b: [3.2, -1.8, 0, 0] }],
    [1, { r: [1.4, 0, -5], t: [42, 0, 10], R: [80, -40, 0.6], L: [-4, -34, 1], W: [40, 40], O: [170, 10], a: [-2.6, 2, 0, 30], b: [4.4, -1.8, 0, 0], ex: 4 }],
    [1.5, { r: [0, 0, 0.6], t: [-20, 0, 0], h: [0, -20], R: [10, 82, 1], L: [-10, 82, 1], W: [170, 30], O: [-170, 30], a: [2, 1.8, 1, 60], b: [3.4, -1.8, 3, 20], fl: -40, al: 3 }],
    [2, { r: [0, 0, 0.6], t: [-26, 0, 0], h: [0, -30], R: [6, 88, 1], L: [-6, 88, 1], W: [174, 40], O: [-174, 40], a: [-1, 1.8, 0.4, 60], b: [1.6, -1.8, 1.4, 50], fl: -190, al: 6.6 }],
    [2.7, { r: [0, 0, -0.6], t: [34, 0, 0], h: [0, 0], R: [30, 20, 0.9], L: [-30, 20, 0.9], W: [100, 40], O: [-100, 20], a: [2.4, 1.8, 3.4, 0], b: [3.4, -1.8, 4, 0], fl: -318, al: 3 }],
    [3, { r: [0, 0, -5.4], t: [28, 0, -6], R: [40, -20, 0.9], L: [-80, -30, 0.8], W: [10, 10], a: [2.8, 1.9, 0, 0], b: [-2.6, -2, 0, 40], fl: -360 }],
    [4, { fl: -360 }],
  ]),
});
/* the end of the spear that does the hitting here is the one without a point */
ANIM.sp4.butt = 1;

/* ---------- what they do ----------
   le how long before the blow the step in begins, hk what the blow feels like (cut, blunt, pierce), ws something that
   goes on while the blow is being wound up, wave the shape of a blow that leaves the weapon. */
/** Iron dragged over the ground. */
const dragSparks = (e, dt) => {
  if (e.z > 0 || !often(70, dt)) return;
  const x = e.x - Math.cos(e.aim) * 25,
    y = e.y - Math.sin(e.aim) * 19 + 2;
  part(x, y, 1, { k: 1, vx: -Math.cos(e.aim) * rnd.r(40, 130) + rnd.r(-20, 20), vy: -Math.sin(e.aim) * rnd.r(30, 90) + rnd.r(-16, 16), vz: rnd.r(30, 120), g: 420, c: rnd() < 0.6 ? '#ffe08a' : '#ff9a3c', l: rnd.r(0.16, 0.34), s: 1.3, gl: 1 });
  if (rnd() < 0.3) VFX.dust(x, y, 1, 24);
};
Object.assign(MV, {
  bl4: { an: 'fboot', k: 'line', w: 0.14, r: 0.24, d: 0.95, rg: 33, wd: 22, st: 120, kb: 90, po: 1.7, mg: 46, el: 'fist', hk: 'blunt' },
  hv4: { an: 'hv4', k: 'arc', w: 0.27, r: 0.32, d: 2, rg: 46, a: 120, st: 120, kb: 30, lift: 190, po: 1.4, mg: 40 },
  sp4: { an: 'sp4', k: 'line', w: 0.14, r: 0.26, d: 1.05, rg: 42, wd: 22, st: 110, kb: 40, po: 1.7, mg: 40, hk: 'blunt' },
  gu4: { an: 'fbutt', k: 'arc', w: 0.12, r: 0.24, d: 1, rg: 32, a: 140, st: 110, kb: 60, po: 1.7, mg: 50, hk: 'blunt' },
  /* out of a run */
  blq: { an: 'blq', k: 'arc', w: 0.24, r: 0.34, d: 2, rg: 44, a: 110, st: 300, le: 0.2, kb: 180, po: 2.2, big: 1, mg: 90 },
  hvq: { an: 'hvq', k: 'arc', w: 0.34, r: 0.42, d: 2.7, rg: 48, a: 130, st: 280, le: 0.26, kb: 50, lift: 280, po: 3, big: 1, mg: 90, ws: dragSparks },
  spq: { an: 'fvault', k: 'line', w: 0.32, r: 0.36, d: 2.1, rg: 38, wd: 26, st: 330, le: 0.22, kb: 320, po: 2.6, big: 1, mg: 120, hk: 'blunt', el: 'fist' },
  fiq: { an: 'fknee', k: 'line', w: 0.18, r: 0.3, d: 1.9, rg: 30, wd: 26, st: 380, le: 0.14, kb: 250, po: 2.6, big: 1, mg: 110 },
  guq: { an: 'guq', k: 'proj', w: 0.16, r: 0.36, d: 0.85, n: 1, sp: 480, rad: 4, kb: 60, el: 'shot', shp: 'ball', mt: [2, 0.13], st: 320, le: 0.14, on: e => (e.inv = Math.max(e.inv, 0.22)) },
  /* the other ending */
  blg: { an: 'blg', k: 'arc', w: 0.2, r: 0.4, d: 1.5, rg: 48, a: 160, st: 170, kb: 50, po: 1.8, big: 1, mt: [2, 0.17], mg: 60, on: (e, m) => e.mtN === 2 && fireMove(e, elWep(MV.blx)) },
  blx: { an: 'blg', k: 'wave', sp: 300, rad: 17, rg: 170, d: 1.3, kb: 180, po: 1.6, big: 1, wave: 'cross' },
  hvg: { an: 'hvg', k: 'circle', w: 0.5, r: 0.5, d: 4.4, rg: 44, off: 27, st: 260, le: 0.3, kb: 300, po: 5, big: 1, quake: 1, mg: 80, on: (e, m) => keelRing(e, m) },
  hvw: { an: 'hvg', k: 'ring', d: 0.9, rg: 96, sp: 250, kb: 140, lift: 170, po: 1.2 },
  spg: { an: 'spg', k: 'circle', w: 0.2, r: 0.12, d: 0.8, rg: 56, kb: 26, po: 1, mt: [4, 0.125], then: 'spz', mg: 30 },
  spz: { an: 'sp2', k: 'arc', w: 0.14, r: 0.42, d: 2.3, rg: 66, a: 230, st: 120, kb: 340, po: 3, big: 1, mg: 40 },
  fig: { an: 'fthrow', d: 2.4, rg: 34, kb: 150, po: 4, big: 1, el: 'fist', art: 'heave', show: { an: 'fhead', k: 'line', w: 0.24, r: 0.36, d: 3.1, hk: 'blunt' } },
  fig2: { an: 'fhead', k: 'line', w: 0.24, r: 0.36, d: 3.1, rg: 32, wd: 26, st: 160, kb: 150, po: 5, big: 1, mg: 52, hk: 'blunt' },
  fig3: { an: 'fthrow', d: 1.1, kb: 200, po: 2, big: 1, el: 'fist', hk: 'blunt' },
  gug: { an: 'gug', k: 'do', w: 0.24, r: 0.44, d: 3.4, kb: 260, po: 4, big: 1, el: 'shot', rad: 46, fn: (e, m) => partingGift(e, m) },
});
/** The ground passes it on. */
function keelRing(e, m) {
  const x = e.x + Math.cos(e.aim) * m.off,
    y = e.y + Math.sin(e.aim) * m.off * 0.8,
    w = elWep(MV.hvw);
  R.haz.push({ k: 'ring', own: e, m: w, x, y, t: 0, r: 10, dur: w.rg / w.sp, el: elOf(w), hits: new Set() });
  for (let i = 0; i < 10; i++) part(x + rnd.r(-22, 22), y + rnd.r(-14, 14), 2, { vx: rnd.r(-90, 90), vy: rnd.r(-50, 50), vz: rnd.r(120, 260), g: 620, c: rnd.pick(['#8a7a6a', '#c9b89a', '#5f5348']), l: rnd.r(0.5, 0.8), s: rnd.r(2, 4) });
}
/** Lit, rolled, and none of your business by the time it goes off. */
function partingGift(e, m) {
  const x = e.x + Math.cos(e.aim) * 26,
    y = e.y + Math.sin(e.aim) * 20;
  R.haz.push({ k: 'blast', own: e, m: Object.assign({}, m, { k: 'rain' }), x, y, t: 0, dur: 0.8, delay: 0.5, rad: m.rad, el: EL.kiln, lie: 'keg' });
  e.vx = -Math.cos(e.aim) * 620;
  e.vy = -Math.sin(e.aim) * 500;
  e.inv = Math.max(e.inv, 0.32);
  VFX.dust(e.x, e.y, 7, 70);
  Snd.play('fuse');
  Snd.play('dash');
}

/* ---------- five styles, each with four blows, a running attack and two endings ----------
   r out of a run, g the heavy that ends three blows or more. */
for (const [k, l, r, g] of [
  ['blade', ['bl1', 'bl2', 'bl4', 'bl3'], 'blq', 'blg'],
  ['heavy', ['hv1', 'hv2', 'hv4', 'hv3'], 'hvq', 'hvg'],
  ['spear', ['sp1', 'sp2', 'sp4', 'sp3'], 'spq', 'spg'],
  ['fists', ['fi1', 'fi2', 'fi4', 'fi3'], 'fiq', 'fig'],
  ['gun', ['gu1', 'gu2', 'gu4', 'gu3'], 'guq', 'gug'],
])
  Object.assign(STYLE[k], { l, r, g });
/* How each of them wants to be played, what it is good at and what it is not. */
for (const [k, play, good, bad] of [
  ['blade', 'Balanced', 'Any fight at all. Quick enough to interrupt, long enough to keep them off.', 'Nothing in particular. It is nobody\'s favourite answer either.'],
  ['heavy', 'Heavy and powerful', 'Guards, crowds, and anybody who will not be moved.', 'Slow to start. Whoever is quicker gets a word in first.'],
  ['spear', 'Reach and precision', 'Keeping them at the far end of it. Captains hate it.', 'Somebody who has already got past the point.'],
  ['fists', 'Fast and close', 'Staggering one person until they fall over.', 'Short arms. You have to be standing in front of them.'],
  ['gun', 'Distance and tricks', 'Anybody who thinks they are too far away.', 'Light blows. It rarely moves anybody large.'],
])
  Object.assign(STYLE[k], { play, good, bad });
/** What the two endings of a string are called: after two blows, and after three or more. */
const ENDER = {
  blade: ['Slack Water', 'Crossed Tides'],
  heavy: ['Millstone', 'Keelbreaker'],
  spear: ['Six Bells', 'Round the Horn'],
  fists: ['Drum Roll', 'Heave Ho'],
  gun: ['Fan the Hammer', 'Parting Gift'],
};
