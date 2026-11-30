# Plan de implementación de DanzApp

## Alcance

La referencia para la interfaz y sus funciones existentes es `maqueta.html`; se conservan salvo los cambios acordados en `concepts_brief.md`. Este plan ordena el trabajo y no supone que los puntos estén implementados. La captura y los problemas de micrófono se dejan para producción por decisión del usuario; el envío y la recuperación de audio también quedan pendientes de implementación y pruebas. La prueba del teléfono está registrada en `pruebas_dispositivos.md`.

## Orden de trabajo

1. **Preparar la maqueta para cambios.** Identificar y recuperar una forma mantenible de trabajar con su JavaScript empaquetado. Inventariar pantallas y funciones existentes. Mantener una copia de referencia y probar que los cambios conserven los flujos de la maqueta.
2. **Servidor y persistencia.** Crear el servidor LAN portable con SQLite; guardar cada calificación antes de confirmarla. Conservar la base en la carpeta del programa y comprobar la copia de la carpeta con la aplicación cerrada y su apertura en otro equipo. Definir migraciones y manejo de errores de disco.
3. **Accesos y privacidad.** Implementar PIN de administración persistente entre recargas, restablecimiento local y revocación de sesiones al cambiarlo; enlaces y QR individuales para jurados, revocación y comprobación de permisos en todas las operaciones y eventos. Verificar que ningún jurado pueda leer o modificar notas ajenas.
4. **Puntuación y reglas.** Implementar cálculo sobre 100, pesos, normalización, descarte, redondeo y desempates según el brief. Probar con ejemplos, extremos repetidos, jurados que se retiran y cambios de criterios; conservar los datos históricos acordados.
5. **Flujo de competencia.** Implementar envío de rutina, cierre por jurado, avance manual o automático, salto y retorno, carga por la mesa ante fallos, cierre y reapertura de categorías y rectificaciones. Conservar la búsqueda de rutinas de la maqueta y registrar cambios.
6. **Conexión y recuperación.** Implementar indicador según comunicación real con el servidor; guardar borradores y envíos pendientes, cargar recursos sin red tras la primera visita y reconciliar conflictos con la mesa. Probar desconexión, reinicio, duplicados y recuperación, dentro de los límites del almacenamiento del navegador.
7. **Mesa y proyección.** Mantener filtros, vista previa, opciones de contenido y banner. Separar publicación y avance automáticos; mostrar puestos provisionales solo en mesa y resultados publicados en público, actualizando resultados publicados al corregirlos.
8. **Excel y acabado sin Internet.** Añadir plantilla, vista previa, importación de filas válidas, corrección de pendientes y advertencia de duplicados. Incorporar tipografías locales y eliminar el botón «Nueva competencia».
9. **Verificación integrada.** Probar la operación con dispositivos disponibles, varias sesiones de jurado, cortes de Wi-Fi, reinicio del servidor, persistencia y copia portable. Registrar Windows 7 y la tablet como pendientes hasta disponer de equipos y navegadores de prueba.

## Pendientes de diseño técnico

- Especificar las operaciones y respuestas de API, permisos, versiones e idempotencia antes de implementar cada flujo; el documento de API actual es incompleto.
- Determinar cómo recuperar de forma segura el PIN desde la computadora y cómo distribuir los enlaces de jurado.
- Definir el mecanismo de distribución y confianza HTTPS en producción; la prueba temporal no constituye una solución de despliegue.
- Validar los límites del almacenamiento sin conexión y el comportamiento si se agota el espacio o se borran datos del navegador.
- Definir el tratamiento de audio y su integración cuando se retome; no dar por resueltos la grabación ni su envío.
