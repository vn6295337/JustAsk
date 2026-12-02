# Handoff: JustAsk release blockers (C1, H1, H2 done or in review; C2 pending decision)

- Source session: 1a1b9ba0-8843-4995-a59f-07ca892a21b2
- Transcript: not available (the file /home/vn6295337/.claude/projects/-home-vn6295337-JustAsk/1a1b9ba0-8843-4995-a59f-07ca892a21b2.jsonl no longer exists as of 2026-12-01). This handoff must stand alone.
- Project directory: /home/vn6295337/JustAsk (GitHub vn6295337/JustAsk, default branch main)
- Period: 2026-11-11 to 2026-11-14 (IST). Facts rechecked against the repo on 2026-12-01; documentation state updated 2026-12-02.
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
- justask/api/src/routing/rankedModelSelector.js: reads justask."23_router-model-ranking" via getSupabase() (exported from justask/api/src/utils/supabase.js). 5-minute cache, 3 s timeout, last-good fallback, then a hardcoded chain. On main via PR #17.
- justask/api/src/rate-limiting/exhaustion.js plus errors.js retryAfterMsFrom: skips a model after a provider 429 until reset (Retry-After or X-RateLimit-Reset; default 60 s, max 24 h). Local limiter errors carry .local and do not mark. On main via PR #17.
- justask-router/selector-service/scripts/db/populate_model_selection_score.js: weights 0.47/0.33/0.13/0.07. Room = rpd / max rpd; unknown = 0.5. Exports scoring functions; runs only when invoked directly. On main via PR #17. Main's copy also has the other session's staging-to-live change. PR #24 (merged 2026-11-14, after this handoff was written) changed it again: weights unchanged, but it now ranks only models whose table 21 status is linked or linked_effort_unknown, so a rebuild may rank a different set of models.
- justask/api/render.yaml: SELECTOR_SERVICE_URL removed. On main.
- Branch feat/server-wake-status (commit db819b7, PR #11, open): justask/app/src/services/ServerWake.js, justask/app/src/components/ServerStatusBanner.js, plus edits to HomeScreen.js, App.js, SyncManager.js, APIClient.js (health(timeoutMs); the timeout error keeps code), and tests serverWake.test.js and syncManager.test.js.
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
- Preferences: simple English, one decision per message, recommendation first. The user wants to review PRs before merge. Another Claude session handles Supabase tables, so table changes go through it.

## Verified versus unverified

- Verified by tool output:
  - API tests: 126 passed; 6 failures in src/routing/__tests__/router.test.js also fail on unmodified main.
  - Router package tests: 114/114.
  - App tests: 23/23 on the C1 branch, 30/30 on feat/server-wake-status.
  - Local smoke test: health 200; UK IPv4 and German IPv6 got 451; logs showed only the country code.
  - Startup with a missing geo DB exited with code 1.
  - PR #9 merged; PR #10 merged into fix/c1-gemini-terms-compliance; PR #17 merged to main; PR #11 open.
- Unverified (with the check that settles each):
  - Render X-Forwarded-For hop count (trust proxy 1): VPN test from a blocked country after deploy.
  - Whether the API's SUPABASE_KEY can read justask."23_router-model-ranking": API logs for RankedModelSelector errors.
  - Groq and OpenRouter switches flipped: user confirmation.
  - How many ranked OpenRouter free models still route under data_collection deny: rebuild the ranking and canary each model.
  - Expo SQLite on web (needs wasm Metro config and COOP/COEP headers): build and test the web version.
  - Render Starter price ($7/month): from a web search only.
  - Whether Render explicitly permits keep-alive pings: unverified (moot now).

## Open tasks

1. Get the user's C2 choice. Then write the table design (daily counts; access codes for option 1) for the other Supabase session, and implement the API side.
2. Retarget PR #11 to main (its base, fix/c1-gemini-terms-compliance, is already merged): gh pr edit 11 --base main. A trial merge with main (git merge-tree, rechecked 2026-12-02) gives 3 conflicts to resolve: README.md, BUSINESS_README.md, justask/app/App.js. GitHub's "MERGEABLE" status was against the old base, not main.
3. User actions: VPN 451 test; flip the Groq ZDR and OpenRouter settings; check the API logs; rebuild the ranking (node scripts/db/populate_model_selection_score.js in justask-router/selector-service, with SUPABASE_SERVICE_KEY; since PR #24 only table 21 models with status linked or linked_effort_unknown are ranked, so compare the new top 10 with the old); suspend the justask-router service on Render.
4. Build the website version: expo web export, Vercel project, add the origin to the API's CORS_ORIGINS, expo-sqlite web setup. Then the demo video.
5. Follow-ups:
   - A cleanup PR to delete the router server code.
   - Done in PR #35: last resort is Gemma 4 31B (Google, then OpenRouter); stale per-provider default models removed.
   - justask-dashboard/src/components/ModelsSSoT.tsx reads ai_models_discovery, which is not in the current schema; the page probably fails (unverified against the live DB).
   - BUSINESS_README.md:74 still says API keys are stored in Supabase Vault; they are environment variables (getApiKey in justask/api/src/utils/supabase.js).
   - justask/api/src/failover/failover.js comment still says the chain comes "from justask-router".
   - For the other session: docs/database-map.md says the router serves /best-models to the API and that the ranking script reads table 10; the script reads 11 (populate_model_selection_score.js:157).
6. Remaining review findings not yet discussed: H3 live RLS check, H4 Edge Function key check, M1 to M4 (the other session is working on M1 and M3).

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
- db819b7, PR #11: wake-up status. Open; base fix/c1-gemini-terms-compliance; needs retargeting to main and 3 conflicts resolved (see open task 2).
- PR #24 (not this session): table 21 link statuses; also changed populate_model_selection_score.js. Merged to main 2026-11-14.
- PRs #25 to #30 (docs review session, 2026-12-01 to 12-02): all merged to main 2026-12-02.
  - #25: this handoff and the briefing.
  - #26: geo DB step, provider keys as env vars, API_AUTH_TOKEN and CORS_ORIGINS in the setup docs.
  - #27: docs/index.md links fixed; every doc listed.
  - #28: app/app-how-it-works.md updated; architecture.md and integrations.md rewritten for the current system.
  - #29: overview, business, dependencies, directory-structure, registry/security corrected; integration-testing-plan marked historical.
  - #30: docs/router/01 to 10 moved to docs/archive/router/ with a README.

## Documentation state (checked 2026-12-02)

- docs/ describes the current system after PRs #25 to #30; a link check found no broken relative links.
- Router server, ims and /select-model mentions remain only where intended: "no longer used" notes, docs/archive/router/ (historical), docs/audit/ (2026-11-02 audit record), integration-testing-plan.md (marked historical), and database-map.md (other session; see open task 5).
- The Europe block, age gate and privacy screen are covered in architecture.md, integrations.md, app/app-how-it-works.md and api/backend.md.
- Not verified and left as is: business.md figures such as 50+ models and 37 pipeline stages.

## How to resume

1. Run gh pr view 11, and git status in /home/vn6295337/JustAsk, to see the current state and any uncommitted files from another session.
2. Ask the user for the C2 choice (1, 2 or 3), restating the three options in one line each.
3. Retarget PR #11 to main if the user has not merged it, then resolve the 3 conflicts.
