# whisper

Real-time chat: 1:1 and group messaging, image/video/voice-note sharing, presence and typing indicators.

## Layout

Two independently deployed services:

```
backend/    Express 5 + Socket.IO + SQLite (better-sqlite3), JWT auth
frontend/   React 19 + Vite, Tailwind, socket.io-client
```

There is no npm project at the repo root — install and run inside each directory.

## Running locally

Backend, on port 3000:

```bash
cd backend
cp .env.example .env   # then set JWT_SECRET
npm install
npm start
```

Frontend, on port 3001:

```bash
cd frontend
npm install
npm run dev
```

The frontend defaults to `http://localhost:3000` for both the API and the socket, so no frontend `.env` is needed for local work. The backend defaults its CORS origin to `http://localhost:3001` — if you run the frontend on another port, set `FRONTEND_URL` to match, or the browser will reject every request.

Generate a `JWT_SECRET` with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Deploying

See [QUICK_DEPLOY.md](QUICK_DEPLOY.md).

The one thing not to skip: **the backend needs a mounted volume.** Its SQLite database and uploaded media are files on disk, and on a container platform the app directory is wiped on every redeploy. Without a volume, every account, message and upload is destroyed each time you deploy. Point `DB_PATH` and `UPLOAD_DIR` at the mount.

## Tests

There is no test suite. CI (`.github/workflows/ci.yml`) builds both services, asserts the frontend actually compiled its Tailwind CSS rather than shipping raw directives, and checks that stored timestamps serialise as ISO-8601 UTC.
