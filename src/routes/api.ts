import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { contactRequestSchema } from '../schemas/contact.js';
import { pageViewSchema, projectsQuerySchema, blogQuerySchema, slugParamsSchema } from '../schemas/publicApi.js';
import { validate } from '../middleware/validate.js';
import { contactController } from '../controllers/contact.controller.js';
import { pageViewController } from '../controllers/analytics.controller.js';
import {
  blogDetailController, blogListController, educationController, experienceController,
  profileController, projectDetailController, projectsListController, skillsController,
  testimonialsController
} from '../controllers/public.controller.js';

export const apiRouter = Router();
const contactRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (_request, response) => response.status(429).json({ data: null, error: { message: 'Too many contact attempts. Try again in an hour.', code: 'CONTACT_RATE_LIMIT' } })
});
const pageViewRateLimit = rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (_request, response) => response.status(429).json({ data: null, error: { message: 'Too many page view events.', code: 'ANALYTICS_RATE_LIMIT' } })
});

apiRouter.get('/projects', validate(projectsQuerySchema, 'query'), projectsListController);
apiRouter.get('/projects/:slug', validate(slugParamsSchema, 'params'), projectDetailController);
apiRouter.get('/skills', skillsController);
apiRouter.get('/experience', experienceController);
apiRouter.get('/education', educationController);
apiRouter.get('/testimonials', testimonialsController);
apiRouter.get('/blog', validate(blogQuerySchema, 'query'), blogListController);
apiRouter.get('/blog/:slug', validate(slugParamsSchema, 'params'), blogDetailController);
apiRouter.get('/profile', profileController);
apiRouter.post('/contact', contactRateLimit, validate(contactRequestSchema), contactController);
apiRouter.post('/analytics/pageview', pageViewRateLimit, validate(pageViewSchema), pageViewController);
