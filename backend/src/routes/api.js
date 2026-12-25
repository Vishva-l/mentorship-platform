const express = require('express');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

router.use(requireAuth);

router.get('/me', async (req, res) => {
  const { data, error } = await req.db.from('profiles').select('*').eq('id', req.user.id).single();
  if (error) return res.status(400).json({ error: error.message });
  res.json({ profile: data });
});

router.get('/sessions', async (req, res) => {
  const { data, error } = await req.db.from('sessions').select('*, mentor:profiles!sessions_mentor_id_fkey(full_name,email), student:profiles!sessions_student_id_fkey(full_name,email)').order('created_at', { ascending: false });
  if (error) return res.status(400).json({ error: error.message });
  res.json({ sessions: data });
});

router.get('/sessions/:id', async (req, res) => {
  const { data, error } = await req.db.from('sessions').select('*').eq('id', req.params.id).single();
  if (error || !data) return res.status(404).json({ error: 'Session not found or you are not a participant.' });
  res.json({ session: data });
});

router.post('/sessions', async (req, res) => {
  const title = String(req.body.title || '').trim();
  if (!title || title.length > 120) return res.status(400).json({ error: 'Enter a session title (maximum 120 characters).' });
  const { data: profile, error: profileError } = await req.db.from('profiles').select('role').eq('id', req.user.id).single();
  if (profileError || profile?.role !== 'mentor') return res.status(403).json({ error: 'Only mentors can create sessions.' });
  const { data, error } = await req.db.from('sessions').insert({ mentor_id: req.user.id, title }).select('*').single();
  if (error) return res.status(400).json({ error: error.message });
  res.status(201).json({ session: data });
});

router.post('/sessions/:id/join', async (req, res) => {
  const { data, error } = await req.db.rpc('join_session', { p_session_id: req.params.id });
  if (error) return res.status(400).json({ error: error.message });
  res.json({ session: data });
});

router.post('/sessions/:id/start', async (req, res) => {
  const { data, error } = await req.db.from('sessions').update({ status: 'active', started_at: new Date().toISOString() }).eq('id', req.params.id).eq('mentor_id', req.user.id).select('*').single();
  if (error) return res.status(400).json({ error: error.message });
  res.json({ session: data });
});

router.post('/sessions/:id/end', async (req, res) => {
  const { data, error } = await req.db.from('sessions').update({ status: 'completed', ended_at: new Date().toISOString() }).eq('id', req.params.id).or(`mentor_id.eq.${req.user.id},student_id.eq.${req.user.id}`).select('*').single();
  if (error) return res.status(400).json({ error: error.message });
  res.json({ session: data });
});

router.delete('/sessions/:id', async (req, res) => {
  const { data, error } = await req.db.from('sessions').delete().eq('id', req.params.id).eq('mentor_id', req.user.id).neq('status', 'active').select('id');
  if (error) return res.status(400).json({ error: error.message });
  if (!data.length) return res.status(403).json({ error: 'Only the mentor can delete a session that is not live.' });
  res.json({ deleted: true });
});

router.get('/sessions/:id/messages', async (req, res) => {
  const { data, error } = await req.db.from('messages').select('*, sender:profiles!messages_sender_id_fkey(full_name)').eq('session_id', req.params.id).order('created_at', { ascending: true }).limit(200);
  if (error) return res.status(400).json({ error: error.message });
  res.json({ messages: data });
});

router.post('/sessions/:id/snapshot', async (req, res) => {
  const code = String(req.body.code ?? '');
  const language = String(req.body.language || 'javascript');
  const { data, error } = await req.db.from('code_snapshots').insert({ session_id: req.params.id, user_id: req.user.id, code, language }).select('*').single();
  if (error) return res.status(400).json({ error: error.message });
  res.json({ snapshot: data });
});

module.exports = router;
