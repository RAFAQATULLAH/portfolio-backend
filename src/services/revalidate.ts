import pino from 'pino';
import { env } from '../config/env.js';
const logger = pino();

export async function revalidatePublicContent(): Promise<void> {
  try {
    const url = new URL('/api/revalidate', env.CLIENT_URL);
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-revalidate-secret': env.REVALIDATE_SECRET },
      body: JSON.stringify({})
    });
    if (!response.ok) logger.warn({ status: response.status }, 'Next.js revalidation endpoint returned an error');
  } catch (error: unknown) {
    logger.warn({ err: error }, 'Unable to revalidate public content');
  }
}
