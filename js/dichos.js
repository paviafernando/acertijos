/* Acertijos — lo que dice cada sospechoso, en palabras */
(function (root) {
'use strict';
var N = { vaca: ['la vaca', 'the cow', 'La vaca', 'The cow'], cerdo: ['el chancho', 'the pig', 'El chancho', 'The pig'], perro: ['el perro', 'the dog', 'El perro', 'The dog'], zorro: ['el zorro', 'the fox', 'El zorro', 'The fox'], burro: ['el burro', 'the donkey', 'El burro', 'The donkey'], oveja: ['la oveja', 'the sheep', 'La oveja', 'The sheep'] };
function n(L, i, l, cap) { return N[L.who[i]][(cap ? 2 : 0) + (l === 'en' ? 1 : 0)]; }
function say(L, i, l) {
  var d = L.says[i], en = l === 'en', a = d[1], b = d[2];
  switch (d[0]) {
    case 'nofue': return a === i ? (en ? 'It was not me.' : 'Yo no fui.') : (en ? 'It was not ' + n(L, a, l) + '.' : 'No fue ' + n(L, a, l) + '.');
    case 'fue': return en ? 'It was ' + n(L, a, l) + '.' : 'Fue ' + n(L, a, l) + '.';
    case 'oFue': return en ? 'It was ' + n(L, a, l) + ' or ' + n(L, b, l) + '.' : 'Fue ' + n(L, a, l) + ' o ' + n(L, b, l) + '.';
    case 'niFue': return en ? 'It was neither ' + n(L, a, l) + ' nor ' + n(L, b, l) + '.' : 'No fue ni ' + n(L, a, l) + ' ni ' + n(L, b, l) + '.';
    case 'miente': return en ? n(L, a, l, 1) + ' is lying.' : n(L, a, l, 1) + ' miente.';
    case 'verdad': return en ? n(L, a, l, 1) + ' is telling the truth.' : n(L, a, l, 1) + ' dice la verdad.';
  }
}
var api = { say: say, name: function (id, l, cap) { return N[id][(cap ? 2 : 0) + (l === 'en' ? 1 : 0)]; } };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DICHOS = api;
})(typeof window !== 'undefined' ? window : globalThis);
