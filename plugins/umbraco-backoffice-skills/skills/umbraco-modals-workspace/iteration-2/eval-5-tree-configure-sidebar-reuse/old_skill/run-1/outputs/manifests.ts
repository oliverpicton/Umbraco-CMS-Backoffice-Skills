/**
 * Manifests for the customer Configure feature.
 *
 * Register all of these in your package entry point, e.g.:
 *
 *   import { manifests } from './customer-configure/manifests.js';
 *   extensionRegistry.registerMany(manifests);
 *
 * Or declare them in your umbraco-package.json under `extensions`.
 */
export const manifests: UmbExtensionManifest[] = [
  // -------------------------------------------------------------------------
  // 1. Modal — the sidebar element
  // -------------------------------------------------------------------------
  {
    type: 'modal',
    alias: 'My.Modal.CustomerConfigure',
    name: 'Customer Configure Modal',
    element: () => import('./customer-configure-modal.element.js'),
  },

  // -------------------------------------------------------------------------
  // 2. Entity action — the "Configure" context-menu item on each tree node
  // -------------------------------------------------------------------------
  {
    type: 'entityAction',
    alias: 'My.EntityAction.CustomerConfigure',
    name: 'Configure Customer',
    // Point at the class that extends UmbEntityActionBase.
    api: () => import('./customer-configure-entity-action.js'),
    // Must match the entityType string used in your tree items.
    forEntityTypes: ['my-customer'],
    meta: {
      icon: 'icon-settings',
      label: 'Configure',
    },
  },
];
