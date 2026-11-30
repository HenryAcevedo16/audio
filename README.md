# redes-lite

Montador ligero: Remotion (video) + ffmpeg (normalizado, hoja de contacto, cortes). Reglas de trabajo en `CLAUDE.md`.

## Montar una historia (5 pasos)
1. `historias/<nombre>/` copiando `historias/_plantilla/` (carpetas `audio/ clips/ capturas/ sfx/`).
2. Poner la voz (ya acelerada, ver «Flujo de audio») en `audio/` (y música/sfx opcionales; hay `whoosh.wav` y `golpe.wav` sintéticos en `_plantilla/sfx/`).
3. Rellenar `historia.json` (esquema abajo) con tiempos del audio final y texto verificado.
4. `npm run render -- <nombre>` → `salidas/<nombre>/video.mp4` (+ `contacto.png`, `capitulos.txt` en largos).
5. Revisar `contacto.png` (subtítulos en zona segura, sin negros, gancho legible), escribir `salidas/<nombre>/publicacion.md`.

## Comandos
```
npm install
npm run render -- <historia>                 # short o largo según "formato"; hace render + normalizar + contacto
npm run normalizar -- <historia>             # crudo.mp4 -> video.mp4 a -14 LUFS (imprime antes/después)
npm run contacto -- <historia>               # contacto.png (1 fot/s; largos: 1 cada 5 s) + aviso de tramos negros
npm run corte -- <historia> <ini> <fin> [--fondo=desenfocado|recorte]   # 15–90 s en 9:16 desde un largo
npm run studio                               # vista previa (necesita props; preferible renderizar)
```
Concurrencia de render: **2** (`scripts/render.mjs` y `remotion.config.ts`); subir solo si el equipo aguanta. Se usa el Chrome/Edge instalado (ruta en `CHROME_PATH` si no es la habitual) para no descargar nada.

## Flujo de audio
1. Generar la voz (Dan Dan, ElevenLabs).
2. Acelerarla con ffmpeg conservando el tono: `ffmpeg -i voz_original.mp3 -filter:a "atempo=1.3" audio/voz.mp3`.
3. Transcribir el audio **ya acelerado** para obtener las palabras con sus tiempos.
4. Escribir `historia.json` con `"velocidad": 1` (o sin el campo) y esos tiempos.

## Esquema de `historia.json`
Todos los tiempos en **segundos del video final**.
```
titulo        string (interno)
formato       "short" (1080x1920, por defecto) | "largo" (1920x1080)    30 fps
gancho        {frase, remate, dato, duracion?}   tarjeta en el fotograma 0; duracion en s (por defecto 3 en short, 5 en largo).
              Los subtítulos se ven durante el gancho: short en la franja 66–74 % del alto (debajo de la tarjeta); largo en la franja inferior.
audio         {voz, velocidad?, musica?, volumenMusica?}
              voz: archivo relativo a la carpeta de la historia. velocidad por defecto 1: el audio llega YA acelerado y los
              tiempos son los del audio final. Si es distinta de 1, el render avisa: los tiempos deben coincidir con el audio ya
              acelerado (duración del video = voz / velocidad). musica en bucle, ducking bajo la voz (30 %), volumenMusica 0,15 por defecto.
escenas[]     {tipo: "clip"|"captura"|"tarjeta", inicio, fin, archivo?, recorteInicio?, texto?, cifra?, color?, bn?, capitulo?, overlays?}
              clip/captura: archivo relativo (ausente => marcador "FALTA: nombre", el render continúa).
              texto: en tarjetas, el texto; en clips, el gráfico que se intercala (0,8 s) cada 5 s (short) / 8 s (largo).
              bn: blanco y negro. capitulo (largos): píldora oscura arriba a la izquierda durante 3 s y entrada en capitulos.txt.
overlays[]    {tipo: "circulo"|"flecha"|"contador", x, y (0–1 del fotograma), angulo? (flecha, 90 = abajo), valor?/prefijo?/sufijo? (contador),
               inicio?, fin? (s desde el inicio de la escena)}
palabras[]    [{texto, inicio, fin, clave?}]  clave:true => color amarillo. Short: grupos de 1–3 palabras (≥0,3 s) al 60 % de altura;
              largo: líneas de 4–8 palabras abajo.
sfx[]         [{archivo, tiempo, volumen?}]  (whoosh en cortes, golpe en gancho y remate; los tiempos los pones tú)
cierre        {texto}   tarjeta final (short 2,5 s, largo 4 s); los subtítulos siguen en su posición normal
```
La zona segura de los shorts (12 %–75 % del alto, 230 px libres a la derecha, nada en el 25 % inferior) está aplicada a subtítulos y tarjetas.

## publicacion.md (Emil publica; aquí solo se entrega)
- **short:** YouTube Shorts: 3–5 títulos de 40–60 caracteres, descripción con la promesa en la primera frase (<150 car.) y 3–5 hashtags con #Shorts; TikTok: texto corto (gancho + pregunta) y 3–5 hashtags; Facebook: 2–3 líneas de 10–400 car., una pregunta y máx. 3 hashtags.
- **largo:** 3–5 títulos de 50–70 caracteres, descripción con capítulos (`00:00 Nombre`, tomados de `capitulos.txt`) y promesa en la primera frase, y brief de miniatura (texto de 3–5 palabras, imagen, contraste).
- Al final de ambos: sección **Fuentes (no publicar)**.
- Un largo de más de 90 s no va como Reel; para Facebook Reels usar `npm run corte`.

## Pruebas incluidas (material sintético)
`historias/_prueba` (short 12 s), `historias/_prueba_largo` (largo 60 s, 6 escenas, 2 capítulos, música, overlays), `historias/_prueba_falta` (archivos ausentes).
