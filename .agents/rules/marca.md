# La marca

La marca de GranoScan es **el grano de soya con sombrero de paja**, junto al nombre en
Archivo extrabold. Desde el 29-nov-2026 reemplaza a la frambuesa de Venduo: usa el mismo
motor y la cara en el mismo lugar, así que las catorce expresiones no cambiaron. **El
nombre sigue pendiente**: en el código se llama `Frambu` hasta que el equipo elija uno.

## Dónde vive

| Qué                                              | Dónde                                    |
| ------------------------------------------------ | ---------------------------------------- |
| La geometría y los colores: **la fuente**        | `src/lib/marca.ts`                       |
| El quieto (SVG), variantes `papel` y `sticker`   | `src/components/marca/frambu.tsx`        |
| El motor: vestido, ojos, sombrero, expresiones   | `src/components/marca/frambu-motor.ts`   |
| El componente: quieto primero, vivo después      | `src/components/marca/frambu-vivo.tsx`   |
| Movimientos de un lugar a otro (saltitos)        | `src/components/marca/frambu-saltos.ts`  |
| `Logo` y `Simbolo`, quietos                      | `src/components/marca/logo.tsx`          |
| `LogoVivo`, solo para la barra de la landing     | `src/components/marca/logo-vivo.tsx`     |
| El favicon                                       | `public/marca/simbolo.svg`               |
| El laboratorio con el motor de verdad            | `docs/frambu/prototipo-boopface.html`    |
| La licencia del motor                            | `public/licencias/boopface.txt`          |

**Nadie dibuja el logo a mano.** Ni un `<img>` con el SVG, ni el nombre con un ícono al
lado: `<Logo />` o `<Simbolo />`. El nombre es **texto vivo** en Archivo extrabold con
tracking `-0.02em`.

## El motor

**BoopFace** (`boopface` 0.9.0, MIT, **fijada sin `^`**) pone el movimiento —seguir el
puntero, girar, aplastarse, la gelatina, acariciar, parpadear—. GranoScan le cambia la
cabeza por la silueta del grano y dibuja encima sus ojos y sus expresiones. Usa partes
internas del paquete: **toda versión nueva se prueba en `docs/frambu/prototipo-boopface.html`
antes de subirla** (se abre con un servidor en la raíz, por ejemplo
`npx vite` y `http://localhost:5173/docs/frambu/prototipo-boopface.html`).

El pie de la landing cita la licencia: "Frambu se mueve con BoopFace (MIT, © 2026 CX ART
Lab)". No se quita.

## Las expresiones

Quieto, Parpadeo, Mirando, Pensando, Feliz, Corazón, Triste, Sorpresa, Guiño, Dormido,
Mareado, Boop, Atento y Atento a la izquierda. Se piden con
`motor.pedir("feliz")`; con `pedir(clave, { sinFin: true })` se queda en bucle hasta que
se pida otra.

| Momento en GranoScan                | Expresión                     |
| ----------------------------------- | ----------------------------- |
| Llega a la landing                  | Cae y `guino`                 |
| Pasa por el botón principal         | `feliz`                       |
| El cierre                           | `corazon`, sin fin            |
| Mientras corre el análisis (app)    | `pensando`, sin fin           |
| La boleta salió (app)               | `feliz`                       |
| La foto no sirvió (app)             | `triste`, con el mensaje      |
| Sin recepciones todavía (vacío)     | `dormido`                     |

## El sombrero

Es un objeto aparte, no parte del cuerpo. Va fuera de la pose y del arrastre, en dos
capas (el borde de papel detrás del grano y la paja delante), y cada cuadro se coloca
sobre la coronilla con su propio resorte (`moverSombrero` en `frambu-motor.ts`): se
atrasa, se inclina contra el movimiento, se levanta cuando el grano frena hacia arriba y
vuelve a asentarse. Nunca se hunde en la cabeza ni se aplasta: es paja, no gelatina.
Por eso los puntitos de `pensando` y las zetas de `dormido` salen por la izquierda, lejos
del ala.

## Los colores

El grano en tostado dorado (`senal` `#ddb46a`, la sombra `senalAlta` `#c69a50`), el hilo
`#b8853f`, la paja `#e2b86d` con su tejido `#b4823c`, los ojos en tinta `#14231b` y el
borde en papel. Están en `COLORES_DE_FRAMBU` y no se usan fuera de la mascota. El grano
queda cerca del color del grano sano del análisis (`#dcb873`): donde aparezcan juntos,
la leyenda de clases siempre lleva el nombre.

## Lo que no se negocia

- **Uno por viewport.** Si hay un Frambu grande a la vista, el del logo se esconde.
- **Quieto primero, vivo después.** Con "Reducir movimiento" o ahorro de datos no se
  carga el motor: queda el SVG.
- Ojos de **tinta** y **alargados**. Nunca boca: el motor solo anima los ojos.
- Grano liso con una sola medialuna de sombra, el hilo, los brillos, el borde de papel
  y el sombrero. Nada más.
- **Tamaño mínimo**: 16 px el símbolo, 20 px de alto el logo con el nombre.
- No se rota (salvo el sticker, que viene torcido −7°), no se estira, no lleva contorno
  ni sombra agregada, y no va sobre una foto sin un recuadro de papel.
- Si se repite la misma variante en una página, cada uno lleva su `clave`: los
  `clipPath` y los filtros del SVG se referencian por id.
