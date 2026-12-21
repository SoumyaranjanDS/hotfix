import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { apiRateLimiter } from './middleware/rateLimiter.js';
import { authRouter } from './routes/authRoutes.js';
import { feedRouter } from './routes/feedRoutes.js';
import { healthRouter } from './routes/healthRoutes.js';
import { placementRouter } from './routes/placementRoutes.js';
import { progressRouter } from './routes/progressRoutes.js';
import { pushRouter } from './routes/pushRoutes.js';
import { savedRouter } from './routes/savedRoutes.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(
    cors({
      origin: env.CLIENT_URL,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());
  app.use('/api', apiRateLimiter);

  app.use('/api/health', healthRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/feed', feedRouter);
  app.use('/api/placement', placementRouter);
  app.use('/api/progress', progressRouter);
  app.use('/api/push', pushRouter);
  app.use('/api/saved', savedRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
