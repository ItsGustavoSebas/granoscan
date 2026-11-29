import { useEffect, useMemo, useState } from 'react';
import { supabase } from './supabase';
import { num } from './descuento';
import { enlaceBoleta } from './componentes';

export interface Fila {
  id: string;
  numero: number | null;
  placa: string | null;
  productor_texto: string | null;
  descuento_total: number | null;
  peso_bruto_t: number | null;
  capturada_en: string;
  codigo_publico: string;
  usuarios: { nombre: string } | null;
  resultados: { clase: string; porcentaje: number }[];
}

export const fuera = (f: Fila) => {
  const sano = f.resultados.find((r) => r.clase === 'sano');
  return sano ? 100 - Number(sano.porcentaje) : null;
};

const promedio = (v: number[]) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : null);

// Agrupa las recepciones por una clave (recibidor o productor) y saca promedios.
function agrupar(filas: Fila[], clave: (f: Fila) => string) {
  const grupos = new Map<string, Fila[]>();
  for (const f of filas) {
    const k = clave(f);
    grupos.set(k, [...(grupos.get(k) ?? []), f]);
  }
  return [...grupos.entries()]
    .map(([nombre, g]) => ({
      nombre,
      camiones: g.length,
      fuera: promedio(g.map(fuera).filter((x): x is number => x != null)),
      descuento: promedio(g.map((f) => Number(f.descuento_total ?? 0))),
    }))
    .sort((a, b) => b.camiones - a.camiones);
}

export async function cargarRecepciones(): Promise<{ filas: Fila[]; error: string }> {
  if (!supabase) return { filas: [], error: 'Falta la conexión con Supabase.' };
  const { data, error } = await supabase
    .from('recepciones')
    .select('id, numero, placa, productor_texto, descuento_total, peso_bruto_t, capturada_en, codigo_publico, usuarios(nombre), resultados(clase, porcentaje)')
    .eq('estado', 'confirmada')
    .order('capturada_en', { ascending: false })
    .limit(300);
  if (error) return { filas: [], error: 'No se pudieron cargar las recepciones: ' + error.message };
  return { filas: (data ?? []) as unknown as Fila[], error: '' };
}

// Descarga las recepciones como CSV, para abrirlas en Excel.
export function exportarCsv(filas: Fila[]) {
  const celda = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lineas = [
    ['numero', 'fecha', 'placa', 'productor', 'recibidor', 'peso_bruto_t', 'fuera_de_calidad', 'descuento', 'sano', 'quebrado', 'danado', 'verde', 'impureza'].join(';'),
    ...filas.map((f) => {
      const p = (c: string) => String(f.resultados.find((r) => r.clase === c)?.porcentaje ?? '').replace('.', ',');
      const fc = fuera(f);
      return [
        f.numero, new Date(f.capturada_en).toLocaleString('es-BO'), f.placa, f.productor_texto, f.usuarios?.nombre,
        String(f.peso_bruto_t ?? '').replace('.', ','), fc != null ? fc.toFixed(1).replace('.', ',') : '',
        String(f.descuento_total ?? '').replace('.', ','), p('sano'), p('quebrado'), p('danado'), p('verde'), p('impureza'),
      ].map(celda).join(';');
    }),
  ];
  const url = URL.createObjectURL(new Blob(['\ufeff' + lineas.join('\n')], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `recepciones-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export default function Panel() {
  const [filas, setFilas] = useState<Fila[]>([]);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);

  async function cargar() {
    const r = await cargarRecepciones();
    setError(r.error);
    if (!r.error) setFilas(r.filas);
    setCargando(false);
  }

  useEffect(() => {
    if (!supabase) return;
    cargar();
    // Tiempo real: cuando entra una recepción nueva, se vuelve a cargar la lista.
    const canal = supabase
      .channel('panel-recepciones')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'recepciones' }, () => setTimeout(cargar, 1200))
      .subscribe();
    return () => {
      supabase!.removeChannel(canal);
    };
  }, []);

  const hoy = useMemo(() => {
    const d = new Date().toDateString();
    return filas.filter((f) => new Date(f.capturada_en).toDateString() === d);
  }, [filas]);
  const toneladas = hoy.reduce((a, f) => a + Number(f.peso_bruto_t ?? 0), 0);
  const fueraHoy = promedio(hoy.map(fuera).filter((x): x is number => x != null));
  const porRecibidor = useMemo(() => agrupar(filas, (f) => f.usuarios?.nombre ?? 'Sin nombre'), [filas]);
  const porProductor = useMemo(() => agrupar(filas, (f) => f.productor_texto?.trim() || 'Sin nombre'), [filas]);

  return (
    <div className="ancho">
      <h2>
        Panel del acopio <span className="chip">En vivo</span>
      </h2>
      {error && <p className="error">{error}</p>}
      <div className="kpis">
        <div className="tarjeta kpi">
          <small>Camiones hoy</small>
          <strong>{hoy.length}</strong>
        </div>
        <div className="tarjeta kpi">
          <small>Toneladas hoy</small>
          <strong>{num(toneladas)}</strong>
        </div>
        <div className="tarjeta kpi">
          <small>Fuera de calidad hoy</small>
          <strong>{fueraHoy != null ? `${num(fueraHoy)} %` : '—'}</strong>
        </div>
      </div>

      <div className="rejilla">
        <Comparacion titulo="Por recibidor" filas={porRecibidor} />
        <Comparacion titulo="Por productor" filas={porProductor} />
      </div>

      <h3>Recepciones</h3>
      <div>
        <button className="boton sec chico" onClick={() => exportarCsv(filas)} disabled={!filas.length}>
          Exportar a Excel (CSV)
        </button>
      </div>
      <div className="tarjeta tabla">
        <table>
          <thead>
            <tr>
              <th>N.º</th>
              <th>Hora</th>
              <th>Placa</th>
              <th>Productor</th>
              <th>Recibidor</th>
              <th>Fuera de calidad</th>
              <th>Descuento</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filas.map((f) => {
              const fc = fuera(f);
              return (
                <tr key={f.id}>
                  <td>{f.numero}</td>
                  <td>{new Date(f.capturada_en).toLocaleString('es-BO', { dateStyle: 'short', timeStyle: 'short' })}</td>
                  <td>{f.placa || '—'}</td>
                  <td>{f.productor_texto || '—'}</td>
                  <td>{f.usuarios?.nombre ?? '—'}</td>
                  <td>{fc != null ? `${num(fc)} %` : '—'}</td>
                  <td>
                    <span className={Number(f.descuento_total) > 0 ? 'pastilla con' : 'pastilla sin'}>
                      {Number(f.descuento_total) > 0 ? `${num(Number(f.descuento_total))} %` : 'En tolerancia'}
                    </span>
                  </td>
                  <td>
                    <a href={enlaceBoleta(f.codigo_publico)}>Ver boleta</a>
                  </td>
                </tr>
              );
            })}
            {!filas.length && (
              <tr>
                <td colSpan={8} className="tenue">
                  {cargando ? 'Cargando…' : 'Todavía no hay recepciones. Aparecerán aquí en cuanto el recibidor confirme la primera.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Comparacion({ titulo, filas }: { titulo: string; filas: ReturnType<typeof agrupar> }) {
  return (
    <div>
      <h3>{titulo}</h3>
      <div className="tarjeta tabla">
        <table>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Camiones</th>
              <th>Fuera de calidad</th>
              <th>Descuento medio</th>
            </tr>
          </thead>
          <tbody>
            {filas.map((g) => (
              <tr key={g.nombre}>
                <td>{g.nombre}</td>
                <td>{g.camiones}</td>
                <td>{g.fuera != null ? `${num(g.fuera)} %` : '—'}</td>
                <td>{g.descuento != null ? `${num(g.descuento)} %` : '—'}</td>
              </tr>
            ))}
            {!filas.length && (
              <tr>
                <td colSpan={4} className="tenue">
                  Sin datos todavía.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
