/* Acertijos — reglas y solucionador. Sin nada de pantalla: anda igual en el navegador y en node (tools/test.js).
   Cada tipo de acertijo define: start, moves(s), apply(s, m) -> {s, bad?}, goal(s), key(s), cost(s, m). */
(function (root) {
'use strict';
var E = {};
function clone(o) { return JSON.parse(JSON.stringify(o)); }

/* ---------- 🛶 río: cruzar con una balsa ---------- */
E.rio = {
  start: function (L) { return { side: L.items.map(function () { return 0; }), boat: 0 }; },
  key: function (s) { return s.side.join('') + '|' + s.boat; },
  goal: function (s) { return s.side.every(function (x) { return x === 1; }); },
  weight: function (L, m) { return m.reduce(function (a, i) { return a + (L.items[i].w || 1); }, 0); },
  canRow: function (L, m) { return m.some(function (i) { return L.items[i].row; }); },
  moves: function (L, s) {
    var here = [], out = [];
    s.side.forEach(function (x, i) { if (x === s.boat) here.push(i); });
    var n = here.length;
    for (var b = 1; b < (1 << n); b++) {
      var m = []; for (var k = 0; k < n; k++) if (b & (1 << k)) m.push(here[k]);
      if (this.weight(L, m) <= L.cap && this.canRow(L, m)) out.push(m);
    }
    return out;
  },
  // ¿hay problema en este grupo? Devuelve { a, b, why } con índices de los que se pelean
  trouble: function (L, idx) {
    var it = L.items, has = function (k) { return idx.filter(function (i) { return it[i].k === k; }); }, r = L.rules || [];
    for (var q = 0; q < r.length; q++) {
      var R = r[q];
      if (R.t === 'par') {
        var A = has(R.a), B = has(R.b), g = (R.guard || []).some(function (k) { return has(k).length > 0; });
        if (A.length && B.length && !g) return { a: A[0], b: B[0], why: q };
      } else if (R.t === 'mayoria') {
        var X = has(R.a), Y = has(R.b);
        if (Y.length && X.length > Y.length) return { a: X[0], b: Y[0], why: q };
      } else if (R.t === 'mamas') {
        for (var i = 0; i < idx.length; i++) {
          var c = it[idx[i]]; if (!c.cria) continue;
          var own = idx.some(function (j) { return it[j].k === c.fam && !it[j].cria; });
          if (own) continue;
          for (var j = 0; j < idx.length; j++) { var o = it[idx[j]]; if (!o.cria && o.fam && o.fam !== c.fam) return { a: idx[j], b: idx[i], why: q }; }
        }
      }
    }
    return null;
  },
  apply: function (L, s, m) {
    var t = clone(s), from = s.boat, to = 1 - from, self = this;
    m.forEach(function (i) { t.side[i] = to; }); t.boat = to;
    var g = function (v) { var o = []; t.side.forEach(function (x, i) { if (x === v) o.push(i); }); return o; };
    var bad = self.trouble(L, g(from)), where = 'left';
    if (!bad && m.length > 1) { bad = self.trouble(L, m); where = 'boat'; }
    if (!bad) { bad = self.trouble(L, g(to)); where = 'arrive'; }
    if (bad) bad.where = where;
    return { s: t, bad: bad };
  },
  cost: function () { return 1; }
};

/* ---------- 🌉 puente de noche ---------- */
E.puente = {
  start: function (L) { return { side: L.t.map(function () { return 0; }), lamp: 0, time: 0 }; },
  key: function (s) { return s.side.join('') + '|' + s.lamp; },
  goal: function (s) { return s.side.every(function (x) { return x === 1; }); },
  moves: function (L, s) {
    var h = [], out = []; s.side.forEach(function (x, i) { if (x === s.lamp) h.push(i); });
    for (var i = 0; i < h.length; i++) { out.push([h[i]]); for (var j = i + 1; j < h.length; j++) { out.push([h[i], h[j]]); if (L.cap === 3) for (var k = j + 1; k < h.length; k++) out.push([h[i], h[j], h[k]]); } }
    return out;
  },
  cost: function (L, s, m) { return Math.max.apply(null, m.map(function (i) { return L.t[i]; })); },
  apply: function (L, s, m) {
    var t = clone(s), to = 1 - s.lamp; m.forEach(function (i) { t.side[i] = to; }); t.lamp = to; t.time += this.cost(L, s, m);
    return { s: t, bad: t.time > L.limit ? { why: 'time' } : null };
  }
};

/* ---------- 🪣 baldes ---------- */
E.baldes = {
  start: function (L) { return { v: L.init ? L.init.slice() : L.caps.map(function () { return 0; }) }; },
  key: function (s) { return s.v.join(','); },
  goal: function (s, L) { return L.want ? s.v.join() === L.want.join() : s.v.indexOf(L.goal) >= 0; },
  moves: function (L, s) {
    var out = [], n = L.caps.length;
    for (var i = 0; i < n; i++) {
      if (L.tap && s.v[i] < L.caps[i]) out.push(['llenar', i]);
      if (L.tap && s.v[i] > 0) out.push(['vaciar', i]);
      for (var j = 0; j < n; j++) if (i !== j && s.v[i] > 0 && s.v[j] < L.caps[j]) out.push(['pasar', i, j]);
    }
    return out;
  },
  cost: function () { return 1; },
  apply: function (L, s, m) {
    var t = clone(s);
    if (m[0] === 'llenar') t.v[m[1]] = L.caps[m[1]];
    else if (m[0] === 'vaciar') t.v[m[1]] = 0;
    else { var q = Math.min(s.v[m[1]], L.caps[m[2]] - s.v[m[2]]); t.v[m[1]] -= q; t.v[m[2]] += q; }
    return { s: t, bad: null };
  }
};

/* ---------- 🐸 ranas: 1 = verdes (van a la derecha), 2 = naranjas (a la izquierda), 0 = hoja libre ---------- */
E.ranas = {
  start: function (L) { var r = []; for (var i = 0; i < L.n; i++) r.push(1); r.push(0); for (i = 0; i < (L.m || L.n); i++) r.push(2); return { r: r }; },
  key: function (s) { return s.r.join(''); },
  goal: function (s, L) { var a = E.ranas.start(L).r.slice().reverse(); return s.r.join('') === a.join(''); },
  target: function (s, i) {
    var v = s.r[i], d = v === 1 ? 1 : v === 2 ? -1 : 0; if (!d) return -1;
    if (s.r[i + d] === 0) return i + d;
    if (s.r[i + d] !== undefined && s.r[i + 2 * d] === 0) return i + 2 * d;
    return -1;
  },
  moves: function (L, s) { var out = []; for (var i = 0; i < s.r.length; i++) if (this.target(s, i) >= 0) out.push([i]); return out; },
  cost: function () { return 1; },
  apply: function (L, s, m) { var t = clone(s), j = this.target(s, m[0]); t.r[j] = t.r[m[0]]; t.r[m[0]] = 0; var stuck = !this.goal(t, L) && !this.moves(L, t).length; return { s: t, bad: stuck ? { why: 'stuck' } : null, stay: true }; }
};

/* ---------- 🗼 torre de Hanói ---------- */
E.torre = {
  start: function (L) { var a = []; for (var i = L.n; i >= 1; i--) a.push(i); return { p: [a, [], []] }; },
  key: function (s) { return s.p.map(function (x) { return x.join('.'); }).join('|'); },
  goal: function (s, L) { return s.p[2].length === L.n; },
  moves: function (L, s) { var out = []; for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) { if (i === j || !s.p[i].length) continue; var d = s.p[i][s.p[i].length - 1], e = s.p[j][s.p[j].length - 1]; if (!e || e > d) out.push([i, j]); } return out; },
  cost: function () { return 1; },
  apply: function (L, s, m) { var t = clone(s); t.p[m[1]].push(t.p[m[0]].pop()); return { s: t, bad: null }; }
};

/* ---------- búsqueda (Dijkstra; con costo 1 es BFS). Devuelve { path, cost } o null ---------- */
E.solve = function (L, from) {
  var G = E[L.type], s0 = from || G.start(L), best = {}, prev = {}, q = [[0, s0, 0]], k0 = G.key(s0); best[k0] = 0;
  while (q.length) {
    var bi = 0; for (var i = 1; i < q.length; i++) if (q[i][0] < q[bi][0] || (q[i][0] === q[bi][0] && q[i][2] < q[bi][2])) bi = i;
    var cur = q.splice(bi, 1)[0], c = cur[0], s = cur[1], k = G.key(s);
    if (c > best[k]) continue;
    if (G.goal(s, L)) { var p = []; while (k !== k0) { p.unshift(prev[k].m); k = prev[k].k; } return { path: p, cost: c }; }
    var ms = G.moves(L, s);
    for (i = 0; i < ms.length; i++) {
      var r = G.apply(L, s, ms[i]); if (r.bad && r.bad.why !== 'time') continue;
      var nk = G.key(r.s), nc = c + G.cost(L, s, ms[i]);
      if (best[nk] === undefined || nc < best[nk]) { best[nk] = nc; prev[nk] = { k: k, m: ms[i] }; q.push([nc, r.s, cur[2] + 1]); }
    }
  }
  return null;
};

/* ---------- ⚖️ balanza: una moneda distinta. El juego es "tramposo": siempre elige el resultado que más te complica,
   así no se gana de casualidad. Hipótesis: [moneda, +1 pesada | -1 liviana] ---------- */
E.balanza = {
  start: function (L) { var h = []; for (var i = 0; i < L.n; i++) { if (L.mode !== 'light') h.push([i, 1]); if (L.mode !== 'heavy') h.push([i, -1]); } return { h: h, used: 0, log: [] }; },
  result: function (hy, A, B) { var a = A.indexOf(hy[0]) >= 0 ? hy[1] : 0, b = B.indexOf(hy[0]) >= 0 ? hy[1] : 0; return a === b ? 0 : a > b ? 1 : -1; }, // 1 = baja la izquierda
  split: function (h, A, B) { var o = { '1': [], '0': [], '-1': [] }; h.forEach(function (x) { o[E.balanza.result(x, A, B)].push(x); }); return o; },
  classes: function (L, h) {
    var c = []; for (var i = 0; i < L.n; i++) c.push(0);
    h.forEach(function (x) { c[x[0]] |= x[1] === 1 ? 1 : 2; });
    var g = { u: [], p: [], l: [], g: [] }; c.forEach(function (v, i) { (v === 3 ? g.u : v === 1 ? g.p : v === 2 ? g.l : g.g).push(i); }); return g;
  },
  // mínimas pesadas que hacen falta (peor caso) para saber cuál es
  _m: {},
  need: function (u, p, l, g) {
    if (u === 0 && p + l <= 1) return 0;
    if (u === 1 && p + l === 0) return 0; // sabemos cuál es (aunque no si pesa más o menos)
    var k = [u, p, l, Math.min(g, 12)].join(), M = E.balanza._m; if (M[k] !== undefined) return M[k];
    for (var w = 1; w <= 5; w++) if (E.balanza.plan(u, p, l, g, w)) return (M[k] = w);
    return (M[k] = 9);
  },
  _p: {},
  can: function (u, p, l, g, w) {
    if ((u === 0 && p + l <= 1) || (u === 1 && p + l === 0)) return true;
    if (w <= 0) return false;
    if (2 * u + p + l > 2 * Math.pow(3, w)) return false;
    return !!E.balanza.plan(u, p, l, g, w);
  },
  // busca una pesada que garantice resolver en w. Devuelve {L:[u,p,l,g], R:[...]}
  plan: function (u, p, l, g, w) {
    var k = [u, p, l, Math.min(g, 12), w].join(), P = E.balanza._p; if (P[k] !== undefined) return P[k];
    var can = E.balanza.can, res = null, tot = u + p + l + g;
    var order = []; for (var sz = Math.floor(tot / 2); sz >= 1; sz--) order.push(sz);
    order.sort(function (a, b) { return Math.abs(a - (u + p + l) / 3) - Math.abs(b - (u + p + l) / 3); });
    outer: for (var oi = 0; oi < order.length; oi++) {
      var n = order[oi];
      for (var u1 = Math.min(u, n); u1 >= 0; u1--) for (var p1 = Math.min(p, n - u1); p1 >= 0; p1--) for (var l1 = Math.min(l, n - u1 - p1); l1 >= 0; l1--) {
        var g1 = n - u1 - p1 - l1; if (g1 > g) continue;
        for (var u2 = Math.min(u - u1, n); u2 >= 0; u2--) for (var p2 = Math.min(p - p1, n - u2); p2 >= 0; p2--) for (var l2 = Math.min(l - l1, n - u2 - p2); l2 >= 0; l2--) {
          var g2 = n - u2 - p2 - l2; if (g1 + g2 > g || (g1 && g2)) continue;
          // baja la izquierda: pesadas de la izq. o livianas de la der.
          var a = [0, u1 + p1, u2 + l2], b = [0, u2 + p2, u1 + l1], c = [u - u1 - u2, p - p1 - p2, l - l1 - l2];
          if (can(a[0], a[1], a[2], tot - a[1] - a[2], w - 1) && can(b[0], b[1], b[2], tot - b[1] - b[2], w - 1) && can(c[0], c[1], c[2], tot - c[0] - c[1] - c[2], w - 1)) { res = { L: [u1, p1, l1, g1], R: [u2, p2, l2, g2] }; break outer; }
        }
      }
    }
    return (P[k] = res);
  },
  needOf: function (L, h) { var c = this.classes(L, h); return this.need(c.u.length, c.p.length, c.l.length, c.g.length); },
  known: function (h) { return h.every(function (x) { return x[0] === h[0][0]; }) ? h[0][0] : -1; },
  // pesa A contra B y elige el resultado más difícil para el jugador (si hay empate, al azar)
  weigh: function (L, s, A, B) {
    var o = this.split(s.h, A, B), best = null, self = this;
    ['0', '1', '-1'].forEach(function (r) { if (!o[r].length) return; var sc = self.needOf(L, o[r]) * 1000 + o[r].length + Math.random() * .9; if (!best || sc > best.sc) best = { sc: sc, r: +r, h: o[r] }; });
    return { r: best.r, s: { h: best.h, used: s.used + 1, log: s.log.concat([{ A: A, B: B, r: best.r }]) } };
  },
  // próxima pesada recomendada desde este estado, o { answer: i }
  advise: function (L, s) {
    var k = this.known(s.h); if (k >= 0) return { answer: k };
    var c = this.classes(L, s.h), left = L.max - s.used, pl = null;
    for (var w = 1; w <= Math.max(left, 1) && !pl; w++) pl = this.plan(c.u.length, c.p.length, c.l.length, c.g.length, w);
    if (!pl) return null;
    var pool = [c.u.slice(), c.p.slice(), c.l.slice(), c.g.slice()], take = function (q) { var o = []; q.forEach(function (n, i) { o = o.concat(pool[i].splice(0, n)); }); return o; };
    return { A: take(pl.L), B: take(pl.R), ok: w - 1 <= left };
  }
};

/* ---------- 🕵️ ¿quién fue?: cada uno dice algo; se sabe cuántos dicen la verdad ---------- */
E.quien = {
  // dichos: ['fue', x] ['nofue', x] ['yo'] ['yono'] ['miente', x] ['verdad', x] ['oFue', x, y] ['mienten2', x, y]
  truth: function (L, who, i, memo) {
    var d = L.says[i], self = this, V = function (j) { return self.truth(L, who, j, memo); };
    switch (d[0]) {
      case 'fue': return who === d[1];
      case 'nofue': return who !== d[1];
      case 'oFue': return who === d[1] || who === d[2];
      case 'niFue': return who !== d[1] && who !== d[2];
      case 'miente': return !V(d[1]);
      case 'verdad': return V(d[1]);
    }
    return false;
  },
  count: function (L, who) { var n = 0; for (var i = 0; i < L.says.length; i++) if (this.truth(L, who, i)) n++; return n; },
  solutions: function (L) { var o = []; for (var w = 0; w < L.says.length; w++) if (this.count(L, w) === L.truths) o.push(w); return o; }
};

if (typeof module !== 'undefined' && module.exports) module.exports = E; else root.ENG = E;
})(typeof window !== 'undefined' ? window : globalThis);
