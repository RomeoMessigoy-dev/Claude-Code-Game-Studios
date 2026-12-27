'use strict';
/* PROTOTYPE - NOT FOR PRODUCTION
 * Saltwake interface: page elements over the canvas. Every button here changes real game state. */
const $ = id => document.getElementById(id);
const swatch = (list, cur, a) =>
  list.map(c => `<button class="c ${c === cur ? 'on' : ''}" style="background:${c}" data-a="${a}:${c}" aria-label="colour ${c}"></button>`).join('');
const opts = (list, cur, a) => list.map((c, i) => `<button class="${c === cur ? 'on' : ''}" data-a="${a}:${esc(c)}">${esc(c)}</button>`).join('');
const faces = new Map();
let faceSlot = null;
/** A look ready for its portrait: no weapon in the way of a face. Kept per look. */
function faceLook(look, bare) {
  const k = lookId(look) + (bare ? 'b' : 'w');
  let L = faces.get(k);
  if (!L) {
    if (faces.size > 80) faces.delete(faces.keys().next().value);
    faces.set(k, (L = Object.assign({}, look, { scale: 1, wpn: bare ? null : look.wpn, cape: bare ? null : look.cape })));
  }
  return L;
}
/** Paint a character into a canvas: zoom 2 is a close portrait of the head, zoom 1 the whole figure. */
function portrait(cv, look, an = 'idle', t = 0, zoom = 1) {
  const n = 96,
    close = zoom > 1,
    k = close ? 6 : 2.4,
    oy = close ? 280 : 236,
    P_ = [0, 0];
  if (cv.width !== n) cv.width = cv.height = n;
  const g = cv.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.clearRect(0, 0, n, n);
  const s = (faceSlot = PUP.still(faceSlot, faceLook(look, close), an, { k, oy, t: t + 0.9, th: 0.98 }));
  if (close) {
    RIG.at(RIG.J.C, P_);
    g.drawImage(s.c, 0, 0, s.w, s.h, Math.round(n / 2 - (P_[0] - 176 + s.ox)) - 3, Math.round(n * 0.52 - (P_[1] - oy + s.oy)), s.w, s.h);
  } else g.drawImage(s.c, 0, 0, s.w, s.h, Math.round(n / 2 - s.ox), Math.round(n - 5 - s.oy), s.w, s.h);
}
/** Good news waits until the fighting and the scenes are over, so nothing covers a captain. */
const held = [];
const fightOn = () => !!R.cine || !!(R.boss && !R.boss.dead && !R.boss.gone && !R.boss.peace);
/** Hang a message at the top of the picture and take it down again: as many as fit above the captain's head. */
const putUp = (d, ms) => {
  const T_ = $('toasts');
  if (d.parentNode) clearTimeout(d._x);
  else {
    T_.append(d);
    document.body.classList.add('said');
    const up = innerHeight > innerWidth;
    if (up && G && R.p) UI.track();
    UI.perch();
    while (T_.children.length > (Math.min(innerWidth, innerHeight) < 720 ? 2 : 3)) T_.firstChild.remove();
    if (!UI.open && !UI.talking) while (T_.children.length > 1 && T_.getBoundingClientRect().bottom > innerHeight * (up ? 0.43 : 0.5) - 30) T_.firstChild.remove();
  }
  d._x = setTimeout(() => {
    d.remove();
    if (!T_.firstChild) document.body.classList.remove('said');
  }, ms);
};
/** A short message. The same one twice in a row is counted instead of stacked. */
const toast = (s, k = '', once) => {
  if (once) {
    if (G.flags['t' + once]) return;
    G.flags['t' + once] = 1;
  }
  if (k === 'big' && fightOn()) {
    if (!held.includes(s)) held.push(s);
    return;
  }
  const old = $('toasts').lastElementChild,
    d = old && old._s === s ? old : document.createElement('div');
  if (d === old) {
    d._n = (d._n || 1) + 1;
    d.textContent = `${s} (${d._n})`;
  } else {
    d.className = k;
    d._s = d.textContent = s;
  }
  putUp(d, 3400);
};

const UI = {
  tab: 'map',
  open: false,
  talking: null,
  queue: [],
  cur: null,
  lay: null,
  /** Is the world completely hidden behind a page? */
  covered() {
    return this.open || (!!this.talking && this.talking.cls === 'looks');
  },
  blocking() {
    return this.open || !!this.talking || !$('title').classList.contains('hid');
  },
  key(a) {
    if (this.talking) {
      if (this.talking.key && this.talking.key(a)) {
        In.buf = {};
        return;
      }
      const b = [...$('talk').querySelectorAll('button:not([disabled])')],
        i = b.indexOf(document.activeElement);
      if (a === 'down' || a === 'right') b[(i + 1) % b.length].focus();
      if (a === 'up' || a === 'left') b[(i - 1 + b.length) % b.length].focus();
      if ((a === 'use' || a === 'light') && i >= 0) b[i].click();
      In.buf = {};
      return;
    }
    if (!G || !$('title').classList.contains('hid')) return;
    if (R.cine) {
      if (R.cine.can) R.cine.skip = 1;
      return;
    }
    if (a === 'use2' && !this.open) interact(1);
    if (a === 'menu') this.open ? this.close() : this.menu(this.tab);
    if (a === 'map') this.open ? this.close() : this.menu('map');
    if (a === 'crew') this.open ? this.close() : this.menu('crew');
  },
  bars(b) {
    document.body.classList.toggle('cine', b);
    if (!b) this.sub();
  },
  card(o) {
    const c = $('card');
    c.hidden = !o;
    if (o) {
      c.className = o.fin ? 'fin' : '';
      c.innerHTML = `<h2>${esc(o.a)}</h2>${o.b ? `<p>${esc(o.b)}</p>` : ''}${o.c ? `<p style="color:var(--paper)">${esc(o.c)}</p>` : ''}`;
      c.style.animation = 'none';
      c.offsetWidth;
      c.style.animation = '';
    }
  },
  sub(n, s) {
    $('sub').hidden = !s;
    if (s) $('sub').innerHTML = `${n ? `<b>${esc(n)}</b><br>` : ''}${esc(s)}`;
  },
  /** Darken the screen (1) or let it back in (0), with a line of story in the dark if there is one. */
  fade(v, s) {
    const f = $('fade');
    f.style.opacity = v;
    if (v) f.innerHTML = s ? `<p>${esc(s)}</p>` : '';
  },
  prompt(k) {
    this.pk = k;
  },
  zone() {
    this.hud(1);
    this.miniKey = null;
  },
  mode() {
    PAD.sync();
    this.hud(1);
  },

  /* ---- dialogue ---- */
  /**
   * Queue a conversation: {n name, t subtitle, s line, o options[{t, f}], look}. Options marked `hid` are not listed: the page in
   * `html` has its own buttons for them (data-i). `draw(el)` runs once, `tick(el, dt)` every frame, `key(action)` may take a key
   * for itself, and `keep` holds the page where it was scrolled to.
   */
  talk(o) {
    if (this.talking) {
      this.queue.push(o);
      return;
    }
    const T_ = $('talk'),
      top = o.keep ? this.talkY || 0 : 0;
    this.talking = o;
    document.body.classList.add('talking');
    In.clear();
    PAD.drop();
    T_.hidden = false;
    T_.className = (o.look ? 'face ' : '') + (o.html ? 'rich ' : '') + (o.keep ? 'kept ' : '') + (o.cls || '');
    T_.innerHTML = `<div class="hd">${o.look ? '<canvas></canvas>' : ''}<div><h3>${esc(o.n || '')}</h3>${o.t ? `<div class="t">${esc(o.t)}</div>` : ''}</div></div><div class="bd">${o.html || `<p>${esc(o.s || '')}</p>`}</div><div class="o">${(o.o || [{ t: 'Continue' }]).map((q, i) => (q.hid ? '' : `<button data-i="${i}" ${q.no ? 'disabled' : ''}>${q.ic ? icon(q.ic) : ''}<span>${esc(q.t)}</span></button>`)).join('')}</div>`;
    if (o.look) portrait(T_.querySelector('canvas'), o.look, 'talk', 0.2, 2);
    if (o.draw) o.draw(T_);
    T_.scrollTop = top;
    this.perch();
    T_.onclick = e => {
      const b = e.target.closest('button[data-i]');
      if (!b) return;
      Snd.play('ui');
      const q = (o.o || [{}])[+b.dataset.i];
      this.hush(q && q.f);
    };
    if (!In.touch) {
      const f = T_.querySelector('button:not([disabled])');
      if (f) f.focus({ preventScroll: true });
    }
  },
  /** Messages sit on the shoulder of an open conversation: tell them where that is. */
  perch() {
    if (this.talking && $('toasts').firstChild) $('toasts').style.setProperty('--ty', $('talk').offsetTop + 'px');
  },
  /** Close the conversation, do what was chosen, and go on to the next one waiting. */
  hush(f) {
    this.talkY = $('talk').scrollTop;
    this.talking = null;
    $('talk').hidden = true;
    In.clear();
    if (f) f();
    if (!this.talking && this.queue.length) this.talk(this.queue.shift());
    if (this.talking) return;
    document.body.classList.remove('talking');
    this.hud(1);
  },
  item(o) {
    this.talk({
      n: o.n,
      t: o.el ? 'Bell-shard' : 'New weapon',
      s: o.s,
      html: `<p>${esc(o.s)}</p>${o.toll ? `<p><b>Its toll:</b> ${esc(o.toll)}</p>` : o.w && o.w.sp ? `<p><b>${esc(SPECIAL[o.w.sp])}</b></p>` : ''}`,
      look: o.w ? null : null,
      o: [{ t: 'Take it' }],
    });
  },
  poster() {
    Snd.play('news');
    const s = STYLE[G.wk()].n;
    this.talk({
      n: 'Your price has gone up',
      html: this.posterHtml(),
      draw: t => portrait(t.querySelector('.poster canvas'), G.look, 'idle', 0, 2),
      t:
        G.bounty > 90000
          ? 'The Ledger is sending squadrons now.'
          : G.bounty > 12000
            ? 'The Ledger is sending Collectors now.'
            : 'The Ledger has noticed you.',
      o: [{ t: 'It is a good likeness' }],
    });
  },
  posterHtml() {
    return `<div class="poster"><b>WANTED</b><canvas></canvas><div>${esc(G.name)}${G.title ? `<br><i>"${esc(titleName(G.title))}"</i>` : ''}</div><div class="p">${fmt(G.bounty)}</div><small>By order of the Ledger. Accuracy not guaranteed.</small></div><br>`;
  },

  act(a, v, el) {
    const s = G && G.ship,
      num2 = v.split(',');
    Snd.play('ui');
    switch (a) {
      case 'tab':
        this.menu(v);
        break;
      case 'go':
        if (!this.talking) this.menu(v);
        break;
      case 'open':
        if (!this.talking) this.menu(this.tab);
        break;
      case 'close':
        this.close();
        break;
      case 'use':
        if (this.blocking() || R.cine) break;
        if (LAST.btn()) {
          In.press('use');
          In.release('use');
        } else interact(+v);
        break;
      case 'trk':
        this.tHold = !this.tHold && !$('track').classList.contains('open');
        this.tOpen = 0;
        this.track();
        break;
      case 'zoom': {
        const V = this.chart,
          P = R.z === WORLD ? R.p : R.back && R.back.x ? R.back : G.ship;
        if (v === '0') {
          V.z = 3;
          V.x = P.x / 16 / WORLD.w;
          V.y = P.y / 16 / WORLD.h;
        } else V.z = clamp(V.z * (v === '1' ? 1.6 : 0.625), 1, 5);
        drawChart($('map'), V, this.sel);
        break;
      }
      case 'code':
        this.voyageCode(v);
        break;
      case 'track':
        G.track = v;
        this.body(1);
        break;
      case 'school':
        SCHOOL.follow(v);
        this.body(1);
        break;
      case 'con': {
        const c = G.crew[+v];
        if (!c.on && G.crew.filter(q => q.on).length >= TUNE.crewMax) {
          toast('Three go ashore at most');
          break;
        }
        c.on = !c.on;
        if (!R.sail) placeCrew();
        this.body(1);
        break;
      }
      case 'cmate': {
        const c = G.crew.splice(+v, 1)[0];
        const old = G.crew[0];
        G.crew.unshift(c);
        c.loy = Math.min(100, c.loy + 8);
        old.loy -= 6;
        toast(`${crewDef(c).n} is first mate. ${crewDef(old).n} says that is fine, several times.`);
        this.body(1);
        break;
      }
      case 'ctalk': {
        const c = G.crew[+v],
          D = crewDef(c),
          day = dayOf();
        if (c.dr === day) {
          toast('Enough for one day');
          break;
        }
        c.dr = day;
        c.loy = Math.min(100, c.loy + 4);
        this.close();
        this.talk({
          n: D.n,
          t: `${TRAITS[D.trait]} ${D.role.toLowerCase()}`,
          look: D.look,
          s:
            c.loy < 30
              ? 'I am drinking with you. I am not drinking TO you.'
              : c.loy > 75
                ? rnd.pick([
                    'I would not say this sober: this is the best ship I have been on.',
                    'If it goes wrong tomorrow, it was worth it. Do not make it go wrong.',
                  ])
                : rnd.pick([
                    D.quest + ' There. Now you know.',
                    {
                      fight: 'Give me a real fight and I am happy.',
                      mercy: 'You let people live. Keep doing that.',
                      chaos: 'Can we set fire to something soon?',
                      greed: 'Nice evening. Would be nicer with more coin in it.',
                      secret: 'There are things out here nobody has written down. I want to see them.',
                      loyal: 'You keep your word. That is rarer than gold.',
                    }[D.likes],
                  ]),
          o: [{ t: 'To the crew' }],
        });
        break;
      }
      case 'cq':
        startQuest('c_' + v);
        this.body(1);
        break;
      case 'cerr': {
        const c = G.crew[+num2[0]],
          E = ERRANDS[num2[1]];
        c.away = { k: num2[1], t: G.time + E.h };
        placeCrew();
        derive();
        toast(`${crewDef(c).n} sets off`);
        this.body(1);
        break;
      }
      case 'eq': {
        const i = +num2[0],
          h = +num2[1],
          o = G.eq.indexOf(i);
        if (o >= 0 && o !== h) {
          G.eq[o] = G.eq[h];
        }
        G.eq[h] = i;
        if (G.eq[G.cur] === null || G.eq[G.cur] === undefined) G.cur = h;
        derive();
        this.body(1);
        break;
      }
      case 'sty':
        this.sty = v;
        this.way = 'str';
        this.body(1);
        break;
      case 'way':
        this.way = v;
        this.showWay(1);
        break;
      case 'bind':
        if (G.shard2 === v) G.shard2 = G.shard; // they change places
        G.shard = v;
        G.set = 's';
        derive();
        this.touch();
        this.body(1);
        break;
      case 'voice':
        G.shard2 = G.shard2 === v ? null : v;
        derive();
        this.body(1);
        break;
      case 'tree':
        if (this.tab !== 'skill') {
          this.tree = v;
          this.node = null;
          this.menu('skill');
          break;
        }
      // falls through
      case 'node':
      case 'learn':
      case 'unlearn':
      case 'moves':
        this.skill(a, v);
        break;
      case 'deed':
        this.dg = v;
        this.body(1);
        break;
      case 'who': {
        this.who = this.who === v ? null : v;
        this.body(1);
        const c = $('body').querySelector('.whoc');
        if (c) c.scrollIntoView({ block: 'nearest', behavior: G.opt.fx === 0 ? 'auto' : 'smooth' });
        break;
      }
      case 'find':
        this.fg = v;
        this.body();
        break;
      case 'look':
        this.peek(v);
        break;
      case 'onmap': {
        const I = WORLD.info[v];
        this.menu('map');
        this.sel = v;
        this.chart.z = 2.2;
        this.chart.x = I.cx / 16 / WORLD.w;
        this.chart.y = I.cy / 16 / WORLD.h;
        this.body();
        break;
      }
      case 'reskill':
        // asked twice, because putting it all back together takes a while
        if (el.dataset.sure) this.skill(a, v);
        else {
          el.dataset.sure = 1;
          el.textContent = 'Press again to take all of it back';
        }
        break;
      case 'breath':
        G.breath = v;
        if (R.p) R.p.brHome = null;
        this.body(1);
        break;
      case 'title':
        G.title = v;
        this.body(1);
        break;
      case 'lhull':
        s.hullC = v;
        this.body(1);
        break;
      case 'lsail':
        s.sailC = v;
        this.body(1);
        break;
      case 'flag':
        G.flag.s = +v;
        this.body(1);
        break;
      case 'flagc':
        G.flag.c = v;
        this.body(1);
        break;
      case 'rep': {
        const c = this.repCost();
        if (G.coin < c) {
          toast('Not enough coin');
          break;
        }
        G.coin -= c;
        s.hp = myShipStat().hp;
        this.body(1);
        break;
      }
      case 'upg': {
        const l = s.up[v] | 0,
          c = UPG[v].c * (l + 1);
        if (G.coin >= c && l < 6) {
          G.coin -= c;
          s.up[v] = l + 1;
          if (v === 'hull') s.hp = myShipStat().hp;
          Snd.play('metal');
        }
        this.body(1);
        break;
      }
      case 'buy':
        if (G.coin >= SHIPS[v].cost) {
          G.coin -= SHIPS[v].cost;
          s.cls = v;
          s.hp = myShipStat().hp;
          placeShipAt(R.isl);
          Snd.play('level');
          toast(`A ${SHIPS[v].n.toLowerCase()}. Yours.`, 'big');
        }
        this.body(1);
        break;
      case 'opt':
        G.opt[num2[0]] = +num2[1];
        this.applyOpt();
        this.body(1);
        break;
      case 'save':
        toast(save() ? 'Saved' : 'This browser will not keep the save after you close it');
        break;
      case 'wipe':
        this.close();
        this.talk({
          n: 'Abandon this voyage?',
          s: 'The save is deleted and cannot be brought back.',
          o: [
            { t: 'Keep sailing' },
            {
              t: 'Delete it and start again',
              f: () => {
                Store.del('save');
                G = null;
                location.reload();
              },
            },
          ],
        });
        break;
      case 'tlay':
        this.close();
        PAD.edit();
        break;
      default:
        Title.act(a, v, el);
    }
  },

  applyOpt() {
    Snd.set(G.opt.snd, G.opt.mus, G.opt.loud);
    document.body.dataset.txt = G.opt.txt || 0;
  },
  /** Carry a voyage to another phone or keep a copy: the save as text. */
  voyageCode(v) {
    if (v === 'out') {
      save();
      const s = 'SW1.' + btoa(unescape(encodeURIComponent(JSON.stringify(Store.get('save') || G))));
      const shown = ok =>
        this.talk({
          n: ok ? 'Voyage code copied' : 'Your voyage code',
          html: `<p>${ok ? 'Paste it somewhere safe, such as a note.' : 'Press and hold the box to copy it.'} Anyone with this code can play from here.</p><textarea id="vc" readonly rows="4">${s}</textarea>`,
          o: [{ t: 'Done' }],
        });
      this.close();
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(s).then(() => shown(true), () => shown(false));
      else shown(false);
      return;
    }
    const inGame = !!G;
    if (inGame) this.close();
    this.talk({
      n: 'Use a voyage code',
      html: `<p>Paste the code here.${inGame ? ' Your current voyage will be set aside, and can be taken back from the title screen.' : ''}</p><textarea id="vc" rows="4" autocapitalize="off" autocorrect="off" spellcheck="false"></textarea>`,
      o: [
        {
          t: 'Sail from this code',
          f: () => {
            const s = readCode($('vc').value);
            if (!s) {
              this.talk({ n: 'That code does not work', s: 'It may have been cut short. Copy the whole thing and try again.', o: [{ t: 'Back' }] });
              return;
            }
            WASH.over(function* () {
              shelveSave();
              Store.set('save', s);
              yield* setOut(s, false);
              toast(`Welcome back, ${s.name}`, 'big');
            }, 1);
          },
        },
        { t: 'Never mind' },
      ],
    });
  },
  /** Show the right on-screen buttons for the moment. */
  touch() {
    PAD.sync();
  },
};
/*
 * A tap that opens a dialog or menu is followed by the browser's own click at the same place, which used to land on
 * whatever had just appeared under the finger and choose it. A click only counts where its press began.
 */
const readCode = c => {
  try {
    const m = String(c).replace(/\s+/g, '').match(/^SW1\.([A-Za-z0-9+/=]+)$/);
    return m ? mendSave(JSON.parse(decodeURIComponent(escape(atob(m[1]))))) : null;
  } catch (e) {
    return null;
  }
};
const layerOf = t => (t && t.closest && t.closest('#talk,#menu,#title,#tedit,#touch,#hud')) || document.body;
let pressLayer = null,
  pressTalk = null;
addEventListener(
  'pointerdown',
  e => {
    pressLayer = layerOf(e.target);
    pressTalk = UI.talking;
  },
  true,
);
addEventListener(
  'click',
  e => {
    if (!e.detail) return; // keyboard and assistive clicks have no press
    const L = layerOf(e.target);
    if (pressLayer && (L !== pressLayer || (L.id === 'talk' && pressTalk !== UI.talking))) {
      e.stopPropagation();
      e.preventDefault();
    }
  },
  true,
);
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (!b || b.disabled) return;
  Snd.unlock();
  const i = b.dataset.a.indexOf(':');
  UI.act(b.dataset.a.slice(0, i), b.dataset.a.slice(i + 1), b);
});
addEventListener(
  'pointerdown',
  e => {
    if (e.pointerType === 'touch' && !In.touch) {
      In.touch = true;
      if (G) PAD.sync();
    }
    if (R.cine && R.cine.can) R.cine.skip = 1;
  },
  true,
);
const tileCol = (t, p) => {
  p = p || {};
  switch (t) {
    case 0:
      return 0x1d5a86;
    case 1:
      return 0x3b9fb5;
    case 2:
      return p.sand;
    case 3:
      return p.g1;
    case 4:
    case 11:
      return p.path;
    case 5:
      return p.rock;
    case 6:
      return 0xa57d55;
    case 7:
      return shade(p.g1 || 0x888888, 0.2);
    case 9:
      return 0xff7b2e;
    case 10:
      return 0xa8d2e8;
    case 12:
      return p.g1;
    case T.BLD:
      return p.roof || 0x8a4a3a;
    case T.FIELD:
      return mixC(p.path || 0x8a6a4a, 0x5a3b28, 0.6);
    case T.TILE:
      return p.tile ? rgb(p.tile[0]) : p.path;
    case T.STEP:
      return shade(p.path || 0xcccccc, 0.1);
    default:
      return shade(p.rock || 0x333344, -0.4);
  }
};
