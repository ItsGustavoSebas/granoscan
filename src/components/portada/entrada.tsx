import * as React from "react"
import { ArrowUpRight } from "lucide-react"

import { cn } from "@/lib/utils"
import type { FrambuVivo as Motor } from "@/components/marca/frambu-motor"
import { FrambuVivo } from "@/components/marca/frambu-vivo"
import { ENLACE_PROBAR } from "@/components/portada/datos"
import estilos from "@/components/portada/portada.module.css"
import { CON_MOVIMIENTO, gsap, useGSAP } from "@/components/portada/gsap"

/**
 * La entrada: un titular corto con Frambu adentro de la frase y el botón.
 * Justo debajo sube la franja oscura que cuenta cómo funciona. Frambu cae a su
 * lugar al llegar, sigue el puntero, se aplasta al tocarlo y se pone feliz
 * cuando vas a pedir la demo. Sin movimiento pedido, está quieto.
 */
export function Entrada() {
  const raiz = React.useRef<HTMLElement>(null)
  const frambu = React.useRef<Motor | null>(null)

  // Al llegar: aparece cayendo en su lugar del titular, se aplasta, rebota y
  // guiña.
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(CON_MOVIMIENTO, () => {
        const viajero = raiz.current?.querySelector(".js-frambu-viaja")
        if (!viajero) return
        gsap
          .timeline({ delay: 0.2 })
          .set(viajero, { transformOrigin: "50% 90%" })
          .fromTo(
            viajero,
            { y: -70, scaleX: 0.84, scaleY: 1.2 },
            { y: 0, duration: 0.55, ease: "power3.in" }
          )
          .fromTo(
            viajero,
            { opacity: 0 },
            { opacity: 1, duration: 0.3, ease: "none" },
            "<"
          )
          .to(viajero, {
            scaleX: 1.3,
            scaleY: 0.72,
            duration: 0.08,
            ease: "power2.out",
          })
          .to(viajero, {
            y: -14,
            scaleX: 0.92,
            scaleY: 1.1,
            duration: 0.16,
            ease: "power2.out",
          })
          .to(viajero, {
            y: 0,
            scaleX: 1.1,
            scaleY: 0.92,
            duration: 0.14,
            ease: "power2.in",
          })
          .to(viajero, {
            scaleX: 1,
            scaleY: 1,
            duration: 0.9,
            ease: "elastic.out(1.2, 0.28)",
          })
          .add(() => frambu.current?.pedir("guino"), "-=0.8")
      })
    },
    { scope: raiz }
  )

  return (
    <section
      ref={raiz}
      id="entrada"
      className="relative mx-auto max-w-[1280px] px-6 pt-28 pb-10 text-center md:pt-32 md:pb-12"
    >
      <p className="mb-5 text-[15px] font-medium text-[var(--accion)] md:mb-7 md:text-[16px]">
        Para acopios, industrias aceiteras y cooperativas
      </p>
      <h1
        className={cn(
          estilos.titular,
          "mx-auto max-w-[15ch] text-[clamp(2.6rem,7vw,5.6rem)]"
        )}
      >
        Tu{" "}
        {/* Frambu va en la frase, del alto de una letra y un poco más. El
            motor necesita un tamaño fijo: se escala con el titular. */}
        <span
          id="frambu-entrada"
          className="js-frambu-viaja relative inline-block size-[1.15em] align-[-0.22em] motion-safe:opacity-0"
        >
          <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 scale-[0.46] md:scale-[0.58] lg:scale-[0.77] xl:scale-[0.96]">
            <FrambuVivo
              lado={160}
              clave="entrada"
              alListo={(m) => {
                frambu.current = m
              }}
            />
          </span>
        </span>{" "}
        recepción de soya, medida{" "}
        <span className="whitespace-nowrap text-[var(--accion)]">
          con una foto.
        </span>
      </h1>
      <p className="mx-auto mt-5 max-w-[40ch] text-[17px] leading-relaxed text-[var(--tinta)]/70 md:mt-7 md:text-[18px]">
        El recibidor fotografía la muestra y GranoScan cuenta el grano sano,
        quebrado, dañado, verde y la impureza. Con el descuento, la boleta y su
        respaldo.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-x-7 gap-y-1 md:mt-9">
        <a
          href={ENLACE_PROBAR}
          className={estilos.boton}
          onPointerEnter={() => frambu.current?.pedir("feliz")}
          onFocus={() => frambu.current?.pedir("feliz")}
        >
          Pedir una demo
          <ArrowUpRight aria-hidden="true" className="size-4" />
        </a>
        <a href="#como-funciona" className={estilos.enlace}>
          Ver cómo funciona
        </a>
      </div>
    </section>
  )
}
