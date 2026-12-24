---
title: Inline code
order: 150
layout: layouts/pages/has-toc.njk
tags:
  - pattern
---

<script type="module" data-helmet>
  import '@rhds/elements/rh-alert/rh-alert.js';
</script>

## Overview

Inline code highlights a short fragment of code, a file name, a command, an
API endpoint, or a configuration value inside a sentence. It uses the Red Hat
Mono font, a subtle background, small horizontal padding, and rounded corners
so that it reads as a distinct object within running prose.

Inline code is a CSS pattern, not an element. Copy the styles below into your
project and apply them to the native `<code>` element.

Use [`<rh-code-block>`](/elements/code-block/) for multi-line, standalone code
samples. Use inline code for fragments that belong inside a sentence, a list
item, a table cell, or an [alert](/elements/alert/).

## Sample pattern

<uxdot-pattern src="./patterns/paragraph.html"></uxdot-pattern>

## Style

Inline code derives its background from the surface it sits on, so it keeps its
distinction on any page or component surface, in both light and dark color
schemes. The background shifts the surface's lightness slightly: darker than
the surface in light mode, lighter than the surface in dark mode.

```css code-block {dedent=true language="css" highlighting="prerendered"}
{% set cssContent = "./docs/assets/examples/css/inline-code.css" | inlineCss %}{{ cssContent | safe }}
```

The `:where()` wrapper keeps the selector at zero specificity, so a page can
override any declaration without fighting the pattern. The
`code:not([class^='language-'])` guard keeps the treatment away from syntax
highlighted code inside `<pre>` blocks.

### Font

The font comes from the [code typography tokens](/tokens/typography/#families).
Set the family on `<code>` alongside the background treatment:

```css code-block {dedent=true language="css" highlighting="prerendered"}
:where(code) {
  font-size: inherit;
  font-family: var(--rh-font-family-code, RedHatMono, 'Red Hat Mono', 'Courier New', Courier, monospace);
  line-height: var(--rh-line-height-code, 1.5);
}
```

### Color scheme

<uxdot-pattern allow="light, lighter, lightest"
                color-palette="lightest"
                src="./patterns/paragraph.html"></uxdot-pattern>

<uxdot-pattern allow="dark, darker, darkest"
                color-palette="darkest"
                src="./patterns/paragraph.html"></uxdot-pattern>

## Usage

- Use inline code for commands, file paths, package names, element and
  attribute names, HTTP methods, and short code fragments inside a sentence.
- Use it inside any component that sets a color context, including
  [`<rh-alert>`](/elements/alert/). The background follows the alert's
  surface, so the code keeps its distinction in a note or warning.

<uxdot-pattern src="./patterns/alert.html"></uxdot-pattern>

Use [`<rh-code-block>`](/elements/code-block/) instead of inline code when the
content stands on its own, spans multiple lines, or needs syntax highlighting,
line numbers, or a copy button.

## Best practices

Don't apply the background treatment to code inside `<pre>` or
`<rh-code-block>`; those surfaces already provide a background, and doubling
the two looks like a nested box.

<uxdot-example danger width-adjustment="484px">
  <img alt="Inline code doubling the background inside a pre block, light theme"
       src="./inline-code-best-practice-theme-light.svg"
       width="484"
       height="67">
</uxdot-example>

<uxdot-example danger color-palette="darkest" width-adjustment="484px">
  <img alt="Inline code doubling the background inside a pre block, dark theme"
       src="./inline-code-best-practice-theme-dark.svg"
       width="484"
       height="67">
</uxdot-example>

Don't use inline code for UI labels or button text. Reserve it for content a
user would type, paste, or read as code.

## Accessibility

The pattern relies on the background and font contrast, not color alone, to
distinguish code from prose, which satisfies
[WCAG 1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html).

Because the background is surface-relative, check the result whenever you nest
it in a new surface. Verify that the code text meets
[contrast requirements](/foundations/color-contrast/) against the computed
background, and that the background remains distinguishable from the
surrounding surface, in both light and dark modes.

{% renderFile './docs/_includes/partials/component/feedback.11ty.ts' %}
