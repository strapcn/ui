import { h } from 'hastscript';
import { decodeHTML } from 'entities';
import { codeToHtml } from 'shiki';
import { pageTitle } from '../src/site.mjs';

const themes = /** @type {const} */ ({ light: 'github-light-default', dark: 'github-dark-default' });

// Both Astro's Markdown pipeline and its Code component pass through this
// transformer. Only standalone snippets need a frame and their own action.
/** @returns {import('astro').ShikiConfig} */
export function docsCode(mode = 'block') {
  return {
    themes,
    defaultColor: false,
    wrap: null,
    transformers: [
      {
        code(node) {
          if (mode !== 'panel') return;
          node.properties['data-raw-code'] = '';
          if (this.lines.length >= 100) {
            node.properties.style = `--strapcn-code-digits:${String(this.lines.length).length}ch`;
          }
        },
        line(node, number) {
          if (mode === 'panel') node.properties['data-line'] = number;
        },
        pre(node) {
          const props = node.properties;
          delete props.style;
          props.class = 'strapcn-code-block-content';
          props.dir = 'ltr';
          if (mode === 'peek') {
            delete props.tabindex;
            props.ariaHidden = 'true';
          }
          if (mode !== 'block') return;
          const language = String(props.dataLanguage || 'text');
          props.ariaLabel ??= language === 'text' ? 'Plain text' : language.toUpperCase() + ' code';
          return h('div.strapcn-code-block.docs-code.not-content', { 'data-strapcn-code-block': '' }, [
            h('div.strapcn-code-block-actions', [
              h('button.docs-code-copy', { type: 'button', 'aria-label': 'Copy code', 'data-strapcn-copy-code': '' })
            ]),
            node
          ]);
        }
      }
    ]
  };
}

// One shared, lazy-loaded asset keeps the large Lite stylesheet out of each
// individual marketing example. Use the same numbered code as the other tabs.
export async function highlightStylesheet(source) {
  const pre = await codeToHtml(source, { ...docsCode('panel'), lang: 'css' });
  const title = pageTitle('Marketing CSS').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>${title}</title></head><body>${pre}</body></html>`;
}

// Author the catalog examples as escaped source. Render before producing
// previews, View Code and the ZIP so the same HTML also works offline.
export async function highlightExample(html) {
  const snippets = html.matchAll(/<code class="language-([\w-]+)">([^<]*)<\/code>(?=<\/pre>)/g);
  for (const [markup, lang, source] of snippets) {
    const highlighted = await codeToHtml(decodeHTML(source), {
      lang,
      themes,
      defaultColor: false,
      transformers: [
        {
          pre(node) {
            // The authored pre owns the label, scrolling and line options.
            const code = node.children[0];
            code.properties.class = 'language-' + lang;
            return code;
          }
        }
      ]
    });
    html = html.replace(markup, () => highlighted);
  }
  return html;
}
