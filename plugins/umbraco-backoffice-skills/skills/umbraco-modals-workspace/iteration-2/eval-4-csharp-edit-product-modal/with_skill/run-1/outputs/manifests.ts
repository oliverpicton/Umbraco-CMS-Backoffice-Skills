import { EDIT_PRODUCT_MODAL_ALIAS } from './edit-product-modal.token.js';

/**
 * Manifests for the Edit Product feature.
 *
 * Register these from your package entry point, e.g.:
 *
 *   import { umbExtensionsRegistry } from '@umbraco-cms/backoffice/extension-registry';
 *   import { manifests } from './manifests.js';
 *   umbExtensionsRegistry.registerMany(manifests);
 *
 * Or export them from an umbraco-package.json if you use static manifests.
 */
export const manifests = [
  // -----------------------------------------------------------------
  // 1. The modal itself.
  //    alias MUST match EDIT_PRODUCT_MODAL_ALIAS / the token alias.
  // -----------------------------------------------------------------
  {
    type: 'modal',
    alias: EDIT_PRODUCT_MODAL_ALIAS,   // 'My.Modal.EditProduct'
    name: 'Edit Product Modal',
    element: () => import('./edit-product-modal.element.js'),
  },

  // -----------------------------------------------------------------
  // 2. The property action that opens the modal.
  //    Adjust `forPropertyEditorUis` to match whichever editor holds
  //    the product id on your document type (e.g. a TextBox storing
  //    the product id, or your own custom editor).
  // -----------------------------------------------------------------
  {
    type: 'propertyAction',
    alias: 'My.PropertyAction.EditProduct',
    name: 'Edit Product',
    api: () => import('./edit-product-property-action.js'),
    forPropertyEditorUis: [
      'Umb.PropertyEditorUi.TextBox', // replace with your editor alias
    ],
    meta: {
      icon: 'icon-edit',
      label: 'Edit Product',
    },
  },
];
