/* Acertijos — niveles. Todo en castellano (es) e inglés (en). Los números los comprueba tools/test.js con el solucionador. */
(function (root) {
'use strict';
var F = { k: 'granjero', sp: 'granjero', row: 1, es: 'el granjero', en: 'the farmer' }, W = { k: 'lobo', sp: 'lobo', es: 'el lobo', en: 'the wolf' }, Z = { k: 'zorro', sp: 'zorro', es: 'el zorro', en: 'the fox' },
    O = { k: 'oveja', sp: 'oveja', es: 'la oveja', en: 'the sheep' }, P = { k: 'planta', sp: 'planta', es: 'la plantita', en: 'the plant' };
function par(a, b, es, en, g) { return { t: 'par', a: a, b: b, guard: g || ['granjero'], es: es, en: en }; }
var R_WO = par('lobo', 'oveja', '¡El lobo se quedó solo con la oveja!', 'The wolf was left alone with the sheep!'),
    R_ZO = par('zorro', 'oveja', '¡El zorro se quedó solo con la oveja!', 'The fox was left alone with the sheep!'),
    R_WZ = par('lobo', 'zorro', '¡El lobo y el zorro se pelearon!', 'The wolf and the fox got into a fight!'),
    R_OP = par('oveja', 'planta', '¡La oveja se comió la plantita!', 'The sheep ate the plant!');
function rep(n, o, sp) { var a = []; for (var i = 0; i < n; i++) { var c = {}; for (var k in o) c[k] = o[k]; if (sp) c.sp = sp[i % sp.length]; a.push(c); } return a; }
var OV = { k: 'oveja', sp: 'oveja', row: 1, es: 'una oveja', en: 'a sheep' }, LO = { k: 'lobo', sp: 'lobo', row: 1, es: 'un lobo', en: 'a wolf' }, LN = { k: 'lobo', sp: 'lobo', es: 'un lobo', en: 'a wolf' };
var MAY = { t: 'mayoria', a: 'lobo', b: 'oveja', es: '¡Quedaron más lobos que ovejas!', en: 'There were more wolves than sheep!' };
var MAMA = { k: 'mama', sp: 'mama', w: 2, row: 1, es: 'la mamá', en: 'Mom' }, PAPA = { k: 'papa', sp: 'papa', w: 2, row: 1, es: 'el papá', en: 'Dad' },
    NENA = { k: 'nena', sp: 'nena', row: 1, es: 'la nena', en: 'the girl' }, NENE = { k: 'nene', sp: 'nene', row: 1, es: 'el nene', en: 'the boy' };
var V = { vaca: ['la vaca', 'the cow'], cerdo: ['el chancho', 'the pig'], perro: ['el perro', 'the dog'], zorro: ['el zorro', 'the fox'], burro: ['el burro', 'the donkey'] };

var WORLDS = [
  { id: 'rio', icon: 'w_rio', color: '#35b7ff', es: 'El río', en: 'The river', des: 'Cruzá a todos en la balsa', den: 'Take everyone across on the raft' },
  { id: 'baldes', icon: 'w_baldes', color: '#2fd6b5', es: 'Los baldes', en: 'The buckets', des: 'Medí el agua justa', den: 'Measure the exact amount of water' },
  { id: 'ranas', icon: 'w_ranas', color: '#7bd63c', es: 'La laguna', en: 'The pond', des: 'Cambiá las ranas de lado', den: 'Swap the frogs over' },
  { id: 'puente', icon: 'w_puente', color: '#8f7bff', es: 'El puente de noche', en: 'The night bridge', des: 'Crucen antes de que se apague el farol', den: 'Cross before the lantern goes out' },
  { id: 'torre', icon: 'w_torre', color: '#ff8a3d', es: 'La torre', en: 'The tower', des: 'Mudá la torre de aros', den: 'Move the tower of rings' },
  { id: 'balanza', icon: 'w_balanza', color: '#ffc53d', es: 'La balanza', en: 'The scale', des: 'Descubrí la moneda falsa', den: 'Find the fake coin' },
  { id: 'quien', icon: 'w_quien', color: '#ff5fa2', es: '¿Quién fue?', en: 'Who did it?', des: 'Descubrí quién miente', den: 'Find out who is lying' }
];

var LEVELS = [
/* ================= RÍO ================= */
{ id: 'r1', w: 'rio', d: 0, type: 'rio', cap: 2, items: [F, O, P], rules: [R_OP],
  t: ['La oveja golosa', 'The hungry sheep'],
  s: ['El granjero tiene que cruzar el río con su oveja y su plantita. En la balsa entra él y una cosa más.', 'The farmer has to cross the river with his sheep and his plant. The raft fits him and one more thing.'],
  r: [['oveja', 'planta', 'Si se quedan solas, la oveja se come la plantita.', 'If they are left alone, the sheep eats the plant.']],
  g: ['Llevá a los tres al otro lado.', 'Take all three to the other side.'],
  tip: ['¿Qué pasa si el granjero cruza solo? Fijate quiénes se quedan juntos.', 'What happens if the farmer crosses alone? Look at who stays together.'],
  aha: ['Nunca hay que dejar juntas a la oveja y la plantita sin el granjero.', 'Never leave the sheep and the plant together without the farmer.'] },
{ id: 'r2', w: 'rio', d: 0, type: 'rio', cap: 2, weight: 1, items: [MAMA, NENA, NENE], rules: [],
  t: ['Mamá pesa más', 'Mom is heavier'],
  s: ['Una mamá y sus dos hijos quieren cruzar. La balsa aguanta a los dos chicos juntos, o a la mamá sola. Todos saben remar.', 'A mom and her two kids want to cross. The raft can hold both kids together, or Mom alone. Everyone can row.'],
  r: [['nena', 'nene', 'Dos chicos juntos: ¡sí!', 'Two kids together: yes!'], ['mama', 'nena', 'Mamá con un chico: ¡se hunde!', 'Mom with a kid: it sinks!', 1]],
  g: ['Que crucen los tres.', 'Get all three across.'],
  tip: ['Alguien tiene que traer la balsa de vuelta. ¿Y si primero cruzan los dos chicos?', 'Someone has to bring the raft back. What if both kids cross first?'],
  aha: ['Los chicos cruzan primero: así siempre queda uno del otro lado para devolver la balsa.', 'The kids go first, so there is always one on the other side to bring the raft back.'] },
{ id: 'r3', w: 'rio', d: 1, type: 'rio', cap: 2, items: [F, W, O, P], rules: [R_WO, R_OP],
  t: ['El lobo, la oveja y la plantita', 'The wolf, the sheep and the plant'],
  s: ['El granjero tiene un lobo, una oveja y una plantita. En la balsa entra él y uno solo de los tres.', 'The farmer has a wolf, a sheep and a plant. The raft fits him and only one of the three.'],
  r: [['lobo', 'oveja', 'Solos, el lobo se come a la oveja.', 'Alone, the wolf eats the sheep.'], ['oveja', 'planta', 'Solas, la oveja se come la plantita.', 'Alone, the sheep eats the plant.']],
  g: ['Cruzá a los tres sin que nadie se coma a nadie.', 'Get all three across without anyone being eaten.'],
  tip: ['A veces, para avanzar, hay que volver con alguien en la balsa.', 'Sometimes, to move forward, you have to bring someone back.'],
  aha: ['El truco es traer de vuelta a la oveja. ¡Volver también es avanzar!', 'The trick is bringing the sheep back. Going back can be moving forward!'] },
{ id: 'r4', w: 'rio', d: 1, type: 'rio', cap: 3, items: [F, W, Z, O, P], rules: [R_WO, R_ZO, R_WZ, R_OP],
  t: ['¡Se sumó el zorro!', 'The fox joins in!'],
  s: ['Ahora también viene el zorro. Por suerte la balsa es más grande: entra el granjero y dos más.', 'Now the fox is coming too. Luckily the raft is bigger: it fits the farmer and two more.'],
  r: [['lobo', 'oveja', 'El lobo se come a la oveja.', 'The wolf eats the sheep.'], ['zorro', 'oveja', 'El zorro también.', 'So does the fox.'], ['lobo', 'zorro', 'El lobo y el zorro se pelean.', 'The wolf and the fox fight.'], ['oveja', 'planta', 'La oveja se come la plantita.', 'The sheep eats the plant.']],
  g: ['Cruzá a todos en paz.', 'Get everyone across in peace.'],
  tip: ['Buscá qué parejas se pueden quedar solas sin problema. ¡Hay dos!', 'Look for the pairs that can stay alone with no trouble. There are two!'],
  aha: ['El granjero se lleva y trae a los peleadores para que nunca queden sin vigilancia.', 'The farmer keeps ferrying the troublemakers so they are never left unwatched.'] },
{ id: 'r5', w: 'rio', d: 1, type: 'rio', cap: 2, weight: 1, items: [MAMA, PAPA, NENA, NENE], rules: [],
  t: ['Toda la familia', 'The whole family'],
  s: ['Mamá, papá y los dos chicos quieren cruzar. La balsa aguanta a un grande solo o a dos chicos.', 'Mom, Dad and the two kids want to cross. The raft holds one grown-up alone, or two kids.'],
  r: [['nena', 'nene', 'Dos chicos juntos: ¡sí!', 'Two kids together: yes!'], ['mama', 'papa', 'Dos grandes juntos: ¡se hunde!', 'Two grown-ups together: it sinks!', 1]],
  g: ['Que crucen los cuatro.', 'Get all four across.'],
  tip: ['Resolvé primero cómo cruzar a un solo grande. Después repetí.', 'First work out how to get just one grown-up across. Then repeat.'],
  aha: ['Un problema grande a veces es uno chico repetido dos veces.', 'A big problem is sometimes a small one done twice.'] },
{ id: 'r6', w: 'rio', d: 2, type: 'rio', cap: 2, items: rep(3, OV).concat(rep(3, LO)), rules: [MAY],
  t: ['Tres ovejas y tres lobos', 'Three sheep and three wolves'],
  s: ['Tres ovejas y tres lobos quieren cruzar. En la balsa entran dos y todos saben remar.', 'Three sheep and three wolves want to cross. The raft holds two and everyone can row.'],
  r: [['lobo', 'oveja', 'Si en una orilla hay más lobos que ovejas, ¡se las comen!', 'If there are more wolves than sheep on a bank, they eat them!']],
  g: ['Cruzá a los seis. En cada orilla, nunca más lobos que ovejas.', 'Get all six across. Never more wolves than sheep on a bank.'],
  tip: ['Si en una orilla no hay ninguna oveja, los lobos no molestan a nadie.', 'If there are no sheep on a bank, the wolves bother nobody.'],
  aha: ['En la mitad hay que volver con uno de cada uno. Ese es el paso que nadie se imagina.', 'Halfway through you must go back with one of each. That is the step nobody expects.'] },
{ id: 'r7', w: 'rio', d: 2, type: 'rio', cap: 2, rules: [{ t: 'mamas', es: '¡Una cría quedó con otra mamá y sin la suya!', en: 'A baby was left with another mom and without its own!' }],
  items: [{ k: 'vaca', fam: 'vaca', sp: 'vaca', row: 1, es: 'la vaca', en: 'the cow' }, { k: 'ternero', fam: 'vaca', cria: 1, sp: 'vaca', small: 1, row: 1, es: 'el ternero', en: 'the calf' },
    { k: 'burro', fam: 'burro', sp: 'burro', row: 1, es: 'la burra', en: 'the donkey' }, { k: 'burrito', fam: 'burro', cria: 1, sp: 'burro', small: 1, row: 1, es: 'el burrito', en: 'the baby donkey' },
    { k: 'cerdo', fam: 'cerdo', sp: 'cerdo', row: 1, es: 'la chancha', en: 'the pig' }, { k: 'chanchito', fam: 'cerdo', cria: 1, sp: 'cerdo', small: 1, row: 1, es: 'el chanchito', en: 'the piglet' }],
  t: ['Cada cría con su mamá', 'Every baby with its mom'],
  s: ['Tres mamás y sus tres crías quieren cruzar. En la balsa entran dos y todos saben remar.', 'Three moms and their three babies want to cross. The raft holds two and everyone can row.'],
  r: [['vaca', 'burrito', 'Una cría no puede estar con otra mamá si no está la suya. ¡Se asusta!', 'A baby cannot be with another mom unless its own mom is there. It gets scared!']],
  g: ['Cruzá a las tres familias.', 'Get the three families across.'],
  tip: ['Las crías solas entre ellas están contentas. Usalo.', 'Babies on their own are happy together. Use that.'],
  aha: ['Primero cruzan las crías, después las mamás. En el medio vuelve una familia entera.', 'Babies cross first, then moms. In the middle a whole family goes back.'] },
{ id: 'r8', w: 'rio', d: 2, type: 'rio', cap: 3, items: rep(4, OV).concat(rep(4, LO)), rules: [MAY],
  t: ['La gran excursión', 'The big field trip'],
  s: ['Cuatro ovejas y cuatro lobos. La balsa es grande: entran tres. Todos saben remar.', 'Four sheep and four wolves. The raft is big: it holds three. Everyone can row.'],
  r: [['lobo', 'oveja', 'Nunca más lobos que ovejas: ni en las orillas ni en la balsa.', 'Never more wolves than sheep: not on the banks, not on the raft.']],
  g: ['Cruzá a los ocho.', 'Get all eight across.'],
  tip: ['En algún viaje conviene que crucen tres ovejas juntas.', 'On one trip it helps to send three sheep together.'],
  aha: ['Cuando las ovejas van en grupo, los lobos no pueden hacer nada.', 'When the sheep stick together, the wolves cannot do a thing.'] },
{ id: 'r9', w: 'rio', d: 3, type: 'rio', cap: 2, items: rep(3, OV).concat([{ k: 'lobo', sp: 'lobo', row: 1, hat: 1, es: 'el lobo capitán', en: 'the captain wolf' }], rep(2, LN)), rules: [MAY],
  t: ['Un solo lobo sabe remar', 'Only one wolf can row'],
  s: ['Otra vez tres ovejas y tres lobos, pero ahora de los lobos sólo rema el capitán, el del gorro. Las ovejas reman todas.', 'Three sheep and three wolves again, but now the only wolf who can row is the captain, the one with the hat. All the sheep can row.'],
  r: [['lobo', 'oveja', 'Si hay más lobos que ovejas, ¡se las comen!', 'If there are more wolves than sheep, they eat them!'], ['capitan', null, 'En cada viaje tiene que ir alguien que reme.', 'Every trip needs someone who can row.']],
  g: ['Cruzá a los seis.', 'Get all six across.'],
  tip: ['El lobo capitán vale oro: casi siempre tiene que estar cerca de la balsa.', 'The captain wolf is precious: he almost always needs to be near the raft.'],
  aha: ['El capitán va y viene más que nadie: es el que mueve a los otros lobos.', 'The captain goes back and forth more than anyone: he moves the other wolves.'] },
{ id: 'r10', w: 'rio', d: 3, type: 'rio', cap: 2,
  items: [{ k: 'rey', sp: 'rey', row: 1, es: 'el rey', en: 'the king' }, { k: 'reina', sp: 'reina', row: 1, es: 'la reina', en: 'the queen' }, { k: 'principe', sp: 'principe', es: 'un príncipe', en: 'a prince' }, { k: 'principe', sp: 'principe2', es: 'un príncipe', en: 'a prince' }, { k: 'princesa', sp: 'princesa', es: 'una princesa', en: 'a princess' }, { k: 'princesa', sp: 'princesa2', es: 'una princesa', en: 'a princess' }, { k: 'guardia', sp: 'guardia', row: 1, es: 'el guardia', en: 'the guard' }, { k: 'ladron', sp: 'ladron', es: 'el ladrón', en: 'the thief' }],
  rules: [par('rey', 'princesa', '¡El rey retó a las princesas y no estaba la reina!', 'The king scolded the princesses and the queen was not there!', ['reina']), par('reina', 'principe', '¡La reina retó a los príncipes y no estaba el rey!', 'The queen scolded the princes and the king was not there!', ['rey']),
    par('ladron', 'rey', '¡El ladrón le robó al rey!', 'The thief robbed the king!', ['guardia']), par('ladron', 'reina', '¡El ladrón le robó a la reina!', 'The thief robbed the queen!', ['guardia']), par('ladron', 'principe', '¡El ladrón le robó a un príncipe!', 'The thief robbed a prince!', ['guardia']), par('ladron', 'princesa', '¡El ladrón le robó a una princesa!', 'The thief robbed a princess!', ['guardia'])],
  t: ['El rey, la reina y el ladrón', 'The king, the queen and the thief'],
  s: ['Cruza toda la familia real con un guardia que cuida a un ladrón. En la balsa entran dos y sólo reman el rey, la reina y el guardia.', 'The whole royal family is crossing with a guard who watches a thief. The raft holds two, and only the king, the queen and the guard can row.'],
  r: [['rey', 'princesa', 'El rey reta a las princesas si no está la reina.', 'The king scolds the princesses if the queen is not there.'], ['reina', 'principe', 'La reina reta a los príncipes si no está el rey.', 'The queen scolds the princes if the king is not there.'], ['ladron', 'rey', 'El ladrón roba a cualquiera si no está el guardia. Solo no molesta.', 'The thief robs anyone if the guard is not there. Alone he is harmless.']],
  g: ['Cruzá a los ocho. ¡Es el más difícil del río!', 'Get all eight across. It is the hardest one on the river!'],
  tip: ['El guardia y el ladrón arrancan. Después, el ladrón viaja mucho más de lo que pensás.', 'The guard and the thief go first. After that, the thief travels far more than you think.'],
  aha: ['¡Diecisiete viajes! Si llegaste hasta acá, sos una mente brillante.', 'Seventeen trips! If you made it here, you have a brilliant mind.'] },

/* ================= BALDES ================= */
{ id: 'b1', w: 'baldes', d: 0, type: 'baldes', caps: [3, 1], tap: 1, goal: 2,
  t: ['Dos litros para Huesito', 'Two liters for Huesito'], s: ['Huesito tiene sed y quiere exactamente dos litros de agua. Hay un balde de tres litros y uno de un litro.', 'Huesito is thirsty and wants exactly two liters of water. There is a three-liter bucket and a one-liter bucket.'],
  g: ['Dejá 2 litros justos en un balde.', 'Leave exactly 2 liters in a bucket.'], tip: ['Al pasar agua de un balde a otro, para cuando el otro se llena. ¿Cuánto sobra?', 'When you pour from one bucket to another, it stops when the other is full. How much is left?'],
  aha: ['Tres menos uno es dos: ¡los baldes también restan!', 'Three minus one is two: buckets can subtract!'] },
{ id: 'b2', w: 'baldes', d: 0, type: 'baldes', caps: [5, 2], tap: 1, goal: 1,
  t: ['Un litrito', 'Just one liter'], s: ['Ahora hay un balde de cinco litros y uno de dos. Huesito quiere un solo litro.', 'Now there is a five-liter bucket and a two-liter bucket. Huesito wants just one liter.'],
  g: ['Dejá 1 litro justo en un balde.', 'Leave exactly 1 liter in a bucket.'], tip: ['Podés vaciar el balde chico y volver a usarlo.', 'You can empty the small bucket and use it again.'],
  aha: ['Sacar dos, y otra vez dos: cinco menos cuatro es uno.', 'Take away two, and two again: five minus four is one.'] },
{ id: 'b3', w: 'baldes', d: 1, type: 'baldes', caps: [5, 3], tap: 1, goal: 4,
  t: ['El clásico de los cuatro litros', 'The classic four liters'], s: ['Con un balde de cinco litros y uno de tres, hay que conseguir cuatro litros. No hay marcas ni trampas.', 'With a five-liter bucket and a three-liter bucket, you need to get four liters. No marks, no tricks.'],
  g: ['Dejá 4 litros justos en un balde.', 'Leave exactly 4 liters in a bucket.'], tip: ['Si en el de tres hay dos litros, ¿cuánto lugar le queda?', 'If the three-liter bucket has two liters in it, how much room is left?'],
  aha: ['El lugar vacío también sirve para medir.', 'Empty space is a measuring tool too.'] },
{ id: 'b4', w: 'baldes', d: 2, type: 'baldes', caps: [8, 5, 3], init: [8, 0, 0], want: [4, 4, 0],
  t: ['Mitad y mitad', 'Half and half'], s: ['El balde grande tiene ocho litros y se cortó el agua: no se puede llenar ni tirar. Hay que repartir en partes iguales usando los de cinco y tres.', 'The big bucket holds eight liters and the water is cut off: no refilling and no spilling. Split it evenly using the five and the three.'],
  g: ['Dejá 4 litros en el grande y 4 en el mediano.', 'Leave 4 liters in the big one and 4 in the middle one.'], tip: ['Buscá la forma de que quede un litro solo en algún balde.', 'Look for a way to get exactly one liter alone in some bucket.'],
  aha: ['Este acertijo tiene unos ochocientos años. ¡Y sigue haciendo pensar!', 'This puzzle is about eight hundred years old. And it still makes people think!'] },
{ id: 'b5', w: 'baldes', d: 2, type: 'baldes', caps: [9, 4], tap: 1, goal: 6,
  t: ['Seis litros', 'Six liters'], s: ['Un balde de nueve litros y uno de cuatro. Huesito invitó amigos y necesita seis litros.', 'A nine-liter bucket and a four-liter bucket. Huesito invited friends and needs six liters.'],
  g: ['Dejá 6 litros justos en un balde.', 'Leave exactly 6 liters in a bucket.'], tip: ['Pensalo de atrás para adelante: ¿qué te gustaría tener un paso antes del final?', 'Think backwards: what would you like to have one step before the end?'],
  aha: ['Empezar por el final es uno de los mejores trucos para pensar.', 'Starting from the end is one of the best thinking tricks.'] },
{ id: 'b6', w: 'baldes', d: 3, type: 'baldes', caps: [12, 7, 5], init: [12, 0, 0], want: [6, 6, 0],
  t: ['Doce para dos', 'Twelve for two'], s: ['Doce litros en el balde grande, sin canilla y sin tirar nada. Con los de siete y cinco, repartí en partes iguales.', 'Twelve liters in the big bucket, no tap and no spilling. Using the seven and the five, split it evenly.'],
  g: ['Dejá 6 litros en el grande y 6 en el mediano.', 'Leave 6 liters in the big one and 6 in the middle one.'], tip: ['Hay un ritmo que se repite: llenar el mediano, pasar al chico, devolver al grande.', 'There is a rhythm: fill the middle one, pour into the small one, return to the big one.'],
  aha: ['Once pasos seguidos sin perderse. ¡Eso es concentración!', 'Eleven steps in a row without getting lost. That is focus!'] },

/* ================= RANAS ================= */
{ id: 'f1', w: 'ranas', d: 0, type: 'ranas', n: 1, t: ['Permiso, ranita', 'Excuse me, frog'], s: ['La rana verde y la rana naranja quieren cambiar de lugar. Pueden avanzar a la hoja libre o saltar por encima de una rana. ¡Nunca para atrás!', 'The green frog and the orange frog want to swap places. They can step to the free leaf or jump over one frog. Never backwards!'],
  g: ['Que cada rana termine del otro lado.', 'Each frog must end up on the other side.'], tip: ['Tocá una rana: si puede moverse, va sola a la hoja libre.', 'Tap a frog: if it can move, it goes to the free leaf.'], aha: ['Un paso y dos saltos. ¡Así de fácil!', 'One step and two jumps. That easy!'] },
{ id: 'f2', w: 'ranas', d: 1, type: 'ranas', n: 2, t: ['Dos contra dos', 'Two against two'], s: ['Ahora son dos verdes y dos naranjas. Avanzan un lugar o saltan por encima de una sola rana, siempre para adelante.', 'Now there are two green and two orange. They move one spot or jump over just one frog, always forward.'],
  g: ['Las verdes a la derecha y las naranjas a la izquierda.', 'Green to the right and orange to the left.'], tip: ['Si dos ranas del mismo color quedan pegadas en el medio, se traba todo.', 'If two frogs of the same color end up together in the middle, everything jams.'], aha: ['El secreto es que queden siempre intercaladas: verde, naranja, verde, naranja.', 'The secret is to keep them alternating: green, orange, green, orange.'] },
{ id: 'f3', w: 'ranas', d: 2, type: 'ranas', n: 3, t: ['La laguna llena', 'The crowded pond'], s: ['Tres ranas verdes, tres naranjas y una sola hoja libre. Un paso en falso y se traban.', 'Three green frogs, three orange frogs and just one free leaf. One wrong step and they get stuck.'],
  g: ['Las verdes a la derecha y las naranjas a la izquierda.', 'Green to the right and orange to the left.'], tip: ['Contá los movimientos por color: una, dos, tres, tres, tres, dos, una.', 'Count the moves by color: one, two, three, three, three, two, one.'], aha: ['Quince movimientos con un ritmo perfecto: 1, 2, 3, 3, 3, 2, 1.', 'Fifteen moves in a perfect rhythm: 1, 2, 3, 3, 3, 2, 1.'] },
{ id: 'f4', w: 'ranas', d: 3, type: 'ranas', n: 4, t: ['Tránsito en la laguna', 'Rush hour at the pond'], s: ['Cuatro y cuatro. Son veinticuatro movimientos y ni uno puede estar mal.', 'Four and four. It takes twenty-four moves and not one can be wrong.'],
  g: ['Las verdes a la derecha y las naranjas a la izquierda.', 'Green to the right and orange to the left.'], tip: ['Es el mismo ritmo que con tres, pero un poco más largo.', 'It is the same rhythm as with three, just a bit longer.'], aha: ['Encontraste un patrón y lo hiciste crecer. ¡Eso es matemática de verdad!', 'You found a pattern and made it grow. That is real math!'] },

/* ================= PUENTE ================= */
{ id: 'p1', w: 'puente', d: 0, type: 'puente', cap: 2, who: ['zorro', 'perro', 'burro'], t: ['Un solo farol', 'Just one lantern'], tm: [1, 2, 5], limit: 8, n: 3,
  s: ['Es de noche y hay un solo farol. Cruzan de a dos como máximo, siempre con el farol, y van al ritmo del más lento.', 'It is night and there is only one lantern. At most two can cross at a time, always with the lantern, at the speed of the slower one.'],
  g: ['Que crucen los tres en 8 minutos o menos.', 'Get all three across in 8 minutes or less.'], tip: ['Alguien tiene que volver con el farol. ¿Quién conviene que vuelva?', 'Someone has to bring the lantern back. Who should it be?'], aha: ['El farol lo trae de vuelta siempre el más rápido.', 'The fastest one always brings the lantern back.'] },
{ id: 'p2', w: 'puente', d: 1, type: 'puente', cap: 2, who: ['zorro', 'perro', 'burro', 'vaca'], t: ['Cuatro amigos', 'Four friends'], tm: [1, 4, 5, 6], limit: 17,
  s: ['Ahora son cuatro. El zorro tarda un minuto, el perro cuatro, el burro cinco y la vaca seis.', 'Now there are four. The fox takes one minute, the dog four, the donkey five and the cow six.'],
  g: ['Que crucen los cuatro en 17 minutos o menos.', 'Get all four across in 17 minutes or less.'], tip: ['Acá el zorro puede acompañar a todos, uno por uno.', 'Here the fox can walk everyone across, one by one.'], aha: ['El más rápido acompaña a todos. Pero ojo: ¡no siempre es lo mejor!', 'The fastest walks everyone over. But careful: that is not always the best way!'] },
{ id: 'p3', w: 'puente', d: 2, type: 'puente', cap: 2, who: ['zorro', 'perro', 'burro', 'vaca'], t: ['Diecisiete minutos', 'Seventeen minutes'], tm: [1, 2, 5, 10], limit: 17,
  s: ['Parece igual que el anterior, pero no: ahora tardan uno, dos, cinco y diez minutos. El farol dura diecisiete.', 'It looks just like the last one, but it is not: now they take one, two, five and ten minutes. The lantern lasts seventeen.'],
  g: ['Que crucen los cuatro en 17 minutos o menos.', 'Get all four across in 17 minutes or less.'], tip: ['¿Y si los dos más lentos cruzan juntos? Tiene que haber alguien rápido esperando del otro lado.', 'What if the two slowest cross together? Someone fast has to be waiting on the other side.'], aha: ['Los dos lentos juntos: así el de cinco viaja gratis con el de diez.', 'The two slow ones together: the five rides for free with the ten.'] },
{ id: 'p4', w: 'puente', d: 3, type: 'puente', cap: 2, who: ['zorro', 'perro', 'oveja', 'burro', 'vaca'], t: ['Cinco en la oscuridad', 'Five in the dark'], tm: [1, 3, 6, 8, 12], limit: 29,
  s: ['Son cinco y tardan uno, tres, seis, ocho y doce minutos. El farol aguanta veintinueve minutos, ni uno más.', 'There are five of them, taking one, three, six, eight and twelve minutes. The lantern lasts twenty-nine minutes, not one more.'],
  g: ['Que crucen los cinco en 29 minutos o menos.', 'Get all five across in 29 minutes or less.'], tip: ['Usá el truco de los dos lentos juntos una vez, y después pensá de nuevo.', 'Use the trick of pairing the two slowest once, and then think again.'], aha: ['Mezclaste dos estrategias distintas. ¡Nivel genio!', 'You mixed two different strategies. Genius level!'] },

/* ================= TORRE ================= */
{ id: 't1', w: 'torre', d: 0, type: 'torre', n: 2, t: ['Dos aros', 'Two rings'], s: ['Hay que mudar la torre al palo de la derecha. Se mueve un aro por vez, y nunca uno grande arriba de uno chico.', 'Move the tower to the peg on the right. One ring at a time, and never a big one on top of a small one.'], g: ['Pasá toda la torre al palo de la bandera.', 'Move the whole tower to the peg with the flag.'], tip: ['El palo del medio sirve para apoyar un ratito.', 'The middle peg is a good place to rest a ring for a while.'], aha: ['El chico se corre, pasa el grande, y el chico vuelve arriba.', 'The small one steps aside, the big one goes, and the small one hops back on.'] },
{ id: 't2', w: 'torre', d: 1, type: 'torre', n: 3, t: ['Tres aros', 'Three rings'], s: ['Con tres aros ya hay que pensar un poco más. Un aro por vez, nunca uno grande sobre uno chico.', 'With three rings you need to think a bit more. One ring at a time, never a big one on a small one.'], g: ['Pasá toda la torre al palo de la bandera.', 'Move the whole tower to the peg with the flag.'], tip: ['Para mover el aro más grande, los otros dos tienen que estar en el palo del medio.', 'To move the biggest ring, the other two must be on the middle peg.'], aha: ['Primero mudás una torre de dos, después el grande, y otra vez la torre de dos.', 'First you move a tower of two, then the big one, then the tower of two again.'] },
{ id: 't3', w: 'torre', d: 2, type: 'torre', n: 4, t: ['Cuatro aros', 'Four rings'], s: ['Quince movimientos si no te equivocás. Un aro por vez, nunca uno grande sobre uno chico.', 'Fifteen moves if you make no mistakes. One ring at a time, never a big one on a small one.'], g: ['Pasá toda la torre al palo de la bandera.', 'Move the whole tower to the peg with the flag.'], tip: ['El aro más chico se mueve una vez sí y una vez no.', 'The smallest ring moves every other turn.'], aha: ['Cada aro nuevo duplica el trabajo y suma uno: 3, 7, 15…', 'Every new ring doubles the work plus one: 3, 7, 15…'] },
{ id: 't4', w: 'torre', d: 3, type: 'torre', n: 5, t: ['Cinco aros', 'Five rings'], s: ['Treinta y un movimientos. Dicen que con sesenta y cuatro aros tardarías más que la edad del universo.', 'Thirty-one moves. They say that with sixty-four rings it would take longer than the age of the universe.'], g: ['Pasá toda la torre al palo de la bandera.', 'Move the whole tower to the peg with the flag.'], tip: ['Con cantidad impar de aros, el primer movimiento del chiquito es al palo de la bandera.', 'With an odd number of rings, the first move of the tiny one is to the flag peg.'], aha: ['¡Treinta y uno! Ya podés mudar cualquier torre del mundo.', 'Thirty-one! Now you can move any tower in the world.'] },

/* ================= BALANZA ================= */
{ id: 'c1', w: 'balanza', d: 0, type: 'balanza', n: 3, mode: 'light', max: 1, t: ['Una pesada y listo', 'One weighing and done'], s: ['Una de estas tres monedas es falsa y pesa menos. Podés usar la balanza una sola vez.', 'One of these three coins is fake and weighs less. You can use the scale only once.'], g: ['Descubrí la moneda falsa.', 'Find the fake coin.'], tip: ['No hace falta pesar las tres. ¿Qué pasa si la balanza queda derecha?', 'You do not need to weigh all three. What if the scale stays level?'], aha: ['Si queda derecha, la falsa es la que no pesaste. ¡No pesar también da información!', 'If it stays level, the fake is the one you did not weigh. Not weighing tells you something too!'] },
{ id: 'c2', w: 'balanza', d: 1, type: 'balanza', n: 9, mode: 'light', max: 2, t: ['Nueve monedas', 'Nine coins'], s: ['Entre nueve monedas hay una falsa que pesa menos. Tenés sólo dos pesadas.', 'Among nine coins there is one fake that weighs less. You only have two weighings.'], g: ['Descubrí la moneda falsa en 2 pesadas.', 'Find the fake coin in 2 weighings.'], tip: ['Armá tres grupos iguales, no dos.', 'Make three equal groups, not two.'], aha: ['La balanza da tres respuestas, así que conviene dividir en tres.', 'The scale gives three answers, so split into three.'] },
{ id: 'c3', w: 'balanza', d: 2, type: 'balanza', n: 4, mode: 'any', max: 2, t: ['La moneda rara', 'The odd coin'], s: ['Una de las cuatro monedas es falsa, pero no sabemos si pesa más o menos. Dos pesadas.', 'One of the four coins is fake, but we do not know if it is heavier or lighter. Two weighings.'], g: ['Descubrí cuál es la moneda falsa en 2 pesadas.', 'Find out which coin is fake in 2 weighings.'], tip: ['Una moneda que ya sabés que es buena sirve para comparar.', 'A coin you already know is real is great for comparing.'], aha: ['Las monedas buenas son herramientas: comparás contra ellas.', 'Real coins are tools: compare against them.'] },
{ id: 'c4', w: 'balanza', d: 3, type: 'balanza', n: 12, mode: 'any', max: 3, t: ['Las doce monedas', 'The twelve coins'], s: ['Doce monedas, una falsa, y no se sabe si pesa más o menos. Tres pesadas. Es uno de los acertijos más famosos del mundo.', 'Twelve coins, one fake, and nobody knows if it is heavier or lighter. Three weighings. It is one of the most famous puzzles in the world.'], g: ['Descubrí cuál es la moneda falsa en 3 pesadas.', 'Find out which coin is fake in 3 weighings.'], tip: ['Empezá con cuatro contra cuatro. Después, animate a cambiar monedas de plato.', 'Start with four against four. Then dare to swap coins between the pans.'], aha: ['Cambiar monedas de plato fue la clave. Esto lo resuelve muy poca gente.', 'Swapping coins between pans was the key. Very few people solve this one.'] },

/* ================= QUIÉN FUE ================= */
{ id: 'q1', w: 'quien', d: 0, type: 'quien', who: ['vaca', 'cerdo', 'perro'], crime: 'torta', truths: 1, says: [['nofue', 0], ['fue', 0], ['nofue', 2]], t: ['¿Quién se comió la torta?', 'Who ate the cake?'], s: ['Alguien se comió la torta. Uno solo de los tres dice la verdad: los otros dos mienten.', 'Someone ate the cake. Only one of the three is telling the truth: the other two are lying.'], g: ['Descubrí quién fue.', 'Find out who did it.'], tip: ['Probá con cada uno: si fue ese, ¿cuántos dirían la verdad?', 'Try each one: if it was them, how many would be telling the truth?'], aha: ['Suponer y contar: así piensan los detectives.', 'Suppose and count: that is how detectives think.'] },
{ id: 'q2', w: 'quien', d: 1, type: 'quien', who: ['oveja', 'zorro', 'burro'], crime: 'flor', truths: 2, says: [['fue', 1], ['nofue', 0], ['fue', 0]], t: ['¿Quién pisó las flores?', 'Who stepped on the flowers?'], s: ['Alguien pisó las flores. Esta vez hay un solo mentiroso: los otros dos dicen la verdad.', 'Someone stepped on the flowers. This time there is only one liar: the other two are telling the truth.'], g: ['Descubrí quién fue.', 'Find out who did it.'], tip: ['Dos dicen cosas que no pueden ser verdad a la vez. Uno de ellos miente.', 'Two of them say things that cannot both be true. One of them is lying.'], aha: ['Cuando dos se contradicen, el mentiroso es uno de ellos: el tercero dice la verdad.', 'When two contradict each other, the liar is one of them, so the third is honest.'] },
{ id: 'q3', w: 'quien', d: 2, type: 'quien', who: ['vaca', 'cerdo', 'perro', 'zorro'], crime: 'maceta', truths: 1, says: [['fue', 1], ['fue', 3], ['nofue', 2], ['miente', 1]], t: ['¿Quién rompió la vasija?', 'Who broke the vase?'], s: ['La vasija está hecha pedazos. De los cuatro, uno solo dice la verdad.', 'The vase is in pieces. Out of the four, only one is telling the truth.'], g: ['Descubrí quién fue.', 'Find out who did it.'], tip: ['El chancho y el zorro dicen lo contrario: uno de los dos dice la verdad. ¿Y los demás?', 'The pig and the fox say opposite things: one of them is honest. So what about the rest?'], aha: ['Si la verdad está entre esos dos, todos los demás mienten. ¡Incluso el que dijo “yo no fui”!', 'If the truth is between those two, everyone else is lying. Even the one who said “it was not me”!'] },
{ id: 'q4', w: 'quien', d: 2, type: 'quien', who: ['oveja', 'cerdo', 'perro', 'zorro'], crime: 'leche', truths: 3, says: [['niFue', 1, 2], ['oFue', 0, 2], ['fue', 1], ['nofue', 3]], t: ['¿Quién se tomó la leche?', 'Who drank the milk?'], s: ['La botella de leche está vacía. De los cuatro, hay un solo mentiroso.', 'The milk bottle is empty. Out of the four, there is only one liar.'], g: ['Descubrí quién fue.', 'Find out who did it.'], tip: ['Lo que dice el perro choca con lo que dicen otros dos. ¿Quién miente?', 'What the dog says clashes with two of the others. So who is lying?'], aha: ['Si uno choca contra dos y hay un solo mentiroso, el mentiroso es el que está solo.', 'If one clashes with two and there is only one liar, the liar is the one standing alone.'] },
{ id: 'q5', w: 'quien', d: 3, type: 'quien', who: ['vaca', 'cerdo', 'perro', 'zorro', 'burro'], crime: 'tesoro', truths: 2, says: [['niFue', 4, 1], ['miente', 0], ['fue', 4], ['nofue', 3], ['miente', 2]], t: ['¿Quién se llevó el tesoro?', 'Who took the treasure?'], s: ['Desapareció el tesoro. De los cinco, exactamente dos dicen la verdad.', 'The treasure is gone. Out of the five, exactly two are telling the truth.'], g: ['Descubrí quién fue.', 'Find out who did it.'], tip: ['Hay dos parejas que se contradicen. En cada pareja, uno solo dice la verdad.', 'There are two pairs that contradict each other. In each pair, exactly one is honest.'], aha: ['Las dos verdades ya estaban en las parejas: el que quedaba solo mentía.', 'Both truths were inside the pairs, so the one left over was lying.'] }
];
LEVELS.forEach(function (L) { if (L.tm) L.t2 = L.tm; });
// el motor usa L.t para los tiempos del puente: se arma una copia para jugar
function game(L) { var g = {}; for (var k in L) g[k] = L[k]; if (L.type === 'puente') g.t = L.tm; return g; }
var api = { WORLDS: WORLDS, LEVELS: LEVELS, NAMES: V, game: game };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.LV = api;
})(typeof window !== 'undefined' ? window : globalThis);
