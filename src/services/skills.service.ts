import type { Database, Skill } from '@portfolio/shared';
import { supabaseAdmin } from '../config/supabase.js';
import { throwDatabaseError } from './database.js';
import { TTLCache } from './ttlCache.js';
export type SkillRow = Database['public']['Tables']['skills']['Row'];
export type SkillsByCategory = Record<string, Skill[]>;
const skillsCache = new TTLCache<SkillsByCategory>();
export function clearSkillsCache(): void {
  skillsCache.clear();
}
export async function listSkills(): Promise<SkillsByCategory> {
  return skillsCache.getOrLoad('all', async () => {
    const { data, error } = await supabaseAdmin.from('skills').select('*').order('sort_order', { ascending: true });
    if (error) throwDatabaseError('Unable to load skills', error);
    const rows: SkillRow[] = data ?? [];
    return rows.reduce<SkillsByCategory>((groups, skill) => {
      (groups[skill.category] ??= []).push(skill);
      return groups;
    }, {});
  });
}
