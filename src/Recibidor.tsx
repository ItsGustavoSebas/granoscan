import { useEffect, useMemo, useState } from 'react';
import { supabase } from './supabase';
import { analizarImagen, resumir } from './vision/analizar';
import { calcularDescuento, num, REGLAS_EJEMPLO } from './descuento';
import { CLASES, COLOR, NOMBRE, type Clase, type Perfil, type Regla, type Resultado } from './tipos';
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
    setOcupado('Analizando la foto…');
    try {
      const r = await analizarImagen(archivo);
      if (r.resultado.total < 5) {
        setError('No se encontraron granos. Revisa que la bandeja ocupe toda la foto y que haya buena luz.');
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
      setError('No se pudo leer la foto. Prueba con otra.');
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
    setOcupado('Guardando la recepción…');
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
      setError('No se guardó la recepción: ' + (err?.message ?? 'error desconocido') + '. Revisa la conexión y vuelve a intentar.');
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
      {!perfil && <p className="aviso">Modo de prueba: la recepción no se guarda y los descuentos son de ejemplo.</p>}
      {error && <p className="error">{error}</p>}

      {paso === 'datos' && (
        <>
          <h2>Nueva recepción</h2>
          <label>
            Placa del camión
            <input id="placa" value={placa} onChange={(e) => setPlaca(e.target.value.toUpperCase())} placeholder="1234-ABC" autoCapitalize="characters" />
          </label>
          <label>
            Productor
            <input id="productor" value={productor} onChange={(e) => setProductor(e.target.value)} placeholder="Nombre del productor" />
          </label>
          <div className="dos">
            <label>
              Peso bruto (t)
              <input id="peso" value={peso} onChange={(e) => setPeso(e.target.value)} inputMode="decimal" placeholder="28,40" />
            </label>
            <label>
              Humedad (%)
              <input id="humedad" value={humedad} onChange={(e) => setHumedad(e.target.value)} inputMode="decimal" placeholder="13,5" />
            </label>
          </div>
          <button className="boton pri" onClick={() => setPaso(tomas.length ? 'resultado' : 'foto')}>
            Continuar
          </button>
        </>
      )}

      {paso === 'foto' && (
        <>
          <h2>{tomas.length ? `Foto ${tomas.length + 1} de la muestra` : 'Foto de la muestra'}</h2>
          <div className="tarjeta guia">
            <p>1. Extiende los granos en la bandeja, en una sola capa.</p>
            <p>2. Toma la foto desde arriba, con la bandeja ocupando toda la imagen.</p>
            <p>3. Evita el sol directo y las sombras duras.</p>
          </div>
          <label className="boton pri">
            Tomar foto
            <input type="file" accept="image/*" capture="environment" hidden onChange={alElegirFoto} />
          </label>
          <label className="boton sec">
            Elegir de la galería
            <input type="file" accept="image/*" hidden onChange={alElegirFoto} />
          </label>
          <button className="boton plano" onClick={() => setPaso(tomas.length ? 'resultado' : 'datos')}>
            Volver
          </button>
        </>
      )}

      {paso === 'resultado' && toma && resumen && descuento && (
        <>
          <h2>Resultado</h2>
          {tomas.length > 1 && (
            <div className="pestanas">
              {tomas.map((_, k) => (
                <button key={k} className={k === activa ? 'activa' : ''} onClick={() => { setActiva(k); setElegido(-1); }}>
                  Foto {k + 1}
                </button>
              ))}
            </div>
          )}
          <FotoMarcada url={toma.url} granos={toma.resultado.granos} animar seleccion={elegido} alTocar={setElegido} />
          <Leyenda />
          {granoElegido ? (
            <div className="tarjeta">
              <p className="tenue">
                Grano elegido: <b>{NOMBRE[granoElegido.clase]}</b>. Cámbialo si está mal clasificado:
              </p>
              <div className="clases">
                {CLASES.map((c) => (
                  <button key={c} disabled={c === granoElegido.clase} onClick={() => corregir(c)}>
                    <i style={{ background: COLOR[c] }} />
                    {NOMBRE[c]}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <p className="tenue">Toca un grano en la foto para corregir su clase.</p>
          )}
          <p className="tenue">
            {resumen.total} granos contados en {tomas.length} {tomas.length === 1 ? 'foto' : 'fotos'} · {resumen.dudosos} dudosos
            {corregidos > 0 && ` · ${corregidos} corregidos a mano`}
          </p>
          <Barras porcentajes={resumen.porcentajes} />
          {descuento.rechazo && (
            <p className="error">
              <b>Carga rechazada.</b> {descuento.rechazo}
            </p>
          )}
          <div className="tarjeta grande">
            <div>
              <small>Descuento</small>
              <strong className="acento">{num(descuento.total)} %</strong>
            </div>
            <div className="der">
              <small>Peso neto</small>
              <strong>{!descuento.rechazo && neto != null ? `${num(neto, 2)} t` : '—'}</strong>
            </div>
          </div>
          <div className="dos">
            <button className="boton sec" onClick={() => setPaso('foto')} disabled={tomas.length >= MAX_FOTOS}>
              {tomas.length >= MAX_FOTOS ? 'Máximo 3 fotos' : 'Agregar foto'}
            </button>
            <button className="boton pri" onClick={confirmar}>
              Confirmar
            </button>
          </div>
          <div className="dos">
            <button className="boton plano" onClick={quitarFoto}>
              Quitar esta foto
            </button>
            <button className="boton plano" onClick={() => setPaso('datos')}>
              Editar datos
            </button>
          </div>
        </>
      )}

      {paso === 'boleta' && datosBoleta && (
        <>
          <h2>Boleta de calidad</h2>
          <Boleta d={datosBoleta}>
            {guardada ? (
              <div className="tarjeta qrfila">
                <CodigoQR texto={enlaceBoleta(guardada.codigo)} />
                <div>
                  <b>Escanea para verificar</b>
                  <p className="tenue">Foto, conteo y hora de la recepción.</p>
                </div>
              </div>
            ) : (
              <p className="aviso">Esta boleta no se guardó, así que no tiene código QR.</p>
            )}
          </Boleta>
          <Barras porcentajes={datosBoleta.porcentajes} />
          {tomas.map((t) => (
            <FotoMarcada key={t.url} url={t.url} granos={t.resultado.granos} />
          ))}
          <BotonPdf d={datosBoleta} codigo={guardada?.codigo ?? null} />
          <button className="boton pri" onClick={nueva}>
            Nueva recepción
          </button>
        </>
      )}
    </div>
  );
}
