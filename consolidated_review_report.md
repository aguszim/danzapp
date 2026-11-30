# Informe consolidado de revisión EGM — DanzApp

## Alcance y estado

Archivos solicitados: README.md, requisitos.md, concepts_brief.md, ESPECIFICACION_TECNICA_API.md y maqueta.html. Se añadió como contexto la hoja de estilos autorizada google_fonts_context.css. Los revisores trabajaron con contextos nuevos y confirmaron la lectura de sus instrucciones y de los documentos de texto. La maqueta contiene JavaScript minificado de gran tamaño: la inspección fue parcial y no hubo pruebas funcionales. La etapa 9 EGM no pudo ejecutarse: no hay un plan detallado con un rango identificable. Por eso este consolidado cubre las etapas 5–8 y registra esa limitación.

## Bloqueantes

1. **Regla de resultados contradictoria.** README.md:115-117 describe descarte de extremos desde tres jurados; concepts_brief.md:41 indica cuatro. Elegir regla oficial y definir ejemplos para 1, 2, 3, 4 y más votos, notas faltantes, empates y redondeo.
2. **Permisos y voto ciego sin contrato verificable.** ESPECIFICACION_TECNICA_API.md:23-26,36-50,68-75 lista códigos, acepta `judge_id` y roles declarados sin especificar autenticación, autorización o filtrado por receptor. Definir credenciales, asociación del voto con la identidad verificada y permisos en REST y WebSocket.
3. **Micrófono en tablets sobre LAN.** La dirección HTTP local y la captura de micrófono pueden no funcionar juntas en navegadores que exigen contexto seguro (ESPECIFICACION_TECNICA_API.md:13,55-59; concepts_brief.md:60-62). Definir origen confiable, distribución de confianza sin Internet, dispositivos compatibles y alternativa; comprobar con los equipos previstos.

## Hallazgos mayores

4. **Recuperación y concurrencia.** Especificar persistencia de audio pendiente, confirmación, reintentos, duplicados, error visible y recuperación tras recarga; definir cómo se resuelven notas tardías y rectificaciones frente al cierre o publicación (concepts_brief.md:45-50,57-60; API:36-59).
5. **Flujo y contratos incompletos.** Faltan operaciones necesarias de rutinas, criterios, cierre, reapertura, publicación y resultados; faltan esquemas de respuesta, errores, validaciones y reconexión (API:19-75). La importación promete previsualización, pero el endpoint solo describe importación directa (brief:106-108; API:63).
6. **Persistencia y recuperación del evento.** Definir copias coherentes de SQLite/WAL y audios, restauración probada, disco lleno y apagado (brief:78-95).
7. **Inconsistencias de alcance.** El brief menciona 1–6 jurados y luego 10 configurables (brief:15,101); debe distinguirse la maqueta del diseño previsto. La condición de bloqueo de rectificación difiere entre brief:48 y API:53.
8. **Operación sin Internet.** La maqueta importa fuentes remotas (maqueta.html:7,2428); hay fuentes de respaldo pero no se verificó su apariencia offline. Empaquetar fuentes o aceptar explícitamente el respaldo.
9. **Decisiones y evidencia.** Documentar alternativas viables, límites y mitigaciones; convertir la cifra de 50 ms en objetivo medible o retirarla (brief:63-65,72). Evitar declarar completa la API sin cobertura verificable (API:3).
10. **Inventario desactualizado.** README.md:5,157 menciona un nombre de maqueta distinto del actual. Aclarar lo implementado y lo propuesto.

## Menores

Corregir el título de diez ejes frente a doce elementos (brief:39); idioma y título de la maqueta (maqueta.html:2,5); redacción de requisitos.md:1.

## Trazabilidad de etapas

| Acción | Fuentes de hallazgos |
|---|---|
| 1, 7 | Revisión inicial, comprensión, crítica y revisión intermedia |
| 2–3 | Crítica de diseño y revisión intermedia; 3 también revisión inicial |
| 4 | Revisión inicial, crítica y revisión intermedia |
| 5 | Revisión inicial, comprensión, crítica y revisión intermedia |
| 6, 9 | Crítica de diseño y estructura |
| 8 | Revisión inicial, crítica y revisión intermedia |
| 10 y menores | Comprensión y crítica de estructura y estilo |

Informes de etapas: zoom_out_report.md, comprehension_report.md, critic_report.md e intermediate_zoom_out_report.md. El estado de preparación se describe en implementation_readiness_report.md.
