import * as React from "react"

import type { FrambuVivo as Motor } from "@/components/marca/frambu-motor"
import { FrambuVivo } from "@/components/marca/frambu-vivo"
import { cn } from "@/lib/utils"

/**
 * El logo con Frambu vivo: mira el puntero, parpadea y hace boop al pasar.
 * Sin gestos de la mano, porque va dentro de un enlace. Solo para la
 * cabecera de la portada; el resto de GranoScan usa `Logo`, quieto.
 *
 * Con `conFrambu` en falso queda solo el nombre: la portada lo usa mientras
 * el Frambu grande está a la vista, para que nunca haya dos.
 */
export function LogoVivo({
  className,
  conFrambu = true,
  hueco = false,
}: {
  className?: string
  conFrambu?: boolean
  /** Guarda el lugar de Frambu sin mostrarlo: otro Frambu está por entrar o salir de ahí. */
  hueco?: boolean
}) {
  const frambu = React.useRef<Motor | null>(null)
  // Al salir del hueco, el Frambu que llega ya está en su lugar: aparece de
  // golpe, sin fundido, para que no se vean dos.
  const veniaDeHueco = React.useRef(false)
  const deGolpe = veniaDeHueco.current && !hueco
  React.useEffect(() => {
    veniaDeHueco.current = hueco
  }, [hueco])
  return (
    <span
      className={cn(
        "inline-flex items-center gap-[0.36em] font-titular font-extrabold tracking-[-0.02em]",
        className
      )}
      onPointerEnter={() => frambu.current?.pedir("boop")}
    >
      <span
        className={cn(
          "-mr-[0.36em] inline-flex overflow-hidden transition-[width,opacity,margin] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none",
          (hueco || deGolpe) && "transition-none",
          hueco
            ? "mr-0 w-[34px] opacity-0"
            : conFrambu
              ? "mr-0 w-[34px] opacity-100"
              : "w-0 opacity-0"
        )}
      >
        <FrambuVivo
          lado={34}
          gestos={false}
          sombra={false}
          clave="logo-vivo"
          alListo={(m) => {
            frambu.current = m
          }}
        />
      </span>
      GranoScan
    </span>
  )
}
