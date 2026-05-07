# Transcript

## What I produced

A working Umbraco 17 backoffice extension that replicates the old AngularJS
`$routeProvider` + sidebar-directive deep-link pattern using the new Lit-based
extension system.

The deliverable is four TypeScript source files and one package entry point.
When built and installed they add:

- A new **Records** section in the backoffice left-hand navigation.
- A dashboard inside that section listing three sample records.
- A **sidebar modal** that slides in from the right, showing the selected
  record's ID.
- Deep-link support: navigating directly to the URL
  `/umbraco/section/my-records/records/modal/my.package.modal.recordDetail/42/`
  opens the sidebar pre-loaded with record 42, without any user click.
- A **Close** button inside the sidebar that removes the modal path from the
  URL and slides the sidebar away.

## Files generated

| File | Purpose |
|---|---|
| `record-detail-modal.token.ts` | Declares the `UmbModalToken` that uniquely identifies the modal and sets `type: 'sidebar'` |
| `record-detail-modal.element.ts` | The Lit element rendered inside the sidebar; extends `UmbModalBaseElement` to receive `data.recordId` and exposes a Close button |
| `detail-section-dashboard.element.ts` | Host dashboard element that owns the `UmbModalRouteRegistrationController`, registers `:recordId` as a URL param, and builds href links for each record |
| `manifests.ts` | Extension manifests for the section, the dashboard, and the modal — the glue the extension registry needs |
| `umbraco-package.ts` | Entry point called by the backoffice on boot; registers all manifests |

## Reasoning / approach

### Why `UmbModalRouteRegistrationController` instead of manual `UMB_MODAL_MANAGER_CONTEXT`?

The key insight from reading the source is that Umbraco 17 has two ways to
open a modal:

1. **Programmatic** (`UMB_MODAL_MANAGER_CONTEXT.open(…)`) — no URL change,
   not shareable, analogous to the old `$modal.open`.
2. **Route-bound** (`UmbModalRouteRegistrationController`) — the modal path is
   appended to the current URL, the router monitors the URL, and navigating to
   that URL opens the modal automatically. This is the direct replacement for
   `$routeProvider` + sidebar directive.

The controller is instantiated inside the dashboard element's constructor.  It
needs to be a child of a host that is already in the DOM and inside a routed
context (which a dashboard satisfies).  The controller self-registers with
`UMB_ROUTE_CONTEXT` and handles its own lifecycle (connect/disconnect).

### URL structure

`UmbModalRouteRegistrationController` appends to the current page URL:

```
…/modal/<encoded-token-alias>/<additional-path-segments>/
```

Calling `.addAdditionalPath(':recordId')` appends a named parameter segment.
When the URL matches, the router calls `onSetup(params)` where
`params.recordId` is the matched string value.  That value is placed in
`data.recordId` and frozen by `UmbModalContext`, then passed to the modal
element via the `data` property inherited from `UmbModalBaseElement`.

### Close button mechanics

`UmbModalBaseElement._rejectModal()` calls `modalContext.reject()`.  Because
the modal was opened via a router, `UmbModalContext.reject()` does not
immediately resolve the promise; instead it calls
`_internal_removeCurrentModal()` which strips the modal path segment from the
URL.  The router detects the URL change and destroys the modal, which slides
the sidebar away and then resolves the promise.  This mirrors exactly what the
built-in UUI close (×) button does.

### Modal type

Setting `type: 'sidebar'` in the `UmbModalToken` defaults causes every
opening of this token (whether via the route or via programmatic
`modalManager.open(…)`) to render as a sidebar.  No wrapper element override
is needed — UUI's `<uui-modal-sidebar>` is selected automatically.

### Manifest wiring

The `ManifestModal` alias (`'my.package.modal.recordDetail'`) must equal the
string passed to `new UmbModalToken(…)` because the extension registry uses
that alias to locate the correct view element bundle when the modal opens.

## Caveats / things I'm not sure about

- **`ManifestSection` type import path**: Umbraco's extension registry types
  are spread across several sub-packages and the exact barrel export that
  includes `ManifestSection` can vary between minor versions. If the import
  from `@umbraco-cms/backoffice/extension-registry` fails, try
  `@umbraco-cms/backoffice/section`.

- **`umb-workspace-editor` in the sidebar**: The modal element uses
  `<umb-workspace-editor>` purely as a layout shell (headline bar + actions
  slot). This element is part of the core workspace package and works inside a
  sidebar, but it is not specifically documented for that use. A simpler
  alternative is a plain `<uui-dialog-layout>` or just raw `<div>` elements.

- **`onInit` vs default export**: Some Umbraco package loaders call a named
  `onInit` export; others look for a default export that calls the registry.
  The `umbraco-package.ts` here uses the named export pattern shown in
  official Umbraco source packages. Check your `umbraco-package.json`
  `allowPublicAccess` / `extensions` section to confirm what your loader
  expects.

- **Section condition**: The section manifest omits a `conditions` block,
  meaning it will show for all users. Add an `Umb.Condition.SectionAlias`
  condition (or a user-permission condition) to restrict visibility if needed.

- **Route path addendum**: `UmbModalRouteRegistrationController` also observes
  `UMB_ROUTE_PATH_ADDENDUM_CONTEXT`. If the host element is deep inside a
  workspace that itself appends addenda to the path, the final URL may have
  additional segments prefixed before the modal segment. The builder function
  returned by `observeRouteBuilder` always accounts for this, so always use
  the builder to generate hrefs rather than constructing the path manually.
