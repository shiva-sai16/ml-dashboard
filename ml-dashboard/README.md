# 🤖 ML Model Dashboard

A full-stack web app where users can:
- Upload CSV datasets
- Train ML models (Linear Regression, Logistic Regression, Random Forest)
- Visualize results with interactive charts

## 🏗️ Project Structure

```
ml-dashboard/
├── frontend/        → React.js (Vite) — the UI users see
├── backend/         → Node.js + Express — API server + MongoDB
└── ml-service/      → Python FastAPI — runs the actual ML training
```

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React, Vite, Tailwind CSS, Recharts |
| Backend | Node.js, Express, MongoDB, Mongoose |
| ML Service | Python, FastAPI, scikit-learn, pandas |
| Auth | JWT (JSON Web Tokens) |
| File Storage | Multer (local) |

## ⚙️ Local Setup

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/ml-dashboard.git
cd ml-dashboard
```

### 2. Backend setup
```bash
cd backend
npm install
cp .env.example .env      # <-- fill in your secrets here
npm run dev
```

### 3. ML Service setup
```bash
cd ml-service
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### 4. Frontend setup
```bash
cd frontend
npm install
cp .env.example .env      # <-- fill in your API URL here
npm run dev
```

## 🔑 Where to Keep API Keys

**NEVER put API keys directly in code files.**

Use `.env` files — these are secret files that are listed in `.gitignore` so they never get uploaded to GitHub.

Example `.env`:
```
MONGO_URI=mongodb+srv://youruser:yourpass@cluster.mongodb.net/mldb
JWT_SECRET=some_random_long_string_here
```

## 🌐 Deployment

- Frontend → Vercel
- Backend → Render (free tier)
- ML Service → Render (free tier, Python service)
- Database → MongoDB Atlas (free tier)

See DEPLOYMENT.md for step-by-step instructions.
