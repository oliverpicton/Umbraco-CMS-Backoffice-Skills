import { manifests } from './manifest.js';
import { umbExtensionsRegistry } from '@umbraco-cms/backoffice/extension-registry';

/**
 * entrypoint.ts
 *
 * Called once when the package is loaded.  Registers all manifests with the
 * Umbraco extension registry.
 *
 * Wire this up via umbraco-package.json:
 *
 *   {
 *     "name": "My.RecordPackage",
 *     "version": "1.0.0",
 *     "extensions": [
 *       {
 *         "type": "backofficeEntryPoint",
 *         "alias": "My.RecordPackage.EntryPoint",
 *         "name": "Record Package Entry Point",
 *         "js": "/App_Plugins/MyRecordPackage/entrypoint.js"
 *       }
 *     ]
 *   }
 */
umbExtensionsRegistry.registerMany(manifests);
