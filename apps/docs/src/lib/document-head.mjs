/**
 * Template demos render their own HTML document, so they bypass Starlight's
 * Head component. These helpers add the tags that document needs without
 * touching the template source.
 *
 * Both are idempotent: if the document already carries the tag, they leave it
 * alone, so a template can ship its own value and win.
 */

/**
 * @param {string} html full document returned by the template renderer
 * @param {string} content robots directive
 * @returns {string}
 */
export function withRobots(html, content = 'noindex, follow') {
  if (/<meta\s+name=["']robots["']/i.test(html)) return html;
  return insertBeforeHeadEnd(html, `<meta name="robots" content="${content}">`);
}

/**
 * @param {string} html full document returned by the template renderer
 * @param {string} href absolute canonical URL
 * @returns {string}
 */
export function withCanonical(html, href) {
  if (/<link\s+rel=["']canonical["']/i.test(html)) return html;
  return insertBeforeHeadEnd(html, `<link rel="canonical" href="${href}">`);
}

/**
 * @param {string} html
 * @param {string} tag
 * @returns {string}
 */
function insertBeforeHeadEnd(html, tag) {
  if (!/<\/head>/i.test(html)) return html;
  return html.replace(/<\/head>/i, `  ${tag}\n</head>`);
}
