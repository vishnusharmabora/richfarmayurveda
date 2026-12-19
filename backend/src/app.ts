import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env';
import { errorHandler } from './middlewares/errorHandler';
import { notFound } from './middlewares/notFound';
import { generalLimiter } from './middlewares/rateLimit';
import { requestLogger } from './middlewares/requestLogger';
import { sanitizeInput } from './middlewares/sanitize';
import { routes } from './routes';
import { sendSuccess } from './utils/apiResponse';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(
    cors({
      origin: env.clientOrigins,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());
  app.use(sanitizeInput);
  app.use(requestLogger);

  app.get('/api/health', (_req, res) => {
    sendSuccess(res, { status: 'ok' });
  });

  app.use('/api', generalLimiter);
  app.use('/api', routes);
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
