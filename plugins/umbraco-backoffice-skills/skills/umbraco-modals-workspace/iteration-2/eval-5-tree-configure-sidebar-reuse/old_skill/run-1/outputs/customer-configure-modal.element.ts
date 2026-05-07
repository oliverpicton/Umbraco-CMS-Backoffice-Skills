import { html, customElement, property, state } from '@umbraco-cms/backoffice/external/lit';
import { UmbLitElement } from '@umbraco-cms/backoffice/lit-element';
import type { UmbModalContext } from '@umbraco-cms/backoffice/modal';
import type { UmbModalExtensionElement } from '@umbraco-cms/backoffice/modal';
import type { CustomerConfigureModalData, CustomerConfigureModalValue } from './customer-configure-modal.token.js';

/**
 * Sidebar modal element for configuring a customer.
 *
 * The sidebar receives the customer's `unique` and `customerName` via
 * `this.modalContext.data` and renders the configuration form.
 *
 * When the user saves, call `this.modalContext.submit()`.
 * The close button (and the X in the sidebar header) calls `this.modalContext.reject()`.
 */
@customElement('my-customer-configure-modal')
export class MyCustomerConfigureModalElement
  extends UmbLitElement
  implements UmbModalExtensionElement<CustomerConfigureModalData, CustomerConfigureModalValue>
{
  @property({ attribute: false })
  public modalContext?: UmbModalContext<CustomerConfigureModalData, CustomerConfigureModalValue>;

  // Mirror the data property required by UmbModalExtensionElement.
  @property({ attribute: false })
  public data?: CustomerConfigureModalData;

  @state()
  private _notesValue = '';

  // umb-body-layout reacts to changes in `this.modalContext.data`, so when the
  // action closes and reopens with a different customer the entire element is
  // replaced by the modal manager. But if you ever share the element across
  // updates, watching `this.data` is the right place to reset local state.

  #handleSave() {
    this.modalContext?.updateValue({ saved: true });
    this.modalContext?.submit();
  }

  #handleClose() {
    this.modalContext?.reject({ type: 'close' });
  }

  override render() {
    const customer = this.modalContext?.data;

    return html`
      <umb-body-layout .headline=${customer?.customerName ?? 'Configure Customer'}>
        <uui-box slot="main">
          <p>Customer ID: <strong>${customer?.unique}</strong></p>

          <!-- Replace the fields below with your real configuration form -->
          <uui-form>
            <uui-form-layout-item>
              <uui-label for="notes">Notes</uui-label>
              <uui-textarea
                id="notes"
                .value=${this._notesValue}
                @input=${(e: InputEvent) => {
                  this._notesValue = (e.target as HTMLInputElement).value;
                }}></uui-textarea>
            </uui-form-layout-item>
          </uui-form>
        </uui-box>

        <div slot="actions">
          <uui-button look="secondary" @click=${this.#handleClose}>Cancel</uui-button>
          <uui-button look="primary" color="positive" @click=${this.#handleSave}>Save</uui-button>
        </div>
      </umb-body-layout>
    `;
  }
}

export default MyCustomerConfigureModalElement;

declare global {
  interface HTMLElementTagNameMap {
    'my-customer-configure-modal': MyCustomerConfigureModalElement;
  }
}
