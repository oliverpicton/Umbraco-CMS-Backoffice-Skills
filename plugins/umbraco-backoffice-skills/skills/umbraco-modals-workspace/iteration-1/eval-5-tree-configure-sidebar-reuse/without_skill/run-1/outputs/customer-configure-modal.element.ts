import type { CustomerConfigureModalData, CustomerConfigureModalValue } from './customer-configure-modal.token.js';
import { css, customElement, html, state, type PropertyValues } from '@umbraco-cms/backoffice/external/lit';
import { UmbModalBaseElement } from '@umbraco-cms/backoffice/modal';
import { UmbTextStyles } from '@umbraco-cms/backoffice/style';

/**
 * Represents a simplified customer configuration model fetched from
 * wherever you store customer data (swap the stub below for a real repository).
 */
interface CustomerConfig {
	unique: string;
	name: string;
	tier: string;
	notesEnabled: boolean;
}

/**
 * Sidebar element for the "Configure" customer action.
 *
 * Because the action always opens this modal with the same fixed key
 * (see `CUSTOMER_CONFIGURE_MODAL_KEY`), clicking a different tree item while
 * this sidebar is open causes the modal manager to REPLACE the existing modal
 * context rather than stacking a new one.  That means this element is destroyed
 * and a fresh instance is created for the new customer — `firstUpdated` runs
 * again with the new `this.data.unique`, giving a clean load with no stale
 * state.
 */
@customElement('customer-configure-modal')
export class CustomerConfigureModalElement extends UmbModalBaseElement<
	CustomerConfigureModalData,
	CustomerConfigureModalValue
> {
	@state()
	private _config: CustomerConfig | undefined = undefined;

	@state()
	private _loading = true;

	@state()
	private _error: string | undefined = undefined;

	// ------------------------------------------------------------------
	// Lifecycle
	// ------------------------------------------------------------------

	override firstUpdated(_changedProperties: PropertyValues) {
		super.firstUpdated(_changedProperties);
		this.#loadConfig();
	}

	// ------------------------------------------------------------------
	// Data loading
	// ------------------------------------------------------------------

	async #loadConfig() {
		const unique = this.data?.unique;
		if (!unique) {
			this._error = 'No customer unique provided.';
			this._loading = false;
			return;
		}

		this._loading = true;
		this._error = undefined;

		try {
			// Replace this stub with a real repository call, e.g.:
			//   const { data, error } = await this.#customerRepository.getById(unique);
			// For illustration we simulate a network round-trip.
			const data = await this.#fetchCustomerConfig(unique);
			this._config = data;
		} catch (e) {
			this._error = e instanceof Error ? e.message : 'Failed to load customer configuration.';
		} finally {
			this._loading = false;
		}
	}

	/**
	 * Stub: replace with a real data-source / repository call.
	 * The repository would live in its own file following Umbraco conventions.
	 */
	async #fetchCustomerConfig(unique: string): Promise<CustomerConfig> {
		// Simulated delay — remove when using a real repository.
		await new Promise((resolve) => setTimeout(resolve, 300));
		return {
			unique,
			name: `Customer ${unique.slice(0, 8)}`,
			tier: 'Standard',
			notesEnabled: true,
		};
	}

	// ------------------------------------------------------------------
	// Events
	// ------------------------------------------------------------------

	#onSave() {
		// Gather form values, call repository update, then submit.
		// this.#customerRepository.update(unique, payload);
		this._submitModal();
	}

	#onClose() {
		this._rejectModal();
	}

	// ------------------------------------------------------------------
	// Render
	// ------------------------------------------------------------------

	override render() {
		return html`
			<umb-body-layout headline="Configure Customer">
				${this._loading ? this.#renderLoader() : ''}
				${!this._loading && this._error ? this.#renderError() : ''}
				${!this._loading && !this._error && this._config ? this.#renderForm() : ''}

				<uui-button
					slot="actions"
					label="Close"
					@click=${this.#onClose}></uui-button>

				<uui-button
					slot="actions"
					look="primary"
					color="positive"
					label="Save"
					?disabled=${this._loading || !!this._error}
					@click=${this.#onSave}></uui-button>
			</umb-body-layout>
		`;
	}

	#renderLoader() {
		return html`
			<div id="loader-container">
				<uui-loader></uui-loader>
			</div>
		`;
	}

	#renderError() {
		return html`
			<uui-box>
				<p>${this._error}</p>
			</uui-box>
		`;
	}

	#renderForm() {
		const c = this._config!;
		return html`
			<uui-box>
				<umb-property-layout label="Name" orientation="vertical">
					<div slot="editor">
						<uui-input
							.value=${c.name}
							label="Customer name"
							@input=${(e: InputEvent) => {
								this._config = { ...this._config!, name: (e.target as HTMLInputElement).value };
							}}></uui-input>
					</div>
				</umb-property-layout>

				<umb-property-layout label="Tier" orientation="vertical">
					<div slot="editor">
						<uui-select
							.options=${[
								{ name: 'Standard', value: 'Standard', selected: c.tier === 'Standard' },
								{ name: 'Premium', value: 'Premium', selected: c.tier === 'Premium' },
								{ name: 'Enterprise', value: 'Enterprise', selected: c.tier === 'Enterprise' },
							]}
							@change=${(e: Event) => {
								this._config = { ...this._config!, tier: (e.target as HTMLSelectElement).value };
							}}></uui-select>
					</div>
				</umb-property-layout>

				<umb-property-layout label="Notes enabled" orientation="vertical">
					<div slot="editor">
						<uui-toggle
							.checked=${c.notesEnabled}
							label="Notes enabled"
							@change=${(e: Event) => {
								this._config = { ...this._config!, notesEnabled: (e.target as HTMLInputElement).checked };
							}}></uui-toggle>
					</div>
				</umb-property-layout>
			</uui-box>
		`;
	}

	static override styles = [
		UmbTextStyles,
		css`
			#loader-container {
				display: flex;
				justify-content: center;
				align-items: center;
				min-height: 200px;
			}

			umb-property-layout {
				padding: 0;
			}

			uui-input,
			uui-select {
				width: 100%;
			}
		`,
	];
}

export default CustomerConfigureModalElement;

declare global {
	interface HTMLElementTagNameMap {
		'customer-configure-modal': CustomerConfigureModalElement;
	}
}
