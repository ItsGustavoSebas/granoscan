// El select de la app: un botón que abre una lista. Reemplaza al <select> del navegador,
// que en cada teléfono se ve distinto y no deja mostrar más que un texto.
//
// Es un "listbox" accesible: se abre con clic, Enter, Espacio o las flechas; adentro se
// mueve con las flechas, Inicio y Fin, se elige con Enter o Espacio y se cierra con Escape
// o tocando afuera. La lista abre hacia abajo, o hacia arriba si abajo no entra.
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface Opcion<T extends string> {
  valor: T;
  etiqueta: string;
  /** Una segunda línea, más tenue. */
  detalle?: string;
  /** Lo que va antes de la etiqueta: un ícono o una sigla. */
  adorno?: ReactNode;
}

export function Selector<T extends string>({
  valor,
  opciones,
  alCambiar,
  etiqueta,
  id,
  className,
  boton,
  alinear = 'izquierda',
}: {
  valor: T;
  opciones: Opcion<T>[];
  alCambiar: (v: T) => void;
  /** El nombre para el lector de pantalla: «Periodo», «Idioma». */
  etiqueta: string;
  id?: string;
  className?: string;
  /** Lo que muestra el botón cerrado. Por defecto, el adorno y la etiqueta de lo elegido. */
  boton?: (elegida: Opcion<T>) => ReactNode;
  /** De qué lado se alinea la lista con el botón. */
  alinear?: 'izquierda' | 'derecha';
}) {
  const [abierto, setAbierto] = useState(false);
  const [marcada, setMarcada] = useState(0);
  const [haciaArriba, setHaciaArriba] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);
  const lista = useRef<HTMLUListElement>(null);
  const disparador = useRef<HTMLButtonElement>(null);
  const base = useId().replace(/:/g, '');
  const indice = Math.max(0, opciones.findIndex((o) => o.valor === valor));
  const elegida = opciones[indice];

  function abrir(en = indice) {
    // Si abajo no entra la lista, abre hacia arriba.
    const r = disparador.current?.getBoundingClientRect();
    if (r) setHaciaArriba(innerHeight - r.bottom < Math.min(320, opciones.length * 52 + 16) && r.top > innerHeight - r.bottom);
    setMarcada(en);
    setAbierto(true);
  }

  function cerrar(devolverFoco = true) {
    setAbierto(false);
    if (devolverFoco) disparador.current?.focus();
  }

  function elegir(i: number) {
    const o = opciones[i];
    if (o && o.valor !== valor) alCambiar(o.valor);
    cerrar();
  }

  // Tocar afuera cierra, sin robar el foco.
  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: PointerEvent) => {
      if (!raiz.current?.contains(e.target as Node)) cerrar(false);
    };
    document.addEventListener('pointerdown', fuera);
    return () => document.removeEventListener('pointerdown', fuera);
  }, [abierto]);

  // Al abrir, el foco va a la lista y la opción marcada queda a la vista.
  useEffect(() => {
    if (!abierto) return;
    lista.current?.focus();
  }, [abierto]);
  useEffect(() => {
    if (abierto) lista.current?.querySelector(`#${base}-${marcada}`)?.scrollIntoView({ block: 'nearest' });
  }, [abierto, marcada, base]);

  function teclaEnBoton(e: KeyboardEvent) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      abrir();
    }
  }

  function teclaEnLista(e: KeyboardEvent) {
    const ultimo = opciones.length - 1;
    const mover = (i: number) => {
      e.preventDefault();
      setMarcada(Math.min(ultimo, Math.max(0, i)));
    };
    if (e.key === 'ArrowDown') mover(marcada + 1);
    else if (e.key === 'ArrowUp') mover(marcada - 1);
    else if (e.key === 'Home') mover(0);
    else if (e.key === 'End') mover(ultimo);
    else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      elegir(marcada);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      cerrar();
    } else if (e.key === 'Tab') cerrar(false);
  }

  return (
    <div ref={raiz} className={cn('selector', abierto && 'abierto', className)}>
      <button
        ref={disparador}
        id={id}
        type="button"
        className="selector-boton"
        aria-haspopup="listbox"
        aria-expanded={abierto}
        aria-label={`${etiqueta}: ${elegida?.etiqueta ?? ''}`}
        onClick={() => (abierto ? cerrar() : abrir())}
        onKeyDown={teclaEnBoton}
      >
        {elegida && (boton ? boton(elegida) : <>
          {elegida.adorno}
          <span className="selector-texto">{elegida.etiqueta}</span>
        </>)}
        <ChevronDown className="selector-flecha" size={18} strokeWidth={2} aria-hidden="true" />
      </button>
      {abierto && (
        <ul
          ref={lista}
          role="listbox"
          tabIndex={-1}
          aria-label={etiqueta}
          aria-activedescendant={`${base}-${marcada}`}
          className={cn('selector-lista', haciaArriba && 'arriba', alinear === 'derecha' && 'derecha')}
          onKeyDown={teclaEnLista}
        >
          {opciones.map((o, i) => (
            <li
              key={o.valor}
              id={`${base}-${i}`}
              role="option"
              aria-selected={o.valor === valor}
              className={cn('selector-opcion', i === marcada && 'marcada')}
              onPointerEnter={() => setMarcada(i)}
              onClick={() => elegir(i)}
            >
              {o.adorno}
              <span className="selector-texto">
                {o.etiqueta}
                {o.detalle && <small>{o.detalle}</small>}
              </span>
              {o.valor === valor && <Check className="selector-check" size={18} strokeWidth={2.2} aria-hidden="true" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
