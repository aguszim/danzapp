# Sistema de Puntuación de Danza (DanzApp) — Blueprint de Arquitectura

## System Overview

Este proyecto contiene una maqueta frontend empaquetada en `maqueta.html`. El sistema previsto deberá operar desde una computadora servidora en una red local sin Internet; la maqueta actual todavía no implementa ese servidor.

La aplicación coordina tres roles simultáneos en el evento presencial:
1. **Servidor / Mesa de Control (Admin y Organizador):** Administra participantes, categorías, criterios de evaluación, jueces, y monitorea el avance del certamen.
2. **Terminales de Jueces (Tablets / Laptops):** Interfaces de puntuación ciega con captura de audio para devoluciones habladas.
3. **Pantalla Pública (Proyector):** Visualización en pantalla gigante de resultados, banners de tiempos muertos, ranking y podio.

---

## Qué hace cada parte (Módulos y Vistas)

La interfaz se estructura a través de una barra de navegación superior con 6 vistas principales, además de un panel auxiliar de desarrollo:

### 1. Configuración / Admin (`n === "admin"`)
- **Datos generales del evento:** Edición de sede y fecha del certamen (`t.venue`, `t.date`).
- **Gestor de Categorías (`g`):** Organización en 3 dimensiones configurables:
  - **Edad:** Segmentación etaria (ej. Infantil, Juvenil, Adulto).
  - **Estilo:** Géneros dancísticos (ej. Urbano, Contemporáneo, Clásico, Folklore).
  - **Modalidad:** Formatos escénicos (ej. Solo, Dúo, Grupo).
  - Permite habilitar/deshabilitar grupos, renombrar ítems, agregar nuevas opciones y eliminar existentes con confirmación modal.
- **Gestor de Jueces (`O`):**
  - Alta y baja de hasta 6 jueces concurrentes.
  - Generación de código de acceso (`code`) y visualización/copia de URL local para tablets (`http://192.168.1.10:3000/juez/<code>`).
  - Contador de rutinas calificadas por cada juez en la sesión.
- **Criterios de Puntuación (`T`):**
  - Tabla de criterios (ej. Técnica, Performance, Coreografía, Presentación).
  - Configuración de puntaje mínimo, máximo, multiplicador de peso (`weight`) y soporte de decimales (`decimals`).
  - Toggle global para **descartar la nota más alta y la más baja** (`H`) cuando hay 3 o más jueces.

### 2. Rutinas (`n === "rutinas"`)
- **Carga de Participantes:** Formulario para registrar competidor, coreografía, academia, y seleccionar edad, estilo y modalidad.
- **Detección de Duplicados:** Alerta inmediata cuando un participante ya está cargado con la misma coreografía (`Qy`).
- **Tabla de Orden de Salida:**
  - Reordenamiento visual mediante **Drag & Drop** táctil/ratón (`PointerEvents` con `requestAnimationFrame`), botones de subida/bajada secuencial, o entrada numérica directa.
  - Filtros combinados por estado (Todas / Completas / Incompletas), edad, estilo y modalidad.
  - Selector de vista agrupada por Estilo o Modalidad sin alterar los números de orden de presentación oficial.
  - Edición en ventana modal de cualquier rutina registrada.

### 3. Vista Juez (`n === "juez"`)
- **Puntuación Ciega:** Planilla de evaluación individual donde cada juez califica sin ver los puntajes de los demás.
- **Selector de Juez Activo:** Permite cambiar el juez simulado en pantalla para pruebas locales.
- **Simulador de Vista Móvil / Tablet:** Enmarca la pantalla en un viewport restringido representativo de un dispositivo táctil de 440px.
- **Navegación entre Rutinas:** Botones "Anterior" y "Siguiente" con barra de progreso porcentual.
- **Buscador de Emergencia / Rutinas fuera de orden:** Permite puntuar a un participante que salió antes o después de lo programado, marcando el registro con la etiqueta `FUERA DE ORDEN` (`outOfOrder: true`).
- **Sliders y Campos Numéricos:** Controles sincronizados por criterio con rangos y pasos configurados en Admin.
- **Devolución por Voz:**
  - Grabador de audio basado en `navigator.mediaDevices.getUserMedia` y `MediaRecorder`.
  - Visualizador de ondas en tiempo real mediante `AudioContext` y `AnalyserNode`.
  - Controles de Iniciar, Pausar / Cortar, Reanudar y Detener.
  - Reproductor de audio integrado para escuchar la grabación antes de enviarla.
  - Advertencia modal antes de enviar si no se adjuntó mensaje de voz.

### 4. Configuración del Vivo (`n === "vivo"`)
- **Previsualización Segura (Off-Air):** Espacio donde el operador prepara lo que saldrá al proyector sin impactar la transmisión actual.
- **Modos de Proyección:**
  - *Manual:* Selección puntual de rutina.
  - *Automático post-devolución:* Pantalla de espera interactiva hasta la publicación oficial.
  - *Ganadores:* Visualización de podio o clasificación.
- **Controles de Contenido ("Qué mostrar"):**
  - Última rutina calificada, Ranking general de la categoría, o Podio (1º, 2º y 3º puesto).
  - Casillas de verificación para exhibir u ocultar desglose de criterios, total ponderado, puesto y nombres de jueces.
- **Gestión de Banner:** Carga de imagen local para momentos de pausa/tiempos muertos.
- **Botón "Enviar a Proyección en vivo":** Copia el estado de previsualización al canal público en vivo.
- **Botón "Ver Proyección en vivo":** Lanza la ventana emergente independiente que emula el monitor del proyector.

### 5. Proyección en vivo (`n === "proyeccion"`)
- Vista interna de monitoreo que refleja exactamente lo que se está emitiendo por el proyector.
- Permite al operador confirmar visualmente la transmisión sin moverse de la pestaña de control.

### 6. Mesa de Control / Organizador (`n === "org"`)
- **Monitor Global:** Detección de saltos en el orden programado y estado de avance de planillas.
- **Líderes en Tiempo Real:** Podio dinámico con medallas de oro, plata y bronce según los filtros vigentes.
- **Tabla Detallada con Progreso:** Barras de porcentaje de jueces que ya enviaron su planilla por rutina.
- **Matriz de Jueces por Rutina:** Desglose completo juez por juez y criterio por criterio con comentarios y estado.
- **Cierre / Reapertura de Categoría:** Bloqueo de calificaciones por categoría dancística.
- **Exportación:** Descarga simulada de la base de datos en formato JSON (`competencia.db.json`).

### 7. Menú Desarrollador (Acceso restringido)
- Acceso protegido por usuario y contraseña. En la versión actual se configuran en `desarrollador.json`, fuera del repositorio (ver `codigo-fuente/README.md`).
- Configuración de marca: reemplazo de logo, personalización de tipografías (`Fraunces`, `Manrope`, `Georgia`, `Arial`) y edición en dos partes del nombre de la competencia.

---

## Cómo está armado el flujo de puntaje

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Administrador / Operador
    actor Juez as Tablet Juez (LAN)
    actor Publico as Proyector Sala
    participant Estado as Estado React (sc)
    
    Admin->>Estado: Define categorías, criterios (pesos) y jueces
    Admin->>Estado: Registra y ordena rutinas (orden 1..N)
    Note over Juez: Accede vía http://<IP>:3000/juez/<code>
    Juez->>Estado: Selecciona rutina (en orden o búsqueda)
    Juez->>Estado: Ajusta sliders de notas por criterio
    opt Devolución de audio
        Juez->>Juez: Graba mensaje de voz (WebAudio / MediaRecorder)
    end
    Juez->>Estado: Envía puntaje + audio (ap())
    Estado->>Estado: Calcula promedio con o sin descarte (ku())
    Estado->>Estado: Multiplica promedio × peso y actualiza ranking (Bn)
    Admin->>Estado: Previsualiza en "Configuración del Vivo"
    Admin->>Estado: Pulsa "Enviar a Proyección en vivo" (Ry())
    Estado->>Publico: Proyector actualiza pantalla (Rutina, Podio o Ranking)
    Admin->>Estado: Cierra la categoría evaluada en "Organizador"
```

### Reglas actuales de cálculo de la maqueta (`ku`):

Estas reglas describen el prototipo actual. La regla acordada para el sistema futuro aplica el descarte desde cuatro notas recibidas, como se detalla en `concepts_brief.md`; la maqueta todavía no incorpora ese cambio.
1. **Por cada criterio (`T`):** Se reúnen las notas numéricas emitidas por los jueces activos.
2. **Descarte facultativo (`H`):** Si está activo y hay $\ge 3$ notas para ese criterio, se descartan la nota mínima y la nota máxima antes del promedio.
3. **Ponderación:** Se calcula el promedio del criterio y se multiplica por su peso (`weight`).
4. **Total acumulado:** Corresponde a la suma de los valores ponderados de todos los criterios.
5. **Ranking (`Bn`):** Ordenamiento descendente por total ponderado para determinar los puestos (1º, 2º, 3º, etc.).

---

## Qué está incompleto o es solo maqueta visual

Al inspeccionar exhaustivamente la implementación actual, se identifican los siguientes puntos que requieren desarrollo en fases posteriores:

| Componente / Característica | Estado Actual en la Maqueta | Requerimiento para Producción LAN |
| :--- | :--- | :--- |
| **Persistencia de Datos** | En memoria RAM (React `useState`). Si se recarga la página, se pierde toda la información. | Base de datos local (SQLite o motor relacional liviano) en la máquina servidora. |
| **Arquitectura de Red / Servidor** | Enlaces fijos hardcodeados (`http://192.168.1.10:3000/juez/code`). No hay servidor HTTP/WebSocket activo. | Servidor backend local (ej. Node.js Express, Go o Python FastAPI) que sirva las rutas reales en la IP de la máquina host. |
| **Sincronización en Tiempo Real** | Simulada en una única instancia React monolítica que renderiza todas las pestañas juntas. | WebSockets o Server-Sent Events (SSE) para empujar notas desde tablets y actualizar proyector y mesa sin recargar. |
| **Almacenamiento de Audio** | Blobs en memoria del navegador (`URL.createObjectURL`). | Endpoint de subida (`multipart/form-data`) que guarde los archivos `.webm` en el disco del servidor LAN. |
| **Proyección en Pantalla Gigante** | Ventana emergente generada con `document.write` mediante el botón `Ver Proyección en vivo`. | Ruta web independiente (`/proyeccion` o `/vivo`) optimizada para pantalla completa en el monitor secundario o PC del proyector. |
| **Datos Iniciales Hardcodeados** | Variables `ay` (3 jueces), `fy` (8 competidores) e `iy` (categorías predefinidas) listas en código. | Inicialización limpia desde base de datos, con arranque en cero para eventos nuevos. |
| **Descarga de Respaldo** | Genera un archivo estático descargable desde memoria del navegador (`xy`). | Proceso automático de copias de seguridad incrementales en disco local. |

---

## Invariants & Side Effects

### Invariants:
- El número máximo de jueces concurrentes está acotado estrictamente a 6 (`O.length <= 6`).
- Ninguna puntuación de un juez es visible para otro juez dentro de la vista `juez` (puntuación ciega preservada).
- La vista de previsualización (`vivo`) y la transmisión en vivo (`proyeccion`) mantienen canales de estado desacoplados; nada sale al aire sin pulsar explícitamente "Enviar a Proyección en vivo".
- El cálculo de descarte mayor y menor solo se aplica cuando el conjunto de notas válidas para el criterio es $\ge 3$.

### Side Effects:
- `navigator.mediaDevices.getUserMedia`: Solicita acceso al hardware de micrófono en el dispositivo del cliente.
- `window.open` / `document.write`: Genera ventanas secundarias para emular la proyección externa.
- `document.execCommand('copy')`: Escribe las URLs de acceso en el portapapeles del sistema operativo.
- `URL.createObjectURL` / `URL.revokeObjectURL`: Asigna y libera memoria para previsualizaciones de imágenes y audio.

---

## Verification
- Para revisar la maqueta actual: abrir `maqueta.html` en un navegador compatible. La compatibilidad específica todavía debe comprobarse en los dispositivos previstos.
- Verificar que la navegación entre las 6 pestañas principales funcione sin excepciones de consola (`Uncaught TypeError`).
