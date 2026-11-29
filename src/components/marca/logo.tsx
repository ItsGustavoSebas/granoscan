import { Frambu } from "@/components/marca/frambu"
import type { VarianteDeFrambu } from "@/lib/marca"
import { cn } from "@/lib/utils"

/**
 * El símbolo de GranoScan: el grano de soya con sombrero.
 *
 * El grano va con su tratamiento de papel troquelado por defecto; el sticker
 * queda para las piezas sueltas. El nombre sigue siendo texto vivo, así que
 * toma la letra y el tamaño de donde se ponga.
 */
export function Simbolo({
  className,
  titulo,
  variante = "papel",
  clave = "logo",
}: {
  className?: string
  /** Si va solo, sin el nombre al lado: lo que lee un lector de pantalla. */
  titulo?: string
  /** `papel` para la marca; `sticker` para usos sueltos. */
  variante?: VarianteDeFrambu
  /** Para repetir el símbolo sin chocar los ids del SVG. */
  clave?: string
}) {
  return (
    <Frambu
      variante={variante}
      clave={clave}
      titulo={titulo}
      className={cn("size-6 shrink-0", className)}
    />
  )
}

/**
 * El símbolo y el nombre. El nombre es texto vivo y toma la letra y el tamaño
 * de donde se ponga; el símbolo crece con él.
 */
export function Logo({
  className,
  variante = "papel",
  clave,
}: {
  className?: string
  variante?: VarianteDeFrambu
  /** Para repetir el logo sin chocar los ids del SVG. */
  clave?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-[0.36em] font-titular font-extrabold tracking-[-0.02em]",
        className
      )}
    >
      <Simbolo variante={variante} clave={clave} className="size-[1.4em]" />
      GranoScan
    </span>
  )
}
