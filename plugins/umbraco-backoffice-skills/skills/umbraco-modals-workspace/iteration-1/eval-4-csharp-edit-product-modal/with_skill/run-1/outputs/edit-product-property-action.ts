import { UmbPropertyActionBase } from '@umbraco-cms/backoffice/property-action';
import type { UmbPropertyActionArgs } from '@umbraco-cms/backoffice/property-action';
import { UMB_PROPERTY_CONTEXT } from '@umbraco-cms/backoffice/property';
import type { UmbControllerHost } from '@umbraco-cms/backoffice/controller-api';
import { umbOpenModal } from '@umbraco-cms/backoffice/modal';
import { EDIT_PRODUCT_MODAL_TOKEN } from './edit-product-modal.token.js';

/**
 * Property action that opens the Edit Product modal.
 *
 * MVC analogy: think of this class as the controller action that responds to
 * a button click. It reads the current property value (the product ID), opens
 * the modal, waits for the user to submit or cancel, then hands the result
 * back to the caller.
 *
 * Wire-up:
 *  - The property editor on the document holds a product ID (e.g. a text box).
 *  - This action reads that ID, opens the modal, and — after Save — receives
 *    the edited name/price/sku back.
 *  - YOU perform the PUT call here after receiving the result.
 *    (The modal only collects the values; it does NOT call the API itself.)
 */
export class EditProductPropertyAction extends UmbPropertyActionBase<never> {
  constructor(host: UmbControllerHost, args: UmbPropertyActionArgs<never>) {
    super(host, args);
  }

  override async execute() {
    // 1. Get the current property value (the product ID stored on the document).
    const propertyContext = await this.getContext(UMB_PROPERTY_CONTEXT);
    const productId = propertyContext?.getValue() as string | undefined;

    if (!productId) {
      console.warn('[EditProductPropertyAction] No product ID found on property.');
      return;
    }

    // 2. Open the modal and wait for the user.
    //    .catch(() => undefined) handles the rejection when the user clicks Cancel.
    const result = await umbOpenModal(this, EDIT_PRODUCT_MODAL_TOKEN, {
      data: { productId },
    }).catch(() => undefined);

    if (!result) {
      // User cancelled - nothing to do.
      return;
    }

    // 3. At this point result is { name, price, sku }.
    //    Perform your PUT here:
    //
    //    await fetch(`/umbraco/management/api/v1/products/${productId}`, {
    //      method: 'PUT',
    //      headers: { 'Content-Type': 'application/json' },
    //      body: JSON.stringify(result),
    //      credentials: 'same-origin',
    //    });
    //
    // For now we just log so you can verify the round-trip works:
    console.log('[EditProductPropertyAction] Saved values:', result);
  }
}

export default EditProductPropertyAction;
