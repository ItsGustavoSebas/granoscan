import { useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from './supabase';
import { analizarImagen, resumir } from './vision/analizar';
import { calcularDescuento, num, REGLAS_EJEMPLO } from './descuento';
import { CLASES, COLOR, type Clase, type Perfil, type Regla, type Resultado } from './tipos';
import { useIdioma } from './i18n';
import { Barras, Boleta, BotonPdf, CodigoQR, enlaceBoleta, FotoMarcada, Leyenda, type DatosBoleta } from './componentes';
import { Camara, type ControlCamara } from './Camara';
import { normalizar, numeroDicho, placaDicha, SOPORTA_ESCUCHA, useVoz } from './voz';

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
  placa: 'Paso uno de cuatro. Dígame la placa del camión. Si no la tiene, diga: saltar.',
  productor: '¿Cuál es el nombre del productor? Si no lo sabe, diga: saltar.',
  peso: '¿Cuánto pesa la carga, en toneladas? Por ejemplo: veintiocho coma cuatro. Si no lo sabe, diga: saltar.',
  humedad: '¿Qué humedad marcó su medidor? Si no la midió, diga: saltar.',
};
const AYUDA: Record<Paso, string> = {
  datos: 'Estamos anotando los datos del camión. Responda lo que le pregunto, o diga saltar para dejarlo vacío. También puede escribir en la pantalla.',
  foto: 'Ponga los granos en la bandeja, en una sola capa y sin amontonar. Sostenga el teléfono arriba de la bandeja hasta que llene la pantalla. Entonces diga: foto.',
  resultado: 'Ya está el resultado. Los aros de color marcan los granos con defecto. Si está de acuerdo, diga: confirmar. Si quiere otra foto, diga: otra foto. Si un grano está mal, tóquelo en la pantalla.',
  boleta: 'La recepción ya está lista. Muestre el código al productor. Para empezar otra, diga: nueva recepción.',
};

// Flujo del recibidor: datos del camión → fotos → resultado → boleta.
// Sin perfil (modo de prueba) hace todo igual, pero no guarda.
export default function Recibidor({ perfil }: { perfil: Perfil | null }) {
  const [paso, setPaso] = useState<Paso>('datos');
  const [placa, setPlaca] = useState('');
  const [productor, setProductor] = useState('');
  const [peso, setPeso] = useState('');
  const [humedad, setHumedad] = useState('');
  const [reglas, setReglas] = useState<Regla[]>(REGLAS_EJEMPLO);
  const [tablaId, setTablaId] = useState<string | null>(null);
  const [tomas, setTomas] = useState<Toma[]>([]);
  const [activa, setActiva] = useState(0);
  const [elegido, setElegido] = useState(-1);
  const [ocupado, setOcupado] = useState('');
  const [error, setError] = useState('');
  const [guardada, setGuardada] = useState<{ numero: number; codigo: string } | null>(null);
  const [capturada, setCapturada] = useState(new Date().toISOString());
  const [asistente, setAsistente] = useState(false);
  const [campo, setCampo] = useState(0);
  const [sinCamara, setSinCamara] = useState(false);
  const camara = useRef<ControlCamara>(null);
  const { t } = useIdioma();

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
          rechazo: descuento.rechazo,
        }
      : null;

  // ---- Asistente de voz -------------------------------------------------
  // El manejador vive en una referencia para que siempre vea el estado más reciente.
  const manejar = useRef<(texto: string) => void>(() => {});
  const voz = useVoz(asistente, (texto) => manejar.current(texto));
  const decir = voz.decir;

  function siguienteCampo(desde: number) {
    if (desde + 1 < CAMPOS.length) {
      setCampo(desde + 1);
    } else {
      setCampo(0);
      setPaso(tomas.length ? 'resultado' : 'foto');
    }
  }

  manejar.current = (crudo: string) => {
    const x = normalizar(crudo);
    const dice = (...palabras: string[]) => palabras.some((p) => new RegExp(`\\b${p}`).test(x));
    if (dice('ayuda', 'que hago', 'no entiendo', 'como')) return decir(AYUDA[paso]);
    if (dice('repet', 'otra vez', 'de nuevo')) return decir(voz.dicho || AYUDA[paso]);
    if (dice('apagar', 'silencio', 'callate')) return setAsistente(false);

    if (paso === 'datos') {
      const c = CAMPOS[campo];
      if (dice('atras', 'anterior', 'volver')) return setCampo(Math.max(0, campo - 1));
      if (dice('saltar', 'siguiente', 'no se', 'ninguno', 'omitir', 'no tengo', 'continuar')) return siguienteCampo(campo);
      if (c === 'placa') setPlaca(placaDicha(crudo));
      else if (c === 'productor') setProductor(crudo.charAt(0).toUpperCase() + crudo.slice(1));
      else {
        const n = numeroDicho(crudo);
        if (!n) return decir('No entendí el número. Dígalo otra vez, o diga saltar.');
        if (c === 'peso') setPeso(n);
        else setHumedad(n);
      }
      return siguienteCampo(campo);
    }
    if (paso === 'foto') {
      if (dice('foto', 'tomar', 'capturar', 'listo', 'ya', 'ahora')) {
        if (sinCamara) return decir('Este teléfono no me deja usar la cámara desde aquí. Toque el botón tomar foto.');
        return camara.current?.capturar();
      }
      if (dice('atras', 'volver')) return setPaso(tomas.length ? 'resultado' : 'datos');
      return decir('Cuando la bandeja llene la pantalla, diga: foto.');
    }
    if (paso === 'resultado') {
      if (dice('confirm', 'guardar', 'de acuerdo', 'si', 'acepto')) return void confirmar();
      if (dice('otra', 'agregar', 'mas fotos')) {
        if (tomas.length >= MAX_FOTOS) return decir('Ya hay tres fotos, que es el máximo. Diga confirmar para guardar.');
        return setPaso('foto');
      }
      if (dice('quitar', 'borrar', 'eliminar')) return quitarFoto();
      if (dice('datos', 'editar')) return setPaso('datos');
      if (dice('resultado', 'cuanto')) return decirResultado();
      return decir('Diga confirmar para guardar, u otra foto para tomar una más.');
    }
    if (paso === 'boleta') {
      if (dice('nueva', 'otra', 'siguiente', 'empezar')) return nueva();
      return decir(AYUDA.boleta);
    }
  };

  // Al cambiar de paso o de pregunta, el asistente dice qué toca.
  useEffect(() => {
    if (!asistente) return;
    if (paso === 'datos') decir(PREGUNTA[CAMPOS[campo]]);
    else if (paso === 'foto') {
      decir(
        (tomas.length ? 'Vamos con otra foto de la misma muestra. ' : 'Paso dos de cuatro: la foto. ') +
          'Extienda los granos en la bandeja, en una sola capa. Sostenga el teléfono arriba, hasta que la bandeja llene la pantalla. Cuando esté listo, diga: foto.',
      );
    } else if (!voz.dicho) decir(AYUDA[paso]);
    // Solo debe hablar cuando cambia el paso o la pregunta, no en cada cambio de estado.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [asistente, paso, campo]);

  function decirResultado(r = resumen, d = descuento) {
    if (!r || !d) return;
    const fuera = 100 - r.porcentajes.sano;
    decir(
      `Paso tres de cuatro: el resultado. Conté ${r.total} granos. Fuera de calidad: ${num(fuera)} por ciento. ` +
        (d.rechazo ? `Atención: la carga queda rechazada. ${d.rechazo.replace(/%/g, 'por ciento')}. ` : `El descuento es ${num(d.total)} por ciento. `) +
        'Si está de acuerdo, diga: confirmar. Para tomar otra foto, diga: otra foto.',
    );
  }

  // ---- Fotos ------------------------------------------------------------
  async function procesarFoto(archivo: Blob) {
    setError('');
    setOcupado(t('foto.analizando'));
    try {
      const r = await analizarImagen(archivo);
      if (r.resultado.total < 5) {
        setError(t('foto.sinGranos'));
        setOcupado('');
        if (asistente) decir('No encontré granos en la foto. Revise que la bandeja llene la pantalla y que haya buena luz. Cuando esté listo, diga: foto.');
        return;
      }
      const nuevaToma: Toma = { resultado: r.resultado, jpeg: r.jpeg, url: URL.createObjectURL(r.jpeg), correcciones: [] };
      const lista = [...tomas, nuevaToma].slice(0, MAX_FOTOS);
      setTomas(lista);
      setActiva(lista.length - 1);
      setElegido(-1);
      if (!tomas.length) setCapturada(new Date().toISOString());
      setPaso('resultado');
      if (asistente) {
        const r2 = resumir(lista.map((x) => x.resultado.granos));
        decirResultado(r2, calcularDescuento(r2.porcentajes, humedadN, reglas));
      }
    } catch {
      setError(t('foto.ilegible'));
      if (asistente) decir('No pude leer la foto. Intente otra vez.');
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
      if (asistente) decir('Paso cuatro de cuatro. Esta es la boleta. Como está en modo de prueba, no se guardó. Para empezar otra, diga: nueva recepción.');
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
        decir(`Paso cuatro de cuatro. Recepción guardada, boleta número ${rec.numero}. Muestre el código al productor para que lo escanee con su teléfono. Para empezar otra, diga: nueva recepción.`);
      }
    } catch (err: any) {
      setError(t('res.noGuardo', { motivo: err?.message ?? '?' }));
      if (asistente) decir('No se pudo guardar. Revise la señal del teléfono y diga confirmar otra vez.');
    }
    setOcupado('');
  }

  function nueva() {
    tomas.forEach((x) => URL.revokeObjectURL(x.url));
    setPlaca('');
    setProductor('');
    setPeso('');
    setHumedad('');
    setTomas([]);
    setActiva(0);
    setElegido(-1);
    setGuardada(null);
    setError('');
    setCampo(0);
    setPaso('datos');
  }

  function alternarAsistente() {
    if (asistente) return setAsistente(false);
    setCampo(0);
    setAsistente(true);
  }

  const toma = tomas[activa];
  const granoElegido = toma?.resultado.granos[elegido];
  const campoActivo = asistente && paso === 'datos' ? CAMPOS[campo] : null;

  return (
    <div className="columna con-asistente">
      {ocupado && (
        <div className="velo">
          <div className="tarjeta">{ocupado}</div>
        </div>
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
          <label className={campoActivo === 'placa' ? 'preguntando' : ''}>
            {t('rec.placa')}
            <input id="placa" value={placa} onChange={(e) => setPlaca(e.target.value.toUpperCase())} placeholder="1234-ABC" autoCapitalize="characters" />
          </label>
          <label className={campoActivo === 'productor' ? 'preguntando' : ''}>
            {t('rec.productor')}
            <input id="productor" value={productor} onChange={(e) => setProductor(e.target.value)} placeholder={t('rec.productor.ej')} />
          </label>
          <div className="dos">
            <label className={campoActivo === 'peso' ? 'preguntando' : ''}>
              {t('rec.peso')}
              <input id="peso" value={peso} onChange={(e) => setPeso(e.target.value)} inputMode="decimal" placeholder="28,40" />
            </label>
            <label className={campoActivo === 'humedad' ? 'preguntando' : ''}>
              {t('rec.humedad')}
              <input id="humedad" value={humedad} onChange={(e) => setHumedad(e.target.value)} inputMode="decimal" placeholder="13,5" />
            </label>
          </div>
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
          <FotoMarcada url={toma.url} granos={toma.resultado.granos} animar seleccion={elegido} alTocar={setElegido} />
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
              <div className="tarjeta qrfila">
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

      {/* Asistente de voz: fijo abajo. Lo que dice también se lee en pantalla. */}
      <div className={asistente ? 'asistente activo' : 'asistente'}>
        {asistente && (
          <div className="asistente-texto" aria-live="polite">
            <p>{voz.dicho || 'Lo acompaño paso a paso.'}</p>
            <small>
              {voz.sinPermiso
                ? 'Sin permiso de micrófono: el asistente habla, pero no puede escucharlo. Actívelo en los ajustes del navegador.'
                : !SOPORTA_ESCUCHA
                  ? 'Este navegador no permite dictado: el asistente habla, pero no escucha. Use los botones.'
                  : voz.escuchando
                    ? 'Escuchando…' + (voz.oido ? ` Entendí: «${voz.oido}»` : '')
                    : voz.oido
                      ? `Entendí: «${voz.oido}»`
                      : 'Diga «ayuda» si no sabe qué hacer.'}
            </small>
          </div>
        )}
        <button className={asistente ? 'boton sec' : 'boton pri'} onClick={alternarAsistente}>
          {asistente ? 'Apagar el asistente' : 'Guíame con la voz'}
        </button>
      </div>
    </div>
  );
}
