# Database Security (Supabase RLS)

**Last Updated:** 2026-12-02. Source of truth: [database-map.md](../database-map.md#who-can-write) and the migrations in [database/applied/](../../database/applied/).

## Access by Login

| Login | Used by | Access |
|------|---------|--------|
| `anon`, `authenticated` | Dashboard, API, router | Read-only on tables 11, 20–23 and 30. No access to `10_free-models-staging`. No writes. |
| `pipeline_writer` | CI pipelines (registry, AA refresh) | Write tables 10, 11, 20, 21, 22 |
| `service_role` | Ranking scripts (manual) | Write tables 22, 23 |
| `postgres` (via `pg_cron`) | Nightly analytics job | Write table 30 |

All tables are in schema `justask`. Names start with a digit, so SQL must quote them: `justask."11_free-models-live"`.

## Migrations That Set This Up

| Migration | Effect |
|---|---|
| `2026-11-10_01_remove-public-write-access.sql` | Revoked all public-role writes; read-only grants on active tables; dropped anon write policies |
| `2026-11-10_02_pipeline-writer-grants.sql` | Let `pipeline_writer` write the mapping and benchmark tables, so CI no longer needs `postgres` |
| `2026-11-10_04_justask-schema.sql` | Moved tables to schema `justask` with numbered names |
| `2026-11-11_09_staging-private.sql` | Removed public read on `10_free-models-staging` |

The first three migrations use the pre-2026-11 names (`public.ai_models_main`, `ims."30_rate_limits"` and so on); migration 04 maps them to the current names.

## Environment Variables

Pipeline scripts require:
```bash
PIPELINE_SUPABASE_URL=postgresql://pipeline_writer:PASSWORD@db.PROJECT.supabase.co:5432/postgres
```

Add to:
- `.env.local` for local development
- GitHub Actions secrets for CI/CD

## Verification

```sql
-- RLS enabled on the justask tables
SELECT tablename, rowsecurity FROM pg_tables
WHERE schemaname = 'justask';

-- Policies
SELECT tablename, policyname, roles, cmd FROM pg_policies
WHERE schemaname = 'justask';

-- Table grants for the public roles and pipeline_writer
SELECT table_name, grantee, privilege_type
FROM information_schema.role_table_grants
WHERE table_schema = 'justask'
  AND grantee IN ('anon', 'authenticated', 'pipeline_writer')
ORDER BY table_name, grantee;
```

The live database has not been checked against this page since 2026-11-12 (review finding H3, live RLS check, is still open).
