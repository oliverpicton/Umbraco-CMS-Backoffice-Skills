import { UmbEntityActionBase } from '@umbraco-cms/backoffice/entity-action';
import type { UmbEntityActionArgs } from '@umbraco-cms/backoffice/entity-action';
import type { UmbControllerHostElement } from '@umbraco-cms/backoffice/controller-api';
import { CUSTOMER_CONFIGURE_CONTEXT } from './customer-configure.context.js';

/**
 * Entity action that opens the Configure sidebar for a customer tree item.
 *
 * It delegates to `CustomerConfigureContext.openForCustomer()` which handles
 * the "only one sidebar at a time" guarantee: if the sidebar is already open
 * for a different customer, the context closes the old one and opens a new
 * one immediately, so the panel appears to swap rather than stack.
 */
export class CustomerConfigureEntityAction extends UmbEntityActionBase<never> {
  #configureContext?: typeof CUSTOMER_CONFIGURE_CONTEXT.TYPE;

  constructor(host: UmbControllerHostElement, args: UmbEntityActionArgs<never>) {
    super(host, args);

    // Consume the shared context that lives at the section / tree root level.
    this.consumeContext(CUSTOMER_CONFIGURE_CONTEXT, (ctx) => {
      this.#configureContext = ctx;
    });
  }

  override async execute(): Promise<void> {
    if (!this.args.unique) {
      throw new Error('CustomerConfigureEntityAction: unique is not set.');
    }

    if (!this.#configureContext) {
      throw new Error(
        'CustomerConfigureEntityAction: CustomerConfigureContext not found. ' +
          'Make sure CustomerConfigureContext is provided at the section or tree-root level.',
      );
    }

    // The customerName could come from a repository lookup; for simplicity we
    // fall back to the unique here. Replace with a real lookup if needed.
    const customerName = `Customer ${this.args.unique}`;

    await this.#configureContext.openForCustomer(this.args.unique, customerName);
  }
}

// Named `api` export — the extension registry instantiates it via this name.
export { CustomerConfigureEntityAction as api };
