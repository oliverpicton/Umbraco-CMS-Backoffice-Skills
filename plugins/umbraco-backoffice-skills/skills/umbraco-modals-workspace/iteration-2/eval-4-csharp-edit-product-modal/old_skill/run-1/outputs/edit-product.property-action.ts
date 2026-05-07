import type { UmbControllerHost } from '@umbraco-cms/backoffice/controller-api';
import { umbOpenModal } from '@umbraco-cms/backoffice/modal';
import { UmbPropertyActionBase, type UmbPropertyActionArgs } from '@umbraco-cms/backoffice/property-action';
import { UMB_PROPERTY_CONTEXT } from '@umbraco-cms/backoffice/property';
import { EDIT_PRODUCT_MODAL_TOKEN } from './edit-product-modal.token.js';

/**
 * Property action that opens the Edit Product modal.
 *
 * MVC analogy: think of this as the controller action (e.g. ProductController.Edit)
 * that receives the request, shows the view (modal), waits for the form to be
 * submitted, then hands the result back.
 *
 * The property action framework calls execute() when the user clicks the action
 * button in the backoffice property action menu.
 */
export class EditProductPropertyAction extends UmbPropertyActionBase {

  // Keep a reference to the property context so we can read/write the value.
  #propertyContext?: typeof UMB_PROPERTY_CONTEXT.TYPE;

  // Store the promise that resolves once the context is available.
  #init: Promise<unknown>;

  constructor(host: UmbControllerHost, args: UmbPropertyActionArgs<never>) {
    super(host, args);

    // consumeContext is the Umbraco equivalent of dependency injection.
    // UMB_PROPERTY_CONTEXT gives us the current property value (the product ID).
    this.#init = this.consumeContext(UMB_PROPERTY_CONTEXT, (context) => {
      this.#propertyContext = context;
    }).asPromise({ preventTimeout: true });
  }

  /**
   * Called when the user clicks the "Edit Product" action button.
   *
   * Steps:
   *   1. Wait until contexts are ready.
   *   2. Read the productId from the property value.
   *   3. Open the modal — this returns a Promise that resolves when the user
   *      clicks Save, or rejects when they click Cancel.
   *   4. If the user saved, fire the PUT to the API with the returned values.
   */
  override async execute(): Promise<void> {
    await this.#init;

    // The property holds the product ID (e.g. a Umbraco TextBox showing the id).
    // getValue() returns whatever the property editor's current value is.
    const productId = this.#propertyContext?.getValue() as string | undefined;

    if (!productId) {
      // No ID on the property — nothing to edit.
      console.warn('[EditProductPropertyAction] No product ID found on property.');
      return;
    }

    // Open the modal and wait for the user to finish.
    // umbOpenModal returns the EditProductModalValue on Save, throws on Cancel.
    const result = await umbOpenModal(this, EDIT_PRODUCT_MODAL_TOKEN, {
      data: { productId },
    }).catch(() => undefined); // undefined means the user cancelled

    if (!result) {
      // User clicked Cancel — nothing to do.
      return;
    }

    // result.name / result.price / result.sku are now available.
    // The question says "I'll handle the PUT myself in the caller",
    // so here we demonstrate the PUT pattern but you can do whatever suits you.
    await this.#putProductToApi(productId, result);
  }

  /**
   * Example PUT — replace this body with your own implementation if you prefer.
   * This lives in the action rather than the modal because the modal is
   * intentionally kept as a pure "show form, return values" component.
   */
  async #putProductToApi(
    productId: string,
    values: { name: string; price: number; sku: string },
  ): Promise<void> {
    const response = await fetch(`/umbraco/management/api/v1/products/${productId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    });

    if (!response.ok) {
      throw new Error(`PUT failed with status ${response.status}`);
    }
  }
}

// The extension registry looks for an export named "api".
export { EditProductPropertyAction as api };
