import { UmbEntryPointOnInit } from '@umbraco-cms/backoffice/extension-api';
import { umbExtensionsRegistry } from '@umbraco-cms/backoffice/extension-registry';
import { manifests } from './manifests.js';

/**
 * Package entry point — called once by the Umbraco extension loader.
 * Registers all manifests (dashboard) with the extension registry.
 */
export const onInit: UmbEntryPointOnInit = (_host, _extensionRegistry) => {
	umbExtensionsRegistry.registerMany(manifests);
};
