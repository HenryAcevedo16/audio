# CLAUDE.md — redes-lite

Montador ligero e independiente de videos de historias reales de videojuegos (español) para YouTube (Shorts y largos), TikTok y Facebook. Voz de IA: Dan Dan (ElevenLabs), acelerada a 1,3x al montar. Los temas los define Emil.

1. **Solo Claude opera este entorno.** No usar Codex, Gemini, ChatGPT ni MCP de coordinación; sin base de datos.
2. **Alcance:** solo esta carpeta (`E:\proyectos\redes-lite`). Nunca leer, modificar, copiar ni indexar `E:\proyectos\redes`. Tampoco `.local/`, secretos ni credenciales, ni Git.
3. **Flujo:** `historias/<nombre>/historia.json` → `npm run render -- <nombre>` → normalizado a -14 LUFS → hoja de contacto revisada antes de dar un video por terminado.
4. **Nunca inventar** datos, cifras ni fuentes; todo texto en pantalla sale del guion verificado.
5. **Nunca copiar** guion, clips ni montaje de otro creador; sin material con derechos sin permiso; sin gore ni imágenes explícitas.
6. **No publicar:** Emil publica o programa. Entregar siempre `publicacion.md` (formatos en README.md) con "Fuentes (no publicar)" al final.
7. **Entregar resultado terminado, con poca conversación.** Instalaciones o cambios fuera de esta carpeta requieren autorización expresa de Emil. Si una tarea dura más de 5 minutos, parar y avisar (los renders largos son la excepción: mostrar progreso, no abortar).
8. **Duración:** short de 40–60 s; el largo no tiene tope (la del audio). Largo: 1920x1080 a 30 fps; nada de 4K ni 60 fps.
9. **Hoja de ruta (no ejecutar sin autorización de cada paquete):** LITE-2 exportar también en 4:5 y 1:1; LITE-3 capas con transparencia; LITE-4 subtítulos automáticos desde el audio; LITE-5 integrar HyperFrames (capas animadas con transparencia sobre Remotion) con prueba corta de calidad.
