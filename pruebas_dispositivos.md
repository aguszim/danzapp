# Pruebas de dispositivos — DanzApp

## 24 de noviembre de 2026: Moto G31, Android 12

- La maqueta se abrió en el teléfono mediante `localhost` usando USB y ADB. La persona que realizó la prueba confirmó que pudo grabar y reproducir audio.
- La computadora y el teléfono se conectaron a la misma red Wi-Fi. Se instaló manualmente en el teléfono una autoridad certificadora temporal de prueba y se abrió la maqueta por HTTPS usando la dirección local del servidor. El servidor registró la solicitud del teléfono y la persona confirmó que el navegador solicitó permiso de micrófono y que la grabación se escuchó.
- La persona confirmó que grabar, pausar, reanudar y reproducir funciona en esta prueba HTTPS.
- Esta prueba usa un certificado temporal y un servidor de archivos de prueba; no valida la instalación automatizada del certificado, el servidor final de DanzApp, el envío de audio en fragmentos, persistencia, recuperación ante cortes ni otros dispositivos. Windows 7 queda pendiente.
- Al terminar las pruebas debe eliminarse del teléfono la autoridad de certificación de prueba y retirarse el archivo de Descargas.
