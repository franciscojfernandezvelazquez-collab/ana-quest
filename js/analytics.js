/* ANA QUEST · Análisis para la familia: patrones educativos, informe semanal y recomendaciones.
 * Nunca diagnostica: describe lo observado en la aplicación. */
(function (root) {
  'use strict';
  const AQ = (root.AQ = root.AQ || {});
  const E = { t: 0, id: 1, ok: 2, ms: 3, hints: 4, mode: 5, ans: 6, game: 7, probe: 8 };
  const STRONG = { recall: 1, apply: 1, factor: 1 };
  const pct = (a, b) => (b ? Math.round((100 * a) / b) : null);
  const show = (id) => { const [a, b] = AQ.mult.parse(id); return `${a}\u00a0×\u00a0${b}`; };
  const list = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1]);

  function patterns(eng, sessions, now) {
    const log = eng.data.log.slice(-400), D = eng.domain, out = [];
    const strong = log.filter((e) => STRONG[e[E.mode]]), wrong = strong.filter((e) => !e[E.ok]);
    const typed = wrong.filter((e) => e[E.ans] !== '');
    const types = {}; typed.forEach((e) => { const k = D.errorType(e[E.id], e[E.ans]); if (k) types[k] = (types[k] || 0) + 1; });
    const add = (key, title, text, tip) => out.push({ key, title, text, tip });
    if (types.vecina >= 4 && types.vecina / typed.length >= 0.3) {
      const c = {}; typed.forEach((e) => { if (D.errorType(e[E.id], e[E.ans]) === 'vecina') c[e[E.id]] = (c[e[E.id]] || 0) + 1; });
      const top = Object.keys(c).sort((a, b) => c[b] - c[a]).slice(0, 3);
      add('vecina', 'Confunde resultados próximos', `${types.vecina} de ${typed.length} errores son un grupo de más o de menos (${list(top.map(show))}).`, 'Pregúntale «¿cuántos grupos hay?» antes de «¿cuánto es?». Dibujar las filas ayuda.');
    }
    if (types.inversion >= 3) add('inversion', 'Invierte cifras a veces', `Ha escrito ${types.inversion} resultados con las cifras cambiadas de orden.`, 'Que diga el número en voz alta antes de escribirlo.');
    if (types.calculo >= 4 && types.calculo / typed.length >= 0.3) add('calculo', 'Pequeños errores de suma', `En ${types.calculo} errores el resultado queda muy cerca: la idea es buena y falla la suma final.`, 'Repasad juntos sumas que pasan de decena, como 28 + 7.');
    if (types.suma >= 3) add('suma', 'Suma en lugar de multiplicar', `En ${types.suma} ocasiones sumó los dos números.`, 'Volved a los grupos: «cuatro bolsas con seis canicas en cada una».');
    const tab = {}; strong.forEach((e) => D.parse(e[E.id]).forEach((f, i, a) => { if (i && a[0] === f) return; const t = tab[f] || (tab[f] = [0, 0]); t[0]++; if (e[E.ok] && !e[E.hints]) t[1]++; }));
    const hard = Object.keys(tab).filter((f) => f > 2 && f < 10 && tab[f][0] >= 8 && tab[f][1] / tab[f][0] < 0.6).sort((a, b) => tab[a][1] / tab[a][0] - tab[b][1] / tab[b][0]).slice(0, 2);
    if (hard.length) add('tablas', `Le cuesta más la tabla del ${list(hard)}`, hard.map((f) => `Tabla del ${f}: ${pct(tab[f][1], tab[f][0])} % sin ayuda en ${tab[f][0]} intentos.`).join(' '), 'No hace falta repetir la tabla entera: basta con dos o tres multiplicaciones sueltas al día.');
    const last = strong.slice(-40), hinted = last.filter((e) => e[E.hints]).length;
    if (last.length >= 20 && hinted / last.length > 0.5) add('ayudas', 'Se apoya mucho en las pistas', `Usó pistas en ${hinted} de sus últimas ${last.length} preguntas.`, 'Es una fase normal. El juego introduce menos novedades hasta que gane autonomía.');
    const pr = strong.filter((e) => e[E.probe]), np = strong.filter((e) => !e[E.probe]);
    const acc = (a) => a.filter((e) => e[E.ok] && !e[E.hints]).length / a.length;
    if (pr.length >= 15 && np.length >= 15 && acc(np) - acc(pr) > 0.2) add('olvido', 'Lo aprendido se pierde entre días', `Acierta el ${Math.round(acc(np) * 100)} % dentro de una sesión, y el ${Math.round(acc(pr) * 100)} % cuando vuelve otro día.`, 'Mejor cinco o diez minutos casi a diario que una sesión larga semanal.');
    const med = eng.medianMs(), fast = wrong.filter((e) => e[E.ms] && med && e[E.ms] < med * 0.4);
    if (wrong.length >= 8 && fast.length / wrong.length > 0.4) add('impulso', 'Algunas respuestas parecen precipitadas', `${fast.length} de ${wrong.length} errores llegaron mucho más rápido que sus aciertos.`, 'Una pausa ayuda: «dime primero qué truco vas a usar».');
    const vis = log.filter((e) => e[E.mode] === 'visual');
    if (vis.length >= 8 && vis.filter((e) => e[E.ok]).length / vis.length < 0.6) add('grupos', 'Aún duda al formar grupos', `Falla ${vis.filter((e) => !e[E.ok]).length} de ${vis.length} actividades con grupos.`, 'Usad objetos de casa: garbanzos, botones o fichas en montones iguales.');

    const first = sessions.length ? sessions[0].t : now, weeks = (now - first) / (7 * AQ.time.DAY);
    const recent = strong.slice(-60);
    const persistent = weeks >= 4 && sessions.length >= 12 && recent.length >= 40 && acc(recent) < 0.55;
    return { list: out, persistent };
  }

  function range(eng, sessions, from, to) {
    const log = eng.data.log.filter((e) => e[E.t] >= from && e[E.t] < to), strong = log.filter((e) => STRONG[e[E.mode]]);
    const ss = sessions.filter((s) => s.t >= from && s.t < to), pr = strong.filter((e) => e[E.probe]);
    const days = new Set(log.map((e) => AQ.time.dayNum(e[E.t])));
    return {
      n: log.length, strong: strong.length, solo: strong.filter((e) => e[E.ok] && !e[E.hints]).length, hinted: log.filter((e) => e[E.hints]).length,
      min: Math.round(ss.reduce((a, s) => a + s.ms, 0) / 6e4), sessions: ss.length, days: days.size,
      probes: pr.length, kept: pr.filter((e) => e[E.ok] && !e[E.hints]).length,
      up: ss.flatMap((s) => s.up || []), seen: [...new Set(log.map((e) => e[E.id]))]
    };
  }
  function topErrors(eng, n) {
    const a = []; for (const id in eng.data.facts) { const f = eng.data.facts[id], k = Object.keys(f.err).sort((x, y) => f.err[y] - f.err[x])[0]; if (f.bad) a.push({ id, bad: f.bad, n: f.n, ans: k, times: k ? f.err[k] : 0 }); }
    return a.sort((x, y) => y.bad - x.bad).slice(0, n || 6);
  }
  function bestStrategies(eng) {
    return Object.entries(eng.data.strat).filter(([, s]) => s.n >= 3).map(([k, s]) => ({ key: k, name: AQ.mult.stratName[k] || k, n: s.n, rate: s.ok / s.n })).sort((a, b) => b.rate - a.rate);
  }
  /** Informe semanal en frases sencillas. */
  function weekly(eng, sessions, name, now) {
    const to = now + 1, from = AQ.time.addDays(now, -6), w = range(eng, sessions, from, to), p = range(eng, sessions, AQ.time.addDays(now, -13), from);
    const out = [], up = (s) => [...new Set(w.up.filter((u) => u[1] === s).map((u) => u[0]))].filter((id) => eng.domain.core.includes(id)).filter((id) => { const st = eng.state(id); return s === 'mastered' ? st === 'mastered' : st === 'consolidating' || st === 'mastered'; });
    if (!w.n) return [`Esta semana ${name} no ha jugado. No pasa nada: su progreso está guardado y el juego retomará con un repaso suave.`];
    out.push(`Esta semana ${name} ha jugado ${w.days === 1 ? 'un día' : w.days + ' días'}, ${w.min < 1 ? 'menos de un minuto' : w.min === 1 ? 'un minuto' : w.min + ' minutos'} en total.`);
    const m = up('mastered'), c = up('consolidating').filter((x) => !m.includes(x));
    if (m.length) out.push(`Ya domina ${m.length === 1 ? 'una multiplicación más' : m.length + ' multiplicaciones más'}: ${list(m.slice(0, 8).map(show))}${m.length > 8 ? ', entre otras' : ''}. Las ha recordado sin ayuda en varios días distintos.`);
    if (c.length) out.push(`Está consolidando ${c.length === 1 ? 'una' : c.length}: ${list(c.slice(0, 8).map(show))}.`);
    if (w.probes >= 5) out.push(`De lo que ya había visto otros días, recordó sin ayuda ${w.kept} de cada ${w.probes} veces.`);
    if (w.strong >= 10 && p.strong >= 10) { const d = pct(w.solo, w.strong) - pct(p.solo, p.strong); if (d >= 8) out.push('Responde sin ayuda más a menudo que la semana anterior.'); else if (d <= -8) out.push('Ha necesitado más ayuda que la semana anterior. Suele pasar cuando aparecen multiplicaciones nuevas.'); }
    const b = bestStrategies(eng)[0]; if (b && b.rate >= 0.6) out.push(`Le funciona bien la estrategia «${b.name.toLowerCase()}».`);
    const hard = topErrors(eng, 3).filter((e) => eng.state(e.id) !== 'mastered' && e.bad >= 2);
    if (hard.length) { const s = AQ.mult.strategies(hard[0].id)[0]; out.push(`Conviene seguir trabajando ${show(hard[0].id)} pensando en ${s.formula}.`); }
    return out;
  }
  function recommendations(eng, sessions, now) {
    const out = [], w = range(eng, sessions, AQ.time.addDays(now, -6), now + 1), pat = patterns(eng, sessions, now);
    pat.list.slice(0, 3).forEach((p) => out.push(p.tip));
    if (w.sessions && w.days <= 2) out.push('Si le apetece, repartir el juego en más días cortos ayuda a recordar.');
    if (w.min > 150) out.push('Está jugando mucho rato. Con unos diez minutos al día es suficiente; el resto del tiempo rinde más fuera de la pantalla.');
    if (!out.length) out.push('Pídele que te enseñe un truco que haya descubierto. Explicarlo ayuda a fijarlo.');
    if (pat.persistent) out.push('Las dificultades se mantienen desde hace varias semanas. Conviene comentarlo con su tutor o tutora del colegio y con el equipo de orientación. Este juego no sirve para valorar ni diagnosticar.');
    return out;
  }
  AQ.analytics = { patterns, range, topErrors, bestStrategies, weekly, recommendations, show, list, pct, E };
  if (typeof module !== 'undefined') module.exports = AQ;
})(typeof window !== 'undefined' ? window : globalThis);
