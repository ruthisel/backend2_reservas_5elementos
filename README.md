# BACKEND2_RESERVAS_5ELEMENTOS

API RESTful desarrollada con Node.js, Express y MongoDB para la gestión integral de reservas, talleres, encuentros y círculos holísticos. Este proyecto corresponde a la octava pre-entrega de Backend II, implementando una arquitectura en capas desacoplada (DAO, Repositories, Services y DTO), autenticación mediante Passport y JWT en cookies HTTP-only, control estricto de cupos, liberación automática tras cancelaciones y notificaciones por correo electrónico mediante Nodemailer.

---

## Arquitectura en Capas (Patrón DAO + Repository + DTO)

El proyecto está organizado en responsabilidades bien definidas dentro de `src/`:

- **Config (`src/config/`):** Conexión a MongoDB Atlas (`db.js`) y estrategias de autenticación Passport (`passport.config.js`).
- **Models (`src/models/`):** Esquemas y validaciones de Mongoose (`User`, `Event`, `Ticket`).
- **DAO (`src/dao/`):** Acceso directo a la base de datos y consultas de agregación (`users.dao.js`, `events.dao.js`, `tickets.dao.js`).
- **Repositories (`src/repositories/`):** Capa de abstracción entre la lógica de negocio y los DAOs (`users.repository.js`, `events.repository.js`, `tickets.repository.js`).
- **Services (`src/services/`):** Reglas de negocio, validaciones de fechas y cupos, gestión de sesiones (`sessions.service.js`) y envío de correos (`mail.service.js`).
- **Controllers & DTO (`src/controllers/`, `src/dto/`):** Controladores HTTP y objetos de transferencia (`UserDTO`, `EventDTO`, `TicketDTO`) que sanitizan las salidas para no exponer documentos crudos de Mongoose ni información sensible.
- **Middlewares & Routes (`src/middlewares/`, `src/routes/`):** Enrutamiento modular, autorización por roles y manejo centralizado de errores.

---

## Instalación y Ejecución

1. **Clonar el repositorio e instalar dependencias:**
   ```bash
   npm install
   ```

2. **Configurar variables de entorno:**
   Crea un archivo `.env` en la raíz del proyecto tomando como referencia `.env.example`:
   ```env
   PORT=8080
   NODE_ENV=development
   MONGO_URL=tu_uri_de_mongodb_atlas
   JWT_SECRET=tu_clave_secreta_jwt
   JWT_EXPIRES_IN=1h
   MAIL_HOST=smtp.gmail.com
   MAIL_PORT=587
   MAIL_USER=tu_correo@gmail.com
   MAIL_PASS=tu_contraseña_de_aplicacion
   MAIL_FROM=5Elementos <tu_correo@gmail.com>
   ```

3. **Ejecutar el servidor:**
   - **Modo producción:** `npm start`
   - **Modo desarrollo (con recarga automática):** `npm run dev`

---

## Entidades del Sistema y Reglas de Negocio

### 1. Entidad Usuarios (`User`)
- **Atributos:** `first_name`, `last_name`, `email`, `password` (hasheada con bcrypt), `role`.
- **Roles Permitidos (`role`):** `user` (predeterminado), `organizer`, `admin`.

### 2. Entidad Eventos (`Event`)
- **Atributos:** `title`, `description`, `category`, `date`, `location`, `capacity`, `price`, `status`, `organizer`.
- **Relaciones:** `organizer` es una referencia (`ObjectId`) al modelo `User`.
- **Estados Permitidos (`status`):** `draft` (predeterminado), `published`, `cancelled`, `finished`.

### 3. Entidad Tickets / Inscripciones (`Ticket`)
- **Atributos:** `user`, `event`, `status`, `quantity`, `reservationCode`, `cancelledAt`.
- **Relaciones:** Refiere mediante `ObjectId` al usuario solicitante (`User`) y al evento (`Event`).
- **Estados Permitidos (`status`):** `confirmed` (predeterminado), `pending`, `cancelled`.
- **Identificador de Reserva:** `reservationCode` único generado dinámicamente (`TCK-XXXXXXXX`).

---

## Reglas de Negocio (Capa de Servicios)

### Sesiones y Seguridad
- **Contraseñas y Tokens:** Las contraseñas se almacenan encriptadas con `bcrypt` y las sesiones se gestionan mediante tokens JWT firmados y almacenados en cookies `httpOnly` (`currentUser`).
- **Sanitización de Respuestas:** Todas las respuestas HTTP pasan por `UserDTO`, `EventDTO` o `TicketDTO`, ocultando hashes de contraseñas y metadatos internos de Mongoose.

### Eventos
- **Fechas:** No se permite crear eventos con fechas pasadas.
- **Capacidad y Precio:** La capacidad debe ser mayor a 0 y el precio mayor o igual a 0.
- **Modificaciones:** Los eventos en estado `cancelled` no pueden ser modificados ni reabiertos.
- **Propiedad:** Los organizadores solo pueden editar o cambiar el estado de sus propios eventos. El rol `admin` puede modificar cualquier evento.

### Inscripciones y Control de Cupos
- **Disponibilidad:** Solo es posible inscribirse a eventos en estado `published` y con fecha futura.
- **Unicidad:** Se impide la inscripción duplicada si el usuario ya posee un ticket activo para el mismo evento.
- **Cálculo de Cupos:** Los tickets en estado `cancelled` no ocupan cupo, garantizando que al cancelar una reserva el lugar quede disponible de forma inmediata.
- **Notificaciones:** Al confirmar o cancelar una inscripción, se emite una notificación por correo electrónico con Nodemailer conteniendo el código de reserva y los detalles del evento.

---

## Tabla de Rutas

### Módulo de Sesiones y Autenticación
| Método | Endpoint | Acceso Requerido | Descripción |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/sessions/register` | Público | Registra un nuevo usuario y devuelve sus datos filtrados con `UserDTO`. |
| `POST` | `/api/sessions/login` | Público | Autentica credenciales, genera el JWT en cookie `currentUser` y devuelve `UserDTO`. |
| `GET` | `/api/sessions/current` | Autenticado | Retorna el perfil del usuario autenticado mediante `UserDTO`. |
| `POST` | `/api/sessions/logout` | Autenticado | Elimina la cookie de sesión `currentUser`. |

### Módulo de Eventos
| Método | Endpoint | Acceso Requerido | Descripción |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/events` | `organizer`, `admin` | Crea un nuevo evento asignando el `organizer` desde la sesión. |
| `GET` | `/api/events` | Público | Lista eventos con filtros (`status`, `category`, `location`, `dateFrom`, `dateTo`), paginación (`page`, `limit`) y ordenamiento (`sort`). |
| `GET` | `/api/events/:id` | Público | Obtiene el detalle completo de un evento por ID. |
| `PUT` | `/api/events/:id` | Dueño u `admin` | Modifica los datos de un evento (bloqueado para eventos cancelados). |
| `PATCH` | `/api/events/:id/status` | Dueño u `admin` | Actualiza el estado del evento (`draft`, `published`, `cancelled`, `finished`). |

### Módulo de Tickets e Inscripciones
| Método | Endpoint | Acceso Requerido | Descripción |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/events/:eid/tickets` | Autenticado | Inscribe al usuario autenticado en el evento validando cupos disponibles. |
| `GET` | `/api/tickets/my-tickets` | Autenticado | Retorna el historial de inscripciones propias con detalle del evento. |
| `GET` | `/api/events/:eid/tickets` | Dueño del evento u `admin` | Lista las inscripciones activas de un evento específico. |
| `PATCH` | `/api/tickets/:tid/cancel` | Dueño del ticket u `admin` | Cancela una inscripción y libera el cupo consumido automáticamente. |

---

## Manejo Centralizado de Errores

El sistema cuenta con un middleware global de errores (`errorHandler`) registrado al final de la cadena de Express. Captura las excepciones lanzadas por los servicios y responde con una estructura JSON estandarizada y el código HTTP correspondiente:

- **400 Bad Request:** Parámetros de entrada inválidos, cupos insuficientes o fechas vencidas.
- **401 Unauthorized:** Token de autenticación ausente, expirado o credenciales inválidas.
- **403 Forbidden:** Intento de acceso a un recurso sin los permisos de rol correspondientes.
- **404 Not Found:** Evento, ticket o usuario inexistente.
- **409 Conflict:** Email o inscripción duplicada.
- **500 Internal Server Error:** Errores no controlados en tiempo de ejecución.

---

## Ejemplos de Respuestas JSON (Formateadas con DTO)

### Perfil Actual (`GET /api/sessions/current`)
```json
{
  "status": "success",
  "payload": {
    "id": "6ad795...",
    "first_name": "Ruth",
    "last_name": "Sosa",
    "email": "ruth@5elementos.com",
    "role": "organizer"
  }
}
```

### Inscripción Exitosa (`POST /api/events/:eid/tickets`)
```json
{
  "status": "success",
  "payload": {
    "id": "67151a...",
    "reservationCode": "TCK-A1B2C3D4",
    "quantity": 2,
    "status": "confirmed",
    "createdAt": "2026-10-21T05:00:00.000Z",
    "cancelledAt": null,
    "user": "6ad795...",
    "event": "68210f..."
  }
}
