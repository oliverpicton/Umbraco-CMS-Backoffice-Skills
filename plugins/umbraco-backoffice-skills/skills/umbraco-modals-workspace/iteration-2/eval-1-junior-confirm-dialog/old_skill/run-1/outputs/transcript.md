# Transcript

## What I produced

A minimal, working example of an Umbraco backoffice dashboard element that guards a delete button with a built-in "Are you sure?" confirmation dialog, using the standard Umbraco approach.

## Files generated

| File | Purpose |
|---|---|
| `confirm-delete-dashboard.element.ts` | Dashboard web component with the delete button and confirm-dialog logic |
| `manifest.ts` | Extension manifest to register the dashboard in the backoffice |
| `transcript.md` | This file |

## Reasoning

### What "popup" means in the backoffice

In Umbraco backoffice terminology, the standard pattern for an "Are you sure?" prompt is called a **confirm dialog** — it is a modal of type `dialog` (centered on screen, with a dark overlay). The user is not expected to build a custom modal for this; Umbraco ships a built-in one.

### The right API: `umbConfirmModal`

The backoffice exposes two equivalent ways to show a confirm dialog:

1. **`umbConfirmModal(host, options)`** — a convenience function imported from `@umbraco-cms/backoffice/modal`. This is the idiomatic, minimal approach and what most internal Umbraco packages use (e.g., `delete-folder.action.ts`, `delete.action.ts` in user bulk actions).

2. **`umbOpenModal(host, UMB_CONFIRM_MODAL, { data: options })`** — lower-level, uses the generic open function with the `UMB_CONFIRM_MODAL` token. Functionally identical; `umbConfirmModal` is just a thin wrapper.

Both return a **Promise**:
- Resolves (`void`) when the user clicks the confirm button.
- Rejects when the user clicks Cancel or presses Escape.

This means the pattern is always:

```typescript
try {
    await umbConfirmModal(this, { ... });
} catch {
    return; // cancelled
}
// proceed with deletion
```

No modal extension registration is needed — `UMB_CONFIRM_MODAL` is built into the framework.

### Dialog options used

| Option | Value | Reason |
|---|---|---|
| `headline` | `'Delete record'` | Short title shown at the top of the dialog |
| `content` | `'Are you sure? ...'` | The body message (accepts string or Lit TemplateResult) |
| `color` | `'danger'` | Makes the confirm button red — the correct UX for destructive actions |
| `confirmLabel` | `'Yes, delete'` | Overrides the default "Confirm" label so the button is explicit |

The cancel button is automatically provided and labelled "Cancel" by default.

### Dashboard element structure

The dashboard extends `UmbLitElement` (the standard Umbraco Lit base class) and uses UUI components (`uui-box`, `uui-button`) which are globally available in the backoffice — no separate import needed for those custom elements.

`umbConfirmModal` is called with `this` as the host so the modal is properly associated with this element's context tree.

### What is NOT needed for this scenario

- A custom modal token file — not needed because `UMB_CONFIRM_MODAL` is built-in.
- A custom modal element file — same reason.
- A `modal` entry in the manifest — same reason.
- `UMB_MODAL_MANAGER_CONTEXT` injection — `umbConfirmModal` handles this internally.

## Caveats

- The `#deleteRecord()` method is a stub with a `console.log`. Replace it with your real repository or API call.
- The dashboard is registered in `Umb.Section.Content`. Change the `match` value in `manifest.ts` to target a different section.
- If you need Yes/No labels that are localized, replace the string literals with `this.localize.term('...')` calls (requires `UmbLocalizationController` or the `UmbLitElement` localize mixin).
- `umbConfirmModal` is the preferred pattern as of Umbraco 14+ (Bellissima / latest). Do not use the older `UMB_MODAL_MANAGER_CONTEXT.open(...).onSubmit()` pattern for confirm dialogs — it is more verbose and offers no advantage here.
