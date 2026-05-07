import { css, customElement, html, property, state } from '@umbraco-cms/backoffice/external/lit';
import { UmbLitElement } from '@umbraco-cms/backoffice/lit-element';
import type { UmbModalContext } from '@umbraco-cms/backoffice/modal';
import type { CustomerConfigureModalData, CustomerConfigureModalValue } from './customer-configure-modal.token.js';

/**
 * Sidebar modal element for the Customer Configure action.
 *
 * Receives modal data via the `modalContext` property, which Umbraco injects
 * automatically when the modal is opened. Whenever the entity action opens a
 * new modal for a different customer (with the same fixed key), this element
 * is replaced in the DOM by a fresh instance, so the data is always current.
 */
@customElement('my-customer-configure-modal')
export class MyCustomerConfigureModalElement extends UmbLitElement {
	@property({ attribute: false })
	public modalContext?: UmbModalContext<CustomerConfigureModalData, CustomerConfigureModalValue>;

	// Example of internal editable state mirrored from modal data.
	@state()
	private _settingA = '';

	@state()
	private _settingB = false;

	override connectedCallback(): void {
		super.connectedCallback();
		// Initialise local state from the data supplied when the modal was opened.
		if (this.modalContext?.data) {
			this._settingA = '';
			this._settingB = false;
		}
	}

	private _handleClose(): void {
		// Reject / cancel — no value returned.
		this.modalContext?.reject();
	}

	private _handleSave(): void {
		// If you need to return data to the caller, call updateValue() first.
		// Here we just close (submit) the sidebar.
		this.modalContext?.submit();
	}

	override render() {
		const { customerName, customerUnique } = this.modalContext?.data ?? {
			customerName: '',
			customerUnique: '',
		};

		return html`
			<umb-body-layout .headline=${`Configure: ${customerName}`}>
				<uui-box>
					<p>Customer ID: <strong>${customerUnique}</strong></p>

					<uui-form>
						<uui-form-layout-item>
							<uui-label for="settingA" slot="label">Setting A</uui-label>
							<uui-input
								id="settingA"
								name="settingA"
								.value=${this._settingA}
								@input=${(e: InputEvent) => (this._settingA = (e.target as HTMLInputElement).value)}
							></uui-input>
						</uui-form-layout-item>

						<uui-form-layout-item>
							<uui-label for="settingB" slot="label">Setting B</uui-label>
							<uui-toggle
								id="settingB"
								.checked=${this._settingB}
								@change=${(e: Event) => (this._settingB = (e.target as HTMLInputElement).checked)}
							></uui-toggle>
						</uui-form-layout-item>
					</uui-form>
				</uui-box>

				<div slot="actions">
					<uui-button
						slot="actions"
						label="Close"
						@click=${this._handleClose}
					></uui-button>
					<uui-button
						slot="actions"
						look="primary"
						color="positive"
						label="Save"
						@click=${this._handleSave}
					></uui-button>
				</div>
			</umb-body-layout>
		`;
	}

	static override styles = [
		css`
			:host {
				display: block;
			}
		`,
	];
}

export default MyCustomerConfigureModalElement;

declare global {
	interface HTMLElementTagNameMap {
		'my-customer-configure-modal': MyCustomerConfigureModalElement;
	}
}
