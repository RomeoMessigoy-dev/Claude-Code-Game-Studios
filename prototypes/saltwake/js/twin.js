/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake twin blades: one low in front, one high over the head, never both in the same place. Light, close and quick; the
   longer nobody interrupts, the quicker. Poses are written as in anims.js, moves as in data.js, techniques as in arts.js. */
'use strict';
const TWIN = {
  /* ---------- the string ---------- */
  /* the high one comes down across; the low one is already on its way back for its turn. `ed`: whose edge it is */
  tw1: at4([
    [1, { r: [-1, 0, -1.8], t: [6, 4, 46], y: 26, R: [94, 54, 0.92], W: [136, 54], L: [-6, -6, 0.72], O: [24, 26], a: [-3.2, 1.9, 0, 18], b: [2.8, -1.6, 0, 0] }],
    [2, { r: [3.2, 0, -2.8], t: [20, -4, -14], y: -14, R: [16, 2, 1], W: [0, -6], L: [-78, -10, 0.72], O: [-128, 10], a: [6.8, 1.6, 0, 0], b: [-3, -1.8, 0, 46] }],
    [3, { r: [3.6, 0, -3.2], t: [26, -8, -50], y: -26, R: [-46, -40, 0.88], W: [-118, -28], L: [-104, 26, 0.84], O: [-144, 42], a: [6.8, 1.6, 0, 0], b: [-2.8, -1.8, 0, 52] }],
  ], { ed: 1 }),
  tw2: at4([
    [1, { r: [2.8, 0, -2.6], t: [12, -4, -48], y: -24, R: [-34, -30, 0.7], W: [-116, -14], L: [-96, 52, 0.92], O: [-138, 52], a: [5.2, 1.6, 0, 0], b: [-2, -1.7, 0, 32] }],
    [2, { r: [5.2, 0, -2.8], t: [20, 4, 14], y: 14, L: [-16, 2, 1], O: [0, -6], R: [76, -8, 0.72], W: [128, 12], a: [2, 1.7, 0, 32], b: [8.6, -1.5, 0, 0] }],
    [3, { r: [5.4, 0, -3.2], t: [26, 8, 50], y: 26, L: [46, -40, 0.88], O: [118, -28], R: [104, 24, 0.82], W: [146, 40], a: [1.8, 1.7, 0, 42], b: [8.6, -1.5, 0, 0] }],
  ], { ed: 2 }),
  /* arms crossed to the elbows, and then as wide as they go */
  tw3: at4([
    [1, { r: [2, 0, -4.2], t: [34, 0, 0], y: 0, h: [0, -12], R: [-54, -8, 0.7], W: [-128, 20], L: [54, -16, 0.7], O: [128, 8], a: [5.2, 1.9, 0, 0], b: [-2.4, -2, 0, 36] }],
    [2, { r: [5.6, 0, -2.4], t: [8, 0, 0], y: 0, R: [12, 10, 1], W: [14, 8], L: [-12, -2, 1], O: [-14, -4], a: [9.6, 1.8, 0, 0], b: [-2.4, -2, 0, 56], ex: 1 }],
    [3, { r: [5.8, 0, -1.8], t: [-10, 0, 0], y: 0, h: [0, -8], R: [98, 26, 1], W: [120, 30], L: [-98, 18, 1], O: [-120, 22], a: [9.6, 1.8, 0, 0], b: [-2.4, -2, 0, 62], ex: 1 }],
  ]),
  /* off the ground and once right round: the first edge and then the second */
  tw4: at4([
    [1, { r: [-0.6, 0, -5], t: [28, 0, 58], y: 34, R: [108, -16, 0.92], W: [156, -8], L: [40, -20, 0.62], O: [126, -8], a: [-3.4, 2.2, 0, 34], b: [3.8, -2, 0, 0], sp: 30 }],
    [2, { r: [1, 0, -0.4], t: [10, 10, 0], y: 0, R: [90, 8, 1], W: [90, 2], L: [-90, 12, 1], O: [-90, 6], a: [-2.8, 2, 3, 48], b: [2.4, -1.6, 4, 20], sp: -90, al: 3.6, ex: 1 }],
    [2.5, { r: [1.4, 0, -0.4], t: [10, -10, 0], y: 0, R: [90, 14, 1], W: [90, 8], L: [-90, 6, 1], O: [-90, 0], a: [2, 2, 4, 30], b: [-2.8, -1.8, 3, 48], sp: -270, al: 4, ex: 1 }],
    [3, { r: [2, 0, -5], t: [28, 0, 30], y: 10, R: [104, -10, 0.98], W: [128, -4], L: [-60, -14, 0.98], O: [-76, -10], a: [-4.6, 2.2, 0, 40], b: [6, -2.2, 0, 0], sp: -390 }],
    [3.4, { r: [1.6, 0, -4], t: [24, 0, 30], y: 14, R: [100, -6, 0.94], W: [130, 0], L: [-50, -14, 0.9], O: [-60, 0], a: [-4.4, 2.2, 0, 34], b: [5.4, -2.1, 0, 0], sp: -372 }],
    [4, { sp: -360 }],
  ], { cyc: 2 }),

  /* ---------- heavy, out of a dodge, out of a run ---------- */
  /* both of them crossed behind the head; what comes down is an X */
  twh: at4([
    [0.6, { r: [-1, 0, -4], t: [18, 0, 0], y: 0, R: [44, -30, 0.7], W: [60, 34], L: [-44, -30, 0.7], O: [-60, 34], a: [-2.8, 1.9, 0, 18], b: [3, -1.9, 0, 0] }],
    [1, { r: [-0.4, 0, 1.2], t: [-22, 0, 0], y: 0, h: [0, -8], R: [-20, 74, 0.88], W: [-156, 30], L: [20, 74, 0.88], O: [156, 30], a: [-1.8, 1.9, 1, 40], b: [3.6, -1.9, 3.6, 0], al: 3, ex: 1 }],
    [1.6, { r: [2.6, 0, 0], t: [4, 0, 0], y: 0, R: [-6, 56, 1], W: [-14, 80], L: [6, 56, 1], O: [14, 80], a: [4, 1.9, 2, 0], b: [0, -2, 0, 40], al: 1.6, ex: 1 }],
    [2, { r: [5.6, 0, -4.4], t: [38, 0, 0], y: 0, R: [22, -10, 1], W: [18, -14], L: [-22, -10, 1], O: [-18, -14], a: [10, 2, 0, 0], b: [-2.6, -2.2, 0, 60], ex: 1 }],
    [3, { r: [5.8, 0, -5], t: [44, 0, 0], y: 0, h: [0, -8], R: [78, -32, 0.98], W: [114, -16], L: [-78, -32, 0.98], O: [-114, -16], a: [10, 2, 0, 0], b: [-2.6, -2.2, 0, 64], ex: 1 }],
  ]),
  /* on both knees along the ground, and an edge out on either side */
  twd: at4([
    [1, { r: [-1, 0, -7], t: [24, 0, 0], y: 0, R: [-32, -10, 0.7], W: [-114, 4], L: [32, -18, 0.7], O: [114, -2], a: [4, 1.9, 0, 20], b: [-4.4, -1.9, 0, 64] }],
    [2, { r: [1, 0, -9.4], t: [-16, 0, 0], y: 0, h: [0, 12], R: [30, 2, 1], W: [34, 2], L: [-30, -4, 1], O: [-34, -2], a: [-4, 2.4, 0, 88], b: [-4.6, -2.4, 0, 88], ex: 1 }],
    [3, { r: [1.4, 0, -9.6], t: [-24, 0, 0], y: 0, h: [0, 18], R: [104, 4, 1], W: [122, 4], L: [-104, 0, 1], O: [-122, 0], a: [-4, 2.4, 0, 88], b: [-4.6, -2.4, 0, 88], ex: 1 }],
    [3.6, { r: [1, 0, -7], t: [4, 0, 0], y: 0, h: [0, 0], R: [100, -20, 0.9], W: [140, 0], L: [-90, -20, 0.9], O: [-130, 0], a: [4, 2.2, 0, 0], b: [-4.4, -2.2, 0, 70] }],
  ]),
  /* like a mantis: up with both, and down with both */
  twq: at4([
    [1, { r: [0.6, 0, 1], t: [-14, 0, 0], y: 0, h: [0, 4], R: [30, 62, 0.98], W: [166, 50], L: [-30, 62, 0.98], O: [-166, 50], a: [-6.6, 1.7, 2, 86], b: [5, -1.7, 6.8, 0], al: 5 }],
    [1.6, { r: [1.6, 0, 1], t: [2, 0, 0], y: 0, R: [18, 60, 1], W: [20, 84], L: [-18, 60, 1], O: [-20, 84], a: [-6, 1.7, 4, 80], b: [6, -1.7, 5, -10], al: 7, ex: 1 }],
    [2, { r: [4.2, 0, -6], t: [48, 0, 0], y: 0, R: [14, -14, 1], W: [8, -20], L: [-14, -14, 1], O: [-8, -20], a: [8.8, 2.2, 0, 0], b: [-3, -2.2, 0, 62], ex: 1 }],
    [3, { r: [4.4, 0, -6.6], t: [54, 0, 0], y: 0, h: [0, -14], R: [62, -44, 0.98], W: [94, -30], L: [-62, -44, 0.98], O: [-94, -30], a: [8.8, 2.2, 0, 0], b: [-3, -2.2, 0, 66], ex: 1 }],
  ]),

  /* ---------- the two endings ---------- */
  /* off the ground, point first, turning like a drill */
  twe: at4([
    [1, { r: [-2, 0, -6.6], t: [40, 0, 0], y: 0, h: [0, -20], R: [132, -14, 0.86], W: [168, 8], L: [-132, -14, 0.86], O: [-168, 8], a: [4, 2.2, 0, 0], b: [-4.6, -2.2, 0, 50] }],
    [2, { r: [0, 0, 0], t: [0, 0, 0], y: 0, h: [0, -44], R: [24, 80, 1], W: [-52, 80], L: [-24, 80, 1], O: [52, 80], a: [-1.4, 1.1, 0.4, 76], b: [0.4, -1.1, 0.8, 76], fl: 82, cs: 0, ex: 1 }],
    [3, { r: [0, 0, 0], t: [0, 0, 0], y: 0, h: [0, -44], R: [24, 80, 1], W: [-52, 80], L: [-24, 80, 1], O: [52, 80], a: [0.4, 1.1, 0.8, 76], b: [-1.4, -1.1, 0.4, 76], fl: 82, cs: 360, ex: 1 }],
    [4, { cs: 360 }],
  ]),
  /* and out at the other side, skidding, wings folded back */
  twel: at4([
    [1, { r: [0, 0, -5.6], t: [48, 0, 0], y: 0, h: [0, -20], R: [44, -20, 0.94], W: [34, -6], L: [-44, -20, 0.94], O: [-34, -6], a: [6, 2, 0, 0], b: [-5.4, -2, 0, 54] }],
    [2, { r: [2, 0, -6.2], t: [38, 0, 0], y: 0, h: [0, -16], R: [106, 6, 1], W: [122, 10], L: [-106, 6, 1], O: [-122, 10], a: [7.8, 2.2, 0, 0], b: [-6.2, -2.2, 0, 60], ex: 1 }],
    [3, { r: [1.6, 0, -6], t: [36, 0, 0], y: 0, h: [0, -12], R: [134, 14, 1], W: [152, 16], L: [-134, 14, 1], O: [-152, 16], a: [7.4, 2.2, 0, 0], b: [-6.2, -2.2, 0, 58] }],
  ]),
  /* both of them thrown, one round either side */
  twg: at4([
    [1, { r: [-1.8, 0, -2.4], t: [-8, 0, 0], y: 0, h: [0, -2], R: [130, 30, 0.92], W: [156, 40], L: [-130, 30, 0.92], O: [-156, 40], a: [-3.4, 2.2, 0, 16], b: [3.2, -2, 0, 0] }],
    [2, { r: [4.2, 0, -2.8], t: [30, 0, 0], y: 0, R: [8, 6, 1], W: [10, 0], L: [-8, 6, 1], O: [-10, 0], a: [8.2, 1.9, 0, 0], b: [-3, -2, 0, 52], ex: 1 }],
    [3, { r: [4.2, 0, -3], t: [34, 0, 0], y: 0, R: [-24, -18, 0.96], W: [-30, -10], L: [24, -18, 0.96], O: [30, -10], a: [8.2, 1.9, 0, 0], b: [-3, -2, 0, 54] }],
  ]),
  /* empty hands, held out where they will be wanted */
  twgw: { d: 0.7, loop: 1, k: [
    [0, { r: [0, 0, -1.6], t: [4, 0, 0], h: [0, -4], R: [58, 14, 0.96], L: [-58, 14, 0.96], a: [3.4, 2.2, 0, 0], b: [-3.2, -2.2, 0, 16] }],
    [0.5, { r: [0, 0, -2.2], t: [7, 0, 0], h: [0, -4], R: [58, 20, 0.98], L: [-58, 20, 0.98], a: [3.4, 2.2, 0, 0], b: [-3.2, -2.2, 0, 20] }],
    [1, { r: [0, 0, -1.6], t: [4, 0, 0], h: [0, -4], R: [58, 14, 0.96], L: [-58, 14, 0.96], a: [3.4, 2.2, 0, 0], b: [-3.2, -2.2, 0, 16] }],
  ] },
  twgc: at4([
    [1, { r: [0, 0, -1.6], t: [2, 0, 0], y: 0, R: [54, 26, 1], W: [50, 60], L: [-54, 26, 1], O: [-50, 60], a: [3.4, 2.2, 0, 0], b: [-3.2, -2.2, 0, 16] }],
    [2, { r: [-1, 0, -3.4], t: [10, 0, 0], y: 0, R: [84, 0, 0.84], W: [120, 40], L: [-84, 0, 0.84], O: [-120, 40], a: [3.4, 2.4, 0, 0], b: [-3.4, -2.4, 0, 20], ex: 4 }],
    [3, { r: [-0.6, 0, -3], t: [12, 0, 0], y: 0, R: [98, -16, 0.86], W: [170, -10], L: [-98, -16, 0.86], O: [-170, -10], a: [3.4, 2.4, 0, 0], b: [-3.4, -2.4, 0, 20], ex: 4 }],
  ]),

  /* ---------- in the air ---------- */
  twa: at4([
    [1, { r: [0, 0, 1], t: [-8, 0, 0], y: 0, R: [106, 30, 0.94], W: [132, 32], L: [-106, 30, 0.94], O: [-132, 32], a: [-3, 1.7, 4, 60], b: [2, -1.7, 7, 20] }],
    [2, { r: [0, 0, 1], t: [22, 0, 0], y: 0, R: [12, -2, 1], W: [4, -6], L: [-12, 8, 1], O: [-4, 4], a: [-5, 1.6, 3, 70], b: [-2, -1.6, 5, 50] }],
    [3, { r: [0, 0, 1], t: [30, 0, 0], y: 0, R: [-48, -22, 0.88], W: [-112, -14], L: [48, -14, 0.88], O: [112, -6], a: [-6, 1.6, 3, 70], b: [-3, -1.6, 5, 56] }],
  ]),
  /* over and over with the edges out, like a saw */
  twb: at4([
    [1, { r: [0, 0, 0.6], t: [8, 0, 0], y: 0, R: [22, 52, 0.94], W: [14, 64], L: [-22, 52, 0.94], O: [-14, 64], a: [2.4, 1.7, 7, 40], b: [3.4, -1.7, 7.6, 40], fl: -34 }],
    [2, { r: [0, 0, 0], t: [30, 0, 0], y: 0, R: [22, 16, 1], W: [16, 12], L: [-22, 16, 1], O: [-16, 12], a: [2.8, 1.7, 7.4, 50], b: [3.8, -1.7, 8, 50], fl: 200, ex: 1 }],
    [3, { r: [0, 0, 0], t: [26, 0, 0], y: 0, R: [30, -12, 1], W: [24, -20], L: [-30, -12, 1], O: [-24, -20], a: [0, 1.7, 6, 40], b: [2.4, -1.7, 6.6, 40], fl: 360 }],
    [4, { fl: 360 }],
  ]),

  /* ---------- what every style has, this one's way ---------- */
  /* up out of a crouch, one edge after the other, turning */
  twr: at4([
    [1, { r: [-1, 0, -6.4], t: [38, 0, 24], y: 14, R: [116, -40, 0.94], W: [156, -24], L: [-70, -44, 0.86], O: [-130, -30], a: [-3.8, 2, 0, 32], b: [3.8, -1.9, 0, 0] }],
    [2, { r: [3.4, 0, 0.6], t: [-4, 0, -8], y: -8, R: [8, 46, 1], W: [0, 52], L: [-36, -16, 0.94], O: [-24, 4], a: [4.4, 1.7, 3, 0], b: [-1, -1.8, 0, 62], ex: 1 }],
    [2.5, { r: [3, 0, 1.4], t: [-14, 0, 6], y: 0, h: [0, -10], R: [10, 82, 1], W: [-160, 72], L: [-10, 48, 1], O: [0, 56], a: [2.4, 1.7, 5, 20], b: [-1, -1.8, 2, 72], al: 2, cs: -160, ex: 1 }],
    [3, { r: [2, 0, 1.8], t: [-16, 0, 0], y: 0, h: [0, -18], R: [34, 80, 1], W: [44, 74], L: [-34, 80, 1], O: [-44, 74], a: [1, 1.7, 5, 34], b: [-1, -1.8, 2, 76], al: 2, cs: -360, ex: 1 }],
    [4, { cs: -360 }],
  ]),
  /* both of them straight down */
  twp: at4([
    [1, { r: [0, 0, 0], t: [4, 0, 0], y: 0, h: [0, 22], R: [34, 34, 0.8], W: [0, -80], L: [-34, 34, 0.8], O: [0, -80], a: [-2, 1.8, 6, 50], b: [1.4, -1.8, 7.8, 40] }],
    [2, { r: [1, 0, -7], t: [42, 0, 0], y: 0, R: [40, -40, 0.94], W: [16, -78], L: [-40, -40, 0.94], O: [-16, -78], a: [4, 2.8, 0, 0], b: [-3.6, -2.8, 0, 62], ex: 1 }],
    [3, { r: [1, 0, -7.4], t: [46, 0, 0], y: 0, R: [40, -44, 0.92], W: [16, -78], L: [-40, -44, 0.92], O: [-16, -78], a: [4, 2.8, 0, 0], b: [-3.6, -2.8, 0, 64], ex: 1 }],
  ]),
  /* inside their reach before they know, and round: high with one, low with the other */
  twc: at4([
    [1, { r: [0, 0, -3.4], t: [18, 0, 42], y: 22, R: [102, 18, 0.9], W: [144, 22], L: [24, -22, 0.62], O: [104, -14], a: [-2, 1.9, 0, 22], b: [3, -1.8, 0, 0], sp: 20 }],
    [2, { r: [4.4, 0, -2.4], t: [6, 18, 0], y: 0, R: [88, 24, 1], W: [88, 12], L: [-88, -18, 1], O: [-88, -12], a: [3, 1.8, 0, 40], b: [-1, -1.8, 0, 50], sp: -90, ex: 1 }],
    [2.5, { r: [5, 0, -2.8], t: [6, -14, 0], y: 0, R: [92, 10, 1], W: [92, 6], L: [-90, -10, 1], O: [-90, -6], a: [5, 1.9, 0, 30], b: [0, -1.9, 0, 50], sp: -270, ex: 1 }],
    [3, { r: [5, 0, -4.6], t: [26, 0, -30], y: -10, R: [-10, -24, 0.94], W: [-70, -14], L: [-104, 14, 1], O: [-134, 18], a: [8.2, 2, 0, 0], b: [-2.4, -2.1, 0, 54], sp: -360 }],
    [4, { sp: -360 }],
  ]),
  /* round the fingers, over the shoulders, home; and hands behind the head */
  winT: { d: 2.4, stow: 0.56, k: [
    [0, { r: [0, 0, 0], R: [56, 16, 0.84], W: [40, 60], L: [-56, 16, 0.84], O: [-40, 60] }],
    [0.1, { R: [56, 18, 0.84], W: [150, 10], L: [-56, 18, 0.84], O: [-150, 10] }],
    [0.19, { R: [56, 18, 0.84], W: [-120, -50], L: [-56, 18, 0.84], O: [120, -50] }],
    [0.28, { R: [56, 24, 0.86], W: [30, 40], L: [-56, 24, 0.86], O: [-30, 40] }],
    [0.42, { t: [-4, 0, 0], h: [0, -4], R: [60, 78, 0.9], W: [170, 40], L: [-60, 78, 0.9], O: [-170, 40] }],
    [0.55, { t: [6, 0, 0], h: [0, 4], R: [140, 60, 0.66], W: [-150, -58], L: [-140, 60, 0.66], O: [150, -58], ex: 4 }],
    [0.76, { r: [0, 0.4, 0.4], t: [-6, 0, 0], h: [12, -6], R: [128, 58, 0.62], L: [-128, 58, 0.62], a: [0.8, 2.2, 0, 0], b: [-0.6, -2, 0, 0], ex: 4 }, 1],
    [1, { r: [0, 0.4, 0.4], t: [-7, 0, 0], h: [12, -8], R: [128, 58, 0.62], L: [-128, 58, 0.62], a: [0.8, 2.2, 0, 0], b: [-0.6, -2, 0, 0], ex: 4 }],
  ] },

  /* ---------- techniques ---------- */
  /* one on either side of the neck */
  artSnip: at4([
    [1, { r: [-0.6, 0, -2.6], t: [2, 0, 0], y: 0, h: [0, 2], R: [84, 22, 1], W: [64, 12], L: [-84, 22, 1], O: [-64, 12], a: [-2.4, 2, 0, 20], b: [3.4, -1.9, 0, 0] }],
    [2, { r: [4.4, 0, -3.4], t: [18, 0, 0], y: 0, h: [0, -2], R: [24, 14, 0.92], W: [-30, 6], L: [-24, 18, 0.92], O: [30, 10], a: [8.2, 2, 0, 0], b: [-2.4, -2, 0, 50], ex: 1 }],
    [3, { r: [4.8, 0, -3.8], t: [22, 0, 0], y: 0, h: [0, -4], R: [30, 12, 0.88], W: [-38, 6], L: [-30, 16, 0.88], O: [38, 10], a: [8.2, 2, 0, 0], b: [-2.4, -2, 0, 52], ex: 1 }],
  ]),
  /* and shut */
  artSnap: at4([
    [1, { r: [4, 0, -4.4], t: [30, 0, 0], y: 0, h: [0, -8], R: [36, 6, 0.8], W: [-46, 6], L: [-36, 10, 0.8], O: [46, 10], a: [8.2, 2, 0, 0], b: [-2.4, -2, 0, 52] }],
    [2, { r: [5.4, 0, -2.4], t: [6, 0, 0], y: 0, h: [0, -4], R: [-36, 8, 0.96], W: [-100, 8], L: [36, -2, 0.96], O: [100, 0], a: [9.4, 2, 0, 0], b: [-2.4, -2, 0, 56], ex: 1 }],
    [2.5, { r: [5.4, 0, -2.2], t: [-4, 0, 0], y: 0, h: [0, -8], R: [40, 30, 1], W: [30, 30], L: [-40, 24, 1], O: [-30, 24], a: [9.4, 2, 0, 0], b: [-2.4, -2, 0, 58], ex: 1 }],
    [3, { r: [5.4, 0, -2], t: [-12, 0, 0], y: 0, h: [0, -10], R: [112, 28, 1], W: [136, 34], L: [-112, 24, 1], O: [-136, 30], a: [9.4, 2, 0, 0], b: [-2.4, -2, 0, 60], ex: 1 }],
  ]),
  /* banking one way, then the other */
  artSwalR: at4([
    [1, { r: [2, 0, -4], t: [44, 0, 20], y: 10, h: [0, -18], R: [146, 4, 0.98], W: [160, 6], L: [-146, 10, 0.98], O: [-160, 10], a: [5, 1.4, 1, 0], b: [-6.6, -1.4, 3, 80], ro: 26 }],
    [2, { r: [3, 0, -4], t: [44, 0, -20], y: -10, h: [0, -18], R: [40, 0, 1], W: [44, 0], L: [-150, 10, 0.98], O: [-164, 10], a: [-6.4, 1.4, 3, 80], b: [6, -1.4, 1, 0], ro: 30, ex: 1 }],
    [3, { r: [3, 0, -4.4], t: [44, 0, 20], y: 0, h: [0, -18], R: [120, 4, 1], W: [140, 6], L: [-150, 10, 0.98], O: [-164, 10], a: [-6, 1.6, 2, 80], b: [6, -1.6, 0, 0], ro: 12 }],
  ], { ed: 1 }),
  artSwalL: at4([
    [1, { r: [2, 0, -4], t: [44, 0, -20], y: -10, h: [0, -18], R: [146, 10, 0.98], W: [160, 10], L: [-146, 4, 0.98], O: [-160, 6], a: [-6.6, 1.4, 3, 80], b: [5, -1.4, 1, 0], ro: -26 }],
    [2, { r: [3, 0, -4], t: [44, 0, 20], y: 10, h: [0, -18], R: [150, 10, 0.98], W: [164, 10], L: [-40, 0, 1], O: [-44, 0], a: [6, 1.4, 1, 0], b: [-6.4, -1.4, 3, 80], ro: -30, ex: 1 }],
    [3, { r: [3, 0, -4.4], t: [44, 0, -20], y: 0, h: [0, -18], R: [150, 10, 0.98], W: [164, 10], L: [-120, 4, 1], O: [-140, 6], a: [6, 1.6, 0, 0], b: [-6, -1.6, 2, 80], ro: -12 }],
  ], { ed: 2 }),
  /* a step to one side, and a step to the other, at the same time */
  artBoth: at4([
    [1, { r: [0, 0, -3], t: [18, 0, 0], y: 0, h: [0, 12], R: [-30, 14, 0.64], W: [40, 62], L: [30, 10, 0.64], O: [-40, 62], a: [2, 1.6, 0, 0], b: [-2, -1.6, 0, 14] }],
    [2, { r: [0, 1.6, -2.6], t: [4, 10, 0], y: 0, h: [0, -4], R: [92, 14, 1], W: [70, 34], L: [-92, 0, 1], O: [-70, 14], a: [1.6, 5.4, 0, 0], b: [-1.4, -2.4, 0, 20], ex: 1 }],
    [3, { r: [0, 1.4, -2.4], t: [6, 8, 0], y: 0, h: [0, -2], R: [88, 6, 0.92], W: [60, 44], L: [-88, -4, 0.92], O: [-60, 26], a: [1.6, 5.2, 0, 0], b: [-1.4, -2.4, 0, 20], ex: 4 }],
  ]),
  /* on the point of one toe, everything else going round */
  artStorm: { d: 0.2, loop: 1, k: [
    [0, { r: [0, 0, 1], t: [4, 0, 0], h: [0, -8], R: [90, 16, 1], W: [90, 8], L: [-90, 16, 1], O: [-90, 8], a: [-1.4, 1.4, 7, 60], b: [0.2, -0.2, 0, 66], sp: 0, ex: 1 }, 0],
    [0.5, { r: [0, 0, 1], t: [4, 0, 0], h: [0, -8], R: [90, 22, 1], W: [90, 14], L: [-90, 10, 1], O: [-90, 2], a: [-1.4, 1.4, 7, 60], b: [0.2, -0.2, 0, 66], sp: -180, ex: 1 }, 0],
    [1, { r: [0, 0, 1], t: [4, 0, 0], h: [0, -8], R: [90, 16, 1], W: [90, 8], L: [-90, 16, 1], O: [-90, 8], a: [-1.4, 1.4, 7, 60], b: [0.2, -0.2, 0, 66], sp: -360, ex: 1 }, 0],
  ] },
};
/** How it stands: one low in front, one over the head like a sting; bouncing, and now and then the two of them touch. */
function twinReady(p, t, id) {
  const s = Math.sin(t * 3.3 + id),
    c = Math.cos(t * 3.3 + id),
    b = Math.abs(Math.sin(t * 5.4 + id)),
    q = (t * 0.21 + id * 0.3) % 1;
  p[2] += b * 0.8 - 0.5;
  p[0] += c * 0.35;
  p[26] += 9 * b;
  p[30] += 6 * (1 - b);
  p[18] += c * 0.13;
  p[19] += s * 0.1;
  p[21] -= c * 0.12;
  p[22] -= s * 0.12;
  p[16] += s * 0.05;
  if (q < 0.1) {
    // tip to tip, twice
    const k = Math.abs(Math.sin((q / 0.1) * TAU)) ** 0.7;
    p[9] = lerp(p[9], 0.86, k * 0.6);
    p[10] = lerp(p[10], 0.34, k * 0.6);
    p[11] = lerp(p[11], 0.4, k * 0.6);
    p[17] = lerp(p[17], 0.62, k * 0.7);
    p[18] = lerp(p[18], -0.6, k * 0.7);
    p[19] = lerp(p[19], 0.4, k * 0.7);
    p[21] = lerp(p[21], 0.5, k * 0.6);
    p[22] = lerp(p[22], 0.5, k * 0.6);
  }
}

/* ---------- pictures that belong to this style ---------- */
/** A feather: from the quill at (x, y) along `a`, bent a little by the air it moves through. */
function plume(g, x, y, a, l, c, alpha, bend = 0.18) {
  const ca = Math.cos(a),
    sa = Math.sin(a),
    at = (u, v) => [x + ca * u * l - sa * v * l, y + sa * u * l + ca * v * l],
    vane = (w, col, q) => {
      g.globalAlpha = q;
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(...at(0.06, 0));
      g.quadraticCurveTo(...at(0.45, w + bend), ...at(1, bend * 0.5));
      g.quadraticCurveTo(...at(0.5, bend * 0.9), ...at(0.06, 0));
      g.fill();
    };
  vane(0.36, c, alpha);
  vane(-0.3, '#9db4da', alpha * 0.9);
  g.globalAlpha = alpha * 0.8;
  g.strokeStyle = '#5f7399';
  g.lineWidth = 0.5;
  g.beginPath();
  g.moveTo(...at(-0.2, -0.03));
  g.quadraticCurveTo(...at(0.45, bend * 0.9), ...at(0.92, bend * 0.5));
  g.stroke();
}
/** A few of them let go of, that take their time coming down. */
function plumes(x, y, z, n, c = '#f4f8ff', push = 60) {
  const L = Array.from({ length: n }, () => ({ a: rnd() * TAU, v: rnd.r(0.3, 1) * push, h: z + rnd.r(-4, 10), up: rnd.r(10, 60), q: rnd() * TAU, l: rnd.r(5, 9), s: rnd() < 0.5 ? -1 : 1 }));
  VFX.add({
    k: 'do',
    x,
    y,
    z: 0,
    dur: 1.5,
    draw(g, X, Y, u) {
      const t = u * 1.5,
        out = (1 - Math.exp(-3.4 * t)) / 3.4;
      for (const f of L) {
        const h = Math.max(0, f.h + f.up * (1 - Math.exp(-4 * t)) * 0.34 - Math.max(0, t - 0.2) * 19),
          sw = h > 0 ? Math.sin(f.q + t * 5) : Math.sin(f.q),
          fx = X + Math.cos(f.a) * f.v * out * 3 + sw * 3.4,
          fy = Y + Math.sin(f.a) * f.v * out * 2.1 - h;
        plume(g, fx, fy, f.q * 0.2 + sw * 0.9 * f.s, f.l, c, Math.min(1, (1 - u) * 2.4));
      }
    },
  });
}
/** A blade on its own, turning in the air. */
function loose(g, x, y, q, l, c) {
  for (const k of [0, Math.PI]) VFX.crescent(g, x, y, l * 0.86, 0.62, q + k - 2.1, q + k, l * 0.34, c, 0.4);
  const ca = Math.cos(q),
    sa = Math.sin(q) * 0.62;
  VFX.lens(g, x - ca * l * 0.2, y - sa * l * 0.2, x + ca * l * 0.9, y + sa * l * 0.9, l * 0.26, '#1b1330', 1, 0.6);
  VFX.lens(g, x - ca * l * 0.16, y - sa * l * 0.16, x + ca * l * 0.84, y + sa * l * 0.84, l * 0.16, c, 1, 0.6);
  g.strokeStyle = '#1b1330';
  g.lineWidth = 2.6;
  g.beginPath();
  g.moveTo(x - ca * l * 0.52, y - sa * l * 0.52);
  g.lineTo(x - ca * l * 0.16, y - sa * l * 0.16);
  g.stroke();
  g.strokeStyle = '#8a6240';
  g.lineWidth = 1.2;
  g.stroke();
}
/** The colours of the two blades in hand. */
const pairOf = e => {
  const w = (e.look && e.look.wpn) || {};
  return [w.c || '#cfd6e0', w.c2 || w.c || '#cfd6e0'];
};

/* ---------- somebody else who is also you ----------
   For a few seconds a shadow does everything a moment after you do, from the other side. */
const ECHO_LAG = 0.13;
function echoStep(p, dt) {
  const E = p.shadow,
    t = R.tgt && !R.tgt.dead && !R.tgt.gone && R.tgt.kind !== 'thing' && dist(p, R.tgt) < 92 ? R.tgt : null,
    x = t ? t.x * 2 - p.x : p.x - Math.cos(p.aim) * 12,
    y = t ? t.y * 2 - p.y : p.y - 15;
  E.t -= dt;
  if (E.t <= 0 || p.dead) return echoOver(p);
  if (!!t !== E.flip && hypot(E.x - x, E.y - y) > 26) {
    // over there now
    VFX.add({ k: 'lines', x: E.x, y: E.y, z: 13, a: Math.atan2(y - E.y, x - E.x), id: (R.t * 60) | 0, dur: 0.18, c: '#9fe8ff' });
    E.q.forEach(q => PUP.drop(q.s));
    E.q.length = 0;
  }
  E.flip = !!t;
  const k = Math.min(1, dt * 15);
  E.x += (x - E.x) * k;
  E.y += (y - E.y) * k;
  if (often(7, dt)) part(E.x + rnd.r(-8, 8), E.y + rnd.r(-3, 3), rnd.r(2, 26), { vz: rnd.r(8, 26), c: '#9fe8ff', l: 0.5, s: 1.2, gl: 1 });
}
function echoOver(p) {
  const E = p.shadow;
  p.shadow = null;
  if (!E) return;
  E.q.forEach(q => PUP.drop(q.s));
  VFX.add({ k: 'pop', x: E.x, y: E.y, z: 14, r: 20, dur: 0.24, c: '#9fe8ff' });
  plumes(E.x, E.y, 14, 5, '#bfefff', 30);
}
/** Draw the shadow: the captain as they were a moment ago. */
function drawEcho(g, p, X, Y, now) {
  const E = p.shadow,
    Q = E.q;
  if (!(now - (E.at === undefined ? -9 : E.at) < 0.028)) {
    E.at = now;
    Q.push({ s: PUP.ghost(p, '#6fd6ff'), t: now, z: p.z });
    while (Q.length > 8) PUP.drop(Q.shift().s);
  }
  let q = null;
  for (const o of Q) if (now - o.t >= ECHO_LAG) q = o;
  if (!q) return;
  const a = Math.min(1, E.t * 3) * (0.6 + 0.08 * Math.sin(now * 17));
  g.globalAlpha = 0.25;
  g.fillStyle = '#1b3a5c';
  g.beginPath();
  g.ellipse(E.x - X, E.y - Y, 8, 3.6, 0, 0, TAU);
  g.fill();
  g.globalAlpha = a;
  if (E.flip) {
    g.save();
    g.translate(E.x - X, 0);
    g.scale(-1, 1);
    PUP.put(g, q.s, 0, E.y - Y - q.z);
    g.restore();
  } else PUP.put(g, q.s, E.x - X, E.y - Y - q.z);
  g.globalAlpha = 1;
}
/** A blow of yours that landed lands again. */
function echoHit(a, v, m) {
  later(ECHO_LAG, () => {
    if (!a.shadow || v.dead || v.gone || R.cine) return;
    const q = Object.assign({}, m, { d: Math.max(0.12, m.d * (a.shadow.k || 0.4)), kb: 12, po: (m.po || 0.8) * 0.5, big: 0, lift: 0, stun: 0, quake: 0, crack: 0, ns: 1, echo: 1 });
    if (!strike(a, v, q, a.shadow.x, a.shadow.y)) return;
    onPlayerHit(q, 1);
    VFX.add({ k: 'cut', x: v.x, y: v.y + 1, z: v.z + 14, a: rnd.r(-0.8, 0.8), r: 40, w: 2.4, dur: 0.16, c: '#9fe8ff' });
  });
}

/* ---------- the style ---------- */
addStyle('twin', {
  n: 'Twin blades',
  blurb: 'Two short blades and no patience. Every blow that lands makes the next one quicker.',
  play: 'Fast and technical',
  good: 'Anybody who lets you get started, and anybody who throws or shoots: a light blow at the right moment knocks it out of the air.',
  bad: 'Guards, long arms, and being hit: one good answer and the tempo is gone.',
  verb: 'opens up',
  late: 'It cannot be learned from one person. There are two knife throwers on Tombola who could teach it, if somebody got them to speak to each other.',
  first: 'gutting',
  tempo: 1,
  swat: 1,
  l: ['tw1', 'tw2', 'tw3', 'tw4'],
  h: 'twh',
  e: 'twe',
  g: 'twg',
  d: 'twd',
  r: 'twq',
  a: ['twa', 'twb'],
  anim: TWIN,
  mv: {
    tw1: { an: 'tw1', k: 'arc', w: 0.09, r: 0.22, d: 0.78, rg: 33, a: 140, st: 90, kb: 36, mg: 48 },
    tw2: { an: 'tw2', k: 'arc', w: 0.085, r: 0.22, d: 0.78, rg: 33, a: 140, st: 110, kb: 36, mg: 48 },
    tw3: { an: 'tw3', k: 'arc', w: 0.11, r: 0.25, d: 1.05, rg: 34, a: 200, st: 110, kb: 40, po: 1.1, mg: 48 },
    tw4: { an: 'tw4', k: 'circle', w: 0.15, r: 0.34, d: 0.72, rg: 37, st: 90, kb: 14, po: 0.9, mt: [2, 0.11], end: { d: 1.25, kb: 190, po: 1.6, big: 1 }, mg: 48 },
    twh: { an: 'twh', k: 'arc', w: 0.25, r: 0.38, d: 2.15, rg: 38, a: 130, st: 170, kb: 200, po: 1.9, big: 1, chg: 1, mg: 56 },
    twq: { an: 'twq', k: 'arc', w: 0.25, r: 0.36, d: 2, rg: 42, a: 120, st: 320, le: 0.2, kb: 170, po: 2, big: 1, mg: 100 },
    twa: { an: 'twa', k: 'arc', w: 0.07, r: 0.15, d: 0.78, rg: 35, a: 180, kb: 14, lift: 122, mg: 42 },
    twb: { an: 'twb', k: 'circle', w: 0.09, r: 0.19, d: 0.92, rg: 35, kb: 16, lift: 132, mg: 42 },
    /* these three are played as little scripts; `show` is how they look when nobody is standing there */
    twe: { an: 'twe', art: 'drill', d: 2.6, show: { k: 'line', w: 0.18, r: 0.34, d: 0.5, rg: 40, wd: 30, kb: 20, mt: [5, 0.09], mg: 40 } },
    twg: { an: 'twg', art: 'outback', d: 3, show: { k: 'line', w: 0.2, r: 0.44, d: 2, rg: 90, wd: 40, kb: 60, big: 1, mg: 20 } },
    twd: { an: 'twd', art: 'knees', d: 1.35, show: { k: 'line', w: 0.1, r: 0.34, d: 1.35, rg: 46, wd: 30, st: 380, kb: 60 } },
    drill1: { an: 'twe', k: 'circle', ns: 1, d: 0.44, rg: 28, kb: 16, po: 0.7 },
    drill2: { an: 'twel', k: 'circle', d: 1.3, rg: 42, kb: 190, po: 2.2, big: 1 },
    wing1: { an: 'twg', k: 'circle', ns: 1, d: 0.52, rg: 16, kb: 6, po: 0.7 },
    wing2: { an: 'twg', k: 'circle', d: 1.8, rg: 30, kb: 40, lift: 190, po: 2.6, big: 1 },
    knees: { an: 'twd', k: 'circle', d: 1.35, rg: 32, kb: 50, po: 1.6 },
    snip1: { an: 'artSnip', k: 'arc', d: 0.7, rg: 36, a: 120, kb: 0, stun: 0.55, po: 2, gb: 1 },
    snip2: { an: 'artSnap', k: 'arc', d: 2.3, rg: 40, a: 150, kb: 260, po: 4, big: 1, gb: 1 },
    swal1: { an: 'artSwalR', k: 'circle', ns: 1, d: 0.9, rg: 26, kb: 14, po: 1.1 },
    swal2: { an: 'artSwalR', k: 'circle', d: 1.9, rg: 30, kb: 210, po: 2.4, big: 1 },
    storm1: { an: 'artStorm', k: 'circle', ns: 1, d: 0.28, rg: 60, kb: 0, po: 0.6, tall: 200 },
    storm2: { an: 'twh', k: 'circle', d: 4.4, rg: 110, kb: 270, po: 9, big: 1, tall: 200 },
  },
  stance: { r: [-0.4, 0, -2], t: [15, 0, 22], y: 26, h: [-6, -2], R: [140, 74, 1], W: [-20, 11], L: [-16, -14, 0.76], O: [10, 24], a: [-4, 2.1, 0, 20], b: [3.8, -1.8, 0, 0] },
  ready: twinReady,
  guard: { r: [-1, 0, -2.8], t: [16, 0, 0], y: 0, h: [0, 6], R: [34, -34, 0.34], W: [2, 48], L: [-4, -4, 1], O: [176, 46], a: [-3.4, 2.1, 0, 10], b: [3, -2, 0, 0] },
  light: 1,
  pace: { lift: 1.32, lean: 6, bob: 0.8, sway: 0.7, wide: 0.92 },
  carry: { R: [148, -8, 0.98], W: [168, 8], L: [-148, -8, 0.98], O: [-168, 8], g: 0 },
  as: { rise: 'twr', plunge: 'twp', counter: 'twc', win: 'winT', spin: 'tw4', bl1: 'tw1', bl2: 'tw2', bl3: 'tw3', gun: 'throw' },
  span: [3, 15, 1],
  len: 15,
  pitch: 2750,
  kind: 'cut',
  ends: ['Kingfisher', 'Out and Back'],
  final: 'Two for Joy',
  last: 'twh',
  /* over their head, and both edges from behind */
  *fin(p, v) {
    const s = lineUp(p, v, 30),
      x0 = p.x,
      x1 = solid(R.z, v.x - s * 26, v.y, 'walk') ? p.x : v.x - s * 26;
    act(p, 'twr');
    act(v, 'stagger');
    Snd.play('jump2');
    yield 0.13;
    Snd.hit('cut', 0, 0);
    VFX.hit(v, p.aim, MV.tw1, EL.steel, 'cut', 0);
    act(v, 'hurt3');
    hitstop(0.05);
    act(p, 'flip');
    for (let i = 1; i <= 11; i++) {
      const u = i / 11;
      p.x = lerp(x0, x1, u * u * (3 - 2 * u));
      p.z = Math.sin(u * Math.PI) * 54;
      yield 0.024;
    }
    p.z = 0;
    face(p, v.x);
    act(p, 'twh');
    p.skip = 0.06;
    slowmo(0.3, 0.32);
    yield 0.14;
    for (const a of [0.72, -0.72]) VFX.add({ k: 'cut', x: v.x, y: v.y + 1, z: 14, a, r: 62, w: 4, dur: 0.3, c: '#dff3ff' });
    Snd.play('dash');
    plumes(v.x, v.y, 16, 7);
    return [p.aim, 330, 120];
  },
  arts: [
    { nm: 'Scissor', art: 'snip', ic: 'asnip', cd: 5, far: 130, c: '#dfe9ff', d: 'One blade on either side of them, shut. It holds them still, it opens guards, and then it cuts.' },
    { nm: 'Swallow', art: 'swallow', ic: 'aswal', cd: 7, far: 190, c: '#8fe6ff', d: 'Through one, and the next, and the next, banking low, until everybody near has been passed.' },
    { nm: 'Both of You', art: 'both', ic: 'aboth', air: 1, cd: 15, far: 150, c: '#6fd6ff', d: 'For six seconds a shadow repeats everything you land, from the other side of them.' },
    { nm: 'Feather Storm', art: 'feather', ic: 'astorm', far: 200, c: '#dfeaff', pose: 'artBoth', d: 'They are picked up by a wind made of feathers. Then you come down through the middle of it.' },
  ],
  art: {
    /* ---------- the endings, and out of a dodge ---------- */
    *drill(e, m, t, a) {
      const B1 = blowOf(e, MV.drill1),
        B2 = blowOf(e, MV.drill2),
        d = t ? clamp(dist(e, t) + 46, 76, 142) : 112,
        ca = Math.cos(e.aim),
        sa = Math.sin(e.aim) * 0.85;
      play(e, 'twe', 0.17, 0.2, 0.6, 0.15);
      yield 0.11;
      Snd.play('dash');
      VFX.dust(e.x, e.y, 8, 90);
      yield* land(e);
      a.thru = a.fly = a.gho = 1;
      e.inv = Math.max(e.inv, 0.36);
      const S = { x: e.x, y: e.y, u: 0 };
      // the thread it cuts in the air
      VFX.add({
        k: 'do', x: e.x, y: e.y, z: 0, dur: 0.5,
        draw(g, X, Y, u) {
          const n = 26,
            far = S.u * d,
            thin = Math.max(0, 1 - u * 1.1);
          for (const [p0, c] of [[0, '#fff'], [Math.PI, m.c || '#8fe6ff']]) {
            g.strokeStyle = c;
            g.globalAlpha = 0.85 * thin;
            g.lineWidth = 0.6 + 2 * thin;
            g.beginPath();
            for (let i = 0; i <= n; i++) {
              const s = Math.max(0, far - 66 * thin) + (far - Math.max(0, far - 66 * thin)) * (i / n),
                q = s * 0.13 + p0,
                r = 13 * Math.min(1, (far - s) / 16 + 0.3);
              g.lineTo(X + ca * s, Y + sa * s - 12 - Math.sin(q) * r - (Math.abs(sa) > 0.5 ? 0 : 0));
            }
            g.stroke();
          }
        },
      });
      let n = 0,
        q = 0;
      yield* glide(e, d, 0.3, (u, dt) => {
        S.u = u;
        e.z = 5 + Math.sin(Math.PI * u) * 4;
        while (n < 5 && u >= (n + 0.5) / 5) {
          n++;
          if (artHit(e, B1)) Snd.hit('cut', 0, n);
          Snd.swing('twin', 0);
        }
        if ((q -= dt) <= 0) {
          q = 0.05;
          VFX.add({ k: 'ring', x: e.x, y: e.y, z: 12, r: 24, dur: 0.22, c: '#dff3ff' });
        }
      });
      e.z = e.vz = 0;
      a.thru = a.fly = a.gho = 0;
      play(e, 'twel', 0.05, 0.36);
      e.mv = B2;
      e.vx = ca * 210;
      e.vy = sa * 210;
      yield* land(e);
      artHit(e, B2);
      kick(e.aim, 5);
      VFX.dust(e.x, e.y, 6, 60);
      Snd.play('skid');
      yield 0.15;
      a.soft = 1;
      yield 0.1;
      a.soft = 2;
      yield 0.12;
    },
    *outback(e, m, t, a) {
      const B1 = blowOf(e, MV.wing1),
        B2 = blowOf(e, MV.wing2),
        col = pairOf(e),
        ca = Math.cos(e.aim),
        sa = Math.sin(e.aim) * 0.85;
      play(e, 'twg', 0.21, 0.24);
      yield* stepIn(e, t, 70, 30, 0.1);
      yield* land(e);
      Snd.swing('twin', 1);
      Snd.play('whistle');
      a.bare = 1;
      const x0 = e.x + ca * 10,
        y0 = e.y + sa * 10,
        D = t ? clamp(dist(e, t) - 8, 50, 126) : 92,
        W = [{ x: x0, y: y0 }, { x: x0, y: y0 }],
        fx = {
          k: 'do', x: x0, y: y0, z: 14, dur: 3,
          draw(g, X, Y, u, h) {
            W.forEach((w, i) => loose(g, X + w.x - h.x, Y + w.y - h.y, (i ? -1 : 1) * R.t * 34, 17, col[i]));
          },
        };
      VFX.add(fx);
      try {
        for (const back of [0, 1]) {
          const seen = [new Set(), new Set()];
          if (back) play(e, 'twgw');
          yield* passing(back ? 0.27 : 0.29, (u, dt) => {
            const f = back ? 1 - u * u : Math.sin((u * Math.PI) / 2),
              s = Math.sin(Math.PI * (back ? u : u)) * (back ? -26 : 38),
              ox = back ? lerp(e.x + ca * 8, x0, 1 - u) : x0,
              oy = back ? lerp(e.y + sa * 8, y0, 1 - u) : y0;
            W.forEach((w, i) => {
              const k = i ? -1 : 1;
              w.x = ox + ca * D * f - Math.sin(e.aim) * s * k;
              w.y = oy + sa * D * f + Math.cos(e.aim) * s * k * 0.8;
              artHit(e, B1, null, w.x, w.y, seen[i]);
              if (often(30, dt)) part(w.x, w.y, 14, { c: col[i], l: 0.24, s: 1.2, gl: 1 });
            });
          });
          if (!back) {
            // where they meet
            const cx = x0 + ca * D,
              cy = y0 + sa * D;
            artHit(e, B2, null, cx, cy);
            Snd.play('parry');
            for (const q of [0.7, -0.7]) VFX.add({ k: 'cut', x: cx, y: cy + 1, z: 14, a: q, r: 44, w: 4, dur: 0.24, c: '#dff3ff' });
            VFX.add({ k: 'ring', x: cx, y: cy, z: 12, r: 30, dur: 0.24, c: '#fff' });
            kick(e.aim, 5);
            yield 0.05;
          }
        }
      } finally {
        fx.dur = 0.001;
        a.bare = 0;
      }
      play(e, 'twgc', 0.05, 0.36);
      yield* land(e);
      Snd.play('metal');
      VFX.add({ k: 'pop', x: e.x, y: e.y, z: 16, r: 18, dur: 0.16, c: '#dff3ff' });
      a.soft = 1;
      yield 0.12;
      a.soft = 2;
      yield 0.14;
    },
    *knees(e, m, t, a) {
      const B = blowOf(e, MV.knees),
        d = t ? clamp(dist(e, t) + 38, 66, 112) : 82,
        seen = new Set();
      play(e, 'twd', 0.09, 0.4);
      a.thru = a.gho = 1;
      e.inv = Math.max(e.inv, 0.2);
      yield 0.05;
      e.mv = B;
      Snd.play('slide');
      Snd.swing('twin', 1);
      yield* glide(e, d, 0.24, (u, dt) => {
        artHit(e, B, null, undefined, undefined, seen);
        if (often(70, dt)) VFX.dust(e.x, e.y, 1, 26);
      }, u => u * (2 - u));
      a.thru = a.gho = 0;
      if (seen.size) {
        // still low, already looking back
        reaim(e, 90);
      }
      a.soft = 1;
      yield 0.1;
      a.soft = 2;
      yield 0.12;
    },

    /* ---------- techniques ---------- */
    *snip(e, m, t, a) {
      const B1 = blowOf(e, MV.snip1),
        B2 = blowOf(e, MV.snip2);
      play(e, 'artSnip', 0.2, 0.3, 0.3);
      a.arm = 0.4;
      yield 0.07;
      Snd.play('dash');
      a.gho = 1;
      yield* stepIn(e, t, 24, 104, 0.12);
      a.gho = 0;
      e.mv = B1;
      yield* land(e);
      e.mv = null;
      const got = [];
      inShape(e, B1, e.x, e.y, e.aim, v => got.push(v));
      Snd.play('clang');
      if (artHit(e, B1)) kick(e.aim, 3);
      // shut on them, and grinding
      const x = e.x + Math.cos(e.aim) * 21,
        y = e.y + Math.sin(e.aim) * 16;
      const more = kn(e, 'twin.a1') && got.length ? blowOf(e, MV.skCut) : null;
      let left = 0.24,
        cuts = 0;
      if (more) a.again = 's1';
      while (left > 0) {
        const dt = yield;
        left -= dt;
        for (const v of got)
          if (!v.dead && !bulky(v)) {
            v.vx = v.vy = 0;
            v.x += (x - v.x) * Math.min(1, dt * 9);
            v.y += (y - v.y) * Math.min(1, dt * 9);
          }
        if (often(got.length ? 70 : 26, dt)) part(x + rnd.r(-3, 3), y, 15 + rnd.r(-2, 4), { k: 1, vx: rnd.r(-130, 130), vy: rnd.r(-50, 50), vz: rnd.r(40, 170), g: 520, c: rnd() < 0.4 ? '#fff' : '#ffd98a', l: rnd.r(0.14, 0.3), s: 1.4, gl: 1 });
        if (got.length) shake(1.2);
        if (!more || cuts > 4 || !(onceMore(0, 300) || In.hit('light', 300))) continue;
        // and again, while you have them
        cuts++;
        left = 0.21;
        play(e, 'artSnip', 0.05, 0.3, 0.6);
        artHit(e, more);
        Snd.play(cuts > 4 ? 'clang' : 'links');
        Snd.swing('twin', 0);
        R.moveNote = null;
        if (cuts > 4 || cuts === 1) num(x, y, 52, cuts > 4 ? 'Enough!' : 'Snip snip', m.c);
        VFX.add({ k: 'cut', x, y: y + 1, z: 14, a: cuts % 2 ? 0.7 : -0.7, r: 44, w: 3, dur: 0.18, c: m.c });
        kick(e.aim, 2.4);
      }
      a.again = '';
      play(e, 'artSnap', 0.09, 0.4);
      e.mv = B2;
      yield* land(e);
      Snd.swing('twin', 1);
      const n = artHit(e, B2);
      if (kn(e, 'twin.a2'))
        for (const v of got) {
          if (v.dead || v.gone) continue;
          addFx(v, 'mark', 5, e);
          num(v.x, v.y, 48, 'Marked', m.c);
        }
      for (const q of [0.5, -0.5]) VFX.add({ k: 'cut', x, y: y + 1, z: 14, a: q, r: n ? 66 : 48, w: 4, dur: 0.24, c: m.c });
      if (n) {
        R.impact = Math.max(R.impact, 0.05);
        kick(e.aim, 7);
      }
      a.arm = 0;
      yield 0.16;
      a.soft = 1;
      yield 0.12;
      a.soft = 2;
      yield 0.12;
    },
    *swallow(e, m, t, a) {
      const B1 = blowOf(e, MV.swal1),
        B2 = blowOf(e, MV.swal2),
        aim0 = e.aim,
        flock = kn(e, 'twin.b1'),
        home = kn(e, 'twin.b2'),
        L = foesIn(e, flock ? 210 : 170).slice(0, flock ? 7 : 4),
        n = Math.max(flock ? 5 : 3, L.length),
        P = [[e.x, e.y]],
        S = { t: 0 };
      if (t && L.includes(t)) L.splice(0, 0, ...L.splice(L.indexOf(t), 1));
      play(e, 'artSwalL', 0.1, 0.1);
      yield 0.06;
      a.thru = a.gho = a.fly = 1;
      e.inv = Math.max(e.inv, 0.2 + n * 0.17 + (home ? 0.5 : 0));
      // the line it leaves: thin, sharp at every turn
      VFX.add({
        k: 'do', x: e.x, y: e.y, z: 0, dur: 0.4 + n * 0.17 + (home ? 0.4 : 0),
        draw(g, X, Y, u, h) {
          const q = P.concat([[e.x, e.y]]);
          for (let i = 1; i < q.length; i++) {
            const old = clamp((q.length - 1 - i) * 0.24 + Math.max(0, u - 0.6) * 2, 0, 1);
            VFX.lens(g, X + q[i - 1][0] - h.x, Y + q[i - 1][1] - h.y - 13, X + q[i][0] - h.x, Y + q[i][1] - h.y - 13, 3.4 * (1 - old), m.c, 0.8 * (1 - old), 0.8);
            VFX.lens(g, X + q[i - 1][0] - h.x, Y + q[i - 1][1] - h.y - 13, X + q[i][0] - h.x, Y + q[i][1] - h.y - 13, 1.4 * (1 - old), '#fff', 1 - old, 0.8);
          }
        },
      });
      for (let i = 0; i < n; i++) {
        const last = i === n - 1,
          live = L.filter(v => !v.dead && !v.gone),
          v = live.length ? live[i % live.length] : null,
          B = last ? B2 : B1,
          seen = new Set();
        if (v) e.aim = Math.atan2(v.y - e.y, v.x - e.x);
        else e.aim = aim0 + (i % 2 ? -0.7 : 0.7);
        e.f = Math.cos(e.aim) >= -0.01 ? 1 : -1;
        const d = v ? clamp(dist(e, v) + 32, 46, 200) : 62;
        play(e, i % 2 ? 'artSwalL' : 'artSwalR', 0.05, 0.1);
        e.mv = B;
        Snd.swing('twin', last);
        if (i) Snd.play('dash');
        yield* glide(e, d, clamp(d / 780, 0.075, 0.18), u => {
          e.z = 4;
          artHit(e, B, null, undefined, undefined, seen);
        });
        P.push([e.x, e.y]);
        if (seen.size) VFX.add({ k: 'cut', x: v ? v.x : e.x, y: (v ? v.y : e.y) + 1, z: 14, a: e.aim, r: last ? 80 : 56, w: 3, dur: 0.2, c: m.c });
        if (!last) yield 0.03;
      }
      if (home) {
        // back the way it came, and nobody has moved out of it
        const B3 = blowOf(e, MV.skHome),
          seen = new Set(),
          way = L.filter(v => !v.dead && !v.gone).slice(0, 5).reverse().map(v => [v.x, v.y]);
        way.push(P[0]);
        yield 0.05;
        Snd.play('whistle');
        for (let i = 0; i < way.length; i++) {
          const dx = way[i][0] - e.x,
            dy = (way[i][1] - e.y) / 0.85,
            d = hypot(dx, dy);
          if (d < 4) continue;
          e.aim = Math.atan2(dy, dx);
          e.f = dx >= 0 ? 1 : -1;
          play(e, i % 2 ? 'artSwalL' : 'artSwalR', 0.04, 0.1);
          e.mv = B3;
          Snd.swing('twin', i === way.length - 1);
          yield* glide(e, d, clamp(d / 1150, 0.05, 0.2), () => {
            e.z = 4;
            artHit(e, B3, null, e.x, e.y, seen);
          });
          P.push([e.x, e.y]);
        }
      }
      e.z = e.vz = 0;
      a.thru = a.gho = a.fly = 0;
      play(e, 'twel', 0.05, 0.36);
      e.vx = Math.cos(e.aim) * 190;
      e.vy = Math.sin(e.aim) * 160;
      VFX.dust(e.x, e.y, 7, 70);
      Snd.play('skid');
      plumes(e.x, e.y, 14, 5);
      yield 0.14;
      a.soft = 1;
      yield 0.1;
      a.soft = 2;
      yield 0.12;
    },
    *both(e, m, t, a) {
      play(e, 'artBoth', 0.17, 0.3);
      a.fly = e.z > 0 ? 1 : 0;
      e.vz = 0;
      yield 0.1;
      Snd.play('glass');
      yield* land(e);
      if (e.shadow) echoOver(e);
      const long = kn(e, 'twin.c1');
      e.shadow = { t: long ? 10 : 6, k: long ? 0.55 : 0.4, swap: kn(e, 'twin.c2') ? 1 : 0, x: e.x, y: e.y, q: [], flip: false };
      VFX.add({ k: 'pop', x: e.x, y: e.y, z: 14, r: 30, dur: 0.24, c: m.c });
      VFX.add({ k: 'lines', x: e.x, y: e.y - 6, z: 13, a: -Math.PI / 2, id: 3, dur: 0.24, c: m.c });
      Snd.play('dodge');
      plumes(e.x, e.y, 16, 6, '#bfefff');
      a.fly = 0;
      a.soft = 1;
      yield 0.12;
      a.soft = 2;
      yield 0.12;
    },
    *feather(e, m, t, a) {
      const B1 = blowOf(e, MV.storm1),
        B2 = blowOf(e, MV.storm2),
        x0 = e.x,
        y0 = e.y,
        aim = e.aim,
        C = { on: 0, u: 0 },
        P = Array.from({ length: 40 }, (_, i) => ({ q: i * 2.4, h: (i * 0.618) % 1, l: rnd.r(8, 14), v: rnd.r(0.8, 1.2) })),
        storm = {
          k: 'do', x: x0, y: y0, z: 0, dur: 9,
          draw(g, X, Y) {
            const now = R.t;
            // the wind itself: open at the top, narrow where he stands
            g.strokeStyle = '#dfeaff';
            for (let i = 0; i < 13; i++) {
              const h = i * 8.4 + 2,
                r = (13 + i * 5) * C.on,
                q = now * (9 - i * 0.3) + i * 1.3;
              g.globalAlpha = 0.34 * C.on * (1 - i / 17);
              g.lineWidth = 1.4 - i * 0.05;
              for (const k of [0, 2.3, 4.1]) {
                g.beginPath();
                g.ellipse(X, Y - h, r, r * 0.42, 0, q + k, q + k + 1.3);
                g.stroke();
              }
            }
            for (const f of P) {
              const h = (f.h + now * 0.34 * f.v) % 1,
                q = f.q + now * (8.4 - h * 2.6) * f.v,
                r = (15 + h * 60) * C.on,
                front = Math.sin(q) > 0;
              plume(g, X + Math.cos(q) * r, Y + Math.sin(q) * r * 0.42 - h * 108, q + Math.PI / 2 + 0.3, f.l * (front ? 1.1 : 0.8), front ? '#fbfdff' : '#a9bfe0', (front ? 0.95 : 0.55) * C.on * Math.min(1, (1 - h) * 5));
            }
          },
        };
      ultOn(e, a, '#1c2a4c', 0.5);
      R.focus = { x: x0, y: y0, art: 1 };
      R.zoomT = 0.92;
      a.fly = 1;
      VFX.add(storm);
      try {
        play(e, 'artStorm');
        Snd.play('wind');
        const L = foesIn(e, 180).slice(0, 12).map((v, i) => ({ v, q: Math.atan2((v.y - y0) * 1.3, v.x - x0), r: dist(e, v), z: v.z, big: bulky(v), to: 26 + (i % 3) * 9, h: 24 + (i % 4) * 12 }));
        let k = 0.2,
          n = 0;
        yield* passing(1.75, (u, dt) => {
          const up = smooth(Math.min(1, u * 1.3));
          C.on = Math.min(1, C.on + dt * 3);
          C.u = u;
          e.z = 52 * up + 0.1;
          R.focus.y = y0 - 26 * up;
          for (const o of L) {
            const v = o.v;
            if (v.dead || v.gone) continue;
            if (o.big) {
              v.vx = v.vy = 0;
              continue;
            }
            o.q += dt * (2 + u * 7);
            o.r += (o.to - o.r) * Math.min(1, dt * 3);
            o.z += (o.h * up - o.z) * Math.min(1, dt * 5);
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
          if ((k -= dt) <= 0) {
            k = 0.13;
            n++;
            e.mv = B1;
            let any = 0;
            for (const o of L)
              if (!o.v.dead && !o.v.gone && strike(e, o.v, B1)) {
                any++;
                VFX.add({ k: 'cut', x: o.v.x, y: o.v.y + 1, z: o.v.z + 14, a: rnd.r(-1, 1), r: 34, w: 2, dur: 0.14, c: '#dfeaff' });
              }
            if (any) onPlayerHit(B1, Math.min(2, any));
            Snd.swing('twin', n % 4 === 0);
            if (n % 4 === 0) Snd.play('wind');
            shake(1.6);
          }
        });
        // a moment in which nothing falls
        e.mv = null;
        e.aim = aim;
        play(e, 'twh', 0.5, 0.5);
        R.zoomT = 1.16;
        yield 0.3;
        flash(0.25, '#dff3ff');
        Snd.play('charged');
        const z1 = e.z;
        yield* passing(0.19, (u, dt) => {
          e.z = z1 * (1 - u * u);
          if (often(60, dt)) VFX.streaks(e.x + rnd.r(-9, 9), e.y, e.z + 22, -Math.PI / 2, 1, 130, ['#fff', '#dfeaff'], 0.2, 0.2);
        });
        const rain = kn(e, 'twin.u');
        e.mv = Object.assign({}, B2, { rg: 42 }); // the edge itself is no longer than it was
        yield* land(e);
        e.z = e.vz = 0;
        R.zoomT = 1;
        R.impact = 0.12;
        R.dusk.d = R.dusk.t + 0.3;
        for (const o of L)
          if (!o.v.dead && !o.big) {
            o.v.z = Math.min(o.v.z, 26);
            o.v.vz = 0;
          }
        artHit(e, rain ? Object.assign({}, B2, { kb: 90 }) : B2, null, x0, y0);
        for (const q of [0.52, -0.52]) VFX.add({ k: 'cut', x: x0, y: y0 + 2, z: 10, a: q, r: 190, w: 9, dur: 0.44, c: '#dff3ff' });
        quake(x0, y0, 46, '#dfeaff', 12);
        for (let i = 1; i < 4; i++) ringFx(x0, y0, i * 42, '#dfeaff');
        flash(0.6, '#eef6ff');
        kick(Math.PI / 2, 11);
        Snd.play('big');
        Snd.play('crash');
        storm.dur = 0.001;
        plumes(x0, y0, 30, 34, '#f7faff', 150);
        if (rain) moult(e, blowOf(e, MV.skMoult), x0, y0, 112, 4);
        a.soft = 1;
        yield 0.3;
        a.soft = 2;
        yield 0.24;
      } finally {
        storm.dur = 0.001;
        ultOver(e);
      }
    },
  },
  yours: {
    one: X('Right', 'arc', { an: 'tw1', rg: 42, a: 140, w: 0.32, r: 0.2, d: 0.6, st: 120, kb: 40, big: 0 }),
    two: X('Left', 'arc', { an: 'tw2', rg: 42, a: 140, w: 0.18, r: 0.24, d: 0.6, st: 130, kb: 40, big: 0 }),
    four: X('Wide Open', 'arc', { an: 'tw3', rg: 44, a: 200, w: 0.26, r: 0.3, d: 0.8, st: 130, kb: 60, big: 0 }),
    three: X('Once Round', 'circle', { an: 'tw4', rg: 46, w: 0.36, r: 0.55, d: 0.6, st: 120, kb: 60, big: 0, mt: [2, 0.13], dl: [0.25, 0.25] }),
    heavy: X('Crossbill', 'arc', { an: 'twh', rg: 48, a: 130, w: 0.52, r: 0.6, d: 1.5, st: 200, kb: 220 }),
    dash: X('On Your Knees', 'charge', { an: 'twd', w: 0.36, r: 0.5, dur: 0.28, sp: 440, d: 1.05, kb: 90 }),
    flurry: X('Kingfisher', 'charge', { an: 'twe', w: 0.52, r: 0.6, dur: 0.3, sp: 560, d: 1.5, kb: 150 }),
    rise: X('Up and Up', 'arc', { an: 'rise', rg: 42, a: 160, w: 0.3, r: 0.5, d: 0.85, kb: 30, lift: 200, big: 0 }),
    drop: X('Both Points', 'leap', { an: 'plunge', rg: 180, rad: 40, w: 0.38, r: 0.6, hi: 92, ld: 0.5, d: 1.35 }),
    run: X('Mantis', 'charge', { an: 'twq', w: 0.42, r: 0.55, dur: 0.28, sp: 460, d: 1.3, kb: 190 }),
    cross: X('Out and Back', 'proj', { an: 'twg', n: 2, spread: 26, sp: 260, rad: 9, life: 0.7, w: 0.5, r: 0.6, d: 0.75, kb: 80, big: 0, el: 'steel', shp: 'wave', pierce: 1 }),
  },
  weapons: {
    gutting: W_('Gutting Pair', 'twin', 1, 1, 1, 1, { c: '#c3cad6', l: 13, cv: 0.5, h: '#6a4a34', g: '#8d8478' }, null, 'Two fish knives that have never once agreed about a fish.'),
    quarrel: W_('Quarrel and Answer', 'twin', 2, 1.12, 1.05, 1, { c: '#e8ecf6', c2: '#e2a45a', l: 14.5, cv: 1, g: '#8a3b4a' }, 'bleed', 'The left one starts it.'),
    gullwing: W_('Gullwing Pair', 'twin', 3, 1.3, 1.08, 1.02, { c: '#f1f5ff', l: 15.5, cv: 1.7, g: '#e9b44a' }, 'quick', 'Carried as two, forged as one.'),
    ebb: W_('Ebb and Flow', 'twin', 4, 1.53, 1.06, 1.08, { c: '#8feaf0', c2: '#3f8fc8', l: 17, cv: 1.2, g: '#dff3ff', h: '#1f3a52' }, 'leech', 'One takes it out of them. The other brings it back.'),
    sorrow: W_('Sorrow and Joy', 'twin', 5, 1.82, 1.12, 1.12, { c: '#1d1a2b', c2: '#fbfaf4', l: 18, cv: 1.5, g: '#e9b44a', h: '#3a2430' }, 'hollow', 'One for the start of a fight and two for the end of it.'),
  },
});
Object.assign(ICONS, {
  twin: ['#M2.4 21.6 4.6 19.2 6.8 21.4 4.6 23.6z', 'M5.4 18.6 18.4 2.4c1.4 3.6-1 8-4.6 11.4L8 20.4', '#M21.6 21.6 19.4 19.2 17.2 21.4 19.4 23.6z', 'M18.6 18.6 5.6 2.4C4.2 6 6.6 10.4 10.2 13.8L16 20.4'],
  asnip: ['M12 13.6 5 2.4M12 13.6 19 2.4', '#M10 12h4v3.4h-4z', 'M4 18.4a3 3 0 1 0 6 0 3 3 0 1 0-6 0M14 18.4a3 3 0 1 0 6 0 3 3 0 1 0-6 0M11 15.4 9 16.6M13 15.4l2 1.2'],
  aswal: ['#M1.6 5.4C8 5.6 11.4 8 13 11.2c2.4-1.6 5-1.8 8.6-.6-3 .6-5 1.8-6.4 3.8 1 2 2.4 3.8 5.2 6.2-4.4-.8-7-2-8.8-3.8C8.4 16 4.4 12 1.6 5.4z', 'M2 14.6c1.2 2.4 2.8 4 5 5.2'],
  aboth: ['#M8.6 2.6a3 3 0 1 0 .1 0zM4 21.4l1.2-9c.3-2 5.9-2 6.6 0l1 5.2-2.6 3.8z', 'M15.6 3.4a3 3 0 0 1 1.4 5.6M15 11.4c2.6-.6 4 .2 4.4 1.6l1 8.4M15.6 21.4h1.8'],
  astorm: ['M4 4.4c5-2.6 13-2.4 16 .6M5.6 9.4c4-2 10-1.8 12.6.2M7.6 14c2.8-1.4 6.4-1.2 8.2.2M10 18.4c1.4-.6 3-.6 4 0', '#M12 23.4 10.6 20.6h2.8z', '#M19 11.4c2.4 1.2 3.4 3.6 2.8 6.6-2.4-1.2-3.4-3.6-2.8-6.6z'],
});
