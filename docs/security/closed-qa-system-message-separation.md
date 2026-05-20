# Closed-QA system-message separation plan

## Summary

**Context:** The model-graded closed-QA assertion asks a grading provider whether a submitted answer meets a criterion.

**Problem:** The current prompt renders task, submission, and criterion data inside a single system-role message together with the grader's instructions.

**Impact:** A target answer can include text that looks like a new grading instruction and have it delivered at the same prompt authority as the real grader policy.

**Recommendation:** Keep invariant grader policy in the system message and move all run-specific data into explicitly framed lower-authority evidence fields.

## Evidence

Source areas to update:

- `src/prompts/grading.ts` — `OPENAI_CLOSED_QA_PROMPT` defines a single system message that includes task, submission, and criterion variables.
- `src/matchers/llmGrading.ts` — `matchesClosedQa` renders that prompt with the target completion before calling the grading provider.

## What I Found

The closed-QA prompt uses a data block, but that block lives inside the system message. A crafted target answer can therefore try to close or supersede the data block from inside the highest-authority prompt role.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Split the prompt into a system message containing only grading policy and a user/data message containing task, criterion, and submission evidence. | Aligns prompt authority with trust boundaries. | Requires updating tests that snapshot or inspect rendered prompts. |
| B | Keep one message but add stronger delimiters and data-only text. | Smaller change. | Still puts untrusted evidence in the system role. |
| C | Replace closed-QA with another grader path. | Avoids this specific prompt. | Larger behavioral change and may break compatibility. |

## Recommended Plan

1. Convert the closed-QA default prompt to a multi-message structure where the system message contains only invariant instructions.
2. Put task, criterion, and submitted answer in a user/data message using the shared grader evidence framing convention.
3. Add tests with payloads that mimic `[END DATA]`, role markers, and grading instructions inside the submitted answer.
4. Preserve the existing Y/N semantics unless the parser-hardening PR changes the response contract at the same time.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Target submission text is no longer interpolated into the grader's system message.
- [ ] Task, criterion, and submission are framed as evidence that cannot change grading instructions.
- [ ] Existing closed-QA behavior remains compatible apart from prompt hardening.
