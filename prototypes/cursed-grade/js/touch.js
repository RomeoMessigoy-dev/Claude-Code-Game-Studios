// PROTOTYPE - NOT FOR PRODUCTION
// Question: does moving and fighting as a sorcerer feel fluid and powerful enough that you want to keep going from Grade 4 toward Special Grade?
// Date: 2026-12-19
// Touch controls for phones and tablets; a desktop keeps the keyboard and shows none of this.
// Each button sends the key the keyboard would (a KeyboardEvent with its event.code), so the game
// has one input path. Layout: a floating joystick on the left with USE, CHARGE and LOCK above it;
// on the right HIT under the thumb, HEAVY / DASH / JUMP / BLOCK around it, the four technique
// buttons in an arc above, and DOMAIN / ULT / HEAL above those; a thin strip at the top for the
// menu, map, OK, pause, the phone keyboard and the layout editor. The editor moves and resizes
// any button, sets opacity, and saves the layout per device kind. Shown on touch screens, or ?touch=1.
'use strict';
(function () {
  const qs = new URLSearchParams(location.search);
  const coarse = window.matchMedia && matchMedia('(pointer: coarse)').matches;
  if (!(coarse || qs.get('touch') === '1') || qs.get('touch') === '0') return;
  const SAVE_KEY = 'cursedGrade.touch.v1';
  // the page's View and UI are top-level consts, not window properties
  const V = typeof View !== 'undefined' ? View : null, GUI = () => (typeof UI !== 'undefined' ? UI : null);

  /** Sends one key event to the game, exactly as the keyboard would. */
  function key(type, code) { window.dispatchEvent(new KeyboardEvent(type, { code, key: code, bubbles: true })); }
  /** A quick press and release, for one-shot keys (typing, pausing). */
  function tap(code) { key('keydown', code); setTimeout(() => key('keyup', code), 60); }

  // ---- the layout: [code, label, group, anchor, x, y, size] ----------------------------------------
  // anchor br: x, y measured from the right and bottom edges to the button's centre, in units.
  // bl: from the left and bottom. top: the strip beside the status panel (x is the slot).
  const arc = (r, deg) => [1.5 + r * Math.cos(deg * Math.PI / 180), 1.45 + r * Math.sin(deg * Math.PI / 180)];
  const DEFAULT = [
    ['KeyJ', 'HIT', 'attack', 'br', 1.5, 1.45, 1.75],
    ['KeyK', 'HEAVY', 'attack', 'br', 3.45, 0.95, 1.15],
    ['KeyL', 'BLOCK', 'attack', 'br', 5.05, 0.8, 0.95],
    ['ShiftLeft', 'DASH', 'move', 'br', 3.0, 2.75, 1.1],
    ['Space', 'JUMP', 'move', 'br', 1.35, 3.4, 1.1],
    ['Digit1', '1', 'tech', 'br', ...arc(3.6, 25), 0.95], ['Digit2', '2', 'tech', 'br', ...arc(3.6, 50), 0.95],
    ['Digit3', '3', 'tech', 'br', ...arc(3.6, 75), 0.95], ['Digit4', '4', 'tech', 'br', ...arc(3.6, 100), 0.95],
    ['KeyR', 'DOMAIN', 'special', 'br', ...arc(5.25, 40), 0.85], ['KeyQ', 'ULT', 'special', 'br', ...arc(5.25, 62), 0.85], ['KeyH', 'HEAL', 'special', 'br', ...arc(5.25, 84), 0.85],
    ['KeyE', 'USE', 'world', 'bl', 0.8, 4.55, 0.95], ['KeyC', 'CHARGE', 'world', 'bl', 1.95, 4.55, 0.95], ['KeyT', 'LOCK', 'world', 'bl', 3.1, 4.55, 0.95],
    ['Tab', 'MENU', 'strip', 'top', 0, 0, 1], ['KeyM', 'MAP', 'strip', 'top', 1, 0, 1], ['Enter', 'OK', 'strip', 'top', 2, 0, 1],
    ['KeyP', 'PAUSE', 'strip', 'top', 3, 0, 1], ['abc', 'ABC', 'strip', 'top', 4, 0, 1], ['edit', 'EDIT', 'strip', 'top', 5, 0, 1],
  ];
  const GROUP_EDGE = { attack: '#ffffff', move: '#ffffff', tech: '#8ad0ff', special: '#ffd84f', world: '#c8b8e8', strip: '#c8c4d8' };

  // ---- saved preferences: per device kind, offsets and sizes for each button ------------------------
  let prefs = {};
  try { prefs = JSON.parse(localStorage.getItem(SAVE_KEY)) || {}; } catch (e) { prefs = {}; }
  const autoKind = () => Math.min(innerWidth, innerHeight) >= tune.touchTabletMin ? 'tablet' : 'phone';
  const kind = () => prefs.force || autoKind();
  const P = () => { const k = kind(); prefs[k] = prefs[k] || { scale: 1, opacity: null, items: {} }; return prefs[k]; };
  function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(prefs)); return true; } catch (e) { return false; } }

  const css = document.createElement('style');
  css.textContent = `
    #touch { position: absolute; inset: 0; z-index: 10; touch-action: none; user-select: none; -webkit-user-select: none;
      -webkit-touch-callout: none; font: bold 11px monospace; pointer-events: none; }
    #touch .tb { position: absolute; display: flex; align-items: center; justify-content: center; border-radius: 50%;
      background: rgba(20, 12, 30, 0.7); color: #fff; border: 2px solid #fff; box-shadow: 0 0 0 2px #000;
      text-align: center; line-height: 1; pointer-events: auto; box-sizing: border-box; }
    #touch .tb.on { background: #c8323c; }
    #touch .tb.strip { border-radius: 6px; border-width: 1px; }
    #touch .tb.sel { outline: 3px dashed #ffd84f; outline-offset: 2px; }
    #touch .zone { position: absolute; left: 0; top: 0; bottom: 0; pointer-events: auto; }
    #touch .stick { position: absolute; border-radius: 50%; pointer-events: none; box-sizing: border-box; }
    #touch .base { border: 2px solid rgba(255,255,255,0.85); background: rgba(0,0,0,0.3); box-shadow: 0 0 0 2px #000; }
    #touch .knob { background: rgba(255,255,255,0.85); border: 2px solid #000; }
    #touch .turn { position: absolute; left: 0; right: 0; top: 44px; text-align: center; color: #fff; font: bold 13px monospace; display: none; }
    #touch input { position: fixed; left: 0; top: 0; width: 1px; height: 1px; opacity: 0; font-size: 16px; border: 0; padding: 0; pointer-events: none; }
    #touch .editor { position: absolute; left: 50%; top: 40px; transform: translateX(-50%); background: rgba(12,10,22,0.95);
      border: 2px solid #8a7ac8; box-shadow: 0 0 0 2px #000; padding: 8px; color: #f4f0e0; pointer-events: auto; display: none;
      max-width: 96vw; text-align: center; font: bold 11px monospace; }
    #touch .editor .row { display: flex; flex-wrap: wrap; gap: 4px; justify-content: center; margin-top: 6px; }
    #touch .editor button { font: bold 11px monospace; color: #f4f0e0; background: #2a2440; border: 1px solid #8a7ac8; padding: 6px 8px; min-width: 44px; min-height: 30px; }
    #touch .editor button.go { background: #2f6a3a; } #touch .editor button.no { background: #5a2a34; }
  `;
  document.head.appendChild(css);
  const pad = document.createElement('div'); pad.id = 'touch';
  pad.innerHTML = '<div class="turn">Turn your phone sideways for a bigger screen</div>';
  const turn = pad.querySelector('.turn');
  (document.getElementById('stage') || document.body).appendChild(pad); // inside the stage, so it turns with the game
  // the joystick's area: the left part of the screen, under the buttons
  const zone = document.createElement('div'); zone.className = 'zone'; pad.appendChild(zone);
  const base = document.createElement('div'), knob = document.createElement('div');
  base.className = 'stick base'; knob.className = 'stick knob'; pad.appendChild(base); pad.appendChild(knob);

  const els = DEFAULT.map(def => {
    const el = document.createElement('div');
    el.className = 'tb' + (def[3] === 'top' ? ' strip' : '');
    el.textContent = def[1]; el.dataset.code = def[0];
    el.style.borderColor = GROUP_EDGE[def[2]];
    pad.appendChild(el);
    return { el, def };
  });

  // the stage's size (the game may be turned sideways on a phone held upright), and pointer points in it
  const VW = () => (V ? V.port().w : innerWidth), VH = () => (V ? V.port().h : innerHeight);
  const pt = e => (window.toStage ? toStage(e.clientX, e.clientY) : [e.clientX, e.clientY]);
  // safe areas (the notch) as pixels
  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;visibility:hidden;padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right);padding-bottom:env(safe-area-inset-bottom);padding-top:env(safe-area-inset-top)';
  document.body.appendChild(probe);
  const safe = () => {
    const s = getComputedStyle(probe), l = parseFloat(s.paddingLeft) || 0, r = parseFloat(s.paddingRight) || 0, b = parseFloat(s.paddingBottom) || 0, t = parseFloat(s.paddingTop) || 0;
    return V && V.port().rot ? { l: t, r: b, t: r, b: l } : { l, r, b, t }; // turned: the screen's top is the stage's left
  };

  let editing = false, sel = null, drag = null;
  const unit = () => (kind() === 'tablet' ? tune.touchUnitTablet : tune.touchUnitPhone) * P().scale;
  const stickR = () => (kind() === 'tablet' ? tune.touchStickTablet : tune.touchStickPhone) * P().scale * ((P().items.stick || {}).s || 1);
  const opacity = () => (P().opacity == null ? tune.touchOpacity : P().opacity);
  /** Where a button's centre sits, and how big it is, in CSS pixels. */
  function geom(def) {
    const [code, , , anchor, x, y, size] = def, it = P().items[code] || {}, u = unit(), sf = safe();
    const s = size * u * (it.s || 1), X = x + (it.dx || 0), Y = y + (it.dy || 0);
    if (anchor === 'br') return { cx: VW() - sf.r - X * u, cy: VH() - sf.b - Y * u, w: s, h: s };
    if (anchor === 'bl') return { cx: sf.l + X * u, cy: VH() - sf.b - Y * u, w: s, h: s };
    // the top strip starts just right of the game's status panel
    const cv = document.getElementById('game'), view = { left: cv.offsetLeft, width: cv.offsetWidth }, w = 1.6 * u * (it.s || 1), h = 0.8 * u * (it.s || 1);
    // a phone's black side bar, when it is wide enough, holds the strip as a column so the game's top line stays clear
    if (view.left - sf.l >= 1.6 * u + 8) return { cx: sf.l + (view.left - sf.l) / 2 + (it.dx || 0) * u, cy: sf.t + 6 + h / 2 + X * (0.8 * u + 5) + (it.dy || 0) * u, w, h };
    // no side bar (the game fills the screen): a row just under the status panel, clear of the area name and the minimap
    const top = cv.offsetTop + cv.offsetHeight * 124 / 720, x0 = Math.max(sf.l + 8, view.left + view.width * 18 / W);
    return { cx: x0 + w / 2 + X * (1.6 * u + 5), cy: (openPlay() ? Math.max(sf.t + 4, top) : sf.t + 4) + h / 2 + (it.dy || 0) * u, w, h };
  }
  /** Title and creator: only the strip shows; the fight buttons would cover the screen's own buttons. */
  const menuScene = () => { const sc = window.game && window.game.scene; return sc === 'title' || sc === 'create' || sc === 'pause' || !!(GUI() && GUI().menuOpen()); };
  /** In open play the strip sits under the status panel; on menus it goes back to the top edge. */
  const openPlay = () => window.game && window.game.scene === 'play' && !(GUI() && GUI().blocking());
  function layout() {
    const op = opacity(), ms = menuScene() && !editing;
    const g = window.game && window.game.scene; base.style.display = knob.style.display = (g === 'title' || g === 'create') && !editing ? 'none' : ''; // the stick still steers the TAB menu
    // title and creator (iteration 8): only the buttons that do something there, tucked into the top right corner,
    // so MENU, MAP, OK and PAUSE no longer sit on the creator's title and page tabs
    const front = (g === 'title' || g === 'create') && !editing, keep = g === 'create' ? ['edit', 'abc'] : ['edit', 'Enter'];
    for (const { el, def } of els) {
      el.style.display = ms && def[2] !== 'strip' ? 'none' : '';
      if (front && def[2] === 'strip' && !keep.includes(def[0])) el.style.display = 'none';
      const g = geom(def);
      if (front && keep.includes(def[0])) { const k = keep.indexOf(def[0]); g.cx = VW() - safe().r - 8 - g.w / 2 - k * (g.w + 6); g.cy = safe().t + 6 + g.h / 2; }
      el.style.width = g.w + 'px'; el.style.height = g.h + 'px';
      el.style.left = g.cx - g.w / 2 + 'px'; el.style.top = g.cy - g.h / 2 + 'px';
      el.style.fontSize = Math.max(8, Math.round(Math.min(g.w, g.h) * (def[1].length > 5 ? 0.18 : def[1].length > 4 ? 0.21 : def[1].length > 2 ? 0.28 : 0.42))) + 'px';
      el.style.opacity = editing ? 1 : op;
      el.classList.toggle('sel', editing && sel === def[0]);
    }
    zone.style.width = Math.round(VW() * 0.45) + 'px';
    // the TAB menu and shops are tapped directly: the stick's zone would swallow taps on the left half
    // so do the title and the creator, which are tapped too (iteration 8: this line used to undo that)
    const tapMenu = !editing && ((GUI() && GUI().blocking()) || g === 'title' || g === 'create');
    zone.style.display = tapMenu ? 'none' : ''; if (tapMenu) base.style.display = knob.style.display = 'none';
    turn.style.display = innerHeight > innerWidth && !(V && V.port().rot) ? 'block' : 'none';
    if (stick.id === null) home();
  }

  // ---- buttons: down on touch, up on release ------------------------------------------------------
  const held = new Map(); // pointerId -> code
  function press(el, id) {
    const code = el.dataset.code;
    if (code === 'abc' || code === 'edit') return; // handled on release
    held.set(id, code); el.classList.add('on'); key('keydown', code);
  }
  function release(id) {
    const code = held.get(id); if (code === undefined) return;
    held.delete(id); key('keyup', code);
    if (![...held.values()].includes(code)) for (const { el } of els) if (el.dataset.code === code) el.classList.remove('on');
  }
  function releaseAll() { for (const id of [...held.keys()]) release(id); if (stick.id !== null) stickEnd(); }

  // ---- the joystick: touch anywhere in the left zone, drag to move --------------------------------
  const stick = { id: null, x: 0, y: 0, dirs: new Set() };
  function place(el, x, y, r) { el.style.width = el.style.height = r * 2 + 'px'; el.style.left = x - r + 'px'; el.style.top = y - r + 'px'; }
  function homePos() { const r = stickR(), it = P().items.stick || {}, u = unit(), sf = safe(); return { x: sf.l + r + 18 + (it.dx || 0) * u, y: VH() - sf.b - r - 18 - (it.dy || 0) * u }; }
  function home() {
    const r = stickR(), h = homePos(); place(base, h.x, h.y, r); place(knob, h.x, h.y, r * 0.45);
    base.style.opacity = knob.style.opacity = editing ? 1 : opacity() * 0.7;
    base.style.outline = editing && sel === 'stick' ? '3px dashed #ffd84f' : '';
  }
  function steer(px, py) {
    const r = stickR();
    let vx = (px - stick.x) / r, vy = (py - stick.y) / r; const mag = Math.hypot(vx, vy);
    if (mag > 1) { vx /= mag; vy /= mag; }
    place(knob, stick.x + vx * r, stick.y + vy * r, r * 0.45);
    const want = new Set();
    if (mag >= tune.touchDeadzone) {
      const nx = vx / Math.max(mag, 1e-6), ny = vy / Math.max(mag, 1e-6);
      const menus = window.game && (window.game.scene !== 'play' || (GUI() && GUI().blocking()));
      if (menus) { if (Math.abs(nx) > Math.abs(ny)) want.add(nx > 0 ? 'KeyD' : 'KeyA'); else want.add(ny > 0 ? 'KeyS' : 'KeyW'); } // menus: the strongest direction only
      else { if (nx > 0.38) want.add('KeyD'); if (nx < -0.38) want.add('KeyA'); if (ny > 0.38) want.add('KeyS'); if (ny < -0.38) want.add('KeyW'); }
    }
    for (const c of stick.dirs) if (!want.has(c)) key('keyup', c);
    for (const c of want) if (!stick.dirs.has(c)) key('keydown', c);
    stick.dirs = want;
  }
  function stickEnd() { for (const c of stick.dirs) key('keyup', c); stick.dirs = new Set(); stick.id = null; home(); }

  // ---- pointer routing --------------------------------------------------------------------------
  pad.addEventListener('pointerdown', e => {
    const btn = e.target.closest('.tb');
    if (editing) {
      if (e.target.closest('.editor')) return;
      const hp = homePos(), [ex, ey] = pt(e);
      const id = btn ? btn.dataset.code : (Math.hypot(ex - hp.x, ey - hp.y) < stickR() * 1.3 ? 'stick' : null);
      if (id) { sel = id; drag = { id, x: ex, y: ey, pid: e.pointerId }; layout(); setMsg(); }
      return;
    }
    if (btn) { press(btn, e.pointerId); return; }
    if (e.target === zone && stick.id === null) {
      const [ex, ey] = pt(e);
      stick.id = e.pointerId; stick.x = ex; stick.y = ey;
      place(base, stick.x, stick.y, stickR()); base.style.opacity = knob.style.opacity = opacity();
      steer(ex, ey);
    }
  });
  pad.addEventListener('pointermove', e => {
    const [ex, ey] = pt(e);
    if (editing && drag && drag.pid === e.pointerId) { moveBy(drag.id, ex - drag.x, ey - drag.y); drag.x = ex; drag.y = ey; return; }
    if (e.pointerId === stick.id) steer(ex, ey);
  });
  for (const t of ['pointerup', 'pointercancel']) pad.addEventListener(t, e => {
    if (editing) { if (drag && drag.pid === e.pointerId) drag = null; return; }
    if (e.pointerId === stick.id) stickEnd(); release(e.pointerId);
  });
  pad.addEventListener('touchstart', e => {
    const b = e.target.closest && e.target.closest('.tb');
    if (!e.target.closest('.editor') && !(b && b.dataset.code === 'abc')) e.preventDefault();
  }, { passive: false });
  document.addEventListener('visibilitychange', () => { if (document.hidden) releaseAll(); });

  // ---- the editor: drag to move, buttons to resize and fade, saved per device kind -------------------
  function moveBy(id, dx, dy) {
    const it = P().items[id] = P().items[id] || {}, u = unit();
    if (id === 'stick') { it.dx = (it.dx || 0) + dx / u; it.dy = (it.dy || 0) - dy / u; layout(); return; }
    const def = DEFAULT.find(d => d[0] === id); if (!def) return;
    if (def[3] === 'br') { it.dx = (it.dx || 0) - dx / u; it.dy = (it.dy || 0) - dy / u; }
    else if (def[3] === 'bl') { it.dx = (it.dx || 0) + dx / u; it.dy = (it.dy || 0) - dy / u; }
    else if (document.getElementById('game').offsetLeft - safe().l >= 1.6 * u + 8) { it.dx = (it.dx || 0) + dx / u; it.dy = (it.dy || 0) + dy / u; }
    else { it.dx = (it.dx || 0) + dx / (1.6 * u + 5); it.dy = (it.dy || 0) + dy / u; }
    layout();
  }
  const editor = document.createElement('div'); editor.className = 'editor';
  editor.innerHTML = '<div class="msg"></div><div class="row">' +
    [['all-', 'ALL -'], ['all+', 'ALL +'], ['one-', 'SIZE -'], ['one+', 'SIZE +'], ['op-', 'FADE -'], ['op+', 'FADE +'], ['reset', 'RESET'], ['save', 'SAVE', 'go'], ['cancel', 'CANCEL', 'no']]
      .map(([a, t, c]) => `<button data-a="${a}" class="${c || ''}">${t}</button>`).join('') + '</div>';
  pad.appendChild(editor);
  const msg = editor.querySelector('.msg');
  let before = null, pausedByEdit = false;
  function setMsg() {
    const name = sel === 'stick' ? 'JOYSTICK' : sel ? DEFAULT.find(d => d[0] === sel)[1] : null;
    msg.textContent = kind().toUpperCase() + ' LAYOUT - drag any button or the stick. ' + (name ? 'Selected: ' + name + '.' : 'Tap one to select it.') + ' Opacity ' + Math.round(opacity() * 100) + '%.';
  }
  editor.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const a = b.dataset.a, p = P();
    if (a === 'all-' || a === 'all+') p.scale = clamp(+(p.scale + (a === 'all+' ? 0.1 : -0.1)).toFixed(2), 0.6, 1.8);
    if ((a === 'one-' || a === 'one+') && sel) { const it = p.items[sel] = p.items[sel] || {}; it.s = clamp(+((it.s || 1) + (a === 'one+' ? 0.1 : -0.1)).toFixed(2), 0.5, 2); }
    if ((a === 'one-' || a === 'one+') && !sel) { msg.textContent = 'Tap a button first, then SIZE changes just that one.'; return; }
    if (a === 'op-' || a === 'op+') p.opacity = clamp(+(opacity() + (a === 'op+' ? 0.1 : -0.1)).toFixed(2), 0.15, 1);
    if (a === 'reset') { prefs[kind()] = { scale: 1, opacity: null, items: {} }; sel = null; }
    if (a === 'save') { endEdit(true); return; }
    if (a === 'cancel') { prefs = before; endEdit(false); return; }
    layout(); setMsg();
  });
  function startEdit() {
    if (editing) return;
    releaseAll(); editing = true; sel = null; before = JSON.parse(JSON.stringify(prefs));
    pausedByEdit = !!(window.game && window.game.scene === 'play');
    if (pausedByEdit) tap('KeyP');
    editor.style.display = 'block'; setMsg(); layout();
  }
  function endEdit(save) {
    editing = false; sel = null; drag = null; editor.style.display = 'none';
    const ok = save ? persist() : true;
    if (pausedByEdit && window.game && window.game.scene === 'pause') tap('KeyP');
    pausedByEdit = false; layout();
    if (save && GUI()) GUI().toast(ok ? 'Touch layout saved' : 'Could not save the layout in this browser');
  }

  // ---- ABC: the phone's own keyboard, for typing a name in the creator -----------------------------
  const field = document.createElement('input');
  field.setAttribute('autocapitalize', 'off'); field.setAttribute('autocorrect', 'off'); field.setAttribute('autocomplete', 'off'); field.spellcheck = false;
  pad.appendChild(field);
  function openKeyboard() { field.value = ''; field.focus(); }
  for (const { el, def } of els) {
    if (def[0] === 'abc') { el.addEventListener('click', () => { if (!editing) openKeyboard(); }); el.addEventListener('touchend', e => { if (editing) return; e.preventDefault(); openKeyboard(); }); }
    if (def[0] === 'edit') el.addEventListener('pointerup', () => { if (!editing) startEdit(); });
  }
  field.addEventListener('keydown', e => {
    e.stopPropagation(); // letters arrive through 'input' below; only these two keys come here
    if (e.key === 'Enter') { e.preventDefault(); tap('Enter'); field.blur(); } else if (e.key === 'Backspace') tap('Backspace');
  });
  field.addEventListener('keyup', e => e.stopPropagation());
  field.addEventListener('input', () => {
    for (const ch of field.value) { if (/[a-z]/i.test(ch)) tap('Key' + ch.toUpperCase()); else if (ch === ' ') tap('Space'); else if (/[0-9]/.test(ch)) tap('Digit' + ch); }
    field.value = '';
  });

  /** For the game's settings menu: the device kind, a way to force it, and the editor. */
  window.TouchPad = {
    edit: startEdit,
    keyboard: openKeyboard,
    kind: () => (prefs.force ? '' : 'auto: ') + kind(),
    cycleKind(d) { const ks = [null, 'phone', 'tablet'], i = ks.indexOf(prefs.force || null); prefs.force = ks[(i + (d > 0 ? 1 : 2)) % 3]; persist(); layout(); },
    layoutOf: () => els.map(({ def }) => Object.assign({ code: def[0] }, geom(def))),
  };
  addEventListener('resize', layout); addEventListener('viewfit', layout);
  // in the creator the screen itself is tapped, so the stick's area steps aside
  let lastScene = null;
  setInterval(() => { const sc = (window.game && window.game.scene) + (openPlay() ? '' : '+menu') + (menuScene() ? '+m' : ''); if (sc === lastScene) return; lastScene = sc; const g = window.game && window.game.scene; zone.style.display = g === 'create' || g === 'title' ? 'none' : ''; if (!editing) layout(); }, 150);
  layout();
})();
