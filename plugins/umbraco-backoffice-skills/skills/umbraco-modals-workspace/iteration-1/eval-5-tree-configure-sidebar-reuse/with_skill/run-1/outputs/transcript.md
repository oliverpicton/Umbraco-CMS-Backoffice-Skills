# Transcript

## What I produced

A complete implementation of a "Configure" entity action that opens a sidebar modal for a customer tree node, with the specific behavior that clicking a second customer while the sidebar is already open **replaces** the existing sidebar rather than stacking a new one on top.

## Files generated

| File | Purpose |
|---|---|
| `customer-configure-modal.token.ts` | `UmbModalToken` defining the sidebar's data shape (`customerUnique`, `customerName`) and defaults (type: sidebar, size: medium) |
| `customer-configure-modal.element.ts` | The sidebar's Lit element — receives `modalContext` as a property injected by the modal system, renders a form with the customer's configuration |
| `customer-configure.entity-action.ts` | `UmbEntityActionBase` subclass wired to the modal manager; contains the replace-not-stack logic |
| `manifests.ts` | Extension manifests for both `modal` and `entityAction` types |
| `index.ts` | Public barrel export |
| `transcript.md` | This file |

## Reasoning / approach

### Modal token and element

Standard pattern from the Umbraco docs and the `examples/custom-modal` reference. The token defines the alias `My.CustomerConfigure.Modal`; the manifest lazy-imports the element by that alias. The element implements `UmbModalExtensionElement` implicitly (it receives `modalContext` as a `@property`).

### Replace-not-stack mechanism

This is the crux of the question. Two complementary techniques are used together:

**1. Explicit close before open (primary mechanism)**

A module-level variable `_activeModalContext` holds the `UmbModalContext` returned by the last `modalManager.open()` call. Because the variable is at module scope (not instance scope), every instance of `CustomerConfigureEntityAction` — one is created per tree-item click — shares the same reference.

When `execute()` is called for a new customer:
1. If `_activeModalContext` is set and not yet resolved, `reject({ type: 'replaced' })` is called on it. This calls the context's internal `forceResolve()` path, removing it from the modal manager's list and resolving the old promise as a rejection.
2. A new `UmbModalContext` is opened for the new customer and stored in `_activeModalContext`.
3. `onSubmit()` is awaited; when it settles (save or close), `_activeModalContext` is cleared.

**2. Fixed modal key (belt-and-suspenders)**

The `open()` call includes `modal: { key: 'my-customer-configure-sidebar' }`. The modal manager uses `appendToFrozenArray` with a uniqueness predicate `entry.key === modalContext.key`, meaning if a context with that key is somehow still in the array, the new one replaces it at the same position. This prevents any race-condition edge case where the old context was already resolved before `reject()` is called.

### Entity action wiring

`ManifestEntityAction` with `forEntityTypes: ['my-customer']` targets every tree item whose entity type string matches. The `api` property lazy-imports the action class. The action consumes `UMB_MODAL_MANAGER_CONTEXT` via `this.getContext()`, which is inherited from `UmbControllerBase` through `UmbEntityActionBase`.

### Customer name

The entity action includes a stub `#fetchCustomerName()` method. In production, replace this with a repository call:

```typescript
const repo = await this.getContext(YOUR_CUSTOMER_ITEM_REPOSITORY_CONTEXT);
const { data } = await repo.requestItems([unique]);
return data?.[0]?.name ?? unique;
```

## Caveats / things I'm not sure about

- **Module-level state lifetime**: The `_activeModalContext` variable lives for the lifetime of the JavaScript module (i.e., the browser session). If the user navigates away and back without a full page reload, the reference might point to a stale context. The `isResolved()` guard handles this case — a resolved context will not be re-rejected.

- **`forEntityTypes` string**: Set to `'my-customer'`. This must match the exact entity type string your tree's data source returns. Check your tree item repository's `entityType` field.

- **`onSubmit()` vs promise chaining**: The docs show `modalContext.onSubmit().then(...).catch(...)`. Using `await` with `.catch()` is equivalent and works fine, but if you need to react to submission synchronously in the same tick, use the `.then()` form.

- **Module-level singleton vs context-based singleton**: An alternative is to store the active modal context in a custom Umbraco context (registered via the extension registry) so it survives across distinct controller host trees. The module-level approach works for a single-section tree but may not work correctly if multiple independent trees can show the Configure action simultaneously.

- **`ManifestModal` import**: Imported from `@umbraco-cms/backoffice/extension-registry`. If your Umbraco version does not export `ManifestModal` from that path, import it from `@umbraco-cms/backoffice/modal` instead.
