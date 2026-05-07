import type { ManifestModal, ManifestPropertyAction } from '@umbraco-cms/backoffice/extension-registry';

/**
 * Modal manifest - registers the modal element so the backoffice can find it
 * by alias when the token is used to open it.
 *
 * The alias here MUST match the first argument passed to UmbModalToken in
 * edit-product-modal.token.ts ('My.Modal.EditProduct').
 */
const editProductModal: ManifestModal = {
  type: 'modal',
  alias: 'My.Modal.EditProduct',
  name: 'Edit Product Modal',
  // Lazy-loaded: the element file is only downloaded when the modal is opened.
  js: () => import('./edit-product-modal.element.js'),
};

/**
 * Property action manifest - adds an "Edit Product" button next to whatever
 * property editor you choose (swap the alias(es) in forPropertyEditorUis to
 * match your actual product-id property editor).
 */
const editProductPropertyAction: ManifestPropertyAction = {
  type: 'propertyAction',
  alias: 'My.PropertyAction.EditProduct',
  name: 'Edit Product',
  api: () => import('./edit-product-property-action.js'),
  // Target only property editors that store a product ID.
  // Change the alias below to whichever property editor your product ID field uses.
  forPropertyEditorUis: ['Umb.PropertyEditorUi.TextBox'],
  meta: {
    icon: 'icon-edit',
    label: 'Edit Product',
  },
};

export const manifests = [editProductModal, editProductPropertyAction];
