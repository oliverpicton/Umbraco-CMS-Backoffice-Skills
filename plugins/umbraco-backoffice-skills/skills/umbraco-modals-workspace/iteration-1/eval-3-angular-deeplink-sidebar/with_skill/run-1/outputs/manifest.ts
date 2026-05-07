import type { ManifestDashboard, ManifestModal } from '@umbraco-cms/backoffice/extension-registry';

/**
 * Dashboard manifest — the host element where UmbModalRouteRegistrationController
 * lives. Adjust `sections`, `weight`, and `meta.pathname` to suit your section.
 */
const dashboard: ManifestDashboard = {
  type: 'dashboard',
  alias: 'MyApp.Dashboard.RecordList',
  name: 'Record List Dashboard',
  element: () => import('./record-list.element.js'),
  weight: 100,
  meta: {
    label: 'Records',
    pathname: 'records',
  },
  conditions: [
    {
      alias: 'Umb.Condition.SectionAlias',
      // Replace with the alias of the section where the dashboard lives.
      match: 'Umb.Section.Content',
    },
  ],
};

/**
 * Modal manifest — the alias MUST match the first argument of UmbModalToken
 * in record-details-modal-token.ts ('MyApp.Modal.RecordDetails').
 */
const recordDetailsModal: ManifestModal = {
  type: 'modal',
  alias: 'MyApp.Modal.RecordDetails',
  name: 'Record Details Sidebar',
  element: () => import('./record-details-modal.element.js'),
};

export const manifests = [dashboard, recordDetailsModal];
