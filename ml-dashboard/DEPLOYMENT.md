# 🚀 DEPLOYMENT GUIDE — ML Model Dashboard

This guide deploys:
- **Frontend (React)** → Vercel (free)
- **Backend (Node.js)** → Render (free)
- **ML Service (Python)** → Render (free)
- **Database (MongoDB)** → MongoDB Atlas (free)

---

## STEP 1 — Push to GitHub

### 1.1 Create the GitHub repo
1. Go to https://github.com → click **New**
2. Name it `ml-dashboard`
3. Keep it Public (or Private)
4. **Do NOT** tick "Add README" (you already have one)
5. Click **Create repository**

### 1.2 Push your code
In your terminal inside the `ml-dashboard` folder:

```bash
git init
git add .
git commit -m "Initial commit: ML Dashboard"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/ml-dashboard.git
git push -u origin main
```

✅ Your code is now on GitHub!

---

## STEP 2 — Set Up MongoDB Atlas (Free Database)

1. Go to https://cloud.mongodb.com → Sign up (free)
2. Create a **Free Cluster** (M0 tier — always free)
3. Under **Database Access** → Add a new user with a username + password
4. Under **Network Access** → Click "Allow Access from Anywhere" (0.0.0.0/0)
5. Click **Connect** on your cluster → **Drivers**
6. Copy the connection string — it looks like:
   ```
   mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
7. Replace `<password>` with your actual password
8. Add `/mldb` before the `?` to set the database name:
   ```
   mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/mldb?retryWrites=true&w=majority
   ```
9. Save this — you'll use it as `MONGO_URI`

---

## STEP 3 — Deploy ML Service (Python FastAPI) to Render

1. Go to https://render.com → Sign up with GitHub
2. Click **New** → **Web Service**
3. Connect your GitHub repo (`ml-dashboard`)
4. Configure:
   - **Name**: `ml-dashboard-python`
   - **Root Directory**: `ml-service`
   - **Environment**: `Python`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
5. Click **Create Web Service**
6. Wait ~3 minutes for it to deploy
7. Copy the URL — it looks like: `https://ml-dashboard-python.onrender.com`

---

## STEP 4 — Deploy Backend (Node.js) to Render

1. On Render → Click **New** → **Web Service**
2. Connect your same GitHub repo
3. Configure:
   - **Name**: `ml-dashboard-backend`
   - **Root Directory**: `backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
4. Under **Environment Variables**, add these:
   ```
   MONGO_URI         = (your MongoDB Atlas connection string from Step 2)
   JWT_SECRET        = (any long random string, e.g. "mySecretKey123$%^abc")
   JWT_EXPIRES_IN    = 7d
   ML_SERVICE_URL    = (URL from Step 3, e.g. https://ml-dashboard-python.onrender.com)
   NODE_ENV          = production
   ```
5. Click **Create Web Service**
6. Copy the URL: `https://ml-dashboard-backend.onrender.com`

---

## STEP 5 — Deploy Frontend (React) to Vercel

1. Go to https://vercel.com → Sign up with GitHub
2. Click **Add New Project** → Import your `ml-dashboard` repo
3. Configure:
   - **Framework Preset**: Vite
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Under **Environment Variables**, add:
   ```
   VITE_API_URL = (URL from Step 4, e.g. https://ml-dashboard-backend.onrender.com)
   ```
5. Click **Deploy**
6. Your app is live at: `https://ml-dashboard-yourusername.vercel.app` 🎉

---

## STEP 6 — Update Frontend API URL for Production

In `frontend/src/api/axios.js`, update the baseURL so production calls go to your Render backend:

```js
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL
    ? `${import.meta.env.VITE_API_URL}/api`
    : '/api',   // falls back to Vite proxy for local dev
})
```

Commit and push — Vercel auto-redeploys:
```bash
git add .
git commit -m "Fix: use env var for production API URL"
git push
```

---

## 📁 Where API Keys/Secrets Live

| Secret | Where to store it |
|--------|------------------|
| Locally | `backend/.env` file (in .gitignore — never committed) |
| On Render | Dashboard → Your service → Environment tab |
| On Vercel | Dashboard → Your project → Settings → Environment Variables |

**Golden rule:** If a value is secret, it goes in `.env` locally and in the platform's Environment Variables UI for deployment. Never hardcode it in your code.

---

## ✅ Final Checklist

- [ ] GitHub repo is public with README
- [ ] MongoDB Atlas cluster is running
- [ ] Python service deployed on Render
- [ ] Node backend deployed on Render with all env vars
- [ ] React frontend deployed on Vercel
- [ ] Can register/login and upload a CSV
- [ ] Can train a model and see charts

---

## 🐛 Common Issues

**"ML service is offline"** → Your Render free tier sleeps after 15 min of inactivity. Wait 30 seconds on first request — it wakes up.

**"MongoDB connection failed"** → Check MONGO_URI is correct and Network Access allows 0.0.0.0/0.

**CORS error in browser** → In `backend/server.js`, set `FRONTEND_URL` env variable on Render to your Vercel URL.

**Vercel 404 on refresh** → `vercel.json` handles this — make sure it's in the `frontend/` folder.
