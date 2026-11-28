import type { ApiResponse, BlogPost, Education, Experience, Paginated, Profile, Project, Skill, Testimonial } from '@portfolio/shared';
import type { RequestHandler } from 'express';
import type { ParamsDictionary } from 'express-serve-static-core';
import type { ParsedQs } from 'qs';
import type { Response } from 'express';
import { AppError } from '../errors.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import type { ValidatedLocals } from '../middleware/validate.js';
import type { blogQuerySchema, projectsQuerySchema, slugParamsSchema } from '../schemas/publicApi.js';
import type { z } from 'zod';
import { listProjects, getProjectBySlug } from '../services/projects.service.js';
import { listSkills } from '../services/skills.service.js';
import { listExperience } from '../services/experience.service.js';
import { listEducation } from '../services/education.service.js';
import { listTestimonials } from '../services/testimonials.service.js';
import { listBlogPosts, getBlogPostBySlug } from '../services/blog.service.js';
import { getProfile } from '../services/profile.service.js';

export type ProjectsQuery = z.infer<typeof projectsQuerySchema>;
export type BlogQuery = z.infer<typeof blogQuerySchema>;
export type SlugParams = z.infer<typeof slugParamsSchema>;
type EmptyLocals = Record<string, unknown>;
type EmptyHandler = RequestHandler<ParamsDictionary, unknown, unknown, ParsedQs, EmptyLocals>;
type ResponseHandler<T> = (response: Response<ApiResponse<T>>) => void;

export const projectsListController: RequestHandler<ParamsDictionary, unknown, unknown, ParsedQs, ValidatedLocals<ProjectsQuery>> = asyncHandler<ParamsDictionary, unknown, unknown, ParsedQs, ValidatedLocals<ProjectsQuery>>(async (_request, response) => {
  const filters = response.locals.validatedData;
  const data: Paginated<Project> = await listProjects({ page: filters.page, limit: filters.limit, featured: filters.featured, tag: filters.tag });
  const body: ApiResponse<Paginated<Project>> = { data, error: null };
  response.json(body);
});

export const projectDetailController: RequestHandler<SlugParams, unknown, unknown, ParsedQs, ValidatedLocals<SlugParams>> = asyncHandler<SlugParams, unknown, unknown, ParsedQs, ValidatedLocals<SlugParams>>(async (_request, response) => {
  const { slug } = response.locals.validatedData;
  const project = await getProjectBySlug(slug);
  if (!project) throw new AppError('Project not found', 404, 'PROJECT_NOT_FOUND');
  const body: ApiResponse<Project> = { data: project, error: null };
  response.json(body);
});

export const skillsController: EmptyHandler = asyncHandler<ParamsDictionary, unknown, unknown, ParsedQs, EmptyLocals>(async (_request, response) => {
  const data: Record<string, Skill[]> = await listSkills();
  const body: ApiResponse<Record<string, Skill[]>> = { data, error: null };
  response.json(body);
});

export const experienceController: EmptyHandler = asyncHandler<ParamsDictionary, unknown, unknown, ParsedQs, EmptyLocals>(async (_request, response) => {
  const data: Experience[] = await listExperience();
  const body: ApiResponse<Experience[]> = { data, error: null };
  response.json(body);
});

export const educationController: EmptyHandler = asyncHandler<ParamsDictionary, unknown, unknown, ParsedQs, EmptyLocals>(async (_request, response) => {
  const data: Education[] = await listEducation();
  const body: ApiResponse<Education[]> = { data, error: null };
  response.json(body);
});

export const testimonialsController: EmptyHandler = asyncHandler<ParamsDictionary, unknown, unknown, ParsedQs, EmptyLocals>(async (_request, response) => {
  const data: Testimonial[] = await listTestimonials();
  const body: ApiResponse<Testimonial[]> = { data, error: null };
  response.json(body);
});

export const blogListController: RequestHandler<ParamsDictionary, unknown, unknown, ParsedQs, ValidatedLocals<BlogQuery>> = asyncHandler<ParamsDictionary, unknown, unknown, ParsedQs, ValidatedLocals<BlogQuery>>(async (_request, response) => {
  const filters = response.locals.validatedData;
  const data: Paginated<BlogPost> = await listBlogPosts({ page: filters.page, limit: filters.limit, tag: filters.tag });
  const body: ApiResponse<Paginated<BlogPost>> = { data, error: null };
  response.json(body);
});

export const blogDetailController: RequestHandler<SlugParams, unknown, unknown, ParsedQs, ValidatedLocals<SlugParams>> = asyncHandler<SlugParams, unknown, unknown, ParsedQs, ValidatedLocals<SlugParams>>(async (_request, response) => {
  const { slug } = response.locals.validatedData;
  const post = await getBlogPostBySlug(slug);
  if (!post) throw new AppError('Blog post not found', 404, 'BLOG_POST_NOT_FOUND');
  const body: ApiResponse<BlogPost> = { data: post, error: null };
  response.json(body);
});

export const profileController: EmptyHandler = asyncHandler<ParamsDictionary, unknown, unknown, ParsedQs, EmptyLocals>(async (_request, response) => {
  const data: Profile | null = await getProfile();
  const body: ApiResponse<Profile> = { data, error: null };
  response.json(body);
});


