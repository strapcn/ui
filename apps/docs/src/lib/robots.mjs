/**
 * Demo pages render template HTML directly, so they bypass Starlight's Head
 * component and its robots tag. Inject one before `</head>` instead of relying
 * on each template to carry it.
 *
 * @param {string} html full document returned by the template renderer
 * @param {string} content robots directive
 * @returns {string}
 */
export function withRobots(html, content = 'noindex, follow') {
  if (/<meta\s+name=["']robots["']/i.test(html)) return html;
  const tag = `<meta name="robots" content="${content}">`;
  if (!/<\/head>/i.test(html)) return html;
  return html.replace(/<\/head>/i, `  ${tag}\n</head>`);
}
