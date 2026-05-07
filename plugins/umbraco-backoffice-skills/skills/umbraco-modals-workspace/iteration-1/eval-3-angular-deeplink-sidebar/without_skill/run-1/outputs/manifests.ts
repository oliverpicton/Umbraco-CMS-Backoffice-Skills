import type { ManifestDashboard, ManifestModal, ManifestSection } from '@umbraco-cms/backoffice/extension-registry';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

export const MY_SECTION_ALIAS = 'My.Section.Records';
const MY_SECTION_PATHNAME = 'my-records';

// ---------------------------------------------------------------------------
// Section
//
// Registers the section in the sidebar navigation.  Remove this block if you
// want to attach the dashboard + modal route to an existing section instead.
// ---------------------------------------------------------------------------

const sectionManifest: ManifestSection = {
	type: 'section',
	alias: MY_SECTION_ALIAS,
	name: 'My Records Section',
	weight: 500,
	meta: {
		label: 'Records',
		pathname: MY_SECTION_PATHNAME,
	},
};

// ---------------------------------------------------------------------------
// Dashboard
//
// The dashboard element hosts the UmbModalRouteRegistrationController that
// wires the sidebar modal to its URL segment.  It MUST be in the DOM for the
// route to be active — that is why it lives in a dashboard rather than being
// registered in isolation.
// ---------------------------------------------------------------------------

const dashboardManifest: ManifestDashboard = {
	type: 'dashboard',
	alias: 'My.Dashboard.Records',
	name: 'My Records Dashboard',
	element: () => import('./detail-section-dashboard.element.js'),
	weight: 100,
	meta: {
		label: 'Records',
		pathname: 'records',
	},
	conditions: [
		{
			alias: 'Umb.Condition.SectionAlias',
			match: MY_SECTION_ALIAS,
		},
	],
};

// ---------------------------------------------------------------------------
// Modal
//
// Associates the modal alias (the string inside the UmbModalToken) with the
// view element that renders the sidebar content.  The `js` loader is lazy so
// the bundle is only fetched when the modal actually opens.
//
// The alias here MUST match the first argument passed to `new UmbModalToken`
// in record-detail-modal.token.ts.
// ---------------------------------------------------------------------------

const modalManifest: ManifestModal = {
	type: 'modal',
	alias: 'my.package.modal.recordDetail',
	name: 'Record Detail Sidebar Modal',
	js: () => import('./record-detail-modal.element.js'),
};

// ---------------------------------------------------------------------------
// Exports
// ---------------------------------------------------------------------------

export const manifests = [sectionManifest, dashboardManifest, modalManifest];
