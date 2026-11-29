// Clasificador de granos entrenado con fotos reales (pruebas/entrenar_cnn.py).
// Es una red convolucional pequeña que corre en el teléfono, sin internet: recibe el grano
// reducido a LADO×LADO y sus rasgos, y devuelve la probabilidad de cada clase.
import { entradaDeGrano, rasgosDeGrano, referenciaDe, LADO } from './rasgos.ts';

interface Capa { entradas: number; salidas: number; pesos: Float32Array; sesgos: Float32Array; }
export interface Modelo {
  version: string;
  clases: string[];
  lado: number;
  media: Float32Array;
  desvio: Float32Array;
  conv: Capa[];
  densas: Capa[];
  pisoSano: number | null; // el umbral que se eligió al entrenar para dar un grano por sano
  evaluacion?: unknown;
}

function deBase64(texto: string): Float32Array {
  const bin = atob(texto);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Float32Array(bytes.buffer);
}

// Convierte el JSON que escribe el entrenamiento en un modelo listo para usar.
export function leerModelo(json: any): Modelo {
  const capa = (c: any): Capa => ({ entradas: c.entradas, salidas: c.salidas, pesos: deBase64(c.pesos), sesgos: deBase64(c.sesgos) });
  return {
    version: json.version,
    clases: json.clases,
    lado: json.lado,
    media: deBase64(json.media),
    desvio: deBase64(json.desvio),
    conv: json.conv.map(capa),
    densas: json.densas.map(capa),
    pisoSano: typeof json.piso_sano === 'number' ? json.piso_sano : null,
    evaluacion: json.evaluacion,
  };
}

let cargando: Promise<Modelo | null> | null = null;
// Descarga el modelo una sola vez. Si no se puede, devuelve null y la app sigue con las reglas.
export function cargarModelo(): Promise<Modelo | null> {
  cargando ??= fetch('./modelo-granos.json')
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => (j && j.lado === LADO ? leerModelo(j) : null))
    .catch(() => null);
  return cargando;
}

// Convolución de 3×3 con relleno, seguida de ReLU. Los datos van por canal: [canal][fila][columna].
function convolucion(x: Float32Array, lado: number, c: Capa): Float32Array {
  const y = new Float32Array(c.salidas * lado * lado);
  const area = lado * lado;
  for (let o = 0; o < c.salidas; o++) {
    const base = o * area;
    const sesgo = c.sesgos[o];
    for (let i = 0; i < area; i++) y[base + i] = sesgo;
    for (let e = 0; e < c.entradas; e++) {
      const xe = e * area;
      const wb = (o * c.entradas + e) * 9;
      for (let ky = 0; ky < 3; ky++) {
        for (let kx = 0; kx < 3; kx++) {
          const w = c.pesos[wb + ky * 3 + kx];
          if (w === 0) continue;
          const dy = ky - 1, dx = kx - 1;
          const f0 = Math.max(0, -dy), f1 = Math.min(lado, lado - dy);
          const c0 = Math.max(0, -dx), c1 = Math.min(lado, lado - dx);
          for (let f = f0; f < f1; f++) {
            const fy = base + f * lado, fx = xe + (f + dy) * lado + dx;
            for (let col = c0; col < c1; col++) y[fy + col] += w * x[fx + col];
          }
        }
      }
    }
  }
  for (let i = 0; i < y.length; i++) if (y[i] < 0) y[i] = 0;
  return y;
}

// Se queda con el mayor de cada cuadrito de 2×2: la imagen queda de la mitad de lado.
function reducir(x: Float32Array, canales: number, lado: number): Float32Array {
  const m = lado / 2;
  const y = new Float32Array(canales * m * m);
  for (let c = 0; c < canales; c++) {
    for (let f = 0; f < m; f++) {
      for (let col = 0; col < m; col++) {
        const i = c * lado * lado + f * 2 * lado + col * 2;
        y[c * m * m + f * m + col] = Math.max(x[i], x[i + 1], x[i + lado], x[i + lado + 1]);
      }
    }
  }
  return y;
}

function densa(x: Float32Array, c: Capa, relu: boolean): Float32Array {
  const y = new Float32Array(c.salidas);
  for (let o = 0; o < c.salidas; o++) {
    let s = c.sesgos[o];
    const b = o * c.entradas;
    for (let i = 0; i < c.entradas; i++) s += c.pesos[b + i] * x[i];
    y[o] = relu && s < 0 ? 0 : s;
  }
  return y;
}

// Probabilidades a partir de la entrada ya calculada: la imagen reducida (fila, columna, color)
// seguida de los rasgos sin normalizar. Es la misma entrada que usa el entrenamiento.
export function probDesdeEntrada(m: Modelo, entrada: ArrayLike<number>): number[] {
  const L = m.lado;
  const area = L * L;
  let x: Float32Array = new Float32Array(3 * area);
  for (let i = 0; i < area; i++) for (let k = 0; k < 3; k++) x[k * area + i] = entrada[i * 3 + k];
  let lado = L;
  m.conv.forEach((c, k) => {
    x = convolucion(x, lado, c);
    if (k < m.conv.length - 1) {
      x = reducir(x, c.salidas, lado);
      lado /= 2;
    }
  });
  const canales = m.conv[m.conv.length - 1].salidas;
  const R = m.media.length;
  let v: Float32Array = new Float32Array(canales + R);
  for (let c = 0; c < canales; c++) {
    let s = 0;
    for (let i = 0; i < lado * lado; i++) s += x[c * lado * lado + i];
    v[c] = s / (lado * lado);
  }
  for (let r = 0; r < R; r++) v[canales + r] = (entrada[area * 3 + r] - m.media[r]) / m.desvio[r];
  m.densas.forEach((c, k) => {
    v = densa(v, c, k < m.densas.length - 1);
  });
  const max = Math.max(...v);
  const e = Array.from(v, (z) => Math.exp(z - max));
  const t = e.reduce((a, b) => a + b, 0);
  return e.map((z) => z / t);
}

// Lo que recibe el clasificador para un grano: la imagen reducida seguida de los rasgos.
// `rgb` y `mascara` son el recorte del grano (w×h); `ref` es el color (r, g, b) del grano sano
// de referencia de esa foto. El entrenamiento usa esta misma función.
export function entradaCompleta(rgb: ArrayLike<number>, mascara: ArrayLike<number>, w: number, h: number, ref: [number, number, number]): Float32Array {
  const img = entradaDeGrano(rgb, mascara, w, h, ref);
  const ras = rasgosDeGrano(rgb, mascara, w, h, referenciaDe(ref));
  const entrada = new Float32Array(img.length + ras.length);
  entrada.set(img, 0);
  entrada.set(ras, img.length);
  return entrada;
}
