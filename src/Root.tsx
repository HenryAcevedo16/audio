import React from 'react';
import {Composition} from 'remotion';
import {FPS, medidas, Props} from './tipos';
import {VideoHistoria} from './Video';

const vacio: Props = {
  nombre: '',
  duracion: 1,
  faltan: [],
  historia: {
    titulo: '',
    gancho: {frase: '', remate: '', dato: ''},
    audio: {voz: ''},
    escenas: [],
    palabras: [],
    sfx: [],
    cierre: {texto: ''},
  },
};

export const Root: React.FC = () => (
  <Composition
    id="Historia"
    component={VideoHistoria}
    fps={FPS}
    width={1080}
    height={1920}
    durationInFrames={30}
    defaultProps={vacio}
    calculateMetadata={({props}) => ({
      durationInFrames: Math.max(1, Math.round(props.duracion * FPS)),
      ...medidas(props.historia.formato),
    })}
  />
);
