# JustAsk Deployment Guide

All deployments are from the main `justask` repository.

---

## Vercel (Dashboard)

**URL:** https://justask-dashboard.vercel.app/

**Deployment:** Automatic via Vercel

**Configuration:** `vercel.json` in repo root

**Triggers:**
- Push to `main` branch

---

## Render.com (API & Router)

### JustAsk API

**URL:** https://justask-api.onrender.com

**Settings:**
- **Repository:** `vn6295337/justask`
- **Branch:** `main`
- **Root Directory:** `justask/api`
- **Build Command:** `npm install`
- **Start Command:** `npm start`

**Geo database (required):**
- `npm install` runs `scripts/fetch-geo-db.js`, which downloads the DB-IP Lite country file (CC BY 4.0) to `justask/api/geo/dbip-country-lite.mmdb`. The `geo/` folder is gitignored.
- The region block uses it to return HTTP 451 to blocked countries (EU, EEA, UK, Switzerland and related territories).
- If no file can be downloaded and none exists, the build fails.
- If the file is missing at startup, the server exits with code 1.

### JustAsk Router

**URL:** https://justask-router.onrender.com

**Settings:**
- **Repository:** `vn6295337/justask`
- **Branch:** `main`
- **Root Directory:** `justask-router/selector-service`
- **Build Command:** `npm install`
- **Start Command:** `npm start`

---

## GitHub Actions (Registry Pipelines)

**Workflows in `.github/workflows/`:**
- `refresh-aa-performance-metrics.yml` - Daily AA metrics refresh

**Registry-specific workflows** are in `justask-registry/.github/workflows/`:
- OpenRouter pipeline
- Google pipeline
- Groq pipeline

---

## Environment Variables

### Render Services
```
NODE_ENV=production
PORT=3000 (API) or 3001 (Router)
SUPABASE_URL=<from Supabase>
SUPABASE_KEY=<from Supabase>
```

Required, API only (provider keys, read from the environment in production):
- `GEMINI_API_KEY`, `GROQ_API_KEY`, `OPENROUTER_API_KEY_2` (or `OPENROUTER_API_KEY`)

Optional, API only:
- `API_AUTH_TOKEN`: if set, `/api/query` and `/api/queue/sync` require this token.
- `CORS_ORIGINS`: extra browser origins, comma-separated.
- `GEO_DB_PATH`: use a geo database at another path.
- `SKIP_GEO_FETCH=1`: skip the download during `npm install`. The server still needs the file to start.

### GitHub Actions
Set in repository Settings → Secrets:
- `PIPELINE_SUPABASE_URL`
- `ARTIFICIALANALYSIS_API_KEY`
- `GROQ_API_KEY`
