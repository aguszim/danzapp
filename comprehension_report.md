# Prueba de comprensión

## What this proposes

Transformar la maqueta en un sistema local portable: un servidor Go con SQLite atiende a la mesa, terminales de jurados y proyector. Los jurados confirman notas y envían audios por separado; la mesa gestiona escenario, resultados, importaciones y exportaciones. Se contemplan desconexiones y empates.

## How the existing system works, per this document

El README describe una maqueta React autocontenida con estado en memoria y datos de demostración. La sincronización LAN, persistencia y almacenamiento de audio requieren implementación. No se encontró un plan detallado identificable para una evaluación independiente de preparación.

## Hallazgos

- **Mayor:** el resumen dice 1–6 jurados y después se indican 10 configurables (concepts_brief.md:15,101).
- **Mayor:** el brief bloquea rectificaciones al publicar o cerrar, pero la API solo menciona cierre (concepts_brief.md:48; ESPECIFICACION_TECNICA_API.md:53).
- **Mayor:** se promete revisar errores antes de importar, pero la API solo describe importación directa (concepts_brief.md:106-108; ESPECIFICACION_TECNICA_API.md:63).
- **Mayor:** se declara completada la definición de contratos, aunque faltan respuestas, errores, permisos y operaciones necesarias (concepts_brief.md:119; ESPECIFICACION_TECNICA_API.md:19-75).
- **Menor:** README.md:5,157 nombra otra maqueta; concepts_brief.md:39 anuncia diez ejes y enumera doce.

El revisor leyó los documentos de texto completos; no pudo confirmar lectura semántica completa de la maqueta minificada. No se usó contexto adicional en esta etapa.
