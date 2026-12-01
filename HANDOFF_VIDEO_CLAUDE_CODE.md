# Handoff: video "Arthur Morgan" con Claude Code

Emil (productor, solo español, quiere resultado terminado y poca charla) hará el montaje con Claude Code en su PC. Lee primero la skill `documental-arthur-morgan` si está instalada, y `CLAUDE.md`/`README.md` de este repo para el flujo Remotion.

OJO con `CLAUDE.md`: dice "voz Dan Dan acelerada 1,3x". Para este documental NO aplica: la voz es Fish Audio ("Esqueleto voz"), ya con su velocidad. No aceleres el audio al montar.

## Piezas
- Intro: `INTRO_ELEGIDA.txt` (voz sola).
- Guion: `PARTE1_V3.txt` (completo), `CAP1_V3.txt`, `CAP2_V3.txt`, `CAP3_V3.txt` (con pausa=/vel=), `SHORTS_V3.txt` (12 clips).
- Voz: `node generar-voz.mjs <archivo>.txt salida/<nombre>` (necesita `.env` con FISH_API_KEY; copia `.env.ejemplo`). Los bloques se reutilizan: borra en `salida/_bloques` solo los que cambien (cap. 1 «Arthur perdió a su madre…», cap. 3 «No hay tratamiento…», y la intro).
- Pronunciación: `pronunciacion.json` (agregar «Red Dead Redemption»; todo sin confirmar de oído).
- Apertura: `EDICION_INTRO.md` (0:00–0:09 intro sola; 0:09–0:14 música + imagen; 0:14 entra Colter; cortes suaves, nada brusco).
- Notas de verificación: `GUION_PARTE1_NOTAS.md`.
- Herramientas: `herramientas/hojas.mjs` (hojas de contacto de un gameplay) y `herramientas/cortar.mjs` (corta clips por lista).

## Material visual (lo pone Emil; no está en el repo)
- Gameplay de ~3 h: Claude Code puede leer el archivo directamente. Flujo: `node herramientas/hojas.mjs "<video>"` -> ver las hojas con Read -> elegir tomas por frase del guion -> `clips.txt` -> `node herramientas/cortar.mjs`.
- Última cabalgada de Arthur (música 0:09–0:14), 3 fotos de Arthur y la foto de Arthur con Dutch y Hosea.
- Preferir planos amplios y emotivos de Arthur; evitar tiroteos, gore, textos y menús.
- Fotos de la infancia: históricas de dominio público (Library of Congress / Wikimedia Commons) con licencia anotada.
- Mapa de uso de la foto de los tres: «Antes de seguir, dos nombres» (zoom Dutch -> Hosea) y «Dutch y Hosea lo acogieron» (de Arthur a los tres).

## Reglas
- No publicar; Emil publica. Entregar `publicacion.md` con "Fuentes (no publicar)".
- Largo: 1920x1080 a 30 fps. Audio -14 LUFS, música por debajo de la voz.
- No inventar datos. Los [V1] de GUION_PARTE1_NOTAS.md se verifican antes de publicar.
- Modelo de voz gratis: regenerar con plan de pago antes de monetizar.
- Equipo: Emil productor; Claude Code ejecuta; Gemini escucha/verifica (Claude no oye audio).
