import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import "@/styles/globals.css"
import { Portada } from "@/components/portada/portada"

const raiz = document.getElementById("root")
if (raiz) {
  createRoot(raiz).render(
    <StrictMode>
      <Portada />
    </StrictMode>
  )
}
