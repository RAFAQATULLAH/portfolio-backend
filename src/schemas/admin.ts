import { z } from 'zod';
export const idParamsSchema = z.object({ id: z.string().uuid() });
export const reorderResourceSchema = z.enum(['projects', 'skills', 'experience']);
export const reorderBodySchema = z.object({
  items: z.array(z.object({ id: z.string().uuid(), sort_order: z.number().int() })).min(1).max(500)
}).superRefine((value, context) => {
  const ids = new Set<string>();
  value.items.forEach((item, index) => {
    if (ids.has(item.id)) context.addIssue({ code: z.ZodIssueCode.custom, path: ['items', index, 'id'], message: 'Each record may appear only once' });
    ids.add(item.id);
  });
});
export const uploadBucketSchema = z.enum(['project-images', 'avatars']);
