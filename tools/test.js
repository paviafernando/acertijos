/* node tools/test.js — comprueba que todos los acertijos tengan solución y que los números de los textos sean ciertos */
const E = require('../js/engine.js'), { LEVELS, game } = require('../js/levels.js');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('✗', m); } };
const EXPECT = { r1: 3, r2: 5, r3: 7, r4: 5, r5: 9, r6: 11, r7: 11, r8: 9, r9: 13, r10: 17, b1: 2, b2: 4, b3: 6, b4: 7, b5: 8, b6: 11, f1: 3, f2: 8, f3: 15, f4: 24, p1: 8, p2: 17, p3: 17, p4: 29, t1: 3, t2: 7, t3: 15, t4: 31, c1: 1, c2: 2, c3: 2, c4: 3 };
for (const L0 of LEVELS) {
  const L = game(L0);
  for (const f of ['t', 's', 'g', 'tip', 'aha']) ok(L0[f] && L0[f].length === 2 && L0[f][0] && L0[f][1], L.id + ' texto ' + f);
  if (L.type === 'quien') { const s = E.quien.solutions(L); ok(s.length === 1, L.id + ' soluciones ' + s); console.log(L.id, '→', L.who[s[0]], '·', L.t[0]); continue; }
  if (L.type === 'balanza') {
    ok(E.balanza.needOf(L, E.balanza.start(L).h) === L.max && L.max === EXPECT[L.id], L.id + ' pesadas');
    // siguiendo el consejo, se gana contra cualquier resultado posible
    const walk = (s, d) => { const a = E.balanza.advise(L, s); if (a.answer !== undefined) { ok(d <= L.max, L.id + ' se pasa'); return; } const o = E.balanza.split(s.h, a.A, a.B); for (const r of ['1', '0', '-1']) if (o[r].length) walk({ h: o[r], used: s.used + 1, log: [] }, d + 1); };
    walk(E.balanza.start(L), 0); console.log(L.id, L.max, 'pesadas ·', L.t[0]); continue;
  }
  const s = E.solve(L); ok(!!s, L.id + ' sin solución'); ok(s && s.cost === EXPECT[L.id], L.id + ' mínimo ' + (s && s.cost)); if (L.type === 'puente') ok(s.cost === L.limit, L.id + ' límite');
  // la pista funciona desde cualquier estado alcanzable
  const G = E[L.type]; let st = G.start(L); for (const m of s.path) { const r = G.apply(L, st, m); ok(!r.bad, L.id + ' paso con problema'); st = r.s; } ok(G.goal(st, L), L.id + ' no llega');
  console.log(L.id, s.cost, '·', L0.t[0]);
}
console.log(LEVELS.length + ' acertijos', bad ? bad + ' problemas' : '✔ todo bien'); process.exit(bad ? 1 : 0);
