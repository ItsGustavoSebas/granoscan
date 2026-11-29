// Asistente de voz de toda la app.
//
// Cada pantalla le cuenta al asistente qué se puede hacer en ella (usePantalla). Cuando la
// persona habla, se intenta en este orden:
//   1. reglas rápidas de la pantalla (palabras clave: funcionan sin internet y al instante);
//   2. la IA (función "asistente" de Supabase, con OpenAI), que entiende frases libres y elige acciones;
//   3. si no hay IA (sin sesión, sin señal o sin clave), la pantalla decide qué hacer con lo dicho.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { supabase } from './supabase';
import { normalizar, SOPORTA_ESCUCHA, useVoz } from './voz';

type Args = Record<string, any>;

export interface AccionAsistente {
  descripcion: string;
  // Devuelve un texto para decirlo en voz alta, false si la pantalla hablará por su cuenta, o nada.
  hacer: (args: Args) => void | string | false | Promise<void | string | false>;
}

export interface Pantalla {
  nombre: string;
  estado?: () => Record<string, unknown>;
  acciones?: () => Record<string, AccionAsistente>;
  // Palabras clave, sin IA. Devuelve true si ya atendió lo dicho.
  reglas?: (normalizado: string, crudo: string) => boolean;
  ayuda?: () => string;
  // Qué hacer con lo dicho cuando la IA no está disponible y las reglas no lo entendieron.
  sinIA?: (crudo: string) => void;
  // Se llama al encender el asistente estando en esta pantalla.
  alActivar?: () => void;
}

interface ValorAsistente {
  activo: boolean;
  decir: (texto: string) => void;
  registrar: (p: Pantalla) => () => void;
}

const Contexto = createContext<ValorAsistente>({ activo: false, decir: () => {}, registrar: () => () => {} });
export const useAsistente = () => useContext(Contexto);

// Registra la pantalla actual. Las funciones siempre ven el estado más reciente del componente.
export function usePantalla(p: Pantalla) {
  const { registrar } = useAsistente();
  const ref = useRef(p);
  ref.current = p;
  useEffect(
    () =>
      registrar({
        get nombre() {
          return ref.current.nombre;
        },
        estado: () => ref.current.estado?.() ?? {},
        acciones: () => ref.current.acciones?.() ?? {},
        reglas: (a, b) => ref.current.reglas?.(a, b) ?? false,
        ayuda: () => ref.current.ayuda?.() ?? '',
        sinIA: (c) => ref.current.sinIA?.(c),
        alActivar: () => ref.current.alActivar?.(),
      }),
    [registrar],
  );
}

const DESTINOS: Record<string, { ruta: string; nombre: string }> = {
  recepcion: { ruta: '#/app', nombre: 'la recepción' },
  historial: { ruta: '#/historial', nombre: 'el historial' },
  panel: { ruta: '#/panel', nombre: 'el panel' },
  descuentos: { ruta: '#/descuentos', nombre: 'la tabla de descuentos' },
};

const AYUDA_GENERAL =
  'Puede pedirme: nueva recepción, abrir la cámara, abrir el historial o abrir el panel. Si no sabe qué hacer, diga: ayuda.';

export function ProveedorAsistente({ children, visible }: { children: ReactNode; visible: boolean }) {
  const [activo, setActivo] = useState(false);
  const [pensando, setPensando] = useState(false);
  const pantalla = useRef<Pantalla | null>(null);
  const procesar = useRef<(texto: string) => void>(() => {});
  const iaCaidaHasta = useRef(0);
  const voz = useVoz(activo && visible, (texto) => procesar.current(texto));
  const decir = voz.decir;

  const registrar = useCallback((p: Pantalla) => {
    pantalla.current = p;
    return () => {
      if (pantalla.current === p) pantalla.current = null;
    };
  }, []);

  // Pregunta a la IA qué hacer. Devuelve null si no está disponible.
  async function preguntarIA(crudo: string, p: Pantalla | null) {
    if (!supabase || Date.now() < iaCaidaHasta.current) return null;
    const { data: s } = await supabase.auth.getSession();
    if (!s.session) return null;
    const propias = p?.acciones?.() ?? {};
    const lista = [
      ...Object.entries(propias).map(([nombre, a]) => ({ nombre, descripcion: a.descripcion })),
      { nombre: 'ir_a', descripcion: 'Abrir otra pantalla. args: {"destino": "recepcion" | "historial" | "panel" | "descuentos"}' },
      { nombre: 'apagar_asistente', descripcion: 'Apagar el asistente de voz. Sin args.' },
    ];
    setPensando(true);
    try {
      const { data, error } = await supabase.functions.invoke('asistente', {
        body: { tipo: 'orden', texto: crudo, pantalla: p?.nombre ?? '', estado: p?.estado?.() ?? {}, acciones: lista },
      });
      if (error || !data || data.error) {
        iaCaidaHasta.current = Date.now() + 60_000; // un minuto sin insistir si falla
        return null;
      }
      return data as { decir: string; acciones: { nombre: string; args: Args }[] };
    } catch {
      iaCaidaHasta.current = Date.now() + 60_000;
      return null;
    } finally {
      setPensando(false);
    }
  }

  function irA(destino: string) {
    const d = DESTINOS[destino];
    if (!d) return 'No conozco esa pantalla.';
    location.hash = d.ruta;
    return `Abro ${d.nombre}.`;
  }

  procesar.current = async (crudo: string) => {
    const x = normalizar(crudo);
    const p = pantalla.current;
    const palabras = x.split(' ').length;
    const dice = (...lista: string[]) => lista.some((w) => new RegExp(`\\b${w}`).test(x));

    if (dice('apagar', 'silencio', 'callate')) return setActivo(false);
    if (palabras <= 3 && dice('repet', 'otra vez', 'de nuevo')) return decir(voz.dicho || AYUDA_GENERAL);
    if (x === 'ayuda' || dice('que hago', 'no entiendo', 'que puedo')) return decir(p?.ayuda?.() || AYUDA_GENERAL);
    if (p?.reglas?.(x, crudo)) return;
    if (palabras <= 4) {
      if (dice('historial')) return decir(irA('historial'));
      if (dice('panel')) return decir(irA('panel'));
      if (dice('descuento')) return decir(irA('descuentos'));
    }

    const r = await preguntarIA(crudo, p);
    if (!r) {
      if (p?.sinIA) return p.sinIA(crudo);
      return decir('No le entendí. Diga ayuda para saber qué puede pedir.');
    }
    const propias = p?.acciones?.() ?? {};
    let hablado: string | false | undefined;
    for (const a of r.acciones ?? []) {
      let salida: void | string | false;
      if (a.nombre === 'ir_a') salida = irA(String(a.args?.destino ?? ''));
      else if (a.nombre === 'apagar_asistente') return setActivo(false);
      else salida = await propias[a.nombre]?.hacer(a.args ?? {});
      if (salida === false) hablado = false;
      else if (typeof salida === 'string' && hablado !== false) hablado = hablado ? `${hablado} ${salida}` : salida;
    }
    if (hablado === false) return; // la pantalla ya dijo o dirá lo que toca
    // La respuesta de la IA va primero (puede contestar una pregunta) y después lo que informe la acción.
    decir([r.decir, hablado].filter(Boolean).join(' ') || 'Listo.');
  };

  function alternar() {
    if (activo) return setActivo(false);
    setActivo(true);
  }

  // Al encender, la pantalla actual saluda o dice qué toca.
  useEffect(() => {
    if (!activo) return;
    const p = pantalla.current;
    if (p?.alActivar) p.alActivar();
    else decir('Hola. Soy el asistente de GranoScan. ' + AYUDA_GENERAL);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activo]);

  const valor = useMemo(() => ({ activo: activo && visible, decir, registrar }), [activo, visible, decir, registrar]);

  return (
    <Contexto.Provider value={valor}>
      {children}
      {visible && (
        <div className={activo ? 'asistente activo' : 'asistente'}>
          {activo && (
            <div className="asistente-texto" aria-live="polite">
              <p>{voz.dicho || 'Lo acompaño paso a paso.'}</p>
              <small>
                {pensando
                  ? `Pensando… Entendí: «${voz.oido}»`
                  : voz.sinPermiso
                    ? 'Sin permiso de micrófono: el asistente habla, pero no puede escucharlo. Actívelo en los ajustes del navegador.'
                    : !SOPORTA_ESCUCHA
                      ? 'Este navegador no permite dictado: el asistente habla, pero no escucha. Use los botones.'
                      : voz.escuchando
                        ? 'Escuchando…' + (voz.oido ? ` Entendí: «${voz.oido}»` : '')
                        : voz.oido
                          ? `Entendí: «${voz.oido}»`
                          : 'Diga «ayuda» si no sabe qué hacer.'}
              </small>
            </div>
          )}
          <button className={activo ? 'boton sec' : 'boton pri'} onClick={alternar}>
            {activo ? 'Apagar el asistente' : 'Guíame con la voz'}
          </button>
        </div>
      )}
    </Contexto.Provider>
  );
}
