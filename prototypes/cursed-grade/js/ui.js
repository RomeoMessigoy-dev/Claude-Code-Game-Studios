// PROTOTYPE - NOT FOR PRODUCTION
// Question: does moving and fighting as a sorcerer feel fluid and powerful enough that you want to keep going from Grade 4 toward Special Grade?
// Date: 2026-12-19
// ui.js — everything drawn over the world at full resolution in the pixel font: the compact HUD
// (bars, hotbar with cooldowns, level and rank, quest tracker, iso minimap, combo counter, boss
// bar, damage numbers, the Crimson Spark cue), toasts and tips, dialogue, the TAB menu (status,
// skills, technique, items, quests, map, settings), shops, the title and the sorcerer creator.
'use strict';

const UI = (() => {
  const api = {};
  const toasts = []; let tipBox = null, dlg = null, shop = null, menu = null, choice = null;
  const ink = '#f4f0e0', dim = '#9a94b0', gold = '#ffd84f', panelFill = 'rgba(12,10,22,0.88)';
  api.toast = function (msg) { if (toasts.length && toasts[toasts.length - 1].msg === msg) { toasts[toasts.length - 1].t = 0; return; } toasts.push({ msg, t: 0 }); if (toasts.length > 4) toasts.shift(); };
  api.tip = function (msg, t = 7) { tipBox = { msg, t: 0, dur: t }; };
  api.dialog = function (name, lines, after, actor) { dlg = { name, lines, i: 0, ch: 0, after, actor }; Sound.play('ui'); };
  api.openShop = function (kind) { shop = { kind, i: 0 }; Sound.play('ui'); };
  api.openMenu = function (tab = 0) { if (typeof tab === 'string') tab = Math.max(0, TABS.indexOf(tab)); menu = { tab, i: 0, col: 0 }; Sound.play('ui'); };
  /** A list of things to do, for talking to people. Each option: { label, fn, off }. */
  api.choice = function (name, opts) { choice = { name, opts, i: 0 }; };
  api.blocking = () => !!(dlg || shop || menu || choice);
  // ---- taps on phones: every menu and shop row registers where it was drawn, a tap runs it ----------
  let taps = [], pendTap = null;
  const touchOn = () => !!window.TouchPad;
  /** Register a tappable box (logical pixels) for this frame's menu. */
  const reg = (x, y, w, h, fn) => taps.push([x, y, w, h, fn]);
  /** A row you tap once to select and again to choose. */
  const twoTap = (isSel, select, choose) => () => { if (isSel()) choose(); else { select(); Sound.play('ui'); } };
  /** A tap on the canvas while the TAB menu or a shop is open. Returns true when it hit something. */
  let tapNext = false, tapPick = -1; // iteration 8: dialogue and choices are tapped on phones
  api.menuTap = function (x, y) {
    if (dlg) { tapNext = true; return true; }
    if (choice) { const n = choice.opts.length, w = 640, rh = 30, h = 54 + n * rh, bx = W / 2 - w / 2, by = H - h - 40; for (let i = 0; i < n; i++) { const yy = by + 46 + i * rh; if (x >= bx && x < bx + w && y >= yy - 8 && y < yy + rh - 8) tapPick = i; } return true; }
    if (!menu && !shop) return false;
    for (let i = taps.length - 1; i >= 0; i--) { const [rx, ry, rw, rh, fn] = taps[i]; if (x >= rx && x < rx + rw && y >= ry && y < ry + rh) { pendTap = fn; return true; } }
    return false;
  };
  api.tapBoxes = () => taps.map(t => t.slice(0, 4));
  api.menuOpen = () => !!(menu || shop);
  api.isMenu = () => !!menu;
  api.choiceState = () => choice; // for checks
  /** A shop price after your path's discount. */
  const priceOf = it => Math.round(it.price * Lore.fx().price);
  const S = (x, y, z) => { const [sx, sy] = Render.proj(x, y, z); const k = PXS * Render.cam.zoom; return [(sx - LW / 2) * k + W / 2, (sy - LH / 2) * k + H / 2]; };
  api.S = S;

  // ---- input for overlays (returns true when an overlay took the step) ---------------------
  const up = () => pressed('KeyW') || pressed('ArrowUp'), dn = () => pressed('KeyS') || pressed('ArrowDown');
  const lf = () => pressed('KeyA') || pressed('ArrowLeft'), rt = () => pressed('KeyD') || pressed('ArrowRight');
  const ok = () => pressed('Enter') || pressed('KeyJ') || pressed('Space'), back = () => pressed('Escape') || pressed('Tab') || pressed('Backspace');
  api.update = function (dt) {
    if (G.banner) G.banner.t += dt; if (G.zoneBanner) G.zoneBanner.t += dt;
    for (const t of toasts) t.t += dt; while (toasts.length && toasts[0].t > 4.5) toasts.shift();
    if (tipBox) { tipBox.t += dt; if (tipBox.t > tipBox.dur) tipBox = null; }
    if (dlg) {
      dlg.ch += dt * 60;
      const line = dlg.lines[dlg.i];
      if (Math.floor(dlg.ch) % 4 === 0 && dlg.ch < line.length) Sound.voice((dlg.actor && dlg.actor.voice) || 1);
      const tn = tapNext; tapNext = false;
      if (ok() || pressed('KeyE') || tn) {
        if (dlg.ch < line.length) dlg.ch = line.length;
        else { dlg.i++; dlg.ch = 0; if (dlg.i >= dlg.lines.length) { const f = dlg.after; dlg = null; if (f) f(); } }
      }
      return true;
    }
    if (choice) {
      const n = choice.opts.length;
      if (up()) { choice.i = (choice.i + n - 1) % n; Sound.play('ui'); }
      if (dn()) { choice.i = (choice.i + 1) % n; Sound.play('ui'); }
      if (back()) { choice = null; Sound.play('uiBack'); return true; }
      const tp = tapPick; tapPick = -1; if (tp >= 0 && tp < n) choice.i = tp;
      if (ok() || pressed('KeyE') || tp >= 0) { const o = choice.opts[choice.i]; if (o.off) { Sound.play('uiBack'); return true; } choice = null; Sound.play('ui'); o.fn(); }
      return true;
    }
    if (pendTap && (shop || menu)) { const f = pendTap; pendTap = null; f(); return true; }
    pendTap = null;
    if (shop) { shopUpdate(); return true; }
    if (menu) { menuUpdate(); return true; }
    return false;
  };

  // ---- the HUD -------------------------------------------------------------------------------
  const trail = { hp: 1, boss: 1 };
  api.drawHUD = function (c) {
    const p = G.player, s = Prog.save; if (!p) return;
    drawWorldMarks(c);
    // top-left: who you are
    panel(c, 12, 12, 330, 104, panelFill, '#5a4f86');
    const R = RANKS[s.rank];
    ptext(c, s.char.name, 24, 22, 2, ink);
    c.fillStyle = R.col; c.fillRect(250, 18, 80, 22); ptext(c, R.short, 290, 22, 2, '#120e1c', 'center', null);
    ptext(c, 'LV ' + s.level, 24, 42, 2, gold);
    const fr = p.hp / p.maxHp; trail.hp = Math.max(fr, trail.hp - 0.004);
    bar(c, 104, 44, 226, 10, fr, fr < 0.3 ? (Math.floor(G.time * 4) % 2 ? '#ff3a4a' : '#c01a2a') : '#e04a5a', trail.hp);
    ptext(c, Math.ceil(p.hp) + '/' + p.maxHp, 326, 46, 1, ink, 'right');
    ptext(c, 'HP', 88, 46, 1, '#ff8a9a');
    bar(c, 104, 62, 226, 8, p.ce / Math.max(1, p.maxCe), p.burnout > 0 ? '#5a5a7a' : '#4aa8ff'); ptext(c, 'CE', 88, 63, 1, '#8ad0ff');
    bar(c, 104, 78, 226, 5, p.stamina / tune.staminaMax, '#e8c84a'); ptext(c, 'ST', 88, 77, 1, '#e8d88a');
    const need = Prog.xpNeed(s.level); bar(c, 24, 96, 200, 4, s.xp / need, '#b88aff');
    ptext(c, '$' + s.yen.toLocaleString('en-US'), 330, 92, 2, '#a8e8a0', 'right');
    if (s.sp > 0) { ptext(c, s.sp + ' SP  TAB', 24, 120, 2, Math.floor(G.time * 2) % 2 ? gold : ink); }
    if (p.bfZone > 0) { ptext(c, 'CRIMSON SPARK ZONE', 24, 140, 2, '#ff3a4a'); bar(c, 24, 158, 200, 4, p.bfZone / tune.bfZoneTime, '#ff3a4a'); }
    if (p.burnout > 0) ptext(c, 'BURNOUT ' + Math.ceil(p.burnout) + 'S', 24, p.bfZone > 0 ? 168 : 140, 2, '#9a9ab0');
    hotbar(c, p);
    allyChip(c);
    if (!G.cinematic) Tactics.drawScreen(c, S);
    Flow.drawScreen(c, S, W, H);
    questTracker(c);
    minimap(c);
    combo(c);
    bossBar(c);
    if (Prog.savedRecently()) { // a small save tag so you know leaving is safe
      const cl = Prog.cloudState() === 'ready' || Prog.cloudState() === 'saving', t = cl ? 'SAVED TO YOUR ACCOUNT' : 'SAVED';
      const w = textWidth(t, 1) + 30, x = W - w - 14, y = H - 40;
      panel(c, x, y, w, 24, panelFill, '#6ac87a'); c.fillStyle = '#6ac87a'; c.fillRect(x + 8, y + 8, 8, 8); c.fillStyle = '#120e1c'; c.fillRect(x + 10, y + 8, 4, 3);
      ptext(c, t, x + 22, y + 8, 1, '#c8f0c8');
    }
    // interaction prompt
    if (!api.blocking() && !G.cinematic) { const n = Interact.nearest(); if (n) { const [x, y] = S(p.x, p.y, p.z + 2.6 * (p.scale || 1)); const w = textWidth(n.label, 2) + 16; panel(c, x - w / 2, y - 30, w, 26, panelFill, '#8a7ac8'); ptext(c, n.label, x, y - 24, 2, ink, 'center'); } }
    // toasts, tips, banners
    toasts.forEach((t, i) => { const a = Math.min(1, (4.5 - t.t) * 2), y = H - 150 - (toasts.length - 1 - i) * 30; c.globalAlpha = a; const w = textWidth(t.msg, 2) + 20; panel(c, W / 2 - w / 2, y, w, 26, panelFill, '#5a4f86'); ptext(c, t.msg, W / 2, y + 6, 2, ink, 'center'); c.globalAlpha = 1; });
    if (tipBox) { const lines = wrap(tipBox.msg, 46); const h = lines.length * 22 + 20; panel(c, W / 2 - 300, 64, 600, h, 'rgba(30,10,20,0.92)', '#ff3a4a'); lines.forEach((l, i) => ptext(c, l, W / 2, 74 + i * 22, 2, ink, 'center')); }
    banner(c);
    if (G.zoneBanner && G.zoneBanner.t < 2.5) { c.globalAlpha = Math.min(1, (2.5 - G.zoneBanner.t) * 2); ptext(c, G.zoneBanner.text, W / 2, 24, 3, ink, 'center'); c.globalAlpha = 1; }
    objectiveArrow(c);
    if (dlg) drawDialog(c);
    if (shop) drawShop(c);
    if (menu) drawMenu(c);
    if (choice) drawChoice(c);
  };
  function banner(c) {
    const b = G.banner; if (!b) return;
    if (b.t > b.dur) { G.banner = null; return; }
    const k = Math.min(1, b.t * 4, (b.dur - b.t) * 3), y = 380;
    c.globalAlpha = k; c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillRect(0, y - 10, W, 92);
    c.fillStyle = b.col; c.fillRect(0, y - 10, W, 3); c.fillRect(0, y + 79, W, 3);
    ptext(c, b.top, W / 2, y + 2, 2, b.col, 'center'); ptext(c, b.text, W / 2, y + 28, 5, ink, 'center'); c.globalAlpha = 1;
  }
  function slotIcon(c, x, y, sz, kind, col, ready) {
    const cx = x + sz / 2, cy = y + sz / 2;
    c.fillStyle = ready ? col : '#4a4458';
    if (kind === 0) { c.beginPath(); c.arc(cx, cy, sz * 0.26, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.fillRect(cx - 4, cy - 6, 4, 4); }
    else if (kind === 1) { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.fillRect(cx + Math.cos(a) * sz * 0.28 - 3, cy + Math.sin(a) * sz * 0.28 - 3, 6, 6); } c.fillRect(cx - 5, cy - 5, 10, 10); }
    else if (kind === 2) { c.fillRect(cx - sz * 0.3, cy - 3, sz * 0.6, 6); c.fillRect(cx - 3, cy - sz * 0.3, 6, sz * 0.6); c.fillStyle = '#120e1c'; c.fillRect(cx - 2, cy - 2, 4, 4); }
    else if (kind === 3) { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - Math.PI / 2; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a - 0.3) * sz * 0.14, cy + Math.sin(a - 0.3) * sz * 0.14); c.lineTo(cx + Math.cos(a) * sz * 0.36, cy + Math.sin(a) * sz * 0.36); c.lineTo(cx + Math.cos(a + 0.3) * sz * 0.14, cy + Math.sin(a + 0.3) * sz * 0.14); c.fill(); } }
    else if (kind === 'domain') { c.fillRect(cx - sz * 0.3, cy + 4, sz * 0.6, 4); c.beginPath(); c.arc(cx, cy + 4, sz * 0.28, Math.PI, 0); c.fill(); c.fillStyle = '#120e1c'; c.beginPath(); c.arc(cx, cy + 4, sz * 0.16, Math.PI, 0); c.fill(); }
    else if (kind === 'food') { c.fillStyle = ready ? '#f4f0e0' : '#4a4458'; c.beginPath(); c.moveTo(cx, cy - 12); c.lineTo(cx + 12, cy + 9); c.lineTo(cx - 12, cy + 9); c.fill(); c.fillStyle = ready ? '#1a2a1a' : '#2a2438'; c.fillRect(cx - 7, cy + 2, 14, 7); }
    else if (kind === 'rct') { c.fillRect(cx - 3, cy - 10, 6, 20); c.fillRect(cx - 10, cy - 3, 20, 6); }
    else if (kind === 'lock') { c.fillStyle = '#5a5468'; c.fillRect(cx - 8, cy - 2, 16, 12); c.fillRect(cx - 6, cy - 9, 3, 8); c.fillRect(cx + 3, cy - 9, 3, 8); c.fillRect(cx - 6, cy - 10, 12, 3); }
  }
  function hotbar(c, p) {
    const T = Tech.TECHS[p.techs[0]], sz = 56, gap = 8, n = 7, x0 = W / 2 - (n * (sz + gap)) / 2, y = H - sz - 14;
    const slots = [0, 1, 2, 3].map(i => ({ key: String(i + 1), i, ab: T.abilities[i], lock: !Prog.has(['tech1', 'tech2', 'tech3', 'tech4'][i]), cd: p.cds[p.techs[0] + i] || 0, max: T.abilities[i].cd, cost: T.noCE ? 0 : T.abilities[i].cost }));
    slots.push({ key: 'R', kind: 'domain', lock: !Prog.has('domain') || !T.domain, cd: p.cds.domain || 0, max: tune.domainCooldown, cost: tune.domainCost });
    slots.push({ key: 'Q', kind: 'food', count: s => Prog.save.items.onigiri || 0 });
    slots.push({ key: 'H', kind: 'rct', lock: !Prog.has('rct') });
    slots.forEach((sl, k) => {
      const x = x0 + k * (sz + gap);
      const ready = !sl.lock && sl.cd <= 0 && (!sl.cost || p.ce >= sl.cost) && !(p.burnout > 0 && (sl.kind === undefined || sl.kind === 'domain'));
      panel(c, x, y, sz, sz, ready ? 'rgba(30,24,48,0.92)' : 'rgba(14,12,22,0.92)', sl.i === 3 ? '#e8b84a' : sl.kind === 'domain' ? '#ff5a7a' : '#5a4f86');
      if (sl.lock) slotIcon(c, x, y, sz, 'lock', '#555', false);
      else slotIcon(c, x, y, sz, sl.kind ?? sl.i, sl.kind === 'domain' ? '#ff5a7a' : sl.kind ? '#8ad0ff' : T.col, ready);
      if (sl.cd > 0 && !sl.lock) { const f = clamp(sl.cd / sl.max, 0, 1); c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillRect(x + 2, y + 2 + (sz - 4) * (1 - f), sz - 4, (sz - 4) * f); ptext(c, Math.ceil(sl.cd), x + sz / 2, y + sz / 2 - 7, 2, ink, 'center'); }
      ptext(c, sl.key, x + 4, y + 4, 1, gold);
      if (sl.cost && !sl.lock) ptext(c, Math.round(sl.cost), x + sz - 4, y + sz - 12, 1, p.ce >= sl.cost ? '#8ad0ff' : '#ff6a6a', 'right');
      if (sl.count) ptext(c, sl.count(), x + sz - 4, y + sz - 12, 1, ink, 'right');
    });
    // the name of each ability above its slot when hovering in menus is too much: show the tech name
    ptext(c, T.name, x0, y - 18, 1, T.col);
    // iteration 7: the technique's signature mechanic and how full it is
    const sg = Identity.hud(p);
    if (sg) { const nx = x0 + textWidth(T.name, 1) + 18; ptext(c, sg.name.toUpperCase(), nx, y - 18, 1, gold); const bx2 = nx + textWidth(sg.name, 1) + 10; bar(c, bx2, y - 17, 70, 5, sg.v, sg.v >= 1 ? '#ffd84f' : T.col); ptext(c, sg.label, bx2 + 78, y - 18, 1, ink); }
    // iteration 9: the technique's win condition, lit while it is live
    const wc = WinCon.hud(p);
    if (wc) { const t0 = 'WIN CON: ' + wc.name.toUpperCase(), on = wc.on; if (on) { c.fillStyle = 'rgba(255,216,79,0.16)'; c.fillRect(x0 - 4, y - 36, textWidth(t0 + '  ' + wc.label, 1) + 14, 14); } ptext(c, t0, x0, y - 33, 1, on ? '#ffd84f' : dim); ptext(c, wc.label, x0 + textWidth(t0, 1) + 10, y - 33, 1, on ? '#fff' : dim); }
  }
  /** iteration 7: the companion's command (G or a tap cycles it). */
  let chipBox = null;
  function allyChip(c) {
    chipBox = null;
    if (!G.actors.some(x => x.companion && x.alive)) return;
    const cm = Tactics.cmd(), t = 'ALLY: ' + cm.toUpperCase() + (touchOn() ? '  (TAP)' : '  (G)'), w = textWidth(t, 1) + 24, x = 24, y = 182;
    panel(c, x, y, w, 26, panelFill, '#8ad0ff'); ptext(c, t, x + 12, y + 9, 1, '#c8e8ff');
    chipBox = [x - 6, y - 8, w + 12, 42];
  }
  /** A tap on the HUD (not in a menu). Returns true when it hit something. */
  api.hudTap = function (x, y) {
    if (api.blocking() || !chipBox) return false;
    const [bx, by, bw, bh] = chipBox;
    if (x >= bx && x <= bx + bw && y >= by && y <= by + bh) { Tactics.cycleCmd(); return true; }
    return false;
  };
  function questTracker(c) {
    const id = Quests.tracked(); if (!id) return;
    const q = Quests.Q[id], st = Quests.state(id), step = q.steps[st.step]; if (!step) return;
    const lines = wrap(step.text, 25);
    const x = W - 340, y = 186, h = 40 + lines.length * 18 + (step.n > 1 ? 18 : 0);
    panel(c, x, y, 328, h, panelFill, q.story ? '#ff5a7a' : '#8ad0ff');
    ptext(c, q.name, x + 10, y + 8, 1, q.story ? '#ff8aa0' : '#8ad0ff');
    if (q.rec && Prog.save.level < q.rec) ptext(c, 'REC LV ' + q.rec, x + 318, y + 8, 1, '#ff6a6a', 'right');
    lines.forEach((l, i) => ptext(c, l, x + 10, y + 24 + i * 18, 2, ink));
    if (step.n > 1) ptext(c, st.n + ' / ' + step.n, x + 10, y + 24 + lines.length * 18, 2, gold);
    if (step.timer) ptext(c, Math.ceil(st.t) + 'S', x + 318, y + 24, 2, '#ff8a6a', 'right');
  }
  // the iso-rotated minimap, so up on the map is up on the screen
  function minimap(c) {
    const z = G.zone; if (!z.minimap || z.indoor && z.id !== 'subway') return;
    const cx = W - 176, cy = 96, r = 80, p = G.player, k = 2.2;
    c.save(); panel(c, cx - r - 6, cy - r * 0.62 - 6, r * 2 + 12, r * 1.24 + 12, panelFill, '#5a4f86');
    c.beginPath(); c.rect(cx - r, cy - r * 0.62, r * 2, r * 1.24); c.clip();
    c.translate(cx, cy); c.scale(1, 0.5); c.rotate(Math.PI / 4); c.scale(k, k); c.translate(-p.x, -p.y);
    c.imageSmoothingEnabled = false; c.drawImage(z.minimap, 0, 0);
    const dot = (x, y, col, s = 2.2) => { c.fillStyle = col; c.fillRect(x - s / 2, y - s / 2, s, s); };
    for (const a of G.actors) if (a.alive && a !== p) dot(a.x, a.y, a.kind === 'enemy' ? (a.boss ? '#ff2a4a' : a.dummy ? '#888' : '#ff6a6a') : a.kind === 'npc' ? (a.talk && a.fixed ? '#ffd84f' : '#d8d0e8') : '#8ad0ff', a.boss ? 4 : 1.6);
    for (const d of z.doors) dot(d.x, d.y, '#8ad0ff', 1.8);
    for (const pr of z.props) if (pr.interact === 'rest') dot(pr.x, pr.y, '#9ad0ff', 2.6);
    const o = api.objective(); if (o) dot(o.x, o.y, gold, 3.4);
    if (G.eventMark) dot(G.eventMark.x, G.eventMark.y, '#ff4a4a', 3.4);
    dot(p.x, p.y, '#fff', 3);
    c.restore();
    ptext(c, (z.indoor ? z.name : REGIONS[World.regionAt(z, p.x, p.y)]), cx, cy + r * 0.62 + 10, 1, ink, 'center');
    const h = AI.hourNow(), hh = Math.floor(h), mm = Math.floor((h - hh) * 60 / 10) * 10;
    ptext(c, (hh < 10 ? '0' : '') + hh + ':' + (mm < 10 ? '0' : '') + mm + '  ' + (G.weatherLocal === 'cursed' ? 'CURSED' : G.weather).toUpperCase() + '  DAY ' + (Math.floor(G.day) + 1), cx, cy + r * 0.62 + 22, 1, dim, 'center');
  }
  function combo(c) {
    if (G.comboN < 2 || G.comboT <= 0) return;
    const x = W - 60, y = 330, s = G.comboN >= 20 ? 6 : G.comboN >= 10 ? 5 : 4;
    const col = G.comboN >= 20 ? '#ff3a4a' : G.comboN >= 10 ? gold : ink;
    ptext(c, G.comboN, x, y, s, col, 'right'); ptext(c, 'HITS', x, y + s * 7 + 6, 2, col, 'right');
    bar(c, x - 120, y + s * 7 + 26, 120, 4, G.comboT / 2.2, col);
    // iteration 10: the STYLE grade grows with variety, not with mashing one button
    const ri = Flow.rank(), R = Flow.RANKS[ri], nx = Flow.RANKS[ri + 1], st = Flow.state;
    ptext(c, 'STYLE: ' + R.name, x, y + s * 7 + 36, ri >= 3 ? 2 : 1, R.col, 'right');
    if (nx) bar(c, x - 120, y + s * 7 + (ri >= 3 ? 56 : 50), 120, 3, (st.pts - R.at) / (nx.at - R.at), R.col);
    if (st.same) ptext(c, 'MIX IT UP', x, y + s * 7 + (ri >= 3 ? 64 : 58), 1, '#ff8a8a', 'right');
  }
  function bossBar(c) {
    const b = G.boss; if (!b || !b.alive || G.cinematic) return;
    const fr = b.hp / b.maxHp; trail.boss = Math.max(fr, trail.boss - 0.003);
    const w = 600, x = W / 2 - w / 2, y = H - 128;
    ptext(c, b.name, x, y - 22, 2, '#ff8aa0'); ptext(c, b.def0.title, x + w, y - 20, 1, dim, 'right');
    bar(c, x, y, w, 12, fr, '#c0213a', trail.boss);
    for (const ph of (b.def0.phases || []).slice(1)) { c.fillStyle = '#000'; c.fillRect(x + w * ph - 1, y - 2, 3, 16); }
  }
  // the yellow arrow at the edge of the screen toward the current objective
  api.objective = function () {
    const id = Quests.tracked(); if (!id) return null;
    const st = Quests.state(id), step = Quests.Q[id].steps[st.step]; if (!step) return null;
    const z = G.zone, m = z.marks, p = G.player;
    const ow = z.id === 'overworld';
    if (step.boss) { const [k, zid, mk] = step.boss; if (z.id === zid) return m[mk]; if (zid === 'subway' && ow) return m.station; return exitDoor(); }
    if (step.ev === 'reach') return ow ? m[step.mark] : exitDoor();
    if (step.ev === 'zone') return ow ? m.station : null;
    if (step.ev === 'talk') { const a = G.actors.find(n => n.who === step.who && n.alive); if (a) return a; if (ow) { if (step.who === 'dormkeeper') return doorTo('dorm'); if (step.who === 'trainer') return doorTo('dojo'); if (step.who === 'catowner') return m.catOwner; if (step.who === 'yaga') return m.courtyard; } return z.indoor ? exitDoor() : null; }
    if (step.ev === 'dummyHit') return ow ? { x: m.training.x + 1, y: m.training.y } : null;
    if (step.ev === 'clue') { if (!ow) return exitDoor(); const cl = z.props.filter(pr => pr.interact === 'clue' && !pr.used).sort((a, b) => dist(a.x, a.y, p.x, p.y) - dist(b.x, b.y, p.x, p.y))[0]; return cl; }
    if (step.ev === 'cat') return ow ? m.catSpot : exitDoor();
    if (step.ev === 'finger') { if (!ow) return exitDoor(); const f = z.props.filter(pr => pr.interact === 'finger' && pr.alive).sort((a, b) => dist(a.x, a.y, p.x, p.y) - dist(b.x, b.y, p.x, p.y))[0]; return f; }
    if (step.ev === 'kill' && id === 'm1') { const e = G.actors.find(a => a.tutorial && a.alive); return e; }
    if (step.ev === 'kill' && id === 'm2' && ow) { const r = World.regionAt(z, p.x, p.y); if (r === R.SCHOOL || r === R.TRAINING || r === R.FOREST) return { x: 70, y: 20 }; }
    if (step.ev === 'kill' && z.id === 'subway') return null;
    return null;
  };
  function exitDoor() { return G.zone.doors[0]; }
  function doorTo(id) { return G.zone.doors.find(d => d.to === id); }
  function objectiveArrow(c) {
    if (G.cinematic || api.blocking()) return;
    const o = api.objective(), p = G.player; if (!o) return;
    const d = dist(o.x, o.y, p.x, p.y); if (d < 2.5) return;
    const [px, py] = S(p.x, p.y, p.z + 1), [ox, oy] = S(o.x, o.y, 0);
    const ang = Math.atan2(oy - py, ox - px), on = ox > 40 && ox < W - 40 && oy > 40 && oy < H - 40;
    const bob = Math.sin(G.time * 5) * 4;
    if (on) { const y = oy - 60 + bob; c.fillStyle = '#000'; c.beginPath(); c.moveTo(ox - 11, y - 2); c.lineTo(ox + 11, y - 2); c.lineTo(ox, y + 15); c.fill(); c.fillStyle = gold; c.beginPath(); c.moveTo(ox - 8, y); c.lineTo(ox + 8, y); c.lineTo(ox, y + 11); c.fill(); return; }
    const r = 64, ax = px + Math.cos(ang) * (r + bob), ay = py + Math.sin(ang) * (r * 0.7 + bob);
    c.save(); c.translate(ax, ay); c.rotate(ang);
    c.fillStyle = '#000'; c.beginPath(); c.moveTo(14, 0); c.lineTo(-8, -10); c.lineTo(-8, 10); c.fill();
    c.fillStyle = gold; c.beginPath(); c.moveTo(11, 0); c.lineTo(-6, -7); c.lineTo(-6, 7); c.fill(); c.restore();
    ptext(c, Math.round(d) + 'M', ax, ay + 14, 1, gold, 'center');
  }
  // over-the-world marks: enemy health bars, lock-on brackets, the Crimson Spark cue, numbers
  function drawWorldMarks(c) {
    const p = G.player;
    for (const a of G.actors) {
      if (!a.alive || a === p || a.kind === 'npc') continue;
      if (a.kind === 'enemy' && !a.boss && !a.dummy && (a.hp < a.maxHp || a === p.lockTarget || Lore.trait() === 'mirroreye' || Lore.trait() === 'keensense')) {
        const [x, y] = S(a.x, a.y, a.z + (a.scale > 1.5 ? 3.4 : 1.9) + (a.fly ? 0.8 : 0)), w = 54;
        bar(c, x - w / 2, y, w, 5, a.hp / a.maxHp, a.marked ? '#ffd84f' : '#e04a5a');
        ptext(c, 'L' + a.level, x - w / 2 - 4, y - 1, 1, a.level > Prog.save.level + 3 ? '#ff6a6a' : dim, 'right');
      }
      if (a.kind === 'ally' && a.life !== undefined) { const [x, y] = S(a.x, a.y, a.z + 1.6); bar(c, x - 16, y, 32, 3, a.life / 12, '#8ad0ff'); }
    }
    const t = p.lockTarget;
    if (t && t.alive) { const [x, y] = S(t.x, t.y, t.z + 0.8); const r = 26 + Math.sin(G.time * 8) * 3; c.fillStyle = '#ff5a6a'; for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { c.fillRect(x + sx * r - (sx < 0 ? 0 : 8), y + sy * r * 0.8 - (sy < 0 ? 0 : 3), 8, 3); c.fillRect(x + sx * r - (sx < 0 ? 0 : 3), y + sy * r * 0.8 - (sy < 0 ? 0 : 8), 3, 8); } }
    // the Crimson Spark cue: a ring that closes on the strike and flashes red in the window
    if (p.state === 'attack' && p.move && p.move.bf && p.phase === 0) {
      const t0 = p.move.t[0] / (STYLES[p.style].speed || 1), left = t0 - p.mt / (STYLES[p.style].speed || 1), win = Player.bfWindow(p);
      const [x, y] = S(p.x, p.y, p.z + 0.9), k = clamp(left / Math.max(0.01, t0), 0, 1), inWin = left <= win;
      c.strokeStyle = inWin ? '#ff1a2a' : p.bfFailed ? '#555' : '#f4f0e0'; c.lineWidth = inWin ? 5 : 3;
      c.beginPath(); c.ellipse(x, y, 30 + k * 70, (30 + k * 70) * 0.55, 0, 0, TAU); c.stroke();
      c.strokeStyle = '#ff1a2a'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, 30, 16.5, 0, 0, TAU); c.stroke();
    }
    // damage numbers
    for (const d of G.dmgNums) {
      const [x, y] = S(d.x + d.dx * d.t, d.y, d.z + d.t * 1.6), a = clamp(1.4 - d.t, 0, 1);
      c.globalAlpha = a;
      if (d.text) ptext(c, d.text, x, y, d.text.length > 12 ? 2 : 3, d.col || ink, 'center');
      else { const big = d.bf ? 5 : d.crit ? 4 : 3; ptext(c, Math.round(d.v), x, y, big, d.bf ? '#ff2a3a' : d.player ? '#ff6a6a' : d.blocked ? '#9a94b0' : d.crit ? gold : ink, 'center'); }
      c.globalAlpha = 1;
    }
    if (G.eventMark) { const [x, y] = S(G.eventMark.x, G.eventMark.y, 2); c.fillStyle = '#ff3a4a'; c.fillRect(x - 3, y - 14 + Math.sin(G.time * 6) * 3, 6, 12); c.fillRect(x - 3, y + 2 + Math.sin(G.time * 6) * 3, 6, 5); }
  }

  // ---- dialogue -----------------------------------------------------------------------------
  function drawChoice(c) {
    const n = choice.opts.length, w = 640, rh = 30, h = 54 + n * rh, x = W / 2 - w / 2, y = H - h - 40;
    panel(c, x, y, w, h, 'rgba(12,10,22,0.94)', '#8a7ac8', 3);
    ptext(c, choice.name.toUpperCase(), x + 20, y + 14, 2, gold);
    choice.opts.forEach((o, i) => { const yy = y + 46 + i * rh, sel = i === choice.i; if (sel) { c.fillStyle = 'rgba(138,122,200,0.3)'; c.fillRect(x + 12, yy - 6, w - 24, rh - 2); } ptext(c, (sel ? '> ' : '  ') + o.label, x + 20, yy, 2, o.off ? '#6a6480' : sel ? ink : dim); });
  }
  function drawDialog(c) {
    const x = 160, y = H - 200, w = W - 320, h = 150;
    panel(c, x, y, w, h, 'rgba(10,8,18,0.95)', '#8a7ac8', 3);
    if (dlg.actor && dlg.actor.draw === 'human') Domains.drawPortrait(c, dlg.actor, x + 12, y + 14, 3);
    ptext(c, dlg.name, x + 140, y + 14, 3, gold);
    const line = dlg.lines[dlg.i].slice(0, Math.floor(dlg.ch));
    wrap(line, 48).forEach((l, i) => ptext(c, l, x + 140, y + 52 + i * 24, 2, ink));
    ptext(c, (dlg.i + 1) + '/' + dlg.lines.length + (touchOn() ? '  TAP TO GO ON' : '  E OR ENTER'), x + w - 14, y + h - 24, 1, dim, 'right');
  }
  // ---- shop ---------------------------------------------------------------------------------
  function shopUpdate() {
    const list = SHOP_STOCK[shop.kind];
    if (up()) { shop.i = (shop.i + list.length - 1) % list.length; Sound.play('ui'); }
    if (dn()) { shop.i = (shop.i + 1) % list.length; Sound.play('ui'); }
    if (back() || pressed('KeyE')) { shop = null; Sound.play('uiBack'); return; }
    if (ok()) shopBuy();
  }
  /** Buy, or equip if owned, the selected shop item. */
  function shopBuy() {
    const list = SHOP_STOCK[shop.kind];
    {
      const id = list[shop.i], it = ITEMS[id], s = Prog.save;
      if (it.slot !== 'consumable' && s.owned[id]) { Prog.equip(id); return; }
      if (it.rank && s.rank < it.rank) { api.toast('The broker shakes his head: come back at ' + RANKS[it.rank].name + '.'); Sound.play('uiBack'); return; }
      const price = priceOf(it);
      if (s.yen < price) { api.toast('Not enough yen'); Sound.play('uiBack'); return; }
      s.yen -= price; Prog.addItem(id); Sound.play('coin'); api.toast('Bought ' + it.name + (it.slot !== 'consumable' ? ' (equipped)' : ''));
      if (it.slot !== 'consumable') Prog.equip(id);
    }
  }
  function drawShop(c) {
    const list = SHOP_STOCK[shop.kind], s = Prog.save, rows = Math.min(list.length, 9), x = W / 2 - 380, y = rows > 7 ? 40 : 110, w = 760, h = 70 + rows * 46 + 70;
    const top = clamp(shop.i - Math.floor(rows / 2), 0, list.length - rows); // long lists scroll with the selection
    panel(c, x, y, w, h, 'rgba(10,8,18,0.96)', '#e8b84a', 3);
    taps = [];
    if (touchOn()) { closeBox(c, x + w - 64, y + 12, () => { shop = null; Sound.play('uiBack'); }); ptext(c, 'TAP AN ITEM, TAP AGAIN TO BUY', x + w / 2, y + h - 24, 1, dim, 'center'); }
    ptext(c, { konbini: 'KONBINI', armory: 'CURSED TOOLS', blackmarket: 'BACK ROOM' }[shop.kind], x + 20, y + 18, 3, gold);
    ptext(c, '$' + s.yen.toLocaleString('en-US'), x + w - 20, y + 20, 2, '#a8e8a0', 'right');
    if (top > 0) ptext(c, '^ MORE', x + w / 2, y + 46, 1, dim, 'center');
    if (top + rows < list.length) ptext(c, 'v MORE', x + w / 2, y + 64 + rows * 46 - 6, 1, dim, 'center');
    list.slice(top, top + rows).forEach((id, k) => {
      const i = top + k, it = ITEMS[id], yy = y + 64 + k * 46, sel = i === shop.i;
      reg(x + 10, yy - 6, w - 84, 42, twoTap(() => shop.i === i, () => { shop.i = i; }, shopBuy));
      if (sel) { c.fillStyle = 'rgba(232,184,74,0.15)'; c.fillRect(x + 10, yy - 6, w - 20, 42); }
      const owned = it.slot !== 'consumable' && s.owned[id], eq = Object.values(s.equip).includes(id);
      const locked = it.rank && s.rank < it.rank && !owned;
      ptext(c, it.name, x + 30, yy, 2, it.grade === 'special' ? (sel ? '#ff8aa0' : '#ff5a7a') : sel ? gold : ink);
      if (it.grade === 'special') ptext(c, 'SPECIAL GRADE', x + 44 + textWidth(it.name, 2), yy + 4, 1, '#ff5a7a');
      ptext(c, it.desc, x + 30, yy + 18, 1, dim);
      if (locked) ptext(c, 'NEEDS ' + RANKS[it.rank].short, x + w - 30, yy + 4, 2, '#8a8698', 'right'); else ptext(c, eq ? 'EQUIPPED' : owned ? 'OWNED' : it.slot === 'consumable' ? '$' + priceOf(it) + '  (HAVE ' + (s.items[id] || 0) + ')' : '$' + priceOf(it), x + w - 30, yy + 4, 2, eq ? '#6fe08a' : owned ? dim : s.yen >= priceOf(it) ? '#a8e8a0' : '#ff6a6a', 'right');
    });
    ptext(c, 'W S  CHOOSE    ENTER  BUY OR EQUIP    ESC  LEAVE', x + w / 2, y + h - 34, 2, dim, 'center');
  }

  // ---- the TAB menu -------------------------------------------------------------------------
  const TECH_PAGES = ['ABILITIES', 'IDENTITY', 'CODEX', 'MASTERY', 'VOWS', 'ATTRIBUTES', 'RULES'];
  api.TECH_PAGES = TECH_PAGES;
  const TABS = ['STATUS', 'ORIGIN', 'SKILLS', 'TECHNIQUE', 'PEOPLE', 'ITEMS', 'QUESTS', 'MAP', 'SETTINGS'];
  api.TABS = TABS;
  /** The people you have met, closest first. */
  function metPeople() { const s = Prog.save; return Lore.PEOPLE.filter(p => s.rel && s.rel[p.id] && s.rel[p.id].met).sort((a, b) => Lore.warmth(b.id) - Lore.warmth(a.id)); }
  function itemList() { const s = Prog.save; return Object.keys(ITEMS).filter(id => (ITEMS[id].slot === 'consumable' || ITEMS[id].slot === 'key') ? s.items[id] > 0 : s.owned[id]); }
  function menuUpdate() {
    if (back() || (pressed('KeyM') && TABS[menu.tab] === 'MAP')) { menu = null; Sound.play('uiBack'); return; }
    if (pressed('KeyQ') || pressed('BracketLeft')) { menu.tab = (menu.tab + TABS.length - 1) % TABS.length; menu.i = 0; menu.col = 0; Sound.play('ui'); }
    if (pressed('KeyE') || pressed('BracketRight')) { menu.tab = (menu.tab + 1) % TABS.length; menu.i = 0; menu.col = 0; Sound.play('ui'); }
    const tab = TABS[menu.tab];
    if (tab === 'SKILLS') {
      const cols = ['body', 'energy', 'technique'], list = SKILLS.filter(n => n.branch === cols[menu.col]);
      if (lf()) { menu.col = (menu.col + 2) % 3; menu.i = 0; Sound.play('ui'); }
      if (rt()) { menu.col = (menu.col + 1) % 3; menu.i = 0; Sound.play('ui'); }
      if (up()) menu.i = (menu.i + list.length - 1) % list.length; if (dn()) menu.i = (menu.i + 1) % list.length;
      if (ok()) Prog.learn(list[menu.i]);
    } else if (tab === 'ITEMS') {
      const list = itemList(); if (!list.length) return;
      if (up()) menu.i = (menu.i + list.length - 1) % list.length; if (dn()) menu.i = (menu.i + 1) % list.length;
      menu.i = Math.min(menu.i, list.length - 1);
      if (ok()) { const id = list[menu.i], it = ITEMS[id]; if (it.slot === 'consumable') Prog.useItem(id); else if (it.slot !== 'key') Prog.equip(id); }
    } else if (tab === 'SETTINGS') {
      const rows = settingRows();
      if (up()) menu.i = (menu.i + rows.length - 1) % rows.length; if (dn()) menu.i = (menu.i + 1) % rows.length;
      const r = rows[menu.i];
      if (lf() && r.adj) { r.adj(-1); Sound.play('ui'); } if (rt() && r.adj) { r.adj(1); Sound.play('ui'); }
      if (ok() && r.act) r.act();
    } else if (tab === 'TECHNIQUE') {
      // A D: the technique's pages. On VOWS, W S pick and ENTER swears. On ATTRIBUTES, W S scroll.
      const n = TECH_PAGES.length;
      if (lf()) { menu.col = ((menu.col || 0) + n - 1) % n; menu.i = 0; Sound.play('ui'); }
      if (rt()) { menu.col = ((menu.col || 0) + 1) % n; menu.i = 0; Sound.play('ui'); }
      const pg = TECH_PAGES[menu.col || 0];
      if (pg === 'VOWS') { const m = Codex.VOW_IDS.length; if (up()) menu.i = (menu.i + m - 1) % m; if (dn()) menu.i = (menu.i + 1) % m; if (ok()) Codex.swear(Codex.VOW_IDS[menu.i]); }
      else if (pg === 'ATTRIBUTES') { if (up()) menu.i = Math.max(0, menu.i - 1); if (dn()) menu.i = Math.min(Codex.attributes().length - 1, menu.i + 1); }
    } else if (tab === 'QUESTS') {
      const list = Quests.active(); if (up()) menu.i = Math.max(0, menu.i - 1); if (dn()) menu.i = Math.min(list.length - 1, menu.i + 1);
    } else if (tab === 'ORIGIN') {
      const n = Lore.STATS.length;
      if (up()) menu.i = (menu.i + n - 1) % n; if (dn()) menu.i = (menu.i + 1) % n;
      if (ok()) Lore.spendStat(Lore.STATS[menu.i].id);
    } else if (tab === 'PEOPLE') {
      const n = metPeople().length; if (!n) return;
      if (up()) menu.i = (menu.i + n - 1) % n; if (dn()) menu.i = (menu.i + 1) % n;
    }
  }
  function setCfg(k, d) { const c = CONFIG[k]; c.value = clamp(Math.round((c.value + d * c.step) * 1000) / 1000, c.min, c.max); dispatchEvent(new Event('tune')); }
  function settingRows() {
    return [
      { name: 'DIFFICULTY (HOW SMART FOES FIGHT)', val: () => Tactics.diff().name, adj: d => setCfg('difficulty', d) },
      { name: 'ENEMY THOUGHTS (STATE OVER HEADS)', val: () => tune.aiThoughts ? 'ON' : 'OFF', act: () => setCfg('aiThoughts', tune.aiThoughts ? -1 : 1), adj: () => setCfg('aiThoughts', tune.aiThoughts ? -1 : 1) },
      { name: 'SOUND VOLUME', val: () => Math.round(tune.volume * 100) + '%', adj: d => setCfg('volume', d) },
      { name: 'MUSIC VOLUME', val: () => Math.round(tune.musicVolume * 100) + '%', adj: d => setCfg('musicVolume', d) },
      { name: 'SCREEN SHAKE', val: () => Math.round(tune.shakeScale * 100) + '%', adj: d => setCfg('shakeScale', d) },
      { name: 'MUTE (U)', val: () => muted ? 'ON' : 'OFF', act: () => setMuted(!muted), adj: () => setMuted(!muted) },
      window.TouchPad ? { name: 'TOUCH LAYOUT', val: () => TouchPad.kind().toUpperCase(), adj: d => TouchPad.cycleKind(d) }
        : { name: 'CONTROLS', val: () => 'KEYBOARD (DESKTOP LAYOUT)' },
      window.TouchPad ? { name: 'EDIT TOUCH BUTTONS (MOVE, SIZE, OPACITY)', val: () => 'ENTER', act: () => { menu = null; TouchPad.edit(); } }
        : { name: 'TOUCH BUTTONS', val: () => 'ON TOUCH SCREENS ONLY' },
      { name: 'SCREEN', val: () => View.fill ? 'FILL THE SCREEN' : 'CLASSIC 16:9', act: () => { View.fill = !View.fill; View.save(); fit(); }, adj: () => { View.fill = !View.fill; View.save(); fit(); } },
      { name: 'VIEW ZOOM (BIGGER FIGURES)', val: () => Math.round(View.zoomNow() * 100) + '%' + (View.zoom ? '' : ' (AUTO)'), adj: d => { const zs = [0, 1, 1.15, 1.3, 1.5, 1.75]; View.zoom = zs[(zs.indexOf(View.zoom) + d + zs.length) % zs.length]; View.save(); fit(); } },
      window.TouchPad ? { name: 'TURN SIDEWAYS WHEN HELD UPRIGHT', val: () => View.rotate ? 'ON' : 'OFF', act: () => { View.rotate = !View.rotate; View.save(); fit(); }, adj: () => { View.rotate = !View.rotate; View.save(); fit(); } } : null,
      { name: 'SAVE NOW (IT ALSO SAVES BY ITSELF)', val: () => ({ ready: 'THIS DEVICE + CLAUDE', saving: 'SAVING...', connecting: 'THIS DEVICE', error: 'THIS DEVICE', off: 'THIS DEVICE' })[Prog.cloudState()], act: () => { Prog.save.respawn = Prog.save.respawn || { zone: 'overworld', x: World.zones.overworld.marks.schoolSpawn.x, y: World.zones.overworld.marks.schoolSpawn.y }; api.toast(Prog.write() ? 'Saved. CONTINUE on the title brings you back here.' : 'Saving is not available'); } },
      { name: 'QUIT TO TITLE', val: () => '', act: () => { menu = null; api.quit = true; } },
    ].filter(Boolean);
  }
  /** A big X in the corner of a menu on phones. */
  function closeBox(c, x, y, fn) { c.fillStyle = 'rgba(120,40,56,0.95)'; c.fillRect(x, y, 46, 36); ptext(c, 'X', x + 23, y + 10, 2, ink, 'center'); reg(x - 4, y - 8, 56, 52, fn); }
  /** The row of technique pages along the top of the TECHNIQUE tab. */
  function techStrip(c, x, y, w) {
    let tx = x; const cur = menu.col || 0;
    TECH_PAGES.forEach((t, i) => { const tw = textWidth(t, 1) + 14; reg(tx - 2, y - 8, tw + 4, 30, () => { menu.col = i; menu.i = 0; Sound.play('ui'); }); c.fillStyle = i === cur ? '#e8b84a' : 'rgba(40,32,64,0.8)'; c.fillRect(tx, y, tw, 16); ptext(c, t, tx + 7, y + 4, 1, i === cur ? '#120e1c' : dim, 'left', i === cur ? null : '#000'); tx += tw + 4; });
    ptext(c, 'A D  PAGES', x + w - 60, y + 4, 1, dim, 'right');
  }
  /** Draw wrapped text; returns the y after it. */
  function para(c, str, x, y, n, col, s = 1) { for (const l of wrap(str, n)) { ptext(c, l, x, y, s, col); y += s === 2 ? 22 : 13; } return y; }
  /** The CODEX, MASTERY, VOWS, ATTRIBUTES and RULES pages of the TECHNIQUE tab. */
  function techPage(c, bx, by, w, h, p) {
    const id = p.techs[0], T = Tech.TECHS[id], D = Codex.DB[id] || {}, pg = TECH_PAGES[menu.col], cw = w - 48, n1 = Math.floor(cw / 6) - 2, half = Math.floor((cw / 2 - 20) / 6);
    techStrip(c, bx, by - 19, w);
    ptext(c, T.name + '  -  ' + pg, bx, by, 3, T.col);
    let y = by + 36;
    if (pg === 'IDENTITY') {
      const I = Identity.of(id); if (!I) { para(c, 'This technique has no identity sheet.', bx, y, n1, dim); return; }
      const half2 = Math.floor(cw / 2) - 10, nh = Math.floor(half2 / 6) - 3;
      ptext(c, 'ROLE: ' + I.role, bx, y, 2, gold);
      Identity.RATE_NAMES.forEach((r, i) => { const rx = bx + 230 + i * 92; ptext(c, r, rx, y - 2, 1, dim); for (let k = 0; k < 5; k++) { c.fillStyle = k < I.rate[i] ? T.col : 'rgba(60,52,90,0.8)'; c.fillRect(rx + k * 15, y + 12, 12, 6); } });
      y += 34;
      const L = (n, title, text, col = ink) => { ptext(c, n + '  ' + title, bx, y, 1, gold); y = para(c, text, bx + 186, y, Math.floor((cw - 186) / 6) - 2, col) + 4; };
      const WC = WinCon.of(id), wn = WinCon.hud(p);
      if (WC) L(1, 'WIN CON: ' + WC.name.toUpperCase(), 'HOW: ' + WC.how + '  YOU GET: ' + WC.pay + '  BROKEN BY: ' + WC.breaks + (wn ? '   NOW: ' + wn.label : ''), '#ffe9a0');
      L(2, 'HOW IT WINS', (D.wins || []).join('.  ') || '-');
      L(3, 'DEFENCE: ' + I.def[0], I.def[1]);
      L(4, 'OFFENCE', I.off);
      L(5, 'WEAKNESSES', (D.weak || []).join('.  ') || '-', '#ffb0b0');
      L(6, 'COUNTERED BY', (D.counter || []).join('.  ') || '-', '#ffd0a0');
      const hd = Identity.hud(p);
      L(7, 'SIGNATURE: ' + I.sig.toUpperCase(), I.sigDesc + (hd ? '   NOW: ' + hd.label : ''), '#c8e8ff');
      ptext(c, '8  MASTERY FEATS', bx, y, 1, gold);
      I.feats.forEach((f, i) => { const ok = Identity.featDone(id, i); ptext(c, (ok ? '[X] ' : '[ ] ') + Codex.STAGES[i + 2].name.toUpperCase() + ': ' + Identity.featText(id, i).toUpperCase(), bx + 186, y + i * 14, 1, ok ? '#8ae08a' : ink); });
      y += 46;
      const U = T.abilities[3];
      L(9, 'ULTIMATE (' + I.ult + ')', U ? U.name + (U.desc ? ': ' + U.desc : '') : '-');
      L(10, 'DOMAIN', T.domain ? Domains.DEFS[T.domain].name + (Domains.DEFS[T.domain].note ? ': ' + Domains.DEFS[T.domain].note : '') : 'None. ' + (T.noCE ? 'No cursed energy: sure-hits cannot find you.' : 'It trades a domain for strength elsewhere.'));
    } else if (pg === 'CODEX') {
      ptext(c, 'HOW IT WINS', bx, y, 2, gold); y += 22;
      (D.wins || []).forEach((wc, i) => { y = para(c, (i ? 'SECONDARY: ' : 'PRIMARY: ') + wc, bx + 10, y, n1, ink); });
      y += 4; ptext(c, 'SPECIAL MECHANIC', bx, y, 2, gold); y += 22; y = para(c, D.mech || '', bx + 10, y, n1, ink) + 6;
      const cols = [['STRENGTHS', D.str, '#8ae08a'], ['WEAKNESSES', D.weak, '#ff8a8a'], ['COUNTERED BY', D.counter, '#ffb060']];
      const colW = Math.floor(cw / 3);
      let maxY = y;
      cols.forEach(([t, list, col], i) => { let yy = y; ptext(c, t, bx + i * colW, yy, 2, col); yy += 22; for (const l of list || []) yy = para(c, '- ' + l, bx + i * colW + 4, yy, Math.floor(colW / 6) - 4, ink); maxY = Math.max(maxY, yy); });
      y = maxY + 6;
      ptext(c, 'SIGNATURE COMBO', bx, y, 2, gold); ptext(c, (D.combo || '').toUpperCase(), bx + 210, y + 4, 1, ink); y += 26;
      const st = Codex.stage(id), ext = D.ext;
      if (ext) { ptext(c, 'EXTENSION: ' + ext.name.toUpperCase() + (st >= 2 ? '   (ACTIVE)' : '   (UNLOCKS AT ADVANCED)'), bx, y, 2, st >= 2 ? '#8ae08a' : dim); y += 22; y = para(c, ext.desc, bx + 10, y, n1, ink) + 6; }
      if (T.domain) {
        const Dd = Domains.DEFS[T.domain], ref = Codex.refineOf({ caster: p });
        ptext(c, 'DOMAIN: ' + Dd.name.toUpperCase(), bx, y, 2, Dd.line); y += 22;
        y = para(c, 'BARRIER ' + tune.domainRadius + ' TILES   DURATION ' + (tune.domainTime + (Prog.has('domain2') ? 4 : 0)) + ' S   SURE-HIT ' + Math.round(Dd.sure.dmg / Dd.sure.every * 100) + '% OF YOUR DAMAGE A SECOND   REFINEMENT ' + ref + ' (CLASH PUSH ' + (ref >= 3 ? '+' : '') + Math.round((ref - 3) * tune.refineClash * 100) + '% AGAINST AN AVERAGE DOMAIN)', bx + 10, y, n1, ink);
        y = para(c, Dd.note, bx + 10, y, n1, dim);
      } else ptext(c, 'DOMAIN: NONE. ' + (T.noCE ? 'No cursed energy: sure-hits cannot find you.' : 'This technique trades a domain for strength elsewhere.'), bx, y, 1, dim);
    } else if (pg === 'MASTERY') {
      const lvl = Prog.masteryLevel(id), pts = Prog.save.mastery.tech[id] || 0, next = (lvl + 1) * (lvl + 1) * 4, st = Codex.stage(id), held = Codex.heldAt(id);
      ptext(c, 'MASTERY LEVEL ' + lvl + ' / 10    ' + (lvl < 10 ? Math.floor(pts) + ' / ' + next + ' USES TO NEXT' : 'MAXED'), bx, y, 2, ink); y += 24;
      y = para(c, 'Mastery is learned, not ground out. A cast alone gives little; a technique that lands gives more, and a skilled use (a punish, catching several, weaving it into strikes, a finish) gives the most. Talent x' + Lore.talent().mastery + '. Each level is +4% technique damage. Advanced, Expert and Master also need this technique\'s own feat.', bx, y, n1, dim) + 8;
      Codex.STAGES.forEach((S, i) => {
        const got = i <= st, isHeld = i === held;
        panel(c, bx, y, cw, 58, got ? 'rgba(40,52,40,0.6)' : 'rgba(30,24,48,0.6)', got ? S.col : '#3a3450');
        ptext(c, (i + 1) + '  ' + S.name.toUpperCase(), bx + 14, y + 10, 2, got ? S.col : '#7a7490');
        const gt = Codex.gateText(id, i), fok = Codex.gateOk(id, i);
        ptext(c, 'MASTERY ' + S.from, bx + cw - 14, y + 8, 1, isHeld ? '#ff8a8a' : dim, 'right');
        if (gt) ptext(c, 'FEAT: ' + gt.toUpperCase(), bx + cw - 14, y + 22, 1, fok ? '#8ae08a' : isHeld ? '#ff8a8a' : dim, 'right');
        ptext(c, S.desc + (isHeld ? '   (WAITING FOR THE FEAT)' : ''), bx + 14, y + 36, 1, got ? ink : dim);
        y += 64;
      });
    } else if (pg === 'VOWS') {
      y = para(c, 'A binding vow: promise something, and gain something. One vow at a time; once sworn it holds until the next day. ' + (touchOn() ? 'Tap a vow, tap it again to swear it.' : 'W S choose, ENTER swear.'), bx, y, n1, dim) + 6;
      Codex.VOW_IDS.forEach((k, i) => {
        const V = Codex.VOWS[k], sel = i === menu.i, cur = Codex.vow() === k;
        reg(bx, y, cw, 46, twoTap(() => menu.i === i, () => { menu.i = i; }, () => Codex.swear(k)));
        panel(c, bx, y, cw, 44, sel ? 'rgba(138,122,200,0.35)' : 'rgba(30,24,48,0.6)', cur ? gold : sel ? '#8a7ac8' : '#3a3450');
        ptext(c, V.name.toUpperCase() + (cur ? '   (SWORN)' : ''), bx + 14, y + 8, 2, cur ? gold : sel ? ink : dim);
        ptext(c, V.desc, bx + 14, y + 28, 1, sel ? ink : dim);
        y += 50;
      });
    } else if (pg === 'ATTRIBUTES') {
      const list = Codex.attributes(), rows = Math.floor((h - 150) / 34), start = clamp(menu.i - Math.floor(rows / 2), 0, Math.max(0, list.length - rows));
      list.slice(start, start + rows).forEach((A, j) => {
        const i = start + j, sel = i === menu.i;
        reg(bx - 4, y - 4, cw + 8, 34, () => { menu.i = i; Sound.play('ui'); });
        if (sel) { c.fillStyle = 'rgba(138,122,200,0.3)'; c.fillRect(bx - 4, y - 4, cw + 8, 32); }
        ptext(c, A.cat, bx, y, 1, A.cat === 'INHERITED' ? '#f39bb6' : A.cat === 'LEARNED' ? '#8ad0ff' : '#e8b84a');
        ptext(c, A.name.toUpperCase(), bx + 110, y, 1, A.on ? '#8ae08a' : dim); ptext(c, A.on ? 'YOURS' : '-', bx + 330, y, 1, A.on ? '#8ae08a' : '#5a5470');
        const ls = wrap(A.desc || '', Math.floor((cw - 400) / 6) - 1); if (ls.length > 2) ls[1] = ls[1].slice(0, Math.max(0, Math.floor((cw - 400) / 6) - 5)) + '...';
        ls.slice(0, 2).forEach((l, k) => ptext(c, l, bx + 400, y + k * 13, 1, A.on ? ink : dim));
        y += 34;
      });
      ptext(c, 'W S  SCROLL    ' + (menu.i + 1) + ' / ' + list.length, bx, by + h - 110, 1, dim);
    } else if (pg === 'RULES') {
      y = para(c, 'How techniques meet each other. These are the rules the fights follow.', bx, y, n1, dim) + 6;
      for (const [k, v] of Codex.INTERACTIONS) { ptext(c, k, bx, y, 1, gold); y = para(c, v, bx + 200, y, Math.floor((cw - 200) / 6) - 2, ink) + 6; }
    }
  }
  function drawMenu(c) {
    c.fillStyle = 'rgba(6,4,12,0.82)'; c.fillRect(0, 0, W, H);
    const tch = touchOn(), x = 70, y = tch ? 64 : 40, w = W - 140, h = H - y - (tch ? 12 : 40);
    panel(c, x, y, w, h, 'rgba(14,10,26,0.96)', '#8a7ac8', 3);
    taps = [];
    let tx = x + 20;
    const goTab = i => () => { menu.tab = i; menu.i = 0; menu.col = 0; Sound.play('ui'); };
    if (tch) {
      closeBox(c, x + w - 60, y + 10, () => { menu = null; Sound.play('uiBack'); });
      for (const [bx0, d, t] of [[x + w - 168, -1, '<'], [x + w - 114, 1, '>']]) { c.fillStyle = 'rgba(60,50,96,0.9)'; c.fillRect(bx0, y + 10, 46, 36); ptext(c, t, bx0 + 23, y + 20, 2, ink, 'center'); reg(bx0 - 2, y, 50, 52, goTab((menu.tab + d + TABS.length) % TABS.length)); }
    }
    TABS.forEach((t, i) => { const tw = textWidth(t, 2) + 24; reg(tx - 3, y + 2, tw + 6, 50, goTab(i)); if (i === menu.tab) { c.fillStyle = '#8a7ac8'; c.fillRect(tx, y + 14, tw, 28); } ptext(c, t, tx + 12, y + 21, 2, i === menu.tab ? '#120e1c' : dim, 'left', i === menu.tab ? null : '#000'); tx += tw + 6; });
    ptext(c, tch ? 'TAP A TAB OR A ROW.  TAP A ROW AGAIN TO CHOOSE IT.  X OR MENU CLOSES.' : 'Q E  TABS    W A S D  MOVE    ENTER  SELECT    TAB  CLOSE', x + w - 20, y + h - 24, 1, dim, 'right');
    const bx = x + 24, by = y + 64;
    const tab = TABS[menu.tab], s = Prog.save, p = G.player;
    if (tab === 'STATUS') {
      panel(c, bx, by, 260, 300, 'rgba(30,24,48,0.6)', '#5a4f86');
      Domains.drawPortrait(c, p, bx + 10, by + 10, 6);
      const R = RANKS[s.rank], T = Tech.TECHS[p.techs[0]];
      const rows = [['NAME', s.char.name], ['RANK', R.name], ['LEVEL', s.level + '  (' + s.xp + ' / ' + Prog.xpNeed(s.level) + ' XP)'], ['HEALTH', Math.ceil(p.hp) + ' / ' + p.maxHp], ['CURSED ENERGY', Math.ceil(p.ce) + ' / ' + p.maxCe], ['ATTACK', Math.round(p.dmg * Player.dmgMul())], ['DEFENCE', p.def], ['CRIT', Math.round(Player.critChance() * 100) + '%'], ['CRIMSON SPARK WINDOW', Math.round(Player.bfWindow(p) * 1000) + ' MS'], ['STYLE', STYLES[p.style].name], ['TECHNIQUE', T.name], ['COMBAT MASTERY', s.mastery.combat.toFixed(1) + ' (+' + Math.round(s.mastery.combat) + '% DMG)'], ['FINGERS', s.fingers.length + ' / 5'], ['YEN', '$' + s.yen]];
      rows.forEach(([k, v], i) => { ptext(c, k, bx + 290, by + i * 24, 2, dim); ptext(c, v, bx + 620, by + i * 24, 2, ink); });
      const st = s.stats, rows2 = [['EXORCISED', st.kills], ['BOSSES', st.bossKills], ['CRIMSON SPARKS', st.blackFlashes], ['PARRIES', st.parries], ['PERFECT DODGES', st.perfectDodges], ['BEST COMBO', st.bestCombo], ['DOMAINS', st.domains], ['PROPS BROKEN', st.propsBroken], ['DEATHS', st.deaths]];
      rows2.forEach(([k, v], i) => { ptext(c, k, bx, by + 320 + i * 20, 1, dim); ptext(c, v, bx + 200, by + 320 + i * 20, 1, ink); });
      ptext(c, 'EQUIPPED: ' + ['weapon', 'outfit', 'accessory'].map(k => s.equip[k] ? ITEMS[s.equip[k]].name : 'none').join('  /  '), bx + 290, by + 360, 1, ink);
    } else if (tab === 'SKILLS') {
      ptext(c, 'SKILL POINTS: ' + s.sp, bx, by, 3, gold);
      const cols = ['body', 'energy', 'technique'], names = ['BODY', 'CURSED ENERGY', 'TECHNIQUE'];
      cols.forEach((b, ci) => {
        const list = SKILLS.filter(n => n.branch === b), cx = bx + ci * 370;
        ptext(c, names[ci], cx, by + 40, 2, ci === menu.col ? gold : dim);
        list.forEach((n, i) => {
          const yy = by + 70 + i * 34, sel = ci === menu.col && i === menu.i, st = Prog.canLearn(n);
          reg(cx - 6, yy - 8, 356, 34, twoTap(() => menu.col === ci && menu.i === i, () => { menu.col = ci; menu.i = i; }, () => Prog.learn(n)));
          if (sel) { c.fillStyle = 'rgba(138,122,200,0.25)'; c.fillRect(cx - 6, yy - 6, 350, 30); }
          c.fillStyle = st === 'owned' ? '#6fe08a' : st === 'ok' ? gold : '#4a4458'; c.fillRect(cx, yy, 14, 14);
          ptext(c, n.name, cx + 24, yy, 2, st === 'owned' ? '#a8e8a0' : st === 'ok' ? ink : '#7a7490');
          ptext(c, st === 'owned' ? '' : st === 'ok' ? n.cost + ' SP' : st.toUpperCase(), cx + 340, yy + 4, 1, st === 'ok' ? gold : '#ff8a8a', 'right');
        });
      });
      const n = SKILLS.filter(nn => nn.branch === cols[menu.col])[menu.i];
      if (n && touchOn() && Prog.canLearn(n) === 'ok') ptext(c, 'TAP ' + n.name.toUpperCase() + ' AGAIN TO LEARN IT', bx + w - 60, by + 6, 2, gold, 'right');
      if (n) { panel(c, bx, y + h - 110, w - 48, 60, 'rgba(30,24,48,0.6)', '#5a4f86'); ptext(c, n.name, bx + 14, y + h - 100, 2, gold); ptext(c, n.desc + (n.req ? '  NEEDS: ' + n.req.map(r => SKILLS.find(k => k.id === r).name).join(', ') : ''), bx + 14, y + h - 76, 2, ink); }
    } else if (tab === 'TECHNIQUE' && (menu.col || 0) > 0) {
      techPage(c, bx, by, w, h, p);
    } else if (tab === 'TECHNIQUE') {
      const T = Tech.TECHS[p.techs[0]];
      techStrip(c, bx, by - 19, w);
      ptext(c, T.name, bx, by, 4, T.col);
      { const I = Lore.TECH_INFO[p.techs[0]]; if (I) ptext(c, I.rarity.toUpperCase() + '   DIFFICULTY ' + I.diff + '/5   ' + I.spec.toUpperCase() + '   KNOWN USERS: ' + (Lore.usersOf(p.techs[0]).join(', ') || 'none known').toUpperCase(), bx + textWidth(T.name, 4) + 30, by + 10, 1, Lore.RARITY_COL[I.rarity]); }
      { const st = Codex.STAGES[Codex.stage(p.techs[0])]; ptext(c, 'MASTERY ' + Prog.masteryLevel(p.techs[0]) + ' / 10  (+' + Prog.masteryLevel(p.techs[0]) * 4 + '% TECHNIQUE DAMAGE)   STAGE: ', bx, by + 40, 2, dim); ptext(c, st.name.toUpperCase(), bx + textWidth('MASTERY ' + Prog.masteryLevel(p.techs[0]) + ' / 10  (+' + Prog.masteryLevel(p.techs[0]) * 4 + '% TECHNIQUE DAMAGE)   STAGE: ', 2), by + 40, 2, st.col); }
      T.abilities.forEach((ab, i) => {
        const yy = by + 80 + i * 74, lock = !Prog.has(['tech1', 'tech2', 'tech3', 'tech4'][i]);
        panel(c, bx, yy, w - 48, 66, 'rgba(30,24,48,0.6)', i === 3 ? '#e8b84a' : '#5a4f86');
        slotIcon(c, bx + 6, yy + 6, 54, lock ? 'lock' : i, T.col, !lock);
        ptext(c, (i + 1) + '  ' + ab.name + (ab.ult ? '  (MAXIMUM)' : ''), bx + 74, yy + 10, 2, lock ? '#7a7490' : ink);
        ptext(c, ab.desc, bx + 74, yy + 34, 1, dim);
        const cm = Codex.costMul(p.techs[0], i) * (1 - Prog.sumSkill('techCost')) * Lore.fx().cost, dm = Codex.cdMul(p.techs[0], i) * (1 - Prog.sumSkill('techCd')) * Lore.fx().cd;
        ptext(c, (T.noCE ? 'NO CE' : Math.round(ab.cost * cm) + ' CE') + '   ' + (Math.round(ab.cd * dm * 10) / 10) + 'S', bx + w - 70, yy + 10, 2, '#8ad0ff', 'right');
        if (lock) ptext(c, 'LOCKED: ' + SKILLS.find(k => k.id === ['tech1', 'tech2', 'tech3', 'tech4'][i]).name, bx + w - 70, yy + 36, 1, '#ff8a8a', 'right');
      });
      const yy = by + 80 + 4 * 74 + 8;
      ptext(c, 'GUARD (TECHNIQUE GUARD SKILL): ' + (T.guardDesc || 'none'), bx, yy, 1, ink);
      ptext(c, 'DOMAIN: ' + (T.domain ? Domains.DEFS[T.domain].name + '  -  ' + Domains.DEFS[T.domain].note : 'none (no cursed energy: sure-hits cannot find you)'), bx, yy + 18, 1, ink);
    } else if (tab === 'ITEMS') {
      const list = itemList();
      if (!list.length) ptext(c, 'NOTHING YET', bx, by, 2, dim);
      const rows = 10, top = clamp(menu.i - 4, 0, Math.max(0, list.length - rows)); // scrolls once you carry a lot
      if (top > 0) ptext(c, '^ MORE', bx + 200, by - 22, 1, dim);
      if (top + rows < list.length) ptext(c, 'v MORE', bx + 200, by + rows * 40 - 4, 1, dim);
      list.slice(top, top + rows).forEach((id, k) => {
        const i = top + k, it = ITEMS[id], yy = by + k * 40, sel = i === menu.i, eq = Object.values(s.equip).includes(id);
        reg(bx - 6, yy - 6, w - 40, 36, twoTap(() => menu.i === i, () => { menu.i = i; }, () => { if (it.slot === 'consumable') Prog.useItem(id); else if (it.slot !== 'key') Prog.equip(id); }));
        if (sel) { c.fillStyle = 'rgba(138,122,200,0.25)'; c.fillRect(bx - 6, yy - 6, w - 40, 36); }
        ptext(c, it.name + (it.slot === 'consumable' || it.slot === 'key' ? '  X' + s.items[id] : ''), bx, yy, 2, eq ? '#6fe08a' : it.grade === 'special' ? '#ff5a7a' : ink);
        ptext(c, it.slot.toUpperCase() + (eq ? '  EQUIPPED' : ''), bx + 420, yy + 2, 1, eq ? '#6fe08a' : dim);
        ptext(c, it.desc, bx + 560, yy + 2, 1, dim);
      });
    } else if (tab === 'QUESTS') {
      const list = Quests.active(), done = Object.keys(Quests.Q).filter(id => Quests.state(id) && Quests.state(id).done);
      list.forEach((id, i) => {
        const q = Quests.Q[id], st = Quests.state(id), yy = by + i * 64;
        ptext(c, (q.story ? 'STORY  ' : 'SIDE  ') + q.name, bx, yy, 2, q.story ? '#ff8aa0' : '#8ad0ff');
        q.steps.forEach((step, k) => ptext(c, (k < st.step ? '[X] ' : k === st.step ? '[ ] ' : '    ') + step.text, bx + 20, yy + 22 + k * 0, 1, k === st.step ? ink : dim));
        const cur = q.steps[st.step]; if (cur) ptext(c, '> ' + cur.text + (cur.n > 1 ? '  ' + st.n + '/' + cur.n : ''), bx + 20, yy + 22, 2, ink);
      });
      ptext(c, 'COMPLETED: ' + (done.map(id => Quests.Q[id].name).join(', ') || 'none'), bx, y + h - 70, 1, dim);
    } else if (tab === 'MAP') {
      const z = World.zones.overworld, k = Math.min(3.6, (h - 150) / z.h, (w - 60) / z.w), mx = x + w / 2 - z.w * k / 2, my = by - 10;
      c.imageSmoothingEnabled = false; c.drawImage(z.minimap, mx, my, z.w * k, z.h * k);
      c.strokeStyle = '#8a7ac8'; c.lineWidth = 2; c.strokeRect(mx, my, z.w * k, z.h * k);
      const lab = (t, xx, yy, col = ink) => ptext(c, t, mx + xx * k, my + yy * k, 1, col, 'center');
      lab('HOLLOWPINE ACADEMY', 22, 4); lab('FOREST', 18, 60); lab('KAGEHARA', 80, 8); lab('OLD TOWN', 160, 4); lab('IRONSIDE YARDS', 152, 92); lab('TERRACE PADDIES', 30, 146); lab('GREYSTONE QUARRY', 90, 140); lab('LANTERN GRAVES', 160, 132, '#ff8aa0'); lab('SHOPS', 88, 20); lab('STATION', 109, 38); lab('NEIGHBOURHOOD', 74, 92); lab('HOSPITAL RUINS', 33, 106); lab('CURSED DISTRICT', 106, 78, '#ff8aa0'); lab('VOLCANO', 111, 116, '#ff8a6a'); lab('RIVER', 47, 30, '#8ad0ff');
      for (const pr of z.props) { if (pr.interact === 'rest') { c.fillStyle = '#9ad0ff'; c.fillRect(mx + pr.x * k - 4, my + pr.y * k - 4, 8, 8); } }
      for (const d of z.doors) { c.fillStyle = '#e8b84a'; c.fillRect(mx + d.x * k - 2, my + d.y * k - 2, 5, 5); }
      if (G.zone === z) { const o = api.objective(); if (o) { c.fillStyle = gold; c.beginPath(); c.arc(mx + o.x * k, my + o.y * k, 6, 0, TAU); c.fill(); } c.fillStyle = '#fff'; c.fillRect(mx + p.x * k - 4, my + p.y * k - 4, 9, 9); c.fillStyle = '#ff3a4a'; c.fillRect(mx + p.x * k - 2, my + p.y * k - 2, 5, 5); }
      ptext(c, 'BLUE: SHRINES (REST, SAVE)   GOLD SQUARES: DOORS   YELLOW: OBJECTIVE', mx, my + z.h * k + 8, 1, dim);
    } else if (tab === 'ORIGIN') {
      const o = Lore.origin(), C = Lore.CLANS[o.clan], T = Lore.talent(), I = Lore.TECH_INFO[p.techs[0]] || { rarity: 'Common', diff: 2, spec: '' };
      ptext(c, 'STAT POINTS: ' + (s.statPts || 0) + '    POTENTIAL CAP: ' + T.cap, bx, by, 2, (s.statPts || 0) > 0 ? gold : dim);
      Lore.STATS.forEach((st, i) => {
        const yy = by + 34 + i * 34, sel = i === menu.i, v = o.stats[st.id];
        reg(bx - 6, yy - 6, 560, 32, twoTap(() => menu.i === i, () => { menu.i = i; }, () => Lore.spendStat(st.id)));
        if (sel) { c.fillStyle = 'rgba(138,122,200,0.25)'; c.fillRect(bx - 6, yy - 6, 560, 30); }
        ptext(c, st.name.toUpperCase(), bx, yy, 2, sel ? gold : ink);
        for (let k = 0; k < 10; k++) { c.fillStyle = k < v ? (k >= 6 ? gold : '#8ad0ff') : k < T.cap ? '#3a3450' : '#1a1424'; c.fillRect(bx + 300 + k * 20, yy, 16, 14); }
        ptext(c, String(v), bx + 510, yy, 2, ink);
      });
      const st = Lore.STATS[menu.i];
      wrap(st.desc + ((s.statPts || 0) > 0 ? '  ENTER: SPEND A POINT.' : '  LEVEL UP OR TRAIN WITH A MENTOR FOR MORE.'), 46).forEach((l, i) => ptext(c, l, bx, by + 352 + i * 18, 1, dim));
      const rx = bx + 600; let ry = by;
      const line = (t, col = ink, sz = 2) => { ptext(c, t, rx, ry, sz, col); ry += sz === 2 ? 24 : 17; };
      const PA = Lore.PATHS[Lore.path()]; line('PATH: ' + PA.tag + ' - ' + PA.name.toUpperCase(), PA.col, 2);
      line(C.name.toUpperCase(), C.col); line(C.house + ' - ' + C.rarity, dim, 1);
      if (o.clan !== 'none') line('STANDING: ' + Lore.standing() + '  (REPUTATION ' + Lore.clanRep() + ')', ink, 1);
      line('TRAIT: ' + Lore.TRAITS[o.trait].name, gold, 2); wrap(Lore.TRAITS[o.trait].desc, 52).forEach(l => line(l, dim, 1));
      line('TALENT: ' + T.name, gold, 2); line('XP ' + Math.round(T.xp * 100) + '%   MASTERY X' + T.mastery + '   CAP ' + T.cap + (T.early ? '   SKILLS ' + T.early + ' LV EARLY' : ''), dim, 1);
      line('INNATE TECHNIQUE: ' + Tech.TECHS[p.techs[0]].name, Tech.TECHS[p.techs[0]].col, 2); line(I.rarity.toUpperCase() + '   DIFFICULTY ' + I.diff + '/5   ' + I.spec.toUpperCase(), dim, 1);
      const has = id => s.skills[id], nm = id => (SKILLS.find(k => k.id === id) || { name: id }).name;
      line('LEARNABLE ARTS', gold, 2); line(Lore.ARTS.learnable.map(id => (has(id) ? '[X] ' : '[ ] ') + nm(id)).join('  '), ink, 1);
      line('BARRIERS', gold, 2); line(Lore.ARTS.barriers.map(id => (has(id) ? '[X] ' : '[ ] ') + nm(id)).join('  '), ink, 1);
      line('MENTOR ARTS (Still Water, Petal Ward, healing, Still Circle) are taught by people: see PEOPLE.', dim, 1);
    } else if (tab === 'PEOPLE') {
      const list = metPeople();
      ptext(c, 'MET ' + list.length + ' OF ' + Lore.PEOPLE.length + (s.companion ? '    COMPANION: ' + Lore.BY_ID[s.companion].name.toUpperCase() : ''), bx, by, 2, gold);
      if (!list.length) ptext(c, 'NOBODY YET. TALK TO PEOPLE AROUND THE SCHOOL AND THE CITY (E).', bx, by + 40, 2, dim);
      const first = clamp(menu.i - 6, 0, Math.max(0, list.length - 13));
      list.slice(first, first + 13).forEach((pp, k) => {
        const i = first + k, yy = by + 34 + k * 28, sel = i === menu.i, r = Lore.rel(pp.id), tier = Lore.tier(pp.id);
        reg(bx - 6, yy - 5, w - 40, 28, () => { menu.i = i; Sound.play('ui'); });
        if (sel) { c.fillStyle = 'rgba(138,122,200,0.25)'; c.fillRect(bx - 6, yy - 5, w - 40, 26); }
        ptext(c, pp.name, bx, yy, 2, sel ? gold : ink);
        ptext(c, pp.role.toUpperCase(), bx + 300, yy + 3, 1, dim);
        ptext(c, tier[1].toUpperCase(), bx + 420, yy, 2, tier[2]);
        bar(c, bx + 560, yy + 4, 140, 8, clamp((Lore.warmth(pp.id) + 40) / 160, 0, 1), tier[2]);
        const tags = [s.companion === pp.id ? 'COMPANION' : '', pp.train ? 'TRAINS ' + Lore.STATS.find(x => x.id === pp.train).short : '', r.wins || r.losses ? 'SPARS ' + r.wins + '-' + r.losses : '', r.beaten ? 'DEFEATED' : ''].filter(Boolean).join('  ');
        ptext(c, tags, bx + 720, yy + 3, 1, '#8ad0ff');
        ptext(c, pp.boss ? '' : Lore.whereIs(pp.id).toUpperCase(), bx + w - 60, yy + 3, 1, dim, 'right');
      });
      const pp = list[menu.i];
      if (pp) { const r = Lore.rel(pp.id), notes = [pp.title, pp.clan !== 'none' ? Lore.CLANS[pp.clan].name : 'no clan', pp.tech ? Tech.TECHS[pp.tech].name : 'no technique', r.trained ? 'trained you ' + r.trained + 'x' : '', r.wins ? 'you beat them ' + r.wins + 'x' : '', r.losses ? 'they beat you ' + r.losses + 'x' : '', r.joined ? 'fought at your side' : ''].filter(Boolean).join('  /  ');
        panel(c, bx, y + h - 92, w - 48, 44, 'rgba(30,24,48,0.6)', '#5a4f86'); ptext(c, notes.toUpperCase(), bx + 12, y + h - 78, 1, ink); }
    } else if (tab === 'SETTINGS') {
      settingRows().forEach((r, i) => { const yy = by + i * 36, sel = i === menu.i;
        reg(bx - 6, yy - 6, 700, 34, twoTap(() => menu.i === i, () => { menu.i = i; }, () => { if (r.act) r.act(); else if (r.adj) { r.adj(1); Sound.play('ui'); } }));
        if (touchOn() && r.adj) for (const [ax, d, t] of [[bx + 430, -1, '<'], [bx + 670, 1, '>']]) { c.fillStyle = 'rgba(60,50,96,0.85)'; c.fillRect(ax, yy - 6, 36, 30); ptext(c, t, ax + 18, yy, 2, ink, 'center'); reg(ax - 4, yy - 8, 44, 34, () => { menu.i = i; r.adj(d); Sound.play('ui'); }); } if (sel) { c.fillStyle = 'rgba(138,122,200,0.25)'; c.fillRect(bx - 6, yy - 6, 700, 32); } ptext(c, r.name, bx, yy, 2, sel ? gold : ink); ptext(c, r.val(), bx + 660, yy, 2, ink, 'right'); });
      CONTROLS_FULL.forEach((l, i) => ptext(c, l, bx + 740, by + i * 20, 1, dim));
    }
  }
  const CONTROLS_FULL = ['WASD / ARROWS  MOVE', 'SPACE  JUMP, DOUBLE JUMP, WALL JUMP', 'J  LIGHT ATTACK (CHAIN J J J J)', 'K  HEAVY / LAUNCHER / CRIMSON SPARK TIMING', 'L  BLOCK (TAP TO PARRY)', 'SHIFT  DODGE (TAP) / SPRINT (HOLD)', 'SHIFT WHILE SPRINTING  SLIDE', 'F  GRAB / THROW', '1 2 3 4  TECHNIQUE ABILITIES', 'R  DOMAIN UNFURLING', 'HEAVY INTO A WIND-UP  CLASH (MASH J)', 'C  CHARGE CURSED ENERGY', 'H  REVERSE CURSED TECHNIQUE (HEAL)', 'Q  EAT ONIGIRI', 'E  INTERACT, TALK, DOORS', 'T  LOCK ON', 'TAB  MENU    M  MAP', 'P / ESC  PAUSE    U  MUTE'];
  api.CONTROLS_FULL = CONTROLS_FULL;

  // ---- title and the sorcerer creator: six pages ------------------------------------------------
  // 1 Appearance, 2 Clan and family, 3 Innate technique, 4 Talent, 5 Cursed energy, 6 Summary.
  // Origins are randomized (reroll any part) or custom (choose everything, stats from a budget).
  const FIRST = ['Haru', 'Ren', 'Sora', 'Aki', 'Kai', 'Mio', 'Yuna', 'Riku', 'Hina', 'Daichi', 'Emi', 'Kaito'];
  const LAST = ['Kanda', 'Takeda', 'Mori', 'Shiba', 'Arai', 'Kuroda', 'Hoshino', 'Ishida', 'Sakai', 'Fujita'];
  const PAGES = ['APPEARANCE', 'CLAN AND FAMILY', 'INNATE TECHNIQUE', 'TALENT AND POTENTIAL', 'CURSED ENERGY', 'SUMMARY'];
  const PAGE_SHORT = ['1 LOOK', '2 CLAN', '3 TECHNIQUE', '4 TALENT', '5 ENERGY', '6 SUMMARY'];
  const STYLE_IDS = ['brawler', 'blade', 'swift'];
  // iteration 11: what a new sorcerer starts with. Prog.startKit grants the skills.
  const KIT_IDS = ['earned', 'moves', 'all'], KIT_NAMES = ['EARNED (NORMAL START)', 'ALL MOVES + DOMAIN + ULT', 'THE WHOLE SKILL TREE'];
  let cr = null;
  function randomLookInto(o) {
    const r = n => Math.floor(rng() * n);
    Object.assign(o, { hs: r(HAIR_STYLES.length), hc: r(HAIR_COLORS.length), sk: r(SKIN_TONES.length), ey: r(EYE_COLORS.length), face: r(FACES.length), scar: rng() < 0.3 ? r(SCARS.length) : 0,
      hgt: r(HEIGHTS.length), bld: r(BUILDS.length), of: r(CREATOR_OUTFITS.length), shoe: r(SHOES.length), ac: rng() < 0.5 ? 0 : r(ACCESSORIES.length) });
  }
  api.creatorOpen = function () {
    cr = { page: 0, row: 0, mode: 0, canon: 0, name: pick(FIRST) + ' ' + pick(LAST), editing: false, hs: 0, hc: 0, sk: 0, ey: 1, face: 0, scar: 0, hgt: 2, bld: 2, of: 0, shoe: 0, ac: 0, style: 0, t: 0, origin: Lore.rollOrigin(),
      path: 1, lvl: 1, kit: 0, keep: {}, confirmAll: 0 };
  };
  api.creatorState = () => cr;
  api.creatorRows = () => (cr ? crRows() : null); // for checks
  api.creatorBtns = () => crBtns.map(b => b.slice()); // for checks
  function crRows() {
    if (cr.mode === 1) return ['mode', 'canon', 'path', 'lvl', 'kit', 'start'];
    const o = cr.origin, rnd = o.method === 'random';
    switch (cr.page) {
      case 0: return ['page', 'mode', 'name', 'hs', 'hc', 'sk', 'ey', 'face', 'scar', 'hgt', 'bld', 'of', 'shoe', 'ac', 'looks', 'next'];
      case 1: return ['page', 'method', 'clan', 'trait'].concat(rnd ? ['reroll'] : [], ['next', 'back']);
      case 2: return ['page', 'method', 'tech', 'style'].concat(rnd ? ['reroll'] : [], ['next', 'back']);
      case 3: return ['page', 'method', 'talent'].concat(rnd ? ['reroll'] : [], ['next', 'back']);
      case 4: return ['page', 'method'].concat(Lore.STAT_IDS.map(k => 's_' + k), rnd ? ['reroll'] : [], ['next', 'back']);
      default: return ['page', 'name', 'path', 'lvl', 'kit', 'start', 'randomall', 'back'];
    }
  }
  function crLook() {
    if (cr.mode === 1) return ROSTER[cr.canon];
    return { hair: HAIR_COLORS[cr.hc], hairStyle: HAIR_STYLES[cr.hs], skin: SKIN_TONES[cr.sk], eyes: EYE_COLORS[cr.ey], outfit: CREATOR_OUTFITS[cr.of], acc: ACCESSORIES[cr.ac],
      face: FACES[cr.face], scar: SCARS[cr.scar], height: HEIGHTS[cr.hgt].v, build: BUILDS[cr.bld].v, shoes: SHOES[cr.shoe].c };
  }
  const budget = () => Lore.CUSTOM_BUDGET + Object.values(Lore.CLANS[cr.origin.clan].bonus).reduce((a, b) => a + b, 0);
  const spent = () => Lore.STAT_IDS.reduce((n, k) => n + cr.origin.stats[k], 0);
  /** Keep a custom build inside its rules: stats within the talent cap and the budget. */
  function fitCustom() {
    const o = cr.origin, cap = Lore.TALENTS[o.talent].cap;
    if (!Lore.traitsFor(o.clan).includes(o.trait)) o.trait = 'none';
    for (const k of Lore.STAT_IDS) o.stats[k] = clamp(o.stats[k], k === 'reserves' && o.trait === 'zeroce' ? 0 : 1, cap);
    if (o.trait === 'zeroce') o.stats.reserves = 0; // Zero Energy: no reserves at all
    while (spent() > budget()) { let hk = Lore.STAT_IDS[0]; for (const k of Lore.STAT_IDS) if (o.stats[k] > o.stats[hk]) hk = k; o.stats[hk]--; }
    if (Lore.BODY_TRAITS.includes(o.trait)) o.tech = 'restriction'; else if (o.tech === 'restriction') o.tech = 'divergent';
  }
  function rerollPage() {
    const part = [null, 'clan', 'tech', 'talent', 'stats'][cr.page];
    if (!part || cr.origin.method !== 'random') return;
    Lore.rerollPart(cr.origin, part); Sound.play('learn'); Render.flash('#b88aff', 0.12);
  }
  function crFinish() {
    Sound.play('learn');
    if (cr.mode === 1) { const c = ROSTER[cr.canon]; return { name: c.name, look: c, style: c.style, traits: c.traits, tech: c.tech, weapon: c.weapon || null, fixedLook: true, canon: c.id, path: Lore.PATH_IDS[cr.path], startLevel: cr.lvl, startKit: KIT_IDS[cr.kit] }; }
    const look = crLook(), o = cr.origin;
    return { name: cr.name, look, style: STYLE_IDS[cr.style], traits: { height: look.height }, tech: o.tech, weapon: null, path: Lore.PATH_IDS[cr.path], startLevel: cr.lvl, startKit: KIT_IDS[cr.kit],
      origin: { method: o.method, clan: o.clan, trait: o.trait, tech: o.tech, talent: o.talent, stats: Object.assign({}, o.stats) } };
  }
  /** The creator's step. Returns the finished character when the player confirms. */
  api.creatorUpdate = function (dt) {
    cr.t += dt;
    if (cr.editing) {
      for (const code of hit) {
        if (code.startsWith('Key') && cr.name.length < 16) cr.name += code.slice(3).toLowerCase();
        else if (code === 'Space' && cr.name.length < 16) cr.name += ' ';
        else if (code === 'Backspace') cr.name = cr.name.slice(0, -1);
        else if (code === 'Enter' || code === 'Escape') { cr.editing = false; cr.name = cr.name.trim().replace(/\b\w/g, m => m.toUpperCase()) || 'Sorcerer'; }
      }
      return null;
    }
    let rows = crRows();
    cr.row = Math.min(cr.row, rows.length - 1);
    cr.confirmAll = Math.max(0, cr.confirmAll - dt);
    const moved = up() || dn(); // one axis a step: a joystick drifting sideways while scrolling must not change the row it lands on
    if (up()) { cr.row = (cr.row + rows.length - 1) % rows.length; Sound.play('ui'); }
    if (dn()) { cr.row = (cr.row + 1) % rows.length; Sound.play('ui'); }
    if (tapAct) { const t = tapAct; tapAct = null; if (t.nav) { if (t.nav > 0 && (cr.mode === 1 || cr.page >= PAGES.length - 1)) return crFinish(); goPage(cr.page + t.nav); return null; } if (t.page != null) { goPage(t.page); return null; } if (t.row != null) { cr.row = clamp(t.row, 0, rows.length - 1); if (t.d) applyDir(t.d); else if (t.enter) return enterRow(); } return null; }
    if (cr.mode === 0 && (pressed('KeyQ') || pressed('BracketLeft'))) goPage(cr.page - 1);
    if (cr.mode === 0 && (pressed('KeyE') || pressed('BracketRight'))) goPage(cr.page + 1);
    if (pressed('KeyR')) rerollPage();
    const d = moved ? 0 : (rt() ? 1 : 0) - (lf() ? 1 : 0);
    if (d) applyDir(d);
    if (pressed('Enter') || pressed('KeyJ')) return enterRow();
    return null;
  };
  let tapAct = null;
  /** Switch the origin method without losing anything: each method keeps its own origin. */
  function switchMethod() {
    const o = cr.origin;
    cr.keep[o.method] = o;
    if (o.method === 'custom') cr.origin = cr.keep.random || Lore.rollOrigin();
    else { cr.origin = cr.keep.custom || Object.assign(JSON.parse(JSON.stringify(o)), { method: 'custom' }); fitCustom(); }
    Sound.play('ui');
  }
  /** Left or right on the selected row. */
  function applyDir(d) {
    const rows = crRows(), r = rows[cr.row], o = cr.origin, custom = o.method === 'custom';
    const cyc = (k, n) => { cr[k] = (cr[k] + d + n) % n; Sound.play('ui'); };
    {
      if (r === 'page') goPage((cr.page + d + PAGES.length) % PAGES.length);
      else if (r === 'mode') { cr.mode = 1 - cr.mode; cr.row = 0; cr.page = 0; if (cr.mode === 1 && cr.lvl === 1) cr.lvl = 20; else if (cr.mode === 0 && cr.lvl === 20) cr.lvl = 1; Sound.play('ui'); }
      else if (r === 'canon') cyc('canon', ROSTER.length);
      else if (r === 'method') switchMethod();
      else if (r === 'path') cyc('path', 3);
      else if (r === 'lvl') { const cap = tune.levelCap, step = down.has('ShiftLeft') || down.has('ShiftRight') ? 5 : 1; cr.lvl = cr.lvl + d * step > cap ? (cr.lvl === cap ? 1 : cap) : cr.lvl + d * step < 1 ? (cr.lvl === 1 ? cap : 1) : cr.lvl + d * step; Sound.play('ui'); }
      else if (r === 'kit') cyc('kit', KIT_IDS.length);
      else if ({ hs: HAIR_STYLES, hc: HAIR_COLORS, sk: SKIN_TONES, ey: EYE_COLORS, face: FACES, scar: SCARS, hgt: HEIGHTS, bld: BUILDS, of: CREATOR_OUTFITS, shoe: SHOES, ac: ACCESSORIES }[r]) cyc(r, { hs: HAIR_STYLES, hc: HAIR_COLORS, sk: SKIN_TONES, ey: EYE_COLORS, face: FACES, scar: SCARS, hgt: HEIGHTS, bld: BUILDS, of: CREATOR_OUTFITS, shoe: SHOES, ac: ACCESSORIES }[r].length);
      else if (r === 'style') cyc('style', 3);
      else if (!custom && ['clan', 'trait', 'tech', 'talent'].includes(r) || !custom && r.startsWith('s_')) { api.toast('Randomized origin: reroll it, or switch the method to CUSTOM to choose.'); Sound.play('uiBack'); }
      else if (r === 'clan') { const ids = Lore.CLAN_IDS; o.clan = ids[(ids.indexOf(o.clan) + d + ids.length) % ids.length]; fitCustom(); Sound.play('ui'); }
      else if (r === 'trait') { const ts = Lore.traitsFor(o.clan), was = o.trait; o.trait = ts[(ts.indexOf(o.trait) + d + ts.length) % ts.length]; if (was === 'zeroce' && o.trait !== 'zeroce') o.stats.reserves = 1; fitCustom(); Sound.play('ui'); }
      else if (r === 'tech') { if (Lore.BODY_TRAITS.includes(o.trait)) { api.toast(Lore.TRAITS[o.trait].name + ': your body is your technique.'); Sound.play('uiBack'); } else { const ts = Lore.techIds(); o.tech = ts[(ts.indexOf(o.tech) + d + ts.length) % ts.length]; Sound.play('ui'); } }
      else if (r === 'talent') { o.talent = clamp(o.talent + d, 0, Lore.TALENTS.length - 1); fitCustom(); Sound.play('ui'); }
      else if (r.startsWith('s_')) {
        const k = r.slice(2), cap = Lore.TALENTS[o.talent].cap, v = o.stats[k] + d, lo = k === 'reserves' ? 0 : 1;
        if (v < lo || v > cap) { api.toast(v < lo ? 'Every stat but reserves is at least 1. Reserves can go to 0.' : 'Your talent caps stats at ' + cap + '.'); Sound.play('uiBack'); }
        else if (d > 0 && spent() >= budget()) { api.toast('No points left. Lower another stat first.'); Sound.play('uiBack'); }
        else {
          o.stats[k] = v; Sound.play('ui');
          if (k === 'reserves' && v === 0) { o.trait = 'zeroce'; fitCustom(); api.toast('Zero cursed energy: your body becomes the weapon.'); }
          else if (k === 'reserves' && o.trait === 'zeroce') { o.trait = 'none'; fitCustom(); }
        }
      }
    }
  }
  /** Enter, J or a tap on the selected row. */
  function enterRow() {
    const rows = crRows(), r = rows[cr.row];
    {
      if (r === 'name') { cr.editing = true; cr.name = ''; return null; }
      if (r === 'start') return crFinish();
      if (r === 'back') { goPage(cr.page - 1); return null; }
      if (r === 'reroll') { rerollPage(); return null; }
      if (r === 'looks') { randomLookInto(cr); Sound.play('learn'); return null; }
      if (r === 'randomall') { // twice, so a stray press cannot throw away a build
        if (cr.confirmAll <= 0) { cr.confirmAll = 2.5; api.toast('Press again to randomize everything'); Sound.play('ui'); return null; }
        cr.confirmAll = 0; randomLookInto(cr); cr.style = Math.floor(rng() * 3); cr.origin = Lore.rollOrigin(); cr.keep = {}; cr.name = pick(FIRST) + ' ' + pick(LAST); Sound.play('learn'); Render.flash('#b88aff', 0.15); return null;
      }
      if (r === 'mode' || r === 'canon' || r === 'path' || r === 'lvl' || r === 'kit') return null;
      if (cr.page < PAGES.length - 1) goPage(cr.page + 1); // Enter on any other row moves on
    }
    return null;
  }
  const goPage = p => { cr.page = clamp(p, 0, PAGES.length - 1); cr.row = 0; Sound.play('ui'); };
  const stars = n => '*'.repeat(n) + '-'.repeat(5 - n);
  function crValue(r) {
    const o = cr.origin, T = Lore.TALENTS[o.talent];
    if (r === 'page') return PAGES[cr.page];
    if (r === 'mode') return cr.mode ? 'PRESET SORCERER' : 'CREATE YOUR OWN SORCERER';
    if (r === 'lvl') return 'LV ' + cr.lvl + (cr.lvl === tune.levelCap ? ' (MAX)' : '');
    if (r === 'kit') return KIT_NAMES[cr.kit];
    if (r === 'canon') return ROSTER[cr.canon].name;
    if (r === 'path') { const P = Lore.PATHS[Lore.PATH_IDS[cr.path]]; return P.tag + ': ' + P.name.toUpperCase(); }
    if (r === 'name') return cr.name + (cr.editing && Math.floor(cr.t * 3) % 2 ? '_' : '');
    if (r === 'hs') return HAIR_STYLES[cr.hs];
    if (r === 'face') return FACES[cr.face];
    if (r === 'scar') return SCARS[cr.scar];
    if (r === 'hgt') return HEIGHTS[cr.hgt].name;
    if (r === 'bld') return BUILDS[cr.bld].name;
    if (r === 'of') return OUTFITS[CREATOR_OUTFITS[cr.of]].name;
    if (r === 'shoe') return SHOES[cr.shoe].name;
    if (r === 'ac') return ACCESSORIES[cr.ac];
    if (r === 'method') return o.method === 'random' ? 'RANDOMIZED' : 'CUSTOM';
    if (r === 'clan') return Lore.CLANS[o.clan].name;
    if (r === 'trait') return Lore.TRAITS[o.trait].name;
    if (r === 'tech') return Tech.TECHS[o.tech].name + (o.trait === 'ironvow' ? ' (IRON VOW)' : '');
    if (r === 'style') return STYLES[STYLE_IDS[cr.style]].name;
    if (r === 'talent') return (o.talent + 1) + '. ' + T.name;
    if (r.startsWith('s_')) return String(o.stats[r.slice(2)]);
    return { looks: 'RANDOMIZE LOOK', next: 'NEXT: ' + (PAGES[cr.page + 1] || ''), back: 'BACK', reroll: 'REROLL (R)', randomall: 'RANDOMIZE EVERYTHING', start: 'CREATE SORCERER' }[r] || '';
  }
  const LABEL = { page: 'PAGE', mode: 'MODE', canon: 'CHARACTER', path: 'PATH', lvl: 'STARTING LEVEL', kit: 'START WITH', name: 'NAME', hs: 'HAIR STYLE', hc: 'HAIR COLOUR', sk: 'SKIN TONE', ey: 'EYE COLOUR', face: 'FACE', scar: 'SCAR', hgt: 'HEIGHT', bld: 'BUILD', of: 'CLOTHING',
    shoe: 'SHOES', ac: 'ACCESSORY', looks: '', next: '', back: '', reroll: '', randomall: '', start: '', method: 'ORIGIN METHOD', clan: 'CLAN', trait: 'PHYSICAL TRAIT', tech: 'INNATE TECHNIQUE', style: 'FIGHTING STYLE', talent: 'NATURAL TALENT' };
  /** The right-hand panel: what the selected choice means. */
  function crInfo(c, r, x, y, w) {
    const o = cr.origin, lines = [], put = (t, col = ink, s = 2) => lines.push([t, col, s]);
    const para = (t, col = dim) => wrap(t, Math.floor(w / 12)).forEach(l => put(l, col));
    if (r === 'path') { const P = Lore.PATHS[Lore.PATH_IDS[cr.path]]; put(P.tag + ': ' + P.name.toUpperCase(), P.col, 3); put('"' + P.motto + '"', '#c8b8e8'); para(P.desc, ink); put(''); para('GOOD, NEUTRAL OR EVIL. Your path decides who hunts you, who trusts you and what you are paid.'); }
    else if (r === 'lvl' || r === 'kit') { // iteration 11
      const L = cr.lvl, sp = Prog.spAt(L), ce = tune.ceStart + (L - 1) * tune.cePerLevel, hp = tune.hpStart + (L - 1) * tune.hpPerLevel;
      const tid = cr.mode === 1 ? ROSTER[cr.canon].tech : cr.origin.tech, T = Tech.TECHS[tid], zero = cr.mode === 0 && cr.origin.trait === 'zeroce';
      put('START AT LEVEL ' + L, gold, 3);
      put('BASE HP ' + hp + '   BASE CE ' + (zero ? 0 : ce), ink); put(sp + ' SKILL POINTS TO SPEND', ink);
      put('');
      put(KIT_NAMES[cr.kit], '#a8e8a0', 2);
      para(['You start with your first technique and the launcher, and learn the rest by spending skill points. Grade-locked skills still wait for promotions.',
        'Techniques 1 to 3, your ultimate (MAXIMUM OUTPUT, slot 4), DOMAIN UNFURLING (R) and the guard are learned from the start. Skill points stay yours to spend.',
        'Every skill in the tree is learned from the start, both domain upgrades included.'][cr.kit], ink);
      if (cr.mode === 1) para('Presets always arrive with most skills and Grade 1.');
      if (cr.kit && T && !T.domain) para(T.name + ' has no domain: the R slot stays locked.', '#ff8a9a');
      else if (cr.kit && !zero && ce < tune.domainCost) para('The domain costs ' + tune.domainCost + ' CE and your base CE is ' + ce + ': level up or learn CE skills to afford it.', '#ffd27a');
      if (zero) para('Zero cursed energy: no techniques, no domain. Your body is the weapon.', '#ffd27a');
    }
    else if (cr.mode === 1) { const ch = ROSTER[cr.canon]; put(ch.name, gold, 3); put(ch.title, dim); put(STYLES[ch.style].name + ', ' + Tech.TECHS[ch.tech].name); para('A preset from the first build, starting at level 20 with most skills. Its origin is set: no clan, Exceptional talent.'); }
    else if (cr.page === 0) {
      put('YOUR SORCERER', gold, 3);
      para('Every choice here changes the figure you play, in the world and in every cutscene.');
      put(''); put(HEIGHTS[cr.hgt].name + ' / ' + BUILDS[cr.bld].name, ink); put(OUTFITS[CREATOR_OUTFITS[cr.of]].name + ', ' + SHOES[cr.shoe].name.toLowerCase(), ink);
      put('Face ' + FACES[cr.face] + (SCARS[cr.scar] !== 'none' ? ', scar: ' + SCARS[cr.scar] : ''), ink);
      if (r === 'name') para(cr.editing ? 'Type a name, Enter when done. On a phone, tap ABC first.' : 'Enter to type a name.', ink);
      if (r === 'mode') para('Create your own sorcerer with a random or custom origin, or pick one of the preset characters.', ink);
    } else if (cr.page === 1) {
      const C = Lore.CLANS[o.clan];
      put(C.name.toUpperCase(), C.col, 3); put(C.house, dim); put('RARITY: ' + C.rarity.toUpperCase(), Lore.RARITY_COL[C.rarity]); put('REPUTATION: ' + (C.rep > 0 ? '+' : '') + C.rep, C.rep < 0 ? '#ff8a9a' : '#a8e8a0');
      para(C.desc); put('"' + C.motto + '"', '#c8b8e8');
      if (C.pool.length) put('CLAN TECHNIQUES (' + Math.round(C.inherit * 100) + '% INHERIT): ' + C.pool.map(k => Tech.TECHS[k].name).join(', '), ink, 1);
      else put('NO INHERITED TECHNIQUE: ANY TECHNIQUE BY RARITY', ink, 1);
      const tr = Object.keys(C.traits); if (tr.length) put('TRAITS: ' + tr.map(k => Lore.TRAITS[k].name + ' ' + (C.traits[k] * 100).toFixed(C.traits[k] < 0.01 ? 1 : 0) + '%').join(', '), ink, 1);
      const b = Object.keys(C.bonus); if (b.length) put('STARTING BONUS: ' + b.map(k => '+' + C.bonus[k] + ' ' + Lore.STATS.find(s => s.id === k).name).join(', '), '#a8e8a0', 1);
      const rel = Object.keys(C.rel); if (rel.length) put('ALLIES: ' + (rel.filter(k => C.rel[k] > 0).map(k => Lore.CLANS[k].name).join(', ') || 'none') + '   RIVALS: ' + (rel.filter(k => C.rel[k] < 0).map(k => Lore.CLANS[k].name).join(', ') || 'none'), ink, 1);
      put(''); put('TRAIT: ' + Lore.TRAITS[o.trait].name, gold); para(Lore.TRAITS[o.trait].desc);
    } else if (cr.page === 2) {
      const T = Tech.TECHS[o.tech], I = Lore.TECH_INFO[o.tech] || { rarity: 'Common', diff: 2, spec: '' };
      put(T.name.toUpperCase(), T.col, 3); put(I.rarity.toUpperCase() + '   DIFFICULTY ' + stars(I.diff), Lore.RARITY_COL[I.rarity]); put(I.spec.toUpperCase(), ink);
      T.abilities.forEach((ab, i) => put((i + 1) + ' ' + ab.name + (ab.ult ? ' (MAXIMUM)' : ''), ink, 1));
      put('DOMAIN: ' + (T.domain ? Domains.DEFS[T.domain].name : 'none'), '#c8b8e8', 1);
      const users = Lore.usersOf(o.tech); put('KNOWN USERS: ' + (users.join(', ') || 'none known'), dim, 1);
      const clans = Lore.CLAN_IDS.filter(k => Lore.CLANS[k].pool.includes(o.tech)); put(clans.length ? 'INHERITED BY: ' + clans.map(k => Lore.CLANS[k].name).join(', ') : 'NOT A CLAN TECHNIQUE', dim, 1);
      if (Lore.CLANS[o.clan].pool.includes(o.tech)) put('YOUR CLAN\'S OWN TECHNIQUE', gold, 1);
      put(''); para(T.abilities[0].desc); put('STYLE: ' + STYLES[STYLE_IDS[cr.style]].name, gold); para(STYLES[STYLE_IDS[cr.style]].desc);
    } else if (cr.page === 3) {
      put('TALENT', gold, 3);
      Lore.TALENTS.forEach((T, i) => put((i === o.talent ? '> ' : '  ') + (i + 1) + '. ' + T.name.toUpperCase() + (i === o.talent ? ' <' : ''), i === o.talent ? gold : dim, 1));
      const T = Lore.TALENTS[o.talent]; put('');
      para(T.desc, ink);
      put('LEARNING SPEED: ' + Math.round(T.xp * 100) + '% XP', ink, 1); put('TECHNIQUE MASTERY: x' + T.mastery, ink, 1);
      put('STAT POINTS: 1 A LEVEL' + (T.every ? ', +1 EVERY ' + T.every + ' LEVELS' : ''), ink, 1); put('POTENTIAL: STATS UP TO ' + T.cap, ink, 1);
      if (T.early) put('ADVANCED SKILLS OPEN ' + T.early + ' LEVELS EARLY', '#a8e8a0', 1);
      para('Talent speeds growth. It does not win fights for you.', dim);
    } else if (cr.page === 4) {
      put('CURSED ENERGY', gold, 3);
      if (o.method === 'custom') put('POINTS LEFT: ' + (budget() - spent()) + '   CAP: ' + Lore.TALENTS[o.talent].cap, budget() - spent() > 0 ? gold : dim);
      else put('RANDOMIZED. CAP: ' + Lore.TALENTS[o.talent].cap, dim);
      const st = r && r.startsWith('s_') ? Lore.STATS.find(s => 's_' + s.id === r) : null;
      if (o.trait === 'zeroce') { put('ZERO ENERGY', gold); para(Lore.TRAITS.zeroce.desc, ink); }
      else if (st) { put(st.name.toUpperCase(), ink); para(st.desc + (st.id === 'reserves' && o.method === 'custom' ? ' Lower it to 0 for a body with no cursed energy at all.' : '')); }
      else para('Each stat runs 1 to 10; 4 is an ordinary sorcerer. Huge reserves do not mean good control. Raise them later with stat points and mentors.');
    } else {
      put(cr.name.toUpperCase(), gold, 3);
      const C = Lore.CLANS[o.clan], T = Tech.TECHS[o.tech];
      const PA = Lore.PATHS[Lore.PATH_IDS[cr.path]];
      put('PATH: ' + PA.tag + ' (' + PA.name + ')', PA.col);
      put(C.name + ' (' + C.rarity + ')', C.col); put('TRAIT: ' + Lore.TRAITS[o.trait].name, o.trait === 'none' ? ink : gold); put('TECHNIQUE: ' + T.name, T.col); put('TALENT: ' + Lore.TALENTS[o.talent].name, ink); put('STYLE: ' + STYLES[STYLE_IDS[cr.style]].name, ink);
      put(Lore.STATS.map(s => s.short + ' ' + o.stats[s.id]).slice(0, 5).join('  '), dim, 1); put(Lore.STATS.map(s => s.short + ' ' + o.stats[s.id]).slice(5).join('  '), dim, 1);
      put('ORIGIN: ' + (o.method === 'random' ? 'RANDOMIZED' : 'CUSTOM'), dim, 1);
      para('Choose CREATE SORCERER to begin, or go back and change anything.', ink);
    }
    let yy = y;
    for (const [t, col, s] of lines) { ptext(c, t, x, yy, s, col); yy += s === 3 ? 30 : s === 2 ? 22 : 16; }
  }
  const touchUI = () => !!window.TouchPad;
  const TAP_L = 290, TAP_R = 640, TAP_W = 40, ROW_Y0 = 86, ROW_H = 35;
  let crBtns = []; // the big BACK and NEXT buttons on touch screens, as drawn
  /** A tap on the creator, in logical pixels: a page tab, a row, or a row's < > buttons. */
  api.creatorTap = function (x, y) {
    if (!cr || cr.editing) return;
    for (const [bx, by, bw, bh, d] of crBtns) if (x >= bx && x <= bx + bw && y >= by && y <= by + bh) { tapAct = { nav: d }; return; }
    if (cr.mode === 0 && y >= 48 && y <= 76) { let tx = 40; PAGE_SHORT.forEach((t, i) => { const tw = textWidth(t, 1) + 16; if (x >= tx && x < tx + tw) tapAct = { page: i }; tx += tw + 4; }); return; }
    const rows = crRows(), i = Math.floor((y - ROW_Y0 + 8) / ROW_H);
    if (i < 0 || i >= rows.length || x > 700) return;
    const r = rows[i], action = !LABEL[r] && r !== 'page' && !r.startsWith('s_');
    if (x >= TAP_L - 6 && x < TAP_L + TAP_W + 6 && !action) tapAct = { row: i, d: -1 };
    else if (x >= TAP_R - 6 && x < TAP_R + TAP_W + 6 && !action) tapAct = { row: i, d: 1 };
    else if (action) tapAct = { row: i, enter: true };
    else if (r === 'name') { tapAct = { row: i, enter: true }; if (window.TouchPad && TouchPad.keyboard) TouchPad.keyboard(); }
    else if (x > TAP_L + TAP_W + 6 && x < TAP_R - 6) tapAct = { row: i, d: r === 'lvl' ? 10 : 1 }; // iteration 8: tapping the value itself steps it on (iteration 11: the level jumps by 10)
    else tapAct = { row: i };
  };
  api.creatorDraw = function (c) {
    drawBackdrop(c);
    ptext(c, 'CREATE YOUR SORCERER', 40, 18, 3, ink);
    if (cr.mode === 0) { let tx = 40; PAGE_SHORT.forEach((t, i) => { const tw = textWidth(t, 1) + 16; c.fillStyle = i === cr.page ? '#8a7ac8' : 'rgba(40,32,64,0.8)'; c.fillRect(tx, 52, tw, 20); ptext(c, t, tx + 8, 58, 1, i === cr.page ? '#120e1c' : dim, 'left', null); tx += tw + 4; }); }
    const rows = crRows(), x = 40, y0 = ROW_Y0, rh = ROW_H, o = cr.origin;
    rows.forEach((r, i) => {
      const yy = y0 + i * rh, sel = i === cr.row, action = !LABEL[r] && r !== 'page' && !r.startsWith('s_');
      if (sel) { c.fillStyle = 'rgba(138,122,200,0.3)'; c.fillRect(x - 8, yy - 7, 650, 31); }
      const locked = o.method === 'random' && (['clan', 'trait', 'tech', 'talent'].includes(r) || r.startsWith('s_')) && cr.mode === 0;
      if (action) { ptext(c, '> ' + crValue(r), x, yy, 2, sel ? gold : r === 'start' ? '#a8e8a0' : '#c8b8e8'); return; }
      ptext(c, r.startsWith('s_') ? Lore.STATS.find(s => 's_' + s.id === r).name.toUpperCase() : LABEL[r], x, yy, 2, sel ? gold : dim);
      if (touchUI() && !locked && r !== 'name') { for (const [bx, t] of [[TAP_L, '<'], [TAP_R, '>']]) { c.fillStyle = sel ? 'rgba(138,122,200,0.9)' : 'rgba(60,50,96,0.75)'; c.fillRect(bx, yy - 6, TAP_W, 29); ptext(c, t, bx + TAP_W / 2, yy, 2, sel ? '#120e1c' : ink, 'center', null); } }
      if (r === 'hc' || r === 'sk' || r === 'ey') { const col = r === 'hc' ? HAIR_COLORS[cr.hc] : r === 'sk' ? SKIN_TONES[cr.sk] : EYE_COLORS[cr.ey]; c.fillStyle = '#000'; c.fillRect(x + 298, yy - 4, 48, 24); c.fillStyle = col; c.fillRect(x + 300, yy - 2, 44, 20); if (sel && !touchUI()) ptext(c, '<        >', x + 274, yy, 2, ink); return; }
      if (r.startsWith('s_')) { const v = o.stats[r.slice(2)], cap = Lore.TALENTS[o.talent].cap; for (let k = 0; k < 10; k++) { c.fillStyle = k < v ? (k >= 6 ? gold : '#8ad0ff') : k < cap ? '#3a3450' : '#1a1424'; c.fillRect(x + 300 + k * 22, yy, 18, 14); } ptext(c, String(v), x + 530, yy, 2, ink); if (sel && !locked && !touchUI()) ptext(c, '<', x + 280, yy, 2, ink); return; }
      const v = crValue(r), arrows = sel && !locked && !['name'].includes(r) && !touchUI();
      const col = r === 'clan' ? Lore.CLANS[o.clan].col : r === 'tech' ? Tech.TECHS[o.tech].col : r === 'talent' ? (o.talent >= 7 ? gold : o.talent >= 4 ? '#8ad0ff' : ink) : locked ? '#c8c4d8' : ink;
      ptext(c, (arrows ? '< ' : '') + v + (arrows ? ' >' : '') + (locked && sel ? '  (LOCKED: REROLL OR CUSTOM)' : ''), x + 300, yy, 2, col);
    });
    // the preview and the info panel
    const pw = clamp(540 + (W - 1280), 540, 760), px = W - pw - 20, py = 18; // a wider screen gives the info panel the room
    panel(c, px, py, pw, H - 64, 'rgba(14,10,26,0.86)', '#5a4f86', 3);
    const look = crLook(), poses = ['fight', 'jab', 'cross', 'hay', 'kick', 'sign', 'victory'];
    const pose = POSES[poses[Math.floor(cr.t / 0.9) % poses.length]];
    const [pc, pg] = makeCanvas(80, 80);
    const style = cr.mode === 1 ? ROSTER[cr.canon].style : STYLE_IDS[cr.style], hgt = cr.mode === 1 ? (ROSTER[cr.canon].traits.height || 1) : look.height;
    Render.drawFigure(pg, look, pose, 40, 74, Math.floor(cr.t / 2.7) % 2 ? -1 : 1, hgt, { weapon: (cr.mode === 1 && ROSTER[cr.canon].weapon) || STYLES[style].weapon });
    const [oc, og] = makeCanvas(80, 80); og.drawImage(pc, 0, 0); og.globalCompositeOperation = 'source-in'; og.fillStyle = '#0c0a12'; og.fillRect(0, 0, 80, 80);
    const tch = touchUI(), fsz = tch ? 220 : 300; // phones: a smaller figure leaves room for the text and the big buttons
    c.fillStyle = '#2a2440'; c.beginPath(); c.ellipse(px + pw / 2, py + fsz - 12, 90 * fsz / 300, 20, 0, 0, TAU); c.fill();
    c.imageSmoothingEnabled = false;
    const sz = fsz, ix = px + pw / 2 - sz / 2, iy = py + 4;
    for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) c.drawImage(oc, ix + ox * 4, iy + oy * 4, sz, sz);
    c.drawImage(pc, ix, iy, sz, sz);
    const infoBottom = tch ? py + H - 64 - 52 - 24 : H;
    c.save(); c.beginPath(); c.rect(px, py + fsz, pw, infoBottom - py - fsz); c.clip();
    crInfo(c, rows[cr.row], px + 20, py + fsz + 16, pw - 40);
    c.restore();
    // iteration 8: big BACK and NEXT buttons, always in the same place, so moving on is one tap on a phone
    crBtns = [];
    if (touchUI()) {
      const bh = 52, by = py + H - 64 - bh - 14, last = cr.mode === 1 || cr.page >= PAGES.length - 1;
      const nt = last ? 'CREATE SORCERER  >' : 'NEXT: ' + PAGES[cr.page + 1] + '  >', nw = Math.min(pw - 40 - (cr.page > 0 && cr.mode === 0 ? 170 : 0), textWidth(nt, 2) + 40), nx = px + pw - 20 - nw;
      c.fillStyle = last ? '#3a8a4a' : '#6a5aa8'; c.fillRect(nx, by, nw, bh); c.fillStyle = 'rgba(255,255,255,0.15)'; c.fillRect(nx, by, nw, 4);
      ptext(c, nt, nx + nw / 2, by + 18, 2, ink, 'center'); crBtns.push([nx - 6, by - 6, nw + 12, bh + 12, 1]);
      if (cr.page > 0 && cr.mode === 0) { const bx = px + 20; c.fillStyle = 'rgba(60,50,96,0.95)'; c.fillRect(bx, by, 150, bh); ptext(c, '<  BACK', bx + 75, by + 18, 2, ink, 'center'); crBtns.push([bx - 6, by - 6, 162, bh + 12, -1]); }
    }
    ptext(c, touchUI() ? 'TAP A VALUE OR < > TO CHANGE IT    TAP A TAB FOR ITS PAGE    NEXT MOVES ON' : cr.mode ? 'W S  ROW    A D  CHANGE    ENTER  START' : 'W S  ROW    A D  CHANGE    Q E  PAGE    R  REROLL    ENTER  NEXT', 40, H - 30, 1, dim);
  };
  function drawBackdrop(c) {
    for (let y = 0; y < H; y += 8) { c.fillStyle = mix('#0a0814', '#2a1030', y / H); c.fillRect(0, y, W, 8); }
    const t = G.time;
    for (let i = 0; i < 60; i++) { const x = (hash2(i, 1, 5) * W + t * 10 * (1 + i % 3)) % W, y = hash2(i, 2, 5) * H; c.fillStyle = i % 4 ? '#3a1a4a' : '#7a2a8a'; c.fillRect(x, H - ((t * 20 * (1 + hash2(i, 3, 5)) + y) % H), 3, 3); }
  }
  api.drawBackdrop = drawBackdrop;
  /** Title screen: the city skyline in the game's pixel style, the name, the controls. */
  api.titleDraw = function (c, hasSave, sel) {
    drawBackdrop(c);
    // skyline
    const [sk, sg] = makeCanvas(427, 240);
    sg.fillStyle = '#c0213a'; sg.beginPath(); sg.arc(300, 80, 34, 0, TAU); sg.fill();
    for (let i = 0; i < 26; i++) { const bw = 10 + hash2(i, 1, 9) * 22, bh = 30 + hash2(i, 2, 9) * 90, bx = i * 17 - 10; sg.fillStyle = '#120a1a'; sg.fillRect(bx, 240 - bh, bw, bh); for (let wy = 240 - bh + 4; wy < 236; wy += 6) for (let wx = bx + 2; wx < bx + bw - 2; wx += 4) if (hash2(wx, wy, 3) > 0.8) { sg.fillStyle = '#e8b84a'; sg.fillRect(wx, wy, 1, 2); } }
    sg.fillStyle = '#0a0610'; sg.fillRect(0, 222, 427, 18);
    // a sorcerer on a rooftop edge
    Render.drawFigure(sg, ROSTER[0], POSES.fight, 120, 222, 1, 1, {});
    Render.CURSE_DRAW.grinner(sg, { animT: G.time, look: null }, 330, 224, -1, G.time);
    c.imageSmoothingEnabled = false; c.drawImage(sk, 0, 0, W + 1, H);
    c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(0, 0, W, H);
    ptext(c, 'CURSED GRADE', W / 2, 120, 10, '#f4f0e0', 'center');
    ptext(c, 'A SORCERER ACTION RPG', W / 2, 210, 3, '#ff5a7a', 'center');
    const opts = hasSave ? ['CONTINUE', 'NEW GAME'] : ['NEW GAME'];
    opts.forEach((o, i) => ptext(c, (i === sel ? '> ' : '  ') + o + (i === sel ? ' <' : '  '), W / 2, 300 + i * 40, 3, i === sel ? gold : ink, 'center'));
    const cs = Prog.cloudState(); // where your progress is kept
    ptext(c, cs === 'ready' || cs === 'saving' ? 'PROGRESS SAVES TO THIS DEVICE AND YOUR CLAUDE ACCOUNT' : cs === 'connecting' ? 'CHECKING YOUR ACCOUNT FOR A SAVE...' : 'PROGRESS SAVES ON THIS DEVICE', W / 2, 300 + opts.length * 40 + 4, 1, dim, 'center');
    const cl = CONTROLS_FULL;
    const px = Math.round(W / 2 - 340);
    panel(c, px, 400, 680, 290, 'rgba(10,8,18,0.82)', '#5a4f86');
    if (window.TouchPad) { ptext(c, 'TAP NEW GAME OR CONTINUE TO START', W / 2, 440, 2, ink, 'center'); ptext(c, 'PLAY WITH THE ON-SCREEN BUTTONS. EDIT THEM IN SETTINGS.', W / 2, 480, 1, dim, 'center'); }
    else cl.forEach((l, i) => ptext(c, l, i < 9 ? px + 20 : px + 350, 414 + (i % 9) * 28, 1, ink));
  };
  return api;
})();
