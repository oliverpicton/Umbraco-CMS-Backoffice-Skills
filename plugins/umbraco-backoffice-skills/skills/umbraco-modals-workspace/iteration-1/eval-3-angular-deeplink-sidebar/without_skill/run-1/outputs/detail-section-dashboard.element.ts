import { RECORD_DETAIL_MODAL } from './record-detail-modal.token.js';
import { css, customElement, html, state } from '@umbraco-cms/backoffice/external/lit';
import { UmbLitElement } from '@umbraco-cms/backoffice/lit-element';
import { UmbModalRouteRegistrationController, type UmbModalRouteBuilder } from '@umbraco-cms/backoffice/router';

/**
 * Dashboard element that lives inside the section and acts as the host for
 * the route-bound sidebar modal.
 *
 * HOW THE DEEP-LINK WORKS
 * ========================
 * Umbraco's router builds a URL that looks like:
 *
 *   /umbraco/section/my-section/my-dashboard/modal/my.package.modal.recordDetail/:recordId/
 *
 * When someone pastes that URL into a chat channel and the recipient opens
 * it, the router matches the modal path segment, calls `onSetup` with the
 * extracted params, and opens this sidebar before the user clicks anything.
 *
 * The `observeRouteBuilder` callback gives back a builder function so that
 * components in this element (e.g. table rows, tree items) can generate the
 * correct URL for each record without hard-coding paths.
 *
 * REGISTRATION STEPS
 * ==================
 * 1. Instantiate UmbModalRouteRegistrationController with `this` (the host)
 *    and the modal token.
 * 2. Call `.addAdditionalPath(':recordId')` — the colon prefix makes
 *    `recordId` a named URL parameter.
 * 3. Call `.onSetup(params => …)` — receives the parsed params object and
 *    must return `{ data: { recordId } }` (or `false` to abort opening).
 * 4. Call `.observeRouteBuilder(builder => …)` — stores the builder so links
 *    in the template can call `builder({ recordId: '42' })` to get the URL.
 */
@customElement('my-detail-section-dashboard')
export class MyDetailSectionDashboardElement extends UmbLitElement {
	/**
	 * Reactive state that holds the URL builder once the route is registered.
	 * Until registration completes it is undefined and we hide the record list.
	 */
	@state()
	private _routeBuilder: UmbModalRouteBuilder | undefined;

	/**
	 * Simulated record list — replace with a real repository call.
	 */
	private readonly _records = [
		{ id: '1', name: 'Alpha record' },
		{ id: '42', name: 'Beta record' },
		{ id: '99', name: 'Gamma record' },
	];

	constructor() {
		super();

		/*
		 * Register the modal route.
		 *
		 * UmbModalRouteRegistrationController consumes UMB_ROUTE_CONTEXT from
		 * the nearest ancestor that provides it (the section / workspace
		 * router).  Registration happens automatically on construction and is
		 * cleaned up when this element is disconnected from the DOM.
		 */
		new UmbModalRouteRegistrationController(this, RECORD_DETAIL_MODAL)
			// ':recordId' becomes a named URL segment.
			// The full modal path will be:
			//   …/modal/my.package.modal.recordDetail/:recordId/
			.addAdditionalPath(':recordId')

			// onSetup is called by the router when the URL matches.
			// `params` contains the parsed URL parameters — here `params.recordId`
			// is the string value captured from the URL segment.
			// Return `false` to prevent the modal from opening (e.g. record not found).
			.onSetup((params) => {
				const recordId = params['recordId'];
				if (!recordId) return false;

				return {
					// `data` is passed to the modal element as `this.data`.
					data: { recordId },
				};
			})

			// observeRouteBuilder fires once the route is live in the router.
			// Store the builder so the template can create typed deep-link hrefs.
			.observeRouteBuilder((routeBuilder) => {
				this._routeBuilder = routeBuilder;
			});
	}

	/**
	 * Generates the full deep-link URL for a given record id.
	 * Pasting this URL opens the sidebar pre-loaded with that record.
	 */
	#linkForRecord(recordId: string): string | undefined {
		if (!this._routeBuilder) return undefined;
		// The builder returns the path up to (and including) the modal segment.
		// We append the concrete recordId value as the additional path segment.
		return this._routeBuilder({ recordId });
	}

	override render() {
		return html`
			<uui-box headline="Records">
				${this._routeBuilder
					? html`
						<uui-table>
							<uui-table-head>
								<uui-table-head-cell>Name</uui-table-head-cell>
								<uui-table-head-cell>Deep-link</uui-table-head-cell>
							</uui-table-head>
							${this._records.map(
								(record) => html`
									<uui-table-row>
										<uui-table-cell>${record.name}</uui-table-cell>
										<uui-table-cell>
											<uui-button
												look="secondary"
												href=${this.#linkForRecord(record.id) ?? ''}
												label="Open record ${record.id}">
												Open sidebar
											</uui-button>
										</uui-table-cell>
									</uui-table-row>
								`,
							)}
						</uui-table>
					`
					: html`<uui-loader></uui-loader>`}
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

export default MyDetailSectionDashboardElement;

declare global {
	interface HTMLElementTagNameMap {
		'my-detail-section-dashboard': MyDetailSectionDashboardElement;
	}
}
