import { useEffect, useMemo, useState } from 'react';
import { cargarRecepciones, filtrarPeriodo, fuera, SelectorPeriodo, type Fila } from './Panel';
import { enlaceBoleta } from './componentes';
import { num } from './descuento';

// Historial de recepciones del acopio, pensado para el celular: tarjetas y un buscador.
export default function Historial() {
  const [filas, setFilas] = useState<Fila[]>([]);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);
  const [buscar, setBuscar] = useState('');
  const [periodo, setPeriodo] = useState('todo');

  useEffect(() => {
    cargarRecepciones().then((r) => {
      setFilas(r.filas);
      setError(r.error);
      setCargando(false);
    });
  }, []);

  const vistas = useMemo(() => {
    const q = buscar.trim().toLowerCase();
    const enPeriodo = filtrarPeriodo(filas, periodo);
    if (!q) return enPeriodo;
    return enPeriodo.filter((f) =>
      [f.placa, f.productor_texto, f.usuarios?.nombre, String(f.numero)].some((v) => (v ?? '').toLowerCase().includes(q)),
    );
  }, [filas, buscar, periodo]);

  return (
    <div className="columna">
      <h2>Historial</h2>
      <SelectorPeriodo valor={periodo} alCambiar={setPeriodo} />
      <input id="buscar" value={buscar} onChange={(e) => setBuscar(e.target.value)} placeholder="Buscar por placa, productor o número" />
      {error && <p className="error">{error}</p>}
      {cargando && <p className="tenue">Cargando…</p>}
      {!cargando && !vistas.length && !error && (
        <p className="tenue">{filas.length ? 'Ninguna recepción coincide con la búsqueda o el periodo.' : 'Todavía no hay recepciones guardadas.'}</p>
      )}
      {vistas.map((f) => {
        const fc = fuera(f);
        return (
          <a key={f.id} className="tarjeta item" href={enlaceBoleta(f.codigo_publico)}>
            <div>
              <b>
                N.º {String(f.numero ?? '').padStart(6, '0')} · {f.placa || 'Sin placa'}
              </b>
              <p className="tenue">
                {f.productor_texto || 'Sin productor'} · {new Date(f.capturada_en).toLocaleString('es-BO', { dateStyle: 'short', timeStyle: 'short' })}
              </p>
              <p className="tenue">Fuera de calidad: {fc != null ? `${num(fc)} %` : '—'}</p>
            </div>
            {f.estado === 'anulada' ? (
              <span className="pastilla gris">Anulada</span>
            ) : f.rechazada ? (
              <span className="pastilla alerta">Rechazada</span>
            ) : (
              <span className={Number(f.descuento_total) > 0 ? 'pastilla con' : 'pastilla sin'}>
                {Number(f.descuento_total) > 0 ? `${num(Number(f.descuento_total))} %` : 'En tolerancia'}
              </span>
            )}
          </a>
        );
      })}
    </div>
  );
}
