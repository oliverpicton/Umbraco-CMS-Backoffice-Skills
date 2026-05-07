import type { EditSettingsModalData, EditSettingsModalValue } from './edit-settings-modal.token.js';
import { css, html, customElement } from '@umbraco-cms/backoffice/external/lit';
import { UmbTextStyles } from '@umbraco-cms/backoffice/style';
import { UmbModalBaseElement } from '@umbraco-cms/backoffice/modal';

/**
 * Modal element for the Edit Settings dialog.
 *
 * The element reads its initial field values from `this.data` (passed in by the
 * caller via umbOpenModal's `data` option).  When the user clicks Save the
 * native form submission path validates the inputs and then calls
 * `_submitModal()`, which resolves the promise the caller is awaiting with the
 * current modal value.
 *
 * Value is kept in sync with the modal context via `updateValue()` so the
 * context always holds the latest state before submit.
 */
@customElement('my-edit-settings-modal')
export class MyEditSettingsModalElement extends UmbModalBaseElement<
	EditSettingsModalData,
	EditSettingsModalValue
> {
	// Called by the native <form @submit> handler — validates first, then commits.
	#onSubmit(event: SubmitEvent) {
		event.preventDefault();

		const form = event.target as HTMLFormElement;
		if (!form.checkValidity()) return;

		const formData = new FormData(form);

		this.updateValue({
			name: formData.get('name') as string,
			description: formData.get('description') as string,
			enabled: formData.has('enabled'),
		});

		this._submitModal();
	}

	#onCancel() {
		this._rejectModal();
	}

	override render() {
		return html`
			<uui-dialog-layout headline="Edit Settings">
				<uui-form>
					<form id="editSettingsForm" @submit=${this.#onSubmit}>
						<uui-form-layout-item>
							<uui-label id="nameLabel" for="name" slot="label" required>Name</uui-label>
							<uui-input
								id="name"
								name="name"
								type="text"
								label="Name"
								.value=${this.data?.currentName ?? ''}
								required
								autocomplete="off"></uui-input>
						</uui-form-layout-item>

						<uui-form-layout-item>
							<uui-label id="descriptionLabel" for="description" slot="label">Description</uui-label>
							<uui-textarea
								id="description"
								name="description"
								label="Description"
								.value=${this.data?.currentDescription ?? ''}></uui-textarea>
						</uui-form-layout-item>

						<uui-form-layout-item>
							<uui-label id="enabledLabel" for="enabled" slot="label">Enabled</uui-label>
							<uui-toggle
								id="enabled"
								name="enabled"
								label="Enabled"
								?checked=${this.data?.currentEnabled ?? false}></uui-toggle>
						</uui-form-layout-item>
					</form>
				</uui-form>

				<uui-button
					slot="actions"
					label="Cancel"
					@click=${this.#onCancel}></uui-button>

				<uui-button
					slot="actions"
					form="editSettingsForm"
					type="submit"
					look="primary"
					color="positive"
					label="Save"></uui-button>
			</uui-dialog-layout>
		`;
	}

	static override styles = [
		UmbTextStyles,
		css`
			uui-input,
			uui-textarea {
				width: 100%;
			}

			uui-form-layout-item {
				margin-bottom: var(--uui-size-space-4, 12px);
			}
		`,
	];
}

export default MyEditSettingsModalElement;

declare global {
	interface HTMLElementTagNameMap {
		'my-edit-settings-modal': MyEditSettingsModalElement;
	}
}
