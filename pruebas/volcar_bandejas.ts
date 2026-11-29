// Pasa bandejas armadas con granos reales por el análisis de la app y guarda, de cada grano que
// la app encuentra, lo que recibiría el clasificador y su clase verdadera. Así se entrena con
// exactamente lo que la app ve: su recorte, su tamaño, su borde y su referencia de color.
//
// Uso: node pruebas/volcar_bandejas.ts <carpeta de bandejas> <prefijo> <carpeta de salida>
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { analizarPixeles, type Recorte } from '../src/vision/analizar.ts';
import { LADO, NOMBRES_RASGOS } from '../src/vision/rasgos.ts';

const [carpeta, prefijo, salida] = process.argv.slice(2);
const CLASES = ['sano', 'quebrado', 'danado', 'verde'];
mkdirSync(salida, { recursive: true });
const D = LADO * LADO * 3 + NOMBRES_RASGOS.length;
const filas: Float32Array[] = [];
const ys: number[] = [];
let pegados = 0, hallados = 0;
for (const f of readdirSync(carpeta).filter((x) => x.startsWith(prefijo + '-') && x.endsWith('.json')).sort()) {
  const meta = JSON.parse(readFileSync(`${carpeta}/${f}`, 'utf8'));
  const datos = new Uint8Array(readFileSync(`${carpeta}/${f.replace('.json', '.rgba')}`));
  const recortes: Recorte[] = [];
  analizarPixeles(datos, meta.w, meta.h, null, recortes);
  for (const real of meta.granos) {
    pegados++;
    let mejor: Recorte | null = null, d = 0.02;
    for (const r of recortes) {
      const dd = Math.hypot(r.x - real.x, (r.y - real.y) * (meta.h / meta.w));
      if (dd < d) { d = dd; mejor = r; }
    }
    if (!mejor) continue;
    hallados++;
    filas.push(mejor.entrada);
    ys.push(CLASES.indexOf(real.clase));
  }
}
const X = new Float32Array(filas.length * D);
filas.forEach((f, i) => X.set(f, i * D));
writeFileSync(`${salida}/X.f32`, Buffer.from(X.buffer));
writeFileSync(`${salida}/y.u8`, Buffer.from(new Uint8Array(ys).buffer));
writeFileSync(`${salida}/meta.json`, JSON.stringify({ n: filas.length, d: D, lado: LADO, rasgos: NOMBRES_RASGOS.length, clases_directas: true }));
console.log(`${hallados} de ${pegados} granos encontrados por la app y guardados en ${salida}`);
