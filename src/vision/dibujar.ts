import { COLOR, type Grano } from '../tipos';

// Dibuja la foto y un aro de color sobre cada defecto. El grano sano no se marca.
// "avance" va de 0 a 1 y sirve para la animación de escaneo de izquierda a derecha.
export function dibujar(lienzo: HTMLCanvasElement, foto: CanvasImageSource, granos: Grano[], avance = 1, seleccion = -1) {
  const w = lienzo.width;
  const h = lienzo.height;
  const ctx = lienzo.getContext('2d')!;
  ctx.drawImage(foto, 0, 0, w, h);
  for (const g of granos) {
    if (g.clase === 'sano' || g.x > avance) continue;
    ctx.beginPath();
    ctx.arc(g.x * w, g.y * h, Math.max(6, g.r * w), 0, Math.PI * 2);
    ctx.lineWidth = Math.max(2, w / 300);
    ctx.strokeStyle = COLOR[g.clase];
    ctx.setLineDash(g.confianza < 0.7 ? [w / 120, w / 160] : []);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  // Grano elegido para corregir: aro blanco grueso, aunque sea sano.
  const sel = granos[seleccion];
  if (sel) {
    ctx.beginPath();
    ctx.arc(sel.x * w, sel.y * h, Math.max(8, sel.r * w * 1.25), 0, Math.PI * 2);
    ctx.lineWidth = Math.max(4, w / 160);
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
  }
  if (avance < 1) {
    const x = avance * w;
    const luz = ctx.createLinearGradient(x - w * 0.08, 0, x, 0);
    luz.addColorStop(0, 'rgba(255,255,255,0)');
    luz.addColorStop(1, 'rgba(255,255,255,0.55)');
    ctx.fillStyle = luz;
    ctx.fillRect(x - w * 0.08, 0, w * 0.08, h);
  }
}
