import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, ChevronRight, ScanLine, Share2 } from 'lucide-react';
import { supabase } from './supabase';
import { cargarRecepciones, fuera, type Fila } from './Panel';
import { Cifra, enlaceBoleta } from './componentes';
import { num } from './descuento';
import { useAsistente, usePantalla } from './asistente';
import type { Perfil } from './tipos';
import { FrambuVivo, type ExpresionDeFrambu } from '@/components/marca/frambu-vivo';
import type { FrambuVivo as Motor } from '@/components/marca/frambu-motor';
import { cn } from '@/lib/utils';
import { useRotacion } from '@/components/portada/rotacion';
import { CON_MOVIMIENTO } from '@/components/portada/gsap';

const CELULAR = '(max-width: 640px)';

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

  // Soyi, en la cabecera: su cara es el estado del día (regla en .agents/rules/marca.md).
  const soyi = useRef<Motor | null>(null);
  const animo: ExpresionDeFrambu = cargando ? 'pensando' : error ? 'triste' : !hoy.length ? 'dormido' : rechazadas ? 'atento' : 'feliz';
  const animoActual = useRef(animo);
  animoActual.current = animo;
  const volver = useRef(0);
  const ponerAnimo = useCallback(() => {
    const a = animoActual.current;
    // Feliz una vez y queda tranquilo; lo demás se sostiene mientras dure el estado.
    soyi.current?.pedir(a, { sinFin: a !== 'feliz' });
  }, []);
  useEffect(ponerAnimo, [animo, ponerAnimo]);
  // Un gesto pasa y vuelve la cara del estado.
  const gesto = useCallback(
    (clave: ExpresionDeFrambu) => {
      if (!soyi.current) return;
      soyi.current.pedir(clave);
      clearTimeout(volver.current);
      volver.current = window.setTimeout(ponerAnimo, 3600);
    },
    [ponerAnimo],
  );
  useEffect(() => () => clearTimeout(volver.current), []);
  // Al abrirse el asistente, Soyi se va de la cabecera: el motor ya no existe.
  useEffect(() => {
    if (activo) soyi.current = null;
  }, [activo]);

  // Uno por viewport: mientras este Soyi se ve, el del logo de la barra se apaga (estilos.css).
  const cajaSoyi = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = cajaSoyi.current;
    const raiz = document.documentElement;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) raiz.dataset.soyiALaVista = '';
      else delete raiz.dataset.soyiALaVista;
    });
    io.observe(el);
    return () => {
      io.disconnect();
      delete raiz.dataset.soyiALaVista;
    };
  }, [activo]);

  // Llegó un camión en vivo: sorpresa y el número resaltado un momento.
  const camionesAntes = useRef<number | null>(null);
  const [recien, setRecien] = useState(false);
  useEffect(() => {
    if (cargando) return;
    const antes = camionesAntes.current;
    camionesAntes.current = hoy.length;
    if (antes == null || hoy.length <= antes) return;
    gesto('sorpresa');
    setRecien(true);
    const t = window.setTimeout(() => setRecien(false), 2400);
    return () => clearTimeout(t);
  }, [hoy.length, cargando, gesto]);

  // En el celular, las cifras van en un carrusel: avanza solo mientras se ve y se queda quieto
  // en cuanto la persona lo mueve (DESIGN.md, «Lo que avanza solo, para al tocar»).
  const carrusel = useRef<HTMLDivElement>(null);
  const [esCelular, setEsCelular] = useState(() => matchMedia(CELULAR).matches);
  useEffect(() => {
    const m = matchMedia(CELULAR);
    const f = () => setEsCelular(m.matches);
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, []);
  const cantidad = rechazadas > 0 ? 6 : 5;
  const rotacion = useRotacion(carrusel, cantidad, 3500, esCelular && !cargando);
  const [enVista, setEnVista] = useState(0);
  const tocado = useRef(false);
  const llevarA = useCallback((i: number) => {
    const el = carrusel.current;
    const tarjeta = el?.children[i] as HTMLElement | undefined;
    if (!el || !tarjeta) return;
    el.scrollTo({ left: tarjeta.offsetLeft - parseFloat(getComputedStyle(el).paddingLeft), behavior: matchMedia(CON_MOVIMIENTO).matches ? 'smooth' : 'auto' });
  }, []);
  useEffect(() => {
    if (esCelular && !rotacion.fijada) llevarA(rotacion.actual);
  }, [rotacion.actual, rotacion.fijada, esCelular, llevarA]);
  // Qué tarjeta quedó al frente; si la movió la persona, el carrusel deja de avanzar solo.
  const alDeslizar = () => {
    const el = carrusel.current;
    if (!el) return;
    const tarjetas = [...el.children] as HTMLElement[];
    const borde = el.scrollLeft + parseFloat(getComputedStyle(el).paddingLeft);
    let i = 0;
    tarjetas.forEach((t, k) => {
      if (Math.abs(t.offsetLeft - borde) < Math.abs(tarjetas[i].offsetLeft - borde)) i = k;
    });
    // La última no puede quedar a la izquierda: al llegar al final, es ella.
    if (el.scrollLeft >= el.scrollWidth - el.clientWidth - 2) i = tarjetas.length - 1;
    setEnVista(i);
    if (tocado.current && !rotacion.fijada) rotacion.elegir(i);
  };
  const tocar = () => {
    tocado.current = true;
  };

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

  // Mientras carga, la forma de la cifra que viene.
  const cifra = (valor: React.ReactNode) => (cargando ? <span className="pieza-hueso hueso-cifra" /> : valor);
  const fecha = new Date().toLocaleDateString('es-BO', { weekday: 'long', day: 'numeric', month: 'long' });
  const estadoDelDia = cargando
    ? 'Estamos trayendo las recepciones.'
    : error
      ? 'No pudimos traer las recepciones.'
      : !hoy.length
        ? 'Todavía no llegó ningún camión.'
        : `Van ${plural(hoy.length, 'camión', 'camiones')} y ${num(netas)} t netas` +
          (rechazadas ? `; ${plural(rechazadas, 'carga rechazada pide', 'cargas rechazadas piden')} que la mires.` : '.');

  return (
    <div className="ancho inicio">
      <header className="inicio-cabeza">
        <div>
          <h2>
            Tu acopio, <span className="pieza-resaltado">hoy</span>.
          </h2>
          <p className="tenue">
            <span className="inicio-fecha">{fecha}</span> · {perfil.nombre}. {estadoDelDia}
          </p>
        </div>
        {/* Soyi dice cómo viene el día con la cara. Si el asistente está abierto, se va: uno por viewport. */}
        {!activo && (
          <div ref={cajaSoyi} className="inicio-soyi">
            <FrambuVivo
              lado={84}
              clave="inicio"
              alListo={(m) => {
                soyi.current = m;
                ponerAnimo();
              }}
            />
          </div>
        )}
      </header>
      {error && <p className="error">{error} Revisa la conexión e inténtalo de nuevo.</p>}

      <a className="escanear" href="#/recepcion" onPointerEnter={() => gesto('feliz')} onFocus={() => gesto('feliz')}>
        <ScanLine size={30} strokeWidth={2} aria-hidden="true" />
        <span>
          <b>Escanear una muestra</b>
          <small>Foto de los granos, descuento y boleta con QR.</small>
        </span>
        <ChevronRight size={22} strokeWidth={2} aria-hidden="true" />
      </a>
      {!activo && (
        <button className="decirlo" onClick={() => encender(true)}>
          O dilo: «Quiero escanear una muestra del productor…»
        </button>
      )}

      <div
        ref={carrusel}
        className="kpis seis carrusel"
        onScroll={alDeslizar}
        onPointerDown={tocar}
        onTouchStart={tocar}
        onWheel={tocar}
        onKeyDown={tocar}
      >
        <a className={cn('tarjeta kpi', recien && 'recien')} href="#/historial">
          <small>Camiones hoy</small>
          {cifra(
            <strong>
              <Cifra valor={hoy.length} decimales={0} />
            </strong>,
          )}
        </a>
        <a className="tarjeta kpi" href="#/panel">
          <small>Toneladas brutas</small>
          {cifra(<strong><Cifra valor={brutas} /></strong>)}
        </a>
        <a className="tarjeta kpi" href="#/panel">
          <small>Toneladas netas</small>
          {cifra(<strong><Cifra valor={netas} /></strong>)}
        </a>
        <a className="tarjeta kpi" href="#/panel">
          <small>Descontado con respaldo</small>
          {cifra(<strong><Cifra valor={descontadas} decimales={2} sufijo=" t" /></strong>)}
          <small>
            {descontadoUsd > 0 ? `US$ ${num(descontadoUsd, 0)} · ` : ''}
            {plural(conDescuento, 'camión', 'camiones')} con foto y conteo
          </small>
        </a>
        <a className="tarjeta kpi" href="#/panel">
          <small>Fuera de calidad</small>
          {cifra(<strong>{fueraHoy != null ? <Cifra valor={fueraHoy} sufijo=" %" /> : '—'}</strong>)}
        </a>
        {rechazadas > 0 && (
          <a className="tarjeta kpi pide" href="#/panel">
            <small>Cargas rechazadas</small>
            <strong>
              <Cifra valor={rechazadas} decimales={0} />
            </strong>
          </a>
        )}
      </div>

      {esCelular && (
        <div className="carrusel-puntos">
          {Array.from({ length: cantidad }, (_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Ver la cifra ${i + 1} de ${cantidad}`}
              aria-current={i === enVista}
              onClick={() => {
                rotacion.elegir(i);
                llevarA(i);
              }}
            />
          ))}
        </div>
      )}

      {!cargando && !hoy.length && !error && <p className="vacio">Hoy todavía no llegó ningún camión.</p>}

      <div className="inicio-fila">
        <section className="tarjeta">
          <h3>Fuera de calidad, últimos 7 días</h3>
          {/* Barras en HTML: el texto queda de su tamaño aunque la tarjeta se estire. Eje en cero. */}
          <div className="semana" role="img" aria-label="Porcentaje de grano fuera de calidad por día, últimos siete días">
            {semana.map((d, k) => {
              const esHoyBarra = k === semana.length - 1;
              return (
                <div key={k} className={cn('semana-dia', esHoyBarra && 'es-hoy')}>
                  <div className="semana-pista">
                    {d.valor != null && (
                      <>
                        <span>{num(d.valor, 0)}</span>
                        {/* Crece desde el eje, una barra tras otra (--k). */}
                        <i style={{ height: `${Math.max(2, (d.valor / tope) * 100)}%`, ['--k' as string]: k }} />
                      </>
                    )}
                  </div>
                  <small>{esHoyBarra ? 'hoy' : d.etiqueta}</small>
                </div>
              );
            })}
          </div>
          <p className="tenue">Promedio de cada día, en porcentaje. Sin barra: día sin recepciones.</p>
        </section>

        {validas.length > 0 && (
          <section className="tarjeta ultimas">
            <div className="tarjeta-cabeza">
              <h3>Últimas recepciones</h3>
              <a href="#/historial">Ver todo</a>
            </div>
            <div className="lista">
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
          </section>
        )}
      </div>

      {aMirar.length > 0 && (
        <section className="tarjeta">
          <h3>Productores a mirar</h3>
          <div className="lista">
            {aMirar.map((p) => (
              <a key={p.nombre} href="#/panel">
                <span>
                  <b>{p.nombre}</b>
                  <small>
                    {num(p.fuera)} % fuera de calidad en {plural(p.camiones, 'camión', 'camiones')}, últimos 30 días
                  </small>
                </span>
                <AlertTriangle size={18} strokeWidth={2} aria-hidden="true" />
              </a>
            ))}
          </div>
        </section>
      )}

      {hoy.length > 0 && (
        <div className="acciones">
          <button className="boton sec chico con-icono" onClick={compartir}>
            <Share2 size={16} strokeWidth={2} aria-hidden="true" />
            Compartir el resumen de hoy
          </button>
        </div>
      )}
      {copiado && <p className="aviso">{copiado}</p>}
    </div>
  );
}
