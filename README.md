# 1-on-1 Mentorship Platform

A ready-to-configure MVP for private mentor/student sessions with authentication, session management, shared Monaco editor, persisted chat, and 1-to-1 WebRTC audio/video.

## Stack
- Frontend: Next.js App Router, React, TypeScript, Tailwind CSS, Monaco Editor
- Backend: Node.js, Express, Socket.IO
- Identity/database: Supabase Auth + PostgreSQL + Row Level Security
- Calling: WebRTC (STUN; production deployments should add a TURN service)

## Requirements
- Node.js 20.9+ (LTS recommended)
- npm
- Supabase account/project
- Two browser sessions (normal + incognito) for testing two users

## 1. Create Supabase project (no existing account needed)
1. Visit https://supabase.com and choose Start your project / Sign up.
2. Sign up using email or a supported OAuth provider and verify your email if asked.
3. Create an organization if prompted, then choose New project.
4. Name it `mentorship-platform`, choose a strong database password and a nearby region (Mumbai if available).
5. Wait for provisioning to finish.
6. In Project Settings → API, copy the Project URL and the publishable/anon key. Do not copy or expose the `service_role` / secret key.
7. Open SQL Editor → New query, paste all of `database/schema.sql`, and click Run.
8. In Authentication → URL Configuration, set Site URL to `http://localhost:3000` while developing. Add `http://localhost:3000/**` to Redirect URLs if the dashboard asks for it.
9. For easiest local testing, Authentication → Providers → Email: turn off email confirmation temporarily. For a real deployment, turn it back on and configure email delivery.

## 2. Configure environment files
Copy `frontend/.env.local.example` to `frontend/.env.local` and fill in the Supabase URL and publishable/anon key.
Copy `backend/.env.example` to `backend/.env` and fill in the same Supabase URL/key. Keep the backend-only `CLIENT_URL` and `PORT` values. Never commit either `.env` file.

## 3. Install and run
Open two terminals in the project root.

Terminal A:
```bash
cd backend
npm install
npm run dev
```
Backend health check: http://localhost:5000/health

Terminal B:
```bash
cd frontend
npm install
npm run dev
```
Frontend: http://localhost:3000

## 4. Use the application
1. Register one account as Mentor.
2. Open an incognito window and register another account as Student.
3. Sign in as Mentor, create a session and copy its session ID.
4. Sign in as Student and use Join Session with that ID.
5. Open the same session from both accounts. Code changes synchronize live; chat messages are saved in PostgreSQL.
6. Allow camera and microphone access in both browsers and click Start call. The peer-to-peer call uses a public STUN server for connectivity discovery.

## 5. Important implementation notes
- The SQL creates `profiles`, `sessions`, `messages`, and `code_snapshots`; Supabase manages `auth.users`.
- A database trigger creates a profile when a user registers. The role is read from signup metadata and constrained to `mentor` or `student`.
- The backend verifies Supabase access tokens with Supabase Auth. Socket.IO connections are authenticated too.
- The session room checks participation before joining. Chat is persisted; code synchronization is live and snapshots are saved on demand.
- WebRTC media is peer-to-peer. STUN alone cannot connect every network. For reliable real-world use, configure a TURN provider and add its credentials to the frontend environment. Do not deploy a public unauthenticated TURN relay.
- This is an educational MVP, not a production security audit. Before public use, add rate limiting, audit logging, TURN, stricter session lifecycle policies, abuse reporting, and production email configuration.
- Never put Supabase `service_role` / secret keys in frontend or commit secrets to GitHub.

## Troubleshooting
- `Invalid API key`: check that the Supabase URL and publishable/anon key belong to the same project.
- Signup succeeds but login fails: check Supabase email confirmation settings and verify the account email.
- Socket says unauthorized: sign out and sign in again to refresh the access token; ensure backend env values are correct.
- Camera unavailable: use localhost or HTTPS, allow browser permissions, close other apps using the camera.
- Video works on one network but not another: configure TURN; STUN-only WebRTC is not guaranteed across restrictive NAT/firewalls.
- Port in use: change backend `PORT` or stop the process already using it.

## Deployment outline
- Supabase: keep the same database; add your deployed frontend URL to Authentication Redirect URLs.
- Backend: deploy `backend` to Render; set `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `CLIENT_URL` (your Vercel URL), and `PORT` as appropriate.
- Frontend: deploy `frontend` to Vercel; set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `NEXT_PUBLIC_API_URL` (Render backend URL without trailing slash).
- For WebRTC production, configure TURN credentials and HTTPS. Vercel provides HTTPS; Render provides HTTPS for web services.
