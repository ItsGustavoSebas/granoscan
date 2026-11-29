import React, {createContext, useContext, useEffect, useState} from 'react';
import {AbsoluteFill, Easing, Img, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SOYI_SVG} from './soyi-svg';

// Video de la demo: capturas reales de la app (videos/public/demo), animadas.
// Va sin sonido: lo relata quien expone.

const PAPEL = '#f3f6f2';
const HOJA = '#fcfdfb';
const TINTA = '#14231b';
const ACCION = '#0f6b3f';
const SUAVE = '#e0eee5';
const TRIGO = '#f1e3b8';
const TEJA = '#a8492a';
const TITULAR = "'Archivo', Arial, sans-serif";
const LEER = "'Geist', Arial, sans-serif";
const C = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const suave = Easing.bezier(0.22, 1, 0.36, 1);
const img = (n: string) => staticFile(`demo/${n}.png`);

// La versión vertical (celular) reacomoda cada escena: el texto arriba y el teléfono abajo.
const Vertical = createContext(false);

const Fuentes: React.FC = () => {
  const [h] = useState(() => delayRender('fuentes'));
  useEffect(() => {
    const a = new FontFace('Archivo', `url(${staticFile('demo/fuentes/archivo-600-800.woff2')})`, {weight: '600 800'});
    const g = new FontFace('Geist', `url(${staticFile('demo/fuentes/geist-100-900.woff2')})`, {weight: '100 900'});
    Promise.all([a.load(), g.load()])
      .then((fs) => fs.forEach((f) => document.fonts.add(f)))
      .finally(() => continueRender(h));
  }, [h]);
  return null;
};

// La mascota: salta al entrar, respira, parpadea y se inclina.
const Soyi: React.FC<{size: number; at?: number; feliz?: number; style?: React.CSSProperties}> = ({size, at = 0, feliz, style}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const entra = spring({frame: f - at, fps, config: {damping: 9, stiffness: 120, mass: 0.7}});
  const t = f - at;
  const respira = Math.sin(t / 9) * 0.025;
  const salto = feliz !== undefined && f >= feliz ? Math.abs(Math.sin(((f - feliz) / 9) * Math.PI)) * Math.exp(-(f - feliz) / 26) : 0;
  const ciclo = ((t % 78) + 78) % 78;
  const parpadeo = ciclo > 70 ? 1 - Math.abs(ciclo - 74) / 4 : 0;
  const alto = 26.4 * (1 - 0.88 * parpadeo);
  const y = 100.8 + (26.4 - alto) / 2;
  const svg = SOYI_SVG.replace(/y="100\.8" width="13" height="26\.4"/g, `y="${y.toFixed(2)}" width="13" height="${alto.toFixed(2)}"`);
  return (
    <div
      style={{
        width: size, height: size, transformOrigin: '50% 95%',
        transform: `translateY(${(1 - entra) * -size * 1.4 - salto * size * 0.28}px) scale(${(1 - respira) * (0.6 + 0.4 * entra)}, ${(1 + respira) * (0.6 + 0.4 * entra) * (1 + salto * 0.06)}) rotate(${Math.sin(t / 17) * 3}deg)`,
        opacity: interpolate(f - at, [0, 5], [0, 1], C), ...style,
      }}
      dangerouslySetInnerHTML={{__html: svg}}
    />
  );
};

const Sube: React.FC<{at: number; children: React.ReactNode; style?: React.CSSProperties}> = ({at, children, style}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + 18], [0, 1], {...C, easing: suave});
  return <div style={{opacity: p, transform: `translateY(${(1 - p) * 36}px)`, ...style}}>{children}</div>;
};

// Una escena: fondo de papel, entra y sale con un fundido corto.
const Escena: React.FC<{dur: number; children: React.ReactNode; fondo?: string}> = ({dur, children, fondo = PAPEL}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 8, dur - 8, dur], [0, 1, 1, 0], C);
  return <AbsoluteFill style={{background: fondo, opacity: o, fontFamily: LEER, color: TINTA, overflow: 'hidden'}}>{children}</AbsoluteFill>;
};

const Paso: React.FC<{n: number; titulo: string; texto: string; at?: number}> = ({n, titulo, texto, at = 6}) => {
  const v = useContext(Vertical);
  return (
  <div style={{position: 'absolute', left: v ? 80 : 150, top: 150, width: v ? 920 : 780}}>
    <Sube at={at}>
      <div style={{display: 'inline-flex', alignItems: 'center', gap: 16, background: ACCION, color: HOJA, borderRadius: 999, padding: '10px 26px 10px 12px', fontFamily: TITULAR, fontWeight: 800, fontSize: 30}}>
        <span style={{width: 44, height: 44, borderRadius: 22, background: TRIGO, color: TINTA, display: 'inline-flex', alignItems: 'center', justifyContent: 'center'}}>{n}</span>
        Paso {n} de 4
      </div>
    </Sube>
    <Sube at={at + 6} style={{fontFamily: TITULAR, fontWeight: 800, fontSize: 86, lineHeight: 1.02, letterSpacing: -2.5, marginTop: 34}}>{titulo}</Sube>
    <Sube at={at + 12} style={{fontSize: 38, lineHeight: 1.35, marginTop: 26, color: '#3d4f45', width: 700}}>{texto}</Sube>
  </div>
  );
};

// Dónde va la mascota junto al texto, según el formato.
const Lugar: React.FC<{children: React.ReactNode; h?: React.CSSProperties; v?: React.CSSProperties}> = ({children, h, v}) => {
  const vert = useContext(Vertical);
  return <div style={{position: 'absolute', ...(vert ? {left: 830, top: 560, ...v} : {left: 150, top: 720, ...h})}}>{children}</div>;
};

// El teléfono con una captura real adentro. `scroll` va en píxeles de la app (390 de ancho).
const K = 1.07;
const Celular: React.FC<{children: React.ReactNode; at?: number}> = ({children, at = 0}) => {
  const v = useContext(Vertical);
  const x = v ? 317 : 1270;
  const y0 = v ? 830 : 70;
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - at, fps, config: {damping: 14, stiffness: 90}});
  return (
    <>
      <div style={{position: 'absolute', left: x - 190, top: y0 - 10, width: 840, height: 840, borderRadius: 420, background: SUAVE, transform: `scale(${0.7 + 0.3 * s})`, opacity: s}} />
      <div style={{position: 'absolute', left: x, top: y0 + (1 - s) * 260, opacity: s, width: 390 * K + 28, height: 844 * K + 28, borderRadius: 58, background: '#121215', padding: 14, boxShadow: '0 50px 90px -30px rgba(20,35,27,.45)', transform: `rotate(${Math.sin(f / 40) * 0.6}deg)`}}>
        <div style={{width: 390 * K, height: 844 * K, borderRadius: 44, overflow: 'hidden', position: 'relative', background: PAPEL}}>{children}</div>
      </div>
    </>
  );
};

const Captura: React.FC<{n: string; scroll?: number; opacity?: number}> = ({n, scroll = 0, opacity = 1}) => (
  <Img src={img(n)} style={{position: 'absolute', left: 0, top: -scroll * K, width: 390 * K, opacity}} />
);

// El toque de un dedo sobre la pantalla, en coordenadas de la app.
const Toque: React.FC<{at: number; x: number; y: number}> = ({at, x, y}) => {
  const f = useCurrentFrame();
  if (f < at - 10 || f > at + 16) return null;
  const llega = interpolate(f, [at - 10, at], [0, 1], {...C, easing: suave});
  const onda = interpolate(f, [at, at + 16], [0, 1], C);
  return (
    <>
      <div style={{position: 'absolute', left: x * K - 60, top: y * K - 60, width: 120, height: 120, borderRadius: 60, border: `5px solid ${ACCION}`, opacity: (1 - onda) * (f >= at ? 1 : 0), transform: `scale(${0.4 + onda})`}} />
      <div style={{position: 'absolute', left: x * K - 26, top: y * K - 26 + (1 - llega) * 50, width: 52, height: 52, borderRadius: 26, background: 'rgba(20,35,27,.55)', border: '3px solid #fff', opacity: llega * (1 - onda), transform: `scale(${f >= at ? 0.85 : 1})`}} />
    </>
  );
};

// ───── Escenas ─────

const Intro: React.FC<{dur: number}> = ({dur}) => (
  <Escena dur={dur} fondo={TINTA}>
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column', color: HOJA}}>
      <Soyi size={300} at={4} feliz={40} />
      <Sube at={16} style={{fontFamily: TITULAR, fontWeight: 800, fontSize: 132, letterSpacing: -4, marginTop: 10}}>GranoScan</Sube>
      <Sube at={26} style={{fontSize: 44, color: '#cfdcd3', marginTop: 8, maxWidth: 900, textAlign: 'center', lineHeight: 1.3}}>Un camión de soya, de la muestra al tablero del acopio</Sube>
    </AbsoluteFill>
  </Escena>
);

const Datos: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const paso = 20;
  const ini = 34;
  const k = Math.max(0, Math.min(5, Math.floor((f - ini) / paso) + (f >= ini ? 1 : 0)));
  const campos = [[195, 168], [195, 242], [102, 315], [286, 315], [195, 388]];
  return (
    <Escena dur={dur}>
      <Paso n={1} titulo="Los datos del camión" texto="Placa, productor, peso, humedad y precio. Escritos o dichos al asistente." />
      <Lugar><Soyi size={190} at={30} /></Lugar>
      <Celular at={2}>
        {[0, 1, 2, 3, 4, 5].map((i) => (i <= k ? <Captura key={i} n={`p-datos-${i}`} opacity={i === k ? interpolate(f, [ini + (i - 1) * paso, ini + (i - 1) * paso + 6], [0, 1], C) : 1} /> : null))}
        {campos.map((c, i) => <Toque key={i} at={ini + i * paso - 2} x={c[0]} y={c[1]} />)}
        <Toque at={dur - 22} x={195} y={441} />
      </Celular>
    </Escena>
  );
};

const Foto: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const flash = interpolate(f, [dur - 26, dur - 22, dur - 10], [0, 0.95, 0], C);
  return (
    <Escena dur={dur}>
      <Paso n={2} titulo="La foto de la muestra" texto="Los granos extendidos en la bandeja, en una sola capa. Una foto desde arriba." />
      <Lugar><Soyi size={190} at={0} /></Lugar>
      <Celular at={-30}>
        <Captura n="p-foto" />
        <Toque at={dur - 30} x={195} y={357} />
        <AbsoluteFill style={{background: '#fff', opacity: flash}} />
      </Celular>
    </Escena>
  );
};

const Resultado: React.FC<{dur: number}> = ({dur}) => {
  const v = useContext(Vertical);
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  // 0-45 barrido sobre la foto · 45-150 lupa sobre los aros · 150-fin baja al descuento y el monto
  const barrido = interpolate(f, [8, 44], [0, 1], C);
  const scroll = interpolate(f, [150, 195], [0, 339], {...C, easing: Easing.inOut(Easing.cubic)});
  const lupa = spring({frame: f - 48, fps, config: {damping: 13, stiffness: 100}}) * interpolate(f, [140, 152], [1, 0], C);
  const zoom = interpolate(f, [48, 140], [2.05, 2.6], C);
  const paneo = interpolate(f, [48, 140], [0, 1], C);
  const monto = spring({frame: f - 200, fps, config: {damping: 10, stiffness: 120}});
  const segunda = f >= 150;
  return (
    <Escena dur={dur}>
      <div style={{opacity: interpolate(f, [142, 150, 151, 158], [1, 0, 0, 1], C)}}>
        {segunda ? (
          <Paso n={3} at={150} titulo="El descuento, con su respaldo" texto="Aritmética con la tabla del acopio: el peso neto y el monto a pagar." />
        ) : (
          <Paso n={3} titulo="Cuenta y clasifica cada grano" texto="En el mismo teléfono. Los aros marcan los defectos; los punteados, los que la app duda." />
        )}
      </div>
      {/* La lupa: el mismo recorte de la captura, agrandado */}
      <div style={{position: 'absolute', left: v ? 180 : 150, top: v ? 1420 : 640, zIndex: 5, width: 720, height: 380, borderRadius: 28, overflow: 'hidden', border: `6px solid ${HOJA}`, boxShadow: '0 40px 80px -30px rgba(20,35,27,.5)', opacity: lupa, transform: `scale(${0.85 + 0.15 * lupa})`, transformOrigin: '100% 50%', background: '#2a50c8'}}>
        <Img src={img('p-resultado-full')} style={{position: 'absolute', width: 390 * zoom, left: -(16 + paneo * 70) * zoom, top: -(153 + 14 + paneo * 70) * zoom}} />
      </div>
      {segunda ? <Lugar><Soyi size={190} at={156} feliz={205} /></Lugar> : null}
      <Celular at={-30}>
        <Captura n="p-resultado-full" scroll={scroll} />
        {f < 46 ? (
          <div style={{position: 'absolute', left: 16 * K, top: 153 * K, width: 358 * K, height: 251 * K, overflow: 'hidden', borderRadius: 10}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: `${(1 - barrido) * 100}%`, bottom: undefined, background: 'rgba(20,35,27,.45)', transform: 'scaleY(-1)', transformOrigin: '50% 50%', display: 'none'}} />
            <div style={{position: 'absolute', left: 0, right: 0, top: `${barrido * 100}%`, height: 6, background: '#fff', boxShadow: `0 0 26px 10px ${TRIGO}`}} />
            <div style={{position: 'absolute', left: 0, right: 0, top: `${barrido * 100}%`, bottom: 0, background: 'rgba(42,80,200,.55)', backdropFilter: 'blur(3px)'}} />
          </div>
        ) : null}
        {/* el recuadro que marca el monto a pagar */}
        <div style={{position: 'absolute', left: 10 * K, top: (888 - scroll) * K, width: 370 * K, height: 76 * K, borderRadius: 22, border: `5px solid ${TEJA}`, opacity: monto * interpolate(f, [dur - 40, dur - 30], [1, 0], C), transform: `scale(${1.12 - 0.12 * monto})`}} />
        <Toque at={dur - 20} x={273} y={1000 - 339} />
      </Celular>
    </Escena>
  );
};

const Boleta: React.FC<{dur: number}> = ({dur}) => {
  const v = useContext(Vertical);
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const qr = spring({frame: f - 40, fps, config: {damping: 11, stiffness: 110}});
  const scroll = interpolate(f, [110, 160], [0, 420], {...C, easing: Easing.inOut(Easing.cubic)});
  const z = 3.1;
  return (
    <Escena dur={dur}>
      <Paso n={4} titulo="La boleta, con QR" texto="Quien entrega la carga lo escanea y ve la misma foto y el mismo conteo que la empresa." />
      <div style={{position: 'absolute', left: v ? 40 : 150, top: v ? 1400 : 640, zIndex: 5, width: 136 * z, height: 138 * z, borderRadius: 28, overflow: 'hidden', background: HOJA, border: `6px solid ${HOJA}`, boxShadow: '0 40px 80px -30px rgba(20,35,27,.5)', opacity: qr, transform: `scale(${0.6 + 0.4 * qr}) rotate(${(1 - qr) * -8}deg)`}}>
        <Img src={img('p-boleta-full')} style={{position: 'absolute', width: 390 * z, left: -12 * z, top: -596 * z}} />
      </div>
      <Lugar h={{left: 620, top: 800}}><Soyi size={200} at={52} feliz={60} /></Lugar>
      <Celular at={-30}>
        <Captura n="p-boleta-full" scroll={scroll} />
      </Celular>
    </Escena>
  );
};

// La computadora del acopio, con el tablero real.
const Escritorio: React.FC<{n: string; scroll: number}> = ({n, scroll}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f, fps, config: {damping: 16, stiffness: 80}});
  const v = useContext(Vertical);
  const W = v ? 1000 : 1500;
  const k = W / 1440;
  const alto = v ? 920 : 784;
  return (
    <div style={{position: 'absolute', left: v ? 40 : (1920 - W) / 2, top: (v ? 560 : 190) + (1 - s) * 120, width: W, height: alto + 46, opacity: s, borderRadius: 22, overflow: 'hidden', background: HOJA, boxShadow: '0 60px 120px -40px rgba(20,35,27,.5)', border: '1px solid rgba(20,35,27,.14)'}}>
      <div style={{height: 46, background: '#e4eae5', display: 'flex', alignItems: 'center', gap: 10, padding: '0 20px'}}>
        {[0, 1, 2].map((i) => <div key={i} style={{width: 13, height: 13, borderRadius: 7, background: 'rgba(20,35,27,.22)'}} />)}
        <div style={{marginLeft: 24, flex: 1, maxWidth: 620, height: 28, borderRadius: 14, background: HOJA, fontSize: 17, color: '#3d4f45', display: 'flex', alignItems: 'center', padding: '0 16px'}}>granoscan.vercel.app</div>
      </div>
      <div style={{position: 'relative', height: alto, overflow: 'hidden'}}>
        <Img src={img(n)} style={{position: 'absolute', left: 0, top: -scroll * k, width: W}} />
      </div>
    </div>
  );
};

const Rotulo: React.FC<{titulo: string; texto: string}> = ({titulo, texto}) => {
  const v = useContext(Vertical);
  return (
  <div style={{position: 'absolute', left: v ? 60 : 210, top: v ? 150 : 44, right: v ? 60 : 210, display: 'flex', alignItems: 'center', gap: 28}}>
    <Soyi size={120} at={2} />
    <div>
      <Sube at={4} style={{fontFamily: TITULAR, fontWeight: 800, fontSize: 60, letterSpacing: -1.5, lineHeight: 1.05}}>{titulo}</Sube>
      <Sube at={10} style={{fontSize: v ? 34 : 30, color: '#3d4f45', marginTop: 6}}>{texto}</Sube>
    </div>
  </div>
  );
};

const Tablero: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const scroll = interpolate(f, [50, dur - 20], [0, useContext(Vertical) ? 0 : 300], {...C, easing: Easing.inOut(Easing.cubic)});
  return (
    <Escena dur={dur} fondo={SUAVE}>
      <Rotulo titulo="El acopio lo ve en su tablero" texto="Cada camión del día, con su foto y su descuento." />
      <Escritorio n="d-inicio-full" scroll={scroll} />
    </Escena>
  );
};

const Panel: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const scroll = interpolate(f, [30, dur - 30], [0, useContext(Vertical) ? 0 : 520], {...C, easing: Easing.inOut(Easing.cubic)});
  return (
    <Escena dur={dur} fondo={SUAVE}>
      <Rotulo titulo="Y quién se sale del promedio" texto="Por recibidor y por productor, con las recepciones que hay que revisar." />
      <Escritorio n="d-panel-full" scroll={scroll} />
    </Escena>
  );
};

const Cierre: React.FC<{dur: number}> = ({dur}) => (
  <Escena dur={dur} fondo={TINTA}>
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column', color: HOJA, textAlign: 'center'}}>
      <Soyi size={240} at={2} feliz={24} />
      <Sube at={10} style={{fontFamily: TITULAR, fontWeight: 800, fontSize: 104, letterSpacing: -3, lineHeight: 1.04, marginTop: 14, maxWidth: 980}}>Cada descuento,<br />con una foto detrás.</Sube>
      <Sube at={22} style={{fontFamily: TITULAR, fontWeight: 800, fontSize: 44, color: '#e2c98a', marginTop: 34}}>granoscan.vercel.app</Sube>
    </AbsoluteFill>
  </Escena>
);

const PARTES: [React.FC<{dur: number}>, number][] = [
  [Intro, 84],
  [Datos, 186],
  [Foto, 108],
  [Resultado, 300],
  [Boleta, 198],
  [Tablero, 150],
  [Panel, 162],
  [Cierre, 102],
];
export const DEMO_FRAMES = PARTES.reduce((a, p) => a + p[1], 0);

export const DemoVertical: React.FC = () => (
  <Vertical.Provider value={true}>
    <Demo />
  </Vertical.Provider>
);

export const Demo: React.FC = () => {
  let desde = 0;
  return (
    <AbsoluteFill style={{background: PAPEL}}>
      <Fuentes />
      {PARTES.map(([Parte, dur], i) => {
        const from = desde;
        desde += dur;
        return (
          <Sequence key={i} from={from} durationInFrames={dur}>
            <Parte dur={dur} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
