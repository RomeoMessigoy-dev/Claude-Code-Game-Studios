/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake sabre and buckler: a round shield that does half the work. Short arms and light blows, but whatever is thrown at it
   costs little and comes back. Poses are written as in anims.js, moves as in data.js, techniques as in arts.js.
   Where the off-hand points (O) is where the shield's face points; straight down means it is being stood upon. */
'use strict';
const BUCKLER = {
  /* ---------- the string ---------- */
  /* over the top of the shield, and the shield goes along to cover the hand that cuts */
  bk1: at4([
    [1, { r: [-1, 0, -1.8], t: [4, 4, 44], y: 22, R: [96, 50, 0.92], W: [150, 50], L: [-62, -2, 0.8], O: [22, 4], a: [-3.4, 2, 0, 16], b: [3, -1.8, 0, 0] }],
    [2, { r: [3.6, 0, -2.6], t: [18, -4, -14], y: -8, R: [18, 2, 1], W: [0, -8], L: [2, 14, 0.8], O: [14, 10], a: [-2.6, 1.8, 0, 42], b: [8, -1.6, 0, 0] }],
    [3, { r: [4, 0, -3], t: [25, -8, -48], y: -18, R: [-46, -40, 0.88], W: [-116, -28], L: [34, 14, 0.74], O: [12, 14], a: [-2.4, 1.8, 0, 50], b: [8, -1.6, 0, 0] }],
  ]),
  bk2: at4([
    [1, { r: [3, 0, -2.8], t: [18, -4, -48], y: -18, R: [-40, -26, 0.7], W: [-128, -10], L: [36, 8, 0.72], O: [12, 10], a: [1, 1.7, 0, 26], b: [5, -1.7, 0, 0] }],
    [2, { r: [5.6, 0, -2.4], t: [12, 4, 14], y: 12, R: [-18, 4, 1], W: [8, 2], L: [-38, 2, 0.72], O: [20, 8], a: [9, 1.6, 0, 0], b: [-2.4, -1.8, 0, 44] }],
    [3, { r: [5.8, 0, -2.2], t: [4, 8, 48], y: 20, R: [70, 26, 0.96], W: [128, 34], L: [-64, 0, 0.74], O: [24, 6], a: [9, 1.6, 0, 0], b: [-2.2, -1.8, 0, 50] }],
  ]),
  /* and then the door: drawn back to the ribs, and shut in their face */
  fbk3: at4([
    [1, { r: [2.4, 0, -3.8], t: [14, 0, -28], y: -8, R: [30, -30, 0.62], W: [70, 44], L: [6, -10, 0.3], O: [4, 0], a: [4, 1.9, 0, 0], b: [-1.6, -1.8, 0, 30] }],
    [2, { r: [7.4, 0, -2.8], t: [20, 0, 34], y: 30, R: [104, -20, 0.9], W: [170, 14], L: [-64, 4, 1], O: [6, 2], a: [-1.6, 1.9, 0, 52], b: [11, -1.7, 0, 0], ex: 1 }],
    [3, { r: [7.8, 0, -3], t: [22, 0, 36], y: 32, R: [108, -20, 0.9], W: [172, 14], L: [-66, 9, 1], O: [8, 12], a: [-1.6, 1.9, 0, 54], b: [11, -1.7, 0, 0], ex: 1 }],
  ]),
  /* the long one, over the rim and all the way out */
  bk4: at4([
    [1, { r: [-0.4, 0, -3.6], t: [6, 0, 48], y: 34, h: [0, -2], R: [84, 10, 0.68], W: [-2, 4], L: [-80, 4, 0.86], O: [18, 6], a: [-3, 2, 0, 12], b: [4.4, -1.8, 0, 0] }],
    [2, { r: [7.8, 0, -4.6], t: [22, 0, -34], y: -24, R: [57, 3, 1], W: [0, 1], L: [-104, -44, 0.86], O: [-120, 0], a: [12.4, 1.6, 0, 0], b: [-4.4, -2, 0, 62], ex: 1 }],
    [3, { r: [8.2, 0, -5], t: [25, 0, -36], y: -26, R: [60, 2, 1], W: [0, 0], L: [-106, -46, 0.88], O: [-126, 0], a: [12.4, 1.6, 0, 0], b: [-4.4, -2, 0, 64], ex: 1 }],
    [3.5, { r: [5, 0, -3.4], t: [14, 0, -6], y: 0, R: [20, 8, 0.7], W: [-4, 12], L: [-30, 4, 0.8], O: [10, 8], a: [8, 1.7, 0, 0], b: [-3.6, -2, 0, 40] }],
  ]),

  /* ---------- heavy, out of a dodge, out of a guard ---------- */
  /* everything behind the shield, and then the shield through everything */
  fbkh: at4([
    [1, { r: [-1.8, 0, -6.2], t: [24, 0, 20], y: 26, h: [0, -14], R: [112, -10, 0.9], W: [172, 18], L: [-46, 34, 0.64], O: [12, 4], a: [-5, 2.1, 0, 46], b: [3.4, -2, 0, 0] }],
    [2, { r: [8.4, 0, -3.2], t: [32, 0, 30], y: 30, h: [0, -20], R: [118, -14, 0.92], W: [170, 6], L: [-58, 32, 0.72], O: [6, 0], a: [-5, 1.9, 0, 66], b: [11.6, -1.7, 0, 0], ex: 1 }],
    [2.5, { r: [9, 0, -2], t: [18, 0, 26], y: 30, h: [0, -10], R: [118, -14, 0.92], W: [172, 8], L: [-56, 34, 1], O: [6, 16], a: [-4, 1.9, 0, 62], b: [11.6, -1.7, 0, 0], ex: 1 }],
    [3, { r: [9, 0, -1.6], t: [10, 0, 24], y: 28, h: [0, -8], R: [116, -16, 0.92], W: [170, 6], L: [-52, 36, 1], O: [4, 30], a: [-3.6, 1.9, 0, 56], b: [11.6, -1.7, 0, 0], ex: 1 }],
  ]),
  /* a short one from behind the rim */
  fbkx: at4([
    [1, { r: [-0.4, 0, -3.4], t: [14, 0, 0], y: 14, h: [0, 0], R: [50, 22, 0.56], W: [-12, 12], L: [-16, 8, 0.36], O: [8, 2], a: [-3.4, 2, 0, 12], b: [3, -1.9, 0, 0] }],
    [2, { r: [5.4, 0, -2.6], t: [16, 0, 28], y: 28, h: [0, -4], R: [84, 10, 0.7], W: [20, 40], L: [-55, 8, 1], O: [6, 6], a: [-3, 1.9, 0, 46], b: [8.8, -1.7, 0, 0], ex: 1 }],
    [3, { r: [5.8, 0, -2.6], t: [15, 0, 30], y: 28, h: [0, -4], R: [86, 10, 0.7], W: [24, 42], L: [-57, 13, 1], O: [8, 16], a: [-3, 1.9, 0, 48], b: [8.8, -1.7, 0, 0], ex: 1 }],
  ]),
  /* under everything, the shield for a roof, at the shins */
  bkd: at4([
    [1, { r: [-1, 0, -6.6], t: [30, 0, 30], y: 20, R: [100, -28, 0.92], W: [148, -10], L: [-42, 50, 0.76], O: [0, 58], a: [-4, 2.2, 0, 40], b: [4.4, -2, 0, 0] }],
    [2, { r: [3.4, 0, -8.2], t: [36, 0, -10], y: -6, h: [0, -16], R: [16, -30, 1], W: [6, -8], L: [-8, 64, 0.76], O: [8, 68], a: [-5, 2.4, 0, 72], b: [8, -2.2, 0, 0], ex: 1 }],
    [3, { r: [3.6, 0, -8.4], t: [36, 0, -46], y: -20, h: [0, -16], R: [-42, -36, 0.95], W: [-112, -8], L: [32, 58, 0.76], O: [8, 64], a: [-5, 2.4, 0, 72], b: [8, -2.2, 0, 0], ex: 1 }],
  ]),
  /* on to it with both feet, side on, one hand out for balance */
  bkr: at4([
    [1, { r: [0, 0, 1.4], t: [16, 0, 20], y: 30, h: [-20, 0], R: [100, 40, 0.9], W: [140, 50], L: [-50, 20, 0.9], O: [0, -90], a: [-2.8, 1.4, 4.6, 14], b: [2.8, -1.2, 4.6, 6] }],
    [2, { r: [-0.4, 0, -4.8], t: [18, 0, 18], y: 46, h: [-44, 0], R: [84, 28, 1], W: [128, 44], L: [-68, 8, 1], O: [0, -90], a: [-3.8, 1.1, 1.9, 0], b: [3.8, -1, 1.9, 0], ex: 1 }],
    [3, { r: [-1.2, 0, -5.6], t: [24, 4, 22], y: 46, h: [-46, 0], R: [88, 40, 1], W: [134, 54], L: [-72, 20, 1], O: [0, -90], a: [-3.8, 1.1, 1.9, 0], b: [3.8, -1, 1.9, 0], ex: 1 }],
  ]),
  /* one foot down on the rim, up it comes, and round into the hand */
  bkrx: at4([
    [1, { r: [0.4, 0, -5], t: [24, 0, 10], y: 40, h: [-34, 0], R: [90, 10, 0.96], W: [140, 20], L: [-60, -10, 0.8], O: [0, -80], a: [-3.4, 1.8, 0, 40], b: [4.8, -1.4, 0, 0] }],
    [2, { r: [2.6, 0, -4], t: [16, 0, 24], y: 26, h: [-6, 0], R: [104, 0, 0.96], W: [150, 14], L: [-52, 14, 1], O: [10, 24], a: [-3.2, 2, 0, 46], b: [7.4, -1.8, 0, 0], ex: 1 }],
    [3, { r: [2.4, 0, -3.6], t: [14, 0, 22], y: 26, h: [-6, 0], R: [104, -4, 0.94], W: [152, 12], L: [-50, 16, 0.96], O: [14, 18], a: [-3.2, 2, 0, 42], b: [7, -1.8, 0, 0], ex: 1 }],
  ]),

  /* ---------- the two endings ---------- */
  /* the door: from the knees up, under the chin */
  fbke: at4([
    [1, { r: [0.6, 0, -7], t: [32, 0, -24], y: -16, h: [0, -14], R: [60, -30, 0.7], W: [104, 6], L: [18, -48, 0.6], O: [8, -14], a: [3.4, 2, 0, 0], b: [-3.4, -1.9, 0, 44] }],
    [2, { r: [5.8, 0, 0.2], t: [-6, 0, 30], y: 26, h: [0, -8], R: [104, -30, 0.92], W: [160, -20], L: [-54, 44, 1], O: [6, 46], a: [-2.6, 1.9, 0, 54], b: [8.4, -1.7, 0, 0], al: 1.6, ex: 1 }],
    [3, { r: [5.6, 0, 1], t: [-14, 0, 32], y: 28, h: [0, -16], R: [106, -34, 0.92], W: [164, -24], L: [-58, 70, 1], O: [8, 62], a: [-2.4, 1.9, 0.4, 60], b: [8.2, -1.7, 0, 10], al: 2.4, ex: 1 }],
  ]),
  /* the latch: once round behind the shield, and the sabre comes out of the far side */
  bkel: at4([
    [1, { r: [1, 0, -3.8], t: [14, 0, 58], y: 30, R: [100, 6, 0.94], W: [150, 10], L: [-86, 12, 0.7], O: [24, 10], a: [-3, 2, 0, 20], b: [4, -1.9, 0, 0], sp: 24 }],
    [1.5, { r: [2, 0, -3.4], t: [12, 0, 30], y: 10, R: [90, 6, 1], W: [96, 6], L: [-70, 8, 0.8], O: [-60, 6], a: [-2, 2, 0, 40], b: [3, -1.9, 0, 40], sp: -150, ex: 1 }],
    [2, { r: [5, 0, -3.4], t: [14, 6, -6], y: 0, R: [24, 5, 1], W: [22, 3], L: [-100, -42, 0.9], O: [-110, 0], a: [8.4, 1.8, 0, 0], b: [-3, -2, 0, 50], sp: -352, ex: 1 }],
    [3, { r: [5.2, 0, -4], t: [22, 0, -44], y: -14, R: [-38, -14, 0.96], W: [-94, -8], L: [-106, -44, 0.9], O: [-140, 0], a: [8.4, 1.8, 0, 0], b: [-3, -2, 0, 54], sp: -360, ex: 1 }],
    [4, { sp: -360 }],
  ]),
  /* the hilt on the boss: dinner */
  bkg: at4([
    [1, { r: [-0.4, 0, -2], t: [-2, 0, 24], y: 16, h: [0, 4], R: [82, 34, 1], W: [150, 56], L: [-40, 12, 0.94], O: [40, 6], a: [-3, 2, 0, 8], b: [3.4, -1.9, 0, 0] }],
    [2, { r: [1.8, 0, -2.6], t: [12, 0, -6], y: 0, h: [0, 8], R: [2, 10, 0.98], W: [84, 56], L: [-16, 12, 0.66], O: [58, 8], a: [-3, 2, 0, 20], b: [4.6, -1.9, 0, 0], ex: 1 }],
    [2.4, { r: [0.6, 0, -1.8], t: [-6, 0, 14], y: 8, h: [0, -8], R: [60, 40, 1], W: [130, 60], L: [-34, 16, 0.94], O: [44, 14], a: [-3, 2, 0, 10], b: [4, -1.9, 0, 0], ex: 4 }],
    [3, { r: [0.2, 0, -1.6], t: [-9, 0, 20], y: 12, h: [0, -10], R: [72, 46, 1], W: [140, 60], L: [-40, 18, 0.96], O: [40, 16], a: [-3, 2, 0, 8], b: [3.8, -1.9, 0, 0], ex: 4 }],
  ]),

  /* ---------- in the air ---------- */
  bka: at4([
    [1, { r: [0, 0, 1], t: [-6, 0, 44], y: 0, R: [96, 40, 0.92], W: [146, 50], L: [-46, 10, 0.72], O: [20, 10], a: [-2, 1.7, 4, 60], b: [3, -1.7, 7, 10] }],
    [2, { r: [0, 0, 1], t: [24, -4, -14], y: 0, R: [14, -2, 1], W: [0, -8], L: [-8, 20, 0.66], O: [20, 20], a: [-5, 1.6, 3, 70], b: [3, -1.6, 6, 20] }],
    [3, { r: [0, 0, 1], t: [30, -6, -52], y: 0, R: [-46, -36, 0.9], W: [-114, -28], L: [30, 20, 0.7], O: [20, 20], a: [-6, 1.6, 4, 70], b: [2, -1.6, 5, 30] }],
  ]),
  fbkb: at4([
    [1, { r: [0, 0, 1], t: [10, 0, -42], y: 0, R: [30, -40, 0.7], W: [80, 20], L: [20, -4, 0.46], O: [24, 0], a: [-4, 1.6, 4, 50], b: [0, -1.6, 6, 50] }],
    [2, { r: [0, 0, 1], t: [14, 0, 30], y: 0, R: [104, 0, 0.9], W: [160, 10], L: [-32, 5, 1], O: [8, 4], a: [2, 1.7, 6, 30], b: [-4, -1.6, 3, 60], ex: 1 }],
    [3, { r: [0, 0, 1], t: [10, 0, 50], y: 0, R: [112, 6, 0.9], W: [170, 16], L: [-72, 12, 1], O: [-24, 8], a: [3, 1.7, 6, 30], b: [-4.6, -1.6, 3, 66], ex: 1 }],
  ]),

  /* ---------- what every style has, this one's way ---------- */
  /* the shield, and the person behind it, straight up */
  fbks: at4([
    [1, { r: [-0.6, 0, -7], t: [36, 0, -20], y: -12, h: [0, -20], R: [70, -40, 0.8], W: [120, -10], L: [14, -52, 0.6], O: [8, -20], a: [-3.6, 2, 0, 34], b: [3.6, -1.9, 0, 0] }],
    [2, { r: [3.4, 0, 0.6], t: [-4, 0, 24], y: 18, h: [0, -14], R: [104, -40, 0.94], W: [160, -30], L: [-42, 50, 1], O: [6, 50], a: [4.4, 1.7, 3, 0], b: [-1, -1.8, 0, 62], ex: 1 }],
    [3, { r: [2, 0, 1.8], t: [-14, 0, 26], y: 16, h: [0, -24], R: [110, -46, 0.96], W: [168, -36], L: [-38, 84, 1], O: [6, 82], a: [1, 1.7, 5, 34], b: [-1, -1.8, 2, 76], al: 2, ex: 1 }],
  ]),
  /* both feet on it, all the way down */
  bkp: at4([
    [1, { r: [0, 0, -2.6], t: [18, 0, 10], y: 14, h: [0, 22], R: [76, 56, 0.98], W: [30, 78], L: [-64, 26, 1], O: [0, -90], a: [-2.2, 1.9, 1.8, 0], b: [2.4, -1.9, 1.8, 0] }],
    [2, { r: [0, 0, -7], t: [38, 0, 10], y: 14, h: [0, 8], R: [84, -4, 1], W: [116, 14], L: [-84, -14, 1], O: [0, -90], a: [-3.4, 2.4, 1.6, 0], b: [3.4, -2.4, 1.6, 0], ex: 1 }],
    [3, { r: [0, 0, -7.4], t: [42, 0, 10], y: 14, h: [0, 8], R: [84, -8, 1], W: [118, 10], L: [-84, -18, 1], O: [0, -90], a: [-3.4, 2.4, 1.6, 0], b: [3.4, -2.4, 1.6, 0], ex: 1 }],
  ]),
  /* their weapon goes out with the shield, and the sabre goes in where it was */
  bkc: at4([
    [1, { r: [1.4, 0, -2.8], t: [10, 0, 20], y: 14, R: [70, 4, 0.6], W: [0, 4], L: [-74, 14, 1], O: [-50, 10], a: [-2.4, 1.9, 0, 20], b: [4.4, -1.8, 0, 0] }],
    [2, { r: [7, 0, -4], t: [20, 0, -34], y: -22, R: [55, 4, 1], W: [0, 2], L: [-96, -36, 0.96], O: [-106, 4], a: [11.4, 1.6, 0, 0], b: [-4, -2, 0, 58], ex: 1 }],
    [2.6, { r: [7.2, 0, -4], t: [16, 0, -34], y: -22, R: [52, 14, 0.96], W: [0, 14], L: [-96, -36, 0.96], O: [-110, 4], a: [11.4, 1.6, 0, 0], b: [-4, -2, 0, 58], ex: 1 }],
    [3, { r: [5.6, 0, -3], t: [6, 0, 30], y: 10, R: [62, 24, 1], W: [112, 26], L: [-44, 8, 0.8], O: [12, 6], a: [8, 1.7, 0, 0], b: [-3.6, -2, 0, 40], ex: 1 }],
  ]),
  /* knock, knock on the rim; a salute; and the shield goes back on its strap */
  winK: { d: 2.5, stow: 0.62, k: [
    [0, { r: [0, 0, 0], t: [2, 0, 10], R: [40, 20, 0.74], W: [-20, 40], L: [-24, 10, 0.7], O: [46, 8] }],
    [0.07, { r: [0, 0, -0.4], t: [4, 0, 6], h: [0, 6], R: [24, 14, 0.7], W: [-52, 8], L: [-24, 12, 0.7], O: [46, 8] }],
    [0.13, { R: [40, 24, 0.74], W: [-14, 50], L: [-24, 10, 0.7], O: [46, 8] }],
    [0.2, { r: [0, 0, -0.4], t: [4, 0, 6], h: [0, 6], R: [24, 14, 0.7], W: [-52, 8], L: [-24, 12, 0.7], O: [46, 8] }],
    [0.28, { t: [-2, 0, 6], R: [44, 40, 0.8], W: [30, 78], L: [-40, -10, 0.7], O: [20, 0] }],
    [0.38, { t: [-3, 0, 0], h: [0, -2], R: [-6, 12, 0.5], W: [0, 89], L: [-50, -30, 0.7], O: [0, 0], ex: 3 }],
    [0.5, { t: [0, 0, 0], h: [0, 0], R: [-6, 12, 0.5], W: [0, 89], L: [-50, -30, 0.7], O: [0, 0], ex: 3 }],
    [0.6, { t: [4, 0, 10], h: [0, 6], R: [70, -30, 1], W: [90, -40], L: [-60, -60, 0.8], O: [-30, -10], ex: 4 }],
    [0.78, { r: [0, -0.4, 0.4], t: [-4, 0, 0], h: [-10, -4], R: [50, -62, 0.62], L: [-50, -62, 0.62], a: [0.6, 2.4, 0, 0], b: [-0.4, -2.2, 0, 0], ex: 4 }, 1],
    [1, { r: [0, -0.4, 0.4], t: [-5, 0, 0], h: [-10, -6], R: [50, -62, 0.62], L: [-50, -62, 0.62], a: [0.6, 2.4, 0, 0], b: [-0.4, -2.2, 0, 0], ex: 4 }],
  ] },

  /* ---------- techniques ---------- */
  /* skimmed off across the ground like a flat stone */
  bkt: at4([
    [1, { r: [-1, 0, -4.4], t: [24, 0, -56], y: -30, h: [40, 0], R: [66, 6, 0.7], W: [30, 40], L: [-58, -8, 0.96], O: [-70, 62], a: [3.6, 2, 0, 0], b: [-3.6, -2, 0, 34] }],
    [2, { r: [5.6, 0, -4], t: [26, 0, 22], y: 14, h: [0, 0], R: [104, -10, 0.92], W: [156, 10], L: [-36, 2, 1], O: [0, 84], a: [-2.8, 1.9, 0, 52], b: [9.2, -1.7, 0, 0], ex: 1 }],
    [3, { r: [5.8, 0, -4], t: [24, 0, 52], y: 24, h: [-6, 0], R: [112, -16, 0.92], W: [168, 8], L: [-14, 14, 1], O: [0, 84], a: [-2.8, 1.9, 0, 54], b: [9.2, -1.7, 0, 0], ex: 1 }],
  ]),
  /* nothing gets past this. Both arms, one shoulder and the chin behind it */
  bkfs: { d: 0.6, loop: 1, k: [
    [0, { r: [-1.6, 0, -5.4], t: [18, 0, 12], y: 22, h: [0, -2], R: [-14, 26, 0.7], W: [-60, 66], L: [-34, 36, 0.76], O: [16, 4], a: [-5, 2.2, 0, 40], b: [3.6, -2.2, 0, 0] }],
    [0.5, { r: [-1.8, 0, -5.7], t: [19, 0, 12], y: 22, h: [0, -2], R: [-14, 26, 0.7], W: [-60, 66], L: [-34, 35, 0.76], O: [16, 4], a: [-5, 2.2, 0, 40], b: [3.6, -2.2, 0, 0] }],
    [1, { r: [-1.6, 0, -5.4], t: [18, 0, 12], y: 22, h: [0, -2], R: [-14, 26, 0.7], W: [-60, 66], L: [-34, 36, 0.76], O: [16, 4], a: [-5, 2.2, 0, 40], b: [3.6, -2.2, 0, 0] }],
  ] },
  /* up! says the sabre */
  bkw: at4([
    [0.6, { r: [-0.4, 0, -4.4], t: [30, 0, 0], y: 0, h: [0, -10], R: [20, -50, 0.96], W: [0, -70], L: [-40, -20, 0.7], O: [10, 0], a: [-3, 2, 0, 20], b: [3.4, -2, 0, 0] }],
    [1, { r: [-0.2, 0, -5.6], t: [38, 0, 0], y: 0, h: [0, -16], R: [18, -56, 1], W: [0, -80], L: [-40, -30, 0.7], O: [10, -6], a: [-3.4, 2.2, 0, 26], b: [3.8, -2.2, 0, 0] }],
    [2, { r: [0.4, 0, 1], t: [-14, 0, 10], y: 6, h: [0, -20], R: [14, 86, 1], W: [0, 88], L: [-26, 30, 0.9], O: [10, 24], a: [-1.6, 2, 0, 30], b: [2.4, -2, 0, 0], ex: 1 }],
    [3, { r: [0.4, 0, 0.8], t: [-12, 0, 10], y: 6, h: [0, -20], R: [14, 86, 1], W: [0, 88], L: [-26, 24, 0.9], O: [10, 20], a: [-1.6, 2, 0, 24], b: [2.4, -2, 0, 0], ex: 1 }],
  ]),
  /* and forward, says the sabre; the legs go along */
  bkwm: { d: 0.44, loop: 1, gait: 1, k: [
    [0, { r: [0.6, 0, -1.8], t: [14, 0, -14], y: 0, h: [0, -4], R: [18, 14, 1], W: [0, 10], L: [-20, 14, 0.76], O: [10, 8], ex: 1 }],
    [0.5, { r: [0.6, 0, -2.6], t: [18, 0, -14], y: 0, h: [0, -4], R: [18, 6, 1], W: [0, 2], L: [-20, 10, 0.76], O: [10, 6], ex: 1 }],
    [1, { r: [0.6, 0, -1.8], t: [14, 0, -14], y: 0, h: [0, -4], R: [18, 14, 1], W: [0, 10], L: [-20, 14, 0.76], O: [10, 8], ex: 1 }],
  ] },
  /* and shut */
  bkws: at4([
    [1, { r: [-0.6, 0, 0], t: [-16, 0, 30], y: 16, h: [0, -10], R: [60, 80, 1], W: [150, 60], L: [-46, 24, 0.9], O: [10, 20], a: [-2.8, 1.9, 0, 24], b: [3.4, -1.9, 1.4, -8], ex: 1 }],
    [2, { r: [5, 0, -5.4], t: [42, 0, -20], y: -12, h: [0, -20], R: [26, -26, 1], W: [4, -22], L: [-96, -50, 0.9], O: [-110, -10], a: [9, 2, 0, 0], b: [-3.6, -2.1, 0, 60], ex: 1 }],
    [3, { r: [5.2, 0, -5.8], t: [46, 0, -26], y: -14, h: [0, -22], R: [18, -34, 1], W: [-6, -26], L: [-98, -52, 0.9], O: [-114, -10], a: [9, 2, 0, 0], b: [-3.6, -2.1, 0, 62], ex: 1 }],
  ]),
  /* flat on the top of the head */
  fbkf: at4([
    [1, { r: [0, 0, 1], t: [-16, 0, 10], y: 10, h: [0, -8], R: [74, -30, 0.8], W: [124, 0], L: [-18, 86, 1], O: [0, 60], a: [-1, 1.8, 2, 50], b: [3, -1.8, 3, 0], al: 5, ex: 1 }],
    [2, { r: [3.4, 0, -1.2], t: [20, 0, 18], y: 16, h: [0, -6], R: [100, -20, 0.9], W: [156, 6], L: [-32, 26, 1], O: [0, -56], a: [-2.6, 1.9, 0, 50], b: [7.4, -1.8, 0, 0], ex: 1 }],
    [3, { r: [3, 0, -0.8], t: [14, 0, 18], y: 16, h: [0, -6], R: [100, -16, 0.9], W: [156, 10], L: [-32, 40, 0.94], O: [4, -30], a: [-2.6, 1.9, 0, 46], b: [7, -1.8, 0, 0] }],
  ]),
  /* and then only a push, with one finger's worth of sabre */
  bkpk: at4([
    [1, { r: [-0.4, 0, 0.2], t: [-6, 0, 20], y: 10, h: [8, -2], R: [50, 6, 0.4], W: [10, 60], L: [-60, -40, 0.7], O: [-20, 0], a: [-1.6, 2, 0, 0], b: [1.6, -2, 0, 0], ex: 4 }],
    [2, { r: [1.2, 0, -0.4], t: [6, 0, -14], y: -6, h: [4, 2], R: [22, 6, 1], W: [0, 4], L: [-60, -44, 0.7], O: [-30, 0], a: [2.6, 1.9, 0, 0], b: [-1.8, -2, 0, 16], ex: 4 }],
    [3, { r: [1.2, 0, -0.4], t: [4, 0, -12], y: -6, h: [4, 0], R: [22, 8, 1], W: [0, 8], L: [-60, -44, 0.7], O: [-30, 0], a: [2.6, 1.9, 0, 0], b: [-1.8, -2, 0, 16], ex: 4 }],
  ]),
};
/** How it stands: small behind the rim, the sabre lying on top of it; and now and then two knocks on the shield. */
function bucklerReady(p, t, id) {
  const s = Math.sin(t * 2.3 + id),
    c = Math.cos(t * 2.3 + id),
    b = Math.abs(Math.sin(t * 3 + id)),
    q = (t * 0.17 + id * 0.3) % 1;
  p[2] += b * 0.55 - 0.35;
  p[0] += c * 0.4;
  p[26] += 6 * b;
  p[15] += s * 0.05;
  p[16] += c * 0.03;
  p[18] += c * 0.07;
  p[19] += s * 0.07;
  if (q < 0.1) {
    const k = Math.abs(Math.sin((q / 0.1) * TAU));
    p[19] += lerp(0.34, -0.12, k) * (q < 0.012 ? q / 0.012 : 1);
    p[18] -= 0.2 * k;
    p[2] -= 0.4 * k;
  }
}

/* ---------- pictures that belong to this style ---------- */
/** The air in front of a shield that has just been pushed into something: a flat ring standing across the blow, and a few streaks. */
function bump(e, r = 20, c = '#ffe9c0') {
  const s = e.look ? e.look.scale || 1 : 1,
    ca = Math.cos(e.aim),
    sa = Math.sin(e.aim) * 0.8;
  VFX.add({
    k: 'do', x: e.x + ca * 21 * s, y: e.y + sa * 21 * s, z: 15 * s + e.z, dur: 0.2,
    draw(g, x, y, u) {
      const k = 1 - (1 - u) * (1 - u),
        a = Math.atan2(sa, ca);
      for (const [q, col, w] of [[1, c, 2.6], [0.66, '#fff', 1.6]]) {
        g.globalAlpha = (1 - u) * 0.95;
        g.strokeStyle = col;
        g.lineWidth = w * (1 - u) + 0.4;
        g.beginPath();
        g.ellipse(x + ca * k * 9 * q, y + sa * k * 9 * q, r * (0.3 + k * 0.34) * q, r * (0.62 + k * 0.6) * q, a, 0, TAU);
        g.stroke();
      }
      g.globalAlpha = 1;
    },
  });
  VFX.streaks(e.x + ca * 20, e.y + sa * 20, 15 + e.z, e.aim, 5, 190, [c, '#fff'], 0.5, 0.16);
}
/** A shield lying on the air, turning: what is seen of it when it has been thrown. */
function plateFlat(g, x, y, q, r, w) {
  const E = (c, a, b, dy) => {
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(x, y + dy, a, b, 0, 0, TAU);
    g.fill();
  };
  E('#1b1330', r + 1, r * 0.44 + 1.2, 0.8);
  E(css(shade(w.sg || w.g || '#b9bfca', -0.3)), r, r * 0.44, 1);
  E(w.sg || w.g || '#b9bfca', r, r * 0.42, 0);
  E(w.s || '#8a5a34', r * 0.8, r * 0.33, -0.3);
  g.strokeStyle = w.s2 || '#f1ead6';
  g.lineWidth = 1.2;
  for (const k of [0, Math.PI / 2]) {
    const cx = Math.cos(q + k) * r * 0.74,
      cy = Math.sin(q + k) * r * 0.3;
    g.beginPath();
    g.moveTo(x - cx, y - cy - 0.4);
    g.lineTo(x + cx, y + cy - 0.4);
    g.stroke();
  }
  E('#fff6e0', r * 0.22, r * 0.14, -1);
}
/** Out it goes, from one of them to the next like a stone over water, and home again to wherever its owner is by then. */
function throwPlate(e, B1, B2, c) {
  const w = (e.look && e.look.wpn) || {},
    seen = new Set(),
    late = new Set(),
    aim = e.aim,
    all = kn(e, 'buckler.b1'),
    h = { k: 'fn', own: e, el: EL.steel, x: e.x + Math.cos(aim) * 10, y: e.y + Math.sin(aim) * 8, z: 13, t: 0, dur: 7, q: 0, n: 0, dry: 0, u: 0, back: 0, bt: 0 };
  /** Where to next? The nearest one who has not had it yet, or on along the line for a while. */
  const next = () => {
    let b = null,
      bd = h.n ? 128 : 190;
    for (const v of R.ents) {
      if (!hostile(e, v) || v.kind === 'thing' || v.dead || v.gone || v.st === 'held' || seen.has(v)) continue;
      const d = dist(h, v) * (h.n || Math.abs(angDiff(aim, Math.atan2(v.y - h.y, v.x - h.x))) < 0.7 ? 1 : 3);
      if (d < bd) {
        bd = d;
        b = v;
      }
    }
    if (h.n >= (all ? 9 : 6) || (!b && ++h.dry > 3)) return void (h.back = 1);
    h.x0 = h.x;
    h.y0 = h.y;
    h.z0 = h.z;
    h.to = b;
    h.x1 = b ? b.x : h.x + Math.cos(aim) * 46;
    h.y1 = b ? b.y + 1 : h.y + Math.sin(aim) * 39;
    if (!b && solid(R.z, h.x1, h.y1, 'swim')) return void (h.back = 1);
    h.u = 0;
    h.d = clamp(hypot(h.x1 - h.x, h.y1 - h.y) / 430, 0.1, 0.32);
  };
  h.fn = (_, dt) => {
    if (e.dead || e.gone || e.plate !== h) return false;
    if (dt <= 0) return true;
    h.q += dt * 24;
    if (h.back) {
      const dx = e.x - h.x,
        dy = e.y - h.y,
        D = hypot(dx, dy) || 1,
        v = Math.min(620, 240 + (h.bt += dt) * 900) * dt;
      h.z += (13 + e.z - h.z) * Math.min(1, dt * 7);
      if (D < Math.max(11, v)) {
        e.plate = null;
        Snd.play('thunk');
        VFX.add({ k: 'pop', x: e.x, y: e.y, z: 14 + e.z, r: 20, dur: 0.18, c });
        if (kn(e, 'buckler.b2')) {
          gongRing(e, 82, c, e.z);
          artHit(e, blowOf(e, MV.skCatch), null, e.x, e.y);
          e.cd.buckler1 = Math.max(0, (e.cd.buckler1 || 0) - 2);
          kick(-Math.PI / 2, 3);
        }
        return false;
      }
      h.x += (dx / D) * v;
      h.y += (dy / D) * v;
      artHit(e, B2, null, h.x, h.y, late);
      return true;
    }
    h.u = Math.min(1, h.u + dt / h.d);
    if (h.to && !h.to.dead) {
      h.x1 += (h.to.x - h.x1) * Math.min(1, dt * 9);
      h.y1 += (h.to.y + 1 - h.y1) * Math.min(1, dt * 9);
    }
    h.x = lerp(h.x0, h.x1, h.u);
    h.y = lerp(h.y0, h.y1, h.u);
    h.z = lerp(h.z0, h.to ? 13 : 2, h.u) + Math.sin(Math.PI * h.u) * (h.n ? 15 : 3);
    if (often(40, dt)) part(h.x, h.y, h.z, { c, l: 0.2, s: 1.2, gl: 1 });
    if (h.u >= 1) {
      h.n++;
      if (h.to) seen.add(h.to);
      const m = Object.assign({}, B1, { d: B1.d * (all ? 1 : 1 - 0.07 * h.n) });
      let any = 0;
      if (h.to && strike(e, h.to, m, h.x0, h.y0)) any++;
      if (any && e.kind === 'player') onPlayerHit(m, any);
      Snd.play('thunk');
      VFX.add({ k: 'ring', x: h.x, y: h.y, z: h.z, r: 26, dur: 0.22, c });
      if (!h.to) VFX.dust(h.x, h.y, 5, 60);
      next();
    }
    return true;
  };
  h.draw = (g, x, y) => {
    g.fillStyle = 'rgba(16,12,34,.32)';
    g.beginPath();
    g.ellipse(x, y, 7, 3, 0, 0, TAU);
    g.fill();
    VFX.crescent(g, x, y - h.z, 13, 0.5, h.q - 2.4, h.q, 5, c, 0.7);
    VFX.crescent(g, x, y - h.z, 13, 0.5, h.q + 0.7, h.q + 3.1, 5, '#fff', 0.5);
    plateFlat(g, x, y - h.z, h.q, 8.4, w);
  };
  next();
  if (h.back) return;
  e.plate = h;
  R.haz.push(h);
}
/** The whole street has heard it: rings going out from the shield. */
function gongRing(e, r, c = '#ffe08a', z = 0) {
  Snd.play('gong');
  const x = e.x + Math.cos(e.aim) * 12,
    y = e.y + Math.sin(e.aim) * 10;
  for (let i = 0; i < 3; i++)
    VFX.add({
      k: 'do', x, y, z, dur: 0.42 + i * 0.12,
      draw(g, X, Y, u) {
        const k = 1 - (1 - u) ** 2.2,
          q = r * k * (1 - i * 0.12);
        g.strokeStyle = i ? c : '#fff';
        for (let j = 0; j < 2; j++) {
          // it wavers as it goes, the way sound does over water
          g.globalAlpha = (1 - u) * (j ? 0.45 : 0.9);
          g.lineWidth = (j ? 5 : 1.8) * (1 - u) + 0.4;
          g.beginPath();
          for (let a = 0; a <= 40; a++) {
            const w = (a / 40) * TAU,
              v = q + Math.sin(w * 12 + u * 20) * 2.2 * (1 - u);
            g.lineTo(X + Math.cos(w) * v, Y - 6 + Math.sin(w) * v * 0.62);
          }
          g.stroke();
        }
        g.globalAlpha = 1;
      },
    });
  shake(3.5);
  kick(e.aim, 3);
}

/* ---------- the style ---------- */
Object.assign(SFX, {
  /** A round shield meeting something. */
  thunk: S => {
    S.noise(0.05, 1100, 0.42, 1.1);
    S.tone(250, 120, 0.13, 'triangle', 0.32);
    S.tone(610, 570, 0.24, 'sine', 0.1);
  },
  /** And being struck like a gong. */
  gong: S => {
    S.noise(0.05, 2600, 0.3, 0.7);
    [118, 177, 236, 311, 398, 523].forEach((f, i) => S.tone(f, f * 0.985, 2.3 - i * 0.28, 'sine', 0.34 / (1 + i * 0.7)));
    S.tone(119.5, 117, 2, 'sine', 0.2, 0.02);
  },
});
Object.assign(ANIM, {
  /* rung like a bell oneself: bolt upright, and trembling */
  stiff: { d: 0.09, loop: 1, k: [
    [0, { r: [0, 0, 0.5], t: [0, 2.4, 0], h: [0, -4], R: [88, -84, 1], L: [-88, -84, 1], W: [60, -40], a: [0.2, 1.2, 0, 0], b: [0.2, -1.2, 0, 0], ex: 2 }],
    [0.5, { r: [0, 0, 0.5], t: [0, -2.4, 0], h: [0, -4], R: [88, -84, 1], L: [-88, -84, 1], W: [60, -40], a: [0.2, 1.2, 0, 0], b: [0.2, -1.2, 0, 0], ex: 2 }],
    [1, { r: [0, 0, 0.5], t: [0, 2.4, 0], h: [0, -4], R: [88, -84, 1], L: [-88, -84, 1], W: [60, -40], a: [0.2, 1.2, 0, 0], b: [0.2, -1.2, 0, 0], ex: 2 }],
  ] },
});
addStyle('buckler', {
  n: 'Sabre and buckler',
  blurb: 'A round shield does half the work. Blocking costs little, light attack from behind it is a shove with the door, and a parry is worth more than a string.',
  play: 'Defensive, built on counters',
  good: 'Whoever attacks first, and crowds: the shield does not mind how many there are.',
  bad: 'Short arms and light cuts. Somebody patient, far away, is a long afternoon.',
  verb: 'shuts out',
  late: 'There is a cook on Cinderquay who has held a kitchen against a whole company with the lid of a pot. She may show you how.',
  first: 'potlid',
  wall: 0.5,
  l: ['bk1', 'bk2', 'fbk3', 'bk4'],
  h: 'fbkh',
  e: 'bke',
  g: 'bkg',
  d: 'bkd',
  r: 'bkr',
  x: 'fbkx',
  c: 'bkc',
  a: ['bka', 'fbkb'],
  anim: BUCKLER,
  mv: {
    bk1: { an: 'bk1', k: 'arc', w: 0.12, r: 0.25, d: 0.9, rg: 34, a: 130, st: 90, kb: 50, mg: 46 },
    bk2: { an: 'bk2', k: 'arc', w: 0.115, r: 0.25, d: 0.92, rg: 34, a: 140, st: 110, kb: 50, mg: 46 },
    fbk3: { an: 'fbk3', k: 'arc', w: 0.12, r: 0.27, d: 0.84, rg: 30, a: 100, st: 150, kb: 60, po: 1.8, stun: 0.3, hk: 'blunt', mg: 50, on: e => bump(e, 18) },
    bk4: { an: 'bk4', k: 'line', w: 0.18, r: 0.35, d: 1.75, rg: 54, wd: 20, st: 220, kb: 210, po: 1.7, big: 1, hk: 'pierce', mg: 64 },
    fbkh: { an: 'fbkh', k: 'arc', w: 0.27, r: 0.42, d: 2, rg: 36, a: 120, st: 320, le: 0.13, kb: 300, po: 3, big: 1, chg: 1, cov: 1, hk: 'blunt', mg: 74, on: e => (bump(e, 30), VFX.dust(e.x, e.y, 6, 80), Snd.play('thunk')) },
    fbkx: { an: 'fbkx', k: 'arc', w: 0.075, r: 0.24, d: 0.7, rg: 29, a: 120, st: 150, kb: 80, po: 1.9, stun: 0.45, hk: 'blunt', mg: 46, on: e => bump(e, 18) },
    bkd: { an: 'bkd', k: 'arc', w: 0.12, r: 0.3, d: 1.15, rg: 38, a: 180, st: 260, kb: 20, lift: 116, po: 1.5, mg: 66 },
    bkg: { an: 'bkg', k: 'circle', w: 0.3, r: 0.42, d: 1.3, rg: 76, st: 60, kb: 40, stun: 1.5, po: 3.6, hk: 'blunt', tall: 90, ns: 1, plain: 1, on: e => gongRing(e, 84) },
    bkc: { an: 'bkc', k: 'arc', w: 0.06, r: 0.32, d: 3.3, rg: 52, a: 110, st: 220, kb: 240, po: 6, big: 1, hk: 'pierce', mg: 66 },
    bka: { an: 'bka', k: 'arc', w: 0.08, r: 0.17, d: 0.82, rg: 35, a: 180, kb: 14, lift: 122, mg: 42 },
    fbkb: { an: 'fbkb', k: 'arc', w: 0.085, r: 0.18, d: 0.86, rg: 31, a: 140, kb: 18, lift: 140, po: 1.4, hk: 'blunt', mg: 42, on: e => bump(e, 15) },
    /* played as little scripts */
    bke: { an: 'fbke', art: 'latch', d: 2.9, show: { k: 'arc', w: 0.16, r: 0.34, d: 2, rg: 36, a: 110, st: 200, kb: 60, lift: 190, big: 1, mg: 40 } },
    bkr: { an: 'bkr', art: 'sledge', d: 2.2, show: { k: 'line', w: 0.2, r: 0.5, d: 1.8, rg: 60, wd: 30, st: 420, kb: 120, big: 1 } },
    latch1: { an: 'fbke', k: 'arc', d: 0.9, rg: 34, a: 120, kb: 0, lift: 176, po: 1.8, hk: 'blunt' },
    latch2: { an: 'bkel', k: 'circle', d: 2, rg: 44, kb: 230, po: 2.4, big: 1, tall: 90 },
    sled1: { an: 'bkr', k: 'circle', d: 0.8, rg: 20, kb: 40, lift: 150, po: 1.5, hk: 'blunt' },
    sled2: { an: 'bkrx', k: 'arc', d: 1.3, rg: 40, a: 160, kb: 210, po: 2.2, big: 1, hk: 'blunt' },
    knock1: { an: 'fbkx', k: 'arc', d: 0.65, rg: 32, a: 110, kb: 0, stun: 0.5, po: 1.7, hk: 'blunt' },
    knock2: { an: 'fbkh', k: 'arc', d: 2.3, rg: 44, a: 120, kb: 360, po: 4.6, big: 1, gb: 1, hk: 'blunt' },
    skip1: { an: 'bkt', k: 'circle', d: 1.15, rg: 20, kb: 40, stun: 0.35, po: 1.5, hk: 'blunt', tall: 80 },
    skip2: { an: 'bkt', k: 'circle', d: 0.5, rg: 15, kb: 20, po: 0.8, hk: 'blunt', ns: 1 },
    stop1: { an: 'fbkh', k: 'circle', d: 1.4, rg: 62, kb: 260, po: 3.4, big: 1, hk: 'blunt', tall: 80 },
    wall1: { an: 'bkwm', k: 'circle', ns: 1, d: 0.5, rg: 40, kb: 60, po: 1, hk: 'blunt', tall: 200 },
    wall2: { an: 'bkws', k: 'circle', d: 4.4, rg: 90, kb: 200, po: 9, big: 1, hk: 'blunt', tall: 200 },
  },
  stance: { r: [-0.6, 0, -1.8], t: [9, 0, 16], y: 24, h: [-4, 0], R: [44, 20, 0.58], W: [-10, 9], L: [-36, 0, 0.84], O: [34, 6], a: [-3.4, 2, 0, 12], b: [3.2, -1.9, 0, 0] },
  ready: bucklerReady,
  guard: { r: [-1.2, 0, -3.2], t: [16, 0, 14], y: 24, h: [0, 0], R: [50, 34, 0.6], W: [-18, 14], L: [-30, 24, 0.86], O: [44, 5], a: [-3.8, 2.1, 0, 20], b: [3.2, -2, 0, 0] },
  pace: { lift: 0.98, lean: 7, bob: 0.9, sway: 1, wide: 1.1 },
  carry: { R: [136, -24, 0.9], W: [170, 6], L: [-34, 4, 0.66], O: [26, 4], g: 0 },
  as: { rise: 'fbks', plunge: 'bkp', win: 'winK', spin: 'bkel', bl1: 'bk1', bl2: 'bk2', bl3: 'bk4', gun: 'throw' },
  span: [3, 17],
  len: 17,
  pitch: 2150,
  kind: 'cut',
  ends: ['Door and Latch', 'Dinner Gong'],
  final: 'Closing Time',
  last: 'fbkh',
  /* flat on the top of the head. They stand there, rung like a bell; one push will do */
  *fin(p, v) {
    lineUp(p, v, 25);
    act(p, 'fbkf');
    act(v, 'stagger');
    Snd.play('jump2');
    yield 0.2;
    Snd.play('gong');
    Snd.hit('blunt', 1, 0);
    VFX.hit(v, Math.PI / 2, MV.fbk3, EL.steel, 'blunt', 1);
    const top = 31 * ((v.look && v.look.scale) || 1);
    for (let i = 0; i < 3; i++) VFX.add({ k: 'ring', x: v.x, y: v.y, z: top, r: 34 + i * 16, dur: 0.3 + i * 0.12, c: i ? '#ffe08a' : '#fff' });
    hitstop(0.1);
    shake(5);
    kick(Math.PI / 2, 7);
    act(v, 'stiff');
    yield 0.62;
    act(p, 'bkpk');
    yield 0.21;
    Snd.play('ting');
    num(v.x, v.y, 44, 'tok', '#ffe9c0');
    yield 0.12;
    return [p.aim, 150, 60];
  },
  arts: [
    { nm: 'Door Knocker', art: 'knocker', ic: 'bknock', cd: 5, far: 120, c: '#ffd98a', d: 'Knock. Knock. And then the whole door, straight through any guard.' },
    { nm: 'Skipping Plate', art: 'skip', ic: 'bskip', cd: 7, far: 200, c: '#cfe4ff', d: 'The shield skips from one head to the next, up to six of them, and comes home. Until it does, your guard is only a sabre.' },
    { nm: 'Full Stop', art: 'stop', ic: 'bstop', cd: 11, far: 120, c: '#ffe08a', d: 'Behind the shield nothing gets through, not even the red ones. Press again, or wait, and all of it goes back at once.' },
    { nm: 'Harbour Wall', art: 'wall', ic: 'bwall', far: 200, c: '#ffd98a', pose: 'bkw', d: 'Seven shields the size of a gate come up out of the ground, take five steps forward, and shut.' },
  ],
  art: {
    /* ---------- the ending, and out of a run ---------- */
    *latch(e, m, t, a) {
      const B1 = blowOf(e, MV.latch1),
        B2 = blowOf(e, MV.latch2);
      play(e, 'fbke', 0.17, 0.2);
      yield 0.08;
      yield* stepIn(e, t, 22, 40, 0.09);
      e.mv = null;
      yield* land(e);
      Snd.swing('fists', 1);
      artHit(e, B1);
      bump(e, 22);
      Snd.play('thunk');
      kick(-Math.PI / 2, 4);
      yield 0.13;
      play(e, 'bkel', 0.19, 0.36);
      yield 0.09;
      e.mv = B2;
      Snd.swing('buckler', 1);
      yield* land(e);
      artHit(e, B2);
      kick(e.aim, 5);
      yield 0.16;
      a.soft = 1;
      yield 0.1;
      a.soft = 2;
      yield 0.12;
    },
    *sledge(e, m, t, a) {
      const B1 = blowOf(e, MV.sled1),
        B2 = blowOf(e, MV.sled2),
        d = t ? clamp(dist(e, t) + 40, 110, 190) : 150,
        seen = new Set();
      play(e, 'bkr', 0.12, 0.2, 0.9, 0.5);
      Snd.play('jump2');
      a.thru = 1;
      yield* land(e);
      Snd.play('thunk');
      Snd.play('skid');
      VFX.dust(e.x, e.y, 9, 90);
      e.inv = Math.max(e.inv, 0.2);
      yield* glide(e, d, 0.46, (u, dt, stopped) => {
        e.z = Math.abs(Math.sin(u * Math.PI * 3)) * 2.2 * (1 - u);
        const n = seen.size;
        artHit(e, B1, null, undefined, undefined, seen);
        if (seen.size > n) Snd.play('thunk');
        if (often(80, dt)) part(e.x - Math.cos(e.aim) * 9 + rnd.r(-4, 4), e.y - Math.sin(e.aim) * 6 + rnd.r(-2, 2), 1, { k: 1, vx: -Math.cos(e.aim) * rnd.r(30, 120), vy: -Math.sin(e.aim) * rnd.r(20, 80) + rnd.r(-30, 30), vz: rnd.r(20, 90), g: 380, c: rnd() < 0.4 ? '#fff' : '#ffd98a', l: rnd.r(0.16, 0.34), s: 1.3, gl: 1 });
        if (often(34, dt)) VFX.dust(e.x, e.y, 1, 30);
        if (stopped && u > 0.12) return false;
      }, u => 1 - (1 - u) ** 1.6);
      e.z = 0;
      a.thru = 0;
      play(e, 'bkrx', 0.08, 0.3);
      yield* land(e);
      artHit(e, B2);
      bump(e, 24);
      Snd.play('thunk');
      kick(e.aim, 4);
      yield 0.12;
      a.soft = 1;
      yield 0.1;
      a.soft = 2;
      yield 0.12;
    },

    /* ---------- techniques ---------- */
    *knocker(e, m, t, a) {
      const B1 = blowOf(e, MV.knock1),
        B2 = blowOf(e, MV.knock2);
      a.arm = 0.5;
      for (let i = 0; i < (kn(e, 'buckler.a1') ? 3 : 2); i++) {
        play(e, 'fbkx', i ? 0.1 : 0.14, 0.2);
        yield 0.05;
        yield* stepIn(e, t, 21, i ? 20 : 84, i ? 0.04 : 0.08);
        yield* land(e);
        const n = artHit(e, B1);
        bump(e, 18, m.c);
        Snd.play('thunk');
        num(e.x + Math.cos(e.aim) * 22, e.y + Math.sin(e.aim) * 16, 47, i > 1 ? 'Who is it?' : 'Knock.', m.c);
        if (n) kick(e.aim, 3);
        yield 0.1;
        reaim(e, 90);
      }
      play(e, 'fbkh', 0.24, 0.42);
      yield 0.13;
      Snd.play('dash');
      a.gho = 1;
      yield* stepIn(e, t, 22, 70, 0.1);
      a.gho = 0;
      yield* land(e);
      const n = artHit(e, B2);
      bump(e, 40, m.c);
      bump(e, 28, '#fff');
      Snd.play('big');
      Snd.play('gong');
      if (kn(e, 'buckler.a2')) {
        // the door, and whatever it was fastened to
        artHit(e, blowOf(e, MV.skHinge), null, undefined, undefined, new Set(foesIn(e, 44)));
        const q = { x: e.x, y: e.y, z: e.z, aim: e.aim, look: e.look };
        for (let i = 1; i < 5; i++)
          later(i * 0.035, () => {
            bump(Object.assign({}, q, { x: q.x + Math.cos(q.aim) * 27 * i, y: q.y + Math.sin(q.aim) * 23 * i }), 36 + i * 5, i % 2 ? m.c : '#fff');
            VFX.dust(q.x + Math.cos(q.aim) * (27 * i + 20), q.y + Math.sin(q.aim) * (23 * i + 16), 4, 110);
          });
        Snd.play('crash');
      }
      quake(e.x + Math.cos(e.aim) * 22, e.y + Math.sin(e.aim) * 16, 24, m.c, 6);
      kick(e.aim, 8);
      if (n) R.impact = Math.max(R.impact, 0.06);
      a.arm = 0;
      yield 0.18;
      a.soft = 1;
      yield 0.12;
      a.soft = 2;
      yield 0.14;
    },
    *skip(e, m, t, a) {
      const B1 = blowOf(e, MV.skip1),
        B2 = blowOf(e, MV.skip2);
      play(e, 'bkt', 0.2, 0.32);
      e.vx += Math.cos(e.aim) * 60;
      e.vy += Math.sin(e.aim) * 50;
      yield* land(e);
      Snd.swing('buckler', 1);
      Snd.play('whistle');
      throwPlate(e, B1, B2, m.c);
      kick(e.aim, 3);
      a.soft = 1;
      yield 0.14;
      a.soft = 2;
      yield 0.16;
    },
    *stop(e, m, t, a) {
      const S = { n: 0, k: 0, on: 0, off: 0 },
        dome = {
          k: 'do', x: e.x, y: e.y, z: 0, dur: 9,
          draw(g, X, Y, u, h) {
            const x = X + e.x - h.x,
              y = Y + e.y - h.y - 14,
              q = Math.atan2(Math.sin(e.aim) * 0.8, Math.cos(e.aim)),
              r = 19 + S.k * 5 + Math.sin(R.t * 22) * 0.5;
            for (const [w, c, o, d] of [[7, m.c, 0.28, 0], [2, '#fff', 0.85, 0], [1, m.c, 0.6, 5]]) {
              g.strokeStyle = c;
              g.lineWidth = w * (0.7 + S.k * 0.8);
              g.globalAlpha = o * S.on * (0.6 + S.k * 0.4);
              g.beginPath();
              g.ellipse(x, y, r + d, (r + d) * 0.92, q, -1.15, 1.15);
              g.stroke();
            }
            // one light for everything it has swallowed
            for (let i = 0; i < S.n; i++) {
              const p = -0.95 + (i / 7) * 1.9;
              VFX.star(g, x + Math.cos(q + p) * (r + 9), y + Math.sin(q + p) * (r + 9), 3.4 + S.k * 2, 4, R.t * 3 + i, 0.4, '#fff3c0');
            }
            g.globalAlpha = 1;
          },
        };
      const walk = kn(e, 'buckler.c1');
      let going = 0,
        met = -9;
      play(e, 'bkfs');
      Snd.play('thunk');
      e.vx = e.vy = 0;
      a.on = (by, v, mv, dir, shot) => {
        met = R.t;
        S.n = Math.min(8, S.n + (mv.big ? 2 : 1));
        S.k = 1;
        // it is always already there, whichever side they come from
        e.aim = dir + Math.PI;
        e.f = Math.cos(e.aim) >= -0.01 ? 1 : -1;
        Snd.play(mv.big ? 'clang' : 'block');
        Snd.tone(300 + S.n * 60, 300 + S.n * 60, 0.3, 'triangle', 0.12);
        VFX.block(e, dir, mv.big);
        shake(mv.big ? 3 : 1.4);
        kick(dir, 3);
        hitstop(0.03);
        return shot ? 'reflect' : false;
      };
      VFX.add(dome);
      try {
        yield* passing(1.7, (u, dt) => {
          S.on = Math.min(1, S.on + dt * 8);
          S.k = Math.max(0, S.k - dt * 5);
          e.vx = e.vy = 0;
          if (walk) {
            const s = In.move(),
              on = s.m > 0.15;
            if (on) {
              moveIn(R.z, e, s.x * 66 * dt, s.y * 56 * dt, e.mode);
              e.mvA = R.t;
              if (R.t - met > 0.35) {
                e.aim += clamp(angDiff(e.aim, Math.atan2(s.y, s.x)), -6 * dt, 6 * dt);
                e.f = Math.cos(e.aim) >= -0.01 ? 1 : -1;
              }
            }
            if (on !== !!going) {
              going = on ? 1 : 0;
              play(e, on ? 'bkwm' : 'bkfs');
            }
          }
          if (u > 0.16 && (pressed() || S.n >= 8)) return false;
        });
        for (const b of ['light', 'heavy', 's1', 's2', 's3']) In.eat(b);
        reaim(e, 120);
        play(e, 'fbkh', 0.13, 0.44);
        yield 0.05;
        a.on = null;
        a.arm = 0.8;
        e.inv = Math.max(e.inv, 0.2);
        yield* land(e);
      } finally {
        dome.dur = 0.001;
      }
      const B = blowOf(e, Object.assign({}, MV.stop1, { d: MV.stop1.d + S.n * 0.55, rg: MV.stop1.rg + S.n * 7 })),
        x = e.x + Math.cos(e.aim) * 14,
        y = e.y + Math.sin(e.aim) * 10;
      artHit(e, B);
      bump(e, 34 + S.n * 3, m.c);
      VFX.add({ k: 'ring', x, y, z: 10, r: B.rg, dur: 0.34, c: m.c });
      if (S.n) {
        VFX.add({ k: 'ring', x, y, z: 10, r: B.rg * 0.7, dur: 0.3, c: '#fff' });
        quake(x, y, 20 + S.n * 3, m.c, 5 + S.n * 0.6);
        flash(0.12 + S.n * 0.04, m.c);
        num(e.x, e.y, 46, `Returned: ${S.n}`, m.c, 1);
        if (kn(e, 'buckler.c2')) {
          const Q = blowOf(e, MV.skSend),
            n = Math.min(6, S.n);
          for (let i = 0; i < n; i++) later(0.05 + i * 0.05, () => !e.dead && shot(e, Q, e.aim + (i - (n - 1) / 2) * 0.42, { dur: 1, z: 15 }));
        }
        R.impact = Math.max(R.impact, 0.04 + S.n * 0.008);
        Snd.play('gong');
      }
      Snd.play('big');
      kick(e.aim, 6);
      a.arm = 0;
      yield 0.18;
      a.soft = 1;
      yield 0.12;
      a.soft = 2;
      yield 0.14;
    },
    *wall(e, m, t, a) {
      const B1 = blowOf(e, MV.wall1),
        B2 = blowOf(e, MV.wall2),
        w = (e.look && e.look.wpn) || {},
        x0 = e.x,
        y0 = e.y,
        ca = Math.cos(e.aim),
        sa = Math.sin(e.aim),
        N = 7,
        GAP = 25,
        H = 47,
        slot = PUP.mkSlot(),
        // seen from the side they would be nothing but edges: there they stand a little open, like shutters
        open = 0.95 * ca * ca * (ca < 0 ? -1 : 1),
        S = { d: 30, tilt: 0, sig: -1, gone: 0 },
        row = [];
      /** All seven are the same shield, so one picture does for all of them. */
      const face = () => {
        if (S.sig !== S.tilt) FIG.giant(slot, w, Math.atan2(sa, ca) + open * (1 - S.tilt / 90), (S.sig = S.tilt));
        return slot;
      };
      const along = v => (v.x - x0) * ca + ((v.y - y0) * sa) / 0.85,
        aside = v => Math.abs(-(v.x - x0) * sa + (v.y - y0) * ca);
      // a captain does not get swept along like everybody else: the wall comes up against them, and grinds
      const caps = foesIn(e, 330).filter(v => v.kind === 'boss'),
        inWay_ = v => !v.dead && !v.gone && aside(v) < (N * GAP) / 2 + 10 && along(v) > S.d - 36,
        stop = () => caps.reduce((n, v) => (inWay_(v) ? Math.min(n, along(v) - 10) : n), 1e9);
      S.d = clamp(stop(), 16, 30);
      const place = () => {
        for (const q of row) {
          q.x = x0 + ca * S.d - sa * q.o;
          q.y = y0 + sa * S.d * 0.85 + ca * q.o * 0.8;
        }
      };
      ultOn(e, a, '#2a2a4c', 0.46);
      e.vx = e.vy = 0;
      R.focus = { x: x0 + ca * 46, y: y0 + sa * 40, art: 1 };
      R.zoomT = 0.82;
      try {
        play(e, 'bkw', 0.4, 0.3, 0.8);
        yield* land(e);
        Snd.play('gong');
        Snd.play('stone');
        shake(6);
        flash(0.2, m.c);
        for (let i = 0; i < N; i++) {
          const o = (i - (N - 1) / 2) * GAP;
          row.push(
            mkThing({
              what: 'gate', x: x0, y: y0, o, rad: 0, ours: false, hp: 1e9, inv: 1e9, up: 0, dl: Math.abs(o) / 420,
              draw(g, X, Y, q) {
                if (q.up <= 0) return;
                const k = q.up < 1 ? 1 - (1 - q.up) ** 3 * Math.cos(q.up * 5) : 1,
                  hid = (1 - Math.min(1, k)) * H;
                g.globalAlpha = 1 - S.gone;
                g.fillStyle = 'rgba(16,12,34,.34)';
                g.beginPath();
                g.ellipse(X + ca * S.tilt * 0.26, Y + sa * S.tilt * 0.12, 13 + Math.abs(sa) * 11 + S.tilt * 0.1, 7 + Math.abs(ca) * 4, 0, 0, TAU);
                g.fill();
                PUP.put(g, face(), X, Y + hid, 1, hid + 0.01);
                g.globalAlpha = 1;
              },
            }),
          );
        }
        place();
        for (const q of row) {
          VFX.decal(q.x, q.y, 15);
          VFX.dust(q.x, q.y, 6, 70);
        }
        const inWay = foesIn(e, 330).slice(0, 24);
        yield* passing(0.42, (u, dt) => {
          for (const q of row) q.up = clamp((u * 0.42 - q.dl) / 0.24, 0, 1);
          if (often(40, dt)) {
            const q = rnd.pick(row);
            part(q.x + rnd.r(-14, 14), q.y + 2, 2, { vx: rnd.r(-40, 40), vz: rnd.r(60, 150), g: 380, c: rnd.pick(['#8a7a6a', '#c9b89a', '#5f5348']), l: 0.5, s: rnd.r(1.5, 3) });
          }
        });
        for (const q of row) q.up = 1;
        // and five steps forward
        play(e, 'bkwm');
        for (let i = 0; i < 5; i++) {
          const d0 = S.d;
          Snd.play('stone');
          yield* passing(0.15, (u, dt) => {
            S.d = Math.max(S.d, Math.min(stop(), d0 + 27 * (u * (2 - u))));
            place();
            e.mvA = R.t;
            if (along(e) < S.d - 16) moveIn(R.z, e, ca * 175 * dt, sa * 150 * dt, e.mode);
            for (const v of caps) if (inWay_(v) && along(v) < S.d + 18) moveIn(R.z, v, ca * 62 * dt, sa * 53 * dt, v.mode);
            R.focus.x = x0 + ca * (S.d + 10);
            R.focus.y = y0 + sa * (S.d + 10) * 0.85;
            for (const v of inWay) {
              if (v.dead || v.gone || aside(v) > (N * GAP) / 2 + 12) continue;
              const s = along(v);
              if (s > S.d - 34 && s < S.d + 16 && v.kind !== 'boss') moveIn(R.z, v, ca * (S.d + 16 - s) * 0.5, sa * (S.d + 16 - s) * 0.42, v.mode);
            }
          });
          e.mv = null;
          let any = 0;
          for (const v of inWay) {
            const s = along(v);
            if (!v.dead && !v.gone && aside(v) < (N * GAP) / 2 + 12 && s > S.d - 30 && s < S.d + 34 && strike(e, v, B1, v.x - ca * 20, v.y - sa * 16)) any++;
          }
          if (any) onPlayerHit(B1, Math.min(3, any));
          Snd.play('thunk');
          shake(4);
          kick(e.aim, 3);
          for (const q of row) VFX.dust(q.x + ca * 8, q.y + sa * 6, 2, 50);
          yield 0.05;
        }
        // one breath, and then it shuts
        play(e, 'bkws', 0.42, 0.5);
        R.zoomT = 0.94;
        yield 0.2;
        Snd.play('charged');
        yield* passing(0.2, u => (S.tilt = Math.round(90 * u * u)));
        S.tilt = 90;
        R.impact = 0.12;
        R.dusk.d = R.dusk.t + 0.3;
        let any = 0;
        for (const v of foesIn(e, 330)) {
          const s = along(v);
          if (aside(v) < (N * GAP) / 2 + 16 && s > S.d - 30 && s < S.d + 66 && strike(e, v, B2, v.x - ca * 30, v.y - sa * 24)) any++;
        }
        if (any) onPlayerHit(B2, any);
        const both = kn(e, 'buckler.u');
        for (const q of row) {
          breakProps(q.x + ca * 24, q.y + sa * 20, 26);
          VFX.dust(q.x + ca * 30, q.y + sa * 24, 8, 130);
        }
        quake(x0 + ca * (S.d + 24), y0 + sa * (S.d + 24) * 0.85, 60, m.c, 14);
        for (let i = 1; i < 4; i++) ringFx(x0 + ca * (S.d + 24), y0 + sa * (S.d + 24) * 0.85, i * 46, m.c);
        flash(0.6, '#fff3d6');
        kick(Math.PI / 2, 12);
        Snd.play('big');
        Snd.play('crash');
        Snd.play('gong');
        R.zoomT = 1;
        if (both) {
          const cap = caps.find(inWay_),
            far = cap ? along(cap) + 52 : S.d + 104;
          yield 0.16;
          yield* farGates(e, m, { w, N, GAP, H, ca, sa, x: x0 + ca * far, y: y0 + sa * far * 0.85, S }, blowOf(e, MV.skGate));
          play(e, 'bkws', 0.05, 0.4);
        }
        a.soft = 1;
        yield* passing(0.3, () => {});
        yield* passing(0.3, u => (S.gone = u));
        a.soft = 2;
        yield 0.1;
      } finally {
        for (const q of row) q.gone = true;
        if (S.gone < 1 && row.length) for (const q of row) VFX.dust(q.x + ca * 20, q.y + sa * 16, 4, 50);
        PUP.drop(slot);
        ultOver(e);
      }
    },
  },
  yours: {
    one: X('Over the Rim', 'arc', { an: 'bk1', rg: 42, a: 130, w: 0.34, r: 0.22, d: 0.65, st: 120, kb: 50, big: 0 }),
    two: X('Back Again', 'arc', { an: 'bk2', rg: 42, a: 140, w: 0.2, r: 0.26, d: 0.65, st: 130, kb: 50, big: 0 }),
    four: X('Door', 'arc', { an: 'fbk3', rg: 38, a: 100, w: 0.3, r: 0.3, d: 0.75, st: 160, kb: 130, big: 0, hk: 'blunt' }),
    three: X('The Long One', 'line', { an: 'bk4', rg: 66, wd: 20, w: 0.44, r: 0.55, d: 1.15, st: 260, kb: 180 }),
    heavy: X('Shoulder and Shield', 'charge', { an: 'fbkh', w: 0.55, r: 0.6, dur: 0.24, sp: 440, d: 1.35, kb: 260, hk: 'blunt' }),
    dash: X('Shins', 'arc', { an: 'bkd', rg: 48, a: 180, w: 0.36, r: 0.45, d: 0.95, st: 280, kb: 80 }),
    flurry: X('Door and Latch', 'arc', { an: 'fbke', rg: 44, a: 120, w: 0.46, r: 0.5, d: 0.9, st: 200, kb: 40, lift: 180, hk: 'blunt' }),
    rise: X('Lid Off', 'arc', { an: 'rise', rg: 42, a: 160, w: 0.34, r: 0.5, d: 0.85, kb: 30, lift: 200, big: 0, hk: 'blunt' }),
    drop: X('Standing On It', 'leap', { an: 'plunge', rg: 180, rad: 46, w: 0.4, r: 0.65, hi: 88, ld: 0.52, d: 1.4, hk: 'blunt' }),
    run: X('Sledge', 'charge', { an: 'bkr', w: 0.42, r: 0.6, dur: 0.44, sp: 400, d: 1.2, kb: 170, hk: 'blunt' }),
    cross: X('Dinner Gong', 'circle', { an: 'bkg', rg: 84, w: 0.62, r: 0.6, d: 0.9, kb: 120, hk: 'blunt' }),
  },
  weapons: {
    potlid: W_('Cleaver and Pot Lid', 'buckler', 1, 1, 1, 1, { c: '#c3cad6', l: 13.5, cv: 0.5, w: 1.6, h: '#6a4a34', g: '#8d8478', s: '#aeb6c4', s2: '#7d8698', sm: 1, sg: '#d5dbe6', sr: 4.7 }, null, 'The lid has been in more fights than the cleaver, and nobody has ever thanked it.'),
    cask: W_('Cask and Cutlass', 'buckler', 2, 1.12, 1, 1.02, { c: '#dfe5ee', l: 16.5, cv: 1.2, g: '#d8a94a', s: '#a8743f', s2: '#6f4626', sg: '#8d95a4', sr: 5.2, sp: 'cask' }, 'slow', 'The top of a barrel of rum. It still takes the edge off things.'),
    halftide: W_('Half Tide', 'buckler', 3, 1.3, 1.02, 1.04, { c: '#e8f2f6', l: 17.5, cv: 1.6, g: '#e9b44a', s: '#23657c', s2: '#f1ead6', sg: '#e9b44a', sr: 5.4, sp: 'half' }, 'guardbreak', 'One half of it says no. The other half is the one they meet.'),
    pierlight: W_('Pier Light', 'buckler', 4, 1.53, 1.02, 1.06, { c: '#fff1c4', l: 18, cv: 0.8, g: '#f2c14e', h: '#33242a', s: '#5a6b86', s2: '#ffe08a', sg: '#dfe6f2', sr: 5.6, sp: 'lamp' }, 'storm', 'It was made to keep ships off. It has never been particular about what else.'),
    longno: W_('The Long No', 'buckler', 5, 1.82, 1.04, 1.12, { c: '#f3f6ff', l: 19, cv: 1.3, g: '#e9b44a', h: '#20182c', s: '#241a33', s2: '#e9b44a', sg: '#e9b44a', sr: 6, sp: 'star' }, 'bell', 'Everybody has asked it once.'),
  },
});
Object.assign(ICONS, {
  buckler: ['M10.4 6.6a7.4 7.4 0 1 0 0 14.8 7.4 7.4 0 1 0 0-14.8', '#M10.4 11.4a2.6 2.6 0 1 0 0 5.2 2.6 2.6 0 1 0 0-5.2', '#M15.6 9.4 22.4 1.6l-.6 4.6-5 5.6z', 'M13.6 7.2l4.4 4.4'],
  bknock: ['M7.6 4.6a6.6 6.6 0 1 0 8.8 0', '#M12 1.4a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 1 0 0-5.6', '#M12 13.6a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 1 0 0-5.6', 'M3 20.4 1.6 22M21 20.4l1.4 1.6M12 21v2'],
  bskip: ['#M17.4 5.4c3 0 5 1 5 2.4s-2 2.4-5 2.4-5-1-5-2.4 2-2.4 5-2.4z', 'M1.6 20c.6-5.4 3.4-7.6 6-2 .8-6 3-9.6 6-8.4', 'M4.4 22.4h7'],
  bstop: ['#M9 3.6c3.6.4 6 3.8 6 8.4s-2.4 8-6 8.4c-1.6-2-2.4-5-2.4-8.4S7.4 5.6 9 3.6z', 'M22.4 6.4 17.8 9M22.8 12h-4.6M22.4 17.6 17.8 15', 'M4 6.4C2.6 10 2.6 14 4 17.6'],
  bwall: ['#M2.6 21.4V9.6a4 4 0 0 1 6 0v11.8z', '#M9.6 21.4V6.4a3.4 3.4 0 0 1 4.8 0v15z', '#M15.4 21.4V9.6a4 4 0 0 1 6 0v11.8z', 'M1.4 22.6h21.2'],
});
