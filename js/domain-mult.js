/* ANA QUEST · Dominio "multiplicaciones": qué se aprende, cómo se relaciona y qué estrategias hay. */
(function (root) {
  'use strict';
  const AQ = (root.AQ = root.AQ || {});
  const id = (a, b) => (a <= b ? a + 'x' + b : b + 'x' + a); // 7×3 y 3×7 son la misma pieza
  const parse = (k) => k.split('x').map(Number);
  const items = [], core = [];
  for (let a = 1; a <= 10; a++) for (let b = a; b <= 10; b++) { items.push(id(a, b)); if (a >= 2 && b <= 9) core.push(id(a, b)); }
  const RANK = { 1: 0, 10: 1, 2: 2, 5: 3, 3: 4.5, 4: 4, 9: 5, 6: 6, 7: 7, 8: 7.5 };
  const difficulty = (k) => { const [a, b] = parse(k); return Math.min(RANK[a], RANK[b]) * 10 + Math.max(RANK[a], RANK[b]) + (a === b ? -2 : 0); };

  /* Cada estrategia parte el producto en trozos conocidos.
     parts: [filas, columnas]; op: '+', '-' o 'x2'. "f" es el factor que se parte. */
  const S = {
    1: (n) => ({ key: 'uno', name: 'Un solo grupo', parts: [[1, n]], op: '+', say: `Un solo grupo de ${n} es ${n}.` }),
    2: (n) => ({ key: 'doble', name: 'El doble', parts: [[1, n], [1, n]], op: '+', say: `Dos veces ${n} es ${n} más ${n}.` }),
    3: (n) => ({ key: 'doble_mas', name: 'Doble y uno más', parts: [[2, n], [1, n]], op: '+', say: `Haz el doble de ${n} y añade otro grupo de ${n}.` }),
    4: (n) => ({ key: 'doble_doble', name: 'Doble del doble', parts: [[2, n], [2, n]], op: 'x2', say: `Cuatro grupos son dos veces dos grupos. Haz el doble, y otra vez el doble.` }),
    5: (n) => ({ key: 'mitad10', name: 'La mitad de diez', parts: [[10, n], [-5, n]], op: '/2', say: `Diez veces ${n} es ${10 * n}. Cinco veces es justo la mitad.` }),
    6: (n) => ({ key: 'cinco_mas', name: 'Cinco y uno más', parts: [[5, n], [1, n]], op: '+', say: `Cinco grupos de ${n} y un grupo más.` }),
    7: (n) => ({ key: 'cinco_dos', name: 'Cinco y dos', parts: [[5, n], [2, n]], op: '+', say: `Cinco grupos de ${n} y dos grupos más.` }),
    8: (n) => ({ key: 'doble_4', name: 'El doble de cuatro', parts: [[4, n], [4, n]], op: 'x2', say: `Ocho grupos son el doble de cuatro grupos.` }),
    9: (n) => ({ key: 'diez_menos', name: 'Diez menos uno', parts: [[10, n], [-1, n]], op: '-', say: `Diez grupos de ${n} y quitas uno.` }),
    10: (n) => ({ key: 'diez', name: 'Dieces', parts: [[10, n]], op: '+', say: `Diez grupos de ${n}: son ${n} dieces.` })
  };
  const ORDER = [1, 10, 2, 5, 9, 3, 4, 6, 7, 8];
  function strategies(k) {
    const [a, b] = parse(k), out = [];
    for (const f of ORDER) {
      if (f !== a && f !== b) continue;
      const n = f === a ? b : a, s = S[f](n);
      s.f = f; s.n = n; s.total = f * n;
      s.formula = s.op === '-' ? `10 × ${n} − ${n}` : s.op === '/2' ? `10 × ${n} : 2` : s.op === 'x2' ? `2 × (${s.parts[0][0]} × ${n})` :
        s.parts.map((p) => (p[0] === 1 ? n : `${p[0]} × ${n}`)).join(' + ');
      s.solve = s.op === '-' ? `${10 * n} − ${n}` : s.op === '/2' ? `la mitad de ${10 * n}` : s.op === 'x2' ? `el doble de ${s.parts[0][0] * n}` :
        s.parts.map((p) => p[0] * n).join(' + ');
      out.push(s);
      if (a === b) break;
    }
    return out;
  }
  const STRAT_NAME = {}; for (const f in S) { const s = S[f](2); STRAT_NAME[s.key] = s.name; }
  STRAT_NAME.visual = 'Agrupaciones visuales';

  const anchors = (k) => { const s = strategies(k)[0]; if (s.f === 1 || s.f === 2 || s.f === 10) return []; return s.parts.map((p) => Math.abs(p[0])).filter((r) => r !== 1 && r !== 10 && s.op !== '/2').map((r) => id(r, s.n)).filter((x, i, arr) => arr.indexOf(x) === i && core.includes(x)); };

  /** Respuestas alternativas verosímiles: grupos de más o de menos, cifras invertidas. */
  function distractors(k, n, rnd) {
    rnd = rnd || Math.random;
    const [a, b] = parse(k), p = a * b;
    const c = [(a + 1) * b, (a - 1) * b, a * (b + 1), a * (b - 1), p + 10, p - 10, p + 2, p - 2, p + 1];
    if (p > 9) c.push(Number(String(p).split('').reverse().join('')));
    const u = [...new Set(c)].filter((x) => x > 0 && x !== p && x <= 100);
    const near = u.slice(0, 5).sort(() => rnd() - 0.5), rest = u.slice(5).sort(() => rnd() - 0.5);
    return near.concat(rest).slice(0, n);
  }
  /** Qué tipo de despiste explica una respuesta. */
  function errorType(k, ans) {
    const [a, b] = parse(k), p = a * b; ans = Number(ans);
    if (!isFinite(ans) || ans === p) return null;
    if (ans === a + b) return 'suma';
    if (p > 9 && ans === Number(String(p).split('').reverse().join(''))) return 'inversion';
    if ([(a + 1) * b, (a - 1) * b, a * (b + 1), a * (b - 1)].includes(ans)) return 'vecina';
    if (Math.abs(ans - p) <= 3 || Math.abs(ans - p) === 10) return 'calculo';
    return 'otra';
  }
  const world = (k) => { const [a, b] = parse(k), h = (x) => a === x || b === x; return h(1) || h(2) || h(10) ? 0 : h(9) ? 3 : h(3) || h(4) || h(5) ? 1 : 2; };

  AQ.mult = {
    id: 'multiplicaciones', name: 'Multiplicaciones', key: id, parse, items, core, difficulty, strategies, anchors, distractors, errorType, world,
    stratName: STRAT_NAME,
    answer: (k) => { const [a, b] = parse(k); return a * b; },
    sameFamily: (x, y) => { const [a, b] = parse(x), [c, d] = parse(y); return x === y || (a === c && a !== 1) || (b === d); },
    starters: ['2x3', '2x5', '2x4', '3x10', '2x2', '5x10', '2x6']
  };
  if (typeof module !== 'undefined') module.exports = AQ;
})(typeof window !== 'undefined' ? window : globalThis);
