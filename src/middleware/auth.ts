import { AppError } from '../errors.js';
import { createUserClient, supabaseAdmin } from '../config/supabase.js';
import type { RequestHandler } from 'express';

export const authenticate: RequestHandler = async (request, response, next): Promise<void> => {
  const authorization = request.get('authorization');
  const match = authorization?.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    response.status(401).json({ data: null, error: { message: 'Authentication required', code: 'UNAUTHENTICATED' } });
    return;
  }
  try {
    const { data, error } = await createUserClient(match[1]).auth.getUser(match[1]);
    if (error || !data.user) {
      response.status(401).json({ data: null, error: { message: 'Invalid or expired access token', code: 'INVALID_TOKEN' } });
      return;
    }
    request.user = data.user;
    next();
  } catch (error: unknown) {
    next(error);
  }
};

export const requireAdmin: RequestHandler = async (request, response, next): Promise<void> => {
  if (!request.user) {
    response.status(401).json({ data: null, error: { message: 'Authentication required', code: 'UNAUTHENTICATED' } });
    return;
  }
  try {
    const { data, error } = await supabaseAdmin.from('admins').select('user_id').eq('user_id', request.user.id).maybeSingle();
    if (error) throw new AppError('Unable to verify administrator access', 500, error.code);
    if (!data) {
      response.status(403).json({ data: null, error: { message: 'Administrator access required', code: 'FORBIDDEN' } });
      return;
    }
    request.isAdmin = true;
    next();
  } catch (error: unknown) {
    next(error);
  }
};
