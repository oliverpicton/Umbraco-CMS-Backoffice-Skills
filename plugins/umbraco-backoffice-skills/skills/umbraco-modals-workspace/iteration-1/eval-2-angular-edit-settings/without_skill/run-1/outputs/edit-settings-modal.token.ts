import { UmbModalToken } from '@umbraco-cms/backoffice/modal';

export interface EditSettingsModalData {
	/** Pre-populate the form with existing values when reopening the modal. */
	currentName: string;
	currentDescription: string;
	currentEnabled: boolean;
}

export interface EditSettingsModalValue {
	name: string;
	description: string;
	enabled: boolean;
}

/**
 * Token that identifies the Edit Settings modal.
 * Pass as the first argument to umbOpenModal() or modalManagerContext.open().
 */
export const EDIT_SETTINGS_MODAL = new UmbModalToken<EditSettingsModalData, EditSettingsModalValue>(
	'My.Modal.EditSettings',
	{
		modal: {
			type: 'dialog',
		},
	},
);
