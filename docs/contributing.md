# Contributing

## Setup

```bash
# Backend
cd justask/api
npm install          # also downloads the geo database to geo/ (needed to start)
                     # offline: SKIP_GEO_FETCH=1 npm install, then npm run geo:fetch when online
export SUPABASE_URL=...
export SUPABASE_KEY=...
# NODE_ENV defaults to production, which needs real provider keys:
export GEMINI_API_KEY=... GROQ_API_KEY=... OPENROUTER_API_KEY=...
# or export NODE_ENV=development to use placeholder keys (provider calls will fail)
npm start

# Frontend
cd justask/app
npm install
npx expo start
```

## Code Style

- **Backend:** Node.js, express conventions
- **Frontend:** React/React Native patterns, Redux
- **Format:** Use existing code as reference
- **Comments:** Only for complex logic

## Testing

**Backend:**
```bash
cd justask/api
npm test
```

**App unit tests:**
```bash
cd justask/app
npm test             # jest, tests in src/__tests__/
```

**Router:**
```bash
cd justask-router/selector-service
npm test
```

**Manual app tests:** See [e2e.md](./e2e.md), [stress.md](./stress.md), [security.md](./security.md)

## Git Workflow

1. Create branch: `git checkout -b feature/description`
2. Commit changes: `git commit -m "Brief description"`
3. Push: `git push origin feature/description`
4. Create PR with description

## PR Checklist

- [ ] Code tested
- [ ] No console errors/warnings
- [ ] Documentation updated
- [ ] No secrets committed

## Reporting Issues

GitHub Issues: https://github.com/vn6295337/JustAsk/issues

Include:
- Reproduction steps
- Expected vs actual
- Environment (OS, version)
- Relevant code/logs

## Feature Requests

GitHub Issues: https://github.com/vn6295337/JustAsk/issues (Discussions are not enabled)

Describe:
- Use case
- Why needed
- Alternative approaches
