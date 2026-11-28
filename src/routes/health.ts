import { Router } from 'express';
import { asyncHandler } from '../middleware/asyncHandler.js';

export const healthRouter = Router();
healthRouter.get('/', asyncHandler(async (_request, response) => {
  response.status(200).json({ data: { status: 'ok' }, error: null });
}));
