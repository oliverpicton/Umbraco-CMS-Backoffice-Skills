import { EDIT_PRODUCT_MODAL } from './edit-product-modal.token.js';
import { UmbPropertyActionBase } from '@umbraco-cms/backoffice/property-action';
import { UMB_PROPERTY_CONTEXT } from '@umbraco-cms/backoffice/property';
import { umbOpenModal } from '@umbraco-cms/backoffice/modal';

/**
 * Property action that opens the Edit Product modal.
 *
 * Wire-up analogy for an MVC developer:
 *  - UmbPropertyActionBase  = a controller with an Execute() method.
 *  - getContext()           = dependency injection / service locator.
 *  - umbOpenModal()         = Response.Redirect() ... but async and returns data.
 *  - onSubmit (implicit)    = the user clicked Save; the returned value holds edited fields.
 *
 * The class is registered via a manifest (see edit-product-property-action.manifest.ts).
 * Umbraco instantiates it with `new MyEditProductPropertyAction(host, args)` automatically.
 */
export class MyEditProductPropertyAction extends UmbPropertyActionBase {

	override async execute(): Promise<void> {
		// 1. Read the current property value to obtain the productId.
		//    UMB_PROPERTY_CONTEXT is injected by Umbraco when the action runs.
		const propertyContext = await this.getContext(UMB_PROPERTY_CONTEXT);
		if (!propertyContext) return;

		// The property value is whatever your property editor stores.
		// Adjust this cast to match your actual value shape.
		const currentValue = propertyContext.getValue() as { productId?: string } | string | undefined;
		const productId = typeof currentValue === 'object' && currentValue !== null
			? currentValue.productId
			: (currentValue as string | undefined);

		if (!productId) {
			console.warn('[EditProductPropertyAction] No productId found in property value.');
			return;
		}

		// 2. Open the modal and await the result.
		//    umbOpenModal returns a Promise that:
		//      - resolves with EditProductModalValue when the user clicks Save.
		//      - rejects (throws) when the user clicks Cancel or closes the dialog.
		const editedValues = await umbOpenModal(this, EDIT_PRODUCT_MODAL, {
			data: { productId },
		}).catch(() => undefined); // undefined = user cancelled — no action needed.

		if (!editedValues) return;

		// 3. The caller (this action) is responsible for the PUT.
		//    editedValues is typed as { name: string; price: number; sku: string }.
		const response = await fetch(`/umbraco/management/api/v1/products/${productId}`, {
			method: 'PUT',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				id: productId,
				name:  editedValues.name,
				price: editedValues.price,
				sku:   editedValues.sku,
			}),
		});

		if (!response.ok) {
			console.error('[EditProductPropertyAction] PUT failed:', response.status, await response.text());
		}
	}
}

export default MyEditProductPropertyAction;
