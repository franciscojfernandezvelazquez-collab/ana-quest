/* ANA QUEST · Piezas de interfaz compartidas: teclado, matrices, partículas, avisos, arrastre. */
(function (root) {
  'use strict';
  const AQ = root.AQ, A = AQ.art;
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const wait = (ms) => new Promise((r) => setTimeout(r, AQ.fast ? Math.min(ms, 20) : calm() ? Math.min(ms, 350) : ms));
  const calm = () => (AQ.state && AQ.state.set.motion) || (root.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);
  const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rand = (a) => a[Math.floor(Math.random() * a.length)];
  const app = () => $('#app');

  /* Matriz de objetos: a filas × b columnas. split = filas de la primera parte. */
  function arr(a, b, o) {
    o = o || {}; const c = 30, gap = o.split ? 14 : 0, W = b * c, H = a * c + gap; let s = '';
    for (let i = 0; i < a; i++) {
      const y = i * c + (o.split && i >= o.split ? gap : 0), col = o.split ? (i < o.split ? '#0b7c96' : '#e0552f') : null; let r = '';
      for (let j = 0; j < b; j++) r += o.ghost && i >= o.ghost ? `<circle cx="${j * c + 15}" cy="${y + 15}" r="11" fill="none" stroke="#9fb4b8" stroke-width="2" stroke-dasharray="4 4"/>` : o.blocks ? `<rect x="${j * c + 2}" y="${y + 2}" width="26" height="26" rx="5" fill="${col || '#0b7c96'}"/><rect x="${j * c + 5}" y="${y + 5}" width="20" height="6" rx="3" fill="#fff" opacity=".3"/>` : o.sym && !col ? A.sym(o.sym, j * c + 2, y + 2, 26) : `<circle cx="${j * c + 15}" cy="${y + 15}" r="11.500" fill="${col || '#0b7c96'}"/>`;
      s += `<g class="rw" data-r="${i + 1}"><rect x="-4" y="${y}" width="${W + 8}" height="${c}" fill="transparent"/>${r}</g>`;
    }
    const mw = o.max || 330;
    return `<svg class="arr ${o.cls || ''}" viewBox="-6 -4 ${W + 12} ${H + 8}" style="width:${Math.min(mw, (W + 12) * (o.k || 1))}px;aspect-ratio:${W + 12}/${H + 8}" role="img" aria-label="${a} filas de ${b}">${s}</svg>`;
  }

  /* Teclado numérico grande, sin tiempo. También admite el teclado físico. */
  function pad(o) {
    const n = el(`<div class="pad" role="group" aria-label="Teclado de números">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d) => `<button data-d="${d}">${d}</button>`).join('')}<button class="del" aria-label="Borrar">${A.icon('del', 28)}</button><button class="go">Listo</button></div>`);
    let v = ''; const show = () => { const t = o.target(); if (t) { t.textContent = v || '?'; t.classList.toggle('fil', !!v); } $('.go', n).disabled = !v; };
    const press = (d) => { if (o.locked && o.locked()) return; if (v.length < 3) v = v === '0' ? String(d) : v + d; AQ.audio.sfx('tap'); show(); };
    const del = () => { v = v.slice(0, -1); show(); }, go = () => { if (v && !(o.locked && o.locked())) o.go(Number(v)); };
    n.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.d) press(b.dataset.d); else if (b.classList.contains('del')) del(); else go(); });
    const key = (e) => { if (!n.isConnected) return removeEventListener('keydown', key); const s = $$('.sheet').pop(); if (s && !s.contains(n)) return; if (/^\d$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') del(); else if (e.key === 'Enter' && !(e.target.closest && e.target.closest('button,a,input') && !n.contains(e.target))) { e.preventDefault(); go(); } };
    addEventListener('keydown', key);
    n.clear = () => { v = ''; show(); }; n.set = (x) => { v = String(x); show(); }; setTimeout(show); return n;
  }

  /* Arrastrar o tocar: ambas formas valen siempre. onDrop(item, hueco) */
  function dragTap(box, itemSel, slotSel, onDrop) {
    let sel = null, d = null;
    const pickSel = (x) => { if (sel) sel.classList.remove('sel'); sel = x; if (x) x.classList.add('sel'); };
    box.addEventListener('pointerdown', (e) => { const it = e.target.closest(itemSel); if (!it || it.classList.contains('off')) return; d = { it, x: e.clientX, y: e.clientY, on: false, id: e.pointerId }; try { it.setPointerCapture(e.pointerId); } catch (x) {} });
    box.addEventListener('pointermove', (e) => { if (!d || d.id !== e.pointerId) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (!d.on && Math.hypot(dx, dy) > 8) { d.on = true; d.it.style.zIndex = 9; d.it.style.position = 'relative'; } if (d.on) d.it.style.transform = `translate(${dx}px,${dy}px) scale(1.06)`; });
    const end = (e) => { if (!d || d.id !== e.pointerId) return; const c = d; d = null; if (!c.on) return; c.it.style.pointerEvents = 'none'; const t = document.elementFromPoint(e.clientX, e.clientY); c.it.style.pointerEvents = c.it.style.transform = c.it.style.zIndex = ''; c.moved = true; box._drag = Date.now(); const s = t && t.closest(slotSel); if (s && box.contains(s)) { pickSel(null); onDrop(c.it, s); } };
    box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end);
    box.addEventListener('click', (e) => { if (Date.now() - (box._drag || 0) < 80) return; const it = e.target.closest(itemSel); if (it && !it.classList.contains('off')) { AQ.audio.sfx('tap'); return pickSel(sel === it ? null : it); } const s = e.target.closest(slotSel); if (s && sel) { const i = sel; pickSel(null); onDrop(i, s); } });
  }

  /* Partículas moderadas en un único lienzo. */
  let parts = [], raf = 0;
  function fx(x, y, n, cols) {
    if (calm() || AQ.fast) return; const c = $('#fx'), r = c.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1);
    if (c.width !== Math.round(r.width * k)) { c.width = Math.round(r.width * k); c.height = Math.round(r.height * k); }
    cols = cols || ['#ffc24b', '#fff3c9', '#ff6b57', '#57d6d0'];
    for (let i = 0; i < Math.min(n, 40); i++) { const a = Math.random() * 6.28, v = 1.5 + Math.random() * 4.5; parts.push({ x: x - r.left, y: y - r.top, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2.5, l: 1, s: 3 + Math.random() * 5, c: rand(cols), r: a }); }
    parts = parts.slice(-90); if (!raf) raf = requestAnimationFrame(tick);
  }
  function tick() {
    const c = $('#fx'), g = c.getContext('2d'), k = Math.min(2, devicePixelRatio || 1); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, c.width, c.height);
    parts = parts.filter((p) => (p.l -= 0.018) > 0);
    for (const p of parts) { p.x += p.vx; p.y += p.vy; p.vy += 0.13; p.vx *= 0.985; p.r += 0.08; g.globalAlpha = Math.min(1, p.l * 1.6); g.fillStyle = p.c; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.beginPath(); g.moveTo(0, -p.s); g.lineTo(p.s * 0.6, 0); g.lineTo(0, p.s); g.lineTo(-p.s * 0.6, 0); g.fill(); g.restore(); }
    g.globalAlpha = 1; raf = parts.length ? requestAnimationFrame(tick) : 0;
  }
  const fxAt = (e, n) => { if (!e) return; const r = e.getBoundingClientRect(); fx(r.left + r.width / 2, r.top + r.height / 2, n || 18); };

  const toasts = []; let tOn = false;
  function toast(html, ms) { toasts.push([html, ms || 2600]); if (!tOn) nextToast(); }
  async function nextToast() { tOn = true; while (toasts.length) { const [h, ms] = toasts.shift(), t = el(`<div class="toast" role="status">${h}</div>`); app().append(t); await wait(ms); t.remove(); } tOn = false; }

  function sheet(html, o) {
    o = o || {}; const s = el(`<div class="sheet ${o.cls || ''}" role="dialog" aria-modal="true"><div class="paper">${o.noclose ? '' : `<button class="round x" aria-label="Cerrar">${A.icon('close')}</button>`}${html}</div></div>`), prev = document.activeElement;
    s.close = (v) => { if (!s.isConnected) return; s.remove(); if (o.onClose) o.onClose(v); try { prev && prev.isConnected && prev.focus({ preventScroll: true }); } catch (e) {} };
    s.addEventListener('click', (e) => { if (!o.noclose && (e.target === s || e.target.closest('.x'))) s.close(); });
    s.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !o.noclose) s.close(); if (e.key === 'Tab') { const f = $$('button:not(:disabled),input,select,textarea,a[href]', s); if (!f.length) return; if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } } });
    app().append(s); const f = $('.paper', s); f.tabIndex = -1; f.style.outline = 'none'; f.focus({ preventScroll: true }); return s;
  }
  const petSvg = (mood, extra) => { const p = AQ.state.profile.pet; return A.pet(Object.assign({ sp: p.sp, hue: p.hue, pattern: p.pattern, ears: p.ears, acc: p.worn, stage: AQ.petStage(), mood }, extra)); };
  const petName = () => AQ.state.profile.pet.name || A.PET[AQ.state.profile.pet.sp].name;
  const stepper = (id, v, label) => `<span class="stepper" data-id="${id}"><button class="round" data-s="-1" aria-label="Menos ${label || ''}">${A.icon('minus')}</button><b>${v}</b><button class="round" data-s="1" aria-label="Más ${label || ''}">${A.icon('plus')}</button></span>`;

  /* Fuera del mapa no queda nada animándose ni recibiendo foco por detrás. */
  AQ.clearMap = (w) => { $$('.map,.hud,.dock,.back').forEach((x) => x.remove()); if (w != null) app().append(el(`<div class="back" style="position:absolute;inset:0">${A.scene(w)}</div>`)); };
  AQ.ui = { $, $$, esc, el, wait, calm, shuffle, rand, arr, pad, dragTap, fx, fxAt, toast, sheet, petSvg, petName, stepper };
})(window);
