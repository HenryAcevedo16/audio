// Uso: npm run render -- <historia>
// historias/<h>/historia.json -> salidas/<h>/video.mp4 (normalizado a -14 LUFS) + contacto.png + capitulos.txt
import path from 'node:path';
import fs from 'node:fs';
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import {RAIZ, carpetaSalida, duracion, leerHistoria, run} from './util.mjs';

const nombre = process.argv[2];
if (!nombre) throw new Error('Uso: npm run render -- <historia>');
const historia = leerHistoria(nombre);
const base = path.join(RAIZ, 'historias', nombre);
const largo = historia.formato === 'largo';

// --- validación mínima ---
for (const k of ['titulo', 'gancho', 'audio', 'escenas', 'palabras', 'cierre'])
  if (!historia[k]) throw new Error(`historia.json: falta "${k}"`);
historia.sfx ??= [];
if (!fs.existsSync(path.join(base, historia.audio.voz))) throw new Error(`Falta la voz: ${historia.audio.voz}`);

// --- archivos ausentes: marcador FALTA, nunca se rompe el render ---
const refs = [
  ...historia.escenas.filter((e) => e.tipo !== 'tarjeta' && e.archivo).map((e) => e.archivo),
  ...historia.sfx.map((s) => s.archivo),
  ...(historia.audio.musica ? [historia.audio.musica] : []),
];
const faltan = [...new Set(refs.filter((f) => !fs.existsSync(path.join(base, f))))];
faltan.forEach((f) => console.warn(`AVISO: falta ${f} (se muestra marcador / se omite)`));

// --- duración ---
const vel = historia.audio.velocidad ?? 1;
const dur = duracion(path.join(base, historia.audio.voz)) / vel;
if (vel !== 1) console.warn(`AVISO: audio.velocidad=${vel}. Los tiempos de palabras/escenas/sfx deben coincidir con el audio YA acelerado (video = voz / velocidad). Lo habitual es velocidad 1.`);
console.log(`Historia "${historia.titulo}" [${largo ? 'largo 1920x1080' : 'short 1080x1920'}] ${dur.toFixed(2)} s (voz x${vel})`);
if (!largo && (dur < 40 || dur > 60) && !nombre.startsWith('_')) console.warn(`AVISO: un short debe durar 40–60 s (dura ${dur.toFixed(1)} s)`);
const maxClip = largo ? 8 : 5;
historia.escenas.forEach((e, i) => {
  if (e.tipo === 'clip' && e.fin - e.inicio > maxClip && !e.texto)
    console.warn(`AVISO: escena ${i + 1} (clip) dura más de ${maxClip} s; añade "texto" para el gráfico intermedio`);
});

const out = carpetaSalida(nombre);

// --- capítulos (para la descripción de YouTube) ---
if (largo) {
  const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const caps = historia.escenas.filter((e) => e.capitulo).map((e) => ({tiempo: e.inicio, nombre: e.capitulo}));
  if (!caps.length || caps[0].tiempo > 0) caps.unshift({tiempo: 0, nombre: 'Inicio'});
  fs.writeFileSync(path.join(out, 'capitulos.json'), JSON.stringify(caps, null, 2));
  fs.writeFileSync(path.join(out, 'capitulos.txt'), caps.map((c) => `${mmss(c.tiempo)} ${c.nombre}`).join('\n') + '\n');
}

// --- Chrome local (evita descargar chrome-headless-shell) ---
const candidatos = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].filter(Boolean);
const browserExecutable = candidatos.find((c) => fs.existsSync(c));
if (!browserExecutable) throw new Error('No se encontró Chrome/Edge local; define CHROME_PATH');

console.log('Empaquetando…');
const serveUrl = await bundle({entryPoint: path.join(RAIZ, 'src', 'index.ts'), publicDir: base});
const inputProps = {nombre, historia, duracion: dur, faltan};
const comp = await selectComposition({serveUrl, id: 'Historia', inputProps, browserExecutable, chromeMode: 'chrome-for-testing'});

const crudo = path.join(out, 'crudo.mp4');
let ult = -1;
await renderMedia({
  composition: comp,
  serveUrl,
  codec: 'h264',
  pixelFormat: 'yuv420p',
  audioCodec: 'aac',
  crf: 18,
  jpegQuality: 95,
  outputLocation: crudo,
  inputProps,
  concurrency: 2,
  browserExecutable,
  chromeMode: 'chrome-for-testing',
  onProgress: ({progress}) => {
    const p = Math.floor(progress * 10) * 10;
    if (p !== ult) { ult = p; console.log(`Render ${p}%`); }
  },
});

for (const s of ['normalizar', 'contacto']) {
  const r = run(process.execPath, [path.join(RAIZ, 'scripts', `${s}.mjs`), nombre], {stdio: 'inherit', encoding: undefined});
  if (r.status !== 0 && s === 'contacto') process.exitCode = r.status;
}
console.log(`Listo: ${path.join(out, 'video.mp4')}`);
