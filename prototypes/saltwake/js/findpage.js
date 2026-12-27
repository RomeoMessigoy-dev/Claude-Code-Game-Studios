/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake finds, on paper: the passport with a stamp from every island, the shelves with what was brought up, carried and
   landed, and the bell as far as it is together. What is in them is counted in finds.js. */
'use strict';
(() => {
  const SETS = {
      isle: ['Islands', 'map'],
      sea: ['Lost things', 'dive'],
      wep: ['Weapons', 'blade'],
      bell: ['The bell', 'peal'],
      fish: ['Catch', 'fish'],
    },
    SAY = {
      isle: 'islands seen to the last corner',
      sea: 'brought up from the sea floor',
      wep: 'weapons have been in your hand',
      bell: 'pieces of the bell',
      fish: 'kinds of catch',
    };
  /** How much there is of each, and how much of it has been found. */
  const tally = k =>
    k === 'isle'
      ? [FINDS.wholes(), ISL.length]
      : k === 'sea'
        ? [ALOFT.foundN(), ALOFT.COUNT]
        : k === 'wep'
          ? [Object.keys(G.got.w).length, Object.keys(WEAPONS).length]
          : k === 'bell'
            ? [Object.keys(G.shards).length, Object.keys(SHARDS).length]
            : [Object.keys(G.got.f).length, PLAY.FISH.length];
  const known_ = id => G.isl[id].seen || G.isl[id].spot,
    cut = s => s.split(',')[0].replace(/^(A|An|One) /, m => (m === 'One ' ? 'One ' : '')).replace(/^./, c => c.toUpperCase());

  /* ---------- the passport ---------- */
  /** What a part of an island is called, once it is known what it is. */
  const partName = (id, k, ok) => {
    const D = ISLES[id];
    if (k === 'boss') return (G.boss[D.boss] || {}).met ? BOSS[D.boss].n : 'A captain';
    if (k === 'land') return ok ? WILD.LAND[id].n : FINDS.PARTS.land[1];
    if (k === 'tale') {
      const q = QUESTS['i_' + id] ? 'i_' + id : 'm8';
      return G.quests[q] ? QUESTS[q].n : FINDS.PARTS.tale[1];
    }
    return FINDS.PARTS[k][1];
  };
  function page(id) {
    const s = G.isl[id];
    if (!s.seen)
      return `<div class="it"><b>${s.spot ? ISLES[id].n : 'An empty page'}</b><p>${
        s.spot ? 'You have only seen it from the sea, or on a chart. The stamp is given ashore.' : ISLES[id].hidden ? 'It is not on any chart. Somebody must have been there, or there would not be a page for it.' : 'Nowhere you have heard of yet.'
      }</p>${s.spot ? `<button data-a="onmap:${id}">Show it on the map</button>` : ''}</div>`;
    const c = FINDS.count(id),
      w = FINDS.whole(id),
      left = c.parts.filter(p => p[1] < p[2]),
      full = c.parts.filter(p => p[1] >= p[2]),
      row = ([k, a, b]) =>
        `<li class="${a >= b ? 'ok' : ''}">${icon(FINDS.PARTS[k][0])}<span><b>${esc(partName(id, k, a >= b))}${b > 1 ? `<em>${a} of ${b}</em>` : ''}</b>${a < b ? `<small>${k === 'boss' && !(G.boss[ISLES[id].boss] || {}).met ? 'Not met yet, and not far.' : k === 'chest' && ISLES[id].small ? 'There is one. Nobody has been here to take it.' : FINDS.PARTS[k][2]}</small>` : ''}</span></li>`;
    return `<div class="it"><div class="ti"><b>${ISLES[id].n}</b><span class="tag">${c.have} of ${c.all}</span></div>${
      w
        ? `<p class="qt">${esc(FINDS.THANKS[id])}</p><p class="dim">${ISLES[id].small ? 'Nothing left to find here.' : 'Everything you buy here is a tenth cheaper, for good.'}</p>`
        : meter((c.have / c.all) * 100, '', `${c.have} of ${c.all} found`)
    }<ul class="lft">${left.map(row).join('')}</ul>${full.length ? `<ul class="lft in">${full.map(row).join('')}</ul>` : ''}<button data-a="onmap:${id}">Show it on the map</button></div>`;
  }
  const stampCell = (id, i) => {
    const s = G.isl[id],
      w = FINDS.whole(id),
      c = s.seen ? FINDS.count(id) : null,
      n = known_(id) ? ISLES[id].n : 'Somewhere';
    return `<button class="stamp ${w ? 'fin' : s.seen ? '' : 'un'}" data-a="look:${id}" aria-expanded="false" aria-label="${esc(n)}: ${w ? 'all of it found' : c ? `${c.have} of ${c.all} found` : 'not been there'}"><canvas data-s="${s.seen ? id : ''}" data-ck="s${id}${w ? 1 : 0}${s.seen ? 1 : 0}" width="96" height="96"></canvas><b>${esc(n)}</b>${
      c && !w ? meter((c.have / c.all) * 100) : ''
    }<small>${w ? 'All of it' : c ? `${c.have} of ${c.all}` : s.spot ? 'Not been ashore' : 'Not found'}</small></button>`;
  };

  /* ---------- the shelves ---------- */
  /** One thing on a shelf. `u` is what it is known by, `t` the kind of picture. */
  const cell = (u, t, ok, label, say, c) =>
    `<button class="fd ${ok ? '' : 'un'}" data-a="look:${u}" aria-expanded="false" ${ok && c ? `style="--c:${c}"` : ''} ${label ? '' : `aria-label="${esc(say)}"`}><canvas data-t="${t}" data-u="${u}" data-ck="${t}${u}${ok ? 1 : 0}" ${ok ? '' : 'data-un="1"'}></canvas>${label ? `<small>${esc(label)}</small>` : ''}</button>`;
  /** What is written on the card beside it. */
  function card(u) {
    const [a, b] = u.split('/');
    if (WEAPONS[a]) {
      const W = WEAPONS[a];
      return G.got.w[a] ? `<b style="color:${RARE[W.gr]}">${esc(W.n)}</b><small>${GRADE[W.gr]}${W.sp ? `. ${SPECIAL[W.sp]}` : ''}</small><p>${esc(W.d)}</p>` : `<b>${GRADE[W.gr]}, and not yours yet</b><p>${esc(FINDS.lead(a))}</p>`;
    }
    if (ALOFT.LOST[a]) {
      const [n, s] = ALOFT.LOST[a][+b];
      return G.done[`${ALOFT.KEEP(a)}.${b}`] ? `<b>${esc(n)}</b><p>${esc(s)}</p>` : `<b>Still down there</b><p>${FINDS.PARTS.sunk[2]}</p>`;
    }
    const f = PLAY.FISH.find(q => q[0] === u),
      g = f && G.got.f[u];
    if (f) return g ? `<b>${esc(f[0])}</b><small>${g[0]} landed${f[3] ? `, the biggest ${g[1]} inches` : ''}</small><p>${esc(f[5])}</p>` : `<b>Not landed yet</b><p>${BITES[u] || 'It is out there, and it has seen your line. Any harbour with a jetty will do.'}</p>`;
    return '';
  }
  const BITES = {
    'Moon bream': 'It bites more at night, when somebody is thinking about something else.',
    'Bell eel': 'It comes up in foul weather. You will hear it before you see it.',
    'Old Forty': 'It has been hooked forty times and landed none. Bring patience.',
    'A boot': 'Sooner or later everybody lands one.',
    'A bottle': 'Somebody threw it in. Somebody is meant to get it out.',
  };
  const shelf = (head, n, cells, k = '') => `<div class="it shelf ${k}"><div class="ti">${head}<span class="tag">${n}</span></div><div class="fr">${cells}</div><div class="say" aria-live="polite"></div></div>`;

  /* ---------- the bell ---------- */
  function piece(k) {
    const S = SHARDS[k],
      v = G.shards[k],
      c = EL[S.el].c;
    return v
      ? `<div class="ti"><span style="color:${c}">${icon('shard')}</span><b>${S.n}</b><span class="tag">${v.lv >= 10 ? 'Awake' : 'Mastery ' + v.lv}</span></div><p>${esc(S.d)} ${esc(S.pass)}</p><p class="dim">${esc(S.toll)}</p><button data-a="tab:shard">Look at its powers</button>`
      : `<div class="ti">${icon('lock')}<b>A piece is missing</b></div><p>${esc(FINDS.trail(k))}</p>`;
  }

  Object.assign(UI, {
    p_find() {
      const k = SETS[this.fg] ? this.fg : (this.fg = 'isle'),
        [a, b] = tally(k),
        P = {
          isle: () => `<div class="stamps">${ISL.map(stampCell).join('')}</div>`,
          sea: () => {
            const L = Object.keys(ALOFT.LOST).filter(id => G.isl[id].seen),
              more = Object.keys(ALOFT.LOST).length - L.length;
            return `<div class="cols shs">${L.map(id => {
              const got = [0, 1, 2].map(i => !!G.done[`${ALOFT.KEEP(id)}.${i}`]);
              return shelf(`<b>${ISLES[id].n}</b>`, `${got.filter(Boolean).length} of 3`, got.map((ok, i) => cell(`${id}/${i}`, 'k', ok, ok ? cut(ALOFT.LOST[id][i][0]) : 'Not found')).join(''));
            }).join('')}</div>${more ? `<p class="dim">${more === 1 ? 'One more island has' : `${more} more islands have`} something on the bottom, close to the shore.</p>` : ''}`;
          },
          wep: () =>
            `<div class="cols shs">${Object.keys(STYLE)
              .map(s => {
                const W = Object.keys(WEAPONS)
                  .filter(w => WEAPONS[w].k === s)
                  .sort((x, y) => WEAPONS[x].gr - WEAPONS[y].gr);
                return shelf(`${icon(SKILL.what(s).ic)}<b>${STYLE[s].n}</b>`, `${W.filter(w => G.got.w[w]).length} of ${W.length}`, W.map(w => cell(w, 'w', !!G.got.w[w], '', G.got.w[w] ? WEAPONS[w].n : `${GRADE[WEAPONS[w].gr]}, not held yet`, RARE[WEAPONS[w].gr])).join(''), 'five');
              })
              .join('')}</div>`,
          bell: () => {
            const K = Object.keys(SHARDS),
              sel = SHARDS[this.fp] ? this.fp : (this.fp = K.find(q => G.shards[q]) || K[0]);
            return `<div class="belr"><canvas class="bel" data-ck="bell" width="132" height="140" role="img" aria-label="The bell: ${a} of ${b} pieces"></canvas><div><div class="it say" aria-live="polite">${piece(sel)}</div><div class="pcs" role="group" aria-label="The pieces">${K.map(
              q => `<button data-a="look:${q}" class="${q === sel ? 'on' : ''} ${G.shards[q] ? '' : 'un'}" aria-pressed="${q === sel}" style="--c:${EL[SHARDS[q].el].c}"><i></i>${G.shards[q] ? SHARDS[q].n.replace(' Shard', '') : 'Missing'}</button>`,
            ).join('')}</div></div></div>${a === b ? '<p class="qt">It is whole. It hums when you put your hand on the page. Nobody is on the stairs.</p>' : ''}`;
          },
          fish: () =>
            shelf('<b>From the end of a line</b>', `${a} of ${b}`, PLAY.FISH.map(f => cell(f[0], 'f', !!G.got.f[f[0]], G.got.f[f[0]] ? cut(f[0]) : 'Not landed')).join(''), 'fsh'),
        };
      return `<div class="dsum"><b>${a}</b><span>of ${b} ${SAY[k]}</span>${meter((a / b) * 100, '', `${a} of ${b}`)}</div><div class="ways dgs" role="group" aria-label="Which finds">${Object.keys(SETS)
        .map(q => {
          const n = tally(q);
          return `<button data-a="find:${q}" class="${q === k ? 'on' : ''}" aria-pressed="${q === k}">${icon(SETS[q][1])}<span>${SETS[q][0]}</span><b>${n[0]}/${n[1]}</b></button>`;
        })
        .join('')}</div>${P[k]()}`;
    },
    d_find(b) {
      const bel = b.querySelector('canvas.bel');
      if (bel) {
        const K = Object.keys(SHARDS);
        FINDS.drawBell(bel, K.indexOf(this.fp));
        bel.onclick = e => {
          const r = bel.getBoundingClientRect(),
            i = FINDS.pieceAt((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
          if (i >= 0) this.act('look', K[i]);
        };
      }
      const L = [...b.querySelectorAll('canvas[data-s], canvas[data-t]')].filter(c => !c.dataset.ok);
      // a few pictures to a frame, so that the page is there at once
      const go = () => {
        const t0 = performance.now();
        do {
          const c = L.shift();
          if (!c) return;
          if (c.isConnected) paint(c);
        } while (performance.now() - t0 < 7);
        requestAnimationFrame(go);
      };
      go();
    },
    /** Something on the page is looked at, or put back. The page stays where it is: only the words come and go. */
    peek(v) {
      const b = $('body');
      if (SHARDS[v]) {
        this.fp = v;
        b.querySelector('.belr .say').innerHTML = piece(v);
        FINDS.drawBell(b.querySelector('.bel'), Object.keys(SHARDS).indexOf(v));
        b.querySelectorAll('.pcs button').forEach(q => {
          const on = q.dataset.a === 'look:' + v;
          q.classList.toggle('on', on);
          q.setAttribute('aria-pressed', on);
        });
        return;
      }
      const el = [...b.querySelectorAll('.stamp, .fd')].find(q => q.dataset.a === 'look:' + v);
      if (!el) return;
      const was = el.classList.contains('on');
      b.querySelectorAll('.stamp.on, .fd.on').forEach(q => {
        q.classList.remove('on');
        q.setAttribute('aria-expanded', false);
      });
      b.querySelectorAll('.shelf .say').forEach(q => (q.innerHTML = ''));
      b.querySelectorAll('.stamps > .whoc').forEach(q => q.remove());
      if (was) return;
      el.classList.add('on');
      el.setAttribute('aria-expanded', true);
      let d;
      if (el.classList.contains('stamp')) {
        d = document.createElement('div');
        d.className = 'whoc';
        d.innerHTML = page(v);
        el.after(d);
      } else {
        d = el.closest('.shelf').querySelector('.say');
        d.innerHTML = card(v);
      }
      d.scrollIntoView({ block: 'nearest', behavior: G.opt.fx === 0 ? 'auto' : 'smooth' });
    },
    /** All of an island has been found: its stamp comes down on the table where the messages hang. */
    whole(id) {
      const d = document.createElement('div');
      d.className = 'dd';
      d.style.animationDuration = '6.8s';
      d.innerHTML = `<span class="ppr"><canvas width="96" height="96"></canvas></span><span><b>All of ${esc(ISLES[id].n)}</b><small>${esc(FINDS.THANKS[id])}</small><em>${icon('star')}A skill point, ${fmt(FINDS.PAY(id))} coin</em></span>`;
      const c = d.querySelector('canvas');
      c.getContext('2d').drawImage(FINDS.stamp(id).c, 0, 0);
      putUp(d, 6800);
      Snd.play('stamp');
      later(0.62, () => Snd.play('deed3'));
      // whoever is about when it is said has something to say to it
      if (!R.sail && R.z === WORLD && R.isl === id)
        nearby(id).forEach((q, i) =>
          later(0.5 + i * 0.35, () => {
            if (q.gone || q.hidden || R.cine) return;
            q.talk = R.t + 2.6; // they stop where they are for as long
            q.act = 'cheer';
            q.holdW = q.carry = 0;
            q.th = undefined;
            q.f = R.p.x > q.x ? 1 : -1;
            say(q, HAIL[(i + dayOf()) % HAIL.length].replace('NAME', G.name), 3);
          }),
        );
    },
  });
  const HAIL = ['Somebody who has seen ALL of it!', 'NAME! You found it!', 'Even the bit behind the shed?', 'That is one of ours now.', 'I have lived here all my life and I have not done that.'];
  /** The nearest few people of the town who are free to look up. */
  const nearby = id =>
    R.ents
      .filter(q => q.kind === 'npc' && !q.post && !q.pet && !q.hidden && !q.pose && !q.hurtE && q.isl === id && dist(q, R.p) < 170)
      .sort((a, b) => dist(a, R.p) + (a.y < R.p.y - 20 ? 90 : 0) - dist(b, R.p) - (b.y < R.p.y - 20 ? 90 : 0)) // behind the captain the paper hangs in front of them
      .slice(0, 3);

  /** One picture on the page. What has not been found is a shape and nothing else. */
  function paint(c) {
    const D = c.dataset;
    if (D.s !== undefined) {
      const g = c.getContext('2d');
      if (D.s) g.drawImage(FINDS.stamp(D.s).c, 0, 0);
      else {
        g.strokeStyle = g.fillStyle = '#a08a5e';
        g.lineWidth = 2;
        g.setLineDash([5, 6]);
        g.beginPath();
        g.arc(48, 48, 40, 0, TAU);
        g.stroke();
        g.font = '700 40px "Pixelify Sans", sans-serif';
        g.textAlign = 'center';
        g.fillText('?', 48, 62);
      }
    } else if (D.t === 'w') drawWep(c, D.u);
    else {
      const s = D.t === 'k' ? FINDS.look(...D.u.split('/')) : FINDS.fishPic(D.u);
      c.width = s.c.width;
      c.height = s.c.height;
      c.getContext('2d').drawImage(s.c, 0, 0);
    }
    if (D.un) {
      const g = c.getContext('2d');
      g.globalCompositeOperation = 'source-in';
      g.fillStyle = '#41788b';
      g.fillRect(0, 0, c.width, c.height);
      g.globalCompositeOperation = 'source-over';
    }
    D.ok = 1;
    c.classList.add('in');
  }
  SFX.stamp = S => {
    // a drawer, a breath, and the clerk's fist
    S.noise(0.07, 900, 0.06, 1.2, 'bandpass', 1500, 0.06);
    S.tone(118, 46, 0.2, 'sine', 0.42, 0.3);
    S.noise(0.06, 420, 0.32, 0.8, 'lowpass', 0, 0.3);
    S.noise(0.05, 3200, 0.05, 1.6, 'highpass', 0, 0.31);
    S.tone(640, 610, 0.05, 'square', 0.03, 0.3);
  };
})();
