import type { Database, BlogPost, Paginated } from '@portfolio/shared';
import { supabaseAdmin } from '../config/supabase.js';
import { throwDatabaseError } from './database.js';
import { TTLCache } from './ttlCache.js';
export type BlogPostRow = Database['public']['Tables']['blog_posts']['Row'];
export interface BlogFilters { page: number; limit: number; tag?: string }
const lists = new TTLCache<Paginated<BlogPost>>();
const details = new TTLCache<BlogPost | null>();
export function clearBlogCache(): void {
  lists.clear();
  details.clear();
}
export async function listBlogPosts(filters: BlogFilters): Promise<Paginated<BlogPost>> {
  return lists.getOrLoad(JSON.stringify(filters), async () => {
    let query = supabaseAdmin.from('blog_posts').select('*', { count: 'exact' }).eq('status', 'published');
    if (filters.tag) query = query.contains('tags', [filters.tag]);
    const start = (filters.page - 1) * filters.limit;
    const { data, error, count } = await query.order('published_at', { ascending: false, nullsFirst: false }).order('created_at', { ascending: false }).range(start, start + filters.limit - 1);
    if (error) throwDatabaseError('Unable to load blog posts', error);
    const rows: BlogPostRow[] = data ?? [];
    const total = count ?? 0;
    return { items: rows, page: filters.page, pageSize: filters.limit, total, totalPages: Math.ceil(total / filters.limit) };
  });
}
export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  return details.getOrLoad(slug, async () => {
    const { data, error } = await supabaseAdmin.from('blog_posts').select('*').eq('slug', slug).eq('status', 'published').maybeSingle();
    if (error) throwDatabaseError('Unable to load blog post', error);
    return data;
  });
}

