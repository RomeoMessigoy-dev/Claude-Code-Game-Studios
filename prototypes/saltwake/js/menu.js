'use strict';
/* PROTOTYPE - NOT FOR PRODUCTION
 * Saltwake menus: seven places, each showing one thing at a time. Details stay folded until asked for. */
const RARE = ['#a9c3cb', '#b9c7cc', '#7fd18b', '#74bdff', '#d9a0ff', '#ffce5a'];
const PLACES = [
  ['map', 'Map', 'map'],
  ['log', 'Journal', 'log'],
  ['crew', 'Crew', 'crew'],
  ['gear', 'Gear', 'bag'],
  ['ship', 'Ship', 'ship'],
  ['name', 'Captain', 'name'],
  ['opt', 'Options', 'opt'],
];
const PAGES = {
  log: [
    ['log', 'Stories'],
    ['news', 'News'],
    ['caps', 'Captains'],
    ['find', 'Finds'],
    ['verse', 'Verses'],
  ],
  gear: [
    ['gear', 'Weapons'],
    ['shard', 'Shards'],
    ['breath', 'Breaths'],
    ['mast', 'Styles'],
  ],
  name: [
    ['name', 'Captain'],
    ['skill', 'Skills'],
    ['deed', 'Deeds'],
    ['title', 'Titles'],
    ['rep', 'Standing'],
  ],
};
const placeOf = t => Object.keys(PAGES).find(k => PAGES[k].some(p => p[0] === t)) || t;
const meter = (v, c, l = '') => `<div class="m" ${l ? `role="img" aria-label="${l}"` : ''}><i style="width:${clamp(v, 0, 100).toFixed(1)}%${c ? `;background:${c}` : ''}"></i></div>`;
Object.assign(UI, {
  menu(tab) {
    if (R.cine || !G) return;
    const fresh = !this.open,
      was = placeOf(this.tab);
    if (!PLACES.some(p => p[0] === placeOf(tab))) tab = 'map';
    this.tab = tab;
    this.open = true;
    In.clear();
    PAD.drop();
    const M = $('menu'),
      pl = placeOf(tab);
    M.hidden = false;
    document.body.classList.add('desk');
    if (fresh || !M.firstChild) {
      M.innerHTML = `<header><h2 id="mh"></h2><span class="chip">${icon('coin')}<b id="mcoin"></b></span><button class="x" data-a="close:1" aria-label="Close">${icon('close')}</button></header><nav role="tablist">${PLACES.map(
        t => `<button role="tab" data-a="tab:${t[0]}">${icon(t[2])}<span>${t[1]}</span></button>`,
      ).join('')}</nav><div id="body" tabindex="-1"></div>`;
      this.chart = { z: 1, x: 0.5, y: 0.5 };
      M.classList.remove('in');
      M.offsetWidth;
      M.classList.add('in');
    }
    M.querySelectorAll('nav button').forEach((b, i) => {
      b.classList.toggle('on', PLACES[i][0] === pl);
      b.setAttribute('aria-selected', PLACES[i][0] === pl);
    });
    $('mh').textContent = pl === 'crew' ? G.crewName : pl === 'ship' ? G.ship.name : pl === 'name' ? G.name : PLACES.find(p => p[0] === pl)[1];
    if (was !== pl) this.sel = null;
    this.body();
    this.points();
  },
  close() {
    this.open = false;
    $('menu').hidden = true;
    document.body.classList.remove('desk');
    In.clear();
    PAD.sync();
    this.hud(1);
    this.points();
    save();
    if (this.crown) this.crowned();
  },
  /** Draw the current page. With `keep`, stay where the reader was, folded parts included. */
  body(keep) {
    const b = $('body'),
      y = keep ? b.scrollTop : 0,
      op = keep ? [...b.querySelectorAll('details[data-k]')].filter(d => d.open).map(d => d.dataset.k) : null,
      // pictures that are still right are hung up again instead of being drawn again, and the focus stays on its button
      pics = keep ? new Map([...b.querySelectorAll('canvas[data-ck]')].map(c => [c.dataset.ck, c])) : null,
      at = keep && b.contains(document.activeElement) ? document.activeElement.dataset.a : null,
      pl = placeOf(this.tab),
      P = PAGES[pl];
    $('mcoin').textContent = fmt(G.coin);
    b.innerHTML =
      (P ? `<div class="seg" role="tablist">${P.map(p => `<button role="tab" aria-selected="${p[0] === this.tab}" class="${p[0] === this.tab ? 'on' : ''}" data-a="tab:${p[0]}">${p[1]}</button>`).join('')}</div>` : '') +
      this['p_' + this.tab]();
    if (op) b.querySelectorAll('details[data-k]').forEach(d => (d.open = op.includes(d.dataset.k)));
    if (pics) b.querySelectorAll('canvas[data-ck]').forEach(c => pics.has(c.dataset.ck) && c.replaceWith(pics.get(c.dataset.ck)));
    this['d_' + this.tab] && this['d_' + this.tab](b);
    b.scrollTop = y;
    const el = at && [...b.querySelectorAll('[data-a]')].find(q => q.dataset.a === at);
    if (el) el.focus({ preventScroll: true });
    if (P) this.points();
  },

  /* ---- map ---- */
  chart: { z: 1, x: 0.5, y: 0.5 },
  p_map() {
    const here = this.sel || (R.z === WORLD && (R.isl || (R.sail && nearestIsl(R.p.x, R.p.y).id))) || R.isl;
    return `<div id="mapw"><canvas id="map"></canvas><div class="zb"><button data-a="zoom:1" aria-label="Closer">+</button><button data-a="zoom:-1" aria-label="Further">&minus;</button><button data-a="zoom:0" aria-label="Find me">${icon('quest')}</button></div></div><div id="isl">${this.isleCard(here)}</div><div class="key">${Object.keys(
      FAC,
    )
      .filter(f => f !== 'none')
      .map(f => `<span><i style="background:${FAC[f].c}"></i>${FAC[f].n}</span>`)
      .join('')}</div>`;
  },
  isleCard(id) {
    if (!id || !(G.isl[id].spot || G.isl[id].seen)) return '<p class="dim">Tap an island to read about it. The ones marked ? are only rumours so far.</p>';
    const s = G.isl[id],
      D = ISLES[id],
      bo = D.boss && G.boss[D.boss],
      c = s.seen && FINDS.count(id),
      say = {
        chest: (n, m) => `${n} of ${m} chests`,
        dig: (n, m) => `${n} of ${m} buried`,
        sunk: (n, m) => `${n} of ${m} off the beach`,
        reef: (n, m) => `${n} of ${m} in the reef`,
        top: n => (n ? 'Lookout climbed' : 'A lookout'),
        verse: n => (n ? 'Stone read' : 'A stone, unread'),
        land: n => (n ? WILD.LAND[id].n : 'A sight, unseen'),
        tale: n => (n ? 'Story told' : 'A story'),
      },
      seek = !c
        ? ''
        : `${FINDS.whole(id) ? '' : meter((c.have / c.all) * 100, '', `${c.have} of ${c.all} found`)}<ul class="seek">${c.parts
            .filter(p => say[p[0]])
            .map(([k, n, m]) => `<li class="${n >= m ? 'ok' : ''}">${icon(FINDS.PARTS[k][0])}<span>${esc(say[k](n, m))}</span></li>`)
            .join('')}</ul>`;
    return `<div class="it"><div class="ti"><b>${D.n}</b><span class="tag" style="--c:${D.lvl > G.lvl + 4 ? '#ff9d86' : D.lvl > G.lvl ? '#ffce5a' : '#7fd18b'}">Level ${D.lvl}</span>${c ? `<span class="tag">${FINDS.whole(id) ? 'All found' : `${c.have} of ${c.all} found`}</span>` : ''}</div><p>${esc(D.cul)}</p><p class="dim"><i class="flag" style="background:${FAC[s.own].c}"></i>Held by ${FAC[s.own].n}, garrison ${Math.round(s.str)}${s.dmg > 0.1 ? `, ${s.dmg > 0.6 ? 'badly' : 'partly'} damaged` : ''}${s.raid ? '. <b class="warn">Under attack</b>' : ''}</p>${
      D.boss ? `<p class="dim">${icon('finish')} ${bo && bo.beat ? `${BOSS[D.boss].n}: ${bo.fate === 'claim' ? 'taken' : 'beaten, at large'}` : s.seen ? `${BOSS[D.boss].n} rules here` : 'Somebody dangerous rules here'}</p>` : ''
    }${seek}</div>`;
  },
  d_map(b) {
    const c = b.querySelector('#map'),
      V = this.chart,
      F = new Map();
    let moved = 0,
      pinch = 0;
    const draw = () => drawChart(c, V, this.sel);
    if (!V.w) {
      // open on where you are
      const P = R.z === WORLD ? R.p : R.back && R.back.x ? R.back : G.ship;
      V.x = P.x / 16 / WORLD.w;
      V.y = P.y / 16 / WORLD.h;
    }
    draw();
    c.onpointerdown = e => {
      F.set(e.pointerId, [e.clientX, e.clientY]);
      moved = F.size > 1 ? 99 : 0;
      pinch = 0;
      try {
        c.setPointerCapture(e.pointerId);
      } catch (_) {}
    };
    c.onpointermove = e => {
      const q = F.get(e.pointerId);
      if (!q) return;
      const dx = e.clientX - q[0],
        dy = e.clientY - q[1];
      F.set(e.pointerId, [e.clientX, e.clientY]);
      if (F.size > 1) {
        const [m, n] = [...F.values()],
          d = hypot(m[0] - n[0], m[1] - n[1]);
        if (pinch) V.z = clamp((V.z * d) / pinch, 1, 5);
        pinch = d;
      } else {
        moved += Math.abs(dx) + Math.abs(dy);
        if (moved < 8) return;
        V.x -= dx / c.clientWidth / V.z;
        V.y -= dy / c.clientHeight / V.z;
      }
      draw();
    };
    c.onpointerup = c.onpointercancel = e => {
      F.delete(e.pointerId);
      if (moved > 8 || e.type !== 'pointerup') return;
      const r = c.getBoundingClientRect(),
        x = V.ox + ((e.clientX - r.left) / r.width) * V.w,
        y = V.oy + ((e.clientY - r.top) / r.height) * V.h;
      let n = null,
        bd = 46;
      for (const id of ISL) {
        const I = WORLD.info[id],
          d = hypot(I.cx / 16 - x, I.cy / 16 - y) - (I.r / 16) * 0.6;
        if (d < bd && (G.isl[id].spot || G.isl[id].seen || !ISLES[id].hidden)) {
          bd = d;
          n = id;
        }
      }
      this.sel = n;
      b.querySelector('#isl').innerHTML = this.isleCard(n);
      Snd.play('ui');
      draw();
    };
    c.onwheel = e => {
      e.preventDefault();
      V.z = clamp(V.z * (e.deltaY < 0 ? 1.2 : 0.83), 1, 5);
      draw();
    };
  },

  /* ---- journal ---- */
  p_log() {
    const L = Object.keys(G.quests).filter(q => qDef(q)),
      K = { main: 'Chapter', isle: 'Island story', crew: 'Crew story', art: 'Teacher’s story', job: 'Job' },
      row = q => {
        const S = G.quests[q],
          Q = qDef(q),
          s = Q.s[S.s],
          on = G.track === q && !S.done,
          at = on && s && questTarget(1);
        return `<details class="it ${on ? 'on' : ''}" data-k="q${q}" ${on ? 'open' : ''}><summary><b>${esc(Q.n)}</b><small>${K[Q.k] || ''}${S.done ? '' : `, step ${Math.min(S.s + 1, Q.s.length)} of ${Q.s.length}`}</small></summary><p>${esc(Q.d)}</p>${
          S.done
            ? `<p class="dim">${Q.choice && S.pick !== undefined ? esc(Q.choice.o[S.pick][1]) : 'Done.'}</p>`
            : `<p class="goal">${icon('quest')}${s ? esc(s.d) + (s.n > 1 ? ` (${S.c}/${s.n})` : '') : 'A decision is waiting for you ashore'}</p>${at && at.why ? `<p class="dim">${esc(at.why)}.</p>` : ''}<button class="${on ? 'on' : ''}" data-a="track:${q}">${on ? 'Following this' : 'Follow this'}</button>`
        }</details>`;
      };
    const a = L.filter(q => !G.quests[q].done).sort((x, y) => (y === G.track) - (x === G.track)),
      d = L.filter(q => G.quests[q].done);
    return `<div class="cols">${a.map(row).join('') || '<p>Nothing pressing. Ask an elder, or read a town board.</p>'}</div>${d.length ? `<h3>Behind you</h3><div class="cols">${d.map(row).join('')}</div>` : ''}`;
  },
  p_verse() {
    return `<p class="dim">${G.verses.length} of 12 found. They are cut into standing stones. Five of them mean something to the fog.</p>${G.verses
      .slice()
      .sort((x, y) => x - y)
      .map(v => `<p class="vs"><b>${v + 1}</b>${esc(VERSES[v])}</p>`)
      .join('')}`;
  },
  p_news() {
    const h = heardNews(hereIsl() || nearestIsl(R.p.x, R.p.y).id),
      L = h[0],
      when = n => {
        const d = Math.floor((G.time - n.t) / 24);
        return `${ISLES[n.isl] ? ISLES[n.isl].n : 'At sea'}, ${d < 1 ? 'today' : d === 1 ? 'yesterday' : d + ' days ago'}`;
      },
      far = G.news.length - h.length;
    return `<div class="paper"><div class="mast"><h2>The Gull's Word</h2><div class="dt">Day ${dayOf()}. One coin, or whatever you have on you.</div></div>${
      L
        ? `<div class="lead"><div><h3>${esc(L.h)}</h3><div class="dt">${when(L)}</div><p>${esc(L.b)}</p></div>${G.bounty >= 1000 ? this.posterHtml() : '<div><h3>Weather</h3><p>' + { clear: 'Fair, with gulls.', rain: 'Rain. Bring the washing in.', storm: 'Storm. Bring the children in.', fog: 'Fog. We could not see to write this.', snow: 'Snow, sideways.', heat: 'Heat. The ink is running.', wind: 'Wind enough for anyone.', ash: 'Ash, again.' }[R.wx.k] + '</p></div>'}</div><div class="c3">${h
            .slice(1, 14)
            .map(n => `<div><h3>${esc(n.h)}</h3><div class="dt">${when(n)}</div>${esc(n.b)}</div>`)
            .join('')}<div><h3>Overheard</h3>${esc(this.rum || (this.rum = rumour()))}</div><div><h3>Prices on heads</h3>${esc(G.name)}, ${fmt(G.bounty)}<br>${esc(G.rival.n)}, ${fmt(G.rival.lvl * G.rival.lvl * 90)}<br>${Object.keys(BOSS)
            .filter(b => b !== 'rival' && b !== 'nobody' && b !== 'ringer' && !BOSS[b].fac && !BOSS[b].master && b !== 'quill')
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

  /* ---- crew ---- */
  p_crew() {
    const ash = R.z === WORLD && !R.sail;
    return `<p class="dim">Up to ${TUNE.crewMax} go ashore with you. The rest keep the ship. Berths: ${G.crew.length} of ${6 + SHIPS[G.ship.cls].hold}.</p><div class="cols">${
      G.crew
        .map((c, i) => {
          const D = crewDef(c),
            q = QUESTS['c_' + c.id],
            hear = q && !G.quests['c_' + c.id] && c.loy >= 70;
          return `<div class="it cr1 ${c.on && !c.away ? 'on' : ''}"><canvas class="f" data-c="${i}"></canvas><div><b>${esc(D.n)}</b><small>${i === 0 ? 'First mate, ' : ''}${D.role.toLowerCase()}, level ${c.lv}</small><small>${icon('heart')} ${Math.round(c.loy)}</small>${meter(c.loy, c.loy < 30 ? '#ee6a4c' : c.loy > 69 ? '#ffce5a' : '')}</div>${
            c.away
              ? `<p>Away: ${ERRANDS[c.away.k].n.toLowerCase()}, back in ${Math.max(1, Math.ceil(c.away.t - G.time))} h</p>`
              : `<div class="row"><button data-a="con:${i}" class="${c.on ? 'on' : ''}">${c.on ? 'Ashore with you' : 'Bring ashore'}</button>${hear ? `<button class="go" data-a="cq:${c.id}">Hear them out</button>` : ''}</div>`
          }<details data-k="c${c.id || i}"><summary>More</summary><p>${TRAITS[D.trait]}. ${ROLE_FX[D.role] || ''}. Fights with ${D.sty === 'cast' ? 'bell-song' : STYLE[D.sty].n.toLowerCase()}.</p><p>${esc(D.quest)}</p>${
            c.away
              ? ''
              : `<div class="row">${i ? `<button data-a="cmate:${i}">Make first mate</button>` : ''}<button data-a="ctalk:${i}">Share a drink</button></div>${
                  ash
                    ? `<p class="dim">Send on an errand</p><div class="row">${Object.keys(ERRANDS)
                        .map(k => `<button data-a="cerr:${i},${k}" title="${ERRANDS[k].d}">${ERRANDS[k].n} (${ERRANDS[k].h} h)</button>`)
                        .join('')}</div>`
                    : ''
                }`
          }</details></div>`;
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

  /* ---- gear ---- */
  wepStats(w) {
    const W = WEAPONS[w.id];
    return [W.dmg * (1 + w.up * 0.08), W.spd, W.rg];
  },
  /** A weapon as a card, compared with the one in your hand. */
  wepCard(w, i, foot = '') {
    const W = WEAPONS[w.id],
      e = G.eq.indexOf(i),
      me = this.wepStats(G.weps[G.eq[G.cur]]),
      st = this.wepStats(w),
      top = [2.6, 1.6, 1.7],
      cmp = k => {
        const d = st[k] - me[k];
        return i === G.eq[G.cur] || Math.abs(d) < 0.01 ? '' : d > 0 ? '<u class="up">+' + d.toFixed(2) + '</u>' : '<u class="dn">' + d.toFixed(2) + '</u>';
      };
    return `<div class="it wp ${i === G.eq[G.cur] ? 'on' : ''}" style="--c:${RARE[W.gr]}"><canvas class="f" data-w="${w.id}"></canvas><div><b>${esc(W.n)}${w.up ? ' +' + w.up : ''}</b><small>${GRADE[W.gr]} ${STYLE[W.k].n.toLowerCase()}${e >= 0 ? `, ${(STYLE[W.k].worn || ['in hand', 'at your side'])[e === G.cur ? 0 : 1]}` : ''}</small>${W.sp ? `<small class="sp">${SPECIAL[W.sp]}</small>` : ''}</div><div class="stats">${['Power', 'Speed', 'Reach'].map((n, k) => `<span>${n}</span>${meter((st[k] / top[k]) * 100, 'var(--c)', `${n} ${st[k].toFixed(2)}`)}<em>${st[k].toFixed(2)}${cmp(k)}</em>`).join('')}</div>${foot}</div>`;
  },
  p_gear() {
    const o = G.weps.map((w, i) => i).sort((a, b) => (G.eq.includes(b) ? 9 : 0) + WEAPONS[G.weps[b].id].gr - (G.eq.includes(a) ? 9 : 0) - WEAPONS[G.weps[a].id].gr);
    // what you have eaten, been given or been struck by, and how much longer it lasts
    const left = t => `${Math.max(1, Math.ceil(t - G.time))} h`,
      up = q => q[0].toUpperCase() + q.slice(1),
      on = [
        G.meal && G.meal.t > G.time && ['heart', up(G.meal.n), MEAL[G.meal.k][1], left(G.meal.t)],
        G.boon && G.boon.t > G.time && ['buff', up(BOON[G.boon.k][0]), BOON[G.boon.k][1], left(G.boon.t)],
        G.flame > G.time && ['sun', 'A lantern flame', 'buried things glow for you', left(G.flame)],
      ].filter(Boolean);
    return `${on.length ? `<ul class="fx">${on.map(([i, a, b, c]) => `<li>${icon(i)}<span><b>${esc(a)}</b>${esc(b)}</span><em>${c}</em></li>`).join('')}</ul>` : ''}<p class="dim">Carry two and change between them in a fight. Smiths in town improve them.</p><div class="cols">${o
      .map(i => {
        const e = G.eq.indexOf(i);
        return this.wepCard(
          G.weps[i],
          i,
          `<div class="row"><button class="${e === 0 ? 'on' : ''}" data-a="eq:${i},0">First hand</button><button class="${e === 1 ? 'on' : ''}" data-a="eq:${i},1">Second hand</button></div><details data-k="w${i}"><summary>About it</summary><p>${esc(WEAPONS[G.weps[i].id].d)}</p></details>`,
        );
      })
      .join('')}</div>`;
  },
  d_gear(b) {
    b.querySelectorAll('canvas[data-w]').forEach(c => drawWep(c, c.dataset.w));
  },
  /** The styles: which one is being looked at, shown at work, and what comes with practice. */
  sty: null,
  way: 'str',
  /** Have you ever held one of these? */
  knows: k => !STYLE[k].late || (G.mast[k] | 0) > 0 || G.weps.some(w => WEAPONS[w.id].k === k),
  /** The weapon to show a style with: the one in your hand, else the best you own, else what beginners get. */
  wepFor(k) {
    const o = G.weps.filter(w => WEAPONS[w.id].k === k).sort((a, b) => WEAPONS[b.id].gr - WEAPONS[a.id].gr)[0];
    return WEAPONS[curWep() && WEAPONS[G.weps[G.eq[G.cur]].id].k === k ? G.weps[G.eq[G.cur]].id : o ? o.id : STYLE[k].first || FIRST_WEP[k]];
  },
  /** What there is to be shown: name, moves, where they come from. */
  waysOf(k) {
    const S = STYLE[k],
      all = L => L.flatMap(i => (MV[i].then ? [i, MV[i].then] : [i]));
    return {
      str: ['String', S.l],
      h: ['Heavy', all([S.h])],
      r: ['Running', [S.r], 'run', 'Attack at a sprint'],
      d: ['Dodging', [S.d], 'run', 'Attack out of a dodge'],
      a: ['Air', S.a, 'air', 'Attack off the ground'],
      e: [ENDER[k][0], all([S.l[0], S.l[1], S.e]), '', 'A heavy after two blows'],
      g: [ENDER[k][1], all([S.l[0], S.l[1], S.l[2], S.g]), '', 'A heavy after three or four'],
    };
  },
  p_mast() {
    const k = STYLE[this.sty] ? this.sty : (this.sty = G.wk()),
      S = STYLE[k],
      l = G.mast[k] | 0,
      ok = this.knows(k),
      way = this.waysOf(k),
      rungs = [
        ...ARTS[k].map((m, i) => [ART_LV[i], m.ic, m.nm, m.d + (i < 3 ? ` Every ${m.cd} seconds.` : ' Your ultimate.'), m.c]),
        [3, 'rise', 'A higher launch', 'Jump in the middle of a string and they go up further.'],
        [6, 'wave', 'The last blow carries', 'It leaves the weapon and goes on without it.'],
        [10, 'heavy', 'Nothing stops you', 'Your heavy blows are finished whatever happens to you meanwhile.'],
      ].sort((a, b) => a[0] - b[0]);
    return `<div class="ways" role="group" aria-label="Style">${Object.keys(STYLE)
      .map(q => {
        const y = this.knows(q);
        return `<button data-a="sty:${q}" class="${q === k ? 'on' : ''} ${y ? '' : 'no'}" aria-pressed="${q === k}" aria-label="${STYLE[q].n}${y ? `, mastery ${G.mast[q] | 0}` : ', not learned'}">${icon(q)}<b>${y ? G.mast[q] | 0 : icon('lock')}</b></button>`;
      })
      .join('')}</div><div class="cols"><div class="it"><div class="ti"><b>${S.n}</b><span class="tag">${ok ? 'Mastery ' + l : 'Not learned'}</span></div>${ok ? meter(((G.mx[k] || 0) / (30 + l * 26)) * 100, '', 'Towards the next mastery') : `<p>${S.late}</p>${SCHOOL.HOME[k] ? `<button class="${G.track === 's_' + k ? 'on' : ''}" data-a="school:${k}">${G.track === 's_' + k ? 'Following this' : 'Go and find out'}</button>` : ''}`}<div class="demo"><canvas></canvas><span id="wayn"></span></div><div class="row kit">${Object.keys(way)
      .map(q => `<button data-a="way:${q}">${way[q][0]}</button>`)
      .join('')}</div><p>${S.blurb}</p><dl class="gb"><dt>${icon('compass')}</dt><dd>${S.play}</dd><dt class="up">${icon('buff')}</dt><dd>${S.good}</dd><dt class="dn">${icon('break')}</dt><dd>${S.bad}</dd></dl><div class="stats">${['Power', 'Speed', 'Reach']
      .map((n, i) => `<span>${n}</span>${meter(Title.RATE[k][i] * 100, 'var(--brass)', `${n} ${Math.round(Title.RATE[k][i] * 100)} of 100`)}<em></em>`)
      .join('')}</div></div><div class="it"><div class="ti"><h3>What practice brings</h3><button data-a="tree:${k}">${icon('rise')}Skills</button></div><ul class="rungs">${rungs
      .map(([n, ic, t, d, c]) => `<li class="${l >= n && ok ? 'ok' : ''}" ${c ? `style="--c:${c}"` : ''}><i>${n || ''}</i>${icon(ic)}<span><b>${esc(t)}</b>${esc(d)}</span></li>`)
      .join('')}</ul></div><div class="it"><div class="ti">${icon('breath')}<b>Breath</b><span class="tag">Mastery ${G.mast.breath | 0}</span></div>${meter(((G.mx.breath || 0) / (30 + (G.mast.breath | 0) * 26)) * 100)}<p>Grows from parries and perfect dodges.</p></div></div>`;
  },
  /** The stage on that page: somebody practising on a straw aunt for as long as the page is open. */
  d_mast(b) {
    const c = b.querySelector('.demo canvas'),
      o = { sty: this.sty, look: Object.assign({}, G.look, { wpn: this.wepFor(this.sty).look }), list: null, from: '' },
      P = Title.practice(c, o);
    this.demo = { P, o };
    this.showWay(0);
    let last = 0;
    const go = now => {
      if (!c.isConnected) return P.drop();
      if (!document.hidden) P.tick(clamp((now - (last || now)) / 1000, 0, 0.05));
      last = now;
      requestAnimationFrame(go);
    };
    requestAnimationFrame(go);
  },
  /** Show one of the ways to strike; `loud` lets it be heard once. */
  showWay(loud) {
    const w = this.waysOf(this.sty),
      q = w[this.way] || w.str;
    this.demo.o.list = q[1];
    this.demo.o.from = q[2] || '';
    this.demo.P.set(loud);
    $('wayn').textContent = q[3] || '';
    $('body')
      .querySelectorAll('.kit button')
      .forEach(b => b.classList.toggle('on', b.dataset.a === 'way:' + this.way));
  },
  p_shard() {
    const o = Object.keys(G.shards).sort((a, b) => (b === G.shard) - (a === G.shard));
    const two = G.sk['shard.c1'] === 1 && o.length > 1;
    return `<p class="dim">${o.length} of ${Object.keys(SHARDS).length} found. One may be bound at a time${two ? ', and a second one lends you its gift' : ''}. They grow by being used, and wake at mastery 10.</p><div class="cols">${
      o
        .map(k => {
          const S = SHARDS[k],
            v = G.shards[k],
            on = G.shard === k,
            c = EL[S.el].c;
          return `<div class="it ${on ? 'on' : ''}" style="--c:${c}"><div class="ti"><span style="color:${c}">${icon('shard')}</span><b>${S.n}</b><span class="tag">${v.lv >= 10 ? 'Awake' : 'Mastery ' + v.lv}</span></div>${meter(v.lv >= 10 ? 100 : (v.xp / (18 + v.lv * 13)) * 100, c)}<div class="pw">${S.m
            .map((m, i) => [m, [1, 2, 4][i]])
            .concat([[S.u, 3, 1]])
            .map(([m, l, u]) => `<span class="${v.lv >= l ? '' : 'no'}" style="--c:${EL[m.el || S.el].c}">${icon(v.lv >= l ? (u ? 'peal' : powerIcon(m)) : 'lock')}<small>${esc(m.nm)}${v.lv >= l ? '' : `<br>at mastery ${l}`}</small></span>`)
            .join('')}</div><div class="row"><button class="${on ? 'on' : ''}" data-a="bind:${k}">${on ? 'Bound to you' : 'Bind this one'}</button>${two && !on ? `<button class="${G.shard2 === k ? 'on' : ''}" data-a="voice:${k}" aria-pressed="${G.shard2 === k}">${G.shard2 === k ? 'Second voice' : 'As second voice'}</button>` : ''}</div><details data-k="s${k}"><summary>What it does to you</summary><p>${S.d}</p><p>${S.pass}</p><p class="warn">Toll: ${S.toll}</p></details></div>`;
        })
        .join('') || '<p>None yet. Captains carry them. Sometimes one falls out of the sky.</p>'
    }</div>`;
  },
  p_breath() {
    return `<p class="dim">Breath fills as you land hits, parry and slip past blows at the last instant.</p><div class="cols">${Object.keys(BREATH)
      .map(k =>
        G.breaths[k]
          ? `<div class="it ${G.breath === k ? 'on' : ''}"><div class="ti">${icon('breath')}<b>${BREATH[k].n}</b><span class="tag">Costs ${BREATH[k].cost}</span></div><p>${BREATH[k].d}</p><p class="dim">${BREATH[k].adv}</p><button class="${G.breath === k ? 'on' : ''}" data-a="breath:${k}">${G.breath === k ? 'Ready' : 'Use this one'}</button></div>`
          : `<div class="it off"><div class="ti">${icon('lock')}<b>Not learned</b></div><p class="dim">A master somewhere teaches this.</p></div>`,
      )
      .join('')}</div>`;
  },

  /* ---- ship ---- */
  p_ship() {
    const s = G.ship,
      S = SHIPS[s.cls],
      T_ = myShipStat(),
      port = !R.sail && R.isl && !ISLES[R.isl].small,
      own = (L, c) => (L.includes(c) ? L : [...L, c]), // a colour from an older voyage stays on the list
      row = (n, v, t, l) => `<span>${n}</span>${meter((v / t) * 100)}<em>${l}</em>`;
    return `<div class="cols"><div class="it"><canvas id="shp"></canvas><b>${S.n}</b><p>${S.d}</p><div class="stats">${row('Hull', s.hp, T_.hp, `${Math.round(s.hp)}/${Math.round(T_.hp)}`)}${row('Speed', T_.spd, 1.7, T_.spd.toFixed(2))}${row('Turning', T_.turn, 3, T_.turn.toFixed(2))}${row('Guns', T_.guns, 12, T_.guns + ' a side')}</div></div><details class="it" data-k="paint"><summary><b>Name and paint</b></summary><label>Ship's name<input id="shn" maxlength="22" value="${esc(s.name)}"></label><p>Hull</p><div class="sw">${swatch(own(LIVERY.hull, s.hullC), s.hullC, 'lhull')}</div><p>Sails</p><div class="sw">${swatch(own(LIVERY.sail, s.sailC), s.sailC, 'lsail')}</div><p>Flag</p><div class="fl">${FLAG_NAMES.map((n, i) => `<button class="${G.flag.s === i ? 'on' : ''}" data-a="flag:${i}" aria-label="${esc(n)}" aria-pressed="${G.flag.s === i}"><canvas width="46" height="36"></canvas></button>`).join('')}</div><div class="sw">${swatch(own(LIVERY.flag, G.flag.c), G.flag.c, 'flagc')}</div></details></div><h3>Shipyard</h3>${
      port
        ? `<div class="row"><button data-a="rep:1" ${s.hp >= T_.hp - 1 ? 'disabled' : ''}>Repair (${this.repCost()} coin)</button></div><br><div class="cols">${Object.keys(UPG)
            .map(k => {
              const l = s.up[k] | 0,
                c = UPG[k].c * (l + 1);
              return `<div class="it"><div class="ti"><b>${UPG[k].n}</b><span class="tag">${l} of 6</span></div><p>${UPG[k].d}</p><button data-a="upg:${k}" ${l >= 6 || G.coin < c ? 'disabled' : ''}>${l >= 6 ? 'Finished' : `Improve (${fmt(c)} coin)`}</button></div>`;
            })
            .join('')}${['sloop', 'brig', 'galleon']
            .filter(k => k !== s.cls && !S.legend)
            .map(
              k =>
                `<div class="it"><canvas class="shb" data-k="${k}"></canvas><b>${SHIPS[k].n}</b><p>${SHIPS[k].d} ${SHIPS[k].guns} guns a side, ${6 + SHIPS[k].hold} berths.</p><button data-a="buy:${k}" ${G.coin < SHIPS[k].cost ? 'disabled' : ''}>Buy (${fmt(SHIPS[k].cost)} coin)</button></div>`,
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
      S = VISTA.RIGS[G.ship.cls] || VISTA.RIGS.brig,
      H = Math.round(Math.max(...S.m.map(m => m[1])) + S.h + 60),
      W = Math.round(H * 1.62),
      g = c.getContext('2d'),
      who = (L, act, th) => ({ look: Object.assign({}, L, { wpn: null }), act, th }),
      crew = [who(G.look, 'idle_proud', 0.35)];
    c.width = W;
    c.height = H;
    G.crew.filter(q => !q.away).slice(0, 4).forEach((q, i) => crew.push(who(crewDef(q).look, ['arms', 'look', 'idle', 'idle'][i], [0.7, 0.5, 0.9, 0.3][i])));
    this.berth = this.berth || VISTA.scene();
    // she sails for as long as the page is open
    let last = -99;
    const sail = now => {
      if (!c.isConnected) return;
      if (now - last > 32) {
        last = now;
        this.berth.draw(g, W, H, now / 1000, { hour: hourOf(), hz: Math.round(H * 0.62), wl: H - 22, ship: { o: myLook(), x: Math.round(W * 0.47), crew }, isles: [['harbour', W * 0.6], ['arch', -40]], gulls: 2 });
      }
      requestAnimationFrame(sail);
    };
    sail(performance.now());
    b.querySelectorAll('.fl canvas').forEach((q, i) => q.getContext('2d').drawImage(Title.flag(i, G.flag.c, 42, 28, 0.6), 2, -2));
    // the ones for sale, in your colours, all to the same measure
    b.querySelectorAll('.shb').forEach(q => {
      const L = VISTA.light(10),
        k = q.getContext('2d'),
        im = VISTA.ship(Object.assign(myLook(), { cls: q.dataset.k }), 0);
      q.width = 290;
      q.height = 226;
      for (let y = 0; y < 210; y += 4) ARCH.F(k, mixC(L.sky[2], L.sky[6], y / 210), 0, y, 290, 4);
      k.drawImage(im.c, Math.round(145 + im.ox * 2), Math.round(210 + im.oy * 2));
      ARCH.F(k, L.sea[1], 0, 210, 290, 16);
      for (let i = 0; i < 26; i++) ARCH.F(k, i % 3 ? L.sea[0] : L.crest, hash2(i, 4) * 290, i < 9 ? 210 : 212 + hash2(i, 9) * 13, 8 + hash2(i, 2) * 16, 1);
    });
    b.querySelector('#shn').oninput = e => {
      G.ship.name = e.target.value || 'Unnamed';
      $('mh').textContent = G.ship.name;
    };
  },

  /* ---- captain ---- */
  p_name() {
    const V = G.rival,
      p = R.p;
    return `<div class="cols"><div class="it hero"><canvas class="f" id="mep"></canvas><div><small>${G.title ? esc(titleName(G.title)) : 'No title yet'}</small><b>Level ${G.lvl}</b>${meter((G.xp / TUNE.xp(G.lvl)) * 100, '#ffce5a')}<small>${fmt(G.xp)} of ${fmt(TUNE.xp(G.lvl))} to the next</small></div>${SKILL.free() > 0 ? `<button class="go" data-a="tab:skill">${SKILL.free()} skill ${SKILL.free() === 1 ? 'point' : 'points'} to spend</button>` : ''}<div class="stats"><span>Health</span>${meter((p.hp / p.max) * 100, '#ee6a4c')}<em>${Math.ceil(p.hp)}/${Math.round(p.max)}</em><span>Price</span>${meter(Math.min(100, Math.sqrt(G.bounty / 5e5) * 100), '#ff9d86')}<em>${fmt(G.bounty)}</em><span>Notice</span>${meter(G.heat, '#ff9d86')}<em>${G.heat > 60 ? 'fierce' : G.heat > 25 ? 'warm' : 'cool'}</em></div></div><div class="it cr1"><canvas class="f" id="riv"></canvas><div><b>${esc(V.n)}</b><small>Your rival, level ${V.lvl}, ${V.temper}</small><small>${V.met ? `You lead ${V.l} to ${V.w}` : 'You have not met. They have heard of you.'}</small></div>${V.mood > 40 ? '<p>Almost a friend.</p>' : V.mood < -40 ? '<p>Holds a grudge.</p>' : ''}</div></div>${this.record()}`;
  },
  d_name(b) {
    portrait(b.querySelector('#riv'), G.rival.look, 'idle', 0, 2);
    portrait(b.querySelector('#mep'), G.look, 'idle', 0, 1);
  },
  p_title() {
    return `<p class="dim">${G.titles.length} of ${TITLES.length} earned. The one you go by appears on your poster.</p><div class="cols">${TITLES.slice()
      .sort((a, b) => G.titles.includes(b[0]) - G.titles.includes(a[0]))
      .map(t => {
        const h = G.titles.includes(t[0]);
        return `<div class="it ${G.title === t[0] ? 'on' : ''} ${h ? '' : 'off'}"><b>${t[1]}</b><p class="dim">${t[2]}</p>${h ? `<button class="${G.title === t[0] ? 'on' : ''}" data-a="title:${t[0]}">${G.title === t[0] ? 'Known as this' : 'Be known as this'}</button>` : ''}</div>`;
      })
      .join('')}</div>`;
  },
  p_rep() {
    return `<div class="cols">${['free', 'ledger', 'pirate', 'choir'].map(f => `<div class="it"><div class="ti"><i class="flag" style="background:${FAC[f].c}"></i><b>${FAC[f].n}</b></div>${meter(((G.rep[f] || 0) + 100) / 2, FAC[f].c)}<p>${standing(G.rep[f] || 0)}</p></div>`).join('')}</div>`;
  },

  /* ---- options ---- */
  p_opt() {
    const o = G.opt,
      t = (k, l, q, d) =>
        `<div class="op"><b>${l}</b>${d ? `<small>${d}</small>` : ''}<div class="seg">${q.map(v => `<button class="${(o[k] === undefined ? q[0][0] : o[k]) === v[0] ? 'on' : ''}" data-a="opt:${k},${v[0]}">${v[1]}</button>`).join('')}</div></div>`,
      vol = [
        [0, 'Off'],
        [0.3, 'Low'],
        [0.6, 'Mid'],
        [1, 'High'],
      ];
    return `<div class="cols"><div class="it"><h3>Play</h3>${t('diff', 'Difficulty', [
      [0, 'Gentle'],
      [1, 'Fair'],
      [2, 'Merciless'],
    ])}${In.touch ? '<button data-a="tlay:1">Move and resize the buttons</button>' : ''}</div><div class="it"><h3>Sound</h3>${t('snd', 'Effects', vol)}${t('mus', 'Music', [
      [0, 'Off'],
      [0.25, 'Low'],
      [0.5, 'Mid'],
      [1, 'High'],
    ])}${navigator.audioSession ? t('loud', 'When the phone is on silent', [[0, 'Stay quiet'], [1, 'Play anyway']]) : ''}</div><div class="it"><h3>Picture</h3>${t('shake', 'Screen shake', [
      [0, 'Off'],
      [0.5, 'Half'],
      [1, 'Full'],
    ])}${t('flash', 'Flashes', [
      [0, 'Reduced'],
      [1, 'Full'],
    ])}${t('fx', 'Particles', [
      [0, 'Light'],
      [1, 'Full'],
    ])}${t('txt', 'Text size', [
      [0, 'Normal'],
      [1, 'Large'],
      [2, 'Larger'],
    ])}</div><div class="it"><h3>How to fight</h3>${this.howTo()}</div><div class="it"><h3>Your voyage</h3><p>It saves on its own, in this browser only. A voyage code lets you keep a copy or move to another device.</p><div class="row"><button data-a="save:1">Save now</button><button data-a="code:out">Copy voyage code</button><button data-a="code:in">Use a code</button><button data-a="wipe:1">Abandon this voyage</button></div></div></div>`;
  },
});
/** The fighting rules, one line for each button, worded for the way you are playing. */
UI.howTo = function () {
  const t = In.touch,
    k = (touch, key) => (t ? touch : `<kbd>${key}</kbd>`),
    L = [
      [G && G.wk ? G.wk() : 'blade', `${k('Tap attack', 'J')} for a string of blows. ${t ? 'Hold it' : '<kbd>K</kbd>'} for a heavy: it breaks guards, and hits harder the longer you gather it.`],
      ['combo', `End a string with a heavy. After two blows it is one last strike, after three or four quite another.`],
      ['charge', `Run at somebody and attack: every weapon has a blow for that.`],
      [ARTS[G && G.wk ? G.wk() : 'blade'][0].ic, `${t ? 'The buttons above attack' : '<kbd>U</kbd> <kbd>O</kbd> <kbd>P</kbd>'} are your weapon's techniques, and ${t ? 'the last one' : '<kbd>Y</kbd>'} its ultimate. They open as you get better with it. ${t ? 'The small round button' : '<kbd>T</kbd>'} changes to a shard's powers and back.`],
      ['guard', `${k('Hold block', 'I')} to soak a blow. Raise it just before the blow lands to parry, then attack at once to counter. At a sprint it is a slide, under shots and through ankles.`],
      ['dodge', `${k('Dodge', 'L')} goes where you push: in under their guard, round them, or back. At the last instant the world slows for everyone but you. Attack out of it for a dash strike. In deep water it dives.`],
      ['jump', `${k('Jump', 'Space')}, and jump again in the air. In the middle of a string it launches them, and you carry on up there. A heavy from the air plunges.`],
      ['finish', `A foe with a mark overhead is ready to be finished. Stand close and press ${t ? 'attack' : '<kbd>K</kbd>'}.`],
      ['breath', `The green bar is your wind. Dodges, heavies and blocked blows spend it. Run dry and you are slow until it returns.`],
    ];
  return `<ul class="how">${L.map(([i, s]) => `<li>${icon(i)}<span>${s}</span></li>`).join('')}</ul><p class="wn"><i class="am"></i>Amber on the ground can be blocked. <i class="rd"></i>Red cannot: move.</p>${
    t ? '' : '<p><kbd>WASD</kbd> or arrows move, <kbd>E</kbd> uses, <kbd>H</kbd> breathes, <kbd>G</kbd> changes breath, <kbd>R</kbd> swaps weapon, <kbd>Tab</kbd> menu, <kbd>M</kbd> map, <kbd>Q</kbd> crew.</p>'
  }`;
};
const wepPics = new Map();
/** Draw a weapon on its own, slantwise. */
function drawWep(c, id) {
  let s = wepPics.get(id);
  if (!s) wepPics.set(id, (s = PUP.mkSlot()), FIG.alone(s, WEAPONS[id].look, 70));
  c.width = c.height = 72;
  c.getContext('2d').drawImage(s.c, 0, 0, s.w, s.h, Math.round(36 - s.w / 2), Math.round(36 - s.h / 2), s.w, s.h);
}
let chartBase = null;
/** The sea chart: only what you have seen, with flags, ships and rumours. Names stay readable at any size. */
function drawChart(c, V, sel) {
  const z = WORLD,
    k0 = ISL.filter(i => G.isl[i].spot || G.isl[i].seen).join();
  if (!chartBase || chartBase.k !== k0 || chartBase.z !== z) {
    const b = (chartBase = chartBase || mkCanvas(z.w, z.h)),
      bg = b.getContext('2d'),
      im = bg.createImageData(z.w, z.h),
      D = new Uint32Array(im.data.buffer);
    b.k = k0;
    b.z = z;
    for (let i = 0; i < D.length; i++) {
      const x = i % z.w,
        y = (i / z.w) | 0,
        s = z.is[i],
        id = s && ISL[s - 1];
      let k = nz(N3, x * 2, y * 2) > 0.3 ? 0x1a5079 : 0x1d5a86;
      if (x % 64 === 0 || y % 64 === 0) k = shade(k, 0.07);
      if (id && (G.isl[id].spot || G.isl[id].seen)) k = z.t[i] ? tileCol(z.t[i], z.pal[s]) : k;
      D[i] = packC(k);
    }
    bg.putImageData(im, 0, 0);
  }
  const d = Math.min(3, devicePixelRatio || 1),
    W = c.clientWidth || 640,
    H = c.clientHeight || 480;
  if (c.width !== Math.round(W * d)) {
    c.width = Math.round(W * d);
    c.height = Math.round(H * d);
  }
  const g = c.getContext('2d'),
    f = Math.max(W / z.w, H / z.h) * V.z;
  V.w = W / f;
  V.h = H / f;
  V.x = clamp(V.x, V.w / z.w / 2, 1 - V.w / z.w / 2);
  V.y = clamp(V.y, V.h / z.h / 2, 1 - V.h / z.h / 2);
  V.ox = V.x * z.w - V.w / 2;
  V.oy = V.y * z.h - V.h / 2;
  g.setTransform(d, 0, 0, d, 0, 0);
  g.imageSmoothingEnabled = false;
  g.drawImage(chartBase, V.ox, V.oy, V.w, V.h, 0, 0, W, H);
  const X = x => (x / 16 - V.ox) * f,
    Y = y => (y / 16 - V.oy) * f,
    lab = (s, x, y, col = '#fff', sz = 13) => {
      s = apart(s);
      g.font = `700 ${sz}px "Pixelify Sans","Atkinson Hyperlegible",sans-serif`;
      g.textAlign = 'center';
      g.lineWidth = 4;
      g.lineJoin = 'round';
      g.strokeStyle = '#0d2230';
      g.strokeText(s, x, y);
      g.fillStyle = col;
      g.fillText(s, x, y);
    };
  for (const id of ISL) {
    const s = G.isl[id],
      I = z.info[id],
      x = X(I.cx),
      y = Y(I.cy);
    if (!(s.spot || s.seen)) {
      if (!ISLES[id].hidden) lab('?', x, y, '#8fb8c9', 18);
      continue;
    }
    g.fillStyle = '#0d2230';
    g.fillRect(x - 1, y - 17, 2, 18);
    g.fillStyle = FAC[s.own].c;
    g.fillRect(x + 1, y - 17, 13, 9);
    if (s.raid) lab('!', x + 20, y - 8, '#ff7d5a', 17);
    if (FINDS.whole(id)) {
      // nothing left to find: a star on the flagpole
      g.beginPath();
      for (let i = 0; i < 10; i++) g.lineTo(x - 8 + Math.sin((i / 10) * TAU) * (i % 2 ? 3 : 7), y - 10 - Math.cos((i / 10) * TAU) * (i % 2 ? 3 : 7));
      g.closePath();
      g.lineWidth = 3;
      g.strokeStyle = '#0d2230';
      g.stroke();
      g.fillStyle = '#ffce5a';
      g.fill();
    }
    if (id === sel) {
      g.strokeStyle = '#ffe08a';
      g.lineWidth = 3;
      g.beginPath();
      g.arc(x, y, (I.r / 16) * f + 6, 0, TAU);
      g.stroke();
    }
    lab(ISLES[id].n, x, Math.min(H - 5, y + (I.r / 16) * f + 14), id === sel ? '#ffe08a' : '#fff', V.z > 1.6 ? 15 : 12);
  }
  const P = R.z === WORLD ? R.p : R.back && R.back.x ? R.back : G.ship;
  for (const v of G.fleet)
    if (hypot(v.x - P.x, v.y - P.y) < 2400) {
      g.fillStyle = '#0d2230';
      g.fillRect(X(v.x) - 4, Y(v.y) - 4, 8, 8);
      g.fillStyle = FAC[v.fac].c;
      g.fillRect(X(v.x) - 3, Y(v.y) - 3, 6, 6);
    }
  // the rings where a dive is worth the breath
  g.lineWidth = 2;
  for (const id of ISL)
    if (known(id)) {
      const r = diveRing(id),
        dry = FINDS.count(id).parts.some(p => p[0] === 'reef' && p[1] >= p[2]), // nothing left down there
        light = dry ? '#5b8fa6' : '#d8f6f2';
      for (const [c, k] of [
        ['#0d2230', 5.5],
        [light, 4.5],
        [light, 1.5],
      ]) {
        g.strokeStyle = c;
        g.beginPath();
        g.ellipse(X(r.x), Y(r.y), k, k * 0.75, 0, 0, TAU);
        g.stroke();
      }
    }
  // the one thing on each island worth walking to, once you have
  for (const id in WILD.LAND)
    if (G.done['land.' + id]) {
      const s = z.info[id].spots.look,
        a = X(s.x),
        b = Y(s.y);
      for (const [c, k] of [
        ['#0d2230', 7],
        ['#ffe9a0', 4.5],
      ]) {
        g.fillStyle = c;
        g.beginPath();
        g.moveTo(a, b - k);
        g.lineTo(a + k, b);
        g.lineTo(a, b + k);
        g.lineTo(a - k, b);
        g.fill();
      }
      if (V.z > 3) lab(WILD.LAND[id].n, a, b - 11, '#ffe9a0', 12);
    }
  if (R.mark && R.mark.x) {
    const a = X(R.mark.x),
      b = Y(R.mark.y);
    g.fillStyle = '#0d2230';
    g.fillRect(a - 2, b - 21, 4, 22);
    g.fillRect(a, b - 21, 17, 13);
    g.fillStyle = '#ff8a5c';
    g.fillRect(a + 2, b - 19, 13, 9);
    if (R.mark.n && V.z > 1.6) lab(R.mark.n, a, b + 15, '#ffb08a', 12);
  }
  const q = questTarget(1);
  if (q) {
    g.strokeStyle = '#ffe08a';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(X(q.x), Y(q.y), 11, 0, TAU);
    g.stroke();
  }
  g.fillStyle = '#fff';
  g.strokeStyle = '#0d2230';
  g.lineWidth = 2;
  g.beginPath();
  g.arc(X(P.x), Y(P.y), 6, 0, TAU);
  g.fill();
  g.stroke();
}
