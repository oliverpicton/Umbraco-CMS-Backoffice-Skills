import { html, customElement, state } from '@umbraco-cms/backoffice/external/lit';
import { UmbModalBaseElement } from '@umbraco-cms/backoffice/modal';
import type { EditProductModalData, EditProductModalValue } from './edit-product-modal.token.js';

/**
 * Edit Product modal element.
 *
 * The caller (property action / any other host) fetches the product data from
 * the Web API and passes it via `data` when opening the modal.  This element
 * only handles the form UI.  On Save it hands the edited values back to the
 * caller via `_submitModal()`; on Cancel it calls `_rejectModal()` so the
 * caller's `.catch(() => undefined)` guard discards the rejection cleanly.
 *
 * Extending UmbModalBaseElement gives us for free:
 *   - `this.data`           — the typed input the caller passed in
 *   - `this.updateValue(…)` — write to the typed output
 *   - `this._submitModal()` — resolve the caller's awaited promise
 *   - `this._rejectModal()` — reject (cancel / dismiss)
 */
@customElement('my-edit-product-modal')
export class MyEditProductModalElement extends UmbModalBaseElement<
  EditProductModalData,
  EditProductModalValue
> {
  // Local reactive state — pre-filled from this.data in connectedCallback.
  @state() private _name = '';
  @state() private _price = 0;
  @state() private _sku = '';

  override connectedCallback() {
    super.connectedCallback();
    // Seed local fields from whatever the caller passed in.
    this._name  = this.data?.name  ?? '';
    this._price = this.data?.price ?? 0;
    this._sku   = this.data?.sku   ?? '';
  }

  // ------------------------------------------------------------------
  // Handlers
  // ------------------------------------------------------------------

  #onNameInput = (e: Event) => {
    this._name = (e.target as HTMLInputElement).value;
  };

  #onPriceInput = (e: Event) => {
    // parseFloat so the number type is preserved; fall back to 0.
    const raw = (e.target as HTMLInputElement).value;
    this._price = parseFloat(raw) || 0;
  };

  #onSkuInput = (e: Event) => {
    this._sku = (e.target as HTMLInputElement).value;
  };

  #onSave = () => {
    // Write the typed output, then resolve the caller's promise.
    this.updateValue({
      name:  this._name,
      price: this._price,
      sku:   this._sku,
    });
    this._submitModal();
  };

  #onCancel = () => {
    // Reject — the caller's .catch(() => undefined) handles this.
    this._rejectModal();
  };

  // ------------------------------------------------------------------
  // Render
  // ------------------------------------------------------------------

  override render() {
    return html`
      <umb-body-layout headline="Edit Product">

        <uui-box>
          <!-- Name field -->
          <umb-property-layout label="Name" mandatory>
            <uui-input
              slot="editor"
              type="text"
              .value=${this._name}
              @input=${this.#onNameInput}
              placeholder="Product name"
            ></uui-input>
          </umb-property-layout>

          <!-- Price field -->
          <umb-property-layout label="Price" mandatory>
            <uui-input
              slot="editor"
              type="number"
              min="0"
              step="0.01"
              .value=${String(this._price)}
              @input=${this.#onPriceInput}
              placeholder="0.00"
            ></uui-input>
          </umb-property-layout>

          <!-- SKU field -->
          <umb-property-layout label="SKU">
            <uui-input
              slot="editor"
              type="text"
              .value=${this._sku}
              @input=${this.#onSkuInput}
              placeholder="e.g. PROD-001"
            ></uui-input>
          </umb-property-layout>
        </uui-box>

        <!-- Action buttons live in the "actions" slot of umb-body-layout -->
        <div slot="actions">
          <uui-button
            look="secondary"
            label="Cancel"
            @click=${this.#onCancel}
          >Cancel</uui-button>

          <uui-button
            look="primary"
            color="positive"
            label="Save"
            @click=${this.#onSave}
          >Save</uui-button>
        </div>

      </umb-body-layout>
    `;
  }
}

export default MyEditProductModalElement;

declare global {
  interface HTMLElementTagNameMap {
    'my-edit-product-modal': MyEditProductModalElement;
  }
}
