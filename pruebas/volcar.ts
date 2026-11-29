// Convierte los recortes de granos reales en lo que recibe el clasificador, con el MISMO
// código que usa la app (src/vision/rasgos.ts), y lo deja en archivos para entrenar.
//
// Uso: node pruebas/volcar.ts <carpeta con intacto.rgb, …> <lado del recorte> <carpeta de salida>
import { readFileSync, writeFileSync } from 'node:fs';
import { colorMedio, entradaDeGrano, rasgosDeGrano, referenciaDe, LADO, NOMBRES_RASGOS } from '../src/vision/rasgos.ts';

const [carpeta, ladoTxt, salida] = [process.argv[2], process.argv[3] ?? '64', process.argv[4]];
const L = parseInt(ladoTxt, 10);
const ORIGEN = ['intacto', 'quebrado', 'piel_danada', 'manchado', 'inmaduro'];

interface M { rgb: Uint8Array; mascara: Uint8Array; origen: number; medio: [number, number, number]; }
const ms: M[] = [];
ORIGEN.forEach((nombre, origen) => {
  const buf = readFileSync(`${carpeta}/${nombre}.rgb`);
  for (let k = 0; k + L * L * 3 <= buf.length; k += L * L * 3) {
    const rgb = new Uint8Array(buf.subarray(k, k + L * L * 3));
    const mascara = new Uint8Array(L * L);
    // Las fotos traen el grano recortado sobre negro: se toma el círculo central que no sea negro.
    for (let i = 0; i < L * L; i++) {
      const x = (i % L) - L / 2 + 0.5, y = Math.floor(i / L) - L / 2 + 0.5;
      mascara[i] = x * x + y * y < (L * 0.47) ** 2 && Math.max(rgb[i * 3], rgb[i * 3 + 1], rgb[i * 3 + 2]) > 45 ? 1 : 0;
    }
    ms.push({ rgb, mascara, origen, medio: colorMedio(rgb, mascara, L, L) });
  }
});

// Referencia: el color mediano de los granos intactos.
const med = (v: number[]) => [...v].sort((a, b) => a - b)[Math.floor(v.length / 2)];
const sanos = ms.filter((m) => m.origen === 0);
const ref: [number, number, number] = [med(sanos.map((m) => m.medio[0])), med(sanos.map((m) => m.medio[1])), med(sanos.map((m) => m.medio[2]))];
const refHsv = referenciaDe(ref);

const D = LADO * LADO * 3 + NOMBRES_RASGOS.length;
const X = new Float32Array(ms.length * D);
const y = new Uint8Array(ms.length);
ms.forEach((m, i) => {
  X.set(entradaDeGrano(m.rgb, m.mascara, L, L, ref), i * D);
  X.set(rasgosDeGrano(m.rgb, m.mascara, L, L, refHsv), i * D + LADO * LADO * 3);
  y[i] = m.origen;
});
writeFileSync(`${salida}/X.f32`, Buffer.from(X.buffer));
writeFileSync(`${salida}/y.u8`, Buffer.from(y.buffer));
writeFileSync(`${salida}/meta.json`, JSON.stringify({ n: ms.length, d: D, lado: LADO, rasgos: NOMBRES_RASGOS.length, origen: ORIGEN, ref }));
console.log(`${ms.length} granos, ${D} valores por grano. Referencia (r, g, b):`, ref.map((v) => Math.round(v)));
