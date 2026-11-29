import * as React from "react"

import { Frambu } from "@/components/marca/frambu"
import type {
  ExpresionDeFrambu,
  FrambuVivo as Motor,
} from "@/components/marca/frambu-motor"
import { CAJA_FRAMBU, COLORES_DE_FRAMBU } from "@/lib/marca"
import { cn } from "@/lib/utils"

/**
 * Frambu vivo: el quieto de siempre (SVG del servidor, se ve al instante) y,
 * después, el motor (`frambu-motor.ts`), que lo reemplaza con un fundido en
 * el mismo lugar y tamaño. Sin motor con Reducir movimiento o ahorro de
 * datos: queda el quieto. Fuera de la vista, pausa su dibujo.
 *
 * `alListo` entrega el control para pedir expresiones (`pedir("feliz")`).
 */
export function FrambuVivo({
  lado,
  gestos = true,
  tinta,
  clave,
  className,
  alListo,
  sombra = true,
}: {
  /** Lado en píxeles: el motor necesita un tamaño fijo. */
  lado: number
  /** Acariciar, apretar y arrastrar. Sin ellos, solo mira y parpadea. */
  gestos?: boolean
  /** El color de los puntitos y las zetas, fuera del cuerpo. */
  tinta?: string
  clave?: string
  className?: string
  alListo?: (motor: Motor) => void
  /** La sombra en el piso. Sin ella en tamaños chicos, como el logo. */
  sombra?: boolean
}) {
  const caja = React.useRef<HTMLDivElement>(null)
  const [vivo, setVivo] = React.useState(false)
  const filtro = `frambu-piso-${React.useId().replace(/:/g, "")}`
  const listo = React.useRef(alListo)
  listo.current = alListo

  React.useEffect(() => {
    const contenedor = caja.current
    if (!contenedor) return
    const reducir = matchMedia("(prefers-reduced-motion: reduce)").matches
    const ahorro = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection?.saveData
    if (reducir || ahorro) return

    let motor: Motor | null = null
    let cancelado = false
    let mirar: IntersectionObserver | null = null
    import("@/components/marca/frambu-motor")
      .then(({ crearFrambuVivo }) =>
        crearFrambuVivo(contenedor, { lado: lado * 0.75, gestos, tinta })
      )
      .then((m) => {
        if (cancelado) return m.destruir()
        motor = m
        // El motor dibuja en la caja de 240 de BoopFace: este lugar y este
        // tamaño (0,75 del lado) lo dejan exactamente sobre el quieto.
        Object.assign(m.elemento.style, {
          position: "absolute",
          left: `${lado * 0.14}px`,
          top: `${lado * 0.17625}px`,
        })
        setVivo(true)
        listo.current?.(m)
        mirar = new IntersectionObserver(([e]) =>
          e.isIntersecting ? m.reanudar() : m.pausar()
        )
        mirar.observe(contenedor)
      })
      .catch((error) => {
        // Sin motor, queda el quieto: es un adorno.
        console.warn("[frambu] el motor no cargó:", error)
      })
    return () => {
      cancelado = true
      mirar?.disconnect()
      motor?.destruir()
    }
  }, [lado, gestos, tinta])

  return (
    <div
      ref={caja}
      className={cn("relative shrink-0 cursor-pointer touch-pan-y", className)}
      style={{ width: lado, height: lado }}
    >
      <Frambu
        clave={clave}
        conSombra={sombra}
        className={cn(
          "absolute inset-0 size-full transition-opacity duration-200",
          vivo && "opacity-0"
        )}
      />
      {/* La sombra en el piso, la misma del quieto: el motor no la dibuja. */}
      {sombra ? (
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${CAJA_FRAMBU} ${CAJA_FRAMBU}`}
          className={cn(
            "pointer-events-none absolute inset-0 size-full transition-opacity duration-200",
            vivo ? "opacity-100" : "opacity-0"
          )}
        >
          <filter id={filtro} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="4" />
          </filter>
          <ellipse
            cx="100"
            cy="184"
            rx="52"
            ry="7"
            fill={COLORES_DE_FRAMBU.tinta}
            opacity={0.1}
            filter={`url(#${filtro})`}
          />
        </svg>
      ) : null}
    </div>
  )
}

export type { ExpresionDeFrambu }
