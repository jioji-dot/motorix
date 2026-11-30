// Pool de conexiones a MySQL (o TiDB Cloud, compatible con MySQL). Solo el backend accede a la base de datos.
import mysql from 'mysql2/promise';
import { env } from './env.js';

// Arma las opciones de conexión. Con `ssl` (TiDB Cloud lo exige) se valida el certificado del servidor con TLS 1.2 o superior.
export function buildConnectionOptions(db, extra = {}) {
  return {
    host: db.host === 'localhost' ? '127.0.0.1' : db.host,
    port: db.port,
    user: db.user,
    password: db.password,
    database: db.database,
    charset: 'utf8mb4',
    ...(db.ssl ? { ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true } } : {}),
    ...extra,
  };
}

export const pool = mysql.createPool(
  buildConnectionOptions(env.db, { waitForConnections: true, connectionLimit: 10 }),
);

// En la nube la base trabaja en UTC; con DB_TIME_ZONE cada conexión usa la hora del taller (por ejemplo -06:00).
if (env.db.timeZone) {
  pool.pool.on('connection', (conexion) => {
    conexion.query('SET time_zone = ?', [env.db.timeZone]);
  });
}

// Ejecuta una función dentro de una transacción; confirma si termina bien y revierte si falla.
export async function withTransaction(trabajo) {
  const conexion = await pool.getConnection();
  try {
    await conexion.beginTransaction();
    const resultado = await trabajo(conexion);
    await conexion.commit();
    return resultado;
  } catch (error) {
    await conexion.rollback();
    throw error;
  } finally {
    conexion.release();
  }
}
