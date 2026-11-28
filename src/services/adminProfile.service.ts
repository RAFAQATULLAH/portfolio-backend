import { profileSchema, type Database, type Profile, type UpdateProfile } from '@portfolio/shared';
import { supabaseAdmin } from '../config/supabase.js';
import { AppError } from '../errors.js';
import { throwDatabaseError } from './database.js';
import { clearProfileCache } from './profile.service.js';
import { revalidatePublicContent } from './revalidate.js';
export type ProfileRow = Database['public']['Tables']['profile']['Row'];
export async function updateAdminProfile(values: UpdateProfile): Promise<Profile> {
  const { data, error } = await supabaseAdmin.from('profile').update(values).eq('id', 1).select('*').maybeSingle();
  if (error) throwDatabaseError('Unable to update profile', error);
  if (!data) throw new AppError('Profile row not found. Seed the profile table before updating it.', 404, 'PROFILE_NOT_FOUND');
  const profile = profileSchema.parse(data satisfies ProfileRow);
  clearProfileCache();
  await revalidatePublicContent();
  return profile;
}
