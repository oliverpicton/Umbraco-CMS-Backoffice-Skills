import { UmbModalToken } from '@umbraco-cms/backoffice/modal';

// ---------------------------------------------------------------------------
// Data that the CALLER passes IN when opening the modal.
// ---------------------------------------------------------------------------
export interface EditProductModalData {
  /** The product id is used by the modal to pre-fill fields from the API. */
  productId: string;
  /** Seed values fetched by the caller before opening. */
  name: string;
  price: number;
  sku: string;
}

// ---------------------------------------------------------------------------
// Value the modal returns to the CALLER on Save.
// The caller then does the PUT itself.
// ---------------------------------------------------------------------------
export interface EditProductModalValue {
  name: string;
  price: number;
  sku: string;
}

// ---------------------------------------------------------------------------
// The alias string is the single source of truth that ties the token to the
// manifest entry below. Any mismatch makes the modal silently fail to open.
// ---------------------------------------------------------------------------
export const EDIT_PRODUCT_MODAL_ALIAS = 'My.Modal.EditProduct';

export const EDIT_PRODUCT_MODAL_TOKEN = new UmbModalToken<
  EditProductModalData,
  EditProductModalValue
>(EDIT_PRODUCT_MODAL_ALIAS, {
  modal: {
    type: 'dialog', // centred dialog — suitable for a small edit form
    size: 'small',
  },
});
