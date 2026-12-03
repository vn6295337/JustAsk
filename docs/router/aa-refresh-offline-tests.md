# AA Metrics Refresh: Offline Test Results

| Fake API response | Result |
|---|---|
| 2 pages: 200 + 60 valid models, plus 1 model without an intelligence index and 1 without a slug on each page (264 total) | 2 calls to `/api/v2/language/models/free`, each sending the API key. 260 records kept; the 4 incomplete models were skipped. Speed fields read from their new nested location. Blended price = (3 × 1.4 + 4.4) / 4 = 2.15. Math index empty (NULL). All 27 database columns present. |
| HTTP 410 "Gone" | Stops with an error that includes 410. Database not touched. |
| Pages that never end (`has_more` always true) | Stops after 20 pages with a "Pagination did not finish" error. |
| Database steps: mapped-slug check, backup, delete, insert, rollback | Not tested offline. |

> **Recorded against an earlier version of the script** (`fix(router): migrate AA metrics refresh to the Free endpoint`, #2). The current `refresh_aa_performance_metrics.py` differs:
> - It skips only records without a slug, id or name. Models without an intelligence index are kept (with an empty score), so row 1 would now keep more than 260 records.
> - It no longer stores a blended price (Pro-only on the Free API) and has no math index field.
> - It drops duplicate slugs and ids, keeping the scored record.
> - It aborts without changes if there are fewer than `AA_MIN_RECORDS` usable records (default 50), or fewer than `AA_MIN_RATIO_OF_EXISTING` (default 0.5) of the rows already in the table. These checks have no offline test.
