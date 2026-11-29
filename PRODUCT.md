# Product

El contexto de producto que leen `impeccable` y el agente `disenador` antes de diseñar.
El detalle está en `PRD.md`; el sistema visual, en `DESIGN.md`.

## Register

product

## Users

- **Jefe de acopio o de calidad** (quien decide la compra). Responde por lo que la
  empresa paga y por los reclamos. Quiere un mismo criterio en toda la recepción,
  auditar a su personal y comparar proveedores. Abre el panel en la computadora de la
  oficina y en el celular.
- **Recibidor** (quien la usa a diario). Recibe el camión, saca la muestra con el
  calador y decide la calidad, decenas de veces por día en cosecha. Trabaja al sol, con
  guantes, polvo y mala señal. Quiere rapidez, pocas pantallas y un respaldo cuando le
  discuten.
- **Productor o transportista** (no es usuario). Entrega la carga, recibe la boleta con
  QR y la abre en su celular sin instalar nada ni tener cuenta.

Público de la landing: jefes de acopio, gerentes de industrias aceiteras y cooperativas
de Santa Cruz, y el jurado del National Tech Hackathon Bolivia 2026. Llegan desde un
enlace por WhatsApp, casi siempre en el celular.

## Product Purpose

GranoScan es una app web instalable con la que el recibidor fotografía una muestra de
soya en una bandeja y obtiene, en el mismo teléfono y sin internet, el porcentaje de
grano sano, quebrado, dañado, verde e impureza, el descuento según la tabla del acopio y
una boleta con QR. El acopio ve todas las recepciones en un panel.

El éxito es que la empresa reciba con un mismo criterio en todos sus turnos, que cada
descuento tenga respaldo (foto, conteo, fecha y hora) y que tenga datos de calidad por
proveedor y por recibidor.

Reemplaza la inspección visual, **no** el calado ni la medición de humedad.

## Brand Personality

Precisa, sobria y cercana. El cuaderno de recepción pasado en limpio por una empresa:
papel, tinta verde, el verde botella en lo que se toca y la teja en lo que pide algo, con
Frambu como cara amable de una herramienta seria. Habla en español neutro boliviano, tratando de «tú», con
las palabras de un acopio.

## Anti-references

- El tablero "agrotech" genérico: verde y marrón, degradados, íconos de trigo dorado,
  fotos de cosechadoras al atardecer.
- El panel SaaS en gris con tarjetas iguales y gráficos de torta.
- La estética de "inteligencia artificial": morado, brillos, partículas, robots.
- Cifras de impacto inventadas o testimonios que no existen.

## Design Principles

1. **El mismo criterio, visible**: cada resultado muestra de dónde sale (la foto, el
   conteo, la tabla).
2. **Se mira, no se lee**: un titular, una frase, y el número grande que importa.
3. **Al sol y con guantes**: contraste AA como piso, objetivos de 48 px en la app.
4. **La verdad antes que el efecto**: nada se dibuja como si existiera si no está en el
   PRD; lo de ejemplo se dice.
5. **Cada color con su trabajo**: verde para lo que se toca, teja solo para lo que pide algo.

## Accessibility & Inclusion

WCAG AA. Ningún estado se comunica solo con color: cada clase de grano lleva su nombre.
`prefers-reduced-motion` respetado en todo: el estado final se lee sin animación. Texto
mínimo 12 px fuera de las maquetas.
