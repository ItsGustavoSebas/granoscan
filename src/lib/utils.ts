import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

/** Clases condicionales: siempre por acá, nunca concatenadas a mano. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
