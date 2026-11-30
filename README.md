# Audio: narración del documental de Arthur Morgan (Fish Audio)

Genera la voz con la API de Fish Audio a partir de un texto plano (un párrafo = un bloque).

## Uso
1. Copia `.env.ejemplo` a `.env` y pon tu `FISH_API_KEY`.
2. Necesitas Node 18+ y ffmpeg en el PATH.
3. `node generar-voz.mjs PARTE1_V3.txt salida/parte1`
   - Los audios sueltos quedan en `salida/parte1/_bloques` y el unido en `salida/parte1.wav`.
   - Si un bloque sale mal, bórralo de `_bloques` y vuelve a correr el mismo comando.
   - Prueba sin generar: `DRY_RUN=1` (PowerShell: `$env:DRY_RUN=1`).

## Archivos
- `PARTE1_V3.txt`: guion actual, frases cortas, un `[serious]` por párrafo.
- `CAP1_V3.txt`, `CAP2_V3.txt`, `CAP3_V3.txt`: los 3 capítulos con `=== PARTE ===` (admiten `pausa=` y `vel=`).
- `SHORTS_V3.txt`: 12 clips (4 por capítulo).
- `pronunciacion.json`: diccionario para nombres en inglés; solo se aplica al enviar a la voz.
- `GUION_FINAL_3_CAPITULOS.md`, `GUION_PARTE1_NOTAS.md`: estructura y hechos por verificar.

Los silencios entre párrafos se ajustan en CapCut. El modelo `s2.1-pro-free` es gratis; para monetizar hace falta licencia de pago.
