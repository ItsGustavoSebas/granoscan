import { useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from './supabase';
import { num } from './descuento';
import { Barras, Cifra, enlaceBoleta } from './componentes';
import { CLASES, type Clase, type Perfil } from './tipos';
import { useAsistente, usePantalla } from './asistente';
import { CalendarDays } from 'lucide-react';
import { Selector } from './selector';
import { cn } from '@/lib/utils';

export interface Fila {
  id: string;
  numero: number | null;
  placa: string | null;
  productor_texto: string | null;
  descuento_total: number | null;
  peso_bruto_t: number | null;
  peso_neto_t: number | null;
  precio_t: number | null;
  capturada_en: string;
  codigo_publico: string;
  estado: 'confirmada' | 'anulada';
  rechazada: boolean;
  motivo_anulacion: string | null;
  usuarios: { nombre: string } | null;
  resultados: { clase: string; porcentaje: number }[];
  fotos: { correcciones: { id: string }[] }[];
}

export const fuera = (f: Fila) => {
  const sano = f.resultados.find((r) => r.clase === 'sano');
  return sano ? 100 - Number(sano.porcentaje) : null;
};

const promedio = (v: number[]) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : null);
const productorDe = (f: Fila) => f.productor_texto?.trim() || 'Sin nombre';
const correccionesDe = (f: Fila) => f.fotos.reduce((a, x) => a + (x.correcciones?.length ?? 0), 0);

// Umbrales de las alertas, en puntos porcentuales de grano fuera de calidad.
const DESVIO_RECEPCION = 8;
const DESVIO_RECIBIDOR = 5;
const MUCHAS_CORRECCIONES = 5;

export async function cargarRecepciones(): Promise<{ filas: Fila[]; error: string }> {
  if (!supabase) return { filas: [], error: 'Falta la conexión con Supabase.' };
  const { data, error } = await supabase
    .from('recepciones')
    .select(
      'id, numero, placa, productor_texto, descuento_total, peso_bruto_t, peso_neto_t, precio_t, capturada_en, codigo_publico, estado, rechazada, motivo_anulacion, usuarios!recepciones_usuario_id_fkey(nombre), resultados(clase, porcentaje), fotos(correcciones(id))',
    )
    .in('estado', ['confirmada', 'anulada'])
    .order('capturada_en', { ascending: false })
    .limit(500);
  if (error) return { filas: [], error: 'No se pudieron cargar las recepciones: ' + error.message };
  return { filas: (data ?? []) as unknown as Fila[], error: '' };
}

// Descarga las recepciones como CSV, para abrirlas en Excel.
export function exportarCsv(filas: Fila[]) {
  const celda = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const coma = (v: unknown) => String(v ?? '').replace('.', ',');
  const lineas = [
    ['numero', 'fecha', 'estado', 'placa', 'productor', 'recibidor', 'peso_bruto_t', 'fuera_de_calidad', 'descuento', 'rechazada', ...CLASES].join(';'),
    ...filas.map((f) => {
      const fc = fuera(f);
      return [
        f.numero, new Date(f.capturada_en).toLocaleString('es-BO'), f.estado, f.placa, f.productor_texto, f.usuarios?.nombre,
        coma(f.peso_bruto_t), fc != null ? coma(fc.toFixed(1)) : '', coma(f.descuento_total), f.rechazada ? 'sí' : 'no',
        ...CLASES.map((c) => coma(f.resultados.find((r) => r.clase === c)?.porcentaje)),
      ].map(celda).join(';');
    }),
  ];
  const url = URL.createObjectURL(new Blob(['﻿' + lineas.join('\n')], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `recepciones-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

// Agrupa las recepciones por una clave (recibidor o productor) y saca promedios.
function agrupar(filas: Fila[], clave: (f: Fila) => string) {
  const grupos = new Map<string, Fila[]>();
  for (const f of filas) grupos.set(clave(f), [...(grupos.get(clave(f)) ?? []), f]);
  return [...grupos.entries()]
    .map(([nombre, g]) => ({
      nombre,
      camiones: g.length,
      fuera: promedio(g.map(fuera).filter((x): x is number => x != null)),
      descuento: promedio(g.map((f) => Number(f.descuento_total ?? 0))),
    }))
    .sort((a, b) => b.camiones - a.camiones);
}

// Alertas por recepción: se aleja del promedio de su productor, o tiene muchas correcciones manuales.
function alertasDe(filas: Fila[]) {
  const mapa = new Map<string, string>();
  for (const f of filas) {
    const motivos: string[] = [];
    const fc = fuera(f);
    const otras = filas.filter((o) => o.id !== f.id && productorDe(o) === productorDe(f)).map(fuera).filter((x): x is number => x != null);
    const ref = promedio(otras);
    if (fc != null && ref != null && otras.length >= 2 && Math.abs(fc - ref) > DESVIO_RECEPCION) {
      motivos.push(`${num(Math.abs(fc - ref))} puntos ${fc > ref ? 'por encima' : 'por debajo'} del promedio de este productor`);
    }
    const n = correccionesDe(f);
    if (n >= MUCHAS_CORRECCIONES) motivos.push(`${n} granos corregidos a mano`);
    if (motivos.length) mapa.set(f.id, motivos.join('; '));
  }
  return mapa;
}

const PERIODOS = [
  { clave: 'hoy', nombre: 'Hoy', dias: 0 },
  { clave: '7', nombre: 'Últimos 7 días', dias: 7 },
  { clave: '30', nombre: 'Últimos 30 días', dias: 30 },
  { clave: 'todo', nombre: 'Todo', dias: -1 },
];

export function filtrarPeriodo(filas: Fila[], clave: string) {
  const p = PERIODOS.find((x) => x.clave === clave) ?? PERIODOS[3];
  if (p.dias < 0) return filas;
  const desde = new Date();
  desde.setHours(0, 0, 0, 0);
  desde.setDate(desde.getDate() - p.dias);
  return filas.filter((f) => new Date(f.capturada_en) >= desde);
}

export function SelectorPeriodo({ valor, alCambiar }: { valor: string; alCambiar: (v: string) => void }) {
  return (
    <Selector
      id="periodo"
      etiqueta="Periodo"
      valor={valor}
      alCambiar={alCambiar}
      opciones={PERIODOS.map((p) => ({ valor: p.clave, etiqueta: p.nombre, adorno: <CalendarDays size={18} strokeWidth={2} aria-hidden="true" /> }))}
    />
  );
}

export default function Panel({ perfil }: { perfil: Perfil }) {
  const [todas, setTodas] = useState<Fila[]>([]);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);
  const [periodo, setPeriodo] = useState('todo');
  const [productorVisto, setProductorVisto] = useState<string | null>(null);
  const [porAnular, setPorAnular] = useState<Fila | null>(null);
  const [motivo, setMotivo] = useState('');
  const [anulando, setAnulando] = useState(false);
  const esJefe = perfil.rol === 'jefe';
  const { decir } = useAsistente();

  async function cargar() {
    const r = await cargarRecepciones();
    setError(r.error);
    if (!r.error) setTodas(r.filas);
    setCargando(false);
  }

  useEffect(() => {
    if (!supabase) return;
    cargar();
    // Tiempo real: cuando entra o cambia una recepción, se vuelve a cargar la lista.
    const canal = supabase
      .channel('panel-recepciones')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'recepciones' }, () => setTimeout(cargar, 1500))
      .subscribe();
    return () => {
      supabase!.removeChannel(canal);
    };
  }, []);

  const filas = useMemo(() => filtrarPeriodo(todas, periodo), [todas, periodo]);
  // Las recepciones que llegan en vivo se resaltan en trigo un momento: lo que acaba de cambiar.
  const conocidas = useRef<Set<string> | null>(null);
  const nuevas = useMemo(() => {
    const antes = conocidas.current;
    return new Set(antes ? todas.filter((f) => !antes.has(f.id)).map((f) => f.id) : []);
  }, [todas]);
  useEffect(() => {
    if (!cargando) conocidas.current = new Set(todas.map((f) => f.id));
  }, [todas, cargando]);
  const validas = useMemo(() => filas.filter((f) => f.estado === 'confirmada'), [filas]);
  const toneladas = validas.reduce((a, f) => a + Number(f.peso_bruto_t ?? 0), 0);
  const fueraMedia = promedio(validas.map(fuera).filter((x): x is number => x != null));
  const rechazadas = validas.filter((f) => f.rechazada).length;
  const porRecibidor = useMemo(() => agrupar(validas, (f) => f.usuarios?.nombre ?? 'Sin nombre'), [validas]);
  const porProductor = useMemo(() => agrupar(validas, productorDe), [validas]);
  const alertas = useMemo(() => alertasDe(validas), [validas]);

  usePantalla({
    nombre: 'panel del acopio',
    estado: () => ({
      periodo,
      camiones: validas.length,
      toneladas: Math.round(toneladas * 10) / 10,
      fuera_de_calidad_promedio: fueraMedia != null ? Math.round(fueraMedia * 10) / 10 : null,
      rechazadas,
      para_revisar: alertas.size,
      por_recibidor: porRecibidor.slice(0, 8),
      por_productor: porProductor.slice(0, 8),
    }),
    acciones: () => ({
      cambiar_periodo: {
        descripcion: 'Cambiar el periodo que muestra el panel. args: {"periodo": "hoy" | "7" | "30" | "todo"}',
        hacer: (x) => {
          setPeriodo(String(x.periodo ?? 'todo'));
          return 'Cambié el periodo.';
        },
      },
      ver_productor: {
        descripcion: 'Abrir la ficha de un productor de la lista por_productor. args: {"nombre": "..."}',
        hacer: (x) => {
          const g = porProductor.find((y) => y.nombre.toLowerCase().includes(String(x.nombre ?? '').toLowerCase()));
          if (!g) return 'No encuentro a ese productor.';
          setProductorVisto(g.nombre);
          return `Abro la ficha de ${g.nombre}.`;
        },
      },
      exportar_csv: {
        descripcion: 'Descargar las recepciones en un archivo para Excel. Sin args.',
        hacer: () => {
          exportarCsv(filas);
          return 'Descargué el archivo.';
        },
      },
    }),
    ayuda: () =>
      'Este es el panel. Puedes preguntarme cuántos camiones llegaron, qué recibidor descuenta más o cómo viene un productor. También: cambia el periodo, o descarga el archivo.',
    sugerencias: () => ['¿Cuántos camiones llegaron?', '¿Qué recibidor descuenta más?', 'Descarga el archivo'],
    alActivar: () =>
      decir(
        `Este es el panel. Hay ${validas.length} camiones en el periodo` +
          (fueraMedia != null ? `, con ${num(fueraMedia)} por ciento fuera de calidad en promedio` : '') +
          (alertas.size ? `, y ${alertas.size} para revisar.` : '.') +
          ' Pregúntame lo que necesites.',
      ),
  });

  async function anular() {
    if (!supabase || !porAnular || !motivo.trim()) return;
    setAnulando(true);
    const { error } = await supabase
      .from('recepciones')
      .update({ estado: 'anulada', motivo_anulacion: motivo.trim(), anulada_en: new Date().toISOString(), anulada_por: perfil.id })
      .eq('id', porAnular.id);
    setAnulando(false);
    if (error) return setError('No se pudo anular la recepción: ' + error.message);
    setPorAnular(null);
    setMotivo('');
    cargar();
  }

  return (
    <div className="ancho">
      {anulando && (
        <div className="velo">
          <div className="tarjeta">Anulando la recepción…</div>
        </div>
      )}
      <div className="barra-titulo">
        <h2>
          El <span className="pieza-resaltado">panel</span> del acopio. <span className="chip vivo">En vivo</span>
        </h2>
        <div className="acciones panel-acciones">
          <SelectorPeriodo valor={periodo} alCambiar={setPeriodo} />
          {esJefe && (
            <a className="boton sec chico" href="#/descuentos">
              Tabla de descuentos
            </a>
          )}
          <a className="boton sec chico" href="#/evaluacion">
            Evaluación de la IA
          </a>
          <button className="boton sec chico" onClick={() => exportarCsv(filas)} disabled={!filas.length}>
            Exportar a Excel (CSV)
          </button>
        </div>
      </div>
      {error && <p className="error">{error}</p>}

      <div className="kpis cuatro">
        <div className="tarjeta kpi">
          <small>Camiones</small>
          <strong>
            <Cifra valor={validas.length} decimales={0} />
          </strong>
        </div>
        <div className="tarjeta kpi">
          <small>Toneladas</small>
          <strong>
            <Cifra valor={toneladas} />
          </strong>
        </div>
        <div className="tarjeta kpi">
          <small>Fuera de calidad</small>
          <strong>{fueraMedia != null ? <Cifra valor={fueraMedia} sufijo=" %" /> : '—'}</strong>
        </div>
        <div className="tarjeta kpi">
          <small>Para revisar</small>
          <strong className={alertas.size ? 'acento' : ''}>
            <Cifra valor={alertas.size} decimales={0} />
          </strong>
          <small>{rechazadas} rechazadas</small>
        </div>
      </div>

      {alertas.size > 0 && (
        <>
          <h3>Recepciones para revisar</h3>
          <div className="tarjeta lista-alertas">
            {validas
              .filter((f) => alertas.has(f.id))
              .map((f) => (
                <a key={f.id} href={enlaceBoleta(f.codigo_publico)}>
                  <b>
                    N.º {f.numero} · {f.placa || 'Sin placa'} · {productorDe(f)}
                  </b>
                  <span>{alertas.get(f.id)}</span>
                </a>
              ))}
          </div>
        </>
      )}

      <div className="rejilla">
        <Comparacion titulo="Por recibidor" filas={porRecibidor} mediaGeneral={fueraMedia} />
        <Comparacion titulo="Por productor" filas={porProductor} alElegir={setProductorVisto} />
      </div>

      {productorVisto && <FichaProductor nombre={productorVisto} filas={validas.filter((f) => productorDe(f) === productorVisto)} alCerrar={() => setProductorVisto(null)} />}

      <h3>Recepciones</h3>
      <div className="tarjeta tabla">
        <table className="tabla-movil tabla-recepciones">
          <thead>
            <tr>
              <th>N.º</th>
              <th>Fecha</th>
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
              const anulada = f.estado === 'anulada';
              return (
                <tr key={f.id} className={cn(anulada && 'anulada', nuevas.has(f.id) && 'recien')}>
                  <td className="c-num">{f.numero}</td>
                  <td className="c-fecha">{new Date(f.capturada_en).toLocaleString('es-BO', { dateStyle: 'short', timeStyle: 'short' })}</td>
                  <td className="c-placa">{f.placa || 'Sin placa'}</td>
                  <td className="c-prod">{f.productor_texto || '—'}</td>
                  <td className="c-rec">{f.usuarios?.nombre ?? '—'}</td>
                  <td className="c-fuera" data-label="Fuera de calidad">
                    {fc != null ? `${num(fc)} %` : '—'}
                    {alertas.has(f.id) && <span className="pastilla alerta" title={alertas.get(f.id)}>Revisar</span>}
                  </td>
                  <td className="c-desc">
                    {anulada ? (
                      <span className="pastilla gris" title={f.motivo_anulacion ?? ''}>Anulada</span>
                    ) : f.rechazada ? (
                      <span className="pastilla alerta">Rechazada</span>
                    ) : (
                      <span className={Number(f.descuento_total) > 0 ? 'pastilla con' : 'pastilla sin'}>
                        {Number(f.descuento_total) > 0 ? `${num(Number(f.descuento_total))} %` : 'En tolerancia'}
                      </span>
                    )}
                  </td>
                  <td className="celda-acciones">
                    <a href={enlaceBoleta(f.codigo_publico)}>Ver boleta</a>
                    {esJefe && !anulada && (
                      <button className="enlace peligro" onClick={() => { setPorAnular(f); setMotivo(''); }}>
                        Anular
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
            {!filas.length && (
              <tr>
                <td colSpan={8} className="tenue vacia">
                  {cargando ? 'Cargando…' : 'No hay recepciones en este periodo. Aparecerán aquí en cuanto el recibidor confirme una.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {porAnular && (
        <div className="velo">
          <div className="tarjeta dialogo">
            <b>
              Anular la recepción N.º {porAnular.numero} ({porAnular.placa || 'sin placa'})
            </b>
            <p className="tenue">La recepción no se borra: queda marcada como anulada, con el motivo, y sale de los promedios.</p>
            <label>
              Motivo
              <input id="motivo" value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Por ejemplo: placa mal escrita" autoFocus />
            </label>
            <div className="dos">
              <button className="boton sec" onClick={() => setPorAnular(null)}>
                Cancelar
              </button>
              <button className="boton peligro" onClick={anular} disabled={!motivo.trim()}>
                Anular
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Comparacion({
  titulo, filas, mediaGeneral, alElegir,
}: {
  titulo: string; filas: ReturnType<typeof agrupar>; mediaGeneral?: number | null; alElegir?: (nombre: string) => void;
}) {
  return (
    <div>
      <h3>{titulo}</h3>
      <div className="tarjeta tabla">
        <table className="tabla-movil tabla-comparacion">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Camiones</th>
              <th>Fuera de calidad</th>
              <th>Descuento medio</th>
            </tr>
          </thead>
          <tbody>
            {filas.map((g) => {
              // Un recibidor que se aleja del promedio general puede estar usando otro criterio.
              const desvio = mediaGeneral != null && g.fuera != null && filas.length > 1 && g.camiones >= 3 ? g.fuera - mediaGeneral : 0;
              return (
                <tr key={g.nombre}>
                  <td className="c-nombre">
                    {alElegir ? (
                      <button className="enlace azul" onClick={() => alElegir(g.nombre)}>
                        {g.nombre}
                      </button>
                    ) : (
                      g.nombre
                    )}
                  </td>
                  <td data-label="Camiones">{g.camiones}</td>
                  <td data-label="Fuera de calidad">
                    {g.fuera != null ? `${num(g.fuera)} %` : '—'}
                    {Math.abs(desvio) > DESVIO_RECIBIDOR && (
                      <span className="pastilla alerta" title="Se aleja del promedio general del acopio">
                        {desvio > 0 ? '+' : '−'}
                        {num(Math.abs(desvio))}
                      </span>
                    )}
                  </td>
                  <td data-label="Descuento medio">{g.descuento != null ? `${num(g.descuento)} %` : '—'}</td>
                </tr>
              );
            })}
            {!filas.length && (
              <tr>
                <td colSpan={4} className="tenue vacia">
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

// Ficha de un productor: su calidad promedio por clase y sus entregas.
function FichaProductor({ nombre, filas, alCerrar }: { nombre: string; filas: Fila[]; alCerrar: () => void }) {
  const porcentajes = { sano: 0, quebrado: 0, danado: 0, verde: 0, impureza: 0 } as Record<Clase, number>;
  for (const c of CLASES) {
    porcentajes[c] = promedio(filas.map((f) => Number(f.resultados.find((r) => r.clase === c)?.porcentaje ?? 0))) ?? 0;
  }
  const toneladas = filas.reduce((a, f) => a + Number(f.peso_bruto_t ?? 0), 0);
  const desc = promedio(filas.map((f) => Number(f.descuento_total ?? 0)));
  const fc = promedio(filas.map(fuera).filter((x): x is number => x != null));
  return (
    <div className="tarjeta ficha">
      <div className="barra-titulo">
        <b>Productor: {nombre}</b>
        <button className="enlace" onClick={alCerrar}>
          Cerrar
        </button>
      </div>
      <div className="kpis cuatro">
        <div className="kpi"><small>Camiones</small><strong>{filas.length}</strong></div>
        <div className="kpi"><small>Toneladas</small><strong>{num(toneladas)}</strong></div>
        <div className="kpi"><small>Fuera de calidad</small><strong>{fc != null ? `${num(fc)} %` : '—'}</strong></div>
        <div className="kpi"><small>Descuento medio</small><strong>{desc != null ? `${num(desc)} %` : '—'}</strong></div>
      </div>
      <p className="tenue">Calidad promedio de sus entregas:</p>
      <Barras porcentajes={porcentajes} />
      <p className="tenue">Entregas:</p>
      <div className="entregas">
        {filas.map((f) => (
          <a key={f.id} href={enlaceBoleta(f.codigo_publico)}>
            N.º {f.numero} · {new Date(f.capturada_en).toLocaleDateString('es-BO')} · {f.placa || 'sin placa'} · descuento {num(Number(f.descuento_total ?? 0))} %
            {f.rechazada ? ' · rechazada' : ''}
          </a>
        ))}
      </div>
    </div>
  );
}
