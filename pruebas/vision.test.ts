// Prueba del análisis con una bandeja sintética.
// Uso: npm run probar-vision   (antes: python3 pruebas/generar_bandeja.py pruebas/tmp/bandeja.png)
import { readFileSync } from 'node:fs';
import { analizarPixeles } from '../src/vision/analizar.ts';

const base = process.argv[2] ?? 'pruebas/tmp/bandeja';
const meta = JSON.parse(readFileSync(base + '.json', 'utf8'));
const datos = new Uint8Array(readFileSync(base + '.rgba'));
const t0 = performance.now();
const r = analizarPixeles(datos, meta.w, meta.h);
console.log('tiempo ms:', Math.round(performance.now() - t0));
console.log('esperado:', meta.esperado);
console.log('conteo:  ', r.conteo, 'total', r.total, 'dudosos', r.dudosos);
console.log('porcentajes:', r.porcentajes);
let ok = true;
for (const [clase, n] of Object.entries(meta.esperado)) {
  if ((r.conteo as Record<string, number>)[clase] !== n) ok = false;
}
console.log(ok ? 'OK: el conteo coincide' : 'FALLA: el conteo no coincide');
process.exit(ok ? 0 : 1);
