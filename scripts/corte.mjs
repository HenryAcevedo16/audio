// Uso: node scripts/corte.mjs <historia> <inicio> <fin> [--fondo=desenfocado|recorte]
// Saca de un largo un fragmento de 15-90 s en 9:16 (Facebook Reels).
import path from 'node:path';
import fs from 'node:fs';
import {carpetaSalida, duracion, run} from './util.mjs';

const [nombre, ini, fin, ...flags] = process.argv.slice(2);
if (!nombre || ini === undefined || fin === undefined) throw new Error('Uso: node scripts/corte.mjs <historia> <inicio> <fin> [--fondo=desenfocado|recorte]');
const fondo = (flags.find((f) => f.startsWith('--fondo=')) ?? '--fondo=desenfocado').split('=')[1];
const a = parseFloat(ini), b = parseFloat(fin), len = b - a;
if (!(a >= 0) || !(len >= 15 && len <= 90)) throw new Error(`El fragmento debe durar 15-90 s (pediste ${len.toFixed(1)} s)`);
if (!['desenfocado', 'recorte'].includes(fondo)) throw new Error('--fondo debe ser desenfocado o recorte');
const dir = carpetaSalida(nombre);
const video = path.join(dir, 'video.mp4');
if (!fs.existsSync(video)) throw new Error(`Falta ${video}: renderiza primero`);
if (b > duracion(video) + 0.05) throw new Error('El fin supera la duración del video');

const vf = fondo === 'recorte'
  ? 'crop=ih*9/16:ih,scale=1080:1920,setsar=1'
  : '[0:v]split[a][b];[a]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=30:5[f];[b]scale=1080:-2[v];[f][v]overlay=(W-w)/2:(H-h)/2,setsar=1';
const salida = path.join(dir, `corte_${a}-${b}.mp4`);
const args = ['-y', '-hide_banner', '-loglevel', 'error', '-ss', String(a), '-t', String(len), '-i', video,
  ...(fondo === 'recorte' ? ['-vf', vf] : ['-filter_complex', vf]),
  '-r', '30', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', salida];
const r = run('ffmpeg', args);
if (r.status !== 0) throw new Error(r.stderr);
console.log('Corte:', salida, `(${len.toFixed(1)} s, fondo ${fondo})`);
