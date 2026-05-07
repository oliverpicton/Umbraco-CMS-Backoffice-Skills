import { css, html, customElement, state } from '@umbraco-cms/backoffice/external/lit';
import { UmbLitElement } from '@umbraco-cms/backoffice/lit-element';
import { umbConfirmModal } from '@umbraco-cms/backoffice/modal';

/**
 * A dashboard element that demonstrates a delete button guarded by the
 * built-in Umbraco confirm dialog.  The confirm dialog is a centred dialog
 * (not a sidebar) with configurable headline, body text, and button colours.
 */
@customElement('my-delete-dashboard')
export class MyDeleteDashboardElement extends UmbLitElement {

	@state()
	private _statusMessage = '';

	async #onDeleteClick() {
		// umbConfirmModal opens the built-in Umb.Modal.Confirm dialog.
		// The returned promise resolves (void) when the user clicks the confirm
		// button and rejects when they click cancel or close the dialog.
		await umbConfirmModal(this, {
			headline: 'Delete record',
			content: 'Are you sure you want to delete this record? This action cannot be undone.',
			color: 'danger',
			confirmLabel: 'Yes, delete',
			cancelLabel: 'No, cancel',
		}).then(() => {
			// User clicked "Yes, delete" — perform the actual delete here.
			this._statusMessage = 'Record deleted.';
			this.#performDelete();
		}).catch(() => {
			// User clicked "No, cancel" or closed the dialog — do nothing.
			this._statusMessage = 'Delete cancelled.';
		});
	}

	#performDelete() {
		// Replace with your actual delete logic, e.g. a repository call:
		// await this._myRepository.delete(this._recordUnique);
		console.log('Deleting record...');
	}

	override render() {
		return html`
			<uui-box headline="My Dashboard">
				<p>Click the button below to delete the record.</p>

				<uui-button
					look="primary"
					color="danger"
					label="Delete record"
					@click=${this.#onDeleteClick}>
					Delete record
				</uui-button>

				${this._statusMessage
					? html`<p id="status">${this._statusMessage}</p>`
					: ''}
			</uui-box>
		`;
	}

	static override styles = [
		css`
			:host {
				display: block;
				padding: var(--uui-size-layout-1);
			}

			#status {
				margin-top: var(--uui-size-4);
				font-style: italic;
			}
		`,
	];
}

export default MyDeleteDashboardElement;

declare global {
	interface HTMLElementTagNameMap {
		'my-delete-dashboard': MyDeleteDashboardElement;
	}
}
