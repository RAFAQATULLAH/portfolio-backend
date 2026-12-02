import type { RequestHandler } from 'express';
import type { ParamsDictionary } from 'express-serve-static-core';
import type { ApiResponse, Database } from '@portfolio/shared';
import type { ZodType, ZodTypeDef } from 'zod';
import { supabaseAdmin } from '../config/supabase.js';
import { AppError } from '../errors.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { revalidatePublicContent } from './revalidate.js';
import { slugify } from './slug.js';
import { throwDatabaseError } from './database.js';
import { clearPublicDataCache } from './publicDataCache.js';

type Tables = Database['public']['Tables'];
export type TableName = 'projects' | 'skills' | 'experience' | 'education' | 'testimonials' | 'blog_posts';
type TableRow<T extends TableName> = Tables[T]['Row'];
type TableInsert<T extends TableName> = Tables[T]['Insert'];
type TableUpdate<T extends TableName> = Tables[T]['Update'];

export interface CrudSchemas<CreateOutput, CreateInput, UpdateOutput, UpdateInput> {
  createSchema: ZodType<CreateOutput, ZodTypeDef, CreateInput>;
  updateSchema: ZodType<UpdateOutput, ZodTypeDef, UpdateInput>;
}
export interface CrudController {
  list: RequestHandler;
  get: RequestHandler;
  create: RequestHandler;
  update: RequestHandler;
  remove: RequestHandler;
}

async function slugTaken(table: 'projects' | 'blog_posts', slug: string, excludeId?: string): Promise<boolean> {
  if (table === 'projects') {
    const query = supabaseAdmin.from('projects').select('id', { count: 'exact', head: true }).eq('slug', slug);
    const { count, error } = excludeId ? await query.neq('id', excludeId) : await query;
    if (error) throwDatabaseError('Unable to check slug uniqueness', error);
    return (count ?? 0) > 0;
  }
  const query = supabaseAdmin.from('blog_posts').select('id', { count: 'exact', head: true }).eq('slug', slug);
  const { count, error } = excludeId ? await query.neq('id', excludeId) : await query;
  if (error) throwDatabaseError('Unable to check slug uniqueness', error);
  return (count ?? 0) > 0;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

async function withUniqueSlug(table: TableName, input: unknown, excludeId?: string): Promise<unknown> {
  if ((table !== 'projects' && table !== 'blog_posts') || !isRecord(input)) return input;
  const requested = input.slug;
  const source = typeof requested === 'string' && requested.trim() ? requested : input.title;
  if (typeof source !== 'string') return input;
  const base = slugify(source);
  let candidate = base;
  let suffix = 2;
  while (await slugTaken(table, candidate, excludeId)) {
    candidate = `${base}-${suffix}`;
    suffix += 1;
    if (suffix > 10_000) throw new AppError('Unable to generate a unique slug', 409, 'SLUG_CONFLICT');
  }
  return { ...input, slug: candidate };
}

function idFromRequest(request: Parameters<RequestHandler>[0]): string {
  const id = request.params.id;
  if (typeof id !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    throw new AppError('A valid resource id is required', 400, 'INVALID_ID');
  }
  return id;
}

type CrudOperations = {
  [T in TableName]: {
    list(): Promise<TableRow<T>[]>;
    get(id: string): Promise<TableRow<T> | null>;
    insert(value: TableInsert<T>): Promise<TableRow<T>>;
    update(id: string, value: TableUpdate<T>): Promise<TableRow<T> | null>;
    delete(id: string): Promise<string | null>;
  };
};

const crudOperations: CrudOperations = {
  projects: {
    async list() {
      const { data, error } = await supabaseAdmin.from('projects').select('*');
      if (error) throwDatabaseError('Unable to list projects', error);
      return data ?? [];
    },
    async get(id) {
      const { data, error } = await supabaseAdmin.from('projects').select('*').eq('id', id).maybeSingle();
      if (error) throwDatabaseError('Unable to load project', error);
      return data;
    },
    async insert(value) {
      const { data, error } = await supabaseAdmin.from('projects').insert(value).select('*').single();
      if (error) throwDatabaseError('Unable to create project', error);
      return data;
    },
    async update(id, value) {
      const { data, error } = await supabaseAdmin.from('projects').update(value).eq('id', id).select('*').maybeSingle();
      if (error) throwDatabaseError('Unable to update project', error);
      return data;
    },
    async delete(id) {
      const { data, error } = await supabaseAdmin.from('projects').delete().eq('id', id).select('id').maybeSingle();
      if (error) throwDatabaseError('Unable to delete project', error);
      return data?.id ?? null;
    },
  },
  skills: {
    async list() {
      const { data, error } = await supabaseAdmin.from('skills').select('*');
      if (error) throwDatabaseError('Unable to list skills', error);
      return data ?? [];
    },
    async get(id) {
      const { data, error } = await supabaseAdmin.from('skills').select('*').eq('id', id).maybeSingle();
      if (error) throwDatabaseError('Unable to load skill', error);
      return data;
    },
    async insert(value) {
      const { data, error } = await supabaseAdmin.from('skills').insert(value).select('*').single();
      if (error) throwDatabaseError('Unable to create skill', error);
      return data;
    },
    async update(id, value) {
      const { data, error } = await supabaseAdmin.from('skills').update(value).eq('id', id).select('*').maybeSingle();
      if (error) throwDatabaseError('Unable to update skill', error);
      return data;
    },
    async delete(id) {
      const { data, error } = await supabaseAdmin.from('skills').delete().eq('id', id).select('id').maybeSingle();
      if (error) throwDatabaseError('Unable to delete skill', error);
      return data?.id ?? null;
    },
  },
  experience: {
    async list() {
      const { data, error } = await supabaseAdmin.from('experience').select('*');
      if (error) throwDatabaseError('Unable to list experience', error);
      return data ?? [];
    },
    async get(id) {
      const { data, error } = await supabaseAdmin.from('experience').select('*').eq('id', id).maybeSingle();
      if (error) throwDatabaseError('Unable to load experience', error);
      return data;
    },
    async insert(value) {
      const { data, error } = await supabaseAdmin.from('experience').insert(value).select('*').single();
      if (error) throwDatabaseError('Unable to create experience', error);
      return data;
    },
    async update(id, value) {
      const { data, error } = await supabaseAdmin.from('experience').update(value).eq('id', id).select('*').maybeSingle();
      if (error) throwDatabaseError('Unable to update experience', error);
      return data;
    },
    async delete(id) {
      const { data, error } = await supabaseAdmin.from('experience').delete().eq('id', id).select('id').maybeSingle();
      if (error) throwDatabaseError('Unable to delete experience', error);
      return data?.id ?? null;
    },
  },
  education: {
    async list() {
      const { data, error } = await supabaseAdmin.from('education').select('*');
      if (error) throwDatabaseError('Unable to list education', error);
      return data ?? [];
    },
    async get(id) {
      const { data, error } = await supabaseAdmin.from('education').select('*').eq('id', id).maybeSingle();
      if (error) throwDatabaseError('Unable to load education', error);
      return data;
    },
    async insert(value) {
      const { data, error } = await supabaseAdmin.from('education').insert(value).select('*').single();
      if (error) throwDatabaseError('Unable to create education', error);
      return data;
    },
    async update(id, value) {
      const { data, error } = await supabaseAdmin.from('education').update(value).eq('id', id).select('*').maybeSingle();
      if (error) throwDatabaseError('Unable to update education', error);
      return data;
    },
    async delete(id) {
      const { data, error } = await supabaseAdmin.from('education').delete().eq('id', id).select('id').maybeSingle();
      if (error) throwDatabaseError('Unable to delete education', error);
      return data?.id ?? null;
    },
  },
  testimonials: {
    async list() {
      const { data, error } = await supabaseAdmin.from('testimonials').select('*');
      if (error) throwDatabaseError('Unable to list testimonials', error);
      return data ?? [];
    },
    async get(id) {
      const { data, error } = await supabaseAdmin.from('testimonials').select('*').eq('id', id).maybeSingle();
      if (error) throwDatabaseError('Unable to load testimonial', error);
      return data;
    },
    async insert(value) {
      const { data, error } = await supabaseAdmin.from('testimonials').insert(value).select('*').single();
      if (error) throwDatabaseError('Unable to create testimonial', error);
      return data;
    },
    async update(id, value) {
      const { data, error } = await supabaseAdmin.from('testimonials').update(value).eq('id', id).select('*').maybeSingle();
      if (error) throwDatabaseError('Unable to update testimonial', error);
      return data;
    },
    async delete(id) {
      const { data, error } = await supabaseAdmin.from('testimonials').delete().eq('id', id).select('id').maybeSingle();
      if (error) throwDatabaseError('Unable to delete testimonial', error);
      return data?.id ?? null;
    },
  },
  blog_posts: {
    async list() {
      const { data, error } = await supabaseAdmin.from('blog_posts').select('*');
      if (error) throwDatabaseError('Unable to list blog posts', error);
      return data ?? [];
    },
    async get(id) {
      const { data, error } = await supabaseAdmin.from('blog_posts').select('*').eq('id', id).maybeSingle();
      if (error) throwDatabaseError('Unable to load blog post', error);
      return data;
    },
    async insert(value) {
      const { data, error } = await supabaseAdmin.from('blog_posts').insert(value).select('*').single();
      if (error) throwDatabaseError('Unable to create blog post', error);
      return data;
    },
    async update(id, value) {
      const { data, error } = await supabaseAdmin.from('blog_posts').update(value).eq('id', id).select('*').maybeSingle();
      if (error) throwDatabaseError('Unable to update blog post', error);
      return data;
    },
    async delete(id) {
      const { data, error } = await supabaseAdmin.from('blog_posts').delete().eq('id', id).select('id').maybeSingle();
      if (error) throwDatabaseError('Unable to delete blog post', error);
      return data?.id ?? null;
    },
  },
};

export function createCrudController<
  T extends TableName,
  CreateOutput extends TableInsert<T>,
  CreateInput,
  UpdateOutput extends TableUpdate<T>,
  UpdateInput
>(
  table: T,
  schemas: CrudSchemas<CreateOutput, CreateInput, UpdateOutput, UpdateInput>
): CrudController {
  const operations = crudOperations[table];
  const list: RequestHandler = asyncHandler(async (_request, response): Promise<void> => {
    const data = await operations.list();
    const body: ApiResponse<TableRow<T>[]> = { data, error: null };
    response.json(body);
  });
  const get: RequestHandler = asyncHandler(async (request, response): Promise<void> => {
    const data = await operations.get(idFromRequest(request));
    if (!data) throw new AppError(`${table} record not found`, 404, 'NOT_FOUND');
    const body: ApiResponse<TableRow<T>> = { data, error: null };
    response.json(body);
  });
  const create: RequestHandler = asyncHandler(async (request, response): Promise<void> => {
    const slugged = await withUniqueSlug(table, request.body);
    const payload = schemas.createSchema.parse(slugged);
    const data = await operations.insert(payload);
    clearPublicDataCache(table);
    await revalidatePublicContent();
    const body: ApiResponse<TableRow<T>> = { data, error: null };
    response.status(201).json(body);
  });
  const update: RequestHandler = asyncHandler(async (request, response): Promise<void> => {
    const id = idFromRequest(request);
    const slugged = await withUniqueSlug(table, request.body, id);
    const payload = schemas.updateSchema.parse(slugged);
    const data = await operations.update(id, payload);
    if (!data) throw new AppError(`${table} record not found`, 404, 'NOT_FOUND');
    clearPublicDataCache(table);
    await revalidatePublicContent();
    const body: ApiResponse<TableRow<T>> = { data, error: null };
    response.json(body);
  });
  const remove: RequestHandler = asyncHandler(async (request, response): Promise<void> => {
    const id = await operations.delete(idFromRequest(request));
    if (!id) throw new AppError(`${table} record not found`, 404, 'NOT_FOUND');
    clearPublicDataCache(table);
    await revalidatePublicContent();
    const body: ApiResponse<{ id: string; deleted: true }> = { data: { id, deleted: true }, error: null };
    response.json(body);
  });
  return { list, get, create, update, remove };
}
