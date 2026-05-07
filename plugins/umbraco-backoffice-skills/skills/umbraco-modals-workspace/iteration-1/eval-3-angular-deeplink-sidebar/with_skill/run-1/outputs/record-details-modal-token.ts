import { UmbModalToken } from '@umbraco-cms/backoffice/modal';

export interface RecordDetailsModalData {
  recordId: string;
}

export interface RecordDetailsModalValue {
  // No return value needed; sidebar is informational / editing only
}

export const RECORD_DETAILS_MODAL_TOKEN = new UmbModalToken<RecordDetailsModalData, RecordDetailsModalValue>(
  'MyApp.Modal.RecordDetails',
  {
    modal: {
      type: 'sidebar',
      size: 'medium',
    },
  },
);
