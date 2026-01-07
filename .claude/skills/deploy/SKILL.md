# Deploy Patterns

Use when deploying the app to production.

## Architecture Overview

```
┌─────────────────┐     ┌─────────────────┐
│   Frontend      │     │    Backend      │
│   (Vercel)      │────▶│   (Railway)     │
│   Next.js       │     │   FastAPI       │
└─────────────────┘     └────────┬────────┘
                                 │
                        ┌────────▼────────┐
                        │   Database      │
                        │   (Turso/       │
                        │    Railway)     │
                        └─────────────────┘
```

## Backend Deployment (Railway)

### 1. Prepare for Production

Create `backend/Procfile`:
```
web: uvicorn main:app --host 0.0.0.0 --port $PORT
```

Update `backend/main.py` CORS for production:
```python
origins = [
    "http://localhost:3000",
    os.getenv("FRONTEND_URL", ""),  # Your Vercel URL
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### 2. Deploy to Railway

1. Go to [railway.app](https://railway.app)
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your repository
4. Configure:
   - Root directory: `backend`
   - Start command: (uses Procfile automatically)

### 3. Set Environment Variables

In Railway dashboard, add:
```
DATABASE_URL=your-database-url
ANTHROPIC_API_KEY=your-api-key
FRONTEND_URL=https://your-app.vercel.app
```

## Frontend Deployment (Vercel)

### 1. Prepare for Production

Create `frontend/vercel.json` (optional):
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": ".next",
  "framework": "nextjs"
}
```

### 2. Deploy to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click "New Project" → Import from GitHub
3. Select your repository
4. Configure:
   - Root directory: `frontend`
   - Framework: Next.js (auto-detected)

### 3. Set Environment Variables

In Vercel dashboard, add:
```
NEXT_PUBLIC_API_URL=https://your-backend.railway.app
```

## Database Options

### Option 1: Turso (Recommended for SQLite)

1. Install Turso CLI:
```bash
curl -sSfL https://get.tur.so/install.sh | bash
```

2. Create database:
```bash
turso db create vibe-code-kit
turso db show vibe-code-kit  # Get URL
turso db tokens create vibe-code-kit  # Get token
```

3. Update backend for Turso:
```bash
pip install libsql-experimental
```

```python
# backend/database.py
import libsql_experimental as libsql

DATABASE_URL = os.getenv("DATABASE_URL")
DATABASE_TOKEN = os.getenv("DATABASE_TOKEN")

def get_db():
    conn = libsql.connect(DATABASE_URL, auth_token=DATABASE_TOKEN)
    return conn
```

4. Set Railway env vars:
```
DATABASE_URL=libsql://your-db.turso.io
DATABASE_TOKEN=your-token
```

### Option 2: Railway PostgreSQL

1. In Railway, click "New" → "Database" → "PostgreSQL"
2. Connect to your backend service
3. Update backend for PostgreSQL:

```bash
pip install asyncpg databases
```

```python
# backend/database.py
from databases import Database

DATABASE_URL = os.getenv("DATABASE_URL")
database = Database(DATABASE_URL)
```

## Deployment Checklist

### Backend
- [ ] Set `FRONTEND_URL` for CORS
- [ ] Set `DATABASE_URL` (Turso or Railway PostgreSQL)
- [ ] Set `ANTHROPIC_API_KEY`
- [ ] Run migrations on production database
- [ ] Test health endpoint: `https://your-backend.railway.app/api/health`

### Frontend
- [ ] Set `NEXT_PUBLIC_API_URL` to backend URL
- [ ] Verify API calls work in production
- [ ] Test authentication flow (if applicable)

### Database
- [ ] Backup local database before migration
- [ ] Run migrations in production
- [ ] Verify data integrity

## Running Migrations in Production

For Turso:
```bash
turso db shell your-db < migrations/001_initial.sql
```

For Railway PostgreSQL:
```bash
railway run python -c "from database import run_migrations; run_migrations()"
```

## Custom Domain Setup

### Vercel (Frontend)
1. Go to Project Settings → Domains
2. Add your domain
3. Update DNS records as instructed

### Railway (Backend)
1. Go to Service Settings → Networking
2. Add custom domain
3. Update DNS records as instructed

Remember to update CORS origins after adding custom domains.

## Monitoring

### Railway
- Built-in metrics in dashboard
- Logs available in real-time

### Vercel
- Analytics in dashboard
- Edge function logs

### Recommended Additions
- Error tracking: Sentry
- Uptime monitoring: Better Uptime, Checkly
