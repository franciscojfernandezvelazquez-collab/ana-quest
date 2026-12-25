/* ANA QUEST · Motor adaptativo (independiente de la asignatura)
 * Recibe un "dominio" (p. ej. multiplicaciones) y guarda un registro por elemento.
 * No toca la pantalla ni el almacenamiento: se puede probar en Node y reutilizar en otras materias.
 */
(function (root) {
  'use strict';
  const AQ = (root.AQ = root.AQ || {});
  const DAY = 864e5;
  const INTERVALS = [0, 1, 3, 7, 14, 30, 60]; // días, orientativos: se ajustan con "ease"
  const STRONG = { recall: 1, apply: 1, factor: 1 }; // producir la respuesta sin apoyo
  const LABEL = {
    unseen: 'Sin explorar', discovering: 'En descubrimiento', learning: 'En aprendizaje',
    consolidating: 'En consolidación', mastered: 'Dominada', review: 'Necesita repaso'
  };

  function dayStart(t) { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function dayNum(t) { const d = new Date(t); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY); }
  function addDays(t, n) { const d = new Date(dayStart(t)); d.setDate(d.getDate() + n); return d.getTime(); }
  const median = (a) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  function newFact() {
    return { n: 0, ok: 0, bad: 0, err: {}, ms: [], hints: 0, hinted: 0, comp: 0.3, last: 0, due: 0, step: -1, ease: 1, days: [], lapses: 0, slip: 0, top: 0, intro: 0 };
  }

  class Engine {
    constructor(domain, data, opts) {
      opts = opts || {};
      this.domain = domain;
      this.now = opts.now || (() => Date.now());
      this.rnd = opts.rnd || Math.random;
      this.data = Object.assign({ facts: {}, log: [], strat: {}, again: [] }, data || {});
    }
    fact(id) { return this.data.facts[id]; }
    ensure(id) { return this.data.facts[id] || (this.data.facts[id] = newFact()); }

    /** Marca un elemento como presentado (fase de descubrimiento). */
    introduce(id) { const f = this.ensure(id); if (!f.intro) { f.intro = this.now(); f.due = this.now(); } return f; }

    /** Resultado de la evaluación inicial: da ventaja, nunca "dominada". */
    seed(id, known, fluent) {
      const f = this.introduce(id);
      if (known && f.step < 1) { f.step = fluent ? 2 : 1; f.due = addDays(this.now(), fluent ? 3 : 1); }
    }

    /** ev: {ok, ms, hints, mode, ans, game}. ok = acertó al primer intento. */
    record(id, ev) {
      const t = this.now(), today = dayNum(t);
      const before = this.state(id);
      const f = this.introduce(id);
      const strong = !!STRONG[ev.mode], hints = ev.hints || 0;
      const indep = ev.ok && !hints && strong;
      const probe = strong && f.n > 0 && dayNum(f.last) < today; // ¿lo recuerda de otro día?
      f.n++;
      if (ev.ok) f.ok++;
      else { f.bad++; if (ev.ans != null && ev.ans !== '') f.err[ev.ans] = (f.err[ev.ans] || 0) + 1; }
      if (hints) { f.hints += hints; f.hinted++; }

      const target = ev.ok ? (hints ? 0.6 : 1) : 0.15;
      f.comp += (target - f.comp) * (ev.mode === 'visual' || ev.mode === 'apply' ? 0.3 : 0.12);

      if (indep) {
        if (ev.ms) {
          const base = this.medianMs();
          if (base) f.ease = clamp(f.ease * (ev.ms > base * 2 ? 0.93 : ev.ms < base * 0.8 ? 1.06 : 1), 0.5, 1.6);
          f.ms.push(Math.min(ev.ms, 12e4)); if (f.ms.length > 12) f.ms.shift();
        }
        if (f.step < 0) { f.step = 0; f.due = t + 6e5; }
        else if (t >= f.due || dayNum(t) >= dayNum(f.due) && f.step > 0) {
          f.step = Math.min(f.step + 1, INTERVALS.length - 1);
          f.due = addDays(t, Math.max(1, Math.round(INTERVALS[f.step] * f.ease)));
        }
        if (f.days[f.days.length - 1] !== today) f.days.push(today);
        if (f.days.length > 12) f.days.splice(1, 1);
        f.slip = 0;
        this.unqueue(id);
      } else if (!ev.ok && ev.mode !== 'visual') {
        if (f.step >= 1) f.lapses++;
        if (before === 'mastered' || before === 'consolidating' || before === 'review') f.slip = 1;
        f.step = f.step <= 1 ? Math.min(f.step, 0) : f.step - 2;
        f.ease = Math.max(0.5, f.ease * 0.85);
        f.days = f.days.filter((d) => d !== today).slice(-2);
        f.due = t;
        this.requeue(id);
      } else if (hints && strong) { // acertó con pista: aún no es recuerdo autónomo
        f.due = Math.min(f.due || Infinity, addDays(t, 1));
        this.requeue(id);
      } else if (!ev.ok) this.requeue(id);

      f.last = t;
      const st = this.state(id);
      f.top = Math.max(f.top, { discovering: 1, learning: 2, consolidating: 3, mastered: 4 }[st] || 0);
      this.data.log.push([t, id, ev.ok ? 1 : 0, Math.round(ev.ms || 0), hints, ev.mode, ev.ans == null ? '' : ev.ans, ev.game || '', probe ? 1 : 0]);
      if (this.data.log.length > 6000) this.data.log.splice(0, 1000);
      return { before, after: st, gained: st !== before && rank(st) > rank(before), recalled: indep && probe };
    }

    /* Un elemento fallado vuelve más tarde y en otro contexto, nunca inmediatamente. */
    requeue(id) { if (!this.data.again.includes(id)) this.data.again.push(id); if (this.data.again.length > 6) this.data.again.shift(); }
    unqueue(id) { const i = this.data.again.indexOf(id); if (i >= 0) this.data.again.splice(i, 1); }

    creditStrategy(key, ok) { const s = this.data.strat[key] || (this.data.strat[key] = { n: 0, ok: 0 }); s.n++; if (ok) s.ok++; }

    span(f) { return f.days.length ? f.days[f.days.length - 1] - f.days[0] : 0; }
    state(id) {
      const f = this.fact(id);
      if (!f || (!f.n && !f.intro)) return 'unseen';
      const n = f.days.length, t = this.now();
      if (f.top >= 3) {
        if (f.slip) return 'review';
        const gap = Math.max(2, INTERVALS[Math.max(0, f.step)] * 0.5);
        if (n >= 2 && t > f.due + gap * DAY) return 'review';
      }
      if (n >= 4 && this.span(f) >= 10) return 'mastered';
      if (n >= 2) return 'consolidating';
      if (n >= 1 || f.n >= 3) return 'learning';
      return 'discovering';
    }
    /** 0..1: estimación educativa de consolidación (no es un diagnóstico). */
    strength(id) {
      const f = this.fact(id); if (!f || !f.n) return 0;
      const base = clamp(f.days.length / 4, 0, 1) * 0.5 + clamp((f.step + 1) / 6, 0, 1) * 0.5;
      const iv = Math.max(1, INTERVALS[Math.max(0, f.step)] * f.ease), el = (this.now() - f.last) / DAY;
      return clamp(base * Math.pow(0.9, el / iv), 0, 1);
    }
    canRecall(id) { const f = this.fact(id); return !!f && f.days.length > 0 && !f.slip; }
    isDue(id) { const f = this.fact(id); return !!f && !!f.intro && (this.now() >= f.due || (f.step > 0 && dayNum(this.now()) >= dayNum(f.due))); }
    medianMs() { const a = []; for (const e of this.data.log.slice(-120)) if (e[2] && e[3] && !e[4] && STRONG[e[5]]) a.push(e[3]); return a.length >= 5 ? median(a) : 0; }
    recentAccuracy(n) { const a = this.data.log.filter((e) => STRONG[e[5]]).slice(-(n || 20)); return a.length >= 8 ? a.filter((e) => e[2] && !e[4]).length / a.length : null; }

    counts(ids) {
      const c = { unseen: 0, discovering: 0, learning: 0, consolidating: 0, mastered: 0, review: 0 };
      for (const id of ids || this.domain.core) c[this.state(id)]++;
      return c;
    }

    /** Cuántas novedades caben hoy (0, 1 o 2). */
    newQuota(max) {
      max = max == null ? 2 : max;
      const acc = this.recentAccuracy(20);
      let open = 0; // carga pendiente: lo que todavía no está firme
      for (const id of this.domain.core) {
        const s = this.state(id), f = this.fact(id);
        open += s === 'discovering' || s === 'learning' || s === 'review' ? 1 : s === 'consolidating' && f.step < 3 ? 0.5 : 0;
      }
      if ((acc != null && acc < 0.55) || open >= 10) return 0;
      if ((acc != null && acc < 0.75) || open >= 7) return Math.min(1, max);
      return max;
    }
    pickNew(k, filter) {
      if (k == null) k = this.newQuota();
      const ready = (id) => this.domain.anchors(id).every((a) => { const s = this.state(a); return s !== 'unseen' && s !== 'discovering'; });
      return this.domain.core.filter((id) => this.state(id) === 'unseen' && (!filter || filter(id)))
        .map((id) => [this.domain.difficulty(id) + (ready(id) ? 0 : 25), id])
        .sort((a, b) => a[0] - b[0]).slice(0, k).map((x) => x[1]);
    }
    priority(id) {
      const f = this.fact(id); if (!f || !f.intro) return -1;
      let p = 0;
      if (this.data.again.includes(id)) p += 4;
      if (this.isDue(id)) p += 3 + Math.min(2, (this.now() - f.due) / DAY / 7);
      p += (1 - this.strength(id)) * 1.5;
      if (this.state(id) === 'review') p += 1;
      return p;
    }
    pickReview(n, exclude) {
      const ex = new Set(exclude || []);
      const ids = this.domain.items.filter((id) => !ex.has(id) && this.fact(id) && (this.isDue(id) || this.data.again.includes(id)));
      ids.sort((a, b) => this.priority(b) - this.priority(a));
      return this.interleave(ids.slice(0, n));
    }
    /** Elementos para un minijuego: lo prioritario + algo que ya sale bien. */
    pickGame(n, o) {
      o = o || {};
      const allow = (id) => !o.filter || o.filter(id);
      const seen = this.domain.items.filter((id) => this.fact(id) && allow(id));
      seen.sort((a, b) => this.priority(b) - this.priority(a) || this.rnd() - 0.5);
      const easy = seen.filter((id) => this.canRecall(id)).reverse();
      const out = [];
      const add = (id) => { if (id && !out.includes(id) && out.length < n) out.push(id); };
      (o.must || []).filter(allow).forEach(add);
      if (easy.length && n >= 4) add(easy[Math.floor(this.rnd() * Math.min(4, easy.length))]); // una victoria asegurada
      seen.forEach(add);
      if (out.length < n) this.pickNew(n, allow).slice(0, 2).forEach(add);
      if (out.length < n) this.domain.starters.filter(allow).forEach(add);
      if (out.length < n) this.domain.items.filter(allow).sort((a, b) => this.domain.difficulty(a) - this.domain.difficulty(b)).forEach(add);
      return this.interleave(out);
    }
    /** Práctica intercalada: evita encadenar elementos de la misma familia. */
    interleave(ids) {
      const pool = [...ids], out = [];
      while (pool.length) {
        const prev = out[out.length - 1];
        let i = prev ? pool.findIndex((x) => !this.domain.sameFamily(x, prev)) : 0;
        if (i < 0) i = 0;
        out.push(pool.splice(i, 1)[0]);
      }
      return out;
    }
    /** Sesión de unos diez minutos: recordar · descubrir · jugar · cerrar. */
    planSession(o) {
      o = o || {};
      const per = (this.medianMs() || 9000) + 7000;
      const nRecall = clamp(Math.round(12e4 / per), 3, 6);
      const recall = this.pickReview(nRecall);
      const fresh = this.pickNew(this.newQuota(o.maxNew));
      return { recall, fresh, games: 2 };
    }
  }
  function rank(s) { return { unseen: 0, discovering: 1, review: 1.5, learning: 2, consolidating: 3, mastered: 4 }[s]; }

  AQ.Engine = Engine;
  AQ.time = { DAY, dayStart, dayNum, addDays };
  AQ.stateLabel = LABEL;
  AQ.INTERVALS = INTERVALS;
  AQ.util = { median, clamp };
  if (typeof module !== 'undefined') module.exports = AQ;
})(typeof window !== 'undefined' ? window : globalThis);
