# JustAsk Integrations

**Last Updated:** 2026-12-02

How the four packages connect to Supabase, to each other and to outside services. Table details: [database-map.md](./database-map.md). System design: [architecture.md](./architecture.md).

---

## 1. justask-registry (model discovery)

- **Database connection**: direct PostgreSQL via psycopg2 (`src/utils/db.py`), login `pipeline_writer`.
- **Writes**: `10_free-models-staging` (daily refresh); `11_free-models-live`, `22_router-provider-rate-limits` and `21_router-model-benchmark-map` (manual deploy).
- **Runs**: GitHub Actions. `registry-google-pipeline.yml` at 00:00 UTC; the Groq and OpenRouter pipelines follow it (`workflow_run`). Deploy workflows are manual (`workflow_dispatch`).
- **Secrets**: `PIPELINE_SUPABASE_URL`, `GEMINI_API_KEY`, `GROQ_API_KEY`, `OPENROUTER_API_KEY`, `HUGGINGFACE_API_KEY`.

## 2. justask-router (ranking scripts)

| Script | Runs | Reads | Writes | Credentials |
|---|---|---|---|---|
| `scripts/db/refresh_aa_performance_metrics.py` | Nightly, 00:00 UTC (`refresh-aa-performance-metrics.yml`) | Artificial Analysis Free API | `20_router-benchmark-scores` | `ARTIFICIALANALYSIS_API_KEY`, `PIPELINE_SUPABASE_URL` |
| `scripts/db/populate_model_selection_score.js` | By hand | Tables 11, 20, 21, 22 | `23_router-model-ranking` | `SUPABASE_URL`, `SUPABASE_SERVICE_KEY` |

- The Express server in `selector-service/src` (`/best-models`, `/select-model`) is no longer called by the API (since #17).

## 3. justask (API + app)

### API (`justask/api`, Render)

- **Database connection**: Supabase JavaScript client (`src/utils/supabase.js`), anon key. Reads only `justask."23_router-model-ranking"`.
- **Provider keys**: environment variables, read by `getApiKey`: `GEMINI_API_KEY`, `GROQ_API_KEY`, `OPENROUTER_API_KEY_2` (preferred) or `OPENROUTER_API_KEY`.
- **Providers**:
  - Gemini: `src/providers/gemini.js`
  - Groq: `src/providers/groq.js` (compound models for news and financial queries)
  - OpenRouter: `src/providers/openrouter.js` (web search for news queries; every request sets `data_collection: 'deny'`)
- **Geo database**: DB-IP Lite country file, downloaded by `npm install` to `geo/`. See [api/backend.md](./api/backend.md#geo-database).

**Environment variables**

| Variable | Required | Purpose |
|---|---|---|
| `SUPABASE_URL`, `SUPABASE_KEY` | Yes | Read the ranking |
| `GEMINI_API_KEY`, `GROQ_API_KEY`, `OPENROUTER_API_KEY_2` or `OPENROUTER_API_KEY` | Yes (production) | Provider calls |
| `NODE_ENV`, `PORT` | Set in `render.yaml` | |
| `API_AUTH_TOKEN` | No | If set, `/api/query` and `/api/queue/sync` require it |
| `CORS_ORIGINS` | No | Extra browser origins, comma-separated |
| `GEO_DB_PATH`, `SKIP_GEO_FETCH` | No | Geo database location; skip the download |

**Endpoints**

| Endpoint | Method | Purpose | Before the handler |
|---|---|---|---|
| `/api/health` | GET | Service health | |
| `/api/query` | POST | Answer one question | Region block (451), optional token, per-IP limit, validation |
| `/api/queue/sync` | POST | Answer queued offline questions | Region block (451), optional token, per-IP limit, validation |

**`/api/query` response**

```
{
  response: string,
  llm_used: string,
  model_name: string,
  model_rank: number,
  selection_score: number,
  category: string,
  response_time: number (ms),
  confidence: number,
  failover_count: number
}
```

**CORS**: allowlist of `localhost` ports 8081, 3000, 19000 and 19006, plus `CORS_ORIGINS`. Native app requests send no Origin header and are not affected.

### App (`justask/app`, Expo)

- **API client**: `src/services/APIClient.js`. HTTP 451 is permanent and not retried.
- **Offline sync**: `src/services/SyncManager.js`, SQLite queue, sent to `/api/queue/sync`.
- **Backend URL**: `EXPO_PUBLIC_BACKEND_URL`, default `https://justask-api.onrender.com` (`app.config.js`).

## 4. justask-dashboard (Vercel)

- **Database connection**: Supabase JavaScript client (`src/integrations/supabase/client.ts`), anon key.
- **Environment variables**: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.
- **Reads**:

| Component | Table | Refresh |
|---|---|---|
| `AiModelsVisualization.tsx` | `11_free-models-live` | 5 minutes |
| `pages/Analytics.tsx` | `11_free-models-live` | 5 minutes |
| `ModelCountLineGraph.tsx` | `30_analytics-daily-model-counts` | |
| `ModelsSSoT.tsx` | `ai_models_discovery` | Not in the current schema; see note |

- **Note**: `ai_models_discovery` appears in neither `database-map.md` nor the old-name mapping, so `ModelsSSoT.tsx` probably reads a table that does not exist. Unverified against the live database.
- **Hosting**: Vercel builds `justask-dashboard` on push to `main` (`vercel.json`).

---

## Data Flow Summary

```
justask-registry ──daily──▶ 10_free-models-staging ──manual deploy──▶ 11_free-models-live
                                                         ├──▶ 22_router-provider-rate-limits
                                                         └──▶ 21_router-model-benchmark-map
Artificial Analysis ──nightly──▶ 20_router-benchmark-scores
Tables 11, 20, 21, 22 ──ranking script (by hand)──▶ 23_router-model-ranking
23_router-model-ranking ──▶ justask API ──▶ Gemini / Groq / OpenRouter
justask app ──POST /api/query──▶ justask API
11_free-models-live, 30_analytics-daily-model-counts ──▶ justask-dashboard
```
