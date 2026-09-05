# whisper

Real-time chat: 1:1 and group messaging, image/video/voice-note sharing, presence and typing indicators.

## Layout

Two independently deployed services:

```
backend/    Express 5 + Socket.IO + Postgres, JWT auth
frontend/   React 19 + Vite, Tailwind, socket.io-client
```

There is no npm project at the repo root — install and run inside each directory.

Nothing is stored on the server's own disk. The database is hosted Postgres and uploaded media goes to object storage, so the backend runs anywhere, including free tiers that give you no persistent volume.

## Running locally

You need a Postgres database and a Supabase project for media. The free tier of [Supabase](https://supabase.com) provides both in one project.

Backend, on port 3000:

```bash
cd backend
cp .env.example .env    # then fill in the values below
npm install
npm start
```

`.env` needs:

| Variable | Where it comes from |
|---|---|
| `JWT_SECRET` | generate it, see below |
| `DATABASE_URL` | Supabase → **Connect** → **Session pooler** (not Direct connection) |
| `SUPABASE_URL` | Supabase → Project Settings → API |
| `SUPABASE_SERVICE_KEY` | same page — the **service_role** key, not `anon` |

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Two things that will waste your afternoon otherwise:

- **Do not use the direct connection string.** Its host is IPv6-only on newer Supabase projects, so it fails to resolve on most networks. Use a pooler.
- **Port 5432 is blocked on many ISPs.** If the server hangs then reports `ECONNRESET`, switch the port in `DATABASE_URL` to `6543` (transaction pooler).

Tables and the storage bucket are created automatically on first boot.

Frontend, on port 3001:

```bash
cd frontend
npm install
npm run dev
```

It defaults to `http://localhost:3000` for the API and socket, so no frontend `.env` is needed locally. The backend defaults its CORS origin to `http://localhost:3001` — if you run the frontend elsewhere, set `FRONTEND_URL` to match or the browser rejects every request.

## Tests

Both suites run against a live server (`npm start` in another terminal):

```bash
cd backend
npm run test:e2e       # 46 assertions: auth, chats, messaging, groups, counts
npm run test:uploads   # 24 assertions: image/video/audio upload and retrieval
```

They exist mainly to catch the failure modes the SQLite-to-Postgres port could introduce — a missing `await` serialising as `{}`, `COUNT()` arriving as a string, case-sensitivity changing under `LIKE`.

CI (`.github/workflows/ci.yml`) additionally builds both services and asserts the frontend's Tailwind CSS actually compiled.

## Deploying

See [QUICK_DEPLOY.md](QUICK_DEPLOY.md).
