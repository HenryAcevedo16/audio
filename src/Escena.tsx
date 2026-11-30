import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Escena, FPS, Overlay} from './tipos';

export const FUENTE = '"Arial Black", Impact, Arial, sans-serif';

const Falta: React.FC<{nombre: string}> = ({nombre}) => (
  <AbsoluteFill
    style={{
      background: 'repeating-linear-gradient(45deg,#5a0f0f,#5a0f0f 40px,#7a1818 40px,#7a1818 80px)',
      justifyContent: 'center',
      alignItems: 'center',
    }}
  >
    <div style={{fontFamily: FUENTE, color: '#fff', fontSize: 64, textAlign: 'center', padding: '0 12%', wordBreak: 'break-all'}}>
      FALTA: {nombre}
    </div>
  </AbsoluteFill>
);

const Tarjeta: React.FC<{texto?: string; cifra?: string; color?: string; largo: boolean}> = ({texto, cifra, color, largo}) => (
  <AbsoluteFill style={{background: `linear-gradient(160deg, ${color ?? '#1b2a6b'}, #0a0a14)`}}>
    {/* short: contenido entre 12 % y 55 % del alto, por encima de los subtitulos (60 %) */}
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: largo ? 0 : '12%',
        bottom: largo ? 0 : '45%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 30,
      }}
    >
      {cifra && <div style={{fontFamily: FUENTE, color: '#ffd400', fontSize: largo ? 260 : 220, lineHeight: 1}}>{cifra}</div>}
      {texto && (
        <div style={{fontFamily: FUENTE, color: '#fff', fontSize: largo ? 84 : 88, textAlign: 'center', width: largo ? '70%' : '64%', lineHeight: 1.1, textWrap: 'balance'}}>
          {texto}
        </div>
      )}
    </div>
  </AbsoluteFill>
);

const Medio: React.FC<{e: Escena; falta: boolean; largo: boolean}> = ({e, falta, largo}) => {
  if (e.tipo === 'tarjeta') return <Tarjeta texto={e.texto} cifra={e.cifra} color={e.color} largo={largo} />;
  if (!e.archivo || falta) return <Falta nombre={e.archivo ?? '(sin archivo)'} />;
  if (e.tipo === 'clip')
    return (
      <OffthreadVideo
        src={staticFile(e.archivo)}
        muted
        startFrom={Math.round((e.recorteInicio ?? 0) * FPS)}
        style={{width: '100%', height: '100%', objectFit: 'cover'}}
      />
    );
  return (
    <AbsoluteFill>
      <Img src={staticFile(e.archivo)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(40px) brightness(0.5)'}} />
      <Img src={staticFile(e.archivo)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain'}} />
    </AbsoluteFill>
  );
};

const Circulo: React.FC<{o: Overlay}> = ({o}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const p = spring({frame: f, fps: FPS, config: {damping: 14}, durationInFrames: 14});
  const r = Math.min(width, height) * 0.12;
  const len = 2 * Math.PI * r;
  return (
    <svg width={width} height={height} style={{position: 'absolute', inset: 0}}>
      <circle
        cx={(o.x ?? 0.5) * width}
        cy={(o.y ?? 0.5) * height}
        r={r}
        fill="none"
        stroke="#ff1e1e"
        strokeWidth={14}
        strokeLinecap="round"
        strokeDasharray={len}
        strokeDashoffset={len * (1 - p)}
      />
    </svg>
  );
};

const Flecha: React.FC<{o: Overlay}> = ({o}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const p = spring({frame: f, fps: FPS, config: {damping: 12}, durationInFrames: 12});
  const bob = Math.sin(f / 4) * 10;
  const s = Math.min(width, height) * 0.2;
  return (
    <div
      style={{
        position: 'absolute',
        left: (o.x ?? 0.5) * width,
        top: (o.y ?? 0.5) * height,
        transform: `translate(-50%,-100%) rotate(${(o.angulo ?? 90) - 90}deg) translateY(${bob - (1 - p) * 60}px)`,
        transformOrigin: '50% 100%',
        opacity: p,
      }}
    >
      <svg width={s} height={s} viewBox="0 0 100 100">
        <path d="M50 96 L14 52 H38 V6 H62 V52 H86 Z" fill="#ff1e1e" stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
      </svg>
    </div>
  );
};

const Contador: React.FC<{o: Overlay; largo: boolean}> = ({o, largo}) => {
  const f = useCurrentFrame();
  const {height, width} = useVideoConfig();
  const v = interpolate(f, [0, FPS * 1.2], [0, o.valor ?? 0], {extrapolateRight: 'clamp'});
  const pop = spring({frame: f, fps: FPS, config: {damping: 10}, durationInFrames: 12});
  return (
    <div
      style={{
        position: 'absolute',
        left: (o.x ?? 0.5) * width,
        top: (o.y ?? (largo ? 0.27 : 0.2)) * height,
        transform: `translate(-50%,-50%) scale(${0.6 + 0.4 * pop})`,
        fontFamily: FUENTE,
        fontSize: largo ? 220 : 190,
        color: '#ffd400',
        WebkitTextStroke: '10px #000',
        paintOrder: 'stroke fill',
        whiteSpace: 'nowrap',
      }}
    >
      {o.prefijo}
      {Math.round(v).toLocaleString('es-ES')}
      {o.sufijo}
    </div>
  );
};

/** Escena completa: medio con zoom alterno por planos + overlays + tarjeta intermedia en clips largos. */
export const EscenaView: React.FC<{e: Escena; falta: boolean; largo: boolean}> = ({e, falta, largo}) => {
  const f = useCurrentFrame();
  const total = Math.round((e.fin - e.inicio) * FPS);
  const ritmo = Math.round((largo ? 4.5 : 2) * FPS);
  const [zmin, zmax] = largo ? [1.05, 1.15] : [1.12, 1.2];
  const i = Math.floor(f / ritmo);
  const p = (f % ritmo) / ritmo;
  const z = i % 2 === 0 ? zmin + (zmax - zmin) * p : zmax - (zmax - zmin) * p;
  const dx = i % 2 === 0 ? -1 : 1;

  // ningun clip mas de max s seguido sin grafico: tarjeta de 0,8 s cada max s
  const maxClip = Math.round((largo ? 8 : 5) * FPS);
  const inter = Math.round(0.8 * FPS);
  const enInter = e.tipo === 'clip' && f >= maxClip && f % maxClip < inter && f + 1 <= total;

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${z}) translateX(${dx * 0.6}%)`, filter: e.bn ? 'grayscale(1)' : undefined}}>
        {enInter ? (
          <Tarjeta texto={e.texto ?? '···'} color="#222a55" largo={largo} />
        ) : (
          <Medio e={e} falta={falta} largo={largo} />
        )}
        {(e.overlays ?? []).map((o, k) => {
          const a = Math.round((o.inicio ?? 0) * FPS);
          const b = o.fin !== undefined ? Math.round(o.fin * FPS) : total;
          if (f < a || f >= b) return null;
          return (
            <AbsoluteFill key={k}>
              <Local desde={a}>
                {o.tipo === 'circulo' ? <Circulo o={o} /> : o.tipo === 'flecha' ? <Flecha o={o} /> : <Contador o={o} largo={largo} />}
              </Local>
            </AbsoluteFill>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

import {Sequence} from 'remotion';
const Local: React.FC<{desde: number; children: React.ReactNode}> = ({desde, children}) => (
  <Sequence from={desde} layout="none">
    {children}
  </Sequence>
);
