# Transcript

## What I produced

A complete working example of an Umbraco 17 modal with three form fields (name, description, enabled toggle) opened from a dashboard, replacing the old AngularJS `$modal.open().then()` pattern with `umbOpenModal()` and its promise-based return value.

## Files generated

- `edit-settings-modal.token.ts` — `UmbModalToken` definition with typed `ModalData` (current values passed in) and `ModalValue` (form output returned to the caller)
- `edit-settings-modal.element.ts` — Custom element extending `UmbModalBaseElement`; renders a `<uui-dialog-layout>` with a native `<form>`, reads initial values from `this.data`, calls `updateValue()` on submit, then `_submitModal()` to resolve the promise
- `edit-settings-dashboard.element.ts` — Dashboard element that holds the displayed state, opens the modal via `umbOpenModal()`, and updates state from the returned value
- `umbraco-package.manifest.ts` — Extension manifests array registering both the `modal` and `dashboard` extension types for the extension registry

## Reasoning / approach

The new backoffice replaces Angular's `$modal.open()` promise with `umbOpenModal(host, TOKEN, { data: ... })`, which returns a `Promise<ModalValue>` that resolves on submit and rejects on cancel — the same mental model. I read the Umbraco source directly: `UmbModalBaseElement` in `modal-base.element.ts` (the correct base class for modal elements, giving `this.data`, `this.value`, `_submitModal()`, `_rejectModal()`, and `updateValue()`), `modal.context.ts` (how `submit()` resolves the promise), `open-modal.controller.ts` (the `umbOpenModal` helper), and real examples like the examine fields settings modal and the folder modal base for form-submission patterns. The token file declares both the `ModalData` shape (what the caller sends in) and `ModalValue` shape (what comes back), which gives full type safety at the call site. Native browser form validation (`checkValidity()`) is used via `<form @submit>` so no custom validation wiring is needed.

## Caveats / things I'm not sure about

- `<uui-textarea>` exposes a `.value` property; if the version in use only works through `FormData` you may need to read `formData.get('description')` instead of relying on the property binding (the code already does this via `FormData` so it should be fine).
- The `modal.type: 'dialog'` default results in a centered dialog box. To get a sidebar instead, change it to `type: 'sidebar'` and optionally set `size: 'small' | 'medium' | 'large'` in the token defaults.
- The dashboard manifest `conditions` array in the manifest file targets `Umb.Section.Content` as a placeholder — change the section alias to wherever your dashboard should appear.
- `UmbExtensionManifestKind` is used as the array element type for the manifests; if the installed version exports a more specific union you can substitute `ManifestTypes` from `@umbraco-cms/backoffice/extension-registry`.
