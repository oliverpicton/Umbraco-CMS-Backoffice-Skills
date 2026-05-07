import type { ManifestModal } from '@umbraco-cms/backoffice/modal';
import type { ManifestPropertyAction } from '@umbraco-cms/backoffice/property-action';

/**
 * Registers the modal element with Umbraco's extension registry.
 * The alias MUST match the first argument of UmbModalToken in edit-product-modal.token.ts.
 */
const editProductModal: ManifestModal = {
  type: 'modal',
  alias: 'My.Modal.EditProduct',
  name: 'Edit Product Modal',
  // Lazy-loaded: the JS bundle for the element is only fetched when the modal opens.
  js: () => import('./edit-product-modal.element.js'),
};

/**
 * Example property action manifest.
 *
 * "forPropertyEditorUis" controls which property editors show this action.
 * Replace 'Umbraco.TextBox' with whatever editor alias is on your product-ID
 * property, or remove the restriction entirely by omitting the array.
 *
 * The api class (edit-product.property-action.ts) does the heavy lifting;
 * the element is provided by the built-in 'default' kind which renders a
 * labelled icon button in the property action menu.
 */
const editProductPropertyAction: ManifestPropertyAction = {
  type: 'propertyAction',
  kind: 'default',
  alias: 'My.PropertyAction.EditProduct',
  name: 'Edit Product',
  // Point at the API class that opens the modal:
  api: () => import('./edit-product.property-action.js'),
  forPropertyEditorUis: ['Umbraco.TextBox'],  // <-- adjust to your property editor
  meta: {
    icon: 'icon-edit',
    label: 'Edit Product',
  },
};

export const manifests = [editProductModal, editProductPropertyAction];
