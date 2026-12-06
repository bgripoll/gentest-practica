# GenTest Practica 1.3.2

Corrección de conflictos de nombres en administración. Publicar todo el paquete WEB en la raíz de GitHub Pages. No requiere nueva migración si se instaló 1.3.0. Recargar con Ctrl+F5. Prueba funcional pendiente.


## 1.3.3 — Candidata de desarrollo
Base 1.3.2 operativa según el usuario. Alcance aprobado M01–M16, M19, M20, M22; excluidos M17, M18, M21. Exámenes programados reservados a 1.4.0.

Implementación inicial: botones de regreso, memoria de listados en sesión, importación antes del historial, arrastrar y soltar con confirmación, historial paginado, estadísticas por cinco apartados mediante RPC paginada, detalle de pregunta, buscador global, preferencias de columnas y densidad en tablas comunes, calidad por reglas deterministas, objetivos de cobertura, incidencias de alumnos con RLS, seguimiento por último acceso y porcentaje histórico, exportación Excel/JSON. Se corrige el acceso a estado del editor encapsulado.

Pendientes de completar: gráficos de evolución y resumen, evolución individual de pregunta, detección de duplicados aproximados, acceso directo fiable a cada resultado de búsqueda, paginación servidor de gestión de preguntas e historial de lotes, extensión de preferencias a todas las tablas, seguimiento de repasos y actividad real, acceso directo desde incidencias al editor, comprobación del formato Excel de 14 columnas. La exportación JSON es de contenido vigente, no una copia integral de la base ni restaurador. Los informes incluyen respuestas históricas de estudiantes, excluyen administradores; el listado de alumnos estadístico solo incluye quienes respondieron. No se garantiza aún el cumplimiento íntegro de las 19 mejoras.

Instalación: guardar copia de la versión 1.3.2 y de Supabase; ejecutar únicamente supabase/migraciones/mejoras_1.3.3.sql en SQL Editor antes de publicar WEB. Si falla, detener la actualización. Publicar contenido WEB en main, conservar estructura css/js, refrescar. No repetir migraciones anteriores. Nuevo archivo js/admin-enhancements.js. No se requiere eliminar archivos de la estructura limpia 1.3.2.

Control: node --check de 13 JS y concatenación en orden HTML, 15 referencias locales verificadas. No se ha ejecutado SQL en PostgreSQL ni pruebas de navegador/autenticación/RLS. Validar navegación, importación, edición, estadísticas con más de 1000 preguntas, acceso alumno e incidencias con dos cuentas, permisos y exportación antes de considerar operativa. Mantener 1.3.2 para reversión web; no eliminar datos nuevos al revertir.

## 1.3.4 — Correcciones C01–C15
- Avisos cerrables; éxitos caducan a los 3 segundos.
- Selector exclusivo de administradores, carga directa por perfil, modo y ruta conservados por pestaña; no se reanuda un test en curso tras recarga.
- Acceso real registrado al entrar o volver a la pestaña (límite local 60 segundos); actividad histórica estimada a partir de sesiones, respuestas y autenticación, sin inventar visitas. Días activos cuentan solo accesos registrados desde esta versión, zona Europe/Madrid.
- RPC protegidas por rol; modo alumno del administrador mantiene simulación sin persistencia académica.
- Instalación: ejecutar supabase/migraciones/correcciones_1.3.4.sql después de 1.3.3 y publicar WEB.
- Pendiente validar en Supabase real y navegador con cuentas reales. No se completan funcionalidades parciales de 1.3.3 en esta corrección.
