# Resumen de implementación

Se creó un MVP monolítico llamado **ESPE Community** con Express, vistas HTML/CSS y Keycloak. Incluye inicio y cierre de sesión, rutas protegidas, roles `USER` y `ADMIN`, muro de publicaciones y eliminación exclusiva para administradores. Se agregaron Docker Compose, PostgreSQL para Keycloak, configuración automática del realm, usuarios de prueba, README y validación de JWT en el backend.

Se configuraron puertos alternativos y variables de entorno para evitar conflictos: aplicación en `3001` y Keycloak en `8180` por defecto.
