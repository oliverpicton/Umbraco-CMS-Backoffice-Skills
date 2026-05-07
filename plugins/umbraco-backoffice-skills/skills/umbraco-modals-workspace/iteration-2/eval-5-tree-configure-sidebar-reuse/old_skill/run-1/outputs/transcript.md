# transcript.md

## What I produced

Five TypeScript files that together implement a "Configure" entity action on a customer tree with sidebar reuse.

## Files generated

| File | Role |
|---|---|
| `customer-configure-modal.token.ts` | `UmbModalToken` definition for the sidebar |
| `customer-configure-modal.element.ts` | Sidebar Lit element (`UmbModalExtensionElement`) |
| `customer-configure.context.ts` | Shared `CustomerConfigureContext` that manages the one-at-a-time sidebar |
| `customer-configure-entity-action.ts` | `UmbEntityActionBase` subclass that delegates to the context |
| `customer-section.element.ts` | Example section / tree-root element that provides the context |
| `manifests.ts` | Extension manifests (`modal` + `entityAction`) |

---

## Reasoning

### Why a shared context is needed

Each entity action class is instantiated **per tree item** by `umb-extension-with-api-slot`. When the user clicks "Configure" on customer A, an action instance is created for that item and it opens a modal. When they click "Configure" on customer B (without closing the sidebar), a **different** action instance runs. The two instances share no state by default, so without coordination a second sidebar would stack on top of the first.

The fix is a singleton `CustomerConfigureContext` provided once at the section/tree level. Every action instance consumes it. The context holds a reference to the currently open `UmbModalContext` and calls `reject()` on it before opening a new one.

### How the reuse mechanism works

1. `CustomerConfigureContext` is provided by the section element on startup.
2. Each `CustomerConfigureEntityAction.execute()` calls `context.openForCustomer(unique, name)`.
3. Inside `openForCustomer`:
   - If `#activeModal` exists and is not yet resolved, `this.#activeModal.reject({ type: 'close' })` is called. This is the same path that pressing Escape or clicking the sidebar's X button takes — it triggers the UUI close animation and the modal manager removes the entry.
   - A new modal is opened immediately via `modalManager.open(this, CUSTOMER_CONFIGURE_MODAL, { data: {...} })`.
   - The method awaits `modal.onSubmit()` (catching rejection) so the action's execute promise resolves cleanly after the sidebar is dismissed.
4. The sidebar element (`customer-configure-modal.element.ts`) reads `this.modalContext.data` to display the correct customer.

### Why `reject()` rather than `close()` / `submit()`

`UmbModalManagerContext.close(key)` calls `forceResolve()` which resolves if `#submitIsGood` is true and rejects otherwise. Because the sidebar was never submitted, `#submitIsGood` is `false`, so `forceResolve()` would reject too. Calling `reject()` directly is more explicit. Both result in the modal's promise rejecting and the UUI element closing.

### The `modal.key` approach (not used)

`UmbModalConfig` has an optional `key` field. When the same key is passed to `modalManager.open()`, `appendToFrozenArray` replaces the entry in the modals array. However, this replaces the **`UmbModalContext` object reference** in the store; the old `umb-modal` DOM element that was rendered still holds a reference to the old context. The replacement does not cause the existing `umb-modal` to re-initialise itself with new data. So the key trick does not achieve sidebar reuse on its own and the explicit `reject()`-then-`open()` pattern is required.

---

## Caveats

- **`customerName` lookup**: The action uses `Customer ${unique}` as a placeholder name. In production, look up the customer name from a repository before calling `openForCustomer`.
- **`forEntityTypes`**: Replace `'my-customer'` in `manifests.ts` with the actual entity type string your tree items use.
- **Context provision point**: `CustomerConfigureContext` must be provided by an element that is an ancestor of all tree items that carry the action. The section element is the natural place; if your section element is already defined, add `new CustomerConfigureContext(this)` to its constructor instead of creating a new section element.
- **Save logic**: The modal element's `#handleSave` calls `submit()` after `updateValue`. Add your actual API call (e.g. a repository `save()`) before calling `submit()`.
