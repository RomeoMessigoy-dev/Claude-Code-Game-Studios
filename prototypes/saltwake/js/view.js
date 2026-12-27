/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake view: the camera, the picture and the labels over it. One world unit is two art pixels.
   The picture is drawn small and scaled up by whole or half screen pixels, so the art stays crisp on any phone. */
'use strict';
R.cam = { x: 0, y: 0 };
R.fx = [];
R.decals = [];
R.kx = R.ky = R.punch = 0;
const cv = $('c'),
  cx = cv.getContext('2d', { alpha: false }),
  ov = $('ov'),
  ox = ov.getContext('2d'),
  li = mkCanvas(1, 1),
  lx = li.getContext('2d');
let VW = 400, // how much world is in view, in world units
  VH = 220;
const lightSpr = (() => {
    const c = mkCanvas(128, 128),
      g = c.getContext('2d'),
      q = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    q.addColorStop(0, 'rgba(255,255,255,1)');
    q.addColorStop(0.4, 'rgba(255,255,255,.55)');
    q.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = q;
    g.fillRect(0, 0, 128, 128);
    return c;
  })(),
  tinted = c => {
    const m = mkCanvas(128, 128),
      g = m.getContext('2d');
    g.drawImage(lightSpr, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = c;
    g.fillRect(0, 0, 128, 128);
    return m;
  },
  warmSpr = tinted('#ffd08a');

const VIEW = (() => {
  /* ---------- size and zoom ----------
     The canvas is only ever resized once per change of zoom; the change itself is animated by the browser's scaler. */
  let k = 0, // screen pixels per art pixel
    goal = 0,
    sc = 1,
    want = 190,
    dpr = 1,
    unit = 2, // css pixels per world unit
    zone = null;
  const pick = n => {
    const d = devicePixelRatio || 1,
      q = (Math.min(innerWidth, innerHeight) * d) / (n * 2);
    return d >= 2 ? Math.max(1, Math.round(q * 2) / 2) : Math.max(1, Math.round(q));
  };
  function alloc(n) {
    k = n;
    dpr = devicePixelRatio || 1;
    const w = innerWidth,
      h = innerHeight,
      W = Math.min(1500, Math.ceil((w * dpr) / k / 2) * 2),
      H = Math.min(1500, Math.ceil((h * dpr) / k / 2) * 2);
    if (cv.width !== W || cv.height !== H) {
      cv.width = W;
      cv.height = H;
    }
    VW = W / 2;
    VH = H / 2;
    const cw = (W * k) / dpr,
      ch = (H * k) / dpr;
    cv.style.width = cw + 'px';
    cv.style.height = ch + 'px';
    cv.style.left = (w - cw) / 2 + 'px';
    cv.style.top = (h - ch) / 2 + 'px';
    unit = (2 * k) / dpr;
    const d = Math.min(2, dpr),
      ow = Math.round(w * d),
      oh = Math.round(h * d);
    if (ov.width !== ow || ov.height !== oh) {
      ov.width = ow;
      ov.height = oh;
      txtC.clear();
      wipe = null;
    }
    const lw = Math.max(8, VW >> 1),
      lh = Math.max(8, VH >> 1);
    if (li.width !== lw || li.height !== lh) {
      li.width = lw;
      li.height = lh;
    }
    cx.imageSmoothingEnabled = false;
  }
  /** Start again at the current zoom, without easing: first frame, turned phone, new place. */
  function fit() {
    goal = pick(want);
    sc = 1;
    alloc(goal);
  }
  function zoomTo(n, dt) {
    if (n !== want) {
      want = n;
      goal = pick(n);
      if (goal < k) {
        // more of the world: draw it all at once, then ease the scaler down
        sc *= k / goal;
        alloc(goal);
      }
    }
    if (R.z !== zone) {
      zone = R.z;
      fit();
    }
    const to = goal > k ? goal / k : 1;
    sc = Math.abs(sc - to) < 0.004 ? to : lerp(sc, to, 1 - Math.exp(-5 * dt));
    if (sc === to && goal !== k) {
      sc = 1;
      alloc(goal);
    }
  }

  /* ---------- daylight ---------- */
  const DAY = [
    [0, 92, 106, 182],
    [5, 104, 110, 184],
    [6.5, 228, 176, 162],
    [8, 255, 249, 238],
    [9.5, 255, 255, 255], // plain daylight needs no light layer at all
    [14.5, 255, 255, 255],
    [16, 255, 251, 240],
    [18.5, 255, 192, 144],
    [20, 146, 122, 184],
    [21.5, 96, 104, 180],
    [24, 92, 106, 182],
  ];
  const mood = [1, 1, 1],
    PLAIN = [1, 1, 1];
  /** What a set piece does to the light: it comes and goes over a second or two, not at once. */
  function setMood(dt) {
    const m = (R.set && R.set.light) || PLAIN,
      u = 1 - Math.exp(-((R.set && R.set.fast) || 2.4) * dt);
    for (let q = 0; q < 3; q++) mood[q] = Math.abs(m[q] - mood[q]) < 0.004 ? m[q] : lerp(mood[q], m[q], u);
  }
  function ambientLight() {
    const kd = R.z.kind;
    if (R.z.lit) return typeof R.z.lit === 'function' ? R.z.lit() : R.z.lit;
    if (kd === 'cave') return [92, 88, 132];
    if (kd === 'reef') return [112, 170, 198];
    let h = hourOf();
    if ((R.isl && ISLES[R.isl].dusk) || (R.sail && nearestIsl(R.p.x, R.p.y).id === 'gloamharbour' && dist(R.p, WORLD.info.gloamharbour.spots.town) < 900))
      h = 18.9 + Math.sin(R.t * 0.02) * 0.4;
    let i = 0;
    while (i < DAY.length - 2 && DAY[i + 1][0] < h) i++;
    const a = DAY[i],
      b = DAY[i + 1],
      t = (h - a[0]) / (b[0] - a[0]);
    let c = [1, 2, 3].map(q => lerp(a[q], b[q], t));
    const f = { rain: 0.84, storm: 0.68, fog: 0.92, snow: 0.96, ash: 0.84 }[wxK()];
    if (f) c = c.map((v, q) => v * lerp(1, f, R.wxAmt) * (q === 2 ? 1.04 : 1));
    c = c.map((v, q) => v * mood[q]);
    if (R.still > 0) c = [c[0] * 0.76, c[1] * 0.88, c[2] * 1.05];
    return c;
  }
  /** Every lit pane of a building as one picture, to lay over its windows after dark. */
  function panesOf(s) {
    if (s.lit !== undefined) return s.lit;
    if (!s.panes || !s.panes.length) return (s.lit = null);
    const c = mkCanvas(s.c.width, s.c.height),
      g = c.getContext('2d'),
      P_ = s.panes;
    g.setTransform(2, 0, 0, 2, -s.ox * 2, -s.oy * 2);
    for (let i = 0; i < P_.length; i += 4) {
      const [x, y, w, h] = [P_[i], P_[i + 1], P_[i + 2], P_[i + 3]];
      g.fillStyle = '#ffb648';
      g.fillRect(x, y, w, h);
      g.fillStyle = '#ffd98a';
      g.fillRect(x, y + h * 0.3, w, h * 0.7);
      g.fillStyle = '#fff3c0';
      g.fillRect(x + 0.5, y + h * 0.55, Math.max(0.5, w - 1), h * 0.3);
    }
    // the window bars stay dark
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(s.c, s.ox, s.oy, s.w, s.h);
    return (s.lit = c);
  }
  /** The light a building throws after dark: its windows, what falls on the street below them, and its lamps. One picture, made once. */
  function glowOf(s) {
    if (s.glow !== undefined) return s.glow;
    const P_ = s.panes || [],
      M_ = s.lamps || [];
    if (!P_.length && !M_.length) return (s.glow = null);
    const pad = 46,
      w = Math.ceil(s.w + pad * 2),
      h = Math.ceil(s.h + pad * 2),
      c = mkCanvas(w, h),
      g = c.getContext('2d');
    g.translate(pad - s.ox, pad - s.oy);
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < P_.length; i += 4) {
      const x = P_[i] + P_[i + 2] / 2,
        y = P_[i + 1] + P_[i + 3] / 2,
        low = P_[i + 1] > -46;
      g.fillStyle = 'rgba(255,214,150,.75)';
      g.fillRect(P_[i], P_[i + 1], P_[i + 2], P_[i + 3]);
      g.globalAlpha = 0.34;
      g.drawImage(warmSpr, x - 22, y - 18, 44, 40);
      if (low) {
        g.globalAlpha = 0.3;
        g.drawImage(warmSpr, x - 26, -12, 52, 40);
      }
      g.globalAlpha = 1;
    }
    for (let i = 0; i < M_.length; i += 2) {
      g.globalAlpha = 0.85;
      g.drawImage(warmSpr, M_[i] - 34, -M_[i + 1] - 30, 68, 64);
      g.globalAlpha = 1;
    }
    return (s.glow = { c, ox: s.ox - pad, oy: s.oy - pad, w, h });
  }
  let night = 0; // how dark it is, 0..1; read by the things that light themselves
  function drawLight(g, X, Y, L, n) {
    const c = ambientLight(),
      dark = 1 - (c[0] + c[1] + c[2]) / 765;
    night = dark;
    if (dark < 0.004) return;
    const w = li.width,
      h = li.height,
      fx = w / VW,
      fy = h / VH;
    lx.globalCompositeOperation = 'source-over';
    lx.globalAlpha = 1;
    lx.fillStyle = `rgb(${c.map(v => Math.min(255, v) | 0)})`;
    lx.fillRect(0, 0, w, h);
    if (dark > 0.2) {
      lx.globalCompositeOperation = 'lighter';
      const lamp = (R.set && R.set.lamp) || 1; // on snow, half of it is plenty
      const lt = (x, y, r, a, s = warmSpr) => {
        if (x + r < X || x - r > X + VW || y + r < Y || y - r > Y + VH) return;
        lx.globalAlpha = clamp(a * dark * 1.5, 0, 1);
        lx.drawImage(s, (x - X - r) * fx, (y - Y - r) * fy, r * 2 * fx, r * 2 * fy);
      };
      for (let i = 0; i < n; i++) {
        const o = L[i];
        if (o.k === 'q') {
          const q = o.o,
            s = q.pic;
          if (q.light) lt(q.x, q.y - (q.lz || 18), q.light * (1 + Math.sin(R.t * 9 + q.x) * 0.03), 1);
          if (s && (s.panes || s.lamps) && !(q.k === 'bld' && q.picS > 1)) {
            const w_ = glowOf(s);
            if (w_) {
              lx.globalAlpha = clamp(dark * 1.7, 0, 1);
              lx.drawImage(w_.c, (q.x + w_.ox - X) * fx, (q.y + w_.oy - Y) * fy, w_.w * fx, w_.h * fy);
            }
          }
          if (q.tt === 'crystal' || q.tt === 'shroom') lt(q.x, q.y - 16, 40, 0.5, lightSpr);
        } else if (o.k === 'e') {
          const e = o.o;
          if (e.kind === 'player') {
            // a digger's lamp is a lamp, and what follows you home from the stones is a small one
            lt(e.x, e.y - 14, Math.max(gift('lantern') ? 130 : 84, e.look.hat === 'lamp' ? 122 : 0), (e.look.hat === 'lamp' ? 0.85 : 0.7) * lamp);
            if (hasAcc(e.look, 'mote')) lt(e.x + Math.cos(R.t * 1.5) * 9, e.y - 27 - e.z, 30, 0.8, lightSpr);
          }
          else if (e.kind === 'thing') e.glow > 0 && lt(e.x, e.y - 14 - e.z, e.glow, e.glowA || 0.9 * lamp);
          else if (e.kind === 'boss') lt(e.x, e.y - 18, 110, 0.75 * lamp, lightSpr);
          else if (e.cre === 'wisp' || e.cre === 'jelly' || e.type === 'puppet') lt(e.x, e.y - 12, 44, 0.9, lightSpr);
        } else if (o.k === 'me' || o.k === 'v') {
          // a soft light over the deck, and the lantern at the stern
          const v = o.o,
            q = HULL.spot(v.cls, v.dir, -1, 0);
          lt(v.x, v.y - 14, o.k === 'me' ? 120 : 90, o.k === 'me' ? 0.8 : 0.5);
          lt(v.x + q.x, v.y + q.y - 7, 46, 0.9);
        }
      }
      for (const q of R.haz) if (q.el && q.t >= 0 && q.k !== 'slash' && q.k !== 'thrust') lt(q.x, q.y - 8, q.k === 'ring' ? q.r * 1.6 + 30 : 46, 0.7, lightSpr);
      for (const q of R.fx) if (q.k === 'star' || q.k === 'flash') lt(q.x, q.y - (q.z || 0), q.r * 3, 0.8, lightSpr);
      if (R.star) lt(R.star.x, R.star.y, 90, 1, lightSpr);
      lx.globalAlpha = 1;
    }
    g.globalCompositeOperation = 'multiply';
    g.imageSmoothingEnabled = true;
    g.drawImage(li, 0, 0, VW, VH);
    g.imageSmoothingEnabled = false;
    g.globalCompositeOperation = 'source-over';
  }
  /* soft coloured edges: hurt, breath, stopped time */
  const vigs = {};
  function edge(g, c, a) {
    let v = vigs[c];
    if (!v) {
      v = vigs[c] = mkCanvas(64, 64);
      const q = v.getContext('2d'),
        r = q.createRadialGradient(32, 32, 20, 32, 32, 46);
      r.addColorStop(0, 'rgba(0,0,0,0)');
      r.addColorStop(1, '#000');
      q.fillStyle = r;
      q.fillRect(0, 0, 64, 64);
      q.globalCompositeOperation = 'source-in';
      q.fillStyle = c;
      q.fillRect(0, 0, 64, 64);
    }
    g.globalAlpha = a;
    g.imageSmoothingEnabled = true;
    g.drawImage(v, 0, 0, VW, VH);
    g.imageSmoothingEnabled = false;
    g.globalAlpha = 1;
  }

  /* ---------- people and beasts ---------- */
  const DASH = new Set(['dodge', 'charging', 'leaping', 'plunge']);
  function afterimages(g, e, X, Y, now) {
    const an = e.an,
      L = an.gh;
    if ((DASH.has(e.st) || (e.art && e.art.gho)) && R.stop <= 0) {
      if (!(now - (an.gT || -9) < 0.05)) {
        an.gT = now;
        const l = an.gh || (an.gh = []);
        l.push({ s: PUP.ghost(e, e.kind === 'player' ? '#8fe6ff' : e.el ? EL[e.el].c2 : '#c98a6a'), x: e.x, y: e.y - e.z, t: now });
        if (l.length > 5) PUP.drop(l.shift().s);
      }
    }
    if (!L) return;
    for (let i = L.length - 1; i >= 0; i--) {
      const q = L[i],
        u = (now - q.t) / 0.24;
      if (u >= 1 || u < 0) {
        PUP.drop(q.s);
        L.splice(i, 1);
        continue;
      }
      g.globalAlpha = 0.42 * (1 - u);
      PUP.put(g, q.s, q.x - X, q.y - Y);
    }
    g.globalAlpha = 1;
  }
  let flick = 0;
  let loadPic = null;
  function drawLoad(g, x, y, k) {
    if (k === 'bowl') return FEAT.bowl(g, x, y - 3);
    if (!loadPic) {
      loadPic = mkCanvas(26, 22);
      const q = loadPic.getContext('2d');
      q.translate(13, 21);
      THING._.crate(q, 0, 0, 20, 17);
    }
    g.drawImage(loadPic, Math.round((x - 6.5) * 2) / 2, Math.round((y - 9) * 2) / 2, 13, 11);
  }
  const beastOpt = e => {
    const o = e.bo || (e.bo = {});
    o.sc = e.big || 1;
    return o;
  };
  function drawEnt(g, e, X, Y, now) {
    if (e.hidden || e.gone) return;
    if (e.heave) Y += e.heave; // lifted, with whatever they are standing on
    if (e.kind === 'thing') {
      const x = e.x - X + (e.jolt > 0 ? (flick ? 1 : -1) : 0),
        y = e.y - Y - e.z;
      if (e.draw && x > -90 && y > -60 && x < VW + 90 && y < VH + 200) e.draw(g, Math.round(x * 2) / 2, Math.round(y * 2) / 2, e, now);
      g.globalAlpha = 1;
      return;
    }
    const y = e.y - Y - e.z,
      sc = e.look ? e.look.scale || 1 : 1;
    let x = e.x - X;
    if (x < -90 || y < -40 || x > VW + 90 || y > VH + 130) return;
    if (e.hangT > now && !e.dead) {
      // the next parry comes easier for as long as this ring lasts
      const u = Math.min(1, (e.hangT - now) / HANG);
      g.globalAlpha = 0.85 * Math.min(1, u * 5);
      g.lineWidth = 1.3;
      g.strokeStyle = '#ffe08a';
      g.beginPath();
      g.ellipse(x, e.y - Y, 13, 6.2, 0, -Math.PI / 2, -Math.PI / 2 + TAU * u);
      g.stroke();
      g.globalAlpha = 1;
    }
    const fl = e.flash > 0 ? 1 : e.st === 'stagger' && ((now * 9) | 0) % 2 ? 0xffe08a : e.fx.chill > 0 && e.kind !== 'player' ? 0x9fd8f0 : e.buff && e.buff.iron ? 0x8f9dbd : 0,
      s = e.cre ? BEAST.sprite(e, e.cre, fl, beastOpt(e)) : PUP.sprite(e, fl);
    if (e.jolt > 0) x += (flick ? 1 : -1) * (R.stop > 0 ? 1.5 : 0.5);
    else if (e.hld && e.chg > 0.4) x += (flick ? 0.5 : -0.5) * (e.chg > 0.9 ? 1 : 0.5); // straining to hold it back
    if (!e.cre) {
      VFX.follow(e, now);
      if (e.shadow) drawEcho(g, e, X, Y, now);
      afterimages(g, e, X, Y, now);
      VFX.drawTrail(g, e, X, Y, 0, now);
    }
    const t = e.z <= 0 && e.look && !e.dead && !e.aboard ? typeAt(R.z, e.x, e.y) : 9,
      wet = R.z.kind === 'world' && t <= 1;
    if (e.dead) g.globalAlpha = clamp((2.4 - e.t) * 1.6, 0, 1);
    else if (e.blinkT > now && e.st !== 'exec' && ((now * 16) | 0) % 2) g.globalAlpha = 0.45;
    if (e.under) {
      // below the surface: a blur with the light playing over it
      g.globalAlpha = 0.34 + Math.sin(now * 5) * 0.05;
      PUP.put(g, s, x + Math.sin(now * 7) * 0.6, y + 7);
    } else if (wet) {
      const dn = t === 0 ? 0 : 4;
      PUP.put(g, s, x, y + dn, 1, dn - 0.5);
      g.globalAlpha = 0.75;
      g.strokeStyle = '#d8f6f2';
      g.lineWidth = 0.8;
      const r = 8 + Math.sin(now * 4 + e.id) * 1.2;
      g.beginPath();
      g.ellipse(x, y, r, r * 0.36, 0, 0, TAU);
      g.stroke();
    } else if (e.sink > 0) PUP.put(g, s, x, y + e.sink, 1, e.sink); // somebody coming up out of a hatch
    else {
      // a crate in the arms is behind them when they walk away from us, and in front when they come
      const th = e.carry && e.an ? e.an.th : 0,
        away = e.carry && Math.sin(th) < -0.3;
      if (away) drawLoad(g, x + Math.cos(th) * 7, y - 13, e.carry);
      PUP.put(g, s, x, y);
      if (e.carry && !away) drawLoad(g, x + Math.cos(th) * 7, y - 10 + Math.sin(th) * 2, e.carry);
    }
    g.globalAlpha = 1;
    if (e.cl && e.cl.q && e.z > e.cl.h - 2) {
      const q = e.cl.q,
        H = THING[q.k];
      if (H.front) H.front(g, Math.round((q.x - X) * 2) / 2, Math.round((q.y - Y) * 2) / 2, q);
    }
    if (!e.cre) VFX.drawTrail(g, e, X, Y, 1, now);
    if (e.kind === 'foe' && !e.dead && e.max < 1e5 && (e.hp < e.max || e.alert)) {
      const seen = now - (e.lastHit || -99) < 5 || e.elite;
      if (seen) {
        const w = e.elite ? 36 : 22,
          bx = Math.round((x - w / 2) * 2) / 2,
          by = Math.round((y - 37 * sc) * 2) / 2,
          u = clamp(e.hp / e.max, 0, 1);
        e.hpS = e.hpS === undefined ? 1 : e.hpS > u ? Math.max(u, e.hpS - 0.012) : u;
        g.fillStyle = '#12101f';
        g.fillRect(bx - 1, by - 1, w + 2, 4);
        g.fillStyle = '#4a2430';
        g.fillRect(bx, by, w, 2);
        g.fillStyle = '#ffe9c0';
        g.fillRect(bx, by, w * e.hpS, 2);
        g.fillStyle = '#ee5a44';
        g.fillRect(bx, by, w * u, 2);
        g.fillStyle = '#ff9d7a';
        g.fillRect(bx, by, w * u, 0.5);
      }
    }
    if (e.fx.stun > 0 || e.st === 'stagger')
      for (let i = 0; i < 3; i++) {
        const a = now * 6 + i * 2.1;
        VFX.star(g, x + Math.cos(a) * 9 * sc, y - 33 * sc + Math.sin(a) * 3, 3, 5, a, 0.45, '#ffe08a');
      }
    if (e.fx.mark > 0) {
      // two cuts that do not close: everything finds them
      const a = e.fx.mark < 1.2 ? 0.35 + 0.6 * Math.abs(Math.sin(now * 13)) : 0.95,
        r = (8 + Math.sin(now * 7) * 0.7) * sc,
        c = y - 17 * sc;
      for (const s of [1, -1]) {
        VFX.lens(g, x - r * s, c - r, x + r * s, c + r, 3.6, '#43c9f0', a, 0.6);
        VFX.lens(g, x - r * s * 0.9, c - r * 0.9, x + r * s * 0.9, c + r * 0.9, 1.5, '#fff', a, 0.6);
      }
    }
    if (e.fx.brand > 0) drawBrand(g, x, y - 17 * sc, sc, e, now);
  }

  /* ---------- ships ---------- */
  const rims = new Map();
  /** The waterline of a hull on one of its headings. */
  function rimOf(cls, dir) {
    const d = HULL.heading(dir),
      k = cls + d;
    let q = rims.get(k);
    if (!q) rims.set(k, (q = HULL.waterline(cls, (d / 32) * TAU)));
    return q;
  }
  const wakes = new Map(); // where each ship has been in the last seconds
  /** The road a ship leaves on the water: two broken lines of foam that drift apart, and smooth water between them. */
  function drawWakes(g, X, Y) {
    const now = R.t,
      LAST = 3.2,
      go = (id, v, on) => {
        const S = SHIPS[v.cls];
        let q = wakes.get(id);
        if (!q) {
          if (!on) return;
          wakes.set(id, (q = []));
        }
        const c = Math.cos(v.dir),
          s = Math.sin(v.dir),
          x = v.x - c * S.len * 0.9,
          y = v.y - s * S.len * 0.9 * HULL.F,
          l = q[q.length - 1];
        if (on && v.v > 9 && (!l || hypot(l.x - x, l.y - y) > 7)) {
          if (l && (hypot(l.x - x, l.y - y) > 60 || Math.abs(angDiff(l.d, v.dir)) > 0.9)) q.length = 0;
          q.push({ d: v.dir, x, y, nx: -s, ny: c * HULL.F, t: now, w: Math.min(1, v.v / 60) });
        }
        while (q.length && (now - q[0].t > LAST || now < q[0].t)) q.shift();
        if (!q.length) {
          wakes.delete(id);
          return;
        }
        const side = (p, k) => {
          const a = (now - p.t) / LAST,
            b = S.wid * (0.5 + a * 1.25) * k;
          return [p.x + p.nx * b - X, p.y + p.ny * b - Y];
        };
        g.fillStyle = '#a8dfe6';
        g.strokeStyle = '#e2f4f4';
        for (let i = 1; i < q.length; i++) {
          const p = q[i - 1],
            r = q[i],
            f = (1 - (now - p.t) / LAST) * p.w,
            A = side(p, 0.86),
            B = side(r, 0.86),
            C = side(r, -0.86),
            D = side(p, -0.86);
          g.globalAlpha = 0.17 * f;
          g.beginPath();
          g.moveTo(A[0], A[1]);
          g.lineTo(B[0], B[1]);
          g.lineTo(C[0], C[1]);
          g.lineTo(D[0], D[1]);
          g.fill();
          const n = Math.round(p.t * 40);
          for (const k of [1, -1]) {
            if ((n + (k > 0 ? 0 : 2)) % 5 === 0) continue;
            const a = side(p, k),
              b = side(r, k);
            g.globalAlpha = 0.62 * f;
            g.lineWidth = 0.7 + f;
            g.beginPath();
            g.moveTo(a[0], a[1]);
            g.lineTo(b[0], b[1]);
            g.stroke();
          }
          if (n % 3 === 0) {
            const m = side(p, Math.sin(n) * 0.6);
            g.globalAlpha = 0.5 * f;
            g.lineWidth = 1;
            g.beginPath();
            g.moveTo(m[0] - 2, m[1]);
            g.lineTo(m[0] + 2, m[1]);
            g.stroke();
          }
        }
        g.globalAlpha = 1;
      };
    if (R.sail || wakes.has('me')) go('me', G.ship, R.sail && !R.sinkMe);
    for (const v of G.fleet)
      if (Math.abs(v.x - X - VW / 2) < VW && Math.abs(v.y - Y - VH / 2) < VH) go(v.id, v, !v.sinking && !v.gone);
      else wakes.delete(v.id);
  }
  /** Dark water under the hull, the lap of the sea along it, and the wave she throws up when she runs. */
  function drawFoam(g, cls, dir, x, y, v, ph) {
    const P = rimOf(cls, dir),
      n = P.length,
      S = SHIPS[cls],
      go = clamp(v / 62, 0, 1.2),
      now = R.t;
    g.fillStyle = 'rgba(10,30,52,.34)';
    g.beginPath();
    for (const p of P) g.lineTo(x + p.x * 1.05 + 1.5, y + p.y * 1.05 + 4);
    g.fill();
    g.strokeStyle = '#d8f1f0';
    g.lineCap = 'round';
    g.lineWidth = 1;
    for (let i = 0; i < n - 1; i++) {
      const w = Math.sin(now * 2.2 + i * 1.7 + ph);
      if (w < 0.1 - go * 0.7) continue;
      const a = P[i],
        b = P[i + 1],
        q = 1.045 + 0.025 * w;
      g.globalAlpha = 0.3 + 0.34 * Math.min(1, go) + 0.12 * w;
      g.beginPath();
      g.moveTo(x + a.x * q, y + a.y * q + 1);
      g.lineTo(x + b.x * q, y + b.y * q + 1);
      g.stroke();
    }
    if (go > 0.1) {
      const c = Math.cos(dir),
        s = Math.sin(dir),
        wash = (u, side, out) => {
          const b = S.wid * HULL.beam(clamp(u, -1, 1)) * 0.8 + out,
            a = u * S.len;
          return [x + a * c - side * b * s, y + (a * s + side * b * c) * HULL.F];
        };
      for (const side of [1, -1])
        for (const [reach, thick, fade] of [[0.34, 2.2, 0.8], [0.2, 1.4, 0.5]]) {
          let last = wash(0.9, side, 0);
          for (let i = 1; i <= 9; i++) {
            const t = i / 9,
              u = 0.9 - t * (1.5 + go * 0.7),
              q = wash(u, side, t * S.len * reach * go + Math.sin(now * 5 + t * 9 + ph) * 0.7);
            g.globalAlpha = fade * go * Math.pow(1 - t, 1.2);
            g.lineWidth = lerp(thick, 0.6, t);
            g.beginPath();
            g.moveTo(last[0], last[1]);
            g.lineTo(q[0], q[1]);
            g.stroke();
            last = q;
          }
        }
    }
    g.globalAlpha = 1;
  }
  /** A ship on the water. o: fill (sails 0 to 2), dmg, sink, v (speed), ph (its own rhythm), crew (from crewOf), split (sails above the crew). */
  function drawShip(g, look, dir, x, y, o = {}) {
    const fill = o.fill === undefined ? 2 : o.fill,
      s = HULL.sprite(look, dir, fill, o.dmg | 0, !!o.crew),
      ph = o.ph || 0,
      wx = seaWx(),
      bob = Math.sin(R.t * 1.7 + ph) * (1 + wx * 3),
      top = HULL.truck(look.cls, dir),
      f = HULL.pennant(look, Math.floor(R.t * 9 + ph * 3) % HULL.WAVES, Math.cos(G.wind) < 0);
    if (!o.sink) drawFoam(g, look.cls, dir, x, y, o.v || 0, ph);
    g.save();
    if (o.sink) {
      // down by the bow, or by the stern
      const S = SHIPS[look.cls],
        u = o.sink * o.sink * (3 - 2 * o.sink);
      g.beginPath();
      g.rect(x - 120, y - 150, 240, 154 + S.wid * 0.5);
      g.clip();
      g.translate(x, y + u * (S.mast + S.hgt + 16) + bob);
      g.rotate((Math.cos(dir) < 0 ? -1 : 1) * Math.min(1, o.sink * 1.6) * 0.42);
    } else {
      g.translate(Math.round(x * 2) / 2, Math.round((y + bob) * 2) / 2);
      g.rotate(Math.sin(R.t * 1.3 + ph) * 0.012 * (1 + wx * 4));
    }
    g.drawImage(s.c, s.ox, s.oy, s.w, s.h);
    if (o.crew) {
      for (const q of o.crew) PUP.put(g, q.s, q.x, q.y, 0.5);
      g.drawImage(s.top, s.ox, s.oy, s.w, s.h);
    }
    g.drawImage(f.c, top.x + f.ox, top.y + f.oy, f.w, f.h);
    g.restore();
    return bob;
  }
  const decks = new Map(); // whoever is on each deck: pictures of people, made again a few times a second
  /** The people on a deck, ready to draw. L: [{look, u, v, act, sail}], u and v as shares of the ship. */
  function crewOf(id, cls, dir, L, every) {
    let D = decks.get(id);
    if (!D) decks.set(id, (D = { L: [] }));
    D.seen = R.t;
    const out = L.map((q, i) => {
      const e = D.L[i] || (D.L[i] = { s: PUP.mkSlot(), t: -9 }),
        p = HULL.spot(cls, dir, q.u, q.v);
      // fewer pictures a second on a phone that is struggling
      if (R.t - e.t > (R.lean ? every * 2 : every) || R.t < e.t) {
        e.t = R.t + (i * every) / L.length / 3;
        const a = dir + (q.th || 0);
        PUP.still(e.s, q.look, q.act, { k: 1, t: R.t + i * 1.3, th: PUP.ground(Math.cos(a), Math.sin(a)) });
      }
      return { s: e.s, x: p.x, y: p.y };
    });
    if (decks.size > 6) for (const [k, q] of decks) if (Math.abs(R.t - q.seen) > 6) decks.delete(k);
    return out.sort((a, b) => a.y - b.y);
  }
  // where people stand: along the ship, across it, turned, doing what, and what they do in a fight
  const POSTS = [
    [0.44, 0.34, 0, 'look', 'work'],
    [-0.2, 0.5, 1.6, 'haul', 'work'],
    [0.08, -0.5, -1.6, 'sweep', 'work'],
    [0.32, -0.42, -1.2, 'arms', 'haul'],
    [-0.34, -0.46, 2.6, 'talk', 'work'],
  ];
  /** Your own crew, at their posts, and you at the helm. */
  function myDeck() {
    const s = G.ship,
      len = SHIPS[s.cls].len,
      war = G.fleet.some(v => v.combat && !v.sinking && dist(v, s) < 420) || !!R.eel,
      L = [{ look: G.look, u: s.cls === 'skiff' ? -0.62 : -0.84, v: 0, act: 'helm' }];
    G.crew
      .filter(q => !q.away)
      .slice(0, len < 26 ? 1 : len < 36 ? 3 : 5)
      .forEach((q, i) => {
        const p = POSTS[i];
        L.push({ look: crewDef(q).look, u: p[0], v: p[1], th: p[2], act: war ? p[4] : p[3] });
      });
    return L;
  }
  const muster = new Map(); // faces, by ship
  /** Whoever sails another ship: as many as she has left. */
  function theirDeck(v) {
    let L = muster.get(v.id);
    if (!L) {
      if (muster.size > 24) muster.clear();
      const r = RNG(strHash(v.id));
      muster.set(v.id, (L = Array.from({ length: 5 }, (_, i) => {
        const k = LOOKS.anyone({}, r);
        if (v.fac === 'ledger') Object.assign(k, LEDGER, { hat: i ? 'none' : 'officer' });
        else if (v.fac === 'choir') Object.assign(k, { outfit: 'wrap', topC: '#14464a', top2: '#f0d98a', pants: '#14464a', hat: 'hood', hatC: '#14464a' });
        else if (!i) k.hat = v.fac === 'pirate' ? 'tricorn' : 'souwester';
        return k;
      })));
    }
    const len = SHIPS[v.cls].len,
      n = Math.ceil((clamp(v.crew, 0, 100) / 100) * (len < 26 ? 1 : len < 36 ? 2 : 4));
    return [{ look: L[0], u: v.cls === 'skiff' ? -0.62 : -0.84, v: 0, act: v.rest > 0 ? 'look' : 'helm' }].concat(
      POSTS.slice(0, n).map((p, i) => ({ look: L[i + 1], u: p[0], v: p[1], th: p[2], act: v.combat ? p[4] : p[3] })),
    );
  }
  /** A ship that is badly hurt burns. */
  function smoke(v) {
    const S = SHIPS[v.cls],
      a = rnd.r(-0.5, 0.4) * S.len;
    part(v.x + Math.cos(v.dir) * a, v.y + Math.sin(v.dir) * a * 0.7, S.hgt + 4, {
      c: rnd.pick(['#3a3444', '#54506a', '#2a2438']),
      k: 2,
      s: rnd.r(3, 6),
      l: rnd.r(1, 1.8),
      vz: rnd.r(14, 26),
      vx: Math.cos(G.wind) * 14,
      vy: Math.sin(G.wind) * 8,
    });
  }
  const worse = (hp, max) => (hp < max * 0.35 ? 2 : hp < max * 0.7 ? 1 : 0);
  /** How a ship is to be drawn right now. */
  const stateOf = v =>
    v === G.ship
      ? { fill: !R.sail || v.v < 5 ? 0 : v.v < 26 ? 1 : 2, dmg: worse(v.hp, myShipStat().hp), v: R.sail ? v.v : 0, ph: 0, sink: R.sinkMe }
      : {
          fill: v.rest > 0 && v.v < 8 ? 0 : v.sail > 40 && v.v > 18 ? 2 : 1,
          dmg: Math.max(worse(v.hp, v.max), v.sail < 50 ? 1 : 0),
          v: v.v,
          ph: v.ph || (v.ph = (strHash(v.id) % 628) / 100),
          sink: v.sinking,
        };
  function drawEel(g, s, i, X, Y) {
    const E = R.eel,
      r = i === 0 ? 17 : lerp(15, 4, i / 22),
      x = s.x - X,
      y = s.y - Y - (Math.sin(R.t * 3 - i * 0.5) * 5 + 4);
    g.fillStyle = '#1b1330';
    g.beginPath();
    g.arc(x, y, r + 1, 0, TAU);
    g.fill();
    g.fillStyle = E.fl > 0 ? '#fff' : i % 2 ? '#2f8f9a' : '#267a88';
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
    g.fillStyle = E.fl > 0 ? '#fff' : i % 2 ? '#49aeb4' : '#3d9aa6';
    g.beginPath();
    g.arc(x - r * 0.15, y - r * 0.25, r * 0.68, 0, TAU);
    g.fill();
    g.fillStyle = '#8fe6c9';
    g.beginPath();
    g.ellipse(x - r * 0.1, y - r * 0.55, r * 0.42, r * 0.16, 0, 0, TAU);
    g.fill();
    if (i && i % 2 === 0) {
      g.fillStyle = '#e9785a';
      g.beginPath();
      g.moveTo(x - 3, y - r + 1);
      g.lineTo(x + 1, y - r - 8);
      g.lineTo(x + 4, y - r + 1);
      g.fill();
    }
    if (i === 0) {
      const a = E.dir;
      for (const q of [-0.6, 0.6]) {
        g.fillStyle = '#ffe08a';
        g.beginPath();
        g.arc(x + Math.cos(a + q) * 10, y + Math.sin(a + q) * 9, 3, 0, TAU);
        g.fill();
        g.fillStyle = '#1b1330';
        g.fillRect(x + Math.cos(a + q) * 11, y + Math.sin(a + q) * 10 - 1, 1.5, 3);
      }
    }
  }

  /* ---------- weather ---------- */
  function drawWeather(g, X, Y, dt) {
    const inn = R.z.kind === 'room',
      w = R.z.kind === 'world' || inn || R.wxForce ? wxK() : 'clear',
      on = w !== 'clear' && w !== 'wind',
      wrap = (v, n) => ((v % n) + n) % n;
    R.wxAmt = lerp(R.wxAmt, on ? 1 : 0, dt * 0.8);
    if (inn) {
      // under a roof it is only something you hear, and see at the window
      if (w === 'storm' && often(0.05, dt)) later(0.5, () => Snd.play('thunder'));
      return;
    }
    const a = R.wxAmt,
      many = (G.opt.fx && !R.lean ? 1 : 0.4) * clamp((VW * VH) / 90000, 0.7, 1.8);
    if (w === 'wind' || w === 'storm') {
      g.strokeStyle = '#ffffff';
      g.lineWidth = 0.6;
      g.globalAlpha = 0.3;
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const s = 170 + hash2(i, 2) * 130,
          d = Math.cos(G.wind) >= 0 ? 1 : -1,
          x = wrap(hash2(i, 1) * 999 + d * R.t * s - X, VW + 60) - 30,
          y = wrap(hash2(i, 4) * 999 - Y, VH);
        g.moveTo(x, y);
        g.quadraticCurveTo(x + 14 * d, y - 2, x + 30 * d, y + Math.sin(R.t * 3 + i) * 2);
      }
      g.stroke();
      g.globalAlpha = 1;
    }
    if (a < 0.02) return;
    if (w === 'rain' || w === 'storm') {
      g.strokeStyle = '#c9ecf8';
      g.globalAlpha = 0.5 * a;
      g.lineWidth = 0.6;
      g.beginPath();
      const n = (w === 'storm' ? 120 : 64) * many,
        sl = w === 'storm' ? 5 : 2;
      for (let i = 0; i < n; i++) {
        const x = wrap(hash2(i, 1) * 2000 - R.t * sl * 46 - X, VW),
          y = wrap(hash2(i, 2) * 2000 + R.t * 420 - Y, VH);
        g.moveTo(x, y);
        g.lineTo(x - sl, y + 9);
      }
      g.stroke();
      // rings where the drops land
      g.lineWidth = 0.5;
      g.beginPath();
      for (let i = 0; i < 18 * many; i++) {
        const p = (R.t * 2.2 + hash2(i, 6)) % 1,
          f = Math.floor(R.t * 2.2 + hash2(i, 6)),
          x = hash2(i, f) * VW,
          y = hash2(f, i) * VH,
          r = p * 3.4;
        g.moveTo(x + r, y);
        g.ellipse(x, y, r, r * 0.5, 0, 0, TAU);
      }
      g.stroke();
      if (w === 'storm' && often(0.12, dt)) {
        flash(0.35, '#dff3ff');
        later(0.5, () => Snd.play('thunder'));
      }
    }
    if (w === 'snow' || w === 'ash') {
      g.fillStyle = w === 'snow' ? '#ffffff' : '#c9b8b0';
      g.globalAlpha = 0.85 * a;
      for (let i = 0; i < 80 * many; i++) {
        const s = 18 + hash2(i, 3) * 34,
          x = wrap(hash2(i, 1) * 2000 + Math.sin(R.t + i) * 12 - R.t * 12 - X, VW),
          y = wrap(hash2(i, 2) * 2000 + R.t * s - Y, VH),
          q = hash2(i, 5) > 0.7 ? 1.5 : hash2(i, 5) > 0.3 ? 1 : 0.5;
        g.fillRect(Math.round(x * 2) / 2, Math.round(y * 2) / 2, q, q);
      }
    }
    if (w === 'fog') {
      g.imageSmoothingEnabled = true;
      for (let i = 0; i < 9; i++) {
        const x = wrap(hash2(i, 1) * 1500 + R.t * (6 + i) - X * 0.8, VW + 300) - 150,
          y = wrap(hash2(i, 2) * 900 - Y * 0.8, VH + 120) - 60;
        g.globalAlpha = 0.18 * a;
        g.drawImage(lightSpr, x - 150, y - 60, 300, 120);
      }
      g.imageSmoothingEnabled = false;
    }
    if (w === 'heat') {
      g.globalAlpha = 0.1 * a;
      g.fillStyle = '#ffb25e';
      g.fillRect(0, 0, VW, VH);
    }
    g.globalAlpha = 1;
  }

  /* ---------- the picture ---------- */
  const L = []; // everything that stands on the ground, sorted by how near it is
  let n = 0;
  const put = (y, kd, o, i = 0) => {
    const q = L[n] || (L[n] = { y: 0, k: '', o: null, i: 0 });
    n++;
    q.y = y;
    q.k = kd;
    q.o = o;
    q.i = i;
  };
  const seesHidden = (q, p, r) => (hasRole('Lookout') && dist(q, p) < r) || (G.flame > G.time && dist(q, p) < 320);
  /** The picture of a prop, remembered on the prop until something about it changes. */
  function propPic(q) {
    const st = q.k === 'bld' ? dmgOf(q) : q.k === 'chest' ? (G.done[q.id] ? 1 : 0) : q.open ? 1 : 0;
    if (!q.pic || q.picS !== st || q.pic.old) {
      q.pic = propSprite(q);
      q.picS = st;
    }
    q.pic.seen = PICS.now;
    return q.pic;
  }
  /* what stands around the view and has no picture yet, nearest last */
  let todo = [];
  const looked = { z: null, x: 0, y: 0, n: 0 };
  /** Draw the pictures of things that may soon come into view, one after another, until the time is up. Returns false when all are done. */
  function ahead(until) {
    const z = R.z,
      dusk = night > 0.04;
    if (looked.z !== z || looked.n !== dusk || Math.abs(R.vx - looked.x) + Math.abs(R.vy - looked.y) > 48) {
      looked.z = z;
      looked.x = R.vx;
      looked.y = R.vy;
      looked.n = dusk;
      todo = [];
      const mx = R.vx + VW / 2,
        my = R.vy + VH / 2;
      propsIn(z, R.vx - 360, R.vy - 240, R.vx + VW + 360, R.vy + VH + 420, q => {
        if (q.k === 'door' || q.k === 'string' || q.gone || q.hidden || (q.act === 'dig' && G.done[q.id]) || ALOFT.gone(q)) return;
        if (!q.pic || q.pic.old || (dusk && q.k === 'bld' && q.pic.glow === undefined)) todo.push([Math.max(Math.abs(q.x - mx) - VW / 2, Math.abs(q.y - my) - VH / 2), q]);
      });
      todo.sort((a, b) => b[0] - a[0]);
    }
    // the next headings of the ships in sight
    if (z === WORLD) {
      const near = v => Math.abs(v.x - R.vx - VW / 2) < VW / 2 + 160 && Math.abs(v.y - R.vy - VH / 2) < VH / 2 + 160,
        s = G.ship;
      if (near(s)) {
        const q = stateOf(s);
        if (!q.sink && HULL.ahead(myLook(), s.dir, q.fill, q.dmg, R.sail, until)) return true;
      }
      for (const v of G.fleet)
        if (!v.gone && !v.sinking && near(v)) {
          const q = stateOf(v);
          if (HULL.ahead(vLook(v), v.dir, q.fill, q.dmg, true, until)) return true;
        }
    }
    while (todo.length) {
      const q = todo.pop()[1],
        s = propPic(q);
      if (dusk && q.k === 'bld') {
        glowOf(s);
        panesOf(s);
      }
      if (performance.now() >= until) return true;
    }
    return false;
  }
  /** Is there anything painted at this point of a sprite (world units from its foot)? Read once, at a quarter of the size. */
  function covers(s, x, y) {
    const i = Math.floor((x - s.ox) / 4),
      j = Math.floor((y - s.oy) / 4),
      w = Math.ceil(s.w / 4),
      h = Math.ceil(s.h / 4);
    if (i < 0 || j < 0 || i >= w || j >= h) return false;
    if (!s.mask) {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const g = c.getContext('2d', { willReadFrequently: true });
      g.drawImage(s.c, 0, 0, w, h);
      const d = g.getImageData(0, 0, w, h).data;
      s.mask = new Uint8Array(w * h);
      for (let k = 0; k < s.mask.length; k++) s.mask[k] = d[k * 4 + 3] > 120 ? 1 : 0;
    }
    return s.mask[j * w + i] === 1;
  }
  function drawProp(g, q, X, Y, p, dt) {
    const s = propPic(q),
      H_ = THING[q.k] || NONE,
      bob = H_.bob ? Math.round(Math.sin(R.t * 1.5 + q.x * 0.21 + q.y * 0.13) * H_.bob * 2) / 2 : 0,
      x = Math.round((q.x - X + (q.jolt > R.t ? Math.sin((q.jolt - R.t) * 74) * (q.jolt - R.t) * 9 : 0)) * 2) / 2,
      y = Math.round((q.y - Y) * 2) / 2 + bob,
      tall = q.k === 'bld' || q.k === 'tree' || (s.h > 52 && !H_.noShade && q.k !== 'flagpole' && q.k !== 'lamp2'),
      // (a scarecrow is no house, but it can still stand between you and the captain: that takes both head and chest)
      low = !tall && s.h > 40 && !H_.noShade && !q.flat,
      over = z => covers(s, p.x - q.x, p.y - p.z - q.y - z),
      hide = (tall || low) && !R.sail && p.y < q.y && (low ? over(10) && over(24) : over(10) || over(24));
    if (q.k === 'bld') {
      // the sun stands over the left shoulder, so a house shades the ground to its right
      const w = (q.w * 16 - 6) / 2;
      g.fillStyle = 'rgba(16,12,34,.3)';
      g.beginPath();
      g.moveTo(x - w + 2, y - 2);
      g.lineTo(x - w + 5, y + 3);
      g.lineTo(x + w + 11, y + 3);
      g.lineTo(x + w + 11, y - 34);
      g.lineTo(x + w, y - 46);
      g.lineTo(x + w - 4, y - 2);
      g.fill();
    } else if (q.k !== 'dig' && !q.flat && !H_.noShade && !H_.bob) {
      g.fillStyle = 'rgba(16,12,34,.28)';
      g.beginPath();
      g.ellipse(x + 2, y, q.hw || (q.r || 6) * 1.5, q.hw ? 6 : Math.max(4, (q.r || 0) * 0.5), 0, 0, TAU);
      g.fill();
    }
    // fade what the captain walks behind
    q.see = lerp(q.see === undefined ? 1 : q.see, hide ? 0.4 : 1, Math.min(1, dt * 9));
    if (q.see < 0.98) g.globalAlpha = q.see;
    if (q.k === 'tree' && !WILD.STIFF[q.tt]) {
      const hard = wxK() === 'storm' || wxK() === 'wind',
        w = Math.sin(R.t * (hard ? 4 : 1.4) + q.x * 0.03) * (hard ? 0.07 : 0.02);
      g.save();
      g.translate(x, y);
      g.transform(1, 0, w, 1, 0, 0);
      g.drawImage(s.c, s.ox, s.oy, s.w, s.h);
      g.restore();
    } else if (H_.sway && !q.still) {
      // stalks lean with the wind, and away from anybody pushing through them
      const dx = q.x - p.x,
        near = Math.abs(dx) < 13 && Math.abs(q.y - p.y) < 10 && !R.sail ? (1 - Math.abs(dx) / 13) * 0.3 * (dx < 0 ? -1 : 1) : 0;
      q.lean = lerp(q.lean || 0, near, Math.min(1, dt * 7));
      const w = Math.sin(R.t * (wxK() === 'storm' || wxK() === 'wind' ? 4.4 : 1.7) + q.x * 0.05 + q.y * 0.02) * 0.05 - q.lean;
      g.save();
      g.translate(x, y);
      g.transform(1, 0, w, 1, 0, 0);
      g.drawImage(s.c, s.ox, s.oy, s.w, s.h);
      g.restore();
    } else g.drawImage(s.c, x + s.ox, y + s.oy, s.w, s.h);
    if (night > 0.24 && s.panes && !(q.k === 'bld' && q.picS > 1)) {
      const c = panesOf(s);
      if (c) {
        g.globalAlpha = clamp((night - 0.24) * 4, 0, 1) * q.see;
        g.drawImage(c, x + s.ox, y + s.oy, s.w, s.h);
      }
      g.globalAlpha = q.see < 0.98 ? q.see : 1;
    }
    const top = H_.over || s.over;
    if (top) top(g, x, y, R.t, q);
    g.globalAlpha = 1;
  }
  const NONE = {};
  /** Water over the ground, `u` 0..1 deep. */
  function drawFlood(g, X, Y, u, murk = 0.5) {
    if (u <= 0.01) return;
    g.fillStyle = '#2f86a3';
    g.globalAlpha = murk * u;
    g.fillRect(0, 0, VW, VH);
    g.globalAlpha = 0.6 * u;
    g.fillStyle = '#d8f6f2';
    for (let i = 0; i < 40; i++) {
      const h = hash2(i, 5),
        x = (((h * 9000 + R.t * 26 - X) % VW) + VW) % VW,
        y = (((hash2(i, 9) * 7000 - Y) % VH) + VH) % VH;
      g.fillRect(x, y, 6 + h * 9, 0.5);
    }
    g.globalAlpha = 1;
  }
  function drawRays(g, X) {
    g.globalAlpha = 0.1;
    g.fillStyle = '#d8f6ff';
    for (let i = 0; i < 6; i++) {
      const w = VW + 140,
        x = ((((i * 97 + R.t * 9 - X * 0.4) % w) + w) % w) - 70;
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + 26, 0);
      g.lineTo(x - 50, VH);
      g.lineTo(x - 96, VH);
      g.fill();
    }
    g.globalAlpha = 1;
  }
  const waver = { s: null, t: -9 };
  /** Things met at sea: a boil in the water, a dead ship, someone on a crate, a barrel. */
  function drawSight(g, X, Y) {
    const s = R.sight,
      x = s.x - X,
      y = s.y - Y + Math.sin(R.t * 2) * 2;
    if (s.k === 'reef') {
      g.strokeStyle = '#e4f6f2';
      g.lineWidth = 1;
      for (let i = 0; i < 3; i++) {
        const u = (R.t * 0.5 + i / 3) % 1;
        g.globalAlpha = 1 - u;
        g.beginPath();
        g.ellipse(x, y, 34 * u, 24 * u, 0, 0, TAU);
        g.stroke();
      }
      g.globalAlpha = 1;
    } else if (s.k === 'derelict') drawShip(g, { cls: 'brig', hullC: '#3a3444', sailC: '#6b6474', flagS: 1, flagC: '#1b1330' }, 0.8, x, y, { dmg: 2, fill: 1 });
    else {
      const by = R.t * 1.9,
        lap = (dx, dy, w) => {
          g.globalAlpha = 0.75;
          g.fillStyle = '#d8f6f2';
          g.fillRect(x + dx - w / 2, y + dy, w, 0.5);
          g.globalAlpha = 1;
        },
        float = (k, dx, dy, i) => {
          const q = DRIFT[k]();
          putPic(g, q, Math.round((x + dx) * 2) / 2, Math.round((s.y - Y + dy + Math.sin(by + i * 1.9) * 1.6) * 2) / 2);
          lap(dx, dy + 1 - Math.sin(R.t * 2) * 2 + Math.sin(by + i * 1.9) * 0.6, q.w * 0.7);
        };
      if (s.k === 'castaway') {
        float('raft', 0, 0, 0);
        if (R.t - waver.t > 0.06 || R.t < waver.t) {
          waver.t = R.t;
          waver.s = PUP.still(waver.s, CREW.maro.look, 'cheer', { k: 1, t: R.t, th: 1.2 });
        }
        PUP.put(g, waver.s, x + 1, s.y - Y - 3 + Math.sin(by) * 1.6, 0.5);
      } else if (s.k === 'bottle') {
        float('bottle', 0, 0, 0);
        const u = (R.t * 0.7) % 1;
        if (u < 0.3) VFX.star(g, x + 2, s.y - Y - 7, 7 * Math.sin((u / 0.3) * Math.PI), 4, 0, 0.18, '#ffffff');
      } else {
        float('plank', -17, -5, 1);
        float('crate', 13, -4, 2);
        float('keg', -3, 2, 3);
        float('board', 15, 7, 4);
        float('plank', -13, 9, 5);
      }
    }
  }
  /** Things adrift, at the size of the ships around them. */
  const DRIFT = {
    plank: () => pic('drift|plank', 24, 6, 6, B => B.poly('#5f3f2a', -10, 0, 8, -4, 10, -1, -8, 3).poly('#a87a50', -10, 0, 8, -4, 9, -2.4, -9, 1.6).line('#7a5436', 0.5, -7, 0.4, 6, -2.6)),
    board: () => pic('drift|board', 18, 6, 6, B => B.poly('#6b4a33', -6, -3, 6, 1, 5, 4, -7, 0).poly('#c09468', -6, -3, 6, 1, 5.4, 2.6, -6.6, -1.4)),
    keg: () => pic('drift|keg', 18, 10, 5, B => B.disc(0, -2, 6.4, '#5a3a26', 4.6).disc(0, -2.6, 6, '#8a5f3e', 4).rect(-3.4, -6.6, 1.2, 8, '#3a3444').rect(2.2, -6.6, 1.2, 8, '#3a3444').disc(-1, -4.2, 4, '#b5835a', 1.4)),
    crate: () => pic('drift|crate', 18, 11, 5, B => B.poly('#7a5436', -6, -5, 4, -7, 6, 1, -5, 2).poly('#c09468', -6, -5, 4, -7, 1, -9.4, -8, -7.4).line('#5a3a26', 0.8, -5.6, -4.4, 5.4, 0.4).line('#a87a50', 0.8, -5, 1.4, 4, -6.4)),
    bottle: () => pic('drift|bottle', 14, 12, 4, B => B.poly('#1f5a4c', -4, 1, -2, -5, 2, -4, 1, 2).poly('#4fae94', -3.2, 0.4, -1.6, -4.4, 0.2, -4, -1, 1).poly('#1f5a4c', -1.4, -5, -0.6, -8.6, 1.8, -8, 1.4, -4.4).rect(-0.6, -10, 2.4, 2, '#c09468').poly('#f3ead6', -1.4, -0.4, -0.4, -3.4, 0.8, -3, 0, 0.4)),
    raft: () =>
      pic('drift|raft', 44, 26, 8, B => {
        for (let i = 0; i < 6; i++) B.poly('#4a3022', -18 + i * 0.6, -6 + i * 2, 16 + i * 0.6, -6 + i * 2, 17 + i * 0.6, -4 + i * 2, -17 + i * 0.6, -4 + i * 2).poly(i % 2 ? '#a87a50' : '#b98a5c', -18 + i * 0.6, -6 + i * 2, 16 + i * 0.6, -6 + i * 2, 16.4 + i * 0.6, -4.7 + i * 2, -17.6 + i * 0.6, -4.7 + i * 2);
        for (const a of [-11, 10]) B.line('#e6d3a8', 1, a, -6, a + 3, 6);
        B.line('#5a3a26', 1.4, -13, -3, -13, -24).poly('#c0304a', -12, -23, -3, -21, -5, -18.5, -2, -15.5, -12, -15);
      }),
  };
  function drawWhale(g, X, Y, dt) {
    const w = R.whale;
    w.t += dt;
    const u = w.t / 7,
      x = w.x - X,
      y = w.y - Y;
    if (u > 1) {
      R.whale = null;
      return;
    }
    const h = Math.sin(u * Math.PI) * 26;
    g.save();
    g.beginPath();
    g.rect(x - 110, y - 100, 220, 100);
    g.clip();
    for (const [r, c, d] of [
      [82, '#1b1330', 0],
      [80, '#d3dcd9', 0],
      [74, '#eef2f0', 3],
      [50, '#ffffff', 9],
    ]) {
      g.fillStyle = c;
      g.beginPath();
      g.ellipse(x - (d ? 6 : 0), y + 30 - h - d, r, r * 0.41, 0, 0, TAU);
      g.fill();
    }
    g.fillStyle = '#1b1330';
    g.fillRect(x + 50, y + 22 - h, 2.5, 2.5);
    g.restore();
    if (u > 0.3 && u < 0.6 && often(40, dt)) part(w.x + 10, w.y, h + 4, { vz: 170, vx: rnd.r(-26, 26), g: 280, c: '#e4f6f2', l: 0.9, s: 3 });
  }
  /** The instant of a great blow: the world becomes ink on paper. */
  function drawImpact(g, X, Y, dt, foc) {
    R.impact -= dt;
    if (!G.opt.flash) return;
    const fl = ((R.impact * 26) | 0) % 2,
      ink = fl ? '#fff6e6' : '#17101f',
      who = (R.impA || [R.p, R.boss]).filter(e => e && !e.gone && e.look && e.an),
      f = foc || who[1] || who[0] || R.p,
      x = f.x - X,
      y = f.y - Y - 14,
      far = Math.hypot(VW, VH);
    g.fillStyle = fl ? '#17101f' : '#fff6e6';
    g.fillRect(0, 0, VW, VH);
    g.fillStyle = ink;
    g.beginPath();
    for (let i = 0; i < 44; i++) {
      const a = (i / 44) * TAU + hash2(i, (R.impact * 40) | 0) * 0.14,
        r = 44 + hash2(i, 3) * 60,
        w = 0.012 + hash2(i, 7) * 0.05;
      g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      g.lineTo(x + Math.cos(a - w) * far, y + Math.sin(a - w) * far);
      g.lineTo(x + Math.cos(a + w) * far, y + Math.sin(a + w) * far);
    }
    g.fill();
    for (const e of who) {
      const now = e.clock !== undefined ? e.clock : R.t;
      if (e.an.t !== now && !e.cre) {
        // as they are at this very instant, not as the last picture had them
        PUP.pose(e, now);
        VFX.follow(e, now);
        e.an.fl = -1; // and the next picture is drawn anew
      }
      const s = PUP.ghost(e, ink);
      PUP.put(g, s, e.x - X, e.y - Y - e.z);
      PUP.drop(s);
      VFX.drawTrail(g, e, X, Y, 0, R.t);
      VFX.drawTrail(g, e, X, Y, 1, R.t);
    }
  }
  /** For the length of an ultimate the world steps back into the dark, and only the fighters stay lit. */
  function drawDusk(g, X, Y, now, dt) {
    const q = R.dusk;
    q.t += dt;
    const a = q.a * clamp(q.t / 0.18, 0, 1) * clamp((q.d - q.t) / 0.25, 0, 1);
    if (q.t >= q.d || (R.cine && !q.cine)) {
      R.dusk = null;
      return;
    }
    g.globalAlpha = a;
    g.fillStyle = q.c;
    g.fillRect(0, 0, VW, VH);
    g.globalAlpha = 1;
    for (const e of R.ents.filter(e => !e.hidden && !e.gone && (e === R.p || (hostile(R.p, e) && dist(e, R.p) < 260))).sort((a, b) => a.y - b.y)) drawEnt(g, e, X, Y, now);
  }
  const lead = { x: 0, y: 0 };
  function camera(dt) {
    const z = R.z,
      p = R.p,
      foc = R.focus && (R.cine || R.focus.art) ? R.focus : null,
      tall = innerHeight > innerWidth;
    if (R.sail) {
      // close by a pier or at rest, wide when there is way on her or iron in the air
      const s = G.ship;
      R.wide = s.v > (R.wide ? 20 : 46) || !!R.eel || G.fleet.some(v => v.combat && !v.sinking && dist(v, s) < 420);
    }
    // pulling back means drawing more of the world; only closing in is left to the browser's scaler
    const base = R.sail ? (R.wide ? 286 : 222) : z.kind === 'reef' ? 215 : R.boss && !R.boss.dead && !R.boss.peace ? 228 : p.st === 'perch' ? 290 : (R.feat && R.feat.K.view) || z.view || 190;
    zoomTo(R.zoomT < 1 ? Math.min(330, Math.max(base, Math.round(190 / R.zoomT))) : base, dt);
    R.zoom = lerp(R.zoom, Math.max(1, R.zoomT), 1 - Math.exp(-7 * dt));
    let lx0 = 0,
      ly0 = 0;
    if (R.sail) {
      lx0 = Math.cos(G.ship.dir) * G.ship.v * 0.5;
      ly0 = Math.sin(G.ship.dir) * G.ship.v * 0.4;
    } else if (R.t - (p.mvA || -9) < 0.1) {
      lx0 = Math.cos(p.aim) * Math.min(30, (p.mvS || 0) * 0.2);
      ly0 = Math.sin(p.aim) * Math.min(24, (p.mvS || 0) * 0.16);
    } else lx0 = p.f * 6;
    const ks = 1 - Math.exp(-2.6 * dt);
    lead.x = lerp(lead.x, lx0, ks);
    lead.y = lerp(lead.y, ly0, ks);
    let tx = foc ? foc.x : p.x + lead.x,
      // the taller somebody is, the higher the picture is hung
      ty = foc ? foc.y - (foc.look ? 12 + 9 * (foc.look.scale || 1) * clamp(R.zoomT, 0.6, 1.6) - 9 : 15) : p.y + lead.y - 12;
    if (!foc && !R.sail) {
      // up a ladder the view goes up too, and at the top it goes where you look
      if (p.cl) {
        tx += R.look.x;
        ty += R.look.y - p.z;
      } else {
        let up = p.z > 44 ? (p.z - 44) * 0.8 : 0;
        // something over your head that has to be seen from the ground
        if (R.feat && R.feat.tall) up = Math.max(up, R.feat.tall + 8 - VH * (tall && In.touch ? 0.43 : 0.5));
        ty -= up;
      }
      // keep the fight in frame
      const b = R.boss && !R.boss.dead && !R.boss.gone && dist(R.boss, p) < 260 ? R.boss : R.foeC && dist(R.foeC, p) < 150 ? R.foeC : null;
      if (b) {
        const q = b === R.boss ? 0.36 : 0.16,
          o = b.mate && b === R.boss ? b.mate : b; // one on either side: look at the middle of them
        tx += clamp(((b.x + o.x) / 2 - p.x) * q, -VW * 0.22, VW * 0.22);
        ty += clamp(((b.y + o.y) / 2 - p.y) * q, -VH * 0.16, VH * 0.16);
      }
      // thumbs cover the bottom of an upright phone, so the captain stands a little above the middle
      if (tall && In.touch) ty += VH * 0.07;
    }
    if (foc && foc.art && tall && In.touch) ty += VH * 0.07;
    if (!(Math.abs(R.cam.x) + Math.abs(R.cam.y) < 1e6)) {
      // lost: go back to the captain
      R.cam.x = p.x;
      R.cam.y = p.y;
    }
    const kk = 1 - Math.exp(-(foc ? 9 : 6.5) * dt);
    R.cam.x = lerp(R.cam.x, tx, kk);
    R.cam.y = lerp(R.cam.y, ty, kk);
    if (z.kind !== 'world') {
      const m = z.pad === undefined ? 0 : z.pad;
      R.cam.x = VW > z.w * 16 + m * 2 ? z.w * 8 : clamp(R.cam.x, VW / 2 - m, z.w * 16 - VW / 2 + m);
      R.cam.y = VH > z.h * 16 + m * 2 ? z.h * 8 : clamp(R.cam.y, VH / 2 - m, z.h * 16 - VH / 2 + m);
      // a room hangs a little above the middle of an upright phone, clear of the thumbs
      if (z.kind === 'room' && tall && VH > z.h * 16) R.cam.y = z.h * 8 + (VH - z.h * 16) * 0.16;
    }
    if (R.tipsy > 0) {
      R.tipsy -= dt;
      const q = Math.min(1, R.tipsy / 5);
      R.cam.x += Math.sin(clockT * 1.1) * 0.5 * q;
      R.cam.y += Math.sin(clockT * 0.8 + 1) * 0.35 * q;
    }
    R.shake = Math.max(0, R.shake - dt * (12 + R.shake * 6));
    const f = Math.exp(-15 * dt);
    R.kx *= f;
    R.ky *= f;
    R.punch *= Math.exp(-11 * dt);
    clockT += dt;
    const s = R.shake * 0.85;
    R.vx = Math.round((R.cam.x - VW / 2 + R.kx + (Math.sin(clockT * 71) * 0.6 + Math.sin(clockT * 113 + 2) * 0.4) * s) * 2) / 2;
    R.vy = Math.round((R.cam.y - VH / 2 + R.ky + (Math.cos(clockT * 83) * 0.6 + Math.sin(clockT * 127 + 1) * 0.4) * s) * 2) / 2;
    return foc;
  }
  let clockT = 0;
  function render(dt) {
    const g = cx,
      z = R.z,
      p = R.p,
      foc = camera(dt),
      X = R.vx,
      Y = R.vy,
      now = R.t,
      ashore = !R.sail || z !== WORLD;
    flick ^= 1;
    setMood(dt);
    PUP.tick();
    g.setTransform(2, 0, 0, 2, 0, 0);
    g.globalAlpha = 1;
    if (R.impact > 0 && G.opt.flash) {
      drawImpact(g, X, Y, dt, foc);
      finish(X, Y);
      return;
    }
    R.impact = Math.max(0, R.impact - dt);
    GROUND.draw(g, z, X, Y, VW, VH);
    if (z.kind === 'reef') drawRays(g, X);
    const sea = z === WORLD && !z.over; // nobody sails through a floe
    if (sea) drawWakes(g, X, Y);
    if (R.decals.length) VFX.drawDecals(g, X, Y);
    const place = R.set && SETS[R.set.k];
    if (R.set && R.set.water !== undefined) drawFlood(g, X, Y, R.set.water, R.set.murk);
    if (place && place.draw) place.draw(g, X, Y, R.set, now);
    if (ashore) {
      g.fillStyle = 'rgba(16,12,34,.34)';
      for (const e of R.ents)
        if (!e.hidden && !e.gone && !e.noShade && !e.aboard && !(z.kind === 'world' && e.z <= 0 && typeAt(z, e.x, e.y) <= 1)) {
          const r = (e.shade || 8.5) * (e.look ? e.look.scale || 1 : e.big || 1) * (1 - Math.min(0.55, e.z / 200)) * (e.dead ? clamp(2 - e.t, 0, 1) : 1);
          g.beginPath();
          g.ellipse(e.x - X, e.y - Y - (e.heave || 0), r, r * 0.42, 0, 0, TAU);
          g.fill();
        }
    }
    VFX.drawWarn(g, X, Y);
    // everything standing, back to front
    n = 0;
    propsIn(z, X - 150, Y - 14, X + VW + 120, Y + VH + 190, q => {
      if (q.k === 'door' || q.gone || (q.hidden && !seesHidden(q, p, 170)) || (q.act === 'dig' && G.done[q.id]) || ALOFT.gone(q)) return;
      if (q.k === 'string') {
        if (q.x + q.len < X || q.x > X + VW || q.y - q.up > Y + VH + 20) return;
      } else {
        const s = propPic(q),
          e = q.see === undefined || q.see > 0.99 ? 8 : 60;
        if (q.x + s.ox > X + VW + e || q.x + s.ox + s.w < X - e || q.y + s.oy > Y + VH + e || q.y + s.oy + s.h < Y - e) return;
      }
      put(q.flat ? q.y - 1e6 : q.up1 ? q.y + 1e5 : q.y, 'q', q);
    });
    if (ashore) for (const e of R.ents) if (!e.hidden) put(e.y + (e.dead ? -6 : 0), 'e', e);
    if (sea) {
      put(G.ship.y, 'me', G.ship);
      for (const v of G.fleet) if (!v.gone && Math.abs(v.x - R.cam.x) < VW && Math.abs(v.y - R.cam.y) < VH) put(v.y, 'v', v);
      if (R.eel) R.eel.seg.forEach((s, i) => put(s.y, 'eel', s, i));
    }
    for (let i = n; i < L.length; i++) L[i].o = null;
    L.length = Math.max(n, Math.min(L.length, n + 40));
    // insertion sort: the order hardly changes from one frame to the next
    for (let i = 1; i < n; i++) {
      const q = L[i];
      let j = i - 1;
      while (j >= 0 && L[j].y > q.y) {
        L[j + 1] = L[j];
        j--;
      }
      L[j + 1] = q;
    }
    for (let i = 0; i < n; i++) {
      const o = L[i];
      if (o.k === 'q') drawProp(g, o.o, X, Y, p, dt);
      else if (o.k === 'e') drawEnt(g, o.o, X, Y, now);
      else if (o.k === 'me') {
        const s = G.ship,
          q = stateOf(s);
        if (R.sail && !q.sink) q.crew = crewOf('me', s.cls, s.dir, myDeck(), 0.11);
        drawShip(g, myLook(), s.dir, s.x - X, s.y - Y, q);
        if (q.dmg > 1 && often(7, dt)) smoke(s);
      } else if (o.k === 'v') {
        const v = o.o,
          q = stateOf(v);
        if (!q.sink) q.crew = crewOf(v.id, v.cls, v.dir, theirDeck(v), 0.21);
        drawShip(g, vLook(v), v.dir, v.x - X, v.y - Y, q);
        if (q.dmg > 1 && often(7, dt)) smoke(v);
        if (v.combat && !v.sinking) shipBars(g, v, v.x - X, v.y - Y - SHIPS[v.cls].mast - SHIPS[v.cls].hgt - 22);
      } else drawEel(g, o.o, o.i, X, Y);
    }
    if (z === WORLD && R.sight) drawSight(g, X, Y);
    if (R.whale) drawWhale(g, X, Y, dt);
    VFX.drawParts(g, X, Y, 0);
    drawWeather(g, X, Y, dt);
    drawLight(g, X, Y, L, n);
    // light of its own: nothing below is dimmed by the night
    if (R.star) {
      const s = R.star,
        x = s.x - X,
        y = s.y - Y - 6,
        q = 9 + Math.sin(now * 5) * 3;
      VFX.star(g, x, y, q, 4, 0, 0.2, '#8fe3c0');
      VFX.star(g, x, y, q * 0.7, 4, 0, 0.24, '#fffbd0');
    }
    if (R.dusk) drawDusk(g, X, Y, now, dt);
    VFX.drawHaz(g, X, Y);
    if (place && place.over) place.over(g, X, Y, R.set, now);
    VFX.drawParts(g, X, Y, 1);
    VFX.drawFx(g, X, Y);
    VFX.drawGlint(g, X, Y);
    if ((R.still > 0 || (R.hush > 0 && !R.calm)) && !R.dusk) edge(g, R.hush > 0 ? '#6d52b8' : '#8fe0ff', 0.55);
    if (p.hp < p.max * 0.28 && !R.sail && !p.dead) edge(g, '#d0302c', 0.42 + Math.sin(now * 5) * 0.16);
    if (R.hurtT > 0) {
      edge(g, '#e0362c', Math.min(0.75, R.hurtT * 2.6));
      R.hurtT -= dt;
    }
    if (R.flash > 0) {
      g.globalAlpha = Math.min(0.85, R.flash);
      g.fillStyle = R.flashC;
      g.fillRect(0, 0, VW, VH);
      g.globalAlpha = 1;
      R.flash = Math.max(0, R.flash - dt * 3.8);
    }
    finish(X, Y);
  }
  function finish(X, Y) {
    const q = sc * R.zoom * (1 + R.punch);
    cv.style.transform = q > 1.003 || q < 0.997 ? `scale(${q.toFixed(4)})` : '';
    drawLabels(X, Y, unit * q);
  }
  function shipBars(g, v, x, y) {
    g.fillStyle = '#0a1822';
    g.fillRect(x - 24, y, 48, 10);
    [
      ['#ee6a4c', v.hp / v.max],
      ['#f3ead6', v.sail / 100],
      ['#2fc2b2', v.crew / 100],
    ].forEach((q, i) => {
      g.fillStyle = q[0];
      g.fillRect(x - 23, y + 1 + i * 3, 46 * clamp(q[1], 0, 1), 2);
    });
  }

  /* ---------- crisp words over the picture ---------- */
  const txtC = new Map();
  /** A piece of outlined text as a picture; drawing pictures is far cheaper than drawing letters. */
  function txt(s, z, c, f = '"Pixelify Sans"') {
    s = apart(s);
    const key = s + '|' + z + '|' + c + f;
    let q = txtC.get(key);
    if (q) {
      txtC.delete(key);
      txtC.set(key, q);
      return q;
    }
    const d = ov.width / innerWidth,
      m = z * d,
      st = Math.max(3, z * 0.24) * d;
    ox.font = `700 ${m}px ${f},"Atkinson Hyperlegible",sans-serif`;
    const w = Math.ceil(ox.measureText(s).width + st * 2 + 2),
      h = Math.ceil(m * 1.25 + st * 2);
    q = mkCanvas(w, h);
    const g = q.getContext('2d');
    g.font = `700 ${m}px ${f},"Atkinson Hyperlegible",sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.lineWidth = st;
    g.strokeStyle = '#0a1822';
    g.strokeText(s, w / 2, h / 2);
    g.fillStyle = c;
    g.fillText(s, w / 2, h / 2);
    if (txtC.size > 110) txtC.delete(txtC.keys().next().value);
    txtC.set(key, q);
    return q;
  }
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => txtC.clear());
  /* Damage is read in a glance or not at all, so its figures are drawn by hand, six by eight. */
  const FIG8 = {
    0: '1e3f3333333f1e00', 1: '0c1c3c0c0c0c3f3f', 2: '1e3f33070e1c3f3f', 3: '3e3f030e0f033f3e', 4: '070f1b333f3f0303', 5: '3f3f303e3f033f3e',
    6: '1e3e303e3f333f1e', 7: '3f3f0306060c0c0c', 8: '1e3f331e3f333f1e', 9: '1e3f333f1f031f1e', '+': '000c0c3f3f0c0c00',
  };
  FIG8[0] = '1e3f3333333f3f1e';
  const numC = new Map();
  /** A number as a small sprite, one canvas pixel per art pixel, lit from above. */
  function digits(s, c) {
    const key = s + c;
    let q = numC.get(key);
    if (q) return q;
    const w = s.length * 7 + 3;
    q = mkCanvas(w, 12);
    const g = q.getContext('2d'),
      dot = (dx, dy, f) => {
        for (let i = 0; i < s.length; i++) {
          const b = FIG8[s[i]];
          if (!b) continue;
          for (let y = 0; y < 8; y++) {
            const r = parseInt(b.substr(y * 2, 2), 16);
            if (f && f !== 1) g.fillStyle = f(y);
            for (let x = 0; x < 6; x++) if (r & (32 >> x)) g.fillRect(i * 7 + x + dx, y + dy, 1, 1);
          }
        }
      };
    g.fillStyle = '#0d1420';
    for (let y = 0; y <= 3; y++) for (let x = 0; x <= 2; x++) dot(x, y, 1);
    const lo = shade(c, -0.24);
    dot(1, 1, y => (y < 2 ? '#ffffff' : y < 5 ? c : lo));
    if (numC.size > 160) numC.delete(numC.keys().next().value);
    numC.set(key, q);
    return q;
  }
  /** One of the drawn signs of the menus as a small picture with a dark edge. */
  function sign(name, size, c) {
    const d = ov.width / innerWidth,
      key = '#' + name + size + c + d;
    let q = txtC.get(key);
    if (q) return q;
    const w = Math.ceil((size + 6) * d);
    q = mkCanvas(w, w);
    const g = q.getContext('2d'),
      k = (size * d) / 24;
    g.setTransform(k, 0, 0, k, 3 * d, 3 * d);
    g.lineJoin = 'round';
    for (const pass of [1, 0])
      for (const s of ICONS[name]) {
        const p = new Path2D(s.replace('#', ''));
        g.strokeStyle = g.fillStyle = pass ? '#0d1420' : c;
        g.lineWidth = pass ? 5 : 1.8;
        if (pass || s[0] !== '#') g.stroke(p);
        if (s[0] === '#') g.fill(p);
      }
    txtC.set(key, q);
    return q;
  }
  /** A speech bubble, drawn once and kept for as long as it is on screen. */
  function bubble(s) {
    const d = ov.width / innerWidth,
      F_ = `700 ${14 * d}px "Atkinson Hyperlegible",sans-serif`;
    ox.font = F_;
    const ln = [''];
    for (const w of s.split(' ')) {
      const t = ln[ln.length - 1] + ' ' + w;
      if (ox.measureText(t).width > 190 * d && ln[ln.length - 1]) ln.push(w);
      else ln[ln.length - 1] = t.trim();
    }
    const w = Math.ceil(Math.max(...ln.map(q => ox.measureText(q).width)) + 18 * d),
      h = Math.ceil(ln.length * 18 * d + 11 * d),
      c = mkCanvas(w, h + 7 * d),
      g = c.getContext('2d');
    g.fillStyle = '#17121f';
    g.fillRect(2 * d, 0, w - 4 * d, h);
    g.fillRect(0, 2 * d, w, h - 4 * d);
    g.beginPath();
    g.moveTo(w / 2 - 7 * d, h - d);
    g.lineTo(w / 2, h + 7 * d);
    g.lineTo(w / 2 + 7 * d, h - d);
    g.fill();
    g.fillStyle = '#f8efd8';
    g.fillRect(3 * d, 1.5 * d, w - 6 * d, h - 3 * d);
    g.fillRect(1.5 * d, 3 * d, w - 3 * d, h - 6 * d);
    g.beginPath();
    g.moveTo(w / 2 - 4.5 * d, h - 2 * d);
    g.lineTo(w / 2, h + 4 * d);
    g.lineTo(w / 2 + 4.5 * d, h - 2 * d);
    g.fill();
    g.fillStyle = '#2a1d14';
    g.font = F_;
    g.textAlign = 'center';
    ln.forEach((q, i) => g.fillText(q, w / 2, (18.5 + i * 18) * d));
    return c;
  }
  let wipe = null; // what the last frame covered, so only that is cleared
  const boxes = [];
  function drawLabels(X, Y, u) {
    const g = ox,
      d = ov.width / innerWidth,
      sx = x => ((x - X - VW / 2) * u + innerWidth / 2) * d,
      sy = y => ((y - Y - VH / 2) * u + innerHeight / 2) * d;
    if (wipe) g.clearRect(wipe[0] - 2, wipe[1] - 2, wipe[2] - wipe[0] + 4, wipe[3] - wipe[1] + 4);
    wipe = null;
    const show = (c, x, y, k = 1, a = 1) => {
      const w = c.width * k,
        h = c.height * k,
        x0 = x - w / 2,
        y0 = y - h / 2;
      if (x0 > ov.width || y0 > ov.height || x0 + w < 0 || y0 + h < 0) return;
      g.globalAlpha = a;
      g.drawImage(c, x0, y0, w, h);
      if (!wipe) wipe = [x0, y0, x0 + w, y0 + h];
      else {
        if (x0 < wipe[0]) wipe[0] = x0;
        if (y0 < wipe[1]) wipe[1] = y0;
        if (x0 + w > wipe[2]) wipe[2] = x0 + w;
        if (y0 + h > wipe[3]) wipe[3] = y0 + h;
      }
    };
    /** Find a free spot at or above y for a label of this size. */
    const place = (x, y, w, h, up) => {
      for (let q = 0; q < 6; q++) {
        const b = boxes.find(b => Math.abs(b[0] - x) < (b[2] + w) / 2 && Math.abs(b[1] - y) < (b[3] + h) / 2);
        if (!b) break;
        if (!up) return null;
        y = b[1] - (b[3] + h) / 2 - 2 * d;
      }
      boxes.push([x, y, w, h]);
      return y;
    };
    boxes.length = 0;
    const talk = !R.cine && !R.sail;
    if (!R.cine)
      for (const e of R.ents) {
        // a blow that no guard will hold is announced over their head
        if (e.st !== 'atk' || e.fired || !e.mv || !e.mv.gb || !e.mv.tele || e.dead || e.team === 'player') continue;
        const u = clamp(e.t / 0.16, 0, 1);
        show(sign('break', 22, '#ffb13b'), sx(e.x), sy(e.y - e.z - 47 * ((e.look && e.look.scale) || 1)), 1.7 - 0.7 * u, u);
      }
    if (talk) {
      const near = [],
        W = questWho();
      for (const e of R.ents) {
        if (e.hidden || e.dead || e.gone || e.kind === 'player') continue;
        const D = dist(e, R.p);
        e.lab = D;
        if ((e.kind === 'npc' && D < 62 && !e.pet && !R.feat && !R.brawl) || (e.elite && e.kind === 'foe' && D < 190)) near.push(e);
        if (e.kind === 'npc' && D < 260 && !R.feat && !R.brawl && (e === W || e.rid || (e.school && SCHOOL.fresh(e)) || (e.d && e.d.job === 'elder' && QUESTS['i_' + e.isl] && !G.quests['i_' + e.isl])))
          show(txt('!', 24, '#ffe08a'), sx(e.x), sy(e.y - (D < 62 ? 52 : 42) * ((e.look && e.look.scale) || 1) + Math.sin(R.t * 4) * 2));
      }
      near.sort((a, b) => a.lab - b.lab);
      for (const e of near.slice(0, 4)) {
        const c = txt(e.n, 14, e.kind === 'npc' ? '#f3e8cf' : '#ff9d86'),
          y = place(sx(e.x), sy(e.y - (e.kind === 'npc' ? 38 : 43) * ((e.look && e.look.scale) || 1)), c.width, c.height * 0.8, false);
        if (y !== null) show(c, sx(e.x), y);
      }
      const said = new Set(),
        busy = UI.hot > 0;
      if (busy) boxes.push([sx(R.p.x), sy(R.p.y - 20), 46 * u * d, 62 * u * d]);
      for (const s of R.says.slice().sort((a, b) => dist(a.e, R.p) - dist(b.e, R.p))) {
        const e = s.e;
        if (e.gone || e.hidden || dist(e, R.p) > 210 || said.has(s.s) || said.size > 3) continue;
        said.add(s.s);
        const c = s.c || (s.c = bubble(s.s)),
          z = busy ? 0.8 : 1,
          x = clamp(sx(e.x), c.width / 2 + 6, ov.width - c.width / 2 - 6),
          y = place(x, sy(e.y - 36 * ((e.look && e.look.scale) || 1)) - (c.height * z) / 2, c.width * z, c.height * z, true);
        show(c, x, y, Math.min(1, 0.6 + s.t * 5) * z, clamp((s.l - s.t) * 5, 0, busy ? 0.88 : 1));
      }
    }
    for (const q of R.nums) {
      const t = q.t,
        fig = /^\+?\d+$/.test(q.s),
        pop = t < 0.07 ? lerp(1.6, 1, t / 0.07) : t > 0.6 ? 1 - (t - 0.6) * 1.2 : 1,
        c = fig ? digits(q.s, q.c) : txt(q.s, q.big ? 26 : 18, q.c),
        // figures scale by whole device pixels so that every one of their pixels stays square
        k = fig ? Math.max(1, Math.round((q.big ? 2.3 : q.sm ? 1.3 : 1.7) * d * Math.max(0.2, pop) * 2) / 2) : Math.max(0.2, pop);
      g.imageSmoothingEnabled = !fig;
      q.uq += (q.up - q.uq) * 0.3;
      show(c, sx(q.x + q.dx * (1 - Math.pow(1 - Math.min(1, t * 1.5), 2))), sy(q.y - q.z - q.uq - 22 * (1 - Math.pow(1 - Math.min(1, t * 1.7), 3))), k, clamp(3.4 - t * 4.2, 0, 1));
    }
    g.imageSmoothingEnabled = true;
    if (R.trial && talk) LESSON.draw(show, sx, sy, txt, d);
    if (R.feat && talk) FEAT.draw(show, sx, sy, txt, d, sign);
    if (R.moveNote && R.moveNote.t > 0 && !R.cine) show(txt(R.moveNote.s, 18, R.moveNote.c), sx(R.p.x), sy(R.p.y - R.p.z - 47), 1, clamp(R.moveNote.t * 4, 0, 1));
    // who is about to strike from outside the picture
    if (talk) {
      for (const e of R.ents) {
        if (e.dead || e.team === 'player' || e.st !== 'atk' || e.fired || !e.mTgt || e.mTgt.kind !== 'player') continue;
        const x = sx(e.x),
          y = sy(e.y - 14),
          m = 26 * d;
        if (x > 0 && y > 0 && x < ov.width && y < ov.height) continue;
        show(txt('!', 26, '#ff6a4c'), clamp(x, m, ov.width - m), clamp(y, m * 3, ov.height - m * 4), 1 + Math.sin(R.t * 18) * 0.15);
      }
    }
    g.globalAlpha = 1;
  }
  /** Turn a point on the screen into a point in the world. */
  const toWorld = (px, py) => {
    const u = unit * sc * R.zoom;
    return { x: (px - innerWidth / 2) / u + VW / 2 + R.vx, y: (py - innerHeight / 2) / u + VH / 2 + R.vy };
  };
  const toScreen = (x, y) => {
    const u = unit * sc * R.zoom;
    return { x: (x - R.vx - VW / 2) * u + innerWidth / 2, y: (y - R.vy - VH / 2) * u + innerHeight / 2 };
  };
  addEventListener('resize', fit);
  addEventListener('orientationchange', () => setTimeout(fit, 260));
  /** Settle size, zoom and camera for wherever the captain is, without drawing anything. */
  function aim() {
    camera(0);
  }
  return { fit, render, aim, ahead, drawShip, edge, txt, toWorld, toScreen, get k() { return k; }, get want() { return want; } };
})();
const wxK = () => R.wxForce || R.wx.k;
