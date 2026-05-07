# Suggested feedback per run — paste into matching boxes in `review.html`

Each section below corresponds to one run in the viewer. Edit, trim, or paste verbatim.

---

## Eval 1 — junior confirm dialog — **with_skill**

> The skill walked the agent down the custom-token path, but for a Yes/No confirm the right answer is the built-in `umbConfirmModal` helper from `@umbraco-cms/backoffice/modal`. The agent eventually found it on its own. The skill should surface this helper as the first-line answer for confirm dialogs — custom tokens are overkill for the common case. Add a "use this for confirms" pointer near the top.

---

## Eval 1 — junior confirm dialog — **without_skill**

> Code is clean and idiomatic — uses `umbConfirmModal` with `color: 'danger'`, which is exactly how Umbraco core does delete confirms. Confirms my suspicion that the skill has a coverage gap: the agent reaches the right answer faster *without* the skill because the skill points it at custom-token plumbing instead. Lesson: skill needs to explicitly recommend `umbConfirmModal` for confirms and only fall through to custom tokens when the dialog is non-trivial.

---

## Eval 2 — AngularJS edit settings — **with_skill**

> Solid full custom-token solution. Token / element / manifest / dashboard wiring all correct. The AngularJS-mapping comments (`$modal.open` → `await modalManager.open`) are exactly the explanation an old-Umbraco dev needs. One miss: the skill teaches consuming `UMB_MODAL_MANAGER_CONTEXT` directly. There's a cleaner top-level helper `umbOpenModal(host, TOKEN, { data })` that the without_skill agent used. Skill should mention both and recommend `umbOpenModal` as default.

---

## Eval 2 — AngularJS edit settings — **without_skill**

> Used `umbOpenModal()` and `UmbModalBaseElement` — actually a cleaner answer than with_skill. The `_submitModal` / `_rejectModal` helpers from `UmbModalBaseElement` are nicer than manually calling `modalContext.submit()` / `.reject()`. Skill should switch to teaching the `UmbModalBaseElement` extension pattern as default, not `implements UmbModalExtensionElement`.

---

## Eval 3 — deep-link sidebar — **with_skill**

> Routed sidebar wiring (`UmbModalRouteRegistrationController` + `addAdditionalPath` + `onSetup`) is correct. Important fix for the skill: this controller is exported from `@umbraco-cms/backoffice/router`, not `@umbraco-cms/backoffice/modal` — the skill's docs link / mental model points at the wrong package. Also, the `observeRouteBuilder` link-builder pattern is the canonical way to generate deep-linkable URLs and the skill doesn't currently mention it.

---

## Eval 3 — deep-link sidebar — **without_skill**

> Same correct pattern, similar quality. Notably this version used `js: () => import(...)` on the manifest where the skill's example shows `element: () => import(...)`. Worth checking which is the current `ManifestModal` field name and updating the skill if the skill's example is wrong / outdated. Also added a "URL structure" section in the transcript that's a great template for what the skill should explain to readers.

---

## Eval 4 — C# edit product — **with_skill**

> Files compile but the modal element does its own `fetch()` for the product on `connectedCallback`. The user explicitly said "I'll handle the PUT myself in the caller" — implying the modal should be a UI shell, not a network actor. The skill should add a "modal elements should not call APIs" principle: the caller fetches, passes data in via the token, and writes back after submit. Property action wiring and MVC analogies in the transcript are great — keep those.

---

## Eval 4 — C# edit product — **without_skill**

> Same fetch-inside-modal problem. Without explicit guidance, agents naturally couple data-loading to the modal — that's a common AI default. This is precisely the kind of thing skill content fixes: a one-line "the modal is a view, not a controller — caller passes data in" would steer both runs to the right shape. Property action / PUT separation here is correct and reusable.

---

## Eval 5 — tree configure sidebar reuse — **with_skill**

> Two reuse mechanisms layered (module-level `_activeModalContext` plus `modal.key`). Belt-and-braces, but the `modal.key` alone is enough — when the manager sees the same key it replaces in place. The skill should teach the `modal: { key: 'some-fixed-key' }` pattern as the *primary* answer for "open from each tree item without stacking", and explain *why* (manager keys modals by `key`, replace-on-match). Right now the skill says nothing about reuse.

---

## Eval 5 — tree configure sidebar reuse — **without_skill**

> Cleaner than with_skill — uses `modal.key` only, doesn't await the open call (so the action returns immediately and tree navigation isn't blocked). The "fire and open, never await" detail for sidebars-from-actions is worth lifting into the skill — agents that await the modal in an action will block the UI in a way the user usually doesn't realise.

---

## Bonus general feedback (paste into eval 1 or wherever you want a catch-all)

Cross-cutting things the skill should add or fix:

1. A **decision-tree at the top**: confirm → `umbConfirmModal`. Custom dialog → custom token + element. Deep-linkable → `UmbModalRouteRegistrationController`. Reuse-not-stack sidebar → `modal.key`.
2. Default to **`umbOpenModal(this, TOKEN, { data })`** for opening; only consume `UMB_MODAL_MANAGER_CONTEXT` directly when you need the manager itself.
3. Default to **extending `UmbModalBaseElement<Data, Value>`** for modal elements (gives `modalContext`, `data`, `_submitModal`, `_rejectModal` for free) over `implements UmbModalExtensionElement`.
4. Fix the import path for `UmbModalRouteRegistrationController` — it's in `@umbraco-cms/backoffice/router`.
5. Verify the manifest element field — `js:` vs `element:` — against current `ManifestModal` typings and update the example.
6. Add a **"Pitfalls"** section: token alias must equal manifest alias; modal element should not call APIs; sidebars opened from per-item actions need `modal.key` to replace not stack; don't `await` an open() inside an entity action that's meant to fire and forget.
