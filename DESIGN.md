---
name: GranoScan
description: El cuaderno de recepción pasado en limpio, con la sobriedad de una herramienta de empresa. Papel apenas verdoso, tinta verde casi negra, el verde botella para lo que se toca y la teja para lo que pide algo. Paleta «Cosecha» (29-nov-2026); la estructura viene de Venduo.
colors:
  papel: "#f3f6f2"
  tinta: "#14231b"
  hoja: "#fcfdfb"
  accion: "#0f6b3f"
  accion-alta: "#0b5532"
  accion-suave: "#e0eee5"
  accion-clara: "#8fd0a9"
  senal: "#a94e1c"
  senal-alta: "#8a3e14"
  senal-suave: "#f6e5da"
  senal-clara: "#eb9a68"
  resaltador: "#f1e3b8"
  plata: "#b4c0b8"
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
    backgroundColor: "{colors.accion}"
    textColor: "{colors.hoja}"
    rounded: "{rounded.full}"
    minHeight: "52px"
    padding: "0 26px"
  boton-principal-hover:
    backgroundColor: "{colors.accion-alta}"
  boton-secundario:
    backgroundColor: "transparent"
    textColor: "{colors.tinta}"
    border: "1.5px solid {colors.tinta}"
    rounded: "{rounded.full}"
  tarjeta:
    backgroundColor: "{colors.hoja}"
    border: "1px solid rgb(20 35 27 / 0.12)"
    rounded: "{rounded.tarjeta}"
    shadow: "0 1px 2px rgb(20 35 27 / 0.05), 0 22px 44px -26px rgb(20 35 27 / 0.38)"
  sello:
    border: "2.5px solid currentColor"
    rounded: "6px"
    rotate: "-8deg"
    typography: "Archivo Ancha 800, 12px, versalita"
---

# Design System: GranoScan

> **De dónde sale.** La estructura —registros, letras, piezas y movimiento— viene de
> Venduo. El 29-nov-2026 se cambió la paleta por la **«Cosecha»** (verde botella y teja)
> y se quitaron los trazos rosas a mano: GranoScan le habla a una empresa (acopio,
> industria aceitera, cooperativa), no a un público joven. La mascota es **Soyi**, el
> grano de soya con sombrero de paja (en el código todavía se llama `Frambu`). Si una regla de acá choca con lo que
> se ve en `src/components/portada/`, gana lo construido y se corrige este documento.

## Overview

**Creative North Star: "El cuaderno de recepción pasado en limpio"**

GranoScan se ve como la libreta del recibidor pasada en limpio por una empresa seria:
papel claro apenas verdoso, tinta verde casi negra, titulares de imprenta, el verde
botella en lo que se toca y la teja solo en lo que pide algo. Sobre el papel van las
cosas de la playa de recepción: la boleta con su sello, la foto de la muestra, las
cifras tabulares y el trigo de resaltar bajo lo que importa. El color no baña la
pantalla; marca.

Hay **un solo mundo** —papel, tinta, verde, teja, trigo, Archivo, Geist y Kalam— y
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

- Campo de papel `#f3f6f2`, nunca blanco puro como fondo de página.
- Dos colores con trabajo distinto: el **verde botella** para lo que se toca (botones,
  lo elegido, el progreso, la frase clave de un titular) y la **teja** para lo que pide
  algo (una recepción observada, un reclamo, un error). El **trigo** va detrás de un
  texto en tinta, en lo que acaba de cambiar.
- Archivo con su eje de ancho para titulares, Archivo extrabold para cifras; Geist para
  leer. Kalam, a mano, solo en la app, para un vacío; nunca en la landing.
- En el cuaderno, tarjetas de hoja (`#fcfdfb`) con radio y una sola sombra teñida de
  tinta. En el diario, separación por regla de un píxel, cero tarjetas y cero sombras.
- Las cinco clases del grano tienen sus colores, y **solo viven dentro del análisis**:
  en la foto, en las barras y en la leyenda. Nunca decoran.
- El movimiento tiene un porqué: en las escenas va con el scroll, en el cuaderno de
  trabajo responde a lo que se toca y en el diario hay un solo gesto, entrar. Con
  "Reducir movimiento", todo queda quieto.

## Colors

La paleta **«Cosecha»**: papel, tinta, el verde que trabaja, la teja que avisa y el
trigo que resalta. El color no baña la pantalla; marca. Los valores viven en
`src/styles/globals.css` (tokens de Tailwind: `bg-papel`, `text-tinta`, `bg-accion`,
`text-senal`, `bg-hoja`, `bg-resaltador`…) y los de Frambu en `COLORES_DE_FRAMBU` de
`src/lib/marca.ts`.

Se partió de la referencia «Cosecha» (fondo `#eff4ef`, texto `#0f2418`, principal
`#0f6b3f`, acento `#b3541e`) y se ajustó: la teja se oscureció a `#a94e1c` para pasar
AA como texto (5,1:1), el secundario dejó de ser un gris propio y volvió a ser tinta con
opacidad, y se sumó un trigo para resaltar en lugar del amarillo.

### El verde trabaja; la teja avisa

- **Verde botella** (`--accion`, `#0f6b3f`): el botón principal, lo elegido —una
  pestaña, una ficha, un filtro—, el progreso, el sello «Aceptada» y la frase clave de
  un titular. 6:1 contra el papel. `--accion-alta` (`#0b5532`) al pasar el puntero;
  `--accion-suave` (`#e0eee5`) el fondo de un ícono o de lo marcado;
  `--accion-clara` (`#8fd0a9`) el verde sobre las escenas oscuras (9:1).
- **Teja** (`--senal`, `#a94e1c`): **lo que pide algo** —una recepción observada, un
  reclamo abierto, una foto que no sirvió, un aviso con número— y los errores con su
  mensaje. 5,1:1 contra el papel, sirve para texto. `--senal-alta` (`#8a3e14`) al pasar
  el puntero, `--senal-suave` (`#f6e5da`) de fondo y `--senal-clara` (`#eb9a68`) sobre
  lo oscuro (7:1).
- **Trigo** (`--resaltador`, `#f1e3b8`): **lo que acaba de cambiar** y una frase de un
  párrafo. Siempre detrás de un texto en tinta. Nunca es el relleno de un control ni la
  única señal de algo.

### Neutral

- **Papel** (`--papel`, `#f3f6f2`): el campo de toda superficie.
- **Hoja** (`--hoja`, `#fcfdfb`): lo que se apoya sobre el papel —una tarjeta, una
  boleta, un diálogo, una celda—.
- **Tinta** (`--tinta`, `#14231b`): todo el texto de lectura, los bordes plenos y el
  campo de las escenas oscuras, que quedan en verde casi negro.
- **Plata** (`--plata`, `#b4c0b8`): gris verdoso de apoyo para bordes y estados
  apagados.

Las jerarquías intermedias **no son colores nuevos**: son tinta con opacidad. `70%` para
texto secundario, `65%` como piso de todo lo que se tiene que leer, `55%` solo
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

**La regla de la teja.** La teja ocupa menos del 5% de cualquier pantalla. Si aparece en
más de dos lugares en un viewport, uno de ellos no pedía nada.

**La regla del verde que trabaja.** Un botón, una pestaña elegida, una ficha elegida:
verde. Si algo está en teja, tiene que poder decirse qué pide. El verde no decora: un
titular lleva, como mucho, una frase en verde.

**La regla del papel.** Ninguna superficie usa `#fff` como fondo de página ni de tarjeta.
El blanco puro solo es un texto sobre el verde o la teja.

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
  verde claro. En las pantallas de trabajo los rótulos van en tinta.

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
`0 1px 2px rgb(20 35 27 / 0.05), 0 22px 44px -26px rgb(20 35 27 / 0.38)`. El celular de
muestra lleva una más honda (`0 50px 90px -40px rgb(20 35 27 / 0.6)`), y una pieza de
escena, `0 24px 50px -28px rgb(20 35 27 / 0.45)`. Nunca un halo de color ni una sombra
gris neutra: la luz es la de una mesa, no la de una pantalla. El único brillo de color
permitido es el radial verde claro al 14–16% detrás del celular en la escena oscura.

## Shapes

En el cuaderno, el radio dice qué se puede levantar de la mesa: tarjetas y boletas
`16–20px`, la foto dentro de una tarjeta `10–12px`, botones y fichas en píldora, el
celular `2.2rem` y la foto de la muestra `12–14px`. Las escenas oscuras van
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

- **Principal** (`.boton` en `portada.module.css`): píldora en verde botella, texto en
  hoja, `min-height 52px`, peso 600. Al pasar el puntero se oscurece a `accion-alta`, sin
  saltar. Uno por bloque. Lleva `ArrowUpRight` si lleva a otro lado.
- **Secundario**: píldora con trazo de 1,5 px de tinta, sin relleno.
- **Enlace** (`.enlace`): subrayado en tinta al 30% que pasa al verde.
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
verde, "Observada" en la teja, "Anulada" apagado. **Se estampa cuando la base confirmó,
no al tocar** (`.sello-estampa`).

### La foto de la muestra

La foto de la bandeja en una tarjeta de hoja con radio, apenas torcida (1–3°), y un pie
corto en Geist: «Foto de la muestra». Nada de polaroids ni de notas pegadas con letra a
mano en la landing: le restaban seriedad.

### Las barras por clase

`BarrasPorClase` en `pantallas.tsx`: una fila por clase con el puntito de su color, el
nombre, una barra en tinta sobre una pista de regla y el porcentaje tabular a la
derecha. El eje empieza en cero. Ningún gráfico de torta.

### La frase clave del titular

Una frase por titular va en verde botella (en verde claro sobre lo oscuro): "con una
foto.", "todos los turnos.", "con respaldo.". Reemplaza a los trazos rosas a mano
(`Subrayado`, `Circulo`, `Tachon`), que ya no se usan en la landing; los dos que
quedan en `trazos.tsx` son para la app y van en teja, solo alrededor de lo urgente. Las
listas de beneficios llevan un `Check` de lucide en un círculo verde suave.

### El celular de muestra

`Celular` en `pantallas.tsx`: un marco de tinta con su isla, dibujado en código, nunca
una captura con marco, para poder animar cada pieza. Mide `226 × 452` y `270 × 540` desde
`lg`. Lo que muestra tiene que entrar entero en los dos tamaños.

### Acordeón

`<details>` nativo, sin JavaScript. Pregunta en Geist 600 `18px`, un botón redondo con
`+` que gira 45° y se llena de verde al abrir, respuesta en tinta al 65% a `64ch`.

### Cifra que cuenta

Numeral tabular que cuenta hasta su valor al entrar, en 900 ms con salida cúbica.
Renderiza el valor final de entrada: sin JavaScript o con menos movimiento, ya está ahí.
Toda cifra de ejemplo lleva su descargo al pie.

## Soyi

Soyi, el grano de soya con sombrero de paja, es la cara de la marca (en el código todavía se llama `Frambu`). Las
reglas que no se negocian están en `.agents/rules/marca.md`:

- **Quieto primero, vivo después.** `Frambu` es el SVG; `FrambuVivo` carga el motor
  (BoopFace) y lo reemplaza con un fundido. Con "Reducir movimiento" o ahorro de datos,
  queda el quieto.
- **Uno por viewport.** El logo de la barra lo esconde mientras el Frambu grande de la
  entrada está a la vista (`LogoVivo` con `conFrambu`).
- **Sus gestos tienen un porqué**: cae y guiña al llegar, se pone feliz al pasar por el
  botón principal, late con un corazón en el cierre de la landing. En la app su cara es
  un estado —`pensando` mientras carga, `dormido` sin recepciones, `atento` si algo pide
  que lo mires, `feliz` si el día está en orden, `triste` si no pudimos cargar—, y
  **nunca el corazón**. Dónde aparece y dónde no: «Soyi en la app» en
  `.agents/rules/marca.md`.
- Ojos de tinta y alargados. Nunca boca: el motor solo anima los ojos.

## Motion

GSAP con ScrollTrigger y Lenis para el scroll suave, solo en las escenas
(`src/components/portada/gsap.ts`). Todo pasa por `gsap.matchMedia(CON_MOVIMIENTO)`.

- **Una escena por sección**, no un efecto por elemento. Clases de la landing: `js-sube`
  (sube 30 px y aparece con `expo.out`, escalonado 70 ms), `js-vaiven` (se mece unas
  vueltas y para), `js-profundo` con `data-vel` (cada capa sube a su velocidad con el
  scroll) y `js-trazo` (se dibuja, solo en la app).
- **Lo que avanza solo, para al tocar.** Las pestañas y los pasos rotan cada 3–4 s
  mientras están a la vista (`useRotacion`) y se quedan quietos en cuanto la persona
  elige algo. La barra de la pestaña elegida se llena hasta la siguiente
  (`pestana-avanza`).
- **El fundido de pantallas** (`capaDelFundido`): la nueva aparece encima de la anterior,
  que queda entera debajo. Nunca dos a medio camino.
- **En las pantallas de trabajo**, nada se arma con el scroll. Responde a lo que pasa:
  el sello que se estampa, la cifra que cuenta (`Cifra` en `componentes.tsx`), las barras
  que crecen desde el eje, las recepciones que entran una tras otra (`.entra`), la fila
  que llegó en vivo resaltada en trigo (`tr.recien`), el punto que late en «En vivo», y
  Soyi pasando la lupa por la foto mientras aparecen los aros del resultado. Mientras se
  analiza, la foto con una luz que la recorre; sin porcentajes de avance inventados.

**La regla del estado final.** Toda animación parte de un estado ya legible. Con
`prefers-reduced-motion: reduce` o sin JavaScript, todo queda en su posición final.

## La landing

**El cuaderno de recepción pasado en limpio.** Está en `src/components/portada/` y su
estrategia en `.impeccable/surfaces/landing.md`. Orden:

1. **Entrada**: el titular con Soyi adentro de la frase (cae, le cae el sombrero y
   guiña), la bajada, "Pedir una demo" y "Ver cómo funciona".
2. **Cómo funciona**, la escena oscura: el celular pasa por la foto, el conteo y la
   boleta (`Demostracion`), o el video si ya está renderizado (`VIDEO` en `datos.ts`).
3. **Por qué**: "El mismo criterio en todos los turnos", con la foto de la muestra y la
   boleta con su sello.
4. **Qué incluye**: el celular rodeado de las seis tareas de antes, con íconos sobrios
   (hoja y verde; el elegido, verde pleno); seis pestañas.
5. **Preguntas**, con el titular fijo al costado en la PC.
6. **Cierre** en tinta verde, con Soyi latiendo un corazón, y el pie con el descargo.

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
- **Lo que filtra una lista** son tarjetas chicas con su número —"5 Hoy", "1 Observada"—;
  lo urgente, en la teja.
- **Cada panel es una tarjeta** con su título en Archivo; las filas de adentro, por regla.
- **Una recepción es una boleta** con su talón y su sello.
- **Lo fijo abajo en el celular es una bandeja** que flota (`.pieza-bandeja`): la acción
  principal ("Nueva recepción", "Emitir boleta"), a 48 px, con el pulgar.
- **Mientras carga**, el titular de verdad y, debajo, la forma de lo que viene con huesos
  en píldora (`.pieza-hueso`).
- **Mientras analiza**, la foto de la muestra con una luz que la recorre. **Al llegar el
  resultado**, Soyi con la lupa la recorre mientras aparecen los aros. Sin porcentajes de
  avance inventados.
- **Un vacío** dice qué va a aparecer, con una frase corta y una sola acción
  (`.pieza-vacio`).
- **Sin conexión** se dice, en una franja en tinta: "Sin señal. Las recepciones se
  envían cuando vuelva." Nunca se esconde.
- **Crear o editar algo es una pantalla por filas** (skill `pantalla-por-filas`).

## Do's and Don'ts

### Do:

- **Do** usar papel `#f3f6f2` como campo y tinta `#14231b` para el texto.
- **Do** poner en verde lo que se toca y reservar la teja para lo que pide algo.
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
- **Don't** introducir un tercer acento, un degradado decorativo o un gris nuevo.
- **Don't** volver a los trazos a mano, las notas pegadas ni el rosa en la landing.
- **Don't** usar un color de clase de grano fuera del análisis.
- **Don't** usar blanco puro como fondo de página.
- **Don't** dibujar una torta o un anillo: barras ordenadas con etiqueta.
- **Don't** atar al scroll una pantalla de trabajo.
- **Don't** mostrar una cifra de ejemplo sin su descargo al pie.
- **Don't** inventar una cifra, un cliente o un testimonio: lo no comprobado se marca
  «NO VERIFICADO» (`CLAUDE.md`).
- **Don't** concatenar clases a mano: las condicionales van por `cn()`.
