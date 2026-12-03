# Handoff: JustAsk release blockers (C1, H1, H2 done; C2 pending decision)

- Source session: 1a1b9ba0-8843-4995-a59f-07ca892a21b2
- Transcript: not available (the file /home/vn6295337/.claude/projects/-home-vn6295337-JustAsk/1a1b9ba0-8843-4995-a59f-07ca892a21b2.jsonl no longer exists as of 2026-12-01). This handoff must stand alone.
- Project directory: /home/vn6295337/JustAsk (GitHub vn6295337/JustAsk, default branch main)
- Period: 2026-11-11 to 2026-11-14 (IST), plus a follow-up session 2026-12-01 to 2026-12-02 (docs review, dashboard fixes, last-resort models, PR #11 merged). State below is as of 2026-12-02, main at ca1fe2c.
- Status: In Progress
- Accompanies: /home/vn6295337/JustAsk/docs/executive_briefings/001_justask-release-blockers-c1-h1-h2.md

## Goal

- Walk the user through an earlier architecture review of JustAsk (findings C1, C2, H1 to H4, M1 to M4), one topic at a time, in simple English, with one decision per message.
- Make the app safe and reliable enough to share with recruiters.
- Skill in use: /ai-solution-architect. Global user rules: American English, concise, bullets, one topic at a time, wait for confirmation before moving on.

## Current state of artifacts

- /home/vn6295337/JustAsk/justask/api/src/middleware/regionBlock.js: region block (HTTP 451) on /api/query and /api/queue/sync. Blocks 42 ISO codes: the EU-27, IS, LI, NO, GB, CH, AX, GF, GP, MQ, RE, YT, MF, JE, GG, IM. Unknown country passes. Returns 503 if the geo DB is not loaded. On main (PR #9).
- /home/vn6295337/JustAsk/justask/api/scripts/fetch-geo-db.js: postinstall download of DB-IP Lite country mmdb (current month, then previous) into justask/api/geo/ (gitignored). Exits 1 if no DB is available. SKIP_GEO_FETCH=1 skips it. On main.
- /home/vn6295337/JustAsk/justask/api/src/index.js: loads the geo DB at startup and exits 1 on failure; morgan('tiny'), so no IP in logs. On main.
- /home/vn6295337/JustAsk/justask/api/src/providers/openrouter.js: provider: { data_collection: 'deny' } on each request. On main.
- /home/vn6295337/JustAsk/justask-router/selector-service/src/index.js: production morgan 'tiny'. On main.
- /home/vn6295337/JustAsk/justask/app/src/components/AgeGate.js: 18+ gate; AsyncStorage key justask.ageGate.v1, values adult or under18. On main.
- /home/vn6295337/JustAsk/justask/app/src/components/PrivacyModal.js and justask/app/src/legal/privacyText.js: privacy text, reachable from the gate and from Settings. On main.
- justask/app/src/services/APIClient.js and SyncManager.js: 451 is permanent; queued items fail without retry. On main.
- README.md, BUSINESS_README.md, justask/README.md: privacy claims corrected. Router claims changed to a 4-factor, hand-approved ranking. On main.
- justask/api/src/routing/rankedModelSelector.js: reads justask."23_router-model-ranking" via getSupabase() (exported from justask/api/src/utils/supabase.js). 5-minute cache, 3 s timeout, last-good fallback, then the last-resort chain. toApiProvider() maps inference_provider 'Google' to 'gemini' (PR #36; before it, ranked Google models failed with "Unknown provider: google"). On main.
- justask/api/src/routing/lastResort.js (PR #37): at startup, reads Google's and OpenRouter's model lists and keeps Google gemma-*-*-it (generateContent only) and OpenRouter google/gemma-*-*-it:free, ordered by version, then size, largest first; Google first. Pinned gemma-4-31b-it (Google) and google/gemma-4-31b-it:free (OpenRouter) are used if a list fails and kept last as backup. Logs "[LastResort] ...". Used only when the ranking cannot be read.
- Providers (gemini.js, groq.js, openrouter.js) now require a model name; constants.MODELS and all default-model paths removed (PR #35).
- justask-dashboard: vercel.json SPA rewrite, so direct links to /analytics and /executive work (PR #32). /executive (ModelsSSoT.tsx) reads justask."11_free-models-live" instead of the missing public.ai_models_discovery (PR #33); 58 models shown on the preview.
- justask/api/src/rate-limiting/exhaustion.js plus errors.js retryAfterMsFrom: skips a model after a provider 429 until reset (Retry-After or X-RateLimit-Reset; default 60 s, max 24 h). Local limiter errors carry .local and do not mark. On main via PR #17.
- justask-router/selector-service/scripts/db/populate_model_selection_score.js: weights 0.47/0.33/0.13/0.07. Room = rpd / max rpd; unknown = 0.5. Exports scoring functions; runs only when invoked directly. On main via PR #17. Main's copy also has the other session's staging-to-live change. PR #24 (merged 2026-11-14, after this handoff was written) changed it again: weights unchanged, but it now ranks only models whose table 21 status is linked or linked_effort_unknown, so a rebuild may rank a different set of models.
- justask/api/render.yaml: SELECTOR_SERVICE_URL removed. On main.
- Wake-up status (PR #11, merged 2026-12-02 as ca1fe2c): justask/app/src/services/ServerWake.js, justask/app/src/components/ServerStatusBanner.js, plus edits to HomeScreen.js, App.js, SyncManager.js, APIClient.js. Not yet tested on a device.
- justask-router/selector-service/scripts/db/drop_anon_write_policies.sql (obsolete; targeted the dropped ims schema): deleted; not in the tree as of 2026-12-01.

## Decisions and user preferences

- C1: keep free Gemini, plus an 18+ gate and a full Europe block (user). The recommendation to remove Gemini was declined.
- Europe: block completely rather than skip Gemini for EU users (user). Crown Dependencies stay blocked (user).
- Stop logging IPs; privacy text approved (user). Later code-driven corrections: chat history stays until cleared; hosting logs line; DB-IP credit line.
- Groq Zero Data Retention and the OpenRouter no-training account setting: approved (user flips them in the consoles).
- The app is not distributed today. Plan: website version (Expo web on Vercel) plus a 60 to 90 second demo video for recruiters (user).
- Full fixes before sending the link (user, option 2).
- Merge the router into the API; keep the manual, human-approved ranking; retire the live /select-model scoring (user).
- Remove the speed factor; share its weight proportionally (user). Make free-limit room real (user).
- H2: keep the free Render plan with sleep; show wake-up messages; no paid server, no keep-awake ping (user).
- C2 options offered: 1 personal access links with per-code daily caps (recommended), 2 Cloudflare Turnstile plus caps, 3 global daily totals only. All include a persistent per-provider daily total. Awaiting the user's answer.
- Dashboard /executive: keep the page and read table 11 (user, option 1). Output column shows output_modalities.
- Last resort: keep one (not remove it); Gemma from Google then OpenRouter (user). Find the models by name pattern at startup, not a pinned version (user): Google gemma-*-*-it, OpenRouter adds :free; order by version then size (user accepted).
- Preferences: simple English, one decision per message, recommendation first. The user wants to review PRs before merge. Another Claude session handles Supabase tables, so table changes go through it.

## Verified versus unverified

- Verified by tool output:
  - API tests: 126 passed; 6 failures in src/routing/__tests__/router.test.js also fail on unmodified main.
  - Router package tests: 114/114.
  - App tests: 23/23 on the C1 branch, 30/30 on feat/server-wake-status.
  - Local smoke test: health 200; UK IPv4 and German IPv6 got 451; logs showed only the country code.
  - Startup with a missing geo DB exited with code 1.
  - PR #9 merged; PR #10 merged into fix/c1-gemini-terms-compliance; PR #17 merged to main; PRs #25 to #37 and #11 merged to main by 2026-12-02.
  - 2026-12-02: API tests 135 passed, 6 failed (the same router.test.js failures as before); app tests 30/30 after rebasing PR #11 onto main.
  - Dashboard: production /analytics and /executive return 200 after PR #32; the user saw 58 models on /executive in the PR #33 preview.
- Unverified (with the check that settles each):
  - Render X-Forwarded-For hop count (trust proxy 1): VPN test from a blocked country after deploy.
  - Whether the API's SUPABASE_KEY can read justask."23_router-model-ranking": API logs for RankedModelSelector errors.
  - Groq and OpenRouter switches flipped: user confirmation.
  - How many ranked OpenRouter free models still route under data_collection deny: rebuild the ranking and canary each model.
  - Expo SQLite on web (needs wasm Metro config and COOP/COEP headers): build and test the web version.
  - Render Starter price ($7/month): from a web search only.
  - Whether Render explicitly permits keep-alive pings: unverified (moot now).
  - Whether ranked Google models were failing live: query select inference_provider, count(*) from justask."23_router-model-ranking" group by 1, or search Render logs for "Unknown provider".
  - Which Gemma models startup discovery finds: Render log line "[LastResort]" after the next deploy.
  - That the Gemini SDK call works for Gemma, and that OpenRouter finds a free Gemma host under data_collection 'deny': a test call to each.
  - Wake-up banner on a real device: run the app after the server has slept.
  - Dashboard /executive notice ("only stable models from North American and European companies"): compare with table 11.

## Open tasks

Order agreed with the user on 2026-12-02: run the checks and the privacy settings first, then C2.

1. User checks after the 2026-12-02 deploys:
   - Render logs: "[LastResort]" (models found), "Unknown provider" (should stop after PR #36), "Error fetching ranked models" / "using hardcoded fallback".
   - Supabase: inference_provider values in table 23 (query above).
   - VPN test from a blocked country: expect HTTP 451 and the "not available" message (also settles the trust proxy hop count).
   - Test the wake-up banner on a device after the server has slept.
2. Privacy settings, not done yet (user confirmed 2026-12-02): turn on Groq Zero Data Retention and the OpenRouter no-training setting in their consoles.
3. C2 (usage limits): get the user's choice (1 personal access links with per-code daily caps, recommended; 2 Cloudflare Turnstile plus caps; 3 global daily totals only). Then write the table design for the other Supabase session and implement the API side.
4. User actions in scripts and consoles:
   - Rebuild the ranking: node scripts/db/populate_model_selection_score.js in justask-router/selector-service, with SUPABASE_URL and SUPABASE_SERVICE_KEY. Since PR #24 only table 21 models with status linked or linked_effort_unknown are ranked, and since PR #36 Google models are actually called, so review the new top 10.
   - Suspend the justask-router service on Render.
5. Build the website version: expo web export, Vercel project, add the origin to the API's CORS_ORIGINS, expo-sqlite web setup. Then the demo video.
6. Follow-ups:
   - A cleanup PR to delete the router server code (justask-router/selector-service/src); keep scripts/db.
   - For the other session, database doc drift (EGM drift report, 2026-12-03):
     - docs/database-map.md line 19: the ranking script reads tables 11, 21, 20 and 22, not 10 (justask-router/selector-service/scripts/db/populate_model_selection_score.js:144, 157, 176, 195); this also breaks the line 14 rule that only CI reads table 10.
     - docs/database-map.md lines 20 and 37: the API reads 23_router-model-ranking directly (justask/api/src/routing/rankedModelSelector.js:12, 32-38); the router's /best-models does not serve it.
     - docs/database-map.md lines 17 and 35: the nightly refresh also rebuilds table 21 (.github/workflows/refresh-aa-performance-metrics.yml:40-45; justask-registry/src/utils/model_aa_mapping.py:3, 18, 44).
     - docs/database-map.md lines 28, 34-36: the router is listed as a reader of tables 11, 20, 21 and 22; the API no longer calls it (rankedModelSelector.js:1-7), so the only remaining reader is the manual ranking script.
     - docs/database-map.md line 15: the duplicate check is on (inference_provider, provider_slug), and the 20% limit can be changed with PUBLISH_MAX_DROP_PCT (justask-registry/src/utils/publish_gate.py:20, 27-28, 68-72).
     - docs/database-map.md lines 21 and 43, docs/database-tables.md lines 80 and 203: the pg_cron job that writes table 30 (daily-analytics-collection) has no cron.schedule call in the repo; only the functions exist (database/applied/2026-11-10_05_analytics-functions-new-names.sql:4).
     - docs/database-map.md line 3: "Updated 2026-11-11" predates PR #17, when the API stopped calling the router.
     - docs/database-tables.md line 81: the dashboard re-reads table 11 every 5 minutes (justask-dashboard/src/components/AiModelsVisualization.tsx:293, src/pages/Analytics.tsx:78), and a third reader is missing: ModelsSSoT.tsx:119 on the /executive route (App.tsx:25).
   - Registry data: some table 11 rows have output_modalities "Unknown" (seen on /executive for Gemini 3.8 Live Extended Thinking).
   - The 6 pre-existing failures are in src/routing/__tests__/router.test.js. No app code imports src/routing/router.js (checked 2026-12-02 by grep), so it and its test may be deletable.
7. Remaining review findings not yet discussed: H3 live RLS check, H4 Edge Function key check, M1 to M4 (the other session is working on M1 and M3).

## Pitfalls

- Another Claude session may edit /home/vn6295337/JustAsk concurrently (it did during 2026-11-11 to 11-14). As of 2026-12-01 the tree has no uncommitted files from it; check git status before staging anyway. Use explicit git add paths, or a separate worktree.
- Stacked PRs: PR #10 was merged into its stacked base, not main, and had to be re-landed as PR #17. Retarget stacked PRs to main before merging.
- API tests need NODE_OPTIONS=--experimental-vm-modules; plain npx jest fails every suite.
- Running the API locally requires SUPABASE_URL and SUPABASE_KEY (placeholders are fine for smoke tests) and the geo DB (npm run geo:fetch).
- Corrected claims: the 5-factor formula is used by the manual ranking (only live scoring was unused). The old free-limit factor was constant 1.0. Only the server is public; the app was never distributed.
- There is no ESLint config in justask/api or justask/app, so lint commands fail. Syntax checks were done with @babel/core.

## Commits and pull requests

- 8e2bed4, PR #9: C1 compliance. Merged to main 2026-11-11.
- d045aba, PR #10: router merge and ranking formula. Merged into fix/c1-gemini-terms-compliance, not main.
- PR #17 (not this session): re-landed PR #10 on main. Merged 2026-11-12.
- PR #11: wake-up status. Rebased onto main (the old C1 commit 8e2bed4 on the branch caused the conflicts), retargeted to main, merged 2026-12-02 as ca1fe2c.
- PR #24 (not this session): table 21 link statuses; also changed populate_model_selection_score.js. Merged to main 2026-11-14.
- PRs #25 to #30 (docs review session, 2026-12-01 to 12-02): all merged to main 2026-12-02.
  - #25: this handoff and the briefing.
  - #26: geo DB step, provider keys as env vars, API_AUTH_TOKEN and CORS_ORIGINS in the setup docs.
  - #27: docs/index.md links fixed; every doc listed.
  - #28: app/app-how-it-works.md updated; architecture.md and integrations.md rewritten for the current system.
  - #29: overview, business, dependencies, directory-structure, registry/security corrected; integration-testing-plan marked historical.
  - #30: docs/router/01 to 10 moved to docs/archive/router/ with a README.
- PRs #31 to #37 (same follow-up session), all merged to main 2026-12-02:
  - #31: handoff update after the docs cleanup.
  - #32: dashboard vercel.json SPA rewrite.
  - #33: dashboard /executive reads table 11.
  - #34: provider API keys are environment variables, not Supabase Vault (7 files).
  - #35: last resort is Gemma 4 31B; stale default models removed.
  - #36: ranked Google models routed to the Gemini provider.
  - #37: last-resort Gemma models found at startup by name pattern.

## Documentation state (checked 2026-12-02)

- docs/ describes the current system after PRs #25 to #30; a link check found no broken relative links.
- Router server, ims and /select-model mentions remain only where intended: "no longer used" notes, docs/archive/router/ (historical), docs/audit/ (2026-11-02 audit record), integration-testing-plan.md (marked historical), and database-map.md (other session; see open task 6).
- The Europe block, age gate and privacy screen are covered in architecture.md, integrations.md, app/app-how-it-works.md and api/backend.md.
- Not verified and left as is: business.md figures such as 50+ models and 37 pipeline stages.

## How to resume

1. Run git status and git log --oneline -3 in /home/vn6295337/JustAsk (main should be at b9af10c or later), and gh pr list for open PRs.
2. Start with open task 1: ask the user for the Render log results and the table 23 query result, then the VPN and device tests.
3. Then open task 2: confirm the Groq and OpenRouter privacy settings are on.
4. Then ask for the C2 choice (open task 3), restating the three options in one line each.
