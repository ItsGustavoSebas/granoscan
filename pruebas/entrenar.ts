// Entrena el clasificador de granos con fotos reales del conjunto público «Soybean Seeds»
// (Lin et al., Mendeley Data, DOI 10.17632/v6vzvfszj6.6, licencia CC BY 4.0) y lo compara
// con las reglas de color promedio. Escribe el modelo en src/vision/modelo.json.
//
// Uso: node pruebas/entrenar.ts <carpeta con intacto.rgb, quebrado.rgb, …> [--guardar]
// Cada .rgb es una tira de recortes de 40×40 píxeles (ver README de pruebas).
import { readFileSync, writeFileSync } from 'node:fs';
import { colorDeGrano, rasgosDeGrano, NOMBRES_RASGOS, type Referencia } from '../src/vision/rasgos.ts';

const carpeta = process.argv[2] ?? '../granoscan-datos/crudo';
const L = 40;
const CLASES = ['sano', 'quebrado', 'danado', 'verde'];
// Cómo se traducen las clases del conjunto a las de GranoScan.
const ORIGEN: Record<string, number> = { intacto: 0, quebrado: 1, piel_danada: 2, manchado: 2, inmaduro: 3 };

interface Muestra { rgb: Uint8Array; mascara: Uint8Array; y: number; origen: string; }
const muestras: Muestra[] = [];
for (const [nombre, y] of Object.entries(ORIGEN)) {
  const buf = readFileSync(`${carpeta}/${nombre}.rgb`);
  for (let k = 0; k + L * L * 3 <= buf.length; k += L * L * 3) {
    const rgb = new Uint8Array(buf.subarray(k, k + L * L * 3));
    const mascara = new Uint8Array(L * L);
    // Las fotos traen el grano recortado sobre negro; además se toma solo el círculo central.
    for (let i = 0; i < L * L; i++) {
      const x = (i % L) - L / 2 + 0.5, yy = Math.floor(i / L) - L / 2 + 0.5;
      const dentro = x * x + yy * yy < (L * 0.46) ** 2;
      mascara[i] = dentro && Math.max(rgb[i * 3], rgb[i * 3 + 1], rgb[i * 3 + 2]) > 45 ? 1 : 0;
    }
    muestras.push({ rgb, mascara, y, origen: nombre });
  }
}

// Mezcla con semilla fija y separa 75 % para entrenar y 25 % para probar.
let s = 12345;
const azar = () => ((s = (s * 16807) % 2147483647) / 2147483647);
for (let i = muestras.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [muestras[i], muestras[j]] = [muestras[j], muestras[i]]; }
const corte = Math.floor(muestras.length * 0.75);
const entreno = muestras.slice(0, corte), prueba = muestras.slice(corte);

// Referencia: el grano sano mediano del entrenamiento.
const med = (v: number[]) => [...v].sort((a, b) => a - b)[Math.floor(v.length / 2)];
const sanos = entreno.filter((m) => m.y === 0).map((m) => colorDeGrano(m.rgb, m.mascara, L, L));
const ref: Referencia = { tono: med(sanos.map((c) => c.tono)), saturacion: med(sanos.map((c) => c.saturacion)), brillo: med(sanos.map((c) => c.brillo)) };

const X = (ms: Muestra[]) => ms.map((m) => rasgosDeGrano(m.rgb, m.mascara, L, L, ref));
const Xe = X(entreno), Xp = X(prueba);
const D = Xe[0].length, K = CLASES.length;
const media = Array.from({ length: D }, (_, d) => Xe.reduce((a, x) => a + x[d], 0) / Xe.length);
const desvio = Array.from({ length: D }, (_, d) => Math.sqrt(Xe.reduce((a, x) => a + (x[d] - media[d]) ** 2, 0) / Xe.length) || 1);
const norm = (x: number[]) => x.map((v, d) => (v - media[d]) / desvio[d]);

// Red pequeña: una capa oculta. Descenso por gradiente, sin librerías.
const O = 14;
const W1 = Array.from({ length: O }, () => Array.from({ length: D }, () => (azar() - 0.5) * 0.6));
const b1 = new Array(O).fill(0);
const W2 = Array.from({ length: K }, () => Array.from({ length: O }, () => (azar() - 0.5) * 0.6));
const b2 = new Array(K).fill(0);
function pasar(x: number[]) {
  const hcap = W1.map((w, j) => Math.max(0, w.reduce((a, v, d) => a + v * x[d], b1[j])));
  const z = W2.map((w, k) => w.reduce((a, v, j) => a + v * hcap[j], b2[k]));
  const m = Math.max(...z);
  const e = z.map((v) => Math.exp(v - m));
  const t = e.reduce((a, b) => a + b, 0);
  return { hcap, p: e.map((v) => v / t) };
}
// Peso por clase, para que la clase con más ejemplos (dañado) no domine.
const cuenta = CLASES.map((_, k) => entreno.filter((m) => m.y === k).length);
const peso = cuenta.map((c) => entreno.length / (K * c));
const Ne = Xe.map(norm);
for (let epoca = 0; epoca < 700; epoca++) {
  const tasa = 0.06 * (1 - epoca / 900);
  for (let i = 0; i < Ne.length; i++) {
    const x = Ne[i], y = entreno[i].y;
    const { hcap, p } = pasar(x);
    const dz = p.map((v, k) => (v - (k === y ? 1 : 0)) * peso[y]);
    const dh = hcap.map((hv, j) => (hv > 0 ? dz.reduce((a, v, k) => a + v * W2[k][j], 0) : 0));
    for (let k = 0; k < K; k++) { for (let j = 0; j < O; j++) W2[k][j] -= tasa * (dz[k] * hcap[j] + 0.0005 * W2[k][j]); b2[k] -= tasa * dz[k]; }
    for (let j = 0; j < O; j++) { for (let d = 0; d < D; d++) W1[j][d] -= tasa * (dh[j] * x[d] + 0.0005 * W1[j][d]); b1[j] -= tasa * dh[j]; }
  }
}
const predecir = (x: number[]) => { const p = pasar(norm(x)).p; return p.indexOf(Math.max(...p)); };

// Las reglas de antes: solo el color promedio del grano (brillo y tono respecto del sano).
const reglas = (x: number[]) => (x[2] * 60 >= 20 ? 3 : x[0] < 0.64 ? 2 : 0);

function medir(nombre: string, f: (x: number[]) => number, Xs: number[][], ms: Muestra[]) {
  const conf = CLASES.map(() => CLASES.map(() => 0));
  let ok = 0;
  Xs.forEach((x, i) => { const p = f(x); conf[ms[i].y][p]++; if (p === ms[i].y) ok++; });
  console.log(`\n${nombre}: ${ok} de ${ms.length} (${Math.round((ok / ms.length) * 100)} %)`);
  console.log('real \\ dicho'.padEnd(14) + CLASES.map((c) => c.padStart(9)).join(''));
  conf.forEach((f2, k) => console.log(CLASES[k].padEnd(14) + f2.map((v) => String(v).padStart(9)).join('')));
  return { aciertos: ok, total: ms.length, confusion: conf };
}
console.log(`Muestras: ${muestras.length} (${entreno.length} para entrenar, ${prueba.length} para probar). Referencia:`, ref);
const rReglas = medir('Reglas de color promedio, en las fotos de prueba', reglas, Xp, prueba);
const rModelo = medir('Clasificador entrenado, en las fotos de prueba', predecir, Xp, prueba);
medir('Clasificador entrenado, en las fotos de entrenamiento', predecir, Xe, entreno);

if (process.argv.includes('--guardar')) {
  const r4 = (v: number) => Math.round(v * 10000) / 10000;
  writeFileSync('src/vision/modelo.json', JSON.stringify({
    version: 'red-0.1',
    fuente: 'Soybean Seeds, Lin et al., Mendeley Data, DOI 10.17632/v6vzvfszj6.6, CC BY 4.0',
    clases: CLASES, rasgos: NOMBRES_RASGOS, media: media.map(r4), desvio: desvio.map(r4),
    W1: W1.map((w) => w.map(r4)), b1: b1.map(r4), W2: W2.map((w) => w.map(r4)), b2: b2.map(r4),
    evaluacion: { entrenamiento: entreno.length, prueba: prueba.length, reglas: rReglas, modelo: rModelo },
  }));
  console.log('\nModelo guardado en src/vision/modelo.json');
}
