import type { ApiResponse } from '@portfolio/shared';
import type { ParamsDictionary } from 'express-serve-static-core';
import type { ParsedQs } from 'qs';
import { asyncHandler } from '../middleware/asyncHandler.js';
import type { ValidatedHandler, ValidatedLocals } from '../middleware/validate.js';
import type { z } from 'zod';
import { pageViewSchema } from '../schemas/publicApi.js';
import { recordPageView } from '../services/analytics.service.js';

type PageViewInput = z.infer<typeof pageViewSchema>;
export const pageViewController: ValidatedHandler<PageViewInput> = asyncHandler<ParamsDictionary, unknown, unknown, ParsedQs, ValidatedLocals<PageViewInput>>(async (_request, response) => {
  const input = response.locals.validatedData;
  await recordPageView({ path: input.path, referrer: input.referrer ?? null });
  const body: ApiResponse<{ accepted: true }> = { data: { accepted: true }, error: null };
  response.status(202).json(body);
});

