import {
  CAJA_FRAMBU,
  COLORES_DE_FRAMBU as C,
  FRAMBU_SILUETA,
  FRAMBU_OJOS,
  VARIANTES_DE_FRAMBU,
  bordeDelSombrero,
  detallesDelGrano,
  dibujoDelSombrero,
  type VarianteDeFrambu,
} from "@/lib/marca"
import { cn } from "@/lib/utils"

/**
 * Frambu quieto: el grano de soya con sombrero de GranoScan.
 *
 * Dos variantes: `papel` (borde de papel, derecho) y `sticker` (borde más
 * ancho, sombra suave e inclinación). Es la marca: `Simbolo` la usa como
 * símbolo y `Logo` la pone junto al nombre. El dibujo sale de `lib/marca.ts`,
 * el mismo que viste al motor.
 *
 * Si repites la misma variante en una página, pásale una `clave` distinta
 * (un slug): los recortes y los filtros se referencian por id.
 */
export function Frambu({
  variante = "papel",
  clave,
  className,
  titulo,
  conSombra = true,
}: {
  variante?: VarianteDeFrambu
  /** Para repetir la misma variante sin chocar los ids del SVG. */
  clave?: string
  className?: string
  /** Si va solo, sin texto al lado: lo que lee un lector de pantalla. */
  titulo?: string
  /** La sombra en el piso. Sin ella en tamaños chicos, como el logo. */
  conSombra?: boolean
}) {
  const base = `frambu-${clave ?? variante}`
  const grano = `${base}-grano`
  const suave = `${base}-suave`
  const v = VARIANTES_DE_FRAMBU[variante]
  const sticker = variante === "sticker"

  return (
    <svg
      viewBox={`0 0 ${CAJA_FRAMBU} ${CAJA_FRAMBU}`}
      role={titulo ? "img" : undefined}
      aria-label={titulo}
      aria-hidden={titulo ? undefined : true}
      className={cn("size-12 shrink-0", className)}
    >
      <defs>
        <clipPath id={grano}>
          <Granos />
        </clipPath>
        <filter id={suave} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>

      <g transform={`rotate(${v.rotacion} 100 100)`}>
        {conSombra || sticker ? (
          <ellipse
            cx="100"
            cy="184"
            rx="52"
            ry="7"
            fill={C.tinta}
            opacity={sticker ? 0.12 : 0.1}
            filter={`url(#${suave})`}
          />
        ) : null}
        {/* Detrás, el borde de papel del grano y del sombrero juntos. */}
        <g
          fill={C.hoja}
          stroke={C.hoja}
          strokeWidth={v.borde}
          strokeLinejoin="round"
        >
          <Granos />
        </g>
        <g dangerouslySetInnerHTML={{ __html: bordeDelSombrero(v.borde) }} />
        <g fill={C.senal}>
          <Granos />
        </g>
        <g
          clipPath={`url(#${grano})`}
          dangerouslySetInnerHTML={{ __html: detallesDelGrano() }}
        />
        <g fill={C.ojos}>
          {FRAMBU_OJOS.map((ojo) => (
            <rect
              key={ojo.x}
              x={ojo.x}
              y={ojo.y}
              width={ojo.ancho}
              height={ojo.alto}
              rx={ojo.radio}
            />
          ))}
        </g>
        <g dangerouslySetInnerHTML={{ __html: dibujoDelSombrero(base) }} />
      </g>
    </svg>
  )
}

/** La silueta del grano. */
function Granos() {
  return <path d={FRAMBU_SILUETA} />
}
