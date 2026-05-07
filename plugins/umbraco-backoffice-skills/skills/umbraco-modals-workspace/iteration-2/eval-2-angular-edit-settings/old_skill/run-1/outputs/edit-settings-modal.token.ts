import { UmbModalToken } from '@umbraco-cms/backoffice/modal';

// Data passed INTO the modal when opening it.
// Pre-populate the form with existing values.
export interface EditSettingsModalData {
  name: string;
  description: string;
  enabled: boolean;
}

// Value returned FROM the modal when the user hits Save.
export interface EditSettingsModalValue {
  name: string;
  description: string;
  enabled: boolean;
}

export const EDIT_SETTINGS_MODAL_TOKEN = new UmbModalToken<
  EditSettingsModalData,
  EditSettingsModalValue
>('My.Dashboard.EditSettingsModal', {
  modal: {
    type: 'dialog', // centered dialog; use 'sidebar' if you prefer a slide-in panel
  },
});
