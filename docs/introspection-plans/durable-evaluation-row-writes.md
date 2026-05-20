# Durable evaluation row writes

## Summary

**Context:** The evaluator writes one durable result row per provider, prompt, and test combination, then uses those rows for summaries, retry, resume, and later review.

**Problem:** A row-save failure is logged but does not fail the run or mark the evaluation incomplete.

**Impact:** A user can see a completed evaluation even though the database is missing result rows that downstream review, retry, or resume flows depend on.

**Recommendation:** Treat required durable row writes as part of completion. The safest default is fail-fast for database persistence failures when writes are enabled; if product behavior needs best-effort continuation, persist an explicit incomplete or degraded run state that is visible to follow-up commands.

## Evidence

- The row persistence helper catches database write failures, logs them, and then continues.
- The processing loop continues with completion accounting, metrics, progress callbacks, and finalization after the failed save.
- Retry and resume features depend on durable result rows being present.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Fail the evaluation when a required row write fails. | Prevents false completion and keeps retry/resume state trustworthy. | A single transient database write error stops a large run. |
| B | Continue only after marking the eval as incomplete/degraded with a recoverable error state. | Preserves more work while warning users and follow-up commands. | Requires a durable state model and UI/CLI handling for partial completion. |

## Recommended Plan

1. Decide which outputs are required for completion: database writes when persistence is enabled should be required; optional JSONL/export side outputs can remain separately best-effort if product behavior expects that.
2. Replace silent continuation on required row-save failure with either a thrown error or an explicit incomplete/degraded eval state.
3. Make summaries, retry, and resume refuse or clearly handle incomplete runs.
4. Add regression tests that force `addResult` to fail and assert the run does not report normal completion.

## Acceptance Criteria

- [ ] A required result-row write failure cannot produce a normal completed evaluation.
- [ ] Users get a clear recovery message or incomplete-state marker.
- [ ] Retry and resume do not treat missing-row runs as fully completed.
- [ ] The linked issue is updated with the final PR.
