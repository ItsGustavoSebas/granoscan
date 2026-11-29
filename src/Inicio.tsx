import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, ChevronRight, ScanLine, Share2 } from 'lucide-react';
import { supabase } from './supabase';
import { cargarRecepciones, fuera, type Fila } from './Panel';
import { enlaceBoleta } from './componentes';
import { num } from './descuento';
import { useAsistente, usePantalla } from './asistente';
import type { Perfil } from './tipos';

const promedio = (v: number[]) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : null);
const productorDe = (f: Fila) => f.productor_texto?.trim() || 'Sin nombre';
const esHoy = (f: Fila) => new Date(f.capturada_en).toDateString() === new Date().toDateString();
const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

// Inicio de la app: lo que pasó hoy en la recepción, a la vista, y la acción principal a mano.
export default function Inicio({ perfil }: { perfil: Perfil }) {
  const [filas, setFilas] = useState<Fila[]>([]);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);
  const [copiado, setCopiado] = useState('');
  const { decir, encender, activo } = useAsistente();

  async function cargar() {
    const r = await cargarRecepciones();
    setError(r.error);
    if (!r.error) setFilas(r.filas);
    setCargando(false);
  }

  useEffect(() => {
    if (!supabase) return;
    cargar();
    const canal = supabase
      .channel('inicio-recepciones')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'recepciones' }, () => setTimeout(cargar, 1500))
      .subscribe();
    return () => {
      supabase!.removeChannel(canal);
    };
  }, []);

  const validas = useMemo(() => filas.filter((f) => f.estado === 'confirmada'), [filas]);
  const hoy = useMemo(() => validas.filter(esHoy), [validas]);
  const brutas = hoy.reduce((a, f) => a + Number(f.peso_bruto_t ?? 0), 0);
  const netas = hoy.reduce((a, f) => a + Number(f.rechazada ? 0 : (f.peso_neto_t ?? f.peso_bruto_t ?? 0)), 0);
  const descontadas = hoy.reduce(
    (a, f) => a + (f.rechazada || f.peso_neto_t == null || f.peso_bruto_t == null ? 0 : Number(f.peso_bruto_t) - Number(f.peso_neto_t)),
    0,
  );
  // En plata: lo descontado hoy en los camiones que tienen precio cargado.
  const descontadoUsd = hoy.reduce(
    (a, f) =>
      a + (f.rechazada || f.peso_neto_t == null || f.peso_bruto_t == null || f.precio_t == null ? 0 : (Number(f.peso_bruto_t) - Number(f.peso_neto_t)) * Number(f.precio_t)),
    0,
  );
  const rechazadas = hoy.filter((f) => f.rechazada).length;
  const conDescuento = hoy.filter((f) => !f.rechazada && Number(f.descuento_total) > 0).length;
  const fueraHoy = promedio(hoy.map(fuera).filter((x): x is number => x != null));

  // Últimos 7 días: porcentaje fuera de calidad promedio de cada día.
  const semana = useMemo(() => {
    const dias = [];
    for (let k = 6; k >= 0; k--) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - k);
      const delDia = validas.filter((f) => new Date(f.capturada_en).toDateString() === d.toDateString());
      dias.push({
        etiqueta: d.toLocaleDateString('es-BO', { weekday: 'short' }).replace('.', ''),
        camiones: delDia.length,
        valor: promedio(delDia.map(fuera).filter((x): x is number => x != null)),
      });
    }
    return dias;
  }, [validas]);
  const tope = Math.max(10, ...semana.map((d) => d.valor ?? 0));

  // Productores con peor calidad en los últimos 30 días (al menos 2 camiones).
  const aMirar = useMemo(() => {
    const desde = Date.now() - 30 * 24 * 3600 * 1000;
    const grupos = new Map<string, number[]>();
    for (const f of validas) {
      if (new Date(f.capturada_en).getTime() < desde) continue;
      const fc = fuera(f);
      if (fc == null) continue;
      grupos.set(productorDe(f), [...(grupos.get(productorDe(f)) ?? []), fc]);
    }
    return [...grupos.entries()]
      .filter(([, v]) => v.length >= 2)
      .map(([nombre, v]) => ({ nombre, camiones: v.length, fuera: promedio(v)! }))
      .sort((a, b) => b.fuera - a.fuera)
      .slice(0, 3);
  }, [validas]);

  const resumen =
    `GranoScan · ${new Date().toLocaleDateString('es-BO')}\n` +
    `${plural(hoy.length, 'camión recibido', 'camiones recibidos')}, ${num(brutas)} t brutas y ${num(netas)} t netas.\n` +
    `Descontado con respaldo de foto: ${num(descontadas, 2)} t${descontadoUsd > 0 ? ` (US$ ${num(descontadoUsd, 0)})` : ''} en ${plural(conDescuento, 'camión', 'camiones')}.\n` +
    `Fuera de calidad promedio: ${fueraHoy != null ? num(fueraHoy) + ' %' : 'sin datos'}. ${plural(rechazadas, 'carga rechazada', 'cargas rechazadas')}.`;

  async function compartir() {
    try {
      if (navigator.share) await navigator.share({ text: resumen });
      else {
        await navigator.clipboard.writeText(resumen);
        setCopiado('Copiamos el resumen. Pégalo donde quieras.');
      }
    } catch {
      setCopiado('No pudimos compartir el resumen. Inténtalo de nuevo.');
    }
  }

  const hablado = () =>
    hoy.length
      ? `Hoy van ${plural(hoy.length, 'camión', 'camiones')}, ${num(brutas)} toneladas brutas` +
        (fueraHoy != null ? ` y ${num(fueraHoy)} por ciento fuera de calidad en promedio.` : '.') +
        (rechazadas ? ` ${plural(rechazadas, 'carga rechazada', 'cargas rechazadas')}.` : '')
      : 'Hoy todavía no se recibió ningún camión.';

  usePantalla({
    nombre: 'inicio',
    estado: () => ({
      hoy: { camiones: hoy.length, toneladas_brutas: brutas, toneladas_netas: netas, toneladas_descontadas: descontadas, rechazadas, con_descuento: conDescuento, fuera_de_calidad_promedio: fueraHoy },
      ultimos_7_dias: semana,
      productores_a_mirar: aMirar,
      ultimas: validas.slice(0, 5).map((f) => ({ numero: f.numero, placa: f.placa, productor: f.productor_texto, descuento: f.descuento_total })),
    }),
    acciones: () => ({
      leer_resumen: { descripcion: 'Decir en voz alta el resumen de hoy. Sin args.', hacer: hablado },
      compartir_resumen: {
        descripcion: 'Compartir o copiar el resumen del día para mandarlo por mensaje. Sin args.',
        hacer: async () => {
          await compartir();
          return 'Listo el resumen.';
        },
      },
    }),
    ayuda: () =>
      'Este es el inicio. Dime, por ejemplo: quiero escanear una muestra del productor tal. También: cómo vamos hoy, abre el historial o abre el panel.',
    sugerencias: () => ['Quiero escanear una muestra', '¿Cómo vamos hoy?', 'Abre el historial'],
    alActivar: () => decir(`Hola, ${perfil.nombre}. ${hablado()} Dime qué necesitas. Por ejemplo: quiero escanear una muestra del productor tal.`),
  });

  return (
    <div className="ancho inicio">
      <div className="saludo">
        <h2>
          Tu acopio, <span className="pieza-resaltado">hoy</span>.
        </h2>
        <p className="tenue">
          {new Date().toLocaleDateString('es-BO', { weekday: 'long', day: 'numeric', month: 'long' })} · {perfil.nombre}
        </p>
      </div>
      {error && <p className="error">{error}</p>}

      <a className="escanear" href="#/recepcion">
        <ScanLine size={30} strokeWidth={2} aria-hidden="true" />
        <span>
          <b>Escanear una muestra</b>
          <small>Foto de los granos, descuento y boleta con QR.</small>
        </span>
        <ChevronRight size={22} strokeWidth={2} aria-hidden="true" />
      </a>
      {!activo && (
        <button className="decirlo" onClick={encender}>
          O dilo: «Quiero escanear una muestra del productor…»
        </button>
      )}

      <div className="kpis seis">
        <a className="tarjeta kpi" href="#/historial">
          <small>Camiones hoy</small>
          <strong>{hoy.length}</strong>
        </a>
        <a className="tarjeta kpi" href="#/panel">
          <small>Toneladas brutas</small>
          <strong>{num(brutas)}</strong>
        </a>
        <a className="tarjeta kpi" href="#/panel">
          <small>Toneladas netas</small>
          <strong>{num(netas)}</strong>
        </a>
        <a className="tarjeta kpi" href="#/panel">
          <small>Descontado con respaldo</small>
          <strong>{num(descontadas, 2)} t</strong>
          <small>
            {descontadoUsd > 0 ? `US$ ${num(descontadoUsd, 0)} · ` : ''}
            {plural(conDescuento, 'camión', 'camiones')} con foto y conteo
          </small>
        </a>
        <a className="tarjeta kpi" href="#/panel">
          <small>Fuera de calidad</small>
          <strong>{fueraHoy != null ? `${num(fueraHoy)} %` : '—'}</strong>
        </a>
        {rechazadas > 0 && (
          <a className="tarjeta kpi pide" href="#/panel">
            <small>Cargas rechazadas</small>
            <strong>{rechazadas}</strong>
          </a>
        )}
      </div>

      {!cargando && !hoy.length && !error && <p className="vacio">Hoy todavía no llegó ningún camión.</p>}

      <div className="rejilla">
        <div>
          <h3>Fuera de calidad, últimos 7 días</h3>
          <div className="tarjeta">
            <svg className="grafico" viewBox="0 0 280 120" role="img" aria-label="Porcentaje de grano fuera de calidad por día, últimos siete días">
              {[0, 0.5, 1].map((p) => (
                <line key={p} x1="0" x2="280" y1={92 - p * 76} y2={92 - p * 76} stroke="var(--regla)" strokeWidth="1" />
              ))}
              {semana.map((d, k) => {
                const alto = d.valor != null ? Math.max(2, (d.valor / tope) * 76) : 0;
                const x = 8 + k * 39;
                return (
                  <g key={k}>
                    {d.valor != null && <rect x={x} y={92 - alto} width="26" height={alto} rx="3" fill="var(--tinta)" />}
                    {d.valor != null && (
                      <text x={x + 13} y={92 - alto - 4} textAnchor="middle" fontSize="9.5" fill="var(--tinta)">
                        {num(d.valor, 0)}
                      </text>
                    )}
                    <text x={x + 13} y="108" textAnchor="middle" fontSize="10" fill="var(--tinta)" opacity="0.7">
                      {d.etiqueta}
                    </text>
                  </g>
                );
              })}
            </svg>
            <p className="tenue">Promedio de cada día, en porcentaje. Sin barra: día sin recepciones.</p>
          </div>
        </div>

        {aMirar.length > 0 && (
          <div>
            <h3>Productores a mirar</h3>
            <div className="tarjeta lista">
              {aMirar.map((p) => (
                <a key={p.nombre} href="#/panel">
                  <AlertTriangle size={18} strokeWidth={2} aria-hidden="true" />
                  <span>
                    <b>{p.nombre}</b>
                    <small>
                      {num(p.fuera)} % fuera de calidad en {plural(p.camiones, 'camión', 'camiones')}, últimos 30 días
                    </small>
                  </span>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>

      {validas.length > 0 && (
        <>
          <h3>Últimas recepciones</h3>
          <div className="tarjeta lista">
            {validas.slice(0, 5).map((f) => (
              <a key={f.id} href={enlaceBoleta(f.codigo_publico)}>
                <span>
                  <b>
                    N.º {String(f.numero ?? '').padStart(6, '0')} · {f.placa || 'Sin placa'}
                  </b>
                  <small>
                    {productorDe(f)} · {new Date(f.capturada_en).toLocaleString('es-BO', { dateStyle: 'short', timeStyle: 'short' })}
                  </small>
                </span>
                <span className={f.rechazada ? 'pastilla alerta' : Number(f.descuento_total) > 0 ? 'pastilla con' : 'pastilla sin'}>
                  {f.rechazada ? 'Rechazada' : Number(f.descuento_total) > 0 ? `${num(Number(f.descuento_total))} %` : 'En tolerancia'}
                </span>
              </a>
            ))}
          </div>
          <div className="acciones">
            <a className="boton sec chico" href="#/historial">
              Ver todo el historial
            </a>
            <button className="boton sec chico con-icono" onClick={compartir}>
              <Share2 size={16} strokeWidth={2} aria-hidden="true" />
              Compartir el resumen de hoy
            </button>
          </div>
          {copiado && <p className="aviso">{copiado}</p>}
        </>
      )}
    </div>
  );
}
