// Uso: node scripts/normalizar.mjs <historia>   (salidas/<h>/crudo.mp4 -> salidas/<h>/video.mp4)
import path from 'node:path';
import fs from 'node:fs';
import {carpetaSalida, medir, run} from './util.mjs';

// duración exacta del video (loudnorm/AAC añaden hasta 0,1 s de audio)
const durVideo = (f) => run('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=duration', '-of', 'csv=p=0', f]).stdout.trim().replace(/,$/, '');

const nombre = process.argv[2];
if (!nombre) throw new Error('Uso: node scripts/normalizar.mjs <historia>');
const dir = carpetaSalida(nombre);
const entrada = path.join(dir, 'crudo.mp4');
const salida = path.join(dir, 'video.mp4');
if (!fs.existsSync(entrada)) throw new Error(`Falta ${entrada}`);

const antes = medir(entrada);
console.log(`Antes:   ${antes.lufs} LUFS, pico real ${antes.pico} dBTP, LRA ${antes.lra}`);

// Remotion entrega yuvj420p (rango completo): se reconvierte a yuv420p (rango TV, bt709) a la vez.
// Dos pasadas: valores medidos -> normalización lineal exacta. Objetivo -14 LUFS, pico real <= -1,5 dBTP (margen para AAC).
const filtro = `loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=${antes.lufs}:measured_TP=${antes.pico}:measured_LRA=${antes.lra}:measured_thresh=${antes.thresh}:offset=${antes.offset}:linear=true`;
const r = run('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-i', entrada, '-vf', 'scale=in_range=pc:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-r', '30', '-af', filtro, '-ar', '48000', '-t', durVideo(entrada), '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', salida]);
if (r.status !== 0) throw new Error('ffmpeg falló: ' + r.stderr);

const despues = medir(salida);
console.log(`Después: ${despues.lufs} LUFS, pico real ${despues.pico} dBTP, LRA ${despues.lra}`);
const ok = Math.abs(despues.lufs + 14) <= 0.5 && despues.pico <= -1;
console.log(ok ? 'Loudness OK (-14 ±0,5 LUFS, pico ≤ -1 dBTP)' : 'ATENCIÓN: fuera de objetivo');
if (!ok) process.exitCode = 2;
