import { UmbModalToken } from '@umbraco-cms/backoffice/modal';

export interface EditSettingsModalData {
  name: string;
  description: string;
  enabled: boolean;
}

export interface EditSettingsModalValue {
  name: string;
  description: string;
  enabled: boolean;
}

export const EDIT_SETTINGS_MODAL_TOKEN = new UmbModalToken<EditSettingsModalData, EditSettingsModalValue>(
  'My.Dashboard.EditSettingsModal',
  {
    modal: {
      type: 'dialog',
    },
  },
);
