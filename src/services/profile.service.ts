import { profileSchema, type Database, type Profile } from '@portfolio/shared';
import { supabaseAdmin } from '../config/supabase.js';
import { throwDatabaseError } from './database.js';
import { TTLCache } from './ttlCache.js';
export type ProfileRow = Database['public']['Tables']['profile']['Row'];
const cache = new TTLCache<Profile | null>();
export function clearProfileCache(): void {
  cache.clear();
}

export async function getProfile(): Promise<Profile | null> {
  return cache.getOrLoad('singleton', async () => {
    const { data, error } = await supabaseAdmin.from('profile').select('*').eq('id', 1).maybeSingle();
    if (error) throwDatabaseError('Unable to load profile', error);
    return data === null ? null : profileSchema.parse(data satisfies ProfileRow);
  });
}


