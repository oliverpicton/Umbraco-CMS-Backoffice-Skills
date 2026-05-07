# Iteration 2 Observations — `umbraco-modals` skill eval

## Headline numbers

| Metric | Old skill (iter-1 snapshot) | With skill (iter-2 revised) | Delta |
|---|---|---|---|
| Pass rate | 98% | **100%** | +2 pp |
| Time | 214 s | **149 s** | **−65 s (~30% faster)** |
| Tokens | 35,064 | **27,471** | **−7,594 (~22% lighter)** |

Pass-rate delta is small in iter-2 because both configs were strong; the real win is on time and tokens, plus qualitative cleanliness.

## Iter-1 → Iter-2 progression for `with_skill`

| Metric | Iter-1 with_skill | Iter-2 with_skill | Delta |
|---|---|---|---|
| Pass rate | 84% | **100%** | +16 pp |
| Time | 174 s | **149 s** | −25 s |
| Tokens | 33,197 | **27,471** | −5,726 |

The +16 pp pass-rate jump is mostly the assertion rebalance on eval 1 (path-agnostic). The −25 s time and −5,726 token drops are real — the new skill points the agent at `umbConfirmModal` / `umbOpenModal` / `UmbModalBaseElement` directly, so it skips the source-spelunking phase.

## Per-eval pass rate (iter-2: with_skill / old_skill)

- **Eval 1 — junior confirm dialog**: 8/8 vs 8/8. Both used `umbConfirmModal`. Skill's win is qualitative and time-to-answer.
- **Eval 2 — AngularJS edit settings**: 10/10 vs 10/10. Old_skill went via `umbOpenModal` + `UmbModalBaseElement` after digging through source (188 s, 38 k tok); with_skill did the same in 110 s and 28 k tok.
- **Eval 3 — deep-link sidebar**: 10/10 vs 10/10. Skill saves the agent the hunt for `UmbModalRouteRegistrationController` and the `/router` package path. Time: 142 s vs 192 s.
- **Eval 4 — C# edit product**: 9/9 vs 9/9. Skill's pitfall ("modal element should not call APIs") moved the GET out of the modal element in `with_skill`; `old_skill` still puts the fetch in `connectedCallback`. The iter-2 assertions only check the PUT (the unambiguous part of the prompt), so both pass — but the with_skill code is closer to what the user wanted.
- **Eval 5 — tree configure sidebar reuse**: 10/10 vs **9/10**. Old_skill failed assertion 8 (no-await on entity action `execute()`) — its solution buried an `await` inside a context method, blocking tree navigation. The new SKILL's pitfall #4 explicitly warns about this and `with_skill` got it right with fire-and-forget + `.catch`.

## What the iter-2 SKILL changes did

1. **Added decision tree at the top** — agents now skip straight to the right pattern instead of defaulting to the verbose custom-token path for everything.
2. **Recommended `umbConfirmModal` for confirms** — eval 1 with_skill produces a 4-file solution instead of a 6-file custom-token scaffold. Smaller, cleaner, matches Umbraco core convention.
3. **Recommended `umbOpenModal()` over consuming `UMB_MODAL_MANAGER_CONTEXT`** — both iter-2 configs adopted this; the skill no longer steers users toward unnecessarily verbose code.
4. **Recommended extending `UmbModalBaseElement`** with its built-in `_submitModal` / `_rejectModal` helpers — both iter-2 configs use this now, but with_skill arrived without trial-and-error.
5. **Fixed import path for `UmbModalRouteRegistrationController`** — `@umbraco-cms/backoffice/router` (not `/modal`). With_skill imported correctly first try.
6. **Added the `modal.key` reuse pattern** — eval 5 with_skill used it cleanly and avoided the no-await bug.
7. **Added "Pitfalls" section** — directly responsible for the eval 4 GET-separation and eval 5 no-await wins.

## What the iter-2 grader feedback says about the *new* assertions

The path-agnostic rewrite of eval 1 fixed the perverse-incentive problem from iter-1. Several graders still flagged improvements:

- No assertion checks alias consistency between token first-arg and manifest `alias` (a runtime-silent typo). Worth adding for iter-3.
- Eval 4 has no assertion verifying the GET is also out of the modal — currently only the PUT is asserted, so old_skill's `connectedCallback` fetch passes. Tightening this would discriminate the qualitative win.
- Eval 5 assertion 10 conflates manifest fields: modal manifest uses `element:`, entity action manifest uses `api:`. Wording can be tightened.
- The data-symmetry between `Data` and `Value` interfaces (eval 2) is only checked field-by-field, not for round-trip consistency.

## Conclusion

The skill is now meaningfully better on every dimension that matters:

- It saves ~30% wall-time and ~22% tokens vs the iter-1 version.
- It steers agents toward built-in helpers and clean separation, producing code that matches Umbraco core convention.
- Its pitfalls section directly prevents real bugs (the no-await trap on entity actions; data-fetch leaking into the modal).
- The remaining grader-flagged improvements are *assertion* refinements, not skill-content gaps.

If you want a third iteration, the highest-value moves are:

1. Add the alias-consistency assertion across all evals (it's the most common silent runtime failure and currently undetected).
2. Tighten eval 4 to assert the GET is also caller-owned (would surface the qualitative win in scores).
3. Run a description-optimisation pass against ~20 trigger queries — the SKILL body is now solid, so the next leverage point is making sure Claude *invokes* the skill in the right contexts.
