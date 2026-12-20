// PROTOTYPE - NOT FOR PRODUCTION
// Question: does moving and fighting as a sorcerer feel fluid and powerful enough that you want to keep going from Grade 4 toward Special Grade?
// Date: 2026-12-19
// world.js — zones (the overworld, the subway, a rooftop and building interiors): tiles, solids,
// props, buildings, doors, landmarks, spawn regions, and the pre-rendered isometric ground.
'use strict';

// Isometric projection: a tile is 32x16 px; z (height) is 14 px per unit.
const TW = 32, TH = 16, ZPX = 14;
const T = { GRASS: 0, ROAD: 1, WALK: 2, DIRT: 3, SAND: 4, WATER: 5, DEEP: 6, WOOD: 7, STONE: 8, FOREST: 9, CURSED: 10, LAVA: 11, RAIL: 12, TILEF: 13, ASH: 14, TATAMI: 15, CONC: 16, SHALLOW: 17, PATH: 18 };
const TILE_COL = {
  [T.GRASS]: ['#5fa14a', '#4f8e3e', '#6fb553'], [T.ROAD]: ['#4a4c57', '#42444e', '#53555f'], [T.WALK]: ['#a8a59a', '#9b988c', '#b4b1a6'],
  [T.DIRT]: ['#9c7a4f', '#8a6b43', '#ab8a5c'], [T.SAND]: ['#e8d49a', '#dcc68a', '#f0dea8'], [T.WATER]: ['#2a6fb5', '#2765a6', '#3279c2'],
  [T.DEEP]: ['#1d4f8f', '#1a4783', '#22599c'], [T.WOOD]: ['#a0683a', '#8f5b31', '#b07443'], [T.STONE]: ['#b3ab9b', '#a39b8b', '#c0b8a8'],
  [T.FOREST]: ['#3e7a35', '#356c2d', '#47873c'], [T.CURSED]: ['#3a2442', '#2f1c37', '#46304f'], [T.LAVA]: ['#d9531e', '#c2411a', '#f07a2a'],
  [T.RAIL]: ['#55504a', '#4a453f', '#615b54'], [T.TILEF]: ['#cfc9bd', '#c2bcb0', '#dad4c8'], [T.ASH]: ['#4a3d3a', '#403432', '#55473f'],
  [T.TATAMI]: ['#c8b874', '#bcab68', '#d3c47f'], [T.CONC]: ['#8d8f96', '#83858c', '#979aa1'], [T.SHALLOW]: ['#3fb3c4', '#38a6b6', '#4ac0d0'], [T.PATH]: ['#c7b48a', '#b9a67d', '#d1bf96'],
};
const BLOCKING_TILES = new Set([T.WATER, T.DEEP, T.LAVA]);

/** A zone: one map with its own tiles, solids, props and pre-rendered ground. */
function makeZone(id, w, h, opts = {}) {
  return Object.assign({
    id, w, h, tile: new Uint8Array(w * h), height: new Float32Array(w * h), solid: new Uint8Array(w * h),
    region: new Uint8Array(w * h), props: [], buildings: [], doors: [], marks: {}, spawns: [], decals: [],
    lights: [], npcSpots: [], ground: null, gx: 0, gy: 0, indoor: false, ambient: 'city', music: 'city', name: id,
  }, opts);
}
const REGIONS = ['Kagehara', 'Hollowpine Academy', 'Forest', 'Shopping District', 'Neighbourhood', 'Riverside', 'Abandoned Hospital', 'Cursed District', 'Volcano Ruins', 'Station Square', 'Training Grounds', 'Old Town', 'Ironside Yards', 'Terrace Paddies', 'Greystone Quarry', 'Lantern Graves'];
const R = { CITY: 0, SCHOOL: 1, FOREST: 2, SHOPS: 3, HOMES: 4, RIVER: 5, HOSPITAL: 6, CURSED: 7, VOLCANO: 8, STATION: 9, TRAINING: 10, OLDTOWN: 11, YARDS: 12, FIELDS: 13, QUARRY: 14, GRAVES: 15 };
/** The overworld's size in tiles (iteration 2 grew it from 120 x 120). */
const OW_W = 184, OW_H = 164;

const World = (() => {
  const zones = {};
  const idx = (z, x, y) => y * z.w + x;
  const inb = (z, x, y) => x >= 0 && y >= 0 && x < z.w && y < z.h;
  function setT(z, x, y, t) { if (inb(z, x, y)) z.tile[idx(z, x, y)] = t; }
  function getT(z, x, y) { return inb(z, x, y) ? z.tile[idx(z, x, y)] : T.DEEP; }
  function fillRect(z, x0, y0, x1, y1, t) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) setT(z, x, y, t); }
  function setRegion(z, x0, y0, x1, y1, r) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (inb(z, x, y)) z.region[idx(z, x, y)] = r; }
  function regionAt(z, x, y) { x = Math.floor(x); y = Math.floor(y); return inb(z, x, y) ? z.region[idx(z, x, y)] : 0; }
  /** Set (h > 0) or clear (h = 0) the solid tiles of a rectangle: a building falling or being rebuilt. */
  function solidArea(z, x, y, w, h, hgt) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { if (!inb(z, i, j)) continue; const k = idx(z, i, j); z.solid[k] = hgt > 0 ? 1 : 0; z.height[k] = hgt; } }
  function setSolid(z, x, y, h) { if (!inb(z, x, y)) return; const i = idx(z, x, y); z.solid[i] = 1; z.height[i] = Math.max(z.height[i], h); }
  function free(z, x, y) { if (!inb(z, x, y)) return false; const i = idx(z, x, y); return !z.solid[i] && !BLOCKING_TILES.has(z.tile[i]); }

  /** Buildings are solid boxes; render.js caches a sprite for each from this description. */
  function building(z, x, y, w, h, hgt, kind, opts = {}) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) setSolid(z, i, j, 99);
    const b = Object.assign({ type: 'building', x, y, w, h, hgt, kind, seed: (x * 31 + y * 17) | 0 }, opts);
    z.buildings.push(b);
    if (opts.door) {
      const d = opts.door; // door on the front (y + h side) or the right (x + w side)
      const dx = d.side === 'right' ? x + w : x + (d.at ?? Math.floor(w / 2));
      const dy = d.side === 'right' ? y + (d.at ?? Math.floor(h / 2)) : y + h;
      z.doors.push({ x: dx + 0.5, y: dy + 0.5, to: d.to, tx: d.tx, ty: d.ty, label: d.label, b, side: d.side || 'front' });
      b.doorAt = { side: d.side || 'front', at: d.side === 'right' ? dy - y : dx - x };
    }
    return b;
  }
  /** Props: trees, cars, crates... `hp` makes a prop destructible; `h` is its standable height. */
  function prop(z, kind, x, y, o = {}) {
    const p = Object.assign({ type: 'prop', kind, x: x + 0.5, y: y + 0.5, w: 1, h: 1, hp: 0, hgt: 0.8, alive: true, seed: hash2(x, y, 9) }, PROP_DEFS[kind] || {}, o);
    p.tx = x; p.ty = y;
    if (p.solid !== false) for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) setSolid(z, x + i, y + j, p.hgt);
    z.props.push(p);
    if (p.light) z.lights.push({ x: p.x, y: p.y, r: p.light, col: p.lightCol || '#ffd890', prop: p });
    return p;
  }
  const PROP_DEFS = {
    // hp > 0: breakable (x tune.propHp). topple: falls over when broken. explode: chance it blows up.
    tree: { hgt: 99, solid: true, hp: 90, debris: '#3e7a35', topple: true }, sakura: { hgt: 99, hp: 80, debris: '#f39bb6', topple: true }, pine: { hgt: 99, hp: 90, debris: '#2e5a35', topple: true },
    palm: { hgt: 99, hp: 70, debris: '#4e9a3e', topple: true }, deadtree: { hgt: 99, hp: 50, debris: '#4a3a2a', topple: true },
    bush: { hgt: 0.6, hp: 20, debris: '#3e7a35' }, crate: { hgt: 0.9, hp: 30, debris: '#a0683a', loot: 0.25 }, barrel: { hgt: 0.9, hp: 25, debris: '#6a4a2a', loot: 0.2, explode: 0.3 },
    car: { w: 2, h: 1, hgt: 0.9, hp: 140, debris: '#c0392b' }, carv: { w: 1, h: 2, hgt: 0.9, hp: 140, debris: '#2e6fbf' },
    vending: { hgt: 1.6, hp: 60, debris: '#d04040', light: 1.6, lightCol: '#a0e0ff', loot: 0.6 }, lamp: { hgt: 2.4, hp: 40, light: 3.2, debris: '#555', topple: true },
    bench: { hgt: 0.5, hp: 25, debris: '#8f5b31' }, sign: { hgt: 1.2, hp: 25, debris: '#e8b84a' }, fence: { hgt: 0.8, hp: 15, debris: '#9b988c' },
    rock: { hgt: 0.8, hp: 60, debris: '#8a8680' }, boulder: { hgt: 1.4, hp: 150, w: 1, h: 1, debris: '#7a7670' }, torii: { hgt: 99, solid: false, hp: 160, debris: '#c0392b', topple: true }, lantern: { hgt: 1.2, hp: 30, light: 2.6, lightCol: '#ffb060', debris: '#b3ab9b' },
    shrine: { hgt: 1.4, hp: 0, light: 2.5, lightCol: '#9ad0ff', interact: 'rest' }, dummy: { hgt: 0.01, solid: false }, pillar: { hgt: 99, hp: 180, debris: '#8a8680', topple: true }, rubble: { hgt: 0.5, hp: 20, debris: '#666' },
    // iteration 4: almost everything breaks now (trains and tanks take a lot)
    train: { w: 6, h: 1, hgt: 99, hp: 600, debris: '#8a96a8' }, ac: { hgt: 1, hp: 50, debris: '#aaa' }, tank: { hgt: 99, hp: 400, debris: '#6a7a6a', explode: 0.5 }, counter: { w: 2, h: 1, hgt: 1, hp: 50, debris: '#a0683a' }, shelf: { hgt: 99, hp: 45, debris: '#8f5b31', loot: 0.3 }, bed: { w: 1, h: 2, hgt: 0.5, hp: 30, debris: '#d8d0e0' },
    vent: { hgt: 0.6, hp: 0, solid: false, light: 2, lightCol: '#ff6a2a' }, clue: { hgt: 0, solid: false, interact: 'clue', light: 1.5, lightCol: '#c070ff' },
    finger: { hgt: 0, solid: false, interact: 'finger', light: 1.4, lightCol: '#ff4060' }, catbox: { hgt: 0, solid: false, interact: 'cat' }, rift: { hgt: 0, solid: false, light: 3, lightCol: '#c040ff' },
    stall: { w: 2, h: 1, hgt: 1.1, hp: 80, debris: '#c8a070', light: 2.5, lightCol: '#ffcf70' }, flower: { hgt: 0, solid: false }, grassTuft: { hgt: 0, solid: false }, lily: { hgt: 0, solid: false },
    cone: { hgt: 0.4, hp: 8, debris: '#f07a2a' }, trash: { hgt: 0.7, hp: 18, debris: '#3a5a3a', loot: 0.15 }, bike: { hgt: 0.6, hp: 20, debris: '#c0392b' },
    // iteration 2: the bigger map's props
    container: { w: 2, h: 1, hgt: 1.6, hp: 220, debris: '#2e6fbf' }, crane: { hgt: 99, hp: 260, debris: '#e8b84a', topple: true }, gas: { hgt: 1, hp: 30, debris: '#c0392b', explode: 1 },
    pipe: { w: 2, h: 1, hgt: 0.9, hp: 90, debris: '#7a7468' }, tomb: { hgt: 1.1, hp: 50, debris: '#9a968c' }, jizo: { hgt: 0.9, hp: 40, debris: '#a8a498' },
    haystack: { hgt: 1, hp: 25, debris: '#d8b860' }, scarecrow: { hgt: 1.6, hp: 20, debris: '#8a6a3a', topple: true }, pole: { hgt: 99, hp: 60, debris: '#6a5a4a', topple: true },
    barrier: { hgt: 0.9, hp: 70, debris: '#b8b0a0' }, stonelamp: { hgt: 1.3, hp: 60, light: 2.4, lightCol: '#ffb060', debris: '#9a968c' }, ore: { hgt: 0.8, hp: 50, debris: '#6a8ab0', loot: 0.5 },
  };

  // ---------------------------------------------------------------------------------------
  // The overworld: an original layout. Hollowpine Academy on the forested hill (north-west), the
  // city grid (north-east), a river through the middle, the neighbourhood (south), the
  // forest (west), the abandoned hospital (south-west) and the cursed district (south-east).
  // Iteration 2 adds Old Town and Ironside Yards to the east, and the paddies, the quarry and
  // Lantern Graves along a new southern strip.
  function buildOverworld() {
    const z = makeZone('overworld', OW_W, OW_H, { name: 'Kagehara', ambient: 'city', music: 'city' });
    const H = (x, y, s) => hash2(x, y, s);
    fillRect(z, 0, 0, OW_W - 1, OW_H - 1, T.GRASS);
    setRegion(z, 0, 0, OW_W - 1, OW_H - 1, R.CITY);
    // forest band west and north-west
    fillRect(z, 0, 0, 40, 119, T.FOREST); setRegion(z, 0, 40, 40, 119, R.FOREST);
    // Hollowpine Academy plateau
    fillRect(z, 6, 6, 40, 36, T.GRASS); setRegion(z, 4, 4, 42, 38, R.SCHOOL);
    fillRect(z, 12, 12, 32, 26, T.STONE); // courtyard
    fillRect(z, 21, 27, 23, 52, T.PATH); // path down the hill to the city road
    fillRect(z, 8, 28, 19, 35, T.DIRT); setRegion(z, 8, 28, 19, 35, R.TRAINING); // training ground
    // river: runs north to south through x ~ 44-48, then bends east along y ~ 60-63
    for (let y = 0; y < 120; y++) {
      const cx = y < 58 ? 46 + Math.round(Math.sin(y * 0.12) * 1.5) : 46;
      if (y < 61) { for (let x = cx - 2; x <= cx + 2; x++) setT(z, x, y, Math.abs(x - cx) <= 1 ? T.DEEP : T.SHALLOW); setT(z, cx - 3, y, T.SAND); setT(z, cx + 3, y, T.SAND); }
    }
    for (let x = 44; x < OW_W; x++) { const cy = 62 + Math.round(Math.sin(x * 0.1) * 1.2); for (let y = cy - 2; y <= cy + 2; y++) setT(z, x, y, Math.abs(y - cy) <= 1 ? T.DEEP : T.SHALLOW); setT(z, x, cy - 3, T.SAND); setT(z, x, cy + 3, T.SAND); }
    setRegion(z, 41, 0, 52, 66, R.RIVER); setRegion(z, 52, 57, OW_W - 1, 67, R.RIVER);
    // city grid north-east: roads every 12 tiles
    fillRect(z, 52, 2, 118, 56, T.WALK);
    setRegion(z, 52, 2, 118, 56, R.CITY); setRegion(z, 76, 2, 100, 30, R.SHOPS); setRegion(z, 100, 34, 118, 56, R.STATION);
    for (let gx = 52; gx <= 118; gx += 12) fillRect(z, gx, 2, gx + 2, 56, T.ROAD);
    for (let gy = 2; gy <= 56; gy += 12) fillRect(z, 52, gy, 118, gy + 2, T.ROAD);
    // main road from the school path across a bridge into the city
    fillRect(z, 20, 50, 54, 52, T.ROAD); for (let x = 42; x <= 50; x++) fillRect(z, x, 50, x, 52, T.WOOD);
    // bridge south across the east river
    for (let y = 57; y <= 67; y++) fillRect(z, 76, y, 78, y, T.WOOD);
    for (let y = 57; y <= 67; y++) fillRect(z, 100, y, 102, y, T.WOOD);
    // neighbourhood south
    fillRect(z, 52, 68, 96, 104, T.GRASS); setRegion(z, 52, 68, 96, 104, R.HOMES);
    for (let gy = 68; gy <= 104; gy += 9) fillRect(z, 52, gy, 96, gy + 1, T.ROAD);
    fillRect(z, 76, 68, 78, 104, T.ROAD);
    // abandoned hospital south-west, in the forest edge
    fillRect(z, 22, 84, 44, 104, T.CONC); setRegion(z, 20, 82, 46, 106, R.HOSPITAL);
    fillRect(z, 32, 53, 34, 84, T.PATH); // forest trail to the hospital
    // cursed district south-east
    fillRect(z, 98, 68, 119, 119, T.CURSED); fillRect(z, 52, 106, 119, 119, T.CURSED);
    setRegion(z, 97, 68, 119, 119, R.CURSED); setRegion(z, 52, 106, 119, 119, R.CURSED);
    fillRect(z, 100, 66, 102, 104, T.ROAD);
    fillRect(z, 104, 98, 118, 118, T.ASH); setRegion(z, 103, 97, 119, 119, R.VOLCANO);
    for (let i = 0; i < 26; i++) { const x = 105 + Math.floor(H(i, 1, 5) * 13), y = 99 + Math.floor(H(i, 2, 5) * 18); setT(z, x, y, T.LAVA); }
    fillRect(z, 70, 108, 84, 118, T.STONE); // the Ash King's ruined altar plaza
    // pond in the forest
    for (let y = 58; y < 70; y++) for (let x = 8; x < 22; x++) { const d = ((x - 15) ** 2) / 36 + ((y - 64) ** 2) / 25; if (d < 0.55) setT(z, x, y, T.DEEP); else if (d < 1) setT(z, x, y, T.SHALLOW); else if (d < 1.3) setT(z, x, y, T.SAND); }
    fillRect(z, 2, 74, 12, 80, T.DIRT); // forest clearing (relic glutton lair)

    // ---- Hollowpine Academy buildings (dark timber, tiled roofs) ----
    building(z, 14, 6, 14, 5, 3.2, 'temple', { roof: '#2b2f3e', wall: '#6a3b24', trim: '#c9a94b', door: { side: 'front', to: 'hall', tx: 7, ty: 10, label: 'Main Hall' } });
    building(z, 33, 12, 5, 8, 2.4, 'temple', { roof: '#2b2f3e', wall: '#7a4a2a', trim: '#c9a94b', door: { side: 'right', to: 'infirmary', tx: 6, ty: 8, label: 'Infirmary' } });
    building(z, 6, 12, 5, 9, 2.4, 'temple', { roof: '#2b2f3e', wall: '#7a4a2a', trim: '#c9a94b', door: { side: 'right', to: 'dorm', tx: 6, ty: 8, label: 'Dormitory' } });
    building(z, 26, 29, 7, 4, 2.2, 'temple', { roof: '#3a2a2a', wall: '#6a3b24', trim: '#c9a94b', door: { side: 'front', to: 'dojo', tx: 7, ty: 9, label: 'Dojo' } });
    prop(z, 'torii', 21, 37); prop(z, 'torii', 21, 27);
    prop(z, 'shrine', 18, 14); z.marks.schoolShrine = { x: 18.5, y: 15.5 };
    for (const [x, y] of [[12, 12], [32, 12], [12, 26], [32, 26]]) prop(z, 'lantern', x, y);
    for (const [x, y] of [[10, 30], [13, 31], [16, 30]]) prop(z, 'dummy', x, y);
    for (let i = 0; i < 9; i++) prop(z, 'sakura', 7 + Math.floor(H(i, 3, 1) * 30), i % 2 ? 37 + (i % 3) : 4 - (i % 3));
    z.marks.schoolSpawn = { x: 22.5, y: 20.5 }; z.marks.courtyard = { x: 22, y: 19 }; z.marks.training = { x: 13, y: 31 };
    z.marks.tutorialCurse = { x: 19.5, y: 17.5 };

    // ---- City blocks: buildings between roads ----
    const signs = ['RAMEN', 'KONBINI', 'ARCADE', 'HOTEL', 'BOOKS', 'KARAOKE', 'CAFE', 'PHARMACY', 'BANK', 'SUSHI', 'MANGA', 'GYM'];
    let si = 0;
    for (let bx = 55; bx < 118; bx += 12) for (let by = 5; by < 56; by += 12) {
      const r = H(bx, by, 11);
      if (bx === 67 && by === 17) { z.marks.park = { x: bx + 4.5, y: by + 4.5 }; fillRect(z, bx, by, bx + 8, by + 8, T.GRASS); for (let i = 0; i < 6; i++) prop(z, 'tree', bx + 1 + Math.floor(H(i, bx, 2) * 7), by + 1 + Math.floor(H(by, i, 3) * 7)); prop(z, 'bench', bx + 4, by + 4); prop(z, 'lamp', bx + 2, by + 6); continue; }
      const tall = r > 0.5 ? 4 + Math.floor(r * 4) : 2.5 + r * 2;
      const shop = z.region[idx(z, bx, by)] === R.SHOPS;
      const cols = ['#c9c2b6', '#9fb3c8', '#d6b59a', '#b8c4a2', '#c7a3a8', '#a8a3c7', '#d9d2c0'];
      const wall = cols[Math.floor(H(bx, by, 4) * cols.length)];
      if (r < 0.75 || shop) {
        building(z, bx + 1, by + 1, 4, 3, tall, 'city', { wall, roof: shade(wall, -0.35), sign: shop || r < 0.4 ? signs[si++ % signs.length] : null, neon: shop });
        building(z, bx + 5, by + 5, 4, 4, Math.max(2.5, tall - 1.5), 'city', { wall: cols[(si + 3) % cols.length], roof: '#6a6a74', sign: null });
        prop(z, 'vending', bx + 6, by + 1); prop(z, 'lamp', bx, by + 9); if (r > 0.3) prop(z, 'trash', bx + 1, by + 6);
        if (r > 0.55) prop(z, 'bike', bx + 2, by + 6);
      } else {
        building(z, bx + 1, by + 1, 8, 8, 6 + r * 3, 'tower', { wall: '#8fa3b8', roof: '#4a5564', sign: null });
      }
    }
    // shops with real interiors
    building(z, 80, 21, 5, 4, 2.6, 'city', { wall: '#f4f2ea', roof: '#3a8a4a', sign: 'KONBINI', neon: true, door: { side: 'front', to: 'konbini', tx: 6, ty: 9, label: 'Konbini' } });
    building(z, 92, 21, 5, 4, 3, 'city', { wall: '#5a4a3a', roof: '#2b2f3e', sign: 'ARMORY', neon: true, door: { side: 'front', to: 'armory', tx: 6, ty: 9, label: 'Cursed Tools' } });
    building(z, 104, 21, 6, 5, 9, 'tower', { wall: '#7a8aa0', roof: '#3a4554', sign: 'TOWER', door: { side: 'front', to: 'rooftop', tx: 10, ty: 18, label: 'Stairs to the roof' } });
    building(z, 56, 45, 5, 4, 2.6, 'city', { wall: '#3a3040', roof: '#1d1a24', sign: 'BAR', neon: true, door: { side: 'front', to: 'blackmarket', tx: 6, ty: 9, label: 'Back Room' } });
    // station square with the subway entrance
    fillRect(z, 104, 38, 116, 52, T.TILEF);
    building(z, 108, 40, 5, 3, 1.4, 'station', { wall: '#3a4a6a', roof: '#2a2a38', sign: 'METRO', neon: true, door: { side: 'front', to: 'subway', tx: 6, ty: 6, label: 'Subway' } });
    z.marks.station = { x: 110.5, y: 45.5 };
    for (let i = 0; i < 4; i++) prop(z, 'lamp', 105 + i * 3, 50);
    // cars along the roads
    for (let i = 0; i < 26; i++) {
      const hor = H(i, 5, 7) > 0.5;
      if (hor) { const gy = 2 + 12 * Math.floor(H(i, 6, 7) * 5); const x = 54 + Math.floor(H(i, 7, 7) * 60); if (free(z, x, gy) && free(z, x + 1, gy)) prop(z, 'car', x, gy, { col: pick2(i) }); }
      else { const gx = 52 + 12 * Math.floor(H(i, 8, 7) * 6); const y = 4 + Math.floor(H(i, 9, 7) * 50); if (free(z, gx, y) && free(z, gx, y + 1)) prop(z, 'carv', gx, y, { col: pick2(i + 3) }); }
    }
    function pick2(i) { return ['#c0392b', '#2e6fbf', '#e8e2d0', '#2a2a30', '#e8b84a', '#4e9a54'][Math.floor(hash2(i, 1, 1) * 6)]; }
    for (let i = 0; i < 18; i++) { const x = 53 + Math.floor(H(i, 10, 3) * 64), y = 3 + Math.floor(H(i, 11, 3) * 52); if (getT(z, x, y) === T.WALK && free(z, x, y)) prop(z, ['crate', 'cone', 'trash', 'bench', 'sign'][Math.floor(H(i, 12, 3) * 5)], x, y); }
    // street food stalls in the shopping district
    prop(z, 'stall', 78, 15, { col: '#c0392b' }); prop(z, 'stall', 86, 15, { col: '#2e6fbf' });
    z.marks.ramenStall = { x: 79, y: 16.6 };

    // ---- Neighbourhood houses (small, pitched roofs, gardens) ----
    let hi = 0;
    for (let hx = 54; hx < 95; hx += 6) for (let hy = 70; hy < 104; hy += 9) {
      if (hx >= 74 && hx <= 79) continue;
      const roofs = ['#8a3a2a', '#2f4a6a', '#3a5a3a', '#5a3a5a', '#7a5a2a'];
      const r = H(hx, hy, 8);
      building(z, hx, hy + 2, 4, 4, 2, 'house', { wall: ['#efe6d2', '#e4d6bd', '#d9e0e6', '#f0dccf'][hi % 4], roof: roofs[Math.floor(r * roofs.length)], door: hi === 4 ? { side: 'front', to: 'house', tx: 6, ty: 8, label: 'Home' } : null });
      if (r > 0.4) prop(z, 'tree', hx + 4, hy + 2); if (r < 0.5) prop(z, 'fence', hx + 4, hy + 5); prop(z, 'flower', hx + 1, hy + 6);
      hi++;
    }
    z.marks.catOwner = { x: 66.5, y: 87.5 }; z.marks.catSpot = { x: 90.5, y: 100.5 };
    prop(z, 'catbox', 90, 100);

    // ---- Forest: trees everywhere except paths and clearings ----
    for (let y = 0; y < 120; y++) for (let x = 0; x < 42; x++) {
      const t = getT(z, x, y);
      if (t !== T.FOREST || !free(z, x, y)) continue;
      const r = H(x, y, 21);
      if (r < 0.34 && !(x >= 31 && x <= 35) && !(y >= 49 && y <= 53)) prop(z, y < 40 ? (r < 0.1 ? 'sakura' : 'pine') : r < 0.12 ? 'deadtree' : 'tree', x, y);
      else if (r < 0.42) prop(z, 'bush', x, y); else if (r < 0.5) prop(z, 'grassTuft', x, y);
    }
    for (let i = 0; i < 12; i++) prop(z, 'lily', 10 + Math.floor(H(i, 3, 9) * 10), 61 + Math.floor(H(i, 4, 9) * 6));
    z.marks.lair = { x: 7, y: 77 };
    for (const [x, y] of [[26, 58], [12, 46], [36, 70]]) prop(z, 'clue', x, y);
    z.marks.clues = [[26.5, 58.5], [12.5, 46.5], [36.5, 70.5]];
    prop(z, 'shrine', 31, 47); z.marks.forestShrine = { x: 31.5, y: 48.5 };

    // ---- Hospital ruins ----
    building(z, 26, 86, 14, 6, 4.5, 'ruin', { wall: '#b8b4a8', roof: '#6a6660', broken: true });
    building(z, 26, 96, 5, 5, 3, 'ruin', { wall: '#a8a498', roof: '#5a5650', broken: true });
    for (let i = 0; i < 14; i++) { const x = 22 + Math.floor(H(i, 1, 13) * 22), y = 84 + Math.floor(H(i, 2, 13) * 20); if (free(z, x, y)) prop(z, H(i, 3, 13) < 0.6 ? 'rubble' : 'barrel', x, y); }
    z.marks.hospital = { x: 35, y: 94 };

    // ---- Cursed district: ruined towers, dead trees, rifts ----
    for (let i = 0; i < 16; i++) {
      const x = 99 + Math.floor(H(i, 1, 17) * 17), y = 70 + Math.floor(H(i, 2, 17) * 26);
      if (free(z, x, y) && free(z, x + 2, y + 2) && free(z, x + 1, y + 1)) building(z, x, y, 3, 3, 2 + H(i, 3, 17) * 5, 'ruin', { wall: '#4a3a4a', roof: '#2a1f2e', broken: true });
    }
    for (let i = 0; i < 30; i++) { const x = 52 + Math.floor(H(i, 4, 17) * 66), y = 68 + Math.floor(H(i, 5, 17) * 50); if (z.region[idx(z, x, y)] === R.CURSED && free(z, x, y)) prop(z, H(i, 6, 17) < 0.5 ? 'deadtree' : 'rubble', x, y); }
    for (let i = 0; i < 12; i++) { const x = 105 + Math.floor(H(i, 7, 19) * 12), y = 100 + Math.floor(H(i, 8, 19) * 16); if (free(z, x, y)) prop(z, H(i, 9, 19) < 0.5 ? 'vent' : 'boulder', x, y); }
    z.marks.volcano = { x: 111, y: 108 }; z.marks.sukunaShrine = { x: 77, y: 112 };
    building(z, 74, 108, 6, 3, 4, 'shrine', { wall: '#3a1418', roof: '#1a0a0c', trim: '#8a1a24' });
    prop(z, 'shrine', 100, 70); z.marks.cursedShrine = { x: 100.5, y: 71.5 };
    prop(z, 'shrine', 58, 57); z.marks.cityShrine = { x: 58.5, y: 58.5 };
    // ash relics hidden around the map
    z.marks.fingers = [[3, 3], [117, 3], [3, 116], [60, 116], [94, 45]];
    for (const [x, y] of z.marks.fingers) {
      z.props = z.props.filter(p => !(p.tx === x && p.ty === y));
      z.solid[idx(z, x, y)] = 0; z.height[idx(z, x, y)] = 0; if (BLOCKING_TILES.has(getT(z, x, y))) setT(z, x, y, T.DIRT);
      prop(z, 'finger', x, y);
    }
    // lamps along the main roads for night light
    for (let x = 24; x < 44; x += 5) prop(z, 'lamp', x, 49);
    for (let x = 56; x < 118; x += 8) for (let y of [5, 29, 53]) if (free(z, x, y)) prop(z, 'lamp', x, y);

    buildEast(z); buildSouth(z);

    // spawn regions for roaming curses: [region, kinds by weight, min grade-ish level]
    z.spawns = [
      { region: R.CITY, kinds: ['flyhead', 'flyhead', 'crawler', 'crawler', 'spitter', 'grinner'] },
      { region: R.SHOPS, kinds: ['flyhead', 'crawler', 'spitter'] },
      { region: R.STATION, kinds: ['crawler', 'spitter', 'grinner', 'lanky'] },
      { region: R.HOMES, kinds: ['flyhead', 'crawler', 'crawler', 'grinner'] },
      { region: R.RIVER, kinds: ['flyhead', 'spitter'] },
      { region: R.FOREST, kinds: ['crawler', 'crawler', 'grinner', 'spitter', 'lanky'] },
      { region: R.HOSPITAL, kinds: ['grinner', 'lanky', 'spitter', 'curseuser', 'warden'] },
      { region: R.CURSED, kinds: ['lanky', 'grinner', 'curseuser', 'lanky', 'spitter', 'warden'] },
      { region: R.VOLCANO, kinds: ['sentry', 'lanky', 'curseuser'] },
      { region: R.OLDTOWN, kinds: ['flyhead', 'crawler', 'grinner', 'lanky', 'sentry'] },
      { region: R.YARDS, kinds: ['grinner', 'spitter', 'curseuser', 'lanky', 'crawler', 'warden'] },
      { region: R.FIELDS, kinds: ['crawler', 'flyhead', 'spitter', 'grinner'] },
      { region: R.QUARRY, kinds: ['grinner', 'sentry', 'lanky', 'spitter'] },
      { region: R.GRAVES, kinds: ['lanky', 'curseuser', 'transfigured', 'grinner', 'flyhead', 'warden'] },
    ];
    z.npcSpots = { sidewalks: collect(z, t => t === T.WALK, 400), school: collectRegion(z, R.SCHOOL, T.STONE, 80), homes: collect(z, t => t === T.ROAD, 200, R.HOMES) };
    return z;
  }
  // ---- Iteration 2: the east (Old Town, Ironside Yards) ------------------------------------
  function buildEast(z) {
    const H = (x, y, s) => hash2(x, y, s);
    // Old Town: stone lanes, a temple and its pagoda, a market avenue, old houses
    setRegion(z, 120, 0, OW_W - 1, 56, R.OLDTOWN);
    fillRect(z, 118, 26, OW_W - 2, 28, T.PATH); fillRect(z, 150, 2, 152, 56, T.PATH);
    fillRect(z, 158, 4, 180, 22, T.STONE); fillRect(z, 136, 4, 148, 16, T.STONE);
    building(z, 163, 7, 11, 6, 3.6, 'temple', { roof: '#2a2026', wall: '#7a3a24', trim: '#d8b048' });
    building(z, 140, 6, 4, 4, 6.5, 'temple', { roof: '#2a2026', wall: '#8a4a2a', trim: '#d8b048' }); // the pagoda
    for (const x of [160, 178]) for (const y of [6, 20]) prop(z, 'stonelamp', x, y);
    for (let i = 0; i < 10; i++) { const x = 156 + Math.floor(H(i, 1, 31) * 24), y = 14 + Math.floor(H(i, 2, 31) * 6); if (free(z, x, y)) prop(z, 'sakura', x, y); }
    for (let i = 0; i < 6; i++) prop(z, 'jizo', 159 + i * 2, 21);
    prop(z, 'torii', 151, 22); prop(z, 'torii', 151, 34); prop(z, 'torii', 168, 23);
    const stallCols = ['#c0392b', '#2e6fbf', '#e8b84a', '#4e9a54', '#8a4a9a'];
    for (let x = 122; x < 148; x += 4) { if (free(z, x, 23) && free(z, x + 1, 23)) prop(z, 'stall', x, 23, { col: stallCols[(x >> 2) % 5] }); if (free(z, x, 30) && free(z, x + 1, 30)) prop(z, 'stall', x, 30, { col: stallCols[(x >> 2) % 5 + 1 > 4 ? 0 : (x >> 2) % 5 + 1] }); }
    for (let x = 120; x < 182; x += 6) { prop(z, 'lantern', x, 25); prop(z, 'lantern', x + 3, 29); }
    let k = 0;
    for (let hx = 156; hx < 180; hx += 6) for (let hy = 32; hy < 54; hy += 7) building(z, hx, hy, 4, 4, 2.2, 'house', { wall: ['#e8dcc0', '#d8c8a8', '#efe6d2'][k++ % 3], roof: ['#3a2a2a', '#4a3a2a', '#2a3040'][k % 3] });
    for (let hx = 122; hx < 146; hx += 6) for (let hy = 36; hy < 54; hy += 8) if (!(hx >= 128 && hx <= 138 && hy >= 40)) building(z, hx, hy, 4, 4, 2.2, 'house', { wall: '#e4d6bd', roof: '#5a2a24' });
    for (let y = 40; y < 52; y++) for (let x = 128; x < 140; x++) { const d = ((x - 134) ** 2) / 30 + ((y - 46) ** 2) / 22; if (d < 0.6) setT(z, x, y, T.DEEP); else if (d < 1) setT(z, x, y, T.SHALLOW); else if (d < 1.25) setT(z, x, y, T.STONE); }
    for (let i = 0; i < 8; i++) prop(z, 'lily', 131 + Math.floor(H(i, 3, 33) * 6), 44 + Math.floor(H(i, 4, 33) * 4));
    prop(z, 'shrine', 154, 30); z.marks.oldtownShrine = { x: 154.5, y: 31.5 };
    z.marks.oldtown = { x: 168, y: 18 };
    // bridges over the river to the yards
    for (let y = 57; y <= 67; y++) fillRect(z, 150, y, 152, y, T.WOOD);
    for (let y = 57; y <= 67; y++) fillRect(z, 128, y, 130, y, T.WOOD);
    // Ironside Yards: concrete, container stacks, cranes, factories, gas tanks
    fillRect(z, 120, 68, OW_W - 1, 119, T.CONC); setRegion(z, 120, 68, OW_W - 1, 119, R.YARDS);
    fillRect(z, 102, 80, OW_W - 2, 82, T.ROAD); fillRect(z, 150, 68, 152, 119, T.ROAD); fillRect(z, 128, 68, 130, 80, T.ROAD);
    const cc = ['#2e6fbf', '#c0392b', '#4e9a54', '#e8b84a', '#8a4a2a', '#2a5a6a'];
    for (let y = 70; y < 118; y += 3) for (let x = 132; x < 148; x += 3) if (y !== 79 && y !== 82 && H(x, y, 35) < 0.7 && free(z, x, y) && free(z, x + 1, y)) prop(z, 'container', x, y, { col: cc[Math.floor(H(x, y, 36) * cc.length)] });
    for (let y = 86; y < 118; y += 3) for (let x = 121; x < 128; x += 3) if (H(x, y, 37) < 0.6 && free(z, x, y) && free(z, x + 1, y)) prop(z, 'container', x, y, { col: cc[Math.floor(H(x, y, 38) * cc.length)] });
    building(z, 156, 70, 10, 7, 5, 'city', { wall: '#8a8478', roof: '#4a4a50', sign: 'IRONSIDE' });
    building(z, 168, 86, 12, 8, 4, 'city', { wall: '#7a7468', roof: '#3a3a40' });
    building(z, 156, 98, 8, 10, 4.5, 'city', { wall: '#9a9488', roof: '#4a4a50' });
    building(z, 176, 72, 2, 2, 9, 'tower', { wall: '#6a6460', roof: '#3a3430' }); building(z, 170, 100, 2, 2, 8, 'tower', { wall: '#6a6460', roof: '#3a3430' });
    for (const [x, y] of [[138, 100], [126, 84], [146, 112]]) if (free(z, x, y)) prop(z, 'crane', x, y);
    for (const [x, y] of [[167, 78], [168, 78], [169, 79], [166, 96], [167, 96], [176, 110], [177, 110], [178, 111]]) if (free(z, x, y)) prop(z, 'gas', x, y);
    for (const [x, y] of [[156, 84], [158, 88], [172, 96], [160, 112], [172, 114]]) if (free(z, x, y) && free(z, x + 1, y)) prop(z, 'pipe', x, y);
    for (let x = 104; x < 182; x += 4) { if (free(z, x, 79)) prop(z, 'barrier', x, 79); if (x % 8 === 0) prop(z, 'lamp', x, 83); }
    for (let i = 0; i < 30; i++) { const x = 153 + Math.floor(H(i, 1, 39) * 29), y = 84 + Math.floor(H(i, 2, 39) * 34); if (getT(z, x, y) === T.CONC && free(z, x, y)) prop(z, ['barrel', 'crate', 'barrel', 'trash', 'cone'][Math.floor(H(i, 3, 39) * 5)], x, y); }
    prop(z, 'shrine', 154, 77); z.marks.yardShrine = { x: 154.5, y: 78.5 };
    z.marks.yards = { x: 140, y: 96 };
  }

  // ---- Iteration 2: the southern strip (paddies, quarry, graves) ---------------------------
  function buildSouth(z) {
    const H = (x, y, s) => hash2(x, y, s);
    // Terrace Paddies: flooded fields in a grid of earth banks, farmhouses, scarecrows
    fillRect(z, 0, 120, 60, OW_H - 1, T.GRASS); setRegion(z, 0, 120, 60, OW_H - 1, R.FIELDS);
    for (let px = 3; px < 56; px += 9) for (let py = 123; py < 158; py += 7) { if (px >= 27 && px <= 36) continue; fillRect(z, px, py, px + 6, py + 4, T.SHALLOW); }
    fillRect(z, 32, 104, 34, OW_H - 2, T.PATH); fillRect(z, 2, 140, 58, 141, T.DIRT);
    for (let px = 3; px < 56; px += 9) for (let py = 123; py < 158; py += 7) { if (px >= 27 && px <= 36) continue; if (H(px, py, 41) < 0.35) prop(z, 'scarecrow', px + 7, py + 2); else if (H(px, py, 41) < 0.6) prop(z, 'haystack', px + 7, py + 5); }
    building(z, 6, 152, 5, 4, 2.4, 'house', { wall: '#d8c8a8', roof: '#4a3a2a' }); building(z, 20, 154, 5, 4, 2.4, 'house', { wall: '#e4d6bd', roof: '#3a4a2a' }); building(z, 44, 152, 6, 4, 2.6, 'house', { wall: '#d8c8a8', roof: '#5a2a24' });
    for (let x = 4; x < 58; x += 10) prop(z, 'pole', x, 139);
    prop(z, 'shrine', 30, 128); z.marks.fieldShrine = { x: 30.5, y: 129.5 }; z.marks.fields = { x: 20, y: 140 };
    // Greystone Quarry: terraces cut into the rock, a pit, boulders and seams of ore
    fillRect(z, 62, 120, 118, OW_H - 1, T.DIRT); setRegion(z, 62, 120, 118, OW_H - 1, R.QUARRY);
    for (let y = 124; y < 162; y++) for (let x = 64; x < 116; x++) { const d = ((x - 90) ** 2) / 500 + ((y - 144) ** 2) / 220; if (d < 0.25) setT(z, x, y, T.STONE); else if (d < 0.5) setT(z, x, y, (x + y) % 5 ? T.DIRT : T.STONE); }
    fillRect(z, 88, 104, 90, OW_H - 2, T.ROAD); // the haul road south from the neighbourhood
    for (const [x, y, w, h, hg] of [[64, 122, 6, 4, 3.5], [104, 124, 8, 3, 4], [66, 150, 5, 8, 3], [110, 146, 6, 10, 4.5], [76, 158, 10, 4, 3], [96, 158, 8, 4, 3.5]]) building(z, x, y, w, h, hg, 'ruin', { wall: '#8a8478', roof: '#6a6660', cliff: true });
    for (let i = 0; i < 40; i++) { const x = 64 + Math.floor(H(i, 1, 43) * 52), y = 122 + Math.floor(H(i, 2, 43) * 40); if (free(z, x, y) && getT(z, x, y) !== T.ROAD) prop(z, H(i, 3, 43) < 0.35 ? 'boulder' : H(i, 3, 43) < 0.7 ? 'rock' : 'ore', x, y); }
    for (const [x, y] of [[80, 134], [100, 136], [84, 152], [98, 150]]) if (free(z, x, y)) prop(z, 'crate', x, y);
    prop(z, 'crane', 92, 130);
    prop(z, 'shrine', 96, 124); z.marks.quarryShrine = { x: 96.5, y: 125.5 }; z.marks.quarry = { x: 90, y: 144 };
    // Lantern Graves: rows of tombs on a cursed hill, stone lanterns, a ruined bell hall
    fillRect(z, 120, 120, OW_W - 1, OW_H - 1, T.GRASS); setRegion(z, 120, 120, OW_W - 1, OW_H - 1, R.GRAVES);
    for (let y = 120; y < OW_H; y++) for (let x = 120; x < OW_W; x++) if (H(x, y, 45) < 0.18 + (x - 120) / 300) setT(z, x, y, T.CURSED);
    fillRect(z, 150, 120, 152, OW_H - 2, T.PATH); fillRect(z, 120, 138, OW_W - 2, 139, T.PATH);
    for (let y = 124; y < 162; y += 3) for (let x = 124; x < 182; x += 2) { if ((x >= 148 && x <= 154) || y === 138 || y === 139 || H(x, y, 46) > 0.62) continue; if (free(z, x, y)) prop(z, 'tomb', x, y); }
    for (let y = 122; y < 162; y += 6) { prop(z, 'stonelamp', 149, y); prop(z, 'stonelamp', 153, y); }
    for (let i = 0; i < 14; i++) { const x = 122 + Math.floor(H(i, 1, 47) * 60), y = 121 + Math.floor(H(i, 2, 47) * 42); if (free(z, x, y)) prop(z, i % 3 ? 'deadtree' : 'jizo', x, y); }
    building(z, 164, 150, 9, 6, 3.4, 'ruin', { wall: '#4a3a4a', roof: '#2a1f2e', broken: true });
    building(z, 176, 124, 4, 4, 5, 'shrine', { wall: '#3a2a30', roof: '#1a1014', trim: '#8a6a3a' });
    prop(z, 'shrine', 146, 128); z.marks.graveShrine = { x: 146.5, y: 129.5 }; z.marks.graves = { x: 168, y: 146 };
    // the old southern edge: open the cursed band so the strip is reachable
    fillRect(z, 32, 104, 34, 121, T.PATH); fillRect(z, 100, 104, 102, 121, T.ROAD);
  }
  function collect(z, test, max, region) {
    const out = [];
    for (let i = 0; i < z.w * z.h && out.length < max; i += 7) { const x = i % z.w, y = Math.floor(i / z.w); if (test(z.tile[i]) && !z.solid[i] && (region === undefined || z.region[i] === region)) out.push([x + 0.5, y + 0.5]); }
    return out;
  }
  function collectRegion(z, r, t, max) { return collect(z, tt => tt === t, max, r); }

  // ---- Subway: platforms, tracks, pillars, a parked train, tunnels -----------------------
  function buildSubway() {
    const z = makeZone('subway', 64, 40, { name: 'Kagehara Underground', ambient: 'underground', music: 'underground', dark: 0.55, indoor: true });
    fillRect(z, 0, 0, 63, 39, T.CONC);
    fillRect(z, 2, 2, 20, 12, T.TILEF); // concourse
    fillRect(z, 2, 14, 61, 18, T.TILEF); fillRect(z, 2, 19, 61, 22, T.RAIL); fillRect(z, 2, 23, 61, 27, T.TILEF); fillRect(z, 2, 28, 61, 31, T.RAIL); fillRect(z, 2, 32, 61, 37, T.TILEF);
    for (let x = 0; x < 64; x++) { setSolid(z, x, 0, 99); setSolid(z, x, 39, 99); }
    for (let y = 0; y < 40; y++) { setSolid(z, 0, y, 99); setSolid(z, 63, y, 99); }
    building(z, 22, 1, 41, 12, 3, 'wall', { wall: '#5a5e6a', roof: '#2a2c34' });
    z.walls = true;
    for (let x = 6; x < 60; x += 7) { prop(z, 'pillar', x, 16); prop(z, 'pillar', x, 25); prop(z, 'pillar', x, 34); prop(z, 'lamp', x + 3, 15, { hgt: 2.4 }); }
    prop(z, 'train', 30, 20); prop(z, 'vending', 4, 3); prop(z, 'vending', 5, 3); prop(z, 'bench', 10, 15); prop(z, 'bench', 40, 24);
    z.doors.push({ x: 6.5, y: 5.5, to: 'overworld', tx: 110.5, ty: 44.8, label: 'Exit to Station Square' });
    z.marks.entry = { x: 6.5, y: 7 }; z.marks.boss = { x: 48, y: 34 };
    for (let i = 0; i < 8; i++) prop(z, 'rubble', 30 + Math.floor(hash2(i, 1, 2) * 30), 33 + Math.floor(hash2(i, 2, 2) * 4));
    z.spawns = [{ region: 0, kinds: ['transfigured', 'crawler', 'transfigured', 'lanky'] }];
    return z;
  }
  // ---- Rooftop: open concrete, water tanks, AC units, the city below --------------------
  function buildRooftop() {
    const z = makeZone('rooftop', 22, 22, { name: 'Tower Rooftop', ambient: 'city', music: 'night', rooftop: true });
    fillRect(z, 0, 0, 21, 21, T.CONC);
    for (let i = 0; i < 22; i++) { setSolid(z, i, 0, 0.6); setSolid(z, 0, i, 0.6); setSolid(z, i, 21, 0.6); setSolid(z, 21, i, 0.6); }
    prop(z, 'tank', 4, 4); prop(z, 'ac', 15, 4); prop(z, 'ac', 16, 4); prop(z, 'ac', 4, 15); prop(z, 'lamp', 10, 3); prop(z, 'lamp', 10, 17);
    z.doors.push({ x: 10.5, y: 19.5, to: 'overworld', tx: 107.5, ty: 27, label: 'Stairs down' });
    z.marks.entry = { x: 10.5, y: 17.5 }; z.marks.boss = { x: 11, y: 8 };
    return z;
  }
  // ---- Interiors: one generator, a few dressings ---------------------------------------
  function buildInterior(id, kind, exitTo, ex, ey, label) {
    const z = makeZone(id, 14, 12, { name: label, ambient: 'none', music: null, indoor: true, interior: kind, dark: 0.1 });
    const floor = { hall: T.WOOD, dojo: T.TATAMI, dorm: T.WOOD, infirmary: T.TILEF, konbini: T.TILEF, armory: T.WOOD, blackmarket: T.CONC, house: T.TATAMI }[kind] || T.WOOD;
    fillRect(z, 0, 0, 13, 11, floor);
    for (let i = 0; i < 14; i++) setSolid(z, i, 0, 99); for (let j = 0; j < 12; j++) setSolid(z, 0, j, 99);
    for (let i = 0; i < 14; i++) setSolid(z, i, 11, 0.3); for (let j = 0; j < 12; j++) setSolid(z, 13, j, 0.3);
    z.walls = true;
    z.doors.push({ x: 6.5, y: 10.4, to: exitTo, tx: ex, ty: ey, label: 'Exit' });
    z.marks.entry = { x: 6.5, y: 9 };
    if (kind === 'konbini' || kind === 'armory' || kind === 'blackmarket') { prop(z, 'counter', 5, 3); for (let i = 1; i < 12; i += 2) if (i < 4 || i > 8) prop(z, 'shelf', i, 1); z.marks.keeper = { x: 6, y: 2.4 }; }
    if (kind === 'dojo') { for (let i = 0; i < 3; i++) prop(z, 'dummy', 3 + i * 3, 4); z.marks.trainer = { x: 10, y: 3 }; }
    if (kind === 'dorm' || kind === 'house') { prop(z, 'bed', 2, 2); prop(z, 'bed', 10, 2); z.marks.keeper = { x: 6, y: 4 }; }
    if (kind === 'infirmary') { prop(z, 'bed', 2, 2); prop(z, 'bed', 5, 2); prop(z, 'shelf', 10, 1); z.marks.keeper = { x: 8, y: 4 }; }
    if (kind === 'hall') { prop(z, 'shrine', 6, 2); z.marks.keeper = { x: 6.5, y: 5 }; }
    return z;
  }
  /** Build every zone and pre-render its ground. */
  function build() {
    const ow = buildOverworld(); zones.overworld = ow;
    zones.subway = buildSubway(); zones.rooftop = buildRooftop();
    for (const d of ow.doors) if (!zones[d.to]) zones[d.to] = buildInterior(d.to, d.to, 'overworld', d.x + (d.side === 'right' ? 1 : 0), d.y + (d.side === 'right' ? 0 : 1), d.label);
    for (const k in zones) Render.prerenderGround(zones[k]);
  }
  /** Ground height under a point (standable props), 0 elsewhere. */
  function groundAt(z, x, y) { const i = Math.floor(x), j = Math.floor(y); if (!inb(z, i, j)) return 0; const k = idx(z, i, j); return z.solid[k] && z.height[k] < 3 ? z.height[k] : 0; }
  /** Can a body at height zz stand in tile (x,y)? */
  /** Can something stand at (x, y) at height zz? A swimmer may enter water and deep water, never lava. */
  function passable(z, x, y, zz, swim) {
    const i = Math.floor(x), j = Math.floor(y);
    if (!inb(z, i, j)) return false;
    const k = idx(z, i, j);
    if (BLOCKING_TILES.has(z.tile[k]) && zz < 0.3 && !(swim && z.tile[k] !== T.LAVA)) return false;
    if (!z.solid[k]) return true;
    return zz >= z.height[k] - 0.15;
  }
  /** Remove a prop's collision when it is destroyed. */
  function clearProp(z, p) {
    for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) { const k = idx(z, p.tx + i, p.ty + j); if (k >= 0 && k < z.solid.length && z.height[k] <= p.hgt + 0.01) { z.solid[k] = 0; z.height[k] = 0; } }
    const li = z.lights.findIndex(l => l.prop === p); if (li >= 0) z.lights.splice(li, 1);
  }
  /** A random free tile in a region, at least minD from (px,py). */
  function randomFree(z, region, px, py, minD, maxD) {
    for (let n = 0; n < 40; n++) {
      const a = rng() * TAU, d = rand(minD, maxD), x = px + Math.cos(a) * d, y = py + Math.sin(a) * d;
      if (!free(z, Math.floor(x), Math.floor(y))) continue;
      if (region !== null && regionAt(z, x, y) !== region) continue;
      return { x, y };
    }
    return null;
  }
  return { zones, build, groundAt, passable, free, solidArea, regionAt, getT, clearProp, randomFree, idx, inb };
})();
