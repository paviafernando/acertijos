/* node tools/build_sw.js — arma sw.js con la lista de archivos para jugar sin internet */
const fs = require('fs'), path = require('path'), crypto = require('crypto'); const R = path.join(__dirname, '..'); const L = []; const h = crypto.createHash('md5');
(function w(d) { for (const f of fs.readdirSync(path.join(R, d)).sort()) { const p = path.join(d, f), s = fs.statSync(path.join(R, p)); if (s.isDirectory()) { if (!['tools', '.git', 'node_modules'].includes(p)) w(p); } else if (/\.(webp|png|mp3|woff2|js|css|webmanifest)$/.test(f) && f !== 'sw.js' && f !== 'icon-512.png') { L.push('/' + p.split(path.sep).join('/')); h.update(fs.readFileSync(path.join(R, p))); } } })('');
h.update(fs.readFileSync(path.join(R, 'index.html')));
fs.writeFileSync(path.join(R, 'sw.js'), `// generado por tools/build_sw.js: guarda todo el juego para que ande sin internet
const C = 'acertijos-${h.digest('hex').slice(0, 10)}';
const CORE = ${JSON.stringify(['/'].concat(L))};
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(C).then(async (c) => { for (let i = 0; i < CORE.length; i += 12) await Promise.all(CORE.slice(i, i + 12).map((u) => c.add(u).catch(() => {}))); })); });
self.addEventListener('activate', (e) => e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== C && k.indexOf('acertijos-') === 0) await caches.delete(k); await self.clients.claim(); })()));
const save = (key, r) => { if (r && r.status === 200) { const cp = r.clone(); caches.open(C).then((c) => c.put(key, cp)); } return r; };
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET') return; const u = new URL(req.url); if (u.origin !== location.origin) return;
  const key = req.mode === 'navigate' ? '/' : u.pathname;
  // el audio pide pedacitos (Range): se responde entero desde la caché
  if (/\\.(webp|png|mp3|woff2)$/.test(u.pathname)) { e.respondWith(caches.match(key).then((hit) => hit ? (req.headers.get('range') ? part(req, hit) : hit) : fetch(req).then((r) => save(key, r)))); return; }
  e.respondWith(fetch(req).then((r) => save(key, r)).catch(async () => (await caches.match(key)) || Response.error()));
});
async function part(req, hit) { const b = await hit.arrayBuffer(), m = /bytes=(\\d+)-(\\d*)/.exec(req.headers.get('range')) || [0, 0, ''], a = +m[1], z = m[2] ? Math.min(+m[2], b.byteLength - 1) : b.byteLength - 1; return new Response(b.slice(a, z + 1), { status: 206, headers: { 'Content-Range': 'bytes ' + a + '-' + z + '/' + b.byteLength, 'Content-Length': z - a + 1, 'Content-Type': hit.headers.get('Content-Type') || 'audio/mpeg', 'Accept-Ranges': 'bytes' } }); }
`); console.log(L.length, 'archivos', Math.round(L.reduce((a, f) => a + fs.statSync(path.join(R, f)).size, 0) / 1e5) / 10, 'MB');
