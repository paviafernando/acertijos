/* Acertijos — las "mesas": cómo se ve y se toca cada tipo de acertijo. Las reglas están en engine.js.
   Cada mesa: scene, assets(L), create(L, api) -> { layout(now), sync(st, now), animate(st, m, r), trouble(...), hint(m), clearHint(), hots(), win() }
   api: { move(m), toast(es, en), play(sfx, vol, rate), refresh(), busy(), say(es, en) } */
(function () {
'use strict';
var V = window.V, E = window.ENG, A = window.ARTE, B = window.MESAS = {};
function lerp(a, b, t) { return a + (b - a) * t; }
function all(a) { return Promise.all(a); }
function animalTalk(sp) { return { nene: 1 }; }
var HUMAN = { granjero: 1, mama: 1, papa: 1, nena: 1, nene: 1, rey: 1, reina: 1, principe: 1, principe2: 1, princesa: 1, princesa2: 1, guardia: 1, ladron: 1 };
function cheer(list, api) { return all(list.map(function (a, i) { if (A.c[a.sp] && A.c[a.sp].a.c) a.an = 'c'; return V.wait(i * 90).then(function () { return V.hop(a, a, 380, .7); }).then(function () { return V.hop(a, a, 380, .7); }).then(function () { return V.hop(a, a, 420, .9); }); })); }

/* ================= 🛶 RÍO ================= */
B.rio = {
  scene: 'rio', assets: function (L) { return L.items.map(function (i) { return i.sp === 'planta' ? V.srcP('planta') : V.srcC(i.sp === 'granjero' && V.princess ? 'princesa' : i.sp); }).concat([V.srcP('balsa'), V.srcP('remo'), V.srcU('gorra')]); },
  create: function (L, api) {
    var n = L.items.length, T = { aboard: [], st: null }, raft, cr = L.rules[0] && L.rules[0].t === 'mamas';
    function mult() { return V.port ? (n > 6 ? 1.36 : n > 4 ? 1.55 : 1.8) : (n > 6 ? .95 : 1.05); }
    function slot(side, i) {
      var P = V.pts(side ? 'B' : 'A'), rows = V.port && n > 4 ? 2 : 1, per = Math.ceil(n / rows), row, col;
      if (cr && rows === 2) { row = i % 2; col = Math.floor(i / 2); } else { row = Math.floor(i / per); col = i % per; }
      var a = V.at(P[V.port ? row * 4 : 0]), b = V.at(P[V.port ? row * 4 + 3 : 7]), inRow = rows === 2 && row === 1 ? n - per : per, mid = (a.x + b.x) / 2, w = Math.min(V.W * (V.port ? .9 : .92), Math.abs(b.x - a.x) * (V.port ? 1.24 : 1));
      if (rows === 1 && V.port) { var a2 = V.at(P[4]); a.y = (a.y + a2.y) / 2; }
      var d = Math.min(w / Math.max(1, inRow - 1), a.s * mult() * (V.port ? 2.0 : 2.1)); if (V.port && inRow === 4) d = V.W * .24;
      return { x: V.W / 2 + (mid - V.W / 2) * .4 + (col - (inRow - 1) / 2) * d + (row ? d * .12 : 0), y: a.y, s: a.s * mult() };
    }
    function dockPt(side) { var p = V.at(V.pts(side ? 'rb' : 'ra')); p.s *= mult(); return p; }
    function seat(j, k) { return { x: raft.x + (j - (k - 1) / 2) * raft.s * (L.cap === 3 ? 1.12 : 1.25), y: raft.y - raft.s * .13, s: raft.s * .97 }; }
    raft = V.add({ x: 0, y: 0, s: 40, shadow: false, z: -30, ht: .4, tilt: 0, draw: function (c, a, x, y, s) {
      var w = s * (L.cap === 3 ? 4.5 : 3.6), bob = Math.sin(V.t * 2.1) * s * .03; V.prop(c, 'balsa', x, y + s * .42 + bob, w, Math.sin(V.t * 1.7) * .012 + a.tilt, .5, 1);
    } });
    var oar = V.add({ shadow: false, z: 1, ht: 1, hide: true, draw: function (c, a, x, y, s) { V.prop(c, 'remo', x, y, s * .34, a.rot, .5, .3); } });
    var acts = L.items.map(function (it, i) {
      if (it.sp === 'planta') return V.add({ ht: 1.2, i: i, draw: function (c, a, x, y, s) { c.save(); c.globalAlpha *= .28; c.fillStyle = '#08121f'; c.beginPath(); c.ellipse(x, a.y, s * .3, s * .08, 0, 0, 6.29); c.fill(); c.restore(); c.save(); c.translate(x, y); c.scale(a.sqx, a.sqy * (1 + Math.sin(V.t * 2.4) * .015)); V.prop(c, 'planta', 0, s * .03, s * .92, Math.sin(V.t * 1.8) * .025); c.restore(); } });
      var o = V.add({ sp: it.sp === 'granjero' && V.princess ? 'princesa' : it.sp, i: i, k: it.small ? .6 : 1 }); if (it.hat) o.hat = { ic: 'gorra', x: .62, y: 1.0, w: .62, r: .05 }; if (it.row && n > 4 && L.items.some(function (z) { return !z.row; })) o.rower = true; return o;
    });
    T.sync = function (st) { T.st = st; T.aboard = []; oar.hide = true; var d = dockPt(st.boat); raft.x = d.x; raft.y = d.y; raft.s = d.s; raft.tilt = 0; acts.forEach(function (a, i) { var p = slot(st.side[i], i); a.x = p.x; a.y = p.y; a.s = p.s; a.up = 0; a.alpha = 1; a.an = 'i'; a.sqx = a.sqy = 1; a.dx = 0; a.prog = null; a.rot = 0; a.flip = !!st.side[i]; a.z = 0; }); T.clearHint(); api.refresh(); };
    T.layout = function () { if (T.st) { var ab = T.aboard.slice(); T.sync(T.st); T.aboard = ab; ab.forEach(function (i, j) { var p = seat(j, ab.length); acts[i].x = p.x; acts[i].y = p.y; acts[i].s = p.s; acts[i].z = 2; }); } };
    function reseat() { return all(T.aboard.map(function (i, j) { var p = seat(j, T.aboard.length), a = acts[i]; a.z = 2; return Math.abs(a.x - p.x) > 2 || Math.abs(a.y - p.y) > 2 ? V.hop(a, p, 330, .7) : null; })); }
    T.toggle = function (i) {
      if (api.busy()) return; if (T.st.side[i] !== T.st.boat) { V.shake(acts[i]); api.play('deny', .4); return api.toast('La balsa está del otro lado', 'The raft is on the other side'); }
      T.clearHint(); var q = T.aboard.indexOf(i);
      if (q >= 0) { T.aboard.splice(q, 1); acts[i].z = 0; V.hop(acts[i], slot(T.st.boat, i), 340, .8); api.play('popsmall', .4); reseat(); api.refresh(); return; }
      var w = E.rio.weight(L, T.aboard.concat([i]));
      if (w > L.cap) { V.shake(acts[i]); api.play('deny', .45); if (L.weight) { V.tw(700, function (t) { raft.tilt = Math.sin(t * 12) * .06 * (1 - t); }); return api.toast('¡Se hunde! Pesan demasiado', 'It sinks! Too heavy'); } return api.toast('No entra nadie más en la balsa', 'No more room on the raft'); }
      T.aboard.push(i); api.play('pop', .45, .9 + Math.random() * .2); reseat().then(function () { V.ripple(raft.x, raft.y + raft.s * .2, raft.s * 1.3); }); api.refresh();
    };
    T.board = function (m) { T.aboard = m.slice(); api.refresh(); api.play('pop', .4); return reseat(); };
    T.go = function () {
      if (api.busy()) return; if (!T.aboard.length) { api.toast('Primero tocá quién sube a la balsa', 'First tap who gets on the raft'); return api.play('deny', .4); }
      if (!E.rio.canRow(L, T.aboard)) { T.aboard.forEach(function (i) { V.shake(acts[i]); }); api.play('deny', .4); return api.toast('Nadie de la balsa sabe remar', 'Nobody on the raft can row'); }
      api.move(T.aboard.slice());
    };
    T.actions = function () { var ok = T.aboard.length && E.rio.canRow(L, T.aboard); return [{ k: '0', big: 1, off: !ok, es: '¡Cruzar!', en: 'Cross!', ic: 'jugar', on: T.go }]; };
    T.animate = function (st, m, r) {
      var from = dockPt(st.boat), to = dockPt(1 - st.boat), back = st.boat === 1, p0 = m.length && T.aboard.length === m.length ? Promise.resolve() : T.board(m).then(function () { return V.wait(260); });
      return p0.then(function () {
        m.forEach(function (i) { acts[i].flip = back; }); var rower = m.filter(function (i) { return L.items[i].row; }).pop(), lastS = 0; oar.hide = false; api.play('splash', .35, 1.1);
        return V.tw(1500, function (t) {
          var p = V.lerp(from, to, t); raft.x = p.x; raft.y = p.y - Math.sin(t * Math.PI) * p.s * .12; raft.s = p.s; T.aboard.forEach(function (i, j) { var q = seat(j, T.aboard.length); acts[i].x = q.x; acts[i].y = q.y + Math.sin(V.t * 4 + j) * p.s * .02; acts[i].s = q.s; });
          oar.x = acts[rower].x + (back ? -1 : 1) * p.s * .5; oar.y = raft.y - p.s * .2; oar.s = p.s; oar.rot = (back ? -1 : 1) * (.5 + Math.sin(t * 22) * .5);
          var k = Math.floor(t * 7); if (k !== lastS) { lastS = k; V.ripple(raft.x, raft.y + p.s * .25, p.s * 1.2); V.splash(oar.x + (back ? -1 : 1) * p.s * .3, raft.y + p.s * .3, 5, p.s * .5); if (k % 2) api.play('splash', .16, 1.3 + Math.random() * .3); }
        });
      }).then(function () {
        oar.hide = true; T.aboard = []; api.play('popsmall', .4);
        return all(m.map(function (i, j) { return V.wait(j * 110).then(function () { acts[i].z = 0; return V.hop(acts[i], slot(1 - st.boat, i), 420, .9); }).then(function () { acts[i].flip = !back; }); }));
      });
    };
    T.trouble = function (bad) { // ¡ups! se arma lío
      var a = acts[bad.a], b = acts[bad.b], R = L.rules[bad.why], it = L.items[bad.a], w = '¡ÑAM!', we = 'CHOMP!', eat = true;
      if (R.t === 'mamas') { w = '¡BUAAA!'; we = 'WAAAH!'; eat = false; } else if (it.k === 'rey' || it.k === 'reina') { w = '¡A RETAR!'; we = 'TUT-TUT!'; eat = false; } else if (it.k === 'ladron') { w = '¡ZAS!'; we = 'SWIPE!'; eat = false; } else if (R.a === 'lobo' && R.b === 'zorro') { w = '¡GRRR!'; we = 'GRRR!'; eat = false; }
      a.point = false; var o = { x: a.x, y: a.y, s: a.s }, dir = b.x > a.x ? 1 : -1; if (a.sp) a.flip = dir < 0;
      var to = { x: b.x - dir * b.s * .75, y: b.y + 1, s: b.s };
      return V.wait(250).then(function () { api.play('sting', .5); V.shake(b, 10); return R.t === 'mamas' ? V.shake(b, 12) : V.hop(a, to, 420, .8); }).then(function () {
        if (a.sp && A.c[a.sp].a.s) a.an = 's'; V.quake = .5; V.burst(api.lang() === 'en' ? we : w, b.x, b.y - b.s * 1.6, Math.max(34, Math.min(80, b.s * .8)), eat ? '#ffd23f' : '#8fe3ff'); api.play(eat ? 'fail' : 'deny', .6);
        if (eat) { V.puff(b.x, b.y - b.s * .5, b.s); return V.tw(260, function (t) { b.alpha = 1 - t; b.sqx = b.sqy = 1 - t * .5; }); } return V.shake(b, 12);
      }).then(function () { return V.wait(1150); });
    };
    T.hint = function (m) { T.clearHint(); m.forEach(function (i) { acts[i].glow = 'rgba(255,226,70,.95)'; acts[i].point = true; }); };
    T.clearHint = function () { acts.forEach(function (a) { a.glow = null; a.point = false; }); };
    T.describe = function (m, st) { var es = m.map(function (i) { return L.items[i].es; }), en = m.map(function (i) { return L.items[i].en; }), j = function (x, y) { return x.length < 2 ? x[0] : x.slice(0, -1).join(', ') + y + x[x.length - 1]; }; return st.boat ? ['Vuelve: ' + j(es, ' y '), 'Back: ' + j(en, ' and ')] : ['Cruza: ' + j(es, ' y '), 'Across: ' + j(en, ' and ')]; };
    T.hots = function () { L.items.forEach(function (it, i) { V.hot({ k: String(i + 1), label: api.lang() === 'en' ? it.en : it.es, sp: it.sp, ic: it.sp === 'planta' ? 'P:planta' : null, box: function () { var a = acts[i]; if (it.sp === 'planta') { var s = a.s; return { x: a.x - s * .52, y: a.y - a.up - s * 1.28, w: s * 1.04, h: s * 1.36 }; } return V.boxOf(a); }, on: function () { T.toggle(i); } }); }); };
    T.win = function () { return cheer(acts, api); };
    T.over = function (c) { // un remo chiquito arriba de los que saben remar
      acts.forEach(function (a) { if (!a.rower || a.alpha <= 0) return; var s = a.s * a.k, y = a.y - a.up - A.c[a.sp].ht * s - s * .16; V.prop(c, 'remo', a.x - s * .34, y + Math.sin(V.t * 2 + a.i) * s * .02, s * .13, .7, .5, .5); });
    };
    T.under = function (c) { // brillos del agua
      var a = V.at(V.pts('w0')), b = V.at(V.pts('w1')), W = V.W; c.save(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineCap = 'round';
      for (var i = 0; i < 14; i++) { var f = i / 14, y = lerp(b.y, a.y, .08 + f * .86), z = lerp(b.s, a.s, f), x = ((i * 173.3 + V.t * (9 + i % 4 * 4) * (i % 2 ? 1 : -.7)) % (W + 160) + W + 160) % (W + 160) - 80, w = z * (.5 + (i % 3) * .25); c.globalAlpha = .28 + .3 * Math.sin(V.t * 1.3 + i * 2.1); c.lineWidth = Math.max(1.5, z * .045); c.beginPath(); c.moveTo(x - w / 2, y); c.quadraticCurveTo(x - w / 4, y - z * .1, x, y); c.quadraticCurveTo(x + w / 4, y + z * .1, x + w / 2, y); c.stroke(); } c.restore();
    };
    return T;
  }
};

/* ================= 🌉 PUENTE ================= */
B.puente = {
  scene: 'puente', assets: function (L) { return L.who.map(V.srcC).concat([V.srcP('farol')]); },
  create: function (L, api) {
    var T = { sel: [], st: null }, n = L.t.length, lampA = { x: 0, y: 0, s: 40 };
    function mult() { return V.port ? 1.5 : n > 4 ? .98 : 1.12; }
    function slot(side, i) { var P = V.pts(side ? 'B' : 'A'), p = V.at(P[i]); if (V.port) { var N = [[.17, 0], [.39, .045], [.62, .05], [.84, .01], [.2, .115]][i], b = V.at(P[0]); p.x = V.W * (side ? [.2, .4, .82, .64, .3][i] : N[0]); p.y = b.y + (side ? [-.005, -.045, 0, -.055, -.1][i] : N[1]) * V.H; } if (!V.port && n > 4) { var o = [[.1, 0], [.1, -.25], [-.6, -.05], [-.75, -.5], [-.35, .35]][i]; p.x += o[0] * p.s * (side ? -1 : 1); p.y += o[1] * p.s; } p.s *= mult(); return p; }
    function br(t) { var P = V.pts('br'), q = t * (P.length - 1), i = Math.min(P.length - 2, Math.floor(q)), p = V.lerp(V.at(P[i]), V.at(P[i + 1]), q - i); p.s *= mult(); return p; }
    function lampHome(side) { var e = br(side ? 1 : 0); return { x: e.x + (side ? 1 : -1) * e.s * (V.port ? .85 : .25), y: e.y + e.s * (V.port ? .1 : .5), s: e.s }; }
    var acts = L.who.map(function (w, i) { return V.add({ sp: w, i: i, tag: L.t[i] + "'" }); });
    var lamp = V.add({ shadow: false, ht: 1, z: 3, draw: function (c, a, x, y, s) { V.prop(c, 'farol', x, y, s * .55, Math.sin(V.t * 3) * .06, .5, 1, L.over ? .55 : 1); } });
    T.sync = function (st) { T.st = st; T.sel = []; L.over = false; acts.forEach(function (a, i) { var p = slot(st.side[i], i); a.x = p.x; a.y = p.y; a.s = p.s; a.up = 0; a.an = 'i'; a.flip = !!st.side[i]; a.alpha = 1; a.glow = null; a.dx = 0; a.tagBg = null; }); var h = lampHome(st.lamp); lamp.x = h.x; lamp.y = h.y; lamp.s = h.s; T.clearHint(); api.refresh(); };
    T.layout = function () { if (T.st) { var k = T.sel.slice(); T.sync(T.st); T.sel = k; mark(); } };
    function mark() { acts.forEach(function (a, i) { var on = T.sel.indexOf(i) >= 0; a.glow = on ? 'rgba(255,214,60,.95)' : null; a.tagBg = on ? '#ffd23f' : null; }); }
    T.toggle = function (i) {
      if (api.busy()) return; T.clearHint();
      if (T.st.side[i] !== T.st.lamp) { V.shake(acts[i]); api.play('deny', .4); return api.toast('El farol está del otro lado', 'The lantern is on the other side'); }
      var q = T.sel.indexOf(i); if (q >= 0) { T.sel.splice(q, 1); api.play('popsmall', .4); } else { if (T.sel.length >= L.cap) { V.shake(acts[i]); api.play('deny', .4); return api.toast('El puente aguanta a dos', 'The bridge holds only two'); } T.sel.push(i); api.play('pop', .45); V.hop(acts[i], acts[i], 300, .4); } mark(); api.refresh();
    };
    T.go = function () { if (api.busy()) return; if (!T.sel.length) { api.play('deny', .4); return api.toast('Tocá quiénes cruzan', 'Tap who is crossing'); } api.move(T.sel.slice()); };
    T.actions = function () { var c = T.sel.length ? E.puente.cost(L, T.st, T.sel) : 0; return [{ k: '0', big: 1, off: !T.sel.length, es: c ? '¡Cruzar! (' + c + ' min)' : '¡Cruzar!', en: c ? 'Cross! (' + c + ' min)' : 'Cross!', ic: 'jugar', on: T.go }]; };
    T.animate = function (st, m, r) {
      var back = st.lamp === 1, c = E.puente.cost(L, st, m), ms = 900 + c * 260; T.sel = m.slice(); mark(); m = m.slice().sort(function (a, b) { return L.t[a] - L.t[b]; });
      return all(m.map(function (i, j) { acts[i].flip = back; return V.wait(j * 160).then(function () { return V.walk(acts[i], br(back ? 1 : 0), 480); }); }).concat([V.tw(500, (function (h, e) { return function (t) { lamp.x = lerp(h.x, e.x, t); lamp.y = lerp(h.y, e.y - e.s * .7, t); }; })(lampHome(st.lamp), br(back ? 1 : 0)))])).then(function () {
        var k = -1; m.forEach(function (i) { acts[i].an = 'w'; });
        return V.tw(ms, function (t) { m.forEach(function (i, j) { var u = Math.max(0, Math.min(1, t * 1.12 - j * .12)), p = br(back ? 1 - u : u); acts[i].x = p.x; acts[i].y = p.y; acts[i].s = p.s; }); var p2 = br(back ? 1 - Math.min(1, t * 1.12) : Math.min(1, t * 1.12)); lamp.x = p2.x + (back ? -1 : 1) * p2.s * .55; lamp.y = p2.y - p2.s * .5; lamp.s = p2.s; var q = Math.floor(t * c); if (q !== k) { k = q; api.play(q % 2 ? 'step1' : 'step2', .5); if (q % 3 === 0) api.play('creak', .22, .9 + Math.random() * .3); } api.clock(st.time + t * c); }, 'l');
      }).then(function () { T.sel = []; mark(); var h = lampHome(1 - st.lamp), l0 = { x: lamp.x, y: lamp.y }; return all(m.map(function (i) { return V.walk(acts[i], slot(1 - st.lamp, i), 460).then(function () { acts[i].flip = !back; acts[i].an = 'i'; }); }).concat([V.tw(460, function (t) { lamp.x = lerp(l0.x, h.x, t); lamp.y = lerp(l0.y, h.y, t); lamp.s = h.s; })])); });
    };
    T.trouble = function () { L.over = true; api.play('fail', .6); V.quake = .4; V.burst(api.lang() === 'en' ? 'CLICK!' : '¡CLIC!', lamp.x, lamp.y - lamp.s * 1.6, Math.max(34, lamp.s * .8), '#8f9bff'); acts.forEach(function (a) { V.shake(a, 9); }); return V.wait(1500); };
    T.hint = function (m) { T.clearHint(); m.forEach(function (i) { acts[i].glow = 'rgba(255,226,70,.95)'; acts[i].point = true; }); };
    T.clearHint = function () { acts.forEach(function (a) { a.point = false; }); mark(); };
    T.describe = function (m, st) { var N = window.DICHOS.name, c = E.puente.cost(L, st, m), es = m.map(function (i) { return N(L.who[i], 'es'); }).join(' y '), en = m.map(function (i) { return N(L.who[i], 'en'); }).join(' and '); return st.lamp ? ['Vuelve ' + es + ' con el farol (' + c + ' min)', 'Back with the lantern: ' + en + ' (' + c + ' min)'] : ['Cruzan ' + es + ' (' + c + ' min)', 'Across: ' + en + ' (' + c + ' min)']; };
    T.hots = function () { L.who.forEach(function (w, i) { V.hot({ k: String(i + 1), label: window.DICHOS.name(w, api.lang()) + ' ' + L.t[i] + "'", sp: w, box: function () { return V.boxOf(acts[i]); }, on: function () { T.toggle(i); } }); }); };
    T.win = function () { return cheer(acts, api); };
    T.over = function (c) { // la luz del farol
      if (L.over) { c.save(); c.fillStyle = 'rgba(4,5,20,.72)'; c.fillRect(0, 0, V.W, V.H); c.restore(); return; }
      glow(c, .3);
    };
    T.under = function (c) { if (!L.over) glow(c, 1); };
    function glow(c, k) { var x = lamp.x, y = lamp.y - lamp.s * .4, r = lamp.s * (3.6 + Math.sin(V.t * 7) * .08 + Math.sin(V.t * 3.1) * .1); c.save(); c.globalAlpha = k; c.globalCompositeOperation = 'lighter'; var g = c.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, 'rgba(255,190,80,.7)'); g.addColorStop(.4, 'rgba(255,150,50,.3)'); g.addColorStop(1, 'rgba(255,120,30,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
    return T;
  }
};

/* ================= 🪣 BALDES ================= */
B.baldes = {
  scene: 'baldes', assets: function () { return [V.srcP('balde'), V.srcC('huesito')]; },
  create: function (L, api) {
    var n = L.caps.length, T = { sel: -1, st: null }, mx = Math.max.apply(null, L.caps), BR = A.p.balde[1] / A.p.balde[0], stream = null;
    function pos(i) { var P = V.pts('T'), a = V.at(P[0]), b = V.at(P[2]), t = n === 2 ? .2 + i * .6 : i / 2, p = V.lerp(a, b, t); if (V.port) p.x = V.W * (n === 2 ? .29 + i * .42 : .19 + i * .31); p.y = a.y; p.s *= V.port ? (n === 3 ? 1.02 : 1.3) : 1.02; return p; }
    function hgt(i) { return 1.45 + 1.65 * Math.sqrt(L.caps[i] / mx); }
    var bk = L.caps.map(function (c, i) { return V.add({ i: i, v: 0, rot: 0, shadow: false, ht: hgt(i), draw: draw }); });
    function draw(c, a, x, y, s) {
      var H = hgt(a.i) * s, W = H / BR; c.save(); c.globalAlpha *= .3; c.fillStyle = '#2b1608'; c.beginPath(); c.ellipse(x, a.y - s * .02, W * .4, W * .1, 0, 0, 6.29); c.fill(); c.restore();
      if (T.sel === a.i) { c.save(); var g = c.createRadialGradient(x, y - H * .4, 4, x, y - H * .4, H * .75); g.addColorStop(0, 'rgba(255,226,70,.9)'); g.addColorStop(1, 'rgba(255,226,70,0)'); c.fillStyle = g; c.fillRect(x - H, y - H * 1.3, H * 2, H * 1.8); c.restore(); }
      c.save(); c.translate(x, y - H * .36); c.rotate(a.rot); c.translate(0, H * .36); V.prop(c, 'balde', 0, 0, W);
      // ventanita con el nivel de agua
      var ww = W * .36, wh = H * .47, wx = -ww / 2, wy = -H * .555, r = ww * .22; c.beginPath(); c.moveTo(wx + r, wy); c.arcTo(wx + ww, wy, wx + ww, wy + wh, r); c.arcTo(wx + ww, wy + wh, wx, wy + wh, r); c.arcTo(wx, wy + wh, wx, wy, r); c.arcTo(wx, wy, wx + ww, wy, r); c.closePath(); c.fillStyle = '#1d2a55'; c.fill(); c.save(); c.clip();
      var lv = a.v / L.caps[a.i], top = wy + wh * (1 - lv); if (lv > 0.001) { var g2 = c.createLinearGradient(0, top, 0, wy + wh); g2.addColorStop(0, '#6fdcff'); g2.addColorStop(1, '#1277e6'); c.fillStyle = g2; c.beginPath(); c.moveTo(wx, wy + wh); for (var q = 0; q <= 8; q++) c.lineTo(wx + ww * q / 8, top + Math.sin(V.t * 4 + q * .9 + a.i) * wh * .012); c.lineTo(wx + ww, wy + wh); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(wx, top - 1, ww, Math.max(2, wh * .018)); }
      c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(wx + ww * .1, wy, ww * .16, wh); c.restore();
      c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = Math.max(1.5, s * .025); for (q = 1; q < L.caps[a.i]; q++) { var yy = wy + wh * (1 - q / L.caps[a.i]); c.beginPath(); c.moveTo(wx + ww, yy); c.lineTo(wx + ww * .72, yy); c.stroke(); }
      c.beginPath(); c.moveTo(wx + r, wy); c.arcTo(wx + ww, wy, wx + ww, wy + wh, r); c.arcTo(wx + ww, wy + wh, wx, wy + wh, r); c.arcTo(wx, wy + wh, wx, wy, r); c.arcTo(wx, wy, wx + ww, wy, r); c.closePath(); c.lineWidth = Math.max(2.5, s * .055); c.strokeStyle = '#1b0f33'; c.stroke(); c.restore();
      if (!a.fly) { var v = Math.round(a.v), good = L.want ? v === L.want[a.i] && v > 0 : v === L.goal; V.text(c, v + ' / ' + L.caps[a.i], x, a.y + s * .34, Math.max(17, Math.min(40, s * .42)), good ? '#7dff8a' : '#fff'); }
      if (a.point) { var ai = V.img(V.srcU('mano')), aw = Math.max(36, s * .7); if (ai.ok) { c.save(); c.translate(x, y - H - aw * .4 - Math.abs(Math.sin(V.t * 5)) * aw * .3); c.rotate(Math.PI); c.drawImage(ai, -aw / 2, -aw / 2, aw, aw); c.restore(); } }
    }
    var dog = V.add({ sp: 'huesito', flip: true }); if (window.HAT) dog.hat = window.HAT();
    T.dog = dog;
    T.sync = function (st) { T.st = st; T.sel = -1; stream = null; bk.forEach(function (b, i) { var p = pos(i); b.x = p.x; b.y = p.y; b.s = p.s; b.v = st.v[i]; b.rot = 0; b.up = 0; b.fly = false; b.z = 0; }); var h = V.at(V.pts('hu')); dog.x = V.port ? V.W * .84 : Math.min(h.x, V.W - h.s * 1.1); dog.y = V.port ? V.at(V.pts('T')[0]).y - V.H * .1 : h.y; dog.s = h.s * (V.port ? 1.15 : 1.1); if (V.port) dog.z = -200; T.clearHint(); api.refresh(); };
    T.layout = function () { if (T.st) T.sync(T.st); };
    T.tap = function (i) {
      if (api.busy()) return; T.clearHint();
      if (T.sel < 0) { if (!T.st.v[i]) { V.shake(bk[i]); api.play('deny', .35); return api.toast(L.tap ? 'Está vacío: llenalo con el botón de abajo' : 'Está vacío', L.tap ? 'It is empty: fill it with the button below' : 'It is empty'); } T.sel = i; api.play('pop', .4); api.toast('Ahora tocá a cuál le pasás el agua', 'Now tap which one to pour into', 1); V.tw(180, function (t) { bk[i].up = t * bk[i].s * .22; }); return; }
      var s = T.sel; T.sel = -1; V.tw(140, function (t) { bk[s].up = (1 - t) * bk[s].s * .22; }); if (s === i) return api.play('popsmall', .35);
      if (T.st.v[i] >= L.caps[i]) { V.shake(bk[i]); api.play('deny', .4); return api.toast('Ese ya está lleno', 'That one is already full'); } api.move(['pasar', s, i]);
    };
    T.fill = function (i) { if (api.busy()) return; T.clearHint(); T.sel = -1; if (T.st.v[i] >= L.caps[i]) { V.shake(bk[i]); return api.play('deny', .4); } api.move(['llenar', i]); };
    T.empty = function (i) { if (api.busy()) return; T.clearHint(); T.sel = -1; if (!T.st.v[i]) { V.shake(bk[i]); return api.play('deny', .4); } api.move(['vaciar', i]); };
    T.actions = function () { return []; };
    T.cols = function () { // botones de llenar / vaciar debajo de cada balde
      if (!L.tap) return null; return L.caps.map(function (c, i) { var p = pos(i); return { x: p.x, y: p.y + p.s * .62, b: [{ k: String(n + 1 + i), es: 'Llenar', en: 'Fill', ic: 'gota', on: function () { T.fill(i); } }, { k: String(2 * n + 1 + i), es: 'Vaciar', en: 'Empty', ic: 'basura', on: function () { T.empty(i); } }] }; });
    };
    function pour(x0, y0, x1, y1, w) { stream = { x0: x0, y0: y0, x1: x1, y1: y1, w: w }; }
    T.over = function (c) { if (!stream) return; var s = stream, g = c.createLinearGradient(s.x0, s.y0, s.x1, s.y1); g.addColorStop(0, '#8fe6ff'); g.addColorStop(1, '#2a93f5'); c.save(); c.lineCap = 'round'; c.strokeStyle = '#1b0f33'; c.lineWidth = s.w + Math.max(4, s.w * .4); c.beginPath(); c.moveTo(s.x0, s.y0); c.quadraticCurveTo(s.x1, s.y0 + 2, s.x1, s.y1); c.stroke(); c.strokeStyle = g; c.lineWidth = s.w; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = s.w * .25; c.setLineDash([s.w * .9, s.w * 1.3]); c.lineDashOffset = -V.t * 260; c.stroke(); c.restore(); if (Math.random() < .5) V.splash(s.x1, s.y1, 2, s.w * 1.6); };
    T.animate = function (st, m, r) {
      var i = m[1], b = bk[i], v0 = st.v[i], v1 = r.s.v[i], H = hgt(i) * b.s, W = H / BR; T.sel = -1; b.up = 0;
      if (m[0] === 'llenar') { api.play('splash', .5, .8); var tm = 500 + (v1 - v0) * 90; return V.tw(tm, function (t) { pour(b.x, b.y - H * 1.75, b.x, b.y - H * .66, b.s * .22); b.v = lerp(v0, v1, t); }, 'l').then(function () { stream = null; api.play('popsmall', .4); return V.wait(120); }); }
      if (m[0] === 'vaciar') { var d = b.x > V.W / 2 ? 1 : -1; api.play('splash', .5, 1); return V.tw(260, function (t) { b.rot = d * t * 1.15; b.up = t * b.s * .3; }).then(function () { return V.tw(520, function (t) { b.v = lerp(v0, 0, t); if (t < .92) pour(b.x + d * W * .42, b.y - b.up - H * .55, b.x + d * W * .85, b.y + b.s * .05, b.s * .2); else stream = null; }, 'l'); }).then(function () { stream = null; return V.tw(260, function (t) { b.rot = d * (1 - t) * 1.15; b.up = (1 - t) * b.s * .3; }); }); }
      var j = m[2], c = bk[j], u0 = st.v[j], u1 = r.s.v[j], dir = c.x > b.x ? 1 : -1, H2 = hgt(j) * c.s, ox = b.x, tx = c.x - dir * (W * .55 + (H2 / BR) * .18), ty = Math.max(H2 * .92 + b.s * .25, 0); b.fly = true; b.z = 500; api.play('whoosh', .3);
      return V.tw(380, function (t) { b.x = lerp(ox, tx, t); b.up = t * ty; b.rot = dir * t * .25; }).then(function () { return V.tw(260, function (t) { b.rot = dir * (.25 + t * .95); }); }).then(function () { api.play('splash', .5, .95); return V.tw(420 + (u1 - u0) * 130, function (t) { b.v = lerp(v0, v1, t); c.v = lerp(u0, u1, t); pour(b.x + dir * W * .43, b.y - b.up - H * .52, c.x, c.y - H2 * .64, b.s * .17); }, 'l'); }).then(function () { stream = null; return V.tw(200, function (t) { b.rot = dir * (1.2 - t * 1.2); }); }).then(function () { return V.tw(340, function (t) { b.x = lerp(tx, ox, t); b.up = (1 - t) * ty; }); }).then(function () { b.fly = false; b.z = 0; });
    };
    T.trouble = function () { return V.wait(10); };
    T.hint = function (m) { T.clearHint(); bk[m[1]].point = true; if (m[0] === 'pasar') T.sel = m[1]; T.hl = m; if (m[0] !== 'pasar') api.flash(m[0] === 'llenar' ? String(n + 1 + m[1]) : String(2 * n + 1 + m[1])); else bk[m[2]].point = true, bk[m[1]].point = false; };
    T.clearHint = function () { bk.forEach(function (b) { b.point = false; }); if (T.hl && T.hl[0] === 'pasar') T.sel = -1; T.hl = null; };
    T.describe = function (m) { var c = L.caps; return m[0] === 'llenar' ? ['Llená el de ' + c[m[1]], 'Fill the ' + c[m[1]]] : m[0] === 'vaciar' ? ['Vaciá el de ' + c[m[1]], 'Empty the ' + c[m[1]]] : ['Pasá del de ' + c[m[1]] + ' al de ' + c[m[2]], 'Pour the ' + c[m[1]] + ' into the ' + c[m[2]]]; };
    T.hots = function () { L.caps.forEach(function (c, i) { V.hot({ k: String(i + 1), label: (api.lang() === 'en' ? 'Bucket ' : 'Balde de ') + c, ic: 'P:balde', box: function () { var b = bk[i], H = hgt(i) * b.s, W = Math.max(50, H / BR); return { x: b.x - W / 2, y: b.y - b.up - H, w: W, h: H + b.s * .1 }; }, on: function () { T.tap(i); } }); }); };
    T.win = function () { V.hearts(dog.x, dog.y - dog.s, dog.s); return cheer([dog], api); };
    return T;
  }
};

/* ================= 🐸 RANAS ================= */
B.ranas = {
  scene: 'ranas', assets: function () { return [V.srcC('rana1'), V.srcC('rana2'), V.srcP('hoja')]; },
  create: function (L, api) {
    var T = { st: null }, len = 2 * L.n + 1, fr = [];
    function pos(i) { var P = V.pts('T'), a = V.at(P[0]), b = V.at(P[8]), k = Math.min(1 / (len - 1), V.port ? .19 : .17), t = .5 + (i - (len - 1) / 2) * k, p = V.lerp(a, b, t); if (V.port) { p.x = V.W * (.5 + .72 * (t - .5) * (len > 3 ? 1 : .9)); p.y += (i % 2 ? 1 : -1) * p.s * .12; } p.s *= V.port ? (len > 7 ? 1.42 : len > 5 ? 1.62 : 2.0) : 1.12; return p; }
    T.under = function (c) { for (var i = len - 1; i >= 0; i--) { var p = pos(i), w = p.s * (V.port ? 1.35 : 1.5), b = Math.sin(V.t * 1.6 + i) * p.s * .02; c.save(); c.globalAlpha = .22; c.fillStyle = '#04223a'; c.beginPath(); c.ellipse(p.x + 3, p.y + p.s * .14, w * .5, w * .2, 0, 0, 6.29); c.fill(); c.restore(); V.prop(c, 'hoja', p.x, p.y + b + (dip[i] || 0) * p.s, w, 0, .5, .5); if (i === L.n || true) { /* nada */ } } };
    var dip = [];
    function mk() { fr = E.ranas.start(L).r.map(function (v, i) { return v ? V.add({ sp: 'rana' + v, flip: v === 2, v: v, at: i, shw: .42 }) : null; }).filter(Boolean); }
    mk();
    T.sync = function (st) { T.st = st; var q1 = [], q2 = []; fr.forEach(function (f) { (f.v === 1 ? q1 : q2).push(f); }); st.r.forEach(function (v, i) { if (!v) return; var f = (v === 1 ? q1 : q2).shift(); f.at = i; var p = pos(i); f.x = p.x; f.y = p.y + p.s * .06; f.s = p.s; f.up = 0; f.an = 'i'; f.prog = null; f.jump = false; f.sqx = f.sqy = 1; f.dx = 0; f.alpha = 1; }); T.clearHint(); api.refresh(); };
    T.layout = function () { if (T.st) T.sync(T.st); };
    function at(i) { return fr.filter(function (f) { return f.at === i; })[0]; }
    T.tap = function (f) { if (api.busy()) return; T.clearHint(); var j = E.ranas.target(T.st, f.at); if (j < 0) { V.shake(f); api.play('deny', .4); return api.toast('Esa no puede saltar ahora', 'That one cannot jump now'); } api.move([f.at]); };
    T.actions = function () { return []; };
    T.animate = function (st, m) { var f = at(m[0]), j = E.ranas.target(st, m[0]), p = pos(j), far = Math.abs(j - m[0]) === 2; f.an = 'j'; f.jump = true; f.at = j; api.play('pop', .5, f.v === 1 ? 1.15 : .85); return V.hop(f, { x: p.x, y: p.y + p.s * .06, s: p.s }, far ? 520 : 380, far ? 1.25 : .7).then(function () { f.an = 'i'; f.jump = false; f.prog = null; V.ripple(p.x, p.y + p.s * .1, p.s); V.splash(p.x, p.y + p.s * .1, 4, p.s * .5); api.play('splash', .14, 1.6); V.tw(260, function (t) { dip[j] = Math.sin(t * Math.PI) * .07; }); }); };
    T.trouble = function () { fr.forEach(function (f) { V.shake(f, 10); }); V.quake = .3; api.play('fail', .5); V.burst(api.lang() === 'en' ? 'STUCK!' : '¡CROAC!', V.W / 2, V.H * .36, Math.min(80, V.W * .11), '#9cff6b'); return V.wait(1200); };
    T.hint = function (m) { T.clearHint(); var f = at(m[0]); f.glow = 'rgba(255,226,70,.95)'; f.point = true; };
    T.clearHint = function () { fr.forEach(function (f) { f.glow = null; f.point = false; }); };
    T.describe = function (m, st) { var v = st.r[m[0]], j = Math.abs(E.ranas.target(st, m[0]) - m[0]) === 2; return v === 1 ? [j ? 'Salta una rana verde' : 'Avanza una rana verde', j ? 'A green frog jumps' : 'A green frog steps'] : [j ? 'Salta una rana naranja' : 'Avanza una rana naranja', j ? 'An orange frog jumps' : 'An orange frog steps']; };
    T.hots = function () { fr.forEach(function (f, i) { V.hot({ k: String(i + 1), label: f.v === 1 ? (api.lang() === 'en' ? 'Green' : 'Verde') : (api.lang() === 'en' ? 'Orange' : 'Naranja'), sp: f.sp, box: function () { var s = f.s, w = Math.min(s * 1.25, V.port ? 74 : 999); return { x: f.x - w / 2, y: f.y - f.up - s * .95, w: w, h: s * 1.15 }; }, on: function () { T.tap(f); } }); }); };
    T.win = function () { return cheer(fr, api); };
    return T;
  }
};

/* ================= 🗼 TORRE ================= */
B.torre = {
  scene: 'torre', assets: function () { return ['palo', 'bandera', 'aro1', 'aro2', 'aro3', 'aro4', 'aro5'].map(V.srcP).concat([V.srcC('huesito')]); },
  create: function (L, api) {
    var T = { sel: -1, st: null }, rings = [];
    function peg(i) { var P = V.pts('P'), p = V.at(P[i]); if (V.port) p.x = V.W * (.18 + .32 * i); p.s *= V.port ? .92 : 1.28; return p; }
    function big(d) { return L.n <= 3 ? d + (d > 1 ? (d === 2 && L.n === 2 ? 2 : 1) : 0) : d; } // con pocos aros se usan tamaños bien distintos
    function wd(d) { return A.p['aro' + big(d)][0] / 512 * 2.96; } var SH = .37;
    function spot(i, lvl) { var p = peg(i); return { x: p.x, y: p.y - (lvl * SH + .06) * p.s, s: p.s }; }
    for (var d = L.n; d >= 1; d--) rings[d] = V.add({ d: d, shadow: false, ht: .5, z: 100, draw: function (c, a, x, y, s) { if (a.gl) { c.save(); c.shadowColor = '#ffe246'; c.shadowBlur = 22; V.prop(c, 'aro' + big(a.d), x, y, wd(a.d) * s, a.rot, .5, .94); c.restore(); } V.prop(c, 'aro' + big(a.d), x, y, wd(a.d) * s, a.rot, .5, .94); } });
    var tops = [0, 0, 0];
    T.under = function (c) { for (var i = 0; i < 3; i++) { var p = peg(i), h = 3.5 * p.s, w = h * 1.02 * A.p.palo[0] / A.p.palo[1]; if (i === 2) { var fw = p.s * (V.port ? 1.1 : .72); V.prop(c, 'bandera', p.x + p.s * .1, p.y - h * .93, fw, Math.sin(V.t * 2) * .05, .16, .98); } V.prop(c, 'palo', p.x, p.y + p.s * .06, w); if (T.sel === i || T.hl === i) { c.save(); c.globalAlpha = .55 + .3 * Math.sin(V.t * 6); c.fillStyle = '#ffe246'; c.beginPath(); c.ellipse(p.x, p.y, p.s * 1.3, p.s * .26, 0, 0, 6.29); c.fill(); c.restore(); } } };
    T.over = function (c) { // la punta del palo asoma por arriba de los aros
      for (var i = 0; i < 3; i++) { var p = peg(i), n = tops[i]; if (!n) continue; var im = V.img(V.srcP('palo')); if (!im.ok) continue; var h = 3.5 * p.s, w = h * 1.02 * A.p.palo[0] / A.p.palo[1], H = w * im.naturalHeight / im.naturalWidth, y1 = p.y - (n * SH + .06) * p.s - p.s * .015, y0 = p.y + p.s * .06 - H; if (y1 <= y0) continue; var f = (y1 - y0) / H, cw = im.naturalWidth * .3; c.drawImage(im, (im.naturalWidth - cw) / 2, 0, cw, im.naturalHeight * f, p.x - w * .15, y0, w * .3, y1 - y0); }
      if (T.sel >= 0 && T.held) { var r = rings[T.held]; if (r) { r.draw(c, r, r.x, r.y - r.up, r.s); } }
    };
    T.sync = function (st) { T.st = st; T.sel = -1; T.held = 0; st.p.forEach(function (a, i) { tops[i] = a.length; a.forEach(function (d, l) { var q = spot(i, l), r = rings[d]; r.x = q.x; r.y = q.y; r.s = q.s; r.up = 0; r.z = 100 + l * 300; r.dx = 0; r.rot = 0; r.gl = false; }); }); if (T.dog) { var h = V.at(V.pts('hu')); T.dog.x = V.port ? V.W * .82 : Math.min(h.x, V.W - h.s); T.dog.y = V.port ? h.y : h.y; T.dog.s = h.s * 1.05; } T.clearHint(); api.refresh(); };
    T.dog = V.add({ sp: 'huesito', flip: true }); if (window.HAT) T.dog.hat = window.HAT();
    T.layout = function () { if (T.st) T.sync(T.st); };
    T.tap = function (i) {
      if (api.busy()) return; T.clearHint();
      if (T.sel < 0) { if (!T.st.p[i].length) { api.play('deny', .3); return; } T.sel = i; var d = T.held = T.st.p[i][T.st.p[i].length - 1], r = rings[d], u0 = r.y - (peg(i).y - 3.95 * r.s); api.play('pop', .45); tops[i]--; V.tw(200, function (t) { r.up = t * u0; }, 'o'); return; }
      var s = T.sel, h = T.held, rr = rings[h]; if (i === s) { T.sel = -1; T.held = 0; var u = rr.up; api.play('popsmall', .4); V.tw(180, function (t) { rr.up = (1 - t) * u; }).then(function () { tops[i]++; }); return; }
      var top = T.st.p[i][T.st.p[i].length - 1]; if (top && top < h) { V.shake(rr); V.shake(rings[top]); api.play('deny', .5); return api.toast('Un aro grande no va arriba de uno chico', 'A big ring cannot go on a small one'); }
      T.sel = -1; api.move([s, i]);
    };
    T.actions = function () { return []; };
    T.animate = function (st, m) {
      var d = st.p[m[0]][st.p[m[0]].length - 1], r = rings[d], l = st.p[m[1]].length, q = spot(m[1], l), hi = peg(m[0]).y - 3.95 * r.s, y0 = r.y, u = r.up, lift = y0 - hi; T.held = d; T.sel = -1; if (!u) tops[m[0]]--; r.z = 4000;
      return (u > 5 ? Promise.resolve() : V.tw(220, function (t) { r.up = t * lift; })).then(function () { api.play('whoosh', .2); var x0 = r.x; return V.tw(260, function (t) { r.x = lerp(x0, q.x, t); }); }).then(function () { var y1 = r.y - r.up; r.up = 0; r.y = y1; return V.tw(230, function (t) { r.y = lerp(y1, q.y, t * t); }, 'l'); }).then(function () { r.z = 100 + l * 300; r.y = q.y; T.held = 0; tops[m[1]]++; api.play('step1', .8, 1.5 - d * .13); return V.tw(110, function (t) { r.dx = Math.sin(t * 9) * 2; }); }).then(function () { r.dx = 0; });
    };
    T.trouble = function () { return V.wait(10); };
    T.hint = function (m) { T.clearHint(); var d = T.st.p[m[0]][T.st.p[m[0]].length - 1]; rings[d].gl = true; rings[d].point = true; rings[d].ht = .6; T.hl = m[1]; };
    T.clearHint = function () { for (var d = 1; d <= L.n; d++) { rings[d].gl = false; rings[d].point = false; } T.hl = -1; };
    T.describe = function (m, st) { var N = [['izquierda', 'left'], ['medio', 'middle'], ['derecha', 'right']], d = st.p[m[0]][st.p[m[0]].length - 1], C = [['rosa', 'pink'], ['naranja', 'orange'], ['amarillo', 'yellow'], ['verde', 'green'], ['celeste', 'blue']][big(d) - 1]; return ['El aro ' + C[0] + ', al palo ' + (m[1] === 1 ? 'del medio' : 'de la ' + N[m[1]][0]), 'The ' + C[1] + ' ring to the ' + N[m[1]][1] + ' peg']; };
    T.hots = function () { [0, 1, 2].forEach(function (i) { V.hot({ k: String(i + 1), label: [['Izquierda', 'Left'], ['Medio', 'Middle'], ['Derecha', 'Right']][i][api.lang() === 'en' ? 1 : 0], ic: 'P:palo', box: function () { var p = peg(i), w = V.port ? V.W * .31 : p.s * 3.3; return { x: p.x - w / 2, y: p.y - p.s * 4.3, w: w, h: p.s * 4.9 }; }, on: function () { T.tap(i); } }); }); };
    T.win = function () { V.hearts(peg(2).x, peg(2).y - peg(2).s * 3, peg(2).s, 'brillo'); return cheer([T.dog], api); };
    return T;
  }
};

/* ================= ⚖️ BALANZA ================= */
B.balanza = {
  scene: 'balanza', assets: function () { return ['bal_base', 'bal_brazo', 'bal_plato', 'moneda'].map(V.srcP).concat([V.srcC('huesito')]); },
  create: function (L, api) {
    var T = { st: null, side: [], mode: 'pesar', ang: 0 }, coins = [], ASK = 'pesar';
    function geo() { var p = V.at(V.pts('S')), u = p.s * (V.port ? (V.W < 480 ? .96 : 1.05) : .78); return { x: p.x, y: p.y + (V.port ? u * .1 : u * .35), u: u, py: p.y + (V.port ? u * .1 : u * .35) - 3.3 * u, arm: 2.72 * u }; }
    function panPos(sd) { var g = geo(), a = T.ang * (sd < 0 ? -1 : 1); return { x: g.x + sd * g.arm * Math.cos(T.ang), y: g.py + Math.sin(T.ang) * sd * g.arm + 1.95 * g.u, tx: g.x + sd * g.arm * Math.cos(T.ang), ty: g.py + Math.sin(T.ang) * sd * g.arm, u: g.u }; }
    function csz() { return V.port ? Math.min(V.W / 7.2, 58) : Math.min(V.H * .1, 88); }
    function tray(i) { var per = V.port ? (L.n > 8 ? 6 : L.n === 9 ? 5 : Math.min(L.n, 5)) : L.n, r = Math.floor(i / per), inr = Math.min(per, L.n - r * per), z = csz() * 1.16, g = geo(); return { x: V.W / 2 + (i % per - (inr - 1) / 2) * z, y: V.port ? Math.min(g.y + z * (1.15 + r), V.H - 250 + r * z) : Math.min(g.y + z * .85, V.H - 118 - z * .1), s: csz() }; }
    function onPan(sd, j, n) { var p = panPos(sd), z = Math.min(csz() * .86, p.u * .62), per = n > 4 ? 3 : 2, r = Math.floor(j / per), inr = Math.min(per, n - r * per); return { x: p.x + (j % per - (inr - 1) / 2) * z * .98, y: p.y - z * .42 - r * z * .8, s: z }; }
    for (var i = 0; i < L.n; i++) { T.side.push(0); coins.push(V.add({ i: i, shadow: false, ht: 1, z: 300, draw: function (c, a, x, y, s) { if (a.gl) { c.save(); c.shadowColor = '#ffe246'; c.shadowBlur = 24; V.prop(c, 'moneda', x, y, s, 0, .5, .5); c.restore(); } V.prop(c, 'moneda', x, y, s, a.rot, .5, .5); V.text(c, String(a.i + 1), x, y + s * .03, s * (a.i > 8 ? .42 : .5), a.fake ? '#ff5a4a' : '#fff'); if (a.point) { var ai = V.img(V.srcU('mano')), aw = Math.max(34, s * .8); if (ai.ok) { c.save(); c.translate(x, y - s * .5 - aw * .5 - Math.abs(Math.sin(V.t * 5)) * aw * .25); c.rotate(Math.PI); c.drawImage(ai, -aw / 2, -aw / 2, aw, aw); c.restore(); } } } })); }
    function group(sd) { var o = []; T.side.forEach(function (x, i) { if (x === sd) o.push(i); }); return o; }
    function target(i) { var sd = T.side[i]; if (!sd) return tray(i); var g = group(sd); return onPan(sd, g.indexOf(i), g.length); }
    function snap() { coins.forEach(function (c, i) { var p = target(i); if (c.air) return; c.x = p.x; c.y = p.y; c.s = p.s; }); }
    function settle(ms) { return all(coins.map(function (c, i) { var p = target(i); if (Math.abs(c.x - p.x) + Math.abs(c.y - p.y) < 2 && c.s === p.s) return null; return V.hop(c, p, ms || 320, .7); })); }
    T.under = function (c) { var g = geo(), bw = A.p.bal_base[0] / A.p.bal_base[1]; V.prop(c, 'bal_base', g.x, g.y, 4.3 * g.u * bw); V.prop(c, 'bal_brazo', g.x, g.py, 2 * g.arm * 1.07, T.ang, .5, .5); [-1, 1].forEach(function (sd) { var p = panPos(sd), w = p.u * 2.3; c.save(); c.lineCap = 'round'; [-.42, .42].forEach(function (q) { c.beginPath(); c.moveTo(p.tx, p.ty); c.lineTo(p.x + q * w, p.y - p.u * .02); c.lineWidth = Math.max(5, p.u * .1); c.strokeStyle = '#1b0f33'; c.stroke(); c.lineWidth = Math.max(2, p.u * .045); c.strokeStyle = '#ffd978'; c.stroke(); }); c.restore(); V.prop(c, 'bal_plato', p.x, p.y, w, 0, .5, .34); }); };
    T.dog = V.add({ sp: 'huesito', flip: true }); if (window.HAT) T.dog.hat = window.HAT();
    function placeDog() { var h = V.at(V.pts('hu')); T.dog.hide = V.port; T.dog.x = Math.min(h.x, V.W - h.s); T.dog.y = h.y; T.dog.s = h.s; }
    T.sync = function (st, keep) { T.st = st; if (!keep) { T.side = T.side.map(function () { return 0; }); T.ang = 0; } T.mode = st.used >= L.max ? 'decir' : 'pesar'; coins.forEach(function (c) { c.up = 0; c.air = 0; c.dx = 0; c.fake = false; c.alpha = 1; }); placeDog(); snap(); T.clearHint(); api.refresh(); };
    T.layout = function () { placeDog(); snap(); };
    T.tap = function (i) {
      if (api.busy()) return; T.clearHint();
      if (T.mode === 'decir') return api.answer(i);
      T.side[i] = T.side[i] === 0 ? -1 : T.side[i] === -1 ? 1 : 0; api.play('coin', .35, .9 + Math.random() * .3); if (Math.abs(T.ang) > .001) level(); settle(); api.refresh();
    };
    function level() { var a = T.ang; return V.tw(300, function (t) { T.ang = a * (1 - t); snap(); }); }
    T.weigh = function () { if (api.busy()) return; var a = group(-1), b = group(1); if (!a.length || !b.length) { api.play('deny', .4); return api.toast('Poné monedas en los dos platos', 'Put coins on both pans'); } if (a.length !== b.length) { api.play('deny', .4); return api.toast('Poné la misma cantidad en cada plato', 'Put the same number on each pan'); } api.weigh(a, b); };
    T.put = function (a, b) { T.side = T.side.map(function (x, i) { return a.indexOf(i) >= 0 ? -1 : b.indexOf(i) >= 0 ? 1 : 0; }); api.play('coin', .35); return level().then(function () { return settle(420); }); };
    T.tilt = function (r) { var to = r === 0 ? 0 : r > 0 ? -.2 : .2, a = T.ang; api.play('creak', .35, 1.2); return V.tw(1500, function (t) { var k = Math.exp(-t * 4) * Math.cos(t * 16); T.ang = to + (a - to) * k + (to === 0 ? Math.sin(t * 14) * .09 * (1 - t) * (1 - t) : 0); snap(); }, 'l').then(function () { T.ang = to; snap(); api.play('lever', .4); }); };
    T.empty = function () { if (api.busy()) return; T.clearHint(); T.side = T.side.map(function () { return 0; }); level(); settle(); api.play('popsmall', .4); api.refresh(); };
    T.setMode = function (m) { T.mode = m; T.clearHint(); if (m === 'decir') { T.side = T.side.map(function () { return 0; }); level(); settle(); } api.refresh(); };
    T.actions = function () { if (T.mode === 'decir') { var o = []; if (T.st.used < L.max) o.push({ k: String(L.n + 1), es: 'Seguir pesando', en: 'Keep weighing', ic: 'volver', on: function () { T.setMode('pesar'); } }); return o; } var a = group(-1).length, b = group(1).length; return [{ k: '0', big: 1, off: !(a && a === b), es: 'Pesar', en: 'Weigh', ic: 'balanzaI', on: T.weigh }, { k: String(L.n + 1), es: '¡Ya sé cuál es!', en: 'I know which!', ic: 'pista', on: function () { T.setMode('decir'); } }]; };
    T.hint = function (adv) { T.clearHint(); if (adv.answer !== undefined) { coins[adv.answer].gl = coins[adv.answer].point = true; return; } T.put(adv.A, adv.B).then(function () { api.refresh(); }); };
    T.clearHint = function () { coins.forEach(function (c) { c.gl = false; c.point = false; }); };
    T.reveal = function (i) { coins[i].fake = true; coins[i].gl = true; V.puff(coins[i].x, coins[i].y, coins[i].s); return V.hop(coins[i], coins[i], 420, .8); };
    T.wrong = function (i) { V.shake(coins[i], 10); return V.wait(300); };
    T.hots = function () { coins.forEach(function (c, i) { V.hot({ k: String(i + 1), label: (api.lang() === 'en' ? 'Coin ' : 'Moneda ') + (i + 1), ic: 'P:moneda', box: function () { var s = Math.max(c.s, 38); return { x: c.x - s / 2, y: c.y - c.up - s / 2, w: s, h: s }; }, on: function () { T.tap(i); } }); }); };
    T.win = function () { V.hearts(V.W / 2, geo().y - geo().u * 2, geo().u, 'brillo'); return cheer([T.dog], api); };
    return T;
  }
};
})();
