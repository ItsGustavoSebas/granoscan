# Frambu vivo

El personaje de la marca, en movimiento: **Soyi**, el grano de soya con sombrero (en el
código todavía se llama `Frambu`). Las reglas están en `.agents/rules/marca.md`.

## Dónde vive

| Qué                                              | Dónde                                   |
| ------------------------------------------------ | --------------------------------------- |
| La geometría y los colores (también del quieto)  | `src/lib/marca.ts`                      |
| El quieto: logo, símbolo, íconos                 | `src/components/marca/frambu.tsx`       |
| El motor: vestido, ojos, las catorce expresiones | `src/components/marca/frambu-motor.ts`  |
| El componente: quieto primero, vivo después      | `src/components/marca/frambu-vivo.tsx`  |
| Movimientos de un lugar a otro (saltitos)        | `src/components/marca/frambu-saltos.ts` |

**El motor es BoopFace** (`boopface` 0.9.0, MIT, fijada): pone el movimiento. GranoScan
le cambia la cabeza por la silueta de Frambu y dibuja encima sus ojos y sus expresiones.
Usa partes internas del paquete: **toda versión nueva se prueba en el prototipo antes de
subirla**. Licencia: `public/licencias/boopface.txt`.

## Cómo se usa

```tsx
import { FrambuVivo } from "@/components/marca/frambu-vivo"

<FrambuVivo
  lado={150}
  clave="cierre"
  alListo={(motor) => motor.pedir("corazon", { sinFin: true })}
/>
```

`lado` es fijo en píxeles (el motor lo necesita); para escalarlo con el texto, envolverlo
en un `span` con `scale-*`, como en `src/components/portada/entrada.tsx`. `tinta` cambia
el color de los puntitos y las zetas que salen del cuerpo (en fondo oscuro, `#fdfcf9`).
`gestos={false}` lo deja mirar y parpadear sin acariciar ni arrastrar (dentro de un
enlace, por ejemplo).

## Las expresiones

Cada una son datos en `EXPRESIONES_DE_FRAMBU`, con tres partes: **inicio**, **bucle** y
**final**. Con `pedir(clave, { sinFin: true })` se queda en el bucle: sirve para un
estado de espera, como el análisis de la muestra.

Quieto, Parpadeo, Mirando, Pensando, Feliz, Corazón, Triste, Sorpresa, Guiño, Dormido,
Mareado, Boop, Atento y Atento a la izquierda.

## Los prototipos

- `prototipo-boopface.html`: el laboratorio. Importa el motor de verdad
  (`src/components/marca/frambu-motor.ts`), así que lo que se ve ahí es lo que va a la
  landing. Tiene las catorce expresiones y el ajuste de los ojos (alargados o redondos y
  su largo, con `AJUSTE_DE_OJOS`). Se abre con `npm run dev` y
  `http://localhost:5173/docs/frambu/prototipo-boopface.html`.
- `hoja-de-expresiones.html`: las expresiones quietas de la frambuesa de Venduo. Quedó
  como historia: no se actualizó al grano.
