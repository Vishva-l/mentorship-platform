# Beginner's step-by-step run guide

## A. Before you start
Install Node.js LTS and VS Code. After installation, open Command Prompt and run `node -v` and `npm -v`. Both must print versions.

## B. Create Supabase account and database
1. Go to https://supabase.com.
2. Click Start your project / Sign up. Create your account with email or a supported sign-in option. Verify email if prompted.
3. Create an organization if Supabase asks.
4. Click New project. Name it `mentorship-platform`; choose a strong database password and a nearby region such as Mumbai if available. Save the database password privately.
5. Wait until the project status is ready.
6. Open Project Settings → API. Copy the Project URL and the publishable key (or legacy anon public key). Never use the `service_role` / secret key in this project.
7. Open SQL Editor → New query. Open `database/schema.sql` in VS Code, copy all its content, paste into SQL Editor and click Run. You should see successful execution.
8. Open Authentication → URL Configuration. Set Site URL to `http://localhost:3000`. Add `http://localhost:3000/**` as a redirect URL if required.
9. Open Authentication → Providers → Email. For quick local testing, disable email confirmation. When deploying publicly, re-enable confirmation and configure email delivery.

## C. Configure the project
1. Extract the ZIP.
2. Open the extracted `mentorship-platform-ready` folder in VS Code.
3. In `frontend`, duplicate `.env.local.example` and rename the copy `.env.local`.
4. Paste your Supabase Project URL into `NEXT_PUBLIC_SUPABASE_URL` and your publishable/anon key into `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
5. In `backend`, duplicate `.env.example` and rename the copy `.env`.
6. Paste the same Supabase URL and publishable/anon key into `SUPABASE_URL` and `SUPABASE_ANON_KEY`. Keep `PORT=5000` and `CLIENT_URL=http://localhost:3000`.
7. Do not upload `.env` or `.env.local` to GitHub.

## D. Install packages and start backend
1. Open VS Code terminal (Terminal → New Terminal).
2. Run:
   `cd backend`
   `npm install`
   `npm run dev`
3. Keep this terminal running.
4. Open `http://localhost:5000/health`. Expected JSON: `{"status":"ok","service":"mentorship-platform-api"}`.

## E. Start frontend
1. Open a second VS Code terminal (click the plus icon in terminal panel).
2. Run:
   `cd frontend`
   `npm install`
   `npm run dev`
3. Open `http://localhost:3000`.

## F. Test all main requirements
1. Create the mentor account using Register → Mentor. Use a real email and a password of at least 8 characters.
2. Sign out.
3. Open an Incognito/Private browser window and register a second account as Student.
4. Sign in as Mentor in the first window and create a session. Copy the session ID displayed on the room page.
5. Sign in as Student in the private window, paste the session ID in Join a session, and join.
6. Both users should open the same session room. Type in the Monaco editor in one browser; the other should receive changes live.
7. Send a chat message; it should appear in both browsers and remain after reloading.
8. Both users should click Start call and allow camera/microphone access. The participant with the lexicographically smaller user ID initiates the WebRTC offer automatically.
9. Test mute/unmute and camera on/off.
10. Use Save snapshot to save the current code and language in PostgreSQL.

## G. How the application works
- Supabase Auth registers users and issues access tokens.
- A PostgreSQL trigger creates a matching `profiles` row and records the chosen role.
- The browser sends the access token to Express for protected APIs. Express verifies it with Supabase Auth.
- Socket.IO also verifies the access token before accepting a connection. The user must be a session participant before joining its room.
- Monaco is the coding editor. Socket.IO broadcasts edits to the other participant.
- Chat messages are inserted into PostgreSQL and broadcast to the room.
- WebRTC sends audio/video directly between the two browsers; Socket.IO only relays offer, answer and ICE signaling messages.

## H. Common errors
- Missing Supabase URL/key: confirm both env files exist and values have no quotes or extra spaces; restart both dev servers after editing env files.
- Email not confirmed: confirm email or disable email confirmation for local development in Supabase Auth settings.
- `relation does not exist`: run the full `database/schema.sql` in the correct Supabase project's SQL Editor.
- `new row violates row-level security`: confirm the user is logged in and role is correct; use two separate accounts and do not try to join as a mentor.
- Student cannot join: ensure mentor created a pending session and no other student has joined it.
- Video not connecting: ensure both participants click Start call, allow browser permissions, and use localhost/HTTPS. STUN does not work on every network; configure TURN for robust deployment.
- Frontend build errors: use Node.js LTS 20.9 or later and reinstall dependencies with `npm install`.

## I. Before public deployment
This starter is for a supervised academic MVP. Add a TURN relay for dependable calls, request throttling, stronger lifecycle validation, email confirmation, logging/monitoring, and a production security review. Deploy backend to Render and frontend to Vercel; configure environment variables and Supabase redirect URLs with the real deployed domains.
