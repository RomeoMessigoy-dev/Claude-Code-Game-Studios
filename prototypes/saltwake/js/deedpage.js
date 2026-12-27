/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake deeds, on paper: the page with the deeds and the notice when one is done, the numbers on the captain's page, and
   the wall with a poster for every captain there is. What they show is counted in deeds.js. */
'use strict';
(() => {
  const { SETS, LIST, at } = DEEDS,
    pct = (a, b) => (b ? Math.round((a / b) * 100) : 0),
    much = n => (n >= 100000 ? Math.round(n / 1000) + 'k' : fmt(Math.round(n)));
  /** The medal: bare iron, then bronze, silver and gold, with one stud for every step. */
  const medal = (q, s) => `<span class="md k${s}">${icon(q.ic)}<u>${[0, 1, 2].map(i => `<i${i < s ? ' class="on"' : ''}></i>`).join('')}</u></span>`;
  /** What a captain is called for short: teachers by their first name, everybody else by the one people shout. */
  const short = B => (B.master ? B.n.replace(/^(?!The )(\S+) .*|^The /, '$1') : B.n.replace(/ the .*/, '').split(' ').pop());
  /** The deeds that want least to be finished. */
  const near = () =>
    LIST.map(q => {
      const s = Math.min(3, at(G, q.id));
      return { q, s, u: s > 2 ? -1 : (q.f(G) || 0) / q.at[s] };
    })
      .filter(o => o.u >= 0)
      .sort((a, b) => b.u - a.u)
      .slice(0, 6)
      .map(o => o.q);

  Object.assign(UI, {
    /** A deed has gone one step further. It hangs where all messages hang, and gets out of the way on its own. */
    deed({ q, s }) {
      const d = document.createElement('div'),
        [ic, t] = DEEDS.pays(q, s);
      d.className = 'dd';
      d.innerHTML = `${medal(q, s + 1)}<span><b>${esc(q.n)}</b><small>${esc(q.d(q.at[s]))}</small><em>${icon(ic)}${esc(t)}${s < 2 ? ' coin' : ''}</em></span>`;
      putUp(d, 5200);
      Snd.play(s > 1 ? 'deed3' : 'deed');
    },
    p_deed() {
      const g = SETS[this.dg] || this.dg === 'next' ? this.dg : (this.dg = 'next'),
        fresh = G.flags.dsNew || [],
        L = g === 'next' ? near() : LIST.filter(q => q.g === g),
        n = k => LIST.filter(q => q.g === k).reduce((a, q) => a + Math.min(3, at(G, q.id)), 0),
        all = DEEDS.steps();
      return `<div class="dsum"><b>${all}</b><span>of ${LIST.length * 3} steps taken</span>${meter(pct(all, LIST.length * 3), '', `${all} of ${LIST.length * 3}`)}</div><div class="ways dgs" role="group" aria-label="Which deeds">${[['next', 'Next', 'star'], ...Object.keys(SETS).map(k => [k, SETS[k][0], SETS[k][1]])]
        .map(([k, t, ic]) => `<button data-a="deed:${k}" class="${k === g ? 'on' : ''}" aria-pressed="${k === g}">${icon(ic)}<span>${t}</span><b>${k === 'next' ? 'nearly done' : `${n(k)}/${LIST.filter(q => q.g === k).length * 3}`}</b></button>`)
        .join('')}</div><div class="cols ds">${L.map(q => {
        const s = Math.min(3, at(G, q.id)),
          have = q.f(G) || 0,
          to = q.at[Math.min(2, s)],
          [ic, t] = DEEDS.pays(q, Math.min(2, s));
        return `<div data-d="${q.id}" class="it de ${fresh.includes(q.id) ? 'new' : ''} ${s > 2 ? 'fin' : ''}">${medal(q, s)}<div><b>${esc(q.n)}</b><small>${esc(q.d(to))}</small></div><div class="pr">${s > 2 ? '' : meter(pct(Math.min(have, to), to))}<small><span>${s > 2 ? `Done. ${fmt(have)} by now` : `${fmt(Math.min(have, to))} of ${fmt(to)}`}</span><em>${icon(ic)}${esc(t)}</em></small></div></div>`;
      }).join('')}</div>${g === 'next' ? '<p class="dim">The ones that want least. Coin is paid as soon as a step is done; what the third step brings is written beside it. Looks can be put on at any tailor.</p>' : ''}`;
    },
    d_deed(b) {
      // whatever is on the page has been read about now
      const seen = [...b.querySelectorAll('.de')].map(d => d.dataset.d);
      G.flags.dsNew = (G.flags.dsNew || []).filter(k => !seen.includes(k));
    },

    /* ---------- the captain in numbers ---------- */
    record() {
      const S = G.st,
        by = Object.entries(S.by)
          .filter(([k, n]) => STYLE[k] && n > 0)
          .sort((a, b) => b[1] - a[1]),
        sum = by.reduce((a, q) => a + q[1], 0),
        top = o => Object.entries(o).sort((a, b) => b[1] - a[1])[0],
        art = top(S.arts),
        pow = top(S.pows),
        artN = id => {
          const i = +id.slice(-1),
            k = id.slice(0, -1);
          return ARTS[k] && ARTS[k][i] ? ARTS[k][i].nm : null;
        },
        powN = id => {
          const k = Object.keys(SHARDS).find(q => id.startsWith(q)),
            i = id.slice((k || '').length);
          return !k ? null : i === 'u' ? SHARDS[k].u.nm : (SHARDS[k].m[+i.slice(1) - 1] || {}).nm;
        },
        fast = Object.keys(G.boss)
          .filter(b => BOSS[b] && G.boss[b].best)
          .sort((a, b) => G.boss[a].best - G.boss[b].best)[0],
        h = Math.floor(S.play / 3600),
        m = Math.floor((S.play % 3600) / 60),
        row = (n, v, d) => (v ? `<dt>${n}</dt><dd><b>${v}</b>${d ? `<small>${esc(d)}</small>` : ''}</dd>` : '');
      return `<h3>The tally</h3><div class="tally">${[
        ['Beaten', fmt(S.kills)],
        ['Captains', S.captains],
        ['Stories', S.quests],
        ['Islands', S.isles],
        ['Ships sunk', S.sunk],
        ['Boarded', S.boarded],
        ['Parries', fmt(S.parry)],
        ['Close dodges', fmt(S.perfect)],
        ['Finishers', fmt(S.finish)],
      ]
        .map(q => `<div><b>${q[1]}</b>${q[0]}</div>`)
        .join('')}</div><div class="cols rec"><div class="it"><h3>What you fight with</h3>${
        sum
          ? `<ul class="bars">${by.map(([k, n]) => `<li><span>${icon(SKILL.what(k).ic)}${STYLE[k].n}</span><i><u style="width:${Math.max(1.5, (n / by[0][1]) * 100).toFixed(1)}%"></u></i><em>${n / sum < 0.01 ? '&lt;1' : pct(n, sum)}%</em></li>`).join('')}</ul><p class="dim">Share of the ${fmt(sum)} weapon blows that landed.</p>`
          : '<p class="dim">Nothing yet. Every blow that lands is counted here.</p>'
      }</div><div class="it"><h3>The best of it</h3><dl class="best">${
        row('Hardest blow', S.best && fmt(S.best), S.bestBy ? `${S.bestBy[0]}, on ${S.bestBy[1]}` : '') +
          row('Longest string', S.combo && `${S.combo} blows`) +
          row('Quickest captain', fast && DEEDS.clock(G.boss[fast].best), fast && BOSS[fast].n) +
          row('Favourite technique', art && artN(art[0]), art && `${fmt(art[1])} ${art[1] === 1 ? 'time' : 'times'}`) +
          row('Favourite power', pow && powN(pow[0]), pow && `${fmt(pow[1])} ${pow[1] === 1 ? 'time' : 'times'}`) +
          row('Biggest fish', S.big > 0 && `${S.big} inches`) || '<dd><small>It is early days.</small></dd>'
      }</dl></div><div class="it"><h3>The road so far</h3><dl class="best">${
        row('At it for', h ? `${h} h ${m} min` : `${m} min`, `Day ${dayOf()} of the voyage`) +
        row('On foot', S.walk > 1600 && `${(S.walk / DEEDS.MILE).toFixed(1)} miles`) +
        row('Under sail', S.sail > 1000 && `${Math.floor(S.sail / DEEDS.LEAGUE)} leagues`, S.storm > 60 ? `${Math.round(S.storm / 60)} minutes of it in storms` : '') +
        row('Swum', S.swim > 3200 && `${(S.swim / DEEDS.MILE).toFixed(1)} miles`) +
        row('Coin through your hands', fmt(S.coin)) +
        row('Damage', S.dealt > 0 && much(S.dealt), `dealt, and ${much(S.taken)} taken`) +
        row('Left for dead', S.deaths && `${S.deaths} ${S.deaths === 1 ? 'time' : 'times'}`)
      }</dl></div></div>`;
    },

    /* ---------- the wall of posters ---------- */
    p_caps() {
      const L = Object.keys(BOSS)
          .filter(b => !BOSS[b].master)
          .sort((a, b) => BOSS[a].lvl - BOSS[b].lvl),
        M = Object.keys(BOSS).filter(b => BOSS[b].master && (G.mast[BOSS[b].master] | 0) > 0),
        sel = this.who && BOSS[this.who] ? this.who : null,
        beat = L.filter(b => (G.boss[b] || {}).beat).length,
        bill = b => {
          const B = BOSS[b],
            r = this.bossRec(b),
            isl = B.isl || SCHOOL.HOME[B.master],
            know = r.met > 0;
          return `<button class="bill ${know ? '' : 'un'} ${sel === b ? 'on' : ''}" data-a="who:${b}" aria-pressed="${sel === b}"><canvas data-b="${b}" data-ck="p${b}${know ? 1 : 0}" width="96" height="96"></canvas><b>${know ? esc(short(B)) : '?'}</b><small>${
            know ? (B.master ? STYLE[B.master].n : `${fmt(this.price(b))}`) : isl && (G.isl[isl].seen || G.isl[isl].spot) ? ISLES[isl].n : 'Nowhere you know'
          }</small>${r.beat ? `<i class="st">${B.master ? 'Learned' : r.fate === 'claim' ? 'Collected' : 'Beaten'}</i>` : ''}</button>${sel === b ? `<div class="whoc">${this.whoCard(b)}</div>` : ''}`;
        };
      return `<p class="dim">${beat} of ${L.length} beaten. Tap a poster to read what is written under it.</p><div class="bills">${L.map(bill).join('')}</div>${M.length ? `<h3>Teachers</h3><div class="bills">${M.map(bill).join('')}</div>` : ''}`;
    },
    /** What is known of a captain, without beginning a record for somebody never met. */
    bossRec(b) {
      return (BOSS[b].master ? (G.flags.last || {})[b] : G.boss[b]) || { met: 0, beat: 0, lost: 0, esc: 0, up: 0 };
    },
    price: b => BOSS[b].lvl * BOSS[b].lvl * 160,
    whoCard(b) {
      const B = BOSS[b],
        r = this.bossRec(b),
        k = B.master,
        isl = B.isl || SCHOOL.HOME[k],
        day = Math.floor(G.time / 24),
        away = r.beat && r.back > day ? r.back - day : 0,
        where = B.legend ? (G.legend[b] ? `Last seen on ${ISLES[G.legend[b]].n}.` : 'Never in one place for long.') : isl && ISLES[isl] ? (k ? `Teaches on ${ISLES[isl].n}.` : `${ISLES[isl].n} is theirs.`) : 'Nobody can say where.';
      if (!r.met)
        return `<div class="it"><div class="ti"><b>Not met yet</b><span class="tag">Level ${B.lvl}</span></div><p>${isl && (G.isl[isl].seen || G.isl[isl].spot) ? `Somebody dangerous on ${ISLES[isl].n}. ${B.t}, they say.` : 'A blank poster. Somebody has drawn a question mark on it, and somebody else a moustache.'}</p></div>`;
      const won = [
        ['Beaten', r.beat ? `${r.beat} ${r.beat === 1 ? 'time' : 'times'}` : 'Not yet'],
        r.lost && ['Lost to', `${r.lost} ${r.lost === 1 ? 'time' : 'times'}`],
        r.beat && ['Best time', r.best ? DEEDS.clock(r.best) : 'From before anybody kept time'],
        r.beat && ['Untouched', r.clean ? (r.clean === 1 ? 'Once' : `${r.clean} times`) : 'Not yet'],
        r.beat && !k && r.fate && ['Afterwards', r.fate === 'claim' ? 'You collected the price' : 'You let them go'],
      ].filter(Boolean);
      return `<div class="it whc"><canvas class="f" data-big="${b}" width="96" height="96"></canvas><div><b>${esc(B.n)}</b><small>${esc(B.t || '')}</small><small>Level ${B.lvl + (r.up | 0)}. ${where}</small></div><dl class="best">${won.map(([a, c]) => `<dt>${a}</dt><dd><b>${c}</b></dd>`).join('')}${
        r.by && r.by.length ? `<dt>With</dt><dd class="wy">${r.by.map(s => `<span role="img" aria-label="${STYLE[s].n}">${icon(SKILL.what(s).ic)}</span>`).join('')}</dd>` : ''
      }</dl>${r.beat && B.win ? `<p class="qt">“${esc(B.win)}”</p>` : B.intro ? `<p class="qt">“${esc(B.intro[0])}”</p>` : ''}${
        !k && !B.legend ? `<p class="dim">${away ? `Getting their breath back. Looking for you again in ${away} ${away === 1 ? 'day' : 'days'}.` : r.beat ? 'Has come back, and is stronger for it.' : 'Still waiting for you.'}</p>` : ''
      }${isl && ISLES[isl] && (G.isl[isl].seen || G.isl[isl].spot) ? `<button data-a="onmap:${B.legend ? G.legend[b] || isl : isl}">Show it on the map</button>` : ''}</div>`;
    },
    d_caps(b) {
      const L = [...b.querySelectorAll('canvas[data-b]:not(.in)')],
        big = b.querySelector('canvas[data-big]');
      if (big) portrait(big, BOSS[big.dataset.big].look, BOSS[big.dataset.big].idle || 'idle', 0, 1);
      // one face to a frame, so that the page is there at once
      const go = () => {
        const c = L.shift();
        if (!c || !c.isConnected) return;
        const B = BOSS[c.dataset.b],
          met = this.bossRec(c.dataset.b).met > 0;
        portrait(c, B.look, 'idle', 0, 2);
        if (!met) {
          // nobody has seen them close to: the shape of a head, and that is all
          const g = c.getContext('2d');
          g.globalCompositeOperation = 'source-in';
          g.fillStyle = '#8d7550';
          g.fillRect(0, 0, 96, 96);
          g.globalCompositeOperation = 'source-over';
        }
        c.classList.add('in');
        requestAnimationFrame(go);
      };
      requestAnimationFrame(go);
    },
  });
  SFX.deed = S => {
    S.tone(392, 391, 0.16, 'triangle', 0.14);
    S.tone(587, 586, 0.2, 'triangle', 0.13, 0.09);
    S.tone(784, 783, 0.5, 'sine', 0.13, 0.18);
    S.noise(0.05, 5200, 0.05, 2, 'highpass', 0, 0.18);
  };
  SFX.deed3 = S => {
    [392, 494, 587, 784, 988].forEach((f, i) => S.tone(f, f * 0.999, i > 3 ? 1.1 : 0.24, i > 2 ? 'sine' : 'triangle', 0.13, i * 0.085));
    S.tone(196, 195.6, 1.4, 'sine', 0.12, 0.34);
    S.noise(0.3, 6000, 0.045, 1.5, 'highpass', 9000, 0.36);
  };
})();
