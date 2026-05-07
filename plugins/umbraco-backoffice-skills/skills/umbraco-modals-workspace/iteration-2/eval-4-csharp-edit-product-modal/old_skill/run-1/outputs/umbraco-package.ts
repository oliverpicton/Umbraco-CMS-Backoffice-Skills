import { manifests } from './manifests.js';
import type { UmbEntryPointOnInit } from '@umbraco-cms/backoffice/extension-api';

/**
 * Entry point for the package.
 * This is called once when Umbraco loads the package.
 * It registers all extension manifests with the extension registry.
 */
export const onInit: UmbEntryPointOnInit = (_host, extensionRegistry) => {
  extensionRegistry.registerMany(manifests);
};
