// Added to every standalone page at build time. Only the bundled CSS and JS run in the browser.
const escape = (text) =>
  String(text).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const paths = {
  sun: 'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  moon: 'M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z',
  menu: 'M3 7h18M3 16h18',
  close: 'M5 5l14 14M19 5 5 19',
  next: 'M4 12h16m-7-7 7 7-7 7',
  up: 'M5 19 19 5M5 5h14v14',
  back: 'M20 12H4m7-7-7 7 7 7',
  play: 'M6 3v18l14-9Z',
  tick: 'M3 12l6 6L21 5',
  down: 'M12 3v18m-7-7 7 7 7-7',
  bag: 'M4 7h16l1 14H3ZM8 10V6a4 4 0 0 1 8 0v4',
  pin: 'M12 22S4 15 4 10a8 8 0 0 1 16 0c0 5-8 12-8 12Zm3-12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
  heart: 'M12 21 4 13C-3 6 6-1 12 6 18-1 27 6 20 13Z'
};
export const icon = (name) =>
  `<svg aria-hidden="true" class="glyph glyph-${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
export const mark = (drawing) =>
  `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${drawing}</svg>`;
export const photo = (file, alt, hero = false) =>
  `<img src="@root/images/${file}.webp" alt="${escape(alt)}" ${hero ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
export const link = (route, text, style = 'action', arrow = 'next') =>
  `<a class="${style}" href="@/${route}">${text}${arrow ? icon(arrow) : ''}</a>`;
export const page = (title, body, description) => ({ title, body, description });
export const input = (label, name, type = 'text', attrs = '') =>
  `<label>${label}<input class="form-control" name="${name}" type="${type}" ${attrs} required></label>`;
export const select = (label, name, options) =>
  `<label>${label}<select class="form-select" name="${name}" required>${options.map((item) => `<option>${escape(item)}</option>`).join('')}</select></label>`;
export function enquiry(email, subject, fields = '', note = 'What else should we know?') {
  return `<form class="request" data-email="${email}" data-subject="${escape(subject)}" method="dialog">
  ${fields}
  <div class="pair">${input('Your name', 'name', 'text', 'autocomplete="name" maxlength="80" pattern=".*\\S.*"')}${input('Email', 'email', 'email', 'autocomplete="email"')}</div>
  <label>${note}<textarea name="message" class="form-control" rows="4" maxlength="900"></textarea></label>
  <button type="submit" class="btn-solid action">Prepare email ${icon('up')}</button>
  <small>Review your draft before sending it in your email app. This demo sends and stores nothing.</small>
  <dialog class="draft" aria-label="Email draft"><button type="button" class="tool" data-close aria-label="Close draft">${icon('close')}</button>
  <h2>Email draft</h2><p>Nothing has been sent. Copy your message or open your email app.</p>
  <textarea class="form-control" aria-label="Message" readonly rows="9"></textarea>
  <a class="action" data-mail>Open email app ${icon('up')}</a></dialog></form>`;
}

// @/slug expands to the correct hosted or offline address, including nested articles.
export function website({
  slug,
  name,
  tagline,
  logo,
  nav,
  cta,
  blogIndex,
  phonePage = '',
  description,
  pages,
  extraFiles = [],
  fonts = ['inter'],
  photos = true,
  tools = '',
  footer = ''
}) {
  const routes = Object.keys(pages);
  const bundle = 'strapcn.lite.min';
  const favicon = logo.replaceAll('currentColor', '#365de1');
  function renderSite(route, { base, title = (t) => t } = {}) {
    const current = pages[route];
    const root = base || '../'.repeat(route.split('/').filter(Boolean).length) || './';
    const url = (key) => root + (key ? key + '/' : '') + (base ? '' : 'index.html');
    const brand = `<a class="wordmark" href="@/" aria-label="${escape(name)} home">${logo}<span>${name}</span></a>`;
    const menu = Object.entries(nav)
      .map(
        ([key, text]) =>
          `<a href="@/${key}"${route === key ? ' aria-current="page"' : route.startsWith(key + '/') ? ' aria-current="location"' : ''}>${text}</a>`
      )
      .join('');
    const action = link(...cta);
    const html = `<!doctype html><html lang="en" data-bs-theme="light"><head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(title([route ? current.title : '', name].filter(Boolean).join(' | ')))}</title>
  <meta name="description" content="${escape(current.description || (route ? current.title + ' · ' + name + '. ' : '') + description)}">
  <link rel="icon" href="@root/assets/mark.svg"><link rel="stylesheet" href="@root/assets/${bundle}.css"><link rel="stylesheet" href="@root/website.css">
  <script defer src="@root/assets/${bundle}.js"></script><script defer src="@root/website.js"></script></head>
  <body class="strapcn" data-site="${slug}" data-page="${route || 'home'}"><a class="skip" href="#main">Skip to content</a>
  <header class="mast"><div class="wrap">${brand}<nav aria-label="Main">${menu}</nav>
  <div class="tools"><button type="button" class="tool" id="mode" aria-label="Dark mode" aria-pressed="false">${icon('moon')}${icon('sun')}</button>${tools}${action}
  <button type="button" class="tool" id="menu" aria-label="Open menu" aria-expanded="false" aria-controls="navigation">${icon('menu')}</button></div></div></header>
  <dialog id="navigation" aria-label="Site menu"><button type="button" class="tool" data-close aria-label="Close menu">${icon('close')}</button>${brand}<nav aria-label="Mobile">${menu}${action}</nav></dialog>
  <main id="main">${current.body}</main>
  <footer class="end"><div class="wrap"><div>${brand}<p>${tagline}</p></div><nav aria-label="Footer">${menu}${link(cta[0], cta[1], '', '')}</nav>
  ${footer}${base ? '<a class="credit" target="_top" href="/guide/website/' + slug + '/">Website template by Strapcn ↗</a>' : ''}</div></footer></body></html>`;
    return html.replaceAll('@root/', root).replace(/@\/([\w/-]*)/g, (_, key) => {
      if (!routes.includes(key)) throw new Error('Unknown route in ' + slug + ': ' + key);
      return url(key);
    });
  }
  return {
    slug,
    name,
    shared: true,
    fonts,
    photos,
    extraFiles,
    description,
    phonePage,
    blogIndex,
    bundle,
    favicon,
    routes,
    renderSite
  };
}
