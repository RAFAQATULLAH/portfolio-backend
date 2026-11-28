import type { NextFunction, Request, RequestHandler, Response } from 'express';
import type { ParamsDictionary } from 'express-serve-static-core';
import type { ParsedQs } from 'qs';

export function asyncHandler<
  Params = ParamsDictionary,
  ResponseBody = unknown,
  RequestBody = unknown,
  Query extends ParsedQs = ParsedQs,
  Locals extends Record<string, unknown> = Record<string, unknown>
>(
  handler: (request: Request<Params, ResponseBody, RequestBody, Query, Locals>, response: Response<ResponseBody, Locals>, next: NextFunction) => Promise<unknown>
): RequestHandler<Params, ResponseBody, RequestBody, Query, Locals> {
  return (request, response, next) => {
    void Promise.resolve(handler(request, response, next)).catch(next);
  };
}
