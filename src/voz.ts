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

export function useVoz(activo: boolean, alOir: (texto: string) => void) {
  const [escuchando, setEscuchando] = useState(false);
  const [dicho, setDicho] = useState(''); // lo último que dijo el asistente
  const [oido, setOido] = useState(''); // lo último que se le entendió a la persona
  const [sinPermiso, setSinPermiso] = useState(false);
  const rec = useRef<any>(null);
  const hablando = useRef(false);
  const activoRef = useRef(activo);
  const oir = useRef(alOir);
  const bloqueado = useRef(false);
  activoRef.current = activo;
  oir.current = alOir;

  const arrancar = useCallback(() => {
    if (!activoRef.current || hablando.current || bloqueado.current || !rec.current) return;
    try {
      rec.current.start();
    } catch {
      // Ya estaba escuchando.
    }
  }, []);

  useEffect(() => {
    if (!activo) return;
    bloqueado.current = false;
    setSinPermiso(false);
    let r: any = null;
    if (SOPORTA_ESCUCHA) {
      const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      r = new SR();
      r.lang = 'es-BO';
      r.continuous = false;
      r.interimResults = false;
      r.onstart = () => setEscuchando(true);
      r.onend = () => {
        setEscuchando(false);
        setTimeout(arrancar, 400);
      };
      r.onresult = (e: any) => {
        const texto = String(e.results[e.results.length - 1][0].transcript ?? '').trim();
        if (texto) {
          setOido(texto);
          oir.current(texto);
        }
      };
      r.onerror = (e: any) => {
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
          bloqueado.current = true;
          setSinPermiso(true);
        }
      };
      rec.current = r;
    }
    return () => {
      rec.current = null;
      if (r) {
        r.onend = null;
        try {
          r.abort();
        } catch {
          // Nada que detener.
        }
      }
      if ('speechSynthesis' in window) speechSynthesis.cancel();
      hablando.current = false;
      setEscuchando(false);
    };
  }, [activo, arrancar]);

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
      const fin = () => {
        hablando.current = false;
        arrancar();
      };
      u.onend = fin;
      u.onerror = fin;
      speechSynthesis.speak(u);
    },
    [arrancar],
  );

  return { decir, escuchando, dicho, oido, sinPermiso };
}
