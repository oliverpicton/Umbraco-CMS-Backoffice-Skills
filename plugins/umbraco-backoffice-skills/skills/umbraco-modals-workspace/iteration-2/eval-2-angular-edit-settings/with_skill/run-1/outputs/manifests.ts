import type { ManifestDashboard } from '@umbraco-cms/backoffice/dashboard';
import type { ManifestModal } from '@umbraco-cms/backoffice/modal';
import { EDIT_SETTINGS_MODAL_ALIAS } from './edit-settings-modal.token.js';

const editSettingsModal: ManifestModal = {
  type: 'modal',
  // Must match EDIT_SETTINGS_MODAL_ALIAS (and therefore the token's first arg).
  // Using the shared constant ensures a mismatch is a compile error, not a
  // silent runtime failure where the modal never opens.
  alias: EDIT_SETTINGS_MODAL_ALIAS,
  name: 'Edit Settings Modal',
  element: () => import('./edit-settings-modal.element.js'),
};

const editSettingsDashboard: ManifestDashboard = {
  type: 'dashboard',
  alias: 'My.Dashboard.EditSettings',
  name: 'Edit Settings Dashboard',
  element: () => import('./edit-settings-dashboard.element.js'),
  weight: 100,
  meta: {
    label: 'Settings',
    pathname: 'edit-settings',
  },
  conditions: [
    {
      alias: 'Umb.Condition.SectionAlias',
      match: 'Umb.Section.Settings',
    },
  ],
};

export const manifests = [editSettingsModal, editSettingsDashboard];
