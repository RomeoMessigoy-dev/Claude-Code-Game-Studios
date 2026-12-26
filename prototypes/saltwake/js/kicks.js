/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake ironshod: a way of fighting that is all boots. Never quite standing still, one jump more than anybody else, and heads
   are as good as stairs. Poses are written as in anims.js, moves as in data.js, techniques as in arts.js. */
'use strict';
const KICKS = {
  /* ---------- the string ---------- */
  /* low, across the shins, with the hands thrown the other way */
  fk1: at4([
    [1, { r: [-0.6, -0.6, -3.6], t: [12, -4, 22], y: 32, h: [0, 0], R: [104, 2, 0.86], L: [-22, 28, 0.58], a: [-2.6, 7.4, 2.4, 34], b: [1.4, -2.4, 0, 0] }],
    [2, { r: [0.4, -0.6, -3.4], t: [-6, -12, 34], y: -24, h: [0, 8], R: [128, 4, 0.92], L: [-6, 36, 0.54], a: [12, 1.4, 3, 0], b: [1.4, -2.4, 0, 0] }],
    [3, { r: [0.6, -0.2, -2.8], t: [4, -6, 40], y: -56, h: [0, 4], R: [136, -8, 0.9], L: [-20, 24, 0.6], a: [7.4, -6.8, 2.6, 14], b: [1.4, -2.4, 0, 0] }],
  ]),
  /* the other leg round, at the height of the ribs */
  fk2: at4([
    [1, { r: [1.6, 0, -1.6], t: [8, 4, -30], y: -36, h: [0, 0], R: [-8, 32, 0.56], L: [-118, 4, 0.86], a: [2.8, 0.8, 0, 0], b: [-1.8, -6.2, 6.6, 54] }],
    [2, { r: [2.4, 0.8, -0.3], t: [-14, 18, -26], y: 46, h: [0, 6], R: [2, 36, 0.54], L: [-136, -12, 0.94], a: [2.8, 0.8, 0, 8], b: [15.2, -0.6, 12.6, 52], ex: 1 }],
    [3, { r: [2.2, 0.4, -0.7], t: [-4, 8, -42], y: 76, h: [0, 4], R: [20, 24, 0.6], L: [-142, -16, 0.92], a: [2.8, 0.8, 0, 0], b: [8.6, 8, 9.4, 40] }],
  ]),
  /* on with the turn: the back, and out of the back a heel */
  fk3: at4([
    [1, { r: [0.6, 0, -2.8], t: [14, 0, 26], y: 16, h: [46, 0], R: [44, 8, 0.6], L: [-50, 8, 0.6], a: [-1.6, 3.4, 3.4, 50], b: [1.4, -1.6, 0, 10], sp: 96 }],
    [1.5, { r: [0.4, 0, -1], t: [4, -12, 8], y: 0, h: [76, 4], R: [62, -10, 0.7], L: [-72, 12, 0.84], a: [0.6, 7.4, 8, 24], b: [0.6, -1.2, 0, 24], sp: 196 }],
    [2, { r: [0, -0.4, -0.2], t: [0, -34, 0], y: 0, h: [84, 6], R: [72, -26, 0.94], L: [-92, 18, 0.96], a: [0, 13, 13, 0], b: [0.4, -0.8, 0, 26], sp: 270, ex: 1 }],
    [3, { r: [0, -0.2, -1.2], t: [8, -14, -8], y: 0, h: [28, 4], R: [84, -20, 0.88], L: [-72, 12, 0.84], a: [-3.4, 9, 5.6, 34], b: [1, -1.4, 0, 14], sp: 344 }],
    [4, { sp: 360 }],
  ]),
  /* both feet off the ground, one after the other, under the chin */
  fk4: at4(
    [
      [1, { r: [-0.4, 0, -5.6], t: [28, 0, 0], y: 0, h: [0, -12], R: [40, -44, 0.92], L: [-40, -44, 0.92], a: [-3.4, 1.8, 0, 42], b: [1.8, -1.8, 0, 20] }],
      [1.6, { r: [0, 0, 0], t: [2, 0, 12], y: -10, h: [0, 0], R: [44, 46, 0.92], L: [-64, 16, 0.84], a: [-1.4, 1.6, 4, 62], b: [7, -1.2, 8, 20], al: 3.6, ex: 1 }],
      [2, { r: [0, 0, 0.4], t: [-22, 0, 14], y: 14, h: [0, 14], R: [66, 14, 0.94], L: [-104, 6, 0.94], a: [0.4, 1.6, 5.4, 52], b: [14.4, -0.8, 11.6, 10], al: 6.4, ex: 1 }],
      [2.5, { r: [0.4, 0, 0.6], t: [-36, 0, -10], y: -14, h: [0, 24], R: [112, 4, 0.94], L: [-64, 20, 0.92], a: [13.4, 0.8, 18, 16], b: [3, -1.4, 5, 50], al: 8.6, ex: 1 }],
      [3, { r: [0.6, 0, 0], t: [-16, 0, -10], y: -16, h: [0, 10], R: [112, 2, 0.92], L: [-64, 18, 0.92], a: [11.4, 0.9, 10, 16], b: [0, -1.4, 4, 50], al: 5, ex: 1 }],
      [3.4, { r: [0.8, 0, -4.8], t: [28, 0, -6], y: -8, h: [0, -8], R: [74, -30, 0.84], L: [-64, -30, 0.84], a: [4.6, 1.6, 0, 0], b: [-2.6, -1.8, 0, 42] }],
    ],
    { cyc: 2 },
  ),

  /* ---------- heavy, and out of a dodge ---------- */
  /* straight up beside the ear, and down through the floor */
  fkh: at4([
    [0.5, { r: [-0.4, 0, -3.6], t: [20, 0, -18], y: -18, h: [0, -8], R: [122, -18, 0.92], L: [-22, 8, 0.62], a: [-3.6, 1.9, 0, 46], b: [1.2, -1.7, 0, 0] }],
    [1, { r: [0.2, 0, 0.2], t: [-24, 0, -14], y: -10, h: [0, 16], R: [120, 22, 0.98], L: [-74, 22, 0.94], a: [6.2, 1.3, 22.8, -14], b: [0.8, -1.2, 0, 16], ex: 1 }],
    [2, { r: [4.4, 0, -4.2], t: [30, 0, 10], y: 6, h: [0, -16], R: [132, 12, 0.98], L: [-44, 18, 0.84], a: [13.6, 1.2, 0.3, -16], b: [-2.8, -1.8, 0, 56], ex: 1 }],
    [3, { r: [4.8, 0, -5.2], t: [38, 0, 12], y: 6, h: [0, -20], R: [130, 2, 0.96], L: [-54, 0, 0.84], a: [13.6, 1.2, 0, 0], b: [-3, -1.9, 0, 60], ex: 1 }],
  ]),
  /* hands on the ground, back to them, and both heels */
  fkd: at4([
    [1, { r: [0, 0, -5.4], t: [58, 0, 0], y: 0, h: [0, 20], R: [10, 6, 0.96], L: [-10, 6, 0.96], a: [1.6, 1.6, 0, 26], b: [0.2, -1.6, 0, 34], sp: 172, fl: 14 }],
    [2, { r: [0, 0, 0], t: [50, 0, 0], y: 0, h: [0, 34], R: [8, 20, 1], L: [-8, 20, 1], a: [-10.6, 1.3, 7, 50], b: [-10.6, -1.3, 5.8, 50], sp: 180, fl: 62, al: 0.6, ex: 1 }],
    [2.6, { r: [0, 0, 0], t: [44, 0, 0], y: 0, h: [0, 34], R: [8, 26, 1], L: [-8, 26, 1], a: [-9.6, 1.4, 5, 54], b: [-9.8, -1.4, 3.6, 54], sp: 180, fl: 84, al: 2.6, ex: 1 }],
    [3.3, { r: [0, 0, -4], t: [48, 0, 0], y: 0, h: [0, 10], R: [14, 0, 0.94], L: [-14, 0, 0.94], a: [-3.6, 1.8, 1, 40], b: [-1, -1.8, 0.6, 30], sp: 214, fl: 22 }],
    [4, { sp: 360 }],
  ]),
  /* side on, flat in the air behind one boot */
  fkr: at4([
    [1, { r: [0, 0, -1.4], t: [20, 0, 10], y: 10, h: [0, -6], R: [70, 10, 0.8], L: [-60, 20, 0.8], a: [2, 1.4, 5, 30], b: [-2.4, -1.6, 2, 60] }],
    [2, { r: [0, 0, 0.6], t: [-26, 22, 20], y: 66, h: [-46, 10], R: [146, -2, 0.94], L: [-34, 28, 0.6], a: [1.6, 2, 6.4, 40], b: [14.6, -0.4, 13.2, 0], ex: 1 }],
    [3, { r: [0, 0, 0.4], t: [-26, 22, 20], y: 66, h: [-46, 10], R: [148, -4, 0.94], L: [-34, 26, 0.6], a: [1.4, 2, 6.2, 42], b: [14.6, -0.4, 13, 0], ex: 1 }],
  ]),

  /* the same, for as long as it lasts: what it looks like from in front of the boot */
  flyer: {
    d: 0.5,
    loop: 1,
    k: [
      [0, { r: [0, 0, 0.6], t: [-26, 22, 20], y: 66, h: [-46, 10], R: [146, -2, 0.94], L: [-34, 28, 0.6], a: [1.6, 2, 6.4, 40], b: [14.6, -0.4, 13.2, 0], al: 9, ex: 1 }],
      [0.5, { r: [0, 0, 0.6], t: [-24, 24, 24], y: 68, h: [-48, 10], R: [152, 4, 0.94], L: [-38, 34, 0.6], a: [1.2, 2, 5.8, 44], b: [14.8, -0.4, 13.4, 0], al: 10.5, ex: 1 }],
    ],
  },

  /* ---------- the two endings ---------- */
  /* on the hands, and the legs go round like the arms of a mill */
  fke: at4(
    [
      [0.7, { r: [0.4, 0, -5.6], t: [52, 0, -14], y: 0, h: [0, 10], R: [16, 8, 1], L: [-24, 4, 0.9], a: [-3.4, 2.4, 0, 46], b: [2.6, -2.2, 0, 10], sp: 0 }],
      [1, { r: [0, 0, -1], t: [34, 0, 0], y: 0, h: [0, 20], R: [10, 62, 1], L: [-10, 62, 1], a: [-6.6, 2, 4, 50], b: [-1, -2, 1.4, 40], fl: 62, sp: -20 }],
      [1.5, { r: [0, 0, 0], t: [6, 0, 0], y: 0, h: [0, -30], R: [7, 88, 1], L: [-7, 88, 1], a: [3, 1.6, 8, 40], b: [-9, -1.6, 7, 40], fl: 150, al: 4, sp: -80, ex: 1 }],
      [2, { r: [0, 0, 0], t: [0, 0, 0], y: 0, h: [0, -36], R: [6, 88, 1], L: [-6, 88, 1], a: [12.2, 1.6, 9.8, 58], b: [-12.2, -1.6, 9.8, 58], fl: 180, al: 5.2, sp: -180, ex: 1 }],
      [3, { r: [0, 0, 0], t: [0, 0, 0], y: 0, h: [0, -36], R: [6, 88, 1], L: [-6, 88, 1], a: [12.2, 1.6, 9.8, 58], b: [-12.2, -1.6, 9.8, 58], fl: 180, al: 5.2, sp: -540, ex: 1 }],
      [3.4, { r: [0, 0, 0], t: [10, 0, 0], y: 0, h: [0, -10], R: [12, 84, 1], L: [-12, 84, 1], a: [6, 1.8, 6, 30], b: [1, -1.8, 5, 30], fl: 262, al: 4.6, sp: -680 }],
      [3.72, { r: [0.6, 0, -5], t: [32, 0, 0], y: 0, h: [0, -10], R: [50, 0, 0.9], L: [-50, 0, 0.9], a: [2.2, 1.8, 0.4, 6], b: [-1.6, -1.8, 0, 30], fl: 352, al: 0.4, sp: -720 }],
      [4, { fl: 360, sp: -720 }],
    ],
    { cyc: 2.5 },
  ),
  /* round and round and up, one leg straight out */
  fkg: at4(
    [
      [1, { r: [0, 0, -6], t: [26, 0, 40], y: 34, h: [0, -10], R: [110, -20, 0.9], L: [-20, -20, 0.7], a: [-2.8, 3.6, 0, 40], b: [2, -1.8, 0, 0], sp: 30 }],
      [2, { r: [0, 0, 0.6], t: [-8, -14, 0], y: 0, h: [10, 4], R: [60, 40, 0.9], L: [-80, 34, 0.96], a: [3.4, 13, 12.6, 40], b: [0.6, -1.2, 5, 66], sp: -120, ex: 1 }],
      [3, { r: [0, 0, 0.6], t: [-8, -14, 0], y: 0, h: [10, 4], R: [60, 40, 0.9], L: [-80, 34, 0.96], a: [3.4, 13, 12.6, 40], b: [0.6, -1.2, 5, 66], sp: -480, ex: 1 }],
      [3.5, { r: [0, 0, 0.6], t: [4, 0, 0], y: 0, h: [0, 8], R: [70, 60, 0.96], L: [-70, 60, 0.96], a: [1, 2.4, 5, 50], b: [2, -1.6, 6, 40], sp: -660 }],
      [4, { sp: -720 }],
    ],
    { cyc: 1.34 },
  ),

  /* ---------- in the air ---------- */
  fka: at4([
    [1, { r: [0, 0, 1], t: [8, 0, 22], y: 32, R: [112, 10, 0.88], L: [-28, 22, 0.6], a: [-3, 5.6, 5.4, 44], b: [1, -1.4, 5, 44] }],
    [2, { r: [0, 0, 1], t: [-22, -14, 20], y: -30, h: [0, 10], R: [130, 0, 0.94], L: [-14, 26, 0.6], a: [14.6, 0.6, 12.8, 46], b: [-1.4, -1.6, 4.6, 64], ex: 1 }],
    [3, { r: [0, 0, 1], t: [-10, -8, 30], y: -64, h: [0, 8], R: [136, -6, 0.94], L: [-20, 20, 0.6], a: [8, -8, 10, 40], b: [-1, -1.4, 5, 60] }],
  ]),
  fkb: at4([
    [1, { r: [0, 0, 1], t: [10, 0, 20], y: 0, h: [50, 0], R: [44, 0, 0.6], L: [-50, 0, 0.6], a: [1, 3, 7, 40], b: [1, -1.4, 6, 50], sp: 110 }],
    [2, { r: [0, 0, 1], t: [0, -36, 0], y: 0, h: [84, 4], R: [74, -20, 0.94], L: [-92, 22, 0.96], a: [0, 13.6, 13.6, 0], b: [0.8, -0.6, 5.4, 60], sp: 270, ex: 1 }],
    [3, { r: [0, 0, 1], t: [4, -20, 0], y: 0, h: [40, 4], R: [84, -10, 0.9], L: [-80, 20, 0.9], a: [-4, 10, 9, 20], b: [1, -1, 5.6, 56], sp: 336 }],
    [4, { sp: 360 }],
  ]),
  /* one up and one down, and then the other way about */
  fkc: at4(
    [
      [1, { r: [0, 0, 1], t: [-4, 0, -10], y: -10, h: [0, 10], R: [80, 30, 0.9], L: [-90, 10, 0.9], a: [-3, 1.6, 5, 50], b: [4, -1.4, 8, 20] }],
      [2, { r: [0, 0, 1], t: [-30, 0, 12], y: 12, h: [0, 20], R: [70, 20, 0.94], L: [-110, 10, 0.94], a: [-3.4, 1.4, 3.4, 60], b: [13.6, -0.6, 15.4, 10], ex: 1 }],
      [2.5, { r: [0, 0, 1], t: [-34, 0, -12], y: -12, h: [0, 22], R: [112, 6, 0.94], L: [-70, 20, 0.94], a: [13.6, 0.6, 16.4, 10], b: [-3.4, -1.4, 3.4, 60], ex: 1 }],
      [3, { r: [0, 0, 1], t: [-20, 0, -10], y: -10, h: [0, 14], R: [112, 4, 0.92], L: [-70, 18, 0.92], a: [11, 0.8, 11, 10], b: [-1, -1.4, 5, 50], ex: 1 }],
    ],
    { cyc: 2 },
  ),

  /* ---------- what every style has, this one's way ---------- */
  /* backwards over the head, and the foot goes up on the way */
  fks: at4([
    [1, { r: [-0.6, 0, -6.8], t: [34, 0, 0], y: 0, h: [0, -20], R: [130, -30, 0.94], L: [-130, -30, 0.94], a: [-2.4, 1.8, 0, 40], b: [1.8, -1.8, 0, 14] }],
    [1.6, { r: [0.4, 0, 0.6], t: [-20, 0, 0], y: 0, h: [0, 10], R: [40, 70, 1], L: [-40, 70, 1], a: [9.4, 1.2, 5, 10], b: [-0.6, -1.6, 2, 60], al: 2, fl: -16, ex: 1 }],
    [2, { r: [0.6, 0, 0.6], t: [-26, 0, 0], y: 0, h: [0, 24], R: [30, 80, 1], L: [-30, 80, 1], a: [13.6, 1, 12.6, 30], b: [2.6, -1.4, 4.4, 50], al: 4, fl: -52, ex: 1 }],
    [2.5, { r: [0, 0, 0], t: [-10, 0, 0], y: 0, h: [0, 20], R: [30, 70, 1], L: [-30, 70, 1], a: [12.4, 1.2, 10, 40], b: [5, -1.4, 6, 40], al: 4, fl: -150, ex: 1 }],
    [3, { r: [0, 0, 0], t: [26, 0, 0], y: 0, h: [0, 16], R: [40, 0, 0.7], L: [-40, 0, 0.7], a: [5, 1.6, 7, 30], b: [4, -1.6, 7, 30], al: 3, fl: -236 }],
    [4, { fl: -360 }],
  ]),
  /* a breath at the top, and then straight down like an auger */
  fkp: at4([
    [1, { r: [0, 0, 0.6], t: [18, 0, 0], y: 0, h: [0, 30], R: [44, 66, 0.96], L: [-44, 66, 0.96], a: [3.4, 1.4, 8, 10], b: [2.6, -1.4, 7.4, 10] }],
    [1.24, { r: [0, 0, 0.6], t: [2, 0, 0], y: 0, h: [0, 20], R: [24, 84, 1], L: [-24, 84, 1], a: [0.6, 0.9, 0.4, 14], b: [-0.4, -0.9, 2, 20], sp: 150 }],
    [1.55, { r: [0, 0, 0.8], t: [0, 0, 0], y: 0, h: [0, 24], R: [20, 86, 1], L: [-20, 86, 1], a: [0.5, 0.8, -0.4, 24], b: [-0.2, -0.8, 0.2, 24], sp: 540, ex: 1 }],
    [1.96, { r: [0, 0, 0.8], t: [0, 0, 0], y: 0, h: [0, 24], R: [20, 86, 1], L: [-20, 86, 1], a: [0.5, 0.8, -0.4, 24], b: [-0.2, -0.8, 0.2, 24], sp: 720, ex: 1 }],
    [2, { r: [0, 0, -7.4], t: [36, 0, 0], y: 0, h: [0, 6], R: [80, -14, 1], L: [-80, -14, 1], a: [3.8, 2.6, 0, 0], b: [-2.8, -2.4, 0, 52], sp: 720, ex: 1 }],
    [3, { r: [0, 0, -7.8], t: [40, 0, 0], y: 0, h: [0, 6], R: [84, -20, 1], L: [-84, -20, 1], a: [3.8, 2.6, 0, 0], b: [-2.8, -2.4, 0, 54], sp: 720, ex: 1 }],
    [4, { sp: 720 }],
  ]),
  /* their weapon goes out with one foot, and the other goes in where it was */
  fkk: at4(
    [
      [1, { r: [0.4, 0, -1.4], t: [6, 0, 20], y: 10, h: [0, 0], R: [90, 10, 0.86], L: [-30, 24, 0.6], a: [2, -3, 7, 30], b: [0.8, -1.4, 0, 0] }],
      [2, { r: [0.8, 0, -0.4], t: [-12, -6, -6], y: 10, h: [0, 6], R: [110, 6, 0.94], L: [-50, 20, 0.8], a: [12.4, 1.8, 13, 0], b: [0.8, -1.4, 0, 10], ex: 1 }],
      [2.26, { r: [2.4, 0, -1.6], t: [6, 0, 10], y: 40, h: [-20, 0], R: [90, 0, 0.8], L: [-30, 20, 0.6], a: [4, 2.4, 0, 0], b: [1, -2, 7, 30] }],
      [2.5, { r: [3.4, 0.4, -0.6], t: [-6, 32, 10], y: 74, h: [-60, 4], R: [110, -20, 0.94], L: [-60, 14, 0.8], a: [2.8, 1, 0, 4], b: [16.6, -0.4, 12.4, 0], ex: 1 }],
      [3, { r: [3.2, 0.4, -0.8], t: [-4, 30, 10], y: 74, h: [-60, 4], R: [110, -20, 0.94], L: [-60, 14, 0.8], a: [2.8, 1, 0, 0], b: [15.8, -0.4, 11.4, 0], ex: 1 }],
    ],
    { cyc: 2 },
  ),
  /* up sideways, click, and a bow for whoever is left */
  winW: { d: 2.4, k: [
    [0, { r: [0, 0, 0], t: [2, 0, 0], R: [60, -50, 0.9], L: [-60, -50, 0.9] }],
    [0.09, { r: [0, 1, -5], t: [18, 6, 0], h: [0, -6], R: [80, -30, 0.9], L: [-60, -40, 0.9], a: [0.4, 2.4, 0, 10], b: [0.2, -2.2, 0, 10] }, 1],
    [0.18, { r: [0, 0, 0.6], t: [0, -16, 0], h: [0, 8], R: [70, 40, 1], L: [-80, 60, 1], a: [0.6, 7, 4.6, 30], b: [0.4, 1.6, 3, 40], al: 8, ex: 4 }, 2],
    [0.225, { r: [0, 0, 0.6], t: [0, -20, 0], h: [0, 8], R: [70, 50, 1], L: [-80, 70, 1], a: [0.6, 6, 5.4, 30], b: [0.4, 4.4, 5.2, 30], al: 9.4, ex: 4 }],
    [0.32, { r: [0, 0, -4], t: [16, 0, 0], h: [0, 0], R: [84, -10, 0.94], L: [-84, -10, 0.94], a: [0.6, 2.6, 0, 0], b: [0.4, -2.6, 0, 0], ex: 4 }, 1],
    [0.44, { r: [0, 0, 0.4], t: [0, 0, 0], h: [0, 0], R: [90, 10, 0.98], L: [-90, 10, 0.98], a: [0.8, 2, 0, 0], b: [-0.6, -2, 0, 0], ex: 4 }],
    [0.6, { r: [-1.4, 0, -2.6], t: [46, 0, -10], y: -6, h: [0, 16], R: [-24, -34, 0.6], L: [-92, -34, 0.98], a: [5, 1.6, 0, -14], b: [-2, -1.8, 0, 0], ex: 3 }, 1],
    [0.74, { r: [-1.4, 0, -2.8], t: [48, 0, -10], y: -6, h: [0, 18], R: [-24, -34, 0.6], L: [-94, -30, 0.98], a: [5, 1.6, 0, -14], b: [-2, -1.8, 0, 0], ex: 3 }],
    [0.9, { r: [0, 0, 0.4], t: [-4, 0, 0], h: [0, -6], R: [58, -66, 0.6], L: [-58, -66, 0.6], a: [0.4, 2.2, 0, 0], b: [-0.2, -2.2, 0, 0], ex: 4 }, 1],
    [1, { r: [0, 0, 0.4], t: [-4, 0, 0], h: [0, -6], R: [58, -66, 0.6], L: [-58, -66, 0.6], a: [0.4, 2.2, 0, 0], b: [-0.2, -2.2, 0, 0], ex: 4 }],
  ] },

  /* ---------- the finisher: keeping somebody up like a ball ---------- */
  fkn: at4([
    [1, { r: [0, 0, -3], t: [18, 0, 0], h: [0, -6], R: [24, 30, 0.86], L: [-24, 30, 0.86], a: [-3.6, 1.8, 0, 40], b: [1.4, -1.6, 0, 0] }],
    [2, { r: [2.8, 0, 1], t: [-8, 0, 0], h: [0, 0], R: [40, -40, 0.7], L: [-40, -40, 0.7], a: [2.6, 1.2, 10.4, 70], b: [1, -1.2, 0, 30], ex: 1 }],
    [3, { r: [1.8, 0, 0.4], t: [0, 0, 0], h: [0, -20], R: [70, -10, 0.86], L: [-70, -10, 0.86], a: [3.6, 1.4, 7, 50], b: [1, -1.2, 0, 14] }],
  ]),
  fkj: at4([
    [1, { r: [0, -0.6, -1.4], t: [4, 0, 0], h: [0, -26], R: [84, 0, 0.94], L: [-84, 0, 0.94], a: [-1, 2, 0, 30], b: [0.4, -1, 0, 0] }],
    [2, { r: [0, -0.8, -0.4], t: [-8, -6, 0], h: [0, -34], R: [88, 16, 0.98], L: [-88, 10, 0.98], a: [9.6, 1, 7.4, -16], b: [0.4, -1, 0, 10], ex: 4 }],
    [3, { r: [0, -0.8, -0.8], t: [-4, -4, 0], h: [0, -38], R: [88, 10, 0.98], L: [-88, 6, 0.98], a: [5, 1.4, 3, 0], b: [0.4, -1, 0, 0], ex: 4 }],
  ]),
  fkjl: at4([
    [1, { r: [0, 0.6, -1.4], t: [4, 0, 0], h: [0, -26], R: [84, 0, 0.94], L: [-84, 0, 0.94], a: [0.4, 1, 0, 0], b: [-1, -2, 0, 30] }],
    [2, { r: [0, 0.8, -0.4], t: [-8, 6, 0], h: [0, -34], R: [88, 10, 0.98], L: [-88, 16, 0.98], a: [0.4, 1, 0, 10], b: [9.6, -1, 7.4, -16], ex: 4 }],
    [3, { r: [0, 0.8, -0.8], t: [-4, 4, 0], h: [0, -38], R: [88, 6, 0.98], L: [-88, 10, 0.98], a: [0.4, 1, 0, 0], b: [5, -1.4, 3, 0], ex: 4 }],
  ]),
  /* and away: flat on the air, and the whole leg through it */
  fkv: at4([
    [1, { r: [0, 0, -3], t: [18, -6, 30], y: 30, h: [0, -20], R: [120, 10, 0.94], L: [-30, 40, 0.9], a: [-3, 4.4, 2, 40], b: [1.6, -1.8, 0, 20] }],
    [2, { r: [0, 0, 0.6], t: [-10, -30, 24], y: -26, h: [0, 0], R: [128, 10, 0.98], L: [-60, 20, 0.94], a: [14, 1, 14.6, 40], b: [-3, -1.8, 5, 60], al: 7, ro: -30, ex: 1 }],
    [2.6, { r: [0, 0, 0.6], t: [-6, -24, 30], y: -70, h: [0, 0], R: [134, 0, 0.98], L: [-60, 20, 0.94], a: [8, -9, 13, 40], b: [-2, -1.8, 5, 60], al: 6, ro: -20, ex: 1 }],
    [3, { r: [0.4, 0, -5], t: [30, 0, 20], y: -40, h: [0, -10], R: [110, -20, 0.94], L: [-60, -20, 0.94], a: [4, -1, 0, 0], b: [-3, -2.4, 0, 46], ex: 1 }],
  ]),

  /* ---------- techniques ---------- */
  /* hand over hand, foot over foot, side on */
  artCart: at4(
    [
      [1, { r: [0, -1.4, -4], t: [6, -20, 0], y: 0, h: [-50, 0], R: [80, 70, 0.96], L: [-80, 30, 1], a: [0, 4, 0, 30], b: [0, -5, 0, 0], sp: 84 }],
      [2, { r: [0, 0, -0.4], t: [0, 0, 0], y: 0, h: [0, -6], R: [90, 62, 1], L: [-90, 62, 1], a: [0, 8, 3, 30], b: [0, -8, 3, 30], sp: 90, al: -1, ro: -30, ex: 1 }],
      [2.25, { r: [0, 0, 0], t: [0, 0, 0], y: 0, h: [0, -10], R: [80, 70, 1], L: [-80, 70, 1], a: [0, 8.4, 4, 40], b: [0, -8.4, 4, 40], sp: 90, al: 1, ro: -120, ex: 1 }],
      [2.5, { r: [0, 0, 0], t: [0, 0, 0], y: 0, h: [0, -20], R: [70, 78, 1], L: [-70, 78, 1], a: [0, 8.8, 5, 50], b: [0, -8.8, 5, 50], sp: 90, al: 4, ro: -210, ex: 1 }],
      [2.75, { r: [0, 0, 0], t: [0, 0, 0], y: 0, h: [0, -10], R: [80, 70, 1], L: [-80, 70, 1], a: [0, 8.4, 4, 40], b: [0, -8.4, 4, 40], sp: 90, al: 1, ro: -300, ex: 1 }],
      [3, { r: [0, 0, -0.4], t: [0, 0, 0], y: 0, h: [0, -6], R: [90, 62, 1], L: [-90, 62, 1], a: [0, 8, 3, 30], b: [0, -8, 3, 30], sp: 90, al: -1, ro: -390, ex: 1 }],
      [4, { ro: -360 }],
    ],
    { cyc: 1 },
  ),
  /* one foot on nothing, the other in their ribs; and the next step is the other way about */
  artStepR: at4([
    [1, { r: [-0.4, 0, -2.4], t: [14, 0, -20], y: -14, h: [0, -14], R: [120, 0, 0.9], L: [-26, 30, 0.7], a: [1, 1.4, 7, 40], b: [-2.4, -1.4, 0, 40] }],
    [2, { r: [0.6, 0, 1.4], t: [-26, 0, 14], y: 10, h: [0, 0], R: [130, 6, 0.96], L: [-40, 50, 0.96], a: [13, 0.8, 17, 24], b: [-0.6, -1.2, 0, 62], ex: 1 }],
    [3, { r: [0.4, 0, 1], t: [-16, 0, 10], y: 8, h: [0, -8], R: [124, 10, 0.94], L: [-44, 44, 0.94], a: [10, 1, 11, 20], b: [0.6, -1.2, 2, 50], ex: 1 }],
  ]),
  artStepL: at4([
    [1, { r: [-0.4, 0, -2.4], t: [14, 0, 20], y: 14, h: [0, -14], R: [26, 30, 0.7], L: [-120, 0, 0.9], a: [-2.4, 1.4, 0, 40], b: [1, -1.4, 7, 40] }],
    [2, { r: [0.6, 0, 1.4], t: [-26, 0, -14], y: -10, h: [0, 0], R: [40, 50, 0.96], L: [-130, 6, 0.96], a: [-0.6, 1.2, 0, 62], b: [13, -0.8, 17, 24], ex: 1 }],
    [3, { r: [0.4, 0, 1], t: [-16, 0, -10], y: -8, h: [0, -8], R: [44, 44, 0.94], L: [-124, 10, 0.94], a: [0.6, 1.2, 2, 50], b: [10, -1, 11, 20], ex: 1 }],
  ]),
};
/** Three places to stand, and never for long: side by side, one foot back, side by side, the other foot back. The arm on the side of the
 *  foot that is behind covers the face. */
const KSTEP = [
  { r: [0.2, 0, -3.4], t: [20, 0, 0], y: 0, h: [0, -6], R: [24, 4, 0.64], L: [-24, 4, 0.64], a: [0.6, 4, 0, 0], b: [0.6, -4, 0, 0] },
  { r: [-0.8, -1.2, -3.2], t: [20, -4, -30], y: 26, h: [0, -6], R: [-10, 38, 0.54], L: [-128, -8, 0.88], a: [-6.4, 1, 0, 40], b: [0.6, -4, 0, 0] },
  { r: [-0.8, 1.2, -3.2], t: [20, 4, 30], y: -26, h: [0, -6], R: [128, -8, 0.88], L: [10, 38, 0.54], a: [0.6, 4, 0, 0], b: [-6.4, -1, 0, 40] },
].map(o => pose3(REST, o));
function kicksReady(p, t, id) {
  const q = ((t / 1.5 + id * 0.37) % 1) * 4,
    i = q | 0,
    k = clamp((q - i) / 0.76, 0, 1),
    u = k * k * (3 - 2 * k),
    f = i < 2 ? 1 : 2,
    up = Math.sin(k * Math.PI);
  lerpP(p, KSTEP[i & 1 ? f : 0], KSTEP[i & 1 ? 0 : f], u);
  p[f === 1 ? 25 : 29] += 1.7 * up;
  p[2] += 0.7 * up;
}

/* ---------- pictures that belong to this style ---------- */
/** Something to stand on, up there: a ring of pressed air under the foot, and then nothing again. */
function airStep(e, c = '#eafff2', r = 17) {
  VFX.add({ k: 'ring', x: e.x, y: e.y, z: e.z, r, dur: 0.24, c });
  VFX.add({ k: 'ring', x: e.x, y: e.y, z: e.z, r: r * 0.55, dur: 0.18, c: '#fff' });
  for (let i = 0; i < 4; i++) part(e.x + rnd.r(-6, 6), e.y, e.z, { k: 2, vx: rnd.r(-44, 44), vy: rnd.r(-20, 20), vz: rnd.r(-50, -14), c, l: 0.26, s: 2.2, dr: 3 });
}
/** Iron along the ground. */
function clatter(x, y, a, n = 5) {
  for (let i = 0; i < n; i++)
    part(x + rnd.r(-4, 4), y + rnd.r(-2, 2), 1, { k: 1, vx: Math.cos(a) * rnd.r(20, 170), vy: Math.sin(a) * rnd.r(16, 130) + rnd.r(-34, 34), vz: rnd.r(20, 110), g: 380, c: rnd() < 0.35 ? '#fff' : '#ffc46a', l: rnd.r(0.16, 0.36), s: 1.4, gl: 1 });
}
/** A wind with an edge to it: it goes its way through everybody, and pushes them along in front. o: r how wide, far, sp, c, up it stands as high as it is wide. */
function gust(e, B, o) {
  const a = o.a === undefined ? e.aim : o.a,
    ca = Math.cos(a),
    sa = Math.sin(a) * 0.85,
    seen = new Set(),
    q = Math.atan2(sa / 0.62, ca);
  R.haz.push({
    k: 'fn', own: e, el: elOf(B), x: e.x + ca * 12, y: e.y + sa * 12, z: 0, t: 0, dur: o.far / o.sp,
    fn(h, dt) {
      if (dt <= 0) return true;
      h.x += ca * o.sp * dt;
      h.y += sa * o.sp * dt;
      if (solid(R.z, h.x, h.y, 'swim')) {
        VFX.dust(h.x, h.y, 6, 70);
        return false;
      }
      let n = 0;
      inShape(e, { k: 'circle', rg: o.r, tall: 90 }, h.x, h.y, a, v => {
        if (seen.has(v)) return;
        seen.add(v);
        if (strike(e, v, B, v.x - ca * 20, v.y - sa * 20)) n++;
      });
      if (n && e.kind === 'player') onPlayerHit(B, n);
      if (B.big) breakProps(h.x, h.y, o.r * 0.7);
      if (often(o.up ? 60 : 34, dt)) {
        const w = rnd.r(-0.9, 0.9) * o.r;
        VFX.dust(h.x - sa * w, h.y + ca * w * 0.8, 1, 26);
      }
      return true;
    },
    draw(g, x, y, u, h) {
      const k = Math.min(1, u * 9) * Math.min(1, (1 - u) * 4),
        r = o.r * (0.75 + 0.25 * Math.min(1, u * 4));
      g.fillStyle = 'rgba(16,12,34,.13)';
      g.beginPath();
      g.ellipse(x - ca * r * 0.3, y - sa * r * 0.3, r * (0.26 + 0.5 * Math.abs(sa)), r * (0.14 + 0.3 * Math.abs(ca)), 0, 0, TAU);
      g.fill();
      if (o.up) {
        // it stands: a sail with nothing behind it, its foot on the ground, and one like it on its heels
        const v = Math.atan2(sa * 0.7, ca),
          lift = r * 0.95;
        for (let i = 2; i >= 0; i--) {
          const R_ = r * (1.12 - i * 0.16),
            w = 1.16 + Math.sin(R.t * 26 + i * 2) * 0.05,
            bx = x - ca * (r * 0.62 + i * 11),
            by = y - sa * (r * 0.62 + i * 11) - lift;
          VFX.crescent(g, bx, by, R_, 1, v - w, v + w, r * (0.7 - i * 0.12), o.c, (0.34 - i * 0.07) * k);
          VFX.crescent(g, bx, by, R_, 1, v - w, v + w, r * (0.26 - i * 0.05), '#fff', (0.95 - i * 0.3) * k);
        }
      } else
        for (let i = 0; i < 2; i++) {
          const w = 1.12 - i * 0.24,
            z = 9 + i * 4 + Math.sin(R.t * 30 + i * 2) * 0.7;
          VFX.crescent(g, x - ca * r * 0.62, y - sa * r * 0.62 - z, r, 0.62, q - w, q + w, r * 0.62, o.c, 0.34 * k);
          VFX.crescent(g, x - ca * r * 0.62, y - sa * r * 0.62 - z, r, 0.62, q - w, q + w, r * 0.26, '#fff', 0.85 * k);
        }
      // and what it carries with it
      for (let i = 0; i < 4; i++) {
        const s = ((R.t * 3.1 + i * 0.27) % 1) * r * 1.5,
          w = (i / 3 - 0.5) * r * 1.3;
        VFX.lens(g, x - ca * (s + 20) - sa * w, y - sa * (s + 20) + ca * w * 0.8 - 10, x - ca * s - sa * w, y - sa * s + ca * w * 0.8 - 10, 1.2, '#fff', 0.5 * k);
      }
    },
  });
}
/** One tongue of a wall of water: `h` high, thrown over by `lean`, with foam along the top. */
function tongue(g, X, Y, h, w, lean, id, a) {
  if (h < 1) return;
  const t = R.t * 9 + id * 1.7,
    top = i => Y - h * (0.82 + 0.18 * Math.sin(t + i * 1.9)) * (1 - 0.34 * i * i);
  for (const [c, k, al] of [['#1c5f74', 1, 0.86], ['#2f93a4', 0.78, 0.8], ['#8fe0dc', 0.42, 0.7]]) {
    g.globalAlpha = al * a;
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(X - w, Y + 1.5);
    for (let i = -1; i <= 1.01; i += 0.25) {
      const y = Y - (Y - top(i)) * k;
      g.lineTo(X + i * w * (1 - 0.2 * k) + lean * ((Y - y) / h) ** 2, y);
    }
    g.lineTo(X + w, Y + 1.5);
    g.fill();
  }
  g.fillStyle = '#f4fffb';
  for (let i = -0.8; i <= 0.81; i += 0.32) {
    const y = top(i);
    g.globalAlpha = a * 0.95;
    g.beginPath();
    g.ellipse(X + i * w * 0.8 + lean * ((Y - y) / h) ** 2, y, 2.6 + 1.5 * Math.sin(t * 0.7 + i * 5), 2 + Math.cos(t + i * 3), 0, 0, TAU);
    g.fill();
  }
  g.globalAlpha = 1;
}

/* ---------- the style ---------- */
Object.assign(SFX, {
  /** Iron on whatever is underfoot. */
  heel: S => {
    S.noise(0.018, 3400, 0.4, 2.2);
    S.tone(1500, 1180, 0.05, 'triangle', 0.13);
    S.tone(260, 170, 0.04, 'sine', 0.2);
  },
  /** Two legs going round a great deal faster than legs do. */
  whirl: S => {
    S.noise(0.3, 520, 0.3, 1.1, 'bandpass', 1500);
    S.noise(0.24, 1500, 0.16, 1, 'bandpass', 420, 0.16);
  },
});
addStyle('kicks', {
  n: 'Ironshod',
  blurb: 'Iron in your boots and nothing in your hands. You are never quite standing still, you jump once more than anybody else, and heads are as good as stairs.',
  play: 'Mobility, and the air',
  good: 'Being somewhere else. Whoever goes up with you comes down when you have finished.',
  bad: 'Raised guards and thick skulls. A kick does not open a door that is being held shut.',
  verb: 'walks over',
  late: 'The letter boxes on Orchard-on-the-Back hang three men high, and the postwoman has never been seen with a ladder. Ask her.',
  first: 'clogs',
  hop: 1,
  fleet: 1.06,
  worn: ['on your feet', 'over your shoulder'],
  l: ['fk1', 'fk2', 'fk3', 'fk4'],
  h: 'fkh',
  e: 'fke',
  g: 'fkg',
  d: 'fkd',
  r: 'fkr',
  c: 'fkk',
  a: ['fka', 'fkb', 'fkc'],
  anim: KICKS,
  mv: {
    fk1: { an: 'fk1', k: 'arc', w: 0.1, r: 0.23, d: 0.8, rg: 38, a: 150, st: 90, kb: 34, po: 0.7, mg: 50 },
    fk2: { an: 'fk2', k: 'arc', w: 0.11, r: 0.24, d: 0.86, rg: 40, a: 140, st: 110, kb: 36, po: 0.7, mg: 50 },
    fk3: { an: 'fk3', k: 'arc', w: 0.15, r: 0.27, d: 1.1, rg: 42, a: 230, st: 130, kb: 50, po: 1, mg: 54 },
    fk4: { an: 'fk4', k: 'arc', w: 0.16, r: 0.36, d: 0.8, rg: 42, a: 120, st: 190, kb: 14, po: 0.9, mt: [2, 0.15], end: { d: 1.3, kb: 230, po: 1.5, big: 1 }, mg: 60 },
    fkh: { an: 'fkh', k: 'circle', w: 0.28, r: 0.42, d: 2, rg: 27, off: 27, st: 150, kb: 150, po: 2.2, big: 1, chg: 1, crack: 27, tall: 60, mg: 56 },
    fkd: { an: 'fkd', k: 'arc', w: 0.15, r: 0.34, d: 1.25, rg: 40, a: 130, st: 120, kb: 20, lift: 235, po: 1.3, mg: 66 },
    fke: { an: 'fke', k: 'circle', w: 0.24, r: 0.36, d: 0.5, rg: 42, st: 120, kb: 16, po: 0.7, plain: 1, mt: [5, 0.13], end: { d: 1.5, kb: 240, po: 2, big: 1 }, mg: 56, on: e => (Snd.play('whirl'), VFX.dust(e.x, e.y, 2, 80)) },
    fkg: { an: 'fkg', k: 'circle', w: 0.16, r: 0.24, d: 0.55, rg: 38, st: 90, kb: 6, lift: 168, self: 150, po: 0.8, plain: 1, tall: 90, mt: [4, 0.1], end: { d: 1.3, lift: 190, self: 176, po: 1.6 }, mg: 50, on: e => (Snd.play('whirl'), e.z > 4 && airStep(e)) },
    fkk: { an: 'fkk', k: 'arc', w: 0.06, r: 0.34, d: 1.2, rg: 44, a: 150, st: 160, kb: 20, po: 3, mt: [2, 0.17], end: { d: 2.4, kb: 270, po: 5, big: 1 }, mg: 64 },
    fka: { an: 'fka', k: 'arc', w: 0.075, r: 0.16, d: 0.78, rg: 38, a: 180, kb: 12, lift: 126, mg: 44 },
    fkb: { an: 'fkb', k: 'circle', w: 0.1, r: 0.18, d: 0.9, rg: 38, kb: 14, lift: 132, mg: 44 },
    fkc: { an: 'fkc', k: 'arc', w: 0.09, r: 0.2, d: 0.55, rg: 38, a: 160, kb: 12, lift: 140, mt: [2, 0.09], mg: 44 },
    stomp: { an: 'fkp', k: 'circle', d: 1.25, rg: 20, kb: 10, po: 1.6, stun: 0.25 },
    /* played as little scripts */
    fkr: { an: 'fkr', art: 'flyk', d: 2, show: { k: 'line', w: 0.18, r: 0.44, d: 2, rg: 60, wd: 26, st: 420, kb: 200, big: 1 } },
    flyk1: { an: 'fkr', k: 'circle', off: 12, d: 2, rg: 20, kb: 300, po: 2.2, big: 1, tall: 60 },
    cart1: { an: 'artCart', k: 'circle', d: 0.8, rg: 30, kb: 60, po: 0.9, tall: 70 },
    cart2: { an: 'fkh', k: 'circle', off: 18, d: 1.7, rg: 32, kb: 220, po: 2.4, big: 1, tall: 60 },
    wind1: { an: 'fk2', k: 'circle', d: 0.9, rg: 24, kb: 150, po: 1.1 },
    wind2: { an: 'fkv', k: 'circle', d: 1.8, rg: 40, kb: 340, po: 2.6, big: 1 },
    stair0: { an: 'fkn', k: 'circle', off: 12, d: 0.9, rg: 28, kb: 0, lift: 120, po: 1.4 },
    stair1: { an: 'artStepR', k: 'circle', d: 0.45, rg: 40, kb: 0, lift: 110, po: 0.7, tall: 80 },
    stair2: { an: 'fks', k: 'circle', d: 1.4, rg: 42, kb: 20, lift: 190, po: 1.6, tall: 90 },
    way1: { an: 'fke', k: 'circle', ns: 1, d: 0.34, rg: 60, kb: 0, po: 0.6, tall: 200 },
    way2: { an: 'fkh', k: 'line', d: 4.6, rg: 290, wd: 110, kb: 240, po: 9, big: 1, tall: 200 },
  },
  stance: { r: [-0.8, -1.2, -3], t: [18, -4, -30], y: 26, h: [0, -5], R: [-10, 38, 0.54], L: [-128, -8, 0.88], a: [-6, 1, 0, 38], b: [0.6, -3.6, 0, 0] },
  ready: kicksReady,
  guard: { r: [-1.4, 0, -1], t: [8, 0, 0], y: -6, h: [0, 6], R: [-16, 34, 0.52], L: [14, 28, 0.52], a: [3.4, 0.6, 7.6, 14], b: [-0.8, -1.2, 0, 0] },
  light: 1,
  pace: { lift: 1.34, lean: 3, bob: 1.3, sway: 1.35, wide: 0.96 },
  carry: { g: 0 },
  as: { rise: 'fks', plunge: 'fkp', win: 'winW', spin: 'fke', bl1: 'fk1', bl2: 'fk2', bl3: 'fk3', gun: 'throw' },
  pitch: 980,
  kind: 'blunt',
  ends: ['Windlass', 'Up the Mast'],
  final: 'Kick the Bucket',
  last: 'fkv',
  *fin(p, v) {
    const b = (v.look && v.look.scale) || 1;
    lineUp(p, v, 19 + 3 * b);
    act(p, 'fkn');
    act(v, 'stagger');
    yield 0.2;
    /** Up they go and down they come; a foot is there at the right moment. */
    const toss = function* (z0, z1, top, T, foot) {
      for (let t = 0, on = 0; t < T; ) {
        t = Math.min(T, t + 1 / 60);
        const u = t / T;
        v.z = lerp(z0, z1, u) + 4 * top * u * (1 - u);
        if (!on && T - t <= 0.2) {
          on = 1;
          act(p, foot);
        }
        yield 1 / 60;
      }
    };
    const touch = (n, word) => {
      Snd.hit('blunt', n > 2, n);
      Snd.play('thunk');
      VFX.hit(v, -Math.PI / 2, MV.fk1, EL.fist, 'blunt', n > 2);
      if (word) num(v.x + Math.cos(p.aim) * 10, v.y, v.z + 34 * b, word, '#ffe9c0');
      hitstop(0.05);
      kick(-Math.PI / 2, 3);
    };
    act(v, 'juggle');
    touch(0);
    yield* toss(2, 12, 26, 0.34, 'fkj');
    touch(1, 'one');
    yield* toss(12, 12, 20, 0.32, 'fkjl');
    touch(2, 'two');
    yield* toss(12, 16, 34, 0.46, 'fkv');
    slowmo(0.3, 0.26);
    Snd.play('whirl');
    clatter(p.x, p.y, p.aim, 6);
    return [p.aim, 400, 120];
  },
  arts: [
    { nm: 'Cartwheel', art: 'cart', ic: 'kcart', cd: 5, far: 170, c: '#ffd9a0', d: 'Hands, feet, hands, feet, straight through the middle of them. Nothing can touch you on the way.' },
    { nm: 'Following Wind', art: 'wind', ic: 'kwind', cd: 7, far: 240, c: '#c9f5dc', d: 'Three kicks at nobody in particular. What they push along in front of them arrives a little later.' },
    { nm: 'Stair to Nowhere', art: 'stair', ic: 'kstair', cd: 10, far: 130, c: '#e6f2ff', d: 'Up through the air, kick by kick, with somebody else as the banister. You stay up there; what happens next is your business.' },
    { nm: 'Make Way', art: 'way', ic: 'kway', far: 200, c: '#a8f0e0', pose: 'fks', d: 'Round on your hands until the wind has hold of all of them. Then one heel, and the sea stands aside.' },
  ],
  art: {
    /* ---------- out of a run ---------- */
    *flyk(e, m, t, a) {
      const B = blowOf(e, MV.flyk1),
        far = t ? dist(e, t) : 999,
        // off the ground first, and closer only as far as there is room for a leg
        hop = clamp(far - 44, 0, 16),
        d = clamp((t ? far : 114) - hop + 26, 60, 190);
      let got = 0;
      play(e, 'fkr', 0.11, 0.34, 0.6);
      Snd.play('jump2');
      VFX.dust(e.x, e.y, 8, 90);
      a.fly = a.thru = a.gho = 1;
      e.inv = Math.max(e.inv, 0.24);
      yield* glide(e, hop, 0.1, u => (e.z = 13 * Math.sin((u * Math.PI) / 2)));
      Snd.swing('kicks', 1);
      e.mv = B;
      yield* glide(e, d, clamp(d / 480, 0.14, 0.4), (u, dt, stopped) => {
        e.z = 2 + 11 * Math.cos((Math.PI / 2) * u ** 1.6) + 5 * Math.sin(Math.PI * u);
        if (often(60, dt)) VFX.streaks(e.x - Math.cos(e.aim) * 8, e.y - Math.sin(e.aim) * 6 + rnd.r(-3, 3), e.z + rnd.r(4, 18), e.aim + Math.PI, 1, 150, ['#fff', '#ffe9c0'], 0.1, 0.18);
        if (e.art.at < e.art.pw) return true;
        if (artHit(e, B)) got = 1;
        else if (stopped) got = 2;
        return !got;
      });
      a.fly = a.thru = a.gho = 0;
      e.mv = null;
      if (got) {
        // off whatever that was, over backwards, and still up there
        e.z = Math.max(e.z, 8);
        e.vz = 216;
        e.vx = -Math.cos(e.aim) * 96;
        e.vy = -Math.sin(e.aim) * 78;
        e.mx = e.my = 0;
        e.jumps = 1;
        e.air2 = 0;
        e.leg = '';
        e.flip = 'flipb';
        e.flipT = R.t;
        Snd.play('thunk');
        return;
      }
      e.z = Math.max(0, e.z);
      Snd.play('skid');
      clatter(e.x, e.y, e.aim, 6);
      e.vx = Math.cos(e.aim) * 120;
      e.vy = Math.sin(e.aim) * 100;
      yield 0.08;
      a.soft = 1;
      yield 0.1;
      a.soft = 2;
      yield 0.12;
    },

    /* ---------- techniques ---------- */
    *cart(e, m, t, a) {
      const B1 = blowOf(e, MV.cart1),
        B2 = blowOf(e, MV.cart2),
        twice = kn(e, 'kicks.a1'),
        sail = kn(e, 'kicks.a2') ? blowOf(e, MV.skSail) : null;
      play(e, 'artCart', 0.13, 0.2, 0.62, 0.31);
      yield 0.06;
      a.thru = a.gho = 1;
      e.inv = Math.max(e.inv, 0.76);
      Snd.play('jump2');
      yield* land(e);
      for (let go = 0; go < 2; go++) {
        const seen = [new Set(), new Set()];
        let k = -1,
          back = 0;
        e.mv = B1;
        if (twice && !go) a.again = 's1';
        yield* glide(e, 186, 0.62, u => {
          const q = (u * 8) | 0;
          if (q !== k) {
            // hand, hand, foot, foot
            k = q;
            if (q % 4 > 1) {
              Snd.play('heel');
              clatter(e.x, e.y, e.aim, 6);
              VFX.dust(e.x, e.y, 3, 60);
              if (sail) for (const s of [-1, 1]) gust(e, sail, { a: e.aim + (s * Math.PI) / 2, r: 19, far: 96, sp: 270, c: m.c });
            } else if (!(q % 4)) Snd.play('whirl');
          }
          artHit(e, B1, null, undefined, undefined, seen[u < 0.5 ? 0 : 1]);
          if (a.again && onceMore(0, 300)) {
            back = 1;
            a.again = '';
          }
        });
        a.again = '';
        if (!back) break;
        // and the same way home
        e.aim += Math.PI;
        e.f = Math.cos(e.aim) >= -0.01 ? 1 : -1;
        play(e, 'artCart', 0.04, 0.2, 0.62, 0.31);
        e.inv = Math.max(e.inv, 0.76);
        R.moveNote = null;
        num(e.x, e.y, 46, 'And back', m.c);
        VFX.add({ k: 'ring', x: e.x, y: e.y, z: 2, r: 34, dur: 0.24, c: '#fff' });
        VFX.dust(e.x, e.y, 8, 110);
        Snd.play('skid');
        Snd.play('jump2');
        yield 0.05;
      }
      // the last foot does not put itself down, it comes down
      a.thru = 0;
      e.mv = null;
      const near = foesIn(e, 80)[0];
      if (near && (e.kind !== 'player' || In.move().m < 0.3)) {
        e.aim = angTo(e, near);
        e.f = Math.cos(e.aim) >= -0.01 ? 1 : -1;
      } else reaim(e, 90);
      play(e, 'fkh', 0.14, 0.4);
      e.vx = Math.cos(e.aim) * 90;
      e.vy = Math.sin(e.aim) * 74;
      yield 0.05;
      e.mv = B2;
      Snd.swing('kicks', 1);
      yield* land(e);
      a.gho = 0;
      artHit(e, B2);
      quake(e.x + Math.cos(e.aim) * 24, e.y + Math.sin(e.aim) * 18, 20, m.c, 5);
      Snd.play('big');
      kick(Math.PI / 2, 5);
      yield 0.15;
      a.soft = 1;
      yield 0.1;
      a.soft = 2;
      yield 0.14;
    },
    *wind(e, m, t, a) {
      const lift = kn(e, 'kicks.b2'),
        B1 = blowOf(e, lift ? MV.skKite : MV.wind1),
        B2 = blowOf(e, lift ? MV.skKite2 : MV.wind2),
        N = kn(e, 'kicks.b1') ? 5 : 3;
      for (let n = 0; n < N; n++) {
        const last = n === N - 1,
          i = last ? 2 : n % 2;
        play(e, ['fk2', 'fk3', 'fkv'][i], [0.13, 0.15, 0.24][i], [0.2, 0.2, 0.42][i]);
        if (n) reaim(e, 240);
        e.mv = last ? B2 : B1;
        yield* land(e);
        Snd.swing('kicks', last);
        Snd.play(last ? 'wind' : 'whirl');
        gust(e, last ? B2 : B1, { r: [23, 26, 40][i], far: [190, 210, 270][i], sp: [310, 330, 350][i], c: m.c, up: last || lift });
        VFX.dust(e.x + Math.cos(e.aim) * 14, e.y + Math.sin(e.aim) * 11, last ? 9 : 4, last ? 110 : 60);
        kick(e.aim, last ? 6 : 2.4);
        if (last) shake(3);
        yield [0.07, 0.08, 0.16][i];
      }
      e.mv = null;
      a.soft = 1;
      yield 0.1;
      a.soft = 2;
      yield 0.16;
    },
    *stair(e, m, t, a) {
      const B0 = blowOf(e, MV.stair0),
        B1 = blowOf(e, MV.stair1),
        B2 = blowOf(e, MV.stair2),
        S = SC.major || [0, 2, 4, 5, 7, 9, 11],
        steps = kn(e, 'kicks.c1') ? 9 : 6;
      play(e, 'fkn', 0.15, 0.1);
      yield 0.04;
      yield* stepIn(e, t, 19, 96, 0.1);
      yield* land(e);
      artHit(e, B0);
      Snd.play('thunk');
      VFX.dust(e.x, e.y, 6, 70);
      a.fly = a.thru = 1;
      e.inv = Math.max(e.inv, 0.5 + steps * 0.1);
      e.mv = B1;
      for (let i = 0; i < steps; i++) {
        const z0 = e.z;
        play(e, i % 2 ? 'artStepL' : 'artStepR', 0.06, 0.08);
        airStep(e, m.c);
        Snd.play('heel');
        const f = 523 * 2 ** (S[i % S.length] / 12);
        Snd.tone(f, f, 0.34, 'triangle', 0.13);
        yield* passing(0.06, (u, dt) => {
          e.z = z0 + 15 * u;
          bring(e, 64);
          for (const v of foesIn(e, 64)) if (v.st === 'air') v.vx = v.vy = 0;
          // stay close underneath them
          if (t && !t.dead && dist(e, t) > 18) moveIn(R.z, e, (t.x - e.x) * dt * 7, (t.y - e.y) * dt * 7, 'swim');
        });
        artHit(e, B1);
        Snd.swing('kicks', 0);
        yield 0.036;
      }
      play(e, 'fks', 0.1, 0.3);
      e.mv = B2;
      yield* land(e);
      airStep(e, '#fff', 26);
      artHit(e, B2);
      Snd.play('jump2');
      // and there you are. Nobody has thought about how you get down
      e.vz = 150;
      e.air2 = 0;
      e.jumps = 1;
      a.fly = a.thru = 0;
      if (kn(e, 'kicks.c2')) downAgain(e, m.c);
      a.soft = 2;
      yield 0.16;
      e.mv = null;
    },
    *way(e, m, t, a) {
      const B1 = blowOf(e, MV.way1),
        B2 = blowOf(e, MV.way2),
        x0 = e.x,
        y0 = e.y,
        aim = e.aim,
        ca = Math.cos(aim),
        sa = Math.sin(aim) * 0.85,
        S = { q: 0, r: 0, on: 0, open: 0, gone: 0 },
        L = foesIn(e, 200).slice(0, 16).map(v => ({ v, q: Math.atan2((v.y - y0) / 0.72, v.x - x0), r: hypot(v.x - x0, (v.y - y0) / 0.72), big: v.kind === 'boss' || v.kind === 'thing', z: 0 })),
        walls = [],
        // four long arms of wind, and he is the hub of them
        mill = {
          k: 'do', x: x0, y: y0, z: 0, dur: 99,
          draw(g, X, Y, u, h) {
            if (S.on <= 0) return;
            for (let i = 0; i < 4; i++) {
              const q = S.q + (i * TAU) / 4,
                r = S.r;
              for (const [w, c, o, k] of [[1.05, m.c, 0.26, 1], [0.7, '#fff', 0.5, 0.94], [0.36, m.c, 0.7, 0.62]]) VFX.crescent(g, X + e.x - h.x, Y + e.y - h.y - 17, r * k, 0.62, q - w, q, r * 0.2 * w, c, o * S.on);
            }
            g.strokeStyle = '#fff';
            g.globalAlpha = 0.3 * S.on;
            g.lineWidth = 1;
            g.beginPath();
            g.ellipse(X + e.x - h.x, Y + e.y - h.y - 8, S.r, S.r * 0.62, 0, S.q * 1.7, S.q * 1.7 + 4.4);
            g.stroke();
            g.globalAlpha = 1;
          },
        };
      ultOn(e, a, '#0c3a42', 0.44);
      e.vx = e.vy = 0;
      R.focus = { x: x0 + ca * 30, y: y0 + sa * 30, art: 1 };
      R.zoomT = 0.86;
      VFX.add(mill);
      try {
        play(e, 'fke', 0.26, 0.4, 1.5, 0.25);
        yield* land(e);
        let k = 0,
          n = 0;
        yield* passing(1.45, (u, dt) => {
          S.on = Math.min(1, S.on + dt * 5);
          S.r += (136 - S.r) * Math.min(1, dt * 3.4);
          S.q -= dt * (9 + u * 9);
          for (const o of L) {
            const v = o.v;
            if (v.dead || v.gone || o.big) continue;
            // round with the arms, and the longer it lasts the nearer to the front of him
            if (u < 0.72) {
              o.q -= dt * (2.4 + u * 7);
              o.r += (Math.min(o.r, 92) - o.r) * Math.min(1, dt * 4);
              o.z += (12 + 8 * Math.sin(R.t * 7 + o.q) - o.z) * Math.min(1, dt * 5);
            } else {
              const tx = 62 + (L.indexOf(o) % 6) * 20,
                w = ((L.indexOf(o) % 3) - 1) * 16;
              let d = Math.atan2(sa * tx + ca * w, ca * tx - sa * w) - o.q;
              d -= TAU * Math.round(d / TAU);
              o.q += d * Math.min(1, dt * 9);
              o.r += (tx - o.r) * Math.min(1, dt * 9);
              o.z += (4 - o.z) * Math.min(1, dt * 6);
            }
            const x = x0 + Math.cos(o.q) * o.r,
              y = y0 + Math.sin(o.q) * o.r * 0.72;
            if (!solid(R.z, x, y, 'walk')) {
              v.x = x;
              v.y = y;
            }
            v.z = Math.max(0.1, o.z);
            v.vx = v.vy = v.vz = 0;
            if (v.st !== 'air') {
              v.st = 'air';
              v.t = 0;
            }
          }
          if (often(50, dt)) {
            const q = rnd() * TAU,
              r = S.r * rnd.r(0.4, 1);
            part(x0 + Math.cos(q) * r, y0 + Math.sin(q) * r * 0.62, rnd.r(2, 22), { k: 1, vx: Math.sin(q) * 190, vy: -Math.cos(q) * 120, vz: rnd.r(-10, 50), c: rnd() < 0.5 ? '#fff' : m.c, l: 0.26, s: 1.3, gl: 1 });
          }
          if ((k -= dt) <= 0) {
            k = 0.13;
            n++;
            let any = 0;
            for (const o of L) if (!o.v.dead && !o.v.gone && strike(e, o.v, B1)) any++;
            if (any) onPlayerHit(B1, Math.min(2, any));
            Snd.play('whirl');
            if (n % 4 === 1) Snd.play('wind');
            shake(1.6);
          }
        });
        // off the hands, straight up, one leg beside the ear
        S.on = 0;
        mill.dur = 0.001;
        e.aim = aim;
        e.f = ca >= -0.01 ? 1 : -1;
        e.mv = null;
        a.gho = 1;
        play(e, 'fkh', 0.62, 0.7);
        Snd.play('jump2');
        airStep(e, m.c, 40);
        ringFx(x0, y0, 60, '#fff');
        R.zoomT = 0.94;
        yield* passing(0.3, u => (e.z = 104 * (1 - (1 - u) ** 2)));
        flash(0.2, '#eafff8');
        Snd.play('charged');
        VFX.add({ k: 'star', x: e.x, y: e.y, z: e.z + 30, a: 0, r: 34, n: 4, dur: 0.22, c: '#fff', c2: m.c, cross: 1 });
        yield* passing(0.15, () => {});
        yield* passing(0.13, u => (e.z = 104 * (1 - u * u)));
        e.z = e.vz = 0;
        yield* land(e);
        a.gho = 0;
        // and the sea stands aside
        const N = 9,
          GAP = 32;
        for (let i = 0; i < N; i++)
          for (const sd of [-1, 1]) {
            const d = 20 + i * GAP,
              w = sd * (34 + i * 2.4),
              x = x0 + ca * d - (sa / 0.85) * w,
              y = y0 + sa * d + ca * w * 0.8;
            walls.push(
              mkThing({
                what: 'surf', x, y, rad: 0, ours: false, hp: 1e9, inv: 1e9, dl: i * 0.028, up: 0, id: i * 2 + (sd > 0 ? 1 : 0),
                // the side nearer to you stays low, so that there is something to see
                hi: (52 - i * 2.6) * (ca * sd * 0.8 > 0.3 ? 0.42 : 1), lean: -(sa / 0.85) * sd * 15,
                draw(g, X, Y, q) {
                  tongue(g, X, Y, q.hi * q.up, 20 + 6 * q.up, q.lean * q.up, q.id, 1 - S.gone * 0.6);
                },
              }),
            );
          }
        R.zoomT = 1;
        R.impact = 0.12;
        R.dusk.d = R.dusk.t + 0.3;
        let any = 0;
        for (const v of foesIn(e, 320)) {
          const u = (v.x - x0) * ca + ((v.y - y0) * sa) / 0.7225,
            w = -(v.x - x0) * (sa / 0.85) + ((v.y - y0) * ca) / 0.8,
            near = hypot(v.x - x0, v.y - y0) < 70 + v.rad;
          if (!near && (u < -10 || u > 300 || Math.abs(w) > 58 + v.rad)) continue;
          // out to the side they are on, into the water
          if (strike(e, v, B2, v.x + (sa / 0.85) * Math.sign(w || 1) * 20 - ca * 14, v.y - ca * Math.sign(w || 1) * 16 - sa * 14)) any++;
        }
        if (any) onPlayerHit(B2, any);
        for (let i = 0; i < N; i++) {
          const x = x0 + ca * (18 + i * GAP),
            y = y0 + sa * (18 + i * GAP);
          if (i === 4) VFX.decal(x, y, 20);
          breakProps(x, y, 34);
          later(i * 0.028, () => (VFX.splash(x, y, 3), VFX.dust(x, y, 3, 90)));
        }
        quake(x0 + ca * 22, y0 + sa * 22, 44, m.c, 13);
        VFX.add({ k: 'cut', x: x0 + ca * 150, y: y0 + sa * 150, z: 3, a: Math.atan2(sa, ca), r: 300, w: 9, dur: 0.4, c: '#fff' });
        for (let i = 1; i < 4; i++) ringFx(x0 + ca * 20, y0 + sa * 20, i * 34, m.c);
        flash(0.6, '#eafff8');
        kick(Math.PI / 2, 12);
        Snd.play('big');
        Snd.play('crash');
        Snd.play('splash');
        Snd.play('water');
        const t1 = R.t;
        if (kn(e, 'kicks.u')) yield* seaShuts(e, m, { walls, x0, y0, ca, sa, t1, N, GAP }, blowOf(e, MV.skShut));
        else yield* passing(0.62, (u, dt) => {
          for (const q of walls) q.up = Math.sin(Math.PI * Math.min(1, clamp((R.t - t1 - q.dl) / 0.56, 0, 1)) ** 0.62);
          S.gone = Math.max(0, u * 2 - 1);
          if (u > 0.3) a.soft = 1;
          if (often(70, dt)) {
            const q = rnd.pick(walls);
            if (q.up > 0.3) part(q.x + rnd.r(-14, 14), q.y, q.hi * q.up * rnd.r(0.7, 1), { vx: q.lean * 4 + rnd.r(-20, 20), vy: rnd.r(-10, 20), vz: rnd.r(20, 90), g: 260, c: rnd() < 0.5 ? '#f4fffb' : '#8fe0dc', l: 0.6, s: rnd.r(1.4, 2.6), gl: 1 });
          }
        });
        a.soft = 2;
        yield 0.16;
      } finally {
        mill.dur = 0.001;
        for (const q of walls) q.gone = true;
        ultOver(e);
      }
    },
  },
  yours: {
    one: X('Low', 'arc', { an: 'fk1', rg: 46, a: 150, w: 0.32, r: 0.2, d: 0.6, st: 110, kb: 40, big: 0 }),
    two: X('And Round', 'arc', { an: 'fk2', rg: 48, a: 140, w: 0.2, r: 0.24, d: 0.62, st: 130, kb: 44, big: 0 }),
    four: X('Heel First', 'arc', { an: 'fk3', rg: 50, a: 230, w: 0.32, r: 0.3, d: 0.8, st: 150, kb: 90, big: 0 }),
    three: X('Left and Right', 'arc', { an: 'fk4', rg: 50, a: 120, w: 0.42, r: 0.55, d: 0.65, st: 220, kb: 120, mt: [2, 0.17] }),
    heavy: X('Through the Floor', 'circle', { an: 'fkh', off: 30, rg: 36, w: 0.6, r: 0.6, d: 1.5, st: 170, kb: 200 }),
    dash: X('Both Heels', 'arc', { an: 'fkd', rg: 48, a: 130, w: 0.38, r: 0.5, d: 1, st: 260, kb: 60, lift: 190 }),
    flurry: X('Windlass', 'circle', { an: 'fke', rg: 50, w: 0.52, r: 0.6, d: 0.5, st: 150, kb: 70, big: 0, mt: [5, 0.15] }),
    rise: X('Over Backwards', 'arc', { an: 'rise', rg: 44, a: 160, w: 0.32, r: 0.5, d: 0.85, kb: 30, lift: 200, big: 0 }),
    drop: X('Auger', 'leap', { an: 'plunge', rg: 190, rad: 42, w: 0.38, r: 0.6, hi: 104, ld: 0.5, d: 1.4 }),
    run: X('Off the Chest', 'charge', { an: 'fkr', w: 0.42, r: 0.55, dur: 0.3, sp: 460, d: 1.3, kb: 200 }),
    cross: X('Up the Mast', 'circle', { an: 'fkg', rg: 48, w: 0.5, r: 0.6, d: 0.55, st: 120, kb: 70, big: 0, mt: [4, 0.14] }),
  },
  weapons: {
    clogs: W_('Dock Clogs', 'kicks', 1, 1, 1, 1, { c: '#c08a52', g: '#8d95a4', so: '#6a7080', wd: 1, wr: '#e3d5b8' }, null, 'Half a tree and four nails to each foot. You are heard before you are seen, and then you are felt.'),
    anvils: W_('Anvil Boots', 'kicks', 2, 1.2, 0.94, 1, { c: '#737c8e', g: '#d8a94a', so: '#3a3f4c', st: '#5a3b28', bs: 1.16 }, 'guardbreak', 'The smith said nobody would be able to lift them. The smith was right about nearly everybody.'),
    tidewalkers: W_('Tidewalkers', 'kicks', 3, 1.3, 1.02, 1.05, { c: '#2f8298', g: '#f1ead6', so: '#173f4c', rb: '#9fe6d8' }, 'tide', 'They leave wet footprints, whatever the weather.'),
    gales: W_('Gale Shoes', 'kicks', 4, 1.5, 1.12, 1.05, { c: '#e6ebf5', g: '#e9b44a', so: '#8c97b0', wg: '#ffffff' }, 'quick', 'Made for a messenger who arrived everywhere yesterday.'),
    waltz: W_('The Last Waltz', 'kicks', 5, 1.82, 1.06, 1.1, { c: '#2b2138', g: '#e9b44a', so: '#120c1c', st: '#c0304a', rb: '#d8344e', hl: 1 }, 'bell', 'It takes two. It has always, in the end, left one.'),
  },
});
Object.assign(ICONS, {
  kicks: ['#M7 1.6h7.4l-.6 10.6c2 1.4 5 2 7.4 3.4 1.2.8 1.4 2 1.2 3.6H6.2z', 'M5.4 21.6h17.4', '#M6.4 5.4h8.4v1.8H6.4z'],
  kcart: ['M12 3.4v6M12 9.4l-5-4M12 9.4l5-4M12 9.4v4.4M12 13.8l-6 4.6M12 13.8l6 4.6', '#M12 1.2a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 1 0 0-3.6', 'M2.4 10.4a10 10 0 0 0 3.2 9M21.6 10.4a10 10 0 0 1-3.2 9'],
  kwind: ['#M3 4.6C10 5 14 8 14.6 13 10.6 9.4 7 8 3 8.4z', '#M8 12c6 .4 10 3 11 7.6C15.4 16.6 12 15.4 8 15.6z', 'M15 3.6c3 .2 5.4 1.4 6.6 3.8M2.4 19.6c2.4-.6 4.6-.4 6.6.8'],
  kstair: ['M2 21.4h5v-4.6h5v-4.6h5V7.6h5', '#M17.6 1.2 20 5.4h-4.8z', 'M4 13.6l3.4-3.4M9 9l3.4-3.4'],
  kway: ['#M1.4 20.6c.4-6 2.4-11.4 7.4-14.4-.6 2.4-.2 4 1 5.4-2.4 2-3 5-2.6 9z', '#M22.6 20.6c-.4-6-2.4-11.4-7.4-14.4.6 2.4.2 4-1 5.4 2.4 2 3 5 2.6 9z', 'M12 2v5.4M12 11.6V22M9.8 4.6 12 2l2.2 2.6'],
});
