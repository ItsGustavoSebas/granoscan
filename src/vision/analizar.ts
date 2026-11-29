// Análisis de una foto de granos sobre una bandeja de color uniforme.
// Todo corre en el teléfono, sin internet y sin modelos entrenados:
//   1. se detecta el color de la bandeja y se separa lo que no es bandeja;
//   2. se agrupan los píxeles en granos;
//   3. cada grano se clasifica con reglas de color y forma.
import type { Aviso, Clase, Grano, Resultado } from '../tipos';
import { cargarModelo, entradaCompleta, probDesdeEntrada, type Modelo } from './clasificador.ts';

// Para entrenar: lo que el clasificador recibiría de cada grano, con su posición en la foto.
export interface Recorte { x: number; y: number; entrada: Float32Array; }

export const VERSION_MODELO = 'reglas-0.1';

// Umbrales. Se ajustan con fotos de granos reales.
export const AJUSTES = {
  ladoMax: 1400, // la foto se reduce a este lado máximo antes de analizar: cada grano queda de unos 45 píxeles
  // Reglas por dentro del grano (fracción de sus píxeles). Ajustadas a ojo con fotos de aspecto real.
  reglas: {
    verde: 0.45, // parte del grano más verde que el grano sano
    danadoBrillo: 0.72, // brillo del grano respecto del sano
    danadoMuyOscuro: 0.1, // parte del grano muy oscura
    danadoOscuro: 0.3, // parte del grano oscura
    danadoMancha: 0.25, // parte del grano morada o marrón
    quebradoAmarillo: 0.3, // parte del grano con amarillo intenso: el interior a la vista
    impurezaGris: 0.6, // parte del objeto sin color
    marcaContraste: 0.35, // variación de brillo a partir de la cual algo sin color es la marca de escala, no una piedra
  },
  defectoCreible: 0.5, // si un método marca con defecto a más de esta fracción de la muestra, no se le cree en esa foto
  pisoSano: 0.25, // probabilidad mínima de «sano» para dar un grano por sano (en la prueba: 89 % de aciertos)
  modeloFirme: 0.6, // por debajo de esta seguridad del clasificador, el grano queda como dudoso (en la prueba, sobre 0,6 acierta el 91 %)
  avisoMuchosDefectos: 0.6, // si más de esta fracción sale con defecto, se avisa: puede ser la luz y no el grano
  toleranciaTono: 30, // grados de tono alrededor del color de la bandeja
  saturacionFondo: 0.2, // la bandeja debe tener al menos esta saturación
  brilloMinimo: 0.13, // por debajo de esto es sombra y cuenta como fondo
  ruido: 0.1, // manchas menores a esta fracción del grano mediano se ignoran
  avisoOscura: 0.3, // brillo medio de la foto por debajo de esto = foto oscura
  avisoEncuadre: 0.22, // fracción de la foto ocupada por mesa u otras cosas que no son bandeja
  avisoAmontonados: 0.35, // fracción de granos que hubo que separar porque estaban pegados
  avisoPocos: 40, // menos granos que esto = muestra poco representativa
  pegados: 1.4, // área mayor a N veces la mediana = varios granos juntos
  separacionCentros: 1.15, // distancia mínima entre centros de granos pegados, en radios del grano mediano
  profundidadCentro: 0.5, // qué tan adentro debe estar un centro, en radios del grano mediano
  quebradoArea: 0.62, // área menor a esta fracción de la mediana = quebrado
  quebradoRelleno: 0.56, // qué parte de su rectángulo ocupa; un grano entero ronda 0,78
  danadoBrillo: 0.64, // brillo menor a esta fracción del brillo mediano = dañado
  verdeTonoMin: 60, // tono desde el que un grano es verde
  verdeTonoMax: 165,
  impurezaSaturacion: 0.1, // gris o sin color = no es grano
  impurezaAlargado: 2.5, // más largo que ancho por este factor = palito
};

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

function distTono(a: number, b: number): number {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

function mediana(v: number[]): number {
  if (v.length === 0) return 0;
  const o = [...v].sort((a, b) => a - b);
  return o[Math.floor(o.length / 2)];
}

// Tono de la bandeja: el más frecuente entre los píxeles con color.
// Si hay bastante azul, se prefiere el azul aunque los granos ocupen más.
function tonoDeFondo(data: ArrayLike<number>, n: number): number {
  const hist = new Float64Array(72);
  let conColor = 0;
  for (let i = 0; i < n; i += 2) {
    const [h, s, v] = hsv(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]);
    if (s > 0.3 && v > 0.2) {
      hist[Math.floor(h / 5) % 72]++;
      conColor++;
    }
  }
  let azul = 0;
  for (let b = 36; b < 52; b++) azul += hist[b]; // 180° a 260°
  const desde = azul > conColor * 0.15 ? 36 : 0;
  const hasta = azul > conColor * 0.15 ? 52 : 72;
  let mejor = desde;
  for (let b = desde; b < hasta; b++) if (hist[b] > hist[mejor]) mejor = b;
  return mejor * 5 + 2.5;
}

// `modelo` es el clasificador entrenado con granos reales. Sin él, se clasifica solo con las reglas.
// `recortes`, si se pasa, se llena con la entrada del clasificador de cada grano: así el entrenamiento
// usa exactamente los recortes que hace la app.
export function analizarPixeles(data: ArrayLike<number>, w: number, h: number, modelo: Modelo | null = null, recortes: Recorte[] | null = null): Resultado {
  const A = AJUSTES;
  const n = w * h;
  const tono0 = tonoDeFondo(data, n);

  // 1. Máscara: 1 = no es bandeja.
  let masc = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const [hh, s, v] = hsv(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]);
    const esFondo = v < A.brilloMinimo || (s > A.saturacionFondo && distTono(hh, tono0) < A.toleranciaTono);
    masc[i] = esFondo ? 0 : 1;
  }

  // 2. Limpieza: erosión y dilatación de 3×3 para quitar puntos sueltos.
  const paso = (src: Uint8Array, erosionar: boolean) => {
    const dst = new Uint8Array(n);
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        const suma = src[i] + src[i - 1] + src[i + 1] + src[i - w] + src[i + w];
        dst[i] = erosionar ? (suma === 5 ? 1 : 0) : suma > 0 ? 1 : 0;
      }
    }
    return dst;
  };
  masc = paso(paso(masc, true), false);

  // 3. Componentes conectados. Se guarda la lista de píxeles de cada uno.
  interface Comp {
    area: number; sx: number; sy: number; sr: number; sg: number; sb: number;
    x0: number; x1: number; y0: number; y1: number; borde: boolean;
    ini: number; fin: number; partido: boolean; id: number;
  }
  // A qué grano pertenece cada píxel (0 = ninguno). Sirve para recortar cada grano después.
  const etiqueta = new Int32Array(n);
  let ultimoId = 0;
  const nuevoComp = (): Comp => ({
    area: 0, sx: 0, sy: 0, sr: 0, sg: 0, sb: 0, x0: w, x1: 0, y0: h, y1: 0, borde: false, ini: 0, fin: 0, partido: false, id: ++ultimoId,
  });
  const sumar = (c: Comp, i: number) => {
    const x = i % w;
    const y = (i - x) / w;
    etiqueta[i] = c.id;
    c.area++; c.sx += x; c.sy += y;
    c.sr += data[i * 4]; c.sg += data[i * 4 + 1]; c.sb += data[i * 4 + 2];
    if (x < c.x0) c.x0 = x;
    if (x > c.x1) c.x1 = x;
    if (y < c.y0) c.y0 = y;
    if (y > c.y1) c.y1 = y;
    if (x <= 1 || y <= 1 || x >= w - 2 || y >= h - 2) c.borde = true;
  };
  const visto = new Uint8Array(n);
  const pixeles = new Int32Array(n); // píxeles de todos los componentes, uno tras otro
  let usados = 0;
  const comps: Comp[] = [];
  for (let ini = 0; ini < n; ini++) {
    if (!masc[ini] || visto[ini]) continue;
    const c = nuevoComp();
    c.ini = usados;
    pixeles[usados++] = ini;
    visto[ini] = 1;
    for (let p = c.ini; p < usados; p++) {
      const i = pixeles[p];
      const x = i % w;
      sumar(c, i);
      if (x > 0 && masc[i - 1] && !visto[i - 1]) { visto[i - 1] = 1; pixeles[usados++] = i - 1; }
      if (x < w - 1 && masc[i + 1] && !visto[i + 1]) { visto[i + 1] = 1; pixeles[usados++] = i + 1; }
      if (i >= w && masc[i - w] && !visto[i - w]) { visto[i - w] = 1; pixeles[usados++] = i - w; }
      if (i < n - w && masc[i + w] && !visto[i + w]) { visto[i + w] = 1; pixeles[usados++] = i + w; }
    }
    c.fin = usados;
    comps.push(c);
  }

  // 4. Tamaño de referencia: el grano mediano.
  const minimoAbs = Math.max(12, n * 0.00004);
  const candidatos = comps.filter((c) => c.area >= minimoAbs && !c.borde);
  const areaMed = mediana(candidatos.map((c) => c.area));
  let validos = candidatos.filter((c) => c.area >= areaMed * A.ruido && c.area < areaMed * 40);
  // La marca de escala impresa (cuadros blancos y negros) no es grano ni impureza: se descarta lo que
  // no tiene color y es casi blanco o casi negro.
  validos = validos.filter((c) => {
    const [, sat, brillo] = hsv(c.sr / c.area, c.sg / c.area, c.sb / c.area);
    return !(sat < 0.08 && (brillo > 0.8 || brillo < 0.22));
  });
  // También entran los que tocan el borde si tienen tamaño de grano (no el borde de la mesa).
  for (const c of comps) {
    if (c.borde && c.area >= areaMed * 0.4 && c.area < areaMed * 3) validos.push(c);
  }

  // 4b. Granos pegados: se parten buscando el centro de cada uno.
  // La distancia al borde es máxima en el centro de cada grano; cada píxel se asigna al centro más cercano.
  if (validos.some((c) => c.area > areaMed * A.pegados)) {
    const dist = new Float32Array(n);
    for (let i = 0; i < n; i++) dist[i] = masc[i] ? 1e6 : 0;
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (!dist[i]) continue;
        dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - w] + 1, dist[i - w - 1] + 1.4, dist[i - w + 1] + 1.4);
      }
    }
    for (let y = h - 2; y > 0; y--) {
      for (let x = w - 2; x > 0; x--) {
        const i = y * w + x;
        if (!dist[i]) continue;
        dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + w] + 1, dist[i + w + 1] + 1.4, dist[i + w - 1] + 1.4);
      }
    }
    const radioMed = Math.sqrt(areaMed / Math.PI);
    const separacion2 = (radioMed * A.separacionCentros) ** 2;
    const partidos: Comp[] = [];
    for (const c of validos) {
      if (c.area <= areaMed * A.pegados) { partidos.push(c); continue; }
      const idx = Array.from(pixeles.subarray(c.ini, c.fin)).sort((p, q) => dist[q] - dist[p]);
      const centros: number[] = [];
      for (const i of idx) {
        if (dist[i] < radioMed * A.profundidadCentro) break;
        const x = i % w, y = (i - x) / w;
        let lejos = true;
        for (const ce of centros) {
          const cx = ce % w, cy = (ce - cx) / w;
          if ((cx - x) ** 2 + (cy - y) ** 2 < separacion2) { lejos = false; break; }
        }
        if (lejos) centros.push(i);
      }
      if (centros.length < 2) { partidos.push(c); continue; }
      const partes = centros.map(() => nuevoComp());
      const cxs = centros.map((ce) => ce % w);
      const cys = centros.map((ce) => Math.floor(ce / w));
      for (const i of idx) {
        const x = i % w, y = (i - x) / w;
        let mejor = 0, dMejor = Infinity;
        for (let k = 0; k < centros.length; k++) {
          const d = (cxs[k] - x) ** 2 + (cys[k] - y) ** 2;
          if (d < dMejor) { dMejor = d; mejor = k; }
        }
        sumar(partes[mejor], i);
      }
      for (const parte of partes) {
        parte.partido = true;
        if (parte.area >= areaMed * A.ruido) partidos.push(parte);
      }
    }
    validos = partidos;
  }

  const brilloMed = mediana(
    validos
      .filter((c) => c.area > areaMed * 0.7 && c.area < areaMed * 1.4)
      .map((c) => hsv(c.sr / c.area, c.sg / c.area, c.sb / c.area)[2]),
  );

  // Color del grano sano de referencia: el mediano de la foto. El clasificador mide todo respecto de él.
  const tipicos = validos.filter((c) => c.area > areaMed * 0.7 && c.area < areaMed * 1.4);
  const refRgb: [number, number, number] = [
    mediana(tipicos.map((c) => c.sr / c.area)) || 1,
    mediana(tipicos.map((c) => c.sg / c.area)) || 1,
    mediana(tipicos.map((c) => c.sb / c.area)) || 1,
  ];

  // 5. Clasificación: reglas para lo que se ve en el grano entero; el clasificador, para los defectos locales.
  const granos: Grano[] = [];
  const conteo: Record<Clase, number> = { sano: 0, quebrado: 0, danado: 0, verde: 0, impureza: 0 };
  const areas: Record<Clase, number> = { sano: 0, quebrado: 0, danado: 0, verde: 0, impureza: 0 };
  let dudosos = 0;
  // Primera pasada: qué dicen las reglas de cada grano y, si hay clasificador, qué dice él.
  const juicios: { c: Comp; k: number; clase: Clase; confianza: number; p: number[] | null }[] = [];

  for (const c of validos) {
    const [tono, sat, brillo] = hsv(c.sr / c.area, c.sg / c.area, c.sb / c.area);
    const ancho = c.x1 - c.x0 + 1;
    const alto = c.y1 - c.y0 + 1;
    const alargado = Math.max(ancho, alto) / Math.max(1, Math.min(ancho, alto));
    const relleno = c.area / (ancho * alto);
    const k = c.area > areaMed * A.pegados ? Math.max(2, Math.round(c.area / areaMed)) : 1;
    const relArea = c.area / areaMed;
    const relBrillo = brilloMed > 0 ? brillo / brilloMed : 1;

    let clase: Clase = 'sano';
    let confianza = 0.9;
    const cerca = (valor: number, umbral: number, margen: number) => Math.abs(valor - umbral) < margen;

    if (sat < A.impurezaSaturacion || (k === 1 && alargado > A.impurezaAlargado) || tono > A.verdeTonoMax) {
      clase = 'impureza';
      if (cerca(sat, A.impurezaSaturacion, 0.04)) confianza = 0.55;
    } else if (tono >= A.verdeTonoMin) {
      clase = 'verde';
      if (cerca(tono, A.verdeTonoMin, 6)) confianza = 0.55;
    } else if (relBrillo < A.danadoBrillo) {
      clase = 'danado';
      if (cerca(relBrillo, A.danadoBrillo, 0.06)) confianza = 0.55;
    } else if (k === 1 && (relArea < A.quebradoArea || (!c.partido && relleno < A.quebradoRelleno))) {
      clase = 'quebrado';
      if (cerca(relArea, A.quebradoArea, 0.07)) confianza = 0.55;
    } else {
      if (cerca(tono, A.verdeTonoMin, 6) || cerca(relBrillo, A.danadoBrillo, 0.06) || cerca(relArea, A.quebradoArea, 0.07)) {
        confianza = 0.6;
      }
    }
    // Las reglas miran el grano entero. Una mancha, una grieta o la piel pelada no cambian su color
    // promedio: para eso está el clasificador, que mira el grano por dentro.
    let p: number[] | null = null;
    if (c.area >= 60) {
      const rgb = new Uint8Array(ancho * alto * 3);
      const mascara = new Uint8Array(ancho * alto);
      let dentro = 0;
      for (let y = c.y0; y <= c.y1; y++) {
        for (let x = c.x0; x <= c.x1; x++) {
          const i = y * w + x;
          const o = (y - c.y0) * ancho + (x - c.x0);
          rgb[o * 3] = data[i * 4]; rgb[o * 3 + 1] = data[i * 4 + 1]; rgb[o * 3 + 2] = data[i * 4 + 2];
          // Solo el interior: el borde se mezcla con el color de la bandeja.
          if (etiqueta[i] === c.id && etiqueta[i - 1] === c.id && etiqueta[i + 1] === c.id && etiqueta[i - w] === c.id && etiqueta[i + w] === c.id) {
            mascara[o] = 1;
            dentro++;
          }
        }
      }
      if (dentro >= 40) {
        const entrada = entradaCompleta(rgb, mascara, ancho, alto, refRgb);
        if (recortes) recortes.push({ x: c.sx / c.area / w, y: c.sy / c.area / h, entrada });
        if (modelo) p = probDesdeEntrada(modelo, entrada);
        // Reglas que miran el grano por dentro, con los rasgos medidos respecto del grano sano de la foto:
        // qué parte está oscura, manchada, verde o con el interior amarillo a la vista.
        const ras = entrada.subarray(entrada.length - 16);
        const [brilloRel, , , , oscuro, muyOscuro, verde, morado, marron, , , , , , amarillo, gris] = ras;
        const R = A.reglas;
        // La marca de escala impresa mezcla blanco y negro: sin color y con mucho contraste. No se cuenta.
        if (gris > R.impurezaGris && ras[3] > R.marcaContraste) continue;
        if (k === 1 && alargado > A.impurezaAlargado) { clase = 'impureza'; confianza = 0.8; }
        else if (gris > R.impurezaGris) { clase = 'impureza'; confianza = 0.7; }
        else if (verde > R.verde) { clase = 'verde'; confianza = verde > R.verde + 0.15 ? 0.85 : 0.6; }
        else if (brilloRel < R.danadoBrillo || muyOscuro > R.danadoMuyOscuro || oscuro > R.danadoOscuro || morado + marron > R.danadoMancha) {
          clase = 'danado';
          confianza = brilloRel < R.danadoBrillo - 0.08 || muyOscuro > R.danadoMuyOscuro * 2 ? 0.85 : 0.6;
        } else if (k === 1 && (relArea < A.quebradoArea || amarillo > R.quebradoAmarillo)) { clase = 'quebrado'; confianza = 0.65; }
        else { clase = 'sano'; confianza = k > 1 ? 0.6 : 0.85; }
      }
    }
    juicios.push({ c, k, clase, confianza, p });
  }

  // Segunda pasada: la decisión final de cada grano.
  // El clasificador se entrenó con granos reales y mira el grano por dentro (manchas, grietas, piel
  // pelada). Las reglas miran el color y la forma del grano entero. Ninguno sirve en todas las fotos:
  // el clasificador falla si la luz o la cámara se alejan mucho de lo que vio al entrenar; las reglas
  // fallan con granos pálidos. Se calcula lo que diría cada uno y se usa el que da un resultado creíble.
  const segunModelo = juicios.map((j) => {
    const { c, k, p } = j;
    if (!p) return { clase: j.clase, confianza: j.confianza };
    const ancho = c.x1 - c.x0 + 1;
    const alto = c.y1 - c.y0 + 1;
    const alargado = Math.max(ancho, alto) / Math.max(1, Math.min(ancho, alto));
    if (k === 1 && alargado > A.impurezaAlargado) return { clase: 'impureza' as Clase, confianza: 0.8 };
    // En una muestra real casi todos los granos son sanos: a «sano» se le pide menos seguridad.
    // Si no llega a ese piso, gana el defecto más probable.
    const mejor = p.indexOf(Math.max(...p));
    let elegido = mejor;
    if (p[0] >= (modelo!.pisoSano ?? A.pisoSano)) elegido = 0;
    else if (mejor === 0) elegido = 1 + p.slice(1).indexOf(Math.max(...p.slice(1)));
    let confianza = p[elegido];
    if (p[elegido] < A.modeloFirme) confianza = Math.min(confianza, 0.55); // si duda, que lo mire una persona
    return { clase: modelo!.clases[elegido] as Clase, confianza };
  });
  const granosDe = (lista: { clase: Clase }[]) => lista.reduce((a, x, i) => a + (x.clase !== 'sano' ? juicios[i].k : 0), 0);
  const todos = juicios.reduce((a, j) => a + j.k, 0) || 1;
  const hayModelo = juicios.some((j) => j.p);
  const defectoModelo = granosDe(segunModelo) / todos;
  const defectoReglas = granosDe(juicios) / todos;
  // Más de la mitad de la muestra con defecto no es creíble: casi siempre es el método, no el grano.
  const usarModelo = hayModelo && (defectoModelo <= A.defectoCreible || defectoReglas > A.defectoCreible);
  let conDefecto = 0;
  for (let i = 0; i < juicios.length; i++) {
    const { c, k } = juicios[i];
    let { clase, confianza } = usarModelo ? segunModelo[i] : juicios[i];
    if (clase !== 'sano') conDefecto += k;
    if (k > 1) confianza = Math.min(confianza, 0.6);
    if (c.partido) confianza = Math.min(confianza, 0.8);
    if (confianza < 0.7) dudosos += k;

    conteo[clase] += k;
    areas[clase] += c.area;
    granos.push({
      x: c.sx / c.area / w,
      y: c.sy / c.area / h,
      r: (Math.sqrt(c.area / Math.PI) * 1.35) / w,
      clase,
      confianza,
      area: c.area,
      n: k,
    });
  }

  const areaTotal = Object.values(areas).reduce((a, b) => a + b, 0);
  const porcentajes = { sano: 0, quebrado: 0, danado: 0, verde: 0, impureza: 0 } as Record<Clase, number>;
  if (areaTotal > 0) {
    for (const k of Object.keys(areas) as Clase[]) porcentajes[k] = Math.round((areas[k] / areaTotal) * 1000) / 10;
  }
  const total = Object.values(conteo).reduce((a, b) => a + b, 0);

  // 6. Avisos sobre la foto.
  const avisos: Aviso[] = [];
  let brillo = 0;
  let muestras = 0;
  for (let i = 0; i < n; i += 7) {
    brillo += Math.max(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]) / 255;
    muestras++;
  }
  if (brillo / muestras < A.avisoOscura) avisos.push('oscura');
  const fueraDeBandeja = comps.filter((c) => c.borde && c.area >= areaMed * 3).reduce((a, c) => a + c.area, 0);
  if (fueraDeBandeja / n > A.avisoEncuadre) avisos.push('encuadre');
  const pegados = validos.filter((c) => c.partido || c.area > areaMed * A.pegados).length;
  if (validos.length > 0 && pegados / validos.length > A.avisoAmontonados) avisos.push('amontonados');
  if (total > 0 && total < A.avisoPocos) avisos.push('pocos');

  if (total > 0 && conDefecto / total > A.avisoMuchosDefectos) avisos.push('muchos_defectos');
  // Si había clasificador pero su resultado no era creíble, se avisa que esta foto se resolvió con las reglas.
  if (hayModelo && !usarModelo) avisos.push('sin_clasificador');
  const versionModelo = usarModelo ? modelo!.version : VERSION_MODELO;
  return { ancho: w, alto: h, granos, conteo, porcentajes, total, dudosos, versionModelo, avisos };
}

// Resume una o varias fotos de la misma muestra: conteo y porcentaje por clase, ponderado por área.
// Se usa al juntar varias fotos y al recalcular después de una corrección manual.
export function resumir(listas: Grano[][]) {
  const conteo: Record<Clase, number> = { sano: 0, quebrado: 0, danado: 0, verde: 0, impureza: 0 };
  const areas: Record<Clase, number> = { sano: 0, quebrado: 0, danado: 0, verde: 0, impureza: 0 };
  let dudosos = 0;
  for (const granos of listas) {
    for (const g of granos) {
      conteo[g.clase] += g.n;
      areas[g.clase] += g.area;
      if (g.confianza < 0.7) dudosos += g.n;
    }
  }
  const areaTotal = Object.values(areas).reduce((a, b) => a + b, 0);
  const porcentajes: Record<Clase, number> = { sano: 0, quebrado: 0, danado: 0, verde: 0, impureza: 0 };
  if (areaTotal > 0) {
    for (const k of Object.keys(areas) as Clase[]) porcentajes[k] = Math.round((areas[k] / areaTotal) * 1000) / 10;
  }
  const total = Object.values(conteo).reduce((a, b) => a + b, 0);
  return { conteo, porcentajes, total, dudosos };
}

// Lee una foto (de la cámara o de la galería), la reduce y la analiza.
// Devuelve también el JPEG reducido, que es el que se guarda como respaldo.
// Con `sinClasificador` se usan solo las reglas: sirve para comparar en la pantalla de evaluación.
export async function analizarImagen(archivo: Blob, sinClasificador = false): Promise<{ resultado: Resultado; jpeg: Blob }> {
  const bitmap = await createImageBitmap(archivo, { imageOrientation: 'from-image' });
  const escala = Math.min(1, AJUSTES.ladoMax / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * escala);
  const h = Math.round(bitmap.height * escala);
  const lienzo = document.createElement('canvas');
  lienzo.width = w;
  lienzo.height = h;
  const ctx = lienzo.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(bitmap, 0, 0, w, h);
  const modelo = sinClasificador ? null : await cargarModelo();
  const resultado = analizarPixeles(ctx.getImageData(0, 0, w, h).data, w, h, modelo);
  const jpeg: Blob = await new Promise((ok, mal) =>
    lienzo.toBlob((b) => (b ? ok(b) : mal(new Error('No se pudo guardar la foto'))), 'image/jpeg', 0.82),
  );
  return { resultado, jpeg };
}
