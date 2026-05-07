import { html, customElement } from '@umbraco-cms/backoffice/external/lit';
import { UmbLitElement } from '@umbraco-cms/backoffice/lit-element';
import { CustomerConfigureContext } from './customer-configure.context.js';

/**
 * Section element (or tree root element) that provides the
 * `CustomerConfigureContext` so all entity actions can consume it.
 *
 * Place this element at the top of your customer section / tree.
 * The context lives for the lifetime of the section, meaning only one
 * Configure sidebar is ever open at a time, regardless of which tree item
 * triggered it.
 *
 * Swap `<my-customer-tree>` below for your real tree element.
 */
@customElement('my-customer-section')
export class MyCustomerSectionElement extends UmbLitElement {
  // Instantiate the context once and provide it to all descendants.
  #configureContext = new CustomerConfigureContext(this);

  override render() {
    return html`
      <!-- your customer tree or section view goes here -->
      <my-customer-tree></my-customer-tree>
    `;
  }
}

export default MyCustomerSectionElement;

declare global {
  interface HTMLElementTagNameMap {
    'my-customer-section': MyCustomerSectionElement;
  }
}
