/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake finds: what every island still has to show and how much of it has been seen, the stamp an island gives to somebody who
   has seen all of it, and a picture of everything that was ever brought up, landed or carried. The album is in findpage.js. */
'use strict';
const FINDS = (() => {
  /* ---------- pictures: 32 units across, drawn round 0,0 ---------- */
  /** Only on what is already there: shade, light and marks that must not leave the thing. */
  const on = (B, f) => {
    B.g.globalCompositeOperation = 'source-atop';
    f(B);
    B.g.globalCompositeOperation = 'source-over';
    return B;
  };
  const turn = (B, a, f, x = 0, y = 0) => {
    B.g.save();
    B.g.translate(x, y);
    B.g.rotate(a);
    f(B);
    B.g.restore();
    return B;
  };
  const glowing = (B, x, y, r, c) => {
    // soft light cannot be made of hard pixels: rings of it, each a little brighter
    for (const [k, a] of [[1, 0.24], [0.72, 0.4], [0.46, 0.7]]) {
      B.g.globalAlpha = a;
      B.disc(x, y, r * k, c);
    }
    B.g.globalAlpha = 1;
    return B;
  };
  /* what the sea kept, in the order of ALOFT.LOST */
  const KEPT = {
    brinehook: [
      B => {
        // the seal: a turned handle and a brass foot, thumbed smooth
        B.path('#8a5530', 'M-3 -2 Q-6.4 -6 -4.8 -10.5 Q-3 -14.5 0 -14.5 Q3 -14.5 4.8 -10.5 Q6.4 -6 3 -2 L3.4 3 L-3.4 3 Z');
        B.path('#d8a94a', 'M-5 2.4 L5 2.4 L9.4 7 L9.4 11 Q0 15 -9.4 11 L-9.4 7 Z');
        on(B, () => {
          B.path('#c08048', 'M-4 -9 Q-2.6 -13.4 0.4 -13.8 Q-2 -9 -1.4 -3 L-3 -3 Z');
          B.path('#5e361c', 'M2.4 -14 Q5.4 -9 2.2 -3 L2.6 2.2 L7 2.2 L7 -14 Z');
          B.path('#fbe3a0', 'M-8.6 7.2 L-4.8 3.2 L-2.4 3.2 L-5.4 12.6 L-8.6 11.4 Z');
          B.path('#94692a', 'M4.4 2.4 L10 7 L10 12 L4 14 Z');
          B.line('#94692a', 0.9, -9.4, 7.4, 0, 9.8, 9.4, 7.4);
          B.line('#5e361c', 0.8, -3.4, -1.6, 3.4, -1.6);
        });
      },
      B => {
        // one left clog
        B.path('#d9a35c', 'M-14 3 Q-14 -4 -9.4 -5.4 Q-6 -6 -3.4 -3.4 Q2 -1.6 7 -2.6 Q12 -5 14.4 -2.4 Q15.4 1 12 4.4 Q6 8.6 -4 8.4 L-12 8.4 Q-14 7.4 -14 3 Z');
        on(B, () => {
          B.path('#a8733a', 'M-15 5 Q0 7 15 1 L15 12 L-15 12 Z');
          B.path('#f0c88a', 'M3 -1.4 Q9 -2.4 13 -2.8 Q12 -0.6 6 0.6 Z');
          B.path('#c0392e', 'M-3 -3.6 Q1 -1.6 4 -2 Q5.6 2 4.4 8.6 L0 8.6 Q1.4 2 -3 -3.6 Z');
          B.path('#e8685a', 'M-2 -3 Q1 -1.6 3 -1.8 L3.4 0 Q0.6 0 -2 -3 Z');
          B.disc(2.6, 2.6, 1.3, '#f7ead0');
        });
        B.disc(-8.2, -3, 4.6, '#3a2416', 2.2);
        B.disc(-8.2, -2.4, 3.6, '#5a3820', 1.4);
      },
      B => {
        // a crate of tea, still dry
        B.rect(-12, -7, 24, 18, '#b07a44').poly('#c9935a', -12, -7, -8.4, -11.4, 14.6, -11.4, 12, -7).poly('#7e5228', 12, -7, 14.6, -11.4, 14.6, 6.4, 12, 11);
        on(B, () => {
          for (const y of [-1, 5]) B.rect(-12, y, 24, 0.8, '#7e5228');
          B.rect(-12, -7, 2.6, 18, '#94632f').rect(9.4, -7, 2.6, 18, '#94632f').rect(-12, -7, 24, 0.8, '#e2b47c');
          for (const [x, y] of [[-10.7, -5], [10.7, -5], [-10.7, 9], [10.7, 9]]) B.disc(x, y, 0.8, '#4a2e16');
          B.path('#2f6a45', 'M-6 5.6 Q-6.6 -2.6 2 -4 Q6.4 -4 6.4 -4 Q6.4 4.6 -2.4 6.6 Z').line('#8fc487', 0.9, -5.4, 5.8, 0, 0.6, 5, -3);
        });
      },
    ],
    thistledown: [
      B => {
        // the whistle, on its cord
        B.line('#6a4a34', 1.3, -8, -5, -13, -10, -8, -14, 0, -13, 4, -9, 1, -5.4);
        turn(B, -0.32, () => {
          B.path('#ece0c4', 'M-13 -3.4 L8 -4.6 Q13.6 -4 13.6 0 Q13.6 4 8 4.6 L-13 3 Z');
          on(B, () => {
            B.path('#c2ae86', 'M-14 1 L14 1.4 L14 6 L-14 6 Z').rect(-14, -3, 26, 1.1, '#fffaea');
            B.rect(-9, -5, 1.6, 10, '#8a6a44').rect(9, -6, 1.4, 12, '#8a6a44');
          });
          B.path('#2a1c16', 'M2 -4.8 L6.6 -5 L5 -1.2 L2 -1.2 Z').disc(-3.4, -1.6, 1.2, '#2a1c16');
        }, 0, 3);
      },
      B => {
        // good for one sack
        B.disc(0, 0, 12.4, '#7a4220').disc(0, -0.5, 11.6, '#c4753a').disc(0, 0, 9.4, '#a85e2c').disc(0, 0.5, 8.8, '#bd6c34');
        B.path('#e6a468', 'M-8.8 -7 Q-3 -12.4 4 -10.8 Q-3 -10 -7.6 -4.8 Z');
        for (let i = 0; i < 4; i++) turn(B, i * (Math.PI / 2) + 0.36, () => B.poly('#7a4220', -0.8, -0.8, -0.8, -8, 3, -7, 3, -2).line('#e6a468', 0.6, 0, -2, 0, -7.4));
        B.rect(-1.6, -1.6, 3.2, 3.2, '#2a1610');
      },
      B => {
        // a very old kite
        B.line('#8a7a5a', 0.9, -4, 9, -7, 12, -3, 13.4, -6, 15.6);
        B.poly('#c0392e', -7.6, 11, -4.8, 10.6, -5.4, 12.6).poly('#e9b44a', -4.6, 13, -2, 13, -3.2, 15);
        B.poly('#d8574a', 1, -15, 11, -3.4, 1.4, -2.6).poly('#e9c06a', 1, -15, -9.4, -2, 1.4, -2.6).poly('#3f7f8f', 11, -3.4, -4, 9.6, 1.4, -2.6).poly('#b8443a', -9.4, -2, -4, 9.6, 1.4, -2.6);
        on(B, () => {
          B.line('#5a3a22', 1, 1, -15, 1.4, -2.6, -4, 9.6).line('#5a3a22', 1, -9.4, -2, 1.4, -2.6, 11, -3.4);
          B.poly('#efe2c0', 4.6, -9, 8.6, -7.8, 6.4, -4.6, 3.6, -5.8).line('#8a5a34', 0.5, 4.6, -9, 5.4, -8, 5, -7.2, 6, -6);
          B.poly('#7a2f28', -7, -0.6, -4.4, 0.6, -5.6, 3);
        });
      },
    ],
    tombola: [
      B => {
        // it lands on six even down there
        B.poly('#f6eed8', 0, -13, 12, -7, 0, -1, -12, -7).poly('#dccfae', -12, -7, 0, -1, 0, 13, -12, 7).poly('#b9a884', 12, -7, 0, -1, 0, 13, 12, 7);
        for (const [x, y] of [[-4, -9], [0, -7], [4, -5], [-0.4, -10.8], [3.8, -8.8], [7.8, -7]]) B.disc(x - 1.6, y + 0.8, 1.35, '#a02c2c', 0.95);
        for (const [x, y] of [[-9, -1], [-6, 3], [-3, 7]]) B.disc(x, y, 1.1, '#3a2a30', 1.5);
        for (const [x, y] of [[4, 3], [8.4, 5]]) B.disc(x, y, 1.1, '#2a1e26', 1.5);
        B.line('#fffdf2', 0.8, -11.6, -7, 0, -1.2, 11.6, -7);
      },
      B => {
        // the clown's other shoe
        B.path('#c0303a', 'M-14 -4 Q-14 -9 -8 -8.6 L-3 -8 Q-2 -3 5 -2.8 Q14.6 -4.4 15 2.4 Q15 6.4 10 6.6 L-13 6.6 Z');
        on(B, () => {
          B.path('#8a1c2a', 'M-15 3 Q2 5 15 3.4 L15 8 L-15 8 Z').path('#e8606a', 'M4 -1.6 Q11 -3 13.6 0 Q9 -0.6 4 0.4 Z');
          B.rect(-15, 5.4, 32, 2, '#f3dc9a');
          for (let i = 0; i < 3; i++) B.line('#fff3cf', 0.9, -5 + i * 2.6, -5.4 + i * 1.5, -2.4 + i * 2.6, -6.4 + i * 1.7);
        });
        B.path('#5a1420', 'M-13.4 -5 Q-13 -8.4 -8 -8.2 L-3.6 -7.6 Q-6 -5 -13.4 -5 Z');
        for (const [x, y, r] of [[12, -3.4, 3.2], [9.8, -5, 2.2], [14, -5.4, 2.2], [12, -6.6, 2.2]]) B.disc(x, y, r, '#f0b83a');
        B.disc(11, -5.4, 1.3, '#ffe49a');
      },
      B => {
        // fakes, and good ones
        for (let i = 0; i < 17; i++) {
          const a = (i / 17) * TAU + 0.6,
            x = Math.cos(a) * 11.4 * (1 + 0.12 * Math.sin(a * 2)),
            y = Math.sin(a) * 9.4 + 1;
          B.disc(x, y, 2.15, i % 5 === 2 ? '#e6b9c8' : '#cfd9e6').disc(x - 0.6, y - 0.7, 0.9, '#ffffff').disc(x + 0.7, y + 0.9, 0.7, i % 5 === 2 ? '#b57f94' : '#93a4bd');
        }
        B.rect(-2.2, -11.4, 4.4, 3.2, '#d8a94a').rect(-2.2, -11.4, 4.4, 1, '#fbe3a0');
      },
    ],
    lanternfen: [
      B => {
        // it is very pleased to see you
        B.path('#6fa8a0', 'M-3.6 -8 L3.6 -8 L3.6 -4 Q10 -1.4 10 5 Q10 13.6 0 13.6 Q-10 13.6 -10 5 Q-10 -1.4 -3.6 -4 Z');
        on(B, () => {
          B.path('#a9dccb', 'M-2.6 -8 L2.6 -8 L2.6 -3.2 Q8.6 -1 8.6 5 Q8.6 12.2 0 12.2 Q-8.6 12.2 -8.6 5 Q-8.6 -1 -2.6 -3.2 Z');
          glowing(B, 0, 5.4, 8.4, '#fff2a8');
          B.disc(0, 5.4, 2.5, '#ffffff').line('#ffffff', 0.9, -6.6, 1.6, -7, 5, -5.6, 8.6);
        });
        B.rect(-3, -13, 6, 6, '#b98a56').rect(-3, -13, 6, 1.4, '#e0b888').rect(1.4, -13, 1.6, 6, '#8a5f36');
      },
      B => {
        // the note the frogs are always looking for
        turn(B, -0.7, () => {
          B.path('#8fa05a', 'M-15 -2 L14 -2.8 L15.4 0 L14 2.8 L-15 2.2 Z');
          on(B, () => {
            B.rect(-16, 0.6, 33, 3, '#5f7038').rect(-16, -2.2, 33, 1, '#cdd894');
            for (const x of [-9, 9]) B.rect(x, -4, 1.4, 8, '#5f7038');
            B.rect(-13, -4, 3, 8, '#c0563f').rect(-12, -4, 0.7, 8, '#f0a080');
          });
          for (const x of [-4.6, -0.6, 3.4, 7]) B.disc(x, -0.5, 1, '#24301a');
          B.line('#c0563f', 0.8, -11, 2, -9, 7, -11, 9.6).path('#e7f0e2', 'M-11.6 8.6 Q-9 11 -10.6 15.4 Q-13.6 12.6 -11.6 8.6 Z');
        });
      },
      B => {
        // one for each child
        B.path('#8a919c', 'M-14 0 Q-12 -1.6 -10 -0.6 Q0 2.6 10 -0.6 Q12 -1.8 14 -2.4 Q12.6 9.8 3 10 L-4 10 Q-13 9.6 -14 0 Z');
        on(B, () => {
          B.path('#666d7a', 'M-15 5 Q0 9 15 3 L15 12 L-15 12 Z').path('#b7bdc6', 'M-12.6 0.8 Q-6 3.6 0 3.6 Q-6 5.4 -11.4 4 Z');
          for (const [x, y] of [[-6, 6], [3, 5], [8, 3.6], [-1, 8]]) B.disc(x, y, 0.6, '#4c5260');
          B.path('#5f7f4a', 'M3 11 Q7 7 13 4 L12 10 Z');
        });
        B.rect(-2, -6, 4, 7.4, '#f3e6c4').rect(0.8, -6, 1.2, 7.4, '#cbb88a').line('#2a1c16', 0.7, 0, -6, 0, -8).disc(0, -10, 1.7, '#ffce5a', 2.6).disc(0, -9.4, 0.8, '#fff6cf', 1.4);
      },
    ],
    cinderquay: [
      B => {
        // from the first furnace
        turn(B, 0.5, () => {
          B.rect(-3.4, -4, 6.8, 17, '#5c6473').path('#6f7889', 'M-9.4 -3 Q-9.4 -12.4 0 -12.4 Q9.4 -12.4 9.4 -3 Z');
          on(B, () => {
            B.rect(-3.4, -3, 1.7, 17, '#8b95a6').rect(1.6, -3, 2, 17, '#3c4250');
            B.path('#a9b4c4', 'M-7.8 -4.6 Q-7 -10.6 -1 -11 Q-5 -8 -5 -4.6 Z').path('#444b5a', 'M4 -12 Q9.6 -10 9.6 -3 L5 -3 Q7 -8 4 -12 Z');
            B.rect(-9.4, -4, 18.8, 1.2, '#444b5a');
            for (const [x, y] of [[-1, 6], [1, 10], [3, -7]]) B.disc(x, y, 1.1, '#a8613a');
          });
        });
      },
      B => {
        // stopped at the end of a shift
        B.line('#b98a34', 1.6, 2, -12, 7, -14.6, 12, -12, 14, -6.4).line('#f2d27a', 0.6, 2, -12.2, 7, -14.8, 12, -12.2);
        B.rect(-2, -12.6, 4, 4, '#d8a94a').disc(0, 2, 11, '#8a6424').disc(0, 1.6, 10.4, '#dcae4e').disc(0, 2, 8.2, '#f7f0dc');
        for (let i = 0; i < 12; i++) B.rect(Math.sin((i / 12) * TAU) * 6.7 - 0.5, 2 - Math.cos((i / 12) * TAU) * 6.7 - 0.5, 1, 1, i % 3 ? '#9a8a6a' : '#2a1c16');
        B.line('#2a1c16', 1.1, 0, 2, 0, 6.4).line('#2a1c16', 0.8, 0, 2, 0, -4).disc(0, 2, 0.9, '#a02c2c');
        B.path('#fbe3a0', 'M-9 -2 Q-6 -8.4 0 -8.4 Q-6 -6.6 -7.8 -1 Z').line('#c9d4d8', 0.8, 2.6, -2.6, 5.4, 1);
      },
      B => {
        // a fire in it, a long way in
        B.poly('#1c1826', -12, 5, -8.6, -7, 0, -13, 8, -8.6, 13, 3, 7, 11, -5, 11.6);
        on(B, () => {
          B.poly('#33304a', -8.6, -7, 0, -13, 1.4, -3, -5, 1).poly('#12101a', 1.4, -3, 13, 3, 7, 11, 0, 8).poly('#544f78', -8.6, -7, 0, -13, -3, -6.6).poly('#262338', -12, 5, -5, 1, 0, 8, -5, 11.6);
          glowing(B, 1.6, 2.4, 5.6, '#ff7a3a');
          B.disc(1.6, 2.4, 1.5, '#ffe0a0').line('#a9a4d8', 0.8, 0, -12, 1.4, -3, -5, 1).line('#8a86b8', 0.7, 1.4, -3, 8, -8.6);
        });
      },
    ],
    orchardback: [
      B => {
        // not from a fish
        B.path('#3f7f5a', 'M-12 -5 Q-10 -13 0 -13.6 Q10 -13 12 -5 Q12 7 0 14 Q-12 7 -12 -5 Z');
        on(B, () => {
          B.path('#5fa873', 'M-10 -5 Q-8 -11 0 -11.6 Q8 -11 10 -5 Q9.6 5.4 0 11.4 Q-9.6 5.4 -10 -5 Z').path('#84c98d', 'M-7.4 -5 Q-6 -9.4 0 -9.6 Q6 -9.4 7.4 -5 Q7 3 0 8 Q-7 3 -7.4 -5 Z').path('#b5e6a8', 'M-4.4 -5 Q-3.4 -7.4 0 -7.4 Q3.4 -7.4 4.4 -5 Q4 0.4 0 4 Q-4 0.4 -4.4 -5 Z');
          for (const x of [-7, -3.4, 0, 3.4, 7]) B.line('rgba(31,84,58,.55)', 0.6, 0, 13, x, -12);
          B.path('#2a5c44', 'M6 -13 Q12.6 -10 12 -4 Q12 7 1 14 Q10 4 6 -13 Z');
        });
      },
      B => {
        // the initials match a tree
        turn(B, 0.62, () => {
          B.path('#cfd8e2', 'M-1.4 -2.4 L-12 -3 Q-16 -1 -14.4 3.6 Q-12.4 1.6 -10 1.6 L-1.4 2.4 Z');
          on(B, () => B.path('#8b97a8', 'M-16 1 L0 1 L0 3 L-10 3 L-15 5 Z').line('#ffffff', 0.7, -12, -2.2, -2, -1.6));
          B.path('#9a5c34', 'M-2 -3.4 L10 -3.8 Q15 -3 14.6 1.4 Q14 4.4 10 4 L-2 3.4 Z');
          on(B, () => {
            B.path('#6a3c1e', 'M-2 1.2 L15 1.6 L15 5 L-2 5 Z').rect(-2, -3, 14, 0.9, '#c98a58').rect(-2, -4, 1.8, 9, '#d8a94a');
            B.line('#f3dcae', 0.7, 3, -1.6, 3, 1, 4.6, 1).line('#f3dcae', 0.7, 7, 1, 8, -1.6, 9, 1);
          });
        });
      },
      B => {
        // seventy years old, perfect
        B.path('#9fc4c8', 'M-8 -6 L8 -6 Q10.4 -4 10.4 0 L10 11 Q9.6 13.4 7 13.4 L-7 13.4 Q-9.6 13.4 -10 11 L-10.4 0 Q-10.4 -4 -8 -6 Z');
        on(B, () => {
          B.path('#5c2a58', 'M-10 -2 L10 -2 L10 14 L-10 14 Z');
          for (const [x, y] of [[-6, 0.4], [0.6, -0.4], [6.6, 0.8], [-3, 5.4], [3.8, 5.8], [-7.6, 6.6], [8.6, 7], [-5, 10.8], [1, 11], [6.4, 11.4]]) B.disc(x, y, 3.3, '#7d3a72').disc(x - 0.9, y - 1, 1.3, '#b06aa0');
          B.line('#e4f6f4', 1.2, -8, -3.6, -8.6, 9).line('#e4f6f4', 0.7, 8.4, -3, 8.6, 4);
        });
        B.path('#d8574a', 'M-9.6 -6 Q-9 -11.4 -6 -12 L6 -12 Q9 -11.4 9.6 -6 L6.4 -4.4 L3 -6 L0 -4.2 L-3 -6 L-6.4 -4.4 Z');
        on(B, () => {
          for (let x = -8; x < 10; x += 4) B.rect(x, -13, 1.4, 10, 'rgba(255,240,220,.55)');
          B.rect(-10, -8.2, 20, 1.2, '#e9d9a8');
        });
      },
    ],
    vireglass: [
      B => {
        // face down: better so
        turn(B, 0.5, () => {
          B.path('#9aa4b4', 'M-1.8 5 L1.8 5 L2.4 14 Q0 16 -2.4 14 Z').disc(0, -4, 9, '#7b8596', 10.4).disc(-0.4, -4.6, 8.2, '#b4bfcd', 9.4).disc(0, -4, 6.4, '#8f9bac', 7.6).disc(-0.3, -4.3, 5.8, '#a7b3c3', 7);
          for (let i = 0; i < 6; i++) B.disc(Math.cos(i * 1.047) * 2.8, -4 + Math.sin(i * 1.047) * 3.2, 1.7, '#dfe7f0');
          B.disc(0, -4, 1.4, '#e98bb0').line('#f4f8fc', 0.9, -7, -8.6, -4, -12.2, 0, -13.2).line('#e6ecf4', 0.7, -0.8, 6.4, -0.8, 13.4);
        });
      },
      B => {
        // it swam until you touched it
        B.path('#7fc0dc', 'M-9 0 Q-4 -8.6 5 -6.4 Q11.4 -4 13 0.6 Q9 6.6 2 7 Q-5 6.6 -9 0 Z').path('#a4d8ec', 'M-7.6 0 L-14.6 -6.6 Q-12 0 -14.6 7 Z').path('#a4d8ec', 'M-1 -7 Q2 -12 7.4 -11 Q5 -8.6 5 -6 Z').path('#a4d8ec', 'M0 6.4 Q1 10.4 5.4 10.6 Q4.4 8 5 6 Z');
        on(B, () => {
          B.path('#c6ecf7', 'M-7 0 Q-3 -6.6 4 -5.2 Q9 -4 11 -0.4 Q4 -2.6 -7 0 Z').path('#4f97bd', 'M-8 1 Q0 6.6 11 3.4 L8 8 L-4 8 Z').line('#ffffff', 1, -3, -3.6, 1, -5, 5, -4.6).line('rgba(255,255,255,.7)', 0.6, -13, -4, -9, -0.4);
          for (const x of [-3.4, 0, 3.4]) B.line('#e8f8fc', 0.6, x, -2.4, x + 1.4, 0.4, x, 3);
        });
        B.disc(8.4, -0.8, 1.5, '#ffffff').disc(8.8, -0.8, 0.8, '#1f3f5a');
      },
      B => {
        // it still runs, down there
        B.rect(-11, 11, 22, 3, '#b98a34').rect(-11, 11, 22, 1, '#f2d27a').rect(-10, -14, 1.8, 26, '#d8a94a').rect(8.2, -14, 1.8, 26, '#94692a').rect(-11, -14.6, 22, 2, '#dcae4e');
        B.path('#9fd0e0', 'M-7 -11 L7 -11 Q6.4 -3.6 1 -2.4 L-1 -2.4 Q-6.4 -3.6 -7 -11 Z').path('#3f8fb4', 'M-6.2 -7.6 L6.2 -7.6 Q5 -3.8 1 -3 L-1 -3 Q-5 -3.8 -6.2 -7.6 Z').line('#e8f8fc', 0.8, -5.4, -10, -4.6, -6.6);
        B.rect(-0.4, -2.4, 0.9, 5, '#7fd0ee');
        B.path('#9fd0e0', 'M-6.4 1 L6.4 1 L7 10.6 L-7 10.6 Z').path('#3f8fb4', 'M-6.6 5 L6.6 5 L7 10.6 L-7 10.6 Z').line('#e8f8fc', 0.8, -5, 2.4, -5.4, 9);
        for (const y of [3, 5.4, 7.8]) B.rect(3.6, y, 2, 0.6, '#1f3f5a');
      },
    ],
    hollowpine: [
      B => {
        // lit for everybody who has not come home
        B.line('#4a4656', 1.3, -6, -7, -6, -12, 0, -15, 6, -12, 6, -7);
        B.rect(-7.4, 9, 14.8, 4, '#3a3646').path('#4a4656', 'M-7 -8 L7 -8 L4.4 -12 L-4.4 -12 Z').rect(-6.6, -8, 13.2, 17.4, '#ffd98a');
        on(B, () => {
          B.disc(0, 2.4, 7, '#ffe9ae').disc(0, 2.4, 4.4, '#fff8dc');
          B.path('#ff9a3a', 'M-2.4 6.6 Q-3 2.6 0 -3 Q3.4 2.4 2.4 6.6 Z').path('#fff3b0', 'M-1.2 6.6 Q-1.4 4 0 1 Q1.6 4 1.2 6.6 Z');
          for (const x of [-6.6, 5.2]) B.rect(x, -8, 1.5, 18, '#4a4656');
          B.rect(-0.5, -8, 1, 3.6, '#4a4656').rect(-7, 0, 14, 0.8, '#6a6478');
        });
        B.line('#8a8698', 0.7, -4, -11.2, 3.4, -11.2).rect(-7.4, 9, 14.8, 0.9, '#6a6478');
      },
      B => {
        // you hear dogs. there are no dogs
        B.path('#7a4a2c', 'M-14.6 -9 Q0 0 14.6 -9 L15 -4.6 Q0 4.6 -15 -4.6 Z');
        on(B, () => B.line('#a86c44', 0.9, -14.6, -8, 0, -2.6, 14.6, -8).line('#4a2a18', 0.8, -15, -5.4, 0, 1.4, 15, -5.4));
        for (const [x, y] of [[-8.6, 3], [0, 6.4], [8.6, 3]]) {
          B.disc(x, y, 4.7, '#94692a').disc(x - 0.4, y - 0.4, 4.1, '#e0b04c').disc(x - 1.4, y - 1.6, 1.4, '#fff0b8');
          B.line('#5a3c14', 1, x - 3.4, y + 1.6, x + 3.4, y + 1.6).disc(x, y + 2.6, 1, '#5a3c14').rect(x - 1, y - 6, 2, 2.4, '#d8a94a');
        }
      },
      B => {
        // "Nearly there."
        turn(B, -0.12, () => {
          B.path('#f3ead6', 'M-9 -11 L8.6 -11 L8.6 -2 L-9 -2 Z').line('#8a7a66', 0.6, -6.6, -8.8, 5.6, -8.8).line('#8a7a66', 0.6, -6.6, -7, 3, -7);
          B.path('#7a7440', 'M-13 -5 L13 -5 L13 11 L-13 11 Z');
          on(B, () => {
            B.path('#5c5830', 'M-13 6 L13 2 L13 12 L-13 12 Z').poly('#948e54', -13, -5, 13, -5, 0, 4).line('#4a4626', 0.8, -13, -5, 0, 4, 13, -5);
            B.line('#d9c79a', 1.2, 0, -5, 0, 11).line('#d9c79a', 1.2, -13, 3, 13, 3);
          });
          B.line('#d9c79a', 1.1, 0, 3, -4, 0.4, -1, -0.4, 0, 3, 4, 0.4, 1.4, -0.6, 0, 3).disc(0, 3, 1.1, '#f3e6c0');
        });
      },
    ],
    paperwick: [
      B => {
        // all of the others refer to it
        turn(B, 0.09, () => {
          B.path('#f6f0de', 'M-10 -14 L6 -14 L10.4 -9.6 L10.4 14 L-10 14 Z').poly('#cfc4a4', 6, -14, 10.4, -9.6, 6, -9.6);
          on(B, () => {
            B.rect(-10, 11, 21, 4, '#e0d6bc').line('#2a3a5a', 1.8, -6.4, -10.4, -4.4, -12, -4.4, -5.4).line('#2a3a5a', 1.2, -6.8, -5.4, -2, -5.4);
            for (let i = 0; i < 5; i++) B.rect(-7, -2.4 + i * 2.2, [14, 12, 14, 9, 12][i], 0.7, '#9aa0ae');
            B.rect(0, -11.6, 5, 0.8, '#9aa0ae').rect(0, -9.4, 5, 0.8, '#9aa0ae');
            for (let x = -1; x < 8; x += 2) B.rect(x, 10.4, 1, 0.8, '#a02c2c');
            B.line('#a02c2c', 0.7, -3, 9, -1.4, 10.6).line('#a02c2c', 0.7, -1.4, 9, -3, 10.6);
          });
        });
      },
      B => {
        // it says LATE
        turn(B, -0.16, () => {
          B.path('#f3ead6', 'M-14 3 L13 3 L13 13 L-14 13 Z').line('#b3261a', 1, -11.4, 5, 10.6, 5, 10.6, 11.4, -11.4, 11.4, -11.4, 5);
          // four letters, small enough to be cross
          const w = 1;
          B.line('#b3261a', w, -9, 6.4, -9, 10, -7, 10).line('#b3261a', w, -5, 10, -4, 6.4, -3, 10).line('#b3261a', w, -0.8, 6.4, 1.8, 6.4).line('#b3261a', w, 0.5, 6.4, 0.5, 10).line('#b3261a', w, 6.4, 6.4, 4.2, 6.4, 4.2, 10, 6.4, 10).line('#b3261a', w, 4.2, 8.2, 6, 8.2);
        });
        turn(B, 0.3, () => {
          B.rect(-7, -3.4, 14, 5, '#8a5530').rect(-7, 0.8, 14, 1.8, '#5a1c22').path('#a8683a', 'M-2 -3.4 L2 -3.4 L2.8 -9 Q3.6 -14 0 -14 Q-3.6 -14 -2.8 -9 Z');
          on(B, () => B.rect(-7, -3.4, 14, 1, '#c98a58').rect(3, -3, 5, 5, '#5e361c').line('#e0a870', 1, -1.4, -12, -1.2, -5));
        }, 3.4, -1);
      },
      B => {
        // expired
        B.path('#e9dcbc', 'M-14 -9.4 L14 -9.4 L14 9.4 L-14 9.4 Z');
        on(B, () => {
          B.rect(-14, -9.4, 28, 2.8, '#4a6fa5').rect(-14, 8.2, 28, 1.4, '#cbb88a').rect(-12, -5, 11, 11.6, '#b9d0dc');
          B.path('#7f8b9e', 'M-9.4 6.6 Q-11 1 -7.4 -0.6 Q-7.8 -4 -5 -4 Q-2.2 -3.6 -2.8 -0.4 Q-1 2 -2 6.6 Z').path('#5f8f7a', 'M-7.6 0.4 Q-5 1.8 -2.7 0.2 L-2.4 2 Q-5 3.2 -8 2 Z').poly('#e0b04c', -2.9, -2.6, -0.8, -1.9, -2.8, -1.4).disc(-4.4, -2.5, 0.75, '#d8574a');
          for (let i = 0; i < 4; i++) B.rect(1.6, -4.2 + i * 2.3, [9, 7, 9, 5][i], 0.8, '#8a7a66');
          B.disc(9.4, 5, 2.6, '#c0303a').disc(9, 4.6, 1.3, '#e8707a').line('#c0303a', 0.8, 2, 6.2, 6, 5);
        });
      },
    ],
    kettledrum: [
      B => {
        // it was in somebody's hand at the time
        turn(B, -0.72, () => {
          B.path('#b07a44', 'M-14 -1.4 L8 -1.8 L8 1.8 L-14 1.6 Z');
          on(B, () => B.rect(-15, 0.4, 24, 2, '#7e5228').path('#221a20', 'M-15 -3 L-8.4 -3 L-7 -1 L-8.8 0.4 L-6.6 2 L-15 3 Z').rect(-13.6, -0.8, 1.4, 1, '#ff7a3a').rect(-10.6, 0.6, 1, 0.8, '#ffb060').rect(5, -2, 1.2, 4, '#d8574a'));
          B.disc(10.4, 0, 5, '#c9b58c', 5.4).disc(9.8, -0.8, 3.9, '#f3e8cc', 4.2).disc(8.8, -2, 1.7, '#fffdf2');
        });
      },
      B => {
        // tingles when it is going to rain
        B.path('#b5622c', 'M-8 -10 Q-4 -12.6 0 -10 Q4 -12.6 8 -10 Q10.6 -5.6 8.4 0 Q7.4 9 5.4 12.6 Q3.6 13.6 3 9.6 Q2.4 4 0 4 Q-2.4 4 -3 9.6 Q-3.6 13.6 -5.4 12.6 Q-7.4 9 -8.4 0 Q-10.6 -5.6 -8 -10 Z');
        on(B, () => {
          B.path('#d98a4a', 'M-7 -9 Q-4 -11.4 -0.6 -9 Q3 -10.6 6 -9.4 Q7.4 -5 5.6 0 Q3 1.4 -2 2 Q-5 4 -5.4 10 Q-7 0 -8 -4 Z').path('#f7c890', 'M-6 -8 Q-4 -9.6 -2.4 -8.4 Q-5 -5 -5 0 Q-7 -4 -6 -8 Z').path('#7a3c18', 'M6 -11 Q11 -6 8.4 0 Q7.4 9 5.4 13 L4 12 Q7 0 6 -11 Z');
          B.line('#4f9a8a', 1.1, -1, -9.6, 0.6, -6, -0.4, -3.4).disc(2.6, -5, 0.9, '#4f9a8a');
        });
        for (const [x, y, a] of [[-12.6, -8, 0.3], [12.4, -9.4, -0.3], [12.6, 5, 0.4]]) turn(B, a, () => B.poly('#bfe9ff', 0.6, -3.4, -1.8, 0.4, -0.2, 0.4, -0.8, 3.4, 1.8, -0.6, 0.2, -0.6), x, y);
      },
      B => {
        // the crack is in time
        B.disc(0, 0, 13.6, '#8a6424', 12.4).disc(-0.3, -0.5, 12.8, '#dcae4e', 11.6);
        on(B, () => {
          for (const r of [10.6, 8.2, 5.8]) {
            B.g.strokeStyle = '#b98a34';
            B.g.lineWidth = 0.7;
            B.g.beginPath();
            B.g.ellipse(0, 0, r, r * 0.91, 0, 0, TAU);
            B.g.stroke();
          }
          B.path('#fbe9ac', 'M0 0 L-11.6 -7 Q-8 -11 -3.4 -12 Z').path('#f7dc8c', 'M0 0 L11.6 6 Q9 9.6 5.4 11 Z');
        });
        B.disc(0, 0, 3.4, '#b98a34').disc(-0.4, -0.4, 2.6, '#f2d27a').disc(0, 0, 1, '#3a2416');
        // through to nothing
        B.g.globalCompositeOperation = 'destination-out';
        B.poly('#000', 14, -7.4, 9, -4.8, 7.4, -5.6, 4, -2.4, 3.6, -3.4, 7, -7.2, 8.6, -6.4, 13, -10.4);
        B.g.globalCompositeOperation = 'source-over';
      },
    ],
    gloamharbour: [
      B => {
        // the king wrote it
        turn(B, -0.1, () => {
          B.path('#e8d4a4', 'M-11 -13 L-7 -12 L-2 -13.4 L4 -12.2 L11 -13 L10.4 -4 L11.2 4 L10.4 13 L4 12.4 L-2 13.4 L-7 12.4 L-11 13.2 L-10.4 3 L-11.2 -5 Z');
          on(B, () => {
            B.path('#cbb27a', 'M-12 9 Q0 12 12 8 L12 15 L-12 15 Z').poly('#d8a94a', -4.4, -6, -5.4, -11, -2.4, -8.6, 0, -11.8, 2.4, -8.6, 5.4, -11, 4.4, -6).rect(-4.4, -6.6, 8.8, 1.2, '#a87a2a');
            // letters cut from other people's proclamations
            [['#c0303a', -8.4, -2.4, 3.4, 4], ['#f7f1e0', -4, -3, 3, 4.4], ['#26315a', 0, -2.2, 3.4, 3.8], ['#f7f1e0', 4.4, -3, 3.6, 4.4], ['#e9b44a', -7.4, 4, 3, 3.8], ['#26315a', -3.4, 3.4, 3.6, 4.2], ['#c0303a', 1.2, 4, 3, 3.8], ['#f7f1e0', 5, 3.4, 3, 4.2]].forEach(([c, x, y, w, h], i) => {
              B.rect(x, y, w, h, c);
              const k = c === '#f7f1e0' || c === '#e9b44a' ? '#2a1c26' : '#f7f1e0';
              if (i % 3 === 0) B.line(k, 0.7, x + 0.9, y + h - 0.8, x + w / 2, y + 0.8, x + w - 0.9, y + h - 0.8);
              else if (i % 3 === 1) B.line(k, 0.7, x + 0.9, y + 0.8, x + 0.9, y + h - 0.8, x + w - 0.7, y + h - 0.8);
              else B.line(k, 0.7, x + 0.8, y + 0.9, x + w - 0.8, y + 0.9, x + 0.8, y + h - 0.9, x + w - 0.8, y + h - 0.9);
            });
          });
        });
      },
      B => {
        // one of them is yours
        const g = B.g;
        for (let i = 0; i < 11; i++)
          turn(
            B,
            -1.25 + i * 0.25,
            () => {
              const c = ['#b98a34', '#8b95a6', '#a8613a', '#d8a94a', '#6f7889'][i % 5],
                l = 11 + (i % 3) * 1.8;
              g.strokeStyle = c;
              g.lineWidth = 1.3;
              g.beginPath();
              g.arc(0, 8, 1.7, 0, TAU);
              g.stroke();
              B.line(c, 1.3, 0, 9.6, 0, 9.6 + l - 4).rect(0, 7.6 + l - 4, 2.6, 1.2, c).rect(0, 9.8 + l - 4, 2, 1.2, c);
            },
            0,
            -9,
          );
        g.strokeStyle = '#5c6473';
        g.lineWidth = 2;
        g.beginPath();
        g.arc(0, -7.4, 6.4, 0, TAU);
        g.stroke();
        g.strokeStyle = '#c3cbd8';
        g.lineWidth = 0.8;
        g.beginPath();
        g.arc(0, -7.4, 6.6, Math.PI * 1.05, Math.PI * 1.7);
        g.stroke();
      },
      B => {
        // folded properly, by somebody who was sorry
        B.poly('#1c1824', -14, 8, 0, -12, 14, 8);
        on(B, () => {
          B.poly('#33304a', -14, 8, 0, -12, -2, 8).poly('#100e18', 5, -5, 14, 8, 2, 8).line('#5a5678', 0.8, 0, -12, -3.4, 8).line('#45415e', 0.8, 0, -12, 5, 8);
          B.disc(0.6, 0.2, 3.8, '#f3ead6', 3.6).rect(-1.6, 2.4, 4.4, 2.6, '#f3ead6').disc(-0.9, 0, 1.1, '#1c1824').disc(2.1, 0, 1.1, '#1c1824').rect(0.2, 3, 0.8, 2.4, '#1c1824').poly('#1c1824', 0.6, 1.2, 0, 2.2, 1.2, 2.2);
          B.poly('#1c1824', 3.4, -4, 9, 8, 3.4, 8).line('#45415e', 0.7, 3.4, -4.6, 3.6, 8);
        });
        B.poly('#26222f', -14, 8, 14, 8, 12.4, 11, -12.4, 11).line('#5a5678', 0.8, -13.4, 8.6, 13.4, 8.6);
      },
    ],
    toll: [
      B => {
        // hold it to your ear, but you should not
        B.path('#8a5f22', 'M-9 11 L-6.6 -4 L0 -14 L3 -5 L9.6 -8 L7.4 4 L11 9 L2 12.6 Z');
        on(B, () => {
          B.path('#c98f3c', 'M-9 11 L-6.6 -4 L0 -14 L1 -3 L-2 5 L-1 12 Z').path('#f2cf7c', 'M-6.6 -3 L-0.6 -12.4 L-1.6 -4 L-5 4 Z').path('#6b471a', 'M3 -5 L9.6 -8 L7.4 4 L11 9 L5 11 L4 3 Z').line('#fff3c8', 0.8, 0, -13.4, 1, -3, -2, 5);
          B.line('#7df9e9', 1, -7, 7, -3, 3.4, 0, 4.6, 4, 0.6).line('#e4fffa', 0.6, -3, 3.4, 0, 4.6);
        });
        for (const [x, y, w] of [[13, -2, 3], [14.4, 3, 2.4], [-12.6, -3, 3]]) B.line('#7df9e9', 0.9, x - w / 2, y - 1, x + w / 2, y + 1);
      },
      B => {
        // warm from feet
        B.poly('#aab0a8', -14.6, -2, -9, -8, 14.6, -8, 11, -2).poly('#7f867f', -14.6, -2, 11, -2, 11, 8, -14.6, 8).poly('#5d645f', 11, -2, 14.6, -8, 14.6, 2, 11, 8);
        on(B, () => {
          B.disc(0, -4.8, 9, '#c9cfc4', 2.6).disc(1, -4.4, 6.4, '#959c94', 1.8).line('#d9ded4', 0.8, -14, -2, 11, -2);
          B.rect(-9, 1.4, 7, 0.8, '#666d68').rect(1, 4, 8, 0.8, '#666d68').line('#5d645f', 0.8, 5, -1.6, 6.6, 1.4, 5.8, 4);
          B.path('#6f8f4a', 'M-14.6 8 Q-12 4.4 -8 6 L-6 8 Z');
        });
        for (const x of [-3, 2.4]) B.disc(x, -5, 1.9, '#e9a45a', 1).disc(x + 2.2, -5.5, 0.7, '#e9a45a', 0.5);
      },
      B => {
        // the sand stays where it is
        B.rect(-9.4, -14.6, 18.8, 3, '#8a5530').rect(-9.4, -14.6, 18.8, 1, '#c98a58').rect(-9.4, 11.4, 18.8, 3, '#7a4826').rect(-9.4, 11.4, 18.8, 1, '#c98a58');
        for (const x of [-8.4, 6.8]) B.rect(x, -11.6, 1.6, 23, x < 0 ? '#b5773f' : '#5e361c');
        B.path('#e6c479', 'M-5 -8 L5 -8 Q4 -3.4 0.6 -0.6 L-0.6 -0.6 Q-4 -3.4 -5 -8 Z').rect(-0.4, -0.8, 0.9, 7, '#f7e2a8').path('#e6c479', 'M-6 11.4 Q-3.4 6.4 0 5.4 Q3.4 6.4 6 11.4 Z');
        on(B, () => B.path('#fbefc6', 'M-5 -8 L5 -8 L4.4 -6.6 L-4.4 -6.6 Z').path('#b98f45', 'M1.4 6 Q4 7 6 11.4 L2.4 11.4 Z').path('#b98f45', 'M2 -6.6 L4.4 -6.6 Q3.4 -3 0.6 -0.6 Z'));
      },
    ],
  };
  /* what bites, by name (js/play.js FISH) */
  const eye = (B, x, y, r = 1.5) => B.disc(x, y, r, '#fbf7e8').disc(x + r * 0.2, y, r * 0.55, '#1a1420');
  const CATCH = {
    'Common grumbler': B => {
      B.path('#7f8f5a', 'M-8 0 L-14.6 -6 L-13 0 L-14.6 6.4 Z').path('#93a468', 'M-10 0 Q-6 -9 3 -8.6 Q12.6 -7.6 13.6 0.6 Q12 8.6 2 8.6 Q-6 8 -10 0 Z').path('#6a7a48', 'M-4 -7.8 Q1 -13.6 6 -8.4 Z');
      on(B, () => {
        B.path('#d9d8a8', 'M-9 2 Q2 6 13 3.4 L10 10 L-6 10 Z').line('#5a683a', 0.7, 5, -6, 3.6, 0, 5, 5);
        for (const [x, y] of [[-4, -3], [-1, -5], [0, -1], [-5, 0.6]]) B.disc(x, y, 1, '#76864c');
      });
      eye(B, 8, -2.4, 1.9);
      B.line('#3f4a28', 1.1, 5.6, -5.6, 10.4, -4).line('#3f4a28', 1.1, 8.6, 4, 10.6, 2.6, 13, 3.6);
    },
    'Harbour sprat': B => {
      for (const [x, y, k] of [[-1, -5.6, 1], [2, 1.4, 1.1], [-2, 8, 0.95]])
        turn(B, 0.05, () => {
          B.g.scale(k, k);
          B.path('#8fb0c4', 'M-8 0 L-12.6 -3 L-11.4 0 L-12.6 3 Z').path('#b8d3e0', 'M-9 0 Q-3 -4 4 -3 Q10 -2 11 0.4 Q8 3.4 1 3.4 Q-5 3 -9 0 Z');
          on(B, () => B.path('#5f86a4', 'M-9 -0.4 Q0 -5 11 -0.6 L10 -4 L-8 -5 Z').line('#ffffff', 0.7, -5, 1, 5, 1.2));
          eye(B, 7.6, -0.4, 1);
        }, x, y);
    },
    'Two-faced flounder': B => {
      B.path('#a8804e', 'M-9 0 L-14.6 -5 Q-13 0 -14.6 5 Z').path('#8a6438', 'M-11 0 Q-6 -12.6 2 -12 Q12 -9 14.4 0 Q12 9 2 12 Q-6 12.6 -11 0 Z').path('#c09a62', 'M-9 0 Q-4 -9 2 -9 Q10 -7 12.6 0 Q10 7 2 9 Q-4 9 -9 0 Z');
      on(B, () => {
        for (const [x, y, r] of [[-3, -4, 1.6], [1, 3, 2], [-4, 4, 1.2], [3, -5, 1.2], [-1, 0, 1]]) B.disc(x, y, r, '#9a7440').disc(x, y, r * 0.5, '#dcbf8a');
        B.line('#7a5830', 0.7, 5.4, -7, 5, 0, 5.4, 7);
      });
      eye(B, 8, -3.6, 1.6);
      eye(B, 8, 3.6, 1.6);
      B.line('#4a3018', 0.9, 10.4, -1.6, 11.8, -2.6, 12.8, -1.2).line('#4a3018', 0.9, 10.4, 2, 11.6, 1, 12.8, 2.2);
    },
    'Bell eel': B => {
      const P = [-13, 7, -9, 10, -3, 8, 0, 2, -3, -4, 0, -9, 6, -9.6, 10, -6];
      B.line('#1f5a5e', 6.4, ...P).line('#2f8f8f', 5, ...P).line('#7fe0d0', 1.2, -12, 6, -8.6, 8.4, -3.6, 6.4, -1.4, 2, -4, -4.4, -0.6, -10, 5.4, -11);
      B.path('#2f8f8f', 'M6 -12.4 Q13.6 -12 14 -6 Q12 -2.6 7 -3.6 Z');
      for (const [x, y] of [[-10, 9.6], [-5, 9.4], [-0.6, 5], [-2, -1], [-1.4, -6]]) B.disc(x, y, 1, '#f2d27a');
      eye(B, 10, -8, 1.3);
      B.line('#e4fffa', 0.8, 8, 2, 11, 1, 13.4, 3).line('#e4fffa', 0.8, 8.6, 6, 12, 4.6, 15, 7);
    },
    Ledgerfish: B => {
      B.path('#aeb8c8', 'M-8 0 L-14.6 -6.4 L-14.6 6.4 Z').path('#eef1ee', 'M-10 0 Q-9 -8 -2 -9 L8 -8 Q13.6 -5 14 0 Q13.6 5 8 8 L-2 9 Q-9 8 -10 0 Z').path('#aeb8c8', 'M-4 -8.8 L0 -12.4 L7 -11.6 L6 -8 Z');
      on(B, () => {
        for (const x of [-7, -4, -1, 2, 5]) B.rect(x, -10, 1.1, 20, '#3f4f78');
        for (let y = -6; y < 8; y += 3) B.rect(-9, y, 15, 0.6, '#c0303a');
        B.path('#d5dbe0', 'M-10 4 Q0 8 14 3 L10 10 L-6 10 Z');
        for (const x of [-7, -4, -1, 2, 5]) B.rect(x, 4, 1.1, 6, '#3f4f78');
      });
      eye(B, 10, -1.6, 1.6);
      B.line('#2a3050', 0.8, 7.6, -4.4, 12, -4.4).line('#2a3050', 0.8, 11.4, 2.8, 13.4, 2.4);
    },
    'Moon bream': B => {
      glowing(B, 1, 0, 14.6, '#cfe0ff');
      B.path('#b9c6ea', 'M-8 0 L-14 -7 Q-11.6 0 -14 7 Z').disc(1.4, 0, 10.6, '#dfe6fa', 9.6);
      on(B, () => {
        B.path('#a9b7e0', 'M-9 0 A10.6 9.6 0 0 0 12 1 A13 12 0 0 1 -9 0 Z');
        for (const [x, y, r] of [[-3, -3, 1.8], [2, 3, 2.2], [-4, 3, 1.2], [3, -5, 1.2]]) B.disc(x, y, r, '#c3cef0').disc(x - 0.3, y - 0.3, r * 0.6, '#eef2ff');
      });
      eye(B, 8, -1.6, 1.7);
      B.line('#7f8cc0', 0.8, 9.4, 2.8, 11.4, 2.4);
    },
    'Old Forty': B => {
      B.path('#4a4a5e', 'M-9 -1 L-15 -8 Q-12.6 0 -15 8 Z').path('#5f6078', 'M-11 0 Q-7 -9.6 3 -9.8 Q13 -9 14.8 0 Q13 9 2 9.6 Q-7 9 -11 0 Z').path('#3f3f52', 'M-6 -8 Q-3 -14 1 -11 Q4 -14.4 8 -9 Z');
      on(B, () => {
        B.path('#8d8ea6', 'M-10 3 Q3 6.6 14.4 2 L11 11 L-6 11 Z').line('#c9cad8', 0.8, -6, -4, -2, -1).line('#c9cad8', 0.8, -4, -5, 0, -2.4).line('#3f3f52', 0.8, 6, -7, 4.6, 0, 6, 6);
      });
      eye(B, 9, -2.4, 1.9);
      B.line('#2a2a3a', 1, 6.6, -5.2, 11, -4.8).line('#2a2a3a', 1, 9, 4.6, 11.6, 3.6, 14, 3);
      // other people's hooks
      for (const [x, y] of [[12, 4.4], [9.6, 5.6], [7, 6.4]]) B.line('#e9b44a', 0.8, x, y, x + 0.6, y + 3, x - 1, y + 4, x - 1.8, y + 2.6);
    },
    'A boot': B => {
      B.path('#5a3f2c', 'M-7 -14 L4 -14 L4.4 0 Q12.6 1 13.6 6 L13.6 9.6 L-8 9.6 L-7 0 Z');
      on(B, () => {
        B.path('#7a5840', 'M-6 -13 L-2 -13 L-2.4 2 L-6.4 6 Z').path('#3a281c', 'M-9 7.6 L15 7.6 L15 11 L-9 11 Z').rect(-8, -14, 13, 3, '#7a5840').line('#c9b48a', 0.8, 0.6, -8, 4.4, -7).line('#c9b48a', 0.8, 0.6, -4.6, 4.4, -3.6).path('#5f8f6a', 'M-8 4 Q-4 2 -4.6 -2 L-9 -4 Z');
      });
      B.disc(-1.4, -14, 5.2, '#2a1c14', 1.8);
      // the tenant
      B.disc(-2.4, -14.4, 1, '#e8624a').disc(1.2, -14.4, 1, '#e8624a').disc(-2.4, -14.8, 0.5, '#1a1420').disc(1.2, -14.8, 0.5, '#1a1420').line('#e8624a', 1.6, 4, -12.6, 7.4, -13.4).path('#e8624a', 'M7 -15.4 Q11 -15 10.4 -11.8 L8.6 -13 L7 -11.6 Z');
    },
    'A bottle': B => {
      turn(B, 0.5, () => {
        B.path('#3f7f5a', 'M-3 -9 L3 -9 L3 -5 Q7 -3 7 1 L7 13 L-7 13 L-7 1 Q-7 -3 -3 -5 Z');
        on(B, () => {
          B.path('#6fb488', 'M-2 -9 L2 -9 L2 -4 Q5.8 -2.6 5.8 1 L5.8 11.8 L-5.8 11.8 L-5.8 1 Q-5.8 -2.6 -2 -4 Z').path('#f3ead6', 'M-3 0 L3 -0.6 L3.6 10 L-2.4 10.6 Z').line('#8a7a66', 0.6, -1.6, 3, 2, 2.6).line('#8a7a66', 0.6, -1.4, 5.4, 2.2, 5).line('#8a7a66', 0.6, -1.2, 7.8, 1.4, 7.6).line('#dff5e6', 0.9, -4.6, 1, -4.6, 9).rect(-4, 3.6, 9, 1, '#c0303a');
        });
        B.rect(-2.4, -13, 4.8, 5, '#b98a56').rect(-2.4, -13, 4.8, 1.2, '#e0b888');
      });
    },
  };
  /** The picture of a keepsake, or of something from the end of a line. */
  const look = (isl, i) => pic('find|' + isl + i, 32, 16, 16, KEPT[isl][i]);
  const fishPic = n => pic('catch|' + n, 32, 16, 16, CATCH[n]);

  /* ---------- what an island has to show ---------- */
  /** key: icon, what it is called, where to look for what is missing. */
  const PARTS = {
    chest: ['bag', 'Chests', 'In camps and coves, and two of them under the ground.'],
    dig: ['dig', 'Buried things', 'Look for a cross. Barkeeps know more, and so does whoever has been up the lookout.'],
    sunk: ['dive', 'Lost things', 'Swim out a little way and dive where the bottom glints.'],
    reef: ['ship', 'Chests in the reef', 'Sail to the ring of bubbles off the coast and go down the rope.'],
    verse: ['breath', 'The humming stone', 'Follow the humming.'],
    land: ['sight', 'The sight to see', 'It is bigger than a house. Keep walking.'],
    top: ['eye', 'The lookout', 'A tower with a ladder up the front.'],
    boss: ['finish', 'The captain', 'Still waiting for you.'],
    tale: ['quest', 'The story', 'Somebody in town could use a hand.'],
  };
  const had = k => (G.done[k] ? 1 : 0);
  /** What there is, for every island at once; the world is made anew from its seed, and so is this. */
  function lay() {
    const F = {};
    for (const id of ISL) {
      const D = ISLES[id],
        I = WORLD.info[id],
        o = (F[id] = { chest: [], dig: I.digs.map(q => q.id), sunk: [], reef: ['', 0, 1, 2].map(i => `reef.i_${id}${i}`), verse: null, land: WILD.LAND[id] ? ['land.' + id] : [], top: [], boss: D.boss || null, tale: QUESTS['i_' + id] ? 'i_' + id : id === 'toll' ? 'm8' : null });
      if (ALOFT.LOST[id]) o.sunk = ALOFT.LOST[id].map((_, i) => ALOFT.KEEP(id) + '.' + i);
    }
    for (const q of WORLD.props) {
      const o = F[q.isl];
      if (!o) continue;
      if (q.act === 'chest') o.chest.push(q.id);
      else if (q.act === 'cave') o.chest.push(q.isl + '.cave', q.isl + '.side'); // where there is a way in there are two more
      else if (q.act === 'verse') o.verse = q.v;
      else if (q.k === 'lookout') o.top.push('top.' + q.isl);
    }
    return (WORLD.finds = F);
  }
  /** One island, counted: { have, all, parts: [[key, have, all]…] }. */
  function count(id) {
    const o = (WORLD.finds || lay())[id],
      parts = [];
    for (const k of ['chest', 'dig', 'sunk', 'reef', 'top']) if (o[k].length) parts.push([k, o[k].reduce((n, i) => n + had(i), 0), o[k].length]);
    if (o.land.length) parts.push(['land', had(o.land[0]), 1]);
    if (o.verse !== null) parts.push(['verse', G.verses.includes(o.verse) ? 1 : 0, 1]);
    if (o.tale) parts.push(['tale', (G.quests[o.tale] || {}).done ? 1 : 0, 1]);
    if (o.boss) parts.push(['boss', (G.boss[o.boss] || {}).beat > 0 ? 1 : 0, 1]);
    let have = 0,
      all = 0;
    for (const p of parts) {
      have += p[1];
      all += p[2];
    }
    return { have, all, parts };
  }
  const whole = (id, g = G) => !!g.done['whole.' + id],
    wholes = (g = G) => ISL.reduce((n, id) => n + (g.done['whole.' + id] ? 1 : 0), 0);
  /* what it means to have seen all of a place, there */
  const THANKS = {
    brinehook: 'The harbourmaster has put you on the list of people who do not have to be on the list.',
    thistledown: 'Four hundred and one sheep know your face. One of them has told the others.',
    tombola: 'Every ride is free for you now. The clown would like you to stop asking how it works.',
    lanternfen: 'They have hung a light at the end of the pier. If you ask whose it is, they say: guess.',
    cinderquay: 'Your name is on the board with the shifts. Under hours it says: whenever.',
    orchardback: 'It opened one eye, looked at you for a while, and closed it again. Nobody alive has been looked at for so long.',
    vireglass: 'By a vote of eleven to one, every mirror on the island now shows you at your best.',
    hollowpine: 'There is a twelfth lamp in the tree. Nobody will say who lit it. They look at you when they do not say it.',
    paperwick: 'You have been issued with Form Nought. It has one box, and the box is ticked.',
    kettledrum: 'When you walk down the street, somebody always finds the beat. You have not heard your own footsteps here for days.',
    gloamharbour: 'There is a price on anybody who bothers you. It is a good one. Some people are tempted to bother you themselves.',
    toll: 'You know all of the steps by now. They have started to know you.',
    nowhere: 'There was nothing here. You have seen all of it.',
    wreckchoir: 'Forty hulls turn a little when you walk past, and one of them hums.',
    hermit: 'She has put out a second cup. She says it is for the cat. There is no cat.',
  };
  const PAY = id => 160 + ISLES[id].lvl * 26;
  /** An island with nothing left to find. Paid at once; told when there is a quiet moment (js/findpage.js). */
  function done(id) {
    G.done['whole.' + id] = dayOf();
    giveCoin(PAY(id) / coinMul());
    giveXp(90 + ISLES[id].lvl * 30);
    crewReact('secret', 4);
    if (ISLES[id].own !== 'none') rep(G.isl[id].own === 'player' ? 'free' : G.isl[id].own, 6);
    addNews('story', { isl: id, h: `Nothing left to find on ${ISLES[id].n}`, b: `${G.name} has now looked under all of it. ${THANKS[id]}` });
    DEEDS.queue.push({ isl: id });
    save();
  }

  /* ---------- what has been in the hand, and at the end of the line ---------- */
  /** A weapon that has been carried stays in the book after it is sold. */
  const held = id => (G.got.w[id] = 1);
  /** Something has been landed. */
  function caught(n, inch) {
    const f = G.got.f[n] || (G.got.f[n] = [0, 0]);
    f[0]++;
    f[1] = Math.max(f[1], inch);
  }
  /** A save from before anybody kept this book: what is in the bag, and what must have been. */
  function mend(s) {
    const w = s.got.w;
    for (const q of s.weps) w[q.id] = 1;
    for (const b in s.boss) if (BOSS[b] && s.boss[b] && s.boss[b].beat > 0 && BOSS[b].drop && BOSS[b].drop.w) w[BOSS[b].drop.w] = 1;
    for (const b in s.flags.last || {}) if (BOSS[b] && s.flags.last[b].beat && BOSS[b].drop && BOSS[b].drop.w) w[BOSS[b].drop.w] = 1;
    if (s.st.eel > 0) w.lowtide = 1;
    for (const k in w) if (!WEAPONS[k]) delete w[k];
  }
  /** Where a weapon that nobody has shown you yet might be. */
  function lead(id) {
    const b = Object.keys(BOSS).find(k => BOSS[k].drop && BOSS[k].drop.w === id),
      W = WEAPONS[id];
    if (id === 'lowtide') return 'Something very long swallowed it. It still has it.';
    if (b && BOSS[b].master) return (G.mast[W.k] | 0) > 0 ? `${BOSS[b].n} keeps it for the last lesson.` : 'Somebody who teaches keeps it for the last lesson.';
    if (b) return (G.boss[b] || {}).met ? `${BOSS[b].n} carries it.` : 'A captain you have not met carries it.';
    return W.gr < 2 ? 'Any market sells one.' : 'It could be in a chest, under a cross, or on a market stall. A smith can melt something down for it.';
  }
  /** The same for a shard. */
  function trail(k) {
    const b = Object.keys(BOSS).find(q => BOSS[q].drop && BOSS[q].drop.shard === k);
    if (b) return (G.boss[b] || {}).met ? `${BOSS[b].n} has it, and it has ${BOSS[b].n}.` : 'A captain you have not met has it.';
    return 'Nobody has it. It fell. Watch the sky at sea, and look twice at what peddlers keep in boxes.';
  }

  /** Coming ashore again: how far you got last time. */
  function greet(id) {
    const c = count(id);
    if (c.have && !whole(id)) toast(`${c.have} of ${c.all} found here`);
  }
  let told = null; // how much of every island has been mentioned, in this voyage
  /** Once a second: what is in the bag has been held, what was found is mentioned, and an island with nothing left says thank you. */
  function check() {
    for (const w of G.weps) G.got.w[w.id] = 1;
    const fresh = !told || told.g !== G;
    if (fresh) told = { g: G };
    for (const id of ISL) {
      if (!G.isl[id].seen) continue;
      const c = count(id);
      if (fresh || told[id] === undefined) told[id] = c.have;
      if (c.have >= c.all) {
        told[id] = c.have;
        if (!whole(id)) done(id);
      } else if (c.have > told[id] && !fightOn() && !UI.blocking() && !UI.open && !$('toasts').firstChild) {
        // after whatever it was has been said, and only once for several
        told[id] = c.have;
        toast(`${ISLES[id].n}: ${c.have} of ${c.all} found`);
      }
    }
  }

  /* ---------- the stamp of an island ---------- */
  const INK = { brinehook: '#1f4f86', thistledown: '#2f6b3c', tombola: '#a32a3a', lanternfen: '#1f6f6a', cinderquay: '#8f3a1c', orchardback: '#4c6a1e', vireglass: '#8a2f63', hollowpine: '#2a5a86', paperwick: '#3a3f52', kettledrum: '#8a5410', gloamharbour: '#54307c', toll: '#6a4a12', nowhere: '#4a4a4a', wreckchoir: '#1f5a5f', hermit: '#5f4a34' },
    SHAPE = { brinehook: 'round', thistledown: 'oval', tombola: 'burst', lanternfen: 'round', cinderquay: 'octa', orchardback: 'oval', vireglass: 'hexa', hollowpine: 'octa', paperwick: 'box', kettledrum: 'burst', gloamharbour: 'shield', toll: 'arch', nowhere: 'dots', wreckchoir: 'round', hermit: 'arch' };
  /* the two islands without a sight of their own, drawn for the stamp only */
  const SMALL = {
    // forty hulls, standing up like the pipes of an organ
    wreckchoir: B => {
      for (const [x, h, a] of [[-24, 34, -0.12], [-12, 48, -0.05], [2, 58, 0.02], [16, 44, 0.08], [27, 30, 0.14]])
        turn(B, a, () => {
          B.path('#6a5038', `M-7 0 L-8 ${-h * 0.55} Q-6 ${-h} 0 ${-h - 4} Q6 ${-h} 8 ${-h * 0.55} L7 0 Z`).path('#a98a62', `M-7 0 L-8 ${-h * 0.55} Q-6 ${-h} -1 ${-h - 3} L-2 0 Z`);
          for (let y = 8; y < h; y += 9) B.rect(-8, -y, 16, 1.4, '#2a1c14');
        }, x, 0);
      B.path('#8fb0b8', 'M-40 0 Q-30 -5 -20 0 Q-10 -5 0 0 Q10 -5 20 0 Q30 -5 40 0 L40 5 L-40 5 Z');
    },
    // a thumb of rock with a hut on the nail
    hermit: B => {
      B.path('#8a8478', 'M-20 0 Q-26 -30 -17 -50 Q-8 -64 6 -60 Q20 -54 19 -34 Q24 -14 24 0 Z').path('#c3bcab', 'M-19 0 Q-24 -30 -15 -48 Q-8 -58 -1 -57 Q-9 -34 -8 0 Z').path('#5f5a50', 'M12 -56 Q21 -48 18 -32 Q24 -14 24 0 L10 0 Q18 -30 12 -56 Z');
      B.rect(-8, -72, 17, 13, '#c9a26a').poly('#5a3a22', -13, -71, 1, -85, 15, -71).rect(-2, -68, 5, 9, '#2a1c14').rect(8, -84, 3, 9, '#5a3a22').line('#e8e4da', 1.6, 9.5, -88, 12, -92, 9, -96);
      B.line('#2a1c14', 1.2, -18, -12, -8, -16, 2, -10).line('#2a1c14', 1.2, 2, -34, 14, -38);
    },
  };
  /** The outline of a stamp, twice: once outside, once a little further in. */
  function edge(g, k, r) {
    g.beginPath();
    if (k === 'round' || k === 'dots') g.arc(48, 48, r, 0, TAU);
    else if (k === 'oval') g.ellipse(48, 48, r, r * 0.82, 0, 0, TAU);
    else if (k === 'box') g.rect(48 - r, 48 - r * 0.84, r * 2, r * 1.68);
    else if (k === 'arch') {
      g.moveTo(48 - r * 0.86, 48 + r * 0.92);
      g.lineTo(48 - r * 0.86, 48 - r * 0.1);
      g.arc(48, 48 - r * 0.1, r * 0.86, Math.PI, TAU);
      g.lineTo(48 + r * 0.86, 48 + r * 0.92);
    } else if (k === 'shield') {
      g.moveTo(48 - r * 0.88, 48 - r * 0.86);
      g.lineTo(48 + r * 0.88, 48 - r * 0.86);
      g.lineTo(48 + r * 0.88, 48 + r * 0.2);
      g.quadraticCurveTo(48 + r * 0.7, 48 + r * 0.8, 48, 48 + r);
      g.quadraticCurveTo(48 - r * 0.7, 48 + r * 0.8, 48 - r * 0.88, 48 + r * 0.2);
    } else {
      const n = { octa: 8, hexa: 6, burst: 28 }[k];
      for (let i = 0; i < n; i++) {
        const a = ((i + (k === 'octa' ? 0.5 : 0)) / n) * TAU - Math.PI / 2,
          q = k === 'burst' ? r * (i % 2 ? 0.91 : 1) : r * 1.03;
        g.lineTo(48 + Math.cos(a) * q, 48 + Math.sin(a) * q);
      }
    }
    g.closePath();
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  /** An island's stamp, 96 dots square: its sight in one ink, inside a frame of its own, with the day it was given. */
  function stamp(id) {
    const day = G.done['whole.' + id] | 0;
    return prop('stamp|' + id + day, () => {
      const c = mkCanvas(96, 96),
        g = c.getContext('2d', { willReadFrequently: true }),
        k = SHAPE[id],
        q = WILD.LAND[id] ? THING.land.art(WILD.landmark(id)) : SMALL[id] ? pic('stamp0|' + id, 92, 100, 8, SMALL[id]) : null,
        low = !day ? 74 : k === 'oval' ? 63 : k === 'box' ? 65 : 68; // where the picture stands: the date goes underneath it
      const ink = rgb(INK[id]) & 0xffffff,
        col = 0xff000000 | ((ink & 255) << 16) | (ink & 0xff00) | (ink >> 16);
      const im = g.createImageData(96, 96),
        d = new Uint32Array(im.data.buffer);
      if (q) {
        const box = { hexa: [54, 52], oval: [58, 46], box: [62, 48], shield: [56, 50], arch: [54, 56] }[k] || [58, 52],
          f = Math.min(box[0] / q.w, box[1] / -q.oy),
          t = mkCanvas(96, 96),
          tg = t.getContext('2d', { willReadFrequently: true });
        tg.imageSmoothingQuality = 'high';
        tg.drawImage(q.c, 48 + q.ox * f, low + q.oy * f, q.w * f, q.h * f);
        const s = tg.getImageData(0, 0, 96, 96).data;
        // how dark the picture is altogether decides how it is cut, so that a white tower and a black ship both read
        let sum = 0,
          sq = 0,
          n = 0;
        const L = new Float32Array(96 * 96);
        for (let i = 0; i < L.length; i++) {
          L[i] = s[i * 4 + 3] < 110 ? -1 : (s[i * 4] * 0.3 + s[i * 4 + 1] * 0.59 + s[i * 4 + 2] * 0.11) / 255;
          if (L[i] >= 0) {
            sum += L[i];
            sq += L[i] * L[i];
            n++;
          }
        }
        const m = sum / n,
          dev = Math.sqrt(Math.max(0.0001, sq / n - m * m));
        for (let y = 1; y < 95; y++)
          for (let x = 1; x < 95; x++) {
            const i = y * 96 + x;
            if (L[i] < 0) continue;
            const rim = L[i - 1] < 0 || L[i + 1] < 0 || L[i - 96] < 0 || L[i + 96] < 0,
              v = 0.5 + ((L[i] - m) / dev) * 0.3; // 0 dark, 1 light
            if (rim || v < 0.18 + (BAYER[(y & 3) * 4 + (x & 3)] / 16) * 0.52) d[i] = col;
          }
      }
      g.putImageData(im, 0, 0);
      g.strokeStyle = g.fillStyle = INK[id];
      g.lineJoin = 'round';
      if (k === 'dots') g.setLineDash([3, 5]);
      edge(g, k, 45);
      g.lineWidth = 3;
      g.stroke();
      edge(g, k, 40.5);
      g.lineWidth = 1.2;
      g.stroke();
      g.setLineDash([]);
      if (day) {
        g.font = '700 13px "Pixelify Sans", sans-serif';
        g.textAlign = 'center';
        g.fillText(`DAY ${day}`, 48, { oval: 77, box: 78, hexa: 80, shield: 79, arch: 84 }[k] || 82);
        // three strokes through it, the way a clerk does who has a great many to do
        g.globalAlpha = 0.5;
        g.lineWidth = 1.3;
        for (let j = 0; j < 3; j++) {
          g.beginPath();
          for (let x = 2; x <= 94; x += 2) g.lineTo(x, 14 + j * 5 + Math.sin(x * 0.17 + j * 0.4) * 2.4);
          g.stroke();
        }
        g.globalAlpha = 1;
      }
      // ink never takes everywhere: a few specks where the paper would not have it
      const all = g.getImageData(0, 0, 96, 96),
        D = all.data,
        r = RNG(strHash('ink' + id));
      for (let i = 0; i < 96 * 96; i++) {
        const a = D[i * 4 + 3];
        D[i * 4 + 3] = a < 90 ? 0 : r() < 0.035 ? 0 : 255;
      }
      g.putImageData(all, 0, 0);
      return { c };
    });
  }

  /* ---------- the bell, as far as you have it together ---------- */
  const BW = 132,
    BH = 140;
  /** Which of the fourteen pieces is where: for every dot -1 for nothing, 0 to 13 a piece, 20 a crack. */
  const plan = () =>
    prop('bell|plan', () => {
      const P = new Int8Array(BW * BH).fill(-1),
        N = Object.keys(SHARDS).length,
        r = RNG(4242),
        // half the width of the bell at each height, from the crown down to the lip
        half = y => {
          const u = (y - 16) / 112;
          if (u < 0 || u > 1) return 0;
          return u < 0.1 ? 20 + Math.sqrt(u / 0.1) * 11 : u < 0.74 ? 31 + (u - 0.1) * 13 : u < 0.93 ? 39.3 + Math.pow((u - 0.74) / 0.19, 1.7) * 19 : 58.3 + (u < 0.97 ? 1.6 : 0);
        },
        at = [];
      // the pieces are about as big as one another: throw many places, keep those that are furthest from the rest
      for (let i = 0; i < N; i++) {
        let best = null,
          bd = -1;
        for (let j = 0; j < 90; j++) {
          const y = 18 + r() * 108,
            x = 66 + (r() * 2 - 1) * (half(y) - 3),
            d = Math.min(99, ...at.map(q => hypot((q[0] - x) * 1.02, q[1] - y)), half(y) - Math.abs(x - 66) + 9);
          if (d > bd) {
            bd = d;
            best = [x, y];
          }
        }
        at.push(best);
      }
      at.sort((a, b) => a[1] - b[1]);
      for (let y = 0; y < BH; y++)
        for (let x = 0; x < BW; x++) {
          const h = half(y);
          if (Math.abs(x + 0.5 - 66) > h) continue;
          const wx = x + Math.sin(y * 0.31) * 1.5 + Math.sin(y * 0.11 + x * 0.2) * 1.8,
            wy = y + Math.sin(x * 0.27) * 1.6;
          let a = 1e9,
            b = 1e9,
            k = 0;
          at.forEach((q, i) => {
            const d = hypot(q[0] - wx, q[1] - wy);
            if (d < a) (b = a), (a = d), (k = i);
            else if (d < b) b = d;
          });
          P[y * BW + x] = b - a < 1.5 ? 20 : k;
        }
      // where each piece has its middle
      const mid = at.map(() => [0, 0, 0]);
      for (let i = 0; i < P.length; i++)
        if (P[i] >= 0 && P[i] < 20) {
          const m = mid[P[i]];
          m[0] += i % BW;
          m[1] += (i / BW) | 0;
          m[2]++;
        }
      return { P, mid: mid.map(m => [m[0] / m[2], m[1] / m[2], m[2]]), half };
    });
  /** Draw it: the pieces you hold in bronze with their own light in them, the others as a gap. */
  function drawBell(c, sel) {
    const { P, mid, half } = plan(),
      K = Object.keys(SHARDS),
      own = K.map(k => !!G.shards[k]),
      E = K.map(k => rgb(EL[SHARDS[k].el].c)),
      E2 = K.map(k => rgb(EL[SHARDS[k].el].c2)),
      full = own.every(Boolean);
    c.width = BW;
    c.height = BH;
    const g = c.getContext('2d'),
      im = g.createImageData(BW, BH),
      d = new Uint32Array(im.data.buffer),
      put = (i, v) => (d[i] = 0xff000000 | ((v & 255) << 16) | (v & 0xff00) | ((v >> 16) & 255));
    for (let y = 0; y < BH; y++)
      for (let x = 0; x < BW; x++) {
        const i = y * BW + x,
          k = P[i];
        if (k < 0) {
          // the outline round all of it
          if ((x && P[i - 1] >= 0) || (x < BW - 1 && P[i + 1] >= 0) || (y && P[i - BW] >= 0) || (y < BH - 1 && P[i + BW] >= 0)) put(i, 0x1b1330);
          continue;
        }
        if (k === 20) {
          put(i, full ? ((x * 7 + y * 3) % 11 ? 0xffe7a0 : 0xffffff) : 0x0a1822);
          continue;
        }
        const h = half(y),
          u = (x + 0.5 - 66) / h, // -1 left edge, 1 right edge
          edgy = P[i - 1] !== k || P[i + 1] !== k || P[i - BW] !== k || P[i + BW] !== k;
        if (!own[k]) {
          put(i, k === sel ? (edgy ? 0xffce5a : 0x1d4456) : edgy ? 0x2b5a6d : (x + y) % 6 === 0 ? 0x153a4a : 0x0f2c3a);
          continue;
        }
        // bronze, round, lit from the upper left
        let l = 0.2 + 0.66 * Math.max(0, Math.cos((u + 0.38) * 1.55)) + (u > 0.86 ? 0.14 : 0); // the last strip has the sky in it
        const v = (y - 16) / 112;
        for (const [a, b] of [[0.12, 0.15], [0.19, 0.205], [0.7, 0.715], [0.9, 0.925]]) if (v > a && v < b) l += 0.24;
        for (const a of [0.155, 0.21, 0.72, 0.93]) if (v > a && v < a + 0.018) l -= 0.26;
        if (v > 0.955) l -= 0.16;
        l = Math.round(clamp(l, 0, 1.2) * 7) / 7;
        let q = l < 0.5 ? mixC(0x3a2018, 0x8a5626, l * 2) : mixC(0x8a5626, 0xf0c768, Math.min(1, (l - 0.5) * 1.9));
        // the light inside it, strongest at its heart and along the break
        const s = hypot(x - mid[k][0], (y - mid[k][1]) * 1.1);
        q = mixC(q, E2[k], edgy ? 0.55 : clamp(0.62 - s / 17, 0, 0.5));
        if (s < 1.6) q = 0xffffff;
        else if (s < 3.4) q = E[k];
        else if (edgy && P[i - 1] !== k) q = mixC(q, E[k], 0.4);
        put(i, k === sel && edgy ? 0xffffff : q);
      }
    // the crown it hangs by, once there is something to hang
    g.putImageData(im, 0, 0);
    g.strokeStyle = '#1b1330';
    g.lineWidth = 7;
    g.beginPath();
    g.arc(66, 12, 7.5, Math.PI, TAU);
    g.stroke();
    g.strokeStyle = own.some(Boolean) ? '#b98a3c' : '#2b5a6d';
    g.lineWidth = 4;
    g.stroke();
    // and the clapper under it
    g.fillStyle = '#1b1330';
    g.beginPath();
    g.arc(66, 130, 7.5, 0, TAU);
    g.fill();
    g.fillStyle = full ? '#f2cf7c' : '#3a5a68';
    g.beginPath();
    g.arc(66, 130, 6, 0, TAU);
    g.fill();
  }
  /** Which piece of the bell is at x, y of the picture (0 to 1 each)? The nearest one counts within a finger's width. */
  function pieceAt(x, y) {
    const { P, mid } = plan(),
      X = Math.floor(x * BW),
      Y = Math.floor(y * BH),
      k = X < 0 || Y < 0 || X >= BW || Y >= BH ? -1 : P[Y * BW + X];
    if (k >= 0 && k < 20) return k;
    let n = -1,
      b = 16;
    mid.forEach((m, i) => {
      const d = hypot(m[0] - X, m[1] - Y);
      if (d < b) (b = d), (n = i);
    });
    return n;
  }
  return { PARTS, PAY, THANKS, INK, KEPT, CATCH, look, fishPic, count, lay, whole, wholes, held, caught, mend, lead, trail, greet, check, stamp, drawBell, pieceAt };
})();
