# Estado de implementación — avance incompleto

Este paquete no es un programa listo para una competencia.

Se separó el JavaScript de la maqueta en `trabajo/`, se comprobó su equivalencia sintáctica y se revisó la navegación básica de las seis pantallas. El código sigue compilado y los flujos completos no se verificaron.

En `servidor/` hay un servidor de desarrollo limitado a `127.0.0.1` y una primera capa SQLite con pruebas. La API de notas guarda antes de responder, recupera una nota y permite actualizarla. Las pruebas comprueban persistencia tras cerrar y reabrir, copia de la base cerrada, validación de datos y errores de apertura y escritura. Se compiló el código para Linux y Windows; el ejecutable de Windows no se probó en Windows ni se afirma compatibilidad con Windows 7.

La interfaz todavía no se conecta a esta API: sigue siendo una maqueta que mantiene los datos en memoria. Tampoco se guardan categorías, jurados, rutinas ni configuración. No están implementados los accesos o la privacidad, el flujo de competencia, la sincronización, el trabajo sin conexión, las reglas finales de puntaje, la proyección conectada, Excel ni la grabación y transmisión persistente de audio. No utilizar en eventos ni exponer el servidor a la red.

Para ejecutar las pruebas desde `servidor/`, con Go 1.26 y las dependencias instaladas: `go test ./...`.
