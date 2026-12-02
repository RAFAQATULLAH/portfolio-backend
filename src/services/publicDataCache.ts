import type { TableName } from './crudController.js';
import { clearBlogCache } from './blog.service.js';
import { clearEducationCache } from './education.service.js';
import { clearExperienceCache } from './experience.service.js';
import { clearProjectsCache } from './projects.service.js';
import { clearSkillsCache } from './skills.service.js';
import { clearTestimonialsCache } from './testimonials.service.js';

export function clearPublicDataCache(resource: TableName): void {
  switch (resource) {
    case 'projects': clearProjectsCache(); break;
    case 'skills': clearSkillsCache(); break;
    case 'experience': clearExperienceCache(); break;
    case 'education': clearEducationCache(); break;
    case 'testimonials': clearTestimonialsCache(); break;
    case 'blog_posts': clearBlogCache(); break;
  }
}
