import type { EditProductModalData, EditProductModalValue } from './edit-product-modal.token.js';
import { html, customElement, state, css } from '@umbraco-cms/backoffice/external/lit';
import { UmbTextStyles } from '@umbraco-cms/backoffice/style';
import { UmbModalBaseElement } from '@umbraco-cms/backoffice/modal';
import { umbFocus } from '@umbraco-cms/backoffice/lit-element';

/**
 * Edit Product modal element.
 *
 * Lifecycle (analogous to an MVC controller action):
 *  1. connectedCallback fires — we fetch the product from the API using data.productId.
 *  2. User edits the form fields.
 *  3. Save  -> _submitModal() resolves the promise in the caller with the edited values.
 *  4. Cancel -> _rejectModal() rejects the promise (caller catches and ignores it).
 *
 * Do NOT register this element in umbraco-package.json directly.
 * Registration happens via the manifest (see edit-product-modal.manifest.ts).
 */
@customElement('my-edit-product-modal')
export class MyEditProductModalElement extends UmbModalBaseElement<EditProductModalData, EditProductModalValue> {

	// -----------------------------------------------------------------------
	// Local reactive state — changes here trigger a re-render automatically.
	// Think of these as private fields on a Razor Page model.
	// -----------------------------------------------------------------------
	@state() private _loading = true;
	@state() private _errorMessage = '';
	@state() private _name = '';
	@state() private _price = 0;
	@state() private _sku = '';

	// -----------------------------------------------------------------------
	// connectedCallback = equivalent of OnGet() in a Razor Page.
	// Called when the element is added to the DOM (modal is opened).
	// -----------------------------------------------------------------------
	override async connectedCallback(): Promise<void> {
		super.connectedCallback();
		await this.#loadProduct();
	}

	async #loadProduct(): Promise<void> {
		const productId = this.data?.productId;

		if (!productId) {
			this._errorMessage = 'No product ID provided.';
			this._loading = false;
			return;
		}

		try {
			// Fetch from the same API the caller uses.
			// The backoffice auth cookie is sent automatically.
			const response = await fetch(`/umbraco/management/api/v1/products/${productId}`, {
				headers: { Accept: 'application/json' },
			});

			if (!response.ok) {
				this._errorMessage = `Failed to load product (HTTP ${response.status}).`;
				this._loading = false;
				return;
			}

			const product = await response.json() as { id: string; name: string; price: number; sku: string };
			this._name  = product.name;
			this._price = product.price;
			this._sku   = product.sku;
		} catch (err) {
			this._errorMessage = `Network error: ${String(err)}`;
		} finally {
			this._loading = false;
		}
	}

	// -----------------------------------------------------------------------
	// Form submission — equivalent of OnPost() in a Razor Page.
	// We do NOT call the API here; we just return the values to the caller.
	// -----------------------------------------------------------------------
	async #onSubmit(event: SubmitEvent): Promise<void> {
		event.preventDefault();

		const form = event.target as HTMLFormElement;
		if (!form.checkValidity()) return;

		const formData = new FormData(form);

		// setValue() writes into the modal context so the promise resolves
		// with this value when _submitModal() is called.
		this.value = {
			name:  formData.get('name')  as string,
			price: Number(formData.get('price')),
			sku:   formData.get('sku')   as string,
		};

		this._submitModal();
	}

	// -----------------------------------------------------------------------
	// Template — roughly equivalent to a .cshtml view.
	// uui-* tags are Umbraco's UUI design-system web components.
	// umb-body-layout provides the standard sidebar/dialog chrome with action slots.
	// -----------------------------------------------------------------------
	override render() {
		if (this._loading) {
			return html`
				<umb-body-layout headline="Edit Product">
					<uui-loader></uui-loader>
				</umb-body-layout>
			`;
		}

		if (this._errorMessage) {
			return html`
				<umb-body-layout headline="Edit Product">
					<uui-box>
						<p class="error">${this._errorMessage}</p>
					</uui-box>
					<uui-button slot="actions" label="Close" @click=${this._rejectModal}></uui-button>
				</umb-body-layout>
			`;
		}

		return html`
			<umb-body-layout headline="Edit Product">
				<uui-box>
					<uui-form>
						<form id="EditProductForm" @submit=${this.#onSubmit}>

							<!-- Name -->
							<uui-form-layout-item>
								<uui-label id="nameLabel" for="name" slot="label" required>Name</uui-label>
								<uui-input
									id="name"
									name="name"
									type="text"
									.value=${this._name}
									required
									required-message="Name is required"
									${umbFocus()}></uui-input>
							</uui-form-layout-item>

							<!-- Price -->
							<uui-form-layout-item>
								<uui-label id="priceLabel" for="price" slot="label" required>Price</uui-label>
								<uui-input
									id="price"
									name="price"
									type="number"
									min="0"
									step="0.01"
									.value=${String(this._price)}
									required
									required-message="Price is required"></uui-input>
							</uui-form-layout-item>

							<!-- SKU -->
							<uui-form-layout-item>
								<uui-label id="skuLabel" for="sku" slot="label" required>SKU</uui-label>
								<uui-input
									id="sku"
									name="sku"
									type="text"
									.value=${this._sku}
									required
									required-message="SKU is required"></uui-input>
							</uui-form-layout-item>

						</form>
					</uui-form>
				</uui-box>

				<!-- Actions slot = the button bar at the bottom, like a dialog's footer -->
				<uui-button
					slot="actions"
					id="cancel"
					label="Cancel"
					@click=${this._rejectModal}></uui-button>

				<uui-button
					form="EditProductForm"
					type="submit"
					slot="actions"
					id="save"
					color="positive"
					look="primary"
					label="Save"></uui-button>
			</umb-body-layout>
		`;
	}

	static override styles = [
		UmbTextStyles,
		css`
			uui-input {
				width: 100%;
			}
			.error {
				color: var(--uui-color-danger);
			}
		`,
	];
}

export default MyEditProductModalElement;

declare global {
	interface HTMLElementTagNameMap {
		'my-edit-product-modal': MyEditProductModalElement;
	}
}
