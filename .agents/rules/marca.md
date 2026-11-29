# La marca

La marca de GranoScan es **Frambu**, la frambuesa con ojos, junto al nombre en Archivo
extrabold. Viene de Venduo con la misma geometría y el mismo motor; desde el
29-nov-2026 va en el verde botella de la paleta «Cosecha». **Es provisorio**: el equipo
lo va a rediseñar en forma y color y a cambiarle el nombre para la estética nueva.

## Dónde vive

| Qué                                              | Dónde                                    |
| ------------------------------------------------ | ---------------------------------------- |
| La geometría y los colores: **la fuente**        | `src/lib/marca.ts`                       |
| El quieto (SVG), variantes `papel` y `sticker`   | `src/components/marca/frambu.tsx`        |
| El motor: vestido, ojos, las catorce expresiones | `src/components/marca/frambu-motor.ts`   |
| El componente: quieto primero, vivo después      | `src/components/marca/frambu-vivo.tsx`   |
| Movimientos de un lugar a otro (saltitos)        | `src/components/marca/frambu-saltos.ts`  |
| `Logo` y `Simbolo`, quietos                      | `src/components/marca/logo.tsx`          |
| `LogoVivo`, solo para la barra de la landing     | `src/components/marca/logo-vivo.tsx`     |
| El favicon                                       | `public/marca/simbolo.svg`               |
| Los prototipos en HTML suelto                    | `docs/frambu/`                           |
| La licencia del motor                            | `public/licencias/boopface.txt`          |

**Nadie dibuja el logo a mano.** Ni un `<img>` con el SVG, ni el nombre con un ícono al
lado: `<Logo />` o `<Simbolo />`. El nombre es **texto vivo** en Archivo extrabold con
tracking `-0.02em`.

## El motor

**BoopFace** (`boopface` 0.9.0, MIT, **fijada sin `^`**) pone el movimiento —seguir el
puntero, girar, aplastarse, la gelatina, acariciar, parpadear—. GranoScan le cambia la
cabeza por la silueta de Frambu y dibuja encima sus ojos y sus expresiones. Usa partes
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

## Los colores

Tinta `#14231b`, papel `#f3f6f2` y el cuerpo en **verde botella `#0f6b3f`**, los de
`DESIGN.md`. Los tonos del cuerpo (`senalAlta`, `costura`, `clara`, `brillo`) están en
`COLORES_DE_FRAMBU` y no se usan fuera de Frambu.

## Lo que no se negocia

- **Uno por viewport.** Si hay un Frambu grande a la vista, el del logo se esconde.
- **Quieto primero, vivo después.** Con "Reducir movimiento" o ahorro de datos no se
  carga el motor: queda el SVG.
- Ojos de **papel** y **alargados**. Nunca boca.
- Sin capa oscura detrás ni sombras dentro del cuerpo: rosa liso, un punto de brillo,
  borde de papel, hojas de tinta.
- **Tamaño mínimo**: 16 px el símbolo, 20 px de alto el logo con el nombre.
- No se rota (salvo el sticker, que viene torcido −7°), no se estira, no lleva contorno
  ni sombra agregada, y no va sobre una foto sin un recuadro de papel.
- Si se repite la misma variante en una página, cada uno lleva su `clave`: los
  `clipPath` y los filtros del SVG se referencian por id.
