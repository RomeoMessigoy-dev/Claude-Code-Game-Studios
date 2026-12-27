/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake looks: the mirror. One editor for how a person looks, used by every tailor in town and by the first pages of a new
   game. You are drawn large and turn under your finger; every choice is a picture of you wearing it. */
'use strict';
const LOOKS = (() => {
  const { F } = ARCH,
    cap1 = s => s[0].toUpperCase() + s.slice(1),
    SKIN = ['#fbe3cf', '#f3d2b3', '#e8bb92', '#d9a272', '#c98d5e', '#b07548', '#95603f', '#784a32', '#5a3524', '#3f2418'],
    HAIRC = ['#17121f', '#3a2418', '#6b3f2a', '#96592e', '#b5452c', '#d98a3a', '#e0c070', '#f3f0ff', '#8d8f9c', '#c0304a', '#e98bb0', '#7a5fa0', '#2f7f80', '#3f7f4a'],
    CLOTH = ['#2f7f80', '#26315a', '#4a6fa5', '#7a5fa0', '#e98bb0', '#c0304a', '#7a2236', '#c0563f', '#e9a13a', '#e0c070', '#3f5f45', '#8fa86a', '#f3ead6', '#9aa0b0', '#5b4a3a', '#2a2438'],
    EYES = ['#2a1c30', '#5a3524', '#8a5a2a', '#3f7f4a', '#2f7f80', '#2f6f93', '#7a5fa0', '#a02c3c'],
    LEATHER = ['#4a3226', '#6b4a2f', '#8a5a34', '#2a2438', '#7a2e3a', '#3f5f45', '#e0d3b8', '#26315a'];
  const list = (k, L) => L.map(v => ({ t: cap1(v), s: { [k]: v } }));
  /* whole outfits, for people who would rather be sailing */
  const suit = (t, o) => ({ t, s: Object.assign({ gloves: 0, sash: 0, cape: 0, capeK: 0, skirt: 0, hat: 'none', acc: 'none', acc2: 'none' }, o) });
  const SUITS = [
    suit('Deckhand', { outfit: 'stripes', topC: '#26315a', top2: '#f3ead6', pants: '#5b4a3a', boots: '#4a3226', hat: 'bandana', hatC: '#c0304a' }),
    suit('Captain', { outfit: 'long coat', topC: '#7a2236', top2: '#f0e2c0', pants: '#2a2438', boots: '#4a3226', gloves: '#5b4a3a', hat: 'captain', hatC: '#2a2438', acc: 'earring' }),
    suit('Storm gear', { outfit: 'long coat', topC: '#e9a13a', top2: '#f3ead6', pants: '#26315a', boots: '#2a2438', hat: 'souwester', hatC: '#e9a13a' }),
    suit('Duellist', { outfit: 'vest', topC: '#2a2438', top2: '#f3ead6', pants: '#7a2236', boots: '#4a3226', gloves: '#2a2438', sash: '#c0304a', hat: 'feather cap', hatC: '#7a2236' }),
    suit('Wanderer', { outfit: 'wrap', topC: '#c0563f', top2: '#e0c070', pants: '#5b4a3a', boots: '#6b4a2f', sash: '#7a2236', hat: 'wide', hatC: '#e0c070' }),
    suit('Smuggler', { outfit: 'long coat', topC: '#3f5f45', top2: '#5b4a3a', pants: '#2a2438', boots: '#2a2438', gloves: '#2a2438', hat: 'hood', hatC: '#3f5f45', acc: 'scarf', accC: '#2a2438' }),
    suit('Tinkerer', { outfit: 'vest', topC: '#8a5a34', top2: '#f3ead6', pants: '#4a6fa5', boots: '#4a3226', gloves: '#6b4a2f', hat: 'goggles', hatC: '#7df9e9', acc: 'bandolier' }),
    suit('Festival', { outfit: 'shirt', topC: '#e98bb0', top2: '#f3ead6', pants: '#7a5fa0', boots: '#7a2e3a', sash: '#e9a13a', skirt: 1, hat: 'feather cap', hatC: '#7a5fa0', acc: 'earring' }),
    suit('Islander', { outfit: 'wrap', topC: '#2f7f80', top2: '#f3ead6', pants: '#5b4a3a', boots: '#6b4a2f', sash: '#e9a13a', skirt: 1 }),
    suit('Ironside', { outfit: 'armour', topC: '#9aa0b0', top2: '#7a2236', pants: '#2a2438', boots: '#2a2438', gloves: '#5b4a3a', cape: '#7a2236' }),
    suit('Winter', { outfit: 'long coat', topC: '#4a6fa5', top2: '#f3ead6', pants: '#26315a', boots: '#6b4a2f', gloves: '#c0563f', hat: 'beanie', hatC: '#c0563f', acc: 'scarf', accC: '#c0563f' }),
    suit('Second son', { outfit: 'shirt', topC: '#f3ead6', top2: '#e0c070', pants: '#26315a', boots: '#4a3226', sash: '#26315a', hat: 'tricorn', hatC: '#26315a', cape: '#26315a' }),
  ];
  /* each group is either pictures (o) or colours (c: which colour, l: the choices, none: may be left off) */
  const SOLD = {
    body: {
      n: 'Body',
      ic: 'name',
      z: 1,
      g: [
        { n: 'Skin', c: 'skin', l: SKIN },
        { n: 'Build', z: 1, o: [{ t: 'Slight', s: { build: 0.88, belly: 0 } }, { t: 'Even', s: { build: 1, belly: 0 } }, { t: 'Broad', s: { build: 1.22, belly: 0 } }, { t: 'Stout', s: { build: 1.14, belly: 1 } }] },
        { n: 'Height', z: 1, o: [{ t: 'Short', s: { scale: 0.93 } }, { t: 'Middling', s: { scale: 1 } }, { t: 'Tall', s: { scale: 1.07 } }] },
        { n: 'How you stand', z: 1, o: [{ t: 'Easy', s: { stance: 0 } }, { t: 'Low', s: { stance: 1 } }, { t: 'Proud', s: { stance: 2 } }] },
      ],
    },
    face: {
      n: 'Face',
      ic: 'face',
      z: 2,
      g: [
        { n: 'Expression', z: 2, o: list('face', FACES) },
        { n: 'Eyes', c: 'eye', l: EYES },
        { n: 'Beard', z: 2, o: list('beard', BEARDS) },
        { n: 'Scars', z: 2, o: list('scar', SCARS) },
      ],
    },
    hair: {
      n: 'Hair',
      ic: 'cut',
      z: 2,
      bare: 1, // the hat comes off while you choose
      g: [
        { n: 'Colour', c: 'hairC', l: HAIRC },
        { n: 'Cut', z: 2, o: list('hair', HAIRS) },
      ],
    },
    wear: {
      n: 'Clothes',
      ic: 'coat',
      z: 1,
      g: [
        { n: 'Ready to wear', z: 1, o: SUITS },
        { n: 'Top', z: 1, o: list('outfit', OUTFITS) },
        { n: 'Cloth', c: 'topC', l: CLOTH },
        { n: 'Trim', c: 'top2', l: CLOTH },
        { n: 'Below the belt', z: 1, o: [{ t: 'Trousers', s: { skirt: 0 } }, { t: 'Skirts', s: { skirt: 1 } }] },
        { n: 'Trousers', c: 'pants', l: CLOTH },
        { n: 'Boots', c: 'boots', l: LEATHER },
        { n: 'Gloves', c: 'gloves', l: LEATHER, none: 1 },
        { n: 'Sash', c: 'sash', l: CLOTH, none: 1 },
        { n: 'Cape', c: 'cape', l: CLOTH, none: 1 },
      ],
    },
    more: {
      n: 'Extras',
      ic: 'hat',
      z: 2,
      g: [
        { n: 'Hat', z: 2, o: list('hat', HATS) },
        { n: 'Hat colour', c: 'hatC', l: CLOTH },
        { n: 'Extras, two at most', z: 2, two: 1, o: list('acc', ACCS) },
        { n: 'Scarf colour', c: 'accC', l: CLOTH },
        { n: 'Tattoo (shows with a vest or a wrap)', z: 1, bared: 1, o: list('tattoo', TATTOOS) },
      ],
    },
  };
  /* what is earned and never sold (js/deeds.js WEAR): only tailors who know you have this rack. k: which piece it is */
  const rack = (n, z, ks) => ({ n, z, o: ks.map(k => ({ k, t: DEEDS.WEAR[k].n, s: DEEDS.WEAR[k].s })) });
  const EARNED = {
    n: 'Earned',
    ic: 'crown',
    z: 1,
    g: [rack('On your head', 2, ['laurel', 'daisy', 'coral', 'crown', 'lamp', 'cap', 'horns', 'shade', 'bell', 'mask']), rack('With you', 2, ['gull', 'light']), rack('On your back', 1, ['storm', 'admiral'])],
  };
  /* what each part is when nothing has been said about it */
  const DEF = { gloves: 0, sash: 0, cape: 0, capeK: 0, skirt: 0, belly: 0, scale: 1, build: 1, stance: 0, hat: 'none', acc: 'none', acc2: 'none', beard: 'none', scar: 'none', tattoo: 'none', face: 'calm', eye: '#2a1c30', hatC: '#7a2e3a', accC: '#e9c46a' };
  const val = (L, k) => (L[k] === undefined || L[k] === null || L[k] === '' ? DEF[k] : L[k] || DEF[k]);
  const same = (L, s) => Object.keys(s).every(k => val(L, k) === val(s, k));
  const wears = (L, o) => (o.s.acc === 'none' ? val(L, 'acc') === 'none' && val(L, 'acc2') === 'none' : L.acc === o.s.acc || L.acc2 === o.s.acc);
  /** Put an extra on or take it off. A third pushes out the first. */
  function extra(L, k) {
    if (k === 'none') L.acc = L.acc2 = 'none';
    else if (L.acc === k) {
      L.acc = L.acc2 || 'none';
      L.acc2 = 'none';
    } else if (L.acc2 === k) L.acc2 = 'none';
    else if (val(L, 'acc') === 'none') L.acc = k;
    else if (val(L, 'acc2') === 'none') L.acc2 = k;
    else {
      L.acc = L.acc2;
      L.acc2 = k;
    }
  }
  /** Put an earned piece on, or take it off again and wear what was there before. */
  function piece(L, q) {
    if (q.s.acc) return extra(L, q.s.acc);
    if (!DEEDS.worn(L, q.k)) return Object.assign(L, q.s);
    const old = DEEDS.worn(G.look, q.k);
    for (const k in q.s) L[k] = old ? (k === 'outfit' ? 'long coat' : k in DEF ? DEF[k] : L[k]) : k in G.look ? G.look[k] : DEF[k];
  }
  /** Somebody else entirely, but somebody who dressed on purpose. */
  function anyone(L, r = rnd) {
    const S = r.pick(SUITS).s;
    Object.assign(L, S, {
      skin: r.pick(SKIN),
      build: r.pick([0.88, 1, 1, 1.22]),
      belly: 0,
      scale: r.pick([0.93, 1, 1, 1.07]),
      stance: r.i(0, 2),
      face: r.pick(FACES),
      eye: r.pick(EYES),
      hair: r.pick(HAIRS),
      hairC: r.pick(HAIRC),
      beard: r.chance(0.35) ? r.pick(BEARDS) : 'none',
      scar: r.chance(0.3) ? r.pick(SCARS) : 'none',
      tattoo: r.chance(0.3) ? r.pick(TATTOOS) : 'none',
    });
    if (r.chance(0.5)) {
      L.topC = r.pick(CLOTH);
      if (L.hat !== 'none' && r.chance(0.5)) L.hatC = r.pick([L.topC, L.pants]);
    }
    if (r.chance(0.3)) L.hat = 'none';
    if (L.acc === 'none' && r.chance(0.4)) L.acc = r.pick(ACCS);
    return L;
  }

  /* ---------- pictures ---------- */
  let slot = null;
  const P_ = [0, 0];
  /** A 96-pixel picture of a look: the head (z 2) or all of it. */
  function thumb(cv, L, z) {
    const n = 96,
      g = cv.getContext('2d');
    if (cv.width !== n) cv.width = cv.height = n;
    g.clearRect(0, 0, n, n);
    if (z === 2) {
      // only the head is inside the drawing buffer, so the rest costs nothing
      const s = (slot = PUP.still(slot, L, 'idle', { k: 5.4, oy: 330, t: 1.1, th: 0.98, ex: L.face === 'sleepy' ? undefined : 0 }));
      RIG.at(RIG.J.C, P_);
      g.drawImage(s.c, 0, 0, s.w, s.h, Math.round(n / 2 - (P_[0] - 176 + s.ox)) - 2, Math.round(n * 0.54 - (P_[1] - 330 + s.oy)), s.w, s.h);
    } else {
      const s = (slot = PUP.still(slot, L, STANCES[L.stance | 0], { k: 2.3, t: 1.1, th: 0.98 }));
      g.drawImage(s.c, 0, 0, s.w, s.h, Math.round(n / 2 - s.ox), Math.round(n - 5 - s.oy), s.w, s.h);
    }
  }
  /** The back of a tailor's shop. */
  function shop(g, W, H, t, gy) {
    for (let x = 0; x < W; x += 13) {
      F(g, (x / 13) & 1 ? 0x35585a : 0x2f5052, x, 0, 13, H);
      F(g, 0x264446, x, 0, 1, H);
    }
    const by = Math.round(gy - H * 0.34);
    F(g, 0x24403f, 0, by, W, H - by);
    F(g, 0x8a6a44, 0, by - 3, W, 3);
    F(g, 0xb48a58, 0, by - 3, W, 1);
    // cloth on the shelf
    const S = [0xc0563f, 0xe9a13a, 0xf3ead6, 0x7a5fa0, 0x26315a, 0x8fa86a, 0xe98bb0, 0x2f7f80, 0x7a2236, 0xe0c070];
    const sy = Math.round(by - H * 0.42);
    for (let x = 6, i = 0; x < W - 8; i++) {
      const w = 9 + ((i * 7) % 6),
        h = 15 + ((i * 5) % 9);
      if (Math.abs(x + w / 2 - W / 2) > 26) {
        F(g, S[i % 10], x, sy - h, w, h);
        F(g, shade(css(S[i % 10]), -0.25), x + w - 2, sy - h, 2, h);
        F(g, shade(css(S[i % 10]), 0.2), x, sy - h, 2, h);
      }
      x += w + 2;
    }
    F(g, 0x6b4630, 0, sy, W, 3);
    F(g, 0x8a6040, 0, sy, W, 1);
    // a standing glass behind you
    const mx = Math.round(W / 2);
    F(g, 0xb48a58, mx - 27, gy - 118, 54, 116);
    F(g, 0x7a5630, mx + 25, gy - 118, 2, 116);
    F(g, 0x9fcac4, mx - 24, gy - 115, 48, 110);
    F(g, 0xb9ddd4, mx - 24, gy - 115, 48, 40);
    g.fillStyle = '#ffffff2e';
    for (let i = 0; i < 2; i++) {
      g.beginPath();
      g.moveTo(mx - 20 + i * 15, gy - 5);
      g.lineTo(mx + 2 + i * 15, gy - 115);
      g.lineTo(mx + 9 + i * 15, gy - 115);
      g.lineTo(mx - 13 + i * 15, gy - 5);
      g.fill();
    }
    // boards, and the box you stand on
    F(g, 0x6b4630, 0, gy - 6, W, H - gy + 6);
    for (let y = gy - 6, i = 0; y < H; y += 5 + i, i++) F(g, 0x57371f, 0, y, W, 1);
    g.fillStyle = '#4a2c1a';
    g.beginPath();
    g.ellipse(mx, gy + 4, 32, 9, 0, 0, TAU);
    g.fill();
    g.fillStyle = '#9a4a3c';
    g.beginPath();
    g.ellipse(mx, gy + 1, 32, 9, 0, 0, TAU);
    g.fill();
    g.fillStyle = '#c0705a';
    g.beginPath();
    g.ellipse(mx, gy + 1, 27, 7, 0, 0, TAU);
    g.fill();
  }

  /* ---------- the editor ---------- */
  /**
   * Fill `el` with a large picture of L and racks of choices; L is changed in place. o: scene(g, W, H, t, feetY), tabs (which, in
   * order), rare: with the rack of things that are earned, poses (what they do when asked to move: [name, armed]), on(L) after every
   * change, head (words above the picture).
   * Returns {tick(dt), redo(), show(tab)}.
   */
  function panel(el, L, o = {}) {
    const TABS = o.rare ? Object.assign({}, SOLD, { rare: EARNED }) : SOLD,
      keys = o.tabs || Object.keys(TABS),
      POSES = () => (o.poses ? o.poses(L) : [[STANCES[L.stance | 0], 0], ['walk', 0], ['run', 0], ['cheer', 0]]);
    let tab = keys[0],
      Q = [], // pictures still to draw
      th = 0.75,
      spin = 0,
      zoom = TABS[tab].z - 1,
      pose = 0,
      pt = 0,
      t = 0,
      acc = 1,
      big = null,
      W = 0,
      H = 0,
      u = 1;
    el.classList.add('lk');
    el.innerHTML = `<div class="pv"><canvas></canvas>${o.head || ''}<button class="rb" data-l="turn" aria-label="Turn round">${icon('turn')}</button><button class="rb r" data-l="pose" aria-label="Move about">${icon('play')}</button></div><div class="lt" ${keys.length < 2 ? 'hidden' : ''}>${keys.map(k => `<button data-l="tab:${k}">${icon(TABS[k].ic)}<span>${TABS[k].n}</span></button>`).join('')}</div><div class="lo" tabindex="-1"></div>`;
    const pv = el.querySelector('.pv'),
      cv = pv.querySelector('canvas'),
      g = cv.getContext('2d'),
      box = el.querySelector('.lo');
    /** The look a picture shows: this choice on top of everything else. */
    const worn = (G_, s) => {
      const q = Object.assign({}, L, s, { wpn: null });
      if (G_.two) q.acc2 = 'none';
      if (TABS[tab].bare) q.hat = 'none';
      if (G_.bared && !/vest|wrap/.test(q.outfit)) q.outfit = 'vest';
      if (G_.z === 2) q.cape = 0;
      return q;
    };
    const fill = () => {
      Q = [];
      TABS[tab].g.forEach((G_, i) => {
        if (G_.o) G_.o.forEach((q, j) => Q.push([box.querySelector(`[data-l="o:${i}:${j}"] canvas`), G_, q]));
      });
    };
    const marks = () => {
      TABS[tab].g.forEach((G_, i) => {
        if (G_.o) G_.o.forEach((q, j) => mark_(box.querySelector(`[data-l="o:${i}:${j}"]`), q.k ? DEEDS.look(q.k) && DEEDS.worn(L, q.k) : G_.two ? wears(L, q) : same(L, q.s)));
        else box.querySelectorAll(`[data-g="${i}"] button`).forEach(b => mark_(b, (b.dataset.v || 0) === (val(L, G_.c) || 0) || b.dataset.v === String(val(L, G_.c))));
      });
      const s = box.querySelector('[data-c="accC"]');
      if (s) s.hidden = L.acc !== 'scarf' && L.acc2 !== 'scarf';
      const h = box.querySelector('[data-c="hatC"]');
      if (h) h.hidden = val(L, 'hat') === 'none';
    };
    const mark_ = (b, on) => {
      if (!b) return;
      b.classList.toggle('on', !!on);
      b.setAttribute('aria-pressed', !!on);
    };
    function show(k) {
      tab = k;
      el.querySelectorAll('.lt button').forEach(b => b.classList.toggle('on', b.dataset.l === 'tab:' + k));
      box.innerHTML = TABS[k].g
        .map((G_, i) =>
          G_.o
            ? `<section><h4>${esc(G_.n)}</h4><div class="pk ${G_.z === 1 ? 'wh' : ''}">${G_.o.map((q, j) => `<button data-l="o:${i}:${j}" ${q.k && !DEEDS.look(q.k) ? 'class="shut"' : ''}><canvas width="96" height="96"></canvas><span>${esc(q.t)}</span>${q.k && !DEEDS.look(q.k) ? icon('lock') : ''}</button>`).join('')}</div></section>`
            : `<section data-c="${G_.c}"><h4>${esc(G_.n)}</h4><div class="cs" data-g="${i}">${G_.none ? `<button class="c no" data-l="c:${G_.c}:" aria-label="none"></button>` : ''}${G_.l.map(c => `<button class="c" style="background:${c}" data-v="${c}" data-l="c:${G_.c}:${c}" aria-label="${esc(G_.n)} ${c}"></button>`).join('')}</div></section>`,
        )
        .join('');
      box.scrollTop = 0;
      fill();
      marks();
      big = null;
    }
    /** Under a piece that is still locked: how to come by it. A second tap folds it away. */
    const hint = (b, k) => {
      const h = box.querySelector('.hnt'),
        was = h && h.dataset.k;
      if (h) h.remove();
      if (!b || was === k) return;
      const d = document.createElement('div'),
        [w, n] = DEEDS.how(k);
      d.className = 'hnt';
      d.dataset.k = k;
      d.innerHTML = `${icon('lock')}<span>${esc(w)}${n ? `<b>${esc(n)}</b>` : ''}</span>`;
      b.after(d);
      d.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    };
    const changed = () => {
      touchLook(L);
      big = null;
      acc = 1;
      fill();
      marks();
      if (o.on) o.on(L);
    };
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-l]');
      if (!b) return;
      const [a, x, y] = b.dataset.l.split(':');
      Snd.play('ui');
      if (a === 'tab') show(x);
      else if (a === 'turn') spin = th + Math.PI / 2;
      else if (a === 'pose') {
        pose = (pose + 1) % POSES().length;
        pt = 0;
      } else if (a === 'c') {
        L[x] = y || 0;
        if (x === 'cape' && !y) L.capeK = 0; // the next one is an ordinary one
        changed();
      } else if (a === 'o') {
        const G_ = TABS[tab].g[+x],
          q = G_.o[+y];
        if (q.k && !DEEDS.look(q.k)) return hint(b, q.k);
        hint();
        if (q.k) piece(L, q);
        else if (G_.two) extra(L, q.s.acc);
        else Object.assign(L, q.s);
        changed();
      }
    });
    // turn them with a finger
    let from = null;
    pv.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      from = [e.clientX, th];
      spin = 0;
      try {
        pv.setPointerCapture(e.pointerId);
      } catch (_) {
        /* the finger has already gone */
      }
    });
    pv.addEventListener('pointermove', e => {
      if (!from) return;
      th = from[1] - (e.clientX - from[0]) * 0.013;
      acc = 1;
    });
    const up = () => (from = null);
    pv.addEventListener('pointerup', up);
    pv.addEventListener('pointercancel', up);

    function paint() {
      const cw = pv.clientWidth,
        ch = pv.clientHeight;
      if (!cw || !ch) return;
      // whole screen pixels per drawn pixel, so the edges stay crisp
      const d = window.devicePixelRatio || 1,
        k = Math.max(1, Math.floor((Math.min(ch, cw * 1.25) * d) / 172));
      if (W !== Math.ceil((cw * d) / k) || H !== Math.ceil((ch * d) / k)) {
        W = cv.width = Math.ceil((cw * d) / k);
        H = cv.height = Math.ceil((ch * d) / k);
        u = k / d;
        cv.style.width = W * u + 'px';
        cv.style.height = H * u + 'px';
      }
      const sc = L.scale || 1,
        pad = Math.round(H * 0.1) + (o.low || 0),
        K1 = Math.min(5.2, (H - pad - 14) / (39 * sc)),
        K2 = Math.min(8.4, (Math.min(H, W * 1.1) * 0.46) / 9.6),
        z = zoom * zoom * (3 - 2 * zoom),
        K = K1 * Math.pow(K2 / K1, z),
        hu = 27.2 * sc,
        y1 = H - pad,
        hy = lerp(y1 - hu * K1, H * 0.54, z),
        fy = Math.round(hy + hu * K),
        oy = Math.round(fy + (352 - H) / 2);
      g.imageSmoothingEnabled = false;
      g.setTransform(1, 0, 0, 1, 0, 0);
      // the room comes closer with the face
      const s = 1 + z * 0.55;
      g.translate(W / 2, hy);
      g.scale(s, s);
      g.translate(-W / 2, -(y1 - hu * K1));
      (o.scene || shop)(g, W, H, t, y1);
      g.setTransform(1, 0, 0, 1, 0, 0);
      if (z < 0.98) {
        g.fillStyle = 'rgba(16,12,34,.34)';
        g.beginPath();
        g.ellipse(W / 2, fy, 8.4 * K * (L.build || 1), 2.6 * K, 0, 0, TAU);
        g.fill();
      }
      if (!big) {
        big = Object.assign({}, L);
        if (TABS[tab].bare) big.hat = 'none';
        if (o.wpn) big.wpn = o.wpn();
      }
      const ps = POSES(),
        p = ps[pose % ps.length];
      slotB = PUP.still(slotB, big, p[0], { k: K, oy, t: p[1] ? pt : t, th, armed: !!p[1], ex: p[2] });
      g.drawImage(slotB.c, 0, 0, slotB.w, slotB.h, Math.round(W / 2 - slotB.ox), Math.round(fy - slotB.oy), slotB.w, slotB.h);
    }
    let slotB = null;
    show(tab);
    return {
      show,
      redo: changed,
      pose(i) {
        pose = i;
        pt = 0;
      },
      tick(dt) {
        t += dt;
        pt += dt;
        const ps = POSES(),
          p = ps[pose % ps.length];
        if (p[1] && pt > p[1]) pt = 0;
        if (spin) {
          th += (spin - th) * Math.min(1, dt * 9);
          if (Math.abs(spin - th) < 0.01) spin = 0;
        }
        const zt = TABS[tab].z - 1;
        zoom = Math.abs(zt - zoom) < 0.004 ? zt : zoom + (zt - zoom) * Math.min(1, dt * 7);
        if ((acc += dt) >= 0.03) {
          acc = 0;
          paint();
        }
        // a few of the small ones each frame
        const t0 = performance.now();
        while (Q.length && performance.now() - t0 < 5) {
          const [c, G_, q] = Q.shift();
          if (c) thumb(c, worn(G_, q.s), G_.z);
          if (c && q.k && !DEEDS.look(q.k)) {
            // only its outline, until it is yours
            const g = c.getContext('2d');
            g.globalCompositeOperation = 'source-atop';
            g.fillStyle = '#0d2230e8';
            g.fillRect(0, 0, c.width, c.height);
            g.globalCompositeOperation = 'source-over';
          }
        }
        return Q.length;
      },
      drop() {
        if (slotB) PUP.drop(slotB);
        slotB = null;
      },
    };
  }

  /* ---------- the tailor ---------- */
  const PARTS = [['skin'], ['build', 'belly', 'scale'], ['stance'], ['face', 'eye'], ['beard'], ['scar'], ['hair', 'hairC'], ['outfit', 'topC', 'top2', 'skirt'], ['pants'], ['boots'], ['gloves'], ['sash'], ['cape', 'capeK'], ['hat', 'hatC'], ['acc', 'acc2', 'accC'], ['tattoo']];
  /** How many parts of a person are different. */
  const diff = (a, b) => PARTS.filter(p => p.some(k => val(a, k) !== val(b, k) && !(k === 'hatC' && val(b, 'hat') === 'none') && !(k === 'accC' && b.acc !== 'scarf' && b.acc2 !== 'scarf'))).length;
  const SAID = ['You look like somebody. I am not saying who.', 'Turn round. ...Turn back. Yes. No refunds.', 'I have left the pins in. You will find them.', 'Your own mother would walk past. That is what you are paying for.', 'It is what everyone will be wearing. Or it is what everyone wore. One of those.'];
  /** Stand in front of the mirror: change anything, and pay for what changed. */
  function tailor(e) {
    const L = Object.assign({}, G.look),
      cost = () => {
        const n = diff(G.look, L);
        return n ? price(6 + n * 7) : 0;
      };
    let pan = null,
      btn = null;
    const upd = () => {
      const c = cost(),
        no = !c || G.coin < c;
      btn.disabled = no;
      btn.querySelector('span').textContent = !c ? 'Nothing changed yet' : G.coin < c ? `${fmt(c)} coin, and you have ${fmt(G.coin)}` : `Pay ${fmt(c)} coin`;
    };
    UI.talk({
      n: e ? e.n.split(',')[0] : 'The tailor’s mirror',
      cls: 'looks',
      html: '<div></div>',
      o: [
        {
          ic: 'coin',
          t: 'Nothing changed yet',
          f: () => {
            const c = cost(),
              n = diff(G.look, L),
              known = G.heat > 8 && n >= 3 && !G.done['disguise@' + dayOf()];
            if (!c || G.coin < c) return;
            G.coin -= c;
            Snd.play('coin');
            Object.assign(G.look, L);
            touchLook(G.look);
            derive();
            UI.hud(1);
            const who = e || R.ents.find(q => q.kind === 'npc' && q.d && q.d.job === 'tailor');
            if (who) say(who, rnd.pick(SAID), 3.4);
            quest('dress', { n });
            if (known) {
              G.done['disguise@' + dayOf()] = 1;
              G.heat *= 0.45;
              toast('The posters no longer look like you. The Ledger is asking less');
            }
            save();
          },
        },
        { t: 'Leave it as it was' },
      ],
      draw(el) {
        btn = el.querySelector('.o button');
        pan = panel(el.querySelector('.bd > div'), L, { on: upd, rare: 1, wpn: () => G.look.wpn });
        upd();
      },
      tick: (el, dt) => pan.tick(dt),
    });
  }
  return { panel, tailor, anyone, thumb, diff, SUITS, TABS: SOLD, EARNED, extra, piece, shop };
})();
