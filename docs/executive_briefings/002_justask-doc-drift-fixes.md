| **Report Attribute** | **Details** |
|---|---|
| Report title | JustAsk docs brought in line with the code in 10 merged pull requests; 5 follow-ups remain |
| Report filename | 002\_justask-doc-drift-fixes.md |
| Generated on | 03-Dec-2026 |
| Generated at | 08:34 PM IST |
| Report status | Completed |
| Report directory | ~/JustAsk/docs/executive_briefings/ |

---

## 1. Executive Summary

#### 1.1 Objective

- Fix every finding in the <u>drift report</u> on the JustAsk docs.
- Check each finding against the code before editing.
- Ship one <u>pull request</u> (PR) per doc group; the user merges each one.
- Leave the database docs to the other session that owns them.

#### 1.2 Outcome

- All 8 doc groups are fixed and merged, in PRs #43 to #52 (see section 4).
- The drift report itself was wrong in 3 places; the code was followed instead.
- A live test showed the API server sleeps when idle, settling an open question.

#### 1.3 Current State

- The main branch holds every fix, and the working tree is clean.
- 5 follow-up items remain for the next session (see 3.2).
- The early part of this session is known here only from a summary.

## 2. Key Points

#### 2.1 Investigation

**2.1.1 WHERE THE DRIFT REPORT CAME FROM**

- The report came from a test of the <u>EGM</u> review plugin on this project.
- The test and its reports now live in a separate repository, ~/google-EGM.
- PR #42 moved them out of JustAsk.

**2.1.2 WHERE THE DRIFT REPORT WAS WRONG**

- It said the API has no HTML input check. It does: it blocks script and iframe tags and event handlers.
- It said the app never reads the debug setting. The app reads it but never uses it.
- It counted 51 doc sections. There are 52.
- Findings about the removed egm-test folder were dropped as moot.

**2.1.3 THE SERVER SLEEPS WHEN IDLE**

- The <u>Render</u> settings file asks for one instance always running.
- On the free plan that does not keep the server awake.
- Measured: the first health check took 17.7 seconds; the next took 0.7 seconds.
- This is one sample. The idle time before it is unknown.

**2.1.4 GAPS IN THE APP AND THE SPEC**

- The send button, text input and icons have no screen-reader labels.
- Several product-spec features are not built.
- Missing features include a daily limit per phone, streamed answers and failure alerts.

**2.1.5 OLD ROUTER SERVER MAY STILL RUN**

- The API stopped calling the router server months ago.
- An earlier audit found its admin endpoints open to anyone.
- Nothing seen this session shows it was shut down.

#### 2.2 Implementation

**2.2.1 CORE DOCS (PR #43)**

- architecture.md, overview.md, index.md and directory-structure.md now match the code.
- Changes cover the nightly table rebuild, provider rate limits and response fields.

**2.2.2 API DOCS (PR #44)**

- Seven docs under docs/api were corrected.
- Main fixes: query categories, status codes, limits, timeouts and the offline sync contract.

**2.2.3 APP DOCS (PR #45)**

- app/system-overview.md was largely rewritten.
- app/app-how-it-works.md gained the cache rules, wake-up flow and theme setting.

**2.2.4 SETUP DOCS (PR #46)**

- dependencies.md was rebuilt from the real package files.
- installation.md now matches the in-app privacy text.
- The old text claimed all data stays on the phone. Questions actually go to outside AI providers.
- deployment.md and quick-start.md were corrected.

**2.2.5 PROJECT DOCS (PR #47)**

- integrations.md, security.md, contributing.md, git_operations.md and accessibility.md were corrected.
- accessibility.md gained a table of tests expected to fail.

**2.2.6 TESTING DOCS (PR #48)**

- e2e.md gained 4 new test scenarios: age gate, region block, wake-up, chat history.
- Two stress tests were rewritten. The app cannot send a new question until the last one is answered.
- One stress test now uses a script that sends 35 real queries. It uses provider quota.

**2.2.7 REGISTRY, PRODUCT AND AUDIT DOCS (PRs #49 to #51)**

- registry/architecture.md now shows the current table names and the <u>publish gate</u>.
- product-spec.md keeps its targets and gains a build-status table.
- business.md and pitch.md lost claims the code does not support.
- Each audit record gained a dated status note. The original text is unchanged.

**2.2.8 SERVER SLEEP NOTE (PR #52)**

- architecture.md and api/backend.md now record the 17.7-second measurement.

#### 2.3 Technical Decisions

- One PR per doc group, each branched from main, to avoid stacked PRs. This was the user's standing rule.
- The product spec keeps its targets, because a spec states intent. Gaps are tracked in a new table.
- Audit records get status notes rather than rewrites, so their history stays true. The user approved this.
- Unused code is noted, not documented as a feature. Removing it needs a separate code PR.

#### 2.4 Issues Resolved

- Two keyword examples drafted for installation.md were not real classifier keywords. They were caught and replaced before commit.
- An example question had no creative keyword, so it would not classify as creative. It was replaced.
- A claim that handoff 001 lists suspending the router was checked later. Handoff 001 does list it.

## 3. Current Status & Next Steps

#### 3.1 Completed

- All 8 drift-fix groups, merged (see section 4).
- The server-sleep question, answered by measurement and recorded.

#### 3.2 Pending

- Suspend the old router service on Render.
- Database docs and the model_validations write policy belong to the other session.
- Remove unused API code in a separate code PR.
- Add screen-reader labels to the app.
- Decide which unbuilt spec features to build, or drop from the spec.

#### 3.3 Blockers

- None. The database items wait on the other session by design.

#### 3.4 Next Action

- Suspend the router service on Render. It is the only open item with security risk.

## 4. Commits & Pull Requests

| Commit or PR | Repository | Contents | State |
|---|---|---|---|
| PR #43, eed2bbc | vn6295337/JustAsk | Core docs drift fixes | PR merged |
| PR #44, 0026e34 | vn6295337/JustAsk | API docs drift fixes | PR merged |
| PR #45, e4845a8 | vn6295337/JustAsk | App docs drift fixes | PR merged |
| PR #46, cead932 | vn6295337/JustAsk | Setup docs drift fixes | PR merged |
| PR #47, 15ccb51 | vn6295337/JustAsk | Project docs drift fixes | PR merged |
| PR #48, e77f310 | vn6295337/JustAsk | Testing docs drift fixes | PR merged |
| PR #49, 6b75649 | vn6295337/JustAsk | Registry architecture doc fix | PR merged |
| PR #50, f7f6e0d | vn6295337/JustAsk | Product docs drift fixes | PR merged |
| PR #51, f064192 | vn6295337/JustAsk | Audit record status notes | PR merged |
| PR #52, a62001b | vn6295337/JustAsk | Server sleep measurement note | PR merged |

## 5. Glossary

| *No.* | *Term* | *Meaning* |
|---|---|---|
| 1 | drift report | A list of places where docs no longer match the code. |
| 2 | pull request | A proposed change that the owner reviews and merges. |
| 3 | EGM | A Google plugin where fresh AI reviewers check a drafter's work. |
| 4 | Render | The hosting service that runs the JustAsk API. |
| 5 | publish gate | Checks that stop a bad model list from going live. |

## 6. Supporting Documentation

- [~/JustAsk/docs/executive_briefings/002_justask-doc-drift-fixes-handoff.md](./002_justask-doc-drift-fixes-handoff.md)
- [~/JustAsk/docs/executive_briefings/001_justask-release-blockers-c1-h1-h2-handoff.md](./001_justask-release-blockers-c1-h1-h2-handoff.md)
- [~/JustAsk/docs/product-spec.md](../product-spec.md)
- [~/JustAsk/docs/accessibility.md](../accessibility.md)
- [~/JustAsk/docs/audit/router.md](../audit/router.md)

---

*End of report.*
