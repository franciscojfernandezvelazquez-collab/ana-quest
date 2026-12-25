/* ANA QUEST · Guardado local: IndexedDB + copia en localStorage + instantáneas diarias. Nada sale del dispositivo. */
(function (root) {
  'use strict';
  const AQ = (root.AQ = root.AQ || {});
  const KEY = 'anaquest.v1', DB = 'anaquest', SNAPS = 7;
  let db = null, timer = 0;

  const fresh = () => ({
    v: 1, rev: 0, saved: 0, created: Date.now(),
    profile: { name: 'Ana', ready: false, hero: { skin: 0, hair: 0, hairc: 1, cloak: 1 }, pet: { sp: 'dragon', name: '', hue: 3, pattern: 1, ears: 2, worn: [] }, interests: ['fantasia'] },
    diag: { ch: 0, res: {}, fingers: 0, how: {} },
    learn: { facts: {}, log: [], strat: {}, again: [], pend: {} },
    sessions: [],
    game: { xp: 0, coins: 20, own: [], treasures: [], book: {}, clear: [], ach: {}, plays: {}, lab: {}, talks: 0 },
    set: { sfx: true, music: false, voice: true, subs: true, rate: 0.95, voiceURI: '', motion: false, big: false, maxNew: 2 },
    parent: { pin: '', lastExport: 0 }
  });

  const num = (x, d) => (typeof x === 'number' && isFinite(x) ? x : d);
  const pickOf = (x, a, d) => (a.includes(x) ? x : d);
  /** Valida y limpia cualquier estado (guardado o importado). Devuelve null si no es utilizable. */
  function clean(s) {
    if (!s || typeof s !== 'object' || !s.profile || !s.learn || typeof s.learn.facts !== 'object') return null;
    const o = fresh(), A = AQ.art, ids = AQ.mult.items;
    o.rev = num(s.rev, 0); o.saved = num(s.saved, 0); o.created = num(s.created, o.created);
    const p = s.profile, h = p.hero || {}, q = p.pet || {};
    o.profile.name = String(p.name || 'Ana').slice(0, 20); o.profile.ready = !!p.ready;
    o.profile.hero = { skin: num(h.skin, 0) % 5 | 0, hair: num(h.hair, 0) % 5 | 0, hairc: num(h.hairc, 1) % 7 | 0, cloak: num(h.cloak, 0) % 6 | 0 };
    const shop = AQ.SHOP.map((x) => x.k), list = (a, ok) => [...new Set((Array.isArray(a) ? a : []).filter((x) => ok.includes(x)))];
    o.profile.pet = { sp: pickOf(q.sp, Object.keys(A.PET), 'dragon'), name: String(q.name || '').slice(0, 16), hue: num(q.hue, 3) % 6 | 0, pattern: num(q.pattern, 0) % 3 | 0, ears: num(q.ears, 0) % 3 | 0, worn: list(q.worn, shop) };
    o.profile.interests = list(p.interests, Object.keys(A.SYM)); if (!o.profile.interests.length) o.profile.interests = ['fantasia'];
    const d = s.diag || {}; o.diag = { ch: Math.min(4, Math.max(0, num(d.ch, 0) | 0)), res: {}, fingers: num(d.fingers, 0), how: {} };
    for (const k in d.res || {}) if (/^[\w×+?=]{1,16}$/.test(k)) o.diag.res[k] = d.res[k] ? 1 : 0;
    for (const k of ['sabia', 'truco', 'dibujo', 'dedos', 'suerte']) if (d.how && num(d.how[k])) o.diag.how[k] = d.how[k];
    const L = s.learn;
    for (const id of ids) { const f = L.facts[id]; if (!f) continue; const e = {}; for (const k in f.err || {}) if (/^\d{1,4}$/.test(k)) e[k] = num(f.err[k], 0);
      const nums = (a) => (Array.isArray(a) ? a.filter((x) => num(x) != null) : []);
      o.learn.facts[id] = { n: num(f.n, 0), ok: num(f.ok, 0), bad: num(f.bad, 0), err: e, ms: nums(f.ms), hints: num(f.hints, 0), hinted: num(f.hinted, 0), comp: num(f.comp, 0.3), last: num(f.last, 0), due: num(f.due, 0), step: Math.max(-1, Math.min(6, num(f.step, -1))), ease: num(f.ease, 1), days: nums(f.days), lapses: num(f.lapses, 0), slip: f.slip ? 1 : 0, top: num(f.top, 0), intro: num(f.intro, 0) }; }
    const word = (x) => (/^[\w]{0,16}$/.test(x) ? x : '');
    o.learn.log = (Array.isArray(L.log) ? L.log : []).filter((e) => Array.isArray(e) && ids.includes(e[1]) && num(e[0])).map((e) => [e[0], e[1], e[2] ? 1 : 0, num(e[3], 0), num(e[4], 0), word(e[5]), /^\d{1,4}$/.test(e[6]) ? Number(e[6]) : '', word(e[7]), e[8] ? 1 : 0]).slice(-6000);
    for (const k in AQ.mult.stratName) { const t = (L.strat || {})[k]; if (t) o.learn.strat[k] = { n: num(t.n, 0), ok: num(t.ok, 0) }; }
    o.learn.again = list(L.again, ids); for (const id of ids) { const k = (L.pend || {})[id]; if (AQ.mult.stratName[k]) o.learn.pend[id] = k; }
    o.sessions = (Array.isArray(s.sessions) ? s.sessions : []).filter((x) => x && num(x.t)).slice(-1500).map((x) => ({ t: x.t, ms: num(x.ms, 0), n: num(x.n, 0), ok: num(x.ok, 0), hints: num(x.hints, 0), last: num(x.last, x.t), full: x.full ? 1 : 0, up: (Array.isArray(x.up) ? x.up : []).filter((u) => Array.isArray(u) && ids.includes(u[0]) && AQ.stateLabel[u[1]]), fresh: list(x.fresh, ids), rec: list(x.rec, ids), games: list(x.games, Object.keys(AQ.games || {})) }));
    const g = s.game || {}; o.game.xp = num(g.xp, 0); o.game.coins = num(g.coins, 0); o.game.own = list(g.own, shop); o.game.treasures = (Array.isArray(g.treasures) ? g.treasures : []).filter((x) => x >= 0 && x < 16); o.game.talks = num(g.talks, 0);
    for (const id of ids) { const k = (g.book || {})[id]; if (AQ.mult.stratName[k]) o.game.book[id] = k; } o.game.clear = [0, 1, 2, 3].filter((w) => Array.isArray(g.clear) && g.clear.includes(w));
    for (const k in AQ.games || {}) if (num((g.plays || {})[k])) o.game.plays[k] = g.plays[k];
    for (const k in g.lab || {}) if (/^\w{1,12}$/.test(k)) o.game.lab[k] = 1;
    for (const a of AQ.ACH) if (num((g.ach || {})[a.k])) o.game.ach[a.k] = g.ach[a.k];
    const t = s.set || {}; for (const k of ['sfx', 'music', 'voice', 'subs', 'motion', 'big']) if (typeof t[k] === 'boolean') o.set[k] = t[k];
    o.set.rate = Math.min(1.3, Math.max(0.6, num(t.rate, 0.95))); o.set.maxNew = Math.min(2, Math.max(0, num(t.maxNew, 2))); o.set.voiceURI = String(t.voiceURI || '').slice(0, 200);
    o.parent = { pin: /^\d{4}$/.test((s.parent || {}).pin) ? s.parent.pin : '', lastExport: num((s.parent || {}).lastExport, 0) };
    return o;
  }

  const idb = (mode, fn) => new Promise((res) => { if (!db) return res(null); try { const t = db.transaction('kv', mode), r = fn(t.objectStore('kv')); t.oncomplete = () => res(r && r.result); t.onerror = t.onabort = () => res(null); } catch (e) { res(null); } });
  function openDb() { return new Promise((res) => { let done = false; const fin = (x) => { if (!done) { done = true; db = x; res(x); } }; try { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => fin(r.result); r.onerror = r.onblocked = () => fin(null); setTimeout(() => fin(null), 2500); } catch (e) { fin(null); } }); }
  const readLS = () => { try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return null; } };
  const parse = (x) => { try { return clean(typeof x === 'string' ? JSON.parse(x) : x); } catch (e) { return null; } };

  async function load() {
    await openDb();
    const a = readLS(), b = parse(await idb('readonly', (s) => s.get('current')));
    let best = [a, b].filter(Boolean).sort((x, y) => y.rev - x.rev)[0], from = 'actual';
    if (!best) { for (const s of await snapshots()) { best = parse(s.data); if (best) { from = 'copia del ' + s.day; break; } } }
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) {}
    AQ.state = best || fresh(); return { found: !!best, from };
  }
  function write() {
    clearTimeout(timer); timer = 0; const s = AQ.state; if (!s) return false;
    s.rev++; s.saved = Date.now(); const j = JSON.stringify(s); let ok = false;
    try { localStorage.setItem(KEY, j); ok = true; } catch (e) { /* lleno o bloqueado: queda IndexedDB */ }
    if (db) { ok = true; const d = new Date(), day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; idb('readwrite', (st) => { st.put(j, 'current'); if (s.profile.ready) st.put(j, 'snap:' + day); }); if (s.rev % 25 === 1) prune(); }
    AQ.store.ok = ok; return ok;
  }
  const save = () => { if (!timer) timer = setTimeout(write, 250); };
  async function snapshots() { const k = (await idb('readonly', (s) => s.getAllKeys())) || [], out = []; for (const x of k.filter((y) => String(y).startsWith('snap:')).sort().reverse()) out.push({ day: x.slice(5), data: await idb('readonly', (s) => s.get(x)) }); return out; }
  async function prune() { const k = ((await idb('readonly', (s) => s.getAllKeys())) || []).filter((x) => String(x).startsWith('snap:')).sort(); for (const x of k.slice(0, Math.max(0, k.length - SNAPS))) idb('readwrite', (s) => s.delete(x)); }
  const sum = (t) => { let h = 5381; for (let i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0; return h.toString(16); };
  function exportText() { write(); const s = JSON.parse(JSON.stringify(AQ.state)); delete s.parent; const d = JSON.stringify(s); return JSON.stringify({ app: 'ANA QUEST', format: 1, when: new Date().toISOString(), sum: sum(d), data: d }); }
  function importText(t) {
    let o; try { o = JSON.parse(t); } catch (e) { throw new Error('El archivo no es una copia de ANA QUEST.'); }
    if (o.app !== 'ANA QUEST' || typeof o.data !== 'string') throw new Error('El archivo no es una copia de ANA QUEST.');
    if (sum(o.data) !== o.sum) throw new Error('La copia está dañada o incompleta. Prueba con otra.');
    const s = clean(JSON.parse(o.data)); if (!s) throw new Error('La copia no contiene un progreso válido.');
    return replace(s);
  }
  function replace(s) { const old = AQ.state; if (old && old.profile.ready) idb('readwrite', (st) => st.put(JSON.stringify(old), 'snap:0000 (antes de restaurar)')); s.rev = Math.max(s.rev, old ? old.rev : 0) + 1; if (old) s.parent = old.parent; AQ.state = s; write(); return s; }
  function reset() { const s = fresh(); return replace(s); }
  function newer() { const a = readLS(); return a && AQ.state && a.rev > AQ.state.rev ? a : null; }
  AQ.store = { load, save, write, clean, fresh, snapshots, exportText, importText, replace, reset, newer, ok: true };
  if (typeof module !== 'undefined') module.exports = AQ;
})(typeof window !== 'undefined' ? window : globalThis);
