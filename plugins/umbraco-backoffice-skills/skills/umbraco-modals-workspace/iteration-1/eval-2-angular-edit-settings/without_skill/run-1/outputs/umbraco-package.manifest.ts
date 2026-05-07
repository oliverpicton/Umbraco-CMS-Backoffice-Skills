import type { UmbExtensionManifestKind } from '@umbraco-cms/backoffice/extension-api';

/**
 * Extension manifests for the Edit Settings feature.
 *
 * Register both the modal and the dashboard so Umbraco knows how to load them.
 * Import this array from your entry-point and pass it to
 * `extensionsRegistry.registerMany(manifests)`.
 */
export const manifests: UmbExtensionManifestKind[] = [
	{
		type: 'modal',
		alias: 'My.Modal.EditSettings',
		name: 'Edit Settings Modal',
		element: () => import('./edit-settings-modal.element.js'),
	},
	{
		type: 'dashboard',
		alias: 'My.Dashboard.EditSettings',
		name: 'Edit Settings Dashboard',
		element: () => import('./edit-settings-dashboard.element.js'),
		meta: {
			label: 'Settings',
			pathname: 'edit-settings',
		},
		conditions: [
			{
				alias: 'Umb.Condition.SectionAlias',
				match: 'Umb.Section.Content',
			},
		],
	},
];
