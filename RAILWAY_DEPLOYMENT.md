# Railway Deployment Guide for Whisper Chat App

## Overview
Your app has a **monorepo structure** with `backend/` and `frontend/` folders. Railway needs to deploy them as **separate services**.

## Step-by-Step Deployment

### Step 1: Deploy Backend

1. Go to [railway.app](https://railway.app) and create a new project
2. Click **"New"** → **"GitHub Repo"**
3. Select your `whisper` repository
4. Railway will ask you to configure the service:
   - **Root Directory**: Set to `backend`
   - **Build Command**: `npm install` (or leave empty, Railway will auto-detect)
   - **Start Command**: `npm start` (or leave empty)

5. Add Environment Variables:
   - `PORT` = `3000` (Railway will set this automatically, but you can override)
   - `JWT_SECRET` = (Generate a secure random string)
   - `NODE_ENV` = `production`
   - `FRONTEND_URL` = (You'll update this after deploying frontend - e.g., `https://your-frontend.railway.app`)

6. Click **"Deploy"**
7. Once deployed, note the backend URL (e.g., `https://whisper-backend.railway.app`)

### Step 2: Deploy Frontend

1. In the same Railway project, click **"New"** → **"GitHub Repo"** again
2. Select the **same repository** (`whisper`)
3. Configure the service:
   - **Root Directory**: Set to `frontend`
   - **Build Command**: `npm run build`
   - **Start Command**: `npm run preview` (or use a static file server)
   - **Output Directory**: `dist`

4. Add Environment Variables:
   - `VITE_API_URL` = `https://your-backend-url.railway.app/api`
   - `VITE_SOCKET_URL` = `https://your-backend-url.railway.app`

5. Click **"Deploy"**

### Step 3: Update Backend CORS

1. Go back to your backend service in Railway
2. Update the `FRONTEND_URL` environment variable to match your frontend URL
3. Redeploy the backend (or it will auto-redeploy)

### Alternative: Use Static File Serving for Frontend

If `npm run preview` doesn't work, you can:

1. Install a static file server:
   ```json
   "scripts": {
     "preview": "vite preview",
     "serve": "npx serve dist -s -l 3000"
   }
   ```

2. Or use Railway's static file serving:
   - Set **Start Command** to: `npx serve dist -s -l $PORT`

## Troubleshooting

### Backend Issues:
- **Port**: Railway sets `PORT` automatically, make sure your code uses `process.env.PORT`
- **Database**: SQLite files are ephemeral on Railway. Consider using Railway's PostgreSQL addon for production
- **File Uploads**: The `uploads/` folder is also ephemeral. Consider using cloud storage (S3, Cloudinary)

### Frontend Issues:
- **Build Fails**: Make sure all dependencies are in `package.json`
- **404 Errors**: Ensure the output directory is set to `dist`
- **API Connection**: Verify `VITE_API_URL` is set correctly

## Environment Variables Summary

### Backend:
```
PORT=3000
JWT_SECRET=<your-secret-key>
NODE_ENV=production
FRONTEND_URL=https://your-frontend.railway.app
```

### Frontend:
```
VITE_API_URL=https://your-backend.railway.app/api
VITE_SOCKET_URL=https://your-backend.railway.app
```

## Next Steps After Deployment

1. ✅ Test the backend API: `https://your-backend.railway.app/health`
2. ✅ Test the frontend: Open your frontend URL
3. ✅ Test authentication (login/register)
4. ✅ Test real-time messaging
5. ✅ Test file uploads
6. ✅ Set up custom domains (optional)
7. ✅ Set up monitoring and error tracking

Good luck! 🚀

