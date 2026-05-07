/**
 * Manifests for the Customer "Configure" entity action and its sidebar modal.
 *
 * Register this array through your package's entry point, e.g.:
 *
 *   import { manifests } from './customer-configure/manifests.js';
 *   extensionRegistry.registerMany(manifests);
 *
 * Or list it inside your umbraco-package.json extensions array if you are
 * using the static manifest approach.
 */

/** Entity type string that your customer tree items report via getEntityType(). */
const CUSTOMER_ENTITY_TYPE = 'my-customer';

export const manifests: Array<UmbExtensionManifest> = [
	// ------------------------------------------------------------------
	// Entity action — appears in the "..." context menu on each tree item.
	// ------------------------------------------------------------------
	{
		type: 'entityAction',
		kind: 'default',
		alias: 'My.EntityAction.Customer.Configure',
		name: 'Customer Configure Entity Action',
		weight: 500,
		api: () => import('./customer-configure.action.js'),
		forEntityTypes: [CUSTOMER_ENTITY_TYPE],
		meta: {
			icon: 'icon-settings',
			label: 'Configure',
			additionalOptions: true,
		},
	},

	// ------------------------------------------------------------------
	// Modal — registered so the modal manager can resolve the element by
	// the alias string stored in CUSTOMER_CONFIGURE_MODAL token.
	// ------------------------------------------------------------------
	{
		type: 'modal',
		alias: 'My.Modal.CustomerConfigure',
		name: 'Customer Configure Modal',
		element: () => import('./customer-configure-modal.element.js'),
	},
];
