import { html, customElement, css } from '@umbraco-cms/backoffice/external/lit';
import { UmbLitElement } from '@umbraco-cms/backoffice/lit-element';
import { umbConfirmModal } from '@umbraco-cms/backoffice/modal';

/**
 * Example dashboard element with a delete button guarded by a confirm dialog.
 *
 * umbConfirmModal is the standard Umbraco backoffice convenience function for
 * "Are you sure?" prompts. It returns a Promise that:
 *   - resolves  (void) when the user clicks the confirm button
 *   - rejects   when the user clicks Cancel / closes the dialog
 *
 * You do NOT need to register a modal extension or define a token —
 * UMB_CONFIRM_MODAL is built into the backoffice.
 */
@customElement('my-delete-dashboard')
export class MyDeleteDashboardElement extends UmbLitElement {

	async #onDeleteClick() {
		// 1. Show the confirm dialog and wait for the user's choice.
		//    If the user clicks "Delete" the promise resolves and we continue.
		//    If the user clicks "Cancel" (or presses Escape) the promise rejects
		//    and we jump to the catch block and do nothing.
		try {
			await umbConfirmModal(this, {
				headline: 'Delete record',
				content: 'Are you sure? This action cannot be undone.',
				color: 'danger',       // makes the confirm button red — appropriate for destructive actions
				confirmLabel: 'Yes, delete',
			});
		} catch {
			// User cancelled — do nothing.
			return;
		}

		// 2. User clicked "Yes, delete" — perform the actual deletion here.
		await this.#deleteRecord();
	}

	async #deleteRecord() {
		// Replace with your real repository or API call.
		// Example using a hypothetical repository:
		//
		//   const { error } = await this._repository.delete(this._recordUnique);
		//   if (error) { ... handle error ... }
		//
		console.log('Record deleted!');
	}

	override render() {
		return html`
			<uui-box headline="My Dashboard">
				<p>Click the button below to delete the current record.</p>
				<uui-button
					look="primary"
					color="danger"
					label="Delete record"
					@click=${this.#onDeleteClick}>
					Delete record
				</uui-button>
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

export default MyDeleteDashboardElement;

declare global {
	interface HTMLElementTagNameMap {
		'my-delete-dashboard': MyDeleteDashboardElement;
	}
}
