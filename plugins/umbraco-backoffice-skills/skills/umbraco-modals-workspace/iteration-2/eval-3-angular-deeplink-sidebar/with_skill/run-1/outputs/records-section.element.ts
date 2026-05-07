import { html, customElement, state } from '@umbraco-cms/backoffice/external/lit';
import { UmbLitElement } from '@umbraco-cms/backoffice/lit-element';
import { UmbModalRouteRegistrationController } from '@umbraco-cms/backoffice/router';
import { RECORD_DETAILS_MODAL_TOKEN } from './record-details-modal-token.js';

// Fake data representing the records listed in this section view.
const RECORDS = [
  { id: '42', name: 'Alpha Campaign' },
  { id: '43', name: 'Beta Campaign' },
  { id: '44', name: 'Gamma Campaign' },
];

/**
 * Section view / dashboard element that hosts the route registration.
 *
 * URL pattern produced by the controller:
 *   /umbraco/section/whatever/details/:id
 *                                      ^^^
 *                         URL segment added via addAdditionalPath
 *
 * Pasting that URL into a browser tab (or a chat channel) opens this section
 * and immediately slides in the sidebar for the matching record — exactly the
 * deep-link behaviour that $routeProvider + a sidebar directive gave you in
 * the old AngularJS backoffice.
 */
@customElement('my-records-section')
export class MyRecordsSectionElement extends UmbLitElement {
  /**
   * Stored so the template can render <a href> deep-links for each row.
   * The router populates this via observeRouteBuilder.
   */
  @state()
  private _routeBuilder?: (params: { id: string }) => string;

  constructor() {
    super();

    new UmbModalRouteRegistrationController(this, RECORD_DETAILS_MODAL_TOKEN)
      // ':id' becomes a named URL segment — the router matches it and passes
      // the captured value into onSetup as params.id.
      .addAdditionalPath(':id')

      // onSetup runs each time the URL matches.
      // Map URL params → modal data here.  Return false to abort (e.g. when
      // the id is not a known record and you want to redirect instead).
      .onSetup((params) => {
        const id = params['id'] as string;

        if (!id) {
          return false; // reject — do not open the modal
        }

        return {
          data: { id },
          // value is undefined for a read-only viewer
        };
      })

      // observeRouteBuilder fires whenever the controller has computed the
      // base URL for this modal registration.  Store the builder so the
      // template can generate per-row hrefs without string concatenation.
      .observeRouteBuilder((builder) => {
        this._routeBuilder = builder as (params: { id: string }) => string;
        this.requestUpdate(); // trigger re-render once builder is available
      });
  }

  override render() {
    return html`
      <umb-body-layout headline="Records">
        <uui-box headline="Record list">
          <p>
            Each row is an <code>&lt;a&gt;</code> whose <code>href</code> is built
            by the route builder.  Clicking opens the sidebar; the URL updates so
            the link is shareable.
          </p>
          <uui-table>
            <uui-table-head>
              <uui-table-head-cell>ID</uui-table-head-cell>
              <uui-table-head-cell>Name</uui-table-head-cell>
              <uui-table-head-cell></uui-table-head-cell>
            </uui-table-head>
            ${RECORDS.map((r) => this.#renderRow(r))}
          </uui-table>
        </uui-box>
      </umb-body-layout>
    `;
  }

  #renderRow(record: { id: string; name: string }) {
    // _routeBuilder may be undefined on the very first render (before the
    // controller has resolved the base path).  Fall back to '#' in that case.
    const href = this._routeBuilder?.({ id: record.id }) ?? '#';

    return html`
      <uui-table-row>
        <uui-table-cell>${record.id}</uui-table-cell>
        <uui-table-cell>${record.name}</uui-table-cell>
        <uui-table-cell>
          <!--
            Use a plain <a> so the URL is real and copy-pasteable.
            The router intercepts the navigation; no click handler needed.
          -->
          <a href=${href}>
            <uui-button look="secondary" label="View details">
              View details
            </uui-button>
          </a>
        </uui-table-cell>
      </uui-table-row>
    `;
  }
}

export default MyRecordsSectionElement;

declare global {
  interface HTMLElementTagNameMap {
    'my-records-section': MyRecordsSectionElement;
  }
}
