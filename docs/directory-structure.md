# JustAsk Directory Structure

```
JustAsk/
├── .github/                    # GitHub configuration
│   ├── ISSUE_TEMPLATE/         # Bug reports, feature requests
│   └── workflows/              # CI/CD pipelines
│
├── docs/                       # All documentation
│   ├── api/                    # API endpoints, schema, deployment
│   ├── app/                    # Mobile app architecture
│   ├── registry/               # Data pipeline docs
│   ├── router/                 # AA refresh test results
│   └── archive/router/         # Retired router server docs (historical)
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
└── justask-router/             # Ranking scripts and benchmark refresh
    └── selector-service/       # scripts/db: ranking (manual), AA refresh (CI); server retired
```

## Services

| Service | Directory | Tech Stack | Hosted On |
|---------|-----------|------------|-----------|
| API | `justask/api` | Node.js, Express | Render |
| Mobile App | `justask/app` | React Native, Expo | Expo Go |
| Dashboard | `justask-dashboard` | React, Vite | Vercel |
| Router scripts | `justask-router/selector-service/scripts/db` | Node.js, Python | By hand / GitHub Actions (server on Render, not called since #17) |
| Registry | `justask-registry` | Python | GitHub Actions |

## Database

All services connect to a shared **Supabase** PostgreSQL database.
