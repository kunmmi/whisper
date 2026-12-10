# Railway Quick Fix Guide

## The Problem
Railway is trying to build from the root directory, but your app has both `backend/` and `frontend/` folders. Railway doesn't know which one to build.

## The Solution
Deploy **backend** and **frontend** as **separate services** in Railway.

---

## Quick Steps

### 1. Deploy Backend Service

1. In Railway, click **"New"** → **"GitHub Repo"**
2. Select your `whisper` repository
3. **IMPORTANT**: In the service settings, set:
   - **Root Directory**: `backend`
   - **Build Command**: (leave empty or `npm install`)
   - **Start Command**: (leave empty or `npm start`)

4. Add Environment Variables:
   ```
   JWT_SECRET=<generate-a-random-string>
   NODE_ENV=production
   FRONTEND_URL=<you'll-update-this-later>
   ```

5. Deploy and note the backend URL (e.g., `https://whisper-backend.up.railway.app`)

### 2. Deploy Frontend Service

1. In the **same Railway project**, click **"New"** → **"GitHub Repo"** again
2. Select the **same repository** (`whisper`)
3. **IMPORTANT**: In the service settings, set:
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Start Command**: `npm run serve` (or `npx serve dist -s -l $PORT`)
   - **Output Directory**: `dist`

4. Add Environment Variables:
   ```
   VITE_API_URL=https://your-backend-url.up.railway.app/api
   VITE_SOCKET_URL=https://your-backend-url.up.railway.app
   ```

5. Deploy and note the frontend URL

### 3. Update Backend CORS

1. Go back to your **backend service**
2. Update `FRONTEND_URL` environment variable to your frontend URL
3. Railway will auto-redeploy

---

## Alternative: Use Railway's Static File Serving

If `npm run serve` doesn't work, you can use Railway's static file serving:

1. In frontend service settings:
   - **Start Command**: `npx serve dist -s -l $PORT`
   - Or install `serve` as a dependency first

---

## Generate JWT Secret

Run this command to generate a secure JWT secret:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## Troubleshooting

**Build fails?**
- Make sure Root Directory is set correctly (`backend` or `frontend`)
- Check that `package.json` exists in that directory

**Frontend can't connect to backend?**
- Verify `VITE_API_URL` is correct (should end with `/api`)
- Check backend logs for CORS errors
- Make sure `FRONTEND_URL` in backend matches your frontend URL exactly

**Port issues?**
- Railway sets `PORT` automatically - your code should use `process.env.PORT`

---

That's it! Your app should be live! 🚀

