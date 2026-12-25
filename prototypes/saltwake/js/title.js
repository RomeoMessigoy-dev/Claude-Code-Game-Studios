/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake title: the first screen, the making of a captain in six short pages, and the wave that carries you from one place to
   the next. Everything offered here is really used by the game: see newG in main.js. */
'use strict';

/* ---------- the wave between two places ---------- */
const WASH = (() => {
  const TIPS = [
    'Raise your guard just before a blow lands. That is a parry, and what follows it hits hardest.',
    'Dodge at the very last instant and the world slows down for everyone but you.',
    'End a string of blows with a heavy one. After two, three or four, it is a different blow.',
    'Jump in the middle of a string and you take them up with you.',
    'Amber on the ground can be blocked. Red cannot, so move.',
    'A foe with a mark over their head is ready to be finished. Stand close and strike.',
    'Notice boards have paid work on them, and it changes every day.',
    'The tavern hears things. Buy somebody a drink.',
    'Block while you sprint and you slide: under shots, and through ankles.',
    'Bubbles far out on dark water mean something went down there. Swim out and dive for it.',
    'Every main island has a lookout with a ladder. Somebody ought to go up it.',
    'Land from high up and keep moving, and you roll out of it.',
    'Circle a foe and you keep your eyes on them. Walk away for a moment and you turn and run.',
    'Every main island has a landmark, and something to find when you stand in front of it.',
    'A tavern bed mends you, and lets you choose between morning and dark.',
    'A crew has opinions. What you do in front of them is what they think of you.',
    'Wind behind you is speed. Wind in your face is arithmetic.',
    'Granny Thumb teaches breaths. She is on Hermit’s Thumb, and she is expecting you.',
  ];
  let el = null,
    st = null,
    n = 0;
  const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  function build() {
    el = document.createElement('div');
    el.id = 'wash';
    el.innerHTML = '<canvas></canvas><p></p>';
    document.body.append(el);
  }
  /** Water up to `lv` of the screen (0 none, 1 all of it), t seconds in. */
  function paint(lv, t) {
    const c = el.firstChild,
      w = innerWidth,
      h = innerHeight,
      W = Math.max(120, Math.round(w / (Math.min(w, h) / 200))),
      H = Math.round((W * h) / w);
    if (c.width !== W || c.height !== H) {
      c.width = W;
      c.height = H;
    }
    const g = c.getContext('2d');
    g.clearRect(0, 0, W, H);
    const base = H * (1 - lv) - 14 * (1 - lv),
      line = (x, k) => Math.round(base + k * 7 + Math.sin(x * 0.045 + t * 5 + k) * 6 + Math.sin(x * 0.11 - t * 7 + k * 2) * 3);
    ['#eafcff', '#7fd8dc', '#2f9fb2', '#1a6d88', '#0f4560', '#0d2230'].forEach((q, k) => {
      g.fillStyle = q;
      g.beginPath();
      g.moveTo(0, H);
      for (let x = 0; x <= W; x += 2) {
        const y = line(x, k * (k > 3 ? 1.7 : 0.8));
        g.lineTo(x, y);
        g.lineTo(x + 2, y);
      }
      g.lineTo(W, H);
      g.fill();
    });
    for (let i = 0; i < 30; i++) {
      const u = (hash2(i, 3) + t * (0.12 + 0.2 * hash2(i, 5))) % 1,
        y = H - u * H * 1.05,
        x = Math.round(hash2(i, 1) * W + Math.sin(t * 2 + i) * 3);
      if (y < line(x, 4) + 6) continue;
      const r = 1 + ((i * 7) % 3);
      g.fillStyle = i % 3 ? '#1d5f7a' : '#2f8fa0';
      g.fillRect(x, Math.round(y), r, r);
    }
  }
  const smoothly = u => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
  function loop() {
    if (!st) return;
    const now = performance.now(),
      t = now / 1000;
    if (st.ph === 'up') {
      const u = Math.min(1, (now - st.t) / 520);
      if (st.calm) el.style.opacity = u;
      paint(st.calm ? 1.08 : smoothly(u) * 1.08, t);
      if (u >= 1) {
        st.ph = 'hold';
        st.t = now;
        el.classList.add('full');
        // one more frame, so the water is on the screen before the page is busy
        setTimeout(work, 30);
      }
    } else if (st.ph === 'hold') {
      paint(1.08, t);
      // the water stays until everything behind it is drawn, though not for ever
      try {
        if (st.done && !more(now + 13)) {
          const busy = G && R.p && AHEAD.settle(now + 13);
          if (now >= st.t && (!busy || now > st.t + 2200)) {
            st.ph = 'down';
            st.t = now;
          }
        }
      } catch (e) {
        console.error(e);
        st.ph = 'down';
        st.t = now;
      }
    } else {
      const u = Math.min(1, Math.max(0, now - st.t) / 620);
      if (st.calm) el.style.opacity = 1 - u;
      else paint((1 - smoothly(u)) * 1.08, t);
      if (u > 0) el.classList.remove('full');
      if (u >= 1) return end();
    }
    requestAnimationFrame(loop);
  }
  /** Do each of these; one that answers with a generator is worth doing in steps. */
  function* all(...fs) {
    for (const f of fs) {
      const r = f();
      if (r && r.next) yield* r;
    }
  }
  /** Start on what is to happen behind the water. */
  function work() {
    if (!st || st.done) return;
    st.done = 1;
    st.it = all(st.fn);
    st.t = Math.max(performance.now(), st.t + (st.tip ? 1100 : 60));
  }
  /** Go on with it until the time is up. Returns true while there is more. */
  function more(until) {
    while (st.it) {
      const it = st.it;
      st.it = null; // if it breaks, the water still runs off
      if (!it.next().done) st.it = it;
      if (performance.now() >= until) break;
    }
    return !!st.it;
  }
  function end() {
    el.hidden = true;
    el.classList.remove('full');
    st = null;
  }
  /** Let a wave cover the screen, do fn behind it, and let it run off again. With tip there is a line to read meanwhile. */
  function over(fn, tip) {
    if (st) {
      // one is already on its way: do this as well when it gets here
      if (!st.done) {
        const f = st.fn;
        st.fn = () => all(f, fn);
      } else if (st.ph === 'hold') {
        const was = st.it;
        st.it = all(() => was, fn);
      } else for (const _ of all(fn));
      return;
    }
    if (!el) build();
    st = { fn, tip, ph: 'up', t: performance.now(), calm: calm(), done: 0 };
    el.hidden = false;
    el.style.opacity = st.calm ? 0 : 1;
    el.lastChild.textContent = tip ? TIPS[(n++ + Math.floor(Date.now() / 60000)) % TIPS.length] : '';
    Snd.play('water', 0.6);
    // a page that is not being drawn (in the background, or in a test) still gets where it was going
    setTimeout(() => {
      if (st && !st.done) {
        work();
        try {
          more(Infinity);
        } finally {
          st.ph = 'down';
        }
      }
    }, 1400);
    requestAnimationFrame(loop);
  }
  return {
    over,
    TIPS,
    /** A wave is somewhere on the screen. */
    get on() {
      return !!st;
    },
    /** The water covers everything: nobody can see the game, so it waits. */
    get full() {
      return !!st && (st.ph === 'hold' || (st.ph === 'down' && performance.now() < st.t));
    },
  };
})();

/** What each way of fighting starts with. */
const FIRST_WEP = { blade: 'cutlass', heavy: 'oar', spear: 'boathook', fists: 'wraps', gun: 'flintlock' };

const Title = (() => {
  const ISLES3 = ['brinehook', 'thistledown', 'tombola'],
    HOURS = { brinehook: 10.5, thistledown: 7.6, tombola: 19 },
    FLAGC = LIVERY.flag,
    SAILC = LIVERY.sail,
    HULLC = LIVERY.hull,
    FIRST = ['Rowan', 'Wren', 'Sable', 'Juniper', 'Cass', 'Ines', 'Bram', 'Odile', 'Fen', 'Tamsin', 'Corin', 'Marlow', 'Esme', 'Jory', 'Nell', 'Ansel', 'Ottoline', 'Perrin', 'Isolde', 'Cato', 'Bix', 'Linnet'],
    LAST = ['Tide', 'Gale', 'Harker', 'Saltby', 'Quay', 'Fairwind', 'Pike', 'Thorne', 'Ashdown', 'Larkspur', 'Reeve', 'Halyard', 'Brine', 'Fathom', 'Locke', 'Wilder', 'Blackwater', 'Merrow', 'Sixpence', 'Hollow'],
    CREWS = ['Late Arrivals', 'Wet Matches', 'Unpaid Debts', 'Second Helpings', 'Loose Cannons', 'Polite Society', 'Paper Crowns', 'Low Expectations', 'Tuesday Mutiny', 'Borrowed Thunder', 'Good Intentions', 'Kettle Thieves', 'Usual Suspects', 'Long Way Round'],
    SHIPN = ['Second Try', 'Honest Mistake', 'Wet Blanket', 'Maybe Tomorrow', 'Unsinkable Too', 'Borrowed Time', 'Good Excuse', 'Loud Mary', 'Patience', 'Plan B', 'Crumb', 'Gull’s Regret', 'Fair Warning', 'Quiet Life'],
    /* what you were wearing when the sea gave you back */
    DRESS = {
      pirate: { outfit: 'long coat', topC: '#2f7f80', top2: '#f0e2c0', pants: '#3b4262', boots: '#4a3226', gloves: 0, sash: '#c0304a', cape: 0, skirt: 0, hat: 'bandana', hatC: '#c0304a', acc: 'earring', acc2: 'none', emblem: 0 },
      ledger: Object.assign({ gloves: '#2a2438', sash: 0, cape: 0, skirt: 0, hat: 'officer', acc: 'none', acc2: 'none' }, LEDGER),
    },
    WAS = {
      pirate: {
        n: 'A pirate',
        l: [['price', `${fmt(ORIGIN.pirate.bounty)} on your head already`], ['ship', 'Pirate crews at sea let you pass, until you have crossed enough of them'], ['anchor', 'Ledger ships hunt you once your price tops 1,500']],
      },
      ledger: {
        n: 'A Ledger officer',
        l: [['coin', `${ORIGIN.ledger.coin} coin of back pay, on top of the 40 in your boot`], ['ship', 'Ledger ships let you pass while they think well of you'], ['blade', 'Every pirate crew afloat would like a word']],
      },
    },
    HERO = () =>
      OF({ skin: '#e8bb92', hair: 'tail', hairC: '#b5452c', eye: '#3f7f4a', face: 'grin', outfit: 'long coat', topC: '#7a2236', top2: '#f0e2c0', pants: '#2a2438', boots: '#4a3226', gloves: '#5b4a3a', hat: 'captain', hatC: '#2a2438', stance: 2 }),
    THEME = { id: 'title', root: 98, scale: SC.dor, bpm: 74, prog: [0, 5, 3, 4], lead: 'triangle', dens: 0.42 };
  let S = null, // the sea
    V = null, // how the picture is laid out just now
    t0 = 0,
    now = 0,
    last = 0,
    hour = 17.9,
    page = null,
    at = -1, // which page of the captain, -1 for the title
    crew = null,
    livery = null;
  const put = (id, cls, html) => {
    const T_ = $('title');
    T_.innerHTML = `<canvas id="tart"></canvas><i id="safe"></i>${html}`;
    T_.className = cls;
    T_.scrollTop = 0;
    V = null;
    S = S || VISTA.scene();
  };

  /* ---------- the picture behind everything ---------- */
  /** Where things go: the lettering above, the ship clear of the buttons, all in the picture's own pixels. */
  function layOut() {
    const T_ = $('title'),
      w = T_.clientWidth || innerWidth,
      h = T_.clientHeight || innerHeight,
      f = $('safe') ? getComputedStyle($('safe')) : null,
      st = f ? parseFloat(f.paddingTop) || 0 : 0,
      sl = f ? parseFloat(f.paddingLeft) || 0 : 0,
      ar = w / h,
      up = ar < 1,
      near = at === 3 ? 0.68 : 1; // the camera comes closer while you are painting the ship
    let W = up ? Math.max(300, Math.round(560 * ar)) : Math.max(560, Math.round(277 * ar));
    W = Math.round(W * near);
    const H = Math.round(W / ar),
      k = w / W,
      o = { w, h, W, H, k, up };
    if (at === 3) Object.assign(o, up ? { hz: Math.round(H * 0.27), wl: Math.round(H * 0.395), sx: W * 0.5 } : { hz: Math.round(H * 0.5), wl: Math.round(H * 0.78), sx: W * 0.22 });
    else if (up) Object.assign(o, { hz: Math.round(H * 0.5), wl: Math.round(H * 0.64), sx: W * 0.52, isles: [['peak', W * 0.56], ['harbour', -20]], bell: [W * 0.14, H * 0.5 + 34] });
    else Object.assign(o, { hz: Math.round(H * 0.6), wl: Math.round(H * 0.84), sx: W * 0.76, isles: [['arch', -14], ['harbour', W * 0.5 - 28], ['peak', W * 0.82]], bell: [W * 0.555, H * 0.6 + 24] });
    if (at === 3) o.isles = [['arch', W * 0.62], ['harbour', -30]];
    const L = VISTA.letters();
    o.lx = up ? Math.round((W - L.w) / 2) : Math.round((sl + 14) / k);
    o.ly = Math.round((st + (up ? h * 0.035 + 12 : 12)) / k) + L.up;
    // the words under the lettering start where it ends
    T_.style.setProperty('--ly', Math.round((o.ly + 16) * k) + 'px');
    T_.style.setProperty('--lw', Math.round(L.w * k) + 'px');
    return o;
  }
  function sea(t) {
    const c = $('tart');
    if (!c) return;
    const T_ = $('title');
    if (!V || V.w !== T_.clientWidth || V.h !== T_.clientHeight) V = layOut();
    if (c.width !== V.W || c.height !== V.H) {
      c.width = V.W;
      c.height = V.H;
    }
    const home = at < 0,
      n = home ? hour + t * 0.1 : at === 3 ? 10.4 : hour + t * 0.1;
    S.draw(c.getContext('2d'), V.W, V.H, t, {
      hour: n,
      hz: V.hz,
      wl: V.wl,
      ship: { o: livery, x: V.sx, crew },
      isles: V.isles,
      bell: V.bell,
      gulls: at === 3 ? 2 : 4,
      logo: home ? { x: V.lx, y: V.ly, rise: clamp((t - t0 - 0.15) / 1.7, 0, 1), level: 0.4 } : null,
    });
  }

  /* ---------- the first screen ---------- */
  const where = s => {
    const q = s.pos || {},
      n = (ISLES[s.home] || ISLES.brinehook).n;
    return q.sail ? `at sea, near ${n}` : `ashore on ${n}`;
  };
  /** A saved voyage, as a picture of who it belongs to and a line about where they are. */
  const berth = (s, a, k, cls) =>
    `<button class="bth ${cls}" data-a="${a}"><canvas width="96" height="96"></canvas><span><b>${esc(k)}</b><i>${esc(s.name)}, level ${s.lvl}</i><small>Day ${Math.floor((s.time || 0) / 24) + 1}, ${esc(where(s))}</small></span></button>`;

  const T_ = {
    o: null,
    /** The title. With `ask`, the question that comes before a new voyage takes the place of an old one. */
    show(ask) {
      const s = mendSave(Store.get('save')),
        b = mendSave(Store.get('bak'));
      close();
      at = -1;
      const menu = ask && s
        ? `<div class="askp"><p><b>Start again?</b> ${esc(s.name)}, level ${s.lvl}, will be set aside. You can take that voyage back from this screen until you start another.</p><button class="go" data-a="home:1">Keep sailing as ${esc(s.name)}</button><button data-a="new:2">Start a new voyage</button></div>`
        : `${s ? berth(s, 'cont:1', 'Continue', 'go') : ''}<button class="${s ? '' : 'go big'}" data-a="new:1">${icon('ship')}<span>New voyage</span></button><div class="lks">${b ? `<button data-a="unshelve:1">Take back ${esc(b.name)}, level ${b.lvl}</button>` : ''}<button data-a="code:in">Voyage code</button><button data-a="tset:1">Settings</button></div>`;
      put('title', `${ask ? 'still ' : ''}${s ? 'has' : ''}`, `<div class="tl"><h1>Saltwake</h1><p class="tg">The bell that kept the tide is at the bottom of the sea. A piece of it is in your chest.</p><div class="tm">${menu}</div></div>`);
      const c = $('title').querySelector('.bth canvas');
      if (c && s) portrait(c, s.look, 'idle', 0, 2);
      // your own ship and your own people, if you have any yet
      livery = s ? { cls: s.ship.cls, hullC: s.ship.hullC, sailC: s.ship.sailC, flagS: s.flag.s, flagC: s.flag.c } : { cls: 'brig', hullC: '#6b3a30', sailC: '#f3dfc0', flagS: 0, flagC: '#1b1330' };
      crew = [{ look: Object.assign({}, s ? s.look : HERO(), { wpn: null }), act: 'idle_proud', th: 0.35 }];
      const mates = s ? (s.crew || []).filter(q => !q.away).map(q => (CREW[q.id] || q.def || {}).look) : [CREW.bette.look, CREW.maro.look, CREW.zuzu.look];
      mates.filter(Boolean).slice(0, 4).forEach((L, i) => crew.push({ look: Object.assign({}, L, { wpn: null }), act: ['arms', 'look', 'idle', 'idle'][i], th: [0.7, 0.5, 0.9, 0.3][i] }));
      if (!ask) t0 = now;
      else t0 = -9;
      tune();
    },
    /** One frame of whatever is on the screen; t is in seconds. */
    draw(t) {
      const dt = clamp(t - now, 0, 0.1);
      now = t;
      if (document.hidden) return;
      Snd.music(THEME, 0);
      Snd.tick();
      // thirty pictures a second is plenty for a view, and half the battery
      if (t - last > 0.03 || t < last) {
        last = t;
        if (!page || !page.solid) sea(t);
      }
      if (page && page.tick) page.tick(dt, t);
    },
    /** Put the whole thing away: the game is starting. */
    shut() {
      close();
      S = V = crew = null;
      $('title').innerHTML = '';
      $('title').className = 'hid';
    },
    /** Begin making a captain. */
    creator() {
      if (!this.o) this.o = blank();
      crew = null;
      put('title', 'mk', '<div class="vg"><header><button data-a="back:1" aria-label="Back">' + icon('back') + '</button><h2></h2><nav></nav></header><main></main><footer><button data-a="crand:1">' + icon('dice') + '<span>Surprise me</span></button><button class="go" data-a="cnext:1"></button></footer></div>');
      at = -1;
      turn(0);
    },
    /** Which page of the captain is open. */
    get at() {
      return at;
    },
    turn: n => turn(n),
    go() {
      const o = this.o;
      return setOut(
        newG({
          name: o.name.trim() || 'Rowan Tide',
          crewName: o.crewName.trim() || 'Late Arrivals',
          ship: o.ship.trim() || 'Second Try',
          look: Object.assign({}, o.look),
          sty: o.sty,
          start: o.start,
          origin: o.origin,
          flag: o.flag,
          flagC: o.flagC,
          sail: o.sail,
          hull: o.hull,
          diff: o.diff,
        }),
        true,
      );
    },
    act(a, v) {
      const o = this.o;
      if (WASH.on) return; // already on the way somewhere
      switch (a) {
        case 'tset':
          settings();
          break;
        case 'topt': {
          const [k, n] = v.split(','),
            s = Store.get('save');
          Store.set('opt', Object.assign(Store.get('opt') || {}, { [k]: +n }));
          if (s && s.opt) {
            s.opt[k] = +n;
            Store.set('save', s);
          }
          tune();
          settings(1);
          break;
        }
        case 'new':
          if (v === '1' && Store.get('save')) this.show(true);
          else WASH.over(() => this.creator());
          break;
        case 'home':
          this.show();
          break;
        case 'cont': {
          const s = mendSave(Store.get('save'));
          if (s) WASH.over(() => setOut(s, false), 1);
          break;
        }
        case 'unshelve': {
          const s = Store.get('save'),
            b = mendSave(Store.get('bak'));
          if (!b) break;
          WASH.over(() => {
            if (s) Store.set('bak', s);
            else Store.del('bak');
            return setOut(b, false);
          }, 1);
          break;
        }
        case 'back':
          if (at > 0) turn(at - 1);
          else WASH.over(() => this.show());
          break;
        case 'cnext':
          if (at < PAGES.length - 1) turn(at + 1);
          else this.act('start', 1);
          break;
        case 'cstep':
          turn(+v);
          break;
        case 'start':
          Snd.play('bell');
          WASH.over(() => this.go(), 1);
          break;
        case 'crand':
          // on the first page and the last, a whole stranger; in between, only what that page is about
          if (at <= 0 || at === PAGES.length - 1) {
            anyone(o);
            turn(PAGES.length - 1);
          } else {
            PAGES[at].any(o);
            turn(at);
          }
          break;
        case 'cname':
          o.name = nameFor();
          type('cnm', o.name);
          break;
        case 'ccrew':
          o.crewName = other(CREWS, o.crewName);
          type('ccn', o.crewName);
          break;
        case 'cship':
          o.ship = other(SHIPN, o.ship);
          type('csn', o.ship);
          break;
        case 'corigin':
          // a change of history is a change of clothes, unless you have already dressed yourself
          if (!o.dressed || o.origin === v) {
            Object.assign(o.look, DRESS[v]);
            o.dressed = 0;
          }
          o.origin = v;
          touchLook(o.look);
          turn(at);
          break;
        case 'csty':
          o.sty = v;
          arm();
          if (page && page.set) page.set(1);
          break;
        case 'cstart':
          o.start = v;
          turn(at);
          break;
        case 'cflag':
          o.flag = +v;
          turn(at);
          break;
        case 'cflagc':
          o.flagC = v;
          turn(at);
          break;
        case 'csail':
          o.sail = v;
          turn(at);
          break;
        case 'chull':
          o.hull = v;
          turn(at);
          break;
        case 'cdiff':
          o.diff = +v;
          turn(at);
          break;
      }
    },
  };

  /* ---------- settings, before there is a voyage to keep them in ---------- */
  const prefs = () => {
      const s = Store.get('save');
      return Object.assign({ snd: 0.6, mus: 0.5, txt: 0 }, Store.get('opt'), s && s.opt);
    },
    tune = () => {
      const o = prefs();
      Snd.set(o.snd, o.mus, o.loud);
      document.body.dataset.txt = o.txt || 0;
    };
  /** The few settings that matter before you sail; the rest are in the game's own menu. */
  function settings(again) {
    const o = prefs(),
      row = (k, l, q) => `<div class="op"><b>${l}</b><div class="seg">${q.map(([v, n]) => `<button class="${(o[k] || 0) === v ? 'on' : ''}" data-a="topt:${k},${v}" aria-pressed="${(o[k] || 0) === v}">${n}</button>`).join('')}</div></div>`,
      html = `${row('snd', 'Effects', [[0, 'Off'], [0.3, 'Low'], [0.6, 'Mid'], [1, 'High']])}${row('mus', 'Music', [[0, 'Off'], [0.25, 'Low'], [0.5, 'Mid'], [1, 'High']])}${navigator.audioSession ? row('loud', 'When the phone is on silent', [[0, 'Stay quiet'], [1, 'Play anyway']]) : ''}${row('txt', 'Text size', [[0, 'Normal'], [1, 'Large'], [2, 'Larger']])}`;
    if (again && UI.talking) $('talk').querySelector('.bd').innerHTML = html;
    else UI.talk({ n: 'Settings', html, o: [{ t: 'Done' }] });
  }

  /* ---------- a captain ---------- */
  const other = (L, not) => rnd.pick(L.filter(q => q !== not)),
    nameFor = () => `${other(FIRST)} ${other(LAST)}`,
    type = (id, s) => {
      if ($(id)) $(id).value = s;
    };
  function blank() {
    const o = {
      name: '',
      crewName: '',
      ship: '',
      sty: 'blade',
      start: 'brinehook',
      origin: 'pirate',
      flag: 0,
      flagC: FLAGC[0],
      sail: SAILC[0],
      hull: HULLC[0],
      diff: 1,
      dressed: 0,
      look: OF(
        Object.assign(
          {
            skin: rnd.pick(['#f3d2b3', '#c98d5e', '#95603f']),
            hair: rnd.pick(['swept', 'tail', 'curls', 'spikes']),
            hairC: rnd.pick(['#3a2418', '#c0304a', '#17121f']),
            eye: '#2a1c30',
            face: 'calm',
            accC: '#e9b44a',
            scar: 'none',
            beard: 'none',
            tattoo: 'none',
            build: 1,
            stance: 0,
          },
          DRESS.pirate,
        ),
      ),
    };
    o.look.wpn = WEAPONS[FIRST_WEP[o.sty]].look;
    return o;
  }
  /** Somebody else entirely, from the hat to the hull. */
  function anyone(o) {
    o.origin = rnd.chance(0.6) ? 'pirate' : 'ledger';
    PAGES[1].any(o);
    if (o.origin === 'ledger' && rnd.chance(0.6)) {
      Object.assign(o.look, DRESS.ledger);
      o.dressed = 0;
    }
    o.name = nameFor();
    PAGES[2].any(o);
    PAGES[3].any(o);
    PAGES[4].any(o);
  }
  function arm() {
    const o = T_.o;
    o.look.wpn = WEAPONS[FIRST_WEP[o.sty]].look;
    touchLook(o.look);
  }
  function close() {
    if (page && page.drop) page.drop();
    page = null;
  }
  /** Open page n of the captain. Turning to the page that is already open only refreshes it. */
  function turn(n) {
    const o = T_.o,
      el = $('title').querySelector('.vg'),
      was = at;
    if (!el) return;
    n = clamp(n, 0, PAGES.length - 1);
    const m = el.querySelector('main'),
      y = n === was ? m.scrollTop : 0,
      P = PAGES[n];
    close();
    at = n;
    V = null;
    livery = { cls: 'skiff', hullC: o.hull, sailC: o.sail, flagS: o.flag, flagC: o.flagC };
    crew = crew || [{ act: 'idle_proud', th: 0.4 }];
    crew[0].look = Object.assign({}, o.look, { wpn: null });
    arm();
    el.className = 'vg ' + P.k;
    el.querySelector('h2').textContent = P.n;
    el.querySelector('nav').innerHTML = PAGES.map((q, i) => `<button data-a="cstep:${i}" class="${i === n ? 'on' : i < n ? 'ok' : ''}" ${i === n ? 'aria-current="step"' : ''} aria-label="${esc(q.t)}">${icon(q.ic)}<span>${esc(q.t)}</span></button>`).join('');
    el.querySelector('footer .go').innerHTML = n < PAGES.length - 1 ? '<span>Next</span>' : `${icon('ship')}<span>Set sail</span>`;

    m.innerHTML = P.html(o);
    page = P.on ? P.on(m, o) : null;
    m.scrollTop = y;
    if (n !== was) {
      m.classList.remove('nx', 'pv_');
      void m.offsetWidth;
      m.classList.add(n > was ? 'nx' : 'pv_');
    }
  }
  const field = (id, k, name, ph, max, v, dice) =>
    `<label class="fld"><span>${name}</span><span class="in"><input id="${id}" maxlength="${max}" value="${esc(v)}" placeholder="${esc(ph)}" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done"><button type="button" data-a="${dice}:1" aria-label="Suggest another">${icon('dice')}</button></span></label>`;
  const listen = (m, id, f) => {
    const e = m.querySelector('#' + id);
    e.oninput = () => f(e.value);
    e.onkeydown = q => q.key === 'Enter' && e.blur();
  };

  /* ---------- pictures for the pages ---------- */
  let slot = null;
  const small = new Map();
  /** A quiet beach on the morning after. gy is where their feet are. */
  function beach(g, W, H, t, gy, bare) {
    const key = `${W}x${H}x${gy}${bare === true ? 'b' : ''}`;
    let q = small.get(key);
    if (!q) {
      if (small.size > 3) small.clear();
      small.set(key, (q = { c: mkCanvas(W, H), sh: Math.round(gy - H * 0.13), hz: Math.round(gy - H * 0.36) }));
      const k = q.c.getContext('2d'),
        L = VISTA.light(9.2),
        r = RNG(5),
        im = k.createImageData(W, H),
        D = new Uint32Array(im.data.buffer),
        B = VISTA.BAYER;
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          const b = B[(y & 3) * 4 + (x & 3)];
          let c;
          if (y < q.hz) {
            const u = (0.3 + 0.7 * (y / q.hz)) * 5.99,
              i = Math.floor(u);
            c = mixC(L.sky[i], L.sky[i + 1], Math.floor((u - i) * 5 + b) / 5);
          } else if (y < q.sh) {
            const u = (y - q.hz) / (q.sh - q.hz);
            c = mixC(mixC(L.sea[2], L.sea[1], Math.floor(u * 5 + b) / 5), 0x8fe0d8, u > 0.6 ? Math.floor((u - 0.6) * 9 + b) / 5 : 0);
          } else {
            const u = Math.min(1, (y - q.sh) / (H * 0.3));
            c = mixC(0xf0dfae, 0xd9bd84, Math.floor(u * 5 + b) / 5);
            if (y < q.sh + H * 0.045) c = mixC(c, 0xb59a6a, 0.45);
          }
          D[y * W + x] = VISTA.abgr(c);
        }
      k.putImageData(im, 0, 0);
      const cl = VISTA.cloud(Math.round(Math.min(150, W * 0.6)), Math.round(Math.min(46, H * 0.2)), 44);
      VISTA.tint(cl, [null, ...L.cl]);
      k.drawImage(cl.c, Math.round(W * 0.52), Math.round(q.hz - cl.h - H * 0.12));
      const isle = VISTA.SHORE.arch();
      VISTA.tint(isle, [null, L.hz[0], L.hz[1], L.hz[1], L.hz[1], L.hz[1], L.hz[1], L.hz[1]]);
      k.drawImage(isle.c, Math.round(-W * 0.02 - 16), q.hz - isle.h + 1);
      for (let i = 0; i < (W * H) / 260; i++) {
        const y = q.sh + 6 + r() * (H - q.sh);
        ARCH.F(k, r.chance(0.5) ? 0xc9ab70 : 0xfbeec4, r.i(0, W), y, r.i(1, 2), 1);
      }
      // what is left of the last ship
      const w = THING.wreck.art({ x: 40, y: 40 });
      if (bare !== true) k.drawImage(w.c, Math.round(W - w.c.width * 0.72), Math.round(q.sh + H * 0.075 - w.c.height + 14));
    }
    g.drawImage(q.c, 0, 0);
    // the sea comes up the sand and thinks better of it
    const k = Math.sin(t * 0.8) * 3;
    for (let x = 0; x < W; x += 2) {
      const y = Math.round(q.sh + k + Math.sin(x * 0.06 + t * 0.5) * 2 + Math.sin(x * 0.17 - t) * 1.2);
      g.fillStyle = '#8fe0d8';
      g.fillRect(x, q.sh - 4, 2, Math.max(0, y - q.sh + 4));
      g.fillStyle = '#ffffff';
      g.fillRect(x, y, 2, 2);
    }
    g.fillStyle = '#ffffff';
    for (let i = 0; i < 12; i++) {
      const u = hash2(i, 2);
      if (Math.sin(t * 2 + i * 1.9) > 0.2) g.fillRect(Math.round(hash2(i, 7) * W), Math.round(q.hz + 3 + u * (q.sh - q.hz - 8)), 3 + ((i * 5) % 6), 1);
    }
  }
  /** You as you would have been, with the company you kept behind you. */
  function past(cv, k, o, t) {
    const W = 150,
      H = 156,
      up = Math.max(0, Math.round((W * cv.clientHeight) / (cv.clientWidth || 1)) - H),
      g = cv.getContext('2d');
    if (cv.width !== W || cv.height !== H + up) {
      cv.width = W;
      cv.height = H + up;
    }
    g.setTransform(1, 0, 0, 1, 0, up);
    const F = ARCH.F,
      L = VISTA.light(k === 'pirate' ? 18.9 : 9);
    for (let y = -up; y < 104; y += 2) {
      const u = ((y + up) / (104 + up)) * 5.99,
        i = Math.floor(u);
      F(g, mixC(L.sky[i], L.sky[i + 1], u - i), 0, y, W, 2);
    }
    F(g, L.sea[1], 0, 104, W, 20);
    for (let i = 0; i < 16; i++) F(g, L.sea[0], (hash2(i, 1) * W + t * 3) % W, 105 + hash2(i, 2) * 14, 6 + (i % 5) * 2, 1);
    if (k === 'pirate') {
      // a deck at sundown
      F(g, 0x3a2418, 14, -up, 7, 130 + up);
      F(g, 0x7a5436, 15, -up, 4, 130 + up);
      const c = FLAGS(o.flag, o.flagC, 62, 42, t);
      g.drawImage(c, 22, 10);
      F(g, 0x4a2c1c, 0, 108, W, 4);
      for (let x = 6; x < W; x += 16) F(g, 0x5b3a28, x, 112, 4, 14);
      F(g, 0x8a5f3e, 0, 126, W, 30);
      for (let y = 126; y < H; y += 6) F(g, 0x6b4630, 0, y, W, 1);
    } else {
      // a sea wall, white and square
      for (let y = 44; y < 126; y += 12)
        for (let x = -((y / 12) & 1) * 11; x < W; x += 22) {
          F(g, 0xb9c2d0, x, y, 22, 12);
          F(g, 0xdfe5ec, x + 1, y + 1, 20, 9);
        }
      for (let x = 0; x < W; x += 30) F(g, 0xdfe5ec, x, 34, 18, 11);
      const c = FLAGS(3, '#26315a', 46, 62, t, 1);
      g.drawImage(c, 14, 50);
      F(g, 0x8f9bb0, 0, 126, W, 30);
      for (let y = 126; y < H; y += 8) F(g, 0x76839a, 0, y, W, 1);
    }
    g.fillStyle = 'rgba(16,12,34,.34)';
    g.beginPath();
    g.ellipse(92, 144, 27, 7, 0, 0, TAU);
    g.fill();
    const X = Object.assign({}, o.look, k === o.origin ? null : DRESS[k], { wpn: null });
    slot = PUP.still(slot, X, k === 'ledger' ? 'idle_proud' : STANCES[o.look.stance | 0], { k: 3.4, t: k === o.origin ? t : 1, th: 0.98, wind: k === 'pirate' ? 0.5 : 0 });
    g.drawImage(slot.c, 0, 0, slot.w, slot.h, Math.round(92 - slot.ox), Math.round(144 - slot.oy), slot.w, slot.h);
  }
  /** A flag in the wind (or hanging, with down), w by h pixels. */
  let flagC_ = null;
  function FLAGS(n, col, w, h, t, down) {
    const c = (flagC_ = flagC_ || mkCanvas(80, 80)),
      g = c.getContext('2d'),
      base = rgb(col),
      f = FLAG[n % FLAG.length],
      m = lumOf(base) > 0.62 ? 0x2a1d14 : 0xf3ead6;
    g.clearRect(0, 0, 80, 80);
    const R_ = Math.min(w, h) * 0.42;
    for (let x = 0; x < w; x++)
      for (let y = 0; y < h; y++) {
        const u = down ? y / h : x / w,
          s = Math.sin(u * 6 - t * 5),
          d = Math.round(s * 2.4 * u),
          e = f((x - w / 2) / R_, (y - h / 2) / R_) && Math.abs(x - w / 2) < R_ * 1.1 && Math.abs(y - h / 2) < R_ * 1.1,
          q = shade(e ? m : base, Math.cos(u * 6 - t * 5) * u * 0.22);
        g.fillStyle = css(q);
        g.fillRect(down ? x + 2 + d : x, down ? y : y + 6 + d, 1, 1);
      }
    return c;
  }
  const lumOf = c => ((c >> 16) * 0.3 + ((c >> 8) & 255) * 0.59 + (c & 255) * 0.11) / 255;

  /** An island as a picture postcard, put together from the things that really stand on it. */
  function card(cv, id) {
    const W = 320,
      H = 176,
      g = cv.getContext('2d'),
      D = ISLES[id],
      L = VISTA.light(HOURS[id]),
      F = ARCH.F,
      r = RNG(strHash(id)),
      hz = 92,
      gy = 118;
    cv.width = W;
    cv.height = H;
    const im = g.createImageData(W, H),
      P = new Uint32Array(im.data.buffer),
      g0 = rgb(D.g[0]),
      g1 = rgb(D.g[1]);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const b = VISTA.BAYER[(y & 3) * 4 + (x & 3)],
          bank = gy + Math.sin(x * 0.021 + 1) * 5 + Math.sin(x * 0.06) * 1.6;
        let c;
        if (y < hz) {
          const u = (y / hz) * 5.99,
            i = Math.floor(u);
          c = mixC(L.sky[i], L.sky[i + 1], Math.floor((u - i) * 5 + b) / 5);
        } else if (y < bank - 7) c = mixC(L.sea[1], L.sea[0], Math.floor(((y - hz) / 30) * 4 + b) / 4);
        else if (y < bank) c = rgb(D.sand);
        else c = Math.sin(x * 0.03 + y * 0.12) + b * 0.8 > 0.9 ? g1 : g0;
        P[y * W + x] = VISTA.abgr(c);
      }
    g.putImageData(im, 0, 0);
    const s = VISTA.sunAt(HOURS[id]);
    THING._.oval(g, L.sun, W * (id === 'brinehook' ? 0.86 : 0.8), id === 'brinehook' ? 24 : hz - 12, 9);
    for (let i = 0; i < 3; i++) {
      const q = VISTA.cloud(r.i(60, 110), r.i(18, 32), r.i(1, 90));
      VISTA.tint(q, [null, ...L.cl]);
      g.drawImage(q.c, Math.round(i * W * 0.36 + r.i(-10, 20)), r.i(8, 44));
    }
    for (let i = 0; i < 30; i++) F(g, L.crest, r.i(0, W), hz + 2 + r.i(0, 14), r.i(3, 9), 1);
    const at = (p, x, y) => p && g.drawImage(p.c, Math.round(x + p.ox * 2), Math.round(y + p.oy * 2)),
      tree = (tt, x, y, v) => at(WILD.tree({ tt, isl: id, v, c: D.tc, x: 0, y: 0 }), x, y),
      T0 = D.trees;
    tree(T0[0], W * 0.47, gy + 12, 1);
    tree(T0[1], W * 0.955, gy + 10, 0);
    at(TOWNS.paint({ i: 3, w: 5, a: {} }, id), W * 0.7, gy + 22);
    at(THING.land.art(WILD.landmark(id)), W * 0.22, gy + 34);
    // grass, and the way in
    for (let i = 0; i < 60; i++) {
      const x = r.i(0, W),
        y = r.i(gy + 26, H);
      F(g, shade(g1, -0.16), x, y, 1, 2);
      F(g, shade(g0, 0.14), x + 1, y - 1, 1, 2);
    }
    if (L.a > 0.02) {
      g.globalAlpha = L.a * 0.8;
      g.fillStyle = css(L.amb);
      g.fillRect(0, gy - 8, W, H);
      g.globalAlpha = 1;
    }
    return s;
  }

  /* ---------- how each weapon really compares ---------- */
  const RATE = (() => {
    const q = {};
    for (const k in STYLE) {
      const s = STYLE[k],
        L = s.l.map(i => MV[i]),
        far = m => (/proj/.test(m.k) ? 170 : m.rg);
      q[k] = [
        // damage for each blow, the light string and the heavy counting the same
        (L.reduce((a, m) => a + m.d, 0) / L.length + MV[s.h].d * (MV[s.h].n || 1)) / 2,
        L.length / L.reduce((a, m) => a + m.w + m.r, 0),
        L.reduce((a, m) => a + far(m), 0) / L.length,
      ];
    }
    const top = [0, 1, 2].map(i => Math.max(...Object.values(q).map(v => v[i])));
    for (const k in q) q[k] = q[k].map((v, i) => clamp(v / top[i], 0.12, 1));
    return q;
  })();
  const PLAYED = { blade: ['bl1', 'bl2', 'bl3', 'blh'], heavy: ['hv1', 'hv2', 'hv3'], spear: ['sp1', 'sp2', 'sp3', 'spd'], fists: ['fi1', 'fi2', 'fi4', 'fi3', 'fih'], gun: ['gu1', 'gu2', 'gu3', 'guh'] };
  /** Somebody practising on a straw aunt, with the game's own blows and the game's own sparks. */
  function practice(cv, o) {
    const g = cv.getContext('2d'),
      e = { x: 26, y: 0, z: 0, f: 1, rad: 7, look: null, an: { nm: 'bl1', key: '', phase: 0, th: 0, mir: 1, sty: 'blade' }, mv: null, st: 'idle', tr: null };
    /* The sparks here are not the world's: its own lists are put aside for as long as this takes. */
    const own = [[], [], []],
      inside = fn => (...a) => {
        const w = [R.fx, R.parts, R.decals];
        [R.fx, R.parts, R.decals] = own;
        try {
          return fn(...a);
        } finally {
          [own[0], own[1], own[2]] = [R.fx, R.parts, R.decals];
          [R.fx, R.parts, R.decals] = w;
        }
      };
    let i = 0,
      t = 0,
      clock = 0,
      hit = 9,
      struck = 0,
      loud = 0,
      acc = 1,
      W = 0,
      H = 0,
      s = null,
      big = null;
    /* o.list the moves to show, o.from where they come from: 'run' (out of a sprint or a dodge) or 'air' */
    const shown = i => (MV[i].show ? Object.assign({}, MV[i], MV[i].show) : MV[i]),
      list = () => o.list || PLAYED[o.sty] || STYLE[o.sty].l,
      kind = m => m.hk || HIT_KIND[o.sty] || (o.sty === 'heavy' || o.sty === 'fists' ? 'blunt' : o.sty === 'blade' ? 'cut' : 'pierce'),
      long = () => o.sty === 'anchor', // needs a good deal more room than anybody else
      gap = m => (/proj|do/.test(m.k) ? 54 : clamp(m.off > 30 ? m.off : (m.rg || 40) * (m.dst || 0.86), 25, long() ? 62 : 46)),
      more = m => (m.mt ? (m.mt[0] - 1) * m.mt[1] : 0);
    const reset = say => {
      i = t = struck = 0;
      loud = say ? list().length : 0;
      e.tr = null;
      e.z = 0;
      big = Object.assign({}, o.look);
      for (const L of own) L.length = 0;
    };
    reset(0);
    return {
      set: reset,
      drop() {
        for (const L of own) L.length = 0;
      },
      tick: inside(dt => {
        clock += dt;
        t += dt;
        hit += dt;
        const m = shown(list()[i]),
          far = /proj|do/.test(m.k),
          aunt = 26 + Math.max(...list().map(k => gap(shown(k)))),
          last = i === list().length - 1,
          run = o.from === 'run' && !i,
          hold = more(m),
          end = m.w + hold + m.r + (last ? 0.75 : 0.02);
        // a step in for the short ones, a step back for the long ones, and all the way from the edge out of a run
        const home = aunt - gap(m),
          come = clamp(t / Math.max(0.05, m.w), 0, 1);
        if (run) e.x = home - 58 * (1 - come) * (1 - come * 0.3);
        else e.x += (home - e.x) * Math.min(1, dt * 16);
        if (o.from === 'air') e.z = 20 + Math.sin(clock * 5) * 2;
        if (struck < (m.mt ? m.mt[0] : 1) && t >= m.w + (m.mt ? struck * m.mt[1] : 0)) {
          struck++;
          hit = 0;
          const v = { x: aunt, y: 0, z: o.from === 'air' ? 6 : 0, rad: 6, look: null };
          const had = R.fx.length;
          VFX.hit(v, 0, m, EL[m.el || STYLE[o.sty].el || 'steel'], kind(m), !!m.big);
          for (let k = had; k < R.fx.length; k++) R.fx[k].r *= 0.6;
          if (far) VFX.streaks(e.x + 16, 0, 16, 0, 8, 380, ['#ffd98a', '#fff', '#ff8a3c'], 1, 0.16);
          if (loud > 0) Snd.hit(kind(m) === 'pierce' ? 'cut' : kind(m), !!m.big, i + struck);
        }
        if (t > end) {
          t = struck = 0;
          i = (i + 1) % list().length;
          loud--;
          if (loud > 0) Snd.swing(o.sty, !!MV[list()[i]].big);
        }
        VFX.stepParts(dt);
        VFX.stepFx(dt);
        if ((acc += dt) < 0.03) return;
        acc = 0;
        const w = cv.parentNode.clientWidth,
          h = cv.parentNode.clientHeight;
        if (!w || !h) return;
        // the same size as in the game: two pixels to a unit, with nothing but whole pixels
        const u = Math.max(1, Math.min(w / (long() ? 236 : 176), h / 122)),
          Wn = Math.ceil(w / u),
          Hn = Math.ceil(h / u);
        if (W !== Wn || H !== Hn) {
          W = cv.width = Wn;
          H = cv.height = Hn;
        }
        g.imageSmoothingEnabled = false;
        g.setTransform(1, 0, 0, 1, 0, 0);
        const gy = Math.round(H * 0.82),
          ox = Math.round(W / 2 - (long() ? 20 + aunt : 100));
        beach(g, W, H, clock, gy, true);
        const blot = (x, q = 1) => {
          g.fillStyle = 'rgba(16,12,34,.3)';
          g.beginPath();
          g.ellipse(ox + x * 2, gy, 17 * q, 5 * q, 0, 0, TAU);
          g.fill();
        };
        blot(e.x, e.z ? 0.7 : 1);
        blot(aunt);
        const q = THING.dummy.art({ x: 0, y: 0 }),
          a = hit < 1 ? Math.sin(hit * 26) * Math.exp(-hit * 5.5) * (m.big ? 0.34 : 0.2) : 0;
        g.save();
        g.translate(ox + aunt * 2, gy);
        g.rotate(a);
        g.drawImage(q.c, Math.round(q.ox * 2), Math.round(q.oy * 2));
        g.restore();
        const P = e.an,
          active = t < m.w + hold + m.r * 1.02;
        P.nm = m.an;
        P.sty = o.sty;
        P.phase = strikePhase(t, m.w, m.r, hold, m.mt ? m.mt[1] * ((ANIM[m.an] || {}).cyc || 1) : 0);
        P.key = i + '|' + m.an;
        e.look = big;
        e.mv = m;
        e.st = active ? 'atk' : 'idle';
        s = PUP.still(s, big, active ? m.an : 'ready', { k: 2, t: clock, th: 0.12, armed: 1, phase: P.phase });
        P.th = 0.12;
        VFX.follow(e, clock);
        g.setTransform(2, 0, 0, 2, ox, gy);
        VFX.drawTrail(g, e, 0, 0, 0, clock);
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.drawImage(s.c, 0, 0, s.w, s.h, Math.round(ox + e.x * 2 - s.ox), Math.round(gy - s.oy - e.z * 2), s.w, s.h);
        g.setTransform(2, 0, 0, 2, ox, gy);
        VFX.drawTrail(g, e, 0, 0, 1, clock);
        VFX.drawParts(g, 0, 0, 0);
        VFX.drawFx(g, 0, 0);
        VFX.drawParts(g, 0, 0, 1);
        g.setTransform(1, 0, 0, 1, 0, 0);
      }),
    };
  }

  /* ---------- the pages ---------- */
  const sw = (L, cur, cmd) => `<div class="cs">${L.map(c => `<button class="c ${c === cur ? 'on' : ''}" style="background:${c}" data-a="${cmd}:${c}" aria-label="colour ${c}" aria-pressed="${c === cur}"></button>`).join('')}</div>`;
  const PAGES = [
    {
      k: 'who',
      t: 'Past',
      n: 'Who washed ashore?',
      ic: 'name',
      html: o =>
        `${field('cnm', 'name', 'Your name', 'Rowan Tide', 18, o.name, 'cname')}<div class="two">${['pirate', 'ledger']
          .map(k => `<button class="pst ${o.origin === k ? 'on' : ''}" data-a="corigin:${k}" aria-pressed="${o.origin === k}"><canvas></canvas><b>${WAS[k].n}</b><ul>${WAS[k].l.map(([i, s]) => `<li>${icon(i)}<span>${esc(s)}</span></li>`).join('')}</ul></button>`)
          .join('')}</div>`,
      on(m, o) {
        listen(m, 'cnm', v => (o.name = v));
        const C = [...m.querySelectorAll('.pst canvas')],
          K = ['pirate', 'ledger'];
        let acc = 1,
          t = 0;
        C.forEach((c, i) => past(c, K[i], o, 1));
        return {
          tick(dt) {
            t += dt;
            if ((acc += dt) < 0.06) return;
            acc = 0;
            const i = K.indexOf(o.origin);
            past(C[i], K[i], o, t);
          },
        };
      },
      any(o) {
        o.name = nameFor();
      },
    },
    {
      k: 'mir',
      t: 'Looks',
      n: 'What do they look like?',
      ic: 'face',
      html: () => '<div></div>',
      on(m, o) {
        const P = LOOKS.panel(m.firstChild, o.look, {
          scene: beach,
          on() {
            o.dressed = 1;
            crew[0].look = Object.assign({}, o.look, { wpn: null });
          },
        });
        return { solid: 1, tick: dt => P.tick(dt), drop: P.drop };
      },
      any(o) {
        LOOKS.anyone(o.look);
        o.look.emblem = 0;
        o.dressed = 1;
        arm();
      },
    },
    {
      k: 'arm',
      t: 'Weapon',
      n: 'How do you fight?',
      ic: 'blade',
      html: () =>
        `<div class="stg"><canvas></canvas></div><div class="sty" role="group" aria-label="Weapon">${Object.keys(FIRST_WEP)
          .map(k => `<button data-a="csty:${k}">${icon(k)}<span>${STYLE[k].n}</span></button>`)
          .join('')}</div><div class="wd"></div>`,
      on(m, o) {
        const P = practice(m.querySelector('canvas'), o),
          mark = () => {
            m.querySelectorAll('.sty button').forEach(b => {
              const y = b.dataset.a === 'csty:' + o.sty;
              b.classList.toggle('on', y);
              b.setAttribute('aria-pressed', y);
            });
            const w = WEAPONS[FIRST_WEP[o.sty]];
            m.querySelector('.wd').innerHTML = `<p>${esc(STYLE[o.sty].blurb)}</p>${['Power', 'Speed', 'Reach'].map((n, i) => `<div class="rt"><span>${n}</span><i style="--v:${RATE[o.sty][i].toFixed(2)}"></i></div>`).join('')}<p class="dim">You wash up holding: ${esc(w.n)}. ${esc(w.d)}</p>`;
          };
        mark();
        return {
          solid: 1,
          tick: P.tick,
          drop: P.drop,
          set(say) {
            mark();
            P.set(say);
          },
        };
      },
      any(o) {
        o.sty = other(Object.keys(FIRST_WEP), o.sty);
        arm();
      },
    },
    {
      k: 'hul',
      t: 'Ship',
      n: 'What do you sail under?',
      ic: 'ship',
      html: o =>
        `<div class="gap"></div><div class="yd">${field('ccn', 'crewName', 'Your crew', 'Late Arrivals', 24, o.crewName, 'ccrew')}${field('csn', 'ship', 'Your ship', 'Second Try', 20, o.ship, 'cship')}<h4>Flag</h4><div class="fl">${FLAG_NAMES.map((n, i) => `<button class="${o.flag === i ? 'on' : ''}" data-a="cflag:${i}" aria-label="${esc(n)}" aria-pressed="${o.flag === i}"><canvas width="46" height="36"></canvas></button>`).join('')}</div>${sw(FLAGC, o.flagC, 'cflagc')}<h4>Sails</h4>${sw(SAILC, o.sail, 'csail')}<h4>Hull</h4>${sw(HULLC, o.hull, 'chull')}</div>`,
      on(m, o) {
        listen(m, 'ccn', v => (o.crewName = v));
        listen(m, 'csn', v => (o.ship = v));
        m.querySelectorAll('.fl canvas').forEach((c, i) => c.getContext('2d').drawImage(FLAGS(i, o.flagC, 42, 28, 0.6), 2, -2));
        return null;
      },
      any(o) {
        o.crewName = other(CREWS, o.crewName);
        o.ship = other(SHIPN, o.ship);
        o.flag = rnd.i(0, FLAG.length - 1);
        o.flagC = rnd.pick(FLAGC);
        o.sail = rnd.pick(SAILC);
        o.hull = rnd.pick(HULLC);
      },
    },
    {
      k: 'isl',
      t: 'Shore',
      n: 'Where did you wash up?',
      ic: 'map',
      html: o =>
        `<div class="sho">${ISLES3.map(i => {
          const D = ISLES[i];
          return `<button class="${o.start === i ? 'on' : ''}" data-a="cstart:${i}" aria-pressed="${o.start === i}"><canvas></canvas><span><b>${esc(D.n)}</b><i>${esc(D.cul)}</i><small>${D.lvl > 1 ? 'Rougher: pirates run it, and the fights start a little harder' : 'A gentle place to begin'}</small></span></button>`;
        }).join('')}</div>`,
      on(m) {
        m.querySelectorAll('.sho canvas').forEach((c, i) => {
          const id = ISLES3[i];
          if (!CARD[id]) {
            const q = mkCanvas(8, 8);
            card(q, id);
            CARD[id] = q;
          }
          c.width = CARD[id].width;
          c.height = CARD[id].height;
          c.getContext('2d').drawImage(CARD[id], 0, 0);
        });
        return null;
      },
      any(o) {
        o.start = other(ISLES3, o.start);
      },
    },
    {
      k: 'ded',
      t: 'Ready',
      n: 'Is this you?',
      ic: 'quest',
      html(o) {
        const led = o.origin === 'ledger',
          name = o.name.trim() || 'Rowan Tide',
          cr = o.crewName.trim() || 'Late Arrivals',
          row = (i, ic, k, v) => `<button class="ln" data-a="cstep:${i}">${icon(ic)}<span><small>${k}</small><b>${esc(v)}</b></span><u>Change</u></button>`;
        return `${
          led
            ? `<div class="poster led"><b>COMMISSION</b><canvas></canvas><div>${esc(name)}</div><p>is a Collector of the Ledger, second class, and may be relied upon in most weathers.</p><small>Lapsed. Presumed drowned.</small></div>`
            : `<div class="poster"><b>WANTED</b><canvas></canvas><div>${esc(name)}<br><i>of the ${esc(cr)}</i></div><div class="p">${fmt(ORIGIN.pirate.bounty)}</div><small>By order of the Ledger. Accuracy not guaranteed.</small></div>`
        }<div class="sum">${row(0, 'name', 'Captain', name)}${row(2, o.sty, STYLE[o.sty].n, WEAPONS[FIRST_WEP[o.sty]].n)}${row(3, 'ship', 'Ship and crew', `${o.ship.trim() || 'Second Try'}, ${cr}`)}${row(4, 'map', 'Washed up on', ISLES[o.start].n)}<h4>How rough should it be?</h4><div class="seg">${['Gentle', 'Fair', 'Merciless'].map((n, i) => `<button class="${o.diff === i ? 'on' : ''}" data-a="cdiff:${i}" aria-pressed="${o.diff === i}">${n}</button>`).join('')}</div><p class="dim">${['Blows hurt less, and fewer foes come at you at once.', 'As it was meant.', 'Blows hurt more, and nobody waits their turn.'][o.diff]} You can change this at any time.</p></div>`;
      },
      on(m, o) {
        const c = m.querySelector('.poster canvas');
        portrait(c, o.look, 'idle', 0, 2);
        return null;
      },
    },
  ];
  const CARD = {};
  T_.flag = FLAGS;
  T_.practice = practice;
  T_.RATE = RATE;

  return T_;
})();
