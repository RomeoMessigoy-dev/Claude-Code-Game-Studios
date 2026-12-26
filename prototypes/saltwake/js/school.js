/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake schools: four ways of fighting that no master in a town square can teach. Each belongs to somebody on an island,
   and each of them has something the matter that is not about fighting. The deeds themselves are in feats.js. */
'use strict';

const SCHOOL = (() => {
  /** Where each is taught, and the other way about; then the teachers themselves, as handed to add(). */
  const HOME = {},
    ISL_OF = {},
    BY = {};
  /**
   * Take on a teacher of the style k: isl where they live; n, d, r, steps their story, told in steps like any other (the event is
   * always `school`, with k whose and s which part); hint what a master says of them, rumour what a tavern does, shun what the
   * nearest hideout does; sow(z, isl) makes room for them, cast(spot) puts them there, talk(e) speaks for them, wants(e) says
   * who is next; tips; and prop (one or several), label(q), use(q) for what of theirs can be looked at. A step is
   * [name, what to do, how often, where if not at the school].
   */
  function add(k, o) {
    HOME[k] = o.isl;
    ISL_OF[o.isl] = k;
    BY[k] = o;
    TALK_[k] = o.talk;
    QUESTS[qid(k)] = { n: o.n, k: 'art', sty: k, isl: o.isl, d: o.d, r: o.r, s: o.steps.map(([s, t, n, at]) => st(t, 'school', { n: n || 1, m: { k, s }, go: o.isl, spot: at || 'school' })) };
  }
  const TALK_ = {};
  const qid = k => 's_' + k;
  /** How far along: 'new' before anybody has spoken to them, then the name of the step, then 'done'. */
  const stage = k => {
    const q = G.quests[qid(k)];
    return !q ? 'new' : q.done || !QUESTS[qid(k)].s[q.s] ? 'done' : QUESTS[qid(k)].s[q.s].m.s;
  };
  const count = k => (G.quests[qid(k)] || { c: 0 }).c;
  const tell = (k, s) => quest('school', { k, s });
  /** Take the story up, wherever it stands, and be found by the arrow. */
  function follow(k) {
    if (!G.quests[qid(k)]) startQuest(qid(k));
    else if (stage(k) !== 'done') G.track = qid(k);
    UI.hud(1);
  }
  function meet(k) {
    follow(k);
    if (stage(k) === 'met') tell(k, 'met');
  }
  const spot = k => WORLD.info[HOME[k]].spots.school;
  /** Is the captain where somebody teaches? Nothing comes out of the bushes there. */
  const here = (r = 240) => {
    const k = R.z === WORLD && ISL_OF[R.isl],
      s = k && spot(k);
    return !!s && dist(s, R.p) < r;
  };
  /** What the people from the nearest hideout think of the neighbours. */
  const shun = () => rnd.pick((BY[ISL_OF[R.isl]] || {}).shun || ['Leave it.']);

  /* ---------- saying things ---------- */
  /** A conversation that runs from line to line: [who, what they say, ...answers]. Every answer leads on, and `done` is told the last one. */
  function chat(L, done) {
    let i = 0;
    const next = j => {
      if (i >= L.length) return done && done(j);
      const [e, s, ...r] = L[i++];
      UI.talk({ n: e.n, t: e.t2, look: e.look, s, o: (r.length ? r : ['Go on']).map((t, j) => ({ t, f: () => next(j) })) });
    };
    next(0);
  }

  /* ---------- the weapon that goes with it ---------- */
  /** Hand over the first one, if there is none in the bag yet. */
  function hand(k, then) {
    const id = STYLE[k].first;
    if (G.weps.some(w => WEAPONS[w.id].k === k)) {
      arm(k);
      return then && then();
    }
    G.weps.push({ id, up: 0 });
    arm(k);
    const W = WEAPONS[id];
    Snd.play('sheath');
    UI.talk({ n: W.n, t: 'New weapon', s: `${W.d} ${STYLE[k].blurb}`, html: `<p>${esc(W.d)}</p><p><b>${esc(STYLE[k].blurb)}</b></p>`, o: [{ t: 'Take it', f: then }] });
  }
  /** Put a weapon of this kind in the captain's hand: the best in the bag, beside the one they had. */
  function arm(k) {
    if (WEAPONS[curWep() ? G.weps[G.eq[G.cur]].id : 'cutlass'].k !== k) {
      const o = G.eq.findIndex(i => i !== null && G.weps[i] && WEAPONS[G.weps[i].id].k === k);
      if (o >= 0) G.cur = o;
      else {
        let b = -1;
        G.weps.forEach((w, i) => {
          if (WEAPONS[w.id].k === k && (b < 0 || WEAPONS[w.id].gr * 20 + w.up > WEAPONS[G.weps[b].id].gr * 20 + G.weps[b].up)) b = i;
        });
        if (b < 0) return false;
        G.cur = 1 - G.cur;
        G.eq[G.cur] = b;
      }
    }
    derive();
    PAD.sync();
    UI.hud(1);
    return true;
  }
  /** Practice that counts for more: raise a style to a mastery, one step at a time, with everything that comes with it. */
  function raise(k, to) {
    while ((G.mast[k] | 0) < to) useXp(k, 30 + (G.mast[k] | 0) * 26 - (G.mx[k] || 0) + 0.01);
  }

  /* ---------- people ---------- */
  /** Somebody of a school: stands where they are put, and walks to `go` when they are given one. */
  function person(k, w, x, y, o) {
    const e = mkEnt(Object.assign({ kind: 'npc', team: 'neutral', post: 1, brave: 1, school: k, who: w.id, n: w.n, t2: w.t2, look: w.look, x, y, hx: x, hy: y, spd: 60, main: !(o && o.on), on: () => TALK_[k](e), f: 1 }, o));
    const own = e.step;
    e.step = (e, dt) => {
      if (dt <= 0) return;
      if (e.go) {
        e.act = null;
        e.th = undefined;
        if (hypot(e.go.x - e.x, e.go.y - e.y) < 4 || (e.goT = (e.goT || 0) + dt) > 6) {
          e.x = e.go.x;
          e.y = e.go.y;
          e.goT = 0;
          const f = e.go.f;
          e.go = null;
          if (f) f(e);
        } else walkTo(e, e.go.x, e.go.y, 62, dt);
      } else if (own) own(e, dt);
    };
    R.ents.push(e);
    return e;
  }
  const cast = who => R.ents.find(e => e.who === who && !e.gone);
  /** Everybody of a school back where the story has them. */
  function restage(k) {
    R.ents = R.ents.filter(e => !e.school);
    if (R.isl === HOME[k] && R.z === WORLD) BY[k].cast(spot(k));
  }
  /** Filled in when somebody comes ashore. */
  function populate(id) {
    const k = ISL_OF[id],
      s = k && R.z === WORLD && spot(k);
    if (!s) return;
    // whoever only stands about in that town stands about somewhere else
    for (const e of R.ents)
      if ((e.kind === 'npc' || e.guard) && !e.d && !e.post && !e.pet && hypot(e.x - s.bx, e.y - s.by) < 95) {
        const a = Math.atan2(e.y - s.by, e.x - s.bx),
          q = freeSpot(WORLD, s.bx + Math.cos(a) * 110, s.by + Math.sin(a) * 110);
        e.x = e.hx = q.x;
        e.y = e.hy = q.y;
      }
    BY[k].cast(s);
  }
  /** Take what is in the way off the square for a match (the practice dummy, mostly), and put it back. */
  let away = [];
  function clearFor(at, r = 170, what = /^dummy$/) {
    putBack();
    if (R.z === WORLD)
      propsIn(R.z, at.x - r, at.y - r * 0.75, at.x + r, at.y + r * 0.75, q => {
        if (!what.test(q.k) || q.gone) return;
        q.gone = true;
        away.push(q);
      });
  }
  function putBack() {
    for (const q of away) q.gone = false;
    away = [];
  }
  /** A fight for the sake of it, with the people of a school. `L` who takes part, `o` what follows. */
  function spar(k, n, L, o) {
    if (R.brawl || R.trial || R.feat || R.raid) return;
    const home = { x: R.p.x, y: R.p.y };
    clearFor(home);
    arm(k);
    R.ents = R.ents.filter(c => c.kind !== 'crew');
    const back = () => {
      putBack();
      restage(k);
      placeCrew();
      R.p.peace = false;
      R.p.hp = Math.max(R.p.hp, R.p.max * 0.6);
    };
    PLAY.bout({
      n,
      rounds: [L],
      dmg: o.dmg || 1,
      xp: 20,
      home,
      wake: o.wake,
      quit() {
        for (const q of L) if (q.foe) q.foe.gone = true;
        back();
      },
      win() {
        R.p.peace = true; // nobody wanders in on the end of it
        later(1.4, () =>
          runCine(function* () {
            UI.fade(1);
            yield 0.6;
            for (const q of L) if (q.foe) q.foe.gone = true;
            PLAY.homeward(home);
            back();
            if (o.set) o.set();
            yield 0.2;
            UI.fade(0);
            yield 0.5;
            later(0.05, o.win);
          }),
        );
      },
      lose() {
        for (const q of L) if (q.foe) q.foe.gone = true;
        back();
        if (o.lose) later(0.6, o.lose);
      },
    });
  }

  /** Is this a bad moment? Says so, and why. */
  function busy(e) {
    const s = R.raid ? 'Not while they are at the doors. Come back when it is quiet.' : R.ents.some(q => q.kind === 'foe' && q.alert && !q.peace && !q.dead && dist(q, R.p) < 210) ? 'You have brought company. See to them first.' : '';
    if (s) say(e, s, 3);
    return !!s;
  }

  /* ---------- finding them ---------- */
  const unmet = () => Object.keys(HOME).filter(k => stage(k) === 'new' || stage(k) === 'met');
  /** What is said in taverns about people nobody has introduced you to yet. */
  const rumours = () => unmet().map(k => BY[k].rumour);
  /** Asking a master who teaches what they do not. */
  function others(e) {
    const L = unmet();
    UI.talk({
      n: e.n,
      t: 'Master-at-arms',
      look: e.look,
      s: L.length ? 'I teach what fits in one pair of hands and one square of stone. There are people who do it differently.' : 'You have met everybody I would have sent you to. Now they send people to ME, and ask if I know you.',
      o: [
        ...L.map(k => ({
          ic: k,
          t: STYLE[k].n,
          f: () => UI.talk({ n: e.n, t: 'Master-at-arms', look: e.look, s: BY[k].hint, o: [{ t: stage(k) === 'new' ? 'I will find them' : 'I am looking for them', f: () => follow(k) }, { t: 'Who else?', f: () => others(e) }, { t: 'Another day' }] }),
        })),
        { t: L.length ? 'Another day' : 'I will try to live up to it' },
      ],
    });
  }

  /* ---------- making room for them ---------- */
  /** Things that grow or lie about, and can be cleared away; everything else on an island was put there on purpose. */
  const LOOSE = { tree: 1, brush: 1, rock: 1, bones: 1 };
  const put = (z, isl, k, x, y, o) => {
    const H = THING[k];
    return addProp(z, Object.assign({ k, x, y, isl, r: H.r === undefined ? (H.hw ? 1 : 0) : H.r, hw: H.hw, dep: H.dep, light: H.light, lz: H.lz, act: H.act, flat: H.flat }, o));
  };
  /** Every tile that can be walked to from a town square. */
  function walkable(z, I) {
    const seen = new Set(),
      t0 = (I.spots.town.y >> 4) * z.w + (I.spots.town.x >> 4),
      far = (I.r >> 4) + 8,
      cx = I.cx >> 4,
      cy = I.cy >> 4;
    // the square itself has a fountain on it: start from the ground round it
    const todo = [];
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) todo.push(t0 + j * z.w + i);
    while (todo.length) {
      const k = todo.pop();
      if (seen.has(k) || BLOCK[z.t[k]] || z.t[k] === T.DEEP) continue;
      const x = k % z.w,
        y = (k / z.w) | 0;
      if (Math.abs(x - cx) > far || Math.abs(y - cy) > far) continue;
      seen.add(k);
      todo.push(k + 1, k - 1, k + z.w, k - z.w);
    }
    return seen;
  }
  const TOWN = new Set([T.PATH, T.DOCK, T.FLOOR, T.PLAZA, T.BLD, T.FIELD, T.TILE, T.STEP]);
  /**
   * An open round of ground, rx by ry tiles, near a town but not in it, that can be walked to and has nothing on it that matters.
   * Worked out from the finished map, so it is the same place every time a voyage is loaded. Returns the tile in its middle.
   */
  function clearing(z, id, rx, ry, south) {
    // on a crowded island one has to be content with a little less each time: closer to a camp, further out, more of it in the sea
    for (const ease of [1, 0.8, 0.6, 0.4, 0.2]) {
      const q = roomFor(z, id, rx, ry, ease > 0.5 ? south : 0, ease);
      if (q) return q;
    }
    return null;
  }
  function roomFor(z, id, rx, ry, south, ease) {
    const I = z.info[id],
      S = I.spots,
      num = ISL.indexOf(id) + 1,
      tx = S.town.x >> 4,
      ty = S.town.y >> 4,
      on = walkable(z, I),
      keep = z.props.filter(p => p.isl === id && (p.act || !LOOSE[p.k])).map(p => [p.x / 16, p.y / 16, p.k === 'bld' ? p.w / 2 + 1 : 0.6, p.k === 'bld' ? 3 : 0.6]);
    for (const [q, r] of [[S.arena, 9], [S.cave, 6], [S.hide, 7], [S.look, 8], [S.verse, 2], ...I.camps.map(c => [c, 10]), ...I.digs.map(c => [c, 1])]) if (q && (r > 1 || ease === 1)) keep.push([q.x / 16, q.y / 16, r * ease, r * ease]);
    let best = null,
      bd = 1e9;
    for (let d = 14; d <= 34 + (1 - ease) * 30; d += 1.5)
      for (let a = 0; a < 48; a++) {
        const x = Math.round(tx + Math.cos((a / 48) * TAU) * d),
          y = Math.round(ty + Math.sin((a / 48) * TAU) * d * 0.95);
        // the cheap questions first
        if (keep.some(q => ((q[0] - x) / (rx + 1 + q[2])) ** 2 + ((q[1] - y) / (ry + 1 + q[3])) ** 2 < 1)) continue;
        // nothing tall in front, or it could not be seen
        if (south && keep.some(q => q[1] > y && q[1] < y + ry + south && Math.abs(q[0] - x) < rx + q[2])) continue;
        let c = (d - 14) * 1.6,
          touch = 0;
        for (let j = -ry - 1; j <= ry + 1 && c < bd; j++)
          for (let i = -rx - 1; i <= rx + 1; i++) {
            if ((i / (rx + 1)) ** 2 + (j / (ry + 1)) ** 2 > 1.08) continue;
            const k = (y + j) * z.w + x + i,
              t = z.t[k];
            if (TOWN.has(t) || (z.is[k] && z.is[k] !== num)) c = 1e9;
            else c += t === T.DEEP ? 5 : t === T.SHAL ? 1.2 : BLOCK[t] ? 0.7 : 0;
            if (on.has(k)) touch++;
          }
        if (touch < rx * ry * ease || c >= bd) continue;
        bd = c;
        best = { x, y };
      }
    return best;
  }
  /** Lay it open: sand or whatever is asked for, with an uneven edge, and nothing growing on it or in front of it. */
  function lay(z, id, q, rx, ry, tile, south = 0) {
    const num = ISL.indexOf(id) + 1;
    for (let j = -ry - 2; j <= ry + 2; j++)
      for (let i = -rx - 2; i <= rx + 2; i++) {
        const k = (q.y + j) * z.w + q.x + i,
          d = Math.sqrt((i / rx) ** 2 + (j / ry) ** 2) + (hash2(q.x + i, q.y + j) - 0.5) * 0.16;
        if (d < 1) {
          if (!TOWN.has(z.t[k])) z.t[k] = tile;
          z.is[k] = num;
        } else if (d < 1.3 && z.t[k] === T.DEEP) {
          z.t[k] = T.SHAL;
          z.is[k] = z.is[k] || num;
        }
      }
    const X = q.x * 16 + 8,
      Y = q.y * 16 + 8;
    propsIn(z, X - rx * 16 - 16, Y - ry * 16 - 16, X + rx * 16 + 16, Y + (ry + south) * 16 + 16, p => {
      if (!LOOSE[p.k] || p.act) return;
      const a = (p.x - X) / (rx * 16),
        b = (p.y - Y) / (ry * 16);
      if (a * a + b * b < 1.04 || (p.y > Y && p.k === 'tree' && Math.abs(p.x - X) < rx * 14)) p.gone = true;
    });
    z.sol.clear();
    z.nav = null;
    return { x: X, y: Y };
  }
  /** Called once, when all the islands are up. Uses no luck that they use, so nothing else on any map has moved. */
  function sow(z) {
    for (const k in HOME) BY[k].sow(z, HOME[k]);
  }

  /* ---------- scenes with several people in them ---------- */
  /** Everybody at once: runs parts of a scene side by side until the last of them is done. */
  function* together(L) {
    for (let on = 1; on; ) {
      on = 0;
      for (const g of L) if (!g.next().done) on = 1;
      if (on) yield FR;
    }
  }
  /** Somebody goes along a way, [x, y] by [x, y], after waiting a while. */
  function* along(e, way, sp, wait = 0) {
    for (let t = 0; t < wait && !(R.cine && R.cine.skip); t += FR) yield FR;
    for (const [x, y] of way) yield* walkIn(e, x, y, sp);
  }

  /* ==================================================== the Near Misses ==================================================== */
  const KNIFE = { k: 'blade', c: '#e3eaf3', l: 10.5, cv: 0.2, h: '#8a3b4a', g: '#e9b44a' };
  const GILL = { id: 'gill', n: 'Gill Gannet', t2: 'She throws from the left', look: OF({ skin: '#e0b088', hair: 'bun', hairC: '#a8583a', outfit: 'vest', topC: '#c0304a', top2: '#f3ead6', pants: '#2b2740', boots: '#3a2a22', face: 'fierce', acc: 'earring', build: 0.95, sash: '#e9b44a', wpn: KNIFE }) },
    FINN = { id: 'finn', n: 'Finn Gannet', t2: 'He throws from the right', look: OF({ skin: '#e0b088', hair: 'swept', hairC: '#a8583a', beard: 'moustache', outfit: 'vest', topC: '#2f8f9a', top2: '#f3ead6', pants: '#2b2740', boots: '#3a2a22', face: 'calm', scale: 1.04, sash: '#e9b44a', wpn: KNIFE }) };
  function gannets(s) {
    const gone = stage('twin') === 'done' || stage('twin') === 'spar',
      a = person('twin', GILL, s.bx - (gone ? 24 : 46), s.by + (gone ? 66 : 60), { f: gone ? 1 : -1, act: 'knToss' }),
      b = person('twin', FINN, s.bx + (gone ? 20 : 46), s.by + (gone ? 68 : 60), { f: gone ? -1 : 1, act: 'knWhet', holdW: 1 });
    a.step = tossing(a, a.step);
  }
  /** A knife thrown up and caught, again and again, by somebody thinking about something else. */
  function tossing(e, step) {
    const air = mkThing({
      what: 'toss', x: e.x, y: e.y + 1, rad: 0, ours: false, hp: 1e9, inv: 1e9,
      draw(g, X, Y, q) {
        const u = phase();
        if (e.act !== 'knToss' || u < 0.2 || u > 0.8) return;
        const H = handAt(e),
          v = (u - 0.2) / 0.6;
        FEAT.knife(g, X + (e.x - q.x) + H[0], Y - 1 + (e.y + 1 - q.y) + H[1] - Math.sin(v * Math.PI) * 24, -Math.PI / 2 + v * TAU * 2, 0.75);
      },
      step(q) {
        if (e.gone || !R.ents.includes(e)) return (q.gone = true);
        q.x = e.x;
        q.y = e.y + 1;
      },
    });
    const phase = () => (e.an && e.an.t0 ? (((R.t - e.an.t0) / ANIM.knToss.d + e.an.sway) % 1 + 1) % 1 : 0);
    return (e, dt) => {
      if (dt > 0 && !R.feat && e.act === 'knToss') {
        const u = phase();
        e.holdW = 1;
        e.bareW = u > 0.2 && u < 0.8 ? 1 : 0;
      }
      step(e, dt);
      return air;
    };
  }

  add('twin', {
    isl: 'tombola',
    n: 'The Near Misses',
    d: 'Two knife throwers on Tombola share an act, a board and a mother, and have not spoken to each other since spring.',
    r: { xp: 340, coin: 160 },
    steps: [['met', 'Find the knife throwers of Tombola'], ['word', 'Carry a few words between two people who are not speaking', 3], ['feat', 'Stand at the knife board'], ['spar', 'Face the Gannets, a knife in each hand']],
    hint: 'Two knives? Go and see the Gannets, on Tombola. Go and see BOTH of them. That is the difficult part.',
    rumour: 'There is a knife board on Tombola with nobody standing at it. They still throw. You can hear it from the pier.',
    shun: ['Not the KNIFE people.', 'Leave it. That board is over there.', 'I am not going near those two.'],
    tips: [
      ['Keep your hands going. A pair gets quicker for as long as nobody stops you, and slow again the moment they do.', 'Two knives, one breath. We never managed it either.'],
      ['You cannot hold a door with knives. Do not try to block it. Step past it and be behind it.', 'She means dodge. She has always had trouble with short words.'],
      ['Light, light, then heavy, and you go in like a bird after a fish. One more light first, and both of them go out and come back.', 'They always come back. We have checked.'],
    ],
    sow(z, id) {
      const q = clearing(z, id, 8, 6, 4);
      if (!q) return;
      const c = lay(z, id, q, 8, 6, T.SAND, 4),
        by = c.y - 40;
      put(z, id, 'knifeboard', c.x, by, { act: 'school' });
      z.info[id].spots.school = { x: c.x, y: by + 34, bx: c.x, by };
    },
    cast: gannets,
    wants(e) {
      const s = stage('twin');
      if (s === 'word') return e.who === (!G.done['s_twin.m'] ? 'gill' : count('twin') === 1 ? 'gill' : 'finn');
      return s === 'spar' || s === 'feat' || e.who === 'gill';
    },
    prop: 'knifeboard',
    label: () => (stage('twin') === 'feat' ? 'Stand at the board' : 'Look at the board'),
    use() {
      if (stage('twin') === 'feat') return stand();
      const done = stage('twin') === 'done';
      return UI.talk({
        n: 'The knife board',
        s: done
          ? 'The outline is fresh again, and there is a second one started inside it, about your size. There is not a mark in either.'
          : 'Somebody has painted a white outline on it, hands on hips. It has been painted over again, and again over that, until the line stands out as thick as a thumb. All round it the wood is cut to splinters. There is not one mark inside.',
        o: [done && { ic: 'twin', t: 'Stand at the board', f: () => stand(1) }, { t: 'Step back' }].filter(Boolean),
      });
    },
    talk(e) {
      const s = stage('twin'),
        g = GILL,
        f = FINN,
        G_ = cast('gill'),
        F_ = cast('finn'),
        gill = e === G_,
        n = count('twin');
      if (e.go) return;
      if (s === 'new' || s === 'met') {
        if (!gill)
          return chat(
            [
              [f, 'Is she looking? Do not look round to see if she is looking.', 'She is looking'],
              [f, 'Then I am having a wonderful time. We are the Near Misses. WERE. She throws, I throw, and in the middle somebody does not die.', 'And now?'],
              [f, 'Now you had better ask her. She has had all the words this year.', 'I will ask her'],
            ],
            () => {
              meet('twin');
              say(G_, 'I can HEAR him, you know.', 3);
            },
          );
        return chat(
          [
            [g, 'Do not stand there. That is where people stand.', 'What is this place?'],
            [g, 'It is half an act. The Near Misses. Somebody stands at the board, and we miss them. Near.', 'Half an act?'],
            [g, 'The other half is over there, being wrong. We have not spoken since spring, and since spring we have been getting worse at it.', 'At throwing?'],
            [g, 'At MISSING. Anybody can hit a person. Go and tell him the second knife was LATE. He will know which second knife.', 'I will tell him', 'He is right there'],
          ],
          j => {
            meet('twin');
            G.done['s_twin.m'] = 1;
            say(j ? G_ : F_, j ? 'I can see where he is.' : 'I can HEAR her, you know.', 3);
          },
        );
      }
      if (s === 'word') {
        const said = G.done['s_twin.m'];
        // the words go to him, back to her, and to him again
        if (gill && !said)
          return chat([[g, 'He sent you? Then tell him the second knife was LATE. He will know which second knife.', 'I will tell him']], () => {
            G.done['s_twin.m'] = 1;
            say(F_, 'I can HEAR her, you know.', 3);
          });
        if (gill && n === 1)
          return chat(
            [
              [g, 'Well? What does he say?', 'He was ready in April, with his arm up'],
              [g, '...He was. I heard him breathe in. He always breathes in. Ask him who was standing at the board, in April.', 'I will ask him'],
            ],
            () => {
              tell('twin', 'word');
              say(F_, '...', 2);
            },
          );
        if (!gill && said && n === 0)
          return chat(
            [
              [f, 'Did SHE send you?', 'She says the second knife was late'],
              [f, 'LATE! I was ready in APRIL. I was standing here in April with my arm up, and it was her that never threw. Tell her that.', 'I will tell her'],
            ],
            () => {
              tell('twin', 'word');
              say(G_, 'I heard that.', 2.4);
            },
          );
        if (!gill && n === 2)
          return chat(
            [
              [f, 'What does she want now?', 'She asks who was at the board in April'],
              [f, 'Nobody. That was the first night there was nobody. The drum was going, and there was only the paint.', 'Whose outline is it?'],
              [f, 'Our mother’s. Thirty years she stood there with her hands on her hips. Twice a night, three times on feast days. She never so much as blinked at us.', 'What happened to her?'],
              [f, 'She died in her bed, at eighty-one. Which is still the best notice this act ever had.'],
            ],
            () => {
              // and here somebody walks over who has not walked over since April
              G_.go = {
                x: F_.x - 26,
                y: F_.y + 2,
                f: () =>
                  chat(
                    [
                      [g, 'I could not bear it that the drum kept going.', 'Somebody could stand there again'],
                      [f, 'Nobody will. There is a perfectly good outline and nobody will get into it.', 'I will'],
                      [g, 'You do not know what you are offering. What can you do?', 'I can stand still', 'I can hit what you throw'],
                      [f, 'BOTH. That is a new act. Here, take mine. I would sooner you had it than give it to HER.', 'Take his knife'],
                      [g, 'And mine. I am not having his up there by itself.', 'Take hers'],
                    ],
                    () =>
                      hand('twin', () => {
                        tell('twin', 'word');
                        say(G_, 'When you are ready, put your back to the board.', 4);
                        G_.f = 1;
                      }),
                  ),
              };
            },
          );
        return void say(e, gill ? 'He is over there. You cannot miss him. I can.' : 'She is over THERE. Being right, I expect.', 2.8);
      }
      if (s === 'feat')
        return UI.talk({
          n: e.n, t: e.t2, look: e.look,
          s: gill ? 'Back to the board, hands loose. Some of them are going to miss you. Do not help.' : 'And some of them are not. Those you hit.',
          o: [{ ic: 'twin', t: 'Stand at the board', f: () => stand() }, { t: 'Not yet' }],
        });
      if (s === 'spar')
        return chat([[gill ? g : f, gill ? 'We only ever had one each. You have two hands. We should like to see that from the front.' : 'Both of us, at once. It is the only way we do anything.', 'Both at once, then', 'Let me catch my breath']], j => !j && both());
      // afterwards: the act is open again, and so are they
      const best = G.flags.knives | 0;
      UI.talk({
        n: e.n, t: e.t2, look: e.look,
        s: rnd.pick(
          gill
            ? ['Eight o’clock, every night. The harbour master stands for us now. He thinks it is a portrait.', 'He still drags. I have stopped minding what he drags.', 'We painted her outline again last week. Both of us. It has four arms now.']
            : ['She counts out loud, you know. She does not know she does.', 'Mother would have liked you. She liked anybody who held still.', 'We argue in the evenings now, instead of all day. It leaves the afternoons free.'],
        ),
        o: [
          { ic: 'twin', t: best ? `Stand at the board (best: ${best})` : 'Stand at the board', f: () => stand(1) },
          { ic: 'fists', t: 'Spar with both of you', f: () => both(1) },
          { ic: 'eye', t: 'Any advice?', f: () => advice(e, 'twin') },
          ...LAST.offer(e, 'twin'),
          { t: 'Goodbye' },
        ],
      });
    },
  });
  /** What a teacher has to say about it, once you have been through it; and what the other one, `who`, has to add. */
  let tipN = 0;
  function advice(e, k, who) {
    const L = BY[k].tips[tipN++ % BY[k].tips.length],
      o = R.ents.find(q => q.school === k && q !== e && !q.gone && (!who || q.who === who));
    chat(o ? [[e, L[0]], [o, L[1], 'I will remember that']] : [[e, L[0] + ' ' + L[1], 'I will remember that']]);
  }
  /** Take your place at the board: the first time for the story, and after that for as long as the buttons last. */
  function stand(again) {
    const a = cast('gill'),
      b = cast('finn'),
      s = spot('twin'),
      p = R.p;
    if (!a || !b || busy(a) || !arm('twin')) return;
    [a, b].forEach((e, i) => {
      e.mk = { x: s.bx + (i ? 40 : -40), y: s.by + 80 };
      e.go = Object.assign({}, e.mk);
      e.goT = 0;
      e.bareW = 0;
      e.holdW = 0;
    });
    runCine(
      function* () {
        UI.bars(true);
        R.ents = R.ents.filter(c => c.kind !== 'crew');
        R.focus = { x: s.bx, y: s.by + 29, art: 1 };
        // round the board, not through it
        if (p.y < s.by + 8 && Math.abs(p.x - s.bx) < 34) yield* walkIn(p, s.bx + (p.x < s.bx ? -36 : 36), s.by + 10, 110);
        yield* walkIn(p, s.bx, s.by + 6, 96);
        p.th = Math.PI / 2;
        for (let i = 0; i < 16; i++) later(i * 0.055, () => Snd.noise(0.05, 700 + i * 30, 0.1 + i * 0.012, 0.9, 'bandpass', 300));
        yield 1;
        FEAT.begin('knives', {
          x: s.bx, by: s.by, who: [a, b], again,
          win(S) {
            again ? encore(S) : counted(S);
          },
          lose() {
            restage('twin');
            say(cast('gill'), again ? 'Mind the step.' : 'It will still be here. So shall we.', 3);
          },
        });
      },
      { can: 1 },
    );
  }
  /** The first time it has worked since April. */
  function counted(S) {
    const a = cast('gill'),
      b = cast('finn'),
      s = spot('twin');
    a.go = { x: s.bx - 24, y: s.by + 62 };
    b.go = {
      x: s.bx + 22, y: s.by + 64,
      f: () =>
        chat(
          [
            [FINN, 'You counted us in.'],
            [GILL, 'YOU counted. I heard you.'],
            [FINN, 'I never. I was listening to them breathe.'],
            [GILL, '...So was I.'],
            [FINN, 'Nobody has breathed at that board since April.', 'What happens now?'],
            [GILL, 'Now you know what it is like from the front. We only ever had one each, and you have two hands. We should like to see that.', 'Both of you at once?', 'Let me catch my breath'],
          ],
          j => {
            tell('twin', 'feat');
            restage('twin');
            if (!j) both();
          },
        ),
    };
    a.f = 1;
    b.f = -1;
    if (S.clean) G.flags.knives = Math.max(G.flags.knives | 0, S.got);
  }
  function encore(S) {
    const best = G.flags.knives | 0,
      day = 's_twin@' + dayOf();
    restage('twin');
    if (S.got > best) {
      G.flags.knives = S.got;
      toast(`${S.got} knives met, and that is a new best`, 'big');
      Snd.play('level');
    } else toast(`${S.got} knives met. The best is ${best}`);
    useXp('twin', Math.min(30, S.got));
    if (!G.done[day]) {
      G.done[day] = 1;
      giveCoin(S.got * (6 + G.lvl));
      say(cast('finn'), 'Your share of the hat.', 3);
    } else say(cast('gill'), rnd.pick(['Not a mark on you. Shame about the coat.', 'We nearly missed.']), 3);
  }
  function both(again) {
    const a = cast('gill'),
      b = cast('finn');
    if (!a || !b || busy(a)) return;
    const L = [
      { e: a, n: GILL.n, look: GILL.look, type: 'gannet', k: 2.5, say: 'On three.', sit: 'That was MY side he came in on.' },
      { e: b, n: FINN.n, look: FINN.look, type: 'gannet', k: 2.5, say: 'Whose three?', sit: 'I breathed in. I always breathe in.' },
    ];
    spar(
      'twin',
      'Gill and Finn Gannet',
      L,
      {
        wake: 'You come round with your collar pinned to the board, very neatly, on both sides.',
        lose: () => say(cast('gill'), 'You were doing well up to the end of it.', 3.2),
        win() {
          if (again) {
            say(cast('finn'), rnd.pick(['I had you! For a moment I had you.', 'That was my GOOD waistcoat.']), 3);
            return;
          }
          chat(
            [
              [FINN, 'Did you see her come in on my count?'],
              [GILL, 'It was MY count.'],
              [GILL, 'Keep them, the pair. If they came back to us we should only have to decide who gets which.', 'And the act?'],
              [FINN, 'Eight o’clock, every night. We have asked the harbour master to stand for us. He thinks it is a portrait.', 'I would pay to see that'],
            ],
            () => {
              raise('twin', 2);
              tell('twin', 'spar');
              restage('twin');
            },
          );
        },
      },
    );
    if (L[0].foe && L[1].foe) duet(L[0].foe, L[1].foe);
  }
  /** Every so often they step out to either side of the captain and throw together, on a count. */
  function duet(a, b) {
    const up = e => !e.dead && !e.gone && e.kind === 'foe' && !e.peace,
      free = e => e.st === 'idle' && e.z <= 0;
    let t = 4.2,
      part_ = 0,
      side = 1,
      n = 0;
    a.step = (e, dt) => {
      const p = R.p;
      if (dt <= 0 || R.cine || !R.brawl) return;
      if (!up(a) || !up(b)) {
        if (part_) a.teach = b.teach = part_ = 0;
        return;
      }
      t -= dt;
      if (part_ === 0) {
        if (t > 0 || !free(a) || !free(b)) return;
        part_ = 1;
        t = 2.4;
        a.teach = b.teach = 1;
        side = a.x < b.x ? -1 : 1;
        say(a, ['On three.', 'And one.', 'Mother’s three.'][n % 3], 1.8);
      } else if (part_ === 1) {
        let off = 0;
        for (const [e, s] of [[a, side], [b, -side]]) {
          const x = p.x + s * 88;
          e.f = p.x > e.x ? 1 : -1;
          if (hypot(x - e.x, p.y - e.y) > 9 && free(e)) {
            off++;
            e.lockF = 1;
            walkTo(e, x, p.y, 118, dt);
            e.lockF = 0;
          }
        }
        if (!off || t <= 0) {
          part_ = 2;
          t = 0.42;
          say(b, ['YOUR three or mine?', 'Two...', 'Hers. Fine.'][n++ % 3], 1.6);
        }
      } else if (part_ === 2 && t <= 0) {
        const K = foeMv(a, 'knife');
        if (free(a)) startMove(a, K, p);
        later(0.22, () => up(b) && free(b) && R.brawl && startMove(b, K, p));
        part_ = 3;
        t = 1.25;
      } else if (part_ === 3 && t <= 0) {
        a.teach = b.teach = part_ = 0;
        t = rnd.r(5, 7.5);
      }
    };
  }

  /** In a fight they do what they do for a living. */
  FOES.gannet = Object.assign({}, FOES.cutpurse, { n: 'Knife thrower', hp: 1, look: GILL.look });

  /* ---------- things of theirs that can be looked at ---------- */
  const whose = q => Object.values(BY).find(o => [].concat(o.prop).includes(q.k));
  const label = q => (whose(q) ? whose(q).label(q) : 'Look');
  const use = q => whose(q) && whose(q).use(q);
  /** Is this the one to talk to next? */
  const wants = (k, e) => e.school === k && !!BY[k].wants(e);
  /** Somebody with something on their mind whom you have never spoken to. */
  const fresh = e => e.school && stage(e.school) === 'new' && wants(e.school, e);

  Object.assign(ANIM, {
    /* a knife up, over, and into the hand again, without looking */
    knToss: { d: 1.24, loop: 1, k: [
      [0, { r: [0, 0, 0.3], t: [2, 0, -4], h: [-14, 4], R: [26, -30, 0.62], L: [-70, -62, 0.7], W: [10, 60], a: [-0.6, 2.6, 0, 0], b: [0.6, -2.4, 0, 0] }],
      [0.12, { r: [0, 0, -0.3], t: [4, 0, -6], h: [-14, 6], R: [24, -46, 0.66], L: [-70, -62, 0.7], W: [10, 40], a: [-0.6, 2.6, 0, 0], b: [0.6, -2.4, 0, 0] }],
      [0.2, { r: [0, 0, 0.6], t: [-1, 0, -2], h: [-12, -8], R: [26, -6, 0.68], L: [-70, -60, 0.7], W: [10, 86], a: [-0.6, 2.6, 0, 0], b: [0.6, -2.4, 0, 0] }],
      [0.5, { r: [0, 0, 0.5], t: [-2, 0, -2], h: [-8, -22], R: [26, -14, 0.64], L: [-70, -61, 0.7], W: [10, 80], a: [-0.6, 2.6, 0, 0], b: [0.6, -2.4, 0, 0] }],
      [0.8, { r: [0, 0, 0.4], t: [0, 0, -4], h: [-12, -4], R: [26, -16, 0.66], L: [-70, -62, 0.7], W: [10, 70], a: [-0.6, 2.6, 0, 0], b: [0.6, -2.4, 0, 0] }],
      [0.88, { r: [0, 0, -0.1], t: [3, 0, -5], h: [-14, 4], R: [25, -40, 0.64], L: [-70, -62, 0.7], W: [10, 46], a: [-0.6, 2.6, 0, 0], b: [0.6, -2.4, 0, 0] }],
      [1, { r: [0, 0, 0.3], t: [2, 0, -4], h: [-14, 4], R: [26, -30, 0.62], L: [-70, -62, 0.7], W: [10, 60], a: [-0.6, 2.6, 0, 0], b: [0.6, -2.4, 0, 0] }],
    ] },
    /* stone along steel, three strokes, and a look at the edge */
    knWhet: { d: 3.2, loop: 1, k: [
      [0, { r: [0, 0, 0.1], t: [12, 0, 4], h: [0, 16], R: [18, -34, 0.6], L: [-30, -30, 0.5], W: [-60, 24], a: [-0.4, 2.4, 0, 0], b: [0.8, -2.2, 0, 0] }],
      [0.09, { r: [0, 0, 0], t: [13, 0, -6], h: [0, 16], R: [18, -34, 0.6], L: [-6, -26, 0.72], W: [-60, 24], a: [-0.4, 2.4, 0, 0], b: [0.8, -2.2, 0, 0] }],
      [0.18, { r: [0, 0, 0.1], t: [12, 0, 4], h: [0, 16], R: [18, -34, 0.6], L: [-30, -30, 0.5], W: [-60, 24], a: [-0.4, 2.4, 0, 0], b: [0.8, -2.2, 0, 0] }],
      [0.27, { r: [0, 0, 0], t: [13, 0, -6], h: [0, 16], R: [18, -34, 0.6], L: [-6, -26, 0.72], W: [-60, 24], a: [-0.4, 2.4, 0, 0], b: [0.8, -2.2, 0, 0] }],
      [0.36, { r: [0, 0, 0.1], t: [12, 0, 4], h: [0, 16], R: [18, -34, 0.6], L: [-30, -30, 0.5], W: [-60, 24], a: [-0.4, 2.4, 0, 0], b: [0.8, -2.2, 0, 0] }],
      [0.45, { r: [0, 0, 0], t: [13, 0, -6], h: [0, 16], R: [18, -34, 0.6], L: [-6, -26, 0.72], W: [-60, 24], a: [-0.4, 2.4, 0, 0], b: [0.8, -2.2, 0, 0] }],
      [0.6, { r: [0, 0, 0.5], t: [-2, 0, 10], h: [10, -8], R: [14, 12, 0.66], L: [-56, -56, 0.6], W: [-20, 70], a: [-0.4, 2.4, 0, 0], b: [0.8, -2.2, 0, 0] }],
      [0.84, { r: [0, 0, 0.5], t: [-3, 4, 12], h: [14, -10], R: [12, 14, 0.66], L: [-56, -56, 0.6], W: [-10, 74], a: [-0.4, 2.4, 0, 0], b: [0.8, -2.2, 0, 0] }],
      [1, { r: [0, 0, 0.1], t: [12, 0, 4], h: [0, 16], R: [18, -34, 0.6], L: [-30, -30, 0.5], W: [-60, 24], a: [-0.4, 2.4, 0, 0], b: [0.8, -2.2, 0, 0] }],
    ] },
  });

  return { HOME, TALK_, add, here, shun, stage, count, tell, follow, meet, spot, sow, put, clearing, lay, populate, restage, person, cast, wants, fresh, label, use, others, rumours, chat, hand, arm, raise, spar, clearFor, putBack, busy, advice, together, along, GILL, FINN };
})();
