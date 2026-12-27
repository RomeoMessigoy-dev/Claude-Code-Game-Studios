/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake play: what people do here for fun, for practice and for money. Dice, fishing, brawls, locks, bells, and the one thing
   that each island is proud of. Every game is one button or two, and can be played with a thumb. */
'use strict';
const PLAY = (() => {
  const { F, shape, wire, glow, dim } = ARCH,
    { oval } = THING._,
    { once, mark, money, pay } = TRADE,
    isl = TRADE.isl,
    lvl = () => Math.max(G.lvl, (ISLES[isl()] || {}).lvl || 1),
    BYE = { t: 'Step away' };
  /** "A card player" and "The registrar" in the middle of a sentence. */
  const mid = n => n.replace(/^(A|An|The) /, s => s.toLowerCase());
  /** One person saying one thing. */
  const line = (n, s, o, look) => UI.talk({ n, s, look, o: o || [{ t: 'Right' }] });

  /* ---------- a picture that moves, and one button ---------- */
  /**
   * o: n, t, s as in a conversation; w, h the picture in its own pixels; verb and ic for the button; o the choices below it;
   * draw(g, st), step(st, dt), press(st), lift(st). Presses count on the way down. st.close(f) ends it.
   */
  function stage(o) {
    const st = Object.assign({ t: 0, down: 0 }, o.st);
    let seen = 0,
      kb = 0;
    const press = () => {
        if (st.over) return;
        st.down = 1;
        if (o.press) o.press(st);
      },
      lift = () => {
        if (!st.down) return;
        st.down = 0;
        if (o.lift && !st.over) o.lift(st);
      };
    st.close = f => {
      if (st.over) return;
      st.over = 1;
      UI.hush(f);
    };
    UI.talk({
      st,
      n: o.n,
      t: o.t,
      look: o.look,
      cls: 'game' + (o.side ? ' side' : ' pic'),
      html: `${o.s ? `<p>${esc(o.s)}</p>` : ''}<canvas class="stage" width="${o.w}" height="${o.h}" style="--r:${(o.w / o.h).toFixed(3)}"></canvas>${o.html || ''}${o.verb ? `<button class="hit">${icon(o.ic || 'use')}<span>${esc(o.verb)}</span></button>` : ''}`,
      o: (o.o || [{ t: 'Step away', f: o.left }]).map(q => Object.assign({}, q, { f: () => ((st.over = 1), q.f && q.f(st)) })),
      draw(el) {
        st.el = el;
        st.g = el.querySelector('.stage').getContext('2d');
        st.g.imageSmoothingEnabled = false;
        for (const q of el.querySelectorAll('.stage, .hit')) {
          q.addEventListener('pointerdown', e => {
            e.preventDefault();
            seen = performance.now();
            if (q.setPointerCapture && e.pointerId !== undefined)
              try {
                q.setPointerCapture(e.pointerId);
              } catch (_) {
                /* the finger has already gone */
              }
            press();
          });
          q.addEventListener('pointerup', lift);
          q.addEventListener('pointercancel', lift);
        }
        const b = el.querySelector('.hit');
        if (b) {
          b.addEventListener('keydown', e => {
            if (e.code !== 'Space' && e.code !== 'Enter') return;
            e.preventDefault();
            seen = performance.now();
            if (!e.repeat) press();
          });
          b.addEventListener('keyup', e => (e.code === 'Space' || e.code === 'Enter') && lift());
          // a screen reader taps without a finger
          b.addEventListener('click', () => {
            if (performance.now() - seen < 700) return;
            press();
            lift();
          });
        }
        if (o.open) o.open(st, el);
        o.draw(st.g, st);
      },
      tick(el, dt) {
        if (st.over) return;
        st.t += dt;
        if (kb && !In.down(kb)) {
          kb = 0;
          lift();
        }
        o.step(st, dt);
        if (!st.over) o.draw(st.g, st);
      },
      key(a) {
        if (!/^(use|light|heavy|jump)$/.test(a) || !o.press) return false;
        kb = a;
        press();
        return true;
      },
    });
    return st;
  }
  /** Bright letters in a picture. */
  const word = (g, s, x, y, c = '#fff6e0', z = 8, al = 'center') => {
    g.font = `700 ${z}px Fredoka, sans-serif`;
    g.textAlign = al;
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.lineWidth = Math.max(2, z / 4);
    g.strokeStyle = '#1a1226';
    g.strokeText(s, x, y);
    g.fillStyle = c;
    g.fillText(s, x, y);
  };

  /* ---------- stopping a marker in the right place ---------- */
  /**
   * goes: [{sp crossings a second, w width of the good part 0..1}]. art(g, st) paints above the bar. done(marks) gets one entry a
   * go: 0 missed, 1 good, 2 perfect. `strict` ends it at the first miss.
   */
  function gauge(o) {
    const W = 180,
      H = 92,
      r = rnd,
      fresh = (st, i) => {
        const q = o.goes[i];
        st.i = i;
        st.at = r.r(0.16 + q.w / 2, 0.9 - q.w / 2);
        st.x0 = st.t;
        st.wait = 0;
      };
    return stage({
      n: o.n,
      t: o.t,
      s: o.s,
      look: o.look,
      w: W,
      h: H,
      verb: o.verb,
      ic: o.ic,
      o: [{ t: o.quit || 'Give up', f: st => o.done(st.marks, 1) }],
      st: { marks: [], i: 0, at: 0.5, x0: 0, fx: 0 },
      open: st => fresh(st, 0),
      press(st) {
        if (st.wait > 0 || st.x < 0) return;
        const q = o.goes[st.i],
          d = Math.abs(st.x - st.at),
          m = d < q.w * 0.18 ? 2 : d < q.w / 2 + 0.012 ? 1 : 0;
        st.marks.push(m);
        st.m = m;
        st.fx = 1;
        st.wait = 0.55;
        Snd.play(m ? (m > 1 ? o.sfx2 || o.sfx || 'click' : o.sfx || 'click') : o.bad || 'locked');
      },
      step(st, dt) {
        const q = o.goes[st.i];
        st.fx = Math.max(0, st.fx - dt * 2.4);
        if (st.wait > 0) {
          if ((st.wait -= dt) <= 0) {
            if (st.i + 1 >= o.goes.length || (o.strict && !st.m)) return st.close(() => o.done(st.marks));
            fresh(st, st.i + 1);
          }
          return;
        }
        // a short breath before each run, so the first press is never a guess
        const t = (st.t - st.x0 - 0.35) * q.sp;
        st.x = t < 0 ? -1 : 1 - Math.abs(((t + 0) % 2) - 1);
      },
      draw(g, st) {
        g.clearRect(0, 0, W, H);
        o.art(g, st, W, H);
        const q = o.goes[st.i],
          x0 = 12,
          w = W - 24,
          y = H - 17;
        F(g, 0x1a1226, x0 - 3, y - 3, w + 6, 16);
        F(g, 0x4a3a54, x0, y, w, 10);
        F(g, 0x5d4a68, x0, y, w, 3);
        const zx = x0 + (st.at - q.w / 2) * w;
        F(g, 0x3f9a78, zx, y, q.w * w, 10);
        F(g, 0x7fd8a8, zx, y, q.w * w, 3);
        F(g, 0xffe08a, zx + q.w * w * 0.32, y, q.w * w * 0.36, 10);
        if (st.x >= 0) {
          const X = Math.round(x0 + st.x * w);
          F(g, 0x1a1226, X - 3, y - 5, 6, 20);
          F(g, st.wait > 0 ? (st.m ? 0x9df5a5 : 0xff7a6a) : 0xfff6e0, X - 2, y - 4, 4, 18);
        }
        if (st.wait > 0) word(g, st.m === 2 ? 'Perfect' : st.m ? 'Good' : 'Missed', W / 2, y - 12 - (1 - st.fx) * 4, st.m === 2 ? '#ffe08a' : st.m ? '#b8f5c8' : '#ff9a8a', 10);
      },
    });
  }
  /** A lock with `n` pins; each one is quicker than the last. ok(true) when it opens. */
  function lock(n, ok) {
    gauge({
      n: 'The lock',
      t: `${n} pins. One slip and it snaps shut.`,
      verb: 'Set the pin',
      ic: 'lock',
      strict: 1,
      sfx: 'click',
      goes: Array.from({ length: n }, (_, i) => ({ sp: 0.8 + i * 0.16 + G.lvl * 0.004, w: 0.24 - i * 0.025 })),
      art(g, st, W) {
        F(g, 0x2a2036, 0, 0, W, 92);
        F(g, 0x8a6a2a, 20, 8, W - 40, 54);
        F(g, 0xd9a94a, 22, 10, W - 44, 50);
        F(g, 0xf4d488, 22, 10, W - 44, 3);
        F(g, 0x3a2a34, 32, 18, W - 64, 34);
        for (let i = 0; i < n; i++) {
          const x = W / 2 + (i - (n - 1) / 2) * 26,
            up = i < st.marks.length && st.marks[i],
            now = i === st.i && !st.wait;
          F(g, 0x6a5a6a, x - 6, 18, 12, 34);
          const y = up ? 20 : 30 + (now ? Math.sin(st.t * 9) * 1.4 : 0);
          F(g, up ? 0x9df5a5 : 0xe8dcc0, x - 5, y, 10, 14);
          F(g, up ? 0xe4ffd8 : 0xffffff, x - 5, y, 10, 3);
          for (let j = 0; j < 3; j++) F(g, 0xb8a888, x - 4, y + 15 + j * 5 - (up ? 0 : j), 8, 2);
        }
        // the pick
        const x = W / 2 + (st.i - (n - 1) / 2) * 26;
        wire(g, 0x1a1226, 5, 0, 62, x, 58, x, 48);
        wire(g, 0xcfd6e0, 3, 0, 62, x, 58, x, 48);
      },
      done: (m, quit) => ok(!quit && m.length === n && m.every(Boolean)),
    });
  }
  /** Three blows on hot metal; two good ones and it is better than it was. */
  function hammer(w, good) {
    gauge({
      n: 'Your turn at the anvil',
      t: `${WEAPONS[w.id].n}: two true blows of three, and it is done. Fewer, and the metal is wasted.`,
      verb: 'Strike',
      ic: 'heavy',
      sfx: 'anvil',
      sfx2: 'parry',
      bad: 'block',
      quit: 'Put the hammer down',
      goes: [
        { sp: 0.95, w: 0.2 },
        { sp: 1.2, w: 0.18 },
        { sp: 1.45, w: 0.17 },
      ],
      art(g, st, W) {
        const hot = 1 - Math.min(1, st.t / 14);
        F(g, 0x241a28, 0, 0, W, 92);
        oval(g, 'rgba(255,140,50,.22)', 30, 34, 46, 40);
        F(g, 0x3a3444, 46, 48, 90, 10);
        F(g, 0x5a5468, 46, 44, 90, 8);
        F(g, 0x8a8698, 46, 44, 90, 2);
        shape(g, 0x5a5468, [136, 44, 158, 47, 136, 52]);
        F(g, 0x3a3444, 74, 56, 34, 12);
        F(g, 0xff9a3c, 56, 39, 74, 5);
        F(g, 0xfff0a8, 56, 39, 30 + hot * 40, 2);
        shape(g, 0xffb860, [130, 39, 146, 42, 130, 44]);
        const k = st.wait > 0 ? 1 - st.fx : 0,
          a = st.wait > 0 ? (st.fx > 0.7 ? 0 : -0.9 * (1 - st.fx)) : -0.9 + Math.sin(st.t * 3) * 0.05;
        g.save();
        g.translate(150, 26);
        g.rotate(a);
        F(g, 0x7a4a2a, -52, -3, 52, 6);
        F(g, 0xb07a44, -52, -3, 52, 2);
        F(g, 0x6a6678, -66, -9, 18, 24);
        F(g, 0xb8b4c8, -66, -9, 18, 4);
        g.restore();
        if (st.wait > 0 && st.m)
          for (let i = 0; i < 9; i++) {
            const t = i * 0.7 + st.i;
            F(g, i % 2 ? 0xffe08a : 0xff8a3c, 92 + Math.cos(t) * k * 60, 38 - Math.abs(Math.sin(t)) * k * 34 + k * k * 18, 2, 2);
          }
        for (let i = 0; i < 3; i++) F(g, i < st.marks.length ? (st.marks[i] ? 0x9df5a5 : 0xc0563f) : 0x4a3a54, 10 + i * 9, 8, 6, 6);
      },
      done(m, quit) {
        const n = m.filter(Boolean).length;
        if (n >= 2) {
          good();
          if (m.filter(q => q === 2).length === 3) {
            w.up = Math.min(10, w.up + 1);
            derive();
            toast('The smith takes off their hat. That was worth two.', 'big');
          }
          useXp(G.wk(), 4);
        } else toast(quit ? 'You put the hammer down. The metal cools.' : 'The metal splits. The smith says nothing, loudly.');
      },
    });
  }

  /* ---------- dice ---------- */
  const PAYS = p => (p >= 34 ? 5 : p >= 25 ? 3 : p >= 16 ? 2 : p >= 10 ? 1 : 0);
  const pips = n => `<i class="die d${n}">${Array.from({ length: 9 }, (_, i) => `<u class="${[0, [4], [2, 6], [2, 4, 6], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]][n].includes(i) ? 'p' : ''}"></u>`).join('')}</i>`;
  /** Two dice against your own nerve: every roll adds to the pot, a one takes it all away. */
  function dice(foe) {
    const L = R.ents.filter(e => e.kind === 'npc' && (e.stranger || e.seat) && dist(e, R.p) < 90),
      op = foe || L[0],
      n = op ? op.n : 'The dice table',
      base = Math.round((8 + G.lvl * 4) / 5) * 5,
      S = [base, base * 3, base * 10];
    UI.talk({
      n: 'A game of ones',
      t: `Against ${mid(n)}. You have ${money(G.coin)}.`,
      look: op && op.look,
      html: `<p>Roll two dice as often as you dare. Every roll adds to the pot. Any <b>one</b>, and it is all gone.</p><div class="pay"><span><b>10</b>your stake back</span><span><b>16</b>twice</span><span><b>25</b>three times</span><span><b>34</b>five times</span></div>`,
      o: S.map(s => ({ ic: 'coin', t: `Put down ${s}`, no: G.coin < s, f: () => ((G.coin -= s), roll({ s, pot: 0, op, n, turn: 0 })) })).concat({ t: 'Only watching' }),
    });
  }
  function roll(q, nudge) {
    q.turn++;
    const a = nudge ? rnd.i(5, 6) : rnd.i(1, 6),
      b = nudge ? rnd.i(5, 6) : rnd.i(1, 6),
      bust = a === 1 || b === 1;
    let t = 0,
      done = false;
    Snd.play('dice');
    if (!bust) q.pot += a + b;
    const m = PAYS(q.pot),
      next = [10, 16, 25, 34].find(v => v > q.pot);
    UI.talk({
      n: 'A game of ones',
      t: `${q.s} on the table`,
      cls: 'game kept',
      html: `<div class="dice">${pips(a)}${pips(b)}<div class="pot"><b></b><span></span></div></div><p class="dsay">&nbsp;</p>`,
      o: bust
        ? [
            { t: 'Again', f: () => dice(q.op) },
            { t: 'Enough', f: () => 0 },
          ]
        : [
            { ic: 'use', t: 'Roll again', f: () => roll(q) },
            {
              ic: 'coin',
              t: m ? `Take ${money(q.s * m)}` : 'Not enough in the pot to take yet',
              no: !m,
              f: () => {
                giveCoin((q.s * m) / coinMul());
                if (m > 1) {
                  DEEDS.add('games');
                  toast(`${money(q.s * m)} from ${mid(q.n)}`);
                }
                quest('dice', { m });
                dice(q.op);
              },
            },
            q.op && q.turn > 1 && { ic: 'eye', t: 'Nudge the dice while nobody is looking', f: () => cheat(q) },
          ].filter(Boolean),
      draw: el => {
        el.classList.add('rolling');
        el.querySelectorAll('.o button').forEach(x => {
          x.dataset.no = x.disabled ? 1 : '';
          x.disabled = true;
        });
        el.querySelector('.pot b').textContent = bust ? q.pot : q.pot - a - b;
        el.querySelector('.pot span').textContent = 'in the pot';
      },
      tick: (el, dt) => {
        if (done) return;
        t += dt;
        const D = el.querySelectorAll('.die');
        if (t < 0.62) {
          // the faces tumble
          if (Math.floor(t * 14) !== Math.floor((t - dt) * 14)) D.forEach(d => (d.className = 'die d' + rnd.i(1, 6)));
          return;
        }
        done = true;
        el.classList.remove('rolling');
        D[0].outerHTML = pips(a);
        D[1].outerHTML = pips(b);
        if (bust) {
          el.classList.add('bust');
          Snd.play('locked');
        } else Snd.play('click');
        el.querySelector('.pot b').textContent = bust ? 0 : q.pot;
        el.querySelector('.dsay').textContent = bust ? rnd.pick(['A one. The table breathes out.', 'A one. Somebody laughs and turns it into a cough.', 'A one. It was always going to be a one.']) : next ? `${next - q.pot} more and it pays ${['your stake back', 'twice', 'three times', 'five times'][[10, 16, 25, 34].indexOf(next)]}.` : 'That is as good as it gets. Take it.';
        el.querySelectorAll('.o button').forEach(x => (x.disabled = !!x.dataset.no));
        if (!In.touch) {
          const f = el.querySelector('.o button:not([disabled])');
          if (f) f.focus({ preventScroll: true });
        }
      },
    });
  }
  function cheat(q) {
    if (rnd() < 0.62) {
      toast('Nobody saw that');
      return roll(q, 1);
    }
    crewReact('chaos', 3);
    UI.talk({
      n: q.op.n,
      look: q.op.look,
      s: 'That die was a two. I have been looking at that two for a whole minute. Put. It. BACK.',
      o: [
        { ic: 'fists', t: 'Make me', f: () => brawl([q.op].concat(R.ents.filter(e => e.stranger && e !== q.op).slice(0, 1)), { n: 'A difference of opinion', win: () => giveCoin((q.s * 2) / coinMul()) }) },
        { t: 'Put it back, and leave the stake', f: () => say(q.op, 'And keep your hands where I can count them.') },
      ],
    });
  }

  /* ---------- fists, and no harm done ---------- */
  /**
   * A fight nobody dies in. rounds is a list of lists of opponents ({n, look, e the person who stands up, lvl, k toughness, type});
   * bare means everybody puts their weapons down. win() and lose() are called when it is settled.
   * In the open: home is where it stays, quit() is called when you walk away from it, wake is what you come round to.
   */
  function bout(o) {
    const p = R.p;
    R.brawl = { n: o.n, rounds: o.rounds, i: -1, left: 0, o };
    if (o.bare) {
      R.bare = 1;
      derive();
      PAD.sync();
    }
    for (const q of R.z.props) if (/^(stool2|chair2|table)$/.test(q.k)) q.brk = 1;
    for (const e of R.ents)
      if (e.kind === 'npc' && !o.rounds.flat().some(q => q.e === e)) {
        e.was = { act: e.act, th: e.th };
        e.act = 'cheer';
        e.th = undefined;
        e.f = p.x > e.x ? 1 : -1;
      }
    p.onDown = () => settle(false);
    Snd.play('bell');
    nextRound();
    if (R.z.kind === 'world') ringside();
  }
  /* ---------- the town comes to look ---------- */
  const NOISE = {
    good: ['Ooh!', 'Did you SEE that?', 'HA!', 'Do that again!', 'Was that on PURPOSE?', 'My money is on that one.'],
    bad: ['Ooof.', 'Mind the nose!', 'That will be blue tomorrow.', 'Get UP!', 'Is there a doctor?', 'Ow. I felt that.'],
  };
  /** Who is fighting, and where the middle of it is. */
  function middle() {
    const p = R.p,
      f = R.ents.filter(e => e.kind === 'foe' && e.team === 'spar' && !e.gone && !e.dead);
    let x = p.x,
      y = p.y;
    for (const e of f) ((x += e.x), (y += e.y));
    return { x: x / (f.length + 1), y: y / (f.length + 1), t: R.t };
  }
  /** They have heard about it beforehand, and are standing there when the picture comes back. */
  function gather(C) {
    ringside(C);
    for (const e of R.ents)
      if (e.ringAt) {
        Object.assign(e, { x: e.ringAt.x, y: e.ringAt.y, vx: 0, vy: 0, path: null, act: 'arms', inRing: 1, th: angTo(e.ringAt, C) });
        if (e.seat) e.seat.who = null;
      }
  }
  /** Places to stand and see, all round the fight, except between it and whoever is looking at the picture; and somebody for each. */
  function ringside(C = middle()) {
    const L = [],
      // the watch comes to look as well, like anybody else
      who = R.ents.filter(e => ((e.kind === 'npc' && (e.d || e.rid) && !e.post && !e.hidden && !e.pet && !e.school && e.st !== 'down') || (e.kind === 'foe' && e.guard === 1 && e.peace && e.st === 'idle')) && dist(e, C) < 280).sort((a, b) => dist(a, C) - dist(b, C));
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + 0.26;
      if (Math.sin(a) > 0.8) continue;
      for (const k of [1, 1.18, 0.86, 1.36]) {
        const x = C.x + Math.cos(a) * 114 * k,
          y = C.y + Math.sin(a) * 78 * k;
        if ([-7, 0, 7].some(d => solid(R.z, x + d, y, 'walk'))) continue;
        L.push({ x, y });
        break;
      }
    }
    for (const e of who) {
      e.ringAt = null;
      let s = null;
      for (const q of L) if (!q.e && (!s || dist(q, e) < dist(s, e))) s = q;
      if (!s) continue;
      s.e = e;
      e.ringAt = s;
      e.scare = 0;
      if (dist(e, s) > 9) e.inRing = 0;
    }
    if (R.brawl) R.brawl.C = C;
  }
  /** Somebody at the ringside: goes to their place, watches from it, and gives way when the fight comes to them. */
  function onlooker(e, dt) {
    const w = e.ringAt,
      C = R.brawl.C,
      p = R.p;
    let q = null,
      qd = 42;
    for (const v of R.ents)
      if (v === p || (v.kind === 'foe' && v.team === 'spar' && !v.peace)) {
        const d = dist(v, e);
        if (d < qd) {
          qd = d;
          q = v;
        }
      }
    e.there = false;
    e.carry = 0;
    if (q) {
      // a step back, or several; round the bench, if there is a bench
      const a0 = angTo(q, e),
        ok = a => !solid(R.z, e.x + Math.cos(a) * 9, e.y + Math.sin(a) * 9, 'walk') && !solid(R.z, e.x + Math.cos(a) * 20, e.y + Math.sin(a) * 18, 'walk');
      if (!(e.backT > R.t && ok(e.backA))) {
        const side = e.id & 1 ? 1 : -1,
          d = [0, 0.5, -0.5, 1, -1, 1.5, -1.5, 2, -2].find(d => ok(a0 + d * side));
        e.backA = a0 + (d || 0) * side;
        e.backT = R.t + 0.35;
      }
      e.act = null;
      e.th = undefined;
      e.inRing = 0;
      e.path = null;
      walkTo(e, e.x + Math.cos(e.backA) * 40, e.y + Math.sin(e.backA) * 40, 112, dt);
      if (rnd() < dt * 0.5) say(e, rnd.pick(['Whoa!', 'Not on MY foot!', 'Give them ROOM!', 'Back, back, back!']), 1.6);
      return;
    }
    if (dist(e, w) > (e.inRing ? 24 : 9)) {
      e.inRing = 0;
      e.act = null;
      e.th = undefined;
      return void goTo(e, w.x, w.y, 80, dt);
    }
    e.inRing = 1;
    e.th = angTo(e, C);
    e.act = e.whoop > R.t ? 'cheer' : ['arms', 'look', 'arms', null][e.id & 3];
  }
  /** They have opinions. */
  function commentary() {
    const B = R.brawl,
      p = R.p;
    if (!B || !B.C || R.cine) return;
    const m = middle();
    if (R.t - B.C.t > 2.4 && hypot(m.x - B.C.x, (m.y - B.C.y) * 1.3) > 62) ringside();
    const good = G.st.parry + G.st.perfect + Math.floor((R.combo || 0) / 8),
      hurt = B.hp0 !== undefined && p.hp < B.hp0 - p.max * 0.08,
      k = hurt ? 'bad' : B.good0 !== undefined && good > B.good0 ? 'good' : '';
    if (hurt || B.hp0 === undefined || p.hp > B.hp0) B.hp0 = p.hp;
    B.good0 = good;
    if (!k || B.said > R.t) return;
    const L = rnd.shuffle(R.ents.filter(e => e.ringAt && e.inRing));
    if (!L.length) return;
    B.said = R.t + 2.6;
    say(L[0], rnd.pick(NOISE[k]), 1.8);
    if (k === 'good') L.slice(0, 1 + (L.length >> 1)).forEach((e, i) => later(i * 0.09, () => (e.whoop = R.t + 1.5)));
  }
  function nextRound() {
    const B = R.brawl;
    if (!B) return;
    const L = B.rounds[++B.i];
    if (!L) return settle(true);
    B.left = L.length;
    toast(B.rounds.length > 1 ? `Round ${B.i + 1}` : B.n, 'big');
    L.forEach((q, i) => {
      const a = (i / L.length) * TAU + 0.4,
        at = q.e || q.at || { x: R.p.x + Math.cos(a) * 60, y: R.p.y + Math.sin(a) * 44 },
        e = (q.foe = spawnFoe(q.type || 'bruiser', at.x, at.y, q.lvl || G.lvl, { name: q.n }));
      if (q.e) {
        q.e.gone = true;
        if (q.e.seat) q.e.seat.who = null;
      }
      Object.assign(e, { n: q.n, team: 'spar', fac: 'spar', sparring: 1, noxp: 1, alert: 1 });
      if (q.look) e.look = Object.assign({}, q.look, { wpn: B.o.bare ? WEAPONS.wraps.look : q.look.wpn });
      if (B.o.bare) e.sty = 'fists';
      if (q.sty) e.sty = q.sty;
      e.hp = e.max = Math.round(R.p.atk * 8.5 * (q.k || 1));
      e.atk = TUNE.eAtk(G.lvl) * (B.o.dmg || 0.7);
      e.poMax = 22 * (q.k || 1);
      e.onDown = () => beaten(e, q);
      if (q.say) say(e, q.say, 1.5);
    });
  }
  function beaten(e, q) {
    e.peace = 1;
    e.alert = 0;
    e.st = 'knock';
    e.vz = 90;
    e.inv = 99;
    Snd.play('ko');
    slowmo(0.4, 0.3);
    const B = R.brawl;
    later(0.75, () => {
      if (e.gone) return;
      if (q.gone) {
        // a reflection has nowhere to sit
        e.gone = true;
        burst(e.x, e.y, 20, ['#fff', '#cfe8ff', '#f0c8ff'], 22, 120, { gl: 1 });
        Snd.play('glass');
        return;
      }
      Object.assign(e, { kind: 'npc', team: 'neutral', st: 'idle', post: 1, act: 'slump', th: Math.PI / 2, noShade: 1, vx: 0, vy: 0, z: 0, on: x => say(x, rnd.pick(['I am not getting up. I like it here.', 'Good hit. Horrible, but good.', 'Tell people there were six of you.'])) });
      say(e, q.sit || rnd.pick(['Enough! Enough.', 'I yield. I yielded a while ago.', 'My tooth! No. Somebody else’s tooth.', 'You hit like a harbour wall.']));
    });
    if (B && --B.left <= 0) later(1.5, nextRound);
  }
  /** Everybody who stopped to watch goes back to what they were doing. */
  function dismiss() {
    for (const e of R.ents) {
      if (e.ringAt && e.kind === 'foe') Object.assign(e, { act: null, th: undefined });
      e.ringAt = null;
    }
    for (const e of R.ents)
      if (e.was) {
        e.act = e.was.act;
        e.th = e.was.th;
        e.was = null;
      }
  }
  function settle(won) {
    const B = R.brawl;
    if (!B) return;
    R.brawl = null;
    R.p.onDown = null;
    R.p.inv = Math.max(R.p.inv || 0, 1.5);
    R.bare = 0;
    derive();
    PAD.sync();
    for (const e of R.ents)
      if (e.team === 'spar' && e.kind === 'foe') {
        e.peace = 1;
        e.alert = 0;
        e.onDown = null;
        if (!won) e.act = 'cheer';
      }
    dismiss();
    if (won) {
      DEEDS.add('games');
      Snd.play('level');
      for (const e of R.ents) if (e.kind === 'npc' && e.act !== 'slump' && rnd() < 0.5) later(rnd.r(0, 0.8), () => say(e, rnd.pick(['HA!', 'Did you SEE that?', 'Pay up. Pay UP.', 'Again! Again!'])));
      if (B.o.bare) useXp('fists', 10);
      else useXp(G.wk(), B.o.xp || 4);
      giveXp(30 + G.lvl * 12);
      if (B.o.win) B.o.win();
      return;
    }
    // nobody dies of a brawl. They do lose their hat
    runCine(function* () {
      slowmo(0.4, 0.6);
      R.p.pose = 'dead';
      yield 0.9;
      UI.fade(1);
      yield 0.7;
      for (const e of R.ents) if (e.team === 'spar') e.gone = true;
      R.p.hp = Math.max(1, Math.round(R.p.max * 0.45));
      if (B.o.home) homeward(B.o.home);
      R.p.st = 'idle';
      R.p.pose = 'kneel';
      yield 0.4;
      UI.fade(0);
      yield 0.6;
      R.p.pose = null;
      toast(B.o.wake || rnd.pick(['You come round with somebody else’s hat on.', 'You come round under a table. It is quite nice under there.', 'You come round. Everybody is being very polite about it.']));
      if (B.o.lose) B.o.lose();
    });
  }
  /** People in the room take a swing at you, all at once. */
  function brawl(L, o) {
    bout(Object.assign({ bare: 1, rounds: [L.map((e, i) => ({ e, n: e.n, look: e.look, k: i ? 0.8 : 1.1, say: i ? 'I am with THEM!' : 'Right.' }))] }, o));
  }
  /** Walking out on a fight. */
  function flee(why) {
    const o = (R.brawl && R.brawl.o) || {};
    settleQuiet();
    toast(why || (o.quit ? 'You walk away, and nobody follows.' : 'You leave by the door, which is not how that is done.'));
    if (o.quit) o.quit();
    if (!why) crewReact('flee', 4);
  }
  /** Back to where a match began, while nobody can see how. */
  function homeward(h) {
    const s = freeSpot(R.z, h.x, h.y);
    R.p.x = s.x;
    R.p.y = s.y;
    // and whoever had their eye on you out there has lost you
    for (const e of R.ents)
      if (e.kind === 'foe' && e.tgt === R.p) {
        e.tgt = e.next = null;
        e.alert = 0;
      }
  }
  function settleQuiet() {
    R.brawl = null;
    dismiss();
    SCHOOL.putBack();
    R.p.onDown = null;
    R.bare = 0;
    derive();
    PAD.sync();
  }

  /* ---------- the coconut shy ---------- */
  function shy() {
    const c = price(6 + G.lvl * 2);
    UI.talk({
      n: 'Five balls, five coconuts',
      t: `You have ${money(G.coin)}`,
      s: 'The coconuts are not glued down. He says this before anybody asks.',
      o: [{ ic: 'coin', t: `Have a go (${c})`, no: G.coin < c, f: pay(c, () => throwing(c)) }, BYE],
    });
  }
  function throwing(c) {
    const W = 180,
      H = 100,
      N = [26, 58, 90, 122, 154].map((x, i) => ({ x, y: [44, 37, 44, 35, 43][i], up: 1, v: 0, dy: 0, r: [8, 7, 8, 6, 7][i] }));
    stage({
      n: 'The coconut shy',
      t: 'Throw when the ring is on one',
      w: W,
      h: H,
      verb: 'Throw',
      ic: 'circle',
      o: [{ t: 'Walk away' }],
      st: { balls: 5, fly: null, x: 90, y: 40 },
      press(st) {
        if (st.fly || !st.balls) return;
        st.balls--;
        st.fly = { x: st.x, y: st.y, t: 0 };
        Snd.play('swing');
      },
      step(st, dt) {
        // the ring wanders faster with every ball
        const s = 1 + (5 - st.balls) * 0.12;
        st.ph = (st.ph || 0) + dt * s;
        st.x = 90 + Math.sin(st.ph * 1.55) * 74;
        st.y = 40 + Math.sin(st.ph * 2.7 + 1) * 11;
        for (const n of N)
          if (!n.up) {
            n.v += 260 * dt;
            n.dy += n.v * dt;
          }
        const b = st.fly;
        if (b && (b.t += dt / 0.3) >= 1) {
          const h = N.find(n => n.up && hypot(n.x - b.x, (n.y - b.y) * 0.8) < n.r + 3.5);
          st.fly = null;
          if (h) {
            h.up = 0;
            h.v = -70;
            st.hit = st.t;
            Snd.play('block');
          } else Snd.play('dodge');
        }
        if (!st.balls && !st.fly && (st.end = (st.end || 0) + dt) > 0.9) {
          const k = N.filter(n => !n.up).length,
            m = [0, 0, 1, 2, 3.5, 7][k];
          st.close(() => {
            if (m) giveCoin((c * m) / coinMul());
            quest('shy', { k });
            if (k === 5) {
              crewReact('chaos', 3);
              Snd.play('level');
              G.st.shy = (G.st.shy || 0) + 1;
              DEEDS.add('games');
            }
            line(`${k} of 5`, ['He looks at the coconuts. The coconuts look at him.', 'One! He gives you a sticker. It says BRAVE.', 'Two. Your money back, and a nod.', 'Three. Twice your money, and he has stopped smiling.', 'Four! He counts it out very slowly, in case you leave.', 'ALL FIVE. He goes and stands behind the tent for a while.'][k], [{ t: 'Another go', f: shy }, { t: 'Enough coconuts' }]);
          });
        }
      },
      draw(g, st) {
        for (let i = 0; i < 12; i++) F(g, i % 2 ? 0xc0304a : 0xf3ead6, i * 15, 0, 15, 78);
        dim(g, 0.28, 0, 0, W, 78);
        dim(g, 0.25, 0, 0, W, 12);
        for (let i = 0; i < 12; i++) shape(g, i % 2 ? 0xf3ead6 : 0xc0304a, [i * 15, 0, i * 15 + 15, 0, i * 15 + 15, 8, i * 15 + 7.5, 13, i * 15, 8]);
        F(g, 0x6b4426, 0, 66, W, 12);
        F(g, 0xa8743f, 0, 64, W, 5);
        F(g, 0x4a7a3a, 0, 78, W, 22);
        F(g, 0x5f9448, 0, 78, W, 3);
        for (const n of N) {
          F(g, 0x8a5a34, n.x - 3, n.y + 6, 6, 60 - n.y);
          F(g, 0xb98455, n.x - 3, n.y + 6, 2, 60 - n.y);
          F(g, 0xd9a94a, n.x - 6, n.y + 5, 12, 3);
          if (n.dy > 60) continue;
          const y = n.y + n.dy - 1;
          oval(g, 0x3a2418, n.x, y, n.r, n.r);
          oval(g, 0x6b4426, n.x - 1, y - 1, n.r - 1.5, n.r - 1.5);
          oval(g, 0x9a6a3e, n.x - 2, y - 3, n.r * 0.45, n.r * 0.35);
          F(g, 0x2a1a10, n.x + 1, y - 1, 2, 2);
          F(g, 0x2a1a10, n.x + 4, y, 2, 2);
          F(g, 0x2a1a10, n.x + 2, y + 3, 2, 2);
        }
        const b = st.fly;
        if (b) {
          const t = b.t,
            x = lerp(W / 2, b.x, t),
            y = lerp(H + 6, b.y, t) - Math.sin(t * Math.PI) * 16,
            r = lerp(8, 3.5, t);
          oval(g, 0x7a2236, x, y, r, r);
          oval(g, 0xe4572e, x - r * 0.2, y - r * 0.2, r * 0.75, r * 0.75);
        } else if (st.balls) {
          g.strokeStyle = '#1a1226';
          g.lineWidth = 4;
          g.beginPath();
          g.arc(st.x, st.y, 8, 0, TAU);
          g.stroke();
          g.strokeStyle = '#fff6b0';
          g.lineWidth = 2;
          g.stroke();
          F(g, 0xfff6b0, st.x - 1, st.y - 1, 2, 2);
        }
        for (let i = 0; i < st.balls; i++) {
          oval(g, 0x7a2236, 12 + i * 12, 91, 5, 5);
          oval(g, 0xe4572e, 11 + i * 12, 90, 3.6, 3.6);
        }
        if (st.hit && st.t - st.hit < 0.5) word(g, 'Knock!', W / 2, 24, '#ffe08a', 13);
      },
    });
  }

  /* ---------- fishing ---------- */
  /** name, smallest and largest in inches, coin an inch, how hard it pulls, what is said about it, how common */
  const FISH = [
    ['Common grumbler', 6, 14, 1, 0.5, 'It has been grumbling since before the hook.', 9],
    ['Harbour sprat', 3, 7, 1.6, 0.35, 'Small, and knows it.', 8],
    ['Two-faced flounder', 9, 20, 1.4, 0.7, 'Both of its faces are disappointed.', 7],
    ['Bell eel', 18, 40, 1.1, 0.95, 'It hums while you hold it. A low D.', 5],
    ['Ledgerfish', 10, 18, 2.6, 0.85, 'It has stripes in neat columns, and they add up.', 4],
    ['Moon bream', 14, 30, 2.8, 1.05, 'Only bites when somebody is thinking about something else.', 3],
    ['Old Forty', 40, 71, 3.4, 1.35, 'There are other hooks in it already. It looks at you as if you should know better.', 1],
    ['A boot', 11, 11, 0, 0.3, 'It is occupied, by a crab, who would like the door shut.', 3],
    ['A bottle', 9, 9, 0, 0.3, 'There is a note in it.', 2],
  ];
  /** Cast, wait for the real bite, and reel only while the line will bear it. */
  function fish() {
    const W = 180,
      H = 104,
      id = isl(),
      h = hourOf(),
      nt = h < 5.5 || h > 19.5,
      duskish = !nt && (h < 7.5 || h > 17.5),
      r = rnd,
      bag = FISH.flatMap(q => Array(q[6] + (nt && q[0] === 'Moon bream' ? 4 : 0) + (foulWx() && q[0] === 'Bell eel' ? 4 : 0)).fill(q)),
      cast = st => {
        st.f = r.pick(bag);
        st.size = Math.round(r.r(st.f[1], st.f[2]));
        st.ph = 'wait';
        st.bite = r.r(1.8, 5);
        st.nib = r.r(0.7, 1.4);
        st.dip = 0;
        st.line = 0;
        st.ten = 0.15;
        st.run = 0;
        st.runT = 1;
        st.cast = 0.5;
        Snd.play('cast');
      },
      lose = (st, s) => {
        st.say = s;
        st.sayT = 1.3;
        if (--st.bait <= 0) st.ph = 'done';
        else cast(st);
      };
    stage({
      n: 'A quiet place to fish',
      t: 'Wait until the float goes right under, then hold to reel. Let go when the line turns red.',
      w: W,
      h: H,
      verb: 'Strike and reel',
      ic: 'use',
      o: [{ t: 'Pack up' }],
      st: { bait: 3, sayT: 0 },
      open: cast,
      press(st) {
        if (st.cast > 0) return;
        if (st.ph === 'bite') {
          st.ph = 'reel';
          st.runT = r.r(0.7, 1.4);
          Snd.play('reel');
          Snd.play('splash');
        } else if (st.ph === 'wait') lose(st, st.dip > 0.4 ? 'Only a nibble. It had your bait.' : 'Too soon');
      },
      step(st, dt) {
        st.sayT -= dt;
        st.cast = Math.max(0, st.cast - dt);
        if (st.ph === 'done') {
          if (st.sayT < 0) st.close(() => line('Out of bait', 'The last worm looks relieved.', [{ t: 'Another tin of worms', f: fish }, { t: 'That will do' }]));
          return;
        }
        if (st.ph === 'wait') {
          st.dip = Math.max(0, st.dip - dt * 3.4);
          if ((st.nib -= dt) < 0) {
            st.nib = r.r(0.9, 2);
            if (st.bite > 0.7) st.dip = 0.8;
          }
          if ((st.bite -= dt) < 0) {
            st.ph = 'bite';
            st.left = 1.05 - st.f[4] * 0.15;
            Snd.play('bite');
            if (navigator.vibrate) navigator.vibrate(30);
          }
        } else if (st.ph === 'bite') {
          st.dip = 1.8;
          if ((st.left -= dt) < 0) lose(st, 'It let go');
        } else if (st.ph === 'reel') {
          const k = st.f[4];
          if ((st.runT -= dt) < 0) {
            st.run = st.run ? 0 : 1;
            st.runT = st.run ? r.r(0.5, 0.75 + k * 0.45) : r.r(0.8, 1.7);
            if (st.run) Snd.play('splash');
          }
          if (st.down) {
            st.line += dt * (st.run ? 0.1 : 0.42 - k * 0.1);
            st.ten += dt * (st.run ? 0.75 + k * 0.6 : 0.16 + k * 0.1);
            if (Math.floor(st.t * 7) !== Math.floor((st.t - dt) * 7)) Snd.play('click');
          } else {
            st.line = Math.max(0, st.line - dt * (st.run ? 0.16 : 0.05) * (0.6 + k));
            st.ten = Math.max(0.05, st.ten - dt * 0.75);
          }
          if (st.ten >= 1) {
            Snd.play('hit');
            lose(st, 'The line goes slack. Snapped.');
          } else if (st.line >= 1) st.close(() => landed(st, id));
        }
      },
      draw(g, st) {
        const sky = nt ? [0x1b2050, 0x3a3a78] : duskish ? [0xc0607a, 0xf2b07a] : [0x7fc4d8, 0xd8f0ec],
          sea = nt ? [0x1f3a6a, 0x142448] : duskish ? [0x5a6f9a, 0x34486f] : [0x3f9fb0, 0x246a84];
        for (let y = 0; y < 34; y++) F(g, mixC(sky[0], sky[1], y / 34), 0, y, W, 1);
        if (nt) for (let i = 0; i < 22; i++) F(g, 0xffffff, (i * 53) % W, (i * 29) % 26, 1, 1);
        else oval(g, duskish ? 0xffe0a0 : 0xffffff, 142, duskish ? 30 : 9, duskish ? 9 : 6);
        for (let y = 34; y < H; y++) F(g, mixC(sea[0], sea[1], (y - 34) / (H - 34)), 0, y, W, 1);
        for (let i = 0; i < 26; i++) {
          const y = 37 + ((i * 17) % 62),
            x = (i * 47 + st.t * (4 + (i % 5))) % (W + 20);
          F(g, nt ? 0x4a6aa8 : 0x8fd4d8, x - 10, y, 4 + (y - 34) * 0.12, 1);
        }
        const reel = st.ph === 'reel',
          fx = reel ? lerp(128, 62, st.line) + Math.sin(st.t * (st.run ? 13 : 5)) * (st.run ? 7 : 2) : 124,
          fy = reel ? lerp(60, 78, st.line) : 60 + Math.sin(st.t * 2.2) * 1 + Math.min(st.dip || 0, 1.8) * 4,
          tipX = 60 - (reel ? st.ten * 9 : 0),
          tipY = 16 + (reel ? st.ten * 18 : 0);
        // the thing under the float
        if (st.ph === 'bite' || reel) {
          g.globalAlpha = 0.5;
          oval(g, 0x0f2438, fx + 4, fy + 9, 7 + st.size * 0.14, 3 + st.size * 0.05);
          g.globalAlpha = 1;
        }
        // rod and line
        const cut = st.cast > 0 ? 1 - st.cast / 0.5 : 1,
          lx = lerp(tipX, fx, cut),
          ly = lerp(tipY, fy, cut) - Math.sin(cut * Math.PI) * 26 * (cut < 1 ? 1 : 0);
        g.strokeStyle = reel ? (st.ten > 0.72 ? '#ff6a4a' : st.ten > 0.45 ? '#ffe08a' : '#ffffff') : 'rgba(255,255,255,.8)';
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(tipX, tipY);
        g.quadraticCurveTo((tipX + lx) / 2, reel ? (tipY + ly) / 2 : Math.max(tipY, ly) + 4, lx, ly);
        g.stroke();
        g.lineCap = 'round';
        for (const [w, c] of [[4, '#2a1a14'], [2, '#c08a4a']]) {
          g.strokeStyle = c;
          g.lineWidth = w;
          g.beginPath();
          g.moveTo(8, 96);
          g.quadraticCurveTo(34, 40, tipX, tipY);
          g.stroke();
        }
        if (!(st.ph === 'bite')) {
          oval(g, 0xf3ead6, lx, ly + 1, 3, 2.4);
          oval(g, 0xe4572e, lx, ly - 1, 3, 2.6);
          F(g, 0x2a1a14, lx - 0.5, ly - 6, 1, 3);
        }
        const rip = (st.t * 1.4) % 1;
        g.strokeStyle = `rgba(255,255,255,${0.5 * (1 - rip)})`;
        g.beginPath();
        g.ellipse(fx, fy + 2, 3 + rip * (st.ph === 'bite' || st.run ? 16 : 7), 1 + rip * 3, 0, 0, TAU);
        g.stroke();
        if (st.ph === 'bite') word(g, '!', fx, fy - 16 + Math.sin(st.t * 24) * 1.5, '#ffe08a', 22);
        // the pier
        F(g, 0x4a3020, 0, 92, 46, 12);
        F(g, 0x8a5a34, 0, 90, 46, 5);
        F(g, 0xb98455, 0, 90, 46, 1);
        F(g, 0x3a2418, 38, 95, 5, 9);
        if (reel) {
          // how near it is, and how much the line will take
          F(g, 0x1a1226, 60, 91, 112, 9);
          F(g, 0x7fd8a8, 61, 92, 110 * st.line, 3);
          F(g, st.ten > 0.72 ? 0xff6a4a : st.ten > 0.45 ? 0xffd27a : 0xcfe8ff, 61, 96, 110 * Math.min(1, st.ten), 3);
          if (st.run) word(g, 'Let it run!', 116, 84, '#ff9a8a', 9);
        }
        for (let i = 0; i < st.bait; i++) {
          wire(g, 0x5a2a34, 4, 8 + i * 11, 8, 11 + i * 11, 5, 14 + i * 11, 9);
          wire(g, 0xe88a8a, 2, 8 + i * 11, 8, 11 + i * 11, 5, 14 + i * 11, 9);
        }
        if (st.sayT > 0) word(g, st.say, W / 2 + 10, 26, '#ffe0c0', 9);
      },
    });
  }
  function landed(st, id) {
    const f = st.f,
      s = st.size,
      v = Math.round(s * f[3] * (1 + lvl() * 0.09)),
      best = f[3] && s > (G.st.big || 0);
    Snd.play('splash');
    FINDS.caught(f[0], s);
    if (f[0] === 'A bottle') {
      return line('A bottle, with a note in it', TRADE.tip(id), [{ t: 'Whose handwriting is this?' }]);
    }
    if (!f[3]) {
      crewReact('chaos', 1);
      return line(f[0], f[5], [{ t: 'Put it back gently', f: fish }, { t: 'Enough for today' }]);
    }
    G.st.fish = (G.st.fish || 0) + 1;
    if (best) G.st.big = s;
    giveXp(8 + s * (0.6 + lvl() * 0.06));
    quest('fish', { n: f[0], s });
    UI.talk({
      n: `${f[0]}, ${s} inches`,
      t: best ? 'The biggest you have ever landed' : `Your biggest is ${G.st.big} inches`,
      s: f[5],
      o: [
        { ic: 'coin', t: `Sell it on the quay (${money(v)})`, f: () => (giveCoin(v / coinMul()), fish()) },
        { ic: 'heart', t: 'Cook it here (full health)', no: R.p.hp >= R.p.max - 1, f: () => (heal(R.p, R.p.max), fish()) },
        { t: 'Sell it and pack up', f: () => giveCoin(v / coinMul()) },
      ],
    });
  }

  /* ---------- one great room to each island ---------- */
  /** Brinehook: what does the crate weigh? Four weights, two pans, and any answer up to forty can be found. */
  function weigh(H) {
    if (once('weigh')) return line(H.n, 'One honest weight a day is all this town can bear. Come back tomorrow.', null, H.look);
    const W = 180,
      Hh = 96,
      N = RNG(strHash('weigh' + dayOf()) ^ G.seed).i(5, 40),
      V = [1, 3, 9, 27],
      side = [0, 0, 0, 0],
      sum = s => V.reduce((a, v, i) => a + (side[i] === s ? v : 0), 0);
    stage({
      n: H.n,
      t: 'Tap a weight to move it: right pan, left pan, back on the shelf. Make it level.',
      side: 1,
      w: W,
      h: Hh,
      html: `<div class="pads">${V.map((v, i) => `<button data-w="${i}"><b>${v}</b><small>shelf</small></button>`).join('')}</div>`,
      o: [BYE],
      st: { a: 0.3, kg: N },
      open(st, el) {
        el.querySelectorAll('.pads button').forEach(b => {
          b.onclick = () => {
            const i = +b.dataset.w;
            if (st.lvl) return;
            side[i] = side[i] === 0 ? 1 : side[i] === 1 ? -1 : 0;
            b.className = side[i] > 0 ? 'on' : side[i] < 0 ? 'alt' : '';
            b.lastChild.textContent = ['left', 'shelf', 'right'][side[i] + 1];
            Snd.play('block');
          };
        });
      },
      step(st, dt) {
        const d = N + sum(-1) - sum(1);
        st.v = (st.v || 0) + (clamp(d / 24, -1, 1) * 0.3 - st.a) * 40 * dt;
        st.v *= Math.exp(-3.2 * dt);
        st.a += st.v * dt;
        if (d === 0 && (st.lvl = (st.lvl || 0) + dt) > 1.3)
          st.close(() => {
            mark('weigh');
            Snd.play('ting');
            const c = 40 + lvl() * 12;
            giveCoin(c);
            giveXp(20 + G.lvl * 8);
            rep('free', 3);
            line(H.n, `${N}. Exactly ${N}. The label says ${N - RNG(dayOf()).i(1, 4)}. Somebody is going to have a very interesting afternoon, and it is not you.`, [{ t: 'Honest work' }], H.look);
          });
        if (d) st.lvl = 0;
      },
      draw(g, st) {
        F(g, 0x3a2a34, 0, 0, W, Hh);
        for (let i = 0; i < 9; i++) F(g, i % 2 ? 0x4a3640 : 0x44303a, i * 20, 0, 20, 78);
        F(g, 0x6b4426, 0, 78, W, 18);
        F(g, 0x8a5a34, 0, 78, W, 3);
        const cxx = 90,
          cy = 22,
          L = 58,
          ca = Math.cos(st.a),
          sa = Math.sin(st.a);
        F(g, 0x8a6a2a, cxx - 3, cy, 6, 60);
        F(g, 0xf0c860, cxx - 3, cy, 2, 60);
        F(g, 0x8a6a2a, cxx - 18, 78, 36, 6);
        F(g, 0xe0b04a, cxx - 18, 78, 36, 2);
        // the crate is on the left, so the left end drops when it is heavier
        const e = [
          [cxx - L * ca, cy + L * sa],
          [cxx + L * ca, cy - L * sa],
        ];
        wire(g, 0x1a1226, 7, e[0][0], e[0][1], e[1][0], e[1][1]);
        wire(g, 0xe0b04a, 4, e[0][0], e[0][1], e[1][0], e[1][1]);
        oval(g, 0xfff0b0, cxx, cy, 4);
        e.forEach(([x, y], s) => {
          wire(g, 0xcbb48a, 1, x, y, x - 20, y + 30);
          wire(g, 0xcbb48a, 1, x, y, x + 20, y + 30);
          shape(g, 0x8a6a2a, [x - 24, y + 30, x + 24, y + 30, x + 16, y + 37, x - 16, y + 37]);
          F(g, 0xf0c860, x - 24, y + 29, 48, 2);
          let X = x - (s ? 14 : 18);
          if (!s) {
            F(g, 0x7a4e2a, X, y + 13, 18, 16);
            F(g, 0xb98455, X + 1, y + 14, 16, 14);
            wire(g, 0x7a4e2a, 2, X + 2, y + 27, X + 16, y + 15);
            word(g, '?', X + 9, y + 22, '#fff6e0', 9);
            X += 20;
          }
          V.forEach((v, i) => {
            if (side[i] !== (s ? 1 : -1)) return;
            const w = 6 + i * 1.6,
              hh = 7 + i * 2.6;
            F(g, 0x2a2434, X, y + 29 - hh, w, hh);
            F(g, 0x8a8698, X + 1, y + 30 - hh, w - 2, hh - 2);
            F(g, 0xcfd6e0, X + 1, y + 30 - hh, 2, hh - 2);
            X += w + 1;
          });
        });
        if (st.lvl) word(g, 'Level', cxx, 54, '#9df5a5', 12);
      },
    });
  }
  /** Thistledown: three tufts of wool, freely given by sheep, make a blanket. */
  function wool(H) {
    const n = G.wool | 0,
      first = !G.flags.blanket;
    UI.talk({
      n: H.n,
      t: `You have ${n} tuft${n === 1 ? '' : 's'} of wool`,
      look: H.look,
      s: n >= 3 ? 'Three! And not one of them cut. They like you. Sit, sit. It takes as long as a story does.' : 'You do not TAKE wool here. You make friends with a sheep and it leaves you some. Three tufts makes a blanket.',
      o: [
        {
          ic: 'crew',
          t: first ? 'Weave me a blanket (3 tufts): you will never tire as fast again' : 'A blanket for the crew (3 tufts)',
          no: n < 3,
          f: () => {
            G.wool -= 3;
            Snd.play('ting');
            if (first) {
              G.flags.blanket = 1;
              toast('A warm blanket: more stamina, for good', 'big');
            } else toast('The crew fight over it, politely');
            for (const c of G.crew) c.loy = Math.min(100, c.loy + 8);
            giveXp(30 + G.lvl * 8);
            derive();
          },
        },
        { ic: 'talk', t: 'How do I make friends with a sheep?', f: () => line(H.n, 'Walk up slowly. Do not mention mutton. Once a day each, they have their dignity.', null, H.look) },
        BYE,
      ],
    });
  }
  /** Tombola: three rounds in the big tent. */
  function ring(H) {
    const day = once('ring'),
      purse = 60 + lvl() * 26,
      r = RNG(strHash('ring' + dayOf()) ^ G.seed),
      L = r.shuffle([
        ['The Widow Maker (she married a widow)', 'bruiser', { hat: 'none', hair: 'bun', outfit: 'vest', topC: '#c0304a', build: 1.2 }],
        ['Little Ottokar', 'bruiser', { build: 1.4, scale: 1.18, outfit: 'bare', hair: 'bald', beard: 'full' }],
        ['The Contessa', 'cutter', { hat: 'feather cap', outfit: 'wrap', topC: '#7a5fa0', hair: 'long' }],
        ['Two Brothers in One Coat', 'bruiser', { scale: 1.25, outfit: 'long coat', topC: '#e9a13a', hat: 'wide' }],
        ['Kindly Pim', 'bruiser', { build: 1.3, outfit: 'stripes', face: 'cheerful', beard: 'moustache' }],
      ]);
    UI.talk({
      n: H.n,
      t: `Three rounds. Fists only. The purse is ${money(purse)}.`,
      look: H.look,
      s: day ? 'You have had your glory for today. Let somebody else be hit.' : 'Ladies, gentlemen and Gerald! Three rounds! No blades, no shards, no biting! ...Very little biting.',
      o: [
        {
          ic: 'fists',
          t: 'Step into the ring',
          no: !!day || !(R.z && R.z.room),
          f: () => {
            mark('ring');
            R.p.x = 144;
            R.p.y = INDOORS.TOP + 96;
            bout({
              n: 'The Big Top',
              bare: 1,
              dmg: 0.6,
              rounds: L.slice(0, 3).map(([n, , k], i) => [{ n, k: 2.4 + i * 1, at: { x: 188, y: INDOORS.TOP + 88 }, look: OF(Object.assign({}, ROOMS.someone(r, 'tombola'), k)) }]),
              win: () => {
                giveCoin(purse / coinMul());
                rep('free', 5);
                crewReact('fight', 6);
                addNews('story', { h: 'Stranger wins the Big Top', b: `Three rounds, three opponents, one hat still on. "${G.name} was very polite about it," said Kindly Pim, from the floor.` });
                toast(`The purse is yours: ${money(purse)}`, 'big');
              },
              lose: () => toast('The purse stays in the tent'),
            });
          },
        },
        BYE,
      ],
    });
  }
  /** Lanternfen: carry one of the lamps until this time tomorrow, and buried things show themselves. */
  function flame(H) {
    const on = G.flame > G.time,
      c = price(20 + G.lvl * 5);
    UI.talk({
      n: H.n,
      t: on ? 'Yours is still burning' : `You have ${money(G.coin)}`,
      look: H.look,
      s: on ? 'It likes you. Bring it back when it goes blue.' : 'They are not lamps, quite. They remember where things were put down. Carry one a while and it will lean toward whatever was lost.',
      o: [
        !on && {
          ic: 'sun',
          t: `Carry a flame for a day (${c}): buried things will glow`,
          no: G.coin < c,
          f: pay(c, () => {
            G.flame = G.time + 24;
            Snd.play('light');
            burst(R.p.x, R.p.y - 6, 16, ['#ffd98a', '#c9f3ff'], 20, 50, { gl: 1, g: -40 });
            toast('The flame leans, like a dog that has smelled something', 'big');
          }),
        },
        { ic: 'talk', t: 'What do they remember?', f: () => line(H.n, 'Mostly where people put their keys. Once, the way down. We do not light that one any more.', null, H.look) },
        BYE,
      ].filter(Boolean),
    });
  }
  /** Cinderquay: once a day, the great crucible does a smith's work for much less. */
  function temper(H) {
    if (once('temper')) return line(H.n, 'She has had her supper. One a day, or she gets ideas. Come back tomorrow.', null, H.look);
    TRADE.forge({ n: H.n, look: H.look }, 0.55);
  }
  /** Vireglass: the glass shows you a moment late, and will fight you for the difference. */
  function reflect(H) {
    const day = once('reflect'),
      k = G.wk();
    UI.talk({
      n: H.n,
      t: 'It shows you as you were a moment ago',
      look: H.look,
      s: day ? 'It has gone back to sleep, or you have. With that glass it is hard to say who.' : 'Everyone who looks in it says the same thing: that one is slower. Then it steps out, and it is not.',
      o: [
        {
          ic: 'blade',
          t: 'Tell it to come out here and say that',
          no: !!day || !(R.z && R.z.room),
          f: () => {
            mark('reflect');
            Snd.play('glass');
            flash(0.3, '#e8f4ff');
            bout({
              n: `${G.name}, a moment ago`,
              dmg: 0.75,
              rounds: [[{ n: G.name.split(' ').reverse().join(' '), type: Object.keys(FOES).find(f => FOES[f].sty === k) || 'cutter', sty: k, k: 6.4, gone: 1, at: { x: R.p.x, y: R.p.y - 40 }, look: Object.assign({}, G.look), say: 'I was here first.' }]],
              win: () => {
                useXp(k, 30);
                shardXp(8);
                toast('It bows, a moment late. You have learned something about yourself');
              },
              lose: () => toast('It adjusts its hat in the glass, and leaves you to it'),
            });
          },
        },
        { ic: 'eye', t: 'Just look', f: () => line('In the glass', G.verses.length > 5 ? 'You, a moment ago. Behind you, a staircase that is not in this room. When you turn round there is a wall.' : 'You, a moment ago, not quite ready to be looked at.') },
        BYE,
      ],
    });
  }
  /** Hollowpine: a table for everybody. */
  function feast(H) {
    const c = price(40 + G.lvl * 12),
      day = once('feast');
    UI.talk({
      n: H.n,
      t: `You have ${money(G.coin)}`,
      look: H.look,
      s: day ? 'If you bring in one more goose I will have to let out the walls.' : 'Nobody eats alone on this island. It is the only law we have never had to write down.',
      o: [
        {
          ic: 'heart',
          t: `Call a feast (${money(c)}): your whole crew, and everyone who can hear the bell`,
          no: !!day || G.coin < c,
          f: pay(c, () => {
            mark('feast');
            runCine(function* () {
              UI.fade(1);
              Snd.play('bell');
              yield 0.8;
              G.time += 2;
              for (const q of G.crew) q.loy = Math.min(100, q.loy + 10);
              for (let i = 0; i < JOBS.length; i++) npcMem('hollowpine.' + i).rel += 1;
              rep('free', 5);
              heal(R.p, R.p.max);
              R.p.br = 100;
              TRADE.eat('hollowpine');
              UI.fade(1, 'There is a song with forty verses. You know nine of them by the end, and have opinions about the rest.');
              yield 4;
              UI.fade(0);
              toast(G.crew.length ? 'Your crew would follow you off a map' : 'You leave with six new cousins');
            }, { can: 1 });
          }),
        },
        { ic: 'talk', t: 'Tell me about the tree', f: () => line(H.n, 'A lamp for everyone the ice kept. We add one a year. Some years, more. You may light one, if you have somebody.', null, H.look) },
        BYE,
      ],
    });
  }
  /** Paperwick: everything the Ledger knows about you, which is nearly right. */
  function file(H) {
    const S = G.st,
      due = Math.max(60, Math.round((G.bounty * 0.05) / 10) * 10),
      rows = [
        ['Name', G.name],
        ['Also known as', G.title ? titleName(G.title) : 'nothing repeatable'],
        ['Price', fmt(G.bounty)],
        ['Persons put down', S.kills],
        ['Of those, ours', S.ledger],
        ['Captains bested', `${S.captains} (${S.spared} spared)`],
        ['Vessels sunk or boarded', S.sunk + S.boarded],
        ['Blows turned aside', S.parry],
        ['Longest run of blows', S.combo],
        ['Fish', S.fish ? `${S.fish}, the largest ${S.big} inches` : 'none. Suspicious'],
        ['Known associates', G.crew.map(c => crewDef(c).n.split(' ')[0]).join(', ') || 'none that would admit it'],
        ['Heartbeat', 'see other file'],
      ];
    UI.talk({
      n: 'The file on you',
      t: 'It has its own chair',
      look: H.look,
      html: `<table class="file">${rows.map(r => `<tr><th>${esc(r[0])}</th><td>${esc(String(r[1]))}</td></tr>`).join('')}</table>`,
      o: [
        G.bounty > 0 && {
          ic: 'lock',
          t: 'Take a page out, quietly',
          no: !!once('page'),
          f: () => {
            mark('page');
            lock(3, ok => {
              if (ok) {
                const cut = Math.round((G.bounty * 0.2) / 10) * 10;
                G.bounty -= cut;
                G.heat *= 0.5;
                Snd.play('page');
                crewReact('secret', 5);
                toast(`One page lighter. ${fmt(cut)} off your price`, 'big');
              } else {
                addBounty(100 + G.lvl * 30, 'theft');
                rep('ledger', -4);
                Snd.play('bell');
                line(H.n, 'Is that a hand in the register? In THE REGISTER? That is a form eleven. That is a form eleven AND a form twelve.', [{ t: 'Which way is out?' }], H.look);
              }
            });
          },
        },
        { ic: 'price', t: `Have a mistake corrected (${money(due)}): the Ledger thinks a little better of you`, no: G.coin < due || !!once('fix'), f: pay(due, () => (mark('fix'), rep('ledger', 8), (G.heat = Math.max(0, G.heat - 15)), Snd.play('page'), toast('It now says you are "tall". You are welcome'))) },
        BYE,
      ].filter(Boolean),
    });
  }
  /** Paperwick's second desk: what is written down here is what things are called. */
  function clerk(e) {
    const c = price(30),
      edit = (what, now, max, set) =>
        UI.talk({
          n: `A new name for ${what}`,
          t: `${c} coin, in ink`,
          look: e.look,
          html: `<label class="nm">It is to be called<input id="rnm" maxlength="${max}" value="${esc(now)}" autocomplete="off"></label>`,
          o: [
            {
              t: 'Write it down',
              no: G.coin < c,
              f: () => {
                const v = ($('rnm').value || '').trim();
                if (!v || v === now) return;
                G.coin -= c;
                set(v);
                Snd.play('page');
                toast(`${v}. It is official, twice`, 'big');
                save();
              },
            },
            { t: 'Leave it as it is' },
          ],
        });
    UI.talk({
      n: e.n,
      look: e.look,
      s: 'Names. Ships, crews, persons. If it is not written down here it is only something people shout.',
      o: [
        { ic: 'ship', t: `Rename the ${G.ship.name}`, f: () => edit('your ship', G.ship.name, 22, v => (G.ship.name = v)) },
        { ic: 'crew', t: `Rename ${G.crewName}`, f: () => edit('your crew', G.crewName, 24, v => (G.crewName = v)) },
        BYE,
      ],
    });
  }
  /** Kettledrum: keep time with the great drum, and the sky does as it is told. */
  function beat(H) {
    const W = 180,
      Hh = 96,
      sp = 0.62,
      r = RNG(strHash('beat' + dayOf() + (G.done.beats | 0))),
      notes = [];
    // sixteen beats, a few of them split and a few left out
    for (let i = 0; i < 16; i++) {
      if (i > 2 && i % 4 !== 0 && r.chance(0.2)) continue;
      notes.push(2 + i * sp);
      if (i > 5 && i < 15 && r.chance(0.3)) notes.push(2 + i * sp + sp / 2);
    }
    stage({
      n: H.n,
      t: 'Strike as the marks meet in the middle',
      w: W,
      h: Hh,
      verb: 'Drum',
      ic: 'heavy',
      o: [BYE],
      st: { got: notes.map(() => -1), notes, hit: -9 },
      press(st) {
        st.hit = st.t;
        let b = -1,
          bd = 0.2;
        notes.forEach((t, i) => {
          const d = Math.abs(t - st.t);
          if (st.got[i] < 0 && d < bd) {
            bd = d;
            b = i;
          }
        });
        Snd.play('drum');
        if (b < 0) {
          st.note = 'Off';
          return;
        }
        st.got[b] = bd < 0.085 ? 2 : 1;
        st.note = bd < 0.085 ? 'On it!' : 'Close';
        if (bd < 0.085) Snd.play('thunder');
      },
      step(st) {
        notes.forEach((t, i) => {
          if (st.got[i] < 0 && st.t > t + 0.2) {
            st.got[i] = 0;
            st.note = 'Missed';
            st.hit = st.t;
          }
        });
        if (st.t > notes[notes.length - 1] + 1.1) {
          const k = st.got.reduce((a, v) => a + Math.max(0, v), 0) / (notes.length * 2);
          G.done.beats = (G.done.beats | 0) + 1;
          st.close(() => sky(H, k));
        }
      },
      draw(g, st) {
        for (let y = 0; y < Hh; y++) F(g, mixC(0x5a2a3a, 0x2a1a30, y / Hh), 0, y, W, 1);
        const on = st.t - st.hit < 0.12 ? 1 : 0;
        oval(g, 0x1a1226, 90, 48, 42, 40);
        oval(g, 0xb5413a, 90, 48, 39, 37);
        oval(g, 0xf2d9a0, 90, 48, 32 + on * 2, 30 + on * 2);
        oval(g, 0xe0b878, 90, 48, 22, 20);
        icon2(g, 90, 48);
        notes.forEach((t, i) => {
          const d = t - st.t;
          if (d > 1.7 || d < -0.2 || st.got[i] >= 0) return;
          for (const s of [1, -1]) {
            const x = 90 + s * Math.max(0, d) * 52;
            F(g, 0x1a1226, x - 3, 70, 6, 22);
            F(g, 0xffe08a, x - 2, 71, 4, 20);
          }
        });
        g.strokeStyle = on ? '#fff' : '#ffe08a';
        g.lineWidth = 2;
        g.strokeRect(83, 68, 14, 26);
        if (st.t - st.hit < 0.4 && st.note) word(g, st.note, 90, 14, st.note === 'On it!' ? '#ffe08a' : st.note === 'Close' ? '#cfe8ff' : '#ff9a8a', 12);
        if (st.t < 1.4) word(g, 'Listen...', 90, 14, '#fff6e0', 10);
      },
    });
  }
  const icon2 = (g, x, y) => {
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU - Math.PI / 2;
      shape(g, 0xb5413a, [x, y, x + Math.cos(a - 0.5) * 11, y + Math.sin(a - 0.5) * 10, x + Math.cos(a) * 15, y + Math.sin(a) * 14, x + Math.cos(a + 0.1) * 9, y + Math.sin(a + 0.1) * 8]);
    }
  };
  function sky(H, k) {
    const pc = Math.round(k * 100);
    if (k < 0.55) return line(H.n, `${pc} in a hundred. The sky heard that, and is pretending that it did not.`, [{ t: 'Again', f: () => beat(H) }, { t: 'My arms hurt' }], H.look);
    const set = (w, s) => () => {
      R.wx = { k: w };
      Snd.play('thunder');
      toast(s, 'big');
      if (!once('beat')) {
        mark('beat');
        giveXp(30 + G.lvl * 14 * k);
        crewReact('chaos', 3);
      }
    };
    UI.talk({
      n: H.n,
      t: `${pc} in a hundred`,
      look: H.look,
      s: k > 0.9 ? 'Oh, it is LISTENING now. Ask it for something. Ask nicely.' : 'Rough, but it turned its head. What do you want of it?',
      o: [
        { ic: 'sun', t: 'Clear skies', f: set('clear', 'The clouds remember somewhere else to be') },
        { ic: 'wave', t: 'A good wind', f: set('wind', 'Every flag on the island turns at once') },
        { ic: 'rain', t: 'Rain', f: set('rain', 'It rains, on the beat') },
        k > 0.8 && { ic: 'charge', t: 'A storm. A proper one', f: set('storm', 'It was only waiting to be asked') },
        { t: 'Leave it be' },
      ].filter(Boolean),
    });
  }
  /** Toll: breathe with the great bell. */
  function vigil(H) {
    const W = 180,
      Hh = 104,
      per = 3.6;
    stage({
      n: H.n,
      t: 'Hold while the ring opens. Let go while it closes.',
      w: W,
      h: Hh,
      verb: 'Breathe in',
      ic: 'breath',
      o: [BYE],
      st: { ok: 0, all: 0 },
      press: () => 0,
      step(st, dt) {
        const t = st.t - 1.2;
        if (t < 0) return;
        const u = (t % per) / per,
          inn = u < 0.5;
        // the turn of a breath is nobody's fault
        if (Math.abs(u - 0.5) > 0.05 && u > 0.05 && u < 0.95) {
          st.all += dt;
          if (!!st.down === inn) st.ok += dt;
        }
        if (Math.floor(t / per) !== Math.floor((t - dt) / per)) Snd.play('bell');
        if (t > per * 5) {
          const k = st.ok / st.all;
          st.close(() => {
            gainBreath(100 * k);
            const day = once('vigil');
            if (!day && k > 0.5) {
              mark('vigil');
              useXp('breath', 4 + k * 16);
              giveXp(20 + G.lvl * 10 * k);
              rep('choir', 3);
            }
            line(H.n, k > 0.88 ? 'There. For five breaths there were two of you keeping it.' : k > 0.6 ? 'Nearly. You breathe as if someone were timing you. Someone is. Try not to mind.' : 'You are holding on. That is the part to stop.', [{ t: 'Once more', f: () => vigil(H) }, { t: day || k <= 0.5 ? 'Thank you' : 'Thank you (breath mastery grows)' }], H.look);
          });
        }
      },
      draw(g, st) {
        for (let y = 0; y < Hh; y++) F(g, mixC(0x1f3a44, 0x0f1c28, y / Hh), 0, y, W, 1);
        const t = Math.max(0, st.t - 1.2),
          u = (t % per) / per,
          r = 13 + 32 * (0.5 - Math.cos(u * TAU) / 2),
          inn = u < 0.5,
          right = !!st.down === inn && st.t > 1.2;
        for (let i = 0; i < 5; i++) F(g, i < Math.floor(t / per) ? 0xffe08a : 0x3a5a64, 8 + i * 8, 8, 5, 5);
        const c = right ? '#bff5e0' : '#e8a890';
        g.strokeStyle = c;
        g.globalAlpha = 0.25;
        g.lineWidth = 9;
        g.beginPath();
        g.arc(90, 54, r, 0, TAU);
        g.stroke();
        g.globalAlpha = 1;
        g.lineWidth = 2.5;
        g.stroke();
        const sw = Math.sin(st.t * 1.8) * 0.12;
        g.save();
        g.translate(90, 40);
        g.rotate(sw);
        shape(g, 0x8a6a2a, [-6, 0, 6, 0, 9, 16, 14, 24, -14, 24, -9, 16]);
        shape(g, 0xe0b04a, [-5, 1, 2, 1, 4, 16, 6, 22, -12, 22, -8, 16]);
        F(g, 0xfff0b0, -4, 4, 2, 12);
        oval(g, 0x4a3a1a, 0, 27, 3);
        g.restore();
        word(g, st.t < 1.2 ? 'Ready' : inn ? 'In' : 'Out', 90, 96, c, 11);
      },
    });
  }
  /** Orchardback: a cup from the barrel that never empties. */
  function cask(H) {
    if (once('cask')) return line('The Slow Barrel', 'It has given you today’s cup. It gurgles, not unkindly.', [{ t: 'Until tomorrow' }]);
    line('The Slow Barrel', 'It was tapped before the island first turned over in its sleep, and it has been full ever since. One cup a day each. Nobody has ever wanted a second.', [
      {
        ic: 'heart',
        t: 'Take your cup',
        f: () => {
          mark('cask');
          Snd.play('pour');
          heal(R.p, R.p.max);
          gainBreath(100);
          R.tipsy = 26;
          toast(rnd.pick(['It tastes of the summer you were nine', 'It tastes of apples, and of being forgiven', 'It tastes the way that rain sounds']), 'big');
        },
      },
      BYE,
    ]);
  }

  /* ---------- out of doors ---------- */
  /** A coin in the well. */
  function well(q) {
    const f = q.k === 'fountain',
      c = 5 + G.lvl;
    UI.talk({
      n: f ? 'The fountain' : 'The well',
      t: `You have ${money(G.coin)}`,
      s: f ? 'There is a good deal of money in it already, and a very guarded-looking fish.' : 'It is a long way down. You can hear it thinking.',
      o: [
        {
          ic: 'coin',
          t: `Drop a coin and wish (${c})`,
          no: G.coin < c || !!once('well.' + isl()),
          f: () => {
            mark('well.' + isl());
            G.coin -= c;
            Snd.play('coin');
            later(0.5, () => Snd.play('splash'));
            const r = rnd();
            if (r < 0.28) {
              giveCoin(c * 6);
              toast('Something throws back more than you gave');
            } else if (r < 0.5) {
              heal(R.p, R.p.max);
              gainBreath(60);
              toast('The water hums, and you feel better than you have a right to');
            } else if (r < 0.66) line(f ? 'The fountain' : 'From the bottom of the well', TRADE.tip(isl()), [{ t: 'Thank you?' }]);
            else if (r < 0.8) {
              for (const w of G.crew) w.loy = Math.min(100, w.loy + 3);
              toast('You wish for them, not for you. They will never know');
            } else toast(rnd.pick(['Plop.', 'You wish. The well considers it.', 'A small voice says "Ow."']));
          },
        },
        { ic: 'eye', t: 'Look in', f: () => line(f ? 'In the water' : 'Down there', rnd.pick(['Your own face looks back. It blinks after you do.', 'Stars, although it is the middle of the day.', 'Somebody has scratched a tally on the stones. It stops at forty.', f ? 'The fish is called Reginald. There is a plaque.' : 'A bucket. It looks lonely.'])) },
        BYE,
      ],
    });
  }
  /** Tombola's great wheel: from the top you can see what the ground was hiding. */
  /** Things on this island that nobody has found yet, best first: [prop, what it looks like from high up]. */
  function unseen(id = isl()) {
    const I = WORLD.info[id],
      seen = I.digs.filter(d => !G.done[d.id]).map(d => [d, 'Somebody has been digging there, and has put it back carefully']),
      ch = WORLD.props.filter(p => p.isl === id && p.act === 'chest' && !G.done[p.id]).map(p => [p, 'A chest, and nobody near it']),
      cv = WORLD.props.filter(p => p.isl === id && p.act === 'cave').map(p => [p, 'A hole in the hill, breathing']),
      vs = WORLD.props.filter(p => p.isl === id && p.act === 'verse' && !G.verses.includes(p.v)).map(p => [p, 'A stone that hums. You can feel it from here']);
    return ch.slice(0, 1).concat(seen.slice(0, 1), vs, cv).slice(0, 3);
  }
  /** Look down on the island from `up` units above a thing, and then at each of the places in L. */
  function overlook(q, up, who, first, L, end) {
    return runCine(function* () {
      UI.bars(true);
      UI.fade(1);
      yield 0.6;
      const p = R.p,
        eye = { x: q.x, y: q.y - up, z: 0, kind: 'eye' };
      p.hidden = true;
      R.focus = eye;
      R.zoomT = 0.72;
      UI.fade(0);
      Snd.play('wind');
      UI.sub(who, first);
      yield 2.6;
      for (const [d, s] of L) {
        const x0 = eye.x,
          y0 = eye.y;
        yield* during(1.3, u => {
          eye.x = lerp(x0, d.x, smooth(u));
          eye.y = lerp(y0, d.y, smooth(u));
        });
        if (d.hidden) d.hidden = 0;
        ringFx(d.x, d.y, 26, '#ffe08a');
        UI.sub(who, s);
        R.mark = { x: d.x, y: d.y, n: 'Seen from above' };
        yield 1.9;
      }
      UI.sub();
      UI.fade(1);
      yield 0.5;
      p.hidden = false;
      R.focus = null;
      R.zoomT = 1;
      yield 0.2;
      UI.fade(0);
      toast(end || (L.length ? 'You remember where the last one was' : 'Nothing left down there that you have not found'));
    }, { can: 1 });
  }
  function wheel(q) {
    const c = price(10 + G.lvl * 2);
    UI.talk({
      n: 'The Great Wheel',
      t: `You have ${money(G.coin)}`,
      s: 'It goes up. It has always, so far, come down.',
      o: [
        {
          ic: 'circle',
          t: `One ride (${c})`,
          no: G.coin < c,
          f: pay(c, () => overlook(q, 60, 'From the top', 'The whole island, and everybody on it too small to be cross with you.', unseen())),
        },
        BYE,
      ],
    });
  }

  /* ---------- the one thing on each island that is worth the walk ---------- */
  /** Leave with an island's favour until this time tomorrow. */
  function favoured(k) {
    G.boon = { k, t: G.time + 24 };
    derive();
    Snd.play('light');
    burst(R.p.x, R.p.y - 6, 18, ['#ffe08a', '#c9fff4', '#fff'], 22, 60, { gl: 1, g: -50 });
    toast(`${BOON[k][0][0].toUpperCase() + BOON[k][0].slice(1)}: ${BOON[k][1]}, for a day`, 'big');
    UI.hud(1);
  }
  /** The landmark itself, as the picture behind a small game. */
  const behind = (g, q, W, H, c) => {
    F(g, c, 0, 0, W, H);
    const s = THING.land.art(q),
      k = Math.min(1, (H - 26) / -s.oy);
    g.drawImage(s.c, W / 2 + s.ox * k, H - 22 + s.oy * k, s.w * k, s.h * k);
  };
  /** Come within sight of it for the first time. */
  function found(q) {
    const D = WILD.LAND[q.isl],
      k = 'land.' + q.isl;
    if (G.done[k]) return;
    G.done[k] = 1;
    const n = Object.keys(WILD.LAND).filter(i => G.done['land.' + i]).length;
    giveXp(50 + ISLES[q.isl].lvl * 18);
    Snd.play('level');
    crewReact('secret', 3);
    toast(D.n, 'big');
    toast(`Landmark ${n} of 12`);
    quest('land', { isl: q.isl, n });
    if (n % 4 === 0) {
      G.flags.hpUp = (G.flags.hpUp || 0) + 1;
      derive();
      later(2.4, () => toast(n === 12 ? 'You have seen all of it. It has seen you, too: health up, for good' : 'The sea is getting used to you: health up, for good', 'big'));
    }
  }
  const FORTUNE = [
    ['YOU WILL BE RICH BRIEFLY.', () => favoured('tombola')],
    ['YOU WILL BE RICH BRIEFLY. AGAIN.', () => favoured('tombola')],
    [
      'SOMEBODY ON YOUR SHIP THINKS WELL OF YOU. IT WOULD BE UNWISE TO ASK WHO.',
      () => {
        for (const w of G.crew) w.loy = Math.min(100, w.loy + 4);
        toast(G.crew.length ? 'Your crew are oddly nice to you' : 'You have no crew. The clown looks away');
      },
    ],
    [
      'IT IS UNDER A CROSS. IT IS ALWAYS UNDER A CROSS.',
      () => {
        const d = WORLD.info[isl()].digs.find(p => !G.done[p.id]);
        if (!d) return toast('You have dug up everything here. The clown knows');
        d.hidden = 0;
        R.mark = { x: d.x, y: d.y, n: 'Under a cross' };
        toast('Marked on your map');
      },
    ],
    [
      'BEHIND YOU.',
      () => {
        later(1.6, () => landEvent('ambush'));
      },
    ],
    ['YOU WILL PUT ANOTHER COIN IN.', () => 0],
  ];
  const COUGH = [
    ['a purse, still shut', () => giveCoin(40 + lvl() * 14)],
    ['a very old lantern, lit', () => ((G.flame = Math.max(G.flame || 0, G.time + 12)), toast('Buried things will glow for you until tonight'))],
    ['a sealed jar of something good', () => (heal(R.p, R.p.max), gainBreath(100), toast('You drink it. You do not ask'))],
    ['somebody’s diary, which is very instructive', () => giveXp(60 + G.lvl * 14)],
    ['your hat. You were wearing it', () => toast('You put it back on. It is wet')],
  ];
  const HANDSHAKE = [
    { sp: 0.85, w: 0.22 },
    { sp: 1.15, w: 0.19 },
    { sp: 1.45, w: 0.17 },
  ];
  /** Use a landmark: each does one thing that nothing else does. */
  function land(q) {
    const id = q.isl,
      D = WILD.LAND[id],
      day = once('land.' + id),
      did = () => mark('land.' + id),
      talk = (s, o, t) => UI.talk({ n: D.n, s, t, o: o.concat(BYE).filter(Boolean) });
    found(q);
    if (id === 'brinehook')
      return talk(
        day ? 'Your knees remember this morning. The top is still up there.' : 'Two hundred and eleven steps, and at the bottom a notice apologising for the last forty.',
        [!day && { ic: 'eye', t: 'Climb it, and look for what people have hidden', f: () => (did(), overlook(q, 112, 'From the gallery', 'You can see where everybody has been. You can see where some of them have been digging.', unseen())) }],
      );
    if (id === 'thistledown')
      return talk(day ? 'The wind has already been through you today. It is satisfied.' : 'Between the stones there is always a wind, and it is never the one outside. The trick is to breathe when it does.', [
        !day && {
          ic: 'breath',
          t: 'Stand there and breathe with it',
          f: () =>
            gauge({
              n: D.n,
              t: 'Let go when the wind does',
              verb: 'Breathe out',
              ic: 'breath',
              sfx: 'hush',
              sfx2: 'bell',
              bad: 'glass',
              quit: 'Step out from between them',
              goes: HANDSHAKE,
              art(g, st, W, H) {
                behind(g, q, W, H, 0x2f4a4a);
                for (let i = 0; i < 22; i++) {
                  const x = (hash2(i, 3) * W * 1.4 + st.t * (40 + hash2(i, 5) * 50)) % (W * 1.2) - 16;
                  F(g, 'rgba(230,250,240,.55)', x, 6 + hash2(i, 9) * 56, 5 + hash2(i, 2) * 9, 1);
                }
              },
              done(m, quit) {
                if (quit) return toast('The wind goes on without you');
                const n = m.reduce((a, b) => a + b, 0);
                did();
                gainBreath(40 + n * 10);
                useXp('breath', 5 + n * 3);
                if (n >= 2) favoured(id);
                else toast('You get a mouthful of thistledown. It is a start');
              },
            }),
        },
      ]);
    if (id === 'tombola') {
      const c = price(15 + G.lvl * 3);
      return talk('It has a slot for a tongue-depressor, a slot for a coin, and a slot for complaints, which is painted on.', [
        !day && {
          ic: 'coin',
          t: `Put a coin in and ask (${c})`,
          no: G.coin < c,
          f: pay(c, () => {
            did();
            Snd.play('bell');
            const [s, f] = rnd.pick(FORTUNE);
            line(D.n, s, [{ t: 'Oh', f: () => (f(), 0) }]);
          }),
        },
        day && { t: 'Ask again', f: () => line(D.n, 'ONE FUTURE A DAY. THERE IS A QUEUE.') },
      ], `You have ${money(G.coin)}`);
    }
    if (id === 'lanternfen')
      return talk(day ? 'It has gone back to being a stone. It is very good at it.' : 'Nobody carved it. Nobody has ever seen it move, either, though they are all careful to say "seen".', [
        !day && {
          ic: 'fists',
          t: 'Tickle it under the chin',
          f: () => {
            did();
            const [n, f] = rnd.pick(COUGH);
            shake(4);
            Snd.play('beast');
            burst(q.x, q.y + 4, 22, ['#c9c890', '#8ab85a', '#fff6cf'], 24, 120);
            line(D.n, `There is a noise like a bath emptying. Then it coughs up ${n}.`, [{ t: 'Thank you?', f: () => (f(), 0) }]);
          },
        },
      ]);
    if (id === 'cinderquay')
      return talk(day ? 'It is resting its elbow. You assume there is an elbow.' : 'Somebody built the rest of it, once, and somebody else buried it. It still likes to arm-wrestle.', [
        !day && {
          ic: 'fists',
          t: 'Put your hand in it',
          f: () =>
            gauge({
              n: D.n,
              t: 'Push when it stops pushing',
              verb: 'Push',
              ic: 'fists',
              sfx: 'block',
              sfx2: 'anvil',
              bad: 'steam',
              quit: 'Ask for your hand back',
              goes: HANDSHAKE,
              art(g, st, W, H) {
                behind(g, q, W, H, 0x2c1f26);
                const k = 0.4 + 0.3 * Math.sin(st.t * 5);
                glow(g, k * 0.3, 0, 0, W, 4);
                for (let i = 0; i < 12; i++) {
                  const u = (st.t * 0.4 + hash2(i, 4)) % 1;
                  F(g, i % 2 ? 0xffb04a : 0xff6a2c, 60 + hash2(i, 8) * 60, 66 - u * 60, 1.5, 1.5);
                }
              },
              done(m, quit) {
                if (quit) return toast('It lets go. It was never going to hurt you');
                did();
                const n = m.reduce((a, b) => a + b, 0);
                if (m.filter(Boolean).length >= 2) {
                  giveCoin(50 + lvl() * 18 + n * 10);
                  useXp(G.wk(), 8 + n * 2);
                  toast(n === 6 ? 'Its knuckles touch the ground. All over the island, things stop hammering to listen' : 'You win, just. There is money in the palm. There always is', n === 6 ? 'big' : undefined);
                } else {
                  R.p.hp = Math.max(1, R.p.hp - R.p.max * 0.08);
                  shake(6);
                  toast('It is very polite about it. Your shoulder is not');
                }
              },
            }),
        },
      ]);
    if (id === 'orchardback')
      return talk('The eye is as wide as a cart. It is not looking at you. It is looking at where you are going to be.', [
        !boon(id) && { ic: 'ship', t: 'Ask it for calm water', f: () => (line(D.n, 'Nothing moves. Then, a long way down, everything does, slightly.', [{ t: 'Thank you', f: () => (favoured(id), 0) }]), 0) },
        !day && {
          ic: 'heart',
          t: 'Tell it that people live here, and like it',
          f: () => {
            did();
            rep('free', 2);
            for (const w of G.crew) w.loy = Math.min(100, w.loy + 2);
            heal(R.p, R.p.max * 0.5);
            line(D.n, 'One slow blink. In the orchards, every apple that was going to fall today decides against it.');
          },
        },
        { ic: 'eye', t: 'Ask how old it is', f: () => line(D.n, 'You get the feeling that it is counting, and that it would be rude to wait.') },
      ].filter(Boolean));
    if (id === 'vireglass')
      return talk(day ? 'It shows you this. Only this. You, looking.' : 'Whoever dropped it was a good deal taller than the island. The glass still remembers other rooms.', [
        !day && {
          ic: 'eye',
          t: 'Look for something that has been put away',
          f: () => {
            did();
            const L = WORLD.props.filter(p => p.act === 'chest' && !G.done[p.id] && G.isl[p.isl] && (G.isl[p.isl].seen || G.isl[p.isl].spot)).sort((a, b) => (a.isl === id) - (b.isl === id) || dist(a, q) - dist(b, q)),
              c = L[0];
            Snd.play('glass');
            if (!c) return line(D.n, 'Every box it can think of is open, and has your fingerprints on it.');
            R.mark = { x: c.x, y: c.y, n: 'Seen in the mirror' };
            line(D.n, `For a moment it is not you in there. It is ${ISLES[c.isl].n}: some trees, some grass, a box. Then it is you again, looking pleased.`, [{ ic: 'map', t: 'Mark it on the map' }]);
          },
        },
      ]);
    if (id === 'hollowpine')
      return talk(boon(id) ? 'Yours is still going at its speed. Best not to run for a bit.' : 'The ice came quickly. Put an ear to it and there is one heartbeat to every nine of yours. It is not dead. It is waiting for somebody to finish a sentence.', [
        !boon(id) && {
          ic: 'heart',
          t: 'Listen until yours slows down',
          f: () =>
            runCine(function* () {
              UI.bars(true);
              R.p.pose = { an: 'touch' in ANIM ? 'touch' : 'look', t0: R.t };
              for (let i = 0; i < 3; i++) {
                Snd.play('drum');
                ringFx(q.x, q.y - 10, 40 + i * 26, '#bfe0f6');
                shake(2);
                yield 1.5 - i * 0.1;
              }
              R.p.pose = null;
              UI.bars(false);
              favoured(id);
            }, { can: 1 }),
        },
      ]);
    if (id === 'paperwick') {
      const file = (s, f) => () => {
        did();
        Snd.play('scrape');
        line(D.n, s, [{ t: 'Good', f: () => (f(), 0) }]);
      };
      return talk(day ? 'One complaint per person per day, in black ink, of which there is none.' : 'Nobody empties it. Nobody would dare. All the same, things do get done about them, afterwards, somehow.', day ? [] : [
        { ic: 'eye', t: 'Complain about being followed', f: file('The drawer shuts by itself. A little later, several people in dark coats are sent to look for someone else.', () => ((G.heat = Math.max(0, G.heat - 40)), toast('The Ledger loses interest in you, for now'))) },
        { ic: 'sun', t: 'Complain about the weather', f: file('It is filed under W. The clouds have a short meeting.', () => ((R.wx = { k: 'clear' }), toast('The sky clears, with bad grace'))) },
        { ic: 'news', t: 'Complain that your bounty is too small', f: file('You can hear the stamp from here.', () => addBounty(120 + G.lvl * 45, 'ledger')) },
      ]);
    }
    if (id === 'kettledrum')
      return talk(boon(id) ? 'Your hair is still pointing at it.' : 'Seven warnings, in four languages, and a drawing. The drawing is the most persuasive.', [
        !boon(id) && {
          ic: 'heavy',
          t: 'Hold on to it anyway (costs a third of your health)',
          no: R.p.hp < R.p.max * 0.4,
          f: () => {
            flash(0.9, '#eaf6ff');
            shake(12);
            Snd.play('thunder');
            burst(R.p.x, R.p.y - 8, 26, ['#cfe8ff', '#fff', '#ffe08a'], 20, 220, { gl: 1, g: 0 });
            R.p.hp = Math.max(1, R.p.hp - R.p.max * 0.33);
            crewReact('chaos', 3);
            later(0.6, () => favoured(id));
          },
        },
      ]);
    if (id === 'gloamharbour') {
      const n = isNight(),
        c = price(Math.round((45 + lvl() * 9) * (n ? 0.6 : 1)));
      return talk(day ? '"We are shut," says a voice, "and also there is nobody here, and also thank you for earlier."' : n ? '"What’s the word?" There is a pause. "Never mind, there isn’t one. Coin through the slot, hand through the hatch, and we never met."' : '"Come back when it’s dark," says a voice. "It’s cheaper when it’s dark. Everybody knows that."', [
        !day && {
          ic: 'bag',
          t: `Coin in the slot, and take what you are given (${c})`,
          no: G.coin < c,
          f: pay(c, () => {
            did();
            const r = rnd();
            Snd.play('door');
            if (r < 0.2) return lootWeapon(lvl());
            if (r < 0.52) return line(D.n, 'A purse. Heavier than the one you gave them. You decide not to work out why.', [{ t: 'Pleasure', f: () => (giveCoin(Math.round(c * rnd.r(1.5, 2.6))), 0) }]);
            if (r < 0.74) return TRADE.eat('gloamharbour');
            if (r < 0.9) return line(D.n, TRADE.tip(id), [{ t: 'Obliged' }]);
            line(D.n, 'A cork. A very nice cork. "Hold on to that," says the voice, and the hatch shuts.');
          }),
        },
      ], `You have ${money(G.coin)}`);
    }
    if (id === 'toll') {
      const n = 107 + ((dayOf() * 7) % 9);
      return talk(day ? `${n}. You are nearly sure. You could go back and check, but that is how it gets people.` : 'There is no tower. There never was. The stair was finished first, by somebody with their mind on the bell.', [
        !day && {
          ic: 'breath',
          t: 'Climb it, and count',
          f: () => {
            did();
            const first = !G.flags.stair;
            G.flags.stair = 1;
            overlook(
              q,
              118,
              'On the stair',
              first ? 'It goes on a little after it stops. At the top there is a bell-pull, and nothing at all to pull.' : `${n} going up. It will be fewer going down. It is always fewer going down.`,
              [],
              `${n} steps, one breath each`,
            );
            useXp('breath', 16);
            useXp(G.wk(), 10);
            gainBreath(100);
          },
        },
      ]);
    }
    return false;
  }
  /** Hollowpine: the tree in the square, and the lamps in it. */
  function lamps() {
    const gone = Object.keys(G.done).filter(k => /^left\./.test(k)).length,
      lit = once('lamp');
    line('The lamp tree', lit ? 'Yours is the one on the left. It has settled in.' : `${['spar', 'done'].includes(SCHOOL.stage('anchor')) ? 'Forty-one lamps, and three that have been put out again.' : 'Forty-four lamps. Three of them are new.'} One for everyone the ice has kept. There is a box at the foot of it, and matches, and nobody watching.`, [
      !lit && { ic: 'sun', t: 'Light one for somebody you lost', f: () => light('You say the name. It is a good name. The flame stands up straight.', 14) },
      !lit && gone && { ic: 'crew', t: 'Light one for whoever left your crew', f: () => light('Wherever they are. Whatever they said.', 10) },
      !lit && { ic: 'sun', t: 'Light one for nobody in particular', f: () => light('Somebody will need it.', 6) },
      { t: 'Stand there a while', f: () => (heal(R.p, R.p.max * 0.3), 0) },
    ].filter(Boolean));
  }
  function light(s, v) {
    mark('lamp');
    G.flags.lamps = (G.flags.lamps | 0) + 1;
    Snd.play('light');
    useXp('breath', v / 2);
    rep('free', 2);
    crewReact('loyal', 3);
    burst(R.p.x, R.p.y - 30, 10, ['#ffd98a', '#fff0c0'], 14, 24, { gl: 1, g: -30, l: 1.4 });
    line('A small light', s, [{ t: 'There' }]);
  }
  const PLAQUE = [
    ['The Founder', 'HERE STANDS THE FIRST AUDITOR, who counted the sea and found it short. The nose has been replaced twice. The second nose is smiling.', 'Somebody has scratched underneath: SHE COUNTED THE STAIRS TOO. ASK HER HOW MANY.'],
    ['A smaller statue', 'IN RECOGNITION OF THE CLERK WHO FILED THE TIDE UNDER "PENDING". It has been pending for forty years.', 'There is a fresh flower on it. There is always a fresh flower. Nobody will say who.'],
  ];
  function plaque(q) {
    const P = PLAQUE[q.x > WORLD.info[isl()].spots.town.x + 50 ? 1 : 0];
    line(P[0], P[1], [{ ic: 'eye', t: 'Look closer', f: () => line(P[0], P[2]) }, { t: 'Move along' }]);
  }
  /** The four drums on Kettledrum's square play something, and wait for you to play it back. */
  function drums() {
    const day = once('drums'),
      T_ = [0.72, 0.9, 1.12, 1.4],
      first = !G.done['drums.won'];
    let seq = [],
      at = 0,
      mode = 'say',
      t = 0,
      i = 0,
      lit = -1,
      litT = 0,
      round = 0,
      over = false;
    const hit = (k, el) => {
        Snd.play('drum');
        Snd.play(['drum', 'block', 'click', 'ting'][k]);
        lit = k;
        litT = 0.26;
        el.querySelectorAll('.drums button').forEach((b, j) => b.classList.toggle('on', j === k));
      },
      grow = () => {
        round++;
        seq = round === 1 ? [0, 0, 0].map(() => rnd.i(0, 3)) : seq.concat(rnd.i(0, 3));
        mode = 'say';
        i = 0;
        t = -0.7;
        at = 0;
      };
    grow();
    UI.talk({
      n: 'The four drums',
      t: 'They play. You answer.',
      cls: 'game',
      html: `<p class="dsay">Listen first.</p><div class="drums">${T_.map((_, k) => `<button data-d="${k}" aria-label="Drum ${k + 1}"></button>`).join('')}</div>`,
      o: [{ t: 'Leave them be', f: () => (over = true) }],
      draw(el) {
        el.querySelectorAll('.drums button').forEach(b => {
          const go = () => {
            if (mode !== 'ask' || over) return;
            const k = +b.dataset.d;
            hit(k, el);
            if (k !== seq[at]) {
              over = true;
              Snd.play('locked');
              UI.hush(() => line('The four drums', `You got as far as ${round > 1 ? seq.length - 1 : 'nowhere'}. A child next to you does the whole thing with a spoon.`, [{ t: 'Again', f: drums }, { t: 'Well done, child' }]));
              return;
            }
            if (++at >= seq.length) {
              if (round >= 4) {
                over = true;
                UI.hush(() => won());
              } else {
                mode = 'wait';
                t = 0;
                el.querySelector('.dsay').textContent = ['', 'Again, with one more.', 'They like you.', 'Last one.'][round];
              }
            }
          };
          b.addEventListener('pointerdown', e => {
            e.preventDefault();
            go();
          });
          b.addEventListener('click', e => !e.detail && go());
        });
      },
      tick(el, dt) {
        if (over) return;
        if (litT > 0 && (litT -= dt) <= 0) el.querySelectorAll('.drums button').forEach(b => b.classList.remove('on'));
        t += dt;
        if (mode === 'wait' && t > 0.9) grow();
        else if (mode === 'say' && t > 0.5) {
          if (i < seq.length) {
            hit(seq[i++], el);
            t = 0;
          } else {
            mode = 'ask';
            el.querySelector('.dsay').textContent = 'Now you.';
          }
        }
      },
      key(a) {
        const k = { left: 0, up: 1, right: 2, down: 3 }[a];
        if (k === undefined || mode !== 'ask') return false;
        const b = $('talk').querySelectorAll('.drums button')[k];
        b.click();
        return true;
      },
    });
    function won() {
      G.done['drums.won'] = 1;
      Snd.play('level');
      if (first) {
        toast('Something under the square unlocks', 'big');
        lootWeapon(lvl() + 6);
        giveCoin(120 + lvl() * 24);
      } else if (!day) giveCoin(40 + lvl() * 10);
      if (!day) {
        DEEDS.add('games');
        mark('drums');
        giveXp(40 + G.lvl * 14);
        rep('free', 3);
      }
      if (!first) line('The four drums', 'All six, in time. People have stopped to listen. Somebody has put down a hat, and somebody else has put money in it.', [{ t: 'Bow' }]);
    }
  }
  /** Toll: the bells on the square want ringing, and only one number is right. */
  function bells(q) {
    const want = Math.floor(hourOf()) % 12 || 12;
    let n = 0;
    const st = stage({
      n: 'The hour bells',
      t: 'Ring the hour. Not one more, not one less.',
      w: 180,
      h: 84,
      verb: 'Ring',
      ic: 'peal',
      o: [
        {
          t: 'That is the hour',
          f: () => {
            if (!n) return;
            const day = once('bells');
            if (n === want) {
              if (!day) {
                mark('bells');
                useXp('breath', 6);
                giveXp(20 + G.lvl * 10);
                giveCoin(20 + lvl() * 6);
                rep('choir', 4);
              }
              line('The hour bells', 'The last note goes out over the water. For a moment the fog leans in, as though somebody behind it had looked up.', [{ t: day ? 'It is the right time' : 'It is the right time (the acolytes leave you something)' }]);
            } else {
              Snd.play('locked');
              line('The hour bells', n < want ? 'You stop early. All over the square people stand with one foot in the air.' : 'One too many. Somewhere, an egg is ruined.', [{ t: 'Sorry' }]);
            }
          },
        },
      ],
      st: { sw: 0, v: 0 },
      press(s) {
        if (s.t - (s.last || -1) < 0.28) return;
        s.last = s.t;
        n++;
        s.v = 7;
        Snd.play('bell');
        q.rung = R.t + 1.4;
      },
      step(s, dt) {
        s.v += -s.sw * 60 * dt;
        s.v *= Math.exp(-2.2 * dt);
        s.sw += s.v * dt;
      },
      draw(g, s) {
        for (let y = 0; y < 84; y++) F(g, mixC(0x4f7f88, 0xa8c8b8, y / 84), 0, y, 180, 1);
        F(g, 0x5a7a74, 20, 4, 140, 8);
        F(g, 0xc9d6c0, 20, 4, 140, 3);
        F(g, 0x8fa8a0, 24, 10, 8, 74);
        F(g, 0x8fa8a0, 148, 10, 8, 74);
        [[60, 0.8], [90, 1.1], [120, 0.7]].forEach(([x, z], i) => {
          g.save();
          g.translate(x, 12);
          g.rotate(s.sw * (i === 1 ? 0.5 : 0.35) * (i % 2 ? 1 : -1));
          g.scale(z, z);
          F(g, 0x4a3a1a, -1, 0, 2, 8);
          shape(g, 0x7a5a20, [-8, 8, 8, 8, 12, 32, 18, 42, -18, 42, -12, 32]);
          shape(g, 0xe0b04a, [-6, 9, 3, 9, 6, 32, 9, 40, -15, 40, -10, 32]);
          F(g, 0xfff0b0, -5, 13, 3, 18);
          oval(g, 0x4a3a1a, 0, 45, 4);
          g.restore();
        });
        word(g, n ? String(n) : '', 90, 74, '#fff6e0', 14);
      },
    });
    return st;
  }
  /** The signpost: which way is everything? */
  function sign() {
    const id = isl(),
      S = WORLD.info[id].spots,
      Rm = S.rooms || {},
      L = [
        ['tavern', 'heart'],
        ['shop', 'bag'],
        ['smith', 'heavy'],
        ['clinic', 'heart'],
        ['tailor', 'opt'],
        ['flag', 'guard'],
        ['hall', 'quest'],
        ['mill', 'use'],
        ['den', 'eye'],
        ['yard', 'ship'],
      ].filter(q => Rm[q[0]]),
      go = (n, p) => () => {
        R.mark = { x: p.x, y: p.y, n };
        toast(`${n[0].toUpperCase() + n.slice(1)}: marked on your map`);
      },
      up = s => s[0].toUpperCase() + s.slice(1),
      way = p => ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'][(Math.round((Math.atan2(p.y - R.p.y, p.x - R.p.x) / TAU) * 8) + 8) % 8];
    UI.talk({
      n: 'The signpost',
      t: `${ISLES[id].n}. Pick a place and it goes on your map.`,
      cls: 'wide pairs',
      s: 'It has been repainted by several people who disagreed.',
      o: L.map(([k, ic]) => ({ ic, t: `${up(k === 'yard' ? 'the boatyard' : ROOMS.nameOf(id, k))}: ${way(Rm[k])}`, f: go(k === 'yard' ? 'the boatyard' : ROOMS.nameOf(id, k), Rm[k]) })).concat(
        S.dock && { ic: 'anchor', t: `The harbour: ${way(S.dock)}`, f: go('the harbour', S.dock) },
        S.cave && { ic: 'door', t: `“Do not go here”: ${way(S.cave)}`, f: go('the cave', S.cave) },
        WILD.LAND[id] && { ic: 'eye', t: `${WILD.LAND[id].n}: ${way(S.look)}`, f: go(mid(WILD.LAND[id].n), S.look) },
        { t: 'Thank you, post' },
      ).filter(Boolean),
    });
  }

  /* ---------- hands in other people's things ---------- */
  const SOCKS = ['Socks. All of them left ones.', 'A letter, folded very small: "Do not come back before spring. Do come back."', 'A wooden duck, and a drawing of the same duck, by the duck, it looks like.', 'Somebody’s teeth. Wooden. Best ones, by the box.', 'A hat in the shape of a smaller hat.', 'Thirty-one identical keys and a note: ONE OF THESE.', 'A child’s map of the island. The tavern is marked HERE BE DADS.', 'Lavender, and a knife. A very tidy person lives here.'];
  function drawer(q) {
    const id = q.id;
    if (!id || G.done[id]) return line('The dresser', 'You have been through this one. It knows.', [{ t: 'Close it' }]);
    const who = R.ents.find(e => e.kind === 'npc' && e.d && !e.leaving),
      beds = R.z.props.some(p => p.bed && p.who),
      r = RNG(strHash(id) ^ G.seed);
    line('A dresser that is not yours', who ? `${who.n.split(' ')[0]} is right there, looking at you.` : beds ? 'Someone is asleep an arm’s length away.' : 'Nobody is home.', [
      {
        ic: 'eye',
        t: 'Have a look anyway',
        f: () => {
          G.done[id] = 1;
          q.open = true;
          Snd.play('door');
          const c = r.i(4, 14) + ISLES[isl()].lvl * 3,
            s = SOCKS[strHash(id) % SOCKS.length];
          if (who) {
            say(who, rnd.pick(['Excuse me?', 'That is my SOCK drawer.', 'Can I help you? No. Can I?', 'Looking for something? Manners, perhaps?']));
            npcMem(who.d.k).rel -= 2;
            rep('free', -3);
          } else if (beds && rnd() < 0.3) {
            for (const p of R.z.props) if (p.bed && p.who) later(0.4, () => toast('Someone turns over in bed. "Is that you, Mother?"'));
          }
          line('In the drawer', s, [
            { ic: 'coin', t: `Take the ${c} coin at the back as well`, f: () => (giveCoin(c / coinMul()), rep('free', -2), crewReact('greed', 2)) },
            { t: 'Fold it all and put it back', f: () => (crewReact('mercy', 2), rep('free', 1)) },
          ]);
        },
      },
      { t: 'Leave it alone' },
    ]);
  }
  /** Granny Thumb's kettle. It has been on for forty years, and the first cup each day teaches you something about breathing. */
  function tea() {
    Snd.play('pour');
    R.p.act = 'drink';
    later(1.4, () => R.p.act === 'drink' && (R.p.act = null));
    later(0.9, () => {
      heal(R.p, R.p.max);
      gainBreath(100);
      burst(R.p.x, R.p.y - 26, 10, ['#e8f4ff', '#cfe8ff'], 10, 26, { gl: 1 });
      if (TRADE.once('tea')) return toast('Still hot. You feel whole again');
      TRADE.mark('tea');
      useXp('breath', 8);
      toast('Forty years in the pot. Your breath goes all the way down, and stays there a while');
    });
  }
  /** Under a floorboard. */
  function stash(q) {
    if (G.done[q.id]) return;
    G.done[q.id] = 1;
    q.open = true;
    q.hidden = 0;
    Snd.play('door');
    burst(q.x, q.y, 6, ['#b58e5a', '#8a6a40'], 10, 60);
    giveCoin(60 + lvl() * 20);
    giveXp(30 + G.lvl * 6);
    if (rnd() < 0.45) lootWeapon(lvl());
    crewReact('secret', 4);
    toast('Somebody’s rainy day, under a floorboard');
  }
  /** Who is awake and looking at the strongroom? */
  const eyes = () => R.ents.filter(e => e.kind === 'npc' && (e.watch || e.office) && e.act !== 'slump');
  /** Caught with a hand in the owner's things: the watch are not sparring. */
  function alarm() {
    const own = G.isl[isl()].own;
    Snd.play('bell');
    shake(3);
    toast('THIEF! The whole room turns round', 'big');
    addBounty(150 + G.lvl * 40, 'theft');
    rep(own === 'player' ? 'free' : own, -12);
    for (const e of R.ents.filter(q => q.kind === 'npc' && (q.watch || q.office))) {
      const f = spawnFoe(e.foeT || 'cutter', e.x, e.y, lvl() + 1, { name: e.n });
      f.look = e.look;
      f.alert = 1;
      if (e.seat) e.seat.who = null;
      e.gone = true;
    }
  }
  function strong(q) {
    const id = isl(),
      own = G.isl[id].own,
      L = eyes(),
      take = () => {
        G.done[q.id] = 1;
        q.open = true;
        Snd.play('chest');
        giveCoin(160 + ISLES[id].lvl * 46);
        lootWeapon(lvl() + 3);
        burst(q.x, q.y - 6, 14, ['#ffe08a', '#f2c14e'], 14, 90, { gl: 1 });
      };
    if (G.done[q.id]) return line('The strongbox', 'Empty, apart from an apologetic spider.', [{ t: 'Close it' }]);
    if (own === 'player') {
      take();
      return toast('Yours, now. All of it');
    }
    line('The strongbox', L.length ? `${FAC[own].n} keep the island’s money in it. ${L.length > 1 ? 'Two people are' : 'Somebody is'} looking straight at you.` : 'Four pins, good brass, and nobody awake to mind.', [
      {
        ic: 'lock',
        t: L.length ? 'Open it anyway' : 'Work the lock',
        f: () => {
          if (L.length) {
            alarm();
            return;
          }
          lock(4, ok => {
            if (ok) {
              take();
              addBounty(200 + G.lvl * 40, 'theft');
              rep(own, -8);
              crewReact('greed', 6);
              toast('Nobody will notice until morning. Nobody will talk about anything else after that', 'big');
            } else if (rnd() < 0.6) alarm();
            else toast('A snore stops. You stop. It starts again. So do you');
          });
        },
      },
      { t: L.length ? 'Come back after dark' : 'Not tonight' },
    ]);
  }
  function cell(q) {
    const id = isl(),
      own = G.isl[id].own,
      L = eyes();
    if (q.open || !q.who) return line('The cell', own === 'player' ? 'You had the door taken off. It is a pantry now.' : 'Nobody in it. There is a drawing of a boat on the wall, quite a good one.', [{ t: 'Move on' }]);
    line('Behind the bars', rnd.pick(['I did not do it. I did a DIFFERENT one.', 'It was a small goat. It was an honest mistake. It had a hat on.', 'They say nine years. For a cheese!', 'Psst. You have a face like somebody who opens things.']), [
      {
        ic: 'lock',
        t: L.length ? 'Break the lock, in front of everybody' : 'Work the lock, quietly',
        f: () => {
          if (L.length) {
            free(q);
            alarm();
          } else lock(3, ok => (ok ? free(q) : rnd() < 0.5 ? alarm() : toast('Nothing gives. Nobody wakes')));
        },
      },
      { t: 'Good luck' },
    ], q.who);
  }
  /** Out of the cell and through the door. */
  function free(q, paid) {
    const look = q.who,
      id = isl();
    G.done['pr.' + id] = 1;
    q.open = true;
    q.who = null;
    Snd.play('locked');
    const e = mkEnt({ kind: 'npc', team: 'neutral', n: 'Somebody who owes you', x: q.x, y: q.y + 14, look, spd: 80, post: 1, step: (s, dt) => {
      if (s.wait > 0) {
        s.wait -= dt;
        return;
      }
      goTo(s, R.z.doorX, R.z.exitY - 2, 84, dt);
      if (hypot(s.x - R.z.doorX, s.y - R.z.exitY) < 12) s.gone = true;
    }, wait: 1.6 });
    R.ents.push(e);
    say(e, 'You did not see me. You never saw me. THANK you.');
    rep('free', 6);
    rep('pirate', 5);
    crewReact('mercy', 6);
    if (!paid) {
      rep('ledger', -4);
      addBounty(200 + G.lvl * 30, 'freeing');
    }
    giveXp(60 + G.lvl * 16);
    G.st.helped++;
    later(1.8, () => line('On the way out', '"I have nothing. But I know this." ' + TRADE.tip(id), [{ t: 'Run' }], look));
  }
  /** The map on the table: who holds what, and who is coming. */
  function war() {
    const T_ = { ledger: [], pirate: [], free: [], choir: [], player: [], rival: [] };
    for (const i of mainIsl) (T_[G.isl[i].own] || (T_[G.isl[i].own] = [])).push(i);
    UI.talk({
      n: 'The table map',
      t: 'Little flags, and a great many pinholes',
      cls: 'wide',
      html: `<table class="file">${Object.keys(T_)
        .filter(f => T_[f].length)
        .map(f => `<tr><th>${esc(f === 'player' ? G.crewName : f === 'rival' ? G.rival.n : FAC[f].n)}</th><td>${T_[f].map(i => `${esc(ISLES[i].n)} <small>${Math.round(G.isl[i].str)}${G.isl[i].raid ? `, ${esc(FAC[G.isl[i].raid.fac].n)} attacking` : ''}</small>`).join('<br>')}</td></tr>`)
        .join('')}</table><p>The number is how well a place could defend itself, out of 100. A weak one changes hands.</p>`,
      o: [{ ic: 'map', t: 'Open the sea chart', f: () => UI.menu('map') }, { t: 'Leave the flags alone' }],
    });
  }

  /* ---------- animals ---------- */
  const PETS = {
    sheep: ['Baa.', 'It leans on you, with its whole weight.'],
    cat: ['Prrrt.', 'It allows this.'],
    hen: ['Bok?', 'It looks at you with one eye, and then, to be fair, with the other.'],
    hound: ['Wuff!', 'Its tail knocks over something expensive.'],
    gull: ['Mine.', 'It takes your sandwich. You did not know that you had a sandwich.'],
  };
  /** Say hello to an animal. Sheep leave you something. */
  function pet(e) {
    const P = PETS[e.pet] || PETS.cat;
    e.petT = R.t + 2.2;
    R.p.act = 'pet';
    R.p.f = e.x > R.p.x ? 1 : -1;
    later(1.5, () => R.p.act === 'pet' && (R.p.act = null));
    Snd.play({ sheep: 'baa', cat: 'meow', hen: 'cluck', gull: 'cry' }[e.pet] || 'beast');
    say(e, P[0]);
    const k = `pet.${isl()}.${e.nth}`;
    if (once(k)) return;
    mark(k);
    DEEDS.add('pets');
    toast(P[1]);
    crewReact('mercy', 1);
    if (e.pet === 'sheep') {
      G.wool = (G.wool | 0) + 1;
      later(1.2, () => toast(`A tuft of wool. You have ${G.wool}${G.wool >= 3 ? '. The Wool Hall could do something with those' : ''}`));
    } else if (e.pet === 'cat') heal(R.p, R.p.max * 0.1);
    else if (e.pet === 'hen' && rnd() < 0.5) {
      later(1, () => {
        heal(R.p, R.p.max * 0.25);
        toast('An egg! You eat it. This is between you and the hen');
      });
    } else if (e.pet === 'hound') {
      R.p.stam = 100;
      e.fond = R.t + 60;
    }
  }

  /* ---------- favours ---------- */
  /** What somebody would like done today, if anything. The same person asks for the same thing all day. */
  function favour(d) {
    const day = dayOf(),
      r = RNG(strHash(d.k + 'fav' + day) ^ G.seed),
      id = d.isl;
    if (!r.chance(0.5) || d.job === 'child' || /barkeep|keeper|merchant|smith|doctor/.test(d.job)) return null;
    const others = mainIsl.filter(i => i !== id && i !== 'toll' && ISLES[i].lvl <= G.lvl + 8),
      to = r.pick(others.length ? others : ['brinehook']),
      j = r.pick(['smith', 'tailor', 'doctor', 'elder', 'fisher']),
      w = npcDef(to, JOBS.indexOf(j)),
      L = [
        { n: `A letter for ${w.n}`, d: `"It is for ${w.n}, the ${j} on ${ISLES[to].n}. It says sorry. It took me eleven years and four pages."`, to, s: [st(`Hand the letter to ${w.n}, ${j} on ${ISLES[to].n}`, 'talk', { m: { k: w.k }, go: to })], m: 1.5, fx: 'free' },
        { n: 'What the camp took', d: `"They took my mother’s ring, at the camp. I do not want them dead. I want them sorry. But I will settle for the ring."`, s: [st('Clear both camps on this island', 'camps', { m: { isl: id } })], m: 1.2, fx: 'free' },
        { n: 'Supper for nine', d: '"I have nine coming and one potato. If you happen to be near some water..."', s: [st('Catch three fish from the pier', 'fish', { n: 3, m: {} })], m: 0.8, fx: 'free' },
      ],
      q = L[r.i(0, L.length - 1)];
    return Object.assign(TRADE.job('Is there anything you need?', q), { ic: 'quest' });
  }

  /* ---------- who does what ---------- */
  const HOST = {
    brinehook: { n: 'The weighmaster', act: 'weigh', look: { outfit: 'long coat', topC: '#2f5f70', hat: 'officer', hatC: '#2f5f70', acc: 'spectacles' } },
    thistledown: { n: 'Aunt Wool', act: 'wool', look: { hair: 'bun', hairC: '#e6e6ea', skirt: 1, outfit: 'wrap', topC: '#b5803a' } },
    tombola: { n: 'The ringmaster', act: 'ring', look: { outfit: 'long coat', topC: '#c0304a', top2: '#f2c14e', hat: 'captain', hatC: '#1f1a28', beard: 'moustache' } },
    lanternfen: { n: 'The lampkeeper', act: 'flame', look: { outfit: 'wrap', topC: '#7a5fa0', hat: 'hood', hatC: '#5a4a7a', skirt: 1 } },
    cinderquay: { n: 'The furnace-master', act: 'temper', look: { build: 1.3, outfit: 'vest', topC: '#8a3a2a', hat: 'goggles', beard: 'full', wpn: { k: 'tool', c: '#8a8698' } } },
    vireglass: { n: 'The keeper of the glass', act: 'reflect', look: { outfit: 'long coat', topC: '#b07ad0', top2: '#fbeee0', hat: 'feather cap', hatC: '#d97aa6', cape: '#fbeee0' } },
    hollowpine: { n: 'The table-warden', act: 'feast', look: { build: 1.25, beard: 'braided', outfit: 'long coat', topC: '#7a2e3a', hat: 'beanie', hatC: '#cfd9e2' } },
    paperwick: { n: 'The registrar', act: 'file', look: { outfit: 'long coat', topC: '#26315a', hat: 'officer', hatC: '#26315a', acc: 'spectacles' } },
    kettledrum: { n: 'The storm-caller', act: 'beat', look: { outfit: 'wrap', topC: '#b5413a', top2: '#f2d9a0', hat: 'bandana', hatC: '#e4a23a', wpn: { k: 'sticks', c: '#f2d9a0', dual: 1 } } },
    toll: { n: 'The night-ringer', act: 'vigil', look: { outfit: 'wrap', topC: '#c9d6c0', hat: 'hood', hatC: '#c9a23c', skirt: 1 } },
  };
  const NOBODY = { n: 'Nobody is watching', look: null };
  /** Do whatever this thing is for. Returns false for a thing that is only furniture. */
  function use(q) {
    const e = R.ents.find(x => x.kind === 'npc' && x.seat && x.seat.host && !x.gone),
      H = e ? { n: e.n, look: e.look } : HOST[isl()] ? { n: HOST[isl()].n, look: null } : NOBODY;
    switch (q.act) {
      case 'door':
        return ROOMS.knock(q);
      case 'yard':
        return TRADE.yard();
      case 'stairs':
        return TRADE.bed();
      case 'bed':
        return TRADE.bed(q.free);
      case 'tea':
        return tea();
      case 'dice':
        return dice();
      case 'drawer':
        return drawer(q);
      case 'stash':
        return stash(q);
      case 'strong':
        return strong(q);
      case 'cell':
        return cell(q);
      case 'war':
        return war();
      case 'mirror':
        return LOOKS.tailor();
      case 'cask':
        return cask(H);
      case 'weigh':
        return weigh(H);
      case 'wool':
        return wool(H);
      case 'ring':
        return ring(H);
      case 'flame':
        return flame(H);
      case 'temper':
        return temper(H);
      case 'reflect':
        return reflect(H);
      case 'feast':
        return feast(H);
      case 'file':
        return file(H);
      case 'beat':
        return beat(H);
      case 'vigil':
        return vigil(H);
      case 'sign':
        return sign(q);
      case 'well':
        return well(q);
      case 'wheel':
        return wheel(q);
      case 'land':
        return land(q);
      case 'shy':
        return shy();
      case 'lamps':
        return lamps();
      case 'plaque':
        return plaque(q);
      case 'drum':
        return drums();
      case 'bells':
        return bells(q);
      case 'school':
        return SCHOOL.use(q);
      case 'dancesign':
        return LAST.sign();
    }
    return false;
  }
  /** What the button says for each of them. */
  const LABEL = {
    climb: 'Climb up',
    stairs: 'Go up to bed',
    bed: 'Lie down',
    tea: 'Pour some tea',
    dice: 'Play dice',
    drawer: 'Look in the drawers',
    stash: 'Lift the loose board',
    strong: 'Try the strongbox',
    cell: 'Look in the cell',
    war: 'Look at the map',
    mirror: 'Look in the mirror',
    cask: 'Try the Slow Barrel',
    weigh: 'Weigh a crate',
    wool: 'Look at the loom',
    ring: 'Step into the ring',
    flame: 'Borrow a flame',
    temper: 'Use the crucible',
    reflect: 'Look in the glass',
    feast: 'Warm your hands',
    file: 'Read your file',
    beat: 'Play the great drum',
    vigil: 'Sit with the bell',
    sign: 'Read the signpost',
    well: 'Drop a coin in',
    wheel: 'Ride the wheel',
    shy: 'Throw at coconuts',
    lamps: 'Stand under the lamps',
    plaque: 'Read the plaque',
    drum: 'Play the drums',
    bells: 'Ring the hour',
  };
  const ICON = { land: 'eye', stairs: 'moon', bed: 'moon', tea: 'heart', dice: 'dice', drawer: 'eye', stash: 'dig', strong: 'lock', cell: 'lock', war: 'map', mirror: 'opt', cask: 'heart', ring: 'fists', temper: 'heavy', reflect: 'eye', file: 'log', beat: 'heavy', drum: 'heavy', vigil: 'breath', sign: 'map', well: 'coin', wheel: 'circle', shy: 'circle', lamps: 'sun', flame: 'sun', plaque: 'eye', bells: 'peal', school: 'eye', yard: 'ship', door: 'door' };
  return { unseen, stage, gauge, lock, hammer, dice, bout, brawl, flee, fish, pet, favour, free, clerk, tea, use, found, land, HOST, LABEL, ICON, FISH, PAYS, beaten, settleQuiet, homeward, drums, gather, onlooker, commentary };
})();
