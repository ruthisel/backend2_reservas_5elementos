# BACKEND2_RESERVAS_5ELEMENTOS

## Temática del Proyecto

API RESTful backend desarrollada para **5Elementos**, una plataforma integral de gestión y reserva de talleres, encuentros y círculos holísticos. Permite a los organizadores publicar y administrar eventos con control de capacidad, y a los participantes explorar el catálogo con filtros avanzados, inscribirse con validación estricta de cupos, cancelar reservas liberando lugares automáticamente y recibir confirmaciones por correo electrónico.

---

## Tecnologías Utilizadas

- **Entorno y Framework:** Node.js, Express 5 (`type: module`)
- **Base de Datos y ODM:** MongoDB Atlas, Mongoose, `mongoose-paginate-v2`
- **Autenticación y Seguridad:** Passport.js (`passport-local`, `passport-jwt`), JSON Web Tokens (`jsonwebtoken`), Cookies `httpOnly` (`cookie-parser`), encriptación de contraseñas con `bcrypt`
- **Notificaciones:** Nodemailer (SMTP)
- **Variables de Entorno:** `dotenv`

---

## Arquitectura en Capas (DAO + Repository + DTO)

El proyecto implementa una arquitectura profesional desacoplada dentro de `src/`:

```text
src/
├── config/         # Conexión a MongoDB (db.js) y estrategias Passport (passport.config.js)
├── controllers/    # Coordinación de peticiones/respuestas HTTP y aplicación de DTOs
├── dao/            # Acceso exclusivo a modelos de Mongoose (users, events, tickets)
├── dto/            # Sanitización de datos expuestos (UserDTO, EventDTO, TicketDTO)
├── middlewares/    # Autenticación JWT, autorización por roles y manejo centralizado de errores
├── models/         # Esquemas y validaciones de Mongoose (User, Event, Ticket)
├── repositories/   # Abstracción entre servicios y DAOs
├── routes/         # Definición de endpoints REST (/api/sessions, /api/events, /api)
├── services/       # Lógica de negocio, control de cupos, sesiones y envío de emails
├── utils/          # Utilidades de hasheo (bcrypt) y firma/verificación de JWT
├── app.js          # Configuración de Express, middlewares y rutas
└── server.js       # Punto de entrada y conexión a base de datos
```

**Regla de arquitectura:** Los modelos de Mongoose se importan únicamente en la capa `dao/`. Los `services/` consumen `repositories/`, y los `controllers/` devuelven siempre respuestas filtradas mediante `DTO` (nunca exponen `password` ni documentos crudos de Mongoose).

---

## Instalación y Ejecución

1. **Clonar el repositorio e instalar dependencias:**
   ```bash
   git clone <URL_DEL_REPOSITORIO>
   cd backend2_reservas_5elementos
   npm install
   ```

2. **Configurar variables de entorno:**
   Crea un archivo `.env` en la raíz del proyecto basado en `.env.example`:
   ```env
   PORT=8080
   NODE_ENV=development
   MONGO_URL=mongodb+srv://<usuario>:<password>@<cluster>.mongodb.net/5elementos
   JWT_SECRET=clave_secreta_super_segura
   JWT_EXPIRES_IN=1h
   MAIL_HOST=smtp.gmail.com
   MAIL_PORT=587
   MAIL_USER=tu_correo@gmail.com
   MAIL_PASS=tu_contraseña_de_aplicacion
   MAIL_FROM=5Elementos <tu_correo@gmail.com>
   ```

3. **Comandos disponibles:**
   - **Iniciar en producción:** `npm start`
   - **Iniciar en desarrollo (con recarga automática):** `npm run dev`

---

## Roles del Sistema y Usuarios de Prueba

El sistema maneja tres roles con permisos jerárquicos:
- **`user` (por defecto):** Puede consultar eventos publicados, inscribirse a eventos, ver su historial de tickets y cancelar sus propias reservas.
- **`organizer`:** Puede crear eventos y editar, publicar, finalizar o cancelar únicamente sus propios eventos, además de consultar los inscriptos de sus eventos.
- **`admin`:** Acceso total para gestionar eventos y tickets de cualquier usuario u organizador.

### Cómo crear usuarios de prueba (`user`, `organizer`, `admin`)
Por seguridad, el endpoint público `POST /api/sessions/register` **no acepta el campo `role` desde el body** y asigna siempre el rol `user`. Para preparar los usuarios de prueba:

1. Registra tres cuentas mediante `POST /api/sessions/register`:
   - `participante@test.com` (queda con rol `user` por defecto)
   - `organizador@test.com`
   - `admin@test.com`
2. Ingresa a **MongoDB Atlas / MongoDB Compass** en la colección `users` y actualiza el campo `role` de las dos últimas cuentas a `"organizer"` y `"admin"` respectivamente.

---

## Listado de Endpoints

### Sesiones y Autenticación (`/api/sessions`)
| Método | Endpoint | Acceso | Descripción |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/sessions/register` | Público | Registra un usuario (`role: "user"`) y devuelve `UserDTO`. |
| `POST` | `/api/sessions/login` | Público | Valida credenciales, genera JWT en cookie `httpOnly` (`currentUser`) y devuelve `UserDTO`. |
| `GET` | `/api/sessions/current` | Autenticado | Devuelve el perfil del usuario autenticado mediante `UserDTO`. |
| `POST` | `/api/sessions/logout` | Autenticado | Elimina la cookie de sesión `currentUser`. |

### Eventos (`/api/events`)
| Método | Endpoint | Acceso | Descripción |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/events` | `organizer`, `admin` | Crea un evento en estado `draft` asignando `organizer` desde la sesión. |
| `GET` | `/api/events` | Público | Lista eventos con filtros (`status`, `category`, `location`, `dateFrom`, `dateTo`), paginación (`page`, `limit`) y orden (`sort=asc/desc`). |
| `GET` | `/api/events/:id` | Público | Obtiene el detalle de un evento por su ID. |
| `PUT` | `/api/events/:id` | Dueño u `admin` | Actualiza datos del evento (bloqueado si está `cancelled`). |
| `PATCH` | `/api/events/:id/status` | Dueño u `admin` | Cambia el estado (`draft`, `published`, `cancelled`, `finished`). |

### Tickets e Inscripciones (`/api`)
| Método | Endpoint | Acceso | Descripción |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/events/:eid/tickets` | Autenticado | Inscribe al usuario en un evento `published` con cupo disponible y envía email de confirmación. |
| `GET` | `/api/tickets/my-tickets` | Autenticado | Lista los tickets del usuario autenticado con datos del evento (`populate`). |
| `GET` | `/api/events/:eid/tickets` | Dueño u `admin` | Lista las inscripciones activas de un evento específico. |
| `PATCH` | `/api/tickets/:tid/cancel` | Dueño u `admin` | Cambia el estado del ticket a `cancelled`, libera el cupo y envía notificación por email. |

---

## Flujo Completo de Autenticación e Inscripción

1. **Registro e Inicio de Sesión:** El usuario se registra en `/api/sessions/register` (contraseña hasheada con `bcrypt`) e inicia sesión en `/api/sessions/login`. El servidor firma un JWT y lo almacena en una cookie `httpOnly` llamada `currentUser`.
2. **Autorización en Rutas Protegidas:** La estrategia `current` de Passport extrae el JWT de la cookie en cada petición protegida. Si no existe o expiró, responde `401 Unauthorized`; si el rol no tiene permisos sobre el recurso, responde `403 Forbidden`.
3. **Publicación de Evento:** Un `organizer` crea un evento (`POST /api/events`) y lo pasa a estado `published` (`PATCH /api/events/:id/status`).
4. **Inscripción y Control de Cupos:** Un `user` solicita inscripción (`POST /api/events/:eid/tickets`). El servicio valida que el evento esté `published`, que su fecha sea futura, que el usuario no tenga ya un ticket activo (`409 Conflict` si está duplicado) y calcula los cupos disponibles descontando los tickets no cancelados. Al confirmar, genera un `reservationCode` único (`TCK-XXXXXXXX`) y envía un correo con Nodemailer.
5. **Cancelación y Liberación:** Si el usuario cancela su ticket (`PATCH /api/tickets/:tid/cancel`), el registro pasa a `status: "cancelled"` con fecha `cancelledAt` sin borrarse de la base de datos, liberando ese cupo inmediatamente para nuevas reservas.

---

## Ejemplos de Uso (Request / Response)

### 1. Registro de Usuario (`POST /api/sessions/register`)
**Request Body:**
```json
{
  "first_name": "Ana",
  "last_name": "Gómez",
  "email": "ana@ejemplo.com",
  "password": "Password123!"
}
```
**Response (`201 Created`):**
```json
{
  "status": "success",
  "payload": {
    "id": "67151a9f2b8c4e0012a4b111",
    "first_name": "Ana",
    "last_name": "Gómez",
    "email": "ana@ejemplo.com",
    "role": "user"
  }
}
```

### 2. Listado Paginado de Eventos (`GET /api/events?status=published&page=1&limit=5`)
**Response (`200 OK`):**
```json
{
  "status": "success",
  "data": [
    {
      "id": "68210f3c9a1b2c0015d8e222",
      "title": "Círculo de Sonido y Meditación",
      "description": "Encuentro vivencial de armonización sonora.",
      "category": "Bienestar",
      "date": "2026-12-20T18:00:00.000Z",
      "location": "Córdoba Capital",
      "capacity": 20,
      "price": 15000,
      "status": "published",
      "organizer": {
        "id": "67151a9f2b8c4e0012a4b000",
        "first_name": "Ruth",
        "last_name": "Sosa",
        "email": "organizador@test.com",
        "role": "organizer"
      }
    }
  ],
  "page": 1,
  "limit": 5,
  "total": 1,
  "totalPages": 1
}
```

### 3. Inscripción a Evento (`POST /api/events/:eid/tickets`)
**Request Body:**
```json
{
  "quantity": 1
}
```
**Response (`201 Created`):**
```json
{
  "status": "success",
  "payload": {
    "id": "68211a4d9a1b2c0015d8e333",
    "reservationCode": "TCK-8F2A9C1B",
    "quantity": 1,
    "status": "confirmed",
    "createdAt": "2026-12-06T21:00:00.000Z",
    "cancelledAt": null,
    "user": "67151a9f2b8c4e0012a4b111",
    "event": "68210f3c9a1b2c0015d8e222"
  }
}
```

### 4. Error por Inscripción Duplicada (`409 Conflict`)
```json
{
  "status": "error",
  "message": "Ya posees una inscripción activa para este evento"
}
``