# What I produced

## Files generated

| File | Purpose |
|---|---|
| `edit-settings-modal.token.ts` | Defines `UmbModalToken` with typed `Data` (in) and `Value` (out) interfaces |
| `edit-settings-modal.element.ts` | The modal web component — form UI + submit/cancel wiring |
| `edit-settings-dashboard.element.ts` | Dashboard that opens the modal and reads back the form values |
| `manifest.ts` | Extension registry entries for both modal and dashboard |

---

## The Angular-to-Umbraco 17 mapping

### Angular (old)

```js
$modal.open({ ... }).result.then(function(result) {
  $scope.name = result.name;
});
```

### Umbraco 17 (new)

```ts
const result = await umbOpenModal(this, EDIT_SETTINGS_MODAL_TOKEN, {
  data: { name: this._name, description: this._description, enabled: this._enabled },
}).catch(() => undefined);

if (result) {
  this._name        = result.name;
  this._description = result.description;
  this._enabled     = result.enabled;
}
```

Both are promise-based. The `.catch(() => undefined)` handles the cancel/dismiss case, just as Angular's `.result.catch()` did.

---

## Key concepts

### UmbModalToken

`new UmbModalToken<DataType, ValueType>(alias, config)` replaces the ad-hoc string identifiers used in angular-ui. It provides full TypeScript generics so the compiler knows what data goes in and what value comes out.

### Two generic params

- **DataType** — read-only input you pass when opening (`data: { ... }` in the `open` call). Available as `this.data` inside the modal element.
- **ValueType** — what the modal returns. You build it up with `this.updateValue(partial)` inside the modal and then call `this._submitModal()`.

### UmbModalBaseElement

The simplest base class for a modal element. Extend it instead of `UmbLitElement` directly. It wires up `data`, `value`, `updateValue()`, `_submitModal()`, and `_rejectModal()` automatically by observing the injected `modalContext`.

### umbOpenModal helper

`umbOpenModal(host, token, args)` is a one-liner that internally:
1. Resolves `UMB_MODAL_MANAGER_CONTEXT` from the context API.
2. Calls `modalManagerContext.open(...)`.
3. Returns `modalContext.onSubmit()` — a `Promise<ModalValue>`.

If you need to hold onto the modal context (e.g. update its value from outside, or imperatively close it), use `UMB_MODAL_MANAGER_CONTEXT` directly and call `.open()` on it instead. Both patterns are shown in the official docs.

### Manifest alias must match token alias

The first argument to `UmbModalToken` (`'My.Dashboard.EditSettingsModal'`) must exactly match the `alias` field in the `ManifestModal` entry. The extension registry uses this to look up which element to render when the token is opened.

### umb-body-layout and the `actions` slot

`<umb-body-layout>` is the standard shell for sidebar and dialog modals. The `slot="actions"` projects content into the sticky footer bar, which is the conventional place for Save/Cancel buttons.

---

## Reasoning

The question is a direct migration question: replace the Angular promise with the Umbraco 17 equivalent. The answer is `umbOpenModal` (or `modalManagerContext.open().onSubmit()`). The code demonstrates:

1. A typed token — so the caller knows what shape of data to pass and what to expect back.
2. A modal element that reads `this.data` to pre-populate form fields and calls `updateValue` + `_submitModal` on Save.
3. A dashboard that `await`s the modal and uses the returned values to update its own reactive state.

No persistence layer is included, as requested.

---

## Caveats

- `uui-toggle` fires a DOM `change` event; the handler reads `.checked` from the target element. If the UUI toggle API changes, adjust accordingly.
- `umb-body-layout` requires `@umbraco-cms/backoffice/style` styles to be loaded (they are loaded globally in the backoffice shell, so this is normally fine in a package context).
- The dashboard manifest is registered under `Umb.Section.Content`. Change the `conditions` array to match the section where your real dashboard lives.
- `umbOpenModal` is imported from `@umbraco-cms/backoffice/modal`. Verify the exact export name in the version of `@umbraco-cms/backoffice` your project targets — it has been available since Umbraco 14 and is the recommended approach over the older `consumeContext(UMB_MODAL_MANAGER_CONTEXT, ...)` pattern for simple one-shot opens.
