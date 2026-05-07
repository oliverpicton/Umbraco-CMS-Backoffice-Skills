import { UmbModalToken } from '@umbraco-cms/backoffice/modal';

/**
 * The data passed to the sidebar modal when it is opened.
 * `recordId` is the identifier pulled from the URL segment `:recordId`.
 */
export interface RecordDetailModalData {
	recordId: string;
}

/**
 * The value (return type) when the modal is submitted.
 * For a read-only sidebar detail view this is typically undefined / void.
 */
export type RecordDetailModalValue = undefined;

/**
 * Token that uniquely identifies this modal throughout the backoffice.
 *
 * The alias string must match the `alias` field in the `ManifestModal`
 * registered in manifests.ts so that the extension registry can look
 * up the correct view element.
 *
 * `type: 'sidebar'` makes UUI render the slide-in sidebar rather than
 * the centred dialog box. `size: 'medium'` gives it a comfortable width.
 */
export const RECORD_DETAIL_MODAL = new UmbModalToken<RecordDetailModalData, RecordDetailModalValue>(
	'my.package.modal.recordDetail',
	{
		modal: {
			type: 'sidebar',
			size: 'medium',
		},
	},
);
