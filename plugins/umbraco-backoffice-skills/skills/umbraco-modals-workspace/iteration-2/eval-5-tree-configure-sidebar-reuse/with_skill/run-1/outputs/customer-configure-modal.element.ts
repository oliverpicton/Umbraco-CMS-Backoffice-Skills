import { html, customElement, state } from '@umbraco-cms/backoffice/external/lit';
import { UmbModalBaseElement } from '@umbraco-cms/backoffice/modal';
import type {
  CustomerConfigureModalData,
  CustomerConfigureModalValue,
} from './customer-configure-modal-token.js';

/**
 * Sidebar element for the customer Configure action.
 *
 * Key behaviour: when the user clicks a different customer in the tree while
 * this sidebar is already open, the modal manager replaces the modal in place
 * (because the caller passes a fixed key).  The manager may reuse this element
 * rather than mounting a fresh one, so we observe `modalContext.data` to react
 * to the incoming data change rather than reading `this.data` only once in
 * connectedCallback.
 */
@customElement('my-customer-configure-modal')
export class MyCustomerConfigureModalElement extends UmbModalBaseElement<
  CustomerConfigureModalData,
  CustomerConfigureModalValue
> {
  // Derive display state from the incoming data.  We keep a local reactive copy
  // so the template re-renders when data changes.
  @state() private _unique = '';

  // --- Lifecycle ----------------------------------------------------------

  override connectedCallback() {
    super.connectedCallback();
    // Seed from data on first mount.
    this._unique = this.data?.unique ?? '';

    // Watch for subsequent data changes (happens when the sidebar is replaced
    // in-place by the modal manager after clicking a different tree item).
    this.observe(
      this.modalContext?.data,
      (incoming) => {
        if (incoming?.unique && incoming.unique !== this._unique) {
          this._unique = incoming.unique;
          // Reset any local edits for the new customer.
          this.#loadCustomerConfig(incoming.unique);
        }
      },
      '_observeModalData',
    );

    // Load the initial customer.
    if (this._unique) {
      this.#loadCustomerConfig(this._unique);
    }
  }

  // --- Data loading -------------------------------------------------------

  // Replace this stub with a real repository or API call.
  @state() private _customerName = '';
  @state() private _plan = '';
  @state() private _loading = false;

  async #loadCustomerConfig(unique: string) {
    this._loading = true;
    this._customerName = '';
    this._plan = '';

    try {
      // TODO: replace with your repository, e.g.:
      //   const { data } = await this.#repo.requestById(unique);
      //   this._customerName = data.name;
      //   this._plan = data.plan;
      //
      // Stub values for illustration:
      this._customerName = `Customer ${unique}`;
      this._plan = 'Enterprise';
    } finally {
      this._loading = false;
    }
  }

  // --- Event handlers -----------------------------------------------------

  #onClose = () => {
    // _rejectModal strips the modal from the stack cleanly.
    this._rejectModal();
  };

  // --- Template -----------------------------------------------------------

  override render() {
    return html`
      <umb-body-layout
        headline=${this._loading ? 'Loading…' : `Configure: ${this._customerName}`}>

        ${this._loading
          ? html`<uui-loader></uui-loader>`
          : html`
              <uui-box>
                <uui-form>
                  <uui-form-layout-item>
                    <uui-label slot="label">Customer ID</uui-label>
                    <span>${this._unique}</span>
                  </uui-form-layout-item>

                  <uui-form-layout-item>
                    <uui-label slot="label">Plan</uui-label>
                    <!-- Replace with real input bound to save logic as needed -->
                    <uui-input .value=${this._plan} readonly></uui-input>
                  </uui-form-layout-item>
                </uui-form>
              </uui-box>
            `}

        <div slot="actions">
          <uui-button look="secondary" @click=${this.#onClose}>Close</uui-button>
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
