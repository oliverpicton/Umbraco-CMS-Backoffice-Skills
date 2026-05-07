import type { ManifestDashboard, ManifestModal } from '@umbraco-cms/backoffice/extension-registry';

const modalManifest: ManifestModal = {
  type: 'modal',
  alias: 'My.Dashboard.EditSettingsModal', // must match the first arg to UmbModalToken
  name: 'Edit Settings Modal',
  element: () => import('./edit-settings-modal.element.js'),
};

const dashboardManifest: ManifestDashboard = {
  type: 'dashboard',
  alias: 'My.Dashboard.EditSettings',
  name: 'Edit Settings Dashboard',
  element: () => import('./edit-settings-dashboard.element.js'),
  meta: {
    label: 'Edit Settings',
    pathname: 'edit-settings',
  },
  conditions: [
    {
      alias: 'Umb.Condition.SectionAlias',
      match: 'Umb.Section.Content',
    },
  ],
};

export const manifests = [modalManifest, dashboardManifest];
