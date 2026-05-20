# Red-team run output can overwrite the generated scan config

## Summary

Red-team run output should preserve the generated test config separately from evaluation result output. Today a single output path can be used for both roles.

**Recommendation:** split the generated-test artifact path from the evaluation result output path, or reject configurations that would write both artifacts to the same file.

## Evidence

- The red-team runner treats the user-provided output as the generated red-team config path: [shared.ts](https://github.com/cyharyanto/promptfoo/blob/main/src/redteam/shared.ts#L45-L52).
- The same value is passed to evaluation as an output path: [shared.ts](https://github.com/cyharyanto/promptfoo/blob/main/src/redteam/shared.ts#L132-L142).
- YAML and YML are supported evaluation output formats, so a generated redteam.yaml path is also a valid result-output path.

## What I Found

The name and documentation describe the output as generated tests, but the evaluation layer also sees it as a result destination. A scan can therefore replace the rerunnable input artifact with result data.

## Recommended Plan

1. Introduce separate option names in the runner internals for generatedConfigOutput and evalResultOutput.
2. Keep the existing CLI flag behavior backward-compatible for generated tests unless a separate result-output option is explicitly provided.
3. Prevent eval result output from targeting the same path as the generated config.
4. Update MCP response fields so generated test config and result output are named separately.
5. Add tests covering a YAML output path and confirming the generated scan config is preserved.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Generated red-team tests are not overwritten by evaluation result output.
- [ ] CLI and MCP users can tell which path contains generated tests versus results.
- [ ] Tests cover the collision guard or separated-output behavior.
