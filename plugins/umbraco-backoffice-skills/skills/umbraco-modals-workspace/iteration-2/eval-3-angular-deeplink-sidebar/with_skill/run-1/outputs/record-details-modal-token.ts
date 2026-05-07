import { UmbModalToken } from '@umbraco-cms/backoffice/modal';

// ---------------------------------------------------------------------------
// Shared alias constant — used by both the token and the manifest so a typo
// in one place is a compile error rather than a silent runtime failure.
// ---------------------------------------------------------------------------
export const RECORD_DETAILS_MODAL_ALIAS = 'My.Modal.RecordDetails';

export interface RecordDetailsModalData {
  /** The record id extracted from the URL segment. */
  id: string;
}

// This modal only displays a record — it does not return a value.
export type RecordDetailsModalValue = undefined;

export const RECORD_DETAILS_MODAL_TOKEN = new UmbModalToken<
  RecordDetailsModalData,
  RecordDetailsModalValue
>(RECORD_DETAILS_MODAL_ALIAS, {
  modal: {
    type: 'sidebar',
    size: 'medium',
  },
});
