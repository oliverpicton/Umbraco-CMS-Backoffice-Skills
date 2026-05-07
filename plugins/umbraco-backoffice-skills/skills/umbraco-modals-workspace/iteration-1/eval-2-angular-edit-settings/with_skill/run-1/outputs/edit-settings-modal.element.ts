import { css, customElement, html, property, state } from '@umbraco-cms/backoffice/external/lit';
import { UmbLitElement } from '@umbraco-cms/backoffice/lit-element';
import type { UmbModalContext, UmbModalExtensionElement } from '@umbraco-cms/backoffice/modal';
import type { EditSettingsModalData, EditSettingsModalValue } from './edit-settings-modal.token.js';

@customElement('my-edit-settings-modal')
export class MyEditSettingsModalElement
  extends UmbLitElement
  implements UmbModalExtensionElement<EditSettingsModalData, EditSettingsModalValue>
{
  @property({ attribute: false })
  modalContext?: UmbModalContext<EditSettingsModalData, EditSettingsModalValue>;

  // Local form state — seeded from the data passed in when the modal opens.
  @state() private _name = '';
  @state() private _description = '';
  @state() private _enabled = false;

  // Lit fires connectedCallback after properties are set, so we can read
  // modalContext.data here rather than in the constructor.
  override connectedCallback() {
    super.connectedCallback();
    this._name = this.modalContext?.data.name ?? '';
    this._description = this.modalContext?.data.description ?? '';
    this._enabled = this.modalContext?.data.enabled ?? false;
  }

  #handleSave() {
    this.modalContext?.updateValue({
      name: this._name,
      description: this._description,
      enabled: this._enabled,
    });
    // submit() resolves the promise on the caller side.
    this.modalContext?.submit();
  }

  #handleClose() {
    // reject() causes the caller-side promise to reject (equivalent to
    // the old $modal dismiss — the .catch() in the dashboard handles it).
    this.modalContext?.reject();
  }

  override render() {
    return html`
      <umb-body-layout headline="Edit Settings">
        <uui-box slot="header">
          <uui-form>
            <uui-form-layout-item>
              <uui-label for="name-input" required>Name</uui-label>
              <uui-input
                id="name-input"
                .value=${this._name}
                @input=${(e: InputEvent) => (this._name = (e.target as HTMLInputElement).value)}
                placeholder="Enter a name"
              ></uui-input>
            </uui-form-layout-item>

            <uui-form-layout-item>
              <uui-label for="desc-input">Description</uui-label>
              <uui-textarea
                id="desc-input"
                .value=${this._description}
                @input=${(e: InputEvent) => (this._description = (e.target as HTMLTextAreaElement).value)}
                placeholder="Enter a description"
              ></uui-textarea>
            </uui-form-layout-item>

            <uui-form-layout-item>
              <uui-label for="enabled-toggle">Enabled</uui-label>
              <uui-toggle
                id="enabled-toggle"
                ?checked=${this._enabled}
                @change=${(e: CustomEvent) => (this._enabled = (e.target as HTMLInputElement).checked)}
              ></uui-toggle>
            </uui-form-layout-item>
          </uui-form>
        </uui-box>

        <div slot="actions">
          <uui-button look="secondary" label="Cancel" @click=${this.#handleClose}>Cancel</uui-button>
          <uui-button look="primary" color="positive" label="Save" @click=${this.#handleSave}>Save</uui-button>
        </div>
      </umb-body-layout>
    `;
  }

  static override styles = [
    css`
      :host {
        display: block;
      }

      uui-input,
      uui-textarea {
        width: 100%;
      }

      uui-form-layout-item {
        margin-bottom: var(--uui-size-space-4, 12px);
      }

      div[slot='actions'] {
        display: flex;
        gap: var(--uui-size-space-3, 8px);
        justify-content: flex-end;
        padding: var(--uui-size-space-4, 12px);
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
