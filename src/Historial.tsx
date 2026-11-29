import { useEffect, useMemo, useState } from 'react';
import { cargarRecepciones, filtrarPeriodo, fuera, SelectorPeriodo, type Fila } from './Panel';
import { enlaceBoleta } from './componentes';
import { num } from './descuento';
import { usePantalla } from './asistente';
import { Plus } from 'lucide-react';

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

  usePantalla({
    nombre: 'historial',
    estado: () => ({
      busqueda: buscar,
      periodo,
      recepciones_en_pantalla: vistas.length,
      primeras: vistas.slice(0, 8).map((f) => ({ numero: f.numero, placa: f.placa, productor: f.productor_texto, descuento: f.descuento_total, estado: f.estado })),
    }),
    acciones: () => ({
      buscar: {
        descripcion: 'Buscar recepciones por placa, productor o número. args: {"texto": "..."} (texto vacío quita la búsqueda)',
        hacer: (x) => {
          setBuscar(String(x.texto ?? ''));
          return x.texto ? `Busco ${x.texto}.` : 'Quité la búsqueda.';
        },
      },
      abrir_boleta: {
        descripcion: 'Abrir la boleta de una recepción. args: {"numero": 12}',
        hacer: (x) => {
          const f = filas.find((y) => y.numero === Number(x.numero));
          if (!f) return `No encuentro la boleta número ${x.numero}.`;
          location.href = enlaceBoleta(f.codigo_publico);
          return `Abro la boleta número ${f.numero}.`;
        },
      },
    }),
    sugerencias: () => ['Quiero escanear una muestra', 'Abre el panel', 'Vuelve al inicio'],
    ayuda: () => 'Este es el historial. Puedes pedirme: busca la placa tal, abre la boleta número tal, o nueva recepción.',
    reglas: (x) => {
      if (x.split(' ').length <= 3 && /\b(nueva|recepcion)/.test(x)) return (location.hash = '#/recepcion'), true;
      return false;
    },
  });

  return (
    <div className="columna">
      <h2>
        Tus <span className="pieza-resaltado">recepciones</span>.
      </h2>
      <a className="boton pri con-icono" href="#/recepcion">
        <Plus size={20} strokeWidth={2.2} aria-hidden="true" />
        Nueva recepción
      </a>
      <SelectorPeriodo valor={periodo} alCambiar={setPeriodo} />
      <input id="buscar" value={buscar} onChange={(e) => setBuscar(e.target.value)} placeholder="Buscar por placa, productor o número" />
      {error && <p className="error">{error}</p>}
      {cargando && <p className="tenue">Cargando…</p>}
      {!cargando && !vistas.length && !error && (
        <p className="tenue">{filas.length ? 'Ninguna recepción coincide con la búsqueda o el periodo.' : 'Todavía no hay recepciones guardadas.'}</p>
      )}
      {vistas.map((f, k) => {
        const fc = fuera(f);
        return (
          // Entran una tras otra al cargar (--k), como hojas que se apoyan en la mesa.
          <a key={f.id} className="tarjeta item entra" style={{ ['--k' as string]: k }} href={enlaceBoleta(f.codigo_publico)}>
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
