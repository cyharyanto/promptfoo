# Grader output parser hardening plan

## Summary

**Context:** Model-graded assertions convert grader-model responses into pass/fail scores through JSON or Y/N parsing.

**Problem:** Several parsers accept parseable data from otherwise free-form responses, including the first JSON-looking object or a terminal Y/N marker.

**Impact:** If target evidence steers a grader, the injected response only needs to include pass-like data for the runner to record a falsified result.

**Recommendation:** Tighten grader response contracts so malformed, extra, or ambiguous output fails closed instead of being mined for pass-like fragments.

## Evidence

Source areas to update:

- `src/matchers/rubric.ts` — JSON grading extracts objects from string output.
- `src/matchers/llmGrading.ts` — closed-QA checks the final Y/N and G-Eval extracts a JSON-looking substring.

## What I Found

The parser layer is the fallback control after a prompt-injection attempt reaches a grader. Today it is permissive enough that injected free text can still become a recorded score if it includes a valid-looking object or final letter.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Require strict whole-response parsing and reject extra text, multiple objects, unknown fields, and ambiguous terminal markers. | Strong source-only enforcement and provider-agnostic. | May surface existing malformed grader outputs as failures. |
| B | Use provider-native structured output or tool schemas where supported, with strict fallback parsing elsewhere. | Strongest enforcement for capable providers. | Requires provider capability branching. |
| C | Keep permissive parsing but lower confidence in results. | Minimal compatibility risk. | Does not close the injection amplification path. |

## Recommended Plan

1. Define a strict parse contract for each grader family: llm-rubric/search/trajectory JSON, G-Eval score JSON, factuality category JSON, and closed-QA Y/N.
2. Reject responses with extra non-whitespace text, multiple JSON objects, missing required fields, unknown critical fields, or ambiguous terminal letters.
3. Use provider-native structured-output or tool schemas where the configured provider supports them, with a strict parser fallback.
4. Add tests showing injected prose plus a pass object is rejected rather than scored.
5. Document any compatibility flag if maintainers decide a transition period is needed.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Grader parsers fail closed on extra text and multiple result objects.
- [ ] Closed-QA no longer treats arbitrary prose ending in Y/N as a valid result unless it matches the full expected shape.
- [ ] Tests cover injected pass objects and injected terminal letters.
