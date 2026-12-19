// PROTOTYPE - NOT FOR PRODUCTION
// Question: does moving and fighting as a sorcerer feel fluid and powerful enough that you want to keep going from Grade 4 toward Special Grade?
// Date: 2026-12-19
// ui.js — everything drawn over the world at full resolution in the pixel font: the compact HUD
// (bars, hotbar with cooldowns, level and rank, quest tracker, iso minimap, combo counter, boss
// bar, damage numbers, the Black Flash cue), toasts and tips, dialogue, the TAB menu (status,
// skills, technique, items, quests, map, settings), shops, the title and the sorcerer creator.
'use strict';

const UI = (() => {
  const api = {};
  const toasts = []; let tipBox = null, dlg = null, shop = null, menu = null;
  const ink = '#f4f0e0', dim = '#9a94b0', gold = '#ffd84f', panelFill = 'rgba(12,10,22,0.88)';
  api.toast = function (msg) { if (toasts.length && toasts[toasts.length - 1].msg === msg) { toasts[toasts.length - 1].t = 0; return; } toasts.push({ msg, t: 0 }); if (toasts.length > 4) toasts.shift(); };
  api.tip = function (msg, t = 7) { tipBox = { msg, t: 0, dur: t }; };
  api.dialog = function (name, lines, after, actor) { dlg = { name, lines, i: 0, ch: 0, after, actor }; Sound.play('ui'); };
  api.openShop = function (kind) { shop = { kind, i: 0 }; Sound.play('ui'); };
  api.openMenu = function (tab = 0) { menu = { tab, i: 0, col: 0 }; Sound.play('ui'); };
  api.blocking = () => !!(dlg || shop || menu);
  api.isMenu = () => !!menu;
  const S = (x, y, z) => { const [sx, sy] = Render.proj(x, y, z); const k = 3 * Render.cam.zoom; return [(sx - LW / 2) * k + W / 2, (sy - LH / 2) * k + H / 2]; };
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
      if (ok() || pressed('KeyE')) {
        if (dlg.ch < line.length) dlg.ch = line.length;
        else { dlg.i++; dlg.ch = 0; if (dlg.i >= dlg.lines.length) { const f = dlg.after; dlg = null; if (f) f(); } }
      }
      return true;
    }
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
    if (p.bfZone > 0) { ptext(c, 'BLACK FLASH ZONE', 24, 140, 2, '#ff3a4a'); bar(c, 24, 158, 200, 4, p.bfZone / tune.bfZoneTime, '#ff3a4a'); }
    if (p.burnout > 0) ptext(c, 'BURNOUT ' + Math.ceil(p.burnout) + 'S', 24, p.bfZone > 0 ? 168 : 140, 2, '#9a9ab0');
    hotbar(c, p);
    questTracker(c);
    minimap(c);
    combo(c);
    bossBar(c);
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
  }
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
    const rank = G.comboN >= 30 ? 'SPECIAL GRADE' : G.comboN >= 20 ? 'GRADE 1' : G.comboN >= 12 ? 'GRADE 2' : G.comboN >= 6 ? 'GRADE 3' : 'GRADE 4';
    ptext(c, rank, x, y + s * 7 + 36, 1, dim, 'right');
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
  // over-the-world marks: enemy health bars, lock-on brackets, the Black Flash cue, numbers
  function drawWorldMarks(c) {
    const p = G.player;
    for (const a of G.actors) {
      if (!a.alive || a === p || a.kind === 'npc') continue;
      if (a.kind === 'enemy' && !a.boss && !a.dummy && (a.hp < a.maxHp || a === p.lockTarget)) {
        const [x, y] = S(a.x, a.y, a.z + (a.scale > 1.5 ? 3.4 : 1.9) + (a.fly ? 0.8 : 0)), w = 54;
        bar(c, x - w / 2, y, w, 5, a.hp / a.maxHp, a.marked ? '#ffd84f' : '#e04a5a');
        ptext(c, 'L' + a.level, x - w / 2 - 4, y - 1, 1, a.level > Prog.save.level + 3 ? '#ff6a6a' : dim, 'right');
      }
      if (a.kind === 'ally' && a.life !== undefined) { const [x, y] = S(a.x, a.y, a.z + 1.6); bar(c, x - 16, y, 32, 3, a.life / 12, '#8ad0ff'); }
    }
    const t = p.lockTarget;
    if (t && t.alive) { const [x, y] = S(t.x, t.y, t.z + 0.8); const r = 26 + Math.sin(G.time * 8) * 3; c.fillStyle = '#ff5a6a'; for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { c.fillRect(x + sx * r - (sx < 0 ? 0 : 8), y + sy * r * 0.8 - (sy < 0 ? 0 : 3), 8, 3); c.fillRect(x + sx * r - (sx < 0 ? 0 : 3), y + sy * r * 0.8 - (sy < 0 ? 0 : 8), 3, 8); } }
    // the Black Flash cue: a ring that closes on the strike and flashes red in the window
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
  function drawDialog(c) {
    const x = 160, y = H - 200, w = W - 320, h = 150;
    panel(c, x, y, w, h, 'rgba(10,8,18,0.95)', '#8a7ac8', 3);
    if (dlg.actor && dlg.actor.draw === 'human') Domains.drawPortrait(c, dlg.actor, x + 12, y + 14, 3);
    ptext(c, dlg.name, x + 140, y + 14, 3, gold);
    const line = dlg.lines[dlg.i].slice(0, Math.floor(dlg.ch));
    wrap(line, 48).forEach((l, i) => ptext(c, l, x + 140, y + 52 + i * 24, 2, ink));
    ptext(c, (dlg.i + 1) + '/' + dlg.lines.length + '  E OR ENTER', x + w - 14, y + h - 24, 1, dim, 'right');
  }
  // ---- shop ---------------------------------------------------------------------------------
  function shopUpdate() {
    const list = SHOP_STOCK[shop.kind];
    if (up()) { shop.i = (shop.i + list.length - 1) % list.length; Sound.play('ui'); }
    if (dn()) { shop.i = (shop.i + 1) % list.length; Sound.play('ui'); }
    if (back() || pressed('KeyE')) { shop = null; Sound.play('uiBack'); return; }
    if (ok()) {
      const id = list[shop.i], it = ITEMS[id], s = Prog.save;
      if (it.slot !== 'consumable' && s.owned[id]) { Prog.equip(id); return; }
      if (s.yen < it.price) { api.toast('Not enough yen'); Sound.play('uiBack'); return; }
      s.yen -= it.price; Prog.addItem(id); Sound.play('coin'); api.toast('Bought ' + it.name + (it.slot !== 'consumable' ? ' (equipped)' : ''));
      if (it.slot !== 'consumable') Prog.equip(id);
    }
  }
  function drawShop(c) {
    const list = SHOP_STOCK[shop.kind], s = Prog.save, x = 260, y = 110, w = 760, h = 70 + list.length * 46 + 70;
    panel(c, x, y, w, h, 'rgba(10,8,18,0.96)', '#e8b84a', 3);
    ptext(c, { konbini: 'KONBINI', armory: 'CURSED TOOLS', blackmarket: 'BACK ROOM' }[shop.kind], x + 20, y + 18, 3, gold);
    ptext(c, '$' + s.yen.toLocaleString('en-US'), x + w - 20, y + 20, 2, '#a8e8a0', 'right');
    list.forEach((id, i) => {
      const it = ITEMS[id], yy = y + 64 + i * 46, sel = i === shop.i;
      if (sel) { c.fillStyle = 'rgba(232,184,74,0.15)'; c.fillRect(x + 10, yy - 6, w - 20, 42); }
      const owned = it.slot !== 'consumable' && s.owned[id], eq = Object.values(s.equip).includes(id);
      ptext(c, it.name, x + 30, yy, 2, sel ? gold : ink);
      ptext(c, it.desc, x + 30, yy + 18, 1, dim);
      ptext(c, eq ? 'EQUIPPED' : owned ? 'OWNED' : it.slot === 'consumable' ? '$' + it.price + '  (HAVE ' + (s.items[id] || 0) + ')' : '$' + it.price, x + w - 30, yy + 4, 2, eq ? '#6fe08a' : owned ? dim : s.yen >= it.price ? '#a8e8a0' : '#ff6a6a', 'right');
    });
    ptext(c, 'W S  CHOOSE    ENTER  BUY OR EQUIP    ESC  LEAVE', x + w / 2, y + h - 34, 2, dim, 'center');
  }

  // ---- the TAB menu -------------------------------------------------------------------------
  const TABS = ['STATUS', 'SKILLS', 'TECHNIQUE', 'ITEMS', 'QUESTS', 'MAP', 'SETTINGS'];
  function itemList() { const s = Prog.save; return Object.keys(ITEMS).filter(id => (ITEMS[id].slot === 'consumable' || ITEMS[id].slot === 'key') ? s.items[id] > 0 : s.owned[id]); }
  function menuUpdate() {
    if (back() || (pressed('KeyM') && menu.tab === 5)) { menu = null; Sound.play('uiBack'); return; }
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
    } else if (tab === 'QUESTS') {
      const list = Quests.active(); if (up()) menu.i = Math.max(0, menu.i - 1); if (dn()) menu.i = Math.min(list.length - 1, menu.i + 1);
    }
  }
  function setCfg(k, d) { const c = CONFIG[k]; c.value = clamp(Math.round((c.value + d * c.step) * 1000) / 1000, c.min, c.max); dispatchEvent(new Event('tune')); }
  function settingRows() {
    return [
      { name: 'DIFFICULTY', val: () => ['STORY', 'SORCERER', 'SPECIAL GRADE'][tune.difficulty | 0], adj: d => setCfg('difficulty', d) },
      { name: 'SOUND VOLUME', val: () => Math.round(tune.volume * 100) + '%', adj: d => setCfg('volume', d) },
      { name: 'MUSIC VOLUME', val: () => Math.round(tune.musicVolume * 100) + '%', adj: d => setCfg('musicVolume', d) },
      { name: 'SCREEN SHAKE', val: () => Math.round(tune.shakeScale * 100) + '%', adj: d => setCfg('shakeScale', d) },
      { name: 'MUTE (U)', val: () => muted ? 'ON' : 'OFF', act: () => setMuted(!muted), adj: () => setMuted(!muted) },
      { name: 'SAVE NOW (ALSO AT SHRINES)', val: () => '', act: () => { Prog.save.respawn = Prog.save.respawn || { zone: 'overworld', x: World.zones.overworld.marks.schoolSpawn.x, y: World.zones.overworld.marks.schoolSpawn.y }; api.toast(Prog.write() ? 'Saved' : 'Saving is not available'); } },
      { name: 'QUIT TO TITLE', val: () => '', act: () => { menu = null; api.quit = true; } },
    ];
  }
  function drawMenu(c) {
    c.fillStyle = 'rgba(6,4,12,0.82)'; c.fillRect(0, 0, W, H);
    const x = 70, y = 40, w = W - 140, h = H - 80;
    panel(c, x, y, w, h, 'rgba(14,10,26,0.96)', '#8a7ac8', 3);
    let tx = x + 20;
    TABS.forEach((t, i) => { const tw = textWidth(t, 2) + 24; if (i === menu.tab) { c.fillStyle = '#8a7ac8'; c.fillRect(tx, y + 14, tw, 28); } ptext(c, t, tx + 12, y + 21, 2, i === menu.tab ? '#120e1c' : dim, 'left', i === menu.tab ? null : '#000'); tx += tw + 6; });
    ptext(c, 'Q E  TABS    W A S D  MOVE    ENTER  SELECT    TAB  CLOSE', x + w - 20, y + h - 24, 1, dim, 'right');
    const bx = x + 24, by = y + 64;
    const tab = TABS[menu.tab], s = Prog.save, p = G.player;
    if (tab === 'STATUS') {
      panel(c, bx, by, 260, 300, 'rgba(30,24,48,0.6)', '#5a4f86');
      Domains.drawPortrait(c, p, bx + 10, by + 10, 6);
      const R = RANKS[s.rank], T = Tech.TECHS[p.techs[0]];
      const rows = [['NAME', s.char.name], ['RANK', R.name], ['LEVEL', s.level + '  (' + s.xp + ' / ' + Prog.xpNeed(s.level) + ' XP)'], ['HEALTH', Math.ceil(p.hp) + ' / ' + p.maxHp], ['CURSED ENERGY', Math.ceil(p.ce) + ' / ' + p.maxCe], ['ATTACK', Math.round(p.dmg * Player.dmgMul())], ['DEFENCE', p.def], ['CRIT', Math.round(Player.critChance() * 100) + '%'], ['BLACK FLASH WINDOW', Math.round(Player.bfWindow(p) * 1000) + ' MS'], ['STYLE', STYLES[p.style].name], ['TECHNIQUE', T.name], ['COMBAT MASTERY', s.mastery.combat.toFixed(1) + ' (+' + Math.round(s.mastery.combat) + '% DMG)'], ['FINGERS', s.fingers.length + ' / 5'], ['YEN', '$' + s.yen]];
      rows.forEach(([k, v], i) => { ptext(c, k, bx + 290, by + i * 24, 2, dim); ptext(c, v, bx + 620, by + i * 24, 2, ink); });
      const st = s.stats, rows2 = [['EXORCISED', st.kills], ['BOSSES', st.bossKills], ['BLACK FLASHES', st.blackFlashes], ['PARRIES', st.parries], ['PERFECT DODGES', st.perfectDodges], ['BEST COMBO', st.bestCombo], ['DOMAINS', st.domains], ['PROPS BROKEN', st.propsBroken], ['DEATHS', st.deaths]];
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
          if (sel) { c.fillStyle = 'rgba(138,122,200,0.25)'; c.fillRect(cx - 6, yy - 6, 350, 30); }
          c.fillStyle = st === 'owned' ? '#6fe08a' : st === 'ok' ? gold : '#4a4458'; c.fillRect(cx, yy, 14, 14);
          ptext(c, n.name, cx + 24, yy, 2, st === 'owned' ? '#a8e8a0' : st === 'ok' ? ink : '#7a7490');
          ptext(c, st === 'owned' ? '' : st === 'ok' ? n.cost + ' SP' : st.toUpperCase(), cx + 340, yy + 4, 1, st === 'ok' ? gold : '#ff8a8a', 'right');
        });
      });
      const n = SKILLS.filter(nn => nn.branch === cols[menu.col])[menu.i];
      if (n) { panel(c, bx, y + h - 110, w - 48, 60, 'rgba(30,24,48,0.6)', '#5a4f86'); ptext(c, n.name, bx + 14, y + h - 100, 2, gold); ptext(c, n.desc + (n.req ? '  NEEDS: ' + n.req.map(r => SKILLS.find(k => k.id === r).name).join(', ') : ''), bx + 14, y + h - 76, 2, ink); }
    } else if (tab === 'TECHNIQUE') {
      const T = Tech.TECHS[p.techs[0]];
      ptext(c, T.name, bx, by, 4, T.col);
      ptext(c, 'MASTERY ' + Prog.masteryLevel(p.techs[0]) + ' / 10  (+' + Prog.masteryLevel(p.techs[0]) * 4 + '% TECHNIQUE DAMAGE)', bx, by + 40, 2, dim);
      T.abilities.forEach((ab, i) => {
        const yy = by + 80 + i * 74, lock = !Prog.has(['tech1', 'tech2', 'tech3', 'tech4'][i]);
        panel(c, bx, yy, w - 48, 66, 'rgba(30,24,48,0.6)', i === 3 ? '#e8b84a' : '#5a4f86');
        slotIcon(c, bx + 6, yy + 6, 54, lock ? 'lock' : i, T.col, !lock);
        ptext(c, (i + 1) + '  ' + ab.name + (ab.ult ? '  (MAXIMUM)' : ''), bx + 74, yy + 10, 2, lock ? '#7a7490' : ink);
        ptext(c, ab.desc, bx + 74, yy + 34, 1, dim);
        ptext(c, (T.noCE ? 'NO CE' : ab.cost + ' CE') + '   ' + ab.cd + 'S', bx + w - 70, yy + 10, 2, '#8ad0ff', 'right');
        if (lock) ptext(c, 'LOCKED: ' + SKILLS.find(k => k.id === ['tech1', 'tech2', 'tech3', 'tech4'][i]).name, bx + w - 70, yy + 36, 1, '#ff8a8a', 'right');
      });
      const yy = by + 80 + 4 * 74 + 8;
      ptext(c, 'GUARD (TECHNIQUE GUARD SKILL): ' + (T.guardDesc || 'none'), bx, yy, 1, ink);
      ptext(c, 'DOMAIN: ' + (T.domain ? Domains.DEFS[T.domain].name + '  -  ' + Domains.DEFS[T.domain].note : 'none (no cursed energy: sure-hits cannot find you)'), bx, yy + 18, 1, ink);
    } else if (tab === 'ITEMS') {
      const list = itemList();
      if (!list.length) ptext(c, 'NOTHING YET', bx, by, 2, dim);
      list.forEach((id, i) => {
        const it = ITEMS[id], yy = by + i * 40, sel = i === menu.i, eq = Object.values(s.equip).includes(id);
        if (sel) { c.fillStyle = 'rgba(138,122,200,0.25)'; c.fillRect(bx - 6, yy - 6, w - 40, 36); }
        ptext(c, it.name + (it.slot === 'consumable' || it.slot === 'key' ? '  X' + s.items[id] : ''), bx, yy, 2, eq ? '#6fe08a' : ink);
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
      const z = World.zones.overworld, k = 3.6, mx = x + w / 2 - z.w * k / 2, my = by - 10;
      c.imageSmoothingEnabled = false; c.drawImage(z.minimap, mx, my, z.w * k, z.h * k);
      c.strokeStyle = '#8a7ac8'; c.lineWidth = 2; c.strokeRect(mx, my, z.w * k, z.h * k);
      const lab = (t, xx, yy, col = ink) => ptext(c, t, mx + xx * k, my + yy * k, 1, col, 'center');
      lab('JUJUTSU HIGH', 22, 4); lab('FOREST', 18, 60); lab('TOKYO', 80, 8); lab('SHOPS', 88, 20); lab('STATION', 109, 38); lab('NEIGHBOURHOOD', 74, 92); lab('HOSPITAL RUINS', 33, 106); lab('CURSED DISTRICT', 106, 78, '#ff8aa0'); lab('VOLCANO', 111, 116, '#ff8a6a'); lab('RIVER', 47, 30, '#8ad0ff');
      for (const pr of z.props) { if (pr.interact === 'rest') { c.fillStyle = '#9ad0ff'; c.fillRect(mx + pr.x * k - 4, my + pr.y * k - 4, 8, 8); } }
      for (const d of z.doors) { c.fillStyle = '#e8b84a'; c.fillRect(mx + d.x * k - 2, my + d.y * k - 2, 5, 5); }
      if (G.zone === z) { const o = api.objective(); if (o) { c.fillStyle = gold; c.beginPath(); c.arc(mx + o.x * k, my + o.y * k, 6, 0, TAU); c.fill(); } c.fillStyle = '#fff'; c.fillRect(mx + p.x * k - 4, my + p.y * k - 4, 9, 9); c.fillStyle = '#ff3a4a'; c.fillRect(mx + p.x * k - 2, my + p.y * k - 2, 5, 5); }
      ptext(c, 'BLUE: SHRINES (REST, SAVE)   GOLD SQUARES: DOORS   YELLOW: OBJECTIVE', mx, my + z.h * k + 8, 1, dim);
    } else if (tab === 'SETTINGS') {
      settingRows().forEach((r, i) => { const yy = by + i * 36, sel = i === menu.i; if (sel) { c.fillStyle = 'rgba(138,122,200,0.25)'; c.fillRect(bx - 6, yy - 6, 700, 32); } ptext(c, r.name, bx, yy, 2, sel ? gold : ink); ptext(c, r.val(), bx + 660, yy, 2, ink, 'right'); });
      CONTROLS_FULL.forEach((l, i) => ptext(c, l, bx + 740, by + i * 20, 1, dim));
    }
  }
  const CONTROLS_FULL = ['WASD / ARROWS  MOVE', 'SPACE  JUMP, DOUBLE JUMP, WALL JUMP', 'J  LIGHT ATTACK (CHAIN J J J J)', 'K  HEAVY / LAUNCHER / BLACK FLASH TIMING', 'L  BLOCK (TAP TO PARRY)', 'SHIFT  DODGE (TAP) / SPRINT (HOLD)', 'SHIFT WHILE SPRINTING  SLIDE', 'F  GRAB / THROW', '1 2 3 4  TECHNIQUE ABILITIES', 'R  DOMAIN EXPANSION', 'C  CHARGE CURSED ENERGY', 'H  REVERSE CURSED TECHNIQUE (HEAL)', 'Q  EAT ONIGIRI', 'E  INTERACT, TALK, DOORS', 'T  LOCK ON', 'TAB  MENU    M  MAP', 'P / ESC  PAUSE    U  MUTE'];
  api.CONTROLS_FULL = CONTROLS_FULL;

  // ---- title and the sorcerer creator ----------------------------------------------------------
  const FIRST = ['Haru', 'Ren', 'Sora', 'Aki', 'Kai', 'Mio', 'Yuna', 'Riku', 'Hina', 'Daichi', 'Emi', 'Kaito'];
  const LAST = ['Kamo', 'Takeda', 'Mori', 'Shiba', 'Arai', 'Kuroda', 'Hoshino', 'Ishida', 'Sakai', 'Fujita'];
  let cr = null;
  api.creatorOpen = function () {
    cr = { row: 0, mode: 0, canon: 0, name: pick(FIRST) + ' ' + pick(LAST), editing: false, hs: 0, hc: 0, sk: 0, ey: 1, of: 0, ac: 0, style: 0, tech: 0, t: 0 };
  };
  const TECH_LIST = () => Object.keys(Tech.TECHS).filter(k => k !== 'restriction' || true);
  function crRows() {
    if (cr.mode === 1) return ['mode', 'canon', 'start'];
    return ['mode', 'name', 'hs', 'hc', 'sk', 'ey', 'of', 'ac', 'style', 'tech', 'start'];
  }
  function crLook() {
    if (cr.mode === 1) return ROSTER[cr.canon];
    return { hair: HAIR_COLORS[cr.hc], hairStyle: HAIR_STYLES[cr.hs], skin: SKIN_TONES[cr.sk], eyes: EYE_COLORS[cr.ey], outfit: cr.of, acc: ACCESSORIES[cr.ac] };
  }
  /** The creator's step. Returns the finished character when the player starts. */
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
    const rows = crRows();
    if (up()) { cr.row = (cr.row + rows.length - 1) % rows.length; Sound.play('ui'); }
    if (dn()) { cr.row = (cr.row + 1) % rows.length; Sound.play('ui'); }
    const r = rows[cr.row], d = (rt() ? 1 : 0) - (lf() ? 1 : 0);
    const lim = { mode: 2, canon: ROSTER.length, hs: HAIR_STYLES.length, hc: HAIR_COLORS.length, sk: SKIN_TONES.length, ey: EYE_COLORS.length, of: 6, ac: ACCESSORIES.length, style: 3, tech: TECH_LIST().length };
    if (d && lim[r]) { cr[r] = (cr[r] + d + lim[r]) % lim[r]; Sound.play('ui'); if (r === 'mode') cr.row = 0; }
    if (pressed('Enter') || pressed('KeyJ')) {
      if (r === 'name') { cr.editing = true; cr.name = ''; return null; }
      if (r === 'start' || pressed('Enter') && r !== 'name') {
        Sound.play('learn');
        if (cr.mode === 1) { const c = ROSTER[cr.canon]; return { name: c.name, look: c, style: c.style, traits: c.traits, tech: c.tech, weapon: c.weapon || null, fixedLook: true, canon: c.id }; }
        return { name: cr.name, look: crLook(), style: ['brawler', 'blade', 'swift'][cr.style], traits: {}, tech: TECH_LIST()[cr.tech], weapon: null };
      }
    }
    return null;
  };
  api.creatorDraw = function (c) {
    drawBackdrop(c);
    ptext(c, 'CREATE YOUR SORCERER', 60, 40, 4, ink);
    const rows = crRows(), x = 60, y0 = 110;
    const label = { mode: 'MODE', canon: 'CHARACTER', name: 'NAME', hs: 'HAIR', hc: 'HAIR COLOUR', sk: 'SKIN', ey: 'EYES', of: 'OUTFIT', ac: 'ACCESSORY', style: 'FIGHTING STYLE', tech: 'CURSED TECHNIQUE', start: 'START' };
    rows.forEach((r, i) => {
      const yy = y0 + i * 44, sel = i === cr.row;
      if (sel) { c.fillStyle = 'rgba(138,122,200,0.3)'; c.fillRect(x - 10, yy - 8, 600, 36); }
      ptext(c, label[r], x, yy, 2, sel ? gold : dim);
      let v = '';
      if (r === 'mode') v = cr.mode ? 'CANON CHARACTER (STARTS AT LV 20)' : 'CUSTOM SORCERER (LV 1)';
      else if (r === 'canon') v = ROSTER[cr.canon].name;
      else if (r === 'name') v = cr.name + (cr.editing && Math.floor(cr.t * 3) % 2 ? '_' : '');
      else if (r === 'hs') v = HAIR_STYLES[cr.hs];
      else if (r === 'ac') v = ACCESSORIES[cr.ac];
      else if (r === 'of') v = OUTFITS[cr.of].name;
      else if (r === 'style') v = STYLES[['brawler', 'blade', 'swift'][cr.style]].name;
      else if (r === 'tech') v = Tech.TECHS[TECH_LIST()[cr.tech]].name;
      else if (r === 'start') v = 'ENTER';
      if (r === 'hc' || r === 'sk' || r === 'ey') { const col = r === 'hc' ? HAIR_COLORS[cr.hc] : r === 'sk' ? SKIN_TONES[cr.sk] : EYE_COLORS[cr.ey]; c.fillStyle = '#000'; c.fillRect(x + 278, yy - 4, 48, 24); c.fillStyle = col; c.fillRect(x + 280, yy - 2, 44, 20); }
      else ptext(c, (sel && r !== 'start' && r !== 'name' ? '< ' : '') + v + (sel && r !== 'start' && r !== 'name' ? ' >' : ''), x + 280, yy, 2, ink);
    });
    // description of the current choice
    const r = rows[cr.row]; let desc = '';
    if (r === 'style') desc = STYLES[['brawler', 'blade', 'swift'][cr.style]].desc;
    else if (r === 'tech') { const T = Tech.TECHS[TECH_LIST()[cr.tech]]; desc = T.abilities.map((a, i) => (i + 1) + ' ' + a.name).join('   ') + '.   DOMAIN: ' + (T.domain ? Domains.DEFS[T.domain].name : 'none'); }
    else if (r === 'canon') { const ch = ROSTER[cr.canon]; desc = ch.title + '.  ' + STYLES[ch.style].name + ', ' + Tech.TECHS[ch.tech].name + '.'; }
    else if (r === 'name') desc = cr.editing ? 'TYPE A NAME, ENTER WHEN DONE' : 'ENTER TO TYPE A NAME';
    wrap(desc, 60).forEach((l, i) => ptext(c, l, x, H - 120 + i * 20, 2, dim));
    ptext(c, 'W S  CHOOSE ROW    A D  CHANGE    ENTER  START', x, H - 40, 2, dim);
    // the preview: the sorcerer turning through a few poses
    const look = crLook(), poses = ['fight', 'jab', 'cross', 'hay', 'kick', 'sign', 'victory'];
    const pose = POSES[poses[Math.floor(cr.t / 0.9) % poses.length]];
    const [pc, pg] = makeCanvas(80, 80);
    const style = cr.mode === 1 ? ROSTER[cr.canon].style : ['brawler', 'blade', 'swift'][cr.style];
    Render.drawFigure(pg, look, pose, 40, 72, Math.floor(cr.t / 2.7) % 2 ? -1 : 1, (cr.mode === 1 && ROSTER[cr.canon].traits.height) || 1, { weapon: (cr.mode === 1 && ROSTER[cr.canon].weapon) || STYLES[style].weapon });
    const px = 760, py = 120;
    panel(c, px - 10, py - 10, 440, 480, 'rgba(14,10,26,0.8)', '#5a4f86', 3);
    c.fillStyle = '#2a2440'; c.beginPath(); c.ellipse(px + 210, py + 420, 120, 30, 0, 0, TAU); c.fill();
    const [oc, og] = makeCanvas(80, 80); og.drawImage(pc, 0, 0); og.globalCompositeOperation = 'source-in'; og.fillStyle = '#0c0a12'; og.fillRect(0, 0, 80, 80);
    c.imageSmoothingEnabled = false;
    for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) c.drawImage(oc, px + 10 + ox * 5, py + 30 + oy * 5, 400, 400);
    c.drawImage(pc, px + 10, py + 30, 400, 400);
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
    c.imageSmoothingEnabled = false; c.drawImage(sk, 0, 0, 1281, 720);
    c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(0, 0, W, H);
    ptext(c, 'CURSED GRADE', W / 2, 120, 10, '#f4f0e0', 'center');
    ptext(c, 'A SORCERER ACTION RPG', W / 2, 210, 3, '#ff5a7a', 'center');
    const opts = hasSave ? ['CONTINUE', 'NEW GAME'] : ['NEW GAME'];
    opts.forEach((o, i) => ptext(c, (i === sel ? '> ' : '  ') + o + (i === sel ? ' <' : '  '), W / 2, 300 + i * 40, 3, i === sel ? gold : ink, 'center'));
    const cl = CONTROLS_FULL;
    panel(c, 300, 400, 680, 290, 'rgba(10,8,18,0.82)', '#5a4f86');
    cl.forEach((l, i) => ptext(c, l, i < 9 ? 320 : 650, 414 + (i % 9) * 28, 1, i < 9 ? ink : ink));
  };
  return api;
})();
