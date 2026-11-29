---
name: GranoScan
description: El cuaderno de recepción pasado en limpio sobre papel impreso, con un solo color de señal que manda cuando aparece. En escenas en la landing, quieto en las pantallas de trabajo y sobrio, como un formulario impreso, en la boleta pública. Es el sistema visual de Venduo, heredado tal cual.
colors:
  papel: "#f7f5f0"
  tinta: "#1d1c1a"
  senal: "#d0216a"
  senal-alta: "#b01a59"
  accion: "#1d1c1a"
  accion-alta: "#3b3936"
  plata: "#b8bcc0"
  blanco: "#ffffff"
  hoja: "#fdfcf9"
  frambuesa-suave: "#fce4ee"
  frambuesa-clara: "#ff7aa8"
  resaltador: "#fff1a6"
  grano-sano: "#dcb873"
  grano-quebrado: "#ffb020"
  grano-danado: "#ff4d4d"
  grano-verde: "#b6e04a"
  grano-impureza: "#b08cff"
typography:
  display:
    fontFamily: "Archivo Ancha, Archivo, system-ui, sans-serif"
    fontSize: "clamp(2.6rem, 7vw, 5.6rem)"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Archivo Ancha, Archivo, system-ui, sans-serif"
    fontSize: "clamp(2.1rem, 3.6vw, 3.3rem)"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.035em"
  titular-de-trabajo:
    fontFamily: "Archivo Ancha, Archivo, system-ui, sans-serif"
    fontSize: "clamp(2rem, 6vw, 2.9rem)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.04em"
  numeral:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 7vw, 3.25rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.04em"
    fontFeature: "tnum"
  title:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
  body-lead:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0.12em"
  mano:
    fontFamily: "Kalam, cursive"
    fontSize: "1.1875rem"
    fontWeight: 400
    lineHeight: 1.25
rounded:
  none: "0px"
  foto-en-tarjeta: "10px"
  tarjeta: "20px"
  celular: "2.2rem"
  escena-oscura: "28px / 40px"
  full: "9999px"
spacing:
  xs: "8px"
  sm: "12px"
  gutter: "24px"
  md: "24px"
  lg: "36px"
  xl: "48px"
  section: "56px / 80px"
components:
  boton-principal:
    backgroundColor: "{colors.tinta}"
    textColor: "{colors.papel}"
    rounded: "{rounded.full}"
    minHeight: "52px"
    padding: "0 26px"
  boton-principal-hover:
    backgroundColor: "{colors.senal}"
  boton-secundario:
    backgroundColor: "transparent"
    textColor: "{colors.tinta}"
    border: "1.5px solid {colors.tinta}"
    rounded: "{rounded.full}"
  tarjeta:
    backgroundColor: "{colors.hoja}"
    border: "1px solid rgb(29 28 26 / 0.12)"
    rounded: "{rounded.tarjeta}"
    shadow: "0 1px 2px rgb(29 28 26 / 0.05), 0 22px 44px -26px rgb(29 28 26 / 0.38)"
  sello:
    border: "2.5px solid currentColor"
    rounded: "6px"
    rotate: "-8deg"
    typography: "Archivo Ancha 800, 12px, versalita"
---

# Design System: GranoScan

> **De dónde sale.** Este sistema es el de Venduo, copiado tal cual el 29-nov-2026: la
> misma paleta, las mismas letras, los mismos trazos a mano, la misma mascota (Frambu) y
> el mismo movimiento. Lo que cambia es el oficio: donde Venduo era el cuaderno de quien
> vende, GranoScan es **el cuaderno de quien recibe el grano**. Si una regla de acá
> choca con lo que se ve en `src/components/portada/`, gana lo construido y se corrige
> este documento.

## Overview

**Creative North Star: "El cuaderno de recepción pasado en limpio"**

GranoScan se ve como la libreta del recibidor, pasada en limpio sobre papel impreso:
papel cálido, tinta casi negra, titulares de imprenta y un solo bolígrafo de color —la
frambuesa— que aparece poco y manda cuando aparece. Sobre el papel van las cosas de la
playa de recepción: la boleta con su sello, la nota pegada con la duda de siempre, la
foto de la muestra como una polaroid, el resaltador sobre lo que importa y la letra a
mano de quien anota rápido. El color no baña la pantalla; marca.

Hay **un solo mundo** —papel, tinta, frambuesa, resaltador, Archivo, Geist y Kalam— y
**tres registros**, según lo que la persona vino a hacer:

| Registro                   | Dónde                                                           | Cómo                                                                                                                                       |
| -------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **El cuaderno en escenas** | La landing (`/`) y, si se decide, la pantalla «Hoy» del panel   | Se mira. Cada sección es una escena que se arma con el scroll y vuelve a empezar al salir: el celular, las notas que caen, la cifra que cuenta. |
| **El cuaderno de trabajo** | La app del recibidor y las pantallas del panel del acopio       | Se trabaja. El mismo vocabulario —tarjetas, boletas con sello, notas, cifras—, **quieto mientras se desliza**: lo mueve lo que se toca.   |
| **El diario**              | La boleta pública que abre el productor con el QR, y los ajustes | Se lee o se completa. Reglas de un píxel, esquina viva y nada de sombras: la sobriedad de un formulario impreso.                          |

**La regla para elegir.** Si la pantalla se abre para ver cómo va la recepción, va en
escenas. Si se abre para hacer algo —recibir un camión, sacar la foto, emitir la boleta,
buscar una recepción, veinte veces al día—, va en el cuaderno de trabajo, porque nada
puede esperar a que se deslice. Si es un documento que se verifica o un trámite de
configuración, va en el diario. **Una pantalla nueva es del cuaderno de trabajo**, salvo
que se decida otra cosa.

**El recibidor trabaja al sol, con guantes y con polvo.** Todo lo de la app del
recibidor se lee a pleno sol (contraste AA como piso, texto que se tiene que leer en
tinta al 65% o más) y se toca con el pulgar enguantado: objetivos de **48 px** en la app
del recibidor, no los 44 de la landing.

**Key Characteristics:**

- Campo de papel cálido `#f7f5f0`, nunca blanco puro como fondo de página.
- Un solo acento: la frambuesa de señal, para lo que pide algo —una recepción
  observada, un reclamo, un error—. Los botones y lo elegido van en tinta. El
  resaltador amarillo va detrás de una frase del titular y de lo que acaba de cambiar.
- Archivo con su eje de ancho para titulares, Archivo extrabold para cifras; Geist para
  leer; Kalam, a mano, para las notas, las pistas y los vacíos, nunca para lo que hay
  que leer de corrido.
- En el cuaderno, tarjetas de hoja (`#fdfcf9`) con radio y una sola sombra teñida de
  tinta. En el diario, separación por regla de un píxel, cero tarjetas y cero sombras.
- Las cinco clases del grano tienen sus colores, y **solo viven dentro del análisis**:
  en la foto, en las barras y en la leyenda. Nunca decoran.
- El movimiento tiene un porqué: en las escenas va con el scroll, en el cuaderno de
  trabajo responde a lo que se toca y en el diario hay un solo gesto, entrar. Con
  "Reducir movimiento", todo queda quieto.

## Colors

Una paleta de tres voces —papel, tinta y señal— más el resaltador y un gris de apoyo; el
color no baña la pantalla, marca. Los valores viven en `src/styles/globals.css` (tokens
de Tailwind: `bg-papel`, `text-tinta`, `text-senal`, `bg-hoja`, `bg-resaltador`…) y los de
Frambu en `COLORES_DE_FRAMBU` de `src/lib/marca.ts`.

### La tinta hace el trabajo; la señal avisa

- **Acción** (`--accion`, la tinta `#1d1c1a`): el botón principal y lo elegido —una
  pestaña, una ficha, un filtro—. `--accion-alta` (`#3b3936`) es su estado al pasar el
  puntero en el cuaderno de trabajo. En la landing, el botón pasa a la frambuesa al
  pasar el puntero: es la única superficie donde la conversión se celebra.
- **Frambuesa de Señal** (`--senal`, `#d0216a`): **lo que pide algo** —una recepción
  observada, un reclamo abierto, una foto que no sirvió, el punto de lo que espera—,
  los errores con su mensaje y la marca. Pasa 4,7:1 contra el papel, así que sirve para
  texto, y 3,3:1 contra la tinta, así que se distingue de ella de un vistazo.
- **Frambuesa Encendida** (`--senal-alta`, `#b01a59`): su estado al pasar el puntero, y
  el texto en señal sobre el fondo suave (`#fce4ee` con la frambuesa da 4,25:1 y no pasa).
- **Resaltador** (`--resaltador`, `#fff1a6`): **lo que espera o acaba de cambiar** y, en
  el cuaderno, una frase por titular. **Siempre detrás de un texto en tinta** (16:1): la
  frambuesa sobre el amarillo da 4,48:1 y no pasa. Nunca es el relleno de un control ni
  la única señal de algo. También es el papel de las notas pegadas.

### Neutral

- **Papel** (`--papel`, `#f7f5f0`): el campo de toda superficie.
- **Hoja** (`--hoja`, `#fdfcf9`): lo que se apoya sobre el papel —una tarjeta, una
  boleta, un diálogo, una celda—.
- **Tinta** (`--tinta`, `#1d1c1a`): todo el texto de lectura, los bordes plenos, los
  botones, lo elegido y el campo de las escenas oscuras.
- **Plata** (`--plata`, `#b8bcc0`): gris de apoyo para bordes y estados apagados.
- **Frambuesa suave** (`#fce4ee`) y **frambuesa clara** (`#ff7aa8`): el fondo de lo
  marcado sobre papel, y la señal sobre la tinta en las escenas oscuras (7:1).

Las jerarquías intermedias **no son colores nuevos**: son tinta con opacidad. `70%` para
texto secundario, `65%` como piso de todo lo que se tiene que leer (5,3:1), `55%` solo
para decoración o letra grande, y `12–15%` para reglas divisorias.

### Las clases del grano

| Clase    | Relleno (el grano)   | Aro (la marca sobre la foto) |
| -------- | -------------------- | ---------------------------- |
| Sano     | `#dcb873`            | sin aro                      |
| Quebrado | `#dcb873`, partido   | `#ffb020`                    |
| Dañado   | `#6e4a2c`            | `#ff4d4d`                    |
| Verde    | `#93ad4e`            | `#b6e04a`                    |
| Impureza | `#5d5f63`            | `#b08cff`                    |

Salen de `docs/paletas.html` y son tokens (`--grano-*`). La identidad de una clase
**nunca depende solo del color**: la leyenda siempre lleva el nombre, y las barras van
ordenadas con etiqueta directa. **La serie de barras va en tinta**; la clase va en el
puntito de la leyenda. La bandeja física es azul y en la foto se ve azul: es la foto, no
la interfaz.

### Named Rules

**La regla de la voz única.** La frambuesa ocupa menos del 10% de cualquier pantalla. Si
aparece en más de dos lugares en un viewport, uno de ellos no pedía nada.

**La regla de la tinta que trabaja.** Un botón, una pestaña elegida, una ficha elegida:
tinta. Si algo está en frambuesa, tiene que poder decirse qué pide.

**La regla del papel.** Ninguna superficie usa `#fff` como fondo de página ni de tarjeta.
El blanco puro solo es el marco de una polaroid o un texto sobre la señal.

**La regla de la opacidad.** La jerarquía de texto se construye bajando opacidad sobre
tinta, nunca introduciendo un gris nuevo.

**La regla del grano.** Los cinco colores de clase solo aparecen donde se habla de
granos. Un botón, un estado o un fondo nunca toman uno.

## Typography

- **Titulares:** Archivo con sus dos ejes (`Archivo Ancha`, `font-ancha` en Tailwind,
  `.titular` en la landing): peso 700, ancho 100%, tracking `-0.035em`.
- **Cifras y nombres de ítem:** Archivo 600–800 (`font-titular`).
- **Cuerpo:** Geist (`font-sans`, por defecto en `html`).
- **A mano:** Kalam 400 y 700 (`font-mano`, `.mano` en la landing).

Las cuatro viven en `src/assets/fuentes/` y se declaran en `src/styles/globals.css`.
Nunca se piden a Google: un corte de red en plena demostración devolvería otra letra.

**Character:** Un grotesco industrial contra una cara de interfaz neutra. Archivo grita;
Geist explica. Kalam es la letra del recibidor —"¿y la foto?", "revisar la de las
10:12", "la foto de la muestra"— y solo escribe notas sueltas, pistas y estados vacíos;
nunca un titular, un botón ni un texto que haya que leer de corrido.

### Hierarchy

- **Display** (`clamp(2.6rem, 7vw, 5.6rem)`, `1.02`): el titular de apertura y el de
  cierre. Uno por pantalla, a `15–18ch`.
- **Headline** (`clamp(2.1rem, 3.6vw, 3.3rem)`): el titular de cada sección, a `16ch`.
- **Titular de trabajo** (`.pieza-titular`, `clamp(2rem, 6vw, 2.9rem)`): el de una
  pantalla de la app o del panel. Nombra lo de la persona: "Tus _recepciones_.".
- **Numeral** (Archivo 800, tabular, `-0.04em`): el % de grano sano, el descuento, las
  toneladas. En tinta; en la señal solo si pide algo. Siempre con un detalle debajo.
- **Title** (Archivo 700, `1.125–1.25rem`): el nombre de un ítem en una lista.
- **Body** (Geist, `16–17px`, `1.6`, tinta al 70%): a `40–48ch`; una respuesta larga
  llega a `64ch` y no más.
- **Label** (Geist 600, `13px`, `0.12em`, versalita): el rótulo de una escena oscura, en
  frambuesa clara. En las pantallas de trabajo los rótulos van en tinta.

### Named Rules

**La regla de las dos caras.** Archivo para titulares, cifras y nombres de ítem; Geist
para todo lo que se lee en párrafo. Un porcentaje o un peso van en Archivo con
`.tabular`, sin excepción.

**La regla de la medida.** Ningún párrafo supera los `64ch`.

**La regla del número.** Porcentajes con una decimal y coma decimal (`83,3 %`),
toneladas con una decimal (`27,4 t`), siempre con `.tabular` y formateados en un solo
lugar (`toLocaleString("es-BO")`; cuando exista, `src/lib/formato.ts`). Nunca se arma el
número a mano en el JSX.

## Layout

La landing usa `max-w-[1280px]` con canaleta de `24px` (`px-6`, `lg:px-10`). Las
pantallas de trabajo usan una columna de `max-w-3xl` en el panel y el ancho del celular
en la app. Lo que quiere ser más ancho lleva su fondo a sangre, nunca el texto.

**Ritmo vertical.** En la landing, `56px` arriba y abajo en el celular y `80px` desde
`lg`. En las pantallas de trabajo, `24–32px` entre tarjetas: el contenido manda.

**Móvil primero, en serio.** Se resuelve a 375 px y se deja crecer. Dos puntos de
control, 375 y 1280 px, con `flex-wrap` y `grid` en el medio. Cero desplazamiento
horizontal en las dos anchuras.

**La barra fija.** Encabezado adherido; al bajar, papel al 85% con desenfoque y una
regla de tinta al 12%. Las anclas se esconden bajo `lg`; la acción principal nunca se
esconde.

## Elevation & Depth

**El diario no tiene sombras.** La profundidad se construye con la regla de un píxel, el
cambio de campo y la opacidad del texto.

**El cuaderno tiene una sola sombra**, teñida de tinta, para lo que está apoyado sobre el
papel: `var(--sombra-cuaderno)` =
`0 1px 2px rgb(29 28 26 / 0.05), 0 22px 44px -26px rgb(29 28 26 / 0.38)`. El celular de
muestra lleva una más honda (`0 50px 90px -40px rgb(29 28 26 / 0.6)`), y una pieza de
escena, `0 24px 50px -28px rgb(29 28 26 / 0.45)`. Nunca un halo de color ni una sombra
gris neutra: la luz es la de una mesa, no la de una pantalla. El único brillo de color
permitido es el radial frambuesa al 18–22% detrás del celular en la escena oscura.

## Shapes

En el cuaderno, el radio dice qué se puede levantar de la mesa: tarjetas y boletas
`16–20px`, la foto dentro de una tarjeta `10–12px`, botones y fichas en píldora, el
celular `2.2rem` y la polaroid recta (marco blanco, sin radio). Las escenas oscuras van
con `28px` en el celular y `40px` en pantalla ancha, separadas `8–16px` del borde.

En el diario todo es rectangular: radio `0`, salvo los botones (`0.375rem`).

**Pesos de regla.** Divisoria (1 px, tinta al 12–15%), estructural (1 px, tinta plena),
apertura (2 px, tinta plena), y la **punteada** del talón de la boleta (1 px, tinta al
25%, `border-dashed`).

## Components

Todo componente de la landing está en `src/components/portada/`; la marca, en
`src/components/marca/`; las clases `pieza-*` del cuaderno de trabajo, en
`src/styles/globals.css`.

### Botones

- **Principal** (`.boton` en `portada.module.css`): píldora en tinta, texto papel,
  `min-height 52px`, peso 600. En la landing, al pasar el puntero, pasa a la frambuesa,
  sube 1 px y lleva una sombra frambuesa; en el cuaderno de trabajo solo se oscurece a
  `accion-alta`. Uno por bloque. Lleva `ArrowUpRight` si lleva a otro lado.
- **Secundario**: píldora con trazo de 1,5 px de tinta, sin relleno.
- **Enlace** (`.enlace`): subrayado en tinta al 30% que pasa a la frambuesa.
- **Sobre la escena oscura**: el principal se invierte a hoja con texto en tinta.

### La tarjeta

De hoja, borde de tinta al 12%, radio `20px`, la sombra del cuaderno (`.pieza-tarjeta`).
Es el panel del cuaderno de trabajo. Adentro, las filas van separadas por una regla
(`border-t border-[var(--regla)] first:border-t-0`).

### La boleta

La pieza central de GranoScan. Una tarjeta con dos partes separadas por una línea
punteada: arriba, fecha · hora · recibidor, la placa en Archivo 800 y el productor; abajo,
el talón con el QR, el % de grano sano y el descuento. El sello va arriba a la derecha.

### El sello

`.pieza-sello`: el estado de una recepción como un sello de goma —versalita en Archivo
ancha 800, borde de 2,5 px, torcido −8°, `mix-blend-mode: multiply`—. "Aceptada" en
tinta, "Observada" en la señal, "Anulada" apagado. **Se estampa cuando la base confirmó,
no al tocar** (`.sello-estampa`).

### La nota pegada

Un papel resaltador, torcido 3–5°, con una o dos palabras a mano y la sombra del
cuaderno. En la landing, las dudas de la fila ("¿quién la midió?", "¿y la foto?") se
tachan cuando llega la boleta. En el panel, una tarjeta chica con un número grande y dos
palabras ("1 observada"); lo urgente, en la señal.

### La polaroid

La foto de la muestra con marco blanco, la placa o una frase a mano debajo, torcida 2–6°.

### Las barras por clase

`BarrasPorClase` en `pantallas.tsx`: una fila por clase con el puntito de su color, el
nombre, una barra en tinta sobre una pista de regla y el porcentaje tabular a la
derecha. El eje empieza en cero. Ningún gráfico de torta.

### Los trazos a mano

En `src/components/portada/trazos.tsx`: `Subrayado` bajo una frase del titular,
`Circulo` alrededor de la cifra que importa, `Flecha` hacia lo que se señala, `Visto`
cuando algo está al día y `Tachon` sobre lo resuelto. Siempre en la frambuesa. Se
dibujan al entrar con `prepararTrazos` y GSAP. Uno por titular.

### El celular de muestra

`Celular` en `pantallas.tsx`: un marco de tinta con su isla, dibujado en código, nunca
una captura con marco, para poder animar cada pieza. Mide `226 × 452` y `270 × 540` desde
`lg`. Lo que muestra tiene que entrar entero en los dos tamaños.

### Acordeón

`<details>` nativo, sin JavaScript. Pregunta en Geist 600 `18px`, un botón redondo con
`+` que gira 45° y se llena de frambuesa al abrir, respuesta en tinta al 65% a `64ch`.

### Cifra que cuenta

Numeral tabular que cuenta hasta su valor al entrar, en 900 ms con salida cúbica.
Renderiza el valor final de entrada: sin JavaScript o con menos movimiento, ya está ahí.
Toda cifra de ejemplo lleva su descargo al pie.

## Frambu

Frambu, la frambuesa con ojos, es la cara de la marca. Viene de Venduo sin cambios. Las
reglas que no se negocian están en `.agents/rules/marca.md`:

- **Quieto primero, vivo después.** `Frambu` es el SVG; `FrambuVivo` carga el motor
  (BoopFace) y lo reemplaza con un fundido. Con "Reducir movimiento" o ahorro de datos,
  queda el quieto.
- **Uno por viewport.** El logo de la barra lo esconde mientras el Frambu grande de la
  entrada está a la vista (`LogoVivo` con `conFrambu`).
- **Sus gestos tienen un porqué**: cae y guiña al llegar, se pone feliz al pasar por el
  botón principal, late con un corazón en el cierre. En la app, `pensando` en bucle
  mientras corre el análisis; `feliz` al emitir la boleta; `triste` si la foto no sirvió.
- Ojos de papel y alargados. Nunca boca.

## Motion

GSAP con ScrollTrigger y Lenis para el scroll suave, solo en las escenas
(`src/components/portada/gsap.ts`). Todo pasa por `gsap.matchMedia(CON_MOVIMIENTO)`.

- **Una escena por sección**, no un efecto por elemento. Clases de la landing: `js-sube`
  (sube 30 px y aparece con `expo.out`, escalonado 70 ms), `js-vaiven` (se mece unas
  vueltas y para), `js-profundo` con `data-vel` (cada capa sube a su velocidad con el
  scroll), `js-trazo` (se dibuja) y `js-tachon`.
- **Lo que avanza solo, para al tocar.** Las pestañas y los pasos rotan cada 3–4 s
  mientras están a la vista (`useRotacion`) y se quedan quietos en cuanto la persona
  elige algo. La barra de la pestaña elegida se llena hasta la siguiente
  (`pestana-avanza`).
- **El fundido de pantallas** (`capaDelFundido`): la nueva aparece encima de la anterior,
  que queda entera debajo. Nunca dos a medio camino.
- **En las pantallas de trabajo**, nada se arma con el scroll. Responde lo que se toca:
  el sello que se estampa, el número que salta (`.numero-entra`), los aros que aparecen
  sobre la foto al terminar el análisis.

**La regla del estado final.** Toda animación parte de un estado ya legible. Con
`prefers-reduced-motion: reduce` o sin JavaScript, todo queda en su posición final.

## La landing

**El cuaderno de recepción pasado en limpio.** Está en `src/components/portada/` y su
estrategia en `.impeccable/surfaces/landing.md`. Orden:

1. **Entrada**: titular con Frambu adentro de la frase, la bajada y "Pedir una demo".
2. **Cómo funciona**, la escena oscura: el celular pasa por la foto, el conteo y la
   boleta (`Demostracion`), o el video si ya está renderizado (`VIDEO` en `datos.ts`).
3. **Por qué**: "El mismo criterio en todos los turnos", con la polaroid de la muestra,
   la boleta con su sello y las dudas de la fila que se tachan.
4. **Qué incluye**: el celular rodeado de las seis tareas de antes; seis pestañas.
5. **Preguntas**, con el titular fijo al costado en la PC.
6. **Cierre** en tinta, con Frambu latiendo un corazón, y el pie con el descargo.

**La regla de la escena que dice la verdad.** Lo que se ve en un celular de muestra es
lo que el prototipo hace o va a hacer según `PRD.md`, con los nombres de verdad. Nada que
`PRD.md` deje fuera (humedad medida por foto, otros granos, integración con balanzas) se
dibuja como si existiera. Las pantallas de hoy están dibujadas en código; cuando exista
la app, se reemplazan por capturas.

**La regla del celular primero.** Quien llega desde un WhatsApp llega en el celular. Toda
escena tiene su versión en columna, legible a 360 px.

## Las pantallas de trabajo

**El cuaderno, quieto al deslizar.** La app del recibidor y el panel del acopio:

- **La cabecera**: el titular nombra lo de la persona con una frase resaltada —"Tus
  _recepciones_.", "La tabla de _descuentos_."— y una bajada de una frase.
- **Lo que filtra una lista** son notas pegadas con su número —"5 Hoy", "1 Observada"—;
  lo urgente, en la señal y encerrado a mano.
- **Cada panel es una tarjeta** con su título en Archivo; las filas de adentro, por regla.
- **Una recepción es una boleta** con su talón y su sello.
- **Lo fijo abajo en el celular es una bandeja** que flota (`.pieza-bandeja`): la acción
  principal ("Nueva recepción", "Emitir boleta"), a 48 px, con el pulgar.
- **Mientras carga**, el titular de verdad y, debajo, la forma de lo que viene con huesos
  en píldora (`.pieza-hueso`).
- **Mientras analiza**, Frambu `pensando` y la foto con los aros apareciendo de a uno.
  Sin porcentajes de avance inventados.
- **Un vacío** dice qué va a aparecer, con una nota a mano y una sola acción
  (`.pieza-vacio`).
- **Sin conexión** se dice, en una franja en tinta: "Sin señal. Las recepciones se
  envían cuando vuelva." Nunca se esconde.
- **Crear o editar algo es una pantalla por filas** (skill `pantalla-por-filas`).

## Do's and Don'ts

### Do:

- **Do** usar papel `#f7f5f0` como campo y tinta `#1d1c1a` para el texto.
- **Do** reservar la frambuesa para lo que pide algo y para la marca.
- **Do** elegir el registro por lo que la persona vino a hacer: mirar, trabajar o leer un
  documento.
- **Do** construir la jerarquía de texto bajando opacidad sobre tinta.
- **Do** formatear todo porcentaje y peso en un solo lugar y con `.tabular`.
- **Do** resolver a 375 px primero, con objetivos de 44 px (48 px en la app del
  recibidor).
- **Do** escribir en español neutro boliviano tratando de «tú».
- **Do** dejar el estado final legible sin JavaScript y con movimiento reducido.
- **Do** marcar como de ejemplo toda cifra, placa o nombre que no sea real.

### Don't:

- **Don't** usar sombras en el diario.
- **Don't** introducir un segundo acento, un degradado decorativo o un gris nuevo.
- **Don't** usar un color de clase de grano fuera del análisis.
- **Don't** usar blanco puro como fondo de página.
- **Don't** dibujar una torta o un anillo: barras ordenadas con etiqueta.
- **Don't** atar al scroll una pantalla de trabajo.
- **Don't** mostrar una cifra de ejemplo sin su descargo al pie.
- **Don't** inventar una cifra, un cliente o un testimonio: lo no comprobado se marca
  «NO VERIFICADO» (`CLAUDE.md`).
- **Don't** concatenar clases a mano: las condicionales van por `cn()`.
