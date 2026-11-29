import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { CLASES, COLOR, type Clase, type Grano } from './tipos';
import { useIdioma } from './i18n';
import { dibujar } from './vision/dibujar';
import { num } from './descuento';
import { FrambuVivo } from '@/components/marca/frambu-vivo';
import { cn } from '@/lib/utils';

// Dónde queda el vidrio de la lupa dentro de Soyi (caja de 120 px): x 160/200 e y 152/200.
const LUPA_X = 96;
const LUPA_Y = 91;

// Foto con los defectos marcados. Con "animar" hace el barrido de escaneo al cargar; con
// "conSoyi", Soyi lo hace con la lupa: el vidrio va sobre el barrido y los aros aparecen a su
// paso. El resultado ya está en pantalla: el barrido no demora nada.
// Con "alTocar" deja elegir un grano tocándolo; "seleccion" es el índice del grano elegido.
export function FotoMarcada({
  url, granos, animar = false, conSoyi = false, seleccion = -1, alTocar,
}: {
  url: string; granos: Grano[]; animar?: boolean; conSoyi?: boolean; seleccion?: number; alTocar?: (indice: number) => void;
}) {
  const soyi = useRef<HTMLDivElement>(null);
  const [barriendo, setBarriendo] = useState(false);
  const [soyiListo, setSoyiListo] = useState(false);
  // Sin movimiento pedido no hay motor: tampoco hay Soyi con lupa.
  const conLupa = conSoyi && matchMedia('(prefers-reduced-motion: no-preference)').matches;
  const mover = (avance: number) => {
    const el = soyi.current;
    const lienzo = ref.current;
    if (!el || !lienzo) return;
    const x = avance * lienzo.clientWidth;
    // Sube y baja en onda mientras avanza: revisa cada columna de la muestra.
    const y = lienzo.clientHeight * (0.5 + 0.3 * Math.sin(avance * Math.PI * 4));
    el.style.transform = `translate(${(x - LUPA_X).toFixed(1)}px, ${(y - LUPA_Y).toFixed(1)}px)`;
  };
  const ref = useRef<HTMLCanvasElement>(null);
  const img = useRef<HTMLImageElement | null>(null);
  const animando = useRef(false);
  const actual = useRef({ granos, seleccion });
  actual.current = { granos, seleccion };

  useEffect(() => {
    let cuadro = 0;
    let vivo = true;
    img.current = null;
    const i = new Image();
    i.crossOrigin = 'anonymous';
    i.onload = () => {
      const lienzo = ref.current;
      if (!lienzo || !vivo) return;
      lienzo.width = i.naturalWidth;
      lienzo.height = i.naturalHeight;
      img.current = i;
      if (!animar) return dibujar(lienzo, i, actual.current.granos, 1, actual.current.seleccion);
      animando.current = true;
      if (conLupa) setBarriendo(true);
      const inicio = performance.now();
      // Con Soyi, un poco más lento: que se alcance a ver la lupa.
      const dura = conLupa ? 1900 : 1400;
      const paso = (t: number) => {
        if (!vivo) return;
        const avance = Math.min(1, (t - inicio) / dura);
        dibujar(lienzo, i, actual.current.granos, avance, actual.current.seleccion);
        mover(avance);
        if (avance < 1) cuadro = requestAnimationFrame(paso);
        else {
          animando.current = false;
          setBarriendo(false);
        }
      };
      cuadro = requestAnimationFrame(paso);
    };
    i.src = url;
    return () => {
      vivo = false;
      animando.current = false;
      cancelAnimationFrame(cuadro);
    };
  }, [url, animar]);

  // Si cambian los granos (una corrección) o la selección, se redibuja sin repetir la animación.
  useEffect(() => {
    if (ref.current && img.current && !animando.current) dibujar(ref.current, img.current, granos, 1, seleccion);
  }, [granos, seleccion]);

  function tocar(e: React.MouseEvent<HTMLCanvasElement>) {
    if (!alTocar) return;
    const caja = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - caja.left) / caja.width;
    const y = (e.clientY - caja.top) / caja.height;
    const proporcion = caja.height / caja.width;
    let mejor = -1;
    let dMejor = Infinity;
    granos.forEach((g, k) => {
      const d = Math.hypot(g.x - x, (g.y - y) * proporcion);
      if (d < Math.max(g.r * 1.6, 0.035) && d < dMejor) {
        dMejor = d;
        mejor = k;
      }
    });
    alTocar(mejor);
  }

  const lienzo = <canvas ref={ref} className={alTocar ? 'foto tocable' : 'foto'} onClick={tocar} />;
  if (!conLupa) return lienzo;
  return (
    <div className="foto-marco">
      {lienzo}
      {barriendo && (
        <div ref={soyi} className={cn('barrido-soyi', soyiListo && 'listo')} aria-hidden="true">
          <FrambuVivo
            lado={120}
            gestos={false}
            sombra={false}
            clave="barrido"
            alListo={(m) => {
              m.pedir('lupa', { sinFin: true });
              setSoyiListo(true);
            }}
          />
        </div>
      )}
    </div>
  );
}

// Una cifra que cuenta hasta su valor (DESIGN.md, «Cifra que cuenta»): 900 ms con salida
// cúbica, al llegar y cada vez que cambia. Con menos movimiento pedido, ya está en su valor.
export function Cifra({ valor, decimales = 1, sufijo = '' }: { valor: number; decimales?: number; sufijo?: string }) {
  const conMovimiento = matchMedia('(prefers-reduced-motion: no-preference)').matches;
  const [mostrado, setMostrado] = useState(conMovimiento ? 0 : valor);
  // Se cuenta desde lo que se ve ahora: así un efecto que corre dos veces (StrictMode) o un
  // valor que cambia a mitad de la cuenta siguen desde donde estaban.
  const visto = useRef(mostrado);
  useEffect(() => {
    const inicial = visto.current;
    const poner = (v: number) => {
      visto.current = v;
      setMostrado(v);
    };
    if (!conMovimiento || inicial === valor) return poner(valor);
    let cuadro = 0;
    const inicio = performance.now();
    const paso = (t: number) => {
      const p = Math.min(1, (t - inicio) / 900);
      const v = inicial + (valor - inicial) * (1 - (1 - p) ** 3);
      // Una cifra que no es negativa no pasa por debajo de cero mientras cuenta.
      poner(valor >= 0 ? Math.max(0, v) : v);
      if (p < 1) cuadro = requestAnimationFrame(paso);
    };
    cuadro = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(cuadro);
  }, [valor, conMovimiento]);
  return (
    <>
      {num(mostrado, decimales)}
      {sufijo}
    </>
  );
}

// Una fila por clase: el punto con su color, el nombre, la barra en tinta y el porcentaje.
export function Barras({ porcentajes }: { porcentajes: Record<Clase, number> }) {
  const { t } = useIdioma();
  return (
    <div className="tarjeta barras">
      {CLASES.map((c) => (
        <div className="barra" key={c}>
          <span>
            <i className="punto" style={{ background: COLOR[c] }} />
            {t('clase.' + c)}
          </span>
          <div>
            <i style={{ width: `${Math.max(porcentajes[c] ?? 0, 1.5)}%` }} />
          </div>
          <b>{num(porcentajes[c] ?? 0)} %</b>
        </div>
      ))}
    </div>
  );
}

export function Leyenda() {
  const { t } = useIdioma();
  return (
    <div className="leyenda">
      {CLASES.filter((c) => c !== 'sano').map((c) => (
        <span key={c}>
          <i style={{ borderColor: COLOR[c] }} />
          {t('clase.' + c)}
        </span>
      ))}
    </div>
  );
}

export function CodigoQR({ texto }: { texto: string }) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    QRCode.toDataURL(texto, { margin: 1, width: 240 }).then(setSrc).catch(() => setSrc(''));
  }, [texto]);
  return src ? <img className="qr" src={src} alt="Código QR de la boleta" /> : null;
}

export interface DatosBoleta {
  numero: number | null;
  acopio?: string;
  placa: string | null;
  productor?: string | null;
  capturada_en: string;
  humedad: number | null;
  peso_bruto_t: number | null;
  peso_neto_t: number | null;
  descuento_total: number | null;
  granos_total: number | null;
  porcentajes: Record<Clase, number>;
  precio_t?: number | null;
  rechazo?: string | null;
  anulada?: string | null; // motivo de la anulación
}

export const montoDe = (d: Pick<DatosBoleta, 'peso_neto_t' | 'precio_t'>) =>
  d.peso_neto_t != null && d.precio_t != null ? Math.round(d.peso_neto_t * d.precio_t * 100) / 100 : null;

// La boleta: arriba, quién y cuándo, con la placa bien grande; abajo, el talón con el QR y las cifras.
// El sello dice en qué quedó la recepción y solo aparece cuando ya está guardada.
export function Boleta({ d, children }: { d: DatosBoleta; children?: React.ReactNode }) {
  const fuera = 100 - (d.porcentajes.sano ?? 0);
  const monto = montoDe(d);
  const { t } = useIdioma();
  const sello = d.anulada != null ? 'anulada' : d.numero == null ? null : d.rechazo ? 'rechazada' : 'aceptada';
  return (
    <>
      {d.anulada != null && <p className="error"><b>{t('bol.anulada')}</b> {d.anulada}</p>}
      {d.rechazo && <p className="error"><b>{t('res.rechazada')}</b> {d.rechazo}</p>}
      <div className="tarjeta boleta">
        {sello && (
          <span className={`pieza-sello sello-estampa sello-${sello}`}>
            {t(sello === 'anulada' ? 'bol.anuladaSello' : sello === 'rechazada' ? 'bol.rechazada' : 'bol.aceptada')}
          </span>
        )}
        <div className="boleta-cabeza">
          <small>
            {new Date(d.capturada_en).toLocaleString('es-BO', { dateStyle: 'short', timeStyle: 'short' })}
            {d.acopio ? ` · ${d.acopio}` : ''}
          </small>
          <strong>{d.placa || '—'}</strong>
          {d.productor !== undefined && <span>{d.productor || '—'}</span>}
        </div>
        <div className="boleta-filas">
          <Fila a={t('bol.boleta')} b={d.numero != null ? `N.º ${String(d.numero).padStart(6, '0')}` : t('bol.sinGuardar')} />
          <Fila a={t('bol.pesoBruto')} b={d.peso_bruto_t != null ? `${num(d.peso_bruto_t, 2)} t` : '—'} />
          <Fila a={t('bol.humedad')} b={d.humedad != null ? `${num(d.humedad)} %` : '—'} />
          <Fila a={t('bol.granos')} b={String(d.granos_total ?? '—')} />
          <Fila a={t('bol.fuera')} b={`${num(fuera)} %`} />
          {d.precio_t != null && <Fila a={t('bol.precio')} b={`US$ ${num(d.precio_t, 2)}`} />}
        </div>
        <div className="boleta-talon">
          <div className="grande">
            <div>
              <small>{t('res.descuento')}</small>
              <strong className="acento">{num(d.descuento_total ?? 0)} %</strong>
            </div>
            <div className="der">
              <small>{t('res.neto')}</small>
              <strong>{d.peso_neto_t != null ? `${num(d.peso_neto_t, 2)} t` : '—'}</strong>
            </div>
          </div>
          {monto != null && (
            <div className="monto">
              <small>{t('bol.monto')}</small>
              <strong>US$ {num(monto, 2)}</strong>
            </div>
          )}
          {children}
        </div>
      </div>
    </>
  );
}

function Fila({ a, b }: { a: string; b: string }) {
  return (
    <div className="fila">
      <span>{a}</span>
      <span>{b}</span>
    </div>
  );
}

// Genera y descarga la boleta en PDF con la foto que está en pantalla. Devuelve si lo logró.
export async function exportarBoletaPdf(d: DatosBoleta, codigo: string | null): Promise<boolean> {
  try {
    const { exportarPdf } = await import('./pdf');
    await exportarPdf(d, codigo ? enlaceBoleta(codigo) : null, document.querySelector<HTMLCanvasElement>('canvas.foto'));
    return true;
  } catch {
    return false;
  }
}

// Botón que descarga la boleta en PDF, con el QR y la foto que está en pantalla.
export function BotonPdf({ d, codigo }: { d: DatosBoleta; codigo: string | null }) {
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState('');
  const { t } = useIdioma();
  async function descargar() {
    setOcupado(true);
    setError('');
    if (!(await exportarBoletaPdf(d, codigo))) setError(t('bol.pdfError'));
    setOcupado(false);
  }
  return (
    <>
      {error && <p className="error">{error}</p>}
      <button className="boton sec" onClick={descargar} disabled={ocupado}>
        {ocupado ? t('bol.pdfGenerando') : t('bol.pdf')}
      </button>
    </>
  );
}

export function enlaceBoleta(codigo: string) {
  return `${location.origin}${location.pathname}#/b/${codigo}`;
}
