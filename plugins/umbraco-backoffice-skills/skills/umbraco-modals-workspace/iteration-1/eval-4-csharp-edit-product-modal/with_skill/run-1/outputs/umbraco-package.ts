/**
 * Entry point for this feature package.
 * Import this file from your package's main entry point (e.g. umbraco-package.ts
 * or wherever you call UmbEntryPointExtension / extensionRegistry.registerMany).
 *
 * Example (in your top-level entry-point.ts):
 *
 *   import { manifests } from './edit-product/umbraco-package.js';
 *   extensionRegistry.registerMany(manifests);
 *
 * Or register via umbraco-package.json:
 *
 *   "extensions": [
 *     { "type": "modal",          "alias": "My.Modal.EditProduct",           "js": "/App_Plugins/MyPackage/edit-product-modal.element.js" },
 *     { "type": "propertyAction", "alias": "My.PropertyAction.EditProduct",  "js": "/App_Plugins/MyPackage/edit-product-property-action.js",
 *       "forPropertyEditorUis": ["Umb.PropertyEditorUi.TextBox"],
 *       "meta": { "icon": "icon-edit", "label": "Edit Product" }
 *     }
 *   ]
 */
export { manifests } from './manifests.js';
export { EDIT_PRODUCT_MODAL_TOKEN } from './edit-product-modal.token.js';
export type { EditProductModalData, EditProductModalValue } from './edit-product-modal.token.js';
