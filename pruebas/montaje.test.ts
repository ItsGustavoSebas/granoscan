// Mide el análisis completo (separar, contar y clasificar) sobre bandejas armadas con granos reales
// que el clasificador no vio al entrenar. Compara las reglas solas contra reglas + clasificador.
// Uso: node pruebas/montaje.test.ts <carpeta con bandeja-real-N.rgba y .json>
import { readFileSync, readdirSync } from 'node:fs';
import { analizarPixeles } from '../src/vision/analizar.ts';
import { leerModelo } from '../src/vision/clasificador.ts';

const carpeta = process.argv[2] ?? '../granoscan-datos/bandejas';
const modelo = leerModelo(JSON.parse(readFileSync('public/modelo-granos.json', 'utf8')));
const CLASES = ['sano', 'quebrado', 'danado', 'verde', 'impureza'];
const casos = readdirSync(carpeta).filter((f) => /^bandeja-real-\d+\.json$/.test(f)).sort();

function medir(nombre: string, conModelo: boolean) {
  const conf = CLASES.map(() => CLASES.map(() => 0));
  let total = 0, encontrados = 0, ok = 0, binario = 0, contados = 0, ms = 0;
  for (const f of casos) {
    const meta = JSON.parse(readFileSync(`${carpeta}/${f}`, 'utf8'));
    const datos = new Uint8Array(readFileSync(`${carpeta}/${f.replace('.json', '.rgba')}`));
    const t0 = performance.now();
    const r = analizarPixeles(datos, meta.w, meta.h, conModelo ? modelo : null);
    ms += performance.now() - t0;
    contados += r.total;
    for (const real of meta.granos) {
      total++;
      // el grano detectado más cercano al lugar donde se pegó este
      let mejor = null as null | (typeof r.granos)[number], d = 0.03;
      for (const g of r.granos) {
        const dd = Math.hypot(g.x - real.x, (g.y - real.y) * (meta.h / meta.w));
        if (dd < d) { d = dd; mejor = g; }
      }
      if (!mejor) continue;
      encontrados++;
      conf[CLASES.indexOf(real.clase)][CLASES.indexOf(mejor.clase)]++;
      if (mejor.clase === real.clase) ok++;
      if ((mejor.clase === 'sano') === (real.clase === 'sano')) binario++;
    }
  }
  const pct = (a: number, b: number) => `${Math.round((a / b) * 1000) / 10} %`;
  console.log(`\n${nombre} (${casos.length} bandejas, ${total} granos reales, ${Math.round(ms / casos.length)} ms por bandeja)`);
  console.log(`  granos contados: ${contados} de ${total} · encontrados en su lugar: ${encontrados}`);
  console.log(`  clase correcta: ${ok} de ${total} (${pct(ok, total)}) · sano contra defecto: ${binario} de ${total} (${pct(binario, total)})`);
  console.log('  real \\ dicho'.padEnd(16) + CLASES.map((c) => c.padStart(9)).join(''));
  conf.slice(0, 4).forEach((f2, k) => console.log(('  ' + CLASES[k]).padEnd(16) + f2.map((v) => String(v).padStart(9)).join('')));
  return { ok, total, binario };
}
const a = medir('Sin clasificador: solo reglas', false);
const b = medir('Con el clasificador entrenado', true);
console.log(`\nMejora: de ${a.ok} a ${b.ok} granos bien clasificados de ${a.total}.`);
