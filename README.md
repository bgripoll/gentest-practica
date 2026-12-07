# GenTest Practica 2.0.0

Paquete de publicación estático. No desplegar ni activar hasta autorización expresa y cumplimiento del protocolo H incluido en COMPLETA.

La configuración pública se encuentra en `js/config-publicacion.js`. Está bloqueada (`enabled: false`), con registro y recuperación desactivados. Verificar el proyecto, la clave pública (no secret/service_role), la URL de retorno, SMTP, aviso de privacidad y los controles de producción antes de activar. La política CSP de `index.html` está vinculada al proyecto de referencia; si cambia, revisar ambos ficheros.

Archivos desplegables: index.html, css/, js/, VERSION, README.md, CHANGELOG.md. No contiene migraciones, fixtures ni copias de seguridad.
