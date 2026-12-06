# 1.3.1 — Corrección de inicialización

- Renombrado `top` a `awTopBar`.
- Icono vacío explícito para evitar solicitud favicon.ico.
- Referencias de recursos actualizadas para evitar caché.
- Sin nueva migración SQL. Validación funcional pendiente.

# 1.3.0 — Nueva administración (candidata)

- Menú lateral contextual y rutas hash.
- Espacios de banco y alumno, listados, operaciones colectivas.
- Editor lateral y revisión previa de importaciones.
- RPC administrativa de actividad y repaso.
- Pruebas reales pendientes.

# Historial de cambios — GenTest Practica
## 1.2.0 — 06/12/2026
Gestión avanzada de bancos: alta, edición con revisión, duplicación, selección masiva, filtros, lotes, papelera, restauración, purga condicionada, temas y exportación. SQL gestion_bancos_1.2.0.sql. Pendientes fusión y auditoría; sin pruebas reales.
### Edición documental consolidada (mismo código)
Nueve documentos de continuidad, archivo histórico, migraciones disponibles y matriz de pruebas. No se modifica código ni SQL. Se conserva número 1.2.0 por tratarse de documentación.


## [1.1.0] — 2026-11-22
- Gestión de preguntas por banco: búsqueda, paginación, edición, activación/desactivación.
- Gestión básica de temas: alta, renombrado y eliminación solo de temas vacíos.
- Exportación de banco a Excel.
- Detección de duplicados por enunciado normalizado durante la importación Excel, tanto en archivo como en banco.
- Eliminación segura de bancos vacíos.
- Sin migraciones SQL nuevas. Conserva historial de respuestas al desactivar preguntas.
- Limitación deliberada: no se permite renombrar un tema con preguntas desde esta interfaz sin una operación transaccional; no se borran preguntas con historial.
- Pruebas: comprobación sintáctica local; pendiente validación con Supabase real.


Se adopta [SemVer](https://semver.org/lang/es/) desde la versión **1.0.0**.

## [1.0.0] — 2026-11-22

**Primera versión base oficial.** Consolidación documental y renumeración de la entrega previamente identificada como **v1.9**. No se incorporan nuevas funcionalidades ni cambios de esquema respecto a dicha entrega.

### Funcionalidades incluidas en la línea base
- Registro con datos personales obligatorios y acceso sujeto a aprobación administrativa.
- Panel administrativo: centro de control, usuarios, bancos de preguntas y laboratorio de pruebas.
- Acceso del administrador a la interfaz de alumno y retorno al panel, con modo demostración sin registrar respuestas.
- Fichas de alumnos, permisos por banco y estadísticas administrativas.
- Importación de preguntas desde Excel y bancos/temas.
- Práctica de test, repaso espaciado, errores pendientes, historial y estadísticas del estudiante.
- Centro de control con tareas pendientes, actividad de siete días y alertas académicas.

### Historial anterior (nombres de entrega, no SemVer)
- **v1.9:** centro de control administrativo y alertas académicas (SQL histórico v7).
- **v1.8:** registro con datos personales obligatorios (SQL histórico v6).
- **v1.7:** eliminación de «Vista alumno» redundante y acceso como alumno en demostración.
- **v1.6:** navegación de regreso desde alumno a administrador (SQL histórico sin cambios).
- **v1.5:** listado y ficha de usuarios, fecha de último inicio de sesión (SQL histórico v5).
- **v1.4:** ampliación de perfiles y estadísticas administrativas (SQL histórico v4).
- **v1.3 y anteriores:** estabilización de autenticación, bancos, práctica y repasos; SQL inicial y ampliaciones históricas.

> Las denominaciones anteriores documentan la secuencia de entregas, no una serie SemVer retroactiva. La numeración SQL v1–v7 es independiente de la versión de la aplicación.

## Política para próximas entregas
- **1.0.1**: arreglo compatible sin función nueva.
- **1.1.0**: función nueva compatible con la versión actual.
- **2.0.0**: cambio incompatible.

Cada entrega deberá registrar fecha, cambios, archivos afectados, migraciones SQL requeridas, compatibilidad y pruebas realizadas. No se declarará una prueba en producción como realizada si no se ha ejecutado.


## Actualización 1.2.1
## 1.2.1 (candidata)
Revocación de privilegios, validación de sesiones y respuestas, acceso histórico, grupos de revisión, importación transaccional, integridad banco/tema/lote, índices y contadores retrospectivos. Sin pruebas de producción.


## Actualización 1.3.2
Se encapsula admin-workspace.js en una función autoejecutable para evitar colisiones globales (start, top y otros nombres internos), manteniendo las sustituciones explícitas de funciones anteriores. Sin cambios SQL ni autenticación. Pruebas: node --check de 12 scripts; instanciación de declaraciones globales en un contexto VM compartido, sin ejecutar cuerpos; referencias HTML locales verificadas. Intento de prueba Chromium bloqueado por política del entorno (ERR_BLOCKED_BY_ADMINISTRATOR); navegación y autenticación real pendientes. Entrega en COMPLETA y WEB, mismo código, WEB sin SQL ni documentación interna.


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
