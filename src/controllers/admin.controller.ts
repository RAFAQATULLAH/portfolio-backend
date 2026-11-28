import type { RequestHandler } from 'express';
import type { ParamsDictionary } from 'express-serve-static-core';
import type { ParsedQs } from 'qs';
import type { ApiResponse } from '@portfolio/shared';
import { asyncHandler } from '../middleware/asyncHandler.js';
import type { ValidatedLocals } from '../middleware/validate.js';
import type { z } from 'zod';
import { idParamsSchema, reorderBodySchema, reorderResourceSchema } from '../schemas/admin.js';
import { listAdminMessages, markMessageRead, deleteAdminMessage } from '../services/adminMessages.service.js';
import { updateProfileSchema } from '@portfolio/shared';
import { updateAdminProfile } from '../services/adminProfile.service.js';
import { reorderItems } from '../services/reorder.service.js';
import { getAdminStats } from '../services/adminStats.service.js';
import { revalidatePublicContent } from '../services/revalidate.js';

const emptyLocals: Record<string, unknown> = {};
export const messagesListController: RequestHandler<ParamsDictionary, unknown, unknown, ParsedQs, typeof emptyLocals> = asyncHandler(async (_request, response): Promise<void> => {
  const data = await listAdminMessages();
  const body: ApiResponse<typeof data> = { data, error: null };
  response.json(body);
});

export const messageReadController: RequestHandler<ParamsDictionary, unknown, unknown, ParsedQs, typeof emptyLocals> = asyncHandler(async (request, response): Promise<void> => {
  const { id } = idParamsSchema.parse(request.params);
  const data = await markMessageRead(id);
  const body: ApiResponse<typeof data> = { data, error: null };
  response.json(body);
});

export const messageDeleteController: RequestHandler<ParamsDictionary, unknown, unknown, ParsedQs, typeof emptyLocals> = asyncHandler(async (request, response): Promise<void> => {
  const { id } = idParamsSchema.parse(request.params);
  await deleteAdminMessage(id);
  const body: ApiResponse<{ deleted: true }> = { data: { deleted: true }, error: null };
  response.json(body);
});

export const profileUpdateController: RequestHandler<ParamsDictionary, unknown, unknown, ParsedQs, typeof emptyLocals> = asyncHandler(async (request, response): Promise<void> => {
  const input = updateProfileSchema.parse(request.body);
  const data = await updateAdminProfile(input);
  const body: ApiResponse<typeof data> = { data, error: null };
  response.json(body);
});

type ReorderRequest = z.infer<typeof reorderBodySchema>;
type ReorderResourceValue = z.infer<typeof reorderResourceSchema>;
export const reorderController: RequestHandler<ParamsDictionary, unknown, unknown, ParsedQs, ValidatedLocals<ReorderRequest>> = asyncHandler<ParamsDictionary, unknown, unknown, ParsedQs, ValidatedLocals<ReorderRequest>>(async (request, response): Promise<void> => {
  const resource = reorderResourceSchema.parse(request.params.resource) as ReorderResourceValue;
  const { items } = response.locals.validatedData;
  const data = await reorderItems(resource, items);
  await revalidatePublicContent();
  const body: ApiResponse<typeof data> = { data, error: null };
  response.json(body);
});

export const statsController: RequestHandler<ParamsDictionary, unknown, unknown, ParsedQs, typeof emptyLocals> = asyncHandler(async (_request, response): Promise<void> => {
  const data = await getAdminStats();
  const body: ApiResponse<typeof data> = { data, error: null };
  response.json(body);
});



