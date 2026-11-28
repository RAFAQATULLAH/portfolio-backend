import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import pino from 'pino';
import { AppError } from '../errors.js';

const logger = pino();

export const errorHandler: ErrorRequestHandler = (error: unknown, _request, response, _next) => {
  if (error instanceof ZodError) {
    response.status(400).json({ data: null, error: { message: 'Request validation failed', code: 'VALIDATION_ERROR' } });
    return;
  }

  if (error instanceof AppError) {
    if (error.statusCode >= 500) logger.error({ err: error }, error.message);
    response.status(error.statusCode).json({
      data: null,
      error: { message: error.message, ...(error.code ? { code: error.code } : {}) }
    });
    return;
  }

  logger.error({ err: error }, 'Unhandled request error');
  response.status(500).json({ data: null, error: { message: 'Internal server error', code: 'INTERNAL_ERROR' } });
};
