import { z } from 'zod';
const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const blogPostSchema = z.object({ id: z.string().uuid(), title: z.string().min(1).max(180), slug: slugSchema, excerpt: z.string().min(1).max(500), content: z.string(), cover_image_url: z.string().url().nullable(), tags: z.array(z.string()), status: z.enum(['draft', 'published']), published_at: z.string().datetime().nullable(), created_at: z.string().datetime(), updated_at: z.string().datetime() });
export const createBlogPostSchema = blogPostSchema.omit({ id: true, created_at: true, updated_at: true });
export const updateBlogPostSchema = createBlogPostSchema.partial();
