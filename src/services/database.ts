import { AppError } from '../errors.js';

export function throwDatabaseError(message: string, error: { message: string; code?: string }): never {
  throw new AppError(message, 500, error.code ?? 'DATABASE_ERROR');
}
