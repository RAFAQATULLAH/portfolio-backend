import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import pino from 'pino';
import { pinoHttp } from 'pino-http';
import { rateLimit } from 'express-rate-limit';
import compression from 'compression';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { AppError } from './errors.js';
import { healthRouter } from './routes/health.js';
import { publicRouter } from './routes/public.js';
import { adminRouter } from './routes/admin.js';
import { openApiRouter, swaggerUiRouter } from './routes/openapi.js';

const logger = pino();
export const app = express();

app.disable('x-powered-by');
app.use(helmet());
const allowedClientOrigins = new Set([new URL(env.CLIENT_URL).origin, ...env.CORS_ORIGINS]);
app.use(cors({
  origin(origin, callback) {
    if (!origin) { callback(null, true); return; }
    let normalizedOrigin: string;
    try { normalizedOrigin = new URL(origin).origin; }
    catch { callback(new Error('Invalid request origin')); return; }
    if (!allowedClientOrigins.has(normalizedOrigin)) { callback(new Error('CORS origin is not allowed')); return; }
    callback(null, true);
  },
  credentials: true,
  methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Authorization', 'Content-Type'],
}));
app.use(express.json({ limit: '1mb' }));
app.use(compression());
app.use(pinoHttp({ logger }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 100, standardHeaders: 'draft-8', legacyHeaders: false, handler: (_request, response) => response.status(429).json({ data: null, error: { message: 'Too many requests', code: 'RATE_LIMIT' } }) }));

app.use('/api/health', healthRouter);
// Keep the original path for existing clients while exposing the versioned health URL.
app.use('/api/v1/health', healthRouter);
app.use('/api', openApiRouter);
if (env.NODE_ENV !== 'production') app.use('/api/docs', swaggerUiRouter);
app.use('/api', publicRouter);
app.use('/api/admin', adminRouter);
app.use((_request, _response, next) => next(new AppError('Route not found', 404, 'NOT_FOUND')));

app.use(errorHandler);








