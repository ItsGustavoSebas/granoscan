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

**¿Cómo clasifican?** Con una red neuronal convolucional pequeña que corre en el teléfono (`src/vision/clasificador.ts`):

1. Cada grano se recorta y se reduce a 32×32 píxeles.
2. Cada color se divide por el del grano mediano de esa foto: así un grano sano queda «en cero» con cualquier luz.
3. Tres capas de convolución (16, 32 y 64 filtros) miran manchas, grietas y bordes.
4. A eso se suman 16 rasgos calculados a mano: qué parte del grano está oscura, verde, morada, pelada.
5. Dos capas densas dan la probabilidad de sano, quebrado, dañado y verde.

La impureza no la decide la red (no había ejemplos para entrenarla): se reconoce por la forma alargada.

**¿Con qué la entrenaron?** Con el conjunto público Soybean Seeds: 5.510 fotos de granos reales, licencia CC BY 4.0. Se apartó el 20 % para medir. Los granos de entrenamiento se pegaron sobre bandejas y se pasaron por el análisis de la app, para que la red aprenda de los mismos recortes que va a ver (`pruebas/montaje.py`, `pruebas/volcar_bandejas.ts`, `pruebas/entrenar_cnn.py`).

**¿Por qué no solo reglas de color?** Empezamos así y lo medimos: con granos reales, las primeras reglas acertaban el 4,6 %; mejoradas para mirar el grano por dentro, 38 %; la red, 89 %. Los defectos son locales y el grano real es pálido; las reglas lo tomaban por impureza.

**¿Qué tan exacto es?** En 1.056 granos reales que la red no vio, con el análisis completo: 89 % con la clase correcta y 94,9 % al separar sano de defecto. Los errores más comunes: confundir dañado con quebrado. **Hay que decir el límite:** son granos reales en bandejas de montaje, no fotos de teléfono en un acopio.

**¿Cómo saben que la app calcula lo mismo que el entrenamiento?** `pruebas/modelo.test.ts` compara la salida de la app con la de PyTorch para el mismo grano: coinciden hasta el octavo decimal.

**¿Y si la red se equivoca con otra luz?** Marca como dudosos los granos en que no está segura, avisa si más del 60 % sale con defecto, la persona puede corregir cualquier grano, y los dudosos se pueden mandar a revisar a un modelo en la nube.

**¿Y si el grano está pegado, la foto oscura o mal tomada?** La app avisa: foto oscura, mal encuadrada, granos amontonados o muestra chica (`avisos` en el resultado).

## Dónde está la IA

**¿Dónde usan IA?** En tres lugares. El primero es la red que clasifica los granos, en el teléfono. Los otros dos pasan por una sola función de Supabase (`supabase/functions/asistente/index.ts`):

1. **Entender frases libres** del asistente de voz. Recibe lo dicho, la pantalla, su estado y la lista de acciones permitidas, y devuelve qué acciones ejecutar y qué decir.
2. **Revisar los granos dudosos.** Se arma un mosaico con los recortes numerados (`src/vision/mosaico.ts`) y el modelo devuelve la clase de cada número.

**¿Por qué no mandar la foto entera a la IA?** Los modelos de visión generales cuentan mal cien objetos pequeños, no devuelven la posición de cada grano y pueden dar resultados distintos para la misma foto. Además necesitan internet y cuestan por foto.

**¿Cómo evitan que la IA invente?** Solo puede elegir acciones de una lista y la función descarta las demás. No decide el descuento. Lo que anota se repite en voz alta y queda en campos editables. Ver `docs/uso-responsable.md`.

**¿Dónde está la clave de la API?** En los secretos de la función de Supabase. No está en la app ni en el repositorio.

## El asistente de voz

**¿Cómo decide qué hacer con lo que se dijo?** (`src/asistente.tsx`, función `procesar`) En tres pasos:

1. Reglas de la pantalla actual: palabras clave, resueltas en el teléfono.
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

**¿Qué funciona sin internet?** El análisis de la foto completo: separar, contar y clasificar con la red. También interpretar una orden o la frase con los datos, si se escribe. **Necesitan conexión:** convertir la voz en texto (lo hace el navegador), guardar la recepción y la IA en la nube. Y la app tiene que haberse abierto con señal: todavía no se instala para abrir sin conexión.

## Lo que hay que decir con honestidad

- La mayor parte del código la escribió una IA (Claude Code) por pedidos del equipo. Está declarado en el `README.md`.
- El clasificador se midió con granos reales de un conjunto público, en bandejas de montaje. Falta medirlo con fotos de teléfono en un acopio.
- Los porcentajes se ponderan por área, no por peso.
- Quechua, aymara y guaraní son borradores sin revisar.
- No es un instrumento certificado: es una herramienta de respaldo y consistencia.
