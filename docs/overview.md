# JustAsk Platform Overview

**Just ask. No signup. Forever free.**

A free AI assistant platform that routes user queries to the best available AI model automatically.

---

## Architecture

| Service | Purpose | Tech | Hosting |
|---------|---------|------|---------|
| **justask-api** | Backend API, failover logic | Node.js/Express | Render |
| **justask-app** | Mobile app | React Native/Expo | Expo Go |
| **justask-dashboard** | Analytics visualization | React/Vite | Vercel |
| **justask-router** | Ranking scripts (manual) and nightly benchmark refresh; its server is no longer called by the API (#17) | Node.js, Python | By hand / GitHub Actions |
| **justask-registry** | Data pipelines (Google, Groq, OpenRouter) | Python | GitHub Actions |

---

## How It Works

1. User sends query via mobile app (adults only; an 18+ gate opens the app)
2. API blocks the EU, EEA, UK and Switzerland (HTTP 451), then classifies the query (the category is logged and returned; it does not change which model answers)
3. API reads the top 10 models from the ranking table in Supabase (cached 5 minutes)
4. The ranking is built by hand with a script, from 4 factors:
   - Intelligence (47%)
   - Free-limit room (33%)
   - Geography (13%)
   - License (7%)
5. API tries models in rank order, skipping any that recently hit their limit
6. Response returned to user

---

## Database

- **Supabase** PostgreSQL, used by the registry, the ranking scripts, the dashboard and the API (the API reads only the ranking table). The app does not use it.
- Schema `justask`: model lists (staging and live), benchmark scores, model-to-benchmark map, rate limits, ranking, analytics. See [database-map.md](./database-map.md).

---

## Production URLs

| Service | URL |
|---------|-----|
| Dashboard | https://justask-dashboard.vercel.app/ |
| API | https://justask-api.onrender.com |
| Router (not used by the API since #17) | https://justask-router.onrender.com |

---

## Running the Mobile App

Start the Expo development server with tunnel mode:

```bash
cd justask/app
npx expo start --tunnel
```

Scan the QR code with **Expo Go** app ([Android](https://play.google.com/store/apps/details?id=host.exp.exponent) | [iOS](https://apps.apple.com/app/expo-go/id982107779)).
