---
title: Links
heading: Interactions
sidenavTitle: Interactions
layout: layouts/pages/has-toc.njk
permalink: /foundations/interactions/links/index.html
tags:
  - interactions
subnav:
  collection: sortedInteractions
  order: 2
---

<link rel="stylesheet" 
      href="/path/to/rh-code-block/rh-code-block-lightdom.css"
      data-helmet>

<link rel="stylesheet"
      href="/assets/packages/@rhds/elements/elements/rh-table/rh-table-lightdom.css"
      data-helmet>

<script type="module" data-helmet>
  import '@rhds/elements/rh-alert/rh-alert.js';
  import '@rhds/elements/rh-code-block/rh-code-block.js';
  import '@rhds/elements/lib/elements/rh-context-picker/rh-context-picker.js';
  import '@rhds/elements/rh-table/rh-table.js';
  import "@uxdot/elements/uxdot-pattern.js";
</script>

## Types of links

Links are interactive elements that connect users to another page or page section. Outside of navigation elements, most links will appear as one of the following types:

- **Inline links** - appear within a sentence or paragraph of text
- **Links in a list** - may be [accompanied by an icon][linkwithicon]
- **[Calls to action][ctas]** - styled links that call attention to important actions

## Inline links

<uxdot-pattern src="./inline-link-demo.html" no-code-tabs="">
</uxdot-pattern>

## Interaction states

To improve link affordance in alignment with our brand standards, the styles in this section should apply to all inline links, visited and unvisited, in both light and dark schemes, unless noted as an exception.

<rh-alert state="info">
  <h4 slot="header">Helpful tip</h4>
  <p>The <a href="/get-started/designers/figma-library#use-libraries">Red Hat Design System Figma library</a> contains link styles for easy formatting. However, Figma’s type settings do not currently include dashed underlines, so the style outlined below is being approximated by a dotted underline.</p>
</rh-alert>

### Default

Inline text links that may appear alongside non-link text (e.g., within body paragraphs and list items) should be styled like the following:

<rh-table>
  <table>
    <colgroup>
      <col>
      <col>
      <col>
    </colgroup>
    <thead>
      <tr>
        <th scope="col">Property</th>
        <th scope="col">Light scheme<rh-sort-button></rh-sort-button>
        </th>
        <th scope="col">Dark scheme<rh-sort-button></rh-sort-button>
        </th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Color - text</td>
        <td><code>--rh-color-interactive-primary-default</code></td>
        <td><code>--rh-color-interactive-primary-default</code></td>
      </tr>
      <tr>
        <td>Underline - style</td>
        <td><code>text-decoration-style: dashed;</code></td>
        <td><code>text-decoration-style: dashed;</code></td>
      </tr>
      <tr>
        <td>Underline - thickness</td>
        <td>1px</td>
        <td>1px</td>
      </tr>
      <tr>
        <td>Underline - color</td>
        <td><code>gray-50</code></td>
        <td><code>gray-40</code></td>
      </tr>
      <tr>
        <td>Underline - offset</td>
        <td>5px</td>
        <td>5px</td>
      </tr>
    </tbody>
  </table>
</rh-table>

### Hover

When these links receive a mouse cursor hover, link colors and underline styles are updated to the following:

<rh-table>
  <table>
    <colgroup>
      <col>
      <col>
      <col>
    </colgroup>
    <thead>
      <tr>
        <th scope="col">Property</th>
        <th scope="col">Light scheme</th>
        <th scope="col">Dark scheme</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Color - text</td>
        <td><code>--rh-color-interactive-primary-hover</code></td>
        <td><code>--rh-color-interactive-primary-hover</code></td>
      </tr>
      <tr>
        <td>Underline - color</td>
        <td><code>--rh-color-interactive-primary-hover</code></td>
        <td><code>--rh-color-interactive-primary-hover</code></td>
      </tr>
      <tr>
        <td>Underline - offset</td>
        <td>6px</td>
        <td>6px</td>
      </tr>
    </tbody>
  </table>
</rh-table>

### Focus

When a link receives keyboard focus, it should show both:

1. The standard [focus indicator][focusindicators] (outline)
2. The same text and underline styles as [hover](#hover)

Use the focus interactive tokens for the text and underline. Those values match hover, so focused and hovered links look the same aside from the focus ring.

<rh-table>
  <table>
    <colgroup>
      <col>
      <col>
      <col>
    </colgroup>
    <thead>
      <tr>
        <th scope="col">Property</th>
        <th scope="col">Light scheme</th>
        <th scope="col">Dark scheme</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Focus ring color</td>
        <td><code>--rh-color-border-focus</code></td>
        <td><code>--rh-color-border-focus</code></td>
      </tr>
      <tr>
        <td>Color - text</td>
        <td><code>--rh-color-interactive-primary-focus</code></td>
        <td><code>--rh-color-interactive-primary-focus</code></td>
      </tr>
      <tr>
        <td>Underline - color</td>
        <td><code>--rh-color-interactive-primary-focus</code></td>
        <td><code>--rh-color-interactive-primary-focus</code></td>
      </tr>
      <tr>
        <td>Underline - offset</td>
        <td>6px</td>
        <td>6px</td>
      </tr>
    </tbody>
  </table>
</rh-table>

### Visited state

Visited links will change colors to one of our [interactive visited tokens][interactivevisitedtokens].

## Underlining

The following elements are exempt from underlining requirements and should not have the aforementioned underline styles applied to them by default.

### Exceptions

<div class="grid sm-two-columns">
  <uxdot-best-practice variant="dont">
    <uxdot-example color-palette="lighter" width-adjustment="482px" slot="image">
      <img src="./underlining-exceptions-1.svg"
            alt="Recommendations menu with list of links that aren't underlined"
            width="482"
            height="342">
    </uxdot-example>
    <p>Do not underline links within visually distinct navigation groupings like menus and breadcrumbs.</p>
  </uxdot-best-practice>

  <uxdot-best-practice variant="dont">
    <uxdot-example color-palette="lightest" width-adjustment="482px" slot="image">
      <img src="./underlining-exceptions-2.svg"
            alt="Heading, body copy, and call to action with an arrow but without an underline"
            width="482"
            height="342">
    </uxdot-example>
    <p>Do not underline links accompanied by visual cues (e.g., call to action arrows) that indicate their interactivity.</p>
  </uxdot-best-practice>

  <uxdot-best-practice variant="dont">
    <uxdot-example color-palette="lightest" width-adjustment="482px" slot="image">
      <img src="./underlining-exceptions-3.svg"
            alt="List of links "
            width="482"
            height="268">
    </uxdot-example>
    <p>Do not underline links that will not appear alongside non-link text like a list of links within a card.</p>
  </uxdot-best-practice>
</div>

## Example CSS

Developers can use the following CSS as a starting point for link styling.

### Link colors

Base color tokens for all links, including hover, focus, and visited states:

<rh-code-block actions="wrap copy" highlighting="client" language="css" full-height>
  <script type="text/css">
    a {
      color: var(--rh-color-interactive-primary-default, 
        light-dark(
          var(--rh-color-interactive-primary-default-on-light, #0066cc),
          var(--rh-color-interactive-primary-default-on-dark, #92c5f9)
        ));
      &:hover {
        color: var(--rh-color-interactive-primary-hover,
          light-dark(
            var(--rh-color-interactive-primary-hover-on-light, #003366),
            var(--rh-color-interactive-primary-hover-on-dark, #b9dafc)
        ));
      }
      &:focus-within {
        color: var(--rh-color-interactive-primary-focus,
          light-dark(
            var(--rh-color-interactive-primary-focus-on-light, #003366),
            var(--rh-color-interactive-primary-focus-on-dark, #b9dafc)
          ));
        &:hover {
          color: var(--rh-color-interactive-primary-focus,
            light-dark(
              var(--rh-color-interactive-primary-focus-on-light, #003366),
              var(--rh-color-interactive-primary-focus-on-dark, #b9dafc)
            ));
        }
      }
      &:visited {
        color: var(--rh-color-interactive-primary-visited-default,
          light-dark(
            var(--rh-color-interactive-primary-visited-default-on-light, #5e40be),
            var(--rh-color-interactive-primary-visited-default-on-dark, #b6a6e9)
          ));
        &:hover {
          color: var(--rh-color-interactive-primary-visited-hover,
            light-dark(
              var(--rh-color-interactive-primary-visited-hover-on-light, #21134d),
              var(--rh-color-interactive-primary-visited-hover-on-dark, #ece6ff)
            ));
        }
      }
    }
  </script>
</rh-code-block>

### Inline link underlines

When links appear in content (paragraphs, lists, etc.), add dashed underlines that solidify on hover or focus:

<rh-code-block actions="wrap copy" highlighting="client" language="css" full-height>
  <script type="text/css">
    :where(p, ul, ol, dl) a {
      text-decoration-color: light-dark(var(--rh-color-gray-50, #707070), var(--rh-color-gray-40, #a3a3a3));
      text-decoration-line: underline;
      text-decoration-style: dashed;
      text-decoration-thickness: var(--rh-border-width-sm, 1px);
      text-underline-offset: max(5px, 0.28em);
      transition-timing-function: ease;
      transition-property: text-underline-offset, color, text-decoration-color;
      transition-duration: 0.3s;
      &:is(:hover, :focus-within) {
        text-decoration-color: inherit;
        text-underline-offset: max(6px, 0.33em);
      }
    }
  </script>
</rh-code-block>

- The sample selector is broad by design. Scope it to contexts where inline link underlining applies, links that appear alongside non-link text and lack other visual affordance (see [Exceptions](#exceptions) above).
- The `max()` function on `text-underline-offset` allows the underline gap to grow proportionally at large font sizes.
- Older versions of Safari may still have difficulty with the `text-decoration` shorthand property, so we separated it out into its longhand options (`-color`, `-line`, `-style`, and `-thickness`).

## Behavior

### Opening links in new windows

At Red Hat, we prefer to [keep the user in control](/accessibility/design/#user-control) of their own experience. Therefore, avoid forcing links to open in new windows or tabs, except under [very specific circumstances](/accessibility/design/#opening-links-in-new-windows).

<rh-alert state="info">
  <h4 slot="header">Helpful tip</h4>
  <p>Pointing an external link to another domain is <a href="/accessibility/design/#opening-links-in-new-windows">not reason alone</a> to open it in a new window or tab.</p>
</rh-alert>

Treat links between Red Hat websites as internal, without external-link icons. This helps our properties feel like one connected experience.

## Accessibility

### Keyboard interactions

A user should have the ability to navigate to and interact with links using their keyboard.

<rh-table>
  <table>
    <colgroup>
      <col>
      <col>
    </colgroup>
    <thead>
      <tr>
        <th scope="col">Key</th>
        <th scope="col">Result</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><kbd>Tab</kbd></td>
        <td>Moves focus to the next interactive element (for example, from link to link)</td>
      </tr>
      <tr>
        <td><kbd>Shift</kbd> + <kbd>Tab</kbd></td>
        <td>Moves focus to the previous interactive element (for example, from a call to action to an inline link like in the example below)</td>
      </tr>
      <tr>
        <td><kbd>Enter</kbd></td>
        <td>Selects a link</td>
      </tr>
    </tbody>
  </table>
</rh-table>

### Tab order

When the Tab key is pressed repeatedly, focus moves through links in order, from left to right and top to bottom. Each focused link shows the [focus indicator][focusindicators] and [hover styles](#hover).

<uxdot-example color-palette="lightest" width-adjustment="606px" slot="image">
  <img src="./a11y-tab-order-A.svg"
        alt="Three inline links and a call to action in a row with focus rings around each"
        width="606"
        height="27">
</uxdot-example>

<uxdot-example color-palette="lightest" width-adjustment="93px" slot="image">
  <img src="./a11y-tab-order-B.svg"
        alt="Four links in a vertical list with focus rings around each"
        width="93"
        height="156">
</uxdot-example>

## Best practices

### Link text clarity

<div class="grid sm-two-columns">
  <uxdot-best-practice variant="do">
    <uxdot-example color-palette="lightest" width-adjustment="482px" slot="image">
      <img src="./links-best-practice-1-do.svg"
            alt="'Open hybrid cloud' linked within a paragraph"
            width="482"
            height="81">
    </uxdot-example>
    <p>Use descriptive language to give users a clear idea of where a link will take them.</p>
  </uxdot-best-practice>

  <uxdot-best-practice variant="dont">
    <uxdot-example color-palette="lightest" width-adjustment="482px" slot="image">
      <img src="./links-best-practice-1-dont.svg"
            alt="'Click here' linked within a paragraph"
            width="482"
            height="81">
    </uxdot-example>
    <p>Do not use ambiguous phrases or a full website URL in body text.</p>
  </uxdot-best-practice>
</div>

### Long links

<div class="grid sm-two-columns">
  <uxdot-best-practice variant="do">
    <uxdot-example color-palette="lightest" width-adjustment="482px" slot="image">
      <img src="./links-best-practice-2-do.svg"
            alt="A paragraph of text with the last few words hyperlinked"
            width="482"
            height="135">
    </uxdot-example>
    <p>Try to keep link text as brief as possible.</p>
  </uxdot-best-practice>

  <uxdot-best-practice variant="dont">
    <uxdot-example color-palette="lightest" width-adjustment="482px" slot="image">
      <img src="./links-best-practice-2-dont.svg"
            alt="A paragraph of text with the final sentence hyperlinked"
            width="482"
            height="135">
    </uxdot-example>
    <p><a href="/accessibility/content/#avoid-the-following-when-creating-links">Do not link</a> very long strings of text (including long URLs).</p>
  </uxdot-best-practice>
</div>

### Buttons

<div class="grid sm-two-columns">
  <uxdot-best-practice variant="do">
    <uxdot-example color-palette="lightest" width-adjustment="482px" slot="image">
      <img src="./links-best-practice-3-do.svg"
            alt="Blue primary button that says 'Submit'"
            width="482"
            height="100">
    </uxdot-example>
    <p><a href="/elements/button/">Buttons</a> have different use cases and should only be used for actions.</p>
  </uxdot-best-practice>

  <uxdot-best-practice variant="dont">
    <uxdot-example color-palette="lightest" width-adjustment="482px" slot="image">
      <img src="./links-best-practice-3-dont.svg"
            alt="Blue primary button that says 'Learn more' text with a right arrow"
            width="482"
            height="100">
    </uxdot-example>
    <p>Do not use buttons as links.</p>
  </uxdot-best-practice>
</div>

[linkwithicon]: /patterns/link-with-icon/
[ctas]: /elements/call-to-action/
[focusindicators]: /foundations/interactions/focus-indicators/
[interactivevisitedtokens]: /tokens/color/#color-interactive-primary-visited
[redhat]: https://www.redhat.com
