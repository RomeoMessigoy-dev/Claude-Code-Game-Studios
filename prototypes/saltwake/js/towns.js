/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake towns: what the streets of each island look like and where everything in them stands.
   Plans are in tiles from the middle of the town, x to the right and y down. A building's x is its left tile and y the row of its doorstep. */
'use strict';
const TOWNS = (() => {
  const { F, dim, glow, shape, wire, clad, win, door, awning, icon, hang, chimney, lantern, ivy, banner, ball } = ARCH,
    { th, oval, cyl, barrel, post, bush, flutter } = THING._;

  /* ---------- how each island builds ---------- */
  const LOOK = {
    brinehook: {
      mat: 'plank', c: ['#e0d2ae', '#8fb8b4', '#d08a66', '#a9bccb', '#e6dcc4'], rm: 'shingle', rc: ['#2f7f80', '#3f5f7a', '#8a4a3a', '#2f7f80'], roof: ['gable', 'front', 'gable'], trim: '#f3ead6', dc: ['#2f6f80', '#a83f34', '#4a6a4a'],
      wn: { fr: '#f3ead6', shut: ['#2f6f80', '#a83f34', '#f3ead6'] }, footC: 0x7d7f8c,
    },
    thistledown: {
      mat: 'plaster', beam: '#6b4a2e', c: ['#f3e8cc', '#ecdcb4', '#f6efdc'], rm: 'thatch', rc: ['#c9974a', '#b8853c', '#d0a458'], roof: ['front', 'gable', 'gable'], trim: '#7a5436', dc: ['#7a9a4a', '#a85a3a', '#4f7f8a'],
      wn: { fr: '#7a5436', box: 1 }, ivy: 0.4,
    },
    tombola: {
      mat: 'board', c: ['#f3ead6', '#f2c879', '#e88a7a'], rm: 'stripe', rc: ['#c0304a', '#2f8f9a', '#d9862c'], roof: ['cone', 'gable', 'cone'], trim: '#d9a02c', dc: ['#c0304a', '#2f7f9a'], tip: 1,
      wn: { fr: '#d9a02c' },
    },
    lanternfen: {
      mat: 'reed', c: ['#cdbf9a', '#b8b08a'], rm: 0, rc: ['#7a5fa0', '#3f9a90', '#b05a78', '#5f78b0'], roof: ['cap'], trim: '#6b5a42', dc: ['#4a6a5a', '#7a4b30'],
      wn: { fr: '#6b5a42' }, rise: 26, foot: 0,
    },
    cinderquay: {
      mat: 'brick', c: ['#9a5a48', '#8a5248', '#a8685a'], rm: 'metal', rc: ['#4b4452', '#5a4a4a'], roof: ['flat', 'gable', 'flat'], trim: '#6a6272', dc: ['#4a4656', '#7a3a2a'], fl: [2, 1, 2], chim: 0.8,
      wn: { fr: '#4a4252' }, chimC: 0x7a4a44, footC: 0x5a5460,
    },
    orchardback: {
      mat: 'plaster', c: ['#f0dfb4', '#e6cf9c', '#f4e8cc'], rm: 'scale', rc: ['#d9773a', '#c9622c', '#a8883a'], roof: ['dome'], trim: '#8a5a34', dc: ['#8a3a2c', '#5a7a3a', '#a86a2c'], dh: 0.74, chim: 0.82,
      wn: { fr: '#8a5a34', box: 1 }, ivy: 0.5,
    },
    vireglass: {
      mat: 'plaster', c: ['#fbeee0', '#fdf4ec', '#f6dfe6'], rm: 'glass', rc: ['#d97aa6', '#8fb8d8', '#c08ad0'], roof: ['dome', 'dome', 'flat'], trim: '#e2b866', dc: ['#b85a86', '#4a7fa8'], dh: 0.86, ribs: 6, tip: 1,
      wn: { fr: '#e2b866', glass: 0x6f8fb0 }, footC: 0xd8b8a8,
    },
    hollowpine: {
      mat: 'log', c: ['#8a6248', '#7a5640', '#96705a'], rm: 'shingle', rc: ['#4a5f88', '#3f5478', '#5a4a6a'], roof: ['gable', 'front'], trim: '#5a3f30', dc: ['#7a2e3a', '#2f5f6a', '#8a5a2c'], snow: 1, chim: 0.78,
      wn: { fr: '#5a3f30', shut: ['#7a2e3a', '#2f5f6a', null] }, footC: 0x7486a0,
    },
    paperwick: {
      mat: 'brick', c: ['#b8705a', '#a8664e', '#c4b8a4'], rm: 'slate', rc: ['#26315a', '#34406a', '#2f3a5a'], roof: ['hip', 'gable'], trim: '#f0ece0', dc: ['#26315a', '#1f5a4a', '#7a2236'], fl: [2, 2, 3], chim: 0.14,
      wn: { fr: '#f0ece0' }, footC: 0xb0aeb8,
    },
    kettledrum: {
      mat: 'plaster', c: ['#e4b87a', '#d9a566', '#eac890'], rm: 0, rc: ['#b5413a', '#3f6f80', '#c9862c'], roof: ['drum'], trim: '#6b3a24', dc: ['#8a3a2c', '#3f6f80'],
      wn: { fr: '#6b3a24' }, footC: 0x8a6a5a,
    },
    gloamharbour: {
      mat: 'plaster', beam: '#33264a', c: ['#6b5478', '#7a5a70', '#5a5a80'], rm: 'slate', rc: ['#2a2348', '#3a2a4a', '#4a2a44'], roof: ['front', 'gable', 'front'], trim: '#33264a', dc: ['#8a2f3a', '#3a2a4a', '#2f5f6a'], fl: [2, 2, 1], chim: 0.8,
      wn: { fr: '#33264a', glass: 0x5a5a88 }, footC: 0x4a4662, lan: 1,
    },
    toll: {
      mat: 'stone', c: ['#c9d6c0', '#b8c8b8', '#d8dcc8'], rm: 'scale', rc: ['#c9a23c', '#3f8f88', '#c9a23c'], roof: ['dome', 'dome', 'flat'], trim: '#7a9088', dc: ['#2f5f5a', '#7d6327'], dh: 0.8, tip: 1,
      wn: { fr: '#7a9088', round: 1 }, footC: 0x7a9088,
    },
  };
  const at = (a, i) => (Array.isArray(a) ? a[((i % a.length) + a.length) % a.length] : a),
    GH = 43, // ground floor, in world units
    UH = 33; // each floor above it

  /* ---------- fronts ---------- */
  /** Windows, a door and the signs of a trade, spaced to fit. */
  function front(o) {
    return (g, S, q) => {
      const { W, H, X, r } = q,
        L = o.lk,
        i = o.i || 0,
        dx = (o.door === undefined ? 0 : o.door) * 2,
        wn = Object.assign({}, L.wn, o.wn),
        shut = at(wn.shut, i),
        ww = o.ww || 22,
        wh = o.wh || 26,
        W_ = { fr: wn.fr, shut, box: wn.box, glass: wn.glass, round: wn.round, wall: rgb(o.c) };
      if (!o.nodoor) door(g, S, dx, { c: rgb(o.dc || at(L.dc, i)), fr: rgb(L.trim), open: o.open, pane: o.pane, w: o.dw2 });
      // the ground floor
      const gy = -GH * 2 + 24;
      if (o.shopfront) {
        for (const [a, b] of [
          [X + 10, dx - 30],
          [dx + 30, X + W - 10],
        ]) {
          if (b - a < 34) continue;
          win(g, S, a, gy + 4, b - a, 34, { fr: wn.fr, glass: 0x6f8f9f, nx: Math.max(2, Math.round((b - a) / 22)), ny: 2 });
          THING._.GOODS[o.shopfront](g, a + 2, gy + 38, b - a - 4, r);
          awning(g, a - 6, gy - 18, b - a + 12, rgb(o.awn || L.rc[0]), 20);
        }
      } else if (!o.blank)
        for (const [a, b] of [
          [X + 6, o.nodoor ? 0 : dx - 26],
          [o.nodoor ? 0 : dx + 26, X + W - 6],
        ]) {
          const need = ww + (shut ? ww * 0.84 + 10 : 12),
            n = Math.floor((b - a) / need);
          for (let k = 0; k < n; k++) win(g, S, a + ((b - a) * (k + 0.5)) / n - ww / 2, gy, ww, wh, W_);
        }
      // the floors above
      for (let f = 1; f < (o.fl || 1); f++) {
        const y = -GH * 2 - (f - 1) * UH * 2 - UH * 2 + 20,
          need = ww + (shut ? ww * 0.84 + 14 : 20),
          n = Math.max(1, Math.floor((W - 14) / need));
        for (let k = 0; k < n; k++) win(g, S, X + 7 + ((W - 14) * (k + 0.5)) / n - ww / 2, y, ww, wh, W_);
      }
      if (o.forge) {
        // an open bay with the fire at the back of it
        const a = o.forge > 0 ? dx + 32 : X + 10,
          b = o.forge > 0 ? X + W - 10 : dx - 32,
          w = b - a;
        F(g, 0x3a3444, a - 4, -72, w + 8, 72);
        F(g, 0x17101f, a, -68, w, 66);
        F(g, 0x3a1c22, a + 6, -54, w - 12, 50);
        oval(g, 0x7a2c22, a + w / 2, -22, w * 0.32, 20);
        oval(g, 0xff8a3c, a + w / 2, -18, w * 0.22, 14);
        oval(g, 0xffe08a, a + w / 2, -14, w * 0.12, 8);
        F(g, 0x5a5460, a - 6, -76, w + 12, 7);
        F(g, 0x8a8494, a - 6, -76, w + 12, 2);
        S.panes.push(a + w / 2 - w * 0.2, -32, w * 0.4, 26);
        S.fire = [(a + w / 2) / 2, 12];
      }
      if (o.lan || L.lan) lantern(g, S, dx + (o.nodoor ? 0 : 33), -62, L.lan ? 0xff7a5a : 0xffd98a);
      if (o.ivy || (L.ivy && hash2(o.seed, 9) < L.ivy)) ivy(g, X, -H + 12, 26, H - 14, r);
      if (o.sign) hang(g, o.sign, X + W - 2, -GH * 2 + 6, rgb(o.sc || at(L.dc, i + 1)), 1);
      if (o.ban)
        for (const x of [X + 5, X + W - 21]) banner(g, x, -H + 16, 16, 58, o.ban, o.banI || 'coin');
      if (o.paint) o.paint(g, S, q);
    };
  }
  /** Turn one line of a plan into a painted building. `dmg` is how badly raiders have left it. */
  function paint(b, isl, dmg = 0) {
    const A = b.a || {},
      L = LOOK[A.lk || isl] || LOOK.brinehook,
      i = b.i;
    if (b.mark) return MARK[b.mark](b, isl, dmg);
    const fl = A.fl || at(L.fl || 1, i),
      o = Object.assign(
        {
          lk: L, i, seed: i * 7 + 3, fl, w: b.w * 16 - 6, h: GH + (fl - 1) * UH + (L.roof[0] === 'cap' ? 9 : 0), d: 34, mat: L.mat, beam: L.beam, c: at(L.c, i), rc: at(L.rc, i), rm: L.rm, roof: at(L.roof, i), trim: L.trim, rise: L.rise,
          chim: L.chim, chimC: L.chimC, snow: L.snow, tip: L.tip, dh: L.dh, ribs: L.ribs, foot: L.foot, footC: L.footC, sm: 1,
        },
        A,
      );
    if (o.roof === 'dome') o.dh *= 60 / (o.w + 20) + 0.36;
    o.lk = L;
    o.dmg = dmg;
    o.face = front(o);
    return ARCH.build(`${isl}|${i}|${dmg}`, o);
  }

  /* ---------- landmarks ---------- */
  const big = (key, o, face) => ARCH.build(key, Object.assign({ seed: 5 }, o, { face }));
  const clock = (g, x, y, r, c = 0xf6f0dc) => {
    oval(g, 0x3a2c1c, x, y, r + 5);
    oval(g, 0xf2c14e, x, y, r + 3);
    oval(g, c, x, y, r);
    for (let i = 0; i < 12; i++) F(g, 0x2a2034, x + Math.sin((i / 12) * TAU) * (r - 4) - 1, y - Math.cos((i / 12) * TAU) * (r - 4) - 1, 2, i % 3 ? 2 : 3);
  };
  /** Hands that show the real hour. */
  const hands = (g, x, y, r) => {
    const h = G ? G.time % 24 : 10;
    for (const [a, l, w] of [
      [(h / 12) * TAU, r * 0.55, 1.5],
      [(h % 1) * TAU, r * 0.85, 1],
    ]) {
      g.strokeStyle = '#1b1330';
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.sin(a) * l, y - Math.cos(a) * l);
      g.stroke();
    }
  };
  const MARK = {
    /** Brinehook: the house where everything is weighed, with a thumb on it. */
    weigh(b, isl, dmg) {
      const s = big('weigh|' + dmg, { w: 124, h: GH + UH, d: 34, roof: 'front', rise: 40, mat: 'stone', c: '#b8b0a0', split: GH, mat2: 'plank', c2: '#e6dcc4', gc: '#e6dcc4', rc: '#2f7f80', rm: 'shingle', trim: '#f3ead6', footC: 0x7d7f8c, top: 14, dmg,
        gable(g, S, q) {
          clock(g, 0, -q.H - 26, 17);
        },
        after(g, S, q) {
          cyl(g, 0, -q.H - q.rise - 60, 26, 26, 0xe6dcc4, 5);
          F(g, 0x2a2034, -8, -q.H - q.rise - 80, 16, 16);
          oval(g, 0xf2c14e, 0, -q.H - q.rise - 68, 6, 6);
          shape(g, 0x1f5a5c, [-20, -q.H - q.rise - 84, 0, -q.H - q.rise - 116, 20, -q.H - q.rise - 84]);
          shape(g, 0x3f9a96, [-17, -q.H - q.rise - 86, 0, -q.H - q.rise - 112, 2, -q.H - q.rise - 86]);
        },
      }, (g, S, q) => {
        const { X, W } = q;
        door(g, S, -18, { c: 0x2f6f80, fr: 0xf3ead6, w: 34 });
        door(g, S, 18, { c: 0x2f6f80, fr: 0xf3ead6, w: 34 });
        for (const x of [X + 14, X + 50, X + W - 72, X + W - 36]) win(g, S, x, -62, 22, 28, { fr: 0xf3ead6 });
        for (const x of [X + 14, X + W - 36]) win(g, S, x, -132, 22, 28, { fr: 0xf3ead6, shut: 0x2f6f80 });
        // the great scale on the front of it
        wire(g, 0x5a3f12, 7, 0, -92, 0, -146);
        wire(g, 0xf2c14e, 4, 0, -92, 0, -146);
        wire(g, 0x5a3f12, 7, -52, -128, 52, -140);
        wire(g, 0xf2c14e, 4, -52, -128, 52, -140);
        for (const [x, y] of [[-50, -128], [50, -139]]) {
          wire(g, 0xd8b45a, 1.5, x - 14, y + 26, x, y, x + 14, y + 26);
          oval(g, 0x7d5a1c, x, y + 28, 17, 6);
          oval(g, 0xf2c14e, x, y + 26, 16, 4);
        }
        F(g, 0x4a4656, -58, -110, 14, 9);
        F(g, 0xd98a66, 45, -121, 8, 7);
      });
      s.over = (g, x, y) => hands(g, x, y - GH - UH - 13, 8);
      return s;
    },
    /** Thistledown: a tower mill whose sails follow the wind. */
    mill(b, isl, dmg) {
      const s = th('mill|' + dmg, 96, 138, 6, g => {
        g.save();
        g.beginPath();
        g.moveTo(-58, 0);
        g.lineTo(-36, -190);
        g.lineTo(36, -190);
        g.lineTo(58, 0);
        g.clip();
        clad(g, 'stone', 0xe6dcc4, -60, -192, 120, 192);
        dim(g, 0.14, 12, -192, 50, 192);
        dim(g, 0.16, 32, -192, 30, 192);
        glow(g, 0.16, -60, -192, 26, 192);
        g.restore();
        const S = { panes: [], smoke: [], lamps: [] };
        door(g, S, 0, { c: 0xa85a3a, fr: 0x7a5436 });
        for (const y of [-104, -154]) win(g, S, -8, y, 16, 20, { fr: 0x7a5436 });
        clad(g, 'plank', 0x9a7448, -56, -76, 112, 8);
        F(g, 0xc09a68, -56, -77, 112, 2);
        for (let x = -54; x < 56; x += 12) F(g, 0x7a5436, x, -92, 3, 16);
        F(g, 0xa8845a, -56, -94, 112, 3);
        shape(g, 0x6b3a24, [-46, -186, -34, -228, 0, -246, 34, -228, 46, -186]);
        g.save();
        g.beginPath();
        g.moveTo(-42, -188);
        g.lineTo(-31, -226);
        g.lineTo(0, -242);
        g.lineTo(31, -226);
        g.lineTo(42, -188);
        g.clip();
        clad(g, 'thatch', 0xc9974a, -46, -246, 92, 60);
        dim(g, 0.22, 10, -246, 40, 60);
        g.restore();
        F(g, 0x4a3226, -7, -206, 14, 14);
        if (dmg) ARCH.dim(g, 0.4, -30, -170, 40, 30);
      });
      s.over = (g, x, y, now) => {
        const cx_ = x,
          cy_ = y - 100;
        for (let i = 0; i < 4; i++) {
          const a = now * 0.55 + (i * TAU) / 4,
            c = Math.cos(a),
            d = Math.sin(a);
          g.save();
          g.transform(c, d, -d, c, cx_, cy_);
          g.fillStyle = '#4a3226';
          g.fillRect(-1.5, -62, 3, 62);
          g.fillStyle = '#f6ead0';
          g.fillRect(1.5, -60, 11, 46);
          g.fillStyle = '#d8c49a';
          for (let k = -56; k < -14; k += 7) g.fillRect(1.5, k, 11, 1);
          g.fillRect(6, -60, 1, 46);
          g.fillStyle = '#4a3226';
          g.fillRect(12, -61, 1, 48);
          g.restore();
        }
        g.fillStyle = '#4a3226';
        g.beginPath();
        g.arc(cx_, cy_, 4.5, 0, TAU);
        g.fill();
        g.fillStyle = '#c98a4a';
        g.beginPath();
        g.arc(cx_ - 0.5, cy_ - 0.5, 3, 0, TAU);
        g.fill();
      };
      s.panes = [-4, -52, 8, 10, -4, -77, 8, 10];
      return s;
    },
    /** Thistledown: the hall where fleeces are counted, and miscounted. */
    wool(b, isl, dmg) {
      return big('wool|' + dmg, { w: 122, h: GH + 26, d: 38, roof: 'gable', rise: 34, mat: 'plaster', beam: '#6b4a2e', c: '#f3e8cc', rc: '#c9974a', rm: 'thatch', trim: '#7a5436', dorm: 3, chim: [0.1], dmg }, (g, S, q) => {
        door(g, S, -20, { c: 0x7a9a4a, fr: 0x7a5436, w: 36 });
        door(g, S, 20, { c: 0x7a9a4a, fr: 0x7a5436, w: 36 });
        for (const x of [q.X + 14, q.X + 52, q.X + q.W - 76, q.X + q.W - 38]) win(g, S, x, -62, 24, 28, { fr: 0x7a5436, box: 1 });
        for (let i = 0; i < 6; i++) win(g, S, q.X + 14 + i * 40, -118, 18, 18, { fr: 0x7a5436 });
        // a golden sheep over the door
        F(g, 0x7a5436, -34, -106, 68, 28);
        F(g, 0x3f6f3a, -31, -103, 62, 22);
        oval(g, 0xf6ead0, 0, -93, 15, 8);
        for (const x of [-10, -4, 5, 10]) F(g, 0x2a1c26, x, -87, 2, 6);
        oval(g, 0x2a1c26, 16, -96, 5, 4);
      });
    },
    /** Tombola: the big top. */
    bigtop(b, isl, dmg) {
      const s = th('bigtop|' + dmg, 196, 152, 8, g => {
        const c = 0xc0304a,
          W = 168,
          e = -92,
          n = 18;
        for (let i = 0; i < n; i++) {
          const u = -1 + (2 * i) / n,
            v = -1 + (2 * (i + 1)) / n,
            a = Math.sin((u * Math.PI) / 2) * W,
            d = Math.sin((v * Math.PI) / 2) * W;
          F(g, i % 2 ? 0xf6ead0 : c, a, e, d - a + 1, -e);
        }
        dim(g, 0.32, -W, e, W * 2, 12);
        dim(g, 0.16, W * 0.5, e, W * 0.5, -e);
        dim(g, 0.14, W * 0.76, e, W * 0.24, -e);
        // the way in
        shape(g, 0x1f1220, [-40, 0, -24, -80, 24, -80, 40, 0]);
        shape(g, 0x5a2434, [-24, 0, -14, -60, 14, -60, 24, 0]);
        shape(g, 0xf2c14e, [-12, 0, -8, -44, 8, -44, 12, 0]);
        shape(g, shade(c, -0.2), [-54, 0, -26, -84, -18, -84, -30, 0]);
        shape(g, 0xe0cfae, [54, 0, 26, -84, 18, -84, 30, 0]);
        // two tiers of roof
        const tier = (y0, y1, w0, w1) => {
          for (let i = 0; i < n; i++) {
            const u = Math.sin(((-1 + (2 * i) / n) * Math.PI) / 2),
              v = Math.sin(((-1 + (2 * (i + 1)) / n) * Math.PI) / 2);
            shape(g, i % 2 ? 0xf6ead0 : c, [u * w0, y0, u * w1, y1, v * w1, y1, v * w0, y0]);
          }
          shape(g, 'rgba(22,12,44,.2)', [w0 * 0.3, y0, w1 * 0.3, y1, w1, y1, w0, y0]);
          shape(g, 'rgba(22,12,44,.18)', [w0 * 0.66, y0, w1 * 0.66, y1, w1, y1, w0, y0]);
          shape(g, 'rgba(255,244,214,.2)', [-w0 * 0.86, y0, -w1 * 0.86, y1, -w1 * 0.4, y1, -w0 * 0.4, y0]);
        };
        tier(e + 2, -188, W + 18, 78);
        for (let i = 0; i < n; i++) {
          const u = Math.sin(((-1 + (2 * i + 1) / n) * Math.PI) / 2);
          oval(g, i % 2 ? 0xe0cfae : shade(c, -0.2), u * (W + 14), e + 6, 10, 9);
        }
        tier(-180, -262, 88, 4);
        for (let i = 0; i < 9; i++) oval(g, i % 2 ? 0xf2c14e : 0xf6ead0, -80 + i * 20, -178, 7, 6);
        F(g, 0x7a5436, -3, -290, 6, 34);
        // the name over the door
        F(g, 0x7d5a1c, -54, -112, 108, 22);
        F(g, 0xf2c14e, -52, -110, 104, 18);
        for (let i = 0; i < 9; i++) icon(g, 'star', -48 + i * 11, -106, 1);
        if (dmg) for (let i = 0; i < 5 * dmg; i++) dim(g, 0.6, -120 + i * 40, -60 - ((i * 37) % 90), 16, 12);
      });
      s.over = (g, x, y, now, q) => {
        flutter(g, x + 1, y - 144, 26, 13, ['#d9a02c', '#f2c14e'], now, 2, q.x);
        for (const a of [-93, 93]) flutter(g, x + a, y - 60, 12, 6, ['#2f7f9a', '#4fa8c0'], now, 1.4, a);
      };
      s.panes = [-12, -30, 24, 30];
      s.lamps = [-40, 90, 0, 90, 40, 90, -84, 45, 84, 45];
      return s;
    },
    /** Tombola: the wheel that never quite stops. */
    wheel() {
      const s = th('wheel', 128, 128, 6, g => {
        clad(g, 'plank', 0x9a6a3e, -60, -12, 120, 14);
        F(g, 0xd8b078, -60, -12, 120, 2);
        for (const d of [-1, 1]) (wire(g, 0x3a1c24, 11, d * 46, -8, 0, -132), wire(g, 0xc0304a, 7, d * 46, -8, 0, -132), wire(g, 0xf07a7a, 2, d * 46 - 2, -8, -2, -132));
      });
      const seat = c => th('seat|' + c, 18, 14, 4, g => {
        shape(g, rgb(c), [-13, -8, 13, -8, 9, 6, -9, 6]);
        F(g, 0xf6ead0, -14, -11, 28, 4);
        shape(g, shade(rgb(c), -0.3), [-16, -22, 0, -28, 16, -22]);
      });
      s.over = (g, x, y, now) => {
        const cy_ = y - 66,
          a0 = now * 0.16;
        g.lineCap = 'round';
        for (const [c, w] of [['#3a1c24', 4], ['#f2c14e', 2.4]]) {
          g.strokeStyle = c;
          g.lineWidth = w;
          g.beginPath();
          g.arc(x, cy_, 52, 0, TAU);
          g.moveTo(x + 40, cy_);
          g.arc(x, cy_, 40, 0, TAU);
          for (let i = 0; i < 10; i++) {
            const a = a0 + (i / 10) * TAU;
            g.moveTo(x, cy_);
            g.lineTo(x + Math.cos(a) * 52, cy_ + Math.sin(a) * 52);
          }
          g.stroke();
        }
        g.lineCap = 'butt';
        const cs = ['#c0304a', '#2f8f9a', '#e9a13a', '#7a5fa0', '#5a9a48'];
        for (let i = 0; i < 10; i++) {
          const a = a0 + (i / 10) * TAU;
          putPic(g, seat(cs[i % 5]), Math.round((x + Math.cos(a) * 52) * 2) / 2, Math.round((cy_ + Math.sin(a) * 52 + 9) * 2) / 2);
          g.fillStyle = i % 2 ? '#fffbe0' : '#ffd98a';
          g.fillRect(x + Math.cos(a + 0.314) * 52 - 1, cy_ + Math.sin(a + 0.314) * 52 - 1, 2, 2);
        }
        g.fillStyle = '#7d5a1c';
        g.beginPath();
        g.arc(x, cy_, 7, 0, TAU);
        g.fill();
        g.fillStyle = '#f2c14e';
        g.beginPath();
        g.arc(x - 0.5, cy_ - 0.5, 5.5, 0, TAU);
        g.fill();
      };
      s.lamps = [-30, 66, 30, 66, 0, 100, 0, 40];
      return s;
    },
    /** Lanternfen: the lamp house, a light for the lights to come home to. */
    lamphouse(b, isl, dmg) {
      const s = big('lamphouse|' + dmg, { w: 74, h: 72, d: 30, roof: 'cap', rise: 44, mat: 'reed', c: '#cdbf9a', rc: '#7a5fa0', trim: '#6b5a42', foot: 0, top: 46, dmg, sm: 1,
        after(g, S, q) {
          const y = -q.H - q.rise - 6;
          cyl(g, 0, y, 34, 16, 0x6b5a42, 6);
          F(g, 0xffe9a0, -14, y - 48, 28, 34);
          F(g, 0xfffbe0, -6, y - 46, 12, 30);
          for (const x of [-16, -6, 4, 13]) F(g, 0x4a3a30, x, y - 50, 3, 38);
          F(g, 0x4a3a30, -19, y - 52, 38, 5);
          ARCH.cap(g, S, 0, y - 50, 32, 30, 0xb05a78, q.r, 4);
          S.lamps.push(0, (30 - y) / 2, 0, (30 - y) / 2);
        },
      }, (g, S, q) => {
        door(g, S, 0, { c: 0x4a6a5a, fr: 0x6b5a42 });
        for (const x of [q.X + 12, q.X + q.W - 34]) (win(g, S, x, -62, 22, 24, { fr: 0x6b5a42 }), win(g, S, x, -118, 22, 22, { fr: 0x6b5a42 }));
        win(g, S, -10, -120, 20, 24, { fr: 0x6b5a42 });
      });
      return s;
    },
    /** Cinderquay: the furnace that never sleeps. */
    furnace(b, isl, dmg) {
      const s = big('furnace|' + dmg, { w: 168, h: 92, d: 40, roof: 'flat', mat: 'brick', c: '#8a4a3e', rc: '#3f3846', rm: 'metal', trim: '#5a5460', footC: 0x4a4450, top: 34, dmg,
        behind(g, S, q) {
          for (const [x, h] of [[-120, 80], [-64, 112], [70, 96]]) {
            const y = -q.H - 56;
            clad(g, 'brick', 0x7a4238, x - 19, y - h, 38, h + 40);
            glow(g, 0.12, x - 19, y - h, 6, h);
            dim(g, 0.26, x + 7, y - h, 12, h + 40);
            F(g, 0x2a2034, x - 23, y - h - 10, 46, 12);
            F(g, 0x8a8494, x - 22, y - h - 9, 44, 3);
            F(g, 0xe4572e, x - 13, y - h - 14, 26, 5);
            for (const k of [0.3, 0.65]) F(g, 0x3a3444, x - 20, y - h + h * k, 40, 5);
            S.smoke.push(x / 2, (h - y + 16) / 2);
            S.smoke.push(x / 2, (h - y + 16) / 2);
          }
        },
      }, (g, S, q) => {
        // the mouth
        g.save();
        g.beginPath();
        g.rect(-70, -120, 140, 120);
        g.clip();
        oval(g, 0x2a2034, 0, -40, 58, 62);
        F(g, 0x2a2034, -58, -42, 116, 42);
        oval(g, 0x8a8494, 0, -40, 53, 57);
        F(g, 0x8a8494, -53, -42, 106, 42);
        oval(g, 0x3a1418, 0, -38, 44, 48);
        F(g, 0x3a1418, -44, -40, 88, 40);
        oval(g, 0xb83a20, 0, -26, 38, 36);
        oval(g, 0xff8a3c, 0, -18, 30, 26);
        oval(g, 0xffe08a, 0, -10, 18, 15);
        for (let x = -36; x <= 36; x += 18) F(g, 0x2a2034, x - 2, -84 + Math.abs(x) * 0.5, 4, 84 - Math.abs(x) * 0.5);
        for (const y of [-46, -22]) F(g, 0x2a2034, -42, y, 84, 4);
        g.restore();
        S.panes.push(-30, -40, 60, 38);
        S.fire = [0, 20];
        for (const d of [-1, 1]) {
          const x = d * 116;
          door(g, S, x, { c: 0x4a4656, fr: 0x5a5460, w: 34 });
          win(g, S, x - 12, -140, 24, 34, { fr: 0x4a4252 });
          win(g, S, d * 78 - 9, -148, 18, 26, { fr: 0x4a4252 });
          wire(g, 0x241c30, 13, d * 160, -170, d * 160, -90, d * 144, -84);
          wire(g, 0x8a5644, 9, d * 160, -170, d * 160, -90, d * 144, -84);
          wire(g, 0xc98a6a, 2, d * 160 - 2, -170, d * 160 - 2, -90);
        }
        // the whistle nobody has blown
        F(g, 0x5a5460, -5, -176, 10, 30);
        F(g, 0xf2c14e, -9, -182, 18, 10);
        F(g, 0xffe9a0, -9, -182, 18, 2);
      });
      s.lamps = [0, 18, -14, 14, 14, 14].concat(s.lamps);
      return s;
    },
    /** Orchard-on-the-Back: the press hall, one great barrel on its side. */
    cider(b, isl, dmg) {
      return th('cider|' + dmg, 148, 112, 7, g => {
        const S = { panes: [], smoke: [], lamps: [] };
        for (const x of [-104, 92]) (F(g, 0x3a2418, x - 4, -26, 26, 28), F(g, 0x7a4a2e, x - 1, -24, 20, 26));
        // the barrel seen end on, its length running back
        oval(g, 0x3a2418, 0, -124, 122, 96);
        g.save();
        g.beginPath();
        g.ellipse(0, -124, 118, 92, 0, 0, TAU);
        g.clip();
        clad(g, 'board', 0x8a5a34, -120, -218, 240, 190);
        for (const y of [-206, -186]) dim(g, 0.2, -120, y, 240, 3);
        glow(g, 0.14, -120, -218, 90, 100);
        g.restore();
        oval(g, 0x3a2418, 0, -92, 112, 92);
        oval(g, 0x5a5668, 0, -92, 109, 89);
        oval(g, 0x8a8698, -3, -95, 106, 86);
        g.save();
        g.beginPath();
        g.ellipse(0, -92, 98, 79, 0, 0, TAU);
        g.clip();
        clad(g, 'board', 0xc08a52, -100, -172, 200, 162);
        dim(g, 0.12, 30, -172, 70, 162);
        g.restore();
        F(g, 0x7a4a2e, -98, -112, 196, 12);
        F(g, 0xa8683a, -98, -112, 196, 3);
        door(g, S, 0, { c: 0x8a3a2c, fr: 0x6b3a20, w: 40, h: 70 });
        for (const x of [-72, 48]) win(g, S, x, -70, 24, 28, { fr: 0x6b3a20, box: 1 });
        // an apple the size of a door
        oval(g, 0x8a1f1c, 0, -138, 20, 19);
        oval(g, 0xe0483a, -2, -140, 17, 16);
        oval(g, 0xffb090, -8, -147, 5, 4);
        F(g, 0x5a3420, -1, -164, 4, 10);
        shape(g, 0x5a9a48, [2, -160, 16, -168, 14, -156]);
        F(g, 0x5a5668, -114, -20, 14, 8);
        F(g, 0x3a2418, -112, -4, 224, 6);
      });
    },
    /** Orchard-on-the-Back: the one everybody is careful of. */
    turtle() {
      const s = th('turtle', 178, 96, 22, g => {
        // the neck comes up out of the water at the left, the head rests on the shore
        const c = 0x7f9a6a;
        oval(g, shade(c, -0.44), 30, -30, 140, 62);
        oval(g, shade(c, -0.2), 26, -36, 134, 56);
        oval(g, c, 14, -44, 116, 44);
        const r = RNG(12);
        for (let i = 0; i < 60; i++) {
          const a = r() * TAU,
            d = Math.sqrt(r());
          oval(g, shade(c, r.pick([-0.18, 0.1, 0.16])), 20 + Math.cos(a) * d * 116, -38 + Math.sin(a) * d * 44, r.i(4, 9), r.i(3, 6));
        }
        // the head
        oval(g, shade(c, -0.46), -74, -58, 92, 74);
        oval(g, shade(c, -0.1), -76, -64, 87, 68);
        oval(g, shade(c, 0.1), -88, -80, 66, 46);
        oval(g, shade(c, 0.26), -100, -94, 38, 24);
        for (let i = 0; i < 34; i++) {
          const a = r() * TAU,
            d = Math.sqrt(r());
          oval(g, shade(c, r.pick([-0.12, 0.2, 0.28])), -78 + Math.cos(a) * d * 70, -78 + Math.sin(a) * d * 40, r.i(3, 7), r.i(2, 5));
        }
        // the beak, shut, and very nearly smiling
        wire(g, 0x2f3f2a, 5, -160, -40, -130, -26, -90, -24, -52, -36, -34, -50);
        wire(g, shade(c, 0.24), 2, -158, -44, -130, -30, -90, -28);
        for (const x of [-148, -134]) oval(g, 0x2f3f2a, x, -66, 4, 3);
        // moss and a few things growing
        for (const [x, y, q] of [[-60, -130, 20], [-20, -112, 26], [40, -84, 30], [90, -66, 22]]) bush(g, x, y, q, q * 0.44, 0x6fa04a, r, [0xf3a6b8, 0xffe08a]);
      });
      s.over = (g, x, y, now) => {
        // it blinks about twice a minute, and somebody always notices
        const u = (now % 23) / 23,
          open = u > 0.9 ? Math.sin(((u - 0.9) / 0.1) * Math.PI) : 0,
          ex = x - 46,
          ey = y - 38;
        g.fillStyle = '#2f3f2a';
        g.beginPath();
        g.ellipse(ex, ey, 9, 3 + open * 5, 0, 0, TAU);
        g.fill();
        if (open > 0.05) {
          g.fillStyle = '#f2d04e';
          g.beginPath();
          g.ellipse(ex, ey, 7.5, open * 6.5, 0, 0, TAU);
          g.fill();
          g.fillStyle = '#1b1330';
          g.beginPath();
          g.ellipse(ex, ey, 1.8, open * 5.5, 0, 0, TAU);
          g.fill();
        } else {
          g.fillStyle = '#a8c088';
          g.fillRect(ex - 6, ey - 3, 12, 1);
        }
      };
      return s;
    },
    /** Vireglass: a palace that looks back at you. */
    palace(b, isl, dmg) {
      return big('palace|' + dmg, { w: 196, h: 74, d: 40, roof: 'flat', rm: 'glass', mat: 'plaster', c: '#fbeee0', rc: '#e8a8c4', trim: '#e2b866', footC: 0xe0c0b0, top: 92, dmg,
        onRoof(g, S, q) {
          for (const d of [-1, 1]) {
            clad(g, 'plaster', 0xfdf4ec, d * 150 - 24, q.t - 34, 48, 60);
            win(g, S, d * 150 - 9, q.t - 22, 18, 30, { fr: 0xe2b866 });
            ball(g, d * 150, q.t - 34, 30, 34, 0x8fb8d8, 'glass', 5);
            F(g, 0xf2c14e, d * 150 - 1, q.t - 88, 3, 22);
            F(g, 0xe2b866, d * 150 - 31, q.t - 38, 62, 6);
          }
        },
        after(g, S, q) {
          const y = -q.H - 34;
          clad(g, 'plaster', 0xfdf4ec, -62, y - 34, 124, 46);
          for (const x of [-46, -17, 12, 35]) win(g, S, x, y - 24, 12, 28, { fr: 0xe2b866, nx: 1 });
          F(g, 0xe2b866, -68, y - 40, 136, 8);
          F(g, 0xfff0c0, -68, y - 40, 136, 2);
          ball(g, 0, y - 38, 64, 74, 0xe486ae, 'glass', 8);
          F(g, 0x7d5a1c, -3, y - 158, 6, 50);
          F(g, 0xf2c14e, -2, y - 158, 4, 50);
          oval(g, 0xf2c14e, 0, y - 128, 8, 8);
          oval(g, 0xfff3c0, -2, y - 130, 3, 3);
        },
      }, (g, S, q) => {
        for (let i = -4; i <= 4; i++) {
          const x = i * 42;
          cyl(g, x + (i ? 0 : 999), -8, 13, q.H - 26, 0xfdf4ec, 3);
          if (i) (F(g, 0xe2b866, x - 9, -q.H + 18, 18, 6), F(g, 0xe2b866, x - 9, -14, 18, 6));
        }
        for (const i of [-3.5, -2.5, -1.5, 1.5, 2.5, 3.5]) win(g, S, i * 42 - 11, -112, 22, 74, { fr: 0xe2b866, nx: 2, ny: 5, glass: 0x9fc0dc });
        door(g, S, 0, { c: 0xb85a86, fr: 0xe2b866, w: 48, h: 84, pane: 1 });
        shape(g, 0xe2b866, [-46, -96, 0, -134, 46, -96]);
        shape(g, 0xf6dfe6, [-34, -98, 0, -126, 34, -98]);
        icon(g, 'eye', -8, -118, 2);
        for (let i = 0; i < 3; i++) F(g, [0xf6dfe6, 0xe8c8d0, 0xd8b0bc][i], -44 - i * 6, -9 + i * 4, 88 + i * 12, 4);
      });
    },
    /** Hollowpine: the longhouse, where the fire is older than the roof. */
    longhouse(b, isl, dmg) {
      return big('longhouse|' + dmg, { w: 146, h: 50, d: 44, roof: 'gable', rise: 46, over: 14, mat: 'log', c: '#7a5640', rc: '#3f5478', rm: 'shingle', trim: '#8a5a34', snow: 1, footC: 0x7486a0, top: 10, chim: [0.5], chimC: 0x6a7080, dmg,
        after(g, S, q) {
          const e = -q.H + 7,
            t = -q.H - q.rise - q.D * 0.42;
          for (const d of [-1, 1]) {
            // prows carved as wolves
            wire(g, 0x3a2418, 11, d * (q.W / 2 + 8), t + 8, d * (q.W / 2 + 22), t - 12, d * (q.W / 2 + 14), t - 28);
            wire(g, 0x9a6a3e, 7, d * (q.W / 2 + 8), t + 8, d * (q.W / 2 + 22), t - 12, d * (q.W / 2 + 14), t - 28);
            shape(g, 0x9a6a3e, [d * (q.W / 2 + 14), t - 36, d * (q.W / 2 + 34), t - 24, d * (q.W / 2 + 14), t - 18]);
            F(g, 0xffd98a, d * (q.W / 2 + 18) - 1, t - 28, 3, 3);
            void e;
          }
        },
      }, (g, S, q) => {
        door(g, S, 0, { c: 0x7a2e3a, fr: 0x8a5a34, w: 46, h: 74 });
        for (const x of [q.X + 16, q.X + 62, q.X + q.W - 86, q.X + q.W - 40]) win(g, S, x, -72, 24, 28, { fr: 0x5a3f30, shut: 0x7a2e3a });
        for (const x of [-56, 42]) banner(g, x, -90, 14, 48, 0x2f5f6a, 'star');
        lantern(g, S, -40, -74);
        lantern(g, S, 40, -74);
      });
    },
    /** Hollowpine: the tree of lamps, one for everyone who has not come home. */
    lamptree() {
      const spots = [];
      const s = th('lamptree', 110, 148, 8, g => {
        const r = RNG(40);
        F(g, 0x4a3226, -9, -40, 18, 40);
        F(g, 0x7a5436, -7, -40, 6, 40);
        for (let j = 0; j < 7; j++) {
          const w = 96 - j * 12,
            y = -30 - j * 36,
            p = [0, y - 66];
          for (let i = 0; i <= 10; i++) p.push(w * (1 - i / 5), y + (i % 2 ? 9 : 0) - Math.abs(i - 5) * -1.4);
          shape(g, 0x1f3f3a, p.map((v, i) => (i & 1 ? v + 3 : v)));
          shape(g, 0x2f5f52, p);
          shape(g, 0x46806a, [0, y - 64, -w * 0.94, y - 6, -w * 0.4, y - 12, -w * 0.1, y - 20]);
          for (let i = 0; i < 16; i++) {
            const u = r.r(-0.86, 0.6);
            F(g, 0xf4f8fd, u * w, y - 8 - (1 - Math.abs(u)) * r.r(4, 44), r.i(6, 14), 3);
          }
        }
        for (let j = 0; j < 6; j++)
          for (let i = 0; i < 6 - j * 0.7; i++) {
            const w = 84 - j * 12,
              x = -w + (i + 0.5) * ((w * 2) / Math.ceil(6 - j * 0.7)) + r.r(-6, 6),
              y = -28 - j * 36 + r.r(-4, 6);
            spots.push(x / 2, -(y + 6) / 2);
            F(g, 0x241c30, x - 1, y - 8, 2, 8);
            F(g, 0x8a5a1c, x - 5, y, 10, 13);
            F(g, 0xffd98a, x - 4, y + 1, 8, 11);
            F(g, 0xfffbe0, x - 2, y + 3, 4, 7);
          }
        shape(g, 0xf2c14e, [0, -308 + 14, 5, -288 + 14, 18, -288 + 14, 8, -278 + 14, 12, -264 + 14, 0, -272 + 14, -12, -264 + 14, -8, -278 + 14, -18, -288 + 14, -5, -288 + 14]);
      });
      if (!s.lamps) s.lamps = spots.filter((_, i) => ((i / 2) | 0) % 3 === 0);
      if (!s.over) s.over = (g, x, y, now) => THAW.lamps(g, x, y, now);
      return s;
    },
    /** Paperwick: the Hall of the Ledger, on time to the second. */
    ledgerhall(b, isl, dmg) {
      const s = big('ledgerhall|' + dmg, { w: 210, h: GH + UH + 8, d: 40, roof: 'flat', rm: 'slate', mat: 'stone', c: '#d8d4ca', rc: '#26315a', trim: '#f0ece0', footC: 0xb0aeb8, top: 104, dmg,
        after(g, S, q) {
          // the tower
          const y = -q.H - 14;
          clad(g, 'stone', 0xe0dcd2, -44, y - 128, 88, 134);
          dim(g, 0.16, 20, y - 128, 24, 134);
          glow(g, 0.2, -44, y - 128, 5, 134);
          for (const x of [-49, 41]) F(g, 0xf0ece0, x, y - 128, 8, 134);
          F(g, 0x26315a, -52, y - 134, 104, 9);
          F(g, 0xf2c14e, -52, y - 134, 104, 2);
          clock(g, 0, y - 84, 30);
          for (const x of [-26, -5, 16]) win(g, S, x, y - 34, 10, 26, { fr: 0xf0ece0, nx: 1 });
          shape(g, 0x141c3a, [-58, y - 134, 0, y - 218, 58, y - 134]);
          g.save();
          g.beginPath();
          g.moveTo(-54, y - 136);
          g.lineTo(0, y - 214);
          g.lineTo(54, y - 136);
          g.clip();
          clad(g, 'slate', 0x34406a, -58, y - 216, 116, 82);
          dim(g, 0.26, 6, y - 216, 60, 82);
          g.restore();
          F(g, 0xf2c14e, -2, y - 240, 4, 28);
          F(g, 0xf2c14e, -8, y - 228, 16, 3);
        },
      }, (g, S, q) => {
        for (const d of [-1, 1])
          for (const i of [1, 2, 3]) {
            win(g, S, d * (34 + i * 46) - 11, -74, 22, 40, { fr: 0xf0ece0, ny: 3 });
            win(g, S, d * (34 + i * 46) - 11, -146, 22, 34, { fr: 0xf0ece0, ny: 3 });
          }
        for (const x of [-58, -30, 24, 52]) (cyl(g, x + 3, -8, 14, 100, 0xf0ece0, 4), F(g, 0xd0ccc4, x - 7, -112, 20, 7), F(g, 0xd0ccc4, x - 7, -14, 20, 7));
        F(g, 0xd0ccc4, -72, -124, 144, 14);
        F(g, 0xfaf8f0, -72, -124, 144, 3);
        shape(g, 0xb8b4ac, [-78, -124, 0, -162, 78, -124]);
        shape(g, 0xe8e4da, [-68, -126, 0, -158, 68, -126]);
        icon(g, 'coin', -12, -152, 3);
        door(g, S, 0, { c: 0x26315a, fr: 0xf2c14e, w: 46, h: 80 });
        for (const x of [-196, 180]) banner(g, x, -150, 17, 80, 0x26315a, 'scroll');
        for (let i = 0; i < 3; i++) F(g, [0xe8e4da, 0xd0ccc4, 0xb0aeb8][i], -70 - i * 6, -9 + i * 4, 140 + i * 12, 4);
      });
      s.over = (g, x, y) => hands(g, x, y - (GH + UH + 8) - 7 - 42, 15);
      return s;
    },
    /** Kettledrum: the Great Drum, cracked one beat wide. */
    greatdrum(b, isl, dmg) {
      const s = th('greatdrum|' + dmg, 150, 124, 8, g => {
        const S = { panes: [], smoke: [], lamps: [] },
          w = 132;
        clad(g, 'stone', 0x8a6a5a, -w - 6, -22, w * 2 + 12, 24);
        for (let i = 0; i < 3; i++) F(g, [0xb8968a, 0xa07e72, 0x8a6a5a][i], -40 - i * 7, -20 + i * 7, 80 + i * 14, 7);
        g.save();
        g.beginPath();
        g.moveTo(-w, -190);
        g.quadraticCurveTo(-w - 14, -104, -w + 6, -20);
        g.lineTo(w - 6, -20);
        g.quadraticCurveTo(w + 14, -104, w, -190);
        g.clip();
        clad(g, 'board', 0xb5413a, -w - 14, -192, w * 2 + 28, 176);
        for (let i = 0; i < 9; i++) dim(g, 0.035 + i * 0.012, w * 0.14 + i * w * 0.1, -192, w, 176);
        glow(g, 0.14, -w * 0.86, -192, w * 0.34, 176);
        const z = [];
        for (let i = 0; i <= 18; i++) z.push(-w - 6 + (i * (w * 2 + 12)) / 18, (i % 2 ? -166 : -48) + Math.sin((i / 18) * Math.PI) * 16);
        wire(g, 0x3a1c18, 9, ...z);
        wire(g, 0xf2dcae, 5, ...z);
        for (const y of [-70, -140]) (F(g, 0x4a2418, -w - 14, y, w * 2 + 28, 12), F(g, 0xf2c14e, -w - 14, y + 2, w * 2 + 28, 3));
        g.restore();
        oval(g, 0x3a1c18, 0, -190, w + 10, 44);
        oval(g, 0x8a5a34, 0, -193, w + 7, 41);
        oval(g, 0xe0c890, 0, -194, w - 4, 34);
        oval(g, 0xf8ecca, -18, -200, w * 0.7, 20);
        // the crack
        wire(g, 0x3a2418, 5, -w + 20, -190, -40, -200, -8, -186, 34, -198, w - 24, -192);
        wire(g, 0x7df9e9, 1.5, -60, -196, -40, -200, -8, -186, 34, -198, 60, -196);
        door(g, S, 0, { c: 0x3f6f80, fr: 0x6b3a24, w: 42, h: 74 });
        for (const x of [-84, 62]) win(g, S, x, -112, 22, 28, { fr: 0x6b3a24 });
      });
      s.over = (g, x, y, now, q) => {
        // it answers the thunder
        if (q.boom > now) {
          const u = 1 - (q.boom - now) / 0.8;
          g.strokeStyle = `rgba(125,249,233,${1 - u})`;
          g.lineWidth = 2;
          g.beginPath();
          g.ellipse(x, y - 97, 30 + u * 60, 8 + u * 18, 0, 0, TAU);
          g.stroke();
        }
      };
      s.panes = [-42, -56, 11, 14, 31, -56, 11, 14];
      return s;
    },
    /** Gloamharbour: a tavern made of a ship that came ashore the wrong way up. */
    keelover(b, isl, dmg) {
      const s = th('keelover|' + dmg, 200, 128, 7, g => {
        const S = { panes: [], smoke: [], lamps: [] },
          W = 150;
        clad(g, 'plaster', 0x6b5478, -W + 14, -84, W * 2 - 28, 84);
        ARCH.beams(g, -W + 14, -84, W * 2 - 28, 78, 0x33264a, RNG(3), 1);
        clad(g, 'stone', 0x4a4662, -W + 12, -8, W * 2 - 24, 8);
        ARCH.wallShade(g, -W + 14, -84, W * 2 - 28, 84);
        door(g, S, -16, { c: 0x8a2f3a, fr: 0x33264a, w: 40, h: 68 });
        for (const x of [-118, -78, 30, 68, 104]) win(g, S, x, -62, 22, 28, { fr: 0x33264a, glass: 0x5a5a88 });
        // the hull, keel to the sky
        g.save();
        g.beginPath();
        g.moveTo(-W - 14, -78);
        g.bezierCurveTo(-W - 10, -150, -W + 30, -206, -40, -214);
        g.lineTo(60, -214);
        g.bezierCurveTo(W - 10, -208, W + 16, -160, W + 26, -78);
        g.quadraticCurveTo(0, -64, -W - 14, -78);
        g.clip();
        clad(g, 'plank', 0x5a4252, -W - 20, -220, W * 2 + 50, 156);
        for (let i = 0; i < 5; i++) dim(g, 0.07, -W - 20, -110 + i * 8, W * 2 + 50, 50 - i * 8);
        glow(g, 0.12, -W + 10, -210, 150, 34);
        dim(g, 0.18, 90, -220, 100, 156);
        for (let i = -4; i <= 4; i++) wire(g, 0x33264a, 5, i * 34, -214, i * 40, -72);
        g.restore();
        // a stove-in patch, a lit porthole or five
        for (const x of [-96, -48, 6, 56, 104]) (oval(g, 0x241a34, x, -118, 12, 12), oval(g, 0xc9a24a, x, -118, 10, 10), oval(g, 0x5a5a88, x, -118, 7, 7), S.panes.push(x - 5, -122, 10, 9));
        wire(g, 0x241a34, 12, -W + 40, -204, 0, -218, W - 40, -206);
        wire(g, 0x8a6a78, 7, -W + 40, -205, 0, -220, W - 40, -207);
        clad(g, 'plank', 0x7a5a68, 26, -178, 50, 32);
        // the rudder still turns, and the figurehead looks at everyone's shoes
        shape(g, 0x3a2c44, [W + 14, -90, W + 40, -96, W + 34, -190, W - 2, -196]);
        shape(g, 0x7a5a68, [W + 15, -94, W + 36, -98, W + 31, -186, W + 2, -192]);
        F(g, 0x241a34, -W + 12, -88, W * 2 - 24, 7);
        F(g, 0x8a6a78, -W + 12, -88, W * 2 - 24, 2);
        hang(g, 'mug', 12, -84, 0x8a2f3a, 1);
        for (const x of [-46, 18]) (F(g, 0x241c30, x - 1, -84, 2, 12), oval(g, 0x7a1f2c, x, -62, 8, 10), oval(g, 0xff7a5a, x - 1, -63, 6, 8), oval(g, 0xffd0a0, x - 2, -65, 3, 4));
        if (dmg) for (let i = 0; i < 6 * dmg; i++) dim(g, 0.7, -130 + i * 34, -150 - ((i * 31) % 50), 18, 11);
        s_panes = S.panes.map(v => v / 2);
      });
      if (!s.panes) s.panes = s_panes;
      s.lamps = [-23, 32, 9, 32];
      s.smoke = [-52, 106];
      return s;
    },
    /** Toll: the vigil, built around the place the bell used to hang. */
    vigil(b, isl, dmg) {
      const s = big('vigil|' + dmg, { w: 128, h: 66, d: 40, roof: 'flat', rm: 'stone', mat: 'stone', c: '#c9d6c0', rc: '#9ab0a4', trim: '#7a9088', footC: 0x7a9088, top: 78, dmg,
        after(g, S, q) {
          const y = -q.H - 30;
          for (const x of [-56, -20, 20, 56]) cyl(g, x, y, 13, 66, 0xd8e4d0, 4);
          F(g, 0x7a9088, -68, y - 72, 136, 9);
          F(g, 0xe8f0e0, -68, y - 72, 136, 2);
          ball(g, 0, y - 70, 66, 48, 0xc9a23c, 'scale', 7);
          F(g, 0xf2dc8a, -2, y - 142, 4, 26);
          // an empty yoke
          wire(g, 0x4a3a1a, 5, -26, y - 60, 26, y - 60);
          wire(g, 0x7df9e9, 2, 0, y - 58, 0, y - 20);
          oval(g, 0x7df9e9, 0, y - 18, 7, 8);
          oval(g, 0xe8fffb, -1, y - 20, 3, 4);
          S.lamps.push(0, (20 - y) / 2, 0, (20 - y) / 2);
        },
      }, (g, S, q) => {
        for (const x of [q.X + 14, q.X + 54, q.X + q.W - 78, q.X + q.W - 38]) win(g, S, x, -96, 24, 62, { fr: 0x7a9088, ny: 4, round: 1, wall: 0xc9d6c0, glass: 0x4f8f98 });
        door(g, S, 0, { c: 0x2f5f5a, fr: 0xc9a23c, w: 44, h: 82 });
        icon(g, 'bell', -12, -120, 3);
      });
      return s;
    },
    /** A home on wheels. */
    van: b => THING.caravan.art({ c: b.a.c }),
    /** A slip with a hull on it, for the shipwrights. */
    yard(b, isl) {
      const L = LOOK[isl];
      return th('yard|' + isl, 118, 78, 8, g => {
        const rc = rgb(L.rc[0]);
        for (const x of [-96, 92]) post(g, x, -6, 122, 0x7a5436, 9);
        // a hull in frame under a roof
        for (let i = -4; i <= 4; i++) (wire(g, 0x5a3420, 7, i * 20, -18, i * 21 + (i > 0 ? 6 : -6), -44, i * 22, -72), wire(g, 0xb8824e, 4, i * 20, -18, i * 21 + (i > 0 ? 6 : -6), -44, i * 22, -72));
        shape(g, 0x5a3420, [-100, -74, -84, -18, 78, -18, 108, -80, 80, -58, -78, -56]);
        g.save();
        g.beginPath();
        g.moveTo(-96, -70);
        g.lineTo(-82, -22);
        g.lineTo(76, -22);
        g.lineTo(100, -72);
        g.lineTo(76, -46);
        g.lineTo(-76, -44);
        g.clip();
        clad(g, 'plank', 0xc09058, -100, -80, 210, 62);
        dim(g, 0.2, -100, -38, 210, 20);
        g.restore();
        for (const x of [-60, 0, 54]) (F(g, 0x3a2418, x - 10, -18, 20, 20), F(g, 0x7a4a2e, x - 8, -18, 16, 18));
        wire(g, 0x6b4a33, 5, -20, 0, 8, -64);
        wire(g, 0x6b4a33, 5, -6, 0, 22, -64);
        for (let i = 1; i < 6; i++) F(g, 0xa8764a, -18 + i * 5, -i * 11, 15, 3);
        shape(g, shade(rc, -0.5), [-114, -122, -94, -154, 96, -154, 114, -122]);
        g.save();
        g.beginPath();
        g.moveTo(-110, -124);
        g.lineTo(-92, -151);
        g.lineTo(93, -151);
        g.lineTo(110, -124);
        g.clip();
        clad(g, L.rm || 'shingle', rc, -112, -152, 224, 30);
        g.restore();
        F(g, 0x8a5a34, -112, -124, 224, 5);
      });
    },
  };
  let s_panes = null;

  /** How wide each landmark really is, in world units. */
  const WIDE = { weigh: 124, mill: 58, wool: 122, bigtop: 168, lamphouse: 74, furnace: 168, cider: 112, palace: 196, longhouse: 146, ledgerhall: 210, greatdrum: 138, keelover: 136, vigil: 128, yard: 118, van: 66 };

  /* ---------- laying a town out ---------- */
  /**
   * The pencil a plan is drawn with. Everything is in tiles from the middle of the town; `o` carries the island being built.
   * Ground first, then buildings, then what stands about.
   */
  function pencil(z, info, o) {
    const { id, num, town, res, at, rr } = o,
      S = info.spots,
      dir = info.dir,
      ox = town.x * 16 + 8,
      oy = town.y * 16 + 8,
      set = (x, y, t) => {
        const k = at(town.x + Math.round(x), town.y + Math.round(y));
        if (!k) return;
        z.t[k] = t;
        z.is[k] = num;
        res.add(k);
      };
    const P = {
      rr,
      rect(t, x0, y0, x1, y1) {
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, t);
      },
      oval(t, x, y, rx, ry, hole = 0) {
        for (let j = -Math.ceil(ry); j <= ry; j++)
          for (let i = -Math.ceil(rx); i <= rx; i++) {
            const d = (i / (rx + 0.3)) ** 2 + (j / (ry + 0.3)) ** 2;
            if (d <= 1 && (!hole || (i / (rx - hole + 0.3)) ** 2 + (j / (ry - hole + 0.3)) ** 2 > 1)) set(x + i, y + j, t);
          }
      },
      /** A track `w` tiles across through a list of points, bending gently. */
      way(t, w, ...p) {
        for (let i = 0; i < p.length - 2; i += 2) {
          const n = Math.ceil(hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]) * 3) || 1;
          for (let q = 0; q <= n; q++) {
            const x = lerp(p[i], p[i + 2], q / n),
              y = lerp(p[i + 1], p[i + 3], q / n),
              r = w / 2;
            for (let b = -Math.ceil(r); b <= r; b++) for (let a = -Math.ceil(r); a <= r; a++) if (hypot(a, b) <= r) set(x + a, y + b, t);
          }
        }
      },
      /** Let the sea in, from `q` tiles out, `w` to either side of the way the harbour faces. */
      harbour(q, w) {
        for (let a = q; a < q + 30; a++)
          for (let b = -w - 2; b <= w + 2; b++) {
            const x = dir[0] ? dir[0] * a : b,
              y = dir[0] ? b : dir[1] * a,
              k = at(town.x + x, town.y + y);
            if (!k || z.t[k] === T.DEEP) continue;
            const e = Math.min(w - Math.abs(b) + nz(N1, a * 5 + ox, b * 5) * 1.6, a - q + 0.6);
            if (e < 0) continue;
            z.t[k] = e < 2.2 ? T.SHAL : T.DEEP;
            z.is[k] = num;
            res.add(k);
          }
      },
      /** The pier people arrive on ends `a` tiles out; the ship lies just past it. */
      dock(a, b = 0) {
        S.dock = { x: ox + (dir[0] * (a - 2) + (dir[0] ? 0 : b)) * 16, y: oy + (dir[1] * (a - 2) + (dir[0] ? b : 0)) * 16 };
        S.ship = { x: ox + (dir[0] * (a + 4) + (dir[0] ? 0 : b)) * 16, y: oy + (dir[1] * (a + 4) + (dir[0] ? b : 0)) * 16 };
      },
      /** A building: x is its left tile, y the row in front of its door. */
      b(room, x, y, w, a = {}) {
        const n = info.blds.length,
          q = addProp(z, { k: 'bld', isl: id, i: a.i === undefined ? n : a.i, w, room, n: a.n, mark: a.mark, a, x: ox + (x + (w - 1) / 2) * 16, y: oy - 8 + y * 16, r: 0 });
        // only the ground it really stands on is closed
        const half = (WIDE[a.mark] || w * 16 - 6) / 2 + 3;
        for (let j = -3; j < 0; j++) for (let i = 0; i < w; i++) set(x + i, y + j, Math.abs(i - (w - 1) / 2) * 16 < half ? T.BLD : T.PATH);
        info.blds.push(q);
        if (room) {
          const d = addProp(z, { k: 'door', act: a.act || 'door', isl: id, b: q, id: `${id}.door${n}`, x: q.x + (a.door || 0), y: q.y + 1, r: 0 }),
            f = { x: d.x, y: d.y + 9, b: q };
          q.d = d;
          res.add(at((d.x / 16) | 0, ((d.y + 4) / 16) | 0));
          if (room === 'home') info.houses.push(f);
          S.rooms[room] = S.rooms[room] || f;
        }
        return q;
      },
      p(k, x, y, q = {}) {
        const H = THING[k] || {};
        return addProp(z, Object.assign({ k, x: ox + x * 16, y: oy + y * 16, isl: id, r: H.r === undefined ? (H.hw ? 1 : 0) : H.r, hw: H.hw, dep: H.dep, light: H.light, act: H.act, flat: H.flat }, q));
      },
      /** The same thing in several places. */
      ps(k, list, q) {
        for (const [x, y, o2] of list) P.p(k, x, y, Object.assign({}, q, o2));
      },
      lamps: (...p) => {
        for (let i = 0; i < p.length; i += 2) P.p('lamp2', p[i], p[i + 1], { v: id });
      },
      /** Bunting, or lamps, strung high between two points. */
      str(x0, y0, x1, y1, up = 58, q = {}) {
        P.p('string', x0, Math.max(y0, y1), Object.assign({ len: (x1 - x0) * 16, dy: (y1 - y0) * 16, up: up + (Math.max(y0, y1) - y0) * 16, r: 0 }, q));
      },
      tree(tt, ...p) {
        for (let i = 0; i < p.length; i += 2)
          if (z.t[at(town.x + Math.round(p[i]), town.y + Math.round(p[i + 1]))] > (tt === 'reed' ? 0 : 1)) addProp(z, { k: 'tree', tt, v: rr.i(-1, 1), c: rgb(ISLES[id].tc), x: ox + p[i] * 16, y: oy + p[i + 1] * 16, r: 5, isl: id });
      },
      /** A run of fence, hedge or anything else that repeats. */
      run(k, x0, y0, x1, y1, step, q) {
        const n = Math.round(hypot(x1 - x0, y1 - y0) / step);
        for (let i = 0; i <= n; i++) P.p(k, lerp(x0, x1, i / (n || 1)), lerp(y0, y1, i / (n || 1)), q);
      },
      /** Somebody's place of work. */
      at(job, x, y, a = 'idle', f = 0) {
        S.work[job] = { x: ox + x * 16, y: oy + y * 16, a, f };
      },
      spot(k, x, y) {
        S[k] = { x: ox + x * 16, y: oy + y * 16 };
      },
      beasts(k, x, y, n, r) {
        info.beasts.push({ k, x: ox + x * 16, y: oy + y * 16, n, r: r * 16 });
      },
    };
    return P;
  }
  function lay(z, info, o) {
    info.blds = [];
    info.beasts = [];
    info.spots.rooms = {};
    info.spots.work = {};
    PLAN[info.id].make(pencil(z, info, o), T);
  }

  const PLAN = {
    /** Cranes, stone and shouting: a straight quay with the town stacked up behind it. */
    brinehook: {
      dir: [0, 1],
      make(P, { PLAZA, DOCK, PATH, GND }) {
        P.oval(GND, 0, -1, 21, 15);
        P.rect(PATH, -16, -13, 14, -12);
        P.rect(PATH, -7, -12, -6, -4);
        P.rect(PATH, 5, -12, 6, -4);
        P.rect(PLAZA, -16, -4, 19, -2);
        P.rect(PLAZA, -9, -2, 9, 6);
        P.rect(PLAZA, -19, 3, -9, 4);
        P.rect(PLAZA, 9, 3, 18, 5);
        P.rect(PLAZA, -3, 6, 3, 12);
        P.rect(DOCK, -17, 12, 18, 15);
        P.harbour(16, 18);
        P.rect(DOCK, -1, 16, 1, 24);
        P.rect(DOCK, -12, 16, -11, 20);
        P.rect(DOCK, 11, 16, 12, 20);
        P.dock(23);
        P.b('tavern', -15, -4, 7, { n: 'The Eel & Anchor', fl: 2, c: '#d08a66', rc: '#3f5f7a', roof: 'gable', sign: 'mug', dorm: 2, lan: 1 });
        P.b('hall', -4, -4, 9, { mark: 'weigh', n: 'The Weigh House' });
        P.b('shop', 7, -4, 6, { n: 'Chandlery', c: '#8fb8b4', rc: '#8a4a3a', roof: 'gable', sign: 'coin', shopfront: 'odds', awn: '#c0563f' });
        P.b('flag', 14, -4, 5, { n: 'Harbour watch', c: '#e6dcc4', rc: '#2f7f80', roof: 'front', sign: 'anchor' });
        P.b('smith', 13, 3, 6, { n: 'Smithy', c: '#a9bccb', rc: '#5a4a4a', roof: 'gable', door: 28, forge: -1, sign: 'anvil', chim: 0.2 });
        P.b('clinic', -19, 3, 5, { n: 'The Dry Dock, surgery', c: '#f3ead6', rc: '#a83f34', roof: 'front', sign: 'leaf' });
        P.b('home', -16, 12, 5, { rc: '#8a4a3a', roof: 'gable' });
        P.b('tailor', -10, 12, 5, { n: 'Thread & Canvas', c: '#e0d2ae', rc: '#2f7f80', roof: 'gable', sign: 'shears', shopfront: 'cloth', awn: '#7a5fa0' });
        P.b('yard', 5, 12, 8, { mark: 'yard', n: 'The slipway', act: 'yard' });
        P.b('home', 15, 12, 4, { roof: 'gable', rc: '#3f5f7a' });
        P.b('home', -14, -13, 5, { roof: 'gable', c: '#a9bccb' });
        P.b('home', 8, -13, 5, { roof: 'front', c: '#d08a66' });
        P.p('bigAnchor', 0, 0);
        P.p('stall2', 5.9, -0.6, { v: 'fish', c: '#2f7f80', act: 'shop' });
        P.p('stall2', -12.4, 15.1, { v: 'fish', c: '#c0563f' });
        P.p('stall2', -7.4, 15.2, { v: 'odds', c: '#d9a02c' });
        P.p('board2', -5.8, -1.2, { act: 'board', c: 0x2f7f80 });
        P.p('anvil', 14, 4.2, { act: 'smith', r: 8 });
        P.p('dummy', 5.5, 2.6, { act: 'dummy', r: 6 });
        P.ps('crane', [[-3.4, 15.4], [14.6, 15.4]]);
        P.p('nets', -15.6, 15);
        P.p('fishrack', 9.4, 15);
        P.ps('pots', [[4.2, 15.1], [-10, 13.2], [11.9, 18.4]]);
        P.ps('barrels', [[4.2, 12.8], [-16.4, -2.4]]);
        P.ps('crates', [[-4.4, 12.9], [17.4, 14.8, { v: 1 }], [13.2, -1.6, { v: 1 }]]);
        P.ps('rope', [[-2.2, 15.1], [2.6, 15.2], [11, 15]]);
        P.ps('bollard', [[-1.3, 17.2], [1.3, 17.2], [-1.3, 20.2], [1.3, 20.2], [-1.3, 23.2], [1.3, 23.2]]);
        P.ps('rowboat', [[-15, 18.4], [-8.4, 18.8, { c: 0xc0563f }], [8.2, 18.6, { c: 0xe0c070 }], [15.4, 19]]);
        P.lamps(-8.6, -1.6, 8.6, -1.6, -3.5, 7, 3.5, 7, -5.4, 13.2, 13.4, 13.2, -8.6, 5.6, 8.6, 5.8, -13.4, 4.8);
        P.ps('bench', [[-3, -1.8], [2.4, -1.8], [-6.6, 6], [6.4, 6.3]]);
        P.ps('planter', [[-8.6, -3.6, { v: 0 }], [6.2, -3.6, { v: 2 }], [-5.4, 11.8, { v: 1 }]]);
        P.p('signpost', 4.2, 9);
        P.p('flagpole', 19.4, -3.4);
        P.p('laundry', -8.6, -10.4);
        P.ps('barrel2', [[-9.6, 2.4], [13, -13, { v: 1 }], [19, 4.6]]);
        P.p('cart', -12, 6.6, { v: 'x' });
        P.tree('palm', -11, 8, 10, 8, -18.4, -2, -4, -11, 2, -12, 18.6, 9, -19.4, 9, 19, -9, -18, -10);
        P.at('merchant', 5.9, -2, 'talk', 1);
        P.at('smith', 13.2, 4.2, 'work', 1);
        P.at('fisher', -11.4, 20.3, 'fishing', -1);
        P.at('sailor', 0.8, 19.6);
        P.at('gossip', -3, -1.4, 'sit');
        P.at('elder', -6.6, 6.4, 'sit');
        P.at('tailor', -5.6, 12.8);
        P.at('doctor', -15, 3.6);
        P.at('shipwright', 7.6, 12.9, 'work', 1);
        P.at('local', -4.6, 14.2, 'arms', 1);
        P.beasts('gull', 0, 14, 5, 7);
      },
    },
    /** A green with everything else gathered round it, and the wind doing the work. */
    thistledown: {
      dir: [1, 0],
      make(P, { PATH, GND, DOCK, SHAL, FIELD }) {
        P.oval(GND, -1, 0, 22, 16);
        P.oval(PATH, 0, 0, 10, 7, 2);
        P.way(PATH, 2.4, 9, 0, 18, 0);
        P.way(PATH, 2, 0, -6, 0, -8);
        P.way(PATH, 2, -9, -3, -12, -5, -12, -10);
        P.way(PATH, 2, 8, -4, 9, -6);
        P.way(PATH, 2, -9, 1, -19, 1);
        P.way(PATH, 2, -8, 4, -13, 8);
        P.way(PATH, 2, -4, 6, -4, 13, 5, 13);
        P.way(PATH, 2, 7, 4, 11, 9, 14, 14);
        P.way(PATH, 1.6, 12, -5, 14, -11);
        P.rect(FIELD, -21, 11, -10, 15);
        P.rect(FIELD, -21, -8, -17, -4);
        P.rect(DOCK, 17, -4, 19, 4);
        P.harbour(20, 13);
        P.rect(DOCK, 20, -1, 27, 1);
        P.rect(DOCK, 20, 4, 22, 4);
        P.rect(GND, 10, 9, 20, 13);
        P.rect(GND, 11, -15, 18, -9);
        P.rect(DOCK, 11, 13, 20, 16);
        P.dock(26);
        P.b('tavern', -15, -5, 6, { n: 'The Shorn Ram', roof: 'front', sign: 'mug', lan: 1, d: 44, rise: 28 });
        P.b('hall', -4, -8, 9, { mark: 'wool', n: 'The Wool Hall' });
        P.b('shop', 7, -6, 6, { n: 'Market', roof: 'gable', sign: 'coin', shopfront: 'bread', awn: '#7a9a4a' });
        P.b('flag', 12, -1, 5, { n: 'Hedge watch', roof: 'gable', sign: 'star', dc: '#4f7f8a' });
        P.b('smith', 9, 9, 6, { n: 'Smithy', roof: 'gable', door: -28, forge: 1, sign: 'anvil', chim: 0.8 });
        P.b('clinic', -19, 0, 5, { n: 'Herb house', roof: 'front', sign: 'leaf', ivy: 1, chim: 0.2 });
        P.b('home', -15, 8, 5, { roof: 'gable', chim: 0.2 });
        P.b('home', -7, 13, 5, { roof: 'front', chim: 0.8 });
        P.b('tailor', 2, 13, 5, { n: 'The Wool Shears', roof: 'gable', sign: 'shears', shopfront: 'cloth', awn: '#b07ad9' });
        P.b('mill', -12, -12, 4, { mark: 'mill', n: 'West mill' });
        P.b('home', 13, -11, 4, { mark: 'mill', n: 'East mill' });
        P.b('yard', 12, 15, 8, { mark: 'yard', n: 'Boat shed', act: 'yard' });
        P.p('maypole', 0, 0);
        P.p('stall2', -5.4, -3.6, { v: 'fruit', c: '#7a9a4a', act: 'shop' });
        P.p('board2', 4.4, -5, { act: 'board', c: 0xb8853c });
        P.p('anvil', 13, 10.1, { act: 'smith', r: 8 });
        P.p('dummy', 5.6, 2.6, { act: 'dummy', r: 6 });
        P.p('well', -5.6, 1.4, { act: 'well' });
        P.oval(SHAL, 12, 4, 2.4, 1);
        P.ps('fence', [[6, -16.6], [8, -16.6], [10, -16.6], [6, -11.8], [10, -11.8]]);
        P.ps('fencev', [[5, -14.2], [5, -11.8], [11, -14.2], [11, -11.8]]);
        P.p('trough', 8.6, -14.8);
        P.run('fence', -20.6, 10, -10.6, 10, 2.06);
        P.run('fence', -20.6, 16, -10.6, 16, 2.06);
        for (let y = 0; y < 5; y++) for (let x = 0; x < 11; x++) P.p('crop', -20.6 + x + (y % 2) * 0.3, 11.3 + y, { v: x < 6 ? 'wheat' : y % 2 ? 'cabbage' : 'pumpkin' });
        for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) P.p('crop', -20.9 + x, -7.7 + y, { v: 'wheat' });
        P.p('scarecrow', -15.4, 12.6);
        P.ps('hay', [[-8.6, 9.4], [-9.4, 10.4], [4.8, -9.2], [-16.4, -9]]);
        P.p('cart', -9, -9.4);
        P.p('laundry', -11.8, 4.6);
        P.p('laundry', 7.6, 15.4);
        P.ps('sacks', [[-8.4, -11.4, { v: 1 }], [17, -10.4, { v: 1 }], [6, -8, {}]]);
        P.ps('bench', [[-2.2, -5], [3.4, 5.4], [-9.4, -4.4]]);
        P.ps('planter', [[-3.6, -7.7, { v: 1 }], [3.6, -7.7, { v: 0 }]]);
        P.ps('bushes', [[-6, 6, { v: 1 }], [7.4, 1.6, { v: 3 }], [-14, 3.4, { v: 2 }], [2, 7.4, { v: 1 }], [-17, 4.6], [17, 7.4, { v: 1 }]]);
        P.lamps(-8.4, -1.4, 8.8, -1.8, -4.4, 5.2, 7.6, 6.6, 15.4, 1.8, -12, 1.8, 1.9, -7);
        P.p('signpost', 10.4, 1.9);
        P.p('flagpole', 17.6, -4.6);
        P.p('beehive', -18.4, 5.6);
        P.p('beehive', -17, 6.4);
        P.ps('rowboat', [[22, -3.4, { c: 0xe0c070 }], [21.4, 6.2]]);
        P.ps('bollard', [[21, -1.2], [24, -1.2], [21, 1.4], [24, 1.4]]);
        P.p('nets', 18, 4.4);
        P.p('barrels', 17.8, -3.2);
        P.tree('broad', -17, -13, -6, -12, 17.6, -5, 19, 9, -8.6, 16.6, 8.4, 12.6);
        P.tree('birch', 1, -13, -2, 16, -20, 5, 11, -15);
        P.at('merchant', -5.4, -5, 'talk', 1);
        P.at('smith', 12.2, 10.1, 'work', 1);
        P.at('fisher', 21.4, 4, 'fishing', 1);
        P.at('sailor', 23, 0.6);
        P.at('gossip', 3.4, 5.8, 'sit');
        P.at('elder', -2.2, -4.6, 'sit');
        P.at('local', -14, 13.4, 'work', -1);
        P.at('tailor', 5.6, 13.7);
        P.at('doctor', -16, 1);
        P.at('shipwright', 14.4, 15.8, 'work', 1);
        P.beasts('sheep', 8, -13.6, 5, 2);
        P.beasts('sheep', -13, -9, 3, 3);
        P.beasts('hen', -9, 11, 4, 2);
      },
    },
    /** One long promenade from the sea to the big top, and noise the whole way. */
    tombola: {
      dir: [1, 0],
      make(P, { TILE, GND, DOCK, PATH, SAND }) {
        P.oval(GND, -1, 1, 21, 16);
        P.oval(SAND, 15, 18, 9, 5);
        P.rect(GND, 14, -11, 21, -5);
        P.rect(PATH, -20, 1, -9, 4);
        P.rect(PATH, -15, 8, 16, 9);
        P.rect(PATH, -14, -9, -12, 1);
        P.rect(PATH, -14, -8, 14, -7);
        P.rect(TILE, -9, -4, 9, 6);
        P.rect(TILE, 9, -1, 19, 2);
        P.rect(PATH, -1, 7, 2, 14);
        P.rect(DOCK, 18, -5, 20, 6);
        P.harbour(21, 13);
        P.rect(DOCK, 21, -1, 28, 1);
        P.dock(27);
        P.b('hall', -20, 1, 11, { mark: 'bigtop', n: 'The Big Top' });
        P.b('tavern', -8, -5, 6, { n: 'The Last Laugh', roof: 'cone', sign: 'mug', rc: '#7a5fa0', c: '#f3ead6', lan: 1, rise: 34 });
        P.b('shop', 9, -5, 6, { n: 'Prizes & Provisions', roof: 'gable', rc: '#2f8f9a', sign: 'coin', shopfront: 'odds', awn: '#c0304a' });
        P.b('flag', 16, -6, 5, { n: 'Ticket office', roof: 'cone', rc: '#d9862c', sign: 'star' });
        P.b('clinic', -9, -12, 5, { n: 'First aid tent', roof: 'cone', rc: '#c0304a', c: '#ffffff', sign: 'leaf' });
        P.b('home', -17, 11, 5, { mark: 'van', c: '#7a5fa0' });
        P.b('home', -10, 13, 5, { mark: 'van', c: '#2f7f9a' });
        P.b('home', 4, 13, 5, { mark: 'van', c: '#c98a2c' });
        P.b('tailor', -4, 14, 5, { n: 'Costumes', roof: 'gable', rc: '#c0304a', sign: 'shears', shopfront: 'cloth', awn: '#2f8f9a' });
        P.b('smith', 10, 11, 6, { n: 'Props & Repairs', roof: 'gable', rc: '#d9862c', door: -28, forge: 1, sign: 'anvil', chim: 0.8 });
        P.p('wheel', 3.4, -5.2, { act: 'wheel', r: 1, hw: 30, dep: 12 });
        P.p('booth', 0, -3.4);
        P.p('stall2', 7, 8, { v: 'fruit', c: '#c0304a', act: 'shop' });
        P.p('stall2', -7, 8, { v: 'odds', c: '#2f8f9a' });
        P.p('stall2', 12.6, 4.4, { v: 'pots', c: '#d9862c', act: 'shy' });
        P.p('board2', -4.6, -2.8, { act: 'board', c: 0xc0304a });
        P.p('anvil', 14.4, 12.1, { act: 'smith', r: 8 });
        P.p('dummy', 5.4, 2.6, { act: 'dummy', r: 6 });
        P.ps('tent', [[17, 9, { c: 0x2f8f9a }], [-13.4, -10.4, { c: 0xd9862c }], [12, -9.6, { c: 0x7a5fa0 }]]);
        P.ps('balloons', [[-2.4, -3], [7.6, -2.6], [16, 3.6], [-10.6, 5]]);
        P.p('fountain', 0, 0.4, { act: 'well', v: 1 });
        P.str(-9, -2.6, 0, -2.8, 62);
        P.str(0, -2.8, 9, -2.4, 62);
        P.str(9, -2, 18, -2.4, 60);
        P.str(-9, 6.2, 0, 6.4, 62);
        P.str(0, 6.4, 9, 6.2, 62);
        P.str(9, 3, 18, 3, 60);
        P.lamps(-8.6, -2.2, 8.8, -2, -9.6, 6.4, 9.6, 6.4, 13.6, -1.6, 13.6, 2.8, -12.4, 4.6, 3, 8.6, -17.8, 4.6);
        P.p('hulk', 15.6, 18.4);
        P.p('door', 19.2, 18.6, { act: 'yard', n: 'The hulk', id: 'tombola.yard' });
        P.ps('crates', [[17.4, 5.4], [-18.4, 6, { v: 1 }]]);
        P.ps('barrels', [[-1.9, -5.4], [18.6, -4.4]]);
        P.p('cart', -2.9, 9.7, { v: 'melon' });
        P.ps('bench', [[-3.6, 4.8], [3.6, 5]]);
        P.p('campfire', -10.6, 15.4);
        P.p('laundry', -13, 14.8);
        P.ps('planter', [[-11, 0.6, { v: 0 }], [-18.6, 1.6, { v: 0 }], [9.6, -4.6, { v: 2 }]]);
        P.p('flagpole', 15.2, -5.4);
        P.p('signpost', 10.4, 3.4);
        P.ps('rowboat', [[23, -3.4, { c: 0xc0304a }], [23, 4.4, { c: 0xf2c14e }]]);
        P.ps('bollard', [[22, -1.2], [25, -1.2], [22, 1.4], [25, 1.4]]);
        P.tree('palm', -19, -4, 8.6, -11, -4.6, -9.6, 16.6, 7.4, 8, 16, -18, 14, 1.6, 11);
        P.at('merchant', 7, 6.6, 'talk', -1);
        P.at('smith', 13.6, 12.1, 'work', 1);
        P.at('fisher', 27.6, -0.6, 'fishing', 1);
        P.at('sailor', 23.4, 0.6);
        P.at('gossip', 3.6, 5.4, 'sit');
        P.at('elder', -3.6, 5.2, 'sit');
        P.at('tailor', -5, 14.8);
        P.at('doctor', -5, -10.6);
        P.at('local', -9.8, 3.4, 'drum', 1);
        P.at('shipwright', 16.4, 19.2, 'work', 1);
        P.beasts('gull', 22, 0, 4, 5);
      },
    },
    /** A town on legs. The water between the houses is only knee deep, and glows. */
    lanternfen: {
      dir: [0, 1],
      make(P, { DOCK, GND, SHAL }) {
        P.oval(SHAL, 0, 0, 23, 17);
        for (const [x, y, a, b] of [[-20, -7, 3, 2], [20, -7, 3, 2], [-7, -15, 4, 2], [7, -15, 3, 2], [-7, 9.4, 2, 1], [21, 8, 2, 3], [-22, 9, 2, 2], [5, 9.4, 2, 1]]) P.oval(GND, x, Math.round(y), a, b);
        P.rect(DOCK, -6, -6, 6, 7);
        P.rect(DOCK, -9, -4, 9, 5);
        P.rect(DOCK, -3, -9, 3, -6);
        P.rect(DOCK, -16, -5, -8, -3);
        P.rect(DOCK, 8, -5, 16, -3);
        P.rect(DOCK, -20, 4, -9, 5);
        P.rect(DOCK, 9, 4, 19, 5);
        P.rect(DOCK, -9, -12, -8, -5);
        P.rect(DOCK, 7, -12, 8, -5);
        P.rect(DOCK, -18, -12, -8, -11);
        P.rect(DOCK, 7, -12, 18, -11);
        P.rect(DOCK, -12, 13, 13, 14);
        P.rect(DOCK, -20, 13, -11, 14);
        P.harbour(19, 15);
        P.rect(DOCK, -1, 6, 1, 25);
        P.rect(DOCK, 2, 19, 11, 20);
        P.dock(24);
        P.b('tavern', -16, -5, 7, { n: 'The Low Lamp', rc: '#7a5fa0', sign: 'mug', rise: 30 });
        P.b('hall', -2, -9, 5, { mark: 'lamphouse', n: 'The Lamp House' });
        P.b('shop', 9, -5, 6, { n: 'Reed market', rc: '#3f9a90', sign: 'coin', shopfront: 'pots', awn: '#7a5fa0' });
        P.b('flag', 14, 4, 5, { n: 'Fen watch', rc: '#5f78b0', sign: 'eye' });
        P.b('clinic', -19, 4, 5, { n: 'Moss & Leech', rc: '#b05a78', sign: 'leaf' });
        P.b('home', -18, -12, 5, { rc: '#5f78b0' });
        P.b('home', 14, -12, 5, { rc: '#b05a78' });
        P.b('smith', 6, 13, 6, { n: 'Quiet smithy', rc: '#3f9a90', door: -28, forge: 1, sign: 'anvil' });
        P.b('tailor', -10, 13, 5, { n: 'Web & Weave', rc: '#7a5fa0', sign: 'shears', shopfront: 'cloth', awn: '#3f9a90' });
        P.b('home', -18, 13, 5, { rc: '#3f9a90' });
        P.b('yard', 4, 19, 8, { mark: 'yard', n: 'Punt works', act: 'yard' });
        P.ps('bigshroom', [[-20.4, -6.4, { v: 1 }], [20.4, -6.6, { v: 2 }], [-7.4, -14.6, { v: 0 }], [7, -14.4, { v: 1 }], [21.6, 8.4, { v: 0 }], [-22, 9.4, { v: 2 }]]);
        P.p('campfire', 0, 0.4);
        P.p('stall2', -5.2, -2.4, { v: 'odds', c: '#7a5fa0', act: 'shop' });
        P.p('board2', 5, -4.4, { act: 'board', c: 0x3f9a90 });
        P.p('anvil', 10.6, 14.2, { act: 'smith', r: 8 });
        P.p('dummy', 5.5, 2.6, { act: 'dummy', r: 6 });
        P.lamps(-8.8, -3.4, 8.8, -3.4, -8.6, 5.2, 8.6, 5.2, -1.6, 10, 1.6, 16, -13.6, 5.2, 18.8, 5.2, -9.4, -8, 8.4, -8, 13, 14.2, -12.6, 14.2, 1.2, 22.4);
        P.ps('lily', [[-12, 0.4], [12, 1.4, { v: 1 }], [-14, 8.4, { v: 1 }], [14, 9], [-4, 10.6], [4, 16.4], [-6, 17, { v: 1 }], [17, -1.4, { v: 1 }], [-18, 0, {}], [-10, -8.4, { v: 1 }], [9.6, -8.6], [-15, 17, {}], [16, 17, { v: 1 }], [3.4, 10.8, { v: 1 }]]);
        P.ps('floatlamp', [[-11, 2.4], [11.4, -0.8], [-16, 8.8], [16.4, 8], [-5, 16.4], [-9.4, -8], [10, -9.6], [-18.4, -2], [18.4, 0.4], [-3.6, 21], [13.4, 17.4], [-10.4, 18.4]]);
        P.ps('rowboat', [[-4.6, 18.8, { c: 0x5a7a5a }], [-13.2, 10, { c: 0x7a5fa0 }], [15.6, 11.4, { c: 0x5a7a5a }]]);
        P.ps('bench', [[-3.4, 5.8], [3.4, 5.8]]);
        P.ps('barrels', [[-8.6, -5.4], [12.6, 14]]);
        P.ps('pots', [[2.6, 7], [-2.6, -5.8]]);
        P.p('nets', 7.4, 5.4);
        P.p('fishrack', -7, 5.2);
        P.str(-6, -4, 0, -5.6, 66, { v: 'lamps', cs: ['#ffd98a', '#c9a0ff', '#8ff0d0'] });
        P.str(0, -5.6, 6, -4, 66, { v: 'lamps', cs: ['#ffd98a', '#c9a0ff', '#8ff0d0'] });
        P.p('flagpole', 19.4, 5.2);
        P.p('signpost', 1.4, 8.4);
        P.tree('reed', -5.4, 9.2, 4.2, 9.2, -21, -5, 21, -5, -5, -13, 9, -13, 20, 10, -21, 10.6);
        P.at('merchant', -5.2, -3.8, 'talk', 1);
        P.at('smith', 9.8, 14.2, 'work', 1);
        P.at('fisher', -0.8, 24.4, 'fishing', -1);
        P.at('sailor', 0.8, 20.6);
        P.at('gossip', 3.4, 6.2, 'sit');
        P.at('elder', -3.4, 6.2, 'sit');
        P.at('tailor', -5.4, 13.7);
        P.at('doctor', -14.6, 4.8);
        P.at('shipwright', 6.4, 19.8, 'work', 1);
        P.at('local', 1.6, -5.4, 'arms', -1);
      },
    },
    /** Everything here was built around the fire, including the opinions. */
    cinderquay: {
      dir: [-1, 0],
      make(P, { TILE, GND, DOCK, PATH, LAVA }) {
        P.oval(GND, 0, 1, 22, 17);
        P.rect(PATH, -18, -1, -8, 2);
        P.rect(PATH, -17, 8, 7, 10);
        P.rect(PATH, 11, -4, 18, 14);
        P.rect(TILE, -8, -6, 6, 7);
        P.rect(PATH, -8, 10, 6, 14);
        P.oval(GND, -13, 14, 8, 4);
        P.rect(LAVA, 7, -10, 9, -9);
        P.rect(LAVA, 8, -10, 9, 17);
        P.rect(TILE, 7, -4, 10, -2);
        P.rect(TILE, 7, 3, 10, 5);
        P.rect(TILE, 7, 11, 10, 13);
        P.rect(DOCK, -20, -7, -18, 10);
        P.harbour(21, 12);
        P.rect(DOCK, -25, -12, -17, -8);
        P.rect(DOCK, -28, -1, -21, 1);
        P.dock(27);
        P.b('hall', -5, -7, 11, { mark: 'furnace', n: 'The Great Furnace' });
        P.b('tavern', -15, -3, 7, { n: 'The Cold Iron', fl: 2, roof: 'gable', sign: 'mug', lan: 1 });
        P.b('shop', -15, 7, 6, { n: 'Company store', fl: 1, roof: 'gable', sign: 'coin', shopfront: 'arms', awn: '#5a5460' });
        P.b('flag', 13, -5, 5, { n: 'Gatehouse', fl: 2, roof: 'flat', teeth: 1, sign: 'anvil' });
        P.b('home', 13, 3, 5, { roof: 'flat' });
        P.b('home', 13, 11, 5, { roof: 'gable', fl: 1 });
        P.b('clinic', -6, 14, 5, { n: 'Burns ward', fl: 1, roof: 'gable', c: '#c4b8b0', sign: 'leaf' });
        P.b('tailor', 1, 14, 5, { n: 'Leathers', fl: 1, roof: 'gable', sign: 'shears', shopfront: 'cloth', awn: '#8a5a34' });
        P.b('smith', -15, 15, 6, { n: 'Smithy', fl: 1, roof: 'gable', door: -28, forge: 1, sign: 'anvil' });
        P.b('yard', -24, -9, 8, { mark: 'yard', n: 'Dry dock', act: 'yard' });
        P.p('gear', 0, 0.4);
        P.p('stall2', -5, -3.6, { v: 'arms', c: '#5a5460', act: 'shop' });
        P.p('board2', 4.6, -4.6, { act: 'board', c: 0x7a3a2a });
        P.p('anvil', -11, 16.1, { act: 'smith', r: 8 });
        P.p('dummy', 5.5, 2.6, { act: 'dummy', r: 6 });
        P.run('rails', -16, 9, 6, 9, 2);
        P.ps('orecart', [[-6, 9.1], [1, 9.1, { v: 1 }], [-13, 9.1]]);
        P.ps('slagheap', [[13, -11], [17, 17], [-10, -9]]);
        P.ps('pipes', [[-8.4, -5.6], [18, 6.4]]);
        P.ps('ingots', [[-6.4, 6.4], [6.2, 6.4], [-17, 4.4]]);
        P.lamps(-7.6, -2, 6, -1.4, -7.6, 6.4, 6, 6.8, 11.2, -1.4, 11.2, 8.2, -12, 2.6, -16.4, 2.6, -1, 11, 11.2, 14);
        P.ps('barrels', [[-9, 2.8], [17.8, -3.8]]);
        P.ps('crates', [[-17.4, -2.6], [-17.6, 6.4, { v: 1 }]]);
        P.p('cart', -8, 12.4, { v: 'coal' });
        // the south side of the square is a kitchen (js/soup.js): the benches stand back from the queue
        P.ps('bench', [[-4.4, 4], [3.6, 4]]);
        P.p('trough', -6.8, -0.6);
        P.p('laundry', 15.6, 7);
        P.p('flagpole', 11.6, -4.4);
        P.p('signpost', -9.6, -0.8);
        P.ps('bollard', [[-22, -1.2], [-25, -1.2], [-22, 1.4], [-25, 1.4]]);
        P.ps('rowboat', [[-23.4, 4.6, { c: 0x5a5460 }], [-23, -4.2, { c: 0x8a3a2a }]]);
        P.tree('char', 19, -9, -18, 13, 6, 17, -7, 17, 20, 9, 20, 0);
        P.at('merchant', -5, -5, 'talk', 1);
        P.at('smith', -11.8, 16.1, 'work', 1);
        P.at('fisher', -19.6, 9.6, 'fishing', -1);
        P.at('sailor', -23.6, 0.6);
        P.at('gossip', 3.6, 4.4, 'sit');
        P.at('elder', -4.4, 4.4, 'sit');
        P.at('local', -1.6, -5.8, 'work', 1);
        P.at('tailor', 5.4, 14.8);
        P.at('doctor', -1.6, 14.8);
        P.at('shipwright', -21.4, -8.2, 'work', 1);
      },
    },
    /** Rows of trees on a shell that moves, a little, when it dreams. */
    orchardback: {
      dir: [-1, 0],
      make(P, { PLAZA, GND, DOCK, PATH, VOID }) {
        P.oval(GND, 0, 0, 22, 17);
        P.oval(PLAZA, 0, 0, 10, 7, 2);
        P.way(PATH, 2.4, -9, 0, -18, 0);
        P.way(PATH, 2.4, 0, -6, 0, -8);
        P.way(PATH, 2, 8, -4, 10, -6, 16, -7);
        P.way(PATH, 2, -8, -4, -10, -6);
        P.way(PATH, 2, -7, 5, -11, 8, -12, 14);
        P.way(PATH, 2, 0, 6, 0, 13);
        P.way(PATH, 2, -3, 14, 5, 14);
        P.way(PATH, 2, 9, 1, 15, 1);
        P.way(PATH, 1.6, 7, 5, 13, 9, 19, 9);
        P.rect(DOCK, -20, -3, -18, 8);
        P.harbour(21, 8);
        P.oval(GND, -13, 14, 8, 4);
        P.rect(DOCK, -23, 11, -15, 15);
        P.rect(DOCK, -28, -1, -21, 1);
        P.dock(27);
        P.b('tavern', -3, -8, 7, { mark: 'cider', n: 'The Press House' });
        P.b('shop', 7, -6, 6, { n: 'Fruit & Sundries', sign: 'coin', shopfront: 'fruit', awn: '#8a3a2c', rc: '#d9773a' });
        P.b('flag', -13, -6, 5, { n: 'Shell wardens', sign: 'leaf', rc: '#6f8a4a' });
        P.b('smith', -15, 8, 6, { n: 'Smithy', door: -28, forge: 1, sign: 'anvil', rc: '#a8883a' });
        P.b('clinic', -6, 14, 5, { n: 'Honey & Bandages', sign: 'leaf', rc: '#c9622c' });
        P.b('tailor', 2, 14, 5, { n: 'Appleskin tailors', sign: 'shears', shopfront: 'cloth', awn: '#5a7a3a' });
        P.b('home', 13, 1, 5, { rc: '#a8883a' });
        P.b('home', 15, -7, 5, { rc: '#c9622c' });
        P.b('home', -14, 15, 5, { rc: '#d9773a' });
        P.b('yard', -21, 14, 7, { mark: 'yard', n: 'Boat shed', act: 'yard' });
        P.rect(VOID, -31, -13, -21, -10);
        P.p('turtle', -25.6, -9);
        P.p('grandtree', 0, 0);
        P.p('stall2', -8.2, -2.4, { v: 'fruit', c: '#8a3a2c', act: 'shop' });
        P.p('board2', 8, -3.2, { act: 'board', c: 0xd9773a });
        P.p('anvil', -11, 9.1, { act: 'smith', r: 8 });
        P.p('dummy', 5.5, 2.6, { act: 'dummy', r: 6 });
        for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) P.tree('apple', 10.4 + x * 2.9, 12 + y * 2.5 - (x === 0 ? 0 : 1.6));
        P.tree('apple', 12.4, 5.4, 15.4, 5.4, 18.4, 5.4, -18, -12, -14, -12, -10, -12, 8, -12, 12, -13);
        P.ps('ladder', [[13.8, 10.8], [-17.4, -11.6]]);
        P.ps('applecrate', [[11.8, 8.2], [14.6, 11.4], [-3.8, -7.4], [3.8, -7.4], [16.8, 7], [-15.6, -11]]);
        P.p('press', 5.6, -8.4);
        P.ps('beehive', [[18.6, -3], [20, -2.2], [18.4, -1.4], [-19, -8], [-17.6, -7.4]]);
        P.ps('barrels', [[-4.8, -8.6], [-17.4, 2.4]]);
        P.p('cart', 8.6, 7.2, { v: 'x' });
        P.lamps(-11, -1.6, 10.4, -1.6, -8.4, 5, 7.8, 5.8, -13.4, 1.8, 1.8, 8.6, -1.4, 10.4, 12, 2.4, 2, -7.2);
        P.ps('bench', [[-3.6, 5.4], [3.6, 5.4]]);
        P.ps('planter', [[-9.6, -5.8, { v: 0 }], [12.3, -5.6, { v: 1 }], [12.4, 1.4, { v: 3 }]]);
        P.p('well', -5.8, 2, { act: 'well', c: 0xd9773a });
        P.p('flagpole', -14.2, -5.4);
        P.p('signpost', -10.6, 1.9);
        P.p('laundry', 11.4, -2.6);
        P.ps('bushes', [[-11.6, 4.4, { v: 1 }], [9, 9.6, { v: 2 }], [-8.4, 10.6, { v: 3 }], [4.6, 10.4, { v: 1 }]]);
        P.ps('rowboat', [[-23.4, 4.4, { c: 0xd9773a }]]);
        P.ps('bollard', [[-22, -1.2], [-25, -1.2], [-22, 1.4], [-25, 1.4]]);
        P.at('merchant', -8.2, -3.8, 'talk', 1);
        P.at('smith', -11.8, 9.1, 'work', 1);
        P.at('fisher', -19.6, 7.6, 'fishing', -1);
        P.at('sailor', -23.6, 0.6);
        P.at('gossip', 3.6, 5.8, 'sit');
        P.at('elder', -3.6, 5.8, 'sit');
        P.at('local', 13.6, 7.6, 'work', 1);
        P.at('tailor', 6.6, 14.8);
        P.at('doctor', -1.6, 14.8);
        P.at('shipwright', -18.6, 14.9, 'work', 1);
        P.beasts('hen', 16, 3, 4, 2);
        P.beasts('sheep', 9, 9.8, 2, 2);
      },
    },
    /** An avenue laid out so that nobody can arrive without being looked at. */
    vireglass: {
      dir: [0, 1],
      make(P, { TILE, GND, DOCK, SHAL, PATH }) {
        P.oval(GND, 0, 0, 23, 16);
        P.rect(PATH, -17, -10, 17, -9);
        P.rect(PATH, -18, 6, 18, 7);
        P.rect(PATH, -10, -9, -9, 6);
        P.rect(PATH, 9, -9, 10, 6);
        P.rect(TILE, -9, -6, 9, 6);
        P.rect(TILE, -17, -2, 17, 0);
        P.rect(TILE, -2, 6, 2, 13);
        P.rect(TILE, -17, 13, 16, 15);
        P.rect(TILE, 16, 14, 25, 16);
        P.harbour(16, 15);
        P.rect(DOCK, -1, 16, 1, 24);
        P.dock(23);
        P.rect(SHAL, -1, 3, 1, 6);
        P.b('hall', -6, -7, 13, { mark: 'palace', n: 'The Palace of Glass' });
        P.b('tavern', -16, -2, 6, { n: 'The Long Reflection', roof: 'dome', rc: '#c08ad0', sign: 'mug', lan: 1 });
        P.b('shop', 11, -2, 6, { n: 'Bazaar', roof: 'dome', rc: '#8fb8d8', sign: 'coin', shopfront: 'pots', awn: '#d97aa6' });
        P.b('clinic', -18, 6, 5, { n: 'The Rest Cure', roof: 'dome', rc: '#8fb8d8', sign: 'leaf' });
        P.b('flag', 14, 6, 5, { n: 'Guard house', roof: 'dome', rc: '#c08ad0', sign: 'eye' });
        P.b('home', -17, -10, 5, { roof: 'flat', rc: '#e8a8c4' });
        P.b('home', 13, -10, 5, { roof: 'flat', rc: '#8fb8d8' });
        P.b('tailor', -9, 13, 5, { n: 'Silk & Mirrors', roof: 'dome', rc: '#d97aa6', sign: 'shears', shopfront: 'cloth', awn: '#8fb8d8' });
        P.b('home', 5, 13, 5, { roof: 'dome', rc: '#d97aa6' });
        P.b('smith', -17, 13, 6, { n: 'Glassworks', roof: 'flat', rc: '#c08ad0', door: 28, forge: -1, sign: 'anvil', chim: 0.2 });
        P.b('yard', 17, 14, 8, { mark: 'yard', n: 'Pleasure boats', act: 'yard' });
        P.p('stall2', -5.6, -3.6, { v: 'cloth', c: '#d97aa6', act: 'shop' });
        P.p('stall2', 12.4, 4.4, { v: 'fruit', c: '#8fb8d8' });
        P.p('stall2', -13, 4.4, { v: 'odds', c: '#c08ad0' });
        P.p('board2', 5.4, -4.2, { act: 'board', c: 0xd97aa6 });
        P.p('anvil', -14.6, 14.1, { act: 'smith', r: 8 });
        P.p('dummy', 5.5, 2.6, { act: 'dummy', r: 6 });
        P.ps('mirror', [[-3.4, -4.6], [3.4, -4.6], [-3.6, 8], [3.6, 8], [-3.6, 11.4], [3.6, 11.4]]);
        P.ps('urn', [[-2.6, 2.6, { v: 0 }], [2.6, 2.6, { v: 1 }], [-8.8, -6, { v: 2 }], [8.8, -6, { v: 3 }], [-2.6, 13, { v: 1 }], [2.6, 13, { v: 0 }]]);
        P.ps('shards', [[-20, 1.4, { v: 0 }], [20, 1.4, { v: 1 }], [-11, 9.6, { v: 2 }], [11, 9.6, { v: 0 }], [0, -13.6, { v: 1 }], [-9, -12.4, { v: 0 }], [9, -12.4, { v: 2 }]]);
        P.lamps(-8.8, -2.6, 8.8, -2.6, -8.8, 6, 8.8, 6, -2.8, 9.8, 2.8, 9.8, -15.8, 0.4, 16, 0.4, -4, 14.6, 4, 14.6, 12, 14.6);
        P.ps('bench', [[-6.4, 6.2], [6.4, 6.2]]);
        P.p('fountain', 0, 9.4, { act: 'well', v: 1, x0: 1 });
        P.p('flagpole', 13, 7);
        P.p('signpost', 3.2, 14.9);
        P.p('barrels', 14.6, 14.4);
        P.ps('rowboat', [[-6, 18.6, { c: 0xd97aa6 }], [7, 18.6, { c: 0x8fb8d8 }]]);
        P.ps('bollard', [[-1.3, 17.2], [1.3, 17.2], [-1.3, 20.2], [1.3, 20.2]]);
        P.tree('crystal', -10.4, 3, 10.6, 3, -20, -5, 20, -5);
        P.tree('blossom', -6.4, -11.4, 6.4, -11.4, 20, 9);
        P.at('merchant', -5.6, -5, 'talk', 1);
        P.at('smith', -13.8, 14.1, 'work', -1);
        P.at('fisher', -1, 23.4, 'fishing', -1);
        P.at('sailor', 1, 20.4);
        P.at('gossip', 6.4, 6.6, 'sit');
        P.at('elder', -6.4, 6.6, 'sit');
        P.at('tailor', -4.8, 13.8);
        P.at('doctor', -13.6, 6.8);
        P.at('local', 3.4, -3.6, 'arms', -1);
        P.at('shipwright', 19.6, 14.9, 'work', 1);
      },
    },
    /** Cabins in a ring with their backs to the wind and their faces to the tree. */
    hollowpine: {
      dir: [-1, 0],
      make(P, { PATH, GND, DOCK, ICE }) {
        P.oval(GND, 0, 0, 22, 17);
        P.oval(PATH, 0, 0, 10, 7, 2);
        P.way(PATH, 2.4, -9, 0, -18, 0);
        P.way(PATH, 2.4, 0, -6, 0, -9);
        P.way(PATH, 2, -8, -4, -10, -6);
        P.way(PATH, 2, 8, -4, 9, -6, 15, -9);
        P.way(PATH, 2, 9, 0, 16, 0);
        P.way(PATH, 2, 7, 4, 13, 7);
        P.way(PATH, 2, -7, 5, -11, 8);
        P.way(PATH, 2, 0, 6, 0, 13);
        P.way(PATH, 2, -4, 14, 5, 14, 11, 14);
        P.way(PATH, 1.6, -11, 8, -18, 13);
        P.rect(DOCK, -20, -5, -18, 6);
        P.harbour(21, 11);
        P.rect(DOCK, -23, 10, -14, 14);
        P.rect(DOCK, -28, -1, -21, 1);
        P.dock(27);
        P.b('hall', -4, -9, 9, { mark: 'longhouse', n: 'The Longhouse' });
        P.b('tavern', -13, -6, 6, { n: 'The Lit Window', roof: 'front', rc: '#5a4a6a', sign: 'mug', lan: 1 });
        P.b('shop', 7, -6, 6, { n: 'Furs & Lamp oil', roof: 'gable', rc: '#4a5f88', sign: 'coin', shopfront: 'odds', awn: '#7a2e3a' });
        P.b('home', 14, -9, 5, { roof: 'gable', rc: '#3f5478' });
        P.b('flag', 14, 0, 5, { n: 'Watch cabin', roof: 'front', rc: '#4a5f88', sign: 'star' });
        P.b('smith', 11, 7, 6, { n: 'Smithy', roof: 'gable', rc: '#3f5478', door: -28, forge: 1, sign: 'anvil', chim: 0.8 });
        P.b('home', -14, 8, 5, { roof: 'gable', rc: '#5a4a6a' });
        P.b('clinic', -7, 14, 5, { n: 'Sister Birch', roof: 'gable', rc: '#4a5f88', sign: 'leaf' });
        P.b('tailor', 3, 14, 5, { n: 'Warm things', roof: 'gable', rc: '#7a2e3a', sign: 'shears', shopfront: 'cloth', awn: '#4a5f88' });
        P.b('home', 10, 14, 5, { roof: 'front', rc: '#3f5478' });
        P.b('yard', -22, 13, 8, { mark: 'yard', n: 'Boat shed', act: 'yard' });
        P.p('lamptree', 0, 0.4, { r: 13, act: 'lamps' });
        P.p('campfire', -5.4, -1);
        P.ps('bench', [[-5.4, -3.2, { c: 0x7a5640 }], [-3.4, 5.4, { c: 0x7a5640 }], [3.4, 5.4, { c: 0x7a5640 }]]);
        P.p('stall2', 6, -2.2, { v: 'fish', c: '#7a2e3a', act: 'shop' });
        P.p('board2', 4.6, -5.6, { act: 'board', c: 0x4a5f88 });
        P.p('anvil', 15.2, 8.1, { act: 'smith', r: 8 });
        P.p('dummy', 5.5, 2.6, { act: 'dummy', r: 6 });
        P.oval(ICE, 18, -5, 3, 1.4);
        P.oval(ICE, -4, 10, 2.6, 1);
        P.ps('woodpile', [[-8.2, -6.4, { v: 1 }], [13.2, 0, { v: 1 }], [-15.4, 8.4], [5.2, -8.8, { v: 1 }]]);
        P.ps('sledge', [[-10.6, 3.8], [8.6, 9.4]]);
        P.p('snowman', 8.8, 11);
        P.p('snowman', -16.4, 4.4);
        P.lamps(-8.8, -1.8, 8.8, -1.8, -8.4, 5, 8, 5.6, -13, 1.6, -17, 1.6, 12.4, 1.4, 1.8, 9, -9.4, 9.8, 2.2, -8, 9.6, 14.8);
        P.ps('barrels', [[-17.4, -3.6], [6.4, -8]]);
        P.p('fishrack', -18.8, 5.6);
        P.p('nets', -18.8, -4.4);
        P.p('flagpole', 19.6, 0.8);
        P.p('signpost', -10.6, 1.8);
        P.ps('bollard', [[-22, -1.2], [-25, -1.2], [-22, 1.4], [-25, 1.4]]);
        P.p('rowboat', -23.4, 4.6, { c: 0x4a5f88 });
        P.p('well', -5.8, 3, { act: 'well', c: 0x4a5f88 });
        P.tree('pine', -17, -9, -15, -12, -9, -13, 7.6, -12.4, 11, -13, 19.6, -12, 20, 5, 19, 11, -9, 16.6, -18.6, 9, 0, 16.6, 16.6, 16, 6, -14.6, -6.4, -14);
        P.at('merchant', 6, -3.6, 'talk', -1);
        P.at('smith', 14.4, 8.1, 'work', 1);
        P.at('fisher', -19.6, 3.4, 'fishing', -1);
        P.at('sailor', -23.6, 0.6);
        P.at('gossip', 3.4, 5.8, 'sit');
        P.at('elder', -5.4, -2.8, 'sit');
        P.at('tailor', 7.8, 14.9);
        P.at('doctor', -2.4, 14.8);
        P.at('local', 5, -7, 'work', -1);
        P.at('shipwright', -19.4, 13.9, 'work', 1);
        P.beasts('wolfhound', -3, 7, 1, 4);
      },
    },
    /** Straight lines, clipped hedges, and a clock that is never wrong. */
    paperwick: {
      dir: [0, 1],
      make(P, { TILE, GND, DOCK, PATH }) {
        P.oval(GND, 0, 0, 24, 17);
        P.rect(TILE, -20, -2, 20, 0);
        P.rect(TILE, -9, -6, 9, 6);
        P.rect(TILE, -2, 6, 2, 16);
        P.rect(PATH, -18, -10, -10, -9);
        P.rect(PATH, 10, -10, 18, -9);
        P.rect(PATH, -10, -10, -9, -2);
        P.rect(PATH, 9, -10, 10, -2);
        P.rect(PATH, -19, 7, -2, 8);
        P.rect(PATH, 2, 7, 19, 8);
        P.rect(TILE, -19, 15, 18, 17);
        P.harbour(18, 18);
        P.rect(DOCK, -1, 18, 1, 26);
        P.rect(DOCK, -14, 18, -13, 22);
        P.rect(DOCK, 13, 18, 14, 22);
        P.dock(25);
        P.b('hall', -6, -7, 13, { mark: 'ledgerhall', n: 'The Hall of the Ledger' });
        P.b('tavern', -18, -2, 7, { n: 'The Second Draft', fl: 2, roof: 'gable', c: '#a8664e', sign: 'mug' });
        P.b('shop', 12, -2, 7, { n: 'Stationers & Outfitters', fl: 2, roof: 'gable', c: '#b8705a', sign: 'coin', shopfront: 'rolls', awn: '#26315a' });
        P.b('home', -17, -10, 5, { roof: 'hip', fl: 2 });
        P.b('home', 13, -10, 5, { roof: 'hip', fl: 2, c: '#c4b8a4' });
        P.b('clinic', -18, 7, 6, { n: 'Infirmary (form 12)', fl: 1, roof: 'hip', c: '#c4b8a4', sign: 'leaf' });
        P.b('flag', 13, 7, 6, { n: 'Customs house', fl: 1, roof: 'flat', rm: 'slate', teeth: 1, c: '#c4b8a4', sign: 'scroll', ban: 0x26315a, banI: 'scroll' });
        P.b('tailor', -10, 15, 5, { n: 'Uniforms', fl: 1, roof: 'hip', sign: 'shears', shopfront: 'cloth', awn: '#7a2236' });
        P.b('smith', -18, 15, 6, { n: 'Smithy (licensed)', fl: 1, roof: 'gable', door: -28, forge: 1, sign: 'anvil' });
        P.b('home', 5, 15, 5, { roof: 'hip', fl: 1 });
        P.b('yard', 11, 15, 8, { mark: 'yard', n: 'Navy slip', act: 'yard' });
        P.p('statue', 0, 0.2, { act: 'plaque' });
        P.p('stall2', -5.4, -3.8, { v: 'rolls', c: '#26315a', act: 'shop' });
        P.p('board2', 5.4, -4.4, { act: 'board', c: 0x26315a });
        P.p('anvil', -13.8, 16.2, { act: 'smith', r: 8 });
        P.p('dummy', 5.5, 2.6, { act: 'dummy', r: 6 });
        P.run('hedge', -8.4, 7.4, -3.6, 7.4, 2.1);
        P.run('hedge', 3.6, 7.4, 8.4, 7.4, 2.1);
        P.run('hedge', -19, 1.6, -11, 1.6, 2.1);
        P.run('hedge', 11, 1.6, 19, 1.6, 2.1);
        P.ps('topiary', [[-2.9, 8.6], [2.9, 8.6], [-2.9, 11.8], [2.9, 11.8], [-8.6, -6, { v: 1 }], [8.6, -6, { v: 1 }]]);
        P.p('fountain', -6, 9.1, { act: 'well' });
        P.p('statue', 6, 9.4, { act: 'plaque' });
        P.ps('pigeonry', [[-9.6, -11.6], [10, -11.6], [18.8, 11.4]]);
        P.ps('postbox', [[-10.6, -1.4], [3.4, 14.4], [11.4, 7.6]]);
        P.lamps(-8.8, -2.4, 8.8, -2.4, -8.8, 5.6, 8.8, 5.6, -2.8, 14, 2.8, 14, -14.6, 0.4, 15, 0.4, -11.4, 15.8, 10.2, 15.8, -14, 8.8, 11, 8.8);
        P.ps('bench', [[-6.4, 4.8, { c: 0x4a5a8a }], [6.4, 5.4, { c: 0x4a5a8a }]]);
        P.ps('flagpole', [[-3.4, 16.8], [3.4, 16.8], [12, 8.2]]);
        P.p('signpost', 10.6, 0.6);
        P.p('crates', -5, 17);
        P.p('barrels', 9.6, 17.2);
        P.ps('bollard', [[-1.3, 19.2], [1.3, 19.2], [-1.3, 22.2], [1.3, 22.2]]);
        P.p('rowboat', -9.6, 20.4, { c: 0x26315a });
        P.p('rowboat', 9.6, 20.4, { c: 0x26315a });
        P.tree('cypress', -21, -6, 21.4, -6, -21.6, 4, 21.6, 4, -21.6, 11, 21.6, 11.6, -12.6, -13.6, 11.8, -13.8);
        P.at('merchant', -5.4, -5.2, 'talk', 1);
        P.at('smith', -14.6, 16.2, 'work', 1);
        P.at('fisher', -13.4, 22.3, 'fishing', -1);
        P.at('sailor', 1, 22);
        P.at('gossip', 6.4, 5.8, 'sit');
        P.at('elder', -6.4, 5.2, 'sit');
        P.at('tailor', -5.6, 15.8);
        P.at('doctor', -13.4, 7.8);
        P.at('local', 1.8, -5.6, 'arms', -1);
        P.at('shipwright', 13.4, 15.9, 'work', 1);
        P.beasts('gull', 0, 3, 6, 6);
      },
    },
    /** Three steps up a hill, with the biggest drum in the world on the top one. */
    kettledrum: {
      dir: [1, 0],
      make(P, { PLAZA, GND, DOCK, PATH, ROCK, STEP }) {
        P.oval(GND, -1, 0, 22, 17);
        P.rect(PATH, -17, -9, 15, -8);
        P.rect(ROCK, -21, -7, 16, -6);
        P.rect(STEP, -2, -7, 2, -6);
        P.rect(STEP, -14, -7, -12, -6);
        P.rect(PLAZA, -9, -5, 9, 6);
        P.rect(PATH, -17, 0, -9, 2);
        P.rect(PATH, 9, 0, 18, 2);
        P.rect(ROCK, -20, 8, 11, 9);
        P.rect(STEP, -2, 8, 2, 9);
        P.rect(STEP, -14, 8, -12, 9);
        P.rect(PATH, -17, 14, 13, 15);
        P.rect(PATH, -2, 10, 2, 14);
        P.rect(PATH, -14, 10, -12, 14);
        P.rect(PATH, -14, -5, -12, 7);
        P.rect(PATH, 12, 2, 14, 15);
        P.rect(PATH, -2, 6, 2, 7);
        P.rect(DOCK, 18, -5, 20, 6);
        P.harbour(21, 12);
        P.rect(DOCK, 13, 13, 23, 17);
        P.rect(GND, 15, 4, 20, 10);
        P.rect(PATH, 12, 9, 20, 10);
        P.rect(DOCK, 21, -1, 28, 1);
        P.dock(27);
        P.b('hall', -4, -9, 9, { mark: 'greatdrum', n: 'The Great Drum' });
        P.b('tavern', -15, -9, 6, { n: 'The Downbeat', rc: '#b5413a', sign: 'mug', lan: 1 });
        P.b('flag', 9, -9, 5, { n: 'Storm watch', rc: '#3f6f80', sign: 'star' });
        P.b('shop', 10, 0, 6, { n: 'Skins & Strings', rc: '#c9862c', sign: 'coin', shopfront: 'odds', awn: '#b5413a' });
        P.b('clinic', -20, 0, 5, { n: 'The Quiet Room', rc: '#3f6f80', sign: 'leaf' });
        P.b('home', -20, 6, 5, { rc: '#c9862c' });
        P.b('smith', -10, 14, 6, { n: 'Cymbal smith', rc: '#b5413a', door: -28, forge: 1, sign: 'anvil' });
        P.b('home', -19, 15, 5, { rc: '#b5413a' });
        P.b('tailor', 3, 14, 5, { n: 'Festival cloth', rc: '#3f6f80', sign: 'shears', shopfront: 'cloth', awn: '#c9862c' });
        P.b('home', 15, 9, 5, { rc: '#c9862c' });
        P.b('yard', 14, 16, 8, { mark: 'yard', n: 'Boat shed', act: 'yard' });
        P.p('campfire', 0, 0.4);
        P.ps('drum', [[-3.8, -1.8], [3.8, -1.8, { v: 1 }], [-3.4, 2.8, { v: 1 }], [3.6, 2.6]]);
        P.p('stall2', -5.8, -2.3, { v: 'fruit', c: '#b5413a', act: 'shop' });
        P.p('board2', 5.6, -4, { act: 'board', c: 0x3f6f80 });
        P.p('anvil', -6, 15.1, { act: 'smith', r: 8 });
        P.p('dummy', 6.6, 2.6, { act: 'dummy', r: 6 });
        P.ps('totem', [[-3.2, -4.6], [3.4, -4.6, { v: 1 }], [-3.4, 10.2, { v: 2 }], [3.4, 10.2]]);
        P.ps('rod', [[-7.4, -10.4], [7.4, -10.4], [16.4, -8.4], [-18.4, -9.4]]);
        P.lamps(-8.8, -3, 8.8, -3, -8.8, 5.8, 8.8, 5.8, -11.4, 2.6, 12, 2.6, 16.8, 2.6, -10.6, -8, 6.2, -8, 1.8, 13.2, -11.4, 13.4);
        P.ps('bench', [[-6, 5.6], [6, 5.8]]);
        P.ps('barrels', [[16.8, -0.4], [-8.4, -9.4]]);
        P.p('crates', 17, 4.6);
        P.ps('pots', [[19.6, 4.4]]);
        P.p('nets', 19, -4.4);
        P.p('cart', 8.4, 12.2, { v: 'melon' });
        P.p('flagpole', 14.8, -8.2);
        P.p('signpost', 10.6, 2.8);
        P.str(-9, -3.4, 0, -4.6, 66, { cs: ['#b5413a', '#f2c14e', '#3f6f80'] });
        P.str(0, -4.6, 9, -3.4, 66, { cs: ['#b5413a', '#f2c14e', '#3f6f80'] });
        P.ps('rowboat', [[23.4, -3.6, { c: 0xb5413a }], [23.4, 4.6, { c: 0xc9862c }]]);
        P.ps('bollard', [[22, -1.2], [25, -1.2], [22, 1.4], [25, 1.4]]);
        P.tree('acacia', -21, -3, 20, -9, 8, 17.4, -4.6, 17, 0, -14, -12, -13, 12, -13);
        P.tree('dead', 17.4, -11.4, -20.6, 4);
        P.at('merchant', -5.8, -3.8, 'talk', 1);
        P.at('smith', -6.8, 15.1, 'work', 1);
        P.at('fisher', 27.6, -0.6, 'fishing', 1);
        P.at('sailor', 23.6, 0.6);
        P.at('gossip', 6, 6.2, 'sit');
        P.at('elder', -6, 6, 'sit');
        P.at('local', -3.8, -2.6, 'drum', 1);
        P.at('tailor', 7.6, 14.8);
        P.at('doctor', -15.8, 0.8);
        P.at('shipwright', 16.4, 16.9, 'work', 1);
        P.beasts('hen', -8, 12, 4, 2);
      },
    },
    /** No two walls agree here, which is felt to be the point. */
    gloamharbour: {
      dir: [0, 1],
      make(P, { PLAZA, GND, DOCK, DEEP, SHAL, PATH }) {
        P.oval(GND, 0, 0, 24, 17);
        P.way(PATH, 2.6, -18, -5, -9, -6, 0, -7, 6, -5, 20, -5);
        P.way(PATH, 2, -18, 3, -9, 2);
        P.way(PATH, 2, 11, 3, 18, 4);
        P.way(PATH, 2, 11, 3, 11, 12);
        P.way(PATH, 2, -16, 4, -17, 12);
        P.rect(PLAZA, -9, -5, 6, 6);
        P.rect(PLAZA, -3, 6, 3, 12);
        P.rect(SHAL, 7, -3, 9, 15);
        P.rect(DOCK, -19, 11, 27, 15);
        P.rect(DOCK, 6, 1, 10, 3);
        P.rect(DOCK, 6, -5, 10, -4);
        P.harbour(16, 20);
        P.rect(DEEP, 7, 16, 9, 18);
        P.rect(DOCK, -1, 16, 1, 24);
        P.rect(DOCK, -17, 16, -16, 21);
        P.rect(DOCK, 14, 16, 15, 21);
        P.dock(23);
        P.b('tavern', -14, 11, 9, { mark: 'keelover', n: 'The Keel Over' });
        P.b('home', -19, -5, 5, { fl: 2, roof: 'front' });
        P.b('shop', -13, -6, 6, { n: 'Nearly New', fl: 2, roof: 'gable', sign: 'coin', shopfront: 'odds', awn: '#8a2f3a' });
        P.b('flag', -6, -7, 6, { n: 'The Flag House', fl: 2, roof: 'front', sign: 'skull', c: '#5a5a80' });
        P.b('home', 1, -6, 5, { fl: 2, roof: 'gable' });
        P.b('smith', 10, -5, 6, { n: 'Cutler', fl: 1, roof: 'gable', door: 28, forge: -1, sign: 'anvil', chim: 0.2 });
        P.b('home', 17, -5, 4, { fl: 2, roof: 'front' });
        P.b('clinic', -21, 4, 5, { n: 'Stitches, cash only', fl: 1, roof: 'front', sign: 'leaf' });
        P.b('den', 13, 4, 6, { n: 'Dice & Debts', fl: 1, roof: 'front', sign: 'dice', c: '#7a4a5a' });
        P.b('tailor', 12, 11, 5, { n: 'The Second Skin', fl: 1, roof: 'gable', sign: 'shears', shopfront: 'cloth', awn: '#3a2a4a' });
        P.b('yard', 20, 14, 7, { mark: 'yard', n: 'The Breakers', act: 'yard' });
        P.p('fountain', 0, 0.2, { act: 'well', v: 2 });
        P.p('stall2', -5.4, -2.8, { v: 'odds', c: '#8a2f3a', act: 'shop' });
        P.p('stall2', 16.6, 14.6, { v: 'fish', c: '#3a2a4a' });
        P.p('posters', 4.6, -4.2, { act: 'board' });
        P.p('anvil', 12.4, -3.9, { act: 'smith', r: 8 });
        P.p('dummy', 4.8, 3.4, { act: 'dummy', r: 6 });
        P.p('still', -8, 5.6);
        P.ps('skullpole', [[-3.6, 10], [3.6, 10], [-9.6, -4.4], [12, 5]]);
        P.lamps(-8.4, -3.4, 5.6, -2.6, -8.6, 3.4, 5.6, 5.6, -3.6, 7.4, 3.6, 7.4, 11.6, 1.6, -14.4, 3.8, -4.6, 13, 4.8, 13, 10.8, 13, -18.6, 13, 18.2, 5.4, -14, -4.2);
        P.str(-9, -4, -1, -4.6, 74, { v: 'lamps', cs: ['#ff7a5a', '#ffb35a', '#c9a0ff'] });
        P.str(-1, -4.6, 6, -3.4, 74, { v: 'lamps', cs: ['#ff7a5a', '#ffb35a', '#c9a0ff'] });
        P.str(-5, 12.6, 4, 12.6, 70, { v: 'lamps', cs: ['#ff7a5a', '#ffb35a'] });
        P.ps('barrels', [[-15.4, 11.8], [5.2, 8.2], [-7, -5]]);
        P.ps('crates', [[-4.8, 14.8, { v: 1 }], [5, 14.8], [19.6, -3.4]]);
        P.ps('sacks', [[10.4, 5.4, { v: 2 }]]);
        P.ps('rope', [[-2.4, 15], [2.4, 15.2]]);
        P.p('crane', -10, 15.2);
        P.p('nets', -14.4, 15.2);
        P.ps('bench', [[-6, 5.8, { c: 0x5a4a6a }], [2.4, 5.8, { c: 0x5a4a6a }]]);
        P.p('flagpole', 0.4, -6);
        P.p('signpost', 11, 9.4);
        P.p('laundry', -11.6, -0.4);
        P.ps('bollard', [[-1.3, 17.2], [1.3, 17.2], [-1.3, 20.2], [1.3, 20.2]]);
        P.ps('rowboat', [[8, 8.6, { c: 0x5a4252 }], [-8, 18.8, { c: 0x8a2f3a }], [10.6, 19.4, { c: 0x5a5a88 }]]);
        P.tree('twist', -20, 8.4, 20.4, 8.8, -9, -11, 14, -11);
        P.tree('dead', 8.4, -9, -16.4, -11);
        P.at('merchant', -5.4, -4.2, 'talk', 1);
        P.at('smith', 13.2, -3.9, 'work', -1);
        P.at('fisher', 14.4, 21.4, 'fishing', 1);
        P.at('sailor', 1, 20.6);
        P.at('gossip', 2.4, 6.2, 'sit');
        P.at('elder', -6, 6.2, 'sit');
        P.at('tailor', 16.4, 11.8);
        P.at('doctor', -16.6, 4.8);
        P.at('local', -4.6, 12.2, 'talk', 1);
        P.at('shipwright', 22, 14.9, 'work', 1);
        P.beasts('cat', -10, 13, 2, 4);
        P.beasts('gull', 0, 16, 4, 6);
      },
    },
    /** Rings inside rings, with a silence in the middle where the bell used to be. */
    toll: {
      dir: [-1, 0],
      make(P, { TILE, GND, DOCK, SHAL, PATH }) {
        P.oval(GND, 0, 0, 23, 17);
        P.oval(PATH, 0, 0, 14, 11, 1.6);
        P.oval(TILE, 0, 0, 10, 7.6);
        P.oval(SHAL, 0, 0, 7, 5.2, 2);
        P.rect(TILE, -7, 0, 7, 0);
        P.rect(TILE, 0, -6, 0, 6);
        P.rect(TILE, -1, -11, 1, -7);
        P.rect(TILE, -20, -1, -9, 1);
        P.rect(PATH, 10, 0, 16, 1);
        P.rect(GND, 9, 11, 18, 17);
        P.rect(PATH, -1, 8, 1, 14);
        P.rect(PATH, -7, 14, 7, 15);
        P.rect(PATH, 10, 9, 17, 10);
        P.rect(PATH, -17, 9, -10, 10);
        P.rect(PATH, -17, -7, -10, -6);
        P.rect(PATH, 10, -7, 20, -6);
        P.rect(TILE, -20, -5, -18, 6);
        P.harbour(21, 11);
        P.rect(DOCK, -24, 11, -15, 15);
        P.rect(DOCK, -28, -1, -21, 1);
        P.dock(27);
        P.b('hall', -4, -11, 9, { mark: 'vigil', n: 'The Vigil' });
        P.b('tavern', -16, -7, 6, { n: 'The Unrung', roof: 'dome', rc: '#c9a23c', sign: 'mug', lan: 1 });
        P.b('shop', 10, -7, 6, { n: 'Offerings', roof: 'dome', rc: '#3f8f88', sign: 'coin', shopfront: 'odds', awn: '#c9a23c' });
        P.b('home', 17, -7, 4, { roof: 'dome', rc: '#c9a23c' });
        P.b('flag', 15, 1, 5, { n: 'Bell wardens', roof: 'flat', rc: '#3f8f88', teeth: 1, sign: 'bell' });
        P.b('smith', 11, 9, 6, { n: 'Bell founder', roof: 'flat', rc: '#c9a23c', door: -28, forge: 1, sign: 'anvil', chim: 0.8 });
        P.b('home', -16, 9, 5, { roof: 'dome', rc: '#3f8f88' });
        P.b('clinic', -7, 14, 5, { n: 'The Still Room', roof: 'dome', rc: '#3f8f88', sign: 'leaf' });
        P.b('tailor', 3, 14, 5, { n: 'Robes', roof: 'dome', rc: '#c9a23c', sign: 'shears', shopfront: 'cloth', awn: '#3f8f88' });
        P.b('home', 12, 15, 5, { roof: 'dome', rc: '#c9a23c' });
        P.b('yard', -23, 14, 8, { mark: 'yard', n: 'Boat house', act: 'yard' });
        P.ps('bellpiece', [[0, 0.4], [18.4, 6, { v: 1 }]]);
        P.p('stall2', -8.4, -3.4, { v: 'odds', c: '#c9a23c', act: 'shop' });
        P.p('board2', 8.4, -3.8, { act: 'board', c: 0x3f8f88 });
        P.p('anvil', 15.2, 10.1, { act: 'smith', r: 8 });
        P.p('dummy', 9.2, 2.8, { act: 'dummy', r: 6 });
        P.ps('obelisk', [[-12, -1.8], [-12, 2.2], [-16, -1.8], [-16, 2.2], [-2.6, -8.4], [2.6, -8.4]]);
        P.ps('candles', [[-1.6, 1.4], [1.7, 1.2], [-3.4, -10.4], [3.4, -10.4], [-9.6, 5.4]]);
        P.ps('bellrack', [[4.6, 7.8], [-4.6, 7.8]]);
        P.lamps(-8.8, -1.6, 9, -1.4, -8.4, 4.4, 8.4, 5, 1.8, 10.4, -1.8, 10.4, -19, 2, 11, 2.2, -10.4, 10.6, 9.6, 10.6);
        P.ps('bench', [[-6.6, 6.9, { c: 0xb8c8b8 }], [6.8, 6.9, { c: 0xb8c8b8 }]]);
        P.p('flagpole', 14, 2);
        P.p('signpost', -10.6, 1.9);
        P.ps('barrels', [[-9.6, -7.4], [-18.8, 5.6]]);
        P.ps('rowboat', [[-23.4, 4.6, { c: 0x3f8f88 }]]);
        P.ps('bollard', [[-22, -1.2], [-25, -1.2], [-22, 1.4], [-25, 1.4]]);
        P.tree('crystal', -19, -9, 8, -12, 19.6, 10, 9, 12.4);
        P.tree('lily', -8, -12, -10, 12.6, 0, 16.6, -20, 9);
        P.at('merchant', -8.4, -4.8, 'talk', 1);
        P.at('smith', 14.4, 10.1, 'work', 1);
        P.at('fisher', -19.6, 3.6, 'fishing', -1);
        P.at('sailor', -23.6, 0.6);
        P.at('gossip', 6.8, 7.3, 'sit');
        P.at('elder', -6.6, 7.3, 'sit');
        P.at('local', 1.4, -9.6, 'nod', -1);
        P.at('tailor', 7.8, 14.8);
        P.at('doctor', -2.4, 14.8);
        P.at('shipwright', -20.4, 14.9, 'work', 1);
      },
    },
    /** One hut, one bench. */
    hermit: {
      make(P, { GND, PATH }) {
        P.oval(GND, 0, -1, 6, 4);
        P.way(PATH, 1.6, 0, 1, -3, -1);
        P.b('hermit', -5, -1, 5, { n: "Granny Thumb's hut", roof: 'cap', rc: '#c96f3a', c: '#e0cfa8', mat: 'plaster', lk: 'lanternfen', dc: '#2f7f80' });
        P.p('bench', 2.6, 0.4);
        P.p('campfire', 3, 2.6);
        P.p('beehive', 4.6, -1.6);
        P.p('laundry', 3.6, -3);
        P.ps('crop', [[-5.4, 2, { v: 'cabbage' }], [-4.4, 2, { v: 'cabbage' }], [-3.4, 2, { v: 'cabbage' }], [-5.4, 3, { v: 'pumpkin' }], [-4.4, 3, { v: 'pumpkin' }], [-3.4, 3, { v: 'pumpkin' }]]);
        P.p('lamp2', 0.6, -1.4, { v: 'thistledown' });
        P.p('dummy', -1.6, 2.8, { act: 'dummy', r: 6 });
      },
    },
  };
  return { LOOK, PLAN, paint, lay, MARK, GH, UH };
})();
