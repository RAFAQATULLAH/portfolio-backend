import { env } from '../config/env.js';
import { ResendEmailService } from './resendEmail.service.js';
import type { EmailService } from './email.js';

export const emailService: EmailService = new ResendEmailService();

