# DanzApp — Especificación Técnica y Contratos de API (REST + WebSocket)

Este documento contiene la definición completa de arquitectura, endpoints y eventos en tiempo real para el sistema de puntuación presencial de certámenes de danza sobre red local (LAN) sin conexión a Internet.

---

## 1. Topología y Modelo de Operación
- **Host Central:** PC o notebook de la mesa de control ejecutando un servidor local portable (Go + SQLite embebida en modo WAL).
- **Clientes Concurrentes:**
  - Hasta 11 terminales de jurados (computadoras, tablets o teléfonos) vía Wi-Fi local sin internet; la cantidad configurada por evento puede ser par o impar, de 1 a 11.
  - 1 pantalla pública o monitor de sala (proyector).
  - 1 mesa de control (Admin / Organizador).
- **Onboarding LAN:** Detección automática de IP del host (ej. `http://192.168.1.X:3000`). Códigos QR y enlaces individuales para los jurados (`/juez/<codigo>`).

---

## 2. Endpoints REST

### Acceso y permisos acordados

- La mesa usa un PIN configurable. Tras autenticarse, el navegador mantiene el acceso al recargar hasta cerrar sesión o cambiar el PIN; el cambio de PIN invalida los accesos anteriores.
- Cada jurado accede mediante su enlace o QR individual sin PIN adicional. La mesa puede reemplazar el enlace, desactivar el anterior y cerrar sus conexiones activas.
- El servidor debe verificar la identidad y los permisos en cada operación REST y conexión WebSocket. Un jurado solo puede cargar y consultar sus propias notas, nunca las de otros jurados; la mesa puede ver todas. Los eventos se filtran por destinatario para preservar la puntuación ciega.
- Si se olvida el PIN, se puede restablecer desde la computadora que ejecuta el servidor sin borrar notas ni configuración. Los mecanismos concretos de sesión, recuperación del PIN y revocación de conexiones existentes quedan pendientes de especificación.

### 2.1. Configuración General (`/api/config`)
- **`GET /api/config`**: Devuelve parámetros del evento (nombre, sede, fecha, descarte de notas extremas, tope de duración de audio y modo de proyección).
- **`PUT /api/config` / `POST /api/config`**: Actualiza parámetros generales del evento.

### 2.2. Jurados (`/api/judges`)
- **`GET /api/judges`**: Lista de jurados registrados, código único de acceso (`code`), estado (`active`) y conteo de rutinas puntuadas.
- **`POST /api/judges`**: Da de alta un jurado. La cantidad configurada para el evento puede ser par o impar, de 1 a 11. Retorna ID y acceso individual.
- **`DELETE /api/judges/:id`**: Da de baja un jurado.

### 2.3. Categorías y Criterios
- **`GET /api/categories`**: Devuelve las dimensiones clasificatorias (`Edad`, `Estilo`, `Modalidad`).
- **`GET /api/criteria`**: Criterios de evaluación (Técnica, Performance, Coreografía, Presentación) con sus pesos, puntajes mínimos, máximos y formato de decimales.

### 2.4. Rutinas y Escenario (`/api/routines`)
- **`GET /api/routines`**: Lista de rutinas en orden de salida oficial con competidor, coreografía, academia, categoría y estado escénico (`pending`, `on_stage`, `closed`).
- **`POST /api/stage/active`**: Mesa de control define cuál rutina está "En Escenario". Emite evento WebSocket inmediato.

### 2.5. Calificaciones Numéricas (`/api/scores`)
- **Reglas funcionales acordadas:** el descarte opcional opera por criterio a partir de cuatro notas recibidas y elimina una mínima y una máxima; con menos se promedian todas. Cada promedio se normaliza como `(promedio - mínimo) / (máximo - mínimo)` y se multiplica por su peso porcentual; los pesos suman 100 % y el total se expresa sobre 100 puntos. El máximo debe ser mayor que el mínimo. No se redondean cálculos intermedios y el total final se redondea a dos decimales. Los totales redondeados iguales empatan. Se requieren las notas de todos los jurados asignados para cerrar o publicar el resultado oficial. Las demás reglas de desempate y cambios administrativos están en `concepts_brief.md`, sección 3. Sus contratos concretos aún están pendientes de definición.
- **`POST /api/scores`**:
  - Payload ligero (< 1 KB):
    ```json
    {
      "routine_id": "r1",
      "judge_id": "j1",
      "out_of_order": false,
      "scores": {
        "tec": 8.5,
        "perf": 9.0,
        "core": 8.0,
        "pres": 10.0
      }
    }
    ```
  - Guarda de inmediato en SQLite sin bloquear la interfaz del jurado.
  - El jurado puede corregirla antes de cerrarla. Después, el administrador puede reabrirla para que la corrija. Si el resultado ya se publicó, al terminar la corrección se actualiza automáticamente lo que se muestra en pantalla, tanto en modo manual como automático. Los contratos de reapertura y publicación quedan pendientes de definición.

### 2.6. Devolución de Audio en Segundo Plano (`/api/audio/upload`)
- La grabación debe realizarse dentro de DanzApp. Para permitirla desde dispositivos de la LAN se investigará HTTPS local con certificado de confianza instalable mediante un asistente, con descarga local o distribución manual. Se busca reutilizar la configuración por dispositivo con la misma computadora servidor y comprobar micrófono y acceso seguro antes del evento. La instalación, la identidad del servidor, la duración del certificado y la compatibilidad real de Windows 7/10/11 y Android quedan pendientes de validación.
- Si no se puede grabar, el jurado puede enviar notas sin audio; se le informa la ausencia y el motivo disponible, y la mesa ve la alerta en la rutina. Cuando se graba, se muestra la duración.
- El límite de grabación es 2 minutos y 30 segundos por defecto, configurable por el administrador. Mientras se graba se envían fragmentos de aproximadamente cinco segundos. El navegador conserva una copia local completa hasta la confirmación del servidor de que recibió el audio completo; los fragmentos pendientes se reintentan al reconectar. Se muestran los estados y errores al jurado y a la mesa. Los contratos de fragmentos, confirmación, reintentos y recuperación quedan pendientes de especificación y pruebas.
- **`POST /api/audio/upload`**:
  - `multipart/form-data`: archivo de voz (`audio/webm;codecs=opus`), `routine_id`, `judge_id`.
  - Transferencia asíncrona sin congelar la pantalla.
  - Almacenamiento físico en `/data/audios/<Rutina_ID>/<Juez_ID>_<archivo>.webm`.

### 2.7. Planillas Organizador (Excel y ZIP)
- **`GET /api/organizer/template`**: Descarga planilla Excel (`.xlsx`) en blanco con las columnas oficiales y categorías.
- **Importación Excel:** se sube el `.xlsx` y se presenta una vista previa antes de agregar participantes. Las filas válidas pueden importarse; las incorrectas quedan pendientes y pueden corregirse en DanzApp. Se advierte si una persona ya está cargada. Los contratos de previsualización, confirmación y corrección de filas aún deben definirse.
- **`GET /api/export/audios-zip`**: Genera y descarga un archivo `.zip` con todos los audios clasificados por rutina y jurado.

---

## 3. WebSocket en Tiempo Real (`/ws`)
- Handshake inicial: `{ "type": "identify", "payload": { "role": "admin" | "judge" | "projection", "code": "j1" } }`.
- Eventos de broadcast:
  - `stage:cue`: Notifica cuál rutina está en escena.
  - `score:submitted`: Notifica actualización de notas en mesa de control.
  - `routines:imported`: Notifica importación masiva desde Excel.
  - `judge:created`: Notifica alta de nuevo jurado.
  - `audio:uploaded`: Notifica recepción exitosa del audio en segundo plano.
