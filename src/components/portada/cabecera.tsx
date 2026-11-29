import { useEffect, useState } from "react"
import { Menu } from "lucide-react"

import { cn } from "@/lib/utils"
import { LogoVivo } from "@/components/marca/logo-vivo"
import { ANCLAS, ENLACE_PROBAR } from "@/components/portada/datos"
import estilos from "@/components/portada/portada.module.css"
import { useTextosPortada } from "@/components/portada/textos"
import { SelectorIdioma } from "@/i18n"

/**
 * La barra fija: el logo, las anclas desde `lg` y la acción principal, que
 * nunca se esconde. Al bajar, papel translúcido con una regla abajo.
 */
export function Cabecera({
  alAbrirMenu,
}: {
  /** Con sesión iniciada: el botón del menú lateral, a la izquierda del logo. */
  alAbrirMenu?: () => void
} = {}) {
  const T = useTextosPortada()
  const [bajo, setBajo] = useState(false)
  // El Frambu del logo aparece cuando el grande de la entrada sale de la vista
  // por arriba: nunca hay dos a la vez.
  const [conFrambu, setConFrambu] = useState(false)
  // En celulares angostos el logo va sin Frambu, para que entre todo.
  const [hayLugar, setHayLugar] = useState(true)

  useEffect(() => {
    const mql = matchMedia("(min-width: 400px)")
    const sincronizar = () => setHayLugar(mql.matches)
    sincronizar()
    mql.addEventListener("change", sincronizar)
    return () => mql.removeEventListener("change", sincronizar)
  }, [])

  useEffect(() => {
    const grande = document.getElementById("frambu-entrada")
    if (!grande) {
      setConFrambu(true)
      return
    }
    // Con espera: mientras el grande salta, sale un instante de la vista y el
    // chico no tiene que asomarse y esconderse.
    let espera = 0
    const mirar = new IntersectionObserver(
      ([e]) => {
        window.clearTimeout(espera)
        if (!e.isIntersecting && e.boundingClientRect.top < 72)
          espera = window.setTimeout(() => setConFrambu(true), 700)
        else setConFrambu(false)
      },
      { rootMargin: "-72px 0px 0px 0px" }
    )
    mirar.observe(grande)
    return () => {
      window.clearTimeout(espera)
      mirar.disconnect()
    }
  }, [])

  useEffect(() => {
    const mirar = () => setBajo(window.scrollY > 24)
    mirar()
    window.addEventListener("scroll", mirar, { passive: true })
    return () => window.removeEventListener("scroll", mirar)
  }, [])

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color] duration-300",
        bajo
          ? "border-[var(--regla)] bg-[var(--papel)]/85 backdrop-blur-xl"
          : "border-transparent"
      )}
    >
      <div className="mx-auto flex h-[72px] max-w-[1280px] items-center gap-2 px-3 sm:gap-8 sm:px-6 lg:px-10">
        {alAbrirMenu && (
          <button
            type="button"
            className="menu-boton"
            onClick={alAbrirMenu}
            aria-label={T.menu}
            aria-controls="menu-lateral"
          >
            <Menu size={24} strokeWidth={2} aria-hidden="true" />
          </button>
        )}
        <a href="#" className="text-[1.2rem] sm:text-[1.4rem]" aria-label="GranoScan, inicio">
          <LogoVivo conFrambu={conFrambu && hayLugar} />
        </a>
        <nav className="ml-6 hidden items-center gap-7 text-[15px] text-[var(--tinta)]/75 lg:flex">
          {ANCLAS.map((ancla) => (
            <a
              key={ancla.href}
              href={ancla.href}
              className="transition-colors hover:text-[var(--tinta)]"
            >
              {T.anclas[ancla.clave]}
            </a>
          ))}
        </nav>
        {/* El idioma, el mismo de la app: en el celular, solo el ícono. */}
        <SelectorIdioma compacto className="ml-auto" />
        <a
          href={ENLACE_PROBAR}
          className={cn(
            estilos.boton,
            "min-h-11 px-4 text-sm whitespace-nowrap sm:px-5"
          )}
        >
          <span className="sm:hidden">{T.pedirDemoCorto}</span>
          <span className="hidden sm:inline">{T.pedirDemo}</span>
        </a>
      </div>
    </header>
  )
}
