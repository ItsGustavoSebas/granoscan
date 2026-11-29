// Asistente de voz de toda la app.
//
// Cada pantalla le cuenta al asistente qué se puede hacer en ella (usePantalla). Cuando la
// persona habla o escribe, se intenta en este orden:
//   1. reglas rápidas (palabras clave: funcionan sin internet y al instante);
//   2. la IA (función "asistente" de Supabase, con OpenAI), que entiende frases libres y elige acciones;
//   3. si no hay IA (sin sesión, sin señal o sin clave), la pantalla decide qué hacer con lo dicho.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Mic, SendHorizontal, Square, X } from 'lucide-react';
import { FrambuVivo } from '@/components/marca/frambu-vivo';
import type { FrambuVivo as MotorDeFrambu } from '@/components/marca/frambu-motor';
import { supabase } from './supabase';
import { dejarPrellenado, type DatosPrellenados } from './prellenado';
import { datosEnFrase, normalizar, numeroDicho, placaDicha, SOPORTA_ESCUCHA, useVoz } from './voz';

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
  // Frases de ejemplo que se muestran como botones: lo que más se pide en esta pantalla.
  sugerencias?: () => string[];
}

interface ValorAsistente {
  activo: boolean;
  decir: (texto: string) => void;
  registrar: (p: Pantalla) => () => void;
  /** Abre el asistente. Con `escuchar`, además abre el micrófono (un botón «dilo»). */
  encender: (escuchar?: boolean) => void;
}

const Contexto = createContext<ValorAsistente>({ activo: false, decir: () => {}, registrar: () => () => {}, encender: () => {} });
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
        sinIA: ref.current.sinIA ? (c) => ref.current.sinIA?.(c) : undefined,
        alActivar: ref.current.alActivar ? () => ref.current.alActivar?.() : undefined,
        sugerencias: () => ref.current.sugerencias?.() ?? [],
      }),
    [registrar],
  );
}

const DESTINOS: Record<string, { ruta: string; nombre: string }> = {
  inicio: { ruta: '#/app', nombre: 'el inicio' },
  recepcion: { ruta: '#/recepcion', nombre: 'la recepción' },
  historial: { ruta: '#/historial', nombre: 'el historial' },
  panel: { ruta: '#/panel', nombre: 'el panel' },
  descuentos: { ruta: '#/descuentos', nombre: 'la tabla de descuentos' },
};

const AYUDA_GENERAL =
  'Puedes pedirme, por ejemplo: quiero escanear una muestra del productor tal. También: abre el historial, abre el panel o vuelve al inicio.';

export function ProveedorAsistente({ children, visible }: { children: ReactNode; visible: boolean }) {
  const [activo, setActivo] = useState(false);
  const [pensando, setPensando] = useState(false);
  const [escrito, setEscrito] = useState('');
  const pantalla = useRef<Pantalla | null>(null);
  const procesar = useRef<(texto: string) => void>(() => {});
  const iaCaidaHasta = useRef(0);
  const frambu = useRef<MotorDeFrambu | null>(null);
  const [, repintar] = useState(0);
  const voz = useVoz(activo && visible, (texto) => procesar.current(texto));
  const decir = voz.decir;

  const registrar = useCallback((p: Pantalla) => {
    pantalla.current = p;
    repintar((n) => n + 1); // las sugerencias cambian con la pantalla
    return () => {
      if (pantalla.current === p) pantalla.current = null;
    };
  }, []);

  // Empieza una recepción con los datos que ya se dijeron, en el paso 1. Si ya está en una
  // recepción, los datos se anotan en esa: no se empieza otra ni se recarga.
  function escanearMuestra(x: Args) {
    const enRecepcion = location.hash.startsWith('#/recepcion');
    const anotar = enRecepcion ? pantalla.current?.acciones?.().poner_datos : undefined;
    if (anotar) {
      const r = anotar.hacer(x);
      return r instanceof Promise ? (false as const) : r; // poner_datos es inmediata
    }
    const d: DatosPrellenados = {};
    if (x.productor) d.productor = String(x.productor);
    if (x.placa) d.placa = placaDicha(String(x.placa));
    if (x.peso != null && numeroDicho(String(x.peso))) d.peso = numeroDicho(String(x.peso))!;
    if (x.precio != null && numeroDicho(String(x.precio))) d.precio = numeroDicho(String(x.precio))!;
    if (x.humedad != null && numeroDicho(String(x.humedad))) d.humedad = numeroDicho(String(x.humedad))!;
    dejarPrellenado(d);
    if (!location.hash.startsWith('#/recepcion')) location.hash = '#/recepcion';
    return false as const; // la pantalla de recepción dice qué sigue
  }

  // Pregunta a la IA qué hacer. Devuelve null si no está disponible.
  async function preguntarIA(crudo: string, p: Pantalla | null) {
    if (!supabase || Date.now() < iaCaidaHasta.current) return null;
    const { data: s } = await supabase.auth.getSession();
    if (!s.session) return null;
    const propias = p?.acciones?.() ?? {};
    const lista = [
      ...Object.entries(propias).map(([nombre, a]) => ({ nombre, descripcion: a.descripcion })),
      {
        nombre: 'escanear_muestra',
        descripcion:
          'Empezar a recibir un camión: abre una recepción nueva en el paso 1 (los datos del camión), con lo que la persona haya dicho. Si ya está en una recepción y solo dice datos, usa poner_datos. args (todos opcionales): {"productor": "nombre", "placa": "1234-ABC", "peso": "28,4" (toneladas), "precio": "310" (por tonelada), "humedad": "13,5"}',
      },
      { nombre: 'ir_a', descripcion: 'Abrir otra pantalla. args: {"destino": "inicio" | "recepcion" | "historial" | "panel" | "descuentos"}' },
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

    if (palabras <= 3 && dice('apagar', 'silencio', 'callate')) return setActivo(false);
    if (palabras <= 3 && dice('repet', 'otra vez', 'de nuevo')) return decir(voz.dicho || AYUDA_GENERAL);
    if (x === 'ayuda' || dice('que hago', 'no entiendo', 'que puedo')) return decir(p?.ayuda?.() || AYUDA_GENERAL);
    if (p?.reglas?.(x, crudo)) return;
    if (palabras <= 4) {
      if (dice('historial')) return decir(irA('historial'));
      if (dice('panel')) return decir(irA('panel'));
      if (dice('descuento')) return decir(irA('descuentos'));
      if (dice('inicio', 'principal')) return decir(irA('inicio'));
    }

    // «Quiero registrar una nueva recepción»: sin esperar a la IA. Desde otra pantalla abre una en el
    // paso 1; en la recepción, empieza otra.
    if (dice('recepcion') && dice('nueva', 'registr', 'otra', 'empez', 'crear', 'hacer')) {
      const nuevaAqui = location.hash.startsWith('#/recepcion') ? p?.acciones?.().nueva_recepcion : undefined;
      if (nuevaAqui) return void (await nuevaAqui.hacer({}));
      return void escanearMuestra(datosEnFrase(crudo));
    }

    // «Quiero escanear los granos del productor…, con la placa…, el precio es… y la humedad es…»:
    // se entiende aquí mismo, sin internet, y se va directo a la cámara.
    if (dice('escane', 'muestra', 'granos', 'recib', 'analiz')) {
      const d = datosEnFrase(crudo);
      if (Object.keys(d).length || palabras <= 6) return void escanearMuestra(d);
    }

    const r = await preguntarIA(crudo, p);
    if (!r) {
      // Sin IA: «escanear / recibir / muestra» abre una recepción, con el productor si se dijo.
      if (dice('escane', 'analiz', 'recib', 'muestra', 'nueva recepcion', 'camion') && p?.nombre !== 'recepción') {
        return void escanearMuestra(datosEnFrase(crudo));
      }
      if (p?.sinIA) return p.sinIA(crudo);
      return decir('No te entendí. Di «ayuda» para saber qué puedes pedir.');
    }
    const propias = p?.acciones?.() ?? {};
    let hablado: string | false | undefined;
    for (const a of r.acciones ?? []) {
      let salida: void | string | false;
      if (a.nombre === 'ir_a') salida = irA(String(a.args?.destino ?? ''));
      else if (a.nombre === 'escanear_muestra') salida = escanearMuestra(a.args ?? {});
      else if (a.nombre === 'apagar_asistente') return setActivo(false);
      else salida = await propias[a.nombre]?.hacer(a.args ?? {});
      if (salida === false) hablado = false;
      else if (typeof salida === 'string' && hablado !== false) hablado = hablado ? `${hablado} ${salida}` : salida;
    }
    if (hablado === false) return; // la pantalla ya dijo o dirá lo que toca
    // La respuesta de la IA va primero (puede contestar una pregunta) y después lo que informe la acción.
    decir([r.decir, hablado].filter(Boolean).join(' ') || 'Listo.');
  };

  // Encender desde un toque: así el teléfono deja usar el micrófono.
  const escucharAlAbrir = useRef(false);
  const encender = useCallback((escuchar = false) => {
    escucharAlAbrir.current = escuchar;
    setActivo(true);
  }, []);
  // Después de que la voz se prepara (su efecto corre antes que este), si se pidió, escucha.
  useEffect(() => {
    if (activo && escucharAlAbrir.current) {
      escucharAlAbrir.current = false;
      voz.escuchar();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activo]);

  // Al encender, la pantalla actual saluda o dice qué toca.
  useEffect(() => {
    if (!activo) return;
    const p = pantalla.current;
    if (p?.alActivar) p.alActivar();
    else decir('Hola. Soy el asistente de GranoScan. ' + AYUDA_GENERAL);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activo]);

  // Frambu acompaña: atento mientras escucha, pensando mientras la IA resuelve.
  useEffect(() => {
    const m = frambu.current;
    if (!m) return;
    if (pensando) m.pedir('pensando', { sinFin: true });
    else if (voz.escuchando) m.pedir('atento', { sinFin: true });
    else m.pedir('quieto');
  }, [pensando, voz.escuchando]);

  const sugerencias = activo ? (pantalla.current?.sugerencias?.() ?? []).slice(0, 4) : [];

  function enviarEscrito(e: React.FormEvent) {
    e.preventDefault();
    const texto = escrito.trim();
    if (!texto) return;
    setEscrito('');
    procesar.current(texto);
  }

  const valor = useMemo(
    () => ({ activo: activo && visible, decir, registrar, encender }),
    [activo, visible, decir, registrar, encender],
  );

  const estado = pensando
    ? 'Pensando…'
    : voz.problema
      ? voz.problema
      : !SOPORTA_ESCUCHA
        ? 'Este navegador no permite dictado. Escribe lo que necesitas o usa los botones.'
        : voz.callado
          ? 'Toca el micrófono para hablar, o escribe abajo.'
          : voz.escuchando
            ? 'Te escucho… Toca el micrófono para apagarlo.'
            : voz.oido
              ? 'Entendí:'
              : 'Toca el micrófono y dime qué necesitas.';

  return (
    <Contexto.Provider value={valor}>
      {children}
      {visible && !activo && (
        <button className="asistente-boton" onClick={() => encender()} aria-label="Guíame con la voz: dime qué necesitas">
          <span className="asistente-mic">
            <Mic size={22} strokeWidth={2} aria-hidden="true" />
          </span>
          <span>
            <b>Guíame con la voz</b>
            <small>Dime qué necesitas y te acompaño.</small>
          </span>
        </button>
      )}
      {visible && activo && (
        <section className="asistente" aria-label="Asistente de voz">
          <button className="asistente-cerrar" onClick={() => setActivo(false)} aria-label="Cerrar el asistente y apagar el micrófono">
            <X size={18} strokeWidth={2} aria-hidden="true" />
          </button>
          <div className="asistente-dialogo">
            <div className="asistente-frambu">
              <FrambuVivo
                lado={64}
                gestos={false}
                sombra={false}
                clave="asistente"
                alListo={(m) => {
                  frambu.current = m;
                }}
              />
            </div>
            <div className="asistente-globo" aria-live="polite">
              <p>{voz.dicho || 'Te acompaño paso a paso.'}</p>
            </div>
          </div>
          <p className={voz.problema ? 'asistente-estado problema' : 'asistente-estado'}>
            {voz.escuchando && !pensando && (
              <span className="ondas" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
              </span>
            )}
            <span>
              {estado}
              {voz.oido && !pensando ? ` «${voz.oido}»` : ''}
            </span>
          </p>
          {sugerencias.length > 0 && (
            <div className="asistente-sugerencias">
              {sugerencias.map((frase) => (
                <button key={frase} type="button" onClick={() => procesar.current(frase)}>
                  {frase}
                </button>
              ))}
            </div>
          )}
          <form className="asistente-fila" onSubmit={enviarEscrito}>
            <input
              id="asistente-escrito"
              value={escrito}
              onChange={(e) => setEscrito(e.target.value)}
              placeholder="O escríbelo aquí"
              aria-label="Escribe lo que necesitas"
              autoComplete="off"
            />
            {escrito.trim() ? (
              <button className="asistente-mic" aria-label="Enviar">
                <SendHorizontal size={24} strokeWidth={2} aria-hidden="true" />
              </button>
            ) : (
              // El micrófono es un interruptor: abierto, se apaga al tocarlo; apagado, escucha.
              <button
                type="button"
                // Muestra lo que pasa de verdad: escuchando, el cuadrado para detener; si no, el micrófono.
                className={voz.escuchando ? 'asistente-mic oyendo' : 'asistente-mic'}
                onClick={voz.escuchando ? voz.callar : voz.escuchar}
                disabled={!SOPORTA_ESCUCHA}
                aria-label={voz.escuchando ? 'Dejar de escuchar' : 'Hablar'}
                aria-pressed={voz.escuchando}
              >
                {voz.escuchando ? <Square size={20} strokeWidth={2} fill="currentColor" aria-hidden="true" /> : <Mic size={26} strokeWidth={2} aria-hidden="true" />}
              </button>
            )}
          </form>
        </section>
      )}
    </Contexto.Provider>
  );
}
