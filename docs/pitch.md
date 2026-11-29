# Pitch de GranoScan

Hackathon Regional 2026, sede Santa Cruz, sector agroindustria y logística.

Este documento trae el guion de 5 minutos, la demo paso a paso, el plan B, la tabla de la rúbrica, las preguntas probables, lo que no hay que decir y el recorte a 3 minutos. Todo sale de `README.md`, `docs/defensa-tecnica.md`, `docs/uso-responsable.md`, `docs/costos-e-impacto.md`, `docs/problematica.md` y `PRD.md`.

**Marcas para completar.** Busca `[COMPLETAR` , `[NÚMERO FINAL` , `[DECIDIR` y `[VERIFICAR` antes de ensayar. La lista completa está al final.

**Quién habla.**

| Persona | Quién | Papel en el pitch |
|---|---|---|
| Persona 1 | Gustavo | Parte técnica: IA, evaluación, arquitectura |
| Persona 2 | `[COMPLETAR: nombre]` | Problema, cliente, impacto y costos |
| Persona 3 | `[COMPLETAR: nombre]` | Maneja el teléfono en la demo; uso responsable |

---

## 1. Pitch de 5 minutos

Regla de oro: lo que más puntúa va primero. A los 2:40 ya se vio el flujo completo; a los 3:30 ya se vio la comparación con y sin IA. Si cortan el tiempo, lo perdido es lo que menos pesa.

| Bloque | Tiempo | Habla | Qué puntúa |
|---|---|---|---|
| 1. Problema | 0:00 a 0:40 | Persona 2 | C |
| 2. Demo: flujo completo | 0:40 a 2:40 | Persona 3 maneja, Persona 2 relata | A, D |
| 3. Con IA y sin IA | 2:40 a 3:30 | Persona 1 | B |
| 4. Tablero de la empresa | 3:30 a 3:50 | Persona 2 | A, C |
| 5. Impacto y costos | 3:50 a 4:25 | Persona 2 | C, F |
| 6. Uso responsable y declaración | 4:25 a 4:50 | Persona 3 y Persona 1 | E, reglas |
| 7. Cierre | 4:50 a 5:00 | Persona 1 | |

### Bloque 1. Problema (0:00 a 0:40), Persona 2

> `[COMPLETAR: una frase que conecte con la problemática oficial que les tocó. Ejemplo de forma: «La problemática habla de …. Nosotros la atacamos en un punto concreto: el momento en que un camión de soya llega al acopio».]`
>
> Cuando un camión de soya llega a un acopio de Santa Cruz, un recibidor saca una muestra, la mira y estima cuánto grano está dañado, quebrado o verde.
>
> De esa mirada sale el descuento. Y del descuento, lo que la empresa paga por toda la carga.
>
> No queda foto. No queda conteo. Dos recibidores pueden dar resultados distintos para la misma muestra.
>
> La empresa no puede auditar lo que recibió, ni demostrar su clasificación cuando un proveedor reclama.
>
> Nuestro cliente es esa empresa: el acopio, la aceitera, la cooperativa. GranoScan le da una medición con respaldo en el punto de recepción.

### Bloque 2. Demo: flujo completo (0:40 a 2:40), Persona 3 maneja, Persona 2 relata

El detalle de cada toque está en la sección 2. Lo que se dice:

> **Persona 2:** Llega un camión. El recibidor tiene las manos ocupadas, así que le habla a la app.
>
> **Persona 3** (toca «Hablar» y dice, sin que nadie más hable): «Quiero escanear los granos del productor Juan Pérez, con la placa 2847 KTR, el precio es 310 y la humedad es 13,5».
>
> **Persona 2** (cuando el asistente termina de repetir los datos): Esa frase se entendió con reglas, en el teléfono. No llamó a ninguna IA.
>
> **Persona 3:** Ahora la muestra, en la bandeja. (Toma la foto.)
>
> **Persona 2:** La app separa y cuenta cada grano, y una red neuronal que corre en el mismo teléfono clasifica cada uno: sano, quebrado, dañado o verde. La foto no sale del teléfono para analizarse.
>
> Los aros de color son los defectos. Los punteados son los granos en que la red duda. El recibidor puede tocar cualquier grano y corregirlo.
>
> El descuento no lo decide ninguna IA: es aritmética con la tabla del acopio.
>
> **Persona 3:** «Confirmar».
>
> **Persona 2:** Sin esa confirmación no se guarda nada. Y aquí está la boleta con QR. (A un jurado:) ¿Lo puede escanear con su teléfono? Va a ver la misma foto, el mismo conteo y el mismo descuento que ve la empresa, sin cuenta. Así se cierra un reclamo.

### Bloque 3. Con IA y sin IA (2:40 a 3:30), Persona 1

En la pantalla grande, `/#/evaluacion` ya abierta.

> Decidimos dónde usar IA midiendo, con los mismos casos de prueba. Está dentro de la app.
>
> Primero clasificamos los granos con reglas de color y forma, sin IA. Con granos reales acertaron el 4,6 %. El grano real es pálido y las reglas lo tomaban por impureza.
>
> Entonces entrenamos una red propia, pequeña, de 168 kilobytes, con un conjunto público de 5.510 fotos de granos reales.
>
> En 11 bandejas con 1.056 granos reales que la red nunca vio, el análisis completo acierta la clase en 89 % y separa sano de defecto en 94,9 %.
>
> Lo que aprendimos: entrenar con los granos pasados por el mismo análisis de la app subió el acierto de 70 % a 89 %.
>
> También hicimos ajuste fino de una MobileNetV3 preentrenada: en la misma prueba acierta 3 puntos más que nuestra red pequeña. Intentamos pasarle ese conocimiento a la red del teléfono por destilación y no mejoró, así que en el teléfono dejamos la red propia. Lo medimos y lo decimos.
>
> El límite, dicho de frente: los granos son reales, pero las bandejas son montajes con fotos de laboratorio. Falta medirlo con un teléfono en un acopio.
>
> Y al revés: para entender la frase del camión probamos reglas contra un modelo de lenguaje. Ahí las reglas alcanzan, así que esa parte no usa IA.

### Bloque 4. Tablero de la empresa (3:30 a 3:50), Persona 2

> Esto es lo que ve el jefe de acopio. La recepción que acabamos de hacer ya está aquí.
>
> Compara recibidores entre sí y productores entre sí. Avisa de las recepciones atípicas. Puede anular con motivo, y anular no borra.

### Bloque 5. Impacto y costos (3:50 a 4:25), Persona 2

> ¿Cuánto vale medir bien? Lo calculamos con supuestos, y los decimos como supuestos.
>
> Si un acopio mediano recibe 40 camiones por día, de 28 toneladas, a 310 dólares la tonelada, un solo punto de descuento de diferencia son unos 87 dólares por camión. Cerca de 3.500 dólares por día que dependen de quién miró la muestra.
>
> El supuesto más débil es ese punto de diferencia entre recibidores. No lo medimos. Se comprueba fácil: dos recibidores evalúan las mismas 20 muestras.
>
> El costo de analizar una foto es cero, con cualquier cantidad de camiones, porque corre en el teléfono. La IA en la nube es opcional: solo se llama para frases libres o para revisar granos dudosos, y se puede apagar.

### Bloque 6. Uso responsable y declaración (4:25 a 4:50), Persona 3 y Persona 1

> **Persona 3:** Cada empresa ve solo sus datos. Las fotos están en un espacio privado. A la IA en la nube nunca va la foto completa: solo recortes de granos dudosos, y solo si la persona lo pide. La persona confirma cada recepción y cada corrección queda registrada.
>
> **Persona 1:** Y una declaración: la mayor parte del código la escribió Claude Code, por pedidos nuestros. Está en el README. Nosotros decidimos el problema, el cliente, qué entra y qué no, y dónde va la IA. Cualquiera de los tres puede explicar cómo funciona.

### Bloque 7. Cierre (4:50 a 5:00), Persona 1

> GranoScan no reemplaza el calado ni el medidor de humedad. Reemplaza el «me pareció». Lo siguiente es un piloto en un acopio durante una cosecha. Gracias.

---

## 2. Demo en vivo, paso a paso

### Preparación (antes de subir; el código se congela 30 minutos antes)

| Qué | Cómo |
|---|---|
| Equipo del recibidor | `[DECIDIR EN EL ENSAYO: teléfono o computadora con Chrome]`. La voz y la cámara en vivo no las probó en un teléfono real quien escribió el código. Si en el ensayo el teléfono falla una sola vez, la demo se hace en la computadora con Chrome |
| Sesión | Iniciada con una cuenta vinculada al acopio. Sin sesión no hay QR, ni tablero, ni evaluación |
| Pestaña 1 (equipo del recibidor) | `https://granoscan.vercel.app/#/app` |
| Pestaña 2 (pantalla grande) | `/#/evaluacion` con la parte B **ya evaluada** («Evaluar las 3 fotos») y, si la IA responde, la parte A también («Evaluar las 10 frases»). No se espera frente al jurado |
| Pestaña 3 (pantalla grande) | `/#/panel` |
| Pestaña 4 (respaldo) | Una boleta ya guardada, con su QR a la vista |
| Muestra | `[DECIDIR EN EL ENSAYO: soya en bandeja azul fotografiada en vivo, o foto de la galería]`. La red se midió con montajes, no con fotos de teléfono: si la foto en vivo no salió bien en el ensayo, se usa la galería |
| Foto de respaldo en la galería | Una bandeja de evaluación guardada en el equipo: `public/evaluacion/real-1.jpg` del repositorio |
| Micrófono | Permiso ya concedido. Hacer una prueba de «Hablar» en la sala, con el ruido real |
| Internet | Datos móviles propios como respaldo del wifi de la sala |
| Volumen | Alto: el asistente habla y el jurado tiene que oírlo |

**Regla durante la voz:** mientras el micrófono escucha, habla una sola persona. Mientras el asistente habla, nadie más habla: el asistente no escucha mientras habla y descarta su propio eco, pero no descarta la voz del compañero.

### Orden: lo que más puntúa primero

**Parte 1. Flujo completo (2 minutos). Criterio A.**

| Paso | Qué se toca | Qué se dice | Qué debe verse |
|---|---|---|---|
| 1 | En el inicio, botón «Hablar» | «Quiero escanear los granos del productor Juan Pérez, con la placa 2847 KTR, el precio es 310 y la humedad es 13,5» | La frase aparece escrita. El asistente repite lo anotado («Anotado: productor…, placa…») y los campos quedan llenos: Juan Pérez, 2847-KTR, 310, 13,5. Son campos editables |
| 2 | Nada, o «Continuar» si hace falta | «Foto» cuando la bandeja llena la pantalla | La pantalla «Foto de la muestra» con la cámara. Con la galería: tocar «Elegir de la galería» |
| 3 | Nada | Persona 2 relata mientras se analiza | «Analizando la foto…» y luego el resultado: la foto con un aro por grano, punteado en los dudosos; las barras por clase; «N granos contados en 1 foto(s) · D dudosos»; el descuento |
| 4 | Un grano de la foto | «Si la red se equivoca, lo corrijo aquí. Queda registrado quién lo corrigió» | El selector de clase de ese grano. Cambiarlo y ver que el porcentaje se mueve |
| 5 | Nada, o el botón «Confirmar» | «Confirmar» | «Guardando la recepción…» y la boleta: número, datos, descuento, monto a pagar y el QR |
| 6 | Mostrar el QR al jurado | «¿Lo puede escanear?» | En el teléfono del jurado: «Boleta verificada», la foto, el conteo, el descuento y la hora, sin cuenta |

Los nombres y la placa de la frase son de ejemplo: la misma frase es el primer caso de prueba de `/#/evaluacion`.

**Parte 2. Con IA y sin IA (50 segundos). Criterio B.** Pantalla grande, pestaña 2, ya evaluada.

| Paso | Qué se muestra | Qué se dice |
|---|---|---|
| 7 | Título «Con IA y sin IA» y la tabla B: por cada bandeja, granos, «Bien, solo reglas», «Bien, red en el teléfono», «Dudosos», «Bien, red + nube» | «Mismas fotos, tres métodos. Miren la columna de reglas contra la de la red» |
| 8 | El texto bajo la tabla: granos reales del conjunto Soybean Seeds, bandeja de montaje | «La app misma aclara que la bandeja es un montaje» |
| 9 | La tabla A: 10 frases, «Sin IA» contra «Con IA», de 5 datos cada una | «Para la frase del camión, las reglas alcanzan. Por eso ahí no gastamos en IA» |
| 10 | El formulario «Agregar una muestra real» | «Aquí se carga una foto propia con el conteo a mano. Así se va a medir en un acopio» |

Ojo: la pantalla trae 3 bandejas de 96 granos; el 89 % es de la prueba de 11 bandejas y 1.056 granos (`node pruebas/montaje.test.ts`). El porcentaje en pantalla puede no ser igual. Di cuál es cuál. `[COMPLETAR en el ensayo: anotar aquí los números que muestra la pantalla con el modelo final, para no leerlos por primera vez frente al jurado.]`

**Parte 3. Tablero (20 segundos). Criterios A y C.** Pestaña 3.

| Paso | Qué se muestra | Qué se dice |
|---|---|---|
| 11 | La recepción recién confirmada en la lista «Recepciones» | «La que acabamos de hacer» |
| 12 | «Por recibidor» y la comparación por productor; «Recepciones para revisar» | «Si un recibidor se aleja del promedio, puede estar usando otro criterio. Esto es lo que la empresa no tiene hoy» |
| 13 | Si sobra tiempo: preguntarle al asistente «¿Qué recibidor descuenta más?» | «Esta pregunta sí va a la IA: es libre. Contesta con las cifras que están en pantalla» |

El paso 13 es el único de la demo que depende de la IA en la nube. Es el primero que se quita.

---

## 3. Plan B

| Qué falla | Qué se hace | Qué se dice |
|---|---|---|
| **No hay internet** | Pasar a los datos móviles. Si tampoco: la app ya abierta sigue analizando la foto, pero no guarda. Tomar la foto, mostrar el resultado, y para la boleta y el QR abrir la pestaña 4 | «Sin señal el análisis funciona igual, porque corre en el teléfono. Guardar necesita conexión: esta boleta es de hace un rato» |
| **El micrófono no escucha** (ruido, permiso, o sin red) | No insistir más de una vez. Escribir la misma frase en el campo «O escríbelo aquí» del asistente, o llenar los campos a mano | «Con ruido se escribe o se toca. La frase escrita se entiende con las mismas reglas» |
| **La cámara no abre** | «Elegir de la galería» y cargar la foto de respaldo | «Es una bandeja de prueba armada con granos reales de un conjunto público» |
| **El clasificador marca mal** | No esconderlo. Tocar un grano mal clasificado y corregirlo. Si salió el aviso de proporción muy alta de defectos, leerlo en voz alta | «Esto es lo que esperamos con otra luz. Por eso marca los dudosos, avisa si más del 60 % sale con defecto, y la persona corrige y confirma» |
| **No encuentra granos** | Acercar hasta que la bandeja llene la imagen y repetir; si falla otra vez, galería | «La app avisa cuando la foto no sirve, en vez de inventar un resultado» |
| **La IA en la nube no responde** | Saltar el paso 13. Si falla «Revisar los dudosos con IA», la app muestra «La IA no está disponible ahora. El resultado queda como estaba» | «La IA es opcional. Si no responde, la app sigue con reglas y no la vuelve a llamar durante un minuto» |
| **La evaluación no cargó** | Mostrar la tabla del `README.md` (sección «El clasificador de granos, medido») | Los mismos números, leídos del repositorio |
| **No guarda la recepción** | Leer el mensaje de la app, reintentar una vez, y si no, la pestaña 4 | «Guardar necesita conexión. El resultado no se pierde de la pantalla» |
| **Se cae todo** | Los videos conceptuales ya renderizados y el repositorio | «Les mostramos el flujo grabado y respondemos sobre el código» |

---

## 4. Rúbrica: qué decimos y dónde está la evidencia

| Criterio | Qué decimos o mostramos | Dónde está la evidencia |
|---|---|---|
| **A. Demo de flujo completo con datos reales (15)** | Voz, foto, resultado, corrección, confirmar, boleta con QR que escanea un jurado, tablero | App publicada: `https://granoscan.vercel.app/#/app`. Los granos de las bandejas de prueba son reales (Soybean Seeds, CC BY 4.0) |
| **A. Arquitectura y repositorio (10)** | Una app web instalable; visión en el teléfono; Supabase con seguridad por fila; una sola función como punto de contacto con la IA | `README.md` (arquitectura y carpetas), `supabase/esquema.sql`, historial de commits con ramas y PR, pruebas en `pruebas/` |
| **B. Comparación con alternativa sin IA (8)** | Mismos casos: reglas 4,6 % contra red 89 %. Y el caso contrario: la frase del camión, donde las reglas alcanzan | `/#/evaluacion`; tabla «Qué usa IA y qué no, y por qué» del `README.md`; `node pruebas/montaje.test.ts` |
| **B. Implementación técnica de IA (12)** | Tres usos: red convolucional propia en el teléfono; modelo de lenguaje con lista cerrada de acciones; modelo de visión en la nube que revisa solo los recortes dudosos | `src/vision/clasificador.ts`, `src/vision/rasgos.ts`, `pruebas/entrenar_cnn.py`, `pruebas/entrenar_destilado.py`, `supabase/functions/asistente/index.ts`, `src/vision/mosaico.ts`, `src/asistente.tsx` |
| **B. Evaluación con casos o métricas (5)** | 1.056 granos no vistos, 20 % apartado antes de entrenar; 10 frases de prueba; 17 casos de voz; la app calcula lo mismo que el entrenamiento hasta el octavo decimal | `public/modelo-granos.json` (trae la evaluación adentro), `pruebas/montaje.test.ts`, `pruebas/voz.test.ts`, `pruebas/modelo.test.ts` |
| **C. Comprensión del problema y sector (10)** | La recepción de soya en acopios de Santa Cruz: control a ojo, sin registro. Cliente: la empresa que recibe | `docs/problematica.md`, `PRD.md` secciones 2 y 4 |
| **C. Impacto con supuestos explícitos (10)** | Siete supuestos numerados, cada uno con cómo comprobarlo. Decimos cuál es el más débil (S4) | `docs/costos-e-impacto.md`, sección 1 |
| **D. Pitch y demo fluida (5)** | Este guion, ensayado con cronómetro, con plan B | Este documento |
| **D. Defensa técnica (5)** | Cualquiera de los tres responde | `docs/defensa-tecnica.md` y la sección 5 de este documento |
| **E. Uso responsable (10)** | Conjunto público citado y con licencia; seguridad por fila; fotos privadas; qué sale hacia la IA y qué no; lista cerrada de acciones; dudosos marcados; la persona confirma y corrige; huella SHA-256 | `docs/uso-responsable.md` |
| **F. Escalabilidad y costos, tokens (5)** | Análisis a costo cero en el teléfono. IA opcional: reglas primero. Tamaño estimado por llamada, dicho como estimación | `docs/costos-e-impacto.md`, secciones 2 y 3 |
| **F. Adopción y mantenimiento (5)** | Paga la empresa; reentrenar con las correcciones guardadas; la empresa edita sola su tabla; piloto gratuito en una cosecha | `docs/costos-e-impacto.md`, sección 4 |
| **Bonus: edge AI y sin conexión** | La red corre en el teléfono; el análisis no necesita internet | `src/vision/`, `public/modelo-granos.json` (168 KB) |
| **Bonus: inglés** | La pantalla está en inglés (y en portugués y alemán). Cambiar el idioma en vivo toma cinco segundos | `src/i18n.tsx`, `docs/traducciones.md` |
| **Bonus: técnica avanzada con mejora medida** | Ajuste fino de MobileNetV3 preentrenada: 89,8 % contra 86,2 % de la red pequeña en la misma medición (una pasada, sin umbral). Con el umbral para «sano», 92,2 % contra 89,0 %. La destilación a la red del teléfono no mejoró (85,5 % contra 86,2 %) y se descartó | `pruebas/entrenar_destilado.py`; tabla «Técnicas probadas» del `README.md` |
| **Regla: declaración de IA generativa** | Claude Code escribió la mayor parte del código por pedidos del equipo; qué decidió el equipo | `README.md`, «Declaración de uso de IA para programar». Tiene un «COMPLETAR por el equipo» pendiente |

En caso de empate gana B y después A: por eso la evaluación va antes que el tablero.

---

## 5. Preguntas probables y respuestas

La ronda dura unos 3 minutos y puede caerle a cualquiera. Respuestas de dos o tres frases; el detalle está en `docs/defensa-tecnica.md`.

### Jurado técnico

**1. ¿Esto lo programó una IA?**
La mayor parte del código, sí: lo escribió Claude Code por pedidos nuestros, y está declarado en el README. Nosotros decidimos el problema, el cliente, qué funciones entran, dónde va la IA y dónde no, y probamos cada paso. Pregúntennos por cualquier parte y se la explicamos.

**2. ¿Cómo cuentan los granos?**
Sin IA. Se busca el color de la bandeja, lo que no es bandeja es grano, se limpia el ruido y se agrupan los píxeles vecinos. Los granos pegados se separan con la distancia al borde: cada máximo es un centro. Está en `src/vision/analizar.ts`.

**3. ¿Cómo es la red que clasifica?**
Cada grano se recorta a 32 por 32 píxeles y su color se divide por el del grano mediano de la foto, para depender menos de la luz. Pasa por tres capas de convolución de 16, 32 y 64 filtros, se le suman 16 rasgos calculados a mano y dos capas densas dan sano, quebrado, dañado o verde. Pesa 168 KB y corre en el teléfono.

**4. ¿Con qué la entrenaron y cómo saben que no se aprendió la prueba?**
Con Soybean Seeds, un conjunto público de 5.510 fotos de granos reales con licencia CC BY 4.0. El 20 % de los granos se apartó antes de entrenar y solo se usó para medir. Un detalle que decimos: el umbral que decide «sano» se eligió mirando esos mismos granos de prueba, así que el 89 % es algo optimista.

**5. ¿Por qué no mandar la foto entera a un modelo de visión grande?**
Los modelos generales cuentan mal cien objetos pequeños, no devuelven la posición de cada grano y pueden dar resultados distintos para la misma foto. Además necesitan internet y cuestan por foto. Nuestra red da siempre lo mismo para la misma foto, sin señal y sin costo.

**6. ¿Por qué no solo reglas de color?**
Empezamos así y lo medimos: 4,6 % con granos reales. Los defectos reales son manchas, grietas y piel pelada, que no cambian el color promedio; y el grano real es pálido, así que las reglas lo tomaban por impureza.

**7. ¿Qué pasa si la red se equivoca?**
Hay cuatro barreras. Marca como dudosos los granos en que no está segura; avisa si más del 60 % sale con defecto, porque puede ser la luz; el recibidor corrige cualquier grano y confirma antes de guardar; y el jefe de acopio ve las recepciones atípicas o con muchas correcciones. Las correcciones quedan guardadas y sirven para reentrenar.

**8. ¿Cómo evitan que el modelo de lenguaje invente?**
Solo puede elegir acciones de una lista que declara cada pantalla, y la función descarta cualquier otra. No decide el descuento. Lo que anota se repite en voz alta y queda en campos editables.

**9. ¿Qué hicieron de ajuste fino y qué mejoró?**
Ajustamos una MobileNetV3 preentrenada: 89,8 % contra 86,2 % de la red pequeña, en la misma prueba y la misma forma de medir. Como es más pesada y pediría otro motor en la app, probamos destilarla a la red del teléfono: dio 85,5 % contra 86,2 %, no mejoró, y nos quedamos con la red propia. El ajuste fino queda como el siguiente paso: llevar esa red a la app. La otra mejora medida fue entrenar con granos pasados por el análisis de la app: de 70 % a 89 %.

**10. ¿Cuánto cuesta en tokens?**
El análisis de la foto, cero. La IA se llama solo para frases libres, unos 1.000 a 1.500 tokens de entrada estimados, o para revisar dudosos, una imagen de mosaico más unos 300 tokens. Son estimaciones, no mediciones; el peor caso razonable son 4 llamadas por camión. `[COMPLETAR si lo miran antes: gasto real del panel de OpenAI dividido por las llamadas de hoy.]`

**11. ¿Cómo separan los datos de cada empresa y dónde está la clave de la API?**
Seguridad por fila en Postgres: cada política compara el acopio de la fila con el de la cuenta. La clave de OpenAI es un secreto de la función de Supabase; no está en la app ni en el repositorio.

**12. ¿Qué funciona sin internet?**
El análisis de la foto: separar, contar y clasificar. Guardar la recepción y la IA en la nube necesitan conexión; falta la cola de envío diferido, y lo tenemos anotado como límite.

### Experto del sector

**13. ¿Probaron con soya real de aquí?**
No todavía, y lo decimos. Los granos de la prueba son reales, pero de un conjunto público fotografiado en laboratorio y montado en bandejas. La pantalla de evaluación ya permite cargar fotos propias con el conteo a mano: esa es la primera tarea del piloto.

**14. ¿Por qué confiaría un productor en una herramienta del comprador?**
Porque ve lo mismo que la empresa: el QR le muestra la foto, el conteo y el descuento, sin cuenta. La foto guarda una huella que delata si se cambió, cada recepción guarda con qué versión de la tabla se calculó, y anular no borra. Hoy no ve nada.

**15. ¿Esto reemplaza al recibidor o al laboratorio?**
A ninguno. Reemplaza la inspección visual a ojo, no el calado ni el medidor de humedad, y no es un instrumento certificado: es una herramienta de respaldo y de criterio parejo. El recibidor confirma y corrige.

**16. ¿De dónde sale la tabla de descuentos?**
De cada empresa: la edita ella desde el panel y cada cambio queda como versión nueva. La que traemos cargada es de ejemplo, no la de un acopio real.

**17. Los descuentos son por peso. ¿Ustedes qué miden?**
Área. Los porcentajes se ponderan por el área de cada grano, que es una aproximación al peso. Hay que compararla contra el pesaje a mano, y es parte de lo que mediría el piloto.

**18. ¿Y la impureza?**
La red no la aprendió, porque el conjunto de entrenamiento no trae impurezas. Hoy se reconoce por la forma: lo muy alargado. Es uno de los límites declarados.

**19. ¿Quién paga y cuánto?**
Paga la empresa que recibe el grano. La hipótesis es una suscripción mensual por punto de recepción; el monto no está validado con ningún cliente. La entrada es un piloto gratuito durante una cosecha, a cambio de muestras reales y una carta de referencia.

**20. ¿El recibidor no va a sentir que lo vigilan?**
Es un riesgo real y lo tenemos anotado. La app también es su respaldo cuando le discuten un descuento: él confirma, él corrige, y queda la foto.

---

## 6. Qué NO decir

| No digas | Por qué | Di en cambio |
|---|---|---|
| «Tiene 89 % de exactitud en soya» a secas | Es en bandejas de montaje con fotos de laboratorio, y el umbral se eligió con los mismos granos de prueba | «89 % en 1.056 granos reales no vistos, en bandejas de montaje. Falta medirlo en un acopio» |
| «Funciona en cualquier teléfono» o «lo probamos en campo» | La voz y la cámara en vivo no se probaron en un teléfono real por quien escribió el código; no hay prueba en acopio | «Corre en el navegador. La prueba en acopio es lo siguiente» |
| «Funciona todo sin internet» | Guardar y la IA necesitan conexión. El dictado del navegador también: el código (`src/voz.ts`) dice que escuchar necesita internet, aunque las órdenes cortas se entiendan con reglas | «El análisis de la foto funciona sin conexión» |
| «Ahorra 312.000 dólares por cosecha» | Esa cifra es el tamaño de lo que hoy se decide a ojo en un acopio, con siete supuestos. No es un ahorro | «Con estos supuestos, eso es lo que hoy depende de quién miró la muestra» |
| «Los recibidores difieren en un punto» como dato | Es el supuesto S4, el menos comprobado | «Suponemos un punto; se comprueba con 20 muestras y dos recibidores» |
| Un costo por camión o por llamada a la IA | No se verificó el precio del modelo | «No lo afirmamos con un número; se lee del panel de uso» |
| «Supabase cuesta 25 dólares» o precios de Vercel como hechos | Están marcados como no verificados | «El plan gratuito alcanza para dos a tres meses de fotos de un acopio; los planes pagos hay que confirmarlos» |
| «Hablamos con acopios» o «un jefe de acopio nos dijo» | No hay ninguna entrevista ni cita en los documentos. `docs/problematica.md` lo tiene como pendiente | «Es lo primero que hay que validar» |
| «No existe nada igual en Bolivia» | Solo es «no hallado en la búsqueda» | «No encontramos una herramienta equivalente en uso» |
| Cifras de exportación, producción, flete o PIB sin revisar | Salen de resúmenes de búsqueda; `docs/problematica.md` pide abrir cada fuente | Úsalas solo si alguien abrió la fuente hoy. `[VERIFICAR FUENTE]` |
| «La tabla de descuentos es la del sector» | Son valores de ejemplo | «Cada empresa carga la suya» |
| «Clasifica las cinco clases con la red» | La red da cuatro; la impureza es una regla de forma | «Cuatro clases con la red, la impureza por forma» |
| «Mide la calidad» o «certifica» | No mide humedad, ve una sola cara, pondera por área y no es un instrumento certificado | «Reemplaza la inspección visual y deja respaldo» |
| «Soporta quechua, aymara y guaraní» | Son borradores sin revisar por un hablante; la voz habla solo español | «Español, inglés, portugués y alemán; los otros tres están en borrador» |
| Mezclar 89 %, 89,8 % y 86,2 % como si fueran la misma medida | El 89 % es el análisis completo de la app; 89,8 % y 86,2 % son una pasada sin umbral | Di siempre con qué se compara cada número |
| Un número de la red destilada que no esté escrito | Todavía no existe | Solo el que deje quien integra |
| «Revolucionar el agro», «IA de última generación» | El jurado técnico lo descuenta | Lo que hace, con el número y su límite |
| «Lo hicimos nosotros» sobre el código, o pedir disculpas por usar IA | Está declarado; negarlo o disculparse resta | «Lo escribió Claude Code por pedidos nuestros; esto decidimos nosotros» |

---

## 7. Cómo recortar a 3 minutos

Se conserva el orden. Se quita lo que menos puntúa y se acorta lo demás.

| Bloque | En 5 minutos | En 3 minutos | Qué se quita |
|---|---|---|---|
| 1. Problema | 0:40 | 0:00 a 0:25 | Solo: la frase de la problemática oficial, «el descuento sale de una mirada y no queda registro», y quién es el cliente |
| 2. Flujo completo | 2:00 | 0:25 a 1:45 | No se corrige ningún grano. La frase de voz se dice igual. El jurado escanea el QR mientras sigue el pitch, sin esperarlo |
| 3. Con IA y sin IA | 0:50 | 1:45 a 2:25 | Tres frases: reglas 4,6 %; red 89 % en 1.056 granos no vistos; el límite del montaje. La frase del camión y el ajuste fino pasan a la ronda de preguntas |
| 4. Tablero | 0:20 | Se quita | Una sola frase dentro del bloque 2: «y la empresa la ve al instante en su tablero» |
| 5. Impacto y costos | 0:35 | 2:25 a 2:45 | Solo: «con nuestros supuestos, un punto de descuento son unos 87 dólares por camión; el análisis cuesta cero» |
| 6. Uso responsable y declaración | 0:25 | 2:45 a 2:55 | Una frase cada uno: «la foto no sale del teléfono y la persona confirma» y «el código lo escribió Claude Code por pedidos nuestros, está en el README» |
| 7. Cierre | 0:10 | 2:55 a 3:00 | «Reemplaza el "me pareció". Gracias» |

Si cortan a mitad de un pitch de 5 minutos, el orden ya protege lo importante: flujo completo primero, comparación después.

---

## Lugares marcados para completar

| Dónde | Marca | Quién |
|---|---|---|
| Tabla «Quién habla» | Nombres de la Persona 2 y la Persona 3 | Equipo |
| Bloque 1 | Frase que conecta con la problemática oficial de la sede | Equipo, al conocer las 2 problemáticas |
| Sección 2, preparación | `[DECIDIR EN EL ENSAYO]`: teléfono o computadora | Equipo |
| Sección 2, preparación | `[DECIDIR EN EL ENSAYO]`: foto en vivo o de la galería | Equipo |
| Sección 2, parte 2 | Números que muestra `/#/evaluacion` con el modelo final | Quien integra |
| Sección 5, pregunta 10 | Gasto real de OpenAI por llamada (opcional) | Equipo |
| Sección 6 | `[VERIFICAR FUENTE]` de las cifras de contexto, si se van a usar | Equipo |
| `README.md` (no es de este archivo) | «COMPLETAR por el equipo»: otras herramientas de IA y quién hizo cada parte. La regla del evento exige declararlo | Equipo |
