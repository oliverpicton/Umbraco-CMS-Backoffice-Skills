import { manifests } from './manifest.js';
import { umbExtensionsRegistry } from '@umbraco-cms/backoffice/extension-registry';

/**
 * Package entry point — registers all manifests with the Umbraco extension registry.
 *
 * Reference this file from umbraco-package.json as the "js" entry point for
 * your package. The backoffice loads it once on startup.
 */
export function onInit() {
  umbExtensionsRegistry.registerMany(manifests);
}
