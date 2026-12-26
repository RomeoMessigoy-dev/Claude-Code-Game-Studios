'use strict';
/* PROTOTYPE - NOT FOR PRODUCTION
 * Saltwake touch controls. Every button is made once, then only shown, hidden, moved or redrawn,
 * so a finger that is already down never loses hold of the stick or a guard. */
const PAD = {
  /** Resting place of each button: distance from the attack button, direction in degrees, width. */
  B: {
    light: [0, 0, 82],
    dodge: [91, 182, 58],
    guard: [91, 137, 54],
    jump: [91, 92, 54],
    heavy: [91, 92, 54],
    s1: [155, 180, 48],
    s2: [155, 158, 48],
    s3: [155, 136, 48],
    ult: [155, 114, 52],
    breath: [155, 92, 46],
    swap: [210, 147, 42],
    flip: [212, 131, 42],
  },
  NAMES: {
    light: 'Attack',
    heavy: 'Heavy attack',
    dodge: 'Dodge',
    guard: 'Block',
    jump: 'Jump',
    s1: 'First technique',
    s2: 'Second technique',
    s3: 'Third technique',
    ult: 'Ultimate',
    breath: 'Breath',
    swap: 'Swap weapon',
    flip: 'Techniques or shard',
  },
  el: {},
  /** Which finger holds what. */
  F: new Map(),
  L: null,
  read() {
    const d = { all: 1, op: 0.92, fix: 0, left: 0, heavy: 0, b: {} };
    const s = Store.get('pad');
    return (this.L = Object.assign(d, s && typeof s === 'object' ? s : {}));
  },
  build() {
    const T_ = $('touch');
    this.read();
    T_.innerHTML =
      '<div id="stkz"></div><div id="stk"><i></i></div>' +
      Object.keys(this.B)
        .map(b => `<button class="tb" id="t_${b}" data-b="${b}" aria-label="${this.NAMES[b]}" tabindex="-1"><u></u><span></span><em></em></button>`)
        .join('');
    for (const b in this.B) {
      const e = $('t_' + b);
      this.el[b] = { e, ic: e.querySelector('span'), cd: e.querySelector('u'), n: e.querySelector('em') };
    }
    this.z = $('stkz');
    this.s = $('stk');
    this.k = this.s.firstChild;
    this.bind();
    addEventListener('resize', () => this.place());
    this.place();
  },
  /** Put everything where it belongs for this screen, scaled so a small phone and a large one feel the same. */
  place() {
    const L = this.L,
      w = innerWidth,
      h = innerHeight,
      land = w > h,
      k = (land ? clamp(h / 390, 0.8, 1.25) : clamp(w / 390, 0.8, 1.25)) * L.all,
      side = L.left ? 'left' : 'right',
      off = L.left ? 'right' : 'left',
      safe = { left: 'var(--sl)', right: 'var(--sr)' };
    this.kk = k;
    for (const b in this.B) {
      let [r, a, d] = this.B[b];
      // held sideways there is room beside the others, and none above them
      if (b === 'swap' && land) [r, a] = [214, 170];
      if (b === 'flip' && land) [r, a] = [211, 191];
      // a separate heavy button takes a place on the inner arc and everything else makes room
      if (L.heavy) {
        if (b === 'heavy') a = 152;
        if (b === 'guard') a = 122;
        if (b === 's1') a = 186;
        if (r === 91) r = 112;
        else if (r === 155) r = 167;
        else if (r === 210 || r === 212) r += 12;
      }
      const u = L.b[b] || {},
        z = Math.round(d * k * (u.z || 1)),
        x = clamp((u.x === undefined ? 64 - r * Math.cos((a * Math.PI) / 180) : u.x) * k, z / 2 + 2, w - z / 2 - 2),
        y = clamp((u.y === undefined ? 66 + r * Math.sin((a * Math.PI) / 180) : u.y) * k, z / 2 + 2, h - z / 2 - 40),
        s = this.el[b].e.style;
      s.width = s.height = z + 'px';
      s[off] = 'auto';
      s[side] = `calc(${(x - z / 2).toFixed(1)}px + ${safe[side]})`;
      s.bottom = `calc(${(y - z / 2).toFixed(1)}px + var(--sb))`;
      s.fontSize = Math.round(z * 0.3) + 'px';
      Object.assign(this.el[b], { x, y, r: z / 2 });
    }
    const R_ = (this.R_ = Math.round(56 * k * (L.b.stk ? L.b.stk.z || 1 : 1))),
      u = L.b.stk || {};
    this.rest = [(u.x === undefined ? 82 : u.x) * k, (u.y === undefined ? 86 : u.y) * k];
    const st = this.s.style;
    st.width = st.height = R_ * 2 + 'px';
    st[side] = 'auto';
    st[off] = `calc(${this.rest[0] - R_}px + ${safe[off]})`;
    st.bottom = `calc(${this.rest[1] - R_}px + var(--sb))`;
    st.top = 'auto';
    this.k.style.width = this.k.style.height = Math.round(R_ * 0.92) + 'px';
    const zs = this.z.style;
    zs[side] = 'auto';
    zs[off] = '0';
    zs.width = land ? '44%' : '46%';
    zs.height = land ? '72%' : '46%';
    const ds = document.documentElement.style,
      p = this.strip(w, h, land);
    ds.setProperty('--kk', k.toFixed(3));
    ds.setProperty('--po', L.op);
    ds.setProperty('--ph', p.y + 'px');
    ds.setProperty('--al', Math.round(p.a) + 'px');
    ds.setProperty('--ar', Math.round(p.W - p.b) + 'px');
    document.body.classList.toggle('lefty', !!L.left);
  },
  /**
   * Where prompts can go: the lowest strip below the captain that is wide enough and that no control reaches into, wherever
   * the player has put them. Returns {y: height above the bottom, a, b: its ends, W: width between the safe edges}.
   */
  strip(w, h, land) {
    const s = this.measure(),
      W = w - s.l - s.r,
      feet = h * (land ? 0.5 : 0.57) - 12 - s.b,
      left = !!this.L.left,
      L = Object.keys(this.B)
        .filter(b => b !== 'heavy' || this.L.heavy)
        .map(b => {
          const q = this.el[b];
          return [left ? q.x : W - q.x, q.y, q.r];
        });
    L.push([left ? W - this.rest[0] : this.rest[0], this.rest[1], this.R_]);
    let best = null;
    for (let y = 14; !best || y + 48 <= feet; y += 4) {
      let a = 12,
        b = W - 12;
      for (const [x, cy, r] of L)
        if (cy + r > y - 6 && cy - r < y + 54) {
          if (x < W / 2) a = Math.max(a, x + r + 9);
          else b = Math.min(b, x - r - 9);
        }
      if (!best || b - a > best.b - best.a + 1) best = { y, a, b, W };
      if (best.b - best.a >= Math.min(300, W - 24)) break;
    }
    return best;
  },
  /** Show the right buttons with the right pictures for what you carry and where you are. */
  sync() {
    const T_ = $('touch'),
      ed = UI.editing;
    document.body.classList.toggle('touch', In.touch);
    T_.hidden = !In.touch || !G;
    if (T_.hidden) return;
    const sail = R.sail && !ed,
      W = powers(),
      only = !ed && R.feat && R.feat.K.only, // some things are done with one button, and then there is only one
      own = (only && R.feat.K.btn) || (!ed && LAST.btn()) || {}, // and it says what for
      set = (b, on, ic, c, nm) => {
        const q = this.el[b];
        if (only && !only.includes(b)) on = 0;
        if (own[b]) [ic, nm] = own[b];
        if (q.e.hidden === !!on) q.e.hidden = !on;
        if (!on) {
          // a button that goes away lets go of whatever it was holding
          for (const [id, f] of this.F) if (f.b === b) this.lift(id);
          return;
        }
        if (q.i !== ic) q.ic.innerHTML = icon((q.i = ic));
        if (q.c !== c) q.e.style.setProperty('--c', (q.c = c) || 'var(--paper)');
        const n = nm || this.NAMES[b];
        if (q.nm !== n) q.e.setAttribute('aria-label', (q.nm = n));
      };
    this.s.style.visibility = only && !only.includes('stick') ? 'hidden' : '';
    const broke = R.boss && R.boss.st === 'broken';
    set('light', 1, sail ? 'cannon' : broke ? 'finish' : G.wk(), '', sail ? 'Fire' : broke ? 'Finish it' : 'Attack. Hold for a heavy attack');
    this.el.light.e.classList.toggle('fin', !!broke);
    const fin = !sail && !broke && this.fin;
    set('heavy', sail || this.L.heavy, sail ? G.ship.ammo || 'round' : fin ? 'finish' : 'heavy', '', sail ? 'Change shot' : fin ? 'Finish them' : 'Heavy attack');
    this.el.heavy.e.classList.toggle('fin', !!fin);
    if (!this.L.heavy) this.el.light.e.classList.toggle('fin', !!(broke || fin));
    const w = !ed && this.wet;
    set('dodge', 1, sail ? 'wheel' : w ? (w > 1 ? 'rise' : 'dive') : 'dodge', '', sail ? 'Hard over' : w ? (w > 1 ? 'Come up' : 'Dive') : 'Dodge');
    set('guard', 1, this.sl && !ed && !sail ? 'slide' : 'guard', '', sail ? 'Brace' : this.sl && !ed ? 'Slide' : 'Block');
    set('jump', !sail, 'jump', '');
    ['s1', 's2', 's3', 'ult'].forEach((b, i) => set(b, !sail && (ed || W[i].open), W[i].ic, W[i].c, W[i].nm));
    const w0 = artsOn();
    set('flip', !sail && (ed || !!G.shard), w0 ? 'toshard' : 'toarts', w0 && G.shard ? EL[SHARDS[G.shard].el].c : '#e9b44a', w0 ? 'Use shard powers' : 'Use weapon techniques');
    set('breath', !sail && (ed || !!G.breath), 'breath', '#c9f3ff', G.breath && BREATH[G.breath].n);
    const o = G.weps[G.eq[1 - G.cur]];
    set('swap', !sail && (ed || !!o), o ? WEAPONS[o.id].k : 'swap', '#e9b44a', 'Swap weapon');
    // in sail mode the shot button borrows the jump button's place
    const H = this.el.heavy.e.style,
      J = this.el.jump.e.style;
    if (sail && !this.L.heavy) {
      H.right = J.right;
      H.left = J.left;
      H.bottom = J.bottom;
    }
  },
  /** Everything the pictures on the buttons depend on. When it changes, wherever that happened, they are drawn again. */
  sig() {
    const w = i => (G.weps[G.eq[i]] || 0).id;
    return `${R.sail}|${G.ship.ammo}|${G.cur}|${w(0)}|${w(1)}|${G.shard}|${G.shard && G.shards[G.shard] ? G.shards[G.shard].lv : 0}|${G.breath}|${G.set}|${G.mast[artKey(R.p)]}|${R.p.form}|${!!(R.boss && R.boss.st === 'broken')}|${this.fin}|${this.wet}|${this.sl}|${R.feat && R.feat.K.only ? R.feat.k : ''}|${LAST.btn() ? 1 : 0}`;
  },
  /** Cooldowns and readiness, called with the HUD. */
  tick() {
    if ($('touch').hidden || !G || !R.p) return;
    const p = R.p,
      s = G.ship,
      set = (b, left, full, rd, dim) => {
        const q = this.el[b];
        if (q.e.hidden) return;
        const v = Math.round(clamp(full ? left / full : 0, 0, 1) * 36) / 36,
          t = full && left > 0.05 && full < 90 ? (left < 1 ? left.toFixed(1) : Math.ceil(left) + '') : '';
        if (q.v !== v) q.cd.style.setProperty('--v', (q.v = v));
        if (q.t !== t) q.n.textContent = q.t = t;
        if (q.rd !== !!rd) q.e.classList.toggle('rd', (q.rd = !!rd));
        if (q.dim !== !!dim) q.e.classList.toggle('dim', (q.dim = !!dim));
      };
    // a staggered foe in reach turns the heavy button into a finisher
    this.fin = !R.sail && p.z <= 0 && !!finTarget(p);
    // deep water turns dodge into a dive, and a sprint turns block into a slide
    this.wet = !R.sail && R.z === WORLD && p.z <= 0 && typeAt(R.z, p.x, p.y) === T.DEEP ? (p.under ? 2 : 1) : 0;
    this.sl = !R.sail && !this.wet && R.z.kind !== 'reef' && p.run > 0.5;
    const cue = LESSON.cue() || FEAT.cue() || LAST.cue() || pressAgain();
    if (this.cq !== cue) {
      this.cq = cue;
      for (const b in this.el) this.el[b].e.classList.toggle('cue', b === cue);
    }
    const k = this.sig();
    if (this.k0 !== k) {
      this.k0 = k;
      this.sync();
    }
    if (R.sail) {
      set('light', s.rl || 0, loadTime());
      set('dodge', gustLeft(), gustWait());
      const tw = twiceNext();
      if (this.tw !== tw) this.el.light.e.classList.toggle('x2', (this.tw = tw));
      set('heavy', 0, 0);
      set('guard', 0, 0);
      return;
    }
    if (this.tw) this.el.light.e.classList.toggle('x2', (this.tw = false));
    const two = !artsOn() && echoNext(p);
    if (this.two !== two) {
      this.two = two;
      for (const b of ['s1', 's2', 's3']) this.el[b].e.classList.toggle('x2', two);
    }
    set('light', 0, 0);
    set('dodge', 0, 0, 0, p.tired);
    set('guard', 0, 0, 0, p.tired);
    for (const q of powers()) set(q.i < 3 ? 's' + (q.i + 1) : 'ult', q.left, q.full, q.i > 2 && q.left <= 0);
    if (G.breath) set('breath', Math.max(0, breathCost() - p.br), breathCost(), p.br >= breathCost());
  },
  /** Once a frame: holding attack turns into a heavy, and holding breath changes which one is ready. */
  frame() {
    const now = performance.now();
    for (const f of this.F.values()) {
      if (f.done || now - f.t0 < (f.b === 'breath' ? 420 : 250)) continue;
      if (f.b === 'light' && !R.sail && !this.L.heavy && !(R.feat && R.feat.K.only) && !LAST.btn()) {
        f.done = 1;
        f.hv = 1;
        In.press('heavy');
        f.e.classList.add('hv');
      } else if (f.b === 'breath' && f.wait) {
        f.done = 1;
        f.wait = 0;
        In.press('swapb');
        In.release('swapb');
      }
    }
  },
  aimStick(f, x, y) {
    const r = this.R_;
    let dx = x - f.x,
      dy = y - f.y;
    const m = hypot(dx, dy);
    // the base follows a thumb that slides past its edge, so turning round never means lifting it
    if (m > r * 1.15 && !this.L.fix) {
      const k = (m - r * 1.15) / m;
      f.x += dx * k;
      f.y += dy * k;
      dx = x - f.x;
      dy = y - f.y;
      this.s.style.transform = `translate(${f.x - f.rx}px,${f.y - f.ry}px)`;
    }
    const n = Math.min(1, m / r) || 0,
      a = Math.atan2(dy, dx),
      out = n < 0.16 ? 0 : clamp((n - 0.16) / 0.66, 0, 1);
    In.stick.x = Math.cos(a) * out;
    In.stick.y = Math.sin(a) * out;
    this.k.style.transform = `translate(-50%,-50%) translate(${(Math.cos(a) * n * r * 0.62).toFixed(1)}px,${(Math.sin(a) * n * r * 0.62).toFixed(1)}px)`;
  },
  /** The nearest button to a touch, with a little slack so a near miss still counts. */
  at(x, y) {
    let b = null,
      bd = 1e9;
    for (const n in this.el) {
      const e = this.el[n].e;
      if (e.hidden) continue;
      const q = e.getBoundingClientRect(),
        r = q.width / 2,
        d = hypot(x - q.left - r, y - q.top - r) - r;
      if (d < 11 && d < bd) {
        bd = d;
        b = n;
      }
    }
    return b;
  },
  lift(id) {
    const f = this.F.get(id);
    if (!f) return;
    this.F.delete(id);
    if (f.stk) {
      In.stick.x = In.stick.y = 0;
      this.k.style.transform = '';
      this.s.style.transform = '';
      this.s.classList.remove('on');
      return;
    }
    if (f.drag) {
      Store.set('pad', this.L);
      return;
    }
    f.e.classList.remove('dn', 'hv');
    if (f.wait) {
      In.press('breath');
      In.release('breath');
    } else In.release(f.b);
    if (f.hv) In.release('heavy');
  },
  /** Let go of everything, for when a menu or a scene takes over. */
  drop() {
    for (const id of [...this.F.keys()]) this.lift(id);
  },
  bind() {
    const T_ = $('touch');
    // stops Safari from zooming, selecting text or sending a click after a press
    T_.addEventListener('touchstart', e => e.target.closest('#tedit') || e.preventDefault(), { passive: false });
    T_.addEventListener('contextmenu', e => e.preventDefault());
    const down = e => {
      Snd.unlock();
      if (e.target.closest('#tedit')) return;
      const n = this.at(e.clientX, e.clientY),
        inz = e.target === this.z || e.target.closest('#stk');
      if (!n && !inz) return;
      e.preventDefault();
      if (UI.editing) {
        const el = n ? this.el[n].e : this.s;
        if (!n && !e.target.closest('#stk')) return;
        this.pick(n || 'stk');
        const q = el.getBoundingClientRect();
        this.F.set(e.pointerId, { drag: n || 'stk', x: e.clientX, y: e.clientY, cx: q.left + q.width / 2, cy: q.top + q.height / 2 });
        return;
      }
      if (n) {
        const f = { b: n, e: this.el[n].e, t0: performance.now() };
        f.e.classList.add('dn');
        if (n === 'breath' && Object.keys(G.breaths).length > 1) f.wait = 1;
        else In.press(n);
        this.F.set(e.pointerId, f);
        UI.key(n);
        return;
      }
      for (const f of this.F.values()) if (f.stk) return;
      const q = this.s.getBoundingClientRect(),
        r = this.R_,
        f = { stk: 1, rx: q.left + r, ry: q.top + r };
      f.x = this.L.fix ? f.rx : clamp(e.clientX, r * 0.7, innerWidth - r * 0.7);
      f.y = this.L.fix ? f.ry : clamp(e.clientY, r, innerHeight - r * 0.7);
      this.s.classList.add('on');
      this.s.style.transform = `translate(${f.x - f.rx}px,${f.y - f.ry}px)`;
      this.F.set(e.pointerId, f);
      this.aimStick(f, e.clientX, e.clientY);
    };
    T_.addEventListener('pointerdown', down);
    addEventListener('pointermove', e => {
      const f = this.F.get(e.pointerId);
      if (!f) return;
      if (f.stk) this.aimStick(f, e.clientX, e.clientY);
      else if (f.drag) this.dragTo(f, e.clientX, e.clientY);
    });
    addEventListener('pointerup', e => this.lift(e.pointerId));
    addEventListener('pointercancel', e => this.lift(e.pointerId));
    addEventListener('blur', () => this.drop());
    document.addEventListener('visibilitychange', () => document.hidden && this.drop());
  },

  /* ---- layout editor ---- */
  sel: 'light',
  dragTo(f, x, y) {
    const safe = this.safe || (this.safe = this.measure()),
      n = f.drag,
      left = (n === 'stk') !== !!this.L.left,
      cx = f.cx + x - f.x,
      cy = f.cy + y - f.y,
      u = this.L.b[n] || (this.L.b[n] = {});
    u.x = Math.round((left ? cx - safe.l : innerWidth - safe.r - cx) / this.kk);
    u.y = Math.round((innerHeight - safe.b - cy) / this.kk);
    this.place();
  },
  /** How much of each edge the phone keeps for itself. */
  measure() {
    const d = document.createElement('div');
    d.style.cssText = 'position:fixed;visibility:hidden;padding:var(--st) var(--sr) var(--sb) var(--sl)';
    document.body.append(d);
    const c = getComputedStyle(d),
      o = { t: parseFloat(c.paddingTop), r: parseFloat(c.paddingRight), b: parseFloat(c.paddingBottom), l: parseFloat(c.paddingLeft) };
    d.remove();
    return o;
  },
  pick(n) {
    this.sel = n;
    for (const b in this.el) this.el[b].e.classList.toggle('sel', b === n);
    this.s.classList.toggle('sel', n === 'stk');
    const q = $('tsel');
    if (q) {
      q.textContent = n === 'stk' ? 'Joystick' : this.NAMES[n];
      $('tz1').value = (this.L.b[n] && this.L.b[n].z) || 1;
    }
  },
  edit() {
    UI.editing = true;
    document.body.classList.add('editing');
    this.drop();
    this.safe = null;
    this.sync();
    this.place();
    $('touch').classList.add('edit');
    const old = $('tedit');
    if (old) old.remove();
    const d = document.createElement('div'),
      L = this.L,
      sw = (k, l) => `<button data-t="${k}" class="${L[k] ? 'on' : ''}" aria-pressed="${!!L[k]}">${l}</button>`;
    d.id = 'tedit';
    d.innerHTML = `<b>Drag any button to move it</b><label><span id="tsel"></span><input type="range" id="tz1" min="0.7" max="1.6" step="0.05" aria-label="Size of the chosen button"></label><label>All sizes<input type="range" id="tz" min="0.75" max="1.35" step="0.05" value="${L.all}"></label><label>Solid<input type="range" id="tzo" min="0.35" max="1" step="0.05" value="${L.op}"></label><div class="row">${sw('left', 'Left-handed')}${sw('fix', 'Fixed joystick')}${sw('heavy', 'Heavy button')}</div><div class="row"><button data-t="reset">Reset</button><button data-t="done" class="go">Done</button></div>`;
    $('touch').append(d);
    $('tz1').oninput = e => {
      (L.b[this.sel] = L.b[this.sel] || {}).z = +e.target.value;
      this.place();
    };
    $('tz').oninput = e => {
      L.all = +e.target.value;
      this.place();
    };
    $('tzo').oninput = e => {
      L.op = +e.target.value;
      this.place();
    };
    d.onclick = e => {
      const t = e.target.dataset.t;
      if (!t) return;
      Snd.play('ui');
      if (t === 'done') {
        Store.set('pad', L);
        UI.editing = false;
        document.body.classList.remove('editing');
        d.remove();
        $('touch').classList.remove('edit');
        this.pick(null);
        this.sync();
        this.place();
        UI.hud(1);
      } else if (t === 'reset') {
        Store.del('pad');
        this.read();
        this.edit();
      } else {
        L[t] = L[t] ? 0 : 1;
        if (t === 'left') L.b = {};
        Store.set('pad', L);
        this.edit();
      }
    };
    this.pick(this.el[this.sel] || this.sel === 'stk' ? this.sel : 'light');
  },
};
