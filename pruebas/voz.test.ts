// Prueba de las funciones que interpretan lo que se dicta. Uso: node pruebas/voz.test.ts
import { datosEnFrase, esEco, normalizar, numeroDicho, placaDicha } from '../src/voz.ts';

const casos: [string, unknown, unknown][] = [
  ['placa con espacios', placaDicha('1234 a b c'), '1234-ABC'],
  ['placa junta', placaDicha('2847KTR'), '2847-KTR'],
  ['placa con guion', placaDicha('2847-ktr.'), '2847-KTR'],
  ['número con coma dicha', numeroDicho('veintiocho 28 coma 4'), '28,4'],
  ['número con punto', numeroDicho('13.5'), '13,5'],
  ['número entero', numeroDicho('son 15 por ciento'), '15'],
  ['sin número', numeroDicho('no sé'), null],
  ['normalizar', normalizar('¿Cómo, qué HAGO?'), 'como que hago'],
  [
    'frase completa',
    JSON.stringify(datosEnFrase('Quiero escanear los granos del productor Juan Pérez, con la placa 2847 KTR, el precio es 310 y la humedad es 13,5')),
    JSON.stringify({ precio: '310', humedad: '13,5', placa: '2847-KTR', productor: 'Juan Pérez' }),
  ],
  [
    'frase sin comas',
    JSON.stringify(datosEnFrase('quiero escanear una muestra de soya del productor Ramón Vaca con la placa 1234 a b c el precio es 305 coma 5 y la humedad es 14')),
    JSON.stringify({ precio: '305,5', humedad: '14', placa: '1234-ABC', productor: 'Ramón Vaca' }),
  ],
  ['solo productor', JSON.stringify(datosEnFrase('quiero escanear una muestra del productor Los Tajibos')), JSON.stringify({ productor: 'Los Tajibos' })],
  ['eco: repite al asistente', esEco('apunta la cámara a la bandeja con los granos', 'Ahora apunta la cámara a la bandeja con los granos extendidos, hasta que llene la pantalla.'), true],
  ['eco: orden corta no se descarta', esEco('foto', 'Cuando esté lista, di: foto.'), false],
  ['eco: frase propia de la persona', esEco('quiero escanear una muestra del productor Juan', 'Hola. Dime qué necesitas.'), false],
  ['eco: confirmar tras el resultado', esEco('sí confirmar', 'Si estás de acuerdo, di: confirmar. Para tomar otra foto, di: otra foto.'), false],
  ['eco: respuesta que repite parte de la pregunta', esEco('el nombre del productor es Juan', '¿Cuál es el nombre del productor? Si no lo sabes, di: saltar.'), false],
  ['con peso', JSON.stringify(datosEnFrase('recibir un camión de don Pedro, pesa 28 coma 4 toneladas')), JSON.stringify({ peso: '28,4', productor: 'Pedro' })],
];
let fallas = 0;
for (const [nombre, obtenido, esperado] of casos) {
  const ok = obtenido === esperado;
  if (!ok) fallas++;
  console.log(ok ? 'OK   ' : 'FALLA', nombre, '→', obtenido, ok ? '' : `(esperado: ${esperado})`);
}
process.exit(fallas ? 1 : 0);
