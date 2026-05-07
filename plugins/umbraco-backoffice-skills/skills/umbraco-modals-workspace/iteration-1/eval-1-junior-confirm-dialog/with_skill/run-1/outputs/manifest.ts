import type { ManifestDashboard } from '@umbraco-cms/backoffice/dashboard';

/**
 * Manifests for the delete dashboard.
 *
 * The built-in Umb.Modal.Confirm modal is already registered by Umbraco core,
 * so no additional modal manifest is needed here.
 */
const manifests: ManifestDashboard[] = [
	{
		type: 'dashboard',
		alias: 'My.DeleteDashboard',
		name: 'My Delete Dashboard',
		element: () => import('./my-delete-dashboard.element.js'),
		weight: 100,
		meta: {
			label: 'Delete Dashboard',
			pathname: 'delete-dashboard',
		},
		conditions: [
			{
				alias: 'Umb.Condition.SectionAlias',
				match: 'Umb.Section.Content',
			},
		],
	},
];

export default manifests;
