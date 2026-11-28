import { z } from 'zod';
const experienceFields = z.object({ id: z.string().uuid(), company: z.string().min(1), role: z.string().min(1), location: z.string().nullable(), start_date: z.string().date(), end_date: z.string().date().nullable(), description: z.string(), sort_order: z.number().int() });
const validDates = <T extends { start_date: string; end_date: string | null }>(value: T) => value.end_date === null || value.end_date >= value.start_date;
export const experienceSchema = experienceFields.refine(validDates, { path: ['end_date'], message: 'End date must be on or after start date' });
export const createExperienceSchema = experienceFields.omit({ id: true }).refine(validDates, { path: ['end_date'], message: 'End date must be on or after start date' });
export const updateExperienceSchema = experienceFields.omit({ id: true }).partial().refine((value) => value.start_date === undefined || value.end_date === undefined || value.end_date === null || value.end_date >= value.start_date, { path: ['end_date'], message: 'End date must be on or after start date' });
