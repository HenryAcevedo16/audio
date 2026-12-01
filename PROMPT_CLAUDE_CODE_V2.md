Sustituye a PROMPT_CLAUDE_CODE.md (obsoleto: habla de la intro vieja «LA DEUDA QUE LO MATÓ»; no lo uses).

Lee CLAUDE.md, LISTA_DE_TOMAS_V1.md y EDICION_INTRO.md. Vamos a montar el documental de Arthur Morgan: gancho + montaje + tarjeta principal + presentación + cap1 (que contiene los tres capítulos, 2:19). Trabaja solo; avísame al terminar cada fase.

## Material (carpeta arthur-morgan/)
- Voz: gancho 5,93 s, presentación 29,59 s, cap1.wav 2:19,43 (generados con INTRO_GANCHO_V4.txt, PRESENTACION_V2.txt, CAP1_INFANCIA_V2.txt). Ubica los WAV actuales; ignora intro.wav/parte1.wav viejos.
- Vídeo: recursos/video-intro.mp4, cinemáticas de Dutch (4K), gameplay Parte 1 (4K). Fotos: joven-arthur-morgan.jpg, padre-arthur-morgan.webp, dutch-hosea-arthurmorgan.webp.
- Música: TheLongDark.mp3 (Scott Buckley; licencia sin verificar: no la des por buena).
- Texto en pantalla: solo lo del guion. «¿CUÁNTO SABES DE ARTHUR?» NO está aprobado: déjalo como capa desactivable.

## FASE A (hazla ya, sin renderizar)
1. Mide con ffprobe cada WAV. Confirma las pausas ya medidas: 05→06 00:55,12–00:56,99 (tarjeta II) y 09→10 01:31,49–01:33,35 (tarjeta III). Son marcas de nivel, no de oído.
2. Hojas de contacto de las cinemáticas y el gameplay con herramientas/hojas.mjs (paso 20 s). Para cada fila marcada [A confirmar] en LISTA_DE_TOMAS_V1.md anota archivo, minuto, entrada y salida en clips.txt. Sin tiroteos, gore, menús ni textos del juego. Si el material no alcanza para una frase, dilo. Confirma si existe la escena de las dos cruces; si no, usa el gráfico con código.
3. Comprueba procedencia: marcas de agua o logotipos de terceros en los clips (video-intro, cinemáticas). Repórtalo; no lo resuelvas tú.
4. Prepara el proyecto: Remotion como base (1920x1080, 30 fps). Verifica si HyperFrames está instalado y cómo se integra (capas animadas con transparencia, pre-renderizadas como clips). Si falta instalar algo, dime qué y espera mi OK; no instales nada fuera de esta carpeta.
5. Componente reutilizable de tarjeta de capítulo: fondo #131210, número/título en serif marfil #EFE4D0 (Cinzel Bold o similar: comprueba licencia), secundario #AA9A82, línea roja #A83126 que se expande desde el centro. Tarjetas de 3 s: fundido 0,4 · número+título 0,4–1,3 · línea 1,3–1,7 · mantener hasta 2,6 · salida 3,0. Textos: CAPÍTULO I «LOS HOMBRES QUE LO CRIARON»; II «EL AMOR QUE NO PUDO CONSERVAR»; III «EL HIJO QUE PERDIÓ»; debajo ARTHUR MORGAN.
6. Cada pausa de tarjeta es ~1,87 s y la tarjeta dura 3 s: alarga cada pausa ~1,13 s con música/ambiente sostenidos (no con silencio).

## Hallazgos de Claude (chat) tras revisar las hojas de contacto — trátalos en la Fase A
- video-intro: barras negras arriba y abajo (cinematográficas), subtítulos en español incrustados en gran parte del metraje y el aviso «CABALGAR» del juego en la barra inferior derecha. Los primeros ~12 s y de ~60 s en adelante traen subtítulos. Parece haber tramos sin subtítulos hacia 12–58 s (cabalgata y primeros planos): verifícalo fotograma a fotograma. Recorta las barras (en f_5s.png la imagen útil mide ~544 de 720 px de alto) y elige un solo plano de ~4 s sin subtítulos para el montaje. Guarda el derivado en un archivo nuevo; no toques el original.
- Cinemáticas de Dutch: traen marca «RUBA» arriba a la derecha, créditos rojos de apertura y subtítulos en inglés incrustados. NO difuminar ni recortar la marca para ocultar el origen: es contenido de otro canal. Repórtalo y propón alternativa (capturas propias o clips sin marca). Mientras tanto, solo planea tomas provisionales.
- Gameplay Parte 1: al inicio trae una animación del canal («YouTube SUBSCRIBED») y créditos del juego; también subtítulos en inglés y el minimapa. Evita esos tramos o repórtalo.
- Regla del proyecto: sin menús ni textos del juego. Si un plano solo sirve con subtítulos o HUD visibles, descártalo y dímelo.
- Al terminar la Fase A entrégame una lista corta: problemas encontrados, qué resolviste, qué necesita mi decisión.

## FASE B (solo si escribo «autorizo el render»)
7. Prueba corta de calidad (la escena de las dos cruces o la tarjeta I con HyperFrames) y revisa su hoja de contacto.
8. Montaje completo en arthur-morgan/video-final/documental_v1.mp4. Voz a -14 LUFS, música baja (-18 a -22 dB) bajo la voz, disolvencias de 0,5 s, zoom máx 8 % en fotos con sepia suave y viñeta. No aceleres la voz. Revisa una hoja de contacto del resultado antes de darlo por terminado.
9. Entrega publicacion.md (título, descripción, créditos de música, «Fuentes (no publicar)»). No publiques nada.

## Reglas
- No inventes datos ni rostros (Mary, Eliza e Isaac no tienen imagen verificada: usa texto/gráficos con código).
- Originales de recursos/ en solo lectura. Escribe solo dentro de E:\proyectos\redes-lite. Nunca leas .env ni E:\proyectos\redes.
- Pendientes que NO resuelves: licencia de la música y de la voz (plan de pago antes de monetizar), datos [V1] de GUION_PARTE1_NOTAS.md, subtítulos, miniatura.
- Responde en español, corto.
