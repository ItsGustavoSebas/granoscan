import { gsap } from "gsap"

/**
 * Movimientos de Frambu de un lugar a otro, sobre el elemento que lo envuelve
 * (`x`, `y`, escala y giro con GSAP; el motor sigue con sus expresiones
 * adentro). Se guardan acá para usarlos donde haga falta.
 */

type Punto = { x: number; y: number }

/**
 * A saltitos: varios saltos cortos hasta `hacia`, aplastándose al tomar
 * impulso y al caer, inclinándose a un lado y al otro, y un rebote al llegar.
 * Se probó para bajar en la portada del celular y no quedó ahí (28/11/2026).
 */
export function saltitos(
  el: HTMLElement,
  hacia: Punto,
  { saltos = 3, alto = 36 }: { saltos?: number; alto?: number } = {}
) {
  const desde = {
    x: Number(gsap.getProperty(el, "x")),
    y: Number(gsap.getProperty(el, "y")),
  }
  const punto = (i: number) => ({
    x: desde.x + ((hacia.x - desde.x) * i) / saltos,
    y: desde.y + ((hacia.y - desde.y) * i) / saltos,
  })
  const linea = gsap.timeline()
  linea.set(el, { rotation: 0 })
  for (let i = 1; i <= saltos; i++) {
    const t = linea.duration()
    const { x, y } = punto(i)
    linea
      .to(
        el,
        { scaleX: 1.12, scaleY: 0.86, duration: 0.1, ease: "power2.in" },
        t
      )
      .to(el, { x, duration: 0.36, ease: "none" }, t + 0.1)
      .to(
        el,
        {
          y: Math.min(punto(i - 1).y, y) - alto,
          duration: 0.14,
          ease: "power2.out",
        },
        t + 0.1
      )
      .to(el, { y, duration: 0.22, ease: "power2.in" }, t + 0.24)
      .to(
        el,
        {
          scaleX: 0.92,
          scaleY: 1.1,
          rotation: i % 2 ? 8 : -8,
          duration: 0.18,
        },
        t + 0.1
      )
      .to(
        el,
        {
          scaleX: 1.14,
          scaleY: 0.86,
          rotation: 0,
          duration: 0.08,
          ease: "power2.out",
        },
        t + 0.46
      )
  }
  return linea.to(el, {
    scaleX: 1,
    scaleY: 1,
    duration: 0.55,
    ease: "elastic.out(1, 0.4)",
  })
}
