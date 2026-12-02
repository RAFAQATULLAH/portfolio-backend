import type { ApiResponse, CreateMessage } from '@portfolio/shared';
import type { ParamsDictionary } from 'express-serve-static-core';
import type { ParsedQs } from 'qs';
import { asyncHandler } from '../middleware/asyncHandler.js';
import type { ValidatedHandler, ValidatedLocals } from '../middleware/validate.js';
import type { ContactRequest } from '../schemas/contact.js';
import { saveMessage } from '../services/messages.service.js';
import { emailService } from '../services/emailProvider.js';
import pino from 'pino';

const logger = pino();

export const contactController: ValidatedHandler<ContactRequest> = asyncHandler<ParamsDictionary, unknown, unknown, ParsedQs, ValidatedLocals<ContactRequest>>(async (_request, response) => {
  const { website, ...message } = response.locals.validatedData;
  if (website && website.length > 0) {
    const body: ApiResponse<{ received: true }> = { data: { received: true }, error: null };
    response.status(202).json(body);
    return;
  }
  const contactMessage: CreateMessage = message;
  await saveMessage(contactMessage);
  try {
    await emailService.sendContactNotification(contactMessage);
  } catch (error) {
    // The database is the source of truth; a mail provider outage must not
    // report a saved contact submission as failed to the visitor.
    logger.error({ err: error }, 'Contact notification email could not be sent');
  }
  const body: ApiResponse<{ received: true }> = { data: { received: true }, error: null };
  response.status(202).json(body);
});

