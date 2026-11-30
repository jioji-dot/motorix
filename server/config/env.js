// Carga y valida las variables de entorno. La configuración nunca vive en el código.
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
dotenv.config({ path: path.join(raiz, '.env'), quiet: true });

const obligatorias = ['DB_HOST', 'DB_PORT', 'DB_USER', 'DB_PASSWORD', 'DB_NAME', 'JWT_SECRET'];
const faltantes = obligatorias.filter((clave) => !process.env[clave]);

if (faltantes.length > 0) {
  throw new Error(
    `Faltan variables de entorno obligatorias: ${faltantes.join(', ')}. Revisa tu archivo .env (ver .env.example).`,
  );
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 3000,
  db: {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    // TiDB Cloud exige conexión cifrada: DB_SSL=true. DB_TIME_ZONE fija la zona de cada sesión (por ejemplo -06:00).
    ssl: process.env.DB_SSL === 'true',
    timeZone: process.env.DB_TIME_ZONE || '',
  },
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '8h',
  },
  // Mercado Pago (sandbox): las credenciales viven solo en variables de entorno y nunca se escriben en respuestas ni registros.
  mercadoPago: {
    accessToken: process.env.MP_ACCESS_TOKEN || '',
    webhookSecret: process.env.MP_WEBHOOK_SECRET || '',
    notificationUrl: process.env.MP_NOTIFICATION_URL || '',
    apiUrl: process.env.MP_API_URL || 'https://api.mercadopago.com',
  },
  // Datos básicos del taller que aparecen en el ticket.
  workshop: {
    name: process.env.WORKSHOP_NAME || 'Motorix Taller Mecánico',
    address: process.env.WORKSHOP_ADDRESS || 'Dirección del taller',
    phone: process.env.WORKSHOP_PHONE || 'Teléfono del taller',
  },
  // Dirección pública del servidor, para armar los enlaces de impresión del ticket.
  publicUrl: process.env.PUBLIC_API_URL || '',
  // Carpeta con la app web compilada de Flutter; si se indica, la API también sirve la app (despliegue en Render).
  staticDir: process.env.STATIC_DIR || '',
  // Detrás del proxy del hospedaje (Render) se confía en X-Forwarded-* para conocer el protocolo https y la IP real.
  trustProxy: process.env.TRUST_PROXY === 'true',
};
