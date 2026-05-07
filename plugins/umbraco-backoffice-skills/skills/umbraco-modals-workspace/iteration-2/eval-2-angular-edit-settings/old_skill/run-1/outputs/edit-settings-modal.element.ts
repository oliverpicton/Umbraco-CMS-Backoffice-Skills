import { html, css, customElement, state } from '@umbraco-cms/backoffice/external/lit';
import { UmbModalBaseElement } from '@umbraco-cms/backoffice/modal';
import type { EditSettingsModalData, EditSettingsModalValue } from './edit-settings-modal.token.js';

/**
 * The modal element that renders the form.
 *
 * Extend UmbModalBaseElement<DataType, ValueType>.
 * This gives you:
 *   - this.data  — the read-only data passed in when opening the modal
 *   - this.value — the current return value (reactive, synced with modalContext)
 *   - this.updateValue(partial) — merges a partial into the return value
 *   - this._submitModal() — resolves the promise the caller is awaiting
 *   - this._rejectModal() — rejects the promise (equivalent to the user cancelling)
 */
@customElement('my-edit-settings-modal')
export class MyEditSettingsModalElement extends UmbModalBaseElement<
  EditSettingsModalData,
  EditSettingsModalValue
> {
  // Local reactive state mirrors the form fields so Lit re-renders on input.
  // We seed them from this.data in firstUpdated().
  @state() private _name = '';
  @state() private _description = '';
  @state() private _enabled = false;

  override firstUpdated() {
    // this.data is injected by the modal infrastructure from the token's
    // 'data' arg you pass when calling umbOpenModal / modalManagerContext.open.
    this._name = this.data?.name ?? '';
    this._description = this.data?.description ?? '';
    this._enabled = this.data?.enabled ?? false;
  }

  // --- event handlers ---

  #onNameInput(e: InputEvent) {
    this._name = (e.target as HTMLInputElement).value;
  }

  #onDescriptionInput(e: InputEvent) {
    this._description = (e.target as HTMLTextAreaElement).value;
  }

  #onEnabledChange(e: CustomEvent) {
    // uui-toggle fires a custom 'change' event; read .checked from the element.
    this._enabled = (e.target as HTMLInputElement).checked;
  }

  #onSave() {
    // Push the current form values into the modal's return value …
    this.updateValue({
      name: this._name,
      description: this._description,
      enabled: this._enabled,
    });
    // … then resolve the promise the caller is awaiting.
    this._submitModal();
  }

  #onCancel() {
    // Rejects the promise. The caller's .catch(() => undefined) swallows this.
    this._rejectModal();
  }

  // --- render ---

  override render() {
    return html`
      <umb-body-layout headline="Edit Settings">

        <uui-box>

          <div class="field">
            <uui-label for="name">Name</uui-label>
            <uui-input
              id="name"
              .value=${this._name}
              @input=${this.#onNameInput}
              placeholder="Enter a name"
            ></uui-input>
          </div>

          <div class="field">
            <uui-label for="description">Description</uui-label>
            <uui-textarea
              id="description"
              .value=${this._description}
              @input=${this.#onDescriptionInput}
              placeholder="Enter a description"
            ></uui-textarea>
          </div>

          <div class="field field--toggle">
            <uui-label for="enabled">Enabled</uui-label>
            <uui-toggle
              id="enabled"
              ?checked=${this._enabled}
              @change=${this.#onEnabledChange}
            ></uui-toggle>
          </div>

        </uui-box>

        <!-- umb-body-layout projects footer slot content into the sticky footer bar -->
        <div slot="actions">
          <uui-button
            look="secondary"
            label="Cancel"
            @click=${this.#onCancel}
          ></uui-button>
          <uui-button
            look="primary"
            color="positive"
            label="Save"
            @click=${this.#onSave}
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
      .field {
        display: flex;
        flex-direction: column;
        gap: var(--uui-size-2, 6px);
        margin-bottom: var(--uui-size-5, 15px);
      }
      .field--toggle {
        flex-direction: row;
        align-items: center;
        gap: var(--uui-size-3, 9px);
      }
      uui-input,
      uui-textarea {
        width: 100%;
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
