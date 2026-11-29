import { useRef } from "react"

import { cn } from "@/lib/utils"
import { MUESTRA } from "@/components/portada/datos"
import { BarrasPorClase, Bandeja, CodigoQR } from "@/components/portada/pantallas"
import estilos from "@/components/portada/portada.module.css"
import { useMovimiento } from "@/components/portada/secciones"
import {
  Circulo,
  prepararTrazos,
  Subrayado,
  Tachon,
  Visto,
} from "@/components/portada/trazos"
import { gsap } from "@/components/portada/gsap"

const formato = (n: number) =>
  n.toLocaleString("es-BO", { minimumFractionDigits: 1, maximumFractionDigits: 1 })

/** Las dudas de siempre en la recepción, escritas a mano. Se tachan al llegar. */
const DUDAS = [
  { texto: "¿quién la midió?", className: "top-[1%] left-0 rotate-[-5deg]" },
  { texto: "¿y la foto?", className: "bottom-[20%] left-0 rotate-[4deg]" },
  { texto: "¿con qué tabla?", className: "top-[8%] right-0 rotate-[3deg]" },
]

/**
 * "Por qué": lo que hoy se decide a ojo y no deja rastro, contra la boleta de
 * GranoScan. A la izquierda, el titular; a la derecha, la escena del cuaderno:
 * la polaroid de la muestra, la boleta con su talón y su sello, y las dudas de
 * la fila en notas pegadas que se tachan cuando la boleta llega.
 */
export function PorQue() {
  const raiz = useRef<HTMLElement>(null)
  useMovimiento(raiz, () => {
    const q = gsap.utils.selector(raiz)
    const tachones = raiz.current ? prepararTrazos(raiz.current, ".js-tachon") : []
    gsap
      .timeline({ scrollTrigger: { trigger: raiz.current, start: "top 55%" } })
      .from(q(".js-sello"), {
        scale: 2.4,
        opacity: 0,
        duration: 0.5,
        ease: "back.out(2)",
        delay: 0.6,
      })
      .to(tachones, { strokeDashoffset: 0, duration: 0.35, stagger: 0.2 }, "+=0.1")
  })

  return (
    <section
      ref={raiz}
      id="por-que"
      className="mx-auto max-w-[1280px] scroll-mt-20 px-6 py-14 lg:px-10 lg:py-20"
    >
      <div className="grid items-center gap-14 lg:grid-cols-[0.95fr_1.05fr] lg:gap-20">
        <div>
          <h2
            className={cn(
              estilos.titular,
              "js-sube max-w-[16ch] text-[clamp(2.1rem,3.6vw,3.3rem)]"
            )}
          >
            El mismo criterio en{" "}
            <span className="relative inline-block whitespace-nowrap">
              todos los turnos.
              <Subrayado className="absolute -bottom-[0.16em] left-0 h-[0.26em] w-full" />
            </span>
          </h2>
          <p className="js-sube mt-5 max-w-[46ch] text-[17px] leading-relaxed text-[var(--tinta)]/70">
            Hoy el descuento depende del ojo de quien recibe, y no queda nada que
            lo respalde. Con GranoScan, cada recepción se mide igual y deja{" "}
            <span className={estilos.resaltado}>foto, conteo, fecha y hora</span>.
          </p>
          <ul className="js-sube mt-8 max-w-[46ch] border-b border-[var(--regla)]">
            {[
              "Auditas a tu personal con la foto de cada muestra.",
              "Respondes un reclamo con la boleta, no de memoria.",
              "Ves la calidad por proveedor y por recibidor.",
            ].map((linea) => (
              <li
                key={linea}
                className="flex items-start gap-3 border-t border-[var(--regla)] py-4 text-[16.5px]"
              >
                <Visto className="mt-1 h-5 w-6 shrink-0" />
                {linea}
              </li>
            ))}
          </ul>
        </div>

        {/* La escena: la polaroid, la boleta y las dudas. */}
        <div className="relative mx-auto h-[580px] w-full max-w-[360px] sm:max-w-[440px] lg:h-[580px]">
          <div className="js-profundo absolute top-[5%] left-[8%] w-[40%] sm:w-[46%] rotate-[-6deg] bg-white p-2 pb-8 shadow-[var(--sombra-cuaderno)]" data-vel="0.25">
            <Bandeja marcar />
            <p className={cn(estilos.mano, "mt-1.5 text-center text-[17px] text-[var(--tinta)]")}>
              {MUESTRA.placa}
            </p>
          </div>

          <div
            className="js-profundo absolute right-[2%] bottom-[2%] w-[72%] rotate-[2deg] rounded-[20px] border border-[var(--regla)] bg-[var(--hoja)] shadow-[0_24px_50px_-28px_rgb(29_28_26/0.45)]"
            data-vel="0.5"
          >
            <div className="relative p-4">
              <p className="pr-24 text-[12.5px] text-[var(--tinta)]/65">
                Boleta · {MUESTRA.fecha} · {MUESTRA.hora}
              </p>
              <p className="font-titular text-[22px] font-extrabold tracking-[-0.02em]">
                {MUESTRA.placa}
              </p>
              <span className="js-sello pieza-sello absolute top-4 right-4 border-[var(--tinta)] text-[var(--tinta)]">
                Aceptada
              </span>
              <BarrasPorClase className="mt-3" />
            </div>
            <div className="flex items-center gap-3 border-t border-dashed border-[var(--tinta)]/25 p-4">
              <CodigoQR className="size-16 shrink-0" />
              <div>
                <p className="text-[12.5px] text-[var(--tinta)]/65">Descuento</p>
                <p className="relative inline-block font-titular text-[30px] leading-none font-extrabold tracking-[-0.04em] tabular">
                  {formato(MUESTRA.descuento)} %
                  <Circulo className="absolute -inset-x-3 -inset-y-2 h-[calc(100%+16px)] w-[calc(100%+24px)]" />
                </p>
              </div>
            </div>
          </div>

          {DUDAS.map((duda) => (
            <span
              key={duda.texto}
              className={cn(
                "js-vaiven absolute z-10 bg-[var(--resaltador)] px-3 py-2 shadow-[var(--sombra-cuaderno)]",
                duda.className
              )}
            >
              <span className={cn(estilos.mano, "relative block text-[19px] text-[var(--tinta)]")}>
                {duda.texto}
                <Tachon className="absolute top-1/2 left-0 h-[0.5em] w-full -translate-y-1/2" />
              </span>
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
