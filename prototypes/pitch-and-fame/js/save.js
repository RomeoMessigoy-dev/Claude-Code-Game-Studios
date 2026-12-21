// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does living the week feel like a living football world that keeps producing stories?
// Date: 2026-12-21
// Saves: three slots plus an autosave in IndexedDB (localStorage when IndexedDB is
// unavailable), and export/import of a save file. When the game runs as a claude.ai artifact,
// each save is also kept, gzipped and in chunks, in the viewer's private artifact storage, so a
// career survives a new browser or device. Outside an artifact nothing leaves the device.
'use strict';

const Save = (() => {
  const DB = 'pitch-and-fame', STORE = 'saves';
  let dbp = null;
  function db() {
    if (dbp) return dbp;
    dbp = new Promise((res, rej) => {
      if (!window.indexedDB) return rej(new Error('no indexedDB'));
      const rq = indexedDB.open(DB, 1);
      rq.onupgradeneeded = () => rq.result.createObjectStore(STORE);
      rq.onsuccess = () => res(rq.result);
      rq.onerror = () => rej(rq.error);
    });
    return dbp;
  }
  async function put(key, val) {
    try { const d = await db(); await new Promise((res, rej) => { const tx = d.transaction(STORE, 'readwrite'); tx.objectStore(STORE).put(val, key); tx.oncomplete = res; tx.onerror = () => rej(tx.error); }); return true; }
    catch (e) { try { localStorage.setItem(DB + ':' + key, JSON.stringify(val)); return true; } catch (e2) { return false; } }
  }
  async function get(key) {
    try { const d = await db(); return await new Promise((res, rej) => { const tx = d.transaction(STORE, 'readonly'); const rq = tx.objectStore(STORE).get(key); rq.onsuccess = () => res(rq.result || null); rq.onerror = () => rej(rq.error); }); }
    catch (e) { try { const s = localStorage.getItem(DB + ':' + key); return s ? JSON.parse(s) : null; } catch (e2) { return null; } }
  }
  async function del(key) {
    try { const d = await db(); await new Promise((res) => { const tx = d.transaction(STORE, 'readwrite'); tx.objectStore(STORE).delete(key); tx.oncomplete = res; }); }
    catch (e) { localStorage.removeItem(DB + ':' + key); }
  }
  // ---------- artifact cloud storage (only inside a claude.ai artifact) ----------
  const CHUNK = 300000, CLOUD_GAP = 60000;
  let cloudp = null, lastCloudAuto = 0;
  /** Resolves { db, base } inside an artifact whose viewer can save, else null. Never throws. */
  function cloud() {
    if (cloudp) return cloudp;
    const timeout = ms => new Promise(r => setTimeout(() => r(null), ms));
    cloudp = (async () => {
      try {
        // the artifact runtime may attach window.claude a moment after the scripts run
        for (let i = 0; i < 15 && !(window.claude && window.claude.use); i++) await timeout(200);
        if (!(window.claude && window.claude.use)) return null;
        const use = n => window.claude.use(n);
        const [d, u] = await Promise.race([Promise.all([use('db'), use('user')]), timeout(20000).then(() => [null, null])]);
        if (!d || !u) return null;
        const id = await u.id(); if (!id) return null;
        return { db: d, base: 'data/users/' + id + '/' };
      } catch (e) { return null; }
    })();
    return cloudp;
  }
  async function zip(text) {
    if (!window.CompressionStream) return 'j' + text;
    const buf = await new Response(new Blob([text]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();
    let bin = ''; const b = new Uint8Array(buf);
    for (let i = 0; i < b.length; i += 0x8000) bin += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
    return 'z' + btoa(bin);
  }
  async function unzip(s) {
    if (s[0] === 'j') return s.slice(1);
    const bin = atob(s.slice(1)), b = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
    return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  }
  async function cloudPut(key, val) {
    const c = await cloud(); if (!c) return false;
    try {
      const packed = await zip(JSON.stringify(val.state)), n = Math.ceil(packed.length / CHUNK), stamp = Date.now();
      for (let i = 0; i < n; i++) await c.db.doc(c.base + key + '-' + stamp + '-' + i).set({ d: packed.slice(i * CHUNK, (i + 1) * CHUNK) });
      const old = await c.db.doc(c.base + key).get();
      await c.db.doc(c.base + key).set({ meta: val.meta, stamp, parts: n });
      if (old.exists) { const o = old.data(); for (let i = 0; i < (o.parts || 0); i++) c.db.doc(c.base + key + '-' + o.stamp + '-' + i).delete().catch(() => {}); }
      return true;
    } catch (e) { return false; }
  }
  async function cloudMeta(key) {
    const c = await cloud(); if (!c) return null;
    try { const s0 = await c.db.doc(c.base + key).get(); return s0.exists ? s0.data() : null; } catch (e) { return null; }
  }
  async function cloudGet(key) {
    const c = await cloud(), m = await cloudMeta(key); if (!c || !m) return null;
    try {
      let packed = '';
      for (let i = 0; i < m.parts; i++) { const p = await c.db.doc(c.base + key + '-' + m.stamp + '-' + i).get(); if (!p.exists) return null; packed += p.data().d; }
      return { meta: m.meta, state: JSON.parse(await unzip(packed)) };
    } catch (e) { return null; }
  }
  async function cloudDel(key) {
    const c = await cloud(), m = await cloudMeta(key); if (!c || !m) return;
    try { await c.db.doc(c.base + key).delete(); for (let i = 0; i < m.parts; i++) c.db.doc(c.base + key + '-' + m.stamp + '-' + i).delete().catch(() => {}); } catch (e) { /* nothing more to do */ }
  }

  function meta() {
    const u = S.user, c = S.clubs[u.club];
    return { name: u.fn + ' ' + u.ln, club: c ? c.name : 'Free agent', date: Core.fmtDate(S.day, false), season: Core.seasonLabel(S.season), ovr: Player.overall(), age: Player.age(), savedAt: Date.now(), over: !!S.over };
  }
  /** Serialise the whole state. */
  function snapshot() { S.rs = Core.getSeed(); return JSON.parse(JSON.stringify(S)); }
  /** Save to a slot: on this device, and in artifact storage when there is one (autosave there at most once a minute). */
  async function save(slot, isAuto) {
    if (!S || !S.user) return false;
    const val = { meta: meta(), state: snapshot() };
    const local = await put(slot, val);
    let remote = false;
    if (!isAuto || Date.now() - lastCloudAuto > CLOUD_GAP) { if (isAuto) lastCloudAuto = Date.now(); remote = await cloudPut(slot, val); }
    S.lastSave = { slot, day: S.day };
    return local || remote;
  }
  // The Save button: always this browser (instant, unlimited); the online copy at most once every two minutes,
  // so pressing it often never piles writes onto the artifact storage. Nothing here talks to Claude.
  const QUICK_GAP = 120000; let lastCloudQuick = 0;
  async function quick() {
    if (!S || !S.user) return { ok: false };
    const slot = S.lastSave && /^slot[123]$/.test(S.lastSave.slot) ? S.lastSave.slot : 'slot1';
    const val = { meta: meta(), state: snapshot() };
    const local = await put(slot, val);
    let online = 'skip';
    if (Date.now() - lastCloudQuick > QUICK_GAP) { lastCloudQuick = Date.now(); online = (await cloudPut(slot, val)) ? 'yes' : 'none'; }
    S.lastSave = { slot, day: S.day };
    return { ok: local || online === 'yes', slot, local, online, wait: Math.ceil((QUICK_GAP - (Date.now() - lastCloudQuick)) / 1000) };
  }
  /** Load the newer of the device copy and the artifact copy. */
  async function load(slot) {
    const [l, m] = await Promise.all([get(slot), cloudMeta(slot)]);
    let d = l;
    if (m && (!l || (m.meta.savedAt || 0) > (l.meta.savedAt || 0))) d = (await cloudGet(slot)) || l;
    if (!d) return false;
    restore(d.state); return true;
  }
  function restore(state) { S = state; Core.seed(S.rs || 1); migrate(); Comp.index(); }
  /** Careers saved before the real competition names: rename their leagues (the clubs stay as they were). */
  function migrate() {
    if (typeof Dev !== 'undefined') { Dev.ensureAll(); if (S.user) Dev.userDev(); }
    if (typeof Living !== 'undefined') Living.ensureAll();
    if (S.nations) World.ensureNations();
    if (typeof Records !== 'undefined') Records.ensure();
    if (typeof Rivals !== 'undefined' && S.user) Rivals.ensure();
    if (typeof Beefs !== 'undefined' && S.user) Beefs.ensure();
    Object.values(S.leagues || {}).forEach(lg => {
      const L = Data.LEAGUES[lg.country]; if (!L) return;
      const name = lg.youth ? L.top + ' U18 Academy League' : lg.tier === 1 ? L.top : L.lower[lg.tier - 2];
      if (!name || name === lg.name) return;
      lg.name = name;
      if (S.comps && S.comps[lg.id]) S.comps[lg.id].name = name;
    });
  }
  async function list() {
    const out = {};
    for (const k of ['slot1', 'slot2', 'slot3', 'auto']) {
      const [l, m] = await Promise.all([get(k), cloudMeta(k)]);
      const a = l ? l.meta : null, b = m ? m.meta : null;
      out[k] = a && b ? ((b.savedAt || 0) > (a.savedAt || 0) ? b : a) : (a || b);
    }
    return out;
  }
  async function delBoth(key) { await del(key); await cloudDel(key); }
  /** True once artifact storage answered for this viewer. */
  async function inCloud() { return !!(await cloud()); }
  let autoBusy = false;
  function auto() { if (autoBusy || !S || !S.user) return; autoBusy = true; save('auto', true).finally(() => { autoBusy = false; }); }
  function fileName() { return `pitch-and-fame-${S.user.ln.toLowerCase().replace(/\W/g, '')}-${S.season}.json`; }
  function exportText() { return JSON.stringify({ meta: meta(), state: snapshot() }); }
  /** Offer the save as a file: the artifact's downloads capability when there is one, else a browser download. Resolves to 'saved', 'declined' or 'none'. */
  async function exportFile() {
    const use = window.claude && window.claude.use;
    if (use) {
      let dl = null; try { dl = await Promise.race([use('downloads'), new Promise(r => setTimeout(() => r(null), 8000))]); } catch (e) { dl = null; }
      if (!dl) return 'none';
      try { await dl.save({ filename: fileName(), data: new Blob([exportText()], { type: 'application/json' }) }); return 'saved'; } catch (e) { return 'declined'; }
    }
    const blob = new Blob([exportText()], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = fileName(); a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    return 'saved';
  }
  function importText(t) { const d = JSON.parse(t); if (!d.state || !d.state.user) throw new Error('Not a Pitch & Fame save'); restore(d.state); return true; }
  function importFile(file) { return file.text().then(importText); }
  return { save, quick, load, list, auto, del: delBoth, exportFile, exportText, importFile, importText, restore, snapshot, inCloud };
})();
