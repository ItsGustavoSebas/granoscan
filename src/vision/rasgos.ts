// Rasgos de un grano para clasificarlo: no solo su color promedio, sino qué parte de él
// está manchada, oscura, verde o pelada. Los defectos reales de la soya son locales.
//
// Todo se mide respecto de un grano sano de referencia (el mediano de la foto), para que
// no dependa de la luz ni de la cámara.

export const NOMBRES_RASGOS = [
  'brillo', 'saturacion', 'tono', 'variacion_brillo', 'oscuro', 'muy_oscuro', 'verde', 'morado',
  'marron', 'saturado', 'claro', 'variacion_saturacion', 'variacion_tono', 'bordes', 'amarillo_fuerte', 'gris',
] as const;

export interface Referencia {
  tono: number; // 0 a 360
  saturacion: number; // 0 a 1
  brillo: number; // 0 a 1
}

function hsv(r: number, g: number, b: number): [number, number, number] {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d > 0) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return [h, max === 0 ? 0 : d / max, max / 255];
}

const mediana = (v: number[]) => {
  if (!v.length) return 0;
  const o = [...v].sort((a, b) => a - b);
  return o[Math.floor(o.length / 2)];
};
// Diferencia de tono con signo, entre -180 y 180.
const difTono = (a: number, b: number) => ((a - b + 540) % 360) - 180;

// Lado de la imagen reducida que recibe el clasificador.
export const LADO = 32;

// Color medio (r, g, b) de los píxeles del grano.
export function colorMedio(rgb: ArrayLike<number>, mascara: ArrayLike<number>, w: number, h: number): [number, number, number] {
  let r = 0, g = 0, b = 0, n = 0;
  for (let i = 0; i < w * h; i++) {
    if (!mascara[i]) continue;
    r += rgb[i * 3]; g += rgb[i * 3 + 1]; b += rgb[i * 3 + 2]; n++;
  }
  return n ? [r / n, g / n, b / n] : [1, 1, 1];
}

// La referencia en tono, saturación y brillo, a partir del color (r, g, b) del grano sano de referencia.
export function referenciaDe(ref: [number, number, number]): Referencia {
  const [tono, saturacion, brillo] = hsv(ref[0], ref[1], ref[2]);
  return { tono, saturacion, brillo };
}

// El grano reducido a LADO×LADO, con cada color dividido por el del grano sano de referencia.
// Así un grano sano queda cerca de cero en toda la imagen, con cualquier luz o cámara; lo que
// no es grano queda en cero. Es lo que «ve» el clasificador, además de los rasgos.
export function entradaDeGrano(rgb: ArrayLike<number>, mascara: ArrayLike<number>, w: number, h: number, ref: [number, number, number]): Float32Array {
  const out = new Float32Array(LADO * LADO * 3);
  for (let cy = 0; cy < LADO; cy++) {
    const y0 = Math.floor((cy * h) / LADO), y1 = Math.max(y0 + 1, Math.floor(((cy + 1) * h) / LADO));
    for (let cx = 0; cx < LADO; cx++) {
      const x0 = Math.floor((cx * w) / LADO), x1 = Math.max(x0 + 1, Math.floor(((cx + 1) * w) / LADO));
      let r = 0, g = 0, b = 0, n = 0, total = 0;
      for (let y = y0; y < y1 && y < h; y++) {
        for (let x = x0; x < x1 && x < w; x++) {
          total++;
          const i = y * w + x;
          if (!mascara[i]) continue;
          r += rgb[i * 3]; g += rgb[i * 3 + 1]; b += rgb[i * 3 + 2]; n++;
        }
      }
      if (n * 2 < total || n === 0) continue; // celda que no es grano
      const o = (cy * LADO + cx) * 3;
      out[o] = Math.max(-1, Math.min(1.5, r / n / ref[0] - 1));
      out[o + 1] = Math.max(-1, Math.min(1.5, g / n / ref[1] - 1));
      out[o + 2] = Math.max(-1, Math.min(1.5, b / n / ref[2] - 1));
    }
  }
  return out;
}

// Tono, saturación y brillo medianos de un grano. Sirve para armar la referencia.
export function colorDeGrano(rgb: ArrayLike<number>, mascara: ArrayLike<number>, w: number, h: number): Referencia {
  const hs: number[] = [];
  const ss: number[] = [];
  const vs: number[] = [];
  for (let i = 0; i < w * h; i++) {
    if (!mascara[i]) continue;
    const [hh, s, v] = hsv(rgb[i * 3], rgb[i * 3 + 1], rgb[i * 3 + 2]);
    hs.push(hh);
    ss.push(s);
    vs.push(v);
  }
  return { tono: mediana(hs), saturacion: mediana(ss), brillo: mediana(vs) };
}

// Rasgos de un grano. `rgb` es un recorte de w×h (3 valores por píxel) y `mascara` dice qué píxeles son del grano.
export function rasgosDeGrano(rgb: ArrayLike<number>, mascara: ArrayLike<number>, w: number, h: number, ref: Referencia): number[] {
  const n = w * h;
  const H = new Float32Array(n);
  const S = new Float32Array(n);
  const V = new Float32Array(n);
  const hs: number[] = [];
  const ss: number[] = [];
  const vs: number[] = [];
  for (let i = 0; i < n; i++) {
    if (!mascara[i]) continue;
    const [hh, s, v] = hsv(rgb[i * 3], rgb[i * 3 + 1], rgb[i * 3 + 2]);
    H[i] = hh; S[i] = s; V[i] = v;
    hs.push(hh); ss.push(s); vs.push(v);
  }
  const total = vs.length || 1;
  const mh = mediana(hs);
  const ms = mediana(ss);
  const mv = mediana(vs) || 0.001;
  let oscuro = 0, muyOscuro = 0, verde = 0, morado = 0, marron = 0, saturado = 0, claro = 0, amarillo = 0, gris = 0;
  let sv = 0, sss = 0, sh = 0, bordes = 0, pares = 0;
  for (let i = 0; i < n; i++) {
    if (!mascara[i]) continue;
    const hh = H[i], s = S[i], v = V[i];
    const dh = difTono(hh, ref.tono);
    if (v < 0.72 * mv) oscuro++;
    if (v < 0.5 * mv) muyOscuro++;
    if (dh > 18 && dh < 130 && s > 0.15) verde++;
    if ((dh < -22 || dh > 200) && s > 0.12) morado++;
    if (dh < -6 && dh >= -22 && v < 0.85 * mv) marron++;
    if (s > ms + 0.18) saturado++;
    if (v > 1.18 * mv) claro++;
    if (Math.abs(dh) < 14 && s > ref.saturacion + 0.2) amarillo++;
    if (s < 0.1) gris++;
    sv += (v - mv) ** 2;
    sss += (s - ms) ** 2;
    sh += difTono(hh, mh) ** 2;
    const x = i % w;
    if (x + 1 < w && mascara[i + 1]) { bordes += Math.abs(V[i + 1] - v); pares++; }
    if (i + w < n && mascara[i + w]) { bordes += Math.abs(V[i + w] - v); pares++; }
  }
  return [
    mv / (ref.brillo || 0.001),
    ms - ref.saturacion,
    difTono(mh, ref.tono) / 60,
    Math.sqrt(sv / total) / mv,
    oscuro / total,
    muyOscuro / total,
    verde / total,
    morado / total,
    marron / total,
    saturado / total,
    claro / total,
    Math.sqrt(sss / total),
    Math.sqrt(sh / total) / 60,
    pares ? bordes / pares / mv : 0,
    amarillo / total,
    gris / total,
  ];
}
