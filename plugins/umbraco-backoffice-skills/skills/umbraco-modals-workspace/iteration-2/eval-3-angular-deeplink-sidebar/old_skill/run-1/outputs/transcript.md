# Transcript

## What I produced

A complete, working implementation of a sidebar modal bound to a route segment in the Umbraco 17 backoffice. The pattern replaces the old AngularJS `$routeProvider` + sidebar directive approach.

## Files generated

| File | Role |
|---|---|
| `record-sidebar-modal-token.ts` | `UmbModalToken` — defines the modal alias, sidebar type, and typed data/value interfaces |
| `record-sidebar-modal.element.ts` | The sidebar element — extends `UmbModalBaseElement`, reads `this.data.recordId`, renders content and a Close button |
| `record-list.element.ts` | The host element — owns `UmbModalRouteRegistrationController`, registers the `details/:id` path, generates deep-link hrefs |
| `manifest.ts` | Extension manifests — registers the dashboard and the modal |
| `entrypoint.ts` | Package entry point — calls `umbExtensionsRegistry.registerMany` |

## How it works

### Token (`record-sidebar-modal-token.ts`)

`UmbModalToken` is constructed with:
- The **alias string** `'My.RecordSidebarModal'` — this must match the manifest alias exactly.
- A default modal config of `{ type: 'sidebar', size: 'medium' }`.

The two generic parameters `<RecordSidebarModalData, RecordSidebarModalValue>` keep data flowing into the sidebar type-safe.

### Modal element (`record-sidebar-modal.element.ts`)

Extends `UmbModalBaseElement<Data, Value>`.  Umbraco injects `this.modalContext` automatically; `this.data` is a shorthand getter on the base class that reads `this.modalContext.data`.

The Close button calls `this.modalContext.reject()` which:
- Closes the sidebar.
- Navigates the URL back (removes the modal path segment), so the browser history stays clean.

### Host element and route registration (`record-list.element.ts`)

This is the key part — the equivalent of the old `$routeProvider` registration:

```ts
new UmbModalRouteRegistrationController(this, RECORD_SIDEBAR_MODAL)
  .addAdditionalPath('details/:id')        // defines the :id URL param
  .onSetup((params) => {                   // called when URL matches
    const id = params['id'];
    if (!id) return false;                 // false = do not open modal
    return { data: { recordId: id }, value: {} };
  })
  .observeRouteBuilder((routeBuilder) => { // gives you the URL generator
    this._routeBuilder = routeBuilder;
  });
```

`UmbModalRouteRegistrationController` plugs into the ambient `UMB_ROUTE_CONTEXT` (provided by the surrounding `<umb-router-slot>`).  It registers the route pattern:

```
modal/my-record-sidebar-modal/details/:id/
```

appended after the current view's base URL.  So the full deep-link for a dashboard at `/umbraco/section/content/dashboard/records/` becomes:

```
/umbraco/section/content/dashboard/records/modal/my-record-sidebar-modal/details/42/
```

When this URL is loaded — whether by clicking a link, pasting it in a browser, or sharing it in a chat — Umbraco's router matches the pattern, calls `onSetup({ id: '42' })`, and opens the sidebar pre-populated with record 42.

`observeRouteBuilder` provides a `routeBuilder` function you call with the params to generate the correct href for any record:

```ts
this._routeBuilder?.({ id: record.id })  // → full URL string
```

This is used for the anchor tags in the list, so clicking them pushes the URL and opens the sidebar without a full page reload.

### Manifests (`manifest.ts`)

Two registrations are required:
1. **`modal`** — the sidebar element, alias must match the token's alias string exactly.
2. **`dashboard`** (or any other view type) — the host element that owns the route registration controller.

Without the `modal` manifest the extension registry cannot load the element when the route fires.

### Entry point (`entrypoint.ts`)

Calls `umbExtensionsRegistry.registerMany(manifests)` on package load.  Reference it in `umbraco-package.json` as a `backofficeEntryPoint` extension.

## Reasoning

- Used `UmbModalRouteRegistrationController` (the official Umbraco 17 API) rather than any AngularJS construct.
- Kept the modal element thin — it only displays data; all routing logic stays in the host.
- The controller is constructed in the host element's `constructor`, not `connectedCallback`, because `UmbControllerBase` handles the host lifecycle internally.
- `UmbModalBaseElement` (not `UmbLitElement`) is used for the modal because it provides the `modalContext` injection and the `data` shorthand getter automatically.
- Close is implemented with `reject()` (not `submit()`) because the user is dismissing without producing a value; this is the correct semantic and mirrors what clicking the backdrop does.

## Caveats

- The `recordId` in the URL is a plain string segment. If your IDs contain slashes or special characters, encode them with `encodeFolderName` (exported from `@umbraco-cms/backoffice/router`) before placing them in the URL, and decode on the way in.
- The host element (`my-record-list`) must be present in the DOM for the route registration to be active. If you want the modal to be deep-linkable from multiple sections or views, instantiate the controller in each of those host elements (or in a shared context/service that is always mounted).
- The `size` option on the token (`'medium'`) can be `'small'`, `'medium'`, or `'large'`. It can also be overridden per-open via the `modal` property in `onSetup`'s return value.
- `ManifestDashboard` and `ManifestModal` are imported from `@umbraco-cms/backoffice/extension-registry` in Umbraco 17. If your IDE shows a missing type, check the backoffice package version; older alphas exported them from `@umbraco-cms/backoffice/modal` directly.
