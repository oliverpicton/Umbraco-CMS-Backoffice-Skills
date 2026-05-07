import { css, customElement, html, state } from '@umbraco-cms/backoffice/external/lit';
import { umbConfirmModal } from '@umbraco-cms/backoffice/modal';
import { UmbLitElement } from '@umbraco-cms/backoffice/lit-element';
import { UmbTextStyles } from '@umbraco-cms/backoffice/style';
import type { UUIButtonState } from '@umbraco-cms/backoffice/external/uui';

/**
 * Dashboard element with a delete button that shows a confirm dialog before proceeding.
 *
 * Drop into Client/src/ and register via umbraco-package.json (see my-delete-dashboard.manifest.ts).
 *
 * The pattern:
 *  - Call `umbConfirmModal(this, { ... })` — it returns a Promise that resolves if the user
 *    clicks the confirm button, or rejects (throws) if they click cancel / close the dialog.
 *  - Wrap the await in try/catch (or use .catch(() => undefined)) so a cancel does not
 *    propagate as an unhandled rejection.
 */
@customElement('my-delete-dashboard')
export class MyDeleteDashboardElement extends UmbLitElement {
	/** Tracks the visual state of the delete button (undefined | 'waiting' | 'success' | 'failed'). */
	@state()
	private _buttonState: UUIButtonState = undefined;

	/**
	 * Called when the delete button is clicked.
	 * Opens the built-in Umbraco confirm dialog and only proceeds with deletion
	 * if the user clicks the confirm ("Yes, delete") button.
	 */
	private async _onDeleteClick() {
		// umbConfirmModal resolves if the user confirms, rejects if they cancel.
		// The rejection is intentional and is handled by the catch below — it means "user said no".
		const confirmed = await umbConfirmModal(this, {
			headline: 'Delete record',
			content: 'Are you sure you want to delete this record? This action cannot be undone.',
			color: 'danger',
			confirmLabel: 'Yes, delete',
			cancelLabel: 'Cancel',
		}).catch(() => false as const);

		// umbConfirmModal resolves with `undefined` on confirm, or `false` (our catch value) on cancel.
		// Any falsy value here means the user cancelled.
		if (confirmed === false) {
			return;
		}

		await this._deleteRecord();
	}

	/**
	 * Perform the actual deletion.
	 * Replace the body of this method with your real API / repository call.
	 */
	private async _deleteRecord() {
		this._buttonState = 'waiting';

		try {
			// Replace this with your real delete call, e.g.:
			//   const { error } = await myRepository.delete(this._recordId);
			//   if (error) throw error;
			await new Promise<void>((resolve) => setTimeout(resolve, 600)); // simulated async work

			this._buttonState = 'success';
		} catch {
			this._buttonState = 'failed';
		}
	}

	override render() {
		return html`
			<uui-box headline="Manage record">
				<p>Use the button below to permanently delete this record.</p>
				<uui-button
					type="button"
					look="primary"
					color="danger"
					label="Delete record"
					.state=${this._buttonState}
					@click=${this._onDeleteClick}>
					Delete record
				</uui-button>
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
		`,
	];
}

export default MyDeleteDashboardElement;

declare global {
	interface HTMLElementTagNameMap {
		'my-delete-dashboard': MyDeleteDashboardElement;
	}
}
