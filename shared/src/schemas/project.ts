import { z } from 'zod';
const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const httpUrl = z.string().url().nullable();
export const projectSchema = z.object({
  id: z.string().uuid(), title: z.string().min(1).max(160), slug: slugSchema,
  summary: z.string().min(1).max(500), description: z.string(), tech_stack: z.array(z.string().min(1)),
  cover_image_url: httpUrl, gallery: z.array(z.string().url()), live_url: httpUrl, github_url: httpUrl,
  featured: z.boolean(), sort_order: z.number().int(), status: z.enum(['draft', 'published']),
  created_at: z.string().datetime(), updated_at: z.string().datetime()
});
export const createProjectSchema = projectSchema.omit({ id: true, created_at: true, updated_at: true });
export const updateProjectSchema = createProjectSchema.partial();
