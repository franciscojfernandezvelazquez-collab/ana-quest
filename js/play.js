/* ANA QUEST · Escenario de juego: preguntas, registro, pistas progresivas y cierre. */
(function (root) {
  'use strict';
  const AQ = root.AQ, A = AQ.art, M = AQ.mult, U = AQ.ui, { $, $$, el, wait } = U;

  AQ.nb = (t) => t.replace(/(\d) × (?=\d)/g, '$1\u00a0×\u00a0'); // que 7 × 8 no se parta en dos líneas
  function stage(o) { // o: {world, title, rounds, onExit}
    const n = el(`<section class="play w${o.world}">${A.scene(o.world)}<div class="bar"><button class="round out" aria-label="Guardar y salir">${A.icon('close')}</button><h2>${o.title}</h2><div class="pips" aria-hidden="true"></div><button class="round rep" aria-label="Repetir la voz">${A.icon('repeat')}</button></div><div class="stage"></div><div class="coach"><button class="who" aria-label="${U.esc(U.petName())}"></button><div class="bubble" role="status" aria-live="polite"></div><button class="round hint" aria-label="Pedir una pista" hidden>${A.icon('bulb', 28)}</button></div></section>`);
    AQ.clearMap(); $('#app').append(n);
    const c = { node: n, stage: $('.stage', n), dead: false, q: null, world: o.world, theme: U.rand(AQ.state.profile.interests), log: [] };
    c.T = AQ.THEMES[c.theme];
    c.mood = (m) => { $('.who', n).innerHTML = U.petSvg(m || 'happy'); };
    c.say = (t, quiet) => { if (c.dead) return; t = AQ.nb(t); const b = $('.bubble', n); b.innerHTML = t; b.classList.toggle('mute', !AQ.state.set.subs); if (!quiet) AQ.audio.speak(t); else AQ.audio.speak && (c.last = t); };
    c.pips = (i, k) => { $('.pips', n).innerHTML = Array.from({ length: k }, (_, j) => `<i class="${j < i ? 'on' : ''}"></i>`).join(''); };
    c.html = (h) => { c.stage.innerHTML = h; c.stage.scrollTop = 0; return c.stage; };
    c.close = () => { c.dead = true; AQ.audio.hush(); n.remove(); $$('.sheet.help').forEach((s) => s.remove()); };
    c.orient = (id) => { const [a, b] = M.parse(id); return Math.random() < 0.5 ? [a, b] : [b, a]; };
    c.sol = []; c.solN = 0; c.expect = (ops) => { c.sol = ops; c.solN++; };
    $('.out', n).onclick = () => { AQ.touch(); c.close(); o.onExit && o.onExit(); };
    $('.rep', n).onclick = () => { if (!AQ.audio.repeat()) U.toast('No hay una voz en español instalada en este dispositivo. El texto sigue aquí.'); };
    $('.who', n).onclick = () => { c.mood('joy'); setTimeout(() => !c.dead && c.mood('happy'), 1500); };
    c.mood('happy'); AQ.current = c;

    /** Plantea una pregunta. Se resuelve cuando queda respondida (sola o con ayuda). */
    c.ask = (q) => new Promise((done) => {
      const [x, y] = M.parse(q.id); q.a = q.a || x; q.b = q.b || y; q.exp = q.exp == null ? q.a * q.b : q.exp;
      q.t0 = Date.now(); q.hints = 0; q.open = true; q.mode = q.mode || 'recall'; c.q = q;
      $('.hint', n).hidden = false;
      const fin = (ok, ans, solved) => { q.open = false; q.ok = ok; $('.hint', n).hidden = true; const r = AQ.track(q.id, { ok, ans, hints: q.hints, ms: q.away ? 0 : Date.now() - q.t0, mode: q.mode, game: o.game || 'farol' }); q.res = r; c.log.push([q.id, ok, q.hints]); AQ.audio.sfx('good'); c.mood('joy'); setTimeout(() => !c.dead && c.mood('happy'), 1600); if (!solved) c.praise(q, r); done({ ok, solved: !!solved, hints: q.hints }); };
      c.submit = async (ans) => {
        if (!q.open || q.busy) return; if (Number(ans) === q.exp) return fin(true, ans, false);
        q.busy = true; AQ.audio.sfx('soft'); c.mood('think'); c.say(U.rand(['Vamos a probar otra forma.', 'Casi. Mira cómo podemos agruparlo.', 'Otra mirada: vamos por partes.']));
        await wait(700); if (c.dead) return; const h = await AQ.help(c, q, true); if (c.dead) return; q.hints = Math.max(1, h.level); q.busy = false; fin(false, ans, true);
        c.say(`${q.a} × ${q.b} = ${q.a * q.b}. Volverá más adelante, en otro sitio.`);
      };
      $('.hint', n).onclick = async () => { if (!q.open || q.busy) return; q.busy = true; const h = await AQ.help(c, q, false); if (c.dead) return; q.busy = false; q.hints = Math.max(q.hints, h.level); if (h.solved) { q.hints = Math.max(1, q.hints); fin(true, q.exp, true); c.say(`Eso es: ${q.a} × ${q.b} = ${q.a * q.b}.`); } };
      const vis = () => { if (document.hidden) q.away = true; }; document.addEventListener('visibilitychange', vis, { once: true });
    });
    /** Registro ligero de respuestas de elegir (no consolidan). */
    c.note = (id, ok, mode, ans) => { c.log.push([id, ok, 0]); return AQ.track(id, { ok, ans, hints: 0, ms: 0, mode: mode || 'recog', game: o.game }); };
    c.praise = (q, r) => { const e = `${q.a} × ${q.b} = ${q.a * q.b}`; c.say(r.recalled && r.before === 'review' ? `${e}. Hoy has recordado algo que se te había escapado.` : r.recalled ? `${e}. Lo has recordado de otro día, sin ayuda.` : q.hints ? `${e}. La pista te ha servido.` : `${U.rand(AQ.GOOD)} ${e}.`); };
    return c;
  }

  /* ---------- Pistas: ver → descomponer → resolver juntas → explicación completa ---------- */
  AQ.help = (c, q, forced) => new Promise((done) => {
    const { a, b } = q, id = q.id, all = M.strategies(id).sort((x, y) => (y.key === AQ.state.game.book[id]) - (x.key === AQ.state.game.book[id])); let lv = Math.min(4, (q.hints || 0) + 1), si = 0;
    // la estrategia parte "f" grupos de "n"
    const s = U.sheet(`<div class="helpbox"></div>`, { cls: 'help', noclose: forced, onClose: (v) => done(v || { level: lv, solved: false }) }), box = $('.helpbox', s);
    const goal = `${a} × ${b} = <span class="q">?</span>`;
    const dots = () => `<div class="steps4" aria-label="Pista ${lv} de 4">${[1, 2, 3, 4].map((i) => `<i class="${i <= lv ? 'on' : ''}"></i>`).join('')}</div>`;
    const say = (t) => { t = AQ.nb(t); const p = $('.cap', box); p.innerHTML = t; AQ.audio.speak(t); };
    const finish = () => { if (lv > 1) AQ.state.game.book[id] = all[si % all.length].key; AQ.audio.sfx('good'); s.close({ level: lv, solved: true }); };
    const next = () => { lv = Math.min(4, lv + 1); draw(); };
    const pend = (k) => { AQ.state.learn.pend[id] = k; };
    const exp = (v) => { s.exp = v; };
    function padFor(sel, val, ok, bad) { const p = U.pad({ target: () => $(sel, box), go: (v) => { if (v === val) ok(); else { AQ.audio.sfx('soft'); $(sel, box).classList.add('nudge'); setTimeout(() => $(sel, box) && $(sel, box).classList.remove('nudge'), 400); p.clear(); bad(v); } } }); exp(val); return p; }
    function draw() {
      const st = all[si % all.length], n = st.n, f = st.f; pend(lv === 1 ? 'visual' : st.key);
      if (lv === 1) {
        box.innerHTML = `<h2>Míralo en grupos</h2>${dots()}<p class="cap"></p>${U.arr(a, b, { sym: c.theme, cls: 'tapme' })}<div class="formula cnt">Toca las filas para contarlas</div><div class="sum">${goal}</div><div class="slot"></div>`;
        say(`Son ${a} ${a === 1 ? 'grupo' : 'grupos'} de ${b}. Toca cada fila y mira cómo crece.`);
        const on = new Set(); $$('.rw', box).forEach((g) => { g.classList.add('dim'); g.onclick = () => { const r = +g.dataset.r; if (on.has(r)) on.delete(r); else on.add(r); g.classList.toggle('dim', !on.has(r)); AQ.audio.sfx('tap'); $('.cnt', box).textContent = `${on.size} ${on.size === 1 ? 'grupo' : 'grupos'} de ${b}: ${on.size * b}`; }; });
        $('.slot', box).replaceWith(padFor('.sum .q', a * b, finish, () => next()));
      } else if (lv === 2) {
        const sub = st.op === '-' || st.op === '/2', rows = sub ? 10 : f, sp = sub ? (st.op === '-' ? 9 : 5) : st.parts[1] ? st.parts[0][0] : 0;
        const label = st.op === '-' ? `<span class="p1">10 × ${n}</span> − <span class="p2">1 × ${n}</span>` : st.op === '/2' ? `<span>10 × ${n}</span>, y luego la mitad` : st.parts.map((p, i) => `<span class="p${i + 1}">${p[0]} × ${n}</span>`).join(' + ');
        box.innerHTML = `<h2>${st.name}</h2>${dots()}<p class="cap"></p>${U.arr(rows, n, { split: sp })}<div class="formula">${label}</div><div class="sum">${goal}</div><div class="slot"></div>${all.length > 1 ? '<button class="btn quiet other">Ver otra forma</button>' : ''}`;
        say(st.say + (f !== a && a !== b ? ` Recuerda: ${a} × ${b} y ${b} × ${a} son lo mismo.` : ''));
        $('.slot', box).replaceWith(padFor('.sum .q', a * b, finish, () => next())); const o = $('.other', box); if (o) o.onclick = () => { si++; draw(); };
      } else if (lv === 3) {
        const steps = st.op === '-' ? [[`10 × ${n}`, 10 * n], [`${10 * n} − ${n}`, 9 * n]] : st.op === '/2' ? [[`10 × ${n}`, 10 * n], [`La mitad de ${10 * n}`, 5 * n]] : st.op === 'x2' ? [[`${st.parts[0][0]} × ${n}`, st.parts[0][0] * n], [`${st.parts[0][0] * n} + ${st.parts[0][0] * n}`, f * n]] : st.parts.length > 1 ? [...st.parts.filter((p) => p[0] !== 1).map((p) => [`${p[0]} × ${n}`, p[0] * n]), [st.parts.map((p) => p[0] * n).join(' + '), f * n]] : [[`${f} × ${n}`, f * n]];
        const sub = st.op === '-' || st.op === '/2'; let i = 0, miss = 0;
        const step = () => {
          box.innerHTML = `<h2>Paso a paso</h2>${dots()}<p class="cap"></p>${U.arr(sub ? 10 : f, n, { split: sub ? (st.op === '-' ? 9 : 5) : st.parts[1] ? st.parts[0][0] : 0, max: 230 })}${steps.slice(0, i + 1).map((x, j) => `<div class="formula">${x[0]} = ${j < i ? x[1] : '<span class="q">?</span>'}</div>`).join('')}<div class="slot"></div>`;
          say(i === 0 ? `Vamos juntas. Primero, ${steps[0][0]}.` : `Bien. Ahora, ${steps[i][0]}.`);
          $('.slot', box).replaceWith(padFor('.q', steps[i][1], () => { AQ.audio.sfx('place'); i++; miss = 0; i < steps.length ? step() : finish(); }, () => { if (++miss > 1) next(); else say(`Míralo en el dibujo: ${steps[i][0]}. Sin prisa.`); }));
        }; step();
      } else {
        const sub = st.op === '-' || st.op === '/2';
        box.innerHTML = `<h2>${a} × ${b} = ${a * b}</h2>${dots()}<p class="cap"></p>${U.arr(sub ? 10 : f, n, { split: sub ? (st.op === '-' ? 9 : 5) : st.parts[1] ? st.parts[0][0] : 0 })}<div class="formula">${f} × ${n} = ${st.formula}</div><div class="formula">${st.solve === String(a * b) ? '' : st.solve + ' = '}${a * b}</div><button class="btn wide fin">Lo he visto</button>`;
        exp(null); say(`${st.say} Por eso ${a} × ${b} es ${a * b}.`); $('.fin', box).onclick = finish;
      }
      if (lv < 4) { const m = el(`<button class="btn quiet more">Otra pista</button>`); m.onclick = next; box.append(m); }
      $('.paper', s).scrollTop = 0;
    }
    draw(); AQ.helpOpen = s;
  });

  /** Tablero estándar «a × b = ?» con teclado. */
  AQ.sumPad = (c, box, q, html) => { box.insertAdjacentHTML('beforeend', `<div class="board">${html || ''}<div class="sum">${q.a} × ${q.b} = <span class="q">?</span></div></div>`); const p = U.pad({ target: () => $('.sum .q', box), locked: () => !c.q || !c.q.open, go: (v) => { c.submit(v); } }); box.append(p); c.expect([['n', q.a * q.b]]); return () => { const t = $('.sum .q', box); if (t) { t.textContent = q.a * q.b; t.classList.add('fil', 'pop'); U.fxAt(t); } p.remove(); }; };
  AQ.openStage = stage;
})(window);
