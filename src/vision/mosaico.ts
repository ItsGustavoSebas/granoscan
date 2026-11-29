import type { Grano } from '../tipos';

// Arma un mosaico con un recorte por grano, cada uno en una celda numerada desde 1.
// Sirve para pedirle a la IA que revise solo los granos dudosos, en una sola imagen.
export async function mosaicoDeGranos(urlFoto: string, granos: Grano[], indices: number[]): Promise<string> {
  const img = new Image();
  await new Promise<void>((ok, mal) => {
    img.onload = () => ok();
    img.onerror = () => mal(new Error('No se pudo leer la foto'));
    img.src = urlFoto;
  });
  const celda = 112;
  const columnas = Math.min(6, indices.length);
  const filas = Math.ceil(indices.length / columnas);
  const lienzo = document.createElement('canvas');
  lienzo.width = columnas * celda;
  lienzo.height = filas * celda;
  const ctx = lienzo.getContext('2d')!;
  ctx.fillStyle = '#222';
  ctx.fillRect(0, 0, lienzo.width, lienzo.height);
  indices.forEach((indice, k) => {
    const g = granos[indice];
    const lado = Math.max(28, g.r * img.naturalWidth * 2.8);
    const cx = (k % columnas) * celda;
    const cy = Math.floor(k / columnas) * celda;
    ctx.drawImage(img, g.x * img.naturalWidth - lado / 2, g.y * img.naturalHeight - lado / 2, lado, lado, cx + 2, cy + 2, celda - 4, celda - 4);
    ctx.fillStyle = '#fff';
    ctx.fillRect(cx + 2, cy + 2, 30, 22);
    ctx.fillStyle = '#000';
    ctx.font = 'bold 17px sans-serif';
    ctx.textBaseline = 'top';
    ctx.fillText(String(k + 1), cx + 6, cy + 4);
  });
  return lienzo.toDataURL('image/jpeg', 0.88);
}
