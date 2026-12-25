/* ANA QUEST · Arranque, mapa, aventura diaria, refugio y ajustes. */
(function (root) {
  'use strict';
  const AQ = root.AQ, A = AQ.art, M = AQ.mult, U = AQ.ui, T = AQ.time, { $, $$, el, wait, esc, shuffle, rand } = U;
  const show = AQ.analytics.show, S = () => AQ.state;
  AQ.version = '1.1.0';

  AQ.bind = () => { AQ.eng = new AQ.Engine(M, S().learn); S().learn = AQ.eng.data; if (!S().learn.pend) S().learn.pend = {}; applySet(); };
  const applySet = () => { document.body.classList.toggle('big', S().set.big); document.documentElement.classList.toggle('calm', S().set.motion); };
  const litIds = () => M.core.filter((id) => { const f = S().learn.facts[id]; return f && f.top >= 2; });
  AQ.petStage = () => { const n = litIds().length; return n >= 28 ? 3 : n >= 16 ? 2 : n >= 6 ? 1 : 0; };
  const lv = (id) => ({ unseen: 0, discovering: 1, learning: 2, consolidating: 3, review: 3, mastered: 4 }[AQ.eng.state(id)]);

  /* ---------- Sesiones: tiempo activo, no cronometrado a la vista ---------- */
  let lastAct = 0;
  const cur = () => { const a = S().sessions; return a[a.length - 1]; };
  AQ.touch = () => { lastAct = Date.now(); let s = cur(); if (!s || Date.now() - s.last > 18e5) { s = { t: Date.now(), last: Date.now(), ms: 0, n: 0, ok: 0, hints: 0, full: 0, up: [], fresh: [], rec: [], games: [] }; S().sessions.push(s); } s.last = Date.now(); return s; };
  addEventListener('pointerdown', () => { lastAct = Date.now(); }, true);
  setInterval(() => { const s = AQ.state && cur(); if (!s || document.hidden || Date.now() - lastAct > 9e4 || Date.now() - s.last > 18e5 || !$('.play,#lab')) return; s.ms += 5000; s.last = Date.now(); }, 5000);
  const todayMin = () => S().sessions.filter((s) => T.dayNum(s.t) === T.dayNum(Date.now())).reduce((a, s) => a + s.ms, 0) / 6e4;

  /** Punto único por el que pasa todo resultado. */
  AQ.track = (id, ev) => {
    const g = S().game, L = S().learn, s = AQ.touch(), l0 = AQ.level(g.xp), st0 = AQ.petStage(); const strong = ['recall', 'apply', 'factor'].includes(ev.mode);
    if (strong && L.pend[id]) { AQ.eng.creditStrategy(L.pend[id], ev.ok && !ev.hints); if (ev.ok && !ev.hints || ev.hints === 0) delete L.pend[id]; }
    const r = AQ.eng.record(id, ev); s.n++; if (ev.ok) s.ok++; if (ev.hints) s.hints++;
    if (r.gained) s.up.push([id, r.after]); if (r.recalled && !s.rec.includes(id)) s.rec.push(id);
    g.xp += ev.ok ? 8 : 5; if (r.recalled) g.xp += 6; if (r.gained) g.xp += 10; // intentarlo también cuenta
    if (AQ.level(g.xp) > l0) { U.toast(`${A.icon('star')} Nivel ${AQ.level(g.xp)}. Te regalo 15 monedas.`); g.coins += 15; setTimeout(() => AQ.audio.sfx('level'), 500); }
    if (r.gained && r.after === 'learning' && M.core.includes(id)) U.toast(`${A.lantern(2, 24)} Farol de ${show(id)} encendido`);
    if (r.gained && r.after === 'mastered') U.toast(`${A.lantern(4, 24)} ${show(id)} ya es una luz firme`, 3200);
    if (AQ.petStage() > st0) U.toast(`${esc(U.petName())} ha cambiado. Mírala en el refugio.`, 3200);
    AQ.achieve(); AQ.store.save(); return r;
  };
  AQ.achieve = () => { const c = { lit: litIds().length, mastered: M.core.filter((id) => AQ.eng.state(id) === 'mastered').length }; for (const a of AQ.ACH) if (!S().game.ach[a.k] && a.f(S(), c)) { S().game.ach[a.k] = Date.now(); S().game.coins += 10; U.toast(`${A.icon('star')} ${a.name}`); } };

  /* ---------- Mapa ---------- */
  const PLACE = [['El bosque', 'Grupos y tablas del 1, 2 y 10'], ['La isla', 'Tablas del 3, 4 y 5'], ['El valle', 'Tablas del 6, 7 y 8'], ['El castillo', 'La tabla del 9 y los grandes retos']];
  const coreOf = (w) => M.core.filter((id) => M.world(id) === w);
  const recWorld = () => { const v = [0, 0, 0, 0]; AQ.eng.pickNew(2).forEach((id, i) => (v[M.world(id)] += 3 - i)); AQ.eng.pickReview(6).forEach((id) => (v[M.world(id)] += 1)); return v.indexOf(Math.max(...v)); };
  AQ.recWorld = recWorld;
  function trail(w) {
    const ids = coreOf(w).sort((a, b) => M.difficulty(a) - M.difficulty(b)), n = ids.length, turns = n > 10 ? 2.2 : 1.3, at = (t) => [50 + 40 * Math.sin(t * Math.PI * turns + (w % 2 ? 2.6 : 0.4)), 96 - 92 * t];
    let d = ''; for (let i = 0; i <= 60; i++) { const p = at(i / 60); d += (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }
    return `<div class="trail"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${d}" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="1 13" stroke-linecap="round" opacity=".85" vector-effect="non-scaling-stroke"/></svg>${ids.map((id, i) => { const p = at(n > 1 ? (i + 0.3) / (n - 0.4) : 0.5); return `<span class="lan ${AQ.eng.state(id)}" style="left:${p[0].toFixed(1)}%;top:${p[1].toFixed(1)}%">${A.lantern(lv(id), 34)}</span>`; }).join('')}</div>`;
  }
  AQ.home = () => {
    AQ.audio.hush(); AQ.clearMap(); const rw = recWorld(), g = S().game, l = AQ.level(g.xp), a = AQ.levelXp(l), b = AQ.levelXp(l + 1), lit = litIds().length;
    const m = el(`<main class="map" aria-label="Mapa de Numeria">${[3, 2, 1, 0].map((w) => { const c = coreOf(w), on = c.filter((id) => lv(id) >= 2).length; return `<section class="land w${w}" data-w="${w}">${A.scene(w)}<div class="fog" style="opacity:${(0.95 * (1 - on / c.length)).toFixed(2)}"></div>${trail(w)}<div class="plate"><h2>${A.WORLD_NAMES[w]}</h2><p>${on === c.length ? 'Sin niebla: todos los faroles encendidos' : `${on} de ${c.length} faroles encendidos`}</p><button class="btn alt en">Entrar</button></div>${w === rw ? `<div class="party"><div class="hero-w">${A.hero(S().profile.hero)}</div><button aria-label="Hablar con ${esc(U.petName())}">${U.petSvg('happy')}</button></div>` : ''}</section>`; }).join('')}</main>`);
    const hud = el(`<div class="hud"><button class="chip lvb" aria-label="Nivel ${l}. Abrir refugio"><span>Nivel ${l}</span><span class="xp"><i style="width:${Math.round((100 * (g.xp - a)) / (b - a))}%"></i></span></button><button class="chip cob" aria-label="${g.coins} monedas. Abrir tienda">${A.coin(22)}${g.coins}</button><span class="grow"></span><button class="round st" aria-label="Ajustes">${A.icon('gear')}</button><button class="round fa" aria-label="Zona familiar">${A.icon('family')}</button></div>`);
    const again = S().sessions.some((s) => s.full && T.dayNum(s.t) === T.dayNum(Date.now()));
    const dock = el(`<nav class="dock"><button class="tab lb">${A.icon('lab', 25)}Taller</button><button class="btn adv">${again ? 'Otra aventura' : 'Aventura de hoy'}</button><button class="tab ga">${A.icon('games', 25)}Juegos</button><button class="tab re">${A.icon('paw', 25)}Refugio</button></nav>`);
    $('#app').append(m, hud, dock); const r = $(`[data-w="${rw}"]`, m); m.scrollTop = r.offsetTop + r.offsetHeight - m.clientHeight;
    m.onclick = (e) => { const x = e.target.closest('.en'); if (x) { AQ.audio.sfx('tap'); return worldSheet(+x.closest('.land').dataset.w); } if (e.target.closest('.party button')) talk(); };
    $('.lvb', hud).onclick = () => refuge('yo'); $('.cob', hud).onclick = () => refuge('tienda'); $('.st', hud).onclick = settings; $('.fa', hud).onclick = () => AQ.family();
    $('.lb', dock).onclick = () => { AQ.audio.sfx('tap'); AQ.openLab(); }; $('.ga', dock).onclick = gamesSheet; $('.re', dock).onclick = () => refuge('mascota'); $('.adv', dock).onclick = () => { AQ.audio.sfx('open'); AQ.adventure(); };
    AQ.audio.musicPlay(rw); if (!AQ.store.ok) U.toast('Este navegador no permite guardar. Usa otro para no perder el progreso.', 5000);
    m.dataset.lit = lit;
    const w = [0, 1, 2, 3].find((x) => !g.clear.includes(x) && coreOf(x).every((id) => lv(id) >= 2)); if (w != null) ending(w);
  };
  function ending(w) {
    S().game.clear.push(w); S().game.coins += 30; AQ.store.write(); AQ.audio.sfx('level');
    const s = U.sheet(`<div class="w${w}"><h2>La niebla se ha ido</h2><div style="position:relative;height:min(34vh,260px);border-radius:20px;overflow:hidden;margin:12px 0">${A.scene(w)}<div style="position:absolute;left:12%;bottom:2%;width:84px">${A.hero(S().profile.hero)}</div><div style="position:absolute;left:44%;bottom:1%;width:108px">${U.petSvg('joy')}</div></div><p style="font-size:18px">${AQ.ENDINGS[w]}</p><p class="row" style="font-weight:600;margin:11px 0">${A.coin(24)} 30 monedas</p><button class="btn wide okw">Seguir</button></div>`);
    AQ.audio.speak(AQ.ENDINGS[w]); U.fxAt($('.pet', s), 40); $('.okw', s).onclick = () => { s.close(); AQ.home(); };
  }
  function talk() { const g = S().game, t = AQ.TALES[g.talks++ % AQ.TALES.length]; AQ.store.save(); AQ.audio.sfx('tap'); const s = U.sheet(`<div class="row nw" style="align-items:flex-end"><div style="width:38%;max-width:170px;flex:none">${U.petSvg('joy')}</div><div><h2 style="font-size:29px;padding-right:44px">${esc(U.petName())} cuenta</h2><p style="margin:9px 0 14px;font-size:18px">${t}</p></div></div><button class="btn alt mo wide">Otra historia</button>`); AQ.audio.speak(t); $('.mo', s).onclick = () => { s.close(); talk(); }; }
  const card = (k) => { const g = AQ.games[k]; return `<button class="gcard w${g.world}" data-g="${k}">${A.scene(g.world)}<span class="g">${A.icon(g.icon, 28)}</span><b>${g.name}</b><span>${g.d}</span></button>`; };
  function worldSheet(w) {
    const ids = coreOf(w).sort((a, b) => M.difficulty(a) - M.difficulty(b)), pl = Object.keys(AQ.games).filter((k) => AQ.games[k].world === w), got = S().game.treasures;
    const s = U.sheet(`<div class="w${w}"><h2>${A.WORLD_NAMES[w]}</h2><p class="cap">${PLACE[w][1]}. Puedes entrar en el orden que quieras.</p><div class="games">${pl.map(card).join('')}</div><h3 style="font-size:25px;margin-top:20px">Tesoros de este mundo</h3><div class="row" style="margin-top:7px">${[0, 1, 2, 3].map((i) => A.treasure(w * 4 + i, 58, !got.includes(w * 4 + i))).join('')}</div><p class="cap">Aparecen al completar 1, 3, 6 y 10 juegos de este mundo.</p><h3 style="font-size:25px;margin-top:18px">Faroles</h3><div class="facts">${ids.map((id) => `<div>${A.lantern(lv(id), 32)}${show(id)}<small>${{ unseen: 'Por descubrir', discovering: 'Descubriendo', learning: 'Encendido', consolidating: 'Luz creciente', mastered: 'Luz firme', review: 'Pide visita' }[AQ.eng.state(id)]}</small></div>`).join('')}</div></div>`);
    s.addEventListener('click', (e) => { const b = e.target.closest('[data-g]'); if (b) { s.close(); AQ.runGame(b.dataset.g, { world: (id) => M.world(id) === w }); } });
  }
  function gamesSheet() { AQ.audio.sfx('tap'); const s = U.sheet(`<h2>Juegos</h2><p class="cap">Quince formas distintas de jugar con los números.</p><div class="games">${Object.keys(AQ.games).map(card).join('')}</div>`); s.addEventListener('click', (e) => { const b = e.target.closest('[data-g]'); if (b) { s.close(); AQ.runGame(b.dataset.g); } }); }

  /* ---------- Un minijuego ---------- */
  AQ.runGame = async (k, o) => {
    o = o || {}; const g = AQ.games[k]; AQ.touch(); AQ.audio.musicPlay(g.world);
    const c = AQ.openStage({ world: g.world, title: g.name, game: k, onExit: () => (o.onExit || AQ.home)() }); c.ids = AQ.gameIds(k, o); await g.play(c); if (c.dead) return false;
    const G = S().game, s = AQ.touch(); G.plays[k] = (G.plays[k] || 0) + 1; if (!s.games.includes(k)) s.games.push(k); G.coins += 10; const tot = Object.keys(G.plays).reduce((a, x) => a + (AQ.games[x].world === g.world ? G.plays[x] : 0), 0);
    let tr = null; [1, 3, 6, 10].forEach((n, i) => { const id = g.world * 4 + i; if (tot >= n && !G.treasures.includes(id)) { G.treasures.push(id); tr = id; } }); AQ.achieve(); AQ.store.write();
    const solo = [...new Set(c.log.filter((x) => x[1] && !x[2]).map((x) => x[0]))], help = [...new Set(c.log.filter((x) => !x[1] || x[2]).map((x) => x[0]))].filter((x) => !solo.includes(x)); c.q = null; $('.hint', c.node).hidden = true; AQ.audio.sfx('open'); c.mood('joy');
    c.html(`<div class="board endb"><h2 style="font-size:34px;color:var(--ac2)">${o.session ? 'Parada completada' : 'Juego completado'}</h2>${tr != null ? `<div style="display:grid;justify-items:center;margin:8px 0">${A.treasure(tr, 104)}<b>${A.TREASURES[tr]}</b><span class="cap">Tesoro nuevo para tu colección</span></div>` : ''}<p style="margin-top:8px">${solo.length ? `Sin ayuda: <b>${solo.map(show).join(', ')}</b>.` : 'Hoy has explorado con pistas, y eso también enseña.'}</p>${help.length ? `<p class="cap" style="margin-top:5px">Volveremos a ver ${help.map(show).join(', ')} con otra forma.</p>` : ''}<p class="row c" style="margin-top:11px;font-weight:600">${A.coin(24)} 10 monedas</p></div><div class="row c">${o.session ? '' : '<button class="btn alt ag">Jugar otra vez</button>'}<button class="btn nx">${o.session ? 'Seguir' : 'Volver al mapa'}</button></div>`);
    c.say(tr != null ? `Has encontrado un tesoro: ${A.TREASURES[tr]}.` : 'Buen trabajo de exploración.'); U.fxAt($('.endb', c.stage), 36); c.expect([['c', '.nx']]);
    return new Promise((r) => { $('.nx', c.stage).onclick = () => { c.close(); r(true); if (!o.session) AQ.home(); }; const ag = $('.ag', c.stage); if (ag) ag.onclick = () => { c.close(); r(true); AQ.runGame(k, o); }; });
  };

  /* ---------- Aventura de hoy: recordar · descubrir · jugar · reconocer ---------- */
  AQ.adventure = async () => {
    const s = AQ.touch(), ms0 = s.ms, out = () => AQ.home();
    if (S().diag.ch < AQ.chapterCount) { const go = await new Promise((r) => AQ.chapter(r)); if (go === 'exit') return out(); }
    const plan = AQ.eng.planSession({ maxNew: S().set.maxNew }), rw = recWorld(); AQ.audio.musicPlay(rw);
    if (plan.recall.length || plan.fresh.length) {
      const c = AQ.openStage({ world: rw, title: 'Aventura de hoy', onExit: out }); const nx = (l) => new Promise((r) => { c.stage.insertAdjacentHTML('beforeend', `<button class="btn nx">${l}</button>`); $('.nx', c.stage).onclick = () => { AQ.audio.sfx('tap'); r(); }; c.expect([['c', '.nx']]); });
      if (plan.recall.length) {
        c.html(`<div class="board"><h2 style="font-size:33px;color:var(--ac2)">Ronda de faroles</h2><div class="row c" style="margin:9px 0">${plan.recall.map((id) => A.lantern(Math.max(1, lv(id)), 34)).join('')}</div><p>Pasamos a saludar a algunos conocidos. Si uno se resiste, pide una pista.</p></div>`); c.say('Empezamos por lo que ya conoces. Sin prisa.'); await nx('Encender'); if (c.dead) return;
        let i = 0; for (const id of plan.recall) { c.pips(i++, plan.recall.length); const [a, b] = c.orient(id), q = { id, a, b }, pr = c.ask(q); c.html(`<div class="bl" style="width:88px">${A.lantern(0, 88)}</div>`); const done = AQ.sumPad(c, c.stage, q); c.say(`${a} × ${b}`); await pr; if (c.dead) return; done(); $('.bl', c.stage).innerHTML = A.lantern(4, 88); AQ.audio.sfx('light'); await wait(1500); if (c.dead) return; }
        c.pips(plan.recall.length, plan.recall.length);
      }
      for (const id of plan.fresh) { await discover(c, id, nx); if (c.dead) return; s.fresh.push(id); }
      c.close();
    }
    const weak = ['grupos1', 'concepto', 'conteo'].some((k) => S().diag.res[k] === 0), used = [];
    for (let i = 0; i < plan.games; i++) { if (i && s.ms - ms0 > 5.1e5) break; // ya van unos diez minutos: se cierra aquí
      const k = await choose(i, used, weak); if (!k) break; used.push(k); const ok = await AQ.runGame(k, { session: true, must: i ? [] : plan.fresh, onExit: () => recap(false) }); if (!ok) return; }
    recap(true);
  };
  async function discover(c, id, nx) {
    AQ.eng.introduce(id); const [a, b] = c.orient(id), T2 = c.T; let n = 0; c.pips(0, 4); $('.bar h2', c.node).textContent = 'Un farol nuevo';
    c.html(`<div class="board"><p class="cap">Enciende los grupos, uno a uno</p><div class="v"></div><div class="formula f">0</div></div><button class="btn ad">Encender un grupo</button>`); c.say(`Hoy descubrimos ${a} × ${b}. Son ${a} ${a === 1 ? 'grupo' : 'grupos'} de ${b} ${T2.t}. Enciéndelos.`);
    const dr = () => { $('.v', c.stage).innerHTML = U.arr(a, b, { sym: c.theme, ghost: n === 0 ? 0.5 : n, max: 300 }); $('.f', c.stage).textContent = n ? `${n} × ${b} = ${n * b}` : 'Ningún grupo todavía'; }; dr(); c.expect(Array(a).fill(['c', '.ad']));
    await new Promise((r) => { $('.ad', c.stage).onclick = () => { n++; AQ.audio.sfx(n % 2 ? 'place' : 'hop'); dr(); if (n === a) r(); }; }); if (c.dead) return; $('.ad', c.stage).remove(); c.pips(1, 4); c.say(`${a} grupos de ${b} son ${a * b}. Ya lo has construido.`);
    if (a !== b) { await nx('Girar el dibujo'); if (c.dead) return; c.html(`<div class="board">${U.arr(b, a, { sym: c.theme, max: 300, cls: 'pop' })}<div class="formula">${b} × ${a} = ${a * b}</div></div>`); AQ.audio.sfx('open'); c.say(`Lo giras y es ${b} × ${a}. Las mismas piezas: con un farol iluminas dos.`); }
    c.pips(2, 4); await nx('Ver un truco'); if (c.dead) return; const all = M.strategies(id); let i = 0;
    await new Promise((r) => { const d = () => { const s = all[i % all.length], sub = s.op === '-' || s.op === '/2'; c.html(`<div class="board"><h2 style="font-size:31px;color:var(--ac2)">${s.name}</h2>${U.arr(sub ? 10 : s.f, s.n, { split: sub ? (s.op === '-' ? 9 : 5) : s.parts[1] ? s.parts[0][0] : 0, max: 280 })}<div class="formula">${s.f} × ${s.n} = ${s.formula}</div><div class="formula">${s.solve === String(s.total) ? s.total : s.solve + ' = ' + s.total}</div></div><div class="row c">${all.length > 1 ? '<button class="btn alt ot">Otro truco</button>' : ''}<button class="btn ok">Me sirve</button></div>`); c.say(s.say); c.expect([['c', '.ok']]); $('.ok', c.stage).onclick = () => { S().learn.pend[id] = s.key; S().game.book[id] = s.key; AQ.audio.sfx('tap'); r(); }; const o = $('.ot', c.stage); if (o) o.onclick = () => { i++; d(); }; }; d(); }); if (c.dead) return;
    c.pips(3, 4); const [x, y] = c.orient(id), q = { id, a: x, b: y }, pr = c.ask(q); c.html(`<div class="bl" style="width:88px">${A.lantern(1, 88)}</div>`); const done = AQ.sumPad(c, c.stage, q); c.say(`Ahora enciéndelo tú. ${x} × ${y}.`); await pr; if (c.dead) return; done(); $('.bl', c.stage).innerHTML = A.lantern(4, 88); AQ.audio.sfx('light'); c.pips(4, 4); await wait(1700);
  }
  function choose(i, used, weak) {
    const P = S().game.plays, rw = recWorld(), ks = Object.keys(AQ.games).filter((k) => !used.includes(k)), sc = (k) => (P[k] || 0) + Math.random() * 1.5 - (AQ.games[k].world === rw ? 0.8 : 0) - (weak && AQ.games[k].visual ? 2 : 0) - (!weak && i === 1 && !AQ.games[k].visual ? 1 : 0), o = ks.map((k) => [sc(k), k]).sort((a, b) => a[0] - b[0]).slice(0, 2).map((x) => x[1]);
    return new Promise((r) => { AQ.clearMap(rw); const s = U.sheet(`<h2>${i ? '¿Y ahora, adónde?' : '¿Por dónde seguimos?'}</h2><div class="games two" style="grid-template-columns:1fr 1fr">${o.map(card).join('')}</div><button class="btn alt wide no" style="margin-top:14px">Por hoy ya está</button>`, { noclose: true }); AQ.chooser = s; s.addEventListener('click', (e) => { const b = e.target.closest('[data-g]'); if (b) { s.close(); r(b.dataset.g); } else if (e.target.closest('.no')) { s.close(); r(null); } }); });
  }
  function recap(full) {
    const s = AQ.touch(); if (full && s.n >= 5) s.full = 1; S().game.coins += full ? 15 : 0; AQ.store.write(); const up = [...new Set(s.up.map((u) => u[0]))].filter((id) => M.core.includes(id)), L = [];
    if (s.fresh.length) L.push(`Has descubierto <b>${s.fresh.map(show).join(' y ')}</b>.`); if (s.rec.length) L.push(`Has recordado de otro día, sin ayuda: <b>${s.rec.slice(0, 6).map(show).join(', ')}</b>.`); const back = s.rec.filter((id) => S().learn.facts[id].bad >= 2); if (back.length) L.push(`${show(back[0])} se te resistía, y hoy te ha salido.`); if (s.hints) L.push('Has usado pistas para seguir adelante. Así se aprende un camino nuevo.'); if (!L.length) L.push('Hoy has explorado un rato. Todo queda guardado.');
    AQ.clearMap(recWorld()); const m = todayMin(), oid = rand(s.fresh.concat(s.rec).filter((id) => M.answer(id) <= 48)) || '3x4', off = full ? rand(AQ.OFF)(...M.parse(oid)) : '', sh = U.sheet(`<div style="text-align:center"><h2 style="padding:0 44px">${full ? 'Fin de la aventura de hoy' : 'Guardado'}</h2><div class="row c nw" style="margin:4px 0;align-items:flex-end"><div style="width:92px">${A.hero(S().profile.hero)}</div><div style="width:126px">${U.petSvg('joy')}</div></div>${up.length ? `<div class="row c" style="margin-bottom:8px">${up.slice(0, 7).map((id) => `<span style="display:grid;justify-items:center;font-weight:600">${A.lantern(lv(id), 38)}${show(id)}</span>`).join('')}</div>` : ''}${L.map((x) => `<p style="margin:7px 0">${x}</p>`).join('')}${full ? `<p class="row c" style="font-weight:600">${A.coin(24)} 15 monedas</p>` : ''}${off ? `<div style="background:var(--mist);border-radius:16px;padding:12px 14px;margin-top:11px"><b>Reto sin pantalla, si te apetece</b><p>${AQ.nb(off)}</p></div>` : ''}<p class="cap" style="margin:10px 0 14px">${m > 9 ? 'Tu memoria ya tiene bastante por hoy. Ahora le toca trabajar mientras descansas.' : 'Puedes volver cuando te apetezca.'}</p><button class="btn wide fin">Volver al mapa</button></div>`, { onClose: () => AQ.home() });
    AQ.audio.sfx('level'); AQ.audio.speak(L[0]); U.fxAt($('.pet', sh), 36); $('.fin', sh).onclick = () => sh.close();
  }

  /* ---------- Refugio ---------- */
  function refuge(tab) {
    AQ.audio.sfx('tap'); const TB = [['mascota', 'Mascota'], ['tienda', 'Tienda'], ['trucos', 'Mis trucos'], ['tesoros', 'Tesoros'], ['logros', 'Logros'], ['yo', 'Mi personaje'], ['gustos', 'Mis gustos']];
    const n = el(`<section class="full w0" id="refugio"><div class="in"><header><button class="round bk" aria-label="Volver al mapa">${A.icon('back')}</button><h1 class="grow">Refugio</h1><span class="chip">${A.coin(22)}<span class="cn"></span></span></header><div class="seg" role="tablist">${TB.map((t) => `<button role="tab" data-t="${t[0]}">${t[1]}</button>`).join('')}</div><div class="b"></div></div></section>`); AQ.clearMap(); $('#app').append(n);
    const P = S().profile, G = S().game, coins = () => ($('.cn', n).textContent = G.coins);
    const V = {
      mascota(b) { const st = AQ.petStage(), nx = [6, 16, 28][st], lit = litIds().length; b.innerHTML = `<div style="position:relative;border-radius:26px;overflow:hidden;height:min(46vh,370px)">${A.scene(recWorld())}<div style="position:absolute;left:50%;bottom:2%;transform:translateX(-50%);height:88%;aspect-ratio:240/300">${U.petSvg('happy')}</div></div><h2 style="margin:14px 0 3px;font-size:32px">${esc(U.petName())}</h2><p class="cap">${nx ? `Cambia de aspecto cuando enciendes faroles. Próximo cambio: ${nx} (llevas ${lit}).` : 'Ha llegado a su forma más luminosa.'}</p><div class="row" style="margin:11px 0">${AQ.SHOP.filter((x) => G.own.includes(x.k)).map((x) => `<button class="pick" data-w="${x.k}" aria-pressed="${P.pet.worn.includes(x.k)}" style="padding:9px 14px 12px">${x.name}</button>`).join('') || '<span class="cap">Los accesorios de la tienda aparecerán aquí.</span>'}</div><div class="row"><button class="btn tl">Cuéntame una historia</button><button class="btn alt ed">Cambiar de compañera</button></div><div class="e" style="margin-top:14px"></div>`; b.onclick = (e) => { const w = e.target.closest('[data-w]'); if (w) { const i = P.pet.worn.indexOf(w.dataset.w); if (i < 0) P.pet.worn.push(w.dataset.w); else P.pet.worn.splice(i, 1); AQ.audio.sfx('place'); AQ.store.save(); go('mascota'); } else if (e.target.closest('.tl')) talk(); else if (e.target.closest('.ed')) { AQ.petEditor($('.e', b)); $('.e', b).scrollIntoView({ behavior: U.calm() ? 'auto' : 'smooth' }); } }; },
      tienda(b) { b.innerHTML = `<p class="cap">Todo se compra con las monedas que ganas jugando. Nada cuesta dinero de verdad.</p><div class="choice" style="margin-top:12px;grid-template-columns:repeat(auto-fill,minmax(136px,1fr))">${AQ.SHOP.map((x) => { const o = G.own.includes(x.k); return `<div class="pick"><div style="width:104px">${U.petSvg('happy', { acc: [x.k], stage: 1 })}</div>${x.name}<button class="btn ${o ? 'alt' : ''}" data-b="${x.k}" ${o || G.coins < x.p ? 'disabled' : ''} style="min-height:46px;padding:6px 14px 10px">${o ? 'Ya es tuyo' : A.coin(20) + x.p}</button></div>`; }).join('')}</div>`; b.onclick = (e) => { const k = e.target.closest('[data-b]'); if (!k) return; const x = AQ.SHOP.find((y) => y.k === k.dataset.b); if (G.own.includes(x.k) || G.coins < x.p) return; G.coins -= x.p; G.own.push(x.k); P.pet.worn.push(x.k); AQ.audio.sfx('open'); U.fxAt(k, 24); AQ.store.write(); coins(); V.tienda(b); }; },
      trucos(b) {
        const by = {}, known = M.core.filter((id) => (S().learn.facts[id] || {}).intro); known.forEach((id) => { const all = M.strategies(id), s = all.find((x) => x.key === G.book[id]) || all[0]; (by[s.key] = by[s.key] || { s, ids: [] }).ids.push(id); });
        b.innerHTML = known.length ? `<p class="cap" style="margin-bottom:12px">Tu cuaderno. Toca una multiplicación para verla o cambiar de truco; las pistas empezarán por el que elijas.</p>${Object.values(by).map((x) => `<div class="board trick"><h3>${x.s.name}</h3><div class="row">${x.ids.map((id) => `<button class="pick" data-id="${id}">${show(id)}</button>`).join('')}</div></div>`).join('')}` : '<p>Aquí se guardarán los trucos que vayas descubriendo en las aventuras.</p>';
        b.onclick = (e) => { const q = e.target.closest('[data-id]'); if (!q) return; const id = q.dataset.id, all = M.strategies(id); let i = Math.max(0, all.findIndex((x) => x.key === G.book[id]));
          const s = U.sheet('<div class="tk" style="text-align:center"></div>'), d = () => { const t = all[i], sub = t.op === '-' || t.op === '/2'; $('.tk', s).innerHTML = `<h2 style="text-align:left">${t.name}</h2><p class="cap" style="margin-top:6px;text-align:left">${t.say}</p>${U.arr(sub ? 10 : t.f, t.n, { split: sub ? (t.op === '-' ? 9 : 5) : t.parts[1] ? t.parts[0][0] : 0, max: 270 })}<div class="formula">${t.f} × ${t.n} = ${t.formula}</div><div class="formula">${t.solve === String(t.total) ? t.total : t.solve + ' = ' + t.total}</div><div class="row c">${all.length > 1 ? '<button class="btn alt ot">Otro truco</button>' : ''}<button class="btn us">Usar este</button></div>`; AQ.audio.speak(t.say); $('.us', s).onclick = () => { G.book[id] = t.key; AQ.store.save(); s.close(); V.trucos(b); }; const o = $('.ot', s); if (o) o.onclick = () => { i = (i + 1) % all.length; d(); }; }; d(); };
      },
      tesoros(b) { b.onclick = null; b.innerHTML = [0, 1, 2, 3].map((w) => `<h3 style="font-size:26px;margin:12px 0 8px">${A.WORLD_NAMES[w]}</h3><div class="choice">${[0, 1, 2, 3].map((i) => { const t = w * 4 + i, h = G.treasures.includes(t); return `<div class="pick">${A.treasure(t, 70, !h)}${h ? A.TREASURES[t] : `A los ${[1, 3, 6, 10][i]} juegos`}</div>`; }).join('')}</div>`).join(''); },
      logros(b) { b.onclick = null; b.innerHTML = AQ.ACH.map((a) => `<div class="opt"><div><b>${a.name}</b><small>${a.d}</small></div><span style="color:${G.ach[a.k] ? '#b56f0c' : '#4d666b'}">${G.ach[a.k] ? A.icon('star', 30) : 'Pendiente'}</span></div>`).join(''); },
      yo(b) { b.onclick = null; const l = AQ.level(G.xp); b.innerHTML = `<p class="cap" style="margin-bottom:12px">Nivel ${l}. Faltan ${AQ.levelXp(l + 1) - G.xp} puntos de experiencia para el siguiente. Intentarlo también suma.</p><div class="e"></div>`; AQ.heroEditor($('.e', b)); },
      gustos(b) { b.onclick = null; b.innerHTML = '<p class="cap" style="margin-bottom:12px">Los objetos y las historias cambian según lo que elijas.</p><div class="e"></div>'; AQ.interestEditor($('.e', b)); }
    };
    const go = (t) => { $$('.seg button', n).forEach((x) => x.setAttribute('aria-selected', x.dataset.t === t)); V[t]($('.b', n)); coins(); }; $('.seg', n).onclick = (e) => { const b = e.target.closest('[data-t]'); if (b) { AQ.audio.sfx('tap'); go(b.dataset.t); } }; $('.bk', n).onclick = () => { n.remove(); AQ.home(); }; go(tab);
  }

  /* ---------- Ajustes ---------- */
  function settings() {
    const s = S().set, v = AQ.audio.voices(), tg = (k, t, d) => `<div class="opt"><div>${t}${d ? `<small>${d}</small>` : ''}</div><button class="tog" role="switch" data-k="${k}" aria-checked="${s[k]}" aria-label="${t}"></button></div>`;
    const sh = U.sheet(`<h2>Ajustes</h2>${tg('voice', 'Voz', v.length ? 'Lee en voz alta las instrucciones' : 'Este dispositivo no tiene una voz en español instalada')}<div class="opt"><div style="flex:1">Velocidad de la voz<input type="range" class="rt" min="0.6" max="1.3" step="0.05" value="${s.rate}" aria-label="Velocidad de la voz"></div><button class="btn alt ts">Probar</button></div>${v.length > 1 ? `<div class="opt"><div style="flex:1">Voz<select class="field vs">${v.map((x) => `<option value="${esc(x.voiceURI)}" ${x.voiceURI === s.voiceURI ? 'selected' : ''}>${esc(x.name)} (${esc(x.lang)})</option>`).join('')}</select></div></div>` : ''}${tg('subs', 'Texto del tutor', 'Muestra por escrito lo que dice la voz')}${tg('sfx', 'Sonidos')}${tg('music', 'Música', 'Una melodía suave distinta en cada mundo')}${tg('motion', 'Menos movimiento', 'Quita animaciones y chispas')}${tg('big', 'Letra más grande')}<p class="cap" style="margin-top:14px">ANA QUEST ${AQ.version}. Desarrollado por ONUBIX EDUCATION. Cada descubrimiento es una victoria.</p>`);
    sh.addEventListener('click', (e) => { const t = e.target.closest('.tog'); if (t) { const k = t.dataset.k; s[k] = !s[k]; t.setAttribute('aria-checked', s[k]); applySet(); if (k === 'music') s.music ? AQ.audio.musicPlay(recWorld()) : AQ.audio.musicStop(); if (k === 'voice' && !s.voice) AQ.audio.hush(); AQ.audio.sfx('tap'); AQ.store.save(); } if (e.target.closest('.ts') && !AQ.audio.speak('Mira cómo podemos agrupar estos objetos.', true)) U.toast('No hay una voz en español instalada. Puedes seguir con el texto.'); });
    $('.rt', sh).oninput = (e) => { s.rate = +e.target.value; AQ.store.save(); }; if ($('.vs', sh)) $('.vs', sh).onchange = (e) => { s.voiceURI = e.target.value; AQ.store.save(); };
  }

  /* ---------- Arranque ---------- */
  async function boot() {
    document.documentElement.style.setProperty('--bank', `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 140"><g fill="#fff"><g opacity=".55">${[0, 210, 430, 650, 860].map((x) => `<ellipse cx="${x}" cy="62" rx="150" ry="36"/>`).join('')}</g><g opacity=".96">${[[-20, 80, 110, 34], [90, 66, 86, 38], [220, 82, 120, 34], [350, 64, 92, 40], [470, 82, 110, 34], [590, 66, 90, 38], [720, 82, 120, 34], [830, 66, 84, 36], [900, 80, 110, 34]].map((e) => `<ellipse cx="${e[0]}" cy="${e[1]}" rx="${e[2]}" ry="${e[3]}"/>`).join('')}</g></g></svg>`)}")`);
    const r = await AQ.store.load(); AQ.bind(); $('#load') && $('#load').remove();
    if (!S().profile.ready) AQ.welcome(); else { AQ.home(); if (r.from !== 'actual') U.toast('He recuperado tu progreso de una ' + r.from + '.', 4000); }
    document.addEventListener('visibilitychange', () => { if (document.hidden) { AQ.audio.hush(); AQ.store.write(); } else { const n = AQ.store.newer(); if (n) { AQ.state = n; AQ.bind(); if (!$('.play') && n.profile.ready) AQ.home(); } } }); addEventListener('pagehide', () => { const n = AQ.store.newer(); if (!n) AQ.store.write(); });
    if (AQ.pwa && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
    AQ.ready = true;
  }
  AQ.boot = boot; AQ.settings = settings; AQ.refuge = refuge;
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', boot); else boot();
})(window);
