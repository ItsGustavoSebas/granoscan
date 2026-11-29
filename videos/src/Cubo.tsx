import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, interpolate, random, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {DemoTag, Phone, Rise, Scene, Sweep, clamp, num} from './shared';

const BG = 'radial-gradient(1200px 800px at 30% 15%, #1b2233 0%, #0a0d14 60%)';
const ORANGE = '#ff7a1a';
const CYAN = '#3fd0ff';
const STOPS = ['#ff7a1a', '#3fd0ff', '#b08cff', '#3ddc84'];

/* ---------- Isométrico ---------- */
const C30 = Math.cos(Math.PI / 6);
const S30 = 0.5;
const iso = (x: number, y: number, z: number, s: number) => ({X: (x - y) * C30 * s, Y: (x + y) * S30 * s - z * s});

const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
};

const IsoBox: React.FC<{x: number; y: number; z: number; dx: number; dy: number; dz: number; s: number; color: string; opacity?: number; wire?: boolean}> = ({x, y, z, dx, dy, dz, s, color, opacity = 1, wire}) => {
  const p = (a: number, b: number, c: number) => {
    const q = iso(a, b, c, s);
    return `${q.X},${q.Y}`;
  };
  const top = `${p(x, y, z + dz)} ${p(x + dx, y, z + dz)} ${p(x + dx, y + dy, z + dz)} ${p(x, y + dy, z + dz)}`;
  const right = `${p(x + dx, y, z)} ${p(x + dx, y + dy, z)} ${p(x + dx, y + dy, z + dz)} ${p(x + dx, y, z + dz)}`;
  const left = `${p(x, y + dy, z)} ${p(x + dx, y + dy, z)} ${p(x + dx, y + dy, z + dz)} ${p(x, y + dy, z + dz)}`;
  if (wire) {
    return (
      <g fill="none" stroke={color} strokeWidth={2.5} opacity={opacity}>
        <polygon points={top} />
        <polygon points={right} />
        <polygon points={left} />
      </g>
    );
  }
  return (
    <g opacity={opacity} stroke="rgba(0,0,0,.45)" strokeWidth={1.2} strokeLinejoin="round">
      <polygon points={left} fill={shade(color, 0.62)} />
      <polygon points={right} fill={shade(color, 0.8)} />
      <polygon points={top} fill={color} />
    </g>
  );
};

/* ---------- Empaque simple y determinista ---------- */
const L = 12;
const W = 4;
const H = 4;
type Box = {x: number; y: number; z: number; dx: number; dy: number; dz: number; stop: number};

const pack = (): Box[] => {
  const occ = new Set<string>();
  const k = (x: number, y: number, z: number) => `${x},${y},${z}`;
  const sizes: [number, number, number][] = [[2, 2, 2], [3, 2, 1], [2, 2, 1], [2, 1, 2], [1, 2, 1], [2, 1, 1], [1, 1, 2], [1, 1, 1]];
  const boxes: Box[] = [];
  const fits = (x: number, y: number, z: number, dx: number, dy: number, dz: number) => {
    if (x + dx > L || y + dy > W || z + dz > H) return false;
    const stop = Math.floor(x / 3);
    if (Math.floor((x + dx - 1) / 3) !== stop) return false;
    for (let a = x; a < x + dx; a++)
      for (let b = y; b < y + dy; b++) {
        for (let c = z; c < z + dz; c++) if (occ.has(k(a, b, c))) return false;
        if (z > 0 && !occ.has(k(a, b, z - 1))) return false;
      }
    return true;
  };
  for (let x = 0; x < L; x++)
    for (let z = 0; z < H; z++)
      for (let y = 0; y < W; y++) {
        if (occ.has(k(x, y, z))) continue;
        if (x >= L - 1 && z >= H - 2) continue; // hueco junto a la puerta: no llega al 100 %
        const start = Math.floor(random(`s${x}-${y}-${z}`) * 4);
        const order = [...sizes.slice(start), ...sizes.slice(0, start)];
        for (const [dx, dy, dz] of order) {
          if (fits(x, y, z, dx, dy, dz)) {
            for (let a = x; a < x + dx; a++) for (let b = y; b < y + dy; b++) for (let c = z; c < z + dz; c++) occ.add(k(a, b, c));
            boxes.push({x, y, z, dx, dy, dz, stop: 3 - Math.floor(x / 3)});
            break;
          }
        }
      }
  return boxes;
};

// Orden de pintado: A va antes que B si queda detrás, a la izquierda o debajo.
const paintOrder = (boxes: Box[]): number[] => {
  const n = boxes.length;
  const behind = (a: Box, b: Box) => a.x + a.dx <= b.x || a.y + a.dy <= b.y || a.z + a.dz <= b.z;
  const done = new Array(n).fill(false);
  const out: number[] = [];
  for (let step = 0; step < n; step++) {
    let pick = -1;
    for (let i = 0; i < n && pick < 0; i++) {
      if (done[i]) continue;
      let ok = true;
      for (let j = 0; j < n; j++) {
        if (j === i || done[j]) continue;
        if (behind(boxes[j], boxes[i]) && !behind(boxes[i], boxes[j])) {
          ok = false;
          break;
        }
      }
      if (ok) pick = i;
    }
    if (pick < 0) pick = done.indexOf(false);
    done[pick] = true;
    out.push(pick);
  }
  return out;
};

const Truck: React.FC<{s: number; shown: number; boxes: Box[]; order: number[]; frame: number; perBox: number; start: number; highlightStop?: number}> = ({s, shown, boxes, order, frame, perBox, start, highlightStop}) => {
  const {fps} = useVideoConfig();
  const p = (a: number, b: number, c: number) => {
    const q = iso(a, b, c, s);
    return `${q.X},${q.Y}`;
  };
  return (
    <g>
      {/* cabina y chasis */}
      <IsoBox x={-3.2} y={0.2} z={-0.6} dx={15.4} dy={3.6} dz={0.5} s={s} color="#2a3142" />
      <IsoBox x={-3} y={0.2} z={0} dx={2.4} dy={3.6} dz={2.8} s={s} color="#e8ecf4" />
      {[-1.8, 7.5, 9.5].map((wx) => {
        const q = iso(wx, W + 0.1, -0.7, s);
        return <ellipse key={wx} cx={q.X} cy={q.Y} rx={s * 0.6} ry={s * 0.72} fill="#1d2230" stroke="#596684" strokeWidth={6} />;
      })}
      {/* piso y paredes del fondo */}
      <polygon points={`${p(0, 0, 0)} ${p(L, 0, 0)} ${p(L, W, 0)} ${p(0, W, 0)}`} fill="#1c2333" stroke="#4a5670" strokeWidth={2} />
      <polygon points={`${p(0, 0, 0)} ${p(0, W, 0)} ${p(0, W, H)} ${p(0, 0, H)}`} fill="rgba(74,86,112,.25)" stroke="#4a5670" strokeWidth={2} />
      <polygon points={`${p(0, 0, 0)} ${p(L, 0, 0)} ${p(L, 0, H)} ${p(0, 0, H)}`} fill="rgba(74,86,112,.18)" stroke="#4a5670" strokeWidth={2} />
      {/* cajas */}
      {order.map((idx) => {
        const b = boxes[idx];
        if (idx >= shown) return null;
        const t = spring({frame: frame - start - idx * perBox, fps, config: {damping: 14, stiffness: 120}});
        const dim = highlightStop !== undefined && b.stop !== highlightStop;
        return <IsoBox key={idx} {...b} z={b.z + (1 - t) * 7} s={s} color={STOPS[b.stop]} opacity={Math.min(1, t * 1.5) * (dim ? 0.22 : 1)} />;
      })}
      {/* aristas delanteras del contenedor */}
      <g fill="none" stroke="#8fa0c2" strokeWidth={2.5} opacity={0.8}>
        <polyline points={`${p(L, 0, 0)} ${p(L, 0, H)} ${p(L, W, H)} ${p(L, W, 0)} ${p(L, 0, 0)}`} />
        <polyline points={`${p(0, W, 0)} ${p(0, W, H)} ${p(L, W, H)}`} />
        <polyline points={`${p(0, 0, H)} ${p(0, W, H)}`} />
        <polyline points={`${p(0, 0, H)} ${p(L, 0, H)}`} />
        <polyline points={`${p(0, W, 0)} ${p(L, W, 0)}`} />
      </g>
    </g>
  );
};

/* ---------- Escena 1: gancho ---------- */
const Hook: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const price = interpolate(f, [30, 85], [9.8, 18], clamp);
  return (
    <Scene dur={dur} bg={BG}>
      <AbsoluteFill style={{justifyContent: 'center', padding: '0 160px'}}>
        <Rise style={{fontSize: 34, letterSpacing: 6, color: ORANGE, fontWeight: 700}}>LITRO DE DIÉSEL · BOLIVIA 2026</Rise>
        <Rise at={10} style={{fontSize: 230, fontWeight: 800, lineHeight: 1, marginTop: 10, fontVariantNumeric: 'tabular-nums'}}>
          Bs <span style={{color: price > 12 ? ORANGE : '#fff'}}>{num(price, 2)}</span>
        </Rise>
        <Rise at={90} style={{fontSize: 62, fontWeight: 700, marginTop: 20}}>
          Cada camión que sale con aire quema plata.
        </Rise>
        <div style={{position: 'absolute', bottom: 28, left: 160, fontSize: 20, opacity: 0.45}}>De Bs 9,80 a cerca de Bs 18, según prensa de ago–sep de 2026</div>
      </AbsoluteFill>
    </Scene>
  );
};

/* ---------- Escena 2: escaneo de la caja ---------- */
const ScanBox: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const g = interpolate(f, [40, 90], [0, 1], clamp);
  const ok = interpolate(f, [120, 135], [0, 1], clamp);
  const s = 62;
  const dims = [
    {a: iso(0, 2, 0, s), b: iso(3, 2, 0, s), t: '60 cm', dx: 10, dy: 46},
    {a: iso(3, 0, 0, s), b: iso(3, 2, 0, s), t: '40 cm', dx: 60, dy: 10},
    {a: iso(3, 0, 0, s), b: iso(3, 0, 1.75, s), t: '35 cm', dx: 22, dy: 0},
  ];
  return (
    <Scene dur={dur} bg={BG}>
      <div style={{position: 'absolute', left: 150, top: 70}}>
        <Phone>
          <div style={{padding: '58px 16px 0', fontSize: 22, fontWeight: 700, display: 'flex', justifyContent: 'space-between'}}>
            <span>CuboCarga</span>
            <span style={{color: ok > 0.5 ? '#3ddc84' : CYAN}}>{ok > 0.5 ? 'Caja registrada' : 'Midiendo…'}</span>
          </div>
          <div style={{margin: '14px 14px 0', height: 600, borderRadius: 18, background: 'linear-gradient(#3a3f4a, #23262d)', position: 'relative', overflow: 'hidden'}}>
            <svg width={414} height={600} viewBox="-230 -260 460 600">
              <IsoBox x={0} y={0} z={0} dx={3} dy={2} dz={1.75} s={s} color="#c79a62" />
              <IsoBox x={0} y={0} z={0} dx={3} dy={2} dz={1.75} s={s} color={CYAN} wire opacity={g} />
              {dims.map((d) => (
                <g key={d.t} opacity={g}>
                  <line x1={d.a.X} y1={d.a.Y} x2={d.a.X + (d.b.X - d.a.X) * g} y2={d.a.Y + (d.b.Y - d.a.Y) * g} stroke="#fff" strokeWidth={4} strokeDasharray="8 6" />
                  <rect x={(d.a.X + d.b.X) / 2 + d.dx - 46} y={(d.a.Y + d.b.Y) / 2 + d.dy - 22} width={96} height={34} rx={8} fill="#05080a" />
                  <text x={(d.a.X + d.b.X) / 2 + d.dx + 2} y={(d.a.Y + d.b.Y) / 2 + d.dy + 2} fill="#fff" fontSize={22} fontWeight={700} textAnchor="middle">{d.t}</text>
                </g>
              ))}
              {/* marcador de referencia */}
              <g transform="translate(-190,230)">
                <rect width={64} height={64} fill="#fff" />
                {[0, 1, 2, 3].map((i) => [0, 1, 2, 3].map((j) => (random(`m${i}${j}`) > 0.45 ? <rect key={`${i}${j}`} x={8 + i * 12} y={8 + j * 12} width={12} height={12} fill="#000" /> : null)))}
              </g>
            </svg>
            <Sweep at={40} color={CYAN} dur={50} />
            {[[16, 16, 0], [398, 16, 90], [398, 584, 180], [16, 584, 270]].map(([x, y, r]) => (
              <div key={`${x}${y}`} style={{position: 'absolute', left: x - 2, top: y - 2, width: 44, height: 44, borderLeft: `4px solid ${CYAN}`, borderTop: `4px solid ${CYAN}`, transform: `rotate(${r}deg)`, transformOrigin: '2px 2px'}} />
            ))}
          </div>
          <div style={{margin: '16px 16px', display: 'flex', gap: 12, opacity: ok}}>
            {[['Volumen', '0,084 m³'], ['Peso', '12 kg'], ['Apilable', 'Sí']].map(([k, v]) => (
              <div key={k} style={{flex: 1, background: '#1a2428', borderRadius: 14, padding: '12px 14px'}}>
                <div style={{fontSize: 17, opacity: 0.6}}>{k}</div>
                <div style={{fontSize: 21, fontWeight: 800, whiteSpace: 'nowrap'}}>{v}</div>
              </div>
            ))}
          </div>
        </Phone>
      </div>
      <div style={{position: 'absolute', left: 760, top: 240, width: 1000}}>
        <Rise style={{fontSize: 30, letterSpacing: 5, color: CYAN, fontWeight: 700}}>PASO 1 · MIDE CON LA CÁMARA</Rise>
        <Rise at={10} style={{fontSize: 84, fontWeight: 800, lineHeight: 1.08, marginTop: 12}}>
          Apunta el celular a la caja. Listo.
        </Rise>
        <Rise at={36} style={{fontSize: 38, opacity: 0.75, marginTop: 30, lineHeight: 1.35}}>
          Largo, ancho y alto en segundos, sin cinta métrica ni planillas. También carga el pedido desde Excel.
        </Rise>
      </div>
      <DemoTag />
    </Scene>
  );
};

/* ---------- Escena 3: el camión se arma solo ---------- */
const Fill: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const boxes = useMemo(pack, []);
  const order = useMemo(() => paintOrder(boxes), [boxes]);
  const start = 40;
  const perBox = Math.max(1, Math.floor(250 / boxes.length));
  const shown = Math.max(0, Math.min(boxes.length, Math.floor((f - start) / perBox) + 1));
  const vol = boxes.slice(0, shown).reduce((a, b) => a + b.dx * b.dy * b.dz, 0);
  const pct = (vol / (L * W * H)) * 100;
  const kg = vol * 62;
  const trips = pct > 80 ? 4 : 5;
  const s = 58;
  return (
    <Scene dur={dur} bg={BG}>
      <div style={{position: 'absolute', left: 90, top: 60}}>
        <Rise style={{fontSize: 30, letterSpacing: 5, color: CYAN, fontWeight: 700}}>PASO 2 · EL CAMIÓN SE ARMA SOLO</Rise>
        <Rise at={8} style={{fontSize: 64, fontWeight: 800, marginTop: 8}}>
          {boxes.length} bultos, 4 paradas, un solo plan de carga
        </Rise>
      </div>
      <svg width={1250} height={860} viewBox="-640 -330 1250 860" style={{position: 'absolute', left: 20, top: 200, transform: `translateY(${Math.sin(f / 26) * 6}px) scale(${interpolate(f, [0, 360], [0.94, 1.06])})`}}>
        <Truck s={s} shown={shown} boxes={boxes} order={order} frame={f} perBox={perBox} start={start} />
      </svg>
      <div style={{position: 'absolute', right: 90, top: 250, width: 520, display: 'flex', flexDirection: 'column', gap: 22}}>
        <div style={{borderRadius: 24, background: 'rgba(255,255,255,.06)', padding: '24px 30px', border: '1px solid rgba(255,255,255,.12)'}}>
          <div style={{fontSize: 26, opacity: 0.7}}>Volumen usado</div>
          <div style={{fontSize: 96, fontWeight: 800, color: pct > 85 ? '#3ddc84' : '#fff', fontVariantNumeric: 'tabular-nums'}}>{num(pct, 0)} %</div>
          <div style={{height: 16, borderRadius: 8, background: 'rgba(255,255,255,.1)'}}>
            <div style={{width: `${pct}%`, height: '100%', borderRadius: 8, background: pct > 85 ? '#3ddc84' : CYAN}} />
          </div>
        </div>
        <div style={{display: 'flex', gap: 22}}>
          <div style={{flex: 1, borderRadius: 24, background: 'rgba(255,255,255,.06)', padding: '22px 26px', border: '1px solid rgba(255,255,255,.12)'}}>
            <div style={{fontSize: 24, opacity: 0.7}}>Peso cargado</div>
            <div style={{fontSize: 50, fontWeight: 800, fontVariantNumeric: 'tabular-nums'}}>{num(kg, 0)} kg</div>
          </div>
          <div style={{flex: 1, borderRadius: 24, background: trips === 4 ? 'rgba(61,220,132,.14)' : 'rgba(255,255,255,.06)', padding: '22px 26px', border: `1px solid ${trips === 4 ? '#3ddc84' : 'rgba(255,255,255,.12)'}`}}>
            <div style={{fontSize: 24, opacity: 0.7}}>Viajes para el pedido</div>
            <div style={{fontSize: 50, fontWeight: 800}}>
              {trips === 4 && <span style={{textDecoration: 'line-through', opacity: 0.4, marginRight: 14}}>5</span>}
              <span style={{color: trips === 4 ? '#3ddc84' : '#fff'}}>{trips}</span>
            </div>
          </div>
        </div>
        <div style={{display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 6}}>
          {STOPS.map((c, i) => (
            <div key={c} style={{display: 'flex', alignItems: 'center', gap: 10, fontSize: 24}}>
              <div style={{width: 22, height: 22, borderRadius: 6, background: c}} />
              Parada {i + 1}
            </div>
          ))}
        </div>
      </div>
      <DemoTag />
    </Scene>
  );
};

/* ---------- Escena 4: ejes y guía por voz ---------- */
const Guide: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const boxes = useMemo(pack, []);
  const order = useMemo(() => paintOrder(boxes), [boxes]);
  const a = interpolate(f, [20, 60], [0, 1], clamp);
  const axles = [
    ['Eje delantero', 5.8, 7],
    ['Eje trasero', 9.6, 11],
  ] as const;
  const stop = f < 110 ? 3 : 2;
  return (
    <Scene dur={dur} bg={BG}>
      <svg width={1100} height={760} viewBox="-640 -330 1250 860" style={{position: 'absolute', left: 30, top: 250}}>
        <Truck s={58} shown={boxes.length} boxes={boxes} order={order} frame={999} perBox={1} start={0} highlightStop={stop} />
      </svg>
      <div style={{position: 'absolute', left: 90, top: 60}}>
        <Rise style={{fontSize: 30, letterSpacing: 5, color: CYAN, fontWeight: 700}}>PASO 3 · CARGA GUIADA</Rise>
        <Rise at={8} style={{fontSize: 64, fontWeight: 800, marginTop: 8}}>Peso por eje en regla y orden de descarga</Rise>
      </div>
      <div style={{position: 'absolute', right: 90, top: 250, width: 640, display: 'flex', flexDirection: 'column', gap: 26}}>
        {axles.map(([n, v, max]) => (
          <div key={n} style={{borderRadius: 22, background: 'rgba(255,255,255,.06)', padding: '22px 28px', border: '1px solid rgba(255,255,255,.12)'}}>
            <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 28}}>
              <span>{n}</span>
              <span style={{fontWeight: 800}}>{num(v * a, 1)} t <span style={{opacity: 0.5, fontWeight: 400}}>/ {max} t</span></span>
            </div>
            <div style={{height: 18, borderRadius: 9, background: 'rgba(255,255,255,.1)', marginTop: 14, position: 'relative'}}>
              <div style={{width: `${(v / max) * 100 * a}%`, height: '100%', borderRadius: 9, background: '#3ddc84'}} />
            </div>
            <div style={{fontSize: 22, color: '#3ddc84', marginTop: 10, opacity: a}}>✔ Dentro del límite configurado</div>
          </div>
        ))}
        <div style={{borderRadius: 26, background: '#fff', color: '#10141c', padding: '26px 30px', display: 'flex', gap: 22, alignItems: 'center', opacity: interpolate(f, [60, 75], [0, 1], clamp)}}>
          <div style={{display: 'flex', gap: 5, alignItems: 'center', height: 60}}>
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} style={{width: 8, borderRadius: 4, background: ORANGE, height: 16 + 40 * Math.abs(Math.sin((f + i * 5) / 5))}} />
            ))}
          </div>
          <div style={{fontSize: 30, fontWeight: 700, lineHeight: 1.25}}>
            {stop === 3 ? '«Primero la parada 4: al fondo, contra la cabina.»' : '«Ahora la parada 3: segunda fila, las pesadas abajo.»'}
          </div>
        </div>
      </div>
      <DemoTag />
    </Scene>
  );
};

/* ---------- Escena 5: ahorro ---------- */
const Savings: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <Scene dur={dur} bg={BG}>
      <AbsoluteFill style={{justifyContent: 'center', padding: '0 150px'}}>
        <Rise style={{fontSize: 30, letterSpacing: 5, color: ORANGE, fontWeight: 700}}>EL MISMO PEDIDO</Rise>
        <div style={{display: 'flex', gap: 22, marginTop: 34, alignItems: 'flex-end'}}>
          {[0, 1, 2, 3, 4].map((i) => {
            const s = spring({frame: f - 10 - i * 6, fps, config: {damping: 14}});
            const gone = i === 4 ? interpolate(f, [70, 90], [1, 0.15], clamp) : 1;
            return (
              <div key={i} style={{transform: `scale(${s})`, opacity: gone, position: 'relative'}}>
                <svg width={230} height={130} viewBox="0 0 230 130">
                  <rect x={4} y={10} width={150} height={84} rx={8} fill={i === 4 ? '#55607a' : CYAN} />
                  <path d="M158 34 h44 l22 30 v30 h-66 z" fill="#e8ecf4" />
                  <circle cx={46} cy={102} r={20} fill="#11141b" stroke="#3b4458" strokeWidth={6} />
                  <circle cx={186} cy={102} r={20} fill="#11141b" stroke="#3b4458" strokeWidth={6} />
                </svg>
                {i === 4 && <div style={{position: 'absolute', left: 0, top: 46, width: 230, height: 8, background: ORANGE, transform: 'rotate(-18deg)', opacity: interpolate(f, [70, 84], [0, 1], clamp)}} />}
              </div>
            );
          })}
        </div>
        <Rise at={90} style={{fontSize: 110, fontWeight: 800, marginTop: 40, lineHeight: 1.05}}>
          De 5 viajes a <span style={{color: '#3ddc84'}}>4.</span>
        </Rise>
        <Rise at={108} style={{fontSize: 44, opacity: 0.8, marginTop: 16}}>
          Un viaje menos de diésel, chofer y peaje, sin comprar ni un sensor.
        </Rise>
      </AbsoluteFill>
      <DemoTag />
    </Scene>
  );
};

/* ---------- Escena 6: cierre ---------- */
const Close: React.FC<{dur: number}> = ({dur}) => (
  <Scene dur={dur} bg={BG}>
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', textAlign: 'center'}}>
      <Rise style={{display: 'flex', alignItems: 'center', gap: 30}}>
        <svg width={130} height={130} viewBox="-70 -80 140 140">
          <IsoBox x={0} y={0} z={0} dx={1} dy={1} dz={1} s={56} color={ORANGE} />
        </svg>
        <div style={{fontSize: 130, fontWeight: 800, letterSpacing: -3}}>CuboCarga</div>
      </Rise>
      <Rise at={18} style={{fontSize: 52, marginTop: 26, fontWeight: 600}}>Llena cada camión como un Tetris perfecto.</Rise>
      <Rise at={40} style={{fontSize: 34, marginTop: 40, color: CYAN, letterSpacing: 2}}>
        Mide con la cámara · Arma en 3D · Carga guiada por voz
      </Rise>
    </AbsoluteFill>
    <Sweep at={8} color={ORANGE} />
  </Scene>
);

export const CuboCarga: React.FC = () => (
  <AbsoluteFill style={{background: '#0a0d14'}}>
    <Sequence from={0} durationInFrames={215}>
      <Hook dur={215} />
      <Sequence from={8}><Audio src={staticFile('c1.mp3')} /></Sequence>
    </Sequence>
    <Sequence from={215} durationInFrames={221}>
      <ScanBox dur={221} />
      <Sequence from={8}><Audio src={staticFile('c2.mp3')} /></Sequence>
    </Sequence>
    <Sequence from={436} durationInFrames={360}>
      <Fill dur={360} />
      <Sequence from={8}><Audio src={staticFile('c3.mp3')} /></Sequence>
    </Sequence>
    <Sequence from={796} durationInFrames={190}>
      <Guide dur={190} />
      <Sequence from={8}><Audio src={staticFile('c4.mp3')} /></Sequence>
    </Sequence>
    <Sequence from={986} durationInFrames={130}>
      <Savings dur={130} />
      <Sequence from={8}><Audio src={staticFile('c5.mp3')} /></Sequence>
    </Sequence>
    <Sequence from={1116} durationInFrames={165}>
      <Close dur={165} />
      <Sequence from={8}><Audio src={staticFile('c6.mp3')} /></Sequence>
    </Sequence>
  </AbsoluteFill>
);
