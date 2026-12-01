// Uso: node hojas.mjs "C:\ruta\gameplay.mp4" [segundos_entre_fotogramas=30]
// Crea la carpeta hojas/ con hojas de contacto (6x5 = 30 fotogramas c/u).
// La hoja N empieza en (N-1)*30*paso segundos; el fotograma i (izq->der, arriba->abajo) = inicio + i*paso.
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
const [video, paso = "30"] = process.argv.slice(2);
if (!video) { console.error('Uso: node hojas.mjs "video.mp4" [paso]'); process.exit(1); }
mkdirSync("hojas", { recursive: true });
const r = spawnSync("ffmpeg", ["-hide_banner", "-y", "-i", video,
  "-vf", `fps=1/${paso},scale=320:180,tile=6x5`, "-q:v", "4", "hojas/hoja_%03d.jpg"], { stdio: "inherit" });
if (r.status !== 0) process.exit(r.status ?? 1);
writeFileSync("hojas/LEEME.txt", `paso=${paso}s; hoja N cubre ${30 * Number(paso)} s; fotograma i = (N-1)*${30 * Number(paso)} + i*${paso} s\n`);
console.log("Listo: carpeta hojas/");
