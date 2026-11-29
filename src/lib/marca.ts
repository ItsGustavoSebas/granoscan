/*
 * La marca de GranoScan: Frambu, la frambuesa.
 *
 * Viene de Venduo, igual: diez granos, dos hojas y dos ojos. La mascota no es
 * un adorno: es la cara de la marca. Esta es la fuente de su geometría y de sus
 * colores; la dibuja `Simbolo` (`components/marca/logo.tsx`) y de acá sale el
 * logo completo. Las reglas están en `.agents/rules/marca.md`.
 *
 * Sin dependencias y con datos planos, como el resto de la marca.
 */

/**
 * Los colores de Frambu, pasados al verde botella de la paleta «Cosecha».
 * Provisorio: Frambu se va a rediseñar y a renombrar.
 */
export const COLORES_DE_FRAMBU = {
  tinta: "#14231b",
  /** El cuerpo. */
  senal: "#0f6b3f",
  /** La sombra del cuerpo. */
  senalAlta: "#0b5532",
  /** La costura entre granos. */
  costura: "#0a4a2c",
  /** La luz del cuerpo. */
  clara: "#4fae7c",
  /** Los brillos del sticker. */
  brillo: "#a6dcbb",
  /** El fondo de la variante de papel. */
  suave: "#e0eee5",
  /** La capa de atrás del papel troquelado. */
  profunda: "#073a22",
  /** El papel: el borde, los ojos y el fondo de la hoja. */
  papel: "#f3f6f2",
  hoja: "#fcfdfb",
} as const

/** La caja de dibujo de todas las piezas. */
export const CAJA_FRAMBU = 200

/**
 * La caja justa de la fruta para un recorte de icono: no incluye la capa de
 * atrás del papel ni la sombra de apoyo.
 */
export const CAJA_FRAMBU_JUSTA = "28 30 144 144"

/**
 * Los diez granos de la frambuesa, de arriba abajo. El cuerpo es la unión:
 * no hay un contorno único, y las costuras son los bordes de los granos.
 */
export const FRAMBU_GRANOS = [
  { cx: 100, cy: 84, r: 26 },
  { cx: 76, cy: 100, r: 23 },
  { cx: 124, cy: 100, r: 23 },
  { cx: 62, cy: 120, r: 18 },
  { cx: 86, cy: 122, r: 24 },
  { cx: 114, cy: 122, r: 24 },
  { cx: 138, cy: 120, r: 18 },
  { cx: 80, cy: 140, r: 18 },
  { cx: 100, cy: 146, r: 22 },
  { cx: 120, cy: 140, r: 18 },
] as const

/** El tallo. */
export const FRAMBU_TALLO = "M100 66V44"

/** Las dos hojas, siempre dos. */
export const FRAMBU_HOJAS = [
  "M100 52C92 40 78 36 64 40C70 52 84 58 100 54Z",
  "M100 52C108 40 122 36 136 40C130 52 116 58 100 54Z",
] as const

/** Los dos ojos, siempre dos, de papel. Nunca boca. */
export const FRAMBU_OJOS = [
  { x: 83, y: 100.8, ancho: 13, alto: 26.4, radio: 6.5 },
  { x: 110, y: 100.8, ancho: 13, alto: 26.4, radio: 6.5 },
] as const

/** El brillo del papel troquelado: un punto arriba a la izquierda. */
export const FRAMBU_VOLUMEN = {
  puntos: [{ cx: 64, cy: 104, r: 3 }],
} as const

/** Los tres brillos del sticker. Solo en esa variante. */
export const FRAMBU_BRILLOS = [
  { cx: 88, cy: 70, r: 3.5 },
  { cx: 66, cy: 92, r: 3 },
  { cx: 92, cy: 112, r: 3 },
] as const

/**
 * Las dos variantes. `borde` es el grosor del trazo del cuerpo; las hojas usan
 * dos menos.
 */
export const VARIANTES_DE_FRAMBU = {
  papel: {
    nombre: "Papel troquelado",
    descripcion:
      "Un borde de papel alrededor. Parece recortada de una hoja y pegada en el cuaderno.",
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
