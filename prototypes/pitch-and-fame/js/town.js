// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does living the week feel like a living football world that keeps producing stories?
// Date: 2026-12-21
// Town: the walkable pixel town. A street of buildings you walk between, and inside each one the spots
// Places lists right now (the bed, the physio, a team-mate, a friend you arranged to meet...), drawn as
// furniture and people you walk up to. E (or the on-screen button) talks or uses; choices go through
// Places.choose, so everything here is the same game the menus show. Also the phone (messages,
// contacts, plans) and travel. The clock runs while you walk outside and when you do things.
'use strict';

const Town = (() => {
  const PE = PitchEngine;
  const Pp = () => PitchView._parts;
  const H = h => h * 60;
  let V = null;

  // ---------------- the street ----------------
  const WW = 760, WH = 300, ROAD = [126, 152];
  /** Buildings on the street: top row doors face down, bottom row doors face up. */
  const BUILD = [
    { loc: 'home', x: 24, y: 24, w: 100, h: 84, roof: '#8a4b3a', wall: '#d9c7a7' },
    { loc: 'cafe', x: 150, y: 44, w: 70, h: 64, roof: '#2e6b5e', wall: '#efe2c8', awn: '#c0392b' },
    { loc: 'restaurant', x: 240, y: 36, w: 92, h: 72, roof: '#6d2727', wall: '#e9d9bd', awn: '#1f4d3a' },
    { loc: 'gym', x: 356, y: 30, w: 100, h: 78, roof: '#33405a', wall: '#b9c2cf' },
    { loc: 'cinema', x: 480, y: 22, w: 104, h: 86, roof: '#4b2e6b', wall: '#2b2238', neon: '#ff5ad1' },
    { loc: 'family', x: 610, y: 36, w: 96, h: 72, roof: '#7a5a3a', wall: '#e2d2b0' },
    { loc: 'training', x: 20, y: 176, w: 170, h: 100, roof: '#1f4f2a', wall: '#d8dde4', bot: 1 },
    { loc: 'stadium', x: 214, y: 170, w: 160, h: 116, roof: '#5a5f6a', wall: '#9aa3b0', bot: 1 },
    { loc: 'mall', x: 398, y: 180, w: 120, h: 96, roof: '#2a5d8a', wall: '#dfe6ee', bot: 1 },
    { loc: 'club', x: 540, y: 186, w: 70, h: 80, roof: '#161616', wall: '#26222e', neon: '#38e1ff', bot: 1 },
    { loc: 'park', x: 630, y: 172, w: 120, h: 112, park: 1, bot: 1 },
  ];
  const door = b => ({ x: b.x + b.w / 2, y: b.bot ? b.y - 2 : b.y + b.h + 2 });

  // ---------------- rooms ----------------
  const RW = 320, RH = 190;
  /** Where objects stand in each room (people use the free slots). */
  const OBJ = {
    home: { bed: [44, 70], wardrobe: [96, 56], mirror: [132, 56], desk: [172, 58], trophies: [214, 56], kitchen: [276, 62], tv: [236, 128], hobby: [60, 140], garden: [296, 150] },
    training: { coach: [64, 92], gymkit: [196, 60], chef: [244, 60], physio: [292, 60], manager: [292, 112], press: [244, 112], director: [196, 112], kitman: [176, 158], scout: [236, 158], academy: [292, 158] },
    stadium: { dressing: [80, 70], shop: [180, 62], museum: [262, 62] },
    cafe: { counter: [90, 60], table: [220, 110] },
    restaurant: { waiter: [160, 70] },
    gym: { weights: [90, 70], treadmill: [230, 70] },
    cinema: { ticket: [160, 64] },
    mall: { clothes: [52, 62], furniture: [116, 62], tech: [180, 62], luxury: [244, 62], food: [160, 130] },
    club: { bar: [70, 64], dance: [190, 110], vip: [280, 70] },
    park: { bench: [70, 90], cage: [220, 80], path: [150, 140], view: [290, 60] },
    family: {},
  };
  const SLOTS = [[110, 118], [150, 104], [200, 132], [130, 150], [250, 100], [96, 168], [270, 140], [170, 160], [56, 120], [210, 92]];
  const FLOOR = { home: ['#7a5a3c', '#6e5034'], training: ['#3d8c45', '#36803e'], stadium: ['#4a4f5c', '#454a56'], cafe: ['#a8794e', '#9c6f46'], restaurant: ['#5a2f2f', '#512a2a'], gym: ['#3a3f4a', '#353a44'],
    cinema: ['#3b1f2e', '#341b29'], mall: ['#d9d4c8', '#cfc9bc'], club: ['#1a1424', '#221a30'], park: ['#4f9a4a', '#4a9245'], family: ['#8a6a48', '#7e6040'] };

  // ---------------- figures ----------------
  const hsh = (k, s) => PE.hash(k + s);
  function npcP(key, kit, opt) {
    const h = s => hsh(key, s);
    return Object.assign({ key: 'tw' + key + (kit.shirt || ''), skin: Art.SKIN[Math.floor(h('s') * 6)], hair: [0, 1, 2, 3, 4, 7, 8, 9, 15, 16][Math.floor(h('h') * 10)], hc: Art.HAIRC[Math.floor(h('c') * Art.HAIRC.length)],
      beard: h('b') < 0.25 ? 1 + Math.floor(h('B') * 2) : 0, build: h('u') < 0.35 ? 1 : 0, kit, boot: '#151515', num: null }, opt || {});
  }
  const casualKit = key => { const C = ['#5b6b84', '#e0592f', '#2fbf71', '#e8e4da', '#7c3aed', '#d4a017', '#2a6df4', '#b23a48', '#3a3a3a']; const a = C[Math.floor(hsh(key, 't') * C.length)], b = ['#2c3e66', '#1b1b1b', '#3d3d3d', '#5a4632'][Math.floor(hsh(key, 'p') * 4)]; return { shirt: a, sec: a, shorts: b, socks: '#222', pat: 0, num: '#fff' }; };
  const clubCol = () => { const c = S.clubs[S.user.club]; return c && c.col ? c.col : ['#2a6df4', '#ffffff']; };
  const trainKit = () => { const [a, b] = clubCol(); return { shirt: a, sec: b, shorts: '#1b1f2a', socks: a, pat: 0, num: '#fff' }; };
  const staffKit = () => { const [a] = clubCol(); return { shirt: '#1d2230', sec: a, shorts: '#1d2230', socks: '#111', pat: 0, num: '#fff' }; };
  function meP() {
    const u = S.user, L = u.look || {}, o = Places.CLOTHES.find(c => c.id === u.outfit) || Places.CLOTHES[1];
    const [a, b] = clubCol();
    const top = o.top === 'club' ? a : o.top, bot = o.bottom === 'club2' ? '#1b1f2a' : o.bottom;
    const inKit = V && V.loc === 'training' && Places.today().trained === false && Places.now() < H(11) && Places.isTrainingDay();
    const kit = inKit ? trainKit() : { shirt: top, sec: o.top === 'club' ? b : top, shorts: bot, socks: '#222', pat: 0, num: '#fff' };
    return { key: 'me' + u.outfit + (L.hair || 0) + (L.beard || 0) + (L.hairColor || 0) + (inKit ? 'k' : ''), skin: Art.SKIN[(L.skin || 0) % 6], hair: L.hair || 0, hc: Art.HAIRC[(L.hairColor || 0) % Art.HAIRC.length], beard: L.beard || 0,
      build: L.build || 0, kit, boot: Art.BOOTS[(+L.boots || 0) % Art.BOOTS.length][1], num: null };
  }
  /** The figure for a person spot. */
  function personP(loc, s) {
    const [k, arg] = s.id.split(':');
    if (k === 'mate' && S.players[arg]) { const p = S.players[arg]; const L = p.look || {}; return npcP(arg, trainKit(), L.skin != null ? { skin: Art.SKIN[L.skin % 6], hair: L.hair || 0, hc: Art.HAIRC[(L.hairColor || 0) % Art.HAIRC.length] } : {}); }
    if (['coach', 'physio', 'manager', 'press', 'director', 'kitman', 'scout', 'academy'].includes(k)) return npcP((S.user.club || '') + k, staffKit());
    if (k === 'fan') return npcP(S.day + loc + 'fan', trainKit());
    if (k === 'waiter') return npcP(loc + 'waiter', { shirt: '#f4f4f4', sec: '#111', shorts: '#111', socks: '#111', pat: 0, num: '#111' });
    if (k === 'dressing') return npcP((S.user.club || '') + 'kitman', staffKit());
    if (k === 'vip' || k === 'cage') return npcP(S.day + loc + k, casualKit(S.day + k));
    return npcP((arg || '') + k + (k === 'stranger' ? S.day + loc : ''), casualKit((arg || '') + k + S.day));
  }

  // ---------------- open / close ----------------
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
    V = { root, cv, ctx: cv.getContext('2d'), loc: null, x: 0, y: 0, face: 'S', ph: 0, moving: false, keys: new Set(), stick: { x: 0, y: 0, on: false }, t: 0, last: 0, panel: null, near: null, walkMin: 0, msgT: 0 };
    V.bg = buildStreet();
    V.onKey = e => keyEvent(e, true); V.onKeyUp = e => keyEvent(e, false); V.onResize = () => resize();
    addEventListener('keydown', V.onKey); addEventListener('keyup', V.onKeyUp); addEventListener('resize', V.onResize);
    root.addEventListener('click', onClick);
    bindTouch(); resize();
    // you wake up at home, or step back out where you were
    const d = Places.today();
    if (where) { V.loc = null; const b = BUILD.find(x => x.loc === where); const dd = door(b); V.x = dd.x; V.y = dd.y + (b.bot ? -10 : 10); }
    else if (d.loc && d.loc !== 'home' && d.inTown) { const b = BUILD.find(x => x.loc === d.loc); const dd = door(b); V.loc = null; V.x = dd.x; V.y = dd.y + (b.bot ? -10 : 10); }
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
  /** Back to the menus (the day stays where it is). */
  function toMenus() { close(); UI.render(); }

  function resize() {
    if (!V) return;
    const sw = innerWidth, sh = innerHeight;
    // whole screen pixels per game pixel; narrow (phone) screens see at least ~190 game pixels across
    const ki = Math.max(1, Math.min(Math.round(sh / 210), Math.floor(sw / 190)));
    V.vh = Math.ceil(sh / ki); V.vw = Math.min(WW, Math.ceil(sw / ki));
    V.cv.width = V.vw; V.cv.height = V.vh; V.ki = ki;
    V.cv.style.width = V.vw * ki + 'px'; V.cv.style.height = V.vh * ki + 'px';
    V.ctx.imageSmoothingEnabled = false;
  }

  // ---------------- input ----------------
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

  // ---------------- moving ----------------
  function solid(x, y) {
    if (V.loc) return x < 12 || x > RW - 12 || y < 46 || y > RH - 6;
    if (x < 6 || x > WW - 6 || y < 8 || y > WH - 6) return true;
    return BUILD.some(b => x > b.x - 3 && x < b.x + b.w + 3 && y > b.y - 2 && y < b.y + b.h + 2);
  }
  function step(dt) {
    let mx = 0, my = 0;
    for (const k of V.keys) if (MOVE[k]) { mx += MOVE[k][0]; my += MOVE[k][1]; }
    if (V.stick.on && Math.hypot(V.stick.x, V.stick.y) > 0.15) { mx = V.stick.x; my = V.stick.y; }
    const d = Math.hypot(mx, my); if (d > 1) { mx /= d; my /= d; }
    V.moving = d > 0.1;
    if (!V.moving) return;
    const run = V.keys.has('ShiftLeft') || V.keys.has('ShiftRight') || Math.hypot(V.stick.x, V.stick.y) > 0.9;
    const sp = (run ? 105 : 62) * dt;
    const nx = V.x + mx * sp, ny = V.y + my * sp;
    if (!solid(nx, V.y)) V.x = nx;
    if (!solid(V.x, ny)) V.y = ny;
    V.face = Math.abs(mx) > Math.abs(my) ? (mx > 0 ? 'E' : 'W') : (my > 0 ? 'S' : 'N');
    V.ph += dt * (run ? 7 : 4.5);
    // walking around town takes time: about a minute of game time every second outside
    if (!V.loc) { V.walkMin += dt * 1.1; if (V.walkMin >= 5) { Places.spend(5); V.walkMin -= 5; checkClock(); } }
  }

  // ---------------- what is near ----------------
  function nearest() {
    if (V.loc) {
      if (Math.hypot(V.x - RW / 2, V.y - (RH - 8)) < 16) return { kind: 'exit', label: 'Leave: ' + Places.LOC[V.loc].name };
      let best = null, bd = 22;
      V.spots.forEach(s => { const d = Math.hypot(V.x - s.x, V.y - (s.y + 4)); if (d < bd) { bd = d; best = { kind: 'spot', s, label: s.label }; } });
      return best;
    }
    let best = null, bd = 18;
    BUILD.forEach(b => { const dd = door(b); const d = Math.hypot(V.x - dd.x, V.y - dd.y); if (d < bd) { bd = d; best = { kind: 'door', b, label: 'Enter: ' + Places.LOC[b.loc].name }; } });
    return best;
  }
  function use() {
    if (!V || V.panel) return;
    const n = V.near; if (!n) return;
    if (n.kind === 'exit') return outside();
    if (n.kind === 'door') { const ce = Places.canEnter(n.b.loc); if (!ce.ok) return say(ce.why); return inside(n.b.loc); }
    if (n.kind === 'spot') return spotPanel(n.s.id);
  }

  // ---------------- going in and out ----------------
  function inside(loc, wake) {
    V.loc = loc; V.x = wake ? 60 : RW / 2; V.y = wake ? 96 : RH - 22; V.face = wake ? 'S' : 'N';
    layout();
    if (wake) return;
    Places.spend(5);
    const notes = Places.enter(loc);
    layout();
    const scenes = notes.filter(n => n.scene).map(n => n.scene), bus = notes.find(n => n.bus);
    if (scenes.length) scenePanel(scenes, bus);
    else if (bus) busPanel();
    else if (loc === 'stadium' && Places.matchInfo() && !Places.matchInfo().f.p && !Places.matchInfo().away && !Places.matchInfo().intl) say('The dressing room is at the back. Walk over when you are ready.');
  }
  function outside() {
    const b = BUILD.find(x => x.loc === V.loc); const dd = door(b);
    V.loc = null; V.x = dd.x; V.y = dd.y + (b.bot ? -10 : 10); V.face = b.bot ? 'N' : 'S';
    Places.spend(2); checkClock();
  }
  /** Place the spots of the room. */
  function layout() {
    if (!V.loc) { V.spots = []; return; }
    const obj = OBJ[V.loc] || {}; let si = 0;
    V.spots = Places.spots(V.loc).map(s => {
      const k = s.id.split(':')[0];
      const at = obj[k] || SLOTS[si++ % SLOTS.length];
      return Object.assign({}, s, { x: at[0], y: at[1], P: s.kind === 'person' ? personP(V.loc, s) : null });
    });
  }

  // ---------------- panels ----------------
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /** Show a panel: title, text, and buttons [{label, f, disabled, why, primary}]. */
  function panel(title, text, btns, extra) {
    const el = V.root.querySelector('.pv-panel');
    V.panel = true; V.keys.clear(); V.panelAct = btns.map(b => b.disabled ? null : b.f);
    el.innerHTML = `<div class="pv-card tw-card"><h2>${esc(title)}</h2><div class="tw-clock">${clockLine()}</div>${extra ? `<div class="tw-res">${esc(extra)}</div>` : ''}${text ? `<p class="pv-talk">${esc(text)}</p>` : ''}
      <div class="tw-btns">${btns.map((b, i) => `<button data-p="${i}" class="${b.primary ? 'primary' : ''}" ${b.disabled ? 'disabled' : ''}>${esc(b.label)}${b.disabled && b.why ? `<small>${esc(b.why)}</small>` : ''}</button>`).join('')}</div></div>`;
    el.hidden = false;
    const f = el.querySelector('button:not([disabled])'); if (f) f.focus();
  }
  function closePanel() { if (!V) return; V.panel = null; V.panelAct = null; const el = V.root.querySelector('.pv-panel'); el.hidden = true; el.innerHTML = ''; layout(); checkClock(); }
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
    layout();
    if (r.close || !V.spots.some(s => s.id === spotId)) { closePanel(); say(r.text); }
    else spotPanel(spotId, r.text);
    checkClock();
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
  function travel() {
    if (!V) return;
    const u = S.user, car = u.owned.some(id => /^car/.test(id));
    const here = V.loc ? door(BUILD.find(b => b.loc === V.loc)) : { x: V.x, y: V.y };
    const fare = 18;
    const B = BUILD.filter(b => b.loc !== V.loc).map(b => {
      const dd = door(b), dist = Math.hypot(dd.x - here.x, dd.y - here.y), walk = Math.max(5, Math.round(dist / 6));
      const ce = Places.canEnter(b.loc);
      const go = (min, cost, how) => () => { if (cost) Life.pay(-cost, 'Taxi', 'Lifestyle'); Places.spend(min); closePanel(); V.loc = null; inside(b.loc); if (how) say(how); };
      return { label: `${Places.LOC[b.loc].name}: ${car ? 'drive 10 min' : `taxi 15 min (\u20ac${fare})`}, (walking: about ${walk} min)${ce.ok ? '' : ' \u2014 ' + ce.why}`, disabled: !ce.ok, why: '', f: car ? go(10, 0, 'You park outside.') : go(15, fare, 'The taxi drops you at the door.') };
    });
    panel('Travel', car ? 'Your car is outside.' : 'No car yet: taxis, or walk the street yourself (Luxury boutique sells cars).', B.concat([{ label: 'Stay here', f: closePanel }]));
  }

  // ---------------- drawing ----------------
  function buildStreet() {
    const cv = document.createElement('canvas'); cv.width = WW; cv.height = WH; const c = cv.getContext('2d');
    const T = Pp().text;
    c.fillStyle = '#4c8f48'; c.fillRect(0, 0, WW, WH);
    for (let i = 0; i < 260; i++) { c.fillStyle = i % 2 ? '#468742' : '#56994f'; c.fillRect(Math.floor(hsh('g', i) * WW), Math.floor(hsh('h', i) * WH), 2, 1); }
    // pavements and road
    c.fillStyle = '#b9b4a8'; c.fillRect(0, ROAD[0] - 14, WW, ROAD[1] - ROAD[0] + 28);
    c.fillStyle = '#3b3f47'; c.fillRect(0, ROAD[0], WW, ROAD[1] - ROAD[0]);
    c.fillStyle = '#e9e1c4'; for (let x = 6; x < WW; x += 24) c.fillRect(x, (ROAD[0] + ROAD[1]) / 2 - 1, 12, 2);
    c.fillStyle = '#a49f93'; for (let x = 0; x < WW; x += 12) { c.fillRect(x, ROAD[0] - 14, 1, 14); c.fillRect(x, ROAD[1], 1, 14); }
    BUILD.forEach(b => {
      const dd = door(b);
      // path to the door
      c.fillStyle = '#b9b4a8'; if (b.bot) c.fillRect(dd.x - 6, ROAD[1] + 14, 12, b.y - ROAD[1] - 14); else c.fillRect(dd.x - 6, b.y + b.h, 12, ROAD[0] - 14 - b.y - b.h);
      if (b.park) {
        c.fillStyle = '#5fae58'; c.fillRect(b.x, b.y, b.w, b.h);
        c.fillStyle = '#c9b68a'; c.fillRect(b.x + 8, b.y + 50, b.w - 16, 6); c.fillRect(b.x + b.w / 2 - 3, b.y, 6, b.h - 8);
        c.fillStyle = '#4a86c8'; c.fillRect(b.x + 18, b.y + 66, 30, 18); c.fillStyle = '#7fb2e5'; c.fillRect(b.x + 22, b.y + 70, 10, 3);
        for (let i = 0; i < 7; i++) tree(c, b.x + 12 + hsh('pt', i) * (b.w - 24), b.y + 10 + hsh('pu', i) * (b.h - 24));
        c.fillStyle = '#5a3d22'; for (let x = b.x; x < b.x + b.w; x += 6) { if (Math.abs(x - dd.x) > 8) { c.fillRect(x, b.y, 2, 6); } } c.fillRect(b.x, b.y + 2, b.w, 1);
        T(c, 'PARK', b.x + b.w / 2 - Pp().tw('PARK') / 2, b.y - 12, '#fff');
        return;
      }
      // shadow, walls, roof
      c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(b.x + 4, b.y + 4, b.w, b.h);
      c.fillStyle = b.wall; c.fillRect(b.x, b.y, b.w, b.h);
      const rh = Math.round(b.h * 0.42);
      if (b.bot) { c.fillStyle = b.roof; c.fillRect(b.x - 3, b.y + b.h - rh, b.w + 6, rh + 4); c.fillStyle = shade(b.roof, 0.12); c.fillRect(b.x - 3, b.y + b.h - rh, b.w + 6, 3); }
      else { c.fillStyle = b.roof; c.fillRect(b.x - 3, b.y - 6, b.w + 6, rh); c.fillStyle = shade(b.roof, -0.2); c.fillRect(b.x - 3, b.y - 6 + rh - 3, b.w + 6, 3); }
      // windows
      const wy = b.bot ? b.y + 22 : b.y + Math.round(b.h * 0.5);
      for (let x = b.x + 8; x < b.x + b.w - 14; x += 18) { if (Math.abs(x + 5 - dd.x) < 12) continue; c.fillStyle = '#26323f'; c.fillRect(x, wy, 10, 10); c.fillStyle = b.neon ? b.neon : '#9cc7e8'; c.fillRect(x + 1, wy + 1, 8, 4); }
      if (b.awn) { c.fillStyle = b.awn; c.fillRect(b.x + 4, wy - 5, b.w - 8, 4); c.fillStyle = '#fff'; for (let x = b.x + 4; x < b.x + b.w - 4; x += 8) c.fillRect(x, wy - 5, 4, 4); }
      if (b.loc === 'stadium') { c.fillStyle = '#c8ced8'; [b.x + 6, b.x + b.w - 9].forEach(x => c.fillRect(x, b.y + b.h - rh - 16, 3, 18)); c.fillStyle = '#fff7c2'; [b.x + 3, b.x + b.w - 12].forEach(x => c.fillRect(x, b.y + b.h - rh - 20, 9, 5)); c.fillStyle = '#3d8c45'; c.fillRect(b.x + 30, b.y + b.h - rh + 6, b.w - 60, rh - 12); c.strokeStyle = '#e8f2e8'; c.strokeRect(b.x + 30.5, b.y + b.h - rh + 6.5, b.w - 61, rh - 13); }
      if (b.loc === 'training') { c.fillStyle = '#3d8c45'; c.fillRect(b.x + 10, b.y + b.h - rh + 6, b.w - 20, rh - 12); c.fillStyle = '#e8f2e8'; c.fillRect(b.x + b.w / 2, b.y + b.h - rh + 6, 1, rh - 12); }
      // door, sign
      const dy = b.bot ? b.y : b.y + b.h - 14;
      c.fillStyle = '#3a2a1c'; c.fillRect(dd.x - 6, dy, 12, 14); c.fillStyle = '#e2b04a'; c.fillRect(dd.x + 3, dy + 7, 2, 2);
      const name = Places.LOC[b.loc].name.toUpperCase();
      const sx = b.x + b.w / 2 - Pp().tw(name) / 2, sy = b.bot ? b.y + 40 : b.y + rh - 10;
      c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(sx - 3, sy - 2, Pp().tw(name) + 6, 9);
      T(c, name, sx, sy, b.neon || '#ffffff', 1, null);
    });
    for (let x = 30; x < WW; x += 96) { lamp(c, x, ROAD[0] - 10); lamp(c, x + 48, ROAD[1] + 12); }
    [[140, 20], [345, 112], [600, 120], [200, 160], [530, 290], [16, 290]].forEach(([x, y]) => tree(c, x, y));
    return cv;
  }
  function tree(c, x, y) { x = Math.round(x); y = Math.round(y); c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(x - 6, y + 6, 14, 4); c.fillStyle = '#5a3d22'; c.fillRect(x - 1, y, 3, 8); c.fillStyle = '#2f7a35'; c.fillRect(x - 6, y - 8, 13, 10); c.fillStyle = '#3d9443'; c.fillRect(x - 4, y - 11, 9, 6); c.fillStyle = '#58b05c'; c.fillRect(x - 2, y - 9, 3, 2); }
  function lamp(c, x, y) { c.fillStyle = '#2a2d33'; c.fillRect(x, y - 14, 2, 16); c.fillStyle = '#f6e7a1'; c.fillRect(x - 1, y - 16, 4, 3); }
  function shade(hex, k) { const n = parseInt(hex.slice(1), 16); const f = v => Math.max(0, Math.min(255, Math.round(v + 255 * k))); return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map(v => v.toString(16).padStart(2, '0')).join(''); }

  /** Furniture for an object spot. */
  function furn(c, id, x, y) {
    const R = (col, dx, dy, w, h) => { c.fillStyle = col; c.fillRect(Math.round(x + dx), Math.round(y + dy), w, h); };
    const u = S.user, dec = u.decor || {};
    const k = id.split(':')[0];
    switch (k) {
      case 'bed': R('#3a2a1c', -16, -14, 32, 26); R(dec.bed === 'bed_lux' ? '#1e2b4a' : dec.bed === 'bed_good' ? '#3b5b8a' : '#6b7fa6', -14, -8, 28, 18); R('#f2f2f2', -12, -12, 10, 5); R('#f2f2f2', 2, -12, 10, 5); break;
      case 'wardrobe': R('#6b4a2e', -10, -26, 20, 30); R('#4f361f', -1, -24, 2, 26); R('#e2b04a', -4, -10, 2, 2); R('#e2b04a', 2, -10, 2, 2); break;
      case 'mirror': R('#c9a227', -6, -26, 12, 22); R('#bfe3f2', -4, -24, 8, 18); break;
      case 'desk': R('#6b4a2e', -14, -10, 28, 10); R('#2a2d33', -6, -18, 12, 8); R('#7fd1ff', -5, -17, 10, 6); R('#4f361f', -12, 0, 2, 6); R('#4f361f', 10, 0, 2, 6); break;
      case 'trophies': R('#4f361f', -14, -28, 28, 32); R('#2a1f16', -12, -26, 24, 28); { const n = Math.min(6, (u.career.trophies || []).length + (u.career.awards || []).length); for (let i = 0; i < n; i++) R('#e2c541', -10 + (i % 3) * 8, -22 + Math.floor(i / 3) * 12, 4, 7); } break;
      case 'kitchen': R('#c9ced6', -22, -16, 44, 18); R('#8a9099', -22, -16, 44, 3); R('#2a2d33', 4, -12, 10, 8); R('#d9534f', -16, -12, 6, 4); break;
      case 'tv': R('#2a2d33', -16, -34, 32, 18); R('#3a6ea5', -14, -32, 28, 14); R('#7a3b3b', -20, -6, 40, 12); R('#8f4a4a', -20, -10, 40, 5); break;
      case 'hobby': (dec.extra || []).slice(0, 3).forEach((e, i) => R({ guitar: '#c0712f', books: '#3b5b8a', camera: '#222', homegym: '#666', console: '#111', plants: '#2f7a35' }[e] || '#888', -14 + i * 10, -14, 8, 14)); break;
      case 'garden': R('#4f9a4a', -18, -10, 36, 18); if (u.owned.includes('p3') || u.owned.includes('p4')) R('#4a9ad8', -14, -6, 28, 10); break;
      case 'gymkit': R('#555', -14, -8, 28, 4); R('#222', -16, -12, 4, 12); R('#222', 12, -12, 4, 12); break;
      case 'chef': R('#c9ced6', -16, -14, 32, 14); R('#e2c541', -10, -18, 6, 4); R('#d9534f', 2, -18, 6, 4); break;
      case 'dressing': R('#3a3f4a', -26, -22, 52, 22); for (let i = 0; i < 5; i++) R(clubCol()[0], -24 + i * 10, -20, 8, 10); break;
      case 'shop': R('#e8e4da', -14, -20, 28, 20); R(clubCol()[0], -10, -18, 8, 10); R(clubCol()[0], 2, -18, 8, 10); break;
      case 'museum': R('#c9a227', -12, -24, 24, 20); R('#3a2a1c', -10, -22, 20, 16); R('#e2c541', -3, -18, 6, 9); break;
      case 'counter': R('#6b4a2e', -26, -14, 52, 14); R('#c9ced6', 10, -22, 10, 8); R('#e8e4da', -18, -18, 4, 4); break;
      case 'table': R('#6b4a2e', -10, -8, 20, 10); R('#e8e4da', -4, -10, 6, 3); break;
      case 'weights': R('#333', -18, -4, 36, 3); R('#111', -22, -10, 6, 14); R('#111', 16, -10, 6, 14); break;
      case 'treadmill': R('#2a2d33', -16, -6, 32, 8); R('#555', 10, -20, 4, 16); R('#7fd1ff', 8, -22, 8, 4); break;
      case 'ticket': R('#6b2e4b', -20, -22, 40, 22); R('#ffde59', -16, -18, 32, 6); break;
      case 'clothes': R('#e0592f', -12, -22, 8, 14); R('#2a6df4', -2, -22, 8, 14); R('#e8e4da', 8, -22, 6, 14); R('#555', -14, -24, 30, 2); break;
      case 'furniture': R('#8f4a4a', -14, -10, 28, 10); R('#6b4a2e', -14, -18, 6, 8); break;
      case 'tech': R('#111', -12, -20, 10, 12); R('#c0712f', 2, -24, 6, 18); break;
      case 'luxury': R('#1a1a1a', -14, -22, 28, 22); R('#c9a227', -10, -18, 6, 6); R('#c9a227', 2, -18, 8, 4); break;
      case 'food': R('#c9ced6', -20, -12, 40, 12); R('#e2c541', -14, -16, 6, 4); R('#2f7a35', 2, -16, 6, 4); break;
      case 'bar': R('#3a2a1c', -26, -14, 52, 14); for (let i = 0; i < 6; i++) R(['#38e1ff', '#ff5ad1', '#e2c541'][i % 3], -22 + i * 8, -24, 3, 8); break;
      case 'dance': for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) R(((i + j + Math.floor(V.t * 2)) % 2) ? '#ff5ad1' : '#38e1ff', -24 + i * 12, -12 + j * 8, 11, 7); break;
      case 'bench': R('#6b4a2e', -12, -8, 24, 4); R('#6b4a2e', -12, -14, 24, 3); R('#3a2a1c', -10, -4, 2, 4); R('#3a2a1c', 8, -4, 2, 4); break;
      case 'path': R('#c9b68a', -30, -4, 60, 8); break;
      case 'view': R('#8a9099', -8, -6, 16, 6); R('#555', -1, -18, 2, 12); break;
      default: R('#555', -8, -12, 16, 12);
    }
  }
  function room(c, ox, oy) {
    const [f1, f2] = FLOOR[V.loc] || ['#555', '#4d4d4d'];
    const dec = S.user.decor || {};
    let wall = { home: '#c8b896', training: '#d8dde4', stadium: '#7a808c', cafe: '#efe2c8', restaurant: '#7d3b3b', gym: '#6d7686', cinema: '#2b2238', mall: '#eef1f5', club: '#120d1a', park: '#7fb8e5', family: '#e2d2b0' }[V.loc] || '#888';
    if (V.loc === 'home' && dec.wall) { const w = Places.DECOR.find(x => x.id === dec.wall); if (w) wall = w.col === 'club' ? clubCol()[0] : w.col; }
    c.fillStyle = '#0b0e14'; c.fillRect(0, 0, V.vw, V.vh);
    c.save(); c.beginPath(); c.rect(ox, oy, RW, RH); c.clip();
    for (let y = 40; y < RH; y += 8) for (let x = 0; x < RW + 16; x += 16) { c.fillStyle = ((x + y) / 8) % 2 ? f1 : f2; c.fillRect(ox + x + (y % 16 ? 8 : 0) - 8, oy + y, 16, 8); }
    c.restore();
    if (V.loc === 'training') { c.fillStyle = '#3d8c45'; c.fillRect(ox, oy + 40, 150, RH - 40); c.strokeStyle = '#e8f2e8'; c.strokeRect(ox + 8.5, oy + 48.5, 130, RH - 62); c.beginPath(); c.arc(ox + 74, oy + 48 + (RH - 62) / 2, 14, 0, 7); c.stroke(); c.fillStyle = '#d8dde4'; c.fillRect(ox + 150, oy + 40, 2, RH - 40); }
    if (V.loc === 'park') { c.fillStyle = '#c9b68a'; c.fillRect(ox, oy + 132, RW, 14); }
    if (V.loc === 'home' && dec.rug) { c.fillStyle = '#8a3b5b'; c.fillRect(ox + 190, oy + 112, 60, 30); c.fillStyle = '#a8577a'; c.fillRect(ox + 194, oy + 116, 52, 22); }
    c.fillStyle = wall; c.fillRect(ox, oy, RW, 42); c.fillStyle = shade(wall.length === 7 ? wall : '#888888', -0.18); c.fillRect(ox, oy + 38, RW, 4);
    if (V.loc === 'home' && dec.poster) { c.fillStyle = '#fff'; c.fillRect(ox + 250, oy + 8, 16, 20); c.fillStyle = dec.poster === 'poster_shirt' ? clubCol()[0] : '#3a6ea5'; c.fillRect(ox + 252, oy + 10, 12, 16); }
    if (V.loc === 'home' && (dec.extra || []).includes('plants')) { c.fillStyle = '#2f7a35'; c.fillRect(ox + 14, oy + 30, 8, 10); c.fillRect(ox + 300, oy + 30, 8, 10); }
    // exit mat
    c.fillStyle = '#3a2a1c'; c.fillRect(ox + RW / 2 - 14, oy + RH - 8, 28, 8); c.fillStyle = '#e2b04a'; Pp().text(c, 'EXIT', ox + RW / 2 - 7, oy + RH - 7, '#e2b04a', 1, null);
  }

  function frame(ts) {
    if (!V) return;
    const dt = Math.min(0.05, (ts - (V.last || ts)) / 1000); V.last = ts; V.t += dt;
    if (!V.panel) step(dt);
    if (V.msgT > 0) { V.msgT -= dt; if (V.msgT <= 0) V.root.querySelector('.tw-msg').hidden = true; }
    V.near = V.panel ? null : nearest();
    const pr = V.root.querySelector('.tw-prompt'); if (V.near) { pr.hidden = false; const b = pr.querySelector('button'); const L = 'E \u00b7 ' + V.near.label; if (b.textContent !== L) b.textContent = L; } else pr.hidden = true;
    const bd = V.root.querySelector('.tw-badge'); const n = People.unread(); bd.hidden = !n; if (n) bd.textContent = n;
    draw();
    V.raf = requestAnimationFrame(frame);
  }
  function draw() {
    const c = V.ctx, P = Pp(), me = meP();
    const W = V.loc ? RW : WW, Hh = V.loc ? RH : WH;
    const camx = W <= V.vw ? -(V.vw - W) / 2 : Math.max(0, Math.min(W - V.vw, V.x - V.vw / 2));
    const camy = Hh <= V.vh ? -(V.vh - Hh) / 2 : Math.max(0, Math.min(Hh - V.vh, V.y - V.vh / 2));
    const ox = Math.round(-camx), oy = Math.round(-camy);
    const fr = V.moving ? Math.floor(V.ph * 2) % 8 : Math.floor(V.t * 3) % 4;
    const list = [];
    if (V.loc) {
      room(c, ox, oy);
      V.spots.forEach((s, i) => {
        if (s.P) list.push({ y: s.y, f: () => { shadowAt(c, ox + s.x, oy + s.y); P.drawFig(c, s.P, 'idle', Math.floor(V.t * 3 + i) % 4, s.x < V.x - 8 ? 'E' : s.x > V.x + 8 ? 'W' : 'S', ox + s.x, oy + s.y); } });
        else list.push({ y: s.y - 6, f: () => furn(c, s.id, ox + s.x, oy + s.y) });
      });
    } else {
      c.fillStyle = '#4c8f48'; c.fillRect(0, 0, V.vw, V.vh);
      c.drawImage(V.bg, ox, oy);
      // cars and people on the street (just life going on)
      for (let i = 0; i < 3; i++) { const sp = 40 + i * 17, x = ((V.t * sp + i * 260) % (WW + 80)) - 40, y = i % 2 ? ROAD[0] + 4 : ROAD[1] - 12; const cx = i % 2 ? WW - x : x; car(c, ox + cx, oy + y, ['#d9534f', '#3a6ea5', '#e2c541'][i]); }
      for (let i = 0; i < 4; i++) { const sp = 14 + i * 3, dir = i % 2 ? -1 : 1, x = ((V.t * sp + i * 190) % (WW + 40)) - 20, px = dir > 0 ? x : WW - x, py = i % 2 ? ROAD[0] - 6 : ROAD[1] + 10; const Pp2 = npcP('walker' + i + S.day, casualKit('w' + i + S.day)); list.push({ y: py, f: () => { shadowAt(c, ox + px, oy + py); P.drawFig(c, Pp2, 'walk', Math.floor(V.t * 4 + i) % 8, dir > 0 ? 'E' : 'W', ox + px, oy + py); } }); }
      if (S.user.owned.some(id => /^car/.test(id))) car(c, ox + 128, oy + ROAD[0] - 12, '#111');
      // closed doors look shut
      BUILD.forEach(b => { if (!Places.canEnter(b.loc).ok) { const dd = door(b); c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(ox + dd.x - 6, oy + (b.bot ? b.y : b.y + b.h - 14), 12, 14); } });
      const night = Places.now() >= H(19.5) || Places.now() < H(7);
      if (night) { c.fillStyle = 'rgba(10,14,40,.38)'; c.fillRect(0, 0, V.vw, V.vh); }
    }
    list.push({ y: V.y, f: () => { shadowAt(c, ox + V.x, oy + V.y); P.drawFig(c, me, V.moving ? 'walk' : 'idle', fr, V.face, ox + V.x, oy + V.y); } });
    list.sort((a, b) => a.y - b.y).forEach(e => e.f());
    if (V.loc) V.spots.forEach(s => { if (V.near && V.near.s === s) return; const lbl = shortLabel(s); const w = P.tw(lbl); c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(ox + s.x - w / 2 - 2, oy + s.y - (s.P ? 38 : 34), w + 4, 8); P.text(c, lbl, ox + s.x - w / 2, oy + s.y - (s.P ? 37 : 33), s.kind === 'person' ? '#cfe3ff' : '#e8e4da', 1, null); });
    if (V.near && V.near.kind === 'spot') { const s = V.near.s; const lbl = s.label.toUpperCase().slice(0, 34); const w = P.tw(lbl); c.fillStyle = 'rgba(0,0,0,.65)'; c.fillRect(ox + s.x - w / 2 - 3, oy + s.y - 40, w + 6, 9); P.text(c, lbl, ox + s.x - w / 2, oy + s.y - 38, '#f2c14e', 1, null); }
    // clock HUD
    const hud = `${Core.WD[Core.dateOf(S.day).wd].slice(0, 3).toUpperCase()} ${Places.clockText(Places.now())}`;
    // on narrow screens the clock sits under the buttons, smaller
    const narrow = V.vw * V.ki < 640, hk = narrow ? 1 : 2, hy = narrow ? Math.ceil(46 / V.ki) : 4;
    c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(4, hy, P.tw(hud, hk) + 8, 8 * hk); P.text(c, hud, 8, hy + 2, '#ffffff', hk, null);
    const mi = Places.matchInfo(); const where = V.loc ? Places.LOC[V.loc].name.toUpperCase() + ' - ' : '';
    const sub = where + (mi && !mi.f.p ? `MATCH ${Places.clockText(mi.ko)} V ${String(mi.opp).toUpperCase().slice(0, 18)}` : Places.isTrainingDay() && !Places.today().trained && Places.now() <= H(11) ? 'TRAINING 10:00' : 'FREE TIME');
    if (sub) { const sy = hy + 8 * hk + 1; c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(4, sy, P.tw(sub) + 6, 9); P.text(c, sub, 7, sy + 2, mi && !mi.f.p ? '#f2c14e' : '#9fe6a0', 1, null); }
  }
  /** The short name over a spot: a role or a first name. */
  function shortLabel(s) {
    const k = s.id.split(':')[0];
    const L = { coach: 'COACH', physio: 'PHYSIO', manager: 'MANAGER', press: 'PRESS', director: 'DIRECTOR', kitman: 'KIT MAN', scout: 'SCOUT', academy: 'ACADEMY', gymkit: 'GYM', chef: 'CANTEEN', fan: 'FAN', stranger: '?', waiter: 'WAITER', vip: 'VIP', cage: 'CAGE', dressing: 'DRESSING ROOM', luxury: 'LUXURY', furniture: 'HOME STORE', tech: 'TECH', clothes: 'CLOTHES', food: 'FOOD COURT' }[k];
    return (L || s.label.split(/[ (:]/)[0]).toUpperCase().slice(0, 14);
  }
  function car(c, x, y, col) { x = Math.round(x); y = Math.round(y); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x - 11, y + 7, 24, 3); c.fillStyle = col; c.fillRect(x - 12, y, 24, 8); c.fillStyle = shade(col, 0.15); c.fillRect(x - 7, y - 4, 13, 5); c.fillStyle = '#9cc7e8'; c.fillRect(x - 5, y - 3, 9, 3); c.fillStyle = '#111'; c.fillRect(x - 9, y + 7, 5, 3); c.fillRect(x + 5, y + 7, 5, 3); }
  function shadowAt(c, x, y) { c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(Math.round(x - 4), Math.round(y - 1), 8, 2); }

  return { open, close, active, BUILD, _v: () => V, _use: use, _phone: phone, _travel: travel };
})();
