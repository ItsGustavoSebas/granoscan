import {
  CAJA_FRAMBU,
  COLORES_DE_FRAMBU as C,
  FRAMBU_BRILLOS,
  FRAMBU_GRANOS,
  FRAMBU_HOJAS,
  FRAMBU_OJOS,
  FRAMBU_TALLO,
  FRAMBU_VOLUMEN,
  VARIANTES_DE_FRAMBU,
  type VarianteDeFrambu,
} from "@/lib/marca"
import { cn } from "@/lib/utils"

/**
 * Frambu, la frambuesa de GranoScan.
 *
 * Dos variantes: `papel` (troquelado, con capa oscura y borde de papel) y
 * `sticker` (borde blanco, sombra suave e inclinación). Es la marca de GranoScan:
 * `Simbolo` la usa como símbolo y `Logo` la pone junto al nombre.
 *
 * Si repites la misma variante en una página, pásale una `clave` distinta
 * (un slug): los `clipPath` y los filtros se referencian por id.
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
  const base = clave ?? variante
  const clip = `frambu-${base}-cuerpo`
  const suave = `frambu-${base}-suave`
  const sombra = `frambu-${base}-sombra`
  const v = VARIANTES_DE_FRAMBU[variante]

  return (
    <svg
      viewBox={`0 0 ${CAJA_FRAMBU} ${CAJA_FRAMBU}`}
      role={titulo ? "img" : undefined}
      aria-label={titulo}
      aria-hidden={titulo ? undefined : true}
      className={cn("size-12 shrink-0", className)}
    >
      <defs>
        <clipPath id={clip}>
          {FRAMBU_GRANOS.map((grano) => (
            <circle
              key={`${grano.cx}-${grano.cy}`}
              cx={grano.cx}
              cy={grano.cy}
              r={grano.r}
            />
          ))}
        </clipPath>
        <filter id={suave} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <filter id={sombra} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>

      {variante === "papel" ? (
        <Papel borde={v.borde} suave={suave} conSombra={conSombra} />
      ) : (
        <Sticker
          borde={v.borde}
          clip={clip}
          suave={suave}
          sombra={sombra}
          rotacion={v.rotacion}
        />
      )}
    </svg>
  )
}

/**
 * La variante de papel: borde de papel, el cuerpo con un punto de brillo y
 * las hojas. Igual al Frambu vivo (`frambu-motor.ts`).
 */
function Papel({
  borde,
  suave,
  conSombra,
}: {
  borde: number
  suave: string
  conSombra: boolean
}) {
  return (
    <>
      {conSombra ? (
        <ellipse
          cx="100"
          cy="184"
          rx="52"
          ry="7"
          fill={C.tinta}
          opacity={0.1}
          filter={`url(#${suave})`}
        />
      ) : null}
      <g fill={C.hoja} stroke={C.hoja} strokeWidth={borde}>
        <Granos />
      </g>
      <g fill={C.senal}>
        <Granos />
      </g>
      <g fill={C.brillo}>
        {FRAMBU_VOLUMEN.puntos.map((punto) => (
          <circle key={`${punto.cx}-${punto.cy}`} {...punto} />
        ))}
      </g>
      <g fill={C.hoja} stroke={C.hoja} strokeWidth={borde - 2}>
        <Hojas />
      </g>
      <path
        d={FRAMBU_TALLO}
        fill="none"
        stroke={C.tinta}
        strokeWidth={5}
        strokeLinecap="round"
      />
      <g fill={C.tinta}>
        <Hojas />
      </g>
      <Ojos />
    </>
  )
}

/** La variante de sticker: borde blanco, volumen suave y una inclinación. */
function Sticker({
  borde,
  clip,
  suave,
  sombra,
  rotacion,
}: {
  borde: number
  clip: string
  suave: string
  sombra: string
  rotacion: number
}) {
  return (
    <g transform={`rotate(${rotacion} 100 100)`}>
      <ellipse
        cx="104"
        cy="178"
        rx="54"
        ry="8"
        fill={C.tinta}
        opacity={0.12}
        filter={`url(#${suave})`}
      />
      <g fill={C.hoja} stroke={C.hoja} strokeWidth={borde}>
        <Granos />
      </g>
      <g fill={C.hoja} stroke={C.hoja} strokeWidth={borde - 2}>
        <Hojas />
      </g>
      <g fill={C.senal}>
        <Granos />
      </g>
      <g clipPath={`url(#${clip})`}>
        <ellipse
          cx="136"
          cy="150"
          rx="78"
          ry="62"
          fill={C.senalAlta}
          filter={`url(#${sombra})`}
        />
        <ellipse
          cx="70"
          cy="76"
          rx="48"
          ry="38"
          fill={C.clara}
          opacity={0.45}
          filter={`url(#${sombra})`}
        />
      </g>
      <g fill="none" stroke={C.costura} strokeWidth={2} opacity={0.2}>
        <Granos />
      </g>
      <g fill={C.brillo} opacity={0.5}>
        {FRAMBU_BRILLOS.map((brillo) => (
          <circle
            key={`${brillo.cx}-${brillo.cy}`}
            cx={brillo.cx}
            cy={brillo.cy}
            r={brillo.r}
          />
        ))}
      </g>
      <path
        d={FRAMBU_TALLO}
        fill="none"
        stroke={C.tinta}
        strokeWidth={5}
        strokeLinecap="round"
      />
      <g fill={C.tinta}>
        <Hojas />
      </g>
      <Ojos />
    </g>
  )
}

/** Los diez granos. */
function Granos() {
  return (
    <>
      {FRAMBU_GRANOS.map((grano) => (
        <circle
          key={`${grano.cx}-${grano.cy}`}
          cx={grano.cx}
          cy={grano.cy}
          r={grano.r}
        />
      ))}
    </>
  )
}

/** Las dos hojas. */
function Hojas() {
  return (
    <>
      {FRAMBU_HOJAS.map((hoja) => (
        <path key={hoja} d={hoja} />
      ))}
    </>
  )
}

/** Los dos ojos, de papel como el borde: siempre cápsulas alargadas. */
function Ojos() {
  return (
    <g fill={C.hoja}>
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
  )
}
