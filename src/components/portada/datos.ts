/**
 * El contenido de la landing: sus textos y la muestra de ejemplo que se ve en
 * los celulares. Todo sale de `PRD.md`; nada promete lo que el prototipo no
 * hace. La muestra, la placa, el productor y el descuento son de ejemplo, y la
 * landing lo dice al pie.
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
} | null = null

export const ANCLAS = [
  { href: "#como-funciona", texto: "Cómo funciona" },
  { href: "#incluye", texto: "Qué incluye" },
  { href: "#preguntas", texto: "Preguntas" },
  // La app (recepción, historial y panel) vive en las rutas "#/…": ver src/main.tsx.
  { href: "#/app", texto: "Entrar" },
]

export type ClaseDeGrano = "sano" | "quebrado" | "danado" | "verde" | "impureza"

export const CLASES: { clave: ClaseDeGrano; nombre: string }[] = [
  { clave: "sano", nombre: "Sano" },
  { clave: "quebrado", nombre: "Quebrado" },
  { clave: "danado", nombre: "Dañado" },
  { clave: "verde", nombre: "Verde" },
  { clave: "impureza", nombre: "Impureza" },
]

/** La muestra de ejemplo. Los porcentajes suman 100. */
export const MUESTRA = {
  placa: "2847-KTR",
  productor: "Productor de ejemplo",
  recibidor: "Recibidor 2",
  hora: "10:42",
  fecha: "14-mar",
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

/**
 * Lo que incluye, con la pantalla que muestra el celular. Cada una nombra lo
 * que antes se hacía a mano y lo que lo reemplaza.
 */
export const INCLUYE: {
  titulo: string
  antes: string
  detalle: string
  pantalla: ClaveDePantalla
}[] = [
  {
    titulo: "Captura guiada",
    antes: "Mirar la muestra a ojo",
    detalle:
      "Ya no se estima a ojo: se extiende la muestra en la bandeja y la app guía las 2 o 3 fotos, con el marco y la escala.",
    pantalla: "captura",
  },
  {
    titulo: "Conteo por clase",
    antes: "Contar granos a mano",
    detalle:
      "Ya no se cuenta a mano: cada grano se separa y se clasifica en sano, quebrado, dañado, verde o impureza, en el mismo teléfono y sin internet.",
    pantalla: "clasificacion",
  },
  {
    titulo: "Descuento",
    antes: "Sacar el descuento",
    detalle:
      "Ya no depende de quién recibe: el descuento sale de la tabla de tu acopio, con el mismo criterio en todos los turnos.",
    pantalla: "descuento",
  },
  {
    titulo: "Boleta con QR",
    antes: "Llenar la boleta de papel",
    detalle:
      "Ya no queda solo un número anotado: el productor recibe una boleta con la foto y el detalle, y la abre con el QR sin instalar nada.",
    pantalla: "boleta",
  },
  {
    titulo: "Panel del acopio",
    antes: "Pasar todo a la planilla",
    detalle:
      "Ya no se pasa nada a la planilla: las recepciones del día llegan al panel, por proveedor y por recibidor.",
    pantalla: "panel",
  },
  {
    titulo: "Respaldo",
    antes: "Discutir en la fila",
    detalle:
      "Ya no se discute de memoria: cada descuento queda con foto, conteo, fecha y hora. Ante un reclamo, se muestra.",
    pantalla: "respaldo",
  },
]

/** Los tres pasos de la demostración, en la franja oscura. */
export const PASOS: { titulo: string; detalle: string; pantalla: ClaveDePantalla }[] = [
  {
    titulo: "La foto",
    detalle: "La muestra, extendida en la bandeja.",
    pantalla: "captura",
  },
  {
    titulo: "El conteo",
    detalle: "Cada grano marcado por su clase.",
    pantalla: "clasificacion",
  },
  {
    titulo: "La boleta",
    detalle: "Con la foto, el descuento y su QR.",
    pantalla: "boleta",
  },
]

export const PREGUNTAS = [
  {
    p: "¿Reemplaza al laboratorio?",
    r: "No. GranoScan reemplaza la inspección visual de la muestra, no el calado ni la medición de humedad. No es un instrumento certificado: le da a tu recepción un mismo criterio y un respaldo con foto.",
  },
  {
    p: "¿Necesita internet en la playa de recepción?",
    r: "No. El análisis corre en el mismo teléfono, también en modo avión. Las recepciones se envían al panel cuando vuelve la señal.",
  },
  {
    p: "¿Hay que instalar algo?",
    r: "No hace falta una tienda de aplicaciones. GranoScan se abre desde un enlace y se instala desde el navegador del celular.",
  },
  {
    p: "¿Qué granos clasifica?",
    r: "Por ahora, soya, en cinco clases: sano, quebrado, dañado, verde e impureza. Maíz, sorgo y girasol vienen después.",
  },
  {
    p: "¿Usa la tabla de descuentos de mi acopio?",
    r: "Sí. Cada acopio carga su propia tabla, y el descuento sale de ahí. Así todos tus recibidores aplican el mismo criterio.",
  },
  {
    p: "¿El productor necesita una cuenta?",
    r: "No. Recibe la boleta con un QR y la abre con su celular para ver la foto, el conteo y el descuento.",
  },
]
