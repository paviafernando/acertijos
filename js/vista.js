/* Acertijos — motor de pantalla: fondos, personajes animados, partículas y movimientos.
   Dibuja sólo sprites ya renderizados (img/). Sin ?. ni ?? por los navegadores viejos de las teles. */
(function () {
'use strict';
var A = window.ARTE, V = { actors: [], hots: [], parts: [], rips: [], bursts: [], speed: 1, tvk: false, W: 1, H: 1, t: 0, under: [], over: [] };
var ICO = window.ICO || {}; // (opcional) íconos embebidos
var cv, cx, dpr = 1, IM = {}, tws = [], last = 0, bgName = null, hotBox;
V.port = false;

/* ---------- imágenes ---------- */
V.img = function (src) { var i = IM[src]; if (!i) { i = IM[src] = new Image(); i.onload = function () { i.ok = true; if (i.cbs) i.cbs.forEach(function (f) { f(); }); i.cbs = null; }; i.onerror = function () { i.bad = true; if (i.cbs) i.cbs.forEach(function (f) { f(); }); i.cbs = null; }; i.src = src; } return i; };
V.load = function (list) { return Promise.all(list.map(function (s) { return new Promise(function (ok) { var i = V.img(s); if (i.ok || i.bad) ok(); else (i.cbs = i.cbs || []).push(ok); }); })); };
V.srcC = function (n) { return 'img/c/' + n + '.webp'; }; V.srcP = function (n) { return 'img/p/' + n + '.webp'; }; V.srcU = function (n) { var f = 'img/ui/' + n + '.webp'; return ICO[f] || f; };
V.bgSrc = function (n) { return 'img/bg/' + n + (V.port ? '_p' : '_l') + '.webp'; };

/* ---------- dibujar un personaje ---------- */
var FPS = { i: 6, w: 12, s: 8, j: 12, c: 4 };
function frame(m, an, t, prog) {
  var a = m.a[an] || m.a.i, n = a.length, f = FPS[an] || 6; if (an === 'i' && n === 2) f = 1.6;
  if (prog != null) return a[Math.min(n - 1, Math.floor(prog * n))];
  return a[Math.floor(t * f) % n];
}
// x,y = pies; s = píxeles por unidad
V.sprite = function (c, sp, an, t, x, y, s, flip, prog, sqx, sqy, rot) {
  var m = A.c[sp], im = V.img(V.srcC(sp)); if (!m || !im.ok) return;
  var q = frame(m, an, t, prog), k = m.u * s, sx = (q % m.cols) * m.w, sy = Math.floor(q / m.cols) * m.h;
  c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale((flip ? -1 : 1) * k * (sqx || 1), k * (sqy || 1));
  c.drawImage(im, sx, sy, m.w, m.h, -m.ax, -m.ay, m.w, m.h); c.restore();
};
V.prop = function (c, n, x, y, w, rot, ax, ay, alpha) { // ancla ax, ay en 0..1
  var im = V.img(V.srcP(n)); if (!im.ok) return; var h = w * im.naturalHeight / im.naturalWidth;
  c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (alpha != null) c.globalAlpha = alpha; c.drawImage(im, -w * (ax == null ? .5 : ax), -h * (ay == null ? 1 : ay), w, h); c.restore();
};
V.thumb = function (sp) { var f = 'img/t/' + sp + '.webp'; return ICO[f] || f; }; // miniatura para la interfaz

/* ---------- lienzo y acomodo ---------- */
V.init = function (canvas, hotEl) { cv = canvas; cx = cv.getContext('2d'); hotBox = hotEl; V.resize(); addEventListener('resize', function () { V.resize(); }); requestAnimationFrame(loop); };
V.resize = function () {
  var W = innerWidth, H = innerHeight; dpr = Math.min(window.devicePixelRatio || 1, 2); if (W * H > 1500000) dpr = Math.min(dpr, 1.25);
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px';
  var was = V.port; V.W = W; V.H = H; V.port = W < H * 1.02;
  if (bgName) V.img(V.bgSrc(bgName)); fit(); if (V.board && V.board.layout) V.board.layout(true); if (V.onresize) V.onresize(was !== V.port);
};
var M = { k: 1, ox: 0, oy: 0, w: 1, h: 1 };
function fit() { // el fondo cubre toda la pantalla
  var iw = V.port ? 900 : 1600, ih = V.port ? 1600 : 900, k = Math.max(V.W / iw, V.H / ih); M.w = iw * k; M.h = ih * k; M.ox = (V.W - M.w) / 2; M.oy = (V.H - M.h) * (V.port ? .5 : .82);
}
V.scene = function (n) { bgName = n; fit(); return V.load([V.bgSrc(n)]); };
V.pts = function (name, scene) { var s = A.s[scene || bgName]; s = s && s[V.port ? 'P' : 'L']; return s ? s[name] : null; };
// punto del escenario → pantalla { x, y, s }
V.at = function (p) { return { x: M.ox + p[0] * M.w, y: M.oy + p[1] * M.h, s: p[2] * M.h }; };
V.lerp = function (a, b, t) { return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, s: a.s + (b.s - a.s) * t }; };

/* ---------- movimientos ---------- */
var EZ = V.ez = { io: function (t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }, o: function (t) { return 1 - Math.pow(1 - t, 3); }, l: function (t) { return t; }, back: function (t) { var c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); } };
V.tw = function (ms, fn, ez) { return new Promise(function (ok) { tws.push({ t: 0, d: Math.max(1, ms), fn: fn, ez: EZ[ez || 'io'], ok: ok, gen: V.gen }); fn(0); }); };
V.gen = 0;
V.stopAll = function () { V.gen++; tws = []; };       // corta todas las animaciones en curso
V.wait = function (ms) { return V.tw(ms, function () {}, 'l'); };
V.hop = function (a, to, ms, h) { // salto con aplaste
  var f = { x: a.x, y: a.y, s: a.s }; ms = ms || 420; a.air = 1;
  return V.tw(ms, function (t) { a.x = f.x + (to.x - f.x) * t; a.y = f.y + (to.y - f.y) * t; a.s = f.s + (to.s - f.s) * t; a.up = Math.sin(t * Math.PI) * (h == null ? .9 : h) * a.s; a.sqy = t < .12 ? .86 : t > .9 ? .88 : 1.05; a.sqx = 2 - a.sqy; a.prog = a.jump ? t : null; }, 'l').then(function () { a.up = 0; a.sqx = a.sqy = 1; a.air = 0; a.prog = null; });
};
V.walk = function (a, to, ms) { var f = { x: a.x, y: a.y, s: a.s }, was = a.an; a.an = 'w'; return V.tw(ms || 500, function (t) { a.x = f.x + (to.x - f.x) * t; a.y = f.y + (to.y - f.y) * t; a.s = f.s + (to.s - f.s) * t; }, 'l').then(function () { a.an = was === 'w' ? 'i' : was; }); };
V.shake = function (a, n) { var x = a.dx || 0; return V.tw(380, function (t) { a.dx = x + Math.sin(t * Math.PI * (n || 6)) * 7 * (1 - t); }, 'l').then(function () { a.dx = x; }); };
V.quake = 0;

/* ---------- actores ---------- */
V.add = function (o) { var a = { x: 0, y: 0, s: 50, k: 1, an: 'i', flip: false, up: 0, sqx: 1, sqy: 1, alpha: 1, t0: Math.random() * 3, shadow: true, z: 0 }; for (var k in o) a[k] = o[k]; V.actors.push(a); return a; };
V.clear = function () { V.stopAll(); V.actors = []; V.parts = []; V.rips = []; V.bursts = []; V.under = []; V.over = []; V.hots.forEach(function (h) { if (h.el.parentNode) h.el.parentNode.removeChild(h.el); }); V.hots = []; V.board = null; };

/* ---------- botones invisibles sobre los personajes (dedo, foco, números y mandos) ---------- */
V.hot = function (o) { // { k, label, sp|ic, box: fn -> {x,y,w,h}, on: fn }
  var b = document.createElement('button'); b.className = 'hot'; if (o.k != null) b.dataset.k = o.k; b.setAttribute('aria-label', o.label || ''); if (o.sp) b.dataset.sp = o.sp; if (o.ic) b.dataset.ic = o.ic; b.dataset.txt = o.label || '';
  b.addEventListener('click', function (e) { e.stopPropagation(); if (!b.disabled) o.on(); }); hotBox.appendChild(b); o.el = b; V.hots.push(o); return o;
};
function placeHots() {
  for (var i = 0; i < V.hots.length; i++) {
    var h = V.hots[i], r = h.box(), e = h.el, key = Math.round(r.x) + ',' + Math.round(r.y) + ',' + Math.round(r.w) + ',' + Math.round(r.h);
    if (key !== h.key) { h.key = key; e.style.left = Math.round(r.x) + 'px'; e.style.top = Math.round(r.y) + 'px'; e.style.width = Math.round(r.w) + 'px'; e.style.height = Math.round(r.h) + 'px'; }
  }
}
V.boxOf = function (a) { var m = A.c[a.sp], s = a.s * a.k, h = m ? m.ht * s : s, w = Math.max(m ? m.w * m.u * s * .72 : s, 44); h = Math.max(h, 44); return { x: a.x + (a.dx || 0) - w / 2, y: a.y - a.up - h, w: w, h: h * 1.04 }; };

/* ---------- partículas ---------- */
V.splash = function (x, y, n, s, col) { for (var i = 0; i < n; i++) V.parts.push({ k: 'd', x: x + (Math.random() - .5) * s, y: y, vx: (Math.random() - .5) * s * 3, vy: -Math.random() * s * 4 - s, g: s * 12, r: s * (.05 + Math.random() * .08), l: .7, t: 0, c: col || (Math.random() < .5 ? '#d8f3ff' : '#8fdcff') }); };
V.puff = function (x, y, s) { for (var i = 0; i < 14; i++) { var a = i / 14 * 6.28; V.parts.push({ k: 'p', x: x, y: y, vx: Math.cos(a) * s * 1.6, vy: Math.sin(a) * s * 1.2, g: -s * .4, r: s * (.22 + Math.random() * .2), l: .6, t: 0, c: '#fff' }); } };
V.hearts = function (x, y, s, ic) { for (var i = 0; i < 7; i++) V.parts.push({ k: 'i', ic: ic || 'corazon', x: x + (Math.random() - .5) * s * 1.6, y: y, vx: (Math.random() - .5) * s * .6, vy: -s * (1 + Math.random()), g: 0, r: s * .32, l: 1.5, t: -Math.random() * .4, c: '' }); };
V.ripple = function (x, y, s) { V.rips.push({ x: x, y: y, s: s, t: 0 }); };
// ¡ÑAM! estilo historieta
V.burst = function (txt, x, y, s, col) { V.bursts.push({ txt: txt, x: Math.max(s * 1.6, Math.min(V.W - s * 1.6, x)), y: y, s: s, t: 0, c: col || '#ffd23f', r: (Math.random() - .5) * .25 }); };

/* ---------- texto con contorno ---------- */
V.text = function (c, s, x, y, px, fill, al) { c.font = '400 ' + px + 'px "Luckiest Guy","Fredoka",sans-serif'; c.textAlign = al || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = Math.max(3, px * .2); c.strokeStyle = '#1b0f33'; c.strokeText(s, x, y); c.fillStyle = fill || '#fff'; c.fillText(s, x, y); };
V.badge = function (c, s, x, y, px, bg, fg) { c.font = '700 ' + px + 'px "Fredoka",sans-serif'; var w = Math.max(c.measureText(s).width + px * .8, px * 1.5), h = px * 1.45, r = h / 2; c.beginPath(); c.moveTo(x - w / 2 + r, y - h / 2); c.arcTo(x + w / 2, y - h / 2, x + w / 2, y + h / 2, r); c.arcTo(x + w / 2, y + h / 2, x - w / 2, y + h / 2, r); c.arcTo(x - w / 2, y + h / 2, x - w / 2, y - h / 2, r); c.arcTo(x - w / 2, y - h / 2, x + w / 2, y - h / 2, r); c.closePath(); c.fillStyle = bg || '#fff'; c.fill(); c.lineWidth = Math.max(2.5, px * .15); c.strokeStyle = '#1b0f33'; c.stroke(); c.fillStyle = fg || '#1b0f33'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y + px * .06); };

/* ---------- cuadro a cuadro ---------- */
var hidden = false; V.pause = function (v) { hidden = v; };
function loop(now) {
  requestAnimationFrame(loop); var dt = Math.min(.05, (now - last) / 1000); last = now; if (hidden) return; V.t += dt;
  var list = tws; tws = []; var keep = [];
  for (var i = 0; i < list.length; i++) { var w = list[i]; if (w.gen !== V.gen) continue; w.t += dt * 1000 * V.speed; var p = Math.min(1, w.t / w.d); w.fn(w.ez(p)); if (p < 1) keep.push(w); else w.ok(); }
  tws = keep.concat(tws);
  draw(dt); if (V.hots.length) placeHots();
}
function draw(dt) {
  cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = 'high';
  if (!bgName) { cx.clearRect(0, 0, V.W, V.H); return; }
  var im = V.img(V.bgSrc(bgName)); var q = V.quake > 0 ? (V.quake -= dt, Math.sin(V.t * 70) * 5 * Math.min(1, V.quake * 3)) : 0;
  cx.save(); cx.translate(q, q * .5);
  if (im.ok) cx.drawImage(im, M.ox - 6, M.oy - 6, M.w + 12, M.h + 12); else { cx.fillStyle = '#2a2f7a'; cx.fillRect(0, 0, V.W, V.H); }
  if (V.princess) { cx.save(); cx.globalAlpha = .2; cx.fillStyle = '#ff5fb8'; cx.fillRect(0, 0, V.W, V.H); cx.restore(); }
  if (V.board && V.board.under) V.board.under(cx, dt);
  V.under.forEach(function (f) { f(cx, dt); });
  V.rips = V.rips.filter(function (r) { r.t += dt; if (r.t > 1.4) return false; cx.save(); cx.globalAlpha = (1 - r.t / 1.4) * .75; cx.strokeStyle = '#e6fbff'; cx.lineWidth = Math.max(1.5, r.s * .05); cx.beginPath(); cx.ellipse(r.x, r.y, r.s * (.3 + r.t * 1.1), r.s * (.12 + r.t * .38), 0, 0, 6.29); cx.stroke(); cx.restore(); return true; });
  var L = V.actors.slice().sort(function (a, b) { return (a.y + a.z) - (b.y + b.z); });
  L.forEach(function (a) {
    if (a.alpha <= 0 || a.hide) return; var s = a.s * a.k, x = a.x + (a.dx || 0);
    if (a.draw) { cx.save(); cx.globalAlpha = a.alpha; a.draw(cx, a, x, a.y - a.up, s); cx.restore(); return; }
    if (a.shadow) { cx.save(); cx.globalAlpha = .28 * a.alpha * (a.up ? .6 : 1); cx.fillStyle = '#08121f'; cx.beginPath(); cx.ellipse(x, a.y - s * .02, s * (a.shw || .55), s * .15, 0, 0, 6.29); cx.fill(); cx.restore(); }
    if (a.glow) { cx.save(); var gr = cx.createRadialGradient(x, a.y - s * .1, 2, x, a.y - s * .1, s * 1.05); gr.addColorStop(0, a.glow); gr.addColorStop(1, 'rgba(255,255,255,0)'); cx.globalAlpha = .75 + .25 * Math.sin(V.t * 6); cx.fillStyle = gr; cx.beginPath(); cx.ellipse(x, a.y - s * .06, s * 1.05, s * .42, 0, 0, 6.29); cx.fill(); cx.restore(); }
    cx.save(); cx.globalAlpha = a.alpha; var br = a.air ? 1 : 1 + Math.sin((V.t + a.t0) * 2.6) * .012;
    V.sprite(cx, a.sp, a.an, V.t + a.t0, x, a.y - a.up, s, a.flip, a.prog, a.sqx, a.sqy * br, a.rot); cx.restore();
    if (a.hat) { var m = A.c[a.sp], hh = m.ht * s * a.sqy, hi = V.img(V.srcU(a.hat.ic)); if (hi.ok) { var hw = s * a.hat.w, hx = x + (a.flip ? -1 : 1) * a.hat.x * s; cx.save(); cx.translate(hx, a.y - a.up - hh * a.hat.y); cx.rotate((a.flip ? -1 : 1) * (a.hat.r || 0)); cx.drawImage(hi, -hw / 2, -hw / 2, hw, hw); cx.restore(); } }
  });
  L.forEach(function (a) { // carteles y flechas, siempre arriba
    if (a.hide || a.alpha <= 0) return; var m = a.sp ? A.c[a.sp] : null, s = a.s * a.k, top = a.y - a.up - (m ? m.ht : (a.ht || 1)) * s;
    if (a.tag) V.badge(cx, a.tag, a.x + (a.dx || 0), top - Math.max(10, s * .12), Math.max(13, Math.min(26, a.s * .3)), a.tagBg, a.tagFg);
    if (a.point) { var ai = V.img(V.srcU('mano')), aw = Math.max(36, Math.min(80, a.s * .8)); if (ai.ok) { cx.save(); cx.translate(a.x + (a.dx || 0), top - aw * .55 - Math.abs(Math.sin(V.t * 5)) * aw * .3); cx.rotate(Math.PI); cx.drawImage(ai, -aw / 2, -aw / 2, aw, aw); cx.restore(); } }
  });
  if (V.board && V.board.over) V.board.over(cx, dt); V.over.forEach(function (f) { f(cx, dt); });
  V.parts = V.parts.filter(function (p) {
    p.t += dt; if (p.t < 0) return true; if (p.t > p.l) return false; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; var o = 1 - p.t / p.l; cx.save(); cx.globalAlpha = p.k === 'p' ? o * .85 : Math.min(1, o * 2);
    if (p.k === 'i') { var i2 = V.img(V.srcU(p.ic)); if (i2.ok) cx.drawImage(i2, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); } else { cx.fillStyle = p.c; cx.beginPath(); cx.arc(p.x, p.y, p.r * (p.k === 'p' ? 1 + p.t * 1.5 : 1), 0, 6.29); cx.fill(); } cx.restore(); return true;
  });
  V.bursts = V.bursts.filter(function (b) {
    b.t += dt; if (b.t > 1.35) return false; var g = b.t < .14 ? b.t / .14 * 1.25 : b.t < .24 ? 1.25 - (b.t - .14) * 2.5 : 1, o = b.t > 1.1 ? (1.35 - b.t) / .25 : 1; cx.save(); cx.globalAlpha = o; cx.translate(b.x, b.y); cx.rotate(b.r); cx.scale(g, g);
    var R = b.s * 1.7, n = 13; cx.beginPath(); for (var i = 0; i < n * 2; i++) { var a = i / n * Math.PI, r = i % 2 ? R * .68 : R * (1 + .12 * Math.sin(i * 7)); cx.lineTo(Math.cos(a) * r * 1.18, Math.sin(a) * r * .8); } cx.closePath(); cx.fillStyle = b.c; cx.fill(); cx.lineWidth = b.s * .13; cx.lineJoin = 'round'; cx.strokeStyle = '#1b0f33'; cx.stroke();
    var px = b.s * .95; cx.font = '400 ' + px + 'px "Luckiest Guy",sans-serif'; var tw = cx.measureText(b.txt).width; if (tw > R * 1.7) px *= R * 1.7 / tw; V.text(cx, b.txt, 0, px * .06, px, '#ff3d2e'); cx.restore(); return true;
  });
  cx.restore();
}
window.V = V;
})();
