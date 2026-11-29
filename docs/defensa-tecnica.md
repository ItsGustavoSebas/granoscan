# Defensa técnica: lo que cualquiera del equipo tiene que poder explicar

La ronda de preguntas dura unos 3 minutos y puede responder cualquier integrante. Estas son las preguntas más probables, con la respuesta corta y dónde está en el código.

## Cómo funciona el análisis de la foto

**¿Cómo cuentan los granos?** (`src/vision/analizar.ts`, función `analizarPixeles`)

1. La foto se reduce a 1.000 píxeles de lado.
2. Se busca el color de la bandeja: el tono más frecuente de la imagen, con preferencia por el azul.
3. Todo píxel que no tiene ese tono es grano. Eso da una máscara.
4. Se limpia el ruido con una erosión y una dilatación.
5. Se agrupan los píxeles vecinos en componentes: cada componente es un grano.
6. Los granos pegados se separan: se calcula la distancia de cada píxel al borde, los máximos son los centros, y cada píxel se asigna al centro más cercano.

**¿Cómo clasifican?** Con reglas, comparando cada grano con el grano mediano de la misma foto:

- gris o muy alargado → impureza;
- tono verde → verde;
- mucho más oscuro que el resto → dañado;
- más chico o de forma irregular → quebrado;
- lo demás → sano.

**¿Por qué reglas y no una red neuronal?** No había un conjunto de granos etiquetados ni tiempo para armarlo. Las reglas dan siempre el mismo resultado, corren sin internet, no cuestan y se pueden explicar. Comparar con el grano mediano de la misma foto las hace resistentes a cambios de luz.

**¿Qué tan exacto es?** En las bandejas dibujadas, exacto. Con soya real hay que medirlo: la pantalla `/#/evaluacion` compara contra el conteo hecho a mano. **No afirmar un porcentaje de exactitud que no se haya medido.**

**¿Y si el grano está pegado, la foto oscura o mal tomada?** La app avisa: foto oscura, mal encuadrada, granos amontonados o muestra chica (`avisos` en el resultado).

## Dónde está la IA

**¿Dónde usan IA?** En dos lugares, los dos a través de una sola función de Supabase (`supabase/functions/asistente/index.ts`):

1. **Entender frases libres** del asistente de voz. Recibe lo dicho, la pantalla, su estado y la lista de acciones permitidas, y devuelve qué acciones ejecutar y qué decir.
2. **Revisar los granos dudosos.** Se arma un mosaico con los recortes numerados (`src/vision/mosaico.ts`) y el modelo devuelve la clase de cada número.

**¿Por qué no mandar la foto entera a la IA?** Los modelos de visión generales cuentan mal cien objetos pequeños, no devuelven la posición de cada grano y pueden dar resultados distintos para la misma foto. Además necesitan internet y cuestan por foto.

**¿Cómo evitan que la IA invente?** Solo puede elegir acciones de una lista y la función descarta las demás. No decide el descuento. Lo que anota se repite en voz alta y queda en campos editables. Ver `docs/uso-responsable.md`.

**¿Dónde está la clave de la API?** En los secretos de la función de Supabase. No está en la app ni en el repositorio.

## El asistente de voz

**¿Cómo decide qué hacer con lo que se dijo?** (`src/asistente.tsx`, función `procesar`) En tres pasos:

1. Reglas de la pantalla actual: palabras clave, sin internet.
2. Si es una frase con los datos del camión, se entiende en el teléfono (`datosEnFrase` en `src/voz.ts`).
3. Si no, se pregunta a la IA; y si no hay IA, la pantalla resuelve como pueda.

**¿Cómo sabe la IA qué puede hacer en cada pantalla?** Cada pantalla declara sus acciones con `usePantalla`: nombre, descripción y función. Esa lista viaja en la petición.

**¿Cómo evitan que se escuche a sí mismo?** Mientras habla no escucha, espera a que el navegador termine de hablar, y descarta lo que sea casi igual a lo que acaba de decir (`esEco`).

## Datos y seguridad

**¿Cómo se separan los datos de cada empresa?** Seguridad por fila en Postgres: cada política compara el acopio de la fila con el acopio de la cuenta (`mi_acopio()` en `supabase/esquema.sql`).

**¿Cómo ve el productor su boleta sin cuenta?** La función SQL `boleta_publica` devuelve una sola boleta a partir de su código. Las fotos están en un bucket privado y se entregan con enlaces que vencen en una hora.

**¿Cómo saben que nadie cambió la foto?** Se guarda su huella SHA-256 al momento de la recepción.

**¿Qué pasa si cambian la tabla de descuentos?** Cada cambio es una versión nueva. Cada recepción guarda con qué versión se calculó.

## Arquitectura

**¿Por qué una app web y no una nativa?** Se abre con un enlace, se instala desde el navegador y es una sola base de código para Android, iPhone y computadora.

**¿Por qué Supabase?** Da base, archivos, cuentas, tiempo real y funciones sin montar un servidor.

**¿Qué funciona sin internet?** El análisis de la foto, las órdenes cortas de voz y la frase con los datos. Guardar la recepción y la IA necesitan conexión.

## Lo que hay que decir con honestidad

- La mayor parte del código la escribió una IA (Claude Code) por pedidos del equipo. Está declarado en el `README.md`.
- El análisis se probó sobre todo con bandejas dibujadas. Los umbrales hay que ajustarlos con soya real.
- Los porcentajes se ponderan por área, no por peso.
- Quechua, aymara y guaraní son borradores sin revisar.
- No es un instrumento certificado: es una herramienta de respaldo y consistencia.
