# Vibe Code Kit - PRD

## What is this

A starter template for vibe coders. Clone it, run one command, get a working full-stack app. Then use Claude Code to add features by describing what you want.

The template includes Claude Code skills that teach Claude how to work with this specific stack and how to add common features.

## Target User

Someone with an idea who knows enough to be dangerous. They can read code, maybe write some, but they don't want to spend 3 hours configuring CORS or figuring out how Next.js server actions work. They want to say "add a dashboard" and have it happen.

## Repo Structure

```
vibe-code-kit/
├── CLAUDE.md                     # Project context for Claude Code
├── .claude/
│   └── skills/
│       ├── fastapi-patterns/
│       │   └── SKILL.md
│       ├── nextjs-patterns/
│       │   └── SKILL.md
│       ├── sqlite-patterns/
│       │   └── SKILL.md
│       ├── testing-patterns/
│       │   └── SKILL.md
│       ├── anthropic-sdk/
│       │   └── SKILL.md
│       ├── dashboard/
│       │   └── SKILL.md
│       ├── crud/
│       │   └── SKILL.md
│       ├── auth/
│       │   └── SKILL.md
│       └── deploy/
│           └── SKILL.md
├── backend/
│   ├── main.py                   # FastAPI app entry
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   └── (shadcn init output)
├── database/
│   ├── database.db               # SQLite file (gitignored)
│   └── migrations/
│       └── README.md             # Explains migration pattern
├── .env.example
└── run.sh                        # Starts frontend + backend
```

---

## Part 1: The Shell

### backend/

FastAPI app with minimal setup:

- `main.py` - App with CORS configured for localhost:3000
- Single `GET /api/health` endpoint that returns `{"status": "ok"}`
- Reads `DATABASE_URL` and `ANTHROPIC_API_KEY` from env (doesn't use them yet, just wired)
- `requirements.txt` with fastapi, uvicorn, python-dotenv, anthropic

### frontend/

Output of `npx shadcn@latest init` with:

- App router
- Tailwind configured
- One layout with minimal shell (maybe just a header with app name)
- Homepage that calls `/api/health` on load and displays connection status
- API client utility (`lib/api.ts`) that wraps fetch with base URL from env

### database/

- Empty `migrations/` folder with a README explaining the pattern we use
- `.gitkeep` or similar
- `database.db` in `.gitignore`

### Root files

- `run.sh` - Starts both backend (uvicorn) and frontend (npm run dev), probably using `concurrently` or just background processes
- `.env.example` - Lists all env vars with placeholder values
- `CLAUDE.md` - See below

---

## Part 2: CLAUDE.md

This is what Claude Code reads on every session. Keep it concise.

Contents:
- One-liner about what this project is
- How to run it (`./run.sh`)
- Directory structure (backend/, frontend/, database/)
- Where env vars live
- Pointer to skills: "Check .claude/skills/ for patterns and feature guides"

That's it. Don't put patterns here - that's what skills are for.

---

## Part 3: Skills

### Stack Skills

These teach Claude how to work with this specific codebase.

#### fastapi-patterns/SKILL.md

Description: "Use when creating or modifying FastAPI endpoints, models, or backend logic"

Contents:
- How we structure routes (where files go, naming conventions)
- Pydantic model patterns (request/response schemas)
- Error handling pattern (HTTPException usage)
- How to add a new endpoint step-by-step
- Example of a complete endpoint

#### nextjs-patterns/SKILL.md

Description: "Use when creating or modifying Next.js pages, components, or frontend logic"

Contents:
- App router structure (where pages go, layouts)
- Server components vs client components (when to use which)
- How we fetch data from the backend (using the api client)
- Component file structure
- Example of a complete page that fetches and displays data

#### sqlite-patterns/SKILL.md

Description: "Use when creating or modifying database tables, migrations, or queries"

Contents:
- Where the database lives
- Migration pattern (how to create a new migration, how to run them)
- How to query from FastAPI (connection pattern)
- Example of creating a new table + migration

#### testing-patterns/SKILL.md

Description: "Use when adding tests to the frontend or backend"

Contents:
- Backend: pytest setup, how to test endpoints
- Frontend: vitest/jest setup, how to test components
- Where test files go
- Example test for each side

---

### Feature Skills

These teach Claude how to add common features to this stack.

#### anthropic-sdk/SKILL.md

Description: "Use when adding AI features like chat, assistants, or Claude integration"

Contents:
- How to use the Anthropic SDK in the backend
- Streaming responses pattern
- Tool use pattern
- Frontend: how to display streaming responses
- Frontend: chat UI component pattern
- Example: complete chat endpoint + frontend component

#### dashboard/SKILL.md

Description: "Use when creating dashboards, analytics pages, or data visualizations"

Contents:
- Chart library we use (recharts or similar, already in shadcn)
- How to create a metrics endpoint
- Dashboard layout pattern
- Card/stat components
- Example: complete dashboard with a chart and stat cards

#### crud/SKILL.md

Description: "Use when users need to create, read, update, or delete things"

Contents:
- Full vertical slice pattern (table → endpoints → page → form)
- List page with table component
- Detail/edit page pattern
- Form handling (react-hook-form or similar)
- Delete confirmation pattern
- Example: complete CRUD for a "notes" resource

#### auth/SKILL.md

Description: "Use when adding user authentication, login, or protected routes"

Contents:
- Session table schema
- Login/logout endpoints
- Password hashing pattern
- Frontend: auth context/provider
- Protected route pattern
- Example: complete auth flow

#### deploy/SKILL.md

Description: "Use when deploying the app to production"

Contents:
- Backend: Railway or Render setup
- Frontend: Vercel setup
- Environment variables to set
- Database: options (Turso, Railway Postgres, etc.)
- Step-by-step deployment guide

---

## Part 4: What We Need to Build

### Phase 1: Shell
1. Create backend/ with FastAPI app, health endpoint, CORS configured
2. Create frontend/ with shadcn init, layout, health check display, api client
3. Create database/ folder structure
4. Create run.sh
5. Create .env.example
6. Create CLAUDE.md

### Phase 2: Stack Skills
1. Write fastapi-patterns/SKILL.md
2. Write nextjs-patterns/SKILL.md  
3. Write sqlite-patterns/SKILL.md
4. Write testing-patterns/SKILL.md

### Phase 3: Feature Skills
1. Write anthropic-sdk/SKILL.md
2. Write dashboard/SKILL.md
3. Write crud/SKILL.md
4. Write auth/SKILL.md
5. Write deploy/SKILL.md

### Phase 4: Test It
1. Clone fresh copy
2. Run it, verify health check works
3. Use Claude Code to add a feature using each skill
4. Verify the skills actually help vs. just using Claude Code vanilla

---

## Open Questions

- **Name**: "Vibe Code Kit" or something else?
- **Frontend framework**: Next.js is assumed, but could be other options
- **Additional skills**: Forms? File upload? Payments? Start minimal and add based on demand?
- **Distribution**: GitHub template repo? Claude Code plugin marketplace? Both?
