# JustAsk Deployment Guide

All deployments are from the main `JustAsk` repository.

---

## Vercel (Dashboard)

**URL:** https://justask-dashboard.vercel.app/

**Deployment:** Automatic via Vercel

**Configuration:** two files exist. The repo-root `vercel.json` builds from the root (`cd justask-dashboard && npm install && npm run build`, output `justask-dashboard/dist`). `justask-dashboard/vercel.json` applies if the Vercel project's root directory is `justask-dashboard` (`framework: vite`, `npm run build`, output `dist`). Which one is used depends on the project's root directory setting in Vercel.

**Triggers:**
- Push to `main` branch

---

## Render.com (API & Router)

### JustAsk API

**URL:** https://justask-api.onrender.com

**Settings:**
- **Repository:** `vn6295337/JustAsk`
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

> The API no longer calls the router (since #17); it reads `23_router-model-ranking` directly. Handoff 001 lists suspending this Render service.

**URL:** https://justask-router.onrender.com

**Settings:**
- **Repository:** `vn6295337/JustAsk`
- **Branch:** `main`
- **Root Directory:** `justask-router/selector-service`
- **Build Command:** `npm install`
- **Start Command:** `npm start`

---

## GitHub Actions (Registry Pipelines)

**Workflows in `.github/workflows/`:**
- `refresh-aa-performance-metrics.yml` - Nightly AA metrics refresh (table 20), then rebuilds the model-to-AA links (table 21)
- `registry-google-pipeline.yml`, `registry-groq-pipeline.yml`, `registry-openrouter-pipeline.yml` - Daily pipelines (refresh table 10, compare with table 11)
- `registry-google-deploy.yml`, `registry-groq-deploy.yml`, `registry-openrouter-deploy.yml` - Manual deploys (copy table 10 to 11 if the publish gate passes)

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
- `RATE_LIMIT_QUERY_PER_MIN` (default 30) and `RATE_LIMIT_SYNC_PER_MIN` (default 4): per-IP limits.
- `LOG_LEVEL` (default `info`).

Router only: `ADMIN_TOKEN` (declared in `justask-router/selector-service/render.yaml`).

### GitHub Actions
Set in repository Settings → Secrets:
- `PIPELINE_SUPABASE_URL`
- `ARTIFICIALANALYSIS_API_KEY`
- `GROQ_API_KEY`
- `GEMINI_API_KEY`
- `OPENROUTER_API_KEY`
- `HUGGINGFACE_API_KEY`
