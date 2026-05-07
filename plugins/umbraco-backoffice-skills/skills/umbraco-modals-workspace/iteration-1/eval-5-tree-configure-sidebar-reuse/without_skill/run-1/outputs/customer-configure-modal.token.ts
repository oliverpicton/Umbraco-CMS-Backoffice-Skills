import { UmbModalToken } from '@umbraco-cms/backoffice/modal';

export interface CustomerConfigureModalData {
	/** The unique key of the customer (tree item unique). */
	unique: string;
}

// No meaningful value needs to be returned from this sidebar.
export type CustomerConfigureModalValue = Record<string, never>;

/**
 * Modal token for the customer Configure sidebar.
 *
 * A fixed `modal.key` is NOT placed on the token defaults because the key is
 * supplied at call-time by the action so that every call with the same key
 * replaces the existing sidebar rather than stacking a new one on top.
 */
export const CUSTOMER_CONFIGURE_MODAL = new UmbModalToken<
	CustomerConfigureModalData,
	CustomerConfigureModalValue
>('My.Modal.CustomerConfigure', {
	modal: {
		type: 'sidebar',
		size: 'medium',
	},
});
