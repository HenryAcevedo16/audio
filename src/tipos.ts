export const FPS = 30;

export type Palabra = {texto: string; inicio: number; fin: number; clave?: boolean};

export type Overlay = {
  tipo: 'circulo' | 'flecha' | 'contador';
  x?: number; // 0-1 del ancho del fotograma
  y?: number; // 0-1 del alto del fotograma
  angulo?: number; // grados; flecha: direccion hacia la que apunta (90 = abajo)
  valor?: number; // contador: cifra final
  prefijo?: string;
  sufijo?: string;
  inicio?: number; // s relativos al inicio de la escena
  fin?: number;
};

export type Escena = {
  tipo: 'clip' | 'captura' | 'tarjeta';
  inicio: number; // s en el video final
  fin: number;
  archivo?: string; // relativo a historias/<nombre>/
  recorteInicio?: number; // s dentro del clip
  texto?: string;
  cifra?: string;
  color?: string;
  bn?: boolean;
  capitulo?: string;
  overlays?: Overlay[];
};

export type Historia = {
  titulo: string;
  formato?: 'short' | 'largo';
  gancho: {frase: string; remate: string; dato: string; duracion?: number};
  audio: {voz: string; velocidad?: number; musica?: string; volumenMusica?: number};
  escenas: Escena[];
  palabras: Palabra[];
  sfx: {archivo: string; tiempo: number; volumen?: number}[];
  cierre: {texto: string};
};

export type Props = {
  nombre: string;
  historia: Historia;
  duracion: number; // s del video final (audio / velocidad)
  faltan: string[]; // archivos referenciados que no existen
};

export const medidas = (f?: string) =>
  f === 'largo' ? {width: 1920, height: 1080} : {width: 1080, height: 1920};
