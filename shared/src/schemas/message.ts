import { z } from 'zod';
export const messageSchema = z.object({ id: z.string().uuid(), name: z.string().min(1).max(120), email: z.string().email().max(254), subject: z.string().min(1).max(200), message: z.string().min(1).max(10000), is_read: z.boolean(), created_at: z.string().datetime() });
export const createMessageSchema = messageSchema.omit({ id: true, is_read: true, created_at: true });
export const updateMessageSchema = messageSchema.pick({ is_read: true }).partial();
export const contactFormSchema = createMessageSchema;
