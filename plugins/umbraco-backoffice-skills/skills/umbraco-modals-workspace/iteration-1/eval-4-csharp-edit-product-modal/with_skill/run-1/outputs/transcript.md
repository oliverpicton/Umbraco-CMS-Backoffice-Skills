# Edit Product Modal - Implementation Transcript

## What I produced

A complete, wired-up Edit Product modal for the Umbraco 17 backoffice consisting of:

1. **Modal token** - typed handle that defines what data goes in and what value comes back out
2. **Modal element** - the Lit web component rendered inside the dialog, with form fields and load/save logic
3. **Manifests** - extension registration for both the modal and the property action
4. **Property action** - the trigger class that opens the modal from a property editor button
5. **Package entry point** - a barrel file for integrating these pieces into a larger package

---

## Files generated

| File | Purpose |
|---|---|
| `edit-product-modal.token.ts` | `UmbModalToken<EditProductModalData, EditProductModalValue>` - the typed handle |
| `edit-product-modal.element.ts` | The dialog element: fetches product, renders form, submits/rejects |
| `manifests.ts` | Registers modal + property action with the extension registry |
| `edit-product-property-action.ts` | Property action that reads the property value (productId), opens modal, receives result |
| `umbraco-package.ts` | Barrel re-export; how this plugs into a larger package |
| `transcript.md` | This file |

---

## Reasoning / approach

### Token-based pattern (why it matters coming from MVC)

In MVC you pass data to a view via a model, and the view POSTs back to a controller action. The Umbraco modal system works the same way but through a promise:

- `UmbModalToken<Data, Value>` = the route + model binding contract
- `modalContext.data` = the input model (read-only inside the modal)
- `modalContext.updateValue()` + `modalContext.submit()` = the form POST; the caller's `await` resolves with `Value`
- `modalContext.reject()` = Cancel button; the caller's `await` rejects (use `.catch(() => undefined)`)

This keeps the modal completely decoupled - the modal element never knows who opened it or what URL to PUT to; it just returns the data.

### Modal element

- Uses `UmbLitElement` (Umbraco's base class for Lit elements, includes `consumeContext` and lifecycle helpers)
- `@property({ attribute: false }) modalContext` is how the backoffice injects the modal's context at runtime
- `connectedCallback` fetches the product immediately on mount using the standard `fetch` API against `/umbraco/management/api/v1/products/{id}`
- The XSRF token is read from the `UMB-XSRF-TOKEN` cookie that Umbraco sets automatically
- Loading and error states are handled with `@state()` reactive properties (Lit's equivalent of component state)
- `umb-body-layout` provides the standard Umbraco modal chrome (header, scrollable body, footer actions slot)
- `umb-property-layout` provides the standard label/description/editor layout used throughout the backoffice

### Property action

- Extends `UmbPropertyActionBase` - the standard base class for property actions
- Uses `getContext(UMB_PROPERTY_CONTEXT)` to read the current property value (the product ID) from the document form
- Uses `umbOpenModal()` (the modern functional helper, as seen in real Umbraco source like `mfa-user.action.ts`) rather than the older `UMB_MODAL_MANAGER_CONTEXT.open()` pattern
- The PUT to the API is left as a commented-out stub per the developer's request; all the scaffolding around it is real

### Dialog vs sidebar

The token is configured with `type: 'dialog'` (centered overlay). Change to `type: 'sidebar', size: 'small'` in `edit-product-modal.token.ts` if you prefer a slide-in panel - no other files need to change.

### Manifest registration

Two approaches work:
1. Call `extensionRegistry.registerMany(manifests)` from a TypeScript entry point
2. Declare extensions directly in `umbraco-package.json` (pure JSON, no JS needed at registration time)

The `umbraco-package.ts` file shows both approaches in comments.

---

## Caveats / things I'm not sure about

1. **`forPropertyEditorUis` alias** - The property action targets `Umb.PropertyEditorUi.TextBox` as a placeholder. You must change this to match the actual property editor UI alias used on your product ID property. If you have a custom editor, use its alias.

2. **XSRF cookie name** - The XSRF cookie name `UMB-XSRF-TOKEN` is the default for Umbraco 14+. If your installation uses a custom name, update `#getXsrfToken()` accordingly. In practice, if you are using the generated OpenAPI client (`@umbraco-cms/backoffice/backend-api`) it handles auth headers automatically - consider using that instead of raw `fetch`.

3. **`umb-property-layout` availability** - This element is part of the Umbraco backoffice component library. If it is not resolving in your build, fall back to a plain `<div>` with a `<label>`.

4. **`UmbModalExtensionElement` interface** - The docs reference this interface but the real Umbraco source (e.g. `example-modal-view.element.ts`) does NOT implement it explicitly - it just uses the `@property modalContext` decorator directly. This implementation follows the real source pattern rather than implementing the interface formally, as the runtime only looks for the property, not the interface.

5. **Error handling in the fetch** - The modal shows an inline error state but does not retry. For production add a retry button or surface the error via `UmbNotificationContext`.

6. **`umbOpenModal` import** - Confirmed present in `@umbraco-cms/backoffice/modal` from the real Umbraco source (`mfa-user.action.ts` and others). This is the recommended modern approach over accessing `UMB_MODAL_MANAGER_CONTEXT` directly.
