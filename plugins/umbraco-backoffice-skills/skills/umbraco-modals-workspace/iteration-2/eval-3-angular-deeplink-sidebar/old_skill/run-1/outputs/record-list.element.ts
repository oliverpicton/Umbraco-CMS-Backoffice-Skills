import { css, html, LitElement, customElement, state } from '@umbraco-cms/backoffice/external/lit';
import { UmbTextStyles } from '@umbraco-cms/backoffice/style';
import { UmbElementMixin } from '@umbraco-cms/backoffice/element-api';
import { UmbModalRouteRegistrationController } from '@umbraco-cms/backoffice/router';
import type { UmbModalRouteBuilder } from '@umbraco-cms/backoffice/router';
import { RECORD_SIDEBAR_MODAL } from './record-sidebar-modal-token.js';

/**
 * RecordListElement — the host that owns the route registration.
 *
 * Place this element anywhere inside a section view, dashboard, or workspace
 * view.  It registers the sidebar modal against the router so that the URL
 *
 *   /umbraco/section/whatever/details/42
 *
 * opens the sidebar already showing record 42.  The "details/:id" path suffix
 * is composed from:
 *   • addAdditionalPath('details/:id')  — defines the named :id segment
 *
 * The router calls onSetup with the matched params object; we pull out
 * params.id and forward it as the modal data.  The routeBuilder callback
 * gives us a function we can call with { id: '42' } to get the full URL,
 * which is used for the deep-link anchor tags in the list.
 *
 * Because this element owns the controller, the modal registration is active
 * for the entire lifetime of this element in the DOM.  Navigating directly to
 * the deep-link URL will trigger the modal immediately on page load.
 */
@customElement('my-record-list')
export class MyRecordListElement extends UmbElementMixin(LitElement) {
  /** Reactive route-builder function supplied by the controller. */
  @state()
  private _routeBuilder?: UmbModalRouteBuilder;

  // Pretend records — replace with a real repository call.
  readonly #records = [
    { id: '1', name: 'Alpha record' },
    { id: '2', name: 'Beta record' },
    { id: '42', name: 'The answer record' },
  ];

  constructor() {
    super();

    new UmbModalRouteRegistrationController(this, RECORD_SIDEBAR_MODAL)
      // "details/:id" means the URL segment after the modal segment will be
      // "details/<id-value>", e.g.:
      //   …/modal/my-record-sidebar-modal/details/42/
      .addAdditionalPath('details/:id')

      // onSetup is called every time the route is matched.
      // params contains the named segments from addAdditionalPath.
      .onSetup((params) => {
        const id = params['id'];

        // Return false to reject opening the modal (e.g. bad ID).
        if (!id) return false;

        // The object returned here becomes `this.data` inside the modal element.
        return {
          data: { recordId: id },
          value: {},
        };
      })

      // observeRouteBuilder fires whenever the registered path is ready.
      // Store the builder so we can generate deep-link hrefs in render().
      .observeRouteBuilder((routeBuilder) => {
        this._routeBuilder = routeBuilder;
      });
  }

  override render() {
    return html`
      <uui-box headline="Records">
        <ul>
          ${this.#records.map(
            (record) => html`
              <li>
                <a href=${this._routeBuilder?.({ id: record.id }) ?? '#'}>
                  ${record.name} (ID: ${record.id})
                </a>
              </li>
            `,
          )}
        </ul>

        <p>
          You can also paste a deep-link URL directly into a chat or browser, e.g.:<br />
          <code>/umbraco/section/content/dashboard/my-view/modal/my-record-sidebar-modal/details/42/</code>
        </p>
      </uui-box>
    `;
  }

  static override styles = [
    UmbTextStyles,
    css`
      :host {
        display: block;
        padding: var(--uui-size-layout-1);
      }

      ul {
        list-style: none;
        padding: 0;
      }

      li {
        margin-bottom: var(--uui-size-space-3);
      }

      a {
        color: var(--uui-color-interactive);
        text-decoration: none;
      }

      a:hover {
        text-decoration: underline;
      }

      code {
        font-size: 0.85em;
        background: var(--uui-color-surface-alt);
        padding: 2px 6px;
        border-radius: 3px;
      }
    `,
  ];
}

export default MyRecordListElement;

declare global {
  interface HTMLElementTagNameMap {
    'my-record-list': MyRecordListElement;
  }
}
