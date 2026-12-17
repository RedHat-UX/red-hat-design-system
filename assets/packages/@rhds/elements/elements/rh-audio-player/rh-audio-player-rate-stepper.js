var _RhAudioPlayerRateStepper_instances, _a, _RhAudioPlayerRateStepper_playbackRates_get, _RhAudioPlayerRateStepper_onPlaybackRateSelect, _RhAudioPlayerRateStepper_validPlaybackRate, _RhAudioPlayerRateStepper_inc, _RhAudioPlayerRateStepper_dec, _RhAudioPlayerRateStepper_fire;
var RhAudioPlayerRateStepper_1;
import { __classPrivateFieldGet, __decorate } from "tslib";
import { LitElement, html } from 'lit';
import { customElement } from 'lit/decorators/custom-element.js';
import { property } from 'lit/decorators/property.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import '@rhds/elements/rh-icon/rh-icon.js';
import { css } from "lit";
const styles = css `:host,button,rh-icon,rh-tooltip,select{color:inherit}:host,div{display:flex;align-items:center}select{font-size:var(--rh-font-size-code-md,1rem);font-family:var(--rh-font-family-code,RedHatMono,"Red Hat Mono","Courier New",Courier,monospace);appearance:none;line-height:36px;padding:2px 0;border:none;background:#0000}:dir(rtl){text-align:right}button{border:none;background:#0000;height:var(--_button-size,40px);min-width:var(--_button-size,40px);padding:0}button:is(:focus-visible,:active),select:is(:focus-visible,:active){outline:var(--_outline);outline-offset:var(--rh-border-width-lg,3px);border-radius:var(--rh-border-radius-default,3px)}button[disabled],select[disabled]{filter:grayscale(1);opacity:.5;cursor:not-allowed;border:none}`;
/**
 * Provides playback rate controls for `rh-audio-player`, allowing users
 * to adjust audio speed between 0.25x and 2x. Renders step buttons
 * flanking a `<select>` dropdown with ARIA labels for screen readers.
 * This element is used internally by `rh-audio-player` and should not
 * be placed independently in user markup.
 *
 * @summary Controls audio playback speed with step buttons and dropdown
 *
 * @fires playback-rate-select - Fired when the user changes the playback
 *        rate, either by clicking step buttons or selecting from the
 *        dropdown. The event's `playbackRate` property contains the new
 *        rate value.
 */
let RhAudioPlayerRateStepper = RhAudioPlayerRateStepper_1 = _a = class RhAudioPlayerRateStepper extends LitElement {
    constructor() {
        super(...arguments);
        _RhAudioPlayerRateStepper_instances.add(this);
        /** Current playback rate multiplier, from 0.25 to 2. */
        this.playbackRate = 1;
        /** Whether the stepper controls are disabled. */
        this.disabled = false;
    }
    /** template for playback rate controls */
    render() {
        const { pbrFixed } = RhAudioPlayerRateStepper_1;
        return html `
      <rh-tooltip>
        <div>
          <button id="stepdown"
                  class="tabbable playback-rate-step"
                  tabindex="-1"
                  aria-label="<"
                  ?disabled="${this.disabled || this.playbackRate < 0.5}"
                  @click="${__classPrivateFieldGet(this, _RhAudioPlayerRateStepper_instances, "m", _RhAudioPlayerRateStepper_dec)}">
            <rh-icon icon="caret-left" set="microns"></rh-icon>
          </button>
          <select id="playback-rate"
                  class="tabbable"
                  aria-label="${ifDefined(this.label)}"
                  ?disabled="${this.disabled}"
                  @click="${__classPrivateFieldGet(this, _RhAudioPlayerRateStepper_instances, "m", _RhAudioPlayerRateStepper_onPlaybackRateSelect)}"
                  @change="${__classPrivateFieldGet(this, _RhAudioPlayerRateStepper_instances, "m", _RhAudioPlayerRateStepper_onPlaybackRateSelect)}"
                  .value="${this.playbackRate?.toFixed(pbrFixed)}">${__classPrivateFieldGet(this, _RhAudioPlayerRateStepper_instances, "a", _RhAudioPlayerRateStepper_playbackRates_get).map(step => html `
            <option .value="${step.toFixed(pbrFixed)}"
                    ?selected=${this.playbackRate.toFixed(pbrFixed) === step.toFixed(pbrFixed)}>
              ${step.toFixed(pbrFixed)}x
            </option>`)}
          </select>
          <button id="stepup"
                  class="tabbable playback-rate-step"
                  tabindex="-1"
                  aria-label=">"
                  ?disabled="${this.disabled || this.playbackRate > 1.75}"
                  @click="${__classPrivateFieldGet(this, _RhAudioPlayerRateStepper_instances, "m", _RhAudioPlayerRateStepper_inc)}">
            <rh-icon icon="caret-right" set="microns"></rh-icon>
          </button>
        </div>
        <span slot="content">${this.label}</span>
      </rh-tooltip>
    `;
    }
};
_RhAudioPlayerRateStepper_instances = new WeakSet();
_RhAudioPlayerRateStepper_playbackRates_get = function _RhAudioPlayerRateStepper_playbackRates_get() {
    const { pbrMax, pbrStep, pbrMin } = RhAudioPlayerRateStepper_1;
    return [
        ...Array(Math.round(pbrMax / pbrStep)).keys()
    ].map(k => k * pbrStep + pbrMin);
};
_RhAudioPlayerRateStepper_onPlaybackRateSelect = function _RhAudioPlayerRateStepper_onPlaybackRateSelect(event) {
    if (!this.disabled && event.target instanceof HTMLSelectElement) {
        const val = !event.target.value ? 1.00 : parseFloat(event.target.value);
        this.dispatchEvent(new RhAudioPlayerRateSelectEvent(val));
    }
};
_RhAudioPlayerRateStepper_validPlaybackRate = function _RhAudioPlayerRateStepper_validPlaybackRate(number) {
    const { pbrMax, pbrStep, pbrMin } = RhAudioPlayerRateStepper_1;
    // ensures number between min and maxk
    const inRange = Math.max(pbrMin, Math.min(pbrMax, number));
    // used to round number to nearest step
    const multiplier = 1 / pbrStep;
    return Math.round(inRange * multiplier) / multiplier;
};
_RhAudioPlayerRateStepper_inc = function _RhAudioPlayerRateStepper_inc() {
    __classPrivateFieldGet(this, _RhAudioPlayerRateStepper_instances, "m", _RhAudioPlayerRateStepper_fire).call(this, this.playbackRate + RhAudioPlayerRateStepper_1.pbrStep);
};
_RhAudioPlayerRateStepper_dec = function _RhAudioPlayerRateStepper_dec() {
    __classPrivateFieldGet(this, _RhAudioPlayerRateStepper_instances, "m", _RhAudioPlayerRateStepper_fire).call(this, this.playbackRate - RhAudioPlayerRateStepper_1.pbrStep);
};
_RhAudioPlayerRateStepper_fire = function _RhAudioPlayerRateStepper_fire(rate) {
    if (__classPrivateFieldGet(this, _RhAudioPlayerRateStepper_instances, "m", _RhAudioPlayerRateStepper_validPlaybackRate).call(this, rate)) {
        const event = new RhAudioPlayerRateSelectEvent(rate);
        this.dispatchEvent(event);
    }
};
RhAudioPlayerRateStepper.styles = [styles];
RhAudioPlayerRateStepper.pbrMin = 0.25;
RhAudioPlayerRateStepper.pbrMax = 2;
RhAudioPlayerRateStepper.pbrStep = 0.25;
RhAudioPlayerRateStepper.pbrFixed = 2;
__decorate([
    property({ reflect: true, type: Number, attribute: 'playback-rate' })
], RhAudioPlayerRateStepper.prototype, "playbackRate", void 0);
__decorate([
    property({ reflect: true, type: Boolean })
], RhAudioPlayerRateStepper.prototype, "disabled", void 0);
__decorate([
    property()
], RhAudioPlayerRateStepper.prototype, "label", void 0);
RhAudioPlayerRateStepper = RhAudioPlayerRateStepper_1 = __decorate([
    customElement('rh-audio-player-rate-stepper')
], RhAudioPlayerRateStepper);
export { RhAudioPlayerRateStepper };
export class RhAudioPlayerRateSelectEvent extends Event {
    constructor(playbackRate) {
        super('playback-rate-select', { bubbles: true, cancelable: true });
        this.playbackRate = playbackRate;
    }
}
//# sourceMappingURL=rh-audio-player-rate-stepper.js.map