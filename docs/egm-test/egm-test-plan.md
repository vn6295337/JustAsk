# EGM test plan

| Total checkpoints | Completed | Remaining |
| --- | --- | --- |
| 20 | 0 | 20 |

1. [ ] In a terminal, run `claude plugin marketplace add google/elephant-goldfish-model`.
2. [ ] Run `claude plugin install egm@egm`.
3. [ ] Run `claude plugin list` and confirm `egm@egm` is listed.
4. [ ] In `/home/vn6295337/JustAsk`, run `git status` and confirm the working tree is clean.
5. [ ] Start a new Claude Code session in `/home/vn6295337/JustAsk`.
6. [ ] Enter the following two lines as one message (Shift+Enter between them):

   ```text
   /egm:egm-review docs/architecture.md
   EGM artifact directory: docs/egm-test/reports
   ```

7. [ ] When asked for additional context files, reply `no additional context`.
8. [ ] When asked which links outside the working directory or URLs to include, reply `none`.
9. [ ] At the review mode question, choose `Consolidated report with all review rubrics (runs full flow without stopping)`.
10. [ ] If told that no implementation plan was found, accept running Stages 5–8 only.
11. [ ] Wait for the message that names `consolidated_review_report.md`.
12. [ ] Confirm these files exist in `docs/egm-test/reports/`: `zoom_out_report.md`, `comprehension_report.md`, `critic_report.md`, `intermediate_zoom_out_report.md`, `consolidated_review_report.md`.
13. [ ] Run `git status` and confirm that only `docs/egm-test/` changed and `docs/architecture.md` is unchanged.
14. [ ] Enter the following two lines as one message:

    ```text
    /egm:egm-drift-report docs/
    EGM artifact directory: docs/egm-test/reports
    ```

15. [ ] If asked to add missing links to a document, reply `no`.
16. [ ] Wait for the message that names `<YYYY-MM-DD>_DRIFT_REPORT.md`.
17. [ ] Confirm `docs/egm-test/reports/<YYYY-MM-DD>_DRIFT_REPORT.md` has one `##` section per document in `docs/`.
18. [ ] Run `git status` and confirm that only `docs/egm-test/` changed.
19. [ ] Send the `database-map.md` and `database-tables.md` sections of the drift report to the database session.
20. [ ] Run `claude plugin uninstall egm@egm`, or keep the plugin.
