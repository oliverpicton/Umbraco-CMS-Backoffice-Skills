import { manifests } from './manifests.js';
import { umbExtensionsRegistry } from '@umbraco-cms/backoffice/extension-registry';

/**
 * Package entry point.
 *
 * This file is referenced by umbraco-package.json as the `js` entry point.
 * On boot the backoffice loads this module, which registers every manifest
 * declared in manifests.ts with the global extension registry.
 *
 * You can add additional side-effect imports here (e.g. custom element
 * definitions that must be available before any lazy extension loads).
 */
export function onInit(): void {
	umbExtensionsRegistry.registerMany(manifests);
}
