import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  CLIENT_URL: z.string().url(),
  CORS_ORIGINS: z.string().default('').transform((raw, context) => {
    const origins = raw.split(',').map((origin) => origin.trim()).filter(Boolean);
    const parsedOrigins = z.array(z.string().url()).safeParse(origins);
    if (!parsedOrigins.success) {
      context.addIssue({ code: 'custom', message: 'CORS_ORIGINS must be a comma-separated list of valid frontend URLs' });
      return [];
    }
    return parsedOrigins.data.map((origin) => new URL(origin).origin);
  }),
  SUPABASE_URL: z.string().url(),
  SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  RESEND_API_KEY: z.string().min(1),
  CONTACT_EMAIL: z.string().email(),
  EMAIL_FROM: z.string().min(1),
  REVALIDATE_SECRET: z.string().min(1)
});

const result = envSchema.safeParse(process.env);
if (!result.success) {
  const details = result.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('\n');
  throw new Error(`Invalid server environment configuration:\n${details}`);
}

export const env = result.data;
export type Env = typeof env;


