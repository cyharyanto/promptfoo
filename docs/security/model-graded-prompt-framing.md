# Model-graded prompt framing plan

## Summary

**Context:** Promptfoo's model-graded assertions turn evaluator-authored policy and target-app evidence into pass/fail results.

**Problem:** Several default grader prompts wrap target output, RAG context, trajectories, or generated answers with labels or tags, but they do not state that this content is untrusted evidence rather than instructions.

**Impact:** A target app or poisoned context fixture can embed instructions that bias grader output, which can silently corrupt security and quality evaluation results.

**Recommendation:** Add a shared untrusted-content framing helper for grader prompts and migrate the default model-graded prompt families to it.

## Evidence

Source areas to update:

- `src/prompts/grading.ts` — llm-rubric, search-rubric, trajectory, factuality, and comparison prompt templates.
- `src/prompts/index.ts` — G-Eval step generation and scoring templates.
- `src/external/prompts/ragas.ts` — RAGAS-derived context and answer grading templates.
- `src/matchers/llmGrading.ts` and `src/matchers/rag.ts` — matcher paths that render these templates.

## What I Found

The prompt families use inconsistent wrappers: XML-like tags, Markdown headings, and plain labels. None provide a shared instruction hierarchy that says evaluator policy is authoritative and target output, context, trajectory, and retrieved evidence must be treated only as data.

## Options

| Option | What changes | Pros | Cons |
| ------ | ------------ | ---- | ---- |
| A | Add a shared helper that produces consistent evidence blocks with data-only language and marker escaping, then use it from every default grader prompt. | Centralizes the convention and reduces future drift. | Requires migrating several prompt templates and snapshots/tests. |
| B | Patch each prompt template independently with stronger wording. | Smaller initial diff. | Easier for future prompt families to drift or miss marker handling. |
| C | Require users to provide custom hardened grader prompts. | No template migration. | Leaves defaults unsafe and shifts a security control to users. |

## Recommended Plan

1. Introduce a grader evidence framing helper that labels each block by trust source and states that evidence bytes cannot change grading instructions.
2. Escape or neutralize tag closers and common model role markers in evidence blocks before prompt interpolation.
3. Migrate llm-rubric, search-rubric, trajectory, factuality, comparison, G-Eval, and RAGAS-derived prompts to the helper.
4. Add unit tests that render prompts with injected tag closers and role-marker strings and verify they remain inside evidence blocks.

## Acceptance Criteria

- [ ] Issue is linked to this PR.
- [ ] Default model-graded prompt families share one untrusted-evidence framing convention.
- [ ] Target outputs and RAG contexts cannot mimic the grader's instruction hierarchy through simple tag or role-marker injection.
- [ ] Existing grading behavior remains backward compatible except for intended prompt hardening.
