import type { Database, Project, Paginated } from '@portfolio/shared';
import { supabaseAdmin } from '../config/supabase.js';
import { throwDatabaseError } from './database.js';
import { TTLCache } from './ttlCache.js';

export type ProjectRow = Database['public']['Tables']['projects']['Row'];
export interface ProjectFilters { page: number; limit: number; featured?: boolean; tag?: string }
const projectLists = new TTLCache<Paginated<Project>>();
const projectDetails = new TTLCache<Project | null>();

export function clearProjectsCache(): void {
  projectLists.clear();
  projectDetails.clear();
}

export async function listProjects(filters: ProjectFilters): Promise<Paginated<Project>> {
  const key = JSON.stringify(filters);
  return projectLists.getOrLoad(key, async () => {
    let query = supabaseAdmin.from('projects').select('*', { count: 'exact' }).eq('status', 'published');
    if (filters.featured !== undefined) query = query.eq('featured', filters.featured);
    if (filters.tag) query = query.contains('tech_stack', [filters.tag]);
    const start = (filters.page - 1) * filters.limit;
    const { data, error, count } = await query.order('sort_order', { ascending: true }).range(start, start + filters.limit - 1);
    if (error) throwDatabaseError('Unable to load projects', error);
    const rows: ProjectRow[] = data ?? [];
    const total = count ?? 0;
    return { items: rows, page: filters.page, pageSize: filters.limit, total, totalPages: Math.ceil(total / filters.limit) };
  });
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  return projectDetails.getOrLoad(slug, async () => {
    const { data, error } = await supabaseAdmin.from('projects').select('*').eq('slug', slug).eq('status', 'published').maybeSingle();
    if (error) throwDatabaseError('Unable to load project', error);
    return data;
  });
}
