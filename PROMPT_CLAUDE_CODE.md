Lee HANDOFF_VIDEO_CLAUDE_CODE.md y EDICION_INTRO.md. Vamos a montar el CAPÍTULO 1 del documental de Arthur Morgan (Parte 1, bloques 1 a 4 del guion: «Lo que le dieron», ~2 min). Trabaja solo, entrega el resultado y avísame al terminar.

Material (carpeta arthur-morgan/):
- Audio: audio/intro/intro.wav y audio/parte1/parte1.wav (el capítulo 1 son los primeros bloques de parte1; usa los bloques en audio/parte1/_bloques para sincronizar). Si falta algo, dímelo.
- Música: recursos/musica.* (la pongo yo; si no está, deja el hueco y sigue).
- Video: recursos/video-intro.mp4 (última cabalgada), recursos/Red Dead Redemption 2 - All Dutch Cutscenes (4K 60FPS 2024).mp4 y recursos/Red Dead Redemption 2 Gameplay Walkthrough Part 1 – No Commentary (4K 60FPS PC).mp4.
- Fotos: dutch-hosea-arthurmorgan.webp, joven-arthur-morgan.jpg, padre-arthur-morgan.webp.

Qué hacer:
1. Mide con ffprobe la duración de cada audio y de cada bloque.
2. Saca hojas de contacto de los dos videos de 4K con herramientas/hojas.mjs (paso 20 s) y mira las hojas. Elige tomas para cada frase del capítulo 1: Colter y la nieve, John perdido y Arthur buscándolo, Dutch y Hosea, el campamento. Planos amplios y emotivos de Arthur; sin tiroteos, gore, textos ni menús. Anota minuto y frase en clips.txt y córtalos con herramientas/cortar.mjs (1080p, 30 fps, sin audio). Dime si el material no alcanza para alguna frase.
3. Apertura: 0:00–0:09 la intro sola sobre pantalla casi negra con el texto «LA DEUDA QUE LO MATÓ» los primeros 2 s; 0:09–0:14 música con la última cabalgada, un solo plano sin cortes; a los 0:14 entra el audio de parte1 con la música baja (-18 a -22 dB) y cinemática o gameplay de Colter. Disolvencias de 0,5 s, nada de cortes bruscos, nada de silencio entre la intro y la Parte 1.
4. Infancia: «perdió a su madre… arrestado a los once años»: fotos joven-arthur y padre-arthur con zoom lento (máx 8 %), sepia suave y viñeta. «Dos nombres» y «Dutch y Hosea lo acogieron»: la foto de los tres, con zoom de Dutch a Hosea y luego de Arthur a los tres.
5. No aceleres el audio (la voz es Fish, ignora lo de «Dan Dan 1,3x» del CLAUDE.md). Voz a -14 LUFS, música por debajo de la voz.
6. Monta en Remotion (1920x1080, 30 fps) y renderiza el capítulo 1 en arthur-morgan/video-final/capitulo1.mp4. Revisa una hoja de contacto del resultado antes de darlo por terminado.
7. Entrega publicacion.md con título, descripción y "Fuentes (no publicar)". No publiques nada.

Reglas: no inventes datos; todo texto en pantalla sale del guion. Los datos [V1] de GUION_PARTE1_NOTAS.md siguen pendientes de verificar. Responde en español, corto.
