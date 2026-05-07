import { css, html, customElement, state } from '@umbraco-cms/backoffice/external/lit';
import { UmbTextStyles } from '@umbraco-cms/backoffice/style';
import { UmbModalBaseElement } from '@umbraco-cms/backoffice/modal';
import type { RecordSidebarModalData, RecordSidebarModalValue } from './record-sidebar-modal-token.js';

/**
 * The sidebar modal element.
 *
 * It extends UmbModalBaseElement which wires up `this.modalContext` automatically.
 * The element is rendered inside the sidebar shell that Umbraco provides; you do
 * not need to draw the sidebar chrome yourself.
 *
 * `this.modalContext.data` carries the data that was returned from `onSetup` in
 * the route registration controller (see the host element).
 */
@customElement('my-record-sidebar-modal')
export class MyRecordSidebarModalElement extends UmbModalBaseElement<
  RecordSidebarModalData,
  RecordSidebarModalValue
> {
  /** Reactive copy of the record ID so Lit re-renders when it changes. */
  @state()
  private _recordId?: string;

  override connectedCallback(): void {
    super.connectedCallback();
    // `this.data` is a shorthand getter provided by UmbModalBaseElement that
    // reads from `this.modalContext.data`.
    this._recordId = this.data?.recordId;
  }

  /** Close without submitting a value — equivalent to clicking the backdrop. */
  #handleClose() {
    this.modalContext?.reject();
  }

  override render() {
    return html`
      <umb-body-layout .headline=${'Record ' + (this._recordId ?? '')}>
        <uui-box>
          <p>Showing details for record ID: <strong>${this._recordId}</strong></p>

          <!--
            Replace the placeholder below with your actual record content.
            You can fetch the record inside connectedCallback or with consumeContext,
            using this._recordId as the key.
          -->
          <p><em>Record content goes here.</em></p>
        </uui-box>

        <!-- Slot "actions" maps to the footer action bar inside umb-body-layout -->
        <div slot="actions">
          <uui-button
            label="Close"
            look="secondary"
            @click=${this.#handleClose}>
            Close
          </uui-button>
        </div>
      </umb-body-layout>
    `;
  }

  static override styles = [
    UmbTextStyles,
    css`
      :host {
        display: block;
      }
    `,
  ];
}

export default MyRecordSidebarModalElement;

declare global {
  interface HTMLElementTagNameMap {
    'my-record-sidebar-modal': MyRecordSidebarModalElement;
  }
}
