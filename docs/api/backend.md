# Backend Deployment Guide - Render

This guide walks through deploying the JustAsk backend to Render (free tier).

## Prerequisites

1. **GitHub Account** - Push code to GitHub
2. **Render Account** - https://render.com (free tier)
3. **Supabase Account** - The API reads the model ranking from it
4. **Provider API Keys** - Set as Render environment variables (see step 3):
   - Google Gemini API key
   - Groq API key
   - OpenRouter API key

## Step-by-Step Deployment

### 1. Prepare Supabase (One-time Setup)

The API uses Supabase only to read the model ranking (`justask."23_router-model-ranking"`). You need:

- `SUPABASE_URL`: Supabase Dashboard → Settings → API
- `SUPABASE_KEY`: the anon (public) key from the same page; it has read-only access

Provider API keys do not go in Supabase. The API reads them from environment variables (`getApiKey` in `src/utils/supabase.js`); set them in Render in step 3.

### 2. Push Code to GitHub

```bash
# From api directory
cd justask/api

# Commit all code
git add .
git commit -m "Prepare backend for Render deployment

- Add render.yaml for auto-deploy configuration
- Ensure package.json has correct start script
- Verify all environment variables are properly configured"

# Push to GitHub
git push origin main
```

### 3. Create Render Web Service

1. Go to https://dashboard.render.com
2. Click **"New +"** → **"Web Service"**
3. **Connect GitHub Repository:**
   - Click "Connect account" if needed
   - Select the **justask** repository
   - Click "Connect"

4. **Configure Web Service:**
   - **Name:** `justask-api`
   - **Root Directory:** `justask/api`
   - **Environment:** `Node`
   - **Region:** `Oregon` (free tier)
   - **Branch:** `main`
   - **Build Command:** `npm install` (auto-filled from render.yaml). This also downloads the geo database the region block needs (see [Geo Database](#geo-database)).
   - **Start Command:** `npm start` (auto-filled from render.yaml)
   - **Plan:** `Free`

5. **Set Environment Variables:**

   Click **"Environment"** and add:

   | Key | Value | Notes |
   |-----|-------|-------|
   | `SUPABASE_URL` | `https://your-project.supabase.co` | From Supabase dashboard |
   | `SUPABASE_KEY` | `your-public-anon-key` | Supabase Settings → API |
   | `GEMINI_API_KEY` | your Gemini key | Required in production |
   | `GROQ_API_KEY` | your Groq key | Required in production |
   | `OPENROUTER_API_KEY_2` or `OPENROUTER_API_KEY` | your OpenRouter key | Required in production; `_2` is preferred if both are set |
   | `NODE_ENV` | `production` | Set in render.yaml |
   | `PORT` | `3000` | Set in render.yaml |
   | `API_AUTH_TOKEN` | a shared secret | Optional. If set, `/api/query` and `/api/queue/sync` require `Authorization: Bearer <token>` or `X-API-Key` |
   | `CORS_ORIGINS` | comma-separated origins | Optional. Adds browser origins (for example a web build) to the allowlist |
   | `RATE_LIMIT_QUERY_PER_MIN` | `30` | Optional. Per-IP limit for `/api/query` |
   | `RATE_LIMIT_SYNC_PER_MIN` | `4` | Optional. Per-IP limit for `/api/queue/sync` |
   | `LOG_LEVEL` | `info` | Optional |

6. **Create Web Service**
   - Click "Create Web Service"
   - Wait for deployment (2-3 minutes)

### 4. Verify Deployment

Once deployed, Render shows your live URL (e.g., `https://justask-api.onrender.com`).

**Test the health endpoint:**

```bash
curl https://justask-api.onrender.com/api/health
# Expected response: { "status": "ok" }
```

**Test the query endpoint:**

```bash
curl -X POST https://justask-api.onrender.com/api/query \
  -H "Content-Type: application/json" \
  -d '{"query": "What is artificial intelligence?"}'

# Expected response:
# {
#   "response": "AI is...",
#   "llm_used": "groq",
#   "category": "general_knowledge",
#   ...
# }
```

From a blocked country (EU, EEA, UK, Switzerland and related territories), `/api/query` and `/api/queue/sync` return HTTP 451 with `"code": "REGION_BLOCKED"`. That is expected.

### 5. Record Backend URL

Save the Render URL for app configuration:

```
Backend URL: https://justask-api.onrender.com
```

This URL will be used in the React Native app (`.env` file in Phase 2).

## Geo Database

- `npm install` runs `scripts/fetch-geo-db.js` (postinstall). It downloads the DB-IP Lite country file (CC BY 4.0) for the current month, or the previous month if that fails, to `geo/dbip-country-lite.mmdb`. The `geo/` folder is gitignored.
- Refresh it by hand with `npm run geo:fetch`.
- The server loads it at startup. Without it the server exits with code 1, so it never runs without the region block.
- Optional environment variables:
  - `GEO_DB_PATH`: use a file at another path.
  - `SKIP_GEO_FETCH=1`: skip the download (for offline installs). The server still needs the file to start.

## Auto-Deployment

The `render.yaml` file enables auto-deployment:
- Every push to `main` branch triggers a new deployment
- Render automatically builds and restarts the service
- Health check monitors service status

## Monitoring

### View Logs

1. Go to Render Dashboard
2. Click on **justask-api** service
3. **Logs** tab shows:
   - Build logs (npm install, errors)
   - Runtime logs (HTTP requests, errors)

### Common Issues

#### Deployment Fails (Build Error)

```
Error: Cannot find module 'express'
```

**Solution:**
- Check `package.json` has all dependencies
- Run `npm install` locally and commit `package-lock.json`
- Push to GitHub and retry

#### Build Fails: No Geo Database

```
[geo] FATAL: no geo database available
```

**Cause:** the DB-IP download failed for both the current and previous month.

**Solution:**
- Check that `https://download.db-ip.com` is reachable, then retry the deploy.

#### Server Exits at Startup: Geo Database

```
[RegionBlock] FATAL: geo database failed to load
```

**Cause:** `geo/dbip-country-lite.mmdb` (or `GEO_DB_PATH`) is missing or unreadable, for example after an install with `SKIP_GEO_FETCH=1`.

**Solution:**
- Run `npm run geo:fetch`, or rebuild without `SKIP_GEO_FETCH`.

#### 502 Bad Gateway

```
502 Bad Gateway
```

**Causes:**
1. Service crashed or didn't start
2. Check Logs tab for errors
3. Verify environment variables are set correctly
4. Ensure `SUPABASE_URL` and `SUPABASE_KEY` are valid

**Solution:**
- Fix error in code or env vars
- Commit and push to trigger auto-redeploy
- Check logs after deployment

#### Slow First Request (10+ seconds)

Expected on Render free tier - the service goes idle after 15 minutes and needs to restart. (`render.yaml` also sets `minInstances: 1`, but it does not keep the free instance awake: measured 2026-12-03, the first `/api/health` request took 17.7 s and the next 0.7 s.)

**Solution:**
- First request is slow (30-60 seconds)
- Subsequent requests are fast (2-5 seconds)
- Users will see: "Waiting for the server to wake up… (m:ss)" (`justask/app/src/services/ServerWake.js`)

#### Rate Limiting (429 errors)

If you exceed provider rate limits:
- Gemini: 60 req/min
- Groq: 30 req/min
- OpenRouter: 100 req/min

**Solution:**
- Check app is using failover chain correctly
- Verify rate limiter is working (check code: `src/rate-limiting/limiter.js`)
- Scale to standard Render plan if needed (Phase 3)

## Troubleshooting

### Environment Variables Not Showing

1. Render Dashboard → **justask-api** → **Settings**
2. Click "Environment" tab
3. Verify the required variables are listed: SUPABASE_URL, SUPABASE_KEY, GEMINI_API_KEY, GROQ_API_KEY, OPENROUTER_API_KEY_2 (or OPENROUTER_API_KEY), NODE_ENV, PORT
4. If missing, add them manually

### Port Already in Use

Render automatically assigns port 3000. If conflict:

```javascript
// src/index.js
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

This is already implemented.

### API Keys Not Loading

If the logs show `API key for <provider> not found in environment variables`:

1. In production, keys come only from environment variables (`src/utils/supabase.js`, `getApiKey`), not from Supabase.
2. Check Render Dashboard → **Environment** for `GEMINI_API_KEY`, `GROQ_API_KEY` and `OPENROUTER_API_KEY_2` (or `OPENROUTER_API_KEY`).
3. With `NODE_ENV=development`, missing keys fall back to placeholders, so provider calls fail instead.

## Next Steps

Once backend is deployed and verified:

1. **Save Backend URL** (e.g., `https://justask-api.onrender.com`)
2. **Start Phase 2:** Android app development (use backend URL in `.env`)

---

**Render Free Tier Limits:**
- 0.5 CPU, 512MB RAM
- Idles after 15 minutes (first request slower)
- Sufficient for MVP (~10 users, 10 queries/min)

**Scaling (Phase 3):**
- Upgrade to Starter plan for persistent running ($7/month)
- Add Redis for distributed rate limiting
- Add PostgreSQL for request history
