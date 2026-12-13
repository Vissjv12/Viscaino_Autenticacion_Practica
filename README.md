# ESPE Community

Aplicación web monolítica para demostrar autenticación y autorización con Keycloak. Un usuario autenticado puede consultar y crear publicaciones; un usuario con rol `ADMIN` puede acceder al panel de administración y eliminar publicaciones.

## Tecnologías

- Node.js, Express y JavaScript.
- HTML, CSS y JavaScript en el navegador.
- Keycloak con OpenID Connect, PKCE y JWT.
- Adaptador oficial `keycloak-js` servido localmente por la aplicación.
- PostgreSQL para la persistencia interna de Keycloak.
- Docker Compose.

## Ejecución con Docker

1. Instalar Docker Desktop.
2. Crear el archivo `.env` a partir de `.env.example`:

   PowerShell:

   ```powershell
   Copy-Item .env.example .env
   ```

   Linux/macOS:

   ```bash
   cp .env.example .env
   ```

   El archivo `.env` es únicamente para desarrollo local y no debe publicarse en GitHub.

3. Ejecutar desde la raíz del proyecto:

   ```bash
   docker compose up --build
   ```

4. Abrir `http://localhost:3001`.
5. Usar uno de estos usuarios de demostración:
   - Administrador: `admin` / `Admin123!`
   - Usuario: `usuario` / `User123!`

Keycloak estará disponible en `http://localhost:8180`. El realm `community`, los clientes y los usuarios se importan automáticamente al iniciar el contenedor por primera vez.

## Configuración de cuentas y Keycloak

No es necesario crear las cuentas manualmente en una instalación nueva. El archivo `keycloak/community-realm.json` crea automáticamente:

- `usuario`: rol `USER`, puede crear publicaciones.
- `admin`: roles `USER` y `ADMIN`, puede acceder al panel de administración y eliminar publicaciones.

Estas credenciales son únicamente para demostración local y no deben utilizarse en producción.

Si el realm `community` ya existía en PostgreSQL, Keycloak mostrará `Import skipped` y conservará su configuración anterior. En ese caso, verificar en `http://localhost:8180/admin`, dentro de `community > Clients > community-app > Settings`, los siguientes valores:

```text
Valid redirect URIs: http://localhost:3001/*
Web origins:         http://localhost:3001
```

Si se desea reiniciar completamente la configuración de demostración, se pueden eliminar los volúmenes y levantar nuevamente los servicios. Esta acción borra los datos locales de Keycloak:

```bash
docker compose down -v
docker compose up --build -d
```

Los mensajes de los contenedores muestran los puertos internos (`3000` para la aplicación y `8080` para Keycloak). Para acceder desde el navegador se deben utilizar los puertos publicados por Docker: `3001` y `8180`.

Si esos puertos también están ocupados, crear un archivo `.env` en la raíz y cambiar los valores `APP_PORT` y `KEYCLOAK_PORT`. Por ejemplo: `APP_PORT=3002` y `KEYCLOAK_PORT=8280`.

## Verificación y solución de problemas

Ejecutar los comandos desde la carpeta raíz del proyecto, donde se encuentra este archivo:

```bash
docker compose down
docker compose up --build -d
docker compose ps
```

En `docker compose ps` debe aparecer el mapeo `0.0.0.0:3001->3000/tcp` para `app` y `0.0.0.0:8180->8080/tcp` para `keycloak`. Si `app` aparece como `Exited`, consultar su error con:

```bash
docker compose logs app
```

Si `docker compose ps` no muestra esos puertos, verificar la configuración efectiva:

```bash
docker compose config
```

El navegador debe abrir `http://localhost:3001`; no se debe usar el puerto interno `3000`. Keycloak debe abrirse en `http://localhost:8180`; el puerto interno `8080` solo se utiliza dentro de la red de Docker.

La versión actual de Keycloak ya no publica el adaptador JavaScript en `/js/keycloak.js`. Por eso el proyecto instala `keycloak-js` con NPM y lo sirve desde `/vendor/keycloak.js`.

Si Keycloak muestra `Invalid parameter: redirect_uri`, entra a `http://localhost:8180/admin`, selecciona el realm `community`, abre `Clients > community-app > Settings` y verifica:

- **Valid redirect URIs:** `http://localhost:3001/*`
- **Web origins:** `http://localhost:3001`

Esto es necesario cuando el realm ya existÃ­a, porque `--import-realm` no reemplaza un realm existente.

## Seguridad y roles

La aplicación no almacena contraseñas. Keycloak autentica al usuario y entrega un JWT. El backend valida el token, el emisor, la audiencia y los roles antes de permitir el acceso a las operaciones protegidas.

## Capturas de pantalla

Agregar aquí las capturas de la página pública, inicio de sesión, muro autenticado y panel de administración después de ejecutar la aplicación.
