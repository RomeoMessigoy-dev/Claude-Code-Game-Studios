// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does living the week feel like a living football world that keeps producing stories?
// Date: 2026-12-21
// TownMap: the city as an isometric map. Two avenues and two cross streets with pavements, zebra crossings
// and traffic lights; blocks of buildings you can enter (home, café, trattoria, gym, cinema, nightclub, shopping
// centre, family house, stadium, training ground, park) with shops in between; trees, lamps, benches, bus
// shelters. Builds the ground image once and lists every object, door, seat and lane.
'use strict';

const TownMap = (() => {
  const W = 56, D = 48;
  const G = 0, P = 1, R = 2, Z = 3, K = 4, S = 5, WA = 6, F = 7, DK = 8;
  const H1 = [14, 18], H2 = [33, 37], V1 = [20, 24], V2 = [40, 44];
  const inR = (v, r) => v >= r[0] && v < r[1];
  const roadAt = (x, y) => inR(y, H1) || inR(y, H2) || inR(x, V1) || inR(x, V2);
  const near = (v, r, m) => v >= r[0] - m && v < r[1] + m;

  /** Buildings: loc (enterable) or a shop in between. Door: face y (front-left wall) or x (front-right). */
  function buildings(home) {
    const B = [
      home === 'house' ? { key: 'home', loc: 'home', kind: 'house', x: 2, y: 4, w: 7, d: 6, h: 36, col: '#efe6d2', roof: '#5a6270', gable: '#efe6d2', doorc: '#1f4d7a', door: { face: 'y', at: 3.5 } }
        : home === 'villa' ? { key: 'homev', loc: 'home', kind: 'villa', x: 1, y: 3, w: 8, d: 7, h: 40, door: { face: 'y', at: 4.6, w: 1.2 } }
        : { key: 'home', loc: 'home', kind: 'apartment', x: 1, y: 3, w: 8, d: 7, h: 110, door: { face: 'y', at: 4 } },
      { key: 'bakery', kind: 'shop', x: 10, y: 5, w: 4, d: 5, h: 44, name: 'Bakery', awn: '#b5476b', col: '#f3e3cf', goods: ['#e2b04a', '#c98e4a', '#f19cc0'], door: { face: 'y', at: 3.2, w: 0.7 }, roof: '#6d2727' },
      { key: 'florist', kind: 'shop', x: 14, y: 5, w: 4, d: 5, h: 48, name: 'Flowers', awn: '#3f8a3a', col: '#e6efe0', goods: ['#e74c3c', '#f1c40f', '#9b59b6', '#ffffff'], door: { face: 'y', at: 3.2, w: 0.7 } },
      { key: 'cafe', loc: 'cafe', kind: 'cafe', x: 26, y: 4, w: 5, d: 6, h: 44, door: { face: 'y', at: 4.2, w: 0.8 } },
      { key: 'restaurant', loc: 'restaurant', kind: 'restaurant', x: 31, y: 3, w: 7, d: 7, h: 50, door: { face: 'y', at: 3.5, w: 0.9 } },
      { key: 'gym', loc: 'gym', kind: 'gym', x: 46, y: 3, w: 7, d: 7, h: 46, door: { face: 'y', at: 5.6, w: 1 } },
      { key: 'barber', kind: 'shop', x: 53, y: 5, w: 3, d: 5, h: 40, name: 'Barber', awn: '#2b2b2b', col: '#dfe6ee', pole: 1, goods: ['#c0392b', '#ffffff'], door: { face: 'y', at: 2.4, w: 0.6 } },
      { key: 'cinema', loc: 'cinema', kind: 'cinema', x: 1, y: 22, w: 7, d: 8, h: 70, door: { face: 'y', at: 3.5, w: 1.2 } },
      { key: 'club', loc: 'club', kind: 'club', x: 9, y: 24, w: 5, d: 6, h: 40, door: { face: 'y', at: 1.6, w: 0.9 } },
      { key: 'market', kind: 'shop', x: 14, y: 25, w: 4, d: 5, h: 44, name: 'Market', awn: '#e67e22', col: '#f1ede4', goods: ['#e74c3c', '#7bc043', '#f39c12'], door: { face: 'y', at: 2.8, w: 0.7 }, brick: 1 },
      { key: 'mall', loc: 'mall', kind: 'mall', x: 26, y: 22, w: 12, d: 8, h: 54, door: { face: 'y', at: 6, w: 1.6 } },
      { key: 'family', loc: 'family', kind: 'house', x: 47, y: 24, w: 6, d: 5, h: 34, col: '#e2d2b0', roof: '#7a5a3a', gable: '#e2d2b0', doorc: '#7a1f1f', door: { face: 'y', at: 3, w: 0.8 } },
      { key: 'pharm', kind: 'shop', x: 53, y: 25, w: 3, d: 4, h: 40, name: 'Pharmacy', awn: '#2a9d8f', col: '#f4f6f8', cross: 1, goods: ['#ffffff', '#2ecc71'], door: { face: 'y', at: 1.5, w: 0.6 } },
      { key: 'stadium', loc: 'stadium', kind: 'stadium', x: 27, y: 40, w: 10, d: 7, h: 56, door: { face: 'x', at: 3.5, w: 1.4 } },
      { key: 'clubhouse', kind: 'clubhouse', x: 1, y: 40, w: 7, d: 4, h: 40, door: { face: 'x', at: 2, w: 1 } },
    ];
    return B;
  }

  function tiles() {
    const T = new Uint8Array(W * D);
    for (let y = 0; y < D; y++) for (let x = 0; x < W; x++) {
      let t = G;
      if (near(y, H1, 2) || near(y, H2, 2) || near(x, V1, 2) || near(x, V2, 2)) t = P;
      if (roadAt(x, y)) t = R;
      T[y * W + x] = t;
    }
    // zebra crossings on each leg next to the four junctions
    const zebra = (x0, x1, y0, y1) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (T[y * W + x] === R) T[y * W + x] = Z; };
    [V1, V2].forEach(V => [H1, H2].forEach(Hh => { zebra(V[0] - 2, V[0], Hh[0], Hh[1]); zebra(V[1], V[1] + 2, Hh[0], Hh[1]); zebra(V[0], V[1], Hh[0] - 2, Hh[0]); zebra(V[0], V[1], Hh[1], Hh[1] + 2); }));
    // front yards: plazas in front of the blocks
    const fill = (x0, y0, x1, y1, t) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (x >= 0 && y >= 0 && x < W && y < D) T[y * W + x] = t; };
    fill(0, 10, 18, 12, K); fill(26, 10, 38, 12, K); fill(46, 10, 56, 12, K);
    fill(0, 30, 18, 31, K); fill(26, 30, 38, 31, K);
    fill(46, 29, 56, 31, G);
    // the training ground: pitches behind a fence
    fill(1, 44, 18, 48, F); fill(8, 40, 18, 44, F);
    // the park: paths and a pond
    fill(46, 39, 56, 48, G); fill(47, 41, 51, 45, WA); fill(46, 43, 56, 44, S); fill(52, 39, 53, 48, S);
    // stadium forecourt
    fill(26, 39, 38, 40, K); fill(37, 40, 38, 47, K);
    return T;
  }

  /** Street furniture and greenery. */
  function props(T, B) {
    const L = [];
    const add = (o, x, y, extra) => L.push(Object.assign({ x, y }, o, extra || {}));
    const free = (x, y) => x >= 0 && y >= 0 && x < W && y < D && !B.some(b => x >= b.x - 0.5 && x < b.x + b.w + 0.5 && y >= b.y - 0.5 && y < b.y + b.d + 0.5);
    // lamps and trees along the pavements, kept clear of crossings and doors
    const nearDoor = (x, y) => B.some(b => b.door && Math.abs(x - (b.door.face === 'y' ? b.x + b.door.at : b.x + b.w + 0.5)) < 1.6 && Math.abs(y - (b.door.face === 'y' ? b.y + b.d + 0.5 : b.y + b.door.at)) < 2.2);
    const nearJ = (x, y) => [V1, V2].some(V => x >= V[0] - 3 && x < V[1] + 3) && [H1, H2].some(Hh => y >= Hh[0] - 3 && y < Hh[1] + 3);
    let n = 0;
    [[H1[0] - 1, 'n'], [H1[1], 's'], [H2[0] - 1, 'n'], [H2[1], 's']].forEach(([y, side]) => {
      for (let x = 2; x < W - 1; x += 3) {
        if (nearJ(x, y) || roadAt(x, y) || nearDoor(x, y)) continue;
        const k = (x + y) % 9;
        if (k === 0 || k === 6) add(IsoArt.lamp(), x, y, { lampPost: 1 });
        else if (k === 3 && side === 's') add(IsoArt.tree(n++ * 7 + x, n % 3 === 0 ? 2 : 0), x, y, { tree: 1 });
        else if (k === 4) add(IsoArt.bin(), x, y);
        else if (k === 7 && side === 'n') add(IsoArt.bollard(), x, y);
      }
    });
    [[V1[0] - 1], [V1[1]], [V2[0] - 1], [V2[1]]].forEach(([x]) => {
      for (let y = 2; y < D - 1; y += 3) {
        if (nearJ(x, y) || roadAt(x, y) || nearDoor(x, y)) continue;
        const k = (x * 3 + y) % 7;
        if (k === 0) add(IsoArt.lamp(), x, y, { lampPost: 1 });
        else if (k === 2 || k === 5) add(IsoArt.tree(n++ * 13 + y, k === 5 ? 1 : 0), x, y, { tree: 1 });
        else if (k === 3) add(IsoArt.hydrant(), x, y);
      }
    });
    // traffic lights at the junctions (one for each direction of traffic)
    const TL = [];
    [V1, V2].forEach(V => [H1, H2].forEach(Hh => { TL.push({ x: V[0] - 1, y: Hh[1], facing: 'x', axis: 'x' }); TL.push({ x: V[1], y: Hh[0] - 1, facing: 'y', axis: 'y' }); }));
    // bus shelters
    add(IsoArt.busStop('A'), 11, H1[0] - 2, { busStop: 'A' });
    add(IsoArt.busStop('B'), 31, H2[1], { busStop: 'B' });
    // café terrace, signs, planters, crates
    add(IsoArt.umbrellaTable('#c0392b', '#f4f1ea'), 27, 10.6, { terrace: 'cafe' }); add(IsoArt.umbrellaTable('#2e6b5e', '#f4f1ea'), 29, 10.6, { terrace: 'cafe' });
    add(IsoArt.aboard('COFFEE'), 31, 11);
    add(IsoArt.planter(1), 32, 10.5); add(IsoArt.planter(2), 37, 10.5);
    add(IsoArt.planter(3), 0.2, 10.5); add(IsoArt.planter(4), 9, 10.5); add(IsoArt.planter(5), 46, 10.5); add(IsoArt.planter(6), 54.5, 10.5);
    add(IsoArt.crate(0), 14.6, 30); add(IsoArt.crate(1), 15.6, 30); add(IsoArt.crate(2), 16.6, 30);
    add(IsoArt.planter(7), 26.3, 30); add(IsoArt.planter(8), 36.7, 30);
    add(IsoArt.sign('TRAIN', '#2a6df4'), 17, 39.2);
    // benches with bins by them
    [[4, 12.2, 'x'], [33, 12.2, 'x'], [49, 12.2, 'x'], [6, 31.2, 'x'], [30, 31.2, 'x'], [48, 31.2, 'x']].forEach(([x, y, a]) => { if (free(x, y)) add(IsoArt.bench(a), x, y, { benchSeat: 1 }); });
    // the family garden: a picket fence, a hedge, a tree
    add(IsoArt.fence(3, 'x', 'picket'), 46, 29.4); add(IsoArt.fence(3, 'x', 'picket'), 51, 29.4); add(IsoArt.tree(91, 0), 54.5, 27); add(IsoArt.tree(92, 2), 46.2, 25.5);
    // home garden
    add(IsoArt.tree(5, 1), 0.2, 6); add(IsoArt.hedge(3, 'y'), 9.3, 6.5);
    // trees behind the blocks and in the gaps
    [[0.5, 1], [4, 0.5], [9, 1], [13, 1.5], [17, 2.5], [25, 1], [28, 1.2], [36, 0.8], [45, 1], [50, 0.8], [55, 1.5], [0.5, 20.5], [8.5, 21.5], [17, 21.5], [25.5, 20.5], [38.5, 21], [46, 21], [51, 21], [55, 21.5], [19.5, 45], [24.5, 46], [39, 46.5]].forEach(([x, y], i) => add(IsoArt.tree(200 + i, i % 4 === 1 ? 1 : i % 4 === 3 ? 2 : 0), x, y, { tree: 1 }));
    // the training ground fence (gate by the clubhouse door) and goals
    add(IsoArt.fence(8, 'x', 'mesh'), 10, 39.3); add(IsoArt.building({ key: 'tgate', kind: 'gate', w: 2, d: 0.6, axis: 'x', name: 'TRAINING' }), 8, 39, { gate: 1, b: { w: 2, d: 0.6 } }); add(IsoArt.fence(8, 'y', 'mesh'), 17.6, 40);
    add(IsoArt.furn('goal', { axis: 'y', face: 'E' }), 8.2, 42); add(IsoArt.furn('goal', { axis: 'y', face: 'W' }), 15.6, 42);
    [[11, 45], [12, 45.5], [13, 45], [14, 45.5]].forEach(([x, y]) => add(IsoArt.furn('cone', {}), x, y));
    // the park: railings with a gate, trees, benches
    add(IsoArt.fence(4, 'y', 'rail'), 45.6, 39); add(IsoArt.fence(4, 'y', 'rail'), 45.6, 44.2);
    add(IsoArt.building({ key: 'pgate', kind: 'gate', w: 1, d: 1.2, axis: 'y', name: 'PARK' }), 45.4, 42.9, { gate: 1, b: { w: 1, d: 1.2 } });
    [[48, 40], [54, 40], [55, 46], [47.5, 46.5], [50.5, 46.5], [54.5, 43.2]].forEach(([x, y], i) => add(IsoArt.tree(300 + i, i % 3 === 0 ? 2 : i % 3 === 1 ? 0 : 3), x, y, { tree: 1 }));
    add(IsoArt.bench('x'), 48.5, 42.2 + 3, { benchSeat: 1 }); add(IsoArt.bench('y'), 51.3, 40.5, { benchSeat: 1 });
    // stadium flags and forecourt
    add(IsoArt.lamp(), 26.2, 39.2, { lampPost: 1 }); add(IsoArt.lamp(), 37.2, 46.4, { lampPost: 1 });
    return { L, TL };
  }

  /** Where cars drive: lanes along the roads (dir +1 runs toward bigger x or y). */
  function lanes() {
    return [
      { axis: 'x', c: H1[0] + 0.9, dir: -1, stops: [V1[1] + 0.2, V2[1] + 0.2], road: H1 }, { axis: 'x', c: H1[0] + 2.9, dir: 1, stops: [V1[0] - 2.1, V2[0] - 2.1], road: H1, bus: 1 },
      { axis: 'x', c: H2[0] + 0.9, dir: -1, stops: [V1[1] + 0.2, V2[1] + 0.2], road: H2 }, { axis: 'x', c: H2[0] + 2.9, dir: 1, stops: [V1[0] - 2.1, V2[0] - 2.1], road: H2 },
      { axis: 'y', c: V1[0] + 0.9, dir: -1, stops: [H1[1] + 0.2, H2[1] + 0.2], road: V1 }, { axis: 'y', c: V1[0] + 2.9, dir: 1, stops: [H1[0] - 2.1, H2[0] - 2.1], road: V1 },
      { axis: 'y', c: V2[0] + 0.9, dir: -1, stops: [H1[1] + 0.2, H2[1] + 0.2], road: V2 }, { axis: 'y', c: V2[0] + 2.9, dir: 1, stops: [H1[0] - 2.1, H2[0] - 2.1], road: V2 },
    ];
  }

  // ---------------- the ground ----------------
  const GC = { [G]: '#5f9e48', [P]: '#c9c3b6', [R]: '#4a4e57', [Z]: '#4a4e57', [K]: '#d9cdb4', [S]: '#cdb98d', [WA]: '#3f7fbf', [F]: '#4a9a3c', [DK]: '#a8743a' };
  function ground(T, season) {
    const [cv, c] = Iso.canvas((W + D) * 16 + 4, (W + D) * 8 + 4);
    const ox = D * 16 + 2, oy = 2;
    const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= D) ? -1 : T[y * W + x];
    const snow = season === 'snow';
    for (let y = 0; y < D; y++) for (let x = 0; x < W; x++) {
      const t = T[y * W + x], sx = ox + (x - y) * 16, sy = oy + (x + y) * 8;
      const dia = [[sx, sy], [sx + 16, sy + 8], [sx, sy + 16], [sx - 16, sy + 8]];
      let base = GC[t];
      if (t === F) base = x % 2 ? '#4a9a3c' : '#55a746';
      if (snow && (t === G || t === F)) base = '#e9eef2';
      Iso.poly(c, dia, base);
      const h = s => Iso.H('g' + x + '.' + y, s);
      const pix = (n, cols) => { for (let i = 0; i < n; i++) { const u = h('u' + i), v = h('v' + i); const px = sx + Math.round((u - v) * 16), py = sy + Math.round((u + v) * 8); c.fillStyle = cols[i % cols.length]; c.fillRect(px, py, 1, 1); } };
      if (t === G) { pix(18, snow ? ['#ffffff', '#d8e2e8'] : ['#6cae52', '#548f40', '#6cae52', '#4f8a3c']); if (!snow && h('fl') < 0.12) pix(2, [['#ffffff', '#f1c40f', '#e74c3c'][Math.floor(h('fc') * 3)]]); if (!snow && h('tuft') < 0.3) { c.fillStyle = '#7cc062'; c.fillRect(sx - 2 + Math.round(h('tx') * 4), sy + 6, 1, 2); c.fillRect(sx + Math.round(h('tx') * 4), sy + 5, 1, 3); } }
      if (t === P) {
        Iso.line(c, sx - 8, sy + 4, sx + 8, sy + 12, '#b5ae9f'); Iso.line(c, sx + 8, sy + 4, sx - 8, sy + 12, '#b5ae9f');
        pix(6, ['#bdb6a8', '#d4cec2']);
        if (h('crack') < 0.12) { c.fillStyle = '#9e978a'; const cx = sx - 4 + Math.round(h('cx') * 8), cy = sy + 6 + Math.round(h('cy') * 4); c.fillRect(cx, cy, 2, 1); c.fillRect(cx + 2, cy + 1, 2, 1); c.fillRect(cx + 4, cy + 1, 1, 1); }
        if (snow) pix(12, ['#ffffff', '#e8eef2']);
      }
      if (t === K) { for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const u = (i + 0.5) / 4, v = (j + 0.5) / 4; const px = sx + Math.round((u - v) * 16), py = sy + Math.round((u + v) * 8); c.fillStyle = (i + j) % 2 ? '#cbbd9f' : '#e3d8c2'; c.fillRect(px - 2, py, 4, 1); } if (h('m') < 0.05) { c.fillStyle = '#c2b496'; c.fillRect(sx - 3, sy + 7, 6, 2); } }
      if (t === R || t === Z) { pix(14, ['#53575f', '#42464e', '#555a63']); if (h('patch') < 0.05) { c.fillStyle = '#3f434b'; c.fillRect(sx - 4, sy + 6, 7, 3); } }
      if (t === S) pix(10, ['#bba87d', '#ddc99c', '#a8956c']);
      if (t === WA) { pix(8, ['#5a97d1', '#3672b0']); }
      if (t === F) { pix(6, ['#5fb04f', '#3f8f35']); }
      // kerbs where the pavement meets the road
      if (t === P || t === K) {
        const edge = (a, b) => { Iso.line(c, a[0], a[1], b[0], b[1], '#ece7dc'); Iso.line(c, a[0], a[1] + 1, b[0], b[1] + 1, '#7d7666'); };
        const isR = v => v === R || v === Z;
        if (isR(at(x, y + 1))) edge([sx - 16, sy + 8], [sx, sy + 16]);
        if (isR(at(x + 1, y))) edge([sx, sy + 16], [sx + 16, sy + 8]);
        if (isR(at(x, y - 1))) edge([sx, sy], [sx + 16, sy + 8]);
        if (isR(at(x - 1, y))) edge([sx - 16, sy + 8], [sx, sy]);
      }
      if (t === G && (at(x, y + 1) === P || at(x + 1, y) === P)) { /* grass edge */ c.fillStyle = '#4f8a3c'; if (at(x, y + 1) === P) Iso.line(c, sx - 16, sy + 8, sx, sy + 16, '#4f8a3c'); if (at(x + 1, y) === P) Iso.line(c, sx, sy + 16, sx + 16, sy + 8, '#4f8a3c'); }
    }
    const P2 = (x, y) => [ox + Math.round((x - y) * 16), oy + Math.round((x + y) * 8)];
    const quad = (x0, y0, x1, y1, col) => Iso.poly(c, [P2(x0, y0), P2(x1, y0), P2(x1, y1), P2(x0, y1)], col);
    // zebra stripes: bars across the direction of traffic
    for (let y = 0; y < D; y++) for (let x = 0; x < W; x++) if (T[y * W + x] === Z) {
      const alongX = inR(y, H1) || inR(y, H2);
      for (let k = 0; k < 2; k++) { if (alongX) quad(x + 0.12 + k * 0.5, y + 0.08, x + 0.36 + k * 0.5, y + 0.92, '#e9e6dc'); else quad(x + 0.08, y + 0.12 + k * 0.5, x + 0.92, y + 0.36 + k * 0.5, '#e9e6dc'); }
    }
    // lane markings: dashed centre lines, yellow edge lines, stop lines
    const isJ = (x, y) => (inR(x, V1) || inR(x, V2)) && (inR(y, H1) || inR(y, H2));
    [H1, H2].forEach(Hh => { const m = Hh[0] + 2; for (let x = 0; x < W; x++) { if (isJ(x, m) || T[m * W + x] === Z) continue; quad(x + 0.1, m - 0.04, x + 0.55, m + 0.04, '#f4f1e4'); } [Hh[0] + 0.15, Hh[1] - 0.15].forEach(e => { for (let x = 0; x < W; x++) if (!isJ(x, Hh[0]) && T[Hh[0] * W + x] !== Z) quad(x, e - 0.03, x + 1, e + 0.03, '#d9b54a'); }); });
    [V1, V2].forEach(V => { const m = V[0] + 2; for (let y = 0; y < D; y++) { if (isJ(m, y) || T[y * W + m] === Z) continue; quad(m - 0.04, y + 0.1, m + 0.04, y + 0.55, '#f4f1e4'); } [V[0] + 0.15, V[1] - 0.15].forEach(e => { for (let y = 0; y < D; y++) if (!isJ(V[0], y) && T[y * W + V[0]] !== Z) quad(e - 0.03, y, e + 0.03, y + 1, '#d9b54a'); }); });
    // pitch lines at the training ground
    const lineQ = (x0, y0, x1, y1) => quad(x0, y0, x1, y1, '#eef6ee');
    lineQ(8.5, 40.3, 17.5, 40.38); lineQ(8.5, 47.62, 17.5, 47.7); lineQ(8.5, 40.3, 8.58, 47.7); lineQ(13, 40.3, 13.08, 47.7);
    // a little jetty on the pond
    quad(50.6, 42.2, 51.4, 44.6, '#a8743a'); for (let y = 42.4; y < 44.6; y += 0.3) quad(50.6, y, 51.4, y + 0.04, '#8a5a34');
    return { cv, ox, oy };
  }
  /** Soft shadows of buildings and trees, painted on the ground. */
  function shadows(gr, objs) {
    const c = gr.cv.getContext('2d');
    const P2 = (x, y) => [gr.ox + Math.round((x - y) * 16), gr.oy + Math.round((x + y) * 8)];
    c.globalAlpha = 0.22;
    objs.forEach(o => {
      if (o.b && o.b.kind !== 'gate') { const s = Math.min(3, (o.h || 40) / 26); Iso.poly(c, [P2(o.x + o.w, o.y), P2(o.x + o.w + s, o.y + 0.2), P2(o.x + o.w + s, o.y + o.d + 0.2), P2(o.x + o.w, o.y + o.d)], '#1b2a3a'); Iso.poly(c, [P2(o.x, o.y + o.d), P2(o.x + o.w, o.y + o.d), P2(o.x + o.w + s * 0.3, o.y + o.d + 0.35), P2(o.x + s * 0.3, o.y + o.d + 0.35)], '#1b2a3a'); }
      else if (o.tree) { const [sx, sy] = P2(o.x + 0.75, o.y + 0.55); Iso.disc(c, sx, sy, 10, '#1b2a3a'); }
      else if (o.lampPost) { const a = P2(o.x + 0.5, o.y + 0.5), b = P2(o.x + 1.4, o.y + 0.7); Iso.line(c, a[0], a[1], b[0], b[1], '#1b2a3a'); }
    });
    c.globalAlpha = 1;
  }

  /** The whole town for today. home: 'flat' | 'house' | 'villa'. */
  function build(o) {
    const T = tiles();
    const B = buildings(o.home);
    const objs = [];
    B.forEach(b => { objs.push({ x: b.x, y: b.y, w: b.w, d: b.d, h: b.h, b, loc: b.loc, solid: 'rect', key: b.key }); });
    const { L, TL } = props(T, B);
    L.forEach(p => { objs.push(Object.assign({ w: p.w || 1, d: p.d || 1, solid: p.r || p.wall ? (p.wall ? 'rect' : 'circle') : null }, p)); });
    const gr = ground(T, o.season);
    shadows(gr, objs);
    // doors you can use: the tile in front of each door
    const doors = B.filter(b => b.loc).map(b => b.door.face === 'y' ? { loc: b.loc, b, x: b.x + b.door.at, y: b.y + b.d + 0.45, face: 'y' } : { loc: b.loc, b, x: b.x + b.w + 0.45, y: b.y + b.door.at, face: 'x' });
    doors.push({ loc: 'park', x: 45.0, y: 43.5, face: 'x', gate: 1 }); doors.push({ loc: 'training', x: 9, y: 38.6, face: 'y', gate: 1 });
    // where people can be: costs for walking (pavements and crossings are cheap, roads dear)
    const cost = new Float32Array(W * D);
    for (let i = 0; i < W * D; i++) { const t = T[i]; cost[i] = t === P || t === K || t === Z ? 1 : t === S ? 1.2 : t === G || t === F ? 3 : t === R ? 40 : t === WA ? Infinity : 2; }
    objs.forEach(ob => { if (!ob.solid) return; const x0 = Math.floor(ob.x + (ob.solid === 'circle' ? 0.3 : 0)), y0 = Math.floor(ob.y + (ob.solid === 'circle' ? 0.3 : 0)), x1 = Math.ceil(ob.x + ob.w - (ob.solid === 'circle' ? 0.3 : 0)), y1 = Math.ceil(ob.y + ob.d - (ob.solid === 'circle' ? 0.3 : 0)); for (let y = Math.max(0, y0); y < Math.min(D, y1); y++) for (let x = Math.max(0, x0); x < Math.min(W, x1); x++) cost[y * W + x] = Infinity; });
    doors.forEach(d => { const i = Math.floor(d.y) * W + Math.floor(d.x); if (i >= 0 && i < W * D) cost[i] = 1; });
    return { kind: 'town', W, D, T, objs, ground: gr, doors, cost, lanes: lanes(), TL, H1, H2, V1, V2, water: (x, y) => T[Math.floor(y) * W + Math.floor(x)] === WA };
  }

  return { build, W, D, H1, H2, V1, V2, roadAt, codes: { G, P, R, Z, K, S, WA, F, DK } };
})();
