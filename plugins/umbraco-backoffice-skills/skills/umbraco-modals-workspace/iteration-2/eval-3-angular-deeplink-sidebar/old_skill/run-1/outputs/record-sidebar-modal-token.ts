import { UmbModalToken } from '@umbraco-cms/backoffice/modal';

export interface RecordSidebarModalData {
  /** The numeric or string ID of the record to display. Populated from the URL param. */
  recordId: string;
}

// No meaningful value needs to flow back out of this sidebar, but the type
// is kept explicit so the token stays fully typed.
export type RecordSidebarModalValue = object;

export const RECORD_SIDEBAR_MODAL = new UmbModalToken<RecordSidebarModalData, RecordSidebarModalValue>(
  'My.RecordSidebarModal',
  {
    modal: {
      type: 'sidebar',
      size: 'medium',
    },
  },
);
