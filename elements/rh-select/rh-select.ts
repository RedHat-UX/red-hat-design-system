import { LitElement, html, isServer } from 'lit';
import { customElement } from 'lit/decorators/custom-element.js';
import { property } from 'lit/decorators/property.js';
import { query } from 'lit/decorators/query.js';
import { styleMap } from 'lit/directives/style-map.js';
import { classMap } from 'lit/directives/class-map.js';

import { ComboboxController } from '@patternfly/pfe-core/controllers/combobox-controller.js';
import { SlotController } from '@patternfly/pfe-core/controllers/slot-controller.js';
import { InternalsController } from '@patternfly/pfe-core/controllers/internals-controller.js';
import { FloatingDOMController } from '@patternfly/pfe-core/controllers/floating-dom-controller.js';

import { arraysAreEquivalent } from '@patternfly/pfe-core/functions/arraysAreEquivalent.js';
import { observes } from '@patternfly/pfe-core/decorators/observes.js';

import { themable } from '@rhds/elements/lib/themable.js';

import { RhOption } from './rh-option.js';
import './rh-option-group.js';

import '@rhds/elements/rh-icon/rh-icon.js';

import styles from './rh-select.css';

/**
 * Event type for the `change` event from rh-select. The select shall dispatch
 * this event when the selected value changes (e.g. after the user picks an
 * option or the value is updated programmatically). The event shall bubble and
 * provides no `detail` payload; listeners should read the new value from the
 * select's `value` property. Consumers must use this class when they need to
 * construct a synthetic change event.
 * @summary Event fired when the select value changes
 */
export class RhSelectChangeEvent extends Event {
  constructor() {
    super('change', { bubbles: true });
  }
}

/**
 * A select element allows users to Select from an expandable list.
 * @summary A control that provides a menu of options
 * @fires {Event} open - Fires when the dropdown listbox opens. Does not bubble. The event has no `detail` payload.
 * @fires {Event} close - Fires when the dropdown listbox closes. Does not bubble. The event has no `detail` payload.
 * @fires {RhSelectChangeEvent} change - Fires when the selected value changes. Bubbles. The event has no `detail` payload; read the new value from the `value` property.
 */
@customElement('rh-select')
@themable
export class RhSelect extends LitElement {
  static readonly styles: CSSStyleSheet[] = [styles];

  static readonly formAssociated = true;

  static override readonly shadowRootOptions: ShadowRootInit = {
    ...LitElement.shadowRootOptions,
    delegatesFocus: true,
  };

  /**
   * Accessible label text for screen readers and assistive technologies.
   * Should be used when the select lacks an associated `<label>` element.
   * Required for accessibility compliance when no visible label is present.
   */
  @property({ attribute: 'accessible-label' }) accessibleLabel?: string;

  /**
   * Whether the select control is disabled and non-interactive.
   * When true, prevents user interaction and excludes the value from form submission.
   */
  @property({ type: Boolean, reflect: true }) disabled = false;

  /**
   * Whether the dropdown listbox is currently expanded and visible.
   * Automatically managed by keyboard and mouse interactions. Should not be
   * manually set in most cases.
   */
  @property({ type: Boolean, reflect: true }) expanded = false;

  /**
   * When true, the user must select an option with a non-empty value before the
   * form can be submitted. Syncs to aria-required and constraint validation so
   * the browser can show "Please fill out this field" when the value is empty.
   */
  @property({ type: Boolean, reflect: true }) required = false;

  /**
   * Current form value representing the selected option's value attribute.
   * Updates automatically when selection changes. Use for form submission
   * and programmatic value access.
   */
  @property() value?: string;

  /**
   * Form control name. Submitted with the form as the key for this control's
   * value in FormData. Reflects to the name attribute.
   */
  @property({ reflect: true }) name?: string;

  /**
   * Placeholder text displayed when no option is selected.
   * Should provide guidance about expected input. Overridden by the placeholder
   * slot if provided. Used as fallback accessible label when no accessible-label
   * or associated label is present.
   */
  @property() placeholder?: string;

  /**
   * Help text displayed below the control. Content slotted into the help-text
   * slot overrides this attribute.
   */
  @property({ attribute: 'help-text' }) helpText?: string;

  /**
   * Visual and semantic state of the form control for user feedback.
   * Use 'danger' for blocking errors that prevent form submission, 'warning' for
   * non-blocking issues requiring attention, and 'success' for valid selections.
   * Affects styling.
   */
  @property({ reflect: true }) state?: 'danger' | 'success' | 'warning';

  /**
   * The currently selected rh-option element. Accepts a single option.
   * Setting this property programmatically updates the visual selection and form value.
   */
  @property({ hasChanged: (a, b) => !arraysAreEquivalent(a, b) })
  set selected(selected: RhOption | RhOption[]) {
    const list = Array.isArray(selected) ? selected : [selected];
    this.#combobox.selected = list;
  }

  get selected(): RhOption[] {
    return this.#combobox.selected;
  }

  #options: RhOption[] = [];

  /** List of options */
  get options(): RhOption[] {
    return this.#options;
  }

  set options(next: RhOption[]) {
    // Copy so a later push on the caller's array does not change this property.
    // The menu is the slotted children. This assignment does not add or remove them.
    // Detached entries stay on the property. The combobox keeps the visible rh-option elements.
    this.#options = Array.isArray(next) ? [...next] : [];
    this.#combobox.items = this.#menuItems();
    this.requestUpdate();
  }

  @query('#toggle-button') private _toggleButton?: HTMLButtonElement;

  @query('#listbox') private _listbox?: HTMLElement;

  @query('#listbox-container') private _listboxContainer?: HTMLElement;

  @query('#placeholder') private _placeholder?: RhOption;

  #internals = InternalsController.of(this);

  #float = new FloatingDOMController(this, { content: () => this._listboxContainer });

  #slots = new SlotController(this, null, 'placeholder', 'help-text');

  #combobox = ComboboxController.of(this, {
    getItems: () => this.#menuItems(),
    getFallbackLabel: () => this.accessibleLabel
                         || this.#internals.computedLabelText
                         || this.placeholder
                         || this.#slots.getSlotted('placeholder').map(x => x.textContent).join(''),
    getListboxElement: () => this._listbox ?? null,
    getToggleButton: () => this._toggleButton ?? null,
    getComboboxInput: () => null,
    isExpanded: () => this.expanded,
    requestShowListbox: () => void (this.expanded ||= true),
    requestHideListbox: () => void (this.expanded &&= false),
    setItemHidden: (item, hidden) => (item.id !== 'placeholder') && void (item.hidden = hidden),
    isItem: item => item instanceof RhOption,
    setItemSelected: (item, selected) => item.selected = selected,
  });

  // Type-ahead state for printable character navigation
  #searchString = '';

  #searchTimeout: number | undefined;

  // Tracks the last typed character to detect repeated chars for cycling behavior
  #lastSearchChar = '';

  #lastSearchWasCycling = false;

  #valueObserverHadFirstRun = false;

  // Default value captured once when options are stable; form reset restores to this.
  #defaultValue = '';

  // Only capture the default selection once
  #defaultCaptureDone = false;

  // When true, valueChanged should not dispatch change (e.g. during form reset restore).
  #restoringFromReset = false;

  #isNotPlaceholderOption = (option: RhOption) => option !== this._placeholder;

  /**
   * Placeholder plus each visible slotted rh-option, in tree order.
   * These are the rh-option elements the open menu actually shows.
   */
  #slottedItems(): RhOption[] {
    return [
      this._placeholder,
      ...Array.from(this.querySelectorAll('rh-option')),
    ].filter((x): x is RhOption => !!x && !x.hidden);
  }

  /**
   * rh-option elements the combobox may focus and select.
   * An assigned array is used only when every entry is already one of those elements.
   * A detached rh-option stays on the `options` property and is left out of the menu,
   * so focus, the checkmark, and outside-click still apply to the visible rh-option elements.
   */
  #menuItems(): RhOption[] {
    const assigned = this.#options;
    const inMenu = assigned.length > 0 && assigned.every(option =>
      option === this._placeholder || (option.isConnected && this.contains(option))
    );
    return inMenu ? assigned : this.#slottedItems();
  }

  /**
   * Update options list when rh-option elements are added/removed from the default slot.
   */
  #onSlotchange() {
    if (!isServer) {
      const newOptions = this.#slottedItems();
      this.#options = newOptions;
      // Sync combobox so keyboard nav sees new options
      this.#combobox.items = this.options;
    }
  }

  /**
   * Intercept the space key during type-ahead.
   * This runs before the ComboboxController's handler, allowing us to prevent
   * the space key from being treated as a selection action (and causing the listbox to close).
   * @param event - The keyboard event to check for space key
   */
  #captureKeydown = (event: KeyboardEvent) => {
    // Only intercept space key during an active type-ahead session
    if (event.key === ' ' && this.#searchTimeout !== undefined) {
      // Prevent ComboboxController from treating this as a selection action
      event.stopPropagation();
      event.preventDefault();
      // Since stopPropagation prevents the bubble-phase handler from receiving
      // this event, we must directly process the space as a type-ahead character
      this.#handleTypeAhead(' ');
    }
  };

  get #buttonLabel(): string {
    const { selected } = this.#combobox;
    const selectedLabels = selected
        .map(opt => opt.displayLabel)
        .filter(Boolean)
        .join(', ');

    return selectedLabels
      || this.#computePlaceholderText()
      || 'Select a value';
  }

  override connectedCallback() {
    super.connectedCallback();
    this.addEventListener('keydown', this.#captureKeydown, { capture: true });
    if (!isServer) {
      this.#options = this.#slottedItems();
    }
  }

  override willUpdate() {
    this.#syncAriaHelpText();
  }

  override render() {
    const { disabled, expanded, placeholder } = this;
    const { anchor = 'bottom', alignment = 'start', styles = {} } = this.#float;
    const { height = 0, width = 0 } = isServer ? {} : (this.getBoundingClientRect?.() ?? {});
    const hasSelection = !!(Array.isArray(this.selected) ? this.selected.length : this.selected);
    const hideHelpText = this.#slots.isEmpty('help-text') && !this.helpText;
    const placeholderIsInert = !placeholder && this.#slots.isEmpty('placeholder');
    const listboxOffsetWithoutHelpText = `${height + 4 || 0}px`;
    const listboxOffsetWithHelpText = `${height - 25 || 0}px`;
    const listboxMarginBlockStart = !hideHelpText ?
      listboxOffsetWithHelpText : listboxOffsetWithoutHelpText;
    return html`
      <div id="outer"
           style="${styleMap(styles)}"
           class="${classMap({ disabled, expanded, [anchor]: !!anchor, [alignment]: !!alignment })}">
        <div id="toggle">
          <button id="toggle-button"
                  type="button"
                  @keydown="${this.#onKeydown}">
            <span id="toggle-text">
              ${this.#buttonLabel}
            </span>
            <rh-icon ?hidden="${this.state !== 'success'}"
                     class="icon-success"
                     set="ui"
                     icon="check-circle-fill">
            </rh-icon>
            <rh-icon ?hidden="${this.state !== 'warning'}"
                     class="icon-warning"
                     set="ui"
                     icon="warning-fill">
            </rh-icon>
            <rh-icon ?hidden="${this.state !== 'danger'}"
                     class="icon-danger"
                     set="ui"
                     icon="ban-fill">
            </rh-icon>
            <rh-icon id="toggle-icon" set="microns" icon="caret-down-fill"></rh-icon>
          </button>
        </div>
        <div id="listbox-container"
             ?hidden="${!expanded}"
             style="${styleMap({
               marginBlockStart: listboxMarginBlockStart,
               inlineSize: width ? `${width - 2}px` : 'auto',
             })}">
          <div id="listbox"
               @keydown="${this.#onKeydown}">
            <rh-option id="placeholder"
                       disabled
                       ?inert="${placeholderIsInert || hasSelection}"
                       ?hidden="${!placeholder && this.#slots.isEmpty('placeholder')}">
              <!-- Placeholder inline text for the select. Overrides the \`placeholder\` attribute. Screen readers announce this text as the default label when no other label is provided. -->
              <slot name="placeholder">${placeholder ?? ''}</slot>
            </rh-option>
            ${this.#combobox.renderItemsToShadowRoot()}
            <!-- Insert \`rh-option\` elements and optional \`rh-option-group\` or \`hr\` separator elements. Each \`rh-option\` must have accessible text content (slotted text or \`label\` attribute) so screen readers can announce it. -->
            <slot @slotchange="${this.#onSlotchange}"></slot>
          </div>
        </div>
        <div id="help-text" ?hidden="${hideHelpText}">
          <rh-icon ?hidden="${this.state !== 'success'}"
                   class="icon-success"
                   set="ui"
                   icon="check-circle-fill">
          </rh-icon>
          <rh-icon ?hidden="${this.state !== 'warning'}"
                   class="icon-warning"
                   set="ui"
                   icon="warning-fill">
          </rh-icon>
          <rh-icon ?hidden="${this.state !== 'danger'}"
                   class="icon-danger"
                   set="ui"
                   icon="ban-fill">
          </rh-icon>
          <!-- Insert a block element (e.g. \`<p>\`) with text that helps describe the select. Overrides the \`help-text\` attribute when slotted. Content is automatically linked to the control via \`aria-describedby\` so screen readers announce it. -->
          <slot id="help-text-content" name="help-text"><span aria-hidden="true">${this.helpText ?? ''}</span></slot>
        </div>
      </div>
    `;
  }

  override updated() {
    this.#syncToggleAccessibleName();
    this.#removeListboxAriaLabelledby();

    // Capture default value for form reset restore
    if (!isServer && !this.#defaultCaptureDone && this.options.length > 0) {
      const attr = this.getAttribute('value');
      this.#defaultValue = attr ?? this.value ?? '';
      this.#defaultCaptureDone = true;
    }
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('keydown', this.#captureKeydown, { capture: true });
  }

  protected formResetCallback() {
    this.#restoringFromReset = true;
    const defaultVal = this.#defaultValue ?? '';
    const option = this.options.find(
      opt => opt !== this._placeholder && opt.value === defaultVal
    );
    this.selected = option ? [option] : [];
  }

  protected formDisabledCallback(disabled: boolean) {
    this.disabled = disabled;
  }

  /**
   * Returns true if the element's value passes constraint validation.
   * Participates in the Constraint Validation API; updates validity state
   * before checking.
   */
  checkValidity(): boolean {
    this.#updateValidity();
    return this.#internals.checkValidity();
  }

  /**
   * Returns true if the element's value passes constraint validation.
   * If invalid, reports the problem (e.g. browser "Please fill out this field")
   * and returns false. Participates in the Constraint Validation API.
   */
  reportValidity(): boolean {
    this.#updateValidity();
    return this.#internals.reportValidity();
  }

  @observes('disabled')
  private disabledChanged() {
    this.#combobox.disabled = this.disabled;
  }

  @observes('expanded')
  private async expandedChanged(old: boolean, expanded: boolean) {
    // Don't dispach open/close events on page load:
    if (old === expanded) {
      return;
    }

    if (this.dispatchEvent(new Event(this.expanded ? 'open' : 'close'))) {
      if (expanded) {
        this.#doExpand();
      } else {
        this.#doCollapse();
        // Only return focus to the toggle when closing the listbox
        // AND focus is currently inside this element.
        if (old && this.matches(':focus-within')) {
          this._toggleButton?.focus();
        }
      }
    }
  }

  @observes('selected')
  private async selectedChanged(_prev: RhOption[], selected: RhOption[]) {
    this.value = selected.map(x => x.value).join();
    await this.updateComplete;
    this.hide();
  }

  @observes('value')
  private valueChanged() {
    this.#internals.setFormValue(this.value ?? '');

    // Don't dispatch `change` on page load or when restoring from form reset:
    if (this.#restoringFromReset) {
      this.#restoringFromReset = false;
      this.#updateValidity();
      return;
    }
    if (this.#valueObserverHadFirstRun) {
      this.dispatchEvent(new RhSelectChangeEvent());
    } else {
      this.#valueObserverHadFirstRun = true;
    }

    this.#updateValidity();
  }

  @observes('required')
  private requiredChanged() {
    this.#updateValidity();
  }

  async #doExpand() {
    try {
      await this.#float.show({ placement: 'bottom' });
      return true;
    } catch {
      return false;
    }
  }

  async #doCollapse() {
    try {
      await this.#float.hide();
      return true;
    } catch {
      return false;
    }
  }

  #computePlaceholderText() {
    const slotInShadow = this.shadowRoot?.querySelector?.<HTMLSlotElement>(
      'slot[name="placeholder"]'
    );
    const assigned = slotInShadow?.assignedNodes?.() ?? [];
    const slotText = assigned.map(n => (n as Text | HTMLElement).textContent ?? '').join('').trim();
    return this.placeholder
      || slotText
      || this.#combobox.items
          .filter(this.#isNotPlaceholderOption)
          .at(0)
          ?.value
      || '';
  }

  /**
   * Resolved label for the toggle button's accessible name.
   * Order: author (aria-label, aria-labelledby) → associated <label>'s → accessible-label → placeholder → fallback.
   * Returns a single string so we can always set aria-label on the button (avoids cross-root
   * issues with ariaLabelledByElements when the label is in light DOM and the button is in shadow).
   */
  #getResolvedToggleLabelText(): string {
    const host = this as HTMLElement;

    const authorAriaLabel = host.getAttribute?.('aria-label')?.trim();
    if (authorAriaLabel) {
      return authorAriaLabel;
    }

    const authorLabelledBy = host.ariaLabelledByElements;
    if (authorLabelledBy?.length) {
      return this.#getLabelTextFromElements([...authorLabelledBy]);
    }

    const associatedLabels = InternalsController.getLabels(this);
    if (associatedLabels?.length) {
      return this.#getLabelTextFromElements(associatedLabels);
    }

    if (this.accessibleLabel?.trim()) {
      return this.accessibleLabel.trim();
    }

    // Placeholder for labelling: attribute then slot content only (not first-option fallback).
    const placeholderForLabel =
      this.placeholder?.trim()
      || this.#slots.getSlotted('placeholder').map(x => x.textContent ?? '').join(' ').trim();
    if (placeholderForLabel) {
      return placeholderForLabel;
    }

    return 'Select a value';
  }

  /**
   * Returns text from an element using only its direct text-node children.
   * Skips all element nodes (no descent into children). Use for wrapping labels
   * so we don't include the control's content (e.g. option text) in the label.
   * @param element - The element to get text from (e.g. a <label>).
   */
  #getTextWithoutDescendantElements(element: Element): string {
    let text = '';
    for (const node of element.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) {
        text += node.textContent ?? '';
      }
    }
    return text.trim();
  }

  /**
   * Concatenates visible text from label elements (e.g. for author aria-labelledby).
   * @param elements - Label elements to derive text from (aria-label or textContent).
   */
  #getLabelTextFromElements(elements: Element[]): string {
    return elements
        .map((el: Element) => {
          if (!(el instanceof HTMLElement) || el.hidden) {
            return '';
          }
          const ariaLabel = el.getAttribute?.('aria-label');
          if (ariaLabel) {
            return ariaLabel.trim();
          }
          // When the label wraps the host, use only direct text nodes and skip elements.
          if (el.contains(this)) {
            return this.#getTextWithoutDescendantElements(el);
          }
          return (el.textContent ?? '').trim();
        })
        .filter(Boolean)
        .join(' ')
        .trim() || '';
  }

  /**
   * Applies the resolved label to the toggle button so the combobox has the correct
   * accessible name (per APG). We always set aria-label so the name is discernible
   * Overrides any empty aria-labelledby attributes incorrectly set by the controller.
   */
  #syncToggleAccessibleName() {
    const btn = this._toggleButton;
    if (!btn) {
      return;
    }

    const labelText = this.#getResolvedToggleLabelText();
    btn.ariaLabel = labelText;
    btn.removeAttribute('aria-labelledby');
  }

  /**
   * Removes blank aria-labelledby attribute on listbox
   */
  #removeListboxAriaLabelledby() {
    const listbox = this._listbox;
    if (listbox && listbox.getAttribute('aria-labelledby') === '') {
      listbox.removeAttribute('aria-labelledby');
    }
  }

  /**
   * Syncs ElementInternals ariaRequired and constraint validity with the
   * required property and current value. When required is true and value is
   * empty, marks the control invalid with valueMissing so the browser can
   * show "Please fill out this field" on reportValidity() or form submit.
   */
  #updateValidity() {
    this.#internals.ariaRequired = this.required ? 'true' : 'false';
    const valueIsEmpty = this.value === undefined || this.value === '';
    if (this.required && valueIsEmpty) {
      this.#internals.setValidity(
        { valueMissing: true },
        'Please fill out this field.'
      );
    } else {
      this.#internals.setValidity({});
    }
  }

  /**
   * Automatically assign aria-describedby/aria-description via ElementInternals when
   * consumers add the `help-text` attribute or slot content into the `help-text` slot.
   */
  #syncAriaHelpText() {
    const noSlottedHelp = this.#slots.isEmpty('help-text');
    const noHelpText = !this.helpText;

    if (noSlottedHelp && noHelpText) {
      this.#internals.ariaDescription = '';
      this.#internals.ariaDescribedByElements = [];
      return;
    }

    if (!noSlottedHelp) {
      this.#syncAriaFromSlottedHelp();
      return;
    }

    this.#syncAriaFromHelpTextAttr();
  }

  /**
   * Sets aria-describedby from elements in the `help-text` slot.
   */
  #syncAriaFromSlottedHelp() {
    this.#internals.ariaDescribedByElements = this.#slots.getSlotted('help-text');
    this.#internals.ariaDescription = '';
  }

  /**
   * Sets aria-description from the help-text attribute.
   * Used when consumers add the `help-text` attribute to rh-select.
   */
  #syncAriaFromHelpTextAttr() {
    if ('ariaDescription' in (globalThis.ElementInternals?.prototype ?? {})) {
      this.#internals.ariaDescription = this.helpText ?? '';
    } else {
      this.setAttribute('aria-description', this.helpText ?? '');
    }
    this.#internals.ariaDescribedByElements = [];
  }

  /**
   * Checks if an option is currently focused.
   * @param option - The option to check
   * @returns True if the option is focused
   */
  #isOptionFocused(option: RhOption): boolean {
    return option === document.activeElement
      || option.shadowRoot?.activeElement != null
      || option.matches(':focus-within');
  }

  /**
   * Gets all focusable options
   * @returns Array of focusable options
   */
  #getFocusableOptions(): RhOption[] {
    // Use the visible rows. `options` may hold a detached assignment.
    return this.#menuItems().filter(option =>
      option !== this._placeholder && !option.disabled
    );
  }

  /**
   * Handles keydown events on the toggle button and listbox.
   * - Arrow keys on the toggle button open the listbox (if needed) and move
   *   focus into it, bridging a gap where the ComboboxController does not
   *   transfer focus when the listbox is already expanded (via show/toggle methods).
   * - Printable characters (except Space) delegate to type-ahead logic.
   *   Space is left to normal combobox behavior (open/select); during an
   *   active type-ahead session it is handled in `#captureKeydown` instead.
   * @param event - The keyboard event to handle
   */
  #onKeydown(event: KeyboardEvent) {
    // The combobox controller closes on Escape only from its own listbox listener.
    // A click moves focus to the placeholder, and that listener does not run for the key.
    if (event.key === 'Escape' && this.expanded) {
      event.preventDefault();
      event.stopPropagation();
      this.hide();
      return;
    }
    // Arrow keys on the toggle button should open the listbox (if needed)
    // and move focus into it. The ComboboxController's toggle-button handler
    // only opens the listbox but never moves focus; #doExpand intentionally
    // does not auto-focus so that Enter/Space/click keep focus on the toggle.
    // We handle focus transfer here so a single ArrowDown/ArrowUp enters the listbox.
    if (event.target === this._toggleButton
        && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      event.preventDefault();
      event.stopPropagation();

      // Open if needed, wait for the listbox to render, then focus.
      if (!this.expanded) {
        this.expanded = true;
      }
      this.updateComplete.then(() => {
        // When an option is selected, resume from that option.
        // Otherwise start at the placeholder (first item in the list).
        // The placeholder is hidden/inert when no placeholder text exists
        // or when a selection exists, so check before using it.
        const ph = this._placeholder;
        const placeholderFocusable = ph && !ph.hidden && !ph.hasAttribute('inert');
        const target = this.selected.at(0)
          ?? (placeholderFocusable ? ph : undefined)
          ?? this.#getFocusableOptions().at(0);
        target?.focus();
      });
      return;
    }

    // Printable keys only; exclude Space so it is not swallowed as type-ahead here.
    const isPrintable = event.key.length === 1
      && event.key !== ' '
      && !event.ctrlKey
      && !event.altKey
      && !event.metaKey;

    if (isPrintable) {
      event.preventDefault();
      event.stopPropagation();
      this.#handleTypeAhead(event.key);
    }
  }

  /**
   * Handles type-ahead navigation per APG Select-Only Combobox pattern.
   * - Opens the listbox if not already displayed
   * - Accumulates characters typed in quick succession
   * - Cycles through options when the same character is typed repeatedly
   * @param char - The printable character that was typed
   */
  async #handleTypeAhead(char: string) {
    if (this.#searchTimeout !== undefined) {
      clearTimeout(this.#searchTimeout);
    }

    const lowerChar = char.toLowerCase();

    const focusableOptions = this.#getFocusableOptions();

    // TYPE-AHEAD MODES:
    // 1. CYCLING: Press "A" repeatedly to cycle through options starting with "A"
    // 2. ACCUMULATION: Type "App" to jump to "Apple"
    //
    // Cycling requires the listbox to be open. We detect cycling in two cases:
    // - Traditional: User types same char repeatedly (e.g., "A", "A", "A")
    // - From focused: User typed a word, waited, then typed its first letter again
    //   (e.g., typed "Apple", waited, pressed "A" → go to "Apricot")
    const searchIsRepeatedChar = this.#searchString === ''
      || this.#searchString === lowerChar.repeat(this.#searchString.length);

    // Only allow traditional repeat cycling when listbox is already open
    // This prevents: close listbox, press "A" → cycling instead of fresh search
    const isTraditionalRepeat = lowerChar === this.#lastSearchChar
      && searchIsRepeatedChar
      && this.expanded;

    // Check if we should cycle from the currently focused item
    // This handles: type "Apple", wait, press "A" → should go to Apricot
    // BUT only if the previous search was also a cycling operation (single char)
    // AND the listbox is already open
    // This prevents: type "Item 5", wait, type "Item 3" → incorrectly cycling on "I"
    const currentFocused = this.#getCurrentlyFocusedOption(focusableOptions);
    const focusedStartsWithChar = currentFocused?.displayLabel.toLowerCase().startsWith(lowerChar);
    const shouldCycleFromFocused = this.#searchString === ''
      && focusedStartsWithChar
      && this.#lastSearchWasCycling
      && this.expanded;

    const isRepeatedChar = isTraditionalRepeat || shouldCycleFromFocused;

    if (isRepeatedChar) {
      // Cycling mode: find next option starting with this character
      // This handles "A", "A", "A" cycling through items starting with "A"
      const match = this.#findMatchingOption(lowerChar, true, focusableOptions);
      if (match) {
        await this.#focusOption(match);
      }
      // Mark that this search was a cycling operation
      this.#lastSearchWasCycling = true;
    } else {
      // Accumulation mode: append characters and find first match
      // This handles typing "Apple" to search for "Apple"
      this.#searchString = this.#searchString + lowerChar;

      const match = this.#findMatchingOption(this.#searchString, false, focusableOptions);
      if (match) {
        await this.#focusOption(match);
      }

      this.#lastSearchWasCycling = false;
    }

    // Track the last character for detecting repeated chars
    this.#lastSearchChar = lowerChar;

    // Reset search string after 500ms of inactivity
    this.#searchTimeout = window.setTimeout(() => {
      this.#searchString = '';
      this.#searchTimeout = undefined;
    }, 500);
  }

  /**
   * Focuses the given option, opening the listbox if needed.
   * @param option - The option to focus
   */
  async #focusOption(option: RhOption) {
    if (!this.expanded) {
      this.expanded = true;
      await this.updateComplete;
    }
    option.focus();
  }

  /**
   * Gets the currently focused option, checking various focus states.
   * @param focusableOptions - Pre-filtered list of focusable options
   * @returns The focused option, or undefined if none is focused
   */
  #getCurrentlyFocusedOption(focusableOptions: RhOption[]): RhOption | undefined {
    return focusableOptions.find(option => this.#isOptionFocused(option));
  }

  /**
   * Finds a matching option based on the search string.
   * @param searchString - The string to match against option labels (lowercase)
   * @param cycling - If true, finds the next matching option after the current focus
   * @param focusableOptions - Pre-filtered list of focusable options
   * @returns The matching option, or undefined if no match found
   */
  #findMatchingOption(
    searchString: string,
    cycling: boolean,
    focusableOptions: RhOption[],
  ): RhOption | undefined {
    if (focusableOptions.length === 0) {
      return undefined;
    }

    const optionsWithLabels = focusableOptions.map(option => ({
      option,
      label: option.displayLabel.toLowerCase(),
    }));

    const matchingOptions = optionsWithLabels
        .filter(({ label }) => label.startsWith(searchString))
        .map(({ option }) => option);

    if (matchingOptions.length === 0) {
      return undefined;
    }

    if (cycling) {
      // Cycling mode: find the next matching option
      const currentlyFocused = focusableOptions.find(option => this.#isOptionFocused(option));

      // If the listbox is closed, use the selected option as the starting point for cycling
      const startingOption = currentlyFocused ?? this.selected.at(0);

      if (startingOption && matchingOptions.includes(startingOption)) {
        const currentIndex = matchingOptions.indexOf(startingOption);

        // Cycle to the next one (including wrapping around to start)
        const nextIndex = (currentIndex + 1) % matchingOptions.length;
        return matchingOptions[nextIndex];
      }
    }

    return matchingOptions[0];
  }

  /**
   * Opens the dropdown
   */
  async show(): Promise<void> {
    this.expanded = true;
    await this.updateComplete;
  }

  /**
   * Closes the dropdown
   */
  async hide(): Promise<void> {
    this.expanded = false;
    await this.updateComplete;
  }

  /**
   * Toggles the dropdown based on current state
   */
  async toggle(): Promise<void> {
    if (this.expanded) {
      await this.hide();
    } else {
      await this.show();
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'rh-select': RhSelect;
  }
}
