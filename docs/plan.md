# Plan de trabajo: del 29-nov a la final

## Si todo se entrega hoy, 29-nov, a las 16:00

La base de la app ya está construida y compila (`npm run dev`): entrada con cuenta, flujo del recibidor, análisis de granos en el teléfono con reglas de color y forma, boleta con QR, página pública y panel con comparación entre recibidores y productores. Probado solo con una bandeja sintética; falta probarlo con granos reales y con una cuenta de Supabase.

| Hora | Persona 1 (Gustavo): visión | Persona 2: app | Persona 3: demo |
|---|---|---|---|
| 10:30 a 11:30 | Clave en `.env`, cuentas y vincularlas. Publicar la app con HTTPS (sin HTTPS no funciona en el celular) | Probar el flujo completo en su celular y anotar fallas | Conseguir soya, una bandeja o cartulina azul lisa y buena luz |
| 11:30 a 13:30 | Fotos reales y ajuste de umbrales en `src/vision/analizar.ts` (`AJUSTES`) | Arreglar lo que falle en el celular; textos y detalles | Cargar 8 a 10 recepciones de ejemplo con dos cuentas, para que el panel tenga qué comparar |
| 13:30 a 15:00 | Segunda ronda de ajuste con la luz del lugar. Si no llega: bajar a tres clases | Solo arreglos | Guion de 3 minutos y diapositivas |
| 15:00 a 16:00 | Congelar. Ensayo completo tres veces, con una foto de respaldo en la galería | | |

Con este plazo no hay plan B con API de visión: no da tiempo de montarlo y probarlo. Queda como mejora para después.

Lo que sigue abajo es el plan original de cinco días, por si la entrega de hoy es solo una etapa.

---

Final nacional: 4 al 6-dic-2026. Quedan cinco días de trabajo: del 29-nov al 3-dic.

Este plan reemplaza el calendario de la sección 14 del PRD. El resto del PRD sigue vigente, salvo el método de clasificación, que cambia como se explica abajo.

## Quién hace qué

| Persona | Área | Entrega |
|---|---|---|
| **1 (Gustavo)** | Visión: de la foto al resultado | La función `analizar(imagen)` funcionando en el celular |
| **2** | App del recibidor | El flujo completo en el teléfono: cámara, resultado, descuento, boleta |
| **3** | Panel, página del QR, publicación y demo | Panel del acopio, página pública, app publicada, guion y ensayo |

Supuse que «persona 1» es la de visión. Si es otra, se cambian los nombres y el plan queda igual.

## Decisión: cómo se clasifican los granos

No hay tiempo para entrenar un modelo propio: haría falta conseguir granos con defectos, fotografiarlos, etiquetarlos y entrenar, y quedan cinco días. Tampoco conviene mandar la foto entera a una API de IA y pedirle los porcentajes. Va un camino intermedio, en tres capas:

1. **Separar y contar con OpenCV.js, en el teléfono.** Con la bandeja azul, los granos se separan del fondo por color. No necesita entrenamiento, es gratis, funciona sin internet y da siempre el mismo conteo.
2. **Clasificar con reglas de color y forma (plan A).** Cada grano ya recortado se clasifica midiendo cosas simples: tono verde → verde; oscuro o manchado → dañado; área pequeña o borde irregular → quebrado; color o forma que no es de grano → impureza. Los umbrales se ajustan con granos reales en unas horas.
3. **Clasificar con una API de visión (plan B).** Si las reglas no alcanzan, se arma un mosaico con los recortes numerados y se manda en una sola llamada a un modelo con visión, que devuelve la clase de cada número. El conteo y los contornos siguen saliendo de OpenCV.

### Por qué no mandar la foto entera a la API

- **Cuenta mal.** Los modelos de visión generales fallan al contar y ubicar cien objetos pequeños. Los porcentajes saldrían aproximados.
- **No es repetible.** La misma foto puede dar resultados distintos en dos llamadas. Eso contradice lo que vendemos: un mismo criterio siempre.
- **No devuelve contornos.** Sin la posición de cada grano no se pueden dibujar los aros de colores, que son el momento visual de la demo.
- **Depende de internet y cuesta por foto.** En un acopio la señal es mala.

Esto es lo que conozco de estos modelos en general; no lo medí con fotos de soya. Por eso la prueba del día 2.

### Si se usa el plan B

- **Qué API:** la de OpenAI sirve; la de Claude (Haiku) también. No sé cuál acierta más con granos. Se decide con la prueba del día 2: las mismas cinco fotos por ambas, si hay cuenta en las dos, o solo por la que ya tengan.
- **La clave de la API nunca va en la app.** La app es pública y cualquiera la leería. Va como secreto de una función de Supabase (Edge Functions → Secrets), y la app llama a esa función.
- **La demo necesita un respaldo sin internet:** el plan A queda siempre activo y se usa si la llamada falla o tarda.
- **Hay que decirlo en el pitch.** El encargo original pedía gastar pocos tokens. Una llamada por foto con un modelo barato es defendible; hay que tener calculado el costo por camión.

### Punto de decisión

**30-nov en la noche.** Con cinco fotos de granos reales, contadas a mano:

- Si las reglas quedan a 3 puntos o menos del conteo manual en cada clase → plan A y nada más.
- Si no → plan B para la clasificación, con el plan A de respaldo.
- Si ninguno llega → se baja a tres clases (sano, defecto, impureza).

## Lo que ya está hecho

- Repositorio: https://github.com/ItsGustavoSebas/granoscan
- PRD, problemática, paletas de colores (`docs/`).
- Proyecto de Supabase `granoscan` con las 10 tablas, la seguridad por fila, el bucket `fotos`, el tiempo real y los datos de demostración.
- Función `boleta_publica` (datos de la boleta para la página del QR) y función `foto-boleta` (enlaces temporales de las fotos), las dos probadas.
- `.env.example` con la URL del proyecto.

## Falta antes de empezar (hoy, 15 minutos)

1. Copiar `.env.example` como `.env` y pegar la clave pública (Project Settings → API Keys → Publishable key).
2. Crear una cuenta por persona en Authentication → Users, y vincularlas desde el SQL Editor:
   `select public.vincular_usuario('correo@ejemplo.com', 'jefe');`
3. Acordar el formato de `Resultado` (está en la respuesta de reparto de tareas) y dejar un `analizar()` falso para que las personas 2 y 3 no esperen a la 1.
4. Elegir la paleta. La recomendada es la opción 2, Bandeja.
5. Conseguir soya, con granos defectuosos si se puede. Sin granos reales no se puede ajustar nada.

## Día por día

| Día | Persona 1: visión | Persona 2: app | Persona 3: panel y demo |
|---|---|---|---|
| **29-nov** | Bandeja y marcador. Primeras fotos. Separar y contar granos con OpenCV en un notebook | Proyecto Vite + PWA, inicio de sesión, cámara con marco guía | Publicar en Cloudflare Pages. Conseguir granos y una tabla de descuentos real |
| **30-nov** | Reglas de color y forma. Prueba con cinco fotos contadas a mano. **Decisión plan A o B** | Pantalla de resultado con aros de colores y barras, usando el `analizar()` falso. Cálculo del descuento | Página pública del QR. Panel: lista y totales en vivo |
| **1-dic** | Pasar todo a OpenCV.js dentro de la app. Si toca plan B: función de Supabase que llama a la API | Guardar la recepción en Supabase con fotos. Boleta con QR | Comparación entre recibidores y proveedores. Guion del pitch |
| **2-dic** | **Integración:** `analizar()` real en la app. Controles de foto borrosa u oscura | Modo sin conexión. Probar en dos o tres celulares | Ciclo completo: foto → boleta → QR → panel. Diapositivas |
| **3-dic** | Solo arreglos. Ajustar umbrales con la luz del ensayo | Solo arreglos | Ensayo con cronómetro, cinco veces. Respaldos |
| **4 al 6-dic** | Final nacional | | |

## Tareas de la persona 1, en detalle

1. **Bandeja.** Fondo azul liso y un marcador cuadrado de tamaño conocido en una esquina. Probar que la foto a 25 o 30 cm la capture entera.
2. **Enderezar.** Detectar la bandeja y corregir la perspectiva.
3. **Separar.** Máscara por color para quitar el azul; watershed para los granos que se tocan. Salida: contorno y área de cada grano.
4. **Medir cada grano.** Color medio (tono, saturación, brillo), área respecto a la mediana, solidez y redondez del contorno.
5. **Reglas.** Umbrales por clase, ajustados con granos reales. Los que queden cerca de un umbral se marcan como «dudosos».
6. **Porcentajes.** Ponderados por área, como pide el PRD.
7. **`analizar(imagen)`** en `src/vision/`, que devuelve el `Resultado` acordado.
8. **Plan B, solo si hace falta.** Mosaico numerado de recortes, función de Supabase con la clave como secreto, y respuesta en JSON con la clase de cada número.
9. **Controles de foto:** borrosa, oscura, bandeja incompleta, granos amontonados.

## Lo que se recorta si falta tiempo

En este orden: mapa por zona, exportar a CSV, editar la tabla de descuentos desde el panel, correcciones manuales de granos, modo sin conexión completo (queda solo el análisis sin conexión), y de cinco clases a tres.

## Respaldos para la demo

- Una foto ya tomada, lista para cargar desde la galería.
- El plan A activo aunque se use el plan B.
- Datos del celular por si falla el wifi de la sala.
- El video conceptual, por si falla todo.
