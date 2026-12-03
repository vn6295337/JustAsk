# JustAsk Documentation Index

**Organized by topic for easy navigation.**

> Many docs predate the 2026-11 changes: the router merged into the API (#17), the `ims` schema dropped (#8), and the Europe block and age gate added (#9). Docs marked *(outdated)* still describe the old design. Current: [architecture.md](./architecture.md), [database-map.md](./database-map.md), [database-tables.md](./database-tables.md), [integrations.md](./integrations.md), [app/app-how-it-works.md](./app/app-how-it-works.md), [registry/security.md](./registry/security.md).

---

## Navigation

**Start here:** [README.md](../README.md)

**Then choose path:**
- [Overview](#overview) - What JustAsk is
- [Getting Started](#getting-started) - New users
- [Development](#development) - Developers
- [Architecture](#architecture) - System design
- [API](#api) - Endpoint reference
- [Database](#database) - Data model
- [Registry](#registry) - Model discovery pipelines
- [Router](#router) - Ranking scripts; archived router server docs
- [Testing](#testing) - Test guides
- [Deployment](#deployment) - Build & release
- [Operations](#operations) - Config & troubleshooting

---

## Overview
*Product, business case*

- [overview.md](./overview.md) - Platform overview *(outdated: lists the router as a separate service)*
- [product-spec.md](./product-spec.md) - Product spec draft (2026-11-07)
- [business.md](./business.md) - Why JustAsk was built *(outdated: router)*
- [pitch.md](./pitch.md) - Enterprise AI orchestration investment pitch

---

## Getting Started
*User installation and quick start*

- [installation.md](./installation.md) - Install APK, first run, features
- [quick-start.md](./quick-start.md) - APK build and release checklist

---

## Development
*Setup, contribution, code style*

- [contributing.md](./contributing.md) - Setup, git workflow, PR checklist
- [git_operations.md](./git_operations.md) - Git operations
- [dependencies.md](./dependencies.md) - Dependencies across packages *(outdated: router)*
- [directory-structure.md](./directory-structure.md) - Repository layout *(outdated: router)*

---

## Architecture
*System design, data flows*

- [architecture.md](./architecture.md) - Platform architecture
- [app/system-overview.md](./app/system-overview.md) - System layers, data flows, routing *(outdated: category-based provider routing)*
- [app/app-how-it-works.md](./app/app-how-it-works.md) - Mobile app architecture and flow
- [integrations.md](./integrations.md) - How the modules connect

---

## API
*Endpoint reference, examples*

- [api/endpoints.md](./api/endpoints.md) - Endpoints, request/response, examples *(outdated: category-based routing, Gemini 1.5 and Mixtral models)*

---

## Database
*Schema, tables, lifecycle*

- [database-map.md](./database-map.md) - Current tables (schema `justask`), groups, who writes them
- [database-tables.md](./database-tables.md) - Plain-English reference for the main tables
- [api/schema.md](./api/schema.md) - The app's on-device SQLite tables (not Supabase)
- [registry/security.md](./registry/security.md) - Row Level Security

---

## Registry
*Model discovery pipelines (Google, Groq, OpenRouter)*

- [registry/architecture.md](./registry/architecture.md) - Pipeline architecture *(outdated: `working_version` and `ai_models_main` table names)*

---

## Router
*`justask-router` package: the ranking script and AA metrics refresh are still used. Its server is no longer called by the API (since #17).*

- [router/aa-refresh-offline-tests.md](./router/aa-refresh-offline-tests.md) - AA metrics refresh: offline test results

**Archived router server docs (historical):** [archive/router/README.md](./archive/router/README.md) - what changed and where the current docs are. Files: [01 overview](./archive/router/01_project_overview.md), [02 getting started](./archive/router/02_getting_started.md), [03 architecture](./archive/router/03_architecture.md), [04 database schema](./archive/router/04_database_schema.md), [05 testing](./archive/router/05_testing_strategy.md), [06 configuration](./archive/router/06_configuration.md), [07 API reference](./archive/router/07_api_reference.md), [08 migration history](./archive/router/08_migration_history.md), [09 selection algorithm](./archive/router/09_selection_algorithm.md), [10 operations](./archive/router/10_operations.md)

---

## Testing
*Test guides for all phases*

- [e2e.md](./e2e.md) - 15 E2E scenarios
- [stress.md](./stress.md) - 10 stress tests
- [security.md](./security.md) - 10 security tests
- [accessibility.md](./accessibility.md) - 12 accessibility tests
- [integration-testing-plan.md](./integration-testing-plan.md) - Platform integration testing plan *(outdated: router, `ims` schema)*

---

## Deployment
*Backend & APK build, release*

- [deployment.md](./deployment.md) - Where each service deploys, environment variables *(outdated: router service section)*
- [api/backend.md](./api/backend.md) - Backend deployment to Render
- [api/apk-build.md](./api/apk-build.md) - Detailed build steps
- [api/apk-release.md](./api/apk-release.md) - GitHub release, version control

---

## Operations
*Configuration, troubleshooting*

- [api/configuration.md](./api/configuration.md) - Environment variables, rates
- [api/troubleshooting.md](./api/troubleshooting.md) - Installation, runtime, offline issues
- [AI-Projects-Archive-and-Recovery.md](./AI-Projects-Archive-and-Recovery.md) - Sibling AI projects: remotes, HEADs, and how to restore them
- [audit/README.md](./audit/README.md) - 2026-11-02 codebase audit: findings by package, priorities, status

---

## Quick References

| Task | Document |
|------|----------|
| Install app | [installation.md](./installation.md) |
| Set up dev | [contributing.md](./contributing.md) |
| Understand system | [app/system-overview.md](./app/system-overview.md) |
| Call API | [api/endpoints.md](./api/endpoints.md) |
| View database | [database-map.md](./database-map.md) |
| Test app | [Testing](#testing) |
| Deploy backend | [api/backend.md](./api/backend.md) |
| Build APK | [api/apk-build.md](./api/apk-build.md) |
| Configure | [api/configuration.md](./api/configuration.md) |
| Fix issues | [api/troubleshooting.md](./api/troubleshooting.md) |
| Recover an archived project | [AI-Projects-Archive-and-Recovery.md](./AI-Projects-Archive-and-Recovery.md) |

---

## File Organization

```
docs/
├── index.md                      (this file - navigation)
├── overview.md, product-spec.md, business.md, pitch.md
├── installation.md, quick-start.md
├── contributing.md, git_operations.md, dependencies.md, directory-structure.md
├── architecture.md, integrations.md
├── database-map.md, database-tables.md
├── e2e.md, stress.md, security.md, accessibility.md, integration-testing-plan.md
├── deployment.md
├── AI-Projects-Archive-and-Recovery.md
├── api/        (endpoints, schema, backend, apk-build, apk-release, configuration, troubleshooting)
├── app/        (system-overview, app-how-it-works)
├── audit/      (2026-11-02 audit, one file per package)
├── executive_briefings/  (session briefings and handoffs)
├── registry/   (architecture, security)
├── router/     (aa-refresh-offline-tests)
└── archive/router/  (retired router server docs, 01-10)
```
