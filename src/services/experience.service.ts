import type { Database, Experience } from '@portfolio/shared';
import { supabaseAdmin } from '../config/supabase.js';
import { throwDatabaseError } from './database.js';
import { TTLCache } from './ttlCache.js';
export type ExperienceRow = Database['public']['Tables']['experience']['Row'];
const cache = new TTLCache<Experience[]>();
export function clearExperienceCache(): void {
  cache.clear();
}
export async function listExperience(): Promise<Experience[]> {
  return cache.getOrLoad('all', async () => {
    const { data, error } = await supabaseAdmin.from('experience').select('*').order('sort_order', { ascending: true });
    if (error) throwDatabaseError('Unable to load experience', error);
    return (data ?? []) as ExperienceRow[];
  });
}
