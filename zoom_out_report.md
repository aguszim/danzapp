# Revisión inicial de conjunto

Alcance: README.md, requisitos.md, concepts_brief.md, ESPECIFICACION_TECNICA_API.md y maqueta.html. Contexto adicional: google_fonts_context.css. Revisión por zoom out y propuesta de alternativas; la lectura semántica del JavaScript minificado no fue exhaustiva.

- **Bloqueante:** el brief establece descarte de extremos con cuatro jurados o más (concepts_brief.md:41); README.md:115-117 describe tres o más. Definir la regla oficial y sus ejemplos.
- **Mayor:** la API no describe todas las operaciones necesarias para configuración, rutina, cierre y publicación (ESPECIFICACION_TECNICA_API.md:19-75).
- **Mayor:** el enlace de jurado usa HTTP en LAN y se requiere micrófono. Validar origen seguro y compatibilidad de audio en dispositivos reales (concepts_brief.md:60-62; ESPECIFICACION_TECNICA_API.md:13,55-59).
- **Mayor:** la subida asíncrona de audio carece de cola durable, confirmación y recuperación; definir comportamiento al cerrar la pestaña y ante reintentos (concepts_brief.md:57-60; ESPECIFICACION_TECNICA_API.md:55-59).
- **Mayor:** notas pendientes, rectificación y cierre necesitan arbitraje transaccional y protección contra reintentos tardíos (concepts_brief.md:46-50; ESPECIFICACION_TECNICA_API.md:36-53).
- **Mayor:** la maqueta importa fuentes remotas pese al objetivo sin Internet; hay fuentes de respaldo, pero no se verificó el aspecto sin red (maqueta.html:7,2428).
- **Mayor:** el README indica un nombre de archivo que ya no existe y debe distinguir explícitamente el prototipo de la arquitectura futura (README.md:5,124-136,157).
- **Mayor:** revisar si el límite de jurados necesita un menú de desarrollador separado o puede configurarse en administración (concepts_brief.md:100-103).
