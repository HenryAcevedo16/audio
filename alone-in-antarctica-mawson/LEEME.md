# Alone in Antarctica (Douglas Mawson) - Worst Case Files
Borrador 2 de la narración en inglés (30-nov-2026).
- `narracion_mawson.md`: narración con títulos de sección y tiempos.
- `narracion_voz.txt`: solo el texto para la voz (sin títulos), 71 párrafos.
- `narracion_voz_prueba.txt`: la apertura, para probar la voz.
- `narracion-mawson-worst-case-files.pdf`: la narración en PDF para revisión.

Generar la voz (desde la raíz, con FISH_API_KEY y FISH_VOICE_ID en `.env`):
`node generar-voz.mjs alone-in-antarctica-mawson/narracion_voz_prueba.txt alone-in-antarctica-mawson/audio/prueba`
