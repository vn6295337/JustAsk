# Handoff: JustAsk doc drift fixes (PRs #43 to #52) and open follow-ups

- Source session: ae11c1f5-b22a-458c-8786-84c0e4754e4c
- Transcript: /home/vn6295337/.claude/projects/-home-vn6295337-JustAsk/ae11c1f5-b22a-458c-8786-84c0e4754e4c.jsonl
- Project directory: /home/vn6295337/JustAsk
- Period covered: 03-Dec-2026, IST
- Status: drift fixes complete and merged; 5 follow-ups open
- Report: 002_justask-doc-drift-fixes.md (same folder)

## Goal

- Fix the EGM drift report findings in the JustAsk docs, one PR per doc group, each verified against the code.
- Database docs (docs/database-map.md, docs/database-tables.md) and migrations were out of scope: another session owns them.

## Current state of artifacts

- Drift report used: /home/vn6295337/google-EGM/03_tests/2026-12-03_justask/reports/05_drift-report.md (separate private repo vn6295337/google-EGM, auto-synced by the agent-os sync hook).
- Docs changed on main (all merged):
  - Core: docs/architecture.md, docs/overview.md, docs/index.md, docs/directory-structure.md.
  - API: docs/api/endpoints.md, configuration.md, backend.md, schema.md, troubleshooting.md, apk-build.md, apk-release.md.
  - App: docs/app/system-overview.md, docs/app/app-how-it-works.md.
  - Setup: docs/deployment.md, installation.md, quick-start.md, dependencies.md (regenerated from package.json and requirements.txt).
  - Project: docs/integrations.md, security.md, contributing.md, git_operations.md, accessibility.md.
  - Testing: docs/e2e.md (scenarios 16 to 19 added, total 19), stress.md, integration-testing-plan.md, router/aa-refresh-offline-tests.md.
  - Registry: docs/registry/architecture.md (registry/security.md had no drift).
  - Product: docs/product-spec.md (new section 10, Build Status vs This Spec), business.md, pitch.md.
  - Audit: docs/audit/README.md, api-app.md, dashboard.md, registry.md, router.md (each has a "Status as of 2026-12-03" section; original text untouched).
- docs/index.md: "outdated" tags remain only on integration-testing-plan.md. All others were removed as docs were fixed.
- Not touched (historical): docs/archive/router/\*, docs/AI-Projects-Archive-and-Recovery.md, docs/executive_briefings/001\_\*.
- Local branches docs/database-tables, docs/database-tables-markdown, docs/database-tables-plain exist. They are probably the other session's. Leave them.

## Decisions and user preferences

- One branch and PR per topic, branched from main; the user merges with gh pr merge N --squash --delete-branch. Never merge for the user.
- Verify every drift finding against the code before editing; correct the report where it is wrong.
- product-spec.md keeps its targets; gaps go in section 10 (Claude's call, flagged to the user as theirs to override).
- Audit records get dated status notes, not rewrites (user approved: "ok").
- Unused code is not documented as features; removal is a separate code PR.
- The user's playback hook: play back new asks and wait; confirmations and option picks are acted on directly.
- The user prefers bullets, short sentences, American English, no preambles or summaries.

## Verified versus unverified

- Verified by tool output:
  - PRs #43 to #52 merged (gh pr view).
  - API sleeps on the free plan: /api/health took 17.7 s, then 0.7 s (curl, 03-Dec-2026). One sample; prior idle time unknown.
  - No GitHub release or tag exists (gh release list, git ls-remote --tags).
  - GitHub Discussions are disabled on vn6295337/JustAsk (gh repo view).
  - Handoff 001 line 91 lists "Suspend the justask-router service on Render."
  - model_validations anon write policy is not removed by any file in database/applied/.
  - The app sets no accessibility props in HomeScreen.js, SettingsScreen.js or MessageBubble.js.
- Unverified:
  - Whether the router service is still deployed on Render. Check the Render dashboard.
  - Live RLS on the secrets table. Needs a Supabase query (other session's area).
  - Render's own documentation on minInstances for free instances was not read; the claim rests on the measurement.

## Open tasks

1. Suspend the justask-router service on Render. First step: the user opens the Render dashboard and suspends it; then mark handoff 001 open task done. Audit: docs/audit/router.md (open admin endpoints /cache/refresh, /rate-limits/reset).
2. Database items for the other session: docs/database-map.md, docs/database-tables.md drift (logged in handoff 001), and the model_validations anon write policy (docs/audit/dashboard.md). First step: confirm the other session has them; do not edit them here.
3. Unused code cleanup PR: justask/api/src/routing/router.js, express-rate-limit in justask/api/package.json (never imported), testFailover, testSupabaseConnection (queries a nonexistent requests table), mock-server.js. First step: grep each for imports, then remove in one branch and run npm test in justask/api.
4. Accessibility labels: add accessibilityLabel and accessibilityRole to the send button (justask/app/src/screens/HomeScreen.js, TouchableOpacity near disabled={loading}), the text input (placeholder "Ask me something..."), the offline banner icon (HomeScreen.js) and badge icons (justask/app/src/components/MessageBubble.js). Then update the Known Gaps table in docs/accessibility.md.
5. Unbuilt spec features (docs/product-spec.md section 10): daily limit per phone, streamed answers, capacity message with a time, out-of-date warning, install page, owner failure alerts, :free check and 402 handling, Gemini web search. First step: the user decides build or drop for each.

## Pitfalls

- The drift report was wrong 3 times: HTML validation exists (justask/api/src/middleware/validate.js); EXPO_PUBLIC_DEBUG is read in app.config.js but unused; the doc section count is 52, not 51. Do not trust it without checking code.
- Classifier keywords: only use words in justask/api/src/config/constants.js KEYWORDS. "valuation", "imagine" and "haiku" are not keywords.
- Running gh pr merge from ~/google-EGM targets the wrong repo; run it from /home/vn6295337/JustAsk.
- Python replace scripts with assert count == 1 abort the whole write on a miss; re-run the full script after fixing.
- check git status for the other session's uncommitted files and use explicit git add paths.

## Commits and pull requests

- PR #43, eed2bbc: core docs drift fixes. Merged.
- PR #44, 0026e34: API docs drift fixes. Merged.
- PR #45, e4845a8: app docs drift fixes. Merged.
- PR #46, cead932: setup docs drift fixes. Merged.
- PR #47, 15ccb51: project docs drift fixes. Merged.
- PR #48, e77f310: testing docs drift fixes. Merged.
- PR #49, 6b75649: registry architecture doc fix. Merged.
- PR #50, f7f6e0d: product docs drift fixes. Merged.
- PR #51, f064192: audit record status notes. Merged.
- PR #52, a62001b: server sleep measurement note. Merged.

## How to resume

1. cd /home/vn6295337/JustAsk; git switch main; git pull --ff-only; git status --short.
2. Ask the user which open task to start; recommend task 1 (router suspension, user action in Render) and task 3 or 4 as the next code PR.
3. For a code PR, branch from main, change, run tests (npm test in justask/api or justask/app), open the PR, give the merge command.
