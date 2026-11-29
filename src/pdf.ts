// Va en el paquete principal y no en uno aparte: un paquete aparte desaparece del servidor
// con cada publicación y la app que quedó abierta ya no puede descargar el PDF.
import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import { CLASES, NOMBRE } from './tipos';
import { num } from './descuento';
import type { DatosBoleta } from './componentes';

// Genera la boleta en PDF: datos, resultado por clase, QR de verificación y la foto con los defectos marcados.
export async function exportarPdf(d: DatosBoleta, enlace: string | null, lienzo: HTMLCanvasElement | null) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const numero = d.numero != null ? String(d.numero).padStart(6, '0') : 'sin-guardar';
  let y = 20;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('GranoScan', 15, y);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text('Boleta de calidad de soya', 15, (y += 7));

  if (enlace) {
    const qr = await QRCode.toDataURL(enlace, { margin: 1, width: 400 });
    doc.addImage(qr, 'PNG', 155, 12, 40, 40);
    doc.setFontSize(8);
    doc.text('Escanea para verificar', 175, 55, { align: 'center' });
  }

  const fuera = 100 - (d.porcentajes.sano ?? 0);
  const filas: [string, string][] = [
    ['Boleta', d.numero != null ? `N.º ${numero}` : 'Sin guardar'],
    ...(d.acopio ? ([['Acopio', d.acopio]] as [string, string][]) : []),
    ['Fecha', new Date(d.capturada_en).toLocaleString('es-BO', { dateStyle: 'short', timeStyle: 'short' })],
    ['Placa', d.placa || '—'],
    ...(d.productor !== undefined ? ([['Productor', d.productor || '—']] as [string, string][]) : []),
    ['Peso bruto', d.peso_bruto_t != null ? `${num(d.peso_bruto_t, 2)} t` : '—'],
    ['Humedad', d.humedad != null ? `${num(d.humedad)} %` : '—'],
    ['Granos contados', String(d.granos_total ?? '—')],
    ['Fuera de calidad', `${num(fuera)} %`],
    ['Descuento', `${num(d.descuento_total ?? 0)} %`],
    ['Peso neto', d.peso_neto_t != null ? `${num(d.peso_neto_t, 2)} t` : '—'],
    ...(d.precio_t != null ? ([['Precio por tonelada', `US$ ${num(d.precio_t, 2)}`]] as [string, string][]) : []),
    ...(d.peso_neto_t != null && d.precio_t != null ? ([['Monto a pagar', `US$ ${num(Math.round(d.peso_neto_t * d.precio_t * 100) / 100, 2)}`]] as [string, string][]) : []),
  ];
  y += 12;
  doc.setFontSize(11);
  for (const aviso of [d.anulada != null ? `BOLETA ANULADA. ${d.anulada}` : '', d.rechazo ? `CARGA RECHAZADA. ${d.rechazo}` : '']) {
    if (!aviso) continue;
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(180, 35, 24);
    const lineas = doc.splitTextToSize(aviso, 135);
    doc.text(lineas, 15, y);
    y += lineas.length * 5.5 + 2;
  }
  for (const [a, b] of filas) {
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(90, 90, 90);
    doc.text(a, 15, y);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(20, 20, 20);
    doc.text(b.replace('—', '-'), 60, y);
    y += 6.5;
  }

  y += 4;
  doc.setFont('helvetica', 'bold');
  doc.text('Resultado por clase', 15, y);
  y += 6.5;
  for (const c of CLASES) {
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(90, 90, 90);
    doc.text(NOMBRE[c], 15, y);
    doc.setTextColor(20, 20, 20);
    doc.text(`${num(d.porcentajes[c] ?? 0)} %`, 60, y);
    doc.setFillColor(225, 225, 225);
    doc.rect(80, y - 3, 100, 3, 'F');
    doc.setFillColor(29, 78, 216);
    doc.rect(80, y - 3, Math.max(0.5, d.porcentajes[c] ?? 0), 3, 'F');
    y += 6.5;
  }

  if (lienzo && lienzo.width > 0) {
    try {
      const foto = lienzo.toDataURL('image/jpeg', 0.85);
      const ancho = 180;
      const alto = (lienzo.height / lienzo.width) * ancho;
      y += 4;
      if (y + alto > 285) {
        doc.addPage();
        y = 15;
      }
      doc.addImage(foto, 'JPEG', 15, y, ancho, alto);
      y += alto + 5;
    } catch {
      // Si el navegador no deja leer la foto, el PDF sale sin ella.
    }
  }

  doc.setFontSize(8);
  doc.setTextColor(120, 120, 120);
  doc.text('Generado con GranoScan. El aro de color marca cada defecto detectado en la muestra.', 15, Math.min(y + 2, 290));
  doc.save(`boleta-${numero}.pdf`);
}
