# MCP red-team timeouts do not cancel the running scan

## Summary

The MCP red-team tool is supposed to give clients a bounded long-running scan call. Today the client-side timeout can fire while the scan work continues in the same process.

**Recommendation:** add cancellation ownership in the MCP tool by creating an AbortController, passing its signal into the red-team runner, and aborting that signal when the timeout fires.

## Evidence

- The MCP tool calls the red-team runner through a Promise race timeout: [redteamRun.ts](https://github.com/cyharyanto/promptfoo/blob/main/src/commands/mcp/tools/redteamRun.ts#L141-L147).
- The timeout helper rejects the caller promise but does not cancel the underlying work: [utils.ts](https://github.com/cyharyanto/promptfoo/blob/main/src/commands/mcp/lib/utils.ts#L45-L56).
- The red-team runner already accepts an abort signal and forwards it into generation/evaluation: [shared.ts](https://github.com/cyharyanto/promptfoo/blob/main/src/redteam/shared.ts#L95-L107).

## What I Found

The scan API has cancellation plumbing, but the MCP wrapper does not own or trigger it. That leaves a timed-out MCP response and the actual scan state out of sync.

## Recommended Plan

1. Replace the bare Promise race in redteam_run with a timeout helper that owns an AbortController.
2. Pass abortSignal into doRedteamRun through RedteamRunOptions.
3. On timeout, abort the signal before returning the MCP error response.
4. Add a unit test that stubs a long-running scan and asserts the abort signal is triggered when the MCP timeout fires.
5. Ensure timeout messaging distinguishes cancelled from completed scans.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] MCP timeout aborts the underlying red-team run.
- [ ] Timeout responses do not imply the scan may still complete normally.
- [ ] Tests cover the cancellation path.
