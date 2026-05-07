import type { ManifestPropertyAction } from '@umbraco-cms/backoffice/property-action';

/**
 * Manifest for the Edit Product property action.
 *
 * forPropertyEditorUis: list the alias(es) of the property editor UIs that
 * should show this action in their "..." menu. Replace the placeholder value
 * with your actual property editor UI alias, e.g. 'My.PropertyEditorUi.Products'.
 */
export const editProductPropertyActionManifest: ManifestPropertyAction = {
	type: 'propertyAction',
	kind: 'default',
	alias: 'My.PropertyAction.EditProduct',
	name: 'Edit Product',
	// Lazy-loaded: only imported when the user opens the action menu.
	api: () => import('./edit-product-property-action.js'),
	forPropertyEditorUis: [
		// Replace with your property editor UI alias:
		'My.PropertyEditorUi.Products',
	],
	meta: {
		icon: 'icon-edit',
		label: 'Edit Product',
	},
};
