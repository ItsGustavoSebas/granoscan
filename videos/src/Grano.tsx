import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, interpolate, random, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {DemoTag, Phone, Rise, Scene, Sweep, clamp, num} from './shared';

const BG = 'radial-gradient(1200px 800px at 70% 20%, #1d2a17 0%, #0c120c 60%)';
const AMBER = '#f0b93a';

type Cls = 'sano' | 'quebrado' | 'danado' | 'verde' | 'impureza';
const CLS: Record<Cls, {label: string; color: string}> = {
  sano: {label: 'Sano', color: '#3ddc84'},
  quebrado: {label: 'Quebrado', color: '#ffb020'},
  danado: {label: 'Dañado', color: '#ff5a5a'},
  verde: {label: 'Verde', color: '#b6e04a'},
  impureza: {label: 'Impureza', color: '#b08cff'},
};
const ORDER: Cls[] = ['sano', 'quebrado', 'danado', 'verde', 'impureza'];

// Reparto fijo y barajado: 90 sanos, 7 quebrados, 5 dañados, 4 verdes, 2 impurezas (16,7 % fuera de calidad).
const CLASSES: Cls[] = ([] as Cls[])
  .concat(Array(90).fill('sano'), Array(7).fill('quebrado'), Array(5).fill('danado'), Array(4).fill('verde'), Array(2).fill('impureza'))
  .map((c, i) => ({c, k: random(`sh${i}`)}))
  .sort((a, b) => a.k - b.k)
  .map((o) => o.c);

const TRAY_W = 414;
const TRAY_H = 560;

type Grain = {x: number; y: number; r: number; rot: number; cls: Cls};

const useGrains = (): Grain[] =>
  useMemo(() => {
    const out: Grain[] = [];
    const cols = 9;
    const rows = 12;
    for (let i = 0; i < cols * rows; i++) {
      const c = i % cols;
      const r = Math.floor(i / cols);
      const cls = CLASSES[i];
      out.push({
        x: 28 + c * ((TRAY_W - 56) / (cols - 1)) + (random(`x${i}`) - 0.5) * 16,
        y: 30 + r * ((TRAY_H - 60) / (rows - 1)) + (random(`y${i}`) - 0.5) * 16,
        r: 15 + random(`r${i}`) * 4,
        rot: random(`t${i}`) * 180,
        cls,
      });
    }
    return out;
  }, []);

const GrainShape: React.FC<{g: Grain}> = ({g}) => {
  const fill = g.cls === 'danado' ? '#6e4a2c' : g.cls === 'verde' ? '#93ad4e' : g.cls === 'impureza' ? '#5d5f63' : '#dcb873';
  if (g.cls === 'impureza') {
    return <rect x={g.x - 9} y={g.y - 5} width={18} height={10} rx={2} fill={fill} transform={`rotate(${g.rot} ${g.x} ${g.y})`} />;
  }
  if (g.cls === 'quebrado') {
    return (
      <path
        d={`M ${g.x - g.r} ${g.y} A ${g.r} ${g.r * 0.82} 0 0 1 ${g.x + g.r} ${g.y} L ${g.x + 4} ${g.y + 3} L ${g.x - 3} ${g.y - 2} Z`}
        fill={fill}
        transform={`rotate(${g.rot} ${g.x} ${g.y})`}
      />
    );
  }
  return (
    <g transform={`rotate(${g.rot} ${g.x} ${g.y})`}>
      <ellipse cx={g.x} cy={g.y} rx={g.r} ry={g.r * 0.82} fill={fill} />
      <ellipse cx={g.x - 4} cy={g.y - 4} rx={g.r * 0.35} ry={g.r * 0.2} fill="rgba(255,255,255,.28)" />
      {g.cls === 'danado' && <circle cx={g.x + 4} cy={g.y + 2} r={4} fill="#3c2614" />}
    </g>
  );
};

/* ---------- Escena 1: gancho ---------- */
const Hook: React.FC<{dur: number}> = ({dur}) => (
  <Scene dur={dur} bg={BG}>
    <AbsoluteFill style={{justifyContent: 'center', padding: '0 160px'}}>
      <Rise style={{fontSize: 34, letterSpacing: 6, color: AMBER, fontWeight: 700}}>ACOPIO DE SOYA · SANTA CRUZ</Rise>
      <Rise at={14} style={{fontSize: 104, fontWeight: 800, lineHeight: 1.05, marginTop: 24}}>
        El precio de este camión
      </Rise>
      <Rise at={34} style={{fontSize: 104, fontWeight: 800, lineHeight: 1.05}}>
        se decide <span style={{color: AMBER}}>a ojo.</span>
      </Rise>
    </AbsoluteFill>
  </Scene>
);

/* ---------- Escena 2: problema ---------- */
const Problem: React.FC<{dur: number}> = ({dur}) => {
  const items = [
    ['Una persona mira la muestra', 'y estima grano dañado, quebrado y verde.'],
    ['El descuento sale de esa mirada', 'y baja el pago de todo el camión.'],
    ['El productor no tiene cómo discutirlo', 'porque no queda ninguna evidencia.'],
  ];
  return (
    <Scene dur={dur} bg={BG}>
      <AbsoluteFill style={{justifyContent: 'center', padding: '0 160px', gap: 34}}>
        {items.map(([a, b], i) => (
          <Rise key={a} at={i * 26} style={{display: 'flex', gap: 30, alignItems: 'center'}}>
            <div style={{width: 74, height: 74, borderRadius: 37, border: `3px solid ${AMBER}`, color: AMBER, fontSize: 36, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              {i + 1}
            </div>
            <div>
              <div style={{fontSize: 54, fontWeight: 700}}>{a}</div>
              <div style={{fontSize: 34, opacity: 0.7}}>{b}</div>
            </div>
          </Rise>
        ))}
      </AbsoluteFill>
    </Scene>
  );
};

/* ---------- Escena 3: escaneo ---------- */
const Scan: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const grains = useGrains();
  const scanY = interpolate(f, [50, 190], [0, TRAY_H], clamp);
  const scanning = f >= 50 && f <= 190;
  const done = f > 200;

  const detected = grains.filter((g) => f >= 50 && g.y <= scanY);
  const counts = ORDER.map((c) => detected.filter((g) => g.cls === c).length);
  const total = Math.max(1, detected.length);
  const finalCounts = ORDER.map((c) => grains.filter((g) => g.cls === c).length);
  const pct = (i: number) => (counts[i] / total) * 100;
  const badPct = ((finalCounts[1] + finalCounts[2] + finalCounts[3] + finalCounts[4]) / grains.length) * 100;
  const resultIn = spring({frame: f - 300, fps, config: {damping: 16}});
  const flash = interpolate(f, [38, 44, 52], [0, 0.9, 0], clamp);

  return (
    <Scene dur={dur} bg={BG}>
      <div style={{position: 'absolute', left: 150, top: 70}}>
        <Phone>
          <div style={{padding: '58px 14px 0', fontSize: 22, fontWeight: 700, display: 'flex', justifyContent: 'space-between'}}>
            <span>GranoScan</span>
            <span style={{color: scanning ? AMBER : done ? '#3ddc84' : '#8a958c'}}>
              {scanning ? 'Analizando…' : done ? 'Listo · 9 s' : 'Encuadra la muestra'}
            </span>
          </div>
          <div style={{margin: '14px 14px 0', width: TRAY_W, height: TRAY_H, borderRadius: 18, background: '#1f4f8f', position: 'relative', overflow: 'hidden'}}>
            <svg width={TRAY_W} height={TRAY_H}>
              {grains.map((g, i) => (
                <GrainShape key={i} g={g} />
              ))}
              {detected.map((g, i) => (
                <rect key={i} x={g.x - g.r - 3} y={g.y - g.r - 3} width={g.r * 2 + 6} height={g.r * 2 + 6} rx={5} fill="none" stroke={CLS[g.cls].color} strokeWidth={g.cls === 'sano' ? 2 : 3.5} opacity={g.cls === 'sano' ? 0.75 : 1} />
              ))}
            </svg>
            {scanning && (
              <div style={{position: 'absolute', left: 0, top: scanY - 40, width: '100%', height: 40, background: 'linear-gradient(to bottom, transparent, rgba(240,185,58,.55))', borderBottom: `4px solid #fff`, boxShadow: `0 6px 30px 8px ${AMBER}`}} />
            )}
            <div style={{position: 'absolute', inset: 0, background: '#fff', opacity: flash}} />
          </div>
          <div style={{margin: '18px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
            <div style={{fontSize: 20, opacity: 0.7}}>
              Granos detectados
              <div style={{fontSize: 44, fontWeight: 800, opacity: 1, color: '#fff'}}>{detected.length}</div>
            </div>
            <div style={{width: 84, height: 84, borderRadius: 42, border: '5px solid #fff', background: f > 30 && f < 46 ? AMBER : 'transparent'}} />
          </div>
        </Phone>
      </div>

      <div style={{position: 'absolute', left: 760, top: 110, width: 1010}}>
        <Rise style={{fontSize: 30, letterSpacing: 5, color: AMBER, fontWeight: 700}}>UNA FOTO A LA MUESTRA</Rise>
        <Rise at={10} style={{fontSize: 68, fontWeight: 800, lineHeight: 1.1, marginTop: 10}}>
          Cada grano, clasificado en el celular
        </Rise>
        <div style={{marginTop: 46, display: 'flex', flexDirection: 'column', gap: 22}}>
          {ORDER.map((c, i) => (
            <Rise key={c} at={30 + i * 6} style={{display: 'flex', alignItems: 'center', gap: 22}}>
              <div style={{width: 22, height: 22, borderRadius: 6, background: CLS[c].color}} />
              <div style={{width: 190, fontSize: 34, fontWeight: 600}}>{CLS[c].label}</div>
              <div style={{flex: 1, height: 26, borderRadius: 13, background: 'rgba(255,255,255,.08)', overflow: 'hidden'}}>
                <div style={{width: `${pct(i)}%`, height: '100%', background: CLS[c].color, borderRadius: 13}} />
              </div>
              <div style={{width: 150, textAlign: 'right', fontSize: 38, fontWeight: 800, fontVariantNumeric: 'tabular-nums'}}>{num(pct(i), 1)} %</div>
            </Rise>
          ))}
        </div>
        <div style={{marginTop: 46, display: 'flex', gap: 26, opacity: resultIn, transform: `scale(${0.9 + resultIn * 0.1})`, transformOrigin: 'left center'}}>
          <div style={{flex: 1, padding: '26px 32px', borderRadius: 24, background: 'rgba(240,185,58,.12)', border: `2px solid ${AMBER}`}}>
            <div style={{fontSize: 26, opacity: 0.8}}>Fuera de calidad</div>
            <div style={{fontSize: 76, fontWeight: 800, color: AMBER}}>{num(badPct, 1)} %</div>
          </div>
          <div style={{flex: 1, padding: '26px 32px', borderRadius: 24, background: 'rgba(61,220,132,.1)', border: '2px solid #3ddc84'}}>
            <div style={{fontSize: 26, opacity: 0.8}}>Descuento según tabla del acopio</div>
            <div style={{fontSize: 76, fontWeight: 800, color: '#3ddc84'}}>2,5 %</div>
          </div>
        </div>
      </div>
      <DemoTag />
    </Scene>
  );
};

/* ---------- Escena 4: boleta ---------- */
const Boleta: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - 6, fps, config: {damping: 15}});
  const rows = [
    ['Productor', 'Coop. San Julián (ejemplo)'],
    ['Camión', '4521-KLB'],
    ['Peso neto', '28.400 kg'],
    ['Fuera de calidad', '16,7 %'],
    ['Descuento aplicado', '2,5 %'],
  ];
  const qr = useMemo(() => Array.from({length: 21 * 21}, (_, i) => random(`q${i}`) > 0.5), []);
  const corner = (i: number) => {
    const x = i % 21;
    const y = Math.floor(i / 21);
    const inC = (cx: number, cy: number) => x >= cx && x < cx + 7 && y >= cy && y < cy + 7;
    const ring = (cx: number, cy: number) => {
      const dx = x - cx;
      const dy = y - cy;
      return dx === 0 || dx === 6 || dy === 0 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4);
    };
    for (const [cx, cy] of [[0, 0], [14, 0], [0, 14]]) if (inC(cx, cy)) return ring(cx, cy);
    return null;
  };
  return (
    <Scene dur={dur} bg={BG}>
      <div style={{position: 'absolute', left: 150, top: 150, width: 760}}>
        <Rise style={{fontSize: 30, letterSpacing: 5, color: AMBER, fontWeight: 700}}>BOLETA DIGITAL</Rise>
        <Rise at={10} style={{fontSize: 80, fontWeight: 800, lineHeight: 1.08, marginTop: 12}}>
          La evidencia viaja con el camión
        </Rise>
        <Rise at={30} style={{fontSize: 36, opacity: 0.75, marginTop: 28, lineHeight: 1.35}}>
          Foto, resultado y descuento en un solo documento. Lo firman el productor y el recibidor.
        </Rise>
      </div>
      <div style={{position: 'absolute', right: 170, top: 120, width: 640, borderRadius: 28, background: '#f6f3ea', color: '#1b241c', padding: 44, transform: `translateY(${(1 - s) * 80}px) rotate(${(1 - s) * 4 - 1.5}deg)`, opacity: s, boxShadow: '0 40px 100px rgba(0,0,0,.5)'}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <div style={{fontSize: 34, fontWeight: 800}}>GranoScan</div>
          <div style={{fontSize: 22, opacity: 0.6}}>N.º 000184 · 28/11/2026</div>
        </div>
        <div style={{height: 2, background: '#1b241c', opacity: 0.15, margin: '22px 0'}} />
        {rows.map(([k, v], i) => (
          <div key={k} style={{display: 'flex', justifyContent: 'space-between', fontSize: 28, padding: '10px 0', opacity: interpolate(f, [24 + i * 8, 34 + i * 8], [0, 1], clamp)}}>
            <span style={{opacity: 0.6}}>{k}</span>
            <span style={{fontWeight: 700}}>{v}</span>
          </div>
        ))}
        <div style={{display: 'flex', gap: 30, marginTop: 26, alignItems: 'center'}}>
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(21, 9px)', opacity: interpolate(f, [70, 84], [0, 1], clamp)}}>
            {qr.map((on, i) => {
              const c = corner(i);
              return <div key={i} style={{width: 9, height: 9, background: (c === null ? on : c) ? '#1b241c' : 'transparent'}} />;
            })}
          </div>
          <div style={{fontSize: 26, lineHeight: 1.7}}>
            <div style={{opacity: interpolate(f, [90, 100], [0, 1], clamp)}}>✔ Firmado por el productor</div>
            <div style={{opacity: interpolate(f, [104, 114], [0, 1], clamp)}}>✔ Firmado por el recibidor</div>
            <div style={{opacity: interpolate(f, [118, 128], [0, 1], clamp), color: '#1c8f52', fontWeight: 800}}>Sin disputa</div>
          </div>
        </div>
      </div>
      <DemoTag />
    </Scene>
  );
};

/* ---------- Escena 5: panel del acopio ---------- */
const Panel: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const kpis = [
    ['Camiones hoy', interpolate(f, [10, 70], [0, 42], clamp), 0, ''],
    ['Calidad promedio', interpolate(f, [10, 70], [0, 91.4], clamp), 1, ' %'],
    ['Minutos por muestra', interpolate(f, [10, 70], [12, 0.2], clamp), 1, ''],
  ] as const;
  const zones = [
    {n: 'Norte Integrado', x: 250, y: 150, q: 93},
    {n: 'San Julián', x: 430, y: 230, q: 88},
    {n: 'Cuatro Cañadas', x: 500, y: 330, q: 79},
    {n: 'Pailón', x: 400, y: 400, q: 91},
    {n: 'San Pedro', x: 180, y: 90, q: 95},
  ];
  const trucks = [
    ['4521-KLB', 'San Julián', 83], ['2987-TRD', 'Norte Integrado', 94], ['5110-PXA', 'Cuatro Cañadas', 76],
    ['3344-BNM', 'Pailón', 91], ['1875-HGS', 'San Pedro', 96],
  ] as const;
  const col = (q: number) => (q >= 90 ? '#3ddc84' : q >= 82 ? AMBER : '#ff5a5a');
  return (
    <Scene dur={dur} bg="#0b100c">
      <div style={{position: 'absolute', left: 80, top: 56, right: 80, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
        <div style={{fontSize: 46, fontWeight: 800}}>Panel del acopio <span style={{opacity: 0.45, fontWeight: 500}}>· en vivo</span></div>
        <div style={{fontSize: 26, color: '#3ddc84'}}>● Recepción abierta</div>
      </div>
      <div style={{position: 'absolute', left: 80, top: 150, right: 80, display: 'flex', gap: 26}}>
        {kpis.map(([k, v, d, u]) => (
          <div key={k} style={{flex: 1, borderRadius: 22, background: '#141c16', padding: '24px 30px', border: '1px solid #233026'}}>
            <div style={{fontSize: 26, opacity: 0.65}}>{k}</div>
            <div style={{fontSize: 72, fontWeight: 800, fontVariantNumeric: 'tabular-nums'}}>{num(v, d)}{u}</div>
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', left: 80, top: 370, width: 780, height: 620, borderRadius: 22, background: '#141c16', border: '1px solid #233026', overflow: 'hidden'}}>
        <div style={{padding: '22px 30px', fontSize: 28, fontWeight: 700}}>Calidad por zona de origen</div>
        <svg width={780} height={540} viewBox="0 0 700 500">
          <path d="M120 40 L330 20 L520 110 L640 260 L600 420 L430 480 L260 440 L140 330 L80 190 Z" fill="#1a251c" stroke="#2f4233" strokeWidth={3} />
          {Array.from({length: 60}).map((_, i) => (
            <circle key={i} cx={110 + random(`mx${i}`) * 480} cy={60 + random(`my${i}`) * 380} r={2.5} fill="#2f4233" />
          ))}
          {zones.map((z, i) => {
            const a = interpolate(f, [30 + i * 12, 46 + i * 12], [0, 1], clamp);
            const pulse = 1 + 0.25 * Math.sin((f + i * 9) / 7);
            return (
              <g key={z.n} opacity={a}>
                <circle cx={z.x} cy={z.y} r={26 * pulse} fill={col(z.q)} opacity={0.18} />
                <circle cx={z.x} cy={z.y} r={11} fill={col(z.q)} />
                <text x={z.x + 22} y={z.y - 6} fill="#f3f5f1" fontSize={20} fontWeight={700}>{z.n}</text>
                <text x={z.x + 22} y={z.y + 18} fill={col(z.q)} fontSize={18}>{z.q} % sano</text>
              </g>
            );
          })}
        </svg>
      </div>
      <div style={{position: 'absolute', left: 890, top: 370, right: 80, height: 620, borderRadius: 22, background: '#141c16', border: '1px solid #233026', padding: '22px 30px'}}>
        <div style={{fontSize: 28, fontWeight: 700, marginBottom: 14}}>Camiones recibidos</div>
        {trucks.map(([p, z, q], i) => {
          const a = interpolate(f, [50 + i * 14, 66 + i * 14], [0, 1], clamp);
          return (
            <div key={p} style={{display: 'flex', alignItems: 'center', gap: 20, padding: '18px 0', borderTop: '1px solid #233026', opacity: a, transform: `translateX(${(1 - a) * 40}px)`}}>
              <div style={{width: 150, fontSize: 28, fontWeight: 700}}>{p}</div>
              <div style={{width: 230, fontSize: 24, opacity: 0.65}}>{z}</div>
              <div style={{flex: 1, height: 18, borderRadius: 9, background: '#233026'}}>
                <div style={{width: `${q * a}%`, height: '100%', borderRadius: 9, background: col(q)}} />
              </div>
              <div style={{width: 90, textAlign: 'right', fontSize: 28, fontWeight: 800, color: col(q)}}>{q} %</div>
            </div>
          );
        })}
      </div>
      <DemoTag />
    </Scene>
  );
};

/* ---------- Escena 6: cierre ---------- */
const Close: React.FC<{dur: number}> = ({dur}) => (
  <Scene dur={dur} bg={BG}>
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', textAlign: 'center'}}>
      <Rise style={{display: 'flex', alignItems: 'center', gap: 26}}>
        <svg width={110} height={110} viewBox="0 0 110 110">
          <rect x={6} y={6} width={98} height={98} rx={26} fill="none" stroke={AMBER} strokeWidth={7} />
          <ellipse cx={55} cy={55} rx={26} ry={21} fill={AMBER} transform="rotate(-25 55 55)" />
        </svg>
        <div style={{fontSize: 130, fontWeight: 800, letterSpacing: -3}}>GranoScan</div>
      </Rise>
      <Rise at={18} style={{fontSize: 52, marginTop: 26, fontWeight: 600}}>
        La calidad del grano en 10 segundos, con evidencia.
      </Rise>
      <Rise at={40} style={{fontSize: 34, marginTop: 40, color: AMBER, letterSpacing: 2}}>
        Sin laboratorio · Sin internet · Sin discusión
      </Rise>
    </AbsoluteFill>
    <Sweep at={8} color={AMBER} />
  </Scene>
);

export const GranoScan: React.FC = () => (
  <AbsoluteFill style={{background: '#0c120c'}}>
    <Sequence from={0} durationInFrames={158}>
      <Hook dur={158} />
      <Sequence from={8}><Audio src={staticFile('g1.mp3')} /></Sequence>
    </Sequence>
    <Sequence from={158} durationInFrames={213}>
      <Problem dur={213} />
      <Sequence from={8}><Audio src={staticFile('g2.mp3')} /></Sequence>
    </Sequence>
    <Sequence from={371} durationInFrames={420}>
      <Scan dur={420} />
      <Sequence from={8}><Audio src={staticFile('g3.mp3')} /></Sequence>
    </Sequence>
    <Sequence from={791} durationInFrames={233}>
      <Boleta dur={233} />
      <Sequence from={8}><Audio src={staticFile('g4.mp3')} /></Sequence>
    </Sequence>
    <Sequence from={1024} durationInFrames={210}>
      <Panel dur={210} />
      <Sequence from={8}><Audio src={staticFile('g5.mp3')} /></Sequence>
    </Sequence>
    <Sequence from={1234} durationInFrames={183}>
      <Close dur={183} />
      <Sequence from={8}><Audio src={staticFile('g6.mp3')} /></Sequence>
    </Sequence>
  </AbsoluteFill>
);
