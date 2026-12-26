'use strict';
/* PROTOTYPE - NOT FOR PRODUCTION
 * Saltwake heads-up display. The page is only written to when a value changes. */
const setT = (e, s) => {
    if (e._t !== s) e.textContent = e._t = s;
  },
  setH = (e, s) => {
    if (e._h !== s) e.innerHTML = e._h = s;
  },
  /** Fill a bar, in steps small enough to look smooth. */
  setB = (e, v) => {
    v = Math.round(clamp(v || 0, 0, 1) * 250) / 250;
    if (e._s !== v) e.style.transform = `scaleX(${(e._s = v)})`;
  },
  setC = (e, c, on) => {
    const k = '_c' + c;
    if (e[k] !== !!on) e.classList.toggle(c, (e[k] = !!on));
  },
  show = (e, on) => {
    if (e.hidden === !!on) e.hidden = !on;
  };
const STREAKS = [
  [40, 'Unwritten'],
  [28, 'Tidal'],
  [18, 'Fierce'],
  [10, 'Rolling'],
  [5, 'Warming up'],
];
/** What the prompt for something nearby looks like. */
const nearIcon = n =>
  n.ic
    ? n.ic
    : n.q && PLAY.ICON[n.q.act]
    ? PLAY.ICON[n.q.act]
    : n.e
    ? n.e.hurtE
      ? 'heart'
      : 'talk'
    : n.ship || n.call
      ? 'ship'
      : n.star
        ? 'quest'
        : n.q
          ? {
              chest: 'chest',
              cave: 'door',
              exit: 'door',
              door: 'door',
              verse: 'eye',
              board: 'log',
              shop: 'bag',
              smith: 'heavy',
              dig: 'dig',
              dummy: 'blade',
              hum: 'eye',
              wreck: 'eye',
            }[n.q.act] || 'use'
          : /^Board/.test(n.label)
            ? 'blade'
            : /ashore/.test(n.label)
              ? 'anchor'
              : /^Hail/.test(n.label)
                ? 'talk'
                : 'eye';
Object.assign(UI, {
  /** Build the parts that never change shape. */
  hudInit() {
    for (const id of 'hnm hlv bhp bhg thp bst bbr purse crewbar track boss bnm bbh bbg bbp bbo bmv combo skills acts clock mini face mecv'.split(' ')) this.h[id] = $(id);
    $('t_menu').innerHTML = icon('menu');
    this.h.acts.innerHTML = [0, 1].map(i => `<button class="act" data-a="use:${i}" hidden><kbd></kbd><span></span><b></b></button>`).join('');
    this.acts = [...this.h.acts.children].map(e => ({ e, k: e.children[0], ic: e.children[1], t: e.children[2] }));
    // messages and the combo counter hang under your own column, however tall it is at the moment
    const col = $('col'),
      root = document.documentElement.style,
      low = () => {
        const y = col.offsetTop + col.offsetHeight;
        if (col.offsetHeight && this.colY !== y) root.setProperty('--col', (this.colY = y) + 'px');
      };
    if (window.ResizeObserver) new ResizeObserver(low).observe(col);
    addEventListener('resize', low);
  },
  h: {},
  /** True while something dangerous is close, so the screen can drop everything that is not about the fight. */
  danger() {
    const p = R.p;
    if (R.sail) return G.fleet.some(v => v.combat && dist(v, G.ship) < 700) || !!R.eel;
    if (R.boss && !R.boss.dead && !R.boss.peace) return true;
    for (const e of R.ents) if (e.alert && !e.dead && !e.gone && dist(e, p) < 230 && hostile(p, e)) return true;
    return false;
  },
  hud(force) {
    if (!G || !R.p) return;
    const now = performance.now();
    if (!force && now - (this.ht || 0) < 70) return;
    const dt = Math.min(0.5, (now - (this.ht || now)) / 1000);
    this.ht = now;
    const p = R.p,
      H = this.h,
      sail = R.sail,
      s = G.ship,
      hp = Math.max(0, sail ? s.hp : p.hp),
      mx = sail ? myShipStat().hp : p.max;
    show($('hud'), true);
    this.hot = this.danger() ? 2.2 : Math.max(0, (this.hot || 0) - dt);
    setC(document.body, 'fight', this.hot > 0);
    setC(document.body, 'sail', sail);
    // you
    const nm = sail ? s.name : G.name;
    if (H.hnm._t !== nm) {
      // a long name is written smaller before it is cut short
      setT(H.hnm, nm);
      H.hnm.style.fontSize = '';
      const f = H.hnm.clientWidth / H.hnm.scrollWidth;
      if (f < 1) H.hnm.style.fontSize = Math.max(11, Math.floor(15 * f * 2) / 2) + 'px';
    }
    setT(H.hlv, G.lvl + '');
    const xp = Math.round(clamp(G.xp / TUNE.xp(G.lvl), 0, 1) * 60) / 60;
    if (H.face._x !== xp) H.face.style.setProperty('--x', (H.face._x = xp));
    if (this.fk !== lookId(p.look)) {
      this.fk = lookId(p.look);
      portrait(H.mecv, p.look, 'idle', 0, 2);
    }
    setB(H.bhp, hp / mx);
    setB(H.bhg, hp / mx);
    setT(H.thp, `${Math.ceil(hp)}/${Math.round(mx)}`);
    setC(H.bhp.parentNode, 'low', hp < mx * 0.28);
    const reef = R.z.kind === 'reef',
      st = sail ? 1 - gustLeft() / gustWait() : reef ? p.air / 100 : (p.stam === undefined ? 100 : p.stam) / 100;
    setB(H.bst, st);
    setC(H.bst.parentNode, 'air', reef);
    setC(H.bst.parentNode, 'low', st < 0.25 || (!sail && !reef && !!p.tired));
    setC(H.bst.parentNode, 'wind', !sail && R.windT > 0);
    const br = !sail && G.breath;
    show(H.bbr.parentNode, br);
    if (br) {
      setB(H.bbr, p.br / 100);
      setC(H.bbr.parentNode, 'rdy', p.br >= breathCost());
    }
    const hh = hourOf(),
      nt = hh < 6 || hh > 19.5;
    if (sail) {
      const w = Math.round((G.wind * 180) / Math.PI / 6) * 6,
        f = R.windF > 1.1 ? 'Wind behind you' : R.windF < 0.88 ? 'Into the wind' : 'Wind abeam';
      setH(H.purse, `<span><i style="transform:rotate(${w}deg)">${icon('charge')}</i>${f}</span>`);
    } else setH(H.purse, `<span>${icon('coin')}${fmt(G.coin)}</span>${G.bounty ? `<span class="pr">${icon('price')}${fmt(G.bounty)}</span>` : ''}`);
    setH(H.clock, `${icon(nt ? 'moon' : 'sun')}${String(Math.floor(hh)).padStart(2, '0')}:${Math.floor((hh % 1) * 6)}0`);
    this.track();
    this.bossBar();
    if (held.length && now > (this.heldT || 0) && !fightOn()) {
      this.heldT = now + 1500;
      toast(held.shift(), 'big');
    }
    this.comboTick(dt);
    // companions
    if (!sail) {
      const C = R.ents.filter(e => e.kind === 'crew'),
        ck = C.map(e => e.cid).join();
      if (this.ck !== ck) {
        this.ck = ck;
        H.crewbar._h = null;
        setH(H.crewbar, C.map(e => `<div role="img" aria-label="${esc(e.n)}"><canvas></canvas><div class="bar"><i></i></div></div>`).join(''));
        C.forEach((e, i) => portrait(H.crewbar.children[i].firstChild, e.look, 'idle', 0, 2));
      }
      C.forEach((e, i) => {
        const q = H.crewbar.children[i];
        setB(q.lastChild.firstChild, e.st === 'down' ? 0 : e.hp / e.max);
        setC(q, 'down', e.st === 'down');
      });
    } else if (this.ck) {
      this.ck = '';
      setH(H.crewbar, '');
    }
    setC(document.body, 'crewed', !!this.ck);
    this.prompts();
    if (In.touch) PAD.tick();
    else this.keys();
    this.mini();
  },
  /** One line about what you are doing. Tap it for the whole thing. */
  track() {
    const e = this.h.track,
      id = G.track,
      q = id && G.quests[id],
      T_ = R.trial,
      p = R.p;
    let a = '',
      b = '',
      why = '',
      far = '';
    /** Which way, and how many paces. */
    const way = (t, near) => {
      const d = hypot(t.x - p.x, t.y - p.y),
        k = Math.round((Math.atan2(t.y - p.y, t.x - p.x) * 180) / Math.PI / 15) * 15;
      if (d > near) far = `<i style="transform:rotate(${k}deg)">${icon('charge')}</i><em>${d > 1600 ? (d / 1600).toFixed(1) + ' miles' : Math.round(d / 16) + ' paces'}${t.ship ? ' to your ship' : ''}</em>`;
    };
    if (R.brawl) {
      a = R.brawl.n;
      b = R.brawl.rounds.length > 1 ? `Round ${Math.max(1, R.brawl.i + 1)} of ${R.brawl.rounds.length}` : `${R.brawl.left} still standing`;
    } else if (R.feat) {
      [a, b, why] = FEAT.track();
      if (R.feat && R.feat.to) way(R.feat.to, 24);
    } else if (T_) {
      a = T_.L.t;
      b = T_.t < 1e6 ? `${T_.got} of ${T_.L.n}, ${Math.ceil(T_.t)}s left` : `${T_.got} of ${T_.L.n}`;
      why = T_.L.how || '';
    } else if (R.raid) {
      a = `Defend ${ISLES[R.raid.id].n}`;
      b = `Wave ${R.raid.wave} of ${R.raid.max}`;
    } else if (q && !q.done && qDef(id)) {
      const S = qDef(id).s[q.s];
      a = qDef(id).n;
      b = S ? S.d + (S.n > 1 ? ` (${q.c}/${S.n})` : '') : 'A decision is waiting ashore';
      const t = R.z === WORLD && questTarget();
      if (t) {
        way(t, 60);
        if (t.why && S && !b.includes(t.why)) why = t.why;
      }
    }
    show(e, !!a);
    if (!a) return;
    if (this.tk !== a + b.replace(/[\d/() ,s left]+$/, '')) {
      // a new step opens itself for a moment, then folds away
      this.tk = a + b.replace(/[\d/() ,s left]+$/, '');
      this.tOpen = R.t + 6;
    }
    // folded while there is something else to read on an upright phone
    const busy = innerHeight > innerWidth && !!$('toasts').firstChild;
    setC(e, 'open', !busy && (this.tHold || !!R.feat || (this.tOpen > R.t && !(this.hot > 0))));
    setC(e, 'must', !!(T_ || R.feat || R.raid || R.brawl));
    setH(e, `<b>${icon('quest')}<span>${esc(a)}</span></b><p>${esc(b)}</p>${why ? `<p class="why">${esc(why)}</p>` : ''}${far ? `<small>${far}</small>` : ''}`);
  },
  bossBar() {
    const H = this.h,
      B = R.boss,
      b = B && !B.dead && !B.gone && !B.peace && !R.sail && dist(B, R.p) < 620 ? B : R.sail ? R.eel : null;
    show(H.boss, !!b);
    setC(document.body, 'has-boss', !!b);
    if (!b) return;
    setT(H.bnm, b.n);
    setB(H.bbh, b.hp / b.max);
    setB(H.bbg, b.hp / b.max);
    // one mark per phase, dark once it is behind you
    const n = b.B ? b.B.ph.length : 1;
    setH(
      H.bbp,
      b.B
        ? b.B.ph
            .slice(1)
            .map(x => `<s style="left:${x.hp * 100}%"></s>`)
            .join('') + `<q>${Array.from({ length: n }, (_, i) => `<i class="${i < (b.ph || 0) ? 'past' : ''}"></i>`).join('')}</q>`
        : '',
    );
    // two on one bar: whichever of them is worse off says how they stand
    const w = b.mate && (b.mate.st === 'stagger' || (b.st !== 'stagger' && (b.mate.po || 0) > (b.po || 0))) ? b.mate : b;
    setB(H.bbo, w.st === 'stagger' ? 1 : (w.po || 0) / (w.poMax || 1));
    setC(H.boss, 'stag', w.st === 'stagger');
    setT(H.bmv, w.st === 'stagger' ? 'Staggered! Hit hard now' : R.moveName && R.moveName.t > 0 ? R.moveName.s : (b.B && b.B.t) || '');
  },
  comboTick() {
    const e = this.h.combo,
      n = R.sail ? 0 : R.combo;
    setC(e, 'on', n > 2);
    if (n > 2) {
      const r = STREAKS.find(q => n >= q[0]);
      if (this.cn !== n) {
        setH(e, `<b>${n}</b><small>${r ? r[1] : 'hits'}</small><u></u>`);
        e.firstChild.style.animation = 'none';
        e.firstChild.offsetWidth;
        e.firstChild.style.animation = '';
      }
      setB(e.lastChild, R.comboT / TUNE.comboDrop);
    }
    this.cn = n;
  },
  /** Buttons for what is in reach. They can be tapped, clicked or used with a key. */
  prompts() {
    const broke = R.boss && R.boss.st === 'broken',
      L =
        R.cine || this.talking || R.p.dead
          ? []
          : broke
            ? [{ label: R.boss.B.touch || 'Finish it', fin: 1 }]
            : R.boss && !R.boss.peace && !R.sail
              ? (LAST.btn() ? [{ label: LAST.btn().light[1], ic: LAST.btn().light[0], key: 'J' }] : [])
              : (R.nears && R.nears.length ? R.nears : R.near ? [R.near] : []).slice(0, 2);
    this.acts.forEach((a, i) => {
      const n = L[i];
      show(a.e, !!n);
      if (!n) return;
      setT(a.t, n.label);
      if (a.lb !== n.label) a.e.setAttribute('aria-label', (a.lb = n.label));
      setH(a.ic, icon(n.fin ? 'finish' : nearIcon(n)));
      setT(a.k, In.touch ? '' : n.key || (n.fin ? 'K' : i ? 'F' : 'E'));
      setC(a.e, 'fin', n.fin);
      setC(a.e, 'leave', !!R.feat);
    });
  },
  /** Ability tiles along the bottom for keyboard play. */
  keys() {
    const p = R.p,
      s = G.ship,
      again = pressAgain() || 0,
      two = !artsOn() && echoNext(p),
      kk = R.sail
        ? [
            ['J', 'Fire', 'cannon', (s.rl || 0) / loadTime(), '', twiceNext() ? 'x2' : ''],
            ['K', AMMO[s.ammo || 'round'].n, s.ammo || 'round', 0],
            ['L', 'Hard over', 'wheel', gustLeft() / gustWait()],
            ['I', 'Brace', 'guard', 0],
          ]
        : R.feat && R.feat.K.only
          ? []
          : powers()
            .map(q => q.open && ['UOPY'[q.i], q.nm, q.ic, q.left / q.full, q.c, again === ['s1', 's2', 's3'][q.i] ? 'cue' : two && q.i < 3 ? 'x2' : ''])
            .concat([
              G.shard && (artsOn() ? ['T', SHARDS[G.shard].n, 'shard', 0, EL[SHARDS[G.shard].el].c] : ['T', 'Techniques', G.wk(), 0, '#e9b44a']),
              G.breath && ['H', BREATH[G.breath].n, 'breath', p.br >= breathCost() ? 0 : 1 - p.br / breathCost(), '#c9f3ff'],
            ])
            .filter(Boolean),
      e = this.h.skills;
    setH(e, kk.map(k => `<div${k[5] ? ` class="${k[5]}"` : ''} style="--c:${k[4] || 'var(--paper)'}"><kbd>${k[0]}</kbd>${icon(k[2])}<span>${esc(k[1])}</span><u></u></div>`).join(''));
    kk.forEach((k, i) => {
      const u = e.children[i].lastChild,
        v = Math.round(clamp(k[3], 0, 1) * 40) / 40;
      if (u._v !== v) u.style.transform = `scaleY(${(u._v = v)})`;
    });
  },
  /** The round chart in the corner. Ground colours are worked out once per place. */
  mini() {
    const inn = R.z.kind === 'room';
    if (this.miniOff !== inn) $('radar').hidden = this.miniOff = inn;
    if (inn) return;
    const c = this.h.mini,
      g = this.mg || (this.mg = c.getContext('2d')),
      z = R.z,
      N = 112,
      M = N / 2,
      sc = R.sail ? 3.2 : z.kind === 'world' ? 0.8 : 0.6,
      px = R.p.x / 16,
      py = R.p.y / 16,
      kk = `${px | 0},${py | 0},${sc}`;
    if (!z.mm) {
      z.mm = new Uint32Array(z.w * z.h);
      for (let i = 0; i < z.mm.length; i++) z.mm[i] = packC(tileCol(z.t[i], z.pal[z.kind === 'world' ? z.is[i] : 0]));
    }
    if (kk !== this.miniKey || this.mz !== z) {
      this.miniKey = kk;
      this.mz = z;
      const im = this.mim || (this.mim = g.createImageData(N, N)),
        D = this.mD || (this.mD = new Uint32Array(im.data.buffer)),
        out = packC(z.kind === 'world' ? 0x1d5a86 : 0x14202c);
      for (let y = 0; y < N; y++) {
        const ty = Math.floor(py + (y - M) * sc);
        for (let x = 0; x < N; x++) {
          const tx = Math.floor(px + (x - M) * sc);
          D[y * N + x] = tx >= 0 && ty >= 0 && tx < z.w && ty < z.h ? z.mm[ty * z.w + tx] : out;
        }
      }
    }
    g.putImageData(this.mim, 0, 0);
    const dot = (x, y, col, s = 4, rim) => {
      let dx = (x / 16 - px) / sc,
        dy = (y / 16 - py) / sc;
      const l = hypot(dx, dy);
      if (l > M - 7) {
        if (!rim) return;
        dx *= (M - 7) / l;
        dy *= (M - 7) / l;
      }
      g.fillStyle = '#0a1822';
      g.fillRect((M + dx - s / 2 - 1) | 0, (M + dy - s / 2 - 1) | 0, s + 2, s + 2);
      g.fillStyle = col;
      g.fillRect((M + dx - s / 2) | 0, (M + dy - s / 2) | 0, s, s);
    };
    for (const e of R.ents)
      if (!e.dead && e !== R.p && !e.hidden && !e.pet)
        dot(
          e.x,
          e.y,
          e.kind === 'npc' ? '#f3e8cf' : e.kind === 'boss' ? '#ff5a3c' : e.kind === 'crew' || e.kind === 'ally' ? '#2fc2b2' : e.peace ? '#a9b8c0' : '#ee6a4c',
          e.kind === 'boss' ? 8 : 3,
          e.kind === 'boss',
        );
    if (z === WORLD) {
      if (!R.sail) dot(G.ship.x, G.ship.y, '#fff', 6);
      if (R.sail) for (const v of G.fleet) dot(v.x, v.y, FAC[v.fac].c, 6);
      if (R.sight) dot(R.sight.x, R.sight.y, '#ffe08a', 7, 1);
      if (R.mark) dot(R.mark.x, R.mark.y, '#ffe08a', 7, 1);
      const q = questTarget();
      if (q) dot(q.x, q.y, '#e9b44a', 9, 1);
    }
    // you, as an arrow the way you face
    const a = R.sail ? G.ship.dir : R.p.aim || 0;
    g.save();
    g.translate(M, M);
    g.rotate(a);
    g.fillStyle = '#0a1822';
    g.beginPath();
    g.moveTo(9, 0);
    g.lineTo(-7, 7);
    g.lineTo(-7, -7);
    g.fill();
    g.fillStyle = '#fff';
    g.beginPath();
    g.moveTo(6, 0);
    g.lineTo(-5, 4.5);
    g.lineTo(-5, -4.5);
    g.fill();
    g.restore();
  },
});
