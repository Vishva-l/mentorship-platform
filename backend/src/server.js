require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const helmet = require('helmet');
const apiRoutes = require('./routes/api');
const { attachSocket } = require('./socket');

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
  console.error('Missing SUPABASE_URL or SUPABASE_ANON_KEY in backend/.env');
  process.exit(1);
}
const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000' }));
app.use(express.json({ limit: '1mb' }));
app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'mentorship-platform-api' }));
app.use('/api', apiRoutes);
app.use((err, _req, res, _next) => { console.error(err); res.status(500).json({ error: 'Internal server error' }); });
const server = http.createServer(app);
attachSocket(server);
const port = process.env.PORT || 5000;
server.listen(port, () => console.log(`Mentorship API listening on http://localhost:${port}`));
