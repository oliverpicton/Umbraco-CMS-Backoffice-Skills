import { css, customElement, html, state } from '@umbraco-cms/backoffice/external/lit';
import { UmbLitElement } from '@umbraco-cms/backoffice/lit-element';
import { UmbTextStyles } from '@umbraco-cms/backoffice/style';
import { umbConfirmModal } from '@umbraco-cms/backoffice/modal';
import type { UUIButtonState } from '@umbraco-cms/backoffice/external/uui';

/**
 * A simple dashboard with a Delete button guarded by Umbraco's built-in confirm dialog.
 *
 * The "popup" the user asked for is umbConfirmModal — the standard Umbraco confirm dialog.
 * No custom token, element, or manifest is needed for Yes/No confirmation.
 *
 * Usage:
 *   - User clicks Delete.
 *   - umbConfirmModal opens the built-in dialog (headline, body, danger colour).
 *   - Clicking "Yes, delete" resolves the promise → delete runs.
 *   - Clicking "Cancel" or the X rejects → .catch(() => undefined) turns the
 *     rejection into undefined and the early-return guard skips the delete.
 */
@customElement('my-records-dashboard')
export class MyRecordsDashboardElement extends UmbLitElement {
	// The ID of the record this dashboard manages — replace with real data binding.
	private readonly _recordId = 'example-record-id';

	@state()
	private _deleteState: UUIButtonState = undefined;

	async #handleDeleteClick() {
		// umbConfirmModal returns a Promise<undefined>.
		// It resolves when the user clicks the confirm button.
		// It rejects when the user clicks Cancel or closes the dialog.
		// Chaining .catch(() => undefined) converts rejection into undefined so we
		// can use a single null-check to decide whether to proceed.
		const confirmed = await umbConfirmModal(this, {
			headline: 'Delete record',
			content: 'Are you sure you want to delete this record? This cannot be undone.',
			color: 'danger',
			confirmLabel: 'Yes, delete',
			cancelLabel: 'Cancel',
		}).then(
			() => true,
			() => false,
		);

		if (!confirmed) {
			// User cancelled — do nothing.
			return;
		}

		// User confirmed — run the destructive action.
		this._deleteState = 'waiting';
		try {
			await this.#deleteRecord(this._recordId);
			this._deleteState = 'success';
		} catch {
			this._deleteState = 'failed';
		}
	}

	/**
	 * Replace this with a call to your actual repository or API service.
	 * e.g. const { error } = await this.#myRepo.delete(id);
	 */
	async #deleteRecord(id: string): Promise<void> {
		// TODO (caller): replace with real repository call:
		// const { error } = await this.#myRepo.delete(id);
		// if (error) throw error;
		console.log('Deleting record', id);
	}

	override render() {
		return html`
			<uui-box headline="Manage Record">
				<p>Click the button below to delete this record.</p>
				<uui-button
					type="button"
					look="primary"
					color="danger"
					label="Delete record"
					.state=${this._deleteState}
					@click=${this.#handleDeleteClick}>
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

export default MyRecordsDashboardElement;

declare global {
	interface HTMLElementTagNameMap {
		'my-records-dashboard': MyRecordsDashboardElement;
	}
}
