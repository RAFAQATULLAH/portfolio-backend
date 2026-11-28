import { Router } from 'express';
import { apiRouter } from './api.js';
export const publicRouter = Router();
publicRouter.use(apiRouter);
