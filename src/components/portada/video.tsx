import * as React from "react"
import { Pause, Play, Volume2, VolumeX } from "lucide-react"

import { cn } from "@/lib/utils"
import { VIDEO } from "@/components/portada/datos"
import { useTextosPortada } from "@/components/portada/textos"
import estilos from "@/components/portada/portada.module.css"

/**
 * El video que cuenta GranoScan, justo debajo del titular, entero en una franja
 * oscura que empieza bajo el botón, con un brillo frambuesa
 * suave detrás que copia los colores del cuadro que se ve (como el modo
 * ambiente de YouTube, en la frambuesa). Arranca solo y en
 * silencio cuando está a la vista, en la PC y en el celular, y se pausa al
 * salir; el sonido se prende bajito con su botón, y se puede pausar. Con
 * Reducir movimiento o ahorro de datos no arranca solo: queda la portada con
 * su botón de reproducir. Si alguien lo pausa, no vuelve a arrancar solo.
 *
 * Se usa cuando `VIDEO` de `datos.ts` tiene sus archivos; si no, va `Demostracion`.
 */
export function Video({ fuentes }: { fuentes: NonNullable<typeof VIDEO> }) {
  const video = React.useRef<HTMLVideoElement>(null)
  const ambiente = React.useRef<HTMLCanvasElement>(null)
  const T = useTextosPortada()
  const [conSonido, setConSonido] = React.useState(false)
  const [solo, setSolo] = React.useState(true)
  const [andando, setAndando] = React.useState(false)
  const [esCelular, setEsCelular] = React.useState(false)
  const pausadoAMano = React.useRef(false)

  React.useEffect(() => {
    const v = video.current
    if (!v) return

    const mql = matchMedia("(max-width: 767px)")
    const sincronizarTamano = () => {
      setEsCelular(mql.matches)
      const fuente = mql.matches
        ? fuentes.vertical
        : fuentes.horizontal
      const caratula = mql.matches
        ? fuentes.caratulaVertical
        : fuentes.caratula
      if (!v.currentSrc.endsWith(fuente)) {
        const estabaAndando = !v.paused
        v.poster = caratula
        v.src = fuente
        v.load()
        if (estabaAndando) v.play().catch(() => {})
      }
    }
    sincronizarTamano()
    mql.addEventListener("change", sincronizarTamano)

    const reducir = matchMedia("(prefers-reduced-motion: reduce)").matches
    const ahorro = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection?.saveData
    if (reducir || ahorro) {
      setSolo(false)
      return () => mql.removeEventListener("change", sincronizarTamano)
    }
    const mirar = new IntersectionObserver(
      // Arranca cuando se ve casi entero (no apenas asoma bajo el titular) y
      // se pausa en cuanto deja de verse.
      ([e]) => {
        if (e.intersectionRatio >= 0.6) {
          if (!pausadoAMano.current) v.play().catch(() => setSolo(false))
        } else if (e.intersectionRatio === 0) v.pause()
      },
      { threshold: [0, 0.6] }
    )
    mirar.observe(v)
    return () => {
      mql.removeEventListener("change", sincronizarTamano)
      mirar.disconnect()
    }
  }, [fuentes])

  // El brillo de atrás: el cuadro del video, chiquito y teñido de frambuesa.
  React.useEffect(() => {
    const v = video.current
    const lienzo = ambiente.current
    const ctx = lienzo?.getContext("2d")
    if (!andando || !v || !lienzo || !ctx) return
    const copiar = () => {
      ctx.globalCompositeOperation = "source-over"
      ctx.drawImage(v, 0, 0, lienzo.width, lienzo.height)
      ctx.globalCompositeOperation = "multiply"
      ctx.fillStyle = "#3d9a6a"
      ctx.fillRect(0, 0, lienzo.width, lienzo.height)
    }
    copiar()
    const id = window.setInterval(copiar, 140)
    return () => window.clearInterval(id)
  }, [andando])

  return (
    <section
      id="como-funciona"
      className="mx-2 scroll-mt-20 overflow-hidden rounded-[28px] bg-[var(--tinta)] px-4 pt-8 pb-12 md:mx-4 md:rounded-[40px] md:px-8 md:pt-12 lg:pb-14"
    >
      <div className="relative isolate mx-auto max-w-[360px] sm:max-w-[400px] md:max-w-[1000px]">
        {/* El brillo, suave: rosa quieto de base y, mientras corre, el del video. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-8 -z-10 rounded-[60px] bg-[radial-gradient(closest-side,rgb(143_208_169/0.14),transparent)] md:-inset-12"
        />
        <canvas
          ref={ambiente}
          aria-hidden="true"
          width={esCelular ? 18 : 32}
          height={esCelular ? 32 : 18}
          className={cn(
            "pointer-events-none absolute inset-0 -z-10 size-full scale-[1.08] blur-[48px] transition-opacity duration-700",
            andando ? "opacity-30" : "opacity-0"
          )}
        />

        <div className="relative overflow-hidden rounded-[24px] border border-[var(--papel)]/15 bg-black shadow-[0_40px_80px_-40px_rgb(0_0_0/0.8)] md:rounded-[22px]">
          <video
            ref={video}
            src={
              esCelular
                ? fuentes.vertical
                : fuentes.horizontal
            }
            poster={
              esCelular
                ? fuentes.caratulaVertical
                : fuentes.caratula
            }
            muted={!conSonido}
            loop
            playsInline
            preload="none"
            aria-label={T.video.etiqueta}
            onPlay={() => setAndando(true)}
            onPause={() => setAndando(false)}
            className="block aspect-[9/16] w-full bg-[var(--papel)] object-cover md:aspect-video"
          >
            <source
              src={fuentes.vertical}
              media="(max-width: 767px)"
              type="video/mp4"
            />
            <source src={fuentes.horizontal} type="video/mp4" />
          </video>

          {!solo && !andando ? (
            <button
              type="button"
              onClick={() => {
                pausadoAMano.current = false
                video.current?.play()
              }}
              className={cn(
                estilos.boton,
                "absolute bottom-3 left-3 md:bottom-4 md:left-4"
              )}
            >
              <Play aria-hidden="true" className="size-4" />
              {T.video.ver}
            </button>
          ) : null}

          {andando ? (
            <button
              type="button"
              onClick={() => {
                pausadoAMano.current = true
                setSolo(false)
                video.current?.pause()
              }}
              aria-label={T.video.pausar}
              className="absolute right-16 bottom-3 flex size-11 items-center justify-center rounded-full bg-[var(--tinta)]/80 text-white backdrop-blur transition-colors hover:bg-[var(--tinta)] md:right-[4.5rem] md:bottom-4"
            >
              <Pause aria-hidden="true" className="size-5" />
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => {
              const v = video.current
              // El sonido entra bajito: quien lo prende no espera un golpe.
              if (v && !conSonido) v.volume = 0.35
              setConSonido((s) => !s)
              // No arranca un video que alguien pausó: solo le cambia el sonido.
              if (!pausadoAMano.current) v?.play().catch(() => {})
            }}
            aria-pressed={conSonido}
            aria-label={conSonido ? T.video.quitarSonido : T.video.activarSonido}
            className="absolute right-3 bottom-3 flex size-11 items-center justify-center rounded-full bg-[var(--tinta)]/80 text-white backdrop-blur transition-colors hover:bg-[var(--tinta)] md:right-4 md:bottom-4"
          >
            {conSonido ? (
              <Volume2 aria-hidden="true" className="size-5" />
            ) : (
              <VolumeX aria-hidden="true" className="size-5" />
            )}
          </button>
        </div>
      </div>
      <p className="relative mt-6 text-center text-[14.5px] text-[var(--papel)]/75">
        {T.video.asi}
      </p>
    </section>
  )
}
