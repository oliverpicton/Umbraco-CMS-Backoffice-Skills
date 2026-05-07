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

export const EDIT_SETTINGS_MODAL_ALIAS = 'My.Modal.EditSettings';

export const EDIT_SETTINGS_MODAL_TOKEN = new UmbModalToken<
  EditSettingsModalData,
  EditSettingsModalValue
>(EDIT_SETTINGS_MODAL_ALIAS, {
  modal: { type: 'dialog', size: 'small' },
});
