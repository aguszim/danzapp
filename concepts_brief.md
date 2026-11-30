# Sistema de Puntuación de Danza en Red Local (LAN) — Concept Brief & Architecture Blueprint

* **Author:** Alejo
* **Date:** 2026-11-10
* **Status:** Definición Conceptual y Arquitectura Técnica Aprobada

---

## 1. Executive Summary

Sistema cliente-servidor autocontenido de **1 solo clic** para gestión y puntuación presencial de certámenes de danza sobre una red de área local (LAN) autónoma, sin dependencia alguna de conexión a Internet ni instalación de software o dependencias en la computadora anfitriona.

El sistema coordina tres interfaces y roles simultáneos:
1. **Servidor / Mesa de Control (Admin y Organizador):** Orquesta el evento, administra categorías, jueces y rutinas, controla el estado escénico ("En Escenario"), supervisa la integridad de las votaciones y gestiona la proyección y exportaciones finales.
2. **Terminales de jurados (hasta 11):** La cantidad por evento es configurable, par o impar, de 1 a 11. Interfaz táctil de puntuación ciega, confirmación previa al envío, persistencia local ante caídas y captura de audio con transmisión asíncrona.
3. **Pantalla Pública (Proyector):** Visualización de podios, clasificaciones y notas desacoplada en dos modos operativos (Manual por operador o Automático al completar votos).

---

## 2. Invariants & Scope Boundaries

El botón de la maqueta «Nueva competencia» no tiene utilidad para el flujo acordado y debe eliminarse. Para reutilizar DanzApp, el administrador mantendrá un fork vacío creado antes de cargar datos y otro con los datos de la competencia; no se requiere conservar competencias anteriores dentro de la aplicación.

Se conserva la función de la mesa para cerrar y reabrir una categoría completa, además del cierre y reapertura de calificaciones individuales. Si hay rutinas incompletas al cerrar la categoría, DanzApp avisa, pero permite cerrarla de todos modos. El cierre bloquea a los jurados hasta que el administrador reabra la categoría; el administrador conserva la facultad de completar y modificar datos incluso con la categoría cerrada, con una advertencia antes de guardar los cambios.

La maqueta `maqueta.html` es la referencia principal para las funciones y la interfaz existentes. Las modificaciones y funciones nuevas deben partir de ella y conservar su comportamiento salvo las decisiones explícitas acordadas para cambiarlo. Cuando haya diferencias, se debe identificar la decisión y no asumir que una función del prototipo desaparece.

### In-Scope Goals
* Despliegue en un solo binario ejecutable portable de 1 clic con servidor HTTP/WebSocket y base de datos SQLite embebida.
* Detección automática de la IP local LAN al arrancar, con generación instantánea de enlaces y códigos QR individuales por jurado.
* Evaluación táctil rápida con pantalla modal de confirmación antes de impactar el voto definitivo.
* Tolerancia a fallos: persistencia en `localStorage` ante apagones o desconexiones en las tablets de los jueces.
* Grabación de devoluciones por voz con compresión local (Opus) y subida asíncrona en segundo plano que no congela la pantalla del jurado.
* Gestión de rutinas fuera de orden (ej. cambios imprevistos de vestuario o demoras) sin trabar el flujo de la mesa de control.
* Proyección en vivo desacoplada con canal privado Off-Air y modos Manual o Automático.
* Exportación integral en 1 clic: planilla de cómputos oficial (Excel/CSV/PDF) y archivo comprimido (ZIP) estructurado jerárquicamente por *Academia / Rutina / Jurado*.

### Out-of-Scope Non-Goals
* Conectividad a servidores en la nube o pasarelas de pago online.
* Inscripción pública o compra de entradas vía internet.
* Streaming de video hacia plataformas externas.

---

## 3. Síntesis de Decisiones Clave (10 Ejes Definidos)

1. **Fórmula de cálculo:** Para cada criterio se promedian las notas recibidas y se convierte el promedio a una escala común: `(promedio - mínimo) / (máximo - mínimo)`, donde el mínimo equivale a 0 % y el máximo a 100 %. El máximo debe ser mayor que el mínimo. Se multiplica esa fracción por el peso porcentual de cada criterio y se suman los resultados: el total se muestra sobre 100 puntos. El administrador puede activar el descarte de extremos: con al menos cuatro notas recibidas en un criterio se descarta una sola nota mínima y una sola máxima, incluso si sus valores se repiten. Con menos de cuatro se promedian todas las notas recibidas. Se conserva la precisión durante el cálculo y se redondea el resultado final a dos decimales.
2. **Manejo de Empates:** Configurable por el Administrador entre:
   - Desempate técnico automático: comparar los criterios por peso, de mayor a menor; si tienen el mismo peso, el administrador decide su prioridad. Si después de compararlos todos continúa el empate, el administrador puede compartir el puesto o elegir al ganador.
   - Empate compartido en ranking y podio (ej. dos primeros puestos, saltando la posición subsiguiente).
   - Resolución manual en mesa de control ante alerta de empate.
   - Los resultados iguales después de redondear a dos decimales se consideran empatados.
3. **Jurado desconectado o voto pendiente:** La mesa puede continuar con el evento y ve una alerta de rutina incompleta, pero no puede cerrar la rutina ni publicar su resultado oficial hasta recibir las notas de todos los jurados asignados. En la terminal del juez la rutina queda como borrador pendiente.
4. **Persistencia Local en Terminales:** Cada pulsación o movimiento de slider se sincroniza de inmediato en `localStorage` de la tablet. Si el dispositivo se apaga o se refresca el navegador, la calificación se reanuda en el estado exacto donde quedó.
5. **Rectificación de votos:** El jurado puede corregir su calificación antes de cerrarla. Una vez cerrada, el administrador puede reabrirla para que el jurado la corrija. Si el resultado ya se publicó, al terminar la corrección se actualiza automáticamente lo que se muestra en pantalla, incluidos la clasificación y el podio publicados si cambian los puestos, tanto en modo manual como automático.
6. **Modo de Proyección en Pantalla Gigante:** La publicación automática o manual se configura por separado del avance automático o manual de las rutinas. El administrador puede elegir mostrar la rutina actual, el resultado de una rutina o la clasificación general. La clasificación y el podio utilizan los filtros combinables de edad, estilo y modalidad de la maqueta. En la mesa, las rutinas incompletas aparecen con un puesto provisional calculado con las notas recibidas y actualizado automáticamente al llegar una nota; el resultado oficial requiere todas las calificaciones de los jurados asignados. La clasificación pública muestra solo rutinas con resultado oficial ya publicado, sin puestos provisionales. La publicación puede ser automática o decidida por el administrador, según el modo configurado. Como en la maqueta, puede mostrar u ocultar el total, el desglose, el puesto y los nombres de jurados, y mostrar una imagen o banner durante las pausas. Configurable en los ajustes del evento entre:
   - *Modo Manual:* El operador tiene control total con previsualización privada (Off-Air) y conmuta la emisión al proyector con "Enviar a Proyección en vivo".
   - *Modo automático:* Se publica y proyecta automáticamente cuando la mesa recibe todas las calificaciones de los jurados asignados a la rutina.
7. **Sincronización de Escenario y Flujo de Jurados:**
   - El administrador envía la persona o rutina activa a las pantallas de los jurados. Cada jurado termina y cierra su calificación.
   - Se conserva la búsqueda de la maqueta en la pantalla del jurado, que permite seleccionar una rutina fuera de orden además de recibir la rutina enviada por el administrador. Si el administrador envía otra rutina mientras el jurado está calificando, la aplicación le avisa sin interrumpir su trabajo.
   - En modo manual, el administrador cierra la ronda y pasa a la siguiente rutina una vez recibidas y cerradas todas las calificaciones. Si el avance automático está activado, la aplicación pasa a la siguiente rutina sin otra confirmación cuando la mesa recibió y cerró todas las calificaciones. Los audios pendientes no impiden avanzar; la mesa ve su estado.
   - Si un participante todavía no llegó, el administrador puede saltar su rutina y continuar con la siguiente; la rutina saltada queda pendiente para retomarla después, sin exigir calificaciones para avanzar. Cuando llegue, el administrador puede volver a enviarla a las pantallas de todos los jurados para calificarla normalmente.
   - Si falla el dispositivo de un jurado, el administrador puede cargar y cerrar la calificación en nombre de ese jurado desde la mesa. Mientras la mesa la carga, el dispositivo del jurado queda bloqueado para esa rutina, para evitar duplicados.
   - Si se pierde la conexión después de que la rutina llega a la pantalla del jurado, este puede terminar de calificarla; la aplicación conserva la nota pendiente y la envía al recuperar la conexión.
   - Si el dispositivo vuelve a conectarse con una nota pendiente después de que la mesa cargó la calificación, se conserva la nota de la mesa y se avisa del conflicto; la nota pendiente no la sobrescribe automáticamente. El administrador puede comparar ambas y elegir cuál conservar.
8. **Pantalla de Confirmación Previa:** Antes de enviar el puntaje definitivo, la tablet muestra una tarjeta modal con tipografía clara y de alto contraste que resume todas las notas asignadas por criterio y el total, requiriendo una confirmación explícita para evitar deslices accidentales.
9. **Devolución por Voz y Manejo de Audios:**
   - *Disponibilidad:* Si no se puede grabar, se permite enviar las notas sin audio y se informa al jurado y a la mesa.
   - *Tope de duración:* Dos minutos y medio por defecto, configurable por el administrador, con corte automático al alcanzar el límite y sin aviso previo. El jurado ve el tiempo de grabación transcurrido; el tiempo en pausa no cuenta para el límite.
   - *Envío por fragmentos:* El audio se envía mientras se graba, con fragmentos de aproximadamente cinco segundos. El navegador conserva una copia local completa hasta que el servidor confirme que recibió el audio completo. Si se corta la conexión, se conservan los fragmentos pendientes y se reintenta al reconectar. El jurado puede seguir calificando otras rutinas mientras el envío está pendiente. El jurado y la mesa ven el estado de envío y los errores. El formato compatible y el comportamiento en cada dispositivo deben comprobarse.
10. **Onboarding y Red LAN:** Detección automática de la IP del host al arrancar. Panel Admin con código QR individual por jurado para escaneo directo con cámara móvil/tablet y enlace URL corto para notebooks.
11. **Exportación y Entregables Finales:** Botón de descarga en 1 clic que empaqueta las planillas oficiales de cómputo y genera un archivo ZIP organizado físicamente en carpetas (`/audios/<Academia>/<Rutina_ID>_<NombreRutina>/Juez_<Nombre>.webm`).
12. **Arquitectura del Servidor Local (Opción A):** Binario único autocontenido portable (ejecutable de 1 clic desde un pendrive, con SQLite WAL embebida y servidor HTTP/WebSocket integrado). Sin requerimiento de instalar Node.js ni Python en la máquina del certamen.

### Cambios administrativos durante la competencia

DanzApp conserva un historial de modificaciones que indica qué se cambió y cuándo, para que la mesa pueda consultarlo; no es necesario mostrar el valor anterior y el nuevo en ese historial.

Tras recibir la primera nota, los jurados no pueden modificar criterios, pesos ni la regla de descarte. El administrador sí puede modificarlos: el sistema le advierte antes de confirmar y recalcula los resultados afectados. Un criterio nuevo se aplica solo a rutinas que todavía no recibieron ninguna nota; las ya iniciadas conservan sus criterios originales. Si un cambio de peso altera un resultado ya publicado, el sistema avisa y actualiza automáticamente lo que se muestra en pantalla al confirmar el cambio.

El administrador puede agregar, quitar y cambiar el nombre de los criterios de cada competencia, y configurar para cada uno el puntaje mínimo, el máximo, el peso y si admite notas enteras o decimales de hasta dos cifras. El jurado asigna las notas únicamente mediante controles deslizantes, sin entrada numérica directa. Al mantener presionado el control se habilita un ajuste fino para seleccionar valores con precisión. Los pesos se expresan como porcentajes y deben sumar 100 %. Al agregar un criterio, el administrador indica su peso y la aplicación ajusta los demás proporcionalmente para las rutinas que todavía no recibieron notas; las rutinas ya iniciadas conservan sus criterios y pesos anteriores ante esa incorporación. Si se quita un criterio que ya recibió notas, estas se conservan como historial, pero el criterio deja de contar para el resultado; DanzApp redistribuye los pesos restantes proporcionalmente y muestra el cambio antes de confirmarlo. Si el administrador cambia un mínimo o máximo y alguna nota cargada queda fuera del nuevo rango, la app impide el cambio y muestra las notas afectadas. Si todas las notas quedan dentro del nuevo rango, la app advierte que los resultados pueden cambiar y pide confirmación antes de recalcular. Si se cambia un criterio de decimales a enteros y ya existen notas decimales cargadas, la app impide el cambio y muestra esas notas.

### Acceso y puntuación ciega

La mesa de administración se protege con un PIN configurable. Una vez autorizado, el navegador recuerda el acceso incluso al recargar, hasta que el administrador cierre sesión o cambie el PIN. Si olvida el PIN, puede restablecerlo desde la computadora que ejecuta el servidor sin borrar las notas ni la configuración. Cada jurado accede sin PIN adicional mediante un enlace y un QR individuales; puede cargar y consultar sus propias notas, pero no las de otros jurados, incluso después de enviarlas. La mesa puede consultar las notas de todos. El administrador puede generar un enlace nuevo para un jurado y desactivar el anterior; esto también cierra los accesos activos que usen el enlace anterior.

### Grabación y configuración de dispositivos

El audio se graba dentro de DanzApp; no se utiliza otra aplicación como alternativa. Los dispositivos previstos incluyen computadoras y tablets con Windows 7, 10 u 11, tablets Android y celulares. Se admite una configuración inicial guiada en cada dispositivo para habilitar el acceso seguro al micrófono. La solución propuesta es HTTPS local con un certificado de confianza descargable desde el servidor o compartible, por ejemplo, por WhatsApp. El asistente debe ayudar a identificar el certificado, explicar su instalación según el dispositivo y comprobar el acceso seguro y el micrófono antes del evento. Se busca que la configuración pueda reutilizarse en eventos posteriores con la misma computadora servidor. El mecanismo exacto, la confianza del certificado y la compatibilidad de cada navegador y versión deben validarse con equipos reales; la instalación no se presume automática.

Si no se puede grabar, el jurado puede enviar sus notas sin audio; la aplicación informa que no se grabó y muestra el motivo cuando esté disponible. Al cerrar una calificación sin audio, el jurado debe confirmar que desea enviarla así. La mesa ve un aviso por cada rutina con notas enviadas sin audio. Cuando se graba, se muestra la duración.

El jurado puede seguir calificando otras rutinas mientras se envían audios pendientes; al volver la conexión, el envío se reanuda automáticamente aunque ya esté calificando otra rutina. La grabación conserva los controles de pausar y reanudar de la maqueta. Antes de cerrar su calificación, el jurado puede escuchar el audio y volver a grabarlo; la nueva grabación reemplaza a la anterior aunque esta se haya enviado parcialmente. Si intenta cerrar la página con audios sin confirmar, la aplicación le avisa de que deberá volver a abrirla para completar el envío.

### Conexión y acceso sin red

En la esquina superior derecha se muestra un indicador: verde cuando la aplicación comprueba que puede comunicarse con el servidor de DanzApp y rojo cuando pierde esa conexión. Al recuperarse el Wi-Fi, vuelve a verde solo después de comprobar la comunicación con el servidor. La aplicación debe conservar localmente los recursos necesarios para volver a abrir la página sin conexión después de la primera carga y mantener disponibles los datos y trabajos pendientes. La compatibilidad y la persistencia reales dependen del navegador y se deben comprobar en los dispositivos admitidos; el almacenamiento del navegador puede borrarse o agotarse.

Las tipografías que utiliza la interfaz deben incluirse en la carpeta de DanzApp para que su apariencia no dependa de Internet. Esta decisión aún debe implementarse en la maqueta y verificarse sin red.

### Persistencia y copia del evento

Cada calificación recibida debe guardarse en la base de datos de la mesa antes de confirmarse como recibida; una caída posterior de la red no la borra. Si la nota aún no llegó, queda pendiente en el dispositivo y se envía al recuperar la conexión. La aplicación, la base de datos y los audios se guardan en la carpeta portable de DanzApp. Para hacer una copia, el administrador cierra DanzApp, copia la carpeta completa a un pendrive y puede volver a abrirla; debe comprobarse que esa copia pueda abrirse en otra computadora. No se requiere un botón separado para crear una copia completa.

---

## 4. Matriz de Contradicciones y Resoluciones TRIZ

| Contradicción Técnica | Conflicto Identificado | Resolución de Diseño |
| :--- | :--- | :--- |
| **Velocidad vs. Precisión** | El jurado necesita calificar en menos de 30 segundos, pero un error numérico altera el podio. | **Pantalla de Confirmación de Toque Único:** Resumen grande de notas con confirmación explícita sin pasos de navegación adicionales. |
| **Multimedia pesado vs. red débil** | Múltiples audios concurrentes pueden saturar una red Wi-Fi local. | Separar el envío de notas y audio y probar la respuesta con hasta 11 jurados, incluyendo cortes de red. No se promete una latencia sin mediciones. |
| **Sincronía Central vs. Realidad de Escenario** | La mesa fija el orden, pero las bailarinas suelen cambiar turnos por vestuario o emergencias. | **Buscador de Rutina Libre con Flag `outOfOrder`:** El jurado puede evaluar cualquier rutina saltando el orden sugerido sin descalificar al participante. |
| **Simplicidad de Uso vs. Robustez Servidor** | El usuario no tiene conocimientos técnicos de consola para correr bases de datos o Node.js. | **Binario Único Portable:** 1 clic ejecuta el servidor, levanta SQLite WAL, detecta la IP y abre el navegador automáticamente. |

---

## 5. Esquema de Datos Relacional Embebido (SQLite en Modo WAL)

Configuración recomendada del motor:
```sql
PRAGMA journal_mode = WAL;
PRAGMA busy_timeout = 5000;
PRAGMA synchronous = NORMAL;
```

Entidades principales:
* `config`: Configuración global del certamen (nombre, sede, descarte de extremos, modo proyección y duración de audio).
* `judges`: Identificador, código de acceso, nombre, estado activo.
* `categories` / `styles` / `modalities`: Estructura clasificatoria de las rutinas.
* `routines`: Identificador, número de orden, nombre, academia/estudio, categoría, estado (`pending`, `on_stage`, `scored`, `closed`).
* `criteria`: Criterios de evaluación (técnica, coreografía, etc.), rango mín/máx, peso porcentual.
* `scores`: Calificaciones por rutina, juez y criterio con marca de tiempo de envío y última edición.
* `audio_feedback`: Registro de audio por rutina y jurado, ruta en disco, duración y estado de subida (`pending`, `uploading`, `completed`, `failed`).

---

## 6. Funcionalidades Adicionales Confirmadas

### 6.1. Límite de Jurados Configurable
* El administrador configura la cantidad de jurados por evento, **de 1 a 11**, par o impar. Si un jurado se retira, se conservan las notas que ya envió y las siguientes rutinas se evalúan con los jurados restantes, aunque su cantidad sea par. Si no calificó la rutina en curso, el administrador puede quitarlo de esa rutina y continuar con los demás. La interfaz ofrece los accesos correspondientes.

### 6.2. Pestaña Organizador — Importación de Competidores por Planilla Excel

La mesa puede cargar participantes mediante un Excel y revisar los datos que la aplicación leyó antes de agregarlos. Si hay filas incorrectas, se importan las filas válidas y las incorrectas quedan pendientes para corregirlas directamente en DanzApp, sin volver a subir el Excel. La aplicación advierte si una persona ya está cargada antes de agregarla; el administrador puede agregarla igualmente u omitir esa fila, ya que una persona puede participar en distintas coreografías.
* **Botón "Generar Planilla":** Descarga un archivo `.xlsx` vacío estructurado con las categorías actualmente configuradas en el sistema. Incluye una columna `N° Competidor` y campos para nombre de academia/rutina. El organizador lo completa offline.
* **Botón "Importar Planilla":** Sube el `.xlsx` completado y popula automáticamente competidores y rutinas en la base de datos, con validación de errores (filas duplicadas, campos obligatorios vacíos, referencias a categorías no reconocidas). Los errores se muestran en un reporte inline antes de confirmar la importación.

### 6.3. Feature Pospuesto — Metodología de Podio
* Funcionalidad en backlog: modalidad donde los jurados recomiendan posición de podio (1°, 2°, 3°) en lugar de puntajes numéricos, configurable por categoría.
* Se implementará como feature independiente en una fase futura una vez que se defina la lógica de desempate.

---

## 7. Próximos Pasos

**Orden de implementación acordado: B → A → C (Completados y en marcha)**

1. **B — Definición de API REST + WebSocket:** Completado (contratos, modelos de datos y canales de tiempo real formalizados).
2. **A — Limpieza de la maqueta HTML:** Se informó previamente soporte para 10 jurados; la regla nueva de 1 a 11 jurados, en cantidades pares o impares, debe implementarse y verificarse.
3. **C — Stack del Binario Portable:** **Go (Golang)** seleccionado.
   - Servidor HTTP/WebSocket con `gorilla/websocket` o `net/http` nativo.
   - Base de datos SQLite embebida pura en Go (`modernc.org/sqlite`) con modo WAL sin requerir toolchain C/CGO.
   - Frontend HTML y assets incrustados con `//go:embed`.
   - Detección automática de la IP de red local (LAN) y apertura de navegador al arrancar.
   - Capacidad de cross-compilación directa a Windows (`danzapp.exe`) y Linux (`danzapp`).
