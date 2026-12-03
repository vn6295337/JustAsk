# Architecture Overview

## System Design

```
┌─────────────┐         ┌──────────────┐         ┌────────────┐
│   Mobile    │──HTTPS──│   Express    │──REST───│   LLMs     │
│   App       │         │   Backend    │         │ (G,Gr,OR)  │
│  (React     │         │  (Render)    │         │            │
│  Native)    │         │              │         └────────────┘
└─────────────┘         └──────┬───────┘
     SQLite                    │ reads model ranking
   (Local)              ┌──────┴───────┐
                        │   Supabase   │
                        │  (table 23)  │
                        └──────────────┘
```

## Layer Stack

### Client Layer
- **Framework:** React Native 0.81.5 (Expo 54)
- **State:** Redux Toolkit
- **Network:** Axios with a 30 s timeout (`EXPO_PUBLIC_API_TIMEOUT`)
- **Storage:** SQLite (offline queue, offline responses, cache, chat history)
- **Other:** 18+ age gate on first launch (`src/components/AgeGate.js`); light/dark theme saved in AsyncStorage (`src/theme/ThemeContext.js`)

### Backend Layer
- **Runtime:** Node.js >= 18.17.0
- **Framework:** Express.js
- **Deployment:** Render (free tier)
- **Architecture:** No database of its own. Reads `23_router-model-ranking` from Supabase. Keeps in-memory state: the ranking cache, 429 cooldowns (`rate-limiting/exhaustion.js`) and per-IP counters.

### Data Layer
- **Query Queue:** SQLite on device
- **Response Cache:** SQLite with 7-day TTL
- **Rate State:** In-memory (per backend instance)

## Data Flow

**Online Query:**
1. User input → Validation
2. Cache lookup (FNV-1a hash of the normalized query), skipped for time-sensitive queries
3. Cache hit → Immediate response
4. Cache miss → API: region block, optional token check, per-IP limit, validation, classification
5. API tries the top 10 models from `23_router-model-ranking` in rank order; the category does not choose the model
6. Response → Save cache (except news and financial answers) → Display

**Offline Query:**
1. User input → Validation
2. On a network-level failure only: SQLite save (offline_queue); 4xx and 5xx errors are shown instead
3. Display "saved" badge
4. On network restore → Auto-detect
5. Batch POST to /api/queue/sync
6. A failed entry stays pending and is retried at the next sync; after 3 failed attempts or a permanent error it is marked `failed`
7. Save responses → Update DB → Display

**Sleeping server:** the app sends a health check first. If there is no answer within 3 s it shows "Waiting for the server to wake up… (m:ss)" and waits up to 90 s (`src/services/ServerWake.js`, `src/components/ServerStatusBanner.js`).

## Model Selection

The API reads the top 10 models from `23_router-model-ranking` (cached 5 minutes) and tries them in rank order (`justask/api/src/failover/failover.js`). The query category (financial_analysis, creative, business_news, general_knowledge) is logged and returned, but does not choose the model.

## Rate Limits

- Per provider, global: Gemini 60 req/min, Groq 30 req/min, OpenRouter 100 req/min
- A model that hits a limit is skipped; the next ranked model is tried

## Offline Support

- Max queue: 10 queries (config)
- Sync trigger: Network restoration
- Retry: at each sync; `failed` after 3 attempts
- Data persistence: Device-local only

## Caching Strategy

- Key: FNV-1a hash of the normalized query (trimmed, spaces collapsed, lowercased)
- Never cached: time-sensitive queries (today, latest, news, price, stock, weather and similar words) and the `business_news` and `financial_analysis` categories
- TTL: 7 days (config: EXPO_PUBLIC_CACHE_TTL_DAYS)
- Size limit: 50 MB (config: EXPO_PUBLIC_CACHE_SIZE_LIMIT_MB)
- Eviction: Oldest entries deleted when limit exceeded

## Privacy Model

- ✅ Queries stored locally (SQLite)
- ✅ Cache stored locally (7 days, auto-expires)
- ✅ No cloud sync
- ✅ No analytics
- ✅ No user tracking
- ✅ Backend keeps no query history (in-memory counters and caches only)

## Security

- HTTPS: Render-managed SSL
- API Keys: Render environment variables (server-side)
- Region block: HTTP 451 for the EU, EEA, UK and Switzerland
- Optional shared token: `API_AUTH_TOKEN` on the server, `EXPO_PUBLIC_API_TOKEN` in the app
- Input validation: length 1-2000; rejects HTML script/iframe tags and event-handler attributes
- No hardcoded secrets in APK
