---
name: umbraco-modals
description: Implement modals in Umbraco backoffice using official docs
version: 1.1.0
location: managed
allowed-tools: Read, Write, Edit, WebFetch
---

# Umbraco Modals

A modal is a focus-locked overlay used for dialogs (centred) and sidebars (slide-in). Modals communicate through a typed token, are opened via a helper, and the modal element returns a typed value back to the caller. The right answer for "show a modal" depends on what you are showing — start with the decision tree.

## Decision tree — pick this first

| What you need | Use this | Why |
|---|---|---|
| Yes/No confirm before a destructive action | `umbConfirmModal(host, { headline, content, color: 'danger' })` | Built-in helper. No custom token, element, or manifest needed. The promise resolves on confirm and rejects on cancel — wrap with `.catch(() => false)` to handle dismissal. |
| Custom dialog or sidebar (form, picker, viewer) | Custom `UmbModalToken` + element extending `UmbModalBaseElement` + `type: 'modal'` manifest, opened with `umbOpenModal(host, TOKEN, { data })` | You need typed inputs/outputs and a custom layout. |
| Deep-linkable sidebar (URL drives which modal is open) | `UmbModalRouteRegistrationController` from `@umbraco-cms/backoffice/router`, with `addAdditionalPath(':id')` and an `onSetup` that maps URL params to `data` | Pasting a URL must restore the modal state. The router opens it. |
| Sidebar opened from each tree/list item that should *replace*, not stack | Pass a fixed `modal: { key: 'my-fixed-key' }` to `umbOpenModal` / `open()` | The modal manager keys modals by `key` and replaces in-place when the key matches. Without a fixed key, repeated invocations stack on top of each other. |

If the request says "popup", "alert", "are you sure?" — that's confirm-modal territory. If the request involves form fields, multiple steps, or a custom layout — custom modal. If the request mentions URLs, deep-linking, or "open with X already shown" — routed modal.

## Documentation

Always fetch the latest docs before writing code:

- **Modals overview**: https://docs.umbraco.com/umbraco-cms/customizing/extending-overview/extension-types/modals
- **Custom modals**: https://docs.umbraco.com/umbraco-cms/customizing/extending-overview/extension-types/modals/custom-modals
- **Route registration**: https://docs.umbraco.com/umbraco-cms/customizing/extending-overview/extension-types/modals/route-registration
- **Foundation**: https://docs.umbraco.com/umbraco-cms/customizing/foundation
- **Extension Registry**: https://docs.umbraco.com/umbraco-cms/customizing/extending-overview/extension-registry

## Reference Examples (official Umbraco source)

- **Custom modal**: `/Umbraco-CMS/src/Umbraco.Web.UI.Client/examples/custom-modal/`
- **Routed modal**: `/Umbraco-CMS/src/Umbraco.Web.UI.Client/examples/modal-routed/`

## Related foundation skills

- `umbraco-context-api` — when implementing context consumption
- `umbraco-umbraco-element` / `umbraco-routing` — for the underlying primitives
- `umbraco-state-management` — when modal data flow gets complex

## Pattern 1 — Confirm dialog (use `umbConfirmModal`)

When the user just needs Yes/No before something risky, do **not** author a custom token or element. The built-in helper opens Umbraco's standard confirm dialog, matching what core uses for delete actions.

```typescript
import { umbConfirmModal } from '@umbraco-cms/backoffice/modal';

async #handleDelete() {
  await umbConfirmModal(this, {
    headline: 'Delete record',
    content: 'Are you sure? This cannot be undone.',
    color: 'danger',
    confirmLabel: 'Yes, delete',
    cancelLabel: 'Cancel',
  }).catch(() => false);

  // If we got here without a throw, the user confirmed.
  // .catch(() => false) turns rejection (cancel/dismiss) into a no-op.
  // Run the destructive action only inside the resolved branch:
  if (await wasConfirmed()) {
    await this.#repo.delete(this.recordId);
  }
}
```

Use `color: 'danger'` for destructive actions, `'warning'` for caution, `'positive'` for confirms that aren't dangerous. `content` accepts a Lit `TemplateResult` for richer markup if a plain string isn't enough.

## Pattern 2 — Custom modal (token + element + manifest)

Use this when you need typed data going in, a typed value coming out, and a custom layout — for example, an "Edit Settings" form or an item picker.

The three pieces you write:

### 2a. Modal token — the typed contract

```typescript
// edit-settings-modal-token.ts
import { UmbModalToken } from '@umbraco-cms/backoffice/modal';

export interface EditSettingsModalData {
  name: string;
  description: string;
  enabled: boolean;
}

export interface EditSettingsModalValue {
  name: string;
  description: string;
  enabled: boolean;
}

export const EDIT_SETTINGS_MODAL_TOKEN = new UmbModalToken<
  EditSettingsModalData,
  EditSettingsModalValue
>('My.Modal.EditSettings', {
  modal: { type: 'dialog', size: 'small' },
});
```

The first argument (`'My.Modal.EditSettings'`) is the *alias*. **It must match the `alias` in the manifest exactly** — a typo here causes the modal to silently not open. Pin both to a shared constant if you want compile-time safety.

`type` is `'dialog'` (centred) or `'sidebar'` (slides in from the right). `size` is the standard Umbraco size scale.

### 2b. Modal element — extend `UmbModalBaseElement`

Extending `UmbModalBaseElement<Data, Value>` gives you `this.data`, `this.modalContext`, `this.value`, `this.updateValue(partial)`, plus `this._submitModal()` and `this._rejectModal()` for free. Prefer it over `implements UmbModalExtensionElement` — there's less plumbing.

```typescript
// edit-settings-modal.element.ts
import { html, customElement, state } from '@umbraco-cms/backoffice/external/lit';
import { UmbModalBaseElement } from '@umbraco-cms/backoffice/modal';
import type { EditSettingsModalData, EditSettingsModalValue } from './edit-settings-modal-token.js';

@customElement('my-edit-settings-modal')
export class MyEditSettingsModalElement extends UmbModalBaseElement<
  EditSettingsModalData,
  EditSettingsModalValue
> {
  @state() private _name = '';
  @state() private _description = '';
  @state() private _enabled = false;

  connectedCallback() {
    super.connectedCallback();
    // Seed local state from data passed in by the caller.
    this._name = this.data?.name ?? '';
    this._description = this.data?.description ?? '';
    this._enabled = this.data?.enabled ?? false;
  }

  #onSave = () => {
    this.updateValue({
      name: this._name,
      description: this._description,
      enabled: this._enabled,
    });
    this._submitModal();
  };

  render() {
    return html`
      <umb-body-layout headline="Edit settings">
        <uui-box>
          <uui-input .value=${this._name}
            @input=${(e: Event) => (this._name = (e.target as HTMLInputElement).value)}>
          </uui-input>
          <uui-textarea .value=${this._description}
            @input=${(e: Event) => (this._description = (e.target as HTMLTextAreaElement).value)}>
          </uui-textarea>
          <uui-toggle ?checked=${this._enabled}
            @change=${(e: Event) => (this._enabled = (e.target as HTMLInputElement).checked)}>
            Enabled
          </uui-toggle>
        </uui-box>
        <div slot="actions">
          <uui-button look="secondary" @click=${() => this._rejectModal()}>Cancel</uui-button>
          <uui-button look="primary" color="positive" @click=${this.#onSave}>Save</uui-button>
        </div>
      </umb-body-layout>
    `;
  }
}

export default MyEditSettingsModalElement;
```

The pattern: pre-fill local `@state` fields from `this.data`, edit them via input handlers, and call `updateValue()` + `_submitModal()` on Save. Cancel calls `_rejectModal()` so the caller can distinguish dismissal from a submit.

### 2c. Manifest — connect alias to element

```typescript
// manifests.ts
export const manifests = [
  {
    type: 'modal',
    alias: 'My.Modal.EditSettings', // must match the token alias
    name: 'Edit Settings Modal',
    element: () => import('./edit-settings-modal.element.js'),
  },
];
```

Register these manifests via your package entry point (e.g. `umbExtensionsRegistry.registerMany(manifests)`).

### 2d. Opening the modal — use `umbOpenModal`

`umbOpenModal(host, token, args)` is the one-liner for "open this modal and await the result". It wraps consuming `UMB_MODAL_MANAGER_CONTEXT` for you and returns a `Promise<Value>` that resolves on submit and rejects on cancel/dismiss.

```typescript
import { umbOpenModal } from '@umbraco-cms/backoffice/modal';
import { EDIT_SETTINGS_MODAL_TOKEN } from './edit-settings-modal-token.js';

async #editSettings() {
  const result = await umbOpenModal(this, EDIT_SETTINGS_MODAL_TOKEN, {
    data: { ...this._currentSettings },
  }).catch(() => undefined);

  if (result) {
    this._currentSettings = result;
  }
}
```

Coming from AngularJS? `umbOpenModal(host, TOKEN, { data })` is the modern equivalent of `$modal.open({...})`. The returned promise behaves like `.then(result => ...)` — `await` resolves to the submitted value, and dismissal is a rejection you handle with `.catch()`.

You only need to consume `UMB_MODAL_MANAGER_CONTEXT` directly when you want the manager itself (for example, to inspect open modals or coordinate stacking). For the everyday "open a modal and await its result" case, `umbOpenModal` is shorter and clearer.

## Pattern 3 — Routed sidebar (deep-linkable)

Use this when a URL must restore the modal — e.g. someone pastes a link in chat and the recipient lands with the right sidebar already open. The route registration controller belongs to the **router** package, not modal:

```typescript
// records-dashboard.element.ts
import { UmbModalRouteRegistrationController } from '@umbraco-cms/backoffice/router';
import { UmbLitElement } from '@umbraco-cms/backoffice/lit-element';
import { RECORD_DETAILS_MODAL_TOKEN } from './record-details-modal-token.js';

export class MyRecordsDashboardElement extends UmbLitElement {
  #routeBuilder?: (params: object) => string;

  constructor() {
    super();

    new UmbModalRouteRegistrationController(this, RECORD_DETAILS_MODAL_TOKEN)
      .addAdditionalPath(':recordId') // dynamic URL segment
      .onSetup((params) => ({
        // params.recordId comes from the URL
        data: { recordId: params.recordId as string },
      }))
      .observeRouteBuilder((builder) => {
        this.#routeBuilder = builder; // use to render <a href> deep links
      });
  }

  render() {
    // ... e.g. render rows with `<a href=${this.#routeBuilder?.({ recordId: row.id })}>`
  }
}
```

The matching modal element extends `UmbModalBaseElement<{ recordId: string }, undefined>` and reads `this.data?.recordId`. Use `this._rejectModal()` for the Close button — when the modal was opened via a route, rejecting strips the modal segment from the URL, so the sidebar closes and the URL stays clean.

Do **not** call `umbOpenModal` for routed modals — the router handles opening when the URL matches. Mixing both leads to ghost modals.

## Pattern 4 — Sidebar reuse (replace, don't stack)

The trap: an entity action on every tree item calls `umbOpenModal` each time the user clicks a different item. Without intervention, each click opens a *new* sidebar on top of the last one.

The fix: pass a fixed `key` in the modal config. The modal manager keys modals by `key` and **replaces** any existing modal with the same key.

```typescript
import { UmbEntityActionBase } from '@umbraco-cms/backoffice/entity-action';
import { umbOpenModal } from '@umbraco-cms/backoffice/modal';
import { CUSTOMER_CONFIGURE_MODAL_TOKEN } from './customer-configure-modal-token.js';

const CUSTOMER_CONFIGURE_KEY = 'My.Sidebar.CustomerConfigure'; // shared across invocations

export class CustomerConfigureEntityAction extends UmbEntityActionBase<never> {
  override async execute() {
    // Don't await — the action should return immediately so tree navigation stays responsive.
    umbOpenModal(this, CUSTOMER_CONFIGURE_MODAL_TOKEN, {
      data: { unique: this.args.unique! },
      modal: { key: CUSTOMER_CONFIGURE_KEY }, // <-- the trick
    }).catch(() => undefined);
  }
}
```

Two important details:

- **Don't `await`** the open call inside the action. Awaiting blocks the action until the user closes the modal, which prevents the tree from being navigated while the sidebar is open. Fire and forget.
- **Use a constant for the key.** A module-level `const` keeps every invocation consistent. A typo in the key string brings back the stacking bug.

If you need to react to the new data inside the still-open modal, observe `modalContext.data` in the modal element rather than relying on a fresh element being mounted — the manager may reuse the existing element.

## Pitfalls (read these before shipping)

1. **Token alias must match manifest alias.** A mismatch means the modal silently fails to open. Pin both to a shared constant: `export const ALIAS = '...'` then use it for both.
2. **Modal elements should not call APIs.** The caller fetches the data, passes it via `data`, and writes back after the modal submits. Mixing data-loading into the modal couples the UI to a network surface and breaks Storybook/MSW testing. Exception: read-only viewers where the modal is the natural owner.
3. **`type: 'dialog'` for confirms, `'sidebar'` for editing flows.** Dialogs are modal-modal: they block until dismissed. Sidebars are content-aware and can stay open while the user keeps working.
4. **Don't `await` open() in entity actions** that should run while the modal is open (per-item sidebars, see Pattern 4).
5. **Routed modals open themselves.** Don't combine `UmbModalRouteRegistrationController` with `umbOpenModal` for the same modal — pick one mechanism.
6. **Cancel must be explicit.** Provide a Cancel button or X-close that calls `_rejectModal()`. Silent close (just removing from DOM) leaves the caller's `await` hanging.

## Workflow for new modal work

1. **Check the decision tree.** Confirm? Use `umbConfirmModal`. Custom? Continue.
2. **Fetch the latest docs** (URLs above) — Umbraco APIs do shift between minors.
3. **Sketch the data contract.** What goes in (`Data`)? What comes out (`Value`)? Both go on the token's generic params.
4. **Write the token, element, manifest.** Keep alias strings consistent.
5. **Wire the caller** with `umbOpenModal`. Test cancel and submit paths.
6. **If it's a sidebar from per-item actions**, add the `modal.key` per Pattern 4.
7. **If it needs deep-linking**, switch to Pattern 3 (route registration) and remove any `umbOpenModal` for the same modal.

That's the whole shape. Keep examples minimal and concrete — once you've got token + element + manifest + caller wired, you can grow features inside the modal element without touching the rest.
