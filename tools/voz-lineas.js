/* node tools/voz-lineas.js > lineas.json — todas las frases que dice el narrador, en los dos idiomas */
const { LEVELS } = require('../js/levels.js');
const out = []; const add = (k, es, en) => out.push({ k, es, en });
const dot = s => /[.!?…”]$/.test(s) ? s : s + '.';
for (const L of LEVELS) {
  const r = (L.r || []);
  add(L.id, [L.s[0], ...r.map(x => dot(x[2])), L.g[0]].join(' '), [L.s[1], ...r.map(x => dot(x[3])), L.g[1]].join(' '));
  add(L.id + '_tip', L.tip[0], L.tip[1]); add(L.id + '_aha', L.aha[0], L.aha[1]);
  if (L.type === 'quien') { const T = require('../js/dichos.js'); L.says.forEach((d, i) => add(L.id + '_d' + i, T.say(L, i, 'es'), T.say(L, i, 'en'))); }
}
const pr = t => t.replace(/\bEl granjero\b/g, 'La princesa').replace(/\bel granjero\b/g, 'la princesa').replace(/\bentra él\b/g, 'entra ella').replace('princesa cruza solo', 'princesa cruza sola'), pe = t => t.replace(/\bfarmer\b/g, 'princess').replace(/\bhis\b/g, 'her').replace(/\bhim\b/g, 'her');
for (const x of out.slice()) if (/granjero/.test(x.es)) add(x.k + '_p', pr(x.es), pe(x.en));
const seen = {}; for (const L of LEVELS) for (const x of (L.rules || [])) if (x.es && !seen[x.es]) { seen[x.es] = 1; }
Object.keys(seen).forEach((es, i) => { let en; for (const L of LEVELS) for (const x of (L.rules || [])) if (x.es === es) en = x.en; add('mal_' + es.toLowerCase().normalize('NFD').replace(/[^a-z ]/g, '').trim().split(' ').slice(0, 9).join('-'), es, en); });
[['bien1', '¡Muy bien! ¡Lo resolviste!', 'Great job! You solved it!'], ['bien2', '¡Excelente! ¡Qué cabeza!', 'Excellent! What a mind!'], ['bien3', '¡Eso! ¡Sos un genio!', 'Yes! You are a genius!'], ['perfecto', '¡Perfecto! ¡Con los pasos justos!', 'Perfect! In the fewest steps!'],
 ['trabado', '¡Se trabaron! Deshacé y probá de nuevo.', 'They are stuck! Undo and try again.'], ['tiempo', '¡Se apagó el farol! Probá otra vez.', 'The lantern went out! Try again.'], ['nofue', 'No fue. Fijate por qué.', 'Not that one. See why.'], ['hola', '¡Hola! Soy Huesito. ¿Pensamos juntos?', 'Hi! I am Huesito. Shall we think together?'], ['solucion', 'Mirá con atención. Después te toca a vos.', 'Watch carefully. Then it is your turn.'], ['pensa', 'Tomate tu tiempo. Pensar es el juego.', 'Take your time. Thinking is the game.']].forEach(x => add(...x));
console.log(JSON.stringify(out));
