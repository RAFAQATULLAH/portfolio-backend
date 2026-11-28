import type { Database, Message } from '@portfolio/shared';
import { supabaseAdmin } from '../config/supabase.js';
import { AppError } from '../errors.js';
import { throwDatabaseError } from './database.js';
export type AdminMessageRow = Database['public']['Tables']['messages']['Row'];
export async function listAdminMessages(): Promise<Message[]> {
  const { data, error } = await supabaseAdmin.from('messages').select('*').order('created_at', { ascending: false });
  if (error) throwDatabaseError('Unable to load messages', error);
  const rows: AdminMessageRow[] = data ?? [];
  return rows;
}
export async function markMessageRead(id: string): Promise<Message> {
  const { data, error } = await supabaseAdmin.from('messages').update({ is_read: true }).eq('id', id).select('*').maybeSingle();
  if (error) throwDatabaseError('Unable to update message', error);
  if (!data) throw new AppError('Message not found', 404, 'MESSAGE_NOT_FOUND');
  return data;
}
export async function deleteAdminMessage(id: string): Promise<void> {
  const { data, error } = await supabaseAdmin.from('messages').delete().eq('id', id).select('id').maybeSingle();
  if (error) throwDatabaseError('Unable to delete message', error);
  if (!data) throw new AppError('Message not found', 404, 'MESSAGE_NOT_FOUND');
}

