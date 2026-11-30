import {spawnSync} from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';

export const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, {encoding: 'utf8', maxBuffer: 1 << 28, ...opts});
  if (r.error) throw r.error;
  return r;
}

export function duracion(archivo) {
  const r = run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', archivo]);
  const d = parseFloat(r.stdout);
  if (!(d > 0)) throw new Error(`ffprobe no pudo leer la duración de ${archivo}: ${r.stderr}`);
  return d;
}

export function carpetaSalida(nombre) {
  const d = path.join(RAIZ, 'salidas', nombre);
  fs.mkdirSync(d, {recursive: true});
  return d;
}

export function leerHistoria(nombre) {
  const f = path.join(RAIZ, 'historias', nombre, 'historia.json');
  if (!fs.existsSync(f)) throw new Error(`No existe ${f}`);
  return JSON.parse(fs.readFileSync(f, 'utf8'));
}

/** Mide loudness con ffmpeg loudnorm (pasada de medición). */
export function medir(archivo) {
  const r = run('ffmpeg', ['-hide_banner', '-nostats', '-i', archivo, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-']);
  const m = r.stderr.match(/\{[\s\S]*?\}/);
  if (!m) throw new Error('No se pudo medir loudness:\n' + r.stderr.slice(-500));
  const j = JSON.parse(m[0]);
  return {lufs: parseFloat(j.input_i), pico: parseFloat(j.input_tp), lra: parseFloat(j.input_lra), thresh: j.input_thresh, offset: j.target_offset};
}
