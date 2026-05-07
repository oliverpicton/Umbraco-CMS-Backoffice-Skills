import { css, customElement, html, state } from '@umbraco-cms/backoffice/external/lit';
import { UmbLitElement } from '@umbraco-cms/backoffice/lit-element';
import { UMB_MODAL_MANAGER_CONTEXT } from '@umbraco-cms/backoffice/modal';
import { EDIT_SETTINGS_MODAL_TOKEN } from './edit-settings-modal.token.js';

interface Settings {
  name: string;
  description: string;
  enabled: boolean;
}

@customElement('my-settings-dashboard')
export class MySettingsDashboardElement extends UmbLitElement {
  // Current settings shown in the dashboard.
  @state() private _settings: Settings = {
    name: 'My Feature',
    description: 'Does something useful.',
    enabled: true,
  };

  #modalManager?: typeof UMB_MODAL_MANAGER_CONTEXT.TYPE;

  constructor() {
    super();
    this.consumeContext(UMB_MODAL_MANAGER_CONTEXT, (instance) => {
      this.#modalManager = instance;
    });
  }

  async #openEditSettings() {
    // open() is the equivalent of $modal.open().
    // It returns a handler whose submit promise resolves with the typed value
    // the modal passed to updateValue() + submit(), or rejects on cancel/dismiss.
    const result = await this.#modalManager
      ?.open(this, EDIT_SETTINGS_MODAL_TOKEN, {
        // Pass current values in as the modal's initial data.
        data: { ...this._settings },
      })
      // Treat cancel/dismiss the same as "do nothing".
      .catch(() => undefined);

    if (result) {
      // result is typed as EditSettingsModalValue — exactly what we got back.
      this._settings = {
        name: result.name,
        description: result.description,
        enabled: result.enabled,
      };
    }
  }

  override render() {
    return html`
      <uui-box headline="Settings">
        <dl>
          <dt>Name</dt>
          <dd>${this._settings.name}</dd>

          <dt>Description</dt>
          <dd>${this._settings.description}</dd>

          <dt>Enabled</dt>
          <dd>${this._settings.enabled ? 'Yes' : 'No'}</dd>
        </dl>

        <uui-button look="secondary" label="Edit Settings" @click=${this.#openEditSettings}>
          Edit Settings
        </uui-button>
      </uui-box>
    `;
  }

  static override styles = [
    css`
      :host {
        display: block;
        padding: var(--uui-size-space-5, 16px);
      }

      dl {
        display: grid;
        grid-template-columns: max-content 1fr;
        gap: var(--uui-size-space-2, 6px) var(--uui-size-space-5, 16px);
        margin: 0 0 var(--uui-size-space-5, 16px);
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

export default MySettingsDashboardElement;

declare global {
  interface HTMLElementTagNameMap {
    'my-settings-dashboard': MySettingsDashboardElement;
  }
}
