# Deploying whisper

Two services from one repo: `backend` and `frontend`. Each is deployed with its own **Root Directory** setting — do not deploy the repo root, it holds no application code.

Deploy the backend first; the frontend needs its URL.

## 1. Backend

Create a service from the repo with **Root Directory** = `backend`.

### Attach a volume first

The database and uploaded media are files on disk, and a container's filesystem is wiped on every redeploy. Without a volume, **every account, message and upload is destroyed each time you deploy.**

Add a volume with mount path `/data` before the first deploy.

### Variables

```
PORT=3000
NODE_ENV=production
JWT_SECRET=<see below>
DB_PATH=/data/database.sqlite
UPLOAD_DIR=/data/uploads
FRONTEND_URL=<set in step 3>
```

Generate the secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Both storage paths are created on boot if missing, so an empty volume is fine.

Note the backend's URL once it deploys.

## 2. Frontend

Create a second service from the same repo with **Root Directory** = `frontend`.

```
VITE_API_URL=<backend URL>/api
VITE_SOCKET_URL=<backend URL>
```

These are read at **build** time, not runtime — changing them later requires a rebuild, not just a restart.

The service builds with `npm run build` and serves `dist/` through `server.js`, a small Express static server that also handles client-side routing.

## 3. Point the backend back at the frontend

Return to the backend and set `FRONTEND_URL` to the frontend's URL.

This is not optional. It is the allowed origin for both CORS and Socket.IO, and until it matches, the browser rejects every API call and the socket never connects — the app loads but nothing works.

## Verifying

- `GET <backend URL>/health` returns 200
- Register an account, then reload — if it persists, the volume is working
- Send a message from two browsers to confirm the socket is connected
- Upload an image, then **redeploy the backend** and check the image still loads. This is the real test of the volume; the failure it catches is silent until users lose data.

## Other platforms

`backend/render.yaml` describes the backend for Render. It does not declare a disk — add one and set `DB_PATH` and `UPLOAD_DIR` to it, or you have the same data-loss problem.

Any static host can serve the frontend, as long as it builds from `frontend/` and rewrites unknown routes to `index.html`.
