/* Acertijos — pantallas, partida, pistas, solución, premios, turnos, tele y celulares.
   Sitio estático. Sin ?. ni ?? para que ande en navegadores viejos de tele. */
'use strict';
(function () {
var V = window.V, E = window.ENG, B = window.MESAS, LVS = window.LV.LEVELS, WS = window.LV.WORLDS, T = window.TX, D = window.DICHOS;
var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
var rnd = function (n) { return Math.floor(Math.random() * n); }, pick = function (a) { return a[rnd(a.length)]; };
var QS = new URLSearchParams(location.search), HUB = (QS.get('hub') || '').replace(/\D/g, '').slice(0, 4) || null, HUB_URL = 'https://pf-juegos.vercel.app', PREFIX = 'acertijos-pf-', TVQ = QS.has('tv') || !!HUB;
var ui = function (n, c) { return '<img class="ic' + (c ? ' ' + c : '') + '" src="' + V.srcU(n) + '" alt="" draggable="false">'; };
var AV = ['zorro', 'conejo', 'unicornio', 'gato', 'perro', 'panda', 'rana', 'leon', 'mono', 'pinguino', 'tigre', 'oso', 'koala', 'pulpo', 'dino', 'abeja'];
var EMO = { '🦊': 'zorro', '🐰': 'conejo', '🦄': 'unicornio', '🐱': 'gato', '🐶': 'perro', '🐼': 'panda', '🐸': 'rana', '🦁': 'leon', '🐵': 'mono', '🐧': 'pinguino', '🐯': 'tigre', '🐻': 'oso', '🐨': 'koala', '🐙': 'pulpo', '🦖': 'dino', '🐝': 'abeja' };
var avH = function (a) { return AV.indexOf(a) >= 0 ? '<img src="' + V.srcU('a_' + a) + '" alt="" draggable="false">' : EMO[a] ? '<img src="' + V.srcU('a_' + EMO[a]) + '" alt="">' : '<span class="emo">' + esc(a || '🙂') + '</span>'; };

/* ================= ESTADO ================= */
var KEY = 'acertijos-v1', S = (function () { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })();
var defs = { profiles: {}, roster: [], ui: 'es', princess: false, sfx: true, music: true, auto: false, openAll: false, turns: false };
Object.keys(defs).forEach(function (k) { if (S[k] === undefined) S[k] = defs[k]; });
var save = function () { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
(function () { var q = QS.get('lang'); try { if (!q && !localStorage.getItem(KEY)) q = localStorage.getItem('pf-lang'); } catch (e) {} if (q === 'es' || q === 'en' || q === 'both') S.ui = q; })();
function newProfile(name, av, id) { id = id || 'p' + Date.now().toString(36) + rnd(999); if (!S.profiles[id]) S.profiles[id] = { id: id, name: name, av: av, coins: 0, stars: {}, seen: {}, best: {}, hats: [], hat: null }; else { S.profiles[id].name = name; S.profiles[id].av = av; } return S.profiles[id]; }
var roster = function () { return S.roster.map(function (i) { return S.profiles[i]; }).filter(Boolean); }, lead = function () { return roster()[0] || null; };
var byId = {}; LVS.forEach(function (l) { byId[l.id] = l; });
var ofWorld = function (w) { return LVS.filter(function (l) { return l.w === w; }); };
function starsOf(p, list) { var n = 0; if (p) list.forEach(function (l) { n += p.stars[l.id] || 0; }); return n; }

/* ================= IDIOMA ================= */
var main = function () { return S.ui === 'en' ? 'en' : 'es'; };
var fmt = function (s, v) { return String(s).replace(/\{(\w+)\}/g, function (m, k) { return v && v[k] != null ? v[k] : m; }); };
var tx = function (k, v) { return fmt(T[k][main() === 'en' ? 1 : 0], v); };
function pairH(p, v) { var a = esc(fmt(p[main() === 'en' ? 1 : 0], v)); return S.ui === 'both' ? a + '<span class="tb">' + esc(fmt(p[1], v)) + '</span>' : a; }
var tt = function (k, v) { return pairH(T[k], v); };
// en modo princesa, el granjero es una princesa
function P(p) { if (!S.princess) return p; return [p[0].replace(/\bEl granjero\b/g, 'La princesa').replace(/\bel granjero\b/g, 'la princesa').replace(/\bentra él\b/g, 'entra ella').replace('princesa cruza solo', 'princesa cruza sola'), p[1].replace(/\bfarmer\b/g, 'princess').replace(/\bhis\b/g, 'her').replace(/\bhim\b/g, 'her').replace(/\bcrosses alone\? Look/, 'crosses alone? Look')]; }

/* ================= AVISOS Y PAPELITOS ================= */
var toastT; function toast(h, ms) { var e = $('#toast'); e.innerHTML = h; e.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function () { e.classList.remove('show'); }, ms || 2300); }
var fx = $('#fx'), fxc = fx.getContext('2d'), parts = [], fxOn = false;
function fxSize() { fx.width = innerWidth; fx.height = innerHeight; } fxSize(); addEventListener('resize', fxSize);
function confetti(n, x, y) { var cs = S.princess ? ['#ff7ac6', '#fff066', '#fff', '#c58bff', '#ffc6ec'] : ['#ffd23f', '#ff4fa3', '#2fd27a', '#3fa7ff', '#b06ae0', '#ff8a3d']; for (var i = 0; i < n; i++) parts.push({ x: x == null ? innerWidth / 2 : x, y: y == null ? innerHeight * .32 : y, vx: (Math.random() - .5) * 15, vy: -Math.random() * 13 - 3, s: 6 + Math.random() * 8, c: pick(cs), r: Math.random() * 6, vr: (Math.random() - .5) * .4, life: 90 + rnd(50) }); if (!fxOn) { fxOn = true; requestAnimationFrame(fxTick); } }
function fxTick() { fxc.clearRect(0, 0, fx.width, fx.height); parts = parts.filter(function (p) { return p.life-- > 0 && p.y < fx.height + 30; }); parts.forEach(function (p) { p.vy += .35; p.x += p.vx; p.y += p.vy; p.vx *= .99; p.r += p.vr; fxc.save(); fxc.translate(p.x, p.y); fxc.rotate(p.r); fxc.fillStyle = p.c; fxc.globalAlpha = Math.min(1, p.life / 30); fxc.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); fxc.restore(); }); if (parts.length) requestAnimationFrame(fxTick); else { fxOn = false; fxc.clearRect(0, 0, fx.width, fx.height); } }

/* ================= SONIDO, MÚSICA Y NARRADOR ================= */
var AC = null, BUF = {}, SFX = ['tap', 'pop', 'popsmall', 'coin', 'combo', 'fail', 'sparkle', 'sparklebig', 'star', 'start', 'whoosh', 'applause', 'confetti', 'fireworks', 'toggle', 'sting', 'splash', 'creak', 'step1', 'step2', 'lever', 'unlock', 'deny'];
function ac() { try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) {} if (AC && !BUF._l) { BUF._l = 1; SFX.forEach(function (n) { fetch('sfx/' + n + '.mp3').then(function (r) { return r.arrayBuffer(); }).then(function (b) { return new Promise(function (ok, ko) { AC.decodeAudioData(b, ok, ko); }); }).then(function (d) { BUF[n] = d; }).catch(function () {}); }); } if (wantM) music(wantM); return AC; }
function play(n, vol, rate) { if (!S.sfx || !AC || !BUF[n]) return; try { var s = AC.createBufferSource(), g = AC.createGain(); s.buffer = BUF[n]; s.playbackRate.value = rate || 1; g.gain.value = vol == null ? .5 : vol; s.connect(g); g.connect(AC.destination); s.start(); } catch (e) {} }
var ME = null, curM = null, wantM = null;
function music(n) { // un solo reproductor: en iPhone queda habilitado con el primer toque
  wantM = n; if (!AC) return; if (!S.music || document.hidden) n = null; if (!n) { if (ME) ME.pause(); curM = null; return; } if (n === curM && ME && !ME.paused) return;
  if (!ME) { ME = new Audio(); ME.loop = true; } if (curM !== n) ME.src = 'music/' + n + '.mp3'; curM = n; ME.volume = talking ? .06 : .24; var p = ME.play(); if (p && p.catch) p.catch(function () { curM = null; });
}
var talking = false, voz = null, vozId = 0, lastSaid = null;
function duck() { if (ME) ME.volume = talking ? .06 : .24; $$('.spk').forEach(function (b) { b.classList.toggle('on', talking); }); }
function hush() { vozId++; if (voz) { try { voz.onended = null; voz.stop(); } catch (e) {} voz = null; } talking = false; duck(); }
var PK = {}, VX = window.VOCES;
function pack(l, p) { var f = l + '-' + p; if (!PK[f]) PK[f] = fetch('voz/' + f + '.mp3').then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(function () { delete PK[f]; return null; }); return PK[f]; }
function clip(k, l, id) { // cada frase es un pedacito del archivo de su mundo
  if (S.princess && VX[l][k + '_p']) k += '_p'; var x = VX[l][k]; if (!x || !AC) return Promise.resolve(false);
  return pack(l, x[0]).then(function (b) { if (!b || id !== vozId) return false; return new Promise(function (ok) { AC.decodeAudioData(b.slice(x[1], x[1] + x[2]), function (d) { if (id !== vozId) return ok(false); var s = AC.createBufferSource(), g = AC.createGain(); g.gain.value = 1.15; s.buffer = d; s.connect(g); g.connect(AC.destination); voz = s; s.onended = function () { ok(true); }; s.start(); }, function () { ok(false); }); }); });
}
function say(k, langs) { hush(); var id = vozId; lastSaid = k; langs = langs || (S.ui === 'both' ? ['es', 'en'] : [main()]); talking = true; duck(); var i = 0; return (function nx() { if (id !== vozId) return; if (i >= langs.length) { talking = false; duck(); return; } return clip(k, langs[i++], id).then(function () { if (id === vozId) return new Promise(function (r) { setTimeout(r, 200); }).then(nx); }); })(); }
function sayOther() { if (!lastSaid) return toast(tt('listen')); toast(main() === 'en' ? '🇦🇷 Español' : '🇬🇧 English', 1200); say(lastSaid, [main() === 'en' ? 'es' : 'en']); }
var vib = function (p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} };
function slugMal(es) { return 'mal_' + es.toLowerCase().normalize('NFD').replace(/[^a-z ]/g, '').trim().split(' ').slice(0, 9).join('-'); }

/* ================= NAVEGACIÓN ================= */
var cur = 'start', G = null, wid = null, ovR = null;
function show(id) {
  cur = id; $$('.screen').forEach(function (s) { s.classList.toggle('hidden', s.id !== id); }); document.body.dataset.s = id;
  $('#homeI').src = V.srcU(id === 'start' ? 'inicio' : id === 'game' ? 'pausa' : 'volver'); $('#homeBtn').classList.toggle('hidden', id === 'start' && !HUB); $('#shade').className = id === 'start' ? 'lite' : id === 'game' ? 'none' : ''; $('#scan').classList.toggle('hidden', id !== 'game');
  if (id !== 'game') music('menu'); var s = $('#' + id); if (s) s.scrollTop = 0; numberize(); cast();
}
function rerender() { prefs(); if (cur === 'start') rStart(); else if (cur === 'worlds') rWorlds(); else if (cur === 'levels') rLevels(); else if (cur === 'opts') rOpts(); else if (cur === 'hats') rHats(); else if (cur === 'game' && G) { hud(); if (G.L.type === 'quien') rQuien(); relabel(); } if (ovR) ovR(); numberize(); cast(); }
function prefs() { document.body.classList.toggle('princess', !!S.princess); V.princess = !!S.princess; document.body.classList.toggle('both', S.ui === 'both'); document.documentElement.lang = main(); $$('#langSeg button').forEach(function (b) { if (b.dataset.lang) b.classList.toggle('on', b.dataset.lang === S.ui); }); $('#princessBtn').classList.toggle('on', !!S.princess); $('#soundI').src = V.srcU(S.sfx || S.music ? 'sonido' : 'mudo'); document.title = main() === 'en' ? 'Brainy Riddles' : 'Acertijos'; }
function setLang(l, silent) { if (l === S.ui) return; S.ui = l; save(); try { localStorage.setItem('pf-lang', l); } catch (e) {} play('toggle', .4); var tk = talking && lastSaid; rerender(); sendAll({ t: 'lang', lang: l }); if (tk) say(tk); if (!silent) toast(l === 'es' ? '🇦🇷 Español' : l === 'en' ? '🇬🇧 English' : '🔁 Español + English', 1300); }
function goHome() { if (!$('#ov').classList.contains('hidden')) { if (G && G.lockOv) return; return closeOv(); } if (cur === 'game') return openPause(); if (cur === 'levels') return openWorlds(); if (cur === 'start') { if (HUB) goHub(); return; } rStart(); show('start'); menuScene(); }

/* ---------- números del control ---------- */
function layer() { return $('#ov').classList.contains('hidden') ? null : $('#ov'); }
function scopes() { var o = layer(); if (o) return [o]; return cur === 'game' ? [$('#game'), $('#hots')] : [$('#' + cur)]; }
function vis(e) { return e.offsetParent !== null || (e.classList.contains('hot') && cur === 'game'); }
function numberize() { var used = {}, els = []; scopes().forEach(function (sc) { if (sc) $$('[data-k]', sc).forEach(function (e) { used[e.dataset.k] = 1; els.push(e); }); }); var n = 1; scopes().forEach(function (sc) { if (sc) $$('.nk:not([data-k])', sc).forEach(function (e) { while (used[n]) n++; e.dataset.k = n; used[n] = 1; els.push(e); }); }); els.forEach(function (e) { var b = e.querySelector('.kb'); if (!b) { b = document.createElement('span'); b.className = 'kb'; e.appendChild(b); } if (b.textContent !== e.dataset.k) b.textContent = e.dataset.k; }); }
function pressK(k) { var c = []; scopes().forEach(function (sc) { if (sc) c = c.concat($$('[data-k="' + k + '"]', sc)); }); var el = c.filter(function (e) { return vis(e) && !e.disabled; })[0]; if (!el) return false; el.classList.add('focus'); setTimeout(function () { el.classList.remove('focus'); }, 250); el.click(); return true; }
function maxK() { var m = 0; scopes().forEach(function (sc) { if (sc) $$('[data-k]', sc).forEach(function (e) { if (vis(e)) m = Math.max(m, +e.dataset.k || 0); }); }); return m; }
var dBuf = '', dT = null;
document.addEventListener('keydown', function (e) {
  ac(); var tag = (e.target && e.target.tagName) || ''; if (tag === 'INPUT') { if (e.key === 'Enter') { var b0 = $('#ov [data-k="0"]'); if (b0) b0.click(); } return; }
  var kc = e.keyCode, d = null; if (kc >= 48 && kc <= 57) d = kc - 48; else if (kc >= 96 && kc <= 105) d = kc - 96;
  if (d !== null) { e.preventDefault(); if (!document.body.classList.contains('tvk')) { document.body.classList.add('tvk'); numberize(); }
    if (maxK() >= 10) { dBuf += d; clearTimeout(dT); if (dBuf.length >= 2) { var k2 = String(+dBuf); dBuf = ''; if (!pressK(k2)) pressK(String(d)); } else if (d === 0) { dBuf = ''; pressK('0'); } else dT = setTimeout(function () { var k1 = dBuf; dBuf = ''; pressK(k1); }, 800); } else pressK(String(d)); return; }
  if (kc === 403) return setLang('es'); if (kc === 404) return setLang('en'); if (kc === 405) return setLang('both'); if (kc === 406) return sayOther();
  if (e.key === 'Escape' || e.key === 'Backspace' || e.key === 'GoBack' || kc === 10009 || kc === 461) { e.preventDefault(); return goHome(); }
  if (e.key.indexOf('Arrow') === 0) { e.preventDefault(); return moveFocus(e.key.slice(5)); }
  if (e.key === 'Enter' || e.key === ' ') { if (document.activeElement && document.activeElement !== document.body && document.activeElement.tagName === 'BUTTON') return; e.preventDefault(); pressK('0'); }
  if (e.key === 'l' || e.key === 'L') setLang(S.ui === 'es' ? 'en' : S.ui === 'en' ? 'both' : 'es');
});
function moveFocus(d) { // flechas: salta al botón más cercano en esa dirección
  var L = []; scopes().forEach(function (sc) { if (sc) L = L.concat($$('button', sc)); }); L = L.filter(function (e) { return vis(e) && !e.disabled; }); if (!L.length) return; var a = document.activeElement, ra; if (L.indexOf(a) < 0) { L[0].focus(); return; } ra = a.getBoundingClientRect(); var x = ra.left + ra.width / 2, y = ra.top + ra.height / 2, best = null, bs = 1e9;
  L.forEach(function (e) { if (e === a) return; var r = e.getBoundingClientRect(), dx = r.left + r.width / 2 - x, dy = r.top + r.height / 2 - y, f = d === 'Left' ? -dx : d === 'Right' ? dx : d === 'Up' ? -dy : dy, o = d === 'Left' || d === 'Right' ? Math.abs(dy) : Math.abs(dx); if (f < 6) return; var s = f + o * 2.2; if (s < bs) { bs = s; best = e; } }); if (best) { best.focus(); if (best.scrollIntoView && !best.classList.contains('hot')) best.scrollIntoView({ block: 'nearest' }); }
}
if (TVQ) document.body.classList.add('tvk');

/* ---------- pantalla completa ---------- */
var fsEl = function () { return document.fullscreenElement || document.webkitFullscreenElement; }, touch = matchMedia('(pointer:coarse)').matches;
var alone = matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: standalone)').matches || navigator.standalone, framed = window.top !== window.self;
function enterFS() { var de = document.documentElement, f = de.requestFullscreen || de.webkitRequestFullscreen; if (f) { try { var p = f.call(de); if (p && p.catch) p.catch(function () {}); } catch (e) {} } else if (/iPhone|iPad|iPod/.test(navigator.userAgent)) toast(main() === 'en' ? 'On iPhone: Share, then "Add to Home Screen"' : 'En iPhone: Compartir y "Agregar a inicio"', 4200); }
$('#fsBtn').onclick = function () { ac(); if (fsEl()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); else enterFS(); };
function syncFS() { $('#fsBtn').classList.toggle('on', !!fsEl()); } document.addEventListener('fullscreenchange', syncFS); document.addEventListener('webkitfullscreenchange', syncFS); if (alone) $('#fsBtn').classList.add('hidden');

/* ---------- ventanas ---------- */
function openOv(fn, cls) { $('#toast').classList.remove('show'); ovR = function () { $('#ov').innerHTML = '<div class="panel ' + (cls || '') + '">' + fn() + '</div>'; thumbs(); numberize(); cast(); }; $('#ov').classList.remove('hidden'); ovR(); }
function closeOv() { hush(); $('#ov').classList.add('hidden'); $('#ov').innerHTML = ''; ovR = null; if (G) G.lockOv = false; numberize(); cast(); if (G && G.after) { var f = G.after; G.after = null; f(); } }
function btn(a, k, h, o) { o = o || {}; return '<button class="' + (o.c || 'btn') + (o.nk ? ' nk' : '') + '" data-act="' + a + '"' + (k != null ? ' data-k="' + k + '"' : '') + (o.d || '') + '>' + (o.i ? ui(o.i) : '') + '<span class="bt">' + h + '</span></button>'; }
function starRow(n, c) { var h = '<span class="stars ' + (c || '') + '">'; for (var i = 0; i < 3; i++) h += '<img src="' + V.srcU('estrella') + '" class="' + (i < n ? '' : 'off') + '" alt="">'; return h + '</span>'; }
// <img data-sp="lobo"> se completa con la miniatura del sprite
function thumbs() { $$('img[data-sp]').forEach(function (i) { var u = V.thumb(i.dataset.sp); if (i.getAttribute('src') !== u) i.src = u; }); }
function sp(n, c) { if (n === 'planta') return '<img class="' + (c || '') + '" src="' + V.srcP('planta') + '" alt="">'; if (n === 'granjero' && S.princess) n = 'princesa'; return '<img class="' + (c || '') + '" data-sp="' + n + '" alt="">'; }

/* ================= INICIO ================= */
var HATS = [['galera', 60, 'Galera', 'Top hat', { x: .5, y: 1.13, w: .62, r: .16 }], ['gorra', 40, 'Gorra', 'Cap', { x: .55, y: 1.04, w: .68, r: .1 }], ['graduado', 90, 'Birrete', 'Graduation cap', { x: .5, y: 1.08, w: .8, r: .08 }], ['sombrero', 70, 'Capelina', 'Sun hat', { x: .5, y: 1.08, w: .82, r: .1 }], ['casco', 80, 'Casco', 'Helmet', { x: .52, y: 1.05, w: .7, r: .1 }], ['coronaI', 150, 'Corona', 'Crown', { x: .5, y: 1.12, w: .6, r: .14 }], ['mono', 50, 'Moño', 'Bow', { x: .3, y: 1.04, w: .5, r: -.2 }], ['lentes', 100, 'Anteojos', 'Sunglasses', { x: .62, y: .84, w: .74, r: .06 }], ['hada', 120, 'Varita', 'Wand', { x: .88, y: .5, w: .6, r: .3 }]];
window.HAT = function () { var p = lead(), h = p && p.hat ? HATS.filter(function (x) { return x[0] === p.hat; })[0] : null; if (!h) return null; var o = { ic: h[0] }; for (var k in h[4]) o[k] = h[4][k]; return o; };
var mG = 0;
function menuScene() { // la granja del menú, con los personajes paseando
  G = null; V.clear(); var my = ++mG, L = ['huesito', 'lobo', 'oveja', 'granjero', 'rana1', 'vaca', 'cerdo', 'zorro', 'princesa', 'rey']; V.speed = 1;
  V.scene('menu').then(function () { return V.load(['huesito', 'oveja', 'lobo'].map(V.srcC)); }).then(function () {
    if (my !== mG) return; var u = function () { return V.port ? V.H * .078 : V.H * .115; }, gy = function (f) { return V.H * (V.port ? .86 + f * .1 : .7 + f * .11); }, dog = V.add({ sp: 'huesito' }), pl = function () { dog.x = V.W * (V.port ? .24 : .14); dog.y = gy(.75); dog.s = u() * (V.port ? 1.5 : 1.25); dog.hat = window.HAT(); }; pl(); menuScene.place = pl;
    V.hot({ label: 'Huesito', sp: 'huesito', box: function () { return cur === 'start' ? V.boxOf(dog) : { x: -999, y: 0, w: 1, h: 1 }; }, on: function () { ac(); say('hola'); V.hop(dog, dog, 420, .8); V.hearts(dog.x, dog.y - dog.s, dog.s); play('pop', .5); } });
    (function walkers(i) { if (my !== mG) return; var n = L[1 + i % (L.length - 1)]; V.load([V.srcC(n)]).then(function () { if (my !== mG) return; var dir = i % 2 ? -1 : 1, a = V.add({ sp: n, flip: dir < 0 }), f = (i * .37) % .5; a.s = u() * (V.port ? 1.15 : .95); a.y = gy(f - .15); a.x = dir > 0 ? -a.s : V.W + a.s; if (n === 'rana1') { var hops = 7, st = (V.W + a.s * 2) / hops, h = 0; (function hp() { if (my !== mG) return; if (h++ >= hops) { done(); return; } a.jump = true; a.an = 'j'; V.hop(a, { x: a.x + dir * st, y: a.y, s: a.s }, 620, 1).then(function () { a.an = 'i'; a.jump = false; return V.wait(500); }).then(hp); })(); } else V.walk(a, { x: dir > 0 ? V.W + a.s : -a.s, y: a.y, s: a.s }, 7000 + V.W * 3).then(done); function done() { V.actors = V.actors.filter(function (z) { return z !== a; }); } }); V.wait(4600).then(function () { walkers(i + 1); }); })(0);
  });
}
function rStart() {
  var ps = Object.keys(S.profiles).map(function (k) { return S.profiles[k]; });
  $('#start').innerHTML = '<img class="logo" src="' + V.srcU(main() === 'en' ? 'logo_en' : 'logo_es') + '" alt="Acertijos"><div class="whoBox"><h2>' + tt('whoPlays') + '</h2>' + (ps.length ? '' : '<p class="sub">' + tt('createHint') + '</p>') + '<div class="who">' + ps.map(function (p) { var on = S.roster.indexOf(p.id) >= 0; return '<button class="wb nk' + (on ? ' on' : '') + '" data-act="togP" data-id="' + p.id + '"><span class="av">' + avH(p.av) + '</span><span class="nm">' + esc(p.name) + '</span><small>' + ui('estrella') + starsOf(p, LVS) + ' ' + ui('monedaI') + p.coins + '</small>' + (on ? '<i class="ck">✔</i>' : '') + (pads[p.id] ? '<i class="ph">📱</i>' : '') + '</button>'; }).join('') + '<button class="wb add" data-act="newP" data-k="8"><span class="av">' + ui('nuevo') + '</span><span class="nm">' + tt('newP') + '</span></button></div></div>' +
    '<button class="big go" data-act="play" data-k="0">' + ui(ps.length ? 'jugar' : 'nuevo') + '<span class="bt">' + tt(ps.length ? 'play' : 'create') + '</span></button><div class="row">' + (ps.length ? btn('editP', 7, tt('edit'), { c: 'pill', i: 'editar' }) + btn('hats', 6, tt('closet'), { c: 'pill', i: 'galera' }) : '') + btn('opts', 5, tt('options'), { c: 'pill', i: 'opciones' }) + '</div>' +
    '<div id="joinBox" class="hidden"><div id="qr"></div><div><b id="joinCode"></b><p>' + tt('joinT') + '</p></div></div>';
  showJoin();
}
var edId = null, edAv = null, arm = '';
function openPlayer(id) { edId = id; var p = id ? S.profiles[id] : null; edAv = p ? p.av : pick(AV); arm = ''; var nm = p ? p.name : ''; openOv(function () { var i = $('#pNm'); if (i) nm = i.value; return '<h2>' + tt(p ? 'edit' : 'whoAreYou') + '</h2><input class="inp" id="pNm" maxlength="12" autocomplete="off" placeholder="' + esc(tx('nameP')) + '" value="' + esc(nm) + '"><div class="avs">' + AV.map(function (a) { return '<button class="avb nk' + (a === edAv ? ' on' : '') + '" data-act="av" data-av="' + a + '">' + avH(a) + '</button>'; }).join('') + '</div>' + (p ? '<div class="row">' + btn('resetP', null, arm === 'r' ? tt('sure') : tt('reset'), { c: 'pill', i: 'rotar', nk: 1 }) + btn('delP', null, arm === 'd' ? tt('sure') : tt('del'), { c: 'pill', i: 'basura', nk: 1 }) + '</div>' : '') + '<div class="row">' + btn('close', null, tt('cancel'), { c: 'pill', i: 'volver', nk: 1 }) + btn('saveP', 0, tt('ready'), { c: 'big', i: 'ok' }) + '</div>'; }); if (!touch) $('#pNm').focus(); }
function saveP() { var n = ($('#pNm').value.trim() || tx('player')).slice(0, 12), nu = !edId, p = newProfile(n, edAv, edId); if (nu && S.roster.indexOf(p.id) < 0) S.roster.push(p.id); save(); closeOv(); play('sparkle', .5); rStart(); numberize(); if (menuScene.place) menuScene.place(); }

/* ================= MUNDOS Y NIVELES ================= */
var DC = ['easy', 'mid', 'hard', 'expert'];
function topBar(p) { return '<div class="chips"><span class="chip">' + ui('estrella') + starsOf(p, LVS) + '<small>/' + LVS.length * 3 + '</small></span><span class="chip">' + ui('monedaI') + (p ? p.coins : 0) + '</span></div>'; }
function openWorlds() { rWorlds(); show('worlds'); if (G) menuScene(); }
function rWorlds() {
  var p = lead(), many = roster().length > 1; $('#worlds').innerHTML = '<h1>' + tt('pickWorld') + '</h1>' + topBar(p) + (many ? '<div class="seg2">' + btn('coop', 8, tt('modeCoop') + '<small>' + tt('modeCoopD') + '</small>', { c: 'sg' + (S.turns ? '' : ' on'), i: 'amigos' }) + btn('turn', 9, tt('modeTurn') + '<small>' + tt('modeTurnD') + '</small>', { c: 'sg' + (S.turns ? ' on' : ''), i: 'turnos' }) + '</div>' : '') +
    '<div class="wgrid">' + WS.map(function (w, i) { var l = ofWorld(w.id); return '<button class="wcard" data-act="world" data-id="' + w.id + '" data-k="' + (i + 1) + '" style="border-color:' + w.color + '"><img src="' + V.srcU(w.icon) + '" alt=""><span class="wt"><b>' + pairH([w.es, w.en]) + '</b><small>' + pairH([w.des, w.den]) + '</small></span><span class="wst">' + ui('estrella') + starsOf(p, l) + '/' + l.length * 3 + '</span></button>'; }).join('') + '</div>';
}
function isOpen(p, l) { if (S.openAll || S.turns && roster().length > 1) return true; var L = ofWorld(l.w), i = L.indexOf(l); if (i < 2) return true; return roster().some(function (q) { return q.stars[L[i - 1].id] || q.seen[L[i - 1].id]; }); }
function openLevels(w) { wid = w; rLevels(); show('levels'); if (G) menuScene(); }
function rLevels() {
  var w = WS.filter(function (x) { return x.id === wid; })[0], p = lead(), L = ofWorld(wid); $('#levels').innerHTML = '<div class="lhead"><img src="' + V.srcU(w.icon) + '" alt=""><div><h1>' + pairH([w.es, w.en]) + '</h1><p class="sub">' + pairH([w.des, w.den]) + '</p></div></div><div class="lgrid">' + L.map(function (l, i) { var op = isOpen(p, l), s = p ? p.stars[l.id] || 0 : 0; return '<button class="lcard d' + l.d + (op ? '' : ' lock') + (s ? ' ok' : '') + '" data-act="level" data-id="' + l.id + '" data-k="' + (i + 1) + '"><span class="num">' + (op ? i + 1 : ui('candado')) + '</span><span class="lt"><b>' + pairH(P(l.t)) + '</b><small class="df">' + tt(DC[l.d]) + '</small></span>' + starRow(s, 'sm') + '</button>'; }).join('') + '</div>';
}

/* ================= PARTIDA ================= */
var api = {
  lang: main, play: play, busy: function () { return !G || G.busy; }, toast: function (es, en, soft) { toast(pairH([es, en]), soft ? 1500 : 2100); }, move: move, refresh: function () { if (G && G.m) { acts(); cast(); } },
  flash: function (k) { var e = $(/^\[/.test(k) ? '#game ' + k : '#game [data-k="' + k + '"]'); if (e) { e.classList.add('flash'); setTimeout(function () { e.classList.remove('flash'); }, 3200); } }, clock: function (t) { var f = $('#tbar i'); if (f && G) { f.style.width = Math.min(100, t / G.L.limit * 100) + '%'; $('#tnum').textContent = Math.min(G.L.limit, Math.round(t)) + ' / ' + G.L.limit; } }, weigh: weigh, answer: answer
};
function startLevel(id, keepMatch) {
  var raw = byId[id], L = window.LV.game(raw); if (!keepMatch) MT = S.turns && roster().length > 1 ? { id: id, order: roster().map(function (p) { return p.id; }), i: 0, res: [] } : null;
  mG++; V.clear(); V.speed = 1; hush(); caption(''); var g = G = { id: id, raw: raw, L: L, hist: [], busy: true, err: 0, bad: 0, t0: Date.now(), notes: {}, out: {} }; g.st = L.type === 'quien' ? null : E[L.type].start(L); g.min = L.type === 'quien' ? 1 : L.type === 'balanza' ? L.max : E.solve(L).cost;
  play('whoosh', .4); $('#load').classList.remove('hidden'); $('#gLog').innerHTML = ''; $('#quien').innerHTML = ''; $('#solbar').classList.add('hidden'); $('#game').className = 'screen hidden t-' + L.type;
  var sc = L.type === 'quien' ? 'quien' : B[L.type].scene, as = L.type === 'quien' ? L.who.concat(['huesito']).map(V.srcC) : B[L.type].assets(L).concat([V.srcC('huesito')]); $('#start').innerHTML = '';
  Promise.all([V.scene(sc), V.load(as.concat([V.srcU('mano')]))]).then(function () {
    if (G !== g) return; $('#load').classList.add('hidden'); show('game'); music(sc === 'puente' ? 'noche' : 'pensar');
    if (L.type !== 'quien') { g.m = V.board = B[L.type].create(L, api); g.m.hots(); g.m.sync(g.st); } g.busy = false; hud(); if (L.type === 'quien') rQuien(); numberize(); if (MT) turnCard(); else story(true);
  });
}
function relabel() { V.hots.forEach(function (h) { if (h.el.parentNode) h.el.parentNode.removeChild(h.el); }); V.hots = []; if (G && G.m) G.m.hots(); }
function count() { if (!G) return 0; var t = G.L.type; if (t === 'balanza') return G.st.used; if (t === 'quien') return G.bad; if (t === 'puente') return G.st.time; return G.hist.length; }
function hud() {
  if (!G) return; var L = G.L, h = '<div class="gt">' + pairH(P(G.raw.t)) + '</div>', c = count();
  if (L.type === 'puente') h += '<div class="tb0">' + ui('farolI') + '<div id="tbar"><i style="width:' + Math.min(100, c / L.limit * 100) + '%"></i></div><b id="tnum">' + c + ' / ' + L.limit + '</b></div>';
  else if (L.type === 'balanza') h += '<div class="gs">' + tt('weighs') + ' <b>' + c + ' / ' + L.max + '</b></div>';
  else if (L.type === 'quien') h += '<div class="gs hot1">' + (L.truths === 1 ? tt('truth') : L.truths === L.who.length - 1 ? tt('liar1') : tt('truthN', { n: L.truths })) + '</div>';
  else h += '<div class="gs">' + tt(L.type === 'rio' ? 'trips' : 'moves') + ' <b>' + c + '</b> <span class="mn">' + tt('min') + ' ' + G.min + '</span></div>';
  if (MT) { var p = S.profiles[MT.order[MT.i]]; h += '<div class="who1">' + avH(p.av) + '<span>' + esc(p.name) + '</span></div>'; }
  $('#gTop').innerHTML = h; tools(); acts();
}
// los números siguen después del último personaje: casi siempre alcanza con una sola cifra del control
function base() { var L = G.L; return { rio: function () { return L.items.length; }, puente: function () { return L.t.length; }, baldes: function () { return L.tap ? L.caps.length * 3 : L.caps.length; }, ranas: function () { return L.n * 2; }, torre: function () { return 3; }, balanza: function () { return L.n + 1; }, quien: function () { return L.who.length; } }[L.type]() + 1; }
function tools() { var q = G.L.type === 'quien', b = G.L.type === 'balanza', k = base(); $('#gTools').innerHTML = btn('hint', k++, tt('hint'), { c: 'tool', i: 'pista' }) + (q || b ? '' : btn('undo', k++, tt('undo'), { c: 'tool' + (G.hist.length ? '' : ' dim'), i: 'deshacer' })) + (q ? '' : btn('again', k++, tt('restart'), { c: 'tool', i: 'rotar' })) + btn('read', k++, tt('rules'), { c: 'tool', i: 'libro' }) + btn('sol', k++, tt('solution'), { c: 'tool', i: 'ojo' }); numberize(); }
function acts() {
  if (!G || !G.m) { $('#gAct').innerHTML = ''; $('#gCols').innerHTML = ''; return; }
  var A = G.m.actions(); G.A = A; $('#gAct').innerHTML = A.map(function (a, i) { return '<button class="' + (a.big ? 'big' : 'pill') + (a.off ? ' off' : '') + '" data-a="' + i + '" data-k="' + a.k + '">' + ui(a.ic) + '<span class="bt">' + pairH([a.es, a.en]) + '</span></button>'; }).join('');
  if (G.L.type === 'balanza' && !A.some(function (a) { return a.big; })) $('#gAct').insertAdjacentHTML('afterbegin', '<div class="say1">' + ui('mano') + '<span>' + tt('sayWhich') + '</span></div>');
  var C = G.m.cols ? G.m.cols() : null; G.C = C; $('#gCols').innerHTML = C ? C.map(function (c, i) { return '<div class="col" style="left:' + Math.round(c.x) + 'px;top:' + Math.round(c.y) + 'px">' + c.b.map(function (b, j) { return '<button class="mini" data-c="' + i + '" data-j="' + j + '" data-k="' + b.k + '">' + ui(b.ic) + '<span class="bt">' + pairH([b.es, b.en]) + '</span></button>'; }).join('') + '</div>'; }).join('') : ''; numberize();
}
function move(m) {
  if (!G || G.busy) return; var g = G, L = g.L, prev = g.st, r = E[L.type].apply(L, prev, m); g.busy = true; caption(''); hush();
  g.m.clearHint(); g.m.animate(prev, m, r).then(function () {
    if (G !== g) return; g.hist.push({ st: prev, m: m }); g.st = r.s; hud();
    if (r.bad) { g.err++; vib([60, 40, 60]); return g.m.trouble(r.bad).then(function () { if (G !== g) return; bad(g, r); }); }
    g.m.sync(g.st); g.busy = false; if (E[L.type].goal(g.st, L)) win();
  });
}
function bad(g, r) {
  var L = g.L, w = r.bad.why;
  if (w === 'stuck') { g.m.sync(g.st); g.busy = false; toast(tt('stuck') + ' ' + tt('deadEnd'), 3200); say('trabado'); api.flash('[data-act=undo]'); return; }
  if (w === 'time') { g.st = E.puente.start(L); g.hist = []; g.m.sync(g.st); toast(tt('timeUp'), 2600); say('tiempo'); }
  else { var R = L.rules[w]; g.st = g.hist.pop().st; g.m.sync(g.st); play('whoosh', .35, .7); toast('<b>' + pairH([R.es, R.en]) + '</b><br><small>' + tt('undone') + '</small>', 3600); say(slugMal(R.es)); }
  g.busy = false; hud();
}
function undo() { if (G.busy || !G.hist.length) return play('deny', .3); play('whoosh', .3, .8); G.st = G.hist.pop().st; caption(''); G.m.sync(G.st); hud(); }
function restart() { if (G.busy) return; play('whoosh', .4, .8); G.hist = []; G.st = E[G.L.type].start(G.L); caption(''); $('#gLog').innerHTML = ''; G.m.sync(G.st); hud(); }
function caption(h) { var c = $('#gCap'); c.innerHTML = h || ''; c.classList.toggle('hidden', !h); }

/* ---------- el cuento del acertijo ---------- */
function story(first) {
  var L = G.raw, r = L.r || []; G.lockOv = false;
  openOv(function () { return '<div class="sth"><img class="dog" data-sp="huesito" alt=""><div><small class="df d' + L.d + '">' + tt(DC[L.d]) + '</small><h2>' + pairH(P(L.t)) + '</h2></div>' + '<button class="spk' + (talking ? ' on' : '') + '" data-act="speak" data-v="' + L.id + '" data-k="1">' + ui('sonido') + '<span class="bt">' + tt('listen') + '</span></button></div><p class="story">' + pairH(P(L.s)) + '</p>' +
    (r.length ? '<div class="rules">' + r.map(function (x) { var yes = /¡sí!/.test(x[2]), cap = x[0] === 'capitan'; return '<div class="rule' + (yes ? ' yes' : '') + '"><span class="duo">' + sp(ruleSp(x[0])) + (x[1] ? '<i>' + ui(yes ? 'si' : 'no') + '</i>' + sp(ruleSp(x[1]), x[1] === 'burrito' ? 'baby' : '') : cap ? '<i>' + ui('gorra') + '</i>' : '') + '</span><span>' + pairH(P([x[2], x[3]])) + '</span></div>'; }).join('') + '</div>' : '') +
    (L.type === 'quien' ? '<div class="rules"><div class="rule yes"><span class="duo">' + ui(L.crime === 'maceta' ? 'maceta' : L.crime) + '</span><span>' + tt('notes') + '</span></div></div>' : L.type === 'balanza' ? '<div class="rules"><div class="rule yes"><span class="duo"><img src="' + V.srcP('moneda') + '" alt=""></span><span>' + tt('coinHow') + '</span></div></div>' : '') +
    '<div class="goal">' + ui('trebol') + '<span>' + pairH(P(L.g)) + '</span></div>' + btn('close', 0, tt('think'), { c: 'big', i: 'cerebro' }); }, 'st');
  if (first && S.auto) say(L.id);
}
function ruleSp(k) { return { burrito: 'burro', capitan: 'lobo' }[k] || k; }

/* ---------- pistas ---------- */
function hint() { if (G.busy) return; play('pop', .4); var L = G.raw; openOv(function () { return '<div class="sth"><img class="dog" data-sp="huesito" alt=""><h2>' + tt('tipT') + '</h2><button class="spk" data-act="speak" data-v="' + L.id + '_tip" data-k="1">' + ui('sonido') + '<span class="bt">' + tt('listen') + '</span></button></div><p class="story tip">' + ui('pista') + '<span>' + pairH(P(L.tip)) + '</span></p>' + btn('close', 0, tt('tipOk'), { c: 'big', i: 'cerebro' }) + btn('hint2', 2, tt('tipMore'), { c: 'pill', i: 'mano' }) + '<p class="sub sm">' + tt('tipCost') + '</p>'; }, 'st'); if (S.auto) say(L.id + '_tip'); }
function hint2() {
  G.after = null; closeOv(); var L = G.L, g = G; g.used = true;
  if (L.type === 'quien') { var sol = E.quien.solutions(L)[0], no = L.who.map(function (w, i) { return i; }).filter(function (i) { return i !== sol && !g.out[i]; }); if (!no.length) return; var x = pick(no); g.out[x] = 1; rQuien(); play('sparkle', .4); return toast(pairH(['Seguro que no fue ' + D.name(L.who[x], 'es'), 'It was definitely not ' + D.name(L.who[x], 'en')]), 3200); }
  if (L.type === 'balanza') { var a = E.balanza.advise(L, g.st); if (g.st.used >= L.max && (!a || a.answer === undefined) || !a || a.ok === false) { toast(tt('deadEnd'), 2600); return api.flash('[data-act=again]'); } if (a.answer !== undefined && g.m.mode !== 'decir') g.m.setMode('decir'); g.m.hint(a); play('sparkle', .4); return a.answer !== undefined ? caption(tt('sayWhich')) : caption(pairH(['Probá esta pesada', 'Try this weighing'])); }
  var s = E.solve(L, g.st); if (!s || L.type === 'puente' && g.st.time + s.cost > L.limit) { toast(tt('deadEnd'), 3000); play('deny', .4); return api.flash('[data-act=undo]'); }
  play('sparkle', .4); g.m.sync(g.st); g.m.hint(s.path[0]); caption(ui('pista') + '<span>' + pairH(P(g.m.describe(s.path[0], g.st))) + '</span>');
}

/* ---------- ver la solución ---------- */
function askSol() { if (G.busy) return; play('pop', .4); openOv(function () { return '<div class="sth"><img class="dog" data-sp="huesito" alt=""><h2>' + tt('solT') + '</h2></div><p class="story">' + tt('solD') + '</p>' + btn('close', 0, tt('solNo'), { c: 'big', i: 'cerebro' }) + btn('solYes', 2, tt('solYes'), { c: 'pill', i: 'ojo' }); }, 'st'); }
function solve() {
  closeOv(); var g = G, L = g.L; g.saw = true; roster().forEach(function (p) { p.seen[g.id] = 1; }); save();
  if (L.type === 'quien') return explain(E.quien.solutions(L)[0], true);
  var run = g.run = {}; g.busy = true; g.hist = []; $('#gLog').innerHTML = ''; g.st = E[L.type].start(L); g.m.sync(g.st); hud(); $('#game').classList.add('sol'); $('#solbar').classList.remove('hidden'); var fast = 1; V.speed = 1; say('solucion');
  var steps = L.type === 'balanza' ? null : E.solve(L).path, i = 0, N = steps ? steps.length : L.max;
  function bar() { $('#solbar').innerHTML = '<span class="stp">' + tt('step', { a: Math.min(i + 1, N), b: N }) + '</span>' + btn('slow', 1, fast === 1 ? tt('faster') : tt('slower'), { c: 'pill', i: 'relampago' }) + btn('mine', 0, tt('tryIt'), { c: 'pill hi', i: 'cerebro' }); numberize(); }
  g.toggleSpeed = function () { fast = fast === 1 ? 2.2 : 1; V.speed = fast; bar(); }; bar();
  function live() { return G === g && g.run === run; }
  function end() { if (!live()) return; V.speed = 1; play('sparklebig', .5); g.m.win(); caption(''); V.wait(900).then(function () { if (!live()) return; openOv(function () { return '<div class="sth"><img class="dog" data-sp="huesito" alt=""><h2>' + tt('solEnd') + '</h2></div><p class="story tip">' + ui('pista') + '<span>' + pairH(P(g.raw.aha)) + '</span></p>' + btn('mine', 0, tt('tryIt'), { c: 'big', i: 'cerebro' }) + '<div class="row">' + btn('solYes', 2, tt('again'), { c: 'pill', i: 'rotar' }) + btn('toLevels', 3, tt('map'), { c: 'pill', i: 'mapa' }) + '</div>'; }, 'st'); g.lockOv = true; }); }
  if (steps) (function nx() { if (!live()) return; if (i >= N) return end(); var m = steps[i], r = E[L.type].apply(L, g.st, m); bar(); caption('<span>' + pairH(P(g.m.describe(m, g.st))) + '</span>'); g.m.hint(m); V.wait(L.type === 'ranas' || L.type === 'torre' ? 420 : 900).then(function () { if (!live()) return; g.m.clearHint(); return g.m.animate(g.st, m, r); }).then(function () { if (!live()) return; g.hist.push({ st: g.st, m: m }); g.st = r.s; g.m.sync(g.st); hud(); i++; return V.wait(160); }).then(nx); })();
  else (function nx() { if (!live()) return; var a = E.balanza.advise(L, g.st); if (a.answer !== undefined) { caption(pairH(['¡Es la ' + (a.answer + 1) + '!', 'It is number ' + (a.answer + 1) + '!'])); g.m.setMode('decir'); return V.wait(900).then(function () { if (live()) return g.m.reveal(a.answer); }).then(function () { return V.wait(700); }).then(end); }
    bar(); caption(pairH([names(a.A) + '  contra  ' + names(a.B), names(a.A) + '  against  ' + names(a.B)])); g.m.put(a.A, a.B).then(function () { return V.wait(700); }).then(function () { if (!live()) return; var w = E.balanza.weigh(L, g.st, a.A, a.B); return g.m.tilt(w.r).then(function () { if (!live()) return; g.st = w.s; g.m.st = w.s; log(); hud(); caption(tt(w.r === 0 ? 'even' : w.r > 0 ? 'left' : 'right')); i++; return V.wait(1500); }); }).then(nx); })();
}
function stopSol() { closeOv(); var g = G; g.run = null; V.gen++; V.stopAll(); V.speed = 1; hush(); g.busy = false; g.hist = []; $('#gLog').innerHTML = ''; $('#solbar').classList.add('hidden'); $('#game').classList.remove('sol'); g.st = E[g.L.type].start(g.L); caption(''); if (g.m) g.m.sync(g.st); g.t0 = Date.now(); hud(); }

/* ---------- balanza ---------- */
var names = function (a) { return a.map(function (i) { return i + 1; }).join(' · '); };
function log() { $('#gLog').innerHTML = G.st.log.map(function (l) { return '<div class="lg"><b>' + names(l.A) + '</b><i class="' + (l.r === 0 ? 'eq' : l.r > 0 ? 'lf' : 'rt') + '">' + (l.r === 0 ? '=' : l.r > 0 ? '▼ ▲' : '▲ ▼') + '</i><b>' + names(l.B) + '</b></div>'; }).join(''); }
function weigh(a, b) { var g = G, r = E.balanza.weigh(g.L, g.st, a, b); g.busy = true; caption(''); g.m.tilt(r.r).then(function () { if (G !== g) return; g.st = r.s; g.m.st = r.s; g.busy = false; log(); caption(tt(r.r === 0 ? 'even' : r.r > 0 ? 'left' : 'right')); if (g.st.used >= g.L.max) V.wait(1100).then(function () { if (G === g && !g.busy) g.m.setMode('decir'); }); hud(); }); }
function answer(i) { var g = G, k = E.balanza.known(g.st.h); g.busy = true; if (k === i) { play('unlock', .6); return g.m.reveal(i).then(function () { if (G === g) win(); }); } g.err++; g.bad++; var o = g.st.h.map(function (x) { return x[0]; }).filter(function (x) { return x !== i; })[0]; play('fail', .5); g.m.wrong(i).then(function () { if (G !== g) return; toast(tt('coinNo', { n: o + 1 }), 3600); say('nofue'); g.st = E.balanza.start(g.L); $('#gLog').innerHTML = ''; caption(''); g.m.sync(g.st); g.busy = false; hud(); }); }

/* ---------- ¿quién fue? ---------- */
function rQuien() { var L = G.L; $('#quien').className = 'n' + L.who.length; $('#quien').innerHTML = '<img class="crime" src="' + V.srcU(L.crime) + '" alt="">' + L.who.map(function (w, i) { var n = G.notes[i] || 0; return '<div class="sus' + (G.out[i] ? ' out' : '') + '"><div class="pj"><img data-sp="' + w + '" alt=""><b>' + pairH([D.name(w, 'es', 1), D.name(w, 'en', 1)]) + '</b></div><button class="bub n' + n + '" data-act="note" data-i="' + i + '" data-k="' + (L.who.length + 4 + i) + '"><span>“' + pairH([D.say(L, i, 'es'), D.say(L, i, 'en')]) + '”</span>' + (n ? ui(n === 1 ? 'si' : 'no', 'mk') : '') + '</button><button class="acc" data-act="accuse" data-i="' + i + '" data-k="' + (i + 1) + '">' + ui('lupa') + '<span class="bt">' + tt('accuse') + '</span></button></div>'; }).join(''); thumbs(); numberize(); }
function accuse(i) { if (G.busy || G.out[i]) return; var g = G, sol = E.quien.solutions(g.L)[0]; if (i === sol) { play('unlock', .6); g.busy = true; return explain(i); } g.bad++; g.err++; play('fail', .5); say('nofue'); explain(i); }
function explain(i, solu) { // tabla: qué pasaría si hubiera sido ese
  var L = G.L, g = G, sol = E.quien.solutions(L)[0], right = i === sol, n = E.quien.count(L, i); if (!right) g.out[i] = 1;
  openOv(function () { return '<div class="sth"><img class="dog" data-sp="' + L.who[i] + '" alt=""><h2>' + (right ? tt('wasIt', { n: D.name(L.who[i], main()) }) : tt('ifWas', { n: D.name(L.who[i], main()) })) + '</h2></div><div class="tab">' + L.who.map(function (w, j) { var t = E.quien.truth(L, i, j); return '<div class="tr ' + (t ? 't' : 'f') + '"><img data-sp="' + w + '" alt=""><span>“' + pairH([D.say(L, j, 'es'), D.say(L, j, 'en')]) + '”</span><b>' + ui(t ? 'si' : 'no') + tt(t ? 'isTrue' : 'isLie') + '</b></div>'; }).join('') + '</div>' + (right ? '' : '<p class="story">' + tt('wouldBe', { a: n, b: L.truths }) + '</p>') + (solu ? btn('mine', 0, tt('tryIt'), { c: 'big', i: 'cerebro' }) + btn('toLevels', 2, tt('map'), { c: 'pill', i: 'mapa' }) : right ? btn('close', 0, tt('next'), { c: 'big', i: 'jugar' }) : btn('close', 0, tt('think'), { c: 'big', i: 'cerebro' })); }, 'st');
  if (solu) { g.notes = {}; g.out = {}; } else g.after = right ? function () { g.busy = true; win(); } : function () { rQuien(); };
}

/* ================= GANAR ================= */
function rate() { var g = G, L = g.L, s = 3, n = count(); if (L.type === 'quien') s = g.bad === 0 ? 3 : g.bad === 1 ? 2 : 1; else if (L.type === 'balanza') s = g.bad === 0 ? 3 : 2; else if (L.type !== 'puente') { if (n > g.min) s = 2; if (n > g.min * 1.6 + 1) s = 1; } if (g.err >= 3) s = Math.min(s, 2); if (g.used) s = Math.min(s, 2); if (g.saw) s = 1; return s; }
function win() {
  var g = G, s = rate(), n = count(), tm = Math.round((Date.now() - g.t0) / 1000); g.busy = true; g.won = true; caption(''); hush(); play('applause', .5); play('confetti', .5); confetti(140); vib([40, 30, 80]);
  var who = MT ? [S.profiles[MT.order[MT.i]]] : roster(), gain = 0; who.forEach(function (p) { var old = p.stars[g.id] || 0, c = Math.max(0, s - old) * 10 + (s === 3 && old < 3 ? 10 : 0) || 2; gain = Math.max(gain, c); p.coins += c; p.stars[g.id] = Math.max(old, s); if (g.L.type !== 'quien' && g.L.type !== 'balanza') p.best[g.id] = p.best[g.id] ? Math.min(p.best[g.id], n) : n; }); save();
  if (MT) MT.res.push({ id: MT.order[MT.i], s: s, n: n, tm: tm, e: g.err });
  var anim = g.m ? g.m.win() : V.wait(500); V.wait(1700).then(function () { if (G !== g) return; say(s === 3 ? pick(['perfecto', 'bien2', 'bien3']) : 'bien1'); result(s, gain, n); });
}
function nextId() { var i = LVS.indexOf(byId[G.id]), w = ofWorld(G.raw.w), j = w.indexOf(G.raw); return j < w.length - 1 ? w[j + 1].id : null; }
function result(s, gain, n) {
  var g = G, nx = nextId(), path = g.L.type !== 'quien' && g.L.type !== 'balanza' && g.L.type !== 'puente'; g.lockOv = true;
  openOv(function () { return '<div class="rs">' + starRow(s, 'xl') + '<h1>' + tt(s === 3 ? 'perfect' : 'solved') + '</h1><div class="chips"><span class="chip">' + ui('monedaI') + '+' + gain + '</span>' + (path ? '<span class="chip">' + tt(g.L.type === 'rio' ? 'trips' : 'moves') + ' ' + n + '</span>' : '') + '</div>' + (path && n > g.min ? '<p class="sub">' + tt('better', { n: g.min }) + '</p>' : '') + '<div class="aha">' + ui('pista') + '<div><small>' + tt('secret') + '</small><span>' + pairH(P(g.raw.aha)) + '</span></div><button class="spk mini" data-act="speak" data-v="' + g.id + '_aha" data-k="4">' + ui('sonido') + '</button></div>' +
    (MT ? btn(MT.i < MT.order.length - 1 ? 'nextTurn' : 'podium', 0, MT.i < MT.order.length - 1 ? tt('turnOf', { n: S.profiles[MT.order[MT.i + 1]].name }) : tt('podium'), { c: 'big', i: MT.i < MT.order.length - 1 ? 'jugar' : 'podio' }) : (nx ? btn('nextL', 0, tt('next'), { c: 'big', i: 'jugar' }) : btn('toWorlds', 0, tt('map'), { c: 'big', i: 'mapa' })) + '<div class="row">' + btn('replay', 2, tt('repeat'), { c: 'pill', i: 'rotar' }) + btn('toLevels', 3, tt('map'), { c: 'pill', i: 'mapa' }) + '</div>') + '</div>'; }, 'st');
  for (var i = 0; i < s; i++) setTimeout((function (q) { return function () { play('star', .5, 1 + q * .12); }; })(i), 250 + i * 330); setTimeout(function () { play('coin', .5); confetti(50); }, 1300);
}
/* ---------- por turnos ---------- */
var MT = null;
function turnCard() { var p = S.profiles[MT.order[MT.i]]; openOv(function () { return '<div class="rs"><span class="bigav">' + avH(p.av) + '</span><h1>' + tt('turnOf', { n: p.name }) + '</h1></div>' + btn('turnGo', 0, tt('start'), { c: 'big', i: 'jugar' }); }, 'st'); G.lockOv = true; sendAll({ t: 'vib', p: [60, 40, 60], id: p.id }); }
function podium() { var R = MT.res.slice().sort(function (a, b) { return b.s - a.s || a.e - b.e || a.n - b.n || a.tm - b.tm; }); confetti(160); play('fireworks', .5); G.lockOv = true; openOv(function () { return '<div class="rs"><h1>' + tt('podium') + '</h1><div class="tab">' + R.map(function (r, i) { var p = S.profiles[r.id]; return '<div class="tr p' + i + '"><b class="pos">' + (i + 1) + '</b><span class="avs1">' + avH(p.av) + '</span><span>' + esc(p.name) + '</span>' + starRow(r.s, 'sm') + '<small>' + Math.floor(r.tm / 60) + ':' + ('0' + r.tm % 60).slice(-2) + '</small></div>'; }).join('') + '</div></div>' + (nextId() ? btn('nextL', 0, tt('next'), { c: 'big', i: 'jugar' }) : '') + btn('toLevels', 3, tt('map'), { c: 'pill', i: 'mapa' }); }, 'st'); }
function openPause() { if (!G) return; play('tap', .3); openOv(function () { return '<h2>' + tt('pause') + '</h2>' + btn('close', 0, tt('resume'), { c: 'big', i: 'jugar' }) + btn('toLevels', 2, tt('quit'), { c: 'pill', i: 'mapa' }) + '<div class="row">' + optBtns() + '</div>' + (HUB ? btn('hub', 9, tt('allGames'), { c: 'pill', i: 'inicio' }) : ''); }); }

/* ================= OPCIONES Y GORROS ================= */
function sw(o, k, i) { return '<button class="opt nk' + (S[o] ? ' on' : '') + '" data-act="opt" data-o="' + o + '">' + ui(i) + '<span class="bt">' + tt(k) + '</span><i></i></button>'; }
function optBtns() { return sw('sfx', 'sfx', 'sonido') + sw('music', 'music', 'musica') + sw('auto', 'auto', 'narrador'); }
function rOpts() { $('#opts').innerHTML = '<h1>' + tt('options') + '</h1><div class="optl">' + optBtns() + sw('princess', 'princess', 'princesa') + sw('openAll', 'openAll', 'candado') + '</div><details class="cred"><summary>' + tt('credits') + '</summary><p>Modelos 3D: Quaternius (CC0). Íconos: Fluent Emoji, Microsoft (MIT), y los dibujos de Fernando para Triples. Voces: Kokoro (Apache 2.0). Música original con muestras FluidR3 GM (CC BY 3.0). Sonidos CC0. Tipografías Fredoka y Luckiest Guy (OFL / Apache).</p><p><a href="https://link.mercadopago.com.ar/paviafernando" target="_blank" rel="noopener">☕ ' + (main() === 'en' ? 'Buy us a coffee' : 'Invitanos un cafecito') + '</a></p></details>' + btn('home', 0, tt('ready'), { c: 'big', i: 'ok' }); }
function rHats() { var p = lead(); $('#hats').innerHTML = '<h1>' + tt('closetT') + '</h1><div class="chips"><span class="chip">' + ui('monedaI') + p.coins + '</span></div><canvas id="hcv" width="520" height="420"></canvas><div class="hgrid">' + HATS.map(function (h) { var own = p.hats.indexOf(h[0]) >= 0, on = p.hat === h[0]; return '<button class="hcard nk' + (on ? ' on' : '') + (own || p.coins >= h[1] ? '' : ' poor') + '" data-act="hat" data-h="' + h[0] + '">' + ui(h[0]) + '<b>' + pairH([h[2], h[3]]) + '</b><small>' + (own ? tt(on ? 'take' : 'wear') : ui('monedaI') + h[1]) + '</small></button>'; }).join('') + '</div>' + btn('home', 0, tt('ready'), { c: 'big', i: 'ok' }); }
V.under.push(function () {});
setInterval(function () { var c = $('#hcv'); if (!c || cur !== 'hats') return; var x = c.getContext('2d'), h = window.HAT(), s = 215, m = window.ARTE.c.huesito; x.clearRect(0, 0, 520, 420); V.sprite(x, 'huesito', 'i', V.t, 235, 395, s); if (h) { var i = V.img(V.srcU(h.ic)); if (i.ok) { x.save(); x.translate(235 + h.x * s, 395 - m.ht * s * h.y); x.rotate(h.r); x.drawImage(i, -h.w * s / 2, -h.w * s / 2, h.w * s, h.w * s); x.restore(); } } }, 60);
function hat(id) { var p = lead(), h = HATS.filter(function (x) { return x[0] === id; })[0]; if (p.hats.indexOf(id) < 0) { if (p.coins < h[1]) { play('deny', .4); return toast(tt('poor')); } p.coins -= h[1]; p.hats.push(id); p.hat = id; play('sparklebig', .5); confetti(60); } else { p.hat = p.hat === id ? null : id; play('pop', .5); } save(); rHats(); numberize(); if (menuScene.place) menuScene.place(); }

/* ================= CLICS ================= */
document.addEventListener('click', function (ev) {
  var e = ev.target.closest ? ev.target.closest('button') : null; if (!e) return; ac(); if (e.dataset.a != null && e.dataset.a !== '' && !e.dataset.act) { if (G && G.A) G.A[+e.dataset.a].on(); return; } if (e.dataset.c != null && !e.dataset.act) { G.C[+e.dataset.c].b[+e.dataset.j].on(); return; }
  var a = e.dataset.act, id = e.dataset.id; if (!a) return;
  switch (a) {
    case 'togP': var q = S.roster.indexOf(id); if (q >= 0) S.roster.splice(q, 1); else S.roster.push(id); save(); play('pop', .4); rStart(); numberize(); cast(); if (menuScene.place) menuScene.place(); break;
    case 'newP': play('tap', .4); openPlayer(null); break;
    case 'editP': play('tap', .4); var ks = Object.keys(S.profiles); if (ks.length === 1) openPlayer(ks[0]); else openOv(function () { return '<h2>' + tt('editWho') + '</h2><div class="who">' + ks.map(function (k) { var p = S.profiles[k]; return '<button class="wb on nk" data-act="editOne" data-id="' + k + '"><span class="av">' + avH(p.av) + '</span><span class="nm">' + esc(p.name) + '</span></button>'; }).join('') + '</div>' + btn('close', 0, tt('back'), { c: 'pill', i: 'volver' }); }); break;
    case 'editOne': openPlayer(id); break; case 'av': edAv = e.dataset.av; play('pop', .4); ovR(); break; case 'saveP': saveP(); break;
    case 'resetP': if (arm !== 'r') { arm = 'r'; ovR(); break; } var rp = S.profiles[edId]; rp.coins = 0; rp.stars = {}; rp.seen = {}; rp.best = {}; rp.hats = []; rp.hat = null; save(); closeOv(); rStart(); numberize(); break;
    case 'delP': if (arm !== 'd') { arm = 'd'; ovR(); break; } delete S.profiles[edId]; S.roster = S.roster.filter(function (x) { return x !== edId; }); save(); closeOv(); rStart(); numberize(); break;
    case 'close': play('tap', .3); if (G) G.lockOv = false; closeOv(); break;
    case 'play': play('start', .4); if (!Object.keys(S.profiles).length) { openPlayer(null); break; } if (!roster().length) { toast(tt('pick')); break; } if (touch && !fsEl() && !alone && !framed) enterFS(); openWorlds(); break;
    case 'opts': play('tap', .4); rOpts(); show('opts'); break; case 'hats': if (!lead()) { toast(tt('pick')); break; } play('tap', .4); rHats(); show('hats'); break; case 'home': play('tap', .3); rStart(); show('start'); break;
    case 'coop': case 'turn': S.turns = a === 'turn'; save(); play('toggle', .4); rWorlds(); numberize(); cast(); break;
    case 'world': play('whoosh', .4); openLevels(id); break;
    case 'level': if (!isOpen(lead(), byId[id])) { play('deny', .4); toast(tt('locked')); break; } startLevel(id); break;
    case 'hat': hat(e.dataset.h); break; case 'opt': S[e.dataset.o] = !S[e.dataset.o]; save(); play('toggle', .4); prefs(); music(wantM); if (e.dataset.o === 'princess' && S.princess) confetti(60); if (ovR) ovR(); else rOpts(); numberize(); break;
    case 'speak': if (talking && lastSaid === e.dataset.v) { S.auto = false; save(); hush(); } else { if (e.dataset.v === (G && G.id)) S.auto = true; save(); say(e.dataset.v); } break;
    case 'hint': hint(); break; case 'hint2': hint2(); break; case 'undo': undo(); break; case 'again': restart(); break; case 'read': if (!G.busy) story(); break; case 'sol': askSol(); break; case 'solYes': if (G) G.lockOv = false; solve(); break; case 'slow': if (G && G.toggleSpeed) G.toggleSpeed(); break;
    case 'mine': G.lockOv = false; if (G.L.type === 'quien') { G.after = null; closeOv(); rQuien(); } else stopSol(); play('start', .4); break;
    case 'note': var i = +e.dataset.i; G.notes[i] = ((G.notes[i] || 0) + 1) % 3; play('pop', .35); rQuien(); break; case 'accuse': accuse(+e.dataset.i); break;
    case 'nextL': closeOv(); startLevel(nextId()); break; case 'replay': closeOv(); startLevel(G.id); break; case 'toLevels': if (G) { G.lockOv = false; G.after = null; } closeOv(); $('#solbar').classList.add('hidden'); openLevels(G ? G.raw.w : wid); break; case 'toWorlds': closeOv(); openWorlds(); break;
    case 'turnGo': G.lockOv = false; closeOv(); G.t0 = Date.now(); story(true); break; case 'nextTurn': closeOv(); MT.i++; startLevel(MT.id, true); break; case 'podium': closeOv(); podium(); break;
    case 'hub': goHub(); break;
  }
});
$$('#langSeg button').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); ac(); if (b.dataset.lang) setLang(b.dataset.lang); else sayOther(); }; });
$('#homeBtn').onclick = function () { ac(); play('tap', .3); goHome(); };
$('#princessBtn').onclick = function () { ac(); S.princess = !S.princess; save(); play('sparkle', .5); if (S.princess) confetti(60); if (G && cur === 'game' && G.L.type === 'rio' && !G.busy) { var st = G.st, h = G.hist; V.clear(); V.load([V.srcC('princesa'), V.srcC('granjero')]).then(function () { prefs(); G.m = V.board = B.rio.create(G.L, api); G.m.hots(); G.st = st; G.hist = h; G.m.sync(st); rerender(); }); } rerender(); };
$('#soundBtn').onclick = function () { ac(); var on = !(S.sfx || S.music); S.sfx = S.music = on; if (!on) hush(); save(); prefs(); music(wantM); play('toggle', .4); };
V.onresize = function () { if (G && G.m) acts(); if (cur === 'start' && menuScene.place) menuScene.place(); };

/* ================= RED: TELE ================= */
var pads = {}, peer = null, code = null, padsA = function () { return Object.keys(pads).map(function (k) { return pads[k]; }); };
function sendPad(p, m) { try { if (p.conn && p.conn.open) p.conn.send(m); } catch (e) {} } function sendAll(m) { padsA().forEach(function (p) { if (!m.id || m.id === p.id) sendPad(p, m); }); }
function goHub() { sendAll({ t: 'home' }); setTimeout(function () { location.href = HUB_URL + '/?tv&lang=' + S.ui; }, 250); }
function btns() { var o = []; scopes().forEach(function (sc) { if (sc) $$('[data-k]', sc).forEach(function (e) { if (!vis(e) || e.disabled) return; var im = e.querySelector('img:not([data-sp])'), t = (e.dataset.txt || ($('.bt', e) || $('b', e) || $('.nm', e) || $('span:not(.kb)', e) || {}).textContent || '').replace(/\s+/g, ' ').trim(); o.push({ k: e.dataset.k, t: t.slice(0, 44), sp: e.dataset.sp || '', im: e.dataset.ic ? (e.dataset.ic.indexOf('P:') === 0 ? V.srcP(e.dataset.ic.slice(2)) : V.srcU(e.dataset.ic)) : im ? im.getAttribute('src') : '', big: e.classList.contains('big') ? 1 : 0 }); }); }); return o; }
var cT = null; function cast() { if (!padsA().length) return; clearTimeout(cT); cT = setTimeout(function () { var b = btns(), w = MT && G && cur === 'game' ? S.profiles[MT.order[MT.i]] : null; padsA().forEach(function (p) { sendPad(p, { t: 'state', b: b, my: !w || w.id === p.id || !pads[w.id], who: w ? w.name : '', lang: S.ui, title: G && cur === 'game' ? P(G.raw.t)[main() === 'en' ? 1 : 0] : '' }); }); }, 90); }
function showJoin() { if (!code || !peer || !peer.open) return; var b = $('#joinBox'); if (!b) return; var u = location.origin + '/?c=' + code + (HUB ? '&hub=' + HUB : '') + '&lang=' + S.ui; try { var q = qrcode(0, 'M'); q.addData(u); q.make(); $('#qr').innerHTML = q.createSvgTag({ cellSize: 6, margin: 1, scalable: true }); } catch (e) {} $('#joinCode').textContent = code; if (TVQ || !touch && innerWidth > 900) b.classList.remove('hidden'); }
function host() {
  if (!window.Peer || !navigator.onLine || framed) return; try { code = HUB || sessionStorage.getItem('ac-code'); } catch (e) {} code = code || String(1000 + rnd(9000)); var tr = 0;
  (function op() { peer = new Peer(PREFIX + code, { debug: 0 }); peer.on('open', function () { try { sessionStorage.setItem('ac-code', code); } catch (e) {} showJoin(); }); peer.on('error', function (e) { if (e.type === 'unavailable-id' && tr++ < 6) { peer.destroy(); setTimeout(function () { if (tr > 4) code = String(1000 + rnd(9000)); op(); }, 1200); } }); peer.on('disconnected', function () { setTimeout(function () { if (!peer.destroyed && peer.disconnected) peer.reconnect(); }, 1500); }); peer.on('connection', function (c) { c.on('data', function (d) { onPad(c, d); }); c.on('close', function () { padsA().forEach(function (p) { if (p.conn === c) { delete pads[p.id]; toast(tt('left_', { n: p.name })); if (cur === 'start') { rStart(); numberize(); } } }); }); }); })();
}
function onPad(c, d) {
  if (!d || !d.t) return; if (d.t === 'hello') { var id = 'ph-' + String(d.pid || '').slice(0, 30), was = pads[id], av = EMO[d.av] || String(d.av || 'conejo').slice(0, 20); pads[id] = { id: id, name: String(d.name || tx('player')).slice(0, 12), conn: c }; newProfile(pads[id].name, av, id); if (S.roster.indexOf(id) < 0) S.roster.push(id); save(); c.send({ t: 'welcome', lang: S.ui }); if (!was) { toast(tt('joined', { n: pads[id].name })); play('pop', .5); } if (cur === 'start') { rStart(); numberize(); } return cast(); }
  var p = padsA().filter(function (x) { return x.conn === c; })[0]; if (!p) return; if (d.t === 'press') { if (MT && G && cur === 'game' && MT.order[MT.i] !== p.id && pads[MT.order[MT.i]]) return; pressK(String(d.k)); } else if (d.t === 'lang') setLang(d.lang); else if (d.t === 'home') goHome();
}
/* ================= RED: CELULAR COMO MANDO ================= */
function startPad(c0) {
  document.body.classList.add('pad'); $$('.screen').forEach(function (s) { s.classList.add('hidden'); }); $('#pad').classList.remove('hidden'); $('#shade').className = ''; V.scene('menu'); $('#princessBtn').classList.add('hidden'); $('#soundBtn').classList.add('hidden'); $('#homeI').src = V.srcU('inicio'); $('#homeBtn').classList.toggle('hidden', !HUB);
  var LS = function (k, v) { try { if (v != null) localStorage.setItem(k, v); return localStorage.getItem(k); } catch (e) { return null; } }, toHub = function () { location.href = HUB_URL + '/?j=' + HUB + '&lang=' + S.ui; }; $('#homeBtn').onclick = function () { if (HUB) toHub(); };
  var pid = LS('ac-pid') || LS('ac-pid', Math.random().toString(36).slice(2, 10)) || 'x' + rnd(1e6), me = { name: QS.get('pn') || LS('ac-name') || '', av: EMO[QS.get('pa')] || QS.get('pa') || LS('ac-av') || '' }, conn = null, st = {}, on = false, tr = 0, pr = null, send = function (m) { try { if (conn && conn.open) conn.send(m); } catch (e) {} };
  function draw() { var h = '<div class="stat">' + avH(me.av) + '<b>' + esc(me.name) + '</b><i class="dot' + (on ? ' ok' : '') + '"></i></div><div id="pSt" class="' + (on && st.my !== false && st.title ? 'go' : '') + '">' + (!on ? tt('connecting') : st.my === false ? tt('waitTurn', { n: st.who }) : st.title ? esc(st.title) : tt('lookTv')) + '</div>'; if (on && st.b) h += '<div class="pbs">' + st.b.map(function (b) { return '<button class="pb' + (b.big ? ' w' : '') + '" data-pk="' + esc(b.k) + '"' + (st.my === false ? ' disabled' : '') + '>' + (b.sp ? '<img data-sp="' + esc(b.sp) + '" alt="">' : b.im && /^img\//.test(b.im) ? '<img src="' + esc(b.im) + '" alt="">' : '') + '<span>' + esc(b.t || b.k) + '</span></button>'; }).join('') + '</div>'; $('#pad').innerHTML = h; thumbs(); }
  $('#pad').addEventListener('click', function (e) { var b = e.target.closest('[data-pk]'); if (!b || b.disabled) return; vib(15); send({ t: 'press', k: b.dataset.pk }); });
  function ask() { if (me.name && me.av) return net(); var av = me.av || pick(AV); $('#pad').innerHTML = '<div class="panel"><h2>' + tt('whoAreYou') + '</h2><input class="inp" id="pN" maxlength="12" placeholder="' + esc(tx('nameP')) + '" value="' + esc(me.name) + '"><div class="avs">' + AV.map(function (a) { return '<button class="avb' + (a === av ? ' on' : '') + '" data-pav="' + a + '">' + avH(a) + '</button>'; }).join('') + '</div><button class="big" id="pOk">' + ui('ok') + '<span>' + tt('enter') + '</span></button></div>'; $$('#pad .avb').forEach(function (b) { b.onclick = function () { av = b.dataset.pav; $$('#pad .avb').forEach(function (x) { x.classList.toggle('on', x === b); }); }; }); $('#pOk').onclick = function () { me.av = av; me.name = ($('#pN').value.trim() || tx('player')).slice(0, 12); LS('ac-av', me.av); LS('ac-name', me.name); net(); }; }
  function net() { draw(); if (!window.Peer || !navigator.onLine) { $('#pSt').innerHTML = tt('noNet'); return; } pr = new Peer({ debug: 0 }); pr.on('open', dial); pr.on('error', function (e) { if (e.type === 'peer-unavailable' && tr++ < 20) setTimeout(dial, 1500); }); pr.on('disconnected', function () { setTimeout(function () { if (!pr.destroyed && pr.disconnected) pr.reconnect(); }, 1500); }); }
  function dial() { var c = pr.connect(PREFIX + c0, { reliable: true, serialization: 'json' }); conn = c; setTimeout(function () { if (conn !== c || on || pr.destroyed) return; try { c.close(); } catch (e) {} dial(); }, 9000); c.on('open', function () { on = true; tr = 0; c.send({ t: 'hello', pid: pid, name: me.name, av: me.av }); draw(); vib(30); }); c.on('data', function (m) { if (m.t === 'state') { st = m; if (m.lang && m.lang !== S.ui) { S.ui = m.lang; prefs(); } draw(); } else if (m.t === 'lang' || m.t === 'welcome') { S.ui = m.lang; prefs(); draw(); } else if (m.t === 'vib') vib(m.p); else if (m.t === 'home' && HUB) toHub(); }); c.on('close', function () { on = false; draw(); if (HUB) setTimeout(toHub, 1200); else setTimeout(dial, 2000); }); }
  $$('#langSeg button').forEach(function (b) { b.onclick = function () { if (!b.dataset.lang) return; S.ui = b.dataset.lang; prefs(); send({ t: 'lang', lang: S.ui }); draw(); }; }); document.addEventListener('pointerdown', function () { try { if (navigator.wakeLock) navigator.wakeLock.request('screen').catch(function () {}); } catch (e) {} }, { once: true }); ask();
}

/* ================= ARRANQUE ================= */
V.init($('#cv'), $('#hots')); prefs(); var pc = (QS.get('c') || '').replace(/\D/g, '').slice(0, 4);
if (pc.length === 4) startPad(pc); else { if (!roster().length) { var ids = Object.keys(S.profiles); if (ids.length === 1) S.roster = ids; } rStart(); show('start'); menuScene(); host(); addEventListener('online', function () { if (!peer) host(); }); }
document.addEventListener('pointerdown', function () { ac(); }, { once: true });
document.addEventListener('visibilitychange', function () { if (document.hidden) { if (ME) ME.pause(); curM = null; hush(); } else if (AC) music(wantM); });
if ('serviceWorker' in navigator && location.hostname !== 'localhost' && !framed) navigator.serviceWorker.register('sw.js').catch(function () {});
window.__ac = { S: S, V: V, get G() { return G; }, get cur() { return cur; }, startLevel: startLevel, move: move, pressK: pressK, setLang: setLang, save: save, newProfile: newProfile, solve: solve, stopSol: stopSol, answer: answer, weigh: weigh, accuse: accuse, closeOv: closeOv, show: show, openWorlds: openWorlds, openLevels: openLevels, win: win, api: api };
})();
