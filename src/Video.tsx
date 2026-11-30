import React from 'react';
import {AbsoluteFill, Html5Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {EscenaView, FUENTE} from './Escena';
import {agrupar} from './subtitulos';
import {FPS, Props} from './tipos';

const Gancho: React.FC<{g: Props['historia']['gancho']; largo: boolean}> = ({g, largo}) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, 0.4 * FPS], [1.08, 1], {extrapolateRight: 'clamp'}); // en f=0 ya es legible
  const fs = largo ? 96 : 100;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(160deg,#10102a,#06060c)', justifyContent: 'center', alignItems: 'center'}}>
      <AbsoluteFill style={{transform: `scale(${z})`, justifyContent: 'center', alignItems: 'center', flexDirection: 'column', gap: 28}}>
        <div style={{fontFamily: FUENTE, color: '#fff', fontSize: fs, textAlign: 'center', width: largo ? '70%' : '78%', lineHeight: 1.05, textWrap: 'balance', marginTop: largo ? 0 : -260}}>
          {g.frase}
        </div>
        <div style={{fontFamily: FUENTE, color: '#ffd400', fontSize: fs * 1.15, textAlign: 'center', width: largo ? '70%' : '78%', lineHeight: 1.05, textWrap: 'balance'}}>
          {g.remate}
        </div>
        <div style={{fontFamily: FUENTE, color: '#b9b9d0', fontSize: largo ? 44 : 48, textAlign: 'center', width: '70%', marginTop: 20}}>{g.dato}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Cierre: React.FC<{texto: string; largo: boolean}> = ({texto, largo}) => (
  <AbsoluteFill style={{background: 'linear-gradient(160deg,#10102a,#06060c)', justifyContent: 'center', alignItems: 'center'}}>
    <div style={{fontFamily: FUENTE, color: '#fff', fontSize: largo ? 90 : 92, textAlign: 'center', width: largo ? '70%' : '70%', lineHeight: 1.1, textWrap: 'balance', marginTop: largo ? 0 : -260}}>
      {texto}
    </div>
  </AbsoluteFill>
);

const Subtitulos: React.FC<{p: Props; largo: boolean; tGancho: number}> = ({p, largo, tGancho}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const t = f / FPS;
  const grupos = React.useMemo(() => agrupar(p.historia.palabras, largo, p.duracion), [p, largo]);
  const g = grupos.find((x) => t >= x.inicio && t < Math.max(x.fin, x.inicio + 0.05));
  if (!g) return null;
  const enGancho = !largo && t < tGancho; // short: durante el gancho, franja 66–74 % (debajo de la tarjeta)
  const texto = g.texto.toUpperCase();
  // zona segura short: ancho util entre 230 px de cada borde; largo: laterales 6 %
  const ancho = largo ? width * 0.88 : width - 2 * 230;
  const fs = Math.min(largo ? 60 : enGancho ? 80 : 100, ancho / (texto.length * 0.68));
  const estilo: React.CSSProperties = {
    fontFamily: FUENTE,
    fontSize: fs,
    color: g.clave ? '#ffd400' : '#fff',
    WebkitTextStroke: `${Math.round(fs * 0.12)}px #000`,
    paintOrder: 'stroke fill',
    textAlign: 'center',
    whiteSpace: 'nowrap',
    width: ancho,
    lineHeight: 1.1,
  };
  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: (width - ancho) / 2,
          top: largo ? undefined : height * (enGancho ? 0.7 : 0.6),
          bottom: largo ? height * 0.08 : undefined,
          transform: largo ? undefined : 'translateY(-50%)',
          ...estilo,
        }}
      >
        {texto}
      </div>
    </AbsoluteFill>
  );
};

export const VideoHistoria: React.FC<Props> = (p) => {
  const {historia: h, faltan, nombre, duracion} = p;
  const largo = h.formato === 'largo';
  const total = Math.round(duracion * FPS);
  const vel = h.audio.velocidad ?? 1;
  const tGancho = h.gancho.duracion ?? (largo ? 5 : 3);
  const tCierre = largo ? 4 : 2.5;
  const fGancho = Math.round(tGancho * FPS);
  const fCierre = Math.round(tCierre * FPS);

  const voz = h.audio.voz;
  const musica = h.audio.musica && !faltan.includes(h.audio.musica) ? h.audio.musica : undefined;
  const vm = h.audio.volumenMusica ?? 0.15;

  // ducking: la musica baja a 30 % mientras hay voz y sube suave (0,3 s) al callar
  const duck = (t: number) => {
    let d = Infinity;
    for (const w of h.palabras) {
      const dist = t < w.inicio ? w.inicio - t : t > w.fin ? t - w.fin : 0;
      if (dist < d) d = dist;
      if (d === 0) break;
    }
    return interpolate(d, [0, 0.3], [0.3, 1], {extrapolateRight: 'clamp'});
  };

  return (
    <AbsoluteFill style={{background: 'linear-gradient(160deg,#1b2a6b,#0a0a14)'}}>
      {h.escenas.map((e, i) => {
        const ini = Math.round(e.inicio * FPS);
        const fin = i === h.escenas.length - 1 ? total : Math.round(e.fin * FPS);
        return (
          <Sequence key={i} from={ini} durationInFrames={Math.max(1, fin - ini)}>
            <EscenaView e={{...h.escenas[i], fin: fin / FPS}} falta={!!e.archivo && faltan.includes(e.archivo)} largo={largo} />
          </Sequence>
        );
      })}
      {h.escenas.map((e, i) =>
        e.capitulo ? (
          <Sequence key={'c' + i} from={Math.round(e.inicio * FPS) + (i === 0 ? fGancho : 0)} durationInFrames={Math.round(3 * FPS)}>
            <Capitulo texto={e.capitulo} />
          </Sequence>
        ) : null,
      )}
      <Sequence from={0} durationInFrames={fGancho}>
        <Gancho g={h.gancho} largo={largo} />
      </Sequence>
      <Sequence from={Math.max(0, total - fCierre)} durationInFrames={fCierre}>
        <Cierre texto={h.cierre.texto} largo={largo} />
      </Sequence>
      <Subtitulos p={p} largo={largo} tGancho={tGancho} />

      {voz && !faltan.includes(voz) && <Html5Audio src={staticFile(voz)} playbackRate={vel} />}
      {musica && <Html5Audio src={staticFile(musica)} loop volume={(f) => vm * duck(f / FPS)} />}
      {h.sfx
        .filter((s) => !faltan.includes(s.archivo))
        .map((s, i) => (
          <Sequence key={'s' + i} from={Math.round(s.tiempo * FPS)}>
            <Html5Audio src={staticFile(s.archivo)} volume={s.volumen ?? 0.8} />
          </Sequence>
        ))}
      <span style={{display: 'none'}}>{nombre}</span>
    </AbsoluteFill>
  );
};

const Capitulo: React.FC<{texto: string}> = ({texto}) => {
  const f = useCurrentFrame();
  const a = interpolate(f, [0, 12, 78, 90], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}); // 3 s, entrada/salida suaves
  const dx = interpolate(f, [0, 12], [-30, 0], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{opacity: a}}>
      <div style={{position: 'absolute', left: '6%', top: '8%', transform: `translateX(${dx}px)`, background: 'rgba(0,0,0,0.6)', borderRadius: 999, padding: '16px 40px', fontFamily: FUENTE, color: '#fff', fontSize: 48, maxWidth: '60%', whiteSpace: 'nowrap'}}>
        {texto}
      </div>
    </AbsoluteFill>
  );
};
