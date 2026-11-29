# Interfaz

## El sistema visual vive en DESIGN.md

**`DESIGN.md` en la raíz es la fuente del mundo visual**: paleta, letras, ritmo, sombras,
radios, piezas y movimiento. Es la estructura de Venduo con la paleta «Cosecha», adaptada a la
recepción de grano. Leerlo antes de diseñar una pantalla. Esta regla cubre lo que no se
negocia; `DESIGN.md` cubre cómo se ve.

**Antes de dibujar, decir en qué registro va la pantalla** (`DESIGN.md`, "Overview"):

| Registro               | Pantallas                                              |
| ---------------------- | ------------------------------------------------------ |
| Cuaderno en escenas    | La landing (`/`)                                       |
| Cuaderno de trabajo    | La app del recibidor y el panel del acopio. **Por defecto** |
| Diario                 | La boleta pública del QR y los ajustes                 |

## Cómo se arma una pantalla nueva desde un prompt

1. Leer `DESIGN.md` y esta regla. Si es la landing, también
   `.impeccable/surfaces/landing.md`.
2. Elegir el registro. Si no está claro, cuaderno de trabajo.
3. **Reusar antes de crear**: `Celular`, `Pantalla`, `Bandeja`, `BarrasPorClase` y
   `CodigoQR` (`src/components/portada/pantallas.tsx`), `Frambu`, `FrambuVivo`, `Logo` y `LogoVivo` (`src/components/marca/`),
   las clases `.boton`, `.titular`, `.mano`, `.resaltado`, `.panel` y `.enlace`
   (`portada.module.css`) y las `pieza-*` (`src/styles/globals.css`).
4. Bocetar a 375 px, después dejar crecer a 1280 px.
5. Escribir los tres estados: con datos, vacío y cargando (y sin conexión en la app).
6. Mirarla de verdad en el navegador a 375 y 1280 px (Playwright, capturas a
   `.playwright-mcp/`) antes de darla por hecha.
7. Pasarle `impeccable` con `critique` o `polish`.

El agente `disenador` (`.claude/agents/disenador.md`) hace los pasos 1 a 5 en texto,
sin código, cuando la pantalla es grande o hay dudas.

## Lo que no se negocia

- **Tokens, nunca valores fijos.** `bg-papel`, `text-tinta`, `text-senal`, `bg-hoja`,
  `bg-resaltador`, `bg-accion`, `border-[var(--regla)]`. Un `#14231b` escrito a mano ya no responde al
  sistema. Las únicas excepciones son la foto de la bandeja (es una foto) y el marco del
  celular (`#121215`).
- **El verde botella para lo que se toca** (botones, lo elegido, el progreso) **y la teja
  solo para lo que pide algo** (observada, reclamo, error).
- **Nada de rosa ni de trazos a mano en la landing.** GranoScan le habla a una empresa.
- **Una sola sombra**, la del cuaderno, y nunca en el diario.
- **Jerarquía con opacidad de tinta**: `/70` secundario, `/65` piso de lo que se lee.
- **Archivo para titulares y cifras, Geist para leer.** Kalam solo para un vacío en la app.
- **Los colores de clase del grano solo dentro del análisis.**
- **Frambu, uno por viewport**, quieto si se pidió menos movimiento
  (`.agents/rules/marca.md`).
- **Clases condicionales con `cn()`** de `src/lib/utils.ts`.

## Móvil primero, en serio

El recibidor usa la app en la playa de recepción, al sol, con guantes y polvo, y con mala
señal. El jefe de acopio abre el panel en la computadora, pero también en el celular.
**El diseño arranca en 375 px** y crece con `sm:`, `md:`, `lg:`.

- Objetivos táctiles de **44 px**; en la app del recibidor, **48 px**.
- Contraste AA como piso: al sol, lo de menos se pierde.
- Nada de tablas anchas sin `overflow-x-auto`.
- Cero desplazamiento horizontal a 375 y a 1280 px, y un ancho máximo en escritorio.
- Lo fijo abajo en el celular es una bandeja que flota (`.pieza-bandeja`), con la acción
  principal al alcance del pulgar.

## La pantalla se mira, no se lee

- **Cada pantalla lleva su titular y una frase corta.** El titular nombra lo de la
  persona —"Tus recepciones.", "La tabla de descuentos."—; la frase es una sola.
- **Lo que espera algo es un número grande que se toca** y lleva a la lista filtrada.
- **La foto antes que el nombre**: una recepción se reconoce por la foto de su muestra.
- **Lo que no pide nada no ocupa lugar.** Sin observadas, no hay tarjeta de observadas.

## Crear o editar algo: la pantalla por filas

Una pantalla para crear o editar algo —una recepción, un proveedor, la tabla de
descuentos— no muestra todos sus campos abiertos. Arriba, lo mínimo para que exista
(en una recepción: la placa y el productor); lo demás, filas con su valor a la vista que
abren una hoja. El procedimiento está en la skill `pantalla-por-filas`.

## Textos

**Español neutro boliviano, tratando de "tú":** "Toma la foto", "Revisa la bandeja",
"¿No tienes cuenta?". **Nada de voseo** ("tomá", "revisá", "tenés").

- **Se lee como una app, no como una charla.** Cada rótulo dice qué es o qué pasa, con la
  palabra de siempre en un acopio: recepción, recibidor, muestra, bandeja, calador,
  descuento, boleta, productor, proveedor, placa, humedad, toneladas netas.
- **GranoScan habla en primera persona del plural**: "No pudimos leer la foto". Las cosas
  no hablan: no "la app te dice".
- **Las personas, sin género fijo**: "quien recibe", "quien entrega la carga".
- **Reintentar**: "Inténtalo de nuevo." Después de otro verbo: "Revisa la luz e
  inténtalo de nuevo."
- **Un número lleva su singular**: "1 recepción", no "1 recepciones".
- **Las citas van entre «»**.
- Los errores dicen qué hacer: "La bandeja quedó fuera del marco. Céntrala y toma la foto
  de nuevo.", nunca un mensaje interno.
- **No inventar cifras, empresas ni testimonios.** Lo de ejemplo se dice al pie; lo no
  comprobado, «NO VERIFICADO» (`CLAUDE.md`).

### Cómo le hablamos al cliente

El cliente es **la empresa que recibe el grano** (acopio, industria aceitera,
cooperativa), no el productor.

| Sí                                                     | No                                              |
| ------------------------------------------------------ | ----------------------------------------------- |
| "El mismo criterio en todos los turnos"                | "Inteligencia artificial de última generación"  |
| "Cada descuento, con foto, conteo, fecha y hora"       | "Revoluciona tu agronegocio"                    |
| "Reemplaza la inspección visual"                       | "Reemplaza al laboratorio"                      |
| "Sin internet, en el mismo teléfono"                   | "En la nube"                                    |
| Los dolores en su idioma: "discutir en la fila"        | Promesas genéricas: "lleva tu acopio al siguiente nivel" |

## Imágenes

`<img>` con `width`, `height`, `loading="lazy"` debajo del pliegue y `decoding="async"`;
fuentes en `webp`. Pedir el original grande y dejar que el navegador lo escale según
`sizes`. Las fotos de terceros solo de bancos de uso libre, con su fuente anotada.

## Iconos

`lucide-react`, con grosor y tamaño consistentes. **Nunca un glifo de texto ni un emoji
haciendo de ícono.**

## Gráficos

A mano en SVG, sin biblioteca. Una sola serie en tinta; la teja solo en la barra que se
mira o la que pide algo. El eje arranca en cero. **No hay tortas ni anillos**: barras
ordenadas con etiqueta directa. Rejilla horizontal en tinta al 12%.

## Skills de diseño

| Skill                      | Cuándo                                                          |
| -------------------------- | --------------------------------------------------------------- |
| `impeccable`               | Diseñar, criticar y pulir: `critique`, `polish`, `distill`, `layout`, `clarify`, `audit` |
| `design-taste-frontend-v1` | Jerarquía, espaciado y tipografía de una pantalla nueva         |
| `animate`                  | Construir una animación                                         |
| `review-animations`        | Criticar una animación existente                                |
| `ask-sonner`               | Avisos con Sonner, cuando se sumen a la app                     |
| `pantalla-por-filas`       | Crear o editar algo en el celular                               |

**Lo de acá y `DESIGN.md` es restricción; lo de ellas es oficio dentro de esa
restricción.** Una skill no vuelve a abrir la paleta ni las letras: una paleta nueva es
una decisión del equipo, no un ajuste de pantalla. Lo que conviene tomar de ellas: ritmo,
jerarquía, curvas y duraciones, y qué no animar.

**Animar de menos es mejor que animar de más.** En la app del recibidor, ninguna
animación se interpone entre la foto y el resultado.
