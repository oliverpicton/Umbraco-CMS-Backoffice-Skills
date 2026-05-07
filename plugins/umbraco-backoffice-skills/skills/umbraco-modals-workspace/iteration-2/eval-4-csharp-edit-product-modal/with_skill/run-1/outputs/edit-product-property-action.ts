import { UmbPropertyActionBase } from '@umbraco-cms/backoffice/property-action';
import { UMB_PROPERTY_CONTEXT } from '@umbraco-cms/backoffice/property';
import { umbOpenModal } from '@umbraco-cms/backoffice/modal';
import { EDIT_PRODUCT_MODAL_TOKEN } from './edit-product-modal.token.js';

/**
 * Edit Product Property Action
 *
 * This action appears next to a property that stores a product id (e.g. a
 * TextBox whose value is the product's GUID / int id).  When the editor
 * clicks "Edit Product" it:
 *
 *   1. Reads the current property value (the product id).
 *   2. Fetches the product from /umbraco/management/api/v1/products/{id}.
 *   3. Opens the Edit Product modal pre-filled with name / price / sku.
 *   4. When the editor saves, receives the edited values and PUTs them back
 *      to the same endpoint (the caller owns the PUT — your responsibility).
 *
 * From an MVC perspective this is the equivalent of an AJAX call before
 * opening a partial-view dialog, then posting the form result back yourself.
 */
export class EditProductPropertyAction extends UmbPropertyActionBase {

  override async execute(): Promise<void> {
    // ----------------------------------------------------------------
    // 1. Read the product id from the property the action is attached to.
    // ----------------------------------------------------------------
    const propertyContext = await this.getContext(UMB_PROPERTY_CONTEXT);
    const productId = propertyContext?.getValue() as string | undefined;

    if (!productId) {
      console.warn('[EditProductPropertyAction] No product id on this property.');
      return;
    }

    // ----------------------------------------------------------------
    // 2. Fetch current product data from the Management API.
    //    The modal's job is only the form UI — data loading stays here.
    // ----------------------------------------------------------------
    let name  = '';
    let price = 0;
    let sku   = '';

    try {
      const response = await fetch(
        `/umbraco/management/api/v1/products/${encodeURIComponent(productId)}`,
        {
          // Include the Umbraco anti-forgery / auth cookies that the
          // browser already holds from the backoffice session.
          credentials: 'include',
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const product = await response.json() as {
        id: string;
        name: string;
        price: number;
        sku: string;
      };

      name  = product.name;
      price = product.price;
      sku   = product.sku;
    } catch (err) {
      console.error('[EditProductPropertyAction] Failed to fetch product:', err);
      return;
    }

    // ----------------------------------------------------------------
    // 3. Open the modal.  umbOpenModal returns a promise that resolves
    //    with the typed Value on Save, and rejects on Cancel/dismiss.
    //    .catch(() => undefined) converts the rejection to a no-op so
    //    we can guard with a simple null-check below.
    // ----------------------------------------------------------------
    const result = await umbOpenModal(this, EDIT_PRODUCT_MODAL_TOKEN, {
      data: { productId, name, price, sku },
    }).catch(() => undefined);

    if (!result) {
      // The editor cancelled — do nothing.
      return;
    }

    // ----------------------------------------------------------------
    // 4. The editor saved.  `result` is typed as EditProductModalValue:
    //    { name, price, sku }.  Do your PUT here.
    // ----------------------------------------------------------------
    console.log('[EditProductPropertyAction] Edited values:', result);

    // Example PUT — replace with your actual implementation:
    //
    // await fetch(
    //   `/umbraco/management/api/v1/products/${encodeURIComponent(productId)}`,
    //   {
    //     method: 'PUT',
    //     credentials: 'include',
    //     headers: { 'Content-Type': 'application/json' },
    //     body: JSON.stringify({ name: result.name, price: result.price, sku: result.sku }),
    //   }
    // );
  }
}

export default EditProductPropertyAction;
