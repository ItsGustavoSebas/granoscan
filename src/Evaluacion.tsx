// Evaluación: la misma tarea resuelta sin IA y con IA, sobre los mismos casos de prueba.
// Sirve para decidir con evidencia qué módulos usan IA y cuáles no, y para mostrarlo.
//
//   A. Entender una frase dicha de corrido: reglas (sin IA) contra el modelo de lenguaje.
//   B. Clasificar los granos de una foto: reglas (sin IA) contra reglas + revisión con IA de los dudosos.
//
// Las tres bandejas incluidas son dibujos con respuesta conocida (pruebas/generar_bandeja.py).
// Los casos reales se agregan aquí mismo: una foto y el conteo hecho a mano.
import { useState } from 'react';
import { supabase } from './supabase';
import { analizarImagen } from './vision/analizar';
import { mosaicoDeGranos } from './vision/mosaico';
import { datosEnFrase } from './voz';
import { CLASES, type Clase, type Grano } from './tipos';
import { useIdioma } from './i18n';

type Campos = { productor?: string; placa?: string; peso?: string; precio?: string; humedad?: string };
const CAMPOS: (keyof Campos)[] = ['productor', 'placa', 'peso', 'precio', 'humedad'];

// Frases de prueba: de la más ordenada a la más libre. Los nombres y placas son de ejemplo.
const FRASES: { frase: string; esperado: Campos }[] = [
  { frase: 'Quiero escanear los granos del productor Juan Pérez, con la placa 2847 KTR, el precio es 310 y la humedad es 13,5', esperado: { productor: 'Juan Pérez', placa: '2847-KTR', precio: '310', humedad: '13,5' } },
  { frase: 'quiero escanear una muestra de soya del productor Ramón Vaca con la placa 1234 ABC el precio es 305,5 y la humedad es 14', esperado: { productor: 'Ramón Vaca', placa: '1234-ABC', precio: '305,5', humedad: '14' } },
  { frase: 'escanear una muestra del productor Los Tajibos', esperado: { productor: 'Los Tajibos' } },
  { frase: 'recibir un camión de don Pedro Suárez, pesa 28,4 toneladas y la humedad es 12', esperado: { productor: 'Pedro Suárez', peso: '28,4', humedad: '12' } },
  { frase: 'llegó el camión 3391 LMN de la cooperativa San Julián, vamos a revisar sus granos', esperado: { productor: 'cooperativa San Julián', placa: '3391-LMN' } },
  { frase: 'anótame una muestra, el camión es el 5120 TRB, lo trae Agropecuaria El Cerro y le pagamos a 298 la tonelada', esperado: { productor: 'Agropecuaria El Cerro', placa: '5120-TRB', precio: '298' } },
  { frase: 'vamos a analizar los granos que trajo la señora Marta Roca, vienen con trece y medio de humedad', esperado: { productor: 'Marta Roca', humedad: '13,5' } },
  { frase: 'nueva muestra: veintiocho toneladas, placa 4410 PQR, humedad catorce coma dos', esperado: { placa: '4410-PQR', peso: '28', humedad: '14,2' } },
  { frase: 'el de la placa 2209 HJK trae soya de Hermanos Justiniano, precio 315, pesa 30 toneladas', esperado: { productor: 'Hermanos Justiniano', placa: '2209-HJK', precio: '315', peso: '30' } },
  { frase: 'quiero escanear una muestra', esperado: {} },
];

const limpio = (v: unknown) =>
  String(v ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9,]/g, ' ').replace(/\s+/g, ' ').trim();
const aNumero = (v: unknown) => parseFloat(String(v ?? '').replace(',', '.'));

// ¿Coincide lo obtenido con lo esperado? Los números se comparan como números; los nombres, sin tildes ni mayúsculas.
function acierta(campo: keyof Campos, obtenido: unknown, esperado: string | undefined): boolean {
  const vacio = obtenido == null || String(obtenido).trim() === '';
  if (esperado == null) return vacio;
  if (vacio) return false;
  if (campo === 'productor') return limpio(obtenido).includes(limpio(esperado)) || limpio(esperado).includes(limpio(obtenido));
  if (campo === 'placa') return limpio(obtenido).replace(/ /g, '') === limpio(esperado).replace(/ /g, '');
  return Math.abs(aNumero(obtenido) - aNumero(esperado)) < 0.001;
}
const aciertos = (obtenido: Campos, esperado: Campos) => CAMPOS.filter((c) => acierta(c, obtenido[c], esperado[c])).length;

interface CasoFoto {
  nombre: string;
  url: string;
  verdad?: string; // archivo con la clase real de cada grano y dónde está
  real?: Record<Clase, number>; // o el conteo hecho a mano
  propio?: boolean;
}
// Bandejas armadas con granos reales del conjunto público «Soybean Seeds» (Lin et al., Mendeley Data,
// CC BY 4.0) que el clasificador no vio al entrenar. De cada grano se sabe la clase real.
const REALES: CasoFoto[] = [1, 2, 3].map((n) => ({ nombre: `Bandeja ${n} de granos reales`, url: `./evaluacion/real-${n}.jpg`, verdad: `./evaluacion/real-${n}.json` }));

const contar = (granos: Grano[]) => {
  const c = { sano: 0, quebrado: 0, danado: 0, verde: 0, impureza: 0 } as Record<Clase, number>;
  for (const g of granos) c[g.clase] += g.n;
  return c;
};
// Cuántos granos quedaron con la clase correcta.
// Si se conoce cada grano, se compara uno por uno; si solo hay conteo a mano, se estima con las diferencias por clase.
function bienClasificados(granos: Grano[], caso: CasoFoto, verdad: { x: number; y: number; clase: Clase }[] | null, proporcion: number): number {
  if (verdad) {
    let ok = 0;
    for (const real of verdad) {
      let mejor: Grano | null = null;
      let d = 0.03;
      for (const g of granos) {
        const dd = Math.hypot(g.x - real.x, (g.y - real.y) * proporcion);
        if (dd < d) { d = dd; mejor = g; }
      }
      if (mejor && mejor.clase === real.clase) ok++;
    }
    return ok;
  }
  const pred = contar(granos);
  const total = CLASES.reduce((a, c) => a + caso.real![c], 0);
  return Math.round(total - CLASES.reduce((a, c) => a + Math.abs(pred[c] - caso.real![c]), 0) / 2);
}

interface FilaFrase { reglas: Campos; ia: Campos | null; }
interface FilaFoto { total: number; reglas: number; red: number; ia: number | null; dudosos: number; }

export default function Evaluacion() {
  const { t } = useIdioma();
  const [frases, setFrases] = useState<(FilaFrase | null)[]>(FRASES.map(() => null));
  const [casos, setCasos] = useState<CasoFoto[]>(REALES);
  const [fotos, setFotos] = useState<Record<string, FilaFoto>>({});
  const [ocupado, setOcupado] = useState('');
  const [error, setError] = useState('');
  const [manual, setManual] = useState<Record<Clase, string>>({ sano: '', quebrado: '', danado: '', verde: '', impureza: '' });
  const [archivo, setArchivo] = useState<File | null>(null);
  const [copiado, setCopiado] = useState('');

  async function evaluarFrases() {
    if (!supabase) return;
    setError('');
    const salida: (FilaFrase | null)[] = [];
    for (let k = 0; k < FRASES.length; k++) {
      setOcupado(`Frase ${k + 1} de ${FRASES.length}…`);
      const reglas = datosEnFrase(FRASES[k].frase);
      let ia: Campos | null = null;
      try {
        const { data, error: e } = await supabase.functions.invoke('asistente', {
          body: {
            tipo: 'orden',
            texto: FRASES[k].frase,
            pantalla: 'inicio',
            estado: {},
            acciones: [
              {
                nombre: 'escanear_muestra',
                descripcion:
                  'Empezar a recibir un camión con los datos que la persona haya dicho. args (todos opcionales, solo lo dicho): {"productor": "nombre", "placa": "1234-ABC", "peso": "28,4" (toneladas), "precio": "310" (por tonelada), "humedad": "13,5"}',
              },
            ],
          },
        });
        if (e || !data || data.error) throw new Error(data?.error ?? 'sin respuesta');
        ia = (data.acciones?.find((a: any) => a.nombre === 'escanear_muestra')?.args ?? {}) as Campos;
      } catch (err: any) {
        setError('La IA no respondió: ' + (err?.message ?? 'error') + '. Revisa la conexión y la clave de OpenAI en Supabase.');
      }
      salida.push({ reglas, ia });
      setFrases([...salida, ...FRASES.slice(salida.length).map(() => null)]);
    }
    setOcupado('');
  }

  async function evaluarFoto(caso: CasoFoto) {
    setError('');
    setOcupado(`Analizando «${caso.nombre}»…`);
    try {
      const blob = await (await fetch(caso.url)).blob();
      const meta = caso.verdad ? await (await fetch(caso.verdad)).json() : null;
      const verdad = meta ? (meta.granos as { x: number; y: number; clase: Clase }[]) : null;
      // 1. Sin IA: solo reglas. 2. Con la red entrenada, en el teléfono.
      const sinIA = await analizarImagen(blob, true);
      const { resultado, jpeg } = await analizarImagen(blob);
      const proporcion = resultado.alto / resultado.ancho;
      const total = verdad ? verdad.length : CLASES.reduce((a, c) => a + caso.real![c], 0);
      const reglas = bienClasificados(sinIA.resultado.granos, caso, verdad, proporcion);
      const red = bienClasificados(resultado.granos, caso, verdad, proporcion);
      // 3. Además, el modelo de visión en la nube revisa los granos que la red dejó como dudosos.
      const indices = resultado.granos.map((g, i) => (g.confianza < 0.7 ? i : -1)).filter((i) => i >= 0).slice(0, 36);
      let ia: number | null = null;
      if (supabase && indices.length) {
        const url = URL.createObjectURL(jpeg);
        try {
          const imagen = await mosaicoDeGranos(url, resultado.granos, indices);
          const { data, error: e } = await supabase.functions.invoke('asistente', { body: { tipo: 'granos', imagen, cantidad: indices.length } });
          if (e || !data?.clases) throw new Error(data?.error ?? 'sin respuesta');
          const revisados = resultado.granos.map((g, i) => {
            const k = indices.indexOf(i);
            return k < 0 ? g : { ...g, clase: (data.clases[String(k + 1)] as Clase | undefined) ?? g.clase };
          });
          ia = bienClasificados(revisados, caso, verdad, proporcion);
        } catch (err: any) {
          setError('La IA en la nube no respondió: ' + (err?.message ?? 'error') + '.');
        } finally {
          URL.revokeObjectURL(url);
        }
      } else if (!indices.length) ia = red; // sin dudosos, no hay nada que revisar
      setFotos((f) => ({ ...f, [caso.nombre]: { total, reglas, red, ia, dudosos: indices.length } }));
    } catch {
      setError(`No pudimos leer la foto de «${caso.nombre}».`);
    }
    setOcupado('');
  }

  async function evaluarTodas() {
    for (const c of casos) await evaluarFoto(c);
  }

  function agregarCaso(e: React.FormEvent) {
    e.preventDefault();
    if (!archivo) return setError('Elige la foto de la muestra.');
    const real = Object.fromEntries(CLASES.map((c) => [c, parseInt(manual[c] || '0', 10) || 0])) as Record<Clase, number>;
    if (!CLASES.some((c) => real[c] > 0)) return setError('Escribe el conteo hecho a mano de cada clase.');
    setError('');
    setCasos((l) => [...l, { nombre: `Muestra real ${l.filter((x) => x.propio).length + 1}`, url: URL.createObjectURL(archivo), real, propio: true }]);
    setArchivo(null);
    setManual({ sano: '', quebrado: '', danado: '', verde: '', impureza: '' });
  }

  const hechas = frases.filter((f): f is FilaFrase => !!f);
  const totalCampos = hechas.length * CAMPOS.length;
  const okReglas = hechas.reduce((a, f, k) => a + aciertos(f.reglas, FRASES[k].esperado), 0);
  const conIA = hechas.filter((f) => f.ia);
  const okIA = hechas.reduce((a, f, k) => a + (f.ia ? aciertos(f.ia, FRASES[k].esperado) : 0), 0);
  const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)} %` : '—');

  const evaluadas = casos.filter((c) => fotos[c.nombre]);
  const granosTotales = evaluadas.reduce((a, c) => a + fotos[c.nombre].total, 0);
  const okReglasFoto = evaluadas.reduce((a, c) => a + fotos[c.nombre].reglas, 0);
  const okRed = evaluadas.reduce((a, c) => a + fotos[c.nombre].red, 0);
  const okNube = evaluadas.reduce((a, c) => a + (fotos[c.nombre].ia ?? fotos[c.nombre].red), 0);

  const resumen =
    `GranoScan · evaluación del ${new Date().toLocaleDateString('es-BO')}\n\n` +
    `A. Entender una frase (${hechas.length} frases, ${totalCampos} datos):\n` +
    `- Sin IA (reglas): ${okReglas} de ${totalCampos} datos correctos (${pct(okReglas, totalCampos)}).\n` +
    `- Con IA: ${okIA} de ${conIA.length * CAMPOS.length} datos correctos (${pct(okIA, conIA.length * CAMPOS.length)}).\n\n` +
    `B. Clasificar granos (${evaluadas.length} fotos, ${granosTotales} granos):\n` +
    `- Sin IA (reglas de color y forma): ${okReglasFoto} bien clasificados (${pct(okReglasFoto, granosTotales)}).\n` +
    `- Red entrenada, en el teléfono: ${okRed} bien clasificados (${pct(okRed, granosTotales)}).\n` +
    `- Red + revisión en la nube de los dudosos: ${okNube} bien clasificados (${pct(okNube, granosTotales)}).\n` +
    evaluadas.map((c) => `  · ${c.nombre}: reglas ${fotos[c.nombre].reglas}, red ${fotos[c.nombre].red}, con nube ${fotos[c.nombre].ia ?? 'sin datos'}, de ${fotos[c.nombre].total}; dudosos ${fotos[c.nombre].dudosos}`).join('\n');

  async function copiar() {
    try {
      await navigator.clipboard.writeText(resumen);
      setCopiado('Copiamos los resultados.');
    } catch {
      setCopiado('No pudimos copiar. Selecciona el texto de abajo.');
    }
  }

  return (
    <div className="ancho evaluacion">
      {ocupado && (
        <div className="velo">
          <div className="tarjeta">{ocupado}</div>
        </div>
      )}
      <h2>
        Con IA y <span className="pieza-resaltado">sin IA</span>.
      </h2>
      <p className="tenue">La misma tarea, resuelta de las dos formas, con los mismos casos de prueba.</p>
      {error && <p className="error">{error}</p>}

      <h3>A. Entender una frase dicha de corrido</h3>
      <p className="tenue">
        Sin IA: reglas en el teléfono, sin internet. Con IA: el modelo de lenguaje. Se cuenta cada dato: productor, placa, peso, precio y humedad.
      </p>
      <div className="acciones">
        <button className="boton pri chico" onClick={evaluarFrases} disabled={!supabase}>
          Evaluar las {FRASES.length} frases
        </button>
        {hechas.length > 0 && (
          <span className="tenue">
            Sin IA: <b>{okReglas} de {totalCampos}</b> ({pct(okReglas, totalCampos)}) · Con IA: <b>{okIA} de {conIA.length * CAMPOS.length}</b> ({pct(okIA, conIA.length * CAMPOS.length)})
          </span>
        )}
      </div>
      <div className="tarjeta tabla">
        <table>
          <thead>
            <tr>
              <th>Frase</th>
              <th>Sin IA</th>
              <th>Con IA</th>
            </tr>
          </thead>
          <tbody>
            {FRASES.map((f, k) => (
              <tr key={k}>
                <td className="frase">{f.frase}</td>
                <td>{frases[k] ? `${aciertos(frases[k]!.reglas, f.esperado)} de 5` : '—'}</td>
                <td>{frases[k]?.ia ? `${aciertos(frases[k]!.ia!, f.esperado)} de 5` : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3>B. Clasificar los granos de una foto</h3>
      <p className="tenue">
        Tres formas, sobre las mismas fotos: solo reglas de color y forma (sin IA); la red entrenada con granos reales, que corre en el teléfono sin
        internet; y la misma red más un modelo de visión en la nube que revisa los dudosos.
      </p>
      <div className="acciones">
        <button className="boton pri chico" onClick={evaluarTodas}>
          Evaluar las {casos.length} fotos
        </button>
        {evaluadas.length > 0 && (
          <span className="tenue">
            Bien clasificados de {granosTotales}: reglas <b>{okReglasFoto}</b> ({pct(okReglasFoto, granosTotales)}) · red <b>{okRed}</b> ({pct(okRed, granosTotales)}) · red + nube{' '}
            <b>{okNube}</b> ({pct(okNube, granosTotales)})
          </span>
        )}
      </div>
      <div className="tarjeta tabla">
        <table>
          <thead>
            <tr>
              <th>Caso</th>
              <th>Granos</th>
              <th>Bien, solo reglas</th>
              <th>Bien, red en el teléfono</th>
              <th>Dudosos</th>
              <th>Bien, red + nube</th>
            </tr>
          </thead>
          <tbody>
            {casos.map((c) => {
              const r = fotos[c.nombre];
              return (
                <tr key={c.nombre}>
                  <td>{c.nombre}</td>
                  <td>{r ? r.total : '—'}</td>
                  <td>{r ? r.reglas : '—'}</td>
                  <td>{r ? r.red : '—'}</td>
                  <td>{r ? r.dudosos : '—'}</td>
                  <td>{r ? (r.ia ?? 'sin respuesta') : '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="tenue">
        Las tres bandejas incluidas están armadas con granos reales de un conjunto público (Soybean Seeds, Lin et al., Mendeley Data, CC BY 4.0) que la
        red no vio al entrenar, pegados sobre una bandeja azul: los granos son reales, la bandeja es un montaje. En las muestras que agregues con conteo a
        mano, el número se estima a partir de las diferencias por clase.
      </p>

      <form className="tarjeta agregar" onSubmit={agregarCaso}>
        <b>Agregar una muestra real</b>
        <p className="tenue">Toma la foto de la bandeja y cuenta a mano cuántos granos hay de cada clase.</p>
        <label className="boton sec chico">
          {archivo ? archivo.name : 'Elegir la foto'}
          <input type="file" accept="image/*" hidden onChange={(e) => setArchivo(e.target.files?.[0] ?? null)} />
        </label>
        <div className="conteos">
          {CLASES.map((c) => (
            <label key={c}>
              {t('clase.' + c)}
              <input id={`real-${c}`} inputMode="numeric" value={manual[c]} onChange={(e) => setManual((m) => ({ ...m, [c]: e.target.value }))} placeholder="0" />
            </label>
          ))}
        </div>
        <button className="boton pri chico">Agregar a la evaluación</button>
      </form>

      {(hechas.length > 0 || evaluadas.length > 0) && (
        <>
          <h3>Resultados para copiar</h3>
          <pre className="tarjeta resumen">{resumen}</pre>
          <div className="acciones">
            <button className="boton sec chico" onClick={copiar}>
              Copiar los resultados
            </button>
            {copiado && <span className="tenue">{copiado}</span>}
          </div>
        </>
      )}
    </div>
  );
}
