const { Server } = require('socket.io');
const { authClient, userClient } = require('../config/supabase');

function attachSocket(server) {
  const io = new Server(server, { cors: { origin: process.env.CLIENT_URL, methods: ['GET', 'POST'] } });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Unauthorized'));
      const { data, error } = await authClient.auth.getUser(token);
      if (error || !data.user) return next(new Error('Unauthorized'));
      socket.user = data.user;
      socket.token = token;
      next();
    } catch { next(new Error('Unauthorized')); }
  });

  async function sendPresence(room, leavingId) {
    const sockets = await io.in(room).fetchSockets();
    const users = [...new Set(sockets.filter((s) => s.id !== leavingId).map((s) => s.data.userId))];
    io.to(room).emit('presence:list', { users });
  }

  io.on('connection', (socket) => {
    const db = userClient(socket.token);
    socket.data.userId = socket.user.id;
    let attendance;

    socket.on('session:join', async ({ sessionId }, ack = () => {}) => {
      if (!sessionId) return ack({ error: 'Missing session ID' });
      const { data, error } = await db.from('sessions').select('id,mentor_id,student_id,status,code,language').eq('id', sessionId).single();
      if (error || !data || ![data.mentor_id, data.student_id].includes(socket.user.id)) return ack({ error: 'You are not a participant in this session.' });
      socket.join(`session:${sessionId}`);
      ack({ session: data });
      await sendPresence(`session:${sessionId}`);
      if (!attendance) {
        const row = await db.from('session_attendance').insert({ session_id: sessionId, user_id: socket.user.id }).select('id').single();
        attendance = row.data?.id;
      }
      socket.to(`session:${sessionId}`).emit('presence:joined', { userId: socket.user.id });
    });

    socket.on('code:change', async ({ sessionId, code, language }) => {
      if (typeof code !== 'string' || code.length > 100000) return;
      const { data } = await db.from('sessions').select('id').eq('id', sessionId).or(`mentor_id.eq.${socket.user.id},student_id.eq.${socket.user.id}`).neq('status', 'completed').maybeSingle();
      if (!data || !socket.rooms.has(`session:${sessionId}`)) return;
      socket.to(`session:${sessionId}`).emit('code:change', { code, language, userId: socket.user.id });
    });

    socket.on('chat:send', async ({ sessionId, message, replyTo }, ack = () => {}) => {
      const clean = String(message || '').trim();
      if (!clean || clean.length > 4000 || !socket.rooms.has(`session:${sessionId}`)) return ack({ error: 'Invalid message or session.' });
      const { data, error } = await db.from('messages').insert({ session_id: sessionId, sender_id: socket.user.id, message: clean, reply_to: replyTo || null }).select('*, sender:profiles!messages_sender_id_fkey(full_name)').single();
      if (error) return ack({ error: error.message });
      io.to(`session:${sessionId}`).emit('chat:new', data);
      ack({ message: data });
    });

    socket.on('code:save', async ({ sessionId, code, language }) => {
      if (!socket.rooms.has(`session:${sessionId}`) || typeof code !== 'string' || code.length > 100000) return;
      const { error } = await db.rpc('save_session_code', { p_session_id: sessionId, p_code: code, p_language: language });
      if (error) console.error(error.message);
    });
    socket.on('session:status', async ({ sessionId }) => {
      if (!socket.rooms.has(`session:${sessionId}`)) return;
      const { data } = await db.from('sessions').select('status').eq('id', sessionId).single();
      if (data) io.to(`session:${sessionId}`).emit('session:status', data);
    });
    // WebRTC signaling is relayed only inside a room the authenticated participant joined.
    socket.on('call:ready', ({ sessionId }) => {
      if (socket.rooms.has(`session:${sessionId}`)) socket.to(`session:${sessionId}`).emit('call:ready', { userId: socket.user.id });
    });
    for (const event of ['webrtc:offer', 'webrtc:answer', 'webrtc:ice', 'call:end']) {
      socket.on(event, ({ sessionId, payload }) => {
        if (socket.rooms.has(`session:${sessionId}`)) socket.to(`session:${sessionId}`).emit(event, { payload, from: socket.user.id });
      });
    }

    socket.on('disconnecting', async () => {
      for (const room of socket.rooms) if (room.startsWith('session:')) sendPresence(room, socket.id);
      if (attendance) db.from('session_attendance').update({ left_at: new Date().toISOString() }).eq('id', attendance).then(() => {});
      for (const room of socket.rooms) if (room.startsWith('session:')) socket.to(room).emit('presence:left', { userId: socket.user.id });
    });
  });
  return io;
}
module.exports = { attachSocket };
