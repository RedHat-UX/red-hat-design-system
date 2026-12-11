import { expect, html, nextFrame } from '@open-wc/testing';
import { createFixture } from '@patternfly/pfe-tools/test/create-fixture.js';
import { sendKeys } from '@web/test-runner-commands';
import { clickElementAtCenter } from '@patternfly/pfe-tools/test/utils.js';
import { a11ySnapshot, querySnapshot } from '@patternfly/pfe-tools/test/a11y-snapshot.js';

import { RhSelect } from '@rhds/elements/rh-select/rh-select.js';
import type { RhOption } from '@rhds/elements/rh-select/rh-option.js';
import type { RhOptionGroup } from '@rhds/elements/rh-select/rh-option-group.js';

const RhOptionClass = customElements.get('rh-option')!;
const RhOptionGroupClass = customElements.get('rh-option-group')!;

function press(key: string) {
  return async function() {
    await sendKeys({ press: key });
  };
}

async function create3OptionFixture() {
  const container = await createFixture<HTMLDivElement>(html`
    <div>
      <label for="select">label</label>
      <rh-select id="select" placeholder="placeholder">
        <rh-option>one</rh-option>
        <rh-option>two</rh-option>
        <rh-option>three</rh-option>
      </rh-select>
    </div>
  `);
  const element = container.querySelector('rh-select')!;
  await element.updateComplete;
  return { container, element };
}

async function create5OptionFixture() {
  const container = await createFixture<HTMLDivElement>(html`
    <div>
      <label for="select">label</label>
      <rh-select id="select" placeholder="placeholder">
        <rh-option>one</rh-option>
        <rh-option>two</rh-option>
        <rh-option>three</rh-option>
        <rh-option>four</rh-option>
        <rh-option>five</rh-option>
      </rh-select>
    </div>
  `);
  const element = container.querySelector('rh-select')!;
  await element.updateComplete;
  return { container, element };
}

describe('<rh-select>', function() {
  describe('simply instantiating', function() {
    let element: RhSelect;

    it('imperatively instantiates', function() {
      expect(document.createElement('rh-select')).to.be.an.instanceof(RhSelect);
    });

    it('should upgrade', async function() {
      element = await createFixture<RhSelect>(html`<rh-select></rh-select>`);
      const klass = customElements.get('rh-select');
      expect(element)
          .to.be.an.instanceOf(klass)
          .and
          .to.be.an.instanceOf(RhSelect);
    });
  });

  describe('<rh-option>', function() {
    it('imperatively instantiates', function() {
      expect(document.createElement('rh-option')).to.be.an.instanceof(RhOptionClass);
    });

    it('should upgrade', async function() {
      const element = await createFixture<RhOption>(html`<rh-option>Test</rh-option>`);
      const klass = customElements.get('rh-option');
      expect(element)
          .to.be.an.instanceOf(klass)
          .and
          .to.be.an.instanceOf(RhOptionClass);
    });
  });

  describe('<rh-option-group>', function() {
    it('imperatively instantiates', function() {
      expect(document.createElement('rh-option-group')).to.be.an.instanceof(RhOptionGroupClass);
    });

    it('should upgrade', async function() {
      const element = await createFixture<RhOptionGroup>(html`
        <rh-option-group label="Group">
          <rh-option>Test</rh-option>
        </rh-option-group>
      `);
      const klass = customElements.get('rh-option-group');
      expect(element)
          .to.be.an.instanceOf(klass)
          .and
          .to.be.an.instanceOf(RhOptionGroupClass);
    });
  });

  describe('<rh-select> with label and options', function() {
    let element: RhSelect;

    beforeEach(async function() {
      ({ element } = await create5OptionFixture());
    });

    it('should be accessible', async function() {
      await expect(element).to.be.accessible();
    });
  });

  describe('<rh-select> with <rh-option-group>', function() {
    let element: RhSelect;

    beforeEach(async function() {
      const container = await createFixture<HTMLDivElement>(html`
        <div>
          <label for="select">label</label>
          <rh-select id="select" placeholder="placeholder">
            <rh-option>one</rh-option>
            <rh-option-group label="group">
              <rh-option>two</rh-option>
              <rh-option>three</rh-option>
              <rh-option>four</rh-option>
            </rh-option-group>
            <rh-option>five</rh-option>
          </rh-select>
        </div>
      `);
      element = container.querySelector('rh-select')!;
      await element.updateComplete;
    });

    it('should be accessible', async function() {
      await expect(element).to.be.accessible();
    });
  });

  describe('placeholder attribute', function() {
    let element: RhSelect;

    beforeEach(async function() {
      const container = await createFixture<HTMLDivElement>(html`
        <div>
          <label for="select">label</label>
          <rh-select id="select" placeholder="Select an option">
            <rh-option>one</rh-option>
            <rh-option>two</rh-option>
            <rh-option>three</rh-option>
          </rh-select>
        </div>
      `);
      element = container.querySelector('rh-select')!;
      await element.updateComplete;
    });

    it('displays placeholder text in toggle button when nothing is selected', function() {
      const toggleButton = element.shadowRoot?.querySelector('#toggle-button');
      expect(toggleButton?.textContent?.trim()).to.include('Select an option');
    });
  });

  describe('expanded property', function() {
    let element: RhSelect;

    beforeEach(async function() {
      ({ element } = await create3OptionFixture());
    });

    it('is false initially', function() {
      expect(element.expanded).to.be.false;
    });

    it('is true after calling show()', async function() {
      await element.show();
      expect(element.expanded).to.be.true;
    });

    it('is false after calling hide()', async function() {
      await element.show();
      expect(element.expanded).to.be.true;
      await element.hide();
      expect(element.expanded).to.be.false;
    });
  });

  describe('<rh-option disabled>', function() {
    let element: RhSelect;
    let disabledOption: RhOption;

    beforeEach(async function() {
      const container = await createFixture<HTMLDivElement>(html`
        <div>
          <label for="select">label</label>
          <rh-select id="select" placeholder="placeholder">
            <rh-option>one</rh-option>
            <rh-option disabled>two (disabled)</rh-option>
            <rh-option>three</rh-option>
          </rh-select>
        </div>
      `);
      element = container.querySelector('rh-select')!;
      disabledOption = element.querySelectorAll('rh-option')[1] as RhOption;
      await element.updateComplete;
    });

    it('cannot be selected via keyboard', async function() {
      await element.show();
      await element.updateComplete;
      disabledOption.focus();
      await sendKeys({ press: 'Enter' });
      await element.updateComplete;
      expect(element.selected).to.not.include(disabledOption);
      expect(element.value).to.not.equal('two (disabled)');
    });

    it('cannot be selected via mouse click', async function() {
      await element.show();
      await element.updateComplete;
      await clickElementAtCenter(disabledOption);
      await element.updateComplete;
      expect(element.selected).to.not.include(disabledOption);
      expect(element.value).to.not.equal('two (disabled)');
    });
  });

  describe('keyboard navigation', function() {
    let element: RhSelect;
    const updateComplete = () => element.updateComplete;
    const focus = () => element.focus();

    beforeEach(async function() {
      ({ element } = await create5OptionFixture());
    });

    describe('opening the listbox', function() {
      beforeEach(focus);
      beforeEach(updateComplete);

      describe('ArrowDown', function() {
        beforeEach(press('ArrowDown'));
        beforeEach(updateComplete);

        it('opens the listbox', function() {
          expect(element.expanded).to.be.true;
        });

        it('focuses the first option (placeholder)', async function() {
          const snapshot = await a11ySnapshot();
          expect(snapshot).axTreeFocusedNode.to.have.axName('placeholder');
        });
      });

      describe('ArrowUp', function() {
        beforeEach(press('ArrowUp'));
        beforeEach(updateComplete);

        it('opens the listbox', function() {
          expect(element.expanded).to.be.true;
        });

        it('focuses the first option', async function() {
          const snapshot = await a11ySnapshot();
          expect(snapshot).axTreeFocusedNode.to.have.axName('placeholder');
        });
      });

      describe('Enter', function() {
        beforeEach(press('Enter'));
        beforeEach(updateComplete);

        it('opens the listbox', function() {
          expect(element.expanded).to.be.true;
        });
      });

      describe('Space', function() {
        beforeEach(press(' '));
        beforeEach(updateComplete);

        it('opens the listbox', function() {
          expect(element.expanded).to.be.true;
        });
      });
    });

    describe('navigation within open listbox', function() {
      beforeEach(focus);
      beforeEach(updateComplete);
      beforeEach(press('ArrowDown'));
      beforeEach(updateComplete);

      describe('ArrowDown', function() {
        beforeEach(press('ArrowDown'));
        beforeEach(updateComplete);

        it('moves focus to next option', async function() {
          const snapshot = await a11ySnapshot();
          expect(snapshot).axTreeFocusedNode.to.have.axName('one');
        });

        describe('ArrowDown again', function() {
          beforeEach(press('ArrowDown'));
          beforeEach(updateComplete);

          it('moves focus to next option', async function() {
            const snapshot = await a11ySnapshot();
            expect(snapshot).axTreeFocusedNode.to.have.axName('two');
          });
        });
      });

      describe('ArrowUp', function() {
        beforeEach(press('ArrowDown'));
        beforeEach(updateComplete);
        beforeEach(press('ArrowDown'));
        beforeEach(updateComplete);
        beforeEach(press('ArrowUp'));
        beforeEach(updateComplete);

        it('moves focus to previous option', async function() {
          const snapshot = await a11ySnapshot();
          expect(snapshot).axTreeFocusedNode.to.have.axName('one');
        });
      });

      describe('Home', function() {
        beforeEach(press('ArrowDown'));
        beforeEach(updateComplete);
        beforeEach(press('ArrowDown'));
        beforeEach(updateComplete);
        beforeEach(press('Home'));
        beforeEach(updateComplete);

        it('moves focus to first option', async function() {
          const snapshot = await a11ySnapshot();
          expect(snapshot).axTreeFocusedNode.to.have.axName('placeholder');
        });
      });

      describe('End', function() {
        beforeEach(press('End'));
        beforeEach(updateComplete);

        it('moves focus to last option', async function() {
          const snapshot = await a11ySnapshot();
          expect(snapshot).axTreeFocusedNode.to.have.axName('five');
        });
      });
    });

    describe('selection', function() {
      beforeEach(focus);
      beforeEach(updateComplete);
      beforeEach(press('ArrowDown'));
      beforeEach(updateComplete);
      beforeEach(press('ArrowDown'));
      beforeEach(updateComplete);

      describe('Enter', function() {
        beforeEach(press('Enter'));
        beforeEach(updateComplete);
        beforeEach(nextFrame);

        it('selects the focused option', function() {
          expect(element.value).to.equal('one');
        });

        it('closes the listbox', function() {
          expect(element.expanded).to.be.false;
        });

        it('updates selected array', function() {
          expect(element.selected.length).to.equal(1);
          expect(element.selected[0].value).to.equal('one');
        });

        it('displays selected option in toggle button', function() {
          const toggleButton = element.shadowRoot?.querySelector('#toggle-button');
          expect(toggleButton?.textContent?.trim()).to.include('one');
        });
      });

      describe('Space', function() {
        beforeEach(press(' '));
        beforeEach(updateComplete);
        beforeEach(nextFrame);

        it('selects the focused option', function() {
          expect(element.value).to.equal('one');
        });

        it('closes the listbox', function() {
          expect(element.expanded).to.be.false;
        });
      });
    });

    describe('closing without selection', function() {
      beforeEach(focus);
      beforeEach(updateComplete);
      beforeEach(press('ArrowDown'));
      beforeEach(updateComplete);

      describe('Escape', function() {
        beforeEach(press('Escape'));
        beforeEach(updateComplete);
        beforeEach(nextFrame);

        it('closes the listbox', function() {
          expect(element.expanded).to.be.false;
        });

        it('does not select anything', function() {
          expect(element.value).to.equal('');
          expect(element.selected.length).to.equal(0);
        });

        it('returns focus to toggle button', async function() {
          const snapshot = await a11ySnapshot();
          expect(snapshot).axTreeFocusedNode.to.have.axRole('combobox');
        });
      });

      describe('Tab', function() {
        beforeEach(press('Tab'));
        beforeEach(updateComplete);
        beforeEach(nextFrame);

        it('closes the listbox', function() {
          expect(element.expanded).to.be.false;
        });
      });
    });
  });

  describe('mouse interaction', function() {
    let element: RhSelect;

    beforeEach(async function() {
      ({ element } = await create3OptionFixture());
    });

    describe('clicking toggle button', function() {
      it('opens the listbox', async function() {
        const toggleButton = element.shadowRoot!.querySelector('#toggle-button') as HTMLElement;
        await clickElementAtCenter(toggleButton);
        await element.updateComplete;
        expect(element.expanded).to.be.true;
      });

      it('closes the listbox when clicked again', async function() {
        const toggleButton = element.shadowRoot!.querySelector('#toggle-button') as HTMLElement;
        await clickElementAtCenter(toggleButton);
        await element.updateComplete;
        expect(element.expanded).to.be.true;
        await clickElementAtCenter(toggleButton);
        await element.updateComplete;
        expect(element.expanded).to.be.false;
      });

      // A click moves focus to the placeholder. The combobox controller's
      // listbox Escape listener does not run for that key, so this handler
      // on the select has to close the menu.
      it('closes the listbox when Escape is pressed after a click', async function() {
        const toggleButton = element.shadowRoot!.querySelector('#toggle-button') as HTMLElement;
        await clickElementAtCenter(toggleButton);
        await element.updateComplete;
        await nextFrame();
        expect(element.expanded).to.be.true;

        await sendKeys({ press: 'Escape' });
        await element.updateComplete;
        await nextFrame();

        expect(element.expanded).to.be.false;
        const snapshot = await a11ySnapshot();
        expect(snapshot).axTreeFocusedNode.to.have.axRole('combobox');
      });
    });

    describe('clicking an option', function() {
      it('selects the option and closes the listbox', async function() {
        await element.show();
        await element.updateComplete;
        const option = element.querySelectorAll('rh-option')[1] as RhOption;
        await clickElementAtCenter(option);
        await element.updateComplete;
        await nextFrame();

        expect(element.value).to.equal('two');
        expect(element.selected.length).to.equal(1);
        expect(element.selected[0].value).to.equal('two');
        expect(element.expanded).to.be.false;

        const toggleButton = element.shadowRoot?.querySelector('#toggle-button');
        expect(toggleButton?.textContent?.trim()).to.include('two');
      });
    });
  });

  describe('toggle() method', function() {
    let element: RhSelect;

    beforeEach(async function() {
      ({ element } = await create3OptionFixture());
    });

    it('opens the listbox when closed', async function() {
      expect(element.expanded).to.be.false;
      await element.toggle();
      expect(element.expanded).to.be.true;
    });

    it('closes the listbox when open', async function() {
      await element.toggle();
      expect(element.expanded).to.be.true;
      await element.toggle();
      expect(element.expanded).to.be.false;
    });
  });

  describe('show/hide/toggle focus behavior', function() {
    let element: RhSelect;
    let externalBtn: HTMLButtonElement;
    const updateComplete = () => element.updateComplete;

    beforeEach(async function() {
      const container = await createFixture<HTMLDivElement>(html`
        <div>
          <button id="external-btn">External</button>
          <label for="select">label</label>
          <rh-select id="select" placeholder="placeholder">
            <rh-option>one</rh-option>
            <rh-option>two</rh-option>
          </rh-select>
        </div>
      `);
      element = container.querySelector('rh-select')!;
      externalBtn = container.querySelector('#external-btn')!;
      await element.updateComplete;
    });

    it('show() does not steal focus from an external element', async function() {
      externalBtn.focus();
      expect(document.activeElement).to.equal(externalBtn);
      await element.show();
      expect(document.activeElement).to.equal(externalBtn);
    });

    it('hide() does not steal focus from an external element', async function() {
      externalBtn.focus();
      await element.show();
      // Focus should still be on the external button after show
      expect(document.activeElement).to.equal(externalBtn);
      await element.hide();
      expect(document.activeElement).to.equal(externalBtn);
    });

    it('toggle() to open does not steal focus from an external element', async function() {
      externalBtn.focus();
      expect(document.activeElement).to.equal(externalBtn);
      await element.toggle();
      expect(element.expanded).to.be.true;
      expect(document.activeElement).to.equal(externalBtn);
    });

    it('toggle() to close does not steal focus from an external element', async function() {
      externalBtn.focus();
      await element.toggle();
      expect(element.expanded).to.be.true;
      await element.toggle();
      expect(element.expanded).to.be.false;
      expect(document.activeElement).to.equal(externalBtn);
    });

    it('Escape inside listbox still returns focus to the toggle', async function() {
      element.focus();
      await updateComplete();
      await sendKeys({ press: 'ArrowDown' });
      await updateComplete();
      await sendKeys({ press: 'Escape' });
      await updateComplete();
      await nextFrame();

      expect(element.expanded).to.be.false;
      const snapshot = await a11ySnapshot();
      expect(snapshot).axTreeFocusedNode.to.have.axRole('combobox');
    });

    it('ArrowDown on toggle enters already-open listbox', async function() {
      await element.show();
      await updateComplete();
      element.focus();
      await updateComplete();
      await sendKeys({ press: 'ArrowDown' });
      await updateComplete();

      expect(element.expanded).to.be.true;
      const snapshot = await a11ySnapshot();
      expect(snapshot).axTreeFocusedNode.to.have.axName('placeholder');
    });

    it('ArrowUp on toggle enters already-open listbox', async function() {
      await element.show();
      await updateComplete();
      element.focus();
      await updateComplete();
      await sendKeys({ press: 'ArrowUp' });
      await updateComplete();

      expect(element.expanded).to.be.true;
      const snapshot = await a11ySnapshot();
      expect(snapshot).axTreeFocusedNode.to.have.axName('placeholder');
    });
  });

  describe('arrow keys without placeholder', function() {
    let element: RhSelect;
    const updateComplete = () => element.updateComplete;

    beforeEach(async function() {
      const container = await createFixture<HTMLDivElement>(html`
        <div>
          <label for="select">label</label>
          <rh-select id="select">
            <rh-option>one</rh-option>
            <rh-option>two</rh-option>
            <rh-option>three</rh-option>
          </rh-select>
        </div>
      `);
      element = container.querySelector('rh-select')!;
      await element.updateComplete;
    });

    it('ArrowDown focuses the first option', async function() {
      element.focus();
      await updateComplete();
      await sendKeys({ press: 'ArrowDown' });
      await updateComplete();

      expect(element.expanded).to.be.true;
      const snapshot = await a11ySnapshot();
      expect(snapshot).axTreeFocusedNode.to.have.axName('one');
    });

    it('ArrowUp focuses the first option', async function() {
      element.focus();
      await updateComplete();
      await sendKeys({ press: 'ArrowUp' });
      await updateComplete();

      expect(element.expanded).to.be.true;
      const snapshot = await a11ySnapshot();
      expect(snapshot).axTreeFocusedNode.to.have.axName('one');
    });

    it('arrow keys navigate after opening without placeholder', async function() {
      element.focus();
      await updateComplete();
      await sendKeys({ press: 'ArrowDown' });
      await updateComplete();
      await sendKeys({ press: 'ArrowDown' });
      await updateComplete();

      const snapshot = await a11ySnapshot();
      expect(snapshot).axTreeFocusedNode.to.have.axName('two');
    });
  });

  describe('arrow keys resume from selected option', function() {
    let element: RhSelect;
    const updateComplete = () => element.updateComplete;

    beforeEach(async function() {
      const container = await createFixture<HTMLDivElement>(html`
        <div>
          <label for="select">label</label>
          <rh-select id="select" placeholder="placeholder">
            <rh-option>one</rh-option>
            <rh-option>two</rh-option>
            <rh-option>three</rh-option>
          </rh-select>
        </div>
      `);
      element = container.querySelector('rh-select')!;
      await element.updateComplete;
    });

    it('ArrowDown focuses previously selected option after reopen', async function() {
      element.focus();
      await updateComplete();
      // Open, navigate to "two", select it
      await sendKeys({ press: 'ArrowDown' });
      await updateComplete();
      await sendKeys({ press: 'ArrowDown' });
      await updateComplete();
      await sendKeys({ press: 'ArrowDown' });
      await updateComplete();
      await sendKeys({ press: 'Enter' });
      await updateComplete();
      await nextFrame();

      expect(element.value).to.equal('two');
      expect(element.expanded).to.be.false;

      // Reopen with ArrowDown — should resume at "two"
      await sendKeys({ press: 'ArrowDown' });
      await updateComplete();

      expect(element.expanded).to.be.true;
      const snapshot = await a11ySnapshot();
      expect(snapshot).axTreeFocusedNode.to.have.axName('two');
    });
  });

  describe('<rh-option-group disabled>', function() {
    let element: RhSelect;

    beforeEach(async function() {
      const container = await createFixture<HTMLDivElement>(html`
        <div>
          <label for="select">label</label>
          <rh-select id="select" placeholder="placeholder">
            <rh-option>one</rh-option>
            <rh-option-group label="group" disabled>
              <rh-option>two</rh-option>
              <rh-option>three</rh-option>
            </rh-option-group>
            <rh-option>four</rh-option>
          </rh-select>
        </div>
      `);
      element = container.querySelector('rh-select')!;
      await element.updateComplete;
    });

    it('prevents selection of child options via keyboard', async function() {
      await element.show();
      await element.updateComplete;
      const disabledOption = element.querySelector('rh-option-group rh-option') as RhOption;
      disabledOption.focus();
      await sendKeys({ press: 'Enter' });
      await element.updateComplete;
      expect(element.selected).to.not.include(disabledOption);
      expect(element.value).to.not.equal('two');
    });

    it('updates child options when group disabled is toggled', async function() {
      const group = element.querySelector('rh-option-group') as RhOptionGroup;
      const childOptions = Array.from(group.querySelectorAll('rh-option')) as RhOption[];

      // Group starts disabled: children should be disabled
      expect(group.disabled).to.be.true;
      for (const opt of childOptions) {
        expect(opt.disabled).to.be.true;
      }

      // Remove disabled from group: children should become enabled
      group.removeAttribute('disabled');
      await group.updateComplete;
      expect(group.disabled).to.be.false;
      for (const opt of childOptions) {
        expect(opt.disabled).to.be.false;
      }

      // Set disabled again: children should become disabled
      group.setAttribute('disabled', '');
      await group.updateComplete;
      expect(group.disabled).to.be.true;
      for (const opt of childOptions) {
        expect(opt.disabled).to.be.true;
      }
    });

    it('disables rh-options appended while the group is disabled', async function() {
      const group = element.querySelector('rh-option-group') as RhOptionGroup;
      const appended = document.createElement('rh-option') as RhOption;
      appended.textContent = 'appended';
      appended.value = 'appended';
      group.appendChild(appended);
      await group.updateComplete;
      await nextFrame();
      expect(group.disabled).to.be.true;
      expect(appended.disabled).to.be.true;
    });
  });

  describe('<rh-option-group> navigation', function() {
    let element: RhSelect;
    const updateComplete = () => element.updateComplete;
    const focus = () => element.focus();

    beforeEach(async function() {
      const container = await createFixture<HTMLDivElement>(html`
        <div>
          <label for="select">label</label>
          <rh-select id="select" placeholder="placeholder">
            <rh-option>one</rh-option>
            <rh-option-group label="group">
              <rh-option>two</rh-option>
              <rh-option>three</rh-option>
            </rh-option-group>
            <rh-option>four</rh-option>
          </rh-select>
        </div>
      `);
      element = container.querySelector('rh-select')!;
      await element.updateComplete;
    });

    it('can navigate to options inside the group', async function() {
      focus();
      await updateComplete();
      await sendKeys({ press: 'ArrowDown' });
      await updateComplete();
      // Navigate: placeholder -> one -> two (inside group)
      await sendKeys({ press: 'ArrowDown' });
      await updateComplete();
      await sendKeys({ press: 'ArrowDown' });
      await updateComplete();

      const snapshot = await a11ySnapshot();
      expect(snapshot).axTreeFocusedNode.to.have.axName('two');
    });
  });

  describe('events', function() {
    let element: RhSelect;

    beforeEach(async function() {
      ({ element } = await create3OptionFixture());
    });

    it('fires "open" event when listbox opens', async function() {
      let fired = false;
      element.addEventListener('open', () => fired = true);
      await element.show();
      expect(fired).to.be.true;
    });

    it('fires "close" event when listbox closes', async function() {
      await element.show();
      let fired = false;
      element.addEventListener('close', () => fired = true);
      await element.hide();
      expect(fired).to.be.true;
    });

    it('fires "change" event when selection changes', async function() {
      let fired = false;
      element.addEventListener('change', () => fired = true);
      await element.show();
      await element.updateComplete;
      const option = element.querySelectorAll('rh-option')[0] as RhOption;
      await clickElementAtCenter(option);
      await element.updateComplete;
      expect(fired).to.be.true;
    });
  });

  describe('type-ahead', function() {
    let element: RhSelect;
    const updateComplete = () => element.updateComplete;
    const focus = () => element.focus();

    beforeEach(async function() {
      ({ element } = await create3OptionFixture());
    });

    it('focuses matching option when typing characters', async function() {
      focus();
      await updateComplete();
      await sendKeys({ type: 'on' });
      await updateComplete();

      expect(element.expanded).to.be.true;
      const snapshot = await a11ySnapshot();
      expect(snapshot).axTreeFocusedNode.to.have.axName('one');
    });

    // Space mid-string must route through capture-phase handler during active type-ahead
    // (see `#captureKeydown`), not be treated as combobox select/open on the toggle.
    it('focuses option when type-ahead includes a space in the label', async function() {
      const container = await createFixture<HTMLDivElement>(html`
        <div>
          <label for="select">label</label>
          <rh-select id="select" placeholder="placeholder">
            <rh-option>one</rh-option>
            <rh-option>foo bar</rh-option>
            <rh-option>three</rh-option>
          </rh-select>
        </div>
      `);
      const spaced = container.querySelector('rh-select')!;
      await spaced.updateComplete;
      spaced.focus();
      await spaced.updateComplete;
      await sendKeys({ type: 'foo ' });
      await spaced.updateComplete;

      expect(spaced.expanded).to.be.true;
      const snapshot = await a11ySnapshot();
      expect(snapshot).axTreeFocusedNode.to.have.axName('foo bar');
    });

    it('selects the focused option when pressing Enter after type-ahead', async function() {
      focus();
      await updateComplete();
      await sendKeys({ type: 'on' });
      await updateComplete();
      await sendKeys({ press: 'Enter' });
      await updateComplete();
      await nextFrame();

      expect(element.value).to.equal('one');
      expect(element.expanded).to.be.false;
    });
  });

  describe('form association', function() {
    let form: HTMLFormElement;
    let element: RhSelect;

    beforeEach(async function() {
      form = await createFixture<HTMLFormElement>(html`
        <form>
          <label for="select">label</label>
          <rh-select id="select" name="color" placeholder="placeholder">
            <rh-option value="red">Red</rh-option>
            <rh-option value="green">Green</rh-option>
            <rh-option value="blue">Blue</rh-option>
            <rh-option value="orange"></rh-option>
            <rh-option>Yellow</rh-option>
          </rh-select>
        </form>
      `);
      element = form.querySelector('rh-select')!;
      await element.updateComplete;
    });

    it('includes selected value in form data', async function() {
      await element.show();
      await element.updateComplete;
      const option = element.querySelectorAll('rh-option')[1] as RhOption;
      await clickElementAtCenter(option);
      await element.updateComplete;
      await nextFrame();

      const formData = new FormData(form);
      expect(formData.get('color')).to.equal('green');
    });

    it('includes value attribute in form data when option has value (orange)', async function() {
      await element.show();
      await element.updateComplete;
      const options = element.querySelectorAll('rh-option');
      const orangeOption = options[3] as RhOption;
      await clickElementAtCenter(orangeOption);
      await element.updateComplete;
      await nextFrame();

      const formData = new FormData(form);
      expect(formData.get('color')).to.equal('orange');
    });

    it('includes display label in form data when option has no value (Yellow)', async function() {
      await element.show();
      await element.updateComplete;
      const options = element.querySelectorAll('rh-option');
      const yellowOption = options[4] as RhOption;
      await clickElementAtCenter(yellowOption);
      await element.updateComplete;
      await nextFrame();

      const formData = new FormData(form);
      expect(formData.get('color')).to.equal('Yellow');
    });

    it('restores to initial (empty) on form reset when no initial selection', async function() {
      await element.show();
      await element.updateComplete;
      const option = element.querySelectorAll('rh-option')[0] as RhOption;
      await clickElementAtCenter(option);
      await element.updateComplete;
      await nextFrame();

      expect(element.value).to.equal('red');

      form.reset();
      await element.updateComplete;
      await nextFrame();

      expect(element.value).to.equal('');
    });

    it('restores to initial selection on form reset when value attribute set', async function() {
      const formWithDefault = await createFixture<HTMLFormElement>(html`
        <form>
          <label for="select">label</label>
          <rh-select id="select" name="color" value="green" placeholder="placeholder">
            <rh-option value="red">Red</rh-option>
            <rh-option value="green">Green</rh-option>
            <rh-option value="blue">Blue</rh-option>
          </rh-select>
        </form>
      `);
      const selectWithDefault = formWithDefault.querySelector('rh-select')!;
      await selectWithDefault.updateComplete;
      await nextFrame();

      await selectWithDefault.show();
      await selectWithDefault.updateComplete;
      const redOption = selectWithDefault.querySelectorAll('rh-option')[0] as RhOption;
      await clickElementAtCenter(redOption);
      await selectWithDefault.updateComplete;
      await nextFrame();
      expect(selectWithDefault.value).to.equal('red');

      formWithDefault.reset();
      await selectWithDefault.updateComplete;
      await nextFrame();

      expect(selectWithDefault.value).to.equal('green');
    });

    it('restores the visible row when options holds a detached match', async function() {
      const formWithDefault = await createFixture<HTMLFormElement>(html`
        <form>
          <label for="select">label</label>
          <rh-select id="select" name="color" value="green" placeholder="placeholder">
            <rh-option value="red">Red</rh-option>
            <rh-option value="green">Green</rh-option>
            <rh-option value="blue">Blue</rh-option>
          </rh-select>
        </form>
      `);
      const selectWithDefault = formWithDefault.querySelector('rh-select')!;
      await selectWithDefault.updateComplete;
      await nextFrame();

      const green = selectWithDefault.querySelector('rh-option[value="green"]') as RhOption;
      const red = selectWithDefault.querySelector('rh-option[value="red"]') as RhOption;
      selectWithDefault.selected = [red];
      await selectWithDefault.updateComplete;

      const detached = document.createElement('rh-option') as RhOption;
      detached.value = 'green';
      selectWithDefault.options = [detached];

      formWithDefault.reset();
      await selectWithDefault.updateComplete;
      await nextFrame();

      expect(selectWithDefault.value).to.equal('green');
      expect(green.selected).to.be.true;
      expect(selectWithDefault.selected[0]).to.equal(green);
      // Reopening the menu follows this index. Enter would otherwise
      // reselect whichever row was focused before the reset.
      expect(green.tabIndex).to.equal(0);
    });

    it('form reset does not dispatch change event', async function() {
      const formWithDefault = await createFixture<HTMLFormElement>(html`
        <form>
          <label for="select">label</label>
          <rh-select id="select" name="color" value="green" placeholder="placeholder">
            <rh-option value="red">Red</rh-option>
            <rh-option value="green">Green</rh-option>
            <rh-option value="blue">Blue</rh-option>
          </rh-select>
        </form>
      `);
      const selectWithDefault = formWithDefault.querySelector('rh-select')!;
      await selectWithDefault.updateComplete;
      await nextFrame();

      let changeCount = 0;
      selectWithDefault.addEventListener('change', () => {
        changeCount += 1;
      });

      await selectWithDefault.show();
      await selectWithDefault.updateComplete;
      const redOption = selectWithDefault.querySelectorAll('rh-option')[0] as RhOption;
      await clickElementAtCenter(redOption);
      await selectWithDefault.updateComplete;
      await nextFrame();
      expect(changeCount).to.equal(1);

      formWithDefault.reset();
      await selectWithDefault.updateComplete;
      await nextFrame();

      expect(changeCount).to.equal(1);
    });
  });

  describe('required', function() {
    let form: HTMLFormElement;
    let element: RhSelect;

    beforeEach(async function() {
      form = await createFixture<HTMLFormElement>(html`
        <form>
          <label for="select">label</label>
          <rh-select id="select" name="choice" required placeholder="placeholder">
            <rh-option value="a">Option A</rh-option>
            <rh-option value="b">Option B</rh-option>
            <rh-option value="c">Option C</rh-option>
          </rh-select>
        </form>
      `);
      element = form.querySelector('rh-select')!;
      await element.updateComplete;
    });

    it('reflects required attribute to property', function() {
      expect(element.required).to.be.true;
      expect(element.hasAttribute('required')).to.be.true;
    });

    it('reflects required false when attribute removed', async function() {
      element.removeAttribute('required');
      await element.updateComplete;
      expect(element.required).to.be.false;
      expect(element.hasAttribute('required')).to.be.false;
    });

    it('checkValidity returns false when required and empty', function() {
      expect(element.checkValidity()).to.be.false;
    });

    it('checkValidity returns true when required and value set', async function() {
      element.value = 'a';
      await element.updateComplete;
      await nextFrame();
      expect(element.checkValidity()).to.be.true;
    });

    it('checkValidity returns true when not required and empty', async function() {
      element.required = false;
      await element.updateComplete;
      expect(element.checkValidity()).to.be.true;
    });

    it('reportValidity returns false when required and empty', function() {
      expect(element.reportValidity()).to.be.false;
    });

    it('reportValidity returns true when required and value set', async function() {
      element.value = 'b';
      await element.updateComplete;
      await nextFrame();
      expect(element.reportValidity()).to.be.true;
    });

    it('form reportValidity returns false when required and empty, then true after selection', async function() {
      expect(form.reportValidity()).to.be.false;

      await element.show();
      await element.updateComplete;
      const option = element.querySelectorAll('rh-option')[1] as RhOption;
      await clickElementAtCenter(option);
      await element.updateComplete;
      await nextFrame();

      expect(form.reportValidity()).to.be.true;
    });

    it('validity updates when value changes', async function() {
      expect(element.checkValidity()).to.be.false;

      element.value = 'c';
      await element.updateComplete;
      await nextFrame();
      expect(element.checkValidity()).to.be.true;

      element.value = '';
      await element.updateComplete;
      await nextFrame();
      expect(element.checkValidity()).to.be.false;
    });
  });

  describe('name', function() {
    it('reflects name attribute to property', async function() {
      const form = await createFixture<HTMLFormElement>(html`
        <form>
          <rh-select id="select" name="foo" placeholder="Pick">
            <rh-option value="x">X</rh-option>
          </rh-select>
        </form>
      `);
      const element = form.querySelector('rh-select')!;
      await element.updateComplete;

      expect(element.name).to.equal('foo');
      expect(element.getAttribute('name')).to.equal('foo');
    });

    it('reflects name property to attribute', async function() {
      const form = await createFixture<HTMLFormElement>(html`
        <form>
          <rh-select id="select" placeholder="Pick">
            <rh-option value="x">X</rh-option>
          </rh-select>
        </form>
      `);
      const element = form.querySelector('rh-select')!;
      await element.updateComplete;

      element.name = 'bar';
      await element.updateComplete;
      expect(element.getAttribute('name')).to.equal('bar');
    });

    it('FormData uses name from attribute', async function() {
      const form = await createFixture<HTMLFormElement>(html`
        <form>
          <label for="select">label</label>
          <rh-select id="select" name="field" placeholder="Pick">
            <rh-option value="one">One</rh-option>
            <rh-option value="two">Two</rh-option>
          </rh-select>
        </form>
      `);
      const element = form.querySelector('rh-select')!;
      await element.updateComplete;

      await element.show();
      await element.updateComplete;
      const option = element.querySelectorAll('rh-option')[1] as RhOption;
      await clickElementAtCenter(option);
      await element.updateComplete;
      await nextFrame();

      const formData = new FormData(form);
      expect(formData.get('field')).to.equal('two');
    });

    it('FormData uses name when set via property', async function() {
      const form = await createFixture<HTMLFormElement>(html`
        <form>
          <label for="select">label</label>
          <rh-select id="select" placeholder="Pick">
            <rh-option value="one">One</rh-option>
            <rh-option value="two">Two</rh-option>
          </rh-select>
        </form>
      `);
      const element = form.querySelector('rh-select')!;
      await element.updateComplete;

      element.name = 'programmatic';
      await element.updateComplete;

      await element.show();
      await element.updateComplete;
      const option = element.querySelectorAll('rh-option')[0] as RhOption;
      await clickElementAtCenter(option);
      await element.updateComplete;
      await nextFrame();

      const formData = new FormData(form);
      expect(formData.get('programmatic')).to.equal('one');
    });
  });

  describe('accessible label sources', function() {
    it('uses associated label (for/id) as combobox name', async function() {
      const container = await createFixture<HTMLDivElement>(html`
        <div>
          <label for="select-products">Products</label>
          <rh-select id="select-products" placeholder="Select an item">
            <rh-option>One</rh-option>
            <rh-option>Two</rh-option>
          </rh-select>
        </div>
      `);
      const element = container.querySelector('rh-select')!;
      await element.updateComplete;

      const snapshot = await a11ySnapshot();
      expect(snapshot).to.axContainQuery({
        role: 'combobox',
        name: 'Products',
      });
    });

    it('uses wrapping label as combobox name', async function() {
      const container = await createFixture<HTMLDivElement>(html`
        <div>
          <label>
            Country
            <rh-select id="sel-wrap" placeholder="Choose">
              <rh-option>Canada</rh-option>
              <rh-option>USA</rh-option>
            </rh-select>
          </label>
        </div>
      `);
      const element = container.querySelector('rh-select')!;
      await element.updateComplete;

      const snapshot = await a11ySnapshot();
      const comboboxNode = querySnapshot(snapshot, { role: 'combobox' });
      expect(comboboxNode?.name?.trim()).to.equal('Country');
    });

    it('uses accessible-label attribute', async function() {
      const container = await createFixture<HTMLDivElement>(html`
        <div>
          <rh-select accessible-label="Choose a color">
            <rh-option>red</rh-option>
            <rh-option>green</rh-option>
          </rh-select>
        </div>
      `);
      const element = container.querySelector('rh-select')!;
      await element.updateComplete;

      const snapshot = await a11ySnapshot();
      expect(snapshot).to.axContainQuery({
        role: 'combobox',
        name: 'Choose a color',
      });
    });

    it('uses placeholder as fallback label', async function() {
      const container = await createFixture<HTMLDivElement>(html`
        <div>
          <rh-select placeholder="Select something">
            <rh-option>red</rh-option>
            <rh-option>green</rh-option>
          </rh-select>
        </div>
      `);
      const element = container.querySelector('rh-select')!;
      await element.updateComplete;

      const snapshot = await a11ySnapshot();
      expect(snapshot).to.axContainQuery({
        role: 'combobox',
        name: 'Select something',
      });
    });

    it('uses fallback "Select a value" when no label or placeholder', async function() {
      const container = await createFixture<HTMLDivElement>(html`
        <div>
          <rh-select>
            <rh-option>Alpha</rh-option>
            <rh-option>Beta</rh-option>
          </rh-select>
        </div>
      `);
      const element = container.querySelector('rh-select')!;
      await element.updateComplete;

      const snapshot = await a11ySnapshot();
      expect(snapshot).to.axContainQuery({
        role: 'combobox',
        name: 'Select a value',
      });
    });

    it('uses author aria-label when set on host', async function() {
      const container = await createFixture<HTMLDivElement>(html`
        <div>
          <label for="sel-aria">Visible label</label>
          <rh-select id="sel-aria" aria-label="Custom label" placeholder="Select">
            <rh-option>First</rh-option>
            <rh-option>Second</rh-option>
          </rh-select>
        </div>
      `);
      const element = container.querySelector('rh-select')!;
      await element.updateComplete;

      const snapshot = await a11ySnapshot();
      expect(snapshot).to.axContainQuery({
        role: 'combobox',
        name: 'Custom label',
      });
    });
  });

  describe('help-text and ARIA via ElementInternals', function() {
    // Skipped: in wtr/Chromium the a11y snapshot does not include `description` on the node
    // when set via ElementInternals.ariaDescription (same as internals-set role in nav-vertical).
    // Unskip when snapshot support improves or when running in an environment that exposes it.

    it.skip('help-text attribute exposes description in a11y tree', async function() {
      const container = await createFixture<HTMLDivElement>(html`
        <div>
          <rh-select help-text="MyHelpText" placeholder="Select">
            <rh-option>one</rh-option>
          </rh-select>
        </div>
      `);
      const element = container.querySelector('rh-select')!;
      await element.updateComplete;
      await nextFrame();

      const snapshot = await a11ySnapshot();
      const comboboxNode = querySnapshot(snapshot, { role: 'combobox', name: 'Select' });
      expect(comboboxNode?.description).to.equal('MyHelpText');
    });

    it.skip('slotted help-text exposes description in a11y tree', async function() {
      const container = await createFixture<HTMLDivElement>(html`
        <div>
          <rh-select placeholder="Select">
            <rh-option>one</rh-option>
            <p slot="help-text">MySlottedHelpText</p>
          </rh-select>
        </div>
      `);
      const element = container.querySelector('rh-select')!;
      await element.updateComplete;
      await nextFrame();

      const snapshot = await a11ySnapshot();
      const comboboxNode = querySnapshot(snapshot, { role: 'combobox', name: 'Select' });
      expect(comboboxNode?.description).to.equal('MySlottedHelpText');
    });
  });

  describe('options property', function() {
    // Labels for the options array. The shadow placeholder has no light-DOM
    // text, so its id stands in for that entry.
    function optionLabels(element: RhSelect): string[] {
      return element.options.map(option =>
        option.id === 'placeholder' ? 'placeholder' : (option.textContent ?? '').trim()
      );
    }

    // Light-DOM options only. The placeholder lives in the shadow root.
    function slottedOptions(element: RhSelect): RhOption[] {
      return [...element.querySelectorAll('rh-option')] as RhOption[];
    }

    async function settle(element: RhSelect) {
      await element.updateComplete;
      // slotchange rebuilds `options` after the render that assigns the slot.
      await nextFrame();
    }

    describe('slotted options', function() {
      let element: RhSelect;

      beforeEach(async function() {
        const container = await createFixture<HTMLDivElement>(html`
          <div>
            <label for="select">label</label>
            <rh-select id="select" placeholder="Choose">
              <rh-option>one</rh-option>
              <rh-option-group label="group">
                <rh-option>two</rh-option>
              </rh-option-group>
              <rh-option hidden>hidden</rh-option>
              <rh-option>three</rh-option>
            </rh-select>
          </div>
        `);
        element = container.querySelector('rh-select')!;
        await settle(element);
      });

      it('lists the placeholder, then each visible option in tree order', function() {
        expect(optionLabels(element)).to.deep.equal([
          'placeholder',
          'one',
          'two',
          'three',
        ]);
      });

      it('returns the same light-DOM option elements the slot shows', function() {
        const visible = slottedOptions(element).filter(option => !option.hidden);
        const listed = element.options.filter(option => option.id !== 'placeholder');
        expect(listed.length).to.equal(visible.length);
        listed.forEach((option, index) => {
          expect(option).to.equal(visible[index]);
        });
      });

      it('leaves out hidden options', function() {
        expect(optionLabels(element)).to.not.include('hidden');
      });
    });

    describe('without a placeholder', function() {
      it('lists only the slotted options', async function() {
        const element = await createFixture<RhSelect>(html`
          <rh-select>
            <rh-option>one</rh-option>
            <rh-option>two</rh-option>
          </rh-select>
        `);
        await settle(element);

        expect(optionLabels(element)).to.deep.equal(['one', 'two']);
      });
    });

    describe('DOM updates', function() {
      let element: RhSelect;

      beforeEach(async function() {
        const container = await createFixture<HTMLDivElement>(html`
          <div>
            <label for="select">label</label>
            <rh-select id="select" placeholder="Choose">
              <rh-option>one</rh-option>
              <rh-option>two</rh-option>
              <rh-option>three</rh-option>
            </rh-select>
          </div>
        `);
        element = container.querySelector('rh-select')!;
        await settle(element);
      });

      it('adds an option appended to the select', async function() {
        const added = document.createElement('rh-option') as RhOption;
        added.textContent = 'four';
        element.appendChild(added);
        await settle(element);

        expect(element.options.at(-1)).to.equal(added);
        expect(optionLabels(element)).to.deep.equal([
          'placeholder',
          'one',
          'two',
          'three',
          'four',
        ]);
      });

      it('drops an option removed from the select', async function() {
        const two = slottedOptions(element).find(option => option.textContent?.trim() === 'two');
        two?.remove();
        await settle(element);

        expect(optionLabels(element)).to.deep.equal([
          'placeholder',
          'one',
          'three',
        ]);
      });

      it('stores a copy of the assigned options', async function() {
        const partners = document.createElement('rh-option') as RhOption;
        partners.textContent = 'Partners';
        const assigned = [partners];

        element.options = assigned;
        await settle(element);

        expect(optionLabels(element)).to.deep.equal(['Partners']);
        expect(element.options[0]).to.equal(partners);
        expect(element.options).to.not.equal(assigned);

        // Mutating the caller's array leaves the select's copy alone.
        const extra = document.createElement('rh-option') as RhOption;
        extra.textContent = 'Extra';
        assigned.push(extra);
        expect(optionLabels(element)).to.deep.equal(['Partners']);
      });

      it('clears the list when assigned a non-array', async function() {
        element.options = null as unknown as RhOption[];
        await settle(element);

        expect(element.options).to.deep.equal([]);
      });

      it('does not change the children or the toggle text when assigned', async function() {
        const toggle = element.shadowRoot?.querySelector('#toggle-button');
        const toggleText = toggle?.textContent;
        const children = slottedOptions(element);

        const partners = document.createElement('rh-option') as RhOption;
        partners.textContent = 'Partners';
        element.options = [partners];
        await settle(element);

        const after = slottedOptions(element);
        expect(after.length).to.equal(children.length);
        after.forEach((option, index) => {
          expect(option).to.equal(children[index]);
        });
        expect(toggle?.textContent).to.equal(toggleText);
      });

      it('rebuilds from the children when an option is appended after assignment', async function() {
        const partners = document.createElement('rh-option') as RhOption;
        partners.textContent = 'Partners';
        element.options = [partners];

        const added = document.createElement('rh-option') as RhOption;
        added.textContent = 'four';
        element.appendChild(added);
        await settle(element);

        // slotchange replaces the assigned array with the light-DOM options.
        expect(element.options).to.not.include(partners);
        expect(optionLabels(element)).to.deep.equal([
          'placeholder',
          'one',
          'two',
          'three',
          'four',
        ]);
      });
    });

    // A connected assignment can be a subset, a reorder, or include a hidden row.
    // Arrow keys still walk the visible slotted rows in tree order.
    describe('keyboard follows visible rows', function() {
      let element: RhSelect;

      beforeEach(async function() {
        const container = await createFixture<HTMLDivElement>(html`
          <div>
            <label for="select">label</label>
            <rh-select id="select" placeholder="Choose">
              <rh-option>one</rh-option>
              <rh-option>two</rh-option>
              <rh-option>three</rh-option>
            </rh-select>
          </div>
        `);
        element = container.querySelector('rh-select')!;
        await settle(element);
      });

      // First ArrowDown opens onto the placeholder. Later presses move through rows.
      async function pressArrowDown(times: number) {
        element.focus();
        await element.updateComplete;
        for (let i = 0; i < times; i++) {
          await sendKeys({ press: 'ArrowDown' });
          await element.updateComplete;
        }
      }

      function expectSameChildren(before: RhOption[]) {
        const after = slottedOptions(element);
        expect(after.length).to.equal(before.length);
        after.forEach((option, index) => {
          expect(option).to.equal(before[index]);
        });
      }

      it('moves through a visible row omitted from the assigned array', async function() {
        const children = slottedOptions(element);
        const [one, , three] = children;
        element.options = [one, three];
        await settle(element);

        // Placeholder, then "one". The next arrow must reach the omitted "two".
        await pressArrowDown(2);
        let snapshot = await a11ySnapshot();
        expect(snapshot).axTreeFocusedNode.to.have.axName('one');

        await sendKeys({ press: 'ArrowDown' });
        await element.updateComplete;
        snapshot = await a11ySnapshot();
        expect(snapshot).axTreeFocusedNode.to.have.axName('two');
        expect(optionLabels(element)).to.deep.equal(['one', 'three']);
        expectSameChildren(children);
      });

      it('follows tree order when the assigned array is reordered', async function() {
        const children = slottedOptions(element);
        const [one, two, three] = children;
        element.options = [three, one, two];
        await settle(element);

        // Placeholder, then the first visible row, not the first assigned row.
        await pressArrowDown(2);

        const snapshot = await a11ySnapshot();
        expect(snapshot).axTreeFocusedNode.to.have.axName('one');
        expect(optionLabels(element)).to.deep.equal(['three', 'one', 'two']);
        expectSameChildren(children);
      });

      it('skips a hidden row that is still in the assigned array', async function() {
        const children = slottedOptions(element);
        const [one, two, three] = children;
        two.hidden = true;
        element.options = [one, two, three];
        await settle(element);

        // Placeholder, then "one". The next arrow skips hidden "two".
        await pressArrowDown(2);
        let snapshot = await a11ySnapshot();
        expect(snapshot).axTreeFocusedNode.to.have.axName('one');

        await sendKeys({ press: 'ArrowDown' });
        await element.updateComplete;
        snapshot = await a11ySnapshot();
        expect(snapshot).axTreeFocusedNode.to.have.axName('three');
        expect(element.options).to.include(two);
        expectSameChildren(children);
      });
    });

    // A detached assignment stays on the property. The open menu still uses
    // the visible slotted rh-option elements for focus, the checkmark, and
    // outside click.
    describe('detached option assignment', function() {
      let element: RhSelect;
      let outside: HTMLButtonElement;

      async function openMenu() {
        const toggle = element.shadowRoot!.querySelector('#toggle-button') as HTMLElement;
        await clickElementAtCenter(toggle);
        await element.updateComplete;
        await nextFrame();
      }

      beforeEach(async function() {
        const container = await createFixture<HTMLDivElement>(html`
          <div>
            <button id="outside">outside</button>
            <label for="select">label</label>
            <rh-select id="select" placeholder="Choose">
              <rh-option>one</rh-option>
              <rh-option>two</rh-option>
              <rh-option>three</rh-option>
            </rh-select>
          </div>
        `);
        element = container.querySelector('rh-select')!;
        outside = container.querySelector('#outside')!;
        await settle(element);

        const partners = document.createElement('rh-option') as RhOption;
        partners.textContent = 'Partners';
        element.options = [partners];
        await settle(element);
      });

      it('focuses the placeholder when opened', async function() {
        await openMenu();

        expect(element.expanded).to.be.true;
        // The placeholder's accessible name is its text, not its id.
        const snapshot = await a11ySnapshot();
        expect(snapshot).axTreeFocusedNode.to.have.axName('Choose');
      });

      it('closes when clicking outside', async function() {
        await openMenu();
        expect(element.expanded).to.be.true;

        await clickElementAtCenter(outside);
        await element.updateComplete;
        await nextFrame();

        expect(element.expanded).to.be.false;
      });

      it('checks the slotted option that was clicked', async function() {
        await openMenu();

        const two = element.querySelectorAll('rh-option')[1] as RhOption;
        await clickElementAtCenter(two);
        await element.updateComplete;
        await nextFrame();

        const toggle = element.shadowRoot!.querySelector('#toggle-button');
        expect(two.selected).to.be.true;
        expect(element.expanded).to.be.false;
        expect(toggle?.textContent?.trim()).to.include('two');

        // Reopening still shows the checkmark on that slotted option.
        await openMenu();
        expect(element.expanded).to.be.true;
        expect(two.selected).to.be.true;
      });
    });
  });
});
