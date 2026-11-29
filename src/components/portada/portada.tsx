import { useEffect } from "react"
import Lenis from "lenis"
import "lenis/dist/lenis.css"

import { Cabecera } from "@/components/portada/cabecera"
import { useTextosPortada } from "@/components/portada/textos"
import { VIDEO } from "@/components/portada/datos"
import { Demostracion } from "@/components/portada/demostracion"
import { Entrada } from "@/components/portada/entrada"
import { Incluye } from "@/components/portada/incluye"
import { PorQue } from "@/components/portada/por-que"
import estilos from "@/components/portada/portada.module.css"
import { Cierre, Preguntas } from "@/components/portada/secciones"
import { Video } from "@/components/portada/video"
import { CON_MOVIMIENTO, gsap, ScrollTrigger } from "@/components/portada/gsap"

/**
 * La landing, corta: Frambu vivo con el titular, la franja oscura que cuenta
 * cómo funciona, por qué, lo que incluye con sus pantallas, las preguntas y
 * el cierre. Papel, tinta y un bolígrafo frambuesa. El sistema está en
 * `DESIGN.md`, "La landing"; su estrategia, en `.impeccable/surfaces/landing.md`.
 */
export function Portada({ alAbrirMenu }: { alAbrirMenu?: () => void } = {}) {
  // El título de la pestaña, en el idioma elegido.
  const { tituloPagina } = useTextosPortada()
  useEffect(() => {
    document.title = tituloPagina
  }, [tituloPagina])

  useEffect(() => {
    if (!window.matchMedia(CON_MOVIMIENTO).matches) return
    const lenis = new Lenis({ lerp: 0.1, anchors: { offset: -72 } })
    lenis.on("scroll", ScrollTrigger.update)
    const latir = (tiempo: number) => lenis.raf(tiempo * 1000)
    gsap.ticker.add(latir)
    gsap.ticker.lagSmoothing(0)
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
    return () => {
      gsap.ticker.remove(latir)
      lenis.destroy()
    }
  }, [])

  return (
    <div className={estilos.portada}>
      <Cabecera alAbrirMenu={alAbrirMenu} />
      <main>
        <Entrada />
        {VIDEO ? <Video fuentes={VIDEO} /> : <Demostracion />}
        <PorQue />
        <Regla />
        <Incluye />
        <Regla />
        <Preguntas />
      </main>
      <Cierre />
    </div>
  )
}

/** La línea del cuaderno entre dos secciones sobre el papel. */
function Regla() {
  return (
    <div aria-hidden="true" className="mx-auto max-w-[1280px] px-6 lg:px-10">
      <hr className="border-[var(--regla)]" />
    </div>
  )
}
