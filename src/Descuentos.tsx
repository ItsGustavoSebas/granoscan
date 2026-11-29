import { useEffect, useState } from 'react';
import { supabase } from './supabase';
import { NOMBRE, type Perfil } from './tipos';

const FACTORES = ['quebrado', 'danado', 'verde', 'impureza', 'humedad'] as const;
type Factor = (typeof FACTORES)[number];
type Campos = Record<Factor, { tolerancia: string; descuento: string; rechazo: string }>;

const vacio = (): Campos =>
  Object.fromEntries(FACTORES.map((f) => [f, { tolerancia: '', descuento: '', rechazo: '' }])) as Campos;
const aNumero = (v: string) => (v.trim() === '' ? null : parseFloat(v.replace(',', '.')));
const aTexto = (v: unknown) => (v == null ? '' : String(v).replace('.', ','));

// Tabla de descuentos del acopio. Guardar crea una versión nueva; las boletas anteriores
// siguen atadas a la versión con la que se calcularon.
export default function Descuentos({ perfil }: { perfil: Perfil }) {
  const [campos, setCampos] = useState<Campos>(vacio());
  const [version, setVersion] = useState(0);
  const [estado, setEstado] = useState<'cargando' | 'lista' | 'guardando'>('cargando');
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  async function cargar() {
    if (!supabase) return;
    const { data, error } = await supabase
      .from('tablas_descuento')
      .select('version, reglas_descuento(factor, tolerancia, descuento_por_punto, rechazo_desde)')
      .order('version', { ascending: false })
      .limit(1);
    if (error) setError('No se pudo cargar la tabla: ' + error.message);
    const t = data?.[0] as any;
    const c = vacio();
    for (const r of t?.reglas_descuento ?? []) {
      if (c[r.factor as Factor]) {
        c[r.factor as Factor] = { tolerancia: aTexto(r.tolerancia), descuento: aTexto(r.descuento_por_punto), rechazo: aTexto(r.rechazo_desde) };
      }
    }
    setCampos(c);
    setVersion(t?.version ?? 0);
    setEstado('lista');
  }

  useEffect(() => {
    cargar();
  }, []);

  const cambiar = (f: Factor, k: 'tolerancia' | 'descuento' | 'rechazo', v: string) =>
    setCampos((c) => ({ ...c, [f]: { ...c[f], [k]: v } }));

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setError('');
    setMensaje('');
    const reglas = [];
    for (const f of FACTORES) {
      const tolerancia = aNumero(campos[f].tolerancia);
      const descuento = aNumero(campos[f].descuento);
      const rechazo = aNumero(campos[f].rechazo);
      if (tolerancia == null || descuento == null || isNaN(tolerancia) || isNaN(descuento) || (rechazo != null && isNaN(rechazo))) {
        return setError(`Revisa los valores de ${f === 'humedad' ? 'Humedad' : NOMBRE[f]}: la tolerancia y el descuento son obligatorios y deben ser números.`);
      }
      if (rechazo != null && rechazo <= tolerancia) {
        return setError(`En ${f === 'humedad' ? 'Humedad' : NOMBRE[f]}, el límite de rechazo debe ser mayor que la tolerancia.`);
      }
      reglas.push({ factor: f, tolerancia, descuento_por_punto: descuento, rechazo_desde: rechazo });
    }
    setEstado('guardando');
    const { data: tabla, error: e1 } = await supabase
      .from('tablas_descuento')
      .insert({ acopio_id: perfil.acopio_id, version: version + 1, creada_por: perfil.id })
      .select('id')
      .single();
    if (e1) {
      setEstado('lista');
      return setError('No se guardó la tabla: ' + e1.message);
    }
    const { error: e2 } = await supabase.from('reglas_descuento').insert(reglas.map((r) => ({ ...r, tabla_id: tabla.id })));
    if (e2) {
      setEstado('lista');
      return setError('No se guardaron las reglas: ' + e2.message);
    }
    setMensaje(`Guardado como versión ${version + 1}. Las próximas recepciones usan esta tabla.`);
    await cargar();
  }

  if (perfil.rol !== 'jefe') return <p className="error columna">Solo el jefe de acopio puede cambiar la tabla de descuentos.</p>;

  return (
    <form className="columna ancha" onSubmit={guardar}>
      {estado === 'guardando' && (
        <div className="velo">
          <div className="tarjeta">Guardando la tabla…</div>
        </div>
      )}
      <h2>
        La tabla de <span className="pieza-resaltado">descuentos</span>.
      </h2>
      <p className="tenue">
        Versión vigente: {version || 'ninguna'}. Por cada factor: hasta la tolerancia no se descuenta; cada punto por encima descuenta lo
        indicado; desde el límite de rechazo, la carga se rechaza.
      </p>
      {error && <p className="error">{error}</p>}
      {mensaje && <p className="aviso">{mensaje}</p>}
      <div className="tarjeta tabla">
        <table>
          <thead>
            <tr>
              <th>Factor</th>
              <th>Tolerancia (%)</th>
              <th>Descuento por punto (%)</th>
              <th>Rechazo desde (%)</th>
            </tr>
          </thead>
          <tbody>
            {FACTORES.map((f) => (
              <tr key={f}>
                <td>{f === 'humedad' ? 'Humedad' : NOMBRE[f]}</td>
                <td><input id={`tol-${f}`} inputMode="decimal" value={campos[f].tolerancia} onChange={(e) => cambiar(f, 'tolerancia', e.target.value)} /></td>
                <td><input id={`des-${f}`} inputMode="decimal" value={campos[f].descuento} onChange={(e) => cambiar(f, 'descuento', e.target.value)} /></td>
                <td><input id={`rec-${f}`} inputMode="decimal" value={campos[f].rechazo} onChange={(e) => cambiar(f, 'rechazo', e.target.value)} placeholder="Sin límite" /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button className="boton pri" disabled={estado !== 'lista'}>
        Guardar como versión {version + 1}
      </button>
      <a className="boton plano" href="#/panel">
        Volver al panel
      </a>
    </form>
  );
}
