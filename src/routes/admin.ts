import { Router, type RequestHandler } from 'express';
import {
  createBlogPostSchema, updateBlogPostSchema, createEducationSchema, updateEducationSchema,
  createExperienceSchema, updateExperienceSchema, createProjectSchema, updateProjectSchema,
  createSkillSchema, updateSkillSchema, createTestimonialSchema, updateTestimonialSchema,
  updateProfileSchema
} from '@portfolio/shared';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createCrudController } from '../services/crudController.js';
import { idParamsSchema, reorderBodySchema, reorderResourceSchema } from '../schemas/admin.js';
import { assetUpload, resumeUpload, uploadController, resumeController, uploadErrorHandler } from '../controllers/adminFiles.controller.js';
import {
  messageDeleteController, messageReadController, messagesListController,
  profileUpdateController, reorderController, statsController
} from '../controllers/admin.controller.js';

export const adminRouter = Router();
adminRouter.use(authenticate, requireAdmin);
adminRouter.patch('/:resource/reorder', validate(reorderBodySchema), reorderController);

function mountCrud(path: string, controller: ReturnType<typeof createCrudController>): void {
  adminRouter.get(path, controller.list);
  adminRouter.get(`${path}/:id`, validate(idParamsSchema, 'params'), controller.get);
  adminRouter.post(path, controller.create);
  adminRouter.patch(`${path}/:id`, validate(idParamsSchema, 'params'), controller.update);
  adminRouter.delete(`${path}/:id`, validate(idParamsSchema, 'params'), controller.remove);
}

mountCrud('/projects', createCrudController('projects', { createSchema: createProjectSchema, updateSchema: updateProjectSchema }));
mountCrud('/skills', createCrudController('skills', { createSchema: createSkillSchema, updateSchema: updateSkillSchema }));
mountCrud('/experience', createCrudController('experience', { createSchema: createExperienceSchema, updateSchema: updateExperienceSchema }));
mountCrud('/education', createCrudController('education', { createSchema: createEducationSchema, updateSchema: updateEducationSchema }));
mountCrud('/testimonials', createCrudController('testimonials', { createSchema: createTestimonialSchema, updateSchema: updateTestimonialSchema }));
mountCrud('/blog_posts', createCrudController('blog_posts', { createSchema: createBlogPostSchema, updateSchema: updateBlogPostSchema }));

adminRouter.get('/messages', messagesListController);
adminRouter.patch('/messages/:id/read', validate(idParamsSchema, 'params'), messageReadController);
adminRouter.delete('/messages/:id', validate(idParamsSchema, 'params'), messageDeleteController);
adminRouter.put('/profile', validate(updateProfileSchema), profileUpdateController);
adminRouter.post('/upload', assetUpload, uploadErrorHandler, uploadController as RequestHandler);
adminRouter.post('/resume', resumeUpload, uploadErrorHandler, resumeController as RequestHandler);
adminRouter.get('/stats', statsController);

