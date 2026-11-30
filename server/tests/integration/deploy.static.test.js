import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { createApp } from '../../app.js';
import { cerrarConexiones } from '../helpers.js';

let carpeta;
let app;

beforeAll(() => {
  carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'motorix-web-'));
  fs.writeFileSync(path.join(carpeta, 'index.html'), '<!doctype html><title>Motorix</title>');
  fs.writeFileSync(path.join(carpeta, 'main.dart.js'), 'console.log(1);');
  app = createApp({ staticDir: carpeta });
});

afterAll(async () => {
  fs.rmSync(carpeta, { recursive: true, force: true });
  await cerrarConexiones();
});

describe('Despliegue: la API sirve la app web', () => {
  test('responde_el_estado_de_salud_sin_sesion', async () => {
    const respuesta = await request(app).get('/api/health');
    expect(respuesta.status).toBe(200);
    expect(respuesta.body.data.status).toBe('ok');
  });

  test('sirve_index_html_en_la_raiz', async () => {
    const respuesta = await request(app).get('/');
    expect(respuesta.status).toBe(200);
    expect(respuesta.text).toContain('<title>Motorix</title>');
  });

  test('sirve_los_archivos_de_la_app', async () => {
    const respuesta = await request(app).get('/main.dart.js');
    expect(respuesta.status).toBe(200);
    expect(respuesta.text).toContain('console.log(1)');
  });

  test('una_ruta_de_la_app_que_no_es_archivo_devuelve_index_html', async () => {
    const respuesta = await request(app).get('/clientes');
    expect(respuesta.status).toBe(200);
    expect(respuesta.text).toContain('<title>Motorix</title>');
  });

  test('una_ruta_de_api_inexistente_sigue_devolviendo_404_en_json', async () => {
    const respuesta = await request(app).get('/api/no-existe');
    expect(respuesta.status).toBe(404);
    expect(respuesta.body.error).toBeDefined();
  });

  test('sin_carpeta_de_la_app_la_raiz_devuelve_404', async () => {
    const respuesta = await request(createApp()).get('/');
    expect(respuesta.status).toBe(404);
  });
});
