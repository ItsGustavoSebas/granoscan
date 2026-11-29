// Prueba de las funciones que interpretan lo que se dicta. Uso: node pruebas/voz.test.ts
import { normalizar, numeroDicho, placaDicha } from '../src/voz.ts';

const casos: [string, unknown, unknown][] = [
  ['placa con espacios', placaDicha('1234 a b c'), '1234-ABC'],
  ['placa junta', placaDicha('2847KTR'), '2847-KTR'],
  ['placa con guion', placaDicha('2847-ktr.'), '2847-KTR'],
  ['número con coma dicha', numeroDicho('veintiocho 28 coma 4'), '28,4'],
  ['número con punto', numeroDicho('13.5'), '13,5'],
  ['número entero', numeroDicho('son 15 por ciento'), '15'],
  ['sin número', numeroDicho('no sé'), null],
  ['normalizar', normalizar('¿Cómo, qué HAGO?'), 'como que hago'],
];
let fallas = 0;
for (const [nombre, obtenido, esperado] of casos) {
  const ok = obtenido === esperado;
  if (!ok) fallas++;
  console.log(ok ? 'OK   ' : 'FALLA', nombre, '→', obtenido, ok ? '' : `(esperado: ${esperado})`);
}
process.exit(fallas ? 1 : 0);
