/*
 * El motor de Frambu vivo.
 *
 * BoopFace (MIT, `boopface` 0.9.0 fijada) pone el movimiento: seguir el
 * puntero, girar, aplastarse, la gelatina, acariciar, parpadear. Acá se le
 * cambia la cabeza por la de Frambu y se dibujan encima sus ojos y sus doce
 * expresiones: el personaje es nuestro, el motor no.
 *
 * Cada expresión son datos, separados en tres partes —inicio, bucle y final—
 * para usarla sola o dejarla en bucle sin fin donde haga falta (un estado de
 * carga, la IA pensando). El prototipo y su historia: `docs/frambu/`.
 *
 * Usa partes internas del paquete (los ids de su shadow DOM y métodos con
 * `_`): por eso va fijada y toda versión nueva se prueba en
 * los prototipos de `docs/frambu/` antes de subirla. Solo del lado del cliente.
 */

import {
  COLORES_DE_FRAMBU as C,
  FRAMBU_SILUETA,
  FRAMBU_SOMBRERO,
  bordeDelSombrero,
  detallesDelGrano,
  dibujoDelSombrero,
} from "@/lib/marca"

/* ---- Las expresiones: los ojos de la hoja --------------------------------
 * En la caja de 200 de `lib/marca.ts`. Los ojos son siempre cápsulas
 * alargadas (largo 1,10): sin círculos, salvo el corazón y las espirales. */

const PAPEL = C.ojos

/**
 * El largo y la forma de los ojos. Se toca desde el laboratorio
 * (`docs/frambu/prototipo-boopface.html`); el motor los redibuja al cambiar.
 */
export const AJUSTE_DE_OJOS = { largo: 1.1, redondos: false }

function pildora(x: number, y: number, w = 13, h = 24) {
  const { largo, redondos } = AJUSTE_DE_OJOS
  // Redondos: un círculo del ancho del ojo (más grande si era más alto, como en Sorpresa).
  const alto = redondos ? w * (h / 24) : h * largo
  const ancho = redondos ? alto : w
  return `<rect x="${x + (w - ancho) / 2}" y="${y + h / 2 - alto / 2}" width="${ancho}" height="${alto}" rx="${ancho / 2}" fill="${PAPEL}"/>`
}
const linea = (d: string, w = 5.5) =>
  `<path d="${d}" fill="none" stroke="${PAPEL}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
let parpados = 0
function conParpado(
  x: number,
  y: number,
  w: number,
  h: number,
  y1: number,
  y2: number,
) {
  const id = `frambu-parpado-${parpados++}`
  return `<clipPath id="${id}"><polygon points="${x - 2},${y1} ${x + w + 2},${y2} ${x + w + 2},${y + h + 2} ${x - 2},${y + h + 2}"/></clipPath><g clip-path="url(#${id})">${pildora(x, y, w, h)}</g>`
}
const espiral = (cx: number, cy: number) =>
  `<g data-giro="${cx} ${cy}">${linea(`M${cx} ${cy} m0 -1 a1 1 0 1 1 -1 2 a3 3 0 1 1 4 -4 a5.5 5.5 0 1 1 -8 7 a8 8 0 1 1 12 -10`, 3)}</g>`

const PARPADEO = linea("M84 115 H95") + linea("M111 115 H122")

/** La pose del cuerpo: corrimiento, giro sobre (100, 120) y escala desde el piso. */
interface Pose {
  tx: number
  ty: number
  giro: number
  sx: number
  sy: number
}
const QUIETA: Pose = { tx: 0, ty: 0, giro: 0, sx: 1, sy: 1 }

/** Lo que una expresión le suma a la pose y a los ojos en cada cuadro del bucle. */
interface Bucle extends Partial<Pose> {
  ojo?: Partial<{
    dx: number
    dy: number
    sx: number
    sy: number
    giro: number
  }>
  /** Parpadeo: en sus aleteos los ojos se abren de verdad un instante. */
  abiertos?: boolean
}

interface Expresion {
  nombre: string
  /** Para qué sirve: lo muestra el laboratorio. */
  uso: string
  ojos: () => string
  /** Lo que va fuera del cuerpo: los puntitos de pensar, las zetas. */
  fuera?: (tinta: string) => string
  pose: Pose
  /** Inicio y final, en milisegundos. */
  inicio: number
  final: number
  /** Cuánto dura el bucle antes del final, si no se pide sin fin. */
  dura: number
  /** [fuerza, amortiguación] del resorte del cuerpo. */
  resorte?: [number, number]
  resorteDeFinal?: [number, number]
  empujeDeInicio?: Partial<Pose>
  empujeDeFinal?: Partial<Pose>
  /** El final sacude la cabeza (se despierta, se le pasa el mareo). */
  sacudon?: number
  bucle?: (s: number, t: number) => Bucle
}

const onda = (t: number, f: number) => Math.sin(t * f)

export const EXPRESIONES_DE_FRAMBU = {
  quieto: {
    nombre: "Quieto",
    uso: "El reposo: respira y parpadea solo.",
    ojos: () => pildora(83, 102) + pildora(110, 102),
    pose: QUIETA,
    inicio: 0,
    final: 0,
    dura: Infinity,
    bucle: (s, t) => ({ sy: 0.012 * onda(t, 2), sx: -0.008 * onda(t, 2) }),
  },
  parpadeo: {
    nombre: "Parpadeo",
    uso: "Cansado o con sueño.",
    ojos: () => PARPADEO,
    pose: QUIETA,
    inicio: 320,
    final: 360,
    dura: 3200,
    bucle: (s) => {
      const c = (s % 1.4) / 1.4
      const aleteo = (c > 0.18 && c < 0.3) || (c > 0.42 && c < 0.54)
      return { abiertos: aleteo }
    },
  },
  mirando: {
    nombre: "Mirando",
    uso: "Curioso: mira a un lado y al otro.",
    ojos: () => pildora(90, 98) + pildora(116, 98),
    pose: { ...QUIETA, tx: 4, giro: 6 },
    inicio: 380,
    final: 420,
    dura: 3200,
    resorte: [0.07, 0.8],
    bucle: (s, t) => ({
      tx: 5 * onda(t, 1.3) - 4,
      giro: 6 * onda(t, 1.3) - 6,
      ojo: { dx: 8 * onda(t, 1.3) - 7 },
    }),
  },
  atento: {
    nombre: "Atento",
    uso: "Mira algo a su derecha y no le saca los ojos: las tiendas de la portada.",
    ojos: () => pildora(91, 101) + pildora(117, 101),
    pose: { ...QUIETA, tx: 3, giro: 7 },
    inicio: 380,
    final: 420,
    dura: 3200,
    resorte: [0.07, 0.8],
    bucle: (s, t) => ({
      giro: 1.4 * onda(t, 1.1),
      ojo: { dy: 0.6 * onda(t, 0.9) },
    }),
  },
  atentoIzquierda: {
    nombre: "Atento a la izquierda",
    uso: "Como Atento, pero mira algo a su izquierda.",
    ojos: () => pildora(76, 101) + pildora(103, 101),
    pose: { ...QUIETA, tx: -3, giro: -7 },
    inicio: 380,
    final: 420,
    dura: 3200,
    resorte: [0.07, 0.8],
    bucle: (s, t) => ({
      giro: 1.4 * onda(t, 1.1),
      ojo: { dy: 0.6 * onda(t, 0.9) },
    }),
  },
  pensando: {
    nombre: "Pensando",
    uso: "La IA trabaja.",
    ojos: () => pildora(90, 94) + pildora(116, 94),
    fuera: (tinta) =>
      `<g fill="${tinta}"><circle cx="56" cy="86" r="3"/><circle cx="45" cy="75" r="4"/><circle cx="32" cy="62" r="5"/></g>`,
    pose: { ...QUIETA, giro: -4 },
    inicio: 480,
    final: 420,
    dura: 3200,
    resorte: [0.06, 0.82],
    bucle: (s, t) => ({
      giro: 1.6 * onda(t, 1.6),
      ojo: { dy: -0.8 * Math.abs(onda(t, 1.6)) },
    }),
  },
  feliz: {
    nombre: "Feliz",
    uso: "Algo salió bien: un pedido, algo guardado.",
    ojos: () =>
      linea("M83 120 Q89.5 96 96 120") + linea("M110 120 Q116.5 96 123 120"),
    pose: QUIETA,
    inicio: 360,
    final: 380,
    dura: 3200,
    empujeDeInicio: { sy: -0.05, sx: 0.04 },
    bucle: (s, t) => {
      const v = Math.abs(onda(t, 4.4))
      return {
        ty: -2.6 * v,
        sy: 0.03 * v - 0.015,
        sx: -0.02 * v + 0.01,
        ojo: { dy: -0.6 * v },
      }
    },
  },
  corazon: {
    nombre: "Corazón",
    uso: "Una primera venta, una tienda publicada.",
    ojos: () =>
      `<path d="M103 128 C88 118 84 108 90 102 C95 97 101 100 103 105 C105 100 111 97 116 102 C122 108 118 118 103 128Z" fill="${PAPEL}"/>`,
    pose: QUIETA,
    inicio: 420,
    final: 420,
    dura: 3200,
    empujeDeInicio: { sy: 0.04 },
    bucle: (s, t) => {
      const c = (t % 1.1) / 1.1
      const golpe =
        Math.max(0, Math.sin(c * Math.PI * 4)) ** 4 * (c < 0.5 ? 1 : 0)
      return {
        sx: 0.012 * golpe,
        sy: 0.012 * golpe,
        ojo: { sx: 1 + 0.14 * golpe, sy: 1 + 0.14 * golpe },
      }
    },
  },
  triste: {
    nombre: "Triste",
    uso: "Algo falló.",
    ojos: () =>
      conParpado(83, 106, 13, 22, 116, 106) +
      conParpado(110, 106, 13, 22, 106, 116),
    pose: { ...QUIETA, tx: -0.16, ty: 2.48, sx: 1.04, sy: 0.96 },
    inicio: 720,
    final: 520,
    dura: 3200,
    resorte: [0.04, 0.84],
    bucle: (s, t) => ({
      ty: 1.6 * onda(t, 1.2),
      sy: -0.012 * onda(t, 1.2),
      ojo: { dy: 0.6 * onda(t, 1.2) },
    }),
  },
  sorpresa: {
    nombre: "Sorpresa",
    uso: "Una alerta.",
    ojos: () => pildora(82, 96, 14, 31) + pildora(110, 96, 14, 31),
    pose: { ...QUIETA, ty: -6.36, sx: 0.96, sy: 1.06 },
    inicio: 280,
    final: 460,
    dura: 3200,
    resorte: [0.18, 0.66],
    empujeDeInicio: { ty: -4, sy: 0.06 },
    bucle: (s, t) => ({
      tx: 0.45 * onda(t, 33),
      ojo: { sy: 1 + 0.04 * onda(t, 9) },
    }),
  },
  guino: {
    nombre: "Guiño",
    uso: "Pícaro.",
    ojos: () => pildora(83, 102) + linea("M110 119 Q116.5 99 123 119"),
    pose: { ...QUIETA, giro: -4 },
    inicio: 360,
    final: 380,
    dura: 3200,
    bucle: (s, t) => ({
      giro: 2 * onda(t, 2.2),
      ojo: { giro: 2 * onda(t, 2.2) },
    }),
  },
  dormido: {
    nombre: "Dormido",
    uso: "Sin actividad.",
    ojos: () =>
      linea("M83 109 Q89.5 131 96 109") + linea("M110 109 Q116.5 131 123 109"),
    fuera: (tinta) =>
      `<text x="46" y="88" font-family="system-ui" font-weight="800" font-size="14" fill="${tinta}">z</text><text x="34" y="74" font-family="system-ui" font-weight="800" font-size="10" fill="${tinta}" opacity=".7">z</text>`,
    pose: { ...QUIETA, tx: -0.04, ty: 1.28, sx: 1.02, sy: 0.98 },
    inicio: 900,
    final: 640,
    dura: 3200,
    resorte: [0.04, 0.86],
    sacudon: 4,
    bucle: (s, t) => ({
      sy: 0.022 * onda(t, 2.2),
      sx: -0.012 * onda(t, 2.2),
      ty: -0.6 * onda(t, 2.2),
    }),
  },
  mareado: {
    nombre: "Mareado",
    uso: "Si lo sacuden.",
    ojos: () => espiral(89.5, 114) + espiral(116.5, 114),
    pose: { ...QUIETA, giro: 8 },
    inicio: 420,
    final: 560,
    dura: 3200,
    sacudon: 3,
    bucle: (s, t) => ({
      giro: 8 * onda(t, 3),
      tx: 4 * Math.cos(t * 3),
      ojo: { dx: 1.2 * Math.cos(t * 3) },
    }),
  },
  lupa: {
    nombre: "Lupa",
    uso: "Revisa la muestra: recorre la foto con la lupa mientras corre el análisis.",
    // Mira hacia abajo y a su derecha, donde tiene la lupa.
    ojos: () => pildora(91, 106, 13, 22) + pildora(115, 106, 13, 22),
    fuera: (tinta) =>
      `<g>` +
      // El mango, de la mano invisible al aro.
      `<path d="M147 168 L131 186" stroke="${tinta}" stroke-width="9" stroke-linecap="round"/>` +
      // El vidrio: apenas tiñe lo que tiene detrás, con un brillo.
      `<circle cx="160" cy="152" r="22" fill="${C.hoja}" fill-opacity=".28" stroke="${tinta}" stroke-width="6"/>` +
      `<path d="M148 146 A13 13 0 0 1 158 137" fill="none" stroke="${C.hoja}" stroke-width="3.5" stroke-linecap="round" opacity=".9"/>` +
      `</g>`,
    pose: { ...QUIETA, giro: 4 },
    inicio: 380,
    final: 420,
    dura: 3200,
    resorte: [0.08, 0.78],
    // Va concentrado: se mece apenas y los ojos siguen a la lupa.
    bucle: (s, t) => ({
      giro: 2.2 * onda(t, 2.4),
      ty: -1.4 * Math.abs(onda(t, 4.8)),
      ojo: { dx: 2.4 * onda(t, 2.4), dy: 0.8 * Math.abs(onda(t, 2.4)) },
    }),
  },
  boop: {
    nombre: "Boop",
    uso: "Al tocarlo.",
    ojos: () =>
      linea("M84 107 L95 114 L84 121", 5.5) +
      linea("M122 107 L111 114 L122 121", 5.5),
    pose: { ...QUIETA, sx: 1.14, sy: 0.84 },
    inicio: 240,
    final: 420,
    dura: 1800,
    resorte: [0.2, 0.6],
    empujeDeInicio: { sx: 0.1, sy: -0.12 },
    empujeDeFinal: { sy: 0.05 },
    bucle: (s, t) => ({
      sx: 0.06 * onda(t, 9),
      sy: -0.06 * onda(t, 9),
      ojo: { sx: 1 - 0.05 * onda(t, 9) },
    }),
  },
} satisfies Record<string, Expresion>

export type ExpresionDeFrambu = keyof typeof EXPRESIONES_DE_FRAMBU

/* ---- Frambu en la caja de BoopFace (240 x 240) --------------------------- */

const K = 1.6
const A = 120 - 103 * K
const B = 126 - 114 * K
const MAPA = `translate(${A} ${B}) scale(${K})`
// BoopFace dibuja la cabeza con translate(7.2) scale(.94): se compensa.
const crudo = ([x, y]: [number, number]): [number, number] => [
  (x * K + A - 7.2) / 0.94,
  (y * K + B - 7.2) / 0.94,
]

/** El contorno del grano, en orden, para la cabeza del motor. */
function contornoDeFrambu(svg: SVGSVGElement) {
  // Se mide sobre un trazado de verdad: el navegador sabe recorrer las curvas.
  const trazado = document.createElementNS(SVG, "path")
  trazado.setAttribute("d", FRAMBU_SILUETA)
  svg.append(trazado)
  const largo = trazado.getTotalLength()
  const puntos: Array<[number, number]> = []
  for (let i = 0; i < 160; i++) {
    const p = trazado.getPointAtLength((largo * i) / 160)
    puntos.push([p.x, p.y])
  }
  trazado.remove()
  puntos.sort(
    (a, b) =>
      Math.atan2(a[1] - 116, a[0] - 100) - Math.atan2(b[1] - 116, b[0] - 100),
  )
  return puntos.map(crudo).map(([x, y]) => ({ x, y }))
}

/** Lo que el vestido toca del elemento de BoopFace (partes internas, 0.9.0). */
interface CaraDeBoopFace extends HTMLElement {
  _pointsToPath(puntos: Array<{ x: number; y: number }>): string
  _parseHeadPoints(d: string): Array<{ x: number; y: number }>
  _baseHeadPoints: Array<{ x: number; y: number }>
  _baseHeadPathD: string
  _headFlattenedR32: boolean
}

const SVG = "http://www.w3.org/2000/svg"
function grupo(html = "") {
  const g = document.createElementNS(SVG, "g")
  g.innerHTML = html
  return g
}

export interface OpcionesDeFrambu {
  /** Lado en píxeles. */
  lado: number
  /** Gestos de la mano: acariciar, apretar y arrastrar. Sin ellos, solo mira. */
  gestos?: boolean
  /** El color de lo que va fuera del cuerpo (puntitos, zetas): tinta sobre papel. */
  tinta?: string
}

export interface FrambuVivo {
  elemento: HTMLElement
  /**
   * Pide una expresión: inicio, bucle y final, y vuelve a Quieto. Con
   * `sinFin`, se queda en el bucle hasta que se pida otra.
   */
  pedir(expresion: ExpresionDeFrambu, opciones?: { sinFin?: boolean }): void
  /** Al cambiar la expresión que se ve (también cuando vuelve sola a Quieto). */
  alCambiar(llamar: (expresion: ExpresionDeFrambu) => void): void
  /** Para el dibujo de cada cuadro (fuera de la vista) y lo reanuda. */
  /**
   * El sombrero cae desde arriba por su cuenta: aparece tras `demora`
   * milisegundos a `alto` unidades de la coronilla (caja de 240), cae con
   * gravedad, rebota y aplasta un poco al grano al aterrizar.
   */
  soltarSombrero(opciones?: { alto?: number; demora?: number }): void
  pausar(): void
  reanudar(): void
  destruir(): void
}

/** Crea a Frambu vivo dentro de `contenedor`. Carga el motor la primera vez. */
export async function crearFrambuVivo(
  contenedor: HTMLElement,
  { lado, gestos = true, tinta = C.tinta }: OpcionesDeFrambu,
): Promise<FrambuVivo> {
  await import("boopface/lite")
  await customElements.whenDefined("boop-face")

  const cara = document.createElement("boop-face") as unknown as CaraDeBoopFace
  cara.setAttribute("color", C.senal)
  cara.setAttribute("eye-color", PAPEL)
  cara.setAttribute("antenna", "false")
  cara.setAttribute("idle-gaze", "")
  if (gestos) {
    cara.setAttribute("petting", "")
    cara.setAttribute("press-squeeze", "")
  }
  cara.setAttribute("aria-hidden", "true")
  // El tamaño va en el atributo: sin él, el motor borra la variable y vuelve a 112.
  cara.setAttribute("size", String(Math.round(lado)))
  // Permitir scroll vertical en celular y cursor pointer
  cara.style.touchAction = "pan-y"
  cara.style.cursor = "pointer"
  // Invisible hasta que se viste: si no, se vería un instante la cabeza del motor.
  cara.style.opacity = "0"
  contenedor.append(cara)
  await new Promise((listo) => requestAnimationFrame(() => listo(null)))

  const raiz = cara.shadowRoot
  if (!raiz) throw new Error("BoopFace no armó su dibujo")
  const estiloPan = document.createElement("style")
  estiloPan.textContent =
    ":host { touch-action: pan-y !important; cursor: pointer; }"
  raiz.appendChild(estiloPan)
  const pieza = (id: string) => {
    const el = raiz.getElementById(id)
    if (!el)
      throw new Error(`BoopFace 0.9.0 no tiene #${id}: ¿cambió la versión?`)
    return el
  }

  // La cabeza: la silueta del grano. El motor la aplana al 90 %: a Frambu no.
  const forma = pieza("headShape")
  const d = cara._pointsToPath(
    contornoDeFrambu(raiz.querySelector("svg") as SVGSVGElement),
  )
  forma.setAttribute("d", d)
  cara._baseHeadPathD = d
  cara._baseHeadPoints = cara._parseHeadPoints(d)
  cara._headFlattenedR32 = true

  const movimiento = pieza("headMotion")
  const enLaCabeza = `transform="translate(7.2 7.2) scale(.94)"`
  // Detrás, el borde de papel con la misma forma.
  movimiento.insertBefore(
    grupo(
      `<use href="#headShape" ${enLaCabeza} fill="${C.hoja}" stroke="${C.hoja}" stroke-width="17" stroke-linejoin="round"/>`,
    ),
    pieza("head"),
  )
  // Los ojos del motor siguen moviéndose pero no se ven: dan la mirada y el
  // parpadeo. Encima van los de Frambu.
  const ojoDelMotor = pieza("leftEye")
  ;(ojoDelMotor.parentNode as SVGElement).style.opacity = "0"
  const base = pieza("leftBase")

  // Encima de la cabeza, la sombra, el hilo y los brillos, recortados por la
  // silueta: se aplastan con ella.
  movimiento.append(
    grupo(`
    <clipPath id="frambu-grano"><use href="#headShape" ${enLaCabeza}/></clipPath>
    <g clip-path="url(#frambu-grano)"><g transform="${MAPA}">${detallesDelGrano()}</g></g>`),
  )

  // El punto de la coronilla donde se apoya el sombrero. Sigue a la silueta
  // cuando el motor la estira o la aplasta.
  const S = FRAMBU_SOMBRERO
  const coronilla = grupo()
  const apoyo = document.createElementNS(SVG, "g")
  apoyo.setAttribute(
    "transform",
    `${MAPA} translate(${S.ancla.x} ${S.ancla.y})`,
  )
  coronilla.append(apoyo)
  movimiento.append(coronilla)
  const [nx, ny] = crudo([S.ancla.x, S.ancla.y - 4])
  let nace = 0
  cara._baseHeadPoints.forEach((p, i) => {
    const q = cara._baseHeadPoints[nace]
    if (Math.hypot(p.x - nx, p.y - ny) < Math.hypot(q.x - nx, q.y - ny))
      nace = i
  })

  const ojos = grupo()
  const fuera = grupo()
  const capa = grupo()
  capa.setAttribute("transform", MAPA)
  capa.append(ojos, fuera)
  movimiento.append(capa)

  // La pose de cada expresión, alrededor de todo el movimiento.
  const arrastre = pieza("dragMotion")
  const pose = document.createElementNS(SVG, "g")
  arrastre.before(pose)
  pose.append(arrastre)

  // El sombrero va fuera de todo el movimiento, en dos capas hermanas de la
  // pose: el borde de papel detrás del grano y la paja delante. Cada cuadro
  // se coloca sobre la coronilla con su propio resorte (`moverSombrero`).
  const detras = grupo(`<g>${bordeDelSombrero(10)}</g>`)
  const delante = grupo(`<g>${dibujoDelSombrero("frambu")}</g>`)
  pose.before(detras)
  pose.after(delante)
  const sombreros = [
    detras.firstElementChild,
    delante.firstElementChild,
  ] as SVGGElement[]

  /* ---- Inicio, bucle y final -------------------------------------------- */
  type Fase = "entrada" | "bucle" | "salida"
  const reducir = matchMedia("(prefers-reduced-motion: reduce)").matches
  const E: Record<ExpresionDeFrambu, Expresion> = EXPRESIONES_DE_FRAMBU
  const estado = {
    actual: "quieto" as ExpresionDeFrambu,
    fase: "bucle" as Fase,
    inicio: performance.now(),
    siguiente: null as ExpresionDeFrambu | null,
    sinFin: false,
    mostrada: "quieto" as ExpresionDeFrambu,
    cerrado: false,
    abiertos: false,
    firma: "",
    pose: { ...QUIETA },
    velocidad: { tx: 0, ty: 0, giro: 0, sx: 0, sy: 0 } as Pose,
  }
  let avisar: (e: ExpresionDeFrambu) => void = () => {}

  function dibujarOjos() {
    const e = E[estado.mostrada]
    ojos.innerHTML = estado.cerrado
      ? PARPADEO
      : estado.abiertos
        ? E.quieto.ojos()
        : e.ojos()
    fuera.innerHTML = e.fuera?.(tinta) ?? ""
  }
  dibujarOjos()

  function empezar(fase: Fase, ahora: number) {
    estado.fase = fase
    estado.inicio = ahora
    const e = E[estado.actual]
    const empuje = fase === "entrada" ? e.empujeDeInicio : e.empujeDeFinal
    if (empuje && !reducir) {
      for (const [k, v] of Object.entries(empuje) as Array<
        [keyof Pose, number]
      >) {
        estado.velocidad[k] += v
      }
    }
  }

  // Se cierran (hasta el 45 %), cambian de forma y se abren pasándose un poco.
  function apertura(p: number, a: ExpresionDeFrambu) {
    if (p < 0.45) return 1 - p / 0.45
    if (estado.mostrada !== a) {
      estado.mostrada = a
      dibujarOjos()
    }
    const q = Math.min(1, (p - 0.45) / 0.55)
    const c = 1.70158
    return 1 + (c + 1) * (q - 1) ** 3 + c * (q - 1) ** 2
  }

  let reloj = 0
  function cuadro(ahora: number) {
    const t = ahora / 1000
    const e = E[estado.actual]
    const pasado = ahora - estado.inicio
    let abre = 1
    let destino: Pose = { ...e.pose }
    let ojo = { dx: 0, dy: 0, sx: 1, sy: 1, giro: 0 }
    let resorte = e.resorte ?? [0.11, 0.74]

    if (estado.fase === "entrada") {
      const p = reducir ? 1 : Math.min(1, pasado / (e.inicio || 1))
      abre = apertura(p, estado.actual)
      if (p >= 1) empezar("bucle", ahora)
    } else if (estado.fase === "bucle") {
      if (estado.actual !== "quieto" && !estado.sinFin && pasado > e.dura) {
        empezar("salida", ahora)
      }
    } else {
      const p = reducir ? 1 : Math.min(1, pasado / (e.final || 1))
      abre = apertura(p, "quieto")
      destino = { ...QUIETA }
      resorte = e.resorteDeFinal ?? resorte
      if (e.sacudon && !reducir) {
        destino.tx += e.sacudon * Math.sin(p * 34) * (1 - p)
      }
      if (p >= 1) {
        estado.actual = "quieto"
        estado.fase = "bucle"
        estado.inicio = ahora
        const s = estado.siguiente
        estado.siguiente = null
        if (s) {
          estado.actual = s
          empezar("entrada", ahora)
        } else avisar("quieto")
      }
    }

    // El bucle, también durante el inicio (entra ya moviéndose).
    if (!reducir && estado.fase !== "salida" && e.bucle) {
      const b = e.bucle(estado.fase === "bucle" ? pasado / 1000 : 0, t)
      for (const k of ["tx", "ty", "giro", "sx", "sy"] as const) {
        destino[k] += b[k] ?? 0
      }
      ojo = { ...ojo, ...b.ojo }
      const abiertos =
        estado.fase === "bucle" &&
        estado.mostrada === estado.actual &&
        Boolean(b.abiertos)
      if (abiertos !== estado.abiertos) {
        estado.abiertos = abiertos
        dibujarOjos()
      }
    }

    // El parpadeo y la caricia del motor, solo en Quieto: la raya.
    const cerrado =
      estado.mostrada === "quieto" &&
      estado.fase === "bucle" &&
      (Number(base.getAttribute("ry")) || 29) < 11
    if (cerrado !== estado.cerrado) {
      estado.cerrado = cerrado
      dibujarOjos()
    }

    // Los ojos ajustados desde el laboratorio.
    const firma = `${AJUSTE_DE_OJOS.largo}|${AJUSTE_DE_OJOS.redondos}`
    if (firma !== estado.firma) {
      estado.firma = firma
      dibujarOjos()
    }

    // La coronilla sigue al punto de la silueta donde se apoya el sombrero.
    const ahoraPuntos = cara._parseHeadPoints(forma.getAttribute("d") ?? "")
    const p0 = cara._baseHeadPoints[nace]
    const p1 = ahoraPuntos[nace]
    if (p0 && p1 && ahoraPuntos.length === cara._baseHeadPoints.length) {
      coronilla.setAttribute(
        "transform",
        `translate(${((p1.x - p0.x) * 0.94).toFixed(2)} ${((p1.y - p0.y) * 0.94).toFixed(2)})`,
      )
    }

    // Lo de fuera del cuerpo y las espirales.
    if (!reducir) {
      for (const g of ojos.querySelectorAll<SVGGElement>("[data-giro]")) {
        g.setAttribute(
          "transform",
          `rotate(${((t * 220) % 360).toFixed(1)} ${g.dataset.giro})`,
        )
      }
      if (estado.mostrada === "pensando") {
        fuera
          .querySelectorAll("circle")
          .forEach((c, i) =>
            c.setAttribute(
              "opacity",
              (0.25 + 0.75 * ((Math.sin(t * 4 - i * 1.1) + 1) / 2)).toFixed(2),
            ),
          )
      }
      fuera.setAttribute(
        "transform",
        estado.mostrada === "dormido"
          ? `translate(0 ${(-4 * ((t * 0.6) % 1)).toFixed(2)})`
          : "",
      )
    }
    const visible = estado.fase === "bucle" ? 1 : Math.min(1, Math.max(0, abre))
    fuera.setAttribute(
      "opacity",
      (estado.mostrada === "dormido" && !reducir
        ? visible * (1 - ((t * 0.6) % 1) * 0.7)
        : visible
      ).toFixed(2),
    )

    // La mirada del motor más lo que mueve la expresión.
    const m = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(
      ojoDelMotor.getAttribute("transform") ?? "",
    )
    const mx = (m ? ((Number(m[1]) - 86) * 0.5) / K : 0) + ojo.dx
    const my = (m ? ((Number(m[2]) - 126) * 0.5) / K : 0) + ojo.dy
    const sy = Math.max(0.08, abre) * ojo.sy
    const sx = (1 + (1 - Math.min(1, abre)) * 0.12) * ojo.sx
    ojos.setAttribute(
      "transform",
      `translate(${mx.toFixed(2)} ${my.toFixed(2)}) rotate(${ojo.giro.toFixed(2)} 103 114) translate(103 114) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(-103 -114)`,
    )

    // El cuerpo va a su destino con un resorte que se pasa un poco.
    const [fuerza, amortigua] = resorte
    for (const k of Object.keys(estado.velocidad) as Array<keyof Pose>) {
      if (reducir) {
        estado.pose[k] = destino[k]
        continue
      }
      estado.velocidad[k] =
        (estado.velocidad[k] + (destino[k] - estado.pose[k]) * fuerza) *
        amortigua
      estado.pose[k] += estado.velocidad[k]
    }
    const { tx, ty, giro, sx: px, sy: py } = estado.pose
    pose.setAttribute(
      "transform",
      `${MAPA} translate(${tx.toFixed(2)} ${ty.toFixed(2)}) rotate(${giro.toFixed(2)} 100 120) translate(100 184) scale(${px.toFixed(4)} ${py.toFixed(4)}) translate(-100 -184) scale(${1 / K}) translate(${-A} ${-B})`,
    )
    moverSombrero()
    reloj = requestAnimationFrame(cuadro)
  }

  /* ---- El sombrero --------------------------------------------------------
   * Es un objeto aparte apoyado en la coronilla. Cada cuadro se mide dónde
   * quedó la coronilla (con todo: la pose, el arrastre, la gelatina) y el
   * sombrero la sigue con inercia: se atrasa, se inclina contra el movimiento,
   * se levanta cuando el grano frena hacia arriba o cae, y vuelve a asentarse.
   * No se hunde en la cabeza ni se aplasta: es paja, no gelatina. */
  const sombrero = { x: 0, y: 0, giro: 0, vx: 0, vy: 0, vg: 0 }
  let antes: {
    x: number
    y: number
    g: number
    vx: number
    vy: number
    vg: number
  } | null = null
  // La caída del sombrero, si se pidió: desde cuándo se ve y de qué alto.
  let caida: { desde: number; alto: number } | null = null
  let escondido = false
  const GRAVEDAD = 1.1
  const grados = (r: number) => (r * 180) / Math.PI
  const acotar = (v: number, min: number, max: number) =>
    Math.min(max, Math.max(min, v))

  function moverSombrero() {
    const marco = detras.getCTM()
    const punto = apoyo.getCTM()
    if (!marco || !punto) return
    const m = marco.inverse().multiply(punto)
    const ahora = { x: m.e, y: m.f, g: grados(Math.atan2(m.b, m.a)) }
    // Paja: toma el tamaño, no el aplaste.
    const escala = Math.sqrt(Math.abs(m.a * m.d - m.b * m.c))
    const f = sombrero
    // Esperando para caer: arriba y sin verse.
    const esperando = caida !== null && performance.now() < caida.desde
    if (esperando !== escondido) {
      escondido = esperando
      for (const capa of [detras, delante]) {
        capa.style.transition = "opacity 120ms ease-out"
        capa.style.opacity = esperando ? "0" : ""
      }
    }
    if (caida && esperando) {
      Object.assign(f, { x: 0, y: -caida.alto, vx: 0, vy: 0 })
    }
    if (!reducir && antes) {
      const vx = ahora.x - antes.x
      const vy = ahora.y - antes.y
      const vg = ((ahora.g - antes.g + 540) % 360) - 180
      // Lo que el grano aceleró, el sombrero lo siente al revés.
      const ax = acotar(vx - antes.vx, -12, 12)
      const ay = acotar(vy - antes.vy, -12, 12)
      const ag = acotar(vg - antes.vg, -12, 12)
      f.vx = (f.vx - f.x * 0.14 - ax * 0.8) * 0.8
      // Cayendo, manda la gravedad; apoyado, el resorte.
      if (caida) {
        if (!esperando) f.vy += GRAVEDAD
      } else f.vy = (f.vy - f.y * 0.12 - ay * 0.9) * 0.82
      f.vg = (f.vg - f.giro * 0.09 - ax * 1.6 - ag * 0.7) * 0.86
      f.x = acotar(f.x + f.vx, -7, 7)
      f.y += f.vy
      f.giro = acotar(f.giro + f.vg, -24, 24)
      // Apoyado: no se hunde. Al caer de vuelta rebota apenas.
      if (f.y > 0) {
        f.y = 0
        if (caida && f.vy > 0) {
          // Aterriza: el grano se aplasta un poco, el sombrero se mece y
          // rebota cada vez menos hasta quedar.
          const golpe = f.vy
          estado.velocidad.sy -= Math.min(0.07, golpe * 0.006)
          estado.velocidad.sx += Math.min(0.06, golpe * 0.005)
          f.vg += (f.giro > 0 ? -1 : 1) * Math.min(3.5, golpe * 0.25)
          f.vy = -golpe * 0.3
          if (Math.abs(f.vy) < 1.5) {
            f.vy = 0
            caida = null
          }
        } else if (f.vy > 0) f.vy *= -0.25
      }
      if (!caida) f.y = Math.max(f.y, -26)
      antes = { ...ahora, vx, vy, vg }
    } else {
      antes = { ...ahora, vx: 0, vy: 0, vg: 0 }
    }
    // Levantado, se inclina un poco más: ya no lo sostiene la cabeza.
    const suelto = Math.min(1, -f.y / 12)
    const transformar = `translate(${(ahora.x + f.x).toFixed(2)} ${(ahora.y + f.y).toFixed(2)}) rotate(${(ahora.g + f.giro * (1 + 0.5 * suelto)).toFixed(2)}) scale(${escala.toFixed(4)}) translate(${-S.ancla.x} ${-S.ancla.y})`
    for (const g of sombreros) g.setAttribute("transform", transformar)
  }

  reloj = requestAnimationFrame(cuadro)
  cara.style.transition = "opacity 240ms ease-out"
  cara.style.opacity = "1"

  const retorno: FrambuVivo = {
    elemento: cara,
    pedir(clave, { sinFin = false } = {}) {
      const ahora = performance.now()
      estado.sinFin = sinFin
      if (clave === estado.actual && estado.fase !== "salida") {
        if (clave === "boop") {
          estado.inicio = ahora
          if (!reducir) {
            estado.velocidad.sy -= 0.12
            estado.velocidad.sx += 0.1
          }
        }
        return
      }
      if (estado.actual === "quieto") {
        estado.actual = clave
        empezar("entrada", ahora)
      } else {
        estado.siguiente = clave === "quieto" ? null : clave
        if (estado.fase !== "salida") empezar("salida", ahora)
      }
      avisar(clave)
    },
    alCambiar(llamar) {
      avisar = llamar
    },
    soltarSombrero({ alto = 150, demora = 0 } = {}) {
      if (reducir) return
      caida = { desde: performance.now() + demora, alto }
      Object.assign(sombrero, { y: -alto, vy: 0, giro: -12, vg: 0 })
    },
    pausar() {
      cancelAnimationFrame(reloj)
      reloj = 0
    },
    reanudar() {
      // Sin la medida de antes: si no, la pausa se leería como un sacudón.
      antes = null
      if (!reloj) reloj = requestAnimationFrame(cuadro)
    },
    destruir() {
      cancelAnimationFrame(reloj)
      cara.remove()
    },
  }

  // En celulares y pantallas táctiles, permitir scroll vertical nativo
  // sin que BoopFace intercepte el puntero con setPointerCapture.
  let inicioToque: { x: number; y: number; tiempo: number } | null = null

  cara.addEventListener(
    "pointerdown",
    (e: PointerEvent) => {
      if (e.pointerType === "touch") {
        inicioToque = { x: e.clientX, y: e.clientY, tiempo: performance.now() }
        // Evitar que el motor de BoopFace capture el puntero táctil
        // (lo que bloquearía el scroll nativo de la página).
        e.stopImmediatePropagation()
      }
    },
    { capture: true },
  )

  cara.addEventListener(
    "pointermove",
    (e: PointerEvent) => {
      if (e.pointerType === "touch" && inicioToque) {
        const dx = Math.abs(e.clientX - inicioToque.x)
        const dy = Math.abs(e.clientY - inicioToque.y)
        if (dx > 10 || dy > 10) {
          inicioToque = null
        }
      }
    },
    { capture: true },
  )

  cara.addEventListener(
    "pointerup",
    (e: PointerEvent) => {
      if (e.pointerType === "touch") {
        if (inicioToque) {
          const dx = Math.abs(e.clientX - inicioToque.x)
          const dy = Math.abs(e.clientY - inicioToque.y)
          const dt = performance.now() - inicioToque.tiempo
          inicioToque = null
          if (dx < 10 && dy < 10 && dt < 500) {
            retorno.pedir("boop")
          }
        }
        e.stopImmediatePropagation()
      }
    },
    { capture: true },
  )

  cara.addEventListener(
    "pointercancel",
    () => {
      inicioToque = null
    },
    { capture: true },
  )

  // En escritorio / mouse: click hace la cara ><
  cara.addEventListener("click", () => {
    retorno.pedir("boop")
  })

  return retorno
}
