# GranoScan

Proyecto para el National Tech Hackathon Bolivia 2026 (Agroindustria y Logística). Departamental: 28-nov-2026. Final nacional: 4 al 6-dic-2026. Equipo de 3 personas en Santa Cruz.

Responder siempre en español.

## Qué es

App web instalable (PWA) con la que el recibidor de un acopio fotografía una muestra de soya en una bandeja y obtiene el porcentaje de grano sano, quebrado, dañado, verde e impureza, el descuento y una boleta con QR. El acopio ve las recepciones en un panel.

El cliente y el usuario es la empresa que recibe el grano (acopio, industria aceitera o cooperativa), no el productor. El producto se justifica por lo que le resuelve a esa empresa: un mismo criterio entre recibidores, auditoría con foto, respuesta a reclamos y datos por proveedor. La boleta con QR para el productor es un beneficio secundario.

## Dónde está cada cosa

- `PRD.md`: requisitos, arquitectura, plan por días, riesgos y preguntas abiertas. Leerlo antes de construir.
- `docs/plan.md`: plan de trabajo hasta la final, reparto entre las 3 personas y decisión sobre cómo clasificar. Manda sobre el calendario del PRD.
- `supabase/`: esquema SQL, datos de demostración y la función `foto-boleta`. Ya están aplicados en el proyecto de Supabase `granoscan` (ref `tlpbvxzaxfzfqwyeutes`).
- `docs/problematica.md`: respuestas del formulario de la problemática.
- `videos/`: proyecto Remotion con los videos conceptuales (`GranoScan` y `CuboCarga`). Renderizar con `npx remotion render <Composición> --browser-executable=/usr/bin/chromium-browser --concurrency=3`. La narración se genera con `narr.py` (edge-tts).
- `docs/paletas.html`: opciones de paleta de colores, publicadas en https://claude.ai/artifact/GSsrt2gK7xntQsMhHZtXAx
- Informe de las 18 ideas, con fuentes: https://claude.ai/artifact/CM135xpGLXsB3xpyrzAfPJ
- Videos ya renderizados: `~/Descargas/GranoScan.mp4` y `~/Descargas/CuboCarga.mp4`.

## Reglas del proyecto

- El conteo y la separación de granos van siempre en el teléfono con OpenCV.js. La clasificación va por reglas de color y forma (plan A); una API de visión solo como plan B, detrás de una función de Supabase y nunca con la clave en la app. Ver `docs/plan.md`.
- App móvil o web propia. No un bot de WhatsApp.
- No inventar cifras ni empresas. Lo que no esté comprobado se marca como supuesto o «NO VERIFICADO».
- La app reemplaza la inspección visual, no el calado ni la medición de humedad.
- Un solo trabajo pesado a la vez en esta máquina (renders, entrenamientos, builds).
- No subir nada a ningún servicio sin que se pida en ese momento.

## Origen

La investigación y la elección de la idea se hicieron el 15-nov-2026 en una sesión de Claude Code abierta en otro proyecto. Su transcripción se copió a este proyecto para poder retomarla con `claude --resume`.
