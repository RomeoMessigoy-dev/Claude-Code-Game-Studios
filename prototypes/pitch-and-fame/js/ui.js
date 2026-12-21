// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does living the week feel like a living football world that keeps producing stories?
// Date: 2026-12-21
// The interface: title, player creator, the app shell (top bar, navigation) and every screen.
// Every button carries data-a="<action>" and is handled in ACT below; nothing is decorative.
'use strict';

const UI = (() => {
  const { money, num, esc, fmtDate, shortDate, dateOf, seasonLabel, clamp } = Core;
  let screen = 'home', arg = null, live = null, toasts = [], busy = false, dialog = null;
  const view = { news: 'all', world: null, calMonth: null, social: 'posts', inboxSel: null, club: 'table', match: null, slots: null, fin: 'overview', creator: null, cloud: false };
  const $ = s => document.querySelector(s);
  const NAV = [
    ['home', 'Home'], ['profile', 'Player'], ['match', 'Match Centre'], ['training', 'Training'], ['transfers', 'Transfers'], ['inbox', 'Inbox'],
    ['news', 'News'], ['social', 'Social'], ['finance', 'Finances'], ['lifestyle', 'Lifestyle'], ['relations', 'Relationships'], ['phone', 'Phone'],
    ['club', 'Club'], ['national', 'National Team'], ['calendar', 'Calendar'], ['awards', 'Awards'], ['career', 'Career'], ['world', 'World'], ['history', 'History'], ['save', 'Save & Settings'],
  ];

  // ---------------------------------------------------------------- helpers
  const B = (a, x, label, cls, extra) => `<button class="btn ${cls || ''}" data-a="${a}" data-x="${esc(x == null ? '' : typeof x === 'object' ? JSON.stringify(x) : x)}" ${extra || ''}>${label}</button>`;
  const bar = (v, max, col) => `<div class="bar"><i style="width:${clamp(v / (max || 100) * 100, 0, 100)}%;${col ? 'background:' + col : ''}"></i></div>`;
  const attrCol = v => v >= 85 ? '#2fd67b' : v >= 75 ? '#8ad13a' : v >= 65 ? '#e2c541' : v >= 50 ? '#f08a3c' : '#e5484d';
  const relCol = v => v >= 60 ? '#2fd67b' : v >= 25 ? '#8ad13a' : v >= -10 ? '#e2c541' : '#e5484d';
  const card = (title, body, cls, right) => `<section class="card ${cls || ''}">${title ? `<header><h3>${title}</h3>${right || ''}</header>` : ''}<div class="cb">${body}</div></section>`;
  const kv = rows => `<dl class="kv">${rows.filter(Boolean).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;
  const club = id => S.clubs[id];
  /** A player's name that opens his page (your own name opens your profile). */
  const plink = (id, name) => id && (id === 'U' || S.players[id]) ? `<a class="plink" data-a="go" data-x='${id === 'U' ? '"profile"' : JSON.stringify(['player', id])}'>${esc(name)}</a>` : esc(name);
  const uname = () => S.user.fn + ' ' + S.user.ln;
  const credBadge = c => `<span class="cred cred-${c}">${esc(Media.CRED[c] || c)}</span>`;
  const outletName = id => (Data.OUTLETS.find(o => o.id === id) || { name: id }).name;
  const ago = d => { const n = S.day - d; return n <= 0 ? 'Today' : n === 1 ? 'Yesterday' : n < 7 ? n + ' days ago' : shortDate(d); };
  const sideCrest = (id, sz) => S.clubs[id] ? Art.crest(S.clubs[id], sz) : S.nations[id] ? Art.flag(id, sz) : '';
  const kitOf = () => { const c = club(S.user.club); return c ? c.col : ['#2a6df4', '#fff']; };
  function toast(msg, kind) { if (!msg || typeof msg !== 'string') return; toasts.push({ msg, kind: kind || '', t: Date.now() }); if (toasts.length > 4) toasts.shift(); paintToasts(); setTimeout(() => { toasts = toasts.filter(x => Date.now() - x.t < 4200); paintToasts(); }, 4400); }
  function paintToasts() { const el = $('#toasts'); if (el) el.innerHTML = toasts.map(t => `<div class="toast ${t.kind}">${esc(t.msg)}</div>`).join(''); }
  function sfx(kind) { if (window.tone) { if (kind === 'goal') { tone(660, 0.12, 'triangle'); setTimeout(() => tone(880, 0.2, 'triangle'), 110); } else if (kind === 'click') tone(420, 0.04, 'sine', 0.12); else if (kind === 'whistle') { tone(2200, 0.25, 'sine', 0.15); } else if (kind === 'msg') tone(740, 0.08, 'sine', 0.15); } }

  // ---------------------------------------------------------------- root render
  let painting = false, shownScreen = '';
  function render() {
    if (painting) { setTimeout(render, 0); return; }
    painting = true;
    try { paint(); } finally { painting = false; }
  }
  function paint() {
    const root = $('#app');
    if (!S || !S.user) { root.innerHTML = (screen === 'create' ? creator() : title()) + dialogHTML(); afterPaint(); return; }
    if (S.over && screen !== 'save' && screen !== 'career' && screen !== 'awards' && screen !== 'retired') screen = 'retired';
    root.innerHTML = shell() + dialogHTML();
    shownScreen = screen + arg;
    afterPaint();
  }
  /** In-game dialog (the artifact frame refuses confirm and prompt). */
  function ask(text, yes, run, danger) { dialog = { text, yes, run, danger }; render(); }
  function dialogHTML() {
    if (!dialog) return '';
    const d = dialog;
    return `<div class="dlgbg"><div class="dlg" role="dialog" aria-modal="true"><p>${esc(d.text)}</p>${d.body || ''}
      <div class="btnrow">${d.paste ? B('importPaste', '', 'Load this career', 'primary') : ''}${d.run ? B('dlgYes', '', esc(d.yes || 'Yes'), d.danger ? 'danger' : 'primary') : ''}${B('dlgNo', '', d.run || d.paste ? 'Cancel' : 'Close', 'ghost')}</div></div></div>`;
  }
  function afterPaint() { paintToasts(); const m = $('#main'); if (m && UI._scrollTop) { m.scrollTop = 0; UI._scrollTop = false; } }
  function go(s, a) { screen = s; arg = a == null ? null : a; UI._scrollTop = true; if (s === 'inbox' && a) view.inboxSel = a; if (s === 'save') refreshSlots(); render(); }

  function shell() {
    const u = S.user, c = club(u.club);
    const pend = Inbox.pending().length, unread = Inbox.unread();
    const next = Comp.userFixtures(S.day, 1)[0];
    const fit = 100 - u.fatigue;
    const nav = NAV.map(([k, l]) => `<button class="nav ${screen === k ? 'on' : ''}" data-a="go" data-x="${k}">${Art.icon(k, 17)}<span>${l}</span>${k === 'inbox' && (pend || unread) ? `<b class="badge ${pend ? 'hot' : ''}">${pend || unread}</b>` : ''}${k === 'news' && S.unreadNews ? `<b class="badge">${Math.min(99, S.unreadNews)}</b>` : ''}${k === 'phone' && People.unread() ? `<b class="badge hot">${People.unread()}</b>` : ''}</button>`).join('');
    const liveOn = live && !live.done;
    return `<div class="shell">
      <aside class="side"><div class="brand">${Art.icon('ball', 22)}<span>PITCH <em>&amp;</em> FAME</span></div>
        <div class="me" data-a="go" data-x="profile">${Art.avatar(u.look, 46, kitOf(), u.shirt)}<div><b>${esc(uname())}</b><small>${c ? esc(c.short) : 'Free agent'} &middot; ${u.pos} &middot; ${Player.overall()}</small></div></div>
        <nav>${nav}</nav></aside>
      <div class="col">
        <header class="top">
          <div class="date"><b>${fmtDate(S.day)}</b><small>Season ${seasonLabel(S.season)}${Transfers.inWindow() ? ' &middot; <span class="win">Transfer window open</span>' : ''}</small></div>
          <div class="chips">
            <span class="chip" title="Bank balance">${Art.icon('finance', 15)} ${money(S.fin.bal)}</span>
            <span class="chip" title="Fame">${Art.icon('star', 15)} ${Math.round(u.fame)}</span>
            <span class="chip" title="Form: average rating, last five">${Art.icon('career', 15)} ${Player.form().toFixed(2)}</span>
            <span class="chip ${fit < 45 ? 'warn' : ''}" title="Fitness">${Art.icon('training', 15)} ${Math.round(fit)}%</span>
            ${u.inj ? `<span class="chip bad" title="Injured">${Art.icon('injury', 15)} ${u.inj.days}d</span>` : ''}
            ${u.susp ? `<span class="chip bad" title="Suspended">${Art.icon('card', 15)} ${u.susp}</span>` : ''}
          </div>
          <div class="adv">
            <span class="nextfx">${next ? `Next: ${next.day === S.day ? '<b>TODAY</b>' : shortDate(next.day)} vs ${esc(Comp.sideName(next.h === u.club || next.h === (u.callup && u.callup.nat) ? next.a : next.h))}` : 'No fixtures scheduled'}</span>
            ${B('quickSave', '', Art.icon('save', 14) + ' Save', 'ghost', liveOn ? 'disabled' : 'title="Save now (Ctrl+S)"')}
            ${B('town', '', Art.icon('town', 14) + ' Go out', 'primary', liveOn || S.over ? 'disabled' : 'title="G: walk around town, train, meet people"')}
            ${B('next', '', Art.icon('play', 14) + ' Next day', 'ghost', liveOn || S.over ? 'disabled' : 'title="Space"')}
            ${B('cont', '', Art.icon('next', 14) + ' Continue', 'primary', liveOn || S.over ? 'disabled' : 'title="N: advance until something needs you"')}
          </div>
        </header>
        <main id="main" class="${shownScreen !== screen + arg ? 'enter' : ''}">${screens[screen] ? screens[screen]() : screens.home()}</main>
      </div></div><div id="toasts"></div>`;
  }

  // ---------------------------------------------------------------- title & creator
  function title() {
    const slots = view.slots;
    const any = slots && Object.values(slots).some(Boolean);
    return `<div class="title"><div class="tbg">${Art.pitch({ events: [], home: { col: ['#fff'] }, away: { col: ['#fff'] }, timeline: [] })}</div>
      <div class="tcard"><div class="logo">${Art.icon('ball', 46)}<h1>PITCH <em>&amp;</em> FAME</h1><p>A football career and life simulator. From academy hopeful to global icon, every week on and off the pitch.</p></div>
      <div class="tbtns">${B('newCareer', '', 'New career', 'primary big', 'id="btn-new"')}
      ${any ? Object.entries(slots).filter(([, m]) => m).map(([k, m]) => B('loadSlot', k, `<b>${k === 'auto' ? 'Continue (autosave)' : 'Load ' + k.replace('slot', 'slot ')}</b><small>${esc(m.name)} &middot; ${esc(m.club)} &middot; ${esc(m.date)}</small>`, 'big')).join('') : ''}
      <div class="btnrow c"><label class="btn ghost">Import save file<input type="file" accept=".json,application/json" data-a="importFile" hidden></label>${B('pasteSave', '', 'Paste save code', 'ghost')}</div></div>
      <p class="hint">Enter: new career &middot; Space: next day &middot; N: continue &middot; M: mute &middot; ${view.cloud ? 'Saves are kept in your private storage for this artifact, on any device.' : 'Fully offline. Saves stay in this browser.'}</p></div></div>`;
  }

  function defaults() {
    return { fn: 'Leo', ln: 'Marsh', nat: 'ENG', nat2: '', age: 17, dobM: 3, dobD: 14, height: 180, foot: 'Right', weak: 2, pos: 'ST', pos2: [], style: 'Complete forward',
      pers: { temperament: 10, ambition: 14, confidence: 12, professionalism: 13, loyalty: 10, leadership: 9, media: 10 }, shirt: 9, look: { skin: 1, hair: 1, hairColor: 1, beard: 0 }, stage: 'youth', country: 'ENG', seed: '', talent: 'random' };
  }
  const PERS_LABEL = { temperament: 'Temperament (calm to fiery)', ambition: 'Ambition', confidence: 'Confidence', professionalism: 'Professionalism', loyalty: 'Loyalty', leadership: 'Leadership', media: 'Media skill' };
  /** Starting-age range and whether the club can be chosen, per starting stage. */
  const AGE_RANGE = { youth: [15, 18], amateur: [16, 34], semipro: [16, 34], lower: [16, 35], established: [17, 35], elite: [17, 36] };
  const CLUB_PICK = ['youth', 'established', 'elite'];
  function creator() {
    const o = view.creator || (view.creator = defaults());
    const st = Player.STAGES[o.stage];
    const sel = (key, opts, val) => `<select data-a="cset" data-k="${key}">${opts.map(([v, l]) => `<option value="${esc(v)}" ${String(v) === String(val) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
    const nats = Data.NATIONS.map(n => [n[0], n[1]]).sort((a, b) => a[1].localeCompare(b[1]));
    const styles = Data.PLAY_STYLES[o.pos] || [];
    if (!styles.includes(o.style)) o.style = styles[0];
    const [aMin, aMax] = AGE_RANGE[o.stage];
    o.age = clamp(+o.age || 17, aMin, aMax);
    const pickClub = CLUB_PICK.includes(o.stage);
    const clubs = (Clubs.REAL[o.country] || []).slice().sort((a, b) => b[8] - a[8] || a[0].localeCompare(b[0]));
    if (!pickClub || !clubs.some(r => r[0] === o.club)) o.club = '';
    const kit = ['#c8102e', '#ffffff'];
    return `<div class="creator"><header class="chead"><h2>Create your footballer</h2><div>${B('toTitle', '', 'Back', 'ghost')}${B('randomise', '', 'Randomise', 'ghost')}${B('startCareer', '', 'Start career', 'primary', 'id="btn-start"')}</div></header>
    <div class="cgrid">
      <div class="cpanel">${card('Identity', `
        <div class="frow"><label>First name<input data-a="cset" data-k="fn" value="${esc(o.fn)}" maxlength="16"></label><label>Last name<input data-a="cset" data-k="ln" value="${esc(o.ln)}" maxlength="18"></label></div>
        <div class="frow"><label>Nationality${sel('nat', nats, o.nat)}</label><label>Second nationality${sel('nat2', [['', 'None']].concat(nats.filter(n => n[0] !== o.nat)), o.nat2)}</label></div>
        <div class="frow"><label>Birthday${sel('dobD', Array.from({ length: 28 }, (_, i) => [i + 1, i + 1]), o.dobD)}</label><label>&nbsp;${sel('dobM', Core.MONTHS.map((m, i) => [i + 1, m]), o.dobM)}</label></div>
        <div class="frow"><label>Height: ${o.height} cm<input type="range" data-a="cset" data-k="height" min="160" max="203" value="${o.height}"></label><label>Shirt number<input type="number" data-a="cset" data-k="shirt" min="1" max="99" value="${o.shirt}"></label></div>
        <div class="frow"><label>Preferred foot${sel('foot', [['Right', 'Right'], ['Left', 'Left'], ['Both', 'Both']], o.foot)}</label><label>Weak foot: ${o.weak}/5<input type="range" data-a="cset" data-k="weak" min="1" max="5" value="${o.weak}"></label></div>`)}
      ${card('Position & style', `
        <div class="frow"><label>Main position${sel('pos', Data.POSITIONS.map(p => [p, p]), o.pos)}</label><label>Play style${sel('style', styles.map(s => [s, s]), o.style)}</label></div>
        <div class="tags">Secondary positions: ${Data.POSITIONS.filter(p => p !== o.pos && p !== 'GK' && o.pos !== 'GK').map(p => `<button class="tag ${o.pos2.includes(p) ? 'on' : ''}" data-a="cpos2" data-x="${p}">${p}</button>`).join('') || '<small>Goalkeepers have no outfield positions.</small>'}</div>`)}
      ${card('Personality', Object.keys(PERS_LABEL).map(k => `<label class="slider">${PERS_LABEL[k]} <b>${o.pers[k]}</b><input type="range" min="1" max="20" data-a="cpers" data-k="${k}" value="${o.pers[k]}"></label>`).join(''))}</div>
      <div class="cpanel">${card('Appearance', `<div class="look">${Art.avatar(o.look, 150, kit, o.shirt)}<div>
        <label>Skin tone</label><div class="sw">${Art.SKIN.map((c, i) => `<button class="swatch ${o.look.skin === i ? 'on' : ''}" style="background:${c}" data-a="clook" data-x="skin:${i}" aria-label="Skin ${i + 1}"></button>`).join('')}</div>
        <label>Hair colour</label><div class="sw">${Art.HAIRC.map((c, i) => `<button class="swatch ${o.look.hairColor === i ? 'on' : ''}" style="background:${c}" data-a="clook" data-x="hairColor:${i}" aria-label="Hair colour ${i + 1}"></button>`).join('')}</div>
        <label>Hairstyle${sel('look.hair', Art.HAIRS.map((h, i) => [i, h]), o.look.hair)}</label>
        <label>Facial hair${sel('look.beard', Art.BEARDS.map((h, i) => [i, h]), o.look.beard)}</label>
        <label>Tattoos${sel('look.tattoo', Art.TATTOOS.map((h, i) => [i, h]), o.look.tattoo || 0)}</label>
        <label>Boots</label><div class="sw">${Art.BOOTS.map((b, i) => `<button class="swatch ${(o.look.boots || 0) === i ? 'on' : ''}" style="background:${b[1]}" data-a="clook" data-x="boots:${i}" aria-label="${b[0]} boots"></button>`).join('')}</div>${Art.boot(o.look, 90)}</div></div>`)}
      ${card('Starting stage', `<div class="stages">${Object.entries(Player.STAGES).map(([k, s]) => `<button class="stage ${o.stage === k ? 'on' : ''}" data-a="cstage" data-x="${k}"><b>${s.label}</b><small>${s.desc}</small></button>`).join('')}</div>`)}
      ${card('Your start', `<label class="slider big">Starting age <b>${o.age}</b><input type="range" data-a="cset" data-k="age" min="${aMin}" max="${aMax}" value="${o.age}"></label>
        <p class="muted">${esc(st.label)}: ages ${aMin} to ${aMax}. ${o.age <= 18 ? 'Young: years of growth ahead.' : o.age >= 31 ? 'A late starter: less time to grow, but you can still make a name.' : o.age >= 26 ? 'Your peak years start now.' : 'Room to grow and time to peak.'}</p>
        <label>Starting club${pickClub ? sel('club', [['', 'Random (fits your stage)']].concat(clubs.map(r => [r[0], r[0] + ' (' + r[2] + ')'])), o.club) : '<select disabled><option>Random ' + (o.stage === 'amateur' ? 'regional' : o.stage === 'semipro' ? 'semi-pro' : 'third-tier') + ' club</option></select>'}</label>
        <p class="muted">${pickClub ? (o.stage === 'youth' ? 'You join the academy of the club you pick.' : 'Pick any club in ' + esc(Data.LEAGUES[o.country].top) + '. A giant expects more and gives fewer minutes.') : 'Lower-league clubs are new in every world, so they are chosen for you. Pick Youth academy, Established or Elite to choose your club.'}</p>`)}
      ${card('Talent potential', `<div class="stages tal">${Object.entries(Player.TALENT).map(([k, t]) => `<button class="stage ${(o.talent || 'random') === k ? 'on' : ''}" data-a="ctalent" data-x="${k}"><b>${t.label}${t.pa ? ' <small>' + t.pa[0] + '-' + t.pa[1] + '</small>' : ''}</b><small>${t.desc}</small></button>`).join('')}</div>
        <p class="muted">${talentNote(o)}</p>`)}
      ${card('Football country', `<div class="frow"><label>League system${sel('country', Data.LEAGUE_ORDER.map(c => [c, Data.LEAGUES[c].top + ' (' + (Data.NATIONS.find(n => n[0] === c) || [c, c])[1] + ')']), o.country)}</label><label>World seed (optional)<input data-a="cset" data-k="seed" value="${esc(o.seed)}" placeholder="random"></label></div><p class="muted">${esc(st.label)}: ${o.stage === 'youth' ? 'an academy of a top club in' : o.stage === 'amateur' ? 'a regional club in' : o.stage === 'semipro' ? 'a semi-pro club in' : o.stage === 'lower' ? 'a third-tier club in' : o.stage === 'established' ? 'a mid-table top-flight club in' : 'a giant of'} ${esc(Data.LEAGUES[o.country].top.replace(/^/, 'the '))}'s football pyramid.</p>`)}
      </div></div></div>`;
  }
  /** What the chosen potential means for this start: stages that begin near the ceiling say so. */
  function talentNote(o) {
    const t = Player.TALENT[o.talent || 'random'];
    const startNear = { youth: 44, amateur: 46, semipro: 52, lower: 62, established: 74, elite: 87 }[o.stage];
    if (!t.pa) return 'Your potential is hidden and rolled at the start. Coaches only ever give you an estimate.';
    const late = o.age >= 29 ? ' At ' + o.age + ' you have only a few years to grow, so a high ceiling may never be reached.' : '';
    if (t.pa[1] <= startNear) return `You start around ${startNear} overall, already at this ceiling: your potential is set just above your current level.` + late;
    return `Your ceiling will be ${t.pa[0]}-${t.pa[1]}. Reaching it still takes minutes, training and staying fit, and it can rise or fall a little with your career. Coaches only ever give you an estimate.` + late;
  }
  function creatorCareer() {
    const o = view.creator || defaults();
    const fn = (o.fn || '').trim() || 'Leo', ln = (o.ln || '').trim() || 'Marsh';
    const ranges = AGE_RANGE[o.stage];
    const age = clamp(+o.age || 17, ranges[0], ranges[1]);
    // day 0 is 1 Jul 2026; birthday in (2026 - age)
    const by = 2026 - age - (o.dobM > 7 || (o.dobM === 7 && o.dobD > 1) ? 1 : 0);
    const dob = Core.dayOf(by, +o.dobM, +o.dobD);
    const seed = o.seed ? (String(o.seed).split('').reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7)) : ((Date.now() % 1e9) | 0);
    return { fn, ln, nat: o.nat, nat2: o.nat2 || null, dob, height: +o.height, foot: o.foot, weak: +o.weak, pos: o.pos, pos2: o.pos2.slice(0, 2), style: o.style, talent: o.talent || 'random', pers: Object.assign({}, o.pers), shirt: clamp(+o.shirt || 9, 1, 99), look: Object.assign({}, o.look), stage: o.stage, country: o.country, club: CLUB_PICK.includes(o.stage) && o.club || '', seed };
  }

  // ---------------------------------------------------------------- screens
  const screens = {};

  screens.home = () => {
    const u = S.user, c = club(u.club);
    const next = Comp.userFixtures(S.day, S.matches.length ? 2 : 3);
    const pend = Inbox.pending().slice(0, 4);
    const lg = c ? S.leagues[u.youth && S.leagues[c.country + 'Y'] ? c.country + 'Y' : c.lg] : null;
    const table = lg ? Comp.sortedTable(lg.id) : [];
    const myPos = table.findIndex(r => r.id === u.club);
    const rows = table.filter((r, i) => i < 3 || Math.abs(i - myPos) <= 1);
    const s = u.season;
    const hero = `<div class="hero" style="--k1:${kitOf()[0]};--k2:${kitOf()[1] || kitOf()[0]}">${c ? `<div class="hwm">${Art.crest(c, 230)}</div>` : ''}<div class="hav">${Art.avatar(u.look, 112, kitOf(), u.shirt)}</div><div class="hinfo"><small>${esc(Dev.userPhase())}</small><h1>${esc(uname())}</h1>
      <p>${c ? Art.crest(c, 22) + ' ' + esc(c.name) : 'Free agent'} &middot; ${u.pos} &middot; Age ${Player.age()} &middot; ${Art.flag(u.nat, 18)} ${esc(S.nations[u.nat].name)}${u.captain === 2 ? ' &middot; <b class="gold">Captain</b>' : ''}</p>
      <div class="hstats"><div><b>${Player.overall()}</b><small>Overall</small></div><div><b>${money(Transfers.userValue())}</b><small>Value</small></div><div><b>${u.contract ? money(u.contract.wage) : '-'}</b><small>Per week</small></div><div><b>${num(Social.totalFollowers())}</b><small>Followers</small></div><div title="Trophies and individual awards"><b class="gold">${Art.icon('awards', 15)} ${u.career.trophies.length} &middot; ${u.career.awards.filter(a => !/ranking/.test(a.name)).length}</b><small>Honours</small></div></div></div>
      <div class="rings">${Art.ring(100 - u.fatigue, 'Fitness', '#2fd67b')}${Art.ring(u.sharp, 'Sharpness', '#4da3ff')}${Art.ring(u.morale, 'Morale', '#e2c541')}${Art.ring(u.conf, 'Confidence', '#c77dff')}${Art.ring(u.trust, 'Trust', '#ff8f5a')}</div></div>`;
    const nf = next[0], ncmp = nf && S.comps[nf.c];
    const spot = nf ? `<div class="spot${nf.day === S.day ? ' today' : ''}"><div class="spt">${sideCrest(nf.h, 46)}<b>${esc(Comp.sideName(nf.h))}</b></div><div class="spv"><small>${esc(ncmp ? ncmp.name : '')}</small><b>VS</b><em>${nf.day === S.day ? 'Matchday' : nf.day - S.day === 1 ? 'Tomorrow' : 'In ' + (nf.day - S.day) + ' days'}</em><small>${shortDate(nf.day)}</small></div><div class="spt">${sideCrest(nf.a, 46)}<b>${esc(Comp.sideName(nf.a))}</b></div></div>` : '';
    const fx = next.length ? spot + next.slice(1).map(f => fxRow(f)).join('') : '<p class="muted">No fixtures scheduled.</p>';
    const tile = (v, l, col) => `<div class="tile" style="--tc:${col}"><b>${v}</b><small>${l}</small></div>`;
    const tiles = `<div class="tiles">${tile(s.apps, 'Apps', '#3d8bff')}${tile(s.goals, 'Goals', '#2fd67b')}${tile(s.assists, 'Assists', '#c77dff')}${tile(s.apps ? (s.ratingSum / s.apps).toFixed(2) : '-', 'Rating', '#f2c14e')}</div>`;
    const dec = pend.length ? pend.map(m => `<div class="dec"><div><b>${esc(m.subj)}</b><small>${esc(m.from)}${m.expires ? ' &middot; decide by ' + shortDate(m.expires) : ''}</small></div>${B('go', JSON.stringify(['inbox', m.id]), 'Decide', 'primary sm')}</div>`).join('') : '<p class="muted">Nothing waiting on you.</p>';
    const news = S.news.slice(0, 4).map(newsItem).join('');
    const tbl = rows.length ? tableHTML(rows, table, u.club, true) : '<p class="muted">No league.</p>';
    const last = S.matches[0];
    return `${hero}<div class="grid g3">
      ${card('Your day', dayCard(), 'span2 hot', B('town', '', Art.icon('town', 14) + ' Go out', 'primary sm'))}
      ${card('Coming up', (last ? resultLine(last) + `<div class="c">${B('viewMatch', last.id, 'Last match report', 'ghost sm')}</div>` : '') + fx + (u.inj ? `<p class="bad">${Art.icon('injury', 14)} Injured: ${esc(u.inj.name)}, ${u.inj.days} days out.</p>` : ''), '', B('go', 'match', 'Match Centre', 'ghost sm'))}
      ${card(`Decisions <span class="pill">${Inbox.pending().length}</span>`, dec, pend.length ? 'hot' : '', B('go', 'inbox', 'Inbox', 'ghost sm'))}
      ${card('Season & life', tiles + kv([['Starts', s.starts], ['Form (last 5)', Art.spark(u.ratings, 110, 24, 4, 10)], ['Tonight', Life.eveningFree() ? 'Free' : esc(S.life.eveningWhat)], ['Partner', S.partner ? esc(Life.char(S.partner).name) : 'Single'], ['Controversy heat', Math.round(Media.openHeat())], ['Fans online', sentLabel(S.social.sent)], ['Sponsors', Life.sponsorDeals().length]]), '', B('go', 'lifestyle', 'Lifestyle', 'ghost sm'))}
      ${card('Headlines', news || '<p class="muted">Quiet day.</p>', 'span2', B('go', 'news', 'News Centre', 'ghost sm'))}
      ${card(lg ? esc(lg.name) : 'League', tbl, '', B('go', 'club', 'Full table', 'ghost sm'))}
    </div>`;
  };
  /** Today in town: the clock, what is on, who wants you. */
  function dayCard() {
    People.ensure(); const d = Places.today(), mi = Places.matchInfo();
    const plans = People.upcoming().filter(p => p.day <= S.day + 1), sc = Director.pending().filter(a => a.day <= S.day + 2);
    const rows = [];
    rows.push(['Now', `${Core.WD[Core.dateOf(S.day).wd]} ${Places.clockText(d.t)}${d.inTown && d.loc ? ' &middot; ' + esc(Places.LOC[d.loc].name) : ' &middot; at home'}`]);
    rows.push(['Today', mi && !mi.f.p ? `<b>Match</b> v ${esc(mi.opp)}, kick-off ${Places.clockText(mi.ko)}${mi.away || mi.intl ? ' (bus from the training ground)' : ' at the stadium'}` : Places.isTrainingDay() ? (d.trained ? 'Trained' : 'Training 10:00 at the training ground') : 'Free day']);
    plans.forEach(p => { const c = People.personOf(p); rows.push(['Plan', `${esc(People.when(p))}: ${esc(People.KINDS[p.kind].label)} with ${esc(c ? c.name : '?')} (${esc(Places.LOC[p.loc].name)})`]); });
    sc.forEach(a => rows.push(['Be there', `${a.day === S.day ? 'Today' : Core.WD[Core.dateOf(a.day).wd]} ${Places.clockText(a.from)}\u2013${Places.clockText(a.to)}: ${esc(Director.scene(a).title)} (${esc(Places.LOC[a.loc].name)})`]));
    if (People.unread()) rows.push(['Phone', `<a data-a="go" data-x="phone">${People.unread()} new message${People.unread() > 1 ? 's' : ''}</a>`]);
    return kv(rows) + '<p class="muted">Go out to walk the town: train in person, eat, shop, meet friends, see the physio or the manager. Days you skip are lived for you.</p>';
  }
  const sentLabel = v => v > 40 ? 'Adored' : v > 15 ? 'Positive' : v > -15 ? 'Mixed' : v > -40 ? 'Negative' : 'Hostile';
  function fxRow(f) {
    const u = S.user, cmp = S.comps[f.c];
    const mine = f.h === u.club || (u.callup && f.h === u.callup.nat) || (S.nations[f.h] && f.h === u.nat) ? 'H' : 'A';
    const opp = mine === 'H' ? f.a : f.h;
    return `<div class="fx">${sideCrest(opp, 26)}<div><b>${esc(Comp.sideName(opp))}</b> <small>(${mine})</small><small>${esc(cmp ? cmp.name : '')}${f.rnd && cmp && cmp.knockout ? ' &middot; ' + esc(Comp.roundName ? '' : '') : ''}</small></div><span class="when">${f.day === S.day ? 'Today' : shortDate(f.day)}</span></div>`;
  }
  function resultLine(r) {
    const u = r.user;
    return `<div class="res">${sideCrest(r.home.id, 26)}<b>${esc(r.home.short)}</b><span class="score">${r.hs} - ${r.as}${r.pens ? ` <small>(${r.pens[0]}-${r.pens[1]} p)</small>` : ''}</span><b>${esc(r.away.short)}</b>${sideCrest(r.away.id, 26)}</div><p class="muted c">${esc(r.comp)} &middot; ${shortDate(r.day)}${u && u.mins ? ` &middot; You: <b class="rt" style="color:${rtCol(u.rating)}">${u.rating.toFixed(1)}</b>, ${u.mins}' ${u.goals ? u.goals + 'G ' : ''}${u.assists ? u.assists + 'A' : ''}` : u ? ' &middot; Unused sub' : ' &middot; Not in squad'}</p>`;
  }
  const rtCol = v => v >= 8 ? '#2fd67b' : v >= 7 ? '#8ad13a' : v >= 6.3 ? '#e2c541' : '#e5484d';
  function tableHTML(rows, full, hi, compact) {
    const lg = rows.length && club(rows[0].id) ? S.leagues[club(rows[0].id).lg] : null;
    const n = full.length;
    return `<table class="tbl"><thead><tr><th>#</th><th class="l">Club</th><th>P</th>${compact ? '' : '<th>W</th><th>D</th><th>L</th><th>GF</th><th>GA</th>'}<th>GD</th><th>Pts</th>${compact ? '' : '<th>Form</th>'}</tr></thead><tbody>${rows.map(r => {
      const i = full.indexOf(r), cl = club(r.id);
      const zone = lg && lg.tier > 1 && i < 2 ? 'up' : lg && i >= n - 3 && lg.tier < 5 ? 'down' : lg && lg.tier === 1 && i < 4 ? 'cc' : '';
      return `<tr class="${r.id === hi ? 'me' : ''} ${zone}"><td>${i + 1}</td><td class="l">${Art.crest(cl, 16)} ${esc(cl.short)}</td><td>${r.p}</td>${compact ? '' : `<td>${r.w}</td><td>${r.d}</td><td>${r.l}</td><td>${r.gf}</td><td>${r.ga}</td>`}<td>${r.gf - r.ga}</td><td><b>${r.pts}</b></td>${compact ? '' : `<td class="form">${(r.form || '').slice(-5).split('').map(x => `<i class="f${x}">${x}</i>`).join('')}</td>`}</tr>`;
    }).join('')}</tbody></table>`;
  }
  function newsItem(n) {
    const j = n.by ? ` &middot; ${esc(n.by)}` : '';
    return `<article class="news t-${n.type}">${credBadge(n.cred)}<div><h4>${esc(n.head)}</h4><p>${esc(n.body || '')}</p><small>${esc(outletName(n.outlet))}${j} &middot; ${ago(n.day)}</small></div></article>`;
  }

  // -------- Player profile
  screens.profile = () => {
    const u = S.user, c = club(u.club), pr = Player.potentialRange();
    const prev = u.lastMonthAttrs || u.attrs;
    const groups = Object.entries(Data.ATTRS).filter(([g]) => u.pos === 'GK' || g !== 'Goalkeeping').map(([g, list]) => card(g, list.map(k => {
      const v = u.attrs[k], d = v - (prev[k] || v);
      return `<div class="attr"><span>${esc(Data.ATTR_LABEL[k])}</span>${bar(v, 100, attrCol(v))}<b style="color:${attrCol(v)}">${Math.floor(v)}</b><i class="${d > 0.05 ? 'up' : d < -0.05 ? 'dn' : ''}">${d > 0.05 ? '+' + d.toFixed(1) : d < -0.05 ? d.toFixed(1) : ''}</i></div>`;
    }).join(''))).join('');
    const ovrs = Data.POSITIONS.map(p => [p, Player.overall(p)]).sort((a, b) => b[1] - a[1]).slice(0, 6);
    return `<div class="grid g3">${card('Profile', `<div class="prof"><div class="c">${Art.avatar(u.look, 140, kitOf(), u.shirt)}<br>${Art.boot(u.look, 96)}<br><small class="muted">${u.look.boots === 'signature' ? 'Signature boots' : esc(Art.BOOTS[(+u.look.boots || 0) % Art.BOOTS.length][0]) + ' boots'}</small></div><div>${kv([
      ['Name', esc(uname())], ['Age', `${Player.age()} (born ${fmtDate(u.dob, false)})`], ['Nationality', Art.flag(u.nat, 18) + ' ' + esc(S.nations[u.nat].name) + (u.nat2 ? ' / ' + Art.flag(u.nat2, 18) + ' ' + esc(S.nations[u.nat2].name) : '')],
      ['International', u.intlLock ? 'Committed to ' + esc(S.nations[u.intlLock].name) : 'Uncommitted'], ['Height', u.height + ' cm'], ['Foot', `${u.foot} (weak foot ${u.weak}/5)`],
      ['Position', u.pos + (u.pos2.length ? ' / ' + u.pos2.join(', ') : '')], ['Play style', esc(u.style)], ['Shirt', '#' + u.shirt]])}</div></div>`)}
      ${card('Ratings', `<div class="bigovr"><b style="color:${attrCol(Player.overall())}">${Player.overall()}</b><small>Overall (${u.pos})</small></div>${kv([['Scouted potential', `${pr[0]}-${pr[1]} <small>(an estimate)</small>`], ['Development', `<small>${esc(Dev.userRead())}</small>`], ['Started at', u.startOvr]].concat(u.talent && u.talent !== 'random' && Player.TALENT[u.talent] ? [['Talent you chose', Player.TALENT[u.talent].label]] : []))}<div class="pills">${ovrs.map(([p, v]) => `<span class="pill">${p} ${v}</span>`).join('')}</div>`)}
      ${card('Condition', kv([['Fitness', bar(100 - u.fatigue, 100, '#2fd67b')], ['Match sharpness', bar(u.sharp, 100, '#4da3ff')], ['Morale', bar(u.morale, 100, '#e2c541')], ['Confidence', bar(u.conf, 100, '#c77dff')], ['Manager trust', bar(u.trust, 100, '#ff8f5a')], ['Tactical familiarity', bar(u.tact, 100, '#4dd4d4')], ['Manager grades', (u.trainGrades || []).slice(-6).map(x => x.g).join(' ') || 'Graded every Friday'], ['Fan approval', bar(u.fans, 100, '#2fd67b')], ['Reputation', bar(u.rep + 50, 150, '#8fa6d9')],
        ['Injury', u.inj ? `<span class="bad">${esc(u.inj.name)}: ${u.inj.days} days (${u.inj.plan} rehab)</span>` : u.reinj > 0 ? `<span class="warn">Fit, re-injury risk for ${u.reinj} days</span>` : 'Fit']]))}
      ${card('Personality', kv(Object.keys(PERS_LABEL).map(k => [PERS_LABEL[k], bar(u.pers[k], 20, '#8fa6d9')])))}
      ${card('Contract', u.contract ? kv([['Club', esc(club(u.contract.club) ? club(u.contract.club).name : '-')], ['Role', esc(u.contract.role)], ['Wage', money(u.contract.wage) + '/week'], ['Expires', '30 Jun ' + (u.contract.end + 1)], ['Release clause', u.contract.clause ? money(u.contract.clause) : 'None'], ['Bonuses', `Goal ${money(u.contract.goal)}, assist ${money(u.contract.assist)}, appearance ${money(u.contract.app)}`], ['Image rights', u.contract.image + '%'], u.loan ? ['On loan', 'until the end of the season'] : null]) : '<p class="muted">No contract. You are a free agent.</p>')}
      ${card('Injury history', u.injHist.length ? `<ul class="list">${u.injHist.slice().reverse().slice(0, 10).map(i => `<li>${esc(i.name)} <small>${i.days} days &middot; ${shortDate(i.day)} ${seasonLabel(i.season)}</small></li>`).join('')}</ul>` : '<p class="muted">Never injured.</p>')}
    </div><div class="grid g3 attrs">${groups}</div>`;
  };

  // -------- Match centre (pre-match, live replay, reports)
  screens.match = () => {
    if (live && live.res) return liveView();
    const u = S.user;
    if (arg && S.matches.find(m => m.id === arg)) return matchReport(S.matches.find(m => m.id === arg));
    const nf = Comp.userFixtures(S.day, 1)[0];
    let pre = '<p class="muted">No upcoming fixture.</p>';
    if (nf) {
      const cmp = S.comps[nf.c];
      const sel = S.nextSel && S.nextSel.fid === nf.id ? S.nextSel.sel : null;
      pre = `<div class="res big">${sideCrest(nf.h, 54)}<b>${esc(Comp.sideName(nf.h))}</b><span class="score">vs</span><b>${esc(Comp.sideName(nf.a))}</b>${sideCrest(nf.a, 54)}</div>
        <p class="c muted">${esc(cmp.name)} &middot; ${fmtDate(nf.day)}${nf.day === S.day ? ' &middot; <b class="gold">MATCHDAY</b>' : ''}</p>${oppScout(nf)}
        <p class="c">${sel ? (sel.role === 'start' ? `<b class="good">Team news: you start</b> as ${sel.slotPos}.` : sel.role === 'bench' ? '<b class="warn">Team news: you are on the bench.</b>' : `<b class="bad">Team news: not in the squad.</b> ${esc(sel.why || '')}`) : 'Team news is announced the day before the match.'}</p>
        ${nf.day === S.day ? matchday(nf) : ''}`;
    }
    const instr = Object.entries(Match.INSTR).map(([k, v]) => `<button class="opt ${u.instr === k ? 'on' : ''}" data-a="instr" data-x="${k}"><b>${esc(v.label)}</b><small>${esc(v.desc)}</small></button>`).join('');
    const recent = S.matches.slice(0, 12).map(m => `<div class="mrow" data-a="viewMatch" data-x="${m.id}">${resultLine(m)}</div>`).join('');
    return `<div class="grid g2">${card('Next match', pre)}${card('Your personal instruction', `<p class="muted">How you play in the next match. It changes your involvement, risk, fouls and fatigue.</p><div class="opts">${instr}</div>`)}</div>${card('Recent matches', recent || '<p class="muted">No matches yet.</p>')}`;
  };
  /** Matchday: the conditions, the referee, your role, and the choice to play the match yourself or simulate it. */
  function matchday(nf) {
    const pr = mdPrep(); if (!pr) return '';
    const sel = pr.sel, W = pr.info.W || {}, CR = pr.info.CR || {}, ref = PitchView.referee(nf);
    const hc = S.clubs[pr.H.id], venue = pr.info.neutral ? 'Neutral venue' : hc && hc.stadium ? hc.stadium.name : pr.H.name;
    const role = sel.role;
    const btns = role === 'out' ? B('simMatch', '', Art.icon('whistle', 16) + ' Simulate the match', 'primary big')
      : B('playMatch', '', Art.icon('whistle', 16) + (role === 'bench' ? ' Watch from the bench' : ' Play the match'), 'primary big') + B('simMatch', '', 'Simulate', 'ghost big');
    return `<p class="c muted">${esc(venue)} &middot; ${pr.night ? 'Night' : 'Afternoon'} kick-off &middot; ${esc(W.label || '')}${W.temp != null ? ', ' + W.temp + '&deg;C' : ''} &middot; ${(CR.n || 0).toLocaleString('en-GB')} fans (${esc(CR.label || '')}) &middot; Referee ${esc(ref.name)} (${ref.kind})</p>
      ${S.nextSel && S.nextSel.fid === nf.id ? '' : `<p class="c">${role === 'start' ? `You start as <b>${esc(sel.slotPos || S.user.pos)}</b>. ${esc(sel.why || '')}` : role === 'bench' ? 'You start on the bench. Warm up and be ready if the manager calls.' : `You are not in the squad. ${esc(sel.why || '')}`}</p>`}
      <div class="btnrow c">${btns}</div>
      <p class="c muted small">${role === 'out' ? '' : 'Playing: a pixel match you control (WASD or arrows, J pass, K shoot, L through ball, Space tackle, Shift sprint, Q switch; touch buttons on phones). '}${B('autoSim', '', wantPlay() ? 'Matches: you play them' : 'Matches: simulated', 'ghost sm')}</p>`;
  }
  /** Pre-match: how the opponent sets up, and what that means for you. */
  function oppScout(f) {
    const u = S.user, oid = f.h === u.club || (u.callup && f.h === u.callup.nat) ? f.a : f.h, oc = S.clubs[oid];
    if (!oc || !oc.mgr) return '';
    const t = oc.mgr.tac || {}, mine = S.clubs[u.club] && S.clubs[u.club].mgr.tac;
    const notes = [];
    if (t.press === 'High') notes.push('they press high: a calm first touch beats it, a slow one gets punished');
    if (t.line === 'High') notes.push('their high line leaves space in behind');
    if (t.line === 'Deep') notes.push('they sit in a low block: chances will be scarce');
    if (t.tempo === 'Fast' && mine && mine.line === 'High') notes.push('they break fast against our high line');
    if (t.width === 'Wide') notes.push('they attack down the flanks');
    return `<p class="c muted"><b>${esc(oc.short)}</b> under ${esc(oc.mgr.name)}: ${esc(oc.mgr.style)} (${esc(t.press || '')} press, ${esc(t.line || '')} line). ${notes.length ? esc(notes.join('; ')) + '.' : ''}</p>`;
  }
  function evIcon(t) { return { goal: Art.icon('ball', 14), yellow: '<i class="yc"></i>', red: '<i class="rc"></i>', sub: Art.icon('sub', 14), inj: Art.icon('injury', 14), save: Art.icon('check', 14), ht: Art.icon('whistle', 14), ft: Art.icon('whistle', 14), pen: Art.icon('alert', 14), press: Art.icon('alert', 14), counter: Art.icon('alert', 14) }[t] || '<i class="dot"></i>'; }
  /** Short name of a goal scorer for the scorebug. */
  function scorerName(r, pid) {
    if (pid === 'U') return S.user.ln;
    if (S.players[pid]) return S.players[pid].ln;
    for (const l of r.lineups || []) { const p = l.xi.concat(l.bench).find(q => q.id === pid); if (p) return p.name.split(' ').slice(-1)[0]; }
    return '';
  }
  const inkOn = hex => Art.lum(hex) > 0.55 ? '#0b1220' : '#fff';
  /** Team colours for charts: the away side takes its second colour when both teams wear the same. */
  function sideCols(r) {
    const h = r.home.col || ['#3d8bff', '#fff'], a = r.away.col || ['#f2c14e', '#000'];
    const fix = c => Art.lum(c) < 0.1 ? '#8fa6d9' : c;
    const hc = fix(h[0]); let ac = fix(a[0]);
    const near = (x, y) => { const n = c => parseInt(c.slice(1), 16), d = [16, 8, 0].reduce((t, k) => t + Math.abs((n(x) >> k & 255) - (n(y) >> k & 255)), 0); return d < 120; };
    if (/^#[0-9a-f]{6}$/i.test(hc) && /^#[0-9a-f]{6}$/i.test(ac) && near(hc, ac)) ac = fix(a[1] || '#f2c14e');
    if (/^#[0-9a-f]{6}$/i.test(hc) && /^#[0-9a-f]{6}$/i.test(ac) && near(hc, ac)) ac = '#f2c14e';
    return [hc, ac];
  }
  /** Broadcast scorebug: team bands in club colours, the score, the clock and the scorers. */
  function scorebug(r, m, hs, as, status, liveOn, fx) {
    const goals = r.events.filter(e => e.t === 'goal' && e.m <= m);
    const list = side => { const by = new Map(); goals.filter(e => e.side === side).forEach(e => { const n = scorerName(r, e.pid) || '?'; if (!by.has(n)) by.set(n, []); by.get(n).push(e.m + "'" + (/penalty/i.test(e.text) ? ' (p)' : '')); }); return [...by].map(([n, ms]) => `<span>${esc(n)} ${ms.join(', ')}</span>`).join(''); };
    const endM = r.et ? 120 : 90;
    const team = (t, side) => `<div class="bt ${side ? 'a' : 'h'}" style="--tc:${t.col ? t.col[0] : '#2a3a5c'};--tk:${inkOn(t.col ? t.col[0] : '#2a3a5c')}">${sideCrest(t.id, 52)}<b>${esc(t.name)}</b></div>`;
    return `<div class="bug">${fx || ''}
      <div class="bug-comp">${esc(r.comp)}</div>
      <div class="bug-row">${team(r.home, 0)}<div class="bug-score"><b>${hs}</b><i>:</i><b>${as}</b></div>${team(r.away, 1)}</div>
      <div class="bug-clock ${liveOn ? 'on' : ''}">${liveOn ? '<i class="ldot"></i>' : ''}${status}</div>
      ${liveOn ? `<div class="bug-prog"><i style="width:${Math.min(100, m / endM * 100).toFixed(1)}%"></i></div>` : ''}
      <div class="bug-goals"><div>${list(0)}</div><div>${list(1)}</div></div></div>`;
  }
  /** Attacking momentum in three-minute slices: bars up for the home side, down for the away side. */
  function momentum(r, m) {
    const endM = r.et ? 120 : 90, bins = endM / 3, W = 340, H = 76, mid = H / 2, bw = (W - 8) / bins;
    const wt = { goal: 3, save: 1.4, miss: 1, block: 0.8, pen: 1.5, offside: 0.3, skill: 0.5, press: 1.2, counter: 1.2, spell: 1.6 };
    const [hc, ac] = sideCols(r);
    let bars = '', marks = '';
    for (let b = 0; b < bins; b++) {
      const lo = b * 3; if (lo >= m) break;
      let v = 0; r.events.forEach(e => { if (e.m > lo - 2 && e.m <= lo + 5 && wt[e.t] && e.side != null) v += (e.side === 0 ? 1 : -1) * wt[e.t] * (e.m > lo && e.m <= lo + 3 ? 1 : 0.35); });
      const hgt = Math.min(1, Math.abs(v) / 3) * (mid - 6);
      if (hgt > 0.5) bars += `<rect x="${(4 + b * bw + 0.6).toFixed(1)}" y="${(v > 0 ? mid - hgt : mid).toFixed(1)}" width="${(bw - 1.2).toFixed(1)}" height="${hgt.toFixed(1)}" rx="1.5" fill="${v > 0 ? hc : ac}" opacity=".85"/>`;
    }
    r.events.filter(e => e.t === 'goal' && e.m <= m).forEach(e => { const x = 4 + (e.m / endM) * (W - 8); marks += `<circle cx="${x.toFixed(1)}" cy="${e.side === 0 ? 5 : H - 5}" r="3.6" fill="${e.side === 0 ? hc : ac}" stroke="#fff" stroke-width="1.2"/>`; });
    const X = mm => (4 + mm / endM * (W - 8)).toFixed(1);
    return `<svg class="mom" viewBox="0 0 ${W} ${H}" aria-label="Attacking momentum"><line x1="4" x2="${W - 4}" y1="${mid}" y2="${mid}" stroke="rgba(255,255,255,.18)"/><line x1="${X(45)}" x2="${X(45)}" y1="2" y2="${H - 2}" stroke="rgba(255,255,255,.1)" stroke-dasharray="2 3"/>${m < endM ? `<line x1="${X(m)}" x2="${X(m)}" y1="2" y2="${H - 2}" stroke="#6fb1ff" stroke-width="1.2"/>` : ''}${bars}${marks}</svg>`;
  }
  /** Match stats so far, counted from the events. */
  function liveStats(r, m) {
    const ev = r.events.filter(e => e.m <= m), n = (t, s) => ev.filter(e => t.includes(e.t) && e.side === s).length;
    const tl = r.timeline.filter(t => t[0] <= m).pop() || [0, 0, 0];
    const [hc, ac] = sideCols(r);
    const row = (l, a, b, f) => `<div class="ls"><b>${f ? f(a) : a}</b><span>${l}<i style="--hc:${hc};--ac:${ac};--p:${(a + b) ? (a / (a + b) * 100).toFixed(0) : 50}%"></i></span><b>${f ? f(b) : b}</b></div>`;
    return `<div class="lstats">${row('Shots', n(['goal', 'save', 'miss', 'block'], 0), n(['goal', 'save', 'miss', 'block'], 1))}${row('On target', n(['goal', 'save'], 0), n(['goal', 'save'], 1))}${row('xG', tl[1], tl[2], v => v.toFixed(2))}${row('Cards', n(['yellow', 'red'], 0), n(['yellow', 'red'], 1))}</div>`;
  }
  /** Match conditions: weather, crowd, and each side's tactical set-up. Older saved matches have none. */
  function condStrip(r) {
    const c = r.cond; if (!c) return '';
    const tac = t => t ? `${esc(t.press)} press, ${esc(t.line)} line, ${esc(t.tempo)} tempo, ${esc(t.width)}` : '';
    return `<div class="cond"><span>${esc(c.w)}, ${c.temp}&deg;C</span><span>${num(c.crowd)} crowd &middot; ${esc(c.atmosLabel)}${c.derby ? ' &middot; <b class="warn">Derby</b>' : ''}</span>${r.tac ? `<span><b>${esc(r.home.short)}</b> ${esc(r.style[0] || '')}: ${tac(r.tac[0])}</span><span><b>${esc(r.away.short)}</b> ${esc(r.style[1] || '')}: ${tac(r.tac[1])}</span>` : ''}</div>`;
  }
  function liveView() {
    const r = live.res, dur = T.liveMatchSeconds * 1000;
    const endM = r.et ? 120 : 90;
    const m = live.done ? 200 : Math.min(endM, Math.floor((Date.now() - live.t0) / dur * endM));
    live.m = m;
    const ev = r.events.filter(e => e.m <= m);
    const hs = ev.filter(e => e.t === 'goal' && e.side === 0).length, as = ev.filter(e => e.t === 'goal' && e.side === 1).length;
    const U = r.user;
    // real time since an event's minute: animations keep their place although the view redraws four times a second
    const ago = e => Date.now() - (live.t0 + e.m / endM * dur);
    // your rating as the match goes: built from your own events, settling on the final mark at full time
    let myRating = '';
    if (U && (U.mins > 0)) {
      const on = U.on > 0 ? U.on : 0;
      if (m >= on) {
        const mine = ev.filter(e => e.pid === 'U');
        const g = ev.filter(e => e.t === 'goal' && e.pid === 'U').length, a = ev.filter(e => e.t === 'goal' && e.ast === 'U').length;
        const prov = 6.2 + g * 1.0 + a * 0.6 + mine.filter(e => e.t === 'skill' || e.t === 'save').length * 0.15 - mine.filter(e => e.t === 'yellow').length * 0.3 - mine.filter(e => e.t === 'red').length * 1.3 - mine.filter(e => e.t === 'error').length * 0.6 - mine.filter(e => e.t === 'miss').length * 0.08;
        const k = live.done ? 1 : Math.min(1, Math.max(0, (m - on) / Math.max(1, endM - on)));
        const v = live.done ? U.rating : clamp(prov + (U.rating - prov) * k * 0.6, 3.5, 10);
        myRating = `<div class="myr">Your rating <b style="color:${rtCol(v)}">${v.toFixed(1)}</b></div>`;
      } else myRating = '<div class="myr">On the bench</div>';
    } else if (U) myRating = '<div class="myr">Unused substitute</div>';
    // the goal moment: a flash across the scorebug in the scoring side's colours
    let fx = '';
    const lastGoal = !live.done && ev.filter(e => e.t === 'goal').pop();
    if (lastGoal && ago(lastGoal) < 3200) {
      const t = lastGoal.side === 0 ? r.home : r.away, col = t.col ? t.col[0] : '#3d8bff', mineGoal = lastGoal.pid === 'U';
      fx = `<div class="goalfx ${mineGoal ? 'mine' : ''}" style="--gc:${col};--gk:${inkOn(col)};animation-delay:-${Math.max(0, ago(lastGoal)).toFixed(0)}ms"><b>${mineGoal ? 'YOU SCORE!' : 'GOAL!'}</b><span>${esc(scorerName(r, lastGoal.pid))} ${lastGoal.m}' &middot; ${esc(t.name)}</span></div>`;
    }
    const feed = ev.slice().reverse().slice(0, 40).map((e, i) => { const a = i < 3 ? ago(e) : 9999; return `<li class="e-${e.t} ${e.pid === 'U' || (U && e.text && e.text.includes(S.user.ln)) ? 'me' : ''} ${a < 700 ? 'new' : ''}"${a < 700 ? ` style="animation-delay:-${Math.max(0, a).toFixed(0)}ms"` : ''}><span class="min">${e.m}'</span>${evIcon(e.t)}<span>${esc(e.text)}</span></li>`; }).join('');
    const shot = !live.done && ev.filter(e => ['goal', 'save', 'miss', 'block'].includes(e.t)).pop();
    const status = live.done ? (r.pens ? `Penalties ${r.pens[0]}-${r.pens[1]}` : r.et ? 'After extra time' : 'Full time') : m >= 45 && m < 46 ? 'Half time' : m + "'";
    return `<div class="live">${scorebug(r, m, live.done ? r.hs : hs, live.done ? r.as : as, status, !live.done, fx)}
      ${condStrip(r)}${myRating}${liveStats(r, live.done ? 200 : m)}
      <div class="grid g2">${card('Live commentary', `<ul class="feed">${feed}</ul>`)}<div>${card('Pitch', Art.pitch(r, m, shot ? { last: shot, ago: ago(shot) } : null))}${card('Momentum', momentum(r, live.done ? (r.et ? 120 : 90) : m))}${card('xG race', Art.xgChart(r, m))}</div></div>
      <div class="c">${live.done ? B('closeLive', '', 'Full match report', 'primary big') : B('skipLive', '', 'Skip to full time', 'ghost big')}</div></div>`;
  }
  function matchReport(r) {
    const st = r.stats, U = r.user;
    const row = (l, a, b, fmt) => `<div class="srow"><b>${fmt ? fmt(a) : a}</b><span>${l}</span><b>${fmt ? fmt(b) : b}</b><div class="sbar"><i style="width:${(a + b) ? a / (a + b) * 100 : 50}%;background:${Art.lum(r.home.col[0]) < .12 ? '#8fa6d9' : r.home.col[0]}"></i></div></div>`;
    const stats = row('Possession %', st.poss[0], st.poss[1]) + row('xG', st.xg[0], st.xg[1], v => v.toFixed(2)) + row('Shots', st.shots[0], st.shots[1]) + row('On target', st.sot[0], st.sot[1]) + row('Passes', st.passes[0], st.passes[1]) + row('Pass accuracy %', st.passAcc[0], st.passAcc[1]) + row('Corners', st.corners[0], st.corners[1]) + row('Fouls', st.fouls[0], st.fouls[1]) + row('Yellow cards', st.yel[0], st.yel[1]) + row('Red cards', st.red[0], st.red[1]) + row('Offsides', st.off[0], st.off[1]) + row('Saves', st.saves[0], st.saves[1]);
    const lu = r.lineups.map((l, i) => `<div><h4>${esc(i ? r.away.name : r.home.name)} <small>${esc(l.form)} &middot; ${esc(l.mgr || '')}</small></h4><table class="tbl"><tbody>${l.xi.map(p => `<tr class="${p.user ? 'me' : ''}"><td>${p.pos}</td><td class="l">${esc(p.name)}${p.g ? ' ' + Art.icon('ball', 11).repeat(Math.min(p.g, 4)) : ''}${p.subOn ? ` <small>(on ${p.subOn}')</small>` : ''}</td><td style="color:${rtCol(p.rating || 6.5)}">${p.rating ? p.rating.toFixed(1) : '-'}</td></tr>`).join('')}</tbody></table><small class="muted">Bench: ${l.bench.map(p => esc(p.name) + (p.user ? ' (you)' : '')).join(', ')}</small></div>`).join('');
    const you = U ? kv([['Minutes', U.mins], ['Rating', `<b style="color:${rtCol(U.rating)}">${U.rating.toFixed(1)}</b>${U.motm ? ' <b class="gold">Man of the match</b>' : ''}`], ['Goals / assists', `${U.goals} / ${U.assists}`], ['Shots (on target)', `${U.shots} (${U.sot})`], ['xG', U.xg.toFixed(2)], ['Key passes', U.keyPasses], ['Passes', `${U.passOk}/${U.passes}`], ['Dribbles won', `${U.dribblesWon}/${U.dribbles}`], ['Tackles / interceptions', `${U.tackles} / ${U.interceptions}`], S.user.pos === 'GK' ? ['Saves', U.saves] : null, ['Fouls', U.fouls], ['Cards', (U.yellow ? 'Yellow ' : '') + (U.red ? 'Red' : '') || 'None'], U.errors ? ['Errors leading to goal', U.errors] : null]) : '<p class="muted">You were not involved.</p>';
    return `${B('go', 'match', 'Back to Match Centre', 'ghost sm')}${scorebug(r, 200, r.hs, r.as, r.pens ? `Penalties ${r.pens[0]}-${r.pens[1]}` : r.et ? 'After extra time' : 'Full time', false)}
      <p class="c muted">${fmtDate(r.day)} &middot; Player of the match: <b class="gold">${esc(r.motm)}</b></p>${condStrip(r)}
      <div class="grid g3">${card('Your performance', you + (r.paper ? `<h4 class="sub">Paper ratings</h4>` + r.paper.map(x => `<div class="dec"><div><b>${esc(x.outlet)}</b><small>${esc(x.line)}</small></div><b class="pr" style="color:${rtCol(x.r)}">${x.r}</b></div>`).join('') : ''))}${card('Match stats', stats)}<div>${card('Shot map', Art.pitch(r))}${card('Momentum', momentum(r, r.et ? 120 : 90))}${card('xG race', Art.xgChart(r))}</div></div>
      <div class="grid g2">${card('Lineups and ratings', `<div class="grid g2">${lu}</div>`)}${card('Key events', `<ul class="feed">${r.events.filter(e => !['miss', 'block', 'offside', 'skill'].includes(e.t)).map(e => `<li class="e-${e.t} ${e.pid === 'U' ? 'me' : ''}"><span class="min">${e.m}'</span>${evIcon(e.t)}<span>${esc(e.text)}</span></li>`).join('')}</ul>`)}</div>`;
  }

  // -------- Training
  screens.training = () => {
    const u = S.user, allowed = Player.sessionsAllowed();
    const sessOpts = k => Object.entries(Player.SESSIONS).filter(([id]) => u.pos === 'GK' || id !== 'goalkeeping').map(([id, s]) => `<option value="${id}" ${k === id ? 'selected' : ''}>${esc(s.label)}</option>`).join('');
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const plan = days.map((d, i) => `<div class="pday"><b>${d}</b><select data-a="plan" data-k="${i}">${sessOpts(u.plan[i])}</select><small>${esc((Player.SESSIONS[u.plan[i]] || {}).desc || '')}</small></div>`).join('');
    const ls = u.lastSession;
    const diffs = Object.keys(u.attrs).map(k => [k, u.attrs[k] - (u.lastMonthAttrs || u.attrs)[k]]).filter(d => Math.abs(d[1]) >= 0.05).sort((a, b) => b[1] - a[1]);
    const staff = Data.STAFF.map(s => `<div class="dec"><div><b>${esc(s.name)}</b><small>${esc(s.desc)} &middot; ${money(s.wage)}/month</small></div>${B('hire', s.id, u.staff.includes(s.id) ? 'Let go' : 'Hire', u.staff.includes(s.id) ? 'ghost sm' : 'sm')}</div>`).join('');
    return `<div class="grid g2">${card('Weekly plan', `${u.job > 0 ? `<p class="warn">You have a day job (${money(u.job)}/week). With work, you can only manage about ${allowed} proper sessions a week: plan rest days or risk burnout.</p>` : ''}<div class="plan">${plan}</div><p class="muted">Weekends are matches or rest. The day after a match is automatically recovery. While injured every day is rehab.</p>`)}
      <div>${card('Intensity', `<div class="opts row">${Object.entries(Player.INTENSITY).map(([k, v]) => `<button class="opt ${u.intensity === k ? 'on' : ''}" data-a="intensity" data-x="${k}"><b>${v.label}</b><small>Growth x${v.g}, fatigue x${v.f}, injury risk x${v.i}</small></button>`).join('')}</div>`)}
      ${card('Condition', kv([['Fitness', bar(100 - u.fatigue, 100, '#2fd67b') + ` ${Math.round(100 - u.fatigue)}%`], ['Match sharpness', bar(u.sharp, 100, '#4da3ff')], ['Tactical familiarity', bar(u.tact, 100, '#4dd4d4')], ['Last session', ls ? `${esc(Player.SESSIONS[ls.sess].label)} on ${shortDate(ls.day)}${ls.moved.length ? ': ' + ls.moved.map(k => Data.ATTR_LABEL[k]).join(', ') : ''}` : 'None yet'], ['Status', u.inj ? `<span class="bad">Injured (${esc(u.inj.name)}), ${u.inj.days} days. Rehab plan: ${u.inj.plan}</span>` : u.fatigue > 70 ? '<span class="warn">Exhausted: training gains halved, injury risk up</span>' : 'Ready']]))}</div></div>
      <div class="grid g2">${card('Progress this month', diffs.length ? diffs.slice(0, 14).map(([k, d]) => `<div class="attr"><span>${esc(Data.ATTR_LABEL[k])}</span>${bar(u.attrs[k], 100, attrCol(u.attrs[k]))}<b>${Math.floor(u.attrs[k])}</b><i class="${d > 0 ? 'up' : 'dn'}">${d > 0 ? '+' : ''}${d.toFixed(1)}</i></div>`).join('') : '<p class="muted">No measurable change yet this month.</p>')}${card('Personal staff', staff)}</div>`;
  };

  // -------- Transfers & contracts
  screens.transfers = () => {
    const u = S.user, tr = S.transfer, n = tr.neg, ag = Transfers.agent();
    let negHTML = '<p class="muted">No negotiation open. Offers arrive in your inbox; you can also ask the board for a new deal.</p>';
    if (n) {
      const cl = club(n.club), o = n.offer, a = n.ask;
      const f = (k, label, step, fmt) => `<tr><td class="l">${label}</td><td>${fmt ? fmt(o[k]) : o[k]}</td><td><input type="number" data-k="${k}" class="neg" value="${a[k]}" step="${step}" min="0"></td></tr>`;
      negHTML = `<div class="negh">${Art.crest(cl, 40)}<div><b>${esc(cl.name)}</b><small>${n.kind === 'renewal' ? 'Contract renewal' : n.kind === 'loan' ? 'Loan move' : n.kind === 'free' ? 'Free transfer' : 'Transfer, fee ' + money(n.fee)} &middot; Patience ${'|'.repeat(Math.max(0, n.patience))} &middot; Expires ${shortDate(n.expires)}</small></div></div>
        <table class="tbl neg"><thead><tr><th class="l">Term</th><th>Their offer</th><th>Your demand</th></tr></thead><tbody>
        ${f('wage', 'Wage per week', 50, money)}${f('years', 'Years', 1)}${f('signOn', 'Signing-on bonus', 1000, money)}${f('goal', 'Goal bonus', 100, money)}${f('assist', 'Assist bonus', 100, money)}${f('app', 'Appearance bonus', 100, money)}${f('loyalty', 'Loyalty bonus', 1000, money)}${f('clause', 'Release clause (0 = none)', 100000, money)}${f('image', 'Image rights %', 5)}
        <tr><td class="l">Squad role</td><td>${esc(o.role)}</td><td><select data-k="role" class="neg">${['Star player', 'Key player', 'First-team regular', 'Rotation player', 'Squad player', 'Prospect'].map(r => `<option ${a.role === r ? 'selected' : ''}>${r}</option>`).join('')}</select></td></tr></tbody></table>
        ${n.agreed ? '<p class="good">They have agreed to your terms. Sign to complete.</p>' : ''}
        <div class="btnrow">${B('counter', '', 'Send counter-offer', '', n.agreed ? 'disabled' : '')}${B('acceptNeg', '', n.agreed ? 'Sign agreed terms' : 'Accept their offer', 'primary')}${B('walkAway', '', 'Walk away', 'danger')}</div>
        ${n.log.length ? `<ul class="list small">${n.log.map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}`;
    }
    const interest = Object.entries(tr.interest).filter(([, v]) => v > 0.35).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([cid, v]) => { const cl = club(cid); return `<tr><td class="l">${Art.crest(cl, 18)} ${esc(cl.name)}</td><td>${esc(Data.LEAGUES[cl.country][cl.tier === 1 ? 'top' : 'lower'] && cl.tier === 1 ? Data.LEAGUES[cl.country].top : S.leagues[cl.lg] ? S.leagues[cl.lg].name : '')}</td><td>${bar(v * 100, 100, v > T.interestThreshold ? '#2fd67b' : '#e2c541')}</td><td>${v > T.interestThreshold + 0.15 ? 'Ready to bid' : v > T.interestThreshold ? 'Strong' : v > 0.5 ? 'Monitoring' : 'Scouting'}</td></tr>`; }).join('');
    const agents = tr.agents.map(a => `<div class="dec"><div><b>${esc(a.name)}</b> <span class="pill">${esc(a.style)}</span><small>${esc(Transfers.AGENT_STYLES[a.style].desc)} Commission ${Math.round(a.fee * 100)}%. Needs fame ${a.minFame}+. ${esc(a.ambition || '')}</small></div>${B('agent', a.id, tr.agent === a.id ? 'Release' : 'Sign', tr.agent === a.id ? 'ghost sm' : 'sm')}</div>`).join('');
    const hist = (tr.hist || []).slice().reverse().map(h => `<li><b>${esc(h.from)}</b> to <b>${esc(h.to)}</b> <small>${seasonLabel(h.season)} &middot; ${h.kind === 'renewal' ? 'new contract' : h.kind === 'loan' ? 'loan' : h.kind === 'free' ? 'free transfer' : money(h.fee)}</small></li>`).join('');
    return `<div class="grid g2">${card('Negotiation', negHTML, n ? 'hot' : '')}
      <div>${card('Your situation', kv([['Market value', money(Transfers.userValue())], ['Club', u.club ? esc(club(u.club).name) : 'Free agent'], ['Contract', u.contract ? `${money(u.contract.wage)}/week until 30 Jun ${u.contract.end + 1}` : 'None'], ['Release clause', u.contract && u.contract.clause ? money(u.contract.clause) : 'None'], ['Transfer window', Transfers.inWindow() ? '<b class="good">Open</b>' + (Transfers.deadlineDay() ? ' <b class="bad">DEADLINE DAY</b>' : '') : 'Closed (opens 1 July and 1 January)'], ['Transfer listed', tr.listed ? 'Yes, by request' : 'No'], ['Agent', ag ? `${esc(ag.name)} (${esc(ag.style)})` : 'None: clubs deal with you directly']]) +
        `<div class="btnrow">${!u.club ? B('findClub', '', 'Look for a club', 'primary', n ? 'disabled' : '') : ''}${B('askRenewal', '', 'Ask for a new contract', '', !u.club || n ? 'disabled' : '')}${B('reqTransfer', '', 'Hand in a transfer request', 'danger', !u.club || tr.listed || u.youth ? 'disabled' : '')}</div>`)}
      ${card('Clubs interested', interest ? `<table class="tbl"><tbody>${interest}</tbody></table>` : '<p class="muted">Nobody is watching yet. Perform, and they will come.</p>')}</div></div>
      <div class="grid g2">${card('Agents', agents)}${card('Transfer history', hist ? `<ul class="list">${hist}</ul>` : '<p class="muted">No moves yet.</p>')}</div>`;
  };

  // -------- Inbox
  screens.inbox = () => {
    const list = S.inbox;
    const sel = list.find(m => m.id === view.inboxSel) || list.find(m => !m.done && m.choices) || list[0];
    if (sel && !sel.read) { sel.read = true; }
    const items = list.slice(0, 120).map(m => `<div class="mail ${m === sel ? 'on' : ''} ${!m.read ? 'unread' : ''} ${!m.done && m.choices ? 'pending' : ''}" data-a="inboxSel" data-x="${m.id}"><b>${esc(m.subj)}</b><small>${esc(m.from)} &middot; ${ago(m.day)}</small></div>`).join('');
    let det = '<p class="muted">Empty.</p>';
    if (sel) det = `<h2>${esc(sel.subj)}</h2><p class="muted">From ${esc(sel.from)} &middot; ${fmtDate(sel.day)}${sel.expires && !sel.done ? ' &middot; <b class="warn">Decide by ' + shortDate(sel.expires) + '</b>' : ''}</p><p class="body">${esc(sel.body)}</p>
      ${sel.choices ? `<div class="choices">${sel.choices.map((c, i) => `<button class="choice ${sel.picked === i ? 'picked' : ''}" data-a="choose" data-x="${sel.id}|${i}" ${sel.done ? 'disabled' : ''}><b>${esc(c.label)}</b>${c.hint ? `<small>${esc(c.hint)}</small>` : ''}</button>`).join('')}</div>` : ''}
      ${sel.result ? `<div class="result">${esc(sel.result)}</div>` : ''}${sel.link ? B('go', sel.link, 'Open ' + (NAV.find(n => n[0] === sel.link) || [0, sel.link])[1], 'primary') : ''}`;
    return `<div class="inbox"><div class="mlist">${B('markRead', '', 'Mark all read', 'ghost sm')}${items}</div><div class="mdet card">${det}</div></div>`;
  };

  // -------- News
  screens.news = () => {
    S.unreadNews = 0;
    const f = view.news;
    const filt = { all: () => true, me: n => (n.tags || []).includes('user'), transfer: n => n.type === 'transfer' || (n.tags || []).includes('transfer'), match: n => n.type === 'match' || n.type === 'opinion' || n.type === 'analysis', gossip: n => n.type === 'gossip' || n.type === 'controversy', world: n => !(n.tags || []).includes('user') }[f];
    const tabs = [['all', 'All'], ['me', 'About you'], ['transfer', 'Transfers'], ['match', 'Matches & opinion'], ['gossip', 'Gossip & scandal'], ['world', 'World football']].map(([k, l]) => `<button class="tab ${f === k ? 'on' : ''}" data-a="newsTab" data-x="${k}">${l}</button>`).join('');
    const cons = S.media.cons.slice().reverse().slice(0, 8).map(c => `<div class="dec"><div><b>${esc(c.title)}</b><small>${esc(c.cause)} &middot; ${c.stage === 'open' ? '<b class="bad">Live, heat ' + Math.round(c.heat) + '</b>' : 'Closed' + (c.resp ? ' (' + esc(c.resp) + ')' : '')} &middot; ${shortDate(c.day)}</small></div></div>`).join('');
    const js = S.media.journalists.slice().sort((a, b) => b.rel - a.rel).map(j => `<tr><td class="l">${Art.person(j.name, 22)} ${esc(j.name)}</td><td>${esc(outletName(j.outlet))}</td><td>${esc(j.beat)}</td><td style="color:${relCol(j.rel)}">${Math.round(j.rel)}</td><td><small>${j.mem.length ? esc(j.mem[j.mem.length - 1].text || j.mem[j.mem.length - 1]) : ''}</small></td></tr>`).join('');
    return `<div class="tabs">${tabs}</div><div class="grid g3"><div class="span2">${S.news.filter(filt).slice(0, 60).map(newsItem).join('') || '<p class="muted">Nothing here yet.</p>'}</div>
      <div>${card('How to read the press', `<p class="muted">Every story carries the outlet's confidence: <br>${['confirmed', 'reliable', 'rumour', 'speculation', 'gossip'].map(credBadge).join(' ')}<br>Rumours can be wrong; when a story is settled, the rumours on it stop.</p>`)}${card('Controversies', cons || '<p class="muted">Clean record.</p>')}${card('Journalists', `<table class="tbl small"><tbody>${js}</tbody></table>`)}</div></div>`;
  };

  // -------- Social
  screens.social = () => {
    const so = S.social, t = view.social;
    const plats = Data.PLATFORMS.map(p => `<div class="plat"><b>${esc(p.name)}</b><span>${num(so.followers[p.id])}</span><small>${esc(p.kind)}</small></div>`).join('');
    const tabs = [['posts', 'Your posts'], ['compose', 'New post'], ['feed', 'Feed'], ['dms', `Messages${so.dms.filter(d => d.unread).length ? ' (' + so.dms.filter(d => d.unread).length + ')' : ''}`]].map(([k, l]) => `<button class="tab ${t === k ? 'on' : ''}" data-a="socialTab" data-x="${k}">${l}</button>`).join('');
    let body = '';
    if (t === 'compose') {
      const kinds = Object.entries(Social.KINDS).map(([k, v]) => { const bl = Social.blocked(k); return `<option value="${k}" ${bl ? 'disabled' : ''}>${esc(v.label)}${bl ? ' - ' + esc(bl) : ''}${v.risky ? ' (risky)' : ''}</option>`; }).join('');
      body = card('Compose', `<div class="frow"><label>Post type<select id="pk">${kinds}</select></label><label>Platform<select id="pp">${Data.PLATFORMS.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select></label></div><label>Caption (optional, words matter: fans and journalists read them)<input id="pc" maxlength="140" placeholder="Leave empty for an automatic caption"></label><div class="btnrow">${B('post', '', Art.icon('camera', 14) + ' Publish', 'primary')}</div><p class="muted">Each platform suits different content. Risky posts can start controversies. Sponsors watch what you post. Three posts a day at most.</p>`);
    } else if (t === 'feed') {
      body = so.feed.map(f => `<div class="post">${Art.person(f.who, 34)}<div><b>${esc(f.who)}</b> <span class="pill">${esc(f.kind)}</span><p>${esc(f.text)}</p><div class="btnrow">${B('likeFeed', f.id, Art.icon('heart', 13) + ' ' + num(f.likes), f.liked ? 'on sm' : 'ghost sm', f.liked ? 'disabled' : '')}${B('commentFeed', f.id + '|nice', 'Comment', 'ghost sm', f.commented ? 'disabled' : '')}${B('commentFeed', f.id + '|banter', 'Banter', 'ghost sm', f.commented ? 'disabled' : '')}${f.whoId && f.kind !== 'creator' ? B('follow', JSON.stringify([f.whoId, f.who, f.kind]), so.following.some(x => x.id === f.whoId) ? 'Unfollow' : 'Follow', 'ghost sm') : ''}</div></div></div>`).join('') || '<p class="muted">Your feed is empty.</p>';
      body = card('Feed', body, '', B('refreshFeed', '', 'Refresh', 'ghost sm')) + (so.following.length ? card('Following', so.following.map(f => `<span class="pill">${esc(f.name)} ${B('follow', JSON.stringify([f.id, f.name, f.kind]), 'x', 'ghost xs')}</span>`).join(' ')) : '');
    } else if (t === 'dms') {
      body = card('Direct messages', so.dms.map(d => `<div class="dm ${d.unread ? 'unread' : ''}"><b>${esc(d.from)}</b> <span class="pill">${esc(d.fromKind)}</span>${d.msgs.map(m => `<p class="${m.me ? 'me' : ''}">${esc(m.text)}</p>`).join('')}${d.opts ? `<div class="btnrow">${d.opts.choices.map((c, i) => B('dmReply', d.id + '|' + i, esc(c.label), 'sm')).join('')}</div>` : ''}</div>`).join('') || '<p class="muted">No messages.</p>');
    } else {
      body = so.posts.map(p => `<div class="post me">${Art.avatar(S.user.look, 34, kitOf(), S.user.shirt)}<div><b>${esc(Data.PLATFORMS.find(x => x.id === p.plat).name)}</b> <span class="pill">${esc(p.label)}</span> ${p.viral ? '<span class="pill hot">VIRAL</span>' : ''}<small> ${ago(p.day)}</small><p>${esc(p.caption)}</p><small class="muted">${num(p.likes)} likes &middot; ${num(p.views)} views &middot; +${num(p.gain || 0)} followers</small>
        <ul class="comments">${p.comments.map((c, i) => `<li><b>${esc(c.who)}</b> ${esc(c.text)} <small>${num(c.likes || 0)}</small>${c.reply ? `<div class="reply">You: ${esc(c.reply)}</div>` : `<span class="rbtns">${['thanks', 'joke', 'clap'].map(h => B('reply', `${p.id}|${i}|${h}`, { thanks: 'Thank', joke: 'Joke', clap: 'Clap back' }[h], 'ghost xs')).join('')}</span>`}</li>`).join('')}</ul></div></div>`).join('') || '<p class="muted">You have not posted anything yet.</p>';
      body = card('Your posts', body);
    }
    const trends = so.trends.map(tr => `<li><b>${esc(tr.tag)}</b><small>${Math.round(tr.heat)}</small></li>`).join('');
    return `<div class="plats">${plats}<div class="plat"><b>Total</b><span>${num(Social.totalFollowers())}</span><small>Sentiment: ${sentLabel(so.sent)}</small></div></div><div class="tabs">${tabs}</div><div class="grid g3"><div class="span2">${body}</div>${card('Trending', trends ? `<ol class="list">${trends}</ol>` : '<p class="muted">Nothing about you is trending.</p>')}</div>`;
  };

  // -------- Finances
  screens.finance = () => {
    const f = S.fin, u = S.user;
    const tx = f.tx.slice(0, 40).map(t => `<tr><td>${shortDate(t.day)}</td><td class="l">${esc(t.desc)}</td><td><small>${esc(t.cat)}</small></td><td class="${t.amt >= 0 ? 'good' : 'bad'}">${t.amt >= 0 ? '+' : ''}${money(t.amt)}</td></tr>`).join('');
    const inv = Data.INVESTMENTS.map(i => `<div class="dec"><div><b>${esc(i.name)}</b><small>${esc(i.desc)} &middot; Holding: <b>${money(f.invest[i.id] || 0)}</b></small></div><div class="btnrow">${B('invest', i.id + '|10000', '+10k', 'sm')}${B('invest', i.id + '|100000', '+100k', 'sm')}${B('invest', i.id + '|1000000', '+1m', 'sm')}${B('invest', i.id + '|-1e12', 'Sell all', 'ghost sm', f.invest[i.id] ? '' : 'disabled')}</div></div>`).join('');
    const biz = Data.BUSINESSES.map(b => { const own = f.biz.find(x => x.id === b.id); return `<div class="dec"><div><b>${esc(own ? own.name : b.name)}</b><small>${esc(b.desc)} &middot; ${own ? 'Valued ' + money(own.val) + (own.last ? ', last month ' + money(own.last) : '') : 'Costs ' + money(b.cost)}</small></div>${own ? B('sellBiz', b.id, 'Sell', 'ghost sm') : B('startBiz', b.id, 'Start', 'sm')}</div>`; }).join('');
    const deals = Life.sponsorDeals().map(d => `<div class="dec"><div><b>${esc(d.brand)}</b> <span class="pill">${esc(d.cat)}</span><small>${money(d.fee)}/year until ${shortDate(d.until)} &middot; posts ${d.postsDone}/${d.posts} &middot; satisfaction ${Math.round(d.sat)}%${d.ambassador ? ' &middot; ambassador' : ''}</small></div>${B('promo', d.brand, 'Attend promo event', 'sm')}</div>`).join('');
    return `<div class="grid g3">${card('Bank', `<div class="bigovr"><b class="${f.bal < 0 ? 'bad' : ''}">${money(f.bal)}</b><small>Balance</small></div>${kv([['Weekly wage', u.contract ? money(u.contract.wage) : '-'], u.job ? ['Day job', money(u.job) + '/week'] : null, ['Tax rate', Math.round(Life.taxRate() * 100) + '%'], ['Career earnings', money(u.career.earnings)], ['Earned (all time)', money(f.earned)], ['Spent (all time)', money(f.spent)], ['Marketability', Math.round(Life.marketability())]])}`)}
      ${card('Sponsorships', (deals || '<p class="muted">No deals. Brands come to players with fame, form and a clean image.</p>') + `<div class="btnrow">${B('sigBoots', '', 'Launch signature boots', 'ghost sm', u.flags.sigBoots ? 'disabled' : '')}</div>`)}
      ${card('Investments', inv)}</div><div class="grid g2">${card('Businesses', biz)}${card('Transactions', `<table class="tbl small"><tbody>${tx}</tbody></table>`)}</div>`;
  };

  // -------- Lifestyle
  screens.lifestyle = () => {
    const u = S.user, free = Life.eveningFree();
    const acts = [['restaurant', 'Dinner out', 'Relax, maybe get photographed.'], ['restaurant|quiet', 'Quiet dinner', 'Low-key venue, fewer cameras.'], ['nightlife', 'Night out', 'Fun, tiring, risky the night before a game.'], ['event', 'Celebrity event', 'Fame, networking, maybe romance.'], ['shopping', 'Shopping', 'Treat yourself.'], ['charity', 'Charity visit', 'Reputation and goodwill.'], ['family', 'Family dinner', 'Your family will remember it.'], ['rest', 'Night in', 'Recover. Nobody writes about it.'],
      ['film', 'Study match film', 'Tactical understanding and reading of the game.'], ['recovery', 'Ice bath and yoga', 'Clears fatigue faster than a night in.'], ['golf', 'Golf with teammates', 'Dressing-room bonds.'], ['stream', 'Stream video games', 'Followers and fun. Mind your temper.'],
      ['clinic', 'Kids\u2019 coaching clinic', 'Reputation and fans. Tiring.'], ['podcast', 'Podcast guest', 'Fame. Risky with poor media skill.'], ['mentor', 'Mentor a youngster', 'Helps a young teammate grow. Leadership. Only at ' + T.adviceAge + '+.'], ['veteran', 'Dinner with a senior pro', 'Learn from a team-mate 30 or older. Composure and decisions.'], ['language', 'Language lesson', 'Settle in abroad. Six lessons to get fluent.'], ['chef', 'Private chef night', 'Stamina and natural fitness, a little.'],
      ['drills', u.pos === 'GK' ? 'Extra goalkeeping drills' : 'Extra shooting drills', 'Technique, a little. Tiring.'], ['psych', 'Sports psychologist', 'Confidence and composure.'], ['boxing', 'Boxing class', 'Strength and aggression.'], ['dance', 'Dance class', 'Agility and balance.'], ['chess', 'Chess night', 'Decisions, concentration, vision.'], ['scout', 'Scout the next opponent', 'Watch them from the stands. Tactical understanding.'],
      ['date', 'Date night', 'Time with your partner.'], ['callhome', 'Video call home', 'Family, and morale when abroad.'], ['signing', 'Fan signing session', 'Fans and a fee. A little tiring.'], ['karaoke', 'Karaoke with team-mates', 'Bonds. Might get filmed.'], ['cook', 'Cook at home', 'Cheap and healthy, if it works.'], ['hospital', 'Children\u2019s hospital visit', 'Reputation and morale.'],
      ['studio', 'Recording studio', 'Fame. The critics may laugh.'], ['cinema', 'Cinema night', 'Switch off.'], ['fishing', 'Fishing trip', 'Rest and calm.']].filter(([k]) => Life.eveningOk(k.split('|')[0]));
    const shop = Data.SHOP.map(i => { const own = u.owned.includes(i.id); return `<div class="dec"><div><b>${esc(i.name)}</b> <span class="pill">${esc(i.cat)}</span><small>${money(i.price)}${i.upkeep ? ' &middot; upkeep ' + money(i.upkeep) + '/month' : ''}</small></div>${own ? B('sell', i.id, 'Sell', 'ghost sm') : B('buy', i.id, 'Buy', 'sm')}</div>`; }).join('');
    const dests = ['home with family', 'Dubai', 'Ibiza', 'the Maldives', 'Los Angeles', 'the Alps'];
    return `<div class="grid g3">${card('Tonight', `<p>${free ? '<b class="good">Your evening is free.</b>' : 'Tonight: <b>' + esc(S.life.eveningWhat) + '</b>. One plan per evening.'}</p><div class="opts">${acts.map(([k, l, d]) => `<button class="opt" data-a="activity" data-x="${k}" ${free ? '' : 'disabled'}><b>${l}</b><small>${d}</small></button>`).join('')}</div>`)}
      ${card('Holiday', `<p class="muted">Up to 7 days, only when there is no match in the next 3 days. Mid-season trips cost sharpness and trust.</p><div class="opts">${dests.map(d => `<button class="opt" data-a="holiday" data-x="${esc(d)}"><b>${esc(d[0].toUpperCase() + d.slice(1))}</b></button>`).join('')}</div>`)}
      ${card('Barber', `<div class="barber">${Art.avatar(u.look, 84, kitOf(), u.shirt)}<div class="grow">
        <label>Hairstyle <select data-a="barber" data-k="hair">${Art.HAIRS.map((h, i) => `<option value="${i}" ${(u.look.hair || 0) === i ? 'selected' : ''}>${esc(h)}</option>`).join('')}</select></label>
        <label>Hair colour <select data-a="barber" data-k="hairColor">${['Black', 'Dark brown', 'Brown', 'Light brown', 'Blond', 'Grey', 'Red'].map((h, i) => `<option value="${i}" ${(u.look.hairColor || 0) === i ? 'selected' : ''}>${h}</option>`).join('')}</select></label>
        <label>Facial hair <select data-a="barber" data-k="beard">${Art.BEARDS.map((h, i) => `<option value="${i}" ${(u.look.beard || 0) === i ? 'selected' : ''}>${esc(h)}</option>`).join('')}</select></label></div></div><p class="muted">Free, and it shows straight away on your avatar.</p>`)}
      ${card('Identity', (() => { Places.today(); const hb = Object.keys(Places.HOBBIES).filter(k => Places.lvl(k)).map(k => Places.HOBBIES[k] + ' ' + Places.lvl(k)).join(', '); const dec = u.decor || {}; const dn = id => (Places.DECOR.find(x => x.id === id) || {}).name; return kv([['Style', esc(Places.styleOf()) + ' <small>(' + esc((Places.CLOTHES.find(c => c.id === u.outfit) || {}).name || '') + ')</small>'], ['Wardrobe', (u.wardrobe || []).length + ' outfits'], ['Into', esc(Places.favourites().join(', ') || 'Nothing yet: what you do in town shapes this')], ['Hobbies', esc(hb || 'None yet')], ['Home', esc([dn(dec.wall), dn(dec.bed), dn(dec.rug), dn(dec.poster)].concat((dec.extra || []).map(dn)).filter(Boolean).join(', ') || 'Bare walls')]]) + '<p class="muted">Change clothes at your wardrobe, buy them and things for your home at the Shopping centre. Go out to do it.</p>'; })(), '', B('town', '', 'Go out', 'ghost sm'))}
      ${card('Wellbeing', kv([['Morale', bar(u.morale, 100, '#e2c541')], ['Privacy', bar(u.privacy, 100, '#8fa6d9')], ['Fame', bar(u.fame, 100, '#c77dff')], ['Owned', u.owned.length ? u.owned.map(id => esc((Data.SHOP.find(s => s.id === id) || {}).name || id)).join(', ') : 'Nothing yet'], ['Home', u.home ? esc(u.home) : 'Club-provided flat'], ['Swapped shirts', u.shirts && u.shirts.length ? u.shirts.length + ': ' + u.shirts.slice(0, 4).map(x => esc(x.n)).join(', ') + (u.shirts.length > 4 ? '\u2026' : '') : 'None yet']]))}</div>${card('Luxury shop', `<div class="grid g2">${shop}</div>`)}`;
  };

  // -------- Phone
  screens.phone = () => {
    People.ensure();
    const th = Object.entries(S.phone.threads).map(([cid, t]) => ({ c: S.chars.find(x => x.id === cid), t })).filter(x => x.c && x.t.length).sort((a, b) => b.t[b.t.length - 1].day - a.t[a.t.length - 1].day);
    const sel = arg && S.chars.find(x => x.id === arg) ? arg : th[0] && th[0].c.id;
    People.markRead();
    const list = th.slice(0, 30).map(x => { const m = x.t[x.t.length - 1], open = x.t.some(y => y.choices && !y.done); return `<button class="opt ${x.c.id === sel ? 'on' : ''}" data-a="go" data-x='${JSON.stringify(['phone', x.c.id])}'><b>${esc(x.c.name)}</b>${open ? ' <span class="pill hot">reply</span>' : ''}<small>${m.from === 'me' ? 'You: ' : ''}${esc(m.text.slice(0, 70))}</small></button>`; }).join('') || '<p class="muted">No messages yet. People text first sometimes; you can text anyone in Contacts.</p>';
    let conv = '<p class="muted">Pick a conversation.</p>';
    if (sel) {
      const c = S.chars.find(x => x.id === sel), t = People.thread(sel).slice(-14);
      const open = t.filter(m => m.choices && !m.done).pop();
      conv = `<p><b>${esc(c.name)}</b> <span class="pill">${esc(c.role)}</span>${c.job ? ` <small>${esc(c.job)}</small>` : ''}</p><div class="chat">${t.map(m => `<div class="msg ${m.from === 'me' ? 'me' : ''}">${esc(m.text)}<small>${shortDate(m.day)}</small></div>`).join('') || '<p class="muted">No messages yet.</p>'}</div>
        ${open ? `<div class="btnrow">${open.choices.map(ch => B('phAns', sel + '|' + open.id + '|' + ch.k, esc(ch.label), 'sm')).join('')}</div>` : ''}
        <div class="btnrow">${B('phText', sel, 'Text them', 'ghost sm')}</div>
        <p class="muted">Invite ${esc(c.name.split(' ')[0])}:</p><div class="btnrow">${People.proposals(sel).map(p => B('phInvite', sel + '|' + p.k + '|' + p.day + '|' + p.t, esc(p.label[0].toUpperCase() + p.label.slice(1)) + ' &middot; ' + esc(p.when), 'ghost sm')).join('') || '<small class="muted">No free slot this week.</small>'}</div>`;
    }
    const contacts = People.contacts().slice().sort((a, b) => b.rel - a.rel).map(c => `<tr><td class="l"><a data-a="go" data-x='${JSON.stringify(['phone', c.id])}'>${esc(c.name)}</a></td><td>${esc(c.role)}</td><td style="color:${relCol(c.rel)}">${Math.round(c.rel)}</td><td>${c.last != null ? ago(c.last) : ''}</td></tr>`).join('');
    const plans = People.upcoming().map(p => { const c = People.personOf(p); return `<li>${esc(People.when(p))}: ${esc(People.KINDS[p.kind].label)} with ${esc(c ? c.name : '?')} <small>${esc(Places.LOC[p.loc].name)}</small></li>`; }).join('') + Director.pending().map(a => `<li><b>${a.day === S.day ? 'Today' : Core.WD[Core.dateOf(a.day).wd]} ${Places.clockText(a.from)}\u2013${Places.clockText(a.to)}</b>: ${esc(Director.scene(a).title)} <small>${esc(Places.LOC[a.loc].name)}</small></li>`).join('');
    return `<div class="grid g3">${card('Messages', `<div class="opts col">${list}</div>`)}${card('Conversation', conv)}<div>${card('Plans', plans ? `<ul class="mem">${plans}</ul><p class="muted">Turn up in person: Go out and walk there around that time.</p>` : '<p class="muted">Nothing planned.</p>', '', B('town', '', 'Go out', 'ghost sm'))}${card('Contacts', contacts ? `<table class="tbl"><thead><tr><th class="l">Name</th><th>Who</th><th>Rel</th><th>Last</th></tr></thead><tbody>${contacts}</tbody></table>` : '<p class="muted">Nobody yet.</p>')}</div></div>`;
  };

  // -------- Relationships
  screens.relations = () => {
    const chars = S.chars.map(c => `<div class="rel">${Art.person(c.name, 42)}<div class="grow"><b>${esc(c.name)}</b> <span class="pill">${esc(c.role)}</span>${c.status ? ` <span class="pill">${esc(c.status)}</span>` : ''}<small>${esc(c.pers || '')}${c.bday ? ' &middot; birthday ' + c.bday[1] + ' ' + Core.MONTHS[c.bday[0] - 1] : ''}</small>${bar(c.rel + 100, 200, relCol(c.rel))}
      ${c.goal && !c.goal.done ? `<p class="goal">${Art.icon('alert', 12)} ${esc(c.goal.desc)}${c.goal.need > 1 ? ` (${c.goal.have}/${c.goal.need})` : ''}${c.goal.amount ? ' &middot; ' + money(c.goal.amount) : ''}</p>` : ''}
      <ul class="mem">${(c.mem || []).slice(0, 3).map(m => `<li>${esc(m.text || m)} <small>${m.day != null ? shortDate(m.day) : ''}</small></li>`).join('')}</ul>
      <div class="btnrow">${B('interact', c.id + '|call', 'Call', 'ghost sm')}${B('interact', c.id + '|meet', 'Spend the evening', 'ghost sm')}${B('interact', c.id + '|gift', 'Gift', 'ghost sm')}${B('interact', c.id + '|tickets', 'Match tickets', 'ghost sm')}${c.goal && !c.goal.done ? B('interact', c.id + '|help', 'Help', 'sm') + B('interact', c.id + '|refuse', 'Say no', 'ghost sm') : ''}</div></div></div>`).join('');
    const mates = Life.teammates().sort((a, b) => b.rel - a.rel).map(t => `<tr><td class="l">${Art.person(t.name, 22)} ${esc(t.name)}</td><td>${t.pos}</td><td>${esc(t.pers || '')}</td><td style="color:${relCol(t.rel)}">${Math.round(t.rel)}</td><td><small>${t.mem && t.mem.length ? esc(t.mem[0].text || '') : ''}</small></td><td>${B('follow', JSON.stringify([t.id, t.name, 'teammate']), S.social.following.some(x => x.id === t.id) ? 'Unfollow' : 'Follow', 'ghost xs')}</td></tr>`).join('');
    const rv = Rivals.list().map(x => `<div class="rel">${Art.person(x.p.fn + ' ' + x.p.ln, 36)}<div class="grow"><b>${esc(x.p.fn + ' ' + x.p.ln)}</b> <span class="pill">${esc(Rivals.KIND[x.r.kind])}</span> <span class="pill">${esc(S.clubs[x.p.club] ? S.clubs[x.p.club].short : '')} &middot; ${x.p.pos} &middot; ${Math.round(x.p.ca)}</span>
      <small>${esc(x.label)} (${x.r.resp}) &middot; most your record earns: ${x.cap}</small>${bar(x.r.resp + 100, 200, relCol(x.r.resp))}<ul class="mem">${x.r.mem.slice(0, 2).map(m => `<li class="${m.d > 0 ? 'good' : m.d < 0 ? 'bad' : ''}">${esc(m.text)} <small>${shortDate(m.day)}</small></li>`).join('')}</ul></div></div>`).join('');
    const rvCard = card('Rivals', rv ? rv + '<p class="muted">Respect is earned slowly: outplay them head to head and win trophies and big awards. It never rises above what your record earns.</p>' : '<p class="muted">No rivals yet. They appear once you play senior football.</p>');
    const bf = Beefs.list().map(({ b, p, stage, mate }) => `<div class="rel beef">${Art.person(p.fn + ' ' + p.ln, 36)}<div class="grow"><b>${esc(p.fn + ' ' + p.ln)}</b> <span class="pill ${b.heat >= 70 ? 'bad' : ''}">${esc(stage)}</span> <span class="pill">${mate ? 'Teammate' : esc(S.clubs[p.club] ? S.clubs[p.club].short : 'No club')} &middot; ${p.pos} &middot; ${Math.round(p.ca)}</span>
      <small>Heat ${b.heat} &middot; since ${shortDate(b.since)} &middot; rounds won ${b.won}, lost ${b.lost}</small>${bar(b.heat, 100, b.heat >= 70 ? '#e5383b' : b.heat >= 35 ? '#ff8a1e' : '#e2c541')}<ul class="mem">${b.log.slice(0, 3).map(m => `<li class="${m.d < 0 ? 'good' : m.d > 0 ? 'bad' : ''}">${esc(m.text)} <small>${shortDate(m.day)}</small></li>`).join('')}</ul>
      <div class="btnrow">${b.acted === S.day ? '<small class="muted">You answered him today. Again tomorrow.</small>' : B('beefAct', p.id + '|clap', 'Clap back', 'sm') + B('beefAct', p.id + '|ignore', 'Rise above it', 'ghost sm') + B('beefAct', p.id + '|reach', mate ? 'Clear the air' : 'Reach out privately', 'ghost sm')}</div></div></div>`).join('');
    const ended = (S.beefs && S.beefs.ended || []).slice(0, 3).map(e => `<li>${esc(e.name)}: ${e.how === 'squashed' ? 'squashed' : e.how === 'conceded' ? 'you won it' : 'cooled off'} <small>${shortDate(e.day)}</small></li>`).join('');
    const bfCard = card(`Beefs <span class="pill">${Beefs.list().length}/${Beefs.MAX}</span>`, (bf || '<p class="muted">Nobody has a problem with you right now. Rivals who don’t respect you, unhappy teammates, defenders you embarrass and banter that goes too far can all start one.</p>') + '<p class="muted">Clapping back wins fans and fame but turns up the heat (and the risk of a scandal). Rising above it cools things down. Reaching out can end it, more easily with leadership and media skill. Head-to-head games decide rounds; in matches you play, he will come looking for you.</p>' + (ended ? `<p><b>Over</b></p><ul class="mem">${ended}</ul>` : ''));
    const mm = S.mgrMem.slice(0, 14).map(m => `<li class="${m.d > 0 ? 'good' : 'bad'}">${esc(m.text)} <small>${esc(m.mgr)} &middot; ${shortDate(m.day)}</small></li>`).join('');
    return `<div class="grid g2"><div>${card('Family, friends and partner', chars)}${bfCard}${rvCard}</div><div>${card(`Dressing room <span class="pill">Chemistry ${Math.round(Life.teamChem())}</span>`, mates ? `<table class="tbl small"><tbody>${mates}</tbody></table>` : '<p class="muted">No teammates.</p>')}${card('What your managers remember', mm ? `<ul class="list">${mm}</ul>` : '<p class="muted">Nothing notable yet.</p>')}</div></div>`;
  };

  // -------- Club
  screens.club = () => {
    const u = S.user, c = club(u.club);
    if (!c) return card('No club', '<p>You are a free agent. Offers arrive in your inbox; a good agent helps.</p>' + B('go', 'transfers', 'Transfer Centre', 'primary'));
    const lg = S.leagues[c.lg], tab = view.club;
    const talk = [['why', 'Why am I not playing?'], ['minutes', 'Ask for more minutes'], ['role', 'Ask about my role'], ['position', 'Ask to play my position'], ['captain', 'Ask for the captaincy'], ['praise', 'Thank him for the trust'], ['work', 'Promise to work harder'], ['agent', 'Tell him your agent will listen to offers'], ['confront', 'Confront him'], ['public', 'Complain to the press']].map(([k, l]) => B('talk', k, l, k === 'confront' || k === 'public' ? 'danger sm' : 'ghost sm')).join('');
    const tabs = [['table', 'League table'], ['fixtures', 'Fixtures & results'], ['squad', 'Squad'], ['comps', 'Competitions']].map(([k, l]) => `<button class="tab ${tab === k ? 'on' : ''}" data-a="clubTab" data-x="${k}">${l}</button>`).join('');
    let body = '';
    if (tab === 'table') { const t = Comp.sortedTable(lg.id); body = tableHTML(t, t, c.id); }
    else if (tab === 'fixtures') body = `<table class="tbl"><tbody>${Comp.clubFixtures(c.id).map(f => `<tr class="${f.day === S.day ? 'me' : ''}"><td>${shortDate(f.day)}</td><td class="l"><small>${esc(S.comps[f.c] ? S.comps[f.c].name : '')}</small></td><td class="r">${esc(Comp.sideName(f.h))}</td><td><b>${f.p ? f.hs + ' - ' + f.as : 'v'}</b></td><td class="l">${esc(Comp.sideName(f.a))}</td></tr>`).join('')}</tbody></table>`;
    else if (tab === 'squad') body = `<table class="tbl"><thead><tr><th>Pos</th><th class="l">Name</th><th>Age</th><th>Ovr</th><th>Apps</th><th>G</th><th>Rel</th></tr></thead><tbody>${c.squad.map(id => id === 'U' ? `<tr class="me"><td>${u.pos}</td><td class="l">${esc(uname())}</td><td>${Player.age()}</td><td>${Player.overall()}</td><td>${u.season.apps}</td><td>${u.season.goals}</td><td>-</td></tr>` : (p => p ? `<tr><td>${p.pos}</td><td class="l">${Art.flag(p.nat, 14)} ${plink(p.id, p.fn + ' ' + p.ln)}${p.inj > 0 ? ' ' + Art.icon('injury', 11, 'bad') : ''}</td><td>${p.age}</td><td>${Math.round(p.ca)}</td><td>${p.s.a}</td><td>${p.s.g}</td><td style="color:${relCol(Life.relOf(p.id).rel)}">${Math.round(Life.relOf(p.id).rel)}</td></tr>` : '')(S.players[id])).join('')}</tbody></table>`;
    else body = Object.values(S.comps).filter(cm => cm.kind !== 'league' && cm.kind !== 'intl' && compHas(cm, c.id)).map(cm => `<div class="dec"><div><b>${esc(cm.name)}</b><small>${compStatus(cm, c.id)}</small></div></div>`).join('') || '<p class="muted">No cup or continental competitions this season.</p>';
    const m = c.mgr;
    return `<div class="clubh">${Art.crest(c, 84)}<div><h1>${esc(c.name)}</h1><p>${esc(lg.name)} &middot; ${esc(c.city)} &middot; Founded ${c.founded} &middot; ${esc(c.stadium.name)} (${num(c.stadium.cap)})</p><p class="muted">Owner: ${esc(c.owner)} &middot; Sporting director ${esc(c.sd)} &middot; Titles: ${c.titles.league} league, ${c.titles.cup} cup, ${c.titles.cont} continental &middot; Rivals: ${c.rivals.map(r => esc(club(r) ? club(r).short : r)).join(', ')}</p></div></div>
      <div class="grid g3">${card('Manager', mgrPanel(c, m) + `<div class="btnrow wrap">${talk}</div>`)}
      ${card('Club', kv([['Strength', Math.round(c.str || 0)], ['Squad level', Math.round(c.level)], ['Facilities', c.fac + '/10'], ['Youth facilities', c.youthFac + '/10'], ['Balance', money(c.bal)], ['Board expects', c.exp ? 'Around ' + Core.ordinal(c.exp) + ' place' : '-'], ['Fan mood', bar(c.fans || 50, 100)]]))}
      ${card('Season objectives', (S.story.objectives || []).map(o => `<div class="dec"><div><b>${esc(o.label)}</b><small>${objProgress(o)}</small></div></div>`).join('') || '<p class="muted">None set.</p>')}</div>
      <div class="tabs">${tabs}</div>${card('', body)}`;
  };
  /** Manager profile: tactics, record, project, and what he thinks of you (Boss.summary). */
  function mgrPanel(c, m) {
    const u = S.user, b = Boss.summary(), t = m.tac || {};
    const rows = [['Name', esc(m.name) + (m.age ? ` <small class="muted">(${m.age})</small>` : '')], ['Type', esc(m.type)], ['System', esc(m.form) + ', ' + esc(m.style)],
      ['Tactics', t.press ? `${esc(t.press)} press &middot; ${esc(t.line)} line &middot; ${esc(t.tempo)} tempo &middot; ${esc(t.width)}` : '-'],
      ['Career league record', m.rec ? `W${m.rec.w} D${m.rec.d} L${m.rec.l}` : '-'], ['Club project', esc(Living.projectLabel(c))],
      ['Job security', bar(m.job || 50, 100, (m.job || 50) < 30 ? '#e5484d' : '#2fd67b')], ['Your trust', bar(u.trust, 100, '#ff8f5a')]];
    if (b) rows.push(['Tactical fit', bar(Math.round(b.fit.v * 100), 100, b.fit.v >= 0.6 ? '#2fd67b' : '#e5a84d')], ['His view of you', esc(b.attitude)], ['Training grades', b.grades || '<span class="muted">none yet</span>']);
    return kv(rows) + `<p class="muted">${esc(Living.cv(m))}</p>` + (b && b.fit.why.length ? `<p class="muted">Fit: ${esc(b.fit.why.join('; '))}.</p>` : '');
  }
  function objProgress(o) { const s = S.user.season; const cur = { apps: s.apps, goals: s.goals, assists: s.assists, motm: s.motm, cs: s.cleanSheets, rating: s.apps ? +(s.ratingSum / s.apps).toFixed(2) : 0 }[o.k]; return cur != null ? `Now: ${cur} / ${o.target}` : ''; }
  function compHas(cm, cid) { return (cm.alive || []).includes(cid) || (cm.groups || []).some(g => g.teams.includes(cid)) || S.fixtures.some(f => f.c === cm.id && (f.h === cid || f.a === cid)); }
  function compStatus(cm, cid) {
    const fx = S.fixtures.filter(f => f.c === cm.id && (f.h === cid || f.a === cid)).sort((a, b) => a.day - b.day);
    const played = fx.filter(f => f.p).map(f => `${esc(Comp.sideName(f.h === cid ? f.a : f.h))} ${f.h === cid ? f.hs + '-' + f.as : f.as + '-' + f.hs}`);
    const nxt = fx.find(f => !f.p);
    const g = (cm.groups || []).find(x => x.teams.includes(cid));
    const grp = g ? ` Group ${g.name}: ${Object.values(g.table).sort(Comp.cmpRows).map((r, i) => (r.id === cid ? '<b>' : '') + (i + 1) + '. ' + esc(club(r.id) ? club(r.id).short : r.id) + ' ' + r.pts + (r.id === cid ? '</b>' : '')).join(', ')}.` : '';
    return `${played.length ? 'Results: ' + played.join(', ') + '.' : 'Not started.'}${nxt ? ' Next: ' + shortDate(nxt.day) + ' vs ' + esc(Comp.sideName(nxt.h === cid ? nxt.a : nxt.h)) + '.' : (cm.alive && !cm.alive.includes(cid) && played.length ? ' Eliminated.' : '')}${grp}`;
  }

  // -------- National team
  screens.national = () => {
    const u = S.user, code = u.intlLock || u.nat, n = S.nations[code];
    const alt = u.nat2 && !u.intlLock ? S.nations[u.nat2] : null;
    const rk = NT.rankUser(code);
    const fx = NT.nextMatches(code).slice(-14).map(f => `<tr><td>${shortDate(f.day)}</td><td class="l"><small>${esc(S.comps[f.c] ? S.comps[f.c].name : '')}</small></td><td class="r">${Art.flag(f.h, 16)} ${esc(Comp.sideName(f.h))}</td><td><b>${f.p ? f.hs + ' - ' + f.as : 'v'}</b></td><td class="l">${esc(Comp.sideName(f.a))} ${Art.flag(f.a, 16)}</td></tr>`).join('');
    const pool = (n.pool || []).map(id => S.players[id]).filter(Boolean).sort((a, b) => b.ca - a.ca).slice(0, 26).map(p => `<tr><td>${p.pos}</td><td class="l">${esc(p.fn + ' ' + p.ln)}</td><td>${p.age}</td><td>${Math.round(p.ca)}</td><td>${p.caps}</td><td><small>${esc(club(p.club) ? club(p.club).short : '')}</small></td></tr>`).join('');
    const hist = (S.intl.hist || []).slice().reverse().slice(0, 10).map(h => `<li>${esc(typeof h === 'string' ? h : (h.text || h.name + ' ' + (h.winner ? ': ' + Comp.sideName(h.winner) : '')))}</li>`).join('');
    return `<div class="clubh">${Art.flag(code, 90)}<div><h1>${esc(n.name)}</h1><p>${esc(Data.CONT_NAMES[n.cont] ? n.cont : '')} &middot; Coach ${esc(n.coach.name)} (${esc(n.coach.style)}) &middot; Team strength ${Math.round(n.str)}</p><p class="muted">${u.intlLock ? 'You are committed to ' + esc(n.name) + '.' : 'Not yet capped in a competitive match: your international future is still open.'}${alt ? ' You are also eligible for ' + esc(alt.name) + '.' : ''}</p></div></div>
      <div class="grid g3">${card('You', kv([['Caps', u.intlCaps], ['Goals', u.intlGoals], ['Status', u.callup ? `<b class="good">Called up</b> until ${shortDate(u.callup.until)}` : 'Not in the current squad'], ['Pecking order', rk ? `${rk.ahead} ahead of you in your position group (${rk.need} picked)` : '-'], ['Coach trust', u.ntTrust && u.ntTrust[code] != null ? bar(u.ntTrust[code], 100, '#ff8f5a') : 'No relationship yet']]))}
      ${card('Fixtures and results', fx ? `<table class="tbl small"><tbody>${fx}</tbody></table>` : '<p class="muted">No international matches scheduled.</p>')}
      ${card('International football', hist ? `<ul class="list">${hist}</ul>` : `<p class="muted">World Championship in ${2026 + ((2 - S.season % 4 + 4) % 4) + (S.season % 4 === 2 && dateOf(S.day).m >= 7 ? 4 : 0)}, continental championships in the years divisible by four.</p>`)}</div>${card('Player pool', `<table class="tbl small"><thead><tr><th>Pos</th><th class="l">Name</th><th>Age</th><th>Ovr</th><th>Caps</th><th>Club</th></tr></thead><tbody>${pool}</tbody></table>`)}`;
  };

  // -------- Calendar
  screens.calendar = () => {
    const now = dateOf(S.day);
    const cm = view.calMonth || [now.y, now.m];
    const [y, mo] = cm;
    const first = Core.dayOf(y, mo, 1), days = new Date(Date.UTC(y, mo, 0)).getUTCDate();
    const lead = (dateOf(first).wd + 6) % 7;
    let cells = '';
    for (let i = 0; i < lead; i++) cells += '<div class="cell off"></div>';
    for (let d = 1; d <= days; d++) {
      const day = first + d - 1;
      const fx = Comp.on(day).filter(f => Comp.isUserFixture(f));
      const evs = S.cal.filter(e => e.day === day);
      cells += `<div class="cell ${day === S.day ? 'today' : ''} ${day < S.day ? 'past' : ''}"><b>${d}</b>${fx.map(f => `<span class="ev m">${f.p ? f.hs + '-' + f.as + ' ' : ''}${esc(Comp.sideName(f.h === S.user.club || (S.user.callup && f.h === S.user.callup.nat) ? f.a : f.h)).slice(0, 14)}</span>`).join('')}${evs.slice(0, 2).map(e => `<span class="ev ${e.kind}">${esc(e.title).slice(0, 22)}</span>`).join('')}</div>`;
    }
    const prev = mo === 1 ? [y - 1, 12] : [y, mo - 1], nxt = mo === 12 ? [y + 1, 1] : [y, mo + 1];
    const upcoming = S.cal.filter(e => e.day >= S.day).sort((a, b) => a.day - b.day).slice(0, 12).map(e => `<li>${esc(e.title)} <small>${fmtDate(e.day, false)}</small></li>`).join('');
    return `<div class="calh">${B('calMonth', JSON.stringify(prev), '&lsaquo; Prev', 'ghost sm')}<h2>${Core.MONTHS[mo - 1]} ${y}</h2>${B('calMonth', JSON.stringify(nxt), 'Next &rsaquo;', 'ghost sm')}${B('calMonth', '', 'Today', 'ghost sm')}</div>
      <div class="grid g3"><div class="span2"><div class="cal">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => `<div class="dh">${d}</div>`).join('')}${cells}</div></div>${card('Key dates', upcoming ? `<ul class="list">${upcoming}</ul>` : '<p class="muted">Nothing scheduled.</p>')}</div>`;
  };

  // -------- Awards & trophies
  screens.awards = () => {
    const c = S.user.career;
    const trophies = c.trophies.slice().reverse().map(t => `<div class="tro">${Art.trophy(t.kind, 52)}<b>${esc(t.name)}</b><small>${seasonLabel(t.season)} &middot; ${esc(t.club || '')}</small></div>`).join('');
    const awKind = n => /Ballon|Golden Ball|The Best FIFA Men|World Player|Kopa|Golden Boy|Player of the Season|Best Player/.test(n) && !/Young Player of the Season/.test(n) ? 'ball' : /Golden (Boot|Shoe)|Gerd M|Top Scorer|Pusk/.test(n) ? 'boot' : /Glove|Yashin|Goalkeeper/.test(n) ? 'glove' : 'award';
    const awTone = a => /ranking/.test(a.name) ? (a.rank === 1 ? 'gold' : a.rank <= 3 ? 'silver' : 'bronze') : (Awards.AWARD_PTS[a.name] || 5) >= 20 ? 'gold' : (Awards.AWARD_PTS[a.name] || 5) >= 8 ? 'silver' : 'bronze';
    const awards = c.awards.slice().reverse().map(a => `<div class="tro">${Art.trophy(awKind(a.name), 44, awTone(a))}<b>${esc(a.name)}${a.rank ? ' (' + Core.ordinal(a.rank) + ')' : ''}</b><small>${seasonLabel(a.season)}${a.detail ? ' &middot; ' + esc(a.detail) : ''}</small></div>`).join('');
    const world = (S.awards.hist || []).slice().reverse().slice(0, 14).map(h => h.golden ? `<li><b>Ballon d&rsquo;Or ${h.season + 1}</b>: ${esc(h.golden)} <small>${h.kopa ? 'Kopa: ' + esc(h.kopa) + ' &middot; Yashin: ' + esc(h.yashin) + ' &middot; Gerd M&uuml;ller: ' + esc(h.muller) + ' &middot; ' : ''}Golden Boy: ${esc(h.goldenBoy || '\u2014')} &middot; Top 5: ${esc(h.top10.slice(0, 5).join(', '))}</small></li>` : `<li><b>${esc(h.league)} ${seasonLabel(h.season)}</b>: Player of the Season ${esc(h.pots)} <small>Young player ${esc(h.young)} &middot; Golden Boot ${esc(h.boot)}${h.glove ? ' &middot; Golden Glove ' + esc(h.glove) : ''}</small></li>`).join('');
    const rec = S.records.broken.slice().reverse().map(r => `<li>${esc(r.text)} <small>${seasonLabel(r.season)}</small></li>`).join('');
    return `<div class="grid g2">${card(`Trophy cabinet <span class="pill">${c.trophies.length}</span>`, trophies ? `<div class="cabinet">${trophies}</div>` : '<p class="muted">Empty. For now.</p>')}${card(`Individual awards <span class="pill">${c.awards.length}</span>`, awards ? `<div class="cabinet">${awards}</div>` : '<p class="muted">No individual awards yet.</p>')}</div>
      <div class="grid g2">${card('World awards history', world ? `<ul class="list">${world}</ul>` : '<p class="muted">The Ballon d&rsquo;Or is presented in October, the Golden Boy in December and The Best FIFA awards in January.</p>')}${card('Records', rec ? `<ul class="list">${rec}</ul>` : '<p class="muted">No records broken yet.</p>')}</div>`;
  };

  // -------- Career & legacy
  screens.career = () => {
    const u = S.user, c = u.career, L = Awards.legacy();
    const seasons = (u.seasons || []).map(s => `<tr><td>${seasonLabel(s.season)}</td><td class="l">${esc(s.club)}</td><td><small>${esc(s.league)}</small></td><td>${s.pos ? Core.ordinal(s.pos) : '-'}</td><td>${s.apps}</td><td>${s.goals}</td><td>${s.assists}</td><td>${s.avg ? s.avg.toFixed(2) : '-'}</td><td>${s.motm || 0}</td></tr>`).join('');
    const cur = u.season;
    const stints = u.history.map(h => `<li><b>${esc(h.club)}</b> ${seasonLabel(h.from)} to ${seasonLabel(h.to)} <small>${h.apps} apps, ${h.goals} goals, ${h.assists} assists</small></li>`).join('');
    const ms = Object.entries(u.flags.ms || {}).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, d]) => `<li>${esc(k)} <small>${shortDate(d)}</small></li>`).join('');
    return `<div class="grid g3">${card('Legacy', `<div class="bigovr"><b class="gold">${L.total}</b><small>${esc(L.tier)}</small></div>${L.parts.map(([k, v]) => `<div class="attr"><span>${k}</span>${bar(v, Math.max(50, L.total), '#c77dff')}<b>${Math.round(v)}</b></div>`).join('')}`)}
      ${card('Career totals', kv([['Appearances', c.apps], ['Goals', c.goals], ['Assists', c.assists], ['Average rating', c.apps ? (c.ratingSum / c.apps).toFixed(2) : '-'], ['Man of the match', c.motm], ['Clean sheets', c.cleanSheets], ['Yellow / red cards', `${c.yellows} / ${c.reds}`], ['International caps / goals', `${u.intlCaps} / ${u.intlGoals}`], ['Trophies', c.trophies.length], ['Individual awards', c.awards.length], ['Earnings', money(c.earnings)]]))}
      ${card('Clubs', (stints ? `<ul class="list">${stints}</ul>` : '') + (u.club ? `<p>Now: <b>${esc(club(u.club).name)}</b> since ${seasonLabel(u.clubStats ? u.clubStats.since : S.season)}</p>` : ''))}</div>
      <div class="grid g3">${card('Season by season', `<table class="tbl"><thead><tr><th>Season</th><th class="l">Club</th><th>League</th><th>Finish</th><th>Apps</th><th>G</th><th>A</th><th>Avg</th><th>MotM</th></tr></thead><tbody>${seasons}<tr class="me"><td>${seasonLabel(S.season)}</td><td class="l">${esc(u.club ? club(u.club).name : '-')}</td><td><small>current</small></td><td>-</td><td>${cur.apps}</td><td>${cur.goals}</td><td>${cur.assists}</td><td>${cur.apps ? (cur.ratingSum / cur.apps).toFixed(2) : '-'}</td><td>${cur.motm}</td></tr></tbody></table>`, 'span2')}${card('Milestones', ms ? `<ul class="list">${ms}</ul>` : '<p class="muted">The first ones are coming.</p>')}</div>
      ${card('Chapters', (S.story.chapters || []).slice().reverse().map(ch => `<div class="dec"><div><b>${seasonLabel(ch.season)}: ${esc(ch.title)}</b><small>${esc(ch.club)}${ch.review ? ' &middot; ' + esc(ch.review) : ' &middot; in progress: ' + esc(ch.threads.map(k => Story.THREADS[k](club(u.club) || { name: ch.club, short: ch.club, mgr: { name: '' } }).toLowerCase()).join('; '))}</small></div></div>`).join('') || '<p class="muted">The first chapter starts with your first season.</p>')}`;
  };

  // -------- World
  screens.world = () => {
    const lgs = Object.values(S.leagues).filter(l => !l.youth && l.tier !== 'Y' && l.clubs.length);
    const cur = view.world && S.leagues[view.world] ? view.world : (club(S.user.club) ? club(S.user.club).lg : lgs[0].id);
    const lg = S.leagues[cur];
    const t = Comp.sortedTable(cur);
    // you are ranked among the others; goals in all competitions on both sides
    const ug = S.user.club && club(S.user.club).lg === cur ? S.user.season.goals : -1;
    const scorers = lg.clubs.flatMap(cid => club(cid).squad.filter(id => id !== 'U').map(id => S.players[id]).filter(Boolean)).map(p => ({ name: p.fn + ' ' + p.ln, club: p.club, g: p.s.g }));
    if (ug >= 0) scorers.push({ name: uname(), club: S.user.club, g: ug, me: 1 });
    scorers.sort((a, b) => b.g - a.g || (b.me || 0) - (a.me || 0));
    const top = scorers.slice(0, 10), ui = scorers.findIndex(x => x.me);
    if (ui >= 10) top.push(scorers[ui]);
    const sc = top.map(p => `<tr class="${p.me ? 'me' : ''}"><td>${scorers.indexOf(p) + 1}</td><td class="l">${esc(p.name)}</td><td><small>${esc(club(p.club) ? club(p.club).short : '')}</small></td><td><b>${p.g}</b></td></tr>`).join('');
    const hist = (lg.hist || []).slice().reverse().slice(0, 10).map(h => `<li>${seasonLabel(h.season)}: <b>${esc(h.champName)}</b> (${h.pts} pts) <small>Runner-up ${esc(h.runner)}${h.scorer ? ' &middot; top scorer ' + esc(h.scorer) : ''}</small></li>`).join('');
    const ats = Awards.allTimeScorers(15).map((p, i) => `<tr class="${p.user ? 'me' : ''}"><td>${i + 1}</td><td class="l">${esc(p.name)}${p.ret ? ' <small>(retired)</small>' : ''}</td><td><b>${p.g}</b></td></tr>`).join('');
    const opts = lgs.map(l => `<option value="${l.id}" ${l.id === cur ? 'selected' : ''}>${esc(l.name)} (${esc(l.country)}${l.tier > 1 ? ' ' + l.tier : ''})</option>`).join('');
    const worldNews = S.news.filter(n => !(n.tags || []).includes('user')).slice(0, 8).map(newsItem).join('');
    return `<div class="calh"><label>League <select data-a="worldLg">${opts}</select></label></div><div class="grid g3">${card(esc(lg.name), tableHTML(t, t, S.user.club), 'span2')}<div>${card('Top scorers <span class="pill">all competitions</span>', `<table class="tbl small"><tbody>${sc}</tbody></table>`)}${card('Past champions', hist ? `<ul class="list">${hist}</ul>` : '<p class="muted">The first season is under way.</p>')}</div></div>
      <div class="grid g2">${card('All-time scorers (this world)', `<table class="tbl small"><tbody>${ats}</tbody></table>`)}${card('Around the world', worldNews || '<p class="muted">Quiet.</p>')}</div>`;
  };


  // -------- Any player in the world
  screens.player = () => {
    const p = S.players[arg];
    if (!p) return card('Player', '<p class="muted">This player is no longer in the records.</p>' + B('go', 'history', 'History', 'ghost sm'));
    Dev.identity(p);
    const cl = p.club && S.clubs[p.club], sr = Dev.scoutRange(p), lg = Legacy.score(p);
    const persBar = (l, v) => [l, bar(v || 10, 20, '#8fa6d9')];
    const grp = list => { const by = {}; list.forEach(x => { by[x.name] = (by[x.name] || 0) + 1; }); return Object.entries(by).map(([n, k]) => `<li><b>${k > 1 ? k + ' \u00d7 ' : ''}${esc(n)}</b> <small>before 2026</small></li>`).join(''); };
    const preRow = p.pre ? `<tr><td>Before 2026</td><td class="l"><small>real career, approximate</small></td><td>${p.pre.a}</td><td>${p.pre.g}</td><td>${p.pre.as}</td><td>-</td></tr>` : '';
    const sh = (p.sh || []).filter(x => !x[8]).slice().reverse().map(x => `<tr><td>${seasonLabel(x[0])}</td><td class="l">${esc(x[1])}</td><td>${x[2]}</td><td>${x[3]}</td><td>${x[4]}</td><td style="color:${rtCol(x[5] / 10)}">${(x[5] / 10).toFixed(2)}</td></tr>`).join('');
    const cur = p.s && p.s.a ? `<tr class="me"><td>${seasonLabel(S.season)}</td><td class="l">${esc(cl ? cl.short : '-')}</td><td>${p.s.a}</td><td>${p.s.g}</td><td>${p.s.as}</td><td>${(p.s.r / p.s.a).toFixed(2)}</td></tr>` : '';
    const honours = (p.hon || []).filter(h => h.season).slice().reverse().map(h => `<li><b>${esc(h.name)}</b> <small>${seasonLabel(h.season)} &middot; ${esc(h.club || '')}</small></li>`).join('');
    const aw = (p.aw || []).filter(a => a.season).slice().reverse().map(a => `<li><b>${esc(a.name)}</b> <small>${seasonLabel(a.season)}</small></li>`).concat((p.rk || []).slice().reverse().map(x => `<li>Ballon d'Or: ${Core.ordinal(x[1])} <small>${seasonLabel(x[0])}</small></li>`)).join('');
    const moves = (p.moves || []).slice().reverse().map(m => `<li>${esc(m.from)} &rarr; <b>${esc(m.to)}</b> <small>${seasonLabel(m.season)} &middot; ${m.fee ? money(m.fee) : 'free'}</small></li>`).join('');
    const inj = (p.injH || []).slice().reverse().map(i => `<li>${i.days} days out <small>${shortDate(i.day)} ${seasonLabel(Core.seasonOf(i.day))}</small></li>`).join('');
    const rank = Legacy.ranking().findIndex(r => r.id === p.id);
    return `<div class="clubh">${cl ? Art.crest(cl, 64) : ''}<div><h1>${Art.flag(p.nat, 22)} ${esc((p.fn ? p.fn + ' ' : '') + p.ln)}</h1><p>${p.pos} &middot; ${p.age} years &middot; ${esc(S.nations[p.nat] ? S.nations[p.nat].name : p.nat)} &middot; ${p.ret ? '<b>Retired</b>' : cl ? esc(cl.name) : 'Free agent'}</p></div></div>
      <div class="grid g3">${card('Identity', kv([['Foot', esc(p.foot || '-')], ['Style', esc(p.style || '-')], ['Traits', (p.traits || []).map(t => `<span class="pill">${esc(t)}</span>`).join(' ')], ['Injury record', p.fragile ? '<span class="warn">Injury-prone</span>' : 'Normal'], ['Development', esc(Dev.npcRead(p))]]) + kv([persBar('Ambition', p.amb), persBar('Loyalty', p.loy), persBar('Temperament', p.temp)]))}
      ${card('Ability', `<div class="bigovr"><b style="color:${attrCol(p.ca)}">${Math.round(p.ca)}</b><small>Overall &middot; peak ${Math.max(p.peak || 0, Math.round(p.ca))}</small></div>` + kv([['Scouted potential', p.ret ? '-' : `${sr[0]}-${sr[1]} <small class="muted">(an estimate)</small>`], ['Wage', p.wage ? money(p.wage) + '/week' : '-'], ['Contract', p.cend ? 'Until ' + seasonLabel(p.cend) : '-'], ['Caps', `${p.caps || 0} (${p.ig || 0} goals)`]]))}
      ${card('Legacy', `<div class="bigovr"><b>${lg.total}</b><small>Legacy score${rank >= 0 ? ' &middot; ' + Core.ordinal(rank + 1) + ' all-time' : ''}</small></div>` + kv(lg.parts.filter(x => x[1]).map(([k, v]) => [k, v])))}</div>
      <div class="grid g2">${card('Season by season', `<table class="tbl"><thead><tr><th>Season</th><th class="l">Club</th><th>Apps</th><th>G</th><th>A</th><th>Avg</th></tr></thead><tbody>${cur}${sh || ''}${preRow}</tbody></table><p class="muted">Career: ${p.t.a} apps, ${p.t.g} goals, ${p.t.as || 0} assists.</p>`)}
      <div>${card('Honours', honours + grp((p.hon || []).filter(h => !h.season)) ? `<ul class="list">${honours}${grp((p.hon || []).filter(h => !h.season))}</ul>` : '<p class="muted">No winner\u2019s medals yet.</p>')}${card('Individual awards', aw + grp((p.aw || []).filter(a => !a.season)) ? `<ul class="list">${aw}${grp((p.aw || []).filter(a => !a.season))}</ul>` : '<p class="muted">None yet.</p>')}${card('Transfers', moves ? `<ul class="list">${moves}</ul>` : '<p class="muted">No moves recorded.</p>')}${card('Injuries', inj ? `<ul class="list">${inj}</ul>` : '<p class="muted">None recorded.</p>')}</div></div>`;
  };

  // -------- History: champions, cups, awards, transfers, international, the GOAT table, generations
  screens.history = () => {
    const tab = view.history || 'goat';
    const tabs = [['goat', 'Greatest of all time'], ['gens', 'Generations'], ['champs', 'League champions'], ['cups', 'Cups & Europe'], ['awards', 'Awards'], ['transfers', 'Transfers'], ['intl', 'International'], ['records', 'Records']].map(([k, l]) => `<button class="tab ${tab === k ? 'on' : ''}" data-a="histTab" data-x="${k}">${l}</button>`).join('');
    const H = S.hist || {};
    let body = '';
    if (tab === 'goat') {
      const rows = Legacy.ranking(), ui = rows.findIndex(r => r.user), top = rows.slice(0, 30);
      if (ui >= 30) top.push(rows[ui]);
      const part = (r, k) => (r.parts.find(x => x[0] === k) || [0, 0])[1];
      body = `<p class="muted">Legacy weighs trophies, individual awards, output for the position, longevity, consistency, the international career, the Champions League and peak. The best-rated player is not automatically the greatest.</p><table class="tbl"><thead><tr><th>#</th><th class="l">Player</th><th>Pos</th><th>Born</th><th>Score</th><th>Trophies</th><th>Awards</th><th>Goals</th><th>Apps</th><th>Peak</th></tr></thead><tbody>${top.map(r => `<tr class="${r.user ? 'me' : ''}"><td>${rows.indexOf(r) + 1}</td><td class="l">${Art.flag(r.nat, 14)} ${plink(r.id, r.name)}${r.legend ? ' <small>(legend)</small>' : r.ret ? ' <small>(retired)</small>' : ''}</td><td>${r.pos}</td><td>${r.born}</td><td><b>${r.total}</b></td><td>${r.tro}</td><td>${r.aw}</td><td>${r.g}</td><td>${r.apps}</td><td>${r.peak}</td></tr>`).join('')}</tbody></table>`;
      if (rows.length > 1) { const a = ui > 0 ? rows[ui - 1] : rows[0], b = ui > 0 ? rows[ui] : rows[1], c = Legacy.compare(a, b); body += `<h4 class="sub">The debate: ${esc(a.name)} or ${esc(b.name)}?</h4><p>For ${esc(a.name)}: ${esc(c.forA.join(' and ') || 'the body of work')}. For ${esc(b.name)}: ${esc(c.forB.join(' and ') || 'a career still being written')}. ${esc(c.extra.join('; '))}.</p>`; }
    } else if (tab === 'gens') {
      body = Legacy.generations().map(g => `<div class="dec"><div><b>${esc(g.label)}</b><small>${g.top.map((r, i) => `${i + 1}. ${plink(r.id, r.name)} (${r.total})`).join(' &middot; ')}</small></div></div>`).join('') || '<p class="muted">No history yet.</p>';
    } else if (tab === 'champs') {
      const lgs = Object.values(S.leagues).filter(l => !l.youth && l.tier === 1);
      const seasons = [...new Set(lgs.flatMap(l => (l.hist || []).map(h => h.season)))].sort((a, b) => b - a).slice(0, 20);
      body = seasons.length ? `<table class="tbl small"><thead><tr><th>Season</th>${lgs.map(l => `<th class="l">${esc(l.country)}</th>`).join('')}</tr></thead><tbody>${seasons.map(y => `<tr><td>${seasonLabel(y)}</td>${lgs.map(l => { const h = (l.hist || []).find(x => x.season === y); return `<td class="l">${h ? esc(S.clubs[h.champ] ? S.clubs[h.champ].short : h.champName) : '-'}</td>`; }).join('')}</tr>`).join('')}</tbody></table>` : '<p class="muted">The first season is under way.</p>';
    } else if (tab === 'cups') {
      const by = {}; (H.cups || []).forEach(c => (by[c.name] = by[c.name] || []).push(c));
      const order = Object.keys(by).sort((a, b) => (/Champions League/.test(b) ? 1 : 0) - (/Champions League/.test(a) ? 1 : 0) || a.localeCompare(b));
      body = order.length ? order.map(n => `<div class="dec"><div><b>${esc(n)}</b><small>${by[n].slice().reverse().slice(0, 12).map(c => `${seasonLabel(c.season)} ${esc(c.winner)}`).join(' &middot; ')}</small></div></div>`).join('') : '<p class="muted">No cups decided yet.</p>';
    } else if (tab === 'awards') {
      const gb = (S.awards.hist || []).filter(h => h.golden).slice().reverse();
      const lgA = (S.awards.hist || []).filter(h => h.league).slice().reverse().slice(0, 30);
      body = (gb.length ? `<h4 class="sub">Ballon d'Or and world awards</h4><table class="tbl small"><thead><tr><th>Season</th><th class="l">Ballon d'Or</th><th class="l">Kopa</th><th class="l">Yashin</th><th class="l">Golden Boy</th></tr></thead><tbody>${gb.map(h => `<tr><td>${seasonLabel(h.season)}</td><td class="l"><b>${esc(h.golden)}</b></td><td class="l">${esc(h.kopa)}</td><td class="l">${esc(h.yashin)}</td><td class="l">${esc(h.goldenBoy || '-')}</td></tr>`).join('')}</tbody></table>` : '') +
        (lgA.length ? `<h4 class="sub">League awards</h4><table class="tbl small"><thead><tr><th>Season</th><th class="l">League</th><th class="l">Player of the Season</th><th class="l">Golden Boot</th></tr></thead><tbody>${lgA.map(h => `<tr><td>${seasonLabel(h.season)}</td><td class="l">${esc(h.league)}</td><td class="l">${esc(h.pots)}</td><td class="l">${esc(h.boot)}</td></tr>`).join('')}</tbody></table>` : '') || '<p class="muted">No awards handed out yet.</p>';
    } else if (tab === 'transfers') {
      const tr = (H.transfers || []).slice().sort((a, b) => b.fee - a.fee).slice(0, 25), rec = H.recordFee;
      body = (rec ? `<p>World record: <b>${plink(rec.pid, rec.name)}</b>, ${esc(rec.from)} to ${esc(rec.to)}, ${money(rec.fee)} (${seasonLabel(rec.season)}).</p>` : '') + (tr.length ? `<table class="tbl small"><thead><tr><th>Season</th><th class="l">Player</th><th>Age</th><th class="l">From</th><th class="l">To</th><th>Fee</th></tr></thead><tbody>${tr.map(t => `<tr class="${t.pid === 'U' ? 'me' : ''}"><td>${seasonLabel(t.season)}</td><td class="l">${plink(t.pid, t.name)}</td><td>${t.age}</td><td class="l">${esc(t.from)}</td><td class="l">${esc(t.to)}</td><td>${money(t.fee)}</td></tr>`).join('')}</tbody></table>` : '<p class="muted">No transfers recorded yet.</p>');
    } else if (tab === 'intl') {
      const ih = ((S.intl && S.intl.hist) || []).slice().reverse();
      const nat = Object.values(S.nations).sort((a, b) => b.str - a.str).slice(0, 16);
      body = (ih.length ? `<h4 class="sub">Tournament winners</h4><ul class="list">${ih.map(h => `<li>${seasonLabel(h.season)} ${esc(h.name)}: <b>${Art.flag(h.winner, 14)} ${esc(S.nations[h.winner] ? S.nations[h.winner].name : h.winner)}</b></li>`).join('')}</ul>` : '<p class="muted">No international tournament decided yet.</p>') +
        `<h4 class="sub">Strongest national teams now</h4><table class="tbl small"><tbody>${nat.map((n, i) => `<tr><td>${i + 1}</td><td class="l">${Art.flag(n.code, 14)} ${esc(n.name)}</td><td>${Math.round(n.str)}</td><td class="l"><small>${esc(n.coach ? n.coach.name : '')}</small></td></tr>`).join('')}</tbody></table>`;
    } else {
      const br = (S.records.broken || []).slice().reverse();
      const ats = Awards.allTimeScorers(15);
      const rl = Records.list(), u = S.user;
      const me = u.fn + ' ' + u.ln, st = r => r.holder === me ? '<b class="good">Yours</b>' : r.mine > r.n ? '<b class="good">Broken</b>' : r.mine === r.n ? '<b>Equalled</b>' : `${r.n - r.mine + 1} to break`;
      body = `<h4 class="sub">Real records you can chase</h4><p class="muted">The real holders start the game; a holder still playing in this world can raise his own mark. You get a message when one comes into sight, when you equal it and when you break it.</p><table class="tbl small"><thead><tr><th class="l">Record</th><th class="l">Holder</th><th>Record</th><th>You</th><th class="l">Progress</th><th></th></tr></thead><tbody>${rl.map(r => `<tr class="${r.mine > r.n || r.holder === me ? 'me' : ''}"><td class="l">${esc(r.label)}</td><td class="l">${esc(r.holder)}${r.when ? ` <small>(${esc(r.when)})</small>` : ''}</td><td>${r.n}</td><td><b>${r.mine}</b></td><td class="l"><div class="bar"><i style="width:${Math.min(100, Math.round(r.mine / Math.max(1, r.n) * 100))}%"></i></div></td><td><small>${st(r)}</small></td></tr>`).join('')}</tbody></table>` +
        (br.length ? `<h4 class="sub">Records you broke</h4><ul class="list">${br.map(r => `<li>${esc(typeof r === 'string' ? r : r.text || r.name || JSON.stringify(r))}</li>`).join('')}</ul>` : '') + `<h4 class="sub">All-time scorers in this world</h4><table class="tbl small"><tbody>${ats.map((p, i) => `<tr class="${p.user ? 'me' : ''}"><td>${i + 1}</td><td class="l">${esc(p.name)}${p.ret ? ' <small>(retired)</small>' : ''}</td><td><b>${p.g}</b></td></tr>`).join('')}</tbody></table>`;
    }
    return `<div class="tabs">${tabs}</div>${card('', body)}`;
  };

  // -------- Save & settings
  screens.save = () => {
    const sl = view.slots || {};
    const row = k => { const m = sl[k]; return `<div class="dec"><div><b>${k === 'auto' ? 'Autosave' : 'Slot ' + k.slice(4)}</b><small>${m ? `${esc(m.name)} &middot; ${esc(m.club)} &middot; ${esc(m.date)} &middot; overall ${m.ovr} &middot; saved ${new Date(m.savedAt).toLocaleString()}` : 'Empty'}</small></div><div class="btnrow">${k !== 'auto' ? B('saveSlot', k, 'Save here', 'sm') : ''}${m ? B('loadSlot', k, 'Load', 'ghost sm') + B('delSlot', k, 'Delete', 'danger sm') : ''}</div></div>`; };
    return `<div class="grid g2">${card('Saves', ['slot1', 'slot2', 'slot3', 'auto'].map(row).join('') + `<p class="muted">The game autosaves every Monday and at the start of each season. ${view.cloud ? 'Saves are kept in this browser and in your private storage for this artifact, so they follow you to other devices (the autosave there at most once a minute).' : 'Saves stay in this browser (IndexedDB).'}</p>`)}
      ${card('Backup', `<div class="btnrow">${B('exportSave', '', 'Export save file', '')}<label class="btn ghost">Import save file<input type="file" accept=".json,application/json" data-a="importFile" hidden></label></div><div class="btnrow">${B('copySave', '', 'Copy save code', 'ghost')}${B('pasteSave', '', 'Paste save code', 'ghost')}</div><p class="muted">Export saves your whole career as a file; the save code is the same career as text, for pasting on any device.</p>`)}
      ${card('Settings', `<div class="btnrow">${B('mute', '', window.isMuted && window.isMuted() ? 'Sound: off' : 'Sound: on', 'ghost')}${B('speed', '', 'Live match length: ' + T.liveMatchSeconds + ' s', 'ghost')}${B('autoSim', '', wantPlay() ? 'Matches: you play them' : 'Matches: simulated', 'ghost')}${B('pitchLen', '', 'Played match length: ' + ((S.settings && S.settings.matchMin) || T.matchRealMinutes) + ' min', 'ghost')}</div>`)}
      ${card('Career', `<div class="btnrow">${B('toTitle', '', 'Quit to title (unsaved progress since the last save is lost)', 'danger')}</div>`)}</div>`;
  };

  // -------- Retirement
  screens.retired = () => {
    const u = S.user, L = S.over.legacy, c = u.career;
    return `<div class="retired">${Art.avatar(u.look, 150, kitOf(), u.shirt)}<h1>${esc(uname())} retires</h1><p class="gold">${esc(L.tier)} &middot; Legacy ${L.total}</p>
      <div class="hstats"><div><b>${c.apps}</b><small>Apps</small></div><div><b>${c.goals}</b><small>Goals</small></div><div><b>${c.assists}</b><small>Assists</small></div><div><b>${c.trophies.length}</b><small>Trophies</small></div><div><b>${c.awards.length}</b><small>Awards</small></div><div><b>${u.intlCaps}</b><small>Caps</small></div></div>
      <div class="btnrow c">${B('go', 'career', 'Career story', '')}${B('go', 'awards', 'Trophy cabinet', '')}${B('go', 'save', 'Saves', 'ghost')}${B('newCareer', '', 'New career', 'primary')}</div></div>`;
  };

  // ---------------------------------------------------------------- actions
  const P = x => { try { return JSON.parse(x); } catch (e) { return x; } };
  const ACT = {
    go: x => { const v = P(x); if (Array.isArray(v)) go(v[0], v[1]); else go(v); },
    next: () => advance(false), cont: () => advance(true),
    playMatch: () => playMatch(), simMatch: () => simMatch(),
    pitchLen: () => { S.settings = S.settings || {}; const L = [3, 4, 6, 8, 10, 15], cur = S.settings.matchMin || T.matchRealMinutes; S.settings.matchMin = L[(L.indexOf(cur) + 1) % L.length] || 6; render(); },
    autoSim: () => { S.settings = S.settings || {}; S.settings.play = !wantPlay(); toast(wantPlay() ? 'You will play your matches on the pitch' : 'Your matches will be simulated'); render(); },
    newCareer: () => { S = null; view.creator = defaults(); live = null; screen = 'create'; render(); },
    toTitle: () => { S = null; live = null; screen = 'title'; refreshSlots(); },
    randomise: () => { const o = defaults(); const rn = (a, b) => a + Math.floor(Math.random() * (b - a + 1)); const nat = Data.NATIONS[rn(0, Data.NATIONS.length - 1)][0]; const grp = (Data.NATIONS.find(n => n[0] === nat) || [])[4] || 'en'; const g = Data.NAMES[grp] || Data.NAMES.en; o.fn = g.f[rn(0, g.f.length - 1)]; o.ln = g.l[rn(0, g.l.length - 1)]; o.nat = nat; o.pos = Data.POSITIONS[rn(0, 13)]; o.style = (Data.PLAY_STYLES[o.pos] || [''])[0]; o.height = rn(168, 196); o.foot = Math.random() < 0.25 ? 'Left' : 'Right'; o.weak = rn(1, 4); Object.keys(o.pers).forEach(k => { o.pers[k] = rn(5, 18); }); o.look = { skin: rn(0, 5), hair: rn(0, Art.HAIRS.length - 1), hairColor: rn(0, 6), beard: rn(0, 3), tattoo: rn(0, 3), boots: rn(0, 5) }; o.stage = Object.keys(Player.STAGES)[rn(0, 5)]; o.country = Data.LEAGUE_ORDER[rn(0, 10)]; o.age = { youth: 16, amateur: 19, semipro: 21, lower: 22, established: 25, elite: 27 }[o.stage]; o.shirt = rn(2, 30); view.creator = o; render(); },
    startCareer: () => startCareer(),
    cpos2: x => { const o = view.creator; o.pos2 = o.pos2.includes(x) ? o.pos2.filter(p => p !== x) : o.pos2.concat(x).slice(-2); render(); },
    clook: x => { const [k, v] = x.split(':'); view.creator.look[k] = +v; render(); },
    ctalent: x => { if (Player.TALENT[x]) view.creator.talent = x; render(); },
    cstage: x => { const o = view.creator; o.stage = x; const [a, b] = AGE_RANGE[x]; o.age = clamp(o.age, a, b); render(); },
    instr: x => { S.user.instr = x; toast('Instruction: ' + Match.INSTR[x].label); render(); },
    intensity: x => { S.user.intensity = x; render(); },
    viewMatch: x => go('match', x),
    skipLive: () => { if (live) { live.done = true; sfx('whistle'); } render(); },
    closeLive: () => { const id = live && live.res.id; live = null; go('match', id); },
    hire: x => { toast(Life.hire(x)); render(); },
    agent: x => { toast(Transfers.hireAgent(x)); render(); },
    askRenewal: () => { toast(Transfers.askRenewal()); render(); },
    findClub: () => { toast(Transfers.findClub()); render(); },
    reqTransfer: () => ask('Hand in a transfer request? Your manager, teammates and fans will not forget it.', 'Hand it in', () => { toast(Transfers.requestTransfer()); render(); }, true),
    counter: () => { const ask = {}; document.querySelectorAll('.neg[data-k]').forEach(el => { ask[el.dataset.k] = el.dataset.k === 'role' ? el.value : Math.max(0, +el.value || 0); }); const r = Transfers.counter(ask); toast(r === 'accepted' ? 'They accept your terms. Sign to complete.' : r === 'walked' ? 'They walked away from the table.' : 'They have made a counter-offer.', r === 'walked' ? 'bad' : ''); render(); },
    acceptNeg: () => { const r = Transfers.accept(); toast(r === 'medical' ? 'The medical failed. The deal is off.' : r === 'hijack' ? 'Another club is trying to hijack the deal: check your inbox.' : 'Signed.', r === 'medical' ? 'bad' : 'good'); render(); },
    walkAway: () => { Transfers.walkAway(); toast('You walked away.'); render(); },
    inboxSel: x => { view.inboxSel = x; render(); },
    markRead: () => { S.inbox.forEach(m => { m.read = true; }); render(); },
    choose: x => { const [id, i] = x.split('|'); const r = Inbox.choose(id, +i); toast(r || 'Done.'); sfx('click'); render(); },
    newsTab: x => { view.news = x; render(); },
    socialTab: x => { view.social = x; if (x === 'dms') S.social.dms.forEach(d => { if (!d.opts) d.unread = 0; }); render(); },
    post: () => { const k = $('#pk').value, p = $('#pp').value, c = $('#pc').value; const bl = Social.blocked(k); if (bl) { toast(bl, 'bad'); return; } const r = Social.post(k, p, c); view.social = 'posts'; toast(r && r.post ? `Posted. ${num(r.post.likes)} likes so far.` : (typeof r === 'string' ? r : 'Posted.')); render(); },
    reply: x => { const [id, i, h] = x.split('|'); toast(Social.reply(id, +i, h)); render(); },
    likeFeed: x => { Social.likeFeed(x); render(); },
    beefAct: x => { const [id, k] = x.split('|'); toast(Acts.beefAct({ id, k }) || 'Done.'); render(); },
    commentFeed: x => { const [id, h] = x.split('|'); toast(Social.commentFeed(id, h)); render(); },
    follow: x => { const [id, name, kind] = P(x); toast(Social.toggleFollow(id, name, kind)); render(); },
    refreshFeed: () => { Social.refreshFeed(); render(); },
    dmReply: x => { const [id, i] = x.split('|'); const r = Social.dmReply(id, +i); toast(typeof r === 'string' && r ? r : 'Sent.'); render(); },
    invest: x => { const [id, a] = x.split('|'); toast(Life.invest(id, +a)); render(); },
    startBiz: x => { toast(Life.startBiz(x)); render(); },
    sellBiz: x => { toast(Life.sellBiz(x)); render(); },
    promo: x => { toast(Life.attendPromo(x)); render(); },
    sigBoots: () => { toast(Life.signatureBoots()); render(); },
    activity: x => { const [k, o] = x.split('|'); toast(Life.activity(k, o)); render(); },
    holiday: x => { const r = Life.activity('holiday', x); toast(r); render(); },
    buy: x => { toast(Life.buy(x)); render(); },
    sell: x => { toast(Life.sell(x)); render(); },
    interact: x => { const [id, a] = x.split('|'); toast(Life.interact(id, a)); render(); },
    town: () => { if (busy || (live && !live.done) || S.over) return; Town.open(); },
    phAns: x => { const [c, m, k] = x.split('|'); toast(People.answer(c, m, k) || 'Done.'); render(); },
    phText: x => { toast(People.text(x)); render(); },
    phInvite: x => { const [c, k, d, t] = x.split('|'); toast(People.invite(c, k, +d, +t) || 'Sent.'); render(); },
    talk: x => { const run = () => { toast(Story.talkManager(x)); render(); }; if (x === 'confront' || x === 'public') ask(x === 'public' ? 'Go public with your frustration? This cannot be taken back.' : 'Confront the manager? He will remember it.', x === 'public' ? 'Go public' : 'Confront him', run, true); else run(); },
    clubTab: x => { view.club = x; render(); },
    histTab: x => { view.history = x; render(); },
    calMonth: x => { view.calMonth = x ? P(x) : null; render(); },
    quickSave: () => { Save.quick().then(r => {
      if (!r.ok) return toast('Saving failed: this browser\u2019s storage is full or blocked. Try Export save file in Save & Settings.', 'bad');
      const where = r.slot.replace('slot', 'slot ');
      toast(r.online === 'yes' ? `Saved to ${where}, in this browser and your online copy.` : r.online === 'skip' ? `Saved to ${where} in this browser. The online copy updates at most every 2 minutes (next in ${r.wait}s).` : `Saved to ${where} in this browser.`, 'good');
    }); },
    saveSlot: x => { Save.save(x).then(ok => { toast(ok ? 'Saved to ' + x.replace('slot', 'slot ') + '.' : 'Saving failed: storage is full or blocked.', ok ? 'good' : 'bad'); refreshSlots(); }); },
    loadSlot: x => { Save.load(x).then(ok => { if (!ok) { toast('That slot is empty.', 'bad'); return; } live = null; screen = 'home'; toast('Career loaded.', 'good'); refreshSlots(); }); },
    delSlot: x => ask('Delete this save? It cannot be brought back.', 'Delete', () => Save.del(x).then(refreshSlots), true),
    dlgYes: () => { const d = dialog; dialog = null; render(); if (d && d.run) d.run(); },
    dlgNo: () => { dialog = null; render(); },
    copySave: () => {
      let text = ''; try { text = Save.exportText(); } catch (e) { toast('No career to copy.', 'bad'); return; }
      const ok = () => toast('Save code copied. Paste it into "Paste save code" on any device.', 'good');
      const fail = () => { dialog = { text: 'Copying was blocked here. Select all the text below and copy it yourself.', body: `<textarea class="savecode" readonly>${esc(text)}</textarea>` }; render(); };
      try { navigator.clipboard.writeText(text).then(ok, fail); } catch (e) { fail(); }
    },
    pasteSave: () => { dialog = { text: 'Paste a save code (from "Copy save code") below.', body: '<textarea class="savecode" id="pasteCode" placeholder="Paste here"></textarea>', paste: true }; render(); },
    importPaste: () => {
      const el = $('#pasteCode'); const t = el ? el.value.trim() : '';
      if (!t) { toast('Paste a save code first.', 'bad'); return; }
      try { Save.importText(t); dialog = null; live = null; screen = 'home'; toast('Save imported.', 'good'); window.game && window.game._setScene('play'); render(); }
      catch (e) { toast('That is not a Pitch & Fame save code.', 'bad'); }
    },
    exportSave: () => { Save.exportFile().then(r => { if (r === 'saved') toast('Save file ready.', 'good'); else if (r === 'declined') toast('Download cancelled.'); else ACT.copySave(); }); },
    mute: () => { if (window.toggleMute) window.toggleMute(); render(); },
    speed: () => { const opts = [6, 12, 18, 30, 45]; const i = opts.indexOf(T.liveMatchSeconds); CONFIG.liveMatchSeconds.value = opts[(i + 1) % opts.length]; render(); },
  };
  function startCareer() {
    if (busy) return; busy = true;
    const o = creatorCareer();
    try { Game.newCareer(o); screen = 'home'; live = null; view.creator = null; Save.auto(); }
    catch (e) { console.error(e); toast('Could not create the career: ' + e.message, 'bad'); }
    busy = false; render();
  }
  /** Next day / Continue. A user match plays out live. */
  const wantPlay = () => !(S.settings && S.settings.play === false);
  /** The sides, conditions and selection for today's match, worked out once and kept until it is played. */
  function mdPrep() {
    const f = Time.matchToday(); if (!f) return null;
    if (!view.md || view.md.fid !== f.id || view.md.day !== S.day) view.md = { fid: f.id, day: S.day, prep: Time.prepare(f) };
    return view.md.prep;
  }
  function toMatchday() { live = null; screen = 'match'; arg = null; render(); }
  /** Play today's match on the pitch; the recording goes into the career when the final whistle is confirmed. */
  function playMatch() {
    const pr = mdPrep(); if (!pr) return render();
    if (pr.sel.role === 'out') return simMatch();
    let subMin = 0;
    if (pr.sel.role === 'bench' && S.user.pos !== 'GK' && Core.chance(T.benchSubChance * (0.5 + S.user.trust / 100) * 0.8)) subMin = Core.ri(55, 80);
    sfx('whistle');
    PitchView.open(pr, { subMin }, rec => settle(() => Time.nextDay({ played: rec, prep: pr }), true));
  }
  function simMatch() { const pr = mdPrep(); settle(() => Time.nextDay(pr ? { prep: pr } : undefined), false); }
  function settle(run, played) {
    if (busy) return;
    busy = true;
    const news0 = S.news.length;
    let res = null;
    try { res = run(); } catch (e) { console.error(e); toast('Error: ' + e.message, 'bad'); }
    busy = false; view.md = null;
    S.unreadNews = (S.unreadNews || 0) + Math.max(0, S.news.length - news0);
    if (res) { live = { res, t0: played ? 0 : Date.now(), done: played }; screen = 'match'; arg = null; if (!played) { sfx('whistle'); runLive(); } }
    if (window.game) window.game.events.push({ t: 'day', day: S.day, match: !!res, played });
    render();
    if (played) Save.auto();
  }
  function advance(toEvent) {
    if (!S || !S.user || S.over || busy || (live && !live.done)) return;
    if (wantPlay() && Time.matchToday()) return toMatchday();
    busy = true;
    const inbox0 = S.inbox.length, news0 = S.news.length;
    let res = null;
    try { res = toEvent ? Time.cont(14, wantPlay()) : Time.nextDay(); if (res && res.pending) res = null; }
    catch (e) { console.error(e); toast('Error: ' + e.message, 'bad'); }
    busy = false;
    if (!res && wantPlay() && Time.matchToday()) { S.unreadNews = (S.unreadNews || 0) + Math.max(0, S.news.length - news0); toast('Matchday'); return toMatchday(); }
    S.unreadNews = (S.unreadNews || 0) + Math.max(0, S.news.length - news0);
    if (res) { live = { res, t0: Date.now(), done: false }; screen = 'match'; arg = null; sfx('whistle'); runLive(); }
    else if (S.inbox.length > inbox0) sfx('msg');
    if (window.game) window.game.events.push({ t: 'day', day: S.day, match: !!res });
    render();
  }
  function runLive() {
    const tick = () => {
      if (!live || live.done || screen !== 'match') { return; }
      const prevM = live.m || 0;
      const endM = live.res.et ? 120 : 90;
      const m = Math.min(endM, Math.floor((Date.now() - live.t0) / (T.liveMatchSeconds * 1000) * endM));
      if (live.res.events.some(e => e.t === 'goal' && e.m > prevM && e.m <= m)) sfx('goal');
      if (m >= endM) { live.done = true; sfx('whistle'); }
      const main = $('#main'); if (main) { main.innerHTML = screens.match(); }
      if (live.done) render(); else setTimeout(tick, 250);
    };
    setTimeout(tick, 250);
  }
  function refreshSlots() { Save.list().then(l => { view.slots = l; render(); }).catch(() => render()); }
  // inside an artifact, storage answers later: show its saves once it does
  Save.inCloud().then(c => { if (c) { view.cloud = true; refreshSlots(); } });

  // ---------------------------------------------------------------- events
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-a]');
    if (!b || b.disabled || b.tagName === 'SELECT' || b.tagName === 'INPUT') return;
    const fn = ACT[b.dataset.a]; if (!fn) return;
    e.preventDefault();
    try { fn(b.dataset.x); } catch (err) { console.error(err); toast('Error: ' + err.message, 'bad'); }
  });
  document.addEventListener('change', e => {
    const el = e.target;
    if (el.dataset.a === 'cset' || el.dataset.a === 'cpers') {
      const o = view.creator, k = el.dataset.k;
      const v = el.type === 'range' || el.type === 'number' ? +el.value : el.value;
      if (el.dataset.a === 'cpers') o.pers[k] = v;
      else if (k.startsWith('look.')) o.look[k.slice(5)] = +v;
      else { o[k] = ['dobD', 'dobM'].includes(k) ? +v : v; if (k === 'pos') { o.style = (Data.PLAY_STYLES[v] || [''])[0]; o.pos2 = o.pos2.filter(p => p !== v); if (v === 'GK') o.pos2 = []; } if (k === 'nat' && o.nat2 === v) o.nat2 = ''; }
      render();
    } else if (el.dataset.a === 'plan') { S.user.plan[+el.dataset.k] = el.value; toast('Plan updated.'); render(); }
    else if (el.dataset.a === 'barber') { S.user.look = S.user.look || {}; S.user.look[el.dataset.k] = +el.value; toast(el.dataset.k === 'hair' ? 'New hairstyle: ' + Art.HAIRS[+el.value] + '.' : 'New look.', 'good'); render(); }
    else if (el.dataset.a === 'worldLg') { view.world = el.value; render(); }
    else if (el.dataset.a === 'importFile' && el.files[0]) { Save.importFile(el.files[0]).then(() => { live = null; screen = 'home'; toast('Save imported.', 'good'); window.game && window.game._setScene('play'); render(); }).catch(err => toast('Import failed: ' + err.message, 'bad')); }
  });
  document.addEventListener('input', e => { const el = e.target; if ((el.dataset.a === 'cset' || el.dataset.a === 'cpers') && el.type === 'range') { const lab = el.closest('label'); if (lab) { const b = lab.querySelector('b'); if (b) b.textContent = el.value; } } });

  /** Keyboard: Enter on title starts a new career; Enter in the creator starts with current choices. */
  function key(code) {
    const typing = document.activeElement && ['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName);
    if (dialog) { if (code === 'Escape') ACT.dlgNo(); return; }
    if (!S || !S.user) {
      if (code === 'Enter' && screen !== 'create' && !typing) ACT.newCareer();
      else if (code === 'Enter' && screen === 'create' && !typing) startCareer();
      return;
    }
    if (typing) return;
    if (code === 'Space') advance(false);
    else if (code === 'KeyN') advance(true);
    else if (code === 'KeyG') ACT.town();
    else if (code === 'Escape' && live && !live.done) ACT.skipLive();
  }

  return { render, go, key, toast, refreshSlots, get screen() { return screen; }, get live() { return live; }, ACT, startCareer, _scrollTop: false };
})();
