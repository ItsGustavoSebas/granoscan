// Datos que el asistente deja listos para la próxima recepción, por ejemplo cuando alguien
// dice desde el inicio: «quiero escanear una muestra del productor tal».
export interface DatosPrellenados {
  productor?: string;
  placa?: string;
  peso?: string;
  precio?: string;
  humedad?: string;
}

let pendiente: DatosPrellenados | null = null;
export const EVENTO_PRELLENAR = 'granoscan:prellenar';

export function dejarPrellenado(d: DatosPrellenados) {
  pendiente = d;
  window.dispatchEvent(new Event(EVENTO_PRELLENAR));
}

export function tomarPrellenado(): DatosPrellenados | null {
  const d = pendiente;
  pendiente = null;
  return d;
}
