// Comprueba que el clasificador de la app calcula lo mismo que el entrenamiento.
// El modelo trae guardado un grano de prueba con las probabilidades que le dio PyTorch.
// Uso: node pruebas/modelo.test.ts
import { readFileSync } from 'node:fs';
import { leerModelo, probDesdeEntrada } from '../src/vision/clasificador.ts';

const json = JSON.parse(readFileSync('public/modelo-granos.json', 'utf8'));
const modelo = leerModelo(json);
const bytes = Buffer.from(json.comprobacion.entrada, 'base64');
const entrada = new Float32Array(bytes.buffer, bytes.byteOffset, bytes.length / 4);
const t0 = performance.now();
const p = probDesdeEntrada(modelo, entrada);
const ms = performance.now() - t0;
const esperado: number[] = json.comprobacion.salida;
const dif = Math.max(...p.map((v, k) => Math.abs(v - esperado[k])));
console.log('app:          ', p.map((v) => v.toFixed(4)).join(' '));
console.log('entrenamiento:', esperado.map((v) => v.toFixed(4)).join(' '));
console.log(`diferencia máxima: ${dif.toExponential(2)} · ${ms.toFixed(1)} ms por grano`);
console.log(dif < 1e-3 ? 'OK: la app calcula lo mismo que el entrenamiento' : 'FALLA: los resultados no coinciden');
process.exit(dif < 1e-3 ? 0 : 1);
