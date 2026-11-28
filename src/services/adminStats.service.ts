import { z } from 'zod';
import { supabaseAdmin } from '../config/supabase.js';
import { throwDatabaseError } from './database.js';
export interface AdminStats { totalViews: number; unreadMessages: number; topPages: Array<{ path: string; views: number }> }
const topPagesSchema = z.array(z.object({ path: z.string(), views: z.number() }));
interface AdminStatsRow { total_views: number; unread_messages: number; top_pages: unknown }
export async function getAdminStats(): Promise<AdminStats> {
  const { data, error } = await supabaseAdmin.rpc('admin_public_stats').single();
  if (error) throwDatabaseError('Unable to load admin statistics', error);
  const row: AdminStatsRow = data;
  return { totalViews: Number(row.total_views), unreadMessages: Number(row.unread_messages), topPages: topPagesSchema.parse(row.top_pages) };
}
