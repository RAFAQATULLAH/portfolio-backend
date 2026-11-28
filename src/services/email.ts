import type { CreateMessage } from '@portfolio/shared';

export interface EmailService {
  sendContactNotification(message: CreateMessage): Promise<void>;
}
