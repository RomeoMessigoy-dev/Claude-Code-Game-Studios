// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does living the week feel like a living football world that keeps producing stories?
// Date: 2026-12-21
// Every figure in the game drawn as SVG in code: club crests, the player's avatar, flags,
// navigation icons, the match pitch with event markers, the xG timeline and small charts.
'use strict';

const Art = (() => {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /** Club crest: shield shape (crest 0-4) with a pattern (pat 0-4) in the club colours and initials. */
  function crest(club, size) {
    size = size || 40;
    if (!club) return `<svg width="${size}" height="${size}" viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="#26324a" stroke="#45577a"/></svg>`;
    const [a, b] = club.col || ['#ccc', '#333'];
    const shapes = [
      'M20 2 L36 7 L36 20 C36 30 28 36 20 39 C12 36 4 30 4 20 L4 7 Z',
      'M20 2 A18 18 0 1 1 19.9 2 Z',
      'M6 3 L34 3 L34 22 C34 31 27 36 20 39 C13 36 6 31 6 22 Z',
      'M20 1 L38 12 L33 36 L7 36 L2 12 Z',
      'M4 4 L36 4 L36 16 L20 39 L4 16 Z',
    ];
    const d = shapes[(club.crest || 0) % shapes.length];
    const id = 'cp' + String(club.id || club.code || 'x').replace(/\W/g, '') + size;
    const pats = [
      `<rect x="0" y="0" width="40" height="40" fill="${a}"/>`,
      `<rect width="40" height="40" fill="${a}"/><rect x="14" width="12" height="40" fill="${b}"/>`,
      `<rect width="40" height="40" fill="${a}"/>${[0, 1, 2, 3].map(i => `<rect x="${i * 10 + 5}" width="5" height="40" fill="${b}"/>`).join('')}`,
      `<rect width="40" height="40" fill="${a}"/><path d="M0 40 L40 0 L40 14 L14 40 Z" fill="${b}"/>`,
      `<rect width="40" height="20" fill="${a}"/><rect y="20" width="40" height="20" fill="${b}"/>`,
    ];
    const initials = esc((club.name || club.short || '').replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).map(w => w[0]).join('').slice(0, 3).toUpperCase());
    const light = lum(a) > 0.6 && (club.pat || 0) !== 4;
    return `<svg class="crest" width="${size}" height="${size}" viewBox="0 0 40 40" aria-label="${esc(club.name || '')} crest"><defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><g clip-path="url(#${id})">${pats[(club.pat || 0) % pats.length]}</g><path d="${d}" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.4"/><text x="20" y="${(club.crest % 5) === 4 ? 19 : 24}" text-anchor="middle" font-size="${initials.length > 2 ? 9 : 11}" font-weight="800" font-family="Inter,system-ui,sans-serif" fill="${light ? '#111' : '#fff'}" stroke="${light ? 'none' : 'rgba(0,0,0,.35)'}" stroke-width=".6">${initials}</text></svg>`;
  }
  function lum(hex) { const h = (hex || '#888').replace('#', ''); const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16); return ((n >> 16 & 255) * 0.299 + (n >> 8 & 255) * 0.587 + (n & 255) * 0.114) / 255; }

  /** Nation flag: two-colour banded flag from the nation's colours (fictionalised, not real flags). */
  function flag(nat, w) {
    w = w || 22; const h = Math.round(w * 0.68);
    const n = typeof nat === 'string' ? S.nations[nat] : nat;
    if (!n) return '';
    const [a, b] = n.col || ['#fff', '#333'];
    const v = (n.code || 'AAA').charCodeAt(0) % 3;
    const body = v === 0 ? `<rect width="30" height="20" fill="${a}"/><rect y="7" width="30" height="6" fill="${b}"/>`
      : v === 1 ? `<rect width="30" height="20" fill="${a}"/><rect x="10" width="10" height="20" fill="${b}"/>`
        : `<rect width="30" height="20" fill="${a}"/><path d="M0 0 L14 10 L0 20 Z" fill="${b}"/>`;
    return `<svg class="flag" width="${w}" height="${h}" viewBox="0 0 30 20" aria-label="${esc(n.name)}">${body}<rect width="30" height="20" fill="none" stroke="rgba(255,255,255,.35)"/></svg>`;
  }

  const SKIN = ['#f6d7c3', '#e8b896', '#c98e66', '#a26a45', '#7a4b2e', '#4f2f1d'];
  const HAIRC = ['#1b1410', '#3b2416', '#6b4423', '#a8743a', '#d8b46a', '#8c8c8c', '#b23a1e'];
  const HAIRS = ['Buzz cut', 'Short crop', 'Curly top', 'Long tied', 'Afro', 'Mohawk', 'Bald', 'Side part', 'Shoulder-length', 'Long flowing', 'Man bun', 'Dreadlocks', 'Long braids', 'Long curls', 'Mullet', 'Slicked back', 'Messy fringe', 'Surfer waves'];
  const BEARDS = ['Clean-shaven', 'Stubble', 'Full beard', 'Goatee'];
  const TATTOOS = ['None', 'Neck script', 'Arm sleeve', 'Neck and both arms'];
  /** The user's avatar: head, hair, beard and kit in club colours with shirt number. */
  function avatar(look, size, kit, num) {
    look = look || {}; size = size || 96;
    const skin = SKIN[look.skin || 0], hc = HAIRC[look.hairColor || 0];
    const [k1, k2] = kit || ['#2a6df4', '#ffffff'];
    // each style: [behind the head (long hair falls over the shoulders), on top of the head]
    const F = d => `<path d="${d}" fill="${hc}"/>`;
    const lock = (xs, y0, y1, w) => xs.map(x => `<path d="M${x} ${y0} C${x - 2.5} ${(y0 + y1) / 2} ${x + 2.5} ${(y0 + y1) / 2} ${x} ${y1}" stroke="${hc}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`).join('');
    const shade = d => `<path d="${d}" stroke="#000" stroke-opacity=".22" stroke-width="1" fill="none" stroke-linecap="round"/>`;
    const CAP = 'M25.5 32 C23.5 13 56.5 13 54.5 32 C53 25 48 21 40 21 C32 21 27 25 25.5 32 Z';
    const CROP = 'M25.5 33 C24 13 56 13 54.5 33 L53 27 C50 22 45 20.5 40 21 C34 20.5 29 22.5 27 27 Z';
    const curls = (rows) => rows.map(([y, xs, r]) => xs.map(x => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')).join('');
    const STY = [
      ['', `<path d="M26.5 31 C26 16 54 16 53.5 31 C53 24 48 20.5 40 20.5 C32 20.5 27 24 26.5 31 Z" fill="${hc}" opacity=".8"/>`],
      ['', F(CROP) + F('M26 31 L27.6 31 L28 38.5 L26.4 37.5 Z M54 31 L52.4 31 L52 38.5 L53.6 37.5 Z')],
      ['', `<g fill="${hc}">${curls([[17, [30, 35, 40, 45, 50], 5.2], [21, [26.5, 31, 35.5, 40, 44.5, 49, 53.5], 5.4], [27, [25.5, 54.5], 4.4]])}</g>`],
      [F('M49 22 C63 26 63 46 58 60 C55 52 54 41 48 31 Z') + shade('M54 30 C57 38 57 48 56 56'), F(CAP) + `<rect x="50" y="22.5" width="4" height="3" rx="1" fill="#000" opacity=".3"/>`],
      [`<ellipse cx="40" cy="25" rx="22" ry="18" fill="${hc}"/>`, F('M24.5 31 C23 19 30 14.5 40 14.5 C50 14.5 57 19 55.5 31 C52 24 46 22 40 22 C34 22 28 24 24.5 31 Z')],
      ['', `<path d="${CAP}" fill="${hc}" opacity=".3"/>` + F('M35.5 27 L34.5 9.5 L40 5.5 L45.5 9.5 L44.5 27 Z')],
      ['', ''],
      ['', F('M25.5 32 C24 13 56 13 54.5 32 C52 24 47 22 42 22 C38 24.5 32 28 26.5 31 Z') + shade('M43 15.5 C42.5 18 42 20 42 22')],
      [F('M24 28 C22 12 58 12 56 28 L57.5 53 C52 56 48 55 46 50 L34 50 C32 55 28 56 22.5 53 Z'), F('M25 34 C22 13 58 13 55 34 L55.5 45 C53.5 41 52.5 34 52 28 C48 22 44 21 40 21 C36 21 32 22 28 28 C27.5 34 26.5 41 24.5 45 Z')],
      [F('M23 28 C20 10 60 10 57 28 L60.5 64 C54 68 48 64 47 57 L33 57 C32 64 26 68 19.5 64 Z') + shade('M24 40 C23 50 22 58 22 64 M56 40 C57 50 58 58 58 64'), F('M24.5 36 C22 12 58 12 55.5 36 L56.5 52 C53.5 46 53 37 52.5 29 C50 23 45 20.5 41 21 L40 23.5 L39 21 C35 20.5 30 23 27.5 29 C27 37 26.5 46 23.5 52 Z') + shade('M40 14 L40 23')],
      ['', F(CAP) + `<circle cx="40" cy="12.5" r="6.5" fill="${hc}"/><rect x="36" y="17" width="8" height="2" rx="1" fill="#000" opacity=".3"/>`],
      [F('M23 30 C21 11 59 11 57 30 Z') + lock([24, 28.5, 33, 47, 51.5, 56], 24, 60, 4.4), F(CAP) + lock([27.5, 52.5], 26, 45, 3.6) + shade('M31 18 L32 22 M36 16.5 L36.5 21 M40 16 L40 21 M44 16.5 L43.5 21 M49 18 L48 22')],
      [lock([27, 31, 49, 53], 30, 62, 2.8) + `<g fill="#d4a017">${[27, 31, 49, 53].map(x => `<circle cx="${x}" cy="62.5" r="1.4"/>`).join('')}</g>`, F('M26 31 C25 15 55 15 54 31 C52 24 47 21 40 21 C33 21 28 24 26 31 Z') + shade('M31 22 L29 30 M35.5 20.5 L34.5 28.5 M40 20 L40 28 M44.5 20.5 L45.5 28.5 M49 22 L51 30')],
      [`<g fill="${hc}">${curls([[24, [21, 27, 53, 59], 6.2], [32, [20, 26, 54, 60], 6], [40, [21, 26.5, 53.5, 59], 5.8], [48, [22, 27.5, 52.5, 58], 5.5], [54, [24, 30, 50, 56], 5]])}<ellipse cx="40" cy="20" rx="19" ry="11"/></g>`, `<g fill="${hc}">${curls([[16.5, [31, 36, 41, 46, 50], 5], [21, [26, 30.5, 35, 40, 45, 49.5, 54], 5], [29, [25, 55], 4.4], [36, [24.8, 55.2], 3.8]])}</g>`],
      [F('M27 30 L24.5 57 C29.5 59.5 34 58.5 35 55 L45 55 C46 58.5 50.5 59.5 55.5 57 L53 30 Z'), F(CROP)],
      ['', F('M26 30 C25 13 55 13 54 30 C53 26 50 22.5 40 22.5 C30 22.5 27 26 26 30 Z') + `<path d="M31.5 18 C36.5 15.5 44 15.5 49 18.5" stroke="#fff" stroke-opacity=".28" stroke-width="1.5" fill="none"/>` + shade('M30 23 C34 19 46 19 50 23')],
      ['', F('M25.5 33 C23 12 57 12 54.5 33 C53.5 29.5 52.5 27 50.5 27.5 L48.5 23 L45.5 28.5 L42.5 23 L39.5 28.5 L36.5 23 L33.5 28.5 L30.5 24 L28.5 28.5 C27 29.5 26 31 25.5 33 Z')],
      [F('M24 28 C21 12 59 12 56 28 L58.5 49 C55.5 52 52 50 51 47 L29 47 C28 50 24.5 52 21.5 49 Z') + shade('M24 34 C23 40 25 44 23 48 M56 34 C57 40 55 44 57 48'), F('M25 35 C22 13 58 13 55 35 C54 30 53 27 51 26 C48 28 46 24 43 25 C40 27 38 23 35 25 C32 27 30 24 28 27 C27 29 26 32 25 35 Z')],
    ];
    const [hairBack, hair] = STY[(look.hair || 0) % STY.length];
    const beard = [``, `<path d="M30 40 C31 50 49 50 50 40 C48 46 32 46 30 40 Z" fill="${hc}" opacity=".35"/>`,
      `<path d="M29 37 C29 53 51 53 51 37 C50 44 46 47 40 47 C34 47 30 44 29 37 Z" fill="${hc}"/>`,
      `<path d="M36 44 C36 50 44 50 44 44 Z" fill="${hc}"/>`][(look.beard || 0) % 4];
    const ink = '#2b3f5c';
    const tattoo = [``,
      `<path d="M36 49 C38 52 42 52 44 49 M37.5 53 L42.5 53" stroke="${ink}" stroke-width="1.3" fill="none" opacity=".8"/>`,
      `<g stroke="${ink}" stroke-width="1.3" fill="none" opacity=".85"><path d="M16 70 C19 66 22 66 24 70 M15 75 L24 74 M18 66 L20 63"/><circle cx="19.5" cy="71.5" r="1.6"/></g>`,
      `<g stroke="${ink}" stroke-width="1.2" fill="none" opacity=".8"><path d="M36 49 C38 52 42 52 44 49"/><path d="M16 70 C19 66 22 66 24 70 M15 75 L24 74"/><path d="M57 70 L64 68 M58 74 L65 73"/></g>`][(look.tattoo || 0) % 4];
    return `<svg class="avatar" width="${size}" height="${size}" viewBox="0 0 80 80" aria-label="Player avatar">
      <rect width="80" height="80" rx="14" fill="url(#avbg)"/><defs><linearGradient id="avbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e2b47"/><stop offset="1" stop-color="#0d1526"/></linearGradient></defs>
      <path d="M12 80 C12 62 24 56 40 56 C56 56 68 62 68 80 Z" fill="${k1}"/>
      <path d="M33 56 L40 64 L47 56 Z" fill="${k2}"/>
      <text x="40" y="76" text-anchor="middle" font-size="10" font-weight="800" fill="${k2}" font-family="Inter,system-ui,sans-serif">${num || ''}</text>
      ${hairBack}
      <rect x="35" y="46" width="10" height="11" fill="${skin}"/>
      <ellipse cx="40" cy="34" rx="13" ry="15" fill="${skin}"/>
      <ellipse cx="27" cy="35" rx="2.5" ry="4" fill="${skin}"/><ellipse cx="53" cy="35" rx="2.5" ry="4" fill="${skin}"/>
      ${hair}${beard}${tattoo}
      <ellipse cx="35" cy="34" rx="1.6" ry="1.9" fill="#1a1a1a"/><ellipse cx="45" cy="34" rx="1.6" ry="1.9" fill="#1a1a1a"/>
      <path d="M33 30 L37 29.5 M43 29.5 L47 30" stroke="${hc}" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M36.5 42 C38.5 43.5 41.5 43.5 43.5 42" stroke="#7a3b2a" stroke-width="1.3" fill="none" stroke-linecap="round"/>
    </svg>`;
  }
  const BOOTS = [['Black', '#151515', '#e8e8e8'], ['White', '#f2f2f2', '#2a6df4'], ['Red', '#d62828', '#ffffff'], ['Blue', '#2a6df4', '#c6ff3d'], ['Gold', '#d4a017', '#151515'], ['Lime', '#9be22d', '#151515']];
  /** The user's football boot, side view, in the colour picked in the creator; 'signature' is the gold launch model. */
  function boot(look, size) {
    look = look || {}; size = size || 64;
    const sig = look.boots === 'signature';
    const [, body, stripe] = sig ? ['Signature', '#1a1a1a', '#f1c84b'] : BOOTS[(+look.boots || 0) % BOOTS.length];
    const studs = [22, 34, 52, 66].map(x => `<rect x="${x}" y="45" width="5" height="6" rx="1.5" fill="#8a8f99"/>`).join('');
    return `<svg class="boot" width="${size}" height="${Math.round(size * 0.6)}" viewBox="0 0 90 54" aria-label="Boots">
      <path d="M10 44 L10 20 C10 14 14 11 20 11 L34 11 C36 18 42 24 52 27 L72 32 C82 34 86 38 86 44 Z" fill="${body}" stroke="#0a0f1a" stroke-width="1.5"/>
      <path d="M12 44 L86 44" stroke="#0a0f1a" stroke-width="3"/>${studs}
      <path d="M30 22 L58 36 M36 18 L64 32" stroke="${stripe}" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M38 16 L44 13 M42 19 L48 16 M46 22 L52 19" stroke="${sig ? stripe : '#cfd6e2'}" stroke-width="1.4" stroke-linecap="round"/>
      ${sig ? `<path d="M18 30 L21 24 L24 30 L18 26 L24 26 Z" fill="${stripe}"/>` : ''}
    </svg>`;
  }
  /** Small generic person silhouette for other people (family, teammates, journalists). */
  function person(seed, size, col) {
    size = size || 34; const s = String(seed || 'x').split('').reduce((a, c) => a + c.charCodeAt(0), 0);
    const skin = SKIN[s % SKIN.length], hc = HAIRC[(s >> 2) % HAIRC.length];
    return `<svg class="person" width="${size}" height="${size}" viewBox="0 0 40 40"><rect width="40" height="40" rx="20" fill="${col || '#22304d'}"/><path d="M8 40 C8 30 14 27 20 27 C26 27 32 30 32 40 Z" fill="#3a4a6b"/><circle cx="20" cy="17" r="8" fill="${skin}"/><path d="M12 16 C12 8 28 8 28 16 C26 11 14 11 12 16 Z" fill="${hc}"/></svg>`;
  }

  // Navigation and UI icons, stroked line art.
  const ICONS = {
    phone: 'M8 2 H16 A1.5 1.5 0 0 1 17.5 3.5 V20.5 A1.5 1.5 0 0 1 16 22 H8 A1.5 1.5 0 0 1 6.5 20.5 V3.5 A1.5 1.5 0 0 1 8 2 M11 19 H13',
    town: 'M3 21 V10 L8 6 L13 10 V21 M13 21 V4 H21 V21 M2 21 H22 M6 14 H10 M16 8 H18 M16 12 H18 M16 16 H18',
    home: 'M4 11 L12 4 L20 11 M6 10 V20 H18 V10',
    profile: 'M12 12 A4 4 0 1 0 12 4 A4 4 0 1 0 12 12 M4 21 C4 16 8 14 12 14 C16 14 20 16 20 21',
    match: 'M12 3 A9 9 0 1 0 12.01 3 M12 7 L15.5 9.5 L14 13.5 H10 L8.5 9.5 Z',
    training: 'M3 12 H6 M18 12 H21 M6 8 V16 M18 8 V16 M8 10 V14 M16 10 V14 M8 12 H16',
    transfers: 'M4 8 H18 L14 4 M20 16 H6 L10 20',
    news: 'M4 5 H17 V19 H6 A2 2 0 0 1 4 17 Z M17 9 H20 V17 A2 2 0 0 1 17 19 M7 9 H14 M7 12 H14 M7 15 H11',
    social: 'M7 10 A2.5 2.5 0 1 0 7 15 A2.5 2.5 0 1 0 7 10 M17 4 A2.5 2.5 0 1 0 17 9 A2.5 2.5 0 1 0 17 4 M17 15 A2.5 2.5 0 1 0 17 20 A2.5 2.5 0 1 0 17 15 M9 11.5 L15 7.5 M9 13.5 L15 17',
    finance: 'M3 7 H21 V18 H3 Z M3 10 H21 M16 14 H18',
    lifestyle: 'M12 3 L14.5 9 L21 9.5 L16 13.5 L17.5 20 L12 16.5 L6.5 20 L8 13.5 L3 9.5 L9.5 9 Z',
    relations: 'M12 20 C4 14 3 9 6 6 C8.5 3.5 11 5 12 7 C13 5 15.5 3.5 18 6 C21 9 20 14 12 20 Z',
    club: 'M12 3 L20 6 V12 C20 17 16 20 12 21 C8 20 4 17 4 12 V6 Z',
    national: 'M5 21 V4 M5 4 H18 L15.5 8 L18 12 H5',
    calendar: 'M4 6 H20 V20 H4 Z M4 10 H20 M8 3 V7 M16 3 V7',
    inbox: 'M3 6 H21 V18 H3 Z M3 6 L12 13 L21 6',
    awards: 'M7 4 H17 V8 A5 5 0 0 1 7 8 Z M12 13 V17 M8 20 H16 M7 5 H4 C4 8 5 9 7 9 M17 5 H20 C20 8 19 9 17 9',
    career: 'M4 19 L9 13 L13 16 L20 7 M15 7 H20 V12',
    world: 'M12 3 A9 9 0 1 0 12.01 3 M3 12 H21 M12 3 C8 7 8 17 12 21 C16 17 16 7 12 3',
    history: 'M4 4 V9 H9 M4.6 9 A8 8 0 1 1 4 13 M12 8 V12 L15 14',
    save: 'M5 4 H16 L20 8 V20 H5 Z M8 4 V9 H15 V4 M8 14 H17 V20 H8 Z',
    next: 'M6 5 L14 12 L6 19 M14 5 L20 12 L14 19',
    play: 'M7 4 L19 12 L7 20 Z',
    sound: 'M4 9 H8 L13 5 V19 L8 15 H4 Z M16 9 C18 11 18 13 16 15',
    mute: 'M4 9 H8 L13 5 V19 L8 15 H4 Z M16 9 L21 15 M21 9 L16 15',
    alert: 'M12 3 L22 20 H2 Z M12 9 V14 M12 17 V17.5',
    injury: 'M10 3 H14 V10 H21 V14 H14 V21 H10 V14 H3 V10 H10 Z',
    star: 'M12 3 L14.5 9 L21 9.5 L16 13.5 L17.5 20 L12 16.5 L6.5 20 L8 13.5 L3 9.5 L9.5 9 Z',
    check: 'M4 12 L10 18 L20 6',
    heart: 'M12 20 C4 14 3 9 6 6 C8.5 3.5 11 5 12 7 C13 5 15.5 3.5 18 6 C21 9 20 14 12 20 Z',
    comment: 'M4 5 H20 V16 H10 L5 20 V16 H4 Z',
    camera: 'M4 8 H8 L10 5 H14 L16 8 H20 V19 H4 Z M12 10 A3.5 3.5 0 1 0 12 17 A3.5 3.5 0 1 0 12 10',
    ball: 'M12 3 A9 9 0 1 0 12.01 3 M12 7 L15.5 9.5 L14 13.5 H10 L8.5 9.5 Z',
    card: 'M8 4 H16 V20 H8 Z',
    whistle: 'M3 10 H14 A5 5 0 1 1 9 15 H3 Z M14 10 L19 6',
    sub: 'M6 4 V16 L3 13 M18 20 V8 L21 11',
  };
  function icon(name, size, cls) {
    size = size || 18;
    const p = ICONS[name] || ICONS.ball;
    const fill = name === 'card' ? 'currentColor' : 'none';
    return `<svg class="ic ${cls || ''}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
  }

  /** The pitch with markers for shots and goals in a match. */
  function pitch(res, upto, fx) {
    const W = 340, H = 220;
    let marks = '';
    const ev = res.events.filter(e => e.m <= (upto == null ? 200 : upto) && ['goal', 'save', 'miss', 'block'].includes(e.t));
    ev.forEach((e, i) => {
      const seed = (e.m * 37 + i * 11 + (e.text || '').length) % 100;
      const dx = 18 + (seed % 40) * 1.1, y = 40 + ((seed * 7) % 140);
      const x = e.side === 0 ? W - dx : dx;
      const col = e.side === 0 ? (res.home.col || ['#fff'])[0] : (res.away.col || ['#fff'])[0];
      const isU = e.pid === 'U';
      if (e.t === 'goal') marks += `<circle cx="${x}" cy="${y}" r="7" fill="${col}" stroke="#fff" stroke-width="2"/>${isU ? `<circle cx="${x}" cy="${y}" r="11" fill="none" stroke="#ffd34d" stroke-width="2"/>` : ''}`;
      else marks += `<circle cx="${x}" cy="${y}" r="3.5" fill="none" stroke="${col}" stroke-width="1.6" opacity=".85"/>${isU ? `<circle cx="${x}" cy="${y}" r="6" fill="none" stroke="#ffd34d" stroke-width="1"/>` : ''}`;      // the latest chance in a live match: a ring that ripples out from where it happened
      if (fx && fx.last === e && fx.ago < 2400) marks += `<circle class="ping" cx="${x}" cy="${y}" r="5" fill="none" stroke="${e.t === 'goal' ? '#ffd34d' : '#fff'}" stroke-width="2" style="animation-delay:-${Math.max(0, fx.ago).toFixed(0)}ms"/>`;
    });
    return `<svg class="pitch" viewBox="0 0 ${W} ${H}" aria-label="Pitch with shots">
      <defs><pattern id="stripes" width="40" height="${H}" patternUnits="userSpaceOnUse"><rect width="20" height="${H}" fill="#1f6b3a"/><rect x="20" width="20" height="${H}" fill="#237541"/></pattern></defs>
      <rect width="${W}" height="${H}" rx="8" fill="url(#stripes)"/>
      <g stroke="rgba(255,255,255,.7)" stroke-width="1.5" fill="none">
        <rect x="8" y="8" width="${W - 16}" height="${H - 16}"/><line x1="${W / 2}" y1="8" x2="${W / 2}" y2="${H - 8}"/><circle cx="${W / 2}" cy="${H / 2}" r="28"/>
        <rect x="8" y="${H / 2 - 50}" width="48" height="100"/><rect x="${W - 56}" y="${H / 2 - 50}" width="48" height="100"/>
        <rect x="8" y="${H / 2 - 22}" width="16" height="44"/><rect x="${W - 24}" y="${H / 2 - 22}" width="16" height="44"/>
        <path d="M56 ${H / 2 - 20} A26 26 0 0 1 56 ${H / 2 + 20}"/><path d="M${W - 56} ${H / 2 - 20} A26 26 0 0 0 ${W - 56} ${H / 2 + 20}"/>
      </g><g fill="#fff"><circle cx="${W / 2}" cy="${H / 2}" r="2"/></g>${marks}</svg>`;
  }

  /** Cumulative xG race chart. */
  function xgChart(res, upto) {
    const W = 340, H = 110, max = Math.max(1, ...res.timeline.map(t => Math.max(t[1], t[2]))) * 1.1;
    const tl = res.timeline.filter(t => t[0] <= (upto == null ? 200 : upto));
    const endM = Math.max(90, ...res.timeline.map(t => t[0]));
    const X = m => 24 + (W - 34) * m / endM, Y = v => H - 18 - (H - 30) * v / max;
    const line = i => { let d = `M${X(0)} ${Y(0)}`, last = 0; tl.forEach(t => { d += ` L${X(t[0])} ${Y(last)} L${X(t[0])} ${Y(t[i])}`; last = t[i]; }); d += ` L${X(upto == null ? endM : Math.min(upto, endM))} ${Y(last)}`; return d; };
    const goals = res.events.filter(e => e.t === 'goal' && e.m <= (upto == null ? 200 : upto)).map(e => `<circle cx="${X(e.m)}" cy="${H - 10}" r="4" fill="${e.side === 0 ? res.home.col[0] : res.away.col[0]}" stroke="#fff"/>`).join('');
    return `<svg class="xg" viewBox="0 0 ${W} ${H}" aria-label="xG timeline"><g stroke="rgba(255,255,255,.12)">${[0, 45, 90].map(m => `<line x1="${X(m)}" y1="6" x2="${X(m)}" y2="${H - 18}"/>`).join('')}</g>
      <text x="${X(45)}" y="${H - 1}" fill="#7f8db0" font-size="9" text-anchor="middle">45'</text><text x="${X(90)}" y="${H - 1}" fill="#7f8db0" font-size="9" text-anchor="middle">90'</text>
      <path d="${line(1)}" stroke="${safeCol(res.home.col[0])}" stroke-width="2.2" fill="none"/><path d="${line(2)}" stroke="${safeCol(res.away.col[0], res.away.col[1])}" stroke-width="2.2" fill="none" stroke-dasharray="5 3"/>${goals}</svg>`;
  }
  function safeCol(c, alt) { return lum(c) < 0.12 ? (alt && lum(alt) > 0.2 ? alt : '#8fa6d9') : c; }

  /** Sparkline of recent values. */
  function spark(vals, w, h, lo, hi) {
    w = w || 120; h = h || 30; if (!vals.length) return `<svg width="${w}" height="${h}"></svg>`;
    lo = lo == null ? Math.min(...vals) : lo; hi = hi == null ? Math.max(...vals) : hi; const rg = hi - lo || 1;
    const pts = vals.map((v, i) => `${(vals.length === 1 ? w / 2 : i * (w - 4) / (vals.length - 1) + 2).toFixed(1)},${(h - 3 - (v - lo) / rg * (h - 6)).toFixed(1)}`).join(' ');
    return `<svg class="spark" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><polyline points="${pts}" fill="none" stroke="#4da3ff" stroke-width="2" stroke-linejoin="round"/></svg>`;
  }
  /** Ring meter 0-100. */
  function ring(v, label, col, size) {
    size = size || 64; const r = 26, c = 2 * Math.PI * r, f = Math.max(0, Math.min(100, v)) / 100;
    return `<svg class="ring" width="${size}" height="${label ? Math.round(size * 78 / 64) : size}" viewBox="0 0 64 ${label ? 78 : 64}"><circle cx="32" cy="32" r="${r}" stroke="#1f2a44" stroke-width="7" fill="none"/><circle cx="32" cy="32" r="${r}" stroke="${col || '#4da3ff'}" stroke-width="7" fill="none" stroke-dasharray="${(c * f).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 32 32)" stroke-linecap="round"/><text x="32" y="37.5" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">${Math.round(v)}</text>${label ? `<text x="32" y="75" text-anchor="middle" font-size="10" font-weight="600" fill="#a9b6d3">${esc(label)}</text>` : ''}</svg>`;
  }
  /** Trophy figure: cup, shield or ball by trophy kind. */
  /** A trophy or award drawing. Awards: 'ball' (player of the year), 'boot' (scoring), 'glove' (goalkeeping) or 'award' (medal); `tone` gold, silver or bronze. */
  function trophy(kind, size, tone) {
    size = size || 44;
    const TONE = { gold: ['#f2c14e', '#b8860b'], silver: ['#d9dde6', '#8a93a6'], bronze: ['#e0a45a', '#9a5b22'] };
    const [t1, t2] = TONE[tone] || TONE.gold;
    const base = `<path d="M13 33 H27 L29 38 H11 Z" fill="#2a3550"/><rect x="16" y="29" width="8" height="5" fill="${t2}"/>`;
    if (kind === 'ball') return `<svg class="trophy" width="${size}" height="${size}" viewBox="0 0 40 40"><circle cx="20" cy="16" r="12" fill="${t1}" stroke="${t2}" stroke-width="1.2"/><path d="M20 10 L25 13.5 L23 19.5 H17 L15 13.5 Z" fill="${t2}"/><path d="M20 4 V10 M25 13.5 L31 11 M23 19.5 L26.5 25 M17 19.5 L13.5 25 M15 13.5 L9 11" stroke="${t2}" stroke-width="1.2"/>${base}</svg>`;
    if (kind === 'boot') return `<svg class="trophy" width="${size}" height="${size}" viewBox="0 0 40 40"><path d="M12 5 H21 V15 C21 17 23 18 26 19 C31 20.5 33 22 33 25 V27 H9 C8 27 8 26 9 24 L12 17 Z" fill="${t1}" stroke="${t2}" stroke-width="1.2"/><path d="M12 11 H21 M10.5 22 H33" stroke="${t2}" stroke-width="1.1"/><circle cx="13" cy="29" r="1.6" fill="${t2}"/><circle cx="20" cy="29" r="1.6" fill="${t2}"/><circle cx="28" cy="29" r="1.6" fill="${t2}"/>${base.replace('y="29"', 'y="31"').replace('height="5"', 'height="3"')}</svg>`;
    if (kind === 'glove') return `<svg class="trophy" width="${size}" height="${size}" viewBox="0 0 40 40"><path d="M11 27 V13 C11 11 14 11 14 13 V8 C14 6 17 6 17 8 V6 C17 4 20 4 20 6 V7 C20 5 23 5 23 7 V9 C23 7 26 7 26 9 V18 L29 14 C30.5 12.5 32.5 14 31.5 16 L26 26 V28 H11 Z" fill="${t1}" stroke="${t2}" stroke-width="1.2" stroke-linejoin="round"/><rect x="11" y="24" width="15" height="4" fill="${t2}"/>${base}</svg>`;
    if (kind === 'award') return `<svg class="trophy" width="${size}" height="${size}" viewBox="0 0 40 40"><path d="M13 3 L20 14 L27 3 H22 L20 7 L18 3 Z" fill="#3d8bff"/><circle cx="20" cy="23" r="11" fill="${t1}" stroke="${t2}" stroke-width="1.5"/><circle cx="20" cy="23" r="7" fill="none" stroke="${t2}" stroke-width="1"/><path d="M20 18.5 L21.4 21.6 L24.7 21.8 L22.2 24 L23 27.3 L20 25.5 L17 27.3 L17.8 24 L15.3 21.8 L18.6 21.6 Z" fill="${t2}"/></svg>`;
    const gold = kind === 'league' || kind === 'cont' || kind === 'CC' || kind === 'wc' || kind === 'intl' ? '#f2c14e' : kind === 'cup' || kind === 'lcup' || kind === 'csuper' ? '#d9dde6' : '#e0a45a';
    if (kind === 'award' || kind === 'ball') return `<svg class="trophy" width="${size}" height="${size}" viewBox="0 0 40 40"><circle cx="20" cy="17" r="11" fill="${gold}"/><path d="M20 9 L24 12 L22.5 17 H17.5 L16 12 Z" fill="#8a6a1a" opacity=".6"/><rect x="14" y="30" width="12" height="4" rx="1" fill="#6b5320"/><rect x="18" y="27" width="4" height="4" fill="${gold}"/></svg>`;
    if (kind === 'league') return `<svg class="trophy" width="${size}" height="${size}" viewBox="0 0 40 40"><path d="M11 5 H29 V12 C29 19 24 23 20 23 C16 23 11 19 11 12 Z" fill="${gold}"/><path d="M11 7 H6 C6 13 8 15 11 15 M29 7 H34 C34 13 32 15 29 15" stroke="${gold}" stroke-width="2" fill="none"/><rect x="18" y="23" width="4" height="7" fill="${gold}"/><rect x="12" y="30" width="16" height="5" rx="1" fill="#6b5320"/></svg>`;
    return `<svg class="trophy" width="${size}" height="${size}" viewBox="0 0 40 40"><path d="M13 4 H27 L25 16 C24 20 22 22 20 22 C18 22 16 20 15 16 Z" fill="${gold}"/><path d="M13 6 C7 6 7 13 14 14 M27 6 C33 6 33 13 26 14" stroke="${gold}" stroke-width="2" fill="none"/><rect x="18" y="22" width="4" height="8" fill="${gold}"/><path d="M12 30 H28 L26 36 H14 Z" fill="#6b5320"/></svg>`;
  }

  return { crest, flag, avatar, boot, BOOTS, person, icon, pitch, xgChart, spark, ring, trophy, SKIN, HAIRC, HAIRS, BEARDS, TATTOOS, ICONS, lum };
})();
