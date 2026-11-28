import { z } from 'zod';
export const skillSchema = z.object({ id: z.string().uuid(), name: z.string().min(1).max(100), category: z.string().min(1), level: z.number().int().min(1).max(5), icon: z.string().nullable(), sort_order: z.number().int() });
export const createSkillSchema = skillSchema.omit({ id: true });
export const updateSkillSchema = createSkillSchema.partial();
