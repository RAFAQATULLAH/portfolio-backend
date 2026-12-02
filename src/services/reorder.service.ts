import type { Database } from '@portfolio/shared';
import { supabaseAdmin } from '../config/supabase.js';
import { AppError } from '../errors.js';
import { throwDatabaseError } from './database.js';
import { revalidatePublicContent } from './revalidate.js';
import { clearPublicDataCache } from './publicDataCache.js';
export type ReorderResource = 'projects' | 'skills' | 'experience';
export interface ReorderItem { id: string; sort_order: number }
export async function reorderItems(resource: ReorderResource, items: ReorderItem[]): Promise<Database['public']['Tables'][ReorderResource]['Row'][]> {
  try {
    const changed = await Promise.all(items.map(async (item) => {
      const { data, error } = await supabaseAdmin.from(resource).update({ sort_order: item.sort_order }).eq('id', item.id).select('*').maybeSingle();
      if (error) throwDatabaseError(`Unable to reorder ${resource}`, error);
      return data;
    }));
    if (changed.some((row) => row === null)) throw new AppError(`One or more ${resource} records were not found`, 404, 'NOT_FOUND');
    clearPublicDataCache(resource);
    return changed.filter((row) => row !== null);
  } finally {
    await revalidatePublicContent();
  }
}
