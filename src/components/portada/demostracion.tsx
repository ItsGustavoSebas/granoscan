import { useEffect, useRef, type CSSProperties } from "react"

import { cn } from "@/lib/utils"
import { PASOS } from "@/components/portada/datos"
import { Celular, Pantalla } from "@/components/portada/pantallas"
import {
  capaDelFundido,
  useAnterior,
  useRotacion,
} from "@/components/portada/rotacion"
import { CON_MOVIMIENTO, gsap } from "@/components/portada/gsap"
import { useTextosPortada } from "@/components/portada/textos"

const CADA = 3400

/**
 * "Cómo funciona", en la franja oscura que sube bajo el titular: el celular
 * muestra los tres pasos —la foto, el conteo, la boleta— uno tras otro, y al
 * lado cada paso con la barra de lo que falta para el siguiente. Avanza solo
 * mientras se ve y se queda quieto al elegir uno. En el conteo, los aros de
 * los defectos aparecen de a uno y las barras crecen.
 *
 * Reemplaza al video mientras no esté renderizado (`VIDEO` en `datos.ts`).
 */
export function Demostracion() {
  const T = useTextosPortada()
  const raiz = useRef<HTMLElement>(null)
  const { actual, elegir, fijada } = useRotacion(raiz, PASOS.length, CADA)
  const anterior = useAnterior(actual)

  useEffect(() => {
    if (!window.matchMedia(CON_MOVIMIENTO).matches) return
    const capa = raiz.current?.querySelector(`[data-paso="${actual}"]`)
    if (!capa) return
    const aros = capa.querySelectorAll(".js-aro")
    const barras = capa.querySelectorAll(".js-barra")
    const linea = gsap.timeline()
    if (aros.length)
      linea.fromTo(
        aros,
        { opacity: 0, scale: 0.2, transformOrigin: "50% 50%" },
        {
          opacity: 1,
          scale: 1,
          duration: 0.35,
          ease: "back.out(2.4)",
          stagger: 0.06,
          delay: 0.25,
        }
      )
    if (barras.length)
      linea.fromTo(
        barras,
        { scaleX: 0 },
        { scaleX: 1, duration: 0.6, ease: "expo.out", stagger: 0.06 },
        "-=0.4"
      )
    return () => {
      linea.kill()
    }
  }, [actual])

  return (
    <section
      ref={raiz}
      id="como-funciona"
      className="mx-2 scroll-mt-20 overflow-hidden rounded-[28px] bg-[var(--tinta)] px-4 pt-10 pb-12 text-[var(--papel)] md:mx-4 md:rounded-[40px] md:px-8 md:pt-14 lg:pb-16"
    >
      <div className="relative isolate mx-auto flex max-w-[1000px] flex-col items-center gap-10 md:flex-row md:justify-center md:gap-16">
        {/* El brillo de atrás, en verde suave y quieto. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 -z-10 size-[520px] -translate-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(143_208_169/0.16),transparent)] md:left-[30%]"
        />

        <Celular className="shrink-0 shadow-[0_40px_80px_-40px_rgb(0_0_0/0.8)] ring-1 ring-[var(--papel)]/15">
          {PASOS.map((pantalla, i) => (
            <div
              key={pantalla}
              data-paso={i}
              aria-hidden={i !== actual}
              className={cn("absolute inset-0", capaDelFundido(i, actual, anterior))}
            >
              <Pantalla clave={pantalla} />
            </div>
          ))}
        </Celular>

        <div className="w-full max-w-[360px]">
          <p className="text-[13px] font-semibold tracking-[0.12em] text-[var(--accion-clara)] uppercase">
            {T.demo.asi}
          </p>
          <ol className="mt-4 grid grid-cols-3 gap-2 md:grid-cols-1 md:gap-0">
            {T.demo.pasos.map((paso, i) => (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => elegir(i)}
                  aria-pressed={i === actual}
                  className={cn(
                    "relative flex min-h-11 w-full flex-col items-start pt-2 pb-4 text-left transition-colors md:border-t md:border-[var(--papel)]/15 md:py-5",
                    i === actual
                      ? "text-[var(--papel)]"
                      : "text-[var(--papel)]/55 hover:text-[var(--papel)]/85"
                  )}
                >
                  <span className="flex items-baseline gap-2 md:gap-3">
                    <span className="tabular font-titular text-[13px] font-bold opacity-60">
                      0{i + 1}
                    </span>
                    <span className="font-titular text-[17px] font-extrabold tracking-[-0.02em] md:text-[24px]">
                      {paso.titulo}
                    </span>
                  </span>
                  <span className="mt-1 hidden text-[15px] leading-snug opacity-80 md:block md:pl-8">
                    {paso.detalle}
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[3px] overflow-hidden rounded-full bg-[var(--papel)]/15 md:hidden"
                  >
                    {i === actual ? (
                      <span
                        key={`${actual}-${fijada}`}
                        className={cn(
                          "block h-full w-full origin-left bg-[var(--accion-clara)]",
                          !fijada &&
                            "animate-[pestana-avanza_var(--cada)_linear] motion-reduce:animate-none"
                        )}
                        style={{ "--cada": `${CADA}ms` } as CSSProperties}
                      />
                    ) : null}
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-[15px] leading-snug text-[var(--papel)]/80 md:hidden">
            {T.demo.pasos[actual].detalle}
          </p>
        </div>
      </div>
    </section>
  )
}
