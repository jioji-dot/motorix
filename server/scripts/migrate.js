// Aplica en orden los scripts de database/migrations/ que aún no se hayan ejecutado (equivale a
// database/scripts/aplicar-migraciones.ps1, pero sin necesitar el cliente mysql; sirve para TiDB Cloud).
// Es idempotente: cada script aplicado se registra en la tabla schema_migrations y no se repite.
import fs from 'node:fs/promises';
import mysql from 'mysql2/promise';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from '../config/env.js';
import { buildConnectionOptions } from '../config/db.js';

const carpeta = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'database', 'migrations');

async function main() {
  // Se conecta sin base para crearla si no existe (en TiDB Cloud el clúster nuevo solo trae la base `test`).
  const conexion = await mysql.createConnection(
    buildConnectionOptions({ ...env.db, database: undefined }, { multipleStatements: true }),
  );
  try {
    await conexion.query(`CREATE DATABASE IF NOT EXISTS ${mysql.escapeId(env.db.database)} DEFAULT CHARACTER SET utf8mb4`);
    await conexion.query(`USE ${mysql.escapeId(env.db.database)}`);
    await conexion.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
      version   VARCHAR(100) NOT NULL PRIMARY KEY,
      appliedAt DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
    const [filas] = await conexion.query('SELECT version FROM schema_migrations');
    const aplicadas = new Set(filas.map((fila) => fila.version));
    const archivos = (await fs.readdir(carpeta)).filter((nombre) => nombre.endsWith('.sql')).sort();
    let nuevas = 0;
    for (const archivo of archivos) {
      if (aplicadas.has(archivo)) {
        console.log(`Ya aplicada: ${archivo}`);
        continue;
      }
      console.log(`Aplicando:   ${archivo}`);
      await conexion.query(await fs.readFile(path.join(carpeta, archivo), 'utf8'));
      await conexion.query('INSERT INTO schema_migrations (version) VALUES (?)', [archivo]);
      nuevas += 1;
    }
    console.log(`Listo en "${env.db.database}": ${nuevas} migración(es) nueva(s).`);
  } finally {
    await conexion.end();
  }
}

main().catch((error) => {
  console.error('No se pudieron aplicar las migraciones:', error.message);
  process.exitCode = 1;
});
