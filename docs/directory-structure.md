# JustAsk Directory Structure

```
JustAsk/
├── .github/                    # GitHub configuration
│   ├── ISSUE_TEMPLATE/         # Bug reports, feature requests
│   └── workflows/              # 7 workflows: 3 daily registry pipelines, 3 manual registry deploys, nightly AA refresh
│
├── docs/                       # All documentation
│   ├── api/                    # API endpoints, schema, deployment
│   ├── app/                    # Mobile app architecture
│   ├── registry/               # Data pipeline docs
│   ├── router/                 # AA refresh test results
│   ├── audit/                  # 2026-11-02 audit, one file per package
│   ├── executive_briefings/    # Session briefings and handoffs
│   └── archive/router/         # Retired router server docs (historical)
│
├── database/                   # Supabase migrations (database/applied/*.sql)
│
├── justask/                    # Core product
│   ├── api/                    # Backend API (Node.js/Express)
│   └── app/                    # Mobile app (React Native/Expo)
│
├── justask-dashboard/          # Analytics dashboard (React/Vite)
│
├── justask-registry/           # Data pipelines (Python)
│   ├── config/                 # Pipeline configurations
│   ├── outputs/                # Pipeline outputs (JSON)
│   ├── src/pipelines/          # Google, Groq, OpenRouter pipelines
│   └── tests/                  # Unit and integration tests
│
├── justask-router/             # Ranking scripts and benchmark refresh
│   └── selector-service/       # Server retired; scripts/ below
│       ├── scripts/db/         # Ranking and rate-limit scripts (manual), AA refresh (CI), table SQL
│       ├── scripts/debug/      # 4 AA mapping and metrics checks
│       └── scripts/validate/   # 3 checks: AA API, intelligence parsing, scoring
│
├── vercel.json                 # Vercel build for the dashboard
├── README.md
└── BUSINESS_README.md
```

## Services

| Service | Directory | Tech Stack | Hosted On |
|---------|-----------|------------|-----------|
| API | `justask/api` | Node.js, Express | Render |
| Mobile App | `justask/app` | React Native, Expo | Built with EAS (`eas.json`); not distributed |
| Dashboard | `justask-dashboard` | React, Vite | Vercel |
| Router scripts | `justask-router/selector-service/scripts/db` | Node.js, Python | By hand / GitHub Actions (server on Render, not called since #17) |
| Registry | `justask-registry` | Python | GitHub Actions |

## Database

The registry, the router scripts, the dashboard and the API use a shared **Supabase** PostgreSQL database; the API reads only the ranking table. The app does not use it.
