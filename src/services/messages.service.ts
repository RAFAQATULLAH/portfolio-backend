import type { Database, CreateMessage, Message } from '@portfolio/shared';
import { supabaseAdmin } from '../config/supabase.js';
import { throwDatabaseError } from './database.js';
export type MessageRow = Database['public']['Tables']['messages']['Row'];
export async function saveMessage(message: CreateMessage): Promise<Message> {
  const { data, error } = await supabaseAdmin.from('messages').insert(message).select('*').single();
  if (error) throwDatabaseError('Unable to save contact message', error);
  return data satisfies MessageRow;
}
