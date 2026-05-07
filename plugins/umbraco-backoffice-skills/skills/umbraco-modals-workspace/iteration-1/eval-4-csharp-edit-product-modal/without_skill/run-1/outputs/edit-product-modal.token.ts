import { UmbModalToken } from '@umbraco-cms/backoffice/modal';

/**
 * The shape of the product object returned by your API.
 * GET /umbraco/management/api/v1/products/{id}
 */
export interface ProductModel {
	id: string;
	name: string;
	price: number;
	sku: string;
}

/**
 * Data passed IN to the modal when you open it.
 * The productId is used to fetch the product from the API inside the modal.
 */
export interface EditProductModalData {
	productId: string;
}

/**
 * Value returned OUT of the modal on Save.
 * These are the edited field values — the caller then does the PUT.
 */
export interface EditProductModalValue {
	name: string;
	price: number;
	sku: string;
}

/**
 * The token is the "address" of the modal.
 * Pass it to umbOpenModal() / modalManagerContext.open() to open this specific dialog.
 *
 * The two type parameters wire up TypeScript so the compiler knows
 * what `data` you pass in and what `value` you get back.
 */
export const EDIT_PRODUCT_MODAL = new UmbModalToken<EditProductModalData, EditProductModalValue>(
	'My.Modal.EditProduct',
	{
		modal: {
			// 'dialog' = centred overlay (like an MVC modal dialog).
			// Use 'sidebar' and a size ('small'|'medium'|'large'|'full') for a slide-in panel.
			type: 'dialog',
		},
	},
);
