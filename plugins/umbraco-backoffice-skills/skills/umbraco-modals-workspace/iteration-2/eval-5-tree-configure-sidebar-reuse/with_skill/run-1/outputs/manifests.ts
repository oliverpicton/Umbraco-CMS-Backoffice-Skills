import type { ManifestEntityAction, ManifestModal } from '@umbraco-cms/backoffice/extension-registry';
import { CustomerConfigureEntityAction } from './customer-configure-entity-action.js';
import {
  CUSTOMER_CONFIGURE_MODAL_ALIAS,
} from './customer-configure-modal-token.js';

// ---------------------------------------------------------------------------
// Entity action manifest
// ---------------------------------------------------------------------------
// Appears in the context menu of every 'my-customer' tree item.
const entityActionManifest: ManifestEntityAction = {
  type: 'entityAction',
  alias: 'My.EntityAction.CustomerConfigure',
  name: 'Customer Configure Entity Action',
  weight: 10,
  api: CustomerConfigureEntityAction,
  forEntityTypes: ['my-customer'], // replace with your entity type string
  meta: {
    icon: 'icon-settings',
    label: 'Configure',
  },
};

// ---------------------------------------------------------------------------
// Modal manifest
// ---------------------------------------------------------------------------
// The alias MUST match CUSTOMER_CONFIGURE_MODAL_ALIAS exactly.
// Using the shared const here prevents the silent-failure caused by a typo.
const modalManifest: ManifestModal = {
  type: 'modal',
  alias: CUSTOMER_CONFIGURE_MODAL_ALIAS,
  name: 'Customer Configure Modal',
  element: () => import('./customer-configure-modal.element.js'),
};

export const manifests: Array<ManifestEntityAction | ManifestModal> = [
  entityActionManifest,
  modalManifest,
];
