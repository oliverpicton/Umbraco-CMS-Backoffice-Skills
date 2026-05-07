import { UmbModalToken } from '@umbraco-cms/backoffice/modal';

/**
 * The data passed INTO the modal when opening it.
 * productId is required so the modal can fetch the current values.
 */
export interface EditProductModalData {
  productId: string;
}

/**
 * The value returned FROM the modal on a successful Save.
 * The caller receives this and can use it to PUT to the API.
 */
export interface EditProductModalValue {
  name: string;
  price: number;
  sku: string;
}

/**
 * The token is the typed handle used everywhere: when opening the modal
 * and inside the modal element itself. It also configures the modal type.
 *
 * alias must match the alias in the manifest.
 */
export const EDIT_PRODUCT_MODAL_TOKEN = new UmbModalToken<
  EditProductModalData,
  EditProductModalValue
>('My.Modal.EditProduct', {
  modal: {
    type: 'dialog', // centered overlay - use 'sidebar' if you prefer a slide-in panel
    size: 'small',
  },
});
