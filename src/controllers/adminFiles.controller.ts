import multer from 'multer';
import type { ErrorRequestHandler, RequestHandler } from 'express';
import type { ParamsDictionary } from 'express-serve-static-core';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { AppError } from '../errors.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { uploadBucketSchema } from '../schemas/admin.js';
import { supabaseAdmin } from '../config/supabase.js';
import { throwDatabaseError } from '../services/database.js';
import { revalidatePublicContent } from '../services/revalidate.js';
import { profileSchema } from '@portfolio/shared';
import { clearProfileCache } from '../services/profile.service.js';

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1 } });
export const assetUpload = upload.single('file');
export const resumeUpload = upload.single('file');

export const uploadErrorHandler: ErrorRequestHandler = (error: unknown, _request, response, next): void => {
  if (error instanceof multer.MulterError) {
    const status = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    response.status(status).json({ data: null, error: { message: error.message, code: error.code } });
    return;
  }
  next(error);
};

function hasValidImageSignature(buffer: Buffer, mimeType: string): boolean {
  if (mimeType === 'image/jpeg') return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  if (mimeType === 'image/png') return buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  if (mimeType === 'image/webp') return buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP';
  return false;
}

function requireFile(request: Parameters<RequestHandler>[0]): Express.Multer.File {
  if (!request.file) throw new AppError('A file is required', 400, 'FILE_REQUIRED');
  return request.file;
}

function multipartBucket(request: Parameters<RequestHandler>[0]): z.infer<typeof uploadBucketSchema> {
  const body: unknown = request.body;
  if (typeof body !== 'object' || body === null || !('bucket' in body)) {
    throw new AppError('Specify bucket as project-images or avatars', 400, 'INVALID_BUCKET');
  }
  return uploadBucketSchema.parse(body.bucket);
}

export const uploadController: RequestHandler<ParamsDictionary, unknown, unknown> = asyncHandler(async (request, response): Promise<void> => {
  const file = requireFile(request);
  if (!hasValidImageSignature(file.buffer, file.mimetype)) throw new AppError('Only valid JPG, PNG, or WebP images are accepted', 400, 'INVALID_IMAGE');
  const bucket = multipartBucket(request);
  const extension = file.mimetype === 'image/jpeg' ? 'jpg' : file.mimetype === 'image/png' ? 'png' : 'webp';
  const path = `${randomUUID()}.${extension}`;
  const { error } = await supabaseAdmin.storage.from(bucket).upload(path, file.buffer, { contentType: file.mimetype, upsert: false });
  if (error) throwDatabaseError('Unable to upload image', error);
  const { data } = supabaseAdmin.storage.from(bucket).getPublicUrl(path);
  response.status(201).json({ data: { bucket, path, publicUrl: data.publicUrl }, error: null });
});

function isPdf(buffer: Buffer): boolean {
  return buffer.length >= 5 && buffer.toString('ascii', 0, 5) === '%PDF-';
}

export const resumeController: RequestHandler<ParamsDictionary, unknown, unknown> = asyncHandler(async (request, response): Promise<void> => {
  const file = requireFile(request);
  if (file.mimetype !== 'application/pdf' || !isPdf(file.buffer)) throw new AppError('Only valid PDF files are accepted', 400, 'INVALID_PDF');
  const path = 'current/resume.pdf';
  const { error: uploadError } = await supabaseAdmin.storage.from('resume').upload(path, file.buffer, { contentType: 'application/pdf', upsert: true });
  if (uploadError) throwDatabaseError('Unable to upload resume', uploadError);
  const { data: urlData } = supabaseAdmin.storage.from('resume').getPublicUrl(path);
  const { data, error } = await supabaseAdmin.from('profile').update({ resume_url: urlData.publicUrl }).eq('id', 1).select('*').maybeSingle();
  if (error) throwDatabaseError('Resume was uploaded but the profile could not be updated', error);
  if (!data) throw new AppError('Profile row not found. Seed the profile table before uploading a resume.', 404, 'PROFILE_NOT_FOUND');
  const profile = profileSchema.parse(data);
  clearProfileCache();
  await revalidatePublicContent();
  response.status(200).json({ data: { publicUrl: urlData.publicUrl, profile }, error: null });
});

