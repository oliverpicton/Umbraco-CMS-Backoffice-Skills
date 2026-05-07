import type { ManifestEntityAction, ManifestModal } from '@umbraco-cms/backoffice/extension-registry';

/**
 * Modal manifest — registers the sidebar element against the alias defined in
 * CUSTOMER_CONFIGURE_MODAL_TOKEN so the extension registry can lazy-load it.
 */
const modalManifest: ManifestModal = {
	type: 'modal',
	alias: 'My.CustomerConfigure.Modal',
	name: 'Customer Configure Modal',
	element: () => import('./customer-configure-modal.element.js'),
};

/**
 * Entity action manifest — attaches the Configure action to every node whose
 * entityType is 'my-customer'. Adjust forEntityTypes to match your tree's
 * entity type string.
 */
const entityActionManifest: ManifestEntityAction = {
	type: 'entityAction',
	alias: 'My.CustomerConfigure.EntityAction',
	name: 'Customer Configure Entity Action',
	// Higher weight = appears higher in the context menu.
	weight: 100,
	api: () => import('./customer-configure.entity-action.js'),
	forEntityTypes: ['my-customer'],
	meta: {
		icon: 'icon-settings',
		label: 'Configure',
	},
};

export const manifests: Array<ManifestEntityAction | ManifestModal> = [
	modalManifest,
	entityActionManifest,
];
