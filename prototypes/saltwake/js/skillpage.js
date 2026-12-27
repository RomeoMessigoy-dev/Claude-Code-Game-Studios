'use strict';
/* PROTOTYPE - NOT FOR PRODUCTION
 * Saltwake: the rope board. One tree at a time. What has been learned hangs on a tight rope, everything else on a slack one,
 * and learning something pulls the rope tight in front of you. */
(() => {
  /** Column and height of every knot, `r` at the foot and the crown at the top. On a wide board the whole thing lies down. */
  const SPOT = { r: [0, 1], a1: [1, 0], b1: [1, 1], c1: [1, 2], a2: [2, 0], b2: [2, 1], c2: [2, 2], u: [3, 1] },
    LINES = ['r a1', 'r b1', 'r c1', 'a1 a2', 'b1 b2', 'c1 c2', 'a2 u', 'b2 u', 'c2 u'].map(q => q.split(' '));
  /** What a branch belongs to, where it is not a technique. */
  const BRANCH = {
    body: { r: 'Dodges and slides', a: 'Perfect dodges', b: 'Parries', c: 'Slides and landings', u: 'The very last moment' },
    breath: { r: 'Finishers', a: 'Still Breath', b: 'Iron Breath', c: 'Loud Breath', u: 'All of them' },
    shard: { r: 'Every hit', a: 'Echoes', b: 'Brands', c: 'Gifts and tolls', u: 'The great peal' },
    sea: { r: 'The helm', a: 'The guns', b: 'Bow and helm', c: 'Hull and hooks', u: 'The guns' },
  };
  const belongs = (k, s) => (BRANCH[k] ? BRANCH[k][s[0]] : s === 'r' ? 'The last blow of a string' : ARTS[k]['abcu'.indexOf(s[0])].nm);
  /** What the captain does next to the words: animation, wind-up, recovery, held for, once round in. */
  const SHOWN = {
    blade: { a: ['artTide', 0.2, 0.34, 0.6, 0.3], b: ['artFish', 0.14, 0.2, 0.4, 0.4], c: ['artDraw', 0.12, 0.5], u: ['artDraw', 0.08, 0.42] },
    heavy: { a: ['artDrop', 0.46, 0.5], b: ['artBullE', 0.24, 0.42], c: ['artMill', 0.22, 0.3, 1.02, 0.34], u: ['artMastD', 0.34, 0.62] },
    spear: { a: ['artHeron', 0.27, 0.44], b: ['artWheel', 0.14, 0.24, 1, 0.2], c: ['artHarp', 0.26, 0.5], u: ['artSky', 0.3, 0.6] },
    fists: { a: ['artGut', 0.19, 0.42], b: ['artSmash', 0.25, 0.42], c: ['artShake', 0.4, 0.5], u: ['artHaul', 0.1, 0.3, 1.2, 0.12] },
    gun: { a: ['artKeg', 0.24, 0.3], b: ['artTrick', 0.36, 0.4], c: ['artSmoke', 0.12, 0.46], u: ['artPaceF', 0.17, 0.5, 0.744, 0.124] },
    twin: { a: ['artSnip', 0.2, 0.3, 0.3], b: ['artSwalL', 0.14, 0.3], c: ['artBoth', 0.2, 0.36], u: ['twh', 0.5, 0.5] },
    buckler: { a: ['fbkh', 0.24, 0.42], b: ['bkt', 0.2, 0.32], c: ['bkel', 0.19, 0.4], u: ['bkw', 0.4, 0.3, 0.8] },
    kicks: { a: ['artCart', 0.13, 0.2, 0.62, 0.31], b: ['fkv', 0.24, 0.34], c: ['fks', 0.14, 0.34], u: ['fkh', 0.5, 0.6] },
    anchor: { a: ['artCast', 0.24, 0.34], b: ['artTow', 0.1, 0.16, 1.2, 0.2], c: ['artMoor', 0.32, 0.4], u: ['artUp', 0.36, 0.5, 0.5] },
    body: { r: ['roll'], a: ['roll'], b: ['parry'], c: ['slide'], u: ['skToday', 0.46, 0.5] },
    breath: { r: ['brStill', 0.3, 0.6], a: ['brStill', 0.3, 0.6], b: ['brIron', 0.3, 0.6], c: ['brLoud', 0.3, 0.6], u: ['brLoud', 0.3, 0.6] },
    shard: { r: ['cast', 0.3, 0.4], a: ['cast', 0.3, 0.4], b: ['cast', 0.3, 0.4], c: ['raise', 0.4, 0.6], u: ['raise', 0.4, 0.6] },
    sea: { r: ['helm'], a: ['icPoint'], b: ['helm'], c: ['haul'], u: ['cheer'] },
  };
  const shown = (k, s) => (SHOWN[k] && SHOWN[k][s[0]]) || [MV[STYLE[k].l[STYLE[k].l.length - 1]].an, 0.24, 0.42];

  const HEMP = ['#f0d59a', '#c99b57', '#9a6c36'],
    OLD = ['#4d6b78', '#3b5562', '#2e444f'];
  /** One rope, strand by strand. `lit` is how far along it already carries weight. */
  function rope(g, A, B, sag, lit, c) {
    const n = Math.ceil(hypot(B[0] - A[0], B[1] - A[1]) * 1.15),
      L = [],
      three = [HEMP, HEMP, [c, mixC(c, 0x2a1a20, 0.3), mixC(c, 0x2a1a20, 0.55)].map(css)];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      L.push([lerp(A[0], B[0], u), lerp(A[1], B[1], u) + 4 * sag * u * (1 - u)]);
    }
    g.fillStyle = '#0a1822';
    for (const [x, y] of L) g.fillRect(Math.round(x) - 3, Math.round(y) - 2, 6, 6);
    for (let i = 0; i < n; i++) {
      const dx = L[i + 1][0] - L[i][0],
        dy = L[i + 1][1] - L[i][1],
        d = hypot(dx, dy) || 1,
        on = i / n < lit;
      for (let j = -2; j < 2; j++) {
        const s = Math.floor((i + j * 2 + 40) / 5), // three strands laid round one another, one of them coloured
          pal = on ? three[s % 3] : OLD;
        g.fillStyle = pal[(i + j * 2 + 40) % 5 === 0 ? 2 : j < 0 ? 0 : 1];
        g.fillRect(Math.round(L[i][0] - (dy / d) * j - 0.5), Math.round(L[i][1] + (dx / d) * j), 1.6, 1.6);
      }
    }
  }

  /** The board behind the buttons, for as long as the page is open. */
  function board(box, k) {
    const cv = box.querySelector('canvas'),
      g = cv.getContext('2d'),
      c = SKILL.what(k).c,
      knots = {},
      at = {},
      pull = {},
      bits = [];
    box.querySelectorAll('.nd').forEach(b => (knots[b.dataset.s] = b));
    let W = 0,
      H = 0,
      back = null,
      t = 0;
    function lay() {
      const w = box.clientWidth,
        h = box.clientHeight;
      if (!w || !h || (w === W && h === H)) return;
      W = cv.width = w;
      H = cv.height = h;
      const down = W > H * 1.45,
        P = down ? 38 : 37;
      box.classList.toggle('slim', down && W < 372);
      for (const s in SPOT) {
        const [l, q] = SPOT[s];
        at[s] = down ? [P + (l * (W - 2 * P - 4)) / 3, H * (0.185 + 0.315 * q)] : [W * (0.165 + 0.335 * q), H - P - (l * (H - 2 * P)) / 3];
        knots[s].style.left = at[s][0] + 'px';
        knots[s].style.top = at[s][1] + 'px';
      }
      // painted planks
      back = mkCanvas(W, H);
      const b = back.getContext('2d');
      for (let x = 0, i = 0; x < W; x += 34, i++) {
        const q = hash2(i, 7);
        b.fillStyle = css(mixC(0x173f50, 0x11313f, q));
        b.fillRect(x, 0, 34, H);
        for (let j = 0; j < 9; j++) {
          b.fillStyle = hash2(i, j + 20) > 0.5 ? '#1c4759' : '#0f2c39';
          b.fillRect(x + 3 + Math.floor(hash2(i, j) * 27), Math.floor(hash2(j, i + 3) * H), 1, 8 + Math.floor(hash2(j, i) * 40));
        }
        b.fillStyle = '#0b212c';
        b.fillRect(x, 0, 2, H);
        b.fillStyle = '#20505f';
        b.fillRect(x + 2, 0, 1, H);
        for (const y of [7, H - 10]) {
          b.fillStyle = '#0b212c';
          b.fillRect(x + 15, y, 4, 4);
          b.fillStyle = '#7f9ba6';
          b.fillRect(x + 15, y, 2, 2);
        }
      }
    }
    const has = s => SKILL.has(k + '.' + s),
      tight = (a, b) => has(a) && has(b);
    function draw() {
      if (!back) return;
      g.drawImage(back, 0, 0);
      const L = LINES.map((q, i) => ({ q, i, on: tight(q[0], q[1]) })).sort((a, b) => a.on - b.on);
      for (const { q, i, on } of L) {
        const A = at[q[0]],
          B = at[q[1]],
          loose = 13 + (i % 3) * 3,
          p = pull[q.join()],
          u = p ? t - p.t : 9;
        let sag = on ? 0 : loose * (1 + 0.07 * Math.sin(t * 1.5 + i * 2.1)),
          lit = on ? 1 : 0;
        if (u < 1.6) {
          if (on) {
            sag = loose * Math.exp(-u * 6) * Math.cos(u * 30);
            lit = clamp(u / 0.22, 0, 1);
          } else sag = loose * (1 - Math.exp(-u * 5) * Math.cos(u * 13));
        }
        rope(g, A, B, sag, lit, c);
      }
      for (const b of bits) {
        g.fillStyle = b.c;
        g.fillRect(Math.round(b.x), Math.round(b.y), b.s, b.s);
      }
    }
    return {
      /** Every knot as it stands now. */
      mark() {
        const n = SKILL.free();
        for (const s in knots) {
          const id = k + '.' + s,
            b = knots[s],
            on = SKILL.has(id),
            need = on ? '' : SKILL.needs(id),
            can = !on && !need && n >= SKILL.cost(id);
          b.className = `nd ${s} ${on ? 'on' : can ? 'can' : need ? 'no' : ''} ${UI.node === s ? 'sel' : ''}`;
          b.setAttribute('aria-pressed', UI.node === s);
          b.setAttribute('aria-label', `${TREES[k][s][0]}, ${on ? 'learned' : need ? need : `costs ${SKILL.cost(id)}`}`);
          b.innerHTML = icon(TREES[k][s][1]) + (on ? '' : `<i>${SKILL.cost(id)}</i>`);
        }
        const N = SKILL.of(G, k).length;
        box.querySelector('.nm small').textContent = `${N} of ${SKILL.SLOTS.length} learned`;
        box.querySelector('.pts').innerHTML = `<b>${n}</b>${n === 1 ? 'point' : 'points'}`;
      },
      /** Something has just been learned or given back. */
      tug(L, on) {
        for (const [a, b] of LINES) if (L.includes(k + '.' + a) || L.includes(k + '.' + b)) if (tight(a, b) === on) pull[a + ',' + b] = { t };
        if (!on) return;
        const s = SKILL.slot(L[0]);
        knots[s].classList.add('pop');
        for (let i = 0; i < 26; i++) {
          const a = (i / 26) * TAU,
            v = 70 + hash2(i, 5) * 120;
          bits.push({ x: at[s][0] + Math.cos(a) * 22, y: at[s][1] + Math.sin(a) * 22, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50, t: 0.35 + hash2(i, 9) * 0.45, s: i % 3 ? 2 : 3, c: i % 2 ? c : i % 4 ? '#fff' : '#ffe08a' });
        }
      },
      tick(dt) {
        t += dt;
        lay();
        for (let i = bits.length; i--; ) {
          const b = bits[i];
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.vy += 320 * dt;
          b.vx *= Math.exp(-dt * 2.4);
          if ((b.t -= dt) <= 0) bits.splice(i, 1);
        }
        draw();
      },
      drop() {
        if (back) back.width = 0;
        cv.width = 0;
      },
    };
  }

  /** The captain on the card, doing the thing that is being talked about. */
  function figure() {
    let slot = null,
      t = 0,
      was = '',
      acc = 1;
    return {
      tick(dt, cv, k, s) {
        const [nm, w, r, hold = 0, loop = 0] = shown(k, s);
        if (was !== k + s) {
          was = k + s;
          t = -0.35;
          acc = 1;
        }
        t += dt;
        if ((acc += dt) < 0.032) return;
        acc = 0;
        const A = ANIM[nm] || {},
          len = A.loop ? 1e9 : w ? w + hold + r : A.d || 1;
        if (t > len + 1.1) t = -0.25;
        const n = 104,
          g = cv.getContext('2d'),
          armed = !/^(body|breath|sea)$/.test(k) || s === 'u' || (k === 'body' && s[0] !== 'c'),
          L = STYLE[k] ? Object.assign({}, G.look, { wpn: UI.wepFor(k).look }) : G.look,
          still = t < 0 || t > len;
        if (cv.width !== n) cv.width = cv.height = n;
        figure.L = STYLE[k] ? (figure.k === k && figure.of === G.look ? figure.L : L) : G.look;
        figure.k = k;
        figure.of = G.look;
        slot = PUP.still(slot, figure.L, still && !A.loop ? (armed ? 'ready' : 'idle') : nm, { k: 2, t: Math.max(0, still ? t + 9 : t), th: 0.35, armed, phase: w ? strikePhase(Math.max(0, t), w, r, hold, loop) : undefined });
        g.clearRect(0, 0, n, n);
        g.fillStyle = 'rgba(10,24,34,.35)';
        g.beginPath();
        g.ellipse(46, 91, 20, 5, 0, 0, TAU);
        g.fill();
        const u = w ? (t - w) / 0.36 : 9;
        if (u > 0 && u < 1) {
          g.strokeStyle = SKILL.what(k).c;
          g.globalAlpha = 1 - u;
          g.lineWidth = 3 - u * 2;
          g.beginPath();
          g.ellipse(46, 91, 16 + u * 44, 5 + u * 14, 0, 0, TAU);
          g.stroke();
          g.globalAlpha = 1;
        }
        g.drawImage(slot.c, 0, 0, slot.w, slot.h, Math.round(46 - slot.ox), Math.round(92 - slot.oy), slot.w, slot.h);
      },
      drop() {
        PUP.drop(slot);
      },
    };
  }

  const first = k => SKILL.SLOTS.find(s => SKILL.can(k + '.' + s)) || SKILL.SLOTS.find(s => !SKILL.has(k + '.' + s)) || 'u';
  Object.assign(UI, {
    p_skill() {
      const k = TREES[this.tree] ? this.tree : (this.tree = G.wk()),
        W = SKILL.what(k),
        S = SKILL.sources();
      if (!SPOT[this.node]) this.node = first(k);
      G.skSeen = SKILL.total();
      for (const d of [...$('toasts').children]) if (/skill point/.test(d._s)) d.remove(); // read, and in the way of the button
      return `<div class="ways trees" role="group" aria-label="What to get better at">${SKILL.ORDER.map(q => {
        const y = SKILL.known(q),
          V = SKILL.what(q),
          n = SKILL.of(G, q).length;
        return `<button data-a="tree:${q}" class="${q === k ? 'on' : ''} ${y ? '' : 'no'}" aria-pressed="${q === k}" aria-label="${V.n}${y ? `, ${n} learned` : ', not learned yet'}">${icon(V.ic)}<b>${y ? n || '' : icon('lock')}</b></button>`;
      }).join('')}</div><div class="tree"><div class="rig" style="--c:${W.c}"><canvas></canvas><div class="nm"><b>${W.n}</b><small></small></div><div class="pts"></div>${STYLE[k] ? `<button class="mv" data-a="moves:${k}">${icon('play')}Its moves</button>` : ''}${SKILL.SLOTS.map(
        s => `<button data-a="node:${s}" data-s="${s}" class="nd"></button>`,
      ).join('')}</div><div class="it nod" aria-live="polite"><canvas class="f"></canvas><div class="hd"></div><div class="bd"></div></div></div><details class="it" data-k="pts"><summary><b>Where points come from</b></summary><div class="vs4"><div><b>${S.level}</b>Levels</div><div><b>${S.captains}</b>Captains beaten</div><div><b>${S.lessons}</b>Last lessons</div><div><b>${S.deeds}</b>Deeds</div><div><b>${S.isles}</b>Islands seen to the last corner</div></div><p>Taking something back costs nothing, and you have its points again at once.</p><button data-a="reskill:1" ${SKILL.spent() ? '' : 'disabled'}>Take everything back</button></details>`;
    },
    d_skill(b) {
      const k = this.tree,
        B = board(b.querySelector('.rig'), k),
        F = figure(),
        cv = b.querySelector('.nod canvas');
      this.rig = B;
      B.mark();
      this.nodeCard();
      let last = 0;
      const go = now => {
        if (!cv.isConnected) {
          B.drop();
          F.drop();
          return;
        }
        const dt = clamp((now - (last || now)) / 1000, 0, 0.05);
        last = now;
        if (!document.hidden) {
          B.tick(dt);
          F.tick(dt, cv, k, this.node);
        }
        requestAnimationFrame(go);
      };
      B.tick(0);
      F.tick(0, cv, k, this.node);
      requestAnimationFrame(go);
    },
    /** What the chosen knot is, what it needs and what can be done about it. */
    nodeCard() {
      const k = this.tree,
        s = this.node,
        id = k + '.' + s,
        [n, , d] = TREES[k][s],
        c = SKILL.cost(id),
        on = SKILL.has(id),
        need = on ? '' : SKILL.needs(id),
        more = on ? SKILL.hangs(id).filter(q => q !== id) : [],
        el = $('body').querySelector('.nod .bd'),
        was = el.contains(document.activeElement),
        pts = q => `${q} ${q === 1 ? 'point' : 'points'}`;
      let foot = '';
      if (on) {
        if (id === 'shard.c1' && G.shard2) foot += `<p class="dim">At the moment: ${SHARDS[G.shard2].n}. ${SHARDS[G.shard2].pass}</p><button data-a="tab:shard">Choose another</button> `;
        foot += `<button data-a="unlearn:${id}">Take it back</button>`;
        if (more.length) foot += `<small>${more.map(q => TREES[k][SKILL.slot(q)][0]).join(' and ')} ${more.length > 1 ? 'go' : 'goes'} with it.</small>`;
      } else if (!SKILL.known(k)) foot = `<p class="dim">${icon('lock')} ${esc(need)}.</p>${SCHOOL.HOME[k] ? `<button class="${G.track === 's_' + k ? 'on' : ''}" data-a="school:${k}">${G.track === 's_' + k ? 'Following this' : 'Go and find out'}</button>` : ''}`;
      else if (need) foot = `<p class="dim">${icon('lock')} ${esc(need)}.</p>`;
      else foot = SKILL.free() >= c ? `<button class="go" data-a="learn:${id}">Learn (${pts(c)})</button>` : `<button disabled>${c === 1 ? 'Costs 1 point' : `Costs ${pts(c)}`}</button><small>${SKILL.free() ? `You have ${SKILL.free()}.` : 'The next level brings one.'}</small>`;
      el.previousElementSibling.innerHTML = `<b>${esc(n)}</b><small>${esc(belongs(k, s))}</small>`;
      el.innerHTML = `<p>${esc(d)}</p>${foot}`;
      if (was) (el.querySelector('button:not([disabled])') || $('body')).focus({ preventScroll: true });
    },
    /** Everything that can be pressed on this page. */
    skill(a, v) {
      if (a === 'tree') {
        this.tree = v;
        this.node = null;
        this.body(1);
        return;
      }
      if (a === 'moves') {
        this.sty = v;
        this.menu('mast');
        return;
      }
      if (a === 'node') this.node = v;
      // "Take it back" appears where "Learn" was: the second half of a double tap does not count
      if (a === 'unlearn' && performance.now() - (this.learnt || -9e9) < 700) return;
      if (a === 'learn' && SKILL.learn(v)) {
        this.learnt = performance.now();
        Snd.play('taut' + SKILL.cost(v));
        this.rig.mark();
        this.rig.tug([v], true);
        if (v === 'shard.c1' && !G.shard2) {
          // the best of the others lends its gift until somebody else is asked
          const o = Object.keys(G.shards)
            .filter(q => q !== G.shard)
            .sort((x, y) => G.shards[y].lv - G.shards[x].lv);
          G.shard2 = o[0] || null;
          derive();
        }
        if (SKILL.slot(v) === 'u') this.crown = v;
      } else if (a === 'unlearn') {
        const L = SKILL.back(v);
        if (L.includes(this.crown)) this.crown = null;
        Snd.play('slack');
        this.rig.mark();
        this.rig.tug(L, false);
      } else if (a === 'reskill') {
        SKILL.reset();
        this.crown = null;
        Snd.play('slack');
        this.body(1);
        return;
      } else this.rig.mark();
      this.nodeCard();
      const w = $('body').querySelector(`[data-a="tree:${this.tree}"] b`),
        q = $('body').querySelector('[data-a="reskill:1"]');
      w.textContent = SKILL.of(G, this.tree).length || '';
      q.disabled = !SKILL.spent();
      q.textContent = 'Take everything back';
      delete q.dataset.sure;
      this.points();
    },
    /** The small number that says there is something to spend: on the menu button until it has been looked at, inside the menu for as long as it is true. */
    points() {
      const n = G ? SKILL.free() : 0;
      setC($('t_menu'), 'mk', n > 0 && SKILL.total() > (G.skSeen | 0));
      if (!this.open) return;
      for (const b of $('menu').querySelectorAll('nav [data-a="tab:name"], .seg [data-a="tab:skill"]')) {
        let i = b.querySelector('.mk');
        if (n > 0 && !i) b.append((i = Object.assign(document.createElement('i'), { className: 'mk' })));
        if (i) {
          i.textContent = n;
          i.hidden = n <= 0;
        }
      }
      // deeds nobody has read about yet
      const b = $('menu').querySelector('.seg [data-a="tab:deed"]'),
        f = G ? (G.flags.dsNew || []).length : 0;
      if (b && f && this.tab !== 'deed') b.append(Object.assign(document.createElement('i'), { className: 'mk', textContent: f }));
    },
    /** The crown of a tree, celebrated as soon as the menu is closed and there is room for it. */
    crowned() {
      const id = this.crown,
        k = SKILL.tree(id),
        W = SKILL.what(k),
        [n] = TREES[k].u,
        p = R.p,
        line = `${W.n}, all the way up`,
        w = G.wk();
      this.crown = null;
      if (R.cine || this.talking) return;
      if (R.sail || R.feat || R.brawl || p.st !== 'idle' || p.z > 0 || p.mode !== 'swim' || this.danger() || R.z.kind === 'reef') {
        toast(`${n}. ${line}`, 'big');
        return;
      }
      runCine(function* () {
        const lights = SKILL.of(G, k).length,
          left = p.f < 0;
        UI.bars(true);
        R.focus = p;
        R.zoomT = 1.95;
        p.vx = p.vy = 0;
        R.dusk = { t: 0, d: 0.35 + lights * 0.12 + 0.8, c: css(mixC(W.c, 0x071220, 0.86)), a: 0.66, cine: 1 };
        p.pose = (k === w && ARTS[k][3].pose) || (k === 'breath' ? 'brStill' : k === 'shard' ? 'cast' : 'ready');
        p.at = 0;
        p.mvN++;
        yield 0.35;
        // one light for everything learned on the way here, home to the hand
        for (let i = 0; i < lights; i++) {
          const a0 = (i / lights) * TAU - 0.6,
            r0 = 62 + (i % 3) * 12;
          VFX.add({
            k: 'do',
            dur: 0.92,
            x: p.x,
            y: p.y + 1,
            z: 0,
            draw(g, X, Y, u) {
              const q = 1 - smooth(u),
                a = a0 + (1 - q) * 4.6,
                H = handAt(p);
              for (let j = 0; j < 5; j++) {
                const w = clamp(q + j * 0.035, 0, 1),
                  b = a - j * 0.13,
                  x = X + lerp(H[0], Math.cos(b) * r0, w),
                  y = Y + lerp(H[1], -15 - Math.sin(b) * r0 * 0.5, w);
                const s = 3.6 - j * 0.55;
                g.globalAlpha = Math.min(1, u * 6) * (1 - j * 0.16);
                g.fillStyle = W.c;
                if (!j) g.fillRect(x - 3, y - 1, 6, 2), g.fillRect(x - 1, y - 3, 2, 6);
                g.fillRect(x - s / 2, y - s / 2, s, s);
                g.fillStyle = '#fff';
                g.fillRect(x - s / 4, y - s / 4, s / 2, s / 2);
              }
              g.globalAlpha = 1;
            },
          });
          Snd.play('mote' + (i % 8));
          yield 0.12;
        }
        yield 0.72;
        p.pose = k === 'breath' ? 'brLoud' : k === 'shard' ? 'raise' : AS.win[w] || 'win';
        p.th = left ? Math.PI - 0.8 : 0.8; // half toward whoever is watching
        p.at = 0;
        p.mvN++;
        Snd.play('bell');
        Snd.play('level');
        flash(0.55, W.c);
        shake(6);
        burst(p.x, p.y, 26, [W.c, '#fff', '#ffe08a'], 34, 190, { g: -30, gl: 1 });
        for (let i = 0; i < 3; i++) ringFx(p.x, p.y, 34 + i * 26, i % 2 ? '#ffffff' : W.c);
        UI.card({ a: n, b: line, fin: 1 });
        yield 2.1;
        UI.card(null);
        if (R.dusk) R.dusk.d = Math.min(R.dusk.d, R.dusk.t + 0.25); // somebody was in a hurry
        p.pose = null;
        p.th = undefined;
      }, { can: 1 });
    },
  });
  // a rope pulled tight: the more it cost, the more notes it has
  for (const n of [1, 2, 3])
    SFX['taut' + n] = S => {
      S.noise(0.07, 900, 0.1, 3, 'bandpass', 2600);
      S.tone(98, 147, 0.09, 'triangle', 0.2);
      S.tone(294, 292, 0.5, 'triangle', 0.1, 0.07);
      S.tone(441, 440, 0.55, 'sine', 0.07, 0.12);
      if (n > 1) S.tone(587, 586, 0.6, 'sine', 0.07, 0.19);
      if (n > 2) S.tone(881, 880, 0.9, 'sine', 0.07, 0.27);
    };
  SFX.slack = S => {
    S.tone(220, 98, 0.22, 'triangle', 0.13);
    S.noise(0.16, 700, 0.06, 1, 'lowpass', 260, 0.05);
  };
  [0, 2, 4, 7, 9, 12, 14, 16].forEach((q, i) => (SFX['mote' + i] = S => S.tone(523 * 2 ** (q / 12), 522 * 2 ** (q / 12), 0.3, 'sine', 0.07)));
})();
