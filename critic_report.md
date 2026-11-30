# Revisión crítica de la especificación

Revisores de diseño, estructura y estilo; estándar EGM feature-spec. La maqueta minificada se inspeccionó parcialmente, no se auditó de forma funcional exhaustiva.

1. **Bloqueante — Autorización y puntuación ciega.** La API lista códigos de jurados, acepta `judge_id` del cliente y declara roles en WebSocket sin especificar validación ni filtrado (ESPECIFICACION_TECNICA_API.md:23-26,36-50,68-75). Definir sesiones, permisos por operación, identidad del lado servidor y destinatarios de cada evento.
2. **Bloqueante — Captura de audio en LAN.** Las URLs HTTP por IP y la captura por navegador pueden ser incompatibles con los requisitos de origen seguro; WebM/Opus tampoco está garantizado en todos los equipos (concepts_brief.md:60-62; ESPECIFICACION_TECNICA_API.md:13,55-59). Definir origen confiable, dispositivos admitidos y alternativa de captura; validar con hardware real.
3. **Bloqueante — Regla de puntuación.** El umbral de descarte es 4+ en el brief y 3+ en README.md:115-117. Resolver, especificar quórum, redondeo, empates y congelación de criterios (concepts_brief.md:41-42,76-77).
4. **Mayor — Integridad ante fallos y concurrencia.** Definir cola durable de audio, acuse, reintentos e idempotencia; resolver notas tardías, rectificaciones y cierre atómicamente (concepts_brief.md:45-50,57-62; ESPECIFICACION_TECNICA_API.md:36-59).
5. **Mayor — Contratos incompletos.** Faltan operaciones de rutinas, criterios, cierre, publicación y exportación; también esquemas, errores, validaciones y reconexión (ESPECIFICACION_TECNICA_API.md:19-75). Precisar previsualización y confirmación de importación (concepts_brief.md:106-108).
6. **Mayor — Recuperación.** Definir copias coherentes de SQLite/WAL y audios, disco lleno, apagado, ubicación persistente y restauración comprobable (concepts_brief.md:78-95).
7. **Mayor — Alternativas y riesgos.** Explicar opciones viables y por qué se eligen o descartan, así como límites y mitigaciones; el estándar de estructura lo requiere (concepts_brief.md:63-65,115-126).
8. **Mayor — Alcance y evidencia.** Aclarar 1–6 frente a 10 jurados (concepts_brief.md:15,101); definir la cifra de 50 ms como objetivo verificable o retirarla (línea 72); evitar declarar completos contratos todavía incompletos (líneas 117-120 y API:3).
9. **Menor — Mantenimiento y texto.** Actualizar nombre de maqueta en README.md:5,157; corregir diez/doce ejes en concepts_brief.md:39; idioma y título del HTML en maqueta.html:2,5; gramática en requisitos.md:1. Distinguir estado actual y diseño futuro.
