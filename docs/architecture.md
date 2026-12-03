# JustAsk Platform - Architecture

**Last Updated:** 2026-12-03

- Tables, who writes them and the publish rules: [database-map.md](./database-map.md) and [database-tables.md](./database-tables.md).
- Registry pipeline details: [registry/architecture.md](./registry/architecture.md).

---

## System Overview

Four packages in one repository, sharing one Supabase project (schema `justask`).

1. **justask-registry** (model discovery, Python)
   - One pipeline per provider: Google, Groq, OpenRouter.
   - Daily (GitHub Actions): refresh `10_free-models-staging`, then compare it with `11_free-models-live` and report the difference.
   - Deploy (manual workflow, per provider): copy `10` to `11` if the publish gate passes. The same step writes `22_router-provider-rate-limits` and rebuilds `21_router-model-benchmark-map`.
   - The nightly AA refresh (item 3) also rebuilds `21_router-model-benchmark-map` (`src/utils/model_aa_mapping.py`).

2. **justask-dashboard** (visualization, React + TypeScript + Vite, Chart.js)
   - Hosted on Vercel (`vercel.json`).
   - Reads `11_free-models-live` and `30_analytics-daily-model-counts`; refreshes every 5 minutes.

3. **justask-router** (ranking scripts)
   - `refresh_aa_performance_metrics.py`: nightly (GitHub Actions), writes `20_router-benchmark-scores` from the Artificial Analysis Free API. The same workflow then rebuilds table 21.
   - `populate_rate_limits.js`: run by hand, reads `11_free-models-live` and writes `22_router-provider-rate-limits`.
   - `populate_model_selection_score.js`: run by hand, writes `23_router-model-ranking`.
   - Its Express server (`/best-models`, `/select-model`) is no longer called by the API (since #17).

4. **justask** (app + API)
   - `app/`: React Native (Expo) app with an 18+ age gate, local SQLite chat history, response cache and offline queue.
   - `api/`: Node.js Express server on Render (free plan, sleeps when idle). Reads the ranking from Supabase and calls the providers.
   - Note: `justask/api/render.yaml` also sets `minInstances: 1`, but it does not keep the free instance awake (measured 2026-12-03: first `/api/health` request 17.7 s, the next 0.7 s).

---

## Data Flow Diagram

```mermaid
graph TB
    Providers[Provider model lists<br/>Google, Groq, OpenRouter]
    AA[Artificial Analysis Free API]

    Registry[justask-registry<br/>daily pipelines + manual deploy]
    AARefresh[refresh_aa_performance_metrics.py<br/>nightly]
    Ranking[populate_model_selection_score.js<br/>manual]
    RateLimits[populate_rate_limits.js<br/>manual]

    T10[(10_free-models-staging)]
    T11[(11_free-models-live)]
    T20[(20_router-benchmark-scores)]
    T21[(21_router-model-benchmark-map)]
    T22[(22_router-provider-rate-limits)]
    T23[(23_router-model-ranking)]
    T30[(30_analytics-daily-model-counts)]

    Dashboard[justask-dashboard<br/>Vercel]
    API[justask API<br/>Render]
    App[justask app<br/>Expo]
    LLMs[Gemini, Groq, OpenRouter APIs]

    Providers --> Registry
    Registry -->|daily refresh| T10
    T10 -->|deploy, publish gate| T11
    Registry -->|deploy| T22
    T11 -->|deploy| T21
    AA --> AARefresh --> T20
    AARefresh -->|nightly rebuild| T21
    T11 --> RateLimits --> T22
    T11 -->|pg_cron nightly, job defined in Supabase| T30

    T11 --> Ranking
    T20 --> Ranking
    T21 --> Ranking
    T22 --> Ranking
    Ranking --> T23

    T11 --> Dashboard
    T30 --> Dashboard

    App -->|POST /api/query| API
    T23 -->|top 10, cached 5 min| API
    API --> LLMs
```

---

## Key Data Flows

### 1. Daily Discovery Cycle
- **Trigger**: Google pipeline at 00:00 UTC; the Groq and OpenRouter pipelines run after it (`workflow_run`).
- **Output**: `10_free-models-staging` refreshed, plus a compare report against `11_free-models-live`.
- **Publishing**: manual deploy workflows copy `10` to `11` when the publish gate passes.

### 2. Ranking (offline, by hand)
- `populate_model_selection_score.js` scores models whose table 21 link status is `linked` or `linked_effort_unknown`.
- Weights: intelligence 47%, free-limit room 33%, geography 13%, license 7%.
- Free-limit room = the model's requests per day / the largest requests per day; unknown = 0.5.
- The owner reviews the result before relying on it.

### 3. Request Path (`justask/api/src/routes/query.js`)
1. Region block: HTTP 451 for the EU, EEA, UK, Switzerland and related territories (local DB-IP Lite file; the server will not start without it).
2. Token check, only if `API_AUTH_TOKEN` is set.
3. Per-IP rate limit, then query validation.
4. Keyword-based classification. The category does not change which model answers: it is logged and returned, and the app uses it only to skip caching news and financial answers.
5. Top 10 models from `23_router-model-ranking`: cached 5 minutes, 3-second timeout, last good copy on error, then a last-resort chain of Gemma models found at startup (`routing/lastResort.js`): Google `gemma-*-*-it`, then OpenRouter `google/gemma-*-*-it:free`, newest version and largest size first; pinned `gemma-4-31b-it` models if a list cannot be read.
6. Try models in rank order. Skip a model that returned HTTP 429 until its limit resets (Retry-After or X-RateLimit-Reset; default 60 s), and a provider over the local per-minute limit (hard-coded in `config/constants.js` `RATE_LIMITS`: Gemini 60, Groq 30, OpenRouter 100; table 22 is not read at runtime).
7. Return the answer with model name, provider (`llm_used`), rank, selection score, category, classification confidence, response time and failover count.

### 4. Resilience
- **Ranking**: in-memory cache plus last good copy if Supabase fails.
- **Failover**: ranked chain, with 429 skip.
- **Offline**: the app queues questions in SQLite and syncs them through `/api/queue/sync` (same region, token and validation checks as `/api/query`; at most 20 queries per batch, a 20-second time budget, 4 requests per minute per IP, one sync at a time).
- **Response cache**: in the app, 7 days.
- **Sleeping server**: the free Render plan sleeps after 15 minutes idle; the first request waits for it to wake. The app shows wake-up messages while it waits (PR #11).

### 5. Privacy & Security
- **Provider keys**: Render environment variables, never in client code.
- **Logs**: `morgan('tiny')`, so no client IP addresses.
- **OpenRouter**: each request sets `provider: { data_collection: 'deny' }`.
- **App data**: chat history stays on the device until the user clears it; the response cache expires after 7 days.
- **Database**: the API, router and dashboard use the anon key (read-only); CI uses `pipeline_writer`; ranking scripts use the service role key. See [database-map.md](./database-map.md#who-can-write).
- **CORS**: explicit allowlist plus `CORS_ORIGINS`; native app requests send no Origin header.

---

## Deployment Status

| Package | Platform | Notes |
|---------|----------|-------|
| justask-registry | GitHub Actions | Daily pipelines; manual deploy |
| justask-router scripts | GitHub Actions (AA refresh); by hand (ranking) | |
| justask-router server | Render | Not called by the API since #17 |
| justask-dashboard | Vercel | |
| justask API | Render (free plan) | |
| justask app | Not distributed | Web version and demo video planned |
