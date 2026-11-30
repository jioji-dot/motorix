import { buildConnectionOptions } from '../../config/db.js';

const base = { host: 'localhost', port: 3307, user: 'u', password: 'p', database: 'motorix_test' };

describe('Opciones de conexión a la base de datos', () => {
  test('sin_tls_ni_zona_horaria_conserva_la_conexion_local', () => {
    const opciones = buildConnectionOptions(base);
    expect(opciones.host).toBe('127.0.0.1');
    expect(opciones.ssl).toBeUndefined();
    expect(opciones.charset).toBe('utf8mb4');
  });

  test('con_tls_exige_certificado_valido_y_tls_1_2', () => {
    const opciones = buildConnectionOptions({ ...base, host: 'gateway01.us-east-1.prod.aws.tidbcloud.com', ssl: true });
    expect(opciones.host).toBe('gateway01.us-east-1.prod.aws.tidbcloud.com');
    expect(opciones.ssl).toEqual({ minVersion: 'TLSv1.2', rejectUnauthorized: true });
  });

  test('agrega_opciones_extra_como_varias_sentencias', () => {
    expect(buildConnectionOptions(base, { multipleStatements: true }).multipleStatements).toBe(true);
  });
});
