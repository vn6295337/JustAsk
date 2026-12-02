# Archive: justask-router server docs

These 10 docs describe the justask-router **server** (Express, port 3001, `/best-models` and `/select-model`), the pre-2026-11 tables (`public.working_version`, `ims.*`) and the 5-factor formula. They are kept for history and are not current.

## What changed

- **#17 (2026-11-12):** the router merged into the API. The API reads `justask."23_router-model-ranking"` directly; it no longer calls the router server. This settles the "Pending owner decision" in `01_project_overview.md`.
- **#7, #8 (2026-11-10/11):** tables moved to schema `justask` with numbered names; the `ims` schema was dropped.
- **#17:** the ranking formula changed to 4 factors (intelligence 47%, free-limit room 33%, geography 13%, license 7%); speed was removed.
- **#24 (2026-11-14):** the ranking script scores only models whose table 21 status is `linked` or `linked_effort_unknown`.

## Current docs

- System design: [architecture.md](../../architecture.md)
- Connections, credentials and env vars: [integrations.md](../../integrations.md)
- Tables: [database-map.md](../../database-map.md), [database-tables.md](../../database-tables.md)
- AA refresh tests (still current): [router/aa-refresh-offline-tests.md](../../router/aa-refresh-offline-tests.md)

The `justask-router` package itself is still used for its scripts: `scripts/db/populate_model_selection_score.js` (ranking, by hand) and `scripts/db/refresh_aa_performance_metrics.py` (nightly CI).
