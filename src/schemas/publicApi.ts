import { z } from 'zod';

const pageSchema = z.coerce.number().int().min(1).default(1);
const limitSchema = z.coerce.number().int().min(1).max(100).default(20);
export const projectsQuerySchema = z.object({
  featured: z.enum(['true', 'false']).transform((value) => value === 'true').optional(),
  tag: z.string().trim().min(1).max(80).optional(), page: pageSchema, limit: limitSchema
}).strict();
export const blogQuerySchema = z.object({ tag: z.string().trim().min(1).max(80).optional(), page: pageSchema, limit: limitSchema }).strict();
export const slugParamsSchema = z.object({ slug: z.string().min(1).max(180) });
export const pageViewSchema = z.object({
  path: z.string().startsWith('/').max(2048),
  referrer: z.string().url().max(2048).nullable().optional()
}).strict();
