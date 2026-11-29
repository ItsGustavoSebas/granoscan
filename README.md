# GranoScan

Calidad de la soya medida con una foto, para la empresa que recibe el grano: acopios, industrias aceiteras y cooperativas de Santa Cruz.

El recibidor extiende la muestra en una bandeja, toma una foto y la app cuenta el grano sano, quebrado, dañado, verde y la impureza. Con eso calcula el descuento según la tabla del acopio y emite una boleta con QR. La empresa ve todas las recepciones en un tablero.

- **App publicada:** https://granoscan.vercel.app (la app está en `/#/app`)
- **Evento:** Hackathon Regional 2026, sede Santa Cruz, sector agroindustria y logística.

## Qué hace

| Para quién | Qué |
|---|---|
| Recibidor | Datos del camión, hasta 3 fotos por muestra, resultado con los defectos marcados, corrección a mano de un grano, descuento, rechazo automático, boleta con QR y PDF |
| Recibidor | Asistente de voz que acompaña todo el proceso: «quiero escanear los granos del productor…, con la placa…, el precio es… y la humedad es…» |
| Empresa | Tablero del día, comparación entre recibidores y entre productores, alertas de recepciones atípicas, anulación con motivo, tabla de descuentos por versiones, exportación a CSV |
| Productor | Página pública del QR con la foto, el conteo y el descuento, sin cuenta |

Idiomas de la pantalla: español, inglés, portugués y alemán; quechua, aymara y guaraní como borradores sin revisar por un hablante (`docs/traducciones.md`).

## Arquitectura

```
Teléfono del recibidor (app web instalable)
├── Cámara en vivo
├── src/vision/ ......... separa, cuenta y clasifica los granos EN EL TELÉFONO, sin internet
├── src/voz.ts .......... habla y escucha con las funciones del navegador
├── src/asistente.tsx ... decide qué hacer con lo que se dijo: reglas primero, IA después
└── Supabase
    ├── Postgres ........ recepciones, fotos, resultados, correcciones, tablas de descuento
    ├── Seguridad por fila: cada cuenta ve solo su acopio
    ├── Storage ......... fotos, en un bucket privado
    ├── Función foto-boleta ... enlaces temporales de fotos para la página del QR
    └── Función asistente ..... único punto de contacto con la IA (OpenAI)
```

| Carpeta | Contenido |
|---|---|
| `src/vision/` | `analizar.ts` (separar y contar), `rasgos.ts` y `clasificador.ts` (la red que clasifica cada grano), `dibujar.ts` (aros sobre la foto), `mosaico.ts` (recortes para la revisión en la nube) |
| `src/` | Pantallas: `Inicio`, `Recibidor`, `Historial`, `Panel`, `Descuentos`, `BoletaPublica`, `Evaluacion` |
| `src/asistente.tsx`, `src/voz.ts` | Asistente de voz |
| `src/i18n.tsx` | Textos por idioma |
| `src/components/` | Landing y marca |
| `supabase/` | `esquema.sql` (tablas, seguridad, funciones SQL) y `functions/` (funciones en el borde) |
| `pruebas/` | Pruebas del análisis, del dictado y del clasificador; entrenamiento de la red (`entrenar_cnn.py`) y armado de bandejas con granos reales (`montaje.py`) |
| `public/modelo-granos.json` | La red entrenada, con sus resultados de evaluación adentro |
| `docs/` | Problemática, plan, uso responsable, costos e impacto, defensa técnica, traducciones |

## Qué usa IA y qué no, y por qué

| Módulo | ¿IA? | Por qué |
|---|---|---|
| Separar y contar los granos | No | Con la bandeja de color, separar el fondo es un cálculo exacto. Tiene que dar siempre el mismo conteo y funcionar sin señal |
| Clasificar cada grano | **Sí: una red neuronal propia, en el teléfono** | Los defectos reales son manchas, grietas y piel pelada: no cambian el color promedio del grano, y las reglas no los ven. La red se entrenó con granos reales y corre sin internet, sin costo y da siempre el mismo resultado para la misma foto |
| Reconocer la impureza | No (regla de forma) | El conjunto de entrenamiento no trae impurezas; se reconoce lo muy alargado |
| Revisar los granos dudosos | Sí, a pedido (modelo de visión en la nube) | Donde la red duda, otro modelo mira solo esos recortes. La persona decide si pedirlo y puede corregir |
| Órdenes cortas de voz («foto», «confirmar») | No | Palabras clave: se resuelven en el teléfono, al instante. (Convertir la voz en texto lo hace el navegador y necesita internet; escribiendo la orden funciona sin conexión) |
| Frase con los datos del camión | No (reglas) | Se entiende en el teléfono; ver la comparación en `/#/evaluacion` |
| Frases libres y preguntas («¿qué productor viene peor?») | Sí | No se pueden prever con reglas. El modelo elige entre acciones permitidas y contesta con las cifras en pantalla |
| Descuento, rechazo, monto | No | Es aritmética con la tabla del acopio: tiene que ser auditable |

La comparación con los mismos casos de prueba está en la app, en **`/#/evaluacion`**: entender una frase (reglas contra IA) y clasificar granos (reglas, red en el teléfono, y red más revisión en la nube).

### El clasificador de granos, medido

Es una red convolucional pequeña (3 capas, 168 KB) entrenada por el equipo durante el evento con el conjunto público **Soybean Seeds** (Lin et al., Mendeley Data, DOI [10.17632/v6vzvfszj6.6](https://data.mendeley.com/datasets/v6vzvfszj6/6), licencia CC BY 4.0): 5.510 fotos de granos reales en cinco clases.

Para que aprenda lo que la app realmente ve, no se entrenó con las fotos originales sino con esos granos pegados sobre bandejas y pasados por el mismo análisis de la app (`pruebas/montaje.py`, `pruebas/volcar_bandejas.ts`). El 20 % de los granos se apartó antes de entrenar y solo se usó para medir.

Resultado en 11 bandejas armadas con **1.056 granos reales que la red nunca vio**, con el análisis completo de la app (`node pruebas/montaje.test.ts`):

| Método | Clase correcta | Sano contra defecto |
|---|---|---|
| Primeras reglas: color promedio del grano (sin IA) | 49 de 1.056 (4,6 %) | 32 % |
| Reglas actuales: miran el grano por dentro (sin IA) | 403 de 1.056 (38,2 %) | 54,9 % |
| Red entrenada, en el teléfono | **939 de 1.056 (88,9 %)** | **94,8 %** |

Las reglas fallan porque toman el grano real, que es pálido, por impureza: funcionaban con los óvalos de colores limpios con que se probaron primero, no con soya.

### Cuándo decide la red y cuándo las reglas

En cada foto se calcula lo que diría la red y lo que dirían las reglas. Si la red marca con defecto a más de la mitad de la muestra, su resultado no es creíble para esa foto: la app usa las reglas y lo avisa en pantalla. Pasó con dos imágenes de aspecto real (grano amarillo, luz de día) con las que probamos: la red, entrenada con fotos de laboratorio, llamaba defecto a casi todo. Con las reglas, esas fotos quedan con un resultado razonable, pero sin medición: no tenemos la clase real de sus granos.

### Técnicas probadas, con su resultado

| Técnica | Resultado en los 1.056 granos de prueba | Decisión |
|---|---|---|
| Entrenar con granos pasados por el análisis de la app (adaptación al dominio) | De 70 % a 89 % en el flujo completo | Se quedó |
| Umbral propio para «sano» (en una muestra real casi todo es sano) | De 86,2 % a 89,0 % | Se quedó |
| Ajuste fino de MobileNetV3 preentrenada | 92,2 % contra 89,0 % de la red propia, con el mismo umbral | Mejora medida. No está en la app: pesa más y pide otro motor. Es el siguiente paso |
| Destilación de esa red a la red del teléfono | 85,5 % contra 86,2 % | No mejoró. Descartada |
| Reentrenar con variación de color y contraste | 64 % | Empeoró. Descartada |
| Bajar el color de la foto al nivel del entrenamiento | No arregló las fotos de aspecto real | Descartada |

Los programas están en `pruebas/`: `entrenar_cnn.py`, `entrenar_destilado.py`, `montaje.py`.

**Qué mide y qué no este número.** Los granos son reales, pero las bandejas son montajes y las fotos vienen de un laboratorio, con su luz y su cámara. No es todavía una medición con fotos tomadas con un teléfono en un acopio de Santa Cruz: esa hay que hacerla, y la pantalla de evaluación permite cargar muestras propias con conteo a mano. El umbral que decide «sano» se eligió mirando los mismos granos de prueba, así que el 89 % es algo optimista.

## Cómo correrlo

```bash
cp .env.example .env      # y pegar la clave pública (publishable) de Supabase
npm install
npm run dev
```

Sin la clave funciona «Probar sin cuenta»: analiza la foto, pero no guarda.

La base se crea pegando `supabase/esquema.sql` y `supabase/datos_demo.sql` en el SQL Editor de Supabase. La IA necesita el secreto `OPENAI_API_KEY` en las funciones de Supabase; nunca va en la app ni en el repositorio.

## Pruebas

```bash
python3 pruebas/generar_bandeja.py pruebas/tmp/bandeja.png            # bandeja de prueba con respuesta conocida
python3 pruebas/generar_bandeja.py pruebas/tmp/pegados.png --pegados
npm run probar-vision                    # conteo contra la respuesta conocida (bandejas dibujadas)
node pruebas/voz.test.ts                 # 17 casos: dictado, frase completa y filtro de eco
node pruebas/modelo.test.ts              # la red en la app calcula lo mismo que en el entrenamiento
node pruebas/montaje.test.ts <carpeta>   # análisis completo sobre bandejas de granos reales no vistos
npm run build                            # tipos y compilación
```

## Declaración de uso de IA para programar

**Herramienta:** Claude Code (Anthropic), usado como asistente de programación durante el evento.

**Qué generó la IA:** la mayor parte del código de la app (`src/` salvo la landing), el esquema SQL, las funciones de Supabase, las pruebas, los programas de entrenamiento del clasificador y estos documentos. El código se escribió por pedidos del equipo, se compiló y se probó en cada paso.

**Qué decidió y diseñó el equipo:**

- La elección del problema y del enfoque: el cliente es la empresa que recibe el grano, no el productor.
- Qué funciones entran y en qué orden: historial, PDF, QR, varios idiomas, asistente de voz, precio por tonelada y monto a pagar, tablero de inicio.
- La frase que debe entender el asistente y cómo debe acompañar el proceso.
- Usar la IA de OpenAI y dónde poner la clave.
- El sistema de diseño, la landing y la mascota.
- Las cuentas, la publicación y las pruebas con el teléfono.

> **COMPLETAR por el equipo:** otras herramientas de IA usadas por cada integrante (por ejemplo, para la landing y el diseño) y los nombres de quienes hicieron cada parte.

**IA dentro del producto:** OpenAI, a través de la función `asistente` de Supabase. El modelo se configura con el secreto `OPENAI_MODEL`.

## Límites conocidos

- El clasificador se midió con granos reales de un conjunto público, montados en bandejas, no con fotos de teléfono tomadas en un acopio. Con otra luz u otra cámara puede rendir distinto; la app avisa si marca demasiados defectos.
- La red distingue sano, quebrado, dañado y verde. No aprendió impurezas: se reconocen solo por la forma.
- En un teléfono, clasificar unos 100 granos toma algunos segundos (en una computadora, cerca de uno).
- Los porcentajes se ponderan por área, no por peso.
- La foto ve una sola cara del grano y no mide humedad.
- Guardar una recepción necesita conexión; el análisis no.
- Quechua, aymara y guaraní son borradores; la voz del asistente habla solo en español.
- Los descuentos de `supabase/datos_demo.sql` son valores de ejemplo, no los de un acopio real.
