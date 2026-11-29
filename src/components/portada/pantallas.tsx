import type { JSX, ReactNode } from "react"
import { Camera, ChevronLeft, ImageIcon, MapPin, QrCode } from "lucide-react"

import { cn } from "@/lib/utils"
import {
  CLASES,
  MUESTRA,
  RECEPCIONES,
  type ClaseDeGrano,
  type ClaveDePantalla,
} from "@/components/portada/datos"
import { useTextosPortada } from "@/components/portada/textos"

/**
 * Las pantallas de GranoScan que muestran los celulares de la landing,
 * dibujadas en código y no capturadas: todavía no hay app. Siguen las
 * pantallas de `PRD.md` §12 y usan la muestra de ejemplo de `datos.ts`. El
 * día que existan las de verdad, se reemplazan por capturas
 * (`DESIGN.md`, "La regla de la escena que dice la verdad").
 */

const formato = (n: number) =>
  n.toLocaleString("es-BO", { minimumFractionDigits: 1, maximumFractionDigits: 1 })

/* ---- La bandeja con la muestra ------------------------------------------ */

/** Un generador con semilla: la misma muestra en cada carga. */
function azar(semilla: number) {
  let s = semilla
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

interface Grano {
  x: number
  y: number
  rx: number
  ry: number
  giro: number
  clase: ClaseDeGrano
}

/** La muestra: granos en una retícula con desorden, y sus defectos repartidos. */
const GRANOS: Grano[] = (() => {
  const r = azar(7)
  const granos: Grano[] = []
  const reparto: ClaseDeGrano[] = [
    ...Array<ClaseDeGrano>(5).fill("quebrado"),
    ...Array<ClaseDeGrano>(4).fill("danado"),
    ...Array<ClaseDeGrano>(3).fill("verde"),
    ...Array<ClaseDeGrano>(2).fill("impureza"),
  ]
  for (let fila = 0; fila < 9; fila++) {
    for (let col = 0; col < 7; col++) {
      granos.push({
        x: 16 + col * 25 + (fila % 2) * 10 + r() * 6,
        y: 18 + fila * 25 + r() * 6,
        rx: 8 + r() * 1.6,
        ry: 7 + r() * 1.4,
        giro: r() * 180,
        clase: "sano",
      })
    }
  }
  // Los defectos caen en lugares elegidos al azar, siempre los mismos.
  const lugares = granos.map((_, i) => i).sort(() => r() - 0.5)
  reparto.forEach((clase, i) => {
    granos[lugares[i]].clase = clase
  })
  return granos
})()

const RELLENO: Record<ClaseDeGrano, string> = {
  sano: "var(--grano-sano)",
  quebrado: "var(--grano-sano)",
  danado: "#6e4a2c",
  verde: "#93ad4e",
  impureza: "#5d5f63",
}

const ARO: Record<ClaseDeGrano, string> = {
  sano: "transparent",
  quebrado: "var(--grano-quebrado)",
  danado: "var(--grano-danado)",
  verde: "var(--grano-verde)",
  impureza: "var(--grano-impureza)",
}

/**
 * La bandeja fotografiada. Con `marcar`, cada defecto lleva el aro de su clase,
 * como lo dibuja la app sobre la foto. El aro tiene la clase `js-aro` para que
 * la demostración lo haga aparecer.
 */
export function Bandeja({
  marcar = false,
  className,
}: {
  marcar?: boolean
  className?: string
}) {
  return (
    <svg
      viewBox="0 0 200 248"
      aria-hidden="true"
      className={cn("block w-full", className)}
    >
      {/* La bandeja es azul de verdad: es la foto, no la interfaz. */}
      <rect width="200" height="248" rx="10" fill="#1f4fa8" />
      <rect x="5" y="5" width="190" height="238" rx="8" fill="#2b62c9" />
      {GRANOS.map((g, i) => (
        <g key={i} transform={`rotate(${g.giro} ${g.x} ${g.y})`}>
          {g.clase === "quebrado" ? (
            <path
              d={`M${g.x - g.rx} ${g.y} a${g.rx} ${g.ry} 0 0 1 ${g.rx * 2} 0 l${-g.rx * 0.6} ${g.ry * 0.5} l${-g.rx * 0.5} ${-g.ry * 0.3} l${-g.rx * 0.9} ${g.ry * 0.4}Z`}
              fill={RELLENO[g.clase]}
            />
          ) : (
            <ellipse
              cx={g.x}
              cy={g.y}
              rx={g.clase === "impureza" ? g.rx * 0.7 : g.rx}
              ry={g.clase === "impureza" ? g.ry * 0.5 : g.ry}
              fill={RELLENO[g.clase]}
            />
          )}
          {g.clase === "sano" ? (
            <ellipse
              cx={g.x - g.rx * 0.3}
              cy={g.y - g.ry * 0.35}
              rx={g.rx * 0.35}
              ry={g.ry * 0.22}
              fill="#fff"
              opacity="0.35"
            />
          ) : null}
          {marcar && g.clase !== "sano" ? (
            <circle
              className="js-aro"
              cx={g.x}
              cy={g.y}
              r={g.rx + 3.5}
              fill="none"
              stroke={ARO[g.clase]}
              strokeWidth="2.4"
            />
          ) : null}
        </g>
      ))}
      {/* El marcador de escala, en la esquina. */}
      <rect x="178" y="226" width="12" height="12" fill="#fff" />
      <rect x="181" y="229" width="6" height="6" fill="#111" />
    </svg>
  )
}

/* ---- Un QR de mentira, con la forma de uno de verdad -------------------- */

export function CodigoQR({ className }: { className?: string }) {
  const n = 21
  const r = azar(11)
  const celdas: string[] = []
  const esOjo = (x: number, y: number) =>
    (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9)
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++)
      if (!esOjo(x, y) && r() > 0.52) celdas.push(`M${x} ${y}h1v1h-1z`)
  const ojo = (x: number, y: number) => (
    <g key={`${x}-${y}`}>
      <rect x={x} y={y} width="7" height="7" fill="var(--tinta)" />
      <rect x={x + 1} y={y + 1} width="5" height="5" fill="var(--hoja)" />
      <rect x={x + 2} y={y + 2} width="3" height="3" fill="var(--tinta)" />
    </g>
  )
  return (
    <svg
      viewBox={`-1 -1 ${n + 2} ${n + 2}`}
      aria-hidden="true"
      shapeRendering="crispEdges"
      className={className}
    >
      <rect x="-1" y="-1" width={n + 2} height={n + 2} fill="var(--hoja)" />
      <path d={celdas.join("")} fill="var(--tinta)" />
      {[ojo(0, 0), ojo(n - 7, 0), ojo(0, n - 7)]}
    </svg>
  )
}

/* ---- Piezas comunes de las pantallas ------------------------------------ */

function Barra({ titulo, volver = false }: { titulo: string; volver?: boolean }) {
  return (
    <div className="flex h-12 shrink-0 items-end gap-1 px-3 pb-1.5">
      {volver ? <ChevronLeft className="size-4 opacity-70" /> : null}
      <span className="font-titular text-[13px] font-extrabold tracking-[-0.02em]">
        {titulo}
      </span>
    </div>
  )
}

/** Las barras por clase: la serie en tinta, el defecto que importa en la señal. */
export function BarrasPorClase({ className }: { className?: string }) {
  const T = useTextosPortada()
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {CLASES.map((clave) => {
        const valor = MUESTRA.porcentajes[clave]
        return (
          <div key={clave} className="grid grid-cols-[4.6rem_1fr_2.6rem] items-center gap-2 text-[10.5px]">
            <span className="flex items-center gap-1.5 opacity-75">
              <span
                className="size-2 shrink-0 rounded-full border-[2px]"
                style={{
                  borderColor: clave === "sano" ? "var(--tinta)" : ARO[clave],
                  background: RELLENO[clave],
                }}
              />
              {T.clases[clave]}
            </span>
            <span className="h-1.5 overflow-hidden rounded-full bg-[var(--regla)]">
              <span
                className="js-barra block h-full origin-left rounded-full bg-[var(--tinta)]"
                style={{ width: `${Math.max(valor, 2)}%` }}
              />
            </span>
            <span className="tabular text-right font-semibold">{formato(valor)} %</span>
          </div>
        )
      })}
    </div>
  )
}

/* ---- Las seis pantallas ------------------------------------------------- */

function Captura() {
  const P = useTextosPortada().pantallas
  return (
    <div className="flex h-full flex-col bg-[#121215] text-white">
      <div className="flex h-12 shrink-0 items-end justify-between px-3 pb-1.5 text-[11px]">
        <span className="font-semibold">{MUESTRA.placa}</span>
        <span className="opacity-70">{P.fotoDe}</span>
      </div>
      <div className="relative mx-3 mt-1">
        <Bandeja className="rounded-[10px]" />
        {/* El marco guía. */}
        {[
          "top-1 left-1 border-t-[3px] border-l-[3px] rounded-tl-lg",
          "top-1 right-1 border-t-[3px] border-r-[3px] rounded-tr-lg",
          "bottom-1 left-1 border-b-[3px] border-l-[3px] rounded-bl-lg",
          "bottom-1 right-1 border-b-[3px] border-r-[3px] rounded-br-lg",
        ].map((lugar) => (
          <span key={lugar} className={cn("absolute size-6 border-white", lugar)} />
        ))}
      </div>
      <p className="mt-3 text-center text-[11px] opacity-75">
        {P.centra}
      </p>
      <div className="mt-auto mb-5 flex items-center justify-around">
        <ImageIcon className="size-5 opacity-60" />
        <span className="flex size-14 items-center justify-center rounded-full border-[3px] border-white">
          <span className="size-11 rounded-full bg-white" />
        </span>
        <Camera className="size-5 opacity-60" />
      </div>
    </div>
  )
}

function Clasificacion() {
  const P = useTextosPortada().pantallas
  return (
    <div className="flex h-full flex-col">
      <Barra titulo={P.resultado} volver />
      <div className="mx-auto w-[84%] lg:w-[calc(100%-1.5rem)]">
        <Bandeja marcar className="rounded-[10px]" />
      </div>
      <div className="mx-3 mt-3 flex items-baseline justify-between">
        <span className="font-titular text-[22px] font-extrabold tracking-[-0.04em] tabular">
          {formato(MUESTRA.porcentajes.sano)} %
        </span>
        <span className="text-[10.5px] opacity-70">{P.sano} · {MUESTRA.granos} {P.granos}</span>
      </div>
      <BarrasPorClase className="mx-3 mt-2" />
    </div>
  )
}

function Descuento() {
  const P = useTextosPortada().pantallas
  const filas = [
    [P.granoSano, `${formato(MUESTRA.porcentajes.sano)} %`],
    [P.humedad, `${formato(MUESTRA.humedad)} %`],
    [P.netas, `${formato(MUESTRA.netas)} t`],
  ]
  return (
    <div className="flex h-full flex-col">
      <Barra titulo={P.resumen} volver />
      <div className="mx-3 rounded-[16px] border border-[var(--regla)] bg-[var(--hoja)] p-3 shadow-[var(--sombra-cuaderno)]">
        <span className="text-[10.5px] opacity-70">{P.descuentoCarga}</span>
        <p className="font-titular text-[34px] leading-none font-extrabold tracking-[-0.04em] tabular">
          {formato(MUESTRA.descuento)} %
        </p>
        <p className="mt-1 text-[10.5px] opacity-70">{P.segunTabla}</p>
      </div>
      <div className="mx-3 mt-3 rounded-[16px] border border-[var(--regla)] bg-[var(--hoja)] px-3">
        {filas.map(([rotulo, valor]) => (
          <div
            key={rotulo}
            className="flex items-center justify-between border-t border-[var(--regla)] py-2.5 text-[11px] first:border-t-0"
          >
            <span className="opacity-70">{rotulo}</span>
            <span className="tabular font-semibold">{valor}</span>
          </div>
        ))}
      </div>
      <div className="mx-3 mt-auto mb-5 flex min-h-10 items-center justify-center rounded-full bg-[var(--accion)] text-[12px] font-semibold text-[var(--hoja)]">
        {P.emitir}
      </div>
    </div>
  )
}

function Boleta() {
  const P = useTextosPortada().pantallas
  return (
    <div className="flex h-full flex-col">
      <Barra titulo={P.boleta} volver />
      <div className="relative mx-3 rounded-[16px] border border-[var(--regla)] bg-[var(--hoja)] shadow-[var(--sombra-cuaderno)]">
        <div className="p-3">
          <p className="text-[10px] opacity-70">
            {P.fecha} · {MUESTRA.hora} · {P.recibidor}
          </p>
          <p className="font-titular text-[15px] font-extrabold tracking-[-0.02em]">
            {MUESTRA.placa}
          </p>
          <p className="text-[10.5px] opacity-70">{P.productor}</p>
          <span className="pieza-sello absolute top-3 right-3 border-[var(--accion)] text-[10px] text-[var(--accion)]">
            {P.aceptada}
          </span>
        </div>
        <div className="border-t border-dashed border-[var(--tinta)]/25 p-3">
          <div className="flex items-center gap-3">
            <CodigoQR className="size-[84px] shrink-0" />
            <div className="text-[10.5px] leading-snug">
              <p>
                {P.sanoMayus} <b className="tabular">{formato(MUESTRA.porcentajes.sano)} %</b>
              </p>
              <p>
                {P.descuento} <b className="tabular">{formato(MUESTRA.descuento)} %</b>
              </p>
              <p className="mt-1 opacity-70">{P.escanea}</p>
            </div>
          </div>
        </div>
      </div>
      <div className="mx-3 mt-3 grid grid-cols-2 gap-2 text-[11px] font-semibold">
        <span className="flex min-h-10 items-center justify-center rounded-full border-[1.5px] border-[var(--tinta)]">
          {P.compartir}
        </span>
        <span className="flex min-h-10 items-center justify-center rounded-full bg-[var(--accion)] text-[var(--hoja)]">
          {P.nueva}
        </span>
      </div>
    </div>
  )
}

function Panel() {
  const P = useTextosPortada().pantallas
  return (
    <div className="flex h-full flex-col">
      <Barra titulo={P.hoy} />
      <div className="mx-3 grid grid-cols-2 gap-2">
        <div className="rounded-[14px] border border-[var(--regla)] bg-[var(--hoja)] p-2.5 shadow-[var(--sombra-cuaderno)]">
          <p className="font-titular text-[24px] leading-none font-extrabold tabular">
            {RECEPCIONES.length}
          </p>
          <p className="text-[10px] opacity-70">{P.recepciones}</p>
        </div>
        <div className="rounded-[14px] border border-[var(--regla)] bg-[var(--hoja)] p-2.5 shadow-[var(--sombra-cuaderno)]">
          <p className="font-titular text-[24px] leading-none font-extrabold text-[var(--senal)] tabular">
            1
          </p>
          <p className="text-[10px] opacity-70">{P.observada}</p>
        </div>
      </div>
      <div className="mx-3 mt-3 overflow-hidden rounded-[16px] border border-[var(--regla)] bg-[var(--hoja)]">
        {RECEPCIONES.map((r) => (
          <div
            key={r.placa}
            className="flex items-center justify-between border-t border-[var(--regla)] px-3 py-2 text-[11px] first:border-t-0"
          >
            <span>
              <b className="font-semibold">{r.placa}</b>
              <span className="ml-1.5 opacity-70">{r.hora}</span>
            </span>
            <span
              className={cn(
                "tabular font-semibold",
                r.observada && "text-[var(--senal)]"
              )}
            >
              {formato(r.sano)} %
            </span>
          </div>
        ))}
      </div>
      <p className="mx-3 mt-2 text-[11px] font-semibold text-[var(--senal)]">
        {P.revisar}
      </p>
    </div>
  )
}

function Respaldo() {
  const P = useTextosPortada().pantallas
  return (
    <div className="flex h-full flex-col">
      <Barra titulo={MUESTRA.placa} volver />
      <div className="mx-auto w-[70%] rounded-[12px] border border-[var(--regla)] bg-[var(--hoja)] p-1.5 pb-2 lg:w-[82%] shadow-[var(--sombra-cuaderno)]">
        <Bandeja marcar />
        <p className="mt-1 text-center text-[10px] opacity-70">{P.fotoMuestra}</p>
      </div>
      <div className="mx-3 mt-3 rounded-[16px] border border-[var(--regla)] bg-[var(--hoja)] px-3">
        {[
          [P.fechaHora, `${P.fecha} · ${MUESTRA.hora}`],
          [P.recibio, P.recibidor],
          [P.granosContados, String(MUESTRA.granos)],
        ].map(([rotulo, valor]) => (
          <div
            key={rotulo}
            className="flex items-center justify-between border-t border-[var(--regla)] py-2 text-[11px] first:border-t-0"
          >
            <span className="opacity-70">{rotulo}</span>
            <span className="tabular font-semibold">{valor}</span>
          </div>
        ))}
      </div>
      <p className="mx-3 mt-2 flex items-center gap-1 text-[10px] opacity-70">
        <MapPin className="size-3" /> {P.punto}
        <QrCode className="ml-auto size-3" /> {P.verificada}
      </p>
    </div>
  )
}

const PANTALLAS: Record<ClaveDePantalla, () => JSX.Element> = {
  captura: Captura,
  clasificacion: Clasificacion,
  descuento: Descuento,
  boleta: Boleta,
  panel: Panel,
  respaldo: Respaldo,
}

/** Una pantalla de GranoScan, del tamaño del celular que la contiene. */
export function Pantalla({ clave }: { clave: ClaveDePantalla }) {
  const Contenido = PANTALLAS[clave]
  return (
    <div className="h-full bg-[var(--papel)] text-[var(--tinta)]">
      <Contenido />
    </div>
  )
}

/** El celular de muestra: un marco de tinta con su isla, dibujado en código. */
export function Celular({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "relative h-[452px] w-[226px] rounded-[2.2rem] bg-[#121215] p-[8px] shadow-[0_50px_90px_-40px_rgb(20_35_27/0.6)] lg:h-[540px] lg:w-[270px] lg:rounded-[2.4rem] lg:p-[9px]",
        className
      )}
    >
      <div className="relative h-full overflow-hidden rounded-[1.75rem] bg-[var(--papel)] lg:rounded-[2rem]">
        {children}
        <span className="absolute top-2 left-1/2 z-30 h-5 w-20 -translate-x-1/2 rounded-full bg-[#121215] lg:top-2.5 lg:w-24" />
      </div>
    </div>
  )
}
