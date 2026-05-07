import type { ManifestDashboard, ManifestModal } from '@umbraco-cms/backoffice/extension-registry';

const modalManifest: ManifestModal = {
  type: 'modal',
  alias: 'My.Dashboard.EditSettingsModal',
  name: 'Edit Settings Modal',
  element: () => import('./edit-settings-modal.element.js'),
};

const dashboardManifest: ManifestDashboard = {
  type: 'dashboard',
  alias: 'My.SettingsDashboard',
  name: 'Settings Dashboard',
  element: () => import('./my-settings-dashboard.element.js'),
  meta: {
    label: 'Settings',
    pathname: 'settings-dashboard',
  },
};

export const manifests = [modalManifest, dashboardManifest];
