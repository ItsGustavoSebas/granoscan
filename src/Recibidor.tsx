import { useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from './supabase';
import { analizarImagen, resumir } from './vision/analizar';
import { mosaicoDeGranos } from './vision/mosaico';
import { calcularDescuento, num, REGLAS_EJEMPLO } from './descuento';
import { CLASES, COLOR, type Clase, type Perfil, type Regla, type Resultado } from './tipos';
import { useIdioma } from './i18n';
import { Barras, Boleta, BotonPdf, CodigoQR, enlaceBoleta, FotoMarcada, Leyenda, type DatosBoleta } from './componentes';
import { Camara, type ControlCamara } from './Camara';
import { datosEnFrase, numeroDicho, placaDicha } from './voz';
import { useAsistente, usePantalla, type AccionAsistente } from './asistente';
import { exportarBoletaPdf } from './componentes';
import { EVENTO_PRELLENAR, tomarPrellenado } from './prellenado';
import { cn } from '@/lib/utils';

type Paso = 'datos' | 'foto' | 'resultado' | 'boleta';
const PASOS: Paso[] = ['datos', 'foto', 'resultado', 'boleta'];
const MAX_FOTOS = 3;

interface Correccion {
  indice: number;
  clase_modelo: Clase;
  clase_corregida: Clase;
}

// Una foto de la muestra, con su análisis y las correcciones manuales que se le hicieron.
interface Toma {
  resultado: Resultado;
  jpeg: Blob;
  url: string;
  correcciones: Correccion[];
}

async function sha256(b: Blob) {
  const h = await crypto.subtle.digest('SHA-256', await b.arrayBuffer());
  return [...new Uint8Array(h)].map((x) => x.toString(16).padStart(2, '0')).join('');
}

// Lo que el asistente pregunta en el paso de datos, en orden.
const CAMPOS = ['placa', 'productor', 'peso', 'humedad'] as const;
const PREGUNTA: Record<(typeof CAMPOS)[number], string> = {
  placa: 'Paso uno de cuatro. Dime la placa del camión. Si no la tienes, di: saltar.',
  productor: '¿Cuál es el nombre del productor? Si no lo sabes, di: saltar.',
  peso: '¿Cuánto pesa la carga, en toneladas? Por ejemplo: veintiocho coma cuatro. Si no lo sabes, di: saltar.',
  humedad: '¿Qué humedad marcó tu medidor? Si no la mediste, di: saltar.',
};
const AYUDA: Record<Paso, string> = {
  datos: 'Estamos anotando los datos del camión. Responde lo que te pregunto, o di saltar para dejarlo vacío. También puedes escribir en la pantalla.',
  foto: 'Pon los granos en la bandeja, en una sola capa y sin amontonar. Sostén el teléfono arriba de la bandeja hasta que llene la pantalla. Entonces di: foto.',
  resultado: 'Ya está el resultado. Los aros de color marcan los granos con defecto. Si estás de acuerdo, di: confirmar. Si quieres otra foto, di: otra foto. Si un grano está mal, tócalo en la pantalla.',
  boleta: 'La recepción ya está lista. Muestra el código al productor. Para empezar otra, di: nueva recepción.',
};

// Flujo del recibidor: datos del camión → fotos → resultado → boleta.
// Sin perfil (modo de prueba) hace todo igual, pero no guarda.
export default function Recibidor({ perfil }: { perfil: Perfil | null }) {
  const [paso, setPaso] = useState<Paso>('datos');
  const [placa, setPlaca] = useState('');
  const [productor, setProductor] = useState('');
  const [peso, setPeso] = useState('');
  const [humedad, setHumedad] = useState('');
  const [precio, setPrecio] = useState('');
  const [reglas, setReglas] = useState<Regla[]>(REGLAS_EJEMPLO);
  const [tablaId, setTablaId] = useState<string | null>(null);
  const [tomas, setTomas] = useState<Toma[]>([]);
  const [activa, setActiva] = useState(0);
  const [elegido, setElegido] = useState(-1);
  const [ocupado, setOcupado] = useState('');
  // La foto que se está analizando: Soyi la recorre con la lupa mientras dura el análisis.
  const [escaneo, setEscaneo] = useState('');
  // Se carga el motor de Soyi mientras se completan los datos: llega a tiempo al barrido.
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: no-preference)').matches) void import('@/components/marca/frambu-motor');
  }, []);
  const [error, setError] = useState('');
  const [guardada, setGuardada] = useState<{ numero: number; codigo: string } | null>(null);
  const [capturada, setCapturada] = useState(new Date().toISOString());
  const [campo, setCampo] = useState(0);
  const [sinCamara, setSinCamara] = useState(false);
  const [notaIA, setNotaIA] = useState('');
  const camara = useRef<ControlCamara>(null);
  const { t } = useIdioma();

  // Lo que anota el asistente se escribe en vivo, letra por letra y un campo tras otro, con el campo
  // resaltado: la persona ve cómo se llena. Con menos movimiento pedido, aparece de una vez.
  const [llenando, setLlenando] = useState<string | null>(null);
  const escribiendo = useRef<Record<string, number>>({});
  const PONER = { placa: setPlaca, productor: setProductor, peso: setPeso, humedad: setHumedad, precio: setPrecio };
  type CampoEscrito = keyof typeof PONER;
  function escribir(lista: [CampoEscrito, string][]) {
    const enVivo = matchMedia('(prefers-reduced-motion: no-preference)').matches;
    let espera = 0;
    for (const [c, valor] of lista) {
      clearTimeout(escribiendo.current[c]);
      if (!enVivo || !valor) {
        PONER[c](valor);
        continue;
      }
      const empezar = () => {
        document.getElementById(c)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
        setLlenando(c);
        let i = 0;
        const letra = () => {
          i++;
          PONER[c](valor.slice(0, i));
          if (i < valor.length) escribiendo.current[c] = window.setTimeout(letra, 55);
          else escribiendo.current[c] = window.setTimeout(() => setLlenando((l) => (l === c ? null : l)), 350);
        };
        PONER[c]('');
        letra();
      };
      escribiendo.current[c] = window.setTimeout(empezar, espera);
      espera += valor.length * 55 + 420;
    }
  }
  // Sin limpieza al desmontar: en desarrollo (StrictMode) cortaba la escritura de los datos recién dejados.

  // Con todos los datos preguntados, la recepción se queda en el paso 1: la persona los revisa y
  // pasa a la foto cuando quiere (diciendo «foto» o con «Continuar»). Nunca cambia de pantalla sola.
  const [listos, setListos] = useState(false);
  const LISTOS = 'Ya están los datos del camión. Revísalos en la pantalla y, cuando estén bien, di: foto, o toca Continuar.';

  // Datos que dejó el asistente («quiero escanear una muestra del productor tal»): se anotan y la
  // recepción empieza siempre en el paso 1, en el primer dato que falta. Nunca salta a la cámara.
  useEffect(() => {
    const aplicar = () => {
      const d = tomarPrellenado();
      if (!d) return;
      tomas.forEach((x) => URL.revokeObjectURL(x.url));
      setTomas([]);
      setGuardada(null);
      setError('');
      escribir([
        ['placa', d.placa ?? ''],
        ['productor', d.productor ?? ''],
        ['peso', d.peso ?? ''],
        ['humedad', d.humedad ?? ''],
        ['precio', d.precio ?? ''],
      ]);
      const dados = [d.placa, d.productor, d.peso, d.humedad];
      const falta = dados.findIndex((v) => !v);
      setCampo(falta < 0 ? 0 : falta);
      setListos(falta < 0);
      setPaso('datos');
      // Repite lo anotado, para que la persona lo confirme de oído, y dice qué sigue.
      const anotado = [
        d.productor && `productor ${d.productor}`,
        d.placa && `placa ${d.placa.replace('-', ' ')}`,
        d.peso && `${d.peso} toneladas`,
        d.precio && `precio ${d.precio} por tonelada`,
        d.humedad && `humedad ${d.humedad} por ciento`,
      ].filter(Boolean);
      setTimeout(
        () =>
          decir(
            (anotado.length ? `Anotado: ${anotado.join(', ')}. ` : 'Empezamos una recepción nueva. ') +
              (falta < 0 ? LISTOS : PREGUNTA[CAMPOS[falta]]),
          ),
        120,
      );
    };
    aplicar();
    window.addEventListener(EVENTO_PRELLENAR, aplicar);
    return () => window.removeEventListener(EVENTO_PRELLENAR, aplicar);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Tabla de descuentos vigente del acopio.
  useEffect(() => {
    if (!supabase || !perfil) return;
    supabase
      .from('tablas_descuento')
      .select('id, version, reglas_descuento(factor, tolerancia, descuento_por_punto, rechazo_desde)')
      .order('version', { ascending: false })
      .limit(1)
      .then(({ data }) => {
        const tabla = data?.[0] as any;
        if (tabla?.reglas_descuento?.length) {
          setTablaId(tabla.id);
          setReglas(
            tabla.reglas_descuento.map((r: any) => ({
              factor: r.factor,
              tolerancia: +r.tolerancia,
              descuento_por_punto: +r.descuento_por_punto,
              rechazo_desde: r.rechazo_desde == null ? null : +r.rechazo_desde,
            })),
          );
        }
      });
  }, [perfil]);

  const aNumero = (v: string) => (v ? parseFloat(v.replace(',', '.')) : null);
  const pesoN = aNumero(peso);
  const humedadN = aNumero(humedad);
  const precioN = aNumero(precio);
  const resumen = useMemo(() => (tomas.length ? resumir(tomas.map((x) => x.resultado.granos)) : null), [tomas]);
  const descuento = useMemo(
    () => (resumen ? calcularDescuento(resumen.porcentajes, humedadN, reglas) : null),
    [resumen, humedadN, reglas],
  );
  const neto = pesoN != null && descuento ? Math.round(pesoN * (1 - descuento.total / 100) * 1000) / 1000 : null;
  const corregidos = tomas.reduce((a, x) => a + x.correcciones.length, 0);

  const datosBoleta: DatosBoleta | null =
    resumen && descuento
      ? {
          numero: guardada?.numero ?? null,
          placa,
          productor,
          capturada_en: capturada,
          humedad: humedadN,
          peso_bruto_t: pesoN,
          peso_neto_t: descuento.rechazo ? null : neto,
          descuento_total: descuento.total,
          granos_total: resumen.total,
          porcentajes: resumen.porcentajes,
          precio_t: precioN,
          rechazo: descuento.rechazo,
        }
      : null;

  // ---- Asistente de voz -------------------------------------------------
  const { activo: asistente, decir } = useAsistente();

  // Va a la primera pregunta sin responder; si no queda ninguna, pasa a la foto.
  function seguirDatos(v: { placa: string; productor: string; peso: string; humedad: string }, desde = 0) {
    const orden = [v.placa, v.productor, v.peso, v.humedad];
    let n = -1;
    for (let k = desde; k < CAMPOS.length; k++) if (!orden[k]) { n = k; break; }
    if (n < 0) {
      setListos(true);
      setPaso('datos');
      decir(LISTOS);
    } else if (n === campo && paso === 'datos' && !listos) decir(PREGUNTA[CAMPOS[n]]);
    else {
      setListos(false);
      setCampo(n);
      setPaso('datos');
      if (n === campo) decir(PREGUNTA[CAMPOS[n]]);
    }
  }

  // Pasa al siguiente dato que falta (los que ya tienen valor no se vuelven a preguntar). `nuevo` es el
  // que se acaba de responder: todavía no está en el estado. Sin ninguno que falte, quedan listos.
  function siguienteCampo(desde: number, nuevo?: [(typeof CAMPOS)[number], string]) {
    const v: Record<string, string> = { placa, productor, peso, humedad };
    if (nuevo) v[nuevo[0]] = nuevo[1];
    for (let k = desde + 1; k < CAMPOS.length; k++) {
      if (!v[CAMPOS[k]]) {
        setListos(false);
        setCampo(k);
        return;
      }
    }
    setListos(true);
    decir(LISTOS);
  }

  function tomarFoto() {
    if (paso !== 'foto') {
      setPaso('foto');
      return false as const;
    }
    if (sinCamara) return 'Este teléfono no nos deja usar la cámara desde aquí. Toca el botón «Tomar foto».';
    camara.current?.capturar();
    return false as const;
  }

  function textoResultado(r = resumen, d = descuento) {
    if (!r || !d) return 'Todavía no hay un resultado. Primero tome la foto.';
    const fuera = 100 - r.porcentajes.sano;
    return (
      `Conté ${r.total} granos. Fuera de calidad: ${num(fuera)} por ciento. ` +
      (d.rechazo ? `Atención: la carga queda rechazada. ${d.rechazo.replace(/%/g, 'por ciento')}. ` : `El descuento es ${num(d.total)} por ciento. `) +
      'Si estás de acuerdo, di: confirmar. Para tomar otra foto, di: otra foto.'
    );
  }

  // Anota en la recepción abierta solo los datos que se dijeron; los demás quedan como están.
  // En los datos, sigue con la primera pregunta que falta; en otro paso, solo confirma.
  function anotar(x: Record<string, unknown>) {
    const v = {
      placa: x.placa ? placaDicha(String(x.placa)) : placa,
      productor: x.productor ? String(x.productor) : productor,
      peso: x.peso != null ? (numeroDicho(String(x.peso)) ?? peso) : peso,
      humedad: x.humedad != null ? (numeroDicho(String(x.humedad)) ?? humedad) : humedad,
    };
    // Solo se escribe lo que cambió, en vivo.
    const precioDicho = x.precio != null ? numeroDicho(String(x.precio)) : null;
    escribir(
      ([
        ['placa', v.placa !== placa ? v.placa : null],
        ['productor', v.productor !== productor ? v.productor : null],
        ['peso', v.peso !== peso ? v.peso : null],
        ['humedad', v.humedad !== humedad ? v.humedad : null],
        ['precio', precioDicho],
      ] as [CampoEscrito, string | null][]).filter((e): e is [CampoEscrito, string] => e[1] != null),
    );
    if (paso === 'datos') {
      seguirDatos(v);
      return false as const;
    }
    return 'Anotado.';
  }

  // Lo que se puede pedir en cada paso. La IA elige entre estas acciones.
  function acciones(): Record<string, AccionAsistente> {
    const a: Record<string, AccionAsistente> = {
      poner_datos: {
        descripcion: 'Anotar datos del camión en la recepción abierta, sin borrar los demás. Úsala siempre que la persona diga o quiera agregar la placa, el productor, el peso, el precio o la humedad. args (todos opcionales, solo los que la persona dijo): {"placa": "1234-ABC", "productor": "nombre", "peso": "28,4" (toneladas), "precio": "310" (por tonelada), "humedad": "13,5" (porcentaje)}',
        hacer: anotar,
      },
      nueva_recepcion: { descripcion: 'Empezar una recepción nueva, borrando la actual. Sin args.', hacer: () => { nueva(); return 'Empezamos una recepción nueva. ' + PREGUNTA.placa; } },
    };
    if (paso === 'datos') {
      a.saltar_pregunta = { descripcion: 'Dejar vacío el dato que se está preguntando y pasar al siguiente. Sin args.', hacer: () => { siguienteCampo(campo); return false; } };
      a.abrir_camara = { descripcion: 'Pasar a la foto de la muestra, abriendo la cámara. Sin args.', hacer: () => { setPaso('foto'); return false; } };
    }
    if (paso === 'foto') {
      a.tomar_foto = { descripcion: 'Tomar la foto ahora. Sin args.', hacer: tomarFoto };
      a.volver = { descripcion: 'Volver al paso anterior. Sin args.', hacer: () => { setPaso(tomas.length ? 'resultado' : 'datos'); return false; } };
    }
    if (paso === 'resultado') {
      a.revisar_con_ia = { descripcion: 'Pedir a la IA que revise los granos dudosos de la foto. Sin args.', hacer: () => { void revisarConIA(); return false; } };
      a.leer_resultado = { descripcion: 'Decir el resultado del análisis en voz alta. Sin args.', hacer: () => textoResultado() };
      a.confirmar = { descripcion: 'Aceptar el resultado y guardar la recepción. Sin args.', hacer: () => { void confirmar(); return false; } };
      a.otra_foto = { descripcion: 'Tomar otra foto de la misma muestra (máximo 3). Sin args.', hacer: () => (tomas.length >= MAX_FOTOS ? 'Ya hay tres fotos, que es el máximo.' : (setPaso('foto'), false)) };
      a.quitar_foto = { descripcion: 'Quitar la foto que se está viendo. Sin args.', hacer: () => { quitarFoto(); return 'Quité la foto.'; } };
      a.editar_datos = { descripcion: 'Volver a los datos del camión para corregirlos. Sin args.', hacer: () => { setPaso('datos'); return false; } };
    }
    if (paso === 'boleta') {
      a.descargar_pdf = {
        descripcion: 'Descargar la boleta en PDF. Sin args.',
        hacer: async () => {
          if (!datosBoleta) return 'Todavía no hay boleta.';
          const ok = await exportarBoletaPdf(datosBoleta, guardada?.codigo ?? null);
          return ok ? 'Descargué la boleta en PDF.' : 'No pudimos generar el PDF. Inténtalo con el botón.';
        },
      };
    }
    return a;
  }

  usePantalla({
    nombre: 'recepción',
    estado: () => ({
      paso,
      pregunta_actual: paso === 'datos' ? CAMPOS[campo] : null,
      datos: { placa, productor, peso, precio, humedad },
      fotos: tomas.length,
      resultado: resumen ? { granos: resumen.total, porcentajes: resumen.porcentajes, dudosos: resumen.dudosos, descuento: descuento?.total, rechazo: descuento?.rechazo ?? null } : null,
      boleta_guardada: guardada?.numero ?? null,
      modo_prueba: !perfil,
    }),
    acciones,
    ayuda: () => AYUDA[paso],
    sugerencias: () =>
      paso === 'datos'
        ? ['Saltar', 'Abre la cámara', 'Ayuda']
        : paso === 'foto'
          ? ['Foto', 'Ayuda']
          : paso === 'resultado'
            ? ['Confirmar', 'Otra foto', '¿Cuánto es el descuento?']
            : ['Descarga el PDF', 'Nueva recepción'],
    alActivar: () => {
      if (paso === 'datos') {
        setCampo(0);
        setListos(false);
        decir('Hola. Soy el asistente de GranoScan y te voy a guiar. ' + PREGUNTA.placa);
      } else if (paso === 'foto') decir(AYUDA.foto);
      else if (paso === 'resultado') decir(textoResultado());
      else decir(AYUDA.boleta);
    },
    // Palabras clave: sin internet y al instante.
    reglas: (x, crudo) => {
      const dice = (...palabras: string[]) => palabras.some((w) => new RegExp(`\\b${w}`).test(x));
      const corto = x.split(' ').length <= 3;
      // Datos dichos de corrido («la placa es 2847 KTR, el productor Juan Pérez»): se anotan aquí,
      // en la recepción abierta, sin empezar otra.
      if (!dice('nueva', 'otra recepcion')) {
        const d = datosEnFrase(crudo);
        if (Object.keys(d).length) {
          const r = anotar(d);
          if (r) decir(r);
          return true;
        }
        // «Quiero agregar la placa»: sin el valor, va a esa pregunta.
        if (dice('agreg', 'añad', 'anad', 'poner', 'cambi', 'corregi', 'anota')) {
          const k = CAMPOS.findIndex((c) => dice(c));
          if (k >= 0) {
            setListos(false);
            setCampo(k);
            setPaso('datos');
            if (paso === 'datos' && k === campo) decir(PREGUNTA[CAMPOS[k]]);
            return true;
          }
        }
      }
      if (paso === 'datos') {
        const c = CAMPOS[campo];
        // Con los datos listos, «continuar» o «listo» pasan a la foto: lo decide la persona.
        if (listos && corto && dice('continuar', 'siguiente', 'listo', 'sigamos', 'vamos')) return setPaso(tomas.length ? 'resultado' : 'foto'), true;
        if (corto && dice('atras', 'anterior', 'volver')) return setListos(false), setCampo(Math.max(0, campo - 1)), true;
        if (corto && dice('saltar', 'siguiente', 'no se', 'ninguno', 'omitir', 'no tengo', 'continuar')) return siguienteCampo(campo), true;
        if (corto && dice('camara', 'foto')) return setPaso('foto'), true;
        if (c === 'placa' && /^\d{3,4}-[A-Z]{3}$/.test(placaDicha(crudo))) return escribir([['placa', placaDicha(crudo)]]), siguienteCampo(campo, ['placa', placaDicha(crudo)]), true;
        if ((c === 'peso' || c === 'humedad') && corto && numeroDicho(crudo)) {
          escribir([[c, numeroDicho(crudo)!]]);
          return siguienteCampo(campo, [c, numeroDicho(crudo)!]), true;
        }
        return false;
      }
      if (paso === 'foto') {
        if (corto && dice('foto', 'tomar', 'capturar', 'listo', 'ya', 'ahora', 'dale')) {
          const r = tomarFoto();
          if (typeof r === 'string') decir(r);
          return true;
        }
        if (corto && dice('atras', 'volver')) return setPaso(tomas.length ? 'resultado' : 'datos'), true;
        return false;
      }
      if (paso === 'resultado') {
        if (corto && dice('confirm', 'guardar', 'de acuerdo', 'si', 'acepto')) return void confirmar(), true;
        if (corto && dice('otra', 'agregar')) {
          if (tomas.length >= MAX_FOTOS) decir('Ya hay tres fotos, que es el máximo. Di confirmar para guardar.');
          else setPaso('foto');
          return true;
        }
        if (corto && dice('resultado', 'cuanto')) return decir(textoResultado()), true;
        return false;
      }
      if (paso === 'boleta') {
        if (corto && dice('nueva', 'otra', 'siguiente', 'empezar')) return nueva(), true;
        return false;
      }
      return false;
    },
    // Sin IA: en los datos, lo dicho se toma como respuesta a la pregunta actual.
    sinIA: (crudo) => {
      if (paso === 'datos') {
        const c = CAMPOS[campo];
        let valor: string;
        if (c === 'placa') valor = placaDicha(crudo);
        else if (c === 'productor') valor = crudo.charAt(0).toUpperCase() + crudo.slice(1);
        else {
          const n = numeroDicho(crudo);
          if (!n) return decir('No entendimos el número. Dilo otra vez, o di saltar.');
          valor = n;
        }
        escribir([[c, valor]]);
        return siguienteCampo(campo, [c, valor]);
      }
      decir(AYUDA[paso]);
    },
  });

  // Al cambiar de paso o de pregunta, el asistente dice qué toca.
  useEffect(() => {
    if (!asistente) return;
    if (paso === 'datos') {
      if (!listos) decir(PREGUNTA[CAMPOS[campo]]);
    }
    else if (paso === 'foto') {
      decir(
        (tomas.length ? 'Vamos con otra foto de la misma muestra. ' : productor ? `Recepción de ${productor}. Vamos con la foto. ` : 'Paso dos de cuatro: la foto. ') +
          'Extiende los granos en la bandeja, en una sola capa. Sostén el teléfono arriba, hasta que la bandeja llene la pantalla. Cuando esté lista, di: foto.',
      );
    }
    // Solo debe hablar cuando cambia el paso o la pregunta, no en cada cambio de estado.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paso, campo]);

  function decirResultado(r = resumen, d = descuento) {
    decir('Paso tres de cuatro: el resultado. ' + textoResultado(r, d));
  }

  // ---- Fotos ------------------------------------------------------------
  async function procesarFoto(archivo: Blob) {
    setError('');
    setOcupado(t('foto.analizando'));
    const vista = URL.createObjectURL(archivo);
    setEscaneo(vista);
    try {
      const r = await analizarImagen(archivo);
      if (r.resultado.total < 5) {
        setError(t('foto.sinGranos'));
        setOcupado('');
        setEscaneo('');
        URL.revokeObjectURL(vista);
        if (asistente) decir('No encontramos granos en la foto. Revisa que la bandeja llene la pantalla y que haya buena luz. Cuando esté lista, di: foto.');
        return;
      }
      const nuevaToma: Toma = { resultado: r.resultado, jpeg: r.jpeg, url: URL.createObjectURL(r.jpeg), correcciones: [] };
      const lista = [...tomas, nuevaToma].slice(0, MAX_FOTOS);
      setTomas(lista);
      setActiva(lista.length - 1);
      setElegido(-1);
      if (!tomas.length) setCapturada(new Date().toISOString());
      setPaso('resultado');
      setNotaIA('');
      if (asistente) {
        const r2 = resumir(lista.map((x) => x.resultado.granos));
        const aviso = r.resultado.avisos[0] ? t('aviso.' + r.resultado.avisos[0]) + ' ' : '';
        decir('Paso tres de cuatro: el resultado. ' + aviso + textoResultado(r2, calcularDescuento(r2.porcentajes, humedadN, reglas)));
      }
    } catch {
      setError(t('foto.ilegible'));
      if (asistente) decir('No pudimos leer la foto. Inténtalo de nuevo.');
    }
    setOcupado('');
    setEscaneo('');
    URL.revokeObjectURL(vista);
  }

  // Le pide a la IA que mire solo los granos dudosos de la foto activa (máximo 36).
  async function revisarConIA() {
    const actual = tomas[activa];
    if (!supabase || !actual) return;
    const indices = actual.resultado.granos.map((g, i) => (g.confianza < 0.7 ? i : -1)).filter((i) => i >= 0).slice(0, 36);
    if (!indices.length) return;
    setOcupado(t('ia.revisando'));
    setNotaIA('');
    try {
      const imagen = await mosaicoDeGranos(actual.url, actual.resultado.granos, indices);
      const { data, error } = await supabase.functions.invoke('asistente', { body: { tipo: 'granos', imagen, cantidad: indices.length } });
      if (error || !data?.clases) throw new Error('sin respuesta');
      let cambiados = 0;
      const granos = actual.resultado.granos.map((g, i) => {
        const k = indices.indexOf(i);
        if (k < 0) return g;
        const clase = (data.clases[String(k + 1)] as Clase | undefined) ?? g.clase;
        if (clase !== g.clase) cambiados++;
        return { ...g, clase, confianza: 0.85 };
      });
      setTomas((lista) =>
        lista.map((x, k) => (k === activa ? { ...x, resultado: { ...x.resultado, granos, versionModelo: x.resultado.versionModelo + '+ia' } } : x)),
      );
      setNotaIA(t('ia.listo', { n: indices.length, m: cambiados }));
      if (asistente) decir(t('ia.listo', { n: indices.length, m: cambiados }));
    } catch {
      setNotaIA(t('ia.fallo'));
      if (asistente) decir(t('ia.fallo'));
    }
    setOcupado('');
  }

  function alElegirFoto(e: React.ChangeEvent<HTMLInputElement>) {
    const archivo = e.target.files?.[0];
    e.target.value = '';
    if (archivo) void procesarFoto(archivo);
  }

  function quitarFoto() {
    URL.revokeObjectURL(tomas[activa].url);
    const resto = tomas.filter((_, k) => k !== activa);
    setTomas(resto);
    setActiva(0);
    setElegido(-1);
    if (!resto.length) setPaso('foto');
  }

  // Corrección manual: cambia la clase del grano elegido y deja registro del cambio.
  function corregir(clase: Clase) {
    setTomas((lista) =>
      lista.map((x, k) => {
        if (k !== activa) return x;
        const grano = x.resultado.granos[elegido];
        if (!grano || grano.clase === clase) return x;
        const previa = x.correcciones.find((c) => c.indice === elegido);
        const original = previa?.clase_modelo ?? grano.clase;
        const correcciones = x.correcciones.filter((c) => c.indice !== elegido);
        if (clase !== original) correcciones.push({ indice: elegido, clase_modelo: original, clase_corregida: clase });
        const granos = x.resultado.granos.map((g, i) => (i === elegido ? { ...g, clase, confianza: 1 } : g));
        return { ...x, correcciones, resultado: { ...x.resultado, granos } };
      }),
    );
    setElegido(-1);
  }

  async function confirmar() {
    if (!resumen || !descuento) return;
    if (!supabase || !perfil) {
      setGuardada(null);
      setPaso('boleta');
      if (asistente) decir('Paso cuatro de cuatro. Esta es la boleta. Como estás en modo de prueba, no se guardó. Para empezar otra, di: nueva recepción.');
      return;
    }
    setError('');
    setOcupado(t('res.guardando'));
    try {
      const id = crypto.randomUUID();
      const { data: rec, error: e1 } = await supabase
        .from('recepciones')
        .insert({
          id,
          acopio_id: perfil.acopio_id,
          usuario_id: perfil.id,
          productor_texto: productor || null,
          placa: placa || null,
          peso_bruto_t: pesoN,
          humedad: humedadN,
          tabla_descuento_id: tablaId,
          version_modelo: tomas[0].resultado.versionModelo,
          granos_total: resumen.total,
          descuento_total: descuento.total,
          peso_neto_t: descuento.rechazo ? null : neto,
          precio_t: precioN,
          rechazada: !!descuento.rechazo,
          motivo_rechazo: descuento.rechazo,
          estado: 'confirmada',
          capturada_en: capturada,
        })
        .select('numero, codigo_publico')
        .single();
      if (e1) throw e1;

      for (let k = 0; k < tomas.length; k++) {
        const x = tomas[k];
        const ruta = `${perfil.acopio_id}/${id}/${k + 1}.jpg`;
        const { error: e2 } = await supabase.storage.from('fotos').upload(ruta, x.jpeg, { contentType: 'image/jpeg' });
        if (e2) throw e2;
        const { data: foto, error: e3 } = await supabase
          .from('fotos')
          .insert({
            recepcion_id: id,
            orden: k + 1,
            ruta,
            hash_sha256: await sha256(x.jpeg),
            ancho: x.resultado.ancho,
            alto: x.resultado.alto,
            granos: x.resultado.granos,
          })
          .select('id')
          .single();
        if (e3) throw e3;
        if (x.correcciones.length) {
          const { error: e5 } = await supabase.from('correcciones').insert(
            x.correcciones.map((c) => ({
              foto_id: foto.id,
              indice_grano: c.indice,
              clase_modelo: c.clase_modelo,
              clase_corregida: c.clase_corregida,
              usuario_id: perfil.id,
            })),
          );
          if (e5) throw e5;
        }
      }
      const { error: e4 } = await supabase.from('resultados').insert(
        CLASES.map((c) => ({
          recepcion_id: id,
          clase: c,
          cantidad: resumen.conteo[c],
          porcentaje: resumen.porcentajes[c],
          descuento: descuento.porFactor[c] ?? 0,
        })),
      );
      if (e4) throw e4;
      setGuardada({ numero: rec.numero, codigo: rec.codigo_publico });
      setPaso('boleta');
      if (asistente) {
        decir(`Paso cuatro de cuatro. Recepción guardada, boleta número ${rec.numero}. Muestra el código al productor para que lo escanee con su teléfono. Para empezar otra, di: nueva recepción.`);
      }
    } catch (err: any) {
      setError(t('res.noGuardo', { motivo: err?.message ?? '?' }));
      if (asistente) decir('No pudimos guardar. Revisa la señal del teléfono y di confirmar otra vez.');
    }
    setOcupado('');
  }

  function nueva() {
    tomas.forEach((x) => URL.revokeObjectURL(x.url));
    setPlaca('');
    setProductor('');
    setPeso('');
    setHumedad('');
    setPrecio('');
    setListos(false);
    setTomas([]);
    setActiva(0);
    setElegido(-1);
    setGuardada(null);
    setError('');
    setCampo(0);
    setPaso('datos');
  }

  const toma = tomas[activa];
  const granoElegido = toma?.resultado.granos[elegido];
  const campoActivo = asistente && paso === 'datos' && !listos ? CAMPOS[campo] : null;

  return (
    <div className="columna">
      {ocupado && escaneo ? (
        // Mientras se analiza: la foto de la muestra con una luz que la recorre. Dura lo que
        // dura el análisis (menos de un segundo); Soyi pasa la lupa después, sobre el resultado.
        <div className="velo escaneo" role="status" aria-live="polite">
          <div className="escaneo-foto">
            <img src={escaneo} alt="" />
          </div>
          <p className="escaneo-texto">{ocupado}</p>
        </div>
      ) : (
        ocupado && (
          <div className="velo">
            <div className="tarjeta">{ocupado}</div>
          </div>
        )
      )}
      <div className="pasos" aria-label={`Paso ${PASOS.indexOf(paso) + 1} de 4`}>
        {PASOS.map((p, k) => (
          <i key={p} className={k <= PASOS.indexOf(paso) ? 'hecho' : ''} />
        ))}
      </div>
      {!perfil && <p className="aviso">{t('prueba.aviso')}</p>}
      {error && <p className="error">{error}</p>}

      {paso === 'datos' && (
        <>
          <h2>{t('rec.nueva')}</h2>
          <label className={cn(campoActivo === 'placa' && 'preguntando', llenando === 'placa' && 'llenando')}>
            {t('rec.placa')}
            <input id="placa" value={placa} onChange={(e) => setPlaca(e.target.value.toUpperCase())} placeholder="1234-ABC" autoCapitalize="characters" />
          </label>
          <label className={cn(campoActivo === 'productor' && 'preguntando', llenando === 'productor' && 'llenando')}>
            {t('rec.productor')}
            <input id="productor" value={productor} onChange={(e) => setProductor(e.target.value)} placeholder={t('rec.productor.ej')} />
          </label>
          <div className="dos">
            <label className={cn(campoActivo === 'peso' && 'preguntando', llenando === 'peso' && 'llenando')}>
              {t('rec.peso')}
              <input id="peso" value={peso} onChange={(e) => setPeso(e.target.value)} inputMode="decimal" placeholder="28,40" />
            </label>
            <label className={cn(campoActivo === 'humedad' && 'preguntando', llenando === 'humedad' && 'llenando')}>
              {t('rec.humedad')}
              <input id="humedad" value={humedad} onChange={(e) => setHumedad(e.target.value)} inputMode="decimal" placeholder="13,5" />
            </label>
          </div>
          <label className={cn(llenando === 'precio' && 'llenando')}>
            {t('rec.precio')}
            <input id="precio" value={precio} onChange={(e) => setPrecio(e.target.value)} inputMode="decimal" placeholder="310" />
          </label>
          <button className="boton pri" onClick={() => setPaso(tomas.length ? 'resultado' : 'foto')}>
            {t('continuar')}
          </button>
        </>
      )}

      {paso === 'foto' && (
        <>
          <h2>{tomas.length ? t('foto.tituloN', { n: tomas.length + 1 }) : t('foto.titulo')}</h2>
          {!sinCamara && <Camara ref={camara} alCapturar={procesarFoto} alFallar={() => setSinCamara(true)} />}
          <div className="tarjeta guia">
            <p>{t('foto.guia1')}</p>
            <p>{t('foto.guia2')}</p>
            <p>{t('foto.guia3')}</p>
          </div>
          {sinCamara ? (
            <label className="boton pri">
              {t('foto.tomar')}
              <input type="file" accept="image/*" capture="environment" hidden onChange={alElegirFoto} />
            </label>
          ) : (
            <button className="boton pri" onClick={() => camara.current?.capturar()}>
              {t('foto.tomar')}
            </button>
          )}
          <label className="boton sec">
            {t('foto.galeria')}
            <input type="file" accept="image/*" hidden onChange={alElegirFoto} />
          </label>
          <button className="boton plano" onClick={() => setPaso(tomas.length ? 'resultado' : 'datos')}>
            {t('volver')}
          </button>
        </>
      )}

      {paso === 'resultado' && toma && resumen && descuento && (
        <>
          <h2>{t('res.titulo')}</h2>
          {tomas.length > 1 && (
            <div className="pestanas">
              {tomas.map((_, k) => (
                <button key={k} className={k === activa ? 'activa' : ''} onClick={() => { setActiva(k); setElegido(-1); }}>
                  {t('foto.n', { n: k + 1 })}
                </button>
              ))}
            </div>
          )}
          {/* Uno por viewport: con el asistente abierto, la lupa no aparece. */}
          <FotoMarcada url={toma.url} granos={toma.resultado.granos} animar conSoyi={!asistente} seleccion={elegido} alTocar={setElegido} />
          <Leyenda />
          {granoElegido ? (
            <div className="tarjeta">
              <p className="tenue">{t('res.elegido', { clase: t('clase.' + granoElegido.clase) })}</p>
              <div className="clases">
                {CLASES.map((c) => (
                  <button key={c} disabled={c === granoElegido.clase} onClick={() => corregir(c)}>
                    <i style={{ background: COLOR[c] }} />
                    {t('clase.' + c)}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <p className="tenue">{t('res.tocar')}</p>
          )}
          {toma.resultado.avisos.map((a) => (
            <p key={a} className="aviso">
              {t('aviso.' + a)}
            </p>
          ))}
          {notaIA && <p className="aviso">{notaIA}</p>}
          {perfil && supabase && toma.resultado.granos.some((g) => g.confianza < 0.7) && (
            <button className="boton sec" onClick={revisarConIA}>
              {t('ia.revisar', { n: toma.resultado.granos.filter((g) => g.confianza < 0.7).length })}
            </button>
          )}
          <p className="tenue">
            {t('res.contados', { n: resumen.total, f: tomas.length, d: resumen.dudosos })}
            {corregidos > 0 && ` · ${t('res.corregidos', { n: corregidos })}`}
          </p>
          <Barras porcentajes={resumen.porcentajes} />
          {descuento.rechazo && (
            <p className="error">
              <b>{t('res.rechazada')}</b> {descuento.rechazo}
            </p>
          )}
          <div className="tarjeta grande">
            <div>
              <small>{t('res.descuento')}</small>
              <strong className="acento">{num(descuento.total)} %</strong>
            </div>
            <div className="der">
              <small>{t('res.neto')}</small>
              <strong>{!descuento.rechazo && neto != null ? `${num(neto, 2)} t` : '—'}</strong>
            </div>
          </div>
          {!descuento.rechazo && neto != null && precioN != null && (
            <div className="tarjeta monto">
              <small>{t('bol.monto')}</small>
              <strong>US$ {num(Math.round(neto * precioN * 100) / 100, 2)}</strong>
            </div>
          )}
          <div className="dos">
            <button className="boton sec" onClick={() => setPaso('foto')} disabled={tomas.length >= MAX_FOTOS}>
              {tomas.length >= MAX_FOTOS ? t('res.maximo') : t('res.agregar')}
            </button>
            <button className="boton pri" onClick={confirmar}>
              {t('res.confirmar')}
            </button>
          </div>
          <div className="dos">
            <button className="boton plano" onClick={quitarFoto}>
              {t('res.quitar')}
            </button>
            <button className="boton plano" onClick={() => setPaso('datos')}>
              {t('res.editar')}
            </button>
          </div>
        </>
      )}

      {paso === 'boleta' && datosBoleta && (
        <>
          <h2>{t('bol.titulo')}</h2>
          <Boleta d={datosBoleta}>
            {guardada ? (
              <div className="qrfila">
                <CodigoQR texto={enlaceBoleta(guardada.codigo)} />
                <div>
                  <b>{t('bol.escanea')}</b>
                  <p className="tenue">{t('bol.escaneaDetalle')}</p>
                </div>
              </div>
            ) : (
              <p className="aviso">{t('bol.sinQr')}</p>
            )}
          </Boleta>
          <Barras porcentajes={datosBoleta.porcentajes} />
          {tomas.map((x) => (
            <FotoMarcada key={x.url} url={x.url} granos={x.resultado.granos} />
          ))}
          <BotonPdf d={datosBoleta} codigo={guardada?.codigo ?? null} />
          <button className="boton pri" onClick={nueva}>
            {t('rec.nueva')}
          </button>
        </>
      )}

    </div>
  );
}
