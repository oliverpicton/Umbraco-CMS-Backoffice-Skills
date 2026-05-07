import { css, html, customElement, property, state } from '@umbraco-cms/backoffice/external/lit';
import { UmbLitElement } from '@umbraco-cms/backoffice/lit-element';
import type { UmbModalContext } from '@umbraco-cms/backoffice/modal';
import type { EditProductModalData, EditProductModalValue } from './edit-product-modal.token.js';

/**
 * Product shape returned by GET /umbraco/management/api/v1/products/{id}
 */
interface ProductDto {
  id: string;
  name: string;
  price: number;
  sku: string;
}

/**
 * Edit Product modal element.
 *
 * Lifecycle:
 *  1. The modal opens and modalContext.data.productId is available immediately.
 *  2. connectedCallback fetches the current product values from the API.
 *  3. The user edits name / price / sku in the form.
 *  4. Save → modalContext.updateValue() + modalContext.submit() → caller receives the value.
 *  5. Cancel → modalContext.reject() → caller's promise rejects (catch it with .catch(() => undefined)).
 *
 * MVC analogy: think of this element as a Razor partial that POSTs back data.
 * modalContext is the mechanism that replaces the form POST - instead of submitting
 * to a URL, you call submit() and the caller's awaited promise resolves.
 */
@customElement('my-edit-product-modal')
export class MyEditProductModalElement
  extends UmbLitElement
  implements
    // This interface is what ties the element to the token's data/value types.
    // It requires a `modalContext` property typed with your token's generic params.
    Pick<Record<string, unknown>, never>
{
  // The backoffice injects the modal context via this property.
  // It gives you access to: data (in), updateValue/submit/reject (out).
  @property({ attribute: false })
  public modalContext?: UmbModalContext<EditProductModalData, EditProductModalValue>;

  // Local state for the three editable fields
  @state() private _name = '';
  @state() private _price = 0;
  @state() private _sku = '';
  @state() private _loading = true;
  @state() private _error = '';

  override async connectedCallback() {
    super.connectedCallback();
    await this.#loadProduct();
  }

  async #loadProduct() {
    const productId = this.modalContext?.data?.productId;
    if (!productId) {
      this._error = 'No productId supplied to modal.';
      this._loading = false;
      return;
    }

    try {
      const response = await fetch(
        `/umbraco/management/api/v1/products/${encodeURIComponent(productId)}`,
        {
          headers: {
            // The backoffice automatically sends the cookie/bearer; this header
            // tells the Umbraco API to accept the request from JS.
            'X-Umb-Xsrf-Token': this.#getXsrfToken(),
          },
          credentials: 'same-origin',
        }
      );

      if (!response.ok) {
        this._error = `Failed to load product (HTTP ${response.status}).`;
        return;
      }

      const product: ProductDto = await response.json();
      this._name = product.name;
      this._price = product.price;
      this._sku = product.sku;
    } catch (err) {
      this._error = `Network error: ${err}`;
    } finally {
      this._loading = false;
    }
  }

  /** Read the XSRF token from the cookie Umbraco sets (name: UMB-XSRF-TOKEN). */
  #getXsrfToken(): string {
    const match = document.cookie
      .split(';')
      .map((c) => c.trim())
      .find((c) => c.startsWith('UMB-XSRF-TOKEN='));
    return match ? decodeURIComponent(match.split('=')[1]) : '';
  }

  #handleSave() {
    if (!this._name.trim()) return; // basic guard — add more validation as needed

    // updateValue stages the outgoing data on the modal context.
    // submit() then resolves the caller's awaited promise with that value.
    this.modalContext?.updateValue({
      name: this._name,
      price: this._price,
      sku: this._sku,
    });
    this.modalContext?.submit();
  }

  #handleCancel() {
    // reject() causes the caller's awaited promise to reject.
    // The caller should .catch(() => undefined) so the rejection is handled.
    this.modalContext?.reject();
  }

  override render() {
    if (this._loading) {
      return html`
        <umb-body-layout headline="Edit Product">
          <uui-loader></uui-loader>
        </umb-body-layout>
      `;
    }

    if (this._error) {
      return html`
        <umb-body-layout headline="Edit Product">
          <uui-box>
            <p style="color:var(--uui-color-danger)">${this._error}</p>
          </uui-box>
          <div slot="actions">
            <uui-button look="default" label="Close" @click=${this.#handleCancel}>Close</uui-button>
          </div>
        </umb-body-layout>
      `;
    }

    return html`
      <umb-body-layout headline="Edit Product">
        <uui-box>
          <!-- Name field -->
          <umb-property-layout label="Name" description="The product display name">
            <uui-input
              slot="editor"
              label="Name"
              .value=${this._name}
              @input=${(e: InputEvent) => (this._name = (e.target as HTMLInputElement).value)}
              required
            ></uui-input>
          </umb-property-layout>

          <!-- Price field -->
          <umb-property-layout label="Price" description="Price in your base currency">
            <uui-input
              slot="editor"
              label="Price"
              type="number"
              min="0"
              step="0.01"
              .value=${String(this._price)}
              @input=${(e: InputEvent) =>
                (this._price = parseFloat((e.target as HTMLInputElement).value) || 0)}
            ></uui-input>
          </umb-property-layout>

          <!-- SKU field -->
          <umb-property-layout label="SKU" description="Stock-keeping unit identifier">
            <uui-input
              slot="editor"
              label="SKU"
              .value=${this._sku}
              @input=${(e: InputEvent) => (this._sku = (e.target as HTMLInputElement).value)}
            ></uui-input>
          </umb-property-layout>
        </uui-box>

        <!--
          The "actions" slot is rendered in the modal footer bar.
          Cancel goes first (left side), Save is the primary action (right side).
        -->
        <div slot="actions">
          <uui-button look="default" label="Cancel" @click=${this.#handleCancel}>
            Cancel
          </uui-button>
          <uui-button look="primary" color="positive" label="Save" @click=${this.#handleSave}>
            Save
          </uui-button>
        </div>
      </umb-body-layout>
    `;
  }

  static override styles = [
    css`
      :host {
        display: block;
      }

      umb-property-layout {
        display: block;
        margin-bottom: var(--uui-size-space-4, 12px);
      }

      uui-input {
        width: 100%;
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
