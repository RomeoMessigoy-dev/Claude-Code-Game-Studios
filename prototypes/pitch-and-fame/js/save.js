// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does living the week feel like a living football world that keeps producing stories?
// Date: 2026-12-21
// Persistent local saves: three slots plus an autosave in IndexedDB (localStorage when
// IndexedDB is unavailable), and export/import of a save file. Nothing leaves the device.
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
  function meta() {
    const u = S.user, c = S.clubs[u.club];
    return { name: u.fn + ' ' + u.ln, club: c ? c.name : 'Free agent', date: Core.fmtDate(S.day, false), season: Core.seasonLabel(S.season), ovr: Player.overall(), age: Player.age(), savedAt: Date.now(), over: !!S.over };
  }
  /** Serialise the whole state. */
  function snapshot() { S.rs = Core.getSeed(); return JSON.parse(JSON.stringify(S)); }
  async function save(slot) { if (!S || !S.user) return false; const ok = await put(slot, { meta: meta(), state: snapshot() }); S.lastSave = { slot, day: S.day }; return ok; }
  async function load(slot) {
    const d = await get(slot); if (!d) return false;
    restore(d.state); return true;
  }
  function restore(state) { S = state; Core.seed(S.rs || 1); Comp.index(); }
  async function list() { const out = {}; for (const k of ['slot1', 'slot2', 'slot3', 'auto']) { const d = await get(k); out[k] = d ? d.meta : null; } return out; }
  let autoBusy = false;
  function auto() { if (autoBusy || !S || !S.user) return; autoBusy = true; save('auto').finally(() => { autoBusy = false; }); }
  function exportFile() {
    const blob = new Blob([JSON.stringify({ meta: meta(), state: snapshot() })], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = `pitch-and-fame-${S.user.ln.toLowerCase().replace(/\W/g, '')}-${S.season}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  function importFile(file) { return file.text().then(t => { const d = JSON.parse(t); if (!d.state || !d.state.user) throw new Error('Not a Pitch & Fame save'); restore(d.state); return true; }); }
  return { save, load, list, auto, del, exportFile, importFile, restore, snapshot };
})();
