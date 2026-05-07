import { UmbModalToken } from '@umbraco-cms/backoffice/modal';

export interface CustomerConfigureModalData {
  /** The unique identifier of the customer being configured. */
  unique: string;
  /** Display name, shown as the sidebar headline. */
  customerName: string;
}

// No return value is needed — the sidebar is informational / saves via its own API.
export interface CustomerConfigureModalValue {
  saved: boolean;
}

export const CUSTOMER_CONFIGURE_MODAL = new UmbModalToken<
  CustomerConfigureModalData,
  CustomerConfigureModalValue
>('My.Modal.CustomerConfigure', {
  modal: {
    type: 'sidebar',
    size: 'medium',
  },
});
