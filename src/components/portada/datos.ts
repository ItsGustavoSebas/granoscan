/**
 * El contenido de la landing que no es texto: los enlaces, las pantallas de
 * cada paso y la muestra de ejemplo que se ve en los celulares. Los textos,
 * por idioma, están en `textos.ts`. Todo sale de `PRD.md`; nada promete lo que
 * el prototipo no hace. La muestra, la placa, el productor y el descuento son
 * de ejemplo, y la landing lo dice al pie.
 */

/** A dónde lleva el botón principal de la barra y de la entrada: al cierre. */
export const ENLACE_PROBAR = "#contacto"

/**
 * El contacto del cierre: un `mailto:` o un `https://wa.me/…`. Mientras sea
 * `null`, el cierre no muestra el botón: no se inventa un correo.
 */
export const CONTACTO: { href: string; texto: string } | null = null

/**
 * El video que cuenta GranoScan, si ya está renderizado (`videos/`, composición
 * `GranoScan`). Sin video, la franja oscura muestra la demostración dibujada.
 * Para activarlo: copiar los archivos a `public/portada/video/` y llenar esto.
 */
export const VIDEO: {
  horizontal: string
  vertical: string
  caratula: string
  caratulaVertical: string
} | null = {
  // La demo con las pantallas reales (`videos/`, composiciones `Demo` y `DemoVertical`). No tiene sonido.
  horizontal: "/portada/video/demo-horizontal.mp4",
  vertical: "/portada/video/demo-vertical.mp4",
  caratula: "/portada/video/demo-horizontal.jpg",
  caratulaVertical: "/portada/video/demo-vertical.jpg",
}

/** Las anclas de la barra; su texto, en `textos.ts` (`anclas`). */
export const ANCLAS = [
  { href: "#como-funciona", clave: "comoFunciona" },
  { href: "#incluye", clave: "queIncluye" },
  { href: "#preguntas", clave: "preguntas" },
  // La app (recepción, historial y panel) vive en las rutas "#/…": ver src/main.tsx.
  { href: "#/app", clave: "entrar" },
] as const

export type ClaseDeGrano = "sano" | "quebrado" | "danado" | "verde" | "impureza"

export const CLASES: ClaseDeGrano[] = ["sano", "quebrado", "danado", "verde", "impureza"]

/** La muestra de ejemplo. Los porcentajes suman 100. */
export const MUESTRA = {
  placa: "2847-KTR",
  // El productor, el recibidor y la fecha cambian con el idioma: `textos.ts`.
  hora: "10:42",
  granos: 312,
  porcentajes: {
    sano: 83.3,
    quebrado: 6.5,
    danado: 4.6,
    verde: 3.7,
    impureza: 1.9,
  } satisfies Record<ClaseDeGrano, number>,
  humedad: 13.0,
  descuento: 2.1,
  netas: 27.4,
}

/** Las recepciones del día en el panel de ejemplo. */
export const RECEPCIONES = [
  { placa: "2847-KTR", hora: "10:42", sano: 83.3, observada: false },
  { placa: "1903-LPB", hora: "10:31", sano: 88.1, observada: false },
  { placa: "3320-SCZ", hora: "10:12", sano: 71.4, observada: true },
  { placa: "0458-TJA", hora: "09:55", sano: 86.0, observada: false },
  { placa: "2219-KTR", hora: "09:38", sano: 84.7, observada: false },
]

export type ClaveDePantalla =
  | "captura"
  | "clasificacion"
  | "descuento"
  | "boleta"
  | "panel"
  | "respaldo"

/** Lo que incluye: la pantalla de cada función, en el orden de `textos.ts` (`incluye.cosas`). */
export const INCLUYE: ClaveDePantalla[] = [
  "captura",
  "clasificacion",
  "descuento",
  "boleta",
  "panel",
  "respaldo",
]

/** Los tres pasos de la demostración, en el orden de `textos.ts` (`demo.pasos`). */
export const PASOS: ClaveDePantalla[] = ["captura", "clasificacion", "boleta"]
