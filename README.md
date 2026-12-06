# GenTest Practica 1.3.0 — Nueva administración

Versión candidata. Conservar copia 1.2.1 y respaldo de Supabase. Ejecutar únicamente `supabase/migraciones/administracion_1.3.0.sql` después de verificar 1.2.1. Publicar index.html, css/ y js/ en raíz del alojamiento; no publicar documentación ni SQL. Ctrl+F5. Probar según documentacion/CONTROL_CALIDAD.md. Si falla, volver a publicar los archivos 1.2.1; la RPC adicional no cambia datos.

# GenTest Practica 1.2.1 — candidata a instalación
Actualización de seguridad desde 1.2.0. No reinstalar migraciones antiguas.
1. Hacer copia de seguridad de Supabase y conservar el ZIP 1.2.0.
2. En SQL Editor ejecutar supabase/preflight_1.2.1.sql. Si algún resultado no es cero, detenerse y enviar resultados. No borrar datos.
3. Preferentemente probar en un proyecto de ensayo con esquema equivalente. Ejecutar íntegramente supabase/migraciones/seguridad_1.2.1.sql una sola vez. Es transaccional; si falla, no publicar el frontend.
4. Publicar index.html, css/ y js/ juntos; recargar. No publicar documentación ni SQL en GitHub Pages.
5. Probar registro, práctica, abandono, repaso, estadísticas, importación, edición, papelera, lotes y permisos con alumno y administrador. Consultar CONTROL_CALIDAD.
La migración revoca inserción directa de preguntas; el frontend antiguo no puede importar después de migrar. Coordinar ambos cambios. No hay rollback automático: restaurar copia si es imprescindible, evitando perder actividad posterior.
No se ha ejecutado SQL contra Supabase ni se ha probado en navegador conectado. No es una versión certificada para producción.
