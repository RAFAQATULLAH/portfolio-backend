import { z } from 'zod';
import { contactFormSchema } from '@portfolio/shared';

export const contactRequestSchema = contactFormSchema.extend({ website: z.string().max(0).optional() });
export type ContactRequest = z.infer<typeof contactRequestSchema>;
