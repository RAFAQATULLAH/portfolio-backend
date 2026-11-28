import type { RequestHandler } from 'express';
import type { ParamsDictionary } from 'express-serve-static-core';
import type { ParsedQs } from 'qs';
import type { ZodType, ZodTypeDef } from 'zod';

export type ValidationTarget = 'body' | 'params' | 'query';
export type ValidatedLocals<T> = Record<string, unknown> & { validatedData: T };
export type ValidatedHandler<T> = RequestHandler<ParamsDictionary, unknown, unknown, ParsedQs, ValidatedLocals<T>>;

export function validate<Output, Input>(schema: ZodType<Output, ZodTypeDef, Input>, target: ValidationTarget = 'body'): RequestHandler<ParamsDictionary, unknown, unknown, ParsedQs, ValidatedLocals<Output>> {
  return async (request, response, next) => {
    try {
      const input: unknown = request[target];
      response.locals.validatedData = await schema.parseAsync(input);
      next();
    } catch (error: unknown) {
      next(error);
    }
  };
}
