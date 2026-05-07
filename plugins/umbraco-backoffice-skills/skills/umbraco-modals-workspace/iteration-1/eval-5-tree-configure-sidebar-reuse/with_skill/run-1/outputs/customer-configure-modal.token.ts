import { UmbModalToken } from '@umbraco-cms/backoffice/modal';

export interface CustomerConfigureModalData {
	/** The unique identifier (key/GUID) of the customer being configured. */
	customerUnique: string;
	/** Display name shown in the sidebar header. */
	customerName: string;
}

// No return value — the sidebar is informational/edit-in-place; submit just closes it.
export type CustomerConfigureModalValue = Record<string, never>;

export const CUSTOMER_CONFIGURE_MODAL_TOKEN = new UmbModalToken<
	CustomerConfigureModalData,
	CustomerConfigureModalValue
>('My.CustomerConfigure.Modal', {
	modal: {
		type: 'sidebar',
		size: 'medium',
	},
});
