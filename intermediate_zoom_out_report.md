# Revisión intermedia de conjunto

La arquitectura separa nota numérica y audio, lo que reduce el acoplamiento entre ambos envíos. Esa separación no define por sí sola recuperación de audios pendientes ni resolución de notas tardías.

- **Bloqueante:** falta resolver cómo se habilita el micrófono en tablets usando una dirección LAN con un origen confiable (concepts_brief.md:60-63; ESPECIFICACION_TECNICA_API.md:13,55-59).
- **Mayor:** autorización y filtrado por rol no están especificados; tampoco el tratamiento de credenciales y `judge_id` (ESPECIFICACION_TECNICA_API.md:23-25,36-57,68-75).
- **Mayor:** recuperación de audio y conciliación de votos frente a cierre y publicación no tienen protocolo completo (concepts_brief.md:46-48,57-60).
- **Mayor:** siguen sin unificarse el descarte desde 3 o 4 y el límite de 6 o 10 jurados (README.md:117,143; concepts_brief.md:41,100-103).
- **Mayor:** faltan operaciones esenciales en los contratos y estrategia offline para fuentes (ESPECIFICACION_TECNICA_API.md:17-75; maqueta.html:7,2428).

Se inspeccionaron los documentos y fragmentos de la maqueta; su JavaScript minificado no se revisó íntegramente. No se ejecutaron pruebas de navegador.
