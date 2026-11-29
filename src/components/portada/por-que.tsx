import { useRef } from "react"
import { Check } from "lucide-react"

import { cn } from "@/lib/utils"
import { MUESTRA } from "@/components/portada/datos"
import { BarrasPorClase, Bandeja, CodigoQR } from "@/components/portada/pantallas"
import estilos from "@/components/portada/portada.module.css"
import { useMovimiento } from "@/components/portada/secciones"
import { gsap } from "@/components/portada/gsap"

const formato = (n: number) =>
  n.toLocaleString("es-BO", { minimumFractionDigits: 1, maximumFractionDigits: 1 })

/**
 * "Por qué": lo que hoy se decide a ojo y no deja rastro, contra la boleta de
 * GranoScan. A la izquierda, el titular; a la derecha, la foto de la muestra y
 * la boleta con su talón y su sello, que se estampa al llegar.
 */
export function PorQue() {
  const raiz = useRef<HTMLElement>(null)
  useMovimiento(raiz, () => {
    const q = gsap.utils.selector(raiz)
    gsap.from(q(".js-sello"), {
      scale: 2.4,
      opacity: 0,
      duration: 0.5,
      ease: "back.out(2)",
      delay: 0.6,
      scrollTrigger: { trigger: raiz.current, start: "top 55%" },
    })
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
            <span className="whitespace-nowrap text-[var(--accion)]">
              todos los turnos.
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
                <span
                  aria-hidden="true"
                  className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-[var(--accion-suave)] text-[var(--accion)]"
                >
                  <Check className="size-3.5" strokeWidth={2.6} />
                </span>
                {linea}
              </li>
            ))}
          </ul>
        </div>

        {/* La escena: la foto de la muestra y la boleta. */}
        <div className="relative mx-auto h-[540px] w-full max-w-[360px] sm:max-w-[440px] lg:h-[580px]">
          <figure className="js-profundo absolute top-[3%] left-[4%] w-[44%] rotate-[-2deg] rounded-[14px] border border-[var(--regla)] bg-[var(--hoja)] p-2 pb-2.5 shadow-[var(--sombra-cuaderno)] sm:w-[48%]" data-vel="0.25">
            <Bandeja marcar className="rounded-[8px]" />
            <figcaption className="mt-2 px-0.5 text-[12px] text-[var(--tinta)]/70">
              Foto de la muestra
            </figcaption>
          </figure>

          <div
            className="js-profundo absolute right-[2%] bottom-[2%] w-[72%] rotate-[1deg] rounded-[20px] border border-[var(--regla)] bg-[var(--hoja)] shadow-[0_24px_50px_-28px_rgb(20_35_27/0.45)]"
            data-vel="0.5"
          >
            <div className="relative p-4">
              <p className="pr-24 text-[12.5px] text-[var(--tinta)]/65">
                Boleta · {MUESTRA.fecha} · {MUESTRA.hora}
              </p>
              <p className="font-titular text-[22px] font-extrabold tracking-[-0.02em]">
                {MUESTRA.placa}
              </p>
              <span className="js-sello pieza-sello absolute top-4 right-4 border-[var(--accion)] text-[var(--accion)]">
                Aceptada
              </span>
              <BarrasPorClase className="mt-3" />
            </div>
            <div className="flex items-center gap-3 border-t border-dashed border-[var(--tinta)]/25 p-4">
              <CodigoQR className="size-16 shrink-0" />
              <div>
                <p className="text-[12.5px] text-[var(--tinta)]/65">Descuento</p>
                <p className="font-titular text-[30px] leading-none font-extrabold tracking-[-0.04em] tabular">
                  {formato(MUESTRA.descuento)} %
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
