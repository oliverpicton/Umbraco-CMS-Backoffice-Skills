import { UmbModalToken } from '@umbraco-cms/backoffice/modal';

// The alias is pinned here as a const so both the token and the manifest use
// exactly the same string — a mismatch causes silent open failures.
export const CUSTOMER_CONFIGURE_MODAL_ALIAS = 'My.Modal.CustomerConfigure';

export interface CustomerConfigureModalData {
  /** The unique identifier of the customer (comes from the tree item). */
  unique: string;
}

// This sidebar is read-only for configuration display; no typed return value is needed.
export interface CustomerConfigureModalValue {
  // empty — callers fire-and-forget, no return value required
}

export const CUSTOMER_CONFIGURE_MODAL_TOKEN = new UmbModalToken<
  CustomerConfigureModalData,
  CustomerConfigureModalValue
>(CUSTOMER_CONFIGURE_MODAL_ALIAS, {
  modal: {
    type: 'sidebar',
    size: 'medium',
  },
});

// A fixed key shared across every invocation.  The modal manager uses this key
// to find any already-open modal and REPLACE it in place rather than stacking a
// new one on top.  A module-level const keeps every invocation consistent;
// a typo in the key string would bring back the stacking bug.
export const CUSTOMER_CONFIGURE_SIDEBAR_KEY = 'My.Sidebar.CustomerConfigure';
