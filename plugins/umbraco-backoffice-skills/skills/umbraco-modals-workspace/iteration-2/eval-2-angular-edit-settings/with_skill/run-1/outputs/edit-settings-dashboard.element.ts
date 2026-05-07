import { html, css, customElement, state } from '@umbraco-cms/backoffice/external/lit';
import { UmbLitElement } from '@umbraco-cms/backoffice/lit-element';
import { umbOpenModal } from '@umbraco-cms/backoffice/modal';
import {
  EDIT_SETTINGS_MODAL_TOKEN,
  type EditSettingsModalValue,
} from './edit-settings-modal.token.js';

interface DashboardSettings {
  name: string;
  description: string;
  enabled: boolean;
}

@customElement('my-edit-settings-dashboard')
export class MyEditSettingsDashboardElement extends UmbLitElement {
  @state() private _settings: DashboardSettings = {
    name: 'My Feature',
    description: 'A short description of this feature.',
    enabled: true,
  };

  async #openEditSettings() {
    // umbOpenModal is the direct replacement for $modal.open().
    // It returns a Promise<Value> — await it to get the submitted form values.
    // .catch(() => undefined) swallows the rejection that fires when the user
    // cancels or closes the dialog without saving, so we only update state on a
    // real Save click.
    const result = await umbOpenModal(this, EDIT_SETTINGS_MODAL_TOKEN, {
      data: { ...this._settings },
    }).catch((): EditSettingsModalValue | undefined => undefined);

    if (result) {
      // result is fully typed as EditSettingsModalValue — use it directly.
      this._settings = result;
    }
  }

  override render() {
    return html`
      <uui-box headline="Dashboard">
        <div class="settings-row">
          <div class="settings-info">
            <p class="setting-label">Name</p>
            <p class="setting-value">${this._settings.name}</p>
          </div>
          <div class="settings-info">
            <p class="setting-label">Description</p>
            <p class="setting-value">${this._settings.description}</p>
          </div>
          <div class="settings-info">
            <p class="setting-label">Status</p>
            <p class="setting-value">${this._settings.enabled ? 'Enabled' : 'Disabled'}</p>
          </div>
        </div>

        <uui-button
          look="secondary"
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
        padding: var(--uui-size-layout-1);
      }

      .settings-row {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
        gap: var(--uui-size-space-4);
        margin-bottom: var(--uui-size-space-5);
      }

      .setting-label {
        margin: 0;
        font-size: var(--uui-type-small-size);
        color: var(--uui-color-text-alt);
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }

      .setting-value {
        margin: var(--uui-size-space-1) 0 0;
        font-size: var(--uui-type-default-size);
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
