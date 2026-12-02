// Genera narración con la API de Fish Audio a partir de un archivo de bloques.
// Uso:  node generar-voz.mjs PARTE1_EN_BLOQUES_500.txt salida/parte1
// Requiere: Node 18+, ffmpeg en el PATH, y un archivo .env con:
//   FISH_API_KEY=tu_clave
//   FISH_VOICE_ID=id_de_la_voz
// Opcionales en .env: FISH_MODEL (por defecto s2.1-pro-free), FISH_SPEED (1.15), FISH_TEMP (0.6), PAUSA_SEG (0.35)

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

// --- leer .env sin dependencias ---
if (fs.existsSync(".env")) {
  for (const linea of fs.readFileSync(".env", "utf8").split(/\r?\n/)) {
    const m = linea.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const KEY = process.env.FISH_API_KEY;
const VOICE = process.env.FISH_VOICE_ID;
const MODEL = process.env.FISH_MODEL || "s2.1-pro-free";
const SPEED = Number(process.env.FISH_SPEED || 1.15);
const TEMP = Number(process.env.FISH_TEMP || 0.6);
const PAUSA = Number(process.env.PAUSA_SEG || 0.3);
const SIN_ETIQUETAS = process.env.SIN_ETIQUETAS === "1"; // quita [serious], [calm]... antes de enviar
const REP = Number(process.env.FISH_REP || 1.2);        // repetition_penalty

// Diccionario de pronunciación (opcional): pronunciacion.json {"Dutch":"Dach", ...}
// Se aplica solo al enviar el texto a la voz; el guion no se modifica.
let DIC = {};
try { DIC = JSON.parse(fs.readFileSync("pronunciacion.json", "utf8")); } catch {}
const pronunciar = (t) => Object.entries(DIC).filter(([k]) => !k.startsWith("_")).reduce((x, [k, v]) => x.replace(new RegExp(`\\b${k}\\b`, "g"), v), t);

// Recorta el silencio del inicio y del final de cada bloque (arranque más rápido, menos aire).
// RECORTE=0 en el .env lo desactiva. El umbral se puede cambiar con RECORTE_DB (por defecto -45).
const DB = process.env.RECORTE_DB || "-45";
const RECORTE = process.env.RECORTE === "0" ? "anull"
  : `silenceremove=start_periods=1:start_threshold=${DB}dB:start_silence=0.04,areverse,silenceremove=start_periods=1:start_threshold=${DB}dB:start_silence=0.08,areverse`;

const [entrada, salidaBase] = process.argv.slice(2);
if (!entrada || !salidaBase) {
  console.error("Uso: node generar-voz.mjs <guion.txt> <carpeta/prefijo_salida>");
  process.exit(1);
}
if (!KEY || !VOICE) {
  console.error("Falta FISH_API_KEY o FISH_VOICE_ID en el archivo .env");
  process.exit(1);
}

// --- leer bloques: "=== PARTE 01 (..) ===" seguido del texto ---
const crudo = fs.readFileSync(entrada, "utf8");
const limpiar = (t) => (SIN_ETIQUETAS ? t.replace(/\[[^\]]+\]\s*/g, "") : t).trim();
let bloques = [...crudo.matchAll(/===\s*PARTE\s*(\d+)[^\n]*===\s*\n([\s\S]*?)(?=\n===\s*PARTE|\s*$)/g)]
  .map((m) => ({ n: m[1], texto: limpiar(m[2]), pausa: Number((m[0].match(/pausa=([\d.]+)/) || [])[1] || PAUSA), vel: Number((m[0].match(/vel=([\d.]+)/) || [])[1] || SPEED) }))
  .filter((b) => b.texto);
if (bloques.length === 0) {
  // Texto plano, sin cabeceras: un bloque por párrafo (línea en blanco = punto y aparte).
  // Si un párrafo pasa de MAX_CHARS se corta por frases. Las pausas salen de PAUSA_SEG.
  const MAX = Number(process.env.MAX_CHARS || 450);
  const trozos = [];
  for (const par of crudo.split(/\n\s*\n/).map((p) => limpiar(p.replace(/\s*\n\s*/g, " "))).filter(Boolean)) {
    if (par.length <= MAX) { trozos.push(par); continue; }
    let actual = "";
    for (const fr of par.match(/[^.!?…]+[.!?…]+\s*|[^.!?…]+$/g) || [par]) {
      if ((actual + fr).length > MAX && actual) { trozos.push(actual.trim()); actual = ""; }
      actual += fr;
    }
    if (actual.trim()) trozos.push(actual.trim());
  }
  bloques = trozos.map((texto, i) => ({ n: String(i + 1).padStart(2, "0"), texto, pausa: PAUSA, vel: SPEED }));
}
// Un pedido a la voz por párrafo (POR_PARRAFO=0 lo desactiva): los textos cortos salen más
// estables y sin palabras de más. La pausa de la parte se aplica tras su último párrafo.
if (process.env.POR_PARRAFO !== "0") {
  bloques = bloques.flatMap((b) => {
    const ps = b.texto.split(/\n+/).map((p) => p.trim()).filter(Boolean);
    return ps.map((texto, i) => ({ n: ps.length > 1 ? `${b.n}_${i + 1}` : b.n, texto, pausa: i < ps.length - 1 ? PAUSA : b.pausa, vel: b.vel }));
  });
}
if (bloques.length === 0) {
  console.error("El archivo está vacío: " + entrada);
  process.exit(1);
}
if (process.env.DRY_RUN === "1") {
  bloques.forEach((b) => console.log(`[${b.n}] pausa=${b.pausa} vel=${b.vel} (${b.texto.length} car) ${b.texto.slice(0, 70)}`));
  process.exit(0);
}

const carpeta = path.dirname(salidaBase);
fs.mkdirSync(carpeta, { recursive: true });
const tmp = path.join(carpeta, "_bloques");
fs.mkdirSync(tmp, { recursive: true });

async function generar(texto, destino, vel = SPEED, intento = 1) {
  const r = await fetch("https://api.fish.audio/v1/tts", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${KEY}`,
      "Content-Type": "application/json",
      model: MODEL,
    },
    body: JSON.stringify({
      text: pronunciar(texto),
      reference_id: VOICE,
      temperature: TEMP,
      top_p: 0.7,
      prosody: { speed: vel, volume: 0, normalize_loudness: true },
      chunk_length: 300,
      normalize: true,
      format: "wav",
      sample_rate: 44100,
      latency: "normal",
      repetition_penalty: REP,
      condition_on_previous_chunks: true,
    }),
  });
  if (r.status === 429 && intento <= 5) {
    const espera = 2 ** intento * 1000; // reintento con espera creciente
    console.log(`  límite alcanzado, reintento en ${espera / 1000}s...`);
    await new Promise((ok) => setTimeout(ok, espera));
    return generar(texto, destino, vel, intento + 1);
  }
  if (!r.ok) {
    throw new Error(`Error ${r.status}: ${(await r.text()).slice(0, 300)}`);
  }
  // La API entrega el WAV sin la longitud en la cabecera; ffmpeg lo reescribe limpio.
  const crudo = destino + ".raw";
  fs.writeFileSync(crudo, Buffer.from(await r.arrayBuffer()));
  const limpio = spawnSync("ffmpeg", ["-y", "-v", "error", "-i", crudo, "-af", RECORTE, "-ar", "44100", "-ac", "1", destino]);
  if (limpio.status !== 0 || !fs.existsSync(destino) || fs.statSync(destino).size < 1000) {
    throw new Error("No pude leer el audio recibido. ¿ffmpeg está instalado y en el PATH?");
  }
  fs.unlinkSync(crudo);
}

const archivos = [];
for (const b of bloques) {
  const destino = path.join(tmp, `parte_${b.n}.wav`);
  if (fs.existsSync(destino) && fs.statSync(destino).size > 1000) {
    console.log(`PARTE ${b.n}: ya existe, la salto (borra el archivo para regenerar)`);
  } else {
    console.log(`PARTE ${b.n}: generando (${b.texto.length} caracteres)...`);
    await generar(b.texto, destino, b.vel);
  }
  archivos.push(destino);
}

// --- silencio entre bloques y unión con ffmpeg ---
const duraciones = [...new Set(bloques.map((b) => b.pausa))];
const silencios = {};
for (const d of duraciones) {
  const f = path.join(tmp, `silencio_${d}.wav`);
  spawnSync("ffmpeg", ["-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", String(d), f], { stdio: "ignore" });
  silencios[d] = f;
}
const ruta = (f) => `file '${path.resolve(f).replace(/\\/g, "/")}'`;
const lista = path.join(tmp, "lista.txt");
fs.writeFileSync(
  lista,
  archivos.map((a, i) => ruta(a) + (i < archivos.length - 1 ? "\n" + ruta(silencios[bloques[i].pausa]) : "")).join("\n")
);

const final = salidaBase + ".wav";
const u = spawnSync("ffmpeg", ["-y", "-f", "concat", "-safe", "0", "-i", lista, "-ar", "48000", "-ac", "1", final], { stdio: "inherit" });
if (u.status !== 0) {
  console.error("ffmpeg no pudo unir los audios. ¿Está instalado y en el PATH? Los bloques sueltos están en " + tmp);
  process.exit(1);
}
console.log("Listo: " + final);
