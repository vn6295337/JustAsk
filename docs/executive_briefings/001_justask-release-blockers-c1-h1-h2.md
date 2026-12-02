| **Report Attribute** | **Details**                                                                                                             |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Report title         | JustAsk: Gemini terms compliance shipped, one-server routing and wake-up messages built, usage limits awaiting decision |
| Report filename      | 001\_justask-release-blockers-c1-h1-h2.md                                                                               |
| Generated on         | 14-Nov-2026                                                                                                             |
| Generated at         | 07:01 PM IST                                                                                                            |
| Report status        | In Progress                                                                                                             |
| Rechecked on         | 01-Dec-2026, against the repo and GitHub; updated 02-Dec-2026 after the follow-up session                               |
| Report directory     | ~/JustAsk/docs/executive_briefings/                                                                                     |

---

## 1. Executive Summary

#### 1.1 Objective

- Work through an earlier <u>architecture review</u> of JustAsk, one finding at a time, in plain English.
- Make the app safe to share with recruiters.

#### 1.2 Outcome

- Finding C1, the <u>Gemini free tier</u> terms breach, is fixed and merged to main.
- Finding H1 is fixed and merged to main: the two servers are now one, and the ranking formula is corrected.
- Finding H2, the sleeping free server, is handled with on-screen wake-up messages, merged to main on 02-Dec-2026.
- Finding C2, usage limits, is explained, and the user's choice is pending.

#### 1.3 Current State

- All pull requests are merged (see section 4), including the follow-up work of 01–02 Dec (section 4a).
- Several live checks remain, such as a <u>VPN</u> test of the Europe block.
- The next decision is how to limit usage: personal access links, a bot check, or daily totals only.

## 2. Key Points

#### 2.1 Investigation

**2.1.1 Status of the earlier review**

- The user pasted 4 critical-to-high and 4 medium findings, plus an action list.
- PR #8 was already merged.
- The repo records migrations that remove anonymous write access to the database.
- These were recorded in the repo, not checked against the live database.
- A leftover file, drop_anon_write_policies.sql, targeted a schema that no longer exists. It was left uncommitted and has since been deleted.

**2.1.2 Gemini API terms, checked 2026-11-11 (effective 2026-03-23)**

- Users must be 18 or older, on paid and free tiers alike.
- Only paid services may serve users in the <u>EEA</u>, the UK or Switzerland.
- On the free tier, Google may use prompts to improve products, and human reviewers may read them.
- Paid access means a Cloud project with an active billing account.

**2.1.3 Provider data policies**

- <u>Groq</u> keeps abuse logs for up to 30 days unless <u>Zero Data Retention</u> is turned on.
- <u>OpenRouter</u> can refuse to route to providers that train on prompts, account-wide or per request.

**2.1.4 Hosting facts (Render free plan)**

- <u>Render</u> puts a free server to sleep after 15 minutes without traffic.
- Waking takes about one minute.
- Each workspace gets 750 free hours a month.
- When the hours run out, all free services are suspended until the next month.
- The Starter paid plan is $7 a month. This comes from a web search, not Render's own page.

#### 2.2 Implementation

**2.2.1 C1 compliance (see section 4)**

- The server returns <u>HTTP 451</u> for 42 places.
  - These are the EU, EEA, UK and Switzerland, 7 EU territories and 3 Crown Dependencies.
- Country lookup uses a local <u>DB-IP Lite</u> file under the <u>CC BY 4.0</u> license.
- The file is downloaded when the server is built.
- If the file is missing, the server refuses to start, so it <u>fails closed</u>.
- Server logs no longer record user <u>IP addresses</u>.
- Every OpenRouter request now asks for providers that do not collect data.
- The app shows an 18+ <u>age gate</u>. A "No" answer keeps the app locked.
- The app has a new Privacy and Terms screen, and the three README files were corrected.

**2.2.2 One server and the new ranking (see section 4)**

- The <u>API</u> server now reads the model ranking directly from <u>Supabase</u>.
- It keeps a copy for 5 minutes, and the old <u>router</u> server is no longer called.
- Models that report "limit reached" (<u>HTTP 429</u>) are skipped until their limit resets.
- The ranking script's new weights are quality 47%, free-limit room 33%, location 13% and license 7%.
- Free-limit room now compares each model's daily limit with the largest one.
- A model with no published limit scores 0.5.

**2.2.3 Wake-up messages (see section 4)**

- The app starts waking the server when it opens or returns to the screen.
- After 3 seconds without an answer, a banner says the server is waking up.
- A question sent during wake-up shows a running timer and is sent automatically when the server is ready.
- After 90 seconds, the app asks the user to try again in a minute.

#### 2.3 Technical Decisions

- The user kept free Gemini with checks. My recommendation, removing Gemini, was declined.
- The user chose to block Europe completely rather than skip Gemini for European users. I had recommended it as the simpler option.
- Jersey, Guernsey and the Isle of Man stay blocked, at the user's choice.
- The user approved removing IP addresses from logs, and approved the privacy text.
- The user approved turning on Groq Zero Data Retention and OpenRouter's no-training setting.
- The user chose to share with recruiters through a website version plus a demo video.
- The user chose full fixes before sharing the link.
- The two servers are merged, with the hand-approved <u>manual ranking</u> kept and live scoring retired.
- Speed was removed from the formula, and its weight was shared out proportionally.
- The free-limit factor was made to work rather than removed.
- The free Render plan stays, with wake-up messages instead of a paid server or keep-awake pings.

#### 2.4 Issues Resolved

- The privacy draft said answers are deleted after 7 days. Only the cache is; chat history stays until cleared.
- An earlier test run failed only because the test flags were missing. With them, only 6 old routing tests fail, and they also fail on main.
- A local test server first failed to start because database settings were missing. Placeholder values fixed it.

#### 2.5 Corrections of Earlier Claims

- I first said the 5-factor scoring was never used. Wrong: the manual ranking uses it, and only the live version was unused.
- I said the free-limit factor rewarded generous limits. Wrong: it was 1.0 for every model, so it never affected the order.
- The user first said the app was public. Only the server is reachable; the app was never shared.

#### 2.6 Other Points

- A second Claude session edited the same project folder at the same time.
- The user confirmed it works on Supabase tables, but it also edited pipelines, workflows and router scripts.
- The wake-up work was done in a separate <u>worktree</u> to avoid clashing with it.
- PR #10 merged into the C1 branch, not main. Its content reached main later through PR #17, which this session did not make.
- The built-in emergency model list still names models that are probably retired.
- Other files in the docs folder still describe the old router server.
  - About 23 docs mention the retired router, and about 12 the removed ims database schema.
  - docs/index.md has 22 broken links.
  - The server setup guides did not explain the country-lookup file. Installing downloads it automatically, and the server will not start without it. PR #26 documents it.
  - No doc covers the Europe block or the age gate.
- A later change, PR #24 (merged 14-Nov-2026, not this session), narrowed which models the ranking script ranks. The weights are unchanged.

## 3. Current Status & Next Steps

#### 3.1 Completed

- C1 code merged to main. All new API tests passed, and a local test confirmed UK and German addresses were blocked.
- Router merge and ranking formula on main. The new router-package tests passed, 114 of 114.
- Wake-up messages merged to main. App tests passed, 30 of 30.
- Follow-up session: docs updated, two dashboard bugs fixed, backup models replaced, and the Google provider-name bug fixed (section 4a).

#### 3.2 Pending

Agreed order for the next session: checks and privacy settings first, then C2.

1. Check the server logs after the latest deploys: which backup models were found, and whether the "unknown provider" errors stopped.
2. Check which provider names the ranking table stores.
3. Run the VPN test from a blocked country and expect the "not available" message.
4. Test the wake-up banner on a phone after the server has slept.
5. Turn on the Groq and OpenRouter privacy settings in their websites (not done yet).
6. Decide C2, usage limits.
7. Rebuild the ranking, then review the top 10. Google models are now actually used, so the order in practice may change.
8. Suspend the old router server on Render.
9. Build the website version and record the demo video.

#### 3.3 Blockers

- C2 waits on the user's choice: personal access links (recommended), a bot check, or daily totals only.
- Any new database tables should come from the other session, to avoid two sessions changing the database.

#### 3.4 Next Action

- The user reports the log and database checks, then picks a C2 option, and I write the table design for the other session.

## 4. Commits & Pull Requests

| Commit or PR | Repository | Contents | State |
|---|---|---|---|
| 8e2bed4, PR #9 | JustAsk | C1: Europe block, IP-free logs, OpenRouter no-training, age gate, privacy screen, README fixes | PR merged to main 2026-11-11 |
| d045aba, PR #10 | JustAsk | Router merged into API, limit-reached memory, new ranking weights | PR merged into fix/c1-gemini-terms-compliance, not main |
| PR #17 | JustAsk | Re-landed PR #10 on main; not made in this session | PR merged to main 2026-11-12 |
| PR #11 | JustAsk | Wake-up banner, wait timer, auto-send, sync waits for server | Rebased onto main and merged 2026-12-02 |
| PR #24 | JustAsk | Model-to-benchmark link statuses; ranking script now ranks only linked models; not made in this session | PR merged to main 2026-11-14 |
| PRs #25–#31 | JustAsk | Docs review: briefing files, setup guides, index, architecture and integrations rewrites, outdated docs, router docs archived | Merged 2026-12-02 |
| PR #32 | JustAsk | Dashboard: direct links to pages other than the home page no longer return 404 | Merged 2026-12-02 |
| PR #33 | JustAsk | Dashboard: /executive reads the live model table (it read a table that does not exist) | Merged 2026-12-02 |
| PR #34 | JustAsk | Docs: provider keys are environment variables, not Supabase Vault | Merged 2026-12-02 |
| PR #35 | JustAsk | Backup models are Gemma 4; stale default models removed | Merged 2026-12-02 |
| PR #36 | JustAsk | Ranked Google models now reach the Gemini provider | Merged 2026-12-02 |
| PR #37 | JustAsk | Backup Gemma models found at server start by name pattern | Merged 2026-12-02 |

## 4a. Follow-Up Session (01–02 Dec 2026)

- The docs folder was reviewed and brought up to date with the current system (PRs #25–#31).
- Two dashboard bugs were fixed. Direct links to inner pages returned 404, and the executive page read a table that does not exist (PRs #32–#33).
- The backup model list, used only when the ranking cannot be read, pointed at retired models. It now finds the newest free Gemma models at server start (PRs #35, #37).
- A long-standing bug was found and fixed: models listed as "Google" in the ranking were never called (PR #36). This is confirmed from the code, not yet from the live data.
- The wake-up messages (PR #11) were rebased onto main and merged.

## 5. How the Request Path Works Now

- **Step 1, app opens:** the app pings the server's health check to start waking it.
- **Step 2, age gate:** the user confirms they are 18 or older.
- **Step 3, question sent:** the app waits for the server if it is still waking.
- **Step 4, region check:** the server looks up the country and returns 451 for blocked places.
- **Step 5, ranking:** the server reads the ranked model list from Supabase, cached for 5 minutes. If it cannot, it uses backup Gemma models found at start-up.
- **Step 6, answer:** the server tries models in rank order, skipping any that recently hit their limit.

## 6. Glossary

| *No.* | *Term* | *Meaning* |
|---|---|---|
| 1 | architecture review | An expert check of a system's design before release. |
| 2 | Gemini free tier | Google's no-cost AI service, with stricter usage terms. |
| 3 | VPN | A service that makes your connection appear from another country. |
| 4 | EEA | The EU plus Iceland, Liechtenstein and Norway. |
| 5 | Groq | An AI company whose models answer JustAsk questions. |
| 6 | Zero Data Retention | A Groq setting that stops it keeping any questions. |
| 7 | OpenRouter | A service that forwards questions to many AI providers. |
| 8 | Render | The hosting company that runs the JustAsk server. |
| 9 | HTTP 451 | A web response meaning "not available for legal reasons." |
| 10 | DB-IP Lite | A free database that maps internet addresses to countries. |
| 11 | CC BY 4.0 | A free license that requires crediting the source. |
| 12 | fails closed | Stops working safely rather than running without a protection. |
| 13 | IP address | The internet address a device uses to connect. |
| 14 | age gate | A screen asking users to confirm they are adults. |
| 15 | API | The JustAsk server program that the app talks to. |
| 16 | Supabase | The hosted database that stores models and rankings. |
| 17 | router | A former second server that only read the ranking. |
| 18 | HTTP 429 | A web response meaning "limit reached, try later." |
| 19 | manual ranking | Model order built by a script that the owner runs and approves. |
| 20 | worktree | A separate working copy of the same code project. |

## 7. Supporting Documentation

- [~/JustAsk/README.md](../../README.md)
- [~/JustAsk/justask/api/src/middleware/regionBlock.js](../../justask/api/src/middleware/regionBlock.js)
- [~/JustAsk/justask/app/src/components/AgeGate.js](../../justask/app/src/components/AgeGate.js)

---

*End of report.*
