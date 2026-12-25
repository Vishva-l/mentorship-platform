import { io, Socket } from 'socket.io-client';
import { API } from './api';
import { supabase } from './supabase';

export async function createSocket(): Promise<Socket> {
  const { data } = await supabase.auth.getSession();
  if (!data.session?.access_token) throw new Error('Please sign in again.');
  return io(API, { transports: ['websocket'], auth: { token: data.session.access_token } });
}
