import type { Database, Education } from '@portfolio/shared';
import { supabaseAdmin } from '../config/supabase.js';
import { throwDatabaseError } from './database.js';
import { TTLCache } from './ttlCache.js';
export type EducationRow = Database['public']['Tables']['education']['Row'];
const cache = new TTLCache<Education[]>();
export function clearEducationCache(): void {
  cache.clear();
}
export async function listEducation(): Promise<Education[]> {
  return cache.getOrLoad('all', async () => {
    const { data, error } = await supabaseAdmin.from('education').select('*').order('start_date', { ascending: false });
    if (error) throwDatabaseError('Unable to load education', error);
    return (data ?? []) as EducationRow[];
  });
}
