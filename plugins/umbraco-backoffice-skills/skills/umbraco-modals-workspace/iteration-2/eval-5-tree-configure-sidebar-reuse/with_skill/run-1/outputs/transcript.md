# Transcript

## What I produced

Four TypeScript files that together implement a "Configure" entity action on a customer tree that opens a sidebar and **replaces** it (never stacks) when the user clicks a different customer without closing the sidebar first.

## Files generated

| File | Purpose |
|---|---|
| `customer-configure-modal-token.ts` | `UmbModalToken` + shared alias constant + shared key constant |
| `customer-configure-modal.element.ts` | Sidebar element extending `UmbModalBaseElement`; reacts to in-place data replacement |
| `customer-configure-entity-action.ts` | `UmbEntityActionBase` subclass; opens the modal with the fixed key, fire-and-forget |
| `manifests.ts` | Registers the entity action and the modal; alias threaded through from the shared const |

## Reasoning

### Decision tree outcome

The scenario matches **SKILL.md Pattern 4 — Sidebar reuse (replace, don't stack)**:

- A custom sidebar (not a yes/no confirm, not a deep-link URL) rules out Pattern 1 and Pattern 3.
- The "replace, don't stack" requirement rules out a plain `umbOpenModal` call and points to the fixed `key` trick described in the decision table and Pattern 4.

### The replace-not-stack mechanism

`umbOpenModal` accepts an optional `modal.key` argument. The modal manager looks for any already-open modal whose key matches before mounting a new one. If found it replaces the data in-place; if not found it opens fresh. Passing the same `CUSTOMER_CONFIGURE_SIDEBAR_KEY` constant from every invocation means the second click on a different customer replaces the first sidebar's data rather than opening a second panel behind or on top.

### Fire-and-forget in the entity action

The entity action does **not** `await` the `umbOpenModal` call. Awaiting would block `execute()` until the user closed the sidebar, which would freeze the context menu and prevent further tree interaction. The pattern is: open and immediately return; let the sidebar manage its own lifecycle.

### Observing `modalContext.data` inside the modal element

When the modal manager replaces a modal in-place it may reuse the existing custom element rather than mounting a fresh one. If the element is reused, `connectedCallback` does not fire again, so seeding state from `this.data` in `connectedCallback` alone would leave the sidebar showing stale data. The fix is to observe `this.modalContext?.data` (an `UmbObservable`) inside `connectedCallback` and react to each emission. This guarantees the element refreshes whenever new `data` is pushed, regardless of whether it was freshly mounted or reused.

### Alias pinning

Both the token and the modal manifest use `CUSTOMER_CONFIGURE_MODAL_ALIAS`. A string mismatch between these two causes the modal to silently fail to open — pinning to a shared `const` is the recommended prevention.

## Caveats

- `#loadCustomerConfig` is a stub. Replace the stub body with a real repository or API call (`this.#repo.requestById(unique)`). The loading flag and state fields are wired and ready.
- `forEntityTypes` in the manifest uses `'my-customer'` as a placeholder. Replace it with the actual entity type string registered by your customer tree.
- The sidebar currently has no save button because the question only asked for a configuration viewer. If editing is required, add `updateValue({...})` + `_submitModal()` on a Save button, and type `CustomerConfigureModalValue` accordingly.
- The `observe` call uses `'_observeModalData'` as the controller key so it can be cleaned up by the base element's disconnect lifecycle. This is idiomatic Umbraco `UmbLitElement` usage.
