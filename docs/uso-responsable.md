# Uso responsable de datos e IA

Lista de verificación del criterio E de la rúbrica, con lo que hace GranoScan en cada punto y dónde está en el código.

## Datos: fuentes transparentes y autorizadas

- **Los datos son de la propia empresa.** Las fotos y los conteos los genera el recibidor al recibir cada camión. No se usan datos de terceros ni se compran bases.
- **No hay un modelo entrenado con datos ajenos.** La clasificación es por reglas de color y forma (`src/vision/analizar.ts`), así que no existe un conjunto de entrenamiento cuyo origen haya que justificar.
- **Lo que no es real se dice.** Las bandejas de `public/evaluacion/` son dibujos generados por `pruebas/generar_bandeja.py`, y la app lo aclara. Los descuentos de `supabase/datos_demo.sql` son valores de ejemplo.
- **Las cifras del contexto** (producción, exportaciones, fletes) están en `docs/problematica.md` con su fuente, y las no comprobadas se marcan.

## Privacidad

- **Cada cuenta ve solo su acopio.** Seguridad por fila en todas las tablas (`supabase/esquema.sql`, sección 7). Sin sesión no se puede leer ninguna tabla.
- **Las fotos están en un bucket privado.** La página pública del QR recibe enlaces que vencen en una hora, uno por foto, a través de la función `foto-boleta`.
- **La página del QR muestra una sola boleta**, a partir de un código largo y aleatorio. No expone listas ni el teléfono del proveedor.
- **Qué sale hacia la IA y qué no:**
  - *Sale:* el texto de lo que la persona le dijo al asistente (puede incluir nombre del productor y placa), el estado de la pantalla, y, si se pide la revisión, recortes de granos dudosos.
  - *No sale:* la foto completa, las fotos guardadas ni la base de datos.
  - *Solo con sesión iniciada:* la función `asistente` rechaza llamadas sin cuenta.
- **La clave de OpenAI no está en la app ni en el repositorio**: es un secreto de la función de Supabase.
- **Pendiente:** un aviso de privacidad para el productor y un acuerdo de tratamiento de datos con cada empresa cliente. Hoy no existen.

## Sesgos y alucinaciones

- **La IA no decide el descuento.** El conteo, la clasificación y el descuento se calculan en el teléfono, con reglas y aritmética. La misma foto da siempre el mismo resultado.
- **La IA solo puede elegir acciones de una lista.** La función `asistente` descarta cualquier acción que no esté entre las permitidas para esa pantalla.
- **Tiene prohibido inventar datos.** Su guion le indica usar solo lo que dijo la persona y lo que hay en pantalla; si falta algo, pregunta.
- **Lo que anota se repite en voz alta** («Anotado: productor…, placa…») y queda a la vista en campos que se pueden corregir.
- **En la revisión de granos, la IA mira solo los dudosos**, a pedido, y la app dice cuántos revisó y cuántos cambió. Si la IA no responde, el resultado queda como estaba.
- **Sesgo conocido de las reglas:** dependen de la luz y del color de la bandeja. Por eso la app avisa si la foto es oscura, está mal encuadrada, tiene granos amontonados o muy pocos granos.
- **Sesgo conocido del idioma:** el asistente entiende y habla solo español. Quechua, aymara y guaraní están como texto en borrador, con aviso visible.
- **Se mide:** `/#/evaluacion` compara reglas contra IA con los mismos casos.

## Supervisión humana

- **El recibidor confirma cada recepción.** Nada se guarda sin que toque o diga «confirmar».
- **Puede corregir cualquier grano** tocándolo en la foto. La corrección queda registrada con quién la hizo (tabla `correcciones`).
- **Los granos dudosos se marcan** con aro punteado y se cuentan aparte.
- **El jefe de acopio audita:** ve cada recepción con su foto, recibe alertas de las atípicas y de las que tienen muchas correcciones, y puede anular con motivo. Anular no borra.
- **El productor verifica** con el QR la misma foto y el mismo conteo que ve la empresa.
- **Trazabilidad:** cada recepción guarda la versión del método de análisis, la versión de la tabla de descuentos y la huella SHA-256 de cada foto.

## Manejo de errores del modelo

- Sin señal, sin sesión o sin clave, el asistente sigue funcionando con palabras clave.
- Si la IA falla, la app no la vuelve a llamar durante un minuto y lo resuelve por reglas.
- Los errores se dicen en palabras de la persona, con qué hacer: «No encontramos granos en la foto. Revisa que la bandeja llene la pantalla…».
