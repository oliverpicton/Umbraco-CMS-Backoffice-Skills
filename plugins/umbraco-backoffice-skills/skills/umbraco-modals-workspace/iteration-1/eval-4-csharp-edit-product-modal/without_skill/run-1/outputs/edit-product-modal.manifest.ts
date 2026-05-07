import type { ManifestModal } from '@umbraco-cms/backoffice/modal';

/**
 * Modal manifest — tells Umbraco's extension registry about the dialog element.
 *
 * This object is placed in the `manifests` array of your umbraco-package.json
 * (or registered via umbExtensionsRegistry.registerMany([...]) in your entry point).
 *
 * The alias here MUST match the first argument you passed to UmbModalToken
 * in edit-product-modal.token.ts ('My.Modal.EditProduct').
 */
export const editProductModalManifest: ManifestModal = {
	type: 'modal',
	alias: 'My.Modal.EditProduct',
	name: 'Edit Product Modal',
	// Lazy-loaded: Umbraco only imports this file when the modal is opened.
	element: () => import('./edit-product-modal.element.js'),
};
