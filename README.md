# ESPE Community
### Nombre: Jordy Viscaino
### NRC: 36880


Aplicacion "Red Social" con uso de Keycloak para inicio de sesion con dos roles, usuario y admin

## Tecnologías

- Node.js, Express y JavaScript.
- HTML, CSS y JavaScript en el navegador.
- Keycloak con OpenID Connect, PKCE y JWT.
- Adaptador oficial `keycloak-js` servido localmente por la aplicación.
- PostgreSQL para la persistencia interna de Keycloak.
- Docker Compose.

## Ejecución con Docker

1. Instalar Docker Desktop.
2. Crear el archivo env usando env.example con el siguiente comando:

   Windows
   
   - Copy-Item .env.example .env
   
   Linux/macOS:
   
   - cp .env.example .env
   
   El archivo env es privado

3. Ejecutar el comando para montarlo automaticamente desde la raiz

   - docker compose up --build

4. Abrir http://localhost:3001.
5. Usar uno de estos usuarios de demostración:
   - Administrador: `admin`  con clave  `Admin123!`
   - Usuario: `usuario` con clave `User123!`

Para entrar y usar Keycloak entrar en http://localhost:8180. 
El realm `community`, los clientes y los usuarios se importan automáticamente al iniciar el contenedor por primera vez
las credenciales de Keycloak para su configuracion son las siguientes:
Usuario: admin
Contraseña: admin_dev_password (son temporales).

## Configuración de cuentas y Keycloak

Con keycloak se puede crear automaticamente las cuentas mas basicas 
mediante el archivo keycloak/community-realm.json.
Los usaurios y roles para este trabajo son:
- `usuario`: rol `USER`, puede crear publicaciones.
- `admin`: roles `USER` y `ADMIN`, puede acceder al panel de administración y eliminar publicaciones.


Si el realm `community` ya existía en PostgreSQL, Keycloak mostrará `Import skipped` y conservará su configuración anterior. En ese caso, verificar en `http://localhost:8180/admin`, dentro de `community > Clients > community-app > Settings`, los siguientes valores:


Valid redirect URIs: http://localhost:3001/*
Web origins:         http://localhost:3001


Si se desea reiniciar completamente la configuración de demostración, se pueden eliminar los volúmenes y levantar nuevamente los servicios. Esta acción borra los datos locales de Keycloak:


docker compose down -v
docker compose up --build -d


Si los puertos también están ocupados, crear un archivo `.env` en la raíz y cambiar los valores `APP_PORT` y `KEYCLOAK_PORT`. Por ejemplo: `APP_PORT=3002` y `KEYCLOAK_PORT=8280`.

## Posibles problemas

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

## Puede existir un problema al inicio del sistema

Si Keycloak muestra el mensaje `Invalid parameter: redirect_uri`, entra a `http://localhost:8180/admin`, selecciona el realm `community`, abre `Clients > community-app > Settings` y verifica que en las siguientes secciones se encuentren los puertos correctos:

- **Valid redirect URIs:** `http://localhost:3001/*`
- **Web origins:** `http://localhost:3001`

Esto es necesario cuando el realm ya existe, porque `--import-realm` no reemplaza un realm existente.

## Seguridad y roles

La aplicación no almacena contraseñas. Keycloak autentica al usuario y entrega un JWT. El backend valida el token, el emisor, la audiencia y los roles antes de permitir el acceso a las operaciones protegidas.

## Capturas de pantalla


1. **Pantalla de inicio de la aplicación**
   - ![Inicio de la aplicación](docs/screenshots/01-inicio-aplicacion.png)

2. **Formulario de inicio de sesión de Keycloak**
   - ![Inicio de sesión de Keycloak](docs/screenshots/02-inicio-sesion-keycloak.png)

3. **Aplicación con sesión iniciada como admin**
   - ![Sesión de usuario](docs/screenshots/03-sesion-usuario.png)

4. **Aplicación con sesión iniciada como usuario**
   - ![Sesión de administrador](docs/screenshots/04-sesion-admin.png)

5. **Configuración de Keycloak y usuarios del realm**
   - ![Configuración de Keycloak y usuarios](docs/screenshots/05-configuracion-keycloak-usuarios.png)

