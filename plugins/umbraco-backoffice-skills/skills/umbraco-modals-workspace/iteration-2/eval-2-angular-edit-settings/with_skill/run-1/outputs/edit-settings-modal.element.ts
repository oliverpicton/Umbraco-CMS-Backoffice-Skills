import { html, customElement, state } from '@umbraco-cms/backoffice/external/lit';
import { UmbModalBaseElement } from '@umbraco-cms/backoffice/modal';
import type { EditSettingsModalData, EditSettingsModalValue } from './edit-settings-modal.token.js';

@customElement('my-edit-settings-modal')
export class MyEditSettingsModalElement extends UmbModalBaseElement<
  EditSettingsModalData,
  EditSettingsModalValue
> {
  @state() private _name = '';
  @state() private _description = '';
  @state() private _enabled = false;

  override connectedCallback() {
    super.connectedCallback();
    this._name = this.data?.name ?? '';
    this._description = this.data?.description ?? '';
    this._enabled = this.data?.enabled ?? false;
  }

  #onSave = () => {
    this.updateValue({
      name: this._name,
      description: this._description,
      enabled: this._enabled,
    });
    this._submitModal();
  };

  override render() {
    return html`
      <umb-body-layout headline="Edit Settings">
        <uui-box>
          <uui-form-layout-item>
            <uui-label slot="label" for="name-input" required>Name</uui-label>
            <uui-input
              id="name-input"
              .value=${this._name}
              placeholder="Enter name"
              @input=${(e: Event) => (this._name = (e.target as HTMLInputElement).value)}
            ></uui-input>
          </uui-form-layout-item>

          <uui-form-layout-item>
            <uui-label slot="label" for="description-input">Description</uui-label>
            <uui-textarea
              id="description-input"
              .value=${this._description}
              placeholder="Enter description"
              @input=${(e: Event) =>
                (this._description = (e.target as HTMLTextAreaElement).value)}
            ></uui-textarea>
          </uui-form-layout-item>

          <uui-form-layout-item>
            <uui-label slot="label" for="enabled-toggle">Enabled</uui-label>
            <uui-toggle
              id="enabled-toggle"
              ?checked=${this._enabled}
              @change=${(e: Event) =>
                (this._enabled = (e.target as HTMLInputElement).checked)}
            >
              Enable this feature
            </uui-toggle>
          </uui-form-layout-item>
        </uui-box>

        <div slot="actions">
          <uui-button
            look="secondary"
            label="Cancel"
            @click=${() => this._rejectModal()}
          >Cancel</uui-button>
          <uui-button
            look="primary"
            color="positive"
            label="Save"
            @click=${this.#onSave}
          >Save</uui-button>
        </div>
      </umb-body-layout>
    `;
  }
}

export default MyEditSettingsModalElement;

declare global {
  interface HTMLElementTagNameMap {
    'my-edit-settings-modal': MyEditSettingsModalElement;
  }
}
