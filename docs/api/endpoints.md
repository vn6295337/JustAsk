# API Reference

Base URL: `https://justask-api.onrender.com`

---

## Health Check

```
GET /api/health
```

Response: `{"status": "ok"}` (200) or error (500)

---

## Query

```
POST /api/query
{"query": "What is AI?"}
```

**Classification** (`classification/classifier.js`, keywords in `config/constants.js`), checked in this order:

| Category | Keywords |
|----------|----------|
| financial_analysis | stock, investment, portfolio, financial, market, trading, crypto, bitcoin, ethereum, forex, bonds, etf, dividend, roi, profit, loss, revenue, earnings |
| creative | poem, story, creative, compose, create, author, fiction, narrative |
| business_news | news, latest, today, current, breaking, headline, trending |
| general_knowledge | anything else |

The category does not choose the model. The API tries the top 10 models from `23_router-model-ranking` in rank order (`failover/failover.js`). The category is returned, and the app uses it to skip caching news and financial answers.

**Response:**
```json
{
  "response": "...",
  "llm_used": "groq",
  "model_name": "...",
  "model_rank": 1,
  "selection_score": 0.82,
  "category": "general_knowledge",
  "response_time": 4250,
  "confidence": 0.3,
  "failover_count": 0
}
```

`llm_used` is the provider: `gemini`, `groq` or `openrouter`.

**Status Codes:**
- 200: Success
- 400: Invalid input: missing, not a string, empty, over 2,000 characters, or HTML script/iframe tags or event-handler attributes (`middleware/validate.js`)
- 401: Missing or wrong token, only when `API_AUTH_TOKEN` is set (`middleware/auth.js`)
- 429: Per-IP limit hit (`Retry-After` header), or every provider is rate limited
- 451: Request from a blocked region (`code: "REGION_BLOCKED"`, `middleware/regionBlock.js`)
- 500: All models failed
- 503: Region lookup unavailable

**Rate Limits:**
- Per IP (`config.js`): 30 requests/min for `/api/query`, 4/min for `/api/queue/sync` (`RATE_LIMIT_QUERY_PER_MIN`, `RATE_LIMIT_SYNC_PER_MIN`)
- Per provider, global (`config/constants.js` `RATE_LIMITS`): Gemini 60/min, Groq 30/min, OpenRouter 100/min
- Failover: the ranked chain from table 23; a model that returned 429 is skipped until its limit resets

**Timeouts:** 12 s for Gemini and 10 s for Groq and OpenRouter, per model call (`RESPONSE_TIMEOUTS`). The app waits up to 30 s per request (`app.config.js`).

---

## Queue Sync (Batch)

```
POST /api/queue/sync
{
  "queries": [
    {"id": 1, "query": "Question 1"},
    {"id": 2, "query": "Question 2"}
  ]
}
```

**Response:**
```json
{
  "responses": [
    {"id": 1, "query": "Question 1", "success": true, "response": "...", "llm_used": "groq", "category": "general_knowledge", "response_time": 4250},
    {"id": 2, "query": "Question 2", "success": false, "retryable": true, "deferred": true, "response_time": 0}
  ],
  "synced": 1,
  "failed": 1,
  "response_time": 9000
}
```

Failed items carry `retryable`, `permanent` or `deferred` flags; `deferred` means the item was not started.

**Limits:** at most 20 queries per batch, a 20-second time budget, one sync at a time (a second sync gets 429 with `Retry-After: 10`). Same region, token and per-IP checks as `/api/query`.

**Status Codes:** 200, 400 (invalid batch), 401, 429, 451, 500

---

## Examples

**cURL:**
```bash
curl -X POST https://justask-api.onrender.com/api/query \
  -H "Content-Type: application/json" \
  -d '{"query": "What is AI?"}'
```

**JavaScript:**
```javascript
const response = await fetch('https://justask-api.onrender.com/api/query', {
  method: 'POST',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({query: 'What is AI?'})
});
const data = await response.json();
console.log(data);
```

**Python:**
```python
import requests
response = requests.post('https://justask-api.onrender.com/api/query',
  json={'query': 'What is AI?'})
print(response.json())
```

---

## Providers

Models are not fixed. The API reads them from `23_router-model-ranking` at runtime, across Gemini, Groq and OpenRouter. If the ranking cannot be read, it falls back to Gemma models found at startup (`routing/lastResort.js`).

---

## Response Times

| Scenario | Time | Notes |
|----------|------|-------|
| Cold start (Render wake) | ~15s | First request |
| Gemini | 4-6s | With search |
| Groq | 2-4s | Fast |
| OpenRouter | 5-10s | Varies |

---

## Troubleshooting

| Error | Cause | Solution |
|-------|-------|----------|
| Rate limited (429) | Too many requests | Wait 1-2 min, retry with backoff |
| All unavailable (500) | All providers down | Retry after 5-10 min |
| Timeout | Network/backend slow | Increase timeout, retry |
| Invalid query (400) | Empty or >2000 chars | Validate input before sending |

---

## Retry Strategy

The app has no fixed retry schedule. Questions that fail while offline wait in the offline queue and are sent through `/api/queue/sync`.
