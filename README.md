# Backend de asistencia al evento

API REST para registrar asistencia a un evento de **8 jornadas** (4 días × mañana/tarde),
realizar **sorteos por jornadas seleccionadas** y mostrar **estadísticas en tiempo real**.

Stack: Node.js 20 · Express 5 (ESM) · MongoDB · Mongoose 8 · Socket.IO · JWT · Zod · Swagger.

## Requisitos

- Node.js ≥ 20
- MongoDB disponible en `mongodb://localhost:27017` (ajustable en `.env`)

## Configuración

```bash
cp .env.template .env   # en Windows: copy .env.template .env
# edita .env con credenciales reales
npm install
npm run seed            # crea admin + jornadas del evento (idempotente)
npm run dev             # nodemon en http://localhost:4000
```

El admin inicial se define con `SEED_ADMIN_EMAIL` y `SEED_ADMIN_PASSWORD`.
Las jornadas permitidas del evento se definen en `config/evento.js`:

- Timbío: `2026-11-03` (mañana/tarde)
- Santander de Quilichao: `2026-11-04` (mañana/tarde)
- Popayán: `2026-11-05` y `2026-11-06` (mañana/tarde)

El seed crea estas jornadas y desactiva cualquier jornada anterior que no pertenezca
al evento actual. Las asistencias históricas se conservan.

## Estructura

```
auth/  jornadas/  asistencias/  sorteos/  estadisticas/   # un módulo = una carpeta
  └── controllers/ routes/ services/   (+ sockets/ en estadisticas)
config/   database/   libs/   models/   shared/middlewares/   utils/   scripts/
app.js    # middlewares globales + montaje de routers
index.js  # bootstrap: connectDB + http server + Socket.IO (/stats)
```

## Reglas de negocio implementadas

- **Jornada manual (asistencia):** el cliente envía `jornadaId`; solo se aceptan las
  jornadas activas definidas en `config/evento.js`. No hay detección automática por hora.
- **Flujo de dos caminos:** con `{ documento, jornadaId }` y el documento ya existe, se
  clona el registro (`primeraVez: false`) sin volver a pedir datos. Si no existe y faltan
  campos → `422` con `code: REQUIERE_REGISTRO_COMPLETO`.
- **Concurrencia:** índice único `(documento, jornadaId)`. Dos peticiones simultáneas
  de la misma cédula en la misma jornada → una `201` y la otra `409`.
- **Sorteos:** el ADMIN selecciona jornadas; se desduplica por documento, se excluyen
  ganadores previos (`una persona gana una sola vez en el evento`) y se reintenta ante
  colisiones (`E11000`).
- **Verificar es público y solo devuelve booleanos**: nunca nombres ni datos personales.

## Endpoints

### Públicos
| Método | Ruta | Función |
|---|---|---|
| `GET` | `/api/jornadas/evento` | Jornadas activas permitidas del evento |
| `POST` | `/api/asistencias/verificar` | `{ documento, jornadaId? }` → `{ existe, yaAsistioEnJornada }` |
| `POST` | `/api/asistencias` | Registra asistencia con `jornadaId` (flujo de dos caminos) |

### Autenticados (JWT)
| Método | Ruta | Rol | Función |
|---|---|---|---|
| `POST` | `/api/auth/login` | público | access + refresh token |
| `POST` | `/api/auth/refresh` | público | Rota el refresh token |
| `POST` | `/api/auth/logout` | auth | Invalida el refresh token |
| `GET` | `/api/auth/me` | auth | Datos del usuario |
| `POST` | `/api/auth/register` | ADMIN | Crea usuarios |
| `GET` | `/api/jornadas?conRegistros=true` | ADMIN | Solo jornadas con asistencias y su conteo |
| `POST` | `/api/sorteos` | ADMIN | Sorteo sobre jornadas seleccionadas |
| `GET` | `/api/sorteos` | auth | Historial de ganadores |
| `GET` | `/api/estadisticas` | auth | Snapshot de estadísticas |
| `GET` | `/api/asistencias?jornada=&formato=csv` | ADMIN | Listado para exportar |

### Otros
- `GET /api-docs` → Swagger UI
- `GET /health` → estado del servicio
- `GET /stats-test.html` → página de prueba de los contadores en tiempo real

## Tiempo real (Socket.IO, namespace `/stats`)

Autenticado en el handshake con el JWT (`socket.auth.token`).

| Evento | Cuándo |
|---|---|
| `stats:snapshot` | Al conectarse |
| `stats:update` | Cada asistencia registrada (debounce 500 ms) |
| `sorteo:ganador` | Cuando ADMIN realiza un sorteo |

## Pruebas

```bash
node scripts/test-concurrencia.js   # 8 altas simultáneas del mismo documento → 1 éxito, 7 duplicados
node scripts/test-sockets.js        # snapshot + stats:update + sorteos:ganador de punta a punta
npm run check                       # syntax-check + eslint
```

## Seguridad

- `helmet`, CORS restringido al frontend.
- Validación Zod en todos los bodies; contraseñas con `bcryptjs`.
- Access token de 15 min; refresh token rotatorio (7 días) revocable e invalidable.
- Habeas Data (Ley 1581): el formulario exige `aceptaTratamientoDatos: true`; los datos
  personales nunca se exponen en endpoints públicos.
- Variables sensibles solo en `.env` (nunca versionado).