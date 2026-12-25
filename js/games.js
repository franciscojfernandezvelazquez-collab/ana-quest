/* ANA QUEST · Quince minijuegos. Cada uno tiene una acción propia; todos piden al motor qué practicar. */
(function (root) {
  'use strict';
  const AQ = root.AQ, A = AQ.art, M = AQ.mult, U = AQ.ui, { $, $$, el, wait, shuffle, rand } = U;
  const G = (AQ.games = {});
  const P = (id) => M.answer(id);
  const each = async (c, fn) => { for (let i = 0; i < c.ids.length && !c.dead; i++) { c.pips(i, c.ids.length); await fn(c.ids[i], i); if (c.dead) return; await wait(1100); } c.pips(c.ids.length, c.ids.length); };
  const def = (k, o) => { G[k] = Object.assign({ k, n: 4, min: 2 }, o); };

  /* 1 · Medir un rectángulo sobre la arena y calcular lo excavado (modelo de área). */
  def('tesoro', { name: 'Cazadora de tesoros', d: 'Mide el terreno y excava', world: 1, icon: 'map', visual: 1, async play(c) {
    await each(c, async (id) => {
      const [a, b] = c.orient(id); let r = 1, k = 1;
      const cells = () => { let s = ''; for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) s += `<rect data-t="c${y + 1}_${x + 1}" x="${x * 32 + 1}" y="${y * 32 + 1}" width="30" height="30" rx="6" fill="${y < r && x < k ? '#ffc24b' : (x + y) % 2 ? '#f6d9a2' : '#f0cd90'}"/>`; return s; };
      c.html(`<div class="board"><p class="cap">Marca <b>${a} ${a === 1 ? 'fila' : 'filas'}</b> de <b>${b}</b> desde la esquina</p><svg class="arr sand" viewBox="0 0 320 320" style="width:min(320px,46vh);aspect-ratio:1;touch-action:none">${cells()}</svg><div class="formula sz">1 fila de 1</div></div><button class="btn dig">Excavar aquí</button>`);
      c.say(`El cofre está bajo ${a} ${a === 1 ? 'fila' : 'filas'} de ${b} casillas. Marca el terreno.`);
      const sv = $('.sand', c.stage); let down = false;
      const at = (e) => { const q = sv.getBoundingClientRect(); k = Math.max(1, Math.min(10, Math.ceil(((e.clientX - q.left) / q.width) * 10))); r = Math.max(1, Math.min(10, Math.ceil(((e.clientY - q.top) / q.height) * 10))); sv.innerHTML = cells(); $('.sz', c.stage).textContent = `${r} ${r === 1 ? 'fila' : 'filas'} de ${k}`; };
      sv.onpointerdown = (e) => { down = true; try { sv.setPointerCapture(e.pointerId); } catch (x) {} at(e); }; sv.onpointermove = (e) => down && at(e); sv.onpointerup = sv.onpointercancel = () => { down = false; AQ.audio.sfx('tap'); };
      c.expect([['c', `[data-t=c${a}_${b}]`], ['c', '.dig']]);
      await new Promise((ok) => { $('.dig', c.stage).onclick = () => { if ((r === a && k === b) || (r === b && k === a)) { if (r !== a) c.say(`${r} × ${k} ocupa lo mismo que ${a} × ${b}. También vale.`); ok(); } else { AQ.audio.sfx('soft'); c.say(`Ahora hay ${r} ${r === 1 ? 'fila' : 'filas'} de ${k}. Buscamos ${a} de ${b}.`); } }; });
      if (c.dead) return; AQ.audio.sfx('place');
      const q = { id, a, b }, pr = c.ask(q);
      c.html(`<div class="board"><svg class="arr" viewBox="0 0 320 250" style="width:min(260px,36vh)"><path d="M10 40H310V210H10Z" fill="#f0cd90"/><path d="M40 60H280L264 200H56Z" fill="#a86a3f"/><path d="M40 60H280L276 84H44Z" fill="#7d4728"/><text x="160" y="48" text-anchor="middle" font-size="26" font-weight="600" fill="#12263f">${b}</text><text x="24" y="140" text-anchor="middle" font-size="26" font-weight="600" fill="#12263f">${a}</text><g class="chest" transform="translate(160 150) scale(1.300)"><path d="M-46-34H46V16H-46Z" fill="#8f3f2a"/><path d="M-46-34C-46-66 46-66 46-34Z" fill="#c26d47"/><path d="M-46-34H46v9H-46ZM-8-60H8V16H-8Z" fill="#ffc24b"/></g></svg></div>`);
      const show = AQ.sumPad(c, c.stage, q, '<p class="cap">¿Cuántas casillas has excavado?</p>'); c.say(`¿Cuántas casillas has excavado? ${a} × ${b}.`);
      await pr; if (c.dead) return; show(); AQ.audio.sfx('open'); U.fxAt($('.chest', c.stage), 30);
    });
  } });

  /* 2 · Lanzar bandejas hasta llegar al total pedido (factor que falta). */
  def('dragon', { name: 'Alimentar al dragón', d: 'Lanza las bandejas justas', world: 2, icon: 'paw', async play(c) {
    await each(c, async (id) => {
      const [a, b] = c.orient(id), N = a * b; let k = 0; const q = { id, a, b, mode: 'factor' }, pr = c.ask(q);
      const berry = '<svg width="17" height="17" viewBox="0 0 20 20"><circle cx="10" cy="11" r="8" fill="#e0405f"/><circle cx="7" cy="8" r="2.400" fill="#fff" opacity=".7"/><path d="M10 4q3-4 6-2-2 4-6 2z" fill="#2f9c5a"/></svg>', tray = `<span style="display:grid;grid-template-columns:repeat(5,17px);gap:2px;justify-content:center">${berry.repeat(b)}</span>`;
      c.html(`<div class="row nw" style="width:min(100%,520px)"><div style="width:42%">${A.pet({ sp: 'dragon', stage: 3, mood: 'happy' })}</div><div class="board fl"><p class="cap">Hoy quiero</p><div class="sum">${N} bayas</div></div></div><div class="board"><div class="formula st">Ninguna bandeja todavía</div><div class="pile row c" style="min-height:44px"></div></div><div class="row c"><button class="card tr" data-t="tray" style="padding:10px 16px 14px" aria-label="Lanzar una bandeja de ${b}">${tray}<small style="font-size:15px">Bandeja de ${b}</small></button><button class="btn alt un">Quitar una</button><button class="btn sv">Servir</button></div>`);
      c.say(`El dragón quiere ${N} bayas. En cada bandeja hay ${b}. ¿Cuántas bandejas le das?`);
      const upd = () => { $('.st', c.stage).textContent = k ? `${k} ${k === 1 ? 'bandeja' : 'bandejas'} de ${b}` : 'Ninguna bandeja todavía'; $('.pile', c.stage).innerHTML = `<svg width="40" height="26" viewBox="0 0 40 26"><path d="M2 12h36l-5 11H7z" fill="#c26d47"/><g fill="#e0405f"><circle cx="11" cy="9" r="6"/><circle cx="21" cy="7" r="6"/><circle cx="30" cy="9" r="6"/></g></svg>`.repeat(k); $('.sv', c.stage).disabled = !k; };
      upd(); $('.tr', c.stage).onclick = () => { if (k < 12 && q.open) { k++; AQ.audio.sfx('hop'); upd(); } }; $('.un', c.stage).onclick = () => { if (k && q.open) { k--; upd(); } }; $('.sv', c.stage).onclick = () => c.submit(k * b);
      c.expect([...Array(a).fill(['c', '.tr']), ['c', '.sv']]);
      const r = await pr; if (c.dead) return; k = a; upd(); $('.st', c.stage).textContent = `${a} bandejas de ${b} = ${N}`; const d = $('.pet', c.stage).parentNode; d.innerHTML = A.pet({ sp: 'dragon', stage: 3, mood: 'joy' }); U.fxAt(d, 24);
    });
  } });

  /* 3 · Predecir en la recta dónde aterriza tras varios saltos iguales. */
  def('carrera', { name: 'Carrera de unicornios', d: 'Clava la bandera en la meta', world: 1, icon: 'play', async play(c) {
    await each(c, async (id) => {
      const [a, b] = c.orient(id), N = a * b, max = Math.min(100, Math.max(20, Math.ceil((N + 6 + Math.random() * 12) / 10) * 10)); let v = Math.round(max / 2); const q = { id, a, b }, pr = c.ask(q);
      const X = (n) => 24 + (n / max) * 552;
      let tick = ''; for (let i = 0; i <= max; i++) tick += `<path d="M${X(i)} 150v${i % 10 ? (i % 5 ? 6 : 11) : 18}" stroke="#12263f" stroke-width="${i % 10 ? 1.200 : 2.500}"/>${i % 10 ? '' : `<text x="${X(i)}" y="190" text-anchor="middle" font-size="${max > 60 ? 19 : 21}" font-weight="500" fill="#12263f">${i}</text>`}`;
      c.html(`<div class="board" style="width:min(100%,680px)"><p class="cap"><b>${a} saltos</b> de <b>${b}</b>, empezando en cero</p><svg class="arr trk" viewBox="-24 0 640 200" style="width:100%;touch-action:none"><path d="M10 150H590" stroke="#12263f" stroke-width="4" stroke-linecap="round"/>${tick}<g class="arcs" fill="none" stroke="#d4497a" stroke-width="4"></g><g class="flag"><path d="M0 150V62" stroke="#12263f" stroke-width="4"/><path d="M2 62h46l-12 15 12 15H2z" fill="#ff6b57"/><text x="17" y="84" font-size="19" font-weight="600" fill="#fff" text-anchor="middle"></text></g><g class="uni"><svg x="-46" y="42" width="92" height="115" viewBox="0 -44 240 300">${A.pet({ sp: 'unicorn', stage: 2 }).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg></g></svg><div class="row c"><button class="round mn" aria-label="Uno menos">${A.icon('minus')}</button><div class="sum fv" style="min-width:2.400ch"></div><button class="round mx" aria-label="Uno más">${A.icon('plus')}</button></div></div><button class="btn go2">¡A correr!</button>`);
      c.say(`El unicornio da ${a} saltos de ${b}. Mueve la bandera hasta donde crees que llega.`);
      const uni = $('.uni', c.stage), fl = $('.flag', c.stage), sv = $('.trk', c.stage), S = (n) => { v = Math.max(1, Math.min(max, n)); fl.setAttribute('transform', `translate(${X(v)} 0)`); $('text', fl).textContent = v; $('.fv', c.stage).textContent = v; }; S(v); uni.setAttribute('transform', `translate(${X(0)} 0)`);
      let dn = false; const at = (e) => { if (!q.open) return; const r = sv.getBoundingClientRect(); S(Math.round((((e.clientX - r.left) / r.width) * 640 - 48) / 552 * max)); };
      sv.onpointerdown = (e) => { dn = true; at(e); try { sv.setPointerCapture(e.pointerId); } catch (x) {} }; sv.onpointermove = (e) => dn && at(e); sv.onpointerup = sv.onpointercancel = () => (dn = false);
      $('.mn', c.stage).onclick = () => S(v - 1); $('.mx', c.stage).onclick = () => S(v + 1); $('.go2', c.stage).onclick = () => c.submit(v);
      c.expect([['f', () => S(N)], ['c', '.mn'], ['c', '.mx'], ['c', '.go2']]);
      await pr; if (c.dead) return; S(N); $('.go2', c.stage).style.visibility = 'hidden';
      for (let i = 1; i <= a && !c.dead; i++) { const x0 = X((i - 1) * b), x1 = X(i * b); $('.arcs', c.stage).insertAdjacentHTML('beforeend', `<path d="M${x0} 148Q${(x0 + x1) / 2} ${148 - Math.min(70, 22 + (x1 - x0))} ${x1} 148"/>`); uni.setAttribute('transform', `translate(${x1} 0)`); AQ.audio.sfx('hop'); await wait(Math.min(330, 2000 / a)); }
      U.fxAt(fl, 26);
    });
  } });

  /* 4 · Levantar un muro con piezas grandes (descomponer en 5 + 2 + 1…). */
  def('castillo', { name: 'Construcción de castillos', d: 'Levanta el muro por piezas', world: 3, icon: 'lab', visual: 1, async play(c) {
    await each(c, async (id) => {
      let [a, b] = M.parse(id); const s0 = M.strategies(id)[0]; if (s0.f === a || Math.random() < 0.3) { const t = a; a = Math.max(a, b); b = Math.min(t, b); } const st = []; const tot = () => st.reduce((x, y) => x + y, 0);
      const COL = { 5: '#4a6fbd', 2: '#d9703f', 1: '#2f9c77' };
      const wall = () => { const w = 28, h = 21; let y = a * h, s = ''; for (const p of st) { for (let i = 0; i < p; i++) { y -= h; for (let j = 0; j < b; j++) s += `<rect x="${j * w + 1}" y="${y + 1}" width="${w - 2}" height="${h - 2}" rx="4" fill="${COL[p]}"/><rect x="${j * w + 4}" y="${y + 4}" width="${w - 8}" height="4" rx="2" fill="#fff" opacity=".3"/>`; } } return `<svg class="arr" viewBox="-6 -4 ${b * w + 12} ${a * h + 14}" style="width:min(${b * w + 12}px,94%);max-height:30vh"><rect width="${b * w}" height="${a * h}" fill="none" stroke="#8fa3ad" stroke-width="2" stroke-dasharray="6 6" rx="6"/>${s}<path d="M-6 ${a * h + 4}h${b * w + 12}" stroke="#12263f" stroke-width="5"/></svg>`; };
      const f = () => st.map((p) => `${p} × ${b}`).join(' + ') || 'Elige la primera pieza';
      c.html(`<div class="board"><p class="cap">Muro de <b>${a} filas</b> de <b>${b}</b> bloques</p><div class="wl">${wall()}</div><div class="formula fm">${f()}</div></div><div class="row c ps">${[5, 2, 1].map((p) => `<button class="card" data-p="${p}" style="padding:8px 14px 12px;font-size:17px"><span style="display:grid;gap:2px;margin-bottom:4px">${`<i style="display:block;width:52px;height:7px;border-radius:3px;background:${COL[p]}"></i>`.repeat(p)}</span>${p === 1 ? '1 fila' : p + ' filas'}</button>`).join('')}<button class="btn alt un">Quitar</button></div>`);
      c.say(`Levanta un muro de ${a} filas. Puedes usar piezas de cinco, de dos y de una fila.`);
      const ops = []; let left = a; for (const p of [5, 2, 1]) while (left >= p) { ops.push(['c', `[data-p="${p}"]`]); left -= p; } c.expect(ops);
      await new Promise((ok) => { $('.ps', c.stage).onclick = (e) => { const p = e.target.closest('[data-p]'); if (e.target.closest('.un')) st.pop(); else if (p) { if (tot() + +p.dataset.p > a) { AQ.audio.sfx('soft'); c.say(`Quedan ${a - tot()} filas. Esa pieza no cabe.`); return; } st.push(+p.dataset.p); AQ.audio.sfx('place'); } else return; $('.wl', c.stage).innerHTML = wall(); $('.fm', c.stage).textContent = f(); if (tot() === a) ok(); }; });
      if (c.dead) return; $('.ps', c.stage).remove(); const q = { id, a, b, mode: 'visual' }, pr = c.ask(q); const parts = st.map((p) => p * b);
      const show = AQ.sumPad(c, c.stage, q); c.say(`Muro listo: ${f()}. ¿Cuántos bloques son en total?`);
      const r = await pr; if (c.dead) return; show(); if (parts.length > 1) $('.fm', c.stage).textContent = `${parts.join(' + ')} = ${a * b}`;
    });
  } });

  /* 5 · Pagar el importe exacto con monedas (aplicación). */
  def('tienda', { name: 'Tienda mágica', d: 'Paga el importe exacto', world: 1, icon: 'games', async play(c) {
    await each(c, async (id) => {
      const [a, b] = c.orient(id), N = a * b; let pay = []; const q = { id, a, b, mode: 'apply' }, pr = c.ask(q), sum = () => pay.reduce((x, y) => x + y, 0);
      const mon = (v) => `<svg width="50" height="50" viewBox="0 0 50 50"><circle cx="25" cy="25" r="22" fill="${{ 1: '#c9824a', 5: '#b9c7d6', 10: '#ffc24b', 20: '#57c9b5', 50: '#ff8a72' }[v]}" stroke="#12263f" stroke-opacity=".25" stroke-width="3"/><text x="25" y="32" text-anchor="middle" font-size="20" font-weight="700" fill="#12263f">${v}</text></svg>`;
      c.html(`<div class="board"><div class="row c" style="gap:3px">${`<svg width="34" height="34">${A.sym(c.theme, 0, 0, 34)}</svg>`.repeat(a)}</div><p><b>${a}</b> ${c.T.shop} a <b>${b}</b> ${b === 1 ? 'moneda' : 'monedas'} cada pieza</p><div class="tr row c" style="min-height:58px;background:var(--mist);border-radius:16px;padding:4px;margin-top:9px;gap:3px"></div><div class="formula tt"></div></div><div class="row c cs">${[50, 20, 10, 5, 1].map((v) => `<button data-v="${v}" aria-label="Moneda de ${v}" style="padding:3px">${mon(v)}</button>`).join('')}</div><div class="row c"><button class="btn alt un">Recoger monedas</button><button class="btn py">Pagar</button></div>`);
      const upd = () => { $('.tr', c.stage).innerHTML = pay.map(mon).join('').replace(/width="50" height="50"/g, 'width="38" height="38"') || '<span class="cap">Pon aquí las monedas</span>'; $('.tt', c.stage).textContent = `Pones ${sum()}`; $('.py', c.stage).disabled = !pay.length; }; upd();
      c.say(`Quieres ${a} ${c.T.shop}. Cada pieza cuesta ${b}. ¿Cuánto pagas?`);
      $('.cs', c.stage).onclick = (e) => { const m = e.target.closest('[data-v]'); if (m && q.open && pay.length < 16) { pay.push(+m.dataset.v); AQ.audio.sfx('tap'); upd(); } }; $('.un', c.stage).onclick = () => { if (q.open) { pay = []; upd(); } }; $('.py', c.stage).onclick = () => c.submit(sum());
      const ch = []; let l = N; for (const v of [50, 20, 10, 5, 1]) while (l >= v) { ch.push(v); l -= v; } c.expect([...ch.map((v) => ['c', `[data-v="${v}"]`]), ['c', '.py']]);
      await pr; if (c.dead) return; pay = ch; upd(); $('.tt', c.stage).textContent = `${a} × ${b} = ${N}`; U.fxAt($('.tr', c.stage), 20);
    });
  } });

  /* 6 · Parejas: operación y resultado. Fallar es parte del juego y no se anota como error. */
  def('parejas', { name: 'Memoria de parejas', d: 'Une cada operación con su valor', world: 0, icon: 'games', distinct: 1, n: 6, async play(c) {
    const ids = c.ids, cards = shuffle(ids.flatMap((id) => { const [a, b] = c.orient(id); return [{ id, v: P(id), t: `${a}×${b}`, e: 1 }, { id, v: P(id), t: P(id), e: 0 }]; }));
    c.html(`<div class="cards" style="grid-template-columns:repeat(${ids.length > 4 ? 4 : 4},1fr);width:min(100%,430px,70vh)">${cards.map((k, i) => `<button class="flip" data-i="${i}" aria-label="Carta ${i + 1}, boca abajo"><span class="bk">${A.icon('star', 30)}</span><span class="fr">${k.t}</span></button>`).join('')}</div>`);
    c.say('Levanta dos cartas. Busca una operación y su resultado.'); let up = [], left = ids.length, busy = false; c.pips(0, ids.length);
    const ops = []; ids.forEach((id) => { cards.forEach((k, i) => k.id === id && ops.push(['c', `[data-i="${i}"]`])); ops.push(['w', 60]); }); c.expect(ops);
    await new Promise((done) => { $('.cards', c.stage).onclick = async (e) => {
      const b = e.target.closest('.flip'); if (!b || busy || b.classList.contains('up')) return; const k = cards[b.dataset.i]; b.classList.add('up'); b.setAttribute('aria-label', 'Carta ' + k.t); AQ.audio.sfx('tap'); up.push([b, k]); if (up.length < 2) return;
      const [[x, m], [y, n]] = up; up = []; if (m.e !== n.e && m.v === n.v) { [x, y].forEach((z) => z.classList.add('ok')); const op = m.e ? m : n; c.note(op.id, true, 'recog'); AQ.audio.sfx('good'); c.say(`${op.t.replace('×', ' × ')} = ${op.v}.`); U.fxAt(y, 12); if (!--left) return done(); c.pips(ids.length - left, ids.length); }
      else { busy = true; if (m.e !== n.e) { const op = m.e ? m : n; c.say(`${op.t.replace('×', ' × ')} no es ${(m.e ? n : m).v}. Recuerda dónde están.`, true); } await wait(1300); [x, y].forEach((z) => { z.classList.remove('up'); }); busy = false; }
    }; }); await wait(900);
  } });

  /* 7 · Rompecabezas: la pieza encaja donde su número es el resultado. */
  def('puzle', { name: 'Rompecabezas numérico', d: 'Recompón el paisaje', world: 1, icon: 'map', distinct: 1, n: 6, async play(c) {
    const w = rand([0, 1, 2, 3]), ids = c.ids, cols = 3, rows = Math.ceil(ids.length / cols), ori = ids.map(c.orient), miss = {};
    const piece = (i) => `<span style="position:absolute;inset:0;overflow:hidden;border-radius:12px"><span style="position:absolute;width:${cols * 100}%;height:${rows * 100}%;left:${-(i % cols) * 100}%;top:${-Math.floor(i / cols) * 100}%">${A.scene(w)}</span></span>`;
    const chip = (t) => `<span style="position:relative;background:var(--foam);border-radius:12px;padding:2px 10px;font-size:20px;font-weight:600">${t}</span>`;
    c.html(`<div class="pz" style="width:min(100%,520px);display:grid;gap:12px"><div class="board" style="padding:7px;display:grid;grid-template-columns:repeat(${cols},1fr);gap:5px">${ids.map((_, i) => `<div class="hole" data-h="${i}" style="position:relative;aspect-ratio:4/3;border-radius:12px;background:var(--mist);border:3px dashed #9fb4b8;display:grid;place-items:center;font-weight:600;font-size:21px">${ori[i][0]} × ${ori[i][1]}</div>`).join('')}</div><div style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:9px">${shuffle(ids.map((_, i) => i)).map((i) => `<button class="card pc" data-i="${i}" style="position:relative;aspect-ratio:4/3;padding:0">${piece(i)}${chip(P(ids[i]))}</button>`).join('')}</div></div>`);
    c.say('Lleva cada pieza al hueco cuyo resultado coincide con su número.'); let left = ids.length; c.pips(0, left);
    c.expect(ids.flatMap((_, i) => [['c', `.pc[data-i="${i}"]`], ['c', `.hole[data-h="${i}"]`]]));
    await new Promise((done) => U.dragTap($('.pz', c.stage), '.pc', '.hole:not(.ok)', (it, h) => {
      const i = +it.dataset.i, j = +h.dataset.h; if (i === j) { h.classList.add('ok'); h.innerHTML = piece(i) + chip(`${ori[j][0]} × ${ori[j][1]} = ${P(ids[j])}`).replace('font-size:20px', 'font-size:14px;align-self:end;margin-bottom:5px;padding:2px 6px'); h.style.border = 0; it.classList.add('off'); it.style.visibility = 'hidden'; if (!miss[j]) c.note(ids[j], true, 'recog'); AQ.audio.sfx('place'); U.fxAt(h, 10); left--; c.pips(ids.length - left, ids.length); if (!left) done(); }
      else { AQ.audio.sfx('soft'); h.classList.add('nudge'); setTimeout(() => h.classList.remove('nudge'), 400); if (!miss[j]) { miss[j] = 1; c.note(ids[j], false, 'recog', P(ids[i])); } const [a, b] = ori[j]; c.say(`${a} × ${b} son ${a} grupos de ${b}. No llega a encajar con ${P(ids[i])}.`); }
    })); AQ.audio.sfx('open'); c.say('Paisaje completo. Se ve hasta el horizonte.'); await wait(1800);
  } });

  /* 8 · Cerradura con dos ruedas: hallar factores. Admite varias soluciones. */
  def('rescate', { name: 'Rescate de animales', d: 'Gira las ruedas de la cerradura', world: 0, icon: 'paw', async play(c) {
    const kinds = ['fox', 'cat', 'custom', 'unicorn', 'dragon'];
    await each(c, async (id, n) => {
      const [a, b] = M.parse(id), N = a * b, lo = a === 1 ? 1 : 2; let v = [lo, lo], tries = 0; const q = { id, a, b, mode: 'factor' }, pr = c.ask(q), k = kinds[n % 5];
      const wheel = (i) => `<div style="display:grid;justify-items:center;gap:6px"><button class="round" data-w="${i}" data-s="1" aria-label="Subir rueda ${i + 1}">${A.icon('plus')}</button><div class="sum vv" style="width:74px;padding:9px 0;border-radius:16px;background:#24314d;color:#ffe08a"></div><button class="round" data-w="${i}" data-s="-1" aria-label="Bajar rueda ${i + 1}">${A.icon('minus')}</button></div>`;
      c.html(`<div class="ani" style="position:relative;width:min(150px,24vh);animation:float 4s ease-in-out infinite">${A.pet({ sp: k, stage: 0, hue: n, pattern: 2, ears: n % 3 })}<svg class="bub" viewBox="0 0 200 200" style="position:absolute;inset:-9%;width:118%;overflow:visible"><circle cx="100" cy="100" r="96" fill="#bfefff" opacity=".35" stroke="#fff" stroke-width="5"/><path d="M36 70q14-30 44-40" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round"/></svg></div><div class="board"><p class="cap">La cerradura se abre con</p><div class="sum">${N}</div><div class="row c nw wh" style="margin-top:9px;gap:15px">${wheel(0)}<span class="sum">×</span>${wheel(1)}</div></div><button class="btn op">Abrir</button>`);
      c.say(`Busca dos números que multiplicados den ${N}. Puede haber más de una forma.`);
      const upd = () => $$('.vv', c.stage).forEach((x, i) => (x.textContent = v[i])); upd();
      $('.wh', c.stage).onclick = (e) => { const w = e.target.closest('[data-w]'); if (!w || !q.open) return; const i = +w.dataset.w; v[i] = Math.max(lo, Math.min(10, v[i] + +w.dataset.s)); AQ.audio.sfx('tap'); upd(); };
      $('.op', c.stage).onclick = () => { const p = v[0] * v[1]; if (p === N) { q.id = M.key(v[0], v[1]); [q.a, q.b] = v; return c.submit(N); } if (tries++ < 1) { AQ.audio.sfx('soft'); return c.say(`${v[0]} × ${v[1]} da ${p}. Hace falta ${p < N ? 'más' : 'menos'}. Prueba otra vez.`); } c.submit(p); };
      c.expect([...Array(a - lo).fill(['c', '[data-w="0"][data-s="1"]']), ...Array(b - lo).fill(['c', '[data-w="1"][data-s="1"]']), ['c', '.op']]);
      await pr; if (c.dead) return; v = [q.a, q.b]; upd(); AQ.audio.sfx('open'); U.fxAt($('.ani', c.stage), 28); $('.bub', c.stage).remove(); $('.ani', c.stage).innerHTML = A.pet({ sp: k, stage: 0, hue: n, pattern: 2, ears: n % 3, mood: 'joy' });
    });
  } });

  /* 9 · Camino de flores: seguir la serie de saltos iguales. */
  def('jardin', { name: 'Jardín encantado', d: 'Despierta las flores del camino', world: 0, icon: 'lab', visual: 1, n: 3, min: 3, async play(c) {
    await each(c, async (id) => {
      const [x, y] = M.parse(id), a = Math.min(x, y) < 3 ? Math.max(x, y) : Math.min(x, y), b = (x * y) / a, seq = Array.from({ length: a }, (_, i) => (i + 1) * b); let i = 0, bad = 0, miss = 0;
      const set = new Set(seq); while (set.size < Math.max(12, Math.ceil((a + 5) / 4) * 4)) { const r = Math.max(2, Math.round(Math.random() * a * b + (Math.random() * 6 - 3))); if (r <= a * b + 9 && r % b) set.add(r); else if (b < 3) set.add(a * b + 1 + Math.floor(Math.random() * 20)); }
      const nums = shuffle([...set]), fl = (n) => `<svg viewBox="0 0 80 80" width="100%"><g class="pt" fill="#8fb0a6">${[0, 60, 120, 180, 240, 300].map((r) => `<ellipse cx="40" cy="18" rx="13" ry="18" transform="rotate(${r} 40 40)"/>`).join('')}</g><circle cx="40" cy="40" r="20" fill="#fbfdf9"/><text x="40" y="48" text-anchor="middle" font-size="22" font-weight="600" fill="#12263f">${n}</text></svg>`;
      c.html(`<div class="board"><p class="cap">Salta de <b>${b} en ${b}</b>, ${a} saltos</p><div class="formula sq">0</div></div><div class="cards gd" style="grid-template-columns:repeat(4,1fr);width:min(100%,400px,58vh);gap:4px">${nums.map((n) => `<button data-n="${n}" aria-label="Flor ${n}" style="padding:0">${fl(n)}</button>`).join('')}</div>`);
      c.say(`Las flores despiertan de ${b} en ${b}. Empieza en ${b}.`); c.expect(seq.map((n) => ['c', `[data-n="${n}"]`])); const col = ['#ff7fa5', '#ffb04a', '#8f7fe0', '#ff8f6b'];
      await new Promise((ok) => { $('.gd', c.stage).onclick = (e) => { const f = e.target.closest('[data-n]'); if (!f || f.dataset.on) return; if (+f.dataset.n === seq[i]) { f.dataset.on = 1; $('.pt', f).setAttribute('fill', col[i % 4]); f.classList.add('pop'); AQ.audio.sfx(i % 2 ? 'place' : 'hop'); i++; miss = 0; $('.sq', c.stage).textContent = '0 → ' + (i > 4 ? '… → ' : '') + seq.slice(Math.max(0, i - 4), i).join(' → '); if (i === a) ok(); } else { bad++; miss++; AQ.audio.sfx('soft'); f.classList.add('nudge'); setTimeout(() => f.classList.remove('nudge'), 400); const p = i ? seq[i - 1] : 0; c.say(miss > 1 ? `${p} más ${b} son ${seq[i]}. Busca el ${seq[i]}.` : `Estás en ${p}. Suma ${b}.`); } }; });
      c.note(id, bad < 2, 'visual'); c.say(`${a} saltos de ${b} llegan a ${a * b}. Es decir, ${a} × ${b} = ${a * b}.`); AQ.audio.sfx('good'); U.fxAt($('.gd', c.stage), 26); await wait(1600);
    });
  } });

  /* 10 · Multiplicar una receta: llenar cada frasco hasta la medida exacta. */
  def('pociones', { name: 'Cocina de pociones', d: 'Multiplica la receta', world: 2, icon: 'lab', n: 3, async play(c) {
    const ING = [['gotas de rocío', '#3fa7c9'], ['pizcas de brasa', '#ff7a4a'], ['hojas de luna', '#7f8fe6'], ['semillas de sol', '#e8a92e']];
    await each(c, async (id) => {
      const [n, b] = c.orient(id), b2 = rand([2, 5, 10].filter((x) => x !== b)), ing = shuffle(ING).slice(0, 2), per = [b, b2], v = [0, 0];
      const bottle = (i) => `<div style="display:grid;justify-items:center;gap:5px;flex:1"><svg width="76" height="104" viewBox="0 0 76 104"><clipPath id="bt${i}"><path d="M28 6h20v26c20 6 24 20 24 36 0 22-12 32-34 32S4 90 4 68c0-16 4-30 24-36z"/></clipPath><g clip-path="url(#bt${i})"><rect width="76" height="104" fill="#e4eef0"/><rect class="lq" y="104" width="76" height="104" fill="${ing[i][1]}"/></g><path d="M28 6h20v26c20 6 24 20 24 36 0 22-12 32-34 32S4 90 4 68c0-16 4-30 24-36z" fill="none" stroke="#12263f" stroke-width="4"/><text x="38" y="76" text-anchor="middle" font-size="26" font-weight="700" fill="#12263f" class="vv">0</text></svg><div class="qty">${[-10, -1, 1, 10].map((s) => `<button data-i="${i}" data-s="${s}" >${s > 0 ? '+' : '−'}${Math.abs(s)}</button>`).join('')}</div></div>`;
      const q = { id, a: n, b, mode: 'apply' }, pr = c.ask(q);
      c.html(`<div class="board"><p>Para <b>una</b> poción: ${per[0]} ${ing[0][0]} y ${per[1]} ${ing[1][0]}</p><p class="formula" style="color:var(--ac2)">Prepara ${n} ${n === 1 ? 'poción' : 'pociones'}</p><div class="row c nw bs" style="gap:12px;align-items:flex-end">${bottle(0)}${bottle(1)}</div></div><button class="btn mx2">Remover el caldero</button>`);
      c.say(`Una poción lleva ${per[0]} ${ing[0][0]} y ${per[1]} ${ing[1][0]}. Necesitamos ${n}. ¿Cuánto pones de cada?`);
      const upd = () => $$('.bs svg', c.stage).forEach((s, i) => { $('.vv', s).textContent = v[i]; $('.lq', s).setAttribute('y', 104 - Math.min(96, (v[i] / Math.max(20, n * per[i] * 1.2)) * 80)); });
      $('.bs', c.stage).onclick = (e) => { const k = e.target.closest('[data-s]'); if (!k || !q.open) return; v[k.dataset.i] = Math.max(0, Math.min(120, v[k.dataset.i] + +k.dataset.s)); AQ.audio.sfx('tap'); upd(); };
      let s2 = false; $('.mx2', c.stage).onclick = () => { if (!s2 && v[1] !== n * per[1]) { AQ.audio.sfx('soft'); c.say(`Revisa las ${ing[1][0]}: ${n} veces ${per[1]}.`); s2 = v[1]; if (v[0] !== n * per[0]) c.submit(v[0]); return; } c.submit(v[0]); };
      const ops = (i) => { const t = n * per[i], o = []; for (let k = 0; k < Math.floor(t / 10); k++) o.push(['c', `[data-i="${i}"][data-s="10"]`]); for (let k = 0; k < t % 10; k++) o.push(['c', `[data-i="${i}"][data-s="1"]`]); return o; }; c.expect([...ops(0), ...ops(1), ['c', '.mx2']]);
      await pr; if (c.dead) return; v[0] = n * per[0]; v[1] = n * per[1]; upd(); AQ.audio.sfx('open'); U.fxAt($('.bs', c.stage), 30);
    });
  } });

  /* 11 · Duelo de luz: elegir la carta que supera por menos. Sin vidas ni derrota. */
  def('batalla', { name: 'Batalla de números', d: 'Supera al gólem por muy poco', world: 2, icon: 'star', n: 4, async play(c) {
    await each(c, async (id) => {
      const t = P(id), pool = shuffle(M.items.filter((k) => Math.abs(P(k) - t) <= 26 && P(k) !== t && M.parse(k)[0] > 1)), hi = pool.filter((k) => P(k) > t), low = pool.filter((k) => P(k) < t);
      const o = shuffle([id, hi[0] || low[1], low[0] || hi[1]].filter(Boolean)), vals = o.map(P), below = Math.max(0, ...vals.filter((x) => x < t)), g = Math.max(1, t - 1 - Math.floor(Math.random() * Math.max(1, Math.min(4, t - below)))); let first = true;
      c.html(`<div class="board"><div class="row nw c"><svg class="gol" width="118" height="118" viewBox="0 0 120 120"><path d="M20 112C8 70 26 22 60 20s54 48 40 92z" fill="#7b6f86"/><path d="M60 20c34 2 54 48 40 92H76C88 72 82 34 60 20z" fill="#5b5068"/><path d="M36 58l16 7M84 58l-16 7" stroke="#2f2740" stroke-width="5" stroke-linecap="round"/><circle cx="45" cy="70" r="6" fill="#ffe08a"/><circle cx="75" cy="70" r="6" fill="#ffe08a"/><path d="M46 92h28" stroke="#2f2740" stroke-width="5" stroke-linecap="round"/><path d="M28 34l12-14 8 12M80 26l14-8 2 18" fill="#58b37c"/></svg><div><p class="cap">Fuerza del gólem</p><div class="sum">${g}</div></div></div><p class="cap">¿Qué carta es mayor, pero por muy poco?</p></div><div class="cards" style="grid-template-columns:repeat(3,1fr)">${o.map((k) => { const [a, b] = c.orient(k); return `<button class="card" data-k="${k}" style="min-height:104px">${a} × ${b}</button>`; }).join('')}</div>`);
      c.say(`El gólem tiene ${g}. Elige la carta que lo supera por muy poco.`); c.expect([['c', `[data-k="${id}"]`]]);
      await new Promise((ok) => { $('.cards', c.stage).onclick = (e) => { const b = e.target.closest('[data-k]'); if (!b || b.classList.contains('off')) return; const k = b.dataset.k; if (P(k) === t) { b.classList.add('ok'); b.innerHTML += `<small style="font-size:16px">= ${t}</small>`; if (first) c.note(id, true, 'recog'); c.say(`${M.parse(k).join(' × ')} = ${t}. Le ganas por ${t - g}.`); $('.gol', c.stage).style.opacity = 0.35; AQ.audio.sfx('open'); U.fxAt(b, 26); ok(); } else { if (first) { first = false; c.note(id, false, 'recog'); } b.classList.add('off'); b.innerHTML += `<small style="font-size:16px">= ${P(k)}</small>`; AQ.audio.sfx('soft'); c.say(P(k) < g ? `${P(k)} se queda corto. Hace falta más de ${g}.` : P(k) === g ? 'Empate. Busca una un poco mayor.' : `${P(k)} gana, pero por mucho. Hay otra más ajustada.`); } }; }); await wait(700);
    });
  } });

  /* 12 · Encontrar la estatua que miente y corregirla. */
  def('intruso', { name: 'La estatua que miente', d: 'Descubre el resultado falso', world: 3, icon: 'bulb', n: 3, async play(c) {
    await each(c, async (id) => {
      const others = shuffle(M.core.filter((k) => k !== id && AQ.eng.fact(k))).concat(shuffle(M.starters)).filter((k, i, r) => k !== id && r.indexOf(k) === i).slice(0, 3), lie = M.distractors(id, 1)[0], all = shuffle([id, ...others]), ori = {}; all.forEach((k) => (ori[k] = c.orient(k)));
      c.html(`<div class="board"><p>Tres estatuas dicen la verdad. <b>Una miente.</b></p></div><div class="cards" style="grid-template-columns:1fr 1fr">${all.map((k) => `<button class="card" data-k="${k}" style="min-height:104px"><svg width="46" height="44" viewBox="0 0 46 44"><path d="M4 44c0-12 8-14 19-14s19 2 19 14z" fill="#8fa0c4"/><circle cx="23" cy="17" r="14" fill="#a9b8d8"/><path d="M23 3a14 14 0 0 1 4 27c6-8 5-20-4-27z" fill="#8797bd"/><circle cx="18" cy="17" r="2.300" fill="#24314d"/><circle cx="28" cy="17" r="2.300" fill="#24314d"/><path d="M19 23h8" stroke="#24314d" stroke-width="2.200" stroke-linecap="round"/></svg><span>${ori[k].join(' × ')} = ${k === id ? lie : P(k)}</span></button>`).join('')}</div>`);
      c.say('Una de estas estatuas miente. ¿Cuál?'); let first = true; c.expect([['c', `[data-k="${id}"]`]]);
      await new Promise((ok) => { $('.cards', c.stage).onclick = (e) => { const b = e.target.closest('[data-k]'); if (!b || b.classList.contains('ok')) return; const k = b.dataset.k; if (k === id) { AQ.audio.sfx('place'); b.classList.add('sel'); ok(); } else { first = false; b.classList.add('ok'); AQ.audio.sfx('soft'); c.say(`Esa dice la verdad: ${ori[k].join(' × ')} = ${P(k)}.`); } }; });
      if (c.dead) return; await wait(500); const [a, b] = ori[id], q = { id, a, b }, pr = c.ask(q); c.html(''); const show = AQ.sumPad(c, c.stage, q, `<p class="cap">Decía ${lie}. ¿Cuál es el resultado verdadero?</p>`); c.say(`${a} × ${b} no es ${lie}. ¿Cuánto es de verdad?`);
      await pr; if (c.dead) return; show();
    });
  } });

  /* 13 · Puente: colocar la piedra que falta. */
  def('puente', { name: 'El puente incompleto', d: 'Encuentra la piedra que falta', world: 3, icon: 'map', async play(c) {
    const ids = c.ids, ori = ids.map(c.orient);
    const br = (i) => `<div style="position:relative;width:min(100%,520px);height:92px"><div style="position:absolute;bottom:0;left:0;right:0;display:grid;grid-template-columns:repeat(${ids.length},1fr);gap:5px">${ids.map((_, j) => `<i style="height:26px;border-radius:9px 9px 5px 5px;background:${j < i ? '#cfd9f2' : '#ffffff30'};box-shadow:${j < i ? 'inset 0 -6px 0 #93a4cf' : 'inset 0 0 0 2px #ffffff80'}"></i>`).join('')}</div><div style="position:absolute;bottom:22px;width:66px;left:calc(${((i + (i ? 0 : 0.02)) / ids.length) * 100}% - ${i ? 58 : 4}px);transition:left .7s">${U.petSvg('happy')}</div></div>`;
    await each(c, async (id, i) => {
      const [a, b] = ori[i], N = a * b, left = Math.random() < 0.5, q = { id, a, b, exp: N, mode: 'factor' }, pr = c.ask(q), hole = '<span class="q slot">?</span>';
      const near = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((x) => x !== a)).sort((x, y) => Math.abs(x - a) - Math.abs(y - a)).slice(0, 5), pool = shuffle([a, ...near]);
      c.html(`${br(i)}<div class="bx" style="display:grid;gap:13px;width:min(100%,480px)"><div class="board"><div class="sum">${left ? hole + ` × ${b}` : `${b} × ` + hole} = ${N}</div></div><div class="cards" style="grid-template-columns:repeat(3,1fr);width:100%">${pool.map((x) => `<button class="card st" data-x="${x}">${x}</button>`).join('')}</div></div>`);
      c.say(`¿Qué piedra falta para llegar a ${N}? Arrástrala o tócala, y después el hueco.`);
      U.dragTap($('.bx', c.stage), '.st', '.slot', (it, s) => { if (!q.open) return; s.textContent = it.dataset.x; s.classList.add('fil'); c.submit(it.dataset.x * b); });
      c.expect([['c', `[data-x="${a}"]`], ['c', '.slot']]);
      await pr; if (c.dead) return; const s = $('.slot', c.stage); s.textContent = a; s.classList.add('fil'); AQ.audio.sfx('place'); U.fxAt(s); await wait(700); if (!c.dead) $('.stage>div', c.node).outerHTML = br(i + 1);
    });
  } });

  /* 14 · Repartir luciérnagas en tarros iguales y ver cómo se reorganizan. */
  def('grupos', { name: 'Tarros de luciérnagas', d: 'Reparte en grupos iguales', world: 0, icon: 'lab', visual: 1, small: 1, async play(c) {
    await each(c, async (id) => {
      const [a, b] = c.orient(id), N = a * b; let v = b === 1 ? 2 : 1, tries = 0;
      const jar = (n, on) => `<svg viewBox="0 0 70 86" style="width:${a > 6 ? 58 : 68}px"><rect x="18" y="2" width="34" height="9" rx="4" fill="#8a4f32"/><path d="M16 12h38c10 6 12 14 12 24v34q0 12-12 12H16Q4 82 4 70V36c0-10 2-18 12-24z" fill="#d9f3f7" opacity=".85" stroke="${on ? '#d9912a' : '#6f8fa0'}" stroke-width="3"/>${Array.from({ length: n }, (_, i) => `<circle cx="${16 + (i % 3) * 19}" cy="${71 - Math.floor(i / 3) * 14}" r="6.500" fill="#ffc24b" stroke="#d9912a" stroke-width="1.500"/>`).join('')}</svg>`;
      c.html(`<div class="board" style="width:min(100%,620px)"><p class="cap"><b>${N}</b> luciérnagas en <b>${a}</b> ${a === 1 ? 'tarro' : 'tarros iguales'}</p><div class="js row c" style="gap:5px;margin:8px 0"></div><div class="lf cap" style="min-height:44px"></div></div><div class="board"><p>En cada tarro: <b class="vv" style="font-size:26px"></b></p><input type="range" min="1" max="10" value="${v}" aria-label="Luciérnagas por tarro"></div><button class="btn cl">Cerrar los tarros</button>`);
      c.say(`Hay ${N} luciérnagas y ${a} ${a === 1 ? 'tarro' : 'tarros'}. Mueve el control hasta que no sobre ni falte ninguna.`);
      const upd = () => { let r = N; $('.js', c.stage).innerHTML = Array.from({ length: a }, () => { const k = Math.min(v, r); r -= k; return jar(k, k === v); }).join(''); $('.vv', c.stage).textContent = v; $('.lf', c.stage).innerHTML = r ? `Sobran ${r}: ` + '<svg width="13" height="13" style="vertical-align:-1px"><circle cx="6.500" cy="6.500" r="5" fill="#ffc24b" stroke="#d9912a"/></svg>'.repeat(Math.min(r, 40)) : v * a > N ? 'Los tarros no han quedado iguales' : 'Todas dentro y en grupos iguales'; }; upd();
      const rg = $('input', c.stage); rg.oninput = () => { v = +rg.value; AQ.audio.sfx('tap'); upd(); }; c.expect([['r', 'input', b], ['c', '.cl']]);
      await new Promise((ok) => { $('.cl', c.stage).onclick = () => { if (v === b) ok(); else { tries++; AQ.audio.sfx('soft'); c.say(v < b ? 'Aún quedan fuera. Pon más en cada tarro.' : 'No llegan para todos. Pon menos en cada tarro.'); } }; });
      c.note(id, tries < 2, 'visual'); AQ.audio.sfx('light'); c.mood('joy'); c.say(`${a} ${a === 1 ? 'tarro' : 'tarros'} de ${b} son ${N}. Eso es ${a} × ${b} = ${N}.`); U.fxAt($('.js', c.stage), 26); await wait(1700); c.mood();
    });
  } });

  /* 15 · Historia con decisiones: elegir el dibujo que la representa y resolver. */
  def('historia', { name: 'Historias de Numeria', d: 'Decide y resuelve el misterio', world: 3, icon: 'star', n: 2, async play(c) {
    const S = rand(AQ.STORIES), T = c.T, low = T.w[0][0].toLowerCase() + T.w[0].slice(1), x = { w: T.w[0], wl: low, wd: T.w[1] };
    const scene = (h) => `<div class="board"><div style="position:relative;height:clamp(134px,23vh,190px);border-radius:15px;overflow:hidden;margin-bottom:11px">${A.scene(rand([0, 1, 2, 3]))}<div style="position:absolute;left:8%;bottom:-6px;width:78px">${A.hero(AQ.state.profile.hero)}</div><div style="position:absolute;left:36%;bottom:-8px;width:84px">${U.petSvg('happy')}</div></div>${h}</div>`;
    c.pips(0, 4); c.html(scene(`<h3 style="font-size:28px;color:var(--ac2)">${S.t}</h3><p style="margin-top:6px">${S.a(x)}</p>`) + `<div class="cards" style="grid-template-columns:1fr 1fr">${S.ch.map((t, i) => `<button class="card" data-c="${i}" style="font-size:17px">${t}</button>`).join('')}</div>`); c.say(S.a(x)); c.expect([['c', '[data-c="0"]']]);
    const pick = await new Promise((ok) => { $('.cards', c.stage).onclick = (e) => { const b = e.target.closest('[data-c]'); if (b) ok(+b.dataset.c); }; }); if (c.dead) return; AQ.audio.sfx('tap');
    for (let i = 0; i < c.ids.length && !c.dead; i++) {
      const id = c.ids[i], [a, b] = c.orient(id), cada = T.g[2] === 'f' ? 'cada una' : 'cada uno', pb = a === 1 ? `Hay un solo ${T.g[1]} con ${b} ${T.t}.` : `Hay ${a} ${T.g[0]} con ${b} ${T.t} en ${cada}.`; c.pips(1 + i, 4);
      const txt = `${i ? 'Aún queda una última cuenta. ' : S.b[pick] + ' '}${pb}`;
      const opts = shuffle([['ok', U.arr(a, b, { sym: c.theme, max: 116 })], ['no', `<div class="row c nw" style="gap:9px">${U.arr(1, a, { max: a * 13 })}<b>+</b>${U.arr(1, b, { max: b * 13 })}</div>`]]);
      c.html(scene(`<p>${txt}</p>`) + `<p class="board" style="padding:7px">¿Qué dibujo lo cuenta bien?</p><div class="cards" style="grid-template-columns:1fr 1fr">${opts.map((o) => `<button class="card" data-o="${o[0]}">${o[1]}</button>`).join('')}</div>`); c.say(txt + ' ¿Qué dibujo lo cuenta bien?'); c.expect([['c', '[data-o="ok"]']]); let first = true;
      if (a > 1 && b > 1) { await new Promise((ok) => { $('.cards', c.stage).onclick = (e) => { const o = e.target.closest('[data-o]'); if (!o) return; if (o.dataset.o === 'ok') { AQ.audio.sfx('place'); ok(); } else { if (first) c.note(id, false, 'visual'); first = false; o.classList.add('off'); AQ.audio.sfx('soft'); c.say(`Ese dibujo junta ${a} y ${b}. Buscamos ${a} grupos con ${b} cada vez.`); } }; }); if (first) c.note(id, true, 'visual'); }
      if (c.dead) return; const q = { id, a, b, mode: 'apply' }, pr = c.ask(q); c.html(''); const show = AQ.sumPad(c, c.stage, q, `<p>${pb}</p>`); c.say(`${pb} ¿Cuántas cosas son en total?`); await pr; if (c.dead) return; show(); await wait(1500);
    }
    if (c.dead) return; c.pips(4, 4); c.html(scene(`<p>${S.z}</p>`) + '<button class="btn nx">Cerrar el libro</button>'); c.say(S.z); AQ.audio.sfx('open'); c.expect([['c', '.nx']]); await new Promise((ok) => ($('.nx', c.stage).onclick = ok));
  } });

  /** Elige las operaciones con ayuda del motor, respetando lo que cada juego puede mostrar. */
  AQ.gameIds = (k, o) => {
    o = o || {}; const g = G[k], fil = (id) => { const [a, b] = M.parse(id); return a >= (g.min || 1) && (!g.small || a * b <= 60) && (k !== 'historia' || id !== '2x2') && (!o.world || o.world(id)); };
    let ids = AQ.eng.pickGame(g.n + (g.distinct ? 6 : 0), { must: o.must, filter: fil });
    if (g.distinct) { const seen = new Set(); ids = ids.filter((id) => !seen.has(P(id)) && seen.add(P(id))); for (const id of shuffle(M.items.filter((x) => M.parse(x)[0] > 1 && AQ.mult.difficulty(x) < 40))) if (ids.length < g.n && !seen.has(P(id))) { seen.add(P(id)); ids.push(id); } }
    return ids.slice(0, g.n);
  };
})(window);
