/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake style: ground tackle. A small anchor on a long chain. It is slow, it is a long way round, and whatever is
   standing where the anchor comes past is having a very bad day; whoever stands on your toes hardly feels it. The chain
   also works in the other direction: most of what it does ends with somebody being pulled to where they are wanted.
   The poses say how much of the chain is let out (`ch`), and the figure draws the rest. */
'use strict';
const ANCHOR = {
  /* ---------- the string: round, back again, right round low, and over the top ---------- */
  an1: at4([
    [1, { r: [-1.2, 0, -1.8], t: [7, 0, 34], y: 32, h: [-6, 0], R: [64, -12, 0.96], L: [-84, 4, 0.62], W: [158, -16], ch: 8, a: [-4.2, 2.4, 0, 0], b: [3.6, -2, 0, 0] }],
    [1.5, { r: [0.2, 0, -2], t: [12, 0, 14], y: 22, h: [0, 0], R: [48, -4, 1], L: [-110, -10, 0.66], W: [88, -3], ch: 20, a: [-4, 2.3, 0, 10], b: [4.2, -2, 0, 0] }],
    [2, { r: [1.5, 0, -2.1], t: [17, 0, -6], y: 6, h: [0, 0], R: [14, 0, 1], L: [-124, -20, 0.66], W: [14, 0], ch: 28, a: [-4, 2.2, 0, 34], b: [4.8, -2, 0, 0], ex: 1 }],
    [2.5, { r: [1.8, 0, -2.2], t: [16, 0, -18], y: -6, h: [4, 0], R: [-18, 2, 1], L: [-118, -24, 0.66], W: [-54, 4], ch: 27, a: [-3.8, 2.2, 0, 40], b: [4.8, -2, 0, 0], ex: 1 }],
    [3, { r: [1.7, 0, -2.4], t: [13, 0, -30], y: -16, h: [8, 0], R: [-44, 6, 0.9], L: [-100, -26, 0.66], W: [-112, 8], ch: 20, a: [-3.6, 2.2, 0, 40], b: [4.6, -2, 0, 0] }],
  ]),
  an2: at4([
    [1, { r: [0.4, 0, -2.4], t: [12, 0, -36], y: -18, h: [10, 0], R: [-54, 10, 0.84], L: [-30, -16, 0.6], W: [-152, 12], ch: 14, a: [-3.4, 2.2, 0, 24], b: [4.2, -2, 0, 0] }],
    [1.5, { r: [1.2, 0, -1.9], t: [10, 0, -14], y: -6, h: [4, 0], R: [-40, 10, 1], L: [-60, -20, 0.6], W: [-84, 12], ch: 27, a: [-3.6, 2.2, 0, 20], b: [4.4, -2, 0, 0] }],
    [2, { r: [2, 0, -1.6], t: [10, 0, 8], y: 4, h: [0, 0], R: [-12, 8, 1], L: [-110, -14, 0.7], W: [-6, 5], ch: 35, a: [-3.6, 2.2, 0, 30], b: [4.8, -2, 0, 0], ex: 1 }],
    [2.5, { r: [1.8, 0, -1.6], t: [8, 0, 28], y: 16, h: [-4, 0], R: [16, 6, 1], L: [-130, -10, 0.76], W: [56, 3], ch: 35, a: [-3.6, 2.2, 0, 24], b: [4.6, -2, 0, 0], ex: 1 }],
    [3, { r: [1.2, 0, -1.9], t: [8, 0, 42], y: 26, h: [-8, 0], R: [48, -2, 0.96], L: [-134, -14, 0.76], W: [120, -4], ch: 26, a: [-3.6, 2.3, 0, 14], b: [4, -2, 0, 0] }],
  ]),
  /* the whole body goes round with it, and it goes round at the height of a knee */
  an3: at4([
    [1, { r: [0, 0, -3.6], t: [20, 0, 24], y: 18, h: [0, 0], R: [38, -10, 1], L: [-70, 10, 0.8], W: [64, -10], ch: 16, a: [2.4, 3, 0, 30], b: [-2.2, -2.6, 0, 0], sp: 170 }],
    [2, { r: [0.6, 0, -4.2], t: [24, 0, 10], y: 10, h: [0, -6], R: [30, -14, 1], L: [-90, 16, 0.9], W: [30, -10], ch: 44, a: [-2.6, 3, 0, 0], b: [3, -2.6, 0, 30], sp: 330, ex: 1 }],
    [2.5, { r: [0.4, 0, -4], t: [22, 0, 12], y: 12, h: [0, -4], R: [32, -12, 1], L: [-90, 16, 0.9], W: [34, -9], ch: 46, a: [2.6, 3, 0, 30], b: [-2.4, -2.6, 0, 0], sp: 500, ex: 1 }],
    [3, { r: [0, 0, -3], t: [16, 0, 14], y: 16, h: [0, 0], R: [36, -12, 1], L: [-80, 8, 0.8], W: [54, -12], ch: 26, a: [-2.8, 2.8, 0, 0], b: [3, -2.4, 0, 20], sp: 640 }],
    [4, { sp: 720 }],
  ]),
  /* over the top with both hands, and all of it lands a long way in front */
  an4: at4([
    [1, { r: [-1.8, 0, -1], t: [-12, 0, 34], y: 28, h: [-8, 4], R: [80, 64, 1], W: [170, 34], g: 1, go: 4, ch: 14, a: [-4, 2.3, 0, 0], b: [3.2, -2.2, 0.8, -10] }],
    [1.45, { r: [-0.6, 0, 0.4], t: [-8, 0, 16], y: 16, h: [0, 0], R: [30, 84, 1], W: [150, 84], g: 1, go: 4, ch: 36, a: [-4, 2.3, 0, 30], b: [3.8, -2.2, 0, 0] }],
    [2, { r: [3, 0, -4.6], t: [40, 0, -4], y: 4, h: [0, -14], R: [-2, 2, 1], W: [0, -13], g: 1, go: 4, ch: 50, a: [-5.2, 2.2, 0, 52], b: [5.2, -2, 0, 0], ex: 1 }],
    [3, { r: [3, 0, -5.4], t: [46, 0, -6], y: 4, h: [0, -16], R: [-2, -10, 1], W: [0, -10], g: 1, go: 4, ch: 50, a: [-5.2, 2.2, 0, 56], b: [5.2, -2, 0, 0], ex: 1 }],
    [3.45, { r: [-1.2, 0, -3], t: [-6, 0, 12], y: 14, h: [0, 0], R: [10, -10, 0.8], W: [0, -20], g: 1, go: 5, ch: 26, a: [-4.4, 2.4, 0, 0], b: [4.4, -2.2, 0, -12] }],
  ]),

  /* ---------- heavy: round overhead, out as far as it goes, and home hand over hand ---------- */
  anh: at4(
    [
      [1, { r: [-1.4, 0, -2], t: [-2, 0, 34], y: 28, h: [-6, 0], R: [44, 66, 1], L: [-70, 6, 0.92], W: [176, 10], ch: 13, a: [-3.8, 2.4, 0, 0], b: [3.6, -2.2, 0, 0] }],
      [1.5, { r: [0.6, 0, -2.4], t: [12, 0, 6], y: 10, h: [0, 0], R: [20, 40, 1], L: [-100, 0, 0.8], W: [110, 14], ch: 34, a: [-4.4, 2.3, 0, 20], b: [4.6, -2, 0, 0] }],
      [2, { r: [3.4, 0, -3.4], t: [28, 0, -14], y: -8, h: [0, -6], R: [20, 8, 1], L: [-136, -10, 0.8], W: [0, 0], ch: 64, a: [-5.4, 2.2, 0, 54], b: [5.4, -2, 0, 0], ex: 1 }],
      [2.3, { r: [3.4, 0, -3.6], t: [28, 0, -14], y: -8, h: [0, -6], R: [20, 6, 1], L: [-120, -10, 0.8], W: [0, -6], ch: 67, a: [-5.4, 2.2, 0, 54], b: [5.4, -2, 0, 0], ex: 1 }],
      [2.6, { r: [-1.4, 0, -4.4], t: [-6, 0, 10], y: 16, h: [0, 0], R: [0, 6, 0.6], W: [0, -4], g: 1, go: 8, ch: 42, a: [-4.4, 2.6, 0, 0], b: [4.8, -2.4, 0, -16], ex: 1 }],
      [3, { r: [-3, 0, -4.6], t: [-16, 0, 34], y: 30, h: [0, 4], R: [40, -10, 0.72], W: [0, 4], g: 1, go: 5, ch: 8, a: [-4.8, 2.6, 0, 0], b: [4.6, -2.4, 0, -20] }],
    ],
    { cyc: 2 },
  ),

  /* ---------- Short Stay: a long hook, a haul, and up from under the floor ---------- */
  ane: at4([
    [1, { r: [-1.4, 0, -3], t: [10, 0, 38], y: 34, h: [-6, 0], R: [56, -16, 1], L: [-90, 6, 0.8], W: [150, -8], ch: 12, a: [-4.4, 2.6, 0, 0], b: [3.8, -2.2, 0, 0] }],
    [1.5, { r: [0.4, 0, -3.2], t: [16, 0, 14], y: 22, h: [0, 0], R: [46, -10, 1], L: [-110, 0, 0.8], W: [86, -4], ch: 40, a: [-4.2, 2.5, 0, 16], b: [4.4, -2.2, 0, 0] }],
    [2, { r: [2, 0, -3.4], t: [22, 0, -10], y: 4, h: [0, -4], R: [14, -4, 1], L: [-130, -10, 0.8], W: [10, -2], ch: 62, a: [-4.6, 2.4, 0, 44], b: [5.2, -2.2, 0, 0], ex: 1 }],
    [2.5, { r: [2.2, 0, -3.4], t: [20, 0, -24], y: -10, h: [4, -4], R: [-18, 0, 1], L: [-124, -14, 0.8], W: [-48, 0], ch: 64, a: [-4.4, 2.4, 0, 46], b: [5.2, -2.2, 0, 0], ex: 1 }],
    [3, { r: [2, 0, -3.6], t: [16, 0, -30], y: -16, h: [8, 0], R: [-36, 0, 0.96], L: [-100, -14, 0.8], W: [-84, -2], ch: 56, a: [-4.2, 2.4, 0, 46], b: [5, -2.2, 0, 0] }],
  ]),
  ani: at4([
    [1, { r: [1.4, 0, -4], t: [20, 0, -20], y: -10, h: [0, 0], R: [-20, 0, 0.96], W: [-24, 0], g: 1, go: 9, ch: 44, a: [-4, 2.6, 0, 10], b: [4.8, -2.4, 0, -10] }],
    [2, { r: [-3.2, 0, -5], t: [-18, 0, 30], y: 26, h: [0, 4], R: [50, -14, 0.72], W: [-4, 2], g: 1, go: 7, ch: 12, a: [-4.8, 2.8, 0, 0], b: [4.4, -2.6, 0, -22], ex: 1 }],
    [3, { r: [-3.2, 0, -4.8], t: [-14, 0, 34], y: 28, h: [0, 0], R: [54, -14, 0.72], W: [0, -10], g: 1, go: 5, ch: 8, a: [-4.8, 2.8, 0, 0], b: [4.4, -2.6, 0, -20] }],
  ]),
  anj: at4([
    [1, { r: [-0.6, 0, -5.4], t: [26, -6, 44], y: 34, h: [0, -12], R: [66, -48, 1], L: [-60, 0, 0.6], W: [176, -30], ch: 6, a: [-3.6, 2.4, 0, 6], b: [3.6, -2.2, 0, 0] }],
    [1.5, { r: [0.4, 0, -4.4], t: [18, 0, 20], y: 20, h: [0, -12], R: [30, -66, 1], L: [-90, -10, 0.6], W: [80, -84], ch: 5, a: [-3.4, 2.4, 0, 30], b: [3.8, -2.1, 0, 0] }],
    [2, { r: [1.6, 0, -1], t: [-6, 0, -6], y: 2, h: [0, -16], R: [4, 18, 1], L: [-120, -30, 0.7], W: [0, 26], ch: 12, a: [-2.6, 2.2, 0, 50], b: [3.6, -2, 0, 0], ex: 1 }],
    [2.5, { r: [1, 0, 1], t: [-16, 0, -14], y: -4, h: [0, -26], R: [6, 66, 1], L: [-110, -40, 0.7], W: [0, 74], ch: 16, a: [-1.4, 2, 0, 60], b: [2.4, -2, 0, 20], ex: 1 }],
    [3, { r: [0, 0, 0.8], t: [-14, 0, -10], y: -2, h: [0, -28], R: [30, 84, 1], L: [-100, -44, 0.7], W: [170, 76], ch: 12, a: [-1, 2.1, 0, 40], b: [2, -2, 0, 10] }],
  ]),
  /* ---------- Deadweight: right round with both hands, off the ground, and down with everything ---------- */
  ang: at4([
    [0.3, { r: [0, 0, -4], t: [16, 0, 34], y: 26, h: [0, 0], R: [44, 0, 1], W: [84, -2], g: 1, go: 4, ch: 14, a: [-2.6, 3, 0, 30], b: [2.6, -2.8, 0, 0], sp: -70 }],
    [0.75, { r: [0, 0, -2.4], t: [4, 0, 26], y: 20, h: [0, 0], R: [40, 14, 1], W: [62, 6], g: 1, go: 4, ch: 28, a: [2.6, 2.8, 0, 0], b: [-2.4, -2.8, 0, 40], sp: -250 }],
    [1, { r: [-0.6, 0, 1], t: [-14, 0, 30], y: 24, h: [0, -4], R: [70, 50, 1], W: [140, 34], g: 1, go: 4, ch: 30, a: [-2, 2.2, 3, 50], b: [2.6, -2.2, 5, 10], sp: -360, al: 9 }],
    [1.5, { r: [0, 0, 1.4], t: [-16, 0, 10], y: 10, h: [0, 6], R: [20, 84, 1], W: [160, 84], g: 1, go: 4, ch: 42, a: [-3, 2, 4.6, 60], b: [2, -2, 6, 30], sp: -360, al: 13, ex: 1 }],
    [2, { r: [2.4, 0, -6.4], t: [48, 0, 0], y: 4, h: [0, -20], R: [-4, 0, 1], W: [0, -10], g: 1, go: 4, ch: 46, a: [-4.6, 2.6, 0, 56], b: [4.4, -2.6, 0, 0], sp: -360, ex: 1 }],
    [3, { r: [2.2, 0, -7], t: [52, 0, 0], y: 4, h: [0, -22], R: [-4, -8, 1], W: [0, -8], g: 1, go: 4, ch: 46, a: [-4.6, 2.6, 0, 58], b: [4.4, -2.6, 0, 0], sp: -360, ex: 1 }],
    [3.45, { r: [-1.6, 0, -3.6], t: [-8, 0, 14], y: 14, h: [0, 0], R: [10, -10, 0.8], W: [0, -20], g: 1, go: 5, ch: 22, a: [-4.4, 2.6, 0, 0], b: [4.4, -2.4, 0, -14], sp: -360 }],
    [4, { sp: -360 }],
  ]),

  /* ---------- out of a dodge: along the ground, where their feet are ---------- */
  and: at4([
    [1, { r: [0, 0, -6.2], t: [34, 8, 36], y: 30, h: [0, -22], R: [60, -34, 1], L: [-70, -60, 0.96], W: [140, -10], ch: 12, a: [-4.2, 3, 0, 50], b: [3.6, -2.8, 0, 0] }],
    [1.5, { r: [0.4, 0, -6.4], t: [36, 6, 16], y: 20, h: [0, -24], R: [50, -34, 1], L: [-90, -60, 0.96], W: [80, -8], ch: 28, a: [-4.4, 3, 0, 54], b: [3.8, -2.8, 0, 0] }],
    [2, { r: [0.8, 0, -6.6], t: [38, 0, -8], y: 4, h: [0, -26], R: [10, -30, 1], L: [-110, -50, 0.9], W: [6, -7], ch: 40, a: [-4.6, 3, 0, 56], b: [4, -2.8, 0, 0], ex: 1 }],
    [2.5, { r: [0.8, 0, -6.6], t: [36, 0, -24], y: -8, h: [6, -26], R: [-24, -28, 1], L: [-120, -40, 0.9], W: [-62, -7], ch: 40, a: [-4.4, 3, 0, 56], b: [4, -2.8, 0, 0], ex: 1 }],
    [3, { r: [0.4, 0, -5.8], t: [30, 0, -34], y: -16, h: [10, -20], R: [-48, -24, 0.96], L: [-110, -40, 0.86], W: [-114, -6], ch: 28, a: [-4, 2.8, 0, 50], b: [3.8, -2.6, 0, 0] }],
  ]),
  /* ---------- out of a run: the anchor first, and then its owner ---------- */
  anr: at4([
    [1, { r: [0.6, 0, -2], t: [6, 0, 30], y: 24, h: [0, 0], R: [80, 40, 1], L: [-60, 10, 0.8], W: [170, 20], ch: 9, a: [-5, 1.8, 0, 60], b: [5, -1.8, 3, -6] }],
    [2, { r: [2.4, 0, -1.4], t: [24, 0, -10], y: -6, h: [0, -4], R: [14, 6, 1], L: [-130, -10, 0.7], W: [0, -9], ch: 62, a: [4.6, 1.8, 3, 0], b: [-4.6, -1.8, 0, 60], ex: 1 }],
    [3, { r: [2.6, 0, -1.6], t: [26, 0, -10], y: -6, h: [0, -4], R: [14, 6, 1], L: [-130, -10, 0.7], W: [0, -9], ch: 62, a: [4.6, 1.8, 2, 0], b: [-4.6, -1.8, 0, 60], ex: 1 }],
  ]),
  anrf: at4([
    [1, { r: [0, 0, 0], t: [10, 0, 0], h: [0, 50], R: [14, -60, 1], L: [-14, -64, 0.94], W: [0, -80], g: 0, ch: 58, a: [1.4, 1.5, 0.4, 0], b: [2.6, -1.4, 1.6, 0], fl: -40, al: 2 }],
    [2, { r: [0, 0, 0], t: [10, 0, 0], h: [0, 60], R: [14, -60, 1], L: [-14, -64, 0.94], W: [0, -78], g: 0, ch: 54, a: [1.4, 1.5, 0.2, 0], b: [2.6, -1.4, 1.4, 0], fl: -66, al: 2, ex: 1 }],
    [3, { r: [0, 0, 0], t: [16, 0, 0], h: [0, 60], R: [14, -60, 1], L: [-14, -64, 0.94], W: [0, -78], g: 0, ch: 6, a: [1.6, 1.5, 0.6, 0], b: [2.6, -1.4, 1.8, 0], fl: -66, al: 1, ex: 1 }],
  ]),

  /* ---------- off the ground ---------- */
  ana: at4([
    [1, { r: [0, 0, 0.6], t: [4, 0, 40], y: 34, h: [0, 0], R: [64, 8, 0.96], L: [-80, 10, 0.8], W: [140, 10], ch: 6, a: [-2.4, 1.8, 4, 50], b: [2.6, -1.8, 5.4, 10] }],
    [1.5, { r: [0.4, 0, 0.6], t: [10, 0, 16], y: 18, R: [44, 2, 1], L: [-110, 10, 0.8], W: [80, 2], ch: 14, a: [-3, 1.8, 3.4, 60], b: [2.8, -1.8, 5.2, 4] }],
    [2, { r: [0.6, 0, 0.6], t: [14, 0, -8], y: 0, R: [12, -2, 1], L: [-124, 10, 0.8], W: [8, -6], ch: 20, a: [-3.4, 1.8, 3, 60], b: [3, -1.8, 5, 0], ex: 1 }],
    [2.5, { r: [0.6, 0, 0.6], t: [12, 0, -22], y: -10, h: [6, 0], R: [-20, 0, 1], L: [-110, 4, 0.8], W: [-60, -6], ch: 20, a: [-3.4, 1.8, 3, 60], b: [3, -1.8, 5, 0], ex: 1 }],
    [3, { r: [0.4, 0, 0.6], t: [10, 0, -34], y: -18, h: [10, 0], R: [-44, 0, 0.9], L: [-90, 0, 0.8], W: [-118, -4], ch: 12, a: [-3, 1.8, 3, 60], b: [3, -1.8, 4.6, 0] }],
  ]),
  /* head over heels, with the anchor on the outside */
  anb: at4([
    [1, { r: [0, 0, 0.6], t: [-6, 0, 0], h: [0, 0], R: [20, 80, 1], W: [172, 50], g: 1, go: 3, ch: 7, a: [-1, 1.8, 2, 50], b: [2.6, -1.8, 5, 20], fl: 10 }],
    [2, { r: [0, 0, 0], t: [26, 0, 0], h: [0, 30], R: [8, 62, 1], W: [0, 82], g: 1, go: 3, ch: 19, a: [0.6, 1.8, 5, 30], b: [2.6, -1.8, 6, 30], fl: 112, ex: 1 }],
    [2.5, { r: [0, 0, 0], t: [34, 0, 0], h: [0, 36], R: [8, 50, 1], W: [0, 70], g: 1, go: 3, ch: 19, a: [1.6, 1.8, 6, 30], b: [3, -1.8, 6.6, 30], fl: 214, ex: 1 }],
    [3, { r: [0, 0, 0], t: [30, 0, 0], h: [0, 20], R: [30, 20, 0.9], W: [0, 40], g: 1, go: 3, ch: 10, a: [1, 1.8, 5, 20], b: [3, -1.8, 5.6, 10], fl: 318 }],
    [4, { fl: 360 }],
  ]),
  /* up with it from behind, and along for the first of the way */
  ans: at4([
    [1, { r: [-0.6, 0, -5.2], t: [28, -6, 46], y: 34, h: [0, -14], R: [66, -46, 1], L: [-60, 6, 0.7], W: [174, -30], ch: 6, a: [-3.6, 2.4, 0, 10], b: [3.4, -2.2, 0, 0] }],
    [1.5, { r: [0.4, 0, -3.6], t: [16, 0, 16], y: 18, h: [0, -14], R: [26, -60, 1], L: [-90, 0, 0.7], W: [70, -84], ch: 5, a: [-3, 2.3, 0, 40], b: [3.4, -2.1, 0, 0] }],
    [2, { r: [1.2, 0, 0.6], t: [-10, 0, -8], y: 0, h: [0, -20], R: [4, 30, 1], L: [-120, -30, 0.8], W: [0, 34], ch: 11, a: [-1.6, 2, 0, 66], b: [2.8, -2, 2, 20], ex: 1 }],
    [3, { r: [0.4, 0, 1.4], t: [-18, 0, -14], y: -6, h: [0, -32], R: [10, 82, 1], L: [-120, -50, 0.86], W: [150, 84], ch: 15, a: [-1.8, 1.8, 1, 74], b: [3, -1.8, 6, 30], ex: 1 }],
  ]),
  /* both feet on it, and down */
  anp: at4([
    [1, { r: [0, 0, 1.4], t: [8, 0, 0], y: 0, h: [0, 20], R: [10, 50, 0.8], L: [-70, 44, 0.94], W: [197, -70], ch: 21, a: [0.6, 1.7, 5, 10], b: [1.4, -1.5, 4.4, 10], ex: 1 }],
    [2, { r: [0, 0, -4.2], t: [30, 0, 0], y: 0, h: [0, 10], R: [6, 20, 0.8], L: [-90, 20, 1], W: [195, -47], ch: 14, a: [0.4, 2.2, 0, 0], b: [1, -2, 0, 0], al: 7.4, ex: 1 }],
    [3, { r: [0, 0, -5], t: [36, 0, 0], y: 0, h: [0, 4], R: [6, 12, 0.8], L: [-90, 10, 1], W: [195, -42], ch: 12, a: [0.4, 2.2, 0, 0], b: [1, -2, 0, 0], al: 7, ex: 1 }],
    [3.5, { r: [-0.6, 0, -3], t: [14, 0, 10], y: 10, h: [0, 0], R: [30, -14, 0.9], L: [-70, -10, 0.8], W: [100, -74], ch: 4, a: [-2.6, 2.3, 0, 0], b: [2, -2, 0, 0], al: 1 }],
  ]),

  /* ---------- after a parry: once round on the spot with hardly any chain, and all of it into one side of a head ---------- */
  anc: at4([
    [1, { r: [-0.6, 0, -3], t: [14, 0, 30], y: 20, h: [0, 0], R: [50, -6, 1], L: [-80, 10, 0.8], W: [70, -6], ch: 7, a: [2.4, 2.8, 0, 30], b: [-2.6, -2.6, 0, 0], sp: 120 }],
    [2, { r: [3, 0, -3], t: [18, 0, -8], y: 4, h: [0, 0], R: [14, 6, 1], L: [-130, 0, 0.8], W: [10, 4], ch: 18, a: [-4.6, 2.4, 0, 46], b: [5.6, -2.2, 0, 0], sp: 350, ex: 1 }],
    [2.5, { r: [3, 0, -3], t: [16, 0, -22], y: -8, h: [4, 0], R: [-18, 8, 1], L: [-124, 0, 0.8], W: [-60, 8], ch: 18, a: [-4.4, 2.4, 0, 46], b: [5.6, -2.2, 0, 0], sp: 362, ex: 1 }],
    [3, { r: [2.8, 0, -3.2], t: [14, 0, -34], y: -16, h: [8, 0], R: [-46, 8, 0.92], L: [-110, -6, 0.8], W: [-114, 6], ch: 12, a: [-4.2, 2.4, 0, 44], b: [5.4, -2.2, 0, 0], sp: 362 }],
    [4, { sp: 360 }],
  ]),
  /* ---------- techniques ---------- */
  /* once round at the side, and straight out of the hand */
  artCast: at4([
    [1, { r: [-1.8, 0, -2.6], t: [2, 0, 42], y: 36, h: [-10, 0], R: [72, 12, 1], L: [-66, 16, 0.94], W: [172, 0], ch: 9, a: [-4.4, 2.5, 0, 0], b: [3.6, -2.2, 1.2, -12] }],
    [1.5, { r: [0.8, 0, -2.8], t: [14, 0, 10], y: 14, h: [0, 0], R: [42, -10, 1], L: [-104, 0, 0.8], W: [92, -14], ch: 15, a: [-4.4, 2.4, 0, 20], b: [4.8, -2, 0, 0], ex: 1 }],
    [2, { r: [3.8, 0, -3.4], t: [28, 0, -16], y: -8, h: [0, -4], R: [10, 14, 1], L: [-140, -8, 0.8], W: [0, 6], ch: 26, a: [-5.6, 2.2, 0, 56], b: [5.8, -2, 0, 0], ex: 1 }],
    [3, { r: [2.6, 0, -3.6], t: [16, 0, -8], y: -2, h: [0, 0], R: [8, 10, 1], W: [0, 2], g: 1, go: 6, ch: 26, a: [-5, 2.4, 0, 40], b: [5.4, -2.2, 0, 0] }],
  ]),
  /* hand over hand, heels in */
  artTow: at4(
    [
      [1, { r: [1.2, 0, -3.8], t: [18, 0, -12], y: -2, h: [0, 0], R: [4, 8, 1], W: [0, 0], g: 1, go: 6, a: [-4, 2.6, 0, 14], b: [5, -2.4, 0, -6] }],
      [2, { r: [0.4, 0, -4.4], t: [8, 0, -4], y: 4, h: [0, 0], R: [6, 6, 0.96], W: [0, 0], g: 1, go: 8, a: [-4.6, 2.8, 0, 0], b: [4.8, -2.6, 0, -14] }],
      [2.5, { r: [-3, 0, -5], t: [-18, 0, 32], y: 26, h: [0, 4], R: [48, -10, 0.7], W: [-4, 2], g: 1, go: 5, a: [-4.8, 2.8, 0, 0], b: [4.6, -2.6, 0, -22], ex: 1 }],
      [3, { r: [0.4, 0, -4.4], t: [8, 0, -4], y: 4, h: [0, 0], R: [6, 6, 0.96], W: [0, 0], g: 1, go: 8, a: [-4.6, 2.8, 0, 0], b: [4.8, -2.6, 0, -14] }],
    ],
    { cyc: 1 },
  ),
  /* round and round overhead: which way it is pointing just then comes from the technique itself */
  artLead: { d: 0.4, loop: 1, gait: 1, k: [
    [0, { r: [0, 0, -1.4], t: [3, 0, 8], y: 4, h: [0, 0], R: [16, 74, 1], L: [-78, -4, 0.86], W: [0, 8], ch: 16 }],
    [1, { r: [0, 0, -1.4], t: [3, 0, 8], y: 4, h: [0, 0], R: [16, 74, 1], L: [-78, -4, 0.86], W: [0, 8], ch: 16 }],
  ] },
  /* up on the toes, and straight down into the ground */
  artMoor: at4([
    [1, { r: [-0.8, 0, -2], t: [-6, 0, 26], y: 20, h: [0, -4], R: [60, 60, 1], W: [172, 30], g: 1, go: 3, ch: 8, a: [-3.6, 2.4, 0, 10], b: [3, -2.2, 0, 0] }],
    [1.5, { r: [0, 0, 1.4], t: [-14, 0, 4], y: 6, h: [0, 4], R: [10, 86, 1], W: [120, 86], g: 1, go: 3, ch: 18, a: [-2, 2.1, 2, 50], b: [1.6, -2.1, 3, 30], al: 5, ex: 1 }],
    [2, { r: [2.8, 0, -6], t: [48, 0, 0], y: 2, h: [0, -18], R: [0, -14, 1], W: [0, -26], g: 1, go: 3, ch: 27, a: [-4.8, 2.6, 0, 54], b: [4.8, -2.4, 0, 0], ex: 1 }],
    [3, { r: [2.8, 0, -6.6], t: [52, 0, 0], y: 2, h: [0, -20], R: [0, -18, 1], W: [0, -27], g: 1, go: 3, ch: 27, a: [-4.8, 2.6, 0, 56], b: [4.8, -2.4, 0, 0], ex: 1 }],
  ]),
  /* from between the heels, all the way up */
  artUp: at4([
    [1, { r: [-0.4, 0, -5.4], t: [30, 0, 40], y: 30, h: [0, -20], R: [64, -52, 1], L: [-50, -6, 0.7], W: [172, -36], ch: 5, a: [-3.4, 2.6, 0, 10], b: [3.4, -2.4, 0, 0] }],
    [1.5, { r: [0.4, 0, -4], t: [18, 0, 14], y: 14, h: [0, -20], R: [24, -64, 1], L: [-80, 0, 0.7], W: [60, -84], ch: 5, a: [-2.8, 2.4, 0, 30], b: [3, -2.2, 0, 0] }],
    [2, { r: [0.2, 0, 1.2], t: [-14, 0, 0], y: 0, h: [0, -44], R: [6, 82, 1], L: [-70, 30, 0.86], W: [0, 87], ch: 20, a: [-1.6, 2.2, 0, 60], b: [1.8, -2.1, 0, 40], ex: 1 }],
    [3, { r: [0, 0, 0.4], t: [-12, 0, 0], y: 0, h: [0, -58], R: [8, 80, 1], L: [-14, 76, 0.9], W: [0, 88], ch: 20, a: [-1.6, 2.3, 0, 10], b: [1.8, -2.2, 0, 0] }],
  ]),
  /* what everybody gets to look at first: twice round at the side, quicker, and a look at the sky */
  artShow: { d: 1, loop: 1, k: [
    [0, { r: [-0.4, 0, -1.6], t: [2, 0, 20], y: 26, h: [-6, 2], R: [40, -20, 0.92], L: [-24, 62, 0.94], W: [60, -80], ch: 8, a: [-3.8, 2.6, 0, 0], b: [3.4, -2.3, 0, 0] }],
    [0.6, { r: [-0.4, 0, -1.2], t: [-4, 0, 20], y: 26, h: [-6, 18], R: [40, -16, 0.94], L: [-24, 74, 1], W: [60, -80], ch: 13, a: [-3.8, 2.6, 0, 0], b: [3.4, -2.3, 0, 0] }],
    [1, { r: [-0.4, 0, -1.2], t: [-6, 0, 20], y: 26, h: [-6, 24], R: [40, -14, 0.94], L: [-24, 78, 1], W: [60, -80], ch: 15, a: [-3.8, 2.6, 0, 0], b: [3.4, -2.3, 0, 0], ex: 1 }],
  ] },
  /* two good tugs on the end of it */
  artTug: at4([
    [1, { r: [0, 0, 0.9], t: [-8, 0, 0], y: 0, h: [0, -60], R: [4, 86, 1], W: [0, 89], g: 1, go: -5, ch: 20, a: [-1.4, 2.3, 0, 40], b: [1.6, -2.2, 0, 40] }],
    [2, { r: [-0.6, 0, -5.4], t: [14, 0, 0], y: 0, h: [0, -52], R: [2, 34, 0.7], W: [0, 89], g: 1, go: -5, ch: 20, a: [-2.4, 2.8, 0, 0], b: [2.4, -2.6, 0, 0], ex: 1 }],
    [3, { r: [-0.6, 0, -5], t: [12, 0, 0], y: 0, h: [0, -56], R: [2, 38, 0.74], W: [0, 89], g: 1, go: -5, ch: 20, a: [-2.4, 2.8, 0, 0], b: [2.4, -2.6, 0, 0], ex: 1 }],
  ]),
  /* wound up in it like a top, and then let go */
  spun: { d: 0.3, loop: 1, k: [
    [0, { r: [0, 0, 0], t: [-4, 5, 0], y: 0, h: [0, -12], R: [16, -66, 0.8], L: [-16, -66, 0.8], W: [60, -40], g: 0, a: [0.5, 1.5, 0, 34], b: [-0.5, -1.5, 0, 34], sp: 0, ex: 2 }],
    [1, { r: [0, 0, 0], t: [-4, 5, 0], y: 0, h: [0, -12], R: [16, -66, 0.8], L: [-16, -66, 0.8], W: [60, -40], g: 0, a: [0.5, 1.5, 0, 34], b: [-0.5, -1.5, 0, 34], sp: 360, ex: 2 }],
  ] },
  /* up over the shoulder, down in front, and one boot on top of it */
  winA: { d: 2.6, k: [
    [0, { r: [0, 0, 0], t: [2, 0, 0], R: [60, -50, 0.9], L: [-60, -50, 0.9], W: [80, -88], ch: 1, g: 0 }],
    [0.1, { r: [-0.4, 0, -4], t: [22, -4, 40], y: 26, h: [0, 0], R: [70, -50, 1], L: [-60, 10, 0.7], W: [176, -30], ch: 5, a: [-3, 2.4, 0, 10], b: [2.6, -2.2, 0, 0] }, 1],
    [0.2, { r: [0, 0, 1], t: [-10, 0, 0], y: 0, h: [0, -20], R: [8, 84, 1], L: [-90, -20, 0.8], W: [0, 88], ch: 12, a: [-1, 2.1, 0, 40], b: [1.6, -2, 0, 20], ex: 1 }, 2],
    [0.27, { r: [0, 0, 0.4], t: [0, 0, 10], y: 6, h: [0, 0], R: [20, 40, 1], L: [-90, -10, 0.8], W: [10, 30], ch: 6, a: [-1, 2.1, 0, 20], b: [1.6, -2, 0, 10] }],
    [0.33, { r: [-0.6, 0, -4], t: [26, 0, 0], y: 0, h: [0, 10], R: [6, -30, 1], L: [-80, 10, 0.9], W: [200, -80], ch: 1.4, a: [-2, 2.4, 0, 20], b: [0.6, -2.2, 0, 0], ex: 1 }, 1],
    [0.45, { r: [0.4, -0.4, 0.2], t: [10, 0, -6], y: -8, h: [0, 0], R: [12, -44, 0.76], L: [-84, -40, 0.9], W: [216, -62], ch: 5, a: [5.4, 2.4, 7.6, 0], b: [-0.8, -2, 0, 0], ex: 4 }, 2],
    [0.62, { r: [0.4, -0.4, 0.2], t: [8, 0, -6], y: -8, h: [-8, 6], R: [12, -46, 0.76], L: [-14, 52, 0.66], W: [216, -62], ch: 5, a: [5.4, 2.4, 7.6, 0], b: [-0.8, -2, 0, 0], ex: 3 }],
    [0.78, { r: [0.4, -0.4, 0.3], t: [4, 0, -6], y: -8, h: [-6, -6], R: [12, -46, 0.76], L: [-50, 30, 0.9], W: [216, -62], ch: 5, a: [5.4, 2.4, 7.6, 0], b: [-0.8, -2, 0, 0], ex: 4 }],
    [1, { r: [0.4, -0.4, 0.2], t: [4, 0, -8], y: -8, h: [-6, -4], R: [12, -46, 0.76], L: [-104, -58, 0.6], W: [216, -62], ch: 5, a: [5.4, 2.4, 7.6, 0], b: [-0.8, -2, 0, 0], ex: 4 }, 1],
  ] },
};
/** Held back, the anchor goes on going round overhead, faster and wider; let go of, it comes round once more to the front and leaves (u: how far it has got with that). */
ANCHOR.anh.held = (p, now, c, u) => {
  const D = Math.PI / 180,
    q0 = 176 - 360 * (1.5 * c + 0.7 * c * c),
    // straight ahead is the next full turn that is at least a quarter away
    q1 = Math.floor((q0 - 90) / 360) * 360,
    q = lerp(q0, q1, u * u * (3 - 2 * u)) * D,
    k = Math.min(1, c),
    o = 1 - u,
    up = (0.2 + 0.1 * Math.sin(q)) * o;
  p[17] = Math.cos(q);
  p[18] = Math.sin(q);
  p[19] = up;
  p[39] = lerp(13 + 14 * k, 64, u * u);
  // everything else gives a little, the other way
  p[0] -= Math.cos(q) * (0.4 + k * 0.6) * o;
  p[1] -= Math.sin(q) * (0.4 + k * 0.6) * o;
  p[4] -= Math.cos(q) * 5 * k * o;
  p[5] -= Math.sin(q) * 6 * k * o;
  p[9] += Math.cos(q) * 0.3 * o;
  p[10] += Math.sin(q) * 0.3 * o;
};
/** Swing the Lead: `e.art.q` is where in the world it is pointing, `e.art.ch` how much chain is out. */
ANCHOR.artLead.live = (p, e, an) => {
  const s = e.art;
  if (!s || s.q === undefined) return;
  const q = (PUP.ground(Math.cos(s.q), Math.sin(s.q)) - an.th) * an.mir,
    c = Math.cos(q),
    n = Math.sin(q);
  p[17] = c;
  p[18] = n;
  p[19] = -0.05;
  p[39] = s.ch;
  p[9] += c * 0.36;
  p[10] += n * 0.36;
  p[0] -= c * 0.9;
  p[1] -= n * 0.9;
  p[4] -= c * 6;
  p[5] -= n * 6;
};
ANCHOR.artShow.live = (p, e) => {
  const t = Math.min(1, e.at || 0),
    a = -Math.PI * 2 * (0.9 * t + 1.7 * t * t);
  p[17] = Math.sin(a);
  p[18] = 0.2;
  p[19] = -Math.cos(a);
  p[2] += Math.cos(a) * 0.3;
};
/** At rest it swings at his side like something in a clock, and every so often goes right round. */
function anchorReady(p, t, id) {
  const T = 5.2,
    q = (t + id * 1.3) % T,
    k = clamp((q - 3.7) / 1.1, 0, 1),
    s = Math.sin(t * 2.6 + id),
    a = s * 0.34 * (1 - 4 * k * (1 - k)) + k * k * (3 - 2 * k) * Math.PI * 2;
  p[17] = Math.sin(a);
  p[18] = 0.24;
  p[19] = -Math.cos(a);
  p[39] += 1.2 * 4 * k * (1 - k);
  p[2] += Math.sin(t * 5.2 + id) * 0.18 - Math.sin(k * Math.PI) * 0.5;
  p[0] -= s * 0.35;
  p[4] += s * 1.2;
  p[11] += Math.sin(k * Math.PI) * 0.16;
}

/* ---------- chain and anchor out in the world ----------
   What is further away than the figure's own picture reaches is drawn here, out of the same links. */
const CHAIN_ART = new Map(),
  HOOK_ART = new WeakMap(),
  LINKS = 4.3; // two links are this long
/** Two links of a colour and a thickness, drawn once for each of sixteen directions on the screen. */
function chainArt(c, sc, i) {
  const k = c + '|' + sc;
  let L = CHAIN_ART.get(k);
  if (!L) CHAIN_ART.set(k, (L = []));
  const a = (i / 16) * Math.PI;
  return L[i] || (L[i] = FIG.chain(PUP.mkSlot(), c, [Math.cos(a), 0, -Math.sin(a)], 2, sc));
}
const linkAt = (g, x0, y0, x1, y1, c, sc) => {
  const q = Math.round((Math.atan2(y1 - y0, x1 - x0) / Math.PI) * 16);
  PUP.put(g, chainArt(c, sc, ((q % 16) + 16) % 16), (x0 + x1) / 2, (y0 + y1) / 2);
};
/** Chain from one point of the screen to another. o: sag how far it hangs, g0 g1 how low the ground is under its ends, wave how much it is being shaken, sc how thick it is. */
function drawChain(g, x0, y0, x1, y1, c, o = {}) {
  const sc = o.sc || 1,
    sag = o.sag || 0,
    d = hypot(x1 - x0, y1 - y0) || 1,
    all = d + (8 * sag * sag) / (3 * d),
    n = Math.min(90, Math.max(1, Math.round(all / (LINKS * sc))));
  let ax = x0,
    ay = y0;
  for (let i = 1; i <= n; i++) {
    const t = i / n,
      k = 4 * t * (1 - t),
      w = (o.wave || 0) * k * Math.sin(t * all * 0.17 - R.t * 34);
    let x = lerp(x0, x1, t) - ((y1 - y0) / d) * w,
      y = lerp(y0, y1, t) + sag * k + ((x1 - x0) / d) * w;
    if (o.g0 !== undefined) y = Math.min(y, lerp(o.g0, o.g1, t) - 1);
    linkAt(g, ax, ay, x, y, c, sc);
    ax = x;
    ay = y;
  }
}
/** Part of a turn of chain lying round something: a flat ring at x, y, from one angle to another. */
function drawTurn(g, x, y, r, sq, a0, a1, c) {
  const n = Math.max(2, Math.round((r * Math.abs(a1 - a0) * 0.86) / LINKS));
  let ax = x + Math.cos(a0) * r,
    ay = y + Math.sin(a0) * r * sq;
  for (let i = 1; i <= n; i++) {
    const a = lerp(a0, a1, i / n),
      bx = x + Math.cos(a) * r,
      by = y + Math.sin(a) * r * sq;
    linkAt(g, ax, ay, bx, by, c, 1);
    ax = bx;
    ay = by;
  }
}
/** The anchor lying along a direction of the world. The middle of the picture is its crown. */
function hookArt(w, a) {
  let L = HOOK_ART.get(w);
  if (!L) HOOK_ART.set(w, (L = []));
  const i = ((Math.round((a / TAU) * 24) % 24) + 24) % 24;
  if (!L[i]) {
    const q = (i / 24) * TAU,
      z = Math.atan2(2 * Math.sin(q), Math.cos(q));
    L[i] = FIG.hook(PUP.mkSlot(), w, RIG.nrm([Math.cos(z), Math.sin(z), -0.06]));
  }
  return L[i];
}
/** From the crown to the ring, on the screen, for an anchor lying along a direction of the world. */
const ringOf = (w, a) => {
  const z = Math.atan2(2 * Math.sin(a), Math.cos(a)),
    l = 10.4 * (w.z || 1);
  return [-Math.cos(z) * l, -Math.sin(z) * l * 0.5];
};
/** Where somebody's right hand is on the screen, counted from the spot they stand on. */
const handAt = e => {
  const h = PUP.solveNow(e).haR;
  return [h[0], h[1] * 0.5 - h[2] - e.z];
};
/**
 * The anchor leaves the hand and goes out into the world, chain and all. `run(h, dt)` moves it (x, y the ground under it, z its height,
 * a which way it points, sag and wave of the chain) and says false when it is back. `h.home = 1` calls it in from wherever it is.
 */
function castAnchor(e, o, run) {
  const w = (e.look && e.look.wpn) || {},
    c = w.cc || '#9aa3b2',
    h = Object.assign({ k: 'fn', own: e, el: EL.steel, x: e.x, y: e.y, z: 12, a: e.aim, t: 0, dur: 99, sag: 0, wave: 0, home: 0, bt: 0 }, o),
    bit = draw => mkThing({ what: 'cable', x: h.x, y: h.y, rad: 0, ours: false, hp: 1e9, inv: 1e9, draw, step: q => R.haz.includes(h) || (q.gone = true) }),
    hook = bit((g, X, Y) => {
      g.fillStyle = 'rgba(16,12,34,.32)';
      g.beginPath();
      g.ellipse(X, Y, 7, 3, 0, 0, TAU);
      g.fill();
      PUP.put(g, hookArt(w, h.a), X, Y - h.z);
    }),
    line = bit((g, X, Y, q) => {
      const H = handAt(e),
        ox = X - q.x,
        oy = Y - q.y,
        r = ringOf(w, h.a),
        x0 = e.x + ox + H[0],
        x1 = h.x + ox + r[0],
        y1 = h.y + oy + r[1] + (q.heave || 0) - (hook.heave || 0); // what one end lies on may be higher than what the other does
      g.strokeStyle = 'rgba(16,12,34,.2)';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x0, e.y + oy);
      g.lineTo(x1, y1);
      g.stroke();
      drawChain(g, x0, e.y + oy + H[1], x1, y1 - h.z, c, { sag: h.sag, wave: h.wave, g0: e.y + oy, g1: y1 });
    }),
    over = () => {
      hook.gone = line.gone = true;
      if (e.cast === h) e.cast = null;
      return false;
    };
  h.fn = (_, dt) => {
    if (e.dead || e.gone || e.cast !== h) return over();
    if (dt <= 0) return true;
    if (h.home) {
      const dx = e.x - h.x,
        dy = e.y - h.y,
        D = hypot(dx, dy) || 1,
        v = (420 + (h.bt += dt) * 1500) * dt;
      h.z += (12 + e.z - h.z) * Math.min(1, dt * 9);
      h.sag *= Math.exp(-dt * 12);
      h.wave = 2;
      if (D < Math.max(16, v)) return over();
      h.x += (dx / D) * v;
      h.y += (dy / D) * v;
      h.a = Math.atan2(-dy, -dx);
    } else if (run(h, dt) === false) return over();
    hook.x = h.x;
    hook.y = h.y;
    line.x = e.x;
    line.y = e.y + (h.y < e.y ? -0.5 : 0.5);
    return true;
  };
  e.cast = h;
  R.haz.push(h);
  return h;
}
/** Somebody on the hook is not going anywhere, except where the hook goes. */
function onHook(v, x, y, dt) {
  const d = hypot(x - v.x, y - v.y),
    k = Math.min(1, (760 * dt) / Math.max(1, d));
  moveIn(R.z, v, (x - v.x) * k, (y - v.y) * k, v.mode || 'walk');
  v.vx = v.vy = 0;
  if (v.st !== 'hurt') v.st = 'hurt';
  v.t = 0;
  v.hurtT = 0.3;
  v.mv = null;
  if (often(24, dt)) VFX.dust(v.x, v.y, 1, 40);
}
const hookable = v => !v.dead && !v.gone && v.kind !== 'thing' && !bulky(v) && v.st !== 'held';
/** Sparks and bits of the ground where something very heavy comes down. */
function clang(x, y, n = 8) {
  for (let i = 0; i < n; i++) part(x + rnd.r(-5, 5), y + rnd.r(-3, 3), 2, { k: 1, vx: rnd.r(-170, 170), vy: rnd.r(-110, 110), vz: rnd.r(40, 190), g: 420, c: rnd() < 0.4 ? '#fff' : '#ffc46a', l: rnd.r(0.16, 0.34), s: 1.3, gl: 1 });
}
/** The anchor stands in the ground with everybody near it on a short chain, until it has had enough. B1 a jerk, B2 when it tears out. */
function moorAnchor(e, x, y, B1, B2, c) {
  const w = (e.look && e.look.wpn) || {},
    cc = w.cc || '#9aa3b2',
    good = kn(e, 'anchor.c1'),
    RAD = good ? 130 : 100,
    LIFE = good ? 7.2 : 4.8,
    W = RIG.nrm([0.26 * (Math.cos(e.aim) < 0 ? -1 : 1), 0.1, -1]),
    SC = 2.1, // it takes up more room than one would think
    l = 10.4 * (w.z || 1) * SC,
    ring = [-W[0] * l, W[2] * l + 4 - W[1] * l * 0.5],
    slot = FIG.hook(PUP.mkSlot(), w, W, SC, 4),
    held = new Map(),
    h = { k: 'fn', own: e, el: EL.steel, x, y, z: 0, t: 0, dur: 99, st: 0, jk: 0, look: 0, bt: 0, rad: RAD, shake: 0 },
    q = mkThing({
      what: 'moor', x, y, rad: 0, ours: false, hp: 1e9, inv: 1e9,
      step: q => R.haz.includes(h) || (q.gone = true),
      draw(g, X, Y) {
        const j = h.shake > 0 ? Math.sin(R.t * 70) * h.shake * 3 : 0,
          rx = X + ring[0] + j,
          ry = Y + ring[1] - h.z;
        g.fillStyle = 'rgba(16,12,34,.34)';
        g.beginPath();
        g.ellipse(X, Y + 0.5, 17, 6.6, 0, 0, TAU);
        g.fill();
        for (const [v, s] of held) {
          const u = Math.min(1, s.t * 9),
            tx = X + v.x - q.x,
            ty = Y + v.y - q.y,
            vy = ty - v.z - 13 * (v.look ? v.look.scale || 1 : 1);
          drawChain(g, rx, ry, lerp(rx, tx, u), lerp(ry, vy, u), cc, { sag: s.taut ? 0.5 : 11, wave: s.taut ? 0 : 0.8, g0: Y, g1: lerp(Y, ty, u) });
        }
        if (h.st < 2) PUP.put(g, slot, X + j, Y - h.z);
        else PUP.put(g, hookArt(w, h.a), X, Y - h.z);
      },
    }),
    over = () => {
      q.gone = true;
      PUP.drop(slot);
      if (e.plate === h) e.plate = null;
      return false;
    };
  h.under = (g, X, Y) => {
    if (h.st > 1) return;
    const k = Math.min(1, h.t * 5),
      r = h.rad * k;
    g.save();
    g.translate(X, Y);
    g.scale(1, 0.8);
    g.fillStyle = c;
    g.globalAlpha = 0.1;
    g.beginPath();
    g.arc(0, 0, r, 0, TAU);
    g.fill();
    g.strokeStyle = c;
    g.lineWidth = 1.6;
    g.globalAlpha = 0.6;
    g.setLineDash([7, 4]);
    g.lineDashOffset = -h.t * 14;
    g.stroke();
    g.setLineDash([]);
    g.restore();
    g.globalAlpha = 1;
  };
  h.fn = (_, dt) => {
    if (e.dead || e.gone || e.plate !== h) return over();
    if (dt <= 0) return true;
    h.shake = Math.max(0, h.shake - dt * 4);
    if (h.st < 1) {
      h.rad = lerp(RAD, 44, clamp(h.t / LIFE, 0, 1) ** 1.6);
      if (held.size < 7)
        for (const v of foesIn({ team: e.team, kind: e.kind, x, y, rad: 0 }, RAD - 4)) {
          if (held.has(v) || held.size > 6 || v.z > 20) continue;
          held.set(v, { t: 0, taut: 0 });
          Snd.play('links');
        }
      h.jk -= dt;
      const jerk = h.jk <= 0;
      if (jerk) h.jk = 0.7;
      let n = 0;
      for (const [v, s] of held) {
        s.t += dt;
        if (v.dead || v.gone || v.st === 'held') {
          held.delete(v);
          continue;
        }
        const dx = v.x - x,
          dy = v.y - y,
          D = hypot(dx, dy * 1.25),
          lim = Math.max(h.rad, 30);
        s.taut = D > lim - 5 ? 1 : 0;
        if (D > lim + 34 && !hookable(v)) {
          // some people are stronger than a chain, but not for nothing
          held.delete(v);
          addPoise(v, v.poMax * 0.25, e);
          num(v.x, v.y, 46, 'Snap!', '#cfe4ff', 1);
          Snd.play('clang');
          clang(v.x, v.y, 10);
          continue;
        }
        if (D > lim) {
          const k = Math.min(1, ((hookable(v) ? 250 : 46) * dt) / D);
          moveIn(R.z, v, -dx * k, -dy * k, v.mode || 'walk');
          if (often(12, dt)) VFX.dust(v.x, v.y, 1, 30);
        }
        if (hookable(v)) addFx(v, 'slow', 0.2);
        if (jerk && s.t > 0.3 && strike(e, v, B1, x, y)) n++;
      }
      if (n) {
        h.shake = 1;
        Snd.play('links');
        if (e.kind === 'player') onPlayerHit(B1, Math.min(2, n));
      }
      if (h.t >= LIFE) {
        h.st = 1;
        h.bt = 0;
        Snd.play('charged');
      }
    } else if (h.st < 2) {
      // a moment of creaking, and out it comes
      h.shake = 1;
      if ((h.bt += dt) < 0.3) return true;
      h.st = 2;
      h.bt = 0;
      h.a = angTo(e, h);
      h.z = 4;
      let n = 0;
      const out = h.hard ? blowOf(e, MV.skWeigh) : B2;
      for (const v of foesIn({ team: e.team, kind: e.kind, x, y, rad: 0 }, h.hard ? RAD : 62))
        if ((!h.hard || held.has(v) || hypot(v.x - x, v.y - y) < 62) && strike(e, v, Object.assign({}, out, { kb: -hypot(v.x - x, v.y - y) * (h.hard ? 3 : 6) }), x, y)) n++;
      if (h.hard) {
        for (let i = 0; i < 9; i++) teeth(x + Math.cos(i * 0.698) * 40, y + Math.sin(i * 0.698) * 26, 9, 0.7);
        VFX.add({ k: 'pop', x, y, z: 12, r: 70, dur: 0.24, c: '#fff' });
        for (const r of [60, RAD]) ringFx(x, y, r, c);
        R.impact = Math.max(R.impact, 0.06);
        Snd.play('big');
      }
      held.clear();
      if (n && e.kind === 'player') onPlayerHit(B2, n);
      quake(x, y, 34, c, 8);
      clang(x, y, 16);
      Snd.play('iron');
      Snd.play('links');
      kick(-Math.PI / 2, 6);
    } else {
      const dx = e.x - h.x,
        dy = e.y - h.y,
        D = hypot(dx, dy) || 1,
        v = Math.min(700, 240 + (h.bt += dt) * 1100) * dt;
      h.z += ((D > 40 ? 26 : 13 + e.z) - h.z) * Math.min(1, dt * 7);
      h.a = Math.atan2(-dy, -dx);
      if (D < Math.max(12, v)) {
        Snd.play('links');
        Snd.play('thunk');
        VFX.add({ k: 'pop', x: e.x, y: e.y, z: 14 + e.z, r: 22, dur: 0.18, c });
        return over();
      }
      q.x = h.x += (dx / D) * v;
      q.y = h.y += (dy / D) * v;
    }
    return true;
  };
  /** Asked for before it has had enough. */
  h.early = () => {
    if (h.st > 0 || h.t < 0.3) return false;
    h.st = 1;
    h.bt = 0.14;
    h.hard = 1;
    Snd.play('charged');
    Snd.play('links');
    return true;
  };
  e.plate = h;
  R.haz.push(h);
  return h;
}

Object.assign(SFX, {
  /** A great deal of iron arriving. */
  iron: S => {
    S.noise(0.09, 900, 0.5, 0.8, 'lowpass', 180);
    S.tone(96, 44, 0.34, 'sine', 0.5);
    [412, 618, 1130].forEach((f, i) => S.tone(f, f * 0.985, 0.5 - i * 0.12, 'triangle', 0.09 - i * 0.02));
    S.noise(0.05, 3600, 0.24, 1.6, 'bandpass', 1500);
  },
  /** Fathom after fathom of it running out, faster and faster. */
  cable: S => {
    for (let i = 0, t = 0; i < 22; i++) {
      S.noise(0.024, 2300 + ((i * 733) % 1500), 0.15, 3, 'bandpass', 1300, t);
      if (i % 4 === 0) S.tone(1250 + i * 40, 1200, 0.05, 'triangle', 0.045, t);
      t += 0.044 - i * 0.0013;
    }
  },
});
addStyle('anchor', {
  n: 'Ground Tackle',
  blurb: 'Forty feet of chain with an anchor on one end and you on the other. It takes its time coming round, and then it is everybody’s problem.',
  play: 'Area control, from a long way off',
  good: 'Crowds, and keeping them where you want them. All of it hurts most at the very end of the chain.',
  bad: 'Somebody standing on your toes. The first few feet of a chain never hurt anybody.',
  verb: 'drops anchor on',
  late: 'There is a woman on Hollowpine who pulls boats out of the sea with forty feet of chain. She may show you, if you are heavy enough.',
  first: 'killick',
  l: ['an1', 'an2', 'an3', 'an4'],
  h: 'anh',
  e: 'ane',
  g: 'ang',
  d: 'and',
  r: 'anr',
  c: 'anc',
  a: ['ana', 'anb'],
  anim: ANCHOR,
  mv: {
    an1: { an: 'an1', k: 'arc', w: 0.2, r: 0.32, d: 1.3, rg: 58, a: 190, st: 70, kb: 60, rim: 1, dst: 0.86, mg: 46 },
    an2: { an: 'an2', k: 'arc', w: 0.2, r: 0.34, d: 1.35, rg: 64, a: 200, st: 80, kb: 70, rim: 1, dst: 0.86, mg: 46 },
    an3: { an: 'an3', k: 'circle', w: 0.26, r: 0.38, d: 1.45, rg: 72, st: 60, kb: 60, po: 1.3, rim: 1, dst: 0.84, mg: 40 },
    an4: { an: 'an4', k: 'line', w: 0.34, r: 0.5, d: 2.6, rg: 84, wd: 30, st: 80, kb: 200, po: 3, big: 1, plain: 1, crack: 66, dst: 0.74, mg: 40, on: () => Snd.play('iron') },
    anh: { an: 'anh', k: 'line', w: 0.36, r: 0.3, d: 1.9, rg: 92, wd: 26, st: 90, kb: 50, po: 2.2, chg: 1, mt: [2, 0.24], end: { d: 1.2, kb: -280, big: 1 }, mg: 30, on: e => (Snd.play('links'), VFX.dust(e.x + Math.cos(e.aim) * 80, e.y + Math.sin(e.aim) * 60, 4, 70)) },
    and: { an: 'and', k: 'arc', w: 0.16, r: 0.36, d: 1.3, rg: 66, a: 200, st: 120, kb: 10, lift: 112, po: 1.6, dst: 0.8, mg: 40 },
    ang: { an: 'ang', k: 'circle', w: 0.52, r: 0.5, d: 3.4, rg: 50, off: 56, st: 90, kb: 210, po: 4.2, big: 1, tall: 60, dst: 0, mg: 40, on: e => (Snd.play('iron'), quake(e.x + Math.cos(e.aim) * 60, e.y + Math.sin(e.aim) * 48, 34, '#ffc46a', 9)) },
    anc: { an: 'anc', k: 'arc', w: 0.1, r: 0.4, d: 3, rg: 50, a: 210, st: 60, kb: 260, po: 6, big: 1, mg: 50 },
    ana: { an: 'ana', k: 'arc', w: 0.1, r: 0.2, d: 0.95, rg: 46, a: 190, kb: 12, lift: 124, mg: 34 },
    anb: { an: 'anb', k: 'arc', w: 0.12, r: 0.22, d: 1.1, rg: 46, a: 170, kb: 14, lift: 130, tall: 60, mg: 34 },
    /* played as little scripts */
    ane: { an: 'ane', art: 'stay', d: 1.9, show: { k: 'arc', w: 0.26, r: 0.5, d: 1.9, rg: 80, a: 210, big: 1 } },
    anr: { an: 'anr', art: 'kedge', d: 1.8, show: { k: 'line', w: 0.2, r: 0.5, d: 1.8, rg: 92, wd: 26, big: 1 } },
    stay1: { an: 'ane', k: 'arc', d: 0.9, rg: 80, a: 214, kb: 0, po: 1.2 },
    stay2: { an: 'anj', k: 'circle', off: 20, d: 1.9, rg: 40, kb: 20, lift: 216, po: 2.6, tall: 70 },
    kedge1: { an: 'anr', k: 'circle', d: 0.8, rg: 24, kb: 0, po: 1, stun: 0.5 },
    kedge2: { an: 'anj', k: 'circle', off: 14, d: 1.7, rg: 40, kb: 30, lift: 190, po: 2.4, big: 1, tall: 70 },
    away1: { an: 'artCast', k: 'circle', d: 0.9, rg: 15, kb: 0, po: 1, stun: 0.4, tall: 60 },
    away2: { an: 'anj', k: 'circle', off: 20, d: 1.9, rg: 42, kb: 20, lift: 236, po: 2.6, tall: 80 },
    away3: { an: 'anj', k: 'circle', off: 16, d: 2.6, rg: 40, kb: 90, po: 5, big: 1, tall: 80 },
    lead1: { an: 'artLead', k: 'circle', d: 0.7, rg: 60, kb: 34, po: 1 },
    lead2: { an: 'an3', k: 'circle', d: 1.9, rg: 88, kb: 270, po: 3, big: 1, tall: 70 },
    moor0: { an: 'artMoor', k: 'circle', d: 1.3, rg: 36, kb: 40, po: 2, big: 1 },
    moor1: { an: 'artMoor', k: 'circle', ns: 1, d: 0.26, rg: 90, kb: 0, po: 1 },
    moor2: { an: 'artMoor', k: 'circle', d: 1.6, rg: 60, kb: -200, po: 3 },
    bower1: { an: 'artUp', k: 'circle', d: 4.4, rg: 128, kb: 30, po: 7, big: 1, tall: 200 },
    bower2: { an: 'artTug', k: 'circle', d: 3.6, rg: 140, kb: 170, po: 6, big: 1, tall: 260 },
  },
  stance: { r: [-0.5, 0, -1.7], t: [9, 0, 16], y: 22, h: [-4, 0], R: [44, -34, 0.82], L: [-44, -14, 0.62], W: [60, -86], ch: 2.4, a: [-3.7, 2.4, 0, 8], b: [3.3, -2.1, 0, 0] },
  ready: anchorReady,
  guard: { r: [-1.4, 0, -2.6], t: [8, 0, 8], y: 14, h: [0, 4], R: [22, -34, 0.94], L: [-20, 58, 0.92], W: [40, -88], ch: 0.8, a: [-3.8, 2.3, 0, 12], b: [3.2, -2.1, 0, 0] },
  pace: { lift: 0.92, lean: 7, bob: 1.35, sway: 1.7, wide: 1.2 },
  carry: { R: [30, 44, 0.34], W: [176, -58], ch: 5, g: 0 },
  as: { rise: 'ans', plunge: 'anp', win: 'winA', spin: 'an3', bl1: 'an1', bl2: 'an2', bl3: 'an4', gun: 'throw' },
  pitch: 780,
  kind: 'blunt',
  ends: ['Short Stay', 'Deadweight'],
  final: 'The Bitter End',
  last: 'an4',
  /** Once you know what you are doing, the last blow of a string does not stop where it lands. */
  beyond(p) {
    const m = elWep(MV.beyond),
      a = p.aim,
      x = p.x,
      y = p.y,
      seen = new Set();
    for (let i = 1; i < 4; i++)
      later(i * 0.07, () => {
        const X = x + Math.cos(a) * (66 + i * 25),
          Y = y + Math.sin(a) * (66 + i * 25) * 0.82;
        if (solid(R.z, X, Y, 'swim')) return;
        quake(X, Y, 21 - i * 3, '#ffc46a', 3);
        VFX.dust(X, Y, 4, 70);
        artHit(p, m, null, X, Y, seen);
      });
  },
  *fin(p, v) {
    const b = (v.look && v.look.scale) || 1,
      c = p.look.wpn.cc || '#9aa3b2',
      S = { on: 1, n: 0, sp: 0 },
      C = {
        k: 'fn', own: p, el: EL.steel, x: v.x, y: v.y, t: 0, dur: 99,
        fn: () => !!S.on && !!(R.exec || R.cine), // nothing hangs in the air if it is broken off
        draw(g, X, Y) {
          const H = handAt(p),
            ox = X - C.x,
            oy = Y - C.y,
            x = v.x + ox,
            y = v.y + oy - v.z,
            r = 7.4 * b,
            up = i => (8 + i * 4.4) * b,
            i1 = Math.ceil(S.n),
            sd = p.x < v.x ? -1 : 1;
          // as many turns as there are, each a little higher, and the end of it in the hand
          for (let i = 0; i < i1; i++) {
            const k = Math.min(1, S.n - i);
            drawTurn(g, x, y - up(i), r, 0.42, sd < 0 ? Math.PI : 0, sd < 0 ? Math.PI * (1 - k) : Math.PI * k, c);
          }
          if (S.n > 0) drawChain(g, p.x + ox + H[0], p.y + oy + H[1], x + sd * r, y - up(i1 - 1), c, { sag: S.sag || 0, wave: S.sp * 1.2 });
        },
      };
    lineUp(p, v, 44);
    act(p, 'an1');
    act(v, 'stagger');
    Snd.play('links');
    yield 0.2;
    // past them, and round, and round, and round
    Snd.hit('blunt', 0, 0);
    hitstop(0.05);
    p.cast = C;
    R.haz.push(C);
    act(v, 'spun');
    v.pose = 'juggle';
    v.at = 0.4;
    act(v, 'stagger');
    for (let i = 0; i < 24; i++) {
      S.n = Math.min(3, (i / 20) * 3);
      if (i % 8 === 1) {
        Snd.play('links');
        num(v.x, v.y, 36 * b + i * 0.4, ['Once', 'and round', 'and round'][(i / 8) | 0], '#cfe4ff');
        kick(p.aim, 2);
      }
      yield 1 / 60;
    }
    // and now all of it back again
    act(p, 'ani');
    S.sag = 0;
    yield 0.16;
    act(v, 'spun');
    Snd.play('cable');
    Snd.play('whirl');
    VFX.dust(v.x, v.y, 8, 120);
    for (let i = 0; i < 40; i++) {
      S.sp = 1;
      S.n = 3 * (1 - i / 40) ** 1.4;
      if (i % 5 === 0) {
        VFX.add({ k: 'ring', x: v.x, y: v.y, z: 6 + (i % 3) * 8, r: 17, dur: 0.22, c: i % 2 ? '#fff' : '#cfe4ff' });
        VFX.dust(v.x, v.y, 2, 90);
      }
      if (i === 20) Snd.play('whirl');
      if (i === 26) {
        // meanwhile somebody has been getting ready
        S.on = 0;
        p.cast = null;
        act(p, 'anj');
        Snd.swing('anchor', 1);
      }
      yield 1 / 60;
    }
    S.on = 0;
    p.cast = null;
    slowmo(0.3, 0.22);
    Snd.play('iron');
    clang(v.x, v.y, 14);
    return [p.aim, 330, 230];
  },
  arts: [
    { nm: 'Haul Away', art: 'away', ic: 'ahaul', cd: 6, far: 210, c: '#cfe4ff', d: 'Out it goes, and whoever it hooks comes back with it, straight into an uppercut. If they are too heavy to move, you go to them.' },
    { nm: 'Swing the Lead', art: 'lead', ic: 'alead', cd: 9, far: 120, c: '#ffd9a0', d: 'Round and round overhead, wider and wider, while you walk where you like. Only the end of it hurts, and shots glance off.' },
    { nm: 'Holding Ground', art: 'moor', ic: 'ahold', cd: 13, far: 130, c: '#8fe3d8', d: 'Drop the anchor. Everybody near it is on a short chain until you want it back. Meanwhile you fight on with the other end.' },
    { nm: 'Best Bower', art: 'bower', ic: 'abower', far: 220, c: '#bcd4ff', pose: 'artShow', d: 'Straight up, two tugs on the chain, and stand clear. Somewhere up there is a ship that has been meaning to stop.' },
  ],
  art: {
    /* ---------- Short Stay: hook them all, haul, and up from under the floor ---------- */
    *stay(e, m, t, a) {
      const B1 = blowOf(e, MV.stay1),
        B2 = blowOf(e, MV.stay2);
      play(e, 'ane', 0.26, 0.24);
      yield 0.12;
      if (t) {
        // to where the far end of it will be
        const gap = dist(e, t) - 58;
        e.vx += Math.cos(e.aim) * clamp(gap, -14, 40) * 8;
        e.vy += Math.sin(e.aim) * clamp(gap, -14, 40) * 7;
      }
      e.mv = B1;
      Snd.swing('anchor', 1);
      yield* land(e);
      const got = [];
      let n = 0;
      inShape(e, B1, e.x, e.y, e.aim, v => {
        if (strike(e, v, B1, e.x, e.y)) n++;
        if (hookable(v) && got.length < 5) got.push(v);
      });
      if (n && e.kind === 'player') onPlayerHit(B1, n);
      Snd.play('links');
      yield 0.08;
      e.mv = null;
      play(e, 'ani', 0.13, 0.12);
      const ca = Math.cos(e.aim),
        sa = Math.sin(e.aim);
      yield* passing(0.2, (u, dt) => {
        got.forEach((v, i) => hookable(v) && onHook(v, e.x + ca * 27 - sa * (i - (got.length - 1) / 2) * 9, e.y + sa * 22 + ca * (i - (got.length - 1) / 2) * 7, dt * 0.8));
      });
      if (got.length) kick(e.aim + Math.PI, 4);
      play(e, 'anj', 0.13, 0.4);
      yield 0.04;
      e.mv = B2;
      Snd.swing('anchor', 1);
      yield* land(e);
      if (artHit(e, B2)) {
        Snd.play('iron');
        kick(-Math.PI / 2, 6);
      }
      yield 0.12;
      a.soft = 1;
      yield 0.12;
      a.soft = 2;
      yield 0.14;
    },
    /* ---------- out of a run: the anchor first, and then its owner ---------- */
    *kedge(e, m, t, a) {
      const B1 = blowOf(e, MV.kedge1),
        B2 = blowOf(e, MV.kedge2);
      play(e, 'anr', 0.14, 0.4);
      yield* land(e);
      const ca = Math.cos(e.aim),
        sa = Math.sin(e.aim),
        d = clamp(t ? dist(e, t) - 6 : 120, 56, 170),
        x0 = e.x,
        y0 = e.y;
      let bit = 0;
      Snd.swing('anchor', 1);
      Snd.play('links');
      const h = castAnchor(e, { d: 26, z: 14 }, (h, dt) => {
        if (bit) return true;
        const n = Math.min(d, h.d + 640 * dt);
        if (solid(R.z, x0 + ca * n, y0 + sa * n, 'swim')) bit = 1;
        else {
          h.d = n;
          h.x = x0 + ca * n;
          h.y = y0 + sa * n;
          h.z = lerp(14, 2, (n - 26) / Math.max(1, d - 26));
        }
        h.sag = 5;
        if (n >= d) bit = 1;
        if (bit) {
          h.z = 2;
          h.sag = 0;
          if (artHit(e, B1, null, h.x, h.y)) Snd.play('thunk');
          quake(h.x, h.y, 16, '#ffc46a', 4);
          clang(h.x, h.y, 7);
          Snd.play('iron');
        }
        return true;
      });
      try {
        while (!bit && e.cast === h) yield;
        yield 0.05;
        // and now the other end
        const go = Math.max(0, hypot(h.x - e.x, h.y - e.y) - 24),
          T_ = clamp(go / 520, 0.1, 0.32);
        e.aim = angTo(e, h);
        play(e, 'anrf', 0.06, 0.1, T_ + 0.1, T_ + 0.1);
        a.fly = a.thru = a.gho = 1;
        e.inv = Math.max(e.inv, T_);
        Snd.play('dash');
        h.wave = 1.6;
        VFX.dust(e.x, e.y, 7, 90);
        const z0 = e.z;
        yield* glide(e, go, T_, (u, dt, stopped) => {
          e.z = z0 * (1 - u) + Math.sin(Math.PI * u) * 12 + 0.1;
          return !stopped;
        });
        e.z = e.vz = 0;
        a.fly = a.thru = a.gho = 0;
      } finally {
        if (e.cast === h) e.cast = null;
      }
      Snd.play('links');
      play(e, 'anj', 0.1, 0.42);
      e.mv = B2;
      Snd.swing('anchor', 1);
      yield* land(e);
      artHit(e, B2);
      quake(e.x + Math.cos(e.aim) * 14, e.y + Math.sin(e.aim) * 11, 22, '#ffc46a', 6);
      clang(e.x + Math.cos(e.aim) * 16, e.y + Math.sin(e.aim) * 12);
      Snd.play('iron');
      kick(-Math.PI / 2, 6);
      yield 0.14;
      a.soft = 1;
      yield 0.12;
      a.soft = 2;
      yield 0.14;
    },

    /* ---------- techniques ---------- */
    *away(e, m, t, a) {
      const B1 = blowOf(e, MV.away1),
        B2 = blowOf(e, MV.away2),
        B3 = blowOf(e, MV.away3),
        got = [],
        seen = new Set();
      let st = 0, // 0 on its way out, 1 it has bitten or run out of chain, 2 on its way back, 3 home
        fast = null, // somebody the anchor will not move
        far = kn(e, 'anchor.a1') ? 290 : 184;
      const many = kn(e, 'anchor.a1') ? 6 : 3,
        crash = (x, y) => {
          if (!kn(e, 'anchor.a2')) return;
          artHit(e, blowOf(e, MV.skCrash), null, x, y, new Set([...got, fast]));
          for (const r of [58, 96]) ringFx(x, y, r, r > 60 ? m.c : '#fff');
          quake(x, y, 60, m.c, 10);
          for (let i = 0; i < 7; i++) teeth(x + Math.cos(i * 0.9) * 52, y + Math.sin(i * 0.9) * 32, 8, 0.6);
          VFX.dust(x, y, 14, 190);
          R.impact = Math.max(R.impact, 0.06);
          Snd.play('crash');
        };
      play(e, 'artCast', 0.24, 0.3);
      yield 0.1;
      Snd.swing('anchor', 1);
      yield* land(e);
      const ca = Math.cos(e.aim),
        sa = Math.sin(e.aim);
      Snd.play('cable');
      VFX.dust(e.x, e.y, 5, 70);
      kick(e.aim, 3);
      const h = castAnchor(e, { d: 32, x: e.x + ca * 32, y: e.y + sa * 32, z: 14, sag: 3 }, (h, dt) => {
        if (st === 0) {
          h.d += 620 * dt;
          h.x = e.x + ca * h.d;
          h.y = e.y + sa * h.d;
          h.z = 13 + Math.sin(Math.min(1, h.d / far) * Math.PI) * 4;
          h.sag = 3 + Math.min(1, h.d / far) * 5;
          if (often(50, dt)) VFX.streaks(h.x - ca * 6, h.y - sa * 6, h.z, e.aim + Math.PI, 1, 120, ['#fff', m.c], 0.1, 0.16);
          let n = 0;
          inShape(e, B1, h.x, h.y, e.aim, v => {
            if (seen.has(v) || fast) return;
            seen.add(v);
            if (strike(e, v, B1, h.x - ca * 9, h.y - sa * 9)) n++;
            if (v.dead || v.gone || v.kind === 'thing') return;
            if (!hookable(v)) fast = v;
            else if (got.push(v) === 1) far = Math.min(far, h.d + 34); // and whoever stands right behind
          });
          if (n) {
            if (e.kind === 'player') onPlayerHit(B1, n);
            Snd.play('thunk');
            clang(h.x, h.y, 5);
          }
          const wall = solid(R.z, h.x, h.y, 'swim');
          if (wall && !n) {
            Snd.play('clang');
            clang(h.x, h.y, 9);
            breakProps(h.x, h.y, 18);
          }
          if (fast || wall || got.length > many || h.d >= far) st = 1;
          for (const v of got) if (hookable(v)) onHook(v, h.x + ca * 4, h.y + sa * 4, dt);
        } else if (st === 1) {
          h.sag *= Math.exp(-dt * 16);
          if (fast) {
            h.x = fast.x - ca * fast.rad * 0.5;
            h.y = fast.y - sa * fast.rad * 0.4;
            h.z = 13;
          }
          got.forEach((v, i) => hookable(v) && onHook(v, h.x - sa * (i - (got.length - 1) / 2) * 8, h.y + ca * (i - (got.length - 1) / 2) * 6, dt));
        } else {
          h.wave = 1.4;
          h.d = Math.max(28, h.d - (got.length ? 470 : 640) * dt);
          h.x = e.x + ca * h.d;
          h.y = e.y + sa * h.d;
          h.z += (9 - h.z) * Math.min(1, dt * 8);
          got.forEach((v, i) => hookable(v) && onHook(v, h.x - sa * (i - (got.length - 1) / 2) * 8, h.y + ca * (i - (got.length - 1) / 2) * 6, dt));
          if (h.d <= 28) st = 3;
        }
        return true;
      });
      try {
        while (st === 0 && e.cast === h) yield;
        if (fast) {
          // the ship goes to the anchor, then
          play(e, 'artTow', 0.05, 0.1, 0.1);
          yield 0.07;
          const go = Math.max(0, dist(e, fast) - fast.rad - 17),
            T_ = clamp(go / 480, 0.08, 0.36);
          e.aim = angTo(e, fast);
          e.f = Math.cos(e.aim) >= -0.01 ? 1 : -1;
          play(e, 'anrf', 0.05, 0.1, T_ + 0.1, T_ + 0.1);
          a.fly = a.thru = a.gho = 1;
          e.inv = Math.max(e.inv, T_ + 0.14);
          Snd.play('dash');
          Snd.play('links');
          yield* glide(e, go, T_, (u, dt, stopped) => ((e.z = Math.sin(Math.PI * Math.min(1, u * 0.86)) * 15 + 0.1), !stopped));
          e.z = e.vz = 0;
          a.fly = a.thru = a.gho = 0;
          e.cast = null;
          play(e, 'anj', 0.1, 0.42);
          e.mv = B3;
          Snd.swing('anchor', 1);
          yield* land(e);
          artHit(e, B3);
          crash(e.x, e.y);
          Snd.play('iron');
          clang(fast.x, fast.y, 14);
          shake(6);
          kick(-Math.PI / 2, 7);
        } else {
          play(e, 'artTow', 0.07, 0.12, 2, 0.2);
          yield 0.06;
          st = Math.max(st, 2);
          Snd.play('links');
          if (!got.length) a.soft = 1; // nobody on it: it can find its own way home
          let k = 0;
          while (st < 3 && e.cast === h) {
            k += yield;
            if (k > 0.2) {
              k = 0;
              Snd.play('links');
              VFX.dust(e.x - ca * 5, e.y - sa * 4, 2, 50);
            }
          }
          if (e.cast === h) e.cast = null;
          if (got.some(hookable)) {
            play(e, 'anj', 0.12, 0.42);
            e.mv = B2;
            Snd.swing('anchor', 1);
            yield* passing(0.1, (u, dt) => got.forEach((v, i) => hookable(v) && onHook(v, e.x + ca * 27 - sa * (i - (got.length - 1) / 2) * 9, e.y + sa * 22 + ca * (i - (got.length - 1) / 2) * 7, dt)));
            yield* land(e);
            artHit(e, B2);
            crash(e.x + ca * 22, e.y + sa * 17);
            Snd.play('iron');
            VFX.add({ k: 'ring', x: e.x + ca * 22, y: e.y + sa * 17, z: 6, r: 44, dur: 0.3, c: m.c });
            kick(-Math.PI / 2, 7);
            shake(4);
          }
        }
      } finally {
        if (e.cast === h) h.home = 1;
      }
      yield 0.1;
      a.soft = 1;
      yield 0.12;
      a.soft = 2;
      yield 0.14;
    },
    *lead(e, m, t, a) {
      const wide = kn(e, 'anchor.b1') ? 18 : 0,
        B1 = blowOf(e, MV.lead1),
        B2 = blowOf(e, wide ? MV.skLead : MV.lead2),
        z = (e.look && e.look.wpn && e.look.wpn.z) || 1,
        LONG = wide ? 3.3 : 2.5,
        last = new Map(),
        rim = () => a.ch + 10.5 * z + 5,
        ring = {
          k: 'do', x: e.x, y: e.y, z: 0, dur: 9, on: 0,
          draw(g, X, Y, u, h) {
            const x = X + e.x - h.x,
              y = Y + e.y - h.y - 24 - e.z,
              r = rim(),
              q = Math.atan2(Math.sin(a.q) / 0.8, Math.cos(a.q));
            // the way it has just come, and its shadow on the ground
            VFX.crescent(g, x, y, r + 5, 0.8, q - 2.5, q, 15, m.c, 0.42 * h.on);
            VFX.crescent(g, x, y, r + 4, 0.8, q - 1.5, q, 8, '#fff', 0.8 * h.on);
            g.globalAlpha = 0.24;
            g.fillStyle = '#100c22';
            g.beginPath();
            g.ellipse(x + Math.cos(a.q) * r, y + 24 + e.z + Math.sin(a.q) * r * 0.8, 7, 3, 0, 0, TAU);
            g.fill();
            g.globalAlpha = 1;
          },
        };
      a.q = e.aim + Math.PI;
      a.ch = 8;
      play(e, 'artLead');
      Snd.play('links');
      VFX.add(ring);
      a.arm = 0.35;
      a.on = (by, v, mv, dir, shot) => {
        if (!shot) return undefined;
        // it has to get past the chain first
        Snd.play('ting');
        VFX.block(e, dir, 0);
        return 'reflect';
      };
      let half = 0;
      try {
        const round = (u, dt) => {
          const s = e.kind === 'player' ? In.move() : null,
            T_ = s ? null : e.mTgt,
            sp = 82,
            w = clamp((u * LONG) / 1.3, 0, 1);
          e.hotT = R.t;
          if (s && s.m > 0.15) {
            moveIn(R.z, e, s.x * sp * dt, s.y * sp * 0.85 * dt, e.mode);
            e.mvA = R.t;
            if (s.m > 0.3) e.aim += clamp(angDiff(e.aim, Math.atan2(s.y, s.x)), -5 * dt, 5 * dt);
          } else if (T_) {
            const q = angTo(e, T_);
            if (dist(e, T_) > rim() - 6) moveIn(R.z, e, Math.cos(q) * sp * dt, Math.sin(q) * sp * 0.85 * dt, e.mode);
            e.mvA = R.t;
          }
          const q0 = a.q,
            dq = dt * lerp(11, 17, Math.min(1, u * 3));
          a.q = q0 + dq;
          a.ch = 8 + (42 + wide) * w * w * (3 - 2 * w);
          ring.on = Math.min(1, u * 5);
          // whoever is at the end of it when it comes past
          const r = rim();
          let n = 0;
          for (const v of foesIn(e, r + 20)) {
            const d = hypot(v.x - e.x, (v.y - e.y) * 1.25);
            if (Math.abs(d - r) > 13 + v.rad * 0.6 || v.z > 50) continue;
            const k = (((Math.atan2((v.y - e.y) * 1.25, v.x - e.x) - Math.atan2(Math.sin(q0) * 1.25, Math.cos(q0))) % TAU) + TAU) % TAU;
            if (k > dq + 0.3 || R.t - (last.get(v) || -9) < 0.2) continue;
            last.set(v, R.t);
            if (strike(e, v, B1, e.x, e.y)) {
              n++;
              clang(v.x, v.y, 4);
              Snd.play('ting');
            }
          }
          if (n && e.kind === 'player') onPlayerHit(B1, n);
          if (often(16, dt)) breakProps(e.x + Math.cos(a.q) * r, e.y + Math.sin(a.q) * r * 0.8, 12);
          if ((half += dq) > Math.PI) {
            half -= Math.PI;
            Snd.swing('anchor', 0);
          }
          return !(u > 0.2 && pressed());
        };
        yield* passing(LONG, round);
        for (const b of ['light', 'heavy', 's1', 's2', 's3']) In.eat(b);
        if (kn(e, 'anchor.b2')) {
          // all of it wound in, and everybody with it
          Snd.play('cable');
          num(e.x, e.y, 50, 'Come here', m.c);
          drawIn(e, e, rim() + 56, 0.42, m.c, 520, 40);
          yield* passing(0.34, (u, dt) => void round(1, dt));
        }
        a.on = null;
        reaim(e, 130);
        play(e, 'an3', 0.17, 0.42);
        e.mv = B2;
        Snd.play('charged');
        yield 0.07;
        ring.dur = 0.001;
        Snd.swing('anchor', 1);
        yield* land(e);
        artHit(e, B2);
        VFX.add({ k: 'ring', x: e.x, y: e.y, z: 6, r: 92 + wide, dur: 0.34, c: m.c });
        VFX.add({ k: 'ring', x: e.x, y: e.y, z: 6, r: 70, dur: 0.28, c: '#fff' });
        VFX.dust(e.x, e.y, 12, 200);
        Snd.play('iron');
        kick(e.aim, 7);
        shake(5);
      } finally {
        ring.dur = 0.001;
        a.on = null;
      }
      a.arm = 0;
      yield 0.2;
      a.soft = 1;
      yield 0.14;
      a.soft = 2;
      yield 0.14;
    },
    *moor(e, m, t, a) {
      const B0 = blowOf(e, MV.moor0),
        B1 = blowOf(e, MV.moor1),
        B2 = blowOf(e, MV.moor2);
      play(e, 'artMoor', 0.32, 0.36);
      yield 0.12;
      yield* stepIn(e, t, 46, 60, 0.12);
      Snd.swing('anchor', 1);
      yield* land(e);
      const s = freeSpot(R.z, e.x + Math.cos(e.aim) * 44, e.y + Math.sin(e.aim) * 37);
      artHit(e, B0, null, s.x, s.y);
      quake(s.x, s.y, 30, m.c, 8);
      clang(s.x, s.y, 14);
      ringFx(s.x, s.y, kn(e, 'anchor.c1') ? 130 : 100, m.c);
      Snd.play('iron');
      Snd.play('big');
      Snd.play('cable');
      kick(Math.PI / 2, 7);
      moorAnchor(e, s.x, s.y, B1, B2, m.c);
      yield 0.18;
      a.soft = 1;
      yield 0.12;
      a.soft = 2;
      yield 0.14;
    },
    *bower(e, m, t, a) {
      const B1 = blowOf(e, MV.bower1),
        B2 = blowOf(e, MV.bower2),
        w = (e.look && e.look.wpn) || {},
        cc = w.cc || '#9aa3b2',
        SC = 8.4,
        q = t && dist(e, t) < 230 ? t : { x: e.x + Math.cos(e.aim) * 92, y: e.y + Math.sin(e.aim) * 72 },
        s = freeSpot(R.z, q.x, q.y),
        air = PUP.mkSlot(),
        deep = PUP.mkSlot(),
        W = RIG.nrm([0.05, 0.02, -1]),
        ringUp = 10.4 * (w.z || 1) * SC,
        S = { on: 1, up: 0, h: 620, st: 0, jolt: 0 };
      let big = null;
      const // our own end of it: straight up out of the hand, and out of sight
        C = {
          k: 'fn', own: e, el: EL.steel, x: e.x, y: e.y, t: 0, dur: 99, fn: () => !!S.on && !e.dead,
          draw(g, X, Y) {
            const H = handAt(e),
              x = X + e.x - C.x + H[0],
              y = Y + e.y - C.y + H[1],
              top = y - S.up;
            drawChain(g, x, y, x + Math.sin(R.t * 40) * S.jolt * 2, Math.max(-24, top), cc, { wave: S.jolt * 2 });
            if (top > -30) PUP.put(g, S.small || (S.small = FIG.hook(PUP.mkSlot(), w, [0, 0.02, 1])), x, top - 10);
          },
          under(g, X, Y) {
            if (!big) return;
            const k = clamp(1 - S.h / 620, 0, 1);
            g.fillStyle = `rgba(10,8,26,${0.12 + 0.36 * k})`;
            g.beginPath();
            g.ellipse(X + s.x - C.x, Y + s.y - C.y, 26 + 40 * k, 12 + 20 * k, 0, 0, TAU);
            g.fill();
          },
        };
      ultOn(e, a, '#141c34', 0.5);
      e.vx = e.vy = 0;
      R.focus = { x: e.x, y: e.y - 40, art: 1 };
      R.zoomT = 0.72;
      try {
        FIG.hook(air, w, W, SC);
        FIG.hook(deep, w, W, SC, 13);
        play(e, 'artUp', 0.36, 0.5, 0.5);
        Snd.play('links');
        yield* land(e);
        Snd.swing('anchor', 1);
        Snd.play('cable');
        Snd.play('whistle');
        VFX.dust(e.x, e.y, 12, 130);
        kick(-Math.PI / 2, 8);
        e.cast = C;
        R.haz.push(C);
        yield* passing(0.42, u => (S.up = 14 + 620 * u * u));
        S.up = 900;
        // there. Two tugs, so that they know
        for (let i = 0; i < 2; i++) {
          play(e, 'artTug', 0.13, 0.16);
          yield* land(e);
          S.jolt = 1;
          Snd.play('links');
          Snd.play('bell');
          kick(-Math.PI / 2, 3);
          yield* passing(0.2, (u, dt) => (S.jolt = 1 - u));
        }
        // nothing. And then a shadow, with somebody standing in it
        R.focus = { x: (e.x + s.x * 2) / 3, y: (e.y + s.y * 2) / 3 - 26, art: 1 };
        big = mkThing({
          what: 'bower', x: s.x, y: s.y, rad: 0, ours: false, hp: 1e9, inv: 1e9,
          draw(g, X, Y) {
            const j = S.jolt * Math.sin(R.t * 60) * 1.6;
            if (S.h > 600) return;
            const y = Y - S.h,
              rx = X + j - W[0] * ringUp;
            if (y - ringUp > -40) drawChain(g, rx, y - ringUp + 4 * SC * 0.2 + (S.st === 1 ? 13 : 0), rx + 3, -30, cc, { sc: SC * 0.8 });
            PUP.put(g, S.st === 1 ? deep : air, X + j, y);
          },
        });
        Snd.play('wind');
        yield* passing(0.3, () => {});
        Snd.play('whistle');
        yield* passing(0.26, u => (S.h = 600 * (1 - u ** 2.2)));
        S.h = 0;
        S.st = 1;
        S.jolt = 1;
        R.impact = 0.12;
        R.impA = null;
        flash(0.7, '#dfe9ff');
        shake(18);
        kick(Math.PI / 2, 14);
        hitstop(0.14);
        Snd.play('iron');
        Snd.play('cannon');
        Snd.play('big');
        Snd.play('gong');
        artHit(e, B1, null, s.x, s.y);
        for (let i = 1; i < 5; i++) ringFx(s.x, s.y, i * 40, i % 2 ? m.c : '#fff');
        quake(s.x, s.y, 74, m.c, 12);
        for (let i = 0; i < 12; i++) {
          const o = (i / 12) * TAU;
          VFX.dust(s.x + Math.cos(o) * 52, s.y + Math.sin(o) * 38, 4, 170);
          if (i % 3 === 0) quake(s.x + Math.cos(o) * 76, s.y + Math.sin(o) * 56, 26, m.c, 3);
        }
        clang(s.x, s.y, 30);
        breakProps(s.x, s.y, 120);
        yield* passing(0.46, u => (S.jolt = 1 - u));
        // it was only stopping for a moment: up it goes again, and nobody has told the people it is standing on
        const L = foesIn({ team: e.team, kind: e.kind, x: s.x, y: s.y, rad: 0 }, 128).slice(0, 14);
        play(e, 'artTug', 0.12, 0.6);
        Snd.play('cable');
        Snd.play('stone');
        S.jolt = 1;
        yield 0.12;
        S.st = 2;
        VFX.dust(s.x, s.y, 16, 190);
        shake(8);
        yield* passing(0.42, (u, dt) => {
          S.h = 170 * u * u;
          S.jolt = 0.5;
          for (const v of L) {
            if (!hookable(v)) continue;
            v.st = 'air';
            v.t = 0;
            v.mv = null;
            v.vx = v.vy = v.vz = 0;
            v.z = Math.max(0.1, S.h * 0.78 * (0.8 + 0.2 * Math.sin(v.id * 7)));
            moveIn(R.z, v, (s.x + Math.cos(v.id * 2.4) * 26 - v.x) * dt * 7, (s.y + Math.sin(v.id * 2.4) * 16 - v.y) * dt * 7, 'swim');
          }
          if (often(60, dt)) part(s.x + rnd.r(-40, 40), s.y + rnd.r(-20, 20), rnd.r(0, S.h), { vz: 60, g: 200, c: '#8d7a5c', l: 0.5, s: 2 });
        });
        // and there it lets go of them
        R.dusk.d = R.dusk.t + 0.3;
        R.impact = 0.1;
        flash(0.4, '#fff');
        hitstop(0.1);
        Snd.play('big');
        Snd.play('clang');
        let n = 0;
        for (const v of L) if (!v.dead && !v.gone && strike(e, v, B2, s.x, s.y)) n++;
        if (n) onPlayerHit(B2, n);
        shake(10);
        for (let i = 1; i < 4; i++) VFX.add({ k: 'ring', x: s.x, y: s.y, z: 120, r: i * 40, dur: 0.36, c: i % 2 ? '#fff' : m.c });
        const two = kn(e, 'anchor.u');
        if (!two) a.soft = 1;
        if (!two) R.zoomT = 0.9;
        yield* passing(0.24, u => (S.h = 170 + 460 * u));
        if (two) yield* itsSister(e, m, s, { air, deep, W, ringUp, cc, SC, S }, blowOf(e, MV.skSister));
        S.on = 0;
        a.soft = 2;
        yield 0.16;
      } finally {
        S.on = 0;
        if (e.cast === C) e.cast = null;
        if (big) big.gone = true;
        for (const x of [air, deep, S.small]) if (x) PUP.drop(x);
        ultOver(e);
      }
    },
  },
  yours: {
    one: X('Round It Comes', 'arc', { an: 'an1', rg: 64, a: 190, w: 0.5, r: 0.36, d: 0.9, st: 70, kb: 110, big: 0 }),
    two: X('And Back', 'arc', { an: 'an2', rg: 68, a: 200, w: 0.34, r: 0.4, d: 0.95, st: 80, kb: 120, big: 0 }),
    four: X('Around the Ankles', 'circle', { an: 'an3', rg: 74, w: 0.5, r: 0.44, d: 1, st: 60, kb: 120, big: 0 }),
    three: X('Let Go', 'line', { an: 'an4', rg: 90, wd: 32, w: 0.58, r: 0.7, d: 1.6, st: 90, kb: 200 }),
    heavy: X('Cast Off', 'line', { an: 'anh', rg: 100, wd: 28, w: 0.66, r: 0.6, d: 0.9, st: 90, kb: 60, mt: [2, 0.26], end: { kb: -260 } }),
    dash: X('Trip Line', 'arc', { an: 'and', rg: 72, a: 200, w: 0.4, r: 0.5, d: 0.9, st: 120, kb: 30, lift: 150 }),
    flurry: X('Short Stay', 'arc', { an: 'ane', rg: 84, a: 210, w: 0.56, r: 0.56, d: 1.1, st: 60, kb: -230 }),
    rise: X('Weigh Anchor', 'arc', { an: 'rise', rg: 46, a: 160, w: 0.4, r: 0.5, d: 1, kb: 30, lift: 210, big: 0 }),
    drop: X('Let Fall', 'leap', { an: 'plunge', rg: 190, rad: 48, w: 0.44, r: 0.66, hi: 100, ld: 0.56, d: 1.5 }),
    run: X('Kedge', 'charge', { an: 'anr', w: 0.5, r: 0.6, dur: 0.28, sp: 460, d: 1.35, kb: 190 }),
    cross: X('Deadweight', 'circle', { an: 'ang', off: 56, rg: 54, w: 0.8, r: 0.8, d: 1.7, st: 90, kb: 230 }),
  },
  weapons: {
    killick: W_('Killick', 'anchor', 1, 1, 1, 1, { v: 'killick', c: '#8f929c', g: '#d8c9a0', h: '#7a5636', cc: '#8d95a4' }, null, 'A stone, some sticks and forty feet of chain. It has held boats. It will hold people.'),
    grapnel: W_('Grapnel', 'anchor', 2, 1.16, 1.06, 1, { v: 'claw', c: '#7d8798', g: '#d8a94a', cc: '#9aa3b2' }, 'bleed', 'Four hooks, so that it does not matter which way it lands. It matters to whoever it lands on.'),
    kedge: W_('The Long Kedge', 'anchor', 3, 1.3, 1, 1.05, { c: '#8f9bb0', g: '#e0b04c', h: '#7a4a2c', cc: '#a9b2c2' }, 'guardbreak', 'For pulling a ship off a sandbank by hand. People are lighter.'),
    bower: W_('The Lost Bower', 'anchor', 4, 1.5, 0.98, 1.06, { z: 1.08, c: '#4f7f86', g: '#d9cfa8', h: '#3f5a5c', cc: '#7fa39c', co: '#e8644e' }, 'tide', 'Two hundred years at the bottom, and it came up with friends.'),
    holdfast: W_('Holdfast', 'anchor', 5, 1.8, 1, 1.1, { z: 1.16, c: '#2c2a3c', g: '#e9b44a', h: '#1c1a28', cc: '#58546c', bd: '#e9b44a', tip: '#ff5a3c' }, 'giant', 'The ship it belonged to is still exactly where it was left. Nobody has found out where that is.'),
  },
});
Object.assign(ICONS, {
  ahaul: ['M21.6 12H9.4', '#M10.6 7.4 3 12l7.6 4.6z', 'M20.6 5.6c-3.4 0-5.6 2.6-5.6 6.4s2.2 6.4 5.6 6.4', '#M22.6 3.6l-.6 4.4-3.4-2.6z', '#M22.6 20.4l-.6-4.4-3.4 2.6z'],
  alead: ['M12 3.2a8.8 8.8 0 1 0 8.6 7', 'M12 12l7-5.4', '#M12 10a2 2 0 1 0 0 4 2 2 0 1 0 0-4', '#M20 2.4a3 3 0 1 0 0 6 3 3 0 1 0 0-6'],
  ahold: ['M12 6.4v11M8.4 9.4h7.2M5.8 13.4c.6 3 3 4.6 6.2 4.6s5.6-1.6 6.2-4.6', '#M12 2.4a2.1 2.1 0 1 0 0 4.2 2.1 2.1 0 1 0 0-4.2', 'M1.6 21.4c2.4-1 5-1.4 10.4-1.4s8 .4 10.4 1.4', 'M2.4 6l3 2M21.6 6l-3 2'],
  abower: ['M12 1.4v4M6 1.4v3M18 1.4v3', '#M10.6 6h2.8v11.4h-2.8z', '#M7.4 8.6h9.2v2.2H7.4z', '#M2.6 12.6l4.6 1.8-1.6 1c1.4 2.6 3.6 3.8 6.4 3.8s5-1.2 6.4-3.8l-1.6-1 4.6-1.8c-.4 6-4.4 9.8-9.4 9.8S3 18.6 2.6 12.6z'],
});
