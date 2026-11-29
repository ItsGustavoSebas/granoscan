import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { CLASES, COLOR, type Clase, type Grano } from './tipos';
import { useIdioma } from './i18n';
import { dibujar } from './vision/dibujar';
import { num } from './descuento';

// Foto con los defectos marcados. Con "animar" hace el barrido de escaneo al cargar.
// Con "alTocar" deja elegir un grano tocándolo; "seleccion" es el índice del grano elegido.
export function FotoMarcada({
  url, granos, animar = false, seleccion = -1, alTocar,
}: {
  url: string; granos: Grano[]; animar?: boolean; seleccion?: number; alTocar?: (indice: number) => void;
}) {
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
      const inicio = performance.now();
      const paso = (t: number) => {
        if (!vivo) return;
        const avance = Math.min(1, (t - inicio) / 1400);
        dibujar(lienzo, i, actual.current.granos, avance, actual.current.seleccion);
        if (avance < 1) cuadro = requestAnimationFrame(paso);
        else animando.current = false;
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

  return <canvas ref={ref} className={alTocar ? 'foto tocable' : 'foto'} onClick={tocar} />;
}

export function Barras({ porcentajes }: { porcentajes: Record<Clase, number> }) {
  const { t } = useIdioma();
  return (
    <div className="tarjeta barras">
      {CLASES.map((c) => (
        <div className="barra" key={c}>
          <span>{t('clase.' + c)}</span>
          <div>
            <i style={{ width: `${Math.max(porcentajes[c] ?? 0, 1.5)}%`, background: COLOR[c] }} />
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
  rechazo?: string | null;
  anulada?: string | null; // motivo de la anulación
}

export function Boleta({ d, children }: { d: DatosBoleta; children?: React.ReactNode }) {
  const fuera = 100 - (d.porcentajes.sano ?? 0);
  const { t } = useIdioma();
  return (
    <>
      {d.anulada != null && <p className="error"><b>{t('bol.anulada')}</b> {d.anulada}</p>}
      {d.rechazo && <p className="error"><b>{t('res.rechazada')}</b> {d.rechazo}</p>}
      <div className="tarjeta">
        <Fila a={t('bol.boleta')} b={d.numero != null ? `N.º ${String(d.numero).padStart(6, '0')}` : t('bol.sinGuardar')} />
        {d.acopio && <Fila a={t('bol.acopio')} b={d.acopio} />}
        <Fila a={t('bol.fecha')} b={new Date(d.capturada_en).toLocaleString('es-BO', { dateStyle: 'short', timeStyle: 'short' })} />
        <Fila a={t('bol.placa')} b={d.placa || '—'} />
        {d.productor !== undefined && <Fila a={t('rec.productor')} b={d.productor || '—'} />}
        <Fila a={t('bol.pesoBruto')} b={d.peso_bruto_t != null ? `${num(d.peso_bruto_t, 2)} t` : '—'} />
        <Fila a={t('bol.humedad')} b={d.humedad != null ? `${num(d.humedad)} %` : '—'} />
        <Fila a={t('bol.granos')} b={String(d.granos_total ?? '—')} />
        <Fila a={t('bol.fuera')} b={`${num(fuera)} %`} />
      </div>
      <div className="tarjeta grande">
        <div>
          <small>{t('res.descuento')}</small>
          <strong className="acento">{num(d.descuento_total ?? 0)} %</strong>
        </div>
        <div className="der">
          <small>{t('res.neto')}</small>
          <strong>{d.peso_neto_t != null ? `${num(d.peso_neto_t, 2)} t` : '—'}</strong>
        </div>
      </div>
      {children}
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
