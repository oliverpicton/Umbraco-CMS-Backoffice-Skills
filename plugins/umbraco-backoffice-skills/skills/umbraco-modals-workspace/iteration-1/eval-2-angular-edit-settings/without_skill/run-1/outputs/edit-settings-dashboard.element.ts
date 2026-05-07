import { css, html, customElement, state } from '@umbraco-cms/backoffice/external/lit';
import { UmbTextStyles } from '@umbraco-cms/backoffice/style';
import { UmbLitElement } from '@umbraco-cms/backoffice/lit-element';
import { umbOpenModal } from '@umbraco-cms/backoffice/modal';
import { EDIT_SETTINGS_MODAL } from './edit-settings-modal.token.js';

interface SettingsState {
	name: string;
	description: string;
	enabled: boolean;
}

/**
 * Dashboard that contains an "Edit Settings" button.
 *
 * Clicking the button opens the Edit Settings dialog.  If the user saves,
 * the returned value is used to update the local state and the UI re-renders.
 * If the user cancels (closes the dialog without saving) umbOpenModal rejects,
 * the .catch() returns undefined, and the existing state is left untouched.
 *
 * This is the direct equivalent of the old angular-ui $modal.open() pattern:
 *
 *   // Old AngularJS way:
 *   $modal.open({ ... }).then(result => { this.settings = result; });
 *
 *   // New Umbraco 13+ way:
 *   const result = await umbOpenModal(this, TOKEN, { data: { ... } }).catch(() => undefined);
 *   if (result) this._settings = result;
 */
@customElement('my-edit-settings-dashboard')
export class MyEditSettingsDashboardElement extends UmbLitElement {
	@state()
	private _settings: SettingsState = {
		name: 'My Feature',
		description: 'A brief description of the feature.',
		enabled: true,
	};

	async #openEditSettings() {
		const result = await umbOpenModal(this, EDIT_SETTINGS_MODAL, {
			data: {
				currentName: this._settings.name,
				currentDescription: this._settings.description,
				currentEnabled: this._settings.enabled,
			},
		}).catch(() => undefined);

		// result is undefined when the user cancels — leave state as-is.
		if (!result) return;

		this._settings = {
			name: result.name,
			description: result.description,
			enabled: result.enabled,
		};
	}

	override render() {
		return html`
			<uui-box headline="Settings">
				<dl class="settings-list">
					<dt>Name</dt>
					<dd>${this._settings.name}</dd>

					<dt>Description</dt>
					<dd>${this._settings.description || '—'}</dd>

					<dt>Enabled</dt>
					<dd>
						<uui-badge color=${this._settings.enabled ? 'positive' : 'danger'}>
							${this._settings.enabled ? 'Yes' : 'No'}
						</uui-badge>
					</dd>
				</dl>

				<uui-button
					look="secondary"
					label="Edit Settings"
					@click=${this.#openEditSettings}>
					Edit Settings
				</uui-button>
			</uui-box>
		`;
	}

	static override styles = [
		UmbTextStyles,
		css`
			:host {
				display: block;
				padding: var(--uui-size-space-5, 16px);
			}

			.settings-list {
				display: grid;
				grid-template-columns: 140px 1fr;
				gap: var(--uui-size-space-2, 6px) var(--uui-size-space-4, 12px);
				margin: 0 0 var(--uui-size-space-5, 16px) 0;
			}

			dt {
				font-weight: bold;
			}

			dd {
				margin: 0;
			}
		`,
	];
}

export default MyEditSettingsDashboardElement;

declare global {
	interface HTMLElementTagNameMap {
		'my-edit-settings-dashboard': MyEditSettingsDashboardElement;
	}
}
