import { expect, html, aTimeout } from '@open-wc/testing';
import { createFixture } from '@patternfly/pfe-tools/test/create-fixture.js';
import { sendMouse } from '@web/test-runner-commands';
import { spy, type SinonSpy } from 'sinon';

import { RhCodeBlock } from '../rh-code-block.js';

import { allUpdates, clickElementAtCenter } from '@patternfly/pfe-tools/test/utils.js';

interface TooltipLike extends HTMLElement {
  show(): Promise<void>;
  hide(): Promise<void>;
}

async function getCopyTooltip(element: RhCodeBlock): Promise<TooltipLike> {
  // rh-tooltip is lazy-imported, so wait for it to be defined
  await customElements.whenDefined('rh-tooltip');
  await allUpdates(element);
  return element.shadowRoot!.querySelector<TooltipLike>('rh-tooltip')!;
}

function getCopyButton(element: RhCodeBlock): HTMLButtonElement {
  return element.shadowRoot!.querySelector<HTMLButtonElement>('#action-copy')!;
}

/** Move the mouse to an empty area far from the element */
async function moveMouseAway() {
  await sendMouse({ position: [0, 0], type: 'move' });
}

describe('<rh-code-block>', function() {
  describe('simply instantiating', function() {
    let element: RhCodeBlock;
    beforeEach(async function() {
      element = await createFixture<RhCodeBlock>(html`<rh-code-block></rh-code-block>`);
    });
    it('should upgrade', function() {
      const klass = customElements.get('rh-code-block');
      expect(element)
          .to.be.an.instanceOf(klass)
          .and
          .to.be.an.instanceOf(RhCodeBlock);
    });
  });

  describe('line numbers', function() {
    describe('default mode (no highlighting)', function() {
      let element: RhCodeBlock;
      beforeEach(async function() {
        element = await createFixture<RhCodeBlock>(html`
          <rh-code-block>
            <script type="text/html">line one
line two
line three</script>
          </rh-code-block>
        `);
        await allUpdates(element);
      });

      it('should render line spans in shadow DOM', function() {
        const lines = element.shadowRoot!.querySelectorAll('#code-with-line-numbers .line');
        expect(lines.length).to.equal(3);
      });

      it('should have line-content spans inside each line', function() {
        const contents = element.shadowRoot!.querySelectorAll('#code-with-line-numbers .line-content');
        expect(contents.length).to.equal(3);
      });
    });

    describe('default mode with a pre element', function() {
      let element: RhCodeBlock;
      beforeEach(async function() {
        element = await createFixture<RhCodeBlock>(html`
          <rh-code-block>
            <pre>line one
line two</pre>
          </rh-code-block>
        `);
        await allUpdates(element);
      });

      it('should render line spans in shadow DOM', function() {
        const lines = element.shadowRoot!.querySelectorAll('#code-with-line-numbers .line');
        expect(lines.length).to.equal(2);
      });

      it('should hide the default slot', function() {
        const slot = element.shadowRoot!.querySelector<HTMLSlotElement>('#content');
        expect(slot!.hidden).to.be.true;
      });
    });

    describe('default mode callout (mixed content)', function() {
      let element: RhCodeBlock;
      beforeEach(async function() {
        element = await createFixture<RhCodeBlock>(html`
          <rh-code-block>
            <script type="text/html">first block</script>
            <rh-badge>1</rh-badge>
            <script type="text/html">second block</script>
          </rh-code-block>
        `);
        await allUpdates(element);
      });

      it('should keep slot visible so badges are not lost', function() {
        const slot = element.shadowRoot!.querySelector<HTMLSlotElement>('#content');
        expect(slot!.hidden).to.be.false;
      });

      it('should keep the badge in the default slot', function() {
        const slot = element.shadowRoot!.querySelector<HTMLSlotElement>('#content');
        const assigned = slot!.assignedElements().map(x => x.localName);
        expect(assigned).to.include('rh-badge');
      });
    });

    describe('client-side highlighting', function() {
      let element: RhCodeBlock;
      beforeEach(async function() {
        element = await createFixture<RhCodeBlock>(html`
          <rh-code-block highlighting="client" language="css">
            <script type="text/css">body {
  color: red;
}</script>
          </rh-code-block>
        `);
        await allUpdates(element);
        // Prism loads asynchronously; wait for wrapped lines to render
        await aTimeout(500);
        await allUpdates(element);
      });

      it('should render line spans with highlighted content', function() {
        const lines = element.shadowRoot!.querySelectorAll('#code-with-line-numbers .line');
        expect(lines.length).to.be.greaterThan(0);
      });
    });

    describe('client-side highlighting across multiple lines', function() {
      let element: RhCodeBlock;
      let lines: Element[];
      beforeEach(async function() {
        element = await createFixture<RhCodeBlock>(html`
          <rh-code-block highlighting="client" language="css">
            <script type="text/css">/* multi
line comment */
body { color: red; }</script>
          </rh-code-block>
        `);
        await allUpdates(element);
        await aTimeout(500);
        await allUpdates(element);
        lines = [...element.shadowRoot!.querySelectorAll('#code-with-line-numbers .line')];
      });

      it('should split the token into one line per source line', function() {
        expect(lines.length).to.equal(3);
      });

      it('should keep multi-line tokens balanced on each line', function() {
        for (const line of lines.slice(0, 2)) {
          const content = line.querySelector('.line-content')!;
          expect(content.querySelectorAll('span.token.comment').length)
              .to.equal(1);
        }
      });
    });

    describe('prerendered highlighting (legacy format)', function() {
      let element: RhCodeBlock;
      beforeEach(async function() {
        element = await createFixture<RhCodeBlock>(html`
          <rh-code-block highlighting="prerendered">
            <pre class="language-css"><code class="language-css"><span class="token selector">body</span> <span class="token punctuation">{</span>
  <span class="token property">color</span><span class="token punctuation">:</span> red<span class="token punctuation">;</span>
<span class="token punctuation">}</span></code></pre>
          </rh-code-block>
        `);
        await allUpdates(element);
      });

      it('should wrap legacy prerendered content into shadow DOM lines', function() {
        const lines = element.shadowRoot!.querySelectorAll('#code-with-line-numbers .line');
        expect(lines.length).to.equal(3);
      });
    });

    describe('line-numbers="hidden"', function() {
      let element: RhCodeBlock;
      beforeEach(async function() {
        element = await createFixture<RhCodeBlock>(html`
          <rh-code-block line-numbers="hidden">
            <script type="text/html">line one
line two</script>
          </rh-code-block>
        `);
        await allUpdates(element);
      });

      it('should still render line spans', function() {
        const lines = element.shadowRoot!.querySelectorAll('#code-with-line-numbers .line');
        expect(lines.length).to.equal(2);
      });

      it('should hide the code-with-line-numbers via CSS', function() {
        const container = element.shadowRoot!.querySelector('#code-with-line-numbers');
        const style = getComputedStyle(container!);
        expect(style.gridTemplateColumns).to.not.include('min-content');
      });
    });

    describe('prerendered callout (multiple code elements)', function() {
      let element: RhCodeBlock;
      beforeEach(async function() {
        element = await createFixture<RhCodeBlock>(html`
          <rh-code-block highlighting="prerendered">
            <pre class="language-html"><code class="language-html">first block</code></pre>
            <span>badge</span>
            <pre class="language-html"><code class="language-html">second block</code></pre>
          </rh-code-block>
        `);
        await allUpdates(element);
      });

      it('should not pull content into shadow DOM', function() {
        const lines = element.shadowRoot!.querySelectorAll('#code-with-line-numbers .line');
        expect(lines.length).to.equal(0);
      });

      it('should keep slot visible', function() {
        const slot = element.shadowRoot!.querySelector<HTMLSlotElement>('#content');
        expect(slot!.hidden).to.be.false;
      });
    });
  });

  describe('with copy action', function() {
    let element: RhCodeBlock;
    let tooltip: TooltipLike;
    let button: HTMLButtonElement;
    let showSpy: SinonSpy;
    let hideSpy: SinonSpy;

    beforeEach(async function() {
      element = await createFixture<RhCodeBlock>(html`
        <rh-code-block actions="copy">
          <script type="text/css">body { color: red; }</script>
        </rh-code-block>
      `);
      await allUpdates(element);
      tooltip = await getCopyTooltip(element);
      button = getCopyButton(element);
      showSpy = spy(tooltip, 'show');
      hideSpy = spy(tooltip, 'hide');
    });

    afterEach(function() {
      showSpy?.restore();
      hideSpy?.restore();
    });

    describe('clicking the copy button', function() {
      beforeEach(async function() {
        await moveMouseAway();
        await clickElementAtCenter(button);
      });

      it('should show the tooltip with "Copied!" feedback', async function() {
        // The tooltip should be shown after clicking to display the "Copied!" message
        expect(showSpy.called).to.be.true;
      });

      describe('after the 5-second feedback timeout', function() {
        beforeEach(async function(this: Mocha.Context) {
          this.timeout(10_000);
          await aTimeout(5200);
        });

        it('should not show the tooltip when the mouse is not hovering', async function() {
          // After the feedback period ends, the tooltip should be hidden
          // and should NOT be re-shown since the mouse is not over the button.
          // This is the bug from issue #2854: the tooltip was re-appearing
          // after the 5-second delay even without user interaction.
          const tooltipContainer = tooltip.shadowRoot!.querySelector('#container');
          expect(tooltipContainer?.classList.contains('open')).to.be.false;
        });
      });

      describe('immediately after the feedback timeout (during fade-out)', function() {
        beforeEach(async function(this: Mocha.Context) {
          this.timeout(10_000);
          // Wait just past the 5s feedback period, but not long enough
          // for the 300ms CSS opacity transition to complete
          await aTimeout(5050);
        });

        it('should still show the "Copied!" label, not "Copy to Clipboard"', async function() {
          // During the tooltip's fade-out transition, the label text should
          // remain "Copied!" to avoid a visible flash of "Copy to Clipboard"
          const copiedLabel = element.shadowRoot!.querySelector('#copied-label');
          const defaultLabel = element.shadowRoot!.querySelector('#copy-to-clipboard-label');
          expect(copiedLabel).to.not.have.attribute('hidden');
          expect(defaultLabel).to.have.attribute('hidden');
        });
      });
    });

    describe('clicking the copy button multiple times rapidly', function() {
      beforeEach(async function(this: Mocha.Context) {
        this.timeout(15_000);
        await moveMouseAway();
        await clickElementAtCenter(button);
        await aTimeout(100);
        await clickElementAtCenter(button);
      });

      describe('after the feedback timeout from the last click', function() {
        beforeEach(async function(this: Mocha.Context) {
          this.timeout(10_000);
          await aTimeout(5300);
        });

        it('should not show the tooltip when the mouse is not hovering', async function() {
          // After rapid clicks, only the last copy invocation's timer should
          // be in effect. The tooltip should not reappear from stale timers.
          const tooltipContainer = tooltip.shadowRoot!.querySelector('#container');
          expect(tooltipContainer?.classList.contains('open')).to.be.false;
        });
      });
    });
  });
});
