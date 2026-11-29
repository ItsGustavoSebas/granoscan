import { useEffect, useState } from 'react';
import { supabase } from './supabase';
import { Barras, Boleta, BotonPdf, CodigoQR, enlaceBoleta, FotoMarcada, Leyenda, type DatosBoleta } from './componentes';
import type { Clase, Grano } from './tipos';

// Página a la que lleva el QR. No necesita cuenta.
export default function BoletaPublica({ codigo }: { codigo: string }) {
  const [datos, setDatos] = useState<DatosBoleta | null>(null);
  const [fotos, setFotos] = useState<{ url: string; granos: Grano[] }[]>([]);
  const [estado, setEstado] = useState<'cargando' | 'lista' | 'no' | 'error'>('cargando');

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

  return (
    <div className="columna">
      <h2>Boleta verificada</h2>
      {estado === 'cargando' && <p className="tenue">Cargando la boleta…</p>}
      {estado === 'no' && <p className="error">No existe una boleta con este código.</p>}
      {estado === 'error' && <p className="error">No se pudo cargar la boleta. Revisa la conexión y vuelve a intentar.</p>}
      {datos && (
        <>
          <p className="tenue">Este es el registro original de la recepción, tal como quedó guardado.</p>
          <Boleta d={datos} />
          <Barras porcentajes={datos.porcentajes} />
          {fotos.map((f) => (
            <FotoMarcada key={f.url} url={f.url} granos={f.granos} />
          ))}
          {fotos.length > 0 && <Leyenda />}
          <div className="tarjeta qrfila">
            <CodigoQR texto={enlaceBoleta(codigo)} />
            <div>
              <b>Código de esta boleta</b>
              <p className="tenue">Quien lo escanee verá esta misma página.</p>
            </div>
          </div>
          <BotonPdf d={datos} codigo={codigo} />
        </>
      )}
    </div>
  );
}
