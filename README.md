# Acertijos 🧠

Juego familiar para pensar: acertijos animados como el del lobo, la oveja y la plantita. Con los cabezones y el estilo de Triples, pero sin apuro.

- **37 acertijos en 7 mundos**, de fácil a experto: 🛶 El río (10), 🪣 Los baldes (6), 🐸 La laguna (4), 🌉 El puente de noche (4), 🗼 La torre (4), ⚖️ La balanza (4) y 🕵️ ¿Quién fue? (5).
- **Todos tienen solución comprobada**: `node tools/test.js` los resuelve y verifica el mínimo de pasos.
- **💡 Pista** (primero una idea para pensar; después, si querés, el próximo paso desde donde estés), **↩ Deshacer** sin límite y **👀 Solución** animada paso a paso, con "¡Lo hago yo!" al final.
- Si te equivocás, se ve qué pasó (¡ÑAM!) y volvés un paso atrás. En la balanza el juego siempre elige el resultado que más complica, así no se gana de casualidad.
- **Premios:** hasta 3 estrellas por acertijo (3 = pasos justos y sin mirar), monedas y gorros para Huesito, el perro que da las pistas.
- **1 a 8 jugadores:** pensando juntos o por turnos (el mismo acertijo para cada uno, con podio). Los celulares se suman con el QR y copian los botones de la tele.
- Español / inglés / los dos, también en medio de la partida, con narrador grabado en los dos idiomas. 👑 Modo princesa.
- Celu, compu y tele con control remoto (números, 0 = acción principal, colores = idioma). **Funciona sin internet** en un dispositivo.

## Cómo está hecho
Sitio estático sin build, scripts clásicos sin `?.`/`??` para las teles viejas.

| Archivo | Qué es |
|---|---|
| `js/engine.js` | Reglas de cada tipo de acertijo y solucionador (anda también en node) |
| `js/levels.js` | Los acertijos: textos ES/EN, reglas, pistas y secretos |
| `js/mesas.js` | Cómo se ve y se toca cada tipo |
| `js/vista.js` | Motor de pantalla: sprites, saltos, partículas |
| `js/app.js` | Pantallas, partida, premios, turnos, tele y mandos |
| `js/arte.js` | Medidas de los sprites (lo genera `tools/build_assets.py`) |

**Sumar un acertijo:** agregalo en `js/levels.js`, corré `node tools/test.js` y generá la voz (`node tools/voz-lineas.js` → `tools/voz_generar.py` → `tools/voz_paquetes.py`) y al final `node tools/build_sw.js`.

**Parámetros:** `?hub=CODE` (tele), `?c=CODE&hub=CODE` (mando), `?lang=es|en|both`, `?tv` (muestra los números). Sala PeerJS `acertijos-pf-<código>`.

## Créditos
- Modelos 3D: [Quaternius](https://quaternius.com) (CC0), renderizados en Blender con contorno de historieta (`tools/arte/`).
- Íconos: Fluent Emoji 3D de Microsoft (MIT) y los dibujos hechos para Triples.
- Voces en castellano e inglés: Kokoro v1.0 (Apache 2.0), grabadas una sola vez con `tools/voz_generar.py`.
- Música original (`tools/musica.py`) con muestras FluidR3 GM (CC BY 3.0). Sonidos CC0. Tipografías Fredoka (OFL) y Luckiest Guy (Apache 2.0).
