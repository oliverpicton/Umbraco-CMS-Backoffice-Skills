import { manifests } from './manifests.js';
import { umbExtensionsRegistry } from '@umbraco-cms/backoffice/extension-registry';

/**
 * Package entry point.
 *
 * Referenced from umbraco-package.json as:
 *   "extensions": [{ "type": "bundle", "alias": "My.Package.Records", "js": "..." }]
 *
 * Or import this file from your existing bundle entry point.
 */
umbExtensionsRegistry.registerMany(manifests);
