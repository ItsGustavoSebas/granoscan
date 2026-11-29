import { useEffect, useMemo, useState } from 'react';
import { supabase } from './supabase';
import { analizarImagen, resumir } from './vision/analizar';
import { calcularDescuento, num, REGLAS_EJEMPLO } from './descuento';
import { CLASES, COLOR, type Clase, type Perfil, type Regla, type Resultado } from './tipos';
import { useIdioma } from './i18n';
import { Barras, Boleta, BotonPdf, CodigoQR, enlaceBoleta, FotoMarcada, Leyenda, type DatosBoleta } from './componentes';

type Paso = 'datos' | 'foto' | 'resultado' | 'boleta';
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
        const t = data?.[0] as any;
        if (t?.reglas_descuento?.length) {
          setTablaId(t.id);
          setReglas(
            t.reglas_descuento.map((r: any) => ({
              factor: r.factor,
              tolerancia: +r.tolerancia,
              descuento_por_punto: +r.descuento_por_punto,
              rechazo_desde: r.rechazo_desde == null ? null : +r.rechazo_desde,
            })),
          );
        }
      });
  }, [perfil]);

  const pesoN = peso ? parseFloat(peso.replace(',', '.')) : null;
  const humedadN = humedad ? parseFloat(humedad.replace(',', '.')) : null;
  const resumen = useMemo(() => (tomas.length ? resumir(tomas.map((t) => t.resultado.granos)) : null), [tomas]);
  const descuento = useMemo(
    () => (resumen ? calcularDescuento(resumen.porcentajes, humedadN, reglas) : null),
    [resumen, humedadN, reglas],
  );
  const neto = pesoN != null && descuento ? Math.round(pesoN * (1 - descuento.total / 100) * 1000) / 1000 : null;
  const corregidos = tomas.reduce((a, t) => a + t.correcciones.length, 0);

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

  async function alElegirFoto(e: React.ChangeEvent<HTMLInputElement>) {
    const archivo = e.target.files?.[0];
    e.target.value = '';
    if (!archivo) return;
    setError('');
    setOcupado(t('foto.analizando'));
    try {
      const r = await analizarImagen(archivo);
      if (r.resultado.total < 5) {
        setError(t('foto.sinGranos'));
        setOcupado('');
        return;
      }
      const nueva: Toma = { resultado: r.resultado, jpeg: r.jpeg, url: URL.createObjectURL(r.jpeg), correcciones: [] };
      setTomas((t) => [...t, nueva].slice(0, MAX_FOTOS));
      setActiva(Math.min(tomas.length, MAX_FOTOS - 1));
      setElegido(-1);
      if (!tomas.length) setCapturada(new Date().toISOString());
      setPaso('resultado');
    } catch {
      setError(t('foto.ilegible'));
    }
    setOcupado('');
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
      lista.map((t, k) => {
        if (k !== activa) return t;
        const grano = t.resultado.granos[elegido];
        if (!grano || grano.clase === clase) return t;
        const previa = t.correcciones.find((c) => c.indice === elegido);
        const original = previa?.clase_modelo ?? grano.clase;
        const correcciones = t.correcciones.filter((c) => c.indice !== elegido);
        if (clase !== original) correcciones.push({ indice: elegido, clase_modelo: original, clase_corregida: clase });
        const granos = t.resultado.granos.map((g, i) => (i === elegido ? { ...g, clase, confianza: 1 } : g));
        return { ...t, correcciones, resultado: { ...t.resultado, granos } };
      }),
    );
    setElegido(-1);
  }

  async function confirmar() {
    if (!resumen || !descuento) return;
    if (!supabase || !perfil) {
      setGuardada(null);
      setPaso('boleta');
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
        const t = tomas[k];
        const ruta = `${perfil.acopio_id}/${id}/${k + 1}.jpg`;
        const { error: e2 } = await supabase.storage.from('fotos').upload(ruta, t.jpeg, { contentType: 'image/jpeg' });
        if (e2) throw e2;
        const { data: foto, error: e3 } = await supabase
          .from('fotos')
          .insert({
            recepcion_id: id,
            orden: k + 1,
            ruta,
            hash_sha256: await sha256(t.jpeg),
            ancho: t.resultado.ancho,
            alto: t.resultado.alto,
            granos: t.resultado.granos,
          })
          .select('id')
          .single();
        if (e3) throw e3;
        if (t.correcciones.length) {
          const { error: e5 } = await supabase.from('correcciones').insert(
            t.correcciones.map((c) => ({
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
    } catch (err: any) {
      setError(t('res.noGuardo', { motivo: err?.message ?? '?' }));
    }
    setOcupado('');
  }

  function nueva() {
    tomas.forEach((t) => URL.revokeObjectURL(t.url));
    setPaso('datos');
    setPlaca('');
    setProductor('');
    setPeso('');
    setHumedad('');
    setTomas([]);
    setActiva(0);
    setElegido(-1);
    setGuardada(null);
    setError('');
  }

  const toma = tomas[activa];
  const granoElegido = toma?.resultado.granos[elegido];

  return (
    <div className="columna">
      {ocupado && (
        <div className="velo">
          <div className="tarjeta">{ocupado}</div>
        </div>
      )}
      {!perfil && <p className="aviso">{t('prueba.aviso')}</p>}
      {error && <p className="error">{error}</p>}

      {paso === 'datos' && (
        <>
          <h2>{t('rec.nueva')}</h2>
          <label>
            {t('rec.placa')}
            <input id="placa" value={placa} onChange={(e) => setPlaca(e.target.value.toUpperCase())} placeholder="1234-ABC" autoCapitalize="characters" />
          </label>
          <label>
            {t('rec.productor')}
            <input id="productor" value={productor} onChange={(e) => setProductor(e.target.value)} placeholder={t('rec.productor.ej')} />
          </label>
          <div className="dos">
            <label>
              {t('rec.peso')}
              <input id="peso" value={peso} onChange={(e) => setPeso(e.target.value)} inputMode="decimal" placeholder="28,40" />
            </label>
            <label>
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
          <div className="tarjeta guia">
            <p>{t('foto.guia1')}</p>
            <p>{t('foto.guia2')}</p>
            <p>{t('foto.guia3')}</p>
          </div>
          <label className="boton pri">
            {t('foto.tomar')}
            <input type="file" accept="image/*" capture="environment" hidden onChange={alElegirFoto} />
          </label>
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
              <p className="tenue">
                {t('res.elegido', { clase: t('clase.' + granoElegido.clase) })}
              </p>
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
          {tomas.map((t) => (
            <FotoMarcada key={t.url} url={t.url} granos={t.resultado.granos} />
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
