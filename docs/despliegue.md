# Despliegue en la nube

Motorix se publica con dos servicios gratuitos:

| Pieza | Servicio | Qué contiene |
|---|---|---|
| Base de datos | **TiDB Cloud Starter** (compatible con MySQL) | Las tablas de las migraciones 001 a 006 y los datos de ejemplo |
| API y app web | **Render** (servicio web gratuito) | Un solo servicio: la API en `/api` y la app web de Flutter en `/` |

Servir la app y la API desde la misma dirección evita configurar CORS y permite compilar la app con `API_URL=/api`, sin conocer de antemano la dirección pública.

## Archivos del despliegue

- `render.yaml`: Blueprint de Render (instala Flutter 3.47.5, compila la app web, instala el backend y lo arranca).
- `server/scripts/migrate.js` (`npm run migrate`): aplica las migraciones sin necesitar el cliente `mysql`.
- `server/config/db.js`: con `DB_SSL=true` la conexión usa TLS 1.2 y valida el certificado (TiDB Cloud lo exige); con `DB_TIME_ZONE` cada sesión usa la hora del taller.
- `server/middlewares/staticApp.js`: con `STATIC_DIR` la API sirve la app web; las rutas que no son archivos devuelven `index.html` y `/api` sigue respondiendo 404 en JSON.
- `GET /api/health`: estado de salud que Render consulta para saber si el servicio está vivo.

## Variables de entorno en Render

| Variable | Valor | Origen |
|---|---|---|
| `DB_HOST` | Host de TiDB Cloud (`gateway01.<región>.prod.aws.tidbcloud.com`) | Se captura al crear el Blueprint |
| `DB_USER` | Usuario de TiDB Cloud (`<prefijo>.root`) | Se captura al crear el Blueprint |
| `DB_PASSWORD` | Contraseña de TiDB Cloud | Se captura al crear el Blueprint |
| `DB_PORT` | `4000` | `render.yaml` |
| `DB_NAME` | `motorix` | `render.yaml` |
| `DB_SSL` | `true` | `render.yaml` |
| `DB_TIME_ZONE` | `-06:00` (México no tiene horario de verano desde 2022) | `render.yaml` |
| `TZ` | `America/Mexico_City` | `render.yaml` |
| `JWT_SECRET` | Aleatorio | Render lo genera |
| `STATIC_DIR` | `../client/build/web` | `render.yaml` |
| `TRUST_PROXY` | `true` | `render.yaml` |

Las contraseñas nunca se escriben en el repositorio. En la computadora del equipo, los datos de TiDB Cloud viven en `.env.produccion` (ignorado por Git).

## Preparar la base (una sola vez, desde la computadora)

```powershell
cd server
node --env-file=../.env.produccion scripts/migrate.js
node --env-file=../.env.produccion scripts/seed.js
```

Ambos comandos son idempotentes. Las contraseñas de las cuentas iniciales salen de `SEED_PASSWORD_*` en `.env.produccion`; en la nube deben ser **distintas** de las del entorno local.

## Limitaciones del plan gratuito

- Render apaga el servicio tras 15 minutos sin visitas; la primera visita después tarda alrededor de un minuto en responder.
- TiDB Cloud acepta las restricciones `CHECK` de las migraciones, pero no las hace cumplir mientras `tidb_enable_check_constraint` esté apagado; las reglas siguen validándose en el backend.
- Mercado Pago queda en modo de pruebas, como en local.
