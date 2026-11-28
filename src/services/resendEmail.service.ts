import type { CreateMessage } from '@portfolio/shared';
import { env } from '../config/env.js';
import type { EmailService } from './email.js';

interface ResendErrorPayload { message?: string; name?: string }

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return entities[character] ?? character;
  });
}

export class ResendEmailService implements EmailService {
  async sendContactNotification(message: CreateMessage): Promise<void> {
    const body = {
      from: env.EMAIL_FROM,
      to: [env.CONTACT_EMAIL],
      reply_to: message.email,
      subject: `Portfolio contact: ${message.subject}`,
      html: `<h2>New portfolio message</h2><p><b>From:</b> ${escapeHtml(message.name)} (${escapeHtml(message.email)})</p><p><b>Subject:</b> ${escapeHtml(message.subject)}</p><p>${escapeHtml(message.message).replace(/\r?\n/g, '<br>')}</p>`
    };
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    if (!response.ok) {
      let detail = `Resend request failed (${response.status})`;
      try {
        const payload: unknown = await response.json();
        if (typeof payload === 'object' && payload !== null && 'message' in payload) {
          const errorPayload = payload as ResendErrorPayload;
          if (errorPayload.message) detail = errorPayload.message;
        }
      } catch {
        // Retain the status based message when Resend returns a non-JSON response.
      }
      throw new Error(detail);
    }
  }
}
