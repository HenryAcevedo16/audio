// Uso: node cortar.mjs "video.mp4" clips.txt
// clips.txt: una línea por clip -> inicio duración nombre   (ej: 1:23:45 5 colter_nieve)
// Salida: carpeta clips/ en 1080p 30 fps, sin audio.
import { spawnSync } from "node:child_process";
import { readFileSync, mkdirSync } from "node:fs";
const [video, lista] = process.argv.slice(2);
if (!video || !lista) { console.error('Uso: node cortar.mjs "video.mp4" clips.txt'); process.exit(1); }
mkdirSync("clips", { recursive: true });
for (const l of readFileSync(lista, "utf8").split(/\r?\n/).filter(x => x.trim() && !x.startsWith("#"))) {
  const [ini, dur, nombre] = l.trim().split(/\s+/);
  console.log(`-> ${nombre}`);
  spawnSync("ffmpeg", ["-hide_banner", "-y", "-ss", ini, "-i", video, "-t", dur, "-an",
    "-vf", "scale=1920:1080,fps=30", "-c:v", "libx264", "-crf", "18", "-preset", "veryfast", `clips/${nombre}.mp4`], { stdio: "inherit" });
}
