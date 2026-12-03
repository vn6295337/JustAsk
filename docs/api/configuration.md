# Configuration

## Environment Variables

**File:** `.env` (root of justask/app, not committed)

| Variable | Default | Description |
|----------|---------|-------------|
| `EXPO_PUBLIC_BACKEND_URL` | https://justask-api.onrender.com | Backend API endpoint |
| `EXPO_PUBLIC_API_TIMEOUT` | 30000 | Request timeout (ms) |
| `EXPO_PUBLIC_CACHE_TTL_DAYS` | 7 | Cache expiration (days) |
| `EXPO_PUBLIC_CACHE_SIZE_LIMIT_MB` | 50 | Max cache size (MB) |
| `EXPO_PUBLIC_OFFLINE_QUEUE_MAX_SIZE` | 10 | Max pending queries |
| `EXPO_PUBLIC_APP_VERSION` | 1.0.0 | App version |
| `EXPO_PUBLIC_API_TOKEN` | (empty) | Shared token sent to the API when its `API_AUTH_TOKEN` is set |
| `EXPO_PUBLIC_DEBUG` | false | Read into the config but not used by the app |

## App Configuration

**File:** `justask/app/app.config.js`

| Key | Value |
|-----|-------|
| Name | JustAsk |
| Version | 1.0.0 |
| Package | com.justask.app |
| Permissions | INTERNET, ACCESS_NETWORK_STATE |

## Backend Configuration

**Rates (per provider, global):**
- Gemini: 60 req/min
- Groq: 30 req/min
- OpenRouter: 100 req/min

**Keywords (classification):**
```
financial (checked first): ["stock", "investment", "portfolio", "financial", "market", "trading", "crypto", "bitcoin", "ethereum", "forex", "bonds", "etf", "dividend", "roi", "profit", "loss", "revenue", "earnings"]
creative: ["poem", "story", "creative", "compose", "create", "author", "fiction", "narrative"]
news: ["news", "latest", "today", "current", "breaking", "headline", "trending"]
default: general_knowledge
```

**Failover:** the top 10 models from `23_router-model-ranking`, in rank order (`failover/failover.js`). The category does not choose the model.

## Database Schema

The app's on-device tables: [schema.md](./schema.md). Supabase tables: [database-map.md](../database-map.md).
