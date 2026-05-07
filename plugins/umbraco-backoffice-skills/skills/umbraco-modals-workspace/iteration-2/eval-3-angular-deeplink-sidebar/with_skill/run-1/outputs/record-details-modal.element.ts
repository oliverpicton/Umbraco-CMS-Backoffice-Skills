import { html, customElement } from '@umbraco-cms/backoffice/external/lit';
import { UmbModalBaseElement } from '@umbraco-cms/backoffice/modal';
import type { RecordDetailsModalData, RecordDetailsModalValue } from './record-details-modal-token.js';

/**
 * Sidebar modal for displaying a record.
 *
 * Opened by the router when the URL contains the /details/:id segment.
 * The id is passed in via `this.data.id` — it does not fetch its own data;
 * that responsibility belongs to a repository called from a parent element or
 * a context that this element consumes.
 *
 * Close button calls `_rejectModal()`.  When the modal was opened by a route,
 * rejecting it strips the modal segment from the URL so the address bar stays
 * clean and the back-button works as expected.
 */
@customElement('my-record-details-modal')
export class MyRecordDetailsModalElement extends UmbModalBaseElement<
  RecordDetailsModalData,
  RecordDetailsModalValue
> {
  override render() {
    const id = this.data?.id ?? '—';

    return html`
      <umb-body-layout headline="Record ${id}">
        <uui-box>
          <p>Showing details for record <strong>${id}</strong>.</p>
          <p>
            Replace this placeholder with your actual record view — wire up a
            repository, consume a context, or pass richer data via the token's
            <code>Data</code> interface.
          </p>
        </uui-box>

        <div slot="actions">
          <!--
            _rejectModal() closes the sidebar.
            When opened via a route it also removes the modal URL segment,
            keeping the browser history and address bar consistent.
          -->
          <uui-button look="secondary" @click=${() => this._rejectModal()}>
            Close
          </uui-button>
        </div>
      </umb-body-layout>
    `;
  }
}

export default MyRecordDetailsModalElement;

declare global {
  interface HTMLElementTagNameMap {
    'my-record-details-modal': MyRecordDetailsModalElement;
  }
}
