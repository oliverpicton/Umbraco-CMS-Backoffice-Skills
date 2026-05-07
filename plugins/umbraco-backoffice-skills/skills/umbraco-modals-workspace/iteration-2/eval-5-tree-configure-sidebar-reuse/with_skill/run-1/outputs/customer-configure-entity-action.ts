import { UmbEntityActionBase } from '@umbraco-cms/backoffice/entity-action';
import { umbOpenModal } from '@umbraco-cms/backoffice/modal';
import {
  CUSTOMER_CONFIGURE_MODAL_TOKEN,
  CUSTOMER_CONFIGURE_SIDEBAR_KEY,
} from './customer-configure-modal-token.js';

/**
 * Entity action wired to each customer tree item.
 *
 * Clicking "Configure" on any customer opens a sidebar showing that customer's
 * configuration.  Clicking on a different customer while the sidebar is already
 * open replaces it in place — it does NOT stack a second sidebar on top.
 *
 * The two key rules that make replacement work:
 *
 *  1. Pass `modal: { key: CUSTOMER_CONFIGURE_SIDEBAR_KEY }` — the modal manager
 *     identifies the existing sidebar by this key and replaces it rather than
 *     stacking a new one.
 *
 *  2. Do NOT await the open call.  Awaiting would block the action until the
 *     user closes the sidebar, preventing tree navigation while the sidebar
 *     is open.  Fire-and-forget is correct here.
 */
export class CustomerConfigureEntityAction extends UmbEntityActionBase<never> {
  override async execute(): Promise<void> {
    // Fire-and-forget: do not await.
    umbOpenModal(this, CUSTOMER_CONFIGURE_MODAL_TOKEN, {
      data: {
        unique: this.args.unique ?? '',
      },
      modal: {
        // Fixed key — this is the mechanism that makes replace-not-stack work.
        key: CUSTOMER_CONFIGURE_SIDEBAR_KEY,
      },
    }).catch(() => undefined); // dismissal is always fine; swallow the rejection
  }
}
