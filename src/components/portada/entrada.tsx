import * as React from "react"
import { ArrowUpRight } from "lucide-react"

import { cn } from "@/lib/utils"
import type { FrambuVivo as Motor } from "@/components/marca/frambu-motor"
import { FrambuVivo } from "@/components/marca/frambu-vivo"
import { ENLACE_PROBAR } from "@/components/portada/datos"
import estilos from "@/components/portada/portada.module.css"
import { CON_MOVIMIENTO, gsap, useGSAP } from "@/components/portada/gsap"
import { useTextosPortada } from "@/components/portada/textos"

/**
 * La entrada: un titular corto con la mascota adentro de la frase y el botón.
 * Justo debajo sube la franja oscura que cuenta cómo funciona. Al llegar, el
 * grano cae a su lugar y después le cae el sombrero encima; sigue el puntero,
 * se aplasta al tocarlo y se pone feliz cuando vas a pedir la demo. Sin
 * movimiento pedido, está quieto.
 */
export function Entrada() {
  const raiz = React.useRef<HTMLElement>(null)
  const T = useTextosPortada()
  const frambu = React.useRef<Motor | null>(null)
  // La entrada espera al motor para soltar el sombrero aparte.
  const alLlegarElMotor = React.useRef<(() => void) | null>(null)

  // Al llegar: el grano aparece cayendo en su lugar del titular, se aplasta y
  // rebota; después le cae el sombrero, que rebota en la cabeza, y guiña.
  useGSAP(
    (_, contextSafe) => {
      const mm = gsap.matchMedia()
      mm.add(CON_MOVIMIENTO, () => {
        const viajero = raiz.current?.querySelector(".js-frambu-viaja")
        if (!viajero || !contextSafe) return
        let empezo = false
        const entrar = contextSafe(() => {
          if (empezo) return
          empezo = true
          alLlegarElMotor.current = null
          gsap
            .timeline({ delay: 0.2 })
            // Sin motor (no cargó a tiempo), el sombrero cae pegado: es el quieto.
            .add(
              () => frambu.current?.soltarSombrero({ alto: 170, demora: 700 }),
              0,
            )
            .set(viajero, { transformOrigin: "50% 90%" })
            .fromTo(
              viajero,
              { y: -70, scaleX: 0.84, scaleY: 1.2 },
              { y: 0, duration: 0.55, ease: "power3.in" },
            )
            .fromTo(
              viajero,
              { opacity: 0 },
              { opacity: 1, duration: 0.3, ease: "none" },
              "<",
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
            .add(() => frambu.current?.pedir("guino"), 1.25)
        })
        if (frambu.current) entrar()
        else {
          alLlegarElMotor.current = entrar
          // Si el motor tarda (o no viene, con ahorro de datos), entra igual.
          const espera = window.setTimeout(entrar, 1500)
          return () => window.clearTimeout(espera)
        }
      })
    },
    { scope: raiz },
  )

  return (
    <section
      ref={raiz}
      id="entrada"
      className="relative mx-auto max-w-[1280px] px-6 pt-28 pb-10 text-center md:pt-32 md:pb-12"
    >
      {/* Quechua, aymara y guaraní: borradores sin revisar, y se dice. */}
      {T.borrador ? (
        <p className="mx-auto mb-5 w-fit max-w-full rounded-full bg-[var(--resaltador)] px-4 py-1.5 text-[13.5px] text-[var(--tinta)]">
          {T.borrador}
        </p>
      ) : null}
      <h1
        className={cn(
          estilos.titular,
          "mx-auto max-w-[15ch] text-[clamp(2.6rem,7vw,5.6rem)]",
        )}
      >
        {T.entrada.antes ? <>{T.entrada.antes} </> : null}
        {/* Soyi va en la frase, del alto de una letra y un poco más. El
            motor necesita un tamaño fijo: se escala con el titular. */}
        <span
          id="frambu-entrada"
          className="js-frambu-viaja relative inline-block size-[1.15em] align-[-0.06em] motion-safe:opacity-0"
        >
          <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 scale-[0.42] md:scale-[0.53] lg:scale-[0.71] xl:scale-[0.88]">
            {/* El grano con su sombrero no está centrado en la caja de 200:
                tira a la derecha y abajo. Se corre para que quede al medio. */}
            <FrambuVivo
              lado={160}
              clave="entrada"
              className="-translate-x-[5.5%] -translate-y-[3%]"
              alListo={(m) => {
                frambu.current = m
                alLlegarElMotor.current?.()
              }}
            />
          </span>
        </span>{" "}
        {T.entrada.despues}{" "}
        {/* La frase clave no se corta, salvo que sea larga (en quechua no entra en el celular). */}
        <span className={cn("text-[var(--accion)]", T.entrada.clave.length <= 16 && "whitespace-nowrap")}>
          {T.entrada.clave}
        </span>
      </h1>
      <p className="mx-auto mt-5 max-w-[40ch] text-[17px] leading-relaxed text-[var(--tinta)]/70 md:mt-7 md:text-[18px]">
        {T.entrada.bajada}
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-x-7 gap-y-1 md:mt-9">
        <a
          href={ENLACE_PROBAR}
          className={estilos.boton}
          onPointerEnter={() => frambu.current?.pedir("feliz")}
          onFocus={() => frambu.current?.pedir("feliz")}
        >
          {T.pedirDemo}
          <ArrowUpRight aria-hidden="true" className="size-4" />
        </a>
        <a href="#como-funciona" className={estilos.enlace}>
          {T.entrada.verComo}
        </a>
      </div>
    </section>
  )
}
