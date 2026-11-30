# Estado de implementación

Versión de prueba en `Nueva carpeta/entrega-prueba/`: un solo ejecutable (`danzapp-linux` o `DanzApp.exe`) con servidor Go, base SQLite y la página React incluida. Funciona en red local sin Internet. El código está en `codigo-fuente/` (ver su `README.md`).

## Implementado

**Configuración y carga**
- Evento, categorías (edad, estilo y modalidad), criterios con pesos en porcentaje y jueces (de 1 a 11) con enlace y QR individuales.
- Renombrar categorías actualiza sus rutinas; no se pueden borrar categorías en uso ni repetir nombres.
- Rutinas: alta, edición, orden de salida, aviso de repetidas y filtros por categoría.
- Importación desde Excel: plantilla con listas desplegables que solo aceptan las categorías creadas, vista previa, corrección de filas con errores y filas pendientes.

**Calificación**
- Planilla del juez en la tablet: notas sin precargar, confirmación antes de enviar, búsqueda y calificación fuera de orden.
- Sin conexión: borradores y notas guardadas en la tablet que se envían solas al volver la red.
- La mesa puede calificar en nombre de un juez; mientras lo hace, esa rutina queda bloqueada en la tablet del juez con un aviso.
- Notas en conflicto (llegadas tarde y distintas de la que cargó la mesa): la mesa las compara y elige.
- Rutina en escena: la mesa la envía a las tablets; si el juez está calificando otra, recibe un aviso sin interrumpirlo.
- Devolución de voz: se graba en la tablet y se sube en partes de 5 s con reintentos; duración máxima configurable.

**Resultados**
- Fórmula del brief: promedio normalizado entre mínimo y máximo por peso porcentual, total sobre 100 redondeado a dos decimales, descarte desde 4 notas, empates compartidos o desempate por criterio.
- Puesto por categoría (provisional mientras falten notas). Al público solo llegan resultados completos.
- Proyección con previsualización, modo manual, automático y podio por categoría; lo que está al aire se conserva al recargar.
- Exportación para Excel (resultados y notas por juez), audios en ZIP y copia de datos.
- Diagnóstico: registro de problemas (diagnostico.log), reportes de las tablets, problemas detectados con qué hacer en el Organizador e informe descargable (ZIP).

**Seguridad y red**
- La mesa se usa sin PIN en la computadora servidor; desde otro dispositivo pide el PIN de administración (se cambia en Admin).
- Cada juez solo ve y envía sus propias notas; un juez retirado conserva sus notas y su enlace deja de funcionar.
- HTTPS local con certificado propio y asistente de instalación para las tablets (necesario para grabar audio).

## Pendiente

- Probar con tablets reales (Android, iPad), en Windows 7/10/11 y en Excel; hacer un simulacro completo con cortes de Wi-Fi.
- Abrir la planilla en la tablet sin Wi-Fi si se recarga la página (requiere HTTPS y un service worker).
- Panel de estado en vivo con cada tablet y chequeo previo al evento ("Verificar todo").

## Pruebas automáticas

Desde `codigo-fuente/`: `go test .` y, en `frontend/`, `npm run verificar`.
