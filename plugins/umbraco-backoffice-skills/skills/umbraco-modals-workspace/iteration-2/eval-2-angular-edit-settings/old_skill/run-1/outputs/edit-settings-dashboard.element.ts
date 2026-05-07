import { html, css, customElement, state } from '@umbraco-cms/backoffice/external/lit';
import { UmbLitElement } from '@umbraco-cms/backoffice/lit-element';
import { umbOpenModal } from '@umbraco-cms/backoffice/modal';
import { EDIT_SETTINGS_MODAL_TOKEN } from './edit-settings-modal.token.js';

/**
 * Dashboard element that opens the Edit Settings modal and displays the
 * result — directly replacing the Angular $modal.open().then() pattern.
 *
 * Angular (old):
 *   $modal.open({ ... }).result.then(function(result) { ... });
 *
 * Umbraco 17 (new):
 *   const result = await umbOpenModal(this, TOKEN, { data: { ... } })
 *                          .catch(() => undefined);
 *   if (result) { ... }
 */
@customElement('my-edit-settings-dashboard')
export class MyEditSettingsDashboardElement extends UmbLitElement {
  // Reactive state: the last values returned from the modal.
  @state() private _name = 'My Feature';
  @state() private _description = 'A short description.';
  @state() private _enabled = true;

  async #openEditSettings() {
    // umbOpenModal is the simplest way to open a modal and await its result.
    // It returns a Promise<ModalValue> that:
    //   - resolves  when the user hits Save   (this._submitModal() inside the modal)
    //   - rejects   when the user hits Cancel (this._rejectModal() inside the modal)
    //
    // .catch(() => undefined) means "treat cancel as a no-op" — same pattern
    // as checking $modal result in Angular.
    const result = await umbOpenModal(this, EDIT_SETTINGS_MODAL_TOKEN, {
      data: {
        name: this._name,
        description: this._description,
        enabled: this._enabled,
      },
    }).catch(() => undefined);

    // result is undefined when the user cancelled; otherwise it is the
    // EditSettingsModalValue object that the modal built via updateValue().
    if (result) {
      this._name = result.name;
      this._description = result.description;
      this._enabled = result.enabled;
    }
  }

  override render() {
    return html`
      <uui-box headline="Current Settings">
        <dl>
          <dt>Name</dt>
          <dd>${this._name}</dd>

          <dt>Description</dt>
          <dd>${this._description}</dd>

          <dt>Enabled</dt>
          <dd>${this._enabled ? 'Yes' : 'No'}</dd>
        </dl>

        <uui-button
          look="primary"
          label="Edit Settings"
          @click=${this.#openEditSettings}
        >
          Edit Settings
        </uui-button>
      </uui-box>
    `;
  }

  static override styles = [
    css`
      :host {
        display: block;
        padding: var(--uui-size-layout-1, 24px);
      }
      dl {
        display: grid;
        grid-template-columns: max-content 1fr;
        gap: var(--uui-size-2, 6px) var(--uui-size-5, 15px);
        margin: 0 0 var(--uui-size-5, 15px);
      }
      dt {
        font-weight: bold;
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
