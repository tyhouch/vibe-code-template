# Vibe Code Kit

Full-stack starter template: FastAPI backend + Next.js frontend + SQLite database.

## Quick Start

```bash
./run.sh
```

This starts both servers:
- Backend: http://localhost:8000
- Frontend: http://localhost:3000

## Project Structure

```
backend/     # FastAPI app (Python)
frontend/    # Next.js app (TypeScript)
database/    # SQLite database and migrations
```

## Backend Architecture

When adding features, use this layered structure:
- `routes/` - HTTP endpoints (thin)
- `services/` - Business logic
- `repositories/` - Database queries
- `models/` - Pydantic schemas

See `.claude/skills/fastapi-patterns/` for details.

## Environment Variables

Copy `.env.example` to `.env` and fill in your values:
- `ANTHROPIC_API_KEY` - For AI features
- `FRONTEND_URL` - Frontend URL for CORS (production)
- `NEXT_PUBLIC_API_URL` - Backend URL for frontend

## Skills

Check `.claude/skills/` for patterns and feature guides:
- **Stack**: fastapi-patterns, nextjs-patterns, sqlite-patterns, testing-patterns
- **Features**: anthropic-sdk, dashboard, crud, auth, deploy
