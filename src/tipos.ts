export type Clase = 'sano' | 'quebrado' | 'danado' | 'verde' | 'impureza';

export const CLASES: Clase[] = ['sano', 'quebrado', 'danado', 'verde', 'impureza'];

export const NOMBRE: Record<Clase, string> = {
  sano: 'Sano',
  quebrado: 'Quebrado',
  danado: 'Dañado',
  verde: 'Verde',
  impureza: 'Impureza',
};

// Colores de las clases: iguales en la foto, las barras y el panel.
export const COLOR: Record<Clase, string> = {
  sano: '#dcb873',
  quebrado: '#ffb020',
  danado: '#ff4d4d',
  verde: '#b6e04a',
  impureza: '#b08cff',
};

// Un grano detectado. x, y y r van de 0 a 1 respecto del ancho y alto de la foto,
// para poder redibujar los aros en cualquier tamaño.
export interface Grano {
  x: number;
  y: number;
  r: number;
  clase: Clase;
  confianza: number;
  area: number; // en píxeles de la imagen analizada
  n: number; // cuántos granos representa (más de 1 si estaban pegados)
}

export interface Resultado {
  ancho: number;
  alto: number;
  granos: Grano[];
  conteo: Record<Clase, number>;
  porcentajes: Record<Clase, number>; // ponderados por área
  total: number;
  dudosos: number;
  versionModelo: string;
  // Problemas de la foto que bajan la exactitud: se le avisan a la persona para que la repita.
  avisos: Aviso[];
}

export type Aviso = 'oscura' | 'encuadre' | 'amontonados' | 'pocos' | 'muchos_defectos' | 'sin_clasificador';

export interface Regla {
  factor: 'quebrado' | 'danado' | 'verde' | 'impureza' | 'humedad';
  tolerancia: number;
  descuento_por_punto: number;
  rechazo_desde?: number | null;
}

export interface Perfil {
  id: string;
  acopio_id: string;
  nombre: string;
  rol: 'recibidor' | 'jefe';
}
