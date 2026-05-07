import { UmbModalToken } from '@umbraco-cms/backoffice/modal';

/**
 * Data passed IN to the modal when it opens.
 * productId is required so the modal can load the current values.
 */
export interface EditProductModalData {
  productId: string;
}

/**
 * The value the modal hands back to the caller when the user clicks Save.
 * The caller is responsible for the actual PUT to the API.
 */
export interface EditProductModalValue {
  name: string;
  price: number;
  sku: string;
}

/**
 * Token that identifies this modal and enforces type-safe data/value contracts.
 * The alias string must match the manifest alias below.
 */
export const EDIT_PRODUCT_MODAL_TOKEN = new UmbModalToken<EditProductModalData, EditProductModalValue>(
  'My.Modal.EditProduct',
  {
    modal: {
      type: 'dialog', // centred overlay — use 'sidebar' if you prefer a right-hand panel
    },
  },
);
