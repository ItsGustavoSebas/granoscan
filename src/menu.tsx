// El menú lateral del celular: se abre con el botón a la izquierda del logo y trae las
// secciones de la app con su ícono. En pantalla ancha no hace falta: la barra las muestra.
import { useEffect, useRef } from 'react';
import { History, Home, LayoutDashboard, LogOut, Percent, ScanLine, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useIdioma } from './i18n';
import type { Perfil } from './tipos';

export const SECCIONES = [
  { ruta: '/app', clave: 'nav.inicio', icono: Home },
  { ruta: '/recepcion', clave: 'nav.recepcion', icono: ScanLine },
  { ruta: '/historial', clave: 'nav.historial', icono: History },
  { ruta: '/panel', clave: 'nav.panel', icono: LayoutDashboard },
] as const;

export function MenuLateral({
  ruta,
  perfil,
  alCerrar,
  alSalir,
}: {
  ruta: string;
  perfil: Perfil;
  alCerrar: () => void;
  alSalir: () => void;
}) {
  const { t } = useIdioma();
  const caja = useRef<HTMLElement>(null);

  // Escape cierra; el foco entra al menú y la página de atrás no se desliza.
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && alCerrar();
    addEventListener('keydown', tecla);
    caja.current?.querySelector<HTMLElement>('a, button')?.focus();
    const antes = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      removeEventListener('keydown', tecla);
      document.body.style.overflow = antes;
    };
  }, [alCerrar]);

  const secciones = [
    ...SECCIONES,
    ...(perfil.rol === 'jefe' ? [{ ruta: '/descuentos', clave: 'nav.descuentos', icono: Percent } as const] : []),
  ];

  return (
    <div className="menu-capa">
      <div className="menu-velo" onClick={alCerrar} aria-hidden="true" />
      <nav ref={caja} id="menu-lateral" className="menu-lateral" aria-label={t('nav.menu')}>
        <div className="menu-cabeza">
          <div>
            <b>{perfil.nombre}</b>
            <small>{perfil.rol === 'jefe' ? 'Jefe de acopio' : 'Recibidor'}</small>
          </div>
          <button className="menu-cerrar" onClick={alCerrar} aria-label="Cerrar el menú">
            <X size={22} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
        <ul>
          {secciones.map(({ ruta: r, clave, icono: Icono }) => {
            const activa = ruta === r || (r === '/panel' && ruta === '/descuentos' && perfil.rol !== 'jefe');
            return (
              <li key={r}>
                <a href={`#${r}`} className={cn(activa && 'activo')} aria-current={activa ? 'page' : undefined} onClick={alCerrar}>
                  <Icono size={22} strokeWidth={2} aria-hidden="true" />
                  {t(clave)}
                </a>
              </li>
            );
          })}
        </ul>
        <button className="menu-salir" onClick={alSalir}>
          <LogOut size={22} strokeWidth={2} aria-hidden="true" />
          {t('nav.salir')}
        </button>
      </nav>
    </div>
  );
}
