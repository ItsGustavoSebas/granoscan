import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type TouchEvent,
} from "react"
import {
  Calculator,
  Eye,
  MessagesSquare,
  NotebookPen,
  Sheet,
  Wheat,
  type LucideIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { INCLUYE } from "@/components/portada/datos"
import { Celular, Pantalla } from "@/components/portada/pantallas"
import estilos from "@/components/portada/portada.module.css"
import { Subrayado } from "@/components/portada/trazos"
import {
  capaDelFundido,
  useAnterior,
  useRotacion,
} from "@/components/portada/rotacion"
import {
  CON_MOVIMIENTO,
  gsap,
  ScrollTrigger,
  useGSAP,
} from "@/components/portada/gsap"

const CADA = 3600

/**
 * Lo que antes se hacía a mano en la recepción, cada una con un ícono en un
 * cuadrado redondeado de color, y la pestaña de GranoScan que la reemplaza
 * (`pestana`, el índice en `INCLUYE`). El nombre es la tarea: así la pareja
 * se entiende sola.
 */
const APPS: {
  icono: LucideIcon
  nombre: string
  fondo: string
  pestana: number
  avisos?: number
  className: string
}[] = [
  {
    icono: Eye,
    nombre: INCLUYE[0].antes,
    fondo: "linear-gradient(160deg,#6fa8ff,#2b62c9)",
    pestana: 0,
    className: "top-[4%] left-[11%]",
  },
  {
    icono: Wheat,
    nombre: INCLUYE[1].antes,
    fondo: "linear-gradient(160deg,#e9c27a,#b8862f)",
    pestana: 1,
    className: "top-[40%] left-[2%]",
  },
  {
    icono: Calculator,
    nombre: INCLUYE[2].antes,
    fondo: "linear-gradient(160deg,#55555a,#2a2a2d)",
    pestana: 2,
    className: "bottom-[6%] left-[11%]",
  },
  {
    icono: NotebookPen,
    nombre: INCLUYE[3].antes,
    fondo: "linear-gradient(160deg,#ff8a65,#d84a3a)",
    pestana: 3,
    className: "top-[4%] right-[11%]",
  },
  {
    icono: Sheet,
    nombre: INCLUYE[4].antes,
    fondo: "linear-gradient(160deg,#34b36b,#1d7a46)",
    pestana: 4,
    className: "top-[40%] right-[2%]",
  },
  {
    icono: MessagesSquare,
    nombre: INCLUYE[5].antes,
    fondo: "linear-gradient(160deg,#8f7bff,#5b4bd6)",
    pestana: 5,
    avisos: 3,
    className: "bottom-[6%] right-[11%]",
  },
]

/**
 * "Qué incluye": alrededor del celular, las seis tareas de antes, tres de cada
 * lado. Tocar una muestra lo que la reemplaza en GranoScan, y la pestaña
 * elegida (o la que avanza sola) resalta su tarea. El celular muestra cada
 * pantalla, una tras otra, y la pestaña de abajo deja ver cuánto falta para la
 * siguiente. Se puede tocar cualquiera, usar las flechas del teclado o
 * deslizar el celular con el dedo.
 */
/** La app de antes de una pestaña, chiquita, para el celular. */
function AppChiquita({ pestana }: { pestana: number }) {
  const app = APPS.find((a) => a.pestana === pestana)
  if (!app) return null
  const Icono = app.icono
  return (
    <span
      aria-hidden="true"
      className="flex size-6 shrink-0 items-center justify-center rounded-[7px] text-white lg:hidden"
      style={{ background: app.fondo }}
    >
      <Icono className="size-3.5" strokeWidth={2.2} />
    </span>
  )
}

export function Incluye() {
  const raiz = useRef<HTMLElement>(null)
  const [adentro, setAdentro] = useState(false)
  // Rota recién cuando se ven las pestañas que explican cada pantalla.
  const pestanas = useRef<HTMLDivElement>(null)
  const { actual, elegir, reiniciar, fijada } = useRotacion(
    pestanas,
    INCLUYE.length,
    CADA,
    adentro
  )
  const anterior = useAnterior(actual)
  const lista = useRef<HTMLDivElement>(null)

  // En el celular las pestañas son una franja: la elegida siempre a la vista.
  useEffect(() => {
    const el = lista.current
    const pestana = el?.children[actual] as HTMLElement | undefined
    if (!el || !pestana || el.scrollWidth <= el.clientWidth) return
    el.scrollTo({ left: pestana.offsetLeft - 16, behavior: "smooth" })
  }, [actual])

  const alTeclear = (evento: KeyboardEvent) => {
    const n = INCLUYE.length
    const destino =
      evento.key === "ArrowRight"
        ? (actual + 1) % n
        : evento.key === "ArrowLeft"
          ? (actual + n - 1) % n
          : evento.key === "Home"
            ? 0
            : evento.key === "End"
              ? n - 1
              : null
    if (destino === null) return
    evento.preventDefault()
    elegir(destino)
    ;(lista.current?.children[destino] as HTMLElement | undefined)?.focus()
  }

  // Deslizar el celular: más vertical que horizontal es scroll y no cuenta.
  const toque = useRef<{ x: number; y: number } | null>(null)
  const alTocar = (evento: TouchEvent) => {
    const dedo = evento.touches[0]
    toque.current = { x: dedo.clientX, y: dedo.clientY }
  }
  const alSoltar = (evento: TouchEvent) => {
    const inicio = toque.current
    toque.current = null
    if (!inicio) return
    const dedo = evento.changedTouches[0]
    const dx = dedo.clientX - inicio.x
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dedo.clientY - inicio.y))
      return
    const n = INCLUYE.length
    elegir((actual + (dx < 0 ? 1 : n - 1)) % n)
  }

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(
        { movimiento: CON_MOVIMIENTO, ancho: "(min-width: 1024px)" },
        (contexto) => {
          const { movimiento, ancho } = contexto.conditions as {
            movimiento: boolean
            ancho: boolean
          }
          if (!movimiento || !ancho) {
            setAdentro(true)
            return
          }
          const q = gsap.utils.selector(raiz)
          gsap.from(q(".js-sube"), {
            y: 30,
            opacity: 0,
            duration: 0.9,
            ease: "expo.out",
            stagger: 0.07,
            scrollTrigger: { trigger: raiz.current, start: "top 78%" },
          })

          const celular = q(".js-celular-incluye")[0]

          // Las apps están desde el principio alrededor del celular; al llegar
          // a la sección se mecen unas vueltas. Se pueden tocar.
          const entrada = gsap.timeline({ paused: true })
          entrada.call(() => setAdentro(true), [], 0)
          q(".js-app").forEach((app, i) => {
            entrada.to(
              app,
              {
                y: i % 2 ? 8 : -8,
                duration: 2.4 + (i % 3) * 0.4,
                ease: "sine.inOut",
                repeat: 5,
                yoyo: true,
              },
              i * 0.15
            )
          })

          // Arranca cuando el celular llega a la mitad de la pantalla, desde
          // arriba o desde abajo, y vuelve al principio en cuanto sale del todo.
          const escenario = q(".js-escenario-incluye")[0]
          const arrancar = () => {
            if (entrada.progress() === 0) entrada.play()
          }
          ScrollTrigger.create({
            trigger: celular,
            start: "top 70%",
            end: "bottom 30%",
            onEnter: arrancar,
            onEnterBack: arrancar,
          })
          const volver = () => {
            entrada.pause(0).invalidate()
            setAdentro(false)
            reiniciar()
          }
          ScrollTrigger.create({
            trigger: escenario,
            start: "top bottom",
            end: "bottom top",
            onLeave: volver,
            onLeaveBack: volver,
          })
        }
      )
    },
    { scope: raiz }
  )

  const cosa = INCLUYE[actual]

  return (
    <section
      ref={raiz}
      id="incluye"
      className="mx-auto max-w-[1180px] scroll-mt-20 overflow-x-clip px-4 py-14 md:px-8 lg:py-20"
    >
      <div className="mx-auto max-w-[44rem] px-2 text-center">
        <h2
          className={cn(
            estilos.titular,
            "js-sube text-[clamp(2.1rem,3.6vw,3.3rem)]"
          )}
        >
          Lo que hoy se hace a ojo,{" "}
          <span className="relative inline-block whitespace-nowrap">
            queda con foto.
            <Subrayado className="absolute -bottom-[0.16em] left-0 h-[0.26em] w-full" />
          </span>
        </h2>
        {/* En la PC las nombran sus íconos alrededor del celular. */}
        <p className="js-sube mt-4 text-[16px] text-[var(--tinta)]/70 lg:hidden">
          Mirar la muestra, contar granos, sacar el descuento, llenar la boleta, pasar todo a la planilla y discutir en la fila.
        </p>
      </div>

      <div className="js-escenario-incluye relative mx-auto mt-12 flex max-w-[760px] flex-col items-center">
        {APPS.map(
          ({ icono: Icono, nombre, fondo, pestana, avisos, className }) => (
            <div
              key={nombre}
              className={cn("js-app absolute z-20 hidden lg:block", className)}
            >
              <button
                type="button"
                onClick={() => elegir(pestana)}
                aria-label={`${nombre}: así lo hace GranoScan (${INCLUYE[pestana].titulo})`}
                aria-pressed={actual === pestana}
                className={cn(
                  "group flex flex-col items-center gap-2 rounded-[24px] p-1 transition-[opacity,filter,scale] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
                  actual === pestana
                    ? "scale-115"
                    : "opacity-55 saturate-50 hover:opacity-90 hover:saturate-100"
                )}
              >
                <span
                  className="relative flex size-[76px] items-center justify-center rounded-[22px] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_18px_34px_-16px_rgb(29_28_26/0.55)]"
                  style={{ background: fondo }}
                >
                  <Icono
                    aria-hidden="true"
                    className="size-9"
                    strokeWidth={1.9}
                  />
                  {avisos ? (
                    <span className="absolute -top-2 -right-2 flex h-6 min-w-6 items-center justify-center rounded-full border-2 border-[var(--papel)] bg-[var(--boli)] px-1.5 text-[12px] font-bold">
                      {avisos}
                    </span>
                  ) : null}
                </span>
                <span
                  className={cn(
                    "max-w-[124px] text-center text-[13px] leading-tight font-medium",
                    actual === pestana
                      ? "text-[var(--tinta)]"
                      : "text-[var(--tinta)]/70"
                  )}
                >
                  {nombre}
                </span>
              </button>
            </div>
          )
        )}

        {/* El celular, con la pantalla de cada función. */}
        <div
          className="js-celular-incluye relative z-10 touch-pan-y"
          onTouchStart={alTocar}
          onTouchEnd={alSoltar}
        >
          <Celular>
            {INCLUYE.map((c, i) => (
              <div
                key={c.titulo}
                role={i === actual ? "img" : undefined}
                aria-label={i === actual ? `${c.titulo}: así se ve en GranoScan` : undefined}
                aria-hidden={i !== actual}
                className={cn("absolute inset-0", capaDelFundido(i, actual, anterior))}
              >
                <Pantalla clave={c.pantalla} />
              </div>
            ))}
          </Celular>
        </div>
      </div>

      {/* Las pestañas, fuera del escenario: las apps se ubican solo alrededor
          del celular y nunca caen encima de ellas. */}
      <div ref={pestanas} className="mx-auto max-w-[760px]">
        {/* La elegida, con lo que falta para la siguiente. */}
        <div className="mt-8 w-full">
          <div
            ref={lista}
            role="tablist"
            aria-label="Qué incluye"
            onKeyDown={alTeclear}
            className="-mx-4 flex snap-x [scrollbar-width:none] gap-1 overflow-x-auto [mask-image:linear-gradient(to_right,#000_calc(100%-40px),transparent)] px-4 md:mx-0 md:grid md:grid-cols-6 md:overflow-visible md:[mask-image:none] md:px-0"
          >
            {INCLUYE.map((c, i) => (
              <button
                key={c.titulo}
                id={`pestana-${i}`}
                type="button"
                role="tab"
                aria-selected={i === actual}
                aria-controls="incluye-detalle"
                tabIndex={i === actual ? 0 : -1}
                onClick={() => elegir(i)}
                className={cn(
                  "relative min-h-12 shrink-0 snap-start px-3 pt-2 pb-3 text-left text-[14.5px] leading-tight font-semibold transition-colors md:shrink",
                  i === actual
                    ? "text-[var(--tinta)]"
                    : "text-[var(--tinta)]/65 hover:text-[var(--tinta)]"
                )}
              >
                <span className="flex items-center gap-2">
                  <AppChiquita pestana={i} />
                  {c.titulo}
                </span>
                <span
                  aria-hidden="true"
                  className="absolute inset-x-3 bottom-0 h-[3px] overflow-hidden rounded-full bg-[var(--regla)]"
                >
                  {i === actual ? (
                    <span
                      key={`${actual}-${fijada}-${adentro}`}
                      className={cn(
                        "block h-full w-full origin-left bg-[var(--tinta)]",
                        !fijada &&
                          adentro &&
                          "animate-[pestana-avanza_var(--cada)_linear] motion-reduce:animate-none"
                      )}
                      style={{ "--cada": `${CADA}ms` } as CSSProperties}
                    />
                  ) : null}
                </span>
              </button>
            ))}
          </div>
          <p
            id="incluye-detalle"
            role="tabpanel"
            aria-labelledby={`pestana-${actual}`}
            aria-live={fijada ? "polite" : "off"}
            className="mx-auto mt-5 min-h-[6.6em] max-w-[52ch] px-2 text-center text-[16px] leading-relaxed text-[var(--tinta)]/72 md:min-h-[5em]"
          >
            {cosa.detalle}
          </p>
        </div>
      </div>
    </section>
  )
}
