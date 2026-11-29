import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useGSAP } from "@gsap/react"

gsap.registerPlugin(ScrollTrigger, useGSAP)

export { gsap, ScrollTrigger, useGSAP }

/** Las animaciones solo corren si la persona no pidió menos movimiento. */
export const CON_MOVIMIENTO = "(prefers-reduced-motion: no-preference)"
