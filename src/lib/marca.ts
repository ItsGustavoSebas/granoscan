/*
 * La marca de GranoScan: el grano de soya con sombrero.
 *
 * Desde el 29-nov-2026 reemplaza a la frambuesa de Venduo y conserva su nombre
 * en el código (`Frambu`) hasta que el equipo elija uno. Mantiene la cara en el
 * mismo lugar de la caja de 200, así las catorce expresiones del motor siguen
 * sirviendo. Esta es la fuente de su geometría y de sus colores; la dibujan
 * `Frambu` (quieto) y `frambu-motor.ts` (vivo). Las reglas están en
 * `.agents/rules/marca.md`.
 *
 * Sin dependencias y con datos planos, como el resto de la marca.
 */

/** Los colores del grano y del sombrero. */
export const COLORES_DE_FRAMBU = {
  tinta: "#14231b",
  /** El cuerpo: el grano. */
  senal: "#ddb46a",
  /** La sombra del grano, abajo a la derecha. */
  senalAlta: "#c69a50",
  /** El hilo del grano: la marca de la soya. */
  hilo: "#b8853f",
  /** Los brillos. */
  brillo: "#f8ecc8",
  /** Los ojos. */
  ojos: "#14231b",
  /** La paja del sombrero. */
  paja: "#e2b86d",
  /** El tejido y la cara de abajo del ala. */
  tejido: "#b4823c",
  /** El contorno del sombrero. */
  pajaAlta: "#a27233",
  /** El fondo de la variante de papel. */
  suave: "#f1e6cc",
  /** El papel: el borde del sticker. */
  papel: "#f3f6f2",
  hoja: "#fcfdfb",
} as const

/** La caja de dibujo de todas las piezas. */
export const CAJA_FRAMBU = 200

/** La caja justa del grano con su sombrero, para un recorte de icono. */
export const CAJA_FRAMBU_JUSTA = "20 14 176 176"

/**
 * La silueta del grano: un riñón, con el lóbulo chico arriba a la derecha, el
 * grande abajo y la entrada suave a la izquierda, donde va el hilo. El motor la
 * recorre punto por punto y los ordena por ángulo alrededor de (100, 116): la
 * forma no puede tener entradas profundas vistas desde ahí.
 */
export const FRAMBU_SILUETA =
  "M112 56C142 56 166 78 167 104C168 132 166 158 151 175C138 189 116 190 96 186C72 184 54 166 56 142C58 124 72 120 74 108C76 98 70 86 76 74C82 62 96 56 112 56Z"

/** El hilo: la mancha del lado cóncavo. Va recortado por el grano. */
export const FRAMBU_HILO = { cx: 70, cy: 112, rx: 6, ry: 14 } as const

/**
 * La sombra: todo el grano en `senalAlta` menos esta elipse en `senal`. Queda
 * una medialuna abajo a la derecha.
 */
export const FRAMBU_LUZ = { cx: 102, cy: 110, rx: 57, ry: 67 } as const

/** Los brillos, arriba a la derecha y uno abajo. */
export const FRAMBU_BRILLOS = [
  { cx: 143, cy: 86, rx: 4, ry: 6 },
  { cx: 150, cy: 101, rx: 2.6, ry: 2.6 },
  { cx: 130, cy: 170, rx: 2.2, ry: 2.2 },
] as const

/** Los dos ojos, siempre dos. Nunca boca. */
export const FRAMBU_OJOS = [
  { x: 83, y: 100.8, ancho: 13, alto: 26.4, radio: 6.5 },
  { x: 110, y: 100.8, ancho: 13, alto: 26.4, radio: 6.5 },
] as const

/**
 * El sombrero de paja. Se dibuja derecho alrededor de `ancla` (el punto donde
 * se apoya en la cabeza) y se inclina `giro` grados. En el motor tiene su
 * propia física: se atrasa, se mece y salta un poco cuando el grano frena.
 */
export const FRAMBU_SOMBRERO = {
  ancla: { x: 118, y: 67 },
  giro: 14,
  /** El ala, en dos: la cara de abajo asoma por el borde. */
  ala: { cx: 118, cy: 67, rx: 52, ry: 13 },
  alaArriba: { cx: 118, cy: 65, rx: 51, ry: 11 },
  copa: "M92 65C91 43 103 29 119 29C135 29 146 43 144 65C128 71 108 71 92 65Z",
  /** El hundido de la copa y el doblez de abajo. */
  pliegues: ["M104 39C112 35 126 35 134 39", "M94 58C110 64 128 64 143 58"],
  /** El tejido: diagonales cruzadas, recortadas por la copa y el ala. */
  tejido: [
    "M66 45L116 95M80 35L130 85M94 25L144 75M108 19L158 69M122 19L172 69",
    "M170 45L120 95M156 35L106 85M142 25L92 75M128 19L78 69M114 19L64 69",
  ],
} as const

/*
 * Los dibujos que comparten el quieto y el vivo, como texto SVG en la caja de
 * 200. Así el motor y `Frambu` no se separan.
 */

const C = COLORES_DE_FRAMBU
const S = FRAMBU_SOMBRERO
const derecho = `rotate(${S.giro} ${S.ancla.x} ${S.ancla.y})`
const elipse = (e: { cx: number; cy: number; rx: number; ry: number }) =>
  `cx="${e.cx}" cy="${e.cy}" rx="${e.rx}" ry="${e.ry}"`

/** Lo de adentro del grano: la sombra, el hilo y los brillos. Va recortado por la silueta. */
export function detallesDelGrano() {
  return (
    `<rect width="200" height="200" fill="${C.senalAlta}"/>` +
    `<ellipse ${elipse(FRAMBU_LUZ)} fill="${C.senal}"/>` +
    `<ellipse ${elipse(FRAMBU_HILO)} fill="${C.hilo}"/>` +
    FRAMBU_BRILLOS.map(
      (b) => `<ellipse ${elipse(b)} fill="${C.brillo}"/>`,
    ).join("")
  )
}

/** El borde de papel del sombrero: va detrás del grano. */
export function bordeDelSombrero(ancho: number) {
  return `<g transform="${derecho}" fill="${C.hoja}" stroke="${C.hoja}" stroke-width="${ancho}" stroke-linejoin="round"><ellipse ${elipse(S.ala)}/><path d="${S.copa}"/></g>`
}

/**
 * El sombrero. `clave` separa los ids de sus recortes cuando hay varios en
 * la misma página.
 */
export function dibujoDelSombrero(clave: string) {
  const copa = `${clave}-copa`
  const ala = `${clave}-ala`
  const tejido = (recorte: string) =>
    `<g clip-path="url(#${recorte})" fill="none" stroke="${C.tejido}" stroke-width="1.3" opacity=".75">${S.tejido.map((d) => `<path d="${d}"/>`).join("")}</g>`
  return `<g transform="${derecho}">
    <clipPath id="${copa}"><path d="${S.copa}"/></clipPath>
    <clipPath id="${ala}"><ellipse ${elipse(S.alaArriba)}/></clipPath>
    <ellipse ${elipse(S.ala)} fill="${C.tejido}"/>
    <ellipse ${elipse(S.alaArriba)} fill="${C.paja}"/>
    ${tejido(ala)}
    <ellipse ${elipse(S.ala)} fill="none" stroke="${C.pajaAlta}" stroke-width="2"/>
    <path d="${S.copa}" fill="${C.paja}"/>
    ${tejido(copa)}
    <g fill="none" stroke="${C.pajaAlta}" stroke-width="1.8" stroke-linecap="round">${S.pliegues.map((d) => `<path d="${d}"/>`).join("")}</g>
    <path d="${S.copa}" fill="none" stroke="${C.pajaAlta}" stroke-width="2" stroke-linejoin="round"/>
  </g>`
}

/**
 * Las dos variantes. `borde` es el grosor del borde de papel.
 */
export const VARIANTES_DE_FRAMBU = {
  papel: {
    nombre: "Papel troquelado",
    descripcion:
      "Un borde de papel alrededor. Parece recortado de una hoja y pegado en el cuaderno.",
    usos: ["Cuaderno", "Catálogos"],
    fondo: COLORES_DE_FRAMBU.suave,
    borde: 10,
    rotacion: 0,
  },
  sticker: {
    nombre: "Sticker",
    descripcion:
      "Borde blanco, sombra suave y un poco de inclinación. Nace para WhatsApp, el packaging y las redes.",
    usos: ["Social", "Packaging"],
    fondo: COLORES_DE_FRAMBU.papel,
    borde: 14,
    rotacion: -7,
  },
} as const

export type VarianteDeFrambu = keyof typeof VARIANTES_DE_FRAMBU
