import { UmbEntityActionBase } from '@umbraco-cms/backoffice/entity-action';
import { UMB_MODAL_MANAGER_CONTEXT } from '@umbraco-cms/backoffice/modal';
import type { UmbModalContext } from '@umbraco-cms/backoffice/modal';
import type { UmbControllerHost } from '@umbraco-cms/backoffice/controller-api';
import type { UmbEntityActionArgs } from '@umbraco-cms/backoffice/entity-action';
import {
	CUSTOMER_CONFIGURE_MODAL_TOKEN,
	type CustomerConfigureModalData,
	type CustomerConfigureModalValue,
} from './customer-configure-modal.token.js';

/**
 * A fixed modal key ensures that opening the sidebar for a second customer
 * replaces the existing sidebar in the modal manager's array rather than
 * stacking a second one on top. The previous UmbModalContext is explicitly
 * rejected first so its promise is cleanly resolved before the replacement
 * is registered.
 *
 * Using a module-level variable (rather than an instance property) means all
 * instances of this action class share the same reference, which is correct
 * because each tree item click creates a fresh action instance.
 */
const CONFIGURE_SIDEBAR_MODAL_KEY = 'my-customer-configure-sidebar';

// Module-level reference shared across all instances of this action class.
let _activeModalContext:
	| UmbModalContext<CustomerConfigureModalData, CustomerConfigureModalValue>
	| undefined = undefined;

export class CustomerConfigureEntityAction extends UmbEntityActionBase<never> {
	constructor(host: UmbControllerHost, args: UmbEntityActionArgs<never>) {
		super(host, args);
	}

	override async execute(): Promise<void> {
		const { unique, entityType } = this.args;

		if (!unique) {
			throw new Error('CustomerConfigureEntityAction: unique identifier is missing.');
		}

		// Resolve the modal manager from the context API.
		const modalManager = await this.getContext(UMB_MODAL_MANAGER_CONTEXT);
		if (!modalManager) {
			throw new Error('CustomerConfigureEntityAction: UMB_MODAL_MANAGER_CONTEXT not found.');
		}

		// --- Replace-not-stack logic ---
		//
		// If a Configure sidebar is already open (for any customer), close it
		// cleanly before opening the one for the newly selected customer.
		// Calling reject() cancels the old promise, removes the modal from the
		// manager's list, and lets the new one take its place.
		if (_activeModalContext && !_activeModalContext.isResolved()) {
			_activeModalContext.reject({ type: 'replaced' });
		}

		// Fetch the customer name. In a real implementation this would come from
		// a repository or item store. Here we use the unique as a fallback.
		const customerName = await this.#fetchCustomerName(unique);

		// Open the sidebar. Passing modal.key locks this modal to a fixed slot;
		// the modal manager's appendToFrozenArray will update-in-place if the key
		// already exists (belt-and-suspenders alongside the explicit reject above).
		_activeModalContext = modalManager.open(this, CUSTOMER_CONFIGURE_MODAL_TOKEN, {
			data: {
				customerUnique: unique,
				customerName,
			},
			modal: {
				key: CONFIGURE_SIDEBAR_MODAL_KEY,
			},
		});

		// Await the result. The sidebar's Save button calls submit(); the Close
		// button or the X calls reject(). Both resolve this promise (reject throws).
		await _activeModalContext.onSubmit().catch(() => {
			// User closed without saving — nothing to do.
		});

		// Clear the reference so the next click knows there is no active sidebar.
		_activeModalContext = undefined;
	}

	/**
	 * Fetches the display name for a customer.
	 *
	 * Replace this with a real repository call, e.g.:
	 *   const repo = await this.getContext(CUSTOMER_ITEM_REPOSITORY_CONTEXT);
	 *   const { data } = await repo.requestItems([unique]);
	 *   return data?.[0]?.name ?? unique;
	 */
	async #fetchCustomerName(unique: string): Promise<string> {
		// Placeholder — swap for a real repository call.
		return `Customer ${unique}`;
	}
}
