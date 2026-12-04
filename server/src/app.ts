import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import fs from 'node:fs';
import path from 'node:path';
import { config } from './config';
import { errorHandler, notFound } from './middleware/error';
import { authRouter } from './routes/auth';
import { metaRouter } from './routes/meta';
import { resourcesRouter, recommendationsRouter } from './routes/resources';
import { meRouter } from './routes/me';
import { postsRouter, moderationRouter, reportsRouter } from './routes/posts';
import { quizzesRouter } from './routes/quizzes';
import { usersRouter, schoolsRouter, classesRouter } from './routes/users';
import { adminRouter, analyticsRouter } from './routes/admin';
import { mediaRouter } from './routes/media';
import { uploadsRouter } from './routes/uploads';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'blob:', 'https://*.supabase.co'],
        connectSrc: ["'self'", 'https://*.supabase.co'],
        fontSrc: ["'self'", 'data:'],
        mediaSrc: ["'self'", 'blob:', 'https://*.supabase.co'],
        workerSrc: ["'self'", 'blob:'],
        objectSrc: ["'none'"],
        frameSrc: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
        upgradeInsecureRequests: config.isProd ? [] : null,
      },
    },
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }));
  app.use(cors({ origin: config.clientOrigin.split(','), credentials: true }));
  app.use(express.json({ limit: '200kb' }));
  app.use(cookieParser());
  app.use('/api', rateLimit({ windowMs: 60_000, limit: config.nodeEnv === 'test' ? 100000 : 600, standardHeaders: true, legacyHeaders: false }));

  app.use('/api', metaRouter);
  app.use('/api/media', mediaRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/uploads', uploadsRouter);
  app.use('/api/resources', resourcesRouter);
  app.use('/api/recommendations', recommendationsRouter);
  app.use('/api/me', meRouter);
  app.use('/api/posts', postsRouter);
  app.use('/api/moderation', moderationRouter);
  app.use('/api/reports', reportsRouter);
  app.use('/api/quizzes', quizzesRouter);
  app.use('/api/users', usersRouter);
  app.use('/api/schools', schoolsRouter);
  app.use('/api/classes', classesRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api/analytics', analyticsRouter);
  app.use('/api', notFound);

  // Single-deployment mode: serve the built client if present
  const dist = path.resolve(process.cwd(), '../client/dist');
  if (fs.existsSync(path.join(dist, 'index.html'))) {
    app.use(express.static(dist, { maxAge: '1h', setHeaders: (res, p) => { if (p.endsWith('sw.js') || p.endsWith('index.html')) res.setHeader('Cache-Control', 'no-cache'); } }));
    app.get(/^(?!\/api).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));
  }
  app.use(errorHandler);
  return app;
}
