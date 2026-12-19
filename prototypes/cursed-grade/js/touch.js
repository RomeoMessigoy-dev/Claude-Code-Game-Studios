// PROTOTYPE - NOT FOR PRODUCTION
// Question: does moving and fighting as a sorcerer feel fluid and powerful enough that you want to keep going from Grade 4 toward Special Grade?
// Date: 2026-12-19
// Touch controls for phones and tablets. Each button sends the same key the keyboard would
// (a KeyboardEvent with its event.code), so the game has one input path. The left side of the
// screen is a floating joystick that holds W/A/S/D. Shown on touch screens, or with ?touch=1.
'use strict';
(function () {
  const qs = new URLSearchParams(location.search);
  const coarse = window.matchMedia && matchMedia('(pointer: coarse)').matches;
  if (!(coarse || qs.get('touch') === '1') || qs.get('touch') === '0') return;

  /** Sends one key event to the game, exactly as the keyboard would. */
  function key(type, code) { window.dispatchEvent(new KeyboardEvent(type, { code, key: code, bubbles: true })); }
  /** A quick press and release, for one-shot keys (typing, menu steps). */
  function tap(code) { key('keydown', code); setTimeout(() => key('keyup', code), 60); }

  const css = document.createElement('style');
  css.textContent = `
    #touch { position: fixed; inset: 0; z-index: 10; touch-action: none; user-select: none;
      -webkit-user-select: none; -webkit-touch-callout: none; font: bold 12px monospace; }
    #touch .tb { position: absolute; display: flex; align-items: center; justify-content: center;
      border-radius: 50%; background: rgba(20, 12, 30, 0.72); color: #fff; border: 2px solid #fff;
      box-shadow: 0 0 0 2px #000; letter-spacing: 0.5px; text-align: center; line-height: 1; }
    #touch .tb.on { background: #c8323c; }
    #touch .tb.small { border-radius: 10px; }
    #touch .stick { position: absolute; border-radius: 50%; pointer-events: none; }
    #touch .base { border: 2px solid rgba(255,255,255,0.8); background: rgba(0,0,0,0.35); box-shadow: 0 0 0 2px #000; }
    #touch .knob { background: rgba(255,255,255,0.85); border: 2px solid #000; }
    #touch .turn { position: absolute; left: 0; right: 0; top: 46px; text-align: center; color: #fff;
      font: bold 14px monospace; display: none; }
    @media (orientation: portrait) { #touch .turn { display: block; } }
    #touch input { position: fixed; left: 0; top: 0; width: 1px; height: 1px; opacity: 0; font-size: 16px; border: 0; padding: 0; }
  `;
  document.head.appendChild(css);

  const pad = document.createElement('div');
  pad.id = 'touch';
  pad.innerHTML = '<div class="turn">Turn your phone sideways for a bigger screen</div>';
  document.body.appendChild(pad);

  // Each button: key code, label, then where it sits in units of the button size b:
  // side ('r' right or 'l' left), distance from that side, distance from the bottom (or top when t), size.
  const BUTTONS = [
    ['KeyJ', 'HIT', 'r', 1.45, 0.2, 1.3], ['Space', 'JUMP', 'r', 0.15, 0.2, 1.15],
    ['KeyK', 'HEAVY', 'r', 1.5, 1.6, 1.15], ['ShiftLeft', 'DASH', 'r', 0.15, 1.45, 1.15],
    ['KeyL', 'BLOCK', 'r', 2.85, 0.2, 1.0],
    ['Digit1', '1', 'r', 3.15, 2.85, 0.9], ['Digit2', '2', 'r', 2.15, 2.85, 0.9],
    ['Digit3', '3', 'r', 1.15, 2.85, 0.9], ['Digit4', '4', 'r', 0.15, 2.85, 0.9],
    ['KeyH', 'HEAL', 'r', 2.15, 3.85, 0.9], ['KeyQ', 'ULT', 'r', 1.15, 3.85, 0.9], ['KeyR', 'DOMAIN', 'r', 0.15, 3.85, 0.9],
    ['KeyE', 'USE', 'l', 0.2, 3.3, 1.0], ['Enter', 'OK', 'l', 1.35, 3.3, 1.0],
    ['Tab', 'MENU', 'c', 0, 0.08, 0.9, true], ['KeyM', 'MAP', 'c', 1, 0.08, 0.9, true],
    ['KeyP', 'PAUSE', 'c', 2, 0.08, 0.9, true], ['abc', 'ABC', 'c', 3, 0.08, 0.9, true],
  ];
  const els = BUTTONS.map(def => {
    const el = document.createElement('div');
    el.className = 'tb' + (def[6] ? ' small' : '');
    el.textContent = def[1];
    el.dataset.code = def[0];
    pad.appendChild(el);
    return { el, def };
  });

  // The top row ('c') is a strip of short buttons just right of the game's status panel, so
  // the panel stays readable.
  function layout() {
    const b = tune.touchButton, inset = 'env(safe-area-inset-', op = tune.touchOpacity;
    const view = document.getElementById('game').getBoundingClientRect();
    const rowX = Math.max(10, view.left + view.width * 0.28);
    for (const { el, def } of els) {
      const [, label, side, dx, dy, size, top] = def;
      const s = size * b;
      el.style.width = s + 'px'; el.style.height = (top ? s * 0.62 : s) + 'px';
      el.style.fontSize = Math.max(9, Math.round(s * (label.length > 4 ? 0.2 : 0.26))) + 'px';
      el.style.opacity = op;
      el.style.left = el.style.right = el.style.top = el.style.bottom = '';
      if (side === 'c') el.style.left = rowX + dx * (s + 6) + 'px';
      else el.style[side === 'r' ? 'right' : 'left'] = `calc(${inset}${side === 'r' ? 'right' : 'left'}) + ${dx * b}px)`;
      el.style[top ? 'top' : 'bottom'] = `calc(${inset}${top ? 'top' : 'bottom'}) + ${dy * b}px)`;
    }
    if (!stick.id) home();
  }

  // ---- Buttons: down on touch, up on release; a held DASH sprints like a held Shift ----------
  const held = new Map(); // pointerId -> code
  function press(el, id) {
    const code = el.dataset.code;
    if (code === 'abc') return; // opened on release below: the phone shows its keyboard only then
    held.set(id, code); el.classList.add('on'); key('keydown', code);
  }
  function release(id) {
    const code = held.get(id);
    if (code === undefined) return;
    held.delete(id); key('keyup', code);
    for (const { el } of els) if (el.dataset.code === code && ![...held.values()].includes(code)) el.classList.remove('on');
  }

  // ---- The joystick: touch anywhere on the left side, drag to move ----------------------------
  const base = document.createElement('div'), knob = document.createElement('div');
  base.className = 'stick base'; knob.className = 'stick knob';
  pad.appendChild(base); pad.appendChild(knob);
  const stick = { id: null, x: 0, y: 0, dirs: new Set() };
  function place(el, x, y, r) {
    el.style.width = el.style.height = r * 2 + 'px';
    el.style.left = x - r + 'px'; el.style.top = y - r + 'px';
  }
  function home() { // the resting spot, faint, so the player sees where to put a thumb
    const r = tune.touchStick, x = r + 30, y = innerHeight - r - 30;
    place(base, x, y, r); place(knob, x, y, r * 0.45);
    base.style.opacity = knob.style.opacity = tune.touchOpacity * 0.6;
  }
  function steer(px, py) {
    const r = tune.touchStick;
    let vx = (px - stick.x) / r, vy = (py - stick.y) / r;
    const mag = Math.hypot(vx, vy);
    if (mag > 1) { vx /= mag; vy /= mag; }
    place(knob, stick.x + vx * r, stick.y + vy * r, r * 0.45);
    const want = new Set();
    if (mag >= tune.touchDeadzone) {
      const nx = vx / Math.max(mag, 1e-6), ny = vy / Math.max(mag, 1e-6);
      if (nx > 0.38) want.add('KeyD'); if (nx < -0.38) want.add('KeyA');
      if (ny > 0.38) want.add('KeyS'); if (ny < -0.38) want.add('KeyW');
    }
    for (const c of stick.dirs) if (!want.has(c)) key('keyup', c);
    for (const c of want) if (!stick.dirs.has(c)) key('keydown', c);
    stick.dirs = want;
  }
  function stickEnd() {
    for (const c of stick.dirs) key('keyup', c);
    stick.dirs = new Set(); stick.id = null; home();
  }

  pad.addEventListener('pointerdown', e => {
    const btn = e.target.closest('.tb');
    if (btn) { press(btn, e.pointerId); return; }
    if (stick.id === null && e.clientX < innerWidth * 0.5) {
      stick.id = e.pointerId; stick.x = e.clientX; stick.y = e.clientY;
      place(base, stick.x, stick.y, tune.touchStick);
      base.style.opacity = knob.style.opacity = tune.touchOpacity;
      steer(e.clientX, e.clientY);
    }
  });
  pad.addEventListener('pointermove', e => { if (e.pointerId === stick.id) steer(e.clientX, e.clientY); });
  for (const t of ['pointerup', 'pointercancel']) {
    pad.addEventListener(t, e => { if (e.pointerId === stick.id) stickEnd(); release(e.pointerId); });
  }
  const isAbc = t => t.closest && t.closest('.tb') && t.closest('.tb').dataset.code === 'abc';
  pad.addEventListener('touchstart', e => { if (!e.target.closest('input') && !isAbc(e.target)) e.preventDefault(); }, { passive: false });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { for (const id of [...held.keys()]) release(id); stickEnd(); } });

  // ---- ABC: the phone's own keyboard, for typing a name in the creator ------------------------
  const field = document.createElement('input');
  field.setAttribute('autocapitalize', 'off'); field.setAttribute('autocorrect', 'off');
  field.setAttribute('autocomplete', 'off'); field.spellcheck = false;
  pad.appendChild(field);
  function openKeyboard() { field.value = ''; field.focus(); }
  const abc = els.find(x => x.def[0] === 'abc').el;
  abc.addEventListener('click', openKeyboard);
  abc.addEventListener('touchend', e => { e.preventDefault(); openKeyboard(); });
  field.addEventListener('keydown', e => {
    e.stopPropagation(); // the letters arrive through 'input' below; only these two keys come here
    if (e.key === 'Enter') { e.preventDefault(); tap('Enter'); field.blur(); }
    else if (e.key === 'Backspace') tap('Backspace');
  });
  field.addEventListener('keyup', e => e.stopPropagation());
  field.addEventListener('input', () => {
    for (const ch of field.value) {
      if (/[a-z]/i.test(ch)) tap('Key' + ch.toUpperCase());
      else if (ch === ' ') tap('Space');
      else if (/[0-9]/.test(ch)) tap('Digit' + ch);
    }
    field.value = '';
  });

  addEventListener('resize', layout);
  layout();
})();
