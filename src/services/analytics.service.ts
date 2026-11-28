import type { Database } from '@portfolio/shared';
import { supabaseAdmin } from '../config/supabase.js';
import { throwDatabaseError } from './database.js';
export type PageViewRow = Database['public']['Tables']['page_views']['Row'];
export interface PageViewInput { path: string; referrer: string | null }
export async function recordPageView(input: PageViewInput): Promise<void> {
  const { error } = await supabaseAdmin.from('page_views').insert(input);
  if (error) throwDatabaseError('Unable to record page view', error);
}
