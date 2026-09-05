# Deploying whisper

Three free accounts, no card required: **Supabase** (database + media), **Render** (backend), **Vercel** (frontend).

Nothing is written to the server's disk, so the backend needs no persistent volume — that is what makes a free instance viable.

Do these in order; each step needs a URL from the one before.

## 1. Supabase — database and media

Create a project at [supabase.com](https://supabase.com). Set a database password and keep it.

Collect three values:

- **Connect** (top of the project) → **Session pooler** → the connection string. Replace `[YOUR-PASSWORD]` with your database password.
- **Project Settings → API** → the project URL.
- Same page → the **`service_role`** key. Not the `anon` key — uploads are server-side. Treat it like a password.

> **Use a pooler string, not "Direct connection".** The direct host is IPv6-only on newer projects and simply will not resolve from most networks.
>
> **If it fails with `ECONNRESET`, change the port to `6543`.** Many ISPs block 5432 outbound.

You do not need to create any tables or storage buckets. The server does that on first boot.

## 2. Render — backend

New **Web Service** from your GitHub repo, with **Root Directory** set to `backend`.

Environment variables:

```
NODE_ENV=production
PORT=3000
JWT_SECRET=<generate, see below>
DATABASE_URL=<from step 1>
SUPABASE_URL=<from step 1>
SUPABASE_SERVICE_KEY=<from step 1>
SUPABASE_BUCKET=media
```

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Leave `FRONTEND_URL` for step 4. Deploy, then check the logs — a healthy start prints:

```
Database connected successfully
Database tables initialized successfully
Storage bucket "media" ready
Server is running on port 3000
```

If the database or bucket is misconfigured the process exits instead of starting. That is deliberate: a server that boots and fails every request is harder to diagnose than one that refuses to boot.

Copy the service URL.

## 3. Vercel — frontend

New project from the same repo, **Root Directory** `frontend`. It detects Vite automatically.

```
VITE_API_URL=<render url>/api
VITE_SOCKET_URL=<render url>
```

Note `/api` on the first and not the second. These are read at **build** time, so changing them later needs a redeploy, not a restart.

Copy the resulting URL.

## 4. Connect them

Back on Render, add:

```
FRONTEND_URL=<vercel url>
```

Not optional. It is the allowed origin for both CORS and Socket.IO — until it matches, the site loads but every login and message fails.

## 5. Check it

- Register an account, send a message
- Open a second browser, confirm messages arrive live
- Upload an image, then **redeploy the backend** and reload. The image must survive. This is the test that catches storage being misconfigured, and its failure mode is silent until users lose data.

## The one real catch

**A free Render instance sleeps after ~15 minutes of inactivity.** The first request afterwards takes roughly a minute while it wakes, and until then the site looks broken to a visitor. Sockets drop when it sleeps, too.

That is the honest cost of free hosting for an always-on chat app. Options, in increasing order of effort: accept it; pay Render's ~$7/month for an always-on instance; or move the backend to a provider with a more generous idle policy. Nothing in the code needs to change either way.

## Alternatives

`backend/render.yaml` is a Render blueprint if you would rather deploy from that. Any static host works for the frontend as long as it builds from `frontend/` and rewrites unknown routes to `index.html` — `frontend/netlify.toml` and `frontend/vercel.json` already do.
