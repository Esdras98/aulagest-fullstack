# AulaGest — Avance del reto Full Stack

Proyecto independiente con frontend HTML/CSS/JavaScript, API REST Express, MongoDB Atlas, JWT y bcryptjs.

## Instalación

1. Instala Node.js (20 o superior).
2. Ejecuta `npm install` desde la carpeta raíz.
3. Copia `.env.example` a `.env` y configura MONGODB_URI y JWT_SECRET (mínimo 32 caracteres).
4. En MongoDB Atlas configura usuario de base de datos y acceso de red para tu entorno.
5. Ejecuta `npm start`.
6. Abre http://localhost:3000.

## Endpoints

| Método | Ruta | Autenticación | Función |
|---|---|---|---|
| GET | /api/salud | No | Comprobar servidor |
| POST | /api/auth/registro | No | Crear usuario |
| POST | /api/auth/login | No | Iniciar sesión y obtener JWT |
| GET | /api/auth/perfil | Sí | Consultar perfil |
| GET | /api/actividades | Sí | Listar las actividades propias |
| POST | /api/actividades | Sí | Crear actividad |
| PUT | /api/actividades/:id | Sí | Editar actividad y estado |
| DELETE | /api/actividades/:id | Sí | Eliminar actividad |

Para las rutas protegidas se envía `Authorization: Bearer TU_TOKEN`.

### Ejemplo de actividad JSON

```json
{"titulo":"Entregar avance del reto","materia":"Desarrollo Full Stack","completada":false}
```

## Seguridad y configuración

Nunca subir `.env`, credenciales ni archivos `node_modules/` a GitHub. `.gitignore` ya los excluye. La aplicación está diseñada para fines académicos; no sustituye una revisión de seguridad de producción.

## Despliegue

Render Web Service conectado a GitHub. Build `npm install`, Start `npm start`. Configurar `MONGODB_URI` y `JWT_SECRET` en **Environment**, y acceso de red MongoDB Atlas acorde al origen de Render.
