import type { Database, Testimonial } from '@portfolio/shared';
import { supabaseAdmin } from '../config/supabase.js';
import { throwDatabaseError } from './database.js';
import { TTLCache } from './ttlCache.js';
export type TestimonialRow = Database['public']['Tables']['testimonials']['Row'];
const cache = new TTLCache<Testimonial[]>();
export function clearTestimonialsCache(): void {
  cache.clear();
}
export async function listTestimonials(): Promise<Testimonial[]> {
  return cache.getOrLoad('visible', async () => {
    const { data, error } = await supabaseAdmin.from('testimonials').select('*').eq('visible', true);
    if (error) throwDatabaseError('Unable to load testimonials', error);
    return (data ?? []) as TestimonialRow[];
  });
}
