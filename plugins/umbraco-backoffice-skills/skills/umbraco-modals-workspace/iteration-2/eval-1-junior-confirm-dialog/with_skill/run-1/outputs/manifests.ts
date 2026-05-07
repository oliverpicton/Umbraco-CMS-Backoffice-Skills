import type { ManifestDashboard } from '@umbraco-cms/backoffice/dashboard';
import { UMB_SECTION_ALIAS_CONDITION_ALIAS } from '@umbraco-cms/backoffice/section';
import { UMB_CONTENT_SECTION_ALIAS } from '@umbraco-cms/backoffice/content';

/**
 * Register the dashboard in a section.
 * Change `match` to the alias of whatever section you want the dashboard to appear in.
 * Common aliases:
 *   'Umb.Section.Content'  — Content
 *   'Umb.Section.Settings' — Settings
 */
const myRecordsDashboard: ManifestDashboard = {
	type: 'dashboard',
	alias: 'My.Dashboard.Records',
	name: 'My Records Dashboard',
	element: () => import('./my-records-dashboard.element.js'),
	weight: 100,
	meta: {
		label: 'Records',
		pathname: 'records',
	},
	conditions: [
		{
			alias: UMB_SECTION_ALIAS_CONDITION_ALIAS,
			match: UMB_CONTENT_SECTION_ALIAS,
		},
	],
};

export const manifests: ManifestDashboard[] = [myRecordsDashboard];
