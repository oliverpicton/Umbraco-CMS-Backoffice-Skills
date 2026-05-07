# Iteration 1 Observations — `umbraco-modals` skill eval

## Headline numbers (from `benchmark.md`)

| Metric | With skill | Without skill | Delta |
|---|---|---|---|
| Pass rate | 84% | 76% | +8 pp |
| Time | 174 s | 216 s | **−42 s** |
| Tokens | 33,197 | 46,971 | **−13,774** |

The pass-rate delta looks small, but the skill saves significant time and tokens — agents reach the right answer faster. Most of the +8 pp pass-rate comes from eval 1 alone, where the assertions were misaligned (see below).

## Per-eval pass rate (with / without)

- **Eval 1 — junior confirm dialog**: 4/10 vs 1/10. Both configurations used `umbConfirmModal`, but the assertions I wrote were calibrated to the custom-token path. Eval needs rebalancing.
- **Eval 2 — AngularJS edit settings**: 10/10 vs 9/10. without_skill scored 9 only because it used `umbOpenModal()` (which the skill doesn't mention) instead of `UMB_MODAL_MANAGER_CONTEXT.open`.
- **Eval 3 — deep-link sidebar**: 10/10 vs 10/10. Agent figures out `UmbModalRouteRegistrationController` from source either way. Skill saves time, not correctness.
- **Eval 4 — C# edit product**: 8/10 vs 8/10. Both configurations put a `fetch()` inside the modal element. Either the prompt or the assertion needs sharpening.
- **Eval 5 — tree configure sidebar reuse**: 10/10 vs 10/10. Both configurations found the `modal.key` shared-key trick from reading source.

## Things the graders surfaced about the skill itself

1. Skill doesn't mention **`umbConfirmModal`** — the built-in helper for Yes/No confirms. Custom-token approach is overkill for that case and the agents found the helper anyway.
2. Skill doesn't mention **`umbOpenModal()`** — the cleaner alternative to consuming `UMB_MODAL_MANAGER_CONTEXT` directly.
3. The skill's import path for `UmbModalRouteRegistrationController` says `@umbraco-cms/backoffice/modal` — the actual package is `@umbraco-cms/backoffice/router`.
4. The skill's manifest example uses `element: () => import(...)`. The actual `ManifestModal` field may be `js:` — needs verification.
5. Skill doesn't teach the **`modal.key` reuse pattern** for sidebars that should replace rather than stack on repeated invocation. Both eval 5 agents discovered it from source.

## Things the graders surfaced about my assertions

- Eval 1 assertions 1-9 assume custom token + element + manifest path; they all fail when the agent (correctly) uses the built-in `umbConfirmModal`. The eval rewards verbose code over idiomatic code. **Fix in iter 2:** rewrite assertions to test outcomes, not implementation path.
- Eval 2 assertion that `consumeContext(UMB_MODAL_MANAGER_CONTEXT)` is used is over-prescriptive — `umbOpenModal()` is equivalent and arguably preferable. **Fix:** accept either.
- Eval 3 assertion about the import path was wrong (I said `/modal`, actual is `/router`). **Fix:** correct the import path.
- Eval 3 manifest assertion uses `element:` field name; should verify whether `ManifestModal` actually expects `js:`.
- Eval 4 "no HTTP in modal" assertion goes further than the prompt — the prompt only forbids the PUT, not GETs. **Fix:** either tighten prompt to require caller passes the full product as data, or relax the assertion.
- Eval 5 "no naive open" negative assertion is redundant once any positive reuse mechanism (route registration, explicit reject, or shared key) passes — adds no discrimination.
- Across most evals: no assertion checks that the **token alias** matches the **manifest alias** — a typo would silently break the modal at runtime.

## Suggested skill changes for iteration 2

1. Add a **"Decision tree"** section near the top: "Need a confirm? → `umbConfirmModal`. Need a custom dialog? → custom token+element. Need deep-linking? → `UmbModalRouteRegistrationController`. Need sidebar reuse? → pass `modal.key`."
2. Replace the long token+element scaffold with a **shorter `umbConfirmModal` example first**, then introduce the custom-token path for cases that genuinely need it.
3. Mention `umbOpenModal()` as the **default** way to open a modal; show consuming `UMB_MODAL_MANAGER_CONTEXT` only when you need the manager directly (e.g. listing open modals).
4. Fix the import path for `UmbModalRouteRegistrationController` (`/router`).
5. Verify the `ManifestModal` element field (`element:` vs `js:`) against the actual TS types and fix the example.
6. Add a **"Pitfalls"** subsection covering: token alias must match manifest alias; sidebars opened from per-item actions need `modal.key` to replace rather than stack; modal element shouldn't make API calls — caller fetches/passes data.
7. Either bundle a **scaffolding script** (token + element + manifest skeleton) or split the existing minimal examples into a `references/scaffolds.md` so the SKILL.md body stays under 500 lines.

## Suggested assertion changes for iteration 2

- Move from implementation-path assertions to outcome assertions where possible.
- Add an alias-matching assertion (token alias literal matches manifest alias literal).
- Tighten or relax eval 4 prompt vs assertion 8 to remove ambiguity.
- Drop the eval 5 redundant negative assertion.
- Correct eval 3 assertion 2 (import path) and assertion 8 (manifest field name).
