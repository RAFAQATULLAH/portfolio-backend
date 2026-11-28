import { createServer } from 'node:http';
import pino from 'pino';
import { app } from './app.js';
import { env } from './config/env.js';

const logger = pino();
const server = createServer(app);
let isShuttingDown = false;

server.listen(env.PORT, () => logger.info({ port: env.PORT }, 'Server listening'));

function shutdown(signal: string): void {
  if (isShuttingDown) return;
  isShuttingDown = true;
  logger.info({ signal }, 'Graceful shutdown started');
  server.close((error?: Error) => {
    if (error) {
      logger.error({ err: error }, 'Error while closing server');
      process.exitCode = 1;
    }
  });
  const forceCloseTimer = setTimeout(() => {
    logger.error('Graceful shutdown timed out');
    process.exit(1);
  }, 10_000);
  forceCloseTimer.unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
