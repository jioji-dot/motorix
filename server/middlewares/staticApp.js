// Sirve la app web compilada de Flutter desde la misma dirección que la API (despliegue en Render).
// Las rutas que no son archivos devuelven index.html; las rutas /api nunca pasan por aquí.
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';

export function staticApp(carpeta) {
  const raiz = path.resolve(carpeta);
  const router = express.Router();
  const indice = path.join(raiz, 'index.html');
  router.use(express.static(raiz, { index: 'index.html' }));
  router.get(/^(?!\/api(\/|$)).*/, (_req, res, next) => {
    if (!fs.existsSync(indice)) return next();
    return res.sendFile(indice);
  });
  return router;
}
