// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does living the week feel like a living football world that keeps producing stories?
// Date: 2026-12-21
// Rooms: the inside of every place as an isometric room (two back walls, a floor, furniture with shadows)
// or an outdoor ground (the training centre, the park). Each room lists where its interactive things are
// (the spots Places offers: the bed, the coach, the counter...), seats and standing places for the people
// who turn up, and the people who live their own lives there (a barista, diners, lifters, dancers, a squad
// running drills). What is there depends on the time, the day and what you own.
'use strict';

const Rooms = (() => {
  const { shade, H } = Iso;
  const WALLMOUNT = new Set(['tvwall', 'screen', 'tunnel', 'shirtpegs', 'bottles', 'photo', 'photoX', 'poster', 'menuboard', 'menuboardX', 'radiator', 'pendant', 'rug', 'ladder', 'cone', 'hurdle']);
  const f = (type, o, x, y, extra) => {
    const F = IsoArt.furn(type, o);
    const ob = Object.assign({ x, y, w: F.w, d: F.d, h: F.h, spr: F.spr, seat: F.seat, solid: F.h > 3 && !WALLMOUNT.has(type) ? 'rect' : null, furn: type, flat: type === 'rug', top: type === 'pendant' }, extra || {});
    // thin colliders for walls and rails, the real footprint of small things
    if (type === 'lowwall' || type === 'frontrail') ob.cb = o.axis === 'y' ? [x + 0.32, y, x + 0.68, y + F.d] : [x, y + 0.32, x + F.w, y + 0.68];
    else if (type === 'chair' || type === 'stool' || type === 'plant' || type === 'lamp' || type === 'bike' || type === 'ballbag' || type === 'guitar') ob.cb = [x + 0.25, y + 0.25, x + 0.75, y + 0.75];
    return ob;
  };
  const H2 = h => h * 60;

  // ---------------- floors and walls ----------------
  function floorTile(E, x, y, kind, seed) {
    const r = s => H(seed + kind + x + '.' + y, s);
    const Q = (x0, y0, x1, y1, c) => E.qz(x + x0, y + y0, x + x1, y + y1, 0, c);
    const dots = (n, cols) => { for (let i = 0; i < n; i++) E.px(x + r('a' + i), y + r('b' + i), 0, cols[i % cols.length]); };
    switch (kind) {
      case 'wood': case 'darkwood': { const a = kind === 'wood' ? ['#b07a48', '#a36f40', '#bb8552'] : ['#5a3a28', '#4f3222', '#654230']; for (let i = 0; i < 3; i++) { Q(0, i / 3, 1, (i + 1) / 3, a[(i + y * 2 + Math.floor(x / 2)) % 3]); const o = r('j' + i); Q(o, i / 3, o + 0.03, (i + 1) / 3, shade(a[0], -0.25)); } break; }
      case 'tile': Q(0, 0, 0.5, 0.5, '#e8ecf0'); Q(0.5, 0.5, 1, 1, '#e8ecf0'); Q(0.5, 0, 1, 0.5, '#cdd6de'); Q(0, 0.5, 0.5, 1, '#cdd6de'); break;
      case 'bluetile': Q(0, 0, 1, 1, '#b8d4e3'); Q(0, 0, 0.04, 1, '#e8f2f8'); Q(0, 0, 1, 0.04, '#e8f2f8'); Q(0.5, 0, 0.53, 1, '#e8f2f8'); Q(0, 0.5, 1, 0.53, '#e8f2f8'); break;
      case 'kitchen': Q(0, 0, 1, 1, '#d8d2c4'); for (let i = 0; i < 4; i++) { Q(i / 4, 0, i / 4 + 0.02, 1, '#bdb6a8'); Q(0, i / 4, 1, i / 4 + 0.02, '#bdb6a8'); } break;
      case 'carpet': Q(0, 0, 1, 1, seed === 'red' ? '#8a2b35' : '#6b7fa6'); dots(5, seed === 'red' ? ['#a8384a', '#e2c541'] : ['#7b8fb6', '#5a6e95']); break;
      case 'rubber': Q(0, 0, 1, 1, '#2f333b'); dots(6, ['#3d424b', '#262a31', '#c6ff3d']); break;
      case 'marble': Q(0, 0, 1, 1, (x + y) % 2 ? '#e9e6df' : '#f4f2ed'); if (r('v') < 0.4) E.ln([x + r('p'), y, 0], [x + r('q'), y + 1, 0], '#d0ccc2'); break;
      case 'concrete': Q(0, 0, 1, 1, '#9aa0a8'); dots(6, ['#8a9099', '#aab0b8']); if (x % 3 === 0) Q(0, 0, 0.03, 1, '#80868e'); break;
      case 'grass': Q(0, 0, 1, 1, '#5f9e48'); dots(10, ['#6cae52', '#548f40']); if (r('f') < 0.08) E.px(x + 0.5, y + 0.5, 0, ['#ffffff', '#f1c40f'][Math.floor(r('g') * 2)]); break;
      case 'pitch': Q(0, 0, 1, 1, Math.floor(x / 2) % 2 ? '#4a9a3c' : '#55a746'); dots(3, ['#5fb04f', '#3f8f35']); break;
      case 'kidpitch': Q(0, 0, 1, 1, Math.floor(y / 2) % 2 ? '#4a9a3c' : '#55a746'); break;
      case 'sand': Q(0, 0, 1, 1, '#cdb98d'); dots(6, ['#bba87d', '#ddc99c']); break;
      case 'water': Q(0, 0, 1, 1, '#3f7fbf'); dots(4, ['#5a97d1', '#3672b0']); break;
      case 'dance': Q(0, 0, 1, 1, '#14121a'); Q(0.06, 0.06, 0.94, 0.94, '#1f1a29'); break;
      case 'dark': Q(0, 0, 1, 1, '#1a1622'); dots(3, ['#221d2c']); break;
      case 'deck': for (let i = 0; i < 3; i++) Q(i / 3, 0, (i + 1) / 3 - 0.03, 1, ['#a8743a', '#9c6a33', '#b07c42'][(i + x) % 3]); break;
      case 'red': Q(0, 0, 1, 1, '#7a1f2a'); if ((x + y) % 2) Q(0.3, 0.3, 0.7, 0.7, '#8f2b38'); E.px(x + 0.5, y + 0.5, 0, '#c9a227'); break;
      case 'pool': Q(0, 0, 1, 1, '#4ab3d8'); dots(4, ['#7fd1ef', '#3aa0c8']); break;
      default: Q(0, 0, 1, 1, '#888');
    }
  }
  /** Paint a room's ground: floor by zone, back walls with their windows, doors and skirting. */
  function shell(R) {
    const wallH = R.outdoor ? 0 : (R.wallH || 46);
    const E = Iso.pen(R.W, R.D, wallH + 30, 6);
    for (let y = 0; y < R.D; y++) for (let x = 0; x < R.W; x++) floorTile(E, x, y, R.floor(x, y), R.loc);
    if (R.paint) R.paint(E);
    if (!R.outdoor) {
      const zones = R.walls || [{ plane: 'x', a: 0, b: R.D, col: R.wall }, { plane: 'y', a: 0, b: R.W, col: R.wall }];
      zones.forEach(z => { const c = z.col || R.wall || '#c8b896'; if (z.plane === 'x') { E.qx(0, z.a, z.b, 0, wallH, shade(c, -0.1)); if (z.tiles) for (let zz = 4; zz < 30; zz += 4) E.qx(0, z.a, z.b, zz, zz + 0.6, shade(c, -0.2)); if (z.low) E.qx(0, z.a, z.b, 0, z.low, shade(z.lowc || c, -0.18)); } else { E.qy(z.a, z.b, 0, 0, wallH, c); if (z.tiles) for (let zz = 4; zz < 30; zz += 4) E.qy(z.a, z.b, 0, zz, zz + 0.6, shade(c, -0.12)); if (z.low) E.qy(z.a, z.b, 0, 0, z.low, z.lowc || shade(c, -0.1)); } });
      E.qx(0, 0, R.D, 0, 3, '#3a3a40'); E.qy(0, R.W, 0, 0, 3, '#4a4a52');
      E.poly([[-0.25, -0.25, wallH], [0, 0, wallH], [0, R.D, wallH], [-0.25, R.D, wallH]], '#5d5550');
      E.poly([[-0.25, -0.25, wallH], [R.W, -0.25, wallH], [R.W, 0, wallH], [0, 0, wallH]], '#6d655f');
      E.qx(0, R.D - 0.02, R.D, 0, wallH, '#4d4540'); E.qy(R.W - 0.02, R.W, 0, 0, wallH, '#4d4540');
      // windows: sky by the time of day
      (R.wins || []).forEach(w => { const o = { glass: R.sky, frame: w.frame || '#f1ede4', mull: true }; if (w.plane === 'x') E.winX(0.01, w.a, w.b, w.z0 || 12, w.z1 || 36, o); else E.winY(w.a, w.b, 0.01, w.z0 || 12, w.z1 || 36, o); });
      (R.wallArt || []).forEach(a => a(E));
      // the way out
      const ey = R.exit.y;
      E.qx(0.01, ey - 0.7, ey + 0.7, 0, 27, '#3a2716'); E.qx(0.02, ey - 0.6, ey + 0.6, 0, 25, '#2a2018'); E.qx(0.03, ey - 0.5, ey + 0.5, 0, 22, R.sky ? shade(R.sky, -0.1) : '#3c5a7a');
      E.tx('EXIT', 0.03, ey + 0.45, 33, '#7bc043');
    } else {
      // an outdoor ground: the gate you came in by
      const ey = R.exit.y;
      E.box(-0.1, ey - 1.1, 0, 0.35, 0.35, 24, '#8a4b3a'); E.box(-0.1, ey + 0.8, 0, 0.35, 0.35, 24, '#8a4b3a'); E.box(0, ey - 1.0, 24, 0.15, 2.0, 4, '#2f4650');
      E.tx('EXIT', 0.2, ey + 0.4, 31, '#e8e4da');
    }
    return { cv: E.cv, ox: E.ox, oy: E.oy };
  }

  // ---------------- people's looks: role + seed (the engine dresses them) ----------------
  const act = (x, y, o) => Object.assign({ x, y, face: 'S', pose: 'idle', z: 0 }, o);

  // ================= the rooms =================
  function home(st) {
    const u = S.user, dec = u.decor || {}, lvl = Math.max(1, ...(u.owned || []).map(id => (Data.SHOP.find(i => i.id === id) || {}).home || 0));
    const wallC = (() => { const w = dec.wall && Places.DECOR.find(x => x.id === dec.wall); return w ? (w.col === 'club' ? st.club[0] : w.col) : '#d9cdb4'; })();
    const lux = lvl >= 3;
    const R = { loc: 'home', W: 16, D: 12, wallH: 48, exit: { y: 10.6 }, sky: st.sky,
      floor: (x, y) => x >= 13 && y >= 9 ? (lvl >= 4 && x >= 14 && y >= 10 ? 'pool' : 'deck') : y < 6 && x >= 7 && x < 11 ? 'bluetile' : y < 6 && x >= 11 ? 'kitchen' : y < 6 ? (lux ? 'wood' : 'carpet') : lux ? 'marble' : 'wood',
      walls: [{ plane: 'x', a: 0, b: 6, col: wallC }, { plane: 'x', a: 6, b: 12, col: shade(wallC, 0.05), low: 14, lowc: shade(wallC, -0.1) }, { plane: 'y', a: 0, b: 7, col: wallC }, { plane: 'y', a: 7, b: 11, col: '#e8f2f8', tiles: 1 }, { plane: 'y', a: 11, b: 16, col: '#e8ecf0', tiles: 1 }],
      wins: [{ plane: 'y', a: 2, b: 4 }, { plane: 'y', a: 12.4, b: 14.6, z0: 20, z1: 38 }, { plane: 'x', a: 7.2, b: 9.2 }, { plane: 'y', a: 8.6, b: 9.6, z0: 26, z1: 38 }],
      wallArt: [], objs: [], spots: {}, slots: [], actors: [], lights: [] };
    if (dec.poster) R.wallArt.push(E => { const c = dec.poster === 'poster_shirt' ? st.club[0] : '#3a6ea5'; E.qx(0.02, 2.2, 3.4, 16, 36, '#ffffff'); E.qx(0.03, 2.3, 3.3, 17, 35, c); E.qx(0.04, 2.55, 3.05, 21, 31, shade(c, 0.4)); });
    R.wallArt.push(E => { E.qy(5.2, 6.4, 0.02, 20, 30, '#3a2716'); E.qy(5.3, 6.3, 0.03, 21, 29, '#7fa9c9'); E.px(5.6, 0.04, 23, '#e8b896', 3, 3); });
    const O = R.objs, add = o => { O.push(o); return o; };
    // partitions: bedroom | bathroom | kitchen, and the living room below
    add(f('lowwall', { axis: 'x', len: 4.5, h: 16, col: shade(wallC, -0.05) }, 0, 5.6)); add(f('lowwall', { axis: 'x', len: 3, h: 16, col: shade(wallC, -0.05) }, 5.5, 5.6)); add(f('lowwall', { axis: 'x', len: 1.5, h: 16, col: '#e8f2f8' }, 9.5, 5.6));
    add(f('lowwall', { axis: 'y', len: 5.6, h: 16, col: shade(wallC, -0.05) }, 6.6, 0)); add(f('lowwall', { axis: 'y', len: 4.5, h: 16, col: '#e8f2f8' }, 10.6, 0));
    // bedroom
    const bed = add(f('bed', { q: dec.bed === 'bed_lux' ? 2 : dec.bed === 'bed_good' ? 1 : 0 }, 1, 0.15));
    add(f('nightstand', {}, 3.1, 0.1)); add(f('nightstand', {}, 0.1, 0.1));
    const wr = add(f('wardrobe', {}, 4.2, 0.1)); const mr = add(f('mirror', {}, 6.0, 1.6));
    const dk = add(f('desk', { cam: (dec.extra || []).includes('camera') }, 0.15, 4.3));
    add(f('chair', { face: 'N', col: '#2a2d33' }, 0.7, 4.95));
    add(f('rug', { w: 2, d: 2, col: dec.rug ? '#8a3b5b' : '#6b5a8a' }, 3.5, 3.2));
    // bathroom
    add(f('toilet', {}, 7.1, 0.1)); add(f('washbasin', {}, 8.2, 0.1)); add(f('shower', {}, 9.5, 0.1)); const bt = add(f('bathtub', {}, 7.3, 3.4)); add(f('plant', {}, 9.6, 4.2));
    // kitchen
    add(f('counter', { len: 1, top: '#e8ecf0', col: '#2f4650' }, 11.1, 0.1)); add(f('sinkunit', {}, 12.1, 0.1)); add(f('stove', { hot: st.t >= H2(7) && st.t < H2(8.5) || st.t >= H2(18.5) && st.t < H2(19.5), pan: 1 }, 13.1, 0.1)); add(f('counter', { len: 1, top: '#e8ecf0', col: '#2f4650', on: [['fruit', 0.5]] }, 14.1, 0.1)); add(f('fridge', {}, 15, 0.1));
    const isl = add(f('island', {}, 11.8, 2.6)); [12.2, 13.2, 14.2].forEach(x => add(f('stool', { col: '#c0392b' }, x, 3.6)));
    // living room
    add(f('tvwall', { on: st.t >= H2(18) && st.t < H2(23) }, 0, 7.2));
    if ((dec.extra || []).includes('console')) add(f('crate', { col: '#111' }, 0.15, 9.3));
    const so = add(f('sofa', { axis: 'y', flip: 1, col: lux ? '#2b2b2b' : '#7a3b3b' }, 3.0, 7));
    add(f('table', { w: 1, d: 2, col: '#6b4a2e', on: [['cup', 0.5, 0.6], ['books', 0.5, 1.4]] }, 1.6, 7.4));
    if (dec.rug) add(f('rug', { w: 3, d: 2, col: '#8a3b5b' }, 1.2, 9.6));
    const tr = add(f('trophies', { n: (u.career.trophies || []).length + (u.career.awards || []).length }, 5.4, 6.1));
    add(f('table', { w: 2, d: 1, col: '#6b4a2e', on: [['vase', 1, 0.5]] }, 9, 8)); add(f('chair', { face: 'S' }, 9.2, 7.15)); add(f('chair', { face: 'S' }, 10.2, 7.15)); add(f('chair', { face: 'N' }, 9.2, 9.0)); add(f('chair', { face: 'N' }, 10.2, 9.0));
    add(f('lamp', {}, 7.6, 6.2)); add(f('pendant', {}, 9.5, 8)); add(f('radiator', {}, 2, 0)).solid = null;
    if (lux) add(f('piano', {}, 6.8, 9.8));
    (dec.extra || []).includes('plants') ? [[0.2, 11], [12.3, 6.2], [6.2, 4.6]].forEach(([x, y]) => add(f('plant', { big: 1 }, x, y))) : add(f('plant', {}, 12.3, 6.2));
    const ex = dec.extra || [];
    let hob = null;
    if (ex.includes('guitar')) hob = add(f('guitar', {}, 8.0, 6.1));
    if (ex.includes('books')) hob = add(f('shelf', { w: 2, h: 36 }, 7.0, 10.8)) || hob;
    if (ex.includes('homegym')) hob = add(f('weightbench', {}, 11.6, 9.8)) || hob;
    // garden / balcony / pool deck
    add(f('plant', { big: 1, pot: '#a0573a' }, 13.1, 9.1)); add(f('plant', { pot: '#a0573a' }, 15.1, 9.1));
    if (lvl >= 2) add(f('chair', { face: 'S', col: '#e8e4da' }, 13.4, 10.6));
    // where the spots are: the stand point in front of each thing
    const sp = R.spots;
    sp.bed = { x: 2, y: 3.6, obj: bed }; sp.bath = { x: 8.8, y: 2.6, obj: bt }; sp.wardrobe = { x: 5.2, y: 1.6, obj: wr }; sp.mirror = { x: 6.0, y: 3.0, obj: mr };
    sp.desk = { x: 1.2, y: 5.2, obj: dk }; sp.tv = { x: 4.6, y: 8.5, obj: so }; sp.kitchen = { x: 13.3, y: 1.7, obj: isl };
    sp.trophies = { x: 6.4, y: 7.6, obj: tr }; sp.hobby = { x: 8.6, y: 10.3, obj: hob || tr }; sp.garden = { x: 14, y: 10.4 };
    R.slots = [act(4.6, 10.2, { pose: 'idle', face: 'W' }), act(10.6, 10.4, { face: 'N' }), act(12.6, 4.6, { face: 'N' }), act(7.6, 8.2, { face: 'W' })];
    R.lights = [{ x: 9.5, y: 8.5, z: 36, r: 60, col: '#ffd98a' }, { x: 2, y: 2, z: 30, r: 50, col: '#ffe2b0' }, { x: 13, y: 2, z: 30, r: 50, col: '#ffffff' }];
    return R;
  }

  function family(st) {
    const R = { loc: 'family', W: 12, D: 9, wallH: 44, exit: { y: 7.4 }, sky: st.sky, floor: (x, y) => y < 3 && x >= 6 ? 'kitchen' : 'wood',
      walls: [{ plane: 'x', a: 0, b: 9, col: '#e2d2b0', low: 14, lowc: '#b89a70' }, { plane: 'y', a: 0, b: 6, col: '#e2d2b0', low: 14, lowc: '#b89a70' }, { plane: 'y', a: 6, b: 12, col: '#f1ede4', tiles: 1 }],
      wins: [{ plane: 'y', a: 2, b: 4 }, { plane: 'x', a: 3, b: 5 }],
      wallArt: [E => { [1, 4.5].forEach(x => { E.qy(x, x + 0.6, 0.02, 22, 30, '#3a2716'); E.qy(x + 0.05, x + 0.55, 0.03, 23, 29, '#9cc7e8'); E.px(x + 0.25, 0.04, 25, '#e8b896', 2, 2); }); E.qx(0.02, 6, 6.6, 22, 30, '#3a2716'); E.qx(0.03, 6.05, 6.55, 23, 29, '#e8c9a0'); }],
      objs: [], spots: {}, slots: [], actors: [], lights: [{ x: 4, y: 4, z: 36, r: 60, col: '#ffd98a' }] };
    const add = o => (R.objs.push(o), o);
    [6.1, 7.1, 8.1, 9.1].forEach((x, i) => add(f(i === 2 ? 'stove' : i === 1 ? 'sinkunit' : 'counter', i === 2 ? { hot: 1, pan: 1 } : i === 1 ? {} : { len: 1, on: [['fruit', 0.5]] }, x, 0.1))); add(f('fridge', {}, 10.9, 0.1));
    add(f('table', { w: 2, d: 1, cloth: 1, on: [['plate', 0.5, 0.5], ['plate', 1.5, 0.5], ['vase', 1, 0.5]] }, 3, 3)); add(f('chair', { face: 'S' }, 3.2, 2.15)); add(f('chair', { face: 'S' }, 4.2, 2.15)); add(f('chair', { face: 'N' }, 3.2, 4)); add(f('chair', { face: 'N' }, 4.2, 4));
    add(f('tvwall', { on: 1 }, 0, 5.4)); add(f('sofa', { axis: 'y', flip: 1, col: '#5a6e95' }, 3, 5.2)); add(f('rug', { w: 2, d: 3, col: '#a0573a' }, 1.1, 5.2));
    add(f('shelf', { w: 2, h: 30, items: ['#e8e4da', '#c9a227', '#7fa9c9'] }, 0.2, 0.1)); add(f('plant', { big: 1 }, 5.2, 0.2)); add(f('dogbed', {}, 9, 7)); add(f('pendant', {}, 3.5, 3));
    R.actors.push(act(9.4, 7.3, { role: 'dog', beh: 'dog', col: '#c98e4a' }));
    R.slots = [act(8, 1.6, { face: 'N', pose: 'idle' }), act(3.7, 6.5, { face: 'W', pose: 'sit', z: 8, sit: 1 }), act(3.6, 2.4, { face: 'S', pose: 'sit', z: 7, sit: 1 }), act(4.6, 4.3, { face: 'N', pose: 'sit', z: 7, sit: 1 }), act(7, 5, { face: 'W' }), act(9.6, 3.2, { face: 'W' })];
    return R;
  }

  function cafe(st) {
    const R = { loc: 'cafe', W: 12, D: 9, wallH: 44, exit: { y: 7.5 }, sky: st.sky, floor: (x, y) => y < 2 ? 'darkwood' : (x + y) % 2 ? 'tile' : 'wood',
      walls: [{ plane: 'x', a: 0, b: 9, col: '#efe2c8', low: 12, lowc: '#2e6b5e' }, { plane: 'y', a: 0, b: 12, col: '#efe2c8', low: 12, lowc: '#2e6b5e' }],
      wins: [{ plane: 'x', a: 3, b: 5.6, z0: 12, z1: 34 }],
      wallArt: [E => { E.qy(3.2, 6.8, 0.02, 24, 38, '#3a2716'); E.qy(3.3, 6.7, 0.03, 25, 37, '#26302c'); E.ty('COFFEE  TEA  CAKE', 3.45, 0.04, 35, '#f4f1ea'); for (let z = 27; z < 32; z += 2) E.qy(3.5, 6.5, 0.04, z, z + 0.7, 'rgba(244,241,234,.55)'); E.qy(8, 10.5, 0.02, 26, 36, '#c0392b'); E.ty('CAFE', 8.6, 0.03, 34, '#ffffff', 1, null); }],
      objs: [], spots: {}, slots: [], actors: [], lights: [{ x: 6, y: 4, z: 36, r: 70, col: '#ffd98a' }] };
    const add = o => (R.objs.push(o), o);
    add(f('counter', { len: 1, col: '#3a2716', top: '#2a2d33', on: [] }, 1.5, 0.05)); add(f('espresso', {}, 2.5, 0.05)); add(f('counter', { len: 2, col: '#3a2716', top: '#2a2d33', on: [['jar', 0.5], ['jar', 1.4]] }, 3.5, 0.05));
    const ctr = add(f('counter', { len: 4, col: '#2e6b5e', top: '#e8e4da', on: [['till', 0.6], ['cup', 1.5], ['cup', 1.7]] }, 3.4, 1.35)); add(f('cakes', {}, 7.4, 1.35));
    add(f('plant', { big: 1 }, 10.9, 0.3)); add(f('plant', {}, 0.15, 0.2)); add(f('pendant', {}, 4, 4)); add(f('pendant', {}, 8, 5));
    const T = [[2, 4], [5, 4.2], [8.5, 4], [3, 6.8], [6.4, 6.6], [9.6, 6.6]];
    const seats = [];
    T.forEach(([x, y], i) => { add(f('table', { round: 1, col: '#e8e4da', on: [['cup', 0.4, 0.5]] }, x, y)); const a = add(f('chair', { face: 'E', col: '#2e6b5e' }, x - 0.9, y)); const b = add(f('chair', { face: 'W', col: '#2e6b5e' }, x + 0.9, y)); seats.push(act(x - 0.4, y + 0.5, { face: 'E', pose: 'sit', z: 7, sit: 1 }), act(x + 1.4, y + 0.5, { face: 'W', pose: 'sit', z: 7, sit: 1 })); });
    const wt = add(f('table', { round: 1, col: '#e8e4da' }, 0.3, 3.6)); add(f('chair', { face: 'N', col: '#2e6b5e' }, 0.3, 4.5));
    R.spots.counter = { x: 5.5, y: 3.0, obj: ctr }; R.spots.table = { x: 1.4, y: 4.6, obj: wt };
    // the barista and the customers (more at breakfast and lunch)
    R.actors.push(act(4, 0.9, { role: 'barista', beh: 'loop', pts: [[3.2, 0.9, 'E'], [6.8, 0.9, 'W'], [2.6, 0.9, 'N']], wait: 2.5 }));
    const busy = st.t < H2(10) || (st.t > H2(12) && st.t < H2(14)) ? 0.75 : st.t > H2(16) ? 0.35 : 0.5;
    seats.forEach((s, i) => { if (H(st.day + 'cafe', i) < busy) R.actors.push(Object.assign({}, s, { role: 'civ', seed: 'cafe' + st.day + i, beh: 'sit', chat: i % 2 })); else R.slots.push(s); });
    R.slots.push(act(9.6, 2.8, { face: 'N' }), act(10.4, 5.5, { face: 'W' }));
    return R;
  }

  function restaurant(st) {
    const R = { loc: 'restaurant', W: 14, D: 10, wallH: 46, exit: { y: 8.4 }, sky: st.sky, floor: (x, y) => y < 2 && x >= 7 ? 'tile' : 'darkwood',
      walls: [{ plane: 'x', a: 0, b: 10, col: '#7d3b3b', low: 16, lowc: '#3a2716' }, { plane: 'y', a: 0, b: 7, col: '#7d3b3b', low: 16, lowc: '#3a2716' }, { plane: 'y', a: 7, b: 14, col: '#e8e4da', tiles: 1 }],
      wins: [{ plane: 'x', a: 2, b: 4, z0: 16, z1: 38, frame: '#3a2716' }, { plane: 'x', a: 5, b: 7, z0: 16, z1: 38, frame: '#3a2716' }],
      wallArt: [E => { E.qy(1, 3, 0.02, 22, 34, '#c9a227'); E.qy(1.1, 2.9, 0.03, 23, 33, '#4a6a3a'); E.qy(4, 6, 0.02, 22, 34, '#c9a227'); E.qy(4.1, 5.9, 0.03, 23, 33, '#8a5a34'); E.qy(7.5, 13.5, 0.02, 20, 30, '#1b1d22'); E.qy(7.6, 13.4, 0.03, 21, 29, '#ffbf66'); }],
      objs: [], spots: {}, slots: [], actors: [], lights: [{ x: 4, y: 5, z: 40, r: 70, col: '#ffb060' }, { x: 10, y: 5, z: 40, r: 70, col: '#ffb060' }] };
    const add = o => (R.objs.push(o), o);
    add(f('counter', { len: 6, col: '#c0c6cc', top: '#e8ecf0', on: [['plate', 0.8], ['plate', 1.6], ['plate', 3.4], ['pan', 4.6]] }, 7.6, 0.9));
    add(f('stove', { hot: 1, pan: 1 }, 8, 0.05)); add(f('stove', { hot: 1 }, 9, 0.05)); add(f('sinkunit', {}, 12, 0.05));
    add(f('bar', { len: 3, neon: '#c9a227' }, 0.5, 0.3)); add(f('shelf', { w: 2, h: 34, items: ['#7bc043', '#c9a227', '#7a1f1f', '#e8e4da'] }, 4.2, 0.05));
    const T = [[1.6, 3.4], [4.6, 3.4], [1.6, 6.4], [4.6, 6.4], [8.4, 4.4], [11.2, 4.4], [8.4, 7.4], [11.2, 7.4]];
    const seats = [];
    T.forEach(([x, y]) => { add(f('table', { w: 1, d: 1, cloth: 1, on: [['candle', 0.5, 0.5], ['plate', 0.3, 0.3]] }, x, y)); add(f('chair', { face: 'E', col: '#3a2716' }, x - 0.95, y)); add(f('chair', { face: 'W', col: '#3a2716' }, x + 0.95, y)); seats.push(act(x - 0.45, y + 0.5, { face: 'E', pose: 'sit', z: 7, sit: 1 }), act(x + 1.45, y + 0.5, { face: 'W', pose: 'sit', z: 7, sit: 1 })); });
    [[0.2, 9], [13, 2.5], [13, 9]].forEach(([x, y]) => add(f('plant', { big: 1, pot: '#3a2716' }, x, y)));
    [[3.5, 4.5], [9.8, 5.5]].forEach(([x, y]) => add(f('pendant', {}, x, y)));
    R.spots.waiter = { x: 6.6, y: 2.4 };
    R.actors.push(act(10, 0.4, { role: 'chef', beh: 'loop', pts: [[8.4, 0.4, 'N'], [11.6, 0.4, 'N']], wait: 3, pose: 'sweep' }));
    R.actors.push(act(7, 3, { role: 'waiter', beh: 'loop', pts: [[7.2, 1.9, 'N'], [3.2, 5, 'W'], [7.2, 1.9, 'N'], [10, 6.2, 'E'], [7.2, 1.9, 'N'], [3.4, 2.8, 'W']], wait: 2, carry: 1 }));
    const busy = st.t >= H2(19) && st.t < H2(22) ? 0.8 : st.t >= H2(12) && st.t < H2(14.5) ? 0.6 : 0.25;
    seats.forEach((s, i) => { if (H(st.day + 'rest', i) < busy) R.actors.push(Object.assign({}, s, { role: 'civ', seed: 'rest' + st.day + i, beh: 'sit', chat: 1, dress: 1 })); else R.slots.push(s); });
    return R;
  }

  function gym(st) {
    const R = { loc: 'gym', W: 14, D: 10, wallH: 46, exit: { y: 8.4 }, sky: st.sky, floor: () => 'rubber',
      walls: [{ plane: 'x', a: 0, b: 10, col: '#4a5262' }, { plane: 'y', a: 0, b: 14, col: '#5a6272' }],
      wins: [{ plane: 'y', a: 1, b: 7, z0: 22, z1: 40, frame: '#2a2d33' }],
      wallArt: [E => { for (let y = 1; y < 7; y += 1.5) { E.qx(0.02, y, y + 1.4, 4, 38, '#9fb3c2'); E.qx(0.03, y + 0.1, y + 0.4, 10, 34, '#cfe0ea'); } E.qy(8, 13.5, 0.02, 26, 40, '#1b1d22'); E.ty('PULSE', 9, 0.03, 38, '#c6ff3d', 2, null); E.qy(8, 13.5, 0.03, 24, 25, '#c6ff3d'); }],
      objs: [], spots: {}, slots: [], actors: [], lights: [{ x: 4, y: 3, z: 40, r: 70, col: '#e8f4ff' }, { x: 10, y: 6, z: 40, r: 70, col: '#e8f4ff' }] };
    const add = o => (R.objs.push(o), o);
    const tm = [1.4, 2.8, 4.2, 5.6].map(x => add(f('treadmill', {}, x, 0.2)));
    add(f('rack', {}, 9, 0.2)); add(f('shelf', { w: 2, h: 16, items: ['#333', '#555', '#222'] }, 11.4, 0.1));
    const wb = add(f('weightbench', {}, 9.6, 2.6)); add(f('weightbench', {}, 11.8, 2.6));
    const bikes = [1.4, 2.6, 3.8, 5.0, 6.2].map(x => add(f('bike', {}, x, 6.2)));
    add(f('plant', { big: 1 }, 13, 9)); add(f('benchin', { len: 2, col: '#2a2d33' }, 8.2, 8.6));
    R.spots.treadmill = { x: 6.1, y: 2.8, obj: tm[3] }; R.spots.weights = { x: 10.1, y: 5, obj: wb }; R.spots.spin = { x: 4, y: 7.8, obj: bikes[2] }; R.spots.trainer = { x: 8.6, y: 5.6, face: 'W', pose: 'talk' };
    const busy = st.t < H2(9) || (st.t >= H2(17) && st.t < H2(20.5)) ? 0.8 : 0.45;
    [0, 1, 2].forEach(i => { if (H(st.day + 'tm', i) < busy) R.actors.push(act(1.9 + i * 1.4, 1.3, { role: 'civ', seed: 'gymtm' + st.day + i, sport: 1, beh: 'run', face: 'N', z: 4 })); });
    [0, 1, 3, 4].forEach(i => { if (H(st.day + 'bk', i) < busy - 0.1) R.actors.push(act(1.9 + i * 1.2, 6.6, { role: 'civ', seed: 'gymbk' + st.day + i, sport: 1, beh: 'pose', poses: ['run'], face: 'N', z: 9, bike: 1 })); });
    R.actors.push(act(12.2, 5.8, { role: 'civ', seed: 'lift' + st.day, sport: 1, beh: 'pose', poses: ['curl'], face: 'S' }));
    if (busy > 0.6) R.actors.push(act(10.1, 3.3, { role: 'civ', seed: 'bench' + st.day, sport: 1, beh: 'pose', poses: ['stretch', 'idle'], face: 'W' }));
    R.actors.push(act(7.4, 4.4, { role: 'civ', seed: 'str' + st.day, sport: 1, beh: 'pose', poses: ['stretch', 'stretch', 'idle'], face: 'S' }));
    R.slots = [act(7.5, 8, { face: 'N', pose: 'idle' }), act(12.6, 7.6, { face: 'W', pose: 'stretch' })];
    return R;
  }

  function cinema(st) {
    const R = { loc: 'cinema', W: 12, D: 9, wallH: 50, exit: { y: 7.5 }, sky: '#1b1424', floor: () => 'red',
      walls: [{ plane: 'x', a: 0, b: 9, col: '#3b1f2e' }, { plane: 'y', a: 0, b: 12, col: '#4b2e3b' }],
      wallArt: [E => { [[1, '#e74c3c', 'HEIST'], [3.4, '#2a6df4', 'LOVE'], [5.8, '#7bc043', 'DOG'], [8.2, '#8e44ad', 'FEAR']].forEach(([x, c, t]) => { E.qy(x, x + 1.6, 0.02, 14, 42, '#c9a227'); E.qy(x + 0.1, x + 1.5, 0.03, 15, 41, c); E.qy(x + 0.4, x + 1.2, 0.04, 24, 36, shade(c, 0.4)); E.ty(t, x + 0.25, 0.04, 20, '#ffffff'); }); for (let x = 0.5; x < 12; x += 0.6) E.px(x, 0.03, 46, x * 10 % 3 < 1.5 ? '#ffd060' : '#ffb020', 1, 1); }],
      objs: [], spots: {}, slots: [], actors: [], lights: [{ x: 6, y: 3, z: 40, r: 80, col: '#ffcf8a' }] };
    const add = o => (R.objs.push(o), o);
    add(f('screen', { t: 'SCREEN 1' }, 0, 1)); add(f('screen', { t: 'SCREEN 2' }, 0, 4.2));
    const bo = add(f('counter', { len: 3, col: '#7a1f2a', top: '#c9a227', on: [['till', 0.7], ['till', 2.2]] }, 7.4, 1.4));
    const pc = add(f('popcorn', {}, 2.3, 0.4)); add(f('counter', { len: 2, col: '#7a1f2a', top: '#c9a227', on: [['cup', 0.6], ['cup', 1.3]] }, 3.4, 1.4));
    add(f('frontrail', { axis: 'y', len: 3 }, 6, 2.6)); add(f('frontrail', { axis: 'y', len: 3 }, 7.2, 3.6));
    add(f('benchin', { len: 3, col: '#c9a227' }, 3, 7.6)); add(f('plant', { big: 1 }, 11, 8));
    R.spots.ticket = { x: 8.6, y: 3.2, obj: bo }; R.spots.snacks = { x: 3.0, y: 3.2, obj: pc };
    R.actors.push(act(8.4, 0.7, { role: 'usher', beh: 'pose', poses: ['idle', 'talk'], face: 'S' }), act(4.3, 0.7, { role: 'usher', beh: 'pose', poses: ['idle', 'carry'], face: 'S' }));
    const busy = st.t >= H2(18) ? 0.85 : 0.45;
    [[6.6, 3], [6.6, 4], [6.6, 5], [7.8, 5.4], [9.5, 6], [10, 6.5], [4, 5.5], [4.7, 5.6]].forEach(([x, y], i) => { if (H(st.day + 'cin', i) < busy) R.actors.push(act(x, y, { role: 'civ', seed: 'cin' + st.day + i, beh: 'pose', poses: i % 3 ? ['idle', 'phone'] : ['talk', 'idle'], face: i % 2 ? 'N' : 'W', chat: i % 3 === 0 })); });
    R.slots = [act(4.2, 8.2, { face: 'N', pose: 'sit', z: 7, sit: 1 }), act(9.6, 3.6, { face: 'W' }), act(10.6, 7.2, { face: 'W' })];
    return R;
  }

  function mall(st) {
    const R = { loc: 'mall', W: 18, D: 12, wallH: 54, exit: { y: 10.4 }, sky: st.sky, floor: () => 'marble',
      walls: [{ plane: 'x', a: 0, b: 12, col: '#dfe6ee' }, { plane: 'y', a: 0, b: 18, col: '#eef1f5' }],
      wallArt: [E => {
        [['CLOTHES', '#e0592f', 0.4], ['HOME', '#2a9d8f', 4.6], ['TECH', '#2a6df4', 8.8], ['LUXE', '#c9a227', 13.0]].forEach(([t, c, x]) => {
          E.qy(x, x + 4, 0.02, 0, 44, '#c9d1db'); E.qy(x + 0.2, x + 3.8, 0.03, 2, 32, '#cfe8ff'); E.qy(x + 0.2, x + 3.8, 0.04, 34, 42, c); E.ty(t, x + 0.5, 0.05, 40, '#ffffff', 1, null);
          for (let i = 0; i < 4; i++) E.qy(x + 0.4 + i * 0.85, x + 0.9 + i * 0.85, 0.04, 6, 24, shade(c, 0.3 + i * 0.1));
        });
        E.qx(0.02, 6.6, 9.6, 0, 40, '#c9d1db'); E.qx(0.03, 6.8, 9.4, 30, 38, '#e67e22'); E.tx('FOOD', 0.04, 8.7, 36, '#ffffff', 1, null);
      }],
      objs: [], spots: {}, slots: [], actors: [], lights: [{ x: 9, y: 6, z: 46, r: 100, col: '#ffffff' }] };
    const add = o => (R.objs.push(o), o);
    const cl = add(f('rail', { cols: ['#e0592f', '#2a6df4', '#e8e4da', '#2b2b2b', '#c9a227', '#7c3aed'] }, 1.4, 0.9));
    const hm = add(f('sofa', { col: '#2a9d8f' }, 4.9, 0.9)); add(f('lamp', {}, 7.8, 0.6));
    const te = add(f('shelf', { w: 3, h: 26, items: ['#111', '#c0712f', '#555', '#2a6df4'] }, 9.4, 0.4));
    const lx = add(f('display', { w: 3, items: ['#e2c541', '#c0c6cc', '#1b1d22'] }, 13.6, 1.0));
    const fd = add(f('counter', { axis: 'y', len: 3, col: '#e67e22', top: '#f4f1ea', on: [['plate', 0.6], ['plate', 1.6], ['cup', 2.4]] }, 0.4, 6.6));
    add(f('fountain', {}, 11.5, 6)); add(f('benchin', { len: 3, col: '#a8743a' }, 6.2, 5.6)); add(f('benchin', { len: 3, col: '#a8743a' }, 14.6, 9.4));
    [[3, 9], [6, 9.6]].forEach(([x, y]) => { add(f('table', { round: 1, col: '#f4f1ea', on: [['cup', 0.5, 0.5]] }, x, y)); add(f('chair', { face: 'E', col: '#e67e22' }, x - 0.9, y)); add(f('chair', { face: 'W', col: '#e67e22' }, x + 0.9, y)); });
    [[0.2, 0.3], [17, 4.5], [17, 11], [10, 11]].forEach(([x, y]) => add(f('plant', { big: 1, pot: '#2f4650' }, x, y)));
    const sp = R.spots; sp.clothes = { x: 2.4, y: 2.7, obj: cl }; sp.furniture = { x: 6.4, y: 2.7, obj: hm }; sp.tech = { x: 10.9, y: 2.7, obj: te }; sp.luxury = { x: 15.1, y: 2.7, obj: lx }; sp.food = { x: 2.2, y: 8, obj: fd };
    R.actors.push(act(0.2, 7.6, { role: 'chef', beh: 'pose', poses: ['idle', 'carry'], face: 'E' }));
    R.actors.push(act(3.6, 0.6, { role: 'shopstaff', beh: 'pose', poses: ['idle', 'talk'], face: 'S' }), act(15.9, 0.6, { role: 'shopstaff', seedx: 'lx', beh: 'pose', poses: ['idle'], face: 'S' }));
    const busy = st.wd === 6 || st.wd === 0 ? 1 : 0.6;
    for (let i = 0; i < Math.round(7 * busy); i++) { const pts = [[2 + H(st.day + 'm', i) * 14, 3 + H(st.day + 'n', i) * 2], [2 + H(st.day + 'o', i) * 14, 5 + H(st.day + 'p', i) * 5], [3 + H(st.day + 'q', i) * 12, 3.5]]; R.actors.push(act(pts[0][0], pts[0][1], { role: 'civ', seed: 'mall' + st.day + i, beh: 'wander', pts, wait: 2 + i % 3, bag: i % 2 })); }
    [[4.3, 6.2], [6.8, 6.3], [2.5, 9.5]].forEach(([x, y], i) => { if (H(st.day + 'mb', i) < 0.6) R.actors.push(act(x, y, { role: 'civ', seed: 'mb' + st.day + i, beh: 'sit', z: 7, face: 'S', pose: 'sit' })); });
    R.slots = [act(8.4, 6.6, { face: 'S' }), act(15, 6, { face: 'W' }), act(12, 10.2, { face: 'N' }), act(9, 9, { face: 'W' })];
    return R;
  }

  function club(st) {
    const R = { loc: 'club', W: 12, D: 10, wallH: 44, exit: { y: 8.4 }, sky: '#0b0910', dark: 1, floor: (x, y) => x >= 4 && x < 8 && y >= 4 && y < 8 ? 'dance' : 'dark',
      walls: [{ plane: 'x', a: 0, b: 10, col: '#1d1a24' }, { plane: 'y', a: 0, b: 12, col: '#221d2a' }],
      wallArt: [E => { E.qy(6, 11.6, 0.02, 30, 40, '#0e0c12'); E.ty('NOVA', 7.6, 0.03, 38, '#ff5ad1', 2, null); for (let x = 0.4; x < 12; x += 1.4) E.qy(x, x + 0.08, 0.02, 4, 26, '#38e1ff'); }],
      objs: [], spots: {}, slots: [], actors: [], lights: [], disco: { x0: 4, y0: 4, x1: 8, y1: 8 } };
    const add = o => (R.objs.push(o), o);
    add(f('bottles', { len: 4 }, 0.6, 0)); const bar = add(f('bar', { len: 4 }, 0.6, 1.0));
    const dj = add(f('dj', {}, 8.5, 0.9));
    const vip = add(f('sofa', { axis: 'y', col: '#6b1f4a' }, 10.6, 5.4)); add(f('frontrail', { axis: 'y', len: 4 }, 9.6, 5.2)); add(f('table', { round: 1, col: '#1b1d22', on: [['candle', 0.5, 0.5]] }, 9.8, 6.4));
    R.spots.bar = { x: 2.6, y: 2.9, obj: bar }; R.spots.dance = { x: 6, y: 6, obj: null }; R.spots.vip = { x: 10.9, y: 8.4, face: 'N', pose: 'talk' };
    R.actors.push(act(2.4, 0.5, { role: 'barman', beh: 'loop', pts: [[1.2, 0.5, 'S'], [4, 0.5, 'S']], wait: 2.5 }), act(9.5, 0.4, { role: 'dj', beh: 'pose', poses: ['wave', 'talk', 'dance'], face: 'S', speed: 3 }));
    for (let i = 0; i < 9; i++) R.actors.push(act(4.3 + H(st.day + 'dx', i) * 3.4, 4.3 + H(st.day + 'dy', i) * 3.4, { role: 'civ', seed: 'club' + st.day + i, night: 1, beh: 'pose', poses: ['dance'], face: ['S', 'E', 'W', 'N'][i % 4], speed: 4 + i % 3 }));
    [[1.6, 3.6], [3.4, 3.4], [9, 3], [1.4, 7]].forEach(([x, y], i) => R.actors.push(act(x, y, { role: 'civ', seed: 'cb' + st.day + i, night: 1, beh: 'pose', poses: ['talk', 'idle', 'phone'], face: i % 2 ? 'N' : 'E', chat: 1 })));
    R.slots = [act(3, 6.5, { face: 'E', pose: 'talk' }), act(8.6, 8.4, { face: 'W' }), act(11, 7.3, { face: 'W', pose: 'sit', z: 8, sit: 1 })];
    return R;
  }

  function stadium(st) {
    const [c1, c2] = st.club;
    const R = { loc: 'stadium', W: 16, D: 10, wallH: 48, exit: { y: 8.4 }, sky: st.sky, floor: (x, y) => x < 6 ? 'rubber' : x < 11 ? 'tile' : 'carpet',
      walls: [{ plane: 'x', a: 0, b: 10, col: '#3a3f4a' }, { plane: 'y', a: 0, b: 6, col: c1 }, { plane: 'y', a: 6, b: 11, col: '#e8ecf0' }, { plane: 'y', a: 11, b: 16, col: '#2a2d33' }],
      wallArt: [E => { E.qy(6.3, 10.7, 0.02, 34, 42, c1); E.ty('CLUB SHOP', 7.2, 0.03, 40, c2, 1, null); E.qy(11.3, 15.7, 0.02, 34, 42, '#c9a227'); E.ty('MUSEUM', 12.6, 0.03, 40, '#1b1d22', 1, null); [12, 13.4, 14.8].forEach(x => { E.qy(x, x + 1, 0.03, 16, 28, '#c9a227'); E.qy(x + 0.08, x + 0.92, 0.04, 17, 27, '#5a6270'); E.px(x + 0.3, 0.05, 20, '#e8b896', 3, 3); E.px(x + 0.6, 0.05, 21, c1, 3, 4); }); }],
      objs: [], spots: {}, slots: [], actors: [], lights: [{ x: 8, y: 4, z: 40, r: 90, col: '#ffffff' }] };
    const add = o => (R.objs.push(o), o);
    add(f('shirtpegs', { n: 5, col: c1, num: c2 }, 0.4, 0)); add(f('tunnel', {}, 0, 1.6)); add(f('benchin', { axis: 'y', len: 4, col: c1 }, 1.0, 4)); add(f('benchin', { len: 4, col: c1 }, 1.4, 1.2));
    add(f('massage', {}, 4.3, 3.6)); add(f('ballbag', {}, 4.8, 7.3)); add(f('lowwall', { axis: 'y', len: 6, h: 18, col: '#3a3f4a' }, 5.6, 0));
    const sh = add(f('rail', { cols: [c1, c2, c1, c2, '#1b1d22', c1] }, 6.6, 0.8)); add(f('rail', { cols: [c2, c1, c2, c1, c1, '#e8e4da'] }, 8.6, 0.8)); add(f('counter', { len: 2, col: c1, top: '#e8ecf0', on: [['till', 1]] }, 7.6, 3.4));
    const mu = add(f('display', { w: 3, items: ['#e2c541', '#c0c6cc', '#e2c541'] }, 11.6, 1.2)); add(f('display', { w: 2, items: ['#e2c541'] }, 13.6, 4.2)); add(f('trophies', { n: 6 }, 11.4, 6));
    add(f('lowwall', { axis: 'y', len: 6, h: 18, col: '#9aa3b0' }, 10.8, 0));
    const mi = Places.matchInfo();
    R.spots.dressing = { x: 3, y: 3, face: 'S', pose: 'idle' }; R.spots.shop = { x: 8.6, y: 2.4, obj: sh }; R.spots.museum = { x: 12.8, y: 3.4, obj: mu };
    R.actors.push(act(8.6, 4.6, { role: 'shopstaff', beh: 'pose', poses: ['idle', 'talk'], face: 'N' }));
    if (mi && !mi.f.p) for (let i = 0; i < 4; i++) R.actors.push(act(1.6 + i * 0.9, 1.9, { role: 'kit', seed: 'dr' + i, beh: 'pose', poses: ['stretch', 'idle', 'talk'], face: 'S', speed: 2 + i % 2 }));
    else [[12.6, 8], [14, 8.4], [8, 7]].forEach(([x, y], i) => R.actors.push(act(x, y, { role: 'civ', seed: 'tour' + st.day + i, beh: 'pose', poses: ['idle', 'phone'], face: 'N', chat: i === 1 })));
    R.slots = [act(9.5, 6.5, { face: 'W' }), act(13.2, 7.4, { face: 'N' }), act(3.5, 6.5, { face: 'N' })];
    return R;
  }

  function park(st) {
    const pond = (x, y) => (x - 13) * (x - 13) / 12 + (y - 5) * (y - 5) / 6 < 1;
    const R = { loc: 'park', W: 22, D: 16, outdoor: 1, exit: { y: 9 }, sky: st.sky,
      floor: (x, y) => pond(x + 0.5, y + 0.5) ? 'water' : (y === 9 || y === 10) && x < 18 || (x === 17 || x === 18) && y > 1 ? 'sand' : x >= 2 && x < 9 && y >= 1 && y < 6 ? 'kidpitch' : 'grass',
      objs: [], spots: {}, slots: [], actors: [], lights: [] };
    const add = o => (R.objs.push(o), o);
    const cage = add(f('cage', { w: 7, d: 5 }, 2, 1));
    [[0.5, 0.5], [10, 0.4], [20.5, 1], [0.6, 14.6], [6, 14.8], [11, 14.5], [16, 15], [21, 13], [21, 8], [9.5, 12.3], [14.2, 12], [1, 6.5]].forEach(([x, y], i) => add(Object.assign(IsoArt.tree(500 + i, [0, 2, 1, 3][i % 4]), { x, y, tree: 1, solid: 'circle' })));
    const b1 = add(Object.assign(IsoArt.bench('x'), { x: 6, y: 11.2, solid: 'circle' })); add(Object.assign(IsoArt.bench('x'), { x: 12, y: 11.2, solid: 'circle' })); add(Object.assign(IsoArt.bin(), { x: 7.2, y: 11.2, solid: 'circle' }));
    add(Object.assign(IsoArt.lamp(), { x: 4, y: 11.3, solid: 'circle', lampPost: 1 })); add(Object.assign(IsoArt.lamp(), { x: 15.5, y: 11.3, solid: 'circle', lampPost: 1 }));
    add(f('rug', { w: 2, d: 2, col: '#c0392b' }, 15, 13)); add(f('hurdle', {}, 19.2, 13.6));
    const vw = add(f('frontrail', { len: 3 }, 18.5, 0.2));
    add(Object.assign(IsoArt.sign('LAKE', '#2f6b32'), { x: 9.3, y: 8.4, solid: 'circle' }));
    R.spots.bench = { x: 6.6, y: 12.4, obj: b1 }; R.spots.cage = { x: 5.4, y: 6.6, face: 'N', pose: 'idle' }; R.spots.path = { x: 17.5, y: 9.6, obj: null }; R.spots.view = { x: 20, y: 1.6, obj: vw };
    // kids in the cage, joggers, dog walkers, ducks, people on the grass
    for (let i = 0; i < 6; i++) R.actors.push(act(3 + (i % 3) * 2, 2 + Math.floor(i / 3) * 2.2, { role: 'kid', seed: 'pk' + st.day + i, beh: 'kickabout', box: [2.4, 1.4, 8.6, 5.6] }));
    const path = [[1, 9.5], [16.5, 9.5], [17.5, 2], [18.5, 14], [17.5, 9.5], [1, 10.5]];
    for (let i = 0; i < 2; i++) R.actors.push(act(path[i * 2][0], path[i * 2][1], { role: 'civ', sport: 1, seed: 'jog' + st.day + i, beh: 'loop', pts: path.map(p => [p[0], p[1]]), wait: 0, run: 1, start: i * 3 }));
    R.actors.push(act(3, 12.6, { role: 'civ', seed: 'pdog' + st.day, beh: 'loop', pts: [[3, 12.6], [12, 13.2], [20, 12], [12, 12.6]], wait: 3, dog: '#3a2716' }));
    R.actors.push(act(15.4, 13.6, { role: 'civ', seed: 'pic1' + st.day, beh: 'sit', z: 0, face: 'E', pose: 'sit', chat: 1 }), act(16.6, 14.0, { role: 'civ', seed: 'pic2' + st.day, beh: 'sit', z: 0, face: 'W', pose: 'sit' }));
    R.actors.push(act(12.6, 12.6, { role: 'elder', seed: 'pel' + st.day, beh: 'sit', z: 7, face: 'S', pose: 'sit' }));
    for (let i = 0; i < 4; i++) R.actors.push(act(11 + i * 1.3, 4 + (i % 2), { role: 'duck', beh: 'swim', i }));
    R.slots = [act(9.5, 7.8, { face: 'W' }), act(19.5, 6, { face: 'W', pose: 'stretch' }), act(13, 8.4, { face: 'N' })];
    return R;
  }

  /** The training centre: a clubhouse strip of rooms at the back, the main pitch and the academy pitch. */
  function training(st) {
    const [c1, c2] = st.club, t = st.t, td = st.trainingDay, sess = td && t >= H2(9.9) && t < H2(12), early = td && t < H2(9.9), lunch = t >= H2(12) && t < H2(14.5);
    const room = [[0, 6, 'Lockers'], [6, 11, 'Physio'], [11, 17, 'Gym'], [17, 23, 'Canteen'], [23, 27, 'Kit room'], [27, 31, 'Analysis'], [31, 35, 'Press'], [35, 40, 'Offices']];
    const R = { loc: 'training', W: 40, D: 30, outdoor: 1, exit: { y: 18 }, sky: st.sky,
      floor: (x, y) => y < 7 ? (x < 6 ? 'rubber' : x < 11 ? 'bluetile' : x < 17 ? 'rubber' : x < 23 ? 'kitchen' : x < 35 ? 'carpet' : 'wood') : y < 8 ? 'concrete' : x >= 1 && x < 25 && y >= 9 && y < 29 ? 'pitch' : x >= 28 && x < 39 && y >= 12 && y < 29 ? 'kidpitch' : x >= 25 && x < 28 && y >= 12 && y < 29 ? 'sand' : 'grass',
      paint(E) {
        // back walls of the clubhouse (tall) with windows, partitions drawn as objects
        E.qx(0, 0, 7, 0, 46, '#d8dde4'); E.qy(0, 40, 0, 0, 46, '#e8ecf0'); E.qy(0, 40, 0, 30, 36, c1); E.qx(0, 0, 7, 30, 36, shade(c1, -0.2));
        E.qx(0, 0, 7, 0, 3, '#3a3a40'); E.qy(0, 40, 0, 0, 3, '#4a4a52');
        E.poly([[-0.25, -0.25, 46], [40, -0.25, 46], [40, 0, 46], [0, 0, 46]], '#6d655f'); E.poly([[-0.25, -0.25, 46], [0, 0, 46], [0, 7, 46], [-0.25, 7, 46]], '#5d5550');
        room.forEach(([a, b, n]) => { E.ty(n.toUpperCase(), a + 0.3, 0.02, 28, '#2a2d33'); if (b - a > 4) E.winY(a + 1.6, a + 3.2, 0.01, 10, 24, { glass: st.sky }); });
        E.qy(31.4, 34.6, 0.02, 6, 24, '#f4f6f8'); for (let x = 31.6; x < 34.4; x += 0.8) for (let z = 8; z < 22; z += 5) E.qy(x, x + 0.6, 0.03, z, z + 3, (x * 10 + z) % 3 < 1.5 ? c1 : '#9aa3b0');
        // pitch markings
        const L = (x0, y0, x1, y1) => E.qz(x0, y0, x1, y1, 0, '#eef6ee');
        L(1, 9, 25, 9.08); L(1, 28.92, 25, 29); L(1, 9, 1.08, 29); L(24.92, 9, 25, 29); L(12.96, 9, 13.04, 29);
        L(1, 14, 5, 14.08); L(1, 23.92, 5, 24); L(4.92, 14, 5, 24); L(21, 14, 25, 14.08); L(21, 23.92, 25, 24); L(21, 14, 21.08, 24);
        for (let a = 0; a < 6.28; a += 0.1) E.px(13 + Math.cos(a) * 2.6, 19 + Math.sin(a) * 2.6, 0, '#eef6ee', 2, 1);
        L(28, 12, 39, 12.08); L(28, 28.92, 39, 29); L(28, 12, 28.08, 29); L(38.92, 12, 39, 29); L(28, 20.46, 39, 20.54);
      },
      objs: [], spots: {}, slots: [], actors: [], lights: [] };
    const add = o => (R.objs.push(o), o);
    // partitions and the low front wall of the clubhouse (door gaps)
    room.slice(1).forEach(([a]) => add(f('lowwall', { axis: 'y', len: 5.4, h: 18, col: '#c9ced6' }, a - 0.5, 0)));
    room.forEach(([a, b]) => { const m = (a + b) / 2; add(f('lowwall', { axis: 'x', len: m - 0.7 - a, h: 14, col: '#c9ced6' }, a, 6.6)); add(f('lowwall', { axis: 'x', len: b - (m + 0.7), h: 14, col: '#c9ced6' }, m + 0.7, 6.6)); });
    // lockers
    const lk = add(f('lockers', { n: 5, col: c1 }, 0.3, 0.05)); add(f('benchin', { len: 4, col: '#a8743a' }, 1, 2.8)); add(f('shirtpegs', { n: 3, col: c1, num: c2, off: 10 }, 0, 4.4)).x = 0;
    // physio
    const ph = add(f('massage', {}, 6.6, 0.6)); add(f('massage', {}, 8.4, 0.6)); add(f('shelf', { w: 1, h: 26, items: ['#e8e4da', '#5fb3a1', '#c0392b'] }, 9.6, 0.05)); add(f('bathtub', {}, 6.8, 4.0));
    // gym
    add(f('rack', {}, 11.6, 0.2)); const gy = add(f('weightbench', {}, 12.2, 2.4)); add(f('treadmill', {}, 14.2, 0.2)); add(f('treadmill', {}, 15.4, 0.2)); add(f('bike', {}, 14.8, 3.6)); add(f('bike', {}, 15.8, 3.6));
    // canteen
    const ch = add(f('counter', { len: 4, col: '#c0c6cc', top: '#e8ecf0', on: [['plate', 0.6], ['plate', 1.4], ['fruit', 2.4], ['plate', 3.3]] }, 17.8, 0.4));
    const seatsC = [];
    [[18.2, 3.6], [20.8, 3.6]].forEach(([x, y]) => { add(f('table', { w: 2, d: 1, col: '#e8e4da', on: [['plate', 0.5, 0.5], ['cup', 1.4, 0.5]] }, x, y)); [0, 1].forEach(k => { add(f('chair', { face: 'S', col: c1 }, x + k, y - 0.9)); seatsC.push(act(x + k + 0.5, y - 0.4, { face: 'S', pose: 'sit', z: 7, sit: 1 })); add(f('chair', { face: 'N', col: c1 }, x + k, y + 0.95)); seatsC.push(act(x + k + 0.5, y + 1.45, { face: 'N', pose: 'sit', z: 7, sit: 1 })); }); });
    // kit room, analysis, press, offices
    add(f('shelf', { w: 2, h: 30, items: [c1, c2, '#e8e4da', '#1b1d22'] }, 23.4, 0.05)); add(f('crate', { col: c1 }, 25.6, 0.4)); add(f('crate', { col: '#f4f6f8' }, 25.6, 1.4)); add(f('ballbag', {}, 24, 3.4));
    add(f('whiteboard', {}, 27.6, 0.3)); add(f('officedesk', {}, 28.4, 3)); add(f('chair', { face: 'N' }, 28.9, 4.0));
    add(f('table', { w: 3, d: 1, col: '#1b1d22', on: [['laptop', 1.5, 0.5]] }, 31.6, 1.6)); [31.6, 32.6, 33.6].forEach(x => { add(f('chair', { face: 'N', col: '#2a2d33' }, x, 4.4)); });
    add(f('officedesk', { flag: 1 }, 35.6, 0.6)); add(f('officedesk', {}, 37.8, 0.6)); add(f('plant', { big: 1 }, 39, 4.6)); add(f('photo', { col: c1 }, 36.2, 0.02)).solid = null;
    // the pitches: goals, cones, ladders, hurdles, ball bags, benches
    add(f('goal', { axis: 'y', face: 'E' }, 0.6, 17)); add(f('goal', { axis: 'y', face: 'W' }, 23.4, 17));
    add(f('goal', { axis: 'x', face: 'S' }, 31.5, 11.2)); add(f('goal', { axis: 'x', face: 'N' }, 31.5, 27.8));
    const cones = [];
    for (let i = 0; i < 7; i++) cones.push(add(f('cone', { col: i % 2 ? '#f2d024' : '#ff7a1a' }, 14 + i * 1.1, 25 + (i % 2) * 0.7)));
    cones.forEach(c => c.solid = null);
    const lad = add(f('ladder', {}, 26, 13)); lad.solid = null; [[26, 18.2], [26, 19.6], [26, 21]].forEach(([x, y]) => add(f('hurdle', {}, x, y)).solid = null);
    [[3, 27.5], [11, 9.4], [26, 25]].forEach(([x, y]) => add(f('ballbag', {}, x, y)));
    add(f('benchin', { len: 4, col: c1 }, 6, 29.2)); add(f('benchin', { len: 4, col: c1 }, 16, 29.2));
    [[0.3, 8.4], [39, 9], [39, 29], [26.5, 9], [0.3, 29]].forEach(([x, y], i) => add(Object.assign(IsoArt.tree(700 + i, i % 2), { x, y, tree: 1, solid: 'circle' })));
    const sp = R.spots;
    sp.locker = { x: 3, y: 4.2, obj: lk }; sp.physio = { x: 7.6, y: 3.2, face: 'S', pose: 'idle' }; sp.gymkit = { x: 13, y: 4.4, obj: gy }; sp.chef = { x: 20, y: 2.0, obj: ch };
    sp.kitman = { x: 24.6, y: 2.4, face: 'S', pose: 'idle' }; sp.scout = { x: 29.6, y: 2.0, face: 'S', pose: 'talk' }; sp.press = { x: 33.2, y: 3.2, face: 'S', pose: 'idle' };
    sp.manager = { x: 36.6, y: 2.4, face: 'S', pose: 'idle' }; sp.director = { x: 38.8, y: 2.6, face: 'S', pose: 'idle' };
    sp.coach = { x: 12, y: 15.4, face: 'S', pose: sess ? 'point' : 'idle' }; sp.academy = { x: 27, y: 15.5, face: 'E', pose: 'idle' };
    sp.shooting = { x: 8.6, y: 20.6, obj: null }; sp.cones = { x: 12.8, y: 26, obj: cones[0] };
    // people at work: kitchen staff, the kit man's helper, a groundsman
    R.actors.push(act(20, 0.3, { role: 'chef', beh: 'loop', pts: [[18.4, 0.25, 'S'], [21.4, 0.25, 'S']], wait: 3 }));
    if (t < H2(17)) R.actors.push(act(4, 28.2, { role: 'staff', seed: 'ground', beh: 'loop', pts: [[2, 28.4], [24, 28.4]], wait: 4, pose: 'sweep' }));
    // the squad (mates you can talk to are spots; the rest are extras doing what the clock says)
    const squad = Life.teammates().map(x => x.id).filter(id => !S.players[id].inj);
    const mates = st.mates || [];
    const extras = squad.filter(id => !mates.includes(id));
    const take = (n) => extras.splice(0, n);
    const kit = id => ({ role: 'kit', pid: id });
    if (sess) {
      // rondo, passing pairs, a shooting queue with a keeper, the dribbling course, stretches
      const ron = take(6), cx = 16.5, cy = 14;
      ron.forEach((id, i) => { const a = i / ron.length * 6.28; R.actors.push(act(cx + Math.cos(a) * 2.2, cy + Math.sin(a) * 1.8, Object.assign(kit(id), { beh: 'rondo', ring: i, n: ron.length, cx, cy }))); });
      R.actors.push(act(cx, cy, Object.assign(kit(take(1)[0]), { beh: 'press', cx, cy })));
      R.drills = [{ kind: 'rondo', cx, cy, n: ron.length }];
      const pr = take(2); if (pr.length === 2) { R.actors.push(act(4, 11.5, Object.assign(kit(pr[0]), { beh: 'pair', other: 1, face: 'E', pair: 'a' })), act(9, 11.5, Object.assign(kit(pr[1]), { beh: 'pair', face: 'W', pair: 'a' }))); R.drills.push({ kind: 'pair', a: [4, 11.5], b: [9, 11.5] }); }
      const sq = take(3); sq.forEach((id, i) => R.actors.push(act(9.5 + i * 0.7, 19 + i * 0.3, Object.assign(kit(id), { beh: 'shootq', i, n: sq.length }))));
      const gk = squad.find(id => S.players[id].pos === 'GK') || take(1)[0]; if (gk) R.actors.push(act(1.6, 19, { role: 'kit', pid: gk, gk: 1, beh: 'keeper' })); R.drills.push({ kind: 'shoot', gx: 1.2, gy: 19 });
      const dr = take(1); if (dr[0]) R.actors.push(act(13.5, 25.2, Object.assign(kit(dr[0]), { beh: 'dribble', cones: cones.map(c => [c.x + 0.5, c.y + 0.5]) })));
      take(3).forEach((id, i) => R.actors.push(act(19 + i * 1.1, 10.4, Object.assign(kit(id), { beh: 'pose', poses: ['stretch', 'stretch', 'idle'], face: 'S', speed: 1.5 }))));
      take(2).forEach((id, i) => R.actors.push(act(26.5, 13.2 + i * 2, Object.assign(kit(id), { beh: 'ladder', y0: 13, y1: 17, start: i * 1.5 }))));
      R.actors.push(act(11, 21.5, { role: 'staff', seed: 'asst', beh: 'pose', poses: ['talk', 'point', 'idle'], face: 'W' }));
      mates.forEach((id, i) => { R.spots['mate:' + id] = [{ x: 6, y: 13, face: 'S', pose: 'idle' }, { x: 7.6, y: 14.4, face: 'W', pose: 'stretch' }, { x: 18.6, y: 17.2, face: 'N', pose: 'idle' }, { x: 10.6, y: 23, face: 'E', pose: 'idle' }][i % 4]; });
    } else if (early) {
      take(6).forEach((id, i) => R.actors.push(act(1 + i * 0.4, 18, Object.assign(kit(id), { role: 'civteam', beh: 'arrive', to: [1.6 + (i % 4) * 1.1, 3.2 + Math.floor(i / 4) * 1.0], start: i * 1.8 }))));
      take(4).forEach((id, i) => R.actors.push(act(1.6 + i, 2.4, Object.assign(kit(id), { beh: 'pose', poses: ['sit', 'talk', 'phone'], z: 6, face: 'S', sitting: 1 }))));
      mates.forEach((id, i) => { R.spots['mate:' + id] = [{ x: 2.2, y: 4.4, face: 'N', pose: 'idle' }, { x: 4.6, y: 4.2, face: 'W', pose: 'phone' }, { x: 13.6, y: 5.6, face: 'S', pose: 'stretch' }, { x: 19.2, y: 5.6, face: 'N', pose: 'idle' }][i % 4]; });
    } else if (lunch && td) {
      seatsC.slice(0, 7).forEach((s, i) => { const id = take(1)[0]; if (id) R.actors.push(Object.assign({}, s, kit(id), { role: 'kit', beh: 'sit', chat: 1 })); });
      mates.forEach((id, i) => { R.spots['mate:' + id] = [{ x: 22.6, y: 5.6, face: 'W', pose: 'idle' }, { x: 17.6, y: 5.6, face: 'E', pose: 'idle' }, { x: 13.6, y: 5.6, face: 'S', pose: 'stretch' }, { x: 8, y: 5.4, face: 'N', pose: 'idle' }][i % 4]; });
    } else {
      if (t < H2(17)) { const sh = take(1); if (sh[0]) R.actors.push(act(9.5, 19.4, Object.assign(kit(sh[0]), { beh: 'shootq', i: 0, n: 1 }))); const gk = squad.find(id => S.players[id].pos === 'GK'); if (gk && sh[0]) { R.actors.push(act(1.6, 19, { role: 'kit', pid: gk, gk: 1, beh: 'keeper' })); R.drills = [{ kind: 'shoot', gx: 1.2, gy: 19 }]; } take(1).forEach(id => R.actors.push(act(7.2, 1.3, Object.assign(kit(id), { beh: 'pose', poses: ['sit'], z: 12, face: 'S' })))); take(1).forEach(id => R.actors.push(act(14.7, 1.3, Object.assign(kit(id), { beh: 'run', face: 'N', z: 4 })))); }
      mates.forEach((id, i) => { R.spots['mate:' + id] = [{ x: 13.6, y: 5.6, face: 'S', pose: 'stretch' }, { x: 3, y: 5.2, face: 'N', pose: 'phone' }, { x: 19.6, y: 5.6, face: 'N', pose: 'idle' }, { x: 10, y: 12, face: 'S', pose: 'idle' }][i % 4]; });
    }
    // the academy: kids in bibs playing a game whenever it is light
    if (t >= H2(9) && t < H2(19)) { for (let i = 0; i < 8; i++) R.actors.push(act(29 + (i % 4) * 2.4, 14 + Math.floor(i / 4) * 8, { role: 'kid', seed: 'ac' + i, kit: i % 2, beh: 'kickabout', box: [28.6, 12.6, 38.4, 28.4] })); }
    R.slots = [act(5, 8.6, { face: 'S' }), act(24, 8.6, { face: 'S' }), act(26.8, 10.2, { face: 'W' }), act(34, 8.4, { face: 'S' })];
    return R;
  }

  const BUILD = { home, family, cafe, restaurant, gym, cinema, mall, club, stadium, park, training };
  /** A room for a place now. st: {t, day, wd, sky, club, trainingDay, mates}. */
  function build(loc, st) {
    const R = (BUILD[loc] || cafe)(st);
    R.ground = shell(R);
    R.kind = 'room';
    return R;
  }
  return { build };
})();
