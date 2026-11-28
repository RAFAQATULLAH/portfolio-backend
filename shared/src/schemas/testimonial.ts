import { z } from 'zod';
export const testimonialSchema = z.object({ id: z.string().uuid(), name: z.string().min(1).max(120), role: z.string().min(1), company: z.string().nullable(), quote: z.string().min(1).max(3000), avatar_url: z.string().url().nullable(), visible: z.boolean() });
export const createTestimonialSchema = testimonialSchema.omit({ id: true });
export const updateTestimonialSchema = createTestimonialSchema.partial();
