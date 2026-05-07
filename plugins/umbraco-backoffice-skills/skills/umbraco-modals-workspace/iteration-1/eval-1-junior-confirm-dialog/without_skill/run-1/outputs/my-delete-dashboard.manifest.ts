/**
 * Manifest registration for MyDeleteDashboardElement.
 *
 * Register this array in your extension's umbraco-package.json "extensions" array,
 * OR export it from your entry-point and register programmatically via the
 * extension registry.
 *
 * Adjust the `conditions` block to target the section where you want the dashboard to appear.
 * Common section aliases:
 *   'Umb.Section.Content'   — Content section
 *   'Umb.Section.Media'     — Media section
 *   'Umb.Section.Settings'  — Settings section
 */
export const manifests: Array<UmbExtensionManifest> = [
	{
		type: 'dashboard',
		alias: 'My.Dashboard.DeleteRecord',
		name: 'Delete Record Dashboard',
		element: () => import('./my-delete-dashboard.element.js'),
		weight: 100,
		meta: {
			label: 'Delete Record',
			pathname: 'delete-record',
		},
		conditions: [
			{
				alias: 'Umb.Condition.SectionAlias',
				match: 'Umb.Section.Content', // change to the section you need
			},
		],
	},
];

// Type import — available from @umbraco-cms/backoffice/extension-registry
// If TypeScript cannot find UmbExtensionManifest, add this import:
// import type { UmbExtensionManifest } from '@umbraco-cms/backoffice/extension-registry';
