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
| `src/vision/` | `analizar.ts` (análisis de la foto), `dibujar.ts` (aros sobre la foto), `mosaico.ts` (recortes para la IA) |
| `src/` | Pantallas: `Inicio`, `Recibidor`, `Historial`, `Panel`, `Descuentos`, `BoletaPublica`, `Evaluacion` |
| `src/asistente.tsx`, `src/voz.ts` | Asistente de voz |
| `src/i18n.tsx` | Textos por idioma |
| `src/components/` | Landing y marca |
| `supabase/` | `esquema.sql` (tablas, seguridad, funciones SQL) y `functions/` (funciones en el borde) |
| `pruebas/` | Pruebas del análisis y del dictado, y el generador de bandejas de prueba |
| `docs/` | Problemática, plan, uso responsable, costos e impacto, defensa técnica, traducciones |

## Qué usa IA y qué no, y por qué

| Módulo | ¿IA? | Por qué |
|---|---|---|
| Separar y contar los granos | No | Con la bandeja de color, separar el fondo es un cálculo exacto. Tiene que dar siempre el mismo conteo y funcionar sin señal |
| Clasificar cada grano | No (reglas de color y forma) | Mismo resultado para la misma foto, sin costo, sin internet y explicable: se puede decir por qué un grano quedó como dañado |
| Revisar los granos dudosos | Sí, a pedido | Donde las reglas dudan, un modelo de visión mira solo esos recortes. La persona decide si pedirlo y puede corregir |
| Órdenes cortas de voz («foto», «confirmar») | No | Palabras clave: al instante y sin internet |
| Frase con los datos del camión | No (reglas) | Se entiende en el teléfono; ver la comparación en `/#/evaluacion` |
| Frases libres y preguntas («¿qué productor viene peor?») | Sí | No se pueden prever con reglas. El modelo elige entre acciones permitidas y contesta con las cifras en pantalla |
| Descuento, rechazo, monto | No | Es aritmética con la tabla del acopio: tiene que ser auditable |

La comparación con los mismos casos de prueba está en la app, en **`/#/evaluacion`**: entender una frase (reglas contra IA) y clasificar granos (reglas contra reglas + IA).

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
npm run probar-vision                    # conteo y clasificación contra la respuesta conocida
node pruebas/voz.test.ts                 # 17 casos: dictado, frase completa y filtro de eco
npm run build                            # tipos y compilación
```

## Declaración de uso de IA para programar

**Herramienta:** Claude Code (Anthropic), usado como asistente de programación durante el evento.

**Qué generó la IA:** la mayor parte del código de la app (`src/` salvo la landing), el esquema SQL, las funciones de Supabase, las pruebas y estos documentos. El código se escribió por pedidos del equipo, se compiló y se probó en cada paso.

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

- El análisis se probó con bandejas dibujadas, no todavía con suficiente soya real: los umbrales de `AJUSTES` en `src/vision/analizar.ts` hay que ajustarlos con muestras reales.
- Los porcentajes se ponderan por área, no por peso.
- La foto ve una sola cara del grano y no mide humedad.
- Guardar una recepción necesita conexión; el análisis no.
- Quechua, aymara y guaraní son borradores; la voz del asistente habla solo en español.
- Los descuentos de `supabase/datos_demo.sql` son valores de ejemplo, no los de un acopio real.
