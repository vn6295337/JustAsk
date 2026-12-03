# JustAsk - Dependencies

**Last Updated**: 2026-12-03

Versions are copied from each package's `package.json` or `requirements.txt`. Check those files for the current values.

---

## justask/api

**Location**: `justask/api/package.json`. Engines: Node.js `>=18.17.0`, npm `>=9.6.0`. Versions are pinned exactly.

**Dependencies (11):**

| Package | Version |
|---|---|
| `@google/generative-ai` | 0.3.0 |
| `@supabase/supabase-js` | 2.38.4 |
| `axios` | 1.6.5 |
| `cors` | 2.8.5 |
| `dotenv` | 16.3.1 |
| `express` | 4.18.2 |
| `express-rate-limit` | 6.10.0 |
| `groq-sdk` | 0.5.0 |
| `helmet` | 7.1.0 |
| `maxmind` | 5.0.8 |
| `morgan` | 1.10.0 |

`express-rate-limit` is listed but never imported; per-IP limits use the custom `ipRateLimit` in `src/rate-limiting/limiter.js`.

**Dev dependencies (4):**

| Package | Version |
|---|---|
| `eslint` | 8.54.0 |
| `jest` | 29.7.0 |
| `nodemon` | 3.0.2 |
| `supertest` | 6.3.3 |

---

## justask/app

**Location**: `justask/app/package.json`. Engines: Node.js `>=18.17.0`, npm `>=9.6.0`. The app has no Supabase client.

**Dependencies (14):**

| Package | Version |
|---|---|
| `@react-native-async-storage/async-storage` | 2.2.0 |
| `@react-native-community/netinfo` | 11.4.1 |
| `@react-navigation/bottom-tabs` | ^6.5.11 |
| `@react-navigation/native` | ^6.1.9 |
| `@reduxjs/toolkit` | ^2.5.0 |
| `axios` | ^1.6.5 |
| `dotenv` | ^17.2.3 |
| `expo` | ~54.0.0 |
| `expo-sqlite` | ~16.0.10 |
| `react` | 19.1.0 |
| `react-native` | 0.81.5 |
| `react-native-safe-area-context` | ~5.6.0 |
| `react-native-screens` | ~4.16.0 |
| `react-redux` | ^9.2.0 |

**Dev dependencies (6):**

| Package | Version |
|---|---|
| `@babel/core` | ^7.23.0 |
| `@babel/preset-env` | ^7.23.0 |
| `@babel/preset-react` | ^7.22.0 |
| `eslint` | ^8.54.0 |
| `eslint-config-expo` | ~10.0.0 |
| `jest` | ^29.7.0 |

---

## justask-registry

**Location**: `justask-registry/requirements.txt` (one file for all three pipelines). The workflows use Python 3.11.

**Packages (8):**

```
requests>=2.31.0
psycopg2-binary>=2.9.9
python-dotenv>=1.0.0
selenium>=4.15.0
webdriver-manager>=4.0.1
beautifulsoup4>=4.12.0
lxml>=4.9.0
huggingface_hub>=0.20.0
```

---

## justask-dashboard

**Location**: `justask-dashboard/package.json`. Engines: Node.js `>=18.0.0`.

**Dependencies (55):** 27 `@radix-ui/react-*` packages, plus:

| Package | Version |
|---|---|
| `@hookform/resolvers` | ^3.9.0 |
| `@supabase/supabase-js` | ^2.57.2 |
| `@tanstack/react-query` | ^5.56.2 |
| `@vercel/analytics` | ^1.5.0 |
| `chart.js` | ^4.5.0 |
| `chartjs-adapter-date-fns` | ^3.0.0 |
| `class-variance-authority` | ^0.7.1 |
| `clsx` | ^2.1.1 |
| `cmdk` | ^1.0.0 |
| `date-fns` | ^3.6.0 |
| `embla-carousel-react` | ^8.3.0 |
| `input-otp` | ^1.2.4 |
| `jszip` | ^3.10.1 |
| `lucide-react` | ^0.462.0 |
| `next-themes` | ^0.3.0 |
| `react` | ^18.3.1 |
| `react-chartjs-2` | ^5.3.0 |
| `react-day-picker` | ^8.10.1 |
| `react-dom` | ^18.3.1 |
| `react-hook-form` | ^7.53.0 |
| `react-resizable-panels` | ^2.1.3 |
| `react-router-dom` | ^6.26.2 |
| `recharts` | ^2.12.7 |
| `sonner` | ^1.5.0 |
| `tailwind-merge` | ^2.5.2 |
| `tailwindcss-animate` | ^1.0.7 |
| `vaul` | ^0.9.3 |
| `zod` | ^3.23.8 |

**Dev dependencies (18):**

| Package | Version |
|---|---|
| `@eslint/js` | ^9.9.0 |
| `@tailwindcss/typography` | ^0.5.15 |
| `@types/node` | ^22.5.5 |
| `@types/react` | ^18.3.3 |
| `@types/react-dom` | ^18.3.0 |
| `@vitejs/plugin-react-swc` | ^3.5.0 |
| `autoprefixer` | ^10.4.20 |
| `eslint` | ^9.9.0 |
| `eslint-plugin-react-hooks` | ^5.1.0-rc.0 |
| `eslint-plugin-react-refresh` | ^0.4.9 |
| `gh-pages` | ^6.3.0 |
| `globals` | ^15.9.0 |
| `lovable-tagger` | ^1.1.7 |
| `postcss` | ^8.4.47 |
| `tailwindcss` | ^3.4.11 |
| `typescript` | ^5.5.3 |
| `typescript-eslint` | ^8.0.1 |
| `vite` | ^5.4.1 |

---

## justask-router

> The ranking and AA refresh scripts are still used. The Express server is no longer called by the API (since #17).

**Location**: `justask-router/selector-service/package.json`. Engines: Node.js `>=18.17.0`, npm `>=9.6.0`.

**Dependencies (6):**

| Package | Version |
|---|---|
| `@supabase/supabase-js` | ^2.39.0 |
| `cors` | ^2.8.5 |
| `dotenv` | ^16.3.1 |
| `express` | ^4.18.2 |
| `helmet` | ^7.1.0 |
| `morgan` | ^1.10.0 |

**Dev dependencies (3):**

| Package | Version |
|---|---|
| `eslint` | ^8.54.0 |
| `jest` | ^29.7.0 |
| `supertest` | ^6.3.3 |

The AA refresh script is Python and runs in GitHub Actions.

---

## Environment Variables

```bash
# justask/api (Render)
SUPABASE_URL, SUPABASE_KEY
GEMINI_API_KEY, GROQ_API_KEY, OPENROUTER_API_KEY_2 or OPENROUTER_API_KEY
# optional: API_AUTH_TOKEN, CORS_ORIGINS, RATE_LIMIT_QUERY_PER_MIN, RATE_LIMIT_SYNC_PER_MIN, LOG_LEVEL

# justask-dashboard (Vercel)
VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY

# GitHub Actions secrets (registry pipelines and AA refresh)
PIPELINE_SUPABASE_URL, GEMINI_API_KEY, GROQ_API_KEY, OPENROUTER_API_KEY, HUGGINGFACE_API_KEY, ARTIFICIALANALYSIS_API_KEY
```

### Providers

- Model calls: Google Gemini, Groq, OpenRouter
- Registry metadata: HuggingFace Hub (licenses), Artificial Analysis (benchmarks)

---

## Supabase Use

The registry, the router scripts, the dashboard and the API use Supabase. The app does not.

---

## Installation Quick Reference

```bash
cd justask/api && npm install
cd justask/app && npm install && npx expo start
cd justask-registry && python3 -m venv venv && source venv/bin/activate && pip install -r requirements.txt
cd justask-dashboard && npm install
cd justask-router/selector-service && npm install
```

---

**Repository**: https://github.com/vn6295337/JustAsk

