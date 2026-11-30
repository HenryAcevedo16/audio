// Uso: node scripts/contacto.mjs <historia>   -> salidas/<h>/contacto.png (+ frame0.png) y detección de negros
import path from 'node:path';
import {carpetaSalida, duracion, leerHistoria, run} from './util.mjs';

const nombre = process.argv[2];
if (!nombre) throw new Error('Uso: node scripts/contacto.mjs <historia>');
const dir = carpetaSalida(nombre);
const video = path.join(dir, 'video.mp4');
const largo = leerHistoria(nombre).formato === 'largo';
const dur = duracion(video);
const paso = largo ? 5 : 1; // s entre fotogramas
const n = Math.ceil(dur / paso);
const [w, h, cols] = largo ? [384, 216, 4] : [216, 384, 8];
const filas = Math.ceil(n / cols);

const r = run('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-i', video, '-vf', `fps=1/${paso},scale=${w}:${h},tile=${Math.min(cols, n)}x${filas}:padding=4:color=white`, '-frames:v', '1', path.join(dir, 'contacto.png')]);
if (r.status !== 0) throw new Error(r.stderr);
run('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-i', video, '-frames:v', '1', path.join(dir, 'frame0.png')]);

// fotogramas negros (aviso)
const b = run('ffmpeg', ['-hide_banner', '-nostats', '-i', video, '-vf', 'blackdetect=d=0.05:pix_th=0.05', '-an', '-f', 'null', '-']);
const negros = (b.stderr.match(/black_start/g) ?? []).length;
console.log(`Hoja de contacto: ${n} fotogramas (1 cada ${paso} s) -> ${path.join(dir, 'contacto.png')}`);
console.log(`Tramos negros detectados: ${negros}`);
