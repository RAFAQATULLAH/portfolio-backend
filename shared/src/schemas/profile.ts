
import { z } from 'zod';

const emptyToNull = (value: unknown) =>
  value === '' ? null : value;

const nullableUrl = z.preprocess(
  emptyToNull,
  z.string().url().nullable()
);

const nullableEmail = z.preprocess(
  emptyToNull,
  z.string().email().nullable()
);

export const profileSchema = z.object({
  id: z.number().int().min(1).max(1),
  full_name: z.string().min(1).max(160),
  headline: z.string().max(240),
  bio: z.string(),
  avatar_url: nullableUrl,
  resume_url: nullableUrl,
  email: nullableEmail,
  location: z.preprocess(
    emptyToNull,
    z.string().max(160).nullable()
  ),
  social_links: z.record(z.string(), z.string().url()),
});

export const createProfileSchema = profileSchema.omit({
  id: true,
});

export const updateProfileSchema = createProfileSchema.partial();
