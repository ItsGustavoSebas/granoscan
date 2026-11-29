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
- `docs/traducciones.md`: hoja para que un hablante revise quechua, aymara y guaraní, que hoy son borradores (`src/i18n.tsx`).
- `src/asistente.tsx` y `src/voz.ts`: asistente de voz global; cada pantalla declara sus acciones con `usePantalla`.
- `docs/problematica.md`: respuestas del formulario de la problemática.
- `videos/`: proyecto Remotion con los videos conceptuales (`GranoScan` y `CuboCarga`). Renderizar con `npx remotion render <Composición> --browser-executable=/usr/bin/chromium-browser --concurrency=3`. La narración se genera con `narr.py` (edge-tts).
- `docs/paletas.html`: opciones de paleta de colores, publicadas en https://claude.ai/artifact/GSsrt2gK7xntQsMhHZtXAx
- Informe de las 18 ideas, con fuentes: https://claude.ai/artifact/CM135xpGLXsB3xpyrzAfPJ
- Videos ya renderizados: `~/Descargas/GranoScan.mp4` y `~/Descargas/CuboCarga.mp4`.

## Reglas del proyecto

- El conteo, la separación y la clasificación de granos van siempre en el teléfono (`src/vision/`). Clasifica una red propia entrenada con granos reales (`public/modelo-granos.json`, entrenamiento en `pruebas/entrenar_cnn.py`; los datos están fuera del repo, en `~/granoscan-datos`). La IA de OpenAI es un apoyo opcional y nunca obligatorio: entiende frases libres para el asistente de voz y revisa los granos dudosos si la persona lo pide. Siempre pasa por la función `asistente` de Supabase; la clave va en sus secretos (`OPENAI_API_KEY`), nunca en la app ni en el repo.
- App móvil o web propia. No un bot de WhatsApp.
- No inventar cifras ni empresas. Lo que no esté comprobado se marca como supuesto o «NO VERIFICADO».
- La app reemplaza la inspección visual, no el calado ni la medición de humedad.
- Un solo trabajo pesado a la vez en esta máquina (renders, entrenamientos, builds).
- No subir nada a ningún servicio sin que se pida en ese momento.
- Los commits y los PR no llevan a Claude como coautor: sin `Co-Authored-By` ni la firma
  «Generated with Claude Code».

## Diseño

**La estructura visual es la de Venduo con la paleta «Cosecha»** —papel apenas
verdoso, tinta verde casi negra, verde botella para lo que se toca, teja para lo que pide
algo, trigo para resaltar, Archivo y Geist— y enfocada en la empresa que recibe el grano:
sin rosa ni trazos a mano. Frambu sigue, en verde, hasta que se rediseñe y se renombre.
De `docs/paletas.html` siguen los colores de las clases del grano.

| Archivo                            | Qué es                                                        |
| ---------------------------------- | ------------------------------------------------------------- |
| `DESIGN.md`                        | **La fuente del mundo visual.** Leerlo antes de diseñar       |
| `PRODUCT.md`                       | Usuarios, propósito y principios, para `impeccable`           |
| `.agents/rules/ui-styling.md`      | Lo que no se negocia y **cómo se arma una pantalla nueva**    |
| `.agents/rules/marca.md`           | Frambu y el logo                                              |
| `.impeccable/surfaces/landing.md`  | El contrato de dirección de la landing                        |
| `docs/frambu/`                     | Cómo se usa Frambu vivo y sus prototipos                      |

Para generar una vista desde un prompt: leer `DESIGN.md` y `ui-styling.md`, elegir el
registro, reusar las piezas que ya existen, bocetar a 375 px, construir y mirarla a 375 y
1280 px. Para una pantalla grande, el agente `disenador` primero.

### Reglas

@.agents/rules/ui-styling.md
@.agents/rules/marca.md

### Skills de diseño

En `.claude/skills/`. Las propias (`pantalla-por-filas`) se editan en `.agents/skills/` y
se copian con `npm run sync:agents`. Las de terceros no se editan; sus binarios no se
versionan: quien clone corre `npx impeccable install`.

| Skill                      | Para qué                                                | Origen               |
| -------------------------- | ------------------------------------------------------- | -------------------- |
| `impeccable`               | Diseñar, criticar, auditar y pulir                      | pbakaus/impeccable   |
| `design-taste-frontend-v1` | Jerarquía, espaciado y tipografía de una pantalla nueva | leonxlnx/taste-skill |
| `animate`                  | Construir una animación                                 | emilkowalski/skills  |
| `review-animations`        | Criticar una animación existente                        | emilkowalski/skills  |
| `ask-sonner`               | Avisos con Sonner                                       | emilkowalski/skills  |
| `pantalla-por-filas`       | Crear o editar algo en el celular                       | propia               |

Agentes en `.claude/agents/`: `disenador` (boceta sin código) y los cuatro de
`impeccable` (`impeccable-documenter`, `-finish-reviewer`, `-asset-producer`,
`-manual-edit-applier`).

## Código

Vite, React 19, TypeScript y Tailwind v4 (`PRD.md` §9). Alias `@/` → `src/`.

| Comando              | Qué hace                                  |
| -------------------- | ----------------------------------------- |
| `npm run dev`        | Servidor de desarrollo                    |
| `npm run typecheck`  | Tipos                                     |
| `npm run build`      | Tipos y build de producción en `dist/`    |
| `npm run sync:agents`| Copia las skills propias a `.claude/`     |

- Rutas (`src/main.tsx`): la landing es la portada; la app vive en `#/app` (recepción), `#/historial`, `#/panel`, `#/descuentos` y `#/b/<código>` (boleta pública). Sus pantallas están en `src/*.tsx`, el análisis en `src/vision/` y sus estilos en `src/estilos.css`, todos dentro de `.gs` y con los tokens de `globals.css`.
- `src/styles/globals.css`: los tokens y las fuentes. `src/components/portada/`: la
  landing. `src/components/marca/`: Frambu y el logo.
- Los textos de la landing están en `src/components/portada/textos.ts`, uno por idioma
  (español, portugués, inglés y alemán; quechua, aymara y guaraní como borrador), y cambian
  con el mismo selector de idioma que la app. Al agregar o cambiar un texto, se cambia en los
  siete. En `datos.ts` queda lo que no es texto; faltan el contacto del cierre (`CONTACTO`)
  y el video renderizado (`VIDEO`). El asistente de voz sigue solo en español.
- Las capturas de Playwright van a `.playwright-mcp/`, que está ignorada.
- Playwright está en `.mcp.json`: Claude Code lo ofrece al abrir el proyecto (hay que
  aprobarlo una vez) y deja ahí sus capturas.
- Quien clone: `npm install` y `npx impeccable install` (los binarios de `impeccable`
  no se versionan).

## Origen

La investigación y la elección de la idea se hicieron el 15-nov-2026 en una sesión de Claude Code abierta en otro proyecto. Su transcripción se copió a este proyecto para poder retomarla con `claude --resume`.
