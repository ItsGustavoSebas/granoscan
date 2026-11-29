# La marca

La marca de GranoScan es **Soyi**, el grano de soya con sombrero de paja, junto al
nombre en Archivo extrabold. Desde el 29-nov-2026 reemplaza a la frambuesa de Venduo: usa
el mismo motor y la cara en el mismo lugar, así que las catorce expresiones no cambiaron.
En el código todavía se llama `Frambu` (componentes, archivos y tipos); en todo lo que
se lee, es Soyi.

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
Mareado, Boop, Lupa, Atento y Atento a la izquierda. «Lupa» es de GranoScan: Soyi
sostiene una lupa (dibujada en `fuera`) y la mira. Se piden con
`motor.pedir("feliz")`; con `pedir(clave, { sinFin: true })` se queda en bucle hasta que
se pida otra.

| Momento en GranoScan                | Expresión                     |
| ----------------------------------- | ----------------------------- |
| Llega a la landing                  | Cae, le cae el sombrero, `guino` |
| Pasa por el botón principal         | `feliz`                       |
| El cierre de la landing             | `corazon`, sin fin            |
| Mientras carga (app)                | `pensando`, sin fin           |
| El resultado de la muestra (app)    | `lupa`: recorre la foto sobre el barrido |
| Algo salió bien: la boleta, el día en orden | `feliz`, una vez      |
| Algo pide que lo mires (app)        | `atento`, sin fin             |
| Llegó una recepción nueva (app)     | `sorpresa` y vuelve a lo de antes |
| No pudimos cargar / la foto no sirvió | `triste`, con el mensaje    |
| Sin recepciones todavía (vacío)     | `dormido`, sin fin            |
| Lo tocan                            | `boop` (lo pone el motor)     |

## Soyi en la app: cuándo aparece

Soyi no decora: **acompaña un estado**. Aparece en una pantalla de trabajo solo si esa
pantalla tiene un estado que cambia y que se puede decir con una cara —esperar, estar en
orden, pedir algo, no tener nada todavía, fallar—. Hoy eso pasa en dos lugares, más el
logo de la barra:

- **La cabecera de «Inicio»** (`src/Inicio.tsx`), al lado del titular. Su cara dice
  cómo viene el día de un vistazo.
- **El asistente de voz** (`src/asistente.tsx`): `atento` mientras escucha, `pensando`
  mientras resuelve.
- **El resultado de la recepción** (`FotoMarcada` con `conSoyi`): Soyi pasa la lupa
  sobre la foto mientras aparecen los aros, en 1,9 s. El resultado ya está en pantalla:
  no demora nada. Con el asistente abierto o con menos movimiento pedido, no aparece.
- **El logo de la barra de la app** (`<Logo />` en `src/main.tsx`), quieto. Se apaga
  mientras el Soyi de «Inicio» está a la vista (`data-soyi-a-la-vista`) o el asistente
  está abierto.

Lo que no se negocia:

- **Nunca el corazón en la app.** `corazon` es solo para el cierre de la landing.
- **Uno por viewport, también en la app.** Si el asistente está abierto, el Soyi de la
  pantalla se va: queda el del asistente.
- **Soyi no habla.** El texto lo dice GranoScan en primera persona del plural, al lado.
  Su cara nunca es la única señal: lo que pide algo también va escrito y en la teja.
- **No va** en tablas, formularios, la boleta pública (el diario) ni dentro de una
  tarjeta de datos. No se usa como ícono ni como viñeta.
- **El gesto que no viene de un estado lo pone la persona**: `boop` al tocarlo,
  `mareado` si lo sacude. `feliz` al pasar por la acción principal.
- Vuelve solo a la cara de su estado después de un gesto: el estado manda.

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
