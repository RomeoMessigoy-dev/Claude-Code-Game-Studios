'use strict';
/* Saltwake interface: DOM over canvas. Every button here changes real game state. */
const $ = id => document.getElementById(id);
const swatch = (list, cur, a) =>
  list.map(c => `<button class="c ${c === cur ? 'on' : ''}" style="background:${c}" data-a="${a}:${c}" aria-label="colour ${c}"></button>`).join('');
const opts = (list, cur, a) => list.map((c, i) => `<button class="${c === cur ? 'on' : ''}" data-a="${a}:${esc(c)}">${esc(c)}</button>`).join('');
/** Paint a character portrait into a canvas. */
function portrait(cv, look, an = 'idle', t = 0, zoom = 1, flash) {
  cv.width = cv.height = 48 / zoom;
  const g = cv.getContext('2d');
  g.clearRect(0, 0, 99, 99);
  const L = Object.assign({}, look, { scale: 1.3, wpn: zoom > 1 ? null : look.wpn });
  delete L._id;
  const s = charFrame(L, an, t, flash);
  g.drawImage(s.c, 24 / zoom + s.ox - (zoom > 1 ? 2 : 0), (zoom > 1 ? 52 : 45) / zoom + s.oy + (zoom > 1 ? 20 : 0));
}
const toast = (s, k = '', once) => {
  if (once) {
    if (G.flags['t' + once]) return;
    G.flags['t' + once] = 1;
  }
  const T_ = $('toasts'),
    d = document.createElement('div');
  d.className = k;
  d.textContent = s;
  T_.append(d);
  while (T_.children.length > (innerWidth < 720 ? 2 : 3)) T_.firstChild.remove();
  setTimeout(() => d.remove(), 3400);
};

const UI = {
  tab: 'map',
  open: false,
  talking: null,
  queue: [],
  cur: null,
  lay: null,
  blocking() {
    return this.open || !!this.talking || !$('title').classList.contains('hid');
  },
  key(a) {
    if (this.talking) {
      const b = [...$('talk').querySelectorAll('button')],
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
    if (s) $('sub').innerHTML = `<b>${esc(n)}</b><br>${esc(s)}`;
  },
  fade(v) {
    $('fade').style.opacity = v;
  },
  prompt(k) {
    this.pk = k;
  },
  zone() {
    this.hud(1);
    this.miniKey = null;
  },
  mode() {
    this.touch();
    this.hud(1);
  },

  /* ---- dialogue ---- */
  /** Queue a conversation: {n name, t subtitle, s line, o options[{t, f}], look}. */
  talk(o) {
    if (this.talking) {
      this.queue.push(o);
      return;
    }
    this.talking = o;
    In.clear();
    const T_ = $('talk');
    T_.hidden = false;
    T_.innerHTML = `${o.look ? '<canvas></canvas>' : ''}<h3>${esc(o.n || '')}</h3>${o.t ? `<div class="t">${esc(o.t)}</div>` : ''}${o.html || `<p>${esc(o.s || '')}</p>`}<div class="o">${(o.o || [{ t: 'Continue' }]).map((q, i) => `<button data-i="${i}" ${q.no ? 'disabled' : ''}>${esc(q.t)}</button>`).join('')}</div>`;
    if (o.look) portrait(T_.querySelector('canvas'), o.look, 'talk', 0.2, 2);
    if (o.draw) o.draw(T_);
    T_.scrollTop = 0;
    T_.onclick = e => {
      const b = e.target.closest('button[data-i]');
      if (!b) return;
      Snd.play('ui');
      const q = (o.o || [{}])[+b.dataset.i];
      this.talking = null;
      T_.hidden = true;
      In.clear();
      if (q && q.f) q.f();
      if (!this.talking && this.queue.length) this.talk(this.queue.shift());
    };
    if (!In.touch) {
      const f = T_.querySelector('button');
      if (f) f.focus();
    }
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

  /* ---- hud ---- */
  hud(force) {
    if (!G || !R.p) return;
    const p = R.p,
      now = R.t;
    if (!force && now - (this.ht || 0) < 0.08) return;
    this.ht = now;
    const sail = R.sail,
      s = G.ship,
      hp = sail ? s.hp : p.hp,
      mx = sail ? myShipStat().hp : p.max;
    $('hud').hidden = false;
    $('hnm').textContent = sail ? s.name : G.name;
    $('hlv').textContent = 'Lv ' + G.lvl;
    $('bhp').style.transform = `scaleX(${clamp(hp / mx, 0, 1)})`;
    $('thp').textContent = `${Math.ceil(hp)} / ${Math.round(mx)}`;
    const alt = R.z.kind === 'reef' ? p.air : p.stam < 99 && !sail ? p.stam : null;
    $('bbr').style.transform = `scaleX(${sail ? clamp(1 - s.rl / 2.3, 0, 1) : alt !== null && alt !== undefined ? alt / 100 : (p.br || 0) / 100})`;
    $('bbr').style.background = alt !== null && !sail ? (alt < 30 ? '#ff7d5a' : '#c9f3ff') : '';
    $('bul').style.transform = `scaleX(${sail ? clamp(1 - (R.gustCd || 0) / 5, 0, 1) : (p.ult || 0) / 100})`;
    $('bul').parentNode.classList.toggle('ready', !sail && p.ult >= 100);
    $('coins').innerHTML =
      `<span><b>${fmt(G.coin)}</b> coin</span><span><s>${fmt(G.bounty)}</s> price</span><span>${String(Math.floor(hourOf())).padStart(2, '0')}:${String(Math.floor((hourOf() % 1) * 6) * 10).padStart(2, '0')}</span>`;
    const id = G.track,
      q = id && G.quests[id],
      T_ = R.trial;
    $('track').innerHTML = T_
      ? `<b>${esc(T_.L.t)}</b>${T_.got} of ${T_.L.n}, ${Math.ceil(T_.t)}s left`
      : R.raid
        ? `<b>Defend ${ISLES[R.raid.id].n}</b>Wave ${R.raid.wave} of ${R.raid.max}`
        : sail && !q
          ? ''
          : q && !q.done && qDef(id).s[q.s]
            ? `<b>${esc(qDef(id).n)}</b>${esc(qDef(id).s[q.s].d)}${qDef(id).s[q.s].n > 1 ? ` (${q.c}/${qDef(id).s[q.s].n})` : ''}`
            : '';
    const b = R.boss && !R.boss.dead ? R.boss : R.eel;
    $('boss').hidden = !b;
    document.body.classList.toggle('has-boss', !!b);
    if (b) {
      $('bnm').textContent = b.n;
      $('bbh').style.transform = `scaleX(${clamp(b.hp / b.max, 0, 1)})`;
      const ph = b.B
        ? b.B.ph
            .slice(1)
            .map(x => `<s style="left:${x.hp * 100}%"></s>`)
            .join('')
        : '';
      if (this.bph !== ph) $('bbp').innerHTML = this.bph = ph;
      $('bbo').style.transform = `scaleX(${b.st === 'stagger' ? 1 : clamp((b.po || 0) / (b.poMax || 1), 0, 1)})`;
      $('bmv').textContent = b.st === 'stagger' ? 'Staggered: hit hard now' : R.moveName && R.moveName.t > 0 ? R.moveName.s : '';
    }
    $('combo').innerHTML = R.combo > 2 && !sail ? `${R.combo}<small>hits</small>` : '';
    const D = G.shard && SHARDS[G.shard],
      sv = D && G.shards[G.shard];
    if (!In.touch) {
      const kk = sail
        ? [
            ['J', 'Fire abeam', s.rl / 2.3],
            ['K', AMMO[s.ammo || 'round'].n, 0],
            ['L', 'Hard over', (R.gustCd || 0) / 5],
            ['I', 'Brace', 0],
            ['E', 'Land / board', 0],
          ]
        : D
          ? [
              ['U', D.m[0].nm, (p.cd.s1 || 0) / D.m[0].cd],
              ['O', sv.lv < 2 ? 'Mastery 2' : D.m[1].nm, (p.cd.s2 || 0) / D.m[1].cd],
              ['P', sv.lv < 4 ? 'Mastery 4' : D.m[2].nm, (p.cd.s3 || 0) / D.m[2].cd],
              ['Y', sv.lv < 3 ? 'Mastery 3' : D.u.nm, 1 - (p.ult || 0) / 100],
              ['H', G.breath ? BREATH[G.breath].n : 'No breath yet', G.breath ? 1 - p.br / BREATH[G.breath].cost : 1],
            ]
          : G.breath
            ? [['H', BREATH[G.breath].n, 1 - p.br / BREATH[G.breath].cost]]
            : [];
      $('skills').innerHTML = kk.map(k => `<div><kbd>${k[0]}</kbd>${esc(k[1])}<i style="transform:scaleY(${clamp(k[2], 0, 1)})"></i></div>`).join('');
    } else {
      const set = (a, v, rd) => {
        const e = $('t_' + a);
        if (e) {
          e.querySelector('u').style.transform = `scaleY(${clamp(v, 0, 1)})`;
          e.classList.toggle('rd', !!rd);
        }
      };
      if (!sail && D) {
        set('s1', (p.cd.s1 || 0) / D.m[0].cd);
        set('s2', sv.lv < 2 ? 1 : (p.cd.s2 || 0) / D.m[1].cd);
        set('s3', sv.lv < 4 ? 1 : (p.cd.s3 || 0) / D.m[2].cd);
        set('ult', sv.lv < 3 ? 1 : 1 - p.ult / 100, p.ult >= 100);
      }
      if (!sail) set('breath', G.breath ? 1 - p.br / BREATH[G.breath].cost : 1);
      else {
        set('light', s.rl / 2.3);
        set('dodge', (R.gustCd || 0) / 5);
      }
    }
    $('crewbar').innerHTML = sail
      ? ''
      : R.ents
          .filter(e => e.kind === 'crew')
          .map(
            e =>
              `<div>${esc(e.n.split(' ')[0])}<div class="bar"><i style="transform:scaleX(${clamp(e.st === 'down' ? 0 : e.hp / e.max, 0, 1)})"></i></div></div>`,
          )
          .join('');
    const pr = $('prompt'),
      txt = R.cine ? '' : this.pk === 'finish' && R.boss && R.boss.st === 'broken' ? 'Finish it' : R.near ? R.near.label : '';
    pr.className = this.pk === 'finish' && txt ? 'fin' : '';
    pr.innerHTML = txt ? `${In.touch ? '' : `<kbd>${this.pk === 'finish' ? 'K' : 'E'}</kbd>`}${esc(txt)}` : '';
    this.mini();
  },
  mini() {
    const c = $('mini'),
      g = c.getContext('2d'),
      z = R.z,
      sc = R.sail ? 3.2 : z.kind === 'world' ? 0.75 : 0.55,
      px = R.p.x / 16,
      py = R.p.y / 16;
    const kk = `${px | 0},${py | 0},${sc}`;
    if (kk !== this.miniKey) {
      this.miniKey = kk;
      const im = this.mim || (this.mim = g.createImageData(120, 120)),
        D = new Uint32Array(im.data.buffer);
      for (let y = 0; y < 120; y++)
        for (let x = 0; x < 120; x++) {
          const tx = Math.floor(px + (x - 60) * sc),
            ty = Math.floor(py + (y - 60) * sc);
          let k = 0x1d5a86;
          if (tx >= 0 && ty >= 0 && tx < z.w && ty < z.h) {
            const t = z.t[ty * z.w + tx],
              p = z.pal[z.kind === 'world' ? z.is[ty * z.w + tx] : 0];
            k = tileCol(t, p);
          } else k = 0x14415f;
          D[y * 120 + x] = packC(k);
        }
      this.mbuf = im;
    }
    g.putImageData(this.mbuf, 0, 0);
    const dot = (x, y, col, s = 4) => {
      let dx = (x / 16 - px) / sc,
        dy = (y / 16 - py) / sc;
      const l = hypot(dx, dy);
      if (l > 54) {
        dx *= 54 / l;
        dy *= 54 / l;
      }
      g.fillStyle = '#0a1822';
      g.fillRect(60 + dx - s / 2 - 1, 60 + dy - s / 2 - 1, s + 2, s + 2);
      g.fillStyle = col;
      g.fillRect(60 + dx - s / 2, 60 + dy - s / 2, s, s);
    };
    for (const e of R.ents)
      if (!e.dead && e !== R.p && !e.hidden && dist(e, R.p) < 640)
        dot(
          e.x,
          e.y,
          e.kind === 'npc'
            ? '#f3e8cf'
            : e.kind === 'boss'
              ? '#ff5a3c'
              : e.kind === 'crew' || e.kind === 'ally'
                ? '#2fc2b2'
                : e.peace
                  ? '#a9b8c0'
                  : '#ee6a4c',
          e.kind === 'boss' ? 7 : 3,
        );
    if (z === WORLD) {
      if (!R.sail) dot(G.ship.x, G.ship.y, '#fff', 5);
      for (const v of G.fleet) if (R.sail && dist(v, G.ship) < 1500) dot(v.x, v.y, FAC[v.fac].c, 5);
      if (R.sight) dot(R.sight.x, R.sight.y, '#ffe08a', 6);
      if (R.mark) dot(R.mark.x, R.mark.y, '#ffe08a', 6);
      const q = questTarget();
      if (q) dot(q.x, q.y, '#e9b44a', 8);
    }
    g.fillStyle = '#fff';
    g.fillRect(57, 57, 6, 6);
  },

  /* ---- menu ---- */
  menu(tab) {
    if (R.cine || !G) return;
    this.tab = tab;
    this.open = true;
    In.clear();
    $('menu').hidden = false;
    $('menu').innerHTML = `<div id="tabs" role="tablist">${[
      ['map', 'Map'],
      ['log', 'Journal'],
      ['crew', 'Crew'],
      ['gear', 'Gear'],
      ['shard', 'Shards'],
      ['ship', 'Ship'],
      ['news', 'News'],
      ['name', 'Name'],
      ['opt', 'Options'],
    ]
      .map(t => `<button role="tab" aria-selected="${t[0] === tab}" class="${t[0] === tab ? 'on' : ''}" data-a="tab:${t[0]}">${t[1]}</button>`)
      .join('')}<button class="x" data-a="close:1">Close</button></div><div id="body"></div>`;
    this.body();
  },
  close() {
    this.open = false;
    $('menu').hidden = true;
    In.clear();
    this.hud(1);
    save();
  },
  body(keep) {
    const b = $('body'),
      y = keep ? b.scrollTop : 0;
    b.innerHTML = this['p_' + this.tab]();
    this['d_' + this.tab] && this['d_' + this.tab](b);
    b.scrollTop = y;
  },
  p_map() {
    return `<h2>${esc(G.crewName)} chart</h2><canvas id="map" width="640" height="480"></canvas><div class="key">${Object.keys(FAC)
      .filter(f => f !== 'none')
      .map(f => `<span><i style="background:${FAC[f].c}"></i>${FAC[f].n}</span>`)
      .join('')}</div><div class="cols">${ISL.filter(i => G.isl[i].spot || G.isl[i].seen)
      .map(i => {
        const s = G.isl[i],
          D = ISLES[i],
          bo = D.boss && G.boss[D.boss];
        return `<div class="it"><b>${D.n}</b> <span class="dim">around level ${D.lvl}</span><p>${esc(D.cul)}</p><p class="dim">Held by ${FAC[s.own].n}, garrison ${Math.round(s.str)}${s.dmg > 0.1 ? `, ${s.dmg > 0.6 ? 'badly' : 'partly'} damaged` : ''}${s.raid ? ', <b style="color:var(--coral)">under attack</b>' : ''}${bo && bo.beat ? `. ${BOSS[D.boss].n}: ${bo.fate === 'claim' ? 'taken' : 'beaten, at large'}` : ''}</p></div>`;
      })
      .join('')}</div>`;
  },
  d_map(b) {
    const c = b.querySelector('#map'),
      g = c.getContext('2d');
    drawChart(g);
  },
  p_log() {
    const L = Object.keys(G.quests).filter(q => qDef(q)),
      row = q => {
        const S = G.quests[q],
          Q = qDef(q),
          s = Q.s[S.s];
        return `<div class="it ${G.track === q ? 'on' : ''}"><b>${esc(Q.n)}</b><p>${esc(Q.d)}</p>${S.done ? `<p class="dim">${Q.choice && S.pick !== undefined ? esc(Q.choice.o[S.pick][1]) : 'Done.'}</p>` : `<p><b style="font-size:16px;color:var(--brass)">${s ? esc(s.d) + (s.n > 1 ? ` (${S.c}/${s.n})` : '') : 'A decision is waiting for you ashore'}</b></p><button data-a="track:${q}">${G.track === q ? 'Tracking' : 'Track this'}</button>`}</div>`;
      };
    const a = L.filter(q => !G.quests[q].done),
      d = L.filter(q => G.quests[q].done);
    return `<h2>Journal</h2><div class="cols">${a.map(row).join('') || '<p>Nothing pressing. Ask an elder, or read a town board.</p>'}</div><h3>Verses found: ${G.verses.length} of 12</h3>${G.verses
      .slice()
      .sort((x, y) => x - y)
      .map(v => `<p>${v + 1}. ${esc(VERSES[v])}</p>`)
      .join('')}${d.length ? `<h3>Behind you</h3><div class="cols">${d.map(row).join('')}</div>` : ''}`;
  },
  p_crew() {
    return `<h2>${esc(G.crewName)}</h2><p class="dim">Up to ${TUNE.crewMax} go ashore with you. The rest keep the ship, and can be sent on errands. Berths: ${G.crew.length} of ${6 + SHIPS[G.ship.cls].hold}.</p><div class="cols">${
      G.crew
        .map((c, i) => {
          const D = crewDef(c),
            q = QUESTS['c_' + c.id];
          return `<div class="it ${c.on && !c.away ? 'on' : ''}"><canvas class="f" data-c="${i}"></canvas><b>${esc(D.n)}</b><br><span class="dim">${i === 0 ? 'First mate. ' : ''}${D.role}, level ${c.lv}, ${TRAITS[D.trait]}</span><p>${ROLE_FX[D.role] || ''}. Fights with ${D.sty === 'cast' ? 'bell-song' : STYLE[D.sty].n.toLowerCase()}. ${esc(D.quest)}</p>Loyalty ${Math.round(c.loy)}<div class="m"><i style="width:${c.loy}%"></i></div>${
            c.away
              ? `<p>Away: ${ERRANDS[c.away.k].n.toLowerCase()}, back in ${Math.max(1, Math.ceil(c.away.t - G.time))} h</p>`
              : `<div class="row"><button data-a="con:${i}">${c.on ? 'Keep aboard' : 'Bring ashore'}</button>${i ? `<button data-a="cmate:${i}">Make first mate</button>` : ''}<button data-a="ctalk:${i}">Share a drink</button>${q && !G.quests['c_' + c.id] && c.loy >= 70 ? `<button class="go" data-a="cq:${c.id}">Hear them out</button>` : ''}</div>${
                  R.z === WORLD && !R.sail
                    ? `<p class="dim" style="margin-top:8px">Errands</p><div class="row">${Object.keys(ERRANDS)
                        .map(k => `<button data-a="cerr:${i},${k}" title="${ERRANDS[k].d}">${ERRANDS[k].n} (${ERRANDS[k].h} h)</button>`)
                        .join('')}</div>`
                    : ''
                }`
          }</div>`;
        })
        .join('') || '<p>Nobody yet. Every town has someone who wants to be somewhere else.</p>'
    }</div>${
      Object.keys(G.bonds).length
        ? `<h3>Between them</h3>${Object.entries(G.bonds)
            .filter(([k]) => k.split('+').every(i => G.crew.find(c => c.id === i)))
            .map(([k, v]) => {
              const n = k.split('+').map(i => crewDef(G.crew.find(c => c.id === i)).n.split(' ')[0]);
              return `<p>${esc(n[0])} and ${esc(n[1])}: ${v > 3 ? 'fast friends' : v > 0 ? 'getting along' : v < -2 ? 'not speaking' : 'wary'}</p>`;
            })
            .join('')}`
        : ''
    }`;
  },
  d_crew(b) {
    b.querySelectorAll('canvas[data-c]').forEach(c => portrait(c, crewDef(G.crew[+c.dataset.c]).look, 'idle', 0, 2));
  },
  p_gear() {
    return `<h2>Weapons</h2><p class="dim">Carry two; switch in a fight. Smiths in town improve them.</p><div class="cols">${G.weps
      .map((w, i) => {
        const W = WEAPONS[w.id],
          e = G.eq.indexOf(i);
        return `<div class="it ${e === G.cur ? 'on' : ''}"><canvas class="f" data-w="${i}"></canvas><b>${esc(W.n)}${w.up ? ' +' + w.up : ''}</b><br><span class="dim">${GRADE[W.gr]} ${STYLE[W.k].n.toLowerCase()}</span><p>${esc(W.d)}</p><p>Power ${(W.dmg * (1 + w.up * 0.08)).toFixed(2)}, speed ${W.spd.toFixed(2)}, reach ${W.rg.toFixed(2)}${W.sp ? `. <b style="font-size:15px;color:var(--brass)">${SPECIAL[W.sp]}</b>` : ''}</p><div class="row"><button class="${e === 0 ? 'on' : ''}" data-a="eq:${i},0">First hand</button><button class="${e === 1 ? 'on' : ''}" data-a="eq:${i},1">Second hand</button></div></div>`;
      })
      .join('')}</div><h3>Mastery</h3><div class="cols">${Object.keys(STYLE)
      .concat('breath')
      .map(k => {
        const l = G.mast[k] | 0;
        return `<div class="it"><b>${k === 'breath' ? 'Breath' : STYLE[k].n} ${l}</b><div class="m"><i style="width:${Math.min(100, ((G.mx[k] || 0) / (30 + l * 26)) * 100)}%"></i></div><p>${k === 'breath' ? 'Grows from parries and perfect dodges.' : STYLE[k].blurb}</p></div>`;
      })
      .join('')}</div>`;
  },
  d_gear(b) {
    b.querySelectorAll('canvas[data-w]').forEach(c => {
      c.width = c.height = 48;
      buf.fill(-1);
      drawWeapon({ wpn: WEAPONS[G.weps[+c.dataset.w].id].look }, FX, FY, 145, 1.35);
      const s = finishSprite(0);
      c.getContext('2d').drawImage(s.c, 24 - s.c.width / 2, 24 - s.c.height / 2);
    });
  },
  p_shard() {
    const o = Object.keys(G.shards);
    return `<h2>Bell-shards</h2><p class="dim">One may be bound at a time. Each gives a passive and takes a toll. They grow by being used, and wake at mastery 10.</p><div class="cols">${
      o
        .map(k => {
          const S = SHARDS[k],
            v = G.shards[k];
          return `<div class="it ${G.shard === k ? 'on' : ''}"><b style="color:${EL[S.el].c}">${S.n}</b> <span class="dim">mastery ${v.lv}${v.lv >= 10 ? ', awake' : ''}</span><div class="m"><i style="width:${v.lv >= 10 ? 100 : (v.xp / (18 + v.lv * 13)) * 100}%;background:${EL[S.el].c}"></i></div><p>${S.d}</p><p>${S.pass}<br><span style="color:#ffb39e">Toll: ${S.toll}</span></p><p class="dim">${S.m.map((m, i) => `${v.lv >= [1, 2, 4][i] ? '' : `(mastery ${[1, 2, 4][i]}) `}${m.nm}`).join(', ')}. Great peal: ${S.u.nm}${v.lv < 3 ? ' (mastery 3)' : ''}.</p><button class="${G.shard === k ? 'on' : ''}" data-a="bind:${k}">${G.shard === k ? 'Bound' : 'Bind'}</button></div>`;
        })
        .join('') || '<p>None yet. Captains carry them. Sometimes one falls out of the sky.</p>'
    }</div><p class="dim">${o.length} of ${Object.keys(SHARDS).length} found</p><h3>Breaths</h3><div class="cols">${Object.keys(BREATH)
      .map(k =>
        G.breaths[k]
          ? `<div class="it ${G.breath === k ? 'on' : ''}"><b>${BREATH[k].n}</b><p>${BREATH[k].d}</p><p class="dim">${BREATH[k].adv}</p><button data-a="breath:${k}">${G.breath === k ? 'Ready' : 'Use this'}</button></div>`
          : `<div class="it"><b class="dim">Not learned</b><p class="dim">A master somewhere teaches this.</p></div>`,
      )
      .join('')}</div>`;
  },
  p_ship() {
    const s = G.ship,
      S = SHIPS[s.cls],
      T_ = myShipStat(),
      port = !R.sail && R.isl && !ISLES[R.isl].small;
    return `<h2>${esc(s.name)}</h2><div class="cols"><div class="it"><canvas id="shp" style="width:100%;image-rendering:pixelated;background:#1d5a86;border-radius:5px"></canvas><p>${S.n}. ${S.d}</p><p>Hull ${Math.round(s.hp)} of ${Math.round(T_.hp)}, speed ${T_.spd.toFixed(2)}, turning ${T_.turn.toFixed(2)}, guns ${T_.guns} a side</p><label>Ship's name<br><input id="shn" maxlength="22" value="${esc(s.name)}" style="font:700 16px var(--f);padding:9px;border-radius:6px;border:2px solid #2b5a6d;background:#0a1822;color:inherit;width:100%"></label></div><div class="it"><b>Livery</b><p>Hull</p><div class="sw">${swatch(LIVERY.hull, s.hullC, 'lhull')}</div><p>Sails</p><div class="sw">${swatch(LIVERY.sail, s.sailC, 'lsail')}</div><p>Emblem</p><div class="sw">${FLAG_NAMES.map((n, i) => `<button class="${G.flag.s === i ? 'on' : ''}" data-a="flag:${i}">${n}</button>`).join('')}</div><p>Emblem colour</p><div class="sw">${swatch(['#1b1330', '#f3ead6', '#e4572e', '#e9b44a', '#2fc2b2', '#d95fd0'], G.flag.c, 'flagc')}</div></div></div><h3>Shipyard</h3>${
      port
        ? `<div class="row"><button data-a="rep:1" ${s.hp >= T_.hp - 1 ? 'disabled' : ''}>Repair (${this.repCost()} coin)</button></div><br><div class="cols">${Object.keys(
            UPG,
          )
            .map(k => {
              const l = s.up[k] | 0,
                c = UPG[k].c * (l + 1);
              return `<div class="it"><b>${UPG[k].n} ${l}</b><p>${UPG[k].d}</p><button data-a="upg:${k}" ${l >= 6 || G.coin < c ? 'disabled' : ''}>${l >= 6 ? 'Finished' : `Improve (${fmt(c)} coin)`}</button></div>`;
            })
            .join('')}${['sloop', 'brig', 'galleon']
            .filter(k => k !== s.cls && !S.legend)
            .map(
              k =>
                `<div class="it"><b>${SHIPS[k].n}</b><p>${SHIPS[k].d} ${SHIPS[k].guns} guns a side, ${6 + SHIPS[k].hold} berths.</p><button data-a="buy:${k}" ${G.coin < SHIPS[k].cost ? 'disabled' : ''}>Buy (${fmt(SHIPS[k].cost)} coin)</button></div>`,
            )
            .join('')}</div>`
        : '<p>Stand on an island with a harbour to repair, improve or buy.</p>'
    }`;
  },
  repCost() {
    return Math.round((myShipStat().hp - G.ship.hp) * 0.5);
  },
  d_ship(b) {
    const c = b.querySelector('#shp'),
      s = shipSprite(myLook(), 0.35, true, 0);
    c.width = s.c.width;
    c.height = s.c.height;
    c.getContext('2d').drawImage(s.c, 0, 0);
    b.querySelector('#shn').oninput = e => {
      G.ship.name = e.target.value || 'Unnamed';
    };
  },
  p_news() {
    const h = heardNews(hereIsl() || nearestIsl(R.p.x, R.p.y).id),
      L = h[0],
      when = n => {
        const d = Math.floor((G.time - n.t) / 24);
        return `${ISLES[n.isl] ? ISLES[n.isl].n : 'At sea'}, ${d < 1 ? 'today' : d === 1 ? 'yesterday' : d + ' days ago'}`;
      };
    const far = G.news.length - h.length;
    return `<div class="paper"><div class="mast"><h2>The Gull's Word</h2><div class="dt">Day ${dayOf()}. One coin, or whatever you have on you.</div></div>${
      L
        ? `<div class="lead"><div><h3>${esc(L.h)}</h3><div class="dt">${when(L)}</div><p style="font-size:18px">${esc(L.b)}</p></div>${G.bounty >= 1000 ? this.posterHtml() : '<div><h3>Weather</h3><p>' + { clear: 'Fair, with gulls.', rain: 'Rain. Bring the washing in.', storm: 'Storm. Bring the children in.', fog: 'Fog. We could not see to write this.', snow: 'Snow, sideways.', heat: 'Heat. The ink is running.', wind: 'Wind enough for anyone.', ash: 'Ash, again.' }[R.wx.k] + '</p></div>'}</div><div class="c3">${h
            .slice(1, 14)
            .map(n => `<div><h3>${esc(n.h)}</h3><div class="dt">${when(n)}</div>${esc(n.b)}</div>`)
            .join(
              '',
            )}<div><h3>Overheard</h3>${esc(this.rum || (this.rum = rumour()))}</div><div><h3>Prices on heads</h3>${esc(G.name)}, ${fmt(G.bounty)}<br>${esc(G.rival.n)}, ${fmt(G.rival.lvl * G.rival.lvl * 90)}<br>${Object.keys(
            BOSS,
          )
            .filter(b => b !== 'rival' && b !== 'nobody' && b !== 'ringer' && !BOSS[b].fac && b !== 'quill')
            .slice(0, 6)
            .map(b => `${BOSS[b].n}, ${(G.boss[b] || {}).fate === 'claim' ? '<s>collected</s>' : fmt(BOSS[b].lvl * BOSS[b].lvl * 160)}`)
            .join('<br>')}</div></div>`
        : '<p>Slow news day. That will change.</p>'
    }${far > 0 ? `<p class="dt">${far} ${far === 1 ? 'story has' : 'stories have'} not reached this shore yet. News travels by boat.</p>` : ''}</div>`;
  },
  d_news(b) {
    const c = b.querySelector('.poster canvas');
    if (c) portrait(c, G.look, 'idle', 0, 2);
    this.rum = null;
  },
  p_name() {
    const V = G.rival,
      S = G.st;
    return `<h2>${esc(G.name)}</h2><p>Level ${G.lvl}, ${fmt(G.xp)} of ${fmt(TUNE.xp(G.lvl))} toward the next. Price ${fmt(G.bounty)}. The Ledger's interest is ${G.heat > 60 ? 'fierce' : G.heat > 25 ? 'warm' : 'cool'}.</p><div class="cols">${['free', 'ledger', 'pirate', 'choir'].map(f => `<div class="it"><b style="color:${FAC[f].c}">${FAC[f].n}</b><p>${standing(G.rep[f] || 0)}</p><div class="m"><i style="width:${((G.rep[f] || 0) + 100) / 2}%;background:${FAC[f].c}"></i></div></div>`).join('')}<div class="it"><canvas class="f" id="riv"></canvas><b>${esc(V.n)}</b><p>Level ${V.lvl}, ${V.temper}. ${V.met ? `You lead ${V.l} to ${V.w}.` : 'You have not met. They have heard of you.'} ${V.mood > 40 ? 'Almost a friend.' : V.mood < -40 ? 'Holds a grudge.' : ''}</p></div></div><h3>Titles</h3><div class="cols">${TITLES.map(
      t => {
        const h = G.titles.includes(t[0]);
        return `<div class="it ${G.title === t[0] ? 'on' : ''}"><b class="${h ? '' : 'dim'}">${t[1]}</b><p class="dim">${t[2]}</p>${h ? `<button data-a="title:${t[0]}">${G.title === t[0] ? 'Known as this' : 'Be known as this'}</button>` : ''}</div>`;
      },
    ).join(
      '',
    )}</div><h3>The tally</h3><p>${fmt(S.kills)} beaten, ${S.captains} captains, ${S.sunk} ships sunk, ${S.boarded} boarded, ${S.isles} islands walked, ${S.quests} stories finished, ${S.parry} parries, best combo ${S.combo}, ${S.deaths} times left for dead.</p>`;
  },
  d_name(b) {
    portrait(b.querySelector('#riv'), G.rival.look, 'idle', 0, 2);
  },
  p_opt() {
    const o = G.opt,
      t = (k, l) =>
        `<div class="it"><b>${l}</b><div class="row" style="margin-top:8px">${k.o.map(q => `<button class="${o[k.k] === q[0] ? 'on' : ''}" data-a="opt:${k.k},${q[0]}">${q[1]}</button>`).join('')}</div></div>`;
    return `<h2>Options</h2><div class="cols">${t(
      {
        k: 'diff',
        o: [
          [0, 'Gentle'],
          [1, 'Fair'],
          [2, 'Merciless'],
        ],
      },
      'Difficulty',
    )}${t(
      {
        k: 'snd',
        o: [
          [0, 'Off'],
          [0.3, 'Low'],
          [0.6, 'Medium'],
          [1, 'High'],
        ],
      },
      'Effects volume',
    )}${t(
      {
        k: 'mus',
        o: [
          [0, 'Off'],
          [0.25, 'Low'],
          [0.5, 'Medium'],
          [1, 'High'],
        ],
      },
      'Music volume',
    )}${t(
      {
        k: 'shake',
        o: [
          [0, 'Off'],
          [0.5, 'Half'],
          [1, 'Full'],
        ],
      },
      'Screen shake',
    )}${t(
      {
        k: 'flash',
        o: [
          [0, 'Reduced'],
          [1, 'Full'],
        ],
      },
      'Flashes',
    )}${t(
      {
        k: 'fx',
        o: [
          [0, 'Light'],
          [1, 'Full'],
        ],
      },
      'Particles',
    )}</div><h3>Controls</h3>${In.touch ? '<button data-a="tlay:1">Move and resize the buttons</button>' : `<p>Move WASD or arrows. Light J, heavy K, dodge L or Shift, jump Space, guard I, use E.<br>Shard powers U, O, P and Y. Breath H, change breath G. Swap weapon R. Menu Tab, map M, crew Q.</p>`}<p>Tap guard just before a blow to parry, then press light to counter. Dodge at the last instant for a slow. Press jump mid-combo to launch, then light in the air. Heavy in the air plunges.</p><h3>Save</h3><p>The game saves on its own, in this browser only.</p><div class="row"><button data-a="save:1">Save now</button><button data-a="wipe:1">Abandon this voyage</button></div>`;
  },

  act(a, v, el) {
    const s = G && G.ship,
      num2 = v.split(',');
    Snd.play('ui');
    switch (a) {
      case 'tab':
        this.menu(v);
        break;
      case 'close':
        this.close();
        break;
      case 'track':
        G.track = v;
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
      case 'bind':
        G.shard = v;
        R.p.cd = {};
        derive();
        this.touch();
        this.body(1);
        break;
      case 'breath':
        G.breath = v;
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
        Snd.set(G.opt.snd, G.opt.mus);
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
        this.editTouch();
        break;
      default:
        Title.act(a, v, el);
    }
  },

  /* ---- touch ---- */
  TB: {
    light: ['Hit', 86, 26, 84],
    heavy: ['Heavy', 76, 108, 62],
    dodge: ['Dodge', 150, 24, 62],
    jump: ['Jump', 20, 118, 58],
    guard: ['Guard', 146, 92, 56],
    use: ['Use', 214, 24, 52],
    s1: ['1', 138, 154, 50],
    s2: ['2', 82, 176, 50],
    s3: ['3', 26, 182, 50],
    ult: ['Peal', 194, 140, 50],
    breath: ['Breath', 206, 84, 50],
    swap: ['Swap', 26, 238, 44],
  },
  layout() {
    return Object.assign({ scale: 1, pos: {} }, Store.get('touch') || {});
  },
  /** Build the on-screen controls for the current mode. */
  touch(edit) {
    const T_ = $('touch');
    document.body.classList.toggle('touch', In.touch);
    T_.hidden = !In.touch || !G;
    if (T_.hidden) return;
    const L = (this.lay = this.layout()),
      k = L.scale * (innerHeight < 420 ? 0.84 : innerWidth < 400 ? 0.9 : 1),
      sail = R.sail && !edit,
      keys = sail ? ['light', 'heavy', 'dodge', 'guard', 'use'] : Object.keys(this.TB).filter(b => edit || !/^s[123]$|ult/.test(b) || G.shard);
    const lab = sail ? { light: 'Fire', heavy: 'Shot', dodge: 'Turn', guard: 'Brace', use: 'Land' } : {};
    const D = G.shard && SHARDS[G.shard];
    T_.className = edit ? 'edit' : '';
    const sp = L.pos.stk || [16, 22];
    T_.innerHTML =
      `<div id="stk" style="left:calc(${sp[0]}px + var(--sl));bottom:calc(${sp[1]}px + var(--sb));transform:scale(${k});transform-origin:left bottom"><i></i></div>` +
      keys
        .map(b => {
          const d = this.TB[b],
            p = L.pos[b] || [d[1] * k, d[2] * k],
            z = d[3] * k;
          return `<button class="tb" id="t_${b}" data-b="${b}" aria-label="${b}" style="right:calc(${p[0]}px + var(--sr));bottom:calc(${p[1]}px + var(--sb));width:${z}px;height:${z}px;font-size:${z > 60 ? 17 : 13}px"><u></u><span>${lab[b] || (D && /^s\d/.test(b) ? esc(D.m[+b[1] - 1].nm.split(' ')[0].slice(0, 7)) : d[0])}</span></button>`;
        })
        .join('') +
      `<button class="tb" id="t_menu" data-b="menu" style="right:calc(126px + var(--sr));top:calc(10px + var(--st));width:52px;height:44px;border-radius:8px">Menu</button>`;
  },
  editTouch() {
    this.touch(true);
    const T_ = $('touch'),
      L = this.lay;
    this.editing = true;
    const d = document.createElement('div');
    d.id = 'tedit';
    d.innerHTML = `<b>Drag any button where you want it</b><label>Size <input type="range" id="tsz" min="0.7" max="1.4" step="0.05" value="${L.scale}" style="width:100%"></label><button data-t="done" class="go">Done</button><button data-t="reset">Put them back</button>`;
    T_.append(d);
    d.querySelector('#tsz').onchange = e => {
      L.scale = +e.target.value;
      Store.set('touch', L);
      d.remove();
      this.editTouch();
    };
    d.onclick = e => {
      const t = e.target.dataset.t;
      if (t === 'reset') {
        Store.del('touch');
        d.remove();
        this.editTouch();
      }
      if (t === 'done') {
        this.editing = false;
        this.touch();
      }
    };
  },
  bindTouch() {
    const T_ = $('touch'),
      S = {},
      stick = (e, el) => {
        const r = el.getBoundingClientRect(),
          R0 = r.width / 2;
        let x = ((e.clientX - r.left - R0) / R0) * 1.25,
          y = ((e.clientY - r.top - R0) / R0) * 1.25;
        const m = hypot(x, y);
        if (m > 1) {
          x /= m;
          y /= m;
        }
        In.stick.x = m < 0.16 ? 0 : x;
        In.stick.y = m < 0.16 ? 0 : y;
        el.firstChild.style.transform = `translate(${x * 40}px,${y * 40}px)`;
      };
    T_.addEventListener('pointerdown', e => {
      Snd.unlock();
      if (e.target.closest('#tedit')) return;
      const b = e.target.closest('.tb,#stk');
      if (!b) return;
      e.preventDefault();
      if (this.editing) {
        if (b.id === 't_menu') return;
        S[e.pointerId] = {
          drag: b,
          x: e.clientX,
          y: e.clientY,
          r: parseFloat(getComputedStyle(b).right),
          l: parseFloat(getComputedStyle(b).left),
          bt: parseFloat(getComputedStyle(b).bottom),
        };
        return;
      }
      if (b.id === 'stk') {
        S[e.pointerId] = { stk: b };
        stick(e, b);
      } else {
        S[e.pointerId] = { b };
        b.classList.add('dn');
        In.press(b.dataset.b);
        this.key(b.dataset.b);
      }
    });
    addEventListener('pointermove', e => {
      const s = S[e.pointerId];
      if (!s) return;
      if (s.stk) stick(e, s.stk);
      else if (s.drag) {
        const n = s.drag.id === 'stk' ? 'stk' : s.drag.dataset.b,
          dx = e.clientX - s.x,
          dy = e.clientY - s.y,
          p = [Math.max(0, n === 'stk' ? s.l + dx : s.r - dx), Math.max(0, s.bt - dy)];
        this.lay.pos[n] = p;
        s.drag.style[n === 'stk' ? 'left' : 'right'] = p[0] + 'px';
        s.drag.style.bottom = p[1] + 'px';
      }
    });
    const up = e => {
      const s = S[e.pointerId];
      if (!s) return;
      delete S[e.pointerId];
      if (s.stk) {
        In.stick.x = In.stick.y = 0;
        s.stk.firstChild.style.transform = '';
      } else if (s.b) {
        s.b.classList.remove('dn');
        In.release(s.b.dataset.b);
      } else if (s.drag) Store.set('touch', this.lay);
    };
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
  },
};
/*
 * A tap that opens a dialog or menu is followed by the browser's own click at the same place, which used to land on
 * whatever had just appeared under the finger and choose it. A click only counts where its press began.
 */
const layerOf = t => (t && t.closest && t.closest('#talk,#menu,#title,#touch,#hud,#tedit')) || document.body;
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
      if (G) UI.touch();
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
    default:
      return shade(p.rock || 0x333344, -0.4);
  }
};
/** The sea chart: only what you have seen, with flags, ships and rumours. */
function drawChart(g) {
  const im = g.createImageData(640, 480),
    D = new Uint32Array(im.data.buffer),
    z = WORLD;
  for (let i = 0; i < D.length; i++) {
    const x = i % 640,
      y = (i / 640) | 0,
      s = z.is[i],
      id = s && ISL[s - 1];
    let k = nz(N3, x * 2, y * 2) > 0.3 ? 0x1a5079 : 0x1d5a86;
    if (x % 64 === 0 || y % 64 === 0) k = shade(k, 0.07);
    if (id && (G.isl[id].spot || G.isl[id].seen)) k = z.t[i] ? tileCol(z.t[i], z.pal[s]) : k;
    D[i] = packC(k);
  }
  g.putImageData(im, 0, 0);
  g.font = '700 13px "Pixelify Sans",monospace';
  g.textAlign = 'center';
  const lab = (s, x, y, c = '#fff') => {
    g.lineWidth = 4;
    g.strokeStyle = '#0d2230';
    g.strokeText(s, x, y);
    g.fillStyle = c;
    g.fillText(s, x, y);
  };
  for (const id of ISL) {
    const s = G.isl[id],
      I = z.info[id],
      x = I.cx / 16,
      y = I.cy / 16;
    if (!(s.spot || s.seen)) {
      if (!ISLES[id].hidden) lab('?', x, y, '#8fb8c9');
      continue;
    }
    g.fillStyle = '#0d2230';
    g.fillRect(x - 1, y - 17, 2, 18);
    g.fillStyle = FAC[s.own].c;
    g.fillRect(x + 1, y - 17, 13, 9);
    if (s.raid) lab('!', x + 20, y - 8, '#ff7d5a');
    lab(ISLES[id].n, x, y + I.r / 16 + 14);
  }
  for (const v of G.fleet)
    if (hypot(v.x - R.p.x, v.y - R.p.y) < 2400) {
      g.fillStyle = FAC[v.fac].c;
      g.fillRect(v.x / 16 - 2, v.y / 16 - 2, 4, 4);
    }
  const q = questTarget();
  if (q) {
    g.strokeStyle = '#ffe08a';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(q.x / 16, q.y / 16, 12, 0, TAU);
    g.stroke();
  }
  g.fillStyle = '#fff';
  g.strokeStyle = '#0d2230';
  g.lineWidth = 2;
  const p = R.z === WORLD ? R.p : R.back && R.back.x ? R.back : G.ship;
  g.beginPath();
  g.arc(p.x / 16, p.y / 16, 5, 0, TAU);
  g.fill();
  g.stroke();
}
