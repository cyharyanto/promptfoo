# MCP evaluation option contract

## Summary

**Context:** The MCP `run_evaluation` tool lets MCP clients run either a full evaluation or a filtered subset of prompts, providers, and test cases.

**Problem:** The two execution paths do not apply the same run controls. Filtered runs bypass the shared eval runner and apply only part of the requested options, while full runs report a timeout option that is not passed into the evaluator.

**Impact:** MCP clients can act on a successful result from a run that did not honor timeout, repeat, delay, cache, write, sharing, or normal preflight expectations.

**Recommendation:** Introduce one shared MCP option-normalization and preflight path, then have both filtered and full runs call it before invoking the evaluator.

## Evidence

- The tool schema exposes timeout, repeat, delay, cache, write, and share controls.
- The filtered path creates an eval record directly and passes only max concurrency, timeout, and event source into evaluation.
- The full-run path includes timeout in the response payload but omits it from the options passed to the shared runner.
- The filtered path skips normal provider-key and cloud-permission preflight behavior.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Route filtered MCP runs through the same runner used by full runs after translating filters into supported runner options. | Smallest semantic drift; reuses existing preflight and option precedence. | May require extending the shared runner to accept the exact filtered suite shape. |
| B | Keep the filtered direct evaluator call but extract shared MCP option/preflight handling used by both branches. | Lower risk to filtering behavior. | Leaves two execution paths that can drift again. |

## Recommended Plan

1. Normalize MCP arguments once into command options and internal evaluate options, including timeout, repeat, delay, cache, write, and share.
2. Ensure filtered and full runs both execute provider-key and cloud-permission preflights or intentionally document and test any exception.
3. Make cache handling scoped to the current MCP run instead of changing global process state.
4. Add regression tests for filtered and full MCP runs that assert each exposed control reaches the execution path.

## Acceptance Criteria

- [ ] Filtered and full MCP runs honor the same timeout, repeat, delay, cache, write, and share controls.
- [ ] Filtered MCP runs do not bypass required provider/cloud preflight checks.
- [ ] A cache-disabled MCP run does not change cache behavior for later runs in the same process.
- [ ] The linked issue is updated with the final PR.
