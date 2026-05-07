import { RECORD_DETAILS_MODAL_ALIAS } from './record-details-modal-token.js';

/**
 * Extension manifests for the Records section and its deep-linkable sidebar.
 *
 * Register these from your package entry point, e.g.:
 *   umbExtensionsRegistry.registerMany(manifests);
 */
export const manifests = [
  // -------------------------------------------------------------------------
  // Section view / dashboard — the element that owns the route registration
  // -------------------------------------------------------------------------
  {
    type: 'sectionView',                  // or 'dashboard' if you're putting
    alias: 'My.SectionView.Records',      // this inside a dashboard tab
    name: 'Records Section View',
    element: () => import('./records-section.element.js'),
    weight: 100,
    meta: {
      label: 'Records',
      pathname: 'records',       // → /umbraco/section/whatever/records
      icon: 'icon-document',
    },
    conditions: [
      {
        alias: 'Umb.Condition.SectionAlias',
        match: 'My.Section.Whatever',   // replace with your section alias
      },
    ],
  },

  // -------------------------------------------------------------------------
  // Modal element — alias MUST match the token alias (shared constant above)
  // -------------------------------------------------------------------------
  {
    type: 'modal',
    alias: RECORD_DETAILS_MODAL_ALIAS,   // 'My.Modal.RecordDetails'
    name: 'Record Details Modal',
    element: () => import('./record-details-modal.element.js'),
  },
] as const;
