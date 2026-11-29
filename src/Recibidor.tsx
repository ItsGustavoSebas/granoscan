import { useEffect, useMemo, useState } from 'react';
import { supabase } from './supabase';
import { analizarImagen } from './vision/analizar';
import { calcularDescuento, num, REGLAS_EJEMPLO } from './descuento';
import { CLASES, type Perfil, type Regla, type Resultado } from './tipos';
import { Barras, Boleta, BotonPdf, CodigoQR, enlaceBoleta, FotoMarcada, Leyenda, type DatosBoleta } from './componentes';

type Paso = 'datos' | 'foto' | 'resultado' | 'boleta';

async function sha256(b: Blob) {
  const h = await crypto.subtle.digest('SHA-256', await b.arrayBuffer());
  return [...new Uint8Array(h)].map((x) => x.toString(16).padStart(2, '0')).join('');
}

// Flujo del recibidor: datos del camión → foto → resultado → boleta.
// Sin perfil (modo de prueba) hace todo igual, pero no guarda.
export default function Recibidor({ perfil }: { perfil: Perfil | null }) {
  const [paso, setPaso] = useState<Paso>('datos');
  const [placa, setPlaca] = useState('');
  const [productor, setProductor] = useState('');
  const [peso, setPeso] = useState('');
  const [humedad, setHumedad] = useState('');
  const [reglas, setReglas] = useState<Regla[]>(REGLAS_EJEMPLO);
  const [tablaId, setTablaId] = useState<string | null>(null);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [jpeg, setJpeg] = useState<Blob | null>(null);
  const [fotoUrl, setFotoUrl] = useState('');
  const [ocupado, setOcupado] = useState('');
  const [error, setError] = useState('');
  const [guardada, setGuardada] = useState<{ numero: number; codigo: string } | null>(null);
  const [capturada, setCapturada] = useState(new Date().toISOString());

  // Tabla de descuentos vigente del acopio.
  useEffect(() => {
    if (!supabase || !perfil) return;
    supabase
      .from('tablas_descuento')
      .select('id, version, reglas_descuento(factor, tolerancia, descuento_por_punto)')
      .order('version', { ascending: false })
      .limit(1)
      .then(({ data }) => {
        const t = data?.[0] as any;
        if (t?.reglas_descuento?.length) {
          setTablaId(t.id);
          setReglas(t.reglas_descuento.map((r: any) => ({ ...r, tolerancia: +r.tolerancia, descuento_por_punto: +r.descuento_por_punto })));
        }
      });
  }, [perfil]);

  const pesoN = peso ? parseFloat(peso.replace(',', '.')) : null;
  const humedadN = humedad ? parseFloat(humedad.replace(',', '.')) : null;
  const descuento = useMemo(
    () => (resultado ? calcularDescuento(resultado.porcentajes, humedadN, reglas) : null),
    [resultado, humedadN, reglas],
  );
  const neto = pesoN != null && descuento ? Math.round(pesoN * (1 - descuento.total / 100) * 1000) / 1000 : null;

  const datosBoleta: DatosBoleta | null =
    resultado && descuento
      ? {
          numero: guardada?.numero ?? null,
          placa,
          productor,
          capturada_en: capturada,
          humedad: humedadN,
          peso_bruto_t: pesoN,
          peso_neto_t: neto,
          descuento_total: descuento.total,
          granos_total: resultado.total,
          porcentajes: resultado.porcentajes,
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
      if (fotoUrl) URL.revokeObjectURL(fotoUrl);
      setResultado(r.resultado);
      setJpeg(r.jpeg);
      setFotoUrl(URL.createObjectURL(r.jpeg));
      setCapturada(new Date().toISOString());
      setPaso('resultado');
    } catch (err) {
      setError('No se pudo leer la foto. Prueba con otra.');
    }
    setOcupado('');
  }

  async function confirmar() {
    if (!resultado || !jpeg || !descuento) return;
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
          version_modelo: resultado.versionModelo,
          granos_total: resultado.total,
          descuento_total: descuento.total,
          peso_neto_t: neto,
          estado: 'confirmada',
          capturada_en: capturada,
        })
        .select('numero, codigo_publico')
        .single();
      if (e1) throw e1;

      const ruta = `${perfil.acopio_id}/${id}/1.jpg`;
      const { error: e2 } = await supabase.storage.from('fotos').upload(ruta, jpeg, { contentType: 'image/jpeg' });
      if (e2) throw e2;
      const { error: e3 } = await supabase.from('fotos').insert({
        recepcion_id: id,
        orden: 1,
        ruta,
        hash_sha256: await sha256(jpeg),
        ancho: resultado.ancho,
        alto: resultado.alto,
        granos: resultado.granos,
      });
      if (e3) throw e3;
      const { error: e4 } = await supabase.from('resultados').insert(
        CLASES.map((c) => ({
          recepcion_id: id,
          clase: c,
          cantidad: resultado.conteo[c],
          porcentaje: resultado.porcentajes[c],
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
    setPaso('datos');
    setPlaca('');
    setProductor('');
    setPeso('');
    setHumedad('');
    setResultado(null);
    setJpeg(null);
    setGuardada(null);
    setError('');
  }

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
          <button className="boton pri" onClick={() => setPaso('foto')}>
            Continuar
          </button>
        </>
      )}

      {paso === 'foto' && (
        <>
          <h2>Foto de la muestra</h2>
          <div className="tarjeta guia">
            <p>1. Extiende los granos en la bandeja, en una sola capa y sin que se toquen.</p>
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
          <button className="boton plano" onClick={() => setPaso('datos')}>
            Volver
          </button>
        </>
      )}

      {paso === 'resultado' && resultado && descuento && (
        <>
          <h2>Resultado</h2>
          <FotoMarcada url={fotoUrl} granos={resultado.granos} animar />
          <Leyenda />
          <p className="tenue">
            {resultado.total} granos contados · {resultado.dudosos} dudosos
          </p>
          <Barras porcentajes={resultado.porcentajes} />
          <div className="tarjeta grande">
            <div>
              <small>Descuento</small>
              <strong className="acento">{num(descuento.total)} %</strong>
            </div>
            <div className="der">
              <small>Peso neto</small>
              <strong>{neto != null ? `${num(neto, 2)} t` : '—'}</strong>
            </div>
          </div>
          <div className="dos">
            <button className="boton sec" onClick={() => setPaso('foto')}>
              Otra foto
            </button>
            <button className="boton pri" onClick={confirmar}>
              Confirmar
            </button>
          </div>
        </>
      )}

      {paso === 'boleta' && resultado && descuento && (
        <>
          <h2>Boleta de calidad</h2>
          <Boleta d={datosBoleta!}>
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
          <FotoMarcada url={fotoUrl} granos={resultado.granos} />
          <BotonPdf d={datosBoleta!} codigo={guardada?.codigo ?? null} />
          <button className="boton pri" onClick={nueva}>
            Nueva recepción
          </button>
        </>
      )}
    </div>
  );
}
