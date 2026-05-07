import { html, customElement, state, css } from '@umbraco-cms/backoffice/external/lit';
import { UmbLitElement } from '@umbraco-cms/backoffice/lit-element';
import { UmbModalRouteRegistrationController } from '@umbraco-cms/backoffice/router';
import { RECORD_DETAILS_MODAL_TOKEN } from './record-details-modal-token.js';

/**
 * Example dashboard / section view that hosts the routed modal registration.
 *
 * UmbModalRouteRegistrationController watches the current URL. When the URL
 * contains the modal segment with a matching id, the sidebar opens
 * automatically — no programmatic trigger needed.
 *
 * The component also exposes _buildDetailsLink() so you can render plain
 * <a href="..."> anchors that deep-link to specific records. Those links
 * can be pasted into a chat channel and will open the sidebar on arrival.
 *
 * URL shape when record id is "42":
 *   /umbraco/section/<section>/dashboard/<pathname>/modal/MyApp.Modal.RecordDetails/details/42/
 */
@customElement('my-app-record-list')
export class RecordListElement extends UmbLitElement {
  @state()
  private _routeBuilder?: (params: { id: string }) => string;

  // Hard-coded sample rows — replace with real data loaded from a repository.
  readonly #records = [
    { id: '42', label: 'Alpha record' },
    { id: '99', label: 'Beta record' },
    { id: '7',  label: 'Gamma record' },
  ];

  constructor() {
    super();

    new UmbModalRouteRegistrationController(this, RECORD_DETAILS_MODAL_TOKEN)
      // :id is the route parameter — matches any string in that URL segment.
      .addAdditionalPath('details/:id')
      .onSetup((params) => {
        // params.id is the value from the URL, e.g. "42" for .../details/42/
        const recordId = params.id ?? '';
        return {
          data: { recordId },
          value: {},
        };
      })
      .observeRouteBuilder((routeBuilder) => {
        // routeBuilder is a function that accepts the params object and
        // returns the full absolute URL to the modal route.
        this._routeBuilder = routeBuilder as (params: { id: string }) => string;
      });
  }

  #detailsLink(id: string): string {
    return this._routeBuilder?.({ id }) ?? '#';
  }

  override render() {
    return html`
      <uui-box headline="Records">
        <uui-table>
          <uui-table-head>
            <uui-table-head-cell>ID</uui-table-head-cell>
            <uui-table-head-cell>Label</uui-table-head-cell>
            <uui-table-head-cell>Action</uui-table-head-cell>
          </uui-table-head>

          ${this.#records.map(
            (record) => html`
              <uui-table-row>
                <uui-table-cell>${record.id}</uui-table-cell>
                <uui-table-cell>${record.label}</uui-table-cell>
                <uui-table-cell>
                  <a href=${this.#detailsLink(record.id)}>
                    Open details
                  </a>
                </uui-table-cell>
              </uui-table-row>
            `,
          )}
        </uui-table>
      </uui-box>
    `;
  }

  static override styles = [
    css`
      :host {
        display: block;
        padding: var(--uui-size-layout-1);
      }
    `,
  ];
}

export default RecordListElement;

declare global {
  interface HTMLElementTagNameMap {
    'my-app-record-list': RecordListElement;
  }
}
