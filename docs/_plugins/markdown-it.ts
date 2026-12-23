import type MarkdownIt from 'markdown-it';
import type State from 'markdown-it/lib/rules_core/state_core.mjs';
import type { UserConfig } from '@11ty/eleventy';
import anchor from 'markdown-it-anchor';
import attrs from 'markdown-it-attrs';
import footnote from 'markdown-it-footnote';
import deflist from 'markdown-it-deflist';
import captions from 'markdown-it-table-captions';
import * as Parse5 from 'parse5';
import type { DefaultTreeAdapterMap } from 'parse5';

/* eslint-disable lit-a11y/anchor-is-valid */
/* eslint-disable lit-a11y/accessible-name */

const { makePermalink } = anchor.permalink as unknown as {
  makePermalink(callback: (
    slug: string,
    opts: anchor.PermalinkOptions,
    anchorOptions: anchor.AnchorOptions,
    state: State,
    idx: number,
  ) => void): () => anchor.PermalinkGenerator;
};

// for editor highlighting
const html = String.raw;

/**
 * @see https://github.com/valeriangalliat/markdown-it-anchor/blob/69cbf727367c6b10a553a8549790a6d6df917342/permalink.js#L111-L129
 * input: ## Installation
 * output:
 * <uxdot-copy-permalink>
 *   <h2 id="installation">
 *     <a class="heading-anchor" href="#installation">Installation</a>
 *   </h2>
 * </uxdot-copy-permalink>
 */
const rhdsPermalink = makePermalink((_slug, _opts, _anchorOpts, state, idx) => {
  const headerOpen = state.tokens[idx] as { tag: string; attrs: [string, string][] };
  const inline = state.tokens[idx + 1];
  const id = headerOpen.attrs.find(([k]) => k === 'id')?.at(1);

  state.tokens.splice(idx, 2, Object.assign(new state.Token('html_block', '', 0), {
    content: html`
<uxdot-copy-permalink class="${headerOpen.tag}">
  <${headerOpen.tag} ${headerOpen.attrs.map(([key, value]) => `${key}="${value}"`).join(' ')}>
    <a href="#${id}">`.trim(),
  }),
                      inline,
                      Object.assign(new state.Token('html_block', '', 0), {
                        content: html`
<a>
  </${headerOpen.tag}>
</uxdot-copy-permalink>`.trim(),
                      })
  );
});

type Parse5Node = DefaultTreeAdapterMap['node'];
type Parse5Element = DefaultTreeAdapterMap['element'];

const VOID_ELEMENTS = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'source',
  'track',
  'wbr',
]);

function escapeText(text: string): string {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function escapeAttribute(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
}

function serializeOpenTag(element: Parse5Element): string {
  const attributes = element.attrs
      .map(({ name, value }) => ` ${name}="${escapeAttribute(value)}"`)
      .join('');
  return `<${element.tagName}${attributes}>`;
}

/**
 * Splits HTML into one balanced HTML fragment per line. Elements which span
 * multiple lines (for example, a Prism token wrapping a block comment) are
 * cloned on each line so every fragment is valid, standalone markup.
 * @param nodes parse5 nodes to split
 */
function splitNodesIntoLines(nodes: Parse5Node[]): string[] {
  const lines = [''];
  for (const node of nodes) {
    if ('value' in node) {
      const [first, ...rest] = node.value.split('\n');
      lines[lines.length - 1] += escapeText(first);
      for (const part of rest) {
        lines.push(escapeText(part));
      }
    } else if ('tagName' in node) {
      const open = serializeOpenTag(node);
      if (VOID_ELEMENTS.has(node.tagName)) {
        lines[lines.length - 1] += open;
        continue;
      }
      const children = splitNodesIntoLines(node.childNodes);
      const close = `</${node.tagName}>`;
      lines[lines.length - 1] += open + children[0] + close;
      for (const child of children.slice(1)) {
        lines.push(open + child + close);
      }
    }
  }
  return lines;
}

/**
 * Wraps each line of the code element in the rendered fence output with line
 * wrappers, so that line numbers can be rendered with CSS counters before the
 * custom element hydrates.
 * @param fragmentHtml rendered fence output to wrap
 */
export function wrapCodeLines(fragmentHtml: string): string {
  let wrapped = false;
  const serialize = (nodes: Parse5Node[]): string =>
    nodes.map(node => {
      if ('value' in node) {
        return escapeText(node.value);
      } else if ('data' in node) {
        return `<!--${node.data}-->`;
      } else if ('tagName' in node) {
        const open = serializeOpenTag(node);
        if (VOID_ELEMENTS.has(node.tagName)) {
          return open;
        } else if (!wrapped && node.tagName === 'code') {
          wrapped = true;
          const lines = splitNodesIntoLines(node.childNodes).map(line =>
            `<span class="rh-code-block-line"><span class="rh-code-block-line-content">${line || ' '}</span></span>`);
          return `${open}${lines.join('\n')}</${node.tagName}>`;
        } else {
          return `${open}${serialize(node.childNodes)}</${node.tagName}>`;
        }
      } else {
        return '';
      }
    }).join('');
  const fragment = Parse5.parseFragment(fragmentHtml);
  return serialize(fragment.childNodes);
}

const ALERT_TYPE_MAP: Record<string, string> = {
  NOTE: 'info',
  TIP: 'success',
  WARNING: 'warning',
  CAUTION: 'caution',
  IMPORTANT: 'danger',
};

const ALERT_RE = /^\[!(NOTE|TIP|WARNING|CAUTION|IMPORTANT)\]\n?/;

function rhdsGitHubAlerts(md: MarkdownIt) {
  const orig = md.renderer.rules.blockquote_open;
  const origClose = md.renderer.rules.blockquote_close;

  md.core.ruler.after('block', 'github_alerts', (state: State) => {
    const { tokens } = state;
    for (let i = 0; i < tokens.length; i++) {
      if (tokens[i].type !== 'blockquote_open') {
        continue;
      }
      const inner = tokens[i + 1];
      if (inner?.type !== 'paragraph_open') {
        continue;
      }
      const inline = tokens[i + 2];
      if (inline?.type !== 'inline' || !inline.content) {
        continue;
      }
      const match = inline.content.match(ALERT_RE);
      if (!match) {
        continue;
      }
      const [, alertType] = match;
      const state_ = ALERT_TYPE_MAP[alertType] ?? 'info';
      const body = inline.content.slice(match[0].length).trim();

      let closeIdx = -1;
      for (const [j, t] of tokens.slice(i + 1).entries()) {
        if (t.type === 'blockquote_close') {
          closeIdx = i + 1 + j;
          break;
        }
      }
      if (closeIdx === -1) {
        continue;
      }

      tokens[i] = Object.assign(new state.Token('html_block', '', 0), {
        content: `<rh-alert state="${state_}">\n  <h4 slot="header">${alertType.charAt(0) + alertType.slice(1).toLowerCase()}</h4>\n`,
      });

      if (body) {
        inline.content = body;
      } else {
        tokens.splice(i + 1, 2);
        closeIdx -= 2;
      }

      tokens[closeIdx] = Object.assign(new state.Token('html_block', '', 0), {
        content: '</rh-alert>\n',
      });
    }
  });
}

function rhdsCodeBlock(md: MarkdownIt) {
  const orig = md.renderer.rules.fence;
  // custom renderer for fences
  md.renderer.rules.fence = function(tokens, idx, options, env, slf) {
    const rendered: string = orig?.call(this, tokens, idx, options, env, slf) ?? '';
    const token = tokens[idx];
    const hasMoreThan1Line = rendered.split('\n').map(x => x.trim()).filter(Boolean).length > 1;
    const actions = ['copy', hasMoreThan1Line && 'wrap'].filter(x => !!x);
    const [lang, block, ...rest] = token.info.split(/\s+/);
    const info = `${lang} ${rest.join(' ')}`;
    const normalized = block?.replaceAll('-', '');
    if (normalized?.endsWith('codeblock')) {
      const redactedToken = Object.assign(token, { info });
      const wrapped = wrapCodeLines(rendered);
      return html`
        <rh-code-block ${normalized.startsWith('rh' ) ? 'full-height' : ''}
                       dedent
                       actions="${actions.join(' ')}"
                       highlighting="prerendered"
                       ${slf.renderAttrs(redactedToken)}>${wrapped}</rh-code-block>`.trim();
    } else {
      return rendered;
    }
  };
}

export default function(eleventyConfig: UserConfig) {
  eleventyConfig.amendLibrary('md', md => md
      .set({ html: true, breaks: false })
      .use(anchor, { permalink: rhdsPermalink() })
      .use(footnote)
      .use(deflist)
      .use(captions)
      .use(attrs)
      .use(rhdsGitHubAlerts)
      .use(rhdsCodeBlock));
};
