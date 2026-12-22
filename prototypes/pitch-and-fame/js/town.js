// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does living the week feel like a living football world that keeps producing stories?
// Date: 2026-12-21
// Town: the walkable isometric pixel city and the inside of every place. The city (TownMap) has roads with
// traffic that stops at red lights and for you, a bus that calls at the shelters, people who walk to work,
// shop, sit on benches, walk dogs, jog, chat and go in and out of doors, pigeons, weather and a day that
// turns to night with lamps and lit windows. Inside (Rooms) the spots Places lists (the bed, the coach, the
// counter, a team-mate, a friend you arranged to meet) stand where they belong among people living their own
// lives. E (or the on-screen button) talks or uses; choices go through Places.choose, so everything here is
// the same game the menus show. Also the phone (messages, contacts, plans) and travel.
'use strict';

const Town = (() => {
  const PE = PitchEngine;
  const Pp = () => PitchView._parts;
  const H = h => h * 60;
  const TV = k => (window.CONFIG && CONFIG[k] ? CONFIG[k].value : 0);
  const { pt } = Iso;
  // (cars get a colour each from the palette by their number)
  let V = null;

  // ================= looks =================
  const hsh = (k, s) => PE.hash(k + '|' + s);
  const pickH = (k, s, a) => a[Math.floor(hsh(k, s) * a.length) % a.length];
  const clubCol = () => { const c = S.clubs[S.user.club]; return c && c.col ? c.col : ['#2a6df4', '#ffffff']; };
  const trainKit = () => { const [a, b] = clubCol(); return { shirt: a, sec: b, shorts: '#1b1f2a', socks: a, pat: 0, num: '#fff' }; };
  const staffKit = () => { const [a] = clubCol(); return { shirt: '#1d2230', sec: a, shorts: '#1d2230', socks: '#111', pat: 0, num: '#fff' }; };
  function season() { const m = Core.dateOf(S.day).m; return m === 12 || m <= 2 ? 'winter' : m >= 6 && m <= 8 ? 'summer' : 'mid'; }
  const TOPS = ['#5b6b84', '#e0592f', '#2fbf71', '#e8e4da', '#7c3aed', '#d4a017', '#2a6df4', '#b23a48', '#3a3a3a', '#f4f4f4', '#ff8fb1', '#1f4d7a', '#8a6a3a', '#5fb3a1'];
  const LEGS = ['#2c3e66', '#1b1b1b', '#3d3d3d', '#5a4632', '#2a2f3a', '#6b7fa6', '#c9b68a'];
  const SHORT_HAIR = [0, 1, 2, 4, 5, 6, 7, 14, 15, 16, 17];
  const LONG_HAIR = [3, 8, 9, 10, 11, 12, 13];
  /** A person's look from a seed and a role. o: {sport, dress, night, bag, kit}. */
  function personLook(seed, role, o) {
    o = o || {};
    const h = s => hsh(seed, s), sea = season();
    const long = h('lh') < 0.42;
    const base = {
      skin: Art.SKIN[Math.floor(h('s') * 6)], hair: long ? pickH(seed, 'hl', LONG_HAIR) : pickH(seed, 'hs', SHORT_HAIR), hc: Art.HAIRC[Math.floor(h('c') * Art.HAIRC.length)],
      beard: !long && h('b') < 0.25 ? 1 + Math.floor(h('B') * 2) : 0, build: h('u') < 0.3 ? 1 : 0, boot: pickH(seed, 'bt', ['#151515', '#f4f4f4', '#6b4a2e', '#2a2d33']), num: null,
    };
    const top = pickH(seed, 't', TOPS), legs = pickH(seed, 'l', LEGS);
    let kit = { shirt: top, sec: top, shorts: legs, socks: '#222', pat: 0, num: '#fff' }, ex = {};
    if (role === 'kit') { kit = trainKit(); }
    else if (role === 'staff') { kit = staffKit(); ex = { legs: '#1d2230', longSleeve: 1 }; }
    else if (role === 'chef') { kit = { shirt: '#f4f4f4', sec: '#f4f4f4', shorts: '#2a2d33', socks: '#111', pat: 0, num: '#111' }; ex = { legs: '#2a2d33', hat: '#ffffff', apron: '#e8e4da', longSleeve: 1 }; }
    else if (role === 'waiter') { kit = { shirt: '#f4f4f4', sec: '#111', shorts: '#111', socks: '#111', pat: 0, num: '#111' }; ex = { legs: '#151515', apron: '#151515' }; }
    else if (role === 'barista') { kit = { shirt: '#2b2b2b', sec: '#2b2b2b', shorts: '#2c3e66', socks: '#111', pat: 0, num: '#fff' }; ex = { legs: '#2c3e66', apron: '#8a5a34' }; if (h('hat') < 0.5) ex.hat = '#2b2b2b'; }
    else if (role === 'usher') { kit = { shirt: '#9b1c2c', sec: '#c9a227', shorts: '#111', socks: '#111', pat: 0, num: '#fff' }; ex = { legs: '#151515', longSleeve: 1 }; }
    else if (role === 'shopstaff') { kit = { shirt: '#2a9d8f', sec: '#2a9d8f', shorts: '#2a2f3a', socks: '#111', pat: 0, num: '#fff' }; ex = { legs: '#2a2f3a' }; }
    else if (role === 'barman' || role === 'dj') { kit = { shirt: '#151515', sec: '#151515', shorts: '#151515', socks: '#111', pat: 0, num: '#fff' }; ex = { legs: '#1b1b1b' }; if (role === 'dj') ex.hat = '#c9a227'; }
    else if (role === 'kid') { const [a, b] = clubCol(); kit = o.kit != null ? (o.kit ? { shirt: '#ff8a1e', sec: '#ff8a1e', shorts: '#1b1b1b', socks: '#ff8a1e', pat: 0, num: '#111' } : { shirt: a, sec: b, shorts: '#1b1f2a', socks: a, pat: 0, num: '#fff' }) : { shirt: top, sec: top, shorts: legs, socks: '#eee', pat: 0, num: '#fff' }; base.beard = 0; }
    else if (role === 'elder') { kit = { shirt: pickH(seed, 'e', ['#8a6a3a', '#6b7fa6', '#5a4632', '#7a3b3b']), sec: '#e8e4da', shorts: '#5a5f6a', socks: '#222', pat: 0, num: '#fff' }; ex = { legs: '#5a5f6a', longSleeve: 1 }; if (h('eh') < 0.4) ex.hat = '#4a4038'; base.hc = h('gh') < 0.5 ? '#d9d9d9' : '#9a9a9a'; base.hair = h('bald') < 0.4 ? 6 : 1; base.beard = h('eb') < 0.3 ? 1 : 0; }
    else if (o.sport) { kit = { shirt: pickH(seed, 'sp', ['#2a6df4', '#e0592f', '#2fbf71', '#f4f4f4', '#ff8fb1', '#151515']), sec: '#f4f4f4', shorts: '#151a24', socks: '#f4f4f4', pat: 0, num: '#fff' }; if (sea === 'winter') ex = { legs: '#151a24', longSleeve: 1 }; base.boot = '#f4f4f4'; }
    else {
      // everyday clothes: trousers or jeans most of the year, shorts in summer, a skirt sometimes, a hat in winter
      const dress = o.dress || o.night;
      if (dress) kit = { shirt: pickH(seed, 'd', o.night ? ['#151515', '#c0392b', '#7c3aed', '#e8e4da', '#c9a227', '#1f4d7a'] : ['#e8e4da', '#1f2a44', '#3a3a3a', '#f4f4f4', '#7a3b3b']), sec: '#111', shorts: '#151515', socks: '#111', pat: 0, num: '#fff' };
      const skirt = long && h('sk') < (dress ? 0.55 : 0.3);
      if (skirt) ex.skirt = pickH(seed, 'skc', ['#1b1b1b', '#7a3b3b', '#2c3e66', '#c9b68a', '#5a4632']);
      if (!(sea === 'summer' && h('sh') < 0.55) || dress) ex.legs = skirt ? pickH(seed, 'tights', ['#151515', '#d9b48f']) : dress ? '#151515' : legs;
      if (sea === 'winter') { ex.longSleeve = 1; if (h('hat') < 0.35) ex.hat = pickH(seed, 'hc', ['#c0392b', '#1f4d7a', '#2b2b2b', '#e8e4da']); }
      else if (sea !== 'summer' && h('ls') < 0.5) ex.longSleeve = 1;
      if (o.bag) { ex.prop = 'bag'; ex.bagC = pickH(seed, 'bag', ['#d9534f', '#e2c541', '#f4f4f4', '#2a6df4', '#c98e4a']); }
      else if (h('cup') < 0.12) ex.prop = 'cup';
    }
    const P = Object.assign(base, { kit }, ex);
    P.key = 'tp' + seed + role + (o.kit != null ? o.kit : '') + sea + (P.legs || '') + (P.skirt || '') + (P.hat || '') + (P.prop || '') + (P.apron || '') + (P.longSleeve ? 'L' : '') + kit.shirt + kit.shorts;
    return P;
  }
  /** A team-mate's real look in training kit (or casual, arriving). */
  function playerLook(pid, casual) {
    const p = S.players[pid]; if (!p) return personLook(pid || 'x', 'kit');
    const L = p.look || {};
    const P = personLook(pid, casual ? 'civ' : 'kit', { bag: casual });
    if (L.skin != null) { P.skin = Art.SKIN[L.skin % 6]; P.hair = L.hair || 0; P.hc = Art.HAIRC[(L.hairColor || 0) % Art.HAIRC.length]; P.beard = L.beard || 0; P.build = L.build || 0; }
    P.boot = Art.BOOTS[(+L.boots || 0) % Art.BOOTS.length][1];
    if (!casual) { P.legs = null; P.skirt = null; P.hat = null; P.prop = null; P.longSleeve = season() === 'winter' ? 1 : 0; }
    P.key = 'pl' + pid + (casual ? 'c' : 'k') + P.longSleeve + clubCol()[0];
    return P;
  }
  function meP() {
    const u = S.user, L = u.look || {}, o = Places.CLOTHES.find(c => c.id === u.outfit) || Places.CLOTHES[1];
    const [a, b] = clubCol();
    const top = o.top === 'club' ? a : o.top, bot = o.bottom === 'club2' ? '#1b1f2a' : o.bottom;
    const inKit = V && V.loc === 'training' && Places.isTrainingDay() && Places.now() >= H(9.5) && Places.now() < H(12.5);
    const kit = inKit ? trainKit() : { shirt: top, sec: o.top === 'club' ? b : top, shorts: bot, socks: '#222', pat: 0, num: '#fff' };
    const legs = inKit ? null : bot, ls = !inKit && (season() === 'winter' || ['track', 'jeans', 'smart', 'suit'].includes(o.id)) ? 1 : 0;
    return { key: 'me' + u.outfit + (L.hair || 0) + (L.beard || 0) + (L.hairColor || 0) + (L.skin || 0) + (L.boots || 0) + (inKit ? 'k' : '') + ls + a, skin: Art.SKIN[(L.skin || 0) % 6], hair: L.hair || 0, hc: Art.HAIRC[(L.hairColor || 0) % Art.HAIRC.length], beard: L.beard || 0,
      build: L.build || 0, kit, boot: Art.BOOTS[(+L.boots || 0) % Art.BOOTS.length][1], num: null, legs, longSleeve: ls };
  }
  /** The figure for a person spot Places lists. */
  function spotLook(s) {
    const [k, arg] = s.id.split(':');
    if (k === 'mate') return playerLook(arg);
    if (['coach', 'physio', 'manager', 'press', 'director', 'kitman', 'scout', 'academy', 'dressing'].includes(k)) return personLook((S.user.club || '') + k, 'staff');
    if (k === 'trainer') return personLook(V.loc + 'trainer', 'civ', { sport: 1 });
    if (k === 'waiter') return personLook(V.loc + 'waiter', 'waiter');
    if (k === 'fan') { const P = personLook(S.day + V.loc + 'fan', 'civ'); P.kit = trainKit(); P.key += 'fan'; return P; }
    if (k === 'fam' || k === 'plan' || k === 'friend') { const c = S.chars.find(x => x.id === (s.who || arg)); return personLook((c ? c.id : arg) + 'char', c && ['Mother', 'Father'].includes(c.role) ? 'elder' : 'civ', { dress: V.loc === 'restaurant', night: V.loc === 'club' }); }
    return personLook((arg || '') + k + S.day + V.loc, 'civ', { night: V.loc === 'club' });
  }

  // ================= figures =================
  const FS = new Map();
  /** A figure, scaled (kids, people in the street) without smoothing. */
  function figCanvas(P, pose, fr, view, s) {
    const k = P.key + '|' + pose + '|' + fr + '|' + view + '|' + s;
    let cv = FS.get(k); if (cv) return cv;
    const mirror = view === 'W';
    const src = Pp().spriteFor(P, pose, fr, mirror ? 'E' : view);
    const w = Math.round(28 * s);
    const [c2, cx] = Iso.canvas(w, w);
    if (mirror) { cx.translate(w, 0); cx.scale(-1, 1); }
    cx.drawImage(src, 0, 0, 28, 28, 0, 0, w, w);
    FS.set(k, c2); if (FS.size > 4000) FS.clear();
    return c2;
  }
  function fig(c, P, pose, fr, view, x, y, s) { s = s || 1; const cv = figCanvas(P, pose, fr, view, s); c.drawImage(cv, Math.round(x - 14 * s), Math.round(y - 25 * s)); }
  function shadowAt(c, x, y, w) { c.fillStyle = 'rgba(0,0,0,.25)'; x = Math.round(x); y = Math.round(y); c.fillRect(x - w / 2, y - 1, w, 2); c.fillRect(x - w / 2 + 2, y - 2, w - 4, 4); }
  /** The screen-space view for a move in world space. */
  function viewOf(dx, dy) { const sx = dx - dy, sy = (dx + dy) / 2; return Math.abs(sx) >= Math.abs(sy) ? (sx > 0 ? 'E' : 'W') : (sy > 0 ? 'S' : 'N'); }

  // ================= the time of day =================
  const dark = t => { t = t % 1440; if (t < H(5.5)) return 1; if (t < H(7.5)) return 1 - (t - H(5.5)) / 120; if (t < H(17.5)) return 0; if (t < H(20)) return (t - H(17.5)) / 150; return 1; };
  function skyAt(t) { const d = dark(t); const w = V && V.weather; const day = w === 'rain' || w === 'snow' ? '#8a9aab' : w === 'cloud' ? '#9fb3c6' : '#8fc5ea'; return d > 0.5 ? Iso.mix('#f0a868', '#1b2340', Math.min(1, (d - 0.5) * 2)) : Iso.mix(day, '#f0a868', d * 2); }
  function weatherOf(day) { const m = Core.dateOf(day).m, r = PE.hash('wx' + day), win = m === 12 || m <= 2; const rain = TV('townRain'); if (win && r < rain * 0.5) return 'snow'; if (r < rain) return 'rain'; if (r < rain + 0.25) return 'cloud'; return 'clear'; }

  // ================= open / close =================
  function open(where) {
    close();
    if (!S || !S.user || S.over) return;
    Places.today();
    const root = document.createElement('div');
    root.id = 'town'; root.className = 'pv tw';
    root.innerHTML = `<canvas class="pv-cv"></canvas>
      <div class="pv-top tw-top"><button data-tw="phone">PHONE<i class="tw-badge" hidden></i></button><button data-tw="map">TRAVEL</button><button data-tw="menu" title="Back to the menus (Esc)">MENUS</button></div>
      <div class="tw-prompt" hidden><button data-tw="use"></button></div>
      <div class="tw-msg" hidden></div>
      <div class="pv-touch"><div class="pv-zone"></div><div class="pv-stick" hidden><div class="pv-knob"></div></div></div>
      <div class="pv-panel" hidden></div>`;
    document.body.appendChild(root);
    const cv = root.querySelector('canvas');
    V = { root, cv, ctx: cv.getContext('2d'), loc: null, M: null, x: 0, y: 0, face: 'S', ph: 0, moving: false, run: false, keys: new Set(), stick: { x: 0, y: 0, on: false }, t: 0, last: 0, panel: null, near: null, walkMin: 0, msgT: 0,
      cam: null, fade: 1, peds: [], cars: [], birds: [], bubbles: [], actors: [], placed: [], balls: [], doorsOpen: {}, weather: weatherOf(S.day), day: S.day, snd: 0, ft: [] };
    V.onKey = e => keyEvent(e, true); V.onKeyUp = e => keyEvent(e, false); V.onResize = () => resize();
    addEventListener('keydown', V.onKey); addEventListener('keyup', V.onKeyUp); addEventListener('resize', V.onResize);
    root.addEventListener('click', onClick);
    bindTouch(); resize();
    const d = Places.today();
    if (where) toTown(where);
    else if (d.loc && d.loc !== 'home' && d.inTown) toTown(d.loc);
    else inside('home', true);
    if (!d.woke) { d.woke = true; const mi = Places.matchInfo(); say(mi && !mi.f.p ? `Matchday: ${mi.opp}, kick-off ${Places.clockText(mi.ko)}${mi.away || mi.intl ? '. The bus leaves from the training ground' : ' at the stadium'}.` : Places.isTrainingDay() ? 'Training at 10:00 at the training ground. Breakfast first?' : 'A free day. Your time is your own.'); }
    V.raf = requestAnimationFrame(frame);
    return V;
  }
  function close() {
    if (!V) return;
    cancelAnimationFrame(V.raf);
    removeEventListener('keydown', V.onKey); removeEventListener('keyup', V.onKeyUp); removeEventListener('resize', V.onResize);
    V.root.remove(); V = null;
  }
  const active = () => !!V;
  function toMenus() { close(); UI.render(); }

  function resize() {
    if (!V) return;
    const sw = innerWidth, sh = innerHeight;
    // whole screen pixels per game pixel; phones see at least ~220 game pixels across
    const ki = Math.max(1, Math.min(Math.round(sh / 260), Math.floor(sw / 220)));
    V.vh = Math.ceil(sh / ki); V.vw = Math.ceil(sw / ki);
    V.cv.width = V.vw; V.cv.height = V.vh; V.ki = ki;
    V.cv.style.width = V.vw * ki + 'px'; V.cv.style.height = V.vh * ki + 'px';
    V.ctx.imageSmoothingEnabled = false;
    V.lc = null; V.cam = null;
  }

  // ================= input =================
  const MOVE = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
  function keyEvent(e, down) {
    if (!V) return;
    const k = e.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(k)) e.preventDefault();
    if (V.panel) { if (down && !e.repeat && k === 'Escape') closePanel(); return; }
    if (down) V.keys.add(k); else V.keys.delete(k);
    if (!down || e.repeat) return;
    if (k === 'KeyE' || k === 'Enter' || k === 'Space') use();
    else if (k === 'Escape') toMenus();
    else if (k === 'KeyP') phone();
    else if (k === 'KeyT') travel();
  }
  function bindTouch() {
    const zone = V.root.querySelector('.pv-zone'), stick = V.root.querySelector('.pv-stick'), knob = V.root.querySelector('.pv-knob');
    let id = null, ox = 0, oy = 0;
    zone.addEventListener('pointerdown', e => { id = e.pointerId; ox = e.clientX; oy = e.clientY; zone.setPointerCapture(id); stick.hidden = false; stick.style.left = ox + 'px'; stick.style.top = oy + 'px'; knob.style.transform = ''; V.stick.on = true; });
    zone.addEventListener('pointermove', e => { if (e.pointerId !== id) return; let dx = (e.clientX - ox) / 46, dy = (e.clientY - oy) / 46; const d = Math.hypot(dx, dy); if (d > 1) { dx /= d; dy /= d; } V.stick.x = dx; V.stick.y = dy; knob.style.transform = `translate(${dx * 26}px,${dy * 26}px)`; });
    const end = e => { if (e.pointerId !== id) return; id = null; V.stick.x = V.stick.y = 0; V.stick.on = false; stick.hidden = true; };
    zone.addEventListener('pointerup', end); zone.addEventListener('pointercancel', end);
  }
  function onClick(e) {
    const b = e.target.closest('button'); if (!b || !V) return;
    if (b.dataset.tw) {
      const a = b.dataset.tw;
      if (a === 'use') use(); else if (a === 'phone') phone(); else if (a === 'map') travel(); else if (a === 'menu') toMenus();
      return;
    }
    if (b.dataset.p != null && V.panelAct) { const f = V.panelAct[+b.dataset.p]; if (f) f(); }
  }

  // ================= collisions =================
  /** Index the solid things of the current map in a grid of tiles. */
  function buildSolids() {
    const M = V.M, G = new Map();
    const put = s => { for (let y = Math.floor(s.y0 - 1); y <= Math.floor(s.y1 + 1); y++) for (let x = Math.floor(s.x0 - 1); x <= Math.floor(s.x1 + 1); x++) { const k = x + y * 1000; let a = G.get(k); if (!a) G.set(k, a = []); a.push(s); } };
    M.objs.forEach(o => {
      if (!o.solid) return;
      if (o.cb) put({ x0: o.cb[0], y0: o.cb[1], x1: o.cb[2], y1: o.cb[3] });
      else if (o.solid === 'circle') { const r = o.r || 0.25, cx = o.x + (o.w || 1) / 2, cy = o.y + (o.d || 1) / 2; put({ circle: 1, cx, cy, r, x0: cx - r, y0: cy - r, x1: cx + r, y1: cy + r }); }
      else put({ x0: o.x + 0.05, y0: o.y + 0.05, x1: o.x + o.w - 0.05, y1: o.y + o.d - 0.05 });
    });
    V.solidG = G;
  }
  const PR = 0.2;
  function blocked(x, y) {
    const M = V.M;
    if (x < PR || y < PR || x > M.W - PR || y > M.D - PR) return true;
    if (M.kind === 'town' && M.water(x, y)) return true;
    const a = V.solidG.get(Math.floor(x) + Math.floor(y) * 1000);
    if (a) for (const s of a) {
      if (s.circle) { if (Math.hypot(x - s.cx, y - s.cy) < s.r + PR) return true; }
      else if (x > s.x0 - PR && x < s.x1 + PR && y > s.y0 - PR && y < s.y1 + PR) return true;
    }
    // cars are solid; people standing at a spot in a room too
    if (M.kind === 'town') { for (const c of V.cars) { const b = carBox(c); if (x > b[0] - PR && x < b[2] + PR && y > b[1] - PR && y < b[3] + PR) return true; } if (V.myCar && x > V.myCar.x + 0.15 - PR && x < V.myCar.x + 1.85 + PR && y > V.myCar.y + 0.1 - PR && y < V.myCar.y + 0.9 + PR) return true; }
    else for (const s of V.placed) if (s.P && Math.hypot(x - s.x, y - s.y) < 0.22 + PR) return true;
    return false;
  }

  // ================= moving =================
  function step(dt) {
    let mx = 0, my = 0;
    for (const k of V.keys) if (MOVE[k]) { mx += MOVE[k][0]; my += MOVE[k][1]; }
    if (V.stick.on && Math.hypot(V.stick.x, V.stick.y) > 0.15) { mx = V.stick.x; my = V.stick.y; }
    const d = Math.hypot(mx, my); if (d > 1) { mx /= d; my /= d; }
    V.moving = d > 0.1;
    if (!V.moving) return;
    V.run = V.keys.has('ShiftLeft') || V.keys.has('ShiftRight') || Math.hypot(V.stick.x, V.stick.y) > 0.92;
    const sp = (V.run ? TV('townRun') : TV('townWalk')) * dt;
    // screen pixels to world: sx = 16 (dx - dy), sy = 8 (dx + dy)
    const sx = mx * sp, sy = my * sp;
    const wx = (sx / 16 + sy / 8) / 2, wy = (sy / 8 - sx / 16) / 2;
    const nx = V.x + wx, ny = V.y + wy;
    if (!blocked(nx, ny)) { V.x = nx; V.y = ny; }
    else if (!blocked(nx, V.y)) V.x = nx;
    else if (!blocked(V.x, ny)) V.y = ny;
    V.face = Math.abs(mx) > Math.abs(my) ? (mx > 0 ? 'E' : 'W') : (my > 0 ? 'S' : 'N');
    V.ph += dt * (V.run ? 7.5 : 4.5);
    const foot = Math.floor(V.ph * 2) % 4 === 0;
    if (foot && !V.stepS) { V.stepS = 1; if (window.tone) tone(V.M.kind === 'town' ? 90 : 120, 0.02, 'triangle', 0.02); } else if (!foot) V.stepS = 0;
    // walking around town takes time: about a minute of game time every second outside
    if (!V.loc) { V.walkMin += dt * TV('townMinPerSec'); if (V.walkMin >= 5) { Places.spend(5); V.walkMin -= 5; checkClock(); } }
  }

  // ================= the town =================
  function toTown(fromLoc) {
    const M = TownMap.build({ home: homeKind(), season: V.weather === 'snow' ? 'snow' : '' });
    V.M = M; V.loc = null; V.placed = []; V.actors = []; V.balls = []; V.roomKey = null;
    V.myCar = S.user.owned.some(id => /^car/.test(id)) ? { x: 6.1, y: 10.2 } : null;
    buildSolids();
    const door = fromLoc && M.doors.find(x => x.loc === fromLoc);
    if (door) { const [x, y] = outside(door, 0.75); V.x = x; V.y = y; V.face = door.gate ? 'N' : 'S'; openDoor(door); }
    else { V.x = 5; V.y = 12.6; V.face = 'S'; }
    if (blocked(V.x, V.y)) nudgeFree();
    V.cam = null; V.fade = 1;
    if (V.day !== S.day) { V.day = S.day; V.weather = weatherOf(S.day); }
    if (V.townDay !== S.day || !V.peds.length) { V.townDay = S.day; seedTown(); }
  }
  function homeKind() { const o = S.user.owned || []; return o.includes('p5') || o.includes('p4') ? 'villa' : o.includes('p3') || o.includes('p2') ? 'house' : 'flat'; }
  /** The point just outside a door (gates open toward the street on their near side). */
  function outside(door, k) { const s = door.gate ? -1 : 1; return door.face === 'y' ? [door.x, door.y + s * k] : [door.x + s * k, door.y]; }
  function nudgeFree() { for (let r = 0.2; r < 4; r += 0.2) for (let a = 0; a < 6.28; a += 0.4) { const x = V.x + Math.cos(a) * r, y = V.y + Math.sin(a) * r; if (!blocked(x, y)) { V.x = x; V.y = y; return; } } }
  function openDoor(door) { if (door && door.b) V.doorsOpen[door.loc] = V.t + 0.8; }

  // ---- traffic ----
  const laneLen = (M, L) => L.axis === 'x' ? M.W : M.D;
  function carBox(c) { const L = c.lane, hl = c.bus ? 1.75 : 0.85, hw = c.bus ? 0.48 : 0.4; return L.axis === 'x' ? [c.s - hl, L.c - hw, c.s + hl, L.c + hw] : [L.c - hw, c.s - hl, L.c + hw, c.s + hl]; }
  /** The lights cycle: east-west green, amber, north-south green, amber (seconds). */
  function lightState(axis) { const p = V.t % 18; const ew = p < 7.5 ? 2 : p < 9 ? 1 : 0, ns = p >= 9 && p < 16.5 ? 2 : p >= 16.5 ? 1 : 0; return axis === 'x' ? ew : ns; }
  function busy(t) { t = t % 1440; if (t < H(5.5)) return 0.15; if (t < H(7)) return 0.35; if (t < H(9.5)) return 0.9; if (t < H(12)) return 0.7; if (t < H(14)) return 0.9; if (t < H(17)) return 0.75; if (t < H(19.5)) return 1; if (t < H(22.5)) return 0.6; return 0.3; }
  function seedTown() {
    const M = V.M; V.cars = []; V.peds = []; V.birds = []; V.pedN = 0; V.bubbles = [];
    const nc = Math.round(TV('townCars') * busy(Places.now()));
    for (let i = 0; i < nc; i++) { const L = M.lanes[i % M.lanes.length]; addCar(L, (i * 7.3 + hsh(S.day, 'car' + i) * 20) % laneLen(M, L), i); }
    const bl = M.lanes.find(l => l.bus); if (bl) V.cars.push({ lane: bl, s: 4, v: 0, bus: 1, id: 'bus', wait: 0 });
    // pigeons on the plazas
    [[3, 11], [28, 11.3], [33, 30.4], [50, 11], [30, 39.5]].forEach(([x, y], g) => { for (let i = 0; i < 4; i++) V.birds.push({ hx: x + hsh('b' + g, i) * 1.6, hy: y + hsh('c' + g, i) * 0.8, x: 0, y: 0, z: 0, fly: 0, g, i, vx: 1, vy: 0 }); });
    V.birds.forEach(b => { b.x = b.hx; b.y = b.hy; });
    // people already about
    const np = Math.round(TV('townPeople') * busy(Places.now()));
    for (let i = 0; i < np; i++) spawnPed(true);
  }
  function addCar(L, s, i) { V.cars.push({ lane: L, s, v: 2.2, col: IsoArt.CARC[(i * 3 + Math.floor(hsh('cc' + i, S.day) * 4)) % IsoArt.CARC.length], id: 'c' + i, wait: 0, honk: 0 }); }
  function stepCars(dt) {
    const M = V.M;
    V.cars.forEach(c => {
      const L = c.lane, len = laneLen(M, L), dir = L.dir, half = c.bus ? 1.75 : 0.85;
      const front = c.s + dir * half;
      let want = c.bus ? 2.4 : 3.2;
      // red (and late amber) lights: stop at the stop line
      const st = lightState(L.axis);
      if (st !== 2) L.stops.forEach(sl => { const ahead = (sl - front) * dir; if (ahead > -0.05 && ahead < 1.6 && !(st === 1 && ahead < 0.4)) want = 0; });
      // the bus calls at its stop
      if (c.bus) { const stopAt = 12.4, ahead = (stopAt - c.s) * dir; if (c.wait > 0) { c.wait -= dt; want = 0; } else if (ahead > 0 && ahead < 0.3 && c.lastStop !== Math.floor(V.t / 30)) { c.wait = 4; c.lastStop = Math.floor(V.t / 30); want = 0; } else if (ahead > 0 && ahead < 2) want = Math.min(want, 1); }
      // keep a distance from the car in front
      V.cars.forEach(o => { if (o === c || o.lane !== L) return; const gap = (o.s - c.s) * dir - (half + (o.bus ? 1.75 : 0.85)); if (gap > -0.5 && gap < 0.9) want = 0; else if (gap > 0 && gap < 2) want = Math.min(want, 1.2); });
      // stop for you and for people crossing
      const along = p => L.axis === 'x' ? [(p.x - front) * dir, Math.abs(p.y - L.c)] : [(p.y - front) * dir, Math.abs(p.x - L.c)];
      const [ap, lp] = along(V);
      if (!V.loc && ap > -0.4 && ap < 1.8 && lp < 0.9) { want = 0; if (!c.honk && ap < 1.2 && c.v > 0.5) { c.honk = 1; if (window.tone) { tone(392, 0.12, 'square', 0.03); setTimeout(() => window.tone && tone(392, 0.12, 'square', 0.03), 160); } } } else if (ap > 3 || ap < -1) c.honk = 0;
      for (const p of V.peds) { if (p.gone) continue; const [a2, l2] = along(p); if (a2 > -0.3 && a2 < 1.5 && l2 < 0.8) { want = 0; break; } }
      c.v += Math.max(-6 * dt, Math.min(2.5 * dt, want - c.v));
      if (c.v < 0) c.v = 0;
      c.s += dir * c.v * dt;
      if (dir > 0 && c.s > len + 3) c.s = -3; else if (dir < 0 && c.s < -3) c.s = len + 3;
    });
  }

  // ---- people in the street ----
  /** A* on the town grid: pavements and crossings are cheap, roads dear, buildings closed. */
  function path(x0, y0, x1, y1) {
    const M = V.M, W = M.W, D = M.D, C = M.cost;
    const s = Math.floor(x0) + Math.floor(y0) * W, g = Math.floor(x1) + Math.floor(y1) * W;
    if (s < 0 || g < 0 || s >= W * D || g >= W * D) return null;
    const gs = new Float32Array(W * D).fill(Infinity), from = new Int32Array(W * D).fill(-1), done = new Uint8Array(W * D);
    const heap = [[0, s]]; gs[s] = 0;
    const hx = g % W, hy = Math.floor(g / W);
    let n = 0;
    while (heap.length && n++ < 8000) {
      let bi = 0; for (let i = 1; i < heap.length; i++) if (heap[i][0] < heap[bi][0]) bi = i;
      const cur = heap[bi][1]; heap[bi] = heap[heap.length - 1]; heap.pop();
      if (done[cur]) continue; done[cur] = 1;
      if (cur === g) break;
      const cx = cur % W, cy = Math.floor(cur / W);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= D) continue;
        const ni = nx + ny * W, cc = ni === g ? 1 : C[ni]; if (cc === Infinity || done[ni]) continue;
        const ng = gs[cur] + cc; if (ng < gs[ni]) { gs[ni] = ng; from[ni] = cur; heap.push([ng + Math.abs(nx - hx) + Math.abs(ny - hy), ni]); }
      }
    }
    if (from[g] < 0 && g !== s) return null;
    const out = []; for (let c = g; c !== -1 && c !== s; c = from[c]) out.push(c); out.reverse();
    return out.map(i => [i % W + 0.5, Math.floor(i / W) + 0.5]);
  }
  const EDGES = [[0.5, 12.5], [0.5, 19.5], [55.5, 12.5], [55.5, 31.5], [19.5, 0.5], [25.5, 0.5], [38.5, 47.5], [44.5, 0.5], [0.5, 31.5], [39.5, 0.5]];
  /** Where someone goes at this time of day. */
  function pedPlan(seed) {
    const t = Places.now() % 1440, M = V.M, r = s => hsh(seed, s);
    const morning = t >= H(6.5) && t < H(9.5), lunch = t >= H(11.5) && t < H(14), eve = t >= H(17) && t < H(21), night = t >= H(22) || t < H(3), school = t >= H(15) && t < H(18.5);
    const W = [['local', 3], ['commuter', morning || (t >= H(17) && t < H(19)) ? 5 : 0.5], ['shopper', t >= H(9) && t < H(20) ? 3 : 0], ['dog', morning || eve ? 2 : 0.6], ['jogger', morning || (t >= H(17.5) && t < H(20.5)) ? 1.6 : 0.2], ['elder', t >= H(8) && t < H(18) ? 1.2 : 0], ['kid', school ? 2 : 0], ['worker', t >= H(6) && t < H(16) ? 0.6 : 0], ['fan', S.user.fame >= 15 ? 0.7 : 0], ['party', night ? 4 : 0]];
    const tot = W.reduce((a, b) => a + b[1], 0); let x = r('k') * tot, kind = 'local';
    for (const [k, w] of W) { x -= w; if (x <= 0) { kind = k; break; } }
    // destinations: a door of a place that fits, a bench, a bus stop, a corner to chat on or the edge of town
    const door = loc => M.doors.find(d => d.loc === loc);
    const shops = M.objs.filter(o => o.b && o.b.kind === 'shop' && o.b.door);
    const shopDoor = o => ({ x: o.b.x + o.b.door.at, y: o.b.y + o.b.d + 0.6, b: o.b });
    const seats = f => M.objs.filter(f);
    const edge = () => { const e = EDGES[Math.floor(r('e') * EDGES.length)]; return { x: e[0], y: e[1], leave: 1 }; };
    const enterDoor = loc => { const d = door(loc); const [x, y] = outside(d, 0.5); return { x, y, enter: loc }; };
    let goal;
    if (kind === 'commuter') goal = r('g') < 0.5 ? Object.assign(benchSpot(seats(o => o.busStop)[Math.floor(r('bs') * 2)]), { wait: 25 + r('w') * 40, then: 'bus' }) : edge();
    else if (kind === 'shopper') goal = r('g') < 0.45 && Places.canEnter('mall').ok ? enterDoor('mall') : Object.assign(shopDoor(shops[Math.floor(r('sh') * shops.length)]), { enter: 'shop' });
    else if (kind === 'elder') goal = Object.assign(benchSpot(seats(o => o.benchSeat)[Math.floor(r('bn') * 8)]), { wait: 40 + r('w') * 60 });
    else if (kind === 'jogger' || kind === 'dog' || kind === 'kid') goal = r('g') < 0.55 && Places.canEnter('park').ok ? enterDoor('park') : edge();
    else if (kind === 'party') goal = Places.canEnter('club').ok || t >= H(21) ? Object.assign(enterDoor('club'), { enter: 'club' }) : edge();
    else if (kind === 'worker') goal = { x: 3 + r('x') * 50, y: [12.5, 19.5, 31.5, 38.5][Math.floor(r('y') * 4)], wait: 30 + r('w') * 40, sweep: 1 };
    else {
      const opts = [edge, edge, () => Object.assign(shopDoor(shops[Math.floor(r('sh2') * shops.length)]), { enter: 'shop' }), () => Object.assign(benchSpot(seats(o => o.benchSeat)[Math.floor(r('bn2') * 8)]), { wait: 30 + r('w') * 40 }), () => ({ x: 2 + r('x2') * 52, y: [12.6, 19.4, 31.4, 38.6][Math.floor(r('y2') * 4)], wait: 25 + r('w2') * 30, talk: 1 })];
      if (Places.canEnter('cafe').ok) opts.push(() => r('t') < 0.5 ? Object.assign(benchSpot(seats(o => o.terrace)[Math.floor(r('tt') * 2)]), { wait: 40 + r('w') * 50, cup: 1 }) : enterDoor('cafe'));
      if (Places.canEnter('restaurant').ok && (lunch || eve)) opts.push(() => enterDoor('restaurant'));
      if (Places.canEnter('cinema').ok && t >= H(17)) opts.push(() => enterDoor('cinema'));
      if (Places.canEnter('gym').ok) opts.push(() => enterDoor('gym'));
      goal = opts[Math.floor(r('o') * opts.length)]();
    }
    if (goal.x == null) goal = edge();
    return { kind: kind === 'party' ? 'local' : kind, party: kind === 'party', goal };
  }
  function benchSpot(o) { if (!o) return { x: 10.5, y: 12.5 }; if (o.terrace) return { x: o.x + 0.5, y: o.y + 1.1, z: 0, face: 'N', sit: 1, seatObj: o }; const s = o.seat || { x: 0.5, y: 0.5, z: 0, face: 'S' }; return { x: o.x + s.x, y: o.y + s.y, z: s.z, face: s.face, sit: 1, seatObj: o }; }
  function spawnPed(already) {
    const M = V.M, i = V.pedN++, seed = 'p' + S.day + '.' + i;
    const pl = pedPlan(seed);
    const r = s => hsh(seed, s);
    // start: the edge of town, a door, or (at first) somewhere along the way
    const starts = M.doors.filter(d => d.b && Places.canEnter(d.loc).ok && d.loc !== 'home');
    let x, y, fromDoor = null;
    if (!already && r('door') < 0.35 && starts.length) { fromDoor = starts[Math.floor(r('sd') * starts.length)]; [x, y] = outside(fromDoor, 0.5); }
    else { const e = EDGES[Math.floor(r('se') * EDGES.length)]; x = e[0]; y = e[1]; }
    const p = path(x, y, pl.goal.x, pl.goal.y);
    if (!p || !p.length) return;
    let k = 0;
    if (already) { k = Math.floor(r('pre') * p.length * 0.8); x = p[k][0]; y = p[k][1]; }
    const sp = pl.kind === 'jogger' ? 2.2 : pl.kind === 'kid' ? 1.5 : pl.kind === 'elder' ? 0.7 : 1 + r('sp') * 0.3;
    const look = personLook(seed, pl.kind === 'elder' ? 'elder' : pl.kind === 'kid' ? 'kid' : 'civ', { sport: pl.kind === 'jogger', bag: pl.kind === 'shopper' || (pl.kind === 'commuter' && r('cb') < 0.5), night: pl.party, dress: pl.kind === 'commuter' });
    if (pl.kind === 'fan') { look.kit = trainKit(); look.key += 'fan'; }
    if (pl.kind === 'worker') { look.kit = { shirt: '#ff8a1e', sec: '#e2c541', shorts: '#2a2f3a', socks: '#111', pat: 0, num: '#fff' }; look.legs = '#2a2f3a'; look.prop = 'broom'; look.key += 'wk'; }
    if (pl.goal.cup) { look.prop = 'cup'; look.key += 'cup'; }
    V.peds.push({ id: seed, seed, kind: pl.kind, party: pl.party, P: look, x, y, path: p, k, off: (r('off') - 0.5) * 0.5, sp, goal: pl.goal, state: 'walk', face: 'S', ph: r('ph') * 8, timer: 0, z: 0,
      dog: pl.kind === 'dog' ? { x, y, col: pickH(seed, 'dc', ['#c98e4a', '#3a2716', '#f4f1ea', '#1b1b1b', '#8a6a3a']), ph: 0, view: 'E' } : null, kid: pl.kind === 'kid' });
    if (fromDoor) openDoor(fromDoor);
  }
  const TALK = ['Did you see the match?', 'Lovely day.', 'Ha! No way.', 'Coffee later?', 'He said what?', 'I know, right?', 'Where are you off to?', 'Busy week.', 'Mm-hm.', 'See you Saturday!', 'The traffic today...', 'Prices these days!'];
  function stepPeds(dt) {
    const M = V.M, now = Places.now();
    const want = Math.round(TV('townPeople') * busy(now));
    if (V.peds.length < want && (V.spawnT = (V.spawnT || 0) - dt) <= 0) { V.spawnT = 1.2; spawnPed(false); }
    V.peds.forEach(p => {
      if (p.gone) return;
      if (p.poseT > 0) p.poseT -= dt;
      if (V.panel && V.panel === p.id) { p.moving = false; p.face = viewOf(V.x - p.x, V.y - p.y); return; }
      if (p.state === 'walk') {
        const last = p.k >= p.path.length;
        const tgt = last ? [p.goal.x, p.goal.y] : p.path[p.k];
        let tx = tgt[0], ty = tgt[1];
        if (!last && p.k + 1 < p.path.length) { const nx = p.path[p.k + 1], dx = nx[0] - tx, dy = nx[1] - ty; tx += -dy * p.off; ty += dx * p.off; } // keep to one side
        const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy);
        // wait at the kerb when a car is coming
        const tile = M.T[Math.floor(ty) * M.W + Math.floor(tx)], here = M.T[Math.floor(p.y) * M.W + Math.floor(p.x)];
        const road = v => v === TownMap.codes.Z || v === TownMap.codes.R;
        if (road(tile) && !road(here)) for (const c of V.cars) { const b = carBox(c); if (tx > b[0] - 1.6 && tx < b[2] + 1.6 && ty > b[1] - 1.6 && ty < b[3] + 1.6 && c.v > 0.3) { p.moving = false; return; } }
        // step round you
        const md = Math.hypot(V.x - p.x, V.y - p.y); if (md < 0.45 && md > 0.001) { p.x += (p.x - V.x) / md * 0.8 * dt; p.y += (p.y - V.y) / md * 0.8 * dt; }
        const s = p.sp * dt;
        if (d <= s) { p.x = tx; p.y = ty; p.k++; if (last) arrive(p); }
        else { p.x += dx / d * s; p.y += dy / d * s; p.face = viewOf(dx, dy); }
        p.moving = p.state === 'walk'; p.ph += dt * (p.kind === 'jogger' ? 7 : 4.2) * p.sp;
      } else {
        p.moving = false; p.timer -= dt;
        if (p.state === 'talk' && (p.btimer = (p.btimer == null ? 1 + hsh(p.seed, 'bt') * 4 : p.btimer) - dt) <= 0) { p.btimer = 5 + hsh(p.seed, 'b' + Math.floor(V.t)) * 6; say3(p, pickH(p.seed + Math.floor(V.t), 'l', TALK)); }
        if (p.state === 'sweep') p.ph += dt * 3;
        if (p.timer <= 0) {
          if (p.goal.then === 'bus') { p.gone = 1; return; }
          // move on: a new plan from here
          const pl = pedPlan(p.seed + 'n' + Math.floor(V.t));
          const np = path(p.x, p.y, pl.goal.x, pl.goal.y);
          if (p.seat) { p.seat.taken = Math.max(0, (p.seat.taken || 1) - 1); p.seat = null; }
          if (!np) { p.gone = 1; return; }
          p.goal = pl.goal; p.path = np; p.k = 0; p.state = 'walk'; p.z = 0; p.partner = null;
        }
      }
      if (p.dog) { const d = p.dog, tx = p.x + 0.55, ty = p.y + 0.35, dx = tx - d.x, dy = ty - d.y, dd = Math.hypot(dx, dy); if (dd > 0.15) { const s = Math.min(dd, (p.sp + 0.6) * dt * (dd > 1 ? 2 : 1)); d.x += dx / dd * s; d.y += dy / dd * s; d.view = viewOf(dx, dy); d.ph += dt * 8; d.moving = true; } else d.moving = false; }
    });
    // people recognise you
    if (S.user.fame >= 20) V.peds.forEach(p => { if (p.gone || p.saw) return; if (Math.hypot(V.x - p.x, V.y - p.y) < 1.6) { p.saw = 1; if (hsh(p.seed, 'rec') < 0.15 + S.user.fame / 200) { say3(p, pickH(p.seed, 'rl', [`Is that ${String(S.user.name || '').split(' ').pop()}?!`, 'No way, it\u2019s him!', 'Can I get a photo?', 'Great goal last week!', 'Legend!'])); p.pose = 'wave'; p.poseT = 2; } } });
    V.peds = V.peds.filter(p => !p.gone);
  }
  function arrive(p) {
    const g = p.goal;
    if (g.leave) { p.gone = 1; return; }
    if (g.enter) { p.gone = 1; const d = V.M.doors.find(x => x.loc === g.enter); if (d) openDoor(d); else if (g.b) V.doorsOpen['shop' + g.b.key] = V.t + 0.8; return; }
    if (g.sit) {
      const so = g.seatObj;
      if (so && (so.taken || 0) >= (so.busStop || so.terrace ? 2 : 1)) { p.state = 'wait'; p.timer = 3 + hsh(p.seed, 'w') * 4; return; }
      if (so) { so.taken = (so.taken || 0) + 1; p.seat = so; }
      p.state = 'sit'; p.timer = g.wait || 30; p.z = g.z || 0; p.face = g.face || 'S';
      if (so && so.busStop && so.taken === 2) p.x += 0.45;
      if (so && so.terrace && so.taken === 2) { p.y -= 1.2; p.face = 'S'; }
      return;
    }
    if (g.sweep) { p.state = 'sweep'; p.timer = g.wait || 30; return; }
    if (g.talk) {
      // find someone to talk to, or wait looking at your phone
      const o = V.peds.find(q => q !== p && !q.gone && q.state === 'walk' && !q.partner && Math.hypot(q.x - p.x, q.y - p.y) < 6 && !q.goal.leave && q.kind !== 'jogger' && !q.dog);
      if (o) { const np = path(o.x, o.y, p.x + 0.8, p.y + 0.2); if (np) { o.goal = { x: p.x + 0.8, y: p.y + 0.2, talk2: 1, wait: g.wait }; o.path = np; o.k = 0; o.partner = p; p.partner = o; } }
      p.state = p.partner ? 'talk' : 'wait'; p.timer = g.wait || 25; p.face = 'E';
      return;
    }
    if (g.talk2) { p.state = 'talk'; p.timer = g.wait || 25; if (p.partner && !p.partner.gone) { p.face = viewOf(p.partner.x - p.x, p.partner.y - p.y); p.partner.face = viewOf(p.x - p.partner.x, p.y - p.partner.y); p.partner.state = 'talk'; } return; }
    p.state = 'wait'; p.timer = g.wait || 10;
  }
  function say3(p, txt) { if (V.bubbles.length >= (V.loc ? 3 : 5) || V.bubbles.some(b => b.who === p || b.text === txt)) return; V.bubbles.push({ who: p, text: txt, t: 2.6 }); }
  function stepBirds(dt) {
    V.birds.forEach(b => {
      if (b.fly === 0) {
        const scare = Math.hypot(V.x - b.x, V.y - b.y) < 1.4 || V.peds.some(p => p.moving && Math.hypot(p.x - b.x, p.y - b.y) < 0.6);
        if (scare) { b.fly = 1; let vx = b.x - V.x, vy = b.y - V.y; const m = Math.hypot(vx, vy) || 1; b.vx = vx / m; b.vy = vy / m; if (window.tone && b.i === 0) tone(1800, 0.05, 'triangle', 0.02); }
        else { b.peck = Math.sin(V.t * 3 + b.i * 2 + b.g) > 0.6 ? 1 : 0; }
      } else if (b.fly === 1) { b.x += b.vx * 3 * dt; b.y += b.vy * 3 * dt; b.z += 30 * dt; if (b.z > 70) { b.fly = 2; b.away = 6 + hsh('bw' + b.g, b.i) * 6; } }
      else if (b.fly === 2) { b.away -= dt; if (b.away <= 0 && Math.hypot(V.x - b.hx, V.y - b.hy) > 3) { b.fly = 3; b.x = b.hx + b.vx * 3; b.y = b.hy + b.vy * 3; b.z = 60; } }
      else { b.x += (b.hx - b.x) * Math.min(1, dt * 1.5); b.y += (b.hy - b.y) * Math.min(1, dt * 1.5); b.z = Math.max(0, b.z - 40 * dt); if (b.z <= 0) { b.fly = 0; b.x = b.hx; b.y = b.hy; } }
    });
  }

  // ================= rooms =================
  function roomState() {
    const t = Places.now();
    return { t, day: S.day, wd: Core.dateOf(S.day).wd, sky: skyAt(t), club: clubCol(), trainingDay: Places.isTrainingDay(), mates: V.loc === 'training' ? Places.matesHere() : [] };
  }
  function inside(loc, wake) {
    V.loc = loc; V.roomKey = null;
    buildRoom();
    const R = V.M;
    if (wake && R.spots.bed) { V.x = R.spots.bed.x; V.y = R.spots.bed.y; V.face = 'S'; }
    else { V.x = 0.9; V.y = R.exit.y; V.face = 'E'; }
    if (blocked(V.x, V.y)) nudgeFree();
    V.cam = null; V.fade = 1;
    if (wake) return;
    Places.spend(5);
    const notes = Places.enter(loc);
    buildRoom();
    const scenes = notes.filter(n => n.scene).map(n => n.scene), bus = notes.find(n => n.bus);
    if (scenes.length) scenePanel(scenes, bus);
    else if (bus) busPanel();
    else if (loc === 'stadium' && Places.matchInfo() && !Places.matchInfo().f.p && !Places.matchInfo().away && !Places.matchInfo().intl) say('The dressing room is at the back. Walk over when you are ready.');
  }
  /** Build (or rebuild, as the half-hours pass) the room and its people. */
  function buildRoom() {
    const st = roomState();
    const key = V.loc + '|' + Math.floor(st.t / 30) + '|' + (st.mates || []).join(',') + '|' + JSON.stringify(S.user.decor || {}) + (S.user.owned || []).length + (S.user.career.trophies || []).length;
    if (V.roomKey === key && V.M && V.M.kind === 'room') { layout(); return; }
    V.roomKey = key;
    const R = Rooms.build(V.loc, st);
    V.M = R; V.peds = []; V.cars = []; V.birds = []; V.bubbles = [];
    V.actors = R.actors.map((a, i) => Object.assign({ id: 'a' + i, px: a.x, py: a.y, ph: i, k: 0, pose0: a.pose, view: a.face }, a, { timer: a.start || 0, P: actorLook(a, i) }));
    V.balls = []; V.kball = null;
    layout();
  }
  function actorLook(a, i) {
    if (a.role === 'dog' || a.role === 'duck') return null;
    if (a.role === 'kit' && a.pid) return playerLook(a.pid);
    if (a.role === 'civteam' && a.pid) return playerLook(a.pid, true);
    return personLook(a.seed || (V.loc + a.role + i), a.role, { sport: a.sport, dress: a.dress, night: a.night, bag: a.bag, kit: a.kit });
  }
  /** Put Places' spots where the room says they stand; people with no place of their own take a free slot. */
  function layout() {
    if (!V.loc) { V.placed = []; return; }
    const R = V.M, slots = R.slots.slice();
    V.placed = Places.spots(V.loc).map((s, i) => {
      const k = s.id.split(':')[0];
      let a = R.spots[s.id] || R.spots[k];
      if (!a) a = slots.shift() || { x: R.W / 2 + (i % 3) - 1, y: R.D / 2 + Math.floor(i / 3) * 0.8, face: 'S' };
      const person = s.kind === 'person';
      return Object.assign({}, s, { x: a.x, y: a.y, z: a.z || 0, face: a.face || 'S', pose: a.pose || (a.sit ? 'sit' : 'idle'), obj: a.obj || null, P: person ? spotLook(s) : null });
    });
    buildSolids();
  }

  // ---- what the people in rooms do ----
  function moveTo(a, tx, ty, sp, dt) { const dx = tx - a.px, dy = ty - a.py, d = Math.hypot(dx, dy); if (d < 0.04) { a.moving = false; return true; } const s = Math.min(d, sp * dt); a.px += dx / d * s; a.py += dy / d * s; a.view = viewOf(dx, dy); a.moving = true; a.ph += dt * sp * 4; return d - s < 0.04; }
  function ballAt(id, x, y, z) { let b = V.balls.find(q => q.id === id); if (!b) V.balls.push(b = { id }); b.x = x; b.y = y; b.z = z || 0; return b; }
  const near = a => Math.hypot(V.x - a.px, V.y - a.py) < 9;
  function stepActors(dt) {
    const R = V.M, T = V.t;
    V.actors.forEach((a, i) => {
      a.timer -= dt; a.moving = false;
      const beh = a.beh;
      if (beh === 'sit') {
        a.pose = 'sit'; a.view = a.face; a.talking = a.chat && Math.floor(T * 2 + i) % 5 < 2;
        if (a.chat && (a.bt = (a.bt == null ? hsh(a.id, 'b') * 8 : a.bt) - dt) <= 0) { a.bt = 7 + hsh(a.id, 'q' + Math.floor(T)) * 8; if (near(a)) say3(a, pickH(a.id + Math.floor(T), 't', V.loc === 'training' ? ['Pass the salt.', 'Who\u2019s in the team?', 'Ha!', 'Gaffer\u2019s in a mood.'] : TALK)); }
      }
      else if (beh === 'pose') { const ps = a.poses || ['idle']; a.pose = ps[Math.floor((T + i * 1.7) * (a.speed || 1) / 3) % ps.length]; a.view = a.face; if (a.chat && (a.bt = (a.bt == null ? 3 + hsh(a.id, 'b') * 8 : a.bt) - dt) <= 0) { a.bt = 8 + hsh(a.id, 'q' + Math.floor(T)) * 8; if (near(a)) say3(a, pickH(a.id + Math.floor(T), 't', TALK)); } }
      else if (beh === 'run') { a.pose = 'run'; a.view = a.face; a.ph += dt * 6; a.moving = true; }
      else if (beh === 'loop' || beh === 'wander') {
        const pts = a.pts; if (!pts || !pts.length) return;
        if (a.timer > 0 && !a.walking) { a.pose = a.pose0 && a.pose0 !== 'idle' ? a.pose0 : 'idle'; return; }
        a.walking = 1;
        const p = pts[a.k % pts.length];
        if (moveTo(a, p[0], p[1], a.run ? 2.2 : 1, dt)) { a.k++; a.walking = 0; a.timer = a.wait || 0; if (p[2]) a.view = p[2]; }
        a.pose = a.moving ? (a.run ? 'run' : a.carry ? 'carry' : 'walk') : 'idle';
        if (a.dog) { const d = a.dogS || (a.dogS = { x: a.px, y: a.py, ph: 0, view: 'E' }); const tx = a.px + 0.5, ty = a.py + 0.3, dx = tx - d.x, dy = ty - d.y, dd = Math.hypot(dx, dy); if (dd > 0.15) { const s = Math.min(dd, 1.6 * dt * (dd > 1 ? 2 : 1)); d.x += dx / dd * s; d.y += dy / dd * s; d.view = viewOf(dx, dy); d.ph += dt * 8; d.moving = true; } else d.moving = false; }
      }
      else if (beh === 'dog') { if (a.timer <= 0) { a.timer = 3 + hsh(a.id, Math.floor(T)) * 4; a.tx = Math.max(1, Math.min(R.W - 1, a.x + (hsh(a.id + 'x', Math.floor(T)) - 0.5) * 3)); a.ty = Math.max(1, Math.min(R.D - 1, a.y + (hsh(a.id + 'y', Math.floor(T)) - 0.5) * 2)); } if (a.tx != null) moveTo(a, a.tx, a.ty, 1.2, dt); }
      else if (beh === 'swim') { const r = 0.9 + (a.i % 2) * 0.4, an = T * 0.3 + a.i * 1.7; a.px = a.x + Math.cos(an) * r; a.py = a.y + Math.sin(an) * r * 0.6; a.view = Math.sin(an) > 0 ? 'W' : 'E'; }
      else if (beh === 'kickabout') {
        const bx = a.box; let kb = V.kball;
        if (!kb || kb.box !== bx) { if (!kb) V.kball = kb = { box: bx, x: (bx[0] + bx[2]) / 2, y: (bx[1] + bx[3]) / 2, vx: 0, vy: 0, z: 0, vz: 0, last: -1 }; else return; }
        const kids = V.actors.filter(q => q.beh === 'kickabout' && q.box === bx);
        if (kids[0] === a) { kb.x += kb.vx * dt; kb.y += kb.vy * dt; kb.vx *= 1 - dt * 0.9; kb.vy *= 1 - dt * 0.9; kb.vz -= 60 * dt; kb.z = Math.max(0, kb.z + kb.vz * dt); if (kb.z === 0) kb.vz = Math.abs(kb.vz) > 10 ? -kb.vz * 0.4 : 0; if (kb.x < bx[0] || kb.x > bx[2]) { kb.vx *= -0.6; kb.x = Math.max(bx[0], Math.min(bx[2], kb.x)); } if (kb.y < bx[1] || kb.y > bx[3]) { kb.vy *= -0.6; kb.y = Math.max(bx[1], Math.min(bx[3], kb.y)); } ballAt('kb', kb.x, kb.y, kb.z); }
        const ds = kids.map(q => Math.hypot(q.px - kb.x, q.py - kb.y)).sort((x, y) => x - y), d = Math.hypot(a.px - kb.x, a.py - kb.y);
        if (d <= ds[Math.min(1, ds.length - 1)]) { moveTo(a, kb.x, kb.y, 1.9, dt); if (d < 0.3 && kb.last !== i && Math.hypot(kb.vx, kb.vy) < 2.5) { const ang = hsh('kick' + Math.floor(T * 3), i) * 6.28; kb.vx = Math.cos(ang) * 4; kb.vy = Math.sin(ang) * 3; kb.vz = hsh('lift' + Math.floor(T * 3), i) < 0.3 ? 22 : 0; kb.last = i; a.kickT = 0.25; if (window.tone && near(a)) tone(160, 0.04, 'square', 0.03); } }
        else moveTo(a, a.x + Math.sin(T * 0.4 + i) * 0.8, a.y + Math.cos(T * 0.3 + i) * 0.6, 0.8, dt);
        a.pose = (a.kickT = (a.kickT || 0) - dt) > 0 ? 'kick' : a.moving ? 'run' : 'idle';
      }
      else if (beh === 'rondo') {
        const ring = V.actors.filter(q => q.beh === 'rondo'), n = ring.length, per = 0.9;
        const pass = Math.floor(T / per), from = ring[(pass * 2) % n], to = ring[(pass * 2 + 1 + (pass % 3)) % n];
        const f = (T % per) / per;
        if (a === ring[0]) ballAt('rondo', from.px + (to.px - from.px) * f, from.py + (to.py - from.py) * f, 0);
        a.view = viewOf(a.cx - a.px, a.cy - a.py); a.pose = a === from && f < 0.25 ? 'kick' : a === to && f > 0.8 ? 'jockey' : 'idle';
      }
      else if (beh === 'press') { const b = V.balls.find(q => q.id === 'rondo'); if (b) moveTo(a, a.cx + (b.x - a.cx) * 0.6, a.cy + (b.y - a.cy) * 0.6, 1.3, dt); a.pose = a.moving ? 'run' : 'jockey'; }
      else if (beh === 'pair') {
        const per = 1.3, ph = (T % (per * 2)) / per, mine = a.other ? ph < 1 : ph >= 1, f = ph % 1;
        const other = V.actors.find(q => q !== a && q.pair === a.pair);
        if (a.other && other) { const [fx, fy, tx, ty] = ph < 1 ? [a.px, a.py, other.px, other.py] : [other.px, other.py, a.px, a.py]; ballAt('pair' + a.pair, fx + (tx - fx) * f, fy + (ty - fy) * f, 0); }
        a.pose = mine && f < 0.2 ? 'kick' : 'idle'; a.view = a.face;
      }
      else if (beh === 'shootq') {
        const per = 5, n = a.n || 1, cyc = Math.floor(T / per), turn = cyc % n === a.i, f = T % per;
        if (turn) {
          if (f < 1.3) { moveTo(a, 6.2, 19 + (a.i - 1) * 0.3, 2.4, dt); a.pose = 'run'; }
          else if (f < 1.6) { a.pose = 'kick'; a.view = 'W'; }
          else { moveTo(a, a.x, a.y, 1.2, dt); a.pose = a.moving ? 'walk' : 'idle'; }
          const tgy = 19 + (hsh('shot' + cyc, a.i) - 0.5) * 2.4;
          V.shotY = tgy; V.shotSave = hsh('sv' + cyc, a.i) < 0.4;
          if (f >= 1.4 && f < 2.1) { const k = (f - 1.4) / 0.7; ballAt('shot', 6 + (1.25 - 6) * k, 19 + (tgy - 19) * k, Math.sin(k * 3.14) * 8); }
          else if (f < 1.4) ballAt('shot', a.px - 0.25, a.py + 0.05, 0);
          else ballAt('shot', V.shotSave ? 2.4 : 1.0, tgy, 0);
          if (f >= 1.6 && !a.shotS) { a.shotS = 1; if (window.tone && near(a)) tone(140, 0.06, 'square', 0.05); } if (f < 1.6) a.shotS = 0;
        } else { moveTo(a, a.x, a.y, 1.2, dt); a.pose = a.moving ? 'walk' : 'idle'; if (!a.moving) a.view = 'W'; }
      }
      else if (beh === 'keeper') {
        const f = T % 5, live = f > 1.3 && f < 2.3;
        const ty = live && V.shotSave ? Math.max(17.6, Math.min(20.4, V.shotY || 19)) : 19;
        moveTo(a, 1.6, ty, 2.5, dt);
        a.pose = live && V.shotSave && f > 1.8 ? 'divefly' : 'gkready'; a.view = 'E';
      }
      else if (beh === 'dribble') {
        const cs = a.cones; if (!cs || !cs.length) return;
        const n = cs.length, pts = a.dpts || (a.dpts = cs.map((c, j) => [c[0], c[1] + (j % 2 ? 0.55 : -0.55)]).concat([[cs[n - 1][0] + 1, cs[n - 1][1]], [cs[0][0] - 1, cs[0][1] + 1.4]]));
        const p = pts[a.k % pts.length]; if (moveTo(a, p[0], p[1], 1.6, dt)) a.k++;
        a.pose = 'run'; const ang = { E: [1, -1], W: [-1, 1], S: [1, 1], N: [-1, -1] }[a.view || 'E']; ballAt('drib', a.px + ang[0] * 0.18, a.py + ang[1] * 0.18, 0);
      }
      else if (beh === 'ladder') {
        const f = (T + (a.start || 0)) % 6;
        if (f < 2.4) { a.px = a.x + 0.25; a.py = a.y0 + (a.y1 - a.y0) * f / 2.4; a.pose = 'sprint'; a.view = 'S'; a.moving = true; a.ph += dt * 10; }
        else { moveTo(a, a.x + 1.1, a.y0 + (a.y1 - a.y0) * (1 - (f - 2.4) / 3.6), 1.4, dt); a.pose = 'walk'; }
      }
      else if (beh === 'arrive') {
        if (a.timer > 0) { a.hidden = 1; a.px = 0.8; a.py = R.exit.y; return; }
        a.hidden = 0;
        if (!moveTo(a, a.to[0], a.to[1], 1.1, dt)) a.pose = 'walk'; else { a.pose = hsh(a.id, 'ar') < 0.5 ? 'phone' : 'idle'; a.view = 'S'; }
      }
    });
  }

  // ================= what is near =================
  function nearest() {
    const M = V.M;
    if (V.loc) {
      if (Math.hypot(V.x - 0.6, V.y - M.exit.y) < 1.1) return { kind: 'exit', label: 'Leave: ' + Places.LOC[V.loc].name, x: 0.4, y: M.exit.y };
      let best = null, bd = 1.15;
      V.placed.forEach(s => { const d = Math.hypot(V.x - s.x, V.y - s.y); if (d < bd) { bd = d; best = { kind: 'spot', s, label: s.label, x: s.x, y: s.y }; } });
      return best;
    }
    let best = null, bd = 1.1;
    M.doors.forEach(d => { const [x, y] = outside(d, 0.35); const dd = Math.hypot(V.x - x, V.y - y); if (dd < bd) { bd = dd; best = { kind: 'door', d, label: 'Enter: ' + Places.LOC[d.loc].name, x: d.x, y: d.y }; } });
    if (best) return best;
    bd = 0.95;
    V.peds.forEach(p => { if (p.gone || (p.kind === 'jogger' && p.moving)) return; const dd = Math.hypot(V.x - p.x, V.y - p.y); if (dd < bd) { bd = dd; best = { kind: 'ped', p, label: ({ dog: 'Say hello (and to the dog)', elder: 'Talk to the old man', kid: 'Talk to the kids', fan: 'Talk to the fan' })[p.kind] || 'Say hello', x: p.x, y: p.y }; } });
    if (best) return best;
    M.objs.forEach(o => { if (!o.busStop) return; const dd = Math.hypot(V.x - (o.x + 1), V.y - (o.y + 1.1)); if (dd < 1.4 && dd < (bd = Math.min(bd, 1.4))) { best = { kind: 'bus', label: 'Bus stop: take the bus', x: o.x + 1, y: o.y + 0.9 }; } });
    if (best) return best;
    if (V.myCar && Math.hypot(V.x - (V.myCar.x + 1), V.y - (V.myCar.y + 0.5)) < 1.5) return { kind: 'car', label: 'Your car: drive somewhere', x: V.myCar.x + 1, y: V.myCar.y + 0.5 };
    return null;
  }
  function use() {
    if (!V || V.panel || V.fadeOut) return;
    const n = V.near; if (!n) return;
    if (n.kind === 'exit') return leave();
    if (n.kind === 'door') { const ce = Places.canEnter(n.d.loc); if (!ce.ok) return say(ce.why); openDoor(n.d); return go(() => inside(n.d.loc)); }
    if (n.kind === 'spot') return spotPanel(n.s.id);
    if (n.kind === 'ped') return pedPanel(n.p);
    if (n.kind === 'bus') return travel('bus');
    if (n.kind === 'car') return travel('car');
  }
  /** A quick fade to black, then the change. */
  function go(f) { if (window.tone) tone(330, 0.05, 'triangle', 0.04); V.fadeOut = { t: 0.22, f }; }
  function leave() { const loc = V.loc; go(() => { toTown(loc); Places.spend(2); checkClock(); }); }

  // ================= panels =================
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /** Show a panel: title, text, and buttons [{label, f, disabled, why, primary}]. */
  function panel(title, text, btns, extra, who) {
    const el = V.root.querySelector('.pv-panel');
    V.panel = who || true; V.keys.clear(); V.panelAct = btns.map(b => b.disabled ? null : b.f);
    el.innerHTML = `<div class="pv-card tw-card"><h2>${esc(title)}</h2><div class="tw-clock">${clockLine()}</div>${extra ? `<div class="tw-res">${esc(extra)}</div>` : ''}${text ? `<p class="pv-talk">${esc(text)}</p>` : ''}
      <div class="tw-btns">${btns.map((b, i) => `<button data-p="${i}" class="${b.primary ? 'primary' : ''}" ${b.disabled ? 'disabled' : ''}>${esc(b.label)}${b.disabled && b.why ? `<small>${esc(b.why)}</small>` : ''}</button>`).join('')}</div></div>`;
    el.hidden = false;
    const f = el.querySelector('button:not([disabled])'); if (f) f.focus();
  }
  function closePanel() { if (!V) return; V.panel = null; V.panelAct = null; const el = V.root.querySelector('.pv-panel'); el.hidden = true; el.innerHTML = ''; if (V.loc) buildRoom(); checkClock(); }
  /** A spot's options; after a choice the result shows above the refreshed options. */
  function spotPanel(spotId, result) {
    const o = Places.options(V.loc, spotId);
    if (!o) { closePanel(); if (result) say(result); return; }
    panel(o.title, o.text, o.choices.map(c => ({ label: c.label, disabled: c.disabled, why: c.why, f: () => doChoice(spotId, c.id) })).concat([{ label: 'Walk away', f: closePanel }]), result);
  }
  function doChoice(spotId, id) {
    let r;
    try { r = Places.choose(V.loc, spotId, id); } catch (e) { console.error(e); r = { text: 'Something went wrong: ' + e.message }; }
    if (window.tone) tone(520, 0.04, 'square', 0.04);
    if (r.action === 'sleep') return sleepNow();
    if (r.action === 'match') return toMatch();
    buildRoom();
    if (r.close || !V.placed.some(s => s.id === spotId)) { closePanel(); say(r.text); }
    else spotPanel(spotId, r.text);
    checkClock();
  }
  /** Someone in the street. */
  function pedPanel(p) {
    const arg = p.kind + '.' + p.seed.replace(/[.:]/g, '_');
    const o = Places.options('street', 'passer:' + arg);
    if (!o) return;
    p.face = viewOf(V.x - p.x, V.y - p.y);
    panel(o.title, o.text, o.choices.map(c => ({ label: c.label, disabled: c.disabled, why: c.why, f: () => {
      let r; try { r = Places.choose('street', 'passer:' + arg, c.id); } catch (e) { console.error(e); r = { text: 'Something went wrong: ' + e.message }; }
      if (window.tone) tone(520, 0.04, 'square', 0.04);
      p.pose = /selfie/.test(c.id) ? 'photo' : /trick/.test(c.id) ? 'clap' : 'wave'; p.poseT = 2.5;
      closePanel(); say(r.text);
    } })).concat([{ label: 'Walk on', f: closePanel }]), null, p.id);
  }
  function scenePanel(list, bus) {
    const sc = list[0];
    panel(sc.title, sc.text, sc.choices.map(c => ({ label: c.label, f: () => { const t = Director.resolve(sc.id, c.id); layout(); const rest = list.slice(1); if (rest.length) { scenePanel(rest, bus); say(t); } else panel(sc.title, '', [{ label: 'OK', primary: true, f: () => { closePanel(); if (bus) busPanel(); } }], t); } })));
  }
  function busPanel() {
    const mi = Places.matchInfo(); if (!mi || mi.f.p) return;
    panel('The team bus', `The squad is boarding for ${mi.opp}. Kick-off ${Places.clockText(mi.ko)}.`, [{ label: 'Get on the bus', primary: true, f: toMatch }, { label: 'Not yet', f: closePanel }]);
  }
  function toMatch() { close(); UI.ACT.playMatch(); }
  function sleepNow() { Places.sleep(); close(); UI.ACT.next(); }
  /** The clock forces a few things: kick-off, and the end of the night. */
  function checkClock() {
    if (!V || V.panel) return;
    const mi = Places.matchInfo(), t = Places.now();
    if (mi && !mi.f.p && t >= mi.ko - 30) return panel('Kick-off', `It is ${Places.clockText(t)}. You have a match to play against ${mi.opp}.`, [{ label: mi.away || mi.intl ? 'Get on the last bus' : 'Run to the dressing room', primary: true, f: toMatch }]);
    if (Places.late()) return panel('Late', 'It is the middle of the night. You head home to bed.', [{ label: 'Go to sleep', primary: true, f: sleepNow }]);
  }
  function say(t) { if (!V || !t) return; const el = V.root.querySelector('.tw-msg'); el.textContent = t; el.hidden = false; V.msgT = 4 + t.length / 40; }
  function clockLine() { const t = Places.now(); return `${Core.WD[Core.dateOf(S.day).wd]} ${Places.clockText(t)} \u00b7 ${Core.money(S.fin.bal)}`; }

  // ---------------- the phone ----------------
  function phone(tab, arg) {
    if (!V) return;
    People.ensure();
    tab = tab || 'msgs';
    const tabs = [['msgs', 'Messages' + (People.unread() ? ` (${People.unread()})` : '')], ['contacts', 'Contacts'], ['plans', 'Plans']];
    const B = [];
    let body = '', title = 'Phone';
    if (tab === 'msgs' && !arg) {
      const th = Object.entries(S.phone.threads).map(([cid, t]) => ({ c: S.chars.find(x => x.id === cid), t })).filter(x => x.c && x.t.length).sort((a, b) => b.t[b.t.length - 1].day - a.t[a.t.length - 1].day);
      People.markRead();
      if (!th.length) body = 'No messages yet.';
      th.slice(0, 12).forEach(x => { const m = x.t[x.t.length - 1], open = x.t.some(y => y.choices && !y.done); B.push({ label: `${x.c.name}${open ? ' \u2022 needs a reply' : ''}: ${m.from === 'me' ? 'You: ' : ''}${m.text.slice(0, 60)}`, f: () => phone('msgs', x.c.id) }); });
    } else if (tab === 'msgs') {
      const c = S.chars.find(x => x.id === arg); title = c.name; const t = People.thread(arg).slice(-8);
      body = t.map(m => (m.from === 'me' ? 'You: ' : c.name.split(' ')[0] + ': ') + m.text).join('\n');
      const open = t.filter(m => m.choices && !m.done).pop();
      if (open) open.choices.forEach(ch => B.push({ label: ch.label, primary: false, f: () => { const r = People.answer(arg, open.id, ch.k); phone('msgs', arg); say(r); } }));
      B.push({ label: 'Text them', f: () => { const r = People.text(arg); phone('msgs', arg); say(r); } });
      B.push({ label: 'Invite them out', f: () => phone('invite', arg) });
    } else if (tab === 'invite') {
      const c = S.chars.find(x => x.id === arg); title = 'Invite ' + c.name.split(' ')[0];
      const ps = People.proposals(arg); body = ps.length ? 'What and when?' : 'No free time in the next week.';
      ps.forEach(p => B.push({ label: `${p.label[0].toUpperCase() + p.label.slice(1)}, ${p.when}`, f: () => { const r = People.invite(arg, p.k, p.day, p.t); phone('msgs', arg); say(r); } }));
    } else if (tab === 'contacts') {
      const cs = People.contacts().slice().sort((a, b) => b.rel - a.rel);
      body = cs.length ? '' : 'Nobody yet.';
      cs.slice(0, 24).forEach(c => B.push({ label: `${c.name} \u00b7 ${c.role}${c.job ? ', ' + c.job : ''} \u00b7 ${c.rel >= 60 ? 'close' : c.rel >= 25 ? 'friendly' : c.rel >= -10 ? 'distant' : 'cold'} (${Math.round(c.rel)})`, f: () => phone('msgs', c.id) }));
    } else if (tab === 'plans') {
      const up = People.upcoming(), sc = Director.pending();
      body = (up.length || sc.length) ? '' : 'Nothing planned. Invite someone from Contacts.';
      up.slice(0, 10).forEach(p => { const c = People.personOf(p); B.push({ label: `${People.when(p)}: ${People.KINDS[p.kind].label} with ${c ? c.name : '?'} (${Places.LOC[p.loc].name})`, f: () => phone('msgs', p.who) }); });
      sc.slice(0, 6).forEach(a => B.push({ label: `${a.day === S.day ? 'Today' : Core.WD[Core.dateOf(a.day).wd]} ${Places.clockText(a.from)}\u2013${Places.clockText(a.to)}: ${Director.scene(a).title} (${Places.LOC[a.loc].name})`, disabled: true, why: 'Be there in person' }));
    }
    const nav = tabs.map(([k, l]) => ({ label: (k === tab ? '\u25b8 ' : '') + l, f: () => phone(k) }));
    panel(title, body, B.concat(nav, [{ label: 'Put the phone away', f: closePanel }]));
  }

  // ---------------- travel ----------------
  /** how: undefined (anywhere), 'bus' (at a shelter), 'car' (at your car). */
  function travel(how) {
    if (!V) return;
    const u = S.user, car = u.owned.some(id => /^car/.test(id));
    const doors = (V.loc ? TownMap.build({ home: homeKind(), season: '' }) : V.M).doors;
    const hereD = V.loc ? doors.find(d => d.loc === V.loc) : null;
    const here = hereD ? { x: hereD.x, y: hereD.y } : { x: V.x, y: V.y };
    const fare = 18, atBus = how === 'bus';
    const tilesPerMin = TV('townWalk') / 22 / Math.max(0.1, TV('townMinPerSec'));
    const seen = new Set();
    const B = doors.filter(d => d.loc !== V.loc && !seen.has(d.loc) && seen.add(d.loc)).map(d => {
      const walk = Math.max(3, Math.round((Math.abs(d.x - here.x) + Math.abs(d.y - here.y)) / tilesPerMin));
      const ce = Places.canEnter(d.loc);
      const go2 = (min, cost, what, msg) => () => { if (cost) Life.pay(-cost, what, 'Lifestyle'); Places.spend(min); closePanel(); go(() => { V.loc = null; inside(d.loc); if (msg) say(msg); }); };
      const opt = atBus ? { t: 'bus about 20 min (\u20ac2)', f: go2(20, 2, 'Bus fare', 'The bus drops you round the corner.') } : car ? { t: 'drive 10 min', f: go2(10, 0, '', 'You park outside.') } : { t: `taxi 15 min (\u20ac${fare})`, f: go2(15, fare, 'Taxi', 'The taxi drops you at the door.') };
      return { label: `${Places.LOC[d.loc].name}: ${opt.t} (walking: about ${walk} min)${ce.ok ? '' : ' \u2014 ' + ce.why}`, disabled: !ce.ok, why: '', f: opt.f };
    });
    const text = atBus ? 'Route 7 goes round the town every few minutes. \u20ac2 a ride.' : car ? 'Your car is parked outside your home.' : 'No car yet: a taxi, the bus from a shelter (\u20ac2), or walk. The Luxury boutique sells cars.';
    panel(atBus ? 'Bus stop' : 'Travel', text, B.concat([{ label: 'Stay here', f: closePanel }]));
  }

  // ================= drawing =================
  /** Everything that stands up in the scene, with its footprint and how to draw it. */
  function sceneItems() {
    const M = V.M, L = [], c = V.ctx, ox = V.ox, oy = V.oy, isTown = M.kind === 'town', nite = dark(Places.now());
    const add = (x0, y0, x1, y1, sx, sy, w, h, f, o) => L.push(Object.assign({ x0, y0, x1, y1, sx, sy, w, h, f }, o || {}));
    const vis = (sx, sy, w, h) => sx + w >= 0 && sy + h >= 0 && sx <= V.vw && sy <= V.vh;
    const sprAt = (spr, x, y, box, o) => { const [px, py] = pt(x, y, 0); const sx = px + ox - spr.ox, sy = py + oy - spr.oy; if (!vis(sx, sy, spr.cv.width, spr.cv.height)) return; add(box[0], box[1], box[2], box[3], sx, sy, spr.cv.width, spr.cv.height, () => c.drawImage(spr.cv, sx, sy), o); };
    const tl = [lightState('x'), lightState('y')];
    M.objs.forEach(o => {
      let spr = o.spr;
      if (!spr && o.b) spr = o.spr2 = IsoArt.building(o.b, { lit: nite > 0.35, club: clubCol(), v: o.b.kind === 'stadium' ? (S.user.club || '') : '' });
      if (!spr) return;
      const [px, py] = pt(o.x, o.y, 0);
      const sx = px + ox - spr.ox, sy = py + oy - spr.oy;
      if (!vis(sx, sy, spr.cv.width, spr.cv.height)) return;
      const dk = o.b && o.b.door ? (o.loc || ('shop' + o.b.key)) : null;
      add(o.x, o.y, o.x + (o.w || 1), o.y + (o.d || 1), sx, sy, spr.cv.width, spr.cv.height, () => { c.drawImage(spr.cv, sx, sy); if (dk && V.doorsOpen[dk] > V.t) drawDoorOpen(o.b); }, { flat: o.flat, top: o.top });
    });
    const people = (p, s, sx, sy, pose, fr, view) => { if (!p.z) shadowAt(c, sx, sy, 8); fig(c, p.P, pose, fr, view, sx, sy, s); };
    if (isTown) {
      M.TL.forEach(q => sprAt(IsoArt.tlight(q.facing, tl[q.axis === 'x' ? 0 : 1]).spr, q.x, q.y, [q.x + 0.3, q.y + 0.3, q.x + 0.7, q.y + 0.7]));
      if (V.myCar) { const mc = V.myCar; sprAt(IsoArt.car('#111111', 'x', 1), mc.x, mc.y, [mc.x + 0.15, mc.y + 0.1, mc.x + 1.85, mc.y + 0.9]); }
      V.cars.forEach(car => {
        const L2 = car.lane, w0 = car.bus ? 4 : 2, spr = car.bus ? IsoArt.bus(L2.axis, L2.dir) : IsoArt.car(car.col, L2.axis, L2.dir);
        const x0 = L2.axis === 'x' ? car.s - w0 / 2 : L2.c - 0.5, y0 = L2.axis === 'x' ? L2.c - 0.5 : car.s - w0 / 2;
        sprAt(spr, x0, y0, carBox(car));
      });
      const fs = TV('townFigScale') || 0.8;
      V.peds.forEach(p => {
        const [px, py] = pt(p.x, p.y, p.z || 0); const sx = px + ox, sy = py + oy;
        if (!vis(sx - 14, sy - 26, 28, 30)) return;
        const s = (p.kid ? 0.78 : 1) * fs;
        const pose = p.poseT > 0 ? p.pose : p.state === 'sit' ? 'sit' : p.state === 'talk' ? (Math.floor(V.t * 1.5 + p.ph) % 3 ? 'talk' : 'idle') : p.state === 'sweep' ? 'sweep' : p.moving ? (p.kind === 'jogger' ? 'run' : 'walk') : (p.state === 'wait' && hsh(p.seed, 'ph') < 0.5 ? 'phone' : 'idle');
        const fr = p.moving ? Math.floor(p.ph * 2) % 8 : Math.floor(V.t * 3 + p.ph) % 4;
        add(p.x - 0.15, p.y - 0.15, p.x + 0.15, p.y + 0.15, sx - 14, sy - 26, 28, 30, () => people(p, s, sx, sy, pose, fr, p.face));
        if (p.dog) { const d = p.dog, [qx, qy] = pt(d.x, d.y, 0), dsx = qx + ox, dsy = qy + oy, ds = IsoArt.dog(d.col, d.view === 'W' || d.view === 'N' ? 'W' : 'E', d.moving ? Math.floor(d.ph) % 2 : 0); add(d.x - 0.1, d.y - 0.1, d.x + 0.1, d.y + 0.1, dsx - 8, dsy - 12, 16, 12, () => { shadowAt(c, dsx, dsy, 8); c.drawImage(ds.cv, dsx - ds.ox, dsy - ds.oy); }); }
      });
      V.birds.forEach(b => { if (b.fly === 2) return; const [px, py] = pt(b.x, b.y, b.z); const sx = px + ox, sy = py + oy; const bs = IsoArt.bird(b.fly ? 2 : b.peck ? 1 : 0); add(b.x - 0.05, b.y - 0.05, b.x + 0.05, b.y + 0.05, sx - 4, sy - 8, 8, 8, () => { if (b.vx - b.vy < 0) { c.save(); c.translate(sx, 0); c.scale(-1, 1); c.drawImage(bs.cv, -bs.ox, sy - bs.oy); c.restore(); } else c.drawImage(bs.cv, sx - bs.ox, sy - bs.oy); }, { top: b.fly ? 1 : 0 }); });
    } else {
      V.actors.forEach(a => {
        if (a.hidden) return;
        const [px, py] = pt(a.px, a.py, a.z || 0); const sx = px + ox, sy = py + oy;
        if (!vis(sx - 14, sy - 26, 28, 30)) return;
        if (a.role === 'dog') { const ds = IsoArt.dog(a.col || '#c98e4a', a.view === 'W' || a.view === 'N' ? 'W' : 'E', a.moving ? Math.floor(a.ph) % 2 : 0); add(a.px - 0.1, a.py - 0.1, a.px + 0.1, a.py + 0.1, sx - 8, sy - 12, 16, 12, () => { shadowAt(c, sx, sy, 8); c.drawImage(ds.cv, sx - ds.ox, sy - ds.oy); }); return; }
        if (a.role === 'duck') { add(a.px - 0.1, a.py - 0.1, a.px + 0.1, a.py + 0.1, sx - 4, sy - 6, 8, 6, () => drawDuck(c, sx, sy, a.view === 'W')); return; }
        const s = a.role === 'kid' ? 0.78 : 1;
        const pose = a.beh === 'sit' ? 'sit' : (a.pose || 'idle'), fr = a.moving || pose === 'run' || pose === 'sprint' ? Math.floor(a.ph * 2) % 8 : Math.floor(V.t * 3 + a.ph) % 4;
        add(a.px - 0.15, a.py - 0.15, a.px + 0.15, a.py + 0.15, sx - 14, sy - 26, 28, 30, () => people(a, s, sx, sy, pose, fr, a.view || a.face || 'S'));
        if (a.dogS) { const d = a.dogS, [qx, qy] = pt(d.x, d.y, 0), dsx = qx + ox, dsy = qy + oy, ds = IsoArt.dog(a.dog, d.view === 'W' || d.view === 'N' ? 'W' : 'E', d.moving ? Math.floor(d.ph) % 2 : 0); add(d.x - 0.1, d.y - 0.1, d.x + 0.1, d.y + 0.1, dsx - 8, dsy - 12, 16, 12, () => { shadowAt(c, dsx, dsy, 8); c.drawImage(ds.cv, dsx - ds.ox, dsy - ds.oy); }); }
      });
      V.placed.forEach((s2, i) => {
        if (!s2.P) return;
        const [px, py] = pt(s2.x, s2.y, s2.z || 0); const sx = px + ox, sy = py + oy;
        if (!vis(sx - 14, sy - 26, 28, 30)) return;
        const close = V.near && V.near.s === s2;
        const facing = close ? viewOf(V.x - s2.x, V.y - s2.y) : s2.face;
        const pose = close && s2.pose !== 'sit' ? 'idle' : s2.pose === 'idle' && Math.floor(V.t / 4 + i) % 3 === 0 ? 'talk' : s2.pose;
        add(s2.x - 0.15, s2.y - 0.15, s2.x + 0.15, s2.y + 0.15, sx - 14, sy - 26, 28, 30, () => people({ P: s2.P, z: s2.z }, 1, sx, sy, pose, Math.floor(V.t * 3 + i) % 4, facing));
      });
      V.balls.forEach(b => { const [px, py] = pt(b.x, b.y, b.z || 0), [gx, gy] = pt(b.x, b.y, 0); const sx = px + ox, sy = py + oy; const bs = IsoArt.ball(); add(b.x - 0.05, b.y - 0.05, b.x + 0.05, b.y + 0.05, sx - 3, sy - 5, 6, 6, () => { c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(gx + ox - 2, gy + oy, 4, 1); c.drawImage(bs.cv, sx - bs.ox, sy - bs.oy); }); });
    }
    // you
    const me = meP(), [mx, my] = pt(V.x, V.y, 0), msx = mx + ox, msy = my + oy;
    const fr = V.moving ? Math.floor(V.ph * 2) % 8 : Math.floor(V.t * 3) % 4;
    const ms = isTown ? (TV('townFigScale') || 0.8) : 1;
    add(V.x - 0.15, V.y - 0.15, V.x + 0.15, V.y + 0.15, msx - 14, msy - 26, 28, 30, () => { shadowAt(c, msx, msy, 8); fig(c, me, V.moving ? (V.run ? 'run' : 'walk') : 'idle', fr, V.face, msx, msy, ms); });
    return L;
  }
  function drawDuck(c, x, y, flip) { x = Math.round(x); y = Math.round(y); const R = (a, b, w, h, col) => { c.fillStyle = col; c.fillRect(flip ? x - a - w : x + a, y + b, w, h); }; R(-4, 0, 8, 1, 'rgba(255,255,255,.5)'); R(-3, -3, 6, 3, '#8a6a3a'); R(1, -5, 3, 3, '#2f6b32'); R(4, -4, 2, 1, '#e2a23a'); R(-3, -3, 2, 1, '#6b4a2e'); }
  function drawDoorOpen(b) {
    const d = b.door, w = d.w || 0.8, P2 = (x, y, z) => { const [a, bb] = pt(x, y, z); return [a + V.ox, bb + V.oy]; };
    const q = d.face === 'y' ? [P2(b.x + d.at - w / 2, b.y + b.d, 0), P2(b.x + d.at + w / 2, b.y + b.d, 0), P2(b.x + d.at + w / 2, b.y + b.d, 16), P2(b.x + d.at - w / 2, b.y + b.d, 16)] : [P2(b.x + b.w, b.y + d.at - w / 2, 0), P2(b.x + b.w, b.y + d.at + w / 2, 0), P2(b.x + b.w, b.y + d.at + w / 2, 16), P2(b.x + b.w, b.y + d.at - w / 2, 16)];
    Iso.poly(V.ctx, q, '#1a1a22');
  }
  /** Depth order: whatever stands further back (smaller x or y) is drawn first; only overlapping pairs are compared. */
  function depthSort(L) {
    const n = L.length, after = Array.from({ length: n }, () => []);
    const ov = (a, b) => a.sx < b.sx + b.w && b.sx < a.sx + a.w && a.sy < b.sy + b.h && b.sy < a.sy + a.h;
    const E = 0.001;
    const cmp = (a, b) => {
      if (!!a.flat !== !!b.flat) return a.flat ? -1 : 1;
      if (!!a.top !== !!b.top) return a.top ? 1 : -1;
      const ax = a.x1 <= b.x0 + E, bx = b.x1 <= a.x0 + E, ay = a.y1 <= b.y0 + E, by = b.y1 <= a.y0 + E;
      if ((ax || ay) && !(bx || by)) return -1;
      if ((bx || by) && !(ax || ay)) return 1;
      return (a.x0 + a.x1 + a.y0 + a.y1) - (b.x0 + b.x1 + b.y0 + b.y1);
    };
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { if (!ov(L[i], L[j])) continue; if (cmp(L[i], L[j]) < 0) after[j].push(i); else after[i].push(j); }
    const out = [], st = new Uint8Array(n);
    const visit = i => { if (st[i]) return; st[i] = 1; for (const j of after[i]) visit(j); st[i] = 2; out.push(L[i]); };
    L.map((_, i) => i).sort((a, b) => (L[a].x0 + L[a].y0) - (L[b].x0 + L[b].y0)).forEach(visit);
    return out;
  }
  /** The light of the hour: dark blue at night, lamps, lit windows, neon, headlights, floodlights. */
  function lighting(nite) {
    const M = V.M, isTown = M.kind === 'town';
    let amb = 0;
    if (isTown || M.outdoor) amb = nite * 0.72;
    if (M.dark) amb = Math.max(amb, 0.7);
    if ((V.weather === 'rain' || V.weather === 'snow') && (isTown || M.outdoor)) amb = Math.max(amb, 0.16);
    if (amb < 0.02) return;
    if (!V.lc || V.lc.width !== V.vw || V.lc.height !== V.vh) { V.lc = document.createElement('canvas'); V.lc.width = V.vw; V.lc.height = V.vh; }
    const l = V.lc.getContext('2d'), ox = V.ox, oy = V.oy;
    l.globalCompositeOperation = 'source-over';
    l.fillStyle = Iso.mix('#ffffff', M.dark ? '#2a1838' : '#2b3866', amb); l.fillRect(0, 0, V.vw, V.vh);
    l.globalCompositeOperation = 'lighter';
    const glow = (x, y, r, col, a) => { if (x < -r || y < -r || x > V.vw + r || y > V.vh + r) return; const g = l.createRadialGradient(x, y, 0, x, y, r); const [cr, cg, cb] = Iso.hex2(col); g.addColorStop(0, `rgba(${cr},${cg},${cb},${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); l.fillStyle = g; l.fillRect(x - r, y - r, r * 2, r * 2); };
    const k = Math.min(1, amb * 1.6), lampsOn = nite > 0.25;
    if (isTown && lampsOn) {
      M.objs.forEach(o => {
        (o.lights || []).forEach(L => { const [px, py] = pt(o.x + L.x, o.y + L.y, L.z); glow(px + ox, py + oy, L.r * 0.6, L.col, 0.6 * k); const [gx, gy] = pt(o.x + L.x, o.y + L.y, 0); glow(gx + ox, gy + oy, L.r, L.col, 0.4 * k); });
        const spr = o.spr2; if (!spr || !spr.lights) return;
        spr.lights.forEach(L => {
          const P2 = (x, y, z) => { const [a, b] = pt(o.x + x, o.y + y, z); return [a + ox, b + oy]; };
          const fy = L.y != null ? L.y : o.b.d, fx = L.x != null ? L.x : o.b.w;
          const q = L.face === 'y' ? [P2(L.x0, fy, L.z0), P2(L.x1, fy, L.z0), P2(L.x1, fy, L.z1), P2(L.x0, fy, L.z1)] : [P2(fx, L.y0, L.z0), P2(fx, L.y1, L.z0), P2(fx, L.y1, L.z1), P2(fx, L.y0, L.z1)];
          const col = L.col || '#ffd98a';
          l.globalAlpha = (L.neon ? 0.9 : 0.7) * k; Iso.poly(l, q, col); l.globalAlpha = 1;
          const cx = (q[0][0] + q[2][0]) / 2, cy = (q[0][1] + q[2][1]) / 2;
          glow(cx, cy, L.flood ? 90 : L.neon ? 34 : 14, col, (L.flood ? 0.5 : L.neon ? 0.45 : 0.22) * k);
        });
      });
      V.cars.forEach(car => { const L2 = car.lane, f = car.s + L2.dir * (car.bus ? 1.9 : 1.0); const [x, y] = L2.axis === 'x' ? [f, L2.c] : [L2.c, f]; const [px, py] = pt(x, y, 4); glow(px + ox, py + oy, 14, '#fff2c0', 0.5 * k); const [hx, hy] = pt(L2.axis === 'x' ? x + L2.dir * 1.3 : x, L2.axis === 'y' ? y + L2.dir * 1.3 : y, 0); glow(hx + ox, hy + oy, 20, '#fff2c0', 0.3 * k); });
    }
    (M.lights || []).forEach(L => { const [px, py] = pt(L.x, L.y, L.z || 30); glow(px + ox, py + oy, L.r || 60, L.col || '#ffd98a', 0.6); });
    if (M.disco) { const d = M.disco; for (let i = 0; i < 4; i++) { const a = V.t * 1.3 + i * 1.57; const [px, py] = pt((d.x0 + d.x1) / 2 + Math.cos(a) * 1.6, (d.y0 + d.y1) / 2 + Math.sin(a) * 1.6, 0); glow(px + ox, py + oy, 34, ['#ff5ad1', '#38e1ff', '#7bff5a', '#ffd23f'][i], 0.8); } }
    if (M.outdoor && M.loc === 'training' && lampsOn) [[1, 9], [25, 9], [1, 29], [25, 29]].forEach(([x, y]) => { const [px, py] = pt(x, y, 0); glow(px + ox, py + oy, 140, '#f4f8ff', 0.45 * k); });
    // a little light around you, so you can always see yourself
    const [mx, my] = pt(V.x, V.y, 10); glow(mx + ox, my + oy, 24, '#ffffff', 0.22 * k);
    l.globalCompositeOperation = 'source-over';
    const c = V.ctx; c.save(); c.globalCompositeOperation = 'multiply'; c.drawImage(V.lc, 0, 0); c.restore();
  }
  function weather() {
    const c = V.ctx, w = V.weather, M = V.M;
    if (!(M.kind === 'town' || M.outdoor)) return;
    if (w === 'rain') { c.fillStyle = 'rgba(180,200,230,.55)'; const n = Math.floor(V.vw * V.vh / 900); for (let i = 0; i < n; i++) { const x = (hsh('rx', i) * V.vw + V.t * 40) % V.vw, y = (hsh('ry', i) * V.vh + V.t * (240 + hsh('rs', i) * 80)) % V.vh; c.fillRect(Math.floor(x), Math.floor(y), 1, 4); } }
    else if (w === 'snow') { c.fillStyle = 'rgba(255,255,255,.85)'; const n = Math.floor(V.vw * V.vh / 1400); for (let i = 0; i < n; i++) { const x = ((hsh('sx', i) * V.vw + Math.sin(V.t + i) * 6 + V.t * 6) % V.vw + V.vw) % V.vw, y = (hsh('sy', i) * V.vh + V.t * (22 + hsh('ss', i) * 14)) % V.vh; const big = hsh('sz', i) < 0.3 ? 2 : 1; c.fillRect(Math.floor(x), Math.floor(y), big, big); } }
    else if (w === 'cloud') { c.fillStyle = 'rgba(90,100,120,.08)'; c.fillRect(0, 0, V.vw, V.vh); }
  }
  /** The camera eases toward you and stops at the edge of the map. */
  function camera(dt) {
    const M = V.M, [mx, my] = pt(V.x, V.y, 12);
    const bx0 = -M.D * 16 - 8, bx1 = M.W * 16 + 8, by0 = -60, by1 = (M.W + M.D) * 8 + 10;
    const fit = (t, a, b, v) => b - a <= v ? (a + b) / 2 - v / 2 : Math.max(a, Math.min(b - v, t));
    const tx = fit(mx - V.vw / 2, bx0, bx1, V.vw), ty = fit(my - V.vh / 2, by0, by1, V.vh);
    if (!V.cam) V.cam = { x: tx, y: ty };
    const k = Math.min(1, dt * 6);
    V.cam.x += (tx - V.cam.x) * k; V.cam.y += (ty - V.cam.y) * k;
    V.ox = Math.round(-V.cam.x); V.oy = Math.round(-V.cam.y);
  }
  function draw(dt) {
    const c = V.ctx, M = V.M, P = Pp(), now = Places.now(), nite = dark(now);
    camera(dt);
    c.fillStyle = M.kind === 'town' ? (V.weather === 'snow' ? '#dfe6ea' : '#4f8a3c') : M.outdoor ? '#4f8a3c' : '#14161c';
    c.fillRect(0, 0, V.vw, V.vh);
    const gr = M.ground; c.drawImage(gr.cv, V.ox - gr.ox, V.oy - gr.oy);
    if (M.disco) { const d = M.disco; for (let y = d.y0; y < d.y1; y++) for (let x = d.x0; x < d.x1; x++) { const on = (x + y + Math.floor(V.t * 3)) % 3; Iso.poly(c, [pt(x + 0.08, y + 0.08, 0), pt(x + 0.92, y + 0.08, 0), pt(x + 0.92, y + 0.92, 0), pt(x + 0.08, y + 0.92, 0)].map(([a, b]) => [a + V.ox, b + V.oy]), ['#ff5ad1', '#38e1ff', '#7a3bff'][on]); } }
    // the place you are next to glows on the floor
    if (V.near && V.near.kind !== 'ped') { const [px, py] = pt(V.near.x, V.near.y, 0); const sx = px + V.ox, sy = py + V.oy; c.fillStyle = 'rgba(242,193,78,.4)'; c.fillRect(sx - 6, sy - 1, 12, 3); c.fillRect(sx - 3, sy - 2, 6, 5); }
    depthSort(sceneItems()).forEach(it => it.f());
    lighting(nite);
    weather();
    // speech bubbles
    V.bubbles = V.bubbles.filter(b => (b.t -= dt) > 0 && !b.who.gone);
    V.bubbles.forEach(b => { const w = b.who, x = w.px != null ? w.px : w.x, y = w.py != null ? w.py : w.y; const [px, py] = pt(x, y, 0); bubble(c, px + V.ox, py + V.oy - (V.loc ? 40 : 34), b.text.toUpperCase()); });
    // labels over the things you can use nearby
    if (V.loc) V.placed.forEach(s => { if (V.near && V.near.s === s) return; if (Math.hypot(V.x - s.x, V.y - s.y) > 4.5) return; const lbl = shortLabel(s); const [px, py] = pt(s.x, s.y, 0); const x = Math.round(px + V.ox), y = py + V.oy - (s.P ? 34 : 24); const w = P.tw(lbl); c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(x - w / 2 - 2, y, w + 4, 8); P.text(c, lbl, x - w / 2, y + 1, s.kind === 'person' ? '#cfe3ff' : '#e8e4da', 1, null); });
    if (V.near) { const n = V.near; const lbl = n.label.toUpperCase().slice(0, 36); const [px, py] = pt(n.x, n.y, 0); const x = Math.round(px + V.ox), y = py + V.oy - (n.kind === 'door' ? 42 : 38) + Math.round(Math.sin(V.t * 4)); const w = P.tw(lbl); const lx = Math.max(2, Math.min(V.vw - w - 4, x - w / 2)); c.fillStyle = 'rgba(0,0,0,.7)'; c.fillRect(lx - 3, y - 1, w + 6, 9); P.text(c, lbl, lx, y + 1, '#f2c14e', 1, null); c.fillStyle = '#f2c14e'; c.fillRect(x - 1, y + 9, 3, 1); c.fillRect(x, y + 10, 1, 1); }
    if (!V.loc) goalArrow(c, P);
    // clock HUD
    const hud = `${Core.WD[Core.dateOf(S.day).wd].slice(0, 3).toUpperCase()} ${Places.clockText(now)}`;
    const narrow = V.vw * V.ki < 640, hk = narrow ? 1 : 2, hy = narrow ? Math.ceil(46 / V.ki) : 4;
    const wx = V.loc && !M.outdoor ? '' : ({ rain: ' RAIN', snow: ' SNOW', cloud: ' CLOUDY', clear: nite > 0.5 ? ' CLEAR' : ' SUNNY' }[V.weather] || '');
    c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(4, hy, P.tw(hud, hk) + 8, 8 * hk); P.text(c, hud, 8, hy + 2, '#ffffff', hk, null);
    const mi = Places.matchInfo(); const where = (V.loc ? Places.LOC[V.loc].name.toUpperCase() : 'TOWN') + wx + ' - ';
    const sub = where + (mi && !mi.f.p ? `MATCH ${Places.clockText(mi.ko)} V ${String(mi.opp).toUpperCase().slice(0, 18)}` : Places.isTrainingDay() && !Places.today().trained && now <= H(11) ? 'TRAINING 10:00' : 'FREE TIME');
    const sy = hy + 8 * hk + 1; c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(4, sy, P.tw(sub) + 6, 9); P.text(c, sub, 7, sy + 2, mi && !mi.f.p ? '#f2c14e' : '#9fe6a0', 1, null);
    // fades between places
    if (V.fadeOut) { V.fadeOut.t -= dt; c.fillStyle = `rgba(0,0,0,${Math.min(1, 1 - V.fadeOut.t / 0.22)})`; c.fillRect(0, 0, V.vw, V.vh); if (V.fadeOut.t <= 0) { const f = V.fadeOut.f; V.fadeOut = null; f(); V.fade = 1; } }
    else if (V.fade > 0) { c.fillStyle = `rgba(0,0,0,${V.fade})`; c.fillRect(0, 0, V.vw, V.vh); V.fade = Math.max(0, V.fade - dt * 4); }
  }
  function bubble(c, x, y, s) { const P = Pp(); const w = P.tw(s) + 6; x = Math.round(Math.max(1, Math.min(V.vw - w - 1, x - w / 2))); y = Math.round(y); c.fillStyle = '#0e1117'; c.fillRect(x - 1, y - 1, w + 2, 11); c.fillStyle = '#fff'; c.fillRect(x, y, w, 9); c.fillRect(x + w / 2 - 1, y + 9, 3, 2); c.fillRect(x + w / 2, y + 11, 1, 1); P.text(c, s, x + 3, y + 2, '#111', 1, null); }
  /** Where you need to be next: a label over the door, or an arrow at the edge of the screen. */
  function goalArrow(c, P) {
    const mi = Places.matchInfo(), now = Places.now(), d = Places.today();
    let loc = null, lbl = '';
    if (mi && !mi.f.p && now >= mi.ko - 240) { loc = mi.away || mi.intl ? 'training' : 'stadium'; lbl = mi.away || mi.intl ? 'TEAM BUS' : 'STADIUM'; }
    else if (Places.isTrainingDay() && !d.trained && now < H(11)) { loc = 'training'; lbl = 'TRAINING 10:00'; }
    if (!loc) return;
    const door = V.M.doors.find(x => x.loc === loc); if (!door) return;
    const [px, py] = pt(door.x, door.y, 0), sx = px + V.ox, sy = py + V.oy;
    if (sx > 20 && sx < V.vw - 20 && sy > 60 && sy < V.vh - 20) { const y = sy - 54 + Math.round(Math.sin(V.t * 3) * 2); const w = P.tw(lbl); c.fillStyle = 'rgba(20,60,30,.85)'; c.fillRect(sx - w / 2 - 3, y - 1, w + 6, 9); P.text(c, lbl, sx - w / 2, y + 1, '#9fe6a0', 1, null); c.fillStyle = '#9fe6a0'; c.fillRect(sx - 1, y + 9, 3, 2); return; }
    const [mx, my] = pt(V.x, V.y, 0), a = Math.atan2(sy - (my + V.oy), sx - (mx + V.ox));
    const X = Math.round(Math.max(16, Math.min(V.vw - 16, V.vw / 2 + Math.cos(a) * (V.vw / 2 - 20)))), Y = Math.round(Math.max(56, Math.min(V.vh - 26, V.vh / 2 + Math.sin(a) * (V.vh / 2 - 20))));
    c.fillStyle = '#0e1117'; c.fillRect(X - 5, Y - 5, 11, 11); c.fillStyle = '#9fe6a0';
    for (let i = -3; i <= 3; i++) { const t2 = 3 - Math.abs(i); c.fillRect(Math.round(X + Math.cos(a) * t2 - Math.sin(a) * i), Math.round(Y + Math.sin(a) * t2 + Math.cos(a) * i), 1, 1); }
    for (let i = 0; i < 4; i++) c.fillRect(Math.round(X - Math.cos(a) * i), Math.round(Y - Math.sin(a) * i), 1, 1);
    const w = P.tw(lbl); const lx = Math.max(2, Math.min(V.vw - w - 4, X - w / 2)); const ly = Y + (Y > V.vh / 2 ? -16 : 8); c.fillStyle = 'rgba(0,0,0,.65)'; c.fillRect(lx - 2, ly - 1, w + 4, 9); P.text(c, lbl, lx, ly + 1, '#9fe6a0', 1, null);
  }
  /** The short name over a spot: a role or a first name. */
  function shortLabel(s) {
    const k = s.id.split(':')[0];
    const L = { coach: 'COACH', physio: 'PHYSIO', manager: 'MANAGER', press: 'PRESS', director: 'DIRECTOR', kitman: 'KIT MAN', scout: 'SCOUT', academy: 'ACADEMY', gymkit: 'GYM', chef: 'CANTEEN', fan: 'FAN', stranger: '?', waiter: 'WAITER', vip: 'VIP', cage: 'CAGE', dressing: 'DRESSING ROOM', luxury: 'LUXURY', furniture: 'HOME STORE', tech: 'TECH', clothes: 'CLOTHES', food: 'FOOD COURT', locker: 'LOCKERS', shooting: 'SHOOTING', cones: 'DRIBBLING', trainer: 'TRAINER', spin: 'SPIN', snacks: 'POPCORN', bath: 'BATHROOM' }[k];
    return (L || s.label.split(/[ (:]/)[0]).toUpperCase().slice(0, 14);
  }

  // ================= sound =================
  function ambience(dt) {
    if (!window.noise || !window.tone || (window.isMuted && isMuted())) return;
    V.snd -= dt; if (V.snd > 0) return;
    V.snd = 2.2;
    const M = V.M, nite = dark(Places.now()), sec = Math.floor(V.t);
    if (M.kind === 'town') {
      noise(2.6, 0.01 + V.cars.length * 0.001, 180);
      if (V.weather === 'rain') noise(2.6, 0.03, 2600);
      if (nite < 0.4 && V.weather === 'clear' && hsh('bird', sec) < 0.5) { const f = 2400 + hsh('bf', sec) * 900; tone(f, 0.06, 'sine', 0.02); setTimeout(() => window.tone && tone(f * 1.2, 0.05, 'sine', 0.015), 90); }
    } else if (M.loc === 'club') { V.snd = 0.5; tone(55, 0.18, 'sine', 0.2); noise(0.06, 0.03, 6000); }
    else if (['cafe', 'restaurant', 'mall', 'cinema'].includes(M.loc)) noise(2.6, 0.016, 520);
    else if (M.loc === 'gym') { noise(2.6, 0.01, 400); if (hsh('clank', sec) < 0.4) tone(900, 0.05, 'triangle', 0.02); }
    else if (M.outdoor) { if (M.loc === 'training' && hsh('wh', sec) < 0.15) tone(2800, 0.12, 'sine', 0.03); if (nite < 0.4 && hsh('bird2', sec) < 0.4) tone(2600, 0.06, 'sine', 0.015); }
  }

  // ================= the loop =================
  function frame(ts) {
    if (!V) return;
    const t0 = performance.now();
    const dt = Math.min(0.05, (ts - (V.last || ts)) / 1000); V.last = ts; V.t += dt;
    if (!V.panel && !V.fadeOut) step(dt);
    if (V.M.kind === 'town') { stepCars(dt); stepPeds(dt); stepBirds(dt); }
    else stepActors(dt);
    if (V.msgT > 0) { V.msgT -= dt; if (V.msgT <= 0) V.root.querySelector('.tw-msg').hidden = true; }
    V.near = V.panel || V.fadeOut ? null : nearest();
    const pr = V.root.querySelector('.tw-prompt'); if (V.near) { pr.hidden = false; const b = pr.querySelector('button'); const L = 'E \u00b7 ' + V.near.label; if (b.textContent !== L) b.textContent = L; } else pr.hidden = true;
    const bd = V.root.querySelector('.tw-badge'); const n = People.unread(); bd.hidden = !n; if (n) bd.textContent = n;
    // rooms refresh as the half-hours pass (who is in, what they are doing)
    if (V.loc && !V.panel && !V.fadeOut && (V.rk = (V.rk || 0) - dt) <= 0) { V.rk = 2; const k0 = V.roomKey; buildRoom(); if (V.roomKey !== k0 && blocked(V.x, V.y)) nudgeFree(); }
    draw(dt);
    ambience(dt);
    V.ft.push(performance.now() - t0); if (V.ft.length > 120) V.ft.shift();
    V.raf = requestAnimationFrame(frame);
  }

  return { open, close, active, _v: () => V, _use: use, _phone: phone, _travel: travel, _look: personLook, _blocked: (x, y) => blocked(x, y), _inside: loc => inside(loc), _toTown: loc => toTown(loc) };
})();
