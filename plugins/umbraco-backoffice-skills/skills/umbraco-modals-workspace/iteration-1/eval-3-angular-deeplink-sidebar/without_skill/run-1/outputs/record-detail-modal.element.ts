import type { RecordDetailModalData, RecordDetailModalValue } from './record-detail-modal.token.js';
import { css, customElement, html, state } from '@umbraco-cms/backoffice/external/lit';
import { UmbModalBaseElement } from '@umbraco-cms/backoffice/modal';

/**
 * The sidebar view rendered inside the modal container.
 *
 * `UmbModalBaseElement` wires up `this.modalContext`, `this.data`, and
 * `this.value` automatically via the `@property` decorators defined in
 * the base class.  The element is referenced by the `ManifestModal` in
 * manifests.ts through a lazy `js` import so it is only loaded when the
 * modal is actually opened.
 *
 * Calling `this._rejectModal()` (inherited from UmbModalBaseElement)
 * triggers `modalContext.reject()`.  Because this modal was opened via a
 * route registration, the context removes the modal path segment from the
 * browser URL, which in turn causes the router to close the sidebar —
 * exactly the same mechanism the Close (×) button on every built-in
 * Umbraco sidebar uses.
 */
@customElement('my-record-detail-modal')
export class MyRecordDetailModalElement extends UmbModalBaseElement<
	RecordDetailModalData,
	RecordDetailModalValue
> {
	/**
	 * Mirror the data property into a reactive state property so that Lit
	 * re-renders when data changes (data itself is frozen by UmbModalContext).
	 */
	@state()
	private _recordId: string | undefined;

	override connectedCallback(): void {
		super.connectedCallback();
		this._recordId = this.data?.recordId;
	}

	#handleClose() {
		// _rejectModal navigates the URL back, which closes the sidebar.
		this._rejectModal();
	}

	override render() {
		return html`
			<umb-workspace-editor headline="Record #${this._recordId ?? '…'}">
				<div id="sidebar-content">
					<uui-box headline="Record details">
						<p>
							You are viewing record
							<strong>${this._recordId}</strong>.
						</p>
						<p>
							Replace the content below with your actual record data.
							The <code>recordId</code> was extracted from the deep-link URL
							and passed to this modal via <code>this.data.recordId</code>.
						</p>
					</uui-box>
				</div>

				<div slot="actions">
					<uui-button
						look="secondary"
						label="Close"
						@click=${this.#handleClose}>
						Close
					</uui-button>
				</div>
			</umb-workspace-editor>
		`;
	}

	static override styles = [
		css`
			:host {
				display: flex;
				flex-direction: column;
				height: 100%;
				box-sizing: border-box;
			}

			#sidebar-content {
				padding: var(--uui-size-layout-1);
				flex: 1;
				overflow-y: auto;
			}
		`,
	];
}

export default MyRecordDetailModalElement;

declare global {
	interface HTMLElementTagNameMap {
		'my-record-detail-modal': MyRecordDetailModalElement;
	}
}
