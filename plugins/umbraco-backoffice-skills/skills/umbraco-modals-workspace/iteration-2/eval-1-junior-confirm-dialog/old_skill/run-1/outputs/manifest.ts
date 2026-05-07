import type { ManifestDashboard } from '@umbraco-cms/backoffice/dashboard';

/**
 * Register the dashboard that contains the delete button.
 *
 * No modal manifest entry is needed — UMB_CONFIRM_MODAL is built into
 * the backoffice and does not have to be registered by extension authors.
 */
const manifests: Array<ManifestDashboard> = [
	{
		type: 'dashboard',
		alias: 'My.DeleteDashboard',
		name: 'My Delete Dashboard',
		element: () => import('./confirm-delete-dashboard.element.js'),
		weight: 100,
		meta: {
			label: 'My Dashboard',
			pathname: 'my-dashboard',
		},
		conditions: [
			{
				alias: 'Umb.Condition.SectionAlias',
				match: 'Umb.Section.Content', // change to whichever section you want
			},
		],
	},
];

export default manifests;
