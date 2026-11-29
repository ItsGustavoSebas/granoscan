import { useEffect, useState } from 'react';
import { supabase } from './supabase';
import { Barras, Boleta, BotonPdf, CodigoQR, enlaceBoleta, FotoMarcada, Leyenda, type DatosBoleta } from './componentes';
import type { Clase, Grano } from './tipos';
import { useIdioma } from './i18n';
import { useAsistente, usePantalla } from './asistente';
import { exportarBoletaPdf } from './componentes';
import { num } from './descuento';

// Página a la que lleva el QR. No necesita cuenta.
export default function BoletaPublica({ codigo }: { codigo: string }) {
  const [datos, setDatos] = useState<DatosBoleta | null>(null);
  const [fotos, setFotos] = useState<{ url: string; granos: Grano[] }[]>([]);
  const [estado, setEstado] = useState<'cargando' | 'lista' | 'no' | 'error'>('cargando');
  const { t } = useIdioma();
  const { decir } = useAsistente();

  useEffect(() => {
    if (!supabase) return setEstado('error');
    (async () => {
      const { data, error } = await supabase.rpc('boleta_publica', { codigo });
      if (error) return setEstado('error');
      if (!data) return setEstado('no');
      const porcentajes = { sano: 0, quebrado: 0, danado: 0, verde: 0, impureza: 0 } as Record<Clase, number>;
      for (const r of data.resultados ?? []) porcentajes[r.clase as Clase] = Number(r.porcentaje);
      setDatos({
        numero: data.numero,
        acopio: data.acopio,
        placa: data.placa,
        capturada_en: data.capturada_en,
        humedad: data.humedad,
        peso_bruto_t: data.peso_bruto_t,
        peso_neto_t: data.peso_neto_t,
        descuento_total: data.descuento_total,
        granos_total: data.granos_total,
        precio_t: data.precio_t == null ? null : Number(data.precio_t),
        porcentajes,
        rechazo: data.rechazada ? data.motivo_rechazo || 'Supera el límite de rechazo.' : null,
        anulada: data.estado === 'anulada' ? data.motivo_anulacion || 'Sin motivo registrado.' : null,
      });
      setEstado('lista');
      // Las fotos están en un bucket privado: se piden enlaces temporales.
      const { data: f } = await supabase.functions.invoke('foto-boleta', { body: { codigo } });
      const enlaces: { orden: number; url: string }[] = f?.fotos ?? [];
      setFotos(
        enlaces.map((e) => ({
          url: e.url,
          granos: (data.fotos ?? []).find((x: any) => x.orden === e.orden)?.granos ?? [],
        })),
      );
    })();
  }, [codigo]);

  const leer = () =>
    datos
      ? `Boleta número ${datos.numero}. Placa ${datos.placa || 'sin dato'}. Fuera de calidad: ${num(100 - datos.porcentajes.sano)} por ciento. ` +
        (datos.rechazo ? 'La carga fue rechazada. ' : `Descuento: ${num(datos.descuento_total ?? 0)} por ciento. `) +
        'Para guardarla, di: descargar.'
      : 'La boleta todavía se está cargando.';

  usePantalla({
    nombre: 'boleta',
    estado: () => ({ boleta: datos }),
    acciones: () => ({
      descargar_pdf: {
        descripcion: 'Descargar esta boleta en PDF. Sin args.',
        hacer: async () => (datos && (await exportarBoletaPdf(datos, codigo)) ? 'Descargué la boleta en PDF.' : 'No pudimos generar el PDF. Inténtalo con el botón.'),
      },
      leer_boleta: { descripcion: 'Leer la boleta en voz alta. Sin args.', hacer: leer },
    }),
    ayuda: () => 'Esta es la boleta de la recepción. Puedes pedirme: léela, o descargar.',
    sugerencias: () => ['Lee la boleta', 'Descargar'],
    alActivar: () => decir(leer()),
    reglas: (x) => {
      if (x.split(' ').length > 3) return false;
      if (/\b(pdf|descarg|guardar)/.test(x)) {
        void (async () => decir(datos && (await exportarBoletaPdf(datos, codigo)) ? 'Descargué la boleta en PDF.' : 'No pudimos generar el PDF.'))();
        return true;
      }
      if (/\b(lee|leer|leela)/.test(x)) return decir(leer()), true;
      return false;
    },
  });

  return (
    <div className="columna">
      <h2>{t('bol.verificada')}</h2>
      {estado === 'cargando' && <p className="tenue">{t('bol.cargando')}</p>}
      {estado === 'no' && <p className="error">{t('bol.noExiste')}</p>}
      {estado === 'error' && <p className="error">{t('bol.error')}</p>}
      {datos && (
        <>
          <p className="tenue">{t('bol.original')}</p>
          <Boleta d={datos} />
          <Barras porcentajes={datos.porcentajes} />
          {fotos.map((f) => (
            <FotoMarcada key={f.url} url={f.url} granos={f.granos} />
          ))}
          {fotos.length > 0 && <Leyenda />}
          <div className="tarjeta qrfila">
            <CodigoQR texto={enlaceBoleta(codigo)} />
            <div>
              <b>{t('bol.codigo')}</b>
              <p className="tenue">{t('bol.codigoDetalle')}</p>
            </div>
          </div>
          <BotonPdf d={datos} codigo={codigo} />
        </>
      )}
    </div>
  );
}
