/* PROTOTYPE - NOT FOR PRODUCTION
   Saltwake up and down: ladders and the lookouts at the top of them, and what lies on the sea floor close to the shore. */
'use strict';
const ALOFT = (() => {
  /** Seconds and speeds of getting up a ladder. */
  const UP = 52,
    DOWN = 60,
    WIDE = 13; // how far from the ladder you can stand at the top

  /* ---------- ladders ---------- */
  /** Take hold of a ladder: `l` is { x, y, h } and may have `q`, the thing it belongs to. */
  function hold(p, l) {
    p.st = 'climb';
    p.t = 0;
    p.mv = null;
    p.act = null;
    p.vx = p.vy = p.vz = p.mx = p.my = 0;
    p.run = 0;
    p.cl = Object.assign({ v: 1, x0: p.x, y0: p.y }, l);
    p.noShade = 1;
    p.lock = null;
    p.carry = 0;
    Snd.play('rung');
  }
  /** Let go, wherever that is. */
  function drop(p) {
    p.cl = null;
    p.noShade = 0;
    R.look.x = R.look.y = 0;
  }
  /** One moment on a ladder, or at the top of one. False when the hands are off it. */
  function tick(p, dt, mvv) {
    const l = p.cl;
    if (!l) return false;
    if (p.st !== 'climb' && p.st !== 'perch') return drop(p), false; // knocked off it
    if (p.fx.stun > 0) return (p.st = 'idle'), drop(p), false;
    p.vz = 0;
    if (p.st === 'climb') {
      const u = Math.min(1, p.t / 0.16);
      p.x = lerp(l.x0, l.x, u);
      p.y = lerp(l.y0, l.y, u);
      if (Math.abs(mvv.y) > 0.3 && mvv.m > 0.4 && p.t > 0.3) l.v = mvv.y < 0 ? 1 : -1;
      if (In.eat('dodge')) l.v = -2.6; // boots on the outside of the rails, and down you go
      const v = l.v > 0 ? UP : DOWN * -l.v,
        r0 = Math.floor(p.z / 7.5);
      if (u >= 1) p.z += Math.sign(l.v) * v * dt;
      if (Math.floor(p.z / 7.5) !== r0) l.v > -2 ? Snd.play('rung', 0.7) : VFX.slip(p, 20);
      if (In.peek('jump') && p.z > 6) {
        In.eat('jump');
        return leapOff(p, mvv, 0.7), true;
      }
      if (p.z >= l.h && l.v > 0) {
        p.z = l.h;
        p.st = 'perch';
        p.t = 0;
        p.aim = Math.PI / 2;
        arrive(p, l);
      } else if (p.z <= 0 && l.v < 0) {
        p.z = 0;
        p.st = 'idle';
        p.t = 0;
        p.y = l.y + 3;
        if (l.v < -2) Snd.play('land');
        drop(p);
        return false;
      }
      return true;
    }
    // at the top: walk about, look about, or step off
    p.stam = Math.min(100, p.stam + TUNE.stamRegen * dt);
    const w = l.w || WIDE;
    if (Math.abs(mvv.x) > 0.25 && p.t > 0.3) {
      const x = clamp(p.x + mvv.x * 40 * dt, l.x - w, l.x + w);
      if (Math.abs(x - p.x) > 0.01) p.mvA = R.t;
      p.x = x;
    }
    if (mvv.m > 0.25) p.aim = Math.atan2(mvv.y, mvv.x);
    p.f = Math.cos(p.aim) >= -0.01 ? 1 : -1;
    // the view follows the eyes
    const k = 1 - Math.exp(-2.4 * dt);
    R.look.x = lerp(R.look.x, mvv.x * 130, k);
    R.look.y = lerp(R.look.y, mvv.y * 130, k);
    if (mvv.m > 0.2) p.act = null;
    else if (!p.act && p.t > 2.4) p.act = 'shade';
    if (In.peek('jump') && p.t > 0.2) {
      In.eat('jump');
      leapOff(p, mvv, 1);
    }
    for (const b of ['light', 'heavy', 'dodge', 'guard']) In.eat(b);
    return true;
  }
  /** Off into the air, the way the stick points. */
  function leapOff(p, mvv, k) {
    const a = mvv.m > 0.25 ? Math.atan2(mvv.y, mvv.x) : Math.PI / 2;
    drop(p);
    p.st = 'idle';
    p.t = 0;
    p.act = null;
    p.aim = a;
    p.f = Math.cos(a) >= -0.01 ? 1 : -1;
    p.vz = TUNE.jumpV * 0.8 * k;
    p.jumps = 1;
    p.flip = null;
    p.leg = 'R';
    p.mx = Math.cos(a) * 112 * k;
    p.my = Math.sin(a) * 112 * k;
    Snd.play('jump');
    quest('move', { k: 'leap' });
  }
  /** Down again, from the top. */
  function descend(p) {
    const l = p.cl;
    if (!l) return;
    p.st = 'climb';
    p.t = 0;
    p.act = null;
    l.v = -1;
    l.x0 = p.x;
    l.y0 = p.y;
    R.look.x = R.look.y = 0;
    Snd.play('rung');
  }

  /* ---------- lookouts ---------- */
  const all = () => WORLD.props.filter(q => q.k === 'lookout');
  /** The ladder on the front of a lookout. */
  const ladderOf = q => ({ x: q.x, y: q.y + 2.5, h: THING.lookout.h, q });
  function use(q) {
    hold(R.p, ladderOf(q));
  }
  /** At the top. The first time, you see the island for what it is. */
  function arrive(p, l) {
    const q = l.q,
      id = q && q.isl;
    if (!id || G.done['top.' + id]) return;
    G.done['top.' + id] = 1;
    const L = all(),
      n = L.filter(o => G.done['top.' + o.isl]).length,
      see = PLAY.unseen(id);
    giveXp(40 + ISLES[id].lvl * 14);
    Snd.play('level');
    crewReact('secret', 2);
    quest('top', { isl: id, n });
    const said = [`${ISLES[id].n}, all of it`, ...see.map(s => s[1])];
    runCine(function* () {
      UI.bars(true);
      const eye = { x: p.x, y: p.y - p.z, z: 0, kind: 'eye' };
      R.focus = eye;
      R.zoomT = 0.86;
      p.pose = 'shade';
      p.at = 0;
      Snd.play('wind');
      UI.sub('From the top', said[0]);
      yield 1.7;
      let i = 1;
      for (const [d] of see) {
        const x0 = eye.x,
          y0 = eye.y;
        yield* during(clamp(hypot(d.x - x0, d.y - y0) / 420, 0.7, 1.5), u => {
          eye.x = lerp(x0, d.x, smooth(u));
          eye.y = lerp(y0, d.y, smooth(u));
        });
        if (d.hidden) d.hidden = 0;
        ringFx(d.x, d.y, 26, '#ffe08a');
        UI.sub('From the top', said[i++]);
        R.mark = { x: d.x, y: d.y, n: 'Seen from the top' };
        yield 1.7;
      }
      UI.sub();
      const x0 = eye.x,
        y0 = eye.y;
      yield* during(0.8, u => {
        eye.x = lerp(x0, p.x, smooth(u));
        eye.y = lerp(y0, p.y - p.z, smooth(u));
      });
      p.pose = null;
      R.focus = null;
      R.zoomT = 1;
      UI.bars(false);
      toast(`Lookout ${n} of ${L.length}`, 'big');
      if (see.length) toast('The last one is marked on your map');
      save();
    }, { can: 1 });
  }

  /* ---------- the sea floor ---------- */
  /** What went over the side, and never came up: three near every island. [what it is, what there is to say about it] */
  const LOST = {
    brinehook: [['A customs seal, thumb-worn', 'Somebody stamped a great many things they should not have.'], ['One left clog', 'The right one is on the harbour wall, nailed up, with a reward.'], ['A crate of tea, still dry', 'Nobody is ever going to believe you.']],
    thistledown: [['A shepherd’s whistle', 'Three sheep on the hill look up at once.'], ['A mill-token', 'Good for one sack. The mill burned down before your grandmother.'], ['A very old kite', 'The string goes down, not up.']],
    tombola: [['A loaded die', 'It lands on six even down there.'], ['The clown’s other shoe', 'It squeaks. It should not, under water.'], ['A string of glass pearls', 'Fakes, and good ones. Somebody cried over these.']],
    lanternfen: [['A corked light', 'It is very pleased to see you.'], ['A reed flute', 'It plays the note the frogs are always looking for.'], ['A small stone boat', 'They send one out for each child. This one came back.']],
    cinderquay: [['A cold rivet', 'From the first furnace. They would give it a room of its own.'], ['A foreman’s watch', 'It stopped at the end of a shift.'], ['A lump of black glass', 'There is a fire in it, a long way in.']],
    orchardback: [['A scale as big as a plate', 'It is not from a fish. You put it back, and then you do not.'], ['A grafting knife', 'The initials match a tree.'], ['A jar of plums', 'Seventy years old. Perfect.']],
    vireglass: [['A mirror, face down', 'You decide not to turn it over just yet.'], ['A glass fish', 'It swam until you touched it.'], ['A water-clock', 'It still runs. It would, down there.']],
    hollowpine: [['A lamp, still warm', 'One is lit for everybody who has not come home.'], ['A sledge bell', 'You hear dogs. There are no dogs.'], ['A letter in oilskin', 'It says: "Nearly there."']],
    paperwick: [['Form 1, unsigned', 'All of the others refer to it.'], ['A drowned stamp', 'It says LATE.'], ['A pigeon’s licence', 'Expired. So, presumably, has the pigeon.']],
    kettledrum: [['A drumstick, scorched', 'It was in somebody’s hand at the time.'], ['A copper tooth', 'It tingles when it is going to rain.'], ['A cracked cymbal', 'The crack is in time.']],
    gloamharbour: [['A king’s ransom note', 'The king wrote it.'], ['Forty keys on a ring', 'One of them is yours.'], ['A black flag, folded', 'Folded properly, by somebody who was sorry.']],
    toll: [['A splinter of the bell', 'You can hold it to your ear, but you should not.'], ['A stone step', 'It is warm from feet.'], ['An hourglass with no glass', 'The sand stays where it is.']],
  };
  const COUNT = Object.values(LOST).reduce((a, l) => a + l.length, 0);
  const KEEP = id => `sunk.${id}`;
  const foundN = () => Object.keys(LOST).reduce((a, id) => a + LOST[id].filter((_, i) => G.done[KEEP(id) + '.' + i]).length, 0);
  /** Put them on the sea floor, a short swim out. Made after everything else, with luck of their own, so nothing else moves. */
  function sow(z, seed) {
    for (const id in LOST) {
      const I = z.info[id],
        r = RNG(seed ^ strHash('sunk' + id)),
        S = I.spots,
        L = [];
      for (let t = 0; t < 900 && L.length < 3; t++) {
        const a = r() * TAU,
          d = I.r * r.r(0.9, 1.5),
          x = I.cx + Math.cos(a) * d,
          y = I.cy + Math.sin(a) * d;
        if (typeAt(z, x, y) !== T.DEEP || (S.dock && hypot(x - S.dock.x, y - S.dock.y) < 130) || L.some(q => hypot(q.x - x, q.y - y) < 260)) continue;
        // deep all round, and a beach within a few strokes
        let shore = 0,
          deep = 1;
        for (let i = 0; i < 12; i++) {
          const b = (i / 12) * TAU;
          if (typeAt(z, x + Math.cos(b) * 22, y + Math.sin(b) * 22) !== T.DEEP) deep = 0;
          const n = typeAt(z, x + Math.cos(b) * 88, y + Math.sin(b) * 88);
          if (n === T.SAND || n === T.GND) shore++;
        }
        if (!deep || !shore) continue;
        L.push({ x: Math.round(x), y: Math.round(y) });
      }
      L.forEach((q, i) => addProp(z, { k: 'sunk', x: q.x, y: q.y, r: 0, flat: 1, isl: id, id: `${KEEP(id)}.${i}`, i }));
    }
  }
  THING.sunk = {
    noShade: 1,
    art: q =>
      THING._.th('sunk' + (q.i % 3), 26, 12, 8, g => {
        // a box, a jar or a bundle, seen through the water
        const { oval } = THING._,
          F = ARCH.F;
        oval(g, 'rgba(8,34,52,.5)', 0, 2, 20, 8);
        if (q.i % 3 === 0) {
          F(g, 'rgba(24,44,56,.85)', -11, -9, 22, 13);
          F(g, 'rgba(88,120,110,.7)', -10, -8, 20, 4);
          F(g, 'rgba(210,190,110,.8)', -2, -5, 4, 5);
        } else if (q.i % 3 === 1) {
          oval(g, 'rgba(24,44,56,.85)', 0, -3, 9, 7);
          oval(g, 'rgba(120,150,130,.7)', -2, -5, 5, 3);
          F(g, 'rgba(24,44,56,.85)', -4, -13, 8, 6);
        } else {
          oval(g, 'rgba(24,44,56,.85)', 0, -2, 12, 6);
          oval(g, 'rgba(130,120,140,.7)', -3, -4, 6, 3);
          F(g, 'rgba(200,190,150,.7)', -1, -8, 2, 11);
        }
      }),
    /** Bubbles, and now and then a gleam: that is all you see from the surface. */
    over(g, x, y, now, q) {
      if (G.done[q.id]) return;
      for (let i = 0; i < 4; i++) {
        const u = (now * 0.42 + i * 0.27 + (q.x % 7) * 0.1) % 1;
        g.globalAlpha = (1 - u) * 0.75;
        g.fillStyle = '#e4fbf6';
        g.fillRect(x + Math.sin(i * 2.1 + now * 2) * 5 - 0.5, y - 2 - u * 9, 1 + (i & 1) * 0.5, 1 + (i & 1) * 0.5);
      }
      g.globalAlpha = 1;
      const s = (now * 0.5 + q.x * 0.013) % 1;
      if (s < 0.24) VFX.star(g, x + 1, y - 2, Math.sin((s / 0.24) * Math.PI) * 5, 4, 0, 0.2, '#fff6cf');
    },
  };
  /** What the world drops: once it has been brought up there is nothing there. */
  const gone = q => q.k === 'sunk' && G.done[q.id];
  /** While under the surface, hands close on whatever is there. */
  function grope(p) {
    if (!p.under || R.z !== WORLD || R.t - p.dvT < 0.25) return;
    propsIn(WORLD, p.x - 17, p.y - 15, p.x + 17, p.y + 15, q => {
      if (q.k !== 'sunk' || G.done[q.id]) return;
      G.done[q.id] = 1;
      const [n, s] = LOST[q.isl][q.i],
        c = foundN(),
        lv = ISLES[q.isl].lvl;
      Snd.play('light');
      burst(q.x, q.y, 4, ['#fff6cf', '#c9fff4', '#e9b44a'], 20, 80, { gl: 1, g: -30 });
      giveCoin(30 + lv * 10);
      giveXp(30 + lv * 9);
      toast(n, 'big');
      toast(s);
      later(1.8, () => toast(`Brought up ${c} of ${COUNT}`));
      if (c === 12 || c === 24 || c === COUNT) {
        G.flags.lungs = (G.flags.lungs || 0) + 1;
        later(3.6, () => toast(c === COUNT ? 'There is nothing left down there that you have not held. The sea lets you breathe slower, for good' : 'You are getting good at this: holding your breath costs less, for good', 'big'));
      }
      crewReact('secret', 1);
      quest('sunk', { isl: q.isl, n: c });
    });
  }
  return { hold, tick, drop, descend, use, all, ladderOf, sow, grope, gone, foundN, LOST, COUNT, KEEP };
})();
