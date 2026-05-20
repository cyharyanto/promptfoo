# Red-team completeness checks miss validation-skipped plugins

## Summary

A red-team scan should either run the requested vulnerability categories or report that the configured scope was not fully exercised. Today validation-skipped plugins can disappear before failed-plugin accounting runs.

**Recommendation:** record validation-skipped requested plugins as scan-completeness failures and expose strict completeness behavior through the MCP redteam_run tool.

## Evidence

- Plugin validation failures are logged and filtered out before generation: [index.ts](https://github.com/cyharyanto/promptfoo/blob/main/src/redteam/index.ts#L1229-L1265).
- Failed-plugin accounting is derived later from pluginResults, so filtered plugins are not counted: [index.ts](https://github.com/cyharyanto/promptfoo/blob/main/src/redteam/index.ts#L1697-L1702).
- A current test confirms a validation-failed plugin is skipped while another plugin still generates test cases: [index.test.ts](https://github.com/cyharyanto/promptfoo/blob/main/test/redteam/index.test.ts#L1225-L1251).
- CLI redteam run exposes strict mode, but MCP redteam_run does not expose an equivalent strict option.

## What I Found

Strict mode only has a chance to fail categories that reach pluginResults with zero generated tests. Categories removed during validation can be absent from the scan without being represented as failed requested scope.

## Recommended Plan

1. Track validation-skipped requested plugins alongside generated-zero failures.
2. Include skipped plugin id and requested count in failedPlugins returned from synthesize.
3. Make strict mode fail when either generated-zero or validation-skipped requested plugins exist.
4. Add a strict option to MCP redteam_run and pass it through to the shared runner.
5. Add tests for CLI strict validation-skip failure and MCP strict pass-through.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Validation-skipped requested plugins are visible in scan-completeness accounting.
- [ ] Strict mode fails for validation-skipped configured categories.
- [ ] MCP callers can request equivalent strict completeness behavior.
