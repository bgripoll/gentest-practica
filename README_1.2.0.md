# GenTest Practica 1.2.0
1. Realiza una copia de seguridad de Supabase y del sitio.
2. En SQL Editor ejecuta gestion_bancos_1.2.0.sql (requiere esquema anterior completo).
3. Publica el contenido de esta carpeta en la raíz del sitio, sustituyendo la versión anterior.
4. Recarga con Ctrl+Shift+R. Administración > Bancos > Gestionar preguntas y temas.
Prueba primero en un banco de prueba: crear tema, crear pregunta, editar, seleccionar, importar, enviar lote a papelera, restaurar (queda inactivo), activar. El borrado definitivo excluye preguntas con respuestas o progreso. Las revisiones de contenido crean una pregunta nueva y archivan la anterior; no transfieren progreso. Los lotes retrospectivos solo asignan preguntas sin lote. Las importaciones antiguas conservan los contadores disponibles; los contadores nuevos empiezan en cero. Las importaciones por bloques pueden quedar parciales si falla la conexión. No se ha ejecutado la migración en el servidor real. No se incluyen todavía fusión transaccional de temas ni auditoría completa. No eliminar datos de Supabase.
