---
version: 1
slug: "landing"
primary_target: "src/components/portada/portada.tsx"
related_targets: ["src/components/portada", "src/components/marca"]
---

Superficie: `/` — la landing pública. Modo Persuade.

Llega un jefe de acopio, un gerente de calidad o un jurado, desde un enlace por WhatsApp,
casi siempre en el celular. Sabe que en su recepción el descuento depende del ojo de
quien recibe; no sabe que se puede medir con una foto. Tiene que entender en el primer
vistazo qué hace GranoScan y pedir una demo.

Prueba: el mecanismo en pantalla —la foto, los aros sobre los defectos, las barras, la
boleta con QR—. La muestra, las placas, el productor y el descuento son de ejemplo, y la
landing lo dice al pie.

## Direction contract

THESIS: Frambu vivo adentro del titular y una frase corta: tu recepción de soya, medida
con una foto. Lo demuestra el celular con las pantallas del prototipo, no adjetivos.

OWN-WORLD: La paleta «Cosecha» (`DESIGN.md`). Papel apenas verdoso, tinta verde, el
verde botella en los botones y en una frase por titular, la teja solo para lo que pide
algo. Titulares en Archivo con eje de ancho, texto en Geist. Sin trazos ni notas a mano.
Sombras teñidas de tinta. Frambu es el
protagonista, quieto primero y vivo después. Sin etiquetas en mayúsculas sobre los
titulares. El cierre va en tinta verde, no en verde pleno.

ORDER: Entrada → Cómo funciona (escena oscura: foto, conteo, boleta) → Por qué (el mismo
criterio en todos los turnos: foto de la muestra y boleta con sello) → Qué
incluye (seis pestañas alrededor del celular) → Preguntas → Cierre en franja oscura.

FIRST VIEWPORT: Barra con el logo, las anclas desde `lg` y "Pedir una demo". El titular
con Frambu en la frase, la bajada y el botón. Justo debajo asoma la escena oscura.

MOBILE: La misma entrada, con Frambu más chico. La escena oscura en columna: el celular y
debajo los tres pasos en tres columnas con su barra de avance.

MOTION: Una escena por sección. Los pasos rotan cada 3,4 s y las pestañas cada 3,6 s
mientras se ven; tocar uno los deja quietos. En el conteo, los aros aparecen de a uno y
las barras crecen. Las dudas se tachan cuando el sello se estampa. Todo queda en su
estado final con "Reducir movimiento".

TRUTH: Lo que muestra un celular es lo que `PRD.md` §12 define, con sus nombres. Las
pantallas están dibujadas en código hasta que existan las de verdad. No se promete
medir humedad, otros granos ni certificación. Sin cifras de impacto ni clientes.

NAMES: recepción, recibidor, muestra, bandeja, descuento, boleta, productor, acopio. Las
clases: sano, quebrado, dañado, verde, impureza.

PENDING: el contacto del cierre (`CONTACTO` en `datos.ts`) y el video renderizado
(`VIDEO`).
