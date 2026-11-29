import { useRef, type RefObject } from "react"
import { ArrowUpRight, Plus } from "lucide-react"

import { cn } from "@/lib/utils"
import { Logo } from "@/components/marca/logo"
import { FrambuVivo } from "@/components/marca/frambu-vivo"
import { CONTACTO, PREGUNTAS } from "@/components/portada/datos"
import estilos from "@/components/portada/portada.module.css"
import { prepararTrazos, Subrayado } from "@/components/portada/trazos"
import { CON_MOVIMIENTO, gsap, useGSAP } from "@/components/portada/gsap"

/**
 * El movimiento común de las secciones: lo que flota se mece a su ritmo
 * (`js-vaiven`), cada capa sube a su velocidad con el scroll (`js-profundo`
 * con `data-vel`), lo que entra aparece (`js-sube`) y los trazos se dibujan.
 */
export function useMovimiento(
  raiz: RefObject<HTMLElement | null>,
  extra?: () => void
) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(CON_MOVIMIENTO, () => {
        const q = gsap.utils.selector(raiz)
        // No toda sección tiene trazos: sin ellos, GSAP avisaba en la consola.
        const trazos = prepararTrazos(raiz.current!)
        if (trazos.length) {
          gsap.to(trazos, {
            strokeDashoffset: 0,
            duration: 0.7,
            ease: "power2.out",
            stagger: 0.1,
            scrollTrigger: { trigger: raiz.current, start: "top 65%" },
          })
        }
        gsap.from(q(".js-sube"), {
          y: 30,
          opacity: 0,
          duration: 0.9,
          ease: "expo.out",
          stagger: 0.07,
          scrollTrigger: { trigger: raiz.current, start: "top 78%" },
        })
        q(".js-vaiven").forEach((el, i) => {
          gsap.to(el, {
            y: i % 2 ? 12 : -12,
            rotate: i % 2 ? 1.5 : -1.5,
            duration: 2.8 + (i % 4) * 0.5,
            ease: "sine.inOut",
            repeat: 5,
            yoyo: true,
          })
        })
        q(".js-profundo").forEach((el) => {
          const vel = Number(el.dataset.vel ?? 1)
          gsap.fromTo(
            el,
            { y: 120 * vel },
            {
              y: -120 * vel,
              ease: "none",
              scrollTrigger: {
                trigger: raiz.current,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            }
          )
        })
        extra?.()
      })
    },
    { scope: raiz }
  )
}

const TITULO_DE_SECCION = "text-[clamp(2.1rem,3.6vw,3.3rem)]"

export function Preguntas() {
  return (
    <section
      id="preguntas"
      className="mx-auto max-w-[1280px] scroll-mt-20 px-6 py-14 lg:px-10 lg:py-20"
    >
      <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        {/* En la PC el titular acompaña mientras se leen las preguntas. */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2
            className={cn(estilos.titular, "max-w-[16ch]", TITULO_DE_SECCION)}
          >
            Lo que pregunta primero un jefe de acopio.
          </h2>
        </div>
        <div className="border-b border-[var(--regla)]">
          {PREGUNTAS.map((pregunta) => (
            <details
              key={pregunta.p}
              className="group border-t border-[var(--regla)] [&_summary::-webkit-details-marker]:hidden"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[18px] font-semibold">
                {pregunta.p}
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-[var(--regla)] transition-[transform,background-color,color] duration-300 group-open:rotate-45 group-open:bg-[var(--boli)] group-open:text-white">
                  <Plus aria-hidden="true" className="size-4" />
                </span>
              </summary>
              <p className="max-w-[64ch] pb-6 text-[16.5px] leading-relaxed text-[var(--tinta)]/65">
                {pregunta.r}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Cierre() {
  const raiz = useRef<HTMLElement>(null)
  useMovimiento(raiz)

  return (
    <footer ref={raiz} id="contacto" className="scroll-mt-20">
      {/* El cierre, en la misma tinta de la franja de arriba: la página termina
          como la abre. Frambu y el subrayado en frambuesa resaltan sobre lo oscuro. */}
      <div className="mx-2 flex flex-col items-center rounded-[28px] bg-[var(--tinta)] px-6 pt-14 pb-16 text-center text-[var(--papel)] md:mx-4 md:rounded-[40px] lg:pt-16 lg:pb-20">
        <FrambuVivo
          lado={150}
          tinta="#fdfcf9"
          clave="cierre"
          alListo={(m) => m.pedir("corazon", { sinFin: true })}
        />
        <h2
          className={cn(
            estilos.titular,
            "js-sube mt-2 max-w-[18ch] text-[clamp(2.4rem,5vw,4.4rem)] text-[var(--papel)]"
          )}
        >
          <span className="block text-balance">Cada camión, con su foto.</span>
          <span>
            Cada descuento,{" "}
            <span className="relative inline-block whitespace-nowrap">
              con respaldo.
              <Subrayado
                grosor={3}
                className="absolute -bottom-[0.12em] left-0 h-[0.24em] w-full"
              />
            </span>
          </span>
        </h2>
        <div className="js-sube mt-10 flex flex-col items-center gap-4">
          {CONTACTO ? (
            <a
              href={CONTACTO.href}
              className={cn(
                estilos.boton,
                "min-h-14 !bg-[var(--hoja)] px-8 text-base !text-[var(--tinta)] hover:!bg-white"
              )}
            >
              {CONTACTO.texto}
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </a>
          ) : null}
          <p className="max-w-[44ch] text-[14.5px] text-[var(--papel)]/75">
            Buscamos un acopio de Santa Cruz para probarlo durante una cosecha,
            sin costo.
          </p>
        </div>
      </div>
      <div className="mx-auto mt-2 max-w-[1280px] px-6 py-8 lg:px-10">
        <div className="flex flex-col gap-3 text-[14px] text-[var(--tinta)]/70 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-8">
          <Logo className="text-lg text-[var(--tinta)]" />
          <span className="sm:flex-1">
            Santa Cruz, Bolivia · National Tech Hackathon Bolivia 2026
          </span>
        </div>
        <p className="mt-4 max-w-[90ch] text-[12.5px] text-[var(--tinta)]/65">
          Las pantallas son de un prototipo. La muestra, sus porcentajes, el
          descuento, las placas y el productor son de ejemplo. GranoScan no
          reemplaza el calado ni la medición de humedad. Frambu se mueve con{" "}
          <a
            href="/licencias/boopface.txt"
            className="underline underline-offset-2 hover:text-[var(--tinta)]"
          >
            BoopFace
          </a>{" "}
          (MIT, © 2026 CX ART Lab).
        </p>
      </div>
    </footer>
  )
}
