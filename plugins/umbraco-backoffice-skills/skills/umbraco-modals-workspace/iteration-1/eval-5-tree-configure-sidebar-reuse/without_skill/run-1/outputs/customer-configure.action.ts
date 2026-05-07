import { CUSTOMER_CONFIGURE_MODAL } from './customer-configure-modal.token.js';
import { UmbEntityActionBase } from '@umbraco-cms/backoffice/entity-action';
import { UMB_MODAL_MANAGER_CONTEXT } from '@umbraco-cms/backoffice/modal';

/**
 * A stable key shared across every invocation of this action.
 *
 * The modal manager stores open modals in an array keyed by this string
 * (`appendToFrozenArray` with a key comparator).  When the user clicks
 * "Configure" on a second customer while the sidebar is already open, the
 * manager finds the entry with this key, REPLACES it with a new
 * `UmbModalContext` carrying the new customer's data, and the container
 * tears down the old `umb-modal` element and mounts a fresh one.
 *
 * Effect: a single sidebar is ever visible; switching customers reloads it
 * in-place rather than stacking a second panel on top.
 */
export const CUSTOMER_CONFIGURE_MODAL_KEY = 'customer-configure-sidebar';

export class CustomerConfigureEntityAction extends UmbEntityActionBase<never> {
	override async execute() {
		const modalManager = await this.getContext(UMB_MODAL_MANAGER_CONTEXT);
		if (!modalManager) throw new Error('Modal manager context not found.');

		// Passing `modal.key` is what makes the sidebar reuse work.
		// Every call with the same key replaces the previously open context,
		// so there is never more than one customer-configure sidebar open.
		modalManager.open(this, CUSTOMER_CONFIGURE_MODAL, {
			data: { unique: this.args.unique! },
			modal: { key: CUSTOMER_CONFIGURE_MODAL_KEY },
		});

		// We intentionally do NOT await onSubmit() here.
		// The sidebar is "fire-and-open" — the action just shows it and returns.
		// If you need to react to the user saving, chain .onSubmit() on the
		// returned context instead:
		//
		//   const ctx = modalManager.open(...);
		//   ctx.onSubmit().then(() => { /* refresh tree item */ }).catch(() => {});
	}
}

export { CustomerConfigureEntityAction as api };
