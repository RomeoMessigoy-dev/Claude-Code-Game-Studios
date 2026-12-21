// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does living the week feel like a living football world that keeps producing stories?
// Date: 2026-12-21
// Anti-repetition memory. Remembers which lines, headlines and storyline events were used lately, so
// commentary, interviews, manager talk and news do not keep recycling the same words, and the same
// kind of event does not fire again before its cooldown. The memory is saved with the career.
'use strict';

const Fresh = (() => {
  function mem() { if (!S.fresh) S.fresh = { lines: {}, events: {}, heads: {} }; return S.fresh; }

  /** A line from a list that was not used lately under this key: up to 8 recent picks are avoided. */
  function line(key, list) {
    if (!list || !list.length) return '';
    if (list.length === 1) return list[0];
    const m = mem(), used = m.lines[key] || [];
    let opts = list.filter(x => !used.includes(x));
    if (!opts.length) opts = list.filter(x => x !== used[used.length - 1]);
    const x = Core.pick(opts);
    used.push(x);
    m.lines[key] = used.slice(-Math.min(list.length - 1, 8));
    return x;
  }
  /** Has this kind of event been quiet for long enough to happen again? */
  function ok(key, days) { const t = mem().events[key]; return t == null || S.day - t >= days; }
  function mark(key) { mem().events[key] = S.day; }
  /** Once per key per cooldown: true the first time, false until the cooldown passes. */
  function once(key, days) { if (!ok(key, days)) return false; mark(key); return true; }
  /** Was this exact headline printed within the last few weeks? Then it is not news. */
  function staleHead(head, days) {
    const m = mem(), t = m.heads[head];
    if (t != null && S.day - t < (days || 21)) return true;
    m.heads[head] = S.day;
    // keep the memory small
    const keys = Object.keys(m.heads);
    if (keys.length > 500) keys.sort((a, b) => m.heads[a] - m.heads[b]).slice(0, keys.length - 400).forEach(k => delete m.heads[k]);
    return false;
  }
  /** How many distinct kinds of story the user has lived this season (for the season narrative). */
  function seasonKinds() { const m = mem(); return Object.keys(m.events).filter(k => m.events[k] >= Core.dayOf(S.season, 7, 1)).length; }

  return { line, ok, mark, once, staleHead, seasonKinds };
})();
