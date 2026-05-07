import { umbExtensionsRegistry } from '@umbraco-cms/backoffice/extension-registry';
import { editProductModalManifest } from './edit-product-modal.manifest.js';
import { editProductPropertyActionManifest } from './edit-product-property-action.manifest.js';

/**
 * Package entry point.
 *
 * Registers all manifests with Umbraco's extension registry.
 * Reference this file from umbraco-package.json → extensions → entryPoint.
 *
 * umbraco-package.json snippet:
 *
 *   {
 *     "name": "My.Products",
 *     "version": "1.0.0",
 *     "extensions": [
 *       {
 *         "type": "backofficeEntryPoint",
 *         "alias": "My.EntryPoint",
 *         "name": "My Entry Point",
 *         "js": "/App_Plugins/MyProducts/entry-point.js"
 *       }
 *     ]
 *   }
 */
umbExtensionsRegistry.registerMany([
	editProductModalManifest,
	editProductPropertyActionManifest,
]);
