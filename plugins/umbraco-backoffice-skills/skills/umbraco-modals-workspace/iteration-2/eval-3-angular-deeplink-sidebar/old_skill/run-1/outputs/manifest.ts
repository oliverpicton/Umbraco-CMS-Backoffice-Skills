import type { ManifestDashboard, ManifestModal } from '@umbraco-cms/backoffice/extension-registry';

/**
 * manifest.ts
 *
 * Register:
 *  1. A dashboard that renders the record list (which owns the modal route).
 *  2. The sidebar modal itself.
 *
 * The dashboard is placed inside the "content" section for illustration.
 * Change `sections` to target a different section.
 */

const dashboard: ManifestDashboard = {
  type: 'dashboard',
  alias: 'My.RecordList.Dashboard',
  name: 'Record List Dashboard',
  element: () => import('./record-list.element.js'),
  weight: 100,
  meta: {
    label: 'Records',
    pathname: 'records', // → /umbraco/section/content/dashboard/records/
  },
  conditions: [
    {
      alias: 'Umb.Condition.SectionAlias',
      match: 'Umb.Section.Content',
    },
  ],
};

/**
 * The modal manifest.
 *
 * The alias MUST match the first argument passed to UmbModalToken in
 * record-sidebar-modal-token.ts ('My.RecordSidebarModal').
 */
const recordSidebarModal: ManifestModal = {
  type: 'modal',
  alias: 'My.RecordSidebarModal',
  name: 'Record Sidebar Modal',
  element: () => import('./record-sidebar-modal.element.js'),
};

export const manifests: Array<ManifestDashboard | ManifestModal> = [dashboard, recordSidebarModal];
