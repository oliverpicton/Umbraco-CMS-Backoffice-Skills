import { css, customElement, html, property, state } from '@umbraco-cms/backoffice/external/lit';
import { UmbLitElement } from '@umbraco-cms/backoffice/lit-element';
import type { UmbModalContext } from '@umbraco-cms/backoffice/modal';
import type { EditProductModalData, EditProductModalValue } from './edit-product-modal.token.js';

/**
 * Edit Product modal element.
 *
 * The Umbraco modal framework injects `modalContext` automatically — think of it
 * as the "code-behind" for this dialog: it carries the input data (modalContext.data)
 * and the two control methods submit() / reject().
 *
 * Lifecycle (MVC analogy):
 *   1. Caller opens the modal and passes { productId }.
 *   2. connectedCallback fires — we load the current product from the API.
 *   3. User edits fields and clicks Save → we call submit() with the edited values.
 *   4. User clicks Cancel → we call reject(), the caller's promise is rejected (catches as undefined).
 */
@customElement('my-edit-product-modal')
export class MyEditProductModalElement extends UmbLitElement {

  /** Injected by the modal framework — do not set this yourself. */
  @property({ attribute: false })
  modalContext?: UmbModalContext<EditProductModalData, EditProductModalValue>;

  // ---------------------------------------------------------------------------
  // Local reactive state — equivalent to ViewModel properties in MVC
  // ---------------------------------------------------------------------------

  @state() private _name = '';
  @state() private _price = 0;
  @state() private _sku = '';
  @state() private _loading = true;
  @state() private _errorMessage = '';

  // ---------------------------------------------------------------------------
  // Lifecycle
  // ---------------------------------------------------------------------------

  /** Called once the element is added to the DOM — safe to start async work here. */
  override async connectedCallback() {
    super.connectedCallback();
    await this.#loadProduct();
  }

  // ---------------------------------------------------------------------------
  // Private helpers
  // ---------------------------------------------------------------------------

  /** Fetch the current product values so the form pre-populates. */
  async #loadProduct() {
    const productId = this.modalContext?.data.productId;
    if (!productId) {
      this._errorMessage = 'No product ID was provided.';
      this._loading = false;
      return;
    }

    try {
      const response = await fetch(`/umbraco/management/api/v1/products/${productId}`);

      if (!response.ok) {
        throw new Error(`API returned ${response.status}`);
      }

      const product = await response.json() as { id: string; name: string; price: number; sku: string };

      this._name  = product.name;
      this._price = product.price;
      this._sku   = product.sku;
    } catch (err) {
      this._errorMessage = `Failed to load product: ${(err as Error).message}`;
    } finally {
      this._loading = false;
    }
  }

  /** Called when the user clicks Save. */
  #handleSave() {
    // Pass the edited values back to the caller via submit().
    // The caller awaits umbOpenModal(...) and receives these values.
    this.modalContext?.updateValue({
      name:  this._name,
      price: this._price,
      sku:   this._sku,
    });
    this.modalContext?.submit();
  }

  /** Called when the user clicks Cancel. */
  #handleCancel() {
    // reject() causes the awaited umbOpenModal promise to throw —
    // callers typically .catch(() => undefined) to handle cancellation.
    this.modalContext?.reject();
  }

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  override render() {
    return html`
      <umb-body-layout headline="Edit Product">

        ${this._loading
          ? html`<uui-loader></uui-loader>`
          : this._errorMessage
            ? html`<uui-box><p class="error">${this._errorMessage}</p></uui-box>`
            : this.#renderForm()
        }

        <!-- Buttons live in the "actions" slot — umb-body-layout renders these
             as a footer bar, similar to a dialog button row in standard HTML. -->
        <div slot="actions">
          <uui-button
            look="secondary"
            label="Cancel"
            @click=${this.#handleCancel}>
            Cancel
          </uui-button>
          <uui-button
            look="primary"
            color="positive"
            label="Save"
            ?disabled=${this._loading || !!this._errorMessage}
            @click=${this.#handleSave}>
            Save
          </uui-button>
        </div>

      </umb-body-layout>
    `;
  }

  /** The actual form fields — extracted so the main render() stays readable. */
  #renderForm() {
    return html`
      <uui-box>

        <div class="field">
          <label for="field-name">Name</label>
          <uui-input
            id="field-name"
            type="text"
            .value=${this._name}
            @input=${(e: InputEvent) => {
              this._name = (e.target as HTMLInputElement).value;
            }}
            placeholder="Product name"
            required>
          </uui-input>
        </div>

        <div class="field">
          <label for="field-price">Price</label>
          <uui-input
            id="field-price"
            type="number"
            min="0"
            step="0.01"
            .value=${String(this._price)}
            @input=${(e: InputEvent) => {
              this._price = parseFloat((e.target as HTMLInputElement).value) || 0;
            }}
            placeholder="0.00">
          </uui-input>
        </div>

        <div class="field">
          <label for="field-sku">SKU</label>
          <uui-input
            id="field-sku"
            type="text"
            .value=${this._sku}
            @input=${(e: InputEvent) => {
              this._sku = (e.target as HTMLInputElement).value;
            }}
            placeholder="SKU-123">
          </uui-input>
        </div>

      </uui-box>
    `;
  }

  // ---------------------------------------------------------------------------
  // Styles — scoped to this element only (Shadow DOM)
  // ---------------------------------------------------------------------------

  static override styles = [
    css`
      :host {
        display: block;
      }

      uui-box {
        margin-bottom: var(--uui-size-space-4);
      }

      .field {
        display: flex;
        flex-direction: column;
        gap: var(--uui-size-space-2);
        margin-bottom: var(--uui-size-space-5);
      }

      label {
        font-weight: 600;
        font-size: var(--uui-type-small-size);
      }

      uui-input {
        width: 100%;
      }

      .error {
        color: var(--uui-color-danger);
        margin: 0;
      }
    `,
  ];
}

export default MyEditProductModalElement;

declare global {
  interface HTMLElementTagNameMap {
    'my-edit-product-modal': MyEditProductModalElement;
  }
}
