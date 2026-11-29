// Asistente de voz: habla (síntesis) y escucha (reconocimiento) con las funciones del navegador.
// No usa ningún servicio de pago ni modelo de IA: es un guion que acompaña cada paso.
// - Hablar funciona en casi todos los teléfonos.
// - Escuchar funciona en Chrome (Android y computadora) y necesita internet y permiso de micrófono.
import { useCallback, useEffect, useRef, useState } from 'react';

export const SOPORTA_ESCUCHA =
  typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

// Minúsculas y sin tildes, para comparar lo que se oyó con las órdenes.
export const normalizar = (t: string) =>
  t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[.,;:!?¿¡]/g, ' ').replace(/\s+/g, ' ').trim();

// "28 coma 4" → "28,4". Devuelve null si no hay un número.
export function numeroDicho(texto: string): string | null {
  // Primero el caso en que el teléfono ya escribió la cifra ("13.5" o "13,5").
  const directo = texto.match(/\d+[.,]\d+/);
  if (directo) return directo[0].replace('.', ',');
  const s = normalizar(texto).replace(/ (coma|punto|con) /g, ',').replace(/\s+/g, '');
  const m = s.match(/\d+(?:,\d+)?/);
  return m ? m[0] : null;
}

// "1234 a b c" → "1234-ABC".
export function placaDicha(texto: string): string {
  const s = texto.toUpperCase().normalize('NFD').replace(/[^A-Z0-9]/g, '');
  const m = s.match(/^(\d{3,4})([A-Z]{3})$/);
  return m ? `${m[1]}-${m[2]}` : s;
}

// Saca los datos de una frase dicha de corrido, sin IA:
// «quiero escanear los granos del productor Juan Pérez, con la placa 2847 KTR, el precio es 310 y la humedad es 13,5».
export function datosEnFrase(crudo: string): { productor?: string; placa?: string; peso?: string; precio?: string; humedad?: string } {
  const d: { productor?: string; placa?: string; peso?: string; precio?: string; humedad?: string } = {};
  // "28 coma 5" → "28,5", y todo en minúsculas sin tildes para buscar.
  const t = crudo
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/(\d)\s+(?:coma|punto|con)\s+(\d)/g, '$1,$2');
  const numeroTras = (palabras: string) => {
    const m = t.match(new RegExp(`\\b(?:${palabras})\\b\\D{0,30}?(\\d+(?:[.,]\\d+)?)`));
    return m ? m[1].replace('.', ',') : undefined;
  };
  d.precio = numeroTras('precio|pagan|pagamos|a razon de');
  d.humedad = numeroTras('humedad');
  d.peso = numeroTras('peso|pesa|pesan|pesando') ?? t.match(/(\d+(?:[.,]\d+)?)\s*(?:toneladas|tonelada|tn)\b/)?.[1]?.replace('.', ',');
  const placa = t.match(/\bplaca\b\D{0,12}?(\d{3,4})[\s-]*([a-z])[\s.-]*([a-z])[\s.-]*([a-z])\b/) ?? t.match(/\b(\d{3,4})[\s-]*([a-z])[\s.-]*([a-z])[\s.-]*([a-z])\b/);
  if (placa) d.placa = `${placa[1]}-${(placa[2] + placa[3] + placa[4]).toUpperCase()}`;
  const prod = crudo.match(
    /\b(?:productora?|proveedora?|de don|de doña|de dona|del señor|del senor|de la señora|de la senora)\s+(.+?)(?=\s*,|\s+con\s+(?:la\s+)?placa|\s+(?:la\s+)?placa\b|\s+(?:y\s+)?(?:el\s+)?precio\b|\s+(?:y\s+)?(?:la\s+)?humedad\b|\s+(?:y\s+)?(?:el\s+)?peso\b|\s+(?:que\s+)?pesa\b|\s*$)/i,
  );
  // «El productor es Juan Pérez», «el productor se llama…»: el verbo no es parte del nombre.
  if (prod) d.productor = prod[1].replace(/[.;!?]+$/, '').replace(/^(?:es|era|se llama|sería|seria)\s+/i, '').trim();
  for (const k of Object.keys(d) as (keyof typeof d)[]) if (!d[k]) delete d[k];
  return d;
}

// ¿Lo que se oyó es el propio asistente? Pasa cuando el micrófono capta el parlante.
// Se considera eco si casi todas las palabras oídas (85 % o más) están en lo que el asistente acaba de decir.
export function esEco(oido: string, dicho: string): boolean {
  const a = normalizar(oido).split(' ').filter((w) => w.length > 2);
  if (a.length < 2) return false; // una palabra sola («foto», «confirmar») nunca se descarta por eco
  const b = new Set(normalizar(dicho).split(' '));
  const comunes = a.filter((w) => b.has(w)).length;
  return comunes / a.length >= 0.85;
}

const MENSAJE_ERROR: Record<string, string> = {
  network: 'Sin internet no podemos escucharte. Escribe lo que necesitas o usa los botones.',
  'audio-capture': 'No encontramos el micrófono de este equipo.',
  'not-allowed': 'Falta el permiso del micrófono. Actívalo en los ajustes del navegador y vuelve a tocar «Hablar».',
  'service-not-allowed': 'Este navegador no deja usar el dictado. Escribe lo que necesitas.',
};

export function useVoz(activo: boolean, alOir: (texto: string) => void) {
  const [escuchando, setEscuchando] = useState(false);
  const [dicho, setDicho] = useState(''); // lo último que dijo el asistente
  const [oido, setOido] = useState(''); // lo último que se le entendió a la persona
  const [problema, setProblema] = useState(''); // por qué no se puede escuchar, si pasa
  const [callado, setCallado] = useState(false); // la persona apagó el micrófono: no se vuelve a abrir solo
  const rec = useRef<any>(null);
  const hablando = useRef(false);
  const activoRef = useRef(activo);
  const oir = useRef(alOir);
  const bloqueado = useRef(false);
  const reloj = useRef<ReturnType<typeof setInterval> | null>(null);
  const ultimoDicho = useRef('');
  const terminoDeHablar = useRef(0);
  activoRef.current = activo;
  oir.current = alOir;

  // Crea el reconocedor la primera vez que hace falta.
  const preparar = useCallback(() => {
    if (rec.current || !SOPORTA_ESCUCHA) return rec.current;
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const r = new SR();
    r.lang = 'es-BO';
    r.continuous = false;
    r.interimResults = true;
    r.onstart = () => {
      setEscuchando(true);
      setProblema('');
    };
    r.onend = () => {
      setEscuchando(false);
      // Vuelve a escuchar solo, mientras el asistente siga encendido.
      setTimeout(() => {
        if (activoRef.current && !hablando.current && !bloqueado.current && rec.current === r) {
          try {
            r.start();
          } catch {
            // Ya estaba escuchando.
          }
        }
      }, 450);
    };
    r.onresult = (e: any) => {
      const ultimo = e.results[e.results.length - 1];
      const texto = String(ultimo?.[0]?.transcript ?? '').trim();
      if (!texto) return;
      // Mientras el asistente habla, lo que entra por el micrófono es su propia voz.
      if (hablando.current) return;
      // Y justo después puede llegar la cola de lo que dijo: si se parece, se descarta.
      if (Date.now() - terminoDeHablar.current < 6000 && esEco(texto, ultimoDicho.current)) return;
      setOido(texto);
      // Mientras la persona habla llegan resultados parciales; solo se actúa con el final.
      if (ultimo.isFinal !== false) {
        // Una frase por toque: entendida, el micrófono se apaga y no se vuelve a abrir solo.
        // Para la siguiente, se toca otra vez.
        bloqueado.current = true;
        setCallado(true);
        try {
          r.abort();
        } catch {
          // Ya había terminado.
        }
        oir.current(texto);
      }
    };
    r.onerror = (e: any) => {
      if (e.error === 'no-speech' || e.error === 'aborted') return;
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed' || e.error === 'audio-capture') bloqueado.current = true;
      setProblema(MENSAJE_ERROR[e.error] ?? 'No pudimos escucharte. Inténtalo de nuevo.');
    };
    rec.current = r;
    return r;
  }, []);

  // Empieza a escuchar ahora. Se llama desde un toque (botón «Hablar»), que es lo que
  // los teléfonos exigen para dar el permiso del micrófono.
  const escuchar = useCallback(() => {
    if (!SOPORTA_ESCUCHA) return;
    bloqueado.current = false;
    setCallado(false);
    // Tocar el micrófono interrumpe al asistente: la persona quiere hablar ya.
    hablando.current = false;
    terminoDeHablar.current = 0;
    if (reloj.current) clearInterval(reloj.current);
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    const r = preparar();
    try {
      r.start();
    } catch {
      // Ya estaba escuchando.
    }
  }, [preparar]);

  // Apaga el micrófono hasta que la persona lo vuelva a tocar. El asistente sigue abierto y
  // se le puede escribir; tampoco se reabre solo después de hablar.
  const callar = useCallback(() => {
    bloqueado.current = true;
    setCallado(true);
    try {
      rec.current?.abort();
    } catch {
      // No estaba escuchando.
    }
    setEscuchando(false);
  }, []);

  const arrancar = useCallback(() => {
    if (!activoRef.current || hablando.current || bloqueado.current || !SOPORTA_ESCUCHA) return;
    const r = preparar();
    try {
      r.start();
    } catch {
      // Ya estaba escuchando.
    }
  }, [preparar]);

  useEffect(() => {
    if (!activo) return;
    // Se abre con el micrófono apagado: escucha recién cuando la persona lo toca.
    bloqueado.current = true;
    setCallado(true);
    setProblema('');
    return () => {
      const r = rec.current;
      rec.current = null;
      if (r) {
        r.onend = null;
        try {
          r.abort();
        } catch {
          // Nada que detener.
        }
      }
      if (reloj.current) clearInterval(reloj.current);
      if ('speechSynthesis' in window) speechSynthesis.cancel();
      hablando.current = false;
      setEscuchando(false);
    };
  }, [activo]);

  // Dice un texto en voz alta. Mientras habla no escucha, para no oírse a sí mismo.
  const decir = useCallback(
    (texto: string) => {
      setDicho(texto);
      if (!activoRef.current) return;
      if (!('speechSynthesis' in window)) return arrancar();
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(texto);
      const voces = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('es'));
      const voz = voces.find((v) => /es[-_](us|mx|419|bo|ar|co|pe|cl)/i.test(v.lang)) ?? voces[0];
      if (voz) u.voice = voz;
      u.lang = voz?.lang ?? 'es-ES';
      u.rate = 0.95;
      hablando.current = true;
      try {
        rec.current?.abort();
      } catch {
        // No estaba escuchando.
      }
      ultimoDicho.current = texto;
      let terminado = false;
      const fin = () => {
        if (terminado) return;
        terminado = true;
        if (reloj.current) clearInterval(reloj.current);
        terminoDeHablar.current = Date.now();
        // Un respiro antes de abrir el micrófono: el parlante todavía suena un instante.
        setTimeout(() => {
          hablando.current = false;
          arrancar();
        }, 700);
      };
      u.onend = fin;
      u.onerror = fin;
      // Algunos teléfonos nunca avisan que terminaron de hablar. En vez de adivinar por el largo
      // del texto, se le pregunta al navegador si sigue hablando; recién cuando calla, se escucha.
      if (reloj.current) clearInterval(reloj.current);
      const inicio = Date.now();
      let callado = 0;
      reloj.current = setInterval(() => {
        const pasado = Date.now() - inicio;
        if (pasado < 800) return; // todavía está arrancando
        callado = speechSynthesis.speaking || speechSynthesis.pending ? 0 : callado + 1;
        if (callado >= 2 || pasado > 60000) fin();
      }, 300);
      speechSynthesis.speak(u);
    },
    [arrancar],
  );

  return { decir, escuchar, callar, escuchando, callado, dicho, oido, problema };
}
