import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const FONT = "Inter, 'Noto Sans', 'DejaVu Sans', Arial, sans-serif";

// Envuelve una escena: aparece y se desvanece al final.
export const Scene: React.FC<{dur: number; children: React.ReactNode; bg?: string}> = ({dur, children, bg}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 12, dur - 12, dur], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const cam = interpolate(f, [0, dur], [1, 1.05]);
  return (
    <AbsoluteFill style={{opacity: o, background: bg, fontFamily: FONT, color: '#f3f5f1', overflow: 'hidden'}}>
      {/* capa de fondo: se mueve más lento que el contenido (parallax) */}
      <AbsoluteFill style={{transform: `translate(${-f * 0.25}px, ${Math.sin(f / 40) * 8}px)`}}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} style={{position: 'absolute', left: 200 + i * 340, top: 120 + ((i * 370) % 760), width: 260 + (i % 3) * 120, height: 260 + (i % 3) * 120, borderRadius: '50%', background: 'rgba(255,255,255,.035)', filter: 'blur(40px)'}} />
        ))}
      </AbsoluteFill>
      <AbsoluteFill style={{transform: `scale(${cam})`}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

// Texto que sube con resorte a partir de `at`.
export const Rise: React.FC<{at?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({at = 0, children, style}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - at, fps, config: {damping: 11, stiffness: 110, mass: 0.8}});
  return (
    <div style={{...style, display: 'block', overflow: 'hidden', padding: '0.12em 0.2em 0.18em', marginLeft: '-0.2em', marginRight: '-0.2em', marginBottom: '-0.18em', gap: undefined}}>
      <div style={{transform: `translateY(${(1 - s) * 115}%)`, display: style?.display ?? 'block', gap: style?.gap, alignItems: style?.alignItems}}>{children}</div>
    </div>
  );
};


export const num = (n: number, dec = 0) =>
  n.toLocaleString('es-BO', {minimumFractionDigits: dec, maximumFractionDigits: dec});

export const Phone: React.FC<{children: React.ReactNode; w?: number; h?: number; style?: React.CSSProperties}> = ({children, w = 470, h = 940, style}) => {
  const f = useCurrentFrame();
  return (
  <div
    style={{
      transform: `translateY(${Math.sin(f / 22) * 7}px) rotate(${Math.sin(f / 31) * 0.5}deg)`,
      width: w, height: h, borderRadius: 54, background: '#05080a', padding: 14,
      boxShadow: '0 40px 120px rgba(0,0,0,.6), 0 0 0 2px #2a3338', position: 'relative', ...style,
    }}
  >
    <div style={{width: '100%', height: '100%', borderRadius: 42, overflow: 'hidden', background: '#10181a', position: 'relative'}}>{children}</div>
    <div style={{position: 'absolute', top: 24, left: '50%', marginLeft: -50, width: 100, height: 22, borderRadius: 12, background: '#05080a'}} />
  </div>
  );
};

// Barrido de luz tipo "sable láser" sobre el contenido.
export const Sweep: React.FC<{at: number; color: string; dur?: number}> = ({at, color, dur = 28}) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [at, at + dur], [-10, 110], clamp);
  if (f < at || f > at + dur) return null;
  return <div style={{position: 'absolute', top: 0, bottom: 0, left: `${x}%`, width: 10, background: '#fff', borderRadius: 5, boxShadow: `0 0 30px 10px ${color}, 0 0 120px 40px ${color}`}} />;
};

export const DemoTag: React.FC = () => (
  <div style={{position: 'absolute', bottom: 28, right: 40, fontSize: 20, opacity: 0.45, fontFamily: FONT, color: '#fff'}}>
    Video conceptual · datos de demostración
  </div>
);
