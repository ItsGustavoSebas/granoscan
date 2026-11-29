import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

export interface ControlCamara {
  capturar: () => void;
}

// Cámara en vivo dentro de la app, con un marco guía. Permite tomar la foto con un botón
// o por voz, sin abrir la cámara del teléfono. Si no hay permiso o no hay cámara, avisa con alFallar.
export const Camara = forwardRef<ControlCamara, { alCapturar: (foto: Blob) => void; alFallar: () => void }>(
  function Camara({ alCapturar, alFallar }, ref) {
    const video = useRef<HTMLVideoElement>(null);
    const fallar = useRef(alFallar);
    fallar.current = alFallar;

    useEffect(() => {
      let flujo: MediaStream | null = null;
      let vivo = true;
      if (!navigator.mediaDevices?.getUserMedia) {
        fallar.current();
        return;
      }
      navigator.mediaDevices
        .getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false })
        .then((s) => {
          if (!vivo) return s.getTracks().forEach((p) => p.stop());
          flujo = s;
          if (video.current) {
            video.current.srcObject = s;
            video.current.play().catch(() => {});
          }
        })
        .catch(() => fallar.current());
      return () => {
        vivo = false;
        flujo?.getTracks().forEach((p) => p.stop());
      };
    }, []);

    useImperativeHandle(ref, () => ({
      capturar() {
        const v = video.current;
        if (!v || !v.videoWidth) return;
        const lienzo = document.createElement('canvas');
        lienzo.width = v.videoWidth;
        lienzo.height = v.videoHeight;
        lienzo.getContext('2d')!.drawImage(v, 0, 0);
        lienzo.toBlob((b) => b && alCapturar(b), 'image/jpeg', 0.92);
      },
    }));

    return (
      <div className="camara">
        <video ref={video} playsInline muted autoPlay />
        <div className="marco" aria-hidden="true" />
      </div>
    );
  },
);
