import { z } from 'zod';
const educationFields = z.object({ id: z.string().uuid(), institution: z.string().min(1), degree: z.string().min(1), start_date: z.string().date(), end_date: z.string().date().nullable(), description: z.string() });
const validDates = <T extends { start_date: string; end_date: string | null }>(value: T) => value.end_date === null || value.end_date >= value.start_date;
export const educationSchema = educationFields.refine(validDates, { path: ['end_date'], message: 'End date must be on or after start date' });
export const createEducationSchema = educationFields.omit({ id: true }).refine(validDates, { path: ['end_date'], message: 'End date must be on or after start date' });
export const updateEducationSchema = educationFields.omit({ id: true }).partial().refine((value) => value.start_date === undefined || value.end_date === undefined || value.end_date === null || value.end_date >= value.start_date, { path: ['end_date'], message: 'End date must be on or after start date' });
