// Aplicación Express: rutas bajo /api y manejo centralizado de errores.
import express from 'express';
import { securityHeaders } from './middlewares/securityHeaders.js';
import { staticApp } from './middlewares/staticApp.js';
import { env } from './config/env.js';
import cors from 'cors';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js';
import appointmentRoutes from './routes/appointmentRoutes.js';
import auditRoutes from './routes/auditRoutes.js';
import authRoutes from './routes/authRoutes.js';
import clientNoticeRoutes from './routes/clientNoticeRoutes.js';
import clientRoutes from './routes/clientRoutes.js';
import maintenanceRoutes from './routes/maintenanceRoutes.js';
import mechanicRoutes from './routes/mechanicRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import partRoutes from './routes/partRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import serviceTypeRoutes from './routes/serviceTypeRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import termsRoutes from './routes/termsRoutes.js';
import ticketRoutes from './routes/ticketRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import userRoutes from './routes/userRoutes.js';
import vehicleRoutes from './routes/vehicleRoutes.js';

export function createApp({ staticDir, trustProxy = false } = {}) {
  const app = express();
  app.disable('x-powered-by');
  if (trustProxy) app.set('trust proxy', 1);
  app.use(securityHeaders);
  app.use(cors());
  app.use(express.json());

  app.get('/api/health', (_req, res) => res.json({ data: { status: 'ok' } }));

  // Estado de salud para el monitoreo del hospedaje; no requiere sesión ni toca la base.
  app.get('/api/health', (_req, res) => res.json({ data: { status: 'ok' } }));
  app.use('/api/auth', authRoutes);
  app.use('/api/clients', clientRoutes);
  app.use('/api/vehicles', vehicleRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/appointments', appointmentRoutes);
  app.use('/api/mechanics', mechanicRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/maintenance', maintenanceRoutes);
  app.use('/api/parts', partRoutes);
  app.use('/api/payments', paymentRoutes);
  app.use('/api/dashboard', dashboardRoutes);
  app.use('/api/tickets', ticketRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/settings', settingsRoutes);
  app.use('/api/audit-log', auditRoutes);
  app.use('/api/reports', reportRoutes);
  app.use('/api/terms', termsRoutes);
  app.use('/api/service-types', serviceTypeRoutes);
  app.use('/api/client-notices', clientNoticeRoutes);

  if (staticDir) app.use(staticApp(staticDir));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}

export const app = createApp({ staticDir: env.staticDir, trustProxy: env.trustProxy });
