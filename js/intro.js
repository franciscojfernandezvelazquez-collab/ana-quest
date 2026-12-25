/* ANA QUEST · Aventura inicial. Cuatro capítulos que observan qué sabe la jugadora sin parecer un examen. */
(function (root) {
  'use strict';
  const AQ = root.AQ, A = AQ.art, M = AQ.mult, U = AQ.ui, { $, $$, el, wait, shuffle, esc } = U;

  AQ.heroEditor = (box, cb) => {
    const h = AQ.state.profile.hero, sw = (k, arr, lab) => `<p class="cap" style="margin:11px 0 6px">${lab}</p><div class="row" data-k="${k}">${arr.map((c, i) => `<button class="sw" data-i="${i}" aria-label="${lab} ${i + 1}" aria-pressed="${h[k] === i}" style="background:${c}"></button>`).join('')}</div>`;
    const draw = () => { box.innerHTML = `<div class="row nw" style="align-items:flex-start;gap:16px"><div style="width:34%;max-width:150px;flex:none">${A.hero(h)}</div><div class="grow">${sw('skin', A.SKIN, 'Piel')}<p class="cap" style="margin:11px 0 6px">Peinado</p><div class="row" data-k="hair">${['Suelto', 'Coleta', 'Moños', 'Corto', 'Rizos'].map((t, i) => `<button class="pick" data-i="${i}" aria-pressed="${h.hair === i}" style="padding:8px 11px 11px;border-radius:13px">${t}</button>`).join('')}</div>${sw('hairc', A.HAIR, 'Pelo')}${sw('cloak', A.CLOAK.map((c) => c[0]), 'Capa')}</div></div>`; };
    box.onclick = (e) => { const b = e.target.closest('[data-i]'); if (!b) return; h[b.parentNode.dataset.k] = +b.dataset.i; AQ.audio.sfx('tap'); AQ.store.save(); draw(); cb && cb(); }; draw();
  };
  AQ.petEditor = (box, cb) => {
    const p = AQ.state.profile.pet, D = { dragon: 'Dragón', fox: 'Zorro mágico', unicorn: 'Unicornio', cat: 'Gato fantástico', custom: 'La diseño yo' };
    const draw = () => { box.innerHTML = `<div class="choice">${Object.keys(D).map((k) => `<button class="pick" data-sp="${k}" aria-pressed="${p.sp === k}">${A.pet({ sp: k, stage: AQ.petStage(), hue: p.hue, pattern: p.pattern, ears: p.ears, mood: p.sp === k ? 'joy' : 'happy' })}${D[k]}</button>`).join('')}</div>${p.sp === 'custom' ? `<p class="cap" style="margin:12px 0 6px">Color</p><div class="row">${A.HUES.map((c, i) => `<button class="sw" data-hue="${i}" aria-label="Color ${i + 1}" aria-pressed="${p.hue === i}" style="background:${c[0]}"></button>`).join('')}</div><div class="row" style="margin-top:12px">${A.PATTERNS.map((t, i) => `<button class="pick" data-pattern="${i}" aria-pressed="${p.pattern === i}" style="padding:8px 13px 11px">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}</div><div class="row" style="margin-top:10px">${A.EARS.map((t, i) => `<button class="pick" data-ears="${i}" aria-pressed="${p.ears === i}" style="padding:8px 13px 11px">${i === 2 ? 'Antenas' : 'Orejas ' + t}</button>`).join('')}</div>` : ''}<label style="display:block;margin-top:14px"><span class="cap">Su nombre</span><input class="field nm" maxlength="16" autocomplete="off" value="${esc(p.name)}" placeholder="${A.PET[p.sp].name}"></label>`; $('.nm', box).oninput = (e) => { p.name = e.target.value.trim().slice(0, 16); AQ.store.save(); }; };
    box.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.sp) p.sp = b.dataset.sp; else for (const k of ['hue', 'pattern', 'ears']) if (b.dataset[k]) p[k] = +b.dataset[k]; AQ.audio.sfx('tap'); AQ.store.save(); draw(); cb && cb(); }; draw();
  };
  AQ.interestEditor = (box) => {
    const p = AQ.state.profile, draw = () => { box.innerHTML = `<div class="choice" style="grid-template-columns:repeat(auto-fit,minmax(96px,1fr))">${Object.keys(AQ.THEMES).map((k) => `<button class="pick" data-k="${k}" aria-pressed="${p.interests.includes(k)}"><svg width="44" height="44">${A.sym(k, 0, 0, 44)}</svg>${AQ.THEMES[k].name}</button>`).join('')}</div>`; };
    box.onclick = (e) => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k, i = p.interests.indexOf(k); if (i < 0) p.interests.push(k); else if (p.interests.length > 1) p.interests.splice(i, 1); AQ.audio.sfx('tap'); AQ.store.save(); draw(); }; draw();
  };

  /* Bienvenida: historia, personaje, mascota, intereses. */
  AQ.welcome = () => {
    const n = el(`<section class="play w3">${A.scene(3)}<div class="titlecard"><h1>Ana<br>Quest</h1><p class="tag">The Magic of Numbers</p><button class="btn st">Empezar la aventura</button><button class="btn quiet imp" style="color:#fff;margin-top:6px">Ya tengo una copia guardada</button></div></section>`); $('#app').append(n);
    $('.imp', n).onclick = () => AQ.importSheet(() => { n.remove(); AQ.home(); });
    $('.st', n).onclick = () => { AQ.audio.sfx('open'); step(0); };
    const S = [
      ['Numeria se ha quedado a oscuras', () => `<p>En Numeria cada multiplicación tenía su farol. Una noche de niebla se apagaron todos.</p><p style="margin-top:9px">Los faroles no se encienden corriendo ni de memoria. Se encienden cuando alguien <b>entiende</b> lo que hay dentro.</p><p style="margin-top:9px">Aquí no hay vidas, ni reloj, ni notas. Puedes parar cuando quieras.</p>`, 'Quiero ayudar'],
      ['¿Cómo eres en Numeria?', (b) => AQ.heroEditor(b), 'Así estoy bien'], ['Elige quién te acompaña', (b) => AQ.petEditor(b), 'Vamos juntas'],
      ['¿Qué te gusta?', (b) => { b.innerHTML = '<p class="cap" style="margin-bottom:10px">Elige todo lo que quieras. Aparecerá en el juego, y puedes cambiarlo cuando quieras.</p><div class="x1"></div>'; AQ.interestEditor($('.x1', b)); }, 'Entrar en Numeria']
    ];
    const step = (i) => {
      $$('.titlecard,.stage,.bar', n).forEach((x) => x.remove());
      if (i >= S.length) { AQ.state.profile.ready = true; AQ.state.created = Date.now(); AQ.store.write(); n.remove(); return AQ.chapter(() => AQ.home()); }
      n.insertAdjacentHTML('beforeend', `<div class="stage" style="padding-top:calc(16px + var(--sat))"><div class="board" style="text-align:left;width:min(100%,620px);padding:20px"><h2 style="font-size:35px;color:var(--ac2);margin-bottom:12px">${S[i][0]}</h2><div class="b"></div></div><div class="row nw" style="width:min(100%,620px)">${i ? '<button class="btn alt pv">Atrás</button>' : ''}<button class="btn grow nx">${S[i][2]}</button></div></div>`);
      const r = S[i][1]($('.b', n)); if (typeof r === 'string') $('.b', n).innerHTML = r; $('.nx', n).onclick = () => { AQ.audio.sfx('tap'); step(i + 1); }; if ($('.pv', n)) $('.pv', n).onclick = () => step(i - 1);
    };
  };

  /* Capítulos de observación. kind: pad | pick */
  const bugs = (g, k) => { let s = ''; for (let i = 0; i < g; i++) { const cx = 70 + i * 120; s += `<circle cx="${cx}" cy="70" r="52" fill="#24314d" opacity=".1"/>`; for (let j = 0; j < k; j++) { const a = (j / k) * 6.283 + i; s += `<circle cx="${cx + (k > 1 ? 27 : 0) * Math.cos(a)}" cy="${70 + (k > 1 ? 27 : 0) * Math.sin(a)}" r="11" fill="#ffc24b" stroke="#d9912a" stroke-width="2.500"/>`; } } return `<svg class="arr" viewBox="0 0 ${g * 120 + 20} 140" style="width:min(100%,${g * 104}px)">${s}</svg>`; };
  const boats = (a, b) => `<div class="row c" style="gap:18px">${[a, b].map((n, i) => `<div><svg width="96" height="64" viewBox="0 0 96 64"><path d="M6 38h84c-6 18-16 22-42 22S12 56 6 38z" fill="${i ? '#d9703f' : '#1f8f86'}"/><path d="M48 36V4l30 28z" fill="#ffe3a8"/></svg><div class="formula">${n}</div></div>`).join('<b style="font-size:26px">y</b>')}</div>`;
  const CH = [
    { title: 'El muelle sin luz', world: 1, start: 'Hay que despertar al farero. Primero, preparemos las barcas.', tasks: () => [
      { k: 'conteo', h: bugs(3, 4), t: '¿Cuántas luciérnagas nos acompañan?', v: 12 }, { k: 'suma1', h: boats(8, 5), t: 'En una barca van 8 faroles y en la otra 5. ¿Cuántos son?', v: 13 },
      { k: 'doble1', h: `<div style="font-size:44px;font-weight:600">6<div style="transform:scaleY(-1);opacity:.35;line-height:1">6</div></div>`, t: 'El lago refleja 6 luces. Entre las luces y su reflejo, ¿cuántas ves?', v: 12 }, { k: 'suma2', h: boats(17, 6), t: 'Ahora son 17 y 6. ¿Cuántos faroles llevamos?', v: 23 }, { k: 'doble2', h: '<div style="font-size:44px;font-weight:600">8 y 8</div>', t: 'Dos cajas iguales de 8 velas. ¿Cuántas velas hay?', v: 16 }] },
    { title: 'El código del farero', world: 0, start: 'El farero dejó dibujos en la puerta. Vamos a leerlos.', tasks: () => [
      { k: 'grupos1', pick: [[U.arr(3, 4, { max: 110 }), 1], [U.arr(1, 7, { max: 110 }), 0], [U.arr(2, 4, { max: 110 }), 0]], t: '¿Qué dibujo muestra 3 grupos de 4?' }, { k: 'serie1', h: '<div class="sum" style="font-size:33px">3, 6, 9, <span class="q">?</span></div>', t: 'Estas huellas van a saltos iguales. ¿Cuál es la siguiente?', v: 12, own: 1 },
      { k: 'concepto', pick: [['3 × 4', 1], ['4 + 3', 0], ['4 × 4', 0]], t: 'En la puerta pone 4 + 4 + 4. ¿Qué otra forma dice lo mismo?' }, { k: 'reparto', h: bugs(1, 12).replace('140', '140'), t: 'Hay 12 llaves para 3 cajones iguales. ¿Cuántas van en cada cajón?', v: 4 }, { k: 'serie2', h: '<div class="sum" style="font-size:33px">7, 14, <span class="q">?</span></div>', t: 'Otras huellas, más separadas. ¿Dónde cae la siguiente?', v: 21, own: 1 }] },
    { title: 'Faroles que ya conoces', world: 2, start: 'Algunos faroles quizá ya sepas encenderlos. Si alguno no te suena, dilo sin problema.', ladder: ['2x3', '5x10', '2x8', '4x5', '3x4', '5x7', '3x6', '4x6', '6x6', '3x9', '7x8'] },
    { title: 'La escalera de trucos', world: 3, start: 'El último tramo tiene trampa buena: cada pista ayuda con la siguiente.', tasks: () => [
      { k: 'conmuta', h: '<div class="formula">3 × 8 = 24</div>', t: 'Si 3 × 8 son 24, ¿cuánto son 8 × 3?', v: 24 }, { k: 'uno_mas', h: '<div class="formula">5 × 6 = 30</div>', t: 'Cinco grupos de 6 son 30. ¿Y seis grupos de 6?', v: 36 },
      { k: 'doblar', h: '<div class="formula">2 × 7 = 14</div>', t: 'Dos grupos de 7 son 14. ¿Y cuatro grupos de 7?', v: 28 }, { k: 'diez_menos', h: '<div class="formula">10 × 4 = 40</div>', t: 'Diez grupos de 4 son 40. ¿Y nueve grupos de 4?', v: 36 }] }
  ];
  AQ.chapterCount = CH.length;
  AQ.chapter = async (done) => {
    const D = AQ.state.diag, ci = D.ch, C = CH[ci]; if (!C) return done();
    const c = AQ.openStage({ world: C.world, title: C.title, onExit: () => done('exit') }); AQ.audio.musicPlay(C.world);
    const next = (label) => new Promise((r) => { c.stage.insertAdjacentHTML('beforeend', `<button class="btn nx">${label}</button>`); $('.nx', c.stage).onclick = r; c.expect([['c', '.nx']]); });
    c.html(''); c.say(C.start); await next('Vamos'); if (c.dead) return;
    const NEU = ['Anotado. Seguimos el camino.', 'Vale, un paso más.', 'Hecho. Mira lo que viene.'];
    const pad = (h, t, own, skip) => new Promise((r) => { c.html(`<div class="board">${h || ''}<p style="margin-top:6px">${t}</p>${own ? '' : '<div class="sum"><span class="q">?</span></div>'}</div>`); const p = U.pad({ target: () => $('.q', c.stage), go: (v) => r(v) }); c.stage.append(p); if (skip) { c.stage.insertAdjacentHTML('beforeend', `<button class="btn quiet sk" style="color:#fff;text-shadow:0 1px 6px #0b1a3a">Todavía no la sé</button>`); $('.sk', c.stage).onclick = () => r(null); } c.say(t); });
    const how = () => new Promise((r) => { const O = [['sabia', 'Me acordaba'], ['truco', 'He usado un truco'], ['dedos', 'Con los dedos'], ['dibujo', 'Imaginando grupos'], ['suerte', 'He probado suerte']]; c.html(`<div class="board"><p>¿Cómo lo has pensado?</p><p class="cap">Todas valen. Así elijo mejor las pistas.</p></div><div class="cards">${O.map((o) => `<button class="card" data-h="${o[0]}" style="font-size:18px;min-height:56px">${o[1]}</button>`).join('')}</div>`); c.say('¿Cómo lo has pensado?'); c.expect([['c', '[data-h="sabia"]']]); $('.cards', c.stage).onclick = (e) => { const b = e.target.closest('[data-h]'); if (b) r(b.dataset.h); }; });
    if (C.ladder) {
      let miss = 0, hit = 0, times = [];
      for (let i = 0; i < C.ladder.length && miss < 3 && !c.dead; i++) {
        c.pips(i, C.ladder.length); const id = C.ladder[i], [a, b] = c.orient(id), t0 = Date.now(); const pr = pad(`<div class="sum">${a} × ${b}</div>`, 'Escribe lo que crees que es.', 0, 1); c.expect([['n', a * b]]); const v = await pr; if (c.dead) return; const ms = Date.now() - t0;
        if (v === a * b) { hit++; AQ.audio.sfx('light'); let w = hit <= 3 || hit % 3 === 0 ? await how() : 'truco'; if (c.dead) return; if (hit <= 3 || hit % 3 === 0) D.how[w] = (D.how[w] || 0) + 1; if (w === 'dedos') D.fingers++; times.push(ms); if (w !== 'suerte') { AQ.track(id, { ok: true, ms, hints: 0, mode: 'recall', ans: v, game: 'intro' }); AQ.eng.seed(id, w !== 'dedos', w === 'sabia'); } c.say(`${a} × ${b} = ${a * b}. Ese farol ya da luz.`); await wait(1000); }
        else { miss++; D.res[id] = 0; c.say(v == null ? 'Perfecto, ese lo descubriremos juntas.' : 'Lo guardo para mirarlo con calma.'); await wait(1000); }
      }
    } else {
      const T = C.tasks();
      for (let i = 0; i < T.length && !c.dead; i++) {
        const q = T[i]; c.pips(i, T.length); let ok;
        if (q.pick) { const o = shuffle(q.pick); c.html(`<div class="board"><p>${q.t}</p></div><div class="cards">${o.map((x, j) => `<button class="card" data-j="${j}">${x[0]}</button>`).join('')}</div>`); c.say(q.t); c.expect([['c', `[data-j="${o.findIndex((x) => x[1])}"]`]]); const j = await new Promise((r) => { $('.cards', c.stage).onclick = (e) => { const b = e.target.closest('[data-j]'); if (b) r(+b.dataset.j); }; }); ok = !!o[j][1]; }
        else { const pr = pad(q.h, q.t, q.own); c.expect([['n', q.v]]); ok = (await pr) === q.v; }
        if (c.dead) return; D.res[q.k] = ok ? 1 : 0; AQ.audio.sfx(ok ? 'light' : 'tap'); c.say(U.rand(NEU)); AQ.store.save(); await wait(900);
      }
    }
    if (c.dead) return; D.ch++; AQ.state.game.xp += 25; AQ.state.game.coins += 10; AQ.touch(); AQ.store.write(); AQ.audio.sfx('open');
    c.pips(1, 1); c.html(`<div class="board"><h2 style="font-size:32px;color:var(--ac2)">${['El muelle tiene luz', 'La puerta se abre', 'El valle empieza a brillar', 'Has llegado al faro'][ci]}</h2><p style="margin-top:8px">${ci < 3 ? 'La historia sigue otro día. El mapa ya está abierto.' : 'Con lo que has contado, el mapa ha elegido por dónde conviene empezar.'}</p></div>`); c.say(ci < 3 ? 'Buen comienzo. El mapa ya está abierto.' : 'El mapa se ha ordenado solo. Vamos a verlo.'); U.fxAt($('.board', c.stage), 34); await next('Ver el mapa'); c.close(); done();
  };
})(window);
