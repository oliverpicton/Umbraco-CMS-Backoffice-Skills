import { UmbContextToken } from '@umbraco-cms/backoffice/context-api';
import { UmbContextBase } from '@umbraco-cms/backoffice/class-api';
import type { UmbControllerHost } from '@umbraco-cms/backoffice/controller-api';
import { UMB_MODAL_MANAGER_CONTEXT } from '@umbraco-cms/backoffice/modal';
import type { UmbModalContext } from '@umbraco-cms/backoffice/modal';
import { CUSTOMER_CONFIGURE_MODAL } from './customer-configure-modal.token.js';
import type { CustomerConfigureModalData, CustomerConfigureModalValue } from './customer-configure-modal.token.js';

/**
 * Context token that every Configure entity action consumes to coordinate
 * sidebar reuse across different tree items.
 */
export const CUSTOMER_CONFIGURE_CONTEXT = new UmbContextToken<CustomerConfigureContext>(
  'My.Context.CustomerConfigure',
);

/**
 * Singleton context that manages the currently open Configure sidebar.
 *
 * It should be provided once at the section / tree root level (e.g. in your
 * section element or the tree element) so that all entity action instances
 * can consume it.
 *
 * When the user clicks Configure on customer A and then clicks Configure on
 * customer B without closing the sidebar, `openForCustomer` closes the
 * existing sidebar first and immediately opens a new one with the new
 * customer's data. From the user's perspective the sidebar simply reloads —
 * no second panel stacks on top.
 */
export class CustomerConfigureContext extends UmbContextBase {
  /** Reference to the currently open modal context, if any. */
  #activeModal: UmbModalContext<CustomerConfigureModalData, CustomerConfigureModalValue> | undefined;

  #modalManager?: typeof UMB_MODAL_MANAGER_CONTEXT.TYPE;

  constructor(host: UmbControllerHost) {
    super(host, CUSTOMER_CONFIGURE_CONTEXT);

    this.consumeContext(UMB_MODAL_MANAGER_CONTEXT, (instance) => {
      this.#modalManager = instance;
    });
  }

  /**
   * Opens (or replaces) the Configure sidebar for the given customer.
   *
   * Calling this while a sidebar is already open closes the old one
   * immediately before opening the new one.
   *
   * @param unique     - The customer's unique identifier.
   * @param customerName - Display name used as the sidebar headline.
   */
  async openForCustomer(unique: string, customerName: string): Promise<void> {
    // Close any existing sidebar without waiting for its promise.
    // reject() triggers the UUIModalSidebarElement close animation, then the
    // modal manager removes it from the stack.
    if (this.#activeModal && !this.#activeModal.isResolved()) {
      this.#activeModal.reject({ type: 'close' });
    }
    this.#activeModal = undefined;

    if (!this.#modalManager) {
      throw new Error('CustomerConfigureContext: modal manager not available yet.');
    }

    const modal = this.#modalManager.open(this, CUSTOMER_CONFIGURE_MODAL, {
      data: { unique, customerName },
    });

    this.#activeModal = modal;

    // Wait for the sidebar to be submitted or rejected.
    // We swallow the rejection so a simple close doesn't surface as an error.
    await modal.onSubmit().catch(() => {
      /* sidebar was closed / cancelled — nothing to do */
    });

    // Clear the reference once resolved.
    if (this.#activeModal === modal) {
      this.#activeModal = undefined;
    }
  }

  override destroy(): void {
    // Clean up the open modal when the context is torn down (e.g. section unmounts).
    if (this.#activeModal && !this.#activeModal.isResolved()) {
      this.#activeModal.reject({ type: 'close' });
    }
    this.#activeModal = undefined;
    super.destroy();
  }
}
