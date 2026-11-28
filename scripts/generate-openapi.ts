import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import SwaggerParser from '@apidevtools/swagger-parser';
import { z } from 'zod';
import { OpenAPIRegistry, OpenApiGeneratorV31, extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';
import {
  projectSchema, createProjectSchema, updateProjectSchema,
  skillSchema, createSkillSchema, updateSkillSchema,
  experienceSchema, createExperienceSchema, updateExperienceSchema,
  educationSchema, createEducationSchema, updateEducationSchema,
  testimonialSchema, createTestimonialSchema, updateTestimonialSchema,
  blogPostSchema, createBlogPostSchema, updateBlogPostSchema,
  messageSchema, createMessageSchema, updateMessageSchema, contactFormSchema,
  profileSchema, createProfileSchema, updateProfileSchema
} from '@portfolio/shared';
import { contactRequestSchema } from '../src/schemas/contact.js';
import { projectsQuerySchema, blogQuerySchema, slugParamsSchema, pageViewSchema } from '../src/schemas/publicApi.js';
import { idParamsSchema, reorderBodySchema, reorderResourceSchema, uploadBucketSchema } from '../src/schemas/admin.js';

extendZodWithOpenApi(z);
const registry = new OpenAPIRegistry();
registry.registerComponent('securitySchemes', 'BearerAuth', { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' });
const apiErrorSchema = registry.register('ApiError', z.object({ message: z.string(), code: z.string().optional() }));
const errorEnvelopeSchema = registry.register('ApiErrorEnvelope', z.object({ data: z.null(), error: apiErrorSchema }));

const sharedSchemas = [
  ['Project', projectSchema], ['CreateProject', createProjectSchema], ['UpdateProject', updateProjectSchema],
  ['Skill', skillSchema], ['CreateSkill', createSkillSchema], ['UpdateSkill', updateSkillSchema],
  ['Experience', experienceSchema], ['CreateExperience', createExperienceSchema], ['UpdateExperience', updateExperienceSchema],
  ['Education', educationSchema], ['CreateEducation', createEducationSchema], ['UpdateEducation', updateEducationSchema],
  ['Testimonial', testimonialSchema], ['CreateTestimonial', createTestimonialSchema], ['UpdateTestimonial', updateTestimonialSchema],
  ['BlogPost', blogPostSchema], ['CreateBlogPost', createBlogPostSchema], ['UpdateBlogPost', updateBlogPostSchema],
  ['Message', messageSchema], ['CreateMessage', createMessageSchema], ['UpdateMessage', updateMessageSchema],
  ['ContactForm', contactFormSchema.extend({})], ['Profile', profileSchema], ['CreateProfile', createProfileSchema],
  ['UpdateProfile', updateProfileSchema]
];
for (const [name, schema] of sharedSchemas) registry.register(name, schema);
for (const [name, schema] of [
  ['ContactRequest', contactRequestSchema], ['ProjectsQuery', projectsQuerySchema],
  ['BlogQuery', blogQuerySchema], ['SlugParams', slugParamsSchema], ['PageViewRequest', pageViewSchema],
  ['IdParams', idParamsSchema], ['ReorderBody', reorderBodySchema],
  ['ReorderResource', reorderResourceSchema], ['UploadBucket', uploadBucketSchema]
]) registry.register(name, schema);

const responseSchema = (name, dataSchema) => registry.register(name, z.object({ data: dataSchema.nullable(), error: apiErrorSchema.nullable() }));
const deletedData = z.object({ deleted: z.literal(true), id: z.string().uuid() });
const healthData = z.object({ status: z.literal('ok') });
const receiptData = z.object({ received: z.literal(true) });
const pageViewReceipt = z.object({ accepted: z.literal(true) });
const uploadData = z.object({ bucket: uploadBucketSchema, path: z.string(), publicUrl: z.string().url() });
const resumeData = z.object({ publicUrl: z.string().url(), profile: profileSchema });
const statsData = z.object({ totalViews: z.number(), unreadMessages: z.number(), topPages: z.array(z.object({ path: z.string(), views: z.number() })) });
const contractEntries = [];

function addRoute(options) {
  const request = {};
  if (options.params) request.params = options.params;
  if (options.query) request.query = options.query;
  if (options.body) request.body = { required: true, content: { [options.contentType || 'application/json']: { schema: options.body } } };
  const responses = {
    [String(options.status || 200)]: {
      description: options.successDescription || 'Successful response',
      content: { [options.responseType || 'application/json']: { schema: options.responseSchema, examples: { example: { value: options.example } } } }
    },
    '400': { description: 'Invalid request', content: { 'application/json': { schema: errorEnvelopeSchema } } },
    '404': { description: 'Resource not found', content: { 'application/json': { schema: errorEnvelopeSchema } } },
    '500': { description: 'Unexpected server error', content: { 'application/json': { schema: errorEnvelopeSchema } } }
  };
  if (options.auth) {
    responses['401'] = { description: 'Bearer token required or invalid', content: { 'application/json': { schema: errorEnvelopeSchema } } };
    responses['403'] = { description: 'Administrator access required', content: { 'application/json': { schema: errorEnvelopeSchema } } };
  }
  if (options.rateLimited) responses['429'] = { description: 'Rate limit exceeded', content: { 'application/json': { schema: errorEnvelopeSchema } } };
  if (options.payloadTooLarge) responses['413'] = { description: 'Uploaded file exceeds 5 MB', content: { 'application/json': { schema: errorEnvelopeSchema } } };
  registry.registerPath({
    method: options.method, path: options.path, summary: options.summary,
    tags: [options.tag || (options.auth ? 'Admin' : 'Public')],
    ...(Object.keys(request).length ? { request } : {}),
    ...(options.auth ? { security: [{ BearerAuth: [] }] } : {}),
    responses
  });
  contractEntries.push({ method: options.method.toUpperCase(), path: options.path, auth: options.auth ? 'Bearer JWT (admin)' : 'Public', summary: options.summary, example: options.example });
}

const envelope = (name, data) => responseSchema(name, data);
const projectExample = { id: '11111111-1111-4111-8111-111111111111', title: 'Portfolio Dashboard', slug: 'portfolio-dashboard', summary: 'A responsive analytics dashboard.', description: 'Built with TypeScript.', tech_stack: ['Next.js', 'TypeScript'], cover_image_url: null, gallery: [], live_url: null, github_url: null, featured: true, sort_order: 1, status: 'published', created_at: '2026-01-01T00:00:00.000Z', updated_at: '2026-01-01T00:00:00.000Z' };
const skillExample = { id: '22222222-2222-4222-8222-222222222222', name: 'TypeScript', category: 'Frontend', level: 5, icon: null, sort_order: 1 };
const experienceExample = { id: '33333333-3333-4333-8333-333333333333', company: 'Example Studio', role: 'Developer', location: 'Remote', start_date: '2023-01-01', end_date: null, description: 'Built web products.', sort_order: 1 };
const educationExample = { id: '44444444-4444-4444-8444-444444444444', institution: 'Example University', degree: 'Computer Science', start_date: '2019-01-01', end_date: '2022-01-01', description: 'Software engineering.' };
const testimonialExample = { id: '55555555-5555-4555-8555-555555555555', name: 'Alex Doe', role: 'Founder', company: 'Example Co', quote: 'A thoughtful and reliable developer.', avatar_url: null, visible: true };
const blogExample = { id: '66666666-6666-4666-8666-666666666666', title: 'Accessible UI', slug: 'accessible-ui', excerpt: 'Building accessible interfaces.', content: '# Accessible UI', cover_image_url: null, tags: ['Accessibility'], status: 'published', published_at: '2026-01-01T00:00:00.000Z', created_at: '2026-01-01T00:00:00.000Z', updated_at: '2026-01-01T00:00:00.000Z' };
const messageExample = { id: '77777777-7777-4777-8777-777777777777', name: 'Sam Visitor', email: 'sam@example.com', subject: 'Project inquiry', message: 'Please contact me.', is_read: false, created_at: '2026-01-01T00:00:00.000Z' };
const profileExample = { id: 1, full_name: 'Jordan Lee', headline: 'Full-stack developer', bio: 'I build useful web products.', avatar_url: null, resume_url: null, email: 'hello@example.com', location: 'Toronto', social_links: { github: 'https://github.com/example' } };
const examples = { projects: projectExample, skills: skillExample, experience: experienceExample, education: educationExample, testimonials: testimonialExample, blog_posts: blogExample };
const schemas = { projects: projectSchema, skills: skillSchema, experience: experienceSchema, education: educationSchema, testimonials: testimonialSchema, blog_posts: blogPostSchema };
const createSchemas = { projects: createProjectSchema, skills: createSkillSchema, experience: createExperienceSchema, education: createEducationSchema, testimonials: createTestimonialSchema, blog_posts: createBlogPostSchema };
const updateSchemas = { projects: updateProjectSchema, skills: updateSkillSchema, experience: updateExperienceSchema, education: updateEducationSchema, testimonials: updateTestimonialSchema, blog_posts: updateBlogPostSchema };

addRoute({ method: 'get', path: '/api/health', summary: 'Health check', responseSchema: envelope('HealthResponse', healthData), example: { data: { status: 'ok' }, error: null } });
addRoute({ method: 'get', path: '/api/v1/health', summary: 'Versioned health check', responseSchema: envelope('VersionedHealthResponse', healthData), example: { data: { status: 'ok' }, error: null } });
addRoute({ method: 'get', path: '/api/projects', summary: 'List published projects', query: projectsQuerySchema, responseSchema: envelope('ProjectsListResponse', z.object({ items: z.array(projectSchema), page: z.number(), pageSize: z.number(), total: z.number(), totalPages: z.number() })), example: { data: { items: [projectExample], page: 1, pageSize: 20, total: 1, totalPages: 1 }, error: null } });
addRoute({ method: 'get', path: '/api/projects/{slug}', summary: 'Get a published project by slug', params: slugParamsSchema, responseSchema: envelope('ProjectResponse', projectSchema), example: { data: projectExample, error: null } });
addRoute({ method: 'get', path: '/api/skills', summary: 'List skills grouped by category', responseSchema: envelope('SkillsResponse', z.record(z.array(skillSchema))), example: { data: { Frontend: [skillExample] }, error: null } });
addRoute({ method: 'get', path: '/api/experience', summary: 'List experience', responseSchema: envelope('ExperienceListResponse', z.array(experienceSchema)), example: { data: [experienceExample], error: null } });
addRoute({ method: 'get', path: '/api/education', summary: 'List education', responseSchema: envelope('EducationListResponse', z.array(educationSchema)), example: { data: [educationExample], error: null } });
addRoute({ method: 'get', path: '/api/testimonials', summary: 'List visible testimonials', responseSchema: envelope('TestimonialsListResponse', z.array(testimonialSchema)), example: { data: [testimonialExample], error: null } });
addRoute({ method: 'get', path: '/api/blog', summary: 'List published blog posts', query: blogQuerySchema, responseSchema: envelope('BlogListResponse', z.object({ items: z.array(blogPostSchema), page: z.number(), pageSize: z.number(), total: z.number(), totalPages: z.number() })), example: { data: { items: [blogExample], page: 1, pageSize: 20, total: 1, totalPages: 1 }, error: null } });
addRoute({ method: 'get', path: '/api/blog/{slug}', summary: 'Get a published blog post by slug', params: slugParamsSchema, responseSchema: envelope('BlogPostResponse', blogPostSchema), example: { data: blogExample, error: null } });
addRoute({ method: 'get', path: '/api/profile', summary: 'Get the public profile', responseSchema: envelope('ProfileResponse', profileSchema), example: { data: profileExample, error: null } });
addRoute({ method: 'post', path: '/api/contact', summary: 'Submit a contact message', body: contactRequestSchema, status: 202, rateLimited: true, responseSchema: envelope('ContactReceiptResponse', receiptData), example: { data: { received: true }, error: null } });
addRoute({ method: 'post', path: '/api/analytics/pageview', summary: 'Record a page view', body: pageViewSchema, status: 202, rateLimited: true, responseSchema: envelope('PageViewReceiptResponse', pageViewReceipt), example: { data: { accepted: true }, error: null } });

for (const table of Object.keys(schemas)) {
  const rowSchema = schemas[table];
  const rowExample = examples[table];
  const base = '/api/admin/' + table;
  addRoute({ method: 'get', path: base, summary: 'Admin list ' + table, auth: true, responseSchema: envelope('Admin' + table + 'ListResponse', z.array(rowSchema)), example: { data: [rowExample], error: null } });
  addRoute({ method: 'get', path: base + '/{id}', summary: 'Admin get ' + table + ' record', auth: true, params: idParamsSchema, responseSchema: envelope('Admin' + table + 'Response', rowSchema), example: { data: rowExample, error: null } });
  addRoute({ method: 'post', path: base, summary: 'Admin create ' + table + ' record', auth: true, body: createSchemas[table], status: 201, responseSchema: envelope('Admin' + table + 'CreatedResponse', rowSchema), example: { data: rowExample, error: null } });
  addRoute({ method: 'patch', path: base + '/{id}', summary: 'Admin update ' + table + ' record', auth: true, params: idParamsSchema, body: updateSchemas[table], responseSchema: envelope('Admin' + table + 'UpdatedResponse', rowSchema), example: { data: rowExample, error: null } });
  addRoute({ method: 'delete', path: base + '/{id}', summary: 'Admin delete ' + table + ' record', auth: true, params: idParamsSchema, responseSchema: envelope('Admin' + table + 'DeleteResponse', deletedData), example: { data: { id: rowExample.id, deleted: true }, error: null } });
}
const reorderParams = registry.register('ReorderParams', z.object({ resource: reorderResourceSchema }));
addRoute({ method: 'patch', path: '/api/admin/{resource}/reorder', summary: 'Bulk update sort order', auth: true, params: reorderParams, body: reorderBodySchema, responseSchema: envelope('AdminReorderResponse', z.array(z.union([projectSchema, skillSchema, experienceSchema]))), example: { data: [{ ...projectExample, sort_order: 1 }], error: null } });
addRoute({ method: 'get', path: '/api/admin/messages', summary: 'Admin list contact messages', auth: true, responseSchema: envelope('AdminMessagesResponse', z.array(messageSchema)), example: { data: [messageExample], error: null } });
addRoute({ method: 'patch', path: '/api/admin/messages/{id}/read', summary: 'Mark a contact message as read', auth: true, params: idParamsSchema, responseSchema: envelope('AdminMessageReadResponse', messageSchema), example: { data: { ...messageExample, is_read: true }, error: null } });
addRoute({ method: 'delete', path: '/api/admin/messages/{id}', summary: 'Delete a contact message', auth: true, params: idParamsSchema, responseSchema: envelope('AdminMessageDeleteResponse', z.object({ deleted: z.literal(true) })), example: { data: { deleted: true }, error: null } });
addRoute({ method: 'put', path: '/api/admin/profile', summary: 'Update the profile', auth: true, body: updateProfileSchema, responseSchema: envelope('AdminProfileResponse', profileSchema), example: { data: profileExample, error: null } });
const binaryFile = z.string().openapi({ format: 'binary' });
const uploadBody = registry.register('UploadAssetRequest', z.object({ file: binaryFile, bucket: uploadBucketSchema }));
addRoute({ method: 'post', path: '/api/admin/upload', summary: 'Upload a JPG, PNG, or WebP asset', auth: true, body: uploadBody, contentType: 'multipart/form-data', status: 201, payloadTooLarge: true, responseSchema: envelope('AdminUploadResponse', uploadData), example: { data: { bucket: 'project-images', path: 'image-id.webp', publicUrl: 'https://example.supabase.co/storage/v1/object/public/project-images/image-id.webp' }, error: null } });
const resumeBody = registry.register('ResumeUploadRequest', z.object({ file: binaryFile }));
addRoute({ method: 'post', path: '/api/admin/resume', summary: 'Replace the resume PDF', auth: true, body: resumeBody, contentType: 'multipart/form-data', payloadTooLarge: true, responseSchema: envelope('AdminResumeResponse', resumeData), example: { data: { publicUrl: 'https://example.supabase.co/storage/v1/object/public/resume/current/resume.pdf', profile: profileExample }, error: null } });
addRoute({ method: 'get', path: '/api/admin/stats', summary: 'Get view and message statistics', auth: true, responseSchema: envelope('AdminStatsResponse', statsData), example: { data: { totalViews: 1432, unreadMessages: 2, topPages: [{ path: '/', views: 810 }, { path: '/projects', views: 351 }] }, error: null } });
const rawOpenApiSchema = registry.register('OpenApiDocument', z.record(z.unknown()));
const swaggerHtmlSchema = registry.register('SwaggerUiHtml', z.string());
addRoute({ method: 'get', path: '/api/openapi.json', summary: 'Get the OpenAPI document', responseSchema: rawOpenApiSchema, responseType: 'application/json', example: { openapi: '3.1.0', info: { title: 'Portfolio API', version: '1.0.0' }, paths: {} } });
addRoute({ method: 'get', path: '/api/docs', summary: 'Open Swagger UI (development only)', responseSchema: swaggerHtmlSchema, responseType: 'text/html', example: '<!doctype html><html><body>Swagger UI</body></html>' });

const document = new OpenApiGeneratorV31(registry.definitions).generateDocument({
  openapi: '3.1.0',
  info: { title: 'Portfolio API', version: '1.0.0', description: 'Public portfolio endpoints and protected admin API.' },
  servers: [{ url: '/', description: 'Current server origin' }]
});
const jsonPath = new URL('../openapi.json', import.meta.url);
await writeFile(jsonPath, JSON.stringify(document, null, 2) + '\n', 'utf8');
await SwaggerParser.validate(fileURLToPath(jsonPath));

const contractRows = contractEntries.map((entry) => {
  const response = JSON.stringify(entry.example).replaceAll('|', '\\|');
  return '| ' + entry.method + ' | ' + entry.path + ' | ' + entry.auth + ' | ' + entry.summary + ' | ' + response + ' |';
});
const contract = [
  '# API Contract', '',
  'Generated from the shared Zod schemas and registered Express routes. The complete OpenAPI 3.1 document is openapi.json.',
  'Admin sign-in is handled by Supabase Auth; send the resulting access token as Authorization: Bearer <token>. All successful API responses use the { data, error } envelope except the raw OpenAPI document and Swagger UI.',
  '', '| Method | Endpoint | Auth | Summary | Example response |',
  '|---|---|---|---|---|', ...contractRows, ''
].join('\n');
await writeFile(new URL('../API_CONTRACT.md', import.meta.url), contract, 'utf8');
console.log('Generated and validated OpenAPI 3.1: ' + jsonPath.pathname);




