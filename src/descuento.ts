import { NOMBRE, type Clase, type Regla } from './tipos';

// Reglas de ejemplo para el modo de prueba. NO son las de ningún acopio.
export const REGLAS_EJEMPLO: Regla[] = [
  { factor: 'quebrado', tolerancia: 10, descuento_por_punto: 0.25 },
  { factor: 'danado', tolerancia: 5, descuento_por_punto: 1, rechazo_desde: 20 },
  { factor: 'verde', tolerancia: 5, descuento_por_punto: 0.5 },
  { factor: 'impureza', tolerancia: 1, descuento_por_punto: 1, rechazo_desde: 8 },
  { factor: 'humedad', tolerancia: 14, descuento_por_punto: 1 },
];

export interface Descuento {
  total: number;
  porFactor: Record<string, number>;
  rechazo: string | null; // motivo, si algún factor pasa su límite de rechazo
}

// Por cada factor: lo que pasa de la tolerancia, por el descuento de cada punto.
export function calcularDescuento(
  porcentajes: Record<Clase, number>,
  humedad: number | null,
  reglas: Regla[],
): Descuento {
  const porFactor: Record<string, number> = {};
  let total = 0;
  const motivos: string[] = [];
  for (const r of reglas) {
    const valor = r.factor === 'humedad' ? humedad : porcentajes[r.factor];
    if (valor == null) continue;
    const d = Math.max(0, valor - r.tolerancia) * r.descuento_por_punto;
    porFactor[r.factor] = Math.round(d * 100) / 100;
    total += d;
    if (r.rechazo_desde != null && valor >= r.rechazo_desde) {
      const nombre = r.factor === 'humedad' ? 'Humedad' : NOMBRE[r.factor];
      motivos.push(`${nombre} ${num(valor)} % (límite ${num(r.rechazo_desde)} %)`);
    }
  }
  return { total: Math.min(100, Math.round(total * 100) / 100), porFactor, rechazo: motivos.length ? motivos.join('; ') : null };
}

export const num = (v: number | null | undefined, dec = 1) =>
  v == null ? '—' : v.toLocaleString('es-BO', { minimumFractionDigits: dec, maximumFractionDigits: dec });
