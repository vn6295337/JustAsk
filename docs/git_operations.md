# Git Operations

## Repository

**Main repository:** https://github.com/vn6295337/JustAsk.git

---

## Workflow

1. Clone `JustAsk` repo
2. Make changes in appropriate subdirectory
3. Commit and push to `main`
4. Deployments happen automatically:
   - Dashboard → Vercel
   - API → Render.com (the router service is also on Render, but the API no longer calls it)
   - Registry pipelines and the AA refresh → GitHub Actions, not on push: the AA refresh and the Google pipeline run daily at 00:00 UTC, Groq runs after Google, and OpenRouter after Groq (`workflow_run`); the registry deploys run by hand (`workflow_dispatch`)

---

## Branch Strategy

- `main` - Production branch; the API (Render) and dashboard (Vercel) deploy on push
- Feature branches as needed

---

## Local Development

```bash
# Clone
git clone https://github.com/vn6295337/JustAsk.git
cd JustAsk

# Work on specific component
cd justask-dashboard  # Dashboard
cd justask/api        # Backend API
cd justask/app        # Mobile app
cd justask-router     # Ranking scripts, AA refresh (server unused)
cd justask-registry   # Data pipelines
```
